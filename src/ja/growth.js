/* ================= v1.91.498 (Man 16 ธ.ค.): camp growth — one ladder for camp level, activities, upgrades, fame, events and the wider world =================
   Plan: project doc claude/camp-growth-system.md
   - beauty (cleaning / repairs) now matters: Lv.4/5 need 6/8, visitors read it, and it slips by 1 after 6 weeks without care
   - five camp activities grow with the camp level (three named tiers each)
   - the camp-path page shows what the next level needs and what it opens */

/* ---- beauty: slips slowly without care ---- */
const BEAUTY_SLIP_WK=6;
function beautyWeek(G){if(!G||G.casual||!G.camp)return;const now=gameWeek(G),b=G.camp.beauty||0;
  if(G.camp.bPrev==null||b>G.camp.bPrev||G.camp.bAbs==null){G.camp.bAbs=now;G.camp.bPrev=b;return;}
  if(b>0&&now-G.camp.bAbs>=BEAUTY_SLIP_WK){G.camp.beauty=b-1;G.camp.bAbs=now;G.log.push(`ジムが少しくたびれてきた。美しさ ${b-1}/10 · みんなで修理して、きれいなジムを取り戻そう`);}
  G.camp.bPrev=G.camp.beauty||0;}
{const _wt=weekTrain;weekTrain=function(G){const r=_wt.apply(this,arguments);try{beautyWeek(G);}catch(e){console.error(e);}return r;};}
/* visitors (tourists, media, ticket buyers) pay more at a beautiful camp: ×0.8 at 0 → ×1.2 at 10 */
const beautyMul=G=>.8+clamp((G.camp&&G.camp.beauty)||0,0,10)*.04;

/* ---- activities grow with the camp ---- */
const ACT_TIERS={
  tourist:{lv:[1,3,4],n:["観光客にムエタイを教える","団体ツアーのムエタイ体験を受け入れる","2週間のムエタイ講座"],
    d:["฿3,500獲得 · 疲労 +7","ジムの美しさに応じて約 ฿5,500 · 名声 +0.3 · 疲労 +7","ジムの美しさに応じて約 ฿8,500 · 名声 +0.6 · 疲労 +8"],
    fx:[null,G=>{const c=Math.round(2000*beautyMul(G)/100)*100;G.cash+=c;G.rep+=.3;return `ツアー客が大満足、追加で ฿${c.toLocaleString()} · いい口コミ、名声 +0.3`;},
        G=>{const c=Math.round(5000*beautyMul(G)/100)*100;G.cash+=c;G.rep+=.6;roster(G).forEach(f=>f.fatigue=clamp(f.fatigue+1,0,100));return `2週間講座の受講生が涙でワイしてお別れ、追加で ฿${c.toLocaleString()} · 名声 +0.6`;}]},
  fightnight:{lv:[1,3,5],n:["ジムでファイトナイト、チケット販売","ファイトナイトのチケットが完売","シリチャイ・ファイトナイト"],
    d:["฿4,000獲得 · 名声 +1 · 疲労 +6","名声と美しさに応じて約 ฿7,000 · 名声 +1.5 · 疲労 +6","月に一度の大イベント · 約 ฿10,000 · 名声 +2.5 · 全員の士気 +6 · 疲労 +7"],
    fx:[null,G=>{const c=Math.round(3000*beautyMul(G)*(1+Math.min(G.rep,80)/200)/100)*100;G.cash+=c;G.rep+=.5;return `観客が広場からあふれた、追加で ฿${c.toLocaleString()} · 名声 +0.5`;},
        G=>{const now=gameWeek(G);if(G.sfnAbs!=null&&now-G.sfnAbs<4){const c=Math.round(3000*beautyMul(G)/100)*100;G.cash+=c;G.rep+=.5;return `今月の大イベントはもう開いた。小さな回で追加 ฿${c.toLocaleString()} · 次の大イベントまであと ${4-(now-G.sfnAbs)}週`;}
          G.sfnAbs=now;const c=Math.round(6000*beautyMul(G)*(1+Math.min(G.rep,90)/300)/100)*100;G.cash+=c;G.rep+=1.5;roster(G).forEach(f=>{f.morale=clamp(f.morale+6,0,100);f.fatigue=clamp(f.fatigue+1,0,100);});G.sfnN=(G.sfnN||0)+1;
          return `シリチャイ・ファイトナイト 第${G.sfnN}回 リングいっぱいのスポットライト、郡じゅうの人が見に来た、追加で ฿${c.toLocaleString()} · 名声 +1.5 · 全員の士気 +6`;}]},
  clip:{lv:[1,2,4],n:["練習動画をSNSに投稿","プロ並みのアングルで動画撮影","ジムの舞台裏動画シリーズ"],
    d:["名声 +0.9 · 疲労 +3","名声 +1.2 · 疲労 +3","名声 +1.6 · 2週間ジムのグッズがよく売れる · 疲労 +3"],
    fx:[null,G=>{G.rep+=.3;return "画がきれいになって、シェアが増えた。名声 +0.3";},
        G=>{G.rep+=.7;if(typeof merchOf==="function"){merchOf(G).promo={live:1,until:gameWeek(G)+2};}return "舞台裏シリーズにファンがついた。名声 +0.7 · 2週間ジムの売店が好調";}]},
  kids:{lv:[1,3,5],n:["幼児ムエタイ教室","ちびっこ教室が満員","シリチャイ・キッズムエタイスクール"],
    d:["฿1,800獲得 · 名声 +0.4 · 疲労 +3","฿3,000 · 名声 +0.5 · 疲労 +3","฿4,300 · 名声 +0.7 · 全員の士気 +2 · 疲労 +3"],
    fx:[null,G=>{G.cash+=1200;G.rep+=.1;return "保護者がさらに子どもを連れてきた、追加で ฿1,200";},
        G=>{G.cash+=2500;G.rep+=.3;roster(G).forEach(f=>f.morale=clamp(f.morale+2,0,100));return "子どもたちが広場いっぱいでそろってワイクルー、追加で ฿2,500 · みんな笑顔";}]},
  media:{lv:[1,4,5],n:["メディアのジム取材を受ける","ドキュメンタリーの撮影を受け入れる","全国放送のテレビ番組が撮影に来る"],
    d:["名声 +2 · 士気 +4","美しさに応じて名声 約+2.8 · 士気 +4","美しさに応じて名声 約+3.6 · 士気 +5"],
    fx:[null,G=>{const r=+(.8*beautyMul(G)).toFixed(1);G.rep+=r;return `撮影チームがジムの美しさをほめた、名声さらに +${r}`;},
        G=>{const r=+(1.6*beautyMul(G)).toFixed(1);G.rep+=r;roster(G).forEach(f=>f.morale=clamp(f.morale+1,0,100));return `全国放送に登場、名声さらに +${r}`;}]}};
const actTier=(G,k)=>{const T=ACT_TIERS[k];if(!T||!G)return 0;const lv=campLevel(G);let t=0;T.lv.forEach((L,i)=>{if(lv>=L)t=i;});return t;};
for(const [k,T] of Object.entries(ACT_TIERS)){const A=CAMP_ACTIONS[k];if(!A)continue;
  Object.defineProperty(A,"name",{get(){const t=typeof G!=="undefined"&&G?actTier(G,k):0;return T.n[t]+(t?` （段階 ${t+1})`:"");},configurable:true});
  Object.defineProperty(A,"desc",{get(){const t=typeof G!=="undefined"&&G?actTier(G,k):0,nx=T.lv[t+1];return T.d[t]+(nx?` · ジム Lv.${nx} で次の段階`:"");},configurable:true});}
{const _ca=doCampAction;doCampAction=function(G,k){const note=_ca.apply(this,arguments);if(note==null)return note;
  const T=ACT_TIERS[k],t=actTier(G,k);if(!T||!t||!T.fx[t])return note;let x="";try{x=T.fx[t](G)||"";}catch(e){console.error(e);}return x?`${note} · ${x}`:note;};}

/* ---- the camp path: what each level needs and opens ---- */
const CAMP_STAGE=[null,
  {area:"地区大会",ev:"ご近所さん、お店、ジム周辺の子どもたち",world:"地区レベルの試合"},
  {area:"郡大会",ev:"地元テレビ、常連のムエタイファン、バズった動画",world:"郡レベルの試合"},
  {area:"県",ev:"県知事のジム訪問、県のスポンサー、ライバルの視察",world:"県チャンピオン決定戦"},
  {area:"県の優秀ジム",ev:"地方のスカウト、ドキュメンタリー、海外からの団体ツアー",world:"県外でも知られる存在に"},
  {area:"北部",ev:"ナショナルチームのコーチ、バンコクの大手ジム、海外の記者",world:"地方レベルの招待を受けられる"}];
/* v1.91.498 (Man: "ตัวหนังสือเยอะ รกมาก"): progress bars and short chips instead of sentences; only the next level is open, the rest fold into one line each */
const gBar=(v,max)=>{const ok=v>=max;return `<span class="gbar ${ok?"ok":""}"><i style="width:${Math.min(100,Math.round(v/max*100))}%"></i></span><b class="gnum ${ok?"ok":""}">${ok?"✓":`${Math.floor(v)}/${max}`}</b>`;};
const gChips=a=>a.length?`<div class="gchips">${a.map(x=>`<span class="gchip">${x}</span>`).join("")}</div>`:"";
function lvOpens(L){return [...Object.entries(ACT_TIERS).flatMap(([k,T])=>T.lv.map((x,i)=>i&&x===L?"🎯 "+T.n[i]:null).filter(Boolean)),
  ...Object.entries(CAMP_ACTIONS).filter(([k,a])=>a.clv===L).map(([k,a])=>"🎯 "+a.name),
  ...Object.entries(FACILITIES).filter(([k,F])=>F.req&&F.req.lv===L).map(([k,F])=>"🏗️ "+F.name),
  ...Object.entries(STAFF).filter(([k,S])=>S.req&&S.req.lv===L).map(([k,S])=>"👤 "+S.name),
  ...Object.entries(FAC_LV_GATE).flatMap(([k,g])=>g.filter(([f,n])=>n===L).map(([f])=>`🏗️ ${FACILITIES[k].name} ${f+1}+`)),
  ...(SPB_SLOTS[L]>SPB_SLOTS[L-1]?[`🤝 スポンサー ${SPB_SLOTS[L]} 枠`]:[])];}
const lvPerks=L=>[L>1?`月謝 +${Math.round((CAMP_LV_FEE[L]-1)*100)}%`:"通常の月謝",`アシスタント ${CAMP_LV_STAFF[L]}人`,...(CAMP_LV_UPKEEP[L]?[`維持費 ${fmt(CAMP_LV_UPKEEP[L])}`]:[])];
function campPathHTML(){const lv=campLevel(G),t=facTotal(G),rep=Math.max(G.rep||0,G.repBest||0),b=bty(G),nx=lv<CAMP_LV_MAX?lv+1:null;
  const dots=Array.from({length:CAMP_LV_MAX},(_,i)=>`<i class="${i<lv?"on":""}"></i>`).join("");
  const next=nx?`<section class="gnext px" style="background-image:linear-gradient(90deg,rgba(20,16,32,.97) 0%,rgba(20,16,32,.9) 55%,rgba(20,16,32,.35) 100%),url(${ASSET}gym${nx}.webp)"><h4>Lv.${nx} ${CAMP_LV_NAME[nx]}へ</h4>
     <div class="greq"><span>🏗️ アップグレード</span>${gBar(t,CAMP_LV_STEPS[nx])}${CAMP_LV_REP[nx]?`<span>⭐ 名声</span>${gBar(rep,CAMP_LV_REP[nx])}`:""}${CAMP_LV_BEAUTY[nx]?`<span>🧹 美しさ</span>${gBar(b,CAMP_LV_BEAUTY[nx])}`:""}</div>
     <small class="glbl">解放条件</small>${gChips([...lvPerks(nx).slice(0,1),...lvOpens(nx)])}</section>`:`<p class="meta center">今のところ最高レベルのジム</p>`;
  const rows=Array.from({length:CAMP_LV_MAX},(_,i)=>i+1).map(L=>`<details class="glv ${L===lv?"now":L<lv?"done":"lock"}"><summary><i class="gthumb" style="background-image:url(${ASSET}gym${L}.webp)"></i><b>Lv.${L}</b> ${CAMP_LV_NAME[L]}<span>${L<lv?"✓":L===lv?"いま":"🔒"}</span></summary>${gChips([...lvPerks(L),...lvOpens(L)])}</details>`).join("");
  return `<h2>ジムの道のり</h2><div class="ghead"><span class="gdots">${dots}</span><b>Lv.${lv} ${CAMP_LV_NAME[lv]}</b></div>${gChips(lvPerks(lv))}
   <div class="gbeauty"><span>🧹 ジムの美しさ</span><span class="pips">${Array.from({length:10},(_,i)=>`<i class="${i<b?"on":""}"></i>`).join("")}</span><b>${b}/10</b></div>
   ${next}<div class="glvs">${rows}</div><button class="btn primary" data-act="gofac">ジムをアップグレード ▸</button>`;}

/* ---- stage events: who comes knocking depends on how far the camp's name reaches (Lv.2–5) — each can come back a year later, never two years running ---- */
const bty=G=>(G.camp&&G.camp.beauty)||0;
const STAGE_EVENTS=[
 {id:"sg_messy",lv:2,from:6,to:46,need:G=>bty(G)<=3,bg:"camp_day",steps:[
  {n:"nar",t:"ある保護者が子どもの手を引いてジムの前に来た。古い木材の山と破れたサンドバッグを見て、足を止める"},
  {n:"npc",who:"男の子の母親",t:"あの…このジム、本当に教室やってるんですよね？看板のペンキがはげて読めなくて"},
  {n:"coach",t:G=>`${ME(G)} 人はムエタイより先にジムの見た目を見るんだ。こんな散らかったジムに、誰が子どもを預ける`},
  {choice:[{t:"今すぐジムじゅうを片づける（−฿1,500 · 美しさ +2）",fx:G=>{G.cash-=1500;G.camp.beauty=Math.min(10,bty(G)+2);tire(G,3);},then:[{n:"nar",t:"ジムのみんなで掃除して看板を塗り直した。男の子はその日の午後から入門した"},{n:"kati",f:"happy",l:"train",t:"ジムがずっと居心地よくなりましたね。なんでもっと早くやらなかったんだろう"}]},
   {t:"あとでやる。今は練習が大事",fx:G=>{G.rep=Math.max(0,G.rep-.5);},then:[{n:"nar",t:"男の子の母親は子どもを連れて、来た道を帰っていった"},{n:"coach",t:"…練習生を1人逃したな"}]}]}]},
 {id:"sg_governor",lv:3,from:10,to:44,need:G=>true,bg:"camp",steps:[
  {n:"nar",t:"県の旗をつけた黒いバンがジムの前に止まった。秘書が分厚いファイルを持って先に歩いてくる"},
  {n:"npc",who:"県知事秘書",t:"来週、知事が県の名を上げたムエタイジムを視察に来られます。準備の具合を拝見させてください"},
  {n:"coach",t:G=>bty(G)>=6?"うちのジムはきれいで、客を迎える用意はできている。盛大にもてなしてもいいし、普段の練習日を見てもらってもいい":"うちのジムはまだあまり片づいていない。もてなすなら大掃除が必要だ"},
  {choice:[{t:"盛大な歓迎会を開く（−฿5,000 · ジムの美しさに応じて名声）",fx:G=>{G.cash-=5000;G.rep+=bty(G)>=6?3:1.5;tire(G,5);},then:[{n:"nar",t:G=>bty(G)>=6?"知事はほめっぱなし。その日の夕方には県のページにジムの写真が載った":"会は無事に終わったが、カメラマンは古い倉庫のあたりを撮らないようにしていた"}]},
   {t:"いつもの練習日を見てもらう",fx:G=>{G.rep+=1;roster(G).forEach(f=>add(G,f.id,"trust",2));},then:[{n:"npc",who:"県知事",t:"こういうのが見たかったんですよ。本物の汗、本物のグローブの音"},{n:"kati",f:"happy",l:"train",t:"知事さん、わたしにミットを持ってください！"}]}]}]},
 {id:"sg_rivalvisit",lv:3,from:8,to:44,need:G=>true,bg:"gym",steps:[
  {n:"nar",t:"別の郡のジムのトレーナーが練習の見学を申し込んできた。手には小さなメモ帳"},
  {n:"npc",who:"別の郡のジムのトレーナー",t:"シリチャイジムは選手を早く強くすると聞きました。一日だけ練習のやり方を見せてもらえませんか"},
  {n:"coach",t:"見せれば、向こうは確実に何かを持ち帰る。だがムエタイの世界は分け合うことで大きくなるもんだ"},
  {choice:[{t:"ジムを全部見せる（名声 +1.5）",fx:G=>{G.rep+=1.5;},then:[{n:"npc",who:"別の郡のジムのトレーナー",t:"こんなに気前がいいなんて。県じゅうに伝えますよ"}]},
   {t:"ウォームアップだけ見せて、本練習はこっそり（士気 +3）",fx:G=>{roster(G).forEach(f=>f.morale=clamp(f.morale+3,0,100));},then:[{n:"kati",f:"happy",l:"train",t:"わたしの秘密の技は、まだ秘密です！"}]}]}]},
 {id:"sg_schoolsafe",lv:3,from:6,to:40,need:G=>true,bg:"hall",steps:[
  {n:"nar",t:"県立学校の校長先生から電話。女子生徒200人に護身術のムエタイを教えに来てほしいという"},
  {n:"coach",t:"この仕事は金にならん。だが県じゅうの人の心をつかめる。うちの選手は少し疲れるがな"},
  {choice:[{t:"一日かけて教えに行く（名声 +2 · 全員の疲労 +8）",fx:G=>{G.rep+=2;tire(G,8);},then:[{n:"kati",f:"happy",l:"train",t:"子どもたち、ガードができるようになりました！帰りにはサインをもらいに走ってきた子もいたんですよ"}]},
   {t:"クルー・デーンだけを行かせる（名声 +1）",fx:G=>{G.rep+=1;},then:[{n:"coach",t:"200人…クルーの声が3日出なかった"}]}]}]},
 {id:"sg_scout",lv:4,from:12,to:44,need:G=>roster(G).length>=2,bg:"gym",steps:[
  {n:"nar",t:"キャップをかぶった男が、2日前から練習場の後ろで黙って座っている。3日目、近づいてきて名刺を差し出した"},
  {n:"npc",who:"地方大会のスカウト",t:"北部じゅうのムエタイを見てきましたが、ここまで真剣に練習するジムはなかなかない。あなたの選手のミット打ちを一人、見せてもらえますか"},
  {inject:G=>{const R=roster(G).slice().sort((a,b)=>(b.lvl||0)-(a.lvl||0)).slice(0,2);if(R.length<2)return [];
    return [{choice:R.map(f=>({t:`${f.name}がミット打ちを披露`,fx:G=>{G.rep+=2;add(G,f.id,"morale",8);add(G,f.id,"trust",3);},then:[{n:"npc",who:"地方大会のスカウト",t:`${f.name}…名前は控えました。近いうちに大舞台で会えるでしょう`}]}))}];}}]},
 {id:"sg_documentary",lv:4,from:6,to:46,need:G=>true,bg:"camp",steps:[
  {n:"nar",t:"バンコクのドキュメンタリーチームがカメラをかついでやって来た。「北部の女子ムエタイジム」を撮るつもりだ"},
  {n:"npc",who:"ドキュメンタリー監督",t:G=>bty(G)>=7?"ジムの光がすごくきれいです。演出なしで、どこからでも撮れますね":"すみません…撮れない場所もありそうです。先に片づけていただけると助かります"},
  {choice:[{t:"ありのままを撮ってもらう",fx:G=>{G.rep+=bty(G)>=7?3:1.5;},then:[{n:"nar",t:G=>bty(G)>=7?"ドキュメンタリーが放送され、練習日のジムの映像が全国でシェアされた":"ドキュメンタリーが放送された。選手はほめられたが、ジムの映像はほとんどカットされていた"}]},
   {t:"片づけに1日もらう（−฿3,000 · 美しさ +1）",fx:G=>{G.cash-=3000;G.camp.beauty=Math.min(10,bty(G)+1);G.rep+=bty(G)>=7?3:2;tire(G,3);},then:[{n:"kati",f:"happy",l:"train",t:"ベルトの棚、顔が映るくらい磨きました"}]}]}]},
 {id:"sg_tourgroup",lv:4,from:6,to:46,need:G=>true,bg:"camp",steps:[
  {n:"nar",t:"2階建てバスがジムの前に止まった。外国人観光客30人が、カメラと市場で買ったばかりのモンコンを頭につけて降りてきた"},
  {n:"npc",who:"ツアーガイド",t:"お客さんたちは本物のワイクルーとムエタイの型を習いたいそうです。料金は惜しみません"},
  {n:"coach",t:"ちゃんと正しく教えろよ。ムエタイは蹴って殴るだけじゃない。ワイクルーが心だ"},
  {choice:[{t:"一日かけてワイクルーと型を教える（ジムの美しさに応じて収入 · 疲労 +10）",fx:G=>{const c=Math.round(10000*beautyMul(G)/100)*100;G.cash+=c;G.rep+=1;tire(G,10);},then:[{n:"nar",t:"夕方、団体全員が広場の真ん中でそろってワイクルーを舞った。古いスピーカーから流れるピーチャワーの音が路地じゅうに響く"}]},
   {t:"半分だけ受け入れて、丁寧に教える（名声 +1.5 · 疲労 +4）",fx:G=>{G.cash+=4000;G.rep+=1.5;tire(G,4);},then:[{n:"kati",f:"happy",l:"train",t:"スペインから来たおばさまが、わたしと写真を10枚も撮ってくれたんですよ"}]}]}]},
 {id:"sg_national",lv:5,from:10,to:44,need:G=>true,bg:"gym",steps:[
  {n:"nar",t:"ナショナルチームのコーチが予告なしにやって来て、スポットライトの下、リングのそばで黙って練習を見ていた"},
  {n:"npc",who:"ナショナルチームのコーチ",t:"シリチャイジムの名前はあちこちの会場で聞いていました。今日この目で見ましたよ。あなたの練習の仕組みはバンコクのジムに負けていない"},
  {n:"coach",t:"…ワシが生きているうちに、こんな言葉を聞けるとはな"},
  {choice:[{t:"うちの選手の弱点を見てほしいと頼む（全員の経験値 +30）",fx:G=>{roster(G).forEach(f=>gainXP(G,f,30));},then:[{n:"npc",who:"ナショナルチームのコーチ",t:"疲れると左のガードが下がる。全員だ。ここを直せば勝ちは半分増える"}]},
   {t:"ジムのみんなと夕食をどうぞと誘う（名声 +2 · 士気 +5）",fx:G=>{G.rep+=2;roster(G).forEach(f=>f.morale=clamp(f.morale+5,0,100));},then:[{n:"kati",f:"happy",l:"train",t:"ナショナルチームのコーチ、デーンおばさんのカオソーイを2杯も食べたんですよ！"}]}]}]},
 {id:"sg_bigcamp",lv:5,from:12,to:44,need:G=>roster(G).length>=3,bg:"camp",steps:[
  {n:"nar",t:"バンコクの有名ムエタイジムの経営者が、ぴしっとしたスーツと契約書のファイルを持ってやって来た"},
  {n:"npc",who:"バンコクのジム経営者",t:"シリチャイジムと提携したいと考えています。あなたの選手をバンコクに練習交流に出してもいいし、ジム名の権利を売っていただいてフランチャイズにしても構いません"},
  {n:"coach",t:"シリチャイの名前は売り物じゃない。だが練習交流の話は考える価値があるな"},
  {choice:[{t:"すべて断る。シリチャイはここのものだ（全員の信頼 +4）",fx:G=>{roster(G).forEach(f=>add(G,f.id,"trust",4));G.rep+=.5;},then:[{n:"kati",f:"happy",l:"train",t:"そう答えるって、わかってました！"}]},
   {t:"1週間の練習交流だけ受ける（+฿15,000 · 経験値 +20 · 疲労 +10）",fx:G=>{G.cash+=15000;roster(G).forEach(f=>gainXP(G,f,20));tire(G,10);},then:[{n:"coach",t:"向こうのやり方を学んでこい。だが自分の家がどこか忘れるなよ"}]}]}]},
 {id:"sg_foreignpress",lv:5,from:6,to:46,need:G=>true,bg:"camp",steps:[
  {n:"nar",t:"海外のスポーツ記者が「北部でいちばん有名な女子ムエタイジム」を取材に来た。通訳を1人連れている"},
  {n:"npc",who:"海外の記者",t:"What makes Muay Thai different from other combat sports?"},
  {choice:[{t:"ワイクルーとムエタイの敬意について話す（名声 +3）",fx:G=>{G.rep+=3;},then:[{n:"nar",t:"シリチャイジムのワイクルーの記事が6か国語に翻訳された"}]},
   {t:"ジムの選手に自分の話をしてもらう（全員の士気 +6 · 名声 +2）",fx:G=>{G.rep+=2;roster(G).forEach(f=>f.morale=clamp(f.morale+6,0,100));},then:[{n:"kati",f:"happy",l:"train",t:"わたし、英語は3文しか話せないんです。でも全部わかったって言ってくれました"}]}]}]},
 {id:"sg_showcase",lv:5,from:8,to:46,need:G=>bty(G)>=8,bg:"camp",steps:[
  {n:"nar",t:"毎週日曜、ジムの前で写真を撮る人がいる。トロフィールームを見るためだけに県外から車で来る人まで"},
  {n:"coach",t:G=>`${ME(G)} うちのジムはきれいすぎて観光地になっちまった。ちゃんと見学を受け付けるか`},
  {choice:[{t:"毎週日曜にトロフィールームを公開（+฿3,000 · 毎週少し収入 · 名声 +1）",fx:G=>{G.cash+=3000;G.rep+=1;G.flags.campTour=1;},then:[{n:"kati",f:"happy",l:"train",t:"わたしがガイドします！トロフィーの歴史、全部知ってますから"}]},
   {t:"ジムは練習の場所だけにする（全員の士気 +4）",fx:G=>{roster(G).forEach(f=>f.morale=clamp(f.morale+4,0,100));},then:[{n:"coach",t:"それもいい。静かなムエタイジムにはそれなりの味がある"}]}]}]}];
const sgSeen=(G,e)=>{const y=(G.seenY||{})[e.id];return y!=null&&(G.season||1)-y<2;};
const sgReady=G=>!G.casual&&!G.ended?STAGE_EVENTS.filter(e=>campLevel(G)>=e.lv&&!sgSeen(G,e)&&G.week>=e.from&&G.week<=e.to&&e.need(G)&&!(typeof awaySpeaks==="function"&&awaySpeaks(G,e.steps))):[];
{const _we=weeklyExtra;weeklyExtra=function(done){try{if(G&&!G.casual){const L=sgReady(G),since=gameWeek(G)-(G.sgAbs||0),sinceD=gameWeek(G)-(G.lastDilemma||0),rng=mulberry32(G.seed+G.week*733+(G.season||1)*17);
  if(L.length&&since>=4&&sinceD>=2&&rng()<.45){const e=L[Math.floor(rng()*L.length)];G.seenY=G.seenY||{};G.seenY[e.id]=G.season||1;G.sgAbs=gameWeek(G);G.lastDilemma=gameWeek(G);
    playScene([{n:"nar",t:"よし。ポイントを絞って練習すれば、すぐ上がる"},...e.steps],done,{bg:e.bg,look:"train"});return;}}}catch(err){console.error(err);}return _we.apply(this,arguments);};}

/* ---- Lv.5: the camp opens its trophy room to visitors (chosen in the "showcase" event) ---- */
function tourWeek(G){if(!G.flags||!G.flags.campTour||G.casual)return;const c=Math.round((600+150*Math.min(8,(G.season||1)-1))*beautyMul(G)/100)*100;G.cash+=c;G.tourSum=(G.tourSum||0)+c;
  if(gameWeek(G)%4===0){G.log.push(`ジム見学、この4週間で ฿${G.tourSum.toLocaleString()}`);G.tourSum=0;}}
{const _wt=weekTrain;weekTrain=function(G){const r=_wt.apply(this,arguments);try{spbWeek(G);tourWeek(G);}catch(e){console.error(e);}return r;};}
{const _ca=doCampAction;doCampAction=function(G,k){const n=_ca.apply(this,arguments);if(n!=null&&(k==="clip"||k==="live"||k==="media"))G.spMedia=gameWeek(G);return n;};}
/* what the next camp level still needs, in one short line */
function campNextText(lv){if(lv>=CAMP_LV_MAX)return "";const L=lv+1,t=facTotal(G),rep=Math.max(G.rep||0,G.repBest||0),b=bty(G),m=[];
  if(t<CAMP_LV_STEPS[L])m.push(`あと ${CAMP_LV_STEPS[L]-t} 回アップグレード`);if(rep<CAMP_LV_REP[L])m.push(`名声あと ${Math.ceil(CAMP_LV_REP[L]-rep)}`);if(b<CAMP_LV_BEAUTY[L])m.push(`美しさ あと ${CAMP_LV_BEAUTY[L]-b}`);
  return `${m.join(" · ")} でLv.${L}`;}

/* ---- more to do at a bigger camp: four activities that open at Lv.4–5 ---- */
const lvLock=L=>G=>campLevel(G)<L?`ジム Lv.${L}`:"";
Object.assign(CAMP_ACTIONS,{
  bootcamp:{name:"週末の合宿",desc:"全員の経験値 +40 · 疲労 +12",cost:2000,clv:4,lk:lvLock(4)},
  coachclinic:{name:"新人トレーナー講座を開く",desc:"฿5,000 · 名声 +0.5 · 疲労 +4",cost:0,clv:4,lk:lvLock(4)},
  charity:{name:"学校のためのチャリティー興行",desc:"名声 +2.5 · 士気 +5 · 疲労 +6",cost:3000,clv:5,lk:lvLock(5)},
  spa:{name:"チーム全員でハーブスパ",desc:"疲労 −20 · 士気 +5",cost:4000,clv:5,lk:lvLock(5)}});
{const _ca=doCampAction;doCampAction=function(G,k){const n=_ca.apply(this,arguments);if(n==null)return n;const R=roster(G);
  if(k==="bootcamp"){R.forEach(f=>{gainXP(G,f,40);f.fatigue=clamp(f.fatigue+12,0,100);});return "丸2日、誰も休めなかった。全員の経験値 +40";}
  if(k==="coachclinic"){G.cash+=5000;G.rep+=.5;R.forEach(f=>f.fatigue=clamp(f.fatigue+4,0,100));return "3つの郡のトレーナーがメモを取りに来た。฿5,000 · 名声 +0.5";}
  if(k==="charity"){G.rep+=2.5;R.forEach(f=>{f.morale=clamp(f.morale+5,0,100);f.fatigue=clamp(f.fatigue+6,0,100);});return "収益はすべて郡の学校へ。名声 +2.5 · 士気 +5";}
  if(k==="spa"){R.forEach(f=>{f.fatigue=clamp(f.fatigue-20,0,100);f.morale=clamp(f.morale+5,0,100);});return "チーム全員でハーブボール。疲労 −20";}
  return n;};}

/* ---- activities sheet: grouped, folded, one short effect per row ---- */
const ACT_GRP=[["train","🥊","練習",["drum","run","spar","trail","tape","ramfuk","bootcamp"]],
  ["money","💰","お金を稼ぐ",["class","somtam","live","ladies","kids","stall","tourist","fightnight","coachclinic"]],
  ["fame","📣","名声",["promo","clip","media","mask","charity"]],
  ["care","🌿","回復とジムの手入れ",["rest","repair","merit","massage","clinicday","waikhru","spa"]]];
const actShort=a=>{const p=String(a.desc||"").split(" · ");return (/^มินิเกม/.test(p[0])&&p[1]?p[1]:p[0]).replace(/^ได้ /,"");};
const actStars=(G,k)=>{const T=ACT_TIERS[k];if(!T)return "";const t=actTier(G,k);return `<span class="astars">${"★".repeat(t+1)}${"☆".repeat(T.lv.length-1-t)}</span>`;};
/* v1.91.514 (Man: "the activities sheet changed too much — I can't see them all; grouping is fine but fold it, put the 4–6 I use most on top,
   give them the pixel frame again (they look unpressable), and minigames get their minigame frame like before"):
   top = the activities this camp did most recently (up to 6; first weeks: a starter set), then every group folded (tap to open), all as pixel .actbtn cards */
const ACT_START=["class","rest","drum","promo","run","merit"];
{const _cah=campActsHTML;campActsHTML=function(){if(UI.modal&&UI.modal.pick)return _cah.apply(this,arguments);
  const vis=([k,a])=>a&&!a.hidden&&!(a.yt&&!ytIn(G,a.yt));const all=Object.entries(CAMP_ACTIONS).filter(vis),openN=all.filter(([k,a])=>!campActLocked(G,a)).length;
  const known=new Set(ACT_GRP.flatMap(g=>g[3])),extra=all.filter(([k])=>!known.has(k)).map(([k])=>k);
  const groups=[...ACT_GRP,...(extra.length?[["etc","✨","特別",extra]]:[])];const opn=UI.actGrp||null;
  const card=([k,a])=>{const lock=campActLocked(G,a),poor=a.cost>0&&G.cash<a.cost;return `<button class="actbtn ${lock?"lockd":""} ${a.mg&&!lock?"mg":""}" data-act="campick" data-v="${k}" ${lock||G.campUsed||poor?"disabled":""}>${a.mg&&!lock?`<span class="mgtag">${JOY_PX}MINIGAME</span>`:""}
     <b>${(ACT_TIERS[k]?ACT_TIERS[k].n[actTier(G,k)]:a.name)} ${actStars(G,k)}</b><small>${lock?`🔒 ${lock}`:(typeof actGive==="function"&&actGive(k))||actShort(a)}${a.cost&&!lock?` · <span class="goldt">${fmt(a.cost)}</span>`:""}</small></button>`;};
  const ok=k=>{const a=CAMP_ACTIONS[k];return a&&vis([k,a])&&!campActLocked(G,a);};
  const hist=(G.actHist||[]).filter(ok),top=[...hist,...ACT_START.filter(k=>ok(k)&&!hist.includes(k))].slice(0,6);
  const sec=groups.map(([g,ic,n,keys])=>{const L=keys.map(k=>[k,CAMP_ACTIONS[k]]).filter(([k,a])=>a&&vis([k,a])),op=L.filter(([k,a])=>!campActLocked(G,a)),lk=L.filter(([k,a])=>campActLocked(G,a));if(!L.length)return "";
    return `<details class="agrp" data-grp="${g}" ${opn===g?"open":""}><summary><span>${ic} ${n}</span><small>${op.length}/${L.length}</small></summary><div class="acts">${op.map(card).join("")}${lk.slice(0,1).map(card).join("")}</div></details>`;}).join("");
  /* v1.91.516: a new camp has only a handful open — show them all, plus the next one, with no folded groups */
  if(typeof lean2==="function"&&lean2()&&(G.season||1)===1&&G.week<=8){const op=all.filter(([k,a])=>!campActLocked(G,a)&&k!=="rest"),nx=all.filter(([k,a])=>campActLocked(G,a)&&w1Of(G,a)>G.week).sort((x,y)=>w1Of(G,x[1])-w1Of(G,y[1]))[0];
    return `<h2>ジムの活動</h2><p class="meta">週に1つ選べます</p><div class="acts">${[...op,["rest",CAMP_ACTIONS.rest],...(nx?[nx]:[])].map(card).join("")}</div>`;}
  return `<h2>ジム活動</h2><div class="ahead"><small>週に1つ選べる</small><span class="gbar"><i style="width:${Math.round(openN/all.length*100)}%"></i></span><small>解放済み ${openN}/${all.length}</small></div>
    ${top.length?`<h4 class="agtop">${hist.length?"よく使う":"おすすめ"}</h4><div class="acts">${top.map(k=>card([k,CAMP_ACTIONS[k]])).join("")}</div>`:""}
    <h4 class="agtop">すべて <small>カテゴリをタップ</small></h4>${sec}`;};}
{const _da=doCampAction;doCampAction=function(G,k){const n=_da.apply(this,arguments);if(n!=null&&G&&k){G.actHist=[k,...(G.actHist||[]).filter(x=>x!==k)].slice(0,8);}return n;};}
document.addEventListener("toggle",e=>{const d=e.target;if(d&&d.classList&&d.classList.contains("agrp")&&typeof UI!=="undefined"){if(d.open){UI.actGrp=d.dataset.grp;document.querySelectorAll("details.agrp[open]").forEach(x=>{if(x!==d)x.open=false;});}else if(UI.actGrp===d.dataset.grp)UI.actGrp=null;}},true);
{const _cp=ACT.campick;ACT.campick=function(d){try{const g=ACT_GRP.find(x=>x[3].includes(d.v));if(g&&G)G.lastActGrp=g[0];}catch(e){}return _cp.apply(this,arguments);};}

/* ================= v1.91.499 (Man 16 ธ.ค.: "อยากให้หลากหลาย ผู้เล่นต้องเลือกว่าจะรับเจ้าไหน มีดีมีเสีย") — the sponsor board =================
   slots: Lv.3 1 · Lv.4 2 · Lv.5 3 · each season 4 offers drawn from 8 sponsors (by reputation) · a deal runs the season and pays every 4 weeks
   if its condition holds; miss twice and the sponsor walks (reputation −1). No real brands. */
const SPB_SLOTS=[0,0,0,1,2,3];
const spbDev=()=>typeof location!=="undefined"&&/spdev/.test(location.hash||"");
const spbSlots=G=>spbDev()?3:SPB_SLOTS[campLevel(G)]||0;
const spbRec=G=>roster(G).reduce((a,f)=>{const r=f.rec||{};a.w+=r.w||0;a.n+=(r.w||0)+(r.l||0)+(r.d||0);return a;},{w:0,n:0});
const SPB={
 khaosoi:{n:"市場前のカオソーイ屋",ic:"🍜",rep:0,pay:1500,cat:"food",gain:["少額だが確実","毎週全員の疲労 −2"],cost:["条件なし"],ok:()=>true,wk:G=>roster(G).forEach(f=>f.fatigue=clamp(f.fatigue-2,0,100))},
 otop:{n:"トンケーオ村の織物",ic:"🧵",rep:0,pay:1000,clean:1,gain:["4週ごとに名声 +0.5","観光客が20%多く払う"],cost:["いちばん少額"],ok:()=>true,pd:G=>{G.rep+=.5;}},
 energy:{n:"ドリンク「鉄の拳」",ic:"⚡",rep:30,pay:4500,cat:"food",gain:["高額"],cost:["4週ごとに動画、ライブ、取材のどれか","ほかの飲食店とは契約できない"],ok:G=>gameWeek(G)-((G.spMedia)||-99)<4},
 sportswear:{n:"スポーツウェア「ランナー・ファイト」",ic:"👕",rep:30,pay:2500,gain:["練習効果 +3%"],cost:["支払日にジムの美しさ7以上"],ok:G=>bty(G)>=7,train:.03},
 fuel:{n:"ガソリンスタンド「ヒョウ・オイル」",ic:"⛽",rep:30,pay:2500,gain:["試合ごとに交通費 ฿500"],cost:["4週ごとにCM撮影、全員の疲労 +6"],ok:()=>true,pd:G=>roster(G).forEach(f=>f.fatigue=clamp(f.fatigue+6,0,100)),fight:(G,n)=>{G.cash+=500*n;}},
 gold:{n:"金の店「トーンディー・シーウィエン」",ic:"💰",rep:0,pay:0,gain:["勝利ごとに ฿3,000"],cost:["固定収入なし、負けたら何もなし"],ok:()=>true,win:(G,n)=>{G.cash+=3000*n;}},
 tv:{n:"チャンネル「ムエタイTV」",ic:"📺",rep:45,pay:4000,clean:1,gain:["高額","毎週名声 +0.3"],cost:["4週ごとに3試合以上"],ok:(G,S)=>spbRec(G).n-(S.n0||0)>=3,wk:G=>{G.rep+=.3;}},
 helmet:{n:"金ヘルメット・グループ",ic:"⛑️",rep:0,pay:7000,dirty:1,gain:["いちばん高額"],cost:["4週ごとに名声 −1","4週ごとに全員の信頼 −1","クリーンなスポンサーは声をかけてこない"],ok:()=>true,pd:G=>{G.rep=Math.max(0,G.rep-1);roster(G).forEach(f=>add(G,f.id,"trust",-1));}}};
const spbState=G=>{const S=G.spb=G.spb||{};if(S.season!==(G.season||1)){S.season=G.season||1;S.deals=(S.deals||[]).filter(d=>d.keep);S.offers=null;}return S;};
const spbHas=(G,k)=>(spbState(G).deals||[]).some(d=>d.k===k);
function spbBlocked(G,k){const D=SPB[k],deals=spbState(G).deals||[];if(D.clean&&deals.some(d=>SPB[d.k]&&SPB[d.k].dirty))return "金ヘルメットと関わらない";if(D.dirty&&deals.some(d=>SPB[d.k]&&SPB[d.k].clean))return "クリーンなスポンサーが承知しない";
  if(D.cat&&deals.some(d=>d.k!==k&&SPB[d.k]&&SPB[d.k].cat===D.cat))return "同じ分野のスポンサーとかぶる";return "";}
function spbOffers(G){const S=spbState(G);if(!S.offers){const rep=Math.max(G.rep||0,G.repBest||0),pool=Object.keys(SPB).filter(k=>rep>=SPB[k].rep),rng=mulberry32((G.seed||1)+(G.season||1)*977);
  const a=pool.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}S.offers=a.slice(0,4);}return S.offers;}
const spbTrain=G=>!G||!G.spb?0:(spbState(G).deals||[]).reduce((s,d)=>s+((SPB[d.k]&&SPB[d.k].train)||0),0);
function spbWeek(G){if(!G||G.casual||!G.spb)return;const S=spbState(G),now=gameWeek(G),rec=spbRec(G);
  for(const d of (S.deals||[]).slice()){const D=SPB[d.k];if(!D)continue;if(D.wk)D.wk(G,d);
    const nw=rec.w-(d.w||0),nn=rec.n-(d.nAll||0);if(nw>0&&D.win)D.win(G,nw);if(nn>0&&D.fight)D.fight(G,nn);d.w=rec.w;d.nAll=rec.n;
    if(now-d.abs>=4){d.abs=now;if(D.ok(G,d)){const c=D.pay*4;if(c){G.cash+=c;G.log.push(`${D.ic} ${D.n} 支払い ฿${c.toLocaleString()}`);}if(D.pd)D.pd(G,d);d.miss=0;}
      else{d.miss=(d.miss||0)+1;if(D.pd&&D.dirty)D.pd(G,d);G.log.push(`${D.ic} ${D.n} 今回は支払いなし：${D.cost[0]}`);if(d.miss===1&&typeof addMail==="function")addMail(G,{kind:"spb",from:D.n,title:"注意：まだスポンサーの条件を満たしていない",body:`今回はまだ条件を満たしていないので支払いはしません「${D.cost[0]}」次回も満たしていなければ、契約を打ち切らせていただきます`});if(d.miss>=2){S.deals=S.deals.filter(x=>x!==d);G.rep=Math.max(0,G.rep-1);G.log.push(`${D.ic} ${D.n} が契約を打ち切った。名声 −1`);}}
      d.n0=rec.n;}}}
function spbCard(G,k,mode){const D=SPB[k],S=spbState(G),deal=(S.deals||[]).find(d=>d.k===k),bl=deal?"":spbBlocked(G,k),full=(S.deals||[]).length>=spbSlots(G);
  const st=deal?(D.ok(G,deal)?`<span class="spst ok">✓ 条件クリア</span>`:`<span class="spst no">⚠ 未達成</span>`):"";
  return `<div class="spb px ${deal?"on":""} ${D.dirty?"dirty":""}"><div class="spbh"><i>${D.ic}</i><b>${D.n}</b>${D.pay?`<span class="num pos">฿${(D.pay*4).toLocaleString()}<small>/4週</small></span>`:""}</div>
   <div class="gchips">${D.gain.map(x=>`<span class="gchip spg">+ ${x}</span>`).join("")}${D.cost.map(x=>`<span class="gchip spc">− ${x}</span>`).join("")}</div>
   <div class="spbf">${st}${deal?`<button class="btn sm ghost" data-act="spbdrop" data-v="${k}">契約を解除</button>`:bl?`<span class="spst no">${bl}</span>`:`<button class="btn sm gold" data-act="spbsign" data-v="${k}" ${full?"disabled":""}>契約する</button>`}</div></div>`;}
function spbHTML(){const S=spbState(G),sl=spbSlots(G),deals=S.deals||[],offers=spbOffers(G).filter(k=>!deals.some(d=>d.k===k));
  return `<h2>スポンサーボード</h2><div class="ahead"><small>スポンサー枠</small><span class="gdots">${Array.from({length:3},(_,i)=>`<i class="${i<deals.length?"on":i<sl?"":"lk"}"></i>`).join("")}</span><small>${deals.length}/${sl} · 今シーズン</small></div>
   ${deals.length?`<h4 class="agh"><span>🏠 ジムの契約</span><small>シーズン終了まで</small></h4>${deals.map(d=>spbCard(G,d.k)).join("")}`:""}
   <h4 class="agh"><span>🏠 ジムのスポンサー · 今シーズンのオファー</span><small>${offers.length} 社</small></h4>${offers.map(k=>spbCard(G,k)).join("")||`<p class="meta">来シーズンは新しいオファーが来る</p>`}
   <div class="ctip"><img src="${faceSrc("coach")}" alt=""><span><b>クルー・デーン：</b>金が多いほど引き換えも大きい。うちのジムが本当にできるものを選べ</span></div>`;}
Object.assign(ACT,{spopen:()=>{if(!spbSlots(G))return;UI.modal={type:"sponsor"};render();},
  spbsign:d=>{const k=d.v,D=SPB[k],S=spbState(G);if(!D||spbHas(G,k)||spbBlocked(G,k)||(S.deals||[]).length>=spbSlots(G))return;const rec=spbRec(G);
    S.deals=S.deals||[];S.deals.push({k,abs:gameWeek(G),n0:rec.n,w:rec.w,nAll:rec.n});save();
    if(D.dirty){UI.modal=null;playScene([{n:"npc",who:"金ヘルメットのボス",t:"はっはっは！これだけ有名なジムなら、パンツに金ヘルメットのロゴがなきゃな！ワシの金は一度も遅れたことはないぞ"},
      {n:"coach",t:"…ワシは止めん。だが客は、誰のパンツに誰のロゴがついてたか覚えてるもんだ"},{n:"nar",t:"その夕方、選手たちは金ヘルメット柄のパンツで、いつもより静かに練習した"}],()=>{UI.modal={type:"sponsor"};render();},{bg:"camp",look:"train"});return;}
    toast(`契約：${D.n}に読み込みました`);render();},
  spbdrop:d=>{const S=spbState(G);if(!spbHas(G,d.v))return;S.deals=S.deals.filter(x=>x.k!==d.v);G.rep=Math.max(0,G.rep-.5);save();toast(`契約を解除した。名声 −0.5`);render();}});
/* the tourist bonus from the weaving sponsor */
{const _ca=doCampAction;doCampAction=function(G,k){const c0=G.cash,n=_ca.apply(this,arguments);if(n!=null&&k==="tourist"&&spbHas(G,"otop")){const x=Math.round(Math.max(0,G.cash-c0)*.2/100)*100;if(x){G.cash+=x;return `${n} · トンケーオ村の織物の委託販売 +฿${x.toLocaleString()}`;}}return n;};}
function spbRowHTML(){if(!G||G.casual)return "";const sl=spbSlots(G);if(!sl)return "";const deals=spbState(G).deals||[];
  return `<div class="kv-row sprow"><span>🤝 スポンサー ${deals.length}/${sl}${deals.length?` · ${deals.map(d=>SPB[d.k]?SPB[d.k].ic:"").join(" ")}`:""}${deals.some(d=>SPB[d.k]&&!SPB[d.k].ok(G,d))?" · ⚠":""}</span><button class="btn sm gold" data-act="spopen">${deals.length<sl?"スポンサーを選ぶ":"契約を見る"}</button></div>`;}
{const _lr=loanRowHTML;loanRowHTML=function(){return spbRowHTML()+_lr.apply(this,arguments);};}

/* ---- v1.91.499 (Man: "สปอนส่วนตัวอยู่ที่ชื่อเสียงนักมวย · ไม่ให้ได้เงินเยอะไป · แต่ละเจ้ามีข้อดีข้อเสียต่างกัน") — personal sponsors ----
   one per fighter, offered by her own record (wins); small money or goods instead of money; every deal has its own catch.
   Pays every 4 weeks; break the condition twice and the sponsor walks. They don't take camp slots. */
const fRec=f=>{const r=f.rec||{};return {w:r.w||0,n:(r.w||0)+(r.l||0)+(r.d||0)};};
const PSP={
 coffee:{n:"山のカフェ「モーン・カフェ」",ic:"☕",wins:2,pay:2500,gain:["毎週その子の士気 +2"],cost:["3連敗でスポンサー撤退"],wk:(G,f)=>{f.morale=clamp(f.morale+2,0,100);},ok:(G,f)=>!(f.form||[]).slice(0,3).every(x=>x==="L")||(f.form||[]).length<3},
 food:{n:"北部料理店「クアン・ムアン」",ic:"🍲",wins:1,pay:0,goods:1,gain:["現物支給：毎週その子の疲労 −3"],cost:["お金なし"],wk:(G,f)=>{f.fatigue=clamp(f.fatigue-3,0,100);},ok:()=>true},
 oil:{n:"ハーブのムエタイオイル「メーピン」",ic:"🧴",wins:2,pay:0,goods:1,gain:["現物支給：ケガの回復が早くなる"],cost:["お金なし","4週ごとに試合に出ること"],wk:(G,f)=>{if(f.injury>1&&Math.random()<.35)f.injury--;},ok:(G,f,d)=>fRec(f).n-(d.n0||0)>=1},
 salon:{n:"美容院「スワイサイ・チェンマイ」",ic:"💇",wins:3,pay:0,gain:["試合に出るたび ฿500、負けてもOK","試合ごとにその子の士気 +3"],cost:["4週ごとにモデル撮影、その子の疲労 +6"],fight:(G,f,n)=>{G.cash+=500*n;f.morale=clamp(f.morale+3*n,0,100);},pd:(G,f)=>{f.fatigue=clamp(f.fatigue+6,0,100);},ok:()=>true},
 longan:{n:"ロンガン農園「ブアパンおばさん」",ic:"🌳",wins:4,pay:2000,gain:["4週ごとにジムの名声 +0.2"],cost:["4週ごとにロンガン収穫の手伝い、その子の疲労 +5"],pd:(G,f)=>{G.rep+=.2;f.fatigue=clamp(f.fatigue+5,0,100);},ok:()=>true},
 gloves:{n:"グローブ店「サックウィエン・ボクシング」",ic:"🥊",wins:5,pay:0,goods:1,gain:["現物支給：その子の練習効果 +6%"],cost:["お金なし","4週ごとに試合に出ること。出なければ品物を回収"],ok:(G,f,d)=>fRec(f).n-(d.n0||0)>=1,train:.06},
 moto:{n:"ショールーム「ウィエンピン・モーター」",ic:"🏍️",wins:8,pay:0,gain:["勝利ごとに ฿1,500","KO勝ちでさらに ฿1,500"],cost:["負けた試合ごとにその子の士気 −4"],win:(G,f,n)=>{G.cash+=1500*n;},lose:(G,f,n)=>{f.morale=clamp(f.morale-4*n,0,100);},ok:()=>true},
 condo:{n:"コンド「リムピン・レジデンス」",ic:"🏙️",wins:12,pay:6000,gain:["個人スポンサーで最高額"],cost:["4週ごとに最低1勝","発表イベントに出演、毎週その子の疲労 +2"],wk:(G,f)=>{f.fatigue=clamp(f.fatigue+2,0,100);},ok:(G,f,d)=>fRec(f).w-(d.w0||0)>=1}};
const pspOf=(G,f)=>(spbState(G).pd||{})[f.id];
const pspOn=(G,f)=>!!pspOffer(G,f);
/* who comes knocking: real wins open the door (2+), then belts and camp fame move a fighter up the shop list without paying more */
const pspPull=(G,f)=>{const w=fRec(f).w,rep=Math.max(G.rep||0,G.repBest||0);return w+3*Math.min(2,f.belts||0)+(rep>=60?2:rep>=40?1:0);};
function pspOffer(G,f){const w=fRec(f).w;if(w<2||((G.season||1)===1&&G.week<8))return null;const pl=pspPull(G,f),pool=Object.keys(PSP).filter(k=>pl>=PSP[k].wins);if(!pool.length)return null;
  const rng=mulberry32((G.seed||1)+(G.season||1)*131+[...f.id].reduce((a,c)=>a+c.charCodeAt(0),0)*7);const top=pool.sort((a,b)=>PSP[b].wins-PSP[a].wins).slice(0,3);return top[Math.floor(rng()*top.length)];}
const pspTrain=(G,f)=>{const d=G&&G.spb&&pspOf(G,f);return d&&PSP[d.k]&&PSP[d.k].train||0;};
function pspWeek(G){const S=spbState(G),P=S.pd||{},now=gameWeek(G);
  for(const id of Object.keys(P)){const d=P[id],D=PSP[d.k],f=G.F[id];if(!D||!f||f.camp!=="player"){delete P[id];continue;}
    if(D.wk)D.wk(G,f,d);const r=fRec(f),nw=r.w-(d.w||0),nn=r.n-(d.n||0),nl=nn-nw;
    if(nn>0&&D.fight)D.fight(G,f,nn);if(nw>0&&D.win){D.win(G,f,nw);if(d.k==="moto"){const ko=(f.form||[]).slice(0,nw).length&&(G.cal||[]).filter(c=>c.a===id&&c.res==="W"&&/KO|น็อก/.test(c.type||"")).length-(d.ko||0);if(ko>0){G.cash+=1500*ko;}d.ko=(G.cal||[]).filter(c=>c.a===id&&c.res==="W"&&/KO|น็อก/.test(c.type||"")).length;}}
    if(nl>0&&D.lose)D.lose(G,f,nl);d.w=r.w;d.n=r.n;
    if(now-d.abs>=4){d.abs=now;if(D.ok(G,f,d)){if(D.pay){G.cash+=D.pay;G.log.push(`${D.ic} ${D.n} （スポンサー：${f.name}）支払い ฿${D.pay.toLocaleString()}`);}if(D.pd)D.pd(G,f,d);d.miss=0;}
      else{d.miss=(d.miss||0)+1;G.log.push(`${D.ic} ${D.n} （スポンサー：${f.name}）不満：${D.cost[D.cost.length-1]}`);if(d.miss>=2){delete P[id];add(G,id,"morale",-5);G.log.push(`${D.ic} ${D.n} が契約を解除：${f.name}`);}
        else if(typeof addMail==="function")addMail(G,{kind:"spb",from:D.n,title:`注意：${f.name}のスポンサーが不満`,body:`今回はまだ条件を満たしていない「${D.cost[D.cost.length-1]}」次回も満たしていなければ、契約を解除させていただきます：${f.name}`});}
      d.n0=r.n;d.w0=r.w;}}}
function pspSectionHTML(){const R0=roster(G).filter(f=>f.camp==="player");if(!R0.length)return "";const P=spbState(G).pd||{};const R=R0.filter(f=>P[f.id]||pspOn(G,f)),wait=R0.length-R.length;
  const rows=R.map(f=>{const d=P[f.id],k=d?d.k:pspOffer(G,f),D=k&&PSP[k];const r=fRec(f);
    if(!D)return `<div class="psp px lockd"><div class="pspface">${faceImg(f,"sm")}</div><div><b>${esc(f.name)}</b><small>もう少し勝てばスポンサーが興味を持ち始める</small></div></div>`;
    return `<div class="psp px ${d?"on":""}"><div class="pspface">${faceImg(f,"sm")}</div><div class="pspm"><div class="spbh"><i>${D.ic}</i><b>${D.n}</b>${D.pay?`<span class="num pos">฿${D.pay.toLocaleString()}<small>/4週</small></span>`:D.goods?`<span class="pspg">現物支給</span>`:""}</div>
      <div class="gchips">${D.gain.map(x=>`<span class="gchip spg">+ ${x}</span>`).join("")}${D.cost.map(x=>`<span class="gchip spc">− ${x}</span>`).join("")}</div>
      <div class="spbf"><small class="pspn">${esc(f.name)} · 勝利 ${r.w}</small>${d?`${D.ok(G,f,d)?`<span class="spst ok">✓</span>`:`<span class="spst no">⚠</span>`}<button class="btn sm ghost" data-act="pspdrop" data-v="${f.id}">解除</button>`:`<button class="btn sm gold" data-act="pspsign" data-v="${f.id}">契約：${esc(f.name)}</button>`}</div></div></div>`;}).join("");
  return `<h4 class="agh"><span>👤 個人スポンサー · 選手1人</span><small>解除するまで続く</small></h4>${rows}${wait?`<p class="meta">あと ${wait} 人はまだオファーなし · もっと勝てばお店が興味を持ち始める</p>`:""}`;}
Object.assign(ACT,{pspsign:d=>{const f=G.F[d.v];if(!f)return;const S=spbState(G);S.pd=S.pd||{};if(S.pd[f.id])return;const k=pspOffer(G,f);if(!k)return;const r=fRec(f);
    S.pd[f.id]={k,abs:gameWeek(G),w:r.w,n:r.n,n0:r.n,w0:r.w,ko:(G.cal||[]).filter(c=>c.a===f.id&&c.res==="W"&&/KO|น็อก/.test(c.type||"")).length};add(G,f.id,"morale",4);save();toast(`${f.name}個人スポンサーがついた`);render();},
  pspdrop:d=>{const S=spbState(G);if(S.pd&&S.pd[d.v]){delete S.pd[d.v];add(G,d.v,"morale",-3);save();toast("契約を解除した");render();}}});
/* personal deals ride along with the board: the board opens from Lv.3, but a fighter's own sponsor can come earlier — so the board opens once anyone has an offer */
{const _s=spbHTML;spbHTML=function(){const camp=spbSlots(G)?_s.apply(this,arguments):`<h2>スポンサーボード</h2><p class="meta">ジムのスポンサーはジムがLv.3になると解放</p>`;return camp+pspSectionHTML();};}
{const _o=ACT.spopen;ACT.spopen=function(){if(spbSlots(G))return _o.apply(this,arguments);if(roster(G).some(f=>pspOffer(G,f)||pspOf(G,f))){UI.modal={type:"sponsor"};render();}};}
{const _r=spbRowHTML;spbRowHTML=function(){const x=_r.apply(this,arguments);if(x)return x;if(!G||G.casual)return "";const n=Object.keys(spbState(G).pd||{}).length,can=roster(G).some(f=>pspOffer(G,f));if(!can&&!n)return "";
  return `<div class="kv-row sprow"><span>🤝 選手の個人スポンサー ${n} 人</span><button class="btn sm gold" data-act="spopen">オファーを見る</button></div>`;};}

/* ---- letters: so the board isn't hidden in the finance page ---- */
/* frequency (Man: "ถ้ามาเยอะเกินคนเล่นจะมึน"): at most one sponsor letter every 4 weeks, warnings aside · a new season sends ONE letter that covers camp and personal offers
   · personal offers wait for week 8 of the first year and two wins, so a new player meets them only after the basics */
function spbMailWeek(G){if(!G||G.casual||typeof addMail!=="function")return;const S=spbState(G),sl=spbSlots(G),now=gameWeek(G);if(S.mAbs!=null&&now-S.mAbs<4)return;
  const P=S.pd||{},newP=roster(G).filter(f=>f.camp==="player"&&!P[f.id]&&pspOffer(G,f)&&!(S.mPsp||{})[f.id+"@"+(G.season||1)]);
  const markP=()=>{S.mPsp=S.mPsp||{};newP.forEach(f=>S.mPsp[f.id+"@"+(G.season||1)]=1);},names=newP.map(f=>f.name).join(" ");
  const send=(title,body)=>{addMail(G,{kind:"spb",from:"クルー・デーン",title,body});S.mAbs=now;};
  if(sl>(S.mSlots||0)){const first=!S.mSlots;S.mSlots=sl;S.mSeason=G.season||1;markP();
    send(first?"スポンサーから連絡が来はじめた":`ジムが成長した。受けられるスポンサーは ${sl} 社に`,(first?"うちのジムも、お店やブランドがロゴを貼りたがるくらい有名になった。それぞれ引き換え条件が違う。ボードで選べ":`ジムが大きくなった。ジムのスポンサーを同時に ${sl} 社まで受けられる`)+(newP.length?` · お店は個人スポンサーとして ${names} にもつきたがっている`:""));return;}
  if(sl&&S.mSeason!==(G.season||1)&&G.week>=2){S.mSeason=G.season||1;markP();send("新シーズンのスポンサーのオファー",`新シーズン。ジムの新しいスポンサーたちがオファーに来た。前のジム契約は昨シーズンで終わった${newP.length?` · 個人スポンサーになりたいお店がある：${names}`:""}`);return;}
  if(newP.length){markP();const f=newP[0],k=pspOffer(G,f),D=PSP[k];
    addMail(G,{kind:"spb",from:newP.length>1?"クルー・デーン":D.n,title:newP.length>1?`スポンサーになりたいお店：${names}`:`スポンサーになりたいと申し出た${f.name}`,body:newP.length>1?`お店から個人スポンサーの申し出：${names} 一人ずつのオファーはボードで見られる`:`${(f.belts||0)>0?`拝見しました、${f.name}さんのベルト姿。ほかのお店より先にお声がけしたくて`:`ずっと拝見しています、${f.name}さんの試合をもう何戦も`} ${PSP_WHY[k]||""} スポンサーボードでオファーを見てみよう`});S.mAbs=now;}}

{const _wt=weekTrain;weekTrain=function(G){const r=_wt.apply(this,arguments);try{if(G.spb||spbSlots(G)||roster(G).some(f=>fRec(f).w>=0))spbState(G);pspWeek(G);spbMailWeek(G);}catch(e){console.error(e);}return r;};}
{const _lh=letterHTML;letterHTML=function(m){const h=_lh.apply(this,arguments);if(!m||m.kind!=="spb")return h;const b=`<p>${esc(m.body)}</p>`;return h.includes(b)?h.replace(b,b+`<button class="btn primary" data-act="spopen">スポンサーボードを見る ▸</button>`):h;};}

/* ---- v1.91.499 flow pass (Man: "เช็คโฟลว และเนื้อเรื่องให้สนุก เข้าใจง่าย") ----
   1 the board names its two kinds plainly · 2 Kru Daeng explains it once, in three lines · 3 every personal offer letter says why that shop wants her
   4 signing gets her own reaction, in her voice · 5 a sponsor that walks away leaves a letter, not just a report line */
const PSP_WHY={coffee:"朝、市場を走るときにうちのカップを持ってほしい",food:"このあたりでいちばん練習している選手にご飯をごちそうしたい",oil:"毎試合リングに上がる前に、うちのムエタイオイルを使ってほしい",
  salon:"お店のポスターの顔になってほしい。毎試合ヘアセット無料",longan:"おばさんはラジオで毎試合あの子を応援してるの。村のロンガン大使になってほしい",gloves:"うちの新型グローブを誰より先に試してほしい",
  moto:"新型車のプレゼンターになってほしい。勝つほど売れる",condo:"ピン川沿いのプロジェクトの顔に、有名な選手を迎えたい"};
const PSP_REACT={
  kati:[{n:"kati",f:"happy",l:"casual",t:"わたし…自分のスポンサーがついたんですか！"},
        {n:"kati",f:"flustered",l:"casual",t:"すぐヌンに自慢しなきゃ！…いや、まず契約金に見合うくらい練習してから自慢しよう"}],
  mali:[{n:"mali",f:"happy",l:"casual",t:"契約書にマリの名前が大きく…～ これはチェンマイでいちばんきれいな笑顔でカメラに写らなきゃですね"},
        {n:"mali",f:"flustered",l:"casual",t:"…これでお母さんと弟妹たちをもう少し助けられる。ありがとうございます、マネージャー"}],
  rin:[{n:"rin",f:"happy",l:"casual",t:"3回読みました。小さな字の但し書きはありません"},
       {n:"rin",f:"flustered",l:"casual",t:"…今日は一度だけ、統計の外で笑わせてください。記録はいりません"}],
  ploy:[{n:"ploy",f:"happy",l:"casual",t:"ロゴがジムの名前より大きくなければそれでいい"},
        {n:"ploy",f:"flustered",l:"casual",t:"…宣伝の撮影って笑わなきゃいけないの？いい、今夜鏡の前で練習しておく"}],
  fah:[{n:"fah",f:"pout",l:"casual",t:"ふん！ファーは別にドキドキなんかしてないからね！"},
       {n:"fah",f:"flustered",l:"casual",t:"…あんた、ファーと契約書のツーショット撮って。おばあちゃんに送るの。誰にも言わないでよ！"}]};
{const _s=ACT.pspsign;ACT.pspsign=function(d){const f=G&&G.F[d.v],had=!!(f&&pspOf(G,f));const r=_s.apply(this,arguments);if(!f||had||!pspOf(G,f))return r;
  const D=PSP[pspOf(G,f).k],R=PSP_REACT[f.id]||[{n:"nar",t:`${f.name}満面の笑みで、グローブより強く契約書を握りしめる`}];UI.modal=null;
  playScene([{n:"nar",t:`${D.ic} ${D.n} が契約に来た。お相手は${f.name}、場所はジム`},...R],()=>{UI.modal={type:"sponsor"};render();},{bg:"camp",look:"casual"});return r;};}
{const _o=ACT.spopen;ACT.spopen=function(){const S=G&&spbState(G);if(S&&!S.intro){S.intro=1;save();UI.modal=null;
    playScene([{n:"coach",t:G=>`${ME(G)} ちょっと来い。スポンサーには2種類ある。ごっちゃにするなよ`},
      {n:"coach",t:"1つ目 🏠 はジム全体のもの。ジムの看板とチームTシャツにロゴを貼る。ジムが有名になるほど大手が来る"},
      {n:"coach",t:"2つ目 👤 は選手1人のもの。お店は腕を見てる。よく勝って、ベルトを取れば、向こうからドアを叩きに来る"},
      {n:"coach",t:"金が多いほど条件も多い。契約する前に必ずオレンジの帯を読め …ワシは一度読まずにサインしたことがある。それ以上聞くな"}],()=>{_o.apply(this,[]);},{bg:"camp",look:"casual"});return;}
  return _o.apply(this,arguments);};}
{const _pw=pspWeek;pspWeek=function(G){const before=Object.assign({},(spbState(G).pd)||{});const r=_pw.apply(this,arguments);const after=spbState(G).pd||{};
  for(const id of Object.keys(before))if(!after[id]&&G.F[id]&&PSP[before[id].k]&&typeof addMail==="function"){const D=PSP[before[id].k];addMail(G,{kind:"spb",from:D.n,title:`契約解除：${G.F[id].name}`,body:`条件未達成「${D.cost[D.cost.length-1]}」が2回続いたため、契約を終了させていただきます。成績が上がったら、またお話ししましょう`});}return r;};}
{const _bw=spbWeek;spbWeek=function(G){const before=((G.spb&&G.spb.deals)||[]).slice();const r=_bw.apply(this,arguments);const after=(G.spb&&G.spb.deals)||[];
  for(const d of before)if(!after.includes(d)&&SPB[d.k]&&d.miss>=2&&typeof addMail==="function")addMail(G,{kind:"spb",from:SPB[d.k].n,title:"ジムのスポンサーが撤退",body:`条件未達成「${SPB[d.k].cost[0]}」が2回続いたため、今シーズンの契約を終了させていただきます。ジムのスポンサー枠が空いたので、新しい相手を選べる`});return r;};}

/* v1.91.499 cognitive-load pass (Man: "ถ้ามาเยอะเกินคนเล่นจะมึน")
   · a big-fight week stays about the fight: errands, quizzes and escaped animals wait one week (their deadlines move with them)
   · Kru Daeng teaches at most one new feature a week */
const BIG_TIERS={semi:1,final:1,tigerfin:1,region:1,beast:1};
function bigWeek(G){if(!G)return false;if(G.dm&&!G.dm.done&&G.dm.wk===G.week)return true;
  return (G.bookings||[]).some(b=>b.week===G.week&&BIG_TIERS[b.tier]);}
const holdable=m=>m&&(m.kind==="quiz"||m.kind==="job"||(m.kind==="quest"&&m.repeat));
{const _am=addMail;addMail=function(G,m){if(G&&!G.casual&&holdable(m)&&!m.held&&bigWeek(G)){G.mailHold=G.mailHold||[];m.held=1;m.dExp=m.exp!=null?m.exp-G.week:null;G.mailHold.push(m);return m;}
  return _am.apply(this,arguments);};}
{const _mw=mailWeekly;mailWeekly=function(G){if(G&&G.mailHold&&G.mailHold.length&&!bigWeek(G)){const H=G.mailHold;G.mailHold=[];
    for(const m of H){if(m.dExp!=null)m.exp=G.week+m.dExp;delete m.dExp;addMail(G,m);}}return _mw.apply(this,arguments);};}
/* unlock.js loads after this file, so the lessons are wrapped once the whole script has run */
(typeof queueMicrotask==="function"?queueMicrotask:setTimeout)(()=>{for(const e of EVENTS)if(/^feat_/.test(e.id)&&!e.oneAWeek){const w=e.when;e.oneAWeek=1;
  e.when=G=>!!(G&&(G.featTw==null||G.featTw!==gameWeek(G))&&w(G));e.steps=[{fx:G=>{G.featTw=gameWeek(G);}},...e.steps];}});

/* v1.91.502 (Man): the Christmas event no longer needs the Discord code — every story save gets Kru Nuch's letter once, at a week's end
   (quietly in the mailbox, never on the camp view). Discord players already had it first; the code still works the same. */
{const _mw2=mailWeekly;mailWeekly=function(G){const r=_mw2.apply(this,arguments);
  try{if(G&&!G.casual&&typeof xmasOn==="function"&&xmasOn()&&!xmasOf(G)&&!(G.flags&&G.flags.xnuch)&&((G.season||1)>1||G.week>=3)){
    G.flags=G.flags||{};G.flags.xnuch=1;window.__xsrc="letter";xmasRedeem();}}catch(e){}return r;};}
