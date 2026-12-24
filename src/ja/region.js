// ================= v1.90 (hidden) ศึกชิงเจ้าสี่ภาค — regional chapter core =================
/* Ships as its own file (region.js, bundled with road.js) and loads only once the chapter opens, so players in years 1–5 never download it.
   Round 1: the invitation, the four regions, planning a trip (calendar + cost + whole camp away), the provincial belt bouts.
   Later rounds: the drive scene, the champion series, minigame duels, the story, the Naka League finale. Spec: claude/regional-chapter.md */

/* v1.91.166 (Man): the walk to the ring rotates instead of one line every trip */
const RG_TO_RING=["会場の笛の音が、ホテルの前まで聞こえてくる。みんなかばんをつかみ、会場へ出発した",
  "三輪タクシーが二台、ホテルの前で待っている。運転手が叫んだ。「ムエタイジムの人だろ？会場まで乗りな」",
  "クルー・デーンが部屋を一つずつノックした。「時間だ」。ジムのみんなが列になってホテルの階段を下り、車へ向かう",
  "会場のスピーカーの実況が風に乗って聞こえてくる。みんな静かになり、それから一緒に出発した"];
const RG={
 north:{name:"北部",champ:"バイブア",nick:"棘を隠したラーンナーの蓮",col:"#e86fa0",prov:["chiangrai","nan","uttaradit","lampang"],fin:"chiangmai",tilt:{elbow:2.5,counter:2}},
 isan:{name:"イサーン",champ:"タプティム",nick:"イサーンの一の紅玉",col:"#d23246",prov:["udon","khonkaen","buriram","ubon"],fin:"korat",tilt:{kick:2.5,foot:1.5}},
 central:{name:"中部",champ:"アリシア",nick:"ムエタイのお姫様",col:"#2f62c8",prov:["lopburi","suphan","phetchaburi","chanthaburi"],fin:"ayutthaya",tilt:{punch:2.5,clinch:1.5}},
 south:{name:"南部",champ:"チャバー",nick:"塵舞う南のパンチ",col:"#1f9a7a",prov:["chumphon","surat","nakhonsi","songkhla"],fin:"phuket",tilt:{speed:2,foot:1.5,punch:1}}};
/* v1.91.299 (Man): pixel icons for the Four Regions screens (replaces emoji) */
const RG_PXD={
 cup:[["kkkkkkkkkk","kyywyyyyyk","kyywyyyyyk",".kyyyyyyk.","..kyyyyk..","...kyyk...","....kk....","...kyyk...","..kkkkkk..","..kddddk.."],{k:"#3a2412",y:"#f7d24a",w:"#fff3b0",d:"#b8862a"}],
 belt:[["..........","...kkkk...","kkkyyyykkk","krkywwykrk","krkyyyykrk","krkywyykrk","kkkyyyykkk","...kkkk...","..........",".........."],{k:"#3a1420",r:"#c8283a",y:"#f7d24a",w:"#fff3b0"}],
 lock:[["...gggg...","..g....g..","..g....g..",".kkkkkkkk.",".kyyyyyyk.",".kyyykyyk.",".kyyykyyk.",".kyyyyyyk.",".kkkkkkkk.",".........."],{k:"#2a2638",g:"#8f86b0",y:"#c9c3d8"}],
 mail:[["..........","kkkkkkkkkk","kwkwwwwkwk","kwwkwwkwwk","kwwwkkwwwk","kwwwwrwwwk","kwwwwwwwwk","kkkkkkkkkk","..........",".........."],{k:"#3a3550",w:"#f4f1ea",r:"#e23b4e"}],
 card:[["kkkkkkkk","kddddddk","kdggggdk","kdgddgdk","kdgddgdk","kdggggdk","kddddddk","kdggggdk","kddddddk","kkkkkkkk"],{k:"#000000",d:"#1b1b22",g:"#2ea84a"}],
 vs:[["k........k",".w......w.","..w....w..","...w..w...","....ww....","....ww....","...b..b...","..kb..bk..",".k......k.",".........."],{k:"#3a2412",w:"#e8e8f0",b:"#8a5a2a"}],
 home:[["....kk....","...krrk...","..krrrrk..",".krrrrrrk.","kkkkkkkkkk",".kwwwwwwk.",".kwbbwwwk.",".kwbbwddk.",".kwwwwddk.",".kkkkkkkk."],{k:"#3a1420",r:"#c8283a",w:"#f4e6c8",b:"#4aa8ff",d:"#7a4a22"}],
 tape:[["..........","kkkkkkkkkk","kddddddddk","kdwwddwwdk","kdwkddkwdk","kdwwddwwdk","kddddddddk","kdggggggdk","kkkkkkkkkk",".........."],{k:"#000000",d:"#2a2a36",w:"#e8e8f0",g:"#6a6a80"}],
 think:[[".kkkkkkk..","kwwwwwwwk.","kwwwwwwwk.","kwwwwwwwk.",".kkkkkkk..","..........","..kk......","..kk......","..........","kk........"],{k:"#3a3550",w:"#f4f1ea"}],
 chat:[["kkkkkkkkk.","kwwwwwwwk.","kwkwkwkwk.","kwwwwwwwk.","kkkkkkkkk.","..kwk.....","..kk......","..........","..........",".........."],{k:"#3a3550",w:"#f4f1ea"}],
 party:[["..r....b..","....y...g.",".b.....r..","....kk....","...kyyk...","..kyryyk..",".kyyyybk..","kyryyyyk..","kkkkkkk...",".........."],{k:"#3a2412",y:"#f7d24a",r:"#e23b4e",b:"#4aa8ff",g:"#3fd17a"}]};
const RG_PXC={},rgPx=k=>`<i class="rgpx">${RG_PXC[k]=RG_PXC[k]||pxIcon(RG_PXD[k][0],RG_PXD[k][1])}</i>`;
const RG_ORDER=["north","isan","central","south"];
/* the local belt holder waiting in each province */
/* v1.90: each province champion's own move — a named finisher (code effects in her province colour) plus a small edge on that weapon */
const RG_PSP={chiangrai:["ワット・ロンクンのヒジ","elbow",{dmg:{elbow:.10}}],nan:["ナーンの競漕ヒザ","knee",{dmg:{knee:.10}}],uttaradit:["折れ刀ピチャイ将軍のヒジ","elbow",{dmg:{elbow:.08},ctr:.02}],lampang:["ランパーンの鉄馬前蹴り","kick",{dmg:{kick:.08},hit:{kick:.02}}],
 udon:["咲き誇る紅蓮の蹴り","kick",{dmg:{kick:.10}}],khonkaen:["コンケーンの絹織りヒザ","knee",{dmg:{knee:.08},regen:.06}],buriram:["パノムルンの稲妻パンチ","punch",{dmg:{punch:.10}}],ubon:["入安居ろうそくのヒジ","elbow",{dmg:{elbow:.08},hit:{elbow:.02}}],
 lopburi:["猿だましのパンチ","punch",{dmg:{punch:.08},evade:.01}],suphan:["スパンブリーの母技キック","kick",{dmg:{kick:.10}}],phetchaburi:["ペッチャブリー宮殿山のヒザ","knee",{dmg:{knee:.10}}],chanthaburi:["マンゴスチンの皮パンチ","punch",{dmg:{punch:.08},clDef:1}],
 chumphon:["かもめの急降下キック","kick",{dmg:{kick:.08},evade:.01}],surat:["ドンサックの牡蠣殻ヒジ","elbow",{dmg:{elbow:.10}}],nakhonsi:["影絵芝居のパンチ","punch",{dmg:{punch:.10}}],songkhla:["サミラーの人魚キック","kick",{dmg:{kick:.08},regen:.06}]};
const RG_JOIN_LVDROP=5,RG_JOIN_STAT=.9;
const RG_SK_ADJ={north:.62,isan:.55,central:.03,south:.38}/* v1.91.291: was 1.75/.75/.72/.85 */,RG_SK_CUP={north:.015,isan:.03,central:.08,south:.065},RG_CH_SKLV=35; /* her tree grows with each cup (Lv.35→37), so the raw strength gives a little back per cup */ /* v1.91.45: champions now fight with a learned tree — their raw strength comes down by this much so the win rates stay where Man set them */
const RG_TRAIT2={baibua:{name:"蓮池のように静かな心",desc:"ラウンド間のスタミナ回復 +10% · 体力45%未満で命中 +4%",fx:{regen:.1,clutch:.04}},
  tabtim:{name:"笑って戦う",desc:"攻撃のスタミナ消費 -6% · 試合での士気の効果 +2%",fx:{staSave:.06,mor:.02}},
  alicia:{name:"カメラの前で",desc:"基本命中 +1.5% · パンチの得点 +10%",fx:{prep:.015,pts:{punch:.1}}},
  chaba:{name:"水面下のうねり",desc:"カウンター率 +4% · カウンター威力 +12%",fx:{ctr:.04,ctrDmg:.12}}};
/* v1.91.247 (Man): a province champion is a cut above the ordinary rival camps — hotter special effects (faster, hit-stop, heat glow)
   and two light skills of her own: a home-ground combo with her signature weapon and a champion's guard (skill rank 1, so the v1.90 difficulty barely moves) */
const RG_PSK={punch:"地元のパンチ連打",kick:"地元のキック連打",knee:"地元のヒザ連打",elbow:"地元のヒジ連打"};
function rgDress(f){const P=f&&f.rg&&RG_PSP[f.rg];if(!P)return f;f.spl=[{w:P[1],def:P[0],npc:1,p:.45}];f.pfx=P[2];f.rgHot=1;
  f.nlsk=[{id:"pv_combo",name:RG_PSK[P[1]]||"地元のコンビネーション",k:"atk",w:P[1],r:1},{id:"pv_guard",name:"県王者のガード",k:"def",r:1}];return f;}
/* v1.90 difficulty (18 Nov 2026, Man): every fighter gets a fair-but-hard bout — belts ~38% → 30%, a championship series ~18% → 10% —
   found by sparring her against the opponent at a few strengths (rgFit). The ladder below is the CEILING: past it the opponent stops
   growing, so a fighter beyond the stat ceiling of 20 (limit break) starts winning more. Ceiling values: */
/* (old note) difficulty ladder: opponent strength in stat points + ring craft.
   Tuned (18 Nov 2026, 200 bouts each) so a fully built Ploy (stats 20, Lv.23, full skills) wins belt 1 ~39% → belt 16 ~27% and a championship series 20% (cup 1) → 10% (cup 4).
   A casual build (stats 20, Lv.18) wins ~5% / ~0% — the limit break is meant to be the way past it. */
/* v1.90.17 (Man): no extra comeback odds on belts; a lost championship series keeps the small v1.90.14 nudge (+.03 a bout, twice) */
const RG_RETRY={bout:.03,sMax:2};
/* upgrade (hidden until UPG_LIVE): a difficulty the player picks for the regional chapter, like a world level. Old saves start on ท้าทาย = the strength
   everyone already plays. Changed between trips; frozen while a championship series is running. Pay and star shards scale up with it. */
const RG_TIER={easy:{n:"ふつう",ic:"🌱",t:-.5,pay:1,dust:0,d:"相手が弱くなる。物語を進めたい人向け"},mid:{n:"チャレンジ",ic:"🔥",t:0,pay:1.25,dust:5,d:"四地方王座戦の標準の難しさ"},hard:{n:"マスター",ic:"👑",t:.5,pay:1.5,dust:12,d:"相手が強くなる。取ったベルトに達人の星がつく"}};
const rgTierOn=()=>typeof upgOn==="function"&&upgOn();
const rgTierK=G=>{if(!rgTierOn()||!G)return "mid";const t=G.wdiff||(G.region&&G.region.tier)||(typeof saWorldD==="function"?saWorldD(G):"mid");return RG_TIER[t]?t:"mid";};
const rgTierT=G=>rgTierOn()?RG_TIER[rgTierK(G)].t:0;
const rgTierPay=G=>rgTierOn()?RG_TIER[rgTierK(G)].pay:1;
const rgTierLock=G=>!!(G.region&&((G.region.champ&&Object.values(G.region.champ).some(c=>c&&c.state==="series"))||G.region.trip));
function rgTierHTML(G){if(!rgTierOn()||!G.region)return "";const k=rgTierK(G),lock=rgTierLock(G),nh=Object.keys(G.region.hardB||{}).length+Object.keys(G.region.hardC||{}).length;
  return `<section class="px card rg-tier"><div class="rg-tierh"><b>難易度</b><small>${lock?"🔒 進行中の遠征やチャンピオン戦が終わってから変更できる":"ゲーム全体に適用（設定でも変更可） · 次の相手から反映"}</small></div>
   <div class="rg-tiers">${Object.entries(RG_TIER).map(([t,T])=>`<button class="rg-tb${t===k?" on":""}" data-act="rgtier" data-v="${t}" ${lock&&t!==k?"disabled":""} aria-pressed="${t===k}"><span>${T.ic}</span><b>${T.n}</b><small>${T.d}</small><em>お金 ×${T.pay}${T.dust?` · ✦ +${T.dust}`:""}</em></button>`).join("")}</div>
   ${nh?`<p class="meta">👑 達人レベルで勝利 ${nh} 大会</p>`:""}</section>`;}
/* v1.90.21 (Man): one bar for everyone — opponent strength is fixed, not fitted to your fighter. It climbs with progress (later belts and champions have studied the tapes of earlier fights).
   Set from a "casual" fighter (stats 20, Lv.18, every skill she can learn, morale 70, no fight prep): the middle of the five heroines wins belts 48% → 32%,
   championship series 22% → 12%, the Naka members 45/40/35/30% and Ladda 20%. Morale, fight prep, the camp and limit-break growth all push past that */
/* v1.91.291 (Man): retuned against a fully prepared year-5 main (stats 20, morale 100, fight prep, counter-training, peak and hot form, a lover, full staff, best plan): belts 80% → 55%, regional champions 40%, each Naka member 35%, Ladda about 12%. Limit break (+2.5) adds roughly 15–25 points on top. */
const RG_FIX={belt:n=>22.72+1.58*Math.min(15,n)/15,champ:(cups,tries)=>23.41+.1067*Math.min(3,cups)-.15*Math.min(2,tries||0),nl:{nia:23.83,varya:25.71,meili:24.62,rosa:27.02,ladda:23.75}} /* v1.91.279: Ladda −0.25 to pay for her venom (same overall win rate) */ /* v1.91.54 (Man, option B): the four members −0.4 now that a lost night starts over (about level with the regional champions; Ladda unchanged) */; /* v1.91.38 (Man): champions a little harder (+.3 → maxed series ~56→45%), the Naka members harder (+.5 → ~40%), Ladda a brutal final (+1.3 → ~18%) */ /* v1.91.13 (Man): set for a maxed fighter (Lv.32, every bonus, stat 20) — belts ~80% · series ~60% · Naka ~50% · Ladda ~40% */ /* v1.91.6: re-set after the heroine rebalance (v1.91.0–1.91.5), same targets, middle of the five home-line builds · v1.91.7: champions −0.35 after opponents got fixed styles */
/* v1.90.18 (Man): belts 40% every time, championship series 20% → 12% — the chapter in about 3 years for a fighter who never outgrows the fit */
const RG_ODDS={belt:n=>.40,series:cups=>.20-.08*Math.min(3,cups)/3,bout:s=>{let lo=0,hi=1;for(let i=0;i<30;i++){const m=(lo+hi)/2;m*m*(3-2*m)<s?lo=m:hi=m;}return (lo+hi)/2;}};
/* the opponent strength (≤ ceil) at which `me` wins about `p` of 5-round bouts. setT(T) rebuilds the opponent at strength T. */
/* the fit sees the fighter's lasting strength only (stats, level, skills, gear, camp): morale, fatigue, injury and this week's fight prep are left out, so they swing the real bout (v1.90.19: prep was counted if done before booking) */
function rgFit(me,opp,setT,p,ceil,rounds){const M={...me,a:{...me.a},fatigue:0,injury:0,morale:70,prepBonus:0,counterPrep:0,labPrep:0,trainLog:[]},N=60;
  const win=T=>{setT(T);let w=0;for(let i=0;i<N;i++){const F=quickFight(M,opp,40417+i*131,rounds||5);if(F.result.win==="A")w++;else if(F.result.win==="D")w+=.5;}return w/N;};
  if(win(ceil)>=p)return ceil;let lo=Math.min(12,ceil-1),hi=ceil;for(let i=0;i<7;i++){const m=(lo+hi)/2;win(m)>p?lo=m:hi=m;}const T=(lo+hi)/2;setT(T);return T;}
/* v1.91.290 (Man): the level shown is fixed, measured against a serious player's main fighter in years 4–5 (about Lv.23): province champions +25–60%, regional champions +70–95%, the Naka team about +100%, Ladda +150%. Real strength stays RG_FIX (already hard for that fighter). */
const RG_LV={belt:n=>29+Math.round(8*Math.min(15,n||0)/15),champ:cups=>39+2*Math.min(3,cups||0),nl:{nia:45,meili:46,varya:48,rosa:50,ladda:59}};
const RG_LADDER={belt:n=>RG_LADDER.b0+n*RG_LADDER.bs,champ:(cups,tries)=>RG_LADDER.c0+cups*RG_LADDER.cs-Math.min(RG_RETRY.sMax,tries||0)*.15,b0:24.9,bs:.027,c0:24.8,cs:.15};
const RG_OPP={chiangrai:"ケーオカーン・ソー・メーサーイ",nan:"ナムプン・ルークムアンナーン",uttaradit:"トーンディー・シットダープハック",lampang:"マーレック・ルークロットマー",
 udon:"ブアデーン・ノーンハーン",khonkaen:"マイケーオ・ルークチョンナボット",buriram:"サーイファー・パノムルン",ubon:"ティエントーン・リムコーン",
 lopburi:"ジョートーン・ソー・プラプラーン",suphan:"メーマイ・バーンプラーマー",phetchaburi:"モーケーン・ムアンペット",chanthaburi:"マンクット・ルークチャン",
 chumphon:"ナーンヌアン・パークナーム",surat:"ナーンロム・ドンサック",nakhonsi:"タルン・ソー・ムアンコーン",songkhla:"サミラー・ルークソンクラー"};
/* v1.91.9: province champions lean to their region's style (Tha Sao elbows and speed · Korat heavy hands · Lopburi craft · Chaiya stance) — a lean, not a rule */
const RG_BSTY={north:{inside:3,footwork:3,counter:1,power:1,pressure:1},isan:{power:4,footwork:2,inside:1,pressure:1,counter:1},
 central:{counter:3,footwork:2,inside:2,power:1,pressure:1},south:{pressure:3,footwork:3,counter:1,power:1,inside:1}};
function rgBeltSty(r,id){const W=RG_BSTY[r],K=Object.keys(W),tot=K.reduce((a,k)=>a+W[k],0);let x=((stableHash(id+"|sty")>>>0)%1000)/1000*tot;for(const k of K){x-=W[k];if(x<0)return k;}return K[0];}
const RG_TRIP_GAP=2; /* v1.91.38 (Man): one trip every 2 weeks (was every week since v1.90.17) */
const RG_LAST_WK=50; /* trips run until week 50; the last two weeks of the year are the holidays */
const RG_CUP_PRIZE=50000;
const RG_TITLE={north:"北部王座決定戦",isan:"イサーン王座決定戦",central:"中部王座決定戦",south:"南部王座決定戦"};
/* v1.90 round 3: each champion's series — perk, letters, lines before/after each bout, the cup ceremony and the private cup night.
   Draft dialogue (dialects to be checked: คำเมือง by Man, อีสาน/ใต้ by native speakers) — the full regional scripts come in rounds 6–9. */
const RG_CH={
 north:{ring:"north",venue:"ワット・ラーンナー会場 チェンマイ",pair:"kati",nightBg:"doisuthep",
  perk:{name:"棘を隠した蓮",desc:"カウンター率 +5% · ヒジ威力 +12%",fx:{ctr:.05,dmg:{elbow:.12}}},
  letter:"シリチャイジムのマネージャー様\n\nバイブアと申します。マネージャーさんのジムが、北部の四つの県のベルトを全部そろえたと聞きました。おめでとうございます。\n\nチェンマイのワット・ラーンナー会場でお待ちしています。王座決定戦は三試合、先に二勝したほうがトロフィーです。選手を一人だけ選んで、三試合とも私と戦ってください。\n\n「試合前 › 四地方王座戦」から選べます\n\nバイブア · ブア・ターサオジム",
  again:"マネージャー様\n\n私はまだチェンマイで待っています。シリチャイジムの準備ができたら、いつでもまた選手を送ってください。同じ人でも、新しい人でも大丈夫です。\n\n私も練習して待っていますね。\n\nバイブア",
  wait:"大丈夫です、待てますから。先に選手を大事にしてあげてくださいね ― バイブア",
 pre:[n=>`${n} …試合できてうれしいです。手加減はしませんよ。ターサオのヒジは、誰にも手加減したことがありませんから`,n=>`この試合は、前より強くカウンターします。後ろからのヒジに気をつけてくださいね`,n=>`最後の試合ですね… 「ターサオの風より速い」。その言葉に恥じない試合をします。ブア・ターサオジムの名前を背負ってるんです。負けられません`],
  sty:["inside","counter","footwork"], /* v1.91.9 (Man): each bout has its own style, hinted in the line before it */
  reply:"来い。準備はしてきた",pairLine:"同じターサオですね… でも今日は、私が勝たせてもらいます",
 win:["一緒に戦ってくれて、ありがとうございます。次の試合も待ってますね","まだ終わってません。どこを直せばいいか、もうわかりましたから","…"],
 lose:["本当に強いですね。ちょっと油断しました。次の試合で会いましょう","私のヒジ、完全に読まれてますね… 最後の試合は、簡単には譲りません","…"],
  lost:(G,J)=>[{n:"baibua",f:"happy",l:"fight",t:"トロフィーは、まだチェンマイですね… でも、シリチャイジムと戦えて、すごく楽しかったです"},{n:"baibua",f:"flustered",l:"fight",t:"準備ができたら、いつでも手紙で教えてください。待ってますから"},{n:"nar",t:"バイブアはリングを下りる前にみんなに手を合わせ、もう一度マネージャーを振り返った"}],
  cup:(G,J)=>{const me=G.F[G.region.champ.north.fid],top=rgTopGirl(G);return [
   {n:"nar",t:`最終ラウンドのゴングが鳴り、審判が手を上げた。${me.name} 北部王座決定戦は ${J.w}-${J.l}`},
   {n:"npc",who:"司会者",img:"gala_mc_hype",t:`ご来場の皆さん！四地方王座戦、北部王者のトロフィーは… ${me.name}、シリチャイジム！`},
   {n:"nar",t:"クルーク氏がリングの真ん中で金のトロフィーを渡した。イーペンの天灯が、何百も一斉に空へ昇っていく"},
   {n:"baibua",f:"happy",l:"fight",t:"おめでとうございます… マネージャーさん。今夜、連れていきたい場所があるんです… よかったら、ですけど"},
   {n:"baibua",f:"flustered",l:"fight",t:"言いたいことが一つあったんです… えっと、何でもないです。また今度で"},
   ...(top?[{n:top.id,f:"pout",l:"fight",t:rgJeal(top.id,"バイブア")}]:[]),
   {n:"coach",t:"ジムで初めての、地方のトロフィーです… チャイおじいちゃん、きっと笑ってますね"}];},
  night:(G,T)=>[
   {n:"nar",t:"朝五時。バイブアが古いバイクで、ホテルの前に待っていた。まだ暗いうちにドイ・ステープへ上っていく"},
   {n:"baibua",f:"happy",l:"casual",t:"ここが、私のいつもの場所なんです。父がまだムエタイを教えられた頃は、毎年お正月に霧を見に連れてきてくれました"},
   {n:"nar",t:"冷たい風が谷から吹き上げてくる。バイブアは小さなティーンチョックの巻きスカートを広げ、半分をマネージャーの肩に掛けてくれた"},
   {n:"baibua",f:"sad",l:"casual",t:"父が膝を痛めて教えるのをやめて、もう二年です。最近は、隣のジンロンのリゾートが、土地を丸ごと買いたいって人をよこすんです。ジムも、母のスパも全部"},
   {n:"baibua",f:"sad",l:"casual",t:"売らないって言ったら、毎週ならず者を雇って、マッサージ店の前で騒がせるようになって… 父には言えません。膝が治ってないのに、戦おうとしそうで"},
   {n:"nar",t:"バイブアは黙った。谷の下では、チェンマイの街の灯りが一つずつ消えていく",choice:[
     {t:"「ムエタイジム同士、一緒に立てるよ。うちのジムはもちろん手伝う」",fx:G2=>{rgMeet(G2,"baibua",3);},then:[{n:"baibua",f:"happy",l:"casual",t:"…シリチャイジムは、本当にみんなで助け合うんですね。うらやましいです"}]},
     {t:"「一人で背負わなくてもいいんだよ」",fx:G2=>{rgMeet(G2,"baibua",4);},then:[{n:"baibua",f:"flustered",l:"casual",t:"…そんなふうに言われたら、どんな顔をしたらいいか、わからなくなります"}]}]},
   {n:"nar",t:"雲海の上に太陽が顔を出した。バイブアが、とても小さな声で何かつぶやいた"},
   {n:"baibua",f:"flustered",l:"casual",t:G.player.gender==="f"?"…お姉さん":"…お兄さん"},
   {n:"baibua",f:"flustered",l:"casual",t:"えっ！違います、何も言ってません！山を下りましょう。みんなが起きて探しちゃいますから"},
   {n:"nar",t:"下り道のバイブアの運転は、上りより二倍近くゆっくりだった"}]},
 isan:{ring:"northeast",venue:"ピマーイ石造神殿会場 ナコーンラーチャシーマー",pair:"ploy",nightBg:"mekong",
  perk:{name:"間合いを支配するキック",desc:"キック命中 +4% · 回避 +1%",fx:{hit:{kick:.04},evade:.01}},
  letter:"シリチャイジムのマネージャーさんへ\n\nすごいよ！イサーンの四つの県のベルト、全部そろえたんだね。あたし、一つ目の県からずっと見てたよ！\n\nトロフィーをかけて、コラートのピマーイ石造神殿会場で戦おう。三試合で、先に二勝したほうがトロフィーね。選手は一人だけ送って、最後まで戦わせてね。途中で替えるのはなし！\n\n「試合前 › 四地方王座戦」から選べるよ\n\nタプティム · 重いパンチのジム・ピマーイ（でも蹴りだよ、あはは）",
  again:"マネージャーさん！\n\nトロフィーはまだコラートだよ。あたし、どこにも行ってないからね。準備ができたら、また選手を送って。同じ子でも、新しい子でもいいよ。\n\n遠慮しないで、どんどん来て！\n\nタプティム",
  wait:"平気平気、待てるよ。けがした子は、先に休ませてあげてね ― タプティム",
 pre:[n=>`${n}！来たね。ずっと待ってたんだよ。コラートの蹴り、見たことないでしょ、あはは`,n=>`この試合は、本気でいくよ。跳び蹴りに気をつけてね`,n=>`最後の試合だね… 父ちゃんは一度も、あたしの試合を見に来たことがない。今日は、昔のコラートの回し蹴りをやるよ。腰の回し方は、父ちゃんの水牛みたいなフックとそっくり。あたしの蹴りも、うちの重いパンチから生まれたんだって、父ちゃんに見せるんだ`],
  sty:["footwork","footwork","power"],
  reply:"こっちだって、譲らないよ",pairLine:"家を離れて長いコラートの人間のパンチが、まだ本物かどうか。自分で確かめてみて",
 win:["あはは、すごい！でも一試合目はあたしの勝ちだね！","あと一試合。トロフィーは、コラートに置いとくよ","…"],
 lose:["いたた、すっごく痛い！ほんとに強いね。次の試合でお返しするから","あはは… 笑えなくなってきた。最後の試合で会おう","…"],
  lost:(G,J)=>[{n:"tabtim",f:"happy",l:"fight",t:"あはは、トロフィーはまだコラートだね！でもシリチャイジム、ほんとに強かった。あたし、体じゅう痛いよ"},{n:"tabtim",f:"flustered",l:"fight",t:"また来てね！待ってるよ。絶対会いたくなるって、先に言っとくから、あはは"},{n:"nar",t:"タプティムの別れの声が大きすぎて、司会者がマイクを遠ざけた"}],
  cup:(G,J)=>{const me=G.F[G.region.champ.isan.fid],top=rgTopGirl(G);return [
   {n:"nar",t:`最終ラウンドのゴングが鳴り、審判が手を上げた。${me.name} イサーン王座決定戦は ${J.w}-${J.l}`},
   {n:"npc",who:"司会者",img:"gala_mc_hype",t:`ご来場の皆さん！イサーン王者のトロフィーは… ${me.name}、シリチャイジム！`},
   {n:"nar",t:"タプティムが走ってきて、会場じゅうの前でマネージャーに抱きついた。あまりに強く抱くので、クルーク氏はトロフィーを持ったまま待つことになった"},
   {n:"tabtim",f:"happy",l:"fight",t:"負けは負け！でも、抱きついてお返しさせてね、あはは… もうちょっとだけ"},
   {n:"nar",t:"客席の後ろに、日焼けした中年の男が黙って立っていた。タプティムに一度だけうなずき、そして出ていった"},
   {n:"tabtim",f:"flustered",l:"fight",t:"…父ちゃん？父ちゃん、見に来てくれたの…"},
   ...(top?[{n:top.id,f:"pout",l:"fight",t:rgJeal(top.id,"タプティム")}]:[])]},
  night:(G,T)=>[
   {n:"nar",t:"その夜、ムーン川のほとりのロケット祭りはまだ終わらない。タプティムが人混みを抜けて、マネージャーを船着き場へ連れてきた"},
   {n:"tabtim",f:"happy",l:"casual",t:"ここ、小さい頃からよく座ってたんだ。ロケットが上がるのを見て、いつかあのくらい高く蹴るんだって思ってた"},
   {n:"nar",t:"最後のロケットが空へ飛び出した。タプティムが、出会ってから初めて黙った"},
   {n:"tabtim",f:"sad",l:"casual",t:"あたし、弟妹三人を学校に行かせてるんだ… でも父ちゃんは、蹴りもコラートのムエタイだって、一度も認めてくれなかった"},
   {n:"tabtim",f:"sad",l:"casual",t:"今日、父ちゃんが見に来てくれた… 目の前で負けちゃったけど、うなずいてくれたのは、初めてだった",choice:[
     {t:"「君の蹴りが本物のコラートムエタイだって、お父さんも見てくれたよ」",fx:G2=>{rgMeet(G2,"tabtim",4);},then:[{n:"tabtim",f:"flustered",l:"casual",t:"…そんな優しいこと言わないでよ。泣いちゃうじゃん"}]},
     {t:"「君の蹴りは、もうロケットより高いよ」",fx:G2=>{rgMeet(G2,"tabtim",3);},then:[{n:"tabtim",f:"happy",l:"casual",t:"あはは、ばか言って！ …でも、ありがとね"}]}]},
   {n:"nar",t:"タプティムはマネージャーの肩に頭を預け、ロケットの煙が空から消えるまで黙っていた"},
   {n:"tabtim",f:"flustered",l:"casual",t:"…あたしが静かにできるって、誰にも言わないでよ。イメージが台無しだから"}]},
 central:{ring:"central",venue:"水辺の会場 アユタヤ",pair:"rin",nightBg:"boat",
  perk:{name:"お姫様のパンチ",desc:"パンチ威力 +12% · 接近戦の防御アップ",fx:{dmg:{punch:.12},clDef:1}},
  letter:"Dear シリチャイジムのマネージャーさん\n\n中部の四つのベルト、そろいましたね。おめでとうございます。配信、全試合見ました …わざわざ見たんじゃありません。勝手にフィードに出てきたんです\n\n王座決定戦はアユタヤの水辺の会場で。三試合、二勝したほうの勝ちです。シリーズを通して選手は一人だけにしてくださいね。途中で相手が変わるのは好きじゃないので\n\n「試合前 › 四地方王座戦」から選べます\n\nアリシア · ハヌマーン・ロッブリージム",
  again:"マネージャーさん\n\nトロフィーはまだ私のところです。でも、私たちの試合の動画、再生数がまだ伸びてるんです。みんなrematchが見たいみたいですよ\n\n準備ができたら、いつでも選手を送ってください。待てますから …あなたのために待ってるわけじゃありませんよ\n\nアリシア",
  wait:"大丈夫です。選手の健康のほうが、コンテンツより大事ですから ― アリシア",
 pre:[n=>`${n}さんですね。はじめまして。カメラが回ってますよ。みんなが見てるのにふさわしい試合をしてくださいね`,n=>`この試合は、もうショーじゃありません。先に来るのを待って、あなたのためだけに練習したパンチで返します`,n=>`決着の試合… 私のほうから、懐に入っていきます。先に言っておきますね。私、顔で有名になったんじゃありません`],
  sty:["footwork","counter","inside"],
  reply:"試合をしに来たんだ。カメラに映りに来たんじゃない",pairLine:"あなたのパンチの記録は、全部読んできました。一パーセント残らず",
 win:["ありがとうございます。この動画、すごく再生されそうですね… でも、次の試合であきらめないでくださいね","あと一試合。トロフィーは、これからもロッブリーに残ります","…"],
 lose:["…オーケー、認めます。あなた、本当に強い。でも誤解しないで。私、まだ終わってませんから","この動画は消しません。どこで間違えたか、見返すために取っておきます。最後の試合で会いましょう","…"],
  lost:(G,J)=>[{n:"alicia",f:"happy",l:"fight",t:"トロフィーは、まだ私のものですね。今夜のコンテンツを今年いちばんにしてくれて、ありがとうございます"},{n:"alicia",f:"flustered",l:"fight",t:"…違う。コンテンツの話じゃないんです。本当に、またあなたのジムと戦いたいんです"},{n:"nar",t:"アリシアは、リングを下りる前にカメラを止めた。その夜、初めて"}],
  cup:(G,J)=>{const me=G.F[G.region.champ.central.fid],top=rgTopGirl(G);return [
   {n:"nar",t:`最終ラウンドのゴングが鳴り、審判が手を上げた。${me.name} 中部王座決定戦は ${J.w}-${J.l}`},
   {n:"npc",who:"司会者",img:"gala_mc_hype",t:`ご来場の皆さん！中部王者のトロフィーは… ${me.name}、シリチャイジム！`},
   {n:"nar",t:"フラッシュが一斉に光る。クルーク氏がカメラに笑いながらトロフィーを渡した。アリシアはカメラマンをかき分け、マネージャーの前で止まった"},
   {n:"alicia",f:"happy",l:"fight",t:"おめでとうございます… それと、私、まだどことも契約してませんから"},
   {n:"alicia",f:"flustered",l:"fight",t:"…わかりますよね。今すぐ答えなくていいです"},
   ...(top?[{n:top.id,f:"pout",l:"fight",t:rgJeal(top.id,"アリシア")}]:[])]},
  night:(G,T)=>[
   {n:"nar",t:"その夜、アリシアは小さな舟を一艘借りていた。スタッフも、カメラマンもいない"},
   {n:"alicia",f:"happy",l:"casual",t:"島の町を一周。誰も撮らないし、誰も配信しない …一試合目から予約してました。負けたときに、泣く場所があるように"},
   {n:"nar",t:"金色に照らされたワット・チャイワッタナーラームの前を、舟が通る。アリシアはスマホを取り出し、マネージャーの目の前で配信アプリを消した"},
   {n:"alicia",f:"sad",l:"casual",t:"今夜はコンテンツじゃありません …みんな、私が顔で有名になったと思ってるんです。スポンサーもそう。ナーガリーグが最初に契約書を送ってきたのは、私でした"},
   {n:"alicia",f:"sad",l:"casual",t:"もう少しでサインするところでした。カメラなしで私に勝つジムに、出会わなかったら",choice:[
     {t:"「君が勝ってきたのは、顔じゃなくてパンチのおかげだよ」",fx:G2=>{rgMeet(G2,"alicia",3);},then:[{n:"alicia",f:"happy",l:"casual",t:"…もう一回言ってもらえますか。録音してませんでした"}]},
     {t:"「今夜はカメラがない。だから、ただのアリシアでいればいいよ」",fx:G2=>{rgMeet(G2,"alicia",4);},then:[{n:"alicia",f:"flustered",l:"casual",t:"…それが、いちばん怖いんです。でも、今夜だけなら、いいですよ"}]}]},
   {n:"nar",t:"蛍が舳先のまわりを舞っている。舟が岸に着くまで、アリシアはもう何も言わなかった"},
   {n:"alicia",f:"flustered",l:"casual",t:"誤解しないでくださいね。アプリは明日の朝、入れ直しますから …ちょっと遅めの朝になるかもしれません"}]},
 south:{ring:"south",venue:"旧市街の会場 プーケット",pair:"mali",nightBg:"andaman",
  perk:{name:"波を鎮める嵐",desc:"回避 +2% · ラウンド間のスタミナ回復 +12%",fx:{evade:.02,regen:.12}},
  letter:"シリチャイジムのマネージャーさんへ\n\n南部のベルト、四つそろった\n\nプーケットに来て。三試合。二勝でトロフィー。一人だけ\n\n「試合前 › 四地方王座戦」で選ぶ\n\nチャバー\n\n追伸 マリに伝えて …なんでもない",
  again:"マネージャーさん\n\nトロフィー、まだプーケット\n\n準備できたら、来て\n\nチャバー",
  wait:"待てる ― チャバー",
 pre:[n=>`…${n} 先に、来て`,n=>`この試合、もう、よけない`,n=>`最後の試合。「ディー・チャイヤー流」見せる。誰も、下がらない`],
  sty:["counter","pressure","footwork"],
  reply:"…こっちも、下がらない",pairLine:"チャバーお姉ちゃん… 今度は、マリ、泣きませんからね",
 win:["…いい試合","もう一試合","…"],
 lose:["…うん、いい","…最後の試合","…"],
  lost:(G,J)=>[{n:"chaba",f:"happy",l:"fight",t:"…トロフィー、ここ"},{n:"chaba",f:"flustered",l:"fight",t:"また来ていい …来てほしい"},{n:"nar",t:"チャバーはそれだけ言って、リングを下りた。ジムのみんなは顔を見合わせた"}],
  cup:(G,J)=>{const me=G.F[G.region.champ.south.fid],top=rgTopGirl(G);return [
   {n:"nar",t:`最終ラウンドのゴングが鳴り、審判が手を上げた。${me.name} 南部王座決定戦は ${J.w}-${J.l}`},
   {n:"npc",who:"司会者",img:"gala_mc_hype",t:`ご来場の皆さん！南部王者のトロフィーは… ${me.name}、シリチャイジム！`},
   {n:"nar",t:"リングの横で、車椅子の青年がゆっくりと拍手していた。チャバーはまず彼のところへ行き、それからマネージャーのところへ戻ってきた"},
   {n:"nar",t:"チャバーはマネージャーの手をぎゅっと握り、何も言わずに歩き出した。手を離さないので、三歩ついていくことになった"},
   {n:"chaba",f:"flustered",l:"fight",t:"…兄さん。会いたいって"},
   ...(top?[{n:top.id,f:"pout",l:"fight",t:rgJeal(top.id,"チャバー")}]:[])]},
  night:(G,T)=>[
   {n:"nar",t:"その夜、チャバーはサイドカーつきのバイクで、マネージャーを観光客のいない浜辺へ連れていった。ちょうど満月だった"},
   {n:"chaba",f:"happy",l:"casual",t:"…ここ。子どもの頃、兄さんと砂の上で走る練習した"},
   {n:"chaba",f:"sad",l:"casual",t:"舟が転覆した。兄さん、脚を痛めて、もう戦えない。だから、私が戦う。ナーガは、兄さんのこと広告にした。一言も、聞かないで"},
   {n:"nar",t:"チャバーは貝殻を海へ、とても遠くまで投げた。波がそれを、二人の足元に戻してきた",choice:[
     {t:"「お兄さん、チャバーのこと、すごく誇りに思ってるよ」",fx:G2=>{rgMeet(G2,"chaba",3);},then:[{n:"chaba",f:"happy",l:"casual",t:"…兄さんも、そう言った"}]},
     {t:"黙って隣に座る",fx:G2=>{rgMeet(G2,"chaba",4);},then:[{n:"nar",t:"チャバーも座った。肩が少しぶつかって、どちらも離れなかった"}]}]},
   {n:"chaba",f:"flustered",l:"casual",t:"…あと一日、いられる？ …ねえ"},
   {n:"nar",t:"言い終わるとすぐ、チャバーは海のほうを向いた。でも、月明かりの下でもわかるほど、耳が赤かった"}]}};
/* the camp girl closest to you (bond 40+) — she reacts when a champion gets near */
function rgTopGirl(G){const TP=G.region&&G.region.trip&&G.region.trip.party,L=CANON_IDS.map(id=>G.F[id]).filter(f=>f&&f.camp==="player"&&(f.bond||0)>=40&&(!TP||TP.includes(f.id))).sort((a,b)=>(b.bond||0)-(a.bond||0));return L[0]||null;}
function rgJeal(id,champ){const L={kati:`マネージャーさん… ${champ}さん、立ってるところが近すぎませんか。気になっただけです`,mali:`マリも、マネージャーさんに近くに立ってほしいです～ …冗談です（冗談じゃない）`,
  rin:`さっき、マネージャーさんと${champ}さんの距離、今夜の平均より短かったです。ただのデータです`,ploy:`なに、そんなにニヤニヤして …別に。何も言ってないよ`,fah:`ちょっと！ ${champ}！マネージャーはシリチャイジムのものだからね！ …ジムのマネージャーって意味よ！`};return L[id]||"…";}
function rgMeet(G,cid,v){const R=G.region,m=R.meet;m[cid]=(m[cid]||0)+v;if(v>0&&R.joined&&R.joined[cid]&&G.F[cid])add(G,cid,"bond",v);rgTouch(G,cid);(R.meetPk=R.meetPk||{})[cid]=Math.max(R.meetPk[cid]||0,m[cid]);}
/* v1.90: any real contact with a champion (a trip to her region, a bout, a visit, a duel, a night out) resets her "haven't seen you" clock */
function rgTouch(G,cid){const R=G.region;if(!R)return;(R.meetT=R.meetT||{})[cid]=gameWeek(G);if(R.miss)delete R.miss[cid];}
/* three weeks apart: she writes · four or more: the bond fades a little each week (outside-camp rate), never below the level she reached */
const RG_MISS={
 north:"マネージャーさんへ\n\nチェンマイはもう寒くなりました。毎朝、霧が下りてきます… 特にお話しすることはないんです。ちょっとシリチャイジムが恋しくなっただけで\n\n同じ街に住んでるんですから、お暇なときは、うちのジムにも寄ってくださいね\n― バイブア",
 isan:"マネージャーさん！\n\nどこ行っちゃったの。毎日ジムの配信見てるのに、マネージャーさん全然映らないんだもん\n\n会いたいなあ（ジムにだよ。マネージャーさんにじゃないよ、あはは）\n― タプティム",
 central:"Hi,\n\nそちらのジムの動画、再生数が少し落ちてますね。調べておきました。わざわざ見たんじゃなくて、目に入っただけです\n\n何か進展があったら… 少しは教えてくれてもいいんですよ\n― アリシア",
 south:"…最近、波が強い\n\nなんでもない\n\n― チャバー"};
const RG_FLOOR=[20,10,5,0];
/* scenes and fights for the champions */
if(typeof BGIMG!=="undefined"){for(const d of Object.keys(RG_OPP))BGIMG["rgring_"+d]=d==="chanthaburi"?"bg_region_east.webp":`bg_ring_${d}.webp`; /* v1.91.14: the belt ceremony stays in the province's own ring */
/* v1.91.133 (Man): each region has its own hotel room — "hotel_room" follows the region the camp is staying in */
if(typeof BGIMG!=="undefined")Object.defineProperty(BGIMG,"hotel_room",{configurable:true,enumerable:true,get(){const r=window.__rgHotelR;return r?`bg_hotel_${r}.webp`:"bg_hotel_room.webp";},set(v){}});
Object.assign(BGIMG,{rg_north:"bg_region_north.webp",rg_northeast:"bg_region_northeast.webp",rg_central:"bg_region_central.webp",rg_south:"bg_region_south.webp",rg_east:"bg_region_east.webp",
  doisuthep:"bg_doisuthep.webp",mekong:"bg_mekong.webp",boat:"bg_boat.webp",andaman:"bg_andaman.webp",
  night_north:"bg_night_north.webp",night_isan:"bg_night_isan.webp",night_central:"bg_night_central.webp",night_south:"bg_night_south.webp",
  gala:"bg_gala_ballroom.webp",gas_station:"bg_gas_station.webp",camp_buatasao:"bg_camp_buatasao.webp",tasao_shrine:"bg_tasao_shrine.webp",
  camp_phimai:"bg_camp_phimai.webp",somtam_stall:"bg_somtam_stall.webp",bus_terminal:"bg_bus_terminal.webp",mali_home:"bg_mali_home.webp",pier_south:"bg_pier_south.webp",
  camp_andaman:"bg_camp_andaman.webp",camp_hanuman:"bg_camp_hanuman.webp",lopburi_monkeys:"bg_lopburi_monkeys.webp",krerk_dinner:"bg_krerk_dinner.webp",
  closing_ceremony:"bg_closing_ceremony.webp",naka_underground:"bg_naka_underground.webp",naka_lab:"bg_naka_lab.webp"});}
if(typeof SPECIALS!=="undefined")Object.assign(SPECIALS,{
  /* v1.91.43 (Man): a champion's move fires like a heroine's — her weapon landing clean or a big hit when she's hurt — as a rival and in your camp, same art and effects */
  baibua:[{img:"baibua_special",w:"elbow",def:"蓮咲きのバックヒジ",when:(e,hp)=>(e.ev==="hit"||e.ev==="counter")&&e.w==="elbow"&&(e.crit||e.ev==="counter"||hp<45),npc:1,p:.7}],
  tabtim:[{img:"tabtim_special",w:"kick",def:"紅玉の跳び蹴り",when:(e,hp)=>e.ev==="hit"&&e.w==="kick"&&(e.crit||hp<45),npc:1,p:.7}],
  alicia:[{img:"alicia_special",w:"punch",def:"お姫様アッパーカット",when:(e,hp)=>(e.ev==="hit"||e.ev==="counter")&&e.w==="punch"&&(e.crit||hp<45),npc:1,p:.7}],
  chaba:[{img:"chaba_special",w:"punch",def:"波を鎮める嵐のパンチ",when:(e,hp)=>e.ev==="hit"&&e.w==="punch"&&(e.crit||hp<50),npc:1,p:.6}]});
/* v1.91.43 (Man): every champion has her own hot-form title once she fights for Sirichai */
if(typeof HOT_TITLES!=="undefined")Object.assign(HOT_TITLES,{
  baibua:{name:"嵐の中の大蓮",desc:"カウンターが増え、回避が少し上がる",ctr:.06,ev:.012},
  tabtim:{name:"イサーンの炎の紅玉",desc:"攻撃が重くなり、開始時の体力が増える",dmg:.07,hp:8},
  alicia:{name:"玉座のお姫様",desc:"命中が上がり、攻撃が少し重くなる",prep:.02,dmg:.05},
  chaba:{name:"やまない嵐",desc:"回避が上がり、カウンターが少し増える",ev:.025,ctr:.03}});


/* ---------- round 4: the champion visits the camp between bout 1 and bout 2 — a minigame duel, best of 3 ---------- */
const DUEL_CFG={
 north:{game:"bag",dk:"hard",bars:5,partner:"kati",label:"太鼓に合わせてサンドバッグ蹴り（難しい）",target:[.74,.78,.82],unit:"正確さ"},
 isan:{game:"somtam",dk:"normal",bars:5,partner:"ploy",label:"ソムタム作り",target:[.76,.8,.84],unit:"正確さ"},
 central:{game:"live",partner:"rin",label:"30秒の販売配信",target:[9.7,11.75,13.8],unit:"売り上げ"},
 south:{game:"run",partner:"mali",label:"100メートル走",pace:[6.5,6.9,7.3],unit:"タイム"}};
const DUEL_TALK={
 north:{intro:"太鼓をお願いしますね… 私、一音残らずリズムに合わせて蹴れますから",rw:"すごく上手です… マネージャーさん、本当に強い選手を選びましたね",rl:"ごめんなさい、つい本気になっちゃいました",
  win:"負けちゃいました… でも、試合に出るようになってから、いちばん楽しかったです",lose:"私の勝ちです… またリベンジに来てくださいね。待ってますから"},
 isan:{intro:"イサーンの人間とソムタム勝負？いい度胸だね！あたし、これだけは負けないよ",rw:"ええっ！なんであたしよりおいしく作れるの！",rl:"あはは、ソムタムはあたしの庭だからね",
  win:"あはははは、シリチャイジムにソムタムで負けた！母ちゃんには言わないでね… 残念賞もらってもいい？",lose:"あたしの勝ち！今夜はジムのみんなに、あたしがソムタムごちそうするね"},
 central:{intro:"配信で勝負しませんか。三十秒ずつで、多く売れたほうの勝ち …手加減はしませんよ",rw:"…小さなジムに売り上げで負けるなんて、どういうことですか",rl:"プロなら、これくらい当然です",
  win:"オーケー、認めます。あなたのジム、本当にお客さんのことをわかってますね …誤解しないで。褒めてませんから",lose:"私の勝ち。でも、あなたたちの配信、思ったよりおもしろかったです"},
 south:{intro:"…走る。百メートル",rw:"…速い",rl:"…",
  win:"…負けた …いい勝負",lose:"…まだまだ。マリ"}};
const RG_VISIT={
 north:G=>[{n:"nar",t:"バイブアは朝早くジムに来た。みんなへのお土産に、カオトムマットのかごを提げている"},{n:"baibua",f:"happy",l:"casual",t:"一試合目で私に勝ったジムがどんなところか、見に来ました… ここは、みんなで助け合ってるんですね"},
  ...(G.F.kati&&G.F.kati.camp==="player"?[{n:"kati",f:"happy",l:"train",with:"baibua",t:"同じターサオ流ですね。一緒に練習しませんか"},{n:"nar",t:"朝のあいだずっと、カティとバイブアは二人でヒジの練習をした。片方が返せば、もう片方がよける。とうとうクルー・デーンが休めと叫んだ"}]:[]),
  {n:"nar",t:"昼、バイブアは座って、ジムのみんなが手分けして鍋を運び、グローブを洗い、バンテージを干すのを見ていた。それから長いこと黙っていた"},
  {n:"baibua",f:"sad",l:"casual",t:"…私のジムでは、こういう仕事、全部一人でやってるんです"},{n:"baibua",f:"flustered",l:"casual",t:DUEL_TALK.north.intro}],
 isan:G=>[{n:"nar",t:"路地の入口からバイクの音が聞こえてくる。タプティムは止まる前から手を振っていた"},{n:"tabtim",f:"happy",l:"casual",t:"遊びに来たよ！このジムだよね、一試合目であたしをふらふらになるまで蹴ったの、あはは"},
  ...(G.F.ploy&&G.F.ploy.camp==="player"?[{n:"ploy",f:"pout",l:"casual",with:"tabtim",t:"なんでこんな朝早くに …追い返してるんじゃないからね"},
   {n:"nar",t:"タプティムがプロイに、サンドバッグ百発勝負を挑んだ。十七発差で負けて、ジムじゅうに響く声で笑った"}]:[]),
  {n:"nar",t:"昼休みのあいだ、タプティムはずっとおもしろい話をしていた。そのうち、考えるより先に、一言がぽろりとこぼれた"},
  {n:"tabtim",f:"sad",l:"casual",t:"…うちの家族、あたしの試合を見に来たこと、一度もないんだ。一回も、あはは… あれ、なんでみんな黙っちゃったの"},{n:"tabtim",f:"happy",l:"casual",t:DUEL_TALK.isan.intro}],
 central:G=>[{n:"nar",t:"白いワゴン車がジムの前に止まった。アリシアが一人で降りてくる。サングラスにキャップ"},{n:"alicia",f:"happy",l:"casual",t:"スポンサーのスタッフが、一週間ずっと私を撮ってるんです。今日だけ、ここに隠れさせてください …誰かに会いに来たんじゃありませんよ"},
  ...(G.F.rin&&G.F.rin.camp==="player"?[{n:"rin",f:"happy",l:"casual",with:"alicia",t:"一試合目の動画、再生数が340%増えました。グラフもあります"}]:[]),
  {n:"nar",t:"アリシアは「小さなジムの一日」を撮りに来たと言った。でも、一日中一度もカメラを回さず、夕方までみんなとバンテージをたたんでいた"},
  {n:"alicia",f:"sad",l:"casual",t:"…ここには、私に笑ってって頼む人がいませんね。不思議です"},{n:"alicia",f:"flustered",l:"casual",t:DUEL_TALK.central.intro}],
 south:G=>[{n:"nar",t:"チャバーは誰にも言わずにジムへ来た。気づかれたときには、裏の塀を半分直し終えていた"},{n:"chaba",f:"happy",l:"casual",t:"…塀、ぐらぐら"},
  ...(G.F.mali&&G.F.mali.camp==="player"?[{n:"mali",f:"happy",l:"casual",with:"chaba",t:"チャバーお姉ちゃん！来るなら言ってくださいよ～マリ、お菓子を用意したのに"}]:[]),
  {n:"nar",t:(G.pets||[]).length?"昼休み、チャバーが黙ってジムのペットをなでているのを、みんなが見ていた。膝の上で寝てしまい、チャバーは三十分、脚を動かさなかった":"昼休み、チャバーがジムの前のすずめにこっそりご飯を分けているのを、みんなが見ていた。見られたと気づくと、急に平気な顔をした"},
  {n:"chaba",f:"flustered",l:"casual",t:"…好きなんじゃない。勝手に来ただけ"},{n:"chaba",f:"flustered",l:"casual",t:DUEL_TALK.south.intro}]};
const DUEL={st:null,
  el(){return document.getElementById("minibag");},
  open(r,practice,after){const C=DUEL_CFG[r],F=bagFighters(G).filter(f=>C.game!=="live"||f.canon);if(!F.length){toast("対決できる選手がいない");after&&after(null);return;}
    const pick=F.find(f=>f.id===C.partner)||F.slice().sort((a,b)=>(b.bond||0)-(a.bond||0))[0];
    this.st={r,cid:REGION.champId[r],id:pick.id,round:1,w:0,l:0,log:[],practice:!!practice,phase:"intro",after};
    BAG.st={phase:"duel",mode:C.game,id:pick.id,dk:C.dk||"normal",practice:true};BAG.mount();this.draw();},
  abort(){const S=this.st;this.st=null;if(S&&S.after&&S.phase!=="end")setTimeout(()=>S.after(null),0);},
  act(a,v){const S=this.st;if(!S)return;if(a==="pick"){S.id=v;this.draw();}else if(a==="go")this.startRound();else if(a==="next")this.next();
    else if(a==="end"){const after=S.after,res={w:S.w,l:S.l};this.st=null;BAG.close();after&&after(res);}},
  target(){const S=this.st,C=DUEL_CFG[S.r],i=S.round-1;return C.target?C.target[i]:null;},
  startRound(){const S=this.st,C=DUEL_CFG[S.r],cid=S.cid;
    if(C.game==="bag"||C.game==="somtam"){BAG.st={phase:"pick",mode:C.game,id:S.id,dk:C.dk,practice:true,duel:{bars:C.bars}};BAG.start();}
    else if(C.game==="live"){BAG.st={phase:"live",mode:"live",id:S.id,practice:true};LIVE.st={phase:"pick",host:S.id,item:"shirt",practice:true,duel:true};LIVE.start();}
    else if(C.game==="run"){BAG.st={phase:"run",mode:"run",practice:true};RUN.pick({id:S.id,duel:{opp:{id:cid,name:RG[S.r].champ,pace:C.pace[S.round-1]},label:`第${S.round}/3`}});RUN.set();}},
  /* one round finished: res.win (sprint) or res.score against the champion's mark */
  done(res,X){const S=this.st;if(!S)return;const C=DUEL_CFG[S.r],tg=this.target();
    const win=res.win!=null?res.win:res.score>=tg;S.log.push({win,score:res.score,tg});if(win)S.w++;else S.l++;
    if(LIVE.st&&LIVE.st.duel){LIVE.st=null;}
    if(C.game!=="run"){BAG.st={phase:"duel",mode:C.game,id:S.id,practice:true};S.phase="round";this.draw();}},
  next(){const S=this.st;if(!S)return;if(RUN.st){RUN.stop();RUN.st=null;}BAG.st={phase:"duel",mode:DUEL_CFG[S.r].game,id:S.id,practice:true};
    if(S.phase==="round"||DUEL_CFG[S.r].game==="run"){if(S.w>=2||S.l>=2){this.finish();return;}S.round++;S.phase="intro";this.draw();return;}this.draw();},
  finish(){const S=this.st,cid=S.cid,won=S.w>=2;S.phase="end";const out=[];
    if(!S.practice){rgMeet(G,cid,won?4:2);const du=won?5:2;G.dust=(G.dust||0)+du;out.push(`<b class="goldt">✦ +${du}</b>`);
      const f=G.F[S.id];if(f){f.morale=Math.min(100,(f.morale||0)+(won?5:2));out.push(`${esc(f.name)}ラウンド 士気 +${won?5:2}`);}
      if(won){G.region.duelWon=G.region.duelWon||{};G.region.duelWon[cid]=(G.region.duelWon[cid]||0)+1;}}
    S.out=out;save();this.draw();AU.sfx&&AU.sfx(won?"level":"ui");},
  dots(){const S=this.st;return `<div class="duel-dots">${[0,1,2].map(i=>{const L=S.log[i];return `<i class="dd${L?(L.win?" w":" l"):""}"></i>`;}).join("")}</div>`;},
  fmt(v){const C=DUEL_CFG[this.st.r];return C.game==="live"?Math.floor(v)+" 個":C.game==="run"?v.toFixed(2)+" 秒":Math.round(v*100)+"%";},
  draw(){const S=this.st,el=this.el();if(!S||!el)return;const C=DUEL_CFG[S.r],T=DUEL_TALK[S.r],champ=RG[S.r].champ,me=G.F[S.id];
    const vs=`<div class="duel-vs"><div><img src="${faceSrc(S.id,"happy")}" alt=""><br><b>${esc(me.name)}</b></div><b class="goldt">${S.w} : ${S.l}</b><div><img src="${faceSrc(S.cid,"happy")}" alt=""><br><b>${esc(champ)}</b></div></div>`;
    if(S.phase==="intro"){const F=bagFighters(G).filter(f=>C.game!=="live"||f.canon),tg=this.target();
      el.innerHTML=`<div class="mbox px"><h2>対決：${esc(champ)} · ${esc(C.label)}</h2>${this.dots()}${vs}
       <p class="meta center">第${S.round}／3ラウンド · 先に2回勝てば対決に勝利${tg!=null?` · ${esc(champ)}記録 ${this.fmt(tg)} (${C.unit})`:""}</p>
       ${S.round===1?`<b class="meta">誰が対決する？</b><div class="mbpick">${F.map(x=>`<button class="mbf ${x.id===S.id?"on":""}" data-du="pick" data-v="${x.id}"><img src="${faceSrc(x.id,"happy")}" alt=""><small>${esc(x.name)}</small></button>`).join("")}</div>`:""}
       ${S.practice?`<p class="meta center">練習の対決 · 賞品なし</p>`:""}
       <div class="mfoot roadbtns"><button class="btn" data-mb="close">降参する</button><button class="btn primary" data-du="go">開始 ラウンド ${S.round} ▸</button></div></div>`;return;}
    if(S.phase==="round"){const L=S.log[S.log.length-1];
      el.innerHTML=`<div class="mbox px"><h2>${L.win?"このラウンドは勝ち！":"このラウンドは負け"}</h2>${this.dots()}${vs}
       <p class="center">${esc(me.name)} <b>${this.fmt(L.score)}</b> · ${esc(champ)} <b>${this.fmt(L.tg)}</b></p>
       <p class="center"><i>${esc(champ)}: "${esc(L.win?T.rw:T.rl)}」</i></p>
       <div class="mfoot roadbtns"><button class="btn primary" data-du="next">次へ ▸</button></div></div>`;return;}
    if(S.phase==="end"){const won=S.w>=2;
      el.innerHTML=`<div class="mbox px"><h2>${won?`対決に勝利 ${S.w}-${S.l}!`:`${esc(champ)}先に ${S.l}-${S.w}`}</h2>${this.dots()}${vs}
       <p class="center"><i>${esc(champ)}: "${esc(won?T.win:T.lose)}"</i></p>${S.out&&S.out.length?`<p class="center"><span class="rwl">${S.out.map(x=>`<span class="rwi">${x}</span>`).join("")}</span></p>`:""}
       <div class="mfoot roadbtns"><button class="btn primary" data-du="end">ジムへ戻る</button></div></div>`;}}};

/* v1.90 round 5: the opening gala (the week after the invitation) and the story beat after the first cup — the green-gold contract */
/* v1.91.56 (Man): a rematch series gets its own lines — the champion remembers the last time, and each bout still hints at her style (bout 1 / bout 2 / the decider) */
const RG_PRE2={
 baibua:[[n=>`また来てくれたんですね… あきらめないでいてくれて、うれしいです。私も毎朝、ヒジの練習を増やしました。もっと近くに来てください`,n=>`${n}… 前回のパンチ、全部覚えてますよ。今日も、いつものヒジの間合いで待ってます`,
 n=>`父と一晩中、前回の映像を見てました。ヒジを待つなら、もう少し近くに立ちなさいって`,n=>`このカオトムマット、試合のあとに食べてくださいね… 今は先にヒジを。近くに来てください`],
 [n=>`二試合目ですね… 前回はカウンターできました。今回もします。後ろからのヒジに気をつけて`,n=>`前回はカウンターが半拍遅れました。今回は遅れません`,n=>`強く来てくれるほど、私のカウンターも強くなりますよ`],
 [n=>`また決着の試合ですね… 速くなったのは運じゃないんです。前回から毎朝、山を走ってました`,n=>`またシリチャイジムと決着の試合ですね… 全然飽きません。でも、私の足は前より速いですよ`,n=>`ターサオの風は、前より強く吹いてますよ。ついてきてくださいね`]],
 tabtim:[[n=>`また来たね！あたし、ずっと数えてるんだから、あはは。あたしの足、相変わらず軽いよ。まずは捕まえてみて`,n=>`${n}！すっごく会いたかった… 違う違う、試合がだよ、あはは。今日は目が回るまでリングを走り回るよ`,
 n=>`村の人に、シリチャイジムは次いつ来るのって聞かれてたんだ。今日だよって言っといた、あはは。軽い足、準備オーケー`,n=>`弟が作戦メモを書いてくれたんだ。一言だけ「走れ」って、あはは`],
 [n=>`今度のジャンプは、前よりもうちょっと高いよ。頭に気をつけてね`,n=>`足に気をつけて。また頭の上を跳び越えるから`,n=>`新しい紅玉の跳び蹴り。今日のために練習してきたんだよ`],
 [n=>`また最後の試合だね… 今度は走らないよ。腰をいっぱいに使ったコラートの回し蹴り、もう一回父ちゃんに見せるんだ`,n=>`父ちゃんが、また最前列にいる… 前と同じ、足を止めて回し蹴りするよ。父ちゃんに見せるために`,n=>`この試合は走らない。回し蹴りだけ。父ちゃんがパンチを教えるときの、腰の回し方で`]],
 alicia:[[n=>`また来たんですか。配信のみんな、もうあなたの顔を覚え始めてますよ… 前みたいに、あなたのまわりで踊ります。ついてきてくださいね`,n=>`${n}、また来ましたね… 誤解しないで。顔を見てうれしいんじゃありません。うれしいのはカメラのほうです。今日も、ちゃんとついてきてくださいね`,
 n=>`スタッフがもう動画の題を「雪辱戦」に決めちゃったんです …動画の中で勝つのが私だといいんですけど。私の足のリズムに、ついてきてくださいね`,n=>`前回から、フットワークを全部練習し直しました。あなたのせいだなんて、誤解しないでくださいね`],
 [n=>`今回も同じですよ。私は待って、あなたが来て、私が返す… でも、カウンターは前より速いです`,n=>`データだと、あなたは二発目のあとに踏み込むことが多いんです。そこで待ってます`,n=>`前みたいに、立って待ちます。来たら、すぐ返しますよ`],
 [n=>`また決着の試合ですね。前みたいに、私のほうから懐に入ります。どのカメラも追いつけませんよ`,n=>`決着の試合に、ショーはいりません。私のほうから行きます`,n=>`カメラ、止めていいですよ。この試合は最後まで接近戦です`]],
 chaba:[[n=>`…また来た。いい。先に、来て`,n=>`…まだ、ここで待ってる。${n}、来て`,n=>`…来て。今度は、前より長く待てる`,n=>`…兄さんから。がんばれって …二人とも`],
 [n=>`…よけない。前と同じ。前より、強い`,n=>`…前に出る。それだけ`,n=>`…下がらない`],
 [n=>`…ディー・チャイヤー流。もう一回。誰も、下がらない`,n=>`…チャイヤー。足、速い`,n=>`…この試合で、終わり`]],
 _nc:[[n=>`${n}、またか。前の試合の映像を何度も見て、流れは全部覚えた`,n=>`また来たね… いいよ。あきらめない相手に、勝ちたい`,n=>`地方じゅうがシリチャイジムの話をしてる。その人たちの前で、もう一度勝ちたい`],
 [n=>`また二試合目だ。今度は作戦を変えた`,n=>`こっちの作戦、覚えてるでしょ。もう変えたよ`],
 [n=>`また決着の試合だね。どっちが多く練習したか、今日わかる`,n=>`また最後の試合だ。トロフィーは、簡単には渡さない`]]};
/* after a rematch bout: the champion's line when she wins / loses it */
const RG_POST2={baibua:{win:["もう一回ですね… また会えてうれしいです。でも、トロフィーはまだあげません","私のヒジ、まだ道を忘れてません… でも、惜しかったですよ"],lose:["…シリチャイジム、前よりもっと私のこと読めてますね","会うたびに強くなってます。帰ってもっと練習しないと"]},
 tabtim:{win:["あはは、またあたしの勝ち！でも、前よりずっと疲れたよ","まだまだだね！また来て。このジムと戦うの、好きなんだ"],lose:["いたた、前より痛い！誰に教わったの、その蹴り！","あはは… もう笑えない。絶対お返しするから"]},
 alicia:{win:["この動画、前より再生されますね …私が勝ったからですよ。あなたのせいじゃありません","まだあなたの日じゃありませんね。でも、もうすぐです… 褒めてませんよ"],lose:["…カメラを止めて。五分だけください","本当に強くなりましたね …今の言葉、投稿しちゃだめですよ"]},
 chaba:{win:["…まだ","…また、来ていい"],lose:["…強くなった","…痛い。いい"]},
 _nc:{win:["まだ守れた。でも、今回は前より大変だった"],lose:["前より、ずっと強くなったね"]}};
/* your fighter, walking out for a rematch */
const RG_REPLY2={kati:"今度は、映像を見て全部覚えてきました。同じ負け方はしません",mali:"前回、マリは泣いちゃいました。今度は、笑いますからね",rin:"前回のデータはそろいました。今回、数字は私たちの味方です",ploy:"同じ相手に、二回は負けられない",fah:"今度はファーが絶対お返しするから。見てなさい！"};
/* v1.91.59 (Man): the hotel night changes with the province — a local outing in the menu, and now and then something silly happens first */
const RG_OUT={
 chiangrai:{t:"夜にライトアップされたワット・ロンクンを見に行く",l:"みんなで白いお寺と写真を撮り、電池がなくなった。{g}は自撮りを四十枚撮って、使えたのは一枚だけだった"},
 nan:{t:"城壁のそばで「愛のささやき」の壁画を見る",l:"{g}が「愛のささやき」のポーズをして「明日何食べる？」とささやいた。みんなで大笑いし、守衛さんが見に来た"},
 uttaradit:{t:"折れ刀ピチャイ将軍の像にお参りする",l:"みんなで手を合わせた。{g}は刀みたいに硬いヒジをくださいと祈り、慌てて「でも、折れないで」と付け足した"},
 lampang:{t:"馬車で町をめぐる",l:"馬は道の真ん中で三回も草を食べ始めた。御者さんいわく{g}が好きらしい。{g}は最後まで降りて草をあげることになった"},
 udon:{t:"ノーンプラチャックのほとりの夜市を歩く",l:"{g}は分けるからと言って、イサーンソーセージを十本買った。結局、ホテルに着いたときは一本だけだった"},
 khonkaen:{t:"カオスワンクワーンの名物、焼き鳥を食べに行く",l:"焼き鳥が三羽消えた。{g}はもも一本しか食べていないと言い張る。でも骨は、{g}の前にだけ山積みだ"},
 buriram:{t:"夜、ライトアップされたパノムルン遺跡を見に行く",l:"灯りがついた瞬間、みんな黙った。{g}がささやいた。「いつか、ここのリングで戦えたらなあ…」"},
 ubon:{t:"トゥンシームアンへ入安居のろうそくを見に行く",l:"{g}はろうそくと同じ高さに写りたくて、地面に寝転んで撮り、服を泥だらけにした"},
 lopburi:{t:"猿が寝ているあいだに、プラプラーンサームヨートを歩く",l:"猿は寝ていなかった。群れごと起きていた。{g}のサングラスは盗まれ、祠の屋根の上で猿がかけている"},
 suphan:{t:"スパンブリー川のほとりでご飯を食べる",l:"店は一晩中ルークトゥンを流していた。{g}が全曲歌えたので、隣の席の人がアンコールを頼んできた"},
 phetchaburi:{t:"名物のカスタード菓子を買いに行く",l:"十箱買って、ホテルに着く前になくなった。{g}は、半分は蟻が食べたと言い張っている"},
 chanthaburi:{t:"夜の宝石市場を歩く",l:"{g}は小さな宝石を値切りに値切り、店の人を降参させた。でも買わなかった。財布をホテルに忘れたからだ"},
 chumphon:{t:"トゥンウアレーン海岸でコーヒーを飲む",l:"チュムポーンのコーヒーは濃すぎて、全員が夜中の三時まで目が冴えていた。{g}は星を二百個数えて、また最初から数え始めた"},
 surat:{t:"港で新鮮な牡蠣を食べる",l:"{g}は一つ目の牡蠣で、ヒジをもらったような顔をした。二つ目のあとは、もう一皿頼んだ"},
 nakhonsi:{t:"お寺の横で影絵芝居を見る",l:"ムエタイジムが来ていると気づいた座長が、話の途中で人形同士に試合をさせた。{g}の応援は、お寺の誰よりも大きかった"},
 songkhla:{t:"夜のサミラー海岸を歩く",l:"{g}は人魚像と握手して、像が笑ってくれたと誓った。誰も信じなかった"}};
const RG_ODD={
 north:[{t:"夜中の二時、隣の部屋が北の言葉の歌のカラオケをやめない。{g}が扉をノックしに行くと、誘われて朝まで一緒に歌った",fx:"tired"},
   {t:"雨上がりに羽蟻の群れが部屋に入ってきた。{g}は夜中の一時まで叩いて追い、朝になるとなぜか腕が強くなっていた",fx:"exp"},
   {t:"ホテルの掃除のおばさんが、ジムの配信で見たと{g}に気づき、みんなにマンゴーもち米を差し入れてくれた",fx:"morale"},
   {t:"ホテルのお湯は夜九時から出なくなった。{g}が山の冷たい水を浴びて悲鳴を上げると、主人が駆け上がってきた",fx:"none"},
   {t:"霧が濃すぎて{g}は迷い、よその部屋を二つノックしてから、やっと自分の部屋を見つけた",fx:"none"},
   {t:"ホテルの前のカオソーイ屋が、全員の器に卵をおまけしてくれた。主人がムエタイ好きだからだ",fx:"morale"}],
 isan:[{t:"夜中の一時、ホテルの隣でモーラムの生演奏が始まった。{g}がこっそり舞台の前で踊っていると、舞台に呼ばれて一緒に舞うことになった",fx:"tired"},
   {t:"ホテルの冷房が壊れ、全員が布団を並べて一台の扇風機の前で寝た。{g}は一晩中、ソムタムの寝言を言っていた",fx:"tired"},
   {t:"ホテルのおかみさんがパラーのペーストを一瓶くれた。「食べたら、パンチが強くなるよ」",fx:"morale"},
   {t:"ヤモリが天井から{g}のもち米の器に落ちてきた。{g}はびっくりして机を蹴り倒したが、もち米はこぼれなかった",fx:"exp"},
   {t:"ホテルの隣で出家のお祝いがあり、全員がごちそうに誘われて、お腹がはち切れそうになった",fx:"morale"},
   {t:"{g}がロビーのカラオケで百点満点を取った。店の人がビールをおごると言うので… {g}は赤いシロップ水にしてもらった",fx:"none"}],
 central:[{t:"夜中に猿が{g}の部屋の窓から入り、バナナを一房盗んで、皮を枕の上に置いていった",fx:"none"},
   {t:"ココナッツアイスの車が一晩中、ホテルの前で曲を流していた。{g}は通るたびに買いに出た",fx:"tired"},
   {t:"大雨のあと、ホテルの前の路地が水浸しになり、全員がじゃぶじゃぶ歩いて部屋に戻った。{g}は水中ランニングみたいだと言った",fx:"exp"},
   {t:"ホテルの主人は昔ムエタイ選手で、ラーチャダムヌンで戦った頃の話を夜遅くまでしてくれた",fx:"exp"},
   {t:"ホテルの前の夜通しやっているお粥屋が、シリチャイジムに気づいて半額にしてくれた",fx:"morale"},
   {t:"{g}が部屋の中に鍵を忘れ、ベランダをよじ登ることになった。みんなは下で応援した",fx:"none"}],
 south:[{t:"一晩中の大雨で、ホテルの屋根がちょうど{g}のベッドの上で雨漏りした。{g}は朝まで傘をさして寝た",fx:"tired"},
   {t:"ホテルの前のロティ屋は夜中の二時まで開いている。{g}はバナナロティを六皿頼み、選手の食事だと言った",fx:"morale"},
   {t:"浜辺からカニが部屋に走り込んできた。{g}はへとへとになるまで追いかけたが、逃げられた",fx:"exp"},
   {t:"車のムエタイジムの看板を見た漁師のおじさんが、焼きイカをみんなにただでくれた",fx:"morale"},
   {t:"町じゅうが停電した。みんな懐中電灯を持って縁側で怪談をした。{g}は怖がって、一人でトイレに行けなくなった",fx:"none"},
   {t:"{g}が南の言葉でご飯を頼んでみた。店の人の返事が長すぎて、ご飯が三皿来た",fx:"none"}]};
const RG_ODD_FX={tired:["全員寝不足 · 疲労 +4",G=>{for(const f of roadRiders(G))f.fatigue=Math.min(100,(f.fatigue||0)+4);}],exp:["思いがけず練習になった · 経験 +3",G=>{for(const f of roadRiders(G))f.exp=(f.exp||0)+3;}],
  morale:["ジムのみんなが上機嫌 · 士気 +3",G=>{for(const f of roadRiders(G))f.morale=Math.min(100,(f.morale||0)+3);}],none:[null,()=>{}]};
const RG_CID={north:"baibua",isan:"tabtim",central:"alicia",south:"chaba"};
const RG_CID0={...RG_CID}; /* v1.91.30: the four first champions — fixed, even when a later edition crowns someone new */
const rgIn=(G,id)=>!!(G.F[id]&&G.F[id].camp==="player");
/* v1.91.78 (Man): on a trip, only the girls who actually rode along can be in the scene */
const rgInT=(G,id)=>rgIn(G,id)&&(()=>{const P=G.region&&G.region.trip&&G.region.trip.party;return !P||P.includes(id);})();
const RG_PAIR={uttaradit:"kati",buriram:"ploy",surat:"mali",suphan:"rin"};
const rgIf=(ok,steps)=>ok?steps:[];
function rgWarn5(G,n,now){const me=G.player&&G.player.name||"マネージャー";return now?[
  {n:"coach",t:`${me} ちょっと来い。ナーガの地下試合は五対五だ。うちで出られる選手は、たったの${n}人`},
  {n:"coach",t:"クルーク氏に電話で聞いた。五人そろわないジムは、一人が一晩に二試合出てもいい決まりだそうだ"},
  {n:"coach",t:"だが、一晩に続けて二試合はきつい。誰が二回出るか、よく選べよ"},
  {n:"coach",t:"まだ時間があるなら、先に選手を増やしてもいい …やっぱり五人いるほうがいいからな"}]:[
  {n:"coach",t:`${me} 今度の四地方の戦いは、最後にナーガの五対五の試合があると聞いた`},
  {n:"coach",t:`今、うちのジムの選手は${n}人だけだ。そこまで行くなら、先に選手を増やしておいたほうがいい`},
  {n:"coach",t:"昔のライバルや、うちと仲のいい地方王者。気持ちが通じれば、移ってきたいと思ってくれるかもしれんぞ"}];}
function rgGala(G){if(typeof vidWarm==="function")vidWarm("regional_open");const top=rgTopGirl(G),fah=rgIn(G,"fah"),ploy=rgIn(G,"ploy"),R=G.region,meet=(id,v)=>G2=>rgMeet(G2,id,v);return [
 {n:"nar",bg:"gala",t:"ジムの車が、バンコクの真ん中のホテルの前に止まった。ナーガ・エナジードリンクの看板は三階建ての高さ。中央で緑と金のナーガがとぐろを巻き、首をもたげている"},
 {n:"nar",t:"等身大のナーガの着ぐるみが入口で手を振っている。客が通るたびに、シャドーを二発見せてくれる"},
 {n:"coach",t:"前にスーツを着たのは、孫の出家のときだ… 襟が苦しくてかなわん"},
 ...rgIf(fah,[{n:"fah",f:"flustered",l:"casual",t:"ただのパーティーって言ったじゃない！なんでみんな結婚式みたいな格好なの。ファー、ジャージで来たんだけど！"}]),
 ...rgIf(fah&&rgIn(G,"kati"),[{n:"kati",f:"happy",l:"casual",t:"招待状に「正装でお越しください」って書いてあるって言いましたよ… そしたら「ジャージだって正装よ」って"}]),
 {n:"nar",show:[],t:"宴会場の明かりが落ち、太鼓の音が大きくなった。司会者が舞台の真ん中に出てくる"},
 {n:"npc",who:"司会者",t:"皆さま、四地方王座戦へようこそ。タイで初めての大会です！ナーガ・エナジードリンク会長、かつて国のオリンピックメダル候補だった… クルークさん、お願いします！"},
 {n:"nar",show:[{id:"npc:krerk"}],t:"金のナーガを刺しゅうした深緑のスーツの男が舞台に上がった。にっこり笑い、片手をそっと上げて拍手を止める"},
 {n:"npc",who:"クルーク氏",t:"オリンピックは、もう遠い昔の話ですよ。今日は若い選手たちの日です。もう戦えない年寄りの日じゃありません"},
 {n:"npc",who:"クルーク氏",t:"ルールは簡単です。各地方に四つの県。県王者のベルトを四本そろえると、地方王者に挑戦できます。三試合で、二勝すればトロフィーです"},
 {n:"npc",who:"クルーク氏",t:"ベルト集めの旅費は、各ジムでお願いしますね。トロフィー戦の費用は、ナーガ・エナジーが全部持ちます… ナーガを飲めば、いくらでも戦える！"},
 {n:"nar",show:[],t:"会場じゅうに笑い声が響いた。四つのスポットライトが舞台を照らし、司会者が地方王者の名前を一人ずつ読み上げる"},
 {vid:"regional_open"}, /* v1.91.429 (Man): 10-second anime opening of the four champions, like Kati's first-meeting clip */
 {n:"npc",who:"司会者",show:[{id:"baibua",l:"casual"}],t:"北部王者、棘を隠したラーンナーの蓮… バイブア！"},
 {n:"baibua",f:"happy",l:"casual",t:"こんにちは… チェンマイのブア・ターサオジムから来ました、バイブアです"},
 {n:"nar",t:"声が小さすぎて、司会者がマイクを近づけた。バイブアはにっこり笑った"},
 {n:"baibua",f:"happy",l:"casual",t:"私のヒジ、そんなに強くないんです… ただ、相手がよく立てなくなるだけで"},
 {n:"npc",who:"司会者",show:[{id:"tabtim",l:"casual"}],t:"イサーン王者、イサーンの一の紅玉… タプティム！"},
 {n:"tabtim",f:"happy",l:"casual",t:"みんな、こんにちはー！冷房すっごく効いてるね。冬のコラートより寒いよ、あはははは"},
 {n:"nar",t:"タプティムの大笑いに、会場じゅうがつられて笑った。でもそのあいだ、彼女は大股で歩いて、舞台の広さをこっそり測っていた"},
 {n:"npc",who:"司会者",show:[{id:"alicia",l:"casual"}],t:"中部王者、ムエタイのお姫様… アリシア！"},
 {n:"nar",t:"会場が真っ白に光るほどフラッシュが続いた。アリシアはカメラ一台ずつに、一台も逃さず笑いかけた"},
 {n:"alicia",f:"happy",l:"casual",t:"ありがとうございます。Thank you, everyone. 今年は写真を撮りに来たんじゃありません。勝ちに来たんです"},
 {n:"npc",who:"司会者",show:[{id:"chaba",l:"casual"}],t:"そして南部王者、塵舞う南のパンチ… チャバー！"},
 {n:"chaba",f:"happy",l:"casual",t:"…戦いに来た。しゃべりに来たんじゃない"},
 {n:"nar",t:"会場は三秒静まり、司会者が慌ててみんなに拍手を促した"},
 {n:"nar",t:"開会式が終わると、四人の王者は舞台を下り、まっすぐシリチャイジムのテーブルへやって来た",choice:[
   {t:"先にバイブアに声をかける",fx:meet("baibua",1),then:[{n:"baibua",f:"flustered",l:"casual",t:"本物のシリチャイジムのマネージャーさんですね… 父のジムみたいに小さいのに、ここまで来られて。どうやったのか、ずっと知りたかったんです"}]},
   {t:"先にタプティムに声をかける",fx:meet("tabtim",1),then:[{n:"tabtim",f:"happy",l:"casual",t:"マネージャーさん！顔、覚えてるよ。ジムの配信、すっごくおもしろいんだもん"}]},
   {t:"先にアリシアに声をかける",fx:meet("alicia",1),then:[{n:"alicia",f:"happy",l:"casual",t:"Oh、みんなが話してるジムですね。実物は動画より普通です …褒めてるんですよ"}]},
   {t:"先にチャバーに声をかける",fx:meet("chaba",1),then:[{n:"chaba",f:"happy",l:"casual",t:"…チャバー"},{n:"nar",t:"チャバーは一度だけうなずいた。でも、必要以上に長くそこに立っていた"}]}]},
 ...rgIf(rgIn(G,"kati"),[{n:"baibua",with:"kati",f:"happy",l:"casual",t:"カティさんですよね。同じターサオ流の… お名前、ずっと前から聞いてました"},{n:"kati",f:"flustered",l:"casual",t:"わ、私もバイブアさんのお名前、聞いてます！噂の、あの蓮咲きのバックヒジ…"}]),
 ...rgIf(ploy,[{n:"tabtim",with:"ploy",f:"happy",l:"casual",t:"あ！あなたがコラートパンチのプロイだね。うちの地元の子で、チェンマイのジムで有名になった。あたし、一発もらってみたいな"},{n:"ploy",f:"happy",l:"casual",t:"…もらいたいなら、リングに上がっておいで"}]),
 ...rgIf(rgIn(G,"rin"),[{n:"alicia",with:"rin",f:"happy",l:"casual",t:"契約書を十四ページ読んでからサインした人、あなたですよね？あの動画、私の試合の動画より再生されてましたよ"},{n:"rin",f:"happy",l:"casual",t:"読むのは当然です。契約書の最後の小さい字は、たいてい、いちばん高くつくところですから"}]),
 ...rgIf(rgIn(G,"mali"),[{n:"mali",with:"chaba",f:"surprised",l:"casual",t:"チャバーお姉ちゃん！！チャバーお姉ちゃんですよね！マリです、チャイヤーのちっちゃいマリです！"},{n:"chaba",f:"happy",l:"casual",t:"…人違い"},
   {n:"nar",t:"チャバーは背を向けて歩き出した。でもマリは、彼女の耳が首まで赤くなっているのを見た"},{n:"mali",f:"sad",l:"casual",t:"…人違いじゃない。マリ、覚えてますもん"}]),
 {n:"nar",show:[{id:"alicia",l:"casual"},{id:"npc:krit"}],t:"四人の王者が席に戻る前、ベージュのスーツの男がアリシアに近づいて耳打ちし、スマホの画面を見せた"},
 {n:"alicia",f:"pout",l:"casual",t:"…失礼しますね"},
 {n:"nar",show:[],t:"アリシアは一瞬だけマネージャーを見た。さっきより冷たい目だった。それから、その男と一緒に会場を出ていった"},
 ...rgIf(fah,[{n:"fah",f:"pout",l:"casual",t:"ちょっと待って！バイブアにはカティ、タプティムにはプロイ、アリシアにはリン、チャバーにはマリ… じゃあファーは！？なんでファーだけ、同じ流派の人が一人もいないの！"},
   {n:"coach",t:"おまえの流派には、まだ名前がない。自分でつければいいだろう"}]),
 ...(top?[{n:top.id,f:"pout",l:"casual",t:rgJeal(top.id,"四人の王者")}]:[]),
 {n:"npc",who:"司会者",img:"gala_mc_hype",show:[],t:"そしてもう一つ、大きなお知らせです！ナーガ・エナジーが、すべての地方で戦う特別招待ジムをご紹介します… バンコクのベクタージム！"},
 {n:"nar",t:ploy?"パイリンが黒紫のスーツで舞台に上がった。会場を見渡し、プロイのところで誰よりも長く目を止めた":"パイリンが黒紫のスーツで舞台に上がった。会場を見渡し、シリチャイジムのテーブルで目を止めた"},
 {n:"pailin",f:"happy",t:"この会場のすべてのジムのデータは、もう私のタブレットに入っています …楽しい旅になりますように"},
 {n:"nar",show:[{id:"pailin"},{id:"npc:krerk"}],t:"クルーク氏がパイリンに歩み寄って握手し、肩を軽く二回叩いた。会場の誰が知るよりも、ずっと長い付き合いのように見えた"},
 {n:"nar",show:[],t:"カメラマンが全ジムを呼び、ナーガの看板の前で集合写真を撮った"},
 {fx:G2=>{for(const r of RG_ORDER)rgTouch(G2,RG_CID[r]);}},{n:"coach",t:"さあ、帰って練習だ。ベルト十六本は、いいスーツを着たからって手に入らんぞ"}];}
/* the week after the first cup: the green-gold contract */
const RG_C1_CALL={
 north:["マネージャーさんも、緑の封筒が届きましたよね… 14.3条。私も、あそこで引っかかりました","年の初めに、ベクターからバンコクで練習しないかって契約書が来たんです。そこにも同じ条項がありました。文字までそっくりで"],
 isan:["マネージャーさんにも緑の封筒、来た！？あたしは最後まで読めなかったけど、もうすぐ法学部を受ける弟が、14条が変だって言うんだ","それでね、ベクターも年の初めに契約書を送ってきたんだけど、まったく同じ条項なの"],
 central:["緑と金の封筒、もう届きましたか？クリットさんには、こういうのは読まずにサインしろって言われたことがあります。でも、14.3条を読んでしまって…","あの文章、見覚えがあるんです。ツアーの前にベクターから来た話と、一字一句同じでした"],
 south:["…緑の封筒、来た？","ツアーの前、ベクターの契約書が来た。同じ条項。同じ言葉 …偶然じゃない"]};
function rgCup1(G,r){const cid=RG_CID[r],rin=rgIn(G,"rin"),R=G.region,L=RG_C1_CALL[r];return [
 {n:"nar",bg:"camp",t:"緑と金の封をした手紙がジムに届いた。真ん中に、ナーガの紋の封ろうが押してある"},
 {n:"nar",t:"「四地方王座戦 トロフィー保持者契約」。トロフィーを取ったジムは、宣伝に参加する権利を受け取る契約にサインしてほしいという。先に、出演料の小切手の写しがついていた。฿30,000"},
 {n:"coach",t:"広告を撮るだけで三万？サインしちゃいなよ… それにしても、字が小さすぎない？"},
 ...(rin?[{n:"rin",f:"happy",l:"casual",t:"待ってください。十五分ください"},
   {n:"nar",t:"十五分は一時間になった。リンは二十二ページを全部読み、七か所に赤線を引いた"},
   {n:"rin",f:"sad",l:"casual",t:"19ページ、14.3条です。「所属選手の試合データ、映像および音声は、期限の定めなく、当社および関連会社の権利に帰属する」"},
   {n:"rin",f:"sad",l:"casual",t:"期限の定めなく、というのは、永遠にという意味です。それに「関連会社」がどこなのか、どこにも書いてありません"},
   {n:"rin",f:"happy",l:"casual",t:"三万バーツと引き換えに、ジム全員の全試合のデータを一生ぶん… 一試合あたりにすると、コーヒー代より安いです"}]
  :[{n:"coach",t:"…待て。19ページの14.3条。「所属選手の試合データ、映像および音声は、期限の定めなく、当社および関連会社の権利に帰属する」"},
   {n:"coach",t:"期限の定めなく… ワシは読むのは苦手だが、この言葉が「永遠に」という意味なのはわかる"}]),
 {n:"nar",t:`その夜、ジムの電話が鳴った。相手は${RG[r].champ}`},
 {n:cid,f:"sad",l:"casual",t:L[0]},{n:cid,f:"sad",l:"casual",t:L[1]},
 rin?{n:"rin",f:"sad",l:"casual",t:"ベクターの契約書と主催者の契約書は、同じ人が書いています"}:{n:"coach",t:"ベクターの契約書と主催者の契約書が、そっくり同じとはな… どうも臭うぞ"},
 {n:"nar",t:"緑と金の封筒が、机の上に置いてある。どうしよう",choice:[
   {t:"14.3条を線で消して、送り返す",fx:()=>{R.c1="edit";},then:[
     rin?{n:"rin",f:"happy",l:"casual",t:"添え書きは私が書きます。丁寧に、でもはっきりと"}:{n:"coach",t:"赤ペンをよこせ。ワシが消す"},
     {n:"nar",t:"三日後、ナーガ・エナジーからお礼の電話が来た。声は相変わらずにこやかだった。でも小切手の話は、もう誰もしなかった"}]},
   {t:"しまっておく。まだ何にもサインしない",fx:()=>{R.c1="hold";},then:[
     {n:"coach",t:"それがいい。世の中にタダのものはない。ずっと笑いかけてくるやつの物は、なおさらタダじゃない"}]}]},
 {n:"nar",t:"緑と金の封筒は、事務室の引き出しにしまわれた。金の帽子の社長の、古い借用書の隣に"}];}
/* v1.90 round 6: the North in full — the first arrival, the Tha Sao shrine at Uttaradit (Kati's story), a richer visit, the letter after the cup and Baibua's chats.
   คำเมือง lines are drafts for Man to check. The other regions follow in rounds 7–9 (same hooks). */
const RG_ARRIVE={
 north:(G,D)=>{const top=rgTopGirl(G),kati=rgInT(G,"kati"),me=G.F[(G.region.trip||{}).fid];return [
  {n:"nar",bg:"gas_station",t:`ジムの車は、${D.name}に入る手前の最後のスタンドで給油した。霧がまだ、山の上に低く漂っている`},
  {n:"nar",t:"喫茶店の前に古いバイクが止まっていた。ピンクの髪の女の子が、大きな籐のかごをぎゅっと抱えて立っている"},
  {n:"baibua",f:"happy",l:"casual",t:"着きましたね！シリチャイジムが北部のベルトを集めに来るって聞いて、バイクで待ち伏せしてました"},
  {n:"baibua",f:"happy",l:"casual",t:"カオトムマットです。朝四時から自分で包みました。みんなの分、ありますよ"},
  {n:"nar",t:"全員が一つずつもらった。竹ひごの結び方は、どれもきっちり同じ。マネージャーの分だけ、小さなリボン結びになっていた",choice:[
    {t:"どうしてこれだけリボンなのか聞く",fx:G2=>rgMeet(G2,"baibua",2),then:[{n:"baibua",f:"flustered",l:"casual",t:"な、なんでもないです！手が勝手に結んだんです… 食べてください。すごくおいしいですから"}]},
    {t:"これがいちばんきれいだと褒める",fx:G2=>rgMeet(G2,"baibua",2),then:[{n:"baibua",f:"flustered",l:"casual",t:"マネージャーさん、目ざといですね… それ、いちばん気持ちを込めました"}]},
    {t:"お礼を言って、黙って食べる",fx:G2=>rgMeet(G2,"baibua",1),then:[{n:"baibua",f:"happy",l:"casual",t:"おいしいですか？ …おいしいなら、よかったです"}]}]},
  {n:"baibua",f:"sad",l:"casual",t:"それから… 開会式の日はすみませんでした。私の声が小さくて、司会者さんがマイクを口元まで持ってきてくれて"},
  ...rgIf(kati,[{n:"kati",with:"baibua",f:"happy",l:"casual",t:"全然いいんですよ、バイブアさん！ヒジの話は、会場じゅうにはっきり聞こえてました"},{n:"baibua",f:"flustered",l:"casual",t:"…あれは、大きな声で言ったつもりだったんです"}]),
  {n:"baibua",f:"happy",l:"casual",t:`今の${D.name}の王者とは、私も試合したことがあります。立ち上がりが速いので、第一ラウンドは気をつけてください。第三ラウンドになると、疲れてきますよ`},
  {fx:G2=>{if(me)me.morale=Math.min(100,(me.morale||0)+3);}},
  {n:"nar",t:me?`${me.name}はバイブアの助言をスマホにメモした · 士気 +3`:"みんながバイブアの助言をメモした"},
  ...(top&&top.id!=="kati"?[{n:top.id,f:"pout",l:"casual",t:rgJeal(top.id,"バイブア")}]:[]),
  {n:"coach",t:"ジムの前の店よりおいしい… デーンおばさんには内緒だよ"},
  {n:"nar",t:"バイブアはスタンドを出る車に手を振り、会場まで少し離れてバイクでついてきた"}];}};
/* a scene on the first night of a particular trip */
const RG_TRIPX={
 uttaradit:{bg:"tasao_shrine",steps:G=>{const kati=rgInT(G,"kati");return [
  {n:"nar",t:"宿へ戻る前に、バイブアはみんなをターサオ師範の祠へ連れていった。菩提樹の下の古い木の祠。棚の横に、古いグローブが一組掛かっている"},
  {n:"baibua",f:"happy",l:"casual",t:"ここはターサオ流の生まれた場所です。膝を痛める前は、毎年父が師範に手を合わせに連れてきてくれました"},
  ...(kati?[
   {n:"nar",t:"カティは誰よりも長く祠の前に立っていた。それから少しずつ下がって、石段に座った"},
   {n:"kati",f:"sad",l:"casual",t:"…私、ここで手を合わせる資格があるのか、わからないんです"},
   {n:"kati",f:"sad",l:"casual",t:"私のターサオ流は、見よう見まねなんです。おじいちゃんがお寺の縁日でターサオの先生の試合をこっそり見て、覚えて、私に教えてくれました。おじいちゃんは一度も、正式に弟子入りさせてもらったことがないんです"},
   {n:"kati",f:"sad",l:"casual",t:"バイブアさんは、お父さんからの直系です… 私は、型をまねしただけなんです",choice:[
     {t:"「チャイじいさんは、全部の型を覚えるまで見たんだよ。それはもう、ターサオ流を愛してたってことだよ」",fx:G2=>add(G2,"kati","bond",2),then:[{n:"kati",f:"sad",l:"casual",t:"…小さい頃、毎日夕方に、ジムの裏でこっそりまねして舞ってました。間違えたり、合ってたり。でも、一日もやめませんでした"}]},
     {t:"「バイブアに聞いてみたら」",fx:G2=>rgMeet(G2,"baibua",1),then:[{n:"baibua",with:"kati",f:"happy",l:"casual",t:"何でも聞いてください"}]}]},
   {n:"baibua",with:"kati",f:"sad",l:"casual",t:"カティさん… 知ってますか。私、カティさんがうらやましいんです"},
   {n:"kati",f:"surprised",l:"casual",t:"私がうらやましいんですか！？"},
   {n:"baibua",f:"sad",l:"casual",t:"型は父から教わりました。でも今は、一人でジムを背負って、一人で練習して、父と二人でご飯を食べて… 誰も手伝ってくれないんです"},
   {n:"baibua",f:"happy",l:"casual",t:"カティさんにはクルー・デーンがいて、マネージャーさんがいて、見ててくれる仲間がジムじゅうにいる。カティさんのターサオは、一人の先生からじゃなくて、ジムのみんなからもらったものなんです"},
   {n:"baibua",f:"happy",l:"casual",t:"ムエタイは、血筋の中にあるんじゃありません。今も戦ってる人の中にあるんです… 一緒に手を合わせましょう"},
   {n:"nar",t:"カティとバイブアは並んで祠の前にひざまずき、三回礼をした。風が、棚の横の古いグローブをそっと揺らす"},
   {n:"kati",with:"baibua",f:"happy",l:"casual",t:"…バイブアさん、来年も一緒に、師範に手を合わせに来ましょうね"},
   {n:"baibua",f:"happy",l:"casual",t:"約束する"},
   {fx:G2=>{add(G2,"kati","bond",2);const k=G2.F.kati;if(k)k.morale=Math.min(100,(k.morale||0)+5);rgMeet(G2,"baibua",2);G2.flags.tasaoShrine=1;}},
   {n:"nar",t:"カティ 士気 +5 · カティとバイブアが仲良くなった"}]
  :[{n:"baibua",f:"sad",l:"casual",t:"今年は、一人で来るつもりでした… 一緒に来てくれて、ありがとうございます"},
   {n:"nar",t:"マネージャーはバイブアにならって祠に手を合わせた。風が、棚の横の古いグローブをそっと揺らす",fx:G2=>rgMeet(G2,"baibua",1)},
   {fx:G2=>rgMeet(G2,"baibua",1)}])];}}};
/* the week after the cup: her answer (v1.91.119: to the Jin Long resort, was Vector), in a letter */
const RG_POST={
 north:"シリチャイジムのマネージャー様\n\nジンロンのリゾートに、返事をしました。ブア・ターサオの土地は売りませんって。ジムも、スパも、母の蓮池も、全部です。\n\nその勇気はどこから来たんだと父に聞かれて、「誰に脅されても怖がらなくていい。シリチャイジムを見て」って答えました。父が、二年ぶりに笑ってくれました。\n\nトロフィーは、もうシリチャイジムのものです。でもターサオ流の心は、まだチェンマイにありますよ。お暇なときは、私と父に会いに来てくださいね。\n\n― バイブア"};
/* champion chats: open after her first visit to the camp (or the cup); a reply moves her bond a little and counts as contact */
const RG_CHAT={
 baibua:[
  {id:"bb_mist",x:[
   ["今朝は霧がすごく濃いです。マネージャーさん、もう起きてますか",[["起きてるよ。みんなの練習を見に行くところ",1,"早起きですね。私もこれから練習です"],["まだ。目をつぶったまま打ってる",2,"ふふ、目をつぶっても全部合ってますよ。すごいです"],["この霧だから、運転に気をつけてね",2,"…気をつけます。心配してくれて、ありがとうございます"]]],
   ["父が、シリチャイジムは何年やってるのか聞いてって",[["チャイじいさんの代から、四十年ちょっと",1,"わあ、ブア・ターサオジムより古いって、父が言ってます"],["今度、ジムの古い写真を見せてあげるよ",2,"本当ですか！待ってますね"],["どうして聞くの？",0,"なんでもないです。父が知りたかっただけで"]]],
   ["そろそろ練習に行かないと… 今日はここまでにしますね",[["行っておいで。終わったらまた話そう",2,"はい！終わったら、すぐ連絡しますね"],["無理しないでね",1,"はい。毎回、先にストレッチします"],["わかった",0,"またしても、うちの"]]]]},
  {id:"bb_dad",x:[
   ["今日、父がジムのまわりを二周も歩けたんです！膝がよくなってきたって、お医者さんが",[["よかったね！",1,"ありがとうございます。うれしくて、涙が出ちゃいました"],["シリチャイジムのみんなが応援してるって、お父さんに伝えて",2,"伝えました。父が笑って、あのジムは本当に優しいなって"],["お父さんに無理させないでね",1,"はい。いつも隣を歩いてます"]]],
   ["父は、私に学校へ戻ってほしいみたいです。もうムエタイはしなくていいって… マネージャーさんは、どう思いますか",[["まず、自分が何をしたいか、心に聞いてみて",2,"…心は、試合がしたいって言ってます。わかってたんです。ただ、誰かに言ってほしくて"],["勉強しながら試合することもできるよ",1,"本当にできますか… 考えてみますね"],["お父さんの言うとおりだよ",0,"…はい。考えてみます"]]],
   ["聞いてくれて、ありがとうございます。こういう話ができる人、あまりいなくて",[["何でも話していいよ",2,"…しょっちゅう話しますからね。うるさがらないでくださいね"],["いつでもどうぞ",1,"はい。ありがとうございます"],["どういたしまして",0,"またしても、うちの"]]]]},
  {id:"bb_food",x:[
   ["ゲーンハンレーを大鍋で作ったんです。父と二人じゃ食べきれません",[["ジムにも少し送ってよ",2,"いいですよ！郵便で送りますね… カレーって、郵便で送れるんでしょうか"],["おいしそう",1,"すごくおいしいですよ。母のレシピなんです"],["冷蔵庫に入れておきなよ",0,"はい。私もそうしようと思ってました"]]],
   ["マネージャーさんは、何がいちばん好きですか",[["バイブアのカオトムマット",2,"…そんなこと言われたら、毎週包んじゃいますよ"],["市場の前のカオマンガイ",1,"カティさんが好きなお店ですね。私も行ってみます"],["何でもいいよ",0,"何でも食べられるのは、いいことですね"]]],
   ["同じチェンマイにいるのに、マネージャーさん、まだ私の秘密のカオソーイ屋さんに行ってないですよね。今度、お連れしますね",[["約束だよ",2,"約束です！そのお店、まだ誰も連れていったことないんですよ"],["ジムのみんなも連れていこう",1,"いいですよ。でもお店、テーブルが二つしかないんです、ふふ"],["空いてたらね",0,"はい。お暇なときに"]]]]},
  {id:"bb_elbow",x:[
   ["今日は蓮咲きのバックヒジを百回練習しました。腕が取れそうです",[["えらいね。でも少し休んで",2,"はい… 休んでって言ってくれる人がいるなら、休みます"],["カティにも教えてあげてくれる？",1,"いいですよ！その代わり、カティさんの技も私に教えてくださいね"],["百回じゃ少ないよ",0,"…マネージャーさん、私の先生より厳しいです"]]],
   ["知ってますか。このヒジ、お寺の池に咲く蓮を見て、父が思いついたんです",[["ターサオ流らしい美しさだね",2,"はい… 父のムエタイは、本当にきれいなんです。全国の人に見てほしい"],["蓮に棘なんてあったっけ？",1,"ありません！みんなが勝手に呼んでるだけで、私がつけたんじゃないんです、ふふ"],["蓮、いいね",0,"またしても、うちの"]]],
   ["もしいつか、リングでカティさんと当たったら、マネージャーさんはどっちを応援しますか",[["こっそりバイブアを応援するよ",2,"…カティさんには内緒ですよ。私も、こっそりマネージャーさんを応援します"],["両方応援するよ",1,"うまい答えですね… 私も、カティさんを応援しますね"],["カティだよ",0,"ふふ、それが正しいです"]]]]},
  {id:"bb_vector",x:[
   ["ジンロンのリゾートの人が、また来ました。土地の値段を二百万上げるって",[["一人で決めちゃだめだよ",2,"…はい。これからは毎回、先にマネージャーさんに相談しますね"],["ブア・ターサオジムは売り物じゃないよ",2,"父と同じこと言ってます… もう一人から聞けて、うれしいです"],["二百万は大きいね",0,"…はい。わかってます"]]],
   ["ときどき思うんです。土地を売れば、ならず者が、母やマッサージのお姉さんたちに嫌がらせするのをやめてくれるかなって",[["ほかにも方法はいっぱいある。一緒に探そう",2,"…本当に一緒に考えてくれるんですね。ありがとうございます"],["大変なの、よくわかるよ",1,"はい… わかってくれて、ありがとうございます"],["それも一つの方法だね",0,"またしても、うちの"]]],
   ["マネージャーさんと話すと、心が軽くなります… どうしてでしょう",[["もう一人で背負ってないからだよ",2,"…はい。私、もう一人で背負ってないんですね"],["いつでも連絡して",1,"はい！しょっちゅう連絡しますね"],["ならいいわ",0,"またしても、うちの"]]]]}]};
if(typeof CHAT!=="undefined")for(const k in RG_CHAT)CHAT[k]=RG_CHAT[k];
/* v1.90 round 7: Isan in full — Tabtim hitches a ride on the first trip, Buriram brings Vector (Vega + Pailin) and Ploy's answer, a richer visit, the letter after the cup and Tabtim's chats. Isan lines are drafts for a native speaker to check. */
RG_ARRIVE.isan=(G,D)=>{const top=rgTopGirl(G),ploy=rgInT(G,"ploy"),me=G.F[(G.region.trip||{}).fid];return [
  {n:"nar",bg:"gas_station",t:"田んぼの中を、まっすぐな道がどこまでも続く。前方の廃業したスタンドの前に、煙を上げたバイクが止まっていた。赤い髪の女の子が、道の真ん中で両手を振っている"},
  {n:"tabtim",f:"happy",l:"casual",t:"止まって止まって！シリチャイジムだよね？あたし、タプティム！ちょうどバイク壊れちゃってさ。会場まで乗せて！"},
  {n:"nar",t:"誰かが答える前に、タプティムは前のドアを開け、平気な顔で運転手の隣に座った"},
  {n:"tabtim",f:"happy",l:"casual",t:"あたし、前に座るね。酔うから… うそ、酔わないよ。マネージャーさんの近くに座りたいだけ、あはは。冗談冗談！恋人にしちゃうぞ。それも冗談！",choice:[
    {t:"「二回も冗談って言うなら、冗談じゃないんだよ」",fx:G2=>rgMeet(G2,"tabtim",2),then:[{n:"tabtim",f:"flustered",l:"casual",t:"…ええっ！真面目に返されちゃった。あたし、もうネタがないよ"}]},
    {t:"笑って、そのまま運転する",fx:G2=>rgMeet(G2,"tabtim",1),then:[{n:"tabtim",f:"happy",l:"casual",t:"あはは、落ち着いてるなあ。あたし、落ち着いた人、好きだよ"}]},
    {t:"「シートベルトも締めてね」",fx:G2=>rgMeet(G2,"tabtim",1),then:[{n:"tabtim",f:"pout",l:"casual",t:"締めた締めた… もう、マネージャーさんって真面目だなあ"}]}]},
  ...(top?[{n:top.id,f:"pout",l:"casual",t:rgJeal(top.id,"タプティム")}]:[]),
  ...rgIf(ploy,[{n:"tabtim",f:"happy",l:"casual",t:"プロイ！また会ったね！開会式からずっと考えてたんだけどさ… チェンマイに長くいるコラートの人のパンチって、まだコラートパンチって呼べるの？"},
    {n:"ploy",f:"flustered",l:"casual",t:"…前を向いて座って。首ひねるよ"},
    {n:"tabtim",f:"happy",l:"casual",t:"まっすぐ聞いてるだけ。けなしてるんじゃないよ …ほんとに知りたいんだ"},{fx:G2=>{G2.flags.ttJab=1;}}]),
  {n:"nar",bg:"somtam_stall",t:"タプティムは道中ずっとしゃべり続け、道ばたのソムタム屋に寄らせた。「ここ、地方でいちばんおいしいんだよ。あたしのおごり！」"},
  {n:"tabtim",f:"happy",l:"casual",t:`今の${D.name}の王者は、あたしの家の近くの人なんだ。蹴りは重いけど、左のガードが低いの。左の蹴りを合わせてみて`},
  {fx:G2=>{if(me)me.morale=Math.min(100,(me.morale||0)+3);}},
  {n:"nar",t:me?`${me.name}はタプティムの助言を覚えた · 士気 +3`:"みんながタプティムの助言を覚えた"},
  {n:"coach",t:"ここのソムタム、辛くて涙が出た… だが、本当にうまい"},
  {n:"tabtim",f:"happy",l:"casual",t:"じゃあね、みんな！あたし、リングの横で応援してる… どっちを応援するかは、教えないけどね、あはは"}];};
RG_TRIPX.buriram={bg:"night_isan",steps:G=>{const ploy=rgInT(G,"ploy");return [
  {n:"nar",t:"同じ夜、同じリング。うちの試合の前のセミファイナルで、ベクタージムの選手が第二ラウンドでKO勝ちした"},
  {n:"npc",who:"ヴェガ",t:"第二ラウンド、相手のガードが遅れると、データが言っていました …データは嘘をつきません"},
  ...(ploy?[
   {n:"npc",who:"リングサイドの賭け師",t:"あのコラートの女はさ、チェンマイのジムにずいぶんいるだろ。コラートパンチはまだ本物なのかい。それとも名前だけか"},
   {n:"nar",t:"周りの人が笑った。プロイには全部聞こえていた。でも、振り向かなかった"},
   (G.vec&&!G.vec.legacy&&G.vec.end)?{n:"pailin",f:"happy",t:"（ささやき声）振り向かないで、プロイ。私はもう、あなたの代わりに言い返せない。コラートで、そう約束したでしょう"}:{n:"pailin",f:"happy",t:"プロイ、ベクターにいらっしゃい。ここでは、誰もあなたをコラートムエタイとして見ない。ベクターでは、あなたは私の持っている最高のデータよ"},
   {n:"npc",who:"ヴェガ",t:"プロイさん… 練習場、まだ空いてますよ。誰も使えなくて"},
   {n:"ploy",f:"angry",l:"casual",with:"pailin",t:"パイリン姉さん。言葉では答えないよ"},
   {n:"nar",t:"プロイはリングの横のウォームアップ場所へ行き、ミットを取って、見ていたタプティムに差し出した"},
   {n:"ploy",f:"happy",l:"casual",t:"持ってて。しっかりね"},
   {n:"nar",t:"水牛みたいなフックを一発。そこにいた全員が振り向くほどの音がして、タプティムは三歩後ろへ吹き飛んだ"},
   {n:"tabtim",f:"surprised",l:"casual",with:"ploy",t:"いったあ！手がヒジまでしびれた… みんな、これ本物だよ！ほんとのほんとに本物！"},
   ...(G.flags.ttJab?[{n:"tabtim",f:"flustered",l:"casual",with:"ploy",t:"プロイ… あの日の質問、取り消すね。聞く相手をまちがえてた"},{n:"ploy",f:"happy",l:"casual",with:"tabtim",t:"…聞いていいよ。自分でも、毎日聞いてるから"}]:[]),
   {n:"npc",who:"リングサイドの賭け師",t:"…本物"},
   {n:"pailin",f:"sad",t:"…私のデータは、このパンチの重さを一度も測れませんでした"},
   {n:"nar",show:[{id:"pailin"},{id:"ploy",l:"casual",f:"sad"}],t:"パイリンはヴェガと一緒に背を向けて歩き出した。でも扉を出る前に、もう一度だけプロイを見た",choice:[
     {t:"「あのパンチは、プロイ自身のものだよ。ほかの誰のでもない」",fx:G2=>add(G2,"ploy","bond",2),then:[{n:"ploy",f:"flustered",l:"casual",t:"…言わなくてもわかってるよ。でも、言ってもらえると… ありがとう"}]},
     {t:"「お姉さん、まだ心配してくれてるよ」",fx:G2=>add(G2,"ploy","bond",1),then:[(G.vec&&!G.vec.legacy&&G.vec.end)?{n:"ploy",f:"happy",l:"casual",t:"わかってる。コラートのときから、姉さんは妹として心配してくれてる …相変わらず、こっそりタイムを計ってるけどね"}:{n:"ploy",f:"sad",l:"casual",t:"わかってるよ… パイリン姉さんの心配は、データを心配してるだけ。妹として心配してくれるようになったら、そのときに話しに行く"}]}]},
   {fx:G2=>{const p=G2.F.ploy;if(p)p.morale=Math.min(100,(p.morale||0)+5);rgMeet(G2,"tabtim",1);G2.flags.ployKorat=1;}},
   {n:"nar",t:"プロイ 士気 +5"}]
  :[{n:"pailin",f:"happy",t:"シリチャイジムは、私のデータよりも遠くまで来ましたね …興味深いです"},
   {n:"tabtim",f:"happy",l:"casual",t:"データデータって、バンコクの人はほんとにデータが好きだなあ。あたしはソムタムのほうがいいよ、あはは"},
   {fx:G2=>rgMeet(G2,"tabtim",1)}])];}};
RG_POST.isan="マネージャーさんへ\n\n父ちゃん、家に帰ってから三日間、一言もしゃべらなかったんだ。\n\n四日目に、父ちゃんの古い腰布を、あたしの枕元に置いてくれた。若い頃、試合で使ってたやつ。そのとき一言だけ「蹴るなら蹴れ。その代わり、とことん蹴れ」って。\n\n一晩中泣いちゃったよ。誰にも言わないでね。\n\nトロフィーはシリチャイジムのものだね。大事にしてね。いつか取り返しに行くから、あはは。\n\n― タプティム";
RG_CHAT.tabtim=[
 {id:"tt_fee",x:[
  ["マネージャーさん！うちの末っ子が大学に受かったよ！！",[["おめでとう！ここまで学校に行かせたタプティムがすごいよ",2,"…ええっ、弟じゃなくてあたしを褒めるの。泣いちゃうじゃん"],["お祝いする？",1,"村じゅうに焼き鍋をごちそうだ！マネージャーさん、半分出してね、あはは"],["何学部？",1,"法学部！緑の封筒の契約書を読んでくれた、あの子だよ"]]],
  ["でも学費がすっごく高いんだ… あと何試合も勝たないと",[["一人で背負わないで。何でも言ってね",2,"…優しいなあ。あたし、慣れてないよ"],["勝てるよ。タプティムの蹴り、すごく重いんだから",1,"あはは、そうだね！あたしの蹴りは、学費も払えるんだ"],["奨学金っていう手もあるよ",1,"そっか！弟に聞いてみるね"]]],
  ["先に練習してくるね！十回蹴ったら、一回で教科書一冊ぶん、あはは",[["がんばって",1,"がんばる！"],["こっちの分も蹴ってきて",2,"まかせて！十一回目は、マネージャーさんの分ね"],["休むのも忘れないで",1,"わかってるって。ほんと心配性だなあ"]]]]},
 {id:"tt_somtam",x:[
  ["ジムの子にソムタムの作り方を教えたんだ。唐辛子二十本入れたら、泣いちゃった、あはは",[["二十本はやりすぎ！",1,"どこが！イサーンの人は三十本なんて普通だよ"],["そのレシピ、うちのジムにも送ってよ",2,"いいよ！でもテーウおばさんには内緒ね。うちの家の秘伝なんだ"],["その子、大丈夫？",1,"大丈夫大丈夫。水を三本飲んで、もうあたしのことからかってる"]]],
  ["マネージャーさんは、辛いの食べられる？",[["余裕だよ",1,"ほんと！？じゃあ今度、十本入りを作ってあげる"],["少しなら",1,"大丈夫。辛さ控えめで作るね。一人だけの特別だよ"],["タプティムが作るなら食べられるよ",2,"…もう、マネージャーさん！そんなこと言われたら、手元が狂っちゃう"]]],
  ["朝市でソムタム売ってくるね。弟の学費を稼がなきゃ！",[["いっぱい売れますように",1,"臼が空っぽになるまで売るよ！"],["一皿取っておいて",2,"もう取ってあるよ。パラー増量でね！"],["わかった",0,"うん！"]]]]},
 {id:"tt_live",x:[
  ["ジムの配信、毎日見てるんだ。すっごくおもしろい。クルー・デーンって、ほんとに怖いの？",[["顔は怖いけど、優しいよ",1,"やっぱり！怖い顔して、こっそり子どもたちにお菓子あげてるの、配信で見たもん"],["配信、毎日見てるの？",2,"…もう、そう聞かれたら、なんて答えればいいの。そうだよ、毎日見てるよ。満足した？"],["ほんとに怖いよ。ジムの周りを走らされるから気をつけて",1,"あはは、いつかあたしも、そっちのジムの周りを走りに行くよ"]]],
  ["配信のコメントに、タプティムの蹴りはイサーンでいちばんきれいだって書いてあった",[["ほんとのことだよ",2,"…あはは、マネージャーさんが書いたんじゃないの。あのアカウント名、あやしいんだよなあ"],["その人、見る目があるね",1,"ほんと、見る目あるよ！「いいね」押してくる"],["コメントはあんまり読まないほうがいいよ",1,"あはは、わかってる。でも、いいコメントなら読んでもいいでしょ"]]],
  ["次は、マネージャーさんも配信に映ってね。待ってるから",[["手を振るよ",2,"振って振って。あたしも振り返すから… 見えないだろうけど"],["カメラは恥ずかしいな",1,"恥ずかしがらなくていいよ。マネージャーさんの顔、けっこういい線いってるから、あはは"],["約束はできないな",0,"もう！"]]]]},
 {id:"tt_dad",x:[
  ["今日、父ちゃんから電話が来て、ご飯食べたかって聞かれた… 父ちゃんから電話なんて、初めてだよ",[["お父さん、心を開き始めてくれたんだね",2,"…あたしもそう思う。食べたって答えちゃった。まだ食べてないのに、あはは"],["それで、食べたの？",1,"まだ！父ちゃんと同じこと聞くんだから"],["よかったね",1,"ありがとね。今日は一日中にこにこしてる"]]],
  ["いつか、父ちゃん、あたしの試合を見に来てくれると思う？",[["絶対来るよ。タプティムがこのまま蹴り続ければ",2,"…じゃあ、父ちゃんが来るまで、ずっと蹴り続けるね"],["お父さんを誘ってみなよ",1,"そうだね、誘ってみる… 父ちゃんが来なかったら、代わりに来てね"],["どうかなあ",0,"…そっか"]]],
  ["聞いてくれてありがとね。こんな話できるの、マネージャーさんだけなんだ",[["いつでも話してね",2,"…あはは、笑いごとじゃない。照れるよ"],["いつでもどうぞ",1,"ありがと！"],["どういたしまして",0,"うん"]]]]},
 {id:"tt_kick",x:[
  ["跳び蹴り、前よりもうちょっと高くなったよ！あと少しで電球に届きそう",[["電球を割らないでね",1,"もう一個割っちゃった、あはは。父ちゃんには内緒ね"],["もうロケットより高い？",2,"…ロケットの話、まだ覚えててくれたの？うれしいな"],["すごいね",1,"すごいでしょ。もっと褒めて"]]],
  ["もしリングであたしとプロイが当たったら、どっちが勝つと思う？",[["蹴りならタプティム、パンチならプロイ",2,"誰も傷つかない答えだね。頭いいなあ"],["プロイだよ。うちのジムの子だから",1,"もう！自分のジムのひいきじゃん。プロイに言いつけてやる"],["さあね",0,"そんなどっちつかずの答え、つまんないよ"]]],
  ["練習の続きしてくるね。あと百回蹴る！",[["こっちの分も蹴ってきて",2,"百回目は、マネージャーさんの分ね！"],["無理しないでね",1,"わかってる、わかってる"],["わかった",0,"うん！"]]]]}];
CHAT.tabtim=RG_CHAT.tabtim;
/* v1.90 round 8: the South in full — Chaba's sidecar at the bus terminal, Mali's home at Chaiya and the pier at Don Sak (Mali's story), a richer visit, the letter after the cup and Chaba's chats. Southern lines are drafts for a native speaker to check. */
RG_ARRIVE.south=(G,D)=>{const top=rgTopGirl(G),mali=rgInT(G,"mali"),me=G.F[(G.region.trip||{}).fid];return [
  {n:"nar",bg:"bus_terminal",t:"一晩中走って、ジムの車は夜明けにバスターミナルへ着いた。出口の横に、色あせたサイドカーつきのバイクが一台だけ止まっている"},
  {n:"chaba",f:"happy",l:"casual",t:"…宿は、路地の中。大きい車は入れない。サイドカーに乗って。一人ずつ"},
  {n:"nar",t:"チャバーはサイドカーの席を指さし、マネージャーだけを見た。説明は何もなかった",choice:[
    {t:"チャバーが指したとおりに座る",fx:G2=>rgMeet(G2,"chaba",2),then:[{n:"nar",t:"チャバーは必要以上にゆっくり走った。道中、一言もしゃべらない。でも、道の穴は一つ残らずよけてくれた"}]},
    {t:"どうして最初に選んでくれたのか聞く",fx:G2=>rgMeet(G2,"chaba",2),then:[{n:"chaba",f:"flustered",l:"casual",t:"…聞かなくていい。早く乗って"}]},
    {t:"先にほかの人を乗せてもらう",fx:G2=>rgMeet(G2,"chaba",1),then:[{n:"chaba",f:"happy",l:"casual",t:"…わかった。次に"},{n:"nar",t:"最後の一回。全員もう着いているのに、チャバーはマネージャー一人だけを迎えに戻ってきた"}]}]},
  ...(top&&top.id!=="mali"?[{n:top.id,f:"pout",l:"casual",t:rgJeal(top.id,"チャバー")}]:[]),
  ...rgIf(mali,[{n:"mali",f:"happy",l:"casual",with:"chaba",t:"チャバーお姉ちゃん！二回目はマリがサイドカーに乗りますね！子どもの頃も、こうやって乗せてくれましたよね！"},
    {n:"chaba",f:"happy",l:"casual",t:"…まだ人違いしてる"},{n:"nar",t:"でも二回目にサイドカーに乗ったのは、マリだった。チャバーは誰にも頼まれていないのに、浜辺を一周遠回りした"},
    {n:"chaba",f:"sad",l:"casual",with:"mali",t:"…マリ。ムエタイ、やめなよ"},{n:"mali",f:"surprised",l:"casual",t:"えっ？チャバーお姉ちゃん、今なんて言いました？"},{n:"chaba",f:"happy",l:"casual",t:"…なんでもない"},{fx:G2=>{G2.flags.cbQuit=1;}}]),
  {n:"chaba",f:"happy",l:"casual",t:`${D.name}… 王者、パンチ重い。でも足が遅い …第三ラウンドから、入って`},
  {fx:G2=>{if(me)me.morale=Math.min(100,(me.morale||0)+3);}},
  {n:"nar",t:me?`${me.name}はチャバーの助言を覚えた · 士気 +3`:"みんながチャバーの助言を覚えた"},
  {n:"coach",t:"本当に口数の少ない子だ… だが、一言残らず役に立つ"}];};
RG_TRIPX.surat={bg:"mali_home",steps:G=>{const mali=rgInT(G,"mali");return mali?[
  {n:"nar",t:"試合の翌朝、マリが車をチャイヤーに寄らせた。「マリの家、ちょうど通り道なんです！」。本当は四十キロの遠回りだ"},
  {n:"nar",t:"マリの母の家に着くと、弟妹が三人走ってきてマリに抱きついた。母が縁台いっぱいにカオヤムを並べる"},
  {n:"npc",who:"マリのお母さん",t:"おかえり！まずご飯だよ、みんなも食べて… あら、あの子はどうして家の前に立ってるの"},
  {n:"nar",show:[{id:"chaba",l:"casual"}],t:"チャバーは門の前でバイクにもたれて立ち、マリの母に二回呼ばれても入ってこなかった"},
  {n:"mali",f:"sad",l:"casual",with:"chaba",t:"チャバーお姉ちゃん… マリが六つのとき、さよならも言わずにいなくなっちゃいましたよね。マリ、毎日夕方、家の前で待ってたんですよ"},
  {n:"chaba",f:"sad",l:"casual",t:"…"},
  {n:"nar",bg:"pier_south",t:"その午後、ドンサックの港。船を待つあいだに、チャバーが桟橋の端のマリの隣に来て座った"},
  {n:"chaba",f:"sad",l:"casual",t:"あの年、兄さんの舟がひっくり返った。兄さんの脚、動かなくなって、母さんがその夜のうちにプーケットへ引っ越した。医者と、仕事を探しに"},
  {n:"chaba",f:"sad",l:"casual",t:"マリのこと、忘れてない …どう言えばいいか、わからなかった。時間がたつほど、言えなくなった"},
  ...(G.flags.cbQuit?[{n:"chaba",f:"sad",l:"casual",with:"mali",t:"やめなって言ったのは… 毎日、車椅子の兄さんを見てるから。マリに、ああなってほしくない"},
   {n:"mali",f:"sad",l:"casual",with:"chaba",t:"マリは、戦いたいから戦ってるんです。チャバーお姉ちゃんが、今も戦ってるのと同じです"},{n:"chaba",f:"flustered",l:"casual",t:"…わかった。じゃあ、けがしちゃだめ"}]:[]),
  {n:"mali",f:"sad",l:"casual",with:"chaba",t:"…どうして、お手紙一通くれなかったんですか。あのとき、マリ、もう字が読めたんですよ",choice:[
    {t:"「今からでも遅くないよ。二人とも」",fx:G2=>{add(G2,"mali","bond",2);rgMeet(G2,"chaba",1);},then:[{n:"chaba",f:"flustered",l:"casual",t:"…遅くない"}]},
    {t:"黙って、二人だけで話してもらう",fx:G2=>{add(G2,"mali","bond",1);rgMeet(G2,"chaba",2);},then:[{n:"nar",t:"マネージャーは離れたところに立った。長いあいだ、言葉の代わりに、波が桟橋の柱に当たる音だけがしていた"}]}]},
  {n:"chaba",f:"flustered",l:"casual",t:"…書いた。十一通。一通も、出してない。まだ引き出しの中"},
  {n:"mali",f:"surprised",l:"casual",t:"十一通！？ …チャバーお姉ちゃん、全部マリに送ってください！もう、しまっておいちゃだめですよ！"},
  {n:"nar",t:"マリは泣きながら笑った。チャバーは手を伸ばし、マリの頭を二回なでた。マリがまだ小さかった頃みたいに"},
  {n:"chaba",f:"happy",l:"casual",t:"…大きくなった。マリ。泣き虫は、同じ"},
  {n:"mali",f:"happy",l:"casual",t:"もう泣き虫じゃありません！ …ちょっとだけです"},
  {fx:G2=>{add(G2,"mali","bond",2);const m=G2.F.mali;if(m)m.morale=Math.min(100,(m.morale||0)+5);rgMeet(G2,"chaba",2);G2.flags.chabaMali=1;}},
  {n:"nar",t:"マリ 士気 +5 · マリとチャバーが仲直りした"}]
 :[{n:"nar",bg:"pier_south",t:"帰る前、チャバーがマネージャーをドンサック港の桟橋の端へ連れていった。最後の渡し船を待っている"},
  {n:"chaba",f:"sad",l:"casual",t:"…子どもの頃、チャイヤーの隣の家に、小さい子がいた。よく泣く子。引っ越すとき、さよなら言えなかった"},
  {n:"chaba",f:"happy",l:"casual",t:"もう大きくなってる …きっとどこかで、ムエタイしてる"},
  {fx:G2=>rgMeet(G2,"chaba",2)}];}};
RG_POST.south="マネージャーさん\n\nナーガに言った。兄さんの話を使った広告、消してって\n\n消えた\n\n兄さんが、シリチャイジムにありがとうって。リングの横で車椅子から見た日が、舟がひっくり返ってから、いちばんいい日だったって\n\nトロフィーは、もうマネージャーさんのところ。大事にして\n\n― チャバー\n\n追伸 手紙十一通、マリに送った";
RG_CHAT.chaba=[
 {id:"cb_sea",x:[
  ["…今日、波が高い",[["海に出るなら気をつけてね",2,"…出ない。家にいる。考えてた…なんでもない"],["砂の上を走る練習してるの？",1,"走った。十周"],["うむ",0,"…"]]],
  ["兄さんが、連絡しろって",[["お兄さん、優しいね",1,"…自分で言った。私じゃない"],["連絡くれてうれしいよ",2,"…わかった"],["どうしたの？",0,"なんでもない"]]],
  ["練習行く",[["行っておいで。また連絡してね",2,"…うん"],["がんばれ！",1,"うん"],["わかった",0,"…"]]]]},
 {id:"cb_bro",x:[
  ["兄さん、十秒立てた。今日",[["すごい！おめでとうって伝えて",2,"言った。兄さん、泣いた …私も。ちょっとだけ"],["少しずつよくなってるね",1,"…うん。医者もそう言った"],["たった十秒か",0,"…十秒は、長い"]]],
  ["兄さんが、シリチャイジム見たいって",[["いつでも来て。スロープを作って待ってるよ",2,"…スロープ。兄さんに言う。絶対、喜ぶ"],["大歓迎だよ",1,"うん、ありがと"],["遠いよ",0,"…知ってる"]]],
  ["ありがと。マネージャーさん",[["お礼なんていいよ",1,"…でも、ありがと"],["チャバーも、もっと連絡してよ",2,"…やってみる"],["どういたしまして",0,"うん"]]]]},
 {id:"cb_food",x:[
  ["ゲーン・タイプラー、食べた？",[["まだ食べたことない",1,"…一回も？プーケット来たら、連れてく"],["自分には辛すぎるよ",1,"弱い"],["ジムにも送ってよ",2,"…送った。二瓶。明日着く"]]],
  ["家の前のコーピー屋。熱いお茶、いちばんおいしい",[["一緒に座りたいな",2,"…空いてる席、一つある。私の隣"],["朝の熱いお茶はいいね",1,"うん。毎朝"],["コーヒーのほうが好きだな",0,"…わかりました"]]],
  ["お腹すいた。食べてくる",[["いっぱい食べてね",1,"うん"],["写真も撮って見せてね",2,"…（カオマンガイの写真が一枚届いた。文字はなし）"],["わかった",0,"…"]]]]},
 {id:"cb_mali",x:[
  ["マリ、一日二十通メッセージ送ってくる",[["返事してる？",1,"してる …一日、一通"],["マリは十年以上も待ってたんだよ",2,"…知ってる。増やす。二通に"],["多すぎない？",0,"…多くない"]]],
  ["マリ、すごく上手になった。マネージャーさんの教え方がいい",[["マリ本人ががんばったんだよ",2,"…同じこと言う。マリも、マネージャーさんのこと、そう言ってた"],["教えてるのはクルー・デーンだよ",1,"クルー・デーンも"],["褒めてくれてありがとう",0,"うん"]]],
  ["マリのこと、お願い",[["ちゃんと見てるよ",2,"…信じる"],["チャバーも自分で見においでよ",1,"…行く"],["マリはもう大人だよ",0,"…まだ、子ども"]]]]},
 {id:"cb_naka",x:[
  ["ナーガが、また契約書送ってきた",[["まだサインしないで。リンに見てもらおう",2,"…リンに送った。赤線、十二か所"],["お金は高い？",0,"…お金、どうでもいい"],["サインしたくないなら、しなくていいんだよ",1,"しない"]]],
  ["クルークさん、ずっと笑ってる …嫌い",[["ずっと笑ってる人がいちばん怖いよ",2,"…マネージャーさんも、同じこと思ってる"],["あの人、優しいと思うけど",0,"…違う"],["気をつけてね",1,"気をつけてる"]]],
  ["…マネージャーさんと話すと、眠れる",[["じゃあ毎晩連絡してよ",2,"…わかった"],["いい夢だね",1,"うん。おやすみ"],["もう寝なよ",0,"…"]]]]}];
CHAT.chaba=RG_CHAT.chaba;
/* v1.90 round 9: the Central Plains in full — Alicia's live stream on the first trip, Lopburi's monkeys, the draft Naka League contract (Rin's story) at Suphan, a richer visit, her post after the cup and Alicia's chats. */
RG_ARRIVE.central=(G,D)=>{const rin=rgInT(G,"rin"),me=G.F[(G.region.trip||{}).fid];G.region.alClip=1; /* v1.91.274 (Man): Mr. Krit's cut clip — she starts out set against Sirichai */
 const A=rgLine("alicia");return [
  {n:"nar",bg:"camp_hanuman",t:`いよいよ、${D.name}へ向かう途中、ジムの車はハヌマーン・ロッブリージムの前で止められた。リングライトと、自撮り棒のカメラが待っている。でも、配信はしていなかった`},
  A("pout","シリチャイジムですよね。ハヌマーンジムのアリシアです。降りなくていいですよ。長くは話しませんから"),
  {n:"npc",who:"クリット氏 個人マネージャー",img:"krit",t:"アリシアは、全国の女子ムエタイの顔なんですよ。あちらのマネージャーさんの発言は、聞き流せませんね"},
  A("pout","インタビューの動画、見ました。「女子選手が売れるのは顔のおかげだ」っていう言葉も"),
  A("angry","ずっとそう言われてきました。まさか、女子ムエタイのジムのマネージャーから聞くなんて",{choice:[
    {t:"「あの言葉には、続きがあるんだ」",fx:G2=>rgMeet(G2,"alicia",1),then:[A("pout","動画は嘘をつきません。口が動いてるのを見ましたから")]},
    {t:"「動画を見せてもらえる？」",fx:G2=>rgMeet(G2,"alicia",1),then:[{n:"nar",t:"動画は六秒。文の途中から始まり、言い終わる前に切れていた"},A("pout","六秒で十分です")]},
    {t:"反論せずに、最後まで聞く",fx:G2=>rgMeet(G2,"alicia",2),then:[A("pout","…少なくとも、最後まで聞いてくれましたね")]}]}),
  ...rgIf(rin,[{n:"rin",f:"pout",l:"casual",with:"alicia",t:"この動画は六秒です。インタビューは十四分ありました。私も同じ部屋にいたので、覚えています"},
    A("pout","…あなたはこのジムの人だから、そう言うに決まってます")]),
  A("angry","中部のすべての会場で、あなたのジムに勝ちます。女子ムエタイは売り物じゃないって、みんなに見せますから"),
  A("pout","…この県の王者は、前にうちのジムで練習してました。ストレートは得意ですけど、ローキックが苦手です。助けてるんじゃありませんよ。知らないせいで誰かが負けるのが、嫌なだけです"),
  {fx:G2=>{if(me)me.morale=Math.min(100,(me.morale||0)+3);}},
  {n:"nar",t:me?`${me.name}はアリシアの助言を覚えた · 士気 +3`:"みんながアリシアの助言を覚えた"},
  {n:"coach",t:"怒ってるのに、ちゃんと教えてくれる子だ …根は悪い子じゃない。誰かが間違ったことを吹き込んだんだろうな"}];};
RG_TRIPX.lopburi={bg:"lopburi_monkeys",steps:G=>{const top=rgTopGirl(G),fah=rgInT(G,"fah");return [
  {n:"nar",t:"その夕方、みんなでプラプラーンサームヨートに寄ってお土産を買った。車を降りる前に、猿の群れが十匹以上、屋根に飛び乗ってきた"},
  {n:"nar",t:"いちばん大きな猿がお土産のお菓子を袋ごとひったくり、電柱の上に座って、みんなの前で開けて食べ始めた"},
  fah?{n:"fah",f:"angry",l:"casual",t:"こらっ！それファーのお菓子！今すぐ下りてきなさい、柱から蹴り落とすから！"}:{n:"coach",t:"取り返そうとするな。仲間を五十匹呼ばれるぞ"},
  {n:"nar",t:"別の猿が、車の後ろに干してあったバンテージを取って、選手みたいに頭に巻き、みんなに向かってガードを構えた"},
  ...(fah?[{n:"fah",f:"surprised",l:"casual",t:"うちの新人より、いいガードだな"}]:[]),
  ...(top?[{n:top.id,f:"happy",l:"casual",t:"先に写真撮りましょう！この動画、絶対ジムのページに載せないと！"}]:[]),
  {n:"coach",t:"もういい… 来年、バンテージを返してもらいに来よう。あいつ、もうロッブリー王者になってるかもしれんな"},
  {fx:G2=>{for(const f of roadRiders(G2))f.morale=Math.min(100,(f.morale||0)+2);}},
  {n:"nar",t:"みんなお腹が痛くなるほど笑った · 全員の士気 +2 · バンテージが一組なくなった"}];}};
RG_TRIPX.suphan={bg:"hotel_room",steps:G=>{const rin=rgInT(G,"rin");return rin?[
  {n:"nar",t:"夜十時、部屋の扉がノックされた。アリシアが立っている。パーカーのフードをかぶり、手には分厚いファイル"},
  {n:"alicia",f:"sad",l:"casual",t:"夜遅くにすみません… リンを貸してもらえますか。一時間だけ"},
  {n:"alicia",f:"sad",l:"casual",with:"rin",t:"ナーガリーグの契約書の草案です。個人マネージャーはすごくいい話だから、今週中にサインしろって。契約書を読むの、得意ですよね？見てもらえませんか"},
  {n:"rin",f:"happy",l:"casual",t:"いいですよ。赤ペンと、コーヒーを一杯お願いします"},
  {n:"nar",t:"一時間は三時間になった。四十ページの紙がベッドいっぱいに広がり、リンは二十三か所に赤線を引いた"},
  {n:"rin",f:"sad",l:"casual",t:"第9条です。選手の映像とコンテンツの収入は、会社が七十パーセント、選手が三十パーセント。契約期間中ずっと、です"},
  {n:"rin",f:"sad",l:"casual",t:"第21条です。契約期間は十年、自動更新。解約するなら、過去三年分の収入と同じ額の違約金がかかります"},
  {n:"rin",f:"sad",l:"casual",t:"それから、14.3条… 緑の封筒と一字一句同じです。試合データ、映像、音声は、永遠に関連会社のものになります"},
  {n:"alicia",f:"sad",l:"casual",t:"…三十パーセント。十年。永遠に。私のマネージャーは「業界の標準」だって言ってました"},
  {n:"rin",f:"happy",l:"casual",t:"数字は読めます。でも、業界で本当にこんな契約をするのかどうかは、わかりません。あなたのほうが詳しいはずです"},
  {n:"alicia",f:"happy",l:"casual",t:"…こんな契約、誰もしませんよ。いいジムなら、選手に最低でも半分は渡します。それに、スポーツ選手の契約に「永遠に」なんて書く勇気のある人はいません"},
  {n:"nar",t:"アリシアはリンの手から赤ペンを取り、9条と21条と14.3条に、自分の手でもう一度丸をつけた",choice:[
    {t:"「二人が組めば、契約書を読ませたら国でいちばんだね」",fx:G2=>{add(G2,"rin","bond",2);rgMeet(G2,"alicia",1);},then:[{n:"rin",f:"flustered",l:"casual",t:"…そう結論するには、データが足りません。でも、反論はしないでおきます"}]},
    {t:"「アリシア、これからどうする？」",fx:G2=>{rgMeet(G2,"alicia",2);add(G2,"rin","bond",1);},then:[{n:"alicia",f:"happy",l:"casual",t:"この赤線がついたまま送り返します。それから… 新しい個人マネージャーを探さないといけないかもしれません"}]}]},
  {n:"alicia",f:"flustered",l:"casual",with:"rin",t:"リン… ありがとう。私、こんなに頭のいい友だち、初めてです。まわりの人が頭を使うのは、再生数のことだけでしたから"},
  {n:"rin",f:"flustered",l:"casual",t:"友だち… 記録しました"},
  {fx:G2=>{add(G2,"rin","bond",2);const r=G2.F.rin;if(r)r.morale=Math.min(100,(r.morale||0)+5);rgMeet(G2,"alicia",2);G2.flags.rinAlicia=1;}},
  {n:"nar",t:"リン 士気 +5 · リンとアリシアが友だちになった"}]
 :[{n:"nar",t:"夜十時、アリシアが部屋の扉をノックした。手には分厚い契約書のファイル"},
  {n:"alicia",f:"sad",l:"casual",t:"ナーガリーグの契約書です。個人マネージャーに、今週中にサインしろって言われて …14.3条を読み上げてもらえませんか。自分で読んだら、手が震えてしまって"},
  {n:"nar",t:"マネージャーはゆっくりと声に出して読んだ。緑の封筒と、一字一句同じ文章だった。アリシアは静かにファイルを閉じた"},
  {n:"alicia",f:"happy",l:"casual",t:"…ありがとうございます。どうすればいいか、わかりました"},
  {fx:G2=>rgMeet(G2,"alicia",2)}];}};
RG_POST.central="通知：アリシア（@alicia.hanuman）の新しい投稿\n\n「中部王座決定戦を応援してくれて、ありがとうございます。トロフィーはシリチャイジムへ行きました。パンチの一発一発まで、受け取るのにふさわしい人たちです。\n\n私が新しいリーグと契約したという噂がありますが、ここではっきりお答えします。まだ誰とも契約していません。\n\nそして『永遠に』と書いてあるものには、サインしません」\n\n― 一時間で「いいね」48,000件\n\nそのあとに個人メッセージが一通：「投稿、見ましたよね …返事はしなくていいです。ほかの人より先に、見てほしかっただけ」";
RG_CHAT.alicia=[
 {id:"al_live",x:[
  ["昨日の配信、二万人が見てたのに、コメントの半分が「シリチャイのマネージャーはどこ」でした",[["仕事中だって伝えて",1,"…伝えました。がっかりのスタンプが止まりませんでした"],["じゃあ、次の配信に呼んでよ",2,"だめです！ …見てる人に、私たちが… だめだめ"],["コメントなんてほっときなよ",0,"ほっとけません。それが私の仕事なので"]]],
  ["スポンサーに、一日三時間カメラに笑ってくれって言われてます",[["疲れるよね。少し休んで",2,"…もっと笑ってじゃなくて、休んでって言ってくれたの、あなたが初めてです"],["笑顔、きれいだからね",1,"知ってます …でも、ありがとうございます"],["仕事は仕事だからね",0,"…そうですね。仕事は仕事です"]]],
  ["先に練習してきます。撮影の練習じゃなくて、本当の練習",[["しっかりね",1,"もちろんです"],["本当の練習の動画も見せてよ",2,"…誰も見たことない動画です。あなただけに送りますね"],["わかった",0,"じゃあね"]]]]},
 {id:"al_rin",x:[
  ["リンが私のパンチの分析表を送ってくれました。十七ページあります",[["リンはアリシアのことが好きなんだよ。じゃなきゃ、そこまでしない",2,"…本当ですか。じゃあ、十七ページ全部読みます"],["読めそう？",1,"二ページ読んで、残りはリンに電話で聞きました"],["多すぎない？",0,"リンは、それが短縮版だって言ってたよ"]]],
  ["リンを食べ放題に誘いました。お皿ごとにカロリーを数えてました",[["リンらしいね",1,"はい。それなのに、私よりたくさん食べてました"],["二人、気が合うんだね",2,"…再生数を気にしない友だちなんて、初めてです。気が楽ですね"],["それで、おいしかった？",0,"おいしかったです"]]],
  ["私が話したって、リンには言わないでくださいね",[["絶対言わないよ",1,"約束だよ"],["もう遅いよ。リンは何でも知ってる",2,"…そうですね。最初から計算してたんでしょうね"],["もう言っちゃった",0,"マネージャー！！"]]]]},
 {id:"al_hanuman",x:[
  ["ハヌマーンジムには、毎日猿がグローブを盗みに来ます。今日は両方持っていかれました",[["うちもロッブリーの猿にバンテージを盗まれたよ",2,"あはは、じゃあ今ごろ、あの猿たちでムエタイジムが開けますね"],["ジムの名前がハヌマーンだもんね",1,"…おもしろいです。声を出して笑っちゃいました"],["追い払わないの？",0,"追い払えません。ここの猿は、町の主ですから"]]],
  ["うちのジムの「ハヌマーン指輪の献上」、先生が、この十年で私がいちばんきれいだって",[["きれいだし、重いよね",2,"…「きれい」だけじゃなくて「重い」って言ってくれましたね。覚えておきます"],["先生、見る目があるね",1,"見る目がありますよね"],["きれいなだけじゃ勝てないよ",0,"…わかってます。念を押さなくていいです"]]],
  ["暇なとき、ハヌマーンジムにも来てください。案内しますから …ただの地元の人としてですよ",[["もちろん行く",2,"…スタッフには内緒にします。カメラが来ないように"],["ジムのみんなも連れていっていい？",1,"いいですよ。でも、猿は絶対、私よりあなたのほうを気に入りますね"],["空いてたらね",0,"…わかりました"]]]]},
 {id:"al_mgr",x:[
  ["個人マネージャーをクビにしました。ナーガリーグの契約にサインしろって言った人です",[["正しい決断だよ",2,"…すごく怖かったんです。でも、そう言ってもらえて楽になりました"],["じゃあ、これからの仕事は誰が見るの？",1,"今は自分でやってます。契約書はリンが見てくれます"],["勇気があるね",1,"ほらね！"]]],
  ["…シリチャイジムのマネージャーさんは、よそのジムの選手も見てくれるんですか。ただの冗談ですけど",[["アリシアなら、いつでも大歓迎だよ",2,"…冗談ですよ！誤解しないでください！ …でも、覚えておきます"],["うちは小さいジムだよ",1,"私に勝てる、小さなジムですよ"],["受けない",0,"…冗談で聞いただけです"]]],
  ["私が聞いたこと、忘れてくださいね！",[["もう忘れられないよ",2,"…じゃあ、覚えててもいいです"],["オーケー、忘れた",0,"…忘れるの、早いですね"],["忘れたけど、メモはした",1,"マネージャーさん！"]]]]},
 {id:"al_night",x:[
  ["今夜は配信しないで、一人で水辺の蛍を見てます",[["舟に乗った夜みたいだね",2,"…覚えててくれたんですね。覚えてるの、私だけかと思ってました"],["配信しない日もいいね",1,"はい。静かでいいです"],["蚊に気をつけて",1,"虫よけ、塗ってきました、あはは"]]],
  ["いつか誰も配信を見てくれなくなっても、あなたは見てくれますか",[["見るよ。たった一人の視聴者になっても",2,"…一人いてくれれば、十分です"],["見る人はいなくならないよ",1,"答えをよけましたね。でも、ありがとうございます"],["さあね",0,"…はっきり言いすぎでは"]]],
  ["もう寝ます。スタンプで返事しないでくださいね。返さなくてすみますから",[["（スタンプを送る）",1,"…返しましたよ。満足ですか（ハートのスタンプ）"],["いい夢だね",2,"…おやすみなさい、マネージャーさん"],["わかった",0,"おやすみ"]]]]}];
CHAT.alicia=RG_CHAT.alicia;
/* v1.91.135 (Man): chats that only open once she has moved into the camp; the old problem chats close once that problem is behind her */
{const J=G=>!!(G.region&&G.region.joined),inJ=c=>G=>!!(J(G)&&G.region.joined[c]),notJ=c=>G=>!inJ(c)(G),L=c=>G=>!!(inJ(c)(G)&&G.region.lov&&G.region.lov[c]!=null);
for(const [c,id] of [["baibua","bb_vector"],["chaba","cb_naka"],["alicia","al_mgr"]]){const t=(RG_CHAT[c]||[]).find(x=>x.id===id);if(t)t.when=notJ(c);}
{const t=RG_CHAT.alicia.find(x=>x.id==="al_mgr");if(t){const w=t.when;t.when=G=>w(G)&&rgKritOut(G);}} /* v1.91.275: "I fired my manager" only once she has */
const ADD={
 baibua:[
  {id:"bb_j_room",when:inJ("baibua"),x:[
   ["ジムの私の部屋、ドイ・ステープのほうを向いてます。毎朝起きると、山の上のお寺が見えるんです",[["あの部屋、わざわざ選んだんだよ",2,"…本当ですか。偶然かと思ってました"],["気に入った？",1,"はい。もう一つの家みたいです"],["カーテンをつけてあげるね",1,"いいんです。朝の光が好きなので"]]],
   ["カティさんが、朝五時に部屋をノックして、走りに行こうって",[["一緒に走っておいで。仲良くなれるよ",2,"はい。カティさんと走るの、楽しいです。でも、すごく速くて"],["五時は早すぎない？",1,"実家では毎日、四時半起きでした、ふふ"],["カティに手加減するように言っておくよ",0,"大丈夫です。嫌じゃないですから"]]],
   ["ありがとうございます。ターサオまで迎えに来てくれて",[["何度でも迎えに行くよ",2,"…そんなことばかり言ってると、私、照れて練習できなくなりますよ"],["シリチャイジムへようこそ",1,"はい！ジムの自慢になれるように、がんばります"],["お礼なんていいよ",1,"お礼を言うのはこっちだよ"]]]]},
  {id:"bb_j_spa",when:inJ("baibua"),x:[
   ["母がスパの写真を送ってくれました。どの部屋もお客さんでいっぱいです",[["バイブアが守ったからだよ",2,"マネージャーさんとジムのみんなが、助けてくれたからです。一人じゃできませんでした"],["お母さん、よかったね",1,"母が、マネージャーさんにお礼を伝えてって"],["休みの日に、マッサージしてもらいに行こうかな",2,"いつでも来てください。私が揉みますね。お代はいりません"]]],
   ["もう誰も嫌がらせに来ません。この一年で初めて、ぐっすり眠れました",[["もう休んでいい頃だよ",2,"…はい。ありがとうございます"],["また誰か来たら、教えてね",2,"いちばんにマネージャーさんに言いますね"],["ならいいわ",1,"またしても、うちの"]]],
   ["今夜は、私がみんなにカオソーイを作りますね",[["あの秘密のお店のカオソーイ？",2,"同じレシピです！お店のおばさんに教えてもらいました"],["玉ねぎ切るの手伝うよ",2,"はい！六時に台所へ来てくださいね"],["楽しみにしてる",1,"はい！"]]]]},
  {id:"bb_j_miss",when:L("baibua"),x:[
   ["マネージャーさんは隣の部屋なのに、ついメッセージを打っちゃいます",[["いつでも送って",2,"…はい。話すより、打つほうが好きなんです。赤い顔を見られなくてすむので"],["部屋の前で話してもいいよ",2,"嫌です！カティさんがそこに座ってるんです"],["同じ気持ちだよ",2,"…会いたいなんて言ってません。でも、当たりです"]]],
   ["明日、試合です。応援の言葉をください",[["蓮が咲いたら、勝つしかない",2,"ふふ、私の技の名前で応援してくれるんですか。効きますね"],["楽しんできて。けがしないようにね",2,"はい。五体満足で帰ってきますね"],["がんばれ！",1,"はい！"]]],
   ["おやすみなさい… ブアは、もう寝ます",[["おやすみ、ブア",2,"…寝る前にそう呼ばれたら、眠れなくなります"],["明日の朝、また会おう",1,"はい。練習場で"],["夢にも出てきてね",2,"だから、眠れなくなるって言ってるんです！"]]]]}],
 tabtim:[
  {id:"tt_j_camp",when:inJ("tabtim"),x:[
   ["マネージャーさん！母ちゃんの絹を、部屋いっぱいに貼ったよ。ジムでいちばんきれいな部屋！",[["見に行っていい？",2,"おいで！片づけたから …ほとんどね"],["プロイの部屋よりきれい？",2,"もちろん！プロイには内緒ね、あはは"],["貼りすぎないで。火事になるよ",0,"絹はそんなに燃えないよ！ …たぶん"]]],
   ["プロイがフックを教えてくれたよ。蹴りだけじゃだめだって",[["コラートの二人がジムを制覇したね",2,"そう！チーム・コラートだよ！"],["プロイの言うことは聞いたほうがいいよ",1,"聞いてるよ。ちょっと怖いけど"],["でも、タプティムは蹴りだけでも強いよ",1,"だよね！あたしもそう思う、あはは"]]],
   ["このジム、思ってたよりずっと楽しいよ。ありがとね",[["タプティムが来てくれてうれしいよ",2,"あたしも、来てよかった！ほんとに楽しい"],["ジムがすごくにぎやかになったよ",1,"あはは、あたしが来たんだもん！"],["まだ何にもしてないよ",1,"いっぱいしてくれてるよ。自分で気づいてないだけ"]]]]},
  {id:"tt_j_nil",when:inJ("tabtim"),x:[
   ["ニン兄ちゃんがスタンプ一個くれた！一個だよ、マネージャーさん！",[["最初の一歩だね",2,"うん！茶トラ猫のスタンプ… あたしの名前が茶トラ猫だって、覚えててくれたんだ"],["返事しなよ",2,"返した！スタンプ十個、あはは"],["ただのスタンプでしょ",0,"わかってないなあ！ニン兄ちゃんにしては、ものすごく多いんだよ"]]],
   ["ペット兄ちゃんが、休みの日にジムへ遊びに来ていいかって",[["おいでおいで、大歓迎だよ",2,"やった！伝えとくね。ジムの前のソムタム屋に連れてくんだ"],["一緒に練習もしようって伝えて",2,"うわあ、ペット兄ちゃん、絶対喜ぶよ"],["先にカティに聞いて",0,"なんでカティに聞くの、あはは。いいけど"]]],
   ["いつか、三人の兄妹で、また同じリングに立ちたいな",[["その日は、きっと来るよ",2,"…ありがとね。マネージャーさんを信じる"],["リングの横で絶対応援するよ",2,"最前列に座ってね！"],["まず、ニン兄ちゃんがナーガリーグを抜けないとね",1,"うん… わかってる。でも、待てるよ"]]]]},
  {id:"tt_j_love",when:L("tabtim"),x:[
   ["マネージャーさん！昨日の配信で、恋人はいるのかって聞かれてたから、あたしが答えといた！",[["何て答えたの？",2,"いますって！恋人は蹴りがすっごく上手って、あはは。あたしのことだけど"],["変なこと答えないでよ",1,"いるって答えただけ！ …あと、満面の笑みで"],["タプティムらしいね",2,"あたしだもん！"]]],
   ["今夜は満月だよ。ジムの前で一緒に見ない？",[["今すぐ行くよ",2,"早く！マンゴーもち米も持ってきたよ"],["仕事が終わってからね",1,"いいよ、待ってる。でも、早くしてね"],["もう眠い",0,"だめ！お月さまは待ってくれないよ！"]]],
   ["おやすみ… ほかの人の夢なんて見ないでよ",[["茶トラ猫の夢だけ見るよ",2,"あはは、よろしい！おやすみ"],["おどさないでよ",1,"おどしてないよ！注意してるだけ、あはは"],["おやすみ",1,"おやすみ！"]]]]}],
 alicia:[
  {id:"al_j_camp",when:inJ("alicia"),x:[
   ["Morning. 私の部屋、エアコンはないけど窓があります… 大丈夫。I'll live.",[["エアコンをつけるよ",1,"No no. 一度、本物の選手みたいに暮らしてみたいんです"],["その窓からの日の出、きれいだよ",2,"…本当でした。今朝、起きて見ました。こんなの、久しぶりです"],["平気？",1,"I'm tougher than I look."]]],
   ["Rinが練習表を作ってくれました。グラフつきで。Who does that?",[["リンだからね",2,"Ha. Fair. でも、いい表ですよ。前のジムのよりいいです"],["リンの言うとおりにすればいいよ",1,"Already am. 韓国のトレーナーより厳しいです"],["文句言ってたって、リンには内緒にしておくよ",1,"My lips are sealed."]]],
   ["ここでは、誰も私に笑えって言いません。It's… weird. In a good way.",[["笑いたいときに笑えばいいよ",2,"…Thank you. ずっと、それが欲しかったんです"],["でも、笑うときれいだよ",1,"Don't push it. …ありがとうございます"],["ここは事務所じゃないからね",2,"Yeah. ここはムエタイジム。I love it."]]]]},
  {id:"al_j_song",when:inJ("alicia"),x:[
   ["歌が半節できました。誰かに書いてもらったんじゃなくて、自分で書いたんです",[["聴いてもいい？",2,"Not yet. できたら、最初に聴くのはあなたです。Promise."],["何の歌？",1,"逃げてきて、ムエタイ選手になった人の歌 …Too obvious?"],["すごいね",1,"Thanks. まだ聴いてないのに、はは"]]],
   ["レコード会社から電話が来ました。戻りたいなら、コンサートの仕事があるって",[["戻りたいの？",2,"…今じゃないです。今は、このシーズンを最後まで戦いたい"],["両方できるよ",2,"Boxing and music. Why not both? メイベルと同じこと言いますね、はは"],["ジムにいてよ",1,"I'm staying. Don't worry."]]],
   ["ファンが、モンコンをつけた私の写真を送ってくれるようになりました。もうコンサートの写真じゃないんです",[["本物のファンは、どこへでもついてくるよ",2,"…Yeah. あの人たちは、ずっとそばにいてくれます。私、恵まれてますね"],["モンコン、よく似合ってるよ",2,"I know, right? あはは"],["ならいいわ",1,"Mm."]]]]},
  {id:"al_j_love",when:L("alicia"),x:[
   ["夜遅くにすみません。眠れなくて。あなたと話したかっただけです",[["いつでも話せるよ",2,"…That's dangerous. 毎晩連絡しちゃいますよ"],["何かあったの？",2,"Nothing's wrong. That's the weird part. 何もかも、よすぎるんです"],["明日は朝練だよ",0,"Fine, fine. Good night, coach."]]],
   ["歌ができました。題は、このジムの名前です。Don't laugh.",[["笑わないよ。じーんときてる",2,"…Okay. 今夜、一人だけに歌いますね"],["ジムのみんなに歌ってよ",1,"Maybe later. 最初は、あなたじゃないとだめです"],["ジムの名前って、歌の題になるんだ",1,"I can do anything. 知ってるでしょう"]]],
   ["Good night. …知ってますか。誰も見てないときにそばにいてくれる人が、いちばん大事な人なんですよ",[["ずっとここにいるよ",2,"I know. That's why it's you."],["おやすみ、アリシア",1,"Good night."],["配信を見てる三十万人も数に入れてよ",0,"Ha. 入りません"]]]]}],
 chaba:[
  {id:"cb_j_camp",when:inJ("chaba"),x:[
   ["部屋、マリの隣。マリ、一晩中しゃべる",[["すごく仲良しだね",2,"…うん。子どもの頃から。嫌じゃない。眠いだけ"],["部屋を替える？",0,"いい。替えない"],["少なくとも、寂しくないね",2,"…ほんと。寂しくない"]]],
   ["海はない。でも、ピン川で、がまんできる",[["休みの日に、川を見に連れていくよ",2,"…行く"],["海が恋しい？",2,"毎日。でも、大丈夫"],["チェンマイは寒いでしょ",1,"寒い。三枚着てる"]]],
   ["ありがと。来させてくれて",[["ようこそ、チャバー",2,"…うん"],["ジムのみんなが喜んでるよ",2,"私が着いたとき、マリ、泣いた …私も、もう少しで"],["お礼なんていいよ",1,"お礼、言う"]]]]},
  {id:"cb_j_bro",when:inJ("chaba"),x:[
   ["兄さんから写真。舟に乗れるようになった。脚、震えてない",[["お兄さん、よかったね",2,"…私も、うれしい。ちょっと泣いた。誰にも言わないで"],["お兄さんもジムに呼んでよ",2,"潮が引いたら来るって …うれしい"],["チャバーがすごく助けになったんだよ",1,"私じゃない。兄さんが、自分でやった"]]],
   ["もう、うちの舟を追ってくる人、いない。港、静か",[["チャバーが戦ったからだよ",2,"…一人で戦わなかったから"],["また誰か来たら、教えてね",2,"言う"],["ならいいわ",1,"うん"]]],
   ["新しい結び方、できるようになった。教える？",[["教えて",2,"練習場に来て。縄も持って"],["何の結び方？",1,"ほどけない結び方。嵐が来ても、ほどけない"],["また今度ね",0,"…うん"]]]]},
  {id:"cb_j_love",when:L("chaba"),x:[
   ["もう寝た？",[["まだ。チャバーの連絡を待ってた",2,"…待ってなくていいのに …待ってたの？"],["もう寝るところ",1,"うん。寝て"],["どうして？",1,"なんでもない。聞いただけ"]]],
   ["今日、練習、疲れた。でも、顔見たら、なおった",[["そんなことも言うんだね",2,"…もう消せない。忘れて"],["毎日会えるよ",2,"毎日、なおる"],["休んでおいで",1,"うん"]]],
   ["おやすみ。私の人",[["おやすみ、チャバー",2,"…いい試合"],["「私の人」なんだ？",2,"うん。もう結んだ。ほどけない"],["おやすみ",1,"うん"]]]]}]};
for(const c in ADD){RG_CHAT[c]=RG_CHAT[c]||[];for(const t of ADD[c])if(!RG_CHAT[c].some(x=>x.id===t.id))RG_CHAT[c].push(t);if(typeof CHAT!=="undefined")CHAT[c]=RG_CHAT[c];}}

/* ---------- v1.90 limit break: a fighter with every stat at 20 (Lv.20+) leaves camp for two weeks of training and comes back with a ceiling of 25 ---------- */
const LB_CAP=25;
const lbFull=f=>!!f&&ATTRS.every(([k])=>f.a[k]>=19.95);
const LB_COST=150000; /* v1.91.26 (Man): limit-break training should cost a lot */
function lbBlock(G,f){if(!G.region)return "四地方王座戦の物語は、まだ公開されていません";if(stCap(f)>=LB_CAP)return "もう限界突破ずみ";if(!lbFull(f))return "能力値がすべて20必要";
  if((f.lvl||1)<20)return "Lv.20以上が必要";if(isAway(G,f.id))return "まだジムにいない";if(f.injury)return "先にけがを治そう";
  if(G.bookings.some(b=>(b.a===f.id||b.b===f.id)&&b.week>=G.week&&b.week<=G.week+2))return "2週間以内に試合あり。先に取り消すか、戦い終えて";
  const T=G.region.trip;if(T&&T.abs!=null&&T.abs-absWeek(G)<=2)return "2週間以内にジム全員の遠征あり";if(G.cash<LB_COST)return `お金が足りない · 必要：${fmt(LB_COST)}`;return "";}
function lbCardHTML(f){if(!G.region||f.camp!=="player")return "";
  if(isAway(G,f.id)&&f.lbTrip)return `<div class="lbcard"><h4>✦ 修行中</h4><p class="meta">${esc(f.name)}が戻るまで、あと${awayLeft(G,f.id)}週 · 練習も試合もなし</p></div>`;
  if(stCap(f)>=LB_CAP||!lbFull(f))return "";const why=lbBlock(G,f);
  return `<div class="lbcard"><h4>✦ 限界突破</h4><p class="meta">能力値がすべて20になりました · ジムの外で2週間修行すると（練習も試合もなし）、能力値の上限が上がります：${LB_CAP}</p>
    <p class="meta">先生への謝礼、宿、食事、交通費、合計 <b class="goldt">${fmt(LB_COST)}</b></p>
    <p class="meta">20を超えた分は、いつもよりゆっくり伸びます。長い練習が必要です</p>${why?`<p class="meta redt">${why}</p>`:""}<button class="btn primary" data-act="lbgo" data-v="${f.id}" ${why?"disabled":""}>修行に出す ▸</button></div>`;}
const LB_GO={
 kati:[{n:"coach",t:"カティ、能力は全部いっぱいになった。このままジムで練習しても、保つだけだ"},{n:"coach",t:"オムコイの山のお寺に、知り合いのルアンターがおる。若い頃、チャイじいさんと試合をした人だ。そこで二週間、世話になってこい"},
  {n:"kati",f:"sad",t:"二週間… そんなに長くジムを離れたこと、一度もありません"}],
 mali:[{n:"coach",t:"マリ、能力は全部いっぱいになった。チャイヤーに、今も昔ながらの三歩足さばきを教えとる老師範がおる"},{n:"mali",f:"happy",t:"チャイヤーに帰るんですか～おばあちゃん、絶対喜びます。でも、みんなに会えなくて寂しくなりますね！"}],
 rin:[{n:"coach",t:"リン、おまえの数字はもう天井だ。同じ練習をしても、これ以上は上がらん"},{n:"rin",f:"happy",t:"わかっています。もう計画してあります。バンコクで二週間。十九歳のとき、KOされたジムです"},
  {n:"rin",f:"sad",t:"もう一度、同じリングに上がります …まだ解いていない、たった一つの変数ですから"}],
 ploy:[{n:"coach",t:"プロイ、能力は全部いっぱいになった。二週間、コラートに帰るか。お父さんには電話で話しておいた"},{n:"ploy",f:"sad",t:"帰りたいわけじゃないよ …でも、お父さんが毎週電話してきて、まだ山を走って登れるのかって聞くから"}],
 fah:[{n:"coach",t:"ファー、能力は全部いっぱいになった。二週間、どこか修行に行きたいところはあるか"},{n:"fah",f:"happy",t:"ドイ・インタノン！ファー、毎朝頂上まで走るから。絶対、誰も追いつけない！"}]};
const LB_BACK={
 kati:[{n:"nar",t:"二週間後の夜明け前、カティがジムへ歩いて帰ってきた。日に焼けて、手には古びた白い布を巻いている"},{n:"kati",f:"happy",t:"ルアンターに、一日百回、山の上まで水を運ばされました。サンドバッグは一日も打たなかったです"},
  {n:"kati",f:"sad",t:"最後の日に言われました。チャイじいさんは、教え残したんじゃない。最後の技は、私が自分で見つけるように取っておいたんだって"},{n:"coach",t:"それで、見つかったか"},{n:"kati",f:"happy",t:"まだです。でも、それが二十のところにはないってことは、わかりました"}],
 mali:[{n:"nar",t:"マリが大きな発泡スチロールの箱と帰ってきた。おばあちゃんが、みんなの分のカノムジーンとゲーン・タイプラーを作ってくれたのだ"},{n:"mali",f:"happy",t:"老師範に、毎日田んぼのあぜ道で三歩足さばきをさせられました。最後の日は、一回も泥に落ちなかったんですよ～"},
  {n:"mali",f:"happy",t:"今はもう、考えなくても相手に近づけます。足が勝手に行くんです！"}],
 rin:[{n:"nar",t:"リンは新しいノートを持って帰ってきた。どのページも真っ白だ"},{n:"rin",f:"happy",t:"同じリングに上がりました。今回は何も数えませんでした。ただ、戦いました"},
  {n:"rin",f:"flustered",t:"実験結果：恐怖は約九十パーセント減少 …残りの十パーセントは、自分への戒めに取っておきます"}],
 ploy:[{n:"nar",t:"プロイは新しいランニングシューズで帰ってきた。前のは、山で履きつぶした"},{n:"ploy",f:"happy",t:"お父さんが毎日、山登りのタイムを計ってた。最後の日、お父さんが若い頃に作った記録を破ったよ"},
  {n:"ploy",f:"flustered",t:"褒めてはくれなかったけどね …ただ、板から自分の名前を消して、私の名前を書いてくれた"}],
 fah:[{n:"nar",t:"ファーは山のコーヒーを十袋持って帰ってきた"},{n:"fah",f:"happy",t:"頂上まで十四回も走った！最後の一回は、一人で日の出を見たの"},
  {n:"fah",f:"flustered",t:"…それで、ジムがすごく恋しくなった。誰にも言わないでよ"},{n:"fah",f:"happy",t:"このコーヒー、みんなへのお土産！あんた、代金払ってよね！"}]};
const lbGo=(f)=>LB_GO[f.id]||[{n:"coach",t:`${f.name}、能力は全部いっぱいになった。ワシの知り合いの老師範のところへ、二週間修行に出そう`}];
const lbBack=(f)=>LB_BACK[f.id]||[{n:"nar",t:`${f.name}が二週間の修行から帰ってきた。目つきが前より落ち着いている`},{n:"coach",t:"話さんでいい。歩き方を見ればわかる"}];
function lbStart(G,id){const f=G.F[id];if(!f||lbBlock(G,f))return;const who=LB_GO[id]?id:"coach";
  playScene([...lbGo(f).map(x=>({l:"casual",...x})),{n:"nar",t:`修行へ：${f.name}を2週間の修行に出しますか？`,choice:[
    {t:`行っておいで。ジムは待ってるよ (${fmt(LB_COST)})`,fx:G2=>{if(G2.cash<LB_COST)return;G2.cash-=LB_COST;sendAway(G2,id,2,"train");G2.F[id].lbTrip=1;G2.log.push(`${f.name}がジムの外へ2週間の修行に出発 · 支払い ${fmt(LB_COST)}`);},then:[{n:who==="coach"?"coach":id,f:"happy",l:"casual",t:"じゃあ、二週間後にまた！"}]},
    {t:"まだいい",then:[{n:"coach",t:"わかった。急がんでいい。準備ができたら言え"}]}]}],()=>{save();render();},{bg:"camp",look:"casual"});}
/* weekly: the homecoming, else the first time someone hits the ceiling Kru Daeng points it out */
function lbWeek(G,done){const R=roster(G).concat(Object.values(G.F).filter(f=>f.lbTrip&&f.camp==="player"&&!roster(G).includes(f)));
  const back=R.find(f=>f.lbTrip&&!isAway(G,f.id));
  if(back){playScene([...lbBack(back).map(x=>({l:"casual",...x})),{fx:G2=>{const f=G2.F[back.id];f.cap=LB_CAP;f.potential=Math.max(f.potential||14,LB_CAP);f.lbTrip=0;f.awayBack=true;
      for(const [k] of ATTRS)f.a[k]=Math.min(LB_CAP,f.a[k]+.2);f.morale=Math.min(100,(f.morale||0)+10);G2.log.push(`${f.name} 限界突破 · 能力値の上限 20 → ${LB_CAP}`);}},
    {n:"nar",t:`${back.name}が限界突破 · 能力値の上限 20 → ${LB_CAP} · すべての能力 +0.2 · 士気 +10`}],()=>{save();done();},{bg:"camp",look:"casual"});return true;}
  const ready=roster(G).find(f=>!f.lbNote&&stCap(f)<LB_CAP&&lbFull(f)&&(f.lvl||1)>=20);
  if(ready){ready.lbNote=1;playScene([{n:"coach",t:`マネージャー ${ready.name}は、もうどんなに練習しても能力が上がらん。全部20でいっぱいだ`},{n:"coach",t:"一つ、手がある。能力のページを見てみろ"},
    {n:"nar",t:"解放：限界突破 · 選手のページ › 能力 で見られます"}],()=>{save();done();},{bg:"camp",look:"casual"});return true;}
  return false;}
/* ---------- v1.90 round 10: the Naka League team (names locked 18 Nov 2026 — see project doc claude/naka-league-team.md) ----------
   "Naka" is the family name of Krerk and Ladda only; the four team members are hired fighters from other disciplines.
   shape = stat offsets from the fitted level · grap/sub = takedown / submission game (0–20) · nlsk = the three skills the AI fires
   spl = special sheets (code effects if none) · td:1 = the throw sheet that plays on a takedown */
const NL={
 nia:{name:"ナイア・オカフォー",nick:"黒い太鼓のリズム",art:"ボクシング",col:"#3a7bd5",sprite:"nl_nia",sty:"pressure",
  shape:{punch:3,kick:-6,knee:-5,elbow:-5,clinch:-4,guard:2,foot:3,counter:3,speed:2,iq:1},grap:0,sub:0,pfx:{dmg:{punch:.12},ctr:.04,evade:.02},
  nlsk:[{id:"nl_peek",name:"ピーカブー",k:"def"},{id:"nl_liver",name:"レバーショット",k:"atk",w:"punch"},{id:"nl_dempsey",name:"デンプシー・ロール",k:"atk",w:"punch"}],
  spl:[{img:"nl_nia_special",w:"punch",def:"デンプシー・ロール",npc:1,p:.5}],tip:"パンチが速く、カウンターも得意。でも、蹴りやヒザを受けたことがない"},
 varya:{name:"ワーリャ・ソコロワ",nick:"赤い熊",art:"サンボ + MMA",col:"#d43a3a",sprite:"nl_varya",sty:"inside",
  shape:{clinch:3,power:3,dur:2,stamina:1,kick:-3,foot:-2,speed:-1},grap:18,sub:15,tdName:["ダブルレッグ","腰投げ","スープレックス"],tdSty:["leg","hip","suplex"],subName:["ヒールフック","膝十字固め"],pfx:{gnp:.25},
  nlsk:[{id:"nl_double",name:"ダブルレッグ",k:"td"},{id:"nl_suplex",name:"スープレックス",k:"td"},{id:"nl_heelhook",name:"ヒールフック",k:"sub"}],
  spl:[{code:"suplex",def:"スープレックス",td:1}] /* v1.91.67 (Man): her signature throw is the suplex — code-animated from her own frames until a drawn suplex sheet arrives (the double-leg sheet nl_varya_special stays in the files) */,tip:"投げと足関節が強い · 地面に引き込まれると、止まらず殴ってくる"},
 meili:{name:"メイリー・セータン",nick:"ヤワラートの龍",art:"カンフー",col:"#e0662a",sprite:"nl_meili",sty:"footwork",
  shape:{kick:4,speed:3,foot:2,punch:1,clinch:-4,knee:-3,dur:-2},grap:0,sub:0,pfx:{dmg:{kick:.12},evade:.02},
  nlsk:[{id:"nl_shadowless",name:"無影脚",k:"atk",w:"kick"},{id:"nl_inch",name:"寸勁",k:"atk",w:"punch"},{id:"nl_crane",name:"鶴の型",k:"def"}],
  spl:[{img:"nl_meili_kick",w:"kick",def:"無影脚",npc:1,p:.5},{img:"nl_meili_special",w:"punch",def:"寸勁",npc:1,p:.5}],tip:"蹴りが速くて遠い · 懐に入られると、力が半分になる"},
 rosa:{name:"Corazón Rosa",nick:"ピンクの心",art:"ルチャリブレ",col:"#ea5aa0",sprite:"nl_rosa",sty:"power",
  shape:{clinch:3,stamina:3,dur:3,power:1,guard:-2,counter:-2,iq:-1},grap:15,sub:10,tdName:["ウラカン・ラナ","DDT"],tdSty:["rana","ddt"],subName:["ラ・ミスティカ"],pfx:{regen:.05,dmg:{elbow:.08}},
  nlsk:[{id:"nl_hurricanrana",name:"ウラカン・ラナ",k:"td"},{id:"nl_mistica",name:"ラ・ミスティカ",k:"sub"},{id:"nl_moonsault",name:"ムーンサルト",k:"atk",w:"elbow"}],
  spl:[{img:"nl_rosa_special",def:"ウラカン・ラナ",td:1}],tip:"とても頑丈でタフ。客に見せる投げ技が好き · ガードがよく開く"},
 /* boss: three forms, one per round (Man 18 Nov 2026) — 1 hood: heavy · 2 hood off: fast and sharp · 3 blood mode: the Naka family's sports medicine,
    she punches herself to boil the blood — red skin, red eyes, furious, very fast */
 ladda:{name:"ラダ",nick:"緑の毒蛇",art:"MMA + 現代ムエタイ",col:"#3ddc84",sprite:"nl_ladda_hood",phR:[1,1,2,2,3]/* v1.91.9 (Man): 5 rounds — hood 1–2 · no hood 3–4 · blood mode 5 */,hpX:45,hurt:{def:.4,ev:.1,sta:.5,rec:1.1,rnd:14},venom:{max:4,hp:.22,sta:.5,prey:.06}/* v1.91.284 (Man): plays with her prey — dodges more while the venom does the work */ /* v1.91.279 (Man): repeats the weak spot — poison-like drain */,
  shape:{elbow:2,knee:1,clinch:2,iq:2,comp:2},grap:16,sub:16,tdName:["足刈り","足刈りで倒す"],tdSty:["leg","leg"],subName:["獲物締め","正面からの獲物締め"],pfx:{dmg:{elbow:.1},gnp:.15},
  nlsk:[{id:"nl_ld_double",name:"足刈り (Snake Dive)",k:"td"},{id:"nl_ld_superman",name:"毒蛇の一噛み (Viper Strike)",k:"atk",w:"punch"},{id:"nl_ld_rnc",name:"獲物締め (Constrictor)",k:"sub"}],
  phases:[{n:1,fst:"power",sprite:"nl_ladda_hood",dmg:1.18,hit:-.01,ini:-1,say:"とぐろの構え ― ラダがフードを顔の半分まで下ろし、じっと動かない… 出るパンチが全部、ハンマーのように重い"},
   {n:2,fst:"read",fall:"footwork",sprite:"nl_ladda",dmg:1,hit:.05,ini:3,ev:.04,say:"フード全開 ― ラダがフードを脱ぎ捨てた。長い緑の髪が広がり、左右で色の違う目が光る。一瞬で速さが変わった！"},
   {n:3,fst:"pressure",lvUp:1,sprite:"nl_ladda_blood",dmg:1.3,hit:.08,ini:4,ev:.03,self:5,blood:1,say:"ラダが自分の顔を二発殴った ― ナーガの医術が血を呼び覚ます！緑とピンクの湯気が体から噴き出し、ピンクの片目だけが光る。彼女は笑い出した… Blood Venom！"}],
  spl:[{img:"nl_ladda_sp_superman",w:"punch",def:"毒蛇の一噛み",npc:1,p:.55,ph:1},{img:"nl_ladda_sp_headkick",w:"kick",def:"毒牙",npc:1,p:.55,ph:1},
   {img:"nl_ladda_sp_hoodnagapunch",w:"punch",def:"ナーガの牙 (Naga Fang)",npc:1,p:.9,ph:1,prey:1},{img:"nl_ladda_sp_hoodnagakick",w:"kick",def:"Naga Slash · ナーガの尾打ち",npc:1,p:.9,ph:1,prey:1},
   {img:"nl_ladda_sp_nagapunch",w:"punch",def:"ナーガの牙 (Naga Fang)",npc:1,p:.9,ph:2,prey:1},{img:"nl_ladda_sp_nagakick",w:"kick",def:"Naga Slash · ナーガの尾打ち",npc:1,p:.9,ph:2,prey:1}, /* v1.91.286 (Man's Phaya Naga art): once the venom is full she finishes the play with a naga strike */
   {img:"nl_ladda_sp_spinkick",w:"kick",def:"蛇の尾の一振り",npc:1,p:.55,ph:2},{img:"nl_ladda_sp_backfist",w:"punch",def:"蛇の尾の一払い",npc:1,p:.55,ph:2},
   {img:"nl_ladda_sp_bloodfist",w:"punch",def:"毒のパンチ (Toxin Fist)",npc:1,p:.6,ph:3},{img:"nl_ladda_sp_bloodkick",w:"kick",def:"噴き上がる毒 (Venom Rise)",npc:1,p:.6,ph:3},{img:"nl_ladda_sp_bloodslam",def:"ナーガの骨締め (Naga Coil)",td:1,ph:3},{img:"nl_ladda_sp_awaken",def:"ナーガの道",awaken:1,ph:3}],
  tip:"試合中に姿を変える · 第1〜2R とぐろの構え（フードをかぶり、重い） · 第3〜4R フード全開（フードを脱ぎ、とても速い） · 第5R Blood Venom · 同じところを何度も打って相手に毒を回し、離れて効くのを待つ"}};
const NL_ORDER=["nia","varya","meili","rosa","ladda"];
/* build (or refresh) a team member sized against `me`: she wins about `p` of 5-round bouts, never above the ceiling `ceil` */
/* v1.91.78 (Man): the Naka team and the regional champions talk in their own voice after a bout, not the generic NPC lines */
if(typeof POST_BUBBLE!=="undefined")Object.assign(POST_BUBBLE,{
 nl_nia:{win:["太鼓の曲、まだ終わってないんだけど","リズムが私より半拍遅かったね、{foe}","リズムの聴き方、練習しておいで"],lose:["…私の太鼓がずれた。一回ずれれば、負けるには十分","私のリズム、読まれた… やるね","次は曲を変えるよ"]},
 nl_varya:{win:["地面の上に、ムエタイはない","思ったより早くタップしたね、{foe}","熊は、一度つかんだものを放さない"],lose:["…地面に来なかった。賢い","足、データより強かった","次は第一ラウンドから捕まえる"]},
 nl_meili:{win:["私の足、見えた？… 見えなかったみたいだね","一寸あれば、十分","ヤワラートに帰って、ご飯食べない？おごるよ"],lose:["…速いだけじゃだめか","師匠に長々と小言を言われそう","私の足を受けきるなんて、いい度胸だね"]},
 nl_rosa:{win:["¡Olé! この倉庫でいちばんきれいな倒れ方だったよ","ピンクの心は、鳴りやまない！","悲しまないで。自分に拍手してあげて！"],lose:["¡Ay! …負けても、お辞儀はきれいにね","マスクはまだあるけど、心は降参だよ","私の代わりに、お客さんを叫ばせたね。¡Bravo!"]},
 nl_ladda:{win:["はは… もう終わり？","血の色、きれいだね","ダニに噛まれたほうが、まだ痛いよぉ","次。ほかに誰がいる？","これが、四地方の王者にパパの誘いを断らせたジム？… かわいいね","まだ遊んでもいないのに","データより、ちょっと弱いね"],lose:["はは… 痛いなあ。楽しい","データが…足りなかった。あはは、いいね","次は、もっと長く遊んであげるね"]} /* v1.91.293: her cheerful-psycho voice */,
 baibua:{win:["下がらないでくれて、ありがとうございます、{foe}","ターサオのヒジは、まだ切れますよ","また来てくださいね"],lose:["…帰って、また練習し直さないと","本当に強くなりましたね","大丈夫です。父も、わかってくれます"]},
 tabtim:{win:["すごいね！でも、まだあなたの番じゃないよ","負けたからって泣かないで。あたしも負けたことあるよ","ソムタム食べに行かない？おごるよ"],lose:["いたた！痛いけど、楽しかった","負けは負け。ほんとに強いね","次は絶対お返しするからね"]},
 alicia:{win:["カメラ、もう止めていいですよ。終わりました","顔で勝ったんじゃありませんからね","本気で戦ってくれて、ありがとうございます"],lose:["…カメラを止めて。五分だけください","カメラのこと、全然気にしてないんですね。いいと思います","次は、もう負けません"]},
 chaba:{win:["…あと少しだったのに","立てるなら、立って","もっと練習"],lose:["…痛い。いい","止まらないね。波みたい","…次"]}});
function nlFighter(G,k,me,p,ceil,leg){const D=NL[k],id="nl_"+k;let f=G.F[id];
  if(!f){f=baseFighter(id,mkNPC(id,D.name,"X",14,mulberry32(hashStr(id)),2));f.camp="quest";f.div="X";G.F[id]=f;}
  Object.assign(f,{name:D.name,full:D.name,color:D.col,grap:D.grap,sub:D.sub,tdName:D.tdName,tdSty:D.tdSty||null,subName:D.subName,pfx:D.pfx,nlsk:D.nlsk,spl:D.spl.length?D.spl:null,nl:k,lvUpd:0,phases:D.phases||null,phR:D.phR||null,rgSty:D.sty||null,hpX:D.hpX||0,hurt:D.hurt||null,venom:D.venom||null});
  if(D.sprite)f.sprite=D.sprite;f.fatigue=0;f.injury=0;f.morale=75;f.lvl=RG_LV.nl[k]||45;f.fixLv=1/* v1.91.290 (Man): Naka members Lv.45–50, Ladda Lv.59 (60 in Blood Venom) — the label only, strength is RG_FIX */;
  const setT=T=>{f.vet=0;for(const [a] of ATTRS)f.a[a]=Math.max(1,Math.min(20,T-.6+(D.shape[a]||0)));liftOpponent(f,T,20);};
  {const T=RG_FIX.nl[k]+(leg?(k==="ladda"?LEG_UP.l:LEG_UP.n):0)+rgTierT(G);setT(T);f.nlT=T;}if(leg)f.lvl+=2;f.leg=!!leg;return f;} /* v1.90.21: fixed strength (p and ceil kept only for the old dev calls) */
function nlTest(k){const me=roster(G).filter(f=>!isAway(G,f.id)).sort((a,b)=>effOvr(G,b)-effOvr(G,a))[0];if(!me)return;
  const o=nlFighter(G,k,me,k==="ladda"?.25:.4,RG_LADDER.champ(3,0)+(k==="ladda"?.5:0));
  const b={id:"nltest"+Date.now(),a:me.id,b:o.id,week:G.week,tier:"exhibition",rounds:5,win:0,lose:0,bg:"bg_naka_underground.webp",nltest:1};G.bookings.push(b);save();openFight(b,()=>{G.bookings=G.bookings.filter(x=>x.id!==b.id);save();render();});}
/* ===================== round 11: cups 2–3 story, the closing ceremony, the underground final (v1.91.20) ===================== */
const RG_DEAL_CASH=200000;
/* the week after the second cup: dinner with Khun Krerk */
function rgCup2(G){const R=G.region,rin=rgIn(G,"rin");return [
 {n:"nar",bg:"camp",t:"金色の招待状がジムに届いた。クルーク氏が、マネージャーと二人きりで食事をしたいという。場所はナーガ・エナジービルの最上階のレストラン"},
 {n:"nar",bg:"krerk_dinner",show:[{id:"npc:krerk"}],t:"二十人が座れる長いテーブルに、皿は二組だけ。まわりのガラス窓から、バンコクの街が一望できる"},
 {n:"npc",who:"クルーク氏",t:(R.cups||[]).length>=2?"一つの大会でトロフィーを二つ。こんなに小さなジムを見るのは、久しぶりですよ":"チェンマイの小さなジムが、地方の頂点まで勝ち上がる。久しぶりに見ましたよ"},
 {n:"npc",who:"クルーク氏",t:"私も昔は戦っていました。代表チームでね。あの年、オリンピックの切符はもう手の中にあった"},
 {n:"npc",who:"クルーク氏",t:"出発の三週間前、チームのワゴン車が道の真ん中でスリップしました。膝は三つに割れ、医者には歩けるだけで幸運だと言われましたよ"},
 {n:"npc",who:"クルーク氏",t:"あの夜、私が失ったのは膝だけじゃない… でも、食卓でする話ではありませんね"},
 {n:"npc",who:"クルーク氏",t:"誰も悪くないんです。雨が降って、道が滑った… 運です。それだけのこと"},
 {n:"npc",who:"クルーク氏",t:"あの日から、自分に誓いました。もう二度と、運に選手の人生を決めさせない。金も、データも、科学も、全部この手で操るとね"},
 {n:"nar",t:"彼は緑と金のファイルを目の前に滑らせた。表紙には「提携契約」とある"},
 {n:"npc",who:"クルーク氏",t:`シリチャイジムと手を組みたいんです。${fmt(RG_DEAL_CASH)}を今日お渡しします。その代わり、おたくの選手の代理人として、すべてを任せてください。毎日の食事から、パンチ一発ごとのデータまで`},
 {n:"nar",t:"緑と金のファイルが、目の前に置かれている",choice:[
   {t:"受け取る",fx:G2=>{G2.region.c2="deal";G2.cash+=RG_DEAL_CASH;},then:[
     {n:"npc",who:"クルーク氏",t:"よいご決断です。シリチャイジムを、最高の形で面倒見ますよ"},
     rin?{n:"rin",f:"sad",l:"casual",t:"…サインの前に契約書を読ませてください。せめて、私たちが何を売ったのかは知っておきたいので"}:{n:"coach",t:"こんな大金をただでくれるやつなんぞ、見たことがないぞ"}]},
   {t:"少し考えさせて",fx:G2=>{G2.region.c2="later";},then:[
     {n:"npc",who:"クルーク氏",t:"もちろんです。扉は、いつでも開けておきますよ"}]},
   {t:"断る",fx:G2=>{G2.region.c2="no";},then:[
     {n:"npc",who:"クルーク氏",t:"残念です… ですが、尊重しますよ"},
     {n:"nar",t:"彼は相変わらず笑っていた。でも、ファイルを引き戻す手は、指の節が白くなるほど固く握られていた"}]}]},
 {n:"nar",t:"下りのエレベーターを待つあいだに、向かいのエレベーターの扉が閉まりかけていた。中には、緑の髪の女の子が一人。顔がはっきり見える前に扉は閉まった"},
 {fx:()=>{R.c2=R.c2||"later";}}];}
/* the week after the third cup: Pailin "forgets" a tablet */
function rgCup3(G){const R=G.region,rin=rgIn(G,"rin"),ploy=rgIn(G,"ploy"),kati=rgIn(G,"kati");return [
 {n:"nar",bg:"camp",t:"雨の夜。パイリンが傘もささずに、ジムの門の前に立っていた"},
 {n:"pailin",f:"sad",t:"誰かに会いに来たんじゃないの。通りかかっただけ"},
 {n:"nar",t:"彼女はベクターのタブレットを差し出した。画面には、ファイルが三つ開いたままになっている"},
 {n:"nar",t:"一つ目は、ナーガリーグの契約書の全文の草案。二つ目は、去年から毎月ナーガ・エナジーがベクターの口座に振り込んでいる明細。三つ目は動画だった"},
 {n:"nar",bg:"naka_lab",t:"動画の中では、違う格闘技の女性四人がマットの上で練習していた。ボクシング、サンボ、カンフー、ルチャ。そして五人目は、緑の縁取りの黒いフードの人。一人ずつ組んでは、投げ倒していく"},
 {n:"pailin",f:"sad",t:"研究費も、ラボ代も、機材も… 私と同じようにスポーツ科学を信じているから、出してくれていると思ってた"},
 {n:"pailin",f:"sad",t:"でもあの人は、私が集めた全試合のデータで、あの子を作っていたの"},
 ...rgIf(ploy,[{n:"ploy",f:"sad",l:"casual",t:"姉さん…"},{n:"pailin",f:"sad",t:"何も言わないで、プロイ。自分が馬鹿だったのは、わかってる"},{n:"ploy",l:"casual",t:"馬鹿じゃないよ。信じる人を間違えただけ…一回だけ"}]),
 rin?{n:"rin",f:"sad",l:"casual",t:"ナーガリーグの契約の14.3条は、ベクターから得たデータも対象です。つまり、ベクターが対戦したすべてのジムのデータです"}:{n:"coach",t:"ベクターが対戦したすべてのジムのデータが… もう全部、ナーガの手にあるわけか"},
 {n:"coach",bg:"camp",t:"うちのジムのもね"},
 /* v1.91.23 (Man): the money behind Phayak Thong is Krerk's — revealed on the same tablet */
 {n:"nar",t:"契約書の草案の最後に、別紙が一枚ついていた。見出しは「ナーガ・エナジー系列ジム」。一つ目はベクター、二つ目はチェンマイの黄金虎ジムだった"},
 {n:"nar",t:"黄金虎の株を持ち始めた日付は、チャイじいさんが亡くなった月と同じだった"},
 {n:"pailin",f:"sad",t:"このページ、一度も開かなかった… ベクターの名前のあるページだけ見て、サインしたの"},
 ...rgIf(ploy,[{n:"ploy",f:"sad",l:"casual",t:"ジムに使わされてたスポンサーのバンテージ… 手首の模様、あれはナーガの尾だったんだ"}]),
 ...rgIf(rin,[{n:"rin",f:"sad",l:"casual",t:"タオケーがけがした子を試合に出させた年… みんなを追い詰めた成績目標は、誰かがタオケーに送ってきたものなんです"}]),
 {n:"coach",t:"チャイじいさんがいなくなって、うちの子たちは一年で全員、黄金虎へ移った… ワシはずっと、ただの金の話だと思っとった"},
 ...rgIf(kati,[{n:"kati",f:"sad",l:"casual",t:"みんな、さびれたジムにいたくなかっただけだと思ってました… 本当は、最初からうちのジムをさびれさせたい人がいたんですね"}]),
 {n:"nar",t:"マネージャーは、ナーガのビルの最上階の食卓で聞いた言葉を思い出した。「こんなに小さなジムを見るのは、久しぶりですよ」 …あの人は、ずっと見ていたのだ"},
 R.c2==="deal"?{n:"coach",t:"じゃあ、うちがサインしたあの緑と金のファイルは… 今は、うちのジムの名前もあのページにあるんだ"}:{n:"coach",t:"マネージャーさんに差し出された、緑と金のファイルは… 同じ話の、二回目だったんだ"},
 {n:"pailin",t:"忠告しに来たんじゃないから。タブレットをここに忘れただけ。明日返してくれればいいわ"},
 {n:"nar",t:"パイリンは雨の中を歩いて帰っていった。一度も振り返らなかった"},
 {fx:()=>{R.c3="seen";}}];}
/* who in the camp the regional champion likes best: the one who says the camp's name at the ceremony */
const RG_CLOSE_SAY={baibua:"ムエタイジムは、自分の足で立てます。この目で見ました。シリチャイジムが、そうでしたから",tabtim:"シリチャイジムは、お金は多くないけど、心の底から仲間のために戦うんだ。あたし、見てきたもん",
 alicia:"シリチャイジムみたいに戦いたいんです。誰も、カメラに笑ってって頼まない場所で",chaba:"…みんなで塀を直す、ジムがいい"};
/* after the fourth cup (or once the tournament has run its course): Naka League, the refusals, Ladda */
function rgClose(G){const R=G.region,fah=rgIn(G,"fah"),rin=rgIn(G,"rin"),kati=rgIn(G,"kati");
 const fav=["baibua","tabtim","alicia","chaba"].sort((a,b)=>((R.meet||{})[b]||0)-((R.meet||{})[a]||0))[0];
 const four=["baibua","tabtim","alicia","chaba"].map(id=>({id,l:"fight",f:"happy"})),tense=["baibua","tabtim","alicia","chaba"].map((id,i)=>({id,l:"fight",f:"angry"})); /* v1.91.90 (Man): the scheme is out in the open — they refuse with their heads up, not in tears */
 /* v1.91.74 (Man): a real closing ceremony first (many guests, ceremony talk), Krerk as the host who backs the provincial and regional rings —
    no signing on stage; the four champions walk over afterwards to say no, and Krerk hands it to Ladda. Tense, no smiling faces; the beatings are text only. */
 return [
 {n:"nar",bg:"closing_ceremony",show:[],t:"四地方王座戦の閉会式。バンコクの真ん中の大広間は、どのテーブルも客でいっぱいだ。県のスポーツ協会の代表、四地方の会場主、昔ながらの師範たち、そして参加したすべてのジム"},
 {n:"npc",who:"司会者",img:"gala_mc_hype",t:"四地方の王者に拍手をお願いします！北部、バイブア · イサーン、タプティム · 中部、アリシア · 南部、チャバー"},
 {n:"nar",show:four,t:"四人が一緒に舞台に上がり、栄誉の盾を受け取った。会場じゅうにフラッシュが光り、昔ながらの師範たちが、テーブルごとに立ち上がって拍手した"},
 {n:"npc",who:"スポーツ協会の代表",t:"県と地方のムエタイは、ムエタイの根っこです。大小すべてのジムに感謝します。そして三年間、地方の会場を支えてくださった主催者にも感謝します"},
 {n:"npc",who:"クルーク氏",t:"私は、会場の電気代を払っているだけです。この大会に意味をくれたのは、この会場にいる選手と先生方ですよ"},
 {n:"npc",who:"クルーク氏",t:"県と地方の会場は、なくなりません。ナーガが毎年支え続けます。約束しましょう"},
 {n:"npc",who:"クルーク氏",t:"ですが、私には私の夢もあるんです… ナーガリーグ。すべての格闘技の最強の戦士を、一つのリングに集めるリーグです"},
 {n:"npc",who:"クルーク氏",t:"四人の王者には、もう招待を出しました。舞台の上で答えなくて結構です。今夜は、彼女たちの夜ですから"},
 {n:"nar",show:[],t:"宴は続き、やがて会場の人はまばらになった"},
 {n:"nar",show:tense,t:"そして四人の王者が、そろってクルーク氏のテーブルの前で足を止めた。まだ残っていた人たちが、テーブルごとに静かになっていく"},
 {n:"baibua",f:"angry",l:"fight",t:"地方の会場をずっと支えてくださって、ありがとうございます。でも、リーグには入りません。ブア・ターサオジムには、まだ私がいます。あそこは売りません"},
 {n:"tabtim",f:"happy",l:"fight",t:"あたしも入らない！弟に契約書の14条を読んでもらったんだ。そう簡単にはだまされないよ"},
 {n:"alicia",f:"angry",l:"fight",t:"「永遠に」と書いてあるものには、サインしません。誰のものでも"},
 {n:"chaba",f:"angry",l:"fight",t:"…入らない"},
 {n:fav,f:"angry",l:"fight",t:RG_CLOSE_SAY[fav]},
 {n:"nar",show:[{id:"npc:krerk"}],t:"クルーク氏は口を挟まずに最後まで聞き、グラスをそっとテーブルに置いた"},
 {n:"npc",who:"クルーク氏",t:"ご決断を尊重します。ですが、私のリーグは最強でなければならない。そして人は、自分の目で見なければ信じないんですよ"},
 {n:"npc",who:"クルーク氏",t:"ラダ・ナーガ"},
 {n:"nar",show:[{id:"lada",l:"casual",f:"glow"}],t:"ピンクの裏地の黒いフードの女が、隅のテーブルから立ち上がった。フードが顔の半分を隠し、緑の髪が頬の横にのぞいている。鼻歌を歌いながら歩き、通りかかるテーブルごとに、縁日に遊びに来たみたいに大きく笑いかけた。父のほうは、一度も見なかった"},
 /* v1.91.285 (Man): someone has to know who she is — Rin, the camp's data girl, recognises her from the international circuit */
 ...(rin?[{n:"rin",f:"surprised",l:"fight",t:"緑の髪に、左右で色の違う目… 間違いありません。緑の毒蛇です"},
  {n:"rin",f:"surprised",l:"fight",t:"国際級の女子MMA選手。階級では世界トップクラスです。海外のリングで三年戦って、最後のラウンドまで立っていた相手は一人もいません… 業界では「殺戮マシン」と呼ばれています"},
  {n:"rin",f:"sad",l:"fight",t:"どこから来たのか、誰も知りませんでした… まさか、クルークさんの娘さんだったなんて"}]
  :[{n:"coach",t:"緑の毒蛇… どこから来たのか誰も知らない、世界級のMMA選手。その正体は、クルーク氏の娘だった"}]),
 {n:"npc",who:"クルーク氏",t:"片づけなさい"},
 {n:"lada",f:"happy",l:"casual",t:"四人いっぺんに上がっておいでよ。一人ずつじゃ、すぐ終わっちゃってつまんない… 誰の血の色が、いちばんきれいかなあ"},
 fah?{n:"fah",f:"surprised",l:"fight",t:"ちょっと待ってよ！これ、パーティーでしょ！"}:{n:"coach",t:"待ってください！ここはパーティーですよ"},
 rin?{n:"rin",f:"surprised",l:"fight",t:"マネージャーさん、行かせちゃだめです… 審判もいない、お医者さんもいないんです"}:{n:"coach",t:"上がっちゃだめだ！審判もいない、医者もいない"},
 {n:"nar",show:[],t:"遅かった。四人の王者は顔を見合わせた。一人を囲んで戦おうとする者はいない。バイブアが靴を脱ぎ、誰よりも先にロープをくぐった",cut:"ladda"},
 {n:"nar",show:[],t:"会場は静まり返った。四地方の王者が、それぞれのコーナーに倒れている。バイブアは体を折って咳き込み、タプティムは膝を抱え、アリシアは息ができない。チャバーは三度目に立とうとして、また崩れ落ちた"},
 {n:"nar",show:[],t:"バイブアのヒジがかすめたラダの口の端に、血がにじんでいる。ラダは指先でそれに触れ、笑い出した。会場じゅうの人が、半歩後ずさるような笑い声だった",
  choice:[{t:"リングに駆け上がり、王者たちを支えて下ろす",fx:G2=>{for(const c of ["baibua","tabtim","alicia","chaba"])rgMeet(G2,c,2);},then:[
    {n:"nar",show:[],t:"君はロープをくぐり、バイブアを助け起こして腕を肩に回した。ジムの女の子たちも続いて、あとの三人をリングから下ろした"},
    {n:"baibua",f:"sad",l:"fight",t:"…まだ立てます… まだ大丈夫です"}]},
   {t:"ラダの前に立ちはだかる",fx:G2=>{rgMeet(G2,"chaba",3);for(const c of ["baibua","tabtim","alicia"])rgMeet(G2,c,1);R.closeFace=1;},then:[
    {n:"nar",show:[{id:"lada",l:"casual",f:"angry"}],t:"君はラダとチャバーのあいだに立った。ラダが振り向く。ピンクの目と青い目は、まったく動かない。でも、口の端だけは笑っていた"},
    {n:"lada",f:"happy",l:"casual",t:"あれ、選手じゃないんだね… こんなに細いんだもん。一発で折れちゃいそう"},
    {n:"lada",f:"happy",l:"casual",t:"でも、下がらないんだ… かわいい。名前、なんていうの？覚えておくね"},
    {n:"chaba",f:"sad",l:"fight",t:"…いい。私、自分で立てる"}]},
   ...(fah?[{t:"ファーの腕をつかんで、リングに上がらせない",fx:G2=>{add(G2,"fah","trust",3);for(const c of ["baibua","tabtim","alicia","chaba"])rgMeet(G2,c,1);},then:[
    {n:"fah",f:"angry",l:"fight",t:"放して！ファーが上がって、あいつを殴って—"},
    {n:"nar",show:[],t:"君は放さなかった。ファーは三回、力いっぱい引っぱって、止まった。固く握った手が、少しずつほどけていく"},
    {n:"fah",f:"sad",l:"fight",t:"…今日じゃないんでしょ。わかってる。もう、わかってるから"}]}]:[])]},
 {n:"npc",who:"クルーク氏",t:"地方のリングを馬鹿にしているんじゃありません。一バーツ残らず、私が払ってきました。愛していますよ… ですが今夜、みなさんは見ましたね。戦いの頂点が、どんな姿をしているか"},
 {n:"nar",show:[{id:"npc:krerk"}],t:"会場じゅうが君を見た",choice:[
   {t:"「これは試合じゃない。準備もしていない人を、傷つけただけだ」",then:[{n:"npc",who:"クルーク氏",t:"現実の世界は、誰の準備も待ってくれません。あのワゴン車が、私に教えてくれたことです"}]},
   {t:"「誰が最強か知りたいなら、あなたの選手をうちのジムと戦わせればいい」",fx:G2=>{R.closeDare=1;},then:[{n:"npc",who:"クルーク氏",t:"…私も、それを望んでいるんですよ。マネージャーさん"}]},
   {t:"（何も答えず、背を向けて王者たちをリングから下ろす）",then:[{n:"nar",show:[],t:"君はクルーク氏に背を向けた。会場はまだ静まり返っている。シリチャイジムの人たちが階段を下りる足音だけが響いた"}]}]},
 rin?{n:"rin",f:"angry",l:"fight",t:"もしサインしていたら、14.3条で、これまでの技はすべてナーガのものになっていました… ラダは、一発も予想しなくてよかったんです"}:{n:"coach",t:"もしサインしていたら、これまでの技は全部ナーガのものになってた。ラダは、一発も予想しなくてよかったんだ"},
 {n:"alicia",f:"sad",l:"fight",t:rin?"リンとあなたのジムが契約書を読んでくれなかったら… 今ごろ私、あの人の隣に立ってましたね":"あなたのジムがいなかったら… 今ごろ私、あの人の隣に立ってましたね"},
 {n:"nar",show:[{id:"lada",l:"casual",f:"sad"}],t:"ラダはフードをかぶった。スイッチを切ったみたいに、顔から笑みが消える。すれ違うとき、青い目を伏せ、聞こえないほど小さな声で言った"},
 {n:"lada",f:"sad",l:"casual",t:"…興味があるわけじゃないけど。あなたのジムに何があるから、あの子たちはサインしなかったのか、知りたいだけ"},
 fah?{n:"fah",f:"surprised",l:"fight",t:"あれ… 現代ムエタイだ。ファーと同じ。でもあいつ、血が出たら笑ってた… 中身、何が残ってるのよ"}:{n:"coach",t:"あれはムエタイだけじゃない… 全部を合わせたものだ"},
 {n:"pailin",f:"sad",t:"マネージャーさん… 私、クルークさんのことは二十年前から知ってるんです。少し話してもいいですか"},
 {n:"pailin",f:"sad",t:"代表チームのワゴン車が横転した夜、クルークさんの奥さんも乗っていたんです。奥さんは、帰ってきませんでした。膝も、オリンピックも、奥さんも、一晩で全部失ったんです"},
 {n:"pailin",f:"sad",t:"ラダはそのとき四歳でした。あの日から、ナーガの持つすべてが… 医者も、コーチも、ラボも、データも、一人の子どもに注ぎ込まれたんです"},
 {n:"pailin",f:"sad",t:"ナーガの医者は、どんな傷も治せます。だからあの子は、痛みを怖がったことがないんです。みんな、それであの子を怖がります… でも私は、誰もあの子に教えてあげなかったんだと思うんです。痛かったら、やめていいんだよって"},
 {n:"pailin",f:"sad",t:"あの人は、娘を育てたんじゃありません。すべてを奪った運への、答えを作ったんです… ラダは、一度も選ばせてもらえませんでした"},
 kati?{n:"kati",f:"sad",l:"fight",t:"…私は、戦いたいから戦ってるんです。誰にも、無理やり戦わされたことなんてありません"}:{n:"coach",t:"…いい先生はな、選手を復讐の道具にしたりせん"},
 {n:"nar",bg:"camp",show:[],t:"三日後、赤い縁の黒い封筒がジムに届いた。印はない。みんなが覚えている署名が一つだけ · クルーク・ナーガ"},
 ...rgIf(R.c2==="deal",[rin?{n:"rin",f:"flustered",l:"fight",t:"マネージャーさん、お金を受け取った提携契約の第30条です。「ナーガリーグが契約ジムに敗れた場合、本契約は直ちに終了する」"}:{n:"coach",t:"お金を受け取った提携契約の第30条。ナーガリーグがうちに負けたら、契約はすぐに終わる…"},
   {n:"coach",t:"こんな条項を書くとはな。よっぽど自信があるんだろう"}]),
 {n:"coach",t:"投げもあり、関節技もあり… そんなの、一日も練習したことないぞ"},
 {n:"coach",t:"時間は三週間。どんな攻め方にも対応できるように練習しよう。当日の夜、一試合ずつどう戦うか選べばいい。カードは郵便箱に入ってる"}];}
/* v1.91.75 (Man): the original champions have phones — personal words go to her chat; a new champion of a later edition still writes letters */
/* v1.91.78 (Man): the very first personal message is a handwritten letter (with her number on it) — after that she texts */
const RG_PHONE={baibua:"追伸 封筒の後ろに番号を書いておきました。これからは、チャットで連絡しますね",tabtim:"追伸 あたしの番号は封筒の後ろね。これからはチャットしよう。切手代の節約！",alicia:"追伸 個人の番号は裏にあります。マネージャーの番号じゃありません。誰にも教えないでくださいね",chaba:"追伸 番号、封筒の後ろ"};
function rgSay(G,r,title,body){const R=G.region,cid=RG_CID0[r];if(G.F[cid]&&!(R.nc&&R.nc[r])&&typeof chatNote==="function"){R.wrote=R.wrote||{};
  if(!R.wrote[cid]&&!(G.chatLastAbs||{})[cid]){R.wrote[cid]=1;addMail(G,{kind:"letter",tone:"region",from:`${RG[r].champ} · 王者 ${RG[r].name}`,title,body:body+"\n\n"+(RG_PHONE[cid]||"")});G.F[cid].met=true;return;}
  R.wrote[cid]=1;chatNote(G,cid,body);return;}
  addMail(G,{kind:"letter",tone:"region",from:`${RG[r].champ} · 王者 ${RG[r].name}`,title,body});}
const RG_VISITMSG={baibua:"次の試合の前に、シリチャイジムに寄ってもいいですか。カオトムマットも持っていきますね",tabtim:"次の試合はまだだけど、先にジムを見に寄らせてね！",alicia:"二試合目の前に、そちらのジムに寄りますね。撮影じゃありません。通りかかるだけです",chaba:"…ジムに寄る。二試合目の前に"};
function rgOrg(G,r,title,body){addMail(G,{kind:"letter",tone:"region",from:"大会運営部 四地方王座戦",title,body});}
const RG_FPREP={sprawl:{n:"投げ対策",d:"タックルされたら足を引いて逃げ、首相撲からのヒザで返せることが増える"},escape:{n:"関節技対策",d:"地面から立ち上がり、関節技から抜けやすくなる"},strike:{n:"立って打ち合う",d:"投げは気にしない。攻撃の命中を上げて、地面に引き込まれる前に決める"}};
/* v1.91.57 (Man): the Naka League talk a little before and after their bouts — an introduction the first night, a jab after; Ladda barely speaks */
const NL_SAY={
 nia:{first:"ナイア・オカフォー、ボクシング、プロ十二戦。顔まで蹴りの届かない相手に負けたことはない… あんたの蹴りが届くか、試してみようか",again:"また戻ってきたの？あんたのリズム、前回から数えられるよ。一、二… ダウン",
   win:"あんたのリズム、私の太鼓より半拍遅いね",lose:"…私のパンチが遅いんじゃない。あんたの足が長すぎるの"},
 varya:{first:"ワーリャ、サンボ。打ち合いに来たんじゃない。地面に引き倒して、上に座る",again:"マットはまだ、おまえの背中を覚えてる。もう一回寝ていけ",
   win:"地面の上に、ムエタイはない。あるのは私だけ",lose:"…あのヒジは痛かった。次は先に腕をつかむ"},
 meili:{first:"メイリー、ヤワラートの龍の弟子。私の足は、あなたの目より速いよ。まばたきしてごらん",again:"あれ、また来たの。おばあちゃんが、しつこい子はたいてい出世するって言ってた… でも、今日じゃないね",
   win:"私の足、見えた？見えなかったでしょ",lose:"…誰に教わったの、そんなに近くまで来るなんて。ずるいよ"},
 rosa:{first:"¡Hola, cariño! Corazón Rosa、参上！今夜は、生まれて初めて空を飛ばせてあげる",again:"¡Otra vez! お客さん、あなたのこと大好きだよ。倒れ方がすごくきれいだから",
   win:"¡Olé! この倉庫でいちばんきれいな倒れ方だったよ",lose:"…わあ、マスクが曲がっちゃった。こんなの、誰にもできなかったのに"},
 ladda:{first:"来たね！ずっと待ってたんだ… 同じところを何回も打つからね。ゆっくり、動けなくなるまで。急がなくていいよ。五ラウンドもあるんだもん",again:"また来てくれたんだ。うれしい！前は第三ラウンドで息が乱れてたよね。覚えてるよ… 今度は、前より長く遊んであげる",win:null,lose:null}};
function rgFinalIntro(G){const R=G.region,F=R.final;return [
 {n:"nar",bg:"naka_underground",t:F.tries?"クローントゥーイ港の、あの倉庫。前と同じ薄暗い灯り。同じ観客たちが、暗がりの中に黙って立っている":"クローントゥーイ港のほとりの古い倉庫。灯りは薄暗く、古いタンクから腐ったシロップの匂いが漂う。真ん中に黒いロープのリング。床には、MMAのケージみたいな柔らかいマットが敷いてある"},
 {n:"npc",who:"クルーク氏",t:F.tries?"また来ましたね。そういう頑固さは、好きですよ":"ようこそ。カメラも、マスコミも、賞金もありません。あるのは、質問が一つだけです"},
 {n:"npc",who:"クルーク氏",t:"五試合。三勝したほうの勝ちです。娘は最後の試合に出ます"},
 {n:"nar",t:"ラダはロープに座って脚をぶらぶらさせていた。フードで顔の半分を隠し、この倉庫に誰もいないみたいに、小さく鼻歌を歌っている"},
 {n:"coach",t:"一試合ずつ、相手に合った戦い方を選んでね。投げには投げ対策、関節技には関節技対策。立って打ち合うなら、早く決めないと"}];}
function rgFinalBetween(G,i,me,o,res,w,l){return [
 {n:"nar",t:`${res==="W"?`${me.name}勝ち${o.name}`:res==="D"?`${me.name}引き分け：対 ${o.name}`:`${o.name}勝ち${me.name}`} · シリチャイ ${w} – ${l} ナーガリーグ`}];}
function rgFinalWin(G,w,l,beatLadda,ladFid){const R=G.region,fah=rgIn(G,"fah"),rin=rgIn(G,"rin"),looked=ladFid==="fah"&&fah?"ファー":"マネージャー";return [
 {n:"nar",bg:"naka_underground",t:`五試合終了。シリチャイ ${w} – ${l} ナーガリーグ`},
 {n:"nar",show:[{id:"npc:krerk"}],t:"二階のバルコニーで、クルーク氏がゆっくりと拍手した。拍手の音が倉庫じゅうに響く"},
 {n:"npc",who:"クルーク氏",t:"おめでとうございます、シリチャイジム… 今日は、運があなた方の味方でしたね"},
 /* v1.91.124 (Man): the Naka League were not fighting for real yet — each one says so on the way out */
 {n:"nar",t:"ナーガリーグの選手たちが、一人ずつシリチャイジムの前を通っていく。うつむく者はいなかった"},
 {n:"npc",who:NL.nia.name,t:"たった三ラウンドじゃね。私のプロの試合は十二ラウンドあるの …もっと長い試合で、また会おう"},
 {n:"npc",who:NL.varya.name,t:"今夜は誰の腕も折るなって、クルークに言われてた。だから、つかんだだけ。次は、止める人はいない"},
 {n:"npc",who:NL.meili.name,t:"三つ目の型は外で使うなって、おばあちゃんに言われてるの …残念。見せたかったのに"},
 {n:"npc",who:NL.rosa.name,t:"¡Hasta luego! 今夜はお客さんが少なすぎ。本物のマスクは、まだかばんの中だよ"},
 {n:"npc",who:"クルーク氏",t:"うちの選手は、私の引いた線の中で戦いました。今夜は、あなたのジムに何があるのか知りたかっただけです …もうわかりました"},
 {n:"npc",who:"クルーク氏",t:"次は、私のルールはありません。国際大会のリングで会いましょう"},
 ...(beatLadda?[{n:"nar",show:[{id:"lada",l:"casual"}],t:"ラダはゆっくりマットから立ち上がり、口の端の血をなめた"},{n:"lada",f:"happy",l:"casual",t:"はは… 痛いなあ。いちばん楽しかった！次は、もっと強く殴ってね。約束だよ"}]
  :[{n:"lada",f:"happy",l:"casual",t:"チームには勝ったの？すごいね… でも、私にはまだ勝ってないよ。また来てね"}]),
 {n:"nar",show:[{id:"lada",l:"casual"}],t:`父についていく前に、ラダは足を止めて${looked}を一拍だけ長く見つめ、それからフードをかぶった`},
 /* v1.91.124 (Man): Fah calls her out — the first time anyone asks Ladda what she chose */
 ...rgIf(fah,[
  {n:"fah",f:"angry",l:"casual",with:"lada",t:"待って！あんた、ラダ"},
  {n:"nar",show:[{id:"fah",l:"casual"},{id:"lada",l:"casual"}],t:"ラダは足を止めた。でも、振り返らない"},
  {n:"fah",f:"angry",l:"casual",with:"lada",t:"あんなに強いのに、あんた、今夜一度もお父さんの顔を見なかった… あんた、ただの機械なの？なんでそこまで言いなりになるのよ"},
  {n:"npc",who:"クルーク氏",t:"ラダ、もう行きなさい"},
  {n:"lada",f:"happy",l:"casual",with:"fah",t:"機械？あはは、いいよそれで。かわいい名前… 機械は、質問に答えなくていいもんね"},
  {n:"fah",f:"angry",l:"casual",with:"lada",t:"ファーには、言いなりになる親もいない。お父さんは死んだし、お母さんは、ファーが小さい頃に出ていった …でも少なくとも、ファーの試合は全部、ファーが自分で選んだの！"},
  {n:"nar",show:[{id:"fah",l:"casual"},{id:"lada",l:"casual"}],t:"ラダの足が半歩で止まった。笑い声が消え、フードの縁を握った手が、少しずつほどけていく。青い目が一瞬揺れた。別の誰かが、中からのぞいたみたいに"},
  {n:"lada",f:"sad",l:"casual",with:"fah",t:"…何を選びたいかなんて、誰にも聞かれたことない"},
  {n:"nar",show:[{id:"lada",l:"casual"}],t:"そして、ピンクの目がまた光った。ラダはいつもの笑顔に戻り、遊び終わったばかりみたいにファーへ手を振った"},
  {n:"nar",show:[{id:"npc:krerk"}],t:"クルーク氏が二階のバルコニーから娘を見ていた。倉庫の誰も見たことのない顔で。それから背を向けて、先に出ていった"},
  {n:"nar",show:[{id:"fah",l:"casual"}],t:"ラダはそれ以上何も言わず、父について出ていった。倉庫の鉄の扉が、ゆっくりと閉まる"},
  {n:"fah",f:"sad",l:"casual",t:"ねえ、ファー、言いすぎた？",choice:[
   {t:"「誰かに聞かれたの、生まれて初めてだったのかもね」",fx:G2=>{add(G2,"fah","bond",2);G2.region.final.fahAsk=1;},then:[{n:"fah",f:"flustered",l:"casual",t:"生まれて初めて… そんなふうに生きられる人がいるわけないでしょ。あいつのこと、心配してるんじゃないからね！ただ… むかつくだけ"}]},
   {t:"「次に会ったら、もう一度聞いてみよう」",fx:G2=>{add(G2,"fah","bond",2);G2.region.final.fahAsk=2;},then:[{n:"fah",f:"happy",l:"casual",t:"聞くわよ。あいつが答えるまで聞く。戦いながらでも聞いてやる！"}]}]},
  ...rgIf(rin,[{n:"rin",f:"sad",l:"casual",t:"ラダは、ファーと同じ現代ムエタイですね。前は、ファーには同じ流派の人がいないと思っていました …今夜からは、自信がありません"},
   {n:"fah",f:"pout",l:"casual",t:"同じ流派って何よ！ファー、いらない！ …ほんとに、いらないからね"}])]),
 ...rgIf(R.c2==="deal",[rin?{n:"rin",f:"happy",l:"casual",t:"第30条です。ナーガリーグが契約ジムに敗れたら、契約は直ちに終了。お金は私たちのもの、データも私たちのものです"}:{n:"coach",t:"第30条… ナーガリーグがうちに負けたら契約は終わり。金はうちのものだ。はは！"}]),
 {n:"nar",show:[{id:"baibua"},{id:"tabtim"},{id:"alicia"},{id:"chaba"}],t:"リングの横では、四地方の王者が一試合目からずっと見ていた。誰も何も言わない。でも、全員が同じことを考えていた"},
 /* v1.91.124 (Man): the hook — the back seat of the black car */
 {n:"nar",bg:"night_central",show:[],t:"ナーガの黒い車が、クローントゥーイ港を出ていく。街の灯りが、後ろの窓を流れていった"},
 {n:"npc",who:"クルーク氏",t:"今夜は、二回リズムを崩したな。明日から、医者が練習時間を増やす"},
 {n:"nar",t:"ラダは答えない。笑いもしない。フードを下ろし、ガラスに映る自分を、いつもの夜より長く見つめていた。映った青い目は、まだ大人になっていない子どもの目みたいだった"},
 ...(fah?[{n:"nar",t:"頭の中で、あの銀色の髪の子の声が鳴りやまない。「ファーが自分で選んだの！」"}]:[]),
 {n:"coach",bg:"camp",show:[],t:"帰ろう。明日も、朝五時だ"},
 ...(fah?[{n:"nar",bg:"camp_night",t:"その夜遅く。ファーは寮の前の灯りの下で、五十何枚目かの虎を描いていた。紙の隅に、小さな緑の蛇。片目はピンク、片目は青。とぐろを巻いている"},
  {n:"fah",f:"pout",l:"casual",t:"誰の蛇でもないからね！適当に描いただけ …次は、こっちを向いてるところを描いてあげる"}]:[])];}
function rgFinalLose(G,w,l){return [
 {n:"nar",bg:"naka_underground",t:`五試合終了。シリチャイ ${w} – ${l} ナーガリーグ`},
 {n:"npc",who:"クルーク氏",t:"大丈夫ですよ。扉は開けたままにしておきます。いつでも戻ってきてください"},
 {n:"lada",f:"happy",l:"casual",t:"もうおしまい？… まだ痛くもないのに。残念"},
 {n:"coach",t:"痛みを覚えて、また来ればいい"}];}
/* v1.91.23 (Man): the week after the underground final — Tiger Boss comes without an envelope (once per save) */
function rgTiger(G){const kati=rgIn(G,"kati"),ploy=rgIn(G,"ploy");return [
 {n:"nar",bg:"camp",show:[{id:"npc:tiger_boss"}],t:"いつもの金色のセダンがジムの前に止まった。でも今回、タオケー・スアは一人で降りてきた。金の封筒も、後ろにつく手下もいない。胸ポケットの葉巻も取り出さなかった"},
 {n:"npc",who:"タオケー・スア",t:"身構えなくていい。今日は、誰かを買いに来たんじゃない"},
 {n:"npc",who:"タオケー・スア",t:"今朝、ナーガから書類が来た。黄金虎への金は、一バーツ残らず打ち切りだ。クルークさんに命じられた仕事はたった一つ。シリチャイジムをつぶすこと… 俺は失敗した"},
 {n:"npc",who:"タオケー・スア",t:"チャイじいさんが逝った月から、金は全部あの人のものだった。この車もだ。俺は、看板の前に立ってただけなんだよ"},
 {n:"coach",t:"じゃあ、うちの子たちを引き抜いたのも、そうだったのか"},
 {n:"nar",show:[{id:"npc:tiger_boss_cry"}],t:"タオケー・スアは葉巻に火をつけようとして、手から落とした。両手で頭を抱え、ジムの門の前で泣き出した"},
 {n:"npc",who:"タオケー・スア",img:"tiger_boss_cry",t:"…言われたから、やった。自分は虎だと思ってた。本当は、ただの名札だったんだ"},
 ...rgIf(kati,[{n:"kati",f:"sad",l:"casual",t:"タオケーさん… あのとき移っていった先輩たち、まだ試合に出てますか"},{n:"npc",who:"タオケー・スア",img:"tiger_boss_cry",t:"全員、まだ出てるよ。育てるのは下手だが、子どもを捨てたことは一度もない"}]),
 ...rgIf(ploy,[{n:"ploy",l:"casual",t:"それで、黄金虎はこれからどうなるの"},{n:"npc",who:"タオケー・スア",img:"tiger_boss_cry",t:"これからは俺の金でやっていく。少し小さくなるがな… やっと、本当に俺のものだ"},{n:"ploy",f:"happy",l:"casual",t:"…タオケーは逃げてないって、後輩たちには私から言っておくよ"}]),
 {n:"npc",who:"タオケー・スア",img:"tiger_boss_cry",t:"若い頃から、チャイじいさんに言われてた。パンチはいいが、使うところを間違えるなって …一度も聞かなかった",choice:[
   {t:"握手の手を差し出す",then:[{n:"nar",show:[{id:"npc:tiger_boss"}],t:"タオケー・スアは袖で顔を拭き、その手を長いこと見つめた。握らないのかと思ったとき、思ったよりも強く握った"}]},
   {t:"「リングで会いましょう」",then:[{n:"npc",who:"タオケー・スア",t:"はは！いいだろう。黄金虎の子が待ってるぞ… 今度は俺の金でな"}]},
   {t:"黙ってうなずく",then:[{n:"nar",t:"タオケー・スアは地面の葉巻を拾い、うなずき返して、車へ戻っていった"}]}]},
 {n:"nar",t:"金色のセダンがゆっくりと下がっていく。ジムの前でクラクションを鳴らさなかったのは、これが初めてだった"}];}
/* v1.91.114 (Man): the first time the camp reaches each belt province, that region's champion comes to meet them — a longer scene before the hotel,
   one piece of her story per province so the belts pull you on. Going out with her at the hotel has its own night per province (then her usual nights),
   and the camp girl who sulks about it takes turns. */
const RG_RBG={north:"rg_north",isan:"rg_northeast",central:"rg_central",south:"rg_south"};
const rgLine=id=>(f,t,x)=>Object.assign({n:id,f,l:"casual",t},x||{});
const rgProvWon=(G,dest)=>{const D=ROAD_DEST[dest],R=G.region;return !!(D&&R&&(R.belts[D.r]||{})[dest]);};
const rgProvN=(G,r)=>{const M=(G.region&&G.region.provMet)||{};return RG[r].prov.filter(p=>M[p]).length;};
/* her tip about tonight's local champion: only while the belt is still up for grabs */
function rgProvTip(G,dest,steps,who){if(rgProvWon(G,dest))return [];const me=G.F[(G.region.trip||{}).fid];
  return [...steps,{fx:G2=>{if(me)me.morale=Math.min(100,(me.morale||0)+3);}},{n:"nar",t:me?`${me.name}は助言をスマホにメモした · 士気 +3`:"みんなが助言をスマホにメモした"}];}
/* the camp girl who sulks takes turns: everyone on the trip who is close to you (bond 40+), round and round */
function rgJealGirl(G){const R=G.region,TP=R&&R.trip&&R.trip.party,L=CANON_IDS.map(id=>G.F[id]).filter(f=>f&&f.camp==="player"&&(f.bond||0)>=40&&(!TP||TP.includes(f.id))).sort((a,b)=>(b.bond||0)-(a.bond||0));
  return L.length?L[((R&&R.jealN)||0)%L.length]:null;}
const RG_JEALP={
  near:{kati:["マネージャーさん… {c}さん、立ってるところが近すぎませんか。気になっただけです","{c}さん、優しいですね… マネージャーさんにだけ"],
   mali:["マリも、マネージャーさんに近くに立ってほしいです～ …冗談です（冗談じゃない）","{c}さん、かわいいです～マリ、やきもちじゃないですよ。ちょっとだけ、笑えないだけです～"],
   rin:["さっき、マネージャーさんと{c}さんの距離、平均より短かったです。ただのデータです","{c}さん… この名前、ノートに追加しました。項目は「制御できない変数」です"],
   ploy:["なに、そんなにニヤニヤして …別に。何も言ってないよ","…先に車で待ってるね。すねてるんじゃない。暑いだけ"],
   fah:["ちょっと！{c}！マネージャーはシリチャイジムのものだからね！ …ジムのマネージャーって意味よ！","なんでそんなに笑ってるのよ！ …ファー、見てたわけじゃないからね！"]},
  date:{kati:["マネージャーさん、{c}さんと歩いてきたんですか… いえ、私、聞いてません","すねてませんよ… 先に寝るだけです。それと、電気をつけて待ってもいませんから"],
   mali:["マリ、見ましたよ～{c}さんと一緒でしたよね… マリも行きたかったです","マネージャーさんに、お菓子取っておいたんですよ… でも、待ちすぎて半分食べちゃいました～"],
   rin:["{c}さんと二時間十二分。計っていたわけじゃありません。たまたま時計を見ただけです","ロビーで待っていたんじゃありません。新聞を読みに来ただけです… 昨日の"],
   ploy:["{c}さんと行ってきたんだ。いいじゃない …なんでこっちに聞くの","待ってたんじゃないよ。部屋の電気がついてたのは、本を読んでたから …同じ本の、同じページを、一晩中ね"],
   fah:["ふーん、{c}と行ってきたんだ！ファー、すねてないから！ただ…お腹すいただけ！","どうでもいいけど！ …でもあんた、{c}の荷物持ってあげてたでしょ。ファー、見たんだから！"]}};
/* kind: "near" when she is standing next to the champion, "date" after a night out with her */
/* v1.91.486 (Man): a sworn friend (friendship route) doesn't sulk — she teases like a friend, no morale cost */
const RG_FRTEASE={kati:"マネージャーさん、{c}さんと行ってきたんですか！次は私も誘ってくださいね。{c}さんと仲良くなりたいです",mali:"{c}さんと行ってきたんですよね～マリに聞かせてください。どのお店がおいしかったか、メモしておきます～",
 rin:"{c}さんと？いいですね。いちばん近い人から、ライバルの情報が取れます。あとで聞かせてください",ploy:"{c}と行ってきたの？よかったね。あの子にも、同じ世界の友だちが必要だよ",
 fah:"{c}と歩いてきたの！？次はファーも誘いなさいよ！かけっこ勝負するんだから"};
function rgJealStep(G,champ,mood,kind){const g=rgJealGirl(G);if(!g)return [];if((typeof isFriendz==="function"&&isFriendz(G,g.id))||(typeof platonic==="function"&&platonic(G,g.id))||(typeof isPact==="function"&&isPact(G,g.id)))return [{n:g.id,f:"happy",l:"casual",t:(RG_FRTEASE[g.id]||"{c}さんと行ってきたんだ。楽しかった？").replace(/\{c\}/g,champ)}];const R=G.region,P=(RG_JEALP[kind||"date"]||RG_JEALP.date)[g.id]||["…"],k=Math.floor((R.jealN||0)/2)%P.length;
  return [{n:g.id,f:"pout",l:"casual",t:P[k].replace(/\{c\}/g,champ)},{fx:G2=>{const R2=G2.region;R2.jealN=(R2.jealN||0)+1;if(mood){const f=G2.F[g.id];if(f)f.morale=Math.max(0,(f.morale||0)-mood);}}}];}
const RG_PROV={};
const RG_DATE={};
const RG_DATEP={};
/* ---------- North: Baibua carries her father's ring notebook — one page a province ---------- */
{const B=rgLine("baibua");
 const book=(G,r)=>{const n=rgProvN(G,r);return n>=4?[B("happy","四ページそろいました… 最後の一ページは、父が見出しだけ書いて、一度もチケットを貼れなかったんです。「チェンマイ」。そのページは、私の家の会場で、マネージャーさんを待ってますね"),{n:"nar",t:"バイブアの父のリング手帳、4/4ページそろう"}]
   :[{n:"nar",t:`バイブアの父のリング手帳 ${n}/4ページ · 残りは、その県に着いたらバイブアが見せてくれる`}];};
 RG_PROV.chiangrai=(G,D)=>{const opp=REGION.oppName(G,"chiangrai"),kati=rgInT(G,"kati");return {
  meet:[{n:"nar",bg:"hill",t:"ジムの車がチェンライに入った。空が澄んで、遠くの山までよく見える。ワット・ロンクンの駐車場で、ピンクのハンカチを振っている人が一人だけいた"},
   B("happy","チェンライに着きましたね！私、七時から待ってました… そんなに長くないですよ。三時間だけです"),
   ...rgProvTip(G,"chiangrai",[B("happy",`${opp}は、この辺りのお寺で修行した人です。得意技はワット・ロンクンのヒジ。お寺みたいに真っ白で、ガラスみたいに鋭いんですよ`),B("happy","第一ラウンドは、こっちが入ってくるのを待ってます。焦らないでくださいね")],"バイブア")],
  body:[{n:"nar",bg:"temple",t:"バイブアはみんなを連れて白い橋を渡り、お寺に入った。日差しがガラスに反射して、お堂じゅうがきらめいている。彼女は木の下のベンチで立ち止まり、かごから古い布表紙の手帳を取り出した"},
   B("happy","父のリング手帳です。若い頃、北部じゅうを試合して回って、行った県ごとに、一ページずつチケットを貼ってたんです"),
   B("happy","これがチェンライのページ。父は第三ラウンドでKO勝ちでした。チケットの下に「チェンライの空がいちばん澄んでいる」って書いてあります"),
   B("flustered","ずっとこの手帳のとおりに回ってみたかったんです。でも、一緒に来てくれる人がいなくて… 今年は、ちょうどシリチャイジムが来てくれました",{choice:[
    {t:"「じゃあ、この旅はお父さんの手帳のとおりに、一緒に回ろう」",fx:G2=>rgMeet(G2,"baibua",2),then:[B("flustered","…一緒に… はい。どの県にも、手帳を持ってきますね")]},
    {t:"ほかのページも見ていい？",fx:G2=>rgMeet(G2,"baibua",1),then:[B("happy","ほかのページは、その県に着くまで待ってください。一ページずつお見せしますから。のぞいちゃだめですよ")]},
    {t:"「こんなに大事にしてくれて、お父さん、うれしいだろうね」",fx:G2=>rgMeet(G2,"baibua",2),then:[B("sad","父は、この手帳があったことも忘れてました。家の床下の箱の中で、見つけたんです…"),B("happy","でも、父の代わりに私が覚えておきますね")]}]}),
   ...rgIf(kati,[{n:"kati",with:"baibua",f:"happy",l:"casual",t:"バイブアさん、手帳にウッタラディットのページはありますか"},B("happy","ありますよ。いちばん分厚いページです。着いたら話しますね、カティさん")]),
   ...rgJealStep(G,"バイブア",0,"near"),
   B("happy","父がチケットを貼ったのは四つの県。チェンライ、ナーン、ウッタラディット、ランパーン… この四ページの中で、父が勝てなかったのは一つだけなんです。どのページか、当ててみてください"),
   ...book(G,"north")]};};
 RG_PROV.nan=(G,D)=>{const opp=REGION.oppName(G,"nan");return {
  meet:[{n:"nar",bg:"river",t:"くねくねの山道を下って、ナーンの町へ。川岸に細長い競漕舟が並んでいる。バイブアは一艘の舳先に座って、脚をぶらぶらさせていた"},
   B("happy","マネージャーさん！こっちです！滑りますから気をつけて。船着き場、苔だらけなので"),
   ...rgProvTip(G,"nan",[B("happy",`${opp}は、子どもの頃から競漕舟の漕ぎ手なんです。脚が櫂みたいに硬くて。得意技はナーンの競漕ヒザ`),B("happy","首をつかまれないようにしてくださいね。つかまれてヒザが来たら、ずっと痛いですよ")],"バイブア")],
  body:[{n:"nar",bg:"temple",t:"バイブアがみんなをワット・プーミンへ連れていった。お堂の壁に、男の人が女の人の耳元でささやいている絵がある。観光客がぎっしり集まって写真を撮っていた"},
   B("happy","この絵は「プーマーン・ヤーマーン」。みんな「愛のささやき」って呼んでます… 何をささやいてるのか、誰も知らないんです"),
   B("flustered","みんな、絵と同じポーズで写真を撮るんですよ… 私は… 撮りませんかって誘ってるんじゃないですからね。ただの説明です",{choice:[
    {t:"絵と同じポーズで撮ろうと誘う",fx:G2=>rgMeet(G2,"baibua",3),then:[{n:"nar",t:"バイブアは三秒間、像みたいに固まって、それから何度も早くうなずいた"},B("flustered","…何をささやいてもいいですよ。でも、私に聞こえないようにしてくださいね。写真で顔が赤くなっちゃうので"),{n:"nar",t:"写真はぶれていた。シャッターの瞬間に、バイブアが顔をそむけたからだ。でも彼女は、そのぶれた写真をほしいと言った"}]},
    {t:"「一言だけささやけるなら、何てささやく？」",fx:G2=>rgMeet(G2,"baibua",2),then:[B("flustered","…「まだチェンマイに帰らないで」 …あれっ、私の家もチェンマイでした！忘れてました！")]},
    {t:"絵師の腕を褒める",fx:G2=>rgMeet(G2,"baibua",1),then:[B("happy","描いたのは、タイルー族の絵師さんなんです。絵の巻きスカートの柄、おばあちゃんの布とそっくりなんですよ")]}]}),
   ...rgJealStep(G,"バイブア",0,"near"),
   {n:"nar",t:"お寺を出る前、バイブアは父のリング手帳を開いた。ナーンのページにはチケットが一枚だけ。「勝ち」とは書いていない。父の字で、ただ「また来る」とある"},
   B("sad","父はここで負けたんです。それから一度も戻ってこられませんでした。膝が先にだめになっちゃって"),
   B("happy","もしシリチャイジムがナーンのベルトを取ったら… 父の言葉の下に「また来たよ」って書いてもいいですか"),
   ...book(G,"north")]};};
 RG_PROV.uttaradit=(G,D)=>{const opp=REGION.oppName(G,"uttaradit"),kati=rgInT(G,"kati");return {
  meet:[{n:"nar",bg:"rg_north",t:"ウッタラディットの県庁前。折れ刀のピチャイ将軍の像が、両手に刀を持って立っている。片方の刀は半分に折れている。バイブアは台座の前で手を合わせていた"},
   B("happy","ウッタラディットに着きました。ターサオ流のふるさとです… わくわくして、全然眠れませんでした"),
   ...rgProvTip(G,"uttaradit",[B("happy",`${opp}が使うのは、折れ刀ピチャイ将軍のヒジです。左ヒジがおとり、右ヒジが本物`),B("happy","左ヒジが見えたら、半歩だけ下がってください。一歩下がると、ついてきますから")],"バイブア")],
  body:[B("happy","知ってますか。将軍は、刀が片方折れるまで戦って、それでも下がらなかったんです"),
   B("sad","昨日もまた、ジンロンのリゾートのならず者が、スパの看板に石を投げに来ました… 日によっては、もう刀が片方折れちゃった気がします",{choice:[
    {t:"「刀が折れても、もう一本ある。それに、隣に立ってる人もいるよ」",fx:G2=>rgMeet(G2,"baibua",3),then:[B("flustered","…隣に立ってる人… はい。その言葉、覚えておきますね")]},
    {t:"ジンロンのリゾートのことを聞く",fx:G2=>rgMeet(G2,"baibua",2),then:[B("sad","リゾートを広げるのに、うちの川沿いの土地がほしいんです。売らないって言ったら、毎週人をよこして騒がせて… 毎回やり返してますけど、疲れちゃいました"),B("happy","でも、マネージャーさんに話したら、心が半分軽くなりました")]},
    {t:"先にランサートを食べに行こうと誘う。頭がすっきりするよ",fx:G2=>rgMeet(G2,"baibua",2),then:[B("happy","ラップレーのランサートは、世界でいちばん甘いんですよ！おいしいお店を知ってます。行きましょう")]}]}),
   {n:"nar",t:"バイブアが父のリング手帳を開いた。ウッタラディットのページは、本当にいちばん分厚い。チケットのあいだに、乾いた菩提樹の葉が一枚貼ってある"},
   B("happy","この葉は、父がターサオ師範の祠の前で拾ったものです。どこで試合してもいいけど、先にここで師範に手を合わせなさいって"),
   ...rgIf(kati,[{n:"kati",f:"surprised",l:"casual",with:"baibua",t:"ターサオ師範の祠… この町にあるんですか"},B("happy","ありますよ。一緒に行きましょうね、カティさん。時間ができたら案内します")]),
   ...rgJealStep(G,"バイブア",0,"near"),
   ...book(G,"north")]};};
 RG_PROV.lampang=(G,D)=>{const opp=REGION.oppName(G,"lampang");return {
  meet:[{n:"nar",bg:"river",t:"朝のランパーンの町。色あざやかな馬車が道をとことこ走っている。一台がホテルの前に止まっていた。御者の隣に座った人が、帽子が飛びそうなほど手を振っている"},
   B("happy","馬車に乗ってください！二台予約しました …マネージャーさんは私と一緒に前の馬車ですよ。後ろの馬車は… もういっぱいなので"),
   ...rgProvTip(G,"lampang",[B("happy",`${opp}が使うのは、ランパーンの鉄馬前蹴りです。馬に蹴られたみたいに重いですよ`),B("happy","でも、蹴ったあとは半拍だけよろけます。そこに合わせてください")],"バイブア")],
  body:[{n:"nar",t:"馬車はワン川沿いの古い木の家の前を走っていく。馬が一度首を振ると、バイブアはびくっとして、マネージャーの袖をぎゅっとつかんだ"},
   B("flustered","わ、私… 馬がちょっと怖いんです。子どもの頃、帽子を食べられて",{choice:[
    {t:"「つかんでていいよ。離さなくていい」",fx:G2=>rgMeet(G2,"baibua",3),then:[B("flustered","…はい"),{n:"nar",t:"バイブアは馬車が止まるまで袖をつかんでいた。止まってからも、一分ほど離すのを忘れていた"}]},
    {t:"「この馬、優しいよ。ほら」",fx:G2=>rgMeet(G2,"baibua",2),then:[B("happy","…あっ、本当だ。こっちを見てます。目、大きいですね")]},
    {t:"「北部の王者が、馬が怖いの？」",fx:G2=>rgMeet(G2,"baibua",1),then:[B("pout","…誰にも言わないでくださいね。特にタプティムさんには")]}]}),
   {n:"nar",bg:"market",t:"馬車は鶏の柄の茶碗の店に寄った。バイブアが長いこと選んでいるので、御者は座席で寝てしまった"},
   B("happy","先月、父のご飯茶碗が割れちゃったんです。二十年使ってました。新しいのを買っていってあげようと思って"),
   {n:"nar",t:"バイブアが父のリング手帳を開いた。ランパーンのページには勝ったチケットと、父の字。「勝ち。でも脚が痛い。鉄馬の前蹴りは強い」"},
   B("sad","父が引退する前の、最後のチケットです… それからはずっとジムにいて、私一人に教えてくれました"),
   ...rgJealStep(G,"バイブア",0,"near"),
   ...book(G,"north")]};};
 /* her night out, the first time in each province */
 RG_DATE.chiangrai=G=>[{n:"nar",bg:"night_north",t:"夜八時ちょうど。チェンライの町の真ん中の時計台が、音楽と一緒に色を変えて光り出した。バイブアがマネージャーの袖を引いて走り、ぎりぎり間に合った"},
   B("happy","間に合いました！この時計台、ワット・ロンクンと同じ人が作ったんですよ。一時間ごとに光が変わるんです"),
   B("flustered","二年前、ここで試合したとき、一人で見に来ました… まわりはみんな二人連れで",{choice:[
    {t:"「今年は、一人じゃないよ」",fx:G2=>rgMeet(G2,"baibua",2),then:[B("flustered","…はい。今年は、一人じゃないです"),{n:"nar",t:"光が金色からピンクに変わる。バイブアは光を見つめたまま、曲が終わるまで一度もこっちを見なかった"}]},
    {t:"九時の回も待って見ようと誘う",fx:G2=>rgMeet(G2,"baibua",3),then:[B("happy","いいですよ！ …待ってるあいだに、カノムジーン・ナムニャオを食べに行きませんか。お腹すいちゃいました")]},
    {t:"お父さんに見せる光の写真を撮る",fx:G2=>rgMeet(G2,"baibua",1),then:[B("happy","いいですね。父はきれいなものが好きなんです …でも、誰が撮ったのって絶対聞かれます")]}]})];
 RG_DATE.nan=G=>[{n:"nar",bg:"night_north",t:"ナーンの広場の夜市。ワット・プーミンの前で、みんなござに座ってご飯を食べている。バイブアが先に小さなござを敷いて待っていた。ちょうど二人分の大きさだ"},
   B("happy","カオケープとサイウアを買っておきました。このござ… お店に小さいのしか残ってなかったんです。わざとじゃないですからね"),
   {n:"nar",t:"民族音楽の楽団がサロー・ソー・スンを奏で、子どもたちがお堂の前で踊っている。壁の「愛のささやき」が、ほのかに照らされていた",choice:[
    {t:"耳元で「連れてきてくれて、ありがとう」とささやく",fx:G2=>rgMeet(G2,"baibua",3),then:[{n:"nar",t:"カオケープが、バイブアの手から落ちた"},B("flustered","…マネージャーさん！あの絵の真下ですよ！みんなに見られちゃいました…")]},
    {t:"おばあちゃんのことを聞く",fx:G2=>rgMeet(G2,"baibua",2),then:[B("happy","おばあちゃんに機織りを教わったんです。でも、織る布が全部曲がっちゃって。ムエタイのほうがいいって言われました")]},
    {t:"黙って音楽を聴く",fx:G2=>rgMeet(G2,"baibua",2),then:[{n:"nar",t:"三曲が終わり、四曲目になると、バイブアはマネージャーの肩に頭を預けて、寝たふりをした"}]}]}];
 RG_DATE.uttaradit=G=>[{n:"nar",bg:"night_north",t:"ナーン川のほとりのお粥屋。バイブアは魚のお粥を二つ頼み、ランサートのかごをテーブルの真ん中に置いた"},
   B("sad","父に話す練習を、三日もしてるんです。私がジムを守るから、心配しないでって… でも、父の顔を見ると、いつも言えなくなって"),
   B("flustered","マネージャーさん、父のふりをしてくれませんか… 一回だけ、練習させてください",{choice:[
    {t:"低い声で「言ってごらん、娘よ」",fx:G2=>rgMeet(G2,"baibua",3),then:[B("happy","あはは、父の声、そんなに低くないです！"),B("happy","…お父さん。私がブア・ターサオジムを守るから、お父さんは膝を休めて… 言えました！全部言えました！")]},
    {t:"「練習はいくらでも付き合うよ。でも本番は、隣に立ってるから」",fx:G2=>rgMeet(G2,"baibua",3),then:[B("flustered","…約束ですよ。隣に誰かいてくれたら、絶対言えます")]},
    {t:"「先にランサートを食べよう。お腹いっぱいになれば、勇気が出るよ」",fx:G2=>rgMeet(G2,"baibua",1),then:[B("happy","はい… もう十個食べたのに、まだ勇気が出ません")]}]})];
 RG_DATE.lampang=G=>[{n:"nar",bg:"night_north",t:"ワン川のほとりの歩行者天国、カートコーンター。古い木造の建物に黄色い灯りがともる。バイブアは鶏の柄の茶碗の袋を、割れるのが怖いみたいにぎゅっと持っていた"},
   B("flustered","持ってもらってもいいですか… 重いんじゃないんです。ただ、手を空けておきたくて… お菓子を買うために、ですよ！",{choice:[
    {t:"袋を持って、もう片方の手を差し出す",fx:G2=>rgMeet(G2,"baibua",3),then:[{n:"nar",t:"バイブアは、人の肩がぶつかるほど長くその手を見つめ、それからそっと、指先を二本だけ握った"},B("flustered","…まずは、二本だけですよ")]},
    {t:"袋を持って、一緒にお菓子を買いに行く",fx:G2=>rgMeet(G2,"baibua",2),then:[B("happy","スイカのカオテーンです！ランパーンの名物なんですよ。二袋買いました。一つはマネージャーさんのです")]},
    {t:"「割れないように気をつけてね」",fx:G2=>rgMeet(G2,"baibua",1),then:[B("pout","…はい。自分で持ちますね")]}]})];
 /* her usual nights after that, in turn */
 RG_DATEP.baibua=[
  G=>[{n:"nar",bg:"night_north",t:"今夜の歩行者天国は人が多い。バイブアは、マネージャーが追いつけるようにゆっくり歩いた"},B("flustered","もしはぐれそうになったら… 私の袖、つかんでもいいですよ"),{n:"nar",t:"手が何度もぶつかりそうになった。でも、どちらも何も言わなかった"}],
  G=>[{n:"nar",bg:"fair",t:"ホテルの近くの縁日に、風船割りの屋台があった。バイブアは十本投げて一本だけ当て、小さなゾウのぬいぐるみをもらった"},B("flustered","もらってください… このゾウ、マネージャーさんに似てます。眠そうなときの")],
  G=>[{n:"nar",bg:"rooftop_nan",t:"ホテルの屋上。冷たい風が強く、星がいっぱいだ。バイブアがティーンチョック柄のマフラーをほどいて、マネージャーに巻いてくれた"},B("happy","私のほうが寒さに強いんです… 生まれたときからずっと北にいるので"),{n:"nar",t:"五分後、バイブアは二回くしゃみをした。それでも、マフラーを返してとは言わなかった"}]];
}

/* ---------- Isan: Tabtim's somtam card — one stamp a province, the prize waits in Korat ---------- */
{const T=rgLine("tabtim");
 const card=(G)=>{const n=rgProvN(G,"isan");return n>=4?[T("happy","四つそろったね！賞品は… 五つ目のソムタム。コラートの家で、あたしが作るよ。ピマーイへトロフィーを取りに来たときにね"),T("happy","負けても、ちゃんと作ってあげる。ただし、唐辛子三十本入りね、あはは"),{n:"nar",t:"タプティムのソムタムスタンプカード、4/4そろう"}]
   :[{n:"nar",t:`タプティムのソムタムスタンプカード ${n}/4 · 残りは、ほかの県で待っている`}];};
 RG_PROV.udon=(G,D)=>{const opp=REGION.oppName(G,"udon"),ploy=rgInT(G,"ploy");return {
  meet:[{n:"nar",bg:"boat",t:"朝五時半。タプティムがみんなをノーンハーンの船着き場に呼び出した。小さな舟が三艘待っている。タプティムは舳先に立ち、つばの広い帽子をかぶって、両手で櫂を振っていた"},
   T("happy","おはよう、マネージャーさん！早く乗って！赤い蓮の湖は、朝だけ咲くんだ。遅くなると全部閉じちゃうよ"),
   ...rgProvTip(G,"udon",[T("happy",`${opp}が使うのは、咲き誇る紅蓮の蹴り。蓮が咲くみたいに高くてきれいだけど、咲くのが遅いんだ`),T("happy","蹴る前に、必ずヒザを高く上げるの。ヒザが上がったら、一歩入って止めちゃって")],"タプティム")],
  body:[{n:"nar",t:"舟は湖の真ん中へ進んでいく。赤い蓮が、水面いっぱいに見渡すかぎり咲いていた。薄い霧が水の上に漂い、みんなが一緒に黙った"},
   T("happy","きれいでしょ！あたし、毎年母ちゃんと来てるんだ"),
   {n:"nar",t:"タプティムがウエストポーチから厚紙のカードを取り出した。上にマジックで「四県ソムタムスタンプカード タプティム公認」と書いてあり、空欄が四つある"},
   T("happy","ベルトが四本なら、ソムタムも四軒！どの県でも、いちばんのお店に連れてくね。四つ全部食べたら… 賞品があるよ",{choice:[
    {t:"賞品は何か聞く",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("flustered","教えない！ …四つそろってからね。もう聞いちゃだめ")]},
    {t:"一つ目はどのお店か聞く",fx:G2=>rgMeet(G2,"tabtim",1),then:[T("happy","湖のそばのヌーおばさんのタムスアだよ。カノムジーンが山盛り")]},
    {t:"「辛いの、あんまり得意じゃないんだ」",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("happy","平気平気！辛さ控えめで頼んであげる …五本ね。あたしの控えめは五本だから、あはは")]}]}),
   {n:"nar",bg:"somtam_stall",t:"昼近く、ノーンハーンのほとりのヌーおばさんの店。タプティムは一つ目の欄に臼の形のスタンプを押し、小さく「うまい 唐辛子四本半」と書いた"},
   T("sad","昔は父ちゃんも、ここへ釣りに連れてきてくれたんだ… あたしがパンチをやめて、蹴りにする前はね"),
   T("happy","あれ！なんでそんな顔するの。ソムタム食べて食べて。一つ目は、お皿が空になるまで食べなきゃ！"),
   ...rgIf(ploy,[{n:"ploy",with:"tabtim",f:"happy",l:"casual",t:"タプティム… コラートの重いパンチの家の子が、なんで蹴りにしたの"},T("happy","あたし、腕より足が長いんだよ、プロイ、あはは …あとで話してあげるね")]),
   ...rgJealStep(G,"タプティム",0,"near"),
   ...card(G)]};};
 RG_PROV.khonkaen=(G,D)=>{const opp=REGION.oppName(G,"khonkaen");return {
  meet:[{n:"nar",bg:"rg_northeast",t:"コンケーンの町の前に、巨大な恐竜が立っていた。その下でタプティムが紙の札を掲げている。「シリチャイジムのみなさん、恐竜の町へようこそ」"},
   T("happy","マネージャーさん！コンケーンには、ほんとに恐竜がいたんだよ。プーウィアンで骨が出てきたんだ。あたし、恐竜の尾みたいに強く蹴るからね！"),
   ...rgProvTip(G,"khonkaen",[T("happy",`${opp}が使うのは、コンケーンの絹織りヒザ。機織りみたいに細かいヒザを、こっちの力がなくなるまで織り続けてくるよ`),T("happy","懐に長くいちゃだめ。離れたところから蹴って。外だと弱いから")],"タプティム")],
  body:[{n:"nar",bg:"food",t:"タプティムがカオスワンクワーンの焼き鳥屋へ連れていった。皮のぱりぱりの焼き鳥がテーブルいっぱいに並び、カニとパラーのソムタムが大皿で出てくる"},
   T("happy","カードの二つ目だよ！ここのカニとパラーのソムタムは、唐辛子五本満点！"),
   {n:"nar",t:"食べているあいだ、タプティムのスマホがずっと震えていた。家族のLINEグループからだ"},
   T("happy","弟が絹の写真を送ってきたんだ。母ちゃんが新しいのを織ったって。末っ子の学費にするのに売るんだよ"),
   T("happy","あたし、いちばん上の姉ちゃんでさ。試合の賞金は、一バーツ残らず学費なんだ、あはは。だからジャケットも一着しか持ってないの",{choice:[
    {t:"「すごくいいお姉さんだね」",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("flustered","…そんなふうに褒めないでよ。もうネタが出てこないじゃん")]},
    {t:"お母さんの絹を一枚買いたいと言う",fx:G2=>rgMeet(G2,"tabtim",3),then:[{n:"nar",t:"タプティムは、出会ってからいちばん長く黙っていた"},T("flustered","…同情しなくていいんだよ、マネージャーさん。でも、ほんとにほしいなら。母ちゃんの織る布、すごくきれいだから、送ってあげるね")]},
    {t:"「タプティムは、自分のものは何かもらってるの？」",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("sad","…"),T("happy","試合ができるじゃん！毎日戦えれば、それで十分だよ")]}]}),
   ...rgJealStep(G,"タプティム",0,"near"),
   ...card(G)]};};
 RG_PROV.buriram=(G,D)=>{const opp=REGION.oppName(G,"buriram");return {
  meet:[{n:"nar",bg:"rg_northeast",t:"古い火山の頂に立つパノムルン遺跡。午後の光が、一直線に並んだ石の門を通り抜けている。タプティムはナーガの階段に座って待っていた"},
   T("happy","ブリーラムに着いたよ！遺跡の町、サッカーの町… それから、稲妻の町！"),
   ...rgProvTip(G,"buriram",[T("happy",`${opp}が使うのは、パノムルンの稲妻パンチ。雷みたいに速くて強いけど、雷は同じところに二度落ちないんだ`),T("happy","一発目のあと、次のパンチまで二つ数えるの。そこだよ。蹴り込んじゃって！")],"タプティム")],
  body:[T("happy","知ってる？年に四回、お日さまの光が十五の門をぴったり通り抜けるんだって。昔の人は計算が得意だったんだね"),
   T("happy","あたしも同じ。リングの上では一歩ずつ計算してる。リングの外じゃ、何にも計算してないけどね、あはは"),
   T("sad","父ちゃんはコラートの重いパンチの王者だったんだ… あたしが十二のとき、足が長いから、パンチじゃなくて蹴りを選んだの"),
   T("sad","父ちゃんは何も言わなかった。でも、あたしの試合を見に来たことは、一度もないんだ",{choice:[
    {t:"「いつか絶対、見に来てくれるよ」",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("happy","…もしその日が来たら、あたし、人生でいちばんきれいに蹴るよ")]},
    {t:"「タプティムの蹴りだって、コラートから生まれたんだよ」",fx:G2=>rgMeet(G2,"tabtim",3),then:[T("surprised","…!"),T("flustered","そんなこと言われたら、ナーガの階段で泣いちゃうじゃん")]},
    {t:"「とりあえず笑っておこう」",fx:G2=>rgMeet(G2,"tabtim",1),then:[T("happy","あはは、それは得意！")]}]}),
   {n:"nar",bg:"somtam_stall",t:"サッカー場の横のソムタム屋。タプティムは三つ目のスタンプを押して「カニ入りタムタイ うまさ唐辛子三本 雰囲気は十点満点」と書いた"},
   ...rgJealStep(G,"タプティム",0,"near"),
   ...card(G)]};};
 RG_PROV.ubon=(G,D)=>{const opp=REGION.oppName(G,"ubon");return {
  meet:[{n:"nar",bg:"mekong",t:"コーンジアム。濁ったメコン川と藍色のムーン川が合流し、二色の水が並んで流れている。タプティムは水辺のいかだの上で待っていた"},
   T("happy","ウボンだよ！あたし、この県をいちばん楽しみにしてたんだ"),
   ...rgProvTip(G,"ubon",[T("happy",`${opp}が使うのは、入安居ろうそくのヒジ。祭りのろうそくみたいに模様はきれいだけど、遅いんだ`),T("happy","ずっと前に出てくるなら、ヒジの打ち合いはだめ。下がって、足を蹴って歩けなくしちゃって")],"タプティム")],
  body:[T("happy","この二色の川はね、合流しても簡単には混ざらないの。並んで一キロも流れていくんだよ"),
   T("flustered","あたし、なんか二人の人みたいだなって… 一人はうるさくて、一人は静か。でも、同じほうへ行くの… あっ、あたし何言ってるんだろ。忘れて忘れて",{choice:[
    {t:"「うるさいほうはタプティムで、静かなほうは？」",fx:G2=>rgMeet(G2,"tabtim",3),then:[T("flustered","…教えない！その聞き方、ずるい！")]},
    {t:"「もう一回言って。聞き逃した」",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("pout","もう言わない！ …年に一回しか言えないの！")]},
    {t:"川と一緒に写真を撮ろうと誘う",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("happy","いいよ！色の境目に立って。片側ずつね… あはは")]}]}),
   {n:"nar",bg:"somtam_stall",t:"夕方、ムーン川のほとりのソムタム屋。タプティムは半皿食べてから、カードを出してスタンプを押した"},
   ...rgJealStep(G,"タプティム",0,"near"),
   ...card(G)]};};
 RG_DATE.udon=G=>[{n:"nar",bg:"night_isan",t:"その夜、市場の裏でモーラムシンの公演があった。タプティムがマネージャーの手を引き、人をかき分けて舞台の前に立った"},
   T("happy","この一座、ウドーンでいちばん盛り上がるんだよ！踊れる？踊れなくても平気。あたしが教える",{choice:[
    {t:"タプティムのまねをして踊る",fx:G2=>rgMeet(G2,"tabtim",3),then:[{n:"nar",t:"マネージャーは全部の振りでリズムをはずした。タプティムは座り込むほど笑った。でも、握った手は離さなかった"},T("happy","ロボットみたいな踊り！ …でも、好きだよ")]},
    {t:"舞台の横で、水を持って待つ",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("happy","マネージャーさんって、モーラムの舞台の前でもマネージャーなんだね、あはは。お水ちょうだい、喉からから")]},
    {t:"タプティムのために一曲リクエストする",fx:G2=>rgMeet(G2,"tabtim",2),then:[{n:"nar",t:"モーラムの歌手が舞台の真ん中で言った。「この曲は、前にいる赤い髪のお嬢さんへのリクエストだよ！」。タプティムの顔は、髪よりも赤くなった"}]}]})];
 RG_DATE.khonkaen=G=>[{n:"nar",bg:"night_isan",t:"夕暮れのブンケーンナコーンの湖畔。走る人で道がいっぱいだ。タプティムがコースを指さした"},
   T("happy","湖一周、勝負！負けたほうが、もち米と豚の串焼きおごりね！",{choice:[
    {t:"全力で走る",fx:G2=>rgMeet(G2,"tabtim",2),then:[{n:"nar",t:"マネージャーは大差で負けた。でも最後のところで、タプティムは走って戻り、隣に並んで走ってくれた"},T("happy","負けだよ！ …でも、あたしが自分で戻ってきたから、勝ちには数えないであげる、あはは")]},
    {t:"代わりに、ゆっくり歩きながら話そうと誘う",fx:G2=>rgMeet(G2,"tabtim",3),then:[T("happy","いいよ、歩こう …ほんとは、あたしも足が疲れてたんだ。言いたくなかっただけ")]},
    {t:"走る前から降参する",fx:G2=>rgMeet(G2,"tabtim",1),then:[T("pout","ずるい！ …豚の串焼き、十本買ってもらうからね")]}]})];
 RG_DATE.buriram=G=>[{n:"nar",bg:"night_isan",t:"タプティムに連れられて、小さなサッカー場の誰もいない観客席に座った。グラウンドの照明は、半分だけついている"},
   T("happy","あたし、広いところが好きなんだ。叫べるから。声の大きい人もね、疲れるんだよ。家に帰る前に、全部叫んじゃえる場所がいるの"),
   T("happy","叫んでみない？",{choice:[
    {t:"「タプティムがいちばん強い！」と叫ぶ",fx:G2=>rgMeet(G2,"tabtim",3),then:[T("flustered","…！なんであたしの名前を叫ぶの！管理人さんに聞こえちゃったよ！")]},
    {t:"シリチャイジムの応援を叫ぶ",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("happy","あはは、ほんとにジムが好きなんだね。あたしも叫ぶ。「シリチャイ、ばんざーい… でもイサーンのトロフィーはあたしのもの！」")]},
    {t:"「タプティムが叫ぶのを聞いてるほうがいい」",fx:G2=>rgMeet(G2,"tabtim",2),then:[{n:"nar",t:"タプティムは声がかれるまで叫んだ。弟妹の学費のこと、痛い膝のこと、父のこと。それから、何もなかったみたいに笑って振り向いた"},T("happy","すっきりした！ラープ食べに行こ")]}]})];
 RG_DATE.ubon=G=>[{n:"nar",bg:"night_isan",t:"夜のトゥンシームアン。細かい彫刻の巨大な入安居のろうそくが、公園の真ん中に立っている。タプティムはもう三周目だった"},
   T("happy","このろうそく、彫るのに何か月もかかるんだって。ちょっとでも失敗したら、最初からやり直しなんだよ"),
   T("flustered","あたし、せっかちだから、ろうそくなんて一回も彫れたことないんだ… でも、あげたい人のためなら、あたしだって何か月でも待てると思う",{choice:[
    {t:"「誰を待ってるの？」",fx:G2=>rgMeet(G2,"tabtim",3),then:[T("flustered","…そんなにまっすぐ聞かれたら、なんて答えればいいの！")]},
    {t:"小さな彫刻ろうそくを買ってあげる",fx:G2=>rgMeet(G2,"tabtim",3),then:[{n:"nar",t:"帰り道、タプティムは小さなろうそくを両手でずっと持っていた。かばんには、入れようとしなかった"}]},
    {t:"「せっかちもいいよ。リングで蹴りが速いから」",fx:G2=>rgMeet(G2,"tabtim",1),then:[T("happy","そうだよ！マネージャーさんって、あたしのこといちばんわかってる、あはは")]}]})];
 RG_DATEP.tabtim=[
  G=>[{n:"nar",bg:"night_isan",t:"ホテルの前のソムタム屋がまだ開いていた。タプティムは三皿頼んだ"},T("happy","ここ、すっごくおいしい… あはははは、辛くて涙出てきた"),{n:"nar",t:"タプティムの笑い声が店じゅうに響く。でも、マネージャーがティッシュを差し出すと、少しのあいだ黙り込んだ"}],
  G=>[{n:"nar",bg:"night_isan",t:"ホテルの前のカラオケ屋。タプティムはルークトゥンを大声で歌い、甘いところになるとマネージャーにマイクを渡した"},T("flustered","ここ、マネージャーさんが歌って！ …会いたいってところ。あたし、照れて歌えないよ")],
  G=>[{n:"nar",bg:"night_isan",t:"夜通しの市場。タプティムは卵のフライパン焼きを二つ頼み、自分の分を食べ終わると、マネージャーの分をじっと見た"},T("happy","その目玉焼きが、あたしを見てるんだよ… あたしに食べてほしいんだって、あはは")]];
}

/* ---------- South: Chaba picks one shell a province for her brother's wind chime ---------- */
{const C=rgLine("chaba");
 const chime=(G)=>{const n=rgProvN(G,"south");return n>=4?[C("happy","…四つ、そろった"),C("flustered","プーケットで、ひもに通す …マネージャーさん、手伝って。トロフィー取りに来たとき"),{n:"nar",t:"チャバーの貝殻の風鈴、4/4そろう"}]
   :[{n:"nar",t:`チャバーの貝殻の風鈴 ${n}/4 · 次の貝殻は、ほかの県で待っている`}];};
 RG_PROV.chumphon=(G,D)=>{const opp=REGION.oppName(G,"chumphon");return {
  meet:[{n:"nar",bg:"phuket_beach",t:"朝のトゥンウアレーン海岸。色あせたサイドカーつきのバイクが砂の上に止まっている。チャバーは水辺にしゃがみ、ジムの車が止まるまで振り向かなかった"},
   C("happy","…着いた。チュムポーン。南部の入口"),
   ...rgProvTip(G,"chumphon",[C("happy",`${opp}は、かもめの急降下キック …上から来る。速い`),C("happy","…でも、降りたら、また飛ばないと。飛び上がるとき、入る")],"チャバー")],
  body:[{n:"nar",t:"チャバーはかがんで、オレンジがかったピンクの貝殻を一つ拾い、海水で洗って、太陽にかざした"},
   C("happy","…兄さんに"),
   C("happy","兄さん、長く家を出られない。だから、私が行くとこで、貝拾って持ってく。風鈴にする。窓に掛ける"),
   C("flustered","…四つの県で、四つ。そろったら、ひもに通す …探すの、手伝って。いい？",{choice:[
    {t:"かがんで、真剣に探すのを手伝う",fx:G2=>rgMeet(G2,"chaba",3),then:[{n:"nar",t:"十分後、マネージャーは少しゆがんだハート形の貝殻を差し出した。チャバーは長いこと見つめ、貝の袋ではなく、胸ポケットにしまった"},C("flustered","…これは、兄さんにはあげない")]},
    {t:"「お兄さん、きっと気に入るよ」",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","…うん。兄さん、海の音が好き")]},
    {t:"「どうしてお兄さんも連れてこないの？」",fx:G2=>rgMeet(G2,"chaba",1),then:[C("sad","…いつか。兄さんの脚が、よくなったら")]}]}),
   {n:"nar",t:"海岸を出る前、チャバーは何も言わずに小さなバナナを一房ずつ配った。マネージャーに渡すときだけ、口を開いた"},
   C("happy","…この房、いちばん甘い"),
   ...rgJealStep(G,"チャバー",0,"near"),
   ...chime(G)]};};
 RG_PROV.surat=(G,D)=>{const opp=REGION.oppName(G,"surat"),mali=rgInT(G,"mali");return {
  meet:[{n:"nar",bg:"market",t:"昼近く、ターピー川のほとりの市場。チャバーは牡蠣の屋台の前に立ち、ランブータンの袋を二つ持っていた"},
   C("happy","…スラート。チャイヤー、近い"),
   ...rgProvTip(G,"surat",[C("happy",`${opp}は、ドンサックの牡蠣殻ヒジ …ぴったり閉じる。貝みたいに`),C("happy","…自分で開くまで、待つ。ヒジを出したとき、下が空く")],"チャバー")],
  body:[{n:"nar",t:"チャバーがみんなに大きな牡蠣をむいてくれた。店の人が振り返るほど手が速い"},
   C("happy","…兄さんに教わった。子どもの頃"),
   ...rgIf(mali,[{n:"mali",with:"chaba",f:"happy",l:"casual",t:"チャバーお姉ちゃん、昔みたいに貝をむくの速いですね…"},C("happy","…食べて")]),
   C("happy","…むける？",{choice:[
    {t:"チャバーに一つむいてほしいと頼む",fx:G2=>rgMeet(G2,"chaba",3),then:[{n:"nar",t:"チャバーは皿でいちばん大きいのを選んでむき、ライムを搾り、揚げ玉ねぎをのせて、マネージャーの前に置いた。そのあいだ、一度も目を合わせなかった"}]},
    {t:"自分でむいてみる",fx:G2=>rgMeet(G2,"chaba",2),then:[{n:"nar",t:"ナイフが滑った。チャバーがマネージャーの手をつかんで止めた"},C("flustered","…不器用。むかなくていい。私がむく")]},
    {t:"お兄さんのことを聞く",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","…兄さん、貝むくの、村でいちばん。今でもうまい。座ってむける")]}]}),
   {n:"nar",t:"牡蠣殻の一枚が、内側に虹色の真珠の光を帯びていた。チャバーは水で洗い、ティッシュに包んでしまった"},
   ...rgJealStep(G,"チャバー",0,"near"),
   ...chime(G)]};};
 RG_PROV.nakhonsi=(G,D)=>{const opp=REGION.oppName(G,"nakhonsi");return {
  meet:[{n:"nar",bg:"temple",t:"ナコーンシータンマラートの大仏塔寺の前。金の先端の白い仏塔が、空高くそびえている。チャバーは木の下で待っていた。いつもの無表情で"},
   C("happy","…ナコーン。カレーご飯、おいしい。先に食べる。それから、しゃべる"),
   ...rgProvTip(G,"nakhonsi",[C("happy",`${opp}は、影絵芝居のパンチ …いっぱい動く。いっぱいだます。人形みたいに`),C("happy","…足を見る。手は見ない。足は、だまさない")],"チャバー")],
  body:[{n:"nar",bg:"nangtalung",t:"その午後、チャバーがみんなを古い影絵芝居の家へ連れていった。職人が牛の皮に模様を打ち抜き、道化の形を作っている"},
   C("happy","…私は、テーンが好き。無表情。笑わない。でも、お客さんは笑う",{choice:[
    {t:"「チャバーみたいだね」",fx:G2=>rgMeet(G2,"chaba",3),then:[C("flustered","…似てない"),{n:"nar",t:"でも店を出るとき、チャバーは小さなテーンの影絵人形を一つ買い、マネージャーに差し出した"}]},
    {t:"チャバーに影絵を動かしてもらう",fx:G2=>rgMeet(G2,"chaba",2),then:[{n:"nar",t:"チャバーはテーンの人形を動かし、低い南の声で言った。「シリチャイのマネージャー、テーンほどかっこよくない」。みんな大笑い。チャバーだけが、相変わらず無表情だった"}]},
    {t:"チャバーのお兄さんに影絵を買う",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","…兄さん、テーン好き。風鈴の隣に掛ける")]}]}),
   {n:"nar",bg:"phuket_beach",t:"帰り道、チャバーは町はずれの浜辺に寄った。長いことうつむいて探し、豹柄の貝殻を一つ拾い上げた"},
   ...rgJealStep(G,"チャバー",0,"near"),
   ...chime(G)]};};
 RG_PROV.songkhla=(G,D)=>{const opp=REGION.oppName(G,"songkhla");return {
  meet:[{n:"nar",bg:"sea",t:"夕方のサミラー海岸。金の人魚像が岩に座って髪をとかしている。チャバーは像の横で腕を組んで立っていた。同じくらい無表情で"},
   C("happy","…ソンクラー。いちばん遠い。運転、大丈夫？"),
   ...rgProvTip(G,"songkhla",[C("happy",`${opp}は、サミラーの人魚キック …蹴って下がる。下がって蹴る。波みたいに`),C("happy","…追わない。待つ。波は、自分で戻ってくる")],"チャバー")],
  body:[C("happy","…人魚の髪、触ると勉強できるようになるって。みんな触る"),
   C("flustered","…私も触った。高校三年の試験の前。落ちた",{choice:[
    {t:"思わず吹き出す",fx:G2=>rgMeet(G2,"chaba",2),then:[C("pout","…おかしい？"),{n:"nar",t:"チャバーはじろりとにらんだ。でも、口の端が少し動いた"}]},
    {t:"「もう一回触ってみなよ。全部の試合に勝てるように」",fx:G2=>rgMeet(G2,"chaba",3),then:[{n:"nar",t:"チャバーは手を伸ばして人魚の髪に触れ、それから振り返った"},C("flustered","…お願いした。マネージャーさんの分も")]},
    {t:"「試験は落ちたけど、地方王者になれたね」",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","…うん。そっちのほうがいい")]}]}),
   {n:"nar",t:"チャバーは波打ち際に下りて、小さな白い貝殻を一つ拾い、先にマネージャーに持たせた"},
   ...rgJealStep(G,"チャバー",0,"near"),
   ...chime(G)]};};
 RG_DATE.chumphon=G=>[{n:"nar",bg:"night_south",t:"夜のチュムポーンの河口。イカ釣り舟が緑の灯りをともし、海に浮かぶ町みたいに並んでいる。チャバーは桟橋に座って脚をぶらぶらさせていた"},
   C("happy","…兄さん、昔ああいう舟に乗ってた。私はここで待って、灯りを数えてた"),
   C("flustered","…今夜。一緒に数えて。いい？",{choice:[
    {t:"一緒に座って灯りを数える",fx:G2=>rgMeet(G2,"chaba",3),then:[{n:"nar",t:"数えたのは百四十二艘。チャバーは四十のところで、もう肩にもたれて眠っていた。マネージャーは一人で最後まで数えた"}]},
    {t:"「数え間違えてるよ。あそこは二艘」",fx:G2=>rgMeet(G2,"chaba",2),then:[C("pout","…最初から"),{n:"nar",t:"チャバーは三回数え直した。わざと間違えているみたいに"}]},
    {t:"焼きイカを買ってきて、座って食べる",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","…いい試合")]}]})];
 RG_DATE.surat=G=>[{n:"nar",bg:"night_south",t:"ターピー川沿いの歩行者天国。チャバーはぬいぐるみ屋の前を通り、丸いアザラシの前で三秒立ち止まって、何もなかったみたいにまた歩き出した",choice:[
    {t:"戻って買ってあげる",fx:G2=>rgMeet(G2,"chaba",3),then:[C("flustered","…ほしくなんか、なかった"),{n:"nar",t:"でもチャバーは、ホテルの前まで、アザラシのぬいぐるみをぎゅっと抱いていた"}]},
    {t:"「あれ、好きなの？」",fx:G2=>rgMeet(G2,"chaba",2),then:[C("flustered","…別に"),C("flustered","…ちょっとだけ")]},
    {t:"気づかないふりをする",fx:G2=>rgMeet(G2,"chaba",1),then:[{n:"nar",t:"ホテルに着くまでに、チャバーはあと二回、ぬいぐるみ屋を振り返った"}]}]}];
 RG_DATE.nakhonsi=G=>[{n:"nar",bg:"night_south",t:"ナコーンの夜更けのお茶屋。サッカーを見る客で店はいっぱいだ。チャバーは熱いお茶を二杯と、マタバを一皿頼んだ"},
   C("happy","…お茶屋。南の人は、何でもここでしゃべる。政治。ムエタイ。犬"),
   C("happy","…何の話、する？",{choice:[
    {t:"「チャバーの話」",fx:G2=>rgMeet(G2,"chaba",3),then:[C("flustered","…私の話。何もない"),{n:"nar",t:"でもチャバーは、出会ってからいちばん長く自分の話をした。まるまる五文。家の猫のこと、兄のこと、海のこと。それから止まって、赤くなった"}]},
    {t:"「ムエタイの話」",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","…いいよ。一晩中しゃべれる"),{n:"nar",t:"二人は紙ナプキンに作戦を描いて、テーブルを埋めつくした"}]},
    {t:"「しゃべらなくていいよ。座ってるだけで」",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","…そういうの、好き")]}]})];
 RG_DATE.songkhla=G=>[{n:"nar",bg:"night_south",t:"夜のソンクラー旧市街。古い中華風の建物にオレンジの灯り。チャバーは壁の絵の前で足を止めた。二人の子どもがバイクに二人乗りしている"},
   C("happy","…私と兄さんみたい。子どもの頃の"),
   C("flustered","…写真、撮って。絵の横に立つから",{choice:[
    {t:"撮ってあげて、それから一緒に撮ってもいいか聞く",fx:G2=>rgMeet(G2,"chaba",3),then:[{n:"nar",t:"二人の写真。チャバーは半歩離れて立っていた。でもシャッターの瞬間、ぴったりくっついてきた"}]},
    {t:"いろんな角度で撮ってあげる",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","…この角度、いい。兄さんに送る")]},
    {t:"「笑ってよ」",fx:G2=>rgMeet(G2,"chaba",2),then:[{n:"nar",t:"チャバーは目が細くなるほど大きく笑った。写真で笑うのは初めてだ。消そうとして慌てて見せてと言ったが、マネージャーは渡さなかった"}]}]})];
 RG_DATEP.chaba=[
  G=>[{n:"nar",bg:"andaman",t:"ホテルの前の浜辺。夜の海は静かで、波の音だけがする"},C("happy","…夜の海、きれい"),{n:"nar",t:"チャバーはもう何も言わなかった。でも、水が足首に届くまで、隣に立っていた"}],
  G=>[{n:"nar",bg:"night_south",t:"チャバーがサイドカーで、町はずれの岬へ連れていってくれた。海から月が昇るのを見るために"},C("happy","…しゃべらなくていい。見るだけ"),{n:"nar",t:"月が水から全部顔を出した。チャバーは、マネージャーが見ているかどうか確かめ、すぐ前に向き直った"}],
  G=>[{n:"nar",bg:"night_south",t:"ホテルの前のロティ屋。チャバーはバナナロティを二皿頼み、二皿ともマネージャーの前に置いた"},C("happy","…全部食べて。細い")]];
}
/* ---------- Central: Alicia shoots one vlog episode a province ---------- */
{const A=rgLine("alicia");
 const vlog=(G)=>{const n=rgProvN(G,"central");return n>=4?[A("happy","四回そろいましたね！特別編は… アユタヤで撮ります。あなたがトロフィーを取りに来る日に"),A("flustered","そのときは、カメラを切ります。チャンネルには載せない回です… 見る人は、一人だけ"),{n:"nar",t:"アリシアのVlog「シリチャイジムと四つの県」、4/4話そろう"}]
   :[{n:"nar",t:`アリシアのVlog「シリチャイジムと四つの県」 ${n}/4 · 次の回は、次の県で撮影`}];};
 RG_PROV.lopburi=(G,D)=>{const opp=REGION.oppName(G,"lopburi");return {
  meet:[{n:"nar",bg:"rg_central",t:"ロッブリーのプラカーン祠の前。アリシアはサングラスをかけ、手ぶれ防止の棒につけたカメラを持って立っている。猿が二匹、肩に座っていた"},
   A("happy","Welcome to Lopburi～笑わないでくださいね！この猿、勝手に乗ってきたんです。コンテンツの一部にするつもりなんて、ありませんでした！"),
   ...rgProvTip(G,"lopburi",[A("happy",`${opp}は、猿だましのパンチが得意です。物を奪い合う猿みたいに、左へ右へフェイントをかけてきます`),A("happy","でも、本当に打つのは三回だましたあとです。心の中で数えて、三回目でよけてくださいね")],"アリシア")],
  body:[A("happy","新しい企画があるんです。Vlogシリーズ「シリチャイジムと四つの県」。県に行くたびに、一回ずつ撮ります"),
   A("flustered","あなたにしょっちゅう会いたいからじゃありませんよ！スポンサーに頼まれて… ファンに頼まれて… みんなに頼まれたんです"),
   {n:"nar",t:"肩の猿がアリシアのサングラスをつかんで、仏塔の上へ逃げていった",choice:[
    {t:"走ってサングラスを取り返す",fx:G2=>rgMeet(G2,"alicia",2),then:[{n:"nar",t:"マネージャーはバナナ一房とサングラスを交換した。猿は満足そうだった。アリシアはもっと満足そうだった"},A("flustered","…このシーンは、私だけで見ます。チャンネルには載せません")]},
    {t:"猿を追いかけるアリシアを撮る",fx:G2=>rgMeet(G2,"alicia",2),then:[A("pout","投稿禁止です！ …投稿するなら、主演は私だってクレジットを入れてくださいね")]},
    {t:"「サングラスがないほうが、きれいだよ」",fx:G2=>rgMeet(G2,"alicia",3),then:[A("flustered","…！配信、ついてないですよね？ついてませんよね！？")]}]},
   ...rgJealStep(G,"アリシア",0,"near"),
   ...vlog(G)]};};
 RG_PROV.suphan=(G,D)=>{const opp=REGION.oppName(G,"suphan");return {
  meet:[{n:"nar",bg:"rg_central",t:"スパンブリーの真ん中の高い塔、その展望階。アリシアはガラスに寄り、果てしない田んぼへカメラを向けていた"},
   A("happy","Good morning！ここから、スパンブリー全体が見えるんです… この回は、壮大に始めないと"),
   ...rgProvTip(G,"suphan",[A("happy",`${opp}は、スパンブリーの母技キックを使います。教科書どおりの蹴りで、失敗がありません`),A("happy","でも、教科書は教科書です。毎回同じタイミングで蹴るので、つかめれば全部返せますよ")],"アリシア")],
  body:[{n:"nar",bg:"market",t:"その午後のサームチュック市場。ターチーン川沿いの百年続く木造の市場だ。アリシアは昔ながらの喫茶店を撮り、お菓子屋を撮り、床屋を撮った。自分以外の全部を"},
   A("sad","知ってますか。私のチャンネルでいちばん多いコメント、「きれいだけど、戦えない」なんです。毎日六時間練習してるのに、まだそう書く人がいます"),
   A("sad","だから、ほかの人を撮るほうが好きなんです",{choice:[
    {t:"「じゃあ、今日はこっちがアリシアを撮るよ」",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"nar",t:"マネージャーはカメラを持って、市場じゅうアリシアについて回った。彼女は十分間、人形みたいにぎこちなく歩き、熱いお菓子をかじったとき、やっと自然に笑い出した"},A("flustered","…この動画、私が持っておきますね。チャンネルには載せません")]},
    {t:"「本当に戦うところを見た人は、誰もそんなこと書かないよ」",fx:G2=>rgMeet(G2,"alicia",2),then:[A("happy","…もう私に殴られたことがあるみたいな言い方ですね")]},
    {t:"「コメントを読むの、少し減らしたほうがいいよ」",fx:G2=>rgMeet(G2,"alicia",1),then:[A("pout","わかってます… でも、できません。私の仕事は、コメントなので")]}]}),
   ...rgJealStep(G,"アリシア",0,"near"),
   ...vlog(G)]};};
 RG_PROV.phetchaburi=(G,D)=>{const opp=REGION.oppName(G,"phetchaburi");return {
  meet:[{n:"nar",bg:"hill",t:"ペッチャブリーの宮殿山、ケーブルカーの駅。アリシアはカスタード菓子の箱を五つ重ねて持ち、立って待っていた"},
   A("happy","ペッチャブリーです！いちばん有名なカスタード菓子、朝から並ばないと買えないんですよ… 私が並んだんじゃありません。アシスタントが …わかりました、私が並びました。一時間半"),
   ...rgProvTip(G,"phetchaburi",[A("happy",`${opp}は、ペッチャブリー宮殿山のヒザです。山を登るみたいに高く上がって、すごく重いですよ`),A("happy","毎回、先に首を引っぱってきます。手が首に触れたら、すぐヒジで押しのけて。待っちゃだめです")],"アリシア")],
  body:[{n:"nar",t:"宮殿山の頂上。風が強く、ペッチャブリーの町が全部見下ろせる。アリシアはカメラを立て、それからそっと置いた。録画は押さなかった"},
   A("sad","今朝、ナーガの人から電話がありました。またリーグの契約のことで。Vlogを撮ってるって言って、切りました"),
   A("sad","ときどき、普通の選手になりたいなって思うんです。誰にも知られてなくて、練習が終わったら山の上でお菓子を食べて。カメラなしで",{choice:[
    {t:"「今もカメラはないよ」",fx:G2=>rgMeet(G2,"alicia",3),then:[A("flustered","…本当ですね"),{n:"nar",t:"アリシアはカスタード菓子を取って大きくかじり、口の端につけたまま笑った。誰に見られても、気にしなかった"}]},
    {t:"「みんながアリシアを知ってるのは、強いからだよ」",fx:G2=>rgMeet(G2,"alicia",2),then:[A("happy","…あなたって、私の聞きたいことを言うのが好きですね")]},
    {t:"カスタード菓子を分けて食べる",fx:G2=>rgMeet(G2,"alicia",2),then:[A("happy","その箱、あなたのです。タロイモ味を選んでおきました… タロイモが好きだって覚えてたわけじゃありませんよ。偶然です")]}]}),
   ...rgJealStep(G,"アリシア",0,"near"),
   ...vlog(G)]};};
 RG_PROV.chanthaburi=(G,D)=>{const opp=REGION.oppName(G,"chanthaburi");return {
  meet:[{n:"nar",bg:"market",t:"土曜の朝、チャンタブリーの宝石市場。商人たちが通りいっぱいに宝石をのぞいている。アリシアは机の前に座り、目利きみたいに小さなルーペをつけていた"},
   A("happy","今日は皆さんに、本物の宝石の見分け方を教えます！ …本当はわからないんですけど、ルーペを持つとわかる人に見えますよね"),
   ...rgProvTip(G,"chanthaburi",[A("happy",`${opp}は、マンゴスチンの皮パンチです。ガードがマンゴスチンの皮みたいに固くて、破りにくいんです`),A("happy","皮は叩かなくていいです。足を蹴り続けて。皮がどんなに固くても、足は柔らかいままですから")],"アリシア")],
  body:[{n:"nar",bg:"river",t:"その午後、アリシアがチャンタブーン川辺の集落を案内してくれた。古い木の家が川沿いに続き、向こう岸には大きな教会がある"},
   A("happy","十五のとき、ここで練習合宿をしたんです。きれいじゃなくて、強いって言ってもらえたのは、そのときが初めてでした"),
   A("flustered","…言ってくれたのは、マンゴスチン売りのおばさんです、あはは。毎日練習を見に来て、ただで一日一袋くれました",{choice:[
    {t:"そのマンゴスチン売りのおばさんを、一緒に探しに行こうと誘う",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"nar",t:"マンゴスチンの屋台は、今も同じ場所にあった。おばさんはすぐアリシアに気づいて「重いパンチのお嬢ちゃん！」と叫んだ。アリシアは子どもみたいに駆け寄って抱きついた"}]},
    {t:"「きれいじゃなくて、強いと思うよ」",fx:G2=>rgMeet(G2,"alicia",2),then:[A("pout","…全然きれいじゃないんですか"),A("flustered","冗談です！ …ありがとうございます")]},
    {t:"Vlogの撮影を手伝う",fx:G2=>rgMeet(G2,"alicia",1),then:[A("happy","いいですよ！ここ、光がきれいです。あなたはあそこに立ってください… フレームの中に")]}]}),
   ...rgJealStep(G,"アリシア",0,"near"),
   ...vlog(G)]};};
 RG_DATE.lopburi=G=>[{n:"nar",bg:"night_central",t:"プラプラーンサームヨートの前の深夜カフェ。猿が電線の上に、ビーズみたいに並んで寝ている。アリシアは座ったときから、スマホを伏せて置いていた"},
   A("happy","今夜は配信も、撮影も、投稿もなし… 普通の人のデートがどんなものか、試してみます"),
   A("flustered","…デートじゃありません！コーヒーを飲みに来たって意味です！",{choice:[
    {t:"「普通の人は、ただ座って話すだけだよ」",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"nar",t:"二人は店が閉まるまで話した。アリシアは一度もスマホに触らなかった"}]},
    {t:"「デートでもいいよ」",fx:G2=>rgMeet(G2,"alicia",3),then:[A("flustered","…！あなたが言ったんですからね。私は言ってません。覚えておいてください")]},
    {t:"電線の上の猿を撮る",fx:G2=>rgMeet(G2,"alicia",1),then:[A("pout","私の代わりにあなたが撮るんですか… いいですけど、送ってくださいね")]}]})];
 RG_DATE.suphan=G=>[{n:"nar",bg:"fair",t:"今夜のワット・パーレーライの縁日は大混雑。観覧車がゆっくり回っている。アリシアは何も聞かずにチケットを二枚買ってきた"},
   {n:"nar",t:"ゴンドラがちょうどいちばん上で止まった。冷たい風が吹き、アリシアは手すりをぎゅっとつかんだ"},
   A("flustered","高いところが怖いんじゃありませんよ… ここで長く止まってるのが怖いだけです",{choice:[
    {t:"握手の手を差し出す",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"nar",t:"アリシアは下に着くまで手をぎゅっと握っていた。それからとても速く離して、髪を直すふりをした"}]},
    {t:"町じゅうの灯りを指さして見せる",fx:G2=>rgMeet(G2,"alicia",2),then:[A("happy","…きれい。撮らなくても覚えていられますね")]},
    {t:"ふざけてゴンドラを揺らす",fx:G2=>rgMeet(G2,"alicia",1),then:[A("angry","…！下りたらアッパーカット一発ですからね！")]}]})];
 RG_DATE.phetchaburi=G=>[{n:"nar",bg:"sea",t:"夜のチャアム海岸。海鮮の店の灯りが浜辺に並んでいる。アリシアは白いブーツを脱いで手に持ち、砂の上を裸足で歩いた"},
   A("happy","このブーツ、棚の中でいちばん高いんです。でも、履くといちばん足が痛い… 有名になるのと同じですね",{choice:[
    {t:"「じゃあ、ブーツを持つよ」",fx:G2=>rgMeet(G2,"alicia",2),then:[A("happy","…浜辺で靴を持ってもらうなんて。視聴者が見たら、チャンネルじゅう悲鳴ですよ… 誰も見てなくてよかった")]},
    {t:"自分も靴を脱いで、一緒に裸足で歩く",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"nar",t:"波が二人の足首まで上がってきた。アリシアは小さく悲鳴を上げ、それから、どの配信のときよりも大きな声で笑った"}]},
    {t:"「有名だから、強いってこともみんなに見てもらえるんだよ」",fx:G2=>rgMeet(G2,"alicia",1),then:[A("happy","…前向きな人ですね")]}]})];
 RG_DATE.chanthaburi=G=>[{n:"nar",bg:"night_central",t:"チャンタブーン川辺の古い木の家の菓子屋。アリシアは卵菓子を二袋頼み、いつになく長く黙っていた"},
   A("happy","一つ聞いてもいいですか。ジムのマネージャーとして答えるのは禁止です"),
   A("flustered","もし私が王者じゃなくて、チャンネルもなくて、見てくれる人もいなかったら… それでも、一緒に歩いてくれますか",{choice:[
    {t:"「歩くよ」",fx:G2=>rgMeet(G2,"alicia",3),then:[A("flustered","…答えるのが速すぎます。全然考えてないでしょう"),A("happy","…でも、考えなかったのがうれしいです")]},
    {t:"「絶対来るよ。でも、お菓子代は自分で払ってもらうかな」",fx:G2=>rgMeet(G2,"alicia",2),then:[A("happy","あはは、もう… いいですよ。この卵菓子は、私のおごりです")]},
    {t:"「どうしてそんなこと聞くの？」",fx:G2=>rgMeet(G2,"alicia",1),then:[A("pout","…もう聞きません")]}]})];
 RG_DATEP.alicia=[
  G=>[{n:"nar",bg:"night_central",t:"川辺の喫茶店。アリシアはパーティーに出るみたいにおしゃれをして、向かいに座っていた"},A("happy","誤解しないでくださいね。一緒に歩いてくれる人がほしかっただけです。今夜は、カメラも切ってあります…"),{n:"nar",t:"アリシアは一晩中スマホを伏せて置き、一度も手に取らなかった"}],
  G=>[{n:"nar",bg:"night_central",t:"町の真ん中の商業ビルは、まだ開いていた。アリシアはマネージャーを服屋に引っぱり込み、一着ずつ体に当てていく"},A("flustered","これですね。私の好みだからじゃありませんよ。私のジャケットと色が合うだけです")],
  G=>[{n:"nar",bg:"night_central",t:"川辺のアイスクリーム屋。アリシアが写真を二十枚撮るあいだに、アイスはどろどろに溶けた"},A("pout","笑わないでください！ …垂れる前に、食べるの手伝って")]];
}

/* ---------- v1.91.121 (Man): off-schedule fights — a champion's own trouble spills into a camp trip ----------
   2nd+ trip to her region (not the trip that first met her), first hotel night, once; before she joins the camp.
   Consecutive bouts, the player sends someone from the travelling party for each, no lingering injury; a loss or a retreat = try again on a later trip. */
if(typeof QK!=="undefined")Object.assign(QK,{
  jl1:{fst:"pressure",name:"黒い革ジャンのジンロンの手下",sprite:"rg_jinlong1",lvl:-1,tilt:{punch:1.5,power:1,iq:-2,guard:-1,comp:-1},color:"#3c6e5a",grp:"gang"},
  jl2:{fst:"inside",name:"ロン兄貴の右腕",sprite:"rg_jinlong1",lvl:-.2,tilt:{punch:1,knee:1.5,power:1,iq:-1},color:"#2f5546",grp:"gang"},
  jl3:{fst:"power",name:"ロン兄貴 ジンロンのならず者の頭",sprite:"rg_jinlong2",lvl:.6,tilt:{power:2,punch:1.5,dur:1,foot:-1},color:"#c9a227",grp:"gang"}});
const RG_SIDE={
 north:{cid:"baibua",bg:"camp_buatasao",ring:"bg_camp_buatasao.webp",title:"予定外の試合 · ブア・ターサオのスパの前",
  foes:[{qk:"jl1",t:"どこのジムだか知らねえが、こっちは電柱を蹴り折ったことがあるんだぜ"},{qk:"jl2",t:"もうへとへとか？おまえらの次のやつも、眠らせてやるよ"},{qk:"jl3",t:"最初の二人は弱かった。俺はあいつらみたいに弱くねえ"}],
  between:["次の手下が袖をまくって、ロープをまたいで上がってきた","ロン兄貴がスーツの上着を脱ぎ捨て、自分でリングに上がってきた"],
  intro:G=>[{n:"nar",t:"夕暮れ。みんながホテルに戻ったとたん、マネージャーのスマホが鳴った。バイブアからだ"},
   {n:"baibua",f:"sad",l:"casual",t:"マネージャーさん… ジンロンのならず者が、またスパの前に来たんです。ワゴン車いっぱいの人数で"},
   {n:"baibua",f:"sad",l:"casual",t:"父が、膝が痛いのに出ていこうとしてるんです。私じゃ止められません"}],
  go:"「そこで待ってて。今、みんなで行くから」",no:"「今夜はみんな疲れ切ってて。ごめんね」",
  noT:G=>[{n:"baibua",f:"sad",l:"casual",t:"…大丈夫です、わかります。ジムは、まず自分たちの選手を大事にしないと"},{n:"nar",t:"先に電話を切ったのはバイブアだった。切れる直前まで、怒鳴り声が聞こえていた"}],
  arrive:G=>[{n:"nar",bg:"camp_buatasao",t:"空がまだ赤いうちに、ジムの車がブア・ターサオの路地に入った。黒い革ジャンの男が五、六人、赤いスプレーをかけられたマッサージ店の看板を囲んでいる"},
   {n:"npc",who:"ジンロンの手下",t:"どこのジムだ、おまえら。関係ないやつは引っ込んでろ"},
   {n:"baibua",f:"angry",l:"casual",t:"うちの土地は売りません！ほしいなら、ジムの裏のリングに上がって、自分で取りに来なさい！"},
   {n:"npc",who:"ロン兄貴",t:"いいだろう。三試合だ。全部勝ったら、ひとまず引いてやる。一つでも負けたら、おまえの親父がサインするまで毎晩来るぜ"},
   {n:"coach",t:"ジムの裏の練習リングなら使える。準備のできたやつから上がれ。疲れすぎとるなら無理するな"}],
  win:G=>[{n:"nar",t:"ロン兄貴が練習リングの真ん中に倒れた。手下たちが両脇を抱え、慌ててワゴン車に押し込んだ"},
   {n:"npc",who:"ロン兄貴",img:"hialong_angry",t:"覚えてろ！ジンロンの社長が、これで済ますと思うなよ！"},
   {n:"nar",t:"リングの横に、スマホが一台落ちていた。画面はまだついている。最後のメッセージは「ジンロンの社長」から。「親父が売る気になるまで、もっと騒がせろ。報酬は一晩五千」"},
   {n:"baibua",f:"surprised",l:"casual",t:"これ… リゾートがならず者を雇った証拠です！",choice:[
    {t:"写真を撮っておこう。明日の朝、一緒に警察へ届けに行こう",fx:G2=>{rgMeet(G2,"baibua",4);G2.region.side.north.how="police";},then:[{n:"baibua",f:"flustered",l:"casual",t:"一緒に、ですか… はい。朝早くから、警察署の前で待ってますね"}]},
    {t:"地元の記者に送ろう。県じゅうに知らせるんだ",fx:G2=>{rgMeet(G2,"baibua",3);G2.region.side.north.how="news";},then:[{n:"baibua",f:"happy",l:"casual",t:"誰が騒がせてたのか、チェンマイじゅうに知ってもらう… いいですね。恥ずかしくて、もう来られなくなります"}]}]},
   {n:"nar",t:"バイブアの父が足を引きずりながら家から出てきて、ジムのみんなに一人ずつ手を合わせた"},
   {n:"baibua",f:"happy",l:"casual",t:"ありがとうございます、皆さん… シリチャイジムが、本当に助けに来てくれました"}],
  lose:G=>[{n:"npc",who:"ロン兄貴",t:"はは！ムエタイジムもこんなもんか。明日また来るぜ！"},
   {n:"baibua",f:"sad",l:"casual",t:"大丈夫です。みんな、もうけがしてます。帰って休んでください… 来てくれただけで、うれしかったです"},
   {n:"coach",t:"次に北部へ来たとき、お返ししようね"}],
  /* v1.91.126 (Man): the massage minigame, then Krerk's offer — she turns it down */
  after:(G,T,cb)=>{const ids=[...new Set(T.sideFought||[])];
   playScene([{n:"baibua",f:"sad",l:"casual",t:"みんな、あざだらけです… 先にスパへ入ってください。私が揉みますから"},
    {n:"baibua",f:"flustered",l:"casual",t:"マネージャーさんも手伝ってくださいね。筋の押さえ方を教えますから。けがした人が多くて、私の手だけじゃ足りないんです"}],()=>RG_MAS.open(ids,q=>playScene([
    {n:"baibua",f:q!=null&&q>=.6?"happy":"flustered",l:"casual",t:q!=null&&q>=.6?"マネージャーさんの手、前からやってた人みたいに正確です… 母が絶対雇いたがりますよ":"ちょっと力が強いですけど、みんな気持ちよく寝ちゃいました。合格です"},
    {n:"nar",t:"マッサージが終わらないうちに、長い黒塗りの車がスパの前に止まった。ヘッドライトが竹のすだれを通して差し込んでくる"},
    {n:"nar",show:[{id:"npc:krerk"}],t:"クルーク・ナーガが後部座席から降りてきた。濃い色のスーツには、しわ一つない"},
    {n:"npc",who:"クルーク氏",t:"夜分に失礼します。ジンロンのリゾートの件は、先月から耳にしていました"},
    {n:"npc",who:"クルーク氏",t:"バイブアさん。ナーガリーグに署名してくだされば、私が電話を一本かけます。明日から、この土地に手を出す者は誰もいなくなる。ジムも、スパも、お母さんの蓮池も、すべて安全です"},
    {n:"nar",show:[{id:"baibua",l:"casual"}],t:"バイブアは服の裾をぎゅっと握り、一瞬マネージャーを見た",choice:[
     {t:"何も言わず、バイブア自身に決めさせる",fx:G2=>rgMeet(G2,"baibua",2)},
     {t:"「うちのジムなら助けられるよ。バイブアが何かと引き換えにしなくても」",fx:G2=>rgMeet(G2,"baibua",3)}]},
    {n:"baibua",f:"happy",l:"casual",t:"ありがとうございます、クルークさん。でも、うちの家は、自分で守りたいんです… 今夜、隣に立ってくれた人たちと一緒に"},
    {n:"npc",who:"クルーク氏",t:"お答えを尊重しますよ"},
    {n:"npc",who:"クルーク氏",t:"ですが、覚えておいてください。運は、いつもいい人の味方をするとは限りません …それは、私が誰よりも知っています"},
    {n:"nar",show:[{id:"baibua",l:"casual"}],t:"黒塗りの車は、ゆっくりと路地を下がっていった。バイブアは、テールランプが見えなくなるまでじっと立っていた。手はまだ震えている"},
    {n:"baibua",f:"flustered",l:"casual",t:"もう少しで、はいって言っちゃうところでした… マネージャーさんが、ここに立っててくれなかったら"}],cb,{bg:"camp_buatasao",look:"casual"})),{bg:"camp_buatasao",look:"casual"});},
  /* the trouble ends: the evidence works, the resort backs off */
  done:(G,how)=>addMail(G,{kind:"letter",from:"バイブア",title:"ブア・ターサオからの知らせ",body:how==="news"?
   "マネージャー様\n\nチェンマイの新聞の一面に載りました。「リゾート、ならず者を雇って地元のスパに嫌がらせ」。県じゅうの人が広めてくれて、ジンロンのリゾートは謝罪して、土地を買う話も取り下げました。\n\n母が、ジムのみんなに無料のマッサージ券を送りなさいって。一生使えますよ。\n\nバイブア":
   "マネージャー様\n\n警察がジンロンの社長を取り調べに呼びました。あのスマホのメッセージがはっきりしていて、言い逃れできなかったそうです。今朝、リゾートから、土地を買う話を取り下げるって書類が来ました。\n\nマネージャーさんが、私と警察署の前で待ってくれた日、父が車の窓から見てたんです… 父は一日中、にこにこしてました。\n\nバイブア"})}};
/* v1.91.126 (Man): Baibua's minigame — traditional Thai massage at the Bua Tha Sao spa after the Jin Long fight.
   A ring closes on each pressure point along the sen lines; tap as it meets the point. Three grades: ตรงเส้น / ใกล้เส้น / พลาด. */
const RG_MAS={st:null,N:6,
  css(){if(document.getElementById("rgmas-css"))return;const s=document.createElement("style");s.id="rgmas-css";s.textContent=`
#rgmas{background:linear-gradient(rgba(10,6,22,.72),rgba(10,6,22,.88)),url(a/bg_camp_buatasao.webp) center/cover}#rgmas .mbox{gap:8px}#rgmas .mspa{position:relative;width:100%;aspect-ratio:3/4;max-height:58vh;margin:0 auto;background:linear-gradient(#3a2a22,#2a1d18);border:3px solid #6b4a32;image-rendering:pixelated;overflow:hidden}
#rgmas .mback{position:absolute;left:22%;right:22%;top:8%;bottom:6%;background:#d9a77c;border-radius:42% 42% 18% 18%/22% 22% 10% 10%;box-shadow:inset -8px 0 0 #c48e63,inset 8px 0 0 #e6b88f}
#rgmas .msen{position:absolute;top:14%;bottom:10%;width:2px;background:repeating-linear-gradient(#9a5b38 0 6px,transparent 6px 12px);opacity:.7}
#rgmas .mpt{position:absolute;width:44px;height:44px;margin:-22px 0 0 -22px;border:0;padding:0;background:none;touch-action:manipulation}
#rgmas .mpt i{position:absolute;left:14px;top:14px;width:16px;height:16px;background:#7a2f1c;border:2px solid #f6d7a8}
#rgmas .mpt b{position:absolute;left:50%;top:50%;width:44px;height:44px;margin:-22px 0 0 -22px;border:3px solid #ffe08a;transform-origin:center}
#rgmas .mpt.p i{background:#ffd34d}#rgmas .mpt.g i{background:#9bd36a}#rgmas .mpt.m i{background:#555}
#rgmas .mpt.p b,#rgmas .mpt.g b,#rgmas .mpt.m b{display:none}
#rgmas .mpop{position:absolute;transform:translate(-50%,-140%);font-weight:700;text-shadow:0 2px 0 #000;pointer-events:none;white-space:nowrap}
#rgmas .mtip{min-height:2.6em;text-align:center}#rgmas .mhead{display:flex;align-items:center;gap:8px}#rgmas .mhead img{width:40px;height:40px;image-rendering:pixelated}`;document.head.appendChild(s);},
  el(){return document.getElementById("rgmas");},
  open(ids,done){const L=ids.filter(id=>G.F[id]);if(!L.length){done&&done(null);return;}this.css();
    let el=this.el();if(!el){el=document.createElement("div");el.id="rgmas";el.className="mgame";document.body.appendChild(el);}
    this.st={ids:L,i:0,hit:{p:0,g:0,m:0},per:[],done,phase:"intro"};this.draw();},
  tips:["呼吸に合わせて押すんですよ。息を吐くときに、ゆっくり押し込んで","この筋は、腰から上へ。ゆっくりで、急がなくていいですよ","筋の上を押して、そのまま三つ数えて。母に教わったやり方です"],
  draw(){const S=this.st,el=this.el();if(!S||!el)return;const f=G.F[S.ids[S.i]];
    if(S.phase==="intro"){el.innerHTML=`<div class="mbox px"><h2>昔ながらのマッサージ · ブア・ターサオのスパ</h2>
      <div class="mhead"><img src="${faceSrc("baibua","happy")}" alt=""><span>${S.i===0?"輪が筋の上の点に向かって縮んでいきます。ぴったり重なったら押してくださいね":esc(this.tips[S.i%this.tips.length])}</span></div>
      <p class="center">${S.i+1}/${S.ids.length} · <b>${esc(f.name)}</b> · 疲労 ${Math.round(f.fatigue||0)}</p>
      <div class="mfoot roadbtns"><button class="btn primary" data-ms="go">マッサージ開始 ▸</button></div></div>`;
      el.onclick=e=>{const b=e.target.closest("[data-ms]");if(b&&b.dataset.ms==="go")this.start();else if(b&&b.dataset.ms==="end")this.close();};return;}
    if(S.phase==="play"){el.innerHTML=`<div class="mbox px"><div class="mhead"><img src="${faceSrc(f.id,"happy")}" alt=""><b>${esc(f.name)}</b><span style="margin-left:auto">点 <b id="msn">1</b>/${this.N}</span></div>
      <div class="mspa" id="msspa"><div class="mback"></div><div class="msen" style="left:40%"></div><div class="msen" style="left:60%"></div></div>
      <p class="mtip meta" id="mstip">${esc(this.tips[S.i%this.tips.length])}</p></div>`;return;}
    if(S.phase==="end"){const R=S.res;el.innerHTML=`<div class="mbox px"><h2>${R.q>=.8?"力加減、ぴったりです！":R.q>=.5?"いいですよ。あと少し":"大丈夫です。ゆっくり覚えましょう"}</h2>
      <div class="mhead"><img src="${faceSrc("baibua",R.q>=.5?"happy":"flustered")}" alt=""><span>ぴったり ${S.hit.p} · 惜しい ${S.hit.g} · ミス ${S.hit.m}</span></div>
      <p class="center">${R.lines.join("<br>")}</p><div class="mfoot roadbtns"><button class="btn primary" data-ms="end">完了 ▸</button></div></div>`;}},
  start(){const S=this.st;S.phase="play";S.k=0;S.got={p:0,g:0,m:0};this.draw();const spa=document.getElementById("msspa");
    const P=[];for(let k=0;k<this.N;k++)P.push({x:k%2?60:40,y:24+k*11+(Math.random()*4-2)});S.pts=P;
    const DUR=1150-S.i*120;let k=0;const spawn=()=>{if(this.st!==S||S.phase!=="play")return;if(k>=this.N)return;this.point(spa,P[k],DUR,k);k++;if(k<this.N)S.to=setTimeout(spawn,DUR*.62);};spawn();},
  point(spa,p,DUR,k){const S=this.st,b=document.createElement("button");b.className="mpt";b.style.left=p.x+"%";b.style.top=p.y+"%";b.innerHTML="<i></i><b></b>";spa.appendChild(b);
    const t0=performance.now(),ring=b.querySelector("b");let done=false;
    const grade=(g)=>{if(done)return;done=true;b.classList.add(g);S.got[g]++;S.hit[g]++;const t=document.createElement("span");t.className="mpop";t.style.left=p.x+"%";t.style.top=p.y+"%";
      t.textContent=g==="p"?"ぴったり！":g==="g"?"惜しい":"はずれ";t.style.color=g==="p"?"#ffd34d":g==="g"?"#9bd36a":"#bbb";spa.appendChild(t);setTimeout(()=>t.remove(),600);
      AU.sfx&&AU.sfx(g==="m"?"miss":"ui");const n=document.getElementById("msn");if(n)n.textContent=Math.min(this.N,S.k+2);S.k++;if(S.k>=this.N)setTimeout(()=>this.patientDone(),550);};
    b.addEventListener("pointerdown",e=>{e.preventDefault();const d=Math.abs(performance.now()-t0-DUR);grade(d<110?"p":d<260?"g":"m");});
    const tick=()=>{if(done||this.st!==S)return;const u=(performance.now()-t0)/DUR;ring.style.transform=`scale(${Math.max(.36,2.4-2.04*u).toFixed(3)})`;if(u>1+260/DUR){grade("m");return;}requestAnimationFrame(tick);};tick();},
  patientDone(){const S=this.st;if(!S||S.phase!=="play")return;const q=(S.got.p+.6*S.got.g)/this.N;S.per.push({id:S.ids[S.i],q});S.i++;
    if(S.i<S.ids.length){S.phase="intro";this.draw();return;}this.finish();},
  finish(){const S=this.st,tot=S.per.length*this.N,q=(S.hit.p+.6*S.hit.g)/tot,lines=[];
    for(const P of S.per){const f=G.F[P.id];if(!f)continue;const fa=Math.round(8+16*P.q),mo=Math.round(2+4*P.q);f.fatigue=Math.max(0,(f.fatigue||0)-fa);f.morale=Math.min(100,(f.morale||0)+mo);lines.push(`${esc(f.name)} 疲労 −${fa} · 士気 +${mo}`);}
    const bd=2+Math.round(3*q);rgMeet(G,"baibua",bd);G.region.masBest=Math.max(G.region.masBest||0,q);save();S.res={q,lines};S.phase="end";this.draw();AU.sfx&&AU.sfx(q>=.8?"level":"ui");},
  close(){const S=this.st,el=this.el();this.st=null;if(el)el.remove();if(S){clearTimeout(S.to);S.done&&S.done(S.res?S.res.q:null);}}};
/* v1.91.128 (Man): Tabtim's minigame — light her father's bang fai. Lock the angle while the rocket sways, then the fuse power while it pulses;
   three rockets, the best one counts against Petch's mark from last year. */
const RG_RKT={st:null,MARK:240,mk(){return this.st&&this.st.mark||this.MARK;},
  css(){if(document.getElementById("rgrkt-css"))return;const s=document.createElement("style");s.id="rgrkt-css";s.textContent=`
#rgrkt{background:linear-gradient(rgba(10,6,22,.6),rgba(10,6,22,.85)),url(a/bg_night_isan.webp) center/cover}#rgrkt .mbox{gap:8px}
#rgrkt .rsky{position:relative;width:100%;height:46vh;max-height:380px;overflow:hidden;border:3px solid #6b4a32;background:linear-gradient(#141030,#3b2c63 70%,#6b4a32 70%,#4a3322)}
#rgrkt .rpad{position:absolute;left:50%;bottom:8%;width:6px;height:60px;margin-left:-3px;transform-origin:50% 100%}
#rgrkt .rpad i{position:absolute;left:-5px;bottom:0;width:16px;height:54px;background:repeating-linear-gradient(#c9a25c 0 8px,#9c7a3c 8px 10px);border:2px solid #3a2a12}
#rgrkt .rpad i:before{content:"";position:absolute;left:-2px;top:-12px;border:8px solid transparent;border-bottom:12px solid #c0392b}
#rgrkt .rgauge{position:absolute;left:50%;bottom:8%;width:200px;height:100px;margin-left:-100px;border:2px dashed rgba(255,224,138,.35);border-bottom:0;border-radius:100px 100px 0 0;pointer-events:none}
#rgrkt .rbar{height:18px;background:#2a1d18;border:2px solid #6b4a32;position:relative}#rgrkt .rbar b{position:absolute;left:0;top:0;bottom:0;background:#e86a2a}
#rgrkt .rbar u{position:absolute;top:-2px;bottom:-2px;left:78%;width:14%;border:2px solid #ffe08a;text-decoration:none}
#rgrkt .rfly{position:absolute;left:50%;bottom:8%;width:16px;height:54px;margin-left:-8px;background:repeating-linear-gradient(#c9a25c 0 8px,#9c7a3c 8px 10px);transition:transform 1.6s cubic-bezier(.2,.7,.3,1)}
#rgrkt .rfly:after{content:"";position:absolute;left:4px;top:54px;width:8px;height:40px;background:linear-gradient(#ffd34d,rgba(255,120,40,.2))}
#rgrkt .rmark{position:absolute;left:0;right:0;border-top:2px dashed #9bd36a;font-size:12px;color:#9bd36a;text-align:right;padding-right:4px}
#rgrkt .rhud{display:flex;justify-content:space-between}#rgrkt .rbig{width:100%;padding:14px;font-size:18px}`;document.head.appendChild(s);},
  el(){return document.getElementById("rgrkt");},
  open(done,opt){this.css();let el=this.el();if(!el){el=document.createElement("div");el.id="rgrkt";el.className="mgame";document.body.appendChild(el);}
    this.st={n:0,best:0,shots:[],done,phase:"intro",title:opt&&opt.title,who:opt&&opt.who,mark:opt&&opt.mark};this.draw();
    el.onclick=e=>{const b=e.target.closest("[data-rk]");if(!b)return;const a=b.dataset.rk;if(a==="go")this.aim();else if(a==="lock")this.lock();else if(a==="next")this.next();else if(a==="end")this.close();};},
  frame(inner){return `<div class="mbox px"><h2>${this.st.title||"父のロケットに点火"}</h2><div class="rhud"><span><b>${Math.min(3,this.st.n+1)}</b>/3本目</span><span>最高 <b>${this.st.best}</b> m</span><span>${this.st.who||"ペット兄ちゃん"} ${this.mk()} m</span></div>${inner}</div>`;},
  sky(extra){const h=this.mk()/340*100;return `<div class="rsky" id="rksky"><div class="rmark" style="bottom:${(8+h*.86).toFixed(1)}%">${this.st.who||"ペット兄ちゃん"} ${this.mk()} m</div>${extra||""}</div>`;},
  draw(){const S=this.st,el=this.el();if(!S||!el)return;
    if(S.phase==="intro"){el.innerHTML=this.frame(`<div class="mhead" style="display:flex;gap:8px;align-items:center"><img src="${faceSrc("tabtim","happy")}" alt="" style="width:40px;height:40px;image-rendering:pixelated"><span>ロケットが揺れるから、いちばんまっすぐになったときに押してね。それから、火薬の力が金色の枠に入ったら、もう一回！</span></div>${this.sky(`<div class="rgauge"></div><div class="rpad"><i></i></div>`)}<button class="btn primary rbig" data-rk="go">はじめる ▸</button>`);return;}
    if(S.phase==="aim"||S.phase==="pow"){el.innerHTML=this.frame(`${this.sky(`<div class="rgauge"></div><div class="rpad" id="rkpad"><i></i></div>`)}
      <div class="rbar" id="rkbar"><u></u><b id="rkpow" style="width:0"></b></div><button class="btn primary rbig" data-rk="lock">${S.phase==="aim"?"角度を決める！":"点火！"}</button>`);return;}
    if(S.phase==="fly"){const sh=S.shots[S.shots.length-1];el.innerHTML=this.frame(`${this.sky(`<div class="rfly" id="rkfly" style="transform:rotate(${sh.ang.toFixed(1)}deg)"></div>`)}
      <p class="center"><b>${sh.boom?"火薬の詰めすぎ。ロケットが途中で破裂した！":`${sh.h} m走`}</b> · ${esc(sh.line)}</p><button class="btn primary rbig" data-rk="next">${S.n>=3?"結果を見る ▸":"次のロケット ▸"}</button>`);
      requestAnimationFrame(()=>requestAnimationFrame(()=>{const f=document.getElementById("rkfly");if(f){const up=sh.boom?35:Math.min(96,sh.h/340*86);const dx=Math.tan(sh.ang*Math.PI/180)*up*3;f.style.transform=`translate(${dx.toFixed(0)}px,-${(up*3.4).toFixed(0)}px) rotate(${sh.ang.toFixed(1)}deg)`;}}));return;}
    if(S.phase==="end"){const ok=S.best>=this.mk();el.innerHTML=this.frame(`<h3 class="center">${ok?(this.st.who?"目標達成！":"ペット兄ちゃんより高い！"):(this.st.who?"目標には届かず":"ペット兄ちゃんには届かず")}</h3><p class="center">${S.shots.map((s,i)=>`ロケット ${i+1}: ${s.boom?"破裂":s.h+" m"}`).join(" · ")}</p><button class="btn primary rbig" data-rk="end">お祭りに戻る ▸</button>`);}},
  aim(){const S=this.st;S.phase="aim";this.draw();const t0=performance.now(),sp=1.6+S.n*.35;
    const tk=()=>{if(this.st!==S||S.phase!=="aim")return;S.ang=Math.sin((performance.now()-t0)/1000*sp*Math.PI)*38;const p=document.getElementById("rkpad");if(p)p.style.transform=`rotate(${S.ang.toFixed(1)}deg)`;requestAnimationFrame(tk);};tk();},
  lock(){const S=this.st;if(S.phase==="aim"){S.lockAng=S.ang;S.phase="pow";const pad=document.getElementById("rkpad");const btn=document.querySelector("#rgrkt [data-rk=lock]");if(btn)btn.textContent="点火！";
      const t0=performance.now(),sp=1.1+S.n*.25;const tk=()=>{if(this.st!==S||S.phase!=="pow")return;S.pow=(1-Math.cos((performance.now()-t0)/1000*sp*Math.PI))/2*100;const b=document.getElementById("rkpow");if(b)b.style.width=S.pow.toFixed(1)+"%";requestAnimationFrame(tk);};tk();return;}
    if(S.phase==="pow"){const a=Math.abs(S.lockAng),p=S.pow,boom=p>95;const pf=p<78?p/78*.8:p<=92?1:1-(p-92)/20;
      const h=boom?0:Math.round(330*Math.cos(a*Math.PI/180)**6*pf);
      const line=boom?"風が黒い煙を広場じゅうに運び、見物人は大笑いした":h>=this.mk()?"祭りの人たちみんなが、首が痛くなるほど見上げた":h>=180?"きれいに上がった。でも、空のてっぺんには届かない":a>20?"田んぼのほうへ傾いた。村の人たちが大慌てで逃げる":"少し上がっただけで力尽きた";
      S.shots.push({ang:S.lockAng,pow:p,h,boom,line});S.best=Math.max(S.best,h);S.n++;S.phase="fly";AU.sfx&&AU.sfx(boom?"miss":h>=this.mk()?"level":"ui");this.draw();}},
  next(){const S=this.st;if(S.n>=3){S.phase="end";this.draw();return;}this.aim();},
  close(){const S=this.st,el=this.el();this.st=null;if(el)el.remove();if(S&&S.done)S.done(S.best);}};
if(typeof QK!=="undefined")Object.assign(QK,{
  wn1:{fst:"pressure",name:"お祭りのタンクトップ男",sprite:"rg_chaytrae1",lvl:-1.1,tilt:{punch:1.5,power:1,iq:-2,guard:-1.5},color:"#c8283c",grp:"gang"},
  wn2:{fst:"power",name:"焼酎パンチのトーン",sprite:"rg_chaytrae1",lvl:-.3,tilt:{power:2,punch:1,dur:1,speed:-1,iq:-1},color:"#8a1f2a",grp:"gang"},
  wn3:{fst:"inside",name:"スアダーン お寺のリングの三期王者",sprite:"rg_chaytrae2",lvl:.5,tilt:{punch:1.5,knee:1.5,power:1,iq:-.5},color:"#5a1420",grp:"gang"}});
RG_SIDE.isan={cid:"tabtim",bg:"fair",ring:"bg_fair_fest.webp",title:"予定外の試合 · お祭りのリング",
  foes:[{qk:"wn1",t:"女がお寺のリングに上がるのか？優しく打ってやるよ、お嬢ちゃん"},{qk:"wn2",t:"さっきのは足が滑っただけだ。こいつは滑らねえぞ"},{qk:"wn3",t:"三期のあいだ、俺の前で最後まで立ってた女は一人もいねえ"}],
  between:["スアダーンの子分が草履を脱ぎ捨て、ロープをくぐって上がってきた","スアダーンが酒のコップを投げ捨て、自分でリングに上がった。お祭りの見物人が全員立ち上がる"],
  intro:(G,D)=>[{n:"nar",t:"日が暮れた頃、マネージャーのスマホにタプティムからメッセージが来た。お祭りの真ん中のリングの写真で、柱に色とりどりの電球が巻いてある"},
   {n:"tabtim",f:"happy",l:"casual",t:`マネージャーさん！今夜の${D.name}のお祭りで、うちの兄ちゃんたちが見せ試合に呼ばれてるんだ。遊びにおいでよ。焼きつくね団子、あたしがおごる！`}],
  go:"「行くよ。みんなも連れていくね」",no:"「今夜は休ませて」",
  noT:G=>[{n:"tabtim",f:"pout",l:"casual",t:"そっか… 平気平気、また今度ね。つくね団子、一本取っとくから"}],
  arrive:G=>[{n:"nar",bg:"fair",t:"お祭りは肩がぶつかるほどの大混雑。向こうの舞台からモーラムシンが聞こえる。リングの横で、大柄な男二人が人だかりに囲まれ、写真を頼まれていた"},
   {n:"tabtim",f:"happy",l:"casual",t:"あれがペット兄ちゃんとニン兄ちゃん。あたしの兄ちゃんたちだよ。あたしより有名なの、あはは"},
   {n:"npc",who:"ペット兄ちゃん",t:"…来たか、タプティム。話してたチェンマイのジムってのは、これだな"},
   {n:"npc",who:"ニン兄ちゃん",t:"女のジムを連れてお祭り見物か？このリングは本物の試合をするところだぞ、タプティム。写真を撮ってもらうために、きれいに蹴るところじゃない"},
   {n:"nar",t:"ニン兄ちゃんは、赤いネオンの線が入った黒いジャケットを着ていた。袖には細かい鱗の模様が続いている"},
   {n:"nar",t:"誰かが言い返す前に、タンクトップの男が五、六人、割り込んできた。先頭は、焼酎のコップを持った顔にしみのある男だ"},
   {n:"npc",who:"スアダーン",t:"おおっ、イサーンの一の紅玉のタプティムが、女のジムを車いっぱい連れてきたぞ。女のムエタイなんて見世物だろ。なあ、ニン兄貴"},
   {n:"npc",who:"ニン兄ちゃん",img:"nil_smirk",t:"おまえが言ったんだ。俺は言ってない"},
   {n:"tabtim",f:"angry",l:"casual",t:"…ニン兄ちゃん、一緒になって笑ってるの？"},
   {n:"npc",who:"お祭りのリングアナウンサー",img:"caster_shout",t:"ご来場の皆さん！番外の特別試合だ！チェンマイから来た女子ジムが、お祭りの男たちに三連戦を挑むぞ！応援してやってくれ！"},
   {n:"coach",t:"誰の名前も賭けんでいい。上がって、見せてやれば十分だ。準備のできたやつから上がれ"}],
  win:G=>[{n:"nar",t:"スアダーンがお寺のリングの真ん中で、仰向けに倒れた。モーラムをかき消すほどの大歓声が上がる。子分たちは頭をピックアップに担ぎ込み、全員で逃げていった"},
   {n:"tabtim",f:"happy",l:"casual",t:"見た！？女のムエタイが見世物だって！？あはは …マネージャーさん、ほんとにありがとね"},
   {n:"npc",who:"ニン兄ちゃん",t:"お祭りの酔っぱらいに勝ったくらいで、強いつもりか"},
   {n:"npc",who:"ニン兄ちゃん",img:"nil_smirk",t:"俺はもうナーガリーグと契約した、タプティム。来年は国際大会のリングに上がる。おまえはどうせ、こうやってお祭りで蹴ってるんだろうがな"},
   {n:"tabtim",f:"sad",l:"casual",t:"…ナーガリーグ。いつ契約したの。父ちゃんは知ってるの"},
   {n:"npc",who:"ニン兄ちゃん",t:"知ってる。喜んでるよ。息子が海外に行くんだからな"},
   {n:"nar",t:"ニン兄ちゃんは人混みの中へ消えていった。タプティムはじっと立っていた。お祭りの色とりどりの灯りが、その目に映っている"}],
  lose:G=>[{n:"npc",who:"スアダーン",t:"ほらな。女のムエタイなんて、見世物だ！"},{n:"npc",who:"ニン兄ちゃん",img:"nil_smirk",t:"言っただろ"},
   {n:"tabtim",f:"sad",l:"casual",t:"平気だよ… みんなけがしちゃったね。こんな目にあわせて、ごめんね"},{n:"coach",t:"次にイサーンへ来たときも、このリングはここにあるよ"}],
  after:(G,T,cb)=>playScene([
    {n:"nar",t:"お祭りが静まり始めた頃、ペット兄ちゃんがタプティムの前で足を止めた。手には竹のロケット。ナーガの絵が手描きしてある"},
    {n:"npc",who:"ペット兄ちゃん",t:"父ちゃんのロケットだ。今年は腰が悪くて、自分じゃ上げられない。預かってきた"},
    {n:"npc",who:"ペット兄ちゃん",t:"毎年、俺が代わりに上げてる。今年は… タプティム、おまえが父ちゃんの代わりに上げろ"},
    {n:"tabtim",f:"surprised",l:"casual",t:"あたしが？… ペット兄ちゃんが、あたしに上げさせてくれる…"},
    {n:"tabtim",f:"flustered",l:"casual",t:"マネージャーさん、狙うの手伝って。手が震えちゃって"}],
   ()=>RG_RKT.open(best=>{const ok=best>=RG_RKT.MARK,S=G.region.side.isan;S.rkt=best;rgMeet(G,"tabtim",ok?4:2);save();
    playScene([
     {n:"nar",t:ok?`父のロケットは空へ飛び出した。${best}メートル。その夜のどのロケットよりも高い。お寺の広場じゅうから歓声が上がった`:`父のロケットは${best}メートル上がった。ペット兄ちゃんには届かない。それでも、広場じゅうが拍手してくれた`},
     {n:"npc",who:"ペット兄ちゃん",t:ok?"俺が上げた、どの年よりも高い …おまえの蹴りも同じだ。一晩中見てたよ":"落ちたら、来年また上げればいい。ムエタイも同じだ …今夜のおまえの蹴り、見てたぞ"},
     {n:"npc",who:"ペット兄ちゃん",img:"phet_smile",t:"父ちゃんはまだ認めないだろうな。頑固だから。でも、今夜見たことは、俺から話しておく"},
     {n:"tabtim",f:"sad",l:"casual",t:"…ペット兄ちゃん"},
     {n:"nar",t:"ペット兄ちゃんは大きな手で、タプティムの頭を一回くしゃっとなでた。きっと、彼女が小さかった頃以来だ。それから、父のいるピックアップへ戻っていった"},
     {n:"tabtim",f:"flustered",l:"casual",t:"あはは、泣いてないよ。ロケットの煙が目に入っただけ",choice:[
      {t:"黙ってハンカチを差し出す",fx:G2=>rgMeet(G2,"tabtim",3),then:[{n:"tabtim",f:"flustered",l:"casual",t:"…ほんとに煙だからね。ちょっとだけ貸して"}]},
      {t:"「ニン兄ちゃんにも、いつか見えるよ」",fx:G2=>rgMeet(G2,"tabtim",2),then:[{n:"tabtim",f:"sad",l:"casual",t:"ニン兄ちゃん、遠くに行っちゃった。ナーガまで… でも、いつかリングで会ったら、目の前で蹴りを見せてやるんだ"}]}]}],cb,{bg:"fair",look:"casual"});}),{bg:"fair",look:"casual"}),
  done:(G)=>addMail(G,{kind:"letter",from:"タプティム",title:"タプティムの家からの知らせ",body:
   "マネージャーさん\n\nペット兄ちゃんがロケットの動画を家族のLINEに送ってくれて、弟妹みんなハート連打だったよ。\n\nそしたら、父ちゃんから二年ぶりに電話が来たんだ。聞かれたのは一言だけ。「おまえとロケットを狙ってた人は、誰だ」\n\nシリチャイジムのマネージャーさんだよって言ったら、すごく長く黙ってから「礼を言っといてくれ」って。\n\nニン兄ちゃんは、まだ返事くれない。また送ってみるね。\n\nタプティム"})};
/* v1.91.129 (Man): Chaba's minigame — lead the gang's speedboat into the reef. Steer left/right through the rocks;
   tap "กางใบ" while a gust passes to pull away. Keep the gap above zero for 30 seconds. */
const RG_SAIL={st:null,T:30,tt(){return this.st&&this.st.storm?36:this.T;},
  css(){if(document.getElementById("rgsail-css"))return;const s=document.createElement("style");s.id="rgsail-css";s.textContent=`
#rgsail{background:linear-gradient(rgba(10,6,22,.6),rgba(10,6,22,.85)),url(a/bg_night_south.webp) center/cover}#rgsail .mbox{gap:8px}
#rgsail canvas{width:100%;max-height:52vh;aspect-ratio:3/4;display:block;margin:0 auto;border:3px solid #2f5f7a;image-rendering:pixelated;background:#0d3550}
#rgsail .shud{display:flex;justify-content:space-between;align-items:center;gap:8px}#rgsail .sgap{flex:1;height:14px;background:#2a1d18;border:2px solid #6b4a32;position:relative}#rgsail .sgap b{position:absolute;left:0;top:0;bottom:0;background:#4ec3e0}
#rgsail .sbtn{display:grid;grid-template-columns:1fr 1.2fr 1fr;gap:6px}#rgsail .sbtn button{padding:14px 4px;font-size:16px}#rgsail .sbtn .gust{background:#e8b23a;color:#1a1208}`;document.head.appendChild(s);},
  el(){return document.getElementById("rgsail");},
  open(done,opt){this.css();let el=this.el();if(!el){el=document.createElement("div");el.id="rgsail";el.className="mgame";document.body.appendChild(el);}
    this.st={phase:"intro",done,storm:!!(opt&&opt.storm)};el.classList.toggle("storm",!!(opt&&opt.storm));this.draw();
    el.onclick=e=>{const b=e.target.closest("[data-sl]");if(!b)return;const a=b.dataset.sl;if(a==="go")this.start();else if(a==="end")this.close();else if(a==="sail")this.sail();};
    if(!this.keyH){this.keyH=e=>{const S=this.st;if(!S||S.phase!=="play")return;const k=e.key.toLowerCase();if(k==="arrowleft"||k==="a")S.dir=-1;else if(k==="arrowright"||k==="d")S.dir=1;else if(k===" "){e.preventDefault();this.sail();}};
      this.keyU=e=>{const S=this.st;if(S&&(e.key==="ArrowLeft"||e.key==="ArrowRight"||e.key==="a"||e.key==="d"))S.dir=0;};document.addEventListener("keydown",this.keyH);document.addEventListener("keyup",this.keyU);}},
  draw(){const S=this.st,el=this.el();if(!S||!el)return;
    if(S.phase==="intro"){el.innerHTML=`<div class="mbox px"><h2>${S.storm?"ラーワイの嵐を越えて":"ヨットでギャングの船を誘い出す"}</h2><div style="display:flex;gap:8px;align-items:center"><img src="${faceSrc("chaba","happy")}" alt="" style="width:40px;height:40px;image-rendering:pixelated"><span>${S.storm?"…雨が強い。岩も、いつもより多い。兄さんが無線で道を言う。深い水路を通って、スピードボートを外へ誘い出して":"…左右を押して、岩をよける。風が来たら「帆を張る」を押す。いい？うちの舟は軽いから、岩場に入れる。あっちは重い。入れない"}</span></div>
      <p class="center meta">距離を保って${this.tt()}秒逃げ切る</p><div class="mfoot roadbtns"><button class="btn primary" data-sl="go">出航 ▸</button></div></div>`;return;}
    if(S.phase==="play"){el.innerHTML=`<div class="mbox px"><div class="shud"><span>距離</span><div class="sgap"><b id="slgap"></b></div><span><b id="slt">${this.tt()}</b> 秒</span></div>
      <canvas id="slcv" width="240" height="320"></canvas><div class="sbtn"><button class="btn" id="slL">◀ 左</button><button class="btn gust" data-sl="sail">帆を張る</button><button class="btn" id="slR">右 ▶</button></div></div>`;
      const hold=(id,d)=>{const b=document.getElementById(id);const on=e=>{e.preventDefault();S.dir=d;},off=()=>{if(S.dir===d)S.dir=0;};b.addEventListener("pointerdown",on);b.addEventListener("pointerup",off);b.addEventListener("pointerleave",off);b.addEventListener("pointercancel",off);};
      hold("slL",-1);hold("slR",1);return;}
    if(S.phase==="end"){el.innerHTML=`<div class="mbox px"><h2>${S.win?(S.storm?"スピードボートを誘い出した！":"ギャングの船が岩場にぶつかった！"):(S.storm?"嵐が強すぎる…":"ギャングの船に追いつかれた…")}</h2><p class="center">${S.win?"ギャングのスピードボートは岩場に突っ込み、スクリューが壊れた。チャバーのヨットは、らくらくと通り抜けていく":"岩場に着く前に、ギャングの船がすぐそばまで迫った。でもちょうどそのとき、水上警察の灯りが湾の端に現れた"}</p>
      <p class="center meta">岩に衝突 ${S.hits}回 · 風をつかんだ ${S.gusts}回</p><div class="mfoot roadbtns"><button class="btn primary" data-sl="end">次へ ▸</button></div></div>`;}},
  start(){const S=this.st;Object.assign(S,{phase:"play",x:120,dir:0,gap:60,t0:performance.now(),last:performance.now(),rocks:[],gust:null,nextRock:0,nextGust:2.5,hits:0,gusts:0,boost:0,scroll:0});this.draw();
    const loop=now=>{if(this.st!==S||S.phase!=="play")return;const dt=Math.min(.05,(now-S.last)/1000);S.last=now;this.step(dt,(now-S.t0)/1000);this.paint();requestAnimationFrame(loop);};requestAnimationFrame(loop);},
  step(dt,t){const S=this.st,sp=110+t*3+(S.boost>0?60:0);S.scroll+=sp*dt;S.x=Math.max(22,Math.min(218,S.x+S.dir*150*dt));S.boost=Math.max(0,S.boost-dt);
    if(t>=S.nextRock){S.rocks.push({x:20+Math.random()*200,y:-20,r:10+Math.random()*10});S.nextRock=t+Math.max(.32,.8-t*.015)*(S.storm?.78:1);}
    if(t>=S.nextGust&&!S.gust){S.gust={y:-30,used:false};S.nextGust=t+3+Math.random()*2;}
    for(const r of S.rocks){r.y+=sp*dt;if(!r.hit&&Math.abs(r.y-262)<r.r+10&&Math.abs(r.x-S.x)<r.r+9){r.hit=1;S.hits++;S.gap-=14;AU.sfx&&AU.sfx("miss");}}
    S.rocks=S.rocks.filter(r=>r.y<360);if(S.gust){S.gust.y+=sp*dt;if(S.gust.y>360)S.gust=null;}
    S.gap+=(S.boost>0?4:-1.2)*dt*3;S.gap=Math.min(100,S.gap);
    const g=document.getElementById("slgap");if(g)g.style.width=Math.max(0,S.gap)+"%";const tt=document.getElementById("slt");if(tt)tt.textContent=Math.max(0,Math.ceil(this.tt()-t));
    if(S.gap<=0||t>=this.tt())this.finish(S.gap>0);},
  sail(){const S=this.st;if(!S||S.phase!=="play"||!S.gust||S.gust.used)return;if(Math.abs(S.gust.y-262)<70){S.gust.used=true;S.boost=2.2;S.gusts++;S.gap=Math.min(100,S.gap+10);AU.sfx&&AU.sfx("level");}},
  paint(){const S=this.st,c=document.getElementById("slcv");if(!c)return;const x=c.getContext("2d");x.fillStyle="#0d3550";x.fillRect(0,0,240,320);
    x.fillStyle="#1d5778";for(let i=0;i<14;i++){const yy=((i*40+S.scroll*.9)%360)-20;x.fillRect((i*53)%220,yy,20,3);}
    if(S.gust&&!S.gust.used){x.fillStyle="rgba(232,178,58,.35)";x.fillRect(0,S.gust.y-14,240,28);x.fillStyle="#ffe08a";x.font="bold 12px sans-serif";x.fillText("風が来た！",96,S.gust.y+4);}
    for(const r of S.rocks){x.fillStyle=r.hit?"#5a5a5a":"#7a6a5a";x.fillRect(r.x-r.r,r.y-r.r*.7,r.r*2,r.r*1.4);x.fillStyle="#cfe9f2";x.fillRect(r.x-r.r,r.y+r.r*.6,r.r*2,2);}
    x.fillStyle="#f2efe6";x.fillRect(S.x-5,240,10,30);x.fillStyle=S.boost>0?"#ffe08a":"#e8e2d0";x.beginPath();x.moveTo(S.x,214);x.lineTo(S.x+16,252);x.lineTo(S.x,252);x.fill();x.fillStyle="#c0392b";x.fillRect(S.x-7,268,14,4);
    const py=274+Math.max(0,S.gap)*1.1;if(py<320){x.fillStyle="#222";x.fillRect(S.x-12,py,24,26);x.fillStyle="#e33";x.fillRect(S.x-12,py,24,4);x.fillStyle="#cfe9f2";x.fillRect(S.x-14,py+26,28,3);}},
  finish(win){const S=this.st;if(S.phase!=="play")return;S.phase="end";S.win=win;AU.sfx&&AU.sfx(win?"level":"ui");this.draw();},
  close(){const S=this.st,el=this.el();this.st=null;if(el)el.remove();if(S&&S.done)S.done(!!S.win);}};
if(typeof QK!=="undefined")Object.assign(QK,{
  ru1:{fst:"pressure",name:"ホワイトベアの用心棒",sprite:"rg_russian1",lvl:-.9,tilt:{punch:1.5,power:1.5,iq:-2,foot:-1},color:"#4a6fa5",grp:"gang"},
  ru2:{fst:"inside",name:"ディーマ ホワイトベアの右腕",sprite:"rg_russian1",lvl:-.1,tilt:{clinch:1.5,power:1.5,dur:1,speed:-1},color:"#33507a",grp:"gang"},
  ru3:{fst:"power",name:"ボリス ホワイトベアのオーナー",sprite:"rg_russian2",lvl:.7,tilt:{power:2.5,punch:1.5,dur:1.5,foot:-1.5},color:"#d8d8e0",grp:"gang"}});
RG_SIDE.south={cid:"chaba",bg:"pier_south",ring:"bg_pier_south.webp",title:"予定外の試合 · 港",
  foes:[{qk:"ru1",t:"この店は毎月払ってる。今月払わないなら、別のもので払ってもらう"},{qk:"ru2",t:"ムエタイか。港には、寄りかかるロープはないぞ"},{qk:"ru3",t:"この港は五年前から俺のものだ。小さいジムの女が、取りに来たって？"}],
  between:["もう一人の用心棒が、金の時計をはずして魚の箱の上に置き、輪の真ん中へ出てきた","ボリスは長いコートを魚の箱に掛け、白熊の刺青が見えるまで袖をまくって、自分で下りてきた"],
  intro:(G,D)=>[{n:"nar",t:"その晩、知らない番号からマネージャーのスマホに電話が来た。相手は三秒黙っていた"},
   {n:"chaba",f:"sad",l:"casual",t:`…チャバー。${D.name}の叔母さんの海鮮の店に、ホワイトベアのやつらが、またみかじめ料を取りに来た`},
   {n:"chaba",f:"sad",l:"casual",t:"兄さんが、店の番に来てる。今夜、一人。車椅子 …頼みたくない。でも、頼む"}],
  go:"「住所を送って。今すぐ行く」",no:"「今夜はみんなもう動けないんだ。ごめんね」",
  noT:G=>[{n:"chaba",f:"sad",l:"casual",t:"…うん。大丈夫。自分で行く"},{n:"nar",t:"別れの言葉もなく、電話は切れた"}],
  arrive:G=>[{n:"nar",bg:"pier_south",t:"港のそばの海鮮の店。テーブルが倒れて散らばり、大柄な男が三人、チャバーの兄の車椅子を囲んでいた"},
   {n:"npc",who:"ボリス",t:"今月のみかじめ料は倍だ。系列の店は全部。払わないなら、おまえの家の漁船は二度と港を出られない"},
   {n:"chaba",f:"angry",l:"casual",t:"…店から、出てって"},
   {n:"npc",who:"チャバーの兄",img:"chaba_bro_sad",t:"チャバー、やめろ… 払っておこう。おまえまでけがするのは、見たくない"},
   {n:"chaba",f:"angry",l:"casual",t:"払わない。今日から、一バーツも払わない"},
   {n:"npc",who:"ボリス",t:"じゃあ選手らしく決めようじゃないか。外の港の広場で、三人だ。全部勝てば、俺はこの店に二度と来ない。一人でも負けたら、一年間、倍払え"},
   {n:"coach",t:"ロープも審判もない。床が滑るから気をつけろ。準備のできたやつから行け"}],
  win:G=>[{n:"nar",t:"ボリスが魚の箱の横の網の山に倒れ込んだ。手下が二人、肩を貸し合って、桟橋の端の黒いスピードボートへ走っていく"},
   {n:"npc",who:"ボリス",t:"まだ終わってねえ！今夜、おまえの家の漁船は一艘残らず沈めてやる！"},
   {n:"nar",t:"スピードボートのエンジンがうなり、舳先がチャバーの家の漁船の泊まる港へ向いた"},
   {n:"chaba",f:"angry",l:"casual",t:"…マネージャーさん、ヨットに乗って。早く。私が、岩場に誘い込む"}],
  lose:G=>[{n:"npc",who:"ボリス",t:"倍だ。一年間な。忘れるなよ"},{n:"npc",who:"チャバーの兄",img:"chaba_bro_sad",t:"大丈夫、大丈夫だからな、チャバー…"},
   {n:"chaba",f:"sad",l:"casual",t:"…ごめん。みんなを巻き込んで、けがさせた"},{n:"coach",t:"次に南部へ来たとき、この港を取り返そう"}],
  after:(G,T,cb)=>RG_SAIL.open(won=>{const S=G.region.side.south;S.sail=won?1:0;rgMeet(G,"chaba",won?4:2);save();
   playScene([
    {n:"nar",bg:"sea",t:won?"ボリスのスピードボートが、轟音とともに岩場にぶつかり、スクリューが砕け散った。ちょうど湾の入口から、水上警察の灯りが走ってくる":"ボリスのスピードボートが回り込んで迫ってきた。でも何かする前に、湾の入口から水上警察の灯りが走ってきた"},
    {n:"chaba",f:"happy",l:"casual",t:won?"…いい風。いい手。マネージャーさん、ヨットに乗るために生まれてきた":"…危なかった。でも、助かった。私のヨット、海に負けたことない"},
    {n:"nar",bg:"pier_south",t:"岸へ戻ると、系列の店の主人たちが何人も港で待っていた。みんな、今夜の試合をその目で見ていたのだ"},
    {n:"npc",who:"カレーご飯屋のおばさん",t:"ホワイトベアは五年も全部の店から金を取ってるのに、誰も言い出せなかったんだよ …女の子たちに勇気があるなら、私だって出すよ"},
    {n:"chaba",f:"sad",l:"casual",t:"…でも、一軒ずつ払わないなら、あいつら、一軒ずつ行く",choice:[
     {t:"「系列の店が全部、一斉に払わなければいい。それから、みんなで一緒に水上警察に届けよう」",fx:G2=>{rgMeet(G2,"chaba",3);G2.region.side.south.how="all";},then:[{n:"nar",t:"店の主人たちは顔を見合わせ、一人ずつ、最後の一人までうなずいた"},{n:"chaba",f:"flustered",l:"casual",t:"…全部の店で、一斉に。どうして、思いつかなかったんだろ"}]},
     {t:"「今夜の試合の動画をジムの配信に載せよう。南部じゅうに知らせるんだ」",fx:G2=>{rgMeet(G2,"chaba",2);G2.region.side.south.how="live";},then:[{n:"nar",t:"港の試合の動画は、日付が変わる前に南部じゅうへ広まった"},{n:"chaba",f:"happy",l:"casual",t:"…広まった。もう、誰も来ない"}]}]},
    {n:"npc",who:"チャバーの兄",t:"チャバーが家に誰かを連れてきたのは初めてなんですよ、マネージャーさん …妹のこと、ありがとう"},
    {n:"chaba",f:"flustered",l:"casual",t:"…兄さん、しゃべりすぎ"}],cb,{bg:"sea",look:"casual"});}),
  done:(G,how)=>addMail(G,{kind:"letter",from:"チャバー",title:"…港から",body:how==="live"?
   "マネージャーさん\n\n港の動画、三百万回見られた\n\nホワイトベア、閉まった。水上警察が、毎晩見に来る\n\n兄さん、毎日コメント読んでる。一日中、笑ってる\n\n…ありがと\n\nチャバー":
   "マネージャーさん\n\n南部の系列の店、全部一斉に払うのやめた。一斉に水上警察に言った\n\nホワイトベア、閉まった。ボリス、港で捕まった\n\nお母さんから。系列のどの店でも、マネージャーさんは一生ただ\n\n…ありがと\n\nチャバー"})};
/* v1.91.130 (Man): Alicia's minigame — the Sportygal live. Notes fall in two lanes; tap ซ้าย/ขวา as each crosses the line.
   Misses bring the hate comments back; a streak brings Mabelle, Minnie and the fans. */
const RG_SING={st:null,N:28,
  css(){if(document.getElementById("rgsing-css"))return;const s=document.createElement("style");s.id="rgsing-css";s.textContent=`
#rgsing{background:linear-gradient(rgba(10,6,22,.55),rgba(10,6,22,.85)),url(a/bg_tvstudio.webp) center/cover}#rgsing .mbox{gap:8px}
#rgsing .sgrid{display:grid;grid-template-columns:1fr 1fr;gap:6px}#rgsing canvas{width:100%;aspect-ratio:3/4;max-height:44vh;display:block;border:3px solid #ea5aa0;image-rendering:pixelated;background:#1a1030}
#rgsing .sfeed{height:44vh;max-height:none;aspect-ratio:auto;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end;gap:4px;font-size:12px;background:rgba(0,0,0,.35);padding:4px;border:3px solid #3a2a5a}
#rgsing .sfeed p{margin:0;padding:3px 5px;background:rgba(255,255,255,.08)}#rgsing .sfeed p.h{color:#ff8a8a}#rgsing .sfeed p.c{color:#9be0ff}#rgsing .sfeed p.m{color:#ffd34d}
#rgsing .sbtns{display:grid;grid-template-columns:1fr 1fr;gap:6px}#rgsing .sbtns button{padding:16px;font-size:18px}#rgsing .shud{display:flex;justify-content:space-between}`;document.head.appendChild(s);},
  el(){return document.getElementById("rgsing");},
  hate:["きれいだけど戦えない","アイドルがなんでムエタイ？","歌だけ歌ってろ。ムエタイに来るな","顔だけで売ってる","スポンサーに同情する"],
  cheer:[["メイベル","アリシアがんばれ！！一緒に盛り上げよう！","m"],["ミニー","私の友だちに絡むやつ、ダンク決めるよ！","m"],["ファン","声が最高ーー","c"],["ファン","本物のムエタイのお姫様","c"],["ファン","まだ歌ってくれてありがとう","c"],["メイベル","Sportygalは仲間を見捨てない！","m"]],
  open(done){this.css();let el=this.el();if(!el){el=document.createElement("div");el.id="rgsing";el.className="mgame";document.body.appendChild(el);}
    this.st={phase:"intro",done};this.draw();
    el.onclick=e=>{const b=e.target.closest("[data-sg]");if(!b)return;const a=b.dataset.sg;if(a==="go")this.start();else if(a==="end")this.close();};
    if(!this.keyH){this.keyH=e=>{const S=this.st;if(!S||S.phase!=="play"||e.repeat)return;const k=e.key.toLowerCase();if(k==="f"||k==="arrowleft")this.tap(0);else if(k==="j"||k==="arrowright")this.tap(1);};document.addEventListener("keydown",this.keyH);}},
  draw(){const S=this.st,el=this.el();if(!S||!el)return;
    if(S.phase==="intro"){el.innerHTML=`<div class="mbox px"><h2>Sportygal配信 · アリシアとデュエット</h2><div style="display:flex;gap:8px;align-items:center"><img src="${faceSrc("alicia","sad")}" alt="" style="width:40px;height:40px;image-rendering:pixelated"><span>…リズムを取ってもらえますか。音符が線に来たら、左か右を押してください。あなたがはずさなければ、私もはずしません</span></div><div class="mfoot roadbtns"><button class="btn primary" data-sg="go">配信開始 ▸</button></div></div>`;return;}
    if(S.phase==="play"){el.innerHTML=`<div class="mbox px"><div class="shud"><span>LIVE <b id="sgv">0</b> 人視聴中</span><span>コンボ <b id="sgc">0</b></span></div>
      <div class="sgrid"><canvas id="sgcv" width="160" height="214"></canvas><div class="sfeed" id="sgfeed"></div></div>
      <div class="sbtns"><button class="btn" id="sg0">左</button><button class="btn" id="sg1">右</button></div></div>`;
      for(const i of [0,1]){const b=document.getElementById("sg"+i);b.addEventListener("pointerdown",e=>{e.preventDefault();this.tap(i);});}return;}
    if(S.phase==="end"){const q=S.q;el.innerHTML=`<div class="mbox px"><h2>${q>=.8?"今年いちばんの配信！":q>=.5?"歌いきった":"声は震えた。でも最後まで歌った"}</h2><p class="center">パーフェクト ${S.p} · グッド ${S.g} · ミス ${S.m} · 最大コンボ ${S.best}</p><p class="center">最高視聴者数 ${S.peak.toLocaleString()}人</p><div class="mfoot roadbtns"><button class="btn primary" data-sg="end">配信終了 ▸</button></div></div>`;}},
  start(){const S=this.st,notes=[];let t=1.4;for(let i=0;i<this.N;i++){notes.push({t,l:Math.random()<.5?0:1});t+=i%7===6?.9:(.42+Math.random()*.28);}
    Object.assign(S,{phase:"play",notes,t0:performance.now(),p:0,g:0,m:0,combo:0,best:0,view:1200,peak:1200,feedN:0});this.draw();
    for(let i=0;i<2;i++)this.feed(this.hate[i],"h","コメント");
    const loop=()=>{if(this.st!==S||S.phase!=="play")return;const now=(performance.now()-S.t0)/1000;
      for(const n of S.notes)if(!n.done&&now-n.t>.22){n.done=1;this.grade("m");}
      this.paint(now);if(S.notes.every(n=>n.done)){setTimeout(()=>this.finish(),500);return;}requestAnimationFrame(loop);};requestAnimationFrame(loop);},
  tap(l){const S=this.st;if(!S||S.phase!=="play")return;const now=(performance.now()-S.t0)/1000;let best=null;
    for(const n of S.notes)if(!n.done&&n.l===l&&Math.abs(n.t-now)<.3&&(!best||Math.abs(n.t-now)<Math.abs(best.t-now)))best=n;
    if(!best)return;best.done=1;const d=Math.abs(best.t-now);this.grade(d<.09?"p":"g");},
  grade(k){const S=this.st;S[k]++;if(k==="m"){S.combo=0;S.view=Math.max(300,S.view-180);this.feed(this.hate[S.m%this.hate.length],"h","コメント");AU.sfx&&AU.sfx("miss");}
    else{S.combo++;S.best=Math.max(S.best,S.combo);S.view+=k==="p"?260:140;if(S.combo%4===0){const c=this.cheer[(S.combo/4-1)%this.cheer.length];this.feed(c[1],c[2],c[0]);}}
    S.peak=Math.max(S.peak,S.view);const v=document.getElementById("sgv");if(v)v.textContent=S.view.toLocaleString();const c=document.getElementById("sgc");if(c)c.textContent=S.combo;},
  feed(t,cls,who){const f=document.getElementById("sgfeed");if(!f)return;const p=document.createElement("p");p.className=cls;p.innerHTML=`<b>${esc(who)}</b> ${esc(t)}`;f.appendChild(p);while(f.children.length>9)f.firstChild.remove();},
  paint(now){const c=document.getElementById("sgcv");if(!c)return;const x=c.getContext("2d");x.fillStyle="#1a1030";x.fillRect(0,0,160,214);
    x.fillStyle="#2a1a48";x.fillRect(78,0,4,214);x.fillStyle="#ea5aa0";x.fillRect(0,184,160,4);
    for(const n of this.st.notes){if(n.done)continue;const y=184-(n.t-now)*150;if(y<-12||y>214)continue;const xx=n.l?120:40;x.fillStyle=n.l?"#9be0ff":"#ffd34d";x.fillRect(xx-14,y-6,28,12);x.fillStyle="#fff";x.fillRect(xx-14,y-6,28,2);}},
  finish(){const S=this.st;if(S.phase!=="play")return;S.q=(S.p+.6*S.g)/this.N;S.phase="end";AU.sfx&&AU.sfx(S.q>=.8?"level":"ui");this.draw();},
  close(){const S=this.st,el=this.el();this.st=null;if(el)el.remove();if(S&&S.done)S.done(S.q||0);}};
if(typeof QK!=="undefined")Object.assign(QK,{
  ss1:{fst:"pressure",name:"ペンライトを持ったサセン",sprite:"rg_sasaeng1",lvl:-1.2,tilt:{speed:1.5,stamina:1,power:-1,iq:-2},color:"#ea5aa0",grp:"gang"},
  ss2:{fst:"footwork",name:"長いレンズの盗撮カメラマン",sprite:"rg_sasaeng1",lvl:-.4,tilt:{speed:2,foot:1.5,power:-1,guard:-1},color:"#7a4ab0",grp:"gang"},
  ss3:{fst:"counter",name:"サセンの頭 元アマチュア選手",sprite:"rg_sasaeng2",lvl:.5,tilt:{counter:1.5,punch:1.5,iq:.5},color:"#3a1f5a",grp:"gang"}});
RG_SIDE.central={cid:"alicia",bg:"tvstudio",ring:"bg_tvstudio.webp",title:"予定外の試合 · コンサートの舞台裏",
  foes:[{qk:"ss1",t:"アリシアはファンのものよ！どこかのムエタイジムのものじゃない！"},{qk:"ss2",t:"一枚だけ、一枚だけ撮らせて！どいてよ！"},{qk:"ss3",t:"私は三年も追いかけてきたの。全部のコンサート、全部の試合 …あんたたちのジムは、どこから来たのよ"}],
  between:["別のファンが長いレンズのカメラを構え、撮りまくりながら割り込んできた","サセンの頭はピンクのパーカーのファスナーを上まで閉め、眼鏡を押し上げて、試合経験者らしいガードを構えた"],
  intro:(G,D)=>[{n:"nar",t:"夜十時、マネージャーのスマホに、アリシアから音声メッセージが来た。後ろがひどく騒がしい"},
   {n:"alicia",f:"sad",l:"casual",t:`マネージャーさん… 今夜、Sportygalのミニコンサートがあるんです。会場は${D.name}。ロッブリーからずっと、サセンの集団につけられてるんです。昨日は、部屋の前で待ってる人もいて`},
   {n:"alicia",f:"flustered",l:"casual",t:"イベントの警備員は二人です …来てくださいって頼んでるんじゃありませんよ。暇だったらと思って、言ってみただけです"}],
  go:"「場所を送って。今、みんなで行くから」",no:"「警備員を増やしてもらって。今夜はうちも本当に限界なんだ」",
  noT:G=>[{n:"alicia",f:"pout",l:"casual",t:"…It's fine. 慣れてますから"}],
  arrive:G=>[{n:"nar",bg:"tvstudio",t:"コンサートの舞台裏。緑と金のナーガ・エナジードリンクの看板が、通路にずらりと並んでいる。ペンライトと長いレンズのカメラを持った集団に押されて、裏口の扉が開きかけていた"},
   {n:"npc",who:"メイベル",t:"シリチャイジムのマネージャーさんですよね！ちょうどよかった。警備員二人じゃ、もう抑えられないの"},
   {n:"npc",who:"ミニー",t:"アリシアは楽屋にいるよ。鍵をかけて、全然出てこないの"},
   {n:"npc",who:"サセンの頭",t:"開けなさい！アリシアは配信で、ファンに会うって約束したでしょ！"},
   {n:"alicia",f:"angry",l:"casual",t:"会うとは約束しました。楽屋に押しかけていいなんて、約束してません！ …マネージャーさん？本当に来てくれたんですか"},
   {n:"coach",t:"通路が狭い。派手にやらんでいい。こいつらを扉から離せば十分だ。準備のできたやつから行け"}],
  win:G=>[{n:"nar",t:"サセンの頭は壁にもたれて座り込んだ。警備員と観光警察が到着し、集団は一人ずつ裏口から連れ出された"},
   {n:"npc",who:"ミニー",t:"片づいた！ …わあ、シリチャイジムって本物だね"},
   {n:"nar",show:[{id:"alicia",l:"casual"}],t:"楽屋の扉が開いた。アリシアは鏡の前に座っていた。手は震え、マスカラがにじんでいる"},
   {n:"npc",who:"クリット氏 個人マネージャー",t:"あと十分で配信だよ、アリシア。スポンサーのナーガ・エナジードリンクが、さっきの戦いの動画で配信を始めたいって。再生数が絶対伸びるからって"},
   {n:"alicia",f:"sad",l:"casual",t:"…私、歌えません、マネージャーさん。声が出ないんです"},
   {n:"alicia",f:"sad",l:"casual",t:"みんな、カメラの中のお姫様がほしいだけ。ムエタイをする人なんて、誰もほしくないんです …自分がなんで戦ってるのか、忘れちゃう日もあります"}],
  lose:G=>[{n:"npc",who:"サセンの頭",t:"ほらね。ムエタイジムだって、私を止められないんだから！"},{n:"npc",who:"メイベル",t:"警備員が来た！みんな、いったん下がって！"},
   {n:"alicia",f:"sad",l:"casual",t:"…来てくれて、ありがとうございます。今夜の配信は、中止にします"},{n:"coach",t:"次に中部へ来たときは、もう誰もあの扉に近づけないからね"}],
  after:(G,T,cb)=>playScene([
    {n:"nar",t:"メイベルとミニーがアリシアの両側に座った。マネージャーは扉にもたれて立っている",choice:[
     {t:"「戦いたいから戦ってるんだよ。最初の試合からずっと見てきた」",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"alicia",f:"flustered",l:"casual",t:"…最初の試合、覚えててくれたんですか"}]},
     {t:"「今夜は、自分のために歌いなよ。スポンサーのためじゃなくて」",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"alicia",f:"happy",l:"casual",t:"…自分のために。もうずっと、そうしてませんでした"}]}]},
    {n:"npc",who:"メイベル",t:"Sportygalは、いつも一緒に舞台に上がるの。一人で歌う子はいないよ"},
    {n:"npc",who:"ミニー",img:"minnie_smirk",t:"それに、ジムのマネージャーさんもリズムが取れるんでしょ？ね？"},
    {n:"alicia",f:"flustered",l:"casual",t:"…リズム、取ってもらえますか。あなたがはずさなければ、私もはずしません"}],
   ()=>RG_SING.open(q=>{const S=G.region.side.central;S.sing=+(q||0).toFixed(2);rgMeet(G,"alicia",q>=.6?4:2);save();
    playScene([
     {n:"nar",bg:"tvstudio",t:q>=.6?"歌が終わった。配信のコメントはピンクのハートで埋めつくされ、文字が見えなくなった":"二節ぶん、アリシアの声は震えていた。でも、最後まで歌いきった。メイベルとミニーが、ずっと肩を抱いていた"},
     {n:"npc",who:"クリット氏 個人マネージャー",t:"最高！じゃあ、スポンサーの言うとおり、舞台裏の戦いの動画を上げようよ。ナーガは年に…"},
     {n:"alicia",f:"happy",l:"casual",t:"いやです"},
     {n:"alicia",f:"happy",l:"casual",t:"あの動画は、シリチャイジムの人たちが私を守ってけがをした映像です。コンテンツじゃありません。カメラに何を映すかは、私が自分で選びます。今夜から"},
     {n:"npc",who:"クリット氏 個人マネージャー",img:"krit_panic",t:"アリシア、ナーガの契約には、そんなふうに書いてないよ…"},
     {n:"alicia",f:"happy",l:"casual",t:"じゃあ書き直して。それが嫌なら、契約なんていらない …I'm a fighter. I choose."},
     {n:"npc",who:"メイベル",img:"mabelle_excited",t:"やった！！これでこそ私の友だち！"},
     {n:"alicia",f:"flustered",l:"casual",t:"…誤解しないでくださいね。言えたのは、あなたがそこに立っててくれたからじゃありません …ちょっとだけ、そうかも"}],cb,{bg:"tvstudio",look:"casual"});}),{bg:"tvstudio",look:"casual"}),
  done:(G)=>addMail(G,{kind:"letter",from:"アリシア",title:"お姫様からのUpdate",body:
   "Dear シリチャイジムのマネージャーさん\n\n自分で選んでいないコンテンツはもう作りませんって、ナーガ・エナジードリンクに伝えました。話し合いたいそうです …急いで返事はしません。\n\nあのサセンの集団は、全部のイベントで出入り禁止になりました。メイベルが「シリチャイジム」のボードを作って、舞台裏に飾ってます。ミニーがクルー・デーンの電話番号をほしいって（理由は聞かないでください）\n\n昨日、カメラなしで六時間練習しました。It felt… mine.\n\nAlicia"})};
function rgSideDue(G,T){const R=G.region,D=ROAD_DEST[T.dest];if(!R||!D||T.fa||T.series)return null; /* v1.91.388: a local (belt-held) trip can bring her act-1 trouble back too, so a lost side fight is never gone for good — the epic waits for it */const X=RG_SIDE[D.r];if(!X)return null;
  const S=(R.side=R.side||{})[D.r]=R.side[D.r]||{};if(S.won)return null;if(R.joined&&R.joined[X.cid])return null;if(!(R.arrived||{})[D.r])return null;
  if(S.triedAbs!=null&&S.triedAbs===T.abs)return null;return X;}
/* ---------- v1.91.122 (Man): the camp's own journey through the Four Regions ----------
   RG_MS: milestone nights back at camp — first province belt, first four-belt ticket, each cup, all four cups (national).
   RG_WARM: quiet hotel-night moments with the five, each once, in place of a hotel gag; lines read the camp's real progress. */
const RG_MSL={
 belt1:{bg:"camp_night",
  head:(G,q)=>`その夜、ジムに帰ったのは遅かった。でも、誰も寝ようとしない。${(ROAD_DEST[q.dest]||{name:""}).name}の県王者のベルトが、食卓の真ん中に置かれている`,
  me:{kati:"おじいちゃん… シリチャイジムがチェンマイの外で取った、初めてのベルトです。見せに持ってきましたよ",
   mali:"マリ、写真をお母さんに送りました～返事は一言だけ。「見たよ」 …それだけで十分です",
   rin:"あの夜の勝率は、三十八パーセントと計算していました …数字が間違っていて、うれしいです",
   ploy:"膝は大丈夫だし、ベルトも取れた …今夜はここに、のんびり座らせてね",
   fah:"ファーとベルトの写真、撮っていいわよ！ …おばあちゃんにも送ってね。絶対、電話で聞いてくるから"},
  any:{kati:"よその県のベルト… おじいちゃん、言ってました。いつかシリチャイジムは、チェンマイより遠くへ戦いに行くって。言ったとおりになりました",
   mali:"ちょっと触らせてください～思ったより重い！次のは、マリがもらいますね",
   rin:"黒いノートに、新しいページを開きました。見出しは「四地方王座戦」。今は一行だけです …一行だけのままには、したくありません",
   ploy:"一本目がいつもいちばん難しい。あとはだんだん楽になるよ …相手が弱いからじゃない。自分たちにできるって、もう知ってるから",
   fah:"ファー、うらやましくなんかないから！ …次のはファーが自分で取るからね。覚えておきなさい！"},
  coach:"よその土地で取った、うちの初めてのベルトだ。今夜は腹いっぱい食え。明日はいつもどおり、五時から走るぞ",
  end:"デーンおばさんが台所からゲーンハンレーの鍋を運んでくると、みんなが一斉に歓声を上げた"},
 ticket:{bg:"camp_night",
  head:(G,q)=>`協会からの手紙が机の上にある。シリチャイジムは、${RG[q.r].name}の四つのベルトを全部そろえ、地方王者への挑戦権を手に入れた`,
  any:{kati:"四本そろいました！次は、本物の地方王者… 私、みんなの分まで手が震えてます",
   mali:"もう地方王者ですか～昨日まで、町の大会でどきどきしてたみたいなのに",
   rin:"町の大会からここまで、予想より短い時間で来ました …こういう予想の外れ方は、好きです",
   ploy:"黄金虎にいた頃は、小さいジムはここまで来られないと思ってた …間違ってたね",
   fah:"地方王者だって、同じ人間でしょ！戦えるなら、負けることもある。ファーは怖くないから …誰が出るかファーに言いなさい。セコンドについてあげる"},
  coach:"三試合で二勝だ。一試合では終わらん。映像を見て、対策を立てて、見たとおりに練習しろ。ほら、もう休め"},
 cup1:{bg:"camp_night",
  head:(G,q)=>`広間の棚、チャイじいさんの写真の隣に、${RG[q.r].name}の王者のトロフィーが置かれた`,
  me:{kati:"おじいちゃん、シリチャイジムは地方王者になりましたよ… トロフィー、隣に置きますね。毎日見えるように",
   mali:"マリ、お母さんにビデオ電話したんです。初めて、最後まで見てくれました～ …もう泣いちゃいました。見ないでください",
   rin:"十九歳のとき、ノートに「もう二度と大きなリングには上がれない」と書きました …今日、その行を線で消しました",
   ploy:"誰かに満足してもらうためじゃなくて、自分が戦いたくて戦って取った、初めてのトロフィー …変な感じだね",
   fah:"ファー、地方王者！おばあちゃん、絶対市場じゅうに言いふらすわ …ねえ、ありがと。一回しか言わないからね"},
  any:{kati:"地方の頂点まで来ましたよ！おじいちゃんが、古いサンドバッグ何本かで始めた、小さなジムから…",
   mali:"地方の頂点です～！マリ、お母さんに手紙を書きますね …今度のは、本当に送ります",
   rin:"地方の頂点です。三回確認しました。夢じゃありません",
   ploy:"地方の頂点だね …みんな、明日は五時に起きなくていいよ。クルー・デーンには、こっちから話しておくから",
   fah:"地方の頂点！！ファー、泣いてないから。埃が目に入っただけ！"},
  coach:"チャイじいさんが言っとった。いつかこのジムに、地方のトロフィーが来るって …今日来たぞ。だが、まだ満足するな。あと三つある",
  end:"その夜、寮の灯りは二時まで消えなかった。笑い声が、練習場まで聞こえてきた"},
 cup2:{bg:"camp_night",
  head:(G,q)=>`広間の棚、チャイじいさんの写真の隣に、${RG[q.r].name}のトロフィーが、一つ目の隣に置かれた。広間の棚が、狭くなってきた`,
  any:{kati:"二つ目のトロフィーです！おじいちゃんの写真の隣の棚が、狭くなってきました。クルー・デーンに、棚を増やしてもらわないと",
   mali:"二つの地方です～マリ、タイの地図の道、覚えてきましたよ",
   rin:"四分の二。五十パーセントです …後半は、いつも前半より大変ですよ",
   ploy:"二つ取った。うぬぼれるなよ。残りの地方は、もうワシらが誰か知っとる",
   fah:"二つ目！ファーたち、全国制覇できると思う …本気で言ってるの。冗談じゃないから"}},
 cup3:{bg:"camp_night",
  head:(G,q)=>`広間の棚、チャイじいさんの写真の隣に、${RG[q.r].name}のトロフィーは三つ目。棚の空きは、あと一つだけだ`,
  any:{kati:"あと一つの地方です… あと一つで、シリチャイジムは全国のジムになります",
   mali:"あと少しです～マリ、毎日夕方の練習を増やしますね。誰か一人に背負わせたりしません",
   rin:"残り一つ。計画は三通り立てました …四つ目の計画は、みんなを信じることです",
   ploy:"最後の一つがいちばん重いよ。みんな、失敗が怖くなり始めるから …怖がらないで。ここまで来られたのは、運じゃない",
   fah:"あと一つ！疲れた人がいたら、ファーが背負うから …心配してるんじゃないわよ。待つのが嫌なだけ"}},
 nat:{bg:"camp_night",
  head:(G,q)=>"四つ目のトロフィーが棚に置かれた。四地方がそろった。全国がそろった",
  any:{kati:"シリチャイジムは、全国王者になりましたよ、おじいちゃん… もう客席におじいちゃんを探さなくていいんです。ここにいるって、わかってるから",
   mali:"全国ですよ～チャイヤーから、チェンライまで …お父さん、きっと笑ってます",
   rin:"黒いノート、新しい一冊にしました。最初のページには、数字が一つもありません。みんなの名前だけです",
   ploy:"前は、誰もがっかりさせないように戦ってた… 今はみんなのために戦ってる。そのほうが、ずっといいね",
   fah:"大事な人って、みんないなくなっちゃうのに… あんたたちは、どこにも行かない。ファー… ファー、うれしいよ。一回しか言わない。からかうの禁止！"},
  coach:"全国王者か… チャイじいさんが、誰よりこの日を見たかったろうな。今年のワイクルーのとき、話して聞かせてやる",
  end:"その夜はみんなで練習場の真ん中にござを敷き、星を数えながら、一人ずつ眠っていった"}};
function rgCampGirls(G){return CANON_IDS.filter(id=>G.F[id]&&G.F[id].camp==="player"&&!(typeof isAway==="function"&&isAway(G,id)));}
function rgMsSteps(G,q){const M=RG_MSL[q.k];if(!M)return null;const gs=rgCampGirls(G),win=q.id&&gs.includes(q.id)?q.id:null;
  const S=[{n:"nar",t:M.head(G,q)}];
  if(win&&M.me)S.push({n:win,f:"happy",l:"casual",t:M.me[win]});
  const rest=gs.filter(id=>id!==win);const lim=M.me||q.k==="ticket"||q.k==="nat"?5:3;
  for(const id of rest.slice(0,lim))S.push({n:id,f:id==="fah"?"flustered":"happy",l:"casual",t:M.any[id]});
  if(M.coach)S.push({n:"coach",t:M.coach});if(M.end)S.push({n:"nar",t:M.end});
  for(const id of gs)add(G,id,"morale",3);S.push({n:"nar",t:"ジム全員 士気 +3"});return S;}

const rgB=(G)=>REGION.beltTotal(G),rgC=(G)=>((G.region&&G.region.cups)||[]).length;
const RG_WARM=[
 /* v1.91.422–424 (Man 9 ธ.ค.: "the regional chapter is where each of them grows"): each main girl's growth scene, on the first trip she rides along
    to her partner region (text in story.js). tie = it always plays on that trip's night, ahead of the random moments */
 {id:"kati_mom",g:["kati"],r:"central",tie:1,ok:G=>!(G.seen&&G.seen.kati_grown)&&typeof KATI_MOM==="function",bg:"hotel_room",s:(G,D,T)=>KATI_MOM(G,{place:D.name,won:T&&T.won,fought:!!(T&&T.fid==="kati")})},
 {id:"mali_grow",g:["mali"],r:"south",tie:1,ok:G=>!!(G.seen&&G.seen.mali_split&&!G.seen.mali_grown)&&typeof MALI_GROWN==="function",bg:"hotel_room",s:(G,D,T)=>MALI_GROWN(G,{place:D.name,has:id=>((T&&T.party)||[]).includes(id)})},
 {id:"rin_grow",g:["rin"],r:"central",tie:1,ok:G=>!!(G.seen&&G.seen.rin_kidgame&&!G.seen.rin_grown)&&typeof RIN_GROWN==="function",bg:"hotel_room",s:(G,D,T)=>RIN_GROWN(G,{place:D.name})},
 {id:"ploy_grow",g:["ploy"],r:"isan",tie:1,ok:G=>!!(G.seen&&G.seen.ploy_alone&&!G.seen.ploy_grown)&&typeof PLOY_GROWN==="function",bg:"night",s:(G,D,T)=>PLOY_GROWN(G,{place:D.name})},
 {id:"kati_gloves",g:["kati"],ok:G=>rgB(G)>=1,bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"夜中の一時。カティの部屋の灯りがまだついていて、扉が半分開いている。カティは窓辺に座り、初めてのグローブを膝にのせていた"},
  {n:"kati",f:"sad",l:"casual",t:`おじいちゃん、今夜は${D.name}に泊まってます。今までで、家からいちばん遠いところですよ`},
  {n:"kati",f:"surprised",l:"casual",t:"マネージャーさん！聞こえてました？このグローブ、どの旅にも持ってきてるんです。ないと眠れなくて",choice:[
   {t:"隣に座って、おじいちゃんはどの県が好きだったのか聞く",fx:G2=>add(G2,"kati","bond",2),then:[{n:"kati",f:"happy",l:"casual",t:"ウッタラディットがいちばん好きでした。お客さんの声が、どこよりも大きいんだって… 一回、みんなで行きたいんです"}]},
   {t:"「孫がジムをこんな遠くまで連れてきて、おじいさん、うれしいだろうね」",fx:G2=>add(G2,"kati","bond",2),then:[{n:"kati",f:"flustered",l:"casual",t:"…しかも、一人じゃないんです。マネージャーさんも、みんなも一緒ですから"}]}]}]},
 {id:"kati_kids",g:["kati"],r:"north",bg:"rg_north",s:(G,D)=>[
  {n:"nar",t:"夕方、ホテルの駐車場で、近所の子どもが五、六人、カティの技をまねてパンチの練習をしていた"},
  {n:"kati",f:"happy",l:"casual",t:"ガードはもっと高くね！こうやって。そうそう、上手！"},
  {n:"nar",t:"カティは三十分教えた。ジムの土曜の子どもクラスみたいに。いちばん小さい子は、彼女の手を離そうとしなかった"},
  {n:"kati",f:"flustered",l:"casual",t:"私も、こういう広場から始まったんです… いつかこの子たちも、四地方王座戦のリングに上がるかもしれませんね"}]},
 {id:"kati_letter",g:["kati"],ok:G=>rgC(G)>=1,bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"カティは部屋の机で手紙を書いている。書いては消して、一枚目はもういっぱいだ"},
  {n:"kati",f:"happy",l:"casual",t:`いつもは、おじいちゃんに手紙を書いて、命日に燃やすんです。でも、この手紙は取っておきます… 四地方がそろったら、燃やしますね`},
  {n:"kati",f:"flustered",l:"casual",t:"今、トロフィーは"+rgC(G)+"つ。みんなの名前を全部書きました …マネージャーさんの名前がいちばん大きいです。見ちゃだめですよ！",choice:[
   {t:"見ないって約束する",fx:G2=>add(G2,"kati","bond",2),then:[{n:"kati",f:"happy",l:"casual",t:"約束ですよ！ …どうしても知りたかったら、燃やす日に読んであげますね"}]},
   {t:"いちばん大きいってどういう意味、とからかう",fx:G2=>add(G2,"kati","bond",3),then:[{n:"kati",f:"flustered",l:"casual",t:"い…いちばん大事って意味ですよ！ほかの意味はありません！もう寝てください！"}]}]}]},
 {id:"mali_garland",g:["mali"],bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:`マリは、ホテルの前の木から落ちた花を${D.name}で両手いっぱいもらってきた。夜八時からずっと、ベッドの上で編んでいる`},
  {n:"mali",f:"happy",l:"casual",t:"マリ、五歳のときから編めるんですよ～お母さんに教わって、仏日のたびにお寺の前で売ってました"},
  {n:"mali",f:"happy",l:"casual",t:"これはカティさんの、これはリンさんの、プロイさんの、ファーさんの… それで、これがマネージャーさんのです。車の前に掛けてくださいね。無事に帰れますように",choice:[
   {t:"すぐに車のミラーに掛ける",fx:G2=>add(G2,"mali","bond",2),then:[{n:"mali",f:"flustered",l:"casual",t:"本当に掛けてくれた～ …マリ、どの旅でも新しいのを編みますね"}]},
   {t:"編み方を教えてもらう",fx:G2=>add(G2,"mali","bond",3),then:[{n:"nar",t:"十分たった。マネージャーの花輪は片方へ曲がっている"},{n:"mali",f:"happy",l:"casual",t:"曲がってるけど、かわいいです～これはマリがもらっておきますね"}]}]}]},
 {id:"mali_sea",g:["mali"],r:"south",bg:"sea",s:(G,D)=>[
  {n:"nar",t:"夕方、マリが浜辺で一人、膝を抱えて座っていた。いつもの笑顔がない"},
  {n:"mali",f:"sad",l:"casual",t:"ここの海、チャイヤーの家の前と同じなんです… お父さんがよく、漁船が帰ってくるのを一緒に見せてくれました"},
  {n:"mali",f:"sad",l:"casual",t:"今日は、マリ、笑いたくないんです。一日だけ、許してくださいね… 何も言わなくていいですから",choice:[
   {t:"空が暗くなるまで、黙って隣に座る",fx:G2=>add(G2,"mali","bond",3),then:[{n:"nar",t:"波が寄せては返し、やがて最初の舟の灯りが水平線に現れた"},{n:"mali",f:"happy",l:"casual",t:"聞かないでくれて、ありがとうございます。明日は、いつもみたいにみんなに笑いますね～"}]},
   {t:"「お父さん、きっとどこかでマリの試合を見てるよ」",fx:G2=>add(G2,"mali","bond",2),then:[{n:"mali",f:"sad",l:"casual",t:"…マリも、そう信じたいです。もう一回、言ってもらえますか。一回だけ"}]}]}]},
 {id:"mali_cry",g:["mali"],ok:G=>rgB(G)>=2,bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"みんなプロイの部屋に集まっているのに、マリだけなかなか戻ってこない。非常階段に座っているのを見つけた。目が赤い"},
  {n:"mali",f:"flustered",l:"casual",t:"あっ！泣いてませんよ～ただ… ジムが勝つたびに、お父さんに見せたかったなって"},
  {n:"mali",f:"sad",l:"casual",t:"お父さん、女の子がムエタイしても未来はないって言ってたんです… でも今、うちのジムのベルトは"+rgB(G)+"本もあるんですよ。見せたかったなあ",choice:[
   {t:"「マリの未来はもう始まってる。ジムのみんなが見てるよ」",fx:G2=>add(G2,"mali","bond",3),then:[{n:"mali",f:"happy",l:"casual",t:"ジムのみんなが見てる… 本当ですね～戻って、お祝いしましょう"}]},
   {t:"ハンカチを渡して、泣きやむまで隣で待つ",fx:G2=>add(G2,"mali","bond",2),then:[{n:"mali",f:"flustered",l:"casual",t:"マネージャーさんのハンカチ、借りますね。洗って返します… 返さないかもしれませんけど～"}]}]}]},
 {id:"rin_stars",g:["rin"],bg:"night",s:(G,D)=>[
  {n:"nar",t:"ホテルの屋上。リンがデッキチェアに仰向けに寝ていた。黒いノートは閉じて、横に置いてある"},
  {n:"rin",f:"surprised",l:"casual",t:"…マネージャーさん。さぼっているんじゃありません。今日は何も書かないと決めたんです。どうなるか試したくて"},
  {n:"rin",f:"happy",l:"casual",t:`星は、${D.name}のほうがチェンマイよりよく見えます。だいたい… いえ、数えません。今夜は数えません`,choice:[
   {t:"隣のチェアに寝て、一緒に何も数えない",fx:G2=>add(G2,"rin","bond",3),then:[{n:"nar",t:"二十分たっても、リンは一度も数字を口にしなかった"},{n:"rin",f:"flustered",l:"casual",t:"…この二十分が、この旅でいちばんよく覚えている二十分です。この数字だけは、数えさせてください"}]},
   {t:"書かないとどんな感じか聞く",fx:G2=>add(G2,"rin","bond",2),then:[{n:"rin",f:"happy",l:"casual",t:"変な感じです。眼鏡を忘れたみたいで …でも、何かがよく見えるようになりました"}]}]}]},
 {id:"rin_laugh",g:["rin"],ok:G=>rgB(G)>=3,bg:"hotel_room",s:(G,D)=>[
  {n:"rin",f:"happy",l:"casual",t:"マネージャーさん、見てほしい記録があります。最初の旅から集めていました"},
  {n:"nar",t:"黒いノートの見出しは「車の中でみんなが笑った回数」。旅ごとの線が、だんだん長く並んでいく"},
  {n:"rin",f:"flustered",l:"casual",t:"最初の旅は十二回。いちばん新しい旅は四十一回。ファー一人で十九回です …ムエタイの役には立ちませんけど、残しておきたいんです",choice:[
   {t:"「このノートで、いちばんいい記録だね」",fx:G2=>add(G2,"rin","bond",3),then:[{n:"rin",f:"flustered",l:"casual",t:"…私もそう思います。でも、同じ意見の人がいるとは思いませんでした"}]},
   {t:"自分は何回笑ったのか聞く",fx:G2=>add(G2,"rin","bond",2),then:[{n:"rin",f:"pout",l:"casual",t:"自分は数えていません …わかりました、数えました。七回です。五回はマネージャーさんのせい。満足ですか"}]}]}]},
 {id:"rin_dad",g:["rin"],ok:G=>rgC(G)>=1,bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"リンはスマホを長いこと見つめていた。画面には、お父さんからのメッセージ"},
  {n:"rin",f:"surprised",l:"casual",t:"父が、地方王者のトロフィーの記事を送ってきました… ムエタイのニュースを見てるなんて、全然知りませんでした"},
  {n:"rin",f:"sad",l:"casual",t:"最後に「どうして会社を継ぎに戻ってこないのか、やっとわかった」とある …マネージャーさん、何て返せばいいですか",choice:[
   {t:"「ありがとう、だけ返して、試合を見に来てって誘いなよ」",fx:G2=>add(G2,"rin","bond",3),then:[{n:"nar",t:"リンは打っては消し、三回打ち直してから送信した"},{n:"rin",f:"happy",l:"casual",t:"送りました …既読です。父が、今、打っています"}]},
   {t:"「急いで返さなくていいよ。その気持ち、しばらく取っておきなよ」",fx:G2=>add(G2,"rin","bond",2),then:[{n:"rin",f:"happy",l:"casual",t:"はい。取っておきます …あと十回くらい読み返します"}]}]}]},
 {id:"ploy_knee",g:["ploy"],bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"真夜中。水を買いに下りたマネージャーは、自動販売機の前で一人、膝を氷で冷やしているプロイを見つけた"},
  {n:"ploy",f:"surprised",l:"casual",t:"…あの子たちには言わないでね。ちょっと張ってるだけ。なんともないから"},
  {n:"ploy",f:"sad",l:"casual",t:"前は、この膝が全部だったんだ。治らなかったら、何も残らないって …でも最近は、あんまりそう思わなくなったよ",choice:[
   {t:"氷の袋を持って、代わりに冷やしてあげる",fx:G2=>add(G2,"ploy","bond",3),then:[{n:"ploy",f:"flustered",l:"casual",t:"…いいよ、自分でできるから …じゃあ、五分だけ"}]},
   {t:"「今のプロイには、膝のほかにもいっぱいあるよ」",fx:G2=>add(G2,"ploy","bond",2),then:[{n:"ploy",f:"happy",l:"casual",t:"一晩中うるさい後輩がいて、真夜中に水を買いに来るマネージャーがいて …うん。膝だけじゃないね"}]}]}]},
 {id:"ploy_tea",g:["ploy"],r:"isan",bg:"night_isan",s:(G,D)=>[
  {n:"nar",t:"プロイが、お母さんがコラートから持たせてくれた水筒を開け、机に並べた紙コップにウーロン茶を注いだ"},
  {n:"ploy",f:"happy",l:"casual",t:"母さんが淹れてくれたの… みんなの分だって。寝る前に飲むと、よく眠れるって"},
  {n:"ploy",f:"sad",l:"casual",t:"母さん、二年目から試合を見に来なくなったの。心臓がもたないって …でも、イサーンに行くって知ると、毎回お茶を淹れてくれるんだ",choice:[
   {t:"飲み干して、もう一杯お願いする",fx:G2=>add(G2,"ploy","bond",2),then:[{n:"ploy",f:"happy",l:"casual",t:"おかわりした人がいるって、母さんに言っとくね。試合に勝つより喜ぶよ"}]},
   {t:"「いつかお母さんに、怖くない試合を見せてあげようよ」",fx:G2=>add(G2,"ploy","bond",3),then:[{n:"ploy",f:"flustered",l:"casual",t:"…怖くない試合なんてあるの？あるなら、母さんには、マネージャーさんの隣に座ってほしいな"}]}]}]},
 {id:"ploy_carry",g:["ploy","fah"],bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"広間で映画を見ていたら、半分くらいのところで、ファーがプロイの肩にもたれて眠ってしまった。手にはまだお菓子を握っている"},
  {n:"ploy",f:"happy",l:"casual",t:"しーっ… 部屋まで抱っこしていくよ。今起こしたら、この階じゅう大騒ぎになるから"},
  {n:"nar",t:"プロイがファーを抱えて廊下を歩く。ファーが小さく寝言を言った"},
  {n:"fah",f:"flustered",l:"casual",t:"…プロイ… ファー、寝てないからね… 目を休めてるだけ…"},
  {n:"ploy",f:"happy",l:"casual",t:"はいはい、寝てないね …マネージャーさん、扉を開けてくれる？布団をかけたら、すぐ戻るから",choice:[
   {t:"扉を開けて、落ちたお菓子を持ってついていく",fx:G2=>{add(G2,"ploy","bond",2);add(G2,"fah","bond",2);},then:[{n:"nar",t:"朝になると、ファーは自分で歩いて部屋に戻ったと、みんなに言い張った"}]},
   {t:"証拠に写真を撮る",fx:G2=>{add(G2,"ploy","bond",1);add(G2,"fah","bond",2);},then:[{n:"nar",t:"朝、写真を見たファーは、駐車場じゅうマネージャーを追いかけ回した"},{n:"fah",f:"pout",l:"casual",t:"今すぐ消しなさいよ！！ …先にファーに送ってから消して！"}]}]}]},
 {id:"fah_storm",g:["fah"],bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:`夜中の二時、嵐が来た · ${D.name}。窓ガラスが震えるほどの雷が落ち、ホテルじゅうが停電した`},
  {n:"nar",t:"ファーの部屋を、一人ずつノックする。カティ、マリ、リン、プロイ。みんな枕を一つずつ抱えて"},
  {n:"fah",f:"flustered",l:"casual",t:"みんなして何しに来たのよ！ …雷が怖いの？じゃあいいわ。ファーの部屋で寝なさい。ファーが番してあげる"},
  {n:"nar",t:"ファーが小さい頃から雷が怖いことを、知っているとは誰も言わなかった。みんなは二つのベッドに押し合って寝て、嵐が過ぎるのを待った"},
  {n:"fah",f:"flustered",l:"casual",t:"…ねえ、なんで扉の前に立ってるのよ。入りなさいよ。誘ってるんじゃないわよ。停電で、廊下が暗いだけ",choice:[
   {t:"朝まで部屋の中で、扉にもたれて座っている",fx:G2=>add(G2,"fah","bond",3),then:[{n:"fah",f:"flustered",l:"casual",t:"…ありがと。一回だけよ。誰にも言わないで"}]},
   {t:"みんなに怖い話をする",fx:G2=>add(G2,"fah","bond",1),then:[{n:"fah",f:"angry",l:"casual",t:"ちょっとおおお！！ …続けなさいよ。ファー、怖くないから。腕をつかんでるだけ"}]}]}]},
 {id:"fah_laundry",g:["fah"],ok:G=>rgB(G)>=1,bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"朝になると、全員の練習着がきれいにたたまれて、部屋の前に置いてあった。柔軟剤のいい匂いがする"},
  {n:"mali",f:"surprised",l:"casual",t:"誰が洗ってくれたんですか～マリじゃないですよ"},
  {n:"fah",f:"pout",l:"casual",t:"ファーじゃないから！ファー、寝坊したの。一晩中寝てたんだから！"},
  {n:"nar",t:"ファーの指先は、まだ水でふやけている。虎のジャケットのポケットから、コインランドリーのレシートがのぞいていた",choice:[
   {t:"信じたふりをして、洗ってくれた人にお礼を言う",fx:G2=>add(G2,"fah","bond",3),then:[{n:"fah",f:"flustered",l:"casual",t:"…洗った人、喜んでるんじゃない？知らないけど。ファーは洗ってないからね！"}]},
   {t:"レシートを取り出して見せる",fx:G2=>add(G2,"fah","bond",1),then:[{n:"fah",f:"angry",l:"casual",t:"返しなさいよ！！ …わかったわよ、ファーが洗ったの。誰かの家にいるなら手伝いなさいって、おばあちゃんに教わったの。これで満足！？"}]}]}]},
 {id:"fah_style",g:["fah"],ok:G=>rgB(G)>=4,bg:"night",s:(G,D)=>[
  {n:"nar",t:"昼間の車の中で、みんなはふるさとのムエタイの話をした。カティはターサオ、マリはチャイヤー、プロイはコラート、リンはロッブリー。その夜、ファーはいつになく静かだった"},
  {n:"fah",f:"pout",l:"casual",t:"みんな、ふるさとの流派があるのに、ファーにはない。ファーは、本物のリングで覚えただけ …すねてるんじゃないわよ。言っただけ"},
  {n:"fah",f:"sad",l:"casual",t:"ファーって、いったい何流なの。ねえ",choice:[
   {t:"「シリチャイジム流だよ。ファーが、この流派の一人目」",fx:G2=>add(G2,"fah","bond",3),then:[{n:"fah",f:"flustered",l:"casual",t:"…流派の一人目。いい響きじゃない。ファー、それにする。もう変えちゃだめだからね"}]},
   {t:"「誰にも似てない流派だよ」",fx:G2=>add(G2,"fah","bond",2),then:[{n:"fah",f:"happy",l:"casual",t:"誰にも似てない… そうよ、ファーは誰にも似てないもん！あんたも、たまにはいいこと言うじゃない"}]}]}]},
 {id:"duo_kati_mali",g:["kati","mali"],bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:`カティとマリが、夜十一時にこっそりコンビニへお菓子を買いに行き、大きな袋を二つ提げて帰ってきた`},
  {n:"kati",f:"happy",l:"casual",t:"マネージャーさん！クルー・デーンには内緒ですよ。マネージャーさんの分もありますから"},
  {n:"mali",f:"happy",l:"casual",t:`ご当地限定：${D.name}の、コンビニでしか買えないやつですよ～マリが選びました`},
  {n:"nar",t:"五分後、部屋は笑い声とお菓子のくずでいっぱいになった。隣の部屋から、二回ノックで注意された",choice:[
   {t:"袋が空になるまで一緒に食べる",fx:G2=>{add(G2,"kati","bond",2);add(G2,"mali","bond",2);},then:[{n:"kati",f:"happy",l:"casual",t:"これぞ旅の味ですね！"}]},
   {t:"扉の前でクルー・デーンの声をまねする",fx:G2=>{add(G2,"kati","bond",1);add(G2,"mali","bond",1);},then:[{n:"nar",t:"カティとマリが同時に布団にもぐり込んだ。お菓子の袋は、一秒でベッドの下に消えた"},{n:"mali",f:"pout",l:"casual",t:"マネージャーさん、ひどいです～！"}]}]}]},
 {id:"duo_rin_ploy",g:["rin","ploy"],ok:G=>rgB(G)>=2,bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"リンの部屋の灯りがまだついている。リンとプロイが、ノートパソコンで今夜の試合の映像を一緒に見ていた"},
  {n:"ploy",f:"happy",l:"casual",t:"黄金虎にいた頃も、毎晩こうやって映像を見てたね。覚えてる？"},
  {n:"rin",f:"sad",l:"casual",t:"覚えています …あなたに何も言わずに辞めた夜のこと、まだ話していませんでしたね。あの夜、何があったのか"},
  {n:"ploy",f:"happy",l:"casual",t:"話さなくていいよ。出ていったのは、リンが正しかった。こっちは少し遅れて出てきただけ …ほら、再生して。第二ラウンドのここ、ガードが下がってるよね？",choice:[
   {t:"椅子を持ってきて、一緒に映像を見る",fx:G2=>{add(G2,"rin","bond",2);add(G2,"ploy","bond",2);},then:[{n:"rin",f:"happy",l:"casual",t:"統計によると、二人より三人で見るほうがいいそうです …今、私が作った統計ですけど"}]},
   {t:"そっと扉を閉めて、二人だけで話してもらう",fx:G2=>{add(G2,"rin","bond",1);add(G2,"ploy","bond",1);},then:[{n:"nar",t:"夜遅くまで、扉の向こうからときどき二人の笑い声が漏れてきた"}]}]}]},
 {id:"duo_fah_kati",g:["fah","kati"],bg:"night",s:(G,D)=>[
  {n:"fah",f:"happy",l:"casual",t:"カティ！角のコンビニまでかけっこ！負けたほうがアイスおごりね！"},
  {n:"kati",f:"happy",l:"casual",t:"受けて立ちます！マネージャーさんが審判ですよ！"},
  {n:"nar",t:"二人は同時に飛び出した。最後の曲がり角でファーが抜き、カティが跳んで、半歩先に店の扉に触れた"},
  {n:"fah",f:"pout",l:"casual",t:"無効！カティ、跳んだもん！ねえ、判定やり直し！",choice:[
   {t:"カティの勝ちにする",fx:G2=>{add(G2,"kati","bond",2);add(G2,"fah","bond",1);},then:[{n:"fah",f:"pout",l:"casual",t:"わかったわよ、ファーがおごる。でも味はファーが選ぶからね！"},{n:"kati",f:"happy",l:"casual",t:"勝って食べるアイスは、どのアイスよりおいしいです！"}]},
   {t:"引き分けにして、二人におごる",fx:G2=>{add(G2,"kati","bond",2);add(G2,"fah","bond",2);},then:[{n:"fah",f:"flustered",l:"casual",t:"…引き分けでもいいわ。次はファーの圧勝だからね！あんたのアイスも、おいしいわよ"}]}]}]}];
function rgWarmPick(G,T){const R=G.region,D=ROAD_DEST[T.dest];if(!R||!D)return null;const seen=R.warm=R.warm||{},P=T.party||[];
  const here=id=>P.includes(id)&&G.F[id]&&G.F[id].camp==="player";
  const L=RG_WARM.filter(w=>!seen[w.id]&&w.g.every(here)&&(!w.r||w.r===D.r)&&(!w.d||w.d.includes(T.dest))&&(!w.ok||w.ok(G)));if(!L.length)return null;
  const tied=L.filter(w=>w.d||w.tie);if(tied.length)return tied[0]; /* a trip-tied moment comes first */
  const w=L[Math.floor(Math.random()*L.length)];return w;}
/* v1.91.422: a moment tied to this trip's province plays whatever the dice say */
function rgWarmTied(G,T){const w=rgWarmPick(G,T);return w&&(w.d||w.tie)?w:null;}
function rgMsQ(G,q){const R=G.region;R.ms=R.ms||{};if(R.ms[q.k])return;R.ms[q.k]=1;(R.msQ=R.msQ||[]).push(q);}
const REGION={
  /* end of week (after the weekly events): the gala the week after the invitation, the contract beat the week after the first cup */
  weekScene(G,done){const R=G.region;if(!R){done();return;}rgApply(G);rgAllySync(G);const now=gameWeek(G);if(lbWeek(G,done))return;
    /* v1.91.122 (Man): the five celebrate the camp's milestones back home, one a week */
    if(R.msQ&&R.msQ.length){const q=R.msQ.shift(),S=rgMsSteps(G,q);if(S){playScene(S,()=>{save();done();},{bg:RG_MSL[q.k].bg,look:"casual"});return;}}
    /* v1.91.194 (playtest): the opening gala comes before every other regional scene, and no trip leaves before it */
    /* v1.91.201 (Man): the travel button waits until the opening gala has actually been watched; a gala cut short plays again next week */
    if(!R.gala||R.galaDone===0){if(R.galaAbs==null)R.galaAbs=now+1;if(now>=R.galaAbs){R.gala=1;R.galaDone=0;AU.startMusic&&AU.startMusic("hub");playScene(rgGala(G),()=>{R.galaDone=1;save();done();},{bg:"gala",look:"casual"});return;}}
    if(rgKritDue(G)){playScene(rgKritSteps(G),()=>{save();done();},{bg:"camp_day",look:"casual"});return;}
    if(rgClipDue(G)){playScene(rgClipSteps(G),()=>{save();done();},{bg:"camp_day",look:"casual"});return;}
    if(typeof rgRinOfferDue==="function"&&rgRinOfferDue(G)){playScene(rgRinOfferSteps(G),()=>{save();done();},{bg:"camp_day",look:"casual"});return;} /* v1.91.279 (Man): Krerk wants Rin */ /* v1.91.274: the full interview, if the backstage night never came */
    {const hs=rgRelDue(G);if(hs){playScene(hs.steps,()=>{save();done();},{bg:"camp",look:"casual"});return;}}
    /* v1.91.26 (Man): Kru Daeng reminds you to watch tape and train the counter before each regional title bout — no new buttons */
    for(const r of RG_ORDER){const c=R.champ[r],x=c&&c.next;if(!c||c.state!=="series"||!x||x.warned)continue;const left=x.abs-now;if(left<1||left>2)continue;
      const me=G.F[c.fid],cf=G.F[this.champId[r]];if(!me||!cf)continue;const tape=G.scoutAbs&&G.scoutAbs[cf.id]!=null&&now-G.scoutAbs[cf.id]<=8,ok=tape&&me.plan&&me.plan.preset===counterPreset(cf);x.warned=1;if(ok)continue;
      playScene([{n:"coach",t:`王座決定戦まで、あと${left}週：${me.name} 対 ${RG[r].champ} 第${x.n||1}試合`},
        {n:"coach",t:(x.n||1)>1?`地方王者は、二試合続けて同じ戦い方はせん。${tape?"見た映像はまだ使える。だが、見たとおりに練習しておけ":"先に、相手の最新の試合の映像を見てこい"}。それから対策をしっかり練習しろ。試合の週になったら、試合の準備に切り替えればいい`
          :`地方王者は、お祭りの相手とは違う。${tape?"映像はもう見たな":"先に相手の映像を見ろ"}。それから、見たとおりに対策を練習しろ。試合の週になったら、試合の準備に切り替えればいい。そこまで練習しておけば、第一ラウンドから有利だ`}],()=>{save();done();},{bg:"camp",look:"casual"});return;}
    /* v1.91.28 round 12: a champion moves in · a camp girl notices a two-timing champion romance · a champion confesses */
    if(R.joinPend&&now>=R.joinPend.abs){const cid=R.joinPend.cid;delete R.joinPend;const S=this.joinSteps(G,cid),k=S.findIndex(x=>x.t==="今週、シリチャイジムに新しい仲間が増えました");this.joinApply(G,cid);
      const B={baibua:"temple",tabtim:"night",alicia:"camp_hanuman",chaba:"sea"};playScene(S.slice(0,k),()=>playScene(S.slice(k),()=>{save();done();},{bg:"camp",look:"casual"}),{bg:B[cid]||"camp",look:"casual"});return;}
    if(R.twoQ&&now>=R.twoQ.abs){const q=R.twoQ;delete R.twoQ;const g=G.F[q.id];if(g&&g.camp==="player"&&!isAway(G,q.id)&&this.isLovC(G,q.cid)&&RG_TWO[q.id]&&(isPartner(G,q.id)||this.isLovC(G,q.id))){add(G,q.id,"bond",-8);
      playScene([{n:q.id,f:"sad",l:"casual",t:RG_TWO[q.id]},{n:"nar",t:`${g.name}が気づいた。相手は${G.F[q.cid].name}`}],()=>{save();done();},{bg:"camp",look:"casual"});return;}}
    {const cid=this.confDue(G);if(cid){playScene(this.confSteps(G,cid),()=>{save();done();},{bg:"camp_night",look:"casual"});return;}}
    /* v1.91.176 (Man): Kru Daeng warns when the camp is short of the five the Naka night needs */
    if(R.final&&!R.final.won&&!R.final.warn5&&this.finalPool(G).length<NL_ORDER.length){R.final.warn5=1;playScene(rgWarn5(G,this.finalPool(G).length,true),()=>{save();done();},{bg:"camp",look:"casual"});return;}
    if(R.endWarn&&!R.final&&!R.warn5e&&roster(G).length<NL_ORDER.length){R.warn5e=1;playScene(rgWarn5(G,roster(G).length,false),()=>{save();done();},{bg:"camp",look:"casual"});return;}
    const r=(R.cups||[])[0],c=r&&R.champ[r];
    if(r&&!R.c1&&c&&now>=(c.wonAbs||0)+1){R.c1="seen";playScene(rgCup1(G,r),()=>{save();done();},{bg:"camp",look:"casual"});return;}
    {const r2=(R.cups||[])[1],c2=r2&&R.champ[r2];if(r2&&!R.c2&&c2&&now>=(c2.wonAbs||0)+1){R.c2="later";playScene(rgCup2(G),()=>{save();done();},{bg:"camp",look:"casual"});return;}}
    {const r3=(R.cups||[])[2],c3=r3&&R.champ[r3];if(r3&&!R.c3&&c3&&now>=(c3.wonAbs||0)+1){R.c3="seen";playScene(rgCup3(G),()=>{save();done();},{bg:"camp",look:"casual"});return;}}
    {const F=R.final;if(F&&F.won&&!G.tigerRev&&now>=(F.wonAbs||0)+1){G.tigerRev=1;playScene(rgTiger(G),()=>{save();done();},{bg:"camp",look:"casual"});return;}}
    /* v1.91.47 (playtest): a camp that reaches the closing ceremony on the time limit with only one or two cups still gets Krerk's dinner and Pailin's tablet first — the ceremony and the reveal lean on them */
    if(this.closeDue(G)&&!R.c2){R.c2="later";playScene(rgCup2(G),()=>{save();done();},{bg:"camp",look:"casual"});return;}
    if(this.closeDue(G)&&!R.c3){R.c3="seen";playScene(rgCup3(G),()=>{save();done();},{bg:"camp",look:"casual"});return;}
    if(this.closeDue(G)){this.openFinal(G);this.playClose(()=>{this.blackCard(G);save();done();});return;} /* v1.91.20 round 11 */
    done();},
  /* ---------- state helpers ---------- */
  base(G){return ((G.season||1)-1)*52;},
  beltCount(G,r){const b=(G.region.belts||{})[r]||{};return RG[r].prov.filter(p=>b[p]).length;},
  beltTotal(G){return RG_ORDER.reduce((s,r)=>s+this.beltCount(G,r),0);},
  /* the first week the whole camp is free to travel: after the rest week, nobody else booked, not past week 50 */
  tripWeek(G){const R=G.region,from=Math.max(G.week,/* v1.90.17 (Man): a trip can go this very week, so one every week */ (R.nextTripAbs||0)-this.base(G));
    for(let w=from;w<=RG_LAST_WK;w++){if(!G.bookings.some(b=>b.week===w&&G.F[b.a]&&G.F[b.a].camp==="player")&&!this.nearSeries(G,this.base(G)+w))return w;}return null;},
  /* a championship bout is booked within a week of this one (the camp needs its rest week either side) */
  nearSeries(G,abs,skip){return RG_ORDER.some(r=>{const c=G.region.champ[r];return r!==skip&&c&&c.next&&c.next.abs===abs;});},
  riders(G,wk){return roster(G).filter(f=>!f.injury&&!G.bookings.some(b=>b.week===wk&&(b.a===f.id||b.b===f.id)));},

  /* ---------- booking a belt trip ---------- */
  makeOpp(G,dest,me,abs){const r=ROAD_DEST[dest].r,id=`rg_${dest}_${abs}`;if(G.F[id]){G.F[id].rgSty=G.F[id].rgSty||rgBeltSty(r,id);return id;}
    /* a little under your fighter at the first belt, a little over by the sixteenth; the regional style (tilt) is part of that budget, not on top of it */
    const n=this.beltTotal(G),target=RG_LADDER.belt(n),rng=mulberry32((G.seed||1)+stableHash(id)),tilt=RG[r].tilt;
    const f=baseFighter(id,mkNPC(id,this.oppName(G,dest),"X",Math.min(19,Math.round(target-1)),rng,RG_ORDER.indexOf(r)+2)),base={...f.a};
    const setT=T=>{f.a={...base};f.vet=0;for(const [k,v] of Object.entries(tilt))f.a[k]=Math.min(20,f.a[k]+v);liftOpponent(f,T,20);
      for(let i=0;i<80&&ovr(f.a)>T+.05;i++)for(const k in f.a)if(!(k in tilt))f.a[k]=Math.max(1,f.a[k]-.15);};
    f.rg=dest;rgDress(f);f.lvl=RG_LV.belt(n);f.fixLv=1;/* v1.91.290 (Man): fixed levels — province champions Lv.29–37 */f.fatigue=0;f.morale=70;setT(RG_FIX.belt(n)+rgEdB(G,"eb")+rgTierT(G));f.rgT=+(RG_FIX.belt(n)+rgEdB(G,"eb")+rgTierT(G)).toFixed(2);f.rgTier=rgTierK(G);f.camp="quest";f.div="X";f.rg=dest;f.rgSty=rgBeltSty(r,id);rgDress(f);f.sprite="rgp_"+dest;/* v1.89.14: high-level sheet dyed in the province colour */f.color=RG[r].col;f.lvl=RG_LV.belt(n);f.fixLv=1;/* v1.91.290 (Man): fixed levels — province champions Lv.29–37 */f.fatigue=0;f.morale=70;
    G.F[id]=f;syncFighterAges(G);return id;},
  purse(G){const n=this.beltTotal(G),w=Math.round((10000+n*800)*(1+Math.min(G.rep,50)/100)*rgTierPay(G)/100)*100;return {win:w,lose:Math.round(w*.4/100)*100};},
  book(G,dest,fid,now){const R=G.region,D=ROAD_DEST[dest],me=G.F[fid];if(!R||!D||!me)return {ok:false,why:"データが足りない"};
    if(R.trip)return {ok:false,why:"もう予定の旅がある"};const local=!!(R.belts[D.r]||{})[dest];
    const wk=this.tripWeek(G);if(!wk)return {ok:false,why:"今年は、もう旅に出られる週がない"};if(now&&wk!==G.week)return {ok:false,why:`今週はまだ出発できない · 出発できるのは第${wk}週`};
    if(!this.riders(G,wk).some(f=>f.id===fid))return {ok:false,why:`${me.name}は旅に出られない`};
    const abs=this.base(G)+wk,P=roadPlan(G,dest,null,abs);if(G.cash<P.total)return {ok:false,why:"移動費が足りない"};
    const opp=local?this.localOpp(G,dest,me,abs,1):this.makeOpp(G,dest,me,abs),pay=local?this.localPurse(G,1):this.purse(G),bid=`rg${abs}_${dest}`;
    G.bookings.push({id:bid,a:fid,b:opp,week:wk,tier:"region",rounds:3,win:pay.win,lose:pay.lose,region:local?{r:D.r,dest,local:1,lr:1}:{r:D.r,dest},bg:dest==="chanthaburi"?"bg_region_east.webp":`bg_ring_${dest}.webp`});
    G.cash-=P.total;G.offers=(G.offers||[]).filter(o=>o.week!==wk);
    R.trip={abs,season:G.season||1,wk,dest,fid,opp,bid,cost:P.total,car:P.car,fat:P.fat,quick:this.canQuick(G,dest)&&!!R.quickPref,party:this.party(G,fid),noCoach:roadCoachAvail(G)&&!roadCoachIn(G),local:local?1:0};UI.rgNoCoach=false;
    G.log=G.log||[];G.log.push(`遠征を予定：${D.name} 第${wk}週 · 旅費 ${fmt(P.total)}`);return {ok:true,wk,cost:P.total};},
  /* v1.91.76 (Man): the travelling party — the fighter always, then whoever the player picked, capped by the vehicle's seats */
  pairDue(G,dest){const R=G.region,D=ROAD_DEST[dest];if(!R||!D)return null;const tx=R.tx||{},dfr=R.txDefer||{};
    const ds=[dest,...Object.keys(dfr).filter(d=>dfr[d]&&ROAD_DEST[d]&&ROAD_DEST[d].r===D.r)];for(const d of ds)if(RG_PAIR[d]&&RG_TRIPX[d]&&!tx[d]&&rgIn(G,RG_PAIR[d]))return RG_PAIR[d];return null;},
  party(G,fid){const max=roadSeats(G),pick=(UI.rgParty||[]).filter(id=>id!==fid&&G.F[id]&&G.F[id].camp==="player");return [fid,...pick].slice(0,Math.max(max,1));},
  cancel(G){const R=G.region,T=R&&R.trip;if(!T)return false;G.bookings=G.bookings.filter(b=>b.id!==T.bid);G.cash+=T.cost;
    (R.gc=R.gc||[]).push(T.opp);R.trip=null;return true;},

  /* ---------- results + weekly upkeep ---------- */
  flush(G){const R=G.region;if(R)rgApply(G);if(R&&R.joined)this.joinSkills(G);if(R)this.bondSync(G);if(!R||!R.pend||!R.pend.length)return;const done=R.pend.splice(0);
    for(const p of done){const rg=p.region||{},r=rg.r,dest=rg.dest,D=ROAD_DEST[dest];if(rg.nlfinal){if(R.final){R.final.cur=R.final.cur||{};R.final.cur[rg.nlfinal]=p.res||"L";}continue;}if(rg.nlleg){this.legResult(G,rg.nlleg,p);continue;}if(rg.side)continue;if(!D||!RG[r])continue;
      if(rg.series){this.lbAdd(G,p.a,"rc:"+r,p.res,p.stop);this.seriesResult(G,r,p);continue;}
      if(rg.local){const T=R.trip,abs=T&&T.abs!=null?T.abs:gameWeek(G);R.trip=null;R.nextTripAbs=Math.max(R.nextTripAbs||0,abs+RG_TRIP_GAP);(R.gc=R.gc||[]).push(p.b);continue;} /* v1.91.93: the local ring pays a purse, no belt */
      this.lbAdd(G,p.a,"pc:"+dest,p.res,p.stop);
      rgTouch(G,RG_CID[r]);const T=R.trip,abs=T&&T.bid===p.bid?T.abs:gameWeek(G);
      if(p.res==="W"){R.belts[r]=R.belts[r]||{};R.belts[r][dest]=1;if(rgTierOn()){const of=G.F[p.b],tk=(of&&of.rgTier)||rgTierK(G),TD=RG_TIER[tk];if(TD.dust){G.dust=(G.dust||0)+TD.dust;G.log=G.log||[];G.log.push(`✦ 難易度：${TD.n} · 星のかけら +${TD.dust}`);}if(tk==="hard")(R.hardB=R.hardB||{})[dest]=1;}G.log=G.log||[];G.log.push(`${G.F[p.a]?G.F[p.a].name:""}が県王者ベルトを獲得：${D.name}!`);if(G.F[p.a])recordHonor(G,"rgbelt",p.a,G.F[p.a].div,G.week,dest,G.F[p.b]?G.F[p.b].name:this.oppName(G,dest),p.b);rgMsQ(G,{k:"belt1",id:p.a,dest}); /* v1.91.14 (Man): a province belt gets the same ceremony as the main game */
        if(this.beltCount(G,r)===4&&R.champ[r].state==="locked"){rgMsQ(G,{k:"ticket",r});R.champ[r].state="letter";this.champFighter(G,r);
          rgOrg(G,r,`${RG_TITLE[r]}：四つのベルトがそろった`,`シリチャイジムのマネージャー様

貴ジムは${RG[r].name}の四つのベルトをすべてそろえました。${RG[r].champ}（${RG[r].name}王者）との地方王座戦をご案内します。三試合で二勝したほうの勝ち。旅費は主催者が負担します

選手は「試合前 › 四地方王座戦」で選べます`+((t=>t?`\n\n(${t})`:"")(this.tipText(G,r))));rgSay(G,r,`${RG_TITLE[r]}：四つのベルトがそろった`,RG_CH[r].letter);}}
      R.trip=null;R.nextTripAbs=Math.max(R.nextTripAbs||0,abs+RG_TRIP_GAP);(R.gc=R.gc||[]).push(p.b);}},
  /* weekly: post-cup letters and champion chats */
  letters(G){const R=G.region,now=gameWeek(G);R.postDone=R.postDone||{};
    for(const r of RG_ORDER){if(R.post&&R.post[r]!=null&&now>=R.post[r]&&!R.postDone[r]&&RG_POST[r]){R.postDone[r]=1;rgSay(G,r,`手紙 · ${RG[r].champ}`,typeof RG_POST[r]==="function"?RG_POST[r](G):RG_POST[r]);}
      const cid=RG_CID0[r],c=R.champ[r]||{},open=RG_CHAT[cid]&&G.F[cid]&&((R.joined&&R.joined[cid])||c.visit==="done"||c.state==="won"||rgEd(G)>=2);G.chatIn=G.chatIn||{};
      if(open&&!G.chatIn[cid]&&now-((G.chatLastAbs||{})[cid]??-999)>=2&&mulberry32((G.seed||1)+now*31+cid.length)()<.45)G.chatIn[cid]=G.week;}},
  fade(G){const R=G.region,now=gameWeek(G),m=R.meet||{};R.meetT=R.meetT||{};R.miss=R.miss||{};
    for(const r of RG_ORDER){const cid=RG_CID0[r];if(!(m[cid]>0))continue;if(R.meetT[cid]==null){R.meetT[cid]=now;continue;}if(R.joined&&R.joined[cid])continue;
      const gap=now-R.meetT[cid];
      if(gap>=3&&!R.miss[cid]){R.miss[cid]=1;rgSay(G,r,`手紙 · ${RG[r].champ}`,RG_MISS[r]);}
      if(gap>=4){const pk=(R.meetPk||{})[cid]||m[cid],fl=RG_FLOOR.find(t=>pk>=t)||0;if(m[cid]>fl)m[cid]=Math.max(fl,Math.round((m[cid]-.25)*100)/100);}}},
  weekly(G){const R=G.region;rgApply(G);this.lbWeek(G);this.flush(G);this.legendMail(G);this.seriesWeekly(G);this.fade(G);this.letters(G);this.finalWeekly(G);this.joinWeekly(G);this.joinPerks(G);this.loopWeekly(G);const T=R.trip;
    /* a trip whose bout vanished (the week went by, the booking was dropped) is let go */
    if(T&&gameWeek(G)>T.abs&&!G.bookings.some(b=>b.id===T.bid)){(R.gc=R.gc||[]).push(T.opp);R.trip=null;R.nextTripAbs=Math.max(R.nextTripAbs||0,T.abs+RG_TRIP_GAP);}
    const keep=new Set(G.bookings.map(b=>b.b));R.gc=(R.gc||[]).filter(id=>{if(keep.has(id))return true;if(G.F[id]&&(G.F[id].rg||G.F[id].rgLocal))delete G.F[id];return false;});},

  /* ---------- the trip week: drive → bout → hotel → home (round 2) ---------- */
  champId:{north:"baibua",isan:"tabtim",central:"alicia",south:"chaba"},
  hotelBg:{north:"night_north",isan:"night_isan",central:"night_central",south:"night_south"},
  /* v1.91.93 (Man): the local ring — a one-night knockout of up to three local fighters (random names, generic sprites), each a little better, purse per win, a small honour for the night's champion */
  localOpp(G,dest,me,abs,k){const id=`rgl_${dest}_${abs}_${k}`;if(G.F[id])return id;const rng=mulberry32((G.seed||1)+stableHash(id)),T=21.0+.45*(k-1);
    const nm=rgNm({f:Math.floor(rng()*997),k:Math.floor(rng()*97),p:Math.floor(rng()*3)},dest);
    const f=baseFighter(id,mkNPC(id,nm,"X",Math.min(18,Math.round(T-2)),rng,Math.floor(rng()*9)));liftOpponent(f,T,20);
    f.camp="quest";f.div="X";f.rgLocal=1;f.lvl=Math.max(1,(me.lvl||1)-2+k);f.fatigue=0;f.morale=70;G.F[id]=f;syncFighterAges(G);return id;},
  localPurse(G,k){const w=Math.round(2500*k*(1+Math.min(G.rep||0,50)/100)/100)*100;return {win:w,lose:500};},
  localRun(b,T,cb){const D=ROAD_DEST[T.dest],k=(b.region&&b.region.lr)||1,RND=["一回戦","準決勝","決勝"];
    openFight(b,()=>{const R=G.region,L=R.lastRes,res=L&&L.bid===b.id?L.res:null,me=G.F[b.a],bg=b.bg?b.bg.replace(/\.webp$/,"").replace(/^bg_/,""):"camp";
      if(res==="W"&&k<3&&me&&!(me.injury>0)){const opp=this.localOpp(G,T.dest,me,T.abs,k+1),pay=this.localPurse(G,k+1),b2={...b,id:`${b.id}_r${k+1}`,b:opp,win:pay.win,lose:pay.lose,region:{...b.region,lr:k+1}};G.bookings.push(b2);save();
        playScene([{n:"nar",t:`勝ち${RND[k-1]}！リングアナウンサーが発表した · ${D.name} · ${me.name}、進出：${RND[k]}`},{n:"nar",t:`十五分の休憩。次の相手は ${G.F[opp].name} ${k===1?"同じく一回戦の勝者":"今夜の優勝候補の筆頭"} · この試合の賞金 ${fmt(pay.win)}`}],()=>this.localRun(b2,T,cb),{bg,look:"fight"});return;}
      const champ=res==="W"&&k===3;
      if(champ){G.rep=(G.rep||0)+1;R.localWins=R.localWins||{};R.localWins[T.dest]=(R.localWins[T.dest]||0)+1;G.log=G.log||[];G.log.push(`${me?me.name:""}が地元リングの大会で優勝 · ${D.name} 三連勝 · 名声 +1`);save();}
      playScene([{n:"nar",t:champ?`${me.name}が三連勝！地元リングの大会で優勝 · ${D.name}。観客がリングに花輪を投げ入れた · 名声 +1`:
        res==="W"?`${me.name}勝ち${RND[k-1]}。でも痛みがひどく、先生がここまでと決めた。賞金をもらってホテルへ戻る`:`${me.name}は敗退 · ${RND[k-1]}。出場料と、地元の人たちの拍手をもらった`}],cb,{bg,look:"fight"});});},
  trip(b,done){if(b.region&&b.region.series){this.seriesTrip(b,done);return;}
    const R=G.region,T=R&&R.trip&&R.trip.bid===b.id?{...R.trip}:null,dest=b.region&&b.region.dest;rgDress(G.F[b.b]);
    if(!T||!ROAD_DEST[dest]||typeof ROAD==="undefined"){openFight(b,done);return;}
    this.css();const P=roadPlan(G,dest,T.car||null,T.abs);
    /* v1.91.50 (playtest): a quick trip to a region you know — no drive, no hotel menu, no shop; the nights are rest */
    const fight=(cb)=>T.local?this.localRun(b,T,cb):typeof rfBout==="function"?rfBout(b,T,cb):openFight(b,cb); /* v1.91.533: the province champion walks in with her own habit */
    if(T.quick&&this.canQuick(G,dest)){this.arrive(G,T,P,null);fight(()=>{const n=P.nights||0;if(n){for(const f of roadRiders(G))f.fatigue=Math.max(0,(f.fatigue||0)-10*n);}
      G.log=G.log||[];G.log.push(`ジムに帰着。旅先：${ROAD_DEST[dest].name}${n?` · ホテル泊 ${n}泊 疲労 −${10*n}`:""}`);save();done();});return;}
    ROAD.open(dest,{paid:true,plan:P,onArrive:(P2,front)=>{this.arrive(G,T,P2||P,front);window.__rgHotelR=ROAD_DEST[dest].r;const go=()=>this.hotel(b,T,()=>fight(()=>this.night(T,P2||P,1,done))),A=this.firstArrive(G,ROAD_DEST[dest].r,dest),Bp=this.provArrive(G,dest,!!A);T.fa=A?1:0;
      const goB=()=>Bp?playScene(Bp,go,{bg:RG_RBG[ROAD_DEST[dest].r],look:"casual"}):go();
      if(A){playScene(A,goB,{bg:"gas_station",look:"casual"});}else goB();}});},
  /* v1.91.121 (Man): off-schedule fight — the call, the choice to go, then bout after bout */
  sideRun(T,X,done){const R=G.region,r=ROAD_DEST[T.dest].r,S=R.side[r];S.triedAbs=T.abs;rgTouch(G,X.cid);
    let go=0;playScene([...X.intro(G,ROAD_DEST[T.dest]),{n:"nar",t:"どうする？",choice:[{t:X.go,fx:()=>{go=1;}},{t:X.no,then:X.noT(G)}]}],()=>{
      if(!go){save();done();return;}
      playScene(X.arrive(G),()=>this.sideBout(T,X,0,done),{bg:X.bg,look:"casual"});},{bg:this.hotelBg[r],look:"casual"});},
  sideBout(T,X,i,done){const R=G.region,r=ROAD_DEST[T.dest].r,S=R.side[r],N=X.foes.length,F=X.foes[i],K=QK[F.qk];
    const P=T.party||null,riders=roster(G).filter(f=>(!P||P.includes(f.id))&&!(f.injury>=3)).sort((a,b)=>(a.fatigue||0)-(b.fatigue||0));
    const fin=(won)=>{if(won){S.won=1;R.sideN=(R.sideN||0)+1;G.rep=(G.rep||0)+1;G.log=G.log||[];G.log.push(`${X.title} · 勝ち抜き ${N}試合 · 名声 +1`);}
      const end=()=>{if(won&&X.done)X.done(G,S.how);save();done();};playScene(won?X.win(G):X.lose(G),()=>{if(won&&X.after)X.after(G,T,end);else end();},{bg:X.bg,look:"casual"});};
    if(!riders.length){fin(false);return;}
    let pick=null;
    playScene([{n:"npc",who:K.name,t:F.t},{n:"nar",t:`予定外の試合 第${i+1}試合/${N} · 誰を出す？`,choice:[
      ...riders.slice(0,4).map(f=>({t:`派遣：${f.name} （疲労 ${Math.round(f.fatigue||0)})`,fx:()=>{pick=f.id;}})),
      {t:"いったん引いて、また来る",then:[{n:"nar",t:"ジムのみんなは車へ引き上げた。ならず者たちの笑い声が、後ろから追いかけてくる"}]}]}],()=>{
      if(!pick){fin(false);return;}
      (T.sideFought=T.sideFought||[]).push(pick);const me=G.F[pick],inj=me.injury||0,opp=makeQ(G,F.qk,pick,`side_${r}_${T.abs}_${i}`);
      const b={id:`rgs${T.abs}_${r}_${i}`,a:pick,b:opp,week:G.week,tier:"quest",rounds:3,win:0,lose:0,region:{r,side:1},bg:X.ring,title:X.title};
      openFight(b,()=>{me.injury=inj;const L=R.lastRes,res=L&&L.bid===b.id?L.res:null;save();
        if(res!=="W"){fin(false);return;}
        if(i+1>=N){fin(true);return;}
        playScene([{n:"nar",t:`${me.name}の勝ち！ ${(X.between||[])[i]||""}`}],()=>this.sideBout(T,X,i+1,done),{bg:X.bg,look:"casual"});});},{bg:X.bg,look:"casual"});},
  /* v1.91.114 (Man): the champion meets the camp the first time it reaches each of her belt provinces (after her first-arrival scene, only the province part) */
  provArrive(G,dest,after){const R=G.region,D=ROAD_DEST[dest];if(!R||!D||!RG_PROV[dest])return null;R.provMet=R.provMet||{};if(R.provMet[dest])return null;
    const cid=RG_CID[D.r];if(R.joined&&R.joined[cid])return null;R.provMet[dest]=1;rgTouch(G,cid);const S=RG_PROV[dest](G,D);return after?S.body:[...S.meet,...S.body];},
  /* v1.91.76 (Man): drive → hotel → "head for the ring" → the bout */
  hotel(b,T,go,again){const D=ROAD_DEST[T.dest],me=G.F[b.a],op=G.F[b.b];if(!me||!op){go();return;}
    const girls=roadRiders(G).filter(f=>CANON_IDS.includes(f.id)).sort((a,b2)=>(b2.bond||0)-(a.bond||0)),menu=this.hotelMenu(T,D,girls,1,true);
    const intro=again?[]:[{n:"nar",t:`ホテルにチェックイン · ${D.name}。みんなが荷物を置いた。${me.name}は、ベッドの端で黙ってバンテージを巻いている`},
      T.local?{n:"nar",t:`この旅は遊びに来た。でも今夜は、地元のリングで大会がある。場所は${D.name}。地元の選手八人の勝ち抜き戦で、三連勝した人が今夜の王者。${me.name}は、もう申し込んである`}:
      roadCoachIn(G)?{n:"coach",t:`今夜の相手は${op.name}、県王者だ。地元の客の前で戦う。歓声に浮き足立つなよ`}:{n:"nar",t:`今夜の相手は${op.name}、県王者だ。地元の客の前で戦う。クルー・デーンから電話で一言。「歓声に浮き足立つなよ」`}];
    playScene([...intro,{n:"nar",t:"試合までまだ時間がある。何をする？",choice:menu}],()=>{save();
      if(T.goShop){T.goShop=0;this.shop(T,()=>this.hotel(b,T,go,1),1,1);return;}
      if(T.menuBack){T.menuBack=0;this.hotel(b,T,go,1);return;}
      T.goRing=0;playScene([{n:"nar",t:RG_TO_RING[(G.region.ringN=(G.region.ringN||0)+1)%RG_TO_RING.length]}],()=>go(),{bg:"hotel_room",look:"casual"});},{bg:"hotel_room",look:"casual"});},
  /* the first trip into a region: its champion comes to meet the camp on the way in */
  firstArrive(G,r,dest){const R=G.region;R.arrived=R.arrived||{};if(R.arrived[r]||!RG_ARRIVE[r])return null;R.arrived[r]=1;rgTouch(G,RG_CID[r]);return RG_ARRIVE[r](G,ROAD_DEST[dest]);},
  /* road fatigue for everyone on board (the fighter only half: the corner keeps her off her feet) · the shotgun seat is a small moment */
  arrive(G,T,P,front){window.__rgHotelR=(ROAD_DEST[T.dest]||{}).r||window.__rgHotelR;const fat=P.fat||0;for(const f of roadRiders(G)){const k=f.id===T.fid?.5:1;f.fatigue=Math.min(100,(f.fatigue||0)+Math.round(fat*k));}
    if(front&&G.F[front]){add(G,front,"bond",1);G.F[front].morale=Math.min(100,(G.F[front].morale||0)+2);}
    G.log=G.log||[];G.log.push(`ジムのみんなが到着 · ${ROAD_DEST[T.dest].name} · 疲労 +${fat}`);},
  /* night n of the trip. Far trips stay over (1–2 nights); a day trip may stay one extra night if you pay for the rooms */
  night(T,P,n,done){const D=ROAD_DEST[T.dest],r=D.r,nights=P.nights||0;
    if(T.won==null){const L=G.region&&G.region.lastRes;T.won=L&&L.res==="W"&&(!T.bid||!L.bid||L.bid===T.bid)?1:0;}
    /* after the cup: the champion's private night takes the place of the first hotel night (even on a day trip) */
    if(T.cupNight&&n===1){playScene(RG_CH[r].night(G,T),()=>{T.cupNight=0;this.night(T,P,2,done);},{bg:RG_CH[r].nightBg,look:"casual"});return;}
    /* v1.91.121 (Man): her trouble comes first — the off-schedule fight takes the first night */
    if(n===1&&!T.sideSeen){const X=rgSideDue(G,T);if(X){T.sideSeen=1;this.sideRun(T,X,()=>this.night(T,P,n,done));return;}}
    /* v1.91.533 (Man): one folk bout per region, the first night after two belts there */
    if(n===1&&typeof rfDue==="function"){const Q=rfDue(G,T);if(Q){rfRun(T,Q,()=>this.night(T,P,n,done));return;}}
    {const tx=G.region.tx=G.region.tx||{},dfr=G.region.txDefer=G.region.txDefer||{};
      /* v1.91.78 (Man): a province's pair scene waits until her girl rides along — on this trip or a later one in the same region */
      const ready=d=>RG_TRIPX[d]&&!tx[d]&&(!RG_PAIR[d]||rgInT(G,RG_PAIR[d])||!rgIn(G,RG_PAIR[d]));
      let key=null;if(n===1&&!T.series){if(RG_TRIPX[T.dest]&&!tx[T.dest]){if(ready(T.dest))key=T.dest;else dfr[T.dest]=1;}
        if(!key)key=Object.keys(dfr).find(d=>dfr[d]&&ROAD_DEST[d]&&ROAD_DEST[d].r===r&&ready(d))||null;}
      if(key){const X=RG_TRIPX[key];tx[key]=1;delete dfr[key];rgTouch(G,RG_CID[r]);playScene(X.steps(G,T),()=>this.night(T,P,n,done),{bg:X.bg,look:"casual"});return;}}
    if(n>nights){if(nights===0&&n===1&&!T.extra&&!T.series){const rooms=Math.ceil((P.people||roadRiders(G).length)/2),cost=rooms*ROAD_ROOM;
        playScene([{n:"nar",t:`ここ、${D.name}での試合が終わった。みんな車の横に立って待っている`,choice:[
          {t:"そのままジムへ帰る",then:[{n:"nar",t:"車は町を出た。県境を越える前に、もう全員眠っていた"}]},
          {t:`もう一泊遊んでいく（宿泊費 ${fmt(cost)})`,fx:G2=>{if(G2.cash<cost){T.extraNo=1;return;}G2.cash-=cost;T.extra=1;}}]}],
          ()=>{if(T.extra)this.night(T,{...P,nights:1},1,done);else{if(T.extraNo)toast("宿泊費が足りない。先にジムへ帰ろう");this.home(T,done);}},{bg:this.hotelBg[r],look:"casual"});return;}
      return this.home(T,done);}
    /* v1.91.122 (Man): a quiet moment with the camp's own girls — at most one a trip, each moment once */
    if(!T.backShop&&!T.warmed&&(rgWarmTied(G,T)||Math.random()<(G.region.warmP!=null?G.region.warmP:.55))){T.warmed=1;const w=rgWarmPick(G,T);if(w){G.region.warm[w.id]=1;save();
      playScene(w.s(G,D,T),()=>this.night(T,P,n,done),{bg:w.bg==="night"?this.hotelBg[r]:w.bg,look:"casual"});return;}}
    const girls=roadRiders(G).filter(f=>CANON_IDS.includes(f.id)).sort((a,b)=>(b.bond||0)-(a.bond||0));
    const choice=this.hotelMenu(T,D,girls,n,false);
    const oddL=RG_ODD[r]||[],oddOn=!T.backShop&&oddL.length&&girls.length&&Math.random()<.4,odd=oddOn?oddL[Math.floor(Math.random()*oddL.length)]:null,og=girls.length?girls[Math.floor(Math.random()*girls.length)]:null,
      oddStep=odd&&og?[{inject:G2=>{const X=RG_ODD_FX[odd.fx]||RG_ODD_FX.none;X[1](G2);return [{n:"nar",t:odd.t.replace(/\{g\}/g,og.name)+(X[0]?` · ${X[0]}`:"")}];}}]:[];
    const back=T.backShop;T.backShop=0;
    playScene([...(back?[]:[{n:"nar",t:nights>1?`第${n}夜 · ${D.name}`:`今夜の宿泊地：${D.name}`}]),...oddStep,{n:"nar",t:"今夜は何をする？",choice}],()=>{
      /* v1.91.78 (Man): the hotel souvenir shop — buy as many as you like, the night is still yours */
      if(T.goShop){T.goShop=0;this.shop(T,()=>{T.backShop=1;this.night(T,P,n,done);},1,1);return;}
      if(T.menuBack){T.menuBack=0;T.backShop=1;this.night(T,P,n,done);return;}this.night(T,P,n+1,done);},{bg:this.hotelBg[r],look:"casual"});},
  /* v1.91.82 (Man): the hotel menu in layers — go out ▸ pick who · go out with the champion · rest at the hotel · souvenirs · (before the bout) straight to the ring */
  hotelMenu(T,D,girls,n,pre){const r=D.r,cid=this.champId[r],C=RG[r],top=girls[0],back={t:"◂ 戻る",fx:()=>{T.menuBack=1;}};
    const outs=[...girls.map(g=>({t:`一緒に行く：${g.name}`,fx:G2=>{add(G2,g.id,"bond",2);g.morale=Math.min(100,(g.morale||0)+4);},then:[{n:g.id,f:"happy",l:"casual",t:this.girlLine(g.id,D.name)}]})),
      ...(RG_OUT[T.dest]&&girls.length?[{t:`みんなで行く：${RG_OUT[T.dest].t}`,fx:G2=>{for(const f of roadRiders(G2))f.morale=Math.min(100,(f.morale||0)+3);add(G2,girls[0].id,"bond",1);},then:[{n:"nar",t:RG_OUT[T.dest].l.replace(/\{g\}/g,girls[n%girls.length].name)+" · 士気 +3"}]}]:[]),back];
    /* v1.91.343 (Man): ask the local kru for a wai khru posture — once a trip, only after the camp has won here */
    const ramO=!pre&&!T.ramDone&&typeof ramLocalOffer==="function"?ramLocalOffer(G,T.dest):null;
    const ramOpt=ramO?[T.won?{t:`ワイクルーの型を習いに行く：${ramO.kru}`,fx:()=>{T.ramDone=1;},then:ramLocalSteps(G,T.dest,ramO,girls)}
      :{t:`ワイクルーの型を習いに行く：${ramO.kru}（先にここの試合に勝つこと）`,then:[{n:"npc",who:ramO.kru,t:"どこのジムだか知らんが、まだ腕前も見とらん… この町のリングで勝ってから、話しに来い"},{n:"nar",t:"先に"+((ROAD_DEST[T.dest]||{}).name||"この県")+"の試合に勝たないと、先生は教えてくれない"}],fx:()=>{T.menuBack=1;}}]:[];
    return [
      ...ramOpt,
      ...(outs.length>1?[{t:`遊びに行く：${D.name} ▸`,then:[{n:"nar",t:"誰を誘う？",choice:outs}]}]:[]),
      {t:`一緒に出かける：${C.champ}（王者：${C.name})`,fx:G2=>{rgMeet(G2,cid,3);this.dateMark(G2,cid,T.dest);},
        then:[...this.dateLines(cid,D,T.dest),...rgJealStep(G,C.champ,3)]},
      {t:"ホテルで休む（疲労 −10）",fx:G2=>{for(const f of roadRiders(G2))f.fatigue=Math.max(0,(f.fatigue||0)-10);},then:[{n:"nar",t:pre?"会場へ行く時間まで、みんな部屋で休んだ · 疲労 −10":"みんな早くに寝て、朝にはすっきりした · 疲労 −10"}]},
      ...(pre?[]:[{t:"ホテルの駐車場で軽く練習する",fx:G2=>{for(const f of roadRiders(G2)){f.exp=(f.exp||0)+6;f.fatigue=Math.min(100,(f.fatigue||0)+2);}},then:[{n:"nar",t:"駐車場の灯りの下でミットを蹴っていたら、ホテルの守衛さんが見に来た · 経験 +6"}]}]),
      {t:`🛍 お土産を買う${D.name}（時間はかからない）`,fx:()=>{T.goShop=1;}},
      ...(pre?[{t:"そのまま会場へ ▸",fx:()=>{T.goRing=1;}}]:[])];},
  home(T,done){window.__rgHotelR=null;const R=G.region;R.shopSeen=R.shopSeen||{};if(!T.shopDone){T.shopDone=1;if(!R.shopSeen[T.dest]){R.shopSeen[T.dest]=1;this.shop(T,()=>this.home(T,done),1);return;}} /* v1.91.166 (Man): the roadside shop stop only the first time per province — the hotel shop stays open every trip */G.log=G.log||[];G.log.push(`ジムに帰着。旅先：${ROAD_DEST[T.dest].name}`);save();done();},
  /* v1.89.23: the souvenir shop on the way out of town — the only place regional souvenirs are sold; keep buying until you get back on the bus */
  shopIntro:{north:"帰り道、車は道ばたのお土産屋に寄った。サー紙の傘が列になって吊られ、美しい織物が木の机にたたんで置いてある",
    isan:"町を出る前、車は県の絹織物センターに寄った。三角枕が山のように積まれ、プレーワーの絹がガラスの棚に掛かっている",
    central:"帰る前、車は道ばたの工芸店に寄った。壁からコーンの仮面がにらみ、棚にはベンジャロンの器が並んでいる",
    south:"町を出る前、車は海辺のお土産屋に寄った。店先に影絵人形が透けて吊られ、ガラスの棚には真珠が置いてある"},
  shop(T,next,first,hotel){const r=ROAD_DEST[T.dest].r,L=SOUV_IDS.filter(k=>GIFTS[k].souv===r&&(!GIFTS[k].pv||GIFTS[k].pv===T.dest)).sort((a,b)=>(GIFTS[b].pv?1:0)-(GIFTS[a].pv?1:0));if(!L.length){next();return;}
    G.souv=G.souv||{};const st={};
    const choice=[...L.map(k=>({t:`買う：${GIFTS[k].name} (${fmt(GIFTS[k].price)}${G.souv[k]?` · 所持 ${G.souv[k]}`:""})`,
        fx:G2=>{if(G2.cash<GIFTS[k].price){st.no=1;return;}G2.cash-=GIFTS[k].price;G2.souv=G2.souv||{};G2.souv[k]=(G2.souv[k]||0)+1;st.got=k;}})),
      {t:hotel?"もういい、部屋に戻る":first?"買わずに、車でジムへ帰る":"もういい、車でジムへ帰る",fx:()=>{st.end=1;}}];
    const pv=L.find(k=>GIFTS[k].pv),head=hotel&&first?[{n:"nar",t:`ホテルの隣のお土産屋は、まだ灯りがついている${pv?` ${GIFTS[pv].name}の名物${ROAD_DEST[T.dest].name}が、店先に並んでいる`:""}`}]:first?[{n:"nar",t:this.shopIntro[r]},{n:"nar",t:"お土産は少し高いが、女の子たちの心をぐっとつかめる · 買っておいて、あとで渡してもいい（こういう店は旅先だけ）"}]:[];
    playScene([...head,{n:"nar",t:first?"何か買って帰る？":"ほかに買う？",choice}],()=>{
      if(st.end){next();return;}if(st.no)toast("お金が足りない");if(st.got)toast(`購入：${GIFTS[st.got].name} · 「ジム › お土産」で渡せる`);this.shop(T,next,0,hotel);},{bg:this.hotelBg[r],look:"casual"});},
  /* v1.91.114 (Man): her own night the first time in each province, then her usual nights in turn */
  dateMark(G,cid,dest){const R=G.region;R.dated=R.dated||{};if(RG_DATE[dest]&&!R.dated[dest]){R.dated[dest]=1;return;}R.dateN=R.dateN||{};R.dateN[cid]=(R.dateN[cid]||0)+1;},
  dateLines(cid,D,dest){const R=G.region;if(dest&&RG_DATE[dest]&&!(R.dated||{})[dest])return RG_DATE[dest](G);const P=RG_DATEP[cid];if(P&&P.length)return P[((R.dateN||{})[cid]||0)%P.length](G);
    const L={
    baibua:[{n:"baibua",f:"flustered",l:"casual",t:`今夜の歩行者天国は、人が多いですね… はぐれそうになったら、私の袖、つかんでもいいですよ`},{n:"nar",t:"バイブアは、マネージャーが追いつけるようにゆっくり歩いた。手が何度もぶつかりそうになった。でも、どちらも何も言わなかった"}],
    tabtim:[{n:"tabtim",f:"happy",l:"casual",t:"ソムタム食べに行こうよ！ここ、すっごくおいしいんだ… あはははは、辛くて涙が出てきた"},{n:"nar",t:"タプティムの笑い声が店じゅうに響く。でも、マネージャーがティッシュを差し出すと、少しのあいだ黙り込んだ"}],
    alicia:[{n:"alicia",f:"flustered",l:"casual",t:"誤解しないでくださいね。一緒に歩いてくれる人がほしかっただけです。今夜は、カメラも切ってあります…"},{n:"nar",t:"アリシアは一晩中スマホを伏せて置き、一度も手に取らなかった"}],
    chaba:[{n:"chaba",f:"happy",l:"casual",t:"…夜の海、きれい"},{n:"nar",t:"チャバーはもう何も言わなかった。でも、水が足首に届くまで、隣に立っていた"}]};
    return L[cid]||[{n:"nar",t:`夜の散歩 · ${D.name}`}];},
  jealLine(id,champ){const L={kati:`マネージャーさん、一緒に歩いてきたの、${champ}さんですか… いえ、私、聞いてません`,mali:`マリ、見ましたよ～一緒だったの、${champ}さんですよね… マリも行きたかったです`,
    rin:`一緒に行く：${champ}さんと二時間十二分。計っていたわけじゃありません。たまたま時計を見ただけです`,ploy:`一緒に行く：${champ}さんと行ってきたんだ。いいじゃない …なんでこっちに聞くの`,fah:`ふーん、${champ}と行ってきたんだ！ファー、すねてないから！ただ…お腹すいただけ！`};return L[id]||"…";},
  girlLine(id,city){const L={kati:`今夜の市場、${city}はお菓子がいっぱいですね… 私に一つ買ってもらえませんか。本当に一つだけです`,mali:`${city}の夜、すごくきれいです～マリを連れてきてくれて、ありがとうございます。ずっと覚えてますね`,
    rin:`おいしいお店をメモしておきました。${city}で三軒です。まず一軒目に行きましょう。時間はちょうど足ります`,ploy:`連れてきてなんて頼んでないよ …でも、ありがとう`,fah:`${city}って、変わった食べ物だらけ！ファー、全部試すから。あんたのおごりね！`};return L[id]||`今夜の${city}、楽しいね`;},

  /* ---------- the championship series: 3 bouts, first to 2 wins (round 3) ---------- */
  /* the champion as a fighter: her own sheet, special move and perk; sized against your fighter before every bout */
  champFighter(G,r,me){this.treeInit();const C=RG[r],H=RG_CH[r],id=this.champId[r];let f=G.F[id];
    if(!f){const rng=mulberry32((G.seed||1)+stableHash(id));f=baseFighter(id,mkNPC(id,C.champ,"X",14,rng,RG_ORDER.indexOf(r)+2));
      Object.assign(f,{name:C.champ,nick:C.nick,color:C.col,canon:true,camp:"region",div:"X",fatigue:0,injury:0,morale:75});G.F[id]=f;syncFighterAges(G);}
    const NC=G.region.nc&&G.region.nc[r];f.pfx=H.perk.fx;f.canon=!NC;f.camp="region";if(NC){f.sprite="rgp_"+NC.home;f.color=C.col;f.name=C.champ;}
    if(me){const cups=(G.region.cups||[]).length,c=G.region.champ[r],ceil=RG_LADDER.champ(cups,c.tries),tilt=C.tilt;
      f.lvl=RG_LV.champ(cups);f.fixLv=1/* v1.91.290 (Man): regional champions Lv.39–45 */;f.fatigue=0;f.injury=0;f.morale=75;
      /* re-fit only when your fighter or the stakes changed (this runs before every bout) */
      const key=[cups,c.tries||0,rgEd(G)].join("|");
      if(f.rgKey!==key){const setT=T=>{f.vet=0;for(const k in f.a)f.a[k]=Math.max(1,Math.min(20,T-.6));for(const [k,v] of Object.entries(tilt))f.a[k]=Math.min(20,f.a[k]+v);
          liftOpponent(f,T,20);for(let i=0;i<80&&ovr(f.a)>T+.05;i++)for(const k in f.a)if(!(k in tilt))f.a[k]=Math.max(1,f.a[k]-.12);};
        const T=RG_FIX.champ(cups,c.tries)+rgEdB(G,G.region.nc&&G.region.nc[r]?"nb":"cb")-(RG_SK_ADJ[r]||0)-(RG_SK_CUP[r]||0)*Math.min(3,cups)+rgTierT(G);c.tier=rgTierK(G); /* a lost series makes the rematch a little easier (v1.90.14) */setT(T);f.rgT=+T.toFixed(2);f.rgKey=key;}
      /* her tree is built at a fixed level (35 + cups, max 37) — never from your fighter's level, so heavy and casual players meet the same champion (v1.90.21 rule) */
      {const tl=RG_CH_SKLV+Math.min(2,cups);if(f.rgSkLv!==tl&&hasTree(id)){const lv=f.lvl;f.lvl=tl;this.autoLearn(G,id);f.lvl=lv;f.rgSkLv=tl;}}}
    return f;},
  seriesPurse(G){const cups=(G.region.cups||[]).length,w=Math.round((30000+cups*6000)*(1+Math.min(G.rep,50)/100)*rgTierPay(G)/100)*100;return {win:w,lose:Math.round(w*.4/100)*100};},
  /* the first week from `from` that suits a championship bout: weeks 1–50, the camp home and rested, no other trip next to it */
  spot(G,r,from){const c=G.region.champ[r],T=G.region.trip;
    for(let abs=Math.max(from,gameWeek(G)+1),i=0;i<80;abs++,i++){const season=Math.floor((abs-1)/52)+1,wk=abs-(season-1)*52;if(wk<2||wk>RG_LAST_WK)continue;
      if(T&&T.abs===abs)continue;if(this.nearSeries(G,abs,r))continue;
      if(season===(G.season||1)&&G.bookings.some(b=>b.week===wk&&G.F[b.a]&&G.F[b.a].camp==="player"))continue;
      return {abs,season,wk};}return null;},
  schedule(G,r,from){const c=G.region.champ[r],s=this.spot(G,r,from);if(!s){c.next=null;return null;}
    c.next={...s,bid:`rgc_${r}_${s.abs}`,n:(c.n||0)+1};this.ensureBooking(G,r);return c.next;},
  ensureBooking(G,r){const c=G.region.champ[r],x=c.next;{const cf=G.F[this.champId[r]];if(x&&cf&&RG_CH[r].sty)cf.rgSty=RG_CH[r].sty[Math.min(2,Math.max(1,x.n||1)-1)];}if(!x||x.season!==(G.season||1)||x.wk<G.week||G.bookings.some(b=>b.id===x.bid))return;
    const me=G.F[c.fid];if(!me||me.camp!=="player")return;const cid=this.champId[r];this.champFighter(G,r,me);const pay=this.seriesPurse(G);
    G.bookings.push({id:x.bid,a:c.fid,b:cid,week:x.wk,tier:"region",rounds:5,win:pay.win,lose:pay.lose,region:{r,dest:RG[r].fin,series:x.n},bg:`bg_region_${RG_CH[r].ring}.webp`});
    G.offers=(G.offers||[]).filter(o=>o.week!==x.wk);},
  /* the letter came: pick the fighter who carries the whole series */
  startSeries(G,r,fid){const c=G.region.champ[r],me=G.F[fid];if(!c||c.state!=="letter"||!me||me.camp!=="player")return {ok:false,why:"選手を選べない"};
    if(this.overTime(G))return {ok:false,why:"今回の四地方王座戦は時間切れ · 次の大会でまた挑戦できます"};
    Object.assign(c,{state:"series",fid,w:0,l:0,n:0,next:null,bo:(c.tries||0)>=1?1:3}); /* v1.91.166 (Man): a rematch after a lost series is one deciding bout */this.champFighter(G,r,me);
    const s=this.schedule(G,r,gameWeek(G)+1);if(!s){c.state="letter";c.fid=null;return {ok:false,why:"今年は、王座戦に足りる週が残っていない"};}
    G.log=G.log||[];G.log.push(`${RG_TITLE[r]}: ${me.name} vs ${RG[r].champ} · 第1試合 第${s.wk}週${s.season!==(G.season||1)?` （来年）`:""}`);
    return {ok:true,s};},
  seriesResult(G,r,p){const R=G.region,c=R.champ[r];if(!c||c.state!=="series")return;rgTouch(G,RG_CID[r]);const abs=c.next?c.next.abs:gameWeek(G),me=G.F[c.fid];
    c.n=(c.n||0)+1;if(p.res==="W")c.w++;else if(p.res==="L")c.l++;c.next=null;R.nextTripAbs=Math.max(R.nextTripAbs||0,abs+RG_TRIP_GAP);G.log=G.log||[];
    const need=c.bo===1?1:2;if(c.w>=need){c.state="won";c.wonAbs=abs;if(rgTierOn()&&c.tier){const TD=RG_TIER[c.tier];if(TD&&TD.dust)G.dust=(G.dust||0)+TD.dust*3;if(c.tier==="hard")(R.hardC=R.hardC||{})[r]=1;}if(me)G.lastBig={a:me.id,b:this.champId[r],win:"A",wk:G.week,absWeek:gameWeek(G),shown:false,cup:r,cupName:RG[r].name}; /* v1.91.166 (Man): a regional title always gets the village news + aunties */(R.post=R.post||{})[r]=abs+1;R.cups=R.cups||[];if(!R.cups.includes(r))R.cups.push(r);G.cash+=RG_CUP_PRIZE;G.rep+=4;
      if(me){G.honors=G.honors||[];const key=`${G.season||1}:rg_${r}:${me.div}::${me.id}`;if(!G.honors.some(h=>h.key===key))G.honors.push({key,season:G.season||1,week:G.week,id:me.id,div:me.div,kind:"rg_"+r,opp:`${RG[r].champ} · 勝利 ${c.w}-${c.l}`});}
      /* v1.91.120 (Man): all four regional cups = national level — every fighter who won a cup this edition gets it in the hall */
      if(R.cups.length>=4&&!R.natDone){R.natDone=1;G.honors=G.honors||[];const ws=new Set();for(const h of G.honors)if(/^rg_/.test(h.kind)&&!(h.season&&((h.season-1)*52+(h.week||1))<(R.startAbs||0)))ws.add(h.id);
        for(const id of ws){const k=`${G.season||1}:rgnat:${rgEd(G)}::${id}`;if(!G.honors.some(h=>h.key===k))G.honors.push({key:k,season:G.season||1,week:G.week,id,div:(G.F[id]||{}).div,kind:"rgnat",opp:"4つのトロフィー · 四地方王座戦"});}}
      rgMsQ(G,{k:["cup1","cup2","cup3","nat"][Math.min(3,R.cups.length-1)],id:me?me.id:null,r});rgMeet(G,this.champId[r],4);R.just={r,kind:"cup",res:p.res,w:c.w,l:c.l};
      G.log.push(`${HONOR_LABEL["rg_"+r]}: ${me?me.name:""} ${c.w}-${c.l} ${RG[r].champ} · 賞金 ${fmt(RG_CUP_PRIZE)}`);return;}
    if(c.l>=need){c.state="lost";c.tries=(c.tries||0)+1;c.letterAbs=abs+1;R.just={r,kind:"lost",res:p.res,w:c.w,l:c.l};
      G.log.push(`${RG_TITLE[r]}: ${RG[r].champ}が王座を防衛 ${c.l}-${c.w}`);return;}
    R.just={r,kind:"bout",res:p.res,w:c.w,l:c.l,n:c.n};const s=this.schedule(G,r,abs+2); /* v1.90.17 (Man): bouts two weeks apart */
    /* between bout 1 and bout 2 the champion drops by the camp (round 4) — missed if bout 2 comes first */
    if(c.n===1&&!c.visit){c.visit="due";rgSay(G,r,`${RG[r].champ}がジムに遊びに来る`,(RG_VISITMSG[RG_CID0[r]]&&!(G.region.nc&&G.region.nc[r])?RG_VISITMSG[RG_CID0[r]]:`${RG[r].champ}から知らせが来た。第2試合の前に、ジムへ遊びに来るそうだ`)+`

（「試合前 › 四地方王座戦」で迎えられる · 第2試合の前まで）`);}
    else if(c.n>=2&&c.visit==="due")c.visit="missed";
    G.log.push(`${RG_TITLE[r]} 第${c.n}試合: ${p.res==="W"?"勝ち":p.res==="L"?"負け":"引き分け"} · スコア ${c.w}-${c.l}${s?` · 次の試合 第${s.wk}週`:""}`);},
  /* weekly: a hurt fighter gets the bout moved, a dropped bout is rescheduled, a lost series sends a new letter later */
  seriesWeekly(G){const R=G.region,now=gameWeek(G);
    {const n=(R.cups||[]).length;if(!R.close&&!R.endWarn&&n>=1&&n<4&&now>=(R.startAbs||0)+130){R.endWarn=1; /* v1.91.47: half a year of warning before the time limit */
      addMail(G,{kind:"letter",tone:"naka",from:"ナーガ・エナジードリンク",title:"四地方王座戦：残り約半年",body:"シリチャイジムのマネージャー様\n\n今回の四地方王座戦は、あと半年ほどで幕を閉じます。それ以降、地方王座への新しい挑戦状は届きません。途中の対戦は最後まで行い、その後バンコクで閉会式を開きます\n\n残りのトロフィーは、時間切れの前にどうぞ\n\nナーガ・エナジードリンク · ナーガを飲めば、いくらでも戦える！"});}}
    for(const r of RG_ORDER){const c=R.champ[r];if(!c)continue;
      if(c.state==="lost"&&now>=(c.letterAbs||0)&&!this.overTime(G)){c.state="letter";c.fid=null;c.w=0;c.l=0;c.n=0;
        rgOrg(G,r,`${RG_TITLE[r]}：新たな挑戦状`,`シリチャイジムのマネージャー様

${RG[r].champ}（${RG[r].name}王者）が地方王座への挑戦を再び受け付けます · 再戦は一試合で決着 · 選手は「試合前 › 四地方王座戦」で選べます`+((t=>t?`\n\n(${t})`:"")(this.tipText(G,r))));rgSay(G,r,`${RG_TITLE[r]}：新たな挑戦状`,RG_CH[r].again);continue;}
      if(c.state!=="series")continue;const me=G.F[c.fid];
      if(!me||me.camp!=="player"){G.bookings=G.bookings.filter(b=>!(c.next&&b.id===c.next.bid));Object.assign(c,{state:"letter",fid:null,w:0,l:0,n:0,next:null});continue;}
      const x=c.next;
      if(!x){this.schedule(G,r,now+1);continue;}
      const booked=G.bookings.find(b=>b.id===x.bid),pend=(R.pend||[]).some(p=>p.bid===x.bid);
      if(x.abs<now&&!booked&&!pend){this.postpone(G,r,now+2,"試合が予定どおり行われなかった");continue;}
      if(x.abs===now&&me.injury>0){G.bookings=G.bookings.filter(b=>b.id!==x.bid);this.postpone(G,r,now+me.injury+1,`${me.name}はまだケガが治っていない`);continue;}
      this.ensureBooking(G,r);}},
  postpone(G,r,from,why){const c=G.region.champ[r];c.next=null;const s=this.schedule(G,r,from);
    rgOrg(G,r,`試合延期：${RG_TITLE[r]}`,`${why} · 主催者が延期 第${(c.n||0)+1}試合${s?` → 第${s.wk}週に変更${s.season!==(G.season||1)?` （来年）`:""}`:""}`);rgSay(G,r,`試合延期：${RG_TITLE[r]}`,RG_CH[r].wait);},
  /* the championship trip: drive (paid by the sponsor) → the champion before the bell → the bout → cup or hotel → home */
  seriesTrip(b,done){const r=b.region.r,c=G.region.champ[r],dest=RG[r].fin;
    if(!c||!ROAD_DEST[dest]||typeof ROAD==="undefined"){openFight(b,done);return;}
    this.css();const abs=c.next?c.next.abs:gameWeek(G),P=roadPlan(G,dest,null,abs),T={abs,dest,fid:b.a,series:1,bid:b.id};G.region.just=null;
    ROAD.open(dest,{paid:true,sponsor:true,plan:P,onArrive:(P2,front)=>{const PP=P2||P;this.arrive(G,T,PP,front);
      playScene(this.preBout(r,b),()=>openFight2(b,()=>this.afterBout(T,PP,done)),{bg:"rg_"+RG_CH[r].ring,look:"fight"});}});},
  preBout(r,b){const c=G.region.champ[r],H=RG_CH[r],cid=this.champId[r],me=G.F[b.a],n=b.region.series,sc=`${c.w}-${c.l}`;
    const t=c.tries||0,head={n:"nar",t:`${H.venue} · ${RG_TITLE[r]} 第${n}試合${n>1?` · スコア ${me.name} ${sc} ${RG[r].champ}`:""}${t?` · 再戦 第${t}回`:""}`};
    const NC=G.region.nc&&G.region.nc[r],bi=n===1?0:c.w===1&&c.l===1?2:1,P2=t?(NC?RG_PRE2._nc:RG_PRE2[cid]):null,line=P2&&P2[bi]?P2[bi][(t-1)%P2[bi].length]:H.pre[bi];
    const mine=CANON_IDS.includes(me.id)?[{n:me.id,f:"angry",l:"fight",...(NC?{}:{with:cid}),t:t&&n===1&&RG_REPLY2[me.id]?RG_REPLY2[me.id]:me.id===H.pair?H.pairLine:H.reply}]:[{n:"nar",t:`${me.name}はうなずいて、赤コーナーへ戻っていく`}];
    return [head,...(rgEd(G)>=2&&n===1&&!NC?[{n:"nar",t:`${RG[r].champ}は地方王座をまた一期守り抜いた。三年前よりも強くなっている`}]:[]),{...this.spk(r,n===1?"happy":"angry","fight"),t:line(me.name)},...mine];},
  afterBout(T,P,done){const R=G.region,J=R.just;R.just=null;if(J&&(J.kind==="cup"||J.res==="W"))T.won=1; /* v1.91.343: a win here opens the local kru's posture lesson at the hotel */const r=ROAD_DEST[T.dest].r,H=RG_CH[r],cid=this.champId[r];
    if(!J){this.home(T,done);return;}
    if(J.kind==="cup"){AU.startMusic&&AU.startMusic("victory");AU.sfx&&AU.sfx("champ");
      {const aw={kind:"rg_"+r,key:"cup"+r};AU.startMusic("victory");AU.sfx("champ");playScene(H.cup(G,J),()=>{AU.startMusic("hub");T.cupNight=rgEd(G)===1?1:0;this.night(T,P,1,done);},{bg:"rg_"+H.ring,look:"fight",award:aw});
        [600,1300,2200,3300,4700,6200].forEach(ms=>setTimeout(()=>{if(UI.scene&&UI.scene.award===aw)AU.sfx("pop");},ms));}return;} /* v1.91.14: the cup gets the ceremony overlay, fireworks and the victory song */
    const t2=(R.champ[r]||{}).tries||0,P2=t2?((R.nc&&R.nc[r])?RG_POST2._nc:RG_POST2[cid]):null,L2=P2&&(J.res==="W"?P2.lose:P2.win);
    const steps=J.kind==="lost"?H.lost(G,J):[{...this.spk(r,J.res==="W"?"sad":"happy","fight"),t:L2&&L2.length?L2[(t2+(J.n||1))%L2.length]:(J.res==="W"?H.lose:H.win)[Math.min(2,(J.n||1)-1)]},
      {n:"nar",t:`現在のスコア ${J.w}-${J.l} · 次の試合は約2週間後`}];
    playScene(steps,()=>this.night(T,P,1,done),{bg:"rg_"+H.ring,look:"fight"});},
  /* the series fighter picker (modal) */
  /* v1.91.50 (playtest): Daeng watches the champion's tapes and says who fits — a player sending the wrong girl lost a series ten times without knowing why */
  /* v1.91.57 (Man): Daeng names the champion's weak spot, not the girl to send — the player works out who fits (fighter styles show on each fighter's page) */
  tipFor(G,r){const H=RG_CH[r],S=(H&&H.sty)||[];if(!S.length||typeof FSTYLE_BEATS==="undefined")return null;
    const sc=Object.keys(FSTYLE_BEATS).map(x=>[x,S.filter(y=>FSTYLE_BEATS[x].includes(y)).length]).sort((a,b)=>b[1]-a[1]);const top=sc[0][1];return top?{weak:sc.filter(x=>x[1]===top).map(x=>x[0]).slice(0,2)}:null;},
  tipText(G,r){const t=this.tipFor(G,r);if(!t)return "";const D={power:"足を止めて重いパンチを打ち合う相手",pressure:"休まず前に出て圧をかける相手",counter:"落ち着いてカウンターを待つ相手",footwork:"動きが速くフットワークのいい相手",inside:"中に入って密着してくる相手"};
    return `クルー・デーンの映像分析：${RG[r].champ} · 弱点：苦手なのは、${t.weak.map(x=>D[x]).join("、または")}`;},
  seriesHTML(r){const C=RG[r],H=RG_CH[r],c=G.region.champ[r],R=roster(G).filter(f=>!f.injury);if(!UI.rgFid||!R.some(f=>f.id===UI.rgFid))UI.rgFid=R[0]?R[0].id:null;
    const pay=this.seriesPurse(G);
    return `<h2>${esc(RG_TITLE[r])}</h2><p class="meta">${esc(C.champ)} · ${esc(C.nick)} · 会場 ${esc(ROAD_DEST[C.fin].name)}</p>
     <div class="kv-row"><span>形式</span><b>${(G.region.champ[r].tries||0)?"再戦 · 一試合で決着 · 5ラウンド":"3試合で2勝 · 各5ラウンド · 約2週間おき"}</b></div>${(G.region.champ[r].tries||0)?`<div class="kv-row"><span>再戦</span><b class="goldt">これまでの敗退 ${G.region.champ[r].tries} 回 · この王者の癖がだんだん分かってきた</b></div>`:""}
     ${(t=>t?`<p class="goldt rg-tip">${rgPx("tape")}${esc(t)}</p>`:"")(this.tipText(G,r))}
     <div class="kv-row"><span>持ち味：${esc(C.champ)}</span><b>${esc(H.perk.name)}</b></div><p class="meta">${esc(H.perk.desc)}</p>
     <div class="kv-row"><span>1試合の報酬</span><b class="num">${fmt(pay.win)} / 敗北 ${fmt(pay.lose)}</b></div><div class="kv-row"><span>トロフィー獲得</span><b class="num">${fmt(RG_CUP_PRIZE)}</b></div>
     <h3>シリーズを通して戦う選手</h3>${R.length?`<div class="rg-pick">${R.map(f=>`<button class="btn sm" data-act="rgsfid" data-v="${f.id}" aria-pressed="${f.id===UI.rgFid}">${faceImg(f,"sm")}${esc(f.name)} <small>Lv.${f.lvl||1}</small></button>`).join("")}</div>`:`<p class="redt">試合に出られる選手がいない</p>`}
     <p class="meta">決めたらシリーズが終わるまで交代できない · ケガ = 延期 · 旅費は毎試合主催者の負担${c.tries?` · 第${c.tries+1}回`:""}</p>
     <div class="mfoot"><button class="btn" data-act="closeModal">あとで</button><button class="btn primary" data-act="rgsgo" data-v="${r}" ${UI.rgFid?"":"disabled"}>挑戦を受ける</button></div>`;},
  finRow(r){const C=RG[r],c=G.region.champ[r]||{},n=this.beltCount(G,r),F=ROAD_DEST[C.fin],me=G.F[c.fid];
    const st=c.state==="won"?`<span class="rg-belt">${rgPx("cup")}トロフィー獲得</span>`:n<4?`<span class="meta">${rgPx("lock")}まずベルト4本（${n}/4)</span>`
      :c.state==="letter"?`<button class="btn sm gold" data-act="rgser" data-v="${r}">王座戦の選手を選ぶ</button>`
      :c.state==="series"?`<span class="meta">${me?esc(me.name):""} ${c.w}-${c.l}${c.next?` · 試合 ${c.next.n} 第${c.next.wk}週${c.next.season!==(G.season||1)?` （来年）`:""}`:""}</span>${c.visit==="due"?`<button class="btn sm gold" data-act="rgvisit" data-v="${r}">ジムに迎える：${esc(C.champ)}</button>`:c.visit==="done"?`<button class="btn sm" data-act="rgduel" data-v="${r}">練習で対戦</button>`:""}`
      :c.state==="lost"?`<span class="meta">${esc(C.champ)}が王座を防衛 · ${this.overTime(G)?"今回の大会は時間切れ":"新しい挑戦状を待つ"}</span>`:`<span class="meta">${rgPx("mail")}王者からの手紙を待つ</span>`;
    const chat=""; /* v1.91.72 (Man): her chat lives in the Characters tab like everyone else's — no chat button on the region card */
    const R=G.region,cid=RG_CID[r],gap=(R.meet||{})[cid]>0&&(R.meetT||{})[cid]!=null?gameWeek(G)-R.meetT[cid]:0;
    return `<div class="rg-prov rg-fin"><span><b>${esc(F.name)}</b> <small>地方王座戦の会場</small>${gap>=3?`<small class="rg-miss">${rgPx("think")}${gap} 週間、会っていない${esc(C.champ)}</small>`:""}</span>${chat}${st}</div>`;},

  /* ---------- screens ---------- */
  css(){if(typeof document==="undefined"||document.getElementById("rg-css"))return;const st=document.createElement("style");st.id="rg-css";
    st.textContent=`.rg-head{display:flex;flex-wrap:wrap;gap:.5rem 1rem;align-items:center;justify-content:space-between}.rg-head h3{margin:0}
.rg-stats{display:flex;gap:.4rem;flex-wrap:wrap}.rg-final{border-top:6px solid #1a1a1a;background:linear-gradient(180deg,#2a1414 0,#160c0c 100%);color:#f3e6e6}.rg-final h3,.rg-final h4{color:#ff5a5a}.rg-final .meta{color:#d9bcbc}.rg-final.won{border-top-color:#d4a52a}.rg-fprep button{display:flex;flex-direction:column;align-items:flex-start;text-align:left;width:100%;max-width:22rem}.rg-fprep small{opacity:.8;font-size:.72rem;white-space:normal}.rg-fprep button,.rg-fprep button *{text-align:left!important;align-self:stretch}.rg-nl .kv-row{border-bottom:1px dashed rgba(255,255,255,.15)}.rg-slot{margin:.4rem 0 .7rem;padding:0 .9rem .4rem 0;border-bottom:1px dashed rgba(0,0,0,.2)}.rg-slot .kv-row{flex-wrap:wrap;gap:4px 12px}.rg-slot .kv-row small{margin-left:auto}.m-rgfline{max-width:580px;background:linear-gradient(180deg,#120a1e,#0b0812);color:#fff}.m-rgfline .meta{color:#c9c0dc}.vs-head{display:flex;align-items:center;justify-content:center;gap:.6rem;margin:.2rem 0 .3rem;font-weight:900;letter-spacing:.02em}.vs-tl,.vs-tr{flex:1;padding:.35rem .6rem;font-size:1.05rem;color:#fff;text-shadow:0 2px 0 rgba(0,0,0,.5)}.vs-tl{text-align:right;background:linear-gradient(90deg,transparent,#c0182a);clip-path:polygon(0 0,100% 0,92% 100%,0 100%)}.vs-tr{text-align:left;background:linear-gradient(90deg,#1d4fe0,transparent);clip-path:polygon(8% 0,100% 0,100% 100%,0 100%)}.vs-sc{font-size:1.7rem;min-width:3.4rem;text-align:center;color:#ffd84a;text-shadow:0 0 12px rgba(255,216,74,.5)}.vs-sub{text-align:center;font-size:.72rem;margin:0 0 .5rem}.vs-rows{display:flex;flex-direction:column;gap:6px}.vs-row{display:grid;grid-template-columns:1fr 46px 1fr;align-items:stretch;height:84px;position:relative}.vs-l,.vs-r{position:relative;display:flex;align-items:center;gap:.4rem;overflow:hidden;color:#fff;border:0;font:inherit;min-width:0}.vs-l{justify-content:flex-start;background:linear-gradient(90deg,#4a0710,#d01d2c 70%,#ff3b47);clip-path:polygon(0 0,100% 0,88% 100%,0 100%);padding-right:12%}.vs-r{justify-content:flex-end;background:linear-gradient(90deg,#3f7bff,#1d4fe0 30%,#0a1f6b);clip-path:polygon(12% 0,100% 0,100% 100%,0 100%);padding-left:12%;cursor:pointer;text-align:right}.vs-r:not([disabled]):hover{filter:brightness(1.15)}.vs-row.next .vs-r{box-shadow:inset 0 0 0 3px #ffd84a}.vs-row.next .vs-r:not(:has(.vs-art)){animation:vsPulse 1.2s ease-in-out infinite}@keyframes vsPulse{50%{filter:brightness(1.35)}}.vs-mid{display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:900;font-size:1.35rem;font-style:italic;color:#fff;  text-shadow:-2px 0 0 #d01d2c,2px 0 0 #1d4fe0,0 0 10px rgba(255,255,255,.4);z-index:2}.vs-mid small{font-size:.58rem;font-style:normal;text-shadow:none;color:#c9c0dc}.vs-art{position:relative;flex:0 0 74px;height:84px;overflow:hidden}.vs-art img{position:absolute;left:50%;top:2px;height:235%;transform:translateX(-50%);max-width:none}.vs-art canvas{position:absolute;left:50%;top:-4px;width:150px;height:150px;transform:translateX(-50%);image-rendering:auto}.vs-tx{display:flex;flex-direction:column;min-width:0;line-height:1.15}.vs-tx b{font-size:.9rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 2px 0 rgba(0,0,0,.45)}.vs-tx em{font-style:normal;font-size:.7rem;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:.95}.vs-tx small{font-size:.64rem;opacity:.85;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.vs-empty b{font-size:.85rem;opacity:.95}.vs-row.done .vs-l,.vs-row.done .vs-r{cursor:default}.vs-row.done .vs-l.lost,.vs-row.done .vs-r.lost{filter:grayscale(1) brightness(.72)}.vs-st{position:absolute;top:50%;transform:translate(-50%,-50%) rotate(-10deg);pointer-events:none;box-shadow:0 2px 8px rgba(0,0,0,.6);font-style:normal;font-weight:900;font-size:1.05rem;letter-spacing:.06em;  padding:.05rem .45rem;border:3px solid currentColor;border-radius:4px;background:rgba(0,0,0,.55);z-index:3}.vs-st.vsl{left:11%}.vs-st.vsr{left:89%}.vs-st.w{color:#ffd84a}.vs-st.l{color:#ff6a6a}.vs-st.d{color:#d8d8d8}.rg-stars i{font-style:normal;color:#5a4a4a;font-size:1rem;letter-spacing:1px}.rg-stars i.on{color:#ffd84a;text-shadow:0 0 6px rgba(255,216,74,.6)}.rg-leg .kv-row{align-items:center}.vs-pick{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px;margin:.5rem 0}.vs-pc{display:flex;flex-direction:column;align-items:center;gap:2px;padding:0 0 .4rem;border:0;color:#fff;font:inherit;cursor:pointer;  background:linear-gradient(180deg,#2a5bf0,#0d2478);box-shadow:inset 0 0 0 2px rgba(255,255,255,.15)}.vs-pc.on{box-shadow:inset 0 0 0 3px #ffd84a}.vs-pc[disabled]{filter:grayscale(1) brightness(.55);cursor:default}.vs-pc .vs-art{flex:none;width:100%;height:96px}.vs-pc small{font-size:.66rem;opacity:.85}@media (prefers-reduced-motion:reduce){.vs-row.next .vs-r{animation:none}}.rg-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:.75rem}
.rg-reg{border-top:6px solid var(--rc);position:relative}.rg-reg h3{margin:.1rem 0 0}.rg-reg h3::first-letter{text-transform:uppercase}.rg-champ{font-size:.85rem;opacity:.85;margin-bottom:.5rem}
.rg-prov{display:flex;align-items:center;justify-content:space-between;gap:.5rem;padding:.35rem 0;border-bottom:1px dashed rgba(0,0,0,.15)}
.rg-prov:last-child{border-bottom:0}.rg-prov small{opacity:.7}.rg-fin{opacity:.9}.rg-miss{display:block;color:#d4688f;opacity:1!important}.rg-belt{color:#b8860b;font-weight:700}
.rg-trip{border-left:6px solid var(--gold,#d9a21b)}.rgt-list{display:grid;gap:.5rem}.rg-step{display:inline-block;background:#d9a21b;color:#1b1230;font-weight:700;padding:.1rem .5rem;margin:.2rem 0}.rg-finbtn{display:grid;width:100%;margin-top:6px;text-align:left;background:#7a1020;color:#fff;box-shadow:inset 0 0 0 2px #ffcf4a}.rg-finbtn small{opacity:.85}.rg-finbtn.hot{animation:finb 1s steps(2) infinite}.rg-nstrip{display:grid;grid-template-columns:auto 1fr auto;gap:.6rem;align-items:center;background:#0d0a12;color:#eee;border:3px solid #b3141f;padding:.55rem .7rem;margin:0 0 .7rem}.rg-nstrip:not(.won){animation:finb 1.2s steps(2) infinite}.rg-nstrip.won{border-color:#d9a21b;animation:none}.rg-nstrip b{display:block;color:#ff6b6b}.rg-nstrip.won b{color:#ffd36a}.rg-nstrip small{display:block;opacity:.8;font-size:.8em}.rg-ncard{font-size:1.9rem;line-height:1;color:#ff3b3b}.rg-nstrip.won .rg-ncard{color:#ffd36a}.rg-nwait{text-align:right;font-weight:700;color:#ffb0b0}.rg-nbtn{white-space:nowrap}@keyframes finb{50%{box-shadow:inset 0 0 0 2px #ffcf4a,0 0 0 4px #ff3b55}}
.lb-head,.lb-row{display:grid;grid-template-columns:1.6em 2.6em 1fr auto 2.6em;gap:.4rem;align-items:center}.lb-head{font-size:.75rem;opacity:.7;padding:0 .3rem}.lb-row{padding:.3rem;border-left:4px solid var(--rc);margin:3px 0;background:rgba(0,0,0,.14)}.lb-row.us{background:rgba(255,207,74,.14);box-shadow:inset 0 0 0 1px #ffcf4a}
.lb-n{font-weight:700;text-align:center}.lb-mv{font-style:normal;font-size:.72rem;opacity:.7}.lb-mv.up{color:#7aff9a;opacity:1}.lb-mv.dn{color:#ff7a6a;opacity:1}.lb-mv.new{color:#ffcf4a;opacity:1}
.lb-who{display:flex;align-items:center;gap:.35rem;min-width:0}.lb-who>span{display:grid;min-width:0}.lb-who small{opacity:.7;font-size:.72rem}.lb-who img{width:26px;height:26px}
.lb-rec{display:grid;justify-items:end;font-size:.82rem}.lb-rec small{opacity:.7;font-size:.7rem}.lb-fm{display:flex;gap:1px}.lb-fm .fm{font-size:.62rem;padding:0 2px}.fm.W{background:#2f8a4f}.fm.L{background:#8a2f3a}.fm.D{background:#6a6a7a}.lb-pts{text-align:right;color:var(--gold,#ffcf4a);font-size:1.05rem}
.rg-path{display:grid;gap:.45rem}.rg-path h3{margin:0}.rgp-row{border-left:4px solid var(--rc);background:rgba(0,0,0,.18);padding:.45rem .55rem}.rgp-h{display:flex;align-items:center;gap:.5rem;font-size:.92rem}.rgp-h b{min-width:4.6em}.rgp-h em{display:inline-flex;gap:4px}.rgp-h em i{width:10px;height:10px;border:2px solid var(--rc);box-sizing:border-box}.rgp-h em i.on{background:var(--rc)}.rgp-h span{margin-left:auto;text-align:right;font-size:.85rem}.rgp-row.lock{opacity:.62}.rgp-row .ep-line{margin:.35rem 0 0;font-size:.82rem}.rg-path .mfoot{display:flex;gap:.5rem;margin:0}.rg-path .mfoot .btn{flex:1}.rgt-lock small{opacity:.8}.rg-more summary{padding:.6rem .3rem;cursor:pointer}@media (prefers-reduced-motion:reduce){.rg-finbtn.hot,.rg-nstrip{animation:none}}.rg-pairtag small{color:#ffd36a}.rgt-dev{margin-top:.6rem;padding:.5rem;border:2px dashed #8fd3ff;display:grid;gap:.4rem}.rgt-dev>div{display:flex;flex-wrap:wrap;gap:5px;align-items:center}.rgt-dev small{opacity:.75;margin-right:4px}.rgt-reg{border-left:6px solid var(--rc);padding:.3rem .5rem;background:rgba(0,0,0,.12)}.rgt-pv{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}.rgt-pv .btn{display:grid;text-align:left}.rgt-pv .btn small{opacity:.75}.rg-load{position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;background:#07040c url(${ASSET}bg_naka_underground.webp) center/cover}.rgl-in{background:rgba(8,4,10,.82);box-shadow:inset 0 0 0 3px #c41d33;padding:1rem 1.2rem;max-width:min(90vw,520px);display:grid;gap:.6rem;color:#f3e9ff}.rgl-in b{color:#ff5a6c;font-size:1.2rem}.rgl-in p{margin:0;line-height:1.5}.rgl-bar{height:10px;background:#2a0d14;box-shadow:inset 0 0 0 2px #5a1520}.rgl-bar i{display:block;height:100%;width:0;background:#e0283c;transition:width .2s}.fprep3{display:grid;gap:6px;margin:.4rem 0}.fprep3 h4{margin:0;color:#ff7a8a}.fprep3 .btn{text-align:left;display:grid;justify-items:start;padding:.5rem .8rem}.fprep3 .btn.gold{box-shadow:inset 0 0 0 3px #ffcf4a}.fprep3 .btn small{opacity:.8}.rg-show{position:fixed;inset:0;z-index:9000;background:#07040c;display:flex;align-items:center;justify-content:center}.rgs-in{position:relative;width:min(100vw,960px)}.rg-show canvas{width:100%;height:auto;display:block;image-rendering:auto}.rgs-cap{min-height:3.2em;padding:.7rem 1rem;color:#f3e9ff;font-size:1.05rem;line-height:1.5;background:linear-gradient(180deg,#1a1028,#0d0815);border-top:3px solid #ff4d6d}.rgs-skip{position:absolute;top:.5rem;right:.5rem}.rg-quick{display:grid;grid-template-columns:auto 1fr;column-gap:.5rem;align-items:center;margin:.6rem 0;cursor:pointer}.rg-quick small{grid-column:2}.rg-pick{display:flex;flex-wrap:wrap;gap:.4rem;margin:.4rem 0}
.rg-pick button{display:flex;align-items:center;gap:.35rem}.rg-pick button[aria-pressed="true"]{outline:3px solid var(--gold,#d9a21b)}
.rg-bill .kv-row{padding:.15rem 0}.rg-fuel.cheap{color:#2f8a50}.rg-fuel.high{color:#c8283c}
#rdcv{width:100%;height:auto;image-rendering:pixelated;background:#1b1530;box-shadow:inset 0 0 0 2px var(--line)}
.rd-play{width:min(560px,100%)}
/* v1.91.534: on a desktop the drive and the region mini-games use the screen instead of a phone-sized box */
@media (min-width:900px) and (min-height:620px){.rd-play{width:min(1120px,94vw,calc((100dvh - 190px)*1.7778))}#rgsing .mbox,#rgsail .mbox,#rgrkt .mbox,#rgmas .mbox{zoom:1.2}}
.rd-say{display:flex;gap:10px;align-items:flex-start;min-height:92px;padding:10px 12px 22px;position:relative;background:var(--bg1,#231c3a);cursor:pointer}
.rd-say img{width:56px;height:56px;object-fit:cover;object-position:top;flex:none;box-shadow:inset 0 0 0 2px #4a3f6b}
.rd-say b{display:block;color:var(--gold)}.rd-say p{margin:2px 0 0;line-height:1.5}.rd-say.nar p{font-style:italic;color:#d8d0ec}
.rd-say small{position:absolute;right:10px;bottom:4px;font-size:11px;color:var(--muted)}
.rd-car{display:grid;justify-items:center;gap:2px}.rd-car small{color:var(--muted);font-size:12px}
.rd-fuel{display:grid;grid-template-columns:auto 1fr;gap:4px 8px;align-items:center}.rd-fuel b{grid-column:1/-1;text-align:center;font-size:14px}.rd-pump{font-size:22px}
.rd-gauge{position:relative;height:12px;background:linear-gradient(90deg,#3f9a4f 0 33%,#e0b41b 33% 66%,#d23246 66%);box-shadow:inset 0 0 0 2px #120c1c}
.rd-gauge i{position:absolute;top:-4px;width:4px;height:20px;margin-left:-2px;background:#fff;box-shadow:0 0 0 1px #120c1c}
.rd-fuel.cheap b{color:#7fd88a}.rd-fuel.high b{color:#ff8f8f}
.rd-bill{display:grid;gap:2px;padding:8px 10px}.rd-bill .kv-row{font-size:13px}.rd-total{border-top:1px dashed #4a3f6b;padding-top:4px;margin-top:2px}
.rd-seg{display:flex;flex-wrap:wrap;gap:4px;justify-content:center}#roadtrip{background:#0a0616}`;document.head.appendChild(st);},
  fuelLine(G){const ft=roadFuelOf(roadCarKey(G)),p=roadFuel(G,gameWeek(G),ft),b=roadFuelBand(p,ft);
    return `<p class="meta">今週のガソリン価格 <b class="rg-fuel ${b}">฿${p.toFixed(2)}/リットル · ${b==="cheap"?"安い":b==="high"?"高い":"ふつう"}</b> · ${esc(roadFuelHint(G))}</p>`;},
  /* ---------- v1.91.78 (Man): the regional tab is a ranking board like the sub-district/district/province tables ----------
     points per bout (win 3 · win inside the distance +1 · draw 1), each fighter's record, rank up/down by week; the province and
     regional champions also fight each other on the circuit, two bouts a week */
  lb(G){const R=G.region,ed=R.edition||1;if(!R.lb||R.lb.ed!==ed){const L={ed,pts:{},w:{},l:{},d:{},ko:{},form:{},prev:{},log:[]};R.lb=L;
      for(const r of RG_ORDER){for(const p of RG[r].prov){const P=R.pc&&R.pc[p],k="pc:"+p;L.pts[k]=0;L.w[k]=0;L.l[k]=0;L.ko[k]=0;
          for(const x of (P&&P.path)||[]){L.pts[k]+=3+(x.m==="ko"?1:0);L.w[k]++;if(x.m==="ko")L.ko[k]++;}}
        const k="rc:"+r;L.pts[k]=9;L.w[k]=3;L.l[k]=0;L.ko[k]=1;}
      /* a save already part-way through: count the belts and cups our fighters have won since the chapter opened */
      for(const h of G.honors||[]){if(!G.F[h.id]||G.F[h.id].camp!=="player")continue;if(h.season&&((h.season-1)*52+(h.week||1))<(R.startAbs||0))continue;const n=h.kind==="rgbelt"?1:/^rg_/.test(h.kind)?2:0;if(!n)continue;
        for(const o of [L.pts,L.w,L.l,L.d,L.ko])if(o[h.id]==null)o[h.id]=0;L.pts[h.id]+=3*n;L.w[h.id]+=n;}
      this.lbRank(G,true);}
    return R.lb;},
  lbKeys(G){const L=this.lb(G);return Object.keys(L.pts).filter(k=>!/^(pc|rc):/.test(k)?G.F[k]&&G.F[k].camp==="player":true);},
  lbName(G,k){if(k.startsWith("pc:")){const d=k.slice(3);return {n:this.oppName(G,d),c:`県チャンピオン${ROAD_DEST[d]?ROAD_DEST[d].name:""}`,col:RG[ROAD_DEST[d].r].col};}
    if(k.startsWith("rc:")){const r=k.slice(3);return {n:RG[r].champ,c:`チャンピオン${RG[r].name}`,col:RG[r].col,rc:1};}
    const f=G.F[k];return {n:f?f.name:k,c:"シリチャイジム",us:1,f};},
  lbSorted(G){const L=this.lb(G);return this.lbKeys(G).sort((a,b)=>(L.pts[b]||0)-(L.pts[a]||0)||(L.w[b]||0)-(L.w[a]||0)||(L.l[a]||0)-(L.l[b]||0)||a.localeCompare(b));},
  lbRank(G,snap){const L=G.region.lb;if(!L)return;if(snap){L.prev={};this.lbSorted(G).forEach((k,i)=>L.prev[k]=i+1);}},
  lbAdd(G,a,b,res,stop){if(!a||!b)return;const L=this.lb(G),one=(k,r)=>{for(const o of [L.pts,L.w,L.l,L.d,L.ko])if(o[k]==null)o[k]=0;
      if(r==="W"){L.pts[k]+=3+(stop?1:0);L.w[k]++;if(stop)L.ko[k]++;}else if(r==="L")L.l[k]++;else{L.pts[k]+=1;L.d[k]++;}(L.form[k]=L.form[k]||[]).push(r||"D");if(L.form[k].length>5)L.form[k].shift();};
    const ra=res==="W"?"W":res==="L"?"L":"D",rb=ra==="W"?"L":ra==="L"?"W":"D";one(a,ra);one(b,rb);
    L.log.unshift({wk:G.week,ss:G.season||1,a,b,r:ra,stop:!!stop,pa:ra==="W"?3+(stop?1:0):ra==="D"?1:0,pb:rb==="W"?3+(stop?1:0):rb==="D"?1:0});if(L.log.length>14)L.log.length=14;},
  lbWeek(G){const R=G.region,now=gameWeek(G),L=this.lb(G);if(L.simWk===now)return;L.simWk=now;this.lbRank(G,true);
    const bots=Object.keys(L.pts).filter(k=>/^(pc|rc):/.test(k)),rng=mulberry32((G.seed||1)*7+now*131+(R.edition||1)*17);
    for(let n=0;n<2&&bots.length>1;n++){const a=bots[Math.floor(rng()*bots.length)];let b=bots[Math.floor(rng()*bots.length)];if(a===b)continue;
      const sa=a.startsWith("rc:")?1.6:1,sb=b.startsWith("rc:")?1.6:1,pw=sa/(sa+sb),x=rng(),res=x<pw*.94?"W":x<.94?"L":"D";this.lbAdd(G,a,b,res,rng()<.35);}},
  boardHTML2(G){const R=G.region,L=this.lb(G),S=this.lbSorted(G);
    const mv=k=>{const p=L.prev[k],c=S.indexOf(k)+1;return !p?`<i class="lb-mv new">新</i>`:p>c?`<i class="lb-mv up">▲${p-c}</i>`:p<c?`<i class="lb-mv dn">▼${c-p}</i>`:`<i class="lb-mv">–</i>`;};
    const rows=S.map((k,i)=>{const N=this.lbName(G,k),fm=(L.form[k]||[]).map(x=>`<b class="fm ${x}">${x==="W"?"勝":x==="L"?"敗":"分"}</b>`).join("");
      return `<div class="lb-row ${N.us?"us":""}" style="--rc:${N.col||"#c8283c"}"><span class="lb-n">${i+1}</span>${mv(k)}<span class="lb-who">${N.f?faceImg(N.f,"sm"):""}<span><b>${esc(N.n)}</b><small>${esc(N.c)}</small></span></span><span class="lb-rec">${L.w[k]||0}-${L.l[k]||0}${L.d[k]?`-${L.d[k]}`:""}<small>${L.ko[k]?`KO ${L.ko[k]}`:""}</small><span class="lb-fm">${fm}</span></span><b class="lb-pts">${L.pts[k]||0}</b></div>`;}),top=rows.filter((x,i)=>i<5||this.lbName(G,S[i]).us).join(""),rest=rows.filter((x,i)=>!(i<5||this.lbName(G,S[i]).us)).join("");
    const nm=k=>esc(this.lbName(G,k).n);
    const log=L.log.length?L.log.slice(0,10).map(x=>`<div class="kv-row"><span><small>第${x.wk}週</small> ${nm(x.a)} <b>${x.r==="W"?"勝ち":x.r==="L"?"負け":"引き分け"}</b> ${nm(x.b)}${x.stop&&x.r!=="D"?" <small>（途中決着）</small>":""}</span><span class="num">+${x.pa} / +${x.pb}</span></div>`).join(""):`<p class="meta">今回はまだ試合がない</p>`;
    return `<section class="px card rg-head"><div><h3>四地方王座戦 順位表</h3><span class="meta">第${R.edition||1}回${this.nextEdTxt(G)}</span></div>
      <p class="meta">勝ち 3点 · 途中決着の勝ち +1 · 引き分け 1 · 県王者と地方王者どうしは週2試合 · 矢印は週の始めとの比較</p>
      ${this.overTime(G)?`<p class="meta redt">今回の大会は時間切れ</p>`:""}</section>
      <section class="px card"><div class="lb-head"><span>#</span><span></span><span>選手</span><span>戦績</span><span>点</span></div>${top}${rest?`<details class="rg-more"><summary>全順位を見る</summary>${rest}</details>`:""}</section>
      <section class="px card"><h4>最近の試合</h4>${log}</section>`;},
  html(){this.css();
    if(!G.region){const t=(G.honors||[]).filter(h=>h.kind==="province").length;
      return `<section class="px card"><h3>四地方王座戦</h3><p>Arc 3を終え、ジムが県王者を2回獲得すると、全国大会から招待状が届く</p>
       <div class="kv-row"><span>県王者</span><b>${Math.min(2,t)} / 2</b></div>
       ${!REGION_LIVE?`<div class="mfoot"><button class="btn gold" data-act="rgdevstart">章を今すぐ開く（テストモード）</button></div>`:""}</section>`;}
    rgApply(G);const R=G.region,T=R.trip,cups=(R.cups||[]).length,belts=this.beltTotal(G),nx=T?null:this.tripWeek(G);
    const tripCard=T?`<section class="px card rg-trip"><h3>予定の遠征</h3><div class="kv-row"><span>${esc(ROAD_DEST[T.dest].name)} · ${esc(RG[ROAD_DEST[T.dest].r].name)}</span><b>第${T.wk}週</b></div>
       <div class="kv-row"><span>選手</span><b>${G.F[T.fid]?esc(G.F[T.fid].name):"-"}</b></div><div class="kv-row"><span>対戦相手</span><b>${G.F[T.opp]?esc(G.F[T.opp].name):"-"}</b></div>
       <div class="kv-row"><span>旅費（支払い済み）</span><b class="num">${fmt(T.cost)}</b></div>
       <p class="meta">その週はジム全員で出かけるので、ほかの試合は受けない</p><div class="mfoot"><button class="btn" data-act="rgcancel">遠征をやめる（返金）</button></div></section>`:"";
    const regs=RG_ORDER.map(r=>{const C=RG[r],b=R.belts[r]||{},n=this.beltCount(G,r),ch=R.champ[r]||{},F=ROAD_DEST[C.fin];
      const rows=C.prov.map(p=>{const D=ROAD_DEST[p],got=b[p],nights=roadNights(D.km);
        const P=R.pc&&R.pc[p];return `<div class="rg-prov"><span><b>${esc(D.name)}</b> <small>${D.km}km · ${nights?`宿泊 ${nights}晩`:"日帰り"}</small>${P?this.histHTML(P,p,`県王者：${rgNm(P,p)}`):""}</span>${got?`<span class="rg-belt">${rgPx("belt")}ベルト獲得${R.hardB&&R.hardB[p]?" 👑":""}</span>`:`<button class="btn sm${T||!nx?"":" primary"}" data-act="rgplan" data-v="${p}" ${T||!nx?"disabled":""}>計画する</button>`}</div>`;}).join("");
      const fin=this.finRow(r);
      return `<section class="px card rg-reg" style="--rc:${C.col}"><h3>${esc(C.name)}</h3><div class="rg-champ">地方王者：<b>${esc(C.champ)}</b> · ${esc(C.nick)}${R.nc&&R.nc[r]?this.histHTML(R.nc[r],R.nc[r].home,"新しい地方王者の戦歴"):""}</div>${rows}${fin}</section>`;}).join("");
    return `${this.pathHTML(G)}${!R.gala?`<p class="meta rg-gala">${rgPx("party")}四地方王座戦の発表会 バンコク ${R.galaAbs!=null&&gameWeek(G)<R.galaAbs?"来週末に開催":"今週末に開催"} · ジム全員が招待されている</p>`:""}${this.nagaStrip(G)}${this.boardHTML2(G)}${rgTierHTML(G)}
     ${!REGION_LIVE?`<p class="meta">テストモード：<button class="btn sm" data-act="rggala" data-v="gala">発表会を見る</button> <button class="btn sm" data-act="rgclosetest">閉会式を見る</button> 地下試合のテスト（オープンルール）：${NL_ORDER.map(k=>`<button class="btn sm" data-act="nltest" data-v="${k}">${esc(NL[k].name)}</button>`).join(" ")}${(R.cups||[]).length?` <button class="btn sm" data-act="rggala" data-v="c1">緑の封筒の場面を見る</button>`:""}</p>`:""}${!REGION_LIVE?`<details class="rg-dev"><summary>テストモード：元のカード</summary>${this.finalCard(G)}${this.legendCard(G)}<div class="rg-grid">${regs}</div></details>`:""}`;},
  /* v1.91.85 (Man): the warehouse 5v5 also sits as a strip on the regional tab (not only in the black letter); after the first win it opens the other levels */
  nagaStrip(G){const R=G.region,F=R&&R.final;if(!F)return "";const now=gameWeek(G);
    if(!F.won){const ready=now>=F.abs;
      return `<div class="px rg-nstrip"><span class="rg-ncard">${rgPx("card")}</span><span><b>地下試合 5対5 · ナーガリーグ</b><small>クロントイ港の古い倉庫 · オープンルール · 5試合で3勝${F.tries?` · これまでの挑戦 ${F.tries}回`:""}</small></span>${ready?`<button class="btn red rg-nbtn" data-act="rgfline">倉庫へ行く ▸</button>`:`<span class="rg-nwait">行けるのは第${((F.abs-1)%52)+1}週<small>あと${F.abs-now} 週</small></span>`}</div>`;}
    return `<div class="px rg-nstrip won"><span class="rg-ncard">${rgPx("card")}</span><span><b>地下試合 5対5 · 勝利 ${esc(F.score||"")}</b><small>次のレベルを選ぶ</small></span><span class="rg-nlv"><button class="btn gold rg-nbtn" data-act="rglegopen">✦ 伝説級 ▸</button></span></div>`;},
  /* quick trips: only once the region's first meeting and this province's own story have been seen */
  /* v1.91.50 (playtest): a champion coming to visit shows on the home screen too — it was easy to miss on the regional tab */
  visitBanner(G){const R=G.region;if(!R||!R.champ)return "";const r=RG_ORDER.find(x=>R.champ[x]&&R.champ[x].visit==="due");if(!r)return "";const cid=this.champId[r];
    return `<button class="px newfighter" data-act="rgvisit" data-v="${r}"><span class="newb">NEW!</span>${G.F[cid]?`<img src="${faceSrc(cid,"happy")}" alt="">`:""}<span><b>${esc(RG[r].champ)}がジムに来ている</b><small>タップして迎える · 第2試合の前までしかいない</small></span><span class="chev">▸</span></button>`;},
  canQuick(G,dest){const R=G.region,D=ROAD_DEST[dest];if(!R||!D)return false;return !!((R.arrived||{})[D.r])&&!(RG_TRIPX[dest]&&!((R.tx||{})[dest]))&&!(RG_PROV[dest]&&!((R.provMet||{})[dest]))&&!(RG_SIDE[D.r]&&!((R.side||{})[D.r]||{}).won&&!(R.joined&&R.joined[RG_SIDE[D.r].cid]));},
  /* v1.91.82 (Man): two popups — first who comes along (seats), then who fights (from those on board) with the bill */
  planHTML(dest){const D=ROAD_DEST[dest],C=RG[D.r],wk=this.tripWeek(G);if(!wk)return `<h2>${esc(D.name)}</h2><p>今年はもう旅に出られる週がない</p>`;
    const RD=this.riders(G,wk),max=roadSeats(G),cand=roster(G).filter(f=>!f.injury||f.injury<3);
    if(!UI.rgParty){const pr=this.pairDue(G,dest);UI.rgParty=[...cand].sort((a,b)=>(b.id===pr)-(a.id===pr)||(b.bond||0)-(a.bond||0)).map(f=>f.id).slice(0,max);}
    UI.rgParty=UI.rgParty.filter(id=>cand.some(f=>f.id===id)).slice(0,max);
    const head=`<h2>${esc(D.name)} <small class="meta">· ${esc(C.name)}</small></h2>
     <p class="meta">出発 <b>第${wk}週</b> · ${D.km}km · ${roadNights(D.km)?`宿泊 ${roadNights(D.km)}晩`:"日帰り"} · ${((G.region.belts||{})[D.r]||{})[dest]?`ベルト獲得済み · 観光 + <b>地元リングの大会</b>（3試合の勝ち抜き戦、相手はランダム、勝つたびに賞金）`:`対戦相手：<b>${esc(this.oppName(G,dest))}</b> 県王者`}</p>`;
    if((UI.rgStep||1)===1){const okF=UI.rgParty.some(id=>RD.some(f=>f.id===id));
      return `${head}<p class="rg-step">ステップ 1/2 · 誰が行く？</p>
       <p class="meta">${roadCarKey(G)==="none"?`ジムの車がまだない · 長距離バスなら何人でも行ける。切符代は人数分 · 選択中 ${UI.rgParty.length}人`:`${esc(roadCarName(roadCarKey(G)))} · ${(ROAD_CAR[roadCarKey(G)]||{}).seats} 席（運転はマネージャー${roadCoachIn(G)?" · クルー・デーン 1席":""}） · 行ける選手 <b>${max}</b> 人 · 選択中 ${UI.rgParty.length}/${max}`}</p>
       ${roadCoachAvail(G)?`<div class="rg-pick"><button class="btn sm" data-act="rgcoach" aria-pressed="${roadCoachIn(G)}"><img class="face sm" src="${faceSrc("coach","happy")}" alt="">クルー・デーン <small>${roadCoachIn(G)?"同行 · 映像分析とセコンドの助言あり":"ジムに残る · この旅は助言なし"}</small></button></div>`:`<p class="meta">クルー・デーンは休み · この旅は助言なし</p>`}
       <div class="rg-pick">${cand.map(f=>{const on=UI.rgParty.includes(f.id),full=!on&&UI.rgParty.length>=max,pr=this.pairDue(G,dest)===f.id,fit=RD.some(x=>x.id===f.id);
         return `<button class="btn sm${pr?" rg-pairtag":""}" data-act="rgparty" data-v="${f.id}" aria-pressed="${on}" ${full?"disabled":""}>${faceImg(f,"sm")}${esc(f.name)}${fit?"":` <small>${f.injury?`ケガ あと ${f.injury} 週 · 応援に行く`:"試合に出られない"}</small>`}${pr?` <small>${rgPx("chat")}因縁の相手：${esc(C.champ)}</small>`:""}</button>`;}).join("")}</div>
       ${okF?"":`<p class="redt">試合に出られる選手が最低1人必要</p>`}
       <div class="mfoot"><button class="btn" data-act="${UI.rgNow?"rgtravel":"closeModal"}">${UI.rgNow?"◂ 戻る":"また今度ね"}</button><button class="btn primary" data-act="rgstep" data-v="2" ${okF?"":"disabled"}>次へ · 出場選手を選ぶ ▸</button></div>`;}
    const R=RD.filter(f=>UI.rgParty.includes(f.id));if(!UI.rgFid||!R.some(f=>f.id===UI.rgFid))UI.rgFid=R[0]?R[0].id:null;
    const abs=this.base(G)+wk,P=roadPlan(G,dest,null,abs),now=!!UI.rgNow;
    /* v1.91.195 (playtest): the bill warns when the trip leaves the camp only a few weeks of running costs */
    const me=UI.rgFid&&G.F[UI.rgFid],poor=G.cash<P.total,line=(k,v)=>v?`<div class="kv-row"><span>${k}</span><b class="num">${fmt(v)}</b></div>`:"";
    return `${head}<p class="rg-step">ステップ 2/2 · 誰が試合に出る？</p>
     ${R.length?`<div class="rg-pick">${R.map(f=>`<button class="btn sm" data-act="rgfid" data-v="${f.id}" aria-pressed="${f.id===UI.rgFid}">${faceImg(f,"sm")}${esc(f.name)} <small>Lv.${f.lvl||1}</small></button>`).join("")}</div>`:`<p class="redt">同行者の中に試合に出られる選手がいない</p>`}
     <p class="meta">同行：${UI.rgParty.map(id=>esc(G.F[id]?G.F[id].name:"")).join(" · ")}</p>
     <h3>往復の旅費</h3><div class="rg-bill"><div class="kv-row"><span>車</span><b>${esc(roadCarName(P.car))}</b></div>
      ${line(`${P.ft==="ev"?"電気":"ガソリン"} ${Math.round(P.litres)} ${P.unit||"リットル"} × ฿${P.price.toFixed(2)}`,P.fuel)}${line("高速道路",P.toll)}${line(`バスの切符 × ${P.onBus}`,P.bus)}${line(`宿泊 ${P.nights}晩`,P.lodge)}${line(`食費 × ${P.people}`,P.food)}
      <div class="kv-row"><span><b>合計</b></span><b class="num ${poor?"redt":"goldt"}">${fmt(P.total)}</b></div><div class="kv-row"><span>支払い後のジム資金</span><b class="num ${poor?"redt":""}">${fmt(G.cash-P.total)}</b></div></div>
      ${(()=>{const net=typeof weeklyNet==="function"?weeklyNet(G):0,left=G.cash-P.total;return !poor&&net<0&&left<-net*4?`<p class="redt">旅のあと、残りの資金でジムを回せるのは約 ${Math.max(0,Math.floor(left/-net))} 週（純支出 ${fmt(-net)}/週） · 赤字に注意</p>`:"";})()}
     <p class="meta">同行者 ${P.people} 人（マネージャー${roadCoachIn(G)?"とクルー・デーン":""}を含む） · 残る人はいつもの練習 · その週はほかの試合を受けない · 移動の疲労は約 +${P.fat}/人${P.car==="none"?" · ジムの車がまだないので長距離バスで行く（高くて、より疲れる）":""}</p>
     ${this.canQuick(G,dest)?`<label class="rg-quick"><input type="checkbox" data-act="rgquick" ${G.region.quickPref?"checked":""}> さくっと行く <small class="meta">運転・ホテルの夜・お土産屋の場面を飛ばす · 泊まった夜は休息扱い</small></label>`:""}
     <div class="mfoot"><button class="btn" data-act="rgstep" data-v="1">◂ 誰が行く？</button>${now&&wk===G.week?`<button class="btn primary" data-act="rggonow" data-v="${dest}" ${me&&!poor?"":"disabled"}>${poor?"お金が足りない":"今すぐ出発 ▸"}</button>`:`<button class="btn primary" data-act="rggo" data-v="${dest}" ${me&&!poor?"":"disabled"}>${poor?"お金が足りない":"出発を確定"}</button>`}</div>
     ${now&&wk===G.week?`<p class="meta center">出発すると今週はすぐに終わる（いつもの練習 → 運転 → ホテル → 会場）</p>`:""}`;},
  /* v1.91.76 (Man): the "travel" button at the camp vehicle — pick a province, then go this week */
  travelOk(G){const R=G.region;return !!(R&&R.belts&&regionOn()&&R.gala&&R.galaDone!==0);}, /* v1.91.93 (Man): the van stays on the road after the belts are won — holidays and the local ring */
  /* v1.91.78 (Man): once a region's four belts are in, its title match shows in the travel popup as a big blinking button */
  finBtn(G,r){const c=G.region.champ[r]||{};if(this.beltCount(G,r)<4||c.state==="won"||c.state==="locked")return "";const C=RG[r],hot=c.state==="letter"||(c.state==="series"&&c.visit==="due");
    return `<button class="btn rg-finbtn ${hot?"hot":""}" data-act="rgfinopen" data-v="${r}">${rgPx("vs")}王座戦：${esc(C.name)} · ${esc(C.champ)}<small>${c.state==="letter"?"王座戦の選手を選ぶ":c.state==="series"?`${c.w}-${c.l}${c.next?` · 試合 ${c.next.n} 第${c.next.wk}週`:""}${c.visit==="due"?" · 彼女がジムに遊びに来る":""}`:c.state==="lost"?"新たな挑戦状を待つ":"手紙を待つ"}</small></button>`;},
  finHTML(r){const C=RG[r];return `<h2>${rgPx("vs")}王座決定戦${esc(C.name)}</h2><div class="rg-reg" style="--rc:${C.col}">${this.finRow(r)}</div><div class="mfoot"><button class="btn" data-act="rgtravel">◂ 戻る</button></div>`;},
  /* v1.91.532 (Man 24 Dec: "systems open bit by bit, in step with the story map"): the first tournament opens region by region in the map's order —
     the next one once the one before it has two belts (never closes again; later editions are all open) */
  regOpen(G,r){const R=G.region,i=RG_ORDER.indexOf(r);if(!R)return false;if(i<1||rgEd(G)>1||R.close!=null||(R.cups||[]).includes(r)||this.beltCount(G,r)||(R.arrived||{})[r])return true;
    const pv=RG_ORDER[i-1];return this.beltCount(G,pv)>=2||(R.cups||[]).includes(pv);},
  regNeed(r){const i=RG_ORDER.indexOf(r);return i<1?"":`まず${RG[RG_ORDER[i-1]].name}でベルトを2本獲得`;},
  /* the four regions at a glance on the regional tab: belts, the champion, her story, and the way out of the gate */
  pathHTML(G){const R=G.region;if(!R)return "";const ok=this.travelOk(G);
    const rows=RG_ORDER.map(r=>{const C=RG[r],n=this.beltCount(G,r),c=(R.champ||{})[r]||{},open=this.regOpen(G,r);
      if(!open)return `<div class="rgp-row lock" style="--rc:${C.col}"><div class="rgp-h"><b>${esc(C.name)}</b><span>${rgPx("lock")}${esc(this.regNeed(r))}</span></div></div>`;
      const st=c.state==="won"?`${rgPx("cup")}トロフィー獲得済み`:c.state==="series"?`${rgPx("vs")}王座戦 対 ${esc(C.champ)} ${c.w||0}-${c.l||0}`:c.state==="letter"?`${rgPx("mail")}挑戦できる：${esc(C.champ)}`:c.state==="lost"?"新たな挑戦状を待つ":`ベルト ${n}/4`;
      const pips=[0,1,2,3].map(i=>`<i class="${i<n||c.state==="won"?"on":""}"></i>`).join("");
      return `<div class="rgp-row" style="--rc:${C.col}"><div class="rgp-h"><b>${esc(C.name)}</b><em>${pips}</em><span>${st}</span></div>${typeof epLine==="function"?epLine(G,r):""}</div>`;}).join("");
    return `<section class="px card rg-path"><h3>四地方の道</h3>${rows}<div class="mfoot"><button class="btn" data-act="arcmap" data-v="4">物語マップ</button><button class="btn primary" data-act="rgtravel" ${ok?"":"disabled"}>出発する ▸</button></div></section>`;},
  travelHTML(G){const R=G.region,wk=this.tripWeek(G),now=wk===G.week;
    if(R.trip){const T=R.trip,D=ROAD_DEST[T.dest];return `<h2>🚐 遠征 · 四地方王座戦</h2><p>予定の行き先：<b>${esc(D?D.name:"")}</b> 第${T.wk}週 · 出場：${esc(G.F[T.fid]?G.F[T.fid].name:"")}</p><p class="meta">その週になったら、週を終えて出発する</p><div class="mfoot"><button class="btn" data-act="rgcancel">遠征をやめる（返金）</button><button class="btn primary" data-act="closeModal">閉じる</button></div>`;}
    const rows=RG_ORDER.map(r=>{const C=RG[r],B=(R.belts||{})[r]||{};if(!this.regOpen(G,r))return `<div class="rgt-reg rgt-lock" style="--rc:${C.col}"><b>${esc(C.name)}</b><small>${rgPx("lock")}${esc(this.regNeed(r))}</small></div>`;return `<div class="rgt-reg" style="--rc:${C.col}"><b>${esc(C.name)}</b><div class="rgt-pv">${C.prov.map(p=>{const D=ROAD_DEST[p];if(!D)return "";const got=!!B[p];
      return `<button class="btn sm ${got?"":"gold"}" data-act="rgtravelto" data-v="${p}">${esc(D.name)}<small>${got?`観光 · 地元リング`:`${D.km} km`}</small></button>`;}).join("")}</div>${this.finBtn(G,r)}</div>`;}).join("");
    return `<h2>🚐 遠征 · 四地方王座戦</h2>${roadSignHTML(G)}<p class="meta">${!wk?"今年は、もう旅に出られる週がない":now?"県を選べば、今週すぐに出発できる":`今週はまだ出発できない · 出発できるのは第${wk}週（予約はできる）`}</p>
      <div class="rgt-list">${rows}</div>${G.devTravel?this.travelDevHTML(G):""}<div class="mfoot"><button class="btn" data-act="closeModal">閉じる</button></div>`;},
  /* v1.91.77 (Man): the travel test save (#demo=travel_test) gets a small test panel — swap the camp vehicle, send Kru Daeng on leave, reset */
  travelDevHTML(G){const cur=roadCarKey(G),cars=["none","tuktuk","citycar","pickup","songthaew","minibus","vipvan","evsuv","evvan","limo","tourbus"],away=!roadCoachIn(G);
    return `<div class="rgt-dev"><b>🧪 遠征テストモード</b>
      <div><small>ジムの車</small>${cars.map(k=>`<button class="btn sm ${k===cur?"gold":""}" data-act="rgtdev" data-v="car:${k}">${esc(roadCarName(k))} · ${Math.max(1,(k==="none"?4:ROAD_CAR[k].seats)-1-(away?0:1))}人</button>`).join("")}</div>
      <div><button class="btn sm ${away?"gold":""}" data-act="rgtdev" data-v="coach">${away?"クルー・デーンは休み（押すと戻る）":"クルー・デーンを休ませる"}</button><button class="btn sm" data-act="rgtdev" data-v="reset">リセット：遠征中止 · ベルト返却 · 資金 ฿200,000</button><button class="btn sm" data-act="rgtdev" data-v="quick">${G.region.quickPref?"閉じる":"オン"}さくっと行く</button></div></div>`;}
};

/* round 11: the underground final — state, the region-page card, the line-up and the five bouts */
Object.assign(REGION,{
  /* v1.91.47 (playtest): three years in with a cup, no new challenge letters — the series in progress ends, then the closing ceremony comes (before, a player who always re-accepted at once never reached it) */
  overTime(G){const R=G.region;if(!R||(R.cups||[]).length>=4||rgEd(G)>=2)return false; /* later editions have no time limit */return R.close!=null||((R.cups||[]).length>=1&&gameWeek(G)>=(R.startAbs||0)+156);},
  closeDue(G){const R=G.region,now=gameWeek(G),cups=R.cups||[];if(R.close)return false;
    if(cups.length>=4){const last=R.champ[cups[3]];return now>=((last&&last.wonAbs)||0)+2;}
    /* the tournament runs its course without four cups: three years in, nothing in progress */
    return cups.length>=1&&now>=(R.startAbs||0)+156&&!RG_ORDER.some(r=>R.champ[r]&&R.champ[r].state==="series")&&!R.trip;},
  openFinal(G){const R=G.region,now=gameWeek(G);R.close=now;R.final={stage:"prep",abs:now+3,prep:null,tries:0,won:false,intelAbs:now+1};},
  /* v1.91.72 (Man): the black card is Krerk's own challenge — a black letter with a blinking red frame that is also the way into the warehouse */
  blackCard(G){const R=G.region,F=R.final;if(!F)return;const wk=((F.abs-1)%52)+1;
    const ps=R.closeDare?"\n\n追伸 あの夜、あなたは「うちのジムに選手をよこせ」と言いましたね。五人送ります":R.closeFace?"\n\n追伸 うちの娘は、人の名前を尋ねたことがありません。あの夜、あなたの名前を尋ねました":"";
    addMail(G,{kind:"letter",tone:"black",bk:1,from:"クルーク・ナーガ",title:"黒いカード",body:`シリチャイジムのマネージャー様

四地方王座戦を主催して三年、私はずっとあの四人の王者を待っていました。彼女たちが来ない理由は、あなたです

では、確かめましょう。断る勇気を教えるジムが、いつまで立っていられるか

五対五 · 旧飲料工場の倉庫、クロントイ港
開始は第${wk}週以降
オープンルール、投げあり、関節技あり · 賞金なし、取材なし、言い訳なし

扉は毎晩開けてあります。選手をよこしてください

— クルーク・ナーガ${ps}`});},
  letterAct(m){const R=G.region,F=R&&R.final;if(!F)return "";if(m.lg)return `<button class="btn gold big" data-act="rglegopen">✦ 伝説級を開く ▸</button>`;if(F.won)return `<p class="meta center">シリチャイジムが地下試合に勝利 ${esc(F.score||"")}</p>`;const now=gameWeek(G);
    return now<F.abs?`<p class="meta center">行けるのは第${((F.abs-1)%52)+1}週から · 残りの練習期間 ${F.abs-now} 週</p>`:`<button class="btn red big" data-act="rgfline">${rgPx("card")}クロントイ港の倉庫へ行く ▸</button>`;},
  finalWeekly(G){const R=G.region,F=R.final,now=gameWeek(G);if(!F||F.intel||now<F.intelAbs)return;F.intel=1;
    addMail(G,{kind:"letter",tone:"naka",from:"（署名なし）",title:"ナーガリーグのチーム情報",body:"誰が送ったのかは聞かないでください\n\n"+NL_ORDER.map(k=>`${NL[k].name} · ${NL[k].art}\n${NL[k].tip||""}`).join("\n\n")+"\n\nラダは、そちらのジム全員の過去の試合映像を探しています。見たことのない相手は、彼女にも読めません\n\n追伸 タブレットは、もう返さなくていいです"});},
  finalCard(G){const R=G.region,F=R.final;if(!F)return "";const now=gameWeek(G),ready=now>=F.abs,wk=((F.abs-1)%52)+1;
    const team=F.intel?`<div class="rg-nl">${NL_ORDER.map(k=>`<div class="kv-row"><span><b>${esc(NL[k].name)}</b> <small>${esc(NL[k].art)}</small></span><small>${NL[k].nlsk.map(s=>esc(s.name)).join(" · ")}</small></div>`).join("")}</div>`:`<p class="meta">ナーガリーグのチームのことは、まだ何も分かっていない</p>`;
    if(F.won)return `<section class="px card rg-final won"><h3>地下試合 · ナーガリーグ</h3><p>シリチャイジムの勝利 ${F.score||""} · ${F.beatLadda?"ラダも倒した":"ラダはまだ誰にも負けていない"}</p></section>`;
    return `<section class="px card rg-final"><h3>${rgPx("card")}黒いカード · 地下試合 ナーガリーグ</h3>
      <p class="meta">五対五 · 三勝したほうの勝ち · オープンルール、投げあり、関節技あり · 賞金なし${F.tries?` · 挑戦 ${F.tries}回`:""} · 選手と対策は、試合前の画面で一試合ずつ選ぶ</p>
      <h4>ナーガリーグのチーム</h4>${team}
      <div class="mfoot">${ready?`<button class="btn primary" data-act="rgfline">${F.live?"倉庫に戻って続きを戦う ▸":"地下の倉庫へ行く ▸"}</button>`:`<span class="meta">行けるのは第${wk}週から · 残りの練習期間 ${F.abs-now}週</span>`}</div></section>`;},
  finalPool(G){return roster(G).filter(f=>!f.injury&&!isAway(G,f.id));},
  /* v1.91.176 (Man): with fewer than five fighters able to go, one fighter may take two bouts in the night */
  finalCap(G){return this.finalPool(G).length<NL_ORDER.length?2:1;},
  /* v1.91.218 (Man): the corner's read on each pick for this bout — 48 quick sims on her current state, cached for the week */
  finalOdds(k,f){const o=G.F["nl_"+k];if(!o||!f)return 0;const key=`${k}|${f.id}|${gameWeek(G)}|${f.lvl}|${Math.round(f.fatigue||0)}|${f.injury||0}`;UI.rgOdds=UI.rgOdds||{};if(UI.rgOdds[key]!=null)return UI.rgOdds[key];
    let w=0;const N=48;for(let i=0;i<N;i++){const M={...f,a:{...f.a}},O={...o,a:{...o.a}};const Q=quickFight(M,O,7717+i*97,5);if(Q.result.win==="A")w++;else if(Q.result.win==="D")w+=.5;}
    return UI.rgOdds[key]=w/N;},
  finalUses(F,id){const L=F.line||{},C=F.cur||{};return NL_ORDER.filter(x=>L[x]===id&&C[x]).length;},
  /* v1.91.72 (Man): a loading screen on the way in — the board opens only when every portrait and sprite of the night is ready (no blank, stuck cards) */
  finalLoad(done){if(typeof document==="undefined"){done();return;}const pool=this.finalPool(G),ref=pool[0]||roster(G)[0];for(const k of NL_ORDER)if(!G.F["nl_"+k]&&ref)nlFighter(G,k,ref);
    const L=["bg_naka_underground","lada_fight_happy","lada_fight_angry","nl_rosa_win_por",...NL_ORDER.filter(k=>k!=="ladda").map(k=>`nl_${k}_por`),...NL_ORDER.map(k=>G.F["nl_"+k]&&G.F["nl_"+k].sprite?G.F["nl_"+k].sprite+"_sheet":null).filter(Boolean),"nl_ladda_hood_sheet","nl_ladda_sheet","nl_ladda_blood_sheet",...pool.map(f=>`${f.id}_fight_happy`)];
    const el=document.createElement("div");el.className="rg-load";el.innerHTML=`<div class="rgl-in"><b>${rgPx("card")}クロントイ港</b><p>ジムの車が廃倉庫の並ぶ路地へ入っていく。ヘッドライトが、少し開いたまま待っている鉄の扉を照らす…</p><div class="rgl-bar"><i></i></div></div>`;document.body.appendChild(el);
    const bar=el.querySelector(".rgl-bar i");let n=0;const one=src=>new Promise(r=>{const im=new Image();im.onload=im.onerror=()=>{n++;bar.style.width=Math.round(n/L.length*100)+"%";r();};im.src=standArt(src);});
    const t0=Date.now();Promise.race([Promise.all(L.map(one)),new Promise(r=>setTimeout(r,8000))]).then(()=>setTimeout(()=>{el.remove();done();},Math.max(0,1100-(Date.now()-t0))));},
  vsArt(f,side,win){const A={kati:1,mali:1,rin:1,ploy:1,fah:1,baibua:1,tabtim:1,alicia:1,chaba:1,pailin:1};
    if(f.nl==="ladda")return `<img src="${ASSET}lada_fight_${win?"happy":"angry"}.webp" alt="">`;
    if(f.nl)return `<img src="${ASSET}nl_${f.nl}${f.nl==="rosa"&&win?"_win":""}_por.webp" alt="">`; /* v1.91.23: Man's Naka League portraits */
    if(A[f.id])return `<img src="${standArt(f.id+"_fight_happy")}" alt="">`; /* v1.91.327: the champions' new art is .png — the hardcoded .webp showed Alicia & co. in their old design */
    return `<canvas width="128" height="128" data-sprite="${f.id}" data-mode="guard" ${side==="r"?'data-flip="1"':""}></canvas>`;},
  boardHTML(){const R=G.region,F=R.final,pool=this.finalPool(G),L=F.line=F.line||{},K=F.clear=F.clear||{};
    if(!F.live){F.cur={};F.clear={};for(const k in K)delete K[k];} /* v1.91.53 (Man): a lost night starts again from bout 1 (v1.91.24 kept the bouts already won) */
    const C=F.cur=F.cur||{};
    for(const k of NL_ORDER)if(!C[k]&&k!==F.inBout&&L[k]&&!pool.some(f=>f.id===L[k]))delete L[k];
    for(const k of NL_ORDER)if(!C[k]&&k!==F.inBout)delete L[k]; /* v1.91.282 (playtest): never the bout being fought — the board redrawn mid-bout wiped her name, so "one bout each" stopped counting her */ /* v1.91.72 (Man): our side starts empty — each bout's fighter is picked when that bout comes up, then the prep screen locks her in */
    const ref=pool[0]||roster(G)[0];for(const k of NL_ORDER)if(!G.F["nl_"+k]&&ref)nlFighter(G,k,ref);
    const v=Object.values(C),w=v.filter(x=>x==="W").length,l=v.filter(x=>x==="L").length,next=NL_ORDER.find(k=>!C[k]);
    if(UI.rgPick&&!C[UI.rgPick]){const k=UI.rgPick,o=G.F["nl_"+k],at=id=>NL_ORDER.find(x=>L[x]===id);
      return `<div class="vsb"><h2>第${NL_ORDER.indexOf(k)+1}試合 · 誰を出す？ 相手は${/^[A-Za-z]/.test(NL[k].name)?" ":""}${esc(NL[k].name)}</h2><p class="meta">${esc(NL[k].art)}</p>
        ${(()=>{const od=pool.map(f=>this.finalOdds(k,f)),best=Math.max(...pool.map((f,i)=>this.finalUses(F,f.id)>=this.finalCap(G)?-1:od[i]));return `<div class="vs-pick">${pool.map((f,i)=>{const u=this.finalUses(F,f.id),cap=this.finalCap(G),done=u>=cap,p=od[i],bd=p>=.45?["up","有利"]:p>=.25?["even","互角"]:["down","不利"];return `<button class="vs-pc${!done&&p===best?" best":""}" data-act="rgfset" data-v="${k}|${f.id}" ${done?"disabled":""}>
          <span class="vs-art">${this.vsArt(f,"r")}</span><b>${esc(f.name)}</b><small>Lv.${f.lvl||1}${done?(cap>1?" · もう二試合出た":" · もう出た"):u?" · 今夜二試合目":""}</small>${done?"":`<i class="vs-odds ${bd[0]}">${bd[1]}${p===best?" · いちばん向いている":""}</i>`}</button>`;}).join("")}</div>`;})()}
        <p class="meta center">今の状態をもとにセコンド陣が予想。相手対策の練習はまだ含まない</p>
        ${this.finalCap(G)>1?`<p class="meta center">ジムの選手が五人に足りない · 今夜は一人だけ二試合出られる</p>`:""}
        <div class="mfoot"><button class="btn" data-act="rgfpickx">戻る</button></div></div>`;}
    const stamp=(r,sd)=>r?`<i class="vs-st ${sd} ${r==="W"?"w":r==="L"?"l":"d"}">${r==="W"?"WIN":r==="L"?"LOSE":"DRAW"}</i>`:"";
    const rows=NL_ORDER.map((k,i)=>{const o=G.F["nl_"+k],kept=!!(K[k]&&!L[k]),me=kept?G.F[K[k]]:L[k]&&G.F[L[k]],r=C[k],their=r==="W"?"L":r==="L"?"W":r;
      return `<div class="vs-row ${r?"done":""} ${kept?"kept":""} ${k===next?"next":""}">
        <div class="vs-l ${r&&their!=="W"?"lost":""}"><span class="vs-art">${o?this.vsArt(o,"l",their==="W"):""}</span><span class="vs-tx">${(n=>`<b>${esc(n[0])}</b>${n[1]?`<em>${esc(n.slice(1).join(" "))}</em>`:""}`)(NL[k].name.split(/[ ・·]/))}<small>${esc(NL[k].art)}</small></span></div>
        <div class="vs-mid">VS<small>第${i+1}試合</small></div>
        <button class="vs-r ${r&&r!=="W"?"lost":""}" data-act="rgfslot" data-v="${k}" ${r||k!==next?"disabled":""}>${me?`<span class="vs-tx"><b>${esc(me.name)}</b><small>${kept?"前回勝利":`Lv.${me.lvl||1}`}</small></span><span class="vs-art">${this.vsArt(me,"r")}</span>`:`<span class="vs-tx vs-empty"><b>${k===next?"＋ 選手を選ぶ":"待機中"}</b></span>`}</button>${stamp(their,"vsl")}${stamp(r,"vsr")}</div>`;}).join("");
    const nk=next&&NL_ORDER.indexOf(next)+1,cap=this.finalCap(G),left=pool.filter(f=>this.finalUses(F,f.id)<cap).length;
    return `<div class="vsb"><div class="vs-head"><span class="vs-tl">ナーガリーグ</span><b class="vs-sc">${w>0||l>0?`${l} – ${w}`:"VS"}</b><span class="vs-tr">シリチャイジム</span></div>
      <p class="meta vs-sub">五対五 · 三勝したほうの勝ち · 次の試合の青い枠をタップして選手を選び、試合の準備をする · 負けたら第一試合からやり直し、挑戦は来週から · 試合後にケガは残らない${cap>1?" · 選手が五人に足りない：一人だけ二試合出られる":""}</p>
      <div class="vs-rows">${rows}</div>
      <div class="mfoot">${next?`${F.live?"":`<button class="btn" data-act="closeModal">あとで</button>`}${left?`<button class="btn primary" data-act="rgfslot" data-v="${next}">第${nk}試合の選手を選ぶ ▸</button>`:`<button class="btn red" data-act="rgfforfeit">出せる選手がいない · 第${nk}試合を棄権</button>`}`:`<button class="btn primary" data-act="rgfend">地下試合の結果を見る ▸</button>`}</div></div>`;},
  finalNext(){const R=G.region,F=R.final,C=F.cur=F.cur||{},k=NL_ORDER.find(x=>!C[x]);if(!k||!(F.line||{})[k])return;UI.modal=null;UI.rgPick=null;
    F.live=true;this.finalBout(k);},
  finalBout(k){const R=G.region,F=R.final,i=NL_ORDER.indexOf(k),me=G.F[F.line[k]];if(!me)return;
    const keep={injury:me.injury||0,fatigue:me.fatigue||0},o=nlFighter(G,k,me);
    const b={id:`nlf${F.tries||0}_${i}_${gameWeek(G)}`,a:me.id,b:o.id,week:G.week,tier:"exhibition",tierName:"ナーガ地下試合",rounds:5,win:0,lose:0,bg:"bg_naka_underground.webp",gprep:null,region:{nlfinal:k}};
    G.bookings.push(b);save();
    const S=NL_SAY[k],spk=t=>k==="ladda"?{n:"lada",l:"fight",f:"happy",t}:{n:"npc",who:NL[k].name,t},
      after=()=>{const res=F.cur[k],t=S&&(res==="W"?S.lose:res==="L"?S.win:null);const fin=()=>{UI.modal={type:"rgfline"};render();};
        if(t)playScene([spk(t)],fin,{bg:"naka_underground",look:"fight"});else if(k==="ladda"&&res==="L")playScene([{n:"nar",t:"ラダは指の節についた血をなめ、小さく鼻歌を歌いながらコーナーへ戻る。そして、ゲームを一つ終えたみたいに、シリチャイ側へ手を振った"}],fin,{bg:"naka_underground",look:"fight"});else fin();};
    F.inBout=k;const go=()=>openFight(b,()=>{G.bookings=G.bookings.filter(x=>x.id!==b.id);me.injury=keep.injury;me.fatigue=keep.fatigue;this.flush(G);
      if(!F.cur[k])F.cur[k]="L";F.inBout=null;save();after();});
    if(S)playScene([{...spk(F.tries?S.again:S.first),...(k==="ladda"?{f:"beckon"}:{})}],go,{bg:"naka_underground",look:"fight"});else go();},
  finalEnd(){const R=G.region,F=R.final,v=Object.values(F.cur||{}),w=v.filter(x=>x==="W").length,l=v.filter(x=>x==="L").length,beat=(F.cur||{}).ladda==="W";F.tries=(F.tries||0)+1;F.live=false;UI.modal=null;
    if(w>=3){for(const m of G.mail||[])if(m.bk)m.done=true;F.won=true;F.stage="done";F.wonAbs=gameWeek(G);F.score=`${w}–${l}`;F.beatLadda=beat;R.hall=R.hall||[];R.hall.push({k:"naka",season:G.season||1,score:F.score,ladda:beat});
      for(const r of RG_ORDER)rgTouch(G,RG_CID[r]);G.rep+=3;
      AU.startMusic&&AU.startMusic("victory");playScene(rgFinalWin(G,w,l,beat,F.line.ladda),()=>{AU.startMusic&&AU.startMusic("hub");save();render();},{bg:"naka_underground",look:"casual"});return;}
    F.abs=gameWeek(G)+1;F.cur={};F.clear={}; /* v1.91.53 (Man): back next week at the earliest, from bout 1 */
    playScene(rgFinalLose(G,w,l),()=>{save();UI.modal={type:"rgflost"};render();},{bg:"naka_underground",look:"casual"});},
});
/* v1.91.27 (Man): legend mode — optional, after the underground final. Stars: ★ win · ★★ win without going down · ★★★ that, and inside the distance */
const LEG_UP={n:1.05,l:.6}, /* v1.91.38: the final got harder — legend members stay where they were (~29%), legend Ladda stays above the final */LEG_DUST=4;
Object.assign(REGION,{
  legStars(n){return `<span class="rg-stars">${[1,2,3].map(i=>`<i class="${i<=n?"on":""}">★</i>`).join("")}</span>`;},
  legendCard(G){const R=G.region,F=R.final;if(!F||!F.won)return "";const L=R.legend=R.legend||{},tot=NL_ORDER.reduce((a,k)=>a+(L[k]||0),0),used=R.legWk===gameWeek(G);
    return `<section class="px card rg-final rg-leg ${tot>=15?"won":""}"><h3>✦ 伝説級 · ナーガリーグ <small class="meta">${tot}/15 星</small></h3>
      <p class="meta">自由参加 · 地下試合の決勝より強い · 週1試合 · ケガと疲労は通常どおり · ★ 勝利 · ★★ 一度もダウンせず勝利 · ★★★ ダウンなしで途中決着 · 新しい星1つにつき星のかけら ${LEG_DUST}</p>
      <div class="rg-nl">${NL_ORDER.map(k=>`<div class="kv-row"><span><b>${esc(NL[k].name)}</b> <small>${esc(NL[k].art)}</small></span><span>${this.legStars(L[k]||0)} <button class="btn sm" data-act="rglegpick" data-v="${k}" ${used?"disabled":""}>挑戦 ▸</button></span></div>`).join("")}</div>
      ${used?`<p class="meta">今週の伝説級はもう戦った</p>`:""}</section>`;},
  /* v1.91.78 (Man): the legend tier opens from a Naka letter (the regional tab is only the ranking board now) */
  legendMail(G){const R=G.region,F=R&&R.final;if(!F||!F.won||R.legMail)return;R.legMail=1;
    addMail(G,{kind:"letter",tone:"naka",lg:1,from:"ナーガリーグ",title:"伝説級 · ナーガリーグ",body:"シリチャイジムへ\n\nナーガリーグのチームが練習を再開した。あの夜よりも強くなっている\nまた会いたい者は、週に一試合だけ受けて立つ。オープンルール、五ラウンド\n\n星を十五個集めれば、そのジムが本物だと認めよう"});},
  legPickHTML(k){const R=G.region,pool=this.finalPool(G),L=R.legend||{};
    return `<h2>伝説級 · ${esc(NL[k].name)}</h2><p class="meta">${esc(NL[k].art)} · 現在 ${this.legStars(L[k]||0)} · 5ラウンド オープンルール</p>
      <div class="vs-pick">${pool.map(f=>`<button class="vs-pc" data-act="rglego" data-v="${k}|${f.id}"><span class="vs-art">${this.vsArt(f,"r")}</span><b>${esc(f.name)}</b><small>Lv.${f.lvl||1}</small></button>`).join("")}</div>
      ${pool.length?"":`<p class="redt">試合に出られる選手がいない</p>`}<div class="mfoot"><button class="btn" data-act="closeModal">あとで</button></div>`;},
  legGo(k,id){const R=G.region,me=G.F[id];if(!me||R.legWk===gameWeek(G))return;UI.modal=null;R.legWk=gameWeek(G);
    const o=nlFighter(G,k,me,0,0,true),b={id:`nlleg_${k}_${gameWeek(G)}`,a:me.id,b:o.id,week:G.week,tier:"exhibition",tierName:"ナーガ地下試合",rounds:5,win:0,lose:0,bg:"bg_naka_underground.webp",region:{nlleg:k}};
    G.bookings.push(b);save();openFight(b,()=>{G.bookings=G.bookings.filter(x=>x.id!==b.id);this.flush(G);save();render();});},
  legResult(G,k,p){const R=G.region,L=R.legend=R.legend||{},st=p.res==="W"?1+(p.kdA?0:1)+(!p.kdA&&p.stop?1:0):0,was=L[k]||0;
    if(st>was){L[k]=st;G.dust=(G.dust||0)+(st-was)*LEG_DUST;toast&&toast(`伝説級 · ${NL[k].name} ${"★".repeat(st)} · 星のかけら +${(st-was)*LEG_DUST}`);}
    const tot=NL_ORDER.reduce((a,x)=>a+(L[x]||0),0);if(tot>=15&&!R.legAll){R.legAll=gameWeek(G);G.rep+=2;R.hall=R.hall||[];R.hall.push({k:"legend",season:G.season||1});
      G.log=G.log||[];G.log.push("伝説級ナーガリーグ 15星達成 · 名声 +2");}},
});
if(typeof ACT!=="undefined")Object.assign(ACT,{
  rgtier:d=>{if(!rgTierOn()||!G.region||!RG_TIER[d.v]||rgTierLock(G))return;G.wdiff=d.v;G.region.tier=d.v;toast(`難易度：${RG_TIER[d.v].ic} ${RG_TIER[d.v].n}`);render();},
  rglegpick:d=>{if(!G.region||!G.region.final||!G.region.final.won)return;UI.modal={type:"rgleg",k:d.v};render();},
  rglego:d=>{const [k,id]=d.v.split("|");REGION.legGo(k,id);},
  rgfprep:d=>{const F=G.region&&G.region.final;if(!F||F.won)return;F.prep=d.v;save();render();},
  rgfline:()=>{const F=G.region&&G.region.final;if(!F||F.won||gameWeek(G)<F.abs)return;UI.rgPick=null;UI.modal=null;render();REGION.finalLoad(()=>{const open=()=>{UI.modal={type:"rgfline"};render();};if(F.live){open();return;}
    F.live=true;save();AU.startMusic&&AU.startMusic("hub");playScene(rgFinalIntro(G),open,{bg:"naka_underground",look:"casual"});});},
  rgfswap:()=>{const U=UI.fight;if(!U||!U.b||!U.b.region||!U.b.region.nlfinal||U.stage!=="pre")return;const k=U.b.region.nlfinal,F=G.region.final;G.bookings=G.bookings.filter(x=>x.id!==U.b.id);if(F.line)delete F.line[k];UI.fight=null;UI.rgPick=k;UI.modal={type:"rgfline"};save();render();},
  rgfp:d=>{const U=UI.fight;if(U&&U.b&&U.b.region&&U.b.region.nlfinal){U.b.gprep=d.v;render();}},
  rgfslot:d=>{const F=G.region.final;if((F.cur||{})[d.v])return;UI.rgPick=d.v;render();},
  rgfpickx:()=>{UI.rgPick=null;render();},
  rgfset:d=>{const [k,id]=d.v.split("|"),F=G.region.final,L=F.line=F.line||{},C=F.cur||{};if(C[k])return;
    if(REGION.finalUses(F,id)>=REGION.finalCap(G))return;L[k]=id;UI.rgPick=null;save();REGION.finalNext();},
  rgfforfeit:()=>{const F=G.region.final,k=NL_ORDER.find(x=>!(F.cur||{})[x]);if(!k)return;F.cur=F.cur||{};F.cur[k]="L";F.live=true;save();render();},
  rgfgo:()=>REGION.finalNext(),
  rgfend:()=>{const F=G.region.final;if(NL_ORDER.every(k=>(F.cur||{})[k]))REGION.finalEnd();},
  rgfagain:()=>{const F=G.region.final;if(gameWeek(G)<F.abs){UI.modal=null;render();return;}F.cur={};F.live=false;UI.rgPick=null;UI.modal={type:"rgfline"};render();},
  rgfhome:()=>{const F=G.region.final;F.abs=gameWeek(G)+1;UI.modal=null;addMail(G,{kind:"letter",tone:"black",bk:1,from:"クルーク・ナーガ",title:"新しい黒いカード",body:"扉はまだ開いていますよ、マネージャー\n傷を治して、またどうぞ\n\n— クルーク・ナーガ"});save();render();},
});
if(typeof XMODAL!=="undefined"){XMODAL.rgfline=()=>({body:REGION.boardHTML(),foot:false});XMODAL.rgleg=m=>({body:REGION.legPickHTML(m.k),foot:false});
  XMODAL.rgflost=()=>({body:`<h2>地下試合に敗北</h2><p>次は第一試合から五試合すべてやり直し · 練習に戻ろう。来週から、または準備ができてから、チームを組み直して挑める</p><div class="mfoot"><button class="btn primary" data-act="rgfhome">練習に戻る</button></div>`,foot:false});}
if(typeof XMODAL!=="undefined"){XMODAL.rgplan=m=>({body:REGION.planHTML(m.dest),foot:false});XMODAL.rgtravel=()=>({body:REGION.travelHTML(G),foot:false});XMODAL.rgfin=m=>({body:REGION.finHTML(m.r),foot:false});XMODAL.rglegend=()=>({body:`${REGION.legendCard(G)}<div class="mfoot"><button class="btn" data-act="closeModal">閉じる</button></div>`,foot:false});XMODAL.rgser=m=>({body:REGION.seriesHTML(m.r),foot:false});}
if(typeof ACT!=="undefined")Object.assign(ACT,{
  lbgo:d=>{UI.modal=null;lbStart(G,d.v);},
  nltest:d=>{if(REGION_LIVE)return;nlTest(d.v);},
  rgplan:d=>{UI.rgFid=null;UI.rgParty=null;UI.rgNow=false;UI.rgStep=1;UI.modal={type:"rgplan",dest:d.v};render();},
  rgfinopen:d=>{UI.modal={type:"rgfin",r:d.v};render();},
  rglegopen:()=>{if(!G.region||!G.region.final||!G.region.final.won)return;REGION.css();UI.modal={type:"rglegend"};render();},
  rgtravel:()=>{if(!REGION.travelOk(G)){if(G.region&&(!G.region.gala||G.region.galaDone===0))toast("先にバンコクの発表会へ行ってから出発しよう");return;}UI.modal={type:"rgtravel"};render();},
  rgtravelto:d=>{UI.rgFid=null;UI.rgParty=null;UI.rgNow=true;UI.rgStep=1;UI.modal={type:"rgplan",dest:d.v};render();},
  rgparty:d=>{const P=UI.rgParty=UI.rgParty||[],i=P.indexOf(d.v);if(i>=0)P.splice(i,1);else if(P.length<roadSeats(G))P.push(d.v);render();},
  rgstep:d=>{UI.rgStep=+d.v;render();},
  rgcoach:()=>{UI.rgNoCoach=!UI.rgNoCoach;if(UI.rgParty)UI.rgParty=UI.rgParty.slice(0,roadSeats(G));render();},
  rgtdev:d=>{if(!G.devTravel)return;const v=d.v,R=G.region;
    if(v.startsWith("car:")){const k=v.slice(4);G.decor=G.decor||{};G.decor.vehicle=k;G.decorUnlocks=G.decorUnlocks||{};G.decorUnlocks.vehicle=[...new Set([...(G.decorUnlocks.vehicle||[]),k])];}
    else if(v==="coach"){G.coachAwayAbs=roadCoachIn(G)?gameWeek(G)+4:0;}
    else if(v==="quick"){R.quickPref=!R.quickPref;}
    else if(v==="reset"){REGION.cancel(G);R.nextTripAbs=0;for(const r of RG_ORDER){const B=R.belts[r]||{};RG[r].prov.slice(2).forEach(p=>delete B[p]);R.belts[r]=B;}G.cash=Math.max(G.cash,200000);G.bookings=G.bookings.filter(b=>b.week!==G.week||!(G.F[b.a]&&G.F[b.a].camp==="player"));}
    save();render();},
  rggonow:d=>{const r=REGION.book(G,d.v,UI.rgFid,true);if(!r.ok){toast(r.why);return;}UI.modal=null;UI.rgParty=null;UI.rgNow=false;AU.sfx&&AU.sfx("level");save();endWeek();},
  rgfid:d=>{UI.rgFid=d.v;render();},
  rgclosetest:()=>{const R=G.region,first=R&&!R.final;if(first)REGION.openFinal(G);REGION.playClose(()=>{if(first)REGION.blackCard(G);save();render();});}, /* v1.91.85: the test button also deals the black card (Man watched the closing from here and never got one) */
  rgquick:()=>{G.region.quickPref=!G.region.quickPref;save();render();},
  rggo:d=>{const r=REGION.book(G,d.v,UI.rgFid);if(!r.ok){toast(r.why);return;}UI.modal=null;UI.rgParty=null;AU.sfx&&AU.sfx("plan");toast(`遠征を予約 第${r.wk}週 · 旅費を支払った ${fmt(r.cost)}`);save();render();},
  rgvisit:d=>{const r=d.v,c=G.region.champ[r],cid=REGION.champId[r];if(!c||c.visit!=="due")return;
    playScene(RG_VISIT[r](G),()=>DUEL.open(r,false,res=>{if(!res){render();return;}c.visit="done";const T=DUEL_TALK[r];
      playScene([{n:cid,f:res.w>=2?"flustered":"happy",l:"casual",t:res.w>=2?T.win:T.lose},{n:"nar",t:`${RG[r].champ}は夕方に帰っていった · 第2試合は地方王座の会場で会おう`}],()=>{const g=typeof cardCheck==="function"?cardCheck(G):[];if(g.length){G.cardPend=(G.cardPend||[]).concat(g);UI.modal={type:"cardnew"};}save();render();},{bg:"camp",look:"casual"});}),{bg:"camp",look:"casual"});},
  rgduel:d=>{DUEL.open(d.v,true,()=>render());},
  rgser:d=>{UI.rgFid=null;UI.modal={type:"rgser",r:d.v};render();},
  rgsfid:d=>{UI.rgFid=d.v;render();},
  rgsgo:d=>{const x=REGION.startSeries(G,d.v,UI.rgFid);if(!x.ok){toast(x.why);return;}UI.modal=null;AU.sfx&&AU.sfx("sign");toast(`挑戦を受けた · 第1試合 第${x.s.wk}週${x.s.season!==(G.season||1)?" 来年":""}`);save();render();},
  rgcancel:()=>{if(REGION.cancel(G)){toast("遠征をやめた。旅費は返金された");save();render();}},
  rgdevstart:()=>{if(REGION_LIVE)return;regionStart(G);save();render();},
  rgchat:d=>{const f=G.F[d.v];if(!f)return;f.met=true;rgTouch(G,d.v);chatOpen(d.v);},
  rggala:d=>{if(REGION_LIVE)return;const R=G.region;if(d.v==="c1"){const r=R.cups[0];playScene(rgCup1(G,r),()=>{R.c1=R.c1||"seen";save();render();},{bg:"camp",look:"casual"});return;}
    playScene(rgGala(G),()=>{R.gala=1;R.galaDone=1;save();render();},{bg:"gala",look:"casual"});}});
/* ---------- v1.91.28 round 12 (Man): after the underground final the regional champions ask to join, one at a time ----------
   hidden bar: closeness (R.meet) ≥ RG_JOIN_MIN · offers come in order of closeness, 4 weeks apart · accepting needs a free room (5 + dorm level) and the signing fee
   she arrives the next week (leaving her old camp + arriving at Sirichai) at ~70% of her champion level/stats, with skill points for her lineage's tree (the partner girl's)
   romance (Man): one-love or two-timing only — never the harem team. Kept on its own track (R.lov / R.ex), shown through relState */
const rgBondOf=m=>Math.min(70,Math.round((m||0)*3));
const RG0=Object.fromEntries(Object.entries(RG).map(([r,C])=>[r,{name:C.name,champ:C.champ,nick:C.nick}]));
const RG_HOME_LINE={baibua:2,tabtim:1,alicia:2,chaba:0}; /* Baibua counters (Tha Sao) · Tabtim keeps range (Korat) · Alicia fights inside (Lopburi) · Chaba presses (Chaiya) */
const RG_JOIN_MIN=12,RG_JOIN_GAP=4,RG_JOIN_FEE=200000,RG_JOIN_WAGE=5000; /* v1.91.30 (Man): a regional champion costs a fortune, and is worth it · v1.91.220 (Man): fee 350k → 200k so a champion who fights pays herself back in about a season */
/* v1.91.30 (Man): every champion brings something the camp wants — her ring perk stays, plus a camp-wide gift */
/* v1.91.43: each joined champion's own Lv.42 legend skills — old id (her partner's) → [new id, name, desc, signature bonus] */
/* v1.91.304 (Man): each champion's own skill tree — her own names and story on every skill (numbers stay her lineage partner's); generated by /home/claude/sk/gen.py */
const RG_SKN={"baibua":{"ts_fast":["パンチからのミドル","パンチを当てて、すぐにミドルキックへつなぐ · キック精度 +3% キックの採点 +8%"],"ts_low":["軸足刈り","ハイキックをかがんでかわし、軸足を払う · キック威力 +8% キック精度 +1.5%"],"k_shin":["山の子のスネ","パッシブ · 山道で育ったスネ · キック練習の疲労が12%減る"],"ts_croc":["後ろ回し蹴り","パンチをかわし、回転してかかとで蹴る · キック精度 +3% キック威力 +10% キックの採点 +8%"],"ts_jab":["ごめんなさいパンチ","先に謝るみたいな軽いパンチ。でも、下がらない · パンチ精度 +3% パンチの採点 +6%"],"ts_elbow":["斜めヒジのカウンター","体を傾けてかわし、斜めのヒジを返す · ヒジ威力 +10% 精度 +1%"],"k_blood":["糸を一本ずつ織る","パッシブ · 一度負けるたびに糸が一本ふえる。おばあちゃんに教わった機織りのように · 負けた試合で得るEXP +20%"],"ts_ring":["両拳アッパー","しゃがんでかわし、両拳でアゴを突き上げる · パンチ精度 +3% パンチ威力 +10% パンチの採点 +8%"],"ts_step":["半歩引いた構え","下がるのは半歩だけ。返せる距離を残す · 回避 +1.5% カウンター +3%"],"heart":["心は下がらない","痛むほど静かになる · 体力45未満で精度 +4%"],"k_grind":["ラーンナーのハーブボール","パッシブ · 実家のスパのハーブボール · すべての練習の疲労 −7%"],"ts_iron":["防ぐ・払う・返す","まず防いで、払って、返す · 回避 +2% カウンター +3% 接近戦の防御 +0.8"],"ts_thunder":["雷鳴の首筋蹴り","Lv.14 · 首筋へ大きく回す蹴り。雷のような音がする · キック精度 +4% キック威力 +12% キックの採点 +10%"],"ts_wind":["ドイルアンの寒風キック","Lv.22 · 達人級 · ドイルアンの寒風のように、冷たく鋭い蹴り · キック威力 +16% キック精度 +4% 回避 +1%"],"ts_bolt":["双雷のバックヒジ","Lv.14 · ジャブから、回転バックヒジを二連続 · ヒジ威力 +14% ヒジ精度 +3% パンチ威力 +6%"],"ts_trunk":["ラーンナーの象牙ヒジ","Lv.22 · 達人級 · 蹴りを受け、象牙のようなヒジを太ももの付け根へ · パンチ威力 +12% ヒジ威力 +12% パンチ精度 +3%"],"ts_heart":["ブア・ターサオの駆け引き","Lv.14 · ブア・ターサオジムの駆け引き。痛むほど正確に · 体力が低いと精度 +5% 回避 +2% 接近戦の防御 +0.6"],"ts_fort":["ターペー門のガード","Lv.22 · 達人級 · チェンマイの城門のように堅いガード · 回避 +3% カウンター +5% 接近戦の防御 +1 スタミナ回復 +10%"],"kati_0a1":["腰を入れたミドルキック","Lv.26 · ターサオの重い蹴り · 腰を全部乗せて、胴の真ん中を蹴る · キック威力 +14% キックの採点 +6%"],"kati_0a2":["チークのスネ","パッシブ · Lv.30 · 古いチーク材のように硬いスネ · キック威力 +3% スタミナ消費 −1%"],"kati_0a3":["同じ場所へ三連蹴り","Lv.34 · ターサオの重い蹴り · 同じ場所を三回蹴る · キック精度 +4% キック威力 +12%"],"kati_0a4":["ヒジを支える蹴り","パッシブ · パンチ・ヒジ系統を補強 · Lv.38 · 蹴りがヒジの道を開く · ヒジ威力 +3% パンチ精度 +1%"],"kati_0b1":["出鼻をくじく蹴り","Lv.26 · 父の手帳の蹴り · 相手が攻める前に蹴って止める · キック精度 +4% キックの採点 +10%"],"kati_0b2":["ピン川の子の目","パッシブ · Lv.30 · 相手がいつ蹴るかを見抜く目 · キック精度 +1.5% 基本精度 +0.4%"],"kati_0b3":["足を替えて蹴る","Lv.34 · 父の手帳の蹴り · 足を入れ替えて、逆の足で蹴る · キックの採点 +12% 回避 +1.5%"],"kati_0b4":["ちょうどいい蹴りの間合い","パッシブ · ガードと心系統を補強 · Lv.38 · 蹴りは届き、相手のパンチは届かない距離 · 回避 +1% 接近戦の防御 +0.3"],"kati_1a1":["ソーク・サップ（打ち下ろし）","Lv.26 · ターサオの接近ヒジ · 蹴りを受け、回転してヒジを振り下ろす · ヒジ威力 +14% ヒジ精度 +2%"],"kati_1a2":["硬いヒジ","パッシブ · Lv.30 · 毎朝サンドバッグで鍛えたヒジ · ヒジ威力 +3% 接近戦の防御 +0.2"],"kati_1a3":["顔を切る斜めヒジ","Lv.34 · ターサオの接近ヒジ · 眉の上を切る斜めのヒジ · ヒジ威力 +12% ヒジの採点 +10%"],"kati_1a4":["接近戦でも冷静","パッシブ · ガードと心系統を補強 · Lv.38 · 接近戦でも、あわてずにいられる · 接近戦の防御 +0.4 体力が低いと精度 +1%"],"kati_1b1":["二拍ジャブ","Lv.26 · 速いジャブ · 目より速い二拍のジャブ · パンチ精度 +4% パンチの採点 +10%"],"kati_1b2":["ツボを知る手","パッシブ · Lv.30 · 小さい頃からマッサージができる手。どこが空いているか分かる · パンチ精度 +1.5% カウンター +1%"],"kati_1b3":["四連コンビネーション","Lv.34 · 速いジャブ · 長いコンビネーションで立て直す隙を与えない · パンチ威力 +10% パンチの採点 +10% スタミナ消費 −2%"],"kati_1b4":["蹴りへつなぐジャブ","パッシブ · キック系統を補強 · Lv.38 · ジャブが蹴りの道を開く · キック精度 +1.5% キックの採点 +4%"],"kati_2a1":["下がらない足腰","Lv.26 · 蓮の根 · 残りの体力が少なくても下がらない · 体力が低いと精度 +4% スタミナ回復 +10%"],"kati_2a2":["ラーンナーの闘志","パッシブ · Lv.30 · ふるさとの人の前では、あきらめない心 · 士気の効果 +1% 体力が低いと精度 +1%"],"kati_2a3":["踏ん張って受ける","Lv.34 · 蓮の根 · 倒れても、前より強く立ち上がる · スタミナ回復 +15% 体力が低いと精度 +3% スタミナ消費 −2%"],"kati_2a4":["静かな心が蹴りを重くする","パッシブ · キック系統を補強 · Lv.38 · 心が静かになると、蹴りは重くなる · キック威力 +3%"],"kati_2b1":["払って返す","Lv.26 · 速攻カウンターガード · 外へ踏み出し、あばらへ返す · カウンター +4% 回避 +1.5%"],"kati_2b2":["おばあちゃんの織り布ガード","パッシブ · Lv.30 · おばあちゃんが織る巻きスカートの柄のように、目の詰まったガード · 回避 +0.8% 接近戦の防御 +0.2"],"kati_2b3":["パンチを払ってヒジ","Lv.34 · 速攻カウンターガード · ヒジを立てて蹴りを受け、返す · カウンター +3% カウンターのパンチ威力 +12% 接近戦の防御 +0.4"],"kati_2b4":["ガードから返すパンチ","パッシブ · パンチ・ヒジ系統を補強 · Lv.38 · ガードから、すぐにパンチを返す · カウンターのパンチ威力 +5% パンチ精度 +1%"]},"tabtim":{"kr_swing":["短いフック","短いけれど、コラートらしく重いフック · パンチ威力 +12% パンチの採点 +5%"],"kr_hook":["ソムタムの杵パンチ","臼をつく杵のように、同じ場所へ何度も振る · パンチ威力 +8% パンチ精度 +1.5%"],"p_iron":["縄を巻いた腕","パッシブ · コラートの縄巻きスタイルで鍛えた腕 · すべての練習の疲労 −6%"],"kr_buffalo":["突進ダブルフック","突っ込みながら、左右のフックを同時に · パンチ精度 +3% パンチ威力 +12% パンチの採点 +6%"],"kr_thunder":["夜叉、姫をさらう","Lv.14 · ルークマイ。パンチの下にもぐって、相手を押し上げる · パンチ威力 +15% パンチ精度 +4%"],"kr_genius":["父の知らないパンチ","Lv.22 · 達人級 · 父ゆずりの重いパンチ。その父は、見に来たことがない · パンチ威力 +12% パンチ精度 +3% 体力が低いと精度 +4% カウンター +3%"],"kr_knee":["長い足の薙ぎ払い","長い足で、胴の真ん中を薙ぐ · キック精度 +3% キックの採点 +8%"],"kr_sweep":["軸足へ突き刺す前蹴り","腕で蹴りを防ぎ、軸足に前蹴りを突き刺す · キック精度 +2% キック威力 +8%"],"p_cold":["笑って負けを吹き飛ばす","パッシブ · 負けたら笑う。明日また練習すればいい · 負けたときの士気低下 −20%"],"kr_clinch":["首を抱えて膝蹴り","首を抱えて、まっすぐな膝を休まず打つ · ヒザ威力 +10% 精度 +2%"],"kr_neck":["ロケット祭りのハイキック","Lv.14 · ロケット祭りのロケットのように、高く飛ぶ蹴り · キック威力 +14% キック精度 +4% キックの採点 +8%"],"kr_tiger":["茶トラの尻尾打ち","Lv.22 · 達人級 · 猫が尻尾を振るみたいに、蹴りから膝へ素早くつなぐ · キック威力 +16% ヒザ威力 +10% キック精度 +3%"],"captain":["腕で蹴りを受ける","蹴りを受ける強い腕 · 回避/防御 +1% 平常心 +1% 接近戦の防御 +0.5"],"p_read":["相手のリズムを読む","リングの外ではにぎやか、リングの上では一歩ずつ数える · カウンター +3% 回避 +1%"],"p_note":["メコンの子の目","パッシブ · 人を見るのがうまい、イサーン育ちの目 · 毎試合のEXP +6%"],"p_wall":["斜めに踏んでかわす","斜めに踏んでかわし、腕で受けて、パンチを返す · 回避 +2% 接近戦の防御 +0.8 カウンター +3%"],"p_sister":["ペット兄ちゃんの道","Lv.14 · 小さい頃から見てきた、ペット兄ちゃんの戦い方 · カウンター +5% インターバル指示 +25% 回避 +1.5%"],"p_crown":["コラートの鉄ガード","Lv.22 · 達人級 · 誰にも破れない、コラート式の高いガード · 回避 +3% 接近戦の防御 +1 カウンター +5% 体力が低いと精度 +3%"],"ploy_0a1":["左右の振り回し","Lv.26 · 重いフック · 左右交互に三発振る · パンチ威力 +14% パンチの採点 +6%"],"ploy_0a2":["田舎娘の肩","パッシブ · Lv.30 · 毎朝、市場へ荷物を運んだ肩 · パンチ威力 +3%"],"ploy_0a3":["アゴへのフック","Lv.34 · 重いフック · フックをアゴへ · パンチ威力 +14% パンチ精度 +3%"],"ploy_0a4":["蹴りの道を開くパンチ","パッシブ · 首刈り蹴り系統を補強 · Lv.38 · フックが蹴りの道を開く · キック威力 +2.5% キック精度 +1%"],"ploy_0b1":["距離を測るストレート","Lv.26 · 計算ずくのパンチ · 一発のパンチで、試合全体の距離を測る · パンチ精度 +4% パンチの採点 +10%"],"ploy_0b2":["固く握った拳","パッシブ · Lv.30 · 一発ごとに、拳を固く握る · パンチ精度 +1.2% 基本精度 +0.2%"],"ploy_0b3":["値切るみたいに返す","Lv.34 · 計算ずくのパンチ · 先に言い値を出させて、お得に返す · カウンター +3% カウンターのパンチ威力 +12%"],"ploy_0b4":["ガードへ戻る反撃","パッシブ · 猛虎の壁系統を補強 · Lv.38 · 返したら、すぐにガードへ戻る · カウンター +1% インターバル指示 +5%"],"ploy_1a1":["左右のハイキック","Lv.26 · ロケット祭りの蹴り · 首筋へ、左右の蹴り · キック威力 +14% キック精度 +2%"],"ploy_1a2":["十二歳からの長い足","パッシブ · Lv.30 · 十二歳でパンチから蹴りに変えた、長い足 · キック威力 +3%"],"ploy_1a3":["横蹴りから回し蹴り","Lv.34 · ロケット祭りの蹴り · 横に蹴り押し、体を返してハイキック · キック威力 +12% キックの採点 +10%"],"ploy_1a4":["蹴りの柵","パッシブ · 猛虎の壁系統を補強 · Lv.38 · 長い足で、中に入らせない · 接近戦の防御 +0.3 回避 +0.6%"],"ploy_1b1":["首を抱えて斜め膝","Lv.26 · イサーンの首相撲 · 首を抱えて、あばらへ斜めの膝 · ヒザ威力 +14% 接近戦の防御 +0.3"],"ploy_1b2":["ピマーイの絹の腕","パッシブ · Lv.30 · お母さんが織る絹のように、粘り強い腕 · 接近戦の防御 +0.3 ヒザ精度 +1%"],"ploy_1b3":["あばらへ曲がる膝","Lv.34 · イサーンの首相撲 · 脇腹へ曲がる膝 · ヒザ威力 +14% ヒザの採点 +8%"],"ploy_1b4":["首を引いてフック","パッシブ · コラートの拳系統を補強 · Lv.38 · 首を引き下げて、フックを放つ · パンチ威力 +3%"],"ploy_2a1":["高いガードから反撃","Lv.26 · 笑う壁 · ガードを高く閉じて、フックで返す · カウンター +4% カウンターのパンチ威力 +10%"],"ploy_2a2":["パーカーマーのガード","パッシブ · Lv.30 · 万能布パーカーマーのように、しっかり巻いたガード · 回避 +0.8% 接近戦の防御 +0.2"],"ploy_2a3":["足をつかんで投げる","Lv.34 · 笑う壁 · 蹴ってきた足をつかんで投げ落とす · カウンターのパンチ威力 +18% カウンター +2%"],"ploy_2a4":["父ゆずりの反撃フック","パッシブ · コラートの拳系統を補強 · Lv.38 · 父がかつて打っていた、重い反撃のパンチ · パンチ威力 +2% カウンターのパンチ威力 +3%"],"ploy_2b1":["第一ラウンドから支配","Lv.26 · 長女の心 · 最初のゴングから、相手を圧倒する · インターバル指示 +30% 基本精度 +1%"],"ploy_2b2":["試合を読む目","パッシブ · Lv.30 · 相手より先に、試合の流れが見える · インターバル指示 +5% 基本精度 +0.3%"],"ploy_2b3":["きょうだいの学費のために","Lv.34 · 長女の心 · 最終ラウンド、残りの力を全部出す。きょうだいのために · インターバル指示 +25% 体力が低いと精度 +3% スタミナ回復 +8%"],"ploy_2b4":["イサーンの蹴りさばき","パッシブ · 首刈り蹴り系統を補強 · Lv.38 · イサーン流の蹴りさばき · キック精度 +1.5% キックの採点 +3%"]},"alicia":{"lb_read":["かわしてストレート","常に動き、かわしてストレートを返す · カウンター +4% 回避 +1.5%"],"lb_jab":["払ってアッパー","パンチを払って、アゴへアッパー · カウンターのパンチ威力 +12% パンチ精度 +1%"],"lb_calm":["スポットライトに動じない","パッシブ · どんなに照明を浴びても動じない · 毎試合、体力45未満で精度 +2%"],"lb_kris":["反撃のダブルストレート","パンチを上に払い、ストレートを二発返す · カウンター +4% カウンターのパンチ威力 +15% パンチ精度 +2%"],"lb_plan":["アイドルスマイルの誘い","相手に微笑んで、ミスを誘う · インターバル指示の効果 +25% 基本精度 +1%"],"lb_feint":["腕を押さえて顔へ反撃","相手の腕を押し下げて、顔へパンチを返す · 回避 +1.5% カウンター +2%"],"r_note":["1日6時間の練習","パッシブ · 自分を証明するため、一日六時間練習するアイドル · 毎試合 基本精度 +0.8%"],"lb_giant":["ダンスブレイク","払い、蹴り、ヒジ。ダンスブレイクみたいに一歩で決める · インターバル指示の効果 +30% 基本精度 +1.2% 回避 +1%"],"lb_teep":["胸を止める前蹴り","腕でパンチを防ぎ、胸へ前蹴り · キック精度 +2% キックの採点 +8%"],"lb_range":["アウトサイドのフットワーク","前蹴りとフットワークで間合いを支配 · キック精度 +2% キックの採点 +8% 回避 +1%"],"r_pace":["心の中でビートを数える","パッシブ · ダンスの練習みたいに、心の中でリズムを数える · 毎試合、攻撃のスタミナ消費 −4%"],"lb_tiger":["引いて誘って蹴る","下がると見せて蹴り返す · キック威力 +10% キック精度 +3% カウンター +2%"],"lb_shadow":["フラッシュカウンター","Lv.14 · カメラのフラッシュが消える前に終わる、速い反撃 · カウンター +5% カウンターのパンチ威力 +16%"],"lb_proof":["天を貫くストレート","Lv.22 · 達人級 · 試合を終わらせるストレート · カウンター +6% カウンターのパンチ威力 +20% パンチ精度 +2%"],"lb_three":["盤面すべてを読む","Lv.14 · 試合全体を先読みする · インターバル指示 +35% 基本精度 +1.2% 回避 +1%"],"lb_book":["リング中央のセンター","Lv.22 · 達人級 · グループのセンターのように、リング中央に立って試合を仕切る · インターバル指示 +45% 基本精度 +1.6% カウンター +3%"],"lb_fold":["先手の前蹴り","Lv.14 · 相手が攻撃する前に、顔へ前蹴り · キック精度 +3% キックの採点 +10% 回避 +1.5%"],"lb_circle":["ひまわりのフォーメーション","Lv.22 · 達人級 · ひまわりが太陽を追うように、相手のまわりを回る · キック精度 +4% キック威力 +12% 回避 +2% カウンター +3%"],"rin_0a1":["三つ数える前に返す","Lv.26 · 心とろける重パンチ · 相手がリズムを数え終わる前に返す · カウンター +4% カウンターのパンチ威力 +12%"],"rin_0a2":["半拍","パッシブ · Lv.30 · 相手より半拍速い · カウンター +1.2%"],"rin_0a3":["ストレート二連発","Lv.34 · 心とろける重パンチ · カウンターのストレートを二発続けて · カウンターのパンチ威力 +16% パンチ精度 +2%"],"rin_0a4":["受けた技はすべて覚える","パッシブ · 読み合い系統を補強 · Lv.38 · 受けた技はすべて覚えて、二度は食らわない · インターバル指示 +8% 基本精度 +0.3%"],"rin_0b1":["くぐって返す","Lv.26 · 誘ってかわして返す · 中へ踏み込み、くぐってかわして返す · 回避 +2% カウンター +3%"],"rin_0b2":["顔を隠すガード","パッシブ · Lv.30 · 顔をしっかり隠すガード · 回避 +0.8% 接近戦の防御 +0.2"],"rin_0b3":["誘い込んで膝","Lv.34 · 誘ってかわして返す · 誘い込んで、膝で返す · カウンター +3% ヒザ威力 +10%"],"rin_0b4":["前蹴りをかわして反撃","パッシブ · 間合い支配系統を補強 · Lv.38 · 前蹴りをかわして、すぐに返す · キック精度 +1.5% キックの採点 +3%"],"rin_1a1":["第一ラウンドの布石","Lv.26 · ゴング前の作戦 · 第一ラウンドから相手を読む · インターバル指示 +30% 基本精度 +1%"],"rin_1a2":["完璧なカメラアングル","パッシブ · Lv.30 · 自分が今リングのどこに立っているか、いつも分かっている · 基本精度 +0.4% インターバル指示 +5%"],"rin_1a3":["コーナーへ追い込む","Lv.34 · ゴング前の作戦 · 相手をコーナーへ追い込む · インターバル指示 +25% 回避 +1.5% カウンター +2%"],"rin_1a4":["全部のキューをリハーサル","パッシブ · 間合い支配系統を補強 · Lv.38 · すべてのキューを完璧になるまで練習 · キック精度 +1.5% 回避 +0.6%"],"rin_1b1":["二段フェイント","Lv.26 · 誘いの駆け引き · フェイントにフェイントを重ねる · カウンター +3% 回避 +1.5% インターバル指示 +10%"],"rin_1b2":["アイコンタクト","パッシブ · Lv.30 · 目を合わせれば、次に何が来るか分かる · カウンター +0.8% 基本精度 +0.2%"],"rin_1b3":["コーナーの罠","Lv.34 · 誘いの駆け引き · わざと隙を見せて、罠を閉じる · カウンターのパンチ威力 +14% カウンター +3%"],"rin_1b4":["読んで返す","パッシブ · カウンター系統を補強 · Lv.38 · 読んだら、すぐに返す · カウンター +1.2% カウンターのパンチ威力 +3%"],"rin_2a1":["入口を止める前蹴り","Lv.26 · 前蹴りの間合い · 前進を前蹴りで断つ · キック精度 +4% キックの採点 +10%"],"rin_2a2":["ラインを支配する足","パッシブ · Lv.30 · 長い足で間合いのラインを支配 · 回避 +0.8% キックの採点 +2%"],"rin_2a3":["飛び前蹴り","Lv.34 · 前蹴りの間合い · 全力の飛び前蹴り · キック威力 +14% キック精度 +2%"],"rin_2a4":["ストレート反撃の間合い","パッシブ · カウンター系統を補強 · Lv.38 · カウンターのストレートがちょうど届く距離 · カウンター +1% カウンターのパンチ威力 +3%"],"rin_2b1":["右へ回ってかわす","Lv.26 · 外を回る · 重いパンチから回って離れる · 回避 +2.5% スタミナ消費 −2%"],"rin_2b2":["コンサートツアーのステップ","パッシブ · Lv.30 · ツアー全公演でも疲れない軽い足取り · スタミナ消費 −1.5%"],"rin_2b3":["回転かかと蹴り","Lv.34 · 外を回る · 蹴りをかわして体を返し、かかとを叩き込む · キック威力 +10% 回避 +1.5% カウンター +2%"],"rin_2b4":["首をつかませない距離","パッシブ · 読み合い系統を補強 · Lv.38 · いつも首をつかまれない距離にいる · インターバル指示 +8% 基本精度 +0.2%"]},"chaba":{"cy_kick":["飛び込みヒジ","ヒジを先にして飛び込む · ヒジ精度 +2% ヒジの採点 +10%"],"cy_spin":["アゴへのヒジアッパー","パンチを払ってアゴへヒジを突き上げる · ヒジ威力 +10% ヒジ精度 +1.5%"],"m_heart":["海の子の心","パッシブ · 海とともに育った人の心 · 毎試合のEXP +8%"],"cy_erawan":["首を引いて膝とヒジ","首をつかんで引き下げ、膝からヒジへ · ヒジ威力 +12% ヒジ精度 +3% 接近戦の防御 +0.5"],"cy_tee":["ガードを開くボディ蹴り","ボディへの蹴りでガードをこじ開ける · キック精度 +3% キックの採点 +6%"],"cy_poise":["海の民の三歩の歩み","船の上に立つ人のような三歩の歩み · インターバル回復 +20% 士気の効果 +1%"],"cy_breath":["海の子の呼吸","パッシブ · 帆船乗りのような長い呼吸 · 毎試合インターバル回復 +8%"],"cy_hanuman":["低くもぐって中へ","低くもぐってガードを割り接近戦へ · 回避 +2.5% カウンター +3% ヒザ精度 +2%"],"cy_guard":["師の型で払って閉じる","チャイヤーの教え「防ぐ・払う・閉じる」 · 接近戦の防御 +1 回避 +1%"],"cy_knee":["中間距離の跳び膝","中間距離から跳びヒザ · ヒザ威力 +10% 精度 +1%"],"m_smile":["家の前の風鈴","パッシブ · 家の前の風鈴の音。まだ待っている人がいる · 負けたときの士気低下 −25%"],"cy_root":["踏ん張って受け止める","どっしり構え、ほとんどポイントを失わない · 回避 +2% 接近戦の防御 +1 インターバル回復 +10%"],"cy_flash":["旋風バックヒジ","Lv.14 · 目で追えないほど速い回転バックヒジ · ヒジ威力 +14% ヒジ精度 +3%"],"cy_soar":["台風上陸","Lv.22 · 達人級 · 上陸する嵐のように、ヒジと膝が押し寄せる · ヒジ威力 +16% ヒザ威力 +8% ヒジ精度 +3%"],"cy_bloom":["吹き返しの風蹴り","Lv.14 · 吹き返す風のように続く蹴り · キック精度 +4% キックの採点 +10% スタミナ回復 +10%"],"cy_gale":["南の烈風","Lv.22 · 達人級 · 南から来る嵐の強い風 · 回避 +2.5% キック精度 +4% キック威力 +10% スタミナ消費 −3%"],"cy_gate":["砦を砕くヒジ","Lv.14 · パンチを払い、胸へヒジを叩き込む · 接近戦の防御 +1 回避 +2% カウンター +3%"],"cy_meru":["嵐の中の島","Lv.22 · 達人級 · 嵐の中の島のように、動かず立つ · 接近戦の防御 +1.4 回避 +3% スタミナ回復 +12% 体力が低いと精度 +3%"],"mali_0a1":["波を越える跳びヒジ","Lv.26 · 跳びヒジ · 波を越えるように、ヒジとともに跳び込む · ヒジ威力 +14% ヒジ精度 +2%"],"mali_0a2":["バネの足","パッシブ · Lv.30 · すぐに跳び上がれる足 · ヒザ威力 +2% ヒジ威力 +2%"],"mali_0a3":["空中回転ヒジ","Lv.34 · 跳びヒジ · 宙に浮いたまま、バックヒジを回す · ヒジ威力 +12% ヒジの採点 +10%"],"mali_0a4":["バネを蹴りへ","パッシブ · 蹴りと速さ系統を補強 · Lv.38 · 同じバネの力を蹴りに伝える · キック精度 +1.5% キック威力 +2%"],"mali_0b1":["網を引くような首相撲","Lv.26 · チャイヤーの接近戦 · 首を抱え、網を引くように引き下げて膝 · ヒザ威力 +14% 接近戦の防御 +0.3"],"mali_0b2":["接近戦の強い首","パッシブ · Lv.30 · 引き下げられない強い首 · 接近戦の防御 +0.3 ヒザ精度 +1%"],"mali_0b3":["膝からヒジへ","Lv.34 · チャイヤーの接近戦 · 膝で開いてヒジで追う · ヒザ威力 +10% ヒジ威力 +8% ヒザの採点 +8%"],"mali_0b4":["中を閉ざす","パッシブ · 防御系統を補強 · Lv.38 · 接近戦の道をふさぐ · 接近戦の防御 +0.3 回避 +0.8%"],"mali_1a1":["軽い連続蹴り","Lv.26 · 止まらない蹴り · 軽いけれど外さない蹴り · キック精度 +4% キック威力 +10%"],"mali_1a2":["揺れる船の足取り","パッシブ · Lv.30 · 船が揺れてもバランスを保つ · 回避 +0.8% スタミナ消費 −1%"],"mali_1a3":["ポイントを取る蹴り","Lv.34 · 止まらない蹴り · 審判にはっきり見せる蹴り · キックの採点 +12% キック精度 +3%"],"mali_1a4":["リズムに乗ってかわす","パッシブ · 防御系統を補強 · Lv.38 · 相手のリズムに合わせてかわす · 回避 +1.2%"],"mali_1b1":["二倍速の歩み","Lv.26 · 師の歩み・息切れ知らず · 三歩の歩みが二倍速くなる · スタミナ回復 +15% 回避 +1.5%"],"mali_1b2":["波の下の呼吸","パッシブ · Lv.30 · 海に潜る人のような長い呼吸 · スタミナ回復 +5% スタミナ消費 −1%"],"mali_1b3":["舞で惑わせて攻める","Lv.34 · 師の歩み・息切れ知らず · 舞うように惑わせ、踏み込む · キックの採点 +8% スタミナ回復 +10% 士気の効果 +1%"],"mali_1b4":["力を抜いてヒジへ","パッシブ · ヒジ系統を補強 · Lv.38 · 抜いた力をヒジに送る · ヒジ威力 +3%"],"mali_2a1":["二重のガード","Lv.26 · 海の民の砦 · ガードを二重に重ねる · 接近戦の防御 +0.6 回避 +1.5%"],"mali_2a2":["鉄の錨","パッシブ · Lv.30 · 錨を下ろしたように、どっしり立つ · 接近戦の防御 +0.3 スタミナ回復 +3%"],"mali_2a3":["払って胸へヒジ","Lv.34 · 海の民の砦 · パンチを払い、胸へヒジを突き刺す · カウンター +3% カウンターのパンチ威力 +10% 接近戦の防御 +0.4"],"mali_2a4":["ガードからヒジ","パッシブ · ヒジ系統を補強 · Lv.38 · ガードからヒジの反撃を出す · ヒジ精度 +1.5% カウンターのパンチ威力 +3%"],"mali_2b1":["無表情で返す","Lv.26 · 無表情の内なる笑み · 相手に読ませない無表情から返す · カウンター +4% 士気の効果 +1%"],"mali_2b2":["お兄ちゃんの心","パッシブ · Lv.30 · お兄ちゃんからもらった闘志 · 体力が低いと精度 +1.5% 士気の効果 +0.5%"],"mali_2b3":["終盤の反撃","Lv.34 · 無表情の内なる笑み · 終盤のラウンドにも、返す力が残っている · 体力が低いと精度 +4% スタミナ回復 +10%"],"mali_2b4":["砂浜の軽い足","パッシブ · 蹴りと速さ系統を補強 · Lv.38 · 砂浜を走る人のような軽い足 · キック精度 +1% スタミナ回復 +3%"]}};
const RG_SKR={"baibua":[[{"n":"ターサオの重い蹴り","m":"重いスネ、早い決着"},{"n":"父の手帳の蹴り","m":"父のリング手帳どおりの正確な蹴り"}],[{"n":"ターサオの接近ヒジ","m":"至近距離の重いヒジ"},{"n":"速いジャブ","m":"速い拳でポイントを重ねる"}],[{"n":"蓮の根","m":"痛むほど下がらない"},{"n":"速攻カウンターガード","m":"しっかり受けて、すぐ返す"}]],"tabtim":[[{"n":"重いフック","m":"最も重い大振りのパンチ"},{"n":"計算ずくのパンチ","m":"よく考えた正確なパンチ"}],[{"n":"ロケット祭りの蹴り","m":"高く、重い蹴り"},{"n":"イサーンの首相撲","m":"首を捕らえたら離さない"}],[{"n":"笑う壁","m":"しっかり受けて、重く返す"},{"n":"長女の心","m":"心で試合を支配する"}]],"alicia":[[{"n":"心とろける重パンチ","m":"速く重いカウンター"},{"n":"誘ってかわして返す","m":"空振りさせて、隙にカウンター"}],[{"n":"ゴング前の作戦","m":"リングに上がる前に作戦を立てる"},{"n":"誘いの駆け引き","m":"試合を読んですぐ応じる"}],[{"n":"前蹴りの間合い","m":"前蹴りで間合いを守り、きれいにポイント"},{"n":"外を回る","m":"回り続けて相手に構えさせない"}]],"chaba":[[{"n":"跳びヒジ","m":"遠い間合いから跳びヒジ"},{"n":"チャイヤーの接近戦","m":"首を取ってヒザ、ヒジで締める"}],[{"n":"止まらない蹴り","m":"速く軽く、止まらず蹴る"},{"n":"師の歩み・息切れ知らず","m":"試合中ずっと動いても力が落ちない"}],[{"n":"海の民の砦","m":"すべての隙を閉じ、ポイントを失わない"},{"n":"無表情の内なる笑み","m":"無表情で、返す"}]]};
const RG_CAP={
 baibua:{kati_0a5:["baibua_0a5","リングに咲く蓮","Lv.42 · 伝説級 · 蓮の花びらのように開く蹴り · キック威力 +20% キック精度 +5% キックの採点 +8% · バイブアの持ち味：カウンター +1%",r=>({ctr:.01*r})],kati_0b5:["baibua_0b5","ブア・ターサオ蹴りの書","Lv.42 · 伝説級 · ブアのジムに代々伝わる書のとおりの蹴り · キック精度 +5% キックの採点 +12% カウンター +3% · バイブアの持ち味：カウンター +1%",r=>({ctr:.01*r})],kati_1a5:["baibua_1a5","空を返す蓮のヒジ","Lv.42 · 伝説級 · チェンマイじゅうが知っているバックヒジ · ヒジ威力 +20% パンチ威力 +8% ヒジ精度 +4% · バイブアの持ち味：カウンター +1%",r=>({ctr:.01*r})],kati_1b5:["baibua_1b5","ドイステープの雨のパンチ","Lv.42 · 伝説級 · 山に降る雨のように細かいパンチ · パンチ威力 +18% パンチ精度 +4% パンチの採点 +8% · バイブアの持ち味：カウンター +1%",r=>({ctr:.01*r})],kati_2a5:["baibua_2a5","蓮は沈まない","Lv.42 · 伝説級 · 何度倒れても、水の上に顔を出す · 体力が低いと精度 +6% スタミナ回復 +15% 士気の効果 +2% · バイブアの持ち味：カウンター +1%",r=>({ctr:.01*r})],kati_2b5:["baibua_2b5","ラーンナーの霧の幕","Lv.42 · 伝説級 · 霧の中で受けて、霧の中から返す · 回避 +3% カウンター +5% カウンターのパンチ威力 +15% · バイブアの持ち味：カウンター +1%",r=>({ctr:.01*r})]},
 tabtim:{ploy_0a5:["tabtim_0a5","ピマーイのラムシン・パンチ","Lv.42 · 伝説級 · ピンのリズムに乗った重いパンチ · パンチ威力 +22% パンチ精度 +3% パンチの採点 +6% · タプティムの持ち味：キック威力 +2%",r=>({dmg:{kick:.02*r}})],ploy_0b5:["tabtim_0b5","先に笑って、先に勝つ","Lv.42 · 伝説級 · まず相手に微笑んで、それから勝つ · パンチ精度 +5% パンチ威力 +14% カウンター +3% · タプティムの持ち味：キック威力 +2%",r=>({dmg:{kick:.02*r}})],ploy_1a5:["tabtim_1a5","空舞う赤いルビー","Lv.42 · 伝説級 · 空からリングの真ん中へ跳び蹴り · キック威力 +20% キック精度 +4% キックの採点 +8% · タプティムの持ち味：キック威力 +2%",r=>({dmg:{kick:.02*r}})],ploy_1b5:["tabtim_1b5","石の神殿の首相撲","Lv.42 · 伝説級 · ピマーイの石のように、がっちり組む · ヒザ威力 +20% 接近戦の防御 +0.6 ヒザ精度 +3% · タプティムの持ち味：キック威力 +2%",r=>({dmg:{kick:.02*r}})],ploy_2a5:["tabtim_2a5","笑い声の壁","Lv.42 · 伝説級 · 打たれるほど笑い、笑うほど強く返す · 回避 +3% カウンター +5% カウンターのパンチ威力 +15% · タプティムの持ち味：キック威力 +2%",r=>({dmg:{kick:.02*r}})],ploy_2b5:["tabtim_2b5","ケーンの音で支配する","Lv.42 · 伝説級 · ケーンを吹くように、試合全体のリズムを操る · インターバル指示 +45% 基本精度 +1.5% カウンター +4% · タプティムの持ち味：キック威力 +2%",r=>({dmg:{kick:.02*r}})]},
 alicia:{rin_0a5:["alicia_0a5","カウンターの女王","Lv.42 · 伝説級 · カメラの前で、優雅に返す · カウンター +6% カウンターのパンチ威力 +22% パンチ精度 +3% · アリシアの持ち味：パンチ精度 +1%",r=>({hit:{punch:.01*r}})],rin_0b5:["alicia_0b5","配信画面の影","Lv.42 · 伝説級 · カメラに影しか映らない速さ · 回避 +3% カウンター +5% カウンターのパンチ威力 +12% · アリシアの持ち味：パンチ精度 +1%",r=>({hit:{punch:.01*r}})],rin_1a5:["alicia_1a5","試合前のスピーチ","Lv.42 · 伝説級 · リングに上がる前のインタビューで、もう勝っている · インターバル指示 +50% 基本精度 +1.8% カウンター +3% · アリシアの持ち味：パンチ精度 +1%",r=>({hit:{punch:.01*r}})],rin_1b5:["alicia_1b5","プリンセスの盤面","Lv.42 · 伝説級 · リングのすべてが彼女の盤面 · インターバル指示 +35% カウンター +5% カウンターのパンチ威力 +10% · アリシアの持ち味：パンチ精度 +1%",r=>({hit:{punch:.01*r}})],rin_2a5:["alicia_2a5","アユタヤ宮殿の門","Lv.42 · 伝説級 · 誰も宮殿に入れない前蹴り · キック精度 +5% キックの採点 +12% 回避 +2% · アリシアの持ち味：パンチ精度 +1%",r=>({hit:{punch:.01*r}})],rin_2b5:["alicia_2b5","川辺のプリンセスの舞","Lv.42 · 伝説級 · 踊るように相手のまわりを回るフットワーク · 回避 +3.5% スタミナ消費 −3% キック精度 +3% · アリシアの持ち味：パンチ精度 +1%",r=>({hit:{punch:.01*r}})]},
 chaba:{mali_0a5:["chaba_0a5","アンダマンの波ヒジ","Lv.42 · 伝説級 · 波のように次々と押し寄せるヒジ · ヒジ威力 +20% ヒザ威力 +10% ヒジ精度 +3% · チャバーの持ち味：回避 +1%",r=>({evade:.01*r})],mali_0b5:["chaba_0b5","海へ引き込む首相撲","Lv.42 · 伝説級 · 引き波のように、二拍で首を引き下げる · ヒザ威力 +16% ヒジ威力 +12% ヒザ精度 +3% · チャバーの持ち味：回避 +1%",r=>({evade:.01*r})],mali_1a5:["chaba_1a5","赤いハイビスカスの嵐","Lv.42 · 伝説級 · 相手が立て直せない連続攻撃 · キック威力 +16% キック精度 +5% 回避 +2% · チャバーの持ち味：回避 +1%",r=>({evade:.01*r})],mali_1b5:["chaba_1b5","波をかわすロングテールボート","Lv.42 · 伝説級 · 波に乗って流れるようにかわす · スタミナ回復 +20% 回避 +2.5% スタミナ消費 −3% · チャバーの持ち味：回避 +1%",r=>({evade:.01*r})],mali_2a5:["chaba_2a5","パンガーの岩壁","Lv.42 · 伝説級 · 海の岩山のように、動かず立つ · 接近戦の防御 +1 回避 +3% スタミナ回復 +10% · チャバーの持ち味：回避 +1%",r=>({evade:.01*r})],mali_2b5:["chaba_2b5","最終ラウンドに咲くハイビスカス","Lv.42 · 伝説級 · 試合の終盤ほど大きく咲く · 体力が低いと精度 +5% カウンター +4% 士気の効果 +2% · チャバーの持ち味：回避 +1%",r=>({evade:.01*r})]}};
const rgFxAdd=(a,b)=>{const o={...a};for(const k in b){if(b[k]&&typeof b[k]==="object"){o[k]={...(a[k]||{})};for(const w in b[k])o[k][w]=(o[k][w]||0)+b[k][w];}else o[k]=(o[k]||0)+b[k];}return o;};
const RG_TRAIT={
 baibua:{name:"ターサオのヒジの先生",desc:"ターサオ流のヒジの反撃がパッシブ（カウンター +5% ヒジ +12%） · ジム全員にヒジを教える：ヒジ/カウンターが17未満の選手は毎週自然に上がる"},
 tabtim:{name:"イサーンの笑い声",desc:"キックの精度と素早い回避がパッシブ · いるだけでにぎやか：毎週、ジム全員の士気 +2"},
 alicia:{name:"配信スター",desc:"重いパンチと接近戦の防御がパッシブ · ジムの練習を配信：毎週広告収入（ジムの名声しだい）、名声も少しずつ上がる"},
 chaba:{name:"静かな治し手",desc:"素早い回避と速い回復がパッシブ · ケガ人を兄のように看る：ケガした選手の回復が毎週1週間分早くなる"}};
const RG_JOIN={
 baibua:{letter:"マネージャーさん\n\nトロフィーをいただいた夜から、ずっと考えていました。シリチャイジムで練習したいです。カティと戦うんじゃなくて、カティの隣で戦いたいです\n\n父が言うには、ターサオの先生は「自分の拳をよくしてくれる人を探しに行け」と教えたそうです。ずっと同じ場所にいるんじゃなくて\n\nもしお部屋が空いていたら、入れてください\n— バイブア",
  leave:[{n:"nar",t:"引っ越しの朝。霧はまだ晴れていない。バイブアは、元のジムの前にある木のほこらで先生に手を合わせた"},{n:"baibua",f:"sad",l:"casual",t:"先生、私、別のジムに行きます… ターサオを捨てるんじゃありません。一緒に持っていきます"},
   {n:"nar",t:"先生は白い糸を一本、彼女の手首に結び、背中を二度、軽くたたいた"},{n:"baibua",f:"happy",l:"casual",t:"父が、ジムのみんなにってサイウアを持たせてくれました。おいしかったら、娘をよろしくって"}],
  arrive:[{n:"nar",t:"バイブアがシリチャイジムの看板の前に立っている。鞄を二つと、サイウアの箱をもう一つ抱えて"},{n:"baibua",f:"flustered",l:"casual",t:"マネージャーさん… よろしくお願いします。がっかりさせません"}],
  pair:"バイブア！部屋、私の隣ですよ。お布団、もう敷いておきました！",pairBack:"…ありがとう、カティ。同じジムにターサオが二人。先生、きっと笑ってます",
  hang:[
   [{n:"nar",t:"バイブアに誘われて朝市へ。対戦相手を選ぶみたいに、真剣に野菜を選んでいる"},{n:"baibua",f:"happy",l:"casual",t:"ゲーンハンレーは、豚バラじゃないと… マネージャーさん、辛いのは平気ですか",choice:[
     {t:"「平気。どんなに辛くても食べる」",b:4,then:[{n:"baibua",f:"flustered",l:"casual",t:"じゃあ、唐辛子を足しますね… でも、涙が出ても私のせいにしないでください"}]},
     {t:"「家で食べてたとおりに作って」",b:5,then:[{n:"baibua",f:"happy",l:"casual",t:"…父の好きな味です。誰かに作るの、久しぶりです"}]}]}],
   [{n:"nar",t:"夜、バイブアは部屋の前に座って、ティーンチョックの模様を刺していた。針は思ったより小さい"},{n:"baibua",f:"flustered",l:"casual",t:"カティに縫ってるんです… いえ、ジムのみんなに。これはマネージャーさんの、あっ、違います、まだ途中です",choice:[
     {t:"「待つよ。急がないから」",b:5,then:[{n:"baibua",f:"happy",l:"casual",t:"…じゃあ、ゆっくり縫いますね"}]},
     {t:"「縫い方、教えてくれる？」",b:4,then:[{n:"nar",t:"三十分後、あなたの布には蓮の花が一輪。どう見てもキャベツだ"},{n:"baibua",f:"happy",l:"casual",t:"きれいです… キャベツみたいにきれい"}]}]}],
   [{n:"nar",t:"夜明け前、バイブアはサンドバッグにバックヒジを打っていた。あなたの足音には気づいていない"},{n:"baibua",f:"surprised",l:"fight",t:"あっ！マネージャーさん… いつから見てたんですか",choice:[
     {t:"「今まで見た中で、いちばんきれいなヒジだった」",b:5,then:[{n:"baibua",f:"flustered",l:"fight",t:"…ヒジを構えてるときに、そういうこと言わないでください。外しますから"}]},
     {t:"サンドバッグを押さえて続けさせる",b:4,then:[{n:"nar",t:"次のヒジは少しだけ軽かった。あなたが痛いといけないから、だそうだ"}]}]}]],
  love:[{n:"nar",t:"今週の土曜、バイブアが歩行者天国へ連れていってくれた。人混みの中で、彼女の手がひとりでにあなたの手を見つけた"},{n:"baibua",f:"flustered",l:"casual",t:"はぐれたら… こうやって、つないでてください"},{n:"baibua",f:"happy",l:"casual",t:"私、はぐれるのが怖いわけじゃないです"}],
  conf:G=>[{n:"nar",t:"夜遅く、バイブアが部屋の扉をノックした。手には、ドイステープの日のティーンチョックの肩掛け"},{n:"baibua",f:"flustered",l:"casual",t:"契約の手紙に書いたんです。でも、消しました… 自分の口で言いたくて"},{n:"baibua",f:"flustered",l:"casual",t:G.player.gender==="f"?"私、あなたが好きです… 返事は、いつでもいいですから":"私、あなたのことが好きです… 返事は、いつでもいいですから"}],
  yes:G=>G.player.gender==="f"?"…はい。これから毎日、こう呼びます。もう、こっそり呼ばなくていいんですね":"…はい。これからは毎日、こう呼びますね。もう、こっそり呼ばなくていいんですね",no:"大丈夫です。私、まだこのジムにいますから。毎日顔が見られるだけで、十分です",bye:"…はい、分かりました。これまでどおり、このジムのために全力で戦います"},
 tabtim:{letter:"マネージャーさんへ！\n\nイサーン王者のあたしは、そう簡単に負けたことないんだよ。でもシリチャイジムに負けたら、すっごくおもしろくて。どんな練習してるのか知りたくなっちゃった\n\nだから、引っ越してそっちで練習する！プロイ、心配しなくていいよ。場所は取らないから。取るのはもち米だけ！\n\nお部屋が空いてたら、返事ちょうだいね\n— タプティム",
  leave:[{n:"nar",t:"元のジムでの最後の夜。後輩たちがみんなで輪になって、タプティムの送別のご飯を食べた"},{n:"tabtim",f:"happy",l:"casual",t:"泣かないでよ、みんな！練習しに行くだけ。どこにも行かないから！"},
   {n:"nar",t:"先生が大きなもち米のかごを渡した。タプティムは大声で笑ったけど、目は赤かった"},{n:"tabtim",f:"sad",l:"casual",t:"…先生はね、あたしがバナナの木も蹴り倒せなかった頃から教えてくれたの。マネージャーさん、タプティムを大事にしてよね"}],
  arrive:[{n:"nar",t:"タプティムがワゴン車から降りてきた。焼き鳥を三袋と、パラーのディップを一瓶抱えて"},{n:"tabtim",f:"happy",l:"casual",t:"マネージャーさん！今日からタプティムはシリチャイジムの人だからね …選手って意味だよ。変なこと考えないで！"}],
  pair:"部屋、こっちの向かいだからね。夜十時過ぎてうるさかったら、壁叩くよ",pairBack:"あはは、いいよプロイ！叩いてきたら、太鼓のリズムで叩き返すから！",
  hang:[
   [{n:"nar",t:"タプティムにソムタムの店へ引っぱっていかれた。メニューも開かず、テーブルいっぱい注文した"},{n:"tabtim",f:"happy",l:"casual",t:"カニとパラーのソムタム、唐辛子十本！マネージャーさんは何本？",choice:[
     {t:"「タプティムと同じ、十本」",b:5,then:[{n:"nar",t:"十分後、あなたは氷水を三杯飲み干していた"},{n:"tabtim",f:"happy",l:"casual",t:"あはは、度胸ある！あたし、度胸のある人好きだな …よく食べる人って意味ね！"}]},
     {t:"「一本でいい」",b:3,then:[{n:"tabtim",f:"pout",l:"casual",t:"一本じゃ、白ご飯と同じだよ！ほら、あたしのを一口あげる"}]}]}],
   [{n:"nar",t:"タプティムがスマホでモーラムを流し、ジムの広場で一人で踊っている"},{n:"tabtim",f:"happy",l:"casual",t:"マネージャーさんも一緒に踊ろうよ！蹴りに使うのは、この足運びなんだから",choice:[
     {t:"立ち上がって一緒に踊る",b:5,then:[{n:"nar",t:"ジムのみんなが見に出てきた。タプティムはあなたの手を取って三回まわり、笑いすぎて地面に座り込んだ"}]},
     {t:"座って手拍子でリズムを取る",b:4,then:[{n:"tabtim",f:"flustered",l:"casual",t:"…ずっと見てるね。あたしだって、照れるんだよ"}]}]}],
   [{n:"nar",t:"練習のあと、タプティムが珍しく静かだった。スマホで、大学の制服を着た弟の写真を見ている"},{n:"tabtim",f:"sad",l:"casual",t:"これ、あたしの弟… 法学部に受かったの。卒業させるために、あたしは戦ってるんだ",choice:[
     {t:"「こんなお姉さんがいて、弟さんは幸せだね」",b:5,then:[{n:"tabtim",f:"flustered",l:"casual",t:"…そういうこと言わないで。あたし、すぐ泣くんだから。冗談じゃなくて"}]},
     {t:"「弟さんの学費、このジムも力になるよ」",b:4,then:[{n:"tabtim",f:"happy",l:"casual",t:"このジム、ほんとに優しいね… あたし、前よりもっと強く打つよ"}]}]}]],
  love:[{n:"nar",t:"夕暮れのメコン川のほとり。タプティムは、いつもより長く黙っていた"},{n:"tabtim",f:"flustered",l:"casual",t:"前はね、勝つことが幸せだと思ってた… 今は、ここでマネージャーさんと座ってること"},{n:"tabtim",f:"happy",l:"casual",t:"あたしが甘いこと言えるって、誰にも言っちゃだめだからね！"}],
  conf:()=>[{n:"nar",t:"タプティムに、ジムの裏へ引っぱり出された。部屋のモーラムの音も届かない場所"},{n:"tabtim",f:"flustered",l:"casual",t:"マネージャーさん！一回しか言わないよ。いつもの冗談じゃないからね"},{n:"tabtim",f:"flustered",l:"casual",t:"あたし、マネージャーさんが大好き… ほんとに、ほんとに好き …返事して。どんな答えでも、怖くないから"}],
  yes:()=>"…ほんと！？あはは、ジムのみんなに言っちゃおうっと！ …やっぱだめ、恥ずかしい。また今度",no:"大丈夫だよ。あたしはまだこのジムにいるし、毎日いっしょにもち米食べるのも、今までどおり",bye:"…分かった。怒ってないよ。ちょっとだけ、大きな音でサンドバッグ蹴ってくるね"},
 alicia:{letter:"マネージャーへ\n\nハヌマーンジムとナーガのスポンサー契約が切れました。更新はしません。それに、前にも言ったとおり「ずっと」という言葉が入ったものには、二度とサインしません\n\nリンから聞きました。シリチャイジムの契約書は二ページだけで、五分で読み終わるそうですね。I'm interested. あなたがいるから行きたい、という意味ではないです。契約書が短くていいからです\n\n部屋があるなら、契約書を送ってください\n— Alicia",
  leave:[{n:"nar",t:"ハヌマーンジムでの最後の日。ナーガのスポンサー担当が、アリシアにお別れの配信を頼んだ"},{n:"alicia",f:"pout",l:"casual",t:"No. 今日はコンテンツじゃありません"},
   {n:"nar",t:"彼女は入館証を机に置き、スポンサーのリストバンドを外した。残ったのは、十五歳のとき自分で買った古いバンテージだけ"},{n:"alicia",f:"happy",l:"casual",t:"すごく身軽… こういうことは、誰にも言わないでくださいね"}],
  arrive:[{n:"nar",t:"アリシアはスーツケースを五つ持って来た。四つは服、残りの一つは、ジムみんなへの宮廷菓子"},{n:"alicia",f:"flustered",l:"casual",t:"機嫌を取ろうとして買ったんじゃありません。手が勝手に取ったんです"}],
  pair:"お皿洗いの当番表はもう作ってあります。アリシアさんは水曜と土曜です",pairBack:"Fine. …お皿洗いって、どの洗剤を使うんですか",
  hang:[
   [{n:"nar",t:"アリシアにカメラを持ってと頼まれた。でも録画が始まると、彼女はレンズをあなたに向けた"},{n:"alicia",f:"happy",l:"casual",t:"今日はあなたを撮ります。タイトルは『笑わないマネージャー』",choice:[
     {t:"カメラに向かって笑う",b:5,then:[{n:"alicia",f:"flustered",l:"casual",t:"…そこまで笑わなくていいです。このファイルは投稿しません。自分で見る用です。その、確認用という意味です"}]},
     {t:"「自分を撮ったほうがいいよ。きれいだから」",b:4,then:[{n:"alicia",f:"pout",l:"casual",t:"知ってます。言わなくていいです …でも、もう一回言ってもいいですよ"}]}]}],
   [{n:"nar",t:"アリシアがスマホでコメントを読んでいる。ある一言で、指がずいぶん長く止まった"},{n:"alicia",f:"sad",l:"casual",t:"『顔だけで売れた』 …トロフィーを取っても、まだ書く人がいるんですね",choice:[
     {t:"「トロフィーは、顔じゃ取れないよ」",b:5,then:[{n:"alicia",f:"flustered",l:"casual",t:"…I know. でも、自分で言うより、あなたが言うほうが本当っぽく聞こえます"}]},
     {t:"画面を消してあげる",b:4,then:[{n:"alicia",f:"happy",l:"casual",t:"Rude. …ありがとうございます"}]}]}],
   [{n:"nar",t:"リンとアリシアが一緒にジムの試合契約を確かめている。赤ペンが二本"},{n:"alicia",f:"happy",l:"casual",t:"第6条、報酬が低すぎます。マネージャー、交渉できますか",choice:[
     {t:"「教えてよ」",b:5,then:[{n:"alicia",f:"happy",l:"casual",t:"レッスン1。相手が数字を言うまで笑わないこと …今、笑ってますね。fail"}]},
     {t:"「アリシアとリンがいるから大丈夫」",b:4,then:[{n:"alicia",f:"flustered",l:"casual",t:"完全に甘えてますね …いいです、やってあげます"}]}]}]],
  love:[{n:"nar",t:"アリシアがまたアユタヤの船遊びに連れていってくれた。スマホは電源を切って、鞄の中"},{n:"alicia",f:"flustered",l:"casual",t:"前は、今夜はコンテンツじゃないって言いましたね… 今回も同じです。次も"},{n:"alicia",f:"happy",l:"casual",t:"Don't get used to it. …冗談です。get used to it"}],
  conf:()=>[{n:"nar",t:"アリシアは練習場の扉を閉め、スポットライトを消した。残ったのは、サンドバッグの上の小さな灯りだけ"},{n:"alicia",f:"flustered",l:"casual",t:"Listen. 一回しか言いません。リテイクもなし"},{n:"alicia",f:"flustered",l:"casual",t:"あなたが好きです。マネージャーとしてじゃなくて。正直に答えてください。読めない契約は嫌いなので"}],
  yes:()=>"…Deal. この契約に期限はありません。でも「ずっと」という言葉もなし。毎日更新ですからね",no:"OK. 答えは尊重します …泣いてません。目が乾いただけです",bye:"…分かりました。相手がサインしたくないものに、私もサインしませんから"},
 chaba:{letter:"マネージャー\n\nお兄ちゃんが、行ってこいって\nプーケットで一人でも平気、自分でやれるって\n\nマリが、隣の部屋まだ空いてるって\n\n空いてなくても、別にいい\n— チャバー",
  leave:[{n:"nar",t:"朝のプーケットの港。チャバーのお兄さんが車いすで、チャイヤー・アンダマンジムの前まで見送りに来た"},{n:"nar",t:"お兄さんが貝殻を一つ差し出した。「マリに渡してくれ。兄貴からだって」"},
   {n:"chaba",f:"sad",l:"casual",t:"…船引き祭りには、毎年帰る。欠かさない"},{n:"nar",t:"チャバーは振り向かずに車に乗った。最初のカーブを過ぎてから、やっとミラーを見た"}],
  arrive:[{n:"nar",t:"チャバーが着いた。荷物はリュック一つと、カノムラーの袋だけ"},{n:"chaba",f:"happy",l:"casual",t:"マネージャー。よろしく"}],
  pair:"チャバーさん！マリの隣の部屋ですよ～ハイビスカス柄のシーツも敷いておきました！",pairBack:"…別にいいのに（その夜、同じ柄の枕を抱いて寝ているところを、ジムのみんなが見た）",
  hang:[
   [{n:"nar",t:"チャバーがまたジムの裏の柵を直している。壊れてもいないのに"},{n:"chaba",f:"happy",l:"casual",t:"金づち、取って",choice:[
     {t:"金づちを渡して、板を押さえる",b:5,then:[{n:"nar",t:"二時間、ほとんど誰もしゃべらなかった。柵は前よりずっと丈夫になった"},{n:"chaba",f:"happy",l:"casual",t:"…よかった、今日"}]},
     {t:"「柵、壊れてないよ」",b:3,then:[{n:"chaba",f:"pout",l:"casual",t:"知ってる。打ちたかった"}]}]}],
   [{n:"nar",t:"野良猫が一匹、チャバーの膝で寝ている。もう四十分、身じろぎもせず座っている"},{n:"chaba",f:"flustered",l:"casual",t:"…好きじゃない。勝手に来た",choice:[
     {t:"隣に座って、何も言わない",b:5,then:[{n:"nar",t:"猫があなたの膝へ引っ越してきた。チャバーは裏切られた目で猫を見て、それから小さく笑った"}]},
     {t:"「名前、つけてあげる？」",b:4,then:[{n:"chaba",f:"happy",l:"casual",t:"…塩たまご（それを聞いたマリは、一日中ごきげんだった）"}]}]}],
   [{n:"nar",t:"日曜の夕方、チャバーはお兄さんとビデオ通話をしていた。途中で、スマホをこっちに差し出した"},{n:"chaba",f:"flustered",l:"casual",t:"お兄ちゃんが、話したいって",choice:[
     {t:"「妹さんは、うちのジムに任せてください」",b:5,then:[{n:"nar",t:"お兄さんが笑った。チャバーはスマホを奪い返して、すぐに切った。耳から首まで真っ赤だ"}]},
     {t:"チャバーがどれだけ頑張っているか話す",b:4,then:[{n:"chaba",f:"happy",l:"casual",t:"…全部言わなくていい"}]}]}]],
  love:[{n:"nar",t:"チャバーに夜の海へ誘われた。車があるのに、わざわざサイドカーで迎えに来た"},{n:"chaba",f:"flustered",l:"casual",t:"最初に乗せるのは、いつもどおり"},{n:"chaba",f:"happy",l:"casual",t:"…もう一日、いられる？ …なに。前と同じこと聞いただけ"}],
  conf:()=>[{n:"nar",t:"チャバーが扉を三回ノックした。そのままずっと立っているので、あなたから開けた"},{n:"chaba",f:"flustered",l:"casual",t:"マネージャー"},{n:"nar",t:"風がひとつ、通り過ぎた"},{n:"chaba",f:"flustered",l:"casual",t:"…好き。それだけ。長く話せない"}],
  yes:()=>"…うん（あなたの手をぎゅっと握って、それから普通に部屋へ帰っていった）",no:"…いい。柵はまだ一緒に直せる",bye:"…分かった。もう言わなくていい"}};
/* v1.91.30: champions who move in get a profile, gift tastes and gift lines like the main cast */
/* ---------- v1.91.134 (Man): champions who moved in get the heroines' rhythm ----------
   time together: her first three + two more new places, then short visits · heart scenes at bond 40/55/70 (before she confesses at 75)
   · as lovers: scenes after 2, 8 and 16 weeks. Heart and love scenes play at camp, one a week, through the regional week scene. */
/* v1.91.300: has this heart (bond threshold) / lover scene already played? lets overlapping scenes acknowledge each other */
const rgHSeen=(G,c,th)=>!!(G.region&&G.region.hs&&G.region.hs[c]&&G.region.hs[c][th]),rgLSeen=(G,c,w)=>!!(G.region&&G.region.ls&&G.region.ls[c]&&G.region.ls[c][w]);
const RG_HANG2={},RG_AGAIN={},RG_HEART={},RG_LOVE2={},RG_HEART_AT=[40,55,70],RG_LOVE_AT=[2,8,16];
function rgRelDue(G){const R=G.region;if(!R||!R.joined)return null;const now=gameWeek(G);R.hs=R.hs||{};R.ls=R.ls||{};
  for(const cid of Object.keys(R.joined)){const f=G.F[cid];if(!f||f.camp!=="player"||(typeof isAway==="function"&&isAway(G,cid)))continue;
    const hs=R.hs[cid]=R.hs[cid]||{};if(RG_HEART[cid])for(const th of RG_HEART_AT)if(!hs[th]&&(f.bond||0)>=th&&RG_HEART[cid][th]){hs[th]=now;return {cid,steps:RG_HEART[cid][th](G)};}
    {const ar=rgArcDue(G,cid,f,now);if(ar)return ar;}
    if(R.lov&&R.lov[cid]!=null&&RG_PAIRSAY[cid]){R.lr=R.lr||{};const r=RG_ORDER.find(x=>RG_CID0[x]===cid),pid=r&&RG_CH[r]&&RG_CH[r].pair,pf=pid&&G.F[pid],solo=!(typeof partners==="function"&&partners(G).length)&&!Object.keys(R.lov).some(k=>k!==cid&&G.F[k]);
      if(!R.lr[cid]&&now-R.lov[cid]>=1&&solo&&pf&&pf.camp==="player"&&!(typeof isAway==="function"&&isAway(G,pid))){R.lr[cid]=now;return {cid,steps:RG_PAIRSAY[cid]};}}
    if(R.lov&&R.lov[cid]!=null&&RG_LOVE2[cid]){const ls=R.ls[cid]=R.ls[cid]||{};for(const w of RG_LOVE_AT)if(!ls[w]&&now-R.lov[cid]>=w){ls[w]=now;return {cid,steps:RG_LOVE2[cid][w](G)};}}}
  return null;}
/* v1.91.317 (Man 4 ธ.ค.): Sportygal arc — the group is famous because of Alicia alone. Six camp scenes after she moves in
   (offer to go solo → a sea of light sticks with one name → camp clips that make Mabelle and Minnie known by their own names →
   2 a.m. rehearsal on the camp ring → "no solo, three names the same size" → the sunflower-field concert that doesn't sell out).
   Plan: claude/alicia-sportygal-arc.md. Finishing it unlocks the SSR "ป้ายไฟสามชื่อ". */
const RG_ARC={};
const rgArcDone=(G,c)=>!!(G.region&&G.region.arc&&G.region.arc[c]&&G.region.arc[c].i>=(RG_ARC[c]||[]).length&&(RG_ARC[c]||[]).length>0);
function rgArcDue(G,cid,f,now){const L=RG_ARC[cid];if(!L)return null;const R=G.region;R.arc=R.arc||{};const a=R.arc[cid]=R.arc[cid]||{i:0,w:-99};
  if(a.i>=L.length)return null;const S=L[a.i];if(now-a.w<S.gap||!S.need(G,f))return null;a.i++;a.w=now;return {cid,steps:S.steps(G)};}
{const AL=(f,t,x)=>Object.assign({n:"alicia",f,l:"casual",t},x||{}),NR=(t,x)=>Object.assign({n:"nar",t},x||{}),
 MB=(t,img)=>({n:"npc",who:"メイベル",img:img||"mabelle",t}),MN=(t,img)=>({n:"npc",who:"ミニー",img:img||"minnie",t}),
 MT=(t,img)=>({n:"npc",who:"ミント",img:img||"mint",t}),EX=t=>({n:"npc",who:"音楽事務所の役員",t}),bo=n=>G2=>add(G2,"alicia","bond",n);
RG_ARC.alicia=[
 {gap:0,need:(G,f)=>rgHSeen(G,"alicia",40)&&(f.bond||0)>=45,steps:G=>[
  NR("夜遅く、アリシアがジムの前のベンチに一人で座っていた。膝の上のスマホは伏せたまま",{bg:"night"}),
  AL("sad","音楽事務所からメールです。ソロアルバム。ジャケットに大きく ALICIA って"),
  AL("sad","Sportygal のクレジットは二曲だけ。featuring の文字は、プロデューサーの名前より小さいです",{choice:[
   {t:"「アリシアは、どうしたいの？」",fx:bo(5),then:[AL("flustered","子どもみたいに、全部欲しいです。戦いたい、歌いたい、それにメイベルとミニーの名前も覚えてもらいたい …Too much?")]},
   {t:"「二人にはもう話した？」",fx:bo(4),then:[AL("sad","まだです。話したら、メイベルは笑って『行きなよ』って言います …そしたら、本当の気持ちは一生分かりません")]},
   {t:"黙って隣に座っている",fx:bo(4),then:[NR("十分後、アリシアの頭があなたの肩にもたれてきた。スマホは伏せたまま"),AL("happy","聞かないでくれて、ありがとう。今夜はまだ、答えがありません")]}]})]},
 {gap:2,need:()=>true,steps:G=>[
  NR("スパンブリーのミニコンサート。マネージャーはミントの荷物運びを手伝った。ステージ前には、ボードが三百枚以上",{bg:"backstage"}),
  NR("全部に ALICIA と書いてある。ハートの絵、グローブの絵。ほかの名前は一枚もない"),
  NR("舞台裏では、メイベルが非常階段で一人、お弁当を食べていた。ミニーが水のボトルを持って通りかかる"),
  MN("うちらは顔のいいダンサーなんだよ、メイベル。ダンサーにボードはいらないでしょ。はは","minnie_smirk"),
  MB("はは… そうだね"),
  NR("楽屋の扉が少し開いていた。アリシアは全部聞いていた",{choice:[
   {t:"メイベルの隣でお弁当を食べる",fx:bo(4),then:[MB("ジムのマネージャーさんが、どうして非常階段に？ …すねてないですよ。代表で走ってた頃も、私の名前を持ってる人なんていなかったし。慣れてます"),NR("笑って言ったけれど、お弁当はほとんど残っていた")]},
   {t:"ミニーに会いに行く",fx:bo(4),then:[MN("冗談だってば …でも、いつか私の名前のボードが一枚でもあったら、もらって帰る。代表ユニフォームの横に飾るんだ")]}]}),
  AL("sad","…ボードが三百枚。数えたら、名前は一つでした")]},
 {gap:2,need:()=>true,steps:G=>[
  NR("マネージャーはメイベルとミニーをジムに二日間招いた。事務所もスポンサーもなし。あるのはアリシアのスマホのカメラだけ",{bg:"camp_day"}),
  NR("一日目の朝。メイベルが自転車で先頭に立ち、選手たちと田んぼを一周。最初の坂で、誰もついていけなくなった"),
  NR("午後は、ミニーがカティの教室の子どもたちにバスケのシュートを教えた。ジムの柱に打ちつけたゴールで。いちばん小さい子が初めて決めて、リングのまわりを走り回った"),
  {n:"kati",f:"happy",l:"casual",t:"子どもたちが、ミニーさんに毎週土曜来てほしいって言ってます！"},
  AL("happy","私は二日ともカメラの後ろ。一秒も映ってません …どっちの動画から載せましょう",{choice:[
   {t:"「メイベルが先頭を走る動画」",fx:bo(4),then:[NR("その夜、動画が流れた。最初のコメントは『この坂の上り方…代表は惜しい人を逃したね』"),MB("私が代表だったこと、覚えてる人がいた… アリシアは全然映ってないのに","mabelle_excited")]},
   {t:"「ミニーが子どもに教える動画」",fx:bo(4),then:[NR("その夜、動画が流れた。『ミニー先生』という言葉つきで、どんどん広まった"),MN("ミニー先生！誰がつけたの …これ、SNSの名前にしていい？","minnie_smirk")]}]}),
  AL("flustered","再生数は私の動画の半分。でもコメントに、私の名前は一つもありません …Best numbers ever.")]},
 {gap:2,need:()=>true,steps:G=>[
  NR("夜中の二時。ジムのリングには、まだ灯りがついていた。三人がマットの上で新曲のダンスを練習している",{bg:"gym_night"}),
  MN("ここ、くるっと回って左にスライド。アリシアがパンチよけるときと同じだね"),
  AL("happy","ムエタイのフットワークです。歩幅は短く、体重はつま先。絶対転びません"),
  NR("ミントが、おかゆの鍋とお椀を四つ持って上がってきた。みんなでリングの端に座って食べた"),
  AL("sad","あの年、私たち三人は同じ年に代表から外れました。メイベルは膝のケガ、ミニーは名簿から落とされて。二人に電話して、グループをやろうって誘ったのは私です"),
  AL("sad","『代表ユニフォームの頃みたいに、また名前を覚えてもらえるよ』って言いました …三年たって、覚えてもらえたのは一人だけ"),
  MB("もう、誘ってくれなかったら、今ごろ私、実家で中古の自転車売ってるよ。ステージなんて一度も立ってない"),
  MN("私だって、有名になりたくて来たんじゃないよ。アリシアが、こんな夜中の二時に電話してきたから来たの"),
  NR("アリシアは、おかゆのお椀に顔を伏せた",{choice:[
   {t:"「もう事務所に返事できるね」",fx:bo(5),then:[AL("happy","…はい、できます。明日、ミントと一緒に行ってきます")]},
   {t:"おかゆのお椀で乾杯する",fx:bo(4),then:[NR("四つのお椀がリングの真ん中でぶつかった。ミントは膝におかゆをこぼした"),AL("happy","Cheers. …明日、事務所に返事をしに行きましょう")]}]})]},
 {gap:1,need:()=>true,steps:G=>[
  NR("音楽事務所の会議室。アリシアは役員の向かいに座り、隣ではミントがファイルをぎゅっと抱えている",{bg:"hall"}),
  EX("ソロアルバムなら、確実に売れます。三人組が売れるのは、あなたがいるからです。数字の話をしているだけですよ"),
  AL("sad","ソロはやりません。それに次の仕事からは、ポスターに三人の名前を同じ大きさで載せてください"),
  EX("それで、チケットが売れなかったら？"),
  MT("わ、私が、会場を押さえてあります。ロッブリーのひまわり畑でのコンサートです。花が満開の時期に、三人の名前は同じ大きさで。一回だけ、試させてください","mint_flustered"),
  EX("一回です。数字が届かなければ、ソロアルバムの話に戻りますよ"),
  NR("部屋を出ると、ミントはエレベーターの前でしゃがみ込んだ。手がまだ震えている"),
  MT("会場、昨日のうちに押さえちゃったんです。まだ誰にも聞いてないのに…","mint_flustered"),
  AL("happy","Mint, you're the best manager. …マネージャー、コンサートの日は最前列に来てくださいね")]},
 {gap:2,need:()=>true,steps:G=>[
  NR("ロッブリーのひまわり畑で、Sportygalのコンサート。入口のポスターには、三人の名前が同じ大きさで並んでいる",{bg:"sunflower_stage"}),
  NR("席は四分の三ほど埋まった。後ろのほうはまだ何列も空いている。事務所の役員がステージの横に立って見ている。笑っていない"),
  AL("happy","一曲目は、私から行かせてください！"),
  NR("最後の曲。照明が落ちた。いちばん多いのは、やっぱりアリシアのボード。でも、MABELLE と MINNIE のボードも畑じゅうに散らばっている。手書きのものもある"),
  MN("誰、私の名前間違えたの。MINIE って、N が一個足りない！ …まだ下ろさないで。もらって帰るから","minnie_smirk"),
  NR("サビを畑じゅうが一緒に歌って、アリシアはマイクを下ろした"),
  MB("アリシア、また泣いてる。今年二回目","mabelle_excited"),
  AL("flustered","泣いてません。名前を数えてるんです …そろいました"),
  NR("舞台裏で、役員がチケットの売り上げ表を渡した。目標には届いていない"),
  EX("数字、届きませんでしたね"),
  AL("happy","はい。じゃあ来年は、自分たちで売ります。三人で"),
  NR("役員は紙を鞄にしまって出ていった。でも、床に落ちた MINIE のボードの前で、しばらく足を止めていた",{choice:[
   {t:"「来年も最前列に座るよ」",fx:bo(5),then:[AL("happy","約束ですよ。最前列の真ん中で、三人の名前のボードを持ってください")]},
   {t:"「どのボードがいちばん好き？」",fx:bo(4),then:[AL("flustered","MINIE です。書いた人、すごく一生懸命で …間違ってるけど一生懸命。私たちみたいです")]}]})]}];}
/* ---- ใบบัว ---- */
RG_HANG2.baibua=[
 [{n:"nar",t:"日曜の午後。バイブアは近所のおじさんの竹いかだを借りて、ピン川の船着き場で待っていた。手には竿"},
  {n:"baibua",f:"happy",l:"casual",t:"うちには蓮池はあるけど、川はないんです… 一度、いかだをこいでみたくて。マネージャーさんは座ってるだけでいいですよ"},
  {n:"nar",t:"いかだが半回転した。バイブアは笑いすぎて、竿を落としそうになった",choice:[
   {t:"反対側からこぐのを手伝う",b:5,then:[{n:"baibua",f:"flustered",l:"casual",t:"リズムが合いました… まっすぐ進んでます。二人でミット打ちしてるときみたい"}]},
   {t:"川の曲がり角まで、座って見ている",b:4,then:[{n:"baibua",f:"happy",l:"casual",t:"曲がり角まで来ました！私、できた… マネージャーさんも、拍手してください"}]}]}],
 [{n:"nar",t:"朝五時から、台所がいい匂いだ。バイブアとカティが、山ほどのバナナの葉でカノムジョークを包んでいる"},
  {n:"kati",f:"happy",l:"casual",t:"バイブアが包むと、どれも私のよりきれいなんです！マネージャーさんも手伝ってください！"},
  {n:"baibua",f:"happy",l:"casual",t:"葉をこうやって折って、上をそっと押さえます… 破れても平気ですよ",choice:[
   {t:"二人を笑わせるため、いちばん曲がったのを包む",b:4,then:[{n:"kati",f:"happy",l:"casual",t:"あはは、これはマネージャーさんの。私が自分で食べます！"},{n:"baibua",f:"flustered",l:"casual",t:"…それ、私がもらってもいいですか"}]},
   {t:"教わったとおり、一つずつ丁寧に包む",b:5,then:[{n:"baibua",f:"happy",l:"casual",t:"カティのよりきれいです… カティには内緒ですよ"}]}]}]];
RG_AGAIN.baibua=[
 [{n:"nar",t:"夕方、バイブアが熱いお茶を二杯いれた。座って、チェンマイの街に灯りが一つずつともるのを眺める"},{n:"baibua",f:"happy",l:"casual",t:"ここ、静かでいいですね… 一緒に座ってるだけで、十分です"}],
 [{n:"nar",t:"練習のあと、バイブアが肩のツボを一つずつ押してくれた。お母さんに教わったとおりに"},{n:"baibua",f:"flustered",l:"casual",t:"マネージャーさんの肩、チーク材みたいに硬いです… また働きすぎですね"}],
 [{n:"nar",t:"バイブアが、家から持ってきた土のかめの蓮に水をやっている。今日、最初のつぼみがついた"},{n:"baibua",f:"happy",l:"casual",t:"ここが気に入ったみたいです… 私と同じで"}]];
RG_HEART.baibua={
 40:G=>[{n:"nar",t:"休みの日。バイブアのお母さんがスパからビデオ通話をかけてきた。うしろで人工の滝の音がしている"},
  {n:"npc",who:"バイブアの母",t:((G.region.side||{}).north||{}).won?"スパはね、毎日お客さんが増えてるのよ。ジンロンのニュースから、ジムのみんなで守ったスパを見たいって、みんな来てくれるの":"こっちは大丈夫。お父さんも、もっと遠くまで歩けるようになったの。家の心配はしなくていいのよ"},
  {n:"nar",t:"通話が終わって、バイブアはしばらく黙っていた"},
  {n:"baibua",f:"sad",l:"casual",t:"ここに引っ越してきて… ときどき夜に、怖くなるんです。私、家を捨ててきたんじゃないかって。父も、母も、蓮池も",choice:[
   {t:"「捨ててないよ。毎試合、家の名前と一緒に戦ってる」",fx:G2=>add(G2,"baibua","bond",4),then:[{n:"baibua",f:"happy",l:"casual",t:"…家の名前と一緒に。はい。リングに上がるたび、そう思うことにします"}]},
   {t:"「次の休み、一緒に家へ帰ろう」",fx:G2=>add(G2,"baibua","bond",5),then:[{n:"baibua",f:"flustered",l:"casual",t:"一緒に… 母、きっと大鍋でゲーンハンレーを作りますよ"}]}]}],
 55:G=>[{n:"nar",t:"土曜の朝。中年の男性が、ゆっくりとジムの門を入ってきた。杖はない。バイブアは、手にバンテージを巻いたまま駆け寄った"},
  {n:"npc",who:"バイブアの父",t:"膝がよくなったから、一度この目で娘の練習を見たくてね"},
  {n:"nar",t:"バイブアは午前中ずっと、カティとミット打ちをしていた。お父さんはリングの横に座り、何も言わずに見ていた"},
  {n:"npc",who:"バイブアの父",t:"娘の試合は、最初の一戦からこの手帳に書いてきました。最後のページが、まだ白いんです… 次は、あなたが書くべきだと思いましてね"},
  {n:"baibua",f:"flustered",l:"casual",t:"お父さん！ …マネージャーさん、断ってもいいですからね",choice:[
   {t:"両手で手帳を受け取る",fx:G2=>add(G2,"baibua","bond",5),then:[{n:"npc",who:"バイブアの父",t:"よかった。娘をよろしくお願いします"},{n:"baibua",f:"sad",l:"casual",t:"…父が、私を誰かに頼むなんて、初めてです"}]},
   {t:"「バイブアと二人で書きます」",fx:G2=>add(G2,"baibua","bond",4),then:[{n:"npc",who:"バイブアの父",img:"baibua_dad_smile",t:"はは、いいね。そのほうがいい"},{n:"baibua",f:"happy",l:"casual",t:"一緒に… 次のページには、シリチャイジムって、大きく書きたいです"}]}]}],
 70:G=>[{n:"nar",t:"夜遅く、バイブアの部屋から小さな機織りの音がする。先月、おばあちゃんから機を借りてきたのだ"},
  {n:"baibua",f:"flustered",l:"casual",t:"おばあちゃんはタイ・ルー族なんです。誰かのために織った布は… その人を必ず家まで連れて帰るって、言ってました"},
  {n:"nar",t:"ひじまでもない小さな布。真ん中に桃色の蓮。赤い糸が一本だけ、端から端まで通っている"},
  {n:"baibua",f:"flustered",l:"casual",t:"この赤い糸は、ジムへ帰る道です… これは、マネージャーさんの。三か所間違えたけど、織り直しませんでした。私の跡を残したくて",choice:[
   {t:"その場で手首に結ぶ",fx:G2=>add(G2,"baibua","bond",5),then:[{n:"baibua",f:"happy",l:"casual",t:"…しっかり結んでる。引き出しにしまわれるかと思ってました"}]},
   {t:"「間違えたところが、いちばん好きだよ」",fx:G2=>add(G2,"baibua","bond",5),then:[{n:"baibua",f:"flustered",l:"casual",t:"そんなこと言われたら… 私、毎回間違えて織りますよ"}]}]}]};
RG_LOVE2.baibua={
 2:G=>{const A=G.player.gender==="f"?"お姉さん":"お兄さん";return [{n:"nar",t:"ジムの長い食卓で夕ご飯。バイブアが初めて、みんなの前でマネージャーの隣に座った"},
  {n:"baibua",f:"flustered",l:"casual",t:`${A}、スープをよそってもらえますか`},{n:"nar",t:"食卓が静まり返った。それから、カティが最初に大笑いした"},
  {n:"kati",f:"happy",l:"casual",t:"バイブアが呼んだ！みんなの前で呼びましたよ！"},
  {n:"baibua",f:"flustered",l:"casual",t:"…だって、もう恋人なんですから。いつまでこっそり呼べばいいんですか",choice:[
   {t:"お椀いっぱいにスープをよそう",fx:G2=>add(G2,"baibua","bond",4),then:[{n:"baibua",f:"happy",l:"casual",t:"多すぎです… でも、全部食べます"}]},
   {t:`みんなの前で「ブア」と呼び返す`,fx:G2=>add(G2,"baibua","bond",5),then:[{n:"baibua",f:"flustered",l:"casual",t:"…ブア。はい。これからも、そう呼んでくださいね"}]}]}];},
 8:G=>[{n:"nar",t:"イーペンの夜。ジムの裏のピン川のほとりで、バイブアは少し震える手で灯籠に火をつけた"},
  {n:"baibua",f:"happy",l:"casual",t:"毎年、勝てますようにってお願いしてました。今年は、ムエタイのことは何もお願いしません"},
  {n:"nar",t:"二つの灯籠が一緒に昇っていく。風が同じほうへ運んで、やがて見えなくなった"},
  {n:"baibua",f:"flustered",l:"casual",t:"…毎年こうやって、一緒に灯籠を上げられますようにって。マネージャーさんは、何をお願いしましたか",choice:[
   {t:"「まったく同じこと」",fx:G2=>add(G2,"baibua","bond",5),then:[{n:"baibua",f:"happy",l:"casual",t:"じゃあ、二つの灯籠が同じことをお願いしてるんですね… きっと叶います"}]},
   {t:"「秘密。言えない」",fx:G2=>add(G2,"baibua","bond",3),then:[{n:"baibua",f:"pout",l:"casual",t:"ずるい… 私は言ったのに"}]}]}],
 16:G=>[{n:"nar",bg:"home_baibua",t:"バイブアのお母さんに、家の夕ご飯へ招かれた。蓮池のそばの長い木の食卓に、思いつく限りの北部料理が並んでいる"},
  {n:"npc",who:"バイブアの父",t:"ムエタイのことは、もう聞きません。娘はもう、若い頃の私より強いですから …一つだけ聞かせてください。娘を、大事にしてくれますか"},
  {n:"baibua",f:"flustered",l:"casual",t:"お父さん！お客さんの前で、なんてこと聞くの！",choice:[
   {t:"「お互いに、です。ずっと支えてもらってます」",fx:G2=>add(G2,"baibua","bond",5),then:[{n:"npc",who:"バイブアの父",img:"baibua_dad_smile",t:"…いい答えだ。さあ、ご飯の続きにしましょう"},{n:"baibua",f:"happy",l:"casual",t:"父が笑いました… めったに人に笑わないのに"}]},
   {t:"「本人がそう望む限り」",fx:G2=>add(G2,"baibua","bond",4),then:[{n:"npc",who:"バイブアの父",img:"baibua_dad_smile",t:"それでいい。だが、きっと長くなりますよ。うちの娘のことは、よく知ってますから"}]}]},
  {n:"baibua",f:"happy",l:"casual",t:"うちには、いつでもマネージャーさんの席がありますからね… ジムに私の席があるのと同じで"}]};
/* ---- ทับทิม ---- */
RG_HANG2.tabtim=[
 [{n:"nar",t:"タプティムが、古い木のピンを抱えてジムの前に座った。弦が一本切れているけど、残りの二本で十分だという"},
  {n:"tabtim",f:"happy",l:"casual",t:"お父さんはね、ムエタイより先にピンを教えてくれたの。いい戦い方にはリズムがいるんだって。マネージャーさんも弾いてみる？"},
  {n:"nar",t:"あなたのピンは、しっぽを踏まれた猫みたいな音がした。タプティムは体を折って笑った",choice:[
   {t:"手を取って、一音ずつ教えてもらう",b:5,then:[{n:"tabtim",f:"flustered",l:"casual",t:"…手を取るのはいいけど、あたしの顔が赤くなっても笑わないでよ"}]},
   {t:"でたらめに弾いて、彼女に踊ってもらう",b:4,then:[{n:"tabtim",f:"happy",l:"casual",t:"すっごく楽しい！この曲の名前は「マネージャーさん、最初から最後まで間違い」。配信で流すからね！"}]}]}],
 [{n:"nar",t:"タプティムが部屋の前にカメラを立てた。机には、お母さんの絣の絹が山積みだ"},
  {n:"tabtim",f:"happy",l:"casual",t:"今日は、お母さんの絹を売る配信だよ！マネージャーさん、モデルやって。背が高い人が着ると、布がきれいに見えるの"},
  {n:"nar",t:"視聴者は、彼女のムエタイ配信より速く増えた。コメントは「配信のあの人は誰？」ばかり",choice:[
   {t:"全力でポーズを決める",b:4,then:[{n:"tabtim",f:"happy",l:"casual",t:"完売！お母さんから電話だよ。あのモデルさん、いくらで来てくれるのって。あはは"}]},
   {t:"代わりに彼女に着てもらう",b:5,then:[{n:"tabtim",f:"flustered",l:"casual",t:"…タプティムが着たほうがきれいだって、マネージャーさんが言った。あたし、はっきり聞いたからね。見てる人も"}]}]}]];
RG_AGAIN.tabtim=[
 [{n:"nar",t:"タプティムが焼き鳥ともち米を二包み買ってきた。練習リングの端に座って食べる"},{n:"tabtim",f:"happy",l:"casual",t:"好きな人と食べるご飯は、もっとおいしいね …ジムの仲間って意味だよ！"}],
 [{n:"nar",t:"タプティムがモーラムの動画を次々に見せてくれる。動画の中の人より大きな声で笑いながら"},{n:"tabtim",f:"happy",l:"casual",t:"もう一本！ほんとに最後の一本だから …最後の三本"}],
 [{n:"nar",t:"タプティムが、末っ子の算数の宿題をビデオ通話で見てあげている。それから、こっちを向いて助けを求めた"},{n:"tabtim",f:"flustered",l:"casual",t:"蹴りは得意だけど、分数は苦手なの。助けて"}]];
RG_HEART.tabtim={
 40:G=>[{n:"nar",t:"タプティムのスマホに、ペット兄ちゃんからメッセージ。自分の最新の試合の動画だった"},
  {n:"tabtim",f:"surprised",l:"casual",t:"ペット兄ちゃんが「第二ラウンド、俺の左、どこが空いてる？見てくれ」って …ペット兄ちゃんが、あたしに見てって頼んだ！こんなの初めて"},
  {n:"tabtim",f:"flustered",l:"casual",t:"マネージャーさん、何て返そう。正直に言ったら、ペット兄ちゃん怒るかな",choice:[
   {t:"「正直に言いなよ。腕を信じてるから聞いたんだよ」",fx:G2=>add(G2,"tabtim","bond",5),then:[{n:"nar",t:"タプティムは画面三つ分も打って、一文字も消さずに送信した"},{n:"tabtim",f:"happy",l:"casual",t:"ペット兄ちゃんの返事、一言だけ。「ああ、確かに」 …あはは、一言だけど、スクショして一生取っとく"}]},
   {t:"「一緒に見よう。文章まとめるの手伝うよ」",fx:G2=>add(G2,"tabtim","bond",4),then:[{n:"tabtim",f:"happy",l:"casual",t:"マネージャーさん、あたしよりずっと丁寧だね。これならペット兄ちゃんも怒らないよ …でも、最後の一言はあたしが入れる。「お兄ちゃん、パンチより蹴りのほうが正確だよ」"}]}]}],
 55:G=>[{n:"nar",t:"夜中の一時。タプティムの電話が鳴りやまない。画面の名前は「ニン兄ちゃん」"},
  {n:"tabtim",f:"sad",l:"casual",t:"ニン兄ちゃん、酔っぱらってる… ナーガリーグの練習では、誰も名前で呼ばないんだって。番号で呼ばれるの。練習場は手術室みたいに寒いって"},
  {n:"tabtim",f:"sad",l:"casual",t:"ニン兄ちゃんが「親父には言うな」って …ずっとあたしをばかにしてきた人が、夜中の一時に、あたしに電話してきた",choice:[
   {t:"「うちのジムはいつでも部屋が空いてるって伝えて」",fx:G2=>{add(G2,"tabtim","bond",5);G2.region.nilDoor=1;},then:[{n:"tabtim",f:"flustered",l:"casual",t:"…送ったよ。ニン兄ちゃん、読んだけど返事なし。でもブロックもされてない。それがニン兄ちゃんの返事だと思う"}]},
   {t:"電話が終わるまで隣に座っている",fx:G2=>add(G2,"tabtim","bond",4),then:[{n:"tabtim",f:"sad",l:"casual",t:"何も聞かないでくれて、ありがとう… 今夜はチャンピオンじゃなくていい。ただの妹でいたい"}]}]}],
 70:G=>[{n:"nar",t:"コラートからジムに小包が届いた。中には絹の布が一枚。小さな茶トラの猫が、端から端まで並んでいる"},
  {n:"tabtim",f:"flustered",l:"casual",t:"お母さんがマネージャーさんに「茶トラ」の柄を織ってくれた！ …あたしが頼んだんじゃないよ。お母さんが勝手に！"},
  {n:"tabtim",f:"happy",l:"casual",t:"仲のいい人があたしを茶トラって呼ぶ理由、知ってる？ …小さい頃、茶トラの猫を飼っててね。ちっちゃいのに、路地じゅうの犬を追い回してた。お父さんが、おまえにそっくりだって"},
  {n:"tabtim",f:"flustered",l:"casual",t:"あたしを茶トラって呼んでいいのは、家族だけ… でも、マネージャーさんが呼びたいなら、いいよ",choice:[
   {t:"すぐに「茶トラ」と呼ぶ",fx:G2=>add(G2,"tabtim","bond",5),then:[{n:"tabtim",f:"flustered",l:"casual",t:"…マネージャーさんの口から聞くと、お父さんに呼ばれるのと全然違うね。もっとドキドキする"}]},
   {t:"その絹をすぐに羽織る",fx:G2=>add(G2,"tabtim","bond",4),then:[{n:"tabtim",f:"happy",l:"casual",t:"すっごく似合う！写真撮ってお母さんに送るね。絶対、村じゅうに自慢するよ"}]}]}]};
RG_LOVE2.tabtim={
 2:G=>[{n:"nar",t:"ジムの毎日の練習配信。タプティムがカメラを奪って、自分で持った"},
  {n:"tabtim",f:"happy",l:"casual",t:"ファンのみんな！タプティムからお知らせがあります… 恋人ができました！うしろでサンドバッグ押さえてる、あの人だよ！"},
  {n:"nar",t:"コメントが流れすぎてアプリが固まった。ジムの女の子たちが一斉にこっちを見た",choice:[
   {t:"カメラに手を振る",fx:G2=>add(G2,"tabtim","bond",5),then:[{n:"tabtim",f:"happy",l:"casual",t:"見た！？あたしの恋人、あたしと同じで度胸あるでしょ！"}]},
   {t:"サンドバッグで顔を隠す",fx:G2=>add(G2,"tabtim","bond",3),then:[{n:"tabtim",f:"pout",l:"casual",t:"何照れてるの！ …分かった分かった、先に聞かなくてごめん。でも後悔はしてないよ"}]}]}],
 8:G=>[{n:"nar",bg:"home_tabtim",t:"タプティムの村のロケット祭り。朝五時から、長距離バスに乗せられて来た"},
  {n:"tabtim",f:"happy",l:"casual",t:"今年は、あたしとマネージャーさんで同じロケットに火をつけるよ！お父さんが、二人のために作ってくれたの！"},
  {n:"nar",t:"ロケットはまっすぐ昇って、雲の中へ消えた。田んぼじゅうに歓声が響く"},
  {n:"tabtim",f:"flustered",l:"casual",t:"こんなにまっすぐ昇ると、いい雨が降って、お米がよく実るんだって …それから、一緒に火をつけた二人は、ずっと一緒にいられるの。あたしが作った話じゃないからね！",choice:[
   {t:"「じゃあ、来年もまた一緒にやろう」",fx:G2=>add(G2,"tabtim","bond",5),then:[{n:"tabtim",f:"happy",l:"casual",t:"約束だよ！お父さんに、もっと大きいの作ってもらうから！"}]},
   {t:"「絶対、自分で作った話だ」とからかう",fx:G2=>add(G2,"tabtim","bond",3),then:[{n:"tabtim",f:"pout",l:"casual",t:"…分かったよ、半分は作った。でも、本当になってほしいほうの半分は、本物だから"}]}]}],
 16:G=>[{n:"nar",bg:"home_tabtim",t:"ソンクラーンに、ピマーイの実家へ。マンゴーの木の下で、家族みんなが車座でご飯を食べている。上座にはタプティムのお父さん"},
  {n:"npc",who:"タプティムの父",t:"うちの娘は蹴りが強いぞ。昔、兄貴を蹴って泣かせたこともある。気をつけなよ"},
  {n:"tabtim",f:"flustered",l:"casual",t:"お父さん！あのとき、あたし八歳だよ！",choice:[
   {t:"「ずっと気をつけてます。でも、喜んで蹴られます」",fx:G2=>add(G2,"tabtim","bond",4),then:[{n:"npc",who:"タプティムの父",img:"tabtim_dad_laugh",t:"はっはっは！いいね、いいね。さあ、食べよう"}]},
   {t:"「あの蹴りのおかげで、ジムはトロフィーを取れました」",fx:G2=>add(G2,"tabtim","bond",5),then:[{n:"npc",who:"タプティムの父",t:"…ああ。配信、全部見てるよ。パンチは届かんが、蹴りは大したもんだ"},{n:"tabtim",f:"sad",l:"casual",t:"お父さん、全部見てたの… 一回も言ってくれなかったじゃん"}]}]},
  {n:"tabtim",f:"happy",l:"casual",t:"うちに来てくれて、ありがとね… この家、一日中うるさいから。マネージャーさんも、今のうちに慣れてね"}]};
/* ---- อลิเซีย ---- */
RG_HANG2.alicia=[
 [{n:"nar",t:"休みの日。メイベルとミニーが、バスケットボール一つと自転車一台でジムに現れた"},
  {n:"npc",who:"ミニー",t:"Sportygal が友だちの新しい家に遊びに来ました！マネージャーさん、二対二でバスケしませんか。私とメイベル組、対、マネージャーさんとアリシア組！"},
  {n:"alicia",f:"flustered",l:"casual",t:"Don't. ミニーはもう三人、頭の上からダンクしてます …でも、あなたが出るなら、誰にもダンクさせません",choice:[
   {t:"力尽きるまでプレーする",b:5,then:[{n:"nar",t:"二十対四で負けた。その四点は全部アリシア。決めるたびに、振り返ってハイタッチしてきた"},{n:"npc",who:"メイベル",t:"アリシアが誰かとハイタッチするの、初めて見た～"}]},
   {t:"審判になって、こっそりアリシアに味方する",b:4,then:[{n:"npc",who:"ミニー",t:"どこがファウル！？えこひいきじゃん！"},{n:"alicia",f:"happy",l:"casual",t:"Referee's call is final. ですよね、マネージャー"}]}]}],
 [{n:"nar",t:"台所から焦げた匂いがする。フライパンを持つアリシアと、頭を抱えるデーンおばさん"},
  {n:"alicia",f:"pout",l:"casual",t:"カオソーイって、ラップより難しい… 一度、自分で作って食べさせたかったんです。デリバリーじゃなくて"},
  {n:"nar",t:"一杯目のカオソーイは、水を半分足すほどしょっぱかった",choice:[
   {t:"最後まで食べきる",b:5,then:[{n:"alicia",f:"flustered",l:"casual",t:"…本当に全部食べたんですか。Liar. でも、今まで会った中で、いちばんかわいい liar です"}]},
   {t:"二杯目を一緒に作る",b:4,then:[{n:"alicia",f:"happy",l:"casual",t:"二杯目、すごくおいしくなった。デーンおばさんもうなずいてる！ …塩の代わりに砂糖を入れましたよね。見てましたよ"}]}]}]];
RG_AGAIN.alicia=[
 [{n:"nar",t:"ファンミーティングの前、アリシアが服を二着差し出して、選んでと言った"},{n:"alicia",f:"flustered",l:"casual",t:"意見が聞きたいわけじゃありません。ただ… どっちですか"}],
 [{n:"nar",t:"アリシアが座ってコメントを読んでいる。最近は、重いパンチについての質問ばかりだ"},{n:"alicia",f:"happy",l:"casual",t:"顔じゃなくて、ムエタイのことを聞いてくれてます …この日を、ずっと待ってました"}],
 [{n:"nar",t:"アリシアは一時間ずっとサンドバッグを打っていた。スマホは遠くに伏せてある"},{n:"alicia",f:"happy",l:"casual",t:"この一時間、見てたのはあなただけ。That's enough."}]];
RG_HEART.alicia={
 40:G=>[{n:"nar",t:"アリシアがタブレットを机に放った。画面には、Sportygalのコンサートツアーの日程。十二都市だ"},
  {n:"alicia",f:"sad",l:"casual",t:"事務所が、三か月のツアーに出てほしいって。ちょうど試合のシーズンです …行ったら試合に出られない。行かなかったら、メイベルとミニーもツアーできない"},
  {n:"alicia",f:"sad",l:"casual",t:"どっちも私の夢なんです。嫌々やる仕事じゃない… なんで選ばなきゃいけないんですか",choice:[
   {t:"「ツアーを短くしてもらって、合間に試合を組もう」",fx:G2=>add(G2,"alicia","bond",5),then:[{n:"alicia",f:"happy",l:"casual",t:"…二か月、六都市。途中の会場で試合。今すぐ事務所に電話します。You're a genius. 調子に乗らないで"}]},
   {t:"「一人で決める前に、メイベルとミニーに聞いてみなよ」",fx:G2=>add(G2,"alicia","bond",4),then:[{n:"nar",t:"十分後、Sportygalのグループに、同時に二つのメッセージが届いた。「試合に行きなよ。待ってる」"},{n:"alicia",f:"sad",l:"casual",t:"…二人は待っててくれる。だから、あんまり長くは待たせません"}]}]}],
 55:G=>[{n:"nar",t:"夜遅くの映像分析室。アリシアとリンは部屋の端と端に座って、もう三十分も言い合っている"},
  {n:"rin",f:"happy",l:"casual",t:"データでは、この相手は二歩下がったあと左を出します。七十三パーセントです"},
  {n:"alicia",f:"pout",l:"casual",t:"目で見れば、読まれたと気づいた瞬間に作戦を変える人だって分かります。人は数字じゃないですよ、Rin"},
  {n:"nar",t:"二人が同時にマネージャーを見た",choice:[
   {t:"「両方使おう。リンが作戦を読んで、アリシアが人を読む」",fx:G2=>{add(G2,"alicia","bond",4);add(G2,"rin","bond",3);},then:[{n:"rin",f:"happy",l:"casual",t:"…この答えは、統計的にきわめて有意です"},{n:"alicia",f:"happy",l:"casual",t:"一つのジムにロッブリー出身が二人。次の相手は気の毒ですね。Rin, high five?"}]},
   {t:"「二人でミット打ちして、どっちが相手を読めるか見よう」",fx:G2=>{add(G2,"alicia","bond",5);add(G2,"rin","bond",2);},then:[{n:"nar",t:"三ラウンド後、全部引き分け。二人ともリングの床に座り込んで、息を切らして笑っていた"},{n:"alicia",f:"happy",l:"casual",t:"…思ったより強いですね、Rin。一回しか言いませんよ"}]}]}],
 70:G=>[{n:"nar",t:"夜十時のジムの屋上。アリシアが、弾くところを見たことのないアコースティックギターを抱えていた"},
  {n:"alicia",f:"flustered",l:"casual",t:"今まで歌った曲は、全部事務所が書いたもの… この曲は、自分で書きました。まだ途中です。誰かの前で歌うのも初めて。カメラも配信もなしで"},
  {n:"nar",t:"短い曲だった。声は小さい。サビは、画面を通さずに彼女を見てくれる人のことを歌っていた"},
  {n:"alicia",f:"flustered",l:"casual",t:"…終わりです。何も言わなくていいです。いえ、言ってほしいです。でも、優しくお願いします",choice:[
   {t:"「もう一回聴かせて」",fx:G2=>add(G2,"alicia","bond",5),then:[{n:"alicia",f:"happy",l:"casual",t:"…アンコール？お客さん一人のアンコールでも、歌いますよ。今度は、声、震えませんから"}]},
   {t:"「この曲は出さなくていい。ここにしまっておこう」",fx:G2=>add(G2,"alicia","bond",4),then:[{n:"alicia",f:"happy",l:"casual",t:"この屋上にしまっておく… Deal. 誰にも聴かせないって、初めて自分で決めた曲です"}]}]}]};
RG_LOVE2.alicia={
 2:G=>[{n:"nar",t:"アリシアの新しい投稿に、最初の一時間で百万以上のハートがついた。コーヒーカップが二つ。片方の取っ手を、誰かの手が持っている"},
  {n:"alicia",f:"flustered",l:"casual",t:"顔は載せてませんよ。手だけです …キャプションは \"I choose.\" だけ。あとは勝手に想像してもらいます"},
  {n:"nar",t:"メイベルはハートの絵文字を三十個。ミニーのコメントは「その手、見覚えがあるなあ」",choice:[
   {t:"「この手なら、毎回喜んで出演するよ」",fx:G2=>add(G2,"alicia","bond",5),then:[{n:"alicia",f:"happy",l:"casual",t:"…その言葉、覚えておいてくださいね。毎回請求しますから"}]},
   {t:"「そのコーヒー、消しちゃだめだよ」",fx:G2=>add(G2,"alicia","bond",4),then:[{n:"alicia",f:"pout",l:"casual",t:"消すわけないです。固定もしました。Obviously."}]}]}],
 8:G=>[{n:"nar",t:"バンコクでの Sportygal のコンサート。最後の曲の前に、アリシアが一人で話す時間をもらった"},
  {n:"alicia",f:"flustered",l:"casual",t:"この曲は、セットリストにありません… 私が書きました。チェンマイにいる、ある人に。今日は、舞台裏に立っています"},
  {n:"npc",who:"ミニー",t:"ここにいるよ！この人！"},{n:"npc",who:"メイベル",t:"ミニー！指さなくていい！"},
  {n:"alicia",f:"happy",l:"casual",t:"…指しません。顔も誰にも見えません。コンテンツでもありません。ただ、一万人と一緒に、あなたにも聴いてほしかったんです",choice:[
   {t:"曲が終わるまで、動かずに聴いている",fx:G2=>add(G2,"alicia","bond",5),then:[{n:"alicia",f:"happy",l:"casual",t:"ずっと動かずに聴いてましたね… 一万人いても、本当に一人のために歌いました"}]},
   {t:"ミニーに押しつけられたペンライトを振る",fx:G2=>add(G2,"alicia","bond",4),then:[{n:"alicia",f:"flustered",l:"casual",t:"私の色のペンライトまで …リズムに合わせて振るの、誰が教えたんですか。ミニーですね"}]}]}],
 16:G=>[{n:"nar",bg:"home_alicia",t:"アリシアのお母さんに、バンコクの部屋での夕食へ招かれた。スポンサーが払っている部屋だが、今日の料理は全部お母さんの手作りだ"},
  {n:"npc",who:"アリシアの母",img:"alicia_mom_soft",t:"十年間、画面越しに娘を見てきました。レンズを探さずに笑う顔、今日初めて見ました"},
  {n:"alicia",f:"flustered",l:"casual",t:"Mum! この人の前で、なんでそんなこと言うの",choice:[
   {t:"「ジムでは毎日、こうやって笑ってますよ」",fx:G2=>add(G2,"alicia","bond",5),then:[{n:"npc",who:"アリシアの母",img:"alicia_mom_soft",t:"じゃあ、これからもそのジムに娘を預けますね"},{n:"alicia",f:"sad",l:"casual",t:"…Mum が私を誰かに預けたことなんて、ないのに。事務所にも"}]},
   {t:"「自分で道を選ばせてくれて、ありがとうございます」",fx:G2=>add(G2,"alicia","bond",4),then:[{n:"npc",who:"アリシアの母",t:"私が選ばせたんじゃないの。あの子はずっと自分で選んできた。私は、見ていただけ"}]}]},
  {n:"alicia",f:"happy",l:"casual",t:"…今夜はコンテンツじゃありません。でも、全部覚えておきます。録画しなくても"}]};
/* ---- ชบา ---- */
RG_HANG2.chaba=[
 [{n:"nar",t:"休みの日。チャバーが郊外のダムで小さなヨットを借りた。午後の風が、ちょうどよく吹いている"},
  {n:"chaba",f:"happy",l:"casual",t:"…海じゃない。でも、風は本物。これ持って。言ったら引いて"},
  {n:"nar",t:"船が片側に傾く。チャバーは考えもせず、反対側に体を倒してバランスを取った",choice:[
   {t:"彼女の合図に合わせてロープを引く",b:5,then:[{n:"chaba",f:"happy",l:"casual",t:"…いい。手が落ち着いてる。風は、落ち着いた手が好き"}]},
   {t:"操縦を全部まかせて、座って見ている",b:4,then:[{n:"chaba",f:"flustered",l:"casual",t:"何見てる …船？それとも私"}]}]}],
 [{n:"nar",t:"ジムの台所が、いつもより熱い。チャバーとマリが、ゲーン・タイプラーのペーストを二つの臼でついている"},
  {n:"mali",f:"happy",l:"casual",t:"チャバーさん、マリよりずっと力強いです～ マネージャーさん、味見してくださいね。うちのほうの辛さですよ"},
  {n:"chaba",f:"happy",l:"casual",t:"…辛い。気をつけて",choice:[
   {t:"大きく一口食べる",b:4,then:[{n:"nar",t:"三秒後、声が出なくなった。水を渡すチャバーの口元が、少しだけ動いた"},{n:"mali",f:"happy",l:"casual",t:"チャバーさんが笑った！マリ、見ましたからね！"}]},
   {t:"少しだけ味見して、南部の言葉で「おいしい」と言う",b:5,then:[{n:"chaba",f:"flustered",l:"casual",t:"…南の言葉。誰に教わった"},{n:"mali",f:"happy",l:"casual",t:"マリです～"}]}]}]];
RG_AGAIN.chaba=[
 [{n:"nar",t:"チャバーが黙って座り、ジムじゅうのグローブに一組ずつオイルを塗っている"},{n:"chaba",f:"happy",l:"casual",t:"…これ、マネージャーの。ミットも、塗っとく"}],
 [{n:"nar",t:"いつもの野良猫が、チャバーの部屋の前で待っている。彼女は餌をあげて、隣に座った"},{n:"chaba",f:"happy",l:"casual",t:"…時間、覚えてる。マネージャーと同じ"}],
 [{n:"nar",t:"午後ずっと大雨。チャバーは寮のベランダで雨を見ていた。隣を一人分、空けて"},{n:"chaba",f:"happy",l:"casual",t:"…座って。こういう雨の日は、しゃべらなくていい"}]];
RG_HEART.chaba={
 40:G=>[{n:"nar",t:"チャバーが練習の途中で止まった。スマホを見つめたまま、一分ほど動かない"},
  {n:"nar",t:"プーケットからの動画。お兄さんが両手で松葉づえをつき、車いすから三歩、歩いた"},
  {n:"chaba",f:"sad",l:"casual",t:"…三歩。医者は、一生無理って言ったのに"},
  {n:"nar",t:"涙がこぼれている。でも、チャバーの顔はいつもどおり動かない",choice:[
   {t:"隣に立って、何も言わない",fx:G2=>add(G2,"chaba","bond",5),then:[{n:"chaba",f:"sad",l:"casual",t:"…ありがと。黙ってて"}]},
   {t:"「今すぐお兄さんに電話しなよ」",fx:G2=>add(G2,"chaba","bond",4),then:[{n:"npc",who:"チャバーの兄",img:"chaba_bro_stand",t:"チャバー！見たか、三歩だぞ！来月は、自分で歩いておまえの試合を見に行くからな！"},{n:"chaba",f:"happy",l:"casual",t:"…来て。勝つところ、見せる"}]}]}],
 55:G=>[{n:"nar",t:"チャバーが寮のベランダで、帆のロープを指で少しずつ確かめている。一本、また一本"},
  {n:"chaba",f:"sad",l:"casual",t:rgHSeen(G,"chaba",30)?"…ロープの話をしてから、毎晩、全部見てる。もう一本も、切れないように":"…船が転覆した日。あのロープ、もう古かった。夕方に気づいたけど、誰にも言わなかった。夜に切れて、お兄ちゃんが海に落ちた"},
  {n:"chaba",f:"sad",l:"casual",t:(rgHSeen(G,"chaba",30)?"マネージャーのほかは、誰も知らない ":"誰も知らない ")+"お母さんも、お兄ちゃんも …あの日から、海が怖い。でも、まだヨットに乗ってる。やめたら、負けたみたいだから",choice:[
   {t:"「毎年乗ってるのは、罪があるからじゃない。誰より勇気があるからだよ」",fx:G2=>add(G2,"chaba","bond",5),then:[{n:"chaba",f:"sad",l:"casual",t:"…長い。マネージャーは、いつも長い。でも今日のは、聞ける"}]},
   {t:"切れそうなロープの見分け方を教えてもらう",fx:G2=>add(G2,"chaba","bond",5),then:[{n:"nar",t:"チャバーがあなたの手を取り、ロープを少しずつたどらせた。毛羽立った場所を、一つ残らず指していく"},{n:"chaba",f:"happy",l:"casual",t:"…合ってる。全部。この手、海に出るとき、覚えとく"}]}]}],
 70:G=>[{n:"nar",t:"夜明け前、マネージャーの部屋の扉の下に封筒が差し込まれていた。大きくて、少し傾いた字"},
  {n:"nar",t:"「出さない手紙は何十通も書いた。これは、出す」 …中身は、たった三行"},
  {n:"nar",t:"「ここ、いい / マネージャー、いい / 長く、いたい」",choice:[
   {t:"三行で返事を書いて、扉の下に差し込む",fx:G2=>add(G2,"chaba","bond",5),then:[{n:"nar",t:"その日の昼前、チャバーが両耳を真っ赤にして通りかかった"},{n:"chaba",f:"flustered",l:"casual",t:"…読んだ。三行。同じ。公平"}]},
   {t:"扉をノックして、口で返事する",fx:G2=>add(G2,"chaba","bond",4),then:[{n:"chaba",f:"flustered",l:"casual",t:"…手紙は読むもの。しゃべるものじゃない。戻って書いて …いい。聞いた"}]}]}]};
RG_LOVE2.chaba={
 2:G=>[{n:"nar",t:"ジムの夕ご飯。チャバーがマネージャーの隣に来て座り、食卓の上で、あなたの手に自分の手を重ねた"},
  {n:"mali",f:"surprised",l:"casual",t:"チャバーさん！みんなの前でですか～！"},
  {n:"chaba",f:"happy",l:"casual",t:"…なに。隠してない",choice:[
   {t:"食べ終わるまで、ずっと手を握り返している",fx:G2=>add(G2,"chaba","bond",5),then:[{n:"chaba",f:"flustered",l:"casual",t:"…片手で食べるの、大変。でも、離さない"}]},
   {t:"もう片方の手で、塩たまごを取ってあげる",fx:G2=>add(G2,"chaba","bond",4),then:[{n:"chaba",f:"happy",l:"casual",t:"…チャイヤーの塩卵。知ってるんだ"},{n:"mali",f:"happy",l:"casual",t:"マリが教えました～"}]}]}],
 8:G=>[{n:"nar",t:"連休。チャバーに連れられてプーケットへ。お父さんと一緒に夜のイカ釣り船に乗る。緑の灯りが、海を丸く照らしている"},
  {n:"npc",who:"チャバーの父",t:"娘が誰かを船に乗せたのは初めてだ。あんたが一人目だよ"},
  {n:"chaba",f:"flustered",l:"casual",t:"…お父さん、しゃべりすぎ",choice:[
   {t:"一晩中、網を引くのを手伝う",fx:G2=>add(G2,"chaba","bond",5),then:[{n:"npc",who:"チャバーの父",t:"いい手してるな。来年も来い"},{n:"chaba",f:"happy",l:"casual",t:"…お父さんが誘った。誰も誘わないのに"}]},
   {t:"船尾でチャバーと並んで、ほかの船の灯りを見る",fx:G2=>add(G2,"chaba","bond",4),then:[{n:"chaba",f:"happy",l:"casual",t:"…小さい頃、あの灯りは流れ星だと思ってた。今も、思ってる"}]}]}],
 16:G=>[{n:"nar",bg:"home_chaba",t:"チャイヤーの船引き祭り。チャバーは、マネージャーとマリを連れて故郷へ帰った。お兄さんは午前中ずっと、行列について歩き通した"},
  {n:"npc",who:"チャバーの兄",t:"チャバー、最近よく笑うんだ …妹を笑顔にしてくれて、ありがとう"},
  {n:"chaba",f:"flustered",l:"casual",t:"…笑ってない。日差しが強いだけ",choice:[
   {t:"「最近、毎日日差しが強いね」",fx:G2=>add(G2,"chaba","bond",5),then:[{n:"chaba",f:"happy",l:"casual",t:"…うん、毎日。隣に、立ってる人がいるから"}]},
   {t:"お兄さんを誘って、行列の最後まで一緒に歩く",fx:G2=>add(G2,"chaba","bond",4),then:[{n:"npc",who:"チャバーの兄",img:"chaba_bro_stand",t:"最後まで来たぞ！来年は走るからな！"},{n:"chaba",f:"sad",l:"casual",t:"…見てる。船引き祭りは、毎年。欠かさない"}]}]}]};

/* v1.91.135 (Man): champions in the camp have birthdays like the heroines (Baibua 12 Nov · Tabtim 14 Apr · Alicia 15 Dec — v1.91.276 (Man): her own day, was 1 Jan with Ploy · Chaba 5 Oct) */
const RG_BDAY={
 baibua:{dm:[12,10],bg:"camp",y1:[{n:"nar",t:"バイブアの誕生日は、イーペンの夜と同じ日。ジムのみんなで、船着き場に山ほどの灯籠を用意した"},{n:"baibua",f:"flustered",l:"casual",t:"毎年、父と母と三人で灯籠を上げてたんです… 今年はジムのみんなと。今までで、いちばん明るいです"}],
  y2:[{n:"nar",t:"またイーペンの季節。カティが、灯籠全部にこっそりバイブアの名前を書いていた"},{n:"baibua",f:"happy",l:"casual",t:"私の名前が、空いっぱいに飛んでいきます… 恥ずかしくて倒れそう"}],
  gift:"…私にですか。あのティーンチョックの布の隣に、大事に置いておきます",party:"シリチャイジムが、二十の灯籠を一斉に上げた。バイブアは船着き場の真ん中で、最後の一つが見えなくなるまで笑っていた",wish:"ありがとうございます… マネージャーさんにおめでとうって言ってもらえただけで、十分です"},
 tabtim:{dm:[14,3],bg:"camp",y1:[{n:"nar",t:"タプティムの誕生日はソンクラーンで、カティの誕生日の次の日。だからジムは二日続けてずぶぬれだ"},{n:"tabtim",f:"happy",l:"casual",t:"あたしの誕生日は、カティのより楽しくしなきゃ！モーラムかけて！踊らない人には水かけるよ！"}],
  y2:[{n:"nar",t:"またソンクラーンの季節。タプティムのきょうだいたちが、長距離バスでお姉ちゃんの誕生日を驚かせに来た"},{n:"tabtim",f:"sad",l:"casual",t:"みんな来たの… 誰が来ていいって言ったの！うう、泣いてないから。ソンクラーンの水が目に入っただけ"}],
  gift:"ほんとにあたしの！？すっごくうれしい！毎日使うからね！",party:"モーラムは夜中の二時まで鳴り響いた。タプティムは踊りながら、ジムのみんなを一人ずつ引っぱり出した",wish:"これで十分だよ… マネージャーさんがあたしの誕生日を覚えててくれて、うれしい"},
 alicia:{dm:[15,11],bg:"camp",y1:[{n:"nar",t:"12月15日、アリシアの誕生日。ロッブリーのひまわり畑が満開の頃だ。朝から、ファンの荷物が三箱届いた。どの箱にも、ひまわりが入っている"},{n:"alicia",f:"flustered",l:"casual",t:"今年は誕生日配信はしません …ジムのみんなとお祝いしたいんです。それだけです。そんな顔しないでください"},{n:"npc",who:"ミント",img:"mint_flustered",t:"わ、私がジムの前でカメラを止めてます！今日は誰にも撮らせません"}],
  y2:[{n:"nar",t:"またアリシアの誕生日。彼女の希望で、ジムのみんなは夜明け前からロッブリーのひまわり畑を見に行った。カメラは一台もなし"},{n:"alicia",f:"happy",l:"casual",t:"毎年、ファンのためにひまわりと写真を撮ってきました。今年は、みなさんとただ眺めたいんです"}],
  gift:"…You remembered. 十五日。誰にも言われなくても、覚えててくれたんですね",party:"練習場がひまわりでいっぱいになった。メイベルとミニーがビデオ通話で、誕生日の歌をハモってくれた",wish:"ありがとう …もう、これ以上何もいりません"},
 chaba:{dm:[5,9],bg:"camp",y1:[{n:"nar",t:"10月5日の朝。チャバーはいつもどおり練習していた。今日が何の日か、誰にも言わない"},{n:"mali",f:"happy",l:"casual",t:"（小声で）今日、チャバーさんの誕生日ですよ～ マリ、小さい頃から覚えてます。お祝いしたことないんです"}],
  y2:[{n:"nar",t:"またチャバーの誕生日。今年は、お兄さんがプーケットから荷物を送ってきた。中には、新しい貝殻の風鈴"},{n:"chaba",f:"happy",l:"casual",t:"…お兄ちゃんが作った。三か月かけて。部屋の前に、かける"}],
  gift:"…私の。ありがと。何て言えばいいか、分からない",party:"みんなで誕生日の歌を歌った。チャバーは歌が終わるまで黙って立っていて、一言だけ「…おいしい」と言った。まだケーキを食べていないのに",wish:"…うん。ありがと"}};
if(typeof BDAY_DM!=="undefined"&&typeof EVENTS!=="undefined")for(const id of Object.keys(RG_BDAY)){const B=RG_BDAY[id];BDAY_DM[id]=B.dm;
  if(EVENTS.some(e=>e.id==="bday_"+id))continue;
  EVENTS.push({id:"bday_"+id,annual:true,pri:1,look:"casual",bg:B.bg,when:G=>{const w=bdayWeek(id);return w>0&&G.week>=w&&G.week<=w+1&&!!(G.region&&G.region.joined&&G.region.joined[id])&&inCamp(G,id);},steps:[
    {inject:G=>{const last=G.bday&&G.bday[id],noP=B.alt&&!inCamp(G,"ploy"),Y=last&&last.y<(G.season||1)?(noP?B.alt.y2:B.y2):B.y1.filter(x=>!noP||x.n!=="ploy"),PT=noP?B.alt.party:B.party;return Y.concat([{n:"nar",t:"何をしてあげようか？",choice:[
      {t:"心をこめて選んだプレゼント（฿800）",fx:G2=>{G2.cash-=800;add(G2,id,"bond",8);(G2.bday=G2.bday||{})[id]={y:G2.season||1,c:0};},then:[{n:id,f:"flustered",l:"casual",t:B.gift}]},
      {t:"ジム全員でパーティーを開く（฿2,000・全員の士気 +6）",fx:G2=>{G2.cash-=2000;add(G2,id,"bond",5);R_ALL(G2,f=>{f.morale=Math.min(100,f.morale+6);});(G2.bday=G2.bday||{})[id]={y:G2.season||1,c:1};},then:[{n:"nar",t:PT}]},
      {t:"心からお祝いする",fx:G2=>{add(G2,id,"bond",3);(G2.bday=G2.bday||{})[id]={y:G2.season||1,c:2};},then:[{n:id,f:"happy",l:"casual",t:B.wish}]}]}]);}}]});}
/* v1.91.135: the week after she and the manager get together, her partner in the camp says something (only when there is no one else) */
const RG_PAIRSAY={
 baibua:[{n:"kati",f:"happy",l:"casual",t:"バイブアとマネージャーさん… 私もうれしいです！マネージャーさんがチェンマイまでバイブアを迎えに行った日から、分かってました"},{n:"baibua",f:"flustered",l:"casual",t:"カティ… ありがとう。朝のランニングのときは、マネージャーさんをカティに返すからね"}],
 tabtim:[{n:"ploy",f:"happy",l:"casual",t:"タプティム、先週から声が二倍になったよ。ジムのみんな、もう知ってる …二人とも、仲よくね"},{n:"tabtim",f:"happy",l:"casual",t:"プロイがお祝いしてくれた！コラート同士、分かり合わないとね！"}],
 alicia:[{n:"rin",f:"happy",l:"casual",t:"私がこの件の予想を外す確率はゼロです。アユタヤの船遊びのときから分かっていました …おめでとうございます"},{n:"alicia",f:"flustered",l:"casual",t:"…Rin、また当てた。Annoying. ありがとう"}],
 chaba:[{n:"mali",f:"happy",l:"casual",t:"チャバーさんに恋人ができました～！マリ、お母さんに電話しますね。お母さん、きっと誰より喜びます"},{n:"chaba",f:"flustered",l:"casual",t:"…お母さんに言わないで。チャイヤーじゅうに広まる …やっぱり、いい"}]};

/* v1.91.138 (Man): each time-together scene shows where it happens (the market, the river, the kitchen, her room…) instead of always the gym */
{const RG_SCENE_BG={"baibua.hang.0": "market_morning", "baibua.hang.1": "night", "baibua.hang.2": "camp", "baibua.love": "night_north", "baibua.h2.0": "river", "baibua.h2.1": "kitchen", "baibua.ag.0": "doisuthep", "baibua.ag.1": "camp", "baibua.ag.2": "camp_day", "baibua.heart.55": "camp", "baibua.heart.70": "dorm_room", "baibua.love2.2": "night", "baibua.love2.8": "loy_night", "tabtim.hang.0": "somtam_stall", "tabtim.hang.1": "camp_day", "tabtim.love": "mekong", "tabtim.h2.0": "camp_day", "tabtim.h2.1": "live_corner", "alicia.hang.0": "live_corner", "tabtim.ag.2": "dorm_room", "tabtim.heart.55": "night", "tabtim.heart.70": "camp_day", "alicia.hang.1": "dorm_room", "alicia.love": "boat", "alicia.h2.0": "camp_day", "alicia.h2.1": "kitchen", "alicia.ag.0": "dorm_room", "alicia.heart.55": "gymdusk", "alicia.heart.70": "rooftop", "alicia.love2.2": "cafe", "alicia.love2.8": "closing_ceremony", "chaba.hang.0": "camp_day", "chaba.hang.1": "camp_day", "chaba.love": "andaman", "chaba.h2.0": "river", "chaba.h2.1": "kitchen", "chaba.ag.1": "camp_day", "chaba.ag.2": "camp_rain", "chaba.heart.55": "camp_day", "chaba.heart.70": "dorm_room", "chaba.love2.2": "night", "chaba.love2.8": "andaman"};
 const tag=(sc,bg)=>{if(!bg||!sc)return sc;if(typeof sc==="function"){const f=sc;return G=>{const a=f(G);if(a&&a[0]&&!a[0].bg)a[0]={...a[0],bg};return a;};}if(sc[0]&&!sc[0].bg)sc[0]={...sc[0],bg};return sc;};
 for(const c of ["baibua","tabtim","alicia","chaba"]){const J=RG_JOIN[c];if(!J)continue;
  (J.hang||[]).forEach((sc,i)=>J.hang[i]=tag(sc,RG_SCENE_BG[c+".hang."+i]));J.love=tag(J.love,RG_SCENE_BG[c+".love"]);
  (RG_HANG2[c]||[]).forEach((sc,i)=>RG_HANG2[c][i]=tag(sc,RG_SCENE_BG[c+".h2."+i]));(RG_AGAIN[c]||[]).forEach((sc,i)=>RG_AGAIN[c][i]=tag(sc,RG_SCENE_BG[c+".ag."+i]));
  for(const k of RG_HEART_AT)if(RG_HEART[c]&&RG_HEART[c][k])RG_HEART[c][k]=tag(RG_HEART[c][k],RG_SCENE_BG[c+".heart."+k]);
  for(const k of RG_LOVE_AT)if(RG_LOVE2[c]&&RG_LOVE2[c][k])RG_LOVE2[c][k]=tag(RG_LOVE2[c][k],RG_SCENE_BG[c+".love2."+k]);}}

/* v1.91.140 (Man): Alicia's manager Mr. Krit is caught — he sold her backstage schedule to the sasaeng crowd for a viral clip the Naka sponsor paid for.
   Mint, Sportygal's shy group manager, finds the proof and brings it to Sirichai; Alicia fires him and asks Mint to manage her. */
const rgKritOut=G=>!!(G.region&&G.region.kritOut);
function rgKritDue(G){const R=G.region,S=R&&R.side&&R.side.central;if(!S||!S.won||R.kritOut||R.trip)return false;return gameWeek(G)-(S.triedAbs||0)>=2;}
function rgKritSteps(G){return [
 {n:"nar",bg:"camp_day",show:[{id:"npc:mint_flustered"}],t:"火曜の午後。ミント色の髪で紺のスーツを着た女の人が、ジムの柵につかまって長いこと立っていた。分厚いファイルを、紙がしわになるほど抱きしめている"},
 {n:"npc",who:"ミント",img:"mint_flustered",t:"す、すみません！シリチャイジムですか。私はミント、Sportygal のマネージャーです …アリシアのマネージャーじゃないです。グループだけの担当で"},
 {n:"npc",who:"ミント",img:"mint_flustered",t:"アリシアに一人では言えないことがあるんです。彼女は、このジムのマネージャーさんを信頼してます …だから、来ました"},
 {n:"nar",t:"ファイルから紙が落ちて、広場じゅうに舞った。カティが走って拾い集める。ミントは三回も頭を下げた"},
 {n:"npc",who:"ミント",t:"これは、クリットさんとサセンのリーダーのチャットです。スケジュール、楽屋の番号、警備の交代時間まで送ってます… あの人たちが舞台裏に押し入った、あの夜です"},
 {n:"npc",who:"ミント",t:"それからこれ、ナーガ・エナジードリンクの広報からの振込の控えです。メモに『舞台裏バズ動画代』って …あの人は、私の友だちを売ったんです"},
 {n:"coach",t:"あの夜、アップしろと言っていた動画… 最初から仕組んでおったのか"},
 {n:"nar",t:"アリシアに電話した。十分後、タクシーでジムに着いた。帽子を深くかぶり、マスクもまだ外していない"},
 {n:"alicia",f:"angry",l:"casual",t:"…自分で見ます"},
 {n:"nar",t:"アリシアは全部のページを読んだ。何も言わない。紙を持つ手は、少しも震えていなかった"},
 {n:"nar",t:"銀色のセダンがジムの前に停まった。クリット氏が、スマホを耳に当てて降りてくる。いつもの満面の笑みで"},
 {n:"npc",who:"クリット氏 個人マネージャー",img:"krit",t:"アリシア！ずいぶん探しましたよ。ナーガから新しい仕事です。ギャラは二倍。このジムの練習を一時間ほど配信するだけで—"},
 {n:"nar",show:[{id:"npc:krit"},{id:"npc:mint"}],t:"彼の目が、ミントの持つファイルで止まった"},
 {n:"npc",who:"クリット氏 個人マネージャー",img:"krit_panic",t:"待て… ミント、私の端末の中身をどうやって持ち出した。それは会社の情報だぞ！"},
 {n:"npc",who:"ミント",img:"mint_flustered",t:"あ、あなたが間違えて、グループの業務チャットに送ったんです！私は、ただ… 消さなかっただけです"},
 {n:"npc",who:"クリット氏 個人マネージャー",img:"krit_panic",t:"アリシア、先に聞いてくれ！あの動画でフォロワーが三十万増えたんだ。君のためにやったんだよ—"},
 {n:"alicia",f:"angry",l:"casual",t:"あの夜、このジムの人が、私のために扉を守って血を流しました。あなたが数えるのはフォロワー。私が数えるのはケガした人です"},
 {n:"nar",t:"ジムのみんながマネージャーを見た",choice:[
  {t:"「このジムは、身内を売る人を歓迎しない」",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"npc",who:"クリット氏 個人マネージャー",img:"krit_panic",t:"…田舎のムエタイジムが、私に指図するな！"},{n:"coach",t:"その田舎のジムの子が、おまえの歌手の代わりにケガをしたんじゃ。来た道を帰れ"}]},
  {t:"「アリシア、自分で決めて」",fx:G2=>rgMeet(G2,"alicia",4),then:[{n:"alicia",f:"happy",l:"casual",t:"…選ばせてくれて、ありがとう。そんな人、今までいませんでした"}]},
  {t:"アリシアに電話を渡し、彼の前で事務所にかけてもらう",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"nar",t:"アリシアはスピーカーにして、事務所の役員の番号を押した。そして電話を、クリット氏の目の前の机に置いた"}]}]},
 {n:"alicia",f:"angry",l:"casual",t:"Mr. Krit, you're fired. 事務所には伝えました。個人マネージャー契約は今日で終わり。ナーガのお金の話は弁護士にどうぞ"},
 {n:"npc",who:"クリット氏 個人マネージャー",img:"krit_panic",t:"どこまでやれるかな。私がいなければ、君なんて顔がいいだけの、ムエタイをやる小娘—"},
 {n:"alicia",f:"happy",l:"casual",t:"ええ、ムエタイをやってます。Goodbye."},
 {n:"nar",show:[{id:"alicia",l:"casual"},{id:"npc:mint"}],t:"銀色のセダンはバックで出ていくとき、ジャスミンの鉢をこすった。マリは、笑わないように口をぎゅっと結んだ"},
 {n:"alicia",f:"flustered",l:"casual",t:"ミント… ずっと私たちを守ってくれてたこと、気づかなくてごめんなさい"},
 {n:"alicia",f:"happy",l:"casual",t:"私のマネージャーになってくれませんか。仕事をたくさん取らなくていいです。私を売らないでくれたら、それだけで"},
 {n:"npc",who:"ミント",img:"mint",t:"わ、私がですか！？毎週、スケジュール表にコーヒーをこぼしてるんですよ…"},
 {n:"npc",who:"ミント",img:"mint",t:"…でも、あなたの楽屋の扉は、もう誰にも開けさせません。約束します"},
 {n:"nar",t:"その夜、メイベルとミニーがグループにビデオ通話をかけてきて、花火のスタンプを三十個送ってきた"},
 {n:"npc",who:"ミニー",img:"minnie_smirk",t:"ほらね、あの眼鏡は怪しいって言ったでしょ。それでミントは… 昇進したらしゃぶしゃぶおごりだよ"},
 {n:"npc",who:"メイベル",img:"mabelle_excited",t:"シリチャイジムのマネージャーさんも来てね！Sportygal のお祝いは、全員そろわないと！"},
 {fx:G2=>{G2.region.kritOut=gameWeek(G2);rgMeet(G2,"alicia",2);}}];}

const RG_PROF={
 baibua:{height:"165 cm",blood:"A",bday:"11月12日（イーペン）",home:"チェンマイ · 父の小さなジムの裏にある木の家",heritage:"ターサオ流（カティと同じ流派）",
  personality:"恥ずかしがりで控えめ。声が小さく、ヒジを返す前に毎回謝る。でもリングでは一度も下がらない",likes:["市場の裏にある隠れ家カオソーイ","夜明け前の霧","ティーンチョックの刺しゅう"],
  dislikes:["話すときにじっと見られること","カメラ","辛くない料理"],hobby:"大切な人にティーンチョックを刺す。ゆっくり刺すのは、終わりを先に延ばしたいから",
  story:"父が膝を痛めてから、練習も皿洗いも帳簿も一人でこなし、小さなジムを背負ってきた。みんなで支え合うシリチャイジムを見るまでは",secret:"最初の契約の手紙に、書いて消した一文がある。紙が薄くなるまで消した"},
 tabtim:{height:"168 cm",blood:"B",bday:"4月14日",home:"コラート · 田んぼの真ん中にある父の「ピマーイ重拳ジム」",heritage:"コラート流（プロイと同じ流派）",
  personality:"何でもはっきり言う。声が大きく、よく笑い、もっとよく泣く。リングの外ではお調子者、リングの上では一歩ずつ計算する",likes:["唐辛子十本のソムタム","モーラムシン","焼き鳥と熱々のもち米"],
  dislikes:["長い沈黙","一人でご飯を食べること","田舎の子をばかにする人"],hobby:"誰も見ていないとき、広場の真ん中で一人で踊る（みんな見ている）",
  story:"弟を法学部で卒業させるために戦う。父は元コラートの重拳王者で、娘の試合を見に来たことがなかった。シリチャイジムがピマーイでトロフィーに挑んだ、あの日までは",secret:"本当に言う前に、三週間、鏡の前で「好き」と言う練習をした"},
 alicia:{height:"170 cm",blood:"AB",bday:"12月15日（ロッブリーのひまわりが咲く頃）",home:"バンコク · スポンサーが借りている部屋（もう引っ越した）",heritage:"ロッブリー流（リンと同じ流派）",
  personality:"世間知らずだけど誠実。素直じゃないのはカメラの前だけ。人に見せるよりずっと努力している。照れると英語が混ざる",likes:["タイの宮廷菓子","夜の船遊び","五分で読める契約書"],
  dislikes:["『顔だけで売れた』という言葉","「ずっと」と書いてある契約書","笑えと命令されること"],hobby:"夜中の二時に自分の練習動画を編集する。でも一度も投稿していない",
  story:"最初の試合から顔で有名になった。だから、顔ではなくパンチを覚えてもらうため、誰より練習している",secret:"十五歳のとき自分で買った初めてのバンテージを、今も鞄に入れている。もう半分ちぎれているのに"},
 chaba:{height:"160 cm",blood:"O",bday:"10月5日",home:"チャイヤー生まれ、マリの家の隣 · プーケット育ち",heritage:"チャイヤー流（マリと同じ流派）",
  personality:"物静かで口数が少なく、心が読めない。真顔で冗談を言う。かわいいものに弱い。甘えるときは不意打ち",likes:["カオヤム","野良猫","夜の海"],
  dislikes:["話の長い人","お兄ちゃんを撮るカメラ","疲れたかと聞かれること"],hobby:"壊れていないものを直す",
  story:"船の転覆で兄が車いすになった。チャバーはその夜から兄の代わりに戦い、マリに別れも言わずにチャイヤーからプーケットへ移った",secret:"出さなかったマリへの手紙が11通。今も全部の行を覚えている"}};
const RG_GPREF={baibua:{love:["malai","tea","n_umbrella"],like:["sketch","wrap","khanom","photo"],dislike:["coffee"]},
 tabtim:{love:["sausage","i_pillow","photo"],like:["khanom","stickers","shorts","doll"],dislike:["book"]},
 alicia:{love:["bracelet","c_khon","spa"],like:["tea","sketch","photo","coffee"],dislike:["sausage"]},
 chaba:{love:["doll","s_talung","s_pearl"],like:["khanom","wrap","photo"],dislike:["stickers"]}};
const RG_GLINES={baibua:{love:"…本当に私のですか。大切にしますね",like:"ありがとうございます。すごくかわいい",ok:"ありがとうございます",dislike:"…試してみますね"},
 tabtim:{love:"わあ！これ、欲しかったやつ！大好き！",like:"ありがと！毎日使うね",ok:"ありがとね",dislike:"…これ、読んでたら眠くなった。でも、ありがとね"},
 alicia:{love:"…どうして好きって分かったんですか。喜んでませんよ。ただ… thank you",like:"センス、悪くないです。合格",ok:"ありがとう",dislike:"脂っこいものは、あまり食べないんです …でも、ありがとう"},
 chaba:{love:"……（ぎゅっと抱きしめて、顔をそむけた）",like:"…好き",ok:"ありがとう",dislike:"…そこ、置いといて"}};
for(const cid of Object.keys(RG_PROF)){RG_PROF[cid].age=({baibua:22,tabtim:26,alicia:23,chaba:27})[cid]||18+stableHash(cid+"age")%13; /* v1.91.269 (Man): fixed to match how they talk — Kati 21, Ploy 26, Rin 24, Mali 20; Chaba was 13 when she left Chaiya and Mali was 6 */if(typeof PROFILES!=="undefined"&&!PROFILES[cid])PROFILES[cid]=RG_PROF[cid];if(typeof GIFT_PREF!=="undefined"&&!GIFT_PREF[cid])GIFT_PREF[cid]=RG_GPREF[cid];
  if(typeof GIFT_LINES!=="undefined"&&!GIFT_LINES[cid])GIFT_LINES[cid]=RG_GLINES[cid];if(typeof SOUV_LOVE!=="undefined"&&!SOUV_LOVE[cid])SOUV_LOVE[cid]=RG_GPREF[cid].love.filter(g=>GIFTS[g]&&GIFTS[g].souv);}
/* the girl closest to you who notices a champion lover while you are with her */
const RG_TWO={kati:"マネージャーさん… 話は聞きました。聞かないでおきます。でも、知らないわけじゃないですからね",mali:"昨日の夜、誰と誰が手をつないで歩いてたか、マリ、見ましたよ… マリは泣きません。泣きませんから",
 baibua:"…見ました。聞かないでおきます。でも、心は、知らないふりができません",tabtim:"マネージャーさん… あたし、ばかじゃないよ。見えてる。言わないだけ",alicia:"I'm not blind. …どれくらい怒るか、まだ決めてないだけです",chaba:"…見た",
 rin:"最近、あなたがいない時間が予定表と合いません。記録してあります。説明はいりません。私が知っていると、知っておいてほしいだけです",ploy:"…言わなくていい。もう見えてるから",fah:"ちょっと！ファーの目が節穴だと思ってるの！ …答えなくていい。ファー、練習してくる"};
Object.assign(REGION,{
  /* v1.91.30 (Man): champions you know show in the Characters tab — before she moves in, her hearts follow your closeness with her */
  bondSync(G){const R=G.region;if(!R)return;for(const cid of Object.values(RG_CID0)){const f=G.F[cid];if(f&&!Number.isFinite(f.age)){delete f.ageAnchorWeek;delete f.age;if(typeof syncFighterAges==="function")syncFighterAges(G);}}for(const r of RG_ORDER){const cid=RG_CID0[r],f=G.F[cid];if(!f||(R.joined&&R.joined[cid]))continue;f.bond=rgBondOf((R.meet||{})[cid]);f.bondX=0;}},
  peopleIds(G){const R=G.region;if(!R)return [];return RG_ORDER.map(r=>RG_CID0[r]).filter(cid=>{const f=G.F[cid];return f&&((R.joined&&R.joined[cid]&&f.camp==="player")||f.met||((R.meet||{})[cid]>0));});},
  campOf(cid){const r=RG_ORDER.find(x=>RG_CID0[x]===cid);return r?{north:"北部王者",isan:"イサーン王者",central:"中部王者",south:"南部王者"}[r]:"";},
  /* her move from her champion days, shown in the skill tab like a signature */
  perkCard(f){const r=f&&RG_ORDER.find(x=>RG_CID0[x]===f.id),R=G.region;if(!r||!R||!R.joined||!R.joined[f.id])return "";const mech=typeof CH_TRAIT_IDS!=="undefined"&&CH_TRAIT_IDS.includes(f.id);if(!mech&&typeof TRAITS!=="undefined"&&TRAITS[f.id])return ""; /* v1.91.45: shown in the hidden-power box now · v1.91.458: champions with their own hidden powers keep the perk as a fixed signature move */const P=RG_CH0[r].perk;
    return `<div class="sigcard on rg-perk"><b>✦ 得意技：${esc(P.name)}</b><p class="meta">${esc(P.desc)} · 身につけたのは${esc(RG0[r].name)}王者の頃 · 毎試合効果あり、スキル枠は不要</p>${!mech&&typeof traitLvRow==="function"&&G.F[f.id]&&G.F[f.id].camp==="player"?traitLvRow(f,true):""}</div>`;},
  joinRooms(G){const R=G.region,J=R.joined||{};return CANON_IDS.filter(id=>G.F[id]&&G.F[id].camp==="player").length+Object.keys(J).filter(c=>G.F[c]&&G.F[c].camp==="player").length;},
  /* the champion's skill tree is her lineage's — the partner girl's tree (Tha Sao / Korat / Lopburi / Chaiya) */
  /* v1.91.45: each champion's second hidden power (the first is the signature perk she brought as a champion) */
  /* v1.91.45 (Man): every champion has her tree from the start — as a rival she fights with skills learned along her own line, and the same tree comes with her when she joins */
  treeInit(){for(const r of RG_ORDER){const cid=RG_CID0[r],pr=RG_CH0[r].pair;if(typeof SK_ROOTS!=="undefined"&&RG_SKR[cid]&&!SK_ROOTS[cid])SK_ROOTS[cid]=RG_SKR[cid];if(typeof REQ_ALIAS!=="undefined")REQ_ALIAS[cid]=pr;
      {const P=RG_CH0[r].perk,T2=RG_TRAIT2[cid];if(typeof TRAITS!=="undefined"&&P&&T2&&!TRAITS[cid])TRAITS[cid]=[{id:"rgp_"+cid,name:P.name,desc:P.desc,fx:P.fx},{id:"rg2_"+cid,...T2}];}
      if((!SKILLS[cid]||SKILLS[cid]===SKILLS[pr])&&SKILLS[pr]){const C=RG_CAP[cid]||{};SKILLS[cid]=SKILLS[pr].map(s=>{const c=C[s.id];if(!c){const N=(RG_SKN[cid]||{})[s.id];return N?{...s,name:N[0],desc:N[1]}:s;}const [id,name,desc,ad]=c;return {...s,id,name,desc,fx:r=>rgFxAdd(s.fx(r),ad(r))};});}}},
  /* fresh build along her home line: 3 points a level, home line first, then build lines, then the rest */
  autoLearn(G,cid){const f=G.F[cid];if(!f)return;f.skills={};f.equip=[];f.sp=3*Math.max(0,(f.lvl||1)-1);const L=RG_HOME_LINE[cid],ord=[...skillList(cid)].sort((x,y)=>((x.line===L?0:x.school==="build"?1:2)-(y.line===L?0:y.school==="build"?1:2)));
    let go=true;for(let i=0;go&&f.sp>0&&i<400;i++){go=false;for(const sk of ord){if(f.sp>0&&learnSkill(G,cid,sk.id)){go=true;break;}}}},
  joinSkills(G){this.treeInit();const J=(G.region&&G.region.joined)||{};for(const r of RG_ORDER){const cid=RG_CID0[r],pr=RG_CH0[r].pair;if(!J[cid])continue;
      {const g=G.F&&G.F[cid];if(g&&g.trLv==null){g.trLv=3;g.trBase=3;}} /* v1.91.45 (Man): same standard as the main five — two hidden powers to switch, 10 levels at 5 points; a champion arrives at Lv.3 (her full champion strength) */
    /* v1.91.43 (Man): same roots as her lineage partner, but the Lv.42 legend tips are her own — new name, her story, plus a small signature bonus */
    {const f=G.F&&G.F[cid],C=RG_CAP[cid]||{};if(f)for(const o in C){const n=C[o][0];if(f.skills&&f.skills[o]){f.skills[n]=(f.skills[n]||0)+f.skills[o];delete f.skills[o];}if(Array.isArray(f.equip))f.equip=f.equip.map(x=>x===o?n:x);}}
    /* v1.91.38: in the camp she fights like a main-cast fighter on her lineage's lines — her own home line, the line's style, the same per-line balance as her partner */
    if(typeof HOME_STYLE!=="undefined"&&!HOME_STYLE[cid]){const L=RG_HOME_LINE[cid],sch=(SKILLS[pr]||[]).find(s=>s.school&&s.school!=="build");HOME_LINE[cid]=L;HOME_STYLE[cid]=((LINE_STYLE[sch&&sch.school]||[])[L])||HOME_STYLE[pr];if(LINE_K[pr]&&!LINE_K[cid])LINE_K[cid]=LINE_K[pr];}}},
  joinWeekly(G){const R=G.region,F=R.final,now=gameWeek(G);/* v1.91.469 (Man): a champion asks to join once her own regional story (epic + big clash) is done — no longer after the Naka final */const finOk=!!(F&&F.won&&now>=(F.wonAbs||0)+3),epOk=r=>{const S=R.ep&&R.ep[r];return !!(S&&S.fin&&S.inv&&R.champ&&R.champ[r]&&R.champ[r].state==="won");} /* her cup must be won first — she can't sign before we beat her */;if(!RG_ORDER.some(epOk))return; /* v1.91.481 (Man): the Naka final no longer sends contracts on its own — a champion asks once her own story is done */R.joined=R.joined||{};R.offers=R.offers||[];R.joinQ=R.joinQ||[];R.offers=R.offers.filter(c=>!R.joined[c]);R.joinQ=R.joinQ.filter(c=>!R.joined[c]&&!(R.joinPend&&R.joinPend.cid===c));
    const m=R.meet||{};for(const r of RG_ORDER){const cid=RG_CID0[r];if(!epOk(r))continue;if(rgEd(G)>=2&&!(R.nc&&R.nc[r])&&!(R.champ[r]&&R.champ[r].state==="won"))continue;if(!R.joined[cid]&&!(R.joinPend&&R.joinPend.cid===cid)&&!R.offers.includes(cid)&&!R.joinQ.includes(cid)&&!(R.joinGone||{})[cid]&&(m[cid]||0)>=RG_JOIN_MIN&&(cid!=="alicia"||alSt(G)>=3))R.joinQ.push(cid);}
    R.joinQ.sort((a,b)=>(m[b]||0)-(m[a]||0));
    if(R.joinQ.length&&now>=(R.joinNext||0)){const cid=R.joinQ.shift(),r=RG_ORDER.find(x=>RG_CID0[x]===cid);R.offers.push(cid);R.joinNext=now+RG_JOIN_GAP;
      rgSay(G,r,`入門願い：${RG[r].champ}`,RG_JOIN[cid].letter+`

（契約：契約金 ${fmt(RG_JOIN_FEE)} · 給料 ${fmt(RG_JOIN_WAGE)}/週 · 特性：${RG_TRAIT[cid].name} · 移籍後は育て直し：レベル −5、能力が少し下がる · 契約は「ジム › 先生と選手」で確認）`);}},
  joinOk(G,cid){const R=G.region;if(!R.offers||!R.offers.includes(cid)||(R.joined&&R.joined[cid]))return "この契約はない";if(R.joinPend)return "先に返事をした選手の引っ越しを待とう";{const r=RG_ORDER.find(x=>RG_CID0[x]===cid);if(rgEd(G)>=2&&!(R.nc&&R.nc[r])&&R.champ[r]&&R.champ[r].state!=="won")return "今は地方王座の防衛中 · 先に今回のトロフィーを取ろう";}
    if(this.joinRooms(G)>=dormRooms(G))return `部屋が満室（${dormRooms(G)} 部屋） · 先に寮をアップグレードしよう`;if(G.cash<RG_JOIN_FEE)return `資金が足りない · 契約金 ${fmt(RG_JOIN_FEE)}`;return "";},
  joinAccept(G,cid){const why=this.joinOk(G,cid);if(why){toast(why);return;}const R=G.region;G.cash-=RG_JOIN_FEE;R.offers=R.offers.filter(x=>x!==cid);R.joinPend={cid,abs:gameWeek(G)+1};
    G.log=G.log||[];G.log.push(`契約：${G.F[cid]?G.F[cid].name:cid} · 契約金 ${fmt(RG_JOIN_FEE)} · 引っ越しは来週`);toast(`契約した · ${G.F[cid]?G.F[cid].name:""}は来週引っ越してくる`);},
  joinApply(G,cid){if(G.region.joined&&G.region.joined[cid])return; /* v1.91.35: never twice */const R=G.region,r=RG_ORDER.find(x=>RG_CID0[x]===cid),f=G.F[cid]||this.champFighter(G,r),pair=G.F[RG_CH[r].pair],now=gameWeek(G);
    f.camp="player";f.canon=true;f.met=true;f.div=(pair&&(pair.div==="A"||pair.div==="B"))?pair.div:"A";
    f.lvl=Math.max(10,(f.rgSkLv||f.lvl||14)-RG_JOIN_LVDROP);for(const k in f.a)f.a[k]=Math.round(Math.min(20,f.a[k])*RG_JOIN_STAT*10)/10;f.vet=0; /* v1.91.45 (Man): she has to be rebuilt — level −5, stats ×0.9, ring craft stays behind */
    f.spv=2;f.xp=0;f.wage=RG_JOIN_WAGE;f.fee=0;f.potential=20;f.fatigue=0;f.injury=0;f.morale=80;f.trust=Math.max(f.trust||0,50);
    f.bond=Math.max(f.bond||0,Math.max(30,rgBondOf(R.meet[cid])));f.joinAbs=now;f.lastTouch=absWeek(G);delete f.rgKey;delete f.rgT;delete f.rgSty;
    G.rank=G.rank||{A:{},B:{}};G.rank[f.div]=G.rank[f.div]||{};if(!G.rank[f.div][f.id])G.rank[f.div][f.id]={pts:0,w:0,l:0,d:0};
    (R.joined=R.joined||{})[cid]=now;this.joinSkills(G);
    /* v1.91.39 (Man): she arrives with her skills already learned along her own line, like a fighter who has been building for years — the player can look and reset */
    this.autoLearn(G,cid);delete f.rgSkLv;if(typeof syncFighterAges==="function")syncFighterAges(G);
    G.log=G.log||[];G.log.push(`${f.name}がシリチャイジムに入門 · Lv.${f.lvl} · スキルポイント ${f.sp}`);},
  joinSteps(G,cid){const r=RG_ORDER.find(x=>RG_CID0[x]===cid),J=RG_JOIN[cid],pid=RG_CH[r].pair,pf=G.F[pid],top=typeof rgTopGirl==="function"?rgTopGirl(G):null;
    const S=[...J.leave,{n:"nar",t:"今週、シリチャイジムに新しい仲間が増えました"},...J.arrive];
    if(pf&&pf.camp==="player")S.push({n:pid,f:"happy",l:"casual",t:J.pair},{n:cid,f:"happy",l:"casual",t:J.pairBack});
    else S.push({n:"coach",t:`廊下の突き当たりの部屋が空いとる。${RG[r].champ}、あの部屋を使え。夕飯は六時ちょうど。遅れたらおかずはないぞ`});
    if(top&&top.id!==pid)S.push({n:top.id,f:"pout",l:"casual",t:rgJeal(top.id,RG[r].champ)});
    S.push({n:"nar",t:`${RG[r].champ}がジムに入った · 練習、試合、一緒に過ごす時間は四地方王座戦の画面から · スキルポイントを獲得、同じ流派の相手：${pf?pf.name:"同じ流派の相棒"}`});return S;},
  /* romance: one-love or two-timing, never the harem team */
  isLovC(G,cid){const L=G.region&&G.region.lov;return !!(L&&L[cid]!=null);},
  confDue(G){const R=G.region,J=R.joined||{},now=gameWeek(G);R.confN=R.confN||{};R.confNo=R.confNo||{};
    for(const cid of Object.keys(J)){const f=G.F[cid];if(!f||platonic(G,cid)||leanOf(G,cid)<0||isPact(G,cid)||f.camp!=="player"||this.isLovC(G,cid)||(R.ex&&R.ex[cid]!=null)||isAway(G,cid))continue;
      if((f.bond||0)<75||now-(J[cid]||now)<6||(R.confN[cid]||0)>=3||noCnt(G,cid)>=LOVE_ASK_MAX)continue;if(R.confNo[cid]!=null&&now-R.confNo[cid]<13)continue;return cid;}return null;},
  confSteps(G,cid){const J=RG_JOIN[cid],R=G.region,two=partners(G).length>0||Object.keys(R.lov||{}).some(k=>k!==cid);R.confN[cid]=(R.confN[cid]||0)+1;
    const warn=two?[{n:"nar",t:"もう恋人がいる。応えたら二股になる… 地方王者はハーレムには入れない"}]:[];
    return [...J.conf(G),...warn,{n:"nar",t:"彼女は返事を待っている",choice:[
      {t:two?"「好きだよ」（二股）":"「こっちも、好きだよ」",fx:G2=>REGION.takeC(G2,cid),then:[{n:cid,f:"happy",l:"casual",t:J.yes(G)}]},
      {t:"「しばらくは、このままでいさせて」",fx:G2=>{G2.region.confNo[cid]=gameWeek(G2);add(G2,cid,"trust",3);befriend(G2,cid);},then:[{n:cid,f:"sad",l:"casual",t:J.no}]},...(typeof pactOpt==="function"&&PACT_TURN[cid]?[pactOpt(G,cid)]:[])]}];}, /* v1.91.68: counts toward the one love rule (3 asks → steps back → reaches out once) */
  takeC(G,cid){const R=G.region,now=gameWeek(G);R.lov=R.lov||{};const P=[...partners(G),...Object.keys(R.lov).filter(k=>k!==cid&&G.F[k])];R.lov[cid]=now;if(P.length&&G.mono)delete G.mono;if(R.ex)delete R.ex[cid];const f=G.F[cid];if(f)f.morale=Math.min(100,(f.morale||0)+15);
    if(P.length){const top=P.map(k=>G.F[k]).filter(Boolean).sort((a,b)=>((b.bond||0)+(b.bondX||0))-((a.bond||0)+(a.bondX||0)))[0];if(top)R.twoQ={id:top.id,cid,abs:now+3};}
    G.log=G.log||[];G.log.push(`${f?f.name:cid}とマネージャーが付き合い始めた${P.length?"（二股）":""}`);},
  breakC(G,cid){const R=G.region,f=G.F[cid];if(!this.isLovC(G,cid))return;delete R.lov[cid];(R.ex=R.ex||{})[cid]=gameWeek(G);if(R.twoQ&&R.twoQ.cid===cid)delete R.twoQ;if(f)add(G,cid,"bond",-35);},
  hangC(G,cid){const f=G.F[cid];if(!f||G.freeUsed||isAway(G,cid))return;if(typeof hospDue==="function"&&hospDue(G,cid)){const st=hospScene(G,cid);save();playScene(st,()=>{save();render();},{bg:"hospital",look:"casual"});return;}const J=RG_JOIN[cid],R=G.region;R.hangI=R.hangI||{};const i=R.hangI[cid]||0,lov=this.isLovC(G,cid);
    R.hangF=R.hangF||{};const H=[...J.hang,...(RG_HANG2[cid]||[])],A=RG_AGAIN[cid]||J.hang;if(R.hangF[cid]==null)R.hangF[cid]=Math.min(Math.ceil(i/(lov?2:1)),J.hang.length);
    let P;if(lov&&i%2===1){const V=typeof RG_LOVE_MORE!=="undefined"&&RG_LOVE_MORE[cid]||[],k=(i-1)/2%(V.length+1);P=k?hangScene(cid,V[k-1],5):J.love;}else if(R.hangF[cid]<H.length)P=H[R.hangF[cid]++];else{R.hangAI=R.hangAI||{};P=A[(R.hangAI[cid]=(R.hangAI[cid]||0)+1)%A.length];}R.hangI[cid]=i+1;G.freeUsed=true;f.hangWk=G.week;
    const S=P.map(x=>x.choice?{...x,choice:x.choice.map(o=>({t:o.t,fx:G2=>{add(G2,cid,"bond",o.b);add(G2,cid,"morale",3);},then:o.then}))}:{...x});
    if(!S.some(x=>x.choice))S.push({fx:G2=>{add(G2,cid,"bond",5);add(G2,cid,"morale",3);}});
    save();playScene(S,()=>{save();render();},{bg:"camp",look:"casual"});},
  /* v1.91.30 (Man): contracts show where every contract shows (camp › trainers & fighters); the champions who moved in live in the Characters tab */
  joinCard(G){const R=G.region;return R&&R.joinPend&&G.F[R.joinPend.cid]?`<section class="px card rg-join"><p class="meta">${rgPx("home")}${esc(G.F[R.joinPend.cid].name)}は引っ越しの途中 · 来週ジムに到着</p></section>`:"";},
  recruitHTML(G){const R=G.region,offers=(R&&R.offers||[]).filter(cid=>G.F[cid]);if(!offers.length)return "";
    return `<section class="px card recruit rg-recruit"><h3><span class="newb">NEW!</span> 地方王者が入門を希望</h3>${offers.map(cid=>{const f=G.F[cid],r=RG_ORDER.find(x=>RG_CID0[x]===cid),T=RG_TRAIT[cid],why=this.joinOk(G,cid);
      return `<div class="rcard"><button class="rface" data-act="fighter" data-id="${cid}" aria-label="データを見る：${esc(f.name)}"><img src="${faceSrc(cid,"happy")}" alt=""></button>
       <div class="rinfo"><b>${esc(f.name)} <small>王者：${esc(RG[r].name)}</small></b><span class="meta">特性 <b class="goldt">${esc(T.name)}</b> · ${esc(T.desc)}</span><span class="meta">契約金 ${fmt(RG_JOIN_FEE)} · 給料 ${fmt(RG_JOIN_WAGE)}/週 · 部屋 ${this.joinRooms(G)}/${dormRooms(G)}</span>${why?`<span class="meta redt">${esc(why)}</span>`:""}</div>
       <div class="rbtns"><button class="btn sm" data-act="fighter" data-id="${cid}">詳細を見る</button><button class="btn sm gold" data-act="rgjoin" data-v="${cid}" ${why?"disabled":""}>契約する</button></div></div>`;}).join("")}
     <p class="meta">移籍したばかりで体が慣れていない · 到着時にレベル −5、能力が少し下がる。うちのジムで育て直そう（潜在能力と特性はそのまま） · 返事はしなくてもいい。契約は待っていてくれる</p></section>`;},
  /* the camp-wide side of each champion's trait, once a week */
  joinPerks(G){const J=(G.region&&G.region.joined)||{},mine=roster(G);
    for(const cid of Object.keys(J)){const f=G.F[cid];if(!f||f.camp!=="player"||isAway(G,cid))continue;
      if(cid==="baibua")for(const x of mine)if(x.id!==cid){const cap=stCap(x);for(const k of ["elbow","counter"])if(x.a[k]<17)x.a[k]=Math.min(cap,Math.round((x.a[k]+.04)*100)/100);} /* she teaches the ones still learning */
      if(cid==="tabtim")for(const x of mine)x.morale=Math.min(100,(x.morale||0)+2);
      if(cid==="alicia"){const v=Math.round((1500+Math.min(G.rep||0,60)*60)/100)*100;G.cash+=v;G.rep=Math.round(((G.rep||0)+.05)*100)/100;G.log=G.log||[];G.log.push(`アリシアがジムの練習を配信 · 広告収入 ${fmt(v)}`);}
      if(cid==="chaba")for(const x of mine)if(x.injury>0)x.injury=Math.max(0,x.injury-1);}},

});
if(typeof ACT!=="undefined")Object.assign(ACT,{
  rgjoin:d=>{REGION.joinAccept(G,d.v);save();render();},
  rghang:d=>REGION.hangC(G,d.v),
  rgbreak:d=>{if(!REGION.isLovC(G,d.v))return;UI.modal={type:"rgbreak",cid:d.v};render();},
  rgbreakgo:d=>{const cid=d.v,J=RG_JOIN[cid];UI.modal=null;if(!REGION.isLovC(G,cid))return;REGION.breakC(G,cid);
    playScene([{n:cid,f:"sad",l:"casual",t:J.bye},{n:"nar",t:`${G.F[cid].name}とマネージャーは別れた · 彼女はこれからもジムにいる`}],()=>{save();render();},{bg:"camp_night",look:"casual"});},
});
if(typeof XMODAL!=="undefined")XMODAL.rgbreak=m=>({body:`<h2>別れ話をする相手：${esc(G.F[m.cid].name)}</h2><p>親密度が大きく下がる · 彼女はジムに残るが、もう告白はしない</p><div class="mfoot"><button class="btn" data-act="closeModal">今はやめておく</button><button class="btn primary" data-act="rgbreakgo" data-v="${m.cid}">別れる</button></div>`,foot:false});
/* ---------- v1.91.34 the Four Regions every 3 years (Man) ----------
   · a new edition opens 3 years after the last one began (the first needs its underground final won), never mid-trip or mid-series
   · province champions are decided by the bots: a 4-woman bracket per province (last edition's holder + 3 challengers), real quick fights — whoever wins holds the belt, each with her own history
   · a regional champion still at her own camp returns stronger; one who moved in to Sirichai is replaced by a new champion (a bracket of the four province runners-up)
   · regional champion data is swapped into the shared tables (RG / RG_CID / champId / RG_CH) per save by rgApply */
const RG_LOOP={wk:156,rest:26,eb:.2,cb:.3,nb:.15,cap:3};
const RG_CH0={...RG_CH};
const RG_FN=["ダーオルアン","プレーワー","クワンジャイ","ニルボン","アムパン","ルンナパー","チャンペン","ブッサバー","ラムドゥアン","プラカーイ","ムクダー","トーンクワーオ","ピクン","カーロン","リーラーワディー","ケートケーオ","サーイマイ","ナムカーン","ケーオター","バイトゥーイ","マプラーン","ソムオー","ブアパン","チャンパー","チョムプー","パカークローン","レーライ","パーリチャート","ブンガー","アンチャン","ダーラー","ラートリー","フアンファー","プットソーン","イーフップ","カーラケート","ソイトーン","ヌアンチャン"];
const RG_PRE=["ソー.","シット","ルーク"];
const RG_PL={chiangrai:["チェンセーン","ドイトゥン","メーチャン"],nan:["プア","ボークルア","ウィアンサー"],uttaradit:["ラップレー","ターパー","ピチャイ"],lampang:["コカー","チェーホム","トゥーン"],
 udon:["クムパワーピー","バーンチアン","ノーンハーン"],khonkaen:["プーウィアン","チュムペー","ナムポーン"],buriram:["ナーンローン","プラコーンチャイ","ラムプラーイマート"],ubon:["ピブーン","コーンチアム","ワーリン"],
 lopburi:["バーンミー","タートウン","コークサムローン"],suphan:["ウートーン","ソンピーノーン","バーンプラーマー"],phetchaburi:["チャアム","バーンラート","ターヤーン"],chanthaburi:["ターマイ","クルン","レームシン"],
 chumphon:["ランスアン","パークナーム","ターセ"],surat:["ドーンサック","サムイ島","プンピン"],nakhonsi:["パークパナン","トゥンソン","カノーム"],songkhla:["サティンプラ","ラノート","チャナ"]};
const RG_FN_EN=["Daoruang", "Praewa", "Khwanjai", "Nilubon", "Amphan", "Rungnapha", "Janpen", "Butsaba", "Lamduan", "Prakai", "Mukda", "Thongkwao", "Phikun", "Kalong", "Leelawadee", "Ketkaew", "Saimai", "Namkhang", "Kaewta", "Baitoey", "Maprang", "Som-o", "Buaphan", "Champa", "Chomphu", "Phakakrong", "Rerai", "Parichat", "Bunga", "Anchan", "Dala", "Ratri", "Fueangfa", "Phutson", "Yihup", "Karaket", "Soithong", "Nuanchan"],RG_PRE_EN=["Sor.","Sit ","Luk "],RG_PL_EN={chiangrai: ["Chiang Saen", "Doi Tung", "Mae Chan"], "nan": ["Pua", "Bo Kluea", "Wiang Sa"], "uttaradit": ["Laplae", "Tha Pla", "Phichai"], "lampang": ["Ko Kha", "Chae Hom", "Thoen"], "udon": ["Kumphawapi", "Ban Chiang", "Nong Han"], "khonkaen": ["Phu Wiang", "Chum Phae", "Nam Phong"], "buriram": ["Nang Rong", "Prakhon Chai", "Lam Plai Mat"], "ubon": ["Phibun", "Khong Chiam", "Warin"], "lopburi": ["Ban Mi", "Tha Wung", "Khok Samrong"], "suphan": ["U Thong", "Song Phi Nong", "Bang Pla Ma"], "phetchaburi": ["Cha-am", "Ban Lat", "Tha Yang"], "chanthaburi": ["Tha Mai", "Khlung", "Laem Sing"], "chumphon": ["Lang Suan", "Pak Nam", "Tha Sae"], "surat": ["Don Sak", "Ko Samui", "Phunphin"], "nakhonsi": ["Pak Phanang", "Thung Song", "Khanom"], "songkhla": ["Sathing Phra", "Ranot", "Chana"]};
const RG_TR=["農家の娘。米蔵のもみ袋で蹴りを練習した","元は学校の陸上選手。十六歳でムエタイに転向","父はお祭り試合の審判。物心ついた頃から試合を見てきた",
 "毎晩リングの前でつくね団子を売っていて、ジムの会長に誘われてリングへ","きょうだい二人の学費のために戦う","元は県代表のテコンドー選手。蹴りは重いが、間合いはまだ不安定",
 "毎朝、お寺の階段三百段を駆け上がる","昼は配達の運転、夜は練習","昔の名師範の孫。おじいさんのモンコンをつけてリングに上がる",
 "デビュー戦は一ラウンドKO負け。それ以来、一度もKO負けがない","看護学生。ベルトに挑むため半年休学中","同じ階級で戦う双子の姉と練習している",
 "毎日練習を配信。常連の視聴者は五十人","ジムに入る前は、スマホの動画でムエタイを覚えた","夜勤で工場、朝から練習","前の地方王者の練習相手だった"];
const RG_NK={north:["ラーンナーのヒジの女王","山のヒョウ","ラップレーの双剣"],isan:["イサーンの蹴りの嵐","クラー平原の女王","重拳の金の絹"],
 central:["チャオプラヤーの女帝","ペッチャブリーのダイヤ","ロッブリーの金の猿"],south:["アンダマンの大波","南海のハヤブサ","サムイ島の嵐"]};
const RG_NFX={north:{name:"山々のヒジ",desc:"カウンターが4%増える · ヒジの威力 +10%",fx:{ctr:.04,dmg:{elbow:.1}}},isan:{name:"平原を開く蹴り",desc:"キック精度 +3% · キック威力 +8%",fx:{hit:{kick:.03},dmg:{kick:.08}}},
 central:{name:"チャオプラヤーのパンチ",desc:"パンチ威力 +10% · 接近戦の防御が上がる",fx:{dmg:{punch:.1},clDef:1}},south:{name:"岸を打つ波",desc:"回避 +1.5% · スタミナ回復が10%速くなる",fx:{evade:.015,regen:.1}}};
/* a returning champion writes again */
const RG_RET={baibua:"マネージャーさん\n\n四地方王座戦が、また巡ってきました。私、まだ北部王者です\n\nこの三年、毎朝ヒジを練習しました。一日も休んでいません。今度は、簡単には譲りませんよ\n\nチェンマイで待っています\n— バイブア",
 tabtim:"マネージャーさん！\n\nタプティムが帰ってきたよ！イサーンのトロフィーは、まだコラートにあるからね。欲しい人は、自分で取りにおいで\n\nこの三年で、バナナの木をいっぱい蹴り倒したんだ。あはは、見せてあげる\n\n— タプティム",
 alicia:"マネージャーへ\n\n中部のトロフィーは、まだ私のものです。驚くことじゃありません\n\nこの三年、一度もカメラをつけずに練習しました。今回はコンテンツじゃありません。Bring your best.\n\n— Alicia",
 chaba:"マネージャー\n\nトロフィー、まだプーケットにある\n\n三年練習した。休んでない\n\n来て\n— チャバー"};
const rgEd=G=>(G.region&&G.region.edition)||1;
const rgEdB=(G,k)=>RG_LOOP[k]*Math.min(RG_LOOP.cap,rgEd(G)-1);
const rgEN=()=>typeof CUR_LANG!=="undefined"&&CUR_LANG==="en"; /* names and places are spelled, not translated */
const rgNm=(o,dest)=>{if(!o)return "";const e=rgEN(),N=e?RG_FN_EN:RG_FN,P=e?RG_PRE_EN:RG_PRE,L=e?RG_PL_EN:RG_PL;return `${N[o.f%N.length]} ${P[o.k%P.length]}${(L[dest]||L.chiangrai)[o.p%3]}`;};
/* swap this save's regional champions into the shared tables (idempotent) */
function rgApply(G){const R=G&&G.region,key=R?`${rgEd(G)}|${JSON.stringify(R.nc||{})}`:"-";if(rgApply.k===key&&rgApply.g===G)return;rgApply.k=key;rgApply.g=G;
  for(const r of RG_ORDER){const N=R&&R.nc&&R.nc[r],ret=!N&&rgEd(G)>=2;
    RG[r].champ=N?rgNm(N,N.home):RG0[r].champ;RG[r].nick=N?RG_NK[r][N.nk%3]:RG0[r].nick;
    RG_CID[r]=REGION.champId[r]=N?N.id:RG_CID0[r];
    RG_CH[r]=N?REGION.genH(r,N):ret?Object.assign({},RG_CH0[r],{letter:RG_RET[RG_CID0[r]]||RG_CH0[r].letter,cup:(G2,J)=>REGION.genCup(G2,r,J)}):RG_CH0[r];}}
Object.assign(REGION,{
  spk(r,f,l){const N=G.region&&G.region.nc&&G.region.nc[r];return N?{n:"npc",who:RG[r].champ}:{n:this.champId[r],f,l};},
  /* a new champion who has no art of her own speaks as an NPC */
  genH(r,N){const H0=RG_CH0[r],nm=rgNm(N,N.home),S=(t)=>({n:"npc",who:nm,t}),P=RG_NFX[r];
    return {ring:H0.ring,venue:H0.venue,pair:null,nightBg:H0.nightBg,perk:P,sty:H0.sty,reply:H0.reply,pairLine:H0.reply,
      letter:`シリチャイジムのマネージャー様

初めまして、${nm}（${RG0[r].name}の新王者）です。そちらのジムが四つの県のベルトをそろえたと聞きました

前の王者は、そちらのジムへ移りましたね。その選択が正しかったのか、確かめたいんです

待っている場所は、${H0.venue}\n— ${nm}`,
      again:`マネージャーへ

トロフィーはまだ私の手元にあります。準備ができたら、また選手をよこしてください

— ${nm}`,wait:`大丈夫。まずはケガを治して — ${nm}`,
      pre:[n=>`${n}… そちらのジムの試合映像は全部見ました。今日、私を驚かせるものは何もありません`,n=>`この試合、作戦を変えました。ついてこられるなら、どうぞ`,n=>`最後の試合。トロフィーを欲しい気持ちは、どっちが強いかな`],
      win:["戦ってくれてありがとう。次の試合は、もうミスしません","まだ終わってない","…"],lose:["うわさどおり、強いですね","最後の試合は、簡単には譲りません","…"],
      lost:()=>[S("トロフィーはまだ私の手元… でも、そちらのおかげで、もっともっと練習しないといけなくなりました"),{n:"coach",t:"まだ終わりじゃありません。次の挑戦状を待っててください"}],
      cup:(G2,J)=>this.genCup(G2,r,J),night:()=>[]};},
  genCup(G2,r,J){const R=G2.region,me=G2.F[R.champ[r].fid],ed=rgEd(G2),n=(R.hall||[]).filter(h=>h.k==="cup"&&h.r===r).length+1,top=typeof rgTopGirl==="function"?rgTopGirl(G2):null;
    const who=this.spk(r,"happy","fight");
    return [{n:"nar",t:`最終ラウンドのゴングが鳴り、審判が手を上げた。${me?me.name:""}`},{n:"nar",t:`${RG_TITLE[r]} 第${ed}回 · ${J.w}-${J.l}`},
      {n:"npc",who:"司会者",img:"gala_mc_hype",t:`会場の皆さま！王者のトロフィー、${RG0[r].name} 第${ed}回を手にしたのは… ${me?me.name:""}、シリチャイジム！`},
      {...who,t:R.nc&&R.nc[r]?"おめでとうございます。シリチャイジムの強さは、本当にうわさどおりですね":"…また負けちゃいました。でも、今回は前より遠くまで行けました。おめでとうございます"},
      ...(top?[{n:top.id,f:"happy",l:"fight",t:"すごすぎる！うちのジムに、またトロフィーが増えた！"}]:[]),
      {n:"coach",t:`この地方のトロフィー、うちのジムではこれで${n}つ目… チャイじいさんも、自分の目を疑うじゃろうな`}];},
  /* the bots' own tournament for one province: 4 entrants, semis + final, real quick fights */
  bracket(G,seed,ents,tag){const rng=mulberry32(seed),mk=(e,i)=>{const id=`rgb_${tag}_${i}`,f=baseFighter(id,mkNPC(id,"x","X",Math.round(14+e.s*3),mulberry32(seed+i*977),1+i%5));f.lvl=18+Math.round(e.s*6);return f;};
    const F=ents.map(mk),bout=(a,b,k)=>{const Q=quickFight(F[a],F[b],seed+k*131,3),w=Q.result.win==="A"?a:Q.result.win==="B"?b:(rng()<.5?a:b),rt=Q.result.type||"";
      return {w,l:w===a?b:a,m:Q.result.win==="D"||!(/KO|TKO/.test(rt)||Q.result.sub||Q.result.towel)?"pts":"ko",rd:Q.result.round||3};};
    const s1=bout(0,3,1),s2=bout(1,2,2),fi=bout(s1.w,s2.w,3);return {win:fi.w,ru:fi.l,path:[{o:s1.w===fi.w?s1.l:s2.l,m:(s1.w===fi.w?s1:s2).m,rd:(s1.w===fi.w?s1:s2).rd},{o:fi.l,m:fi.m,rd:fi.rd}]};},
  newEnt(rng,used,dest){let f;if(used.size>=RG_FN.length)used.clear();for(let i=0;i<80;i++){f=Math.floor(rng()*RG_FN.length);if(!used.has(f))break;}used.add(f);return {f,k:Math.floor(rng()*3),p:Math.floor(rng()*3),age:18+Math.floor(rng()*9),tr:Math.floor(rng()*RG_TR.length),s:rng()};},
  provTourney(G,ed){const R=G.region,out={},ru={},seed=(G.seed||1)*31+ed*7919;
    const used=new Set();for(const r of RG_ORDER)for(const dest of RG[r].prov){const rng=mulberry32(seed+stableHash(dest)),prev=R.pc&&R.pc[dest];
      const ents=[prev?{...prev,s:Math.min(1,.55+rng()*.4),def:1,age:(prev.age||22)+3}:null].filter(Boolean);if(prev)used.add(prev.f);while(ents.length<4)ents.push(this.newEnt(rng,used,dest));
      const B=this.bracket(G,seed+stableHash(dest),ents,dest),W=ents[B.win],L=ents[B.ru];
      out[dest]={f:W.f,k:W.k,p:W.p,age:W.age,tr:W.tr,ed,reign:W.def?(prev.reign||1)+1:1,prev:prev&&!W.def?{f:prev.f,k:prev.k,p:prev.p}:null,
        path:B.path.map(x=>({o:{f:ents[x.o].f,k:ents[x.o].k,p:ents[x.o].p},m:x.m,rd:x.rd}))};
      ru[dest]={...L,s:L.s};}
    return {pc:out,ru};},
  /* the regional title left vacant by a champion who moved in: the four province runners-up fight for it */
  genChamp(G,r,ed,ru){const seed=(G.seed||1)*17+ed*104729+stableHash(r),ents=RG[r].prov.map(d=>({...ru[d],home:d}));
    const B=this.bracket(G,seed,ents,"c"+r),W=ents[B.win];
    return {id:`rgc_${r}_${ed}`,f:W.f,k:W.k,p:W.p,age:W.age,tr:W.tr,home:W.home,nk:Math.floor(mulberry32(seed)()*3),ed,
      path:B.path.map(x=>({o:{f:ents[x.o].f,k:ents[x.o].k,p:ents[x.o].p,home:ents[x.o].home},m:x.m,rd:x.rd}))};},
  oppName(G,dest){const P=G.region&&G.region.pc&&G.region.pc[dest];return P?rgNm(P,dest):RG_OPP[dest]||"県王者";},
  mtxt(x){return x.m==="ko"?`途中決着の勝ち（ラウンド ${x.rd})`:"判定勝ち";},
  histHTML(P,dest,title){const L=[`年齢 ${P.age}歳 · ${RG_TR[P.tr%RG_TR.length]}`,
      ...P.path.map((x,i)=>`${i?"決勝":"準決勝"}: ${rgNm(x.o,x.o.home||dest)} · ${this.mtxt(x)}`),
      P.reign>1?`王座を防衛 · 第${P.reign}期`:P.prev?`前王者を倒した：${rgNm(P.prev,dest)}`:""].filter(Boolean);
    return `<details class="rg-hist"><summary>${esc(title)}</summary>${L.map(t=>`<p class="meta">${esc(t)}</p>`).join("")}</details>`;},
  /* when the next edition opens (shown once this one is done) */
  nextEdTxt(G){const R=G.region,ed=rgEd(G),done=ed===1?(R.final&&R.final.won?(R.final.wonAbs||gameWeek(G)):null):R.edDone;if(done==null)return "";
    const abs=Math.max((R.startAbs||0)+RG_LOOP.wk,done+RG_LOOP.rest),y=Math.floor((abs-1)/52)+1,w=((abs-1)%52)+1;return ` · 次回：年 ${y} 第${w}週`;},
  loopWeekly(G){const R=G.region,now=gameWeek(G),ed=rgEd(G);
    if(ed===1&&!(R.final&&R.final.won))return;
    const doneAbs=ed===1?(R.final.wonAbs||now):R.edDone;
    if(ed>=2&&(R.cups||[]).length>=4&&!R.edDone){R.edDone=now;G.rep+=2;(R.hall=R.hall||[]).push({k:"ed",ed,season:G.season||1});G.log=G.log||[];G.log.push(`四地方王座戦 第${ed}回：4つのトロフィー達成 · 名声 +2`);}
    if(now<(R.startAbs||0)+RG_LOOP.wk||(doneAbs!=null&&now<doneAbs+RG_LOOP.rest))return;
    if(R.trip||RG_ORDER.some(r=>R.champ[r]&&R.champ[r].state==="series")||R.joinPend)return;
    this.newEdition(G);},
  newEdition(G){const R=G.region,ed=rgEd(G)+1,now=gameWeek(G);
    for(const r of RG_ORDER)if((R.cups||[]).includes(r))(R.hall=R.hall||[]).push({k:"cup",r,ed:ed-1,season:G.season||1});
    const T=this.provTourney(G,ed);R.pc=T.pc;R.nc=R.nc||{};
    Object.assign(R,{edition:ed,startAbs:now,edDone:null,belts:Object.fromEntries(RG_ORDER.map(r=>[r,{}])),cups:[],trip:null,nextTripAbs:now+1});
    for(const r of RG_ORDER){const c0=RG_CID0[r],gone=R.joined&&R.joined[c0];
      if(gone)R.nc[r]=this.genChamp(G,r,ed,T.ru);else delete R.nc[r];
      R.champ[r]={state:"locked",fid:null,w:0,l:0,tries:0,visit:gone?"none":"done"};}
    rgApply.k=null;rgApply(G);
    const lines=RG_ORDER.map(r=>{const N=R.nc[r];return N?`${RG0[r].name}: ${rgNm(N,N.home)} "${RG_NK[r][N.nk%3]}" 新王者（${RG0[r].champ}はシリチャイジムへ移籍）`:`${RG0[r].name}: ${RG0[r].champ} 前回の王者。さらに強くなって帰ってきた`;}).join("\n");
    addMail(G,{kind:"letter",tone:"naka",from:"ナーガ・エナジードリンク",title:`招待状：四地方王座戦 第${ed}回`,
      body:`シリチャイジムのマネージャー様

四地方王座戦 第${ed}回 開幕 · 16本の県ベルトは、各県の予選で新しく決まります。勝者が新しい県王者となり、貴ジムを待っています

地方王者
${lines}

四つの県のベルトをそろえて、これまでどおりトロフィーに挑んでください`});
    G.log=G.log||[];G.log.push(`四地方王座戦 第${ed}回 開幕`);},
});
if(typeof G!=="undefined"&&G&&G.region)REGION.flush(G);
/* v1.91.60 (Man): the closing ceremony's climax is a real cutscene — the hooded Ladda takes the four regional champions apart one by one on the ring (sprites, specials, effects), then the dialogue picks up */
const RG_SHOW=[
 {cid:"baibua",steps:[[200,"cap","バイブアが最初にリングへ上がり、ターサオ流にヒジを構えた"],[900,"sp","A","baibua_special","蓮咲きのバックヒジ"],[2400,"play","miss","A","elbow"],[2500,"cap","ラダが顔を傾けてよける。ヒジは、あごをほんの数ミリかすめただけ"],
   [3100,"sp","B","nl_ladda_sp_superman","毒蛇の一噛み"],[4500,"play","ko","B","punch"],[4600,"cap","バイブアがリングの真ん中に倒れた。ガードを上げる間もなかった"]],end:6200},
 {cid:"tabtim",steps:[[200,"cap","タプティムがロープを跳び越えて入ってくる。誰かが止めるのも待たずに"],[800,"sp","A","tabtim_special","紅玉の跳び蹴り"],[2300,"play","miss","A","kick"],[2400,"cap","ラダは、足が伸びきる前に蹴りの下へ踏み込んだ"],
   [3000,"sp","B","nl_ladda_sp_headkick","首筋への蹴り"],[4400,"play","ko","B","kick"],[4500,"cap","タプティムは空中で回り、コーナーの端に崩れ落ちた"]],end:6000},
 {cid:"alicia",steps:[[200,"cap","アリシアがガードを高く上げる。シャッターを切れるカメラは一台もない"],[800,"sp","A","alicia_special","お姫様アッパーカット"],[2300,"play","miss","A","punch"],[2700,"play","miss","A","punch"],[3000,"cap","ラダは全部のパンチをかがんでかわし、背後へ消えた"],
   [3600,"play","takedown","B","punch"],[4500,"play","tap","B","punch"],[4700,"cap","獲物を後ろから締め上げる… アリシアは五秒で床を叩いた"]],end:6300},
 {cid:"chaba",steps:[[200,"cap","チャバーが攻め込む。一歩も下がらない"],[700,"play","hit","A","punch"],[1100,"play","hit","A","punch"],[1500,"play","hit","A","elbow"],[1700,"cap","ラダは三発もらいながら下がり、背中がロープについた…"],
   [2600,"sp","B","nl_ladda_sp_superman","毒蛇の一噛み"],[3900,"play","takedown","B","punch"],[4400,"play","gnp","B","punch"],[4800,"play","gnp","B","punch"],[5200,"play","ko","B","punch"],[5300,"cap","…そして、その力を使ってチャバーを床へ引き倒した"]],end:6800}];
Object.assign(REGION,{
  playClose(done){if(G.region){delete G.region.closeDare;delete G.region.closeFace;}const S=rgClose(G),i=S.findIndex(x=>x&&x.cut==="ladda"),a=i<0?S:S.slice(0,i+1),b=i<0?[]:S.slice(i+1),opt={bg:"closing_ceremony",look:"fight"}; /* v1.91.74 (Man): tense faces — the casual art has no shocked/sad face, the ring gear does */
    playScene(a,()=>{if(i<0){done();return;}this.laddaShow(()=>playScene(b,done,opt));},opt);},
  laddaShow(done){if(typeof document==="undefined"||typeof FS==="undefined"){done();return;}
    const old=document.getElementById("rg-show");if(old)old.remove();
    const el=document.createElement("div");el.id="rg-show";el.className="rg-show";
    el.innerHTML=`<div class="rgs-in"><canvas width="960" height="540"></canvas><div class="rgs-cap"></div><button class="btn sm rgs-skip">場面を飛ばす ▸</button></div>`;document.body.appendChild(el);
    const cv=el.querySelector("canvas"),cap=el.querySelector(".rgs-cap"),T=[];let fin=false;
    const L={id:"nl_ladda_show",name:"ラダ",sprite:"nl_ladda_hood",canon:false,color:"#3ddc84"};
    const end=()=>{if(fin)return;fin=true;T.forEach(clearTimeout);LOOPS.delete&&LOOPS.delete(FS.render);el.remove();FS.cv=null;done();};
    el.querySelector(".rgs-skip").onclick=()=>{AU.sfx&&AU.sfx("ui");end();};
    const champ=cid=>{const f=G.F[cid];return f?{...f,camp:f.camp==="player"?"rival":f.camp}:{id:cid,name:cid,canon:true};};
    ["nl_ladda_sp_superman","nl_ladda_sp_headkick"].forEach(n=>img(n+".webp"));
    let at=300;
    RG_SHOW.forEach((B,bi)=>{const t0=at;
      T.push(setTimeout(()=>{FS.init(cv,"bg_closing_ceremony.webp",champ(B.cid),L);FS.A.x=FS.A.base=330;FS.B.x=FS.B.base=630;if(bi===0){LOOPS.add(FS.render);startLoops();}AU.sfx&&AU.sfx("bell");},t0));
      B.steps.forEach(st=>T.push(setTimeout(()=>{const now=performance.now();
        if(st[1]==="cap")cap.textContent=st[2];
        else if(st[1]==="sp"){FS.special({side:st[2],mv:{img:st[3],noHit:st[2]==="A"}, /* v1.91.63: the champions' specials miss Ladda — no impact burst on her */name:st[4],head:st[2]==="B"?"ラダ":RG[RG_ORDER.find(r=>RG_CID0[r]===B.cid)].champ},0,now);AU.sfx&&AU.sfx(st[2]==="B"?"kd":"elbow");}
        else if(st[1]==="play"){FS.play({ev:st[2],side:st[3],w:st[4],crit:true},now);AU.sfx&&AU.sfx(st[2]==="miss"?"miss":st[2]==="ko"?"kd":st[4]||"punch");}},t0+st[0])));
      at+=B.end;});
    T.push(setTimeout(()=>{const now=performance.now();FS.init(cv,"bg_closing_ceremony.webp",champ("chaba"),L);FS.A.ko=true;FS.A.down=now-2000;FS.B.win=true;FS.B.anim="win";FS.B.x=FS.B.base=560;cap.textContent="リングの真ん中に、ラダが一人で立っている。黒いフードは、一度もずれなかった";},at));
    T.push(setTimeout(end,at+3200));}});

/* v1.91.47 (playtest): styles go in as soon as the chapter loads — the underground board opened before the regional tab was visited showed full-size portraits */
try{REGION.css();}catch(e){}

/* ===================== v1.91.274 (Man): the champions get edges — who they are under the first meeting =====================
   Baibua: strong under the fragile look · Tabtim: blunt and friendly, Fah's closest friend, her brother Nil looks down on women (Fah and Ploy stand up for her)
   Chaba: hard to read, clingy underneath · Alicia: idol charm, naive but sincere — Mr. Krit's 6-second cut of the manager's interview turns her against Sirichai
   (R.alClip: 1 set against us · 2 doubting · 3 knows the truth; saves from before this have no value and count as 3). */
const alSt=G=>{const R=G&&G.region;return R&&R.alClip!=null?R.alClip:3;};
{const A=rgLine("alicia");
 /* the first Central province she films: the vlog is meant to show how this camp treats its fighters — it shows it */
 const AL_BODY1=(G,D)=>[{n:"nar",t:`アリシアが臨時の練習場までついてきた。場所は${D.name}。部屋の隅にカメラを置いて、誰にも話しかけない`},
  A("pout","動画シリーズ『シリチャイジムと四つの県』です。このジムが女子選手をどう扱っているのか、ありのままを見せます。編集なしで"),
  {n:"nar",t:"カメラは午後じゅう回っていた。クルー・デーンが一人ずつバンテージを巻き、マネージャーは全員のケガを表に書いている。カメラに笑えと言われた人は、一人もいなかった"},
  A("sad","…笑えって言われた人、一人もいませんでした",{choice:[
   {t:"「続けて撮っていいよ。どこも切らなくていい」",fx:G2=>rgMeet(G2,"alicia",2),then:[A("flustered","…編集なしって言いました。念を押さなくて大丈夫です")]},
   {t:"水を一本渡す",fx:G2=>rgMeet(G2,"alicia",1),then:[A("pout","お客さんとして来たんじゃありません …でも、ありがとうございます")]}]}),
  A("pout","まだ判断はしません。動画のことは、終わってませんから"),{fx:G2=>{G2.region.alClip=2;}}];
 for(const k of RG.central.prov){const _p=RG_PROV[k];if(!_p)continue;RG_PROV[k]=(G,D)=>{const o=_p(G,D),st=alSt(G);
   if(st===1)o.body=[...AL_BODY1(G,D),o.body[o.body.length-1]];
   else if(st===2)o.body.splice(o.body.length-1,0,A("pout","…勘違いしないでください。動画のこと、忘れてませんから"));return o;};}
 /* the Suphan contract night: she came for Rin, not for you — and isn't ready to watch the full interview yet */
 {const _s=RG_TRIPX.suphan.steps;RG_TRIPX.suphan.steps=G=>{const S=_s(G);if(alSt(G)>=3)return S;
   const at=t=>S.findIndex(x=>x&&x.t===t);let i=at("夜遅くにすみません… リンを貸してもらえますか。一時間だけ");
   if(i>=0){S.splice(i+1,0,A("pout","あなたに会いに来たんじゃありません。リンに会いに来たんです"));i=at("友だち… 記録しました");
     if(i>=0)S.splice(i+1,0,{n:"rin",f:"happy",l:"casual",with:"alicia",t:"もう一つ。マネージャーのインタビューの完全版があります。十四分です。見たければどうぞ"},A("flustered","…今夜はやめておきます。一晩で二つも間違いを認める準備は、できてません"));}
   else S.push(A("pout","…ありがとうございます。でも、動画のことは忘れてませんからね"));return S;};}
 /* the backstage night: she won't call a camp she is angry with, so Mabelle does */
 {const X=RG_SIDE.central,_i=X.intro,_a=X.arrive,_n=X.noT;
  X.intro=(G,D)=>alSt(G)>=3?_i(G,D):[{n:"nar",t:"夜十時。知らない番号から、マネージャーのスマホに音声メッセージが届いた。うしろがひどく騒がしい"},
   {n:"npc",who:"メイベル",t:`シリチャイジムのマネージャーさんですよね！Sportygal のメイベルです。今夜ミニコンサートがあって、場所は${D.name}なんですけど、サセンのグループがロッブリーからずっとアリシアをつけてきてて`},
   {n:"npc",who:"メイベル",t:"アリシアはあのばかげた動画のせいで、そっちに電話しようとしないんです。でも警備は二人だけ。だから、私がかけました！"}];
  X.noT=G=>alSt(G)>=3?_n(G):[{n:"npc",who:"メイベル",t:"…分かりました。自分でなんとかします"}];
  X.arrive=G=>{const S=_a(G);if(alSt(G)<3){const i=S.findIndex(x=>x&&x.n==="alicia"&&/คุณมาจริง ๆ เหรอ$/.test(x.t||""));
    if(i>=0)S[i]={...S[i],t:"ファンに会うとは約束しました。でも楽屋に押し入っていいなんて言ってません！ …マネージャー？どうして来たんですか。あんなこと言ったのに"};}return S;};}
 /* a night out before she knows: not a date, one question */
 {const _d=REGION.dateLines;REGION.dateLines=function(cid,D,dest){if(cid!=="alicia"||alSt(G)>=3)return _d.call(this,cid,D,dest);
   return [{n:"nar",bg:"night_central",t:"アリシアは誘いに『はい』とだけ返信して、十分前に店に着いていた"},
    A("pout","これはデートじゃありません。質問が一つあるだけです"),
    A("sad","本当にそんなふうに思ってないなら、どうして一度も何も言わなかったんですか",{choice:[
     {t:"「あの動画のことを知らなかったんだ。見せてもらうまで」",fx:G2=>rgMeet(G2,"alicia",1),then:[A("flustered","…本当に知らなかったんですか"),{n:"nar",t:"アリシアは長いこと黙っていた。その夜はもう、動画の話をしなかった"}]},
     {t:"「言っても信じないと思った。だから、自分の目で見てほしかった」",fx:G2=>rgMeet(G2,"alicia",1),then:[A("pout","…今、見ているところです。まだ途中です")]}]})];};}
 /* the reveal on Krit's day (when the backstage night came first): the same folder holds the editing order */
 {const _k=rgKritSteps;rgKritSteps=function(G){const S=_k(G),at=re=>S.findIndex(x=>x&&typeof x.t==="string"&&re.test(x.t));
   if(alSt(G)<3){let i=at(/^อลิเซียอ่านทุกหน้า/);if(i>=0)S.splice(i+1,0,
      {n:"npc",who:"ミント",img:"mint_flustered",t:"それから… 最後のページです。クリットさんと編集担当のチャット。このジムのマネージャーさんの、インタビュー動画の話です"},
      {n:"nar",t:"『六秒だけ残して切れ。ナーガリーグと契約する前に、アリシアとあのジムを引き離せ』"},
      A("sad","…私がこのジムに怒ったあの動画も、あの人の仕業だったんですね"),A("sad","六秒で、あなたを決めつけました。このジムの人は、私のために扉を守って血を流したのに"));
     i=S.findIndex(x=>x&&x.fx&&!x.n&&!x.choice&&S.indexOf(x)===S.length-1);
     S.splice(i<0?S.length:i,0,A("flustered","…マネージャー、動画のこと、ごめんなさい。みんなの前で、ちゃんと正します"),
      {n:"nar",t:"その夜、アリシアはハヌマーンジムの練習場から配信した。リングライトも、台本もなし"},
      A("happy","みなさん、私は前に、六秒の動画だけでシリチャイジムのことを話しました。私が間違ってました。完全版はこの配信の下に貼ってあります …以上です。練習に戻ります"),
      {fx:G2=>{G2.region.alClip=3;}});}
   else if(G.region.alClip===3){const i=at(/^Mr\. Krit, you're fired/);if(i>=0)S.splice(i,0,A("angry","動画を切ってこのジムを悪者にして、それでも足りなくて、私のスケジュールまで売ったんですね"));}
   return S;};}
}
/* the reveal on its own: two Central provinces in and the backstage night hasn't come — Mint finds the editing order and the full interview */
function rgClipDue(G){const R=G.region;return !!R&&R.alClip===2&&!R.trip&&rgProvN(G,"central")>=2&&!rgKritDue(G);}
function rgClipSteps(G){const A=rgLine("alicia");return [
 {n:"nar",bg:"camp_day",show:[{id:"npc:mint_flustered"}],t:"木曜の夕方。ミント色の髪の女の人が、ジムの柵の柱に隠れて立っていた。タブレットを胸に抱いて、少しずつ顔を出してのぞいている"},
 {n:"npc",who:"ミント",img:"mint_flustered",t:"す、すみません！私はミント、Sportygal のマネージャーです。グループの共有フォルダで、見つけたものがあって …このジムのことです"},
 {n:"npc",who:"ミント",img:"mint",t:"これは、このジムのマネージャーさんのインタビューの完全版です。十四分あります。それからこれは… クリットさんとナーガの広報のチャットです"},
 {n:"nar",t:"チャットの文は、とても短かった。『六秒だけ残して切れ。ナーガリーグと契約する前に、アリシアとあのジムを引き離せ』"},
 {n:"coach",t:"…子どもらを憎み合わせるために動画を切ったか。契約を売るために"},
 {n:"nar",t:"アリシアにメッセージを送った。三十分後、彼女はジムに着いた。練習着のまま、バンテージもまだ巻いたままで"},
 {n:"nar",show:[{id:"alicia",l:"casual"},{id:"npc:mint"}],t:"アリシアはミントのタブレットで完全版を見た。十四分間ずっと、座らずに立ったまま。やがて、半分しか聞いたことのなかった一言が流れた"},
 {n:"nar",t:"『女子選手は顔で売れるって、よく言われます …全然違います。そう言う人は、彼女たちの練習を見たことがないんです』"},
 A("sad","…私が怒ってた六秒は、私たちみんなをかばう言葉の中にあったんですね"),
 A("sad","私、いつも言ってました。みんな一枚の写真だけで私を決めつけるって …それなのに、あなたに同じことをしました",{choice:[
  {t:"「いいよ。女子ムエタイを大事に思ってるから、怒ったんでしょ」",fx:G2=>rgMeet(G2,"alicia",3),then:[A("flustered","…そんなにすぐ優しくしないでください。まだ謝ってもいないのに")]},
  {t:"「クリットさんのこと、これからどうする？」",fx:G2=>rgMeet(G2,"alicia",2),then:[A("angry","まず証拠を全部そろえます。それから、みんなの前で片をつけます。チャットの中だけじゃなくて")]}]}),
 A("flustered","ごめんなさい、シリチャイジムのマネージャー …本当に、ごめんなさい"),
 {n:"nar",t:"その夜、アリシアはハヌマーンジムの練習場から配信した。リングライトも、台本も、スタッフもなし"},
 A("happy","みなさん、何週間か前、私は六秒の動画だけでシリチャイジムのことを話しました。私が間違ってました。完全版はこの配信の下に貼ってあります"),
 A("happy","女子選手を一枚の写真で決めつけないでほしいなら、私もやめなきゃいけません …以上です。練習に戻ります"),
 {n:"nar",t:"配信は四分。シェアの数は、台本のある配信を全部足したより多かった"},
 {n:"npc",who:"ミント",img:"mint",t:"わ、私、もう三回シェアしました…"},
 {fx:G2=>{G2.region.alClip=3;rgMeet(G2,"alicia",2);}}];}

/* Baibua: soft voice, no step back — a Naka crew wants a "poor little camp" sob clip from one of ours */
RG_TRIPX.nan={bg:"rg_north",steps:G=>{const B=rgLine("baibua"),t=rgTopGirl(G),k=rgInT(G,"kati")?"kati":(t&&t.id)||null,who=k?G.F[k].name:"小さなジムの子";return [
 {n:"nar",t:`ホテルへ戻る前。ナーンの会場前の広場に、ナーガ・エナジードリンクの緑と金のブースがあった。カメラを持ったスタッフが、まっすぐ近づいていく。その先にいるのは、${who}`},
 {n:"npc",who:"ナーガのスタッフ",t:"ちょっとインタビューいいですか。ゼロからはい上がった貧しいジムの話です。少し泣いてもらえます？そういう動画、再生が伸びるんで"},
 ...(k?[{n:k,f:"surprised",l:"casual",t:k==="kati"?"えっ… 私、そんなつもりじゃ…":"…え？"}]:[]),
 {n:"nar",show:[{id:"baibua",l:"casual"}],t:"誰かが答えるより先に、バイブアが間に入って立った。スタッフより頭半分も小さい"},
 B("flustered","すみません… 本当にすみません。でも、その子は嫌がってます。先にカメラを下ろしてもらえますか"),
 {n:"npc",who:"ナーガのスタッフ",t:"バイブアさん、ナーガはこの大会のスポンサーなんですよ。五分だけ—"},
 {n:"nar",t:"バイブアは小さく微笑んで、カメラの横のボタンを押した。メモリーカードを抜き、丁寧にスタッフの手のひらに載せる"},
 B("happy","もう一度、すみません …小さいジムは、貧しいんじゃありません。人が少ないだけです"),
 {n:"nar",t:`スタッフは口を開けたまま固まった。バイブアは一度手を合わせ、そのまま手を引いていく。連れていったのは、${who}。何もなかったように、ジムのみんなのところへ戻ってきた`},
 ...(k==="kati"?[{n:"kati",f:"happy",l:"casual",with:"baibua",t:"バイブア… さっきの、すごくかっこよかったです"}]:[]),
 B("flustered","…足、まだ震えてるんです。誰にも言わないでくださいね",{choice:[
  {t:"「小さいのに、全然下がらなかったね」",fx:G2=>rgMeet(G2,"baibua",3),then:[B("flustered","…リングの上でも下がりません。降りてから、怖かったって気づくんです")]},
  {t:`「守ってくれてありがとう。${who}のこと」`,fx:G2=>{rgMeet(G2,"baibua",2);if(k)add(G2,k,"bond",1);},then:[B("happy","シリチャイジムの人は、みんなで助け合うんですね… 今夜だけ、私もその一人にしてください")]}]}),
 {n:"coach",t:"あの子は声が小さい。だが、言うべき場所を間違えたことはない"}];}};

/* Tabtim × Fah: two loud mouths, two kinds of funny — they meet over the hottest dipping sauce in Khon Kaen */
RG_PAIR.khonkaen="fah";
RG_TRIPX.khonkaen={bg:"night_isan",steps:G=>{const T=rgLine("tabtim");return rgInT(G,"fah")?[
 {n:"nar",t:"その夜のコーンケン。タプティムはジムのみんなを、ケーンナコーン湖のほとりの焼肉鍋の店へ引っぱっていった。店でいちばん長いテーブルを確保"},
 T("happy","辛いの平気な人はこっちおいで！タプティム特製のたれ、唐辛子三十本！"),
 {n:"fah",f:"happy",l:"casual",t:"三十？ファーは四十でもいけるわよ！よこしなさい！"},
 {n:"nar",t:"十分後、二人とも涙をぼろぼろ流していた。でも、どちらも先に箸を置こうとしない"},
 T("happy","あはは、ファーすごい！涙流しながらまだ言い返す人、あたしは友だちって呼ぶことにしてるの",{with:"fah"}),
 {n:"fah",f:"flustered",l:"casual",with:"tabtim",t:"ファー、泣いてないから！ …でも、友だちならなってあげる。タプティムさん、はっきり言うから好き。ファー、はっきり言う人が好きなの"},
 T("happy","あたしも、素直じゃないけど優しい人、好きだよ。あはは",{choice:[
  {t:"二人に冷たいピンクミルクを渡す",fx:G2=>{rgMeet(G2,"tabtim",2);add(G2,"fah","bond",1);},then:[{n:"nar",t:"二人は同じコップを取り合って、同時に吹き出した。店でいちばん大きな笑い声だった"}]},
  {t:"「引き分けだね」",fx:G2=>{rgMeet(G2,"tabtim",1);add(G2,"fah","bond",1);},then:[{n:"fah",f:"pout",l:"casual",t:"なんで引き分けなのよ！次は五十本！"},T("happy","いいよ！")]}]}),
 {fx:G2=>{G2.flags.ttFah=1;}},{n:"nar",t:"帰る前に、ファーとタプティムは連絡先を交換した"}]
 :[{n:"nar",t:"その夜、タプティムはジムのみんなをケーンナコーン湖のほとりの焼肉鍋へ連れていった。作ったたれが辛すぎて、誰も手を出せなかった"},T("pout","辛さであたしに勝てる人、誰もいないの… さみしいなあ"),{fx:G2=>rgMeet(G2,"tabtim",1)}];}};
/* Tabtim's brother Nil sides with the drunk who says women only fight for show — Fah tells him off, Ploy says one line, Tabtim keeps the answer for the ring */
{const X=RG_SIDE.isan,_a=X.arrive;X.arrive=G=>{const S=_a(G),i=S.findIndex(x=>x&&x.n==="tabtim"&&/ยืนหัวเราะตามมัน/.test(x.t||""));if(i<0)return S;
  const fah=rgInT(G,"fah"),ploy=rgInT(G,"ploy"),ex=[];
  if(fah)ex.push({n:"fah",f:"angry",l:"casual",t:"ちょっと！それでも兄貴なの！自分の妹をばかにする人と一緒になって笑うなんて！ファー、そういう男がいちばん嫌い！"},
   {n:"npc",who:"ニン兄ちゃん",img:"nil_smirk",t:"どこのガキが吠えてんだ"},{n:"fah",f:"angry",l:"casual",t:"今すぐリングに上がれるガキよ！試してみる！？"});
  if(ploy)ex.push({n:"ploy",f:"pout",l:"casual",t:G.flags.ployKorat?"ブリーラムで、こっちのコラートのパンチはまだ本物かって聞かれた。あの夜、ミットを持ってくれたのは、あんたの妹だよ …本物がどんなものか、あの子がいちばんよく知ってる":"名字がリングに上がるわけじゃありません。上がるのは、本人です"});
  if(ex.length)ex.push({n:"tabtim",f:"flustered",l:"casual",t:"…ありがと。でもニン兄ちゃんのことは、いつかあたしがリングの上で答えるから"});
  S.splice(i+1,0,...ex);return S;};}

/* Chaba: hard to read, clingy underneath */
RG_DATEP.chaba.push(
 G=>[{n:"nar",bg:"night_south",t:"海辺の夜市。肩がぶつかるほどの人混み。チャバーは黙って前を歩き、それから振り向きもせずに手を伸ばして、マネージャーの服のすそをつかんだ"},
  {n:"chaba",f:"flustered",l:"casual",t:"…人、多い。はぐれる"},{n:"nar",t:"市場の端まで来た。もう人はほとんどいない。それでも、チャバーは離さなかった"},{n:"chaba",f:"happy",l:"casual",t:"…まだ、多い"}],
 G=>[{n:"nar",bg:"night_south",t:"夜十一時。チャバーから一言だけ届いた。「ひま？」。一分後、「なんでもない」。さらに一分後、「…ちょっと下りてきて」"},
  {n:"nar",t:"チャバーがホテルの前に座って待っていた。カオヤムを二包み持って"},{n:"chaba",f:"flustered",l:"casual",t:"…一人で食べても、おいしくない"}]);
RG_CHAT.chaba.push({id:"cb_cling",x:[
 ["…ひま？",[["ひまだよ。どうしたの",2,"…なんでもない。ひまか、知りたかっただけ"],["ちょっと忙しい",1,"…うん。じゃあ、それだけ"],["どうして？",1,"言わない"]]],
 ["今日、お兄ちゃんの時計、直った。自慢する人、いない",[["自慢してよ",2,"（写真が十枚届いた。全部同じ角度）"],["すごいね",2,"…知ってる。でも、言ってほしかった"],["ならいいわ",0,"…ふうん"]]],
 ["もう寝る …もっと話したいわけじゃない",[["じゃあ、あと五分話そう",2,"…十分でもいい"],["いい夢だね",1,"…おやすみ"],["わかった",0,"…"]]]]});
/* v1.91.275 (story pass): chats that assume something has happened wait for it — Chaba writes about Mali only after the pier,
   Alicia about Rin only after the Suphan night, and Alicia's chats at all only once she knows the clip was cut */
{const g=(c,id,f)=>{const t=(RG_CHAT[c]||[]).find(x=>x.id===id);if(t){const w=t.when;t.when=G=>(!w||w(G))&&f(G);}};
 g("chaba","cb_mali",G=>!!(G.flags&&G.flags.chabaMali));g("alicia","al_rin",G=>!!(G.flags&&G.flags.rinAlicia));
 for(const t of RG_CHAT.alicia)g("alicia",t.id,G=>alSt(G)>=3);}

/* v1.91.277 (story pass 2): Chaba's after-cup letter mentions the eleven letters only once she and Mali have made up ·
   the Suphan contract night speaks of Mr. Krit in the past once he is fired */
{const P=RG_POST.south,P0="マネージャー\n\nナーガに言った。お兄ちゃんを使った広告、外してって\n\n外してくれた\n\nお兄ちゃんが、シリチャイジムにありがとうって。車いすでリングの横から見た日が、船が転覆してから、いちばんいい日だったって\n\nトロフィーは、もうマネージャーのところ。大事にして\n\n— チャバー";RG_POST.south=G=>(G.flags&&G.flags.chabaMali)?P:P0;}
{const _s=RG_TRIPX.suphan.steps,M=[["ナーガリーグの契約書の草案です。個人マネージャーはすごくいい話だから、今週中にサインしろって。契約書を読むの、得意ですよね？見てもらえませんか","これ、ナーガリーグの契約書の下書きです。ナーガの広報が部屋まで持ってきました。すごくいい話だから、今週中にサインしてって。契約書を読むの、得意ですよね。見てもらえませんか"],["…三十パーセント。十年。永遠に。私のマネージャーは「業界の標準」だって言ってました","…三十パーセント。十年。ずっと。クリットさんは「業界の標準」だって言ってました"],["ナーガリーグの契約書です。個人マネージャーに、今週中にサインしろって言われて …14.3条を読み上げてもらえませんか。自分で読んだら、手が震えてしまって","ナーガリーグの契約書です。広報が、今週中にサインしてって …14.3条を、読み上げてもらえませんか。読んだら、手が震えてしまって"]];
 RG_TRIPX.suphan.steps=G=>{const S=_s(G);if(!rgKritOut(G))return S;return S.map(x=>{if(!x||typeof x.t!=="string")return x;for(const [a,b] of M)if(x.t===a)return {...x,t:b};return x;});};}
/* v1.91.278 (Man): every champion joins with her knot untied — if the player missed Tabtim's or Chaba's key scene on the road,
   a short version plays the night she moves in (never locks the join, never repeats for players who saw the full scene) */
function rgJoinMend(G,cid){const F=G.flags||(G.flags={}),S=[];
  if(cid==="tabtim"){
    if(F.ttJab&&!F.ployKorat&&!F.ttMend&&rgIn(G,"ploy"))S.push(
      {n:"nar",t:"最初の夜。タプティムはプロイの部屋の前に長いこと立っていた。ノックしようとして手を上げ、下ろす。それを三回"},
      {n:"tabtim",f:"flustered",l:"casual",with:"ploy",t:"プロイ… あの日、車の中で聞いたこと。コラートのパンチはまだ本物かって。あれ、取り消すね。ほんとに、聞く相手を間違えた"},
      {n:"ploy",f:"pout",l:"casual",with:"tabtim",t:"…取り消せないよ。もう聞いちゃったんだから"},
      {n:"ploy",f:"happy",l:"casual",with:"tabtim",t:"明日の六時、ミット持ちに来て。そしたら答えは自分で分かるよ"},
      {n:"nar",t:"次の朝、すさまじいパンチの音でジムじゅうが目を覚ました。続いてタプティムの叫び声。「本物だ！ほんとのほんとに本物だ！」"},
      {fx:G2=>{G2.flags.ttMend=1;add(G2,"ploy","bond",1);}});
    if(!F.ttFah&&rgIn(G,"fah"))S.push(
      {n:"nar",t:"最初の夕ご飯。タプティムがソムタムの臼を食卓の真ん中に置いた。「唐辛子三十本。挑戦する人は？」"},
      {n:"fah",f:"happy",l:"casual",t:"三十？ファーは四十でもいけるわよ！よこしなさい！"},
      {n:"nar",t:"十分後、二人は涙をぼろぼろ流していた。でも、どちらも先にスプーンを置こうとしない"},
      {n:"tabtim",f:"happy",l:"casual",with:"fah",t:"あはは、素直じゃないけど根性ある人、あたしは友だちって呼ぶことにしてるの"},
      {n:"fah",f:"flustered",l:"casual",with:"tabtim",t:"ファー、泣いてないから！ …でも、友だちならなってあげる。タプティムさん、はっきり言うから好き"},
      {fx:G2=>{G2.flags.ttFah=1;add(G2,"fah","bond",1);}});}
  if(cid==="chaba"&&!F.chabaMali&&rgIn(G,"mali")){
    if(!F.cbQuit)S.push({n:"mali",f:"surprised",l:"casual",with:"chaba",t:"ちょっと待ってください… チャバーさん？チャイヤーでお隣だった、チャバーさんですよね！"},{n:"chaba",f:"flustered",l:"casual",with:"mali",t:"…覚えてたんだ"});
    S.push({n:"nar",t:"リュックを部屋へ運ぶとき、マリはチャバーの鞄の横のポケットに、輪ゴムでとめた封筒の束を見つけた。全部、マリ宛てだった"},
      {n:"chaba",f:"flustered",l:"casual",with:"mali",t:"…十一通。プーケットに引っ越してから書いた。一度も出してない"});
    if(F.cbQuit)S.push({n:"chaba",f:"sad",l:"casual",with:"mali",t:"ムエタイやめてって言ったのは… 毎日、車いすのお兄ちゃんを見てたから。マリが弱いからじゃない"});
    S.push({n:"mali",f:"sad",l:"casual",with:"chaba",t:"チャバーさんがいなくなってから、マリ、毎日夕方、家の前で待ってたんですよ"},
      {n:"chaba",f:"sad",l:"casual",with:"mali",t:"…知ってる。ごめん"},
      {n:"nar",t:"マリは手紙の束をぎゅっと抱きしめ、それからチャバーごと抱きしめた。チャバーはしばらく動かなかった。やがて手を上げて、マリの頭を二度なでた"},
      {n:"chaba",f:"happy",l:"casual",with:"mali",t:"…泣き虫。変わってない"},
      {fx:G2=>{G2.flags.chabaMali=1;add(G2,"mali","bond",2);}});}
  return S;}
{const _j=REGION.joinSteps;REGION.joinSteps=function(G,cid){const S=_j.call(this,G,cid),M=rgJoinMend(G,cid);if(!M.length)return S;
  const i=S.findIndex(x=>x&&x.t==="今週、シリチャイジムに新しい仲間が増えました"),J=RG_JOIN[cid],k=i<0?S.length:i+1+((J&&J.arrive)||[]).length;S.splice(k,0,...M);return S;};}
/* her letter no longer assumes she and Mali are already talking */
{const J=RG_JOIN.chaba,L=J.letter;Object.defineProperty(J,"letter",{configurable:true,get(){const g=typeof G!=="undefined"?G:null;
  if(!g||(g.flags&&g.flags.chabaMali))return L;return L.replace("マリが、隣の部屋まだ空いてるって",rgIn(g,"mali")?"マリの隣の部屋、まだ空いてるって聞いた":"ジムにまだ空き部屋があるって聞いた");}});}
/* v1.91.279 (Man): Khun Krerk comes to the camp himself to hire Rin as the Naka League's head analyst — two weeks after his dinner, once, if Rin is in the camp */
{const _c2=rgCup2;rgCup2=G=>{if(G.region)G.region.c2Abs=gameWeek(G);return _c2(G);};}
function rgRinOfferDue(G){const R=G.region;if(!R||!R.c2||R.rinOff||R.trip||!rgIn(G,"rin")||isAway(G,"rin"))return false;const now=gameWeek(G);if(R.c2Abs==null)R.c2Abs=now;return now>=R.c2Abs+2;}
function rgRinOfferSteps(G){const R=G.region;return [
 {n:"nar",bg:"camp_day",show:[{id:"npc:krerk"}],t:"木曜の午後、長い黒塗りの車がジムの前に停まった。クルーク氏が自分で降りてきた。お供はいない。会いに来た相手は、マネージャーではなかった"},
 {n:"npc",who:"クルーク氏",t:"こんにちは。リンさんと十分ほどお話しさせてください。マネージャーも、どうぞ一緒に聞いてください。隠すことは何もありません"},
 {n:"npc",who:"クルーク氏",t:"四地方の戦いで、このジムの練習計画を全試合分読みました。誰が書いたのか、うちの者には分からなかった。ファイルの最後に、あなたの名前を見つけるまでは"},
 {n:"npc",who:"クルーク氏",t:"ナーガには研究室も、医師も、選手三千人分のデータもあります。あなたに、ナーガリーグの分析チームを率いてほしい。給料は、好きな額を書いてください"},
 {n:"rin",f:"surprised",l:"casual",t:"…三千人"},
 {n:"nar",t:"リンはいつもより長く黙っていた。手の中のペンが、回るのをやめている",choice:[
   {t:"何も言わず、リンに自分で決めてもらう",fx:G2=>{add(G2,"rin","bond",2);add(G2,"rin","trust",2);},then:[{n:"nar",t:"リンは一度だけこっちを振り返り、それからクルーク氏に向き直った"}]},
   {t:"「リンはここにいる」",fx:G2=>{add(G2,"rin","bond",1);},then:[{n:"rin",f:"flustered",l:"casual",t:"…マネージャー、自分で答えさせてください"}]}]},
 {n:"rin",f:"happy",l:"casual",t:"ありがとうございます。三千人分のデータは、本当にとても興味深いです"},
 {n:"rin",f:"happy",l:"casual",t:"でも、私のデータは数字から始まったものではありません。疲れると左を蹴りたがる人。怖いときに笑う人。それが分かるのは、カメラに映ったからではなく、毎朝みんなを見ているからです"},
 {n:"rin",f:"sad",l:"casual",t:"それに、14.3条を読みました。誰かのためにあんな条文を書く人には、なりたくありません"},
 {n:"npc",who:"クルーク氏",t:"そうお答えになると、分かっていました。うちのデータにも出ていましたから …ただ、ご本人の口から聞きたかったんです"},
 {n:"nar",t:"彼は緑と金の名刺を机に置いた。「この話に期限はありません」。そして歩いて車に戻っていった"},
 {n:"nar",t:"リンは名刺を手に取り、長いこと眺めてから、手帳の最後のページに挟んだ"},
 {n:"rin",f:"flustered",l:"casual",t:"…もしものために取っておくわけではありません。データとして取っておくんです"},
 {n:"rin",f:"happy",l:"casual",t:"三千人ですか… このジムには、ほんの数人しかいません。でも、まだ誰一人、書き終わっていないんです"},
 {fx:G2=>{G2.region.rinOff=1;add(G2,"rin","bond",3);const f=G2.F.rin;if(f)f.morale=Math.min(100,(f.morale||0)+5);}},
 {n:"nar",t:"リン 士気 +5"}];}

/* v1.91.279 (Man): a champion who joins the camp, or grows close to the manager, brings her home camp in as an ally —
   kept in the save now (R.ally[cid] = {abs, why}) for the branch-camp system later */
const RG_ALLY_MEET=20; /* meet 20 ≈ closeness 60 */
function rgAllySync(G){const R=G.region;if(!R)return;R.ally=R.ally||{};const now=gameWeek(G);
  for(const r of RG_ORDER){const cid=RG_CID0[r];if(R.ally[cid])continue;const why=R.joined&&R.joined[cid]?"join":(R.champ&&R.champ[r]&&R.champ[r].state==="won"&&((R.meetPk||{})[cid]||(R.meet||{})[cid]||0)>=RG_ALLY_MEET)?"bond":null; /* v1.91.282 (playtest): only once her cup is decided — she was turning ally on the first trip, while still the rival */
    if(why){R.ally[cid]={abs:now,why};(G.log=G.log||[]).push(`提携成立：${RG[r].champ}のジムがシリチャイジムのパートナーになった`);}}}
{const _a=REGION.joinApply;REGION.joinApply=function(G,cid){_a.call(this,G,cid);rgAllySync(G);};}
