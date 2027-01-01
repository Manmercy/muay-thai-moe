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
  const next=nx?`<section class="gnext px" style="background-image:linear-gradient(90deg,rgba(20,16,32,.97) 0%,rgba(20,16,32,.9) 55%,rgba(20,16,32,.35) 100%),url(${ASSET}${gymPic(nx)})"><h4>次はLv.${nx} ${CAMP_LV_NAME[nx]}へ</h4>
     <div class="greq"><span>🏗️ アップグレード</span>${gBar(t,CAMP_LV_STEPS[nx])}${CAMP_LV_TEAM[nx]?`<span>👤 スタッフ</span>${gBar(campTeam(G),CAMP_LV_TEAM[nx])}`:""}${rep<CAMP_LV_REP[nx]?`<span>⭐ 名声</span>${gBar(rep,CAMP_LV_REP[nx])}`:""}${b<CAMP_LV_BEAUTY[nx]?`<span>🧹 美しさ</span>${gBar(b,CAMP_LV_BEAUTY[nx])}`:""}${CAMP_LV_ARC[nx]?`<span>🗺️ ストーリー</span><em class="garc">${CAMP_LV_ARC[nx].t}</em><b class="gnum ${campArcOk(G,nx)?"ok":""}">${campArcOk(G,nx)?"✓":"待ってる"}</b>`:""}</div>
     <small class="glbl">解放条件</small>${gChips([...lvPerks(nx).slice(0,1),...lvOpens(nx)])}</section>`:`<section class="gnext px"><h4>${t>=facTotalMax()?"ジムは全部そろいました":"まだ強化できます。次の章のLv.6に全部つながります"}</h4><div class="greq"><span>🏗️ アップグレード</span>${gBar(t,facTotalMax())}</div></section>`;
  const rows=Array.from({length:CAMP_LV_MAX},(_,i)=>i+1).map(L=>`<details class="glv ${L===lv?"now":L<lv?"done":"lock"}"><summary><i class="gthumb" style="background-image:url(${ASSET}${gymPic(L)})"></i><b>Lv.${L}</b> ${CAMP_LV_NAME[L]}<span>${L<lv?"✓":L===lv?"いま":"🔒"}</span></summary>${gChips([...lvPerks(L),...lvOpens(L)])}</details>`).join("");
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
  if(t<CAMP_LV_STEPS[L])m.push(`あと ${CAMP_LV_STEPS[L]-t} 回アップグレード`);if(campTeam(G)<CAMP_LV_TEAM[L])m.push(`スタッフあと ${CAMP_LV_TEAM[L]-campTeam(G)}`);if(rep<CAMP_LV_REP[L])m.push(`名声あと ${Math.ceil(CAMP_LV_REP[L]-rep)}`);if(b<CAMP_LV_BEAUTY[L])m.push(`美しさ あと ${CAMP_LV_BEAUTY[L]-b}`);if(!campArcOk(G,L))m.push(CAMP_LV_ARC[L].t);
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
/* v1.91.517 (Man: "too small to read, odd empty space, no progress bar, no categories — back to the plain two columns; just put the 4 I press most on top with a pixel clock"):
   one list — the 4 most used first (clock at the bottom right), then minigames together, the rest, and the next one to open */
const CLOCK_PX=pxIcon(["...kkkkk...","..kwwwwwk..",".kwwwrwwwk.","kwwwwrwwwwk","kwwwwrwwwwk","kwwwwrrrwwk","kwwwwwwwwwk",".kwwwwwwwk.","..kwwwwwk..","...kkkkk..."],{k:"#e8b84a",w:"#fff4d6",r:"#c8283c"}).replace('class="pxi"','class="pxi clockpx"');
/* v1.91.572 (Man, 28 Dec: "put the latest activity in front, or one that suits the camp"): when the camp has a real need the activity that answers it comes first with the reason on it, then the last one done; with no need the last one done is first */
const ACT_FIX={money:{fightnight:4000,coachclinic:5000,tourist:3500,ladies:2500,kids:1800,stall:1200,class:1000},rest:{spa:20,clinicday:15,massage:12,rest:4},mood:{waikhru:8,merit:5,massage:3,repair:3,drum:3},tape:{tape:1}};
const actCan=k=>{const a=CAMP_ACTIONS[k];return !!a&&!a.hidden&&!(a.yt&&!ytIn(G,a.yt))&&!campActLocked(G,a)&&!(a.cost>0&&G.cash<a.cost);};
function actLast(){const k=(G.actHist||[])[0];return k&&actCan(k)?k:null;}
function actRec(){if(typeof G==="undefined"||!G||G.casual)return null;const R=roster(G).filter(f=>!isAway(G,f.id));if(!R.length)return null;const av=q=>R.reduce((n,f)=>n+(f[q]||0),0)/R.length,best=(t,why)=>{const M=ACT_FIX[t],k=Object.keys(M).filter(actCan).sort((a,b)=>M[b]-M[a])[0];return k?{k,why}:null;};
  const out=Math.max(1,upkeep(G)+wages(G)),fat=av("fatigue"),soon=(G.bookings||[]).filter(b=>G.F[b.a]&&G.F[b.a].camp==="player"&&b.week-G.week<=1);
  return (fat>=50?best("rest","チームが疲れている"):null)||(G.cash<out*4||(weeklyNet(G)<0&&G.cash<out*10)||((G.season||1)===1&&G.week<=3)?best("money","ジムの資金が少ない"):null)||(av("morale")<45?best("mood","チームの士気が低い"):null)||(soon.some(b=>!(G.scoutAbs&&G.scoutAbs[b.b]!=null))?best("tape","試合が近い"):null);}
const actFront=()=>{const r=actRec(),l=actLast();return [...new Set([r&&r.k,l].filter(Boolean))];};
const actTop=()=>{const H=G.actHist||[],C=G.actN||{};return [...new Set([...Object.keys(C),...H])].filter(k=>{const a=CAMP_ACTIONS[k];return a&&!a.hidden&&!(a.yt&&!ytIn(G,a.yt))&&!campActLocked(G,a);}).sort((x,y)=>(C[y]||1)-(C[x]||1)||(H.indexOf(x)<0?99:H.indexOf(x))-(H.indexOf(y)<0?99:H.indexOf(y))).slice(0,4);};
{const _cah=campActsHTML;campActsHTML=function(){if(UI.modal&&UI.modal.pick)return _cah.apply(this,arguments);
  const all=Object.entries(CAMP_ACTIONS).filter(([k,a])=>a&&!a.hidden&&!(a.yt&&!ytIn(G,a.yt))),FR=actFront(),RC=actRec(),TP=actTop(),T=[...FR,...TP.filter(k=>!FR.includes(k))];
  const card=([k,a])=>{const lock=campActLocked(G,a),poor=a.cost>0&&G.cash<a.cost;return `<button class="actbtn ${lock?"lockd":""} ${a.mg&&!lock?"mg":""}" data-act="campick" data-v="${k}" ${lock||G.campUsed||poor?"disabled":""}>${RC&&RC.k===k&&!G.campUsed?`<span class="recotag">おすすめ · ${RC.why}</span>`:""}${a.mg&&!lock?`<span class="mgtag">${JOY_PX}MINIGAME</span>`:""}<b>${(ACT_TIERS[k]?ACT_TIERS[k].n[actTier(G,k)]:a.name)} ${actStars(G,k)}</b><small>${lock?`🔒 ${lock}`:(typeof actGive==="function"&&actGive(k))||actShort(a)}${a.cost&&!lock?` · <span class="goldt">${fmt(a.cost)}</span>`:""}</small>${TP.includes(k)?CLOCK_PX:""}</button>`;};
  const op=all.filter(([k,a])=>!campActLocked(G,a)&&!T.includes(k)).sort((x,y)=>(y[1].mg?1:0)-(x[1].mg?1:0)),lk=all.filter(([k,a])=>campActLocked(G,a)).sort((x,y)=>(w1Of(G,x[1])||0)-(w1Of(G,y[1])||0)||actNear(x[1])-actNear(y[1]));
  return `<h2>ジムの活動</h2><p class="meta">週に1つ選べます</p><div class="acts">${[...T.map(k=>[k,CAMP_ACTIONS[k]]),...op,...lk.slice(0,1)].map(card).join("")}</div>`;};}
{const _da=doCampAction;doCampAction=function(G,k){const n=_da.apply(this,arguments);if(n!=null&&G&&k){G.actHist=[k,...(G.actHist||[]).filter(x=>x!==k)].slice(0,8);G.actN=G.actN||{};G.actN[k]=(G.actN[k]||0)+1;}return n;};}

/* ================= v1.91.499 (Man 16 ธ.ค.: "อยากให้หลากหลาย ผู้เล่นต้องเลือกว่าจะรับเจ้าไหน มีดีมีเสีย") — the sponsor board =================
   slots: Lv.3 1 · Lv.4 2 · Lv.5 3 · each season 4 offers drawn from 8 sponsors (by reputation) · a deal runs the season and pays every 4 weeks
   if its condition holds; miss twice and the sponsor walks (reputation −1). No real brands. */
const SPB_SLOTS=[0,0,0,1,2,3];
/* v1.91.622: of the lines under "what it costs", the one that has to be done before pay day (the letters used to quote the wrong one) */
const spNeed=D=>D.cost[D.need||0];
const spbDev=()=>typeof location!=="undefined"&&/spdev/.test(location.hash||"");
const spbSlots=G=>spbDev()?3:SPB_SLOTS[campLevel(G)]||0;
const spbRec=G=>roster(G).reduce((a,f)=>{const r=f.rec||{};a.w+=r.w||0;a.n+=(r.w||0)+(r.l||0)+(r.d||0);return a;},{w:0,n:0});
const SPB={
 khaosoi:{n:"市場前のカオソーイ屋",ic:"🍜",rep:0,pay:1500,cat:"food",gain:["少額だが確実","毎週全員の疲労 −2"],cost:["条件なし"],ok:()=>true,wk:G=>roster(G).forEach(f=>f.fatigue=clamp(f.fatigue-2,0,100))},
 otop:{n:"トンケーオ村の織物",ic:"🧵",rep:0,pay:1000,clean:1,gain:["4週ごとに名声 +0.5","観光客が20%多く払う"],cost:["いちばん少額"],ok:()=>true,pd:G=>{G.rep+=.5;}},
 energy:{n:"ドリンク「鉄の拳」",ic:"⚡",rep:30,pay:4500,cat:"food",gain:["高額"],need:0,cost:["4週ごとに動画、ライブ、取材のどれか","ほかの飲食店とは契約できない"],ok:G=>gameWeek(G)-((G.spMedia)||-99)<4},
 sportswear:{n:"スポーツウェア「ランナー・ファイト」",ic:"👕",rep:30,pay:2500,gain:["練習効果 +3%"],need:0,cost:["支払日にジムの美しさ7以上"],ok:G=>bty(G)>=7,train:.03},
 fuel:{n:"ガソリンスタンド「ヒョウ・オイル」",ic:"⛽",rep:30,pay:2500,gain:["試合ごとに交通費 ฿500"],cost:["4週ごとにCM撮影、全員の疲労 +6"],ok:()=>true,pd:G=>roster(G).forEach(f=>f.fatigue=clamp(f.fatigue+6,0,100)),fight:(G,n)=>{G.cash+=500*n;}},
 gold:{n:"金の店「トーンディー・シーウィエン」",ic:"💰",rep:0,pay:0,gain:["勝利ごとに ฿3,000"],cost:["固定収入なし、負けたら何もなし"],ok:()=>true,win:(G,n)=>{G.cash+=3000*n;}},
 tv:{n:"チャンネル「ムエタイTV」",ic:"📺",rep:45,pay:4000,clean:1,gain:["高額","毎週名声 +0.3"],need:0,cost:["4週ごとに3試合以上"],ok:(G,S)=>spbRec(G).n-(S.n0||0)>=3,wk:G=>{G.rep+=.3;}},
 helmet:{n:"金ヘルメット・グループ",ic:"⛑️",rep:0,pay:7000,dirty:1,gain:["いちばん高額"],cost:["4週ごとに名声 −1","4週ごとに全員の信頼 −1","クリーンなスポンサーは声をかけてこない"],ok:()=>true,pd:G=>{G.rep=Math.max(0,G.rep-1);roster(G).forEach(f=>add(G,f.id,"trust",-1));}},
 /* v1.91.596: they come with the fame steps of Arc 4 (t = the step, REP_TIERS) */
 hotel:{n:"ホテル「四地方の宿」",ic:"🏨",rep:110,t:5,pay:3000,gain:["地方遠征の宿泊が毎晩無料"],need:0,cost:["4週ごとに地方遠征が必要"],ok:G=>!!G.region&&(!!G.region.trip||gameWeek(G)-((G.region.nextTripAbs||0)-(G.region.g1?1:2))<=4)},
 clinic:{n:"スポーツ病院「ウィアンウェート」",ic:"🩹",rep:140,t:6,pay:4000,gain:["全員のケガの治りが早くなる"],need:0,cost:["4週ごとに3試合以上"],ok:(G,S)=>spbRec(G).n-(S.n0||0)>=3,wk:G=>roster(G).forEach(f=>{if(f.injury>1&&Math.random()<.5)f.injury--;})}};
const spbState=G=>{const S=G.spb=G.spb||{};if(S.season!==(G.season||1)){S.season=G.season||1;S.deals=(S.deals||[]).filter(d=>d.keep);S.offers=null;}return S;};
const spbHas=(G,k)=>(spbState(G).deals||[]).some(d=>d.k===k);
function spbBlocked(G,k){const D=SPB[k],deals=spbState(G).deals||[];if(D.clean&&deals.some(d=>SPB[d.k]&&SPB[d.k].dirty))return "金ヘルメットと関わらない";if(D.dirty&&deals.some(d=>SPB[d.k]&&SPB[d.k].clean))return "クリーンなスポンサーが承知しない";
  if(D.cat&&deals.some(d=>d.k!==k&&SPB[d.k]&&SPB[d.k].cat===D.cat))return "同じ分野のスポンサーとかぶる";return "";}
function spbOffers(G){const S=spbState(G);if(!S.offers){const rep=Math.max(G.rep||0,G.repBest||0),pool=Object.keys(SPB).filter(k=>rep>=SPB[k].rep&&(SPB[k].t||0)<=(G.repT||0)),rng=mulberry32((G.seed||1)+(G.season||1)*977);
  const a=pool.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}const tier=a.filter(k=>SPB[k].t);S.offers=[...tier,...a.filter(k=>!SPB[k].t).slice(0,4)]; /* the ones a fame step brought are always there */}return S.offers;}
const spbTrain=G=>!G||!G.spb?0:(spbState(G).deals||[]).reduce((s,d)=>s+((SPB[d.k]&&SPB[d.k].train)||0),0);
function spbWeek(G){if(!G||G.casual||!G.spb)return;const S=spbState(G),now=gameWeek(G),rec=spbRec(G);
  for(const d of (S.deals||[]).slice()){const D=SPB[d.k];if(!D)continue;if(D.wk)D.wk(G,d);
    const nw=rec.w-(d.w||0),nn=rec.n-(d.nAll||0);if(nw>0&&D.win)D.win(G,nw);if(nn>0&&D.fight)D.fight(G,nn);d.w=rec.w;d.nAll=rec.n;
    if(now-d.abs>=4){d.abs=now;if(D.ok(G,d)){const c=D.pay*4;if(c){G.cash+=c;G.log.push(`${D.ic} ${D.n} 支払い ฿${c.toLocaleString()}`);}if(D.pd)D.pd(G,d);d.miss=0;}
      else{d.miss=(d.miss||0)+1;if(D.pd&&D.dirty)D.pd(G,d);G.log.push(`${D.ic} ${D.n} 今回は支払いなし：${spNeed(D)}`);if(d.miss===1&&typeof addMail==="function")addMail(G,{kind:"spb",from:D.n,sg:d.k,title:"注意：まだスポンサーの条件を満たしていない",body:`今回はお支払いできません。未達成の条件: ${spNeed(D)} 次回も未達成なら契約を終了します`});if(d.miss>=2){S.deals=S.deals.filter(x=>x!==d);G.rep=Math.max(0,G.rep-1);G.log.push(`${D.ic} ${D.n} が契約を打ち切った。名声 −1`);}}
      d.n0=rec.n;}}}
function spbCard(G,k,mode){const D=SPB[k],S=spbState(G),deal=(S.deals||[]).find(d=>d.k===k),bl=deal?"":spbBlocked(G,k),full=(S.deals||[]).length>=spbSlots(G);
  const st="";
  return `<div class="spb px ${deal?"on":""} ${D.dirty?"dirty":""}"><div class="spbh"><i>${D.ic}</i><b>${D.n}</b>${D.pay?`<span class="num pos">฿${(D.pay*4).toLocaleString()}<small>/4週</small></span>`:""}</div>
   <div class="gchips">${D.gain.map(x=>`<span class="gchip spg">+ ${x}</span>`).join("")}${D.cost.map((x,i)=>i===D.need?`<span class="gchip spn">やること: ${x.replace(/^ต้อง/,"")}</span>`:`<span class="gchip spc">− ${x}</span>`).join("")}</div>${deal?spgRow(spgCamp(G,deal)):""}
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
  return `<div class="kv-row sprow"><span>🤝 スポンサー ${deals.length}/${sl}${deals.length?` · ${deals.map(d=>SPB[d.k]?SPB[d.k].ic:"").join(" ")}`:""}${deals.some(d=>spgBad(spgCamp(G,d)))?` · <b class="spgw">やることが残っています</b>`:""}</span><button class="btn sm gold" data-act="spopen">${deals.length<sl?"スポンサーを選ぶ":"契約を見る"}</button></div>`;}
{const _lr=loanRowHTML;loanRowHTML=function(){return spbRowHTML()+_lr.apply(this,arguments);};}

/* ---- v1.91.499 (Man: "สปอนส่วนตัวอยู่ที่ชื่อเสียงนักมวย · ไม่ให้ได้เงินเยอะไป · แต่ละเจ้ามีข้อดีข้อเสียต่างกัน") — personal sponsors ----
   one per fighter, offered by her own record (wins); small money or goods instead of money; every deal has its own catch.
   Pays every 4 weeks; break the condition twice and the sponsor walks. They don't take camp slots. */
const fRec=f=>{const r=f.rec||{};return {w:r.w||0,n:(r.w||0)+(r.l||0)+(r.d||0)};};
const PSP={
 coffee:{n:"山のカフェ「モーン・カフェ」",ic:"☕",wins:2,pay:2500,gain:["毎週その子の士気 +2"],need:0,cost:["3連敗でスポンサー撤退"],wk:(G,f)=>{f.morale=clamp(f.morale+2,0,100);},ok:(G,f)=>!(f.form||[]).slice(0,3).every(x=>x==="L")||(f.form||[]).length<3},
 food:{n:"北部料理店「クアン・ムアン」",ic:"🍲",wins:1,pay:0,goods:1,gain:["現物支給：毎週その子の疲労 −3"],cost:["お金なし"],wk:(G,f)=>{f.fatigue=clamp(f.fatigue-3,0,100);},ok:()=>true},
 oil:{n:"ハーブのムエタイオイル「メーピン」",ic:"🧴",wins:2,pay:0,goods:1,gain:["現物支給：ケガの回復が早くなる"],need:1,cost:["お金なし","4週ごとに試合に出ること"],wk:(G,f)=>{if(f.injury>1&&Math.random()<.35)f.injury--;},ok:(G,f,d)=>fRec(f).n-(d.n0||0)>=1},
 salon:{n:"美容院「スワイサイ・チェンマイ」",ic:"💇",wins:3,pay:0,gain:["試合に出るたび ฿500、負けてもOK","試合ごとにその子の士気 +3"],cost:["4週ごとにモデル撮影、その子の疲労 +6"],fight:(G,f,n)=>{G.cash+=500*n;f.morale=clamp(f.morale+3*n,0,100);},pd:(G,f)=>{f.fatigue=clamp(f.fatigue+6,0,100);},ok:()=>true},
 longan:{n:"ロンガン農園「ブアパンおばさん」",ic:"🌳",wins:4,pay:2000,gain:["4週ごとにジムの名声 +0.2"],cost:["4週ごとにロンガン収穫の手伝い、その子の疲労 +5"],pd:(G,f)=>{G.rep+=.2;f.fatigue=clamp(f.fatigue+5,0,100);},ok:()=>true},
 gloves:{n:"グローブ店「サックウィエン・ボクシング」",ic:"🥊",wins:5,pay:0,goods:1,gain:["現物支給：その子の練習効果 +6%"],need:1,cost:["お金なし","4週ごとに試合に出ること。出なければ品物を回収"],ok:(G,f,d)=>fRec(f).n-(d.n0||0)>=1,train:.06},
 moto:{n:"ショールーム「ウィエンピン・モーター」",ic:"🏍️",wins:8,pay:0,gain:["勝利ごとに ฿1,500","KO勝ちでさらに ฿1,500"],cost:["負けた試合ごとにその子の士気 −4"],win:(G,f,n)=>{G.cash+=1500*n;},lose:(G,f,n)=>{f.morale=clamp(f.morale-4*n,0,100);},ok:()=>true},
 condo:{n:"コンド「リムピン・レジデンス」",ic:"🏙️",wins:12,pay:6000,gain:["個人スポンサーで最高額"],need:0,cost:["4週ごとに最低1勝","発表イベントに出演、毎週その子の疲労 +2"],wk:(G,f)=>{f.fatigue=clamp(f.fatigue+2,0,100);},ok:(G,f,d)=>fRec(f).w-(d.w0||0)>=1}};
const pspOf=(G,f)=>(spbState(G).pd||{})[f.id];
const pspOn=(G,f)=>!!pspOffer(G,f);
/* who comes knocking: real wins open the door (2+), then belts and camp fame move a fighter up the shop list without paying more */
const pspPull=(G,f)=>{const w=fRec(f).w,rep=Math.max(G.rep||0,G.repBest||0);return w+3*Math.min(2,f.belts||0)+(rep>=60?2:rep>=40?1:0);};
/* v1.91.517 (Man: "ตามเรตติ้งนักมวยด้วย ยิ่งเรตมากยิ่งมีให้เลือกเยอะ"): one shop for a newcomer, up to five for a champion · a contract runs 24 weeks */
const PSP_TERM=24;
const pspN=f=>{const r=ratingOf(f);return r>=1550?5:r>=1400?4:r>=1250?3:r>=1100?2:1;};
function pspOffers(G,f,keep){const w=fRec(f).w;if(w<2||((G.season||1)===1&&G.week<8))return [];const pl=pspPull(G,f),n=pspN(f);let pool=Object.keys(PSP).filter(k=>pl>=PSP[k].wins&&k!==keep).sort((a,b)=>PSP[b].wins-PSP[a].wins).slice(0,n+1);
  if(pool.length>n){const rng=mulberry32((G.seed||1)+gameWeek(G)*131+[...f.id].reduce((a,c)=>a+c.charCodeAt(0),0)*7);pool.splice(Math.floor(rng()*pool.length),1);}return keep?[keep,...pool.slice(0,Math.max(0,n-1))]:pool;}
const pspOffer=(G,f)=>pspOffers(G,f)[0]||null;
const pspTrain=(G,f)=>{const d=G&&G.spb&&pspOf(G,f);return d&&PSP[d.k]&&PSP[d.k].train||0;};
function pspWeek(G){const S=spbState(G),P=S.pd||{},now=gameWeek(G);
  for(const id of Object.keys(P)){const d=P[id],D=PSP[d.k],f=G.F[id];if(!D||!f||f.camp!=="player"){delete P[id];continue;}
    if(d.end==null){d.end=now+PSP_TERM;d.cw=fRec(f).w;d.cn=fRec(f).n;}
    if(D.wk)D.wk(G,f,d);const r=fRec(f),nw=r.w-(d.w||0),nn=r.n-(d.n||0),nl=nn-nw;
    if(nn>0&&D.fight)D.fight(G,f,nn);if(nw>0&&D.win){D.win(G,f,nw);if(d.k==="moto"){const ko=(f.form||[]).slice(0,nw).length&&(G.cal||[]).filter(c=>c.a===id&&c.res==="W"&&/KO|น็อก/.test(c.type||"")).length-(d.ko||0);if(ko>0){G.cash+=1500*ko;}d.ko=(G.cal||[]).filter(c=>c.a===id&&c.res==="W"&&/KO|น็อก/.test(c.type||"")).length;}}
    if(nl>0&&D.lose)D.lose(G,f,nl);d.w=r.w;d.n=r.n;
    if(now-d.abs>=4){d.abs=now;if(D.ok(G,f,d)){if(D.pay){G.cash+=D.pay;G.log.push(`${D.ic} ${D.n} （スポンサー：${f.name}）支払い ฿${D.pay.toLocaleString()}`);}if(D.pd)D.pd(G,f,d);d.miss=0;}
      else{d.miss=(d.miss||0)+1;G.log.push(`${D.ic} ${D.n} （スポンサー：${f.name}）不満：${spNeed(D)}`);if(d.miss>=2){delete P[id];add(G,id,"morale",-5);G.log.push(`${D.ic} ${D.n} が契約を解除：${f.name}`);}
        else if(typeof addMail==="function")addMail(G,{kind:"spb",from:D.n,sg:d.k,title:`注意：${f.name}のスポンサーが不満`,who:f.id,body:`今回まだ未達成: ${spNeed(D)} 次回も未達成なら契約を終了します: ${f.name}`});}
      d.n0=r.n;d.w0=r.w;}
    if(P[id]&&now>=d.end)pspEnd(G,f,d);}}
/* the contract is up: a sponsor happy with her asks to stay, in the same letter as the other shops; one that is not says goodbye. The letter comes the same week */
function pspEnd(G,f,d){const D=PSP[d.k],r=fRec(f),w=r.w-(d.cw||0),n=r.n-(d.cn||0),happy=!d.miss&&w*2>=n;delete spbState(G).pd[f.id];G.log.push(`スポンサー契約終了：${D.n} · ${f.name}`);pspLetter(G,f,happy?{keep:d.k}:{left:d.k});}
function pspLetter(G,f,o={}){const L=pspOffers(G,f,o.keep).filter(k=>k!==o.left),S=spbState(G);if(!L.length&&!o.left)return null;for(const m of G.mail||[])if(m.kind==="spb"&&m.psp===f.id&&!m.done)m.done=true;
  (S.mL=S.mL||{})[f.id]=gameWeek(G);const old=PSP[o.keep||o.left];if(o.left){add(G,f.id,"morale",-3);}
  return addMail(G,{kind:"spb",psp:L.length?f.id:null,sad:o.left?f.id:null,who:f.id,opts:L,keep:o.keep||null,from:o.keep?old.n:o.left?old.n:L.length>1?"クルー・デーン":PSP[L[0]].n,
    title:o.keep?`契約更新のお願い：${f.name}`:o.left?`契約を更新しません：${f.name}`:L.length>1?`スポンサー${L.length}社が興味：${f.name}`:`スポンサーになりたいと申し出た${f.name}`,
    body:o.keep?`24週の契約が満了しました。ご一緒できてうれしかったです。${f.name}さんと、もう一期お願いできますか。${L.length>1?` ほかに興味のある店：${L.length-1}社。自由に選んでください`:""}`:o.left?`24週が満了しました。最近の成績が期待に届かず、更新は見送ります：${f.name}${L.length?`。ただ、ほかに${L.length}社が名乗りを上げています`:""}`:
      `${(f.belts||0)>0?`拝見しました、${f.name}がベルトを巻いたと聞きました。`:` ${f.name}の名前が観客の間で広まっています。`} ${L.length>1?"各店の条件を読んでから選ぼう。契約できるのは1社だけ":PSP_WHY[L[0]]||""}`});}
const pspOpenLetter=f=>(G.mail||[]).find(m=>m.kind==="spb"&&m.psp===f.id&&!m.done&&!m.expired);
const pspPay=D=>D.pay?`฿${D.pay.toLocaleString()} / 4週ごと`:D.goods?"お金の代わりに物品":"試合ごとに支払い";
const pspTerms=D=>`<ul class="pspt">${D.gain.map(x=>`<li class="g">${x}</li>`).join("")}${D.cost.map((x,i)=>i===D.need?`<li class="n"><b>やること</b> ${x.replace(/^ต้อง/,"")}</li>`:`<li class="c">${x}</li>`).join("")}</ul>`;
function pspLetterHTML(m){const f=G.F[m.who];if(!f)return "";
  const sad=m.sad&&!m.sadSeen?`<button class="btn pspsad" data-act="pspsad" data-v="${m.id}">${faceImg(f,"sm")}<span>会いに行く：${esc(f.name)}</span></button>`:"";
  if(m.done)return `<p class="meta center">${m.signed?`契約：${esc(PSP[m.signed].n)}に読み込みました`:m.opts&&m.opts.length?"どことも契約しなかった":""}</p>${sad}`;
  if(!m.psp||pspOf(G,f))return sad;
  return `${sad}<div class="pspl">${m.opts.filter(k=>PSP[k]).map(k=>{const D=PSP[k];return `<div class="pspo"><div class="pspo-h"><b>${esc(D.n)}</b>${m.keep===k?`<span class="pill green">更新希望</span>`:""}</div><em>${pspPay(D)}</em>${pspTerms(D)}<button class="btn gold" data-act="pspsign" data-v="${f.id}" data-k="${k}" data-id="${m.id}">${m.keep===k?"契約を更新":"ここと契約する"}</button></div>`;}).join("")}</div>`;}
/* on her own page: the shop's name under her name, the whole contract in a fold on the history tab */
const pspShort=D=>(D.n.match(/"(.+?)"/)||[0,D.n])[1];
function pspChip(f){if(!G||G.casual||!G.spb)return "";const d=pspOf(G,f);return d&&PSP[d.k]?`<span class="pspchip">スポンサー：${esc(pspShort(PSP[d.k]))}</span>`:"";}
function pspFold(f){if(!G||G.casual)return "";const d=pspOf(G,f),D=d&&PSP[d.k],m=pspOpenLetter(f),left=D&&d.end!=null?Math.max(0,d.end-gameWeek(G)):null;
  return `<details class="pfold" name="pf"><summary>個人スポンサー <small>${D?esc(pspShort(D)):m?`返事待ち：${m.opts.length} ショップ`:"未所持"}</small></summary>${D?`<div class="pspo in"><div class="pspo-h"><b>${esc(D.n)}</b></div><em>${pspPay(D)}${left!=null?` · 残り ${left}週`:""}</em>${pspTerms(D)}${spgRow(spgOwn(G,f,d))}<button class="btn sm ghost" data-act="pspdrop" data-v="${f.id}">契約を解除</button></div>`
    :m?`<button class="btn gold pspgo" data-act="mopen" data-v="${m.id}">手紙でオファーを読む</button>`:`<p class="meta">2勝すると店から手紙でオファーが届く。レーティングが高いほど選べる店が増える</p>`}</details>`;}
function pspSectionHTML(){const P=spbState(G).pd||{},R=roster(G).filter(f=>f.camp==="player");if(!R.length)return "";
  return `<h4 class="agh"><span>👤 選手の個人スポンサー</span></h4><div class="pspw">${R.map(f=>{const d=P[f.id],D=d&&PSP[d.k],m=D?null:pspOpenLetter(f);return `<div>${faceImg(f,"sm")}<b>${esc(f.name)}</b><span>${D?`${esc(pspShort(D))} · ${spgBad(spgOwn(G,f,d))?`<b class="spgw">${spgOwn(G,f,d).s}</b>`:`残り ${Math.max(0,(d.end==null?PSP_TERM:d.end-gameWeek(G)))}週`}`:m?`返事待ち：${m.opts.length} ショップ`:"未所持"}</span>${m?`<button class="btn sm gold" data-act="mopen" data-v="${m.id}">手紙を読む</button>`:""}</div>`;}).join("")}</div><p class="meta">新しいオファーは手紙で届く</p>`;}
Object.assign(ACT,{pspsign:d=>{const f=G.F[d.v];if(!f)return;const S=spbState(G);S.pd=S.pd||{};if(S.pd[f.id])return;const m=(G.mail||[]).find(x=>x.id===d.id),k=d.k;if(!PSP[k]||!m||m.done||m.psp!==f.id||!(m.opts||[]).includes(k))return;m.done=true;m.signed=k;const r=fRec(f);
    S.pd[f.id]={k,end:gameWeek(G)+PSP_TERM,cw:r.w,cn:r.n,abs:gameWeek(G),w:r.w,n:r.n,n0:r.n,w0:r.w,ko:(G.cal||[]).filter(c=>c.a===f.id&&c.res==="W"&&/KO|น็อก/.test(c.type||"")).length};add(G,f.id,"morale",4);save();toast(`${f.name}個人スポンサーがついた`);render();},
  pspdrop:d=>{const S=spbState(G);if(S.pd&&S.pd[d.v]){delete S.pd[d.v];add(G,d.v,"morale",-3);(S.mL=S.mL||{})[d.v]=gameWeek(G);save();toast("契約を解除した");render();}},
  pspno:d=>{const m=(G.mail||[]).find(x=>x.id===d.v);if(!m||m.done)return;m.done=true;save();UI.modal={type:"mail"};render();},
  pspsad:d=>{const m=(G.mail||[]).find(x=>x.id===d.v),f=m&&G.F[m.sad];if(!f||m.sadSeen)return;m.sadSeen=1;add(G,f.id,"morale",2);add(G,f.id,"trust",1);save();UI.modal=null;
    playScene(PSP_SAD[f.id]||[{n:"nar",t:`${f.name}は手紙をグローブ袋にしまい、リング脇でしばらく黙って座り、それからまたバンテージを巻き始めた`}],()=>{UI.modal={type:"letter",id:m.id,box:1};render();},{bg:"camp",look:"casual"});}});
/* personal deals ride along with the board: the board opens from Lv.3, but a fighter's own sponsor can come earlier — so the board opens once anyone has an offer */
{const _s=spbHTML;spbHTML=function(){const camp=spbSlots(G)?_s.apply(this,arguments):`<h2>スポンサーボード</h2><p class="meta">ジムのスポンサーはジムがLv.3になると解放</p>`;return camp+pspSectionHTML();};}
{const _o=ACT.spopen;ACT.spopen=function(){if(spbSlots(G))return _o.apply(this,arguments);if(roster(G).some(f=>pspOpenLetter(f)||pspOf(G,f))){UI.modal={type:"sponsor"};render();}};}
{const _r=spbRowHTML;spbRowHTML=function(){const x=_r.apply(this,arguments);if(x)return x;if(!G||G.casual)return "";const n=Object.keys(spbState(G).pd||{}).length,can=roster(G).some(f=>pspOpenLetter(f));if(!can&&!n)return "";
  return `<div class="kv-row sprow"><span>🤝 選手の個人スポンサー ${n}人</span><button class="btn sm gold" data-act="spopen">一覧を見る</button></div>`;};}

/* ---- letters: so the board isn't hidden in the finance page ---- */
/* frequency (Man: "ถ้ามาเยอะเกินคนเล่นจะมึน"): at most one sponsor letter every 4 weeks, warnings aside · a new season sends ONE letter that covers camp and personal offers
   · personal offers wait for week 8 of the first year and two wins, so a new player meets them only after the basics */
function spbMailWeek(G){if(!G||G.casual||typeof addMail!=="function")return;const S=spbState(G),sl=spbSlots(G),now=gameWeek(G),since=S.mAbs==null?99:now-S.mAbs;
  const send=(title,body)=>{addMail(G,{kind:"spb",from:"クルー・デーン",title,body});S.mAbs=now;};
  if(since>=4&&sl>(S.mSlots||0)){const first=!S.mSlots;S.mSlots=sl;S.mSeason=G.season||1;
    send(first?"スポンサーから連絡が来はじめた":`ジムが成長した。受けられるスポンサーは ${sl} 社に`,first?"うちのジムも、お店やブランドがロゴを貼りたがるくらい有名になった。それぞれ引き換え条件が違う。ボードで選べ":`ジムが大きくなった。ジムのスポンサーを同時に ${sl} 社まで受けられる`);return;}
  if(since>=4&&sl&&S.mSeason!==(G.season||1)&&G.week>=2){S.mSeason=G.season||1;send("新シーズンのスポンサーのオファー","新シーズン。ジムの新しいスポンサーたちがオファーに来た。前のジム契約は昨シーズンで終わった");return;}
  /* one fighter at a time, at least two weeks apart; a fighter who said no (or lost one) hears from the shops again after 12 weeks. Renewals do not wait here, they come with pspEnd */
  if(since<2)return;const f=roster(G).filter(f=>f.camp==="player"&&!pspOf(G,f)&&!pspOpenLetter(f)&&!((S.mL||{})[f.id]!=null&&now-S.mL[f.id]<12)&&pspOffers(G,f).length).sort((a,b)=>ratingOf(b)-ratingOf(a))[0];
  if(f&&pspLetter(G,f))S.mAbs=now;}

{const _wt=weekTrain;weekTrain=function(G){const r=_wt.apply(this,arguments);try{if(G.spb||spbSlots(G)||roster(G).some(f=>fRec(f).w>=0))spbState(G);pspWeek(G);spbMailWeek(G);}catch(e){console.error(e);}return r;};}
{const _lh=letterHTML;letterHTML=function(m){let h=_lh.apply(this,arguments);if(!m||m.kind!=="spb")return h;const b=`<p>${esc(m.body)}</p>`;
  if(m.who){if(m.psp&&!m.done&&!pspOf(G,G.F[m.who]||{}))h=h.replace('<div class="mfoot lact">',`<div class="mfoot lact"><button class="btn" data-act="pspno" data-v="${m.id}">どことも契約しない</button>`);return h.replace(b,()=>b+pspLetterHTML(m));}
  return h.replace(b,()=>b+`<button class="btn primary" data-act="spopen">スポンサーボードを見る ▸</button>`);};}

/* ---- v1.91.499 flow pass (Man: "เช็คโฟลว และเนื้อเรื่องให้สนุก เข้าใจง่าย") ----
   1 the board names its two kinds plainly · 2 Kru Daeng explains it once, in three lines · 3 every personal offer letter says why that shop wants her
   4 signing gets her own reaction, in her voice · 5 a sponsor that walks away leaves a letter, not just a report line */
const PSP_WHY={coffee:"朝、市場を走るときにうちのカップを持ってほしい",food:"このあたりでいちばん練習している選手にご飯をごちそうしたい",oil:"毎試合リングに上がる前に、うちのムエタイオイルを使ってほしい",
  salon:"お店のポスターの顔になってほしい。毎試合ヘアセット無料",longan:"おばさんはラジオで毎試合あの子を応援してるの。村のロンガン大使になってほしい",gloves:"うちの新型グローブを誰より先に試してほしい",
  moto:"新型車のプレゼンターになってほしい。勝つほど売れる",condo:"ピン川沿いのプロジェクトの顔に、有名な選手を迎えたい"};
const PSP_REACT={
  kati:[{n:"kati",f:"happy",l:"casual",t:"わたし…自分のスポンサーがついたんですか！"},
        {n:"kati",f:"flustered",l:"casual",t:"まず市場じゅうに自慢しに行かなきゃ！ …いや、まずファイトマネーに見合うだけ練習して、自慢はそのあと"}],
  mali:[{n:"mali",f:"happy",l:"casual",t:"契約書にマリの名前が大きく…～ これはチェンマイでいちばんきれいな笑顔でカメラに写らなきゃですね"},
        {n:"mali",f:"flustered",l:"casual",t:"…これでお母さんと弟妹たちをもう少し助けられる。ありがとうございます、マネージャー"}],
  rin:[{n:"rin",f:"happy",l:"casual",t:"3回読みました。小さな字の但し書きはありません"},
       {n:"rin",f:"flustered",l:"casual",t:"…今日は一度だけ、統計の外で笑わせてください。記録はいりません"}],
  ploy:[{n:"ploy",f:"happy",l:"casual",t:"ロゴがジムの名前より大きくなければそれでいい"},
        {n:"ploy",f:"flustered",l:"casual",t:"…宣伝の撮影って笑わなきゃいけないの？いい、今夜鏡の前で練習しておく"}],
  fah:[{n:"fah",f:"pout",l:"casual",t:"ふん！ファーは別にドキドキなんかしてないからね！"},
       {n:"fah",f:"flustered",l:"casual",t:"…あんた、ファーと契約書のツーショット撮って。おばあちゃんに送るの。誰にも言わないでよ！"}]};
/* a contract that ended badly: a short, quiet scene the player can choose to walk into */
const PSP_SAD={
  kati:[{n:"nar",t:"カティはリング脇に一人で座り、トランクスから店のロゴを一針ずつほどいている"},{n:"kati",f:"sad",l:"casual",t:"糸がすごくきついんです…縫ったとき、うれしくて思いっきり引っ張ったから"},{n:"kati",f:"happy",l:"casual",t:"大丈夫です！ここ空きましたから。勝って、貼りたいって人を呼びます！"}],
  mali:[{n:"nar",t:"マリは店のポスターをそっと丸めて箱にしまっている"},{n:"mali",f:"sad",l:"casual",t:"捨てられないです。この写真、マリがいちばんきれいに笑えてるから…"},{n:"mali",f:"flustered",l:"casual",t:"少しだけ静かにさせてください。マネージャーさんは隣にいてもいいですよ"}],
  rin:[{n:"nar",t:"机の上の手紙。すべての行に下線が引いてある"},{n:"rin",f:"sad",l:"casual",t:"確認しました。向こうの理由は全部正しいです"},{n:"rin",f:"sad",l:"casual",t:"…でも、全部正しいからって、痛くないわけじゃないんです"}],
  ploy:[{n:"nar",t:"プロイは店のロゴ入りシャツを棚に掛け、ゆっくり扉を閉めた"},{n:"ploy",f:"sad",l:"casual",t:"向こうは悪くない。約束を守れなかったのは私だから"},{n:"ploy",f:"sad",l:"casual",t:"…来てくれてありがとう。何も言わなくていいよ"}],
  fah:[{n:"fah",f:"pout",l:"casual",t:"ふん！あんなスポンサー、誰がいるもんか！"},{n:"nar",t:"ファーはサンドバッグを三回蹴って、そのまま額を押し当てて動かない"},{n:"fah",f:"sad",l:"fight",t:"…ねえ、おばあちゃんにはまだ言わないで。先に新しいとこ見つけるから"}]};
{const _s=ACT.pspsign;ACT.pspsign=function(d){const f=G&&G.F[d.v],had=!!(f&&pspOf(G,f));const r=_s.apply(this,arguments);if(!f||had||!pspOf(G,f))return r;
  const D=PSP[pspOf(G,f).k],R=PSP_REACT[f.id]||[{n:"nar",t:`${f.name}満面の笑みで、グローブより強く契約書を握りしめる`}];UI.modal=null;
  playScene([{n:"nar",t:`${D.n} が契約に来た。お相手は${f.name}、場所はジム`},...R],()=>{UI.modal=null;render();},{bg:"camp",look:"casual"});return r;};}
{const _o=ACT.spopen;ACT.spopen=function(){const S=G&&spbState(G);if(S&&!S.intro){S.intro=1;save();UI.modal=null;
    playScene([{n:"coach",t:G=>`${ME(G)} ちょっと来い。スポンサーには2種類ある。ごっちゃにするなよ`},
      {n:"coach",t:"1つ目 🏠 はジム全体のもの。ジムの看板とチームTシャツにロゴを貼る。ジムが有名になるほど大手が来る"},
      {n:"coach",t:"二つ目は👤選手個人のもの。店は実力を見る。よく勝ってベルトを取れば、向こうから手紙が来るさ"},
      {n:"coach",t:"金が多いほど条件も多い。契約する前に必ずオレンジの帯を読め …ワシは一度読まずにサインしたことがある。それ以上聞くな"}],()=>{_o.apply(this,[]);},{bg:"camp",look:"casual"});return;}
  return _o.apply(this,arguments);};}
{const _pw=pspWeek;pspWeek=function(G){const before=Object.assign({},(spbState(G).pd)||{});const r=_pw.apply(this,arguments);const after=spbState(G).pd||{};
  for(const id of Object.keys(before))if(!after[id]&&G.F[id]&&PSP[before[id].k]&&(before[id].miss||0)>=2&&typeof addMail==="function"){const D=PSP[before[id].k];spbState(G).mL=Object.assign(spbState(G).mL||{},{[id]:gameWeek(G)});addMail(G,{kind:"spb",who:id,sad:id,from:D.n,title:`契約解除：${G.F[id].name}`,body:`2回続けて未達成: ${spNeed(D)} 契約はここまでとします。成績が上がったらまた話しましょう`});}return r;};}
{const _bw=spbWeek;spbWeek=function(G){const before=((G.spb&&G.spb.deals)||[]).slice();const r=_bw.apply(this,arguments);const after=(G.spb&&G.spb.deals)||[];
  for(const d of before)if(!after.includes(d)&&SPB[d.k]&&d.miss>=2&&typeof addMail==="function")addMail(G,{kind:"spb",from:SPB[d.k].n,title:"ジムのスポンサーが撤退",body:`2回続けて未達成: ${spNeed(SPB[d.k])} 今季の契約はここまでとします。ジムのスポンサー枠が空いたので、新しい相手を選べます`});return r;};}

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
  try{if(G&&!G.casual&&typeof xmasOn==="function"&&xmasOn()&&!xmasOf(G)&&!(G.flags&&G.flags.xnuch)&&evOpen(G)){
    G.flags=G.flags||{};G.flags.xnuch=1;window.__xsrc="letter";xmasRedeem();}}catch(e){}return r;};}
