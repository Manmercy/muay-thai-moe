// ================= MUAY THAI MOE — STORY & DATING CONTENT =================
// Scene step: {n:speaker, f:face, t:text|fn} | {choice:[{t,fx,then:[...]}]} | {fx:fn} | {bg:key}
// v1.38: rotate through variants so recurring scenes do not repeat word for word
const vary=(key,arr)=>{if(typeof G==="undefined"||!G)return arr[0];G.vary=G.vary||{};const i=G.vary[key]||0;G.vary[key]=i+1;return arr[i%arr.length];};
const ME=G=>G.player.name,
 // v1.41: the girls call you "ผู้จัดการ" — your name slips out now and then once close, and always once very close
 MEM=(G,k)=>{G.mem=G.mem||{};G.mem[k]=absWeek(G);}, HAS=(G,k,gap)=>G.mem&&G.mem[k]!==undefined&&absWeek(G)-G.mem[k]>=(gap||0),
 CALL=(G,id)=>{const f=G.F[id],b=f?f.bond||0:0;if(isLov(G,id)||b>=75)return G.player.name;if(b>=40&&Math.random()<.35)return G.player.name;return "マネージャー";}, PR=G=>G.player.gender==="m"?"僕":"私", PA=G=>G.player.gender==="m"?"です":"です";
const SPK={kati:{name:"カティ",color:"#e23b4e"},mali:{name:"マリ",color:"#4a7fe0"},rin:{name:"リン",color:"#3fae6a"},
  ploy:{name:"プロイ",color:"#9b62e0"},fah:{name:"ファー",color:"#e7b443"},pailin:{name:"パイリン",color:"#8e4ac3"},baibua:{name:"バイブア",color:"#e86fa0"},tabtim:{name:"タプティム",color:"#d23246"},alicia:{name:"アリシア",color:"#2f62c8"},chaba:{name:"チャバー",color:"#1f9a7a"},lada:{name:"ラダ",color:"#3ddc84"},coach:{get name(){return typeof coachNm==="function"?coachNm():"クルー・デーン";},get color(){return typeof qCoachOn==="function"&&qCoachOn()?"#2fb7a8":"#c98a5a";}},nar:{name:""},me:{name:"（あなた）"}};
const HONOR_LABEL={local:"地区大会チャンピオン",district:"郡大会チャンピオン",province:"県チャンピオン",belt:"ターペー・スタジアム王者",defense:"ターペー・スタジアム王座防衛",dm:"デスマッチ王者",rg_north:"北部王者杯",rg_isan:"イサーン王者杯",rg_central:"中部王者杯",rg_south:"南部王者杯",rgnat:"全国王者・四地方王者決定戦",rgbelt:"県王者ベルト "};
function honorLabel(kind,venue){if(kind==="rgbelt"&&venue&&typeof ROAD_DEST!=="undefined"&&ROAD_DEST[venue])return "県王者ベルト "+ROAD_DEST[venue].name;if(venue&&typeof STADIUMS!=="undefined"&&STADIUMS[venue]&&(kind==="belt"||kind==="defense"))return (kind==="belt"?"チャンピオン":"王座防衛")+STADIUMS[venue].name;return HONOR_LABEL[kind]||"チャンピオン";}
/* v1.91.14 (Man): a real award ceremony — the commentator calls the name, fireworks, the celebration song, and lines that change with
   the fighter, the kind of win and how many times she has done it. Picks are fixed per award (same save, same lines) */
const HON_GIRLS=["kati","mali","rin","ploy","fah"];
const HON_CALL={
 title:[(N,L,D)=>`決まったーっ、皆さん！${N}! ${N}、シリチャイジム所属！${L} クラス ${D}の新チャンピオン！この名前、しっかり覚えておいてください！`,
  (N,L,D)=>`試合終了！今夜は誰にも彼女を止められませんでした！盛大な拍手を、${N} ${L} クラス ${D}!`,
  (N,L,D)=>`皆さん、今まさに歴史が生まれました！${N}！シリチャイジム！${L}!`,
  (N,L,D)=>`歓声がスタジアムの裏まで響いています！${N}、見事に${L} クラス ${D}を手中に収めました！`,
  (N,L,D)=>`まだこの名前を知らない方、覚えてください…${N}! ${L} クラス ${D}、シリチャイという小さなジムから！`],
 defense:[(N,L,D,k,V)=>`まだ彼女のものです、皆さん！${N}、王座防衛！${V}での防衛、これで通算${k}度目！このベルトはまだどこにも行きません！`,
  (N,L,D,k)=>`彼女からベルトを奪おうとする者への答え、今夜出ました！${N}、防衛成功回数${k}!`,
  (N,L,D,k,V)=>`チャンピオンはやっぱりチャンピオン！${N}、今なお${V}の頂点に立っています！防衛${k}回目！`],
 ranked:[(N,L,D,k,V,R)=>`ラウンド通算ポイント、${R}の1位は…${N}、シリチャイジム！`,
  (N,L,D)=>`このラウンド、彼女ほどポイントを稼いだ選手はいません！${N}! ${L} クラス ${D}!`]};
const HON_FX={title:["最初の花火がリングの上空に上がり、黄金の花となって轟いた。続いて三発、四発、五発",
  "楽団が祝いの曲に変わり、赤と金の花火がスタジアムの屋根の上で弾ける。観客席が総立ちになった",
  "金色の紙吹雪が大きな花火とともに舞い落ち、リングサイドの子どもたちが一発ごとに歓声を上げる"],
 ranked:["リングの周りで手持ち花火が灯り、長太鼓が鳴り響く。市場の人たちも足を止めて集まってきた",
  "スタジアムの裏で小さな花火が二、三発ぽんぽんと鳴り、長太鼓の楽団がお祝いの曲を奏でる"]};
const HON_GIVE={belt:(N)=>`レフェリーがベルトを巻いたのは${N}。照明の下、彼女はそれを両手で頭上に掲げた`,cup:(N)=>`会長からトロフィーを受け取る${N}。彼女は腕をいっぱいに伸ばし、四方の観客にトロフィーを掲げた`};
const HON_SAY={
 kati:{first:["おじいちゃん…わたし、ベルトを取ったよ！おじいちゃんの写真の前に飾るからね！","やりました！みんながずっと支えてくれたおかげです。このベルトはジムみんなのものですよ！"],
  def:["まだ渡しません！欲しい人は、まずわたしを倒してからです！","おじいちゃんのベルトはまだうちのジムにあります！次も同じですよ！"],
  rank:["1位ですか！？審判が名前を読み間違えたのかと思いました！"]},
 mali:{first:["取れました～！お母さん絶対ライブ見てます～。マリ、おばあちゃんにも電話して自慢しちゃいます～","ベルトって思ったより重いんですね～。でもマリ、今夜は絶対に置きません～"],
  def:["まだマリのものです～。どのラウンドも息が切れませんでした～","次は誰が挑戦してもいいですよ～。マリ、リングの周りで踊りながら待ってます～"],
  rank:["1位ですか～？じゃあ今夜はカノムクロック二皿お願いします～"]},
 rin:{first:["計算どおりです…いえ、計算より12パーセント良い結果です。皆さん、ありがとうございます","この場所でこんな気持ちになるとは、データは教えてくれませんでした…ありがとうございます"],
  def:["防衛成功です。記録がまた一行、良くなりました","2ラウンド目で相手の試合運びは読み切っていました。なので、ベルトは元の場所のままです"],
  rank:["総合ポイント最高です。全ラウンド記録していました。審判の採点と一点残らず一致しています"]},
 ploy:{first:["…ずっしりくるね。シリチャイジムの名にかけて、恥じないように巻くよ","ベルトは何本も取ってきた。でも好きな人たちと取ったこの一本は…全然違う"],
  def:["まだ渡す時じゃない。欲しいなら一から練習し直しておいで","また防衛できた…タオケー・スアもどこかで見てるんだろうね"],
  rank:["1位もいいけど、私はベルトのほうが欲しかったな"]},
 fah:{first:["ファー、やったー！！みんな見た！？ファーはできるって言ったでしょ！","やったー！！ファー、今夜はこのベルト巻いたまま寝るから！誰にも取らせないんだからね！"],
  def:["まだファーのものだもん！！何人来ても渡さないんだから！","ファーはまだチャンピオン！明日は町じゅう走って自慢してくるんだから！"],
  rank:["1位！！ファーが1位！！誰かちゃんとメモしといてよね！"]},
 _:{first:["ベルトをジムに持ち帰りました！応援してくれた皆さん、ありがとうございます！"],def:["ベルトはまだうちのジムにあります！次もいつでもかかってきてください！"],rank:["1位です！応援してくれた皆さん、ありがとうございます！"]}};
const HON_CHEER={kati:["おめでとう！わたし、叫びすぎて声がガラガラだよ！","いけー！もっと高く掲げて！写真撮ってあるからね！"],
 mali:["おめでとうございます～。マリ、跳びすぎて靴が片方脱げちゃいました～","もっと高く掲げてください～。マリ、きれいな写真が欲しいです～"],
 rin:["おめでとうございます。この試合は金色のファイルに保存しました","統計によれば…まあ、いいです。おめでとうございます"],
 ploy:["悪くないね…次は私が次の一本を取りにいくよ","おめでとう。もうちょっと高く上げて。後ろの人たちがまだ見えてないよ"],
 fah:["すごい！！ファーだって絶対取ってやるんだから！","ファーにもベルト触らせて！ちょっとだけ！ね、ね"]};
const HON_COACH=[N=>`今夜のことを忘れるなよ、${N}。この勝利はシリチャイジムの栄誉の歴史に刻まれた`,
 (N,n)=>`うちのジムの栄誉コーナーの品も、これで${n}個になった。チャイじいさんもきっと笑いが止まらんだろう`,
 N=>`今夜は思いきり祝え。明日の朝はいつも通り5時だぞ、${N}`,
 N=>`ワシは一生ボクサーを鍛えてきたが、こういう夜にはいつまでたっても慣れん…よくやったな、${N}`];
/* v1.91.544 (Man: "accents and the way the belt is handed over must differ — they are different provinces"): province belts have their own ceremonies in src/rgd_cere.js */
function honorSteps(G,h){if(h.kind==="rgbelt"&&typeof rcSteps==="function"){const S=rcSteps(G,h);if(S)return S;}
  const f=G.F[h.id],N=f.name,label=honorLabel(h.kind,h.venue),ranked=h.kind==="local"||h.kind==="district",def=h.kind==="defense";
  let seed=0;for(const c of String(h.key||h.id+h.week))seed=(seed*31+c.charCodeAt(0))>>>0;const pick=(a,k)=>a[(seed+(k||0)*7)%a.length];
  const V=h.venue&&typeof STADIUMS!=="undefined"&&STADIUMS[h.venue]?STADIUMS[h.venue].name:(typeof STADIUMS!=="undefined"&&STADIUMS.tha?STADIUMS.tha.name:"ターペー・スタジアム");
  const k=(G.honors||[]).filter(x=>x.kind==="defense"&&x.id===h.id&&x.div===h.div&&(x.venue||null)===(h.venue||null)).length;
  const grp=ranked?"ranked":def?"defense":"title",R=h.kind==="local"?"地区大会":"郡大会";
  const S=[{n:"nar",t:ranked?`ラウンド通算ポイント、${R}の結果、${N}が1位。レフェリーが彼女をリング中央に呼び戻す`:`終了のゴング。レフェリーが${N}の腕を掲げ、リング中央へ。歓声がすべてをかき消した`},
    {n:"npc",who:"実況",img:"caster_shout",t:pick(HON_CALL[grp])(N,label,h.div,k,V,R)}];
  S.push({n:"nar",t:pick(HON_FX[ranked?"ranked":"title"],1)},{n:"nar",t:(ranked||h.kind==="province"||h.kind==="dm"?HON_GIVE.cup:HON_GIVE.belt)(N)});
  const L=HON_SAY[h.id]||HON_SAY._;S.push({n:h.id,f:"happy",l:"fight",t:pick(ranked?L.rank:def?L.def:L.first,2)});
  const fan=HON_GIRLS.filter(id=>id!==h.id&&G.F[id]&&G.F[id].camp==="player"&&(G.F[id].bond||0)>=40).sort((a,b)=>(G.F[b].bond||0)-(G.F[a].bond||0))[0];
  if(fan)S.push({n:fan,f:"happy",l:"casual",t:pick(HON_CHEER[fan],3)});
  const n=(G.honors||[]).filter(x=>G.F[x.id]&&G.F[x.id].camp==="player").length;S.push({n:"coach",t:pick(HON_COACH,4)(N,n)});
  return S;}
// v1.7: bonds deepen by chapter — the ceiling rises as the season's story moves on
const bondCap=G=>100;
// v1.44: bond grows a bit faster, and the girls who join later catch up while still distant
const BOND_MUL=.3,BOND_LATE=["mali","rin"];
const absWeek=G=>((G.season||1)-1)*52+G.week;
const add=(G,id,k,v)=>{const f=G.F[id];if(!f)return;if(k==="bond"&&v>0&&typeof partners==="function"&&LOVE_IDS.includes(id)&&!isPartner(G,id)){const n=partners(G).length;if(n)v*=n>=2?.7:.85;}/* v1.89.11: courting while taken is slower · v1.90.12 (Man): softer, was .75/.6 */if(k==="bond"&&v>0)f.lastTouch=absWeek(G);if(k==="bond"&&v>0&&typeof xlIs==="function"&&xlIs(id)&&!xlLov(G,id))v*=XL_SLOW;/* v1.91.124 (Man): Baiyok and Pailin warm up slowly */if(k==="bond"&&v>0)v=Math.max(.5,Math.round(v*BOND_MUL*(BOND_LATE.includes(id)&&(f.bond||0)<50?1.6:1)*2)/2);
  if(k==="bond"){const lv0=heartLv(f).lv;/* v1.86: affection past 100 keeps counting as heart levels (bond itself stays 0–100 for every existing check) */
    if(v>=0){const tot=(f.bond||0)+(f.bondX||0),cap=heartAt(heartCapLv(G));v=tot>=cap?0:Math.min(v,cap-tot);/* v1.89.11: chapter cap, never takes away what she already has */
      const t=(f.bond||0)+v;f.bond=Math.min(100,t);if(t>100)f.bondX=(f.bondX||0)+(t-100);}
    else{let d=-v;const x=Math.min(f.bondX||0,d);if(x>0){f.bondX-=x;d-=x;}if(d>0)f.bond=Math.max(0,(f.bond||0)-d);}
    const lv1=heartLv(f).lv;if(lv1>lv0&&G.F[id].met)G.heartNews=(G.heartNews||[]).concat([{id,lv:lv1,week:G.week}]).slice(-8);return;}
  f[k]=Math.max(0,Math.min(100,f[k]+v));};
/* v1.86: heart levels — Lv.1–10 are the first 100 points (10 per level); past that each level asks a little more, with no ceiling */
/* v1.90: one ladder — the same names as the relationship tiers (คนรู้จัก / เพื่อนร่วมค่าย / คนสนิท / คนพิเศษ), carried on to ♥30; lovers climb their own ladder */
const HEART_TIERS=[[1,"知り合い"],[3,"ジム仲間"],[5,"親しい人"],[8,"特別な人"],[10,"深い絆"],[15,"以心伝心"],[20,"離れられない"],[25,"一番大切な人"],[30,"リングの相棒"]];
const LOVER_TIERS=[[1,"恋人"],[15,"心の通う恋人"],[20,"離れられない二人"],[25,"未来のパートナー"],[30,"人生のパートナー"]];
const hTot=f=>((f&&f.bond)||0)+((f&&f.bondX)||0);
/* v1.91.475 (Man, 15 Dec: "no switch — the player's own choices decide what each relationship becomes, and with whom"):
   every answer in a bond scene leans her a little towards love (+1) or friendship (-1) — G.lean[id], never shown.
   At closeness 75 + trust 40 a friendship lean gets the promise scene (PACT_EVENTS) instead of a confession; either scene can turn the other way.
   Once she is a sworn friend (G.rel.per[id]="friend") she climbs her own ladder (FRIEND_TIERS) and never confesses; telling her yourself still works. */
const FRIEND_TIERS=[[1,"知り合い"],[3,"ジム仲間"],[5,"親しい人"],[8,"心の友"],[10,"ジムの姉妹"],[15,"心の通う姉妹"],[20,"シリチャイ・ファミリー"],[25,"親友"],[30,"リングの相棒"]];
function relMode(G,id){const R=G&&G.rel;return (R&&id&&R.per&&R.per[id])||"love";}
const leanOf=(G,id)=>(G&&G.lean&&G.lean[id])||0;
function leanAdd(G,id,v){G.lean=G.lean||{};G.lean[id]=Math.max(-6,Math.min(6,(G.lean[id]||0)+v));}
function setFriend(G,id,on){G.rel=G.rel||{};G.rel.per=G.rel.per||{};if(on)G.rel.per[id]="friend";else delete G.rel.per[id];}
const platonic=(G,id)=>relMode(G,id)==="friend";
const isPact=(G,id)=>!!(G&&G.pact&&G.pact[id]!=null);
// relationship state, written to work with a single romance (G.romance) and with several lovers / promises / exes (G.lovers, G.promise, G.exAbs)
function relState(G,id){if(!G||!id)return null;const L=Array.isArray(G.lovers)?G.lovers:(G.romance?[G.romance]:[]);if(L.includes(id))return "lover";
  if(G.promise&&G.promise[id]!=null)return "promise";if(G.exAbs&&G.exAbs[id]!=null)return "ex";const R=G.region;if(R&&R.lov&&R.lov[id]!=null)return "lover";if(R&&R.ex&&R.ex[id]!=null)return "ex";if(G.xlov&&G.xlov[id]!=null)return "lover";if(G.xlex&&G.xlex[id]!=null)return "ex";return null;} /* v1.91.28: regional champions keep their own romance track (G.region.lov / .ex) */
/* v1.89.11: Lv.30 is the top at 1,000 points — each step past 100 asks a little more (15 → 80) */
const HEART_STEPS=[15,20,20,25,30,35,35,40,45,45,50,55,60,60,65,70,75,75,80],HEART_MAX=30,HEART_TOP=1000;
const heartStep=n=>HEART_STEPS[n-11]||0; // points from Lv.n to Lv.n+1, for 11 ≤ n < 30
const heartAt=lv=>lv<=10?(lv-1)*10:100+HEART_STEPS.slice(0,lv-11).reduce((a,b)=>a+b,0);
function heartLv(f){const b=Math.max(0,Math.min(100,(f&&f.bond)||0)),x=Math.max(0,(f&&f.bondX)||0);
  if(b<100){const lv=1+Math.floor(b/10);return {lv,into:b-(lv-1)*10,need:10,total:b};}
  let lv=11,left=x;while(lv<HEART_MAX&&left>=heartStep(lv)){left-=heartStep(lv);lv++;}
  if(lv>=HEART_MAX)return {lv:HEART_MAX,into:1,need:1,total:Math.min(HEART_TOP,100+x),max:true};
  return {lv,into:left,need:heartStep(lv),total:100+x};}
/* v1.89.11: how far hearts can go in each chapter — province Lv.20 · regional Lv.25 · national Lv.28 · international Lv.30 */
const heartCapLv=G=>G&&G.flags&&G.flags.intl?30:G&&G.flags&&G.flags.national?28:G&&G.region?25:20;
const heartCapped=(G,f)=>!!(G&&f)&&(f.bond||0)+(f.bondX||0)>=heartAt(heartCapLv(G));
const HEART_NEXT={20:"地方編でLv.25まで解放",25:"全国編でLv.28まで解放",28:"インター編でLv.30まで解放",30:""};
const heartTier=(lv,id)=>{const st=typeof G!=="undefined"&&G?relState(G,id):null;if(st==="ex")return "元恋人";const T=st==="lover"?LOVER_TIERS:id&&typeof G!=="undefined"&&G&&platonic(G,id)?FRIEND_TIERS:HEART_TIERS;
  let n=T[0][1];for(const [m,t] of T)if(lv>=m)n=t;return st==="promise"&&lv>=8&&lv<15?"約束を交わした人":n;};

const EVENTS=[
 {id:"prologue",look:"train",bg:"bus",steps:[
  /* v1.91.573 (Man, 28 Dec: "the opening was cut so short it lost the game's atmosphere — I want 10/10"): the grandfather's letter, the faded sign, Kru Daeng walking out and the silence after the debt are back
     (v1.91.482 had trimmed them), and the evening ends on the temple fair's loudspeakers across the fields: the reason for the first week — train, take the fight, go up. Camera, rain and sound live in opening.js */
  {n:"nar",t:"雨が上がったばかりだ。バンコクからバスに揺られて丸一日、あなたは子どもの頃に暮らした小さな町に着いた"},
  {n:"nar",bg:"letter",t:"隣の席に、おじいさんの手紙がある。震えてはいるけれど、きちんと整った字だ"},
  {n:"nar",lt:1,t:"「かわいい孫へ。この手紙が届いたなら、じいちゃんはもう安らかに旅立ったということだ」"},
  {n:"nar",lt:1,t:"「じいちゃんが一生をかけて作ったジムを、お前に託したい」"},
  {n:"nar",lt:1,t:"「残っている選手はひとりだけ、カティという子だ。あの子には闘う心がある。どうか面倒を見てやってくれ — チャイじいさん」"},
  {n:"nar",bg:"gymdusk",t:"シリチャイジムの看板は色あせて、ほとんど読めない。それでも中からはサンドバッグを打つ音がする。誰かがまだ練習している"},
  {vid:"kati_meet"}, /* v1.91.374 (Man): an anime clip of Kati at the heavy bag, turning to see you */
  {n:"kati",f:"surprised",t:"だれっ！？あっ、ごめんなさい！扉の音がして、びっくりしちゃって"},
  /* v1.91.358 (Man): the manager creator is skipped on a first visit, so Kati asks the name here — one box, the default is already filled in */
  {n:"kati",f:"flustered",t:"待って…チャイおじいちゃんのお孫さんですよね！カティです！顔は覚えてるんですけど、お名前、何でしたっけ？"},
  {ask:"name"},
  {n:"kati",f:"happy",t:G=>`${G.player.name}！そうそう、おじいちゃんもそう呼んでました！ちょうどよかった、パンチ三発、タイミングを見てもらえますか？`},
  {play:"pbag"}, /* v1.91.567: the bicycle in the ditch is told between the punches */
  {n:"kati",f:"sad",t:"今、このジムの選手はわたしひとりなんです。ほかのみんなは黄金虎に移っちゃって"},
  {n:"kati",f:"flustered",t:"それで…本当に、ここにいてくれるんですか？",choice:[
   {t:"そう。じいちゃんにこのジムを任された",fx:G=>add(G,"kati","bond",4),then:[{n:"kati",f:"happy",t:"おじいちゃん、あなたのことをよく話してたんですよ！いつか必ず帰ってくるって"}]},
   {t:"このジムがまだやっていけるのか知りたい",fx:G=>add(G,"kati","trust",4),then:[{n:"kati",f:"flustered",t:"やっていけますよ！このジムを信じてくれる人があとひとりいれば、わたしが証明してみせます"}]}]},
  {n:"nar",t:"白髪まじりの老人がジムの裏から出てきた。肩にタオルをかけ、腕は今も練習をやめたことのない人のように引き締まっている"},
  {n:"coach",t:"わしはクルー・デーン。おまえのじいさんの一番弟子だ。このジムにはもう四十年いる"},
  {n:"coach",t:"はっきり言う。ジムの借金は120,000バーツ、毎月5,000ずつ返してる"},
  {n:"nar",t:"しばらく誰も口を開かなかった。カティはバンテージをぎゅっと握りしめた。それでも目はそらさない"},
  {n:"kati",f:"happy",t:"あなたが残ってくれるなら、わたしも戦い続けます。よろしくお願いします、マネージャー！"},
  {n:"nar",bg:"camp_night",show:[],t:"日が暮れた。縁日のスピーカーの声が、田んぼの向こうから流れてくる"},
  {n:"kati",f:"happy",t:"マネージャー、わたし、あのリングに上がりたいです！"},
  {n:"coach",t:"闘いたいなら、まず練習だ。明日の朝から始めるぞ"},
  {card:"arc1"}]},

 {id:"kati_why",look:"train",when:G=>G.week>=3, /* v1.91.482: week 3, so week 2 opens with one scene (rival_meet) */bg:"night",steps:[
  {n:"nar",t:"夜の九時。ジムの明かりはひとつだけ点いている。カティがガムテープで補修したサンドバッグを蹴っている"},
  {n:"me",t:G=>`もう遅いよ。どうして帰らないの`},
  {n:"kati",f:"happy",t:"もう少しだけ練習したいんです…マネージャー、知ってます？黄金虎ジムから三回も誘われたんですよ。お給料もここよりずっといいんです"},
  {n:"kati",f:"sad",t:"でもこのジムは、誰も信じてくれなかったときに、初めて「お前は戦える」って言ってくれた場所なんです"},
  {choice:[
   {t:"残ってくれてありがとう。後悔はさせない",fx:G=>{add(G,"kati","trust",6);MEM(G,"kati_promise");},then:[{n:"kati",f:"happy",t:"じゃあ、その言葉覚えておきますね。取り消しは禁止ですよ！"}]},
   {t:"じゃあカティ自身は、何のために戦いたいの",fx:G=>add(G,"kati","bond",6),then:[
     {n:"kati",f:"flustered",t:"…そんなこと聞かれたの、初めてです"},
     {n:"kati",f:"happy",t:"古いジムの女の子でもチャンピオンになれるって、みんなに見せたいんです。お金も名声もいらない、心があればそれでいいって"}]}]}]},

 /* v1.91.438 (Man, 11 Dec): Kati's charm is being ordinary — a shy child who found a friend in Muay Thai when her world broke. Grandpa Chai's first words to her, passed on to a silent kid in her Saturday class */
 {id:"kati_lang",look:"train",when:G=>G.week>=5&&inCamp(G,"kati")&&!!(G.seen&&G.seen.kati_why)&&hAt(G,"kati")>=10,bg:"gym",steps:[
  {n:"nar",t:"土曜の朝。カティの子どもクラスに新しい子が来た。小さな女の子がカバンを抱えてリングの柱の陰に立ったまま、一時間ずっと誰とも話さない"},
  {n:"kati",f:"happy",t:"大丈夫です。今は見させてあげましょう…わたしも昔、あそこに立ってたんです"},
  {n:"me",t:G=>`あそこ？柱の陰に？`},
  {n:"kati",f:"sad",t:"お父さんとお母さんに初めてここへ連れてこられたとき、わたし誰とも話さなかったんです。一日じゅうあの柱にしがみついてました"},
  {n:"nar",t:"古い記憶がよみがえる。髪ゴムがほどけかけた小さな女の子が柱の陰でじっと立っている。白髪の老人が歩いてきて目の前にしゃがみ、ミットを差し出した"},
  {n:"npc",who:"チャイじいちゃん",t:"しゃべらなくてもいいんだよ。ムエタイってのはな、二人で打ち合って初めてムエタイになるんだ"},
  {n:"npc",who:"チャイじいちゃん",t:"これもひとつの言葉みたいなもんだ。口で話すのが苦手なら、お前のムエタイで伝えればいい"},
  {n:"nar",t:"女の子はミットを一度だけ、そっと打った。じいさんが大声で笑い、ジムの前で待っていた両親が振り返った"},
  {n:"kati",f:"happy",t:"わたしの最初のパンチ、すごく弱かったんです。でもおじいちゃんは、一番はっきり聞こえたって"},
  {n:"nar",t:"カティは立ち上がってミットを手に取り、その子の前まで歩いてしゃがんだ"},
  {n:"kati",f:"happy",t:"しゃべらなくてもいいよ。ムエタイは二人で打ち合うものだから…パンチでお姉さんに教えてくれる？"},
  {n:"nar",t:"トン、と小さな音がひとつ。カティがこちらを振り向いて笑った。朝から一番の笑顔だった"},
  {choice:[
   {t:"じいちゃんも、その言葉が受け継がれて喜んでるだろうね",fx:G=>add(G,"kati","bond",3),then:[{n:"kati",f:"flustered",t:"…おじいちゃんの言葉を借りただけです。でもいつかあの子がまた誰かに伝えたら、もうおじいちゃんだけの言葉じゃなくなりますね"}]},
   {t:"じゃあ今日は、ムエタイで話そうか",fx:G=>add(G,"kati","trust",3),then:[{n:"kati",f:"happy",t:"はい！夕方、ミットを3ラウンド持ってくださいね。話したいことがたくさんあるんです"}]}]}]},
 /* v1.91.443 (Man: "let people see their charm, lots of it — tie the knots to the relationship and spread them out"): one small early moment per girl at heart 1+, hinting at the side the knot scene opens */
 {id:"kati_blue",look:"train",bg:"camp",when:G=>inCamp(G,"kati")&&G.week>=3&&hAt(G,"kati")>=1,steps:[
  {n:"nar",t:"朝のランニング。カティは村の外れをぐるりと回り、色あせた水色の小さな家の前で止まった。家の前の木のブランコが風で小さく揺れている"},
  {n:"nar",t:"彼女は鍵を開けて窓を二枚開け、また元どおりにドアを閉めた。一分もかからなかった"},
  {n:"kati",f:"happy",l:"casual",bg:"train",t:"窓を開けに寄っただけです。家が息できるように…行きましょう、あと三キロあります"},
  {choice:[
   {t:"何も聞かず、隣を並んで走る",fx:G=>{add(G,"kati","trust",2);},then:[{n:"nar",t:"カティは少しだけペースを上げた。でも振り向いて笑った。何も説明しなくていい笑顔だった"}]},
   {t:"誰の家？",fx:G=>{add(G,"kati","bond",1);},then:[{n:"kati",f:"flustered",l:"casual",bg:"train",t:"…今度話しますね。今日はまず走らせてください"}]}]}]},
 {id:"mali_flowers",look:"casual",bg:"camp",when:G=>inCamp(G,"mali")&&G.week>=4&&hAt(G,"mali")>=1,steps:[
  {n:"nar",t:"ジムの入口に花束と手紙が置いてある。宛名はマリ。今月これで三つ目だ"},
  {n:"kati",f:"surprised",l:"casual",t:"またなの！？マリのファンクラブ、もう軍隊だね！"},
  {n:"mali",f:"happy",l:"casual",t:"ファンクラブじゃないですよ～。マリが笑ってるのを見て、マリのことを知ってる気になってるだけです"},
  {n:"nar",t:"マリは手紙を最後まで丁寧に読み、きちんと畳んでしまうと、花をジムの前の祠に供えた"},
  {choice:[
   {t:"どうして誰にも返事しないの",fx:G=>{add(G,"mali","bond",1);},then:[{n:"mali",f:"happy",l:"casual",t:"…返事して、もしいつかマリが笑わなくなったら、その人はまだ好きでいてくれますか？なんて、冗談です～"}]},
   {t:"最後まで読むんだね。優しいな",fx:G=>{add(G,"mali","trust",2);},then:[{n:"mali",f:"flustered",l:"casual",t:"一生懸命書いてくれたんですから、マリも一生懸命読まないと"}]}]}]},
 {id:"rin_flinch",look:"train",bg:"gym",when:G=>inCamp(G,"rin")&&G.week>=5&&hAt(G,"rin")>=1,steps:[
  {n:"nar",t:"練習生の子がノートを見せようとリンに駆け寄る。リンは気づく前にガードを上げ、半歩下がった"},
  {n:"rin",f:"flustered",l:"casual",bg:"train",t:"…すみません、反射です。私の反応速度は平均より高いので"},
  {n:"nar",t:"子どもは笑って走っていった。リンは眼鏡を押し上げる。手がまだ少し震えている"},
  {choice:[
   {t:"数字で説明しなくてもいいよ",fx:G=>{add(G,"rin","trust",2);},then:[{n:"rin",f:"sad",l:"casual",bg:"train",t:"…はい。いつか言葉で説明できるようになったら、あなたに話します"}]},
   {t:"いい反射神経だね。ボクサー向きだ",fx:G=>{add(G,"rin","bond",1);},then:[{n:"rin",f:"happy",l:"casual",bg:"train",t:"そうですね…リングの上で使うほうが、下で使うよりずっといいです"}]}]}]},
 {id:"fah_hood",look:"casual",bg:"market",when:G=>inCamp(G,"fah")&&absWeek(G)>=(((G.flags||{}).fahJoinedAbs)??-99)+2&&hAt(G,"fah")>=1,steps:[
  {n:"nar",t:"ファーがジムの台所の買い出しに連れていってくれた。十歩も歩かないうちに声をかけられる。八百屋のおばさん、自動車修理屋のおじさん、氷売りのお兄さん"},
  {n:"npc",who:"八百屋のおばさん",t:"ファーちゃん！野菜ひと束持っていきな、お金はいらないよ！"},
  {n:"fah",f:"happy",l:"casual",t:"おばちゃんはね、ファーがムーカタ屋で皿洗いしてた頃から面倒見てきたんだよ。この辺のみんなでファーを育てたようなもんさ"},
  {n:"nar",t:"おばさんが向こうを向いた隙に、ファーは野菜かごの下にお金をそっと置き、急いで歩き出した"},
  {choice:[
   {t:"見てたよ、お金置いたの",fx:G=>{add(G,"fah","bond",2);},then:[{n:"fah",f:"flustered",l:"casual",t:"置いてない！お金が勝手に落ちたの！…おばさんには言わないでよね"}]},
   {t:"みんなに愛されてるんだね",fx:G=>{add(G,"fah","trust",2);},then:[{n:"fah",f:"pout",l:"casual",t:"…お年寄りと子どもにはね。同い年の男はみんな逃げてくんだから"}]}]}]},
 {id:"ploy_quiet",look:"train",bg:"camp",when:G=>inCamp(G,"ploy")&&absWeek(G)>=(((G.flags||{}).ployJoinedAbs)??-99)+2&&hAt(G,"ploy")>=1,steps:[
  {n:"nar",t:"今朝、練習生の子がランニングの途中で倒れた。三日も朝ごはんを食べていなかったらしい。家にお金がないのだ"},
  {n:"nar",t:"次の日から毎朝、その子のカバンの横に牛乳パックとパンが置かれるようになった。誰が置いたのか、誰も見ていない"},
  {n:"nar",t:"ただ、ある日いつもより早く起きたあなたは、プロイがそれを置いて何事もなかったようにランニングに戻るのを見た"},
  {n:"ploy",f:"happy",l:"casual",bg:"train",t:"…言わなくていいよ。あの子が恥ずかしい思いをしないように"},
  {choice:[
   {t:"じゃあ明日はもう一パック買っておくよ",fx:G=>{add(G,"ploy","bond",2);},then:[{n:"ploy",f:"happy",l:"casual",bg:"train",t:"…二パックにして。もうひとりの子も痩せてきてる"}]},
   {t:"本当にみんなのことを気にかけてるんだね",fx:G=>{add(G,"ploy","trust",2);},then:[{n:"ploy",f:"flustered",l:"casual",bg:"train",t:"遠くから気にかけてるだけ。それ以上近いのは苦手なんだ"}]}]}]},
 {id:"rival_meet",look:"casual",pri:3,when:G=>G.week>=(typeof lean2==="function"&&lean2()&&(G.season||1)===1?3:2),bg:"fair",steps:[ /* v1.91.322 (Man): new players met only Kati for four weeks — Ploy and Fah now show up right after week 1 (nobody joins earlier) */
  {n:"nar",t:"土曜の夜のナイトマーケット。カティとバンテージを買いに来たのに、会いたくない相手に出くわした"},
  {n:"fah",f:"happy",t:"あれ、カティ。まだジム畳んでないんだ？新人マネージャーが来たって聞いたけど"},
  {n:"fah",f:"happy",t:G=>`これがチャイおじさんの孫？…ムエタイはエクセルの表の中でやるもんじゃないって、わかってるといいけど`},
  {n:"kati",f:"angry",t:"ファー！もうちょっと言い方考えて"},
  {choice:[
   {t:"じゃあ、リングの上で会おう",fx:G=>{add(G,"kati","morale",5);add(G,"kati","trust",3);add(G,"fah","bond",5);},then:[{n:"fah",f:"happy",t:"ふん、そういうの嫌いじゃないよ。ストレートでいいじゃん。逃げないでよね"}]},
   {t:"そっちがうちの選手を全部引き抜いたくせに、まだ馬鹿にしに来るの",fx:G=>{add(G,"kati","bond",4);add(G,"ploy","bond",3);},then:[{n:"ploy",f:"happy",t:"みんな自分で選んだんです。うちのジムは誰にも無理強いしてません"}]}]},
  {n:"ploy",f:"happy",t:"私はプロイ。黄金虎ジムのキャプテン。ファーの代わりに謝るよ。あの子、考えなしにしゃべるから"},
  {n:"ploy",f:"happy",t:"でも県のリングのレベルは低くないよ。チャイさんのジムが、あの人の名前を汚さないといいけど"},
  {n:"nar",t:"二人は去っていった。カティはプロイの背中からずっと目を離さなかった"},
  {n:"kati",f:"sad",t:"…プロイ先輩はわたしと同じA級で、三年間誰にも負けてないんです。二回戦ったけど、二回とも負けました"},
  {n:"kati",f:"angry",t:"先輩は生まれつき強いんです。わたしは三倍練習してやっと追いつけるくらい…でも今年こそ追いつきます！"},
  {fx:G=>{G.F.ploy.met=true;G.F.fah.met=true;}}]},

 {id:"first_student",look:"casual",when:G=>G.week>=3,bg:"camp",steps:[
  {n:"nar",t:"日曜の午後。小さな男の子がジムのフェンスにしがみついている。手にはマンゴーがいっぱい入った袋"},
  {n:"coach",t:"あれはカレー屋のセーンおばさんの息子です。ずっとムエタイを習いたがってたんですけど、家があまり裕福じゃなくて"},
  {n:"nar",t:"男の子がマンゴーの袋を差し出す。「今月はマンゴーで払ってもいいですかって、お母さんが」"},
  {n:"kati",f:"happy",t:"マネージャー、わたしが教えます。わたしもお金がないところから始めたんです"},
  {choice:[
   {t:"弟子にしよう。マンゴーも立派な月謝だ",fx:G=>{add(G,"kati","bond",5);add(G,"kati","morale",6);G.rep+=.5;G.stu=Math.min(studentCap(G),(G.stu||1)+2);},then:[
     {n:"kati",f:"flustered",t:"やったー！わたしの初めての弟子です！"},
     {n:"nar",t:"翌週、セーンおばさんがこの話を市場じゅうに広め、新しい生徒がさらに二人ジムに入ってきた"}]},
   {t:"ジムもまだ苦しい。お金のほうがいいな",fx:G=>{G.cash+=600;},then:[
     {n:"nar",t:"セーンおばさんは隣の家に走ってお金を借り、600バーツを払った。男の子はうつむいたまま、黙ってジムに入っていった"},
     {n:"kati",f:"sad",t:"…はい"}]}]}]},

 {id:"early_ad",look:"casual",when:G=>G.week>=7,bg:"camp",steps:[
  {n:"nar",t:"お寺前のソムタム屋のテーウおばさんが、スマホを持ってジムに入ってきた"},
  {n:"nar",t:"「プーパラーのソムタムのCM動画を撮るんだけどね、このジムの選手にクロックを蹴って見せてほしいのよ。2,500出すよ」"},
  {n:"kati",f:"flustered",t:"クロックを…蹴るんですか"},
  {choice:[
   {t:"引き受けよう！ジムにはお金が必要だ",fx:G=>{G.cash+=2500;G.rep+=1;add(G,"kati","fatigue",4);},then:[
     {n:"nar",t:"カティが空中でクロックを蹴り割る動画は二十万回再生。テーウおばさんのソムタムは午後一時に売り切れた"},
     {n:"kati",f:"happy",t:"あのクロック、一部の対戦相手より硬かったです"}]},
   {t:"クルー・デーンに行ってもらおう",fx:G=>{G.cash+=1200;add(G,"kati","bond",3);},then:[
     {n:"coach",t:"ワシはクロックは蹴れるが、踊りはせんぞ。先に言っておく"},
     {n:"nar",t:"結局、クルー・デーンは踊った"}]}]}]},

 {id:"mali_meet",look:"fight",when:G=>G.week>=4,bg:"fair_fest",steps:[
  {n:"nar",t:"年に一度のお寺の祭り。観覧車の横に仮設のリングが建ち、楽団の音があたり一面に響く"},
  {n:"nar",t:"髪をお団子にしてプルメリアを挿した小柄な女の子が、体の大きな相手を蹴りで後ずさりさせている"},
  {n:"mali",f:"happy",t:"やった～！勝ちました～。みなさん、ありがとうございます！"},
  {n:"mali",f:"happy",t:G=>`あれ、シリチャイジムの方ですか？マリっていいます。田舎から出てきて、お寺の祭りを回って試合して、家に仕送りしてるんです`},
  {n:"mali",f:"sad",t:"マリを入れてくれるジムなんてないですよ。小さすぎるから大きいリングは無理だって"},
  {choice:[
   {t:"うちのジムは小さいけど、本気の試合をさせてあげる",fx:G=>{add(G,"mali","trust",8);add(G,"mali","bond",4);MEM(G,"mali_promise");},then:[{inject:G=>maliEarly(G)?[{n:"mali",f:"flustered",t:"本当ですか…じゃあ、約束してるお祭りの試合を全部終えたら、ジムまで会いに行きますね！"},{n:"nar",t:"マリは試合のポスターの裏に「シリチャイ」と書き、二重線を引いた。"}]:[{n:"mali",f:"flustered",t:"本当ですか…じゃあ、マリ、ジムを見に行きますね！"},{n:"nar",t:"マリは「ジム＆お金」タブでジムに迎え入れられます"}]}]},
   {t:"すごくきれいなキックだった。また会おう",fx:G=>add(G,"mali","bond",3),then:[{n:"mali",f:"happy",t:"また会いましょうね！ちっちゃい選手が欲しくなったら、お寺の祭りまで会いに来てください！"}]}]},
  {fx:G=>{G.F.mali.met=true;if(maliEarly(G))G.flags.maliSoon=1;else G.flags.maliRecruit=true;}}]},
 /* v1.91.569 (Man, 28 Dec): she waited in the queue until week 15 and a player saw nobody but Kati for three months. Now she is met around week 6 and comes to the gate herself when a second wage has always been affordable */
 {id:"mali_come",look:"casual",when:G=>!!(G.flags||{}).maliSoon&&(G.week>=14||(G.season||1)>1)&&G.F.mali.camp==="free",bg:"camp_day",steps:[
  {n:"nar",t:"土曜の朝。門の前で、小さな人影がつま先立ちでジムの看板を読んでいる。お団子髪に、あの日と同じプルメリア。"},
  {inject:G=>HAS(G,"mali_promise")?[{n:"mali",f:"happy",l:"casual",t:"約束どおり来ました～ お祭りは全部終わって六勝です。おまけに焼き鳥を二羽もらっちゃいました！"}]:[{n:"mali",f:"happy",l:"casual",t:"ちょうど近くを通りかかったんです～…二つ隣の郡から。六勝して、おまけに焼き鳥を二羽もらっちゃいました！"}]},
  {n:"kati",f:"surprised",l:"train",t:"この小ささで六勝！？…で、もう一羽はどこですか？"},
  {n:"mali",f:"flustered",l:"casual",t:"もう一羽は…途中でいなくなりました"},
  {n:"nar",t:"マリの口元はまだ少しテカっている。· マリは「ジム＆お金」タブでジムに迎え入れられます"},
  {fx:G=>{G.flags.maliRecruit=true;G.flags.maliSoon=0;}}]},

 {id:"rin_meet",look:"casual",when:G=>G.week>=14,bg:"camp",steps:[
  {n:"nar",t:"眼鏡をかけた女性がジムの前に立っている。手のタブレットには、あなたのジムの最新試合の動画が映っている"},
  {n:"rin",f:"happy",t:"こんにちは。リンです。以前は黄金虎ジムにいましたが、あそこはデータに耳を貸さないので辞めました"},
  {inject:G=>G.seen.rin_note?[{n:"kati",f:"surprised",l:"train",t:"待って…先月郵便受けに挟まってた名無しのメモの字、リンさんだったんですか！"},{n:"rin",f:"flustered",t:"…はい。あなたのジムがデータを使うかどうか知りたかったんです。結果、使いました。それがここに来た理由です"}]:[]},
  {n:"rin",f:"flustered",t:"あなたのジムの最新試合、3ラウンドでカウンターのタイミングを14回逃していました。ここを直せば結果は変わります"},
  {n:"rin",f:"happy",t:"私はまだ試合に出たいです。それに分析も手伝いたい。あなたのジムに払えるなら、ですが"},
  {choice:[
   {t:"うちのジムは、そういう考え方の人を歓迎するよ",fx:G=>{add(G,"rin","trust",8);},then:[{n:"rin",f:"happy",t:"良かったです。では契約の話をしましょう"},{n:"nar",t:"リンは「ジム＆お金」タブでジムに迎え入れられます"}]},
   {t:"先に予算を確認させて",fx:G=>add(G,"rin","bond",2),then:[{n:"rin",f:"happy",t:"妥当ですね。感情で決めない人は好きです"}]}]},
  {fx:G=>{G.F.rin.met=true;G.flags.rinRecruit=true;}}]},

 {id:"first_win",look:"casual",when:G=>!!G.flags.firstWin,bg:"food",steps:[
  {n:"nar",show:[{id:"npc:padaeng"}],t:"その夜、ジム全員でデーンおばさんのカオソーイ屋に祝いに行った。おばさんはゆで卵を一人二個ずつおまけしてくれた"},
  {n:G=>G.flags.firstWin,f:"happy",t:"勝ちました！本当に勝ったんです！作戦を立ててくれてありがとうございます、マネージャー"},
  {n:"coach",t:"このジムにとって二年ぶりの勝利だ。チャイじいさんも空の上で笑っとるだろう"},
  {inject:G=>G.flags.firstWin==="kati"?[{n:"nar",show:[{id:"npc:nun_cheer"}],t:"店のドアがばんと開き、カフェのエプロンをつけた女の子が「カティ シリチャイ」と大きく書いた段ボールのプラカードを持って駆け込んできた"},{n:"kati",f:"surprised",t:"ヌン！！市場から直接来たの？…しかもまたわたしの名前、つづり間違えてる！"},{n:"kati",f:"happy",t:"マネージャー、こちらヌンです。小学一年からの友達で、全部の試合を応援しに来てくれるんですけど、一度もつづりを合ってたことがないんです"},{fx:G=>{(G.flags=G.flags||{}).nunMet=1;}}]:[]},
  {fx:G=>{add(G,G.flags.firstWin,"bond",5);add(G,G.flags.firstWin,"trust",3);}}]},

 {id:"first_loss",look:"fight",when:G=>!!G.flags.firstLoss,bg:"night",steps:[
  {n:"nar",t:"試合後、控え室は扇風機の音が聞こえるほど静かだった"},
  {n:G=>G.flags.firstLoss,f:"sad",t:"…ごめんなさい、うまくできませんでした。明日、練習を増やしてもいいですか"},
  {choice:[
   {t:"まずは休もう。それから、どう感じたか聞かせて",fx:G=>{const id=G.flags.firstLoss;add(G,id,"bond",4);add(G,id,"morale",6);G.F[id].plan={preset:"rest",intensity:"normal"};},
    then:[{n:G=>G.flags.firstLoss,f:"flustered",t:"…ありがとうございます。誰かが聞いてくれるだけで、すごく楽になります（回復メニューを組みました）"}]},
   {t:"よし、練習を増やそう",fx:G=>{const id=G.flags.firstLoss;G.F[id].fatigue=Math.min(100,G.F[id].fatigue+10);add(G,id,"trust",-3);add(G,id,"morale",3);G.F[id].plan={preset:"balanced",intensity:"heavy"};},
    then:[{n:G=>G.flags.firstLoss,f:"happy",t:"はい！…（まだ疲れているのに笑っている）"}]},
   {t:"クルー・デーンと一緒に映像を見て、どこでミスしたか探そう",fx:G=>{const id=G.flags.firstLoss;add(G,id,"trust",4);G.F[id].prepBonus=true;},
    then:[{n:"coach",t:"見たか。右を打つたびにガードが下がっとる。次の試合でここを直せば勝てる（次の試合に準備ボーナス）"}]}]}]},

 {id:"fatigue_warn",look:"train",when:G=>Object.values(G.F).some(f=>f.camp==="player"&&f.fatigue>=72),bg:"camp",steps:[
  {n:"coach",t:G=>{const f=Object.values(G.F).find(f=>f.camp==="player"&&f.fatigue>=72);G.flags.tiredId=f.id;return `${f.name}の疲労がかなり溜まっている。このまま追い込むと故障のリスクがある`;}},
  {n:G=>G.flags.tiredId,f:"happy",t:"大丈夫です、まだいけます！あと少しで強くなれるんです"},
  {choice:[
   {t:"一週間の休養を命じる",fx:G=>{const f=G.F[G.flags.tiredId];f.plan={preset:"rest",intensity:"normal"};add(G,f.id,"trust",6);},then:[{n:G=>G.flags.tiredId,f:"flustered",t:"…わかりました。心配してくれてありがとうございます"}]},
   {t:"君を信じる。練習を続けよう",fx:G=>{add(G,G.flags.tiredId,"morale",4);add(G,G.flags.tiredId,"trust",-2);},then:[{n:"coach",t:"…わかった。でもケガしても誰のせいにもするなよ"}]}]}]},

 {id:"qual_result",look:"fight",when:G=>G.week>=21,bg:"ring",steps:[
  {inject:G=>{const q=[...G.qual.A,...G.qual.B].filter(id=>G.F[id].camp==="player");const W=q.filter(id=>G.wild&&G.wild[id]&&G.wildDrop&&G.wildDrop[id]&&G.F[G.wildDrop[id]]);
   if(!q.length)return [{n:"coach",t:"地区大会の結果発表…今年、うちのジムはトップ4に入れなかった"},{n:"kati",f:"happy",t:"まだ終わりじゃありません。お寺の祭りの試合でジムのお金は稼げるし、わたしもまだまだ強くなれます。来年、また戻ってきましょう"}];
   const S=[];const ok=q.filter(id=>!W.includes(id));
   if(ok.length)S.push({n:"coach",t:`地区大会の結果発表！${ok.map(id=>G.F[id].name).join("と")}がトップ4入り、郡大会へ進出`});
   for(const id of W){const f=G.F[id],d=G.F[G.wildDrop[id]];
    const rk=(G.wildRank&&G.wildRank[id])||5;
    S.push({n:"coach",t:rk<=5?`${ok.length||W.indexOf(id)>0?"一方、":"地区大会の結果発表…"}${f.name}は5位で終わった。4位とはほんのわずかの差…惜しかった`:`${ok.length||W.indexOf(id)>0?"一方、":"地区大会の結果発表…"}${f.name}の最終順位は${rk}位…今年はトップ4に届かなかった`},
     {n:"nar",t:`ところが結果発表の朝、${d.name}（4位）が計量へ向かう途中でバイクで転倒。足首をひねった。大けがではないが、二か月の休養が必要だ`},
     {n:"coach",t:rk<=5?`そこで出場権は5位に繰り下がった…${f.name}が郡大会へ進出。まぐれはまぐれ、でも進出は進出だ`:`間の順位の選手たちはみな別の興行が入っていて、審判団は試合が面白かったうちのジムにワイルドカードを出した…${f.name}が郡大会へ進出。まぐれはまぐれ、でも進出は進出だ`},
     {n:id,f:"flustered",t:`嬉しいけど、あんまり嬉しくないです…${d.name}さんも一年じゅう練習してきたのに。今度オレンジ持ってお見舞いに行きますね`},
     {n:id,f:"angry",t:`来年は自分のポイントで勝ち上がります。もう誰かがバイクで転ぶのを待ったりしません！`});}
   if(q.includes("kati")&&!W.includes("kati"))S.push({n:"kati",f:"happy",t:"郡大会です！県大会まで行きますよ！"});
   return S;}}]},

 /* v1.66: from year 2 qualifying is real — the news, and a soft landing if we miss */
 {id:"qual_year",annual:true,pri:3,look:"fight",bg:"ring",when:G=>(G.season||1)>=2&&G.week>=21,steps:[
  {inject:G=>{const q=[...G.qual.A,...G.qual.B].filter(id=>G.F[id].camp==="player");const lead=["kati","mali"].filter(id=>inCamp(G,id));const miss=lead.filter(id=>!q.includes(id));const S=[];
   if(q.length)S.push({n:"coach",t:`地区大会の結果発表、${yr(G)}! ${q.map(id=>G.F[id].name).join("と")}が自力でトップ4入り。誰もバイクで転ばなくてよかった`});
   if(q.includes("kati"))S.push({n:"kati",f:"happy",t:"自分の力で入れました！今年は誰が辞退するか祈らなくていいんです。県大会まで行きます！"});
   if(!miss.length)return S;
   const m=G.F[miss[0]];
   S.push({n:"coach",t:`${q.length?"一方、":"地区大会の結果発表…"}${miss.map(id=>G.F[id].name).join("と")}今年はトップ4に入れなかった。あと数ポイント足りなかった`},
    {n:m.id,f:"sad",t:"…ごめんなさい、マネージャー。届きませんでした"},
    {n:"coach",t:"誰も謝る必要はない。このジムだってチャイじいさんの時代に三年連続で地区大会敗退、四年目に県のチャンピオンになったんだ"},
    {n:"nar",t:"その夜のジムの広場はいつもより静かで、台所の裏からムーカタの匂いが漂ってきた"});
   if(inCamp(G,"mali")&&m.id!=="mali")S.push({n:"mali",f:"happy",t:"お昼から準備してたんです～。負けても勝っても、ごはんは食べなきゃですから～"});
   if(inCamp(G,"rin"))S.push({n:"rin",f:"happy",t:"今年のライバルのデータは全部まとめました。来年は相手より三か月早く始めます…まず食べて、話はそれからです"});
   S.push({n:m.id,f:"happy",t:"…うん。来年、また戻ってくるよ。リベンジしたいからじゃない。ここのみんなとこれからも試合がしたいから"},
    {fx:G2=>{R_ALL(G2,f=>{f.morale=Math.min(100,f.morale+5);});}},{n:"nar",t:"（全員の士気+5・後半もお寺の祭りの試合、フェスティバル、ミニゲームがあります）"});
   return S;}}]},

 {id:"ploy_river",look:"train",when:G=>G.week>=24&&G.F.ploy.met,bg:"river",steps:[
  {n:"nar",t:"ある夕方の川辺。プロイがひとりで新しいバンテージを巻いているのを見かけた"},
  {n:"nar",t:"そばにはムエタイ雑誌が伏せて置いてあり、ページの間からピンクの表紙の青春恋愛小説が半分のぞいている。プロイは慌ててそれを押し戻した"},
  {n:"ploy",f:"sad",t:"…シリチャイジムのマネージャー。こんなところで何してるの"},
  {n:"ploy",f:"sad",t:"うちのジムのオーナーは、今年どうしても県のチャンピオンが欲しいの。取れなかったら女子の後輩たちを全部解散させるって。私はキャプテンだから、負けられない"},
  {choice:[
   {t:"みんなをひとりで背負うのは、君だけの役目じゃないよ",fx:G=>{add(G,"ploy","bond",9);},then:[{n:"ploy",f:"flustered",t:"…あんた、変な人だね。ライバルなのに心配してるみたいな言い方。ありがとう"}]},
   {t:"じゃあリングの上では、うちのジムも手加減しないよ",fx:G=>{add(G,"ploy","bond",5);add(G,"ploy","trust",4);},then:[{n:"ploy",f:"happy",t:"いいね、そういうの好き。がっかりさせないでよ"}]}]}]},

 {id:"loykrathong",look:"casual",when:G=>G.week>=26,bg:"loy_night",steps:[
  {n:"nar",t:"第十二月の満月の夜。川は灯籠とろうそくの光で埋め尽くされている。ジム全員が一晩だけ練習を休んだ"},
  {n:"coach",t:"さあ、ロイクラトンに行こう。悪いものは水に流してしまおう。今年はうちのジムもいろいろあったからな"},
  {n:"nar",t:"誰をロイクラトンに誘いますか？"},
  {choiceFn:G=>Object.values(G.F).filter(f=>f.canon&&f.met).map(f=>({t:`誘う${f.name}`,fx:G2=>{add(G2,f.id,"bond",10);G2.flags.lkWith=f.id;},then:LK_LINES[f.id]}))},
  {fx:G=>{for(const f of Object.values(G.F))if(f.camp==="player")add(G,f.id,"morale",6);}}]},

 {id:"fah_night",look:"casual",when:G=>G.week>=30&&G.F.fah.met,bg:"night",steps:[
  {n:"nar",t:"真夜中。スタジアム前のコンビニで、ファーがひとりでカップ麺を食べている。目が少し赤い"},
  {n:"fah",f:"sad",t:"何よ、笑いに来たの…ファーが泣いてたなんて誰が言ったの。目にホコリが入っただけだから"},
  {n:"fah",f:"sad",t:"みんな、ファーが攻めて勝つときは好きでいてくれる。でも負けた日は、誰もファーが大丈夫か聞いてくれない。ジムの「命知らず」でいるしかないの"},
  {choice:[
   {t:"じゃあ私が聞くよ。今、どんな気分？",fx:G=>add(G,"fah","bond",10),then:[{n:"fah",f:"flustered",t:"…バカじゃないの。そんなストレートに聞かれて答えられるわけないじゃん…あんまり平気じゃないよ。ありがと"}]},
   {t:"君の命知らずぶりは、この階級で一番怖いよ",fx:G=>{add(G,"fah","bond",6);add(G,"fah","morale",8);},then:[{n:"fah",f:"happy",t:"はっ！自覚あるんだ。じゃあ気をつけなよ。次の試合、ファーが見せてあげるんだから"}]}]}]},

 {id:"mali_family",look:"train",when:G=>G.week>=34&&G.F.mali.camp==="player",bg:"camp",steps:[
  {n:"nar",t:"マリがジムの裏で電話している。声は聞こえないくらい小さい"},
  {n:"mali",f:"sad",t:"…大丈夫だよ、お母さん。お金はちゃんと送るから。今月は試合いっぱいあるの、ほんとだよ"},
  {n:"mali",f:"happy",t:"あっ、マネージャー！なんでもないです、あはは。ちょっと家のことで"},
  {choice:[
   {t:"ジムから給料を5,000バーツ前払いしよう",fx:G=>{G.cash-=5000;add(G,"mali","trust",10);add(G,"mali","bond",6);},then:[{n:"mali",f:"flustered",t:"…勝った試合で返しますね。約束です"}]},
   {t:"ずっと笑ってなくていいんだよ。疲れたら言っていいからね",fx:G=>add(G,"mali","bond",8),then:[{n:"mali",f:"sad",t:"…うう、なんでそんなこと言うんですか。マリ、本当に泣いちゃいますよ"}]}]}]},

 {id:"rin_plan",look:"train",when:G=>G.week>=38&&G.F.rin.camp==="player",bg:"camp",steps:[
  {n:"rin",f:"sad",t:"また私の作戦が外れました。データでは相手は下がるはずだったのに、前に出てきました"},
  {n:"rin",f:"sad",t:"計算できないなら、何を信じればいいのかわかりません"},
  {choice:[
   {t:"ときには自分の直感を信じることも必要だよ",fx:G=>{add(G,"rin","bond",8);G.F.rin.a.comp=Math.min(stCap(G.F.rin),G.F.rin.a.comp+1);},then:[{n:"rin",f:"flustered",t:"直感…試してみます。外れたら、責任取ってくださいね"},{n:"nar",t:"リンの平常心+1"}]},
   {t:"じゃあ予備の作戦を二段構えにしておこう",fx:G=>{add(G,"rin","trust",6);G.F.rin.a.iq=Math.min(stCap(G.F.rin),G.F.rin.a.iq+1);},then:[{n:"rin",f:"happy",t:"プランB…もちろんです。あなたの考え方、好きです"},{n:"nar",t:"リンのファイトIQ+1"}]}]}]},

 {id:"final_result",look:"fight",when:G=>G.week>=41,bg:"hall",steps:[
  {n:"nar",t:"県庁には旗が飾られ、各階級のベスト4の名前を書いた掲示がリングの前に掛けられている"},
  {n:"coach",t:G=>{const f=[...(G.semis.A||[]),...(G.semis.B||[])].filter(id=>G.F[id].camp==="player");
    return f.length?`郡大会の結果発表！${f.map(id=>G.F[id].name).join("と")}がベスト4入り。第44週の準決勝に出場、あと一勝で県のタイトルマッチだ！`:"今年の郡大会、うちはベスト4に届かなかった…でも、かつて廃れていたジムの名前が、今日は掲示板に載っている。来年また来よう";}},
  {n:"coach",t:G=>{const s=d=>{const t=G.semis[d]||[];return t.length===4?`${G.F[t[0]].name} vs ${G.F[t[3]].name} · ${G.F[t[1]].name} vs ${G.F[t[2]].name}`:"—";};return `A級準決勝：${s("A")}・B級：${s("B")}`;}},
  {n:"kati",f:G=>(G.semis.A||[]).includes("kati")?"happy":"sad",t:G=>(G.semis.A||[]).includes("kati")?"あと二試合です…あと二試合で、おじいちゃんが立ったリングに立てるんです":"わたしはまだ強さが足りません…でも残りの試合は全部見て、全部覚えておきます"}]},
 {id:"semi_result",look:"fight",when:G=>G.week>=45,bg:"hall",steps:[
  {n:"coach",t:G=>{const f=[...G.finalists.A,...G.finalists.B].filter(id=>G.F[id].camp==="player");
    return f.length?`準決勝終了！${f.map(id=>G.F[id].name).join("と")}が県大会決勝へ。第49週、5ラウンド！`:"準決勝が終わった。うちのジムは決勝に届かなかった…でもまだやることはある";}},
  {n:"coach",t:G=>{const s=d=>G.finalists[d].map(id=>G.F[id].name).join(" vs ")||"—";return `A級決勝：${s("A")}・B級決勝：${s("B")}`;}}]},

 {id:"kati_ourcamp",look:"train",when:G=>G.week>=46,bg:"night",steps:[
  {n:"nar",t:"カティは塗り直したばかりのジムの看板を見つめている。「シリチャイ」の文字が、また鮮やかな赤に戻った"},
  {n:"kati",f:"happy",t:G=>G.finalists.A.includes("kati")?"あと数日で県大会決勝ですね…去年の今ごろ、わたしは誰もいないジムでひとりで練習してました":"今年は県大会まで行けなかったけど、去年の今ごろ、わたしは誰もいないジムでひとりで練習してたんです"},
  {n:"kati",f:"flustered",t:"今は人の声があって、笑い声があって、マネージャーがいる…ここはもう、わたしたちのジムですね"},
  {choice:[
   {t:"うん、私たちのジムだ",fx:G=>{add(G,"kati","bond",6);add(G,"kati","morale",8);},then:[{n:"kati",f:"happy",t:"うん！わたしたちのジム！"}]},
   {t:"そして、このジムを開き続けてくれたのは君だ",fx:G=>{add(G,"kati","bond",9);},then:[{n:"kati",f:"flustered",t:"えっ…そ、そんなこと言われたら、どうしていいかわかりませんよ"}]}]}]},

 {id:"fah_visit",look:"train",when:G=>G.week>=12&&G.F.fah.met,bg:"camp",steps:[
  {n:"nar",t:"月曜の朝。古いバイクの音がジムの前で止まる。ファーはスタンドを蹴り出し、グローブ入れに忍ばせたレンチでマフラーのボルトを締めてから、ようやく入ってきた"},
  {n:"fah",f:"happy",t:"シリチャイジムに新しいサンドバッグが入ったって聞いたよ。ちょっとリング貸してよ…カティもね"},
  {n:"kati",f:"flustered",t:"はぁ！？ライバルのジムに練習しに来たの！？",with:"fah"},
  {choice:[
   {t:"いいよ。軽めに3ラウンド、本気はなしで",fx:G=>{G.F.kati.a.guard=Math.min(stCap(G.F.kati),G.F.kati.a.guard+.5);G.F.kati.a.counter=Math.min(stCap(G.F.kati),G.F.kati.a.counter+.3);add(G,"fah","bond",5);(G.flags=G.flags||{}).fahSpar=1;G.F.kati.fatigue=Math.min(100,G.F.kati.fatigue+6);},
    then:[{n:"nar",t:"3ラウンドは6ラウンドになり、二人は同時にリングの真ん中でぶっ倒れて息を切らした"},{n:"fah",f:"happy",t:"悪くないじゃん、カティ。強くなったね"},{n:"nar",t:"カティのガードとカウンターが良くなった"}]},
   {t:"だめ。本番のリングまで取っておいて",fx:G=>{add(G,"kati","morale",5);add(G,"fah","bond",2);},then:[{n:"fah",f:"happy",t:"はっ！ケチだなぁ。いいよ、リングで会おう"}]}]}]},
 {id:"pre_qual",look:"train",when:G=>G.week>=17,bg:"night",steps:[
  {n:"coach",t:G=>{const s=["A","B"].flatMap(d=>standings(G,d).map((r,i)=>({...r,pos:i+1}))).filter(r=>r.f.camp==="player");
    return s.length?`地区大会の締め切りまであと3週間。今、${s.map(r=>`${r.f.name}の現在順位は${r.pos}`).join(", ")}がトップ4に入らなければならない`:"地区大会の締め切りまであと3週間。急いで試合を入れないと";}},
  {n:"kati",f:"happy",t:"絶対に落ちません！マネージャー、作戦をお願いしますね"},
  {n:"coach",t:"クルーのアドバイス：近い試合があるなら、試合の一週間前に「試合準備」メニューを使い、ジムの前で対戦相手の映像を見ておこう"}]},
 {id:"new_sign",look:"train",when:G=>G.camp&&G.camp.beauty>=4,bg:"camp",steps:[
  {n:"nar",t:"ジムの看板が塗り直された。「シリチャイ」の文字がまた鮮やかな赤に戻り、ジムの前で写真を撮っていく人もいる"},
  {n:"kati",f:"happy",t:"マネージャー！見てください、うちの看板がきれいに戻りました！わたしが初めてここに来たときみたいです"},
  {n:"coach",t:"活気のあるジムには、習いたい人も集まる（ジムの美観に応じて講習の収入が増える）"},{fx:G=>{G.rep+=.5;}}]},
 {id:"night_final",look:"casual",when:G=>G.week>=48&&[...G.finalists.A,...G.finalists.B].some(id=>G.F[id].camp==="player"),bg:"night",steps:[
  {n:"nar",t:"県大会決勝の前夜。ジムの全員がリングの縁に座っていた。長いあいだ誰も口を開かなかった"},
  {n:"coach",t:"明日どうなろうと、今年シリチャイジムは戻ってきた。みんな、ありがとうな"},
  {n:"kati",f:"flustered",t:"マネージャー…初日にジムを売らないでくれて、ありがとうございます"},
  {choice:[{t:"ここで私を待って、練習し続けてくれてありがとう",fx:G=>{for(const f of roster(G)){add(G,f.id,"morale",10);add(G,f.id,"bond",3);}},then:[{n:"kati",f:"happy",t:"明日はベルトを取りに行きましょう！"}]}]}]},
 {id:"lover_final",look:"fight",when:G=>G.week>=48&&!!lovFinal(G),bg:"ring",
  steps:[{inject:G2=>{const L=lovFinal(G2);if(!L)return [];if(lovSolo(G2))add(G2,L.b.a,"morale",8);return LOVER_FINAL[L.id]||[];}}]},
 // v1.32 fame milestones: something visible happens when the camp's name grows
 // v1.33: the camp itself nudges you toward upgrades, and the coach sits down to talk money
 {id:"up_rope",look:"train",when:G=>G.week>=7&&facTotal(G)<3,bg:"gym",steps:[
  {n:"nar",t:"バチン！練習中にリングの一番上のロープが切れた。もたれていたカティは仰向けにリングから落ち、サンドバッグの山に突っ込んだ"},
  {n:"kati",f:"flustered",l:"train",t:"わたしは大丈夫です！…でもサンドバッグが破れちゃいました。床が砂だらけです"},
  {n:"coach",t:G=>`道具の年季が入りすぎとるぞ、${ME(G)}。おまえさんより年上じゃ。新しい練習器具が入れば子どもらの上達もずっと早くなる。五段階全部強化すればジムの格が上がって、月謝も上がるぞ`},
  {choice:[{t:"ジム強化の画面を見に行く",fx:G=>{if(typeof UI!=="undefined"){UI.tab="camp";UI.csub="fac";}},then:[{n:"coach",t:"よし、まずは見ておけ。金を貯めて一つずつ買えばいい"}]},
   {t:"とりあえずテープで直しておこう",nk:1,then:[{n:"nar",t:"ガムテープ三巻は予想以上によく働いた…翌週までは"}]}]}]},
 {id:"up_full",look:"casual",when:G=>G.week>=10&&studentDemand(G)>studentCap(G)+2&&capWays(G)[0]==="講習場を広げる",bg:"camp",steps:[
  {n:"nar",t:"親子連れが朝からジムの前で待っている。男の子は頭より大きいピンクのグローブをはめている"},
  {n:"npc",who:"お母さん",t:"もういっぱいなんですか？この子、テレビに出てるお姉さんたちに習いたくて仕方ないんです"},
  {n:"coach",t:"習いたい人がうちの受け入れられる人数を超えとる。講習場を広げれば、毎週月謝が入ってくるぞ"},
  {choice:[{t:"講習場を見に行く",fx:G=>{if(typeof UI!=="undefined"){UI.tab="camp";UI.csub="fac";}},then:[{n:"nar",t:"ピンクのグローブの男の子は手を振って帰っていった。また来ると約束して"}]},
   {t:"ごめんね、また今度ね",nk:1,then:[{n:"nar",t:"男の子はうなずいたが、帰り道ずっとジムの門に向かってシャドーを打っていた"}]}]}]},
 {id:"up_lv2",look:"casual",when:G=>G.week>=14&&campLevel(G)===1&&facTotal(G)>=3,bg:"gym",steps:[
  {n:"kati",f:"happy",l:"casual",t:G=>`${CALL(G,"kati")}、わたし数えてみたんです。あと${5-facTotal(G)}つ強化したら、うちのジムは「立ち直りつつあるジム」に昇格しますよ！`},
  {n:"coach",t:"昇格したぞ。月謝が二割上がって、習いたい人も増える。アシスタントコーチももう一人雇えるし、練習場も見栄えが良くなる"},
  {n:"kati",f:"happy",l:"casual",t:"これで雨漏りしない部屋で練習できます！"}]},
 {id:"up_lv4",look:"casual",when:G=>campLevel(G)>=4,bg:"gym",steps:[ /* v1.91.497 (Man): camp Lv.4 */
  {n:"nar",t:"職人が練習場の入口の上に彫刻入りの木の看板を打ちつけた。ベルトの陳列棚はぴかぴかに磨かれ、高い屋根の下で新しい国旗がはためいている"},
  {n:"coach",t:G=>`${ME(G)}、うちのジムは「設備の整ったムエタイジム」に昇格したぞ。月謝はまた上がり、習いたい人も増え、アシスタントコーチを五人雇える`},
  {n:"coach",t:"だが維持費もそれだけ上がる。大きいジムは小さいジムより金を食うからな。お金の画面はこまめに見ておけ"},
  {n:"coach",t:"もうひとつ。大口のスポンサーから電話が来始めとる。シーズンにつき一社、お金の画面で選べるぞ"},
  {n:"kati",f:"happy",l:"casual",t:"クルー・デーン、わたしの初めてのグローブを陳列棚に飾ってもいいですか"},
  {n:"coach",t:"ベルトの隣に置け。ああいうものはベルトより価値がある"}]},
 {id:"up_lv5",look:"casual",when:G=>campLevel(G)>=5,bg:"gym",steps:[ /* v1.91.497 (Man): camp Lv.5 — Kru Daeng's scene */
  {n:"nar",t:"その夕方、新しいスポットライトがリングの真ん中を照らした。大きな窓から夕日が差し込む。クルー・デーンはいつもより長く、腕を組んでロープの脇に立っていた"},
  {n:"coach",t:"…ワシはほとんど一生このジムにおるが、こんなにきれいな練習場は見たことがない"},
  {n:"coach",t:G=>`あの日、${ME(G)}が帰ってきたとき、屋根は三か所雨漏りして、口座の金では電気代も払えんかった。ワシはもうジムを閉めるしかないと思っとった`},
  {choice:[{t:"ジムがここまで来られたのは、クルー・デーンがずっといてくれたからだよ",then:[{n:"coach",t:"夕日の前で年寄りを泣かせるもんじゃない"},{n:"nar",t:"クルー・デーンは振り返り、ほこりひとつないリングのロープを拭いた"}]},
   {t:"これはまだ始まりにすぎないよ",then:[{n:"coach",t:"チャイじいさんにそっくりな言い方だ…いい、気に入った"}]}]},
  {n:"coach",t:"これからうちは伝説のムエタイジム・シリチャイだ。前を通る者はみな振り返る。月謝はまた上がり、入門希望者が押し寄せ、アシスタントコーチを六人雇える。だが維持費も最高だぞ"},
  {n:"coach",t:"子どもらにも伝えておけ。今夜はワシがおかゆをおごる"}]},
 {id:"coach_money",look:"casual",when:G=>G.week>=6&&G.cash<15000&&weeklyNet(G)<0,bg:"camp",steps:[
  {n:"nar",t:"その夜、クルー・デーンはチャイじいさんの古い帳簿をテーブルに置いた。ページは赤字の数字でいっぱいだ"},
  {n:"coach",t:G=>`${ME(G)}、よく聞け。うちは毎週、入ってくる金より出ていく金のほうが多い。このままだと、あと数週間でジムはもたん`},
  {n:"coach",t:"生き残る道は三つ。試合をもっと受けること、お寺の祭りの試合でもいい。手紙も見ておけ、受け取るだけの金が届いとることが多い。それから講習場を強化して、毎週月謝が入るようにすることだ"},
  {n:"coach",t:"もうひとつの道は金ヘルメットの借金だ…だが頼む、それだけはやめておけ。チャイじいさんが昔あいつらから借りて、利息でジムの半分を食われた"},
  {choice:[{t:"なんとかしてみせるよ。心配しないで",fx:G=>{G.F.kati.trust=Math.min(100,(G.F.kati.trust||0)+1);},then:[{n:"coach",t:"ワシは信じとる。チャイじいさんもな"}]},
   {t:"クルーも借りたことがあるの？",nk:1,then:[{n:"coach",t:"…一度だけな。カティが中学に上がる年だ。学費と制服が高くてな、返すのに三年かかった。カティには言うなよ"}]}]}]},
 {id:"fame20",look:"casual",when:G=>G.rep>=20,bg:"camp",steps:[
  {n:"nar",t:"ジムの前のテーブルに郡の新聞が置いてある。小さな見出し：「古豪シリチャイジム、再び息を吹き返す」"},
  {n:"kati",f:"happy",l:"casual",t:G=>`${CALL(G,"kati")}！うちが3面に載ってます、肥料の広告の隣です！`},
  {n:"coach",t:"3面でも3面だ。思ったより読まれとるもんだぞ"},
  {inject:G=>{G.stu=Math.min(studentCap(G),(G.stu||1)+2);return [{n:"nar",t:"その週、子どもを連れた保護者が二組、新しく入門を申し込みに来た"}];}}]},
 {id:"fame36",look:"casual",when:G=>G.rep>=36,bg:"camp",steps:[
  {n:"nar",t:"県のテレビ局の取材班が朝からジムの前にカメラを据えた。照明がまぶしくて、茶トラの猫が屋根に逃げた"},
  {n:"nar",t:G=>`司会者がマイクを向けてきた。「${ME(G)}さん、シリチャイジムの新世代マネージャーとして、ファンの皆さんに一言お願いします」`},
  {choice:[{t:"この小さなジムを信じてくれているすべての人に、ありがとうございます",fx:G=>{G.rep+=1;roster(G).forEach(f=>f.morale=Math.min(100,f.morale+6));},then:[{n:"kati",f:"flustered",l:"casual",t:"…マネージャー、いいこと言いますね。わたし、テレビで泣きそうになっちゃいました"}]},
   {t:"シリチャイジムに会いたい人は、リングの上で会おう！",fx:G=>{G.rep+=1.5;},then:[{n:"nar",t:"インタビュー動画は郡じゅうでシェアされた。コメントの半分は称賛、もう半分は挑戦状だった"}]}]}]},
 {id:"fame50",look:"casual",when:G=>G.rep>=50,bg:"camp",steps:[
  {n:"nar",t:"金色のワゴン車がジムの前に止まる。車体には「三つ頭の象印ムエタイオイル」と書いてある"},
  {n:"npc",who:"会社の担当者",t:G=>`${ME(G)}さん、弊社をこちらのジムの専属スポンサーにしていただけませんか。週1,500バーツ、条件は選手の皆さんに試合のとき弊社のムエタイオイルを塗っていただくことだけです`},
  {n:"rin",f:"happy",l:"casual",t:"良い契約です。14ページ全部読みました。おかしな条項はありません。オイルの匂い以外は"},
  {inject:G=>{G.sponsorWk=Math.max(G.sponsorWk||0,1500);return [{n:"nar",t:"ジムに専属スポンサーがついた。毎週฿1,500"}];}}]},
 {id:"fame60",look:"casual",when:G=>G.rep>=60,bg:"camp",steps:[
  {n:"nar",t:"月曜の朝、大きな彫刻入りの木の看板が届いた。「県優秀ムエタイジム」。郡長がみずからテープカットに来た"},
  {n:"coach",t:G=>`チャイじいさんは、この看板をもらうのが夢だった。${ME(G)}がその夢を叶えてくれた`},
  {n:"kati",f:"happy",l:"casual",t:"この看板、毎朝拭きます！…それから写真を撮ってヌンにも送ります"},
  {inject:G=>{roster(G).forEach(f=>{f.morale=Math.min(100,f.morale+10);f.trust=Math.min(100,(f.trust||0)+3);});G.camp.beauty=Math.min(10,(G.camp.beauty||0)+1);return [];}}]},
 /* v1.91.596: the fame steps of Arc 4 (REP_TIERS in engine.js) */
 {id:"fame110",look:"casual",when:G=>(G.repT||0)>=5,bg:"camp",steps:[
  {n:"nar",t:"土曜の朝、ジムの前にバスが四台並んだ。行き先の札にはそれぞれ違う地方の名前。降りてきたファンは、みんな手土産を一袋ずつ提げている"},
  {n:"coach",t:"昔はな、車を連ねてうちに来るのは借金取りだけだった"},
  {n:"kati",f:"surprised",l:"casual",t:"サイウア、ガイヤーン、綿あめ、それにサトー豆がひと袋…明日、計量なんですけど！"},
  {choice:[{t:"一日中、練習を自由に見てもらう",fx:G=>{G.stu=Math.min(studentCap(G),(G.stu||1)+3);roster(G).forEach(f=>f.morale=Math.min(100,(f.morale||0)+6));},then:[{n:"nar",t:"四地方の子どもたちがロープにつかまって夕方まで練習を見ていた。三人が帰りのバスに乗る前に入門を申し込んだ"}]},
   {t:"門の前に机を出してジムTシャツを売る",fx:G=>{G.cash+=15000;},then:[{n:"nar",t:"ジムのTシャツは昼前に完売、売上は ฿15,000。最後の一枚は二つの地方のファンが取り合い、じゃんけんで決めた"}]}]}]},
 {id:"fame140",look:"casual",when:G=>(G.repT||0)>=6,bg:"camp",steps:[
  {n:"nar",t:"人の背丈ほどもある木箱がジムに届いた。中身は木彫りのタイの地図。金色のピンが一本だけ刺さっている"},
  {n:"nar",t:"ピンが刺さっているのはシリチャイジム。地図の下には「女子ムエタイ模範ジム」と書いてある"},
  {n:"coach",t:"…しばらくここで眺めさせてくれ。泣いとらん。目にゴミが入っただけだ"},
  {n:"kati",f:"happy",l:"casual",t:"サンドバッグの前に掛けてもいいですか？蹴るのをサボりたくなった日、顔を上げたらちょうど目に入るように"},
  {inject:G=>{roster(G).forEach(f=>{f.morale=Math.min(100,(f.morale||0)+10);f.trust=Math.min(100,(f.trust||0)+3);});G.camp.beauty=Math.min(10,(G.camp.beauty||0)+1);return [];}}]},
 {id:"ploy_prefinal",look:"fight",when:G=>G.week>=48&&G.bookings.some(b=>b.tier==="final"&&b.a==="kati"&&b.b==="ploy"),bg:"ring",steps:[
  {n:"nar",t:"県のリング裏の選手控え室。カティとプロイが同じ一枚の鏡の前で顔を合わせた"},
  {n:"ploy",f:"happy",l:"fight",t:"カティ、今年はずいぶん変わったね…私、あなたの試合の映像を全部見てるんだよ"},
  {n:"kati",f:"surprised",l:"fight",t:"プロイ先輩、わたしの映像見てくれてたんですか"},
  {n:"ploy",f:"sad",l:"fight",t:"誰かの映像を見る必要なんて、今までなかった。全部簡単だったから…毎朝五時に練習してるあなたを見るまではね"},
  {n:"kati",f:"angry",l:"fight",t:"わたしには先輩みたいな才能はありません。あるのは毎日二十時間、諦めない気持ちだけです。今夜はそれを全部出します！"},
  {n:"ploy",f:"happy",l:"fight",t:"いいね…私も全力でいく。あなたは、私に初めて負けるのが怖いと思わせた人だから"},
  {n:"nar",t:"プロイは背を向け、それ以上何も言わずにリングへ歩いていった。カティはその背中を見つめる…一年間追いかけてきた背中を",show:[{id:"kati",f:"angry",l:"fight"},{id:"ploy",back:true}]},
  {n:"kati",f:"angry",l:"fight",t:"今夜は…もう先輩の背中は見ません"}]},
 {id:"fah_prefinal",look:"fight",when:G=>G.week>=48&&G.bookings.some(b=>b.tier==="final"&&b.a==="mali"&&b.b==="fah"),bg:"ring",steps:[
  {n:"fah",f:"happy",t:"チャイヤーの子、最後の試合まで残ってるじゃん…ファー、ちょっとあんたのこと気に入ってきたかも"},
  {n:"mali",f:"happy",t:"マリ、ファー先輩が一生忘れられないキックをお見舞いしますからね！"}]},
 {id:"first_class",look:"train",when:G=>G.week>=9,bg:"camp",steps:[
  {n:"nar",t:"土曜の夕方。村の子どもが五、六人ジムのフェンスにしがみつき、サンドバッグを蹴るカティをまばたきもせずに見ている"},
  {n:"kati",f:"flustered",l:"train",t:"オーナー…あの子たち毎日見に来てるんです。本格的に教えたら、ジムの収入も増えますか？"},
  {n:"coach",with:"kati",t:"チャイじいさんの頃は、生徒が三十人おった。その月謝でジムの選手全員を食わせとったんだ。名声が上がるほど、習いたい者も増える"},
  {choice:[
   {t:"じゃあ、あの子たちから始めよう",fx:G=>{G.rep+=.5;add(G,"kati","morale",5);},then:[{n:"kati",f:"happy",l:"train",t:"やったー！まずはワイクルーから教えますね！"}]},
   {t:"もっと受け入れるには、まず講習場を強化しないとね",fx:G=>{add(G,"kati","trust",3);},then:[{n:"coach",t:"オーナーらしい考え方になってきたな。ジム管理の画面で見てみろ"}]}]},
  {n:"nar",t:"（ジムの主な収入は生徒から・名声、講習場、宣伝看板、アシスタントコーチで増やせる）"}]},
 {id:"debt_visit",look:"casual",when:G=>G.week>=28,bg:"camp",steps:[
  {n:"nar",t:"黒いセダンがジムの前に止まる。アイロンのきいたシャツの男がファイルを持って降りてきた。チャイじいさんがかつて金を借りた協同組合から来たのだ"},
  {n:"coach",t:G=>`残りの借金の取り立てだ、${fmt(G.debt)}…じいちゃんは、このお金を何に使ったのか誰にも言わなかった`},
  {n:"kati",f:"sad",l:"casual",with:"coach",t:"わたし、知ってます…おじいちゃんは、三年前わたしが大ケガしたとき、ヒザの手術代に使ったんです"},
  {inject:G=>evSeen({id:"debt_page"})?[{n:"kati",f:"sad",l:"casual",with:"coach",t:"帳簿からなくなったページ…わたしが破ったんです。誰にも見られたくなくて"}]:[]},
  {choice:[
   {t:"この借金はジムのものだ。一緒に返そう",fx:G=>{add(G,"kati","bond",6);add(G,"kati","trust",5);},then:[{n:"kati",f:"flustered",l:"casual",t:"…ありがとうございます。もっと勝って、早くジムの借金を返せるようにします"}]},
   {t:"どうして誰にも言わなかったの",fx:G=>{add(G,"kati","trust",2);},then:[{n:"kati",f:"sad",l:"casual",t:"ジムが傾いたのはわたしのせいだって、みんなに思われるのが怖かったんです"},{n:"coach",t:"誰もそんなふうに思わないよ。何が大事か、じいちゃんが自分で選んだんだ"}]}]}]},
 {id:"tiger_news",look:"fight",when:G=>G.week>=32&&G.F.fah.met,bg:"fair",steps:[
  {n:"nar",t:"地元紙の見出し：「黄金虎ジム、巨額投資でバンコクからトレーナーを招へい、県タイトル総なめ狙う」"},
  {n:"fah",f:"sad",t:"ニュース見たでしょ…タオケーが人を雇って、ファーの一挙一動を見張らせてるの。何を食べたか、何時に寝たか、全部報告しなきゃいけないんだよ"},
  {n:"fah",f:"happy",with:"kati",t:"でも平気。プレッシャーかけられるほどファーは燃えるんだから。カティにも言っといてよね、勝ち進んで当たったら、ファーは手加減しないって"},
  {n:"kati",f:"happy",l:"train",with:"fah",t:"誰が手加減してなんて言ったのよ！県大会のリングで会いましょう！"}]},
 {id:"district_mid",look:"train",when:G=>G.week>=36,bg:"night",steps:[
  {n:"nar",t:"郡大会の締め切りまであと四週間。ジムの明かりはすべて消え、残っているのはクルー・デーンが表を書き込んでいるランプひとつだけだ"},
  {n:"coach",t:G=>{const rows=standings(G,"A");const i=rows.findIndex(r=>r.f.camp==="player");return i<0?"今年うちは郡大会に名前がない。だがワシは全部の試合を書き留めとる。来年どこを直せばいいかわかるようにな":i<4?`いま${rows[i].f.name}順位 ${i+1}は上位四人に残れれば県大会準決勝に進める。今はケガのリスクを負うな`:`いま${rows[i].f.name}順位 ${i+1}はベスト4に入るには、あと最低二勝が必要だ`;}},
  {n:"coach",t:"チャイじいさんがワシに言ったことがある。「ムエタイジムはチャンピオンの数で測るもんじゃない。負けたときに一緒に残ってくれる人の数で測るもんだ」…今ようやくわかったわ"}]},
];

const LK_LINES={
 kati:[{n:"kati",f:"flustered",t:"わたしを誘ってくれるんですか…最初の選手だからじゃないですよね？冗談です、行きましょう！"},{n:"kati",f:"happy",t:"来年のうちのジムが、毎日今夜みたいに笑い声でいっぱいでありますように"}],
 mali:[{n:"mali",f:"happy",t:"やったー！バナナの葉の灯籠、マリが自分で作ったんですよ。きれいでしょ～"},{n:"mali",f:"flustered",t:"家族がみんな元気でいられますように…それから、このジムにずっといられますように"}],
 rin:[{n:"rin",f:"happy",t:"パンの灯籠は発泡スチロールより四十倍早く分解されます…すみません、癖で"},{n:"rin",f:"flustered",t:"今年は、計算できないことをひとつだけお願いしました…何かは聞かないでくださいね"}],
 ploy:[{n:"ploy",f:"flustered",t:"…ライバルのジムの人をロイクラトンに誘うなんて。誰かに見られるのが怖くないの"},{n:"ploy",f:"happy",t:"ありがとう。キャプテンになってから、こういうお祭りには全然来てなかったんだ"}],
 fah:[{n:"fah",f:"happy",t:"はぁ、ファーを誘うの？度胸あるじゃん！…いいよ。でもイサーンソーセージおごってよね"},{n:"fah",f:"flustered",t:"ファーが何をお願いしたかって？秘密！…でも、あんたにちょっと関係あるかもね"}],
};

const BOND_EVENTS={
 kati:{lv1:[{n:"kati",f:"sad",t:"マネージャー…ときどき怖くなるんです。わたしが負けたら、がっかりして、ほかの人みたいにジムを出ていっちゃうんじゃないかって"},
   {choice:[{t:"君が勝つから、ここにいるわけじゃない",fx:G=>{add(G,"kati","trust",6);leanAdd(G,"kati",2);},then:[{n:"kati",f:"flustered",t:"覚えておいてくださいね！負けるたびにこの言葉を言ってもらいますから"}]},
            {t:"負けるときは一緒に負けよう",fx:G=>{add(G,"kati","bond",4);leanAdd(G,"kati",-2);},then:[{n:"kati",f:"happy",t:"一緒に！その言葉、すごくいいです"}]}]}]},
 mali:{lv1:[{n:"mali",f:"sad",t:"知ってます？マリがいつも笑ってるのは、笑うのをやめたら、どれだけ怖がってるかみんなにばれちゃうからなんです"},{n:"mali",f:"flustered",t:"でもあなたといると、無理して笑わなくてもいいんです。不思議ですね"},
   {choice:[{t:"じゃあ私といるときは、笑わなくていいよ",fx:G=>leanAdd(G,"mali",2),then:[{n:"mali",f:"flustered",t:"…そんなこと言われたら、マリ、もっと笑いが止まらなくなっちゃいます"}]},{t:"ジムのみんなが、マリの心の休み場所になれるよ",fx:G=>leanAdd(G,"mali",-2),then:[{n:"mali",f:"happy",t:"うん…このジム、本当に家みたいです"}]}]}]},
 rin:{lv1:[{n:"rin",f:"flustered",t:"ジム全員のステータスのスプレッドシートを作ってあります…あなたの分も"},{n:"rin",f:"happy",t:"あなたの「信頼」の欄は、最大値を入れておきました。修正させないでくださいね"},
   {choice:[{t:"絶対に修正させないよ",fx:G=>leanAdd(G,"rin",2),then:[{n:"rin",f:"flustered",t:"…この約束も記録しておきます"}]},{t:"私の心の中の君の欄も最大値だよ",fx:G=>leanAdd(G,"rin",-2),then:[{n:"rin",f:"happy",t:"双方向のデータが一致しました…良いです。とても安定したチームです"}]}]}]},
 ploy:{lv1:[{n:"ploy",f:"sad",t:"ときどき思うんだ。あのとき私が黄金虎じゃなくてシリチャイジムを選んでたら、人生どうなってたんだろうって"},{n:"ploy",f:"happy",t:"…今の、忘れて。でも聞いてくれてありがとう"},
   {choice:[{t:"どこのジムにいようと、今君に会えてよかった",fx:G=>leanAdd(G,"ploy",2),then:[{n:"ploy",f:"flustered",t:"…何言ってるの。どんな顔すればいいかわからないよ"}]},{t:"どこのジムかなんて関係ない。いつでも話していいんだよ",fx:G=>leanAdd(G,"ploy",-2),then:[{n:"ploy",f:"happy",t:"じゃあこれからしょっちゅう電話して愚痴るから。耳を貸す準備しといてよ"}]}]}]},
 fah:{lv1:[{n:"fah",f:"flustered",t:"ねえ、ほかの人はこのタトゥー見たらみんな引くのに、あんたは近くまで見に来るんだね。この虎、ファーが十五のときにおばあちゃんが彫りに連れてってくれたの"},{n:"fah",f:"happy",t:"おばあちゃんがね、虎は怖いって意味じゃなくて、守るって意味なんだって…ファー、まだあんまりできてないんだけどね"},
   {choice:[{t:"その柄、すごく似合ってるよ",fx:G=>leanAdd(G,"fah",2),then:[{n:"fah",f:"flustered",t:"はぁ！？柄を褒めてるの、ファーを褒めてるの、どっちよ！"}]},{t:"ジムの後輩たちを毎日守ってるじゃない",fx:G=>leanAdd(G,"fah",-2),then:[{n:"fah",f:"happy",t:"ま、まあそうだけど。じゃあ、あんたもファーが守るリストに入れといてあげる"}]}]}]},
};
/* v1.91.436 (Man, 11 Dec: Fah gets the most gifts but the fewest dates per chat — give players a reason to take her out)
   FAH_TREAT: the 7th gift → Fah pays it back at her childhood sausage stall · FAH_YAI: her 2nd date → Grandma calls, Fah goes quiet, promises the old house by the Ping (the ♥15 scene) */
const FAH_TREAT=[{n:"fah",f:"flustered",t:"ちょっと！あんた、ファーにもう七個もプレゼントくれたでしょ！ファー、数えてるんだからね！借りを作るのは嫌いなの"},
 {n:"fah",f:"happy",t:"今すぐ行くよ。ファーがお返しにおごる。市場前の屋台のイサーンソーセージ、断るの禁止！"},
 {n:"nar",bg:"market",t:"市場前の小さなイサーンソーセージの屋台。ファーはあなたに二本、自分に五本頼み、一バーツずつ丁寧に小銭を数えて払った"},
 {n:"fah",f:"happy",t:"この屋台、ファーがこーんなに小さい頃からおばあちゃんに連れてきてもらってたの。おばちゃんもまだファーのこと覚えてるんだよ…誰かを連れてきたことなんて一度もないんだからね"},
 {n:"fah",f:"flustered",t:"…別に深い意味はないから！借りを返してるだけ！"},
 {choice:[{t:"じゃあ次は私がおごるよ",fx:G=>leanAdd(G,"fah",1),then:[{n:"fah",f:"flustered",l:"casual",t:"いいよ！でも場所はファーが決めるからね！それに、待たせるのは禁止！"}]},
  {t:"本当においしいね。ありがとう、ファー",fx:G=>leanAdd(G,"fah",-1),then:[{n:"fah",f:"happy",l:"casual",t:"でしょ！ここのソーセージはチェンマイ一なんだから。ファー、言ったでしょ！"},
   {n:"nar",t:"帰り道、ファーはこちらを見ないまま小さな声で言った。「次はあんたがファーを誘ってよね…ファーから二回も誘ったりしないんだから」"}]}]}];
const FAH_YAI=[{n:"nar",t:"帰り道、ファーのポケットのスマホが鳴った。着信音はものすごく古いルークトゥンだ"},
 {n:"fah",f:"angry",t:"おばあちゃん！緑のボタンは一回押せばいいって言ったでしょ、何回も押さなくていいの…はぁ？違う、ファー怒鳴ってないってば！"},
 {n:"nar",t:"それからファーの声は少しずつ小さくなっていき、同じ人だとは信じられないほどになった"},
 {n:"fah",f:"happy",t:"食べたよ…痛くないよ…誰ともケンカしてないよ…おばあちゃんこそ、ヒザの薬飲んだ？"},
 {n:"fah",f:"flustered",t:"おばあちゃんは心配しないで。ファーには…ファーには見ててくれる人がいるから"},
 {n:"nar",t:"ファーはちらりとあなたを見て、急いで電話を切った"},
 {n:"fah",f:"angry",t:"ジムの先輩たちのことだからね！そんな顔で笑わないでよ！"},
 {n:"fah",f:"sad",t:"…おばあちゃん、スマホの使い方わかんないの。でも試合のたびに電話してくるし、ファーが夜遅く帰るときも毎回かけてくる。ファーが帰ってこないんじゃないかって。昔、家を出たきり戻らなかった人がいたから"},
 {n:"fah",f:"flustered",t:"ファーが子どもの頃住んでたピン川沿いの古い家…あんたがどこにも消えないなら、そのうち連れてってあげる"},
 {choice:[{t:"どこにも消えたりしないよ",fx:G=>leanAdd(G,"fah",1),then:[{n:"fah",f:"flustered",l:"casual",t:"言ったね！ファー、覚えたからね。取り消し禁止！"}]},
  {t:"おばあちゃんによろしく伝えて",fx:G=>leanAdd(G,"fah",-1),then:[{n:"fah",f:"happy",l:"casual",t:"おばあちゃん絶対「この人誰？」って聞くよ。ファー、なんて答えればいいのよ！"}]}]}];
/* v1.91.475 (Man): a second crossroads at closeness 60 — one answer leans towards love, the other towards friendship (G.lean, hidden) */
const FORK60={
 kati:[{n:"nar",t:"カティがスマホを持って駆け込んできた。親友のヌンが、朝市で挙げた先輩の結婚式の写真を送ってきたのだ"},{n:"kati",f:"happy",t:"ヌンったら毎日聞いてくるんです。ティはいつになったら誰かをいつものカオマンガイの店に連れてくるのって"},{n:"kati",f:"flustered",t:"わたし、正直に「まだわからない」って答えてるんです"},
  ["その日が来たら、連れていってもらうのは私がいいな","マネージャー！…そんなこと言われたら、わたし一晩じゅう考えちゃいますよ"],["ヌンに紹介してよ。カティの友達は私の友達だ","本当ですか！ヌン、絶対歓迎の看板作りますよ…で、またつづり間違えるんです"]],
 mali:[{n:"nar",t:"マリが、チャイヤーの塩卵入りカノムクロックをお盆にのせてあなたの前に置いた。まだ湯気が立っている"},{n:"mali",f:"happy",t:"お店を開くときの看板メニューのレシピです！まだ誰も味見してないんですよ。あなたが最初に食べてください～"},
  ["お店を開いたら、一生の常連になるよ","…一生ですか？じゃあマリ、窓際のテーブルをひとつ、あなた専用に取っておきますね"],["ジムのみんなも呼んで一緒に食べようよ。こんなにおいしいんだから","いいですね！ファー先輩、絶対最後の一本取り合いますよ。今回はマリ、本気で怒りますからね～"]],
 rin:[{n:"rin",f:"flustered",t:"最近、あまり眠れないんです。同じことが頭の中でぐるぐる回って"},{n:"rin",f:"sad",t:"試合のことでもないんです。私にしてはとても珍しいことです"},
  ["何のこと…もしかして、私のこと？","…回答しません。データ不足です"],["じゃあ今夜はジムの周りを散歩しながら、のんびり話そう","歩くことには本当にストレス軽減効果があります…行きましょう"]],
 ploy:[{n:"ploy",f:"pout",t:"もしいつか私があなたの選手を倒したら、あなたはそれでも今までどおり話してくれる？"},
  ["今までどおり、リングの裏で君を待ってるよ","…覚えておいて。私、あなたを探すから"],["話すよ。それから、その試合を一緒に分析しよう","ふっ、最高のライバルは最高の友達ってことだね"]],
 _ploy:[{n:"nar",t:"プロイがジムの裏にあなたを呼び、初めて花をつけたばかりの小さな唐辛子の木を指さした"},{n:"ploy",f:"happy",t:"この木、まだ名前をつけてないんだ。父さんが毎週、畑の写真を欲しがるの。たまには人も写ってたほうがいいかなって"},
  ["二人で並んで撮って、お父さんに送ろう","…送ったら絶対、父さんから「この人誰」って電話がくるよ。私、なんて答えればいいの"],["みんなを呼んで、畑の前で集合写真を撮ろう","いいね。ファーは虎の顔して、マリはピースして。父さん、絶対喜ぶよ"]],
 fah:[{n:"fah",f:"flustered",t:"おばあちゃんがね、あんたは誰なのって聞くの。ファー、なんて答えればいいのよ"},
  ["ファーの特別な人だって言いなよ","自分で言ったんだからね！ファー、本当におばあちゃんに言っちゃうから！"],["ファーの一生の親友だって言って","一生の親友…いいね！おばあちゃん、絶対この言葉気に入るよ"]]};
const fork60Due=(G,id)=>{const f=G.F[id];return !!FORK60[id]&&!!f&&(f.bond||0)>=60&&!!G.seen["b1_"+id]&&!G.seen["f60_"+id]&&!isLovAny(G,id)&&!platonic(G,id);};
function fork60Steps(G,id,look){G.seen["f60_"+id]=true;const L=pk(G,id,FORK60),lines=L.filter(x=>!Array.isArray(x)),[a,b]=L.filter(Array.isArray);
  return [...lines.map(x=>({l:look,...x})),{choice:[{t:a[0],fx:G2=>leanAdd(G2,id,2),then:[{n:id,f:"flustered",l:look,t:a[1]}]},{t:b[0],fx:G2=>leanAdd(G2,id,-2),then:[{n:id,f:"happy",l:look,t:b[1]}]}]}];}

/* v1.91.475 (Man: "real choices, not answers picked at random"): small moments at the end of some dates — every other date while she is
   closeness 20–74, not yet a lover or sworn friend. One answer leans towards love (+1), the other towards friendship (-1). Six, in turn, per girl. */
const DATE_MOM=[
 {t:n=>`帰り道、小雨が降ってきた。傘は一本しかない`,a:["彼女に傘をさしかける。自分が半分濡れてもかまわない",n=>`${n}は濡れたあなたの肩をちらりと見て、何も言わずに少しだけ近づいてきた`],b:["雨の中を一緒にジムまで走る。どっちが先に着くか競争だ",n=>`ジムに着いたときには二人ともずぶ濡れ。${n}は笑いすぎてベランダに座り込んだ`]},
 {t:n=>`道端の花売りがバラを見せてくれた`,a:["彼女に一輪買う",n=>`${n}は受け取ると、帰り道ずっと黙っていた。グローブより大事そうに花を抱えて`],b:["大きな花束を買ってジムの食堂に飾る",n=>`${n}は大きいほうの束を持ってくれて、これでジムが明るくなるねと言った`]},
 {t:n=>`店には空いているテーブルが二つ。窓際の小さなテーブルと、真ん中の長いテーブル`,a:["窓際の小さなテーブルに座る",n=>`夕方の光がちょうどテーブルを照らす。${n}は口数こそ少ないけど、食事のあいだずっと笑っていた`],b:["長いテーブルに座る。ジムのみんなが合流できるように",n=>`本当にクルー・デーンがやってきて、長いテーブルは笑い声でいっぱいになった。${n}はジムの話が止まらない`]},
 {t:n=>`別れ際、${n}は今日楽しかったかと聞いてきた`,a:["最高に楽しかった。君と来られたから",n=>`${n}はものすごい速さで顔をそむけたけど、両耳が真っ赤だった`],b:["楽しかった。次はほかの人も誘おうね",n=>`${n}はうなずいて、誰を誘うか指を折って数えた`]},
 {t:n=>`帰る前に、記念の写真が一枚欲しくなった`,a:["二人で自撮りする",n=>`${n}はカメラに入るように寄ってきて、その写真をスマホの壁紙にしたいと言った`],b:["近くの人に撮ってもらって、ジムのグループに送る",n=>`ジムのグループチャットにスタンプが次々と飛んでくる。${n}は笑いながら全部のメッセージを読んだ`]},
 {t:n=>`冷たい風が吹いてきた。${n}は自分の腕をぎゅっと抱いた`,a:["上着を脱いで彼女に掛ける",n=>`${n}は上着をぎゅっと引き寄せた。体よりずっと大きいのに`],b:["ホットのオバルチンを買って、みんなの分も買っていく",n=>`${n}はホットのオバルチン十杯の袋を持って、誇らしげにジムへ帰った`]}];
function dateMoment(G,id){const f=G.F[id];if(!LOVE_IDS.includes(id)||isLovAny(G,id)||isPact(G,id)||platonic(G,id))return [];const b=f.bond||0;if(b<20||b>=75)return [];
  f.momN=(f.momN||0)+1;if(f.momN%2)return [];const k=(f.momI||0)%DATE_MOM.length;f.momI=(f.momI||0)+1;const M=DATE_MOM[k],n=f.name;
  return [{n:"nar",t:M.t(n)},{choice:[{t:M.a[0],fx:G2=>leanAdd(G2,id,1),then:[{n:"nar",t:M.a[1](n)}]},{t:M.b[0],fx:G2=>leanAdd(G2,id,-1),then:[{n:"nar",t:M.b[1](n)}]}]}];}
const LOVE_EVENTS={
 kati:[{n:"nar",t:"その日の夕方の練習のあと、カティがあなたをリングの縁に呼んで座らせた。スタジアムの照明は半分消えたところだ"},
  {n:"kati",f:"flustered",t:"マネージャー…仕事とプライベートは分けなきゃいけないってわかってます。でも一度だけ、正直に言わせてください"},
  {n:"kati",f:"flustered",t:"わたし、あなたのことが好きです。マネージャーとしてじゃなくて"}],
 mali:[{n:"mali",f:"flustered",t:"シルクの財布を作ったんです。一晩じゅう自分で縫いました…お礼の品じゃないんです。その…あなたのことが好きです"}],
 rin:[{n:"rin",f:"flustered",t:"三週間計算しました。どのモデルでも結果は同じでした"},{n:"rin",f:"flustered",t:"あなたが好きです…これは、私の人生で一番確信のある結論です"}],
 ploy:[{n:"ploy",f:"flustered",t:"私たちは別々のジムにいる。それに私は、リングの上では絶対に手加減しない"},{n:"ploy",f:"flustered",t:"でもリングの外では…試合のあと、私が帰る場所はあなたであってほしい。いいかな"}],
 fah:[{n:"fah",f:"flustered",t:"よく聞いて、ファーは一回しか言わないからね。笑ったら本気で殴るから"},{n:"fah",f:"flustered",t:"…ファーはあんたが好き、以上！早く答えてよ！"}],
};
const LOVE_YES={kati:"…本当ですか。じゃあこれからは、わたしにはもうひとつ勝つ理由ができました",mali:"やったー…ちょっと待って、なんでマリ泣いてるの！幸せすぎます",
  rin:"結果は、私が期待していたとおりです…ありがとうございます",ploy:"…じゃあ次の試合のあと、あなたに会いに行く。負けても、勝っても",fah:"…よ、よし！心変わりなんて考えないでよね。ファー、記憶力いいんだから"};
// ---------- v1.89.11: more than one lover — Valentine catches you, the girls settle it in the ring, breakup from chat, harem route ----------
const LOVE_IDS=["kati","mali","rin","ploy","fah"];
const vx=(G,id,M)=>(G.F[id]&&G.F[id].camp==="player"&&M["_"+id])||M[id]; /* "_ploy"/"_fah": once she trains at Sirichai */
const lovList=G=>Array.isArray(G.lovers)?G.lovers:(G.romance?[G.romance]:[]);
const isLov=(G,id)=>!!id&&lovList(G).includes(id);
const isProm=(G,id)=>!!(G.promise&&G.promise[id]!=null);
const isEx=(G,id)=>!!(G.exAbs&&G.exAbs[id]!=null);
const exWait=(G,id)=>isEx(G,id)&&absWeek(G)-G.exAbs[id]<12;
const partners=G=>[...new Set([...lovList(G),...Object.keys(G.promise||{}).filter(k=>G.promise[k]!=null)])].filter(k=>G.F&&G.F[k]);
const isPartner=(G,id)=>partners(G).includes(id);
const romOf=(G,id)=>isLov(G,id)&&!inHm(G,id); // lover-only scenes; on the harem route the top scenes give way to group ones
const romFirst=G=>G.harem&&!hmOut(G).length?null:(lovList(G).find(k=>!inHm(G,k))||null);
function setLovers(G,L){G.lovers=[...new Set(L)];G.romance=G.lovers[0]||null;G.romWk=G.romance?((G.lovWk||{})[G.romance]??null):null;}
function takeLover(G,id){setFriend(G,id,false);const solo=!partners(G).some(k=>k!==id)&&!rgLovN(G);if(!solo&&G.mono)delete G.mono;if(G.friendz)delete G.friendz[id];G.lovWk=G.lovWk||{};G.lovWk[id]=absWeek(G);if(G.promise)delete G.promise[id];if(G.exAbs)delete G.exAbs[id];setLovers(G,[...lovList(G),id]);if(solo)add(G,id,"morale",15);if(typeof monoSync==="function")monoSync(G);}
const isAway=(G,id)=>{const f=G&&G.F&&G.F[id];return !!(f&&f.awayAbs!=null&&absWeek(G)<f.awayAbs);};
const awayLeft=(G,id)=>isAway(G,id)?G.F[id].awayAbs-absWeek(G):0;
const awaySpeaks=(G,steps)=>(steps||[]).some(x=>x&&typeof x.n==="string"&&isAway(G,x.n));
function sendAway(G,id,wk,why){const f=G.F[id];if(!f)return;const now=absWeek(G);f.awayAbs=Math.max(isAway(G,id)?f.awayAbs:0,now+wk);f.awayWhy=why;f.awayBack=false;}
const lovFinal=G=>{for(const id of lovList(G)){if(!romOf(G,id)||!LOVER_FINAL[id])continue;const b=G.bookings.find(b=>b.tier==="final"&&G.F[b.a].camp==="player"&&(b.a===id||id==="rin"));if(b)return {id,b};}return null;};
/* v1.89.11: one label — the closeness name until you are together, then what you are to each other (shown under the hearts) */
/* v1.91.68 (Man): one rule for every love interest — the five girls and the regional champions.
   She confesses; "not yet" makes you close friends and she asks again later (the girls on a date ≥2 weeks on, the champions every 13 weeks), up to 3 times.
   After the third "no" she steps back for 6 weeks, then reaches out once herself. And you can always tell her yourself (บอกความรู้สึก): not ready yet → 13 weeks before you can try again */
const LOVE_ASK_MAX=3,LOVE_OFF_WK=6,LOVE_TELL_CD=13;
function befriend(G,id){G.friendz=G.friendz||{};G.friendz[id]=true;G.noCnt=G.noCnt||{};G.noCnt[id]=(G.noCnt[id]||0)+1;if(G.noCnt[id]>=LOVE_ASK_MAX){G.loveOff=G.loveOff||{};G.loveOff[id]=absWeek(G);}}
const noCnt=(G,id)=>(G.noCnt&&G.noCnt[id])||0;
const loveOffLeft=(G,id)=>{const a=G.loveOff&&G.loveOff[id];return a==null?0:Math.max(0,LOVE_OFF_WK-(absWeek(G)-a));};
const isFriendz=(G,id)=>!!(G.friendz&&G.friendz[id]);
const awayWord=(G,id)=>G.F[id].camp==="player"?"ジムから逃げ出した":"連絡がない";
/* v1.91.72 (Man): a regional champion who has not joined the camp is not a "camp-mate" yet — that rung reads "friend from another camp" for her */
const RG_CHAMP_IDS=["baibua","tabtim","alicia","chaba"];
const outChamp=f=>!!(f&&(RG_CHAMP_IDS.includes(f.id)||f.id==="prod_B"||f.id==="pailin")&&f.camp!=="player"); /* v1.91.122: Baiyok / Pailin too */
const tierFor=(n,f)=>{const out=outChamp(f)||(f&&f.camp&&f.camp!=="player");if(n==="ジム仲間"&&outChamp(f))return "他ジムの友達";if(out&&n==="ジムの姉妹")return "他ジムの姉妹";if(out&&n==="シリチャイ・ファミリー")return "家族のよう";return n;};
function relLabel(G,f,lv,short){return tierFor(relLabel0(G,f,lv,short),f);}
function relLabel0(G,f,lv,short){const id=f&&f.id;if(G&&id&&G.F&&G.F[id]&&isAway(G,id)&&G.F[id].awayWhy==="train"){const n=awayLeft(G,id);return short?"修行中":`修行中（あと${n}週）`;}
  if(G&&id&&G.F&&G.F[id]&&isAway(G,id)&&G.F[id].awayWhy==="branch"){const n=awayLeft(G,id),p=G.F[id].awayBr?"支部ジムにいる":"元のジムに帰った";return short?p:`すねている · ${p}（あと${n}週）`;} /* v1.91.578 */
  if(G&&id&&G.F&&G.F[id]&&isAway(G,id)){const w=G.F[id].awayWhy==="break"?"失恋":"すねている";return short?w:`${w} · ${awayWord(G,id)}（あと${awayLeft(G,id)}週）`;}
  return relBase(G,f,lv);}
/* the ladder shown in her profile: the same labels, the current step lit — lovers climb their own ladder (LOVER_TIERS) */
const REL_DESC={"心の友":"誰にも話したことのない話をしてくれる・ほぼ毎日メッセージが来る","ジムの姉妹":"同じテーブルでごはんを食べ、何でも言い合える","他ジムの姉妹":"別々のジムにいるけど、姉妹みたいに仲がいい","心の通う姉妹":"顔を見るだけで、相手が今日大丈夫かわかる","シリチャイ・ファミリー":"このジムは家で、あなたは彼女の家族","家族のよう":"どこにいても、あなたを家族だと思っている","親友":"負けても勝っても、彼女が最初に探すのはあなた","リングの相棒":"彼女のコーナーにはいつもあなたがいる・年を取っても友達","他ジムの友達":"別々のジムだけど、ときどきチャットで話す","知り合い":"まだあなたを「マネージャー」と固く呼んでいる","ジム仲間":"雑談するようになり、普通の話題でチャットが来る","親しい人":"ときどきあなたの名前で呼んでしまう · 自分のことを話してくれる","特別な人":"いつも名前で呼んでくれる",
  "深い絆":"ほとんどのことで気持ちが通じ合う","以心伝心":"顔を見るだけで何を考えているかわかる","離れられない":"一週間会わないだけで恋しくなる","一番大切な人":"あなたは彼女が真っ先に思い浮かべる人","リングの相棒":"リングの上でも外でも、同じコーナーに立つ",
  "恋人":"交際中","心の通う恋人":"付き合ううちに、何でもわかり合えるようになった","離れられない二人":"もう離れられない","未来のパートナー":"将来の話をし始めた","人生のパートナー":"どこまでも一緒に歩いていく",
  "約束を交わした人":"約束を交わした。同じジムにいられる日を待っている","親友":"一度断ったけど、今もお互いに大切な人","元恋人":"付き合っていたことがある。今はまだ少し気まずい"};
const REL_BRANCH=[["lover","恋人"],["promise","約束を交わした人"],["pact","親友"],["friend","親友"],["ex","元恋人"]];
/* what she is to you: lover / promise / ex (relState) or a close friend after you said no */
const relKind=(G,f)=>{const id=f&&f.id;if(!G||!id||!G.F||!G.F[id])return null;const st=relState(G,id);if(st)return st;return !platonic(G,id)&&isFriendz(G,id)&&(G.F[id].bond||0)>=40?"friend":null;};
const isMonoT=(G,f)=>{try{const T=G&&f&&typeof loveTitle==="function"?loveTitle(G,f):null;return !!T&&T.k==="mono";}catch(e){return false;}}; /* v1.91.32: one love after a year — her own label, frame and ring call */
function relBase(G,f,lv){lv=lv!=null?lv:heartLv(f||{}).lv;const k=relKind(G,f);
  if(k==="lover"&&isMonoT(G,f))return "💍 運命の人";
  if(k==="lover")return heartTier(lv,f.id)+" ♥"+(inHm(G,f.id)?"（ハーレム）":"");if(k==="friend")return "親友";if(k)return heartTier(lv,f.id);if(G&&platonic(G,f.id))return heartTier(lv,f.id)+(isPact(G,f.id)?" 🤝":"");return heartTier(lv);}
const relIsStatus=(G,f)=>!!relKind(G,f)||!!(G&&f&&f.id&&isAway(G,f.id));
/* beside the name: only where she is right now */
function relTag(G,f){return "";} /* v1.89.11: everything about the relationship now sits in the one label under the hearts */
// she confesses while you are already with someone — you can tell her the truth
const LOVE_TAKEN={kati:"…そうだったんですね。言っちゃってごめんなさい。忘れてくださいね",mali:"あ…もういるんですね。大丈夫です、マリ、おめでとうって言いますね",
  rin:"正直に言ってくれてありがとうございます。データを更新します",ploy:"じゃあ、今日の言葉は私ひとりで胸にしまっておくよ",fah:"はぁ！？なんで先に言わないのよ！…もういい、ファーが言ったことは忘れて！"};
/* v1.90.3: when you last said no — counted in absolute weeks so a "no" late in the year does not block her second ask for most of the next year (old saves kept G.loveNo as the week of the year) */
function noteNo(G,id){G.loveNoAbs=G.loveNoAbs||{};G.loveNoAbs[id]=absWeek(G);if(G.loveNo)delete G.loveNo[id];}
const loveNoGap=(G,id)=>{const a=(G.loveNoAbs||{})[id];if(a!=null)return absWeek(G)-a;const w=(G.loveNo||{})[id];if(w==null)return 99;const d=G.week-w;return d<0?99:d;};
/* v1.90.4: confessions are no longer a sure thing on the next date — once she is ready each date has a 40% chance (the 3rd is certain),
   and after anyone confesses the others wait 4 weeks, so they do not come one a week like clockwork. Only rolled when everything else already says yes. */
const CONF_GAP=4,CONF_P=.4,CONF_MAX=3;
/* the first time she is ready she almost says it and backs off (G._almost) — the real confession comes on a later date: 40% each, certain on the 3rd after */
function confGo(G,id,first){if(platonic(G,id))return false;if(absWeek(G)-(G.lastConfAbs??-99)<CONF_GAP)return false;G.confTry=G.confTry||{};const n=(G.confTry[id]||0)+1;G.confTry[id]=n;
  if(first&&n===1){G._almost=id;return false;}const k=first?n-1:n;
  if(k>=CONF_MAX||Math.random()<CONF_P){G.lastConfAbs=absWeek(G);delete G.confTry[id];return true;}return false;}
const LOVE_ALMOST={kati:[["flustered","マネージャー…ずっと言いたかったことがあるんです。あの…"],["happy","…なんでもないです！忘れてください。ジムに帰りましょう"]],
  mali:[["flustered","えっと…その、マリ…マリ、言いたいことがあって…"],["happy","…カノムクロックもう一皿食べたいです！そうそう、カノムクロック！"]],
  rin:[["flustered","マネージャー、お伝えしたい結論がひとつあります…"],["pout","…いえ、データ不足です。保留にさせてください"]],
  ploy:[["flustered","あなたに…しばらく前から言いたいことがあって…"],["sad","…やっぱりいい。私がもっと準備できた日にする"]],
  fah:[["flustered","ねえ！ファー、言いたいことがあるの…その…ファー…"],["angry","…なんでもない！そんな目でファーを見ないでよ！"]]};
const almostSteps=(G,f)=>{const L=LOVE_ALMOST[f.id];if(!L)return [];return [...L.map(([fc,t])=>({n:f.id,f:fc,l:"casual",t})),{n:"nar",t:`${f.name}は目をそらし、そのまま話題を変えた`}];};
const takenOpt=(G,id)=>(partners(G).some(k=>k!==id)||rgLovN(G)>0)?[{t:"ごめん、もう好きな人がいるんだ",fx:G3=>{befriend(G3,id);add(G3,id,"trust",3);noteNo(G3,id);},then:[{n:id,f:"sad",l:"casual",t:LOVE_TAKEN[id]}]}]:[];
// an ex who still feels the same, once she has had time
const LOVE_EX={kati:"マネージャー…わたし、試しました。あなたのただの選手でいようとしたんです。でも、できませんでした",
  mali:"マリ、忘れようとしたんです。でもカノムクロックを作るたびに、やっぱりあなたのことを思い出しちゃうんです",
  rin:"一度データを消去しました。でも計算し直すたびに、同じ結論に戻ってくるんです",
  ploy:"もう振り返らないって自分に言い聞かせた。でも、やっぱり見ちゃうんだ",fah:"ファー、気にしてないって言ったでしょ！…でも、それ嘘だから"};
// --- Valentine ---
const VAL_GIFT={kati:"マネージャー！初めて自分でチョコを作ったんです。形はちょっといびつだけど、心はこめました",
  mali:"ハッピーバレンタイン～！マリ、ハートのカノムクロックを作ってきました。あつあつですよ！",
  rin:"ダークチョコ70%を選びました。あなたに一番合うと計算済みです",
  ploy:"黄金虎から一時間だけ抜け出してきた。このバラ…受け取って",
  fah:"ほら！チョコ！おばあちゃんが余分に買っとけって言ったの。あんたのためにわざわざ買ったんじゃないからね！",
  _ploy:"今年はあなたと同じジムにいる。誰にも隠れて抜け出さなくていい。このバラ…受け取って",_fah:"ほら！チョコ！ジムのみんなの分まとめて買ったの。あんたひとりのために買ったわけじゃないからね！"};
const VAL_CAUGHT={kati:"…マネージャー、説明してもらえますか。どうして今日はチョコを持った人が何人もあなたのところに来てるんですか",
  mali:"え…マリだけじゃなかったんですか…カノムクロックはまだあったかいのに、マリの心はもう冷え冷えです",
  rin:"データが一致しません。私のモデルでは、あなたの恋人は一人です…超過分について説明してください",
  ploy:"そう…私が特別なんだと思ってた。結局、行列のひとりだったんだね",
  fah:"はぁ！？これどういうこと！あんた何人も同時に口説いてたの！？まずファーが殴っていい！？"};
const VAL_AGAIN={kati:"去年は許してあげたんですよ…今年もまた同じなんですか",mali:"マリ、今年は去年と違うと思ってたんです…マリの思い込みでしたね",
  rin:"このモデルには一年猶予を与えました。結果は同じでした",ploy:"言い訳を聞きに来たんじゃない。今年あなたが何を言うのか見に来たの",fah:"またなの！？去年でまだ懲りてないの！"};
/* v1.91.327 (Man): "I love you all" — each of them answers in her own way: Fah tells you off, Kati sulks, Rin stops talking, Ploy goes cold, Mali can't stay angry */
const VAL_ALL={fah:[["angry","はぁ！？何バカなこと言ってるの！みんな好きって何よ！？"],["angry","…バカ！じっとしてなさいよ、ファーが殴って目を覚まさせてあげる！"]],
 kati:[["pout","…みんな、ですか"],["pout","もう話しません。マネージャーが、わたしがどこにいるのか気づくまでは"]],
 rin:[["pout","……"],["pout","この質問には答えません。あなたのほかの質問にも、月曜日まで"]],
 ploy:[["pout","そういうことね"],["pout","聞こえたよ。二度言わなくていい"]],
 mali:[["sad","みんな…ですか。マリ、自分は特別だと思ってたのに…"],["sad","…でもマリ、やっぱりあなたを本気で怒れないんです。うう"]]};
/* in a quarrel, "I love you both — stop it": two or three answers each, taken in turn */
const SPAT_LOVE={fah:["そんなこと言うから余計に殴りたくなるのよ！","二人とも！？あんた、ジムで一番の厚かましさね！","…ファーが怒ってるときに好きとか言わないでよ！"],
 kati:["…そんなこと言われたら、どうやって怒り続ければいいんですか","マネージャーずるい！わたし、まだ怒ってますからね！","二人とも…はい、聞きました。でも、納得したわけじゃないですからね"],
 rin:["その提案には根拠がありません","あなたが話をそらしたこと、記録しておきます","……三日、考える時間をください"],
 ploy:["そういう答えには点数をあげられないな","二人とも好き…簡単に言うね","誰が好きかなんて聞いてない。誰が悪いのか聞いてるの"],
 mali:["うう…そんなこと言われたら、マリ、気持ちが揺らいじゃいますよ","マリ、まだ許してませんからね！…でも、ちょっとだけなら笑ってあげます～","二人ともですか…うーん、マリは構いませんよ。でも今日だけですからね"]};
const spatLove=(G,id)=>{const L=SPAT_LOVE[id];if(!L)return null;G.spLov=G.spLov||{};const i=(G.spLov[id]=(G.spLov[id]||0)+1)-1;return L[i%L.length];};
const FIGHT_TAUNT={kati:"このリングはうちのジムのものです。誰にも遊び半分で踏ませたりしませんよ",mali:"マリ、友達を殴りたくなんかないのに…でも今日は1ラウンドだけお願いします！",
  rin:"あなたの統計はすべて研究済みです。このラウンドは二分で終わります",ploy:"黄金虎の本気が見たいんでしょ。いいよ",fah:"来なよ！ファーはこの日をずっと待ってたんだから。審判なんかいらない！",_ploy:"先輩の本気が見たいんでしょ。いいよ"};
/* v1.89.11: the ring is a live bout on auto (one round) — three times the player gets to shout something from ringside */
const BRAWL_TALK=[
 ["最初のパンチが顔をかすめた。ジムじゅうが騒ぎ出し、リングの周りに集まってきた",[["やめて！二人ともうちのジムの選手だよ",2,"二人は半拍だけ動きを止めたが、リングから降りようとはしない"],["そのうちケガするよ。降りておいで",1,"誰も聞いていない。でも次のパンチは少しだけ軽くなった"],["勝ったほうが先に私とデートね",-1,"その一言で二人は同時にこちらを振り向き、さっきより強く殴り合い始めた"]]],
 ["ジムの誰かがクローンケークを叩いて応援し始めた。事態はどんどん大きくなっていく",[["悪いのは私だ。殴るなら私を殴って",2,"二人は手を止めてこちらを見た。その提案を受けるべきか考えているみたいに"],["誰か、照明消して！",0,"明かりが三秒消え、誰かがまたつけた。二人は同じ場所に立ったままだ"],["二人とも、きれいに殴り合うね",-1,"太鼓の音がさらに大きくなり、ジムじゅうが大歓声を上げる"]]],
 ["二人とも息が上がっているが、どちらも先にガードを下げようとしない",[["二人がこんなに息を切らしてるの、見たことない。もうやめて、お願いだから",2,"一人が先にガードを下ろし、もう一人もそれに続いた"],["明日は朝練だよ",1,"二人は思い出したように、同時にため息をついた"],["引き分け！二人とも勝ち！",0,"…誰も笑わなかった"]]]];
const BRAWL_MID={kati:"笑うのやめてください！今日は手加減しませんからね！",mali:"マリ、殴りたいわけじゃないんです！手が勝手に出ちゃうんです！",rin:"あなたは疲れるたびに左のガードが空きます。記録済みです",
  ploy:"こんなもの？シリチャイジム",fah:"これくらいの痛みでファーはびくともしないんだから！もう一回！",_ploy:"こんなもの？後輩ちゃん。その練習量じゃまだ足りないよ"};
const FIGHT_OK={kati:"…疲れました。また今度にしましょう",mali:"うう、マリ手が痛い…でも、怒りはちょっと減りました",rin:"ここでやめるのが最も適切です。ひとまず引き分けにしておきましょう",
  ploy:"腕は悪くないね…でも、この話はまだ終わってないから",fah:"ふん！今日は見逃してあげる！でもあんたは、まだ許してないからね！"};
const RUN_NOTE={kati:"しばらくお寺で座ってきます。ついて来ないでくださいね",mali:"マリ、いったん家に帰ってお母さんとトーンカムに会ってきます。そのうち戻ります…たぶん",
  rin:"データを見直すため休暇をいただきます。復帰予定はおよそ二週間後です",ploy:"しばらく連絡しないから。メッセージも送ってこないで",fah:"ファー、おばあちゃんの家に行くから！ついて来ないでよね！"};
const RUN_BACK={kati:[{n:"nar",t:"カティは夜明け前にジムへ戻ってきた。手にはお寺の花輪を持っている"},{n:"kati",f:"pout",t:"お寺でお参りして、気持ちを落ち着けてきました…まだ怒ってますけど、練習は続けます"}],
  mali:[{n:"nar",t:"マリは、お母さんに持たされたもち米の箱を抱えて戻ってきた"},{n:"mali",f:"sad",t:"お母さんが言ってました。人は間違えることもある、でも自分で気づかなきゃいけないって…マネージャー、気づきましたか？"}],
  rin:[{n:"nar",t:"リンはメモに書いたとおり、時間ぴったりに戻ってきた"},{n:"rin",f:"sad",t:"見直しました。気持ちはまだあります。でも信頼は下がりました。データを一から集め直す必要があります"}],
  ploy:[{n:"nar",t:"長い沈黙のあと、プロイからメッセージが来た"},{n:"ploy",f:"pout",t:"怒りは半分おさまった。残り半分は、あなたが自分でなんとかして"}],
  fah:[{n:"nar",t:"ファーがバイクの爆音を響かせてジムの前に乗りつけた"},{n:"fah",f:"pout",t:"おばあちゃんが、戻ってちゃんと話し合いなさいって言うから戻ってきたの！…あんたに会いたかったからじゃないからね！"}]};
function runAway(G,id,wk){const f=G.F[id];sendAway(G,id,wk,"cheat");const mine=f.camp==="player";
  return [{n:"nar",bg:"camp",t:mine?`翌朝、${f.name}はジムから姿を消していた。残っていたのはメモ一枚だけ`:`翌日、${f.name}から短いメッセージが届き、それきり何の返事もなかった`},
    {n:"nar",t:`"${RUN_NOTE[id]}"`},{n:"nar",t:mine?`${f.name}ジム不在 ${wk}週・この間は練習も新しい試合も受けられない（予約済みの試合には戻ってくる）`:`${f.name}連絡なし ${wk}週`}];}
function ringSteps(G,a,b,hard){const A=G.F[a].name,B=G.F[b].name;
  return [{fx:()=>{if(typeof UI!=="undefined"&&UI.scene)UI.scene.lookOf={};}},/* into fight gear for the ring */
    {n:"nar",bg:"gym",t:`${A}と${B}は一瞬だけ見つめ合うと、誰に言われるでもなく一緒にリングに上がった`},
    {n:a,f:"angry",l:"fight",t:ringTaunt(G,a,b),with:b},{n:b,f:"angry",l:"fight",t:ringTaunt(G,b,a),with:a},
    {n:"nar",t:"あなたにできるのは、リングの脇に立って、タイミングよく止めに入る声をかけることだけだった"},
    {brawl:{a,b,hard},after:(G2,res)=>ringAfter(G2,a,b,hard,res||{sc:0})}];}
function ringAfter(G,a,b,hard,res){const A=G.F[a].name,B=G.F[b].name,ok=res.sc>=5,r=[];addU(G,a,b,ok?15:8);addF(G,a,b);
  if(ok)r.push({n:"nar",bg:"gym",t:`${A}と${B}はリングの真ん中で息を切らし、突然同時に笑い出した`},{n:a,f:"pout",l:"fight",t:FIGHT_OK[a],with:b},{n:b,f:"pout",l:"fight",t:FIGHT_OK[b],with:a});
  else r.push({n:"nar",bg:"gym",t:"結局、クルー・デーンがバケツいっぱいの冷水を二人にぶっかけて、ようやく騒ぎは収まった"},{n:"nar",t:"二人は別々の側からリングを降り、どちらもあなたのほうを見なかった"});
  if(ok&&!hard)r.push({n:"nar",t:"その夜、誰もどこへも行かなかった。でも、誰もあなたと話そうとはしなかった"});
  else if(!ok&&hard)r.push(...runAway(G,a,3),...runAway(G,b,3));
  else r.push(...runAway(G,a,hard?3:2));
  return r;}
function valSteps(G){const P=partners(G),hard=(G.valCaught||0)>=1,drop=hard?25:15;G.valCaught=(G.valCaught||0)+1;
  /* the two closest to you settle it in the ring — whichever camp they train at (anyone who already left is not there) */
  const pre=Object.fromEntries(P.map(k=>[k,(G.F[k].bond||0)+(G.F[k].bondX||0)])),byBond=[...P].sort((x,y)=>pre[y]-pre[x]),two=valPair(G,byBond.filter(k=>!isAway(G,k)));
  return [{n:"nar",bg:"camp",t:hard?"またバレンタインの年。みんなが一斉にあなたのところへ来た。でも今年は、誰も笑っていない":"2月14日、バレンタインデー。その夕方、あなたは約束していた…いくつもの約束を、同じ時間に、シリチャイジムの前で"},
    ...P.map(k=>({n:k,f:hard?"pout":"happy",l:"casual",t:vx(G,k,hard?VAL_AGAIN:VAL_GIFT)})),
    ...(hard?[]:[{n:"nar",t:`${P.map(k=>G.F[k].name).join(" ")}は顔を見合わせ、互いの手にあるものを見た`},...P.map(k=>({n:k,f:k==="mali"?"sad":"angry",l:"casual",t:VAL_CAUGHT[k]}))]),
    {choice:[{t:"ごめん、悪いのは私だ",nk:1,then:[{n:"nar",t:"誰も答えない。そのとき何よりも大きく聞こえたのは、コオロギの声だけだった"}]},
      {t:"本当にみんなのことが好きなんだ。誰もだましてない",fx:G2=>{G2.haremOK=true;for(const x of P)for(const y of P)if(x<y)addU(G2,x,y,10);},then:[...P.filter(k=>VAL_ALL[k]&&!isAway(G,k)).flatMap(k=>VAL_ALL[k].map(([f,t])=>({n:k,f,l:"casual",t}))),{n:"nar",t:"その夜は誰もあなたと口をきかなかった…でも、先に帰る人もいなかった"}]},
      {t:"落ち着いて。まず説明させて",nk:1,then:[{n:"nar",t:"一言も説明できないうちに、お菓子の袋が飛んできて顔に当たった"}]}]},
    {fx:G2=>{P.forEach(k=>add(G2,k,"bond",-drop));G2.pairV=G2.pairV||{};for(const x of P)for(const y of P)if(x<y)G2.pairV[pairKey(x,y)]=(G2.pairV[pairKey(x,y)]||0)+1;G2.valAbs=absWeek(G2);G2.valFloor=Object.fromEntries(P.map(k=>[k,bondTot(G2.F[k])]));}},{n:"nar",t:`付き合っている全員との親密度 −${drop}`},
    ...(two.length>=2?ringSteps(G,two[0],two[1],hard):[{n:"nar",t:"誰もリングには上がらなかった。それぞれ黙って帰っていった。ケンカよりずっとつらかった"},{inject:G2=>runAway(G2,byBond[0],hard?3:2)}])];}
const backDue=(G,id)=>{const f=G.F[id];return !!(f&&f.met&&f.awayAbs!=null&&!f.awayBack&&f.awayWhy!=="train"&&absWeek(G)>=f.awayAbs);}; /* v1.90: the limit-break trip has its own homecoming (region.js) */
// --- breakup (from the chat menu) ---
const BREAK={kati:[{n:"nar",t:"あなたはカティと話をしたいと言った。リングの縁、彼女が告白してくれたのと同じ場所で"},{n:"kati",f:"surprised",t:"別れる、ってことですか"},{n:"kati",f:"sad",t:"わたし、泣きませんよ。ボクサーはリングの上で泣いちゃいけないんです"},{n:"kati",f:"sad",t:"少しだけ時間をください。そしたら、また前みたいにあなたの選手に戻りますから"}],
  mali:[{n:"nar",t:"マリはいつもはしゃべり続けているのに、黙って聞いていた"},{n:"mali",f:"sad",t:"あ…はい、マリわかりました。マリ笑えますよ、ほら、笑えてるでしょ"},{n:"nar",t:"その笑顔は少しのあいだ震えていて、やがて涙が勝手にこぼれ落ちた"},{n:"mali",f:"sad",t:"マリ、いったん家に帰ってお母さんに会ってきますね"}],
  rin:[{n:"nar",t:"あなたが話しているあいだ、リンはゆっくりとノートパソコンを閉じた"},{n:"rin",f:"sad",t:"理由を箇条書きでいただけますか…やっぱりいいです。本当は聞きたくありません"},{n:"rin",f:"sad",t:"今夜、私たち二人の名前が入ったファイルの名前を変えます。それから、しばらく休ませてください"}],
  ploy:[{n:"nar",t:"プロイは最後まで聞き、何事もなかったようにバンテージを巻き続けた"},{n:"ploy",f:"sad",t:"負けたことなら何度もある。今回もそのひとつってだけ"},{n:"ploy",f:"sad",t:"しばらく会いに来ないで。弱ってるところを誰にも見られたくないから"}],
  fah:[{n:"nar",t:"ファーはいつもより長く、じっと立ち尽くしていた"},{n:"fah",f:"angry",t:"はぁ？いいよ！ぜんっぜん気にしてないし！"},{n:"fah",f:"sad",t:"…ファー、しばらくおばあちゃんの家にいるから。ついて来ないで。来たら本気で殴るから"}]};
const BREAK_BACK={kati:[{n:"nar",t:"カティは、何事もなかったように朝練に戻ってきた"},{n:"kati",f:"happy",t:"おはようございます、マネージャー…今日は何の練習をしましょうか"},{n:"nar",t:"彼女はあなたを「マネージャー」と呼んだ。初めて会った日のように"}],
  mali:[{n:"nar",t:"マリは大きな箱のカノムクロックを持って戻ってきて、あなたも含めてジムのみんなに配った"},{n:"mali",f:"happy",t:"お母さんが言ってました。別れても、いい人同士でいられるって…マリ、がんばってみますね"}],
  rin:[{n:"nar",t:"リンは新しいファイルを持って戻ってきた。表紙には「職業上の関係」と書いてある"},{n:"rin",f:"sad",t:"これからは仕事の話だけにしましょう…少なくとも、しばらくは"}],
  ploy:[{n:"nar",t:"一か月の沈黙のあと、プロイからメッセージが来た"},{n:"ploy",f:"happy",t:"私はもう大丈夫。リングで会ったら、普通にあいさつしようね"}],
  fah:[{n:"nar",t:"一か月音沙汰がなかったファーから、猫のスタンプがひとつ届いた"},{n:"fah",f:"pout",t:"猫が元気だって見せたかっただけ。あんたに会いたかったわけじゃないから"}]};
function doBreak(G,id){setLovers(G,lovList(G).filter(k=>k!==id));if(G.promise)delete G.promise[id];if(G.lovWk)delete G.lovWk[id];
  G.exAbs=G.exAbs||{};G.exAbs[id]=absWeek(G);add(G,id,"bond",-35);sendAway(G,id,4,"break");hmSet(G,hmList(G));}
function breakSteps(G,id){const f=G.F[id],mine=f.camp==="player";
  return [...BREAK[id].map(x=>({l:"casual",...x})),{fx:G2=>doBreak(G2,id)},
    {n:"nar",t:mine?`${f.name}ジム不在4週間・親密度 −35・この間は練習も新しい試合も受けられない`:`${f.name}連絡なし4週間・親密度 −35`}];}
// --- harem route: after Valentine, if you told the truth and win every one of them back ---
const HAREM_YES={kati:"わたしたち、一週間ずっと話し合ってたんです…誰も一歩も引かなくて",
  mali:"誰も誰かを悲しませたくない。だからマリが提案したんです…じゃあ、みんな一緒にいればいいじゃない！って",
  rin:"ルールを起草しておきました。その一、デートの日は表で割り振る。その二、もう誰にも嘘をつかないこと",
  ploy:"私、人と分け合うのは好きじゃない。でも、みんなが好きな人なら…我慢できる",
  fah:"それから！あんたがまた誰かを泣かせたら、ファーが真っ先に殴るからね！わかった！"};
const bondTot=f=>(f.bond||0)+(f.bondX||0);
/* winning them back: a few weeks after Valentine, everyone at lover level again and at least +10 over where the scene left them */
const haremReady=G=>{const P=partners(G),fl=G.valFloor||{};return !!G.haremOK&&hmOut(G).length>0&&P.length>=2&&G.valAbs!=null&&absWeek(G)-G.valAbs>=3&&P.every(k=>bondTot(G.F[k])>=Math.max(75,(fl[k]??0)+10)&&!isAway(G,k));};
function haremForm(G){const P=partners(G);
  return [{n:"nar",bg:"food",t:"バレンタインから何週間もたったある夜、あなたは市場前のムーカタ屋に呼び出された"},
    {n:"nar",t:`${P.map(k=>G.F[k].name).join(" ")}が同じテーブルで待っていた。真ん中に紙が一枚置いてある`},
    ...P.map(k=>({n:k,f:"flustered",l:"casual",t:HAREM_YES[k]})),
    {choice:[{t:"約束する。みんなのことを精一杯大切にするよ",then:[{n:"nar",t:"みんなで赤いジュースのグラスを一斉に合わせた。隣のテーブルが振り向くほど大きな音だった"}]},
      {t:"…みんな、本当にいいの",then:[{n:"nar",t:"みんな一斉にうなずき、そして自分たちの照れくささに笑い出した"}]}]},
    {fx:G2=>{const P2=partners(G2);hmSet(G2,P2);G2.pairSt=G2.pairSt||{};for(const x of P2)for(const y of P2)if(x<y)G2.pairSt[pairKey(x,y)]=3;}},
    {n:"nar",t:"全員があなたの恋人 ♥ のまま・バレンタインに誰かが怒ることはもうない・それぞれのハートの最終シーンは、みんなのかわいいシーンに置き換わる"}];}
const HAREM_SCENES=[
 {wk:2,bg:"market",open:"ナイトマーケットで初めてのみんなでデート。何から食べるか、誰も譲らない",close:"結局みんな全部の店を回り、あなたはみんなの荷物を持たされて腕がくたくたになった",
  say:{kati:"いつものカオマンガイ屋さんです！この店、子どもの頃から食べてるんです",mali:"まずはカノムクロックですよ～。甘いものでお腹を開くんです！",rin:"店を距離順に並べておきました。最小の歩数で、最大量を食べられます",ploy:"私はタイティー一杯だけでいい…それと、あなたの隣を歩かせて",fah:"イサーンソーセージ！誰も食べないならファーが食べる！"}},
 {wk:5,bg:"camp",open:"休みの朝。みんながお揃いのシャツを着てジムにやってきた。胸には「チーム・マネージャー」の文字",close:"通りかかったクルー・デーンはシャツを見て、人生で一番長いため息をついた",
  say:{kati:"わたしが考えたんじゃないですよ！…でも色を選んだのはわたしです",mali:"マリが自分でプリントしたんです～。マネージャーのには「チームリーダー」って入ってますよ",rin:"全員のサイズで注文しておきました。あなたのサイズは目測です、精度97%",ploy:"着られるのは休みの日だけね。タオケーに見られたら絶対怒られる",_ploy:"もう毎日着られる。怒るタオケーはもういないから",fah:"着てみたらめちゃくちゃバカっぽい！…写真撮っといてよね"}},
 {wk:9,bg:"night",open:"月の明るい夜。みんなでジムの屋上に上がった。毛布一枚では全員を覆いきれない",close:"星はひとつも見なかった。でも、その夜があなたの一番よく覚えている夜になった",
  say:{kati:"もうちょっと詰めてください、わたしの足が毛布から出ちゃってます",mali:"マリ、ひとりで星を見るよりこっちのほうがずっといいと思います",rin:"あの一番明るい星はシリウスです…どうしてみんな星じゃなくて私を見てるんですか",ploy:"子どもの頃、こうやって一緒に座ってくれる人なんていなかった",fah:"今度暴れて毛布をはがした人は、ファーが屋上から蹴り落とすからね！"}}];
const HAREM_VAL={kati:"今年のチョコはもういびつじゃないですよ。一週間練習したんです",mali:"今年のハートのカノムクロックは、みんなの分も作ってきました～",
  rin:"今年は全員のチョコを同じ重さに量りました。最も公平です",ploy:"今年はもう隠れて抜け出したりしない。タオケーにはっきり言ってきた",_ploy:"今年はもうどこにも隠れて行かなくていい。同じジムにいるんだから",fah:"チョコ！今年はちゃんとあんたのために買ったんだからね！…これで満足！？"};
const HAREM_END={kati:"来年も、こうやってみんな一緒にいましょうね",mali:"お正月はマリ、みんなをお母さんの家に連れていきますね。お母さん絶対びっくりします～",
  rin:"来年の予定表を作っておきました。全員、デートの日数は同じです",ploy:"来年も私はここにいる…みんなと一緒にね",fah:"来年はみんなにソーセージおごってよね！ファーだけじゃなくて！"};
const haremYearEnd=G=>[{n:"nar",bg:"camp",t:"大晦日の夜。みんなジムで輪になってムーカタを囲んだ。あなたは問答無用で真ん中に座らされた"},...hmList(G).map(k=>({n:k,f:"flustered",l:"casual",t:HAREM_END[k]}))];
/* v1.90.13 (Man): harem scenes grow — everyone speaks twice, two pair exchanges (whichever pairs are in the harem), one choice, +2 bond;
   plus a yearly loop: sports day · Loy Krathong · New Year · Songkran, two versions each alternating by year. Lines are per character, so a new
   character only needs her own entries; a missing one is skipped in the scene (sceneNext). */
Object.assign(HAREM_SCENES[0],{"react": {"kati": "マリ、カノムクロックもう三皿目ですよ！…わたしにも一個もらえますか", "mali": "マネージャー、荷物重くないですか～？マリがお菓子持ってあげます。こっそり食べたりしませんよ", "rin": "計画では、47分で全店制覇できます。誰も射的で立ち止まらなければ", "ploy": "ゆっくり歩いていいよ。急いでないから…一緒に歩けるだけで十分", "fah": "射的だ！ファーが一番大きいのを当ててあげる！…誰かにあげるだけ、あんたにじゃないから！"}, "banter": [["kati", "rin", [["rin", "カティ、カオマンガイ屋は私が組んだルートに入っていません"], ["kati", "じゃあ組み直してください。おじいちゃんが、この店は絶対最初に来なきゃって言ってたんです"]]], ["mali", "fah", [["fah", "マリ！そこのカノムクロック、ファーが目をつけてたのに！"], ["mali", "目で予約したんですか～？マリもう二個食べちゃいました"]]], ["ploy", "kati", [["ploy", "カティ、歩き疲れた？おんぶしてあげようか"], ["kati", "わたしボクサーですよ、プロイ先輩！…でも先輩がどうしてもおんぶしたいなら…"]]], ["rin", "fah", [["rin", "ファー、そのぬいぐるみ、あなたがもう射的に使った金額より安いです"], ["fah", "買うんじゃない！当てるの！…あと一発だけ！"]]], ["mali", "ploy", [["mali", "プロイ先輩、そのタイティーって甘さ控えめですか？一口ください～"], ["ploy", "味見はいいよ…でもそのストローはあげない"]]]], "ask": {"q": "お菓子の袋が最後の一つになった。みんなが一斉にあなたを見る", "o": [{"t": "みんなに平等に分ける", "r": "一人ほんのちょっとずつ。みんな少ないと文句を言うが、誰も返そうとはしない"}, {"t": "一人で全部食べる", "r": "市場じゅうが静まり返った…そしてみんなにくすぐられて、お菓子を落とした"}]}});
Object.assign(HAREM_SCENES[1],{"react": {"kati": "マネージャーが着ると、本当にチームリーダーみたいです…写真撮っておきますね", "mali": "お母さんに写真送りますね。絶対、何のチーム？って聞かれます～", "rin": "計算しました。チームで一番照れているのはあなたです、マネージャー", "ploy": "これ着て市場に行ったら、郡じゅうにバレるね…まあいいか、説明しなくて済む", "fah": "なんでファーのだけピンクなの！…誰が色選んだの！…嫌いとは言ってないけど！"}, "banter": [["kati", "mali", [["mali", "カティが赤を選んだのは、グローブみたいだからですよね～"], ["kati", "違います！…まあ、ちょっとはそうですけど"]]], ["rin", "ploy", [["ploy", "リン、このシャツ肩がきつい"], ["rin", "プロイ先輩の肩幅は平均より8%広いです。私の目測ミスです、すみません"]]], ["fah", "kati", [["fah", "カティ！シャツ交換して！"], ["kati", "だめです。そっちは「ファー」ってすごく大きく書いてありますもん"]]], ["mali", "rin", [["mali", "リン、家の弟や妹たちの分も作ってもらえますか～"], ["rin", "いいですよ。プリント代をさらに10%値切ってきます"]]], ["ploy", "fah", [["fah", "プロイ先輩が着ると一番かっこいい…別にほめてないから！"], ["ploy", "ありがと。ファーも似合ってるよ"]]]], "ask": {"q": "クルー・デーンが大きく咳払いした。「で、ワシの分は？」", "o": [{"t": "クルー・デーンの分も注文する", "r": "クルー・デーンは無表情だったが、次の日は一日中それを着て練習に来た"}, {"t": "このチームは特別メンバー限定だと言う", "r": "みんな大爆笑。クルー・デーンは全員にランニング十周追加を命じた。あなたも含めて"}]}});
Object.assign(HAREM_SCENES[2],{"react": {"kati": "おじいちゃんが言ってました。星はみんな、わたしたちを見守ってくれてる人だって…今夜はきっと、おじいちゃんも笑ってます", "mali": "子どもの頃、マリはチャイヤーの家の屋根で星を見てたんです…こんなに大勢で寝転ぶ日が来るなんて思いませんでした", "rin": "望遠鏡を持ってくるのを忘れました…でも今夜は、何も測りたくないです", "ploy": "寒くない？バンテージ多めに持ってきた…毛布じゃないけど、ないよりましでしょ", "fah": "流れ星！みんな早くお願いして！…ファーが何をお願いしたかは聞かないで！"}, "banter": [["kati", "ploy", [["ploy", "カティ、私の肩、空いてるよ"], ["kati", "…じゃあ、ちょっとだけ借りますね"]]], ["rin", "mali", [["mali", "リン、あの星はなんて名前ですか～"], ["rin", "あれは飛行機です、マリ"]]], ["fah", "kati", [["fah", "カティ、ファー側の毛布が全部持ってかれてる！"], ["kati", "わたしじゃないです、マネージャーですよ"]]], ["ploy", "rin", [["rin", "プロイ先輩、流れ星に何をお願いしたんですか"], ["ploy", "来年もこうやって座れますように…データとしてはこれで足りる？"]]], ["mali", "fah", [["fah", "マリ、なんで真ん中で寝てるの！"], ["mali", "だって真ん中が一番あったかいじゃないですか～"]]]], "ask": {"q": "もう一つ流れ星が空を横切った。みんながこちらを向いて、何をお願いしたのか聞いてくる", "o": [{"t": "みんながリングでケガしませんように", "r": "みんな黙りこみ、それぞれがあなたの手を握った…でも全員が握れるほど手は足りなかった"}, {"t": "秘密", "r": "ブーイングが大きすぎて、クルー・デーンが明かりをつけて全員を寝床へ追い払った"}]}});
/* v1.91.11: a third variant per festival (HAREM_Y3), so team festivals rotate over three years */
const HAREM_YEAR=[{"k": "sports", "wk": 25, "bg": "sportsday", "v": [{"open": "郡の運動会のあと、みんながマネージャーを特別種目のリレー「チーム・マネージャー」に引っぱり出した", "close": "クルー・デーンは、こんなにめちゃくちゃなリレーは初めて見たと言いながら、笑っていた", "say": {"kati": "第一走者はわたしです！マネージャー、わたしからバトンを受け取ってくださいね", "mali": "マリが一番大きな声で応援します～。喉カラカラ覚悟です", "rin": "タイムを測りました。マネージャーはチームの誰より4.2秒遅いです", "ploy": "急がなくていい。アンカーの私が取り返すから", "fah": "黄金虎のチームに負けたら、ファー、一日口きかないからね！"}, "react": {"kati": "バトン、ちゃんと渡してくださいね。去年みたいに落とさないで", "mali": "マリ、マネージャーの名前入りの光るボード作ってきました～", "rin": "第二走者があと少し速ければ、勝率は61%です", "ploy": "疲れたら私の手につかまって。一緒に走ればいい", "fah": "…勝ったら、ハグ一回してあげる！一回だけ！"}, "banter": [["kati", "fah", [["fah", "カティ、第一走者はファーでしょ！"], ["kati", "ファーは毎年ピストルの前にスタートしちゃうじゃないですか"]]], ["mali", "ploy", [["mali", "プロイ先輩、速すぎます～。マリ追いつけません"], ["ploy", "じゃあゴールで待ってる"]]], ["rin", "kati", [["rin", "カティ、去年よりスタートが0.3秒遅いです"], ["kati", "マネージャーのこと見てたからです！"]]], ["ploy", "fah", [["fah", "プロイ先輩、アンカーはファーにやらせて！"], ["ploy", "いいよ。でも負けたら、ファーのおごりでムーカタね"]]]], "ask": {"q": "ゴールは目の前。黄金虎のチームがすぐ後ろに迫っている", "o": [{"t": "全力で走り、つんのめりながらゴールに飛び込む", "r": "半身差で勝った。トラックの真ん中で仰向けに倒れたあなたの上に、みんなが駆け寄って乗っかってきて、息ができない"}, {"t": "スピードを落として、みんな一緒にゴールする", "r": "わずかに負けた。でも、みんなで手をつないでゴールした写真は、ジムの壁に一番長く飾られる一枚になった"}]}}, {"open": "今年、チーム・マネージャーは運動会のあとに特別な綱引きを申し込んだ。相手はクルー・デーンただ一人", "close": "その夜、みんなはそれぞれ隅で腕をもみ合い、誰も疲れたとは言わなかった", "say": {"kati": "クルー・デーン一人だけですよ！…なのに、なんで負ける気がするんだろう", "mali": "みんな、思いっきり引いてくださいね～。マリは一番後ろで引きます", "rin": "クルー・デーンの体重は私たちの平均の2.1倍です。息を吐いた瞬間に全員で引くことを推奨します", "ploy": "みんな、私のリズムに合わせて。いち、に…", "fah": "クルー・デーン！ファーは負けないからね！"}, "react": {"kati": "マネージャー、引くだけですよ。わたしをくすぐるのは禁止です！", "mali": "勝ったら、クルー・デーンがみんなにカノムクロックおごりですよ～", "rin": "引く力の合計は十分です。足りないのは息を合わせることだけです", "ploy": "手を離さないで。先に離した人は一週間皿洗いね", "fah": "なんでファーの後ろに立つのよ！…まあいいけど、立ってなさい"}, "banter": [["kati", "mali", [["mali", "カティ、マリのロープ踏んでます～"], ["kati", "ごめんなさい！…なんでロープこんなに短いの"]]], ["rin", "fah", [["rin", "ファー、私が数えたら引いてください"], ["fah", "ファーもう引いてる！"]]], ["ploy", "kati", [["kati", "プロイ先輩が前にいるから、わたしは先輩に合わせて引きますね"], ["ploy", "引っぱっていいよ。力は私が受け止める"]]], ["mali", "rin", [["mali", "リン、数えるのちょっと遅くないですか～"], ["rin", "チームの平均心拍に合わせて数えています"]]]], "ask": {"q": "クルー・デーンは口の端で笑い、ぐいっと一回引いた。チーム全員が前へ滑っていく", "o": [{"t": "「せーので引け！」と叫ぶ", "r": "初めて全員の息がそろった。クルー・デーンは尻もちをつき、会場じゅうが拍手した"}, {"t": "ロープを放してクルー・デーンを助けに走る", "r": "あなたのチームは山のように崩れ落ち、クルー・デーンはこの一年で一番大きな声で笑った"}]}}]}, {"k": "loy", "wk": 27, "bg": "loy_night", "v": [{"open": "ロイクラトンの夜。みんなで大きなクラトンを一つだけ作った。誰も別々に作ろうとしなかった", "close": "大きなクラトンは見えなくなるまで遠くへ流れていった。誰も先に帰ろうとしなかった", "say": {"kati": "バナナの葉はわたしが折りました。隣のおばあちゃんが子どもの頃に教えてくれたんです", "mali": "マリ、ジャスミンの花をいっぱい挿してきました～。船着き場じゅういい香りです", "rin": "このクラトンは確実に浮きます。たらいで三回テスト済みです", "ploy": "髪をちょっと切って入れた。コラートではそうするの…幸運のために", "fah": "ファーがろうそくに火をつける！…ライターどこ！"}, "react": {"kati": "みんながケガしませんように。うちのジムがずっとこのままでいられますように", "mali": "マリは、お母さんとおばあちゃんと、ここにいるみんなが元気でいられますように～", "rin": "私の願い事は秘密です。でも叶う確率は非常に高いです", "ploy": "もう何もお願いしない。欲しかったものは全部ここにあるから", "fah": "ファーの願い事をこっそり聞いた人は、川に蹴り落とすからね！"}, "banter": [["kati", "rin", [["rin", "カティ、バナナの葉を三重にすると40%長く浮きます"], ["kati", "おばあちゃんは二重でしたけど、河口まで流れていきましたよ"]]], ["mali", "ploy", [["ploy", "マリ、花が多すぎる。クラトンが傾いてる"], ["mali", "じゃあプロイ先輩、反対側を持っててください～"]]], ["fah", "mali", [["fah", "マリ、ライター！"], ["mali", "ファーの手の中にあるじゃないですか～"]]], ["rin", "ploy", [["rin", "プロイ先輩、髪をクラトンに入れるのは厄流しの信仰に由来しています"], ["ploy", "知ってる。でも私は、昔の苦しみも一緒に流れていけばいいと思って入れてるの"]]]], "ask": {"q": "クラトンは川の真ん中へ流れていく。みんながこちらを向いて、何を願ったのか聞いてくる", "o": [{"t": "みんなが最後まで戦い抜けますように", "r": "みんな黙ってうなずき、あなたのほうへ少し詰めて座った"}, {"t": "船着き場を出る前にクラトンが沈みませんように", "r": "みんな笑いすぎて、本当にクラトンをひっくり返しそうになった"}]}}, {"open": "今年はそれぞれ一つずつクラトンを作り、船着き場で一斉に流そうと約束した", "close": "その夜、川にはクラトンが一列に並んで流れていった。家族が一緒に歩いていくみたいに", "say": {"kati": "わたしのクラトン、グローブの形です…わざとじゃないです、折ったらこうなっちゃって", "mali": "マリのはパンでできてます。お魚も食べられるんですよ～", "rin": "私のはろうそく二本です。消えたときの予備です", "ploy": "私のは地味だけど、一番まっすぐ流れてる。ほら", "fah": "ファーのが一番大きい！…なのになんで半分沈んでるの"}, "react": {"kati": "マネージャー、マネージャーのクラトン…なんでお弁当箱なんですか", "mali": "お魚がマリのクラトンをつついてます～。かわいい", "rin": "クラトンは全部同じ方向に流れています。水流のせいです…一緒にいたいからかもしれませんが", "ploy": "岸に引っかかったのがあったら、私が入ってつついてあげる", "fah": "ファーのクラトン見ないで！星を見てなさい！"}, "banter": [["kati", "fah", [["fah", "カティのクラトンがファーのを追い越した！"], ["kati", "クラトンは競争してませんよ、ファー"]]], ["mali", "rin", [["rin", "マリ、パンは十分で水を吸ってふやけます"], ["mali", "お魚が五分で食べちゃいますよ～"]]], ["ploy", "kati", [["kati", "プロイ先輩、わたしのクラトン、ちょっと押し出してください"], ["ploy", "行ったよ。遠くまで"]]], ["fah", "ploy", [["fah", "プロイ先輩、ファーのクラトン助けて！"], ["ploy", "助けなくていいよ。流れられるところまで流してあげな"]]]], "ask": {"q": "クラトンはみんな川の真ん中に集まり、あなたのものもちょうど真ん中に流れ着いた", "o": [{"t": "みんなに指さして見せる", "r": "みんな同時に黙りこみ、誰かが小さくすすり泣いた。誰なのかは、誰も聞かなかった"}, {"t": "わざと真ん中に流したんだと冗談を言う", "r": "みんなから大ブーイング。クラトンから心までずるい人だって"}]}}]}, {"k": "newyear", "wk": 33, "bg": "newyear", "v": [{"open": "年越しの夜。みんなでジムの屋根に登り、一緒にカウントダウンを待った", "close": "最後の花火が消えてからずいぶんたっても、誰も屋根から降りようとしなかった", "say": {"kati": "去年はおじいちゃんと二人きりでカウントダウンしたんです。今年は人が多すぎて屋根が抜けそうです", "mali": "マリ、新年のカノムクロックを用意してきました～。コーン入りもありますよ", "rin": "あと3分12秒です。時計は海軍水路部の時報に合わせてあります", "ploy": "寒かったら私のそばにおいで。遠慮しなくていい", "fah": "新年のあいさつ、ファーが一番乗りだからね！誰にも譲らない！"}, "react": {"kati": "来年はもっと勝ちます。マネージャーに誇りに思ってもらえるように", "mali": "新年はマリ、みんなにカードを送りますね。手作りですよ～", "rin": "来年の計画はもう立ててあります。毎月、全員の休みがそろう日が最低一日あります", "ploy": "来年がどうなってもいい。今夜みたいなままでいられたら、それでいい", "fah": "…来年も一緒にいてよね。お願いじゃないから！言っただけ！"}, "banter": [["kati", "mali", [["mali", "カティ、今年最後のカノムクロック、カティにあげますね～"], ["kati", "じゃあ来年最初の一個はマリにあげますね"]]], ["rin", "fah", [["rin", "ファー、あなたのあいさつは二秒早かったです"], ["fah", "知らない！ファーが一番！"]]], ["ploy", "mali", [["ploy", "マリ、カノムクロック甘すぎない？"], ["mali", "新年は甘くしとかなきゃ～。一年じゅう甘い人生になりますように"]]], ["kati", "rin", [["kati", "リン、来年はわたしの練習計画もお願いしますね"], ["rin", "もう作ってあります。「カティ・来年」というフォルダに入っています"]]]], "ask": {"q": "新年最初の花火が空で弾けた。みんながあなたを見る", "o": [{"t": "一年間一緒にいてくれてありがとう", "r": "誰も何も言わなかった。花火の音と、あなたの肩に置かれたいくつもの手だけがあった"}, {"t": "新年のプレゼントを買い忘れたと冗談を言う", "r": "みんなが息を合わせてあなたを押し、屋根から落ちかけた。それからそれぞれ用意していたプレゼントを差し出した"}]}}, {"open": "今年の新年は、夜明け前にみんなでお寺へ托鉢に行き、ジムに戻っておかゆを食べる約束をした", "close": "大鍋のおかゆは八時前に空っぽになった。新しい年は、満腹と笑い声で始まった", "say": {"kati": "おじいちゃんが好きだったお寺に案内しますね。托鉢すると、一年じゅう心が満たされるんです", "mali": "マリ、朝四時に起きてみんなの托鉢用のごはんを用意しました～", "rin": "眠いです…でもデータによると、元日に托鉢した人は12%幸福度が高いそうです", "ploy": "私は慣れてる。コラートでは毎年元日、父さんに朝四時に起こされたから", "fah": "ファーまだ起きてない…寝ながら歩いてるから話しかけないで"}, "react": {"kati": "今年は誰もケガしませんように…毎年これをお願いしてるんです", "mali": "このおかゆ、マリがショウガをたっぷり入れました。一日じゅうお腹ぽかぽかですよ～", "rin": "ルアンポーのお言葉、全部メモしておきました。忘れた人のために", "ploy": "こうしてみんなそろっていられるなら、もう何もお願いしなくていい", "fah": "…起きた。おかゆ二杯。ショウガ抜きで！"}, "banter": [["mali", "fah", [["fah", "マリ、ファーのお椀にショウガ入ってる！"], ["mali", "ちょっとだけですよ～。目をつぶって食べればわかりません"]]], ["kati", "ploy", [["kati", "プロイ先輩の托鉢、すごくきれいです"], ["ploy", "父さんに、托鉢はパンチを打つみたいに心をこめろって教わった"]]], ["rin", "kati", [["rin", "カティ、托鉢が予算を30バーツ超えています"], ["kati", "功徳に予算オーバーなんてないですよ、リン"]]], ["ploy", "fah", [["ploy", "ファー、起きて。お坊さんがもう三人通り過ぎました"], ["fah", "ファー、全員にちゃんと手を合わせたもん！…心の中で！"]]]], "ask": {"q": "ルアンポーは祝福を終えると、にこにこしながら、この子たちはあなたの何なのかと尋ねた", "o": [{"t": "「家族です」と答える", "r": "ルアンポーはゆっくりうなずき、いつもより二節長く祝福してくれた"}, {"t": "「全員うちの選手です」と答える", "r": "ルアンポーは笑い、みんなに一回ずつつねられた。ソンクランまで痛かった"}]}}]}, {"k": "songkran", "wk": 48, "bg": "songkran", "v": [{"open": "今年のソンクランは、みんなでマネージャー一人に集中砲火で水をかける約束をした", "close": "ジムじゅうが水浸し。クルー・デーンは床掃除に三日かかるとぼやきつつ、写真はこっそり一人で取っておいた", "say": {"kati": "先に謝っておきますね、マネージャー！…ファー、早く水を足して！", "mali": "マリ、桶に氷も入れてきました～。絶対さっぱりしますよ", "rin": "かける角度は計算済みです。マネージャーは逃げられません", "ploy": "先に水をかけて敬意を表してから、かけるね…しきたりどおり", "fah": "市場で一番大きい水鉄砲！ファー、今日のためだけに買ったんだから！"}, "react": {"kati": "マネージャー、全身びしょびしょです。ごめんなさい…でもすごく楽しいです", "mali": "マリ、パウダーも持ってきて塗りました。マネージャーの顔、真っ白でおばけみたい～", "rin": "攻撃成功率100%です。このデータは来年に活用します", "ploy": "濡れたらまず頭を拭いて。風邪ひくよ…ところで来年は私が先にかけるからね", "fah": "一番濡れてないのは誰！…いないよね！よし！"}, "banter": [["kati", "fah", [["kati", "ファー！かける相手が違います、それわたしです！"], ["fah", "マネージャーの前に立ってるからでしょ！"]]], ["rin", "mali", [["mali", "リン、スマホ気をつけてくださいね～"], ["rin", "防水袋を三重にしてあります…一番外側が漏れました"]]], ["ploy", "kati", [["ploy", "カティ、頭下げて。水をかけて祝福してあげる"], ["kati", "ありがとうございます、プロイ先輩…なんでこんなに水が冷たいんですか"]]], ["fah", "rin", [["rin", "ファー、あなたの水鉄砲は安全基準を超える水圧です"], ["fah", "強ければ強いほどいいの！"]]]], "ask": {"q": "あなたはサンドバッグの陰に追いつめられた。みんなが水の桶を手に取り囲んでいる", "o": [{"t": "潔く降参する", "r": "みんなが一斉に水をかけ、それからびしょ濡れのまま、あなたを抱きしめた"}, {"t": "ホースをつかんで反撃する", "r": "水かけ合戦は全員であなたを狙う総攻撃に変わり、クルー・デーンがジムの元栓を閉めるはめになった"}]}}, {"open": "今年のソンクランは、水遊びの前に、みんなでジムの前でクルー・デーンに水をかけて敬意を表した", "close": "今年は誰も実家に帰れなかった。でもみんな、ここも家なんだと言った", "say": {"kati": "クルー・デーンの手にかける香水を用意しました。おじいちゃんにしてあげていたみたいに", "mali": "マリ、花輪も持ってきました～。一晩かけて自分で編んだんですよ", "rin": "順番を決めておきました。水をかける順番は年齢順です", "ploy": "クルー・デーンへのあいさつが済んだら、マネージャーにも水をかけていい？", "fah": "クルー・デーンも笑ってる！ファー見たからね！"}, "react": {"kati": "クルー・デーンが、今年はもっといい試合ができるって祝福してくれました…覚えておきます", "mali": "クルー・デーン、泣いてます？～…違うんですか、香水が目に入って赤いだけ？", "rin": "クルー・デーンは十分間に4回笑いました。今年の最高記録です", "ploy": "こうやって師匠に水をかけていると、家に帰ったみたいな気持ちになる", "fah": "水かけ終わり！さあ、ぶっかけタイムよ！"}, "banter": [["kati", "mali", [["mali", "カティ、その香水いい匂い。わたしもつけていいですか～"], ["kati", "どうぞ、たくさん残ってますから"]]], ["rin", "ploy", [["rin", "プロイ先輩、先輩の順番は私の次です"], ["ploy", "私のほうが年上だよ、リン"], ["rin", "…順番を修正します"]]], ["fah", "kati", [["fah", "カティ、泣いてるの！"], ["kati", "香水が目に入ったんです！"]]], ["mali", "fah", [["fah", "マリ、ファーの花輪はないの！"], ["mali", "ありますよ～。一番きれいなのを、最初からファーのために取っておいたんです"]]]], "ask": {"q": "クルー・デーンは祝福を終えると、あなたとみんなを見回し、水の入った鉢をあなたに差し出した", "o": [{"t": "敬意をこめてクルー・デーンの手に水をかける", "r": "クルー・デーンはあなたの肩を軽く叩いた。「こいつらをしっかり頼むぞ」みんな聞こえないふりをしたが、全員顔が赤い"}, {"t": "鉢の水を全部クルー・デーンにぶっかける", "r": "三秒の沈黙。そしてクルー・デーンがホースを手に取った。ジム史上最大の水かけ合戦の始まりだ"}]}}]}];
function hmSteps(G,S,rot){const P=hmList(G).filter(k=>!isAway(G,k));const out=[{n:"nar",t:S.open}];
  for(const k of P)out.push({n:k,f:"happy",l:"casual",t:vx(G,k,S.say)});
  const B=(S.banter||[]).filter(b=>P.includes(b[0])&&P.includes(b[1]));const o=B.length?(rot??(G.season||1))%B.length:0;
  for(const b of B.slice(o).concat(B.slice(0,o)).slice(0,2))b[2].forEach(([n,t],i)=>out.push({n,f:i%2?"happy":"pout",l:"casual",t,with:n===b[0]?b[1]:b[0]}));
  if(S.react)for(const k of P)out.push({n:k,f:"flustered",l:"casual",t:vx(G,k,S.react)});
  if(S.ask)out.push({n:"nar",t:S.ask.q,choice:S.ask.o.map(x=>({t:x.t,then:[{n:"nar",t:x.r}]}))});
  out.push({n:"nar",t:S.close});
  if(S.react)out.push({fx:G2=>hmList(G2).forEach(k=>add(G2,k,"bond",2))},{n:"nar",t:"全員との親密度 +2"});
  return out;}
EVENTS.push(
 {id:"lv_val",annual:true,look:"casual",bg:"camp",pri:95,when:G=>G.week>=38&&G.week<=39&&(hmList(G).length?1:0)+hmOut(G).length>=2,steps:[{inject:G=>valSteps(G)}]},
 {id:"lv_valh",annual:true,look:"casual",bg:"camp",pri:95,when:G=>G.week>=38&&G.week<=39&&hmList(G).length>=2&&!hmOut(G).length,steps:[{inject:G=>[
   {n:"nar",t:"今年のバレンタイン、みんなが一緒にあなたのところへ来た。誰も誰かに怒っていない"},...hmList(G).map(k=>({n:k,f:"happy",l:"casual",t:vx(G,k,HAREM_VAL)})),
   {fx:G2=>hmList(G2).forEach(k=>add(G2,k,"bond",3))},{n:"nar",t:"全員との親密度 +3"}]}]},
 {id:"lv_back",look:"casual",bg:"camp",pri:80,when:G=>LOVE_IDS.some(k=>backDue(G,k)),steps:[{inject:G=>{const id=LOVE_IDS.find(k=>backDue(G,k));if(!id)return [];const f=G.F[id];f.awayBack=true;
   return [...((f.awayWhy==="break"?BREAK_BACK:RUN_BACK)[id]||[]).map(x=>({l:"casual",...x})),{fx:G2=>{delete G2.seen.lv_back;}}];}}]},
 ...HAREM_SCENES.map((S,i)=>({id:"lv_hm"+(i+1),look:"casual",bg:S.bg,when:G=>!!G.harem&&G.haremAbs!=null&&absWeek(G)-G.haremAbs>=S.wk&&hmList(G).length>=2&&!hmList(G).some(k=>isAway(G,k)),
   steps:[{inject:G=>hmSteps(G,S)}]})),
 ...HAREM_YEAR.map(Y=>({id:"lv_hy_"+Y.k,annual:true,look:"casual",bg:Y.bg,pri:30,when:G=>!!G.harem&&G.haremAbs!=null&&absWeek(G)-G.haremAbs>=3&&G.week>=Y.wk&&G.week<=Y.wk+2&&hmList(G).length>=2&&!hmList(G).some(k=>isAway(G,k)),
   steps:[{inject:G=>{const y=G.haremAbs!=null?Math.floor((absWeek(G)-G.haremAbs)/52):0;return [...(y>0?[{n:"nar",t:MEM_LINE.team.replace("{n}",y)}]:[]),...hmSteps(G,Y.v[(G.season||1)%Y.v.length])];}}]})));
// --- v1.89.11: every pair has its own quarrel — in the Valentine ring and in the spats while you see more than one ---
const pairKey=(a,b)=>[a,b].sort((x,y)=>LOVE_IDS.indexOf(x)-LOVE_IDS.indexOf(y)).join("_");
const PAIR={
 kati_mali:{ring:{kati:"マリ、カオニャオマムアンは譲ってあげられても、これは譲らないからね！",mali:"カティ先輩に譲ってもらわなくていいです！マリが自力で勝ちますから！"},
  spat:[["mali","pout","カティ先輩、もう三日連続でごはんのときマネージャーの隣に座ってますよね。今日はマリの番です！"],["kati","angry","だってわたしが先だもん！このジムにはあなたより先にいたんだから！"],["mali","angry","先に来たからって、一生予約できるわけじゃないですよ！"]]},
 kati_rin:{ring:{kati:"リン先輩は何でも計算できても、マネージャーの心は計算できませんよ！",rin:"計算できます。結果は、あなたが不利です"},
  spat:[["rin","pout","カティ、昨日マネージャーはあなたと40分、私とは20分話しました。記録してあります"],["kati","angry","なんで記録するのよ！誰に言いつけるつもり！"],["rin","pout","言いつけません。データが不均衡なだけです。そして私は不均衡なデータが嫌いです"]]},
 kati_ploy:{ring:{kati:"プロイ先輩にはずっと教わってきました。今日は卒業したところを見せます！",ploy:"十年早いよ、カティ"},
  spat:[["ploy","happy","カティ、土曜日はマネージャーを借りて郡のスタジアムに試合を見に行くね"],["kati","angry","貸し出し品じゃないですよ、プロイ先輩！それに土曜日はわたしと約束があるんです！"],["ploy","flustered","じゃあ三人で行こう…冗談。私一人で行ってもいいよ"]]},
 kati_fah:{ring:{kati:"ファー！このリングは遊び場じゃないですよ！",fah:"遊びに来たんじゃない！やり返しに来たの！"},
  spat:[["fah","pout","カティ！昨日おばあちゃんのソーセージをマネージャーにあげたのは誰！"],["kati","pout","わたしがあげたのはおじいちゃんの店のカノムピアです。あなたのソーセージには触ってません！"],["fah","angry","…ってことは、あんたもあいつに何かあげたってことね！許さない！"]]},
 mali_rin:{ring:{mali:"リン先輩！リン先輩のデート表にマリの名前がないじゃないですか！",rin:"あの表は、あなたがライバルだと判明する前に作ったものですから"},
  spat:[["mali","pout","リン、自分だけ毎週日曜になるように表をこっそりいじったでしょ！"],["rin","flustered","…日曜は全員が最も空いている日です。データに基づく判断です"],["mali","angry","何のデータよ！リンが自分で行きたいってデータでしょ！"]]},
 mali_ploy:{ring:{mali:"プロイ先輩は何でもできるけど、これだけはマリ譲りません！",ploy:"譲らなくていいよ。私も頼んでないし"},
  spat:[["mali","sad","プロイ先輩のほうがきれいで強いのに、マネージャーまで持っていくんですか…"],["ploy","sad","…マリ、この件であなたに勝ちたいわけじゃないんだよ"],["mali","pout","でも負ける気もないんでしょ！"]]},
 mali_fah:{ring:{mali:"ファー先輩！あの夜のカラオケ、マネージャーはマリとデュエットしたんですよ！",fah:"だから何！あいつはファーのバイクの後ろに三回も乗ったんだから！"},
  spat:[["fah","angry","マリ！マネージャーにハートのスタンプ一日十個とか、バカじゃないの！"],["mali","happy","ファーだって猫のスタンプ一日二十個送ってるじゃないですか～"],["fah","flustered","そ、それは猫だもん！一緒じゃない！"]]},
 rin_ploy:{ring:{rin:"先輩の試合を三年間分析してきました。今日やっと使えます",ploy:"リングサイドの三年と、リングの上の三分は違うよ"},
  spat:[["rin","pout","プロイ、統計によると、マネージャーがあなたのチャットを読んで笑う頻度は私の1.4倍です"],["ploy","happy","あの人がチャット読んでるとこまで数えてるの？ちょっと怖いよ"],["rin","angry","…数えてはいません。観察しただけです。それと、話題を変えさせてください"]]},
 rin_fah:{ring:{rin:"あなたは無計画に殴ります。最初の一歩で全部読めました",fah:"計画なんかいらない！気持ちが向いたほうに、ファーの拳も飛んでくの！"},
  spat:[["fah","angry","リン！ファイルに「ファー：高リスク」って書いてあるの、どういう意味！"],["rin","happy","あなたが高リスクだという意味です。リングの上でも、マネージャーの心の中でも"],["fah","flustered","…は、はぁ！？後半のはほめてるの、けなしてるの！"]]},
 ploy_fah:{ring:{ploy:"何年もスパーしてきたけど、ファーはまだ一回も私に勝ってないよね",fah:"今日こそ！ファーは先輩に勝つ。リングでも、この件でも！"},
  spat:[["fah","pout","プロイ先輩！昨日マネージャーと川べりに座ってたでしょ！あそこはファーの場所なの！"],["ploy","happy","ピン川の川べりなんて何キロもあるよ。全部ファーの予約なの？"],["fah","angry","そう！全部！誰も座っちゃだめ！"]]}};
const pairOf=(a,b)=>PAIR[pairKey(a,b)];
const PAIR_TALK={"kati_mali":[{"open":"マネージャーの隣の席をめぐってケンカしたあと、カティとマリはクルー・デーンに二人でリング掃除を命じられた。そこへちょうどあなたが通りかかった","lines":[{"n":"kati","f":"pout","l":"casual","t":"マリ、そこもう三回拭いてるよ。こっちはまだ拭いてないのに"},{"n":"mali","f":"pout","l":"casual","t":"だってカティ先輩がそこに立ちふさがってるんじゃないですか！どうやって拭くんですか"},{"n":"kati","f":"angry","l":"casual","t":"マネージャー、マリに言ってあげてください。床は内側から外側に向かって拭くんだって"}],"q":"二人が同時にあなたを見て、何と言うか待っている","good":{"t":"モップを持ってきて、三人で一緒に拭く","then":[{"n":"nar","t":"リングは十分でぴかぴかになった。あなたが背を向けたすきに、マリはカティにこっそり笑いかけた"},{"n":"mali","f":"happy","l":"casual","t":"カティ先輩、本当にマリより拭くの速いですね"}]},"bad":{"t":"先に拭き終わったほうがあなたの隣に座れると言う","then":[{"n":"nar","t":"二人が競って拭くので水しぶきであなたは全身びしょ濡れ。しかもどっちが先に終わったかで、まだ言い争っている"}]},"close":"クルー・デーンが見に来て、もう一回拭けと命じた。リングに足跡が三組ついていたからだ"},{"open":"夜更け。試合に勝ったあと、マリはトイレの裏で声を殺して泣いていた。あなたより先にカティが彼女を見つけた","lines":[{"n":"kati","f":"surprised","l":"casual","t":"マリ…勝ったのに、なんで泣いてるの"},{"n":"mali","f":"sad","l":"casual","t":"お父さんは一度もマリが勝つところを見られなかったんです。勝つたびに、マリはまだ客席にお父さんを探しちゃうんです"},{"n":"kati","f":"sad","l":"casual","t":"…わたしもリングに上がるたび、おじいちゃんを探しちゃう。もういないってわかってるのに。こんなの、わたしだけだと思ってた"}],"q":"あなたは通路に立っている。二人はまだあなたに気づいていない","good":{"t":"そっと引き返し、二人に話をさせてあげる","then":[{"n":"nar","t":"その夜、カティとマリは夜中の二時まで話しこんだ。お父さんのこと、おじいちゃんのこと、あなたには話したことのないことを"}]},"bad":{"t":"すぐに近づいてマリを慰める","then":[{"n":"mali","f":"flustered","l":"casual","t":"マネージャー…！泣いてません！煙が目に入っただけです！"},{"n":"nar","t":"カティは立ち上がり、黙って部屋へ戻っていった"}]}},{"open":"日曜の朝。カティとマリはいつもの食卓であなたを待っていた。真ん中にはカオニャオマムアンが一皿と、スプーンが三本","lines":[{"n":"kati","f":"flustered","l":"casual","t":"マリと話し合いました。マネージャーの隣の席のこと"},{"n":"mali","f":"happy","l":"casual","t":"左右に一人ずつ座ることにしました～。左がカティ先輩、右がマリ。もう取り合いはなしです"},{"n":"kati","f":"pout","l":"casual","t":"でも条件があります。陰でどっちか一人とだけこっそり座るのは禁止。いつも三人一緒です"}],"q":"二人はそれぞれスプーンを一本ずつ差し出して、待っている","good":{"t":"両方のスプーンを受け取り、真ん中に座る","then":[{"n":"mali","f":"happy","l":"casual","t":"決まりですね。このチームは解散禁止です！"},{"n":"kati","f":"happy","l":"casual","t":"おじいちゃん、わたし、妹がもう一人できました"}]},"bad":{"t":"本当にいいのか、もう焼きもちは焼かないのかと聞く","then":[{"n":"kati","f":"pout","l":"casual","t":"そんなふうに聞かれると、急に自信がなくなってきました"},{"n":"mali","f":"sad","l":"casual","t":"マリたち、また今度話し合ったほうがいいかもです"}]},"bold":{"t":"二人のスプーンから同時に、カオニャオマムアンの最初の一口を食べる","win":[{"n":"mali","f":"happy","l":"casual","t":"どうやったんですか！そんなに口大きいんですか！"},{"n":"kati","f":"happy","l":"casual","t":"おじいちゃん、この人です。わたしの選択は間違ってなかった"}],"lose":[{"n":"nar","t":"両方のスプーンからもち米がこぼれ、マンゴーがあなたのシャツに筋をつけた"},{"n":"kati","f":"pout","l":"casual","t":"マネージャーがちゃんとごはん食べられるようになったら、また話し合いましょうね"}]}}],"kati_rin":[{"open":"時間グラフの件から二日後。カティはクレヨンで描いた紙を持って分析室に入ってきた。紙の上には「リンがマネージャーと仕事の話をしている時間（でも実は仕事の話じゃない）」と書いてある","lines":[{"n":"kati","f":"pout","l":"casual","t":"わたしだってグラフくらい作れるんだから！この棒が一番高いの。昨日リンは「ジャブの統計」の話を40分もしてた"},{"n":"rin","f":"pout","l":"casual","t":"このグラフには縦軸がありません。単位もありません。それに三本目の棒がハートの形です"},{"n":"kati","f":"angry","l":"casual","t":"だって本当にハートなんだもん！"}],"q":"二人はそれぞれのグラフをあなたに差し出し、どちらが正しいか判定を待っている","good":{"t":"どっちのグラフも、三人一緒にいる時間を忘れていると言う","then":[{"n":"rin","f":"surprised","l":"casual","t":"…欠落した変数。その時間はまったく数えていませんでした"},{"n":"kati","f":"happy","l":"casual","t":"その時間が一番多いじゃないですか！その棒は紙を突き抜けるくらい高くなきゃ！"}]},"bad":{"t":"リンのグラフのほうが正確だと指さす","then":[{"n":"kati","f":"pout","l":"casual","t":"…はい。わたしのグラフなんて幼稚園児が描いたものです"},{"n":"nar","t":"カティは紙を丸めて出ていった。リンは何も言わずにその背中を見送った"}]},"bold":{"t":"二枚とも破り、これからはもう何も数えなくていいと言う","win":[{"n":"rin","f":"surprised","l":"casual","t":"…あなたは今、私の三か月分のデータを破りました"},{"n":"kati","f":"happy","l":"casual","t":"あはははは！今のリンの顔！"},{"n":"rin","f":"happy","l":"casual","t":"…不思議です。全然腹が立ちません。むしろ軽くなりました"}],"lose":[{"n":"rin","f":"angry","l":"casual","t":"それは私の三か月分のデータです。バックアップはありません"},{"n":"kati","f":"pout","l":"casual","t":"…わたしのだって二晩かけて描いたのに"}]}},{"open":"リンは試合映像のファイルを持ってきて、ジムでカティの前に置いた。ファイル名は「カティ・弱点」","lines":[{"n":"kati","f":"angry","l":"casual","t":"わたしをさらし者にする気ですか！"},{"n":"rin","f":"sad","l":"casual","t":"違います。このファイルはケンカしていたころに作りました。あなたに勝つためのつもりでした"},{"n":"rin","f":"flustered","l":"casual","t":"でも見ているうちに、全部の弱点の直し方が見つかりました…使ってください。もっといい試合ができます"}],"q":"カティは手の中のファイルを長いこと見つめ、それから顔を上げてあなたを見た","good":{"t":"リンはリンなりのやり方で仲直りしようとしているんだとカティに伝える","then":[{"n":"kati","f":"happy","l":"casual","t":"リンのやり方って、世界で一番変わってますね。ありがとう、リン"},{"n":"rin","f":"flustered","l":"casual","t":"お礼はいりません。勝ってくれればそれで十分です"}]},"bad":{"t":"このファイルはまず自分が見るべきだと言う","then":[{"n":"rin","f":"pout","l":"casual","t":"…これはカティのために作ったものです。マネージャーのためではありません"},{"n":"nar","t":"カティはファイルを受け取ったが、それ以上リンに何も言わなかった"}]}},{"open":"リンが予定表を印刷した紙をあなたに渡した。上には「三人の予定表・第7版」と書いてある。カティは隣で腕を組んで立っている","lines":[{"n":"rin","f":"happy","l":"casual","t":"カティと一緒に作りました。月曜から水曜は三人で練習、木曜はカティの日、金曜は私の日です"},{"n":"kati","f":"pout","l":"casual","t":"土日は空けておいてもらいました。予定なしです…リンはこの件で二時間わたしと言い合いました"},{"n":"rin","f":"flustered","l":"casual","t":"そして私が折れました。予定表に空白を作ることを認めたのは初めてです"}],"q":"二人は、あなたが予定表の最後にサインするのを待っている","good":{"t":"サインして、「空いている日は三人で出かける」と書き足す","then":[{"n":"kati","f":"happy","l":"casual","t":"そう書いておけば、リンも本当に納得してくれますね"},{"n":"rin","f":"happy","l":"casual","t":"納得しました。この予定表は、私がこれまで作った中で最も完璧です"}]},"bad":{"t":"木曜と金曜はあなたの気分で入れ替えられるように修正を頼む","then":[{"n":"rin","f":"pout","l":"casual","t":"…それでは予定表の意味がまったくなくなります"},{"n":"kati","f":"pout","l":"casual","t":"リン、これはいったん保留にしよう"}]}}],"kati_ploy":[{"open":"ケンカのあと、プロイはカティに三ラウンドのスパーを申し込んだ。グローブなし、本気では殴らない、技の稽古だけ","lines":[{"n":"ploy","f":"happy","l":"casual","t":"1ラウンド目終了。カティはまだ十五歳のころと同じで、左のガードが空いてるね"},{"n":"kati","f":"angry","l":"casual","t":"プロイ先輩、わたしが十五歳のころのこと覚えてるんですか！"},{"n":"ploy","f":"happy","l":"casual","t":"覚えてるよ。ウッタラディットのお寺の祭り。私に負けて泣かなかった、ただ一人の女の子"}],"q":"二人はラウンドの途中で手を止め、タイムを計っているあなたのほうを振り向いた","good":{"t":"自分のことは気にせず、あと二ラウンド続けるように言う","then":[{"n":"nar","t":"残りの二ラウンド、二人は何も話さなかった。でもずっと笑い合っていた"},{"n":"kati","f":"happy","l":"casual","t":"プロイ先輩、昔と変わらず強いです"}]},"bad":{"t":"このラウンドはカティの勝ちだと言う","then":[{"n":"ploy","f":"pout","l":"casual","t":"…ずいぶんわかりやすくえこひいきするね"},{"n":"nar","t":"プロイはバンテージを外し、ラウンドが終わる前にジムを出ていった"}]}},{"open":"夕暮れ、プロイはリングの上で黄ばんだ古い手紙を読んでいた。そこへカティがやってきた","lines":[{"n":"kati","f":"surprised","l":"casual","t":"それ、おじいちゃんの字じゃないですか！"},{"n":"ploy","f":"sad","l":"casual","t":"チャイじいさんは私をこのジムに誘ってくれた。でも黄金虎は奨学金をくれた。うちはお金が必要だったの…私はずっとあなたがうらやましかった。おじいさんに育ててもらえて"},{"n":"kati","f":"sad","l":"casual","t":"…プロイ先輩は、誰のこともうらやましがらない人だと思ってました"}],"q":"二人は黙りこみ、リングの縁に立つあなたのほうを振り向いた","good":{"t":"リングに上がって二人の隣に座り、一緒に手紙を読む","then":[{"n":"kati","f":"happy","l":"casual","t":"おじいちゃんは、一人で戦わなくていいって書いてます…もうプロイ先輩も、一人じゃないですよ"},{"n":"ploy","f":"flustered","l":"casual","t":"…カティ、おじいさんと同じこと言うね"}]},"bad":{"t":"あのとき来ていればよかったのにとプロイに言う","then":[{"n":"ploy","f":"sad","l":"casual","t":"…わかってる。言わなくていい"},{"n":"nar","t":"プロイは手紙をたたんでしまい、リングを降りていった"}]},"bold":{"t":"おじいさんはきっと十一年前より今日来てほしかったんだ、今日はカティがいるから、とプロイに言う","win":[{"n":"ploy","f":"sad","l":"casual","t":"…そんなふうに考えたこと、一度もなかった"},{"n":"kati","f":"happy","l":"casual","t":"おじいちゃんは、準備ができたときに人が出会うのが好きだったんです。よくわたしにそう言ってました"}],"lose":[{"n":"ploy","f":"sad","l":"casual","t":"…おじいさんの代わりにしゃべらないで。あなたはあのころのあの人を知らないでしょ"},{"n":"nar","t":"カティは黙りこみ、プロイは手紙をたたんでしまった"}]}},{"open":"夜明け前、小さなワイクルーの日。おじいちゃんの祭壇の前で、カティとプロイが並んでひざまずいている。花輪が二つ","lines":[{"n":"kati","f":"flustered","l":"casual","t":"プロイ先輩に、一緒におじいちゃんを拝んでほしいってお願いしたんです。おじいちゃんはずっと前から、先輩にここにいてほしかったから"},{"n":"ploy","f":"happy","l":"casual","t":"おじいさんに、来たよって伝えた。おじいさんが育てた子から何も奪わないって…ただ、マネージャーのもう片側に立たせてほしい。カティがいいなら"},{"n":"kati","f":"happy","l":"casual","t":"わたしが左、プロイ先輩が右です。おじいちゃんにも二人がよく見えるように"}],"q":"二人はおじいちゃんの写真の前で、あなたの答えを待っている","good":{"t":"おじいちゃんを拝み、二人をしっかり大切にすると誓う","then":[{"n":"ploy","f":"happy","l":"casual","t":"おじいさんが聞いてたよ…約束、破っちゃだめだからね"},{"n":"kati","f":"happy","l":"casual","t":"おじいちゃん、きっと笑ってます。おじいちゃんのジムに、また一人仲間が増えたんだもん"}]},"bad":{"t":"少し考えさせてほしいと言う","then":[{"n":"kati","f":"sad","l":"casual","t":"…おじいちゃんの目の前でですよ"},{"n":"ploy","f":"sad","l":"casual","t":"いいよ、待てる。十一年待ったんだから"}]}}],"kati_fah":[{"open":"お寺の祭りの朝。カティがおじいちゃんの古い自転車であなたをジムの前まで迎えに来た。ちょうどそこへ、ファーがおばあちゃんのバイクで横付けした","lines":[{"n":"fah","f":"happy","l":"casual","t":"ファーのバイクに乗って！十分早く着くから、有名店のソーセージが売り切れる前に食べられる！"},{"n":"kati","f":"angry","l":"casual","t":"おじいちゃんの自転車のほうが安全です！それにお寺の祭りは早く着いた者勝ちじゃないんですよ、ファー！"},{"n":"fah","f":"angry","l":"casual","t":"昨日のソーセージの件、まだ終わってないからね、カティ！今日はファーが何か一つ勝つんだから！"}],"q":"二人は同時に自分の座席をぽんと叩いた","good":{"t":"カティをファーのバイクに乗せ、あなたは自転車でついていく","then":[{"n":"nar","t":"道中ずっと、カティはファーの腰にしがみついてカーブのたびに悲鳴を上げ、ファーは笑いすぎて道端に停まるはめになった"},{"n":"kati","f":"flustered","l":"casual","t":"…ファー、運転うまいんですね。でも悲鳴上げたことは、おじいちゃんには内緒です"}]},"bad":{"t":"速いからバイクを選ぶ","then":[{"n":"fah","f":"happy","l":"casual","t":"はっ！勝った！"},{"n":"nar","t":"カティは一人で自転車をこいで祭りへ行き、一晩じゅうあなたと同じ屋台を回ろうとしなかった"}]},"bold":{"t":"自転車とバイクで競走させる。先に祭りに着いたほうが先に食べ物を選べる。あなたは審判を買って出る","win":[{"n":"nar","t":"ファーは三叉路で赤信号につかまり、カティはおじいちゃんと走った田んぼの近道を抜けた。ゴールの差はわずか一台分"},{"n":"fah","f":"happy","l":"casual","t":"田んぼの近道！？ずるい！…でもかっこいい"},{"n":"kati","f":"happy","l":"casual","t":"おじいちゃんの道です。今度ファーにも教えてあげますね"}],"lose":[{"n":"nar","t":"ファーの圧勝。カティが着いたのはちょうどソーセージが売り切れたときで、二人ともちっともうれしそうじゃなかった"},{"n":"fah","f":"sad","l":"casual","t":"勝ったのに全然楽しくないなぁ"}]}},{"open":"土砂降りで、一晩じゅう雷が鳴っていた。ファーの部屋の前を通りかかったカティは、すすり泣く声を聞いた","lines":[{"n":"kati","f":"sad","l":"casual","t":"ファー…雷、怖いの？"},{"n":"fah","f":"angry","l":"casual","t":"怖くない！…怖いよ。子どもの頃、お母さんがこんな嵐の夜に出ていったの。お父さんが一晩じゅうファーを抱きしめてくれた"},{"n":"kati","f":"sad","l":"casual","t":"…じいちゃんがわたしを引き取ってくれたの、八歳のときです。わたしにはじいちゃん、ファーにはおばあちゃん。おんなじ育ち方ですね"}],"q":"あなたは懐中電灯を持ってドアの前に立っている。二人がこちらに気づいた","good":{"t":"床に座り、嵐が過ぎるまで二人のおじいちゃんとおばあちゃんの話を聞く","then":[{"n":"fah","f":"flustered","l":"casual","t":"…あんた、ただ座ってるだけでいいから。でも行かないでよ"},{"n":"kati","f":"happy","l":"casual","t":"ファー、わたしのおじいちゃんとファーのおばあちゃん、会えたらきっと話が合うね"}]},"bad":{"t":"怖がらなくていい、雷は何もしないよと言う","then":[{"n":"fah","f":"angry","l":"casual","t":"知ってる！教えてくれなくていい！"},{"n":"nar","t":"ファーは毛布を頭からかぶり、一晩じゅう誰とも口をきかなかった"}]}},{"open":"仏日の朝。ファーはカティとあなたを郊外のおばあちゃんの家へごはんに連れていった。カティはカノムピア、ファーはバナナの葉で包んだソーセージを持っている","lines":[{"n":"fah","f":"flustered","l":"casual","t":"おばあちゃん、この子はカティ。ファーのライバル…でも今日は勝負しに来たんじゃないの。一緒におばあちゃんとごはん食べに来たの"},{"n":"kati","f":"happy","l":"casual","t":"はじめまして、おばあちゃん。カティです。ファーのことはわたしが面倒見ますね。ファーがすごく頑固でも"},{"n":"fah","f":"flustered","l":"casual","t":"…ファー頑固じゃない！それと…おばあちゃん、ファーはカティに勝ったわけじゃないけど、負けてもないの。二人でこの人の隣に立つの。おばあちゃんが証人だからね"}],"q":"おばあちゃんはにっこりしてあなたを見た。二人もつられてこちらを向き、最後にあなたがおばあちゃんに手を合わせるのを待っている","good":{"t":"おばあちゃんに手を合わせ、おばあちゃんの前で二人を大切にすると誓う","then":[{"n":"npc","who":"ファーのおばあちゃん","t":"ちゃんと覚えたよ。約束を破ったら、すりこぎでぶつからね"},{"n":"fah","f":"flustered","l":"casual","t":"…おばあちゃんの前で言ったんだから、約束破っちゃだめだよ。おばあちゃん、ファーより怖いんだから"},{"n":"kati","f":"happy","l":"casual","t":"わたしたち、二人ともおじいちゃん・おばあちゃん子として育ったんだね、ファー"}]},"bad":{"t":"ライバル同士が一緒におばあちゃんに会いに来るなんてね、とからかう","then":[{"n":"fah","f":"angry","l":"casual","t":"おばあちゃんの前でからかうな！…もう口きかない！"},{"n":"kati","f":"pout","l":"casual","t":"今日のマネージャーは、言う場所とタイミングを間違えたと思います"}]}}],"mali_rin":[{"open":"月曜の朝。リンが自分のオンラインカレンダーを開くと、一年じゅうの日曜日、五十二マスすべてにピンクの「マリ」スタンプが貼られていた","lines":[{"n":"rin","f":"surprised","l":"casual","t":"どうやって私のファイルに入ったんですか"},{"n":"mali","f":"happy","l":"casual","t":"パスワードはマネージャーの誕生日じゃないですか～。簡単に当たりますよ"},{"n":"rin","f":"flustered","l":"casual","t":"…それは個人的なことです！パスワードも、その…それを選んだ理由も"}],"q":"二人はあなたを見た。一人は満面の笑み、もう一人は耳まで真っ赤だ","good":{"t":"三人で同じカレンダーを使い、一人一色にしようと提案する","then":[{"n":"rin","f":"flustered","l":"casual","t":"…ファイル一つ、三色、編集権限は平等。それでいいです"},{"n":"mali","f":"happy","l":"casual","t":"やった、マリはピンクがいいです！それと新しいパスワードはマリの誕生日で！"}]},"bad":{"t":"リンにパスワードを変えるよう言う","then":[{"n":"mali","f":"pout","l":"casual","t":"…マリ、カレンダーに名前を入れてほしかっただけなのに"},{"n":"nar","t":"リンは五十二個のスタンプを一つずつ、ゆっくり消していった。マリのほうは一度も見なかった"}]}},{"open":"マリは台所で電卓を叩いていた。険しい顔で、横にはおばあちゃんの治療費の領収書が山になっている。そこへリンが通りかかった","lines":[{"n":"rin","f":"surprised","l":"casual","t":"マリ、足し算が三行間違っています"},{"n":"mali","f":"sad","l":"casual","t":"…マリ、計算苦手なんです。でも毎月家に仕送りしなきゃいけなくて。足りないって誰にも知られたくないんです"},{"n":"rin","f":"flustered","l":"casual","t":"見せてもらえますか…私は人付き合いは苦手ですが、数字は得意です"}],"q":"二人はまだ、あなたが台所の入口に立っていることに気づいていない","good":{"t":"そっと引き返し、リンにマリを手伝わせる","then":[{"n":"nar","t":"その夜、リンはマリの家のための家計表を作った。全部パステルカラーで。マリはリンに抱きついて、メガネがずれた"}]},"bad":{"t":"中に入って、自分がお金を出すと言う","then":[{"n":"mali","f":"flustered","l":"casual","t":"…いりません！マリ、マネージャーの負担になりたくないんです！"},{"n":"nar","t":"マリは急いで領収書を箱にしまった。リンはあなたを見て、小さく首を横に振った"}]}},{"open":"リンとマリがあなたを分析室に招いた。画面には「私たちの日曜日」という表があり、どのマスにも三人の名前が入っている","lines":[{"n":"mali","f":"happy","l":"casual","t":"リンがマリに表の作り方を教えてくれました。ピンクのマスはマリが自分で塗ったんです"},{"n":"rin","f":"happy","l":"casual","t":"マリが私に、何でも計算しなくていいと教えてくれました。ただ一緒にごはんを食べるだけの日があってもいいと"},{"n":"rin","f":"flustered","l":"casual","t":"最後のマスはまだ空いています。あなたのマスです…私たち二人の、どのマスにもあなたがいていいなら"}],"q":"二人は答えを待っている。マリはリンの腕にしがみついている","good":{"t":"最後の空きマスを自分でピンクに塗る","then":[{"n":"mali","f":"happy","l":"casual","t":"やった～、表が埋まりました！消しちゃだめですよ！"},{"n":"rin","f":"happy","l":"casual","t":"保存しました…バックアップも三か所に"}]},"bad":{"t":"分け方が公平か、まず計算式を見せてほしいと言う","then":[{"n":"rin","f":"pout","l":"casual","t":"…これは計算式の問題ではありません"},{"n":"mali","f":"pout","l":"casual","t":"マリ、マネージャーは喜んでくれると思ったのに"}]},"bold":{"t":"表を全部消して、一つのマスに「毎日、三人で」と打ちこむ","win":[{"n":"rin","f":"surprised","l":"casual","t":"…今まで見た中で一番短い数式です"},{"n":"mali","f":"happy","l":"casual","t":"やった～！このマスはマリがピンクに塗ります！"}],"lose":[{"n":"rin","f":"angry","l":"casual","t":"そのファイル、バックアップを取っていませんでした"},{"n":"mali","f":"pout","l":"casual","t":"…マリが塗ったピンクのマス、全部消えちゃいました"}]}}],"mali_ploy":[{"open":"プロイにはかなわないと言ってから数日後、マリは高いポニーテールに黒の長袖という、プロイそっくりの格好で練習に現れた","lines":[{"n":"mali","f":"flustered","l":"casual","t":"プロイ先輩の飛び膝コンボ、やってみせますね！マネージャー、この技好きでしょ！"},{"n":"nar","t":"マリは飛び膝を出し、半回転して、リングの真ん中で尻もちをついた"},{"n":"ploy","f":"surprised","l":"casual","t":"…マリ、なんで私と同じ格好してるの"}],"q":"マリはリングの真ん中にへたりこみ、真っ赤な顔で誰とも目を合わせられない","good":{"t":"マリ自身のコンボのほうが好きだと言う","then":[{"n":"ploy","f":"happy","l":"casual","t":"そう、マリのバックエルボーは、私もまだ防げないんだから"},{"n":"mali","f":"happy","l":"casual","t":"本当ですか？じゃあマリ、髪型いつものに戻しますね"}]},"bad":{"t":"あのコンボはプロイが一番きれいにできるとほめる","then":[{"n":"mali","f":"sad","l":"casual","t":"…はい。マリもわかってました"},{"n":"nar","t":"マリは髪ゴムをほどき、黙ってリングを降りていった"}]},"bold":{"t":"新しい髪型もかわいいけど、今の転び方のほうがかわいかったと言う","win":[{"n":"mali","f":"flustered","l":"casual","t":"マネージャー！…あはは、マリまだお尻痛いです"},{"n":"ploy","f":"happy","l":"casual","t":"私も初めて練習したとき、その技で転んだよ。もっと派手にね。おいで、受け身を教えてあげる"}],"lose":[{"n":"mali","f":"pout","l":"casual","t":"…からかわなくてもいいです"},{"n":"ploy","f":"pout","l":"casual","t":"今はからかうタイミングじゃないよ"}]}},{"open":"朝のジムで、プロイがマリにバンテージの巻き方を教えている。マリの巻いたのは両手ともゆがんでいた","lines":[{"n":"ploy","f":"happy","l":"casual","t":"落ち着いて。ゆっくり一周ずつ巻くの。父さんにそう教わった"},{"n":"mali","f":"sad","l":"casual","t":"マリ、誰かにバンテージを巻いてもらったことなんてないんです。お父さんは、女の子がムエタイやっても将来はないって言ってました。だからお父さんがいなくなってから、動画を見て自分で覚えたんです…一度もきれいに巻けたことないんです"},{"n":"ploy","f":"flustered","l":"casual","t":"…じゃあこれからは私が巻いてあげる。毎試合。もう自分で巻かなくていい"}],"q":"二人は、熱いお茶を二杯持ってきたあなたのほうを振り向いた","good":{"t":"二人にお茶を渡し、プロイがマリのバンテージを巻き終えるまで座って見守る","then":[{"n":"mali","f":"happy","l":"casual","t":"ムエタイを始めてから一番きれいです…ありがとうございます、プロイ先輩"},{"n":"ploy","f":"happy","l":"casual","t":"私の妹分なんだから、ジムで一番きれいに巻かなきゃね"}]},"bad":{"t":"自分がマリのバンテージを巻くと申し出る","then":[{"n":"ploy","f":"sad","l":"casual","t":"…そう。じゃあ私は行くね"},{"n":"mali","f":"flustered","l":"casual","t":"マリ、プロイ先輩に巻いてほしかったのに…"}]}},{"open":"マリの試合の前日、控室でプロイがマリのバンテージを巻いていると、ちょうどあなたが入ってきた","lines":[{"n":"mali","f":"happy","l":"casual","t":"マネージャー、マリとプロイ先輩で決めたんです。これからはもう張り合いません"},{"n":"ploy","f":"happy","l":"casual","t":"私はマリを妹みたいに面倒見る。マリは私に焦がさないカノムクロックを作る…それからあなたは、私たち二人のコーナーにいること。よそへ行くのは禁止"},{"n":"mali","f":"flustered","l":"casual","t":"でもマネージャーも同意してくれなきゃだめですよ。じゃないと無効です"}],"q":"プロイがバンテージの最後の結び目を締め、二人はあなたに拳を差し出した","good":{"t":"二人と同時に拳を合わせる","then":[{"n":"mali","f":"happy","l":"casual","t":"チーム結成です～！明日はマリ絶対勝ちます！"},{"n":"ploy","f":"happy","l":"casual","t":"拳を合わせたんだから、取り消しはなしだよ。ムエタイジムでは、これが約束"}]},"bad":{"t":"試合のあとで話そうと言う","then":[{"n":"mali","f":"pout","l":"casual","t":"…はい。試合のあとでもいいです"},{"n":"ploy","f":"pout","l":"casual","t":"一番いいタイミングを逃したと思うよ"}]}}],"mali_fah":[{"open":"金曜の夜のカラオケ。マリとファーが店の真ん中でマイクを奪い合っている。予約したデュエット曲なのに、マイクは二本しかない","lines":[{"n":"fah","f":"angry","l":"casual","t":"この曲はファーがマネージャーとデュエットするって予約したの！"},{"n":"mali","f":"pout","l":"casual","t":"マリは二曲前から予約してました～"},{"n":"fah","f":"happy","l":"casual","t":"じゃあ三人で歌う！マイク一本でいい！誰も抜けちゃだめ！"}],"q":"二人はマイクを差し出し、真ん中であなたに持たせた","good":{"t":"どんなに音程が外れても止めずに、三人で最後まで歌う","then":[{"n":"nar","t":"店じゅうに音痴が響いたが、採点は98点。店じゅうが拍手した"},{"n":"mali","f":"happy","l":"casual","t":"ファー、思ってたより歌うまいですね～"},{"n":"fah","f":"flustered","l":"casual","t":"…マリもね！ほめてないから！事実を言っただけ！"}]},"bad":{"t":"ファーにマイクを渡し、マリの隣に座る","then":[{"n":"fah","f":"angry","l":"casual","t":"一人で歌うからいい！"},{"n":"nar","t":"ファーは失恋ソングを三曲続けて歌い、誰にもマイクを渡そうとしなかった"}]}},{"open":"マリは、ジムの裏の船着き場で一人静かに座っているファーを見つけた。手に古い写真を一枚持っている","lines":[{"n":"mali","f":"surprised","l":"casual","t":"ファー…誰の写真ですか"},{"n":"fah","f":"sad","l":"casual","t":"お母さん、ファーが小さいときに出ていって、それきり戻ってこなかった。お父さんも…もういない。誰にも言ったことないの…同情なんかしないでよね！"},{"n":"mali","f":"sad","l":"casual","t":"同情なんかしませんよ。マリのお父さんも、マリが十四歳のときにいなくなりました。同じじゃないけど…マリはただ、隣に座りたいだけです"}],"q":"二人が川べりで黙って座っているところへ、あなたがやってきた","good":{"t":"少し離れて座り、何も言わずに、二人が一緒に黙っているのに任せる","then":[{"n":"fah","f":"flustered","l":"casual","t":"…マリ、スタンプ一日二十個送ってもいいよ。もう文句言わない"},{"n":"mali","f":"happy","l":"casual","t":"じゃあ今夜から始めますね"}]},"bad":{"t":"ファーに、もう昔のことだから気にするなと声をかける","then":[{"n":"fah","f":"angry","l":"casual","t":"あんたは何もわかってない！"},{"n":"nar","t":"ファーは立ち上がってバイクで走り去った。マリはそれを見送り、がっかりした顔であなたを見た"}]},"bold":{"t":"二人を誘って、川に向かって思いきり叫ぶ","win":[{"n":"fah","f":"angry","l":"casual","t":"ファーはもう誰のことも怒ってないぞー！"},{"n":"mali","f":"sad","l":"casual","t":"お父さーん！マリ、もう何試合も勝ったんですよー！"},{"n":"nar","t":"二人は泣きながら笑った。向こう岸の家の犬が三回吠え返した"}],"lose":[{"n":"nar","t":"川沿いの家のおじさんが窓を開けて怒鳴り、二人はびっくりしてぴたりと黙った"},{"n":"fah","f":"pout","l":"casual","t":"もういい、気分が台無し"}]}},{"open":"マリとファーがファーのおばあちゃんのバイクに乗って待っていた。マリは後ろに座り、二人はおそろいのヘルメットをかぶっている","lines":[{"n":"fah","f":"happy","l":"casual","t":"ヘルメット三つ！ファーが買ってきた！マリのはピンク、ファーのは虎柄、あんたのは黒。買ったんだから返品不可！"},{"n":"mali","f":"happy","l":"casual","t":"それとスタンプは無制限でいいって～。ファーが許可してくれました"},{"n":"fah","f":"flustered","l":"casual","t":"…バイクは三人乗れる。あんたが真ん中ならね！違法だけど！知ったことか！"}],"q":"二人は同時に真ん中の座席をぽんと叩いた","good":{"t":"代わりに三人で歩いていこうと誘う。そのほうが安全だ","then":[{"n":"fah","f":"happy","l":"casual","t":"いいよ！歩いてやる！ソーセージ屋に行ってからカラオケね！"},{"n":"mali","f":"happy","l":"casual","t":"このチーム、解散禁止ですよ"}]},"bad":{"t":"言われたとおり真ん中に乗る","then":[{"n":"nar","t":"十メートル進んだところで、交通警官に笛で止められた。チーム初の違反切符だ"},{"n":"fah","f":"pout","l":"casual","t":"もういい！また今度決め直す！"}]}}],"rin_ploy":[{"open":"リンがプロイの練習バッグの上に薄いレポートを置いた。表紙には「プロイ vs リン・結果予測」と書いてある","lines":[{"n":"ploy","f":"surprised","l":"casual","t":"リン…自分が負けるって予測するレポートを作ったの？62パーセントで"},{"n":"rin","f":"pout","l":"casual","t":"データは嘘をつきません。先輩は背が高くて、強くて、あの人は先輩のチャットによく笑います。数えました"},{"n":"ploy","f":"sad","l":"casual","t":"…黄金虎にいたころ、あなたは毎試合前に私のためにこういうレポートを作ってくれた。自分のためには一冊も作ったことなかったのに"}],"q":"二人は、レポートを手にして立つあなたを振り向いた","good":{"t":"このレポートには重要な変数が欠けていると言う。選ぶ側が選びたくないという変数だ","then":[{"n":"rin","f":"flustered","l":"casual","t":"…その変数を入れると、誰も負けない結果になります"},{"n":"ploy","f":"happy","l":"casual","t":"じゃあ新しいのを書こう。今度は私も一緒に書く"}]},"bad":{"t":"62という数字はどこから出てきたのかと聞く","then":[{"n":"rin","f":"pout","l":"casual","t":"…付録B、14ページです"},{"n":"nar","t":"リンはレポートをしまって出ていった。プロイは長いため息をついた"}]}},{"open":"雨の夜。リンとプロイはジムの軒下で雨宿りをしていた。長いこと、どちらも口をきかなかった","lines":[{"n":"rin","f":"sad","l":"casual","t":"…黄金虎を辞めたとき、先輩にお別れを言いませんでした"},{"n":"rin","f":"sad","l":"casual","t":"あそこは私のデータを一度も聞いてくれませんでした。ある日タオケーが、ケガをしている後輩を試合に出せと命じたんです。見ていられなくて、辞めました。先輩を一人残して"},{"n":"ploy","f":"sad","l":"casual","t":"…知ってる。あなたのことを怒ったことは一度もないよ。ただ、あのとき一緒に出てこられなかったのが悔しいだけ"}],"q":"あなたが傘をさしてやってきた。二人が顔を上げる","good":{"t":"二人に傘を渡して一緒に使わせ、自分は雨に濡れて帰る","then":[{"n":"ploy","f":"happy","l":"casual","t":"…この人だね。あなたの選択は正しいよ、リン"},{"n":"rin","f":"flustered","l":"casual","t":"先輩の選択も正しいです…記録しておきました"}]},"bad":{"t":"あのとき悪かったのはどっちかと聞く","then":[{"n":"rin","f":"sad","l":"casual","t":"…それは計算したくありません"},{"n":"nar","t":"プロイは雨の中を走って先に部屋へ戻り、リンは一人軒下に残された"}]}},{"open":"リンとプロイが分厚いファイルをあなたの前に置いた。表紙には「プロイ練習計画・作成リン・シリチャイジム版」","lines":[{"n":"rin","f":"happy","l":"casual","t":"黄金虎でも先輩の計画を作っていました。でもタオケーは一度も使いませんでした。今度は本当に使えます"},{"n":"ploy","f":"happy","l":"casual","t":"私はリンの計画どおりに練習して、リンは毎試合リングサイドにいる…それから、あなたは半分ずつ分け合う"},{"n":"rin","f":"flustered","l":"casual","t":"半分ではありません。計算しました。愛はそういう割り算はしません…掛け算です"}],"q":"二人は、あなたがファイルの最後のページを開くのを待っている","good":{"t":"最後のページを開き、チームマネージャーとしてサインする","then":[{"n":"ploy","f":"happy","l":"casual","t":"サイン完了。元黄金虎のチーム、全員移籍完了"},{"n":"rin","f":"happy","l":"casual","t":"確認しました…私がいた中で、最高のチームです"}]},"bad":{"t":"そんな掛け算は本当の数学にはないと言う","then":[{"n":"rin","f":"pout","l":"casual","t":"…あなた以外、全員私の言いたいことをわかっています"},{"n":"ploy","f":"sad","l":"casual","t":"ファイルはいったんしまおう、リン"}]},"bold":{"t":"ファイルの最後の空白ページに自分で書き足す。「計画第二章：マネージャーが二人を海に連れていく」","win":[{"n":"rin","f":"flustered","l":"casual","t":"この計画には何の根拠もありません…承認します"},{"n":"ploy","f":"happy","l":"casual","t":"海？私、ムエタイより泳ぐほうが得意だよ"}],"lose":[{"n":"rin","f":"pout","l":"casual","t":"これは私が三年かけて作ったファイルです。そこにあなたはボールペンで書きこみました"},{"n":"ploy","f":"sad","l":"casual","t":"ファイルはいったんしまおう、リン"}]}}],"rin_fah":[{"open":"「高リスク」の件のあと、ファーはリンの机に赤いファイルを置いた。表紙にはマジックで「リン：退屈度高」と書いてある","lines":[{"n":"rin","f":"pout","l":"casual","t":"「退屈」の字が間違っています。それと三番目は情報が不足しています"},{"n":"fah","f":"angry","l":"casual","t":"添削しなくていい！四番目を読みなさいよ！"},{"n":"rin","f":"surprised","l":"casual","t":"四番目…「アイスティーを氷なしで飲む。薄まるのがいやだから。世界一変」"}],"q":"二人はあなたを見た。ファーは腕を組み、リンはファイルを持ったまま固まっている","good":{"t":"ファーは本人が思っているよりずっとリンのことをよく見ていると指摘する","then":[{"n":"fah","f":"flustered","l":"casual","t":"…観察しただけ！ボクサーは相手を観察するものなの！"},{"n":"rin","f":"happy","l":"casual","t":"全部正解です…字の間違い以外は"}]},"bad":{"t":"ファーのファイルを見て笑う","then":[{"n":"fah","f":"angry","l":"casual","t":"なんで笑うのよ！ファーは真剣に書いたんだから！"},{"n":"nar","t":"ファーはファイルをひったくって部屋の真ん中で破り捨てた。リンは黙って紙くずを拾い、封筒にしまった"}]},"bold":{"t":"二人に一日だけ生活を入れ替えてみたらと提案する。リンがバイクに乗り、ファーが予定表を作る","win":[{"n":"nar","t":"ファーの予定表は三マスだけ。食べる、殴る、食べる。リンはバイクで十メートル走って止まり悲鳴を上げたが、もう一回乗りたいと言った"},{"n":"rin","f":"happy","l":"casual","t":"…ファーの三マスの予定表、思ったよりうまく機能しました"},{"n":"fah","f":"happy","l":"casual","t":"リンは八十歳のときのおばあちゃんより遅かった！でも悪くない！"}],"lose":[{"n":"nar","t":"リンはバイクでジムの前の藁山に突っこみ、ファーの予定表は朝十時には消えていた"},{"n":"rin","f":"pout","l":"casual","t":"…自分に戻らせてください"},{"n":"fah","f":"pout","l":"casual","t":"ファーも！"}]}},{"open":"夜更け、ファーは分析室で一人、自分が負けた試合の映像を見ていた。そこへリンが入ってきた","lines":[{"n":"fah","f":"sad","l":"casual","t":"…ファーが映像見に来たこと、誰にも言わないで。ファーは心で戦うの。計画じゃなくて"},{"n":"rin","f":"happy","l":"casual","t":"あなたの心は、もう何試合も私の計画より正確でした。うらやましいです"},{"n":"fah","f":"surprised","l":"casual","t":"リンが、ファーをうらやましいって？"}],"q":"リンは映像の続きを再生し、二人は並んで見始めた。あなたは部屋の入口に立っている","good":{"t":"そっとドアを閉め、二人に見続けさせる","then":[{"n":"nar","t":"翌朝、ファーは生まれて初めて試合の作戦を持っていた。二人分の筆跡で書かれた作戦だ"}]},"bad":{"t":"中に入って、ファーのミスを指摘する","then":[{"n":"fah","f":"angry","l":"casual","t":"わかってる！何度も言わなくていい！"},{"n":"rin","f":"pout","l":"casual","t":"…さっきまでいい感じで話してたのに"}]}},{"open":"リンとファーがリングの脇に立っている。ファーは二人の筆跡の作戦を、リンはファーのおばあちゃんのヘルメットを持っている","lines":[{"n":"fah","f":"happy","l":"casual","t":"リンがファーに作戦の立て方を教えて、ファーがリンにバイクの後ろの乗り方を教える。公平でしょ！"},{"n":"rin","f":"flustered","l":"casual","t":"もう三回乗りました。心臓がどきどきして記録するのを忘れました…人生で一番楽しかったです"},{"n":"fah","f":"happy","l":"casual","t":"まとめ！あんたはリンの計画の中にいて、ファーのバイクの後ろにもいる！どっちも文句禁止！"}],"q":"二人は作戦とヘルメットを同時にあなたに差し出した","good":{"t":"両方受け取り、ヘルメットをかぶって作戦を読む","then":[{"n":"rin","f":"happy","l":"casual","t":"両方受け取りましたね。最良のモデルどおりです"},{"n":"fah","f":"happy","l":"casual","t":"チーム結成！チーム全員、高リスク！"}]},"bad":{"t":"作戦だけ受け取り、バイクには乗らないと言う","then":[{"n":"fah","f":"angry","l":"casual","t":"またリンのだけ選んだ！"},{"n":"rin","f":"sad","l":"casual","t":"…このモデルは失敗です"}]}}],"ploy_fah":[{"open":"ファーがプロイにジムの裏山の駆け上がり勝負を挑んだ。先に頂上に着いたほうが川べりを独り占め。前のケンカから決着のついていない賭けだ","lines":[{"n":"fah","f":"happy","l":"casual","t":"ファーの川べり！勝ったほうのもの！手加減なしね！"},{"n":"ploy","f":"happy","l":"casual","t":"父さんは私が十歳のときから毎日この山の駆け上がりのタイムを計ってたんだよ。ファー、本当にいいの？"},{"n":"fah","f":"angry","l":"casual","t":"いい！あんた、頂上で待ってて！"}],"q":"二人はスタートラインでかがみ、あなたの合図を待っている","good":{"t":"本気で競走させ、水を二本持って頂上で待つ","then":[{"n":"nar","t":"プロイが一歩差で先に着き、振り返ってファーに手を差し伸べ、引き上げた"},{"n":"fah","f":"pout","l":"casual","t":"もう一回！明日！"},{"n":"ploy","f":"happy","l":"casual","t":"毎日でいいよ。タイム計ってあげる"}]},"bad":{"t":"川べりはファーにとって大事だから、スタート前にファーの勝ちだと宣言する","then":[{"n":"fah","f":"angry","l":"casual","t":"ただでもらうなんていや！ファーが自力で勝てないと思ってるの！"},{"n":"nar","t":"ファーは一人で山を駆け上がっていった。プロイはあなたを見て首を振った"}]}},{"open":"ファーが負けた試合のあと、プロイは選手控室でファーの手に氷を巻いていた","lines":[{"n":"fah","f":"sad","l":"casual","t":"…何年もスパーしてきたのに、ファーは一度も先輩に勝ったことない。大事なことで勝ったこと、一度もない"},{"n":"ploy","f":"sad","l":"casual","t":"知ってる？ファーとスパーするたび、私は持ってるもの全部を使わなきゃいけない。私をあんなに疲れさせられる人はほかにいないよ"},{"n":"ploy","f":"happy","l":"casual","t":"ファーは私の一番大事なスパーリングパートナー。昔からずっとね"}],"q":"ファーは長いことプロイを見上げ、それからドアのところにいるあなたに気づいた","good":{"t":"二人に親指を立て、そのまま話を続けさせる","then":[{"n":"fah","f":"flustered","l":"casual","t":"…プロイ先輩、明日もスパーしようね。絶対勝つから"},{"n":"ploy","f":"happy","l":"casual","t":"待ってる。毎日ね"}]},"bad":{"t":"中に入って、ファーに負けても大丈夫だよと言う","then":[{"n":"fah","f":"angry","l":"casual","t":"大丈夫じゃない！あんたにはわかんないよ！"},{"n":"ploy","f":"pout","l":"casual","t":"…さっき、ファー笑いかけてたのに"}]},"bold":{"t":"プロイに勝てた日には、一か月文句一つ言わずにバイクの後ろに乗ってやるとファーに挑む","win":[{"n":"fah","f":"happy","l":"casual","t":"本当だね！明日やる！プロイ先輩、手加減禁止！"},{"n":"ploy","f":"happy","l":"casual","t":"じゃあ、私も今まで以上に本気出さなきゃね"}],"lose":[{"n":"fah","f":"sad","l":"casual","t":"ご褒美が欲しくてファーが戦ってると思ってるの？"},{"n":"ploy","f":"sad","l":"casual","t":"さっき、ファー笑いかけてたのに"}]}},{"open":"夜明け前、プロイとファーがジムの裏の船着き場であなたを待っていた。長いベンチが一つ、真ん中が空いている","lines":[{"n":"fah","f":"happy","l":"casual","t":"ファー、三か月連続で駆け上がりに負けた！だから川べりの半分はプロイ先輩にあげる！でもこのベンチは三人のもの！"},{"n":"ploy","f":"happy","l":"casual","t":"川べりが欲しかったわけじゃない。このスパーリングパートナーとずっと一緒にいたいの…それと、あなたともね"},{"n":"fah","f":"flustered","l":"casual","t":"…あんたが真ん中に座らないとベンチが傾くの！ファーが計算した！リンみたいに！"}],"q":"二人は真ん中の空きを少し広げた","good":{"t":"真ん中に座り、一緒に日の出を見る","then":[{"n":"ploy","f":"happy","l":"casual","t":"ちょうどぴったり。あなたが座った瞬間に日が昇った"},{"n":"fah","f":"happy","l":"casual","t":"ベンチが傾かなくなった！ファーの言ったとおり！"}]},"bad":{"t":"端に座り、ファーを真ん中に座らせる","then":[{"n":"fah","f":"pout","l":"casual","t":"そうじゃない！ファーはあんたに真ん中にいてほしかったの！"},{"n":"ploy","f":"sad","l":"casual","t":"また明日来ればいいよ"}]}}]};
const HM_FORM={"open":"朝のランニングのあと、夜明け前。一番激しくケンカしていた二人が、市場前の豆乳屋にあなたを誘った。真ん中にはパートンコーが一皿","say":{"kati":"ケンカした相手とこんなふうにパートンコーを食べるなんて思ってもみませんでした…でも、毎朝こうだったらいいなって思います","mali":"マリたち、豆乳が冷めきるまで話し合ったんです～。結論は…マネージャーはもう選ばなくていいってことです","rin":"あらゆるパターンを計算しました。誰も悲しまずに済む道は一つだけ。この道です","ploy":"引き分けは好きじゃなかった。でも、あなたとの引き分けなら受け入れる","fah":"選ばなくていい！逃げなくていい！ここに三人でいればいいの！…でも最後のパートンコーはファーのだからね！"},"q":"二人はテーブルに手を置き、あなたが手を重ねるかどうか待っている","yes":"二人の手の上に自分の手を重ねる","yes_r":"豆乳屋のおばさんがパートンコーをもう一皿おまけしてくれた。去年から二人が店の前でケンカしているのを見ていたのだという","shy":"…二人とも、本当にいいの","shy_r":"二人は同時にうなずき、自分たちの照れくささに笑い出した","no":"もう少し時間がほしい。まだ心の準備ができていない","no_r":"二人は顔を見合わせ、ゆっくりと手を引っこめた。誰も怒らなかった。でもその皿のパートンコーには、もう誰も手をつけなかった","note":"二人は互いを受け入れた・あなたにハーレムができた。付き合っているのにまだチームに入っていない人は、これまでどおり二股扱い","no_note":"これまでどおり二股扱い・しばらくしたら、二人がまた聞いてくる"};
const HM_JOIN={"v":{"3":{"open":"休みの日。チームが川べりのピクニックに誘ってくれた。敷物がもう一枚増えていて、まだチームに入っていない人がそこで待っている","yes_r":"みんなで敷物を引っぱってつなげ、一枚にした。ソムタム一皿じゃもう足りない"},"4":{"open":"お寺の祭りの夜。チームがあなたをダーツ屋台に連れていくと、ちょうど五つぬいぐるみが取れた。まだチームに入っていない人が、最後の一つを持って待っている","yes_r":"五人がぬいぐるみを五つ抱えて祭りを後にした。ダーツ屋台のおじさんは、来年は値上げさせてもらうと言った"},"5":{"open":"夜更け。ジムのリングの明かりはまだついている。チームはリングの縁に並んで足をぶらぶらさせ、一か所だけ空けている。最後の一人がロープの下で待っている","yes_r":"リングの縁は全部埋まった。誰も何も言わないが、誰も寝に行きたくない"}},"newbie":{"kati":"みんなと一人ずつ、全員と話しました。何度もケンカしたけど…わたしもチームに入れてもらえますか","mali":"マリ、みんなと話しました。二回泣いて、十回笑いました。みんないいって言ってくれました…マネージャーはどうですか","rin":"メンバー全員から承認を得ました。書面で。残るはあなたのサインだけです","ploy":"みんなと一人ずつ話してきた。殴り合ってからじゃないと話が通じない人もいたけど…チームに入れてね","fah":"ファー、みんなと話した！反対した人はいない！…あんたも反対禁止！"},"welcome":{"3":{"kati":"ここに座ってください。わたしの敷物、十分広いですから","mali":"マリ、もち米多めに作ってきました～","rin":"表に名前を追加しました。どのマスも、いつもどおりピンクです","ploy":"来たなら帰りのかご運びも手伝ってね。チームのルール","fah":"入ったら抜けるの禁止！ファーのルール！"},"4":{"kati":"そのぬいぐるみはあなたのものですよ。それはわたしが自分で当てたんですからね","mali":"ちょうど五つで五人。最初からわかってたみたい","rin":"ちょうど五つ取れる確率は4パーセントです…今夜がその夜でした","ploy":"ようこそ。明日は朝五時にみんなで山を駆け上がるからね","fah":"ファーのクマが一番大きい！取るのは禁止！…でも抱っこするのは貸してあげる"},"5":{"kati":"この席は最初からあなたのために空けておいたんです","mali":"これでそろいました～。五人、もう誰も欠けてません","rin":"データが五人分そろいました。もう何も計算しなくていいです","ploy":"上がって座りなよ。もう誰かを待って立ってなくていい","fah":"そろった！ファーより先にリングを降りるの禁止！"}},"q":"みんながあなたのほうを向き、一斉に答えを待っている","yes":"新しいメンバーをチームに迎える","shy":"互いを受け入れてくれたみんなに感謝する","shy_r":"誰も何も言わなかった。でも真ん中に、いくつもの手が重ねられていた","no":"少し時間がほしい。チームが大きくなる準備がまだできていない","no_r":"誰も怒らなかった。でもその日の帰り道は、いつもより静かだった","note":"チーム・マネージャーにメンバーが加わった","no_note":"まだチームに入っていない・これまでどおり二股扱い。しばらくしたらまた聞いてくる"};
const PT_NOTE={"st_up":"二人は少しだけわかり合えた","st_down":"二人はまだ準備ができていない。もう少し時間が必要だ","accept":"二人は互いを受け入れた","bold_win":"よく言った！二人は少しだけわかり合えた","bold_lose":"ちょっとこじれた…もう少し時間が必要だ"};
const MONO_STORY={"kati":[{"bg":"camp","open":"クルー・デーンが熱を出し、土曜の子どもクラスは初めてカティ一人に任された。子ども十二人がリングの周りを走り回り、誰も言うことを聞かない","lines":[{"n":"kati","f":"flustered","l":"casual","t":"みんなー！並んで！…お願いだから！"},{"n":"nar","t":"一番小さな男の子がロープにつまずいて転び、ジムじゅうに響く声で泣き出した"},{"n":"kati","f":"sad","l":"casual","t":"…おじいちゃんが教えてたときは、なんであんなに簡単そうに見えたんだろう"}],"q":"カティはリングの脇に立つあなたのほうを振り向いた","good":{"t":"ミットをつけて子どもたちのスパー相手になり、パンチのたびに倒れてみせる","then":[{"n":"nar","t":"子どもたちは泣くのも忘れて大笑いし、あなたを殴るための長い列ができた"},{"n":"kati","f":"happy","l":"casual","t":"おじいちゃんもこうやってわたしの前で倒れてくれたんです…おじいちゃんがこうしてくれたこと、忘れてました"}]},"bad":{"t":"子どもたちに静かにしろと怒鳴る","then":[{"n":"nar","t":"子どもたちは一秒だけ静かになり、それから三人同時に泣き出した"},{"n":"kati","f":"sad","l":"casual","t":"おじいちゃんは子どもに怒鳴ったことなんて一度もないですよ"}]},"bold":{"t":"一番強くミットを蹴った子にはアイスをおごると宣言する","win":[{"n":"nar","t":"十二人の子どもがタイトルマッチのようにミットを蹴り、クラスはもう誰も走り回ることなく終わった"},{"n":"kati","f":"happy","l":"casual","t":"マネージャー、アイス十二本の借りですからね。メモしておきました"}],"lose":[{"n":"nar","t":"ちょうどアイスの車がジムの前を通りかかり、十二人全員がその車を追いかけていった"},{"n":"kati","f":"pout","l":"casual","t":"クラスは四十分早く終わりました"}]}},{"bg":"night","open":"お寺の祭りでのエキシビションマッチの三日前。夜遅くサンドバッグを叩くカティを見つけた。体は熱く、顔は真っ青だ","lines":[{"n":"kati","f":"flustered","l":"casual","t":"大丈夫です！汗をいっぱいかいてるだけです"},{"n":"nar","t":"彼女はもう一連打を放ち、倒れないようにロープにつかまった"},{"n":"kati","f":"sad","l":"casual","t":"おじいちゃんは、ボクサーは熱くらいで棄権しちゃいけないって言ってました…おじいちゃんは一度も棄権しなかったんです"}],"q":"カティは、あなたが何か言うのを恐れるような目であなたを見た","good":{"t":"医者に連れていき、彼女が眠るまでそばについている","then":[{"n":"kati","f":"sad","l":"casual","t":"…わたしが病気のとき、おじいちゃんもそこに座ってくれてたんです。その椅子に"},{"n":"nar","t":"熱は二日で下がり、お寺の祭りのエキシビションは楽勝だった"}]},"bad":{"t":"本人に頼まれて、練習を続けさせる","then":[{"n":"nar","t":"翌朝、クルー・デーンはリングの上でぐったりしているカティを見つけ、ジムじゅうに響く声であなたを叱った"},{"n":"kati","f":"sad","l":"casual","t":"…ごめんなさい。わたしのせいでマネージャーが怒られちゃいました"}]},"bold":{"t":"彼女を抱えてリングから降ろし、今夜はおじいちゃんの代わりに自分が決めると言う","win":[{"n":"kati","f":"flustered","l":"casual","t":"…十三歳のとき、おじいちゃんもこうやってわたしを抱えてリングから降ろして、まったく同じことを言ったんです"}],"lose":[{"n":"kati","f":"angry","l":"casual","t":"わたし、もう子どもじゃないです！降ろしてください！"},{"n":"nar","t":"彼女は二日すねていたが、医者には行った"}]}},{"bg":"camp","open":"カティは事務所の引き出しで、おじいちゃんの古い帳簿を見つけた。最後のページには払いきれていない借金の数字が書かれていた","lines":[{"n":"kati","f":"sad","l":"casual","t":"ジムに借金があるのは知ってました。でもこんなに多いなんて…おじいちゃん、一度も教えてくれなかった"},{"n":"kati","f":"flustered","l":"casual","t":"賞金を少し貯めてあるんです。返済に使ってください。このジムはわたしの家でもあるんです"}],"q":"彼女はお金の入った封筒を差し出した。手が少し震えている","good":{"t":"お年玉の分だけ受け取り、借金は自分のものだが、ジムは二人のものだと言う","then":[{"n":"kati","f":"happy","l":"casual","t":"お年玉ですね、わかりました。おじいちゃんの店のカノムピアをたくさん買ってきます"}]},"bad":{"t":"お金のことは君には関係ないと言う","then":[{"n":"kati","f":"sad","l":"casual","t":"…はい。口を出してごめんなさい"},{"n":"nar","t":"彼女は帳簿を元の場所に戻し、二度とその話をしなかった"}]},"bold":{"t":"帳簿の新しいページを開き、「私たちの帳簿」と見出しを書いて、最初の行を彼女に書かせる","win":[{"n":"kati","f":"happy","l":"casual","t":"最初の行は…「デーンおばさんのカオソーイ、二杯、マネージャーのおごり」です"},{"n":"nar","t":"二人が笑いすぎて、デーンおばさんが何事かと顔をのぞかせた"}],"lose":[{"n":"kati","f":"sad","l":"casual","t":"…書けません。すぐ前のページに、おじいちゃんの字があるんです"},{"n":"nar","t":"その夜、彼女は遅くまで古いページをめくり、おじいちゃんの字を眺めていた"}]}},{"bg":"kitchen","open":"カティは、おじいちゃんが毎晩試合前に作ってくれた豚ひき肉入りの卵焼きに挑戦した。ジムの台所が煙でいっぱいになった","lines":[{"n":"kati","f":"flustered","l":"casual","t":"なんで毎回焦げちゃうの！おじいちゃん、何を足してたんだろう…"},{"n":"kati","f":"sad","l":"casual","t":"おじいちゃんに作り方を聞いたことがなかったんです。ずっと誰かが作ってくれると思ってたから"}],"q":"カティはすすで汚れた顔で、フライ返しをあなたに差し出した","good":{"t":"コンロの隣に立ち、覚えている手順を一つずつ話してもらう","then":[{"n":"kati","f":"happy","l":"casual","t":"おじいちゃんは卵とナンプラーを先に混ぜて、油から少し煙が出るまで待って…そう！おじいちゃんは「落ち着け、卵はわかってる」って言ってた"},{"n":"nar","t":"四皿目の卵焼きはふっくら黄金色に焼けた。カティはにこにこしながら食べた"}]},"bad":{"t":"ジムの前の店で卵焼きを買おうと提案する","then":[{"n":"kati","f":"pout","l":"casual","t":"同じじゃないんです"},{"n":"nar","t":"彼女は黙ってフライパンを洗い、残った卵を冷蔵庫にしまった"}]},"bold":{"t":"プリッキーヌーを一握り入れて、自分たちのレシピにする","win":[{"n":"kati","f":"surprised","l":"casual","t":"すっごく辛い！でもおいしい！おじいちゃんのとは全然違う…わたしたちのレシピです"}],"lose":[{"n":"nar","t":"卵焼きが辛すぎて二人とも涙が出た。デーンおばさんが牛乳を一杯ずつ持ってきてくれた"},{"n":"kati","f":"pout","l":"casual","t":"おじいちゃん、きっとわたしたちのこと笑ってますね"}]}},{"bg":"camp","open":"カティが最初のクラスから教えてきた女の子が人生初の試合に勝ち、リングの真ん中でカティに抱きついた","lines":[{"n":"kati","f":"happy","l":"casual","t":"…先生、勝ったよ。あの子、わたしのこと先生って呼んだんです"},{"n":"kati","f":"happy","l":"casual","t":"わたしが初めて勝ったとき、おじいちゃんは何も言わずにただ笑って立ってました…やっと、おじいちゃんがどんな気持ちだったのかわかりました"}],"q":"女の子はリングの脇で待っている。カティはあなたのほうを振り向いた","good":{"t":"まずカティを女の子のところへ戻し、抱きしめるのはあとにする","then":[{"n":"nar","t":"カティは女の子を連れて、昔おじいちゃんに連れていってもらったのと同じ店へパートンコーを買いに行った"},{"n":"kati","f":"happy","l":"casual","t":"いいパンチだね。でも使いどころを間違えちゃだめだよ…わたし、おじいちゃんの言葉を言えるようになりました"}]},"bad":{"t":"もう先生になるなんて年取ったねとからかう","then":[{"n":"kati","f":"pout","l":"casual","t":"今、感動してるところなんですけど"},{"n":"nar","t":"女の子はあなたを見て笑ったが、カティは笑わなかった"}]},"bold":{"t":"初勝利のあとにおじいちゃんがカティを連れていった海鮮料理店へお祝いに誘う","win":[{"n":"nar","t":"カティはカニを一杯だけ頼み、まるごと女の子に食べさせた。自分はごはんだけ。昔おじいちゃんがしてくれたのと同じように"},{"n":"kati","f":"happy","l":"casual","t":"今夜は白ごはんが世界一おいしいです"}],"lose":[{"n":"nar","t":"その店は去年閉店していた。古い看板は色あせて読めない"},{"n":"kati","f":"sad","l":"casual","t":"…大丈夫です。ほかの店に行きましょう"}]}},{"bg":"camp","open":"カティがあなたの部屋の前に新しい予定表を貼った。朝五時から夜九時まで、「カティとごはん」のマスが一日三つ。一日じゅう寝ているつもりだった日曜日には線が引かれ、「カティと子どもクラス」と書き直されている","lines":[{"n":"kati","f":"happy","l":"casual","t":"組んでおきました！これでもうごはんを食べ忘れませんよ"},{"n":"nar","t":"あなたはため息をつき、思わず「カティ、僕はクラスの子どもじゃないんだよ」と口にした"},{"n":"kati","f":"pout","l":"casual","t":"わたしはただ、たくさん一緒にいたかっただけです。あなたを子ども扱いしたつもりなんてありません"}],"q":"カティは予定表をはがしてたたみ、あなたの顔を見ようとしない","good":{"t":"予定表を返してもらい、日曜日を「カティと朝寝坊」に書き直す","then":[{"n":"kati","f":"flustered","l":"casual","t":"…朝寝坊でいいんですか？何もしなくていい？"},{"n":"nar","t":"その日曜日、二人は九時に起きて遅めの朝にカオソーイを食べた。そしてカティは誰にも予定表を組まなくなった…三日間"}]},"bad":{"t":"次からは先に聞いてと言い、部屋に戻る","then":[{"n":"kati","f":"sad","l":"casual","t":"…はい"},{"n":"nar","t":"その夜、たたまれた予定表がドアの下から差しこまれた。マスは一つだけ。「カティとごはん（空いていれば）」"}]},"bold":{"t":"お返しに、自分が組んだカティの予定表を渡す。毎日「休憩」のマスがある","win":[{"n":"kati","f":"angry","l":"casual","t":"毎日休憩ですか！わたし、怠け者じゃないですよ！"},{"n":"nar","t":"そこで彼女はマスの下の小さな文字に気づいた。「マネージャーと休憩」"},{"n":"kati","f":"flustered","l":"casual","t":"…わかりました。この予定表、採用です"}],"lose":[{"n":"kati","f":"pout","l":"casual","t":"わたしへの当てつけですよね"},{"n":"nar","t":"誤解を解くのに三十分かかった。最終的に、二枚の予定表が冷蔵庫に並んで貼られた"}]}},{"bg":"camp","open":"午後三時。クルー・デーンとカオマンガイを食べて戻ったところで、デスクの上にグローブ柄の布で包んだお弁当が置いてあるのに気づいた。「マネージャーの分。外食禁止♥」とメモが貼ってある","lines":[{"n":"kati","f":"pout","l":"casual","t":"朝五時に起きて作ったんですよ。一週間デーンおばさんに習ったガーリックポーク"},{"n":"nar","t":"本当にメモに気づかなかったと言う"},{"n":"kati","f":"angry","l":"casual","t":"あんなに大きいピンクのメモですよ！クルー・デーンだって気づいてたのに、それでもあなたをカオマンガイに連れていったんだから！"}],"q":"カティはお弁当をぎゅっと抱え、クラスの子どもたちに食べさせに行こうとしている","good":{"t":"お弁当を返してもらい、満腹のままその場で全部食べる","then":[{"n":"kati","f":"flustered","l":"casual","t":"…お腹いっぱいなのに全部食べたんですか。無理しなくていいのに"},{"n":"nar","t":"その夕方、あなたはソファでお腹をふくらませて寝転び、カティは隣でにやにやしながら、明日はごはんを半分に減らそうとメモしていた"}]},"bad":{"t":"もう食べてきたから、明日食べるよと言う","then":[{"n":"kati","f":"sad","l":"casual","t":"…一晩たったガーリックポークは固くなっちゃいます"},{"n":"nar","t":"翌日、新しいお弁当が十時から置いてあった。今度のメモはパソコンの画面に、ドアから読めるほど大きな字で貼ってある"},{"n":"kati","f":"happy","l":"casual","t":"今度は気づきましたよね！"}]},"bold":{"t":"夕食にとっておいて、カティと二人で食べるつもりだったと言う","win":[{"n":"kati","f":"flustered","l":"casual","t":"…本当ですか？じゃあガーリックポーク温めてきます！"},{"n":"nar","t":"その夕食、カティは大きいガーリックポークを全部あなたの分に取り分けた"}],"lose":[{"n":"kati","f":"pout","l":"casual","t":"クルー・デーンから聞きましたよ。カオマンガイ大盛りを二皿頼んだって"},{"n":"nar","t":"追いつめられたあなたを見て、カティは笑いすぎてお弁当を置き、罰としてガーリックポークをもう一切れ食べさせた"}]}}],"mali":[{"bg":"camp","open":"練習中にマリのお母さんからビデオ通話がかかってきた。マリは電話に出て、グローブを背中に隠すのがやっとだった","lines":[{"n":"mali","f":"flustered","l":"casual","t":"お母さん！今カフェでバイト中なの～。すっごく忙しいの！"},{"n":"npc","who":"マリのお母さん","t":"どこのカフェにリングのロープがあるの。それに後ろに立ってるのは誰"},{"n":"mali","f":"sad","l":"casual","t":"（小声で）マネージャー…助けて"}],"q":"カメラが真正面からあなたをとらえた","good":{"t":"同僚だと自己紹介し、マリが自分から話す準備ができるまで秘密を守ってあげる","then":[{"n":"npc","who":"マリのお母さん","t":"いい男の同僚さんね。マリのこと、よろしくお願いしますね"},{"n":"mali","f":"happy","l":"casual","t":"（電話を切ったあと）お母さんにはマリが自分で話します。今度のお正月に…代わりに言わないでくれて、ありがとうございます"}]},"bad":{"t":"お母さんに、マリはすごく強いボクサーだとはっきり言う","then":[{"n":"mali","f":"sad","l":"casual","t":"（すぐに電話を切る）…マリ、まだ心の準備ができてません"},{"n":"nar","t":"マリは三日間お母さんからの電話に出なかった"}]},"bold":{"t":"グローブを画面に映し、うちのカフェはボクサー仕様のコーヒーを売っていると言う","win":[{"n":"npc","who":"マリのお母さん","t":"変わったお店ね。今度お母さんも買いに行くわ"},{"n":"mali","f":"happy","l":"casual","t":"（電話を切ったあと）あははは、マネージャー！お母さん本当に来ちゃいますよ！…まあいいか、直接話せるし"}],"lose":[{"n":"npc","who":"マリのお母さん","t":"マリ…それ、グローブじゃないの？"},{"n":"mali","f":"flustered","l":"casual","t":"電波が悪いみたい、お母さん！（電話を切る）"}]}},{"bg":"camp","open":"マリの弟妹たちが、何も言わずにチャイヤーから長距離バスでジムに遊びに来た。おばあちゃんから持たされたお菓子を袋いっぱいに抱えて","lines":[{"n":"npc","who":"マリの弟妹たち","t":"マリ姉ちゃん、ムエタイやってるの！かっこいい！お母さん知ってるの！"},{"n":"mali","f":"flustered","l":"casual","t":"ちょ…ちょっと待って！お姉ちゃんはここで働いてるだけ！…ときどき、ちょっと殴ったりもするけど"}],"q":"弟妹たち三人が一斉にあなたを見た","good":{"t":"これはマリ姉ちゃんの秘密だから、本人から話させてあげてと弟妹たちに言う","then":[{"n":"npc","who":"マリの弟妹たち","t":"秘密！？誓う！…でも先にマリ姉ちゃんのサインちょうだい"},{"n":"mali","f":"happy","l":"casual","t":"お姉ちゃんのサインは、おばあちゃんの病院の領収書にしかないよ"}]},"bad":{"t":"マリ姉ちゃんはジムで一番強いと言う","then":[{"n":"npc","who":"マリの弟妹たち","t":"ほんと！？帰ってお母さんに言わなきゃ！"},{"n":"mali","f":"sad","l":"casual","t":"…やめてー！"}]},"bold":{"t":"弟妹たちにグローブをつけさせ、一回ずつミットを蹴らせる","win":[{"n":"nar","t":"一番下の子がミットを強く蹴り、あなたは半歩後ずさった"},{"n":"mali","f":"happy","l":"casual","t":"お姉ちゃんが小さいころと同じくらい強いね…三人とも、一緒に秘密にしておこうね"}],"lose":[{"n":"nar","t":"一番下の子は蹴りを外してあなたのすねに思いきり当て、びっくりして泣き出した"},{"n":"mali","f":"flustered","l":"casual","t":"大丈夫、大丈夫だよ！…マネージャーも大丈夫ですよね"}]}},{"bg":"night","open":"マリの最新の試合動画が郡じゅうに拡散された。その夜遅く、お母さんからたった一言のメッセージが届いた。「見たよ」","lines":[{"n":"mali","f":"sad","l":"casual","t":"…お母さんは、マリの試合を一度も見たことがないんです。見ていられない、お父さんを見ているみたいだからって。これが初めてなんです"},{"n":"mali","f":"sad","l":"casual","t":"マリ、もう十回返信を打ちました。全部消しちゃいました"}],"q":"マリは長いことスマホを握ったまま、ちっとも笑わなかった","good":{"t":"彼女が自分から返事できるようになるまで、隣で待つ","then":[{"n":"nar","t":"夜中の二時、マリは「お母さん、最後まで見てくれたの？」と打ち、消さずに送信した"},{"n":"nar","t":"十分後、お母さんから返事が来た。「お父さんにそっくりな戦い方ね」"},{"n":"mali","f":"sad","l":"casual","t":"…マネージャー、うれしいのに泣いてもいいですか"}]},"bad":{"t":"返信しなくてもいい、お母さんは見たよって伝えたかっただけだろうと言う","then":[{"n":"mali","f":"sad","l":"casual","t":"…でもお母さん、今まで一度も見なかったんですよ。マリが黙ってたら、見てほしくないんだって思っちゃいます"},{"n":"nar","t":"彼女はスマホを閉じ、翌日一日じゅう妙に大きな笑顔だった"}]},"bold":{"t":"「次の試合は土曜日。最前列に一席空いてるよ」と打つのを手伝う","win":[{"n":"nar","t":"十分後、お母さんから返事が来た。「見に行くわ。きれいな服を着てね」"},{"n":"mali","f":"flustered","l":"casual","t":"…きれいな服って何、お母さん、ムエタイの試合着だよ！…マネージャー、お母さん本当に来るんだ"}],"lose":[{"n":"nar","t":"一晩じゅう返事はなかった"},{"n":"mali","f":"happy","l":"casual","t":"大丈夫ですよ～。お母さん、もう寝ちゃったのかも～"},{"n":"nar","t":"その笑顔は、少しだけ大きすぎた"}]}},{"bg":"market","open":"マリは初めてお寺の祭りでカノムクロックの屋台を出した。行列が長すぎて、夜八時には生地がなくなった","lines":[{"n":"mali","f":"flustered","l":"casual","t":"生地がなくなっちゃいました！でもまだみんな並んでます！"},{"n":"mali","f":"happy","l":"casual","t":"でもマリ、すごくうれしいです。夢のお店に本当に行列ができたんです"}],"q":"マリは行列を見てから、あなたのほうを振り向いた","good":{"t":"市場じゅうの店を走り回って生地とココナッツミルクを買ってくる","then":[{"n":"nar","t":"あなたが粉を三袋抱えて戻ると、マリは祭りが終わるまでカノムクロックを焼き続けた"},{"n":"mali","f":"happy","l":"casual","t":"完売です！マリの本当のお店には、かまどの正面にマネージャーの席を作らなきゃ"}]},"bad":{"t":"人が多すぎるから先に店を閉めようと言う","then":[{"n":"mali","f":"sad","l":"casual","t":"…はい、わかりました"},{"n":"nar","t":"マリは最後の一人まで、お客さんに一人ずつ謝った"}]},"bold":{"t":"新メニューを売る。グローブ形に砂糖をふったカノムクロック、その名も「マリのパンチ」","win":[{"n":"nar","t":"「マリのパンチ」は二十分で売り切れ、子どもたちが二周目の列に並んだ"},{"n":"mali","f":"happy","l":"casual","t":"この名前は、本当にお店を開くときのために取っておきますね"}],"lose":[{"n":"nar","t":"グローブ形の砂糖は六本指の手みたいになり、お客さんにおばけのお菓子かと聞かれた"},{"n":"mali","f":"pout","l":"casual","t":"いつものに戻したほうがいいですね"}]}},{"bg":"camp","open":"マリが笑っていないのを初めて見た。彼女はジムの裏のベンチに黙って座っていて、グローブもまだ外していない","lines":[{"n":"mali","f":"sad","l":"casual","t":"今日はマリ、疲れちゃいました。弟たちの学費、おばあちゃんの病院代、家の屋根がまた雨漏りして"},{"n":"mali","f":"sad","l":"casual","t":"…一日だけ、笑わなくてもいいですか"}],"q":"マリはうつむいて地面を見つめ、あなたが何と言うか待っている","good":{"t":"黙って隣に座る。笑わなくていい","then":[{"n":"nar","t":"日が沈むまで二人で座っていた。誰も何も言わなかった"},{"n":"mali","f":"flustered","l":"casual","t":"…あなたといると、マリ、本当に何も頑張らなくていいんです"}]},"bad":{"t":"冗談を言って笑わせる","then":[{"n":"mali","f":"happy","l":"casual","t":"あはは、おもしろいですね～"},{"n":"nar","t":"彼女は笑ったが、目は笑っていなかった"}]},"bold":{"t":"ミットを差し出し、今日は何を殴りたいかと聞く","win":[{"n":"mali","f":"angry","l":"casual","t":"学費！病院代！屋根！お父さんの言葉！…それから、ずっと笑ってる自分！"},{"n":"nar","t":"最後のパンチが強すぎてあなたは尻もちをつき、マリはその日初めて本当に笑った"}],"lose":[{"n":"mali","f":"sad","l":"casual","t":"…マリ、何も殴りたくないです。ただ座っていたいだけです"},{"n":"nar","t":"あなたはミットを置き、代わりに隣に座った"}]}},{"bg":"camp","open":"今朝、ジムのみんながあなたを見てにやにやしている。マリが、あなたが口を開けて机で寝ている写真を「マリの彼氏は世界一の働き者」というキャプションつきで投稿していた。いいねはもう三千","lines":[{"n":"mali","f":"happy","l":"casual","t":"かわいいですよ～。みんなかわいいってほめてます！"},{"n":"nar","t":"あなたは思ったより強い口調で「今度から先に聞いてくれる？」と言った"},{"n":"mali","f":"sad","l":"casual","t":"…マリ、彼氏がいるって自慢したかっただけなんです。恥ずかしい思いをさせるつもりじゃなかった"}],"q":"マリはスマホを握りしめ、指が削除ボタンの上で止まっている","good":{"t":"二人とも目を開けたツーショットを撮り直そうと誘う","then":[{"n":"mali","f":"flustered","l":"casual","t":"ちゃんとしたツーショットですか？みんなに見せちゃっていいんですか？"},{"n":"nar","t":"新しい写真のいいねは前の半分だったが、マリはそれを一年じゅうプロフィール画像にしていた"}]},"bad":{"t":"今すぐ消してと言う","then":[{"n":"mali","f":"pout","l":"casual","t":"…消しました"},{"n":"nar","t":"その午後、マリは新しい写真を投稿した。あなたのサンダルが二つ並んだ写真で、キャプションは「この人は恥ずかしがり屋」"}]},"bold":{"t":"お返しに、マリがサンドバッグでよだれを垂らして寝ている写真を投稿する","win":[{"n":"mali","f":"angry","l":"casual","t":"マネージャー！！"},{"n":"nar","t":"そして彼女は涙が出るほど笑った"},{"n":"mali","f":"happy","l":"casual","t":"公平ですね、引き分けです。でも消しちゃだめですよ、マリ気に入ってるので"}],"lose":[{"n":"mali","f":"flustered","l":"casual","t":"…家の弟たちが見ちゃいました。お母さんから笑ってるスタンプが十個届きました"},{"n":"nar","t":"二人は同時に自分の写真を消し、これからはどの写真も先に聞くと約束した"}]}},{"bg":"market","open":"約束していたソムタム屋で二時間待ったあと、向かいの屋台でカノムクロックを売る声を張り上げているマリに気づいた。屋台のおばさんが体調を崩したので、店番を引き受けたのだ","lines":[{"n":"mali","f":"flustered","l":"casual","t":"マリ、言おうとしてたんです！…まだ言ってなかっただけで"},{"n":"nar","t":"あなたは何も言わずに元の席へ戻った"},{"n":"mali","f":"sad","l":"casual","t":"おばさんに頼まれたら、マリ断れなくて…誰に頼まれても、マリは断れないんです"}],"q":"かまどのカノムクロックはまだ半皿残っている","good":{"t":"彼女の隣に立って売り切るまで手伝い、それから夜遅くソムタムを食べる","then":[{"n":"mali","f":"happy","l":"casual","t":"マネージャー、マリより呼びこみ上手ですね"},{"n":"nar","t":"そのソムタムはすっかり冷めていた。でもマリは、ジムに来てから一番おいしかったと言った"}]},"bad":{"t":"大丈夫と言って、先にジムへ帰る","then":[{"n":"mali","f":"sad","l":"casual","t":"…マネージャーの「大丈夫」って、マリの「大丈夫」と同じですね"},{"n":"nar","t":"その夜、マリは残ったカノムクロックを箱ごと持ってドアをノックし、笑わずに「ごめんなさい」と言った"}]},"bold":{"t":"残りのカノムクロックを全部買い取り、マリがすぐ店を閉められるようにする","win":[{"n":"mali","f":"flustered","l":"casual","t":"全部買い占めるんですか！"},{"n":"nar","t":"二人は道端のベンチで、お腹がはち切れるまでカノムクロックを食べた。マリは一個ごとに笑った"}],"lose":[{"n":"mali","f":"pout","l":"casual","t":"マリ、彼氏に買わせるために売ってるんじゃないですよ。おばさんに任されたんです"},{"n":"nar","t":"結局あなたも売り切るまで一緒に立つことになった。そのあとカノムクロック六皿分、彼女の文句は止まらなかった"}]}}],"rin":[{"bg":"camp","open":"あなたはリンに、一日だけ計画なしの休日を試してほしいと頼んだ。リンはジムを出た最初の一歩から黒い手帳を握りしめている","lines":[{"n":"rin","f":"flustered","l":"casual","t":"まったく計画なしですか。食事の時間も"},{"n":"rin","f":"flustered","l":"casual","t":"不確実性のせいで、心拍数が110まで上がっています"}],"q":"最初の分かれ道で、リンは助けを求めるようにあなたを見た","good":{"t":"計画は一行だけ書いていいことにして、あとは成り行きに任せる","then":[{"n":"rin","f":"happy","l":"casual","t":"一行だけ。「あなたと一緒にいる」…それなら、残りは怖くありません"},{"n":"nar","t":"その日は、ジムの誰も知らない運河沿いのボートヌードル屋で終わった"}]},"bad":{"t":"一日じゅう黒い手帳を没収する","then":[{"n":"rin","f":"sad","l":"casual","t":"…返してください。全然楽しくありません"},{"n":"nar","t":"リンは一日じゅう、何も言わずにあなたの後をついてきた"}]},"bold":{"t":"分かれ道ごとにコインを投げて決める","win":[{"n":"nar","t":"コインに導かれて、地図にない、お寺の裏の小さな滝にたどり着いた"},{"n":"rin","f":"happy","l":"casual","t":"確率に、こんな場所へ連れてこられたことはありませんでした…もう一回投げてもいいですか"}],"lose":[{"n":"nar","t":"コインのせいでジムの門の前に三回戻ってきた"},{"n":"rin","f":"pout","l":"casual","t":"…だから世界には計画が必要なんです"}]}},{"bg":"camp","open":"リンのお父さんが連絡もなくジムに来た。アイロンのきいたシャツを着て、書類カバンを持っている","lines":[{"n":"npc","who":"リンの父","t":"マネージャーに率直に伺いたい。娘はここでどんな将来があるのですか"},{"n":"rin","f":"flustered","l":"casual","t":"お父さん！…来てなんて言ってません"}],"q":"リンのお父さんはあなたを見て答えを待っている。リンはシャツの裾をぎゅっと握っている","good":{"t":"リンに、お父さんを分析室と彼女が自分で作った統計に案内させる","then":[{"n":"npc","who":"リンの父","t":"…これを全部自分でやったのか。うちの修士の学生や会社の新人エンジニアより体系的だ"},{"n":"rin","f":"happy","l":"casual","t":"…お父さんにほめられたの、十九歳のとき以来です"}]},"bad":{"t":"リンの代わりに、彼女はここに残ると答える","then":[{"n":"rin","f":"pout","l":"casual","t":"…自分で答えられます"},{"n":"npc","who":"リンの父","t":"ほらな、誰も本人の意見を聞いていない"}]},"bold":{"t":"リンのお父さんを試合観戦に誘い、リンと結果予想で勝負してもらう","win":[{"n":"nar","t":"リンは勝敗もラウンドも当て、お父さんはどちらも外した"},{"n":"npc","who":"リンの父","t":"…お前のほうが当たるとはな。父さんは二十年構造計算をしてきたのに"},{"n":"rin","f":"happy","l":"casual","t":"お父さんは当てずっぽうです。私は分析しています"}],"lose":[{"n":"nar","t":"お父さんは運で当て、リンは選手がラウンド中に足首をひねったせいで外した"},{"n":"rin","f":"pout","l":"casual","t":"お父さんのは当てずっぽうです！分析じゃありません！"}]}},{"bg":"night","open":"リンの分析が大外れした。ジムの選手は1ラウンドKO負け。リンはパソコンのファイルを半分消してしまった","lines":[{"n":"rin","f":"sad","l":"casual","t":"私のせいで彼は負けました。私のデータが間違っていました"},{"n":"rin","f":"sad","l":"casual","t":"…黄金虎で言われたとおりです。私のデータは役に立たない"}],"q":"リンはまた一つファイルを消した。手が震えている","good":{"t":"隣に座って、どこのデータが足りなかったか一緒に探す","then":[{"n":"rin","f":"surprised","l":"casual","t":"…相手は先月ジムを移籍していました。私は古いデータを使った。データが無意味なんじゃない。変数を一つ見落としただけです"},{"n":"nar","t":"リンは朝までかけて、ファイルを一つずつ復元した"}]},"bad":{"t":"大丈夫だよ、データはただのデータだと言う","then":[{"n":"rin","f":"sad","l":"casual","t":"…私にとっては、それ以上のものです"},{"n":"nar","t":"リンはノートパソコンを閉じ、三日間分析室を開けなかった"}]},"bold":{"t":"画面を閉じて、へとへとになるまでジムの周りを一緒に走る","win":[{"n":"rin","f":"happy","l":"casual","t":"心拍170…自分に何を怒っていたのか忘れました"}],"lose":[{"n":"nar","t":"リンは半周走ったところで木の根につまずいて転び、ひざをすりむいた"},{"n":"rin","f":"pout","l":"casual","t":"…今日は本当に私の日じゃありません"}]}},{"bg":"night","open":"リンは黒い手帳の最初のページを見せてくれた。十九歳のときの初試合の記録。2ラウンドでKOされた日だ","lines":[{"n":"rin","f":"sad","l":"casual","t":"あの試合の映像は一度も見ていません。もう五年になります"},{"n":"rin","f":"flustered","l":"casual","t":"…今夜は見たいです。あなたが一緒に座っていてくれるなら"}],"q":"リンが再生ボタンを押した。最初に映ったのは、赤コーナーに立つショートヘアの女の子","good":{"t":"最後まで一緒に見て、彼女がKOされる瞬間に手を握る","then":[{"n":"rin","f":"sad","l":"casual","t":"…泣くと思っていました。でも泣きませんでした。あの子には、作戦を立ててくれる人がいなかっただけです"},{"n":"rin","f":"happy","l":"casual","t":"今はもういるよ"}]},"bad":{"t":"悲しませたくなくて、別のものを見ようと誘う","then":[{"n":"rin","f":"pout","l":"casual","t":"…五年かけて心の準備をしてきたんです"},{"n":"nar","t":"リンは映像を止め、手帳を引き出しにしまった"}]},"bold":{"t":"あの試合を、別の選手のものとして分析させる","win":[{"n":"rin","f":"pout","l":"casual","t":"左ガードが下がっている、距離が遠すぎる、2ラウンドの作戦がない…"},{"n":"rin","f":"sad","l":"casual","t":"…この子は何も悪くありません。まだ、話を聞いてくれる人に出会っていなかっただけです"}],"lose":[{"n":"rin","f":"sad","l":"casual","t":"…できません。別の選手じゃないんです"},{"n":"nar","t":"リンはノートパソコンを閉じ、あなたは彼女が眠るまで隣に座っていた"}]}},{"bg":"camp","open":"リンに、バンコクの大学院のスポーツ科学博士課程の合格通知が届いた。お父さんから電話があり、長い沈黙のあと、お前がその道を選ぶなら、もう会社の話はしないと言った","lines":[{"n":"rin","f":"flustered","l":"casual","t":"ジムに来る前に出願していたんです。忘れていたくらいです"},{"n":"rin","f":"sad","l":"casual","t":"…行くなら、四年間バンコクに引っ越すことになります。あなたはどう思いますか"}],"q":"リンは手紙と黒い手帳を持ったまま、あなたを見ている","good":{"t":"やりたいことを選んでほしい、自分はいつでもここにいると言う","then":[{"n":"rin","f":"happy","l":"casual","t":"…もう通信制で申請しました。論文のテーマはこのジムです。あなたが私を止めるかどうか知りたかっただけです"},{"n":"rin","f":"happy","l":"casual","t":"止めないんですね。了解しました"}]},"bad":{"t":"行かないでほしいと頼む","then":[{"n":"rin","f":"sad","l":"casual","t":"…もともと行くつもりはありませんでした。でも、まず私が何をしたいのか聞いてほしかったです"},{"n":"nar","t":"その夜、リンはいつもより長くお父さんと電話で話した"}]},"bold":{"t":"このジムを論文のテーマにして、自分を被験者にすればいいと提案する","win":[{"n":"rin","f":"happy","l":"casual","t":"被験者一人では審査を通りません…でもそのテーマ、今朝もう提出しました"}],"lose":[{"n":"rin","f":"sad","l":"casual","t":"これは冗談じゃありません。私の人生の四年間です"},{"n":"nar","t":"リンは手紙をファイルにしまい、二日間一人で考えさせてほしいと言った"}]}},{"bg":"camp","open":"リンが黒い手帳をあなたの机に置き忘れていた。開いたままのページの見出しは「マネージャー：蓄積データ」。その下に小さな字で何十行も書いてある","lines":[{"n":"nar","t":"「コーヒーは一日三杯、ストレス時は四杯」・「大声で笑うのはクルー・デーンの冗談のときだけ」・「寝言でおじいさんを呼ぶ、2回目」"},{"n":"nar","t":"ページを読み終える前に、リンが戻ってきて入口で固まった"},{"n":"rin","f":"angry","l":"casual","t":"…それは私の個人的な手帳です！どこまで読みましたか！"}],"q":"リンは手帳を取り返してぎゅっと抱きしめた。耳から首まで真っ赤だ","good":{"t":"読んだことを謝り、コーヒーの行はぴったり正確だと言う","then":[{"n":"rin","f":"flustered","l":"casual","t":"…正確に決まっています。三か月数えたんですから"},{"n":"rin","f":"pout","l":"casual","t":"でも代わりに、私がまだ記録していないことを一つ教えてください"},{"n":"nar","t":"その夜、黒い手帳に一行増えた。ほかの行より大きな字で「マネージャー本人いわく、私の耳が赤くなるところが好き」"}]},"bad":{"t":"君はこっちのことを全部読めているのにずるいと言う","then":[{"n":"rin","f":"sad","l":"casual","t":"…あら探しのために記録しているんじゃありません。好きな人を理解する方法を、ほかに知らないから記録しているんです"},{"n":"nar","t":"二日後、あなたの机に小さな白い手帳が置いてあった。最初のページには「リン：蓄積データ（あなたも記録してください）」"}]},"bold":{"t":"ペンを取り、次の行を自分で書かせてほしいと頼む","win":[{"n":"nar","t":"リンは長いことためらってから手帳を差し出した。あなたは「マネージャーは、自分のことを全部記録してくれる人が好き」と書いた"},{"n":"rin","f":"flustered","l":"casual","t":"…このデータには出典がありません…でも消しません"}],"lose":[{"n":"rin","f":"pout","l":"casual","t":"だめです！この手帳は私一人で書くものです"},{"n":"nar","t":"でもあなたが背を向けたすきに、リンはこっそり「私の手帳に書こうとした、1回目」と書き足して、一人で笑っていた"}]}},{"bg":"camp","open":"リンが週末旅行のファイルを送ってきた。タブが三つ、宿の候補が七つ。あなたは短く「どこでもいいよ」と返した","lines":[{"n":"rin","f":"pout","l":"casual","t":"「どこでもいい」って、ファイルを開いていないということですよね"},{"n":"rin","f":"sad","l":"casual","t":"三晩かけて作ったんです…予定表を作るのが好きだからじゃありません。私たちの旅行を最高のものにしたかったからです"},{"n":"nar","t":"彼女は大きな音を立ててノートパソコンを閉じた"}],"q":"あなたのスマホの画面にはファイルが開いたままで、最初のタブは一度もスクロールされていない","good":{"t":"隣に座り、タブを一つずつ読んで、自分の行を一つ追加する","then":[{"n":"rin","f":"flustered","l":"casual","t":"あなたは私の表に「夜中の一時にサイウア（チェンマイソーセージ）を食べる」を追加しました…何の根拠もありません"},{"n":"nar","t":"でもその夜一時、先に立って店を探しに行ったのは彼女のほうだった"}]},"bad":{"t":"「だからどこでもいいって言ったじゃん」と繰り返す","then":[{"n":"rin","f":"sad","l":"casual","t":"…では中止にします"},{"n":"nar","t":"二日後、新しいファイルが届いた。ファイル名は「旅行・あなたが必ず読む版」。あなたは全部のタブを読んだ"}]},"bold":{"t":"今夜、自分版の予定表を作って勝負すると言う","win":[{"n":"nar","t":"朝になると、あなたの予定表は一行だけだった。「土日、一日じゅうリンと一緒」"},{"n":"rin","f":"flustered","l":"casual","t":"…詳細が一マスもありません…でも、今まで見た中で最高の予定表です"}],"lose":[{"n":"nar","t":"あなたの予定表は月曜から始まっていた。旅行は土日なのに"},{"n":"rin","f":"flustered","l":"casual","t":"これが、私が予定表を作る理由です…でもあなたのは取っておきます。月曜も一緒に行けるかもしれないので"}]}}],"ploy":[{"bg":"camp","open":"練習のあと、プロイが少し足を引きずっているのに気づいた。でも誰かが見ると、すぐに普通に歩き出す","lines":[{"n":"ploy","f":"pout","l":"casual","t":"ケガじゃない。足首のテーピングがゆるいだけ"},{"n":"ploy","f":"sad","l":"casual","t":"…黄金虎では、ケガを言った人は試合から外された。だから私は誰にも言ったことがない"}],"q":"プロイはベンチに座り、誰も見ていないと思ってこっそり足首をさすっている","good":{"t":"何も言わず、氷とバンテージをそばに置いておく","then":[{"n":"ploy","f":"flustered","l":"casual","t":"…ありがと。誰にも言わないでね"},{"n":"nar","t":"プロイは自分で足首を巻き、氷が溶けるまであなたをそばに座らせた"}]},"bad":{"t":"ほかのみんなにプロイがケガをしていると伝え、気にかけてもらう","then":[{"n":"ploy","f":"angry","l":"casual","t":"…ケガじゃないって言ったでしょ"},{"n":"nar","t":"プロイは証明するためにもう一時間練習を続け、足首はさらに腫れた"}]},"bold":{"t":"言い訳は聞かず、プロイを抱えて保健室へ運ぶ","win":[{"n":"ploy","f":"flustered","l":"casual","t":"お、降ろして！…いいよ、保健室ね。でも誰にも見られないようにして"}],"lose":[{"n":"ploy","f":"angry","l":"casual","t":"今すぐ降ろして！"},{"n":"nar","t":"プロイに腕を叩かれて降ろすしかなかった。彼女は足を引きずって一人で部屋へ戻った"}]}},{"bg":"river","open":"あなたはプロイに丸一日練習を休ませた。三年ぶりの休日だ","lines":[{"n":"ploy","f":"pout","l":"casual","t":"で、休みの日ってみんな何してるの"},{"n":"ploy","f":"flustered","l":"casual","t":"いつもどおり朝五時に起きて、山を半分駆け上がったところで今日は休みだって思い出した"}],"q":"プロイは腕を組んで、今日は何をするのかあなたが言うのを待っている","good":{"t":"午後はずっと、川沿いのカフェでただ座って過ごす","then":[{"n":"ploy","f":"happy","l":"casual","t":"…ただ座ってるだけでいいの？誰もタイムを計らない、誰も見てない"},{"n":"nar","t":"プロイは一時間椅子で眠ってしまった。寝顔は今まで見たことがないほど幼かった"}]},"bad":{"t":"郡のスタジアムにムエタイの試合を見に行く","then":[{"n":"ploy","f":"pout","l":"casual","t":"…これも私の仕事じゃん"},{"n":"nar","t":"プロイは最後の試合まで、全選手の弱点をメモし続けた"}]},"bold":{"t":"カラオケに連れていく","win":[{"n":"nar","t":"プロイが懐かしのルークトゥンを歌うと店が静まり返るほどうまく、そのまま七曲歌い続けた"},{"n":"ploy","f":"flustered","l":"casual","t":"…父さんが山を走らせるときによくかけてた曲。私が歌えるって、誰にも言わないでね"}],"lose":[{"n":"ploy","f":"pout","l":"casual","t":"私は歌わない"},{"n":"nar","t":"プロイは腕を組んで、あなたの音痴な歌を三曲聞き、帰りたいと言った"}]}},{"bg":"hill","open":"黄金虎の子ども三人が、夜明け前にこっそりジムの前までプロイに会いに来た。彼女がキャプテン時代に使っていたスタートの構えを教えてほしいという","lines":[{"n":"ploy","f":"sad","l":"casual","t":"あなたたち、ここに来ちゃだめでしょ。あっちにバレたら怒られるよ"},{"n":"ploy","f":"flustered","l":"casual","t":"…でもさっきの構え、全員肩が下がってた。誰が教えたの、これ"}],"q":"プロイは誰かの許可を待つように、あなたのほうを振り向いた","good":{"t":"毎朝ジムの裏庭を使って子どもたちを教えていいと言う","then":[{"n":"ploy","f":"happy","l":"casual","t":"…ありがと。ちゃんと正しく教えるよ。私が教わったみたいにじゃなくて"},{"n":"nar","t":"それからは毎朝、子どもが一人ずつ増えていった"}]},"bad":{"t":"もう彼女には関係ないことだと言い、子どもたちを帰らせる","then":[{"n":"ploy","f":"sad","l":"casual","t":"…そうだね"},{"n":"nar","t":"プロイは子どもたちが見えなくなるまで、その背中を見送った"}]},"bold":{"t":"プロイのお父さんがしていたように、子どもたちのタイムを計って山を駆け上がらせる","win":[{"n":"nar","t":"プロイはチョークを手に取り、三人の名前をタイム順に黒板に書いた。お父さんの黒板と同じように"},{"n":"ploy","f":"happy","l":"casual","t":"私の記録を破った子がいたら、自分の名前を消す…父さんが私にしてくれたみたいに"}],"lose":[{"n":"nar","t":"子ども二人が途中でばててしまい、プロイが二人とも背負って下りてくるはめになった"},{"n":"ploy","f":"pout","l":"casual","t":"この子たちはまだ準備ができてない。あなたもわかってるでしょ"}]}},{"bg":"camp","open":"プロイのお父さんがいつもどおり日曜の同じ時間に電話してきたが、今日はあなたと話したいという","lines":[{"n":"npc","who":"プロイの父","t":"娘はまだ山を駆け上がれているかね。毎週聞いているんだが、「大丈夫」としか答えないんだ"},{"n":"ploy","f":"flustered","l":"casual","t":"父さん！…答えなくていいからね"}],"q":"プロイは電話の横で顔を赤くして立っている","good":{"t":"プロイは毎朝走っていて、自分は一度も追いつけないとお父さんに言う","then":[{"n":"npc","who":"プロイの父","t":"はは、いいぞ。うちの娘はそうでなくちゃな"},{"n":"ploy","f":"happy","l":"casual","t":"…父さんが笑った。一年以上、父さんの笑い声を聞いてなかった"}]},"bad":{"t":"プロイは少し休んだほうがいいとお父さんに言う","then":[{"n":"npc","who":"プロイの父","t":"ボクサーは休まん"},{"n":"ploy","f":"pout","l":"casual","t":"…ほらね、答えなくていいって言ったのに"}]},"bold":{"t":"お父さんの若いころと同じタイムで山を駆け上がってみせると挑む","win":[{"n":"npc","who":"プロイの父","t":"いい度胸だ！コラートに来たら、わしがタイムを計ってやる"},{"n":"ploy","f":"happy","l":"casual","t":"…父さんがあなたを家に誘った。私、まだ誰も家に連れていったことないのに"}],"lose":[{"n":"npc","who":"プロイの父","t":"わしのタイムは誰にも出せんよ。うちの娘以外はな"},{"n":"nar","t":"電話が切れた。プロイは笑いをこらえて肩を震わせている"}]}},{"bg":"night","open":"ある夜、プロイはジムの裏のベンチであなたの肩にもたれ、自信なさそうに小さな声で言った","lines":[{"n":"ploy","f":"sad","l":"casual","t":"私はずっとみんなの姉貴分だった。キャプテン、一番上のお姉さん、泣かない人"},{"n":"ploy","f":"flustered","l":"casual","t":"…たまには、誰かに面倒を見てほしいって思うこともある。一晩だけでいいから"}],"q":"プロイはあなたの顔を見ようとせず、あなたがどうするか待っている","good":{"t":"ひざまくらをして、何の話でもないおとぎ話を聞かせる","then":[{"n":"ploy","f":"happy","l":"casual","t":"…何それ、終わりがないし、誰も勝たないおとぎ話"},{"n":"nar","t":"プロイはお話が終わる前に眠ってしまった。手はまだあなたのシャツの裾を握っていた"}]},"bad":{"t":"プロイはもう十分最高のお姉さんだと言う","then":[{"n":"ploy","f":"flustered","l":"casual","t":"…ありがと"},{"n":"nar","t":"プロイは背筋を伸ばし、いつもの姉貴分に戻った"}]},"bold":{"t":"「先輩」をつけずに、ただ名前で呼ぶ","win":[{"n":"ploy","f":"flustered","l":"casual","t":"…もう一回言って"},{"n":"nar","t":"その夜、あなたは十回以上彼女の名前を呼び、彼女はそのたびに顔を赤くした"}],"lose":[{"n":"ploy","f":"happy","l":"casual","t":"はは、なんか後輩を呼んでるみたい"},{"n":"nar","t":"プロイは笑い、立ち上がってまた姉貴分に戻った"}]}},{"bg":"night","open":"夜中の一時。事務所の明かりがまだついている。あなたが積み上げておいた税金の書類や領収書の山を、プロイが記入していた。もう半分以上終わっている","lines":[{"n":"ploy","f":"happy","l":"casual","t":"疲れてそうだったから手伝った。お礼はいらない"},{"n":"nar","t":"あなたは思ったより大きな声で「僕の分まで全部背負わなくていいんだよ」と言ってしまった"},{"n":"ploy","f":"sad","l":"casual","t":"…やりすぎた？私、人を助けずに好きでいる方法がわからないの"}],"q":"プロイはペンを置いた。手はまだ最後の一枚を押さえている","good":{"t":"山を半分に分ける。こっちが君の分、こっちが僕の分。一緒に終わらせて、何か食べに行こう","then":[{"n":"ploy","f":"happy","l":"casual","t":"…分担する。そんなこと考えたこともなかった"},{"n":"nar","t":"二時半に書類が終わり、二人は開いたばかりの朝市の店でおかゆを食べた"}]},"bad":{"t":"書類の山を全部取り返し、もう寝てと言う","then":[{"n":"ploy","f":"sad","l":"casual","t":"…わかった"},{"n":"nar","t":"朝、書類の山にメモが貼ってあった。「14番の欄、記入ミスしてるよ。触ってないから。言っただけ」"}]},"bold":{"t":"書類の山を机の下に隠し、プロイをナイトマーケットに連れ出す","win":[{"n":"ploy","f":"flustered","l":"casual","t":"今夜中の一時だよ！…ソーセージ二本ね"},{"n":"nar","t":"その夜、書類は一枚も進まなかった。でもプロイはこの一か月で初めて、三時前に眠った"}],"lose":[{"n":"ploy","f":"pout","l":"casual","t":"締め切りは明日の朝だよ"},{"n":"nar","t":"結局二人で戻って朝まで記入した。あなたが数字を書き、プロイがサインした"}]}},{"bg":"camp","open":"朝五時。プロイが十二日連続であなたの部屋のドアをノックした。ランニングウェアを着て、あなたの靴ひもまで結んである。あなたは毛布を頭からかぶった","lines":[{"n":"ploy","f":"pout","l":"casual","t":"昨日、もっと体力つけたいって言ってなかった？"},{"n":"nar","t":"あなたは思わず「僕は君のジムの選手じゃないんだよ」と口にした"},{"n":"ploy","f":"sad","l":"casual","t":"…父さんと同じことしてるよね、私。父さんも毎日朝五時にこうやって起こしてきた"}],"q":"プロイの足音が練習場のほうへ遠ざかっていく","good":{"t":"追いかけて、走るのは週三日、残りの四日はゆっくり歩いて一緒に朝ごはんを食べに行こうと頼む","then":[{"n":"ploy","f":"happy","l":"casual","t":"歩いて朝ごはん…それって練習に入る？"},{"n":"nar","t":"歩く日は、本人は認めないけれど、プロイが一週間で一番好きな日になった"}]},"bad":{"t":"二度寝する","then":[{"n":"nar","t":"翌朝はノックの音がしなかった。ドアの前にショウガ湯の水筒と、「もう起こさない」というメモがあるだけだった"},{"n":"ploy","f":"sad","l":"casual","t":"…走りたくなったら言ってね。待ってるから"}]},"bold":{"t":"翌日、四時半にこちらから先にプロイの部屋のドアをノックする","win":[{"n":"ploy","f":"flustered","l":"casual","t":"…四時半！誰かに起こされたの、生まれて初めて"},{"n":"nar","t":"彼女は笑いすぎて階段に座りこみ、あなたが追いつけるようにいつもの半分の速さで走った"}],"lose":[{"n":"nar","t":"プロイがランニングウェアで汗だくのままドアを開けた。もう一周走って戻ってきたところだ"},{"n":"ploy","f":"happy","l":"casual","t":"四時半じゃ私にはまだ遅いよ…でもかわいいね。二周目行こう"}]}}],"fah":[{"bg":"farm","open":"夕暮れ時、ファーのおばあちゃんのバイクが田舎道の真ん中でエンストした。一番近い修理屋まで三キロある","lines":[{"n":"fah","f":"angry","l":"casual","t":"なんで今止まるの！おばあちゃんが三十年乗ってて、一度も途中で止まったことないのに！"},{"n":"fah","f":"sad","l":"casual","t":"…それとも、ファーじゃなくておばあちゃんに乗ってほしいのかな"}],"q":"ファーはタイヤを軽く蹴り、あなたのほうを振り向いた","good":{"t":"一緒にバイクを押して一番近い修理屋まで行く","then":[{"n":"fah","f":"happy","l":"casual","t":"あんたと三キロ押すの、思ったほど悪くないね"},{"n":"nar","t":"修理屋は、郡で見た中で一番手入れの行き届いたバイクだと言った。ファーは帰り道ずっと笑顔だった"}]},"bad":{"t":"置いていって車を呼ぼうと言う","then":[{"n":"fah","f":"angry","l":"casual","t":"おばあちゃんのバイクを田んぼの真ん中に置いてく！？ありえない！"},{"n":"nar","t":"ファーは一人でバイクを押していき、あなたは少し離れてついていった"}]},"bold":{"t":"修理の動画を見て、その場で自分で直してみる","win":[{"n":"nar","t":"三本目のナットを締めると、エンジンがかかり、田んぼじゅうに音が響いた"},{"n":"fah","f":"happy","l":"casual","t":"あんた直せたじゃん！…おばあちゃん、絶対あんたのこと気に入るよ。あきらめない人が好きだから"}],"lose":[{"n":"nar","t":"あなたは違うナットを締めてしまい、エンジンオイルが漏れて二人ともズボンが汚れた"},{"n":"fah","f":"pout","l":"casual","t":"修理屋まで押してこう。それと、もうおばあちゃんのバイクに触らないで"}]}},{"bg":"night","open":"雨の夜、ファーがあなたの部屋のドアをノックした。レインコートの中で、びしょ濡れの子猫がか細く鳴いている","lines":[{"n":"fah","f":"flustered","l":"casual","t":"橋の下で見つけたの。置いてけないでしょ！こんな雨なのに！"},{"n":"fah","f":"sad","l":"casual","t":"…ファーが小さいころも、こんな雨の夜に置いていかないでくれた人がいたの"}],"q":"子猫はファーの服の中にもぐりこみ、ファーはあなたのほうを振り向いた","good":{"t":"ファーに名前をつけさせる","then":[{"n":"fah","f":"happy","l":"casual","t":"「スア（虎）」にする。小さくても自分を守れなきゃ。おばあちゃんが言ってたみたいに"},{"n":"nar","t":"その夜ファーが送ってきた猫のスタンプには、初めて本物の写真が添えられていた"}]},"bad":{"t":"飼えないからお寺に預けようと言う","then":[{"n":"fah","f":"angry","l":"casual","t":"あんた、ファーを置いてった人と同じこと言ってる！"},{"n":"nar","t":"ファーは子猫を抱いて部屋に戻り、二日間あなたのチャットに返事をしなかった"}]},"bold":{"t":"「ソーセージ」という名前を提案する","win":[{"n":"fah","f":"happy","l":"casual","t":"あはははは！「ソーセージ」！おばあちゃん絶対笑う！いいよ！それにする！"}],"lose":[{"n":"fah","f":"angry","l":"casual","t":"猫に食べ物の名前つける気！？誰かに食べられちゃうじゃん！"},{"n":"nar","t":"ファーは自分で「スア」と名づけ、一晩じゅうあなたに抱っこさせなかった"}]}},{"bg":"kitchen","open":"ファーはおばあちゃんのレシピでソーセージを一から作ってみた。既製の腸詰めは使わない。ジムの台所のテーブルじゅうがぐちゃぐちゃだ","lines":[{"n":"fah","f":"angry","l":"casual","t":"なんで全部破れるの！おばあちゃんは一度に百本作っても一本も破れなかったのに！"},{"n":"fah","f":"sad","l":"casual","t":"ファー、おばあちゃんが作るのは一生見てきたのに、自分でやったことは一度もなかった"}],"q":"ファーは一番破れが少ないソーセージを差し出して、味見させてきた","good":{"t":"ファーが覚えているレシピを一つずつ書き留めるのを手伝う","then":[{"n":"fah","f":"happy","l":"casual","t":"ニンニクはもっと多く！それにおばあちゃんは一日天日干ししてた！すっかり忘れてた！"},{"n":"nar","t":"二回目もまだ同じ味じゃないが、近づいた。ファーはレシピ帳を枕の下にしまった"}]},"bad":{"t":"既製品のソーセージを買えばいいと言う","then":[{"n":"fah","f":"angry","l":"casual","t":"それじゃおばあちゃんのじゃない！"},{"n":"nar","t":"ファーはあなたにエプロンを投げつけ、夜中まで一人で作り続けた"}]},"bold":{"t":"味見して、まだおばあちゃんの味とは違うと正直に言う","win":[{"n":"fah","f":"happy","l":"casual","t":"そう！まだ違う！あんた舌がいいじゃん！じゃあ毎回味見手伝って！"}],"lose":[{"n":"fah","f":"angry","l":"casual","t":"わかってる！言わなくていい！自分で作ってみなよ！"},{"n":"nar","t":"ファーはコンロの火を消し、台所を出ていった"}]}},{"bg":"temple","open":"おばあちゃんは、ファーにお守りとしてルアンターの油のサクヤン（刺青）を入れてほしいと願っていた。墨を使わず薬草の油で彫るので、彫り終わっても模様は見えない。ファーはルアンターと約束していたが、僧房の扉の前で体が固まっていた","lines":[{"n":"fah","f":"flustered","l":"casual","t":"…ファー、針が怖いわけじゃないからね！"},{"n":"fah","f":"sad","l":"casual","t":"初めて虎を彫ったとき、おばあちゃんがずっと手を握っててくれたの…今回はおばあちゃん、ひざが悪くて来られない"}],"q":"ファーは手を半分差し出し、引っこめた","good":{"t":"彫っているあいだ、ずっと彼女の手を握っている","then":[{"n":"fah","f":"happy","l":"casual","t":"あんたの手、おばあちゃんより大きいけど、同じくらいあったかい"},{"n":"nar","t":"ルアンターは、彫られる人がまったく動かなかったので、今回は全部の線をきちんと入れられたと言った"},{"n":"fah","f":"flustered","l":"casual","t":"一本の線も見えないけど、ファーはここにあるってわかってる"}]},"bad":{"t":"痛がるファーの顔を動画に撮ってからかう","then":[{"n":"fah","f":"angry","l":"casual","t":"今すぐ消して！"},{"n":"nar","t":"ファーが暴れて、ルアンターは途中で手を止めるしかなかった"}]},"bold":{"t":"彫っているあいだ、ずっと冗談を言い続ける","win":[{"n":"fah","f":"happy","l":"casual","t":"あはは、やめて！笑いすぎて痛いの忘れた！"},{"n":"nar","t":"ルアンターは二人を叱ったが、こっそり笑っていた"}],"lose":[{"n":"fah","f":"angry","l":"casual","t":"しゃべるのやめて！サクヤンが曲がっちゃう！"},{"n":"nar","t":"ルアンターにあなたは外で待つよう追い出された"}]}},{"bg":"camp","open":"大一番の前、ファーが対戦相手の統計ファイルを持ってやってきた。借金でも頼むような顔をしている","lines":[{"n":"fah","f":"flustered","l":"casual","t":"…この数字の読み方、教えて。ファー、誰かに助けてって頼んだことないんだからね。これが初めて"},{"n":"fah","f":"pout","l":"casual","t":"リンに聞かないのは…あんたに教えてほしいから。ほかに理由なんかない！"}],"q":"ファーはファイルを差し出し、目を合わせようとしない","good":{"t":"数字の代わりにソーセージを使って、少しずつ教える","then":[{"n":"fah","f":"happy","l":"casual","t":"ジャブ六十ソーセージ、蹴られたのが三ソーセージ！わかった！なんでリンはこうやって教えてくれないの！"},{"n":"nar","t":"その夜ファーは、初めてファイルを最後まで読んだ"}]},"bad":{"t":"リンのほうが詳しいからリンに聞いてと言う","then":[{"n":"fah","f":"sad","l":"casual","t":"…いいよ。もうあんたには何も頼まない"},{"n":"nar","t":"ファーはファイルを机に置いて出ていった"}]},"bold":{"t":"いつもどおり心で戦えばいい、数字のことは自分が見ると言う","win":[{"n":"fah","f":"flustered","l":"casual","t":"…それが聞きたかったの。数字なんか読みたくなかった。見ててくれる人がいるってわかればよかったの"}],"lose":[{"n":"fah","f":"angry","l":"casual","t":"ファーがわざわざ教えてって頼みに来たのに！ファーにはできないと思ってるの！"},{"n":"nar","t":"ファーはファイルをひったくり、一人で読みに行った"}]}},{"bg":"camp","open":"古いデニムジャケットが見つからない。するとファーが平然と言った。「ああ、あのボロボロのやつ？お寺の寄付箱に入れたよ」","lines":[{"n":"nar","t":"あなたは長いこと黙り、それはチャイじいさんのジャケットだと言った"},{"n":"fah","f":"angry","l":"casual","t":"だってファー知らなかったんだもん！あんなに破れてたら、大事なものだなんて誰がわかるの！"},{"n":"fah","f":"sad","l":"casual","t":"…ファー、あんたの大事なもの、なくしちゃったんだね"}],"q":"ファーは唇をかみ、床を見つめている","good":{"t":"一緒にお寺へ探しに行こうと誘う","then":[{"n":"nar","t":"二人は一時間かけて寄付の服の山をかき分け、ついにファーがジャケットを引っぱり出して、トロフィーのように掲げた"},{"n":"fah","f":"flustered","l":"casual","t":"ポケットが破れてる。ファーが縫ってあげる。おばあちゃんに教わったの…ファーが裁縫できるって誰にも言わないでよ"}]},"bad":{"t":"なんで先に聞かなかったんだと強い口調で問いつめる","then":[{"n":"fah","f":"angry","l":"casual","t":"だから知らなかったって言ってるじゃん！"},{"n":"nar","t":"ファーは走って出ていき、夜九時に泥だらけで戻ってきた。手にはあのジャケットがあった"},{"n":"fah","f":"sad","l":"casual","t":"…一人で山を全部ひっくり返して探した。ごめんね"}]},"bold":{"t":"じゃあ償いとして、それを着て僕とデートしてと言う","win":[{"n":"fah","f":"flustered","l":"casual","t":"はぁ！？…着てやるよ！大きすぎて、ファーが丸ごと埋もれちゃうじゃん！"},{"n":"nar","t":"でもその夜、ファーはソーセージを食べるときでさえジャケットを脱がなかった"}],"lose":[{"n":"fah","f":"sad","l":"casual","t":"ふざけないで。大事なものだってファーにもわかってる"},{"n":"nar","t":"その夜、ファーはあなたと一緒にお寺の服の山をかき分けて見つけ出し、帰り道はずっと黙っていた。ジムの前に着いてやっと手をつないだ"}]}},{"bg":"night","open":"土砂降りの中、ファーはおばあちゃんのバイクで市場から戻ってきた。そのスピードに、ジムの前に立つあなたは肝が冷えた","lines":[{"n":"nar","t":"あなたは、雨の中でこんな運転は危ないと言った"},{"n":"fah","f":"angry","l":"casual","t":"あんたはファーのおばあちゃんじゃないでしょ！ファーは十三から乗ってるの！"},{"n":"fah","f":"pout","l":"casual","t":"おばあちゃんだってあんたほど文句言わないよ"}],"q":"ファーは腕を組んで立っている。銀色の髪から雨のしずくが落ちる","good":{"t":"次の買い出しは、ゆっくり走ってあなたを後ろに乗せてほしいと頼む","then":[{"n":"fah","f":"flustered","l":"casual","t":"…いいよ。でもファー、ゆっくり走るの苦手だからね。文句禁止、しがみつきすぎるのも禁止"},{"n":"nar","t":"その日、ファーは人生で一番ゆっくり走った。歩いている人にまで抜かれたが、一言も文句を言わなかった"}]},"bad":{"t":"バイクの鍵を取り上げる","then":[{"n":"fah","f":"angry","l":"casual","t":"返して！"},{"n":"nar","t":"翌日ファーは、バイクなんかいらないと証明するために雨の中三キロ歩いて市場へ行き、帰ってきてから一晩じゅうくしゃみをしていた"},{"n":"fah","f":"pout","l":"casual","t":"…ハックション！…あんたのせいじゃないから！"}]},"bold":{"t":"市場まで自転車競走を挑む。負けたほうは一か月ゆっくり運転","win":[{"n":"nar","t":"ファーが笑いすぎてこげなくなり、あなたの圧勝だった"},{"n":"fah","f":"pout","l":"casual","t":"いいよ、一か月ゆっくり。でも来月また勝負だからね！"}],"lose":[{"n":"nar","t":"ファーはあなたを置き去りにして、背中も見えないほど遠くへ行ってしまった"},{"n":"fah","f":"happy","l":"casual","t":"ファーの勝ち！…でもあんたがそんなに息切れしてるなら、ゆっくり走ってあげてもいいよ。あんたのためじゃないからね！"}]}}]};
const LV_CARE={"kati":{"bg":"night","open":"あなたは熱で起き上がれなくなった。カティが熱いおかゆの器を持ってベッドの横に座った","lines":[{"n":"kati","f":"happy","l":"casual","t":"おじいちゃんのレシピのおかゆです。ショウガたっぷり。わたしが具合悪いとき、おじいちゃんはいつもこうやって作ってくれたんです"},{"n":"nar","t":"あなたはかすれた声で、子どものころおじいさんが自分にも同じものを作ってくれたと言った"},{"n":"kati","f":"happy","l":"casual","t":"じゃあわたしたち、ずっと同じレシピのおかゆを食べてきた、おじいちゃんの孫同士ですね"}],"a":{"t":"カティに、眠るまでおじいさんの話をしてもらう","then":[{"n":"nar","t":"カティはおじいちゃんがグローブを値切った話を三十分した。話が終わる前に、あなたは眠ってしまった"},{"n":"nar","t":"朝、彼女はベッドの横の椅子で眠っていた。手にはまだ濡れタオルを持っている"}]},"b":{"t":"うつるから練習に行ってとカティに言う","then":[{"n":"kati","f":"pout","l":"casual","t":"熱なんか、わたしにうつる勇気ありませんよ。わたしのほうが強いですから"},{"n":"nar","t":"彼女は本当に練習に行ったが、一時間ごとに熱を測りに戻ってきた。今日のサンドバッグの名前は「熱」だと報告しながら"}]},"close":"三日後に熱は下がり、今度はカティが風邪をひいた。今回はあなたがおじいさんのレシピのおかゆを作った"},"mali":{"bg":"night","open":"真夜中。あなたはまだジムの帳簿をつけていた。目が閉じそうになったとき、カノムクロックの香りが部屋に漂ってきた","lines":[{"n":"mali","f":"happy","l":"casual","t":"デーンおばさんのかまど、こっそり借りてきました。夜遅くまで働く人には甘いものが必要です"},{"n":"nar","t":"あなたは請求書の山にため息をつき、おじいさんはどうやってジム全体を切り盛りしていたんだろう、自分は帳簿一冊でも手に負えないのに、とこぼした"},{"n":"mali","f":"flustered","l":"casual","t":"おじいさんも一人でジムを見てたわけじゃないですよ。クルー・デーンがいて、デーンおばさんが手伝ってた…今はあなたにはマリがいるじゃないですか～"}],"a":{"t":"カノムクロックを食べるあいだ、マリに肩をもんでもらう","then":[{"n":"mali","f":"happy","l":"casual","t":"肩、サンドバッグみたいにカチカチです。家にいたころ、マリは毎晩お母さんの肩をもんでたんです。マリの手、上手でしょ"},{"n":"nar","t":"帳簿の最後のページはまだ終わっていなかったが、あなたは机で眠ってしまった。マリの毛布がかけられていた"}]},"b":{"t":"マリを誘って、一緒に数字を合計する","then":[{"n":"mali","f":"flustered","l":"casual","t":"マリ、足し算遅いですよ。でも正確です"},{"n":"nar","t":"帳簿は夜中の二時に終わった。マリは自分で足した数字の横に、全部星を描いていた"}]},"close":"その朝、クルー・デーンは事務所にデーンおばさんのカノムクロックのかまどがあるのを見つけたが、見なかったふりをした"},"rin":{"bg":"camp","open":"一日じゅう画面に向かっていた。水道代、電気代、選手の交通費。数字が合わない。リンがやってきて、黙ってあなたのノートパソコンを閉じた","lines":[{"n":"rin","f":"pout","l":"casual","t":"今日はもう十四時間働いています。私が数えました"},{"n":"nar","t":"じいちゃんが四十年支えてきたジムを、自分の代で倒すわけにはいかない、とあなたは言う"},{"n":"rin","f":"sad","l":"casual","t":"おじいさんはあなたを病気にさせるためにジムを遺したんじゃありません。クルー・デーンの話では、亡くなる前におじいさんは一言だけ言い残したそうです。「孫がごはんを忘れるほど働かないようにしてくれ」"}],"a":{"t":"リンに連れられてごはんを食べ、帰って寝る","then":[{"n":"nar","t":"リンはあなたに二皿注文し、食べ終わるまで見張っていた"},{"n":"rin","f":"flustered","l":"casual","t":"数字は明日もあります。でもあなたもいなきゃいけません。そっちのほうが大事です"}]},"b":{"t":"三十分だけ数字を見てほしい、そのあとはやめると約束する","then":[{"n":"nar","t":"リンは十分で間違いを見つけた。あなたは一桁記入ミスをしていた"},{"n":"rin","f":"happy","l":"casual","t":"残り二十分です。アイスを食べるのにちょうどいいです。店は予約しておきました"}]},"close":"その夜リンは、あなたのスマホに二時間ごとのアラームを設定した。アラーム名は「起きて水を飲む」"},"ploy":{"bg":"night","open":"チャイじいさんの命日の夜。あなたは暗いジムで、おじいさんが壁にかけた古いグローブを見つめていた。プロイが何も聞かずに隣に座った","lines":[{"n":"ploy","f":"sad","l":"casual","t":"十五歳のとき、おじいさんが私を誘ってくれた手紙。まだ誰にも読ませたことがない"},{"n":"ploy","f":"sad","l":"casual","t":"ジムのことが長々と書いてあって、その中に一行。「昔は毎年夏になると、うちの孫がバンコクから来て、子どもたちのミットを持ってくれたもんだ。自分は一発も打てないくせにな」"},{"n":"ploy","f":"happy","l":"casual","t":"十年以上その行を読んできたけど、ミットもまともに持てなかったその子があなただったって、今年やっと知った"}],"a":{"t":"プロイの手を握らせてもらい、そのまま黙って一緒に座っている","then":[{"n":"nar","t":"二人は外の街灯が消えるまでそうしていた。プロイは一度も手を離さなかった"},{"n":"ploy","f":"flustered","l":"casual","t":"おじいさんも思わなかっただろうね。ミットも持てなかったあの子が、いつかここで私の手を握ってるなんて"}]},"b":{"t":"プロイを誘って明かりをつけ、おじいさんに教わったとおりにミット打ちをしてみせる","then":[{"n":"nar","t":"あなたがミットを持ち、プロイが蹴る。おじいさんがいたころのように、音がジムに響いた"},{"n":"ploy","f":"happy","l":"casual","t":"今はちゃんと持てるじゃん。左ひじを少し傾けるとこ、おじいさんにそっくり"}]},"close":"翌日、プロイはあの手紙を額に入れ、おじいさんのグローブの隣にかけた"},"fah":{"bg":"camp","open":"地方のリングから雨に濡れて帰ってきたあなたは、朝になると高熱を出していた。ファーがノックもせずに入ってきた。手には水筒と、ビデオ通話中のスマホ","lines":[{"n":"npc","who":"ファーのおばあちゃん","t":"レモングラス入りのショウガ湯を作ってあげなさい。それからヤードム（塗り薬）を首の後ろに塗ってあげるのよ"},{"n":"fah","f":"angry","l":"casual","t":"わかってるよ、おばあちゃん！…あんた、ファーの顔見ないで！おばあちゃんに無理やり来させられたんだから！"},{"n":"fah","f":"flustered","l":"casual","t":"…ファーが病気のとき、おばあちゃんがいつもこうしてくれたの。ファーはそれを続けてるだけ。心配してるわけじゃないから"}],"a":{"t":"熱が下がるまでいてほしいとファーに頼む","then":[{"n":"fah","f":"flustered","l":"casual","t":"…いいよ。でもファーはゲームしてるだけ。看病しに来たんじゃないから"},{"n":"nar","t":"三十分ごとに、ファーはあなたの額に手を当て、それからとっくに電源の切れたゲーム画面に慌てて目を戻した"}]},"b":{"t":"おばあちゃんに、ファーは思ったより看病がうまいと伝える","then":[{"n":"npc","who":"ファーのおばあちゃん","t":"子どものころから上手なのよ。おばあちゃんが病気のとき、一か月ずっと看てくれたんだから"},{"n":"fah","f":"angry","l":"casual","t":"おばあちゃん！言わなくていい！…もう切るからね！"}]},"close":"熱は夕方に下がった。ファーはヤードムを枕元に置いていった。ふたにマジックで「ファーの。なくすの禁止」と書いてある"}};
const MS_NOTE={"win":"よく言った！効いた","lose":"踏みこみすぎた…今回は効かなかった"};
/* v1.91.4 two-timing route: G.hm = members of the harem (a team where every pair accepted each other) · everyone else you see is still two-timing
   pair understanding G.pairU[pairKey] 0–100 grows through spats, clashes and the Valentine ring · G.pairSt[pairKey] 0..3 (3 = accepted) */
/* v1.91.26 (Man): the harem team is capped to the first five heroines. Anyone who joins the camp later (the regional champions)
   can be loved one-on-one, or seen alongside the team (two-timing), but never joins the team itself. */
const HM_IDS=["kati","mali","rin","ploy","fah"];
const hmOK=k=>HM_IDS.includes(k);
const hmList=G=>{const P=partners(G).filter(hmOK);if(G.hm)return G.hm.filter(k=>P.includes(k));return G.harem?P:[];};
const inHm=(G,id)=>hmList(G).includes(id);
const hmOut=G=>{const H=hmList(G);return partners(G).filter(k=>!H.includes(k));};
function hmSet(G,L){L=[...new Set(L)].filter(k=>hmOK(k)&&isPartner(G,k));if(L.length>=2){if(!G.harem||G.haremAbs==null)G.haremAbs=absWeek(G);G.hm=L;G.harem=true;}else{G.hm=[];G.harem=false;}}
const pairU=(G,a,b)=>(G.pairU||{})[pairKey(a,b)]||0;
const pairSt=(G,a,b)=>(G.pairSt||{})[pairKey(a,b)]||0;
function addU(G,a,b,n){if(!a||!b||a===b)return;const k=pairKey(a,b);G.pairU=G.pairU||{};G.pairU[k]=Math.max(0,Math.min(100,(G.pairU[k]||0)+n));}
const outPairs=G=>{const P=lvPresent(G),o=[];for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++)if(!(inHm(G,P[i])&&inHm(G,P[j])))o.push([P[i],P[j]]);return o;};
/* Valentine ring: the two closest who have not both joined the team */
const valPair=(G,L)=>{for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++)if(!(inHm(G,L[i])&&inHm(G,L[j])))return [L[i],L[j]];return L.slice(0,2);};
const PT_NEED=[15,45,75];
/* v1.91.4: the last talk waits until the pair was caught together on Valentine's and has fought at least twice (spats + the ring) */
const pairF=(G,a,b)=>(G.pairF||{})[pairKey(a,b)]||0;
const pairV=(G,a,b)=>(G.pairV||{})[pairKey(a,b)]||0;
const addF=(G,a,b)=>{const k=pairKey(a,b);G.pairF=G.pairF||{};G.pairF[k]=(G.pairF[k]||0)+1;};
const ptReady=(G,a,b)=>{const st=pairSt(G,a,b);return st<3&&pairU(G,a,b)>=PT_NEED[st]&&(st<2||(pairV(G,a,b)>=PT_CATCH&&pairF(G,a,b)>=PT_FIGHTS));};
let PT_FIGHTS=2,PT_CATCH=2;
const ptPairs=G=>outPairs(G).filter(([a,b])=>ptReady(G,a,b)&&PAIR_TALK[pairKey(a,b)]).sort((x,y)=>pairU(G,y[0],y[1])-pairU(G,x[0],x[1]));
function ptSteps(G){const [a,b]=ptPairs(G)[0]||[];if(!a)return [];const k=pairKey(a,b),st=pairSt(G,a,b),D=PAIR_TALK[k][st];G.ptAbs=absWeek(G);
  const L=x=>({...x,...(x.n!=="nar"?{with:x.n===a?b:a}:{})});
  const good={t:D.good.t,fx:G2=>{G2.pairSt=G2.pairSt||{};G2.pairSt[k]=st+1;addU(G2,a,b,10);add(G2,a,"bond",2);add(G2,b,"bond",2);},then:[...D.good.then.map(L),{n:"nar",t:st+1>=3?PT_NOTE.accept:PT_NOTE.st_up}]};
  const bad={t:D.bad.t,fx:G2=>{if(st>=2)addU(G2,a,b,-25);else{G2.pairSt=G2.pairSt||{};G2.pairSt[k]=st+1;addU(G2,a,b,-5);}},then:[...D.bad.then.map(L),{n:"nar",t:st>=2?PT_NOTE.st_down:PT_NOTE.st_up}]};
  const win=lvRoll(G,23)<.5,bold=D.bold?{t:D.bold.t,bold:1,fx:G2=>{G2.pairSt=G2.pairSt||{};if(win){G2.pairSt[k]=st+1;addU(G2,a,b,15);add(G2,a,"bond",3);add(G2,b,"bond",3);}else if(st>=2)addU(G2,a,b,-15);else{G2.pairSt[k]=st+1;addU(G2,a,b,-5);}},
    then:[...(win?D.bold.win:D.bold.lose).map(L),{n:"nar",t:win?(st+1>=3?PT_NOTE.accept:PT_NOTE.bold_win):(st>=2?PT_NOTE.bold_lose:PT_NOTE.st_up)}]}:null;
  good.ok=1;const O=[good,bad,...(bold?[bold]:[])],r=lvRoll(G,17),sh=O.map((o,i)=>[o,(i*7+Math.floor(r*97))%O.length]).sort((x,y)=>x[1]-y[1]||O.indexOf(x[0])-O.indexOf(y[0])).map(x=>x[0]);
  return [{n:"nar",bg:"camp",t:D.open},...D.lines.map(L),{n:"nar",t:D.q},{choice:sh},...(D.close?[{n:"nar",t:D.close}]:[])];}
/* who can join: with no team yet, an accepted pair forms it · otherwise someone accepted by every member */
const hmJoinable=G=>{if(absWeek(G)-(G.hjNo??-99)<((G.hjNoN||0)>=2?26:13))return null;const H=hmList(G),O=hmOut(G).filter(k=>hmOK(k)&&!isAway(G,k));if(H.length<2){for(let i=0;i<O.length;i++)for(let j=i+1;j<O.length;j++)if(pairSt(G,O[i],O[j])>=3)return {form:[O[i],O[j]]};return null;}
  if(H.some(k=>isAway(G,k)))return null;const n=O.find(k=>H.every(h=>pairSt(G,k,h)>=3));return n?{join:n}:null;};
function hmJoinSteps(G){const J=hmJoinable(G);if(!J)return [];const no=(F)=>({t:F.no,fx:G2=>{G2.hjNo=absWeek(G2);G2.hjNoN=(G2.hjNoN||0)+1;},then:[{n:"nar",t:F.no_r},{n:"nar",t:F.no_note}]});
  if(J.form){const [a,b]=J.form,F=HM_FORM,ok=G2=>{hmSet(G2,[a,b]);};return [{n:"nar",bg:"market",t:F.open},{n:a,f:"flustered",l:"casual",t:F.say[a],with:b},{n:b,f:"flustered",l:"casual",t:F.say[b],with:a},{n:"nar",t:F.q},
    {choice:[{t:F.yes,fx:ok,then:[{n:"nar",t:F.yes_r},{n:"nar",t:F.note}]},{t:F.shy,fx:ok,then:[{n:"nar",t:F.shy_r},{n:"nar",t:F.note}]},no(F)]}];}
  const n=J.join,F=HM_JOIN,H=hmList(G).filter(k=>!isAway(G,k)),sz=Math.min(5,Math.max(3,H.length+1)),V=F.v[sz],bg={3:"river",4:"fair",5:"night"}[sz];
  const ok=G2=>{hmSet(G2,[...hmList(G2),n]);hmList(G2).forEach(k=>add(G2,k,"trust",2));};
  return [{n:"nar",bg,t:V.open},{n,f:"flustered",l:"casual",t:F.newbie[n]},...H.map(k=>({n:k,f:"happy",l:"casual",t:F.welcome[sz][k],with:n})),{n:"nar",t:F.q},
    {choice:[{t:F.yes,fx:ok,then:[{n:"nar",t:V.yes_r},{n:"nar",t:F.note}]},{t:F.shy,fx:ok,then:[{n:"nar",t:F.shy_r},{n:"nar",t:F.note}]},no(F)]}];}
/* v1.91.4: silly squabbles for pairs that already accepted each other (same team, accepted, or both maxed and done fighting) — no closeness lost */
const sillyPairs=G=>{const P=lvPresent(G),o=[];for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],b=P[j];
  if((inHm(G,a)&&inHm(G,b))||pairSt(G,a,b)>=3||(bondTot(G.F[a])>=100&&bondTot(G.F[b])>=100&&pairF(G,a,b)>=PT_FIGHTS))o.push([a,b]);}return o;};
function sillySteps(G){const Q=sillyPairs(G),[a,b]=Q[Math.floor(lvRoll(G,41)*Q.length)]||[];if(!a)return [];G.sillyAbs=absWeek(G);const D=SILLY[(G.sillyN=(G.sillyN||0)+1)%SILLY.length];
  const side=(x,y)=>({t:`味方する${G.F[x].name}`,fx:G2=>{add(G2,x,"bond",1);},then:[{n:x,f:"happy",l:"casual",t:SILLY_WIN[x],with:y},{n:y,f:"pout",l:"casual",t:SILLY_LOSE[y],with:x}]});
  return [{n:"nar",bg:"camp",t:D.open},{n:a,f:"pout",l:"casual",t:D.say[a],with:b},{n:b,f:"pout",l:"casual",t:D.say[b],with:a},
    {choice:[side(a,b),side(b,a),{t:D.silly,fx:G2=>{add(G2,a,"bond",1);add(G2,b,"bond",1);},then:[{n:"nar",t:D.silly_r}]}]},{n:"nar",t:SILLY_NOTE}];}
/* v1.91.15: two small-spat stories per girl join the one-love pool, played between the older ones; msDone tracks which were seen (old saves: the first msN) */
const MS_ORDER=[0,1,5,2,3,6,4];
function msNext(G,id){G.msDone=G.msDone||{};let D=G.msDone[id];if(!D){const n=(G.msN||{})[id]||0;D=G.msDone[id]=[...Array(n).keys()];}
  const i=MS_ORDER.find(x=>x<MONO_STORY[id].length&&!D.includes(x));return i==null?-1:i;}
function msSteps(G){const id=monoOf(G);if(!id)return [];G.msN=G.msN||{};const i=msNext(G,id),D=MONO_STORY[id][i];if(!D)return [];G.msAbs=absWeek(G);
  const L=x=>x,win=lvRoll(G,29)<.5,next=G2=>{G2.msN=G2.msN||{};G2.msN[id]=(G2.msN[id]||0)+1;G2.msDone=G2.msDone||{};(G2.msDone[id]=G2.msDone[id]||[]).push(i);};
  const good={t:D.good.t,ok:1,fx:G2=>{next(G2);add(G2,id,"bond",4);add(G2,id,"trust",2);},then:D.good.then.map(L)};
  const bad={t:D.bad.t,fx:G2=>{next(G2);add(G2,id,"bond",-2);},then:D.bad.then.map(L)};
  const bold={t:D.bold.t,bold:1,fx:G2=>{next(G2);if(win){add(G2,id,"bond",6);add(G2,id,"trust",3);}else add(G2,id,"bond",-1);},then:[...(win?D.bold.win:D.bold.lose).map(L),{n:"nar",t:win?MS_NOTE.win:MS_NOTE.lose}]};
  const O=[good,bad,bold],r=Math.floor(lvRoll(G,31)*6),P=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]][r];
  return [{n:"nar",bg:D.bg,t:D.open},...D.lines,{n:"nar",t:D.q},{choice:P.map(x=>O[x])}];}
/* v1.91.15: once per girl on any lover route — the manager (Grandpa Chai's grandchild) is sick or worn out and she looks after him; 8+ weeks after she became a lover */
function careCand(G){const D=G.careDone||{},w=absWeek(G);G.careSeen=G.careSeen||{};
  return lovList(G).filter(g=>G.F&&G.F[g]&&LV_CARE[g]&&!D[g]&&!isAway(G,g)).filter(g=>{if(G.careSeen[g]==null)G.careSeen[g]=w;return w-G.careSeen[g]>=8;});}
function careSteps(G){const C=careCand(G);if(!C.length)return [];const g=C[Math.floor(lvRoll(G,47)*C.length)],D=LV_CARE[g];G.careAbs=absWeek(G);
  const fx=G2=>{G2.careDone=G2.careDone||{};G2.careDone[g]=1;add(G2,g,"bond",3);add(G2,g,"trust",2);};
  return [{n:"nar",bg:D.bg,t:D.open},...D.lines,{choice:[{t:D.a.t,fx,then:D.a.then},{t:D.b.t,fx,then:D.b.then}]},{n:"nar",t:D.close}];}
/* v1.91.4: old saves count what already happened — past spats as fights + understanding, past Valentine catches (max 2) for every current pair, +10 if they already said "I love everyone" */
function ptFix(G){if(G.ptInit)return;G.ptInit=1;if(G.pairF||G.pairU||G.pairV)return;const P=partners(G),sd=G.spatDone||{},vc=Math.min(2,G.valCaught||0);
  for(const x of P)for(const y of P){if(x>=y)continue;const k=pairKey(x,y),n=sd[k]||0,u=Math.min(70,n*10+vc*10+(G.haremOK&&!G.harem?10:0));
    if(n){G.pairF=G.pairF||{};G.pairF[k]=n;}if(vc){G.pairV=G.pairV||{};G.pairV[k]=vc;}if(u){G.pairU=G.pairU||{};G.pairU[k]=u;}}}
function hmFix(G){ptFix(G);if(G.hmInit)return;G.hmInit=1;if(G.harem&&!G.hm){const P=partners(G);hmSet(G,P);G.pairSt=G.pairSt||{};for(const x of P)for(const y of P)if(x!==y)G.pairSt[pairKey(x,y)]=3;}}
const ringTaunt=(G,me,other)=>{const P=pairOf(me,other);return (P&&P.ring[me])||vx(G,me,FIGHT_TAUNT);};
// a pair already argued once — later spats use a short line each
const SPAT_AGAIN={kati:"またその話！わたし、譲りませんからね！",mali:"マリはちゃんと言いましたよ！でも誰も聞いてくれない！",rin:"今月これで三回目だと記録しておきました",
  ploy:"ケンカはしたくない。でも引かないよ",fah:"またなの！ファーもう言い合いに飽きたよ！…でも続けるけど！",baibua:"また昔の話…わたし、譲りませんよ",tabtim:"またその話だよ！タプティムは引かないからね！",alicia:"Again? 同じクリップをループするみたいな言い合いをしてる暇はないの",chaba:"…同じ話。引かない",pailin:"この件はもう三回議論しました。結論は変わりません",prod_B:"その話はもうした。繰り返さない",lada:"また同じことでケンカ？退屈～…でも譲らないよ"};
const SIDE_WIN={kati:"…ほら、マネージャーはわたしの味方です",mali:"やった！マネージャーが一番マリをわかってくれてる～",rin:"ありがとうございます。私のデータはまた正しかったです",ploy:"ありがと…味方してなんて頼んでないけど、うれしい",fah:"はっ！どっちが正しいかなんて、みんなわかってるでしょ！",baibua:"ありがとうございます…マネージャーはわかってくれると思ってました",tabtim:"ほら見て！マネージャーさんがタプティムの味方してくれた！ほんとにありがとね",alicia:"Thank you. あなたがどっち側に立ったか、忘れないから",chaba:"…ありがと",pailin:"ありがとうございます。私のデータは間違っていませんでした",prod_B:"…ありがとう。私の側を選んでくれるとは思わなかった",lada:"私を選んだの…わかってたけど"};
const SIDE_LOSE={kati:"…はい。わかりました",mali:"あ…はい、マリが悪かったんですね",rin:"了解しました。この話はもうしません",ploy:"そういうことね。覚えておく",fah:"ふん！いいよ！別に傷ついてないし！",baibua:"…はい、わかりました",tabtim:"…うん、タプティムわかったよ",alicia:"…わかった。説明はいらない",chaba:"…わかった",pailin:"了解しました。もう一度見直します",prod_B:"…わかった",lada:"…あら、私を選ばないの？覚えておくね"};
const CLASH_ASK={kati:"今夜、お寺にお参りに行きませんか。ライトアップがすごくきれいなんです",mali:"今夜はカラオケ半額です！一緒に行きましょう～",rin:"今夜、お茶の店のテーブルを予約しました。七時ちょうどです",
  ploy:"今夜は空いてる。川べりを散歩しない？",fah:"今夜はバイクの後ろに乗ってソーセージ食べに行くよ！断るの禁止！",baibua:"今夜、お寺の広場でカートレーン（夕市）があるんです。カオソーイを食べに連れていきたいです",tabtim:"今夜お寺の祭りでモーラムがあるよ。マネージャーさん、タプティムと最前列に座らない？",alicia:"今夜ルーフトップで配信するの。フレームの外に座っててほしい…ただ座ってるだけでいいから",chaba:"…今夜、船でイカを見に行く。来る？",pailin:"今夜は八時から十時まで空いています。スタジアムの横の静かなカフェ、行きませんか",prod_B:"…今夜は風が涼しい。ジムの裏の川べりに座りに行く。暇なら来れば",lada:"今夜は暇なんだ…ちょっと遊びに付き合ってよ。来ないと後悔するよ～"};
const CLASH_YES={kati:"本当に来てくれたんですね！…ほかのところに行っちゃうと思ってました",mali:"やった！一曲目はデュエットですよ！",rin:"時間ぴったりですね。好きです",ploy:"私を選んでくれてうれしい",fah:"はっ！あんたがファーを選ぶってわかってた！",baibua:"本当に来てくれた！…テーブル予約しておきましたよ",tabtim:"本当に来た！あはは、タプティムがゴザ取っといたよ",alicia:"時間どおり。Good. 今夜のコンテンツは編集いらずね",chaba:"…早く乗って。いい潮だ",pailin:"私が計算した時間ぴったりに来ましたね…うれしいです",prod_B:"…本当に来た。ここ座っていいよ",lada:"本当に来てくれた～。えらいえらい"};
const CLASH_NO={kati:"大丈夫です。お参りは一人で行けますから",mali:"あ…忙しいんですね。じゃあマリ、一人で歌います",rin:"予約はキャンセルしました",ploy:"わかった",fah:"ふん！忙しいなら忙しいでいいよ！",baibua:"大丈夫ですよ。カオソーイは一人で食べられますから",tabtim:"大丈夫！タプティム一人でステージ前で踊ってくるから、あはは",alicia:"Okay. 一人で配信できるし、慣れてるから",chaba:"…忙しいなら忙しいでいい",pailin:"了解しました。その二時間は映像を見るのに使います",prod_B:"…わかった",lada:"来ないの…残念。また今度ね～"};
const CLASH_V={"kati":[["お寺の裏の市場、今夜は十時まで開いてるんです。おじいちゃんが好きだったカノムブアンを食べに連れていきたいです","お店まだ開いてる！急いでください、最後の一皿です！","カノムブアン、最後の一皿でした。わたし一人で食べちゃいますね"],["今夜郡のスタジアムで試合があるんです。タダ券を二枚もらいました","リングサイドの席ですよ！選手の汗がわたしにまで飛んできました！","もう一枚の券は、スタジアムの前の子にあげちゃいました"],["新しい技の練習が終わったんです。最初に見てほしくて。今夜、リングで","見てくださいね！…どうですか、おじいちゃん絶対気に入ります","大丈夫です。クルー・デーンに見てもらいましたから"],["雨がやみました。屋上で星を見ませんか。ジムのVIP席ですよ","いつもより星がたくさん。あなたが来たから出てきたんだと思います","一人で星を見てます。今年は星が少ないなぁ"]],"mali":[["市場前のロティ屋さんが新しい店舗を出したんです～。最初のお客さんになりに行きましょう！","最初のお客さんは卵が無料で追加なんです～。卵二個！","マリ一人で最初のお客さんになっちゃいます～"],["お母さんがチャイヤーから干し魚を送ってくれたんです。今夜マリが揚げてあげますね","たくさん食べてくださいね。お母さんに、マリが好きな人をちゃんと大事にしなさいって言われてるんです","干し魚、揚がりました…ジムのみんなに分けちゃいますね"],["マリ、新しいダンス動画撮るんです。マネージャーも一緒に踊ってくれなきゃ、再生数が伸びません！","一曲ずっとリズムずれてましたよ～。でも本当に再生数伸びました！","マリ一人で踊りました…再生数も悪くなかったですよ"],["今夜お寺で野外映画があるんです～。マリ、もうゴザで場所取りしてきました！","このゴザは二人だけのものですよ～。誰も座らせません","マリ、一人で最後まで見ました。悲しい話でした"]],"rin":[["大学図書館は夜九時まで開いています。1987年のムエタイ統計の本を見せたいんです","84ページです。見てください、この数字は誰も分析したことがないんです","本は借りてきました。一人で読めますので"],["今夜、計算したレシピでトムヤムを作ってみます。味見役が必要です","酸味60、塩味20、辛味20…おいしいですか。数字で答えてください","トムヤムが一鍋残りました。データとして保存しておきます"],["アプリで彗星を見つけました。今夜九時十二分に見えるそうです","九時十二分ちょうど…ほら！データどおりです！","彗星は時間どおりに来ました。時刻は記録しておきました"],["ボードゲームカフェが新しくできたんです。あなたが戦略ゲームでどれくらい強いのか知りたいです","三連敗です…でも最後のゲームは惜しかったです。記録しました","代わりに店主と対戦しました。五勝です"]],"ploy":[["終電の切符が取れたの。線路沿いのおかゆを食べに行かない？","電車が揺れて、あなたの肩で寝ちゃった…誰にも言わないでね","一人で電車に乗ってきた。おかゆおいしかったよ"],["父さんがコラートからコーヒー豆を送ってくれた。今夜自分で焙煎するから、香りを嗅ぎに来て","いい香りでしょ。子どものころ、父さんが毎朝こうやって焙煎してたの","焙煎終わった。一袋取っておいたよ"],["一度夜に山の駆け上がりをやってみる。タイム計って","昼より三秒速い。誰にも疲れてるとこを見られないから、無理しなくていいんだ","自分でタイム計ったから、大丈夫"],["角のソムタム屋が今夜で最後なんだって。おばさんが田舎に帰るの。一緒に食べに行かない？","おばさんが言ってた。三年間ずっと一人で食べに来てた私が、初めて誰かを連れてきたって","一人でおばさんにお別れ言ってきた"]],"fah":[["山の裏の滝、一年で一番水が多いんだって！バイクで行こう！","冷たすぎて死ぬ！でもきれいでしょ！ね！ね！","滝はきれいだったよ…一人でもね"],["おばあちゃんのレシピに対抗して、新しいソーセージ屋ができたの！白黒はっきりさせに行かなきゃ！","おばあちゃんのレシピにはかなわない！わかってた！…でもあんた全部食べたよね","食べてきた！おばあちゃんにはかなわない！心配いらない！"],["今夜おばあちゃんのバイクを洗うの。ホース持つ人が必要！","あんたファーに水かけた！…いいよ！水かけ合戦だ！","洗い終わった。ホースは自分で持てたし"],["ファー、一日じゅう蹴りがミットに当たらないの！ミット持って！今夜！","当たった！見た！？あんたがミット持ってくれたからだよ！","蹴り当たった！ミットくらい自分で持てるし！…持てないけど、できたもん！"]]};
const SPAT_V={"kati":["またなの！何回目かもう数えられませんよ！","ケンカはしたくないです…でも今日も譲りませんから","マネージャー、なんで笑うんですか！わたし真剣なんです！"],"mali":["マリ、毎回笑ってきましたよ！でも今回は笑いません！","なんでいつもマリが譲らなきゃいけないんですか！","お母さんに言いつけてやる…いや、お母さんはまだマリがムエタイやってるって知らないんだった"],"rin":["これで何回目のケンカでしょう。表があります","私のデータは正しいです。私の感情は…まだ分析していません","議論がループしています。誰かが先にループを抜けないと"],"ploy":["穏やかに言ってるうちに聞いて。キャプテンとして言わせないで","この件は引かない。相手があなたでもね","…なんでこの年になって、こんなことで言い争わなきゃいけないの"],"fah":["ファーはまだ終わってない！昨日の件はまだ終わってないの！","今回ファーが負けたら、次は絶対勝つ！","止めなくていい！ファーは殴るより口ゲンカのほうが強いんだから！"]};
const CLASH_OPEN=["金曜の夕方、二つのチャットが同時に届いた。まったく同じ時間の誘いだ","土曜の夜、スマホが立て続けに二回震えた。二つの名前、二つの誘い、同じ時間","夕方の練習のあと、部屋のドアにメモが二枚貼られていた。字は違うのに、約束の時間は同じ","昼休み、二人が別々の方向から同時にやってきて、同時に口を開いた","雨がやんだばかり。二つのチャットが一秒と空けずに届いた"];
const SILLY=[{"open":"夕食時、ムーピン（豚の串焼き）が最後の一本だけ残っていた。二つの手が同時に伸びる","say":{"kati":"わたしが先に見つけたんです！三本目から数えてたんですから！","mali":"焼いたのはマリですよ～。焼いた人が最後の一本をもらうべきです！","rin":"私はまだ二本しか食べていません。全員の平均は三本半です","ploy":"今日は私のほうが練習きつかった。タンパク質がもっと必要","fah":"最後の一本はファーの！触ったら蹴る！"},"silly":"半分に折って、真ん中の部分を自分で食べる","silly_r":"二人は黙ってあなたが真ん中を食べるのを見つめ、顔を見合わせてから、同時にあなたの腕を叩きまくった"},{"open":"共同の休憩室は蒸し暑い。エアコンのリモコン一つが、25度と27度の間で奪い合われている","say":{"kati":"27度です！おじいちゃんが、エアコンが冷えすぎると体を壊すって！","mali":"25度です～。チャイヤーはもっと暑いんですよ、マリだってたまには寒くなりたいです！","rin":"筋肉の回復に最適な温度は26度です。二人とも間違っています","ploy":"私は何度でも寝られる。でも私が寝てるときにリモコンに触るのは禁止","fah":"18度！キンキンに冷やす！毛布かぶればいいでしょ！"},"silly":"エアコンを消して、首振り扇風機を二人に向けてつける","silly_r":"扇風機が右へ左へ首を振る。二人はふくれっ面で風を待っているうちに、そろってソファで眠ってしまった"},{"open":"よその郡のリングへ出発する前、二人がジムのワゴン車の助手席のドアを両側からつかんでいる","say":{"kati":"わたし車酔いするんです！前に座らなきゃ！","mali":"マリが運転手さんに音楽かけてあげるんです～。前に座らなきゃ！","rin":"私は地図を見る必要があります。この車のGPSは毎回三百メートルずれます","ploy":"私が一番年上。前は私の席","fah":"ファーは脚が長いの！後ろじゃ足の置き場がない！"},"silly":"自分が前に座り、二人を後ろに並んで座らせる","silly_r":"道中ずっと、後ろの二人は交互にあなたの座席を蹴り続けた。でも帰りは二人とも肩を寄せ合って眠っていた"},{"open":"茶色い子犬がジムの前で寝泊まりするようになって三日。二人が名前をめぐって言い争っている","say":{"kati":"「カオニャオ（もち米）」です！カオニャオマムアンみたいな色だもん！","mali":"「カノムクロック」です～。まん丸であったかいところがそっくり！","rin":"「変数」です。ずっといるかどうかまだわからないので","ploy":"「キャプテン」。毎晩門の番をしてくれてる","fah":"「ソーセージ」！…猫につけたのはわかってるけど、犬もこの名前でいいでしょ！"},"silly":"両方の名前で呼んで、どっちに振り向くか見てみる","silly_r":"子犬は二人の前を素通りして、あなたの足の上で寝転んだ。二人は「ちびマネージャー」と呼ぶことで合意した"},{"open":"リングからの帰りのワゴン車で、二人がスマホを車のスピーカーにつなぐ権利を奪い合っている","say":{"kati":"ルークトゥンです！おじいちゃんは勝つたびに車でこの曲をかけてたんです！","mali":"ダンス曲ですよ～。勝ったら踊らなきゃ！悲しい曲は禁止！","rin":"試合後の心拍数に合わせたプレイリストを作ってあります。速い曲から遅い曲の順です","ploy":"父さんが好きな昔の曲。1997年以降の曲は聴かないの","fah":"ロック！大音量で！窓も開けて！"},"silly":"音楽を止めて、誰も作ったことのないジムの歌をみんなで歌おうと誘う","silly_r":"即興の歌詞は「シリチャイ」と「ムーカタ」ばかりだったが、みんなジムに着くまで声をからして歌った"},{"open":"日曜の朝。あなたがコンロの前で目玉焼きを焼いていると、後ろで二人が言い争っている","say":{"kati":"黄身はとろとろじゃなきゃ！つついてごはんに流れるのがおいしいんです！","mali":"縁はカリカリですよ～。レースみたいになるまで！","rin":"完全に火を通してください。生卵にはサルモネラのリスクが0.03パーセントあります","ploy":"目玉焼き二つ。焼き加減はどうでもいい、お腹すいた","fah":"卵焼き！なんで目玉焼きなの！"},"silly":"大きな卵を一つ、半分とろとろ半分しっかりに焼いて、二人で分けさせる","silly_r":"その卵は世界一おかしな見た目だったが、二人はきれいに分けて食べ、おかわりを頼んだ"}];
const SILLY_WIN={"kati":"ほらね！わたしが正しかった！","mali":"やった～、マネージャーがマリの味方してくれた！","rin":"データが裏づけています","ploy":"ありがと。今度ごはんおごるね","fah":"はっ！勝った！"};const SILLY_LOSE={"kati":"不公平です！…でもまあいいです","mali":"五分だけすねますね。五分だけ","rin":"異議を記録しておきます","ploy":"今回は譲る。次は譲らないからね","fah":"覚えときなさいよ！次はファーがやり返す！"};const SILLY_NOTE="こんなくだらないことなら一年じゅうケンカしていられる・誰も親密度は減らない";
const lvRoll=(G,salt)=>mulberry32(((G.seed||1)*7+absWeek(G)*131+salt)>>>0)();
const lvPresent=G=>partners(G).filter(k=>!isAway(G,k));
/* one spat pair: the two who are not both very close to you — the lowest pair first */
const spatPair=G=>{const P=lvPresent(G);let best=null,inner=null;const need=(a,b)=>pairSt(G,a,b)<3&&pairF(G,a,b)<PT_FIGHTS?0:1;
  for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],b=P[j],ta=bondTot(G.F[a]),tb=bondTot(G.F[b]);if(ta>=100&&tb>=100&&need(a,b))continue;const both=inHm(G,a)&&inHm(G,b),c={a,b,s:ta+tb,n:need(a,b),inner:both};
    const better=(x,y)=>!y||x.n<y.n||(x.n===y.n&&x.s<y.s);if(both){if(better(c,inner))inner=c;}else if(better(c,best))best=c;}return best||inner;}; /* v1.91.4: pairs not on the same team argue first, the ones still short of fights before the rest; team members only when nobody else is left */
const sideOpts=(a,b,G)=>[{t:`味方する${G.F[a].name}`,fx:G2=>{add(G2,a,"bond",3);add(G2,b,"bond",-5);addU(G2,a,b,4);},then:[{n:a,f:"happy",l:"casual",t:SIDE_WIN[a],with:b},{n:b,f:"sad",l:"casual",t:SIDE_LOSE[b],with:a}]},
  {t:`味方する${G.F[b].name}`,fx:G2=>{add(G2,b,"bond",3);add(G2,a,"bond",-5);addU(G2,a,b,4);},then:[{n:b,f:"happy",l:"casual",t:SIDE_WIN[b],with:a},{n:a,f:"sad",l:"casual",t:SIDE_LOSE[a],with:b}]},
  {t:"二人とも好きだよ。もうケンカはやめて",fx:G2=>{add(G2,a,"bond",-2);add(G2,b,"bond",-2);addU(G2,a,b,12);},then:[...[a,b].map(k=>{const t=spatLove(G,k);return t?{n:k,f:"pout",l:"casual",t,with:k===a?b:a}:null;}).filter(Boolean),{n:"nar",t:"二人は言い争いをやめたが、どちらもあなたに満足していない"}]}];
function spatSteps(G){const p=spatPair(G);if(!p)return [];const {a,b}=p,k=pairKey(a,b);G.spatDone=G.spatDone||{};const first=!G.spatDone[k];addF(G,a,b);G.spatDone[k]=(G.spatDone[k]||0)+1;G.spatAbs=absWeek(G);
  const lines=first&&pairOf(a,b)?pairOf(a,b).spat.map(([n,f,t])=>({n,f,l:"casual",t,with:n===a?b:a})):(()=>{const r=(G.spatDone[k]-2)%(1+(SPAT_V[a]||[]).length),t=x=>r&&SPAT_V[x]&&SPAT_V[x][r-1]?SPAT_V[x][r-1]:SPAT_AGAIN[x];return [{n:a,f:"angry",l:"casual",t:t(a),with:b},{n:b,f:"angry",l:"casual",t:t(b),with:a}];})(); /* v1.91.4: repeat spats rotate through 4 lines each */
  return [{n:"nar",bg:"camp",t:`ジムの裏から言い争う声が聞こえる。${G.F[a].name}と${G.F[b].name}が、ちょうどあなたに気づいて振り向いた`},...lines,{choice:sideOpts(a,b,G)},{n:"nar",t:"味方したほうは親密度 +3、もう一人は −5・二人とも好きと言うと二人とも −2、でも二人は少しわかり合える"}];}
function clashSteps(G){const Q=outPairs(G),[a,b]=Q[Math.floor(lvRoll(G,9)*Q.length)]||[];if(!a)return [];G.clashAbs=absWeek(G);
  /* v1.91.4: each girl's invitation rotates through 5 versions, the opening line through 5 */G.clashV=G.clashV||{};const V={};for(const x of [a,b]){const r=(G.clashV[x]||0)%5;G.clashV[x]=(G.clashV[x]||0)+1;V[x]=r&&CLASH_V[x]?CLASH_V[x][(r-1)%CLASH_V[x].length]:[CLASH_ASK[x],CLASH_YES[x],CLASH_NO[x]]; /* v1.91.336: Pailin, Baiyok, Lada and the regional four only have one invitation each */}
  const op=CLASH_OPEN[(G.clashN=(G.clashN||0)+1)%CLASH_OPEN.length];
  const go=(x,y)=>({t:`一緒に行く：${G.F[x].name}`,fx:G2=>{add(G2,x,"bond",3);add(G2,y,"bond",-5);addU(G2,x,y,2);},then:[{n:x,f:"happy",l:"casual",t:V[x][1]},{n:"nar",t:`メッセージ／${G.F[y].name}: "${V[y][2]}"`}]});
  return [{n:"nar",bg:"night",t:op},{n:a,f:"happy",l:"casual",t:V[a][0]},{n:b,f:"happy",l:"casual",t:V[b][0]},
    {choice:[go(a,b),go(b,a),{t:"二人に謝って、今夜はどこにも行かない",fx:G2=>{add(G2,a,"bond",-1);add(G2,b,"bond",-1);addU(G2,a,b,5);},then:[{n:"nar",t:"あなたは一晩じゅう一人で天井を眺めていた。誰も何も得なかった"}]}]},
    {n:"nar",t:"約束がかぶった：行けたほうは親密度 +3・もう一人は −5"}];}
const lvBusyWeek=G=>G.lvEvAbs===absWeek(G);
EVENTS.push(
 {id:"lv_clash",look:"casual",bg:"night",when:G=>outPairs(G).length>0&&!lvBusyWeek(G)&&absWeek(G)-(G.clashAbs??-99)>=3&&lvRoll(G,3)<.25,
  steps:[{inject:G=>{G.lvEvAbs=absWeek(G);return clashSteps(G);}},{fx:G=>{delete G.seen.lv_clash;}}]},
 {id:"lv_spat",look:"casual",bg:"camp",when:G=>lvPresent(G).length>=2&&!lvBusyWeek(G)&&absWeek(G)-(G.spatAbs??-99)>=4&&!!spatPair(G)&&!spatPair(G).inner&&lvRoll(G,5)<.2,
  steps:[{inject:G=>{G.lvEvAbs=absWeek(G);return spatSteps(G);}},{fx:G=>{delete G.seen.lv_spat;}}]},
 {id:"lv_care",look:"casual",bg:"camp",pri:18,when:G=>careCand(G).length>0&&!lvBusyWeek(G)&&absWeek(G)-(G.careAbs??-99)>=12&&lvRoll(G,43)<.25,
  steps:[{inject:G=>{G.lvEvAbs=absWeek(G);return careSteps(G);}},{fx:G=>{delete G.seen.lv_care;}}]},
 {id:"lv_silly",look:"casual",bg:"camp",pri:15,when:G=>sillyPairs(G).length>0&&!lvBusyWeek(G)&&absWeek(G)-(G.sillyAbs??-99)>=6&&lvRoll(G,37)<.15,
  steps:[{inject:G=>{G.lvEvAbs=absWeek(G);return sillySteps(G);}},{fx:G=>{delete G.seen.lv_silly;}}]},
 {id:"lv_pt",look:"casual",bg:"camp",pri:20,when:G=>ptPairs(G).length>0&&!lvBusyWeek(G)&&absWeek(G)-(G.ptAbs??-99)>=3,
  steps:[{inject:G=>{G.lvEvAbs=absWeek(G);return ptSteps(G);}},{fx:G=>{delete G.seen.lv_pt;}}]},
 {id:"lv_ms",look:"casual",bg:"camp",pri:22,when:G=>(G.season||1)>=2&&!!monoOf(G)&&!!MONO_STORY[monoOf(G)]&&((G.msN||{})[monoOf(G)]||0)<MONO_STORY[monoOf(G)].length&&monoWk(G)>=13&&absWeek(G)-(G.msAbs??-99)>=10&&!lvBusyWeek(G)&&!isAway(G,monoOf(G)),
  steps:[{inject:G=>{G.lvEvAbs=absWeek(G);return msSteps(G);}},{fx:G=>{delete G.seen.lv_ms;}}]},
 {id:"lv_hjoin",look:"casual",bg:"food",pri:60,when:G=>!!hmJoinable(G)&&!lvBusyWeek(G),
  steps:[{inject:G=>{G.lvEvAbs=absWeek(G);return hmJoinSteps(G);}},{fx:G=>{delete G.seen.lv_hjoin;}}]});
// warn before a second "yes"
const cheatWarn=(G,id)=>(partners(G).some(k=>k!==id)||rgLovN(G)>0)?[{n:"nar",t:"⚠ あなたにはもう恋人がいる。受け入れたら二股になる…こういうことは、ずっと隠し通せるものじゃない"}]:[];
const yesTxt=(G,id,t)=>(partners(G).some(k=>k!==id)||rgLovN(G)>0)?t+"（二股）":t;
const rgLovN=G=>(G&&G.region&&G.region.lov?Object.keys(G.region.lov).length:0)+(typeof xlLovN==="function"?xlLovN(G):0); /* v1.91.122: Baiyok / Pailin count too */ /* v1.91.28: a regional champion you are seeing counts as someone else */
const lovSolo=G=>partners(G).length===1&&!rgLovN(G);
const topLock=(G,id)=>isPartner(G,id)&&partners(G).length+rgLovN(G)>1; /* the top heart scene and the Lv.27/30 chats wait while you see more than one person (harem too) */ /* the lover bonus only holds while you see one person */
// v1.30: lovers get their own dates/scenes; Ploy & Fah make a promise instead (romance with them waits for season 2)
const RIVAL_LOVE=["ploy","fah"];
const LOVER_DATES={"kati": [[{"n": "nar", "t": "日曜の朝、カティはあなたを村はずれのお寺へ連れていった。手には花輪と、おじいちゃんが好きだったカノムピア", "bg": "camp"}, {"n": "kati", "t": "おじいちゃん、この人がいつも話してた人です…今日は恋人として来たんですよ", "f": "happy", "l": "casual"}, {"n": "kati", "t": "おじいちゃん、きっと笑ってます。蹴りが強すぎて彼氏なんかできないぞって、よくからかってたんです", "f": "flustered", "l": "casual"}, {"choice": [{"t": "おじいさんの孫を、大切にします", "sc": 3, "then": [{"n": "kati", "t": "…おじいちゃんに真剣に言いましたね。おじいちゃん聞いてましたよ。約束破っちゃだめですからね", "f": "flustered", "l": "casual"}]}, {"t": "蹴りが強いのはいいことだよ。安心だ", "sc": 2, "then": [{"n": "kati", "t": "あはは、おじいちゃん絶対あなたのこと気に入ります", "f": "happy", "l": "casual"}]}]}], [{"n": "nar", "t": "夜十時。ジムの明かりが一つだけついている。カティが一人でサンドバッグを蹴っていた", "bg": "gym"}, {"n": "kati", "t": "マネージャー…じゃなくて、ダーリン…まだ慣れません。どう呼べばいいですか", "f": "flustered", "l": "casual", "bg": "casual"}, {"choice": [{"t": "君が気楽な呼び方でいいよ", "sc": 3, "then": [{"n": "kati", "t": "じゃあジムの中ではマネージャー、外ではダーリンって呼びますね。仕事と気持ちは分けます", "f": "happy", "l": "casual"}]}, {"t": "ダーリンもいいね", "sc": 2, "then": [{"n": "kati", "t": "…大きな声で言わないでください！マリがまだ起きてるんです！", "f": "flustered", "l": "casual"}, {"n": "nar", "t": "マリの寝室の窓から、くすくす笑う声が聞こえてきた"}]}]}], [{"n": "nar", "t": "カティはあなたを市場の横の古いリングへ連れていった。四十年前にチャイじいさんが戦ったリングで、今は使われていない", "bg": "ring"}, {"n": "kati", "t": "おじいちゃんが言うには、ここで観客みんなの前でおばあちゃんにプロポーズしたんですって", "f": "happy", "l": "casual"}, {"n": "kati", "t": "…別に何か言いたいわけじゃないですよ！話しただけです！", "f": "flustered", "l": "casual"}, {"choice": [{"t": "じゃあいつか、またここに一緒に来よう", "sc": 3, "then": [{"n": "kati", "t": "…はい。約束ですよ。今日のこと、ずっと覚えておきます", "f": "flustered", "l": "casual"}]}, {"t": "おじいさん、すごく度胸あるね", "sc": 2, "then": [{"n": "kati", "t": "そうなんです。おばあちゃんは、あのときは恥ずかしくてリングの下にもぐりたかったって言ってました、あはは", "f": "happy", "l": "casual"}]}]}]], "mali": [[{"n": "nar", "t": "マリがスマホを差し出した。チャイヤーからのビデオ通話で、海を背に満面の笑みの女性が映っている", "bg": "camp"}, {"n": "mali", "t": "お母さん、この人…マリの彼氏です！それとお母さんの後ろにいるのがトーンカムです。あいさつして", "f": "flustered", "l": "casual"}, {"n": "nar", "t": "マリのお母さんは南部の方言で早口にまくし立て、聞き取れたのは「ごはん食べた？」だけだった"}, {"choice": [{"t": "食べました！マリをこんなにいい子に育ててくれて、ありがとうございます", "sc": 3, "then": [{"n": "mali", "t": "お母さん泣いちゃいました！お正月は絶対うちに来なさいって言ってます", "f": "happy", "l": "casual"}]}, {"t": "トーンカムに手を振る", "sc": 2, "then": [{"n": "mali", "t": "トーンカムがしっぽ振ってます！あなたのこと気に入ったみたいです。第一関門突破！", "f": "happy", "l": "casual"}]}]}], [{"n": "nar", "t": "マリは前に言っていたとおり一番大きなカラオケルームを予約したが、来たのは二人だけだった", "bg": "night"}, {"n": "mali", "t": "デュエットですよ！高音から逃げるのは禁止です！", "f": "happy", "l": "casual"}, {"choice": [{"t": "全力で歌う", "sc": 3, "then": [{"n": "nar", "t": "二人がルークトゥンを熱唱しすぎて、店員さんが三回もドアをノックして声を落とすよう頼みに来た"}, {"n": "mali", "t": "マリの人生で最高の夜です！", "f": "happy", "l": "casual"}]}, {"t": "彼女の歌を聞いているほうがいいと言う", "sc": 2, "then": [{"n": "mali", "t": "じゃあこの曲はマリがあなたのためだけに歌いますね…ちゃんと聞いててくださいね", "f": "flustered", "l": "casual"}]}]}], [{"n": "nar", "t": "マリはあなたを市場の裏の小さなカノムクロック屋に連れていった。いつか自分で開くと言っていたような店だ", "bg": "food"}, {"n": "mali", "t": "マリ、新しい店名を考えたんです。「チャンピオンのカノムクロック」から「わたしたちのカノムクロック」に変えたいんです", "f": "happy", "l": "casual"}, {"n": "mali", "t": "…「わたしたち」っていうのは、あなたとマリのことですよ。あなたがよければ", "f": "flustered", "l": "casual"}, {"choice": [{"t": "焼き型を洗うのは僕がやるよ", "sc": 3, "then": [{"n": "mali", "t": "決まりです！約束ですよ、一生焼き型洗い係です！", "f": "happy", "l": "casual"}]}, {"t": "前の名前もいいと思うよ", "sc": 2, "then": [{"n": "mali", "t": "じゃあ「わたしたちのチャンピオンのカノムクロック」、二つ合わせちゃいましょ～", "f": "happy", "l": "casual"}]}]}]], "rin": [[{"n": "nar", "t": "リンは三日前に予定表のファイルを送ってきた。件名は「デート第1回（正式）」。分単位まで細かい", "bg": "cafe"}, {"n": "rin", "t": "14:00 お茶、14:20 雑談、14:35 手をつなぐ（適切であれば）…十分の余裕を見てあります", "f": "flustered", "l": "casual"}, {"choice": [{"t": "今、何時かな", "sc": 3, "then": [{"n": "rin", "t": "…ちょうど14:35です", "f": "flustered", "l": "casual"}, {"n": "nar", "t": "リンは時間ぴったりに、テーブルの上に手を置いた"}]}, {"t": "一日くらい予定表を捨ててみない？", "sc": 2, "then": [{"n": "rin", "t": "予定なし…いいですよ。試してみます。心拍数が予定を超えたら、あなたの責任ですからね", "f": "flustered", "l": "casual"}]}]}], [{"n": "nar", "t": "リンが丸メガネをかけて朝練に来た。ジムじゅうが五秒間静まり返った", "bg": "camp"}, {"n": "rin", "t": "…そんなに見ないでください。前に集めたデータに基づいて選んだだけです。丸いフレームが好きな人がいるので", "f": "flustered", "l": "casual"}, {"choice": [{"t": "君に一番似合ってる", "sc": 3, "then": [{"n": "rin", "t": "記録しました。満足度100%…私自身の分も", "f": "happy", "l": "casual"}]}, {"t": "丸いフレームが好きなのって誰だっけ", "sc": 2, "then": [{"n": "rin", "t": "…覚えてないふりをしないでください。このデータの出どころはあなたです", "f": "flustered", "l": "casual"}]}]}], [{"n": "nar", "t": "金曜の夜。リンは分析室のパソコンの前で、何かのグラフを描いていた", "bg": "night"}, {"n": "rin", "t": "これはシリチャイに移ってきてからの私の幸福度グラフです。縦軸が幸福度、横軸が週です", "f": "happy", "l": "casual"}, {"n": "rin", "t": "グラフが一番跳ね上がっているのは…あなたが私を受け入れてくれた週です。データは嘘をつきません", "f": "flustered", "l": "casual"}, {"choice": [{"t": "じゃあ、これからもずっと上がり続けるようにしよう", "sc": 3, "then": [{"n": "rin", "t": "いい目標です。毎週経過を追跡します", "f": "happy", "l": "casual"}]}, {"t": "きれいなグラフだね", "sc": 2, "then": [{"n": "rin", "t": "…グラフをほめたんですか、私をほめたんですか。はっきりさせてください", "f": "flustered", "l": "casual"}]}]}]]};
const LOVER_WK=[1,4,8];
const PROMISE_EVENTS={"ploy": [{"n": "ploy", "t": "私たちは別々のジムにいる。それに私は、リングの上では絶対に手加減しない", "f": "flustered", "l": "casual"}, {"n": "ploy", "t": "あなたへの気持ちはわかっています…でも今それを口にしたら、カティと拳を交えるたびに、その一発一発が純粋じゃなくなってしまう", "f": "sad", "l": "casual"}, {"n": "ploy", "t": "いつか私が黄金虎のシャツを着なくなったら…もう一度聞いてください", "f": "flustered", "l": "casual"}, {"choice": [{"t": "その日を待ってるよ", "sc": 3, "then": [{"n": "ploy", "t": "…はい。じゃあ全力で戦います。その日が来たとき、何も心残りがないように", "f": "happy", "l": "casual"}]}, {"t": "リングでも全力でね", "sc": 2, "then": [{"n": "ploy", "t": "もちろんです。今の私があなたに敬意を示せる、唯一の方法ですから", "f": "happy", "l": "casual"}]}]}], "fah": [{"n": "fah", "t": "よく聞いて、ファーは一回しか言わないからね。笑ったら本気で殴るから", "f": "flustered", "l": "casual"}, {"n": "fah", "t": "…ファー、あんたのことが好き。でも返事しないで！今は絶対返事禁止！", "f": "flustered", "l": "casual"}, {"n": "fah", "t": "ファーはまだ黄金虎にいるし、あんたは敵のジムのマネージャー。ファーがプロイ先輩に勝つまで、この話は禁止！…それからにして", "f": "pout", "l": "casual"}, {"choice": [{"t": "わかった。待ってる", "sc": 3, "then": [{"n": "fah", "t": "…よし！忘れないでよ、ファーも手帳に書いておくから！", "f": "flustered", "l": "casual"}]}, {"t": "じゃあ早くプロイに勝たないとね", "sc": 2, "then": [{"n": "fah", "t": "もちろん！！あんたってファーの気持ち一番わかってるよね…あっ、今の言ってないから！", "f": "happy", "l": "casual"}]}]}]};
const LOVER_FINAL={"kati": [{"n": "nar", "t": "決勝前の控室。カティは黙ってバンテージを巻いている。右手が少し震えている"}, {"n": "kati", "t": "マネージャー、右手のバンテージ、巻いてもらえますか。今日はあなたにお願いしたいんです", "f": "flustered", "l": "casual", "bg": "fight"}, {"n": "nar", "t": "あなたは一周ずつ巻いていく。外の歓声が壁越しに響いてくる"}, {"n": "kati", "t": "もう震えてません…片方の胸にはおじいちゃん、もう片方にはあなたがいる。もう怖くないです", "f": "happy", "l": "casual", "bg": "fight"}], "mali": [{"n": "nar", "t": "マリは控室の前で縄跳びをしながら、緊張をほぐすためにルークトゥンを小さく口ずさんでいる"}, {"n": "mali", "t": "マネージャー～、一回ハグしてもいいですか。エネルギー充電のハグ、三秒だけ", "f": "flustered", "l": "casual", "bg": "fight"}, {"n": "nar", "t": "三秒が十秒になり、クルー・デーンが大きく咳払いした"}, {"n": "mali", "t": "充電完了です！ファー、マリが行きますよ！", "f": "happy", "l": "casual", "bg": "fight"}], "rin": [{"n": "nar", "t": "決勝の前、リンはいつもの分厚いファイルの代わりに、小さく折りたたんだ紙をあなたに渡した"}, {"n": "rin", "t": "試合の作戦はクルー・デーンに渡したファイルに入っています。これは…作戦じゃありません", "f": "flustered", "l": "casual"}, {"n": "nar", "t": "紙にはきちんとした字で「結果がどうなっても、私はあなたと同じコーナーに立ちます」と書いてある"}, {"n": "rin", "t": "読んだらすぐしまってください。声に出して読むのは禁止です", "f": "flustered", "l": "casual"}]};
const LOVER_END={"kati": [{"n": "kati", "t": "…それから来年、もう一度あなたをおじいちゃんの古いリングに連れていきたいです。おじいちゃんがもう心配しなくていい二人として", "f": "flustered", "l": "casual"}], "mali": [{"n": "mali", "t": "お母さんが、うちにもう一人分寝る場所ができたって言ってます。お正月は一緒に行きましょうね～", "f": "flustered", "l": "casual"}], "rin": [{"n": "rin", "t": "ファイル名を変更しました。「シリチャイジム三か年計画」から「私たちの三か年計画」に", "f": "flustered", "l": "casual"}]};
const PROMISE_END={"ploy": [{"n": "nar", "t": "別れ際、プロイはゆっくりとバンテージをほどき、あなたの手に置いた"}, {"n": "ploy", "t": "これ、預かっておいてください。私が黄金虎のシャツを着なくなった日に、返事と一緒に返してもらいに来ます", "f": "flustered", "l": "casual"}], "fah": [{"n": "fah", "t": "ファーの手帳、まだあのページ開いたままだからね。ファーが忘れたと思わないでよ！", "f": "pout", "l": "casual"}]};
// choices inside these scenes: {t,sc,then} → {t,fx,then} (sc only adds to the date score)
function lvSteps(arr,D,G,id,promise){return arr.map(x=>x.choice?{choice:x.choice.map(o=>({t:o.t,fx:G2=>{if(D)D.score+=o.sc;if(promise){if(G2.mono&&G2.mono.id!==id)delete G2.mono;G2.promise=G2.promise||{};G2.promise[id]=G2.week;add(G2,id,"trust",3);}},then:o.then}))}:x);}
const LOVE_AGAIN={kati:"マネージャー…あの日のこと、忘れてませんよ。新しい答えを待ってるわけじゃないんです…本当は、ちょっとだけ待ってますけど",
  mali:"マリがあの日言ったこと…今も同じ気持ちです。もう一度言う勇気がないだけで",
  rin:"あの日のあなたの答えを見直しました。私の結論は変わりません。でも、あなたから言ってくれない限り、もう聞きません",
  ploy:"あの日、あなたははっきり答えてくれました。その答えは尊重します…でも私の気持ちは、まだ同じ場所にあります",
  fah:"あの日のことは忘れて！…忘れられないなら、それでもいいけど。ファーだってまだ忘れてないし"};
const LOVE_NO={kati:"…うん、わかりました。はっきり答えてくれてありがとうございます。明日もわたしは、あなたの選手のままです",mali:"大丈夫です！わたしはこのジムにいるし、これからも同じチームですから",
  rin:"わかりました。新しいデータが出たらモデルを修正する。それだけのことです",ploy:"わかった。リングで会おうね",fah:"はぁ！…いいよいいよ。でもリングではファー手加減しないからね！"};
/* v1.91.475 (Man): the friendship route's big moment — at closeness 75 + trust 40 she asks for a promise to walk the road together, instead of confessing.
   Both answers keep the promise; it lights 🤝 on her ladder, trust +5, morale +10. */
const PACT_EVENTS={
 kati:[{n:"nar",t:"夜十時、ジムの屋根の上。チェンマイの街の灯りとドイ・ステープが見える。カティはひざを抱えてあなたの隣に座った"},
  {n:"kati",f:"sad",t:"マネージャー、わたしが毎晩練習してたのは、やめたら全部またなくなっちゃう気がして怖かったからなんです。ジムも、人も…あの夜みたいに"},
  {n:"kati",f:"happy",t:"でもあなたは戻ってきてくれた。あの夏、あなたはわたしを堀に落としてバンコクに帰っちゃったけど、今度は戻ってきて、どこにも行かなかった"},
  {n:"kati",f:"flustered",t:"一つ約束してもらってもいいですか。わたしは毎試合全力で戦います。だからあなたもここにいてください。一緒に向こう岸までたどり着きましょう"}],
 mali:[{n:"nar",t:"マリは背中に何かを隠していた。ジャスミンの腕輪の花飾りで、ぎっしり編まれて、ベランダじゅうにいい香りが漂っている"},
  {n:"mali",f:"happy",t:"マリが自分で編んだんです。五歳のころから編んでるけど、これは人生で一番時間がかかりました～"},
  {n:"mali",f:"flustered",t:"お母さんが教えてくれたんです。腕輪の花飾りは、ずっとそばにいてほしい人にあげるものだって。わたしにはお兄ちゃんもお姉ちゃんもいなくて、弟や妹だけ…あなたに、わたしのもう一人の家族になってほしいんです"}],
 rin:[{n:"nar",t:"リンがタブレットを見せてくれた。ジムの全員を分析した表で、空欄が一つだけある"},
  {n:"rin",f:"happy",t:"その欄はあなたのです。書き忘れたわけじゃありません。あなたは変数じゃない。定数なんです"},
  {n:"rin",f:"flustered",t:"試合の結果がどうなっても、あなたはそこにいてくれる。人生で百パーセント信頼できる人は、片手の指でも数えきれないくらい少ない。あなたがその一人だと知っていてほしいんです"},
  {n:"rin",f:"happy",t:"一つだけ約束させてください。何があっても、私たちはいつも本当のことを言い合うと"}],
 ploy:[{n:"nar",t:"夜遅く、プロイが水を二本持って、スタジアムの前であなたを待っていた"},
  {n:"ploy",f:"pout",t:"業界の人は私を天才って呼ぶ。そう聞くと、まるで今まで何の努力もしてこなかったみたい"},
  {n:"ploy",f:"happy",t:"あなたは、別々のジムにいたのに、私の朝五時を見てくれた人"},
  {n:"ploy",f:"flustered",t:"約束を二つしよう。いつかリングの反対のコーナーに立つ日が来ても、私たちは憎み合わない。そして、手加減もしない"}],
 _ploy:[{n:"nar",t:"朝五時。プロイはお母さんのウーロン茶の水筒を、畑の縁にいるあなたの横に置き、何も聞かずに座った"},
  {n:"ploy",f:"happy",t:"子どもたちはよく、先輩がハードに練習できるのは天才だからって言う。私は一度も反論しなかった"},
  {n:"ploy",f:"flustered",t:"でもあなたは、私が毎朝四時五十五分に起きるのを見てくれてる…見てくれる人がいるだけで、もう一人で背負わなくていいんだ"},
  {n:"ploy",f:"happy",t:"約束しよう。どっちかが背負いすぎた日は、もう一人が言うこと。倒れるまで待たないで"}],
 fah:[{n:"nar",t:"ファーがあなたをジムの裏に引っぱり出した。何か大事な話がありそうな様子だ"},
  {n:"fah",f:"angry",t:"いい、ファーは一回しか言わないからね。そんな顔しないで"},
  {n:"fah",f:"flustered",t:"おばあちゃんが言ってた。本当の友達は、夜中の二時に電話しても出てくれる人だって"},
  {n:"fah",f:"happy",t:"あんたはファーの電話に毎回出てくれる。だからファーは決めたの。あんたはファーの親友。反対禁止！"}]};
const PACT_CH={
 kati:[["約束する。一緒にベルトまでたどり着こう","じゃあ指切りしましょう！…子どもじゃないですよ、これは儀式です"],["このジムは家だ。どこにも行かないよ","家…ですか。うん、その言葉、すごく好きです"]],
 mali:[["手首を差し出して、結んでもらう","花がしおれたら、マリのところに新しいのをもらいに来てくださいね。毎週編んであげます～"],["じゃあマリのために一つ編めるよう教えて","こんなに不器用な手で…いいですよ！マリが教えてあげます。どんなにゆがんでても着けますからね"]],
 rin:[["約束する。これからも定数でいるよ","よかったです。計算し直さなくて済みます"],["リンも僕の定数だよ","…このデータは記録しました。絶対に消しません"]],
 ploy:[["わかった。二つとも","よし。じゃあ違うコーナーにいても、私たちは並んで立てるね"],["それと、試合のあとは一緒にごはん食べに行こう","…店は私が選ぶ。あなたのおごりね"]],
 _ploy:[["約束する。それと明日の朝五時、一緒に走るよ","四時五十五分。遅れないでね。起こさないから"],["今日から始めよう。畑の溝掘りは僕がやる","…わかった。鍬は倉庫の裏にある。お茶淹れて待ってるね"]],
 fah:[["反対しない。親友は親友だ","よし！じゃあ拳を合わせよう"],["夜中の二時でも電話していいよ","誰がかけるかっての！…でも覚えとく"]]};
/* in her confession: "you matter to me — as my truest friend" turns it into the promise, and she does not ask again */
const PACT_TURN={kati:"…本当の友達、ですか。うん、あなたなら受け入れられます。言っちゃって恥ずかしいですけど",mali:"顔が真っ赤です…でも、その言葉はうれしいです。本当の友達、でいいですよ",
  rin:"わかりました。モデルを修正しました。結果はそれでも良好です。本当の友達です",ploy:"…いいよ。本当の友達だって同じくらい貴重だからね。受け入れたこと、後悔させないでよ",fah:"…いいよ！でもファーの本当の友達なら、夜中二時の電話に出なきゃだめだからね、文句禁止！"};
const pactOpt=(G,id)=>({t:"君は大切な人だ。本当の友達として",fx:G3=>{swear(G3,id);if(G3.noCnt)delete G3.noCnt[id];},then:[{n:id,f:"flustered",l:"casual",t:PACT_TURN[id]},{n:"nar",t:`🤝 ${G.F[id].name}：共に歩む約束・信頼 +5・士気 +10`}]});
/* old saves too: a girl you already turned down ("stay by my side") gets the promise scene once she is close enough */
const pk=(G,id,M)=>(G.F[id]&&G.F[id].camp==="player"&&M["_"+id])||M[id]; /* "_ploy": once she trains at Sirichai she says "พี่" */
const pactDue=(G,id)=>{const f=G.F[id];return !!f&&!!f.met&&(platonic(G,id)||leanOf(G,id)<0||isFriendz(G,id))&&!!PACT_EVENTS[id]&&!isPact(G,id)&&!isLovAny(G,id)&&!isAway(G,id)&&(f.bond||0)>=75&&(f.trust||0)>=40&&!G.seen["pact_"+id];};
function pactSteps(G,id){G.seen["pact_"+id]=true;const f=G.F[id];
  return [...pk(G,id,PACT_EVENTS).map(x=>({l:"casual",...x})),{choice:[...pk(G,id,PACT_CH).map(([t,r])=>({t,fx:G2=>{swear(G2,id);},
    then:[{n:id,f:"happy",l:"casual",t:r},{n:"nar",t:`🤝 ${f.name}：共に歩む約束・信頼 +5・士気 +10`}]})),
    ...(typeof xlIs==="function"&&xlIs(id)||!PACT_MORE[id]?[]:[{t:"\"本当は、友達以上の気持ちなんだ\"",fx:G2=>{if(G2.lean)delete G2.lean[id];},then:[{n:id,f:"flustered",l:"casual",t:PACT_MORE[id]},...cheatWarn(G,id),{choice:[
      {t:yesTxt(G,id,"友達としてじゃなく、君のことが好きだ"),fx:G3=>takeAny(G3,id),then:[{n:id,f:"flustered",l:"casual",t:yesLine(G,id)}]},
      {t:"今言ったことは忘れて。こうして友達でいるのが一番いい",fx:G3=>swear(G3,id),then:[{n:id,f:"happy",l:"casual",t:pk(G,id,PACT_CH)[0][1]},{n:"nar",t:`🤝 ${f.name}：共に歩む約束`}]}]}]}])]}];}
function swear(G,id){(G.pact=G.pact||{})[id]=absWeek(G);setFriend(G,id,true);if(G.friendz)delete G.friendz[id];add(G,id,"trust",5);add(G,id,"morale",10);}
const PACT_MORE={kati:"え…マネージャー、そんなこと言われたら、わたし勘違いしちゃいますよ",mali:"友達以上…ってどういう意味ですか。心臓がどきどきして、ちゃんと聞き取れません",
  rin:"…この変数は私のモデルにありません。もう少し説明してもらえますか",ploy:"…もう一回言って。聞き間違いじゃないか確かめたい",fah:"はぁ！？ちょ、ちょっと待って、何言ってんのあんた！"};

function pickTalk(f,rng){const pool=TALK[f.id];f.talked=f.talked||[];
  const c=pool.map((_,i)=>i).filter(i=>!f.talked.includes(i));if(!c.length)return null;
  const i=c[Math.floor(rng()*c.length)];f.talked.push(i);return pool[i];}
function freshLine(f,key,arr,rng){f.used=f.used||{};const u=f.used[key]=f.used[key]||[];let c=arr.map((_,i)=>i).filter(i=>!u.includes(i));
  if(!c.length){f.used[key]=[];c=arr.map((_,i)=>i).filter(i=>i!==u[u.length-1]);if(!c.length)c=[0];}
  const i=c[Math.floor(rng()*c.length)];f.used[key].push(i);return arr[i];}
function freshOnce(f,key,arr,rng){f.used=f.used||{};const u=f.used[key]=f.used[key]||[];const c=arr.map((_,i)=>i).filter(i=>!u.includes(i));if(!c.length)return null;const i=c[Math.floor(rng()*c.length)];u.push(i);return arr[i];}
function revealFact(G,f,key){if(!key||f.know[key])return null;f.know[key]=true;const P=PROFILES[f.id];
  if(key==="hobby")return `趣味：${P.hobby}`;if(key==="bday")return `誕生日：${P.bday}`;if(key==="blood")return `血液型：${P.blood}`;
  const m=key.match(/^(like|dislike)(\d)$/);if(!m)return null;
  return `${m[1]==="like"?"好きなもの":"苦手なもの"}: ${P[m[1]+"s"][+m[2]]}`;}
// v1.88: heart-level date spots play their own little scene, a different one each visit
function spotSteps(f,act){const L=typeof HEART_SPOT!=="undefined"&&HEART_SPOT[f.id]&&HEART_SPOT[f.id][act];if(!L||!L.length)return [];
  f.spotN=f.spotN||{};const k=f.spotN[act]||0;f.spotN[act]=k+1;return L[k%L.length];}
function dateScene(G,id,act){
  const f=G.F[id],A=ACTIVITIES[act],P=ACT_PREF[id]||{like:[],dislike:[]};const rng=Math.random; /* v1.91.451: anyone without a preference list counts every outing as "ok" instead of crashing */
  const pref=P.like.includes(act)?"like":P.dislike.includes(act)?"dislike":"ok";
  G.cash-=A.cost;G.freeUsed=true;f.hangWk=G.week;const D={score:pref==="like"?3:pref==="dislike"?-2:0,facts:[]};G._date=D;
  if(pref!=="ok"){const key="act_"+act;if(!f.know[key]){f.know[key]=pref;}}
  const look=act==="spar"?"train":"casual";
  /* v1.91.451 (Man, 11 Dec): Quick Mode lets you take Baiyok / Pailin out, but the date talk, moments and bond scenes are only written for the five girls — they get a short outing instead of a crash */
  if(typeof TALK==="undefined"||!TALK[id]){D.score+=2; /* stands in for the talk the five girls get, so the bond gain lands in the same range */const intro0=A.intro&&A.intro.length?freshLine(f,"inr_"+act,A.intro,rng):A.name;
    const mood={like:`${f.name}はここが気に入ったみたい——歩みがゆっくりになり、長く眺め、ジムにいるときよりよく笑う`,ok:`あなたと${f.name}は静かに一緒に過ごした。たくさん話さなくてもいい。それだけで十分だった`,dislike:`${f.name}はここにはあまり乗り気じゃないみたい。でも最後まで一言も文句を言わずにいてくれた`}[pref];
    return [{n:"nar",bg:A.bg,t:intro0},{n:"nar",t:mood},{inject:G2=>{const gain=Math.max(0,1+Math.round(D.score*.7)),b0=hTot(f);add(G2,id,"bond",gain);const real=Math.round((hTot(f)-b0)*2)/2;
      if(act==="spar"){f.a.iq=Math.min(stCap(f),f.a.iq+.3);f.a.guard=Math.min(stCap(f),f.a.guard+.3);f.fatigue=Math.min(100,f.fatigue+4);}
      return [{n:"nar",t:`親密度：${f.name} ${(real>=0?"+":"")+real}`}];}}];}
  const shuffle=a=>{const r=[...a];for(let i=r.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[r[i],r[j]]=[r[j],r[i]];}return r;};
  const talkStep=(T)=>[{n:id,f:"happy",l:look,t:T.q},{choice:shuffle(T.o).map(([t,sc,rep])=>({t,fx:G2=>{D.score+=sc;
       if(sc>=2){const fact=revealFact(G2,f,T.know);if(fact)D.facts.push(fact);}else if(T.know&&!f.know[T.know])D.missed=true;},
     then:[{n:id,f:sc>=2?"happy":sc<0?"sad":"flustered",l:look,t:rep}]}))}];
  const T1=pickTalk(f,rng);
  let mid;
  if(T1)mid=talkStep(T1);
  else{f.momentIdx=f.momentIdx||0;const M=MOMENTS[id];
    const quiet=[`あなたと${f.name}はたくさん話さなくても一緒に過ごせた。それだけで十分だった`,`${f.name}は今日の練習の話を長々としてくれた。あなたは最後まで聞いた`,`帰り道、${f.name}は少し歩みをゆるめた。今日が早く終わってほしくないみたいに`,`${f.name}はあなたが話した小さなことに笑って、今日は楽しかったと言った`];
    mid=f.momentIdx<M.length?[{n:"nar",t:M[f.momentIdx++]}]:[{n:"nar",t:typeof HANG_QUIET!=="undefined"&&HANG_QUIET[id]?[...HANG_QUIET[id],...M][(f.quietN=(f.quietN||0)+1,f.quietN-1)%(HANG_QUIET[id].length+M.length)]:freshLine(f,"quiet",quiet,rng)}];D.score+=1;}
  const intro=freshOnce(f,"in_"+act,A.intro,rng)||(A.intro&&A.intro.length?freshLine(f,"inr_"+act,A.intro,rng):null), /* v1.91.176 (Man): once every opening of a spot has been seen, they come round again instead of only the spot name */opener=freshOnce(f,"op_"+pref,OPENERS[id][pref],rng);
  const steps=[{n:"nar",bg:A.bg,t:intro||`${A.name}`},...(opener?[{n:id,f:pref==="dislike"?"sad":"happy",l:look,t:opener}]:[]),
    ...spotSteps(f,act),...mid,...dateTwist(G,f,D,look),
    {inject:G2=>{const gain=Math.max(0,1+Math.round(D.score*.7));const capped=false,b0=hTot(f);add(G2,id,"bond",gain);const real=Math.round((hTot(f)-b0)*2)/2,HL=heartLv(f),hleft=Math.max(0,Math.ceil((HL.need-HL.into)*2)/2);if(gain>=4)add(G2,id,"morale",4);
      if(act==="spar"){f.a.iq=Math.min(stCap(f),f.a.iq+.3);f.a.guard=Math.min(stCap(f),f.a.guard+.3);f.fatigue=Math.min(100,f.fatigue+4);}
      const tier=gain>=5?"great":gain>=2?"ok":"meh";
      f.closed=f.closed||{};const firstClose=!f.closed[tier];f.closed[tier]=true;
      const out=[...(firstClose?[{n:id,f:tier==="meh"?"sad":"happy",l:look,t:DATE_CLOSE[tier][id]}]:[]),
        {n:"nar",t:`親密度：${f.name} ${(real>=0?"+":"")+real}${HL.max?"・ハートが満タンになった":heartCapped(G2,f)?"・この章のハートが上限に達した":`・あと ${hleft} で ♥${HL.lv+1}`}${pref==="like"?"・彼女の好きなデートだ！":pref==="dislike"?"・彼女はここがあまり好きじゃないみたい":""}${D.facts.length?"・プロフィールに新しい情報："+D.facts.join(" / "):D.missed?"・心に響く答えをすれば、もっと話してくれそうだ":""}`}];
      if(typeof hasSignature!=="undefined"&&hasSignature(f)&&!G2.seen["sig_"+id]){G2.seen["sig_"+id]=true;out.push({n:"nar",t:`✦ 絆が必殺技を解放：${f.name}: "${SIGNATURE[id].name}" — ${SIGNATURE[id].desc}`});}
      if(f.bond>=40&&!G2.seen["b1_"+id]){G2.seen["b1_"+id]=true;out.push(...BOND_EVENTS[id].lv1.map(x=>({l:look,...x})));}
      else if(fork60Due(G2,id))out.push(...fork60Steps(G2,id,look));
      if(id==="fah"){f.fahDates=(f.fahDates||0)+1;const b1now=out.some(x=>x.n==="fah"&&BOND_EVENTS.fah.lv1.some(y=>y.t===x.t));
        if(f.fahDates>=2&&!b1now&&!G2.seen.fah_yai&&heartLv(f).lv<12){G2.seen.fah_yai=true;out.push(...FAH_YAI.map(x=>x.choice?x:({l:look,...x})));}}
      if(pactDue(G2,id))out.push(...pactSteps(G2,id));
      else if(f.bond>=75&&f.trust>=40&&RIVAL_LOVE.includes(id)&&f.camp==="player"&&(G2.season||1)>=2&&!isLov(G2,id)&&!exWait(G2,id)&&!G2.seen["love2_"+id]&&confGo(G2,id,1)){G2.seen["love2_"+id]=true;
        out.push(...LOVE_EVENTS[id].map(x=>({l:"casual",...x})),...cheatWarn(G2,id),{choice:[
          {t:yesTxt(G2,id,"僕も同じ気持ちだよ"),fx:G3=>takeLover(G3,id),then:[{n:id,f:"flustered",l:"casual",t:LOVE_YES[id]}]},
          {t:"ありがとう。でも、こうしてそばにいられる人でいたい",fx:G3=>{befriend(G3,id);add(G3,id,"trust",5);},then:[{n:id,f:"sad",l:"casual",t:LOVE_NO[id]||"…わかった"}]},pactOpt(G2,id),...takenOpt(G2,id)]});}
      else if(f.bond>=75&&f.trust>=40&&RIVAL_LOVE.includes(id)&&f.camp==="rival"&&!G2.seen["love_"+id]&&confGo(G2,id,1)){G2.seen["love_"+id]=true;out.push(...lvSteps(PROMISE_EVENTS[id],null,G2,id,true).flatMap(x=>x.choice?[...cheatWarn(G2,id),{choice:[...x.choice,...takenOpt(G2,id)]}]:[{l:"casual",...x}]),{inject:G3=>isProm(G3,id)?[{n:"nar",t:`関係／${f.name}：約束した ♡・この話はシーズン2に続く`}]:[]});}
      else if(f.bond>=75&&f.trust>=40&&!isLov(G2,id)&&!RIVAL_LOVE.includes(id)&&!G2.seen["love_"+id]&&confGo(G2,id,1)){G2.seen["love_"+id]=true;
        out.push(...LOVE_EVENTS[id].map(x=>({l:"casual",...x})),...cheatWarn(G2,id),{choice:[
          {t:yesTxt(G2,id,"僕も同じ気持ちだよ"),fx:G3=>takeLover(G3,id),then:[{n:id,f:"flustered",l:"casual",t:LOVE_YES[id]}]},
          {t:"ありがとう。でも、こうしてそばにいられる人でいたい",fx:G3=>{befriend(G3,id);add(G3,id,"trust",5);noteNo(G3,id);},then:[{n:id,f:"sad",l:"casual",t:LOVE_NO[id]}]},pactOpt(G2,id),...takenOpt(G2,id)]});}
      // v1.29.3: a second chance — she won't ask twice, but after a while she lets you know the door is still open
      else if(f.bond>=75&&f.trust>=40&&!isLov(G2,id)&&!exWait(G2,id)&&(RIVAL_LOVE.includes(id)?f.camp==="player"&&G2.seen["love2_"+id]:G2.seen["love_"+id])&&(isEx(G2,id)||noCnt(G2,id)<LOVE_ASK_MAX)&&loveNoGap(G2,id)>=2&&confGo(G2,id)){noteNo(G2,id); /* v1.91.68: Ploy and Fah get their second chances too once they train here (they had none — "close friend" for good) */
        out.push({n:id,f:"flustered",l:"casual",t:isEx(G2,id)?LOVE_EX[id]:LOVE_AGAIN[id]},...cheatWarn(G2,id),{choice:[
          {t:yesTxt(G2,id,isEx(G2,id)?"僕もまだ君のことを想ってる。もう一度付き合おう":"あの日は答えるのが早すぎた。僕も君と同じ気持ちだよ"),fx:G3=>takeLover(G3,id),then:[{n:id,f:"flustered",l:"casual",t:LOVE_YES[id]}]},
          {t:"これからも、こうしてそばにいさせて",fx:G3=>{befriend(G3,id);add(G3,id,"trust",2);},then:[{n:"nar",t:`${f.name}微笑んでうなずき、それ以上何も言わない`}]}]});}
      /* v1.90.3: hearts are there but trust is not — say so, players could not tell why nobody confessed */
      else if(platonic(G2,id)&&f.bond>=75&&(f.trust||0)<40&&LOVE_IDS.includes(id)&&!isPact(G2,id))out.push({n:"nar",t:`${f.name}まだ誰にも話していない心の内がある・信頼 ${Math.floor(f.trust||0)}/40`});
      else if(!platonic(G2,id)&&f.bond>=75&&(f.trust||0)<40&&!isLov(G2,id)&&!exWait(G2,id)&&LOVE_IDS.includes(id)&&(!RIVAL_LOVE.includes(id)||(f.camp==="rival"?!G2.seen["love_"+id]:(G2.season||1)>=2&&!G2.seen["love2_"+id])))
        out.push({n:"nar",t:`${f.name}まだ何かを言う勇気が出ないようだ・信頼 ${Math.floor(f.trust||0)}/40`});
      if(G2._almost===id){delete G2._almost;out.push(...almostSteps(G2,f));}
      if(!out.some(x=>x.choice||x.inject))out.push(...dateMoment(G2,id));
      return out;}}];
  if(romOf(G,id)&&LOVER_DATES[id]){f.lovIdx=f.lovIdx||0;const lw=(G.lovWk||{})[id],since=absWeek(G)-(lw!=null?lw:absWeek(G)-1);
    if(f.lovIdx<LOVER_DATES[id].length&&since>=LOVER_WK[f.lovIdx]){const sc=lvSteps(LOVER_DATES[id][f.lovIdx++],D,G,id,false);D.score+=2;return [...sc,steps[steps.length-1]];}}
  if(isPact(G,id)&&!romOf(G,id)&&PACT_DATES[id]&&f.camp==="player"){f.pactIdx=f.pactIdx||0;const since=absWeek(G)-G.pact[id];
    if(f.pactIdx<PACT_DATES[id].length&&since>=PACT_WK[f.pactIdx]){const sc=lvSteps(PACT_DATES[id][f.pactIdx++],D,G,id,false);D.score+=2;return [...sc,steps[steps.length-1]];}}
  return steps;
}


/* v1.91.475 (Man: "the friendship route needs a story just as beautiful"): two dates of their own after the promise (3 and 10 weeks on),
   built like LOVER_DATES (choices score the date) — everyday life, the third layer of each girl, no romance */
const PACT_WK=[3,10];
const PC=(t,sc,then)=>({t,sc,then});
const PACT_DATES={
 kati:[[{n:"nar",bg:"market",t:"朝七時。カティはあなたを朝市の小さなコーヒー屋台の前に引っぱってきた。手書きの看板には「ヌンのコーヒー」"},
   {n:"nar",show:[{id:"npc:nun"}],t:"カティの小学一年からの親友ヌンは、あなたを頭のてっぺんからつま先まで眺め回し、大きな声でカティに聞いた"},
   {n:"kati",f:"happy",l:"casual",t:"そういうのじゃないってば！うちのジムの仲間だよ。うちのジムを続けられるようにしてくれた人"},
   {n:"nar",t:"ヌンはゆっくりうなずき、カティのよりも大きいカップでコーヒーを淹れてくれた。「じゃあティのことちゃんと見ててね。この子、練習しすぎてごはん忘れるから」"},
   {choice:[PC("毎日練習のあと、カオマンガイに引きずっていくよ",3,[{n:"kati",f:"flustered",l:"casual",t:"二人で組んだんですか！いいですよ、でもヌンも一緒に来てね"}]),
     PC("ヌンとカップで乾杯する",2,[{n:"kati",f:"happy",l:"casual",t:"あはは、ヌンは誰とも乾杯なんてしたことないんですよ。あなたのこと認めたんですね"}])]}],
  [{n:"nar",bg:"gym",t:"夜十一時。ジムの明かりは一つだけ。カティは毎晩と同じようにサンドバッグを蹴っている"},
   {n:"kati",f:"sad",l:"casual",t:"マネージャー…休むべきなのはわかってます。でも明かりを消したら、一日をただ終わらせちゃう気がして"},
   {n:"nar",t:"あなたは答えず、サンドバッグを押さえに行き、百回になるまで一発ずつ蹴りを数えた"},
   {n:"kati",f:"happy",l:"casual",t:"百回！じゃあ今夜は一緒に明かりを消しましょうね"},
   {choice:[PC("一緒にスイッチを押す",3,[{n:"nar",t:"最後の明かりが消えた。外は、道が見えるくらい月が明るい"},{n:"kati",f:"happy",l:"casual",t:"八歳のときから、一人で明かりを消さなかったのは今夜が初めてです"}]),
     PC("明日も数えに来るよ",2,[{n:"kati",f:"happy",l:"casual",t:"じゃあ明日は七十回でいいです。上手に休めるように頑張ってみます"}])]}]],
 mali:[[{n:"nar",bg:"market",t:"マリはデーンおばさんが書いた長い買い物リストを持って、あなたをジムの台所の買い出しに連れていった"},
   {n:"nar",t:"八百屋のおばさんが37バーツ多く請求した。マリは電卓より速く暗算して、にっこり笑って返金を求め、一バーツもまけなかった"},
   {n:"mali",f:"happy",l:"casual",t:"五歳から花輪を売ってたんです。お釣りを一バーツ間違えただけで、お母さんにはバレました"},
   {choice:[PC("その速い暗算、教えてよ",3,[{n:"mali",f:"happy",l:"casual",t:"いいですよ！これからジムの帳簿はマリがタダでチェックします。カノムクロック一皿と引き換えに"}]),
     PC("しっかりしてるね",2,[{n:"mali",f:"pout",l:"casual",t:"しっかりしてますよ～。それに謝りもしません。全部うちのジムのお金なんですから"}])]}],
  [{n:"nar",bg:"camp",t:"木曜の夜、ニュースのあとのドラマの最終回。マリとファーがゴザの上でぎゅうぎゅうに座っていて、真ん中にちょうど一人分の空きがある"},
   {n:"mali",f:"happy",l:"casual",t:"ここに座ってください！ファー先輩がこっそり見てること、誰にも言っちゃだめですよ"},
   {n:"nar",t:"主人公が港でヒロインのもとへ戻ってくる場面で、マリは泣き、ファーは目にほこりが入ったと言った。あなたは両側にティッシュを渡した"},
   {n:"mali",f:"flustered",l:"casual",t:"チャイヤーの家では、毎晩お母さんと弟たちとこうやってぎゅうぎゅうでドラマを見てたんです…今夜は家に帰ったみたいです"},
   {choice:[PC("じゃあ木曜の夜は三人の夜だね",3,[{n:"mali",f:"happy",l:"casual",t:"決まりです！マリ、毎週カノムクロック用意しますね"}]),
     PC("ファーにもう一枚ティッシュを渡す",2,[{n:"nar",t:"ファーは何も言わずに受け取り、マリは泣きながら笑った"}])]}]],
 rin:[[{n:"nar",bg:"camp",t:"月に一度のボードゲームの夜。リンはモノポリーで、運任せにサイコロを振るマリに三連敗した"},
   {n:"rin",f:"pout",l:"casual",t:"こんな確率が三回連続で起きるはずがありません。リベンジを要求します"},
   {n:"nar",t:"リンはあなたを自分の側に座らせ、紙二枚にわたる作戦を耳打ちした"},
   {choice:[PC("リンの作戦どおりに全部やる",3,[{n:"nar",t:"四戦目、あなたとリンのチームが勝った。リンはいつもより丁寧な字で、結果を黒い手帳に記録した"},{n:"rin",f:"happy",l:"casual",t:"このチームは勝率百パーセントです。常設チームにしましょう"}]),
     PC("マリみたいに運任せで振ってみない？",2,[{n:"nar",t:"リンは三秒ためらってから、何も考えずに振った。六のゾロ目が二回"},{n:"rin",f:"flustered",l:"casual",t:"…このデータに有意性はありません。でも楽しいです"}])]}],
  [{n:"nar",bg:"night",t:"リンが黒い手帳を見せてくれた。書いたばかりの新しいページが開いている"},
   {n:"rin",f:"flustered",l:"casual",t:"この項目は「計算しなくていい人」です。プレーウと、それからあなた"},
   {n:"rin",f:"happy",l:"casual",t:"ほかの人とは、話す前に必ず考えます。この二人とは、話してから考えるんです。とても変ですが、危険ではありません"},
   {choice:[PC("僕の手帳にもリンの名前を書かせて",3,[{n:"rin",f:"flustered",l:"casual",t:"…あなたはこういう手帳を持っていませんよね。買ってあげます。同じ黒いのを"}]),
     PC("プレーウは自分がこのページにいるって知ってるの？",2,[{n:"rin",f:"happy",l:"casual",t:"写真を送りました。プレーウはミームを三つ返してきたので、私はグラフで返しました"}])]}]],
 ploy:[[{n:"nar",bg:"camp",t:"朝五時。プロイはいつもどおり村の周りを走っているが、今日はいつもの半分の速さだ"},
   {n:"ploy",f:"happy",l:"casual",t:"ついてきて。急がなくていい。後ろじゃなくて、隣を走るの"},
   {n:"nar",t:"一周目が終わると、いつもどおりプロイのお父さんから電話がかかってきた。電話の向こうで、ストップウォッチを押すカチッという音がかすかに聞こえる"},
   {choice:[PC("娘さんは友達を待ってるからペースを落としてるんだとお父さんに伝えて",3,[{n:"ploy",f:"flustered",l:"casual",t:"…父さんが笑った。朝五時に父さんの笑い声を聞いたの、久しぶり"}]),
     PC("もう一周走る",2,[{n:"ploy",f:"happy",l:"casual",t:"大丈夫？…いいよ、この周は先に着いたほうがカオニャオ・ムーピンおごりね"}])]}],
  [{n:"nar",bg:"night",t:"ジムのカラオケの夜。プロイはいつものように部屋の隅に座っている。ファーがマイクを差し出したが、彼女は首を振った"},
   {n:"ploy",f:"flustered",l:"casual",t:"母さんの歌…大勢の前じゃ歌えないよ"},
   {choice:[PC("じゃあデュエットしよう。僕が音痴な声でかき消すから",3,[{n:"nar",t:"あなたは一節目から音を外し、部屋じゅうが笑った。プロイの声は少しずつ大きくなり、やがてあなたの声をすっかりかき消した"},{n:"ploy",f:"happy",l:"casual",t:"…この動画、母さんに送る。今度はファーに脅されなくても"}]),
     PC("歌わなくていいよ。ここで一緒に聞いてよう",2,[{n:"ploy",f:"happy",l:"casual",t:"ありがと…でも最後のサビは鼻歌で歌うから。こっち見ないでね"}])]}]],
 fah:[[{n:"nar",bg:"camp",t:"おばあちゃんのバイクのエンジンがかからない。ファーはバイクの横にしゃがみ、レンチをあなたに持たせた"},
   {n:"fah",f:"pout",l:"casual",t:"何も測らなくていい！音だけ聞いて。ここ、空気が漏れてる。聞こえる？"},
   {n:"nar",t:"あなたには何も聞こえなかったが、うなずいた。ファーはすぐに見抜いて、笑いすぎて地面に座りこんだ"},
   {choice:[PC("聞こえるようになるまで教えてよ",3,[{n:"fah",f:"happy",l:"casual",t:"いいよ！ジョー兄ちゃんはファーに三か月で教えたけど、あんたは三年ね、あはは"}]),
     PC("じゃあ懐中電灯を持っておくよ",2,[{n:"fah",f:"happy",l:"casual",t:"うん、しっかり持っててよ。あんたはファーが今まで持った中で最高の助手だよ。一人しかいないけど"}])]}],
  [{n:"nar",bg:"river",t:"ファーのおばあちゃんが、ピン川沿いの木造の家での夕食にあなたを招いた。ファーは関所の番人のように腕を組んで戸口に立っている"},
   {n:"nar",t:"おばあちゃんはあなたにゲーンハンレーを山盛りよそい、ファーにそっと、この人は誰かと尋ねた"},
   {n:"fah",f:"flustered",l:"casual",t:"だから言ったでしょ、おばあちゃん！ファーの親友！それ以外じゃない！親友！"},
   {n:"nar",t:"おばあちゃんは笑って、ジムに持って帰るようにお弁当をもう一つ持たせてくれた。「孫の親友なら、おばあちゃんのもう一人の孫だよ」"},
   {choice:[PC("おばあちゃんに手を合わせ、また来ると約束する",3,[{n:"fah",f:"happy",l:"casual",t:"ねえ、おばあちゃんがファー以外にあんなに山盛りよそったことないんだよ。わかってる？"}]),
     PC("おばあちゃんにゲーンハンレーのレシピを聞く",2,[{n:"fah",f:"happy",l:"casual",t:"おばあちゃん、レシピは半分しか教えないって。残りの半分は、来て作るところを見なさいってさ"}])]}]]};

/* v1.91.475 (Man: "the four champions, Baiyok and Pailin — the same standard"): crossroads at 60, the promise at 75, two scenes after it.
   Champions once they train at Sirichai; Baiyok and Pailin once their arc is open. Their scenes play as camp events, not on dates. */
Object.assign(FORK60,{
 baibua:[{n:"nar",t:"バイブアが蓮池のそばで、あなたにチャップセン（筋を押すマッサージ）を教えてくれた。手は軽いのに、毎回ちゃんとツボを押さえる"},{n:"baibua",f:"happy",t:"マネージャー、すごく凝ってます…今度どこか疲れたら、わたしに言ってくださいね"},
  ["バイブアのマッサージ、僕専用で予約させて","専用ですか…じゃあ予約帳の最初のページに書いておきますね"],["この方法をジムのみんなにも教えてあげて","いいですね！これからはうちのジムの選手、みんな自分たちでマッサージできるようになります"]],
 tabtim:[{n:"tabtim",f:"happy",t:"マネージャーさん！あたし新しいバンファイ（ロケット花火）作ったんだけど、名前が決まらないの。一緒に考えて"},
  ["僕たち二人の名前をつけよう。タプティムとマネージャー","もう！そんな名前つけたら、ピマーイじゅうにバレちゃうよ！"],["「シリチャイ全員」にしよう","それいい！ジム全員のバンファイ、ペット兄ちゃんのより絶対高く上がるよ"]],
 chaba:[{n:"nar",t:"夜十時、チャバーからのメッセージが届いた。「暇？」続いて「なんでもない」。十分後、「…ちょっと下りてきて」"},{n:"chaba",f:"sad",t:"今夜は風が強い。チャバー、眠れない"},
  ["じゃあ風がおさまるまで、ここで一緒に座ってよう","…動かないで"],["食堂のテレビをつけて、みんなで試合の再放送を見る","…いいよ。この試合は負ける。チャバー、1ラウンド目でわかった"]],
 alicia:[{n:"alicia",f:"happy",t:"ねえ、Vlogチームが今日の舞台裏動画を上げたいんだって。キャプション、何にしましょう"},
  ["「最高の一日」とだけ書いて","…That's too cute. 投稿はできないけど、下書きに残しておきます"],["「Team Sirichai」と書いて、ジムの全員をタグ付けして","Perfect! メイベルとミニーからもうコメントが来てますよ"]],
 prod_B:[{n:"nar",t:"バイヨックが小さなスケッチブックを見せてくれた。最新のページは水彩画で、二人がリングの脇に座っている"},{n:"prod_B",f:"happy",t:"まだ終わってない。真ん中に何色を塗ればいいかわからない"},
  ["そこに二人の色を塗ろう","…二色を混ぜたら何色になるかわからない。やってみる"],["ジムのみんなも描き足して、ページをいっぱいにしよう","いっぱいに…わかった。水がたくさん要る"]],
 pailin:[{n:"pailin",f:"happy",t:"ねえ、90年代の歌のコンサートのチケットが二枚あるんです。プロイは都合がつかなくて。誰を誘いましょうか"},
  ["僕が行くよ。二人で十分","…答えが速すぎて、タイムを計る暇もありませんでした"],["もう一枚買って、プロイも誘って三人で行こう","プロイが入っている提案なら、私はいつでも受けます"]]});
Object.assign(PACT_EVENTS,{
 baibua:[{n:"nar",t:"バイブアがタイ・ルー柄の小さな織物をあなたに差し出した。端にはまだ糸が残っている"},
  {n:"baibua",f:"happy",t:"おばあちゃんが教えてくれたんです。一枚の布には縦糸と横糸が要る、どっちが欠けても布にはならないって"},
  {n:"baibua",f:"flustered",t:"わたしは小さな声で話すし、いつも先に謝っちゃう…でもマネージャーといると、謝らなくていいんです"},
  {n:"baibua",f:"happy",t:"約束させてくださいね。どっちの家に何があっても、わたしたちはお互いの縦糸になろうって"}],
 tabtim:[{n:"nar",t:"タプティムはジムの裏のごはんの輪の真ん中で、大きな臼でソムタムを作り、最初の一皿をあなたのほうへ滑らせた"},
  {n:"tabtim",f:"happy",t:"うちでは、最初の一皿は家族にあげるんだよ"},
  {n:"tabtim",f:"sad",t:"ペット兄ちゃんもニン兄ちゃんも、言葉にしないでかわいがってくれるタイプだから、あたしの愚痴を最後まで聞いてくれるお兄ちゃんはいなかったの"},
  {n:"tabtim",f:"flustered",t:"マネージャーさん、約束だよ。あたしが倒れたらマネージャーさんが引っぱり上げて、マネージャーさんが倒れたらあたしが引っぱり上げる"}],
 chaba:[{n:"nar",t:"チャバーはあなたをジムの裏の船着き場に連れていき、長いこと縄を結んでいた"},
  {n:"chaba",f:"happy",t:"この結び方、兄ちゃんに教わった。結んだらほどけない。嵐でもほどけない"},
  {n:"chaba",f:"sad",t:"チャバーは口数が少ない。何を考えてるかわからないって言われる…マネージャーはわかってくれる"},
  {n:"chaba",f:"flustered",t:"約束して。たくさん話さなくていい。この結び目みたいに、ここにいてくれればいい"}],
 alicia:[{n:"nar",t:"撮影が終わったあとのロッブリーのひまわり畑。アリシアはサングラスを外した。周りにカメラは一台もない"},
  {n:"alicia",f:"sad",t:"アイドルになってから、みんないつも私から何かを欲しがったんです。動画、写真、再生数"},
  {n:"alicia",f:"happy",t:"でもあなたは一度も何も求めなかった…you just stay."},
  {n:"alicia",f:"flustered",t:"Promise me. 私が売れても落ちぶれても、台本なしの友達でいてくださいね"}],
 prod_B:[{n:"nar",t:"バイヨックがフィルム写真を一枚差し出した。リングの脇に立つあなたの写真で、裏に「1」と書いてある"},
  {n:"prod_B",f:"happy",t:"写真には全部番号を書く。これはミットでもサンドバッグでもない、最初の一枚"},
  {n:"prod_B",f:"sad",t:"ずっと二番だった。ずっと補欠だった"},
  {n:"prod_B",f:"flustered",t:"あなたは一度もそういう目で見なかった。約束しない？これからはお互いの一番の友達だって"}],
 pailin:[{n:"nar",t:"パイリンはお父さんの腕時計をテーブルに置き、ストップウォッチを押して、止めなかった"},
  {n:"pailin",f:"sad",t:"父は私たち姉妹に、自分より弱い人をいじめるなと教えました。私は一生それを守ってきて、そのたびに代償を払ってきました"},
  {n:"pailin",f:"happy",t:"あなたは一度も、私にもっと穏やかにしろとは言いませんでした"},
  {n:"pailin",f:"flustered",t:"一つだけ約束してください。また私が一人で正しいことの側に立たなきゃいけない日が来たら、あなたが隣に立っていてほしいんです"}]});
Object.assign(PACT_CH,{
 baibua:[["約束する。いつでもバイブアの縦糸になるよ","…ありがとうございます。布の端まで織り上げて、二人の家に半分ずつ取っておきましょうね"],["じゃあ一列だけ機織りを教えて","マネージャーの手、わたしが始めたころみたいにかちこちですね…布になるまで教えてあげます"]],
 tabtim:[["約束する。倒れたら引っぱり上げ合おう","そのとおり！最初の一皿食べて。どんなに辛くても全部食べなきゃだめだよ"],["じゃあこれから毎晩、タプティムの愚痴を聞くよ","もう、あたし一晩じゅう愚痴るよ。マネージャーさん絶対先に寝ちゃうって、あはは"]],
 chaba:[["同じ結び方で手首に結ぶ","…しっかりしてる。絶対ほどけない"],["この結び方、教えて","三回間違えた…大丈夫。チャバー、できるまで教える"]],
 alicia:[["Promise. 台本なし","Deal! …今日のこと覚えておきます。動画なんて撮らなくていい"],["じゃあ私は、友達として一番のファンになりますね","チケットのいらないファン…最前列の席は、いつでもあなたのために空けておきます"]],
 prod_B:[["約束する。一番の友達だ","…一番。一番になったことなんてなかった。大事にする"],["君のことも写真に撮らせて。番号2として","…いいよ。でも笑えって言うのは禁止"]],
 pailin:[["約束する。君の隣に立つよ","…ちょうど三分計れました。今年一番の三分間です"],["腕相撲を一回しよう。約束の儀式として","…手加減しませんよ。腕、覚悟しておいてください"]]});
Object.assign(PACT_MORE,{baibua:"え…？今マネージャー、何て言ったんですか。よく聞こえなくて…",tabtim:"えっ！マネージャーさん、何言ってんの…唐辛子のせいで耳がおかしくなったんだ、もう一回言って",
  chaba:"…もう一回言える？チャバー、聞き取れなかった",alicia:"Wait… what? 今なんて言いました？スローモーションでもう一回お願いします"});
Object.assign(PACT_TURN,{baibua:"本当の友達…はい、わかりました。わたしもうれしいです。顔は赤いですけど",tabtim:"本当の友達…いいよ！あたしはお調子者だけど、この言葉は絶対忘れない",
  chaba:"…本当の友達。いいね。チャバー、それでいい",alicia:"Best friend… okay. 受け取ります。この言葉、あなたが思ってるより価値があるんですよ"});
Object.assign(PACT_DATES,{
 baibua:[[{n:"nar",bg:"camp",t:"バイブアはあなたをターサオにあるお母さんのスパへ連れていった。ルークプラコップ（ハーブボール）の香りが東屋じゅうに漂っている"},{n:"baibua",f:"happy",l:"casual",t:"うちのジムの選手の回復が早いのは、お母さんのレシピのハーブボールのおかげなんです。今日はマネージャーに包み方を教えますね"},
   {choice:[PC("まずバイブアのために一つ包む",3,[{n:"baibua",f:"flustered",l:"casual",t:"すごくゆがんでます…でも次の試合の前に使うまで取っておきますね"}]),PC("クルー・デーンにも包んで持っていこう。ひざがよくなるように",2,[{n:"baibua",f:"happy",l:"casual",t:"本当に優しいですね。お母さん、クルー・デーンにもう十個包むって言ってます"}])]}],
  [{n:"nar",bg:"market",t:"街なかのお寺の祭り。子ども向けのポニー乗りがあった。バイブアは急に立ち止まり、あなたの後ろに隠れた"},{n:"baibua",f:"flustered",l:"casual",t:"タプティムには内緒ですよ…わたし、小さいころから馬が怖いんです"},
   {choice:[PC("通り過ぎるまで、前に立って隠してあげる",3,[{n:"baibua",f:"happy",l:"casual",t:"…マネージャーが完全に隠してくれたので、一頭も見えませんでした"}]),PC("この秘密は守る。タプティムには絶対知られない",2,[{n:"baibua",f:"happy",l:"casual",t:"約束ですよ。もしタプティムにバレたら、誰が言ったかすぐわかりますからね"}])]}]],
 tabtim:[[{n:"nar",bg:"market",t:"朝市でタプティムがソムタムの臼を構えて商売をしている。あなたはパパイヤの皮むきを手伝う"},{n:"tabtim",f:"happy",l:"casual",t:"そんなむき方したら、パパイヤが泣いちゃうよ、マネージャーさん！"},
   {choice:[PC("ちゃんと作れるように教えて",3,[{n:"tabtim",f:"happy",l:"casual",t:"いいよ！最初の一臼は唐辛子十本。マネージャーさんが泣かなかったら、臼をあげる"}]),PC("会計係のほうがいいな",2,[{n:"tabtim",f:"happy",l:"casual",t:"いいね。計算間違えたら、お給料はパパイヤで天引きね"}])]}],
  [{n:"nar",bg:"camp",t:"タプティムのお母さんがピマーイからビデオ通話をかけてきた。後ろにはシルクの織機がある"},{n:"tabtim",f:"happy",l:"casual",t:"お母さん！この人がマネージャーさん。もう一人のお兄ちゃんみたいな人だって話したでしょ"},{n:"nar",t:"タプティムのお母さんはイサーン語で早口に話し、シルクの布を掲げて見せた"},
   {choice:[PC("お母さんに手を合わせ、布がとてもきれいだとほめる",3,[{n:"tabtim",f:"happy",l:"casual",t:"お母さん、マネージャーさんに一枚織ってあげるって！断るの禁止だよ。お母さんは家族にしか織らないんだから"}]),PC("タプティムはジムでとても頑張っているとお母さんに伝える",2,[{n:"tabtim",f:"flustered",l:"casual",t:"もう、お母さん泣いちゃった…お母さんの前でそういうこと言わないで、あたしまで泣いちゃう"}])]}]],
 chaba:[[{n:"nar",bg:"camp",t:"チャバーのお兄さんがラワイからビデオ通話をかけてきた。桟橋の端で車いすに座っている"},{n:"chaba",f:"happy",l:"casual",t:"兄ちゃん、この人マネージャー。チャバーの友達"},{n:"nar",t:"お兄さんはゆっくりうなずいた。「お前にも友達ができたのか」"},
   {choice:[PC("チャバーはジムで一番強いとお兄さんに伝える",3,[{n:"chaba",f:"flustered",l:"casual",t:"…兄ちゃんが笑った。兄ちゃんがこんなに長く笑うの、見たことない"}]),PC("お兄さんをジムに招いて、チャバーの試合を見てもらう",2,[{n:"chaba",f:"happy",l:"casual",t:"…兄ちゃんが来たら、チャバー勝ってみせる。心配いらない"}])]}],
  [{n:"nar",bg:"market",t:"市場のぬいぐるみ屋で、チャバーはいつになく長くショーケースの前に立ち止まった。顔はいつもどおり無表情だ"},{n:"chaba",f:"pout",l:"casual",t:"欲しくない"},
   {choice:[PC("彼女が見つめていたのを買ってあげる",3,[{n:"chaba",f:"flustered",l:"casual",t:"…欲しくない。でも取っておく"}]),PC("じゃあジムに飾って、みんなに見せよう",2,[{n:"chaba",f:"happy",l:"casual",t:"…いい。チャバーから見える場所に置いて"}])]}]],
 alicia:[[{n:"nar",bg:"gym",t:"夜中の一時、アリシアに練習室へ呼ばれた。メイベルとミニーもビデオ通話でつながっている"},{n:"alicia",f:"happy",l:"casual",t:"新しい振り付けなの。カメラじゃない観客が必要で"},
   {choice:[PC("立ち上がって一緒に踊る",3,[{n:"alicia",f:"happy",l:"casual",t:"Oh my god、あなたムエタイロボットみたいに踊る！ミニー、笑いすぎて椅子から落ちちゃいました"}]),PC("最後まで座って見て、大きな拍手をする",2,[{n:"alicia",f:"flustered",l:"casual",t:"…Thank you. 練習中にこんなふうに拍手してくれる人なんていなかった"}])]}],
  [{n:"nar",bg:"market",t:"花屋の前で、アリシアは長いこと迷っていた"},{n:"alicia",f:"happy",l:"casual",t:"毎年誕生日に、母がひまわりを一輪買ってくれるんです。今年は私が母に買ってあげたくて。選ぶのを手伝ってください"},
   {choice:[PC("一番お日さまのほうを向いている花を選ぶ",3,[{n:"alicia",f:"happy",l:"casual",t:"母が言ってたのと同じです…You remembered."}]),PC("花束ごと買って、これまでの年の分も全部お母さんに贈ろう",2,[{n:"alicia",f:"flustered",l:"casual",t:"…I'm gonna cry. こんなに大きな花束、母から絶対電話が来ます"}])]}]],
 prod_B:[[{n:"nar",bg:"market",t:"街の古い写真屋で、バイヨックはジムで撮った最初のフィルムの現像を待っている"},{n:"prod_B",f:"happy",l:"casual",t:"このフィルムは三十六枚…十枚にあなたが写ってる。わざとじゃない"},
   {choice:[PC("残りの二十六枚は誰？",3,[{n:"prod_B",f:"happy",l:"casual",t:"みんな。カティ、マリ、ファー…クルー・デーンが寝てるのが二枚"}]),PC("大きく引き伸ばして、ジムの壁に飾ろう",2,[{n:"prod_B",f:"flustered",l:"casual",t:"…壁いっぱい。自分の写真がどこかの壁に飾られたことなんてない"}])]}],
  [{n:"nar",bg:"camp",t:"仏日の朝。バイヨックは木のテーブルに水彩紙を広げ、もう一本の筆をあなたに差し出した"},{n:"prod_B",f:"happy",l:"casual",t:"一緒に描こう。どこに描いてもいい。それを絵につなげる"},
   {choice:[PC("紙の真ん中に水色をひと塗りする",3,[{n:"prod_B",f:"happy",l:"casual",t:"この色を、絵の中の全部の色に混ぜていく"}]),PC("ジムのみんなの顔を子どもみたいに描く",2,[{n:"prod_B",f:"flustered",l:"casual",t:"…全然うまくない。好き。取っておく"}])]}]],
 pailin:[[{n:"nar",bg:"cafe",t:"パイリンはあなたをニマン通りのカフェに連れていき、ベクタージムの帳簿の表をタブレットで開いた"},{n:"pailin",f:"happy",l:"casual",t:"チェンマイ支部に、信頼できる会計監査役が必要なんです。あなた、帳簿をつけたことがありますよね"},
   {choice:[PC("タダで見てあげる。代わりに毎月ごはんをおごって",3,[{n:"pailin",f:"happy",l:"casual",t:"取引成立です。毎月のごはんで、毎月の監査。私の得ですね"}]),PC("プロイにも帳簿のつけ方を教えてあげて。姉妹で誰にも頼らずに済むように",2,[{n:"pailin",f:"flustered",l:"casual",t:"…プロイは絶対文句を言います。でも授業料は私が払いますね"}])]}],
  [{n:"nar",bg:"camp",t:"パイリンはコラートのお父さんに電話をかけ、スピーカーにしてあなたにも聞かせた"},{n:"pailin",f:"happy",l:"casual",t:"お父さん、この人は私の友達…データから来たわけじゃない友達です"},{n:"nar",t:"お父さんは少し黙ってから、この友達は山を駆け上がれるのかと尋ねた"},
   {choice:[PC("走れますとお父さんに言い、パイリンをいい子に育ててくれてありがとうと伝える",3,[{n:"pailin",f:"flustered",l:"casual",t:"…父が、あなたのタイムも計ってくれるそうです。つまり、あなたを家族の一員に数えたということです"}]),PC("パイリンは今も力が強いですとお父さんに伝える",2,[{n:"pailin",f:"happy",l:"casual",t:"父が「力が強いのはいいことだ、わしの娘だからな」って…この言葉、十年ぶりに聞きました"}])]}]]});
const XFR=["baibua","tabtim","chaba","alicia","prod_B","pailin"];
const xfOn=(G,id)=>{const f=G.F[id];if(!f||isAway(G,id))return false;if(id==="prod_B"||id==="pailin")return typeof xlOn==="function"&&xlOn(G,id);return !!(G.region&&G.region.joined&&G.region.joined[id]!=null&&f.camp==="player");};
for(const id of XFR){
  EVENTS.push({id:"xf60_"+id,look:"casual",bg:"camp",pri:30,when:G=>xfOn(G,id)&&(G.F[id].bond||0)>=60&&(G.F[id].bond||0)<75&&!isLovAny(G,id)&&!platonic(G,id)&&!G.seen["f60_"+id],steps:[{inject:G=>fork60Steps(G,id,"casual")}]});
  EVENTS.push({id:"xpact_"+id,look:"casual",bg:"camp_night",pri:40,when:G=>xfOn(G,id)&&pactDue(G,id),steps:[{inject:G=>pactSteps(G,id)}]});
  [4,10].forEach((wk,k)=>EVENTS.push({id:"xpd_"+id+"_"+k,look:"casual",bg:"camp",pri:25,when:G=>xfOn(G,id)&&isPact(G,id)&&!isLovAny(G,id)&&absWeek(G)-G.pact[id]>=wk&&(k===0||!!G.seen["xpd_"+id+"_0"]),steps:[{inject:G=>lvSteps(PACT_DATES[id][k],null,G,id,false)}]}));}
/* the year-end line for a sworn friend, after her own year-end scene */
const PACT_END={kati:[{n:"kati",f:"happy",l:"casual",t:"来年も一緒にジムの明かりを消しましょうね。もう怖いから練習してるんじゃありません。リングの脇で待っててくれる人がいるから練習してるんです"}],
 mali:[{n:"mali",f:"happy",l:"casual",t:"マリのカノムクロック屋さん、窓際の席をあなたのために予約しておきましたよ。家族だから、一バーツも払わなくていいんです～"}],
 rin:[{n:"rin",f:"happy",l:"casual",t:"三か年計画のどのページにもあなたの名前があります。私が計算しなくていい、唯一の欄に"}],
 ploy:[{n:"ploy",f:"happy",l:"casual",t:"来年も一緒に朝五時に走ろうね。どんなにゆっくりでもいい。隣を走ってくれれば"}],
 fah:[{n:"fah",f:"happy",l:"casual",t:"おばあちゃんが、来年の大晦日も来なさいって。ファーが誘ったんじゃないからね！おばあちゃんが誘ったの！でもファーは家の前で待ってる"}]};
Object.assign(PACT_END,{baibua:[{n:"baibua",f:"happy",l:"casual",t:"来年も一緒に布を織りましょうね。わたしたちの布、まだ出来上がってないんです"}],
 tabtim:[{n:"tabtim",f:"happy",l:"casual",t:"来年もソムタムの最初の一皿はマネージャーさんのだよ。もう予約しといたから"}],
 chaba:[{n:"chaba",f:"happy",l:"casual",t:"…来年も、結び目は今と同じくらいきつい。チャバーが確かめた"}],
 alicia:[{n:"alicia",f:"happy",l:"casual",t:"Happy New Year. 来年も私たちは台本なしでいきましょうね"}],
 prod_B:[{n:"prod_B",f:"happy",l:"casual",t:"今年はあなたの写真が十二枚。来年はまた一から数え直す"}],
 pailin:[{n:"pailin",f:"happy",l:"casual",t:"今年はいろんなことの時間を計りました。一番いい時間には、全部あなたがいました"}]});

// ---------- ENDINGS ----------
// v1.50: from year 2 on, the year closes with a recap instead of the story ending
// v1.82.2: year-end memory album — built from what the save already records (fights, honors, joins, pets, festivals, birthdays)
const memSeasonOf=abs=>Math.floor((abs-1)/52)+1,memWeekOf=abs=>((abs-1)%52)+1;
const MEM_BIG=new Set(["ploy","fah","pailin","vector_A","vector_B","prod_A","prod_B"]);
function yearMemories(G,y){const M=[],nm=id=>(G.F[id]&&G.F[id].name)||"";
  for(const h of (G.honors||[]))if(h.season===y&&G.F[h.id])M.push({pri:100,wk:h.week,bg:"hall",txt:`${nm(h.id)}が獲得：${honorLabel(h.kind,h.venue)} クラス ${h.div}`});
  const joins=(G.joinLog||[]).slice();const fl=G.flags||{};
  if(fl.fahJoinedAbs!=null&&!joins.some(j=>j.id==="fah"))joins.push({id:"fah",season:memSeasonOf(fl.fahJoinedAbs),wk:memWeekOf(fl.fahJoinedAbs)});
  if(fl.ployJoinedAbs!=null&&!joins.some(j=>j.id==="ploy"))joins.push({id:"ploy",season:memSeasonOf(fl.ployJoinedAbs),wk:memWeekOf(fl.ployJoinedAbs)});
  for(const j of joins)if(j.season===y&&G.F[j.id]&&G.F[j.id].camp==="player")M.push({pri:90,wk:j.wk,bg:"camp",txt:`${nm(j.id)}がシリチャイジムに移籍してきた`});
  for(const [k,w] of Object.entries(G.lovWk||{}))if(w!=null&&isLov(G,k)&&memSeasonOf(w)===y)M.push({pri:85,wk:memWeekOf(w),bg:"night",txt:`${nm(k)}とマネージャーが付き合い始めた`});
  const cal=(G.cal||[]).filter(c=>(c.season||1)===y);
  const allW=(G.cal||[]).filter(c=>c.res==="W").sort((a,b)=>(a.absWeek||0)-(b.absWeek||0));
  if(allW[0]&&(allW[0].season||1)===y)M.push({pri:78,wk:allW[0].wk,bg:"ring",txt:`ジム初勝利・${nm(allW[0].a)}勝ち${allW[0].bn||"対戦相手"}`});
  const seenBig=new Set();
  for(const c of cal)if(c.res==="W"&&MEM_BIG.has(c.b)&&!seenBig.has(c.b)){seenBig.add(c.b);M.push({pri:c.b==="ploy"||c.b==="pailin"?82:72,wk:c.wk,bg:"final",txt:`${nm(c.a)}が${c.bn||nm(c.b)}を見事に倒した`});}
  const ko=cal.filter(c=>c.res==="W"&&/KO|น็อก/.test(c.type||"")).length;if(ko>=3)M.push({pri:50,wk:null,bg:"ring",txt:`今年うちのジムはKO勝ち ${ko}勝`});
  for(const p of (G.pets||[]))if(p.since!=null&&memSeasonOf(p.since)===y)M.push({pri:60,wk:memWeekOf(p.since),bg:"camp",txt:`${p.name}がジムの新しいメンバーになった`});
  const SY=G.seenY||{};
  if(SY.fest_songkran===y)M.push({pri:40,wk:47,bg:"temple",txt:"ソンクラーン。ジムじゅうで水をかけ合い、クルー・デーンまでずぶ濡れになった"});
  if(SY.fest_krathong===y)M.push({pri:40,wk:26,bg:"river",txt:"川べりで一緒にロイクラトン。誰が何を願ったのかは、誰も教えてくれない"});
  if(SY.fest_newyear===y)M.push({pri:38,wk:32,bg:"market",txt:"ジムのみんなで新年を祝った"});
  for(const id of ["kati","mali","rin","ploy","fah"])if(SY["bday_"+id]===y&&G.F[id])M.push({pri:36,wk:bdayWeek(id),bg:"cafe",txt:`誕生日：${nm(id)}`});
  const vr=(G.vecRec||{})[y];if(vr&&vr.w+vr.l>0)M.push({pri:65,wk:null,bg:"hall",txt:`今年のベクタージムとの対抗戦、シリチャイの勝ち ${vr.w} 負け ${vr.l}`});
  return M;}
function pickMemories(M,n){return M.slice().sort((a,b)=>b.pri-a.pri).slice(0,n).sort((a,b)=>(a.wk||99)-(b.wk||99));}
function memStep(m,y){return {n:"nar",bg:m.bg,t:`📷 ${m.wk?`第${y}年目 第${m.wk}週`:`第${y}年目`} · ${m.txt}`};}
function yearAlbumSteps(G){const y=G.season||1,mem=pickMemories(yearMemories(G,y),6),cal=(G.cal||[]).filter(c=>(c.season||1)===y);
  const w=cal.filter(c=>c.res==="W").length,l=cal.filter(c=>c.res==="L").length,hon=(G.honors||[]).filter(h=>h.season===y).length;
  const out=[{n:"nar",bg:"camp",t:`年間写真の撮影前、カティはジムの分厚いアルバムを開き、ページをめくった。シーズン ${y}`}];
  if(mem.length)out.push(...mem.map(m=>memStep(m,y)));else out.push({n:"nar",bg:"gym",t:`📷 シーズン ${y}・毎朝静かに練習した一年。大きなケガをした人も、くじけた人もいなかった`});
  out.push({n:"nar",bg:"camp",t:`シーズンまとめ ${y}：勝ち ${w} 負け ${l}${hon?` · 栄誉 ${hon} 件`:""} · 生徒 ${students(G)} 人・ジムの資金 ${fmt(G.cash)}`});
  return out;}
// Year 5 closes the main story: one memory per year, totals, and a word for Grandpa Chai
function fiveYearSteps(G){const out=[{n:"nar",bg:"camp",t:"五枚の年間写真がジムの壁に並んだ。みんな、どの年よりも長く眺めていた"}];
  for(let y=1;y<=5;y++){const top=pickMemories(yearMemories(G,y),1)[0];out.push(top?{...memStep(top,y),t:`🖼️ シーズン ${y} · ${top.txt}`}:{n:"nar",bg:"gym",t:`🖼️ シーズン ${y}・みんなで毎朝一緒に練習した一年`});}
  const cal=G.cal||[],w=cal.filter(c=>c.res==="W").length,l=cal.filter(c=>c.res==="L").length,hon=(G.honors||[]).length;
  const R=roster(G),top=R.slice().sort((a,b)=>(b.bond||0)-(a.bond||0))[0];
  out.push({n:"nar",bg:"camp",t:`シリチャイジムの五年間：試合数 ${w+l} 試合、勝ち ${w} · 栄誉 ${hon} 件・ジムの選手 ${R.length}人`});
  out.push({n:"coach",bg:"letter",t:"五年前、このジムにあったのは借金と雨漏りする屋根と、練習をやめようとしない女の子一人だけだった…チャイじいさんは、どこかできっと笑っている"});
  if(R.some(f=>f.id==="kati"))out.push({n:"kati",f:"happy",l:"casual",t:`おじいちゃん、うちのジムはもう閉まりませんよ。それに、もうわたし一人じゃないんです`});
  if(top&&top.id!=="kati")out.push({n:top.id,f:"happy",l:"casual",t:`${CALL(G,top.id)}、六年目もこうして一緒にいましょうね`});
  return out;}
/* v1.91.543: a year spent winning regional belts and cups used to end with "no trophy this year" */
function rgYear(G,y){const H=(G.honors||[]).filter(h=>(h.season||1)===y&&G.F[h.id]&&G.F[h.id].camp==="player"),c=H.filter(h=>/^rg_/.test(h.kind)).length,b=H.filter(h=>h.kind==="rgbelt").length;
  return c?[{n:"coach",t:`今年うちが取った地方のトロフィーは${c}個。チャイじいさんの写真の隣に並べてある。まだ見飽きんな`}]:b?[{n:"coach",t:`今年うちが他県から持ち帰ったベルトは${b}本。うちの子たちの試合を、国じゅうが見たんだ`}]:[];}
function yearEndScene(G){const y=G.season||1,R=roster(G),pChamp=Object.entries(G.champ).filter(([d,id])=>G.F[id]&&G.F[id].camp==="player").map(([d,id])=>G.F[id]);
  const top=R.slice().sort((a,b)=>(b.bond||0)-(a.bond||0))[0];
  const steps=[{n:"nar",t:`五月末、シリチャイジムのシーズン ${y} が幕を閉じた。みんなジムの看板の前に並んで、恒例の年間写真を撮る`},
    ...rgYear(G,y),
    rgYear(G,y).length&&!pChamp.length?{n:"coach",t:"明日もいつも通り五時から走るぞ。…だが今夜は腹いっぱい食え"}:pChamp.length?{n:"coach",t:`${pChamp.map(f=>f.name).join(" と ")} が今年の県大会を制した。新しいトロフィーは、チャイじいさんの写真の横の栄誉コーナーに飾られた`}
      :{n:"coach",t:"今年はまだトロフィーを取れていない。でもみんなそろっていて、毎朝一緒に練習している…ムエタイジムはそういうもので測るものだ"},
    G.debt>0?{n:"nar",t:`チャイじいさんの借金は、まだ ${fmt(G.debt)} 残っている。一年ずつ少しずつ返していく`}:{n:"nar",t:"シリチャイジムはもう借金がない。ジムの看板は、完全にみんなのものだ"}];
  if(top)steps.push({n:top.id,f:"happy",l:"casual",t:`${CALL(G,top.id)}、来年もこうして一緒にいましょうね`});
  if((G.pets||[]).length)steps.push({n:"nar",t:`${G.pets.map(p=>p.name).join(" ")} も写真に入らなきゃ。ペットのポーズを決めるほうが、人間より時間がかかった`});
  if(typeof loveYearEnd==="function")steps.push(...loveYearEnd(G,y)); /* v1.90.17: the route's year-end lines, and its ending from year 5 */
  steps.push({n:"nar",t:`セルフタイマーのシャッターが鳴った。シーズン ${y} の写真が、去年の写真の隣に飾られた`});
  steps.unshift(...yearAlbumSteps(G));if(y===5)steps.push(...fiveYearSteps(G));
  return {key:"year",title:pChamp.length?`第${y}年目・再びチャンピオン`:`第${y}年目・ジムは前へ進み続ける`,steps,bg:"camp",look:"casual"};}
function endingScene(G){if(G.casual&&G.ended!=="bankrupt"&&typeof casualEnding==="function")return casualEnding(G); /* v1.91.361 Quick Mode */if((G.season||1)>=2&&G.ended!=="bankrupt")return yearEndScene(G);
  const pChamp=Object.entries(G.champ).filter(([d,id])=>G.F[id]&&G.F[id].camp==="player").map(([d,id])=>G.F[id]);
  const pFinal=[...G.finalists.A,...G.finalists.B].some(id=>G.F[id].camp==="player");
  const pQual=[...G.qual.A,...G.qual.B].some(id=>G.F[id].camp==="player");
  let key,title,steps=[];
  if(G.ended==="bankrupt"){key="bankrupt";title="ジム一時閉鎖";
    steps=[{n:"nar",bg:"camp",t:"口座の残高が何週間も赤字のまま。銀行からジムの土地を差し押さえるという通知が届いた"},
      {n:"kati",f:"sad",t:"…大丈夫です。わたしがお寺の祭りで試合してお金を稼ぎます。いつか、またこのジムを開きましょう"},
      {n:"nar",t:"「シリチャイ」の看板は外された。でもカティはそれをベッドの下にしまい、毎晩バンテージを巻いて練習を続けている"}];}
  else if(pChamp.length){key="champion";title="県大会優勝！";
    steps=[{n:"nar",bg:"ring",t:`太鼓の音がリングに鳴り響く。${pChamp.map(f=>f.name).join("と")} が県大会のベルトを掲げた。シリチャイジムが、再び地図の上に戻ってきた`},
      {n:"coach",t:"チャイじいさん…見てますか。あなたの孫は、やり遂げましたよ"},
      {n:pChamp[0].id,f:"happy",t:"やりました！わたしたちのジムです！"}];}
  else if(pFinal||pQual){key="growth";title="タイトルは逃したが、ジムは成長した";
    steps=[{n:"nar",bg:"camp",t:"今年はチャンピオンベルトはない。でもシリチャイジムの名前は、県のムエタイ界でまた語られるようになった"},
      {n:"kati",f:"happy",t:"来年はもっと遠くまで行きます。約束します"}];}
  else {key="survive";title="苦しみながらもジムを守り抜いた";
    steps=[{n:"nar",bg:"camp",t:"ジムはまだ開いている。借金は残り、成績もまだよくない。でもジムの火は消えていない"},
      {n:"kati",f:"happy",t:"一年目が一番大変なんです。来年はきっともっとよくなります"}];}
  if(key!=="bankrupt"&&typeof personalEnding==="function")steps.push(...personalEnding(G));
  if(G.harem&&key!=="bankrupt")steps.push(...haremYearEnd(G));
  else if(romFirst(G)&&key!=="bankrupt")steps.push({n:romFirst(G),f:"flustered",t:{kati:"来年も…こうして一緒にいましょうね。ジムの中でも、外でも",mali:"新年はあなたをうちに連れていきますね。お母さんが会いたがってます～",
    rin:"来年の計画はもう立ててあります。どのページにもあなたの名前があります",ploy:"来年も私たちはライバル…そして、お互いの大切な人",fah:"来年もファーにソーセージおごってもらうからね。ずっとね！"}[romFirst(G)]});
  steps.push(...y1Close(G,key));
  steps.push(...season2Hooks(G,key));
  steps.push(...y1Tease(G,key));
  return {key,title,steps};
}

// v1.5: face-off before a canon vs canon fight (angry portraits), once per opponent per stage
const TAUNTS={
 kati_fah:[["fah","よく来たな、廃ジムの弟子。今夜、死ぬまで黄金虎の名前を覚えさせてやる"],["kati","うちのジムはもう廃ジムじゃない！それに、名前を覚えるべきなのは…あんたのほうだよ、シリチャイの名を！"]],
 kati_ploy:[["ploy","カティ、パンチはいいけど、気が短すぎる。今夜はコラートの戦い方を教えてあげる"],["kati","教えられるものならやってみてください、プロイ先輩！わたしはもう、殴られて立ってるだけの子じゃありません！"]],
 mali_fah:[["fah","泣き虫のチャイヤーっ子が、まだ上がってくる気？頭の花が散らないように気をつけな"],["mali","ばかにしないで！受けて、払って、閉じて、開く…星が見えるくらい開いてあげるんだから！"]],
 mali_ploy:[["ploy","マリ、チャイヤー流の型はきれいだね。でも、きれいなだけじゃ勝てないよ"],["mali","じゃあ今日は、きれいに勝つところを先輩に見せてあげます！"]],
 rin_fah:[["fah","メガネちゃん、自分で戦いに来たの？あんたのスプレッドシートは、何ラウンドでKOされるか教えてくれた？"],["rin","教えてくれました。3ラウンド目…あなたがです。確率72パーセント"]],
 rin_ploy:[["ploy","うちのジムのスタッフだったリンと…反対のコーナーに立つことになるなんてね"],["rin","私はずっと前から考えていました。どうやって勝つかも、もう計画済みです"]],
};
function tauntScene(G,me,op){const T=TAUNTS[`${me}_${op}`];if(!T)return null;
  return [{n:"nar",t:vary("face",["リングの中央、ピーチャワーの音が始まる前に、二人の選手が向かい合う","レフェリーが二人を中央に呼ぶ。距離は一尺もない","スポットライトがリングの中央を照らす。二人の選手はにらみ合い、どちらも目をそらさない","試合前、観客は静まり返った。二人の選手がリングの中央で向かい合う"])},
    {n:T[0][0],f:"angry",l:"fight",t:T[0][1]},{n:T[1][0],f:"angry",l:"fight",with:T[0][0],t:T[1][1]},
    {n:"nar",t:vary("face2",["大歓声。レフェリーが二人をコーナーに戻す","レフェリーが割って入る。二人とも目をそらさないまま、それぞれのコーナーへ戻った","アナウンサーが歓声に負けじと叫ぶ。二人は同時に背を向けてコーナーへ戻った","観客がどよめき、レフェリーは手を上げて二人を引き離さなければならなかった"])}];}

// ---------- v1.7: mid-season dilemmas (one decision, real trade-offs, each once) ----------
const DILEMMAS=[
 {id:"d_sponsor",from:10,to:40,need:G=>true,bg:"camp",look:"train",steps:[
  {n:"nar",t:"市場の金の店の主人がジムにやってきて、赤い封筒を差し出した"},
  {n:"coach",t:"新店舗のオープニングで、うちの選手にエキシビションをしてくれたら ฿15,000 スポンサーしてくれるそうだ。疲れるのは確かだが、少なくない金だぞ"},
  {choice:[{t:"受ける。お金は大事（+฿15,000・全員の疲労 +15）",fx:G=>{G.cash+=15000;roster(G).forEach(f=>f.fatigue=Math.min(100,f.fatigue+15));add(G,"kati","morale",-4);},then:[{n:"kati",f:"pout",l:"train",t:"金の店の前でエキシビション…わかりました。ジムのためです"}]},
   {t:"断る。選手を疲れさせたくない（評判 +0.5）",fx:G=>{G.rep+=.5;add(G,"kati","trust",4);},then:[{n:"kati",f:"happy",l:"train",t:"わたしたちのことを先に考えてくれて、ありがとうございます"}]}]}]},
 {id:"d_roof",from:12,to:44,need:G=>!(G.seen&&G.seen.h_roof),bg:"gym",look:"train",steps:[
  {n:"nar",t:"昨夜の嵐で、練習場の東側の屋根から雨漏りがして、リングの真ん中に水が落ちている"},
  {n:"coach",t:"すぐ直すには ฿6,000 かかる。放っておけば床がすべって練習に集中できないし、ジムも見すぼらしくなる"},
  {choice:[{t:"すぐ直す（-฿6,000）",fx:G=>{G.cash-=6000;},then:[{n:"coach",t:"よし。こういうのは放っておくほど高くつく"}]},
   {t:"ひとまず待つ（ジムが傷む・士気 -5）",fx:G=>{G.camp.beauty=Math.max(0,G.camp.beauty-2);roster(G).forEach(f=>f.morale=Math.max(0,f.morale-5));},then:[{n:"kati",f:"pout",l:"train",t:"すべりながら練習…大丈夫です、我慢できます"}]}]}]},
 {id:"d_bet",from:16,to:46,need:G=>G.bookings.some(b=>G.F[b.a].camp==="player"),bg:"night",look:"fight",steps:[
  {n:"nar",t:"夜九時、黒いサングラスの男がジムの前で待っていた。町の賭場から来たと、小声で言う"},
  {n:"nar",t:"\"次の試合、おたくの選手を3ラウンドで負けさせてくれ。二万払う。誰にもバレやしない\""},
  {choice:[{t:"ジムから追い出す（評判 +1）",fx:G=>{G.rep+=1;roster(G).forEach(f=>add(G,f.id,"trust",5));},then:[{n:"coach",t:"チャイじいさんもこういう連中を三人追い払った。お前があの人に似ていてうれしいぞ"}]},
   {t:"金を受け取る（+฿20,000・評判 -4・信頼が大きく下がる）",fx:G=>{G.cash+=20000;G.rep=Math.max(0,G.rep-4);roster(G).forEach(f=>{add(G,f.id,"trust",-15);add(G,f.id,"morale",-10);});G.flags.tookBribe=true;},then:[{n:"kati",f:"sad",l:"fight",t:"…全部聞こえてましたよ。うちのジムが、まさか…"}]}]}]},
 {id:"d_tv",from:14,to:42,need:G=>G.rep>=14,bg:"camp",look:"train",steps:[
  {n:"nar",t:"地元のドキュメンタリー番組のスタッフから電話があった。女子ムエタイジムの生活を三日間撮影したいという"},
  {choice:[{t:"撮影を許可する（評判 +1.5・全員の疲労 +6）",fx:G=>{G.rep+=1.5;roster(G).forEach(f=>f.fatigue=Math.min(100,f.fatigue+6));},then:[{n:"kati",f:"flustered",l:"train",t:"カ…カメラに向かって笑わなきゃいけないんですか？わたし、笑うの苦手です！"}]},
   {t:"断る。静かに練習させたい",fx:G=>{roster(G).forEach(f=>f.morale=Math.min(100,f.morale+2));},then:[{n:"coach",t:"それもいい。わしらがチャンピオンになってから撮りに来てもらおう"}]}]}]},
 {id:"d_mali_leave",from:12,to:40,need:G=>G.F.mali.camp==="player",bg:"camp",look:"casual",steps:[
  {n:"mali",f:"sad",l:"casual",t:"ジムのオーナーさん…お母さんから電話で、田んぼの稲が実ったのに刈り入れを手伝う人がいないって。一週間、実家に帰ってもいいですか"},
  {choice:[{t:"行っておいで。家族は大事だ（マリは一週間休み）",fx:G=>{const f=G.F.mali;f.plan.preset="rest";f.fatigue=0;add(G,"mali","bond",5);add(G,"mali","trust",8);},then:[{n:"mali",f:"flustered",l:"casual",t:"ありがとうございます！新米をジムのみんなにお土産に持ってきますね～"}]},
   {t:"今は大事な時期だから、残って練習してほしい",fx:G=>{add(G,"mali","morale",-12);add(G,"mali","bond",-3);},then:[{n:"mali",f:"sad",l:"casual",t:"はい、わかりました"}]}]}]},
 {id:"d_rin_poach",from:20,to:44,need:G=>G.F.rin.camp==="player",bg:"camp",look:"casual",steps:[
  {n:"nar",t:"リンが手紙を一通テーブルに置いた。黄金虎が、給料三倍でアナリストとして戻ってくるよう誘っているという"},
  {n:"rin",f:"happy",l:"casual",t:"知っておいてほしかっただけです。昇給を頼みに来たわけではありません"},
  {choice:[{t:"どこにいたいのか、率直に聞く",fx:G=>{add(G,"rin","bond",5);add(G,"rin","trust",6);},then:[{n:"rin",f:"flustered",l:"casual",t:"…ここです。数字によれば、ここのほうが速く成長しています…それに、数字だけの話じゃありません"}]},
   {t:"対抗して給料を上げる（+฿1,000/週）",fx:G=>{G.F.rin.wage+=1000;add(G,"rin","trust",3);},then:[{n:"rin",f:"flustered",l:"casual",t:"お金を頼みに来たんじゃないと言ったのに…でも、ありがとうございます"}]}]}]},
 {id:"d_poor_kid",from:9,to:46,need:G=>true,bg:"camp",look:"train",steps:[
  {n:"nar",t:"やせた女の子が毎日夕方フェンスにしがみついていた。今日、勇気を出して中に入ってきて、タダで習えるかと尋ねた"},
  {choice:[{t:"タダで教える（評判 +0.8）",fx:G=>{G.rep+=.8;add(G,"kati","bond",3);},then:[{n:"kati",f:"happy",l:"train",t:"わたしが教えます！このジムがわたしを受け入れてくれたときみたいに"}]},
   {t:"ジムはまだ無料で受け入れられる状態じゃない",fx:G=>{},then:[{n:"kati",f:"happy",l:"train",t:"はい。じゃあお昼休みにこっそり教えますね"}]}]}]},
 {id:"d_fah_night",from:24,to:46,need:G=>G.F.fah.met,bg:"night",look:"casual",steps:[
  {n:"nar",t:"夜十一時、ジムのドアをノックする音。ファーが入口に立っている。体は震え、唇は真っ青だ"},
  {n:"fah",f:"sad",l:"casual",t:"タオケーに、五日で三キロ落とせって言われた…今夜だけ練習場を貸して。うちのジムは見張られてるの"},
  {choice:[{t:"中に入れて、おかゆを作ってあげる",fx:G=>{add(G,"fah","bond",6);add(G,"kati","bond",-2);},then:[{n:"fah",f:"flustered",l:"casual",t:"…あんたバカじゃないの、なんでライバルを助けるの…ありがと"},{n:"kati",f:"pout",l:"casual",with:"fah",t:"それ、わたしのおかゆなんですけど！"}]},
   {t:"よそのジムのことには関わらない",fx:G=>{add(G,"fah","bond",-4);},then:[{n:"fah",f:"pout",l:"casual",t:"ふん、いいよ。もともと何も期待してないし"}]}]}]},
 {id:"d_ankle",from:8,to:46,need:G=>G.bookings.some(b=>G.F[b.a].camp==="player"&&b.week-G.week<=2),bg:"gym",look:"train",steps:[
  {n:"nar",t:G=>{const b=G.bookings.find(b=>G.F[b.a].camp==="player"&&b.week-G.week<=2);G.tmpAnkle=b.a;return `${G.F[b.a].name}は朝練のあと足を引きずっていた。左足首が少し腫れている。試合まで二週間もない`;}},
  {choice:[{t:"予定どおり出場させる（疲労 +15）",fx:G=>{const f=G.F[G.tmpAnkle];f.fatigue=Math.min(100,f.fatigue+15);add(G,f.id,"morale",4);},then:[{n:"coach",t:"テーピングをしっかり巻いて、左足であまり蹴るな"}]},
   {t:"休ませて試合を辞退する（評判 -1）",fx:G=>{const id=G.tmpAnkle;G.bookings=G.bookings.filter(b=>b.a!==id);G.rep=Math.max(0,G.rep-1);add(G,id,"trust",8);G.F[id].plan.preset="rest";},then:[{n:"coach",t:"正しい判断だ。選手の体は一つしかない"}]}]}]},
];
// v1.7: recurring NPC rivals — a line of personality before the bell
const PERSONA={
 "チャンペン・トー.プラスート":{tag:"元地区チャンピオン・毒舌",line:"廃ジムがまた開いたって？じゃあ私がもう一回つぶしてあげる"},
 "プレーワー・シットクルーノン":{tag:"技巧派・礼儀正しい",line:"いい試合にしましょうね。クルー・ノンが、クルー・デーンによろしくとのことです"},
 "ムクダー・キアットサヤーム":{tag:"魅せる系・観客をあおるのが好き",line:"カメラどこ！今日はきれいにKOしなきゃ"},
 "ペッダーオ・ルークメーピン":{tag:"チェンマイ娘・根性派",line:"ピン川は一度も流れを止めない。私も一歩も引かない！"},
 "ナムプン・ソー.ウィライポーン":{tag:"新人・あがり症",line:"よ…よろしくお願いします！手加減は禁止ですよ！"},
 "サイファー・ウォー.ワンタウィー":{tag:"郡で一番のスピード",line:"まず私について来られるようになってから、勝つことを考えな"},
 "ムクダー・ペッチインディー":{tag:"冷たい・一度も笑わない",line:"…"},
 "ブッサバー・セーントーンジム":{tag:"昨年のBクラス王者",line:"あのベルトはまだうちのジムにある。これからもね"},
 "バイトゥーイ・ソー.ムアンヌア":{tag:"膝蹴り型・長身",line:"私の間合い…あなたは入ってこられない"},
 "クワンカーオ・チョー.チャイワット":{tag:"農家の娘・タフ",line:"一年じゅう稲刈りしてたんだ。これくらいで疲れないよ"},
};
const DEBT_CLEAR_SCENE=[
 {n:"nar",bg:"camp",t:"組合からの最後の領収書が、チャイじいさんの古い写真の横、棚の上に置かれた"},
 {n:"coach",t:"チャイじいさんが三年背負ってきた借金…終わったぞ。あの人、きっと天国で大笑いしてるだろうな"},
 {n:"kati",f:"sad",l:"casual",with:"coach",t:"おじいちゃん…わたし、もうジムのお荷物じゃないですよ"},
 {n:"kati",f:"flustered",l:"casual",t:"ありがとうございます、オーナー…本当に、ありがとうございます"}];

// ================= v1.12 mid-season events (weeks 20–43) =================
const R_ALL=(G,fn)=>roster(G).forEach(fn);
EVENTS.push(
 {id:"open_day",look:"fight",when:G=>G.week>=22,bg:"gym",steps:[
  {n:"nar",t:"日曜の朝、路地の子どもたちがジムのフェンスにずらりとしがみついている。スマホで動画を撮っている親もいる"},
  {n:"kati",f:"surprised",t:G=>y1Qual(G)?"オーナー！わたしたちの練習を見に来る人、いつもより多いです。地区大会で勝ってから":"オーナー！いつもよりずっとたくさんの人が練習を見に来てます！地区大会、負けたばかりなのに！"},
  {n:"coach",t:"一日だけジムを開放して、タダで体験させてもいいな。ちょっと疲れるが、このあたりの人の心をつかめる"},
  {choice:[{t:"子どもムエタイの日を開く（評判 +1・選手の疲労 +8）",fx:G=>{G.rep+=1;R_ALL(G,f=>f.fatigue=Math.min(100,f.fatigue+8));add(G,"kati","morale",5);},
      then:[{n:"kati",f:"happy",t:"みんな、こうやってガードを構えてね！手を上げて～、上手！"},{n:"nar",t:"夕方、三人の親が定期コースについて問い合わせに来た"}]},
    {t:"みんなごめん、今は練習に集中したい（士気 +3）",fx:G=>R_ALL(G,f=>f.morale=Math.min(100,f.morale+3)),then:[{n:"kati",f:"happy",t:"チャンピオンになったら、大きくジムを開放しましょうね"}]}]}]},

 {id:"storm",look:"fight",when:G=>G.week>=25,bg:"night",steps:[
  {n:"nar",t:"真夜中に嵐が来た。風が強く、トタン屋根が今にも飛びそうな音を立てる。練習場に水が流れこみ始めた"},
  {n:"kati",f:"surprised",t:"えっ！サンドバッグが全部水につかってる！早く高いところに上げるのを手伝ってください！"},
  {n:"coach",t:"これまで水がここまで来たことはなかった。雨どいを直さないと、また起きるぞ"},
  {choice:[{t:"すぐに業者を呼んで雨どいを直す（−฿6,000・ジムがきれいになる）",fx:G=>{G.cash-=6000;G.camp.beauty=Math.min(10,G.camp.beauty+1);},then:[{n:"nar",t:"業者は朝から来て、ジムは一日で乾いた"}]},
    {t:"路地の人たちに手伝いを頼む（無料・評判 +0.5・全員の疲労 +6）",fx:G=>{G.rep+=.5;R_ALL(G,f=>f.fatigue=Math.min(100,f.fatigue+6));add(G,"kati","bond",3);},
      then:[{n:"nar",t:"カオマンガイ屋のおじさん、ソムタム屋のおばさん、路地の子どもたちが、夜が明けるまで水をかき出すのを手伝ってくれた"},{n:"kati",f:"happy",t:"うちのジム…わたしが思ってたより、たくさんの人に愛されてるんですね"}]}]}]},

 {id:"temple_fair_fight",look:"fight",when:G=>G.week>=29,bg:"fair",steps:[
  {n:"nar",t:"ジムの近くのお寺が毎年の祭りを開く。住職が使いを寄こして、シリチャイジムをお寺の祭りのリングでのエキシビションに招いてくれた"},
  {n:"coach",t:"チャイじいさんの時代、うちのジムは毎年この祭りで戦った。金にはならんが、地区じゅうの人がジムの名前を覚えてくれた"},
  {choice:[{t:"エキシビションを受ける（評判 +1.2・+฿2,000・疲労 +10）",fx:G=>{G.rep+=1.2;G.cash+=2000;R_ALL(G,f=>f.fatigue=Math.min(100,f.fatigue+10));},
      then:[{n:"nar",t:"笛と太鼓の音がお寺の境内に響き、シリチャイジムの選手が技を出すたびに観客が歓声を上げる"},{n:"kati",f:"happy",t:"このお寺の祭りのリングで、わたしは人生初の試合をしたんです！"}]},
    {t:"クルー・デーンだけ派遣してワイクルーを披露してもらう（評判 +0.5）",fx:G=>{G.rep+=.5;},then:[{n:"coach",t:"年を取っても舞いは衰えとらんぞ。ワシの舞いがきれいじゃないと言うやつは見に来い"}]}]}]},

 {id:"kati_knee",look:"fight",when:G=>G.week>=31&&G.F.kati.camp==="player",bg:"night",steps:[
  {n:"nar",t:"練習のあと、ジムの隅でカティが一人、いつもの膝にテーピングを巻いているのを見かけた"},
  {n:"kati",f:"surprised",t:"あっ！オーナー…なんでもないです。ちょっと突っ張るだけです"},
  {n:"coach",t:"手術したほうの膝だ。今無理をすれば、シーズン全部を棒に振るかもしれない"},
  {choice:[{t:"二週間休ませる。反論は聞かない（信頼 +6・疲労 −20）",fx:G=>{const f=G.F.kati;f.fatigue=Math.max(0,f.fatigue-20);add(G,"kati","trust",6);f.plan.preset="rest";},
      then:[{n:"kati",f:"sad",t:"…わかりました。でもみんなの練習は座って見てますからね。家に帰れなんて言わないでください"}]},
    {t:"彼女を信じて、強度を落として練習を続けさせる（士気 +6）",fx:G=>{add(G,"kati","morale",6);G.F.kati.plan.intensity="light";},
      then:[{n:"kati",f:"happy",t:"信じてくれてありがとうございます。無理はしません、約束します！"}]}]}]},

 {id:"ploy_doubt",look:"casual",when:G=>G.week>=33&&G.F.ploy.met&&G.F.ploy.camp!=="player",bg:"river",steps:[
  {n:"nar",t:"日暮れの川べりで、プロイが一人座っているのを見つけた。グローブが横に置いてある"},
  {n:"ploy",f:"sad",t:"タオケーが、今年チャンピオンになれなかったらキャプテンを替えるって…十年あのジムに尽くしてきたのに、価値はたった一試合分なの"},
  {choice:[{t:"君の価値はチャンピオンベルトで決まるものじゃない",fx:G=>{add(G,"ploy","bond",5);add(G,"ploy","trust",4);},then:[{n:"ploy",f:"flustered",t:"…ライバルにそんなこと言って、私が勝つのが怖くないんですか"}]},
    {t:"じゃあ勝って見せてやればいい。でも彼のためじゃなく、自分のために",fx:G=>{add(G,"ploy","bond",3);add(G,"ploy","morale",8);},then:[{n:"ploy",f:"happy",t:"自分のために…そんなこと言ってくれた人、今までいませんでした。ありがとうございます"}]}]}]},

 {id:"daeng_past",look:"fight",when:G=>G.week>=35,bg:"night",steps:[
  {n:"nar",t:"その夜、クルー・デーンはジムにたった一つの明かりの下で、色あせた古いモンコンを拭いていた"},
  {n:"coach",t:"このモンコンは、ワシがまだ若い頃、県王者決定戦の日にチャイじいさんがかぶせてくれたものだ。あの夜ワシの膝は壊れたが、リングに上がったことを後悔したことは一度もない"},
  {n:"coach",t:"ワイクルーはただのきれいな舞いじゃない。自分は一人で戦っているんじゃないと、自分に言い聞かせるものなんだ"},
  {choice:[{t:"みんなにワイクルーの舞いを教えてほしいと頼む（全員の士気 +6）",fx:G=>R_ALL(G,f=>f.morale=Math.min(100,f.morale+6)),then:[{n:"nar",t:"その週、みんなは毎朝ランニングの前に「プロムシーナー（四面の梵天）」の舞いを練習した"}]},
    {t:"このモンコンを、決勝に上がる選手のために取っておいてほしいと頼む（全員の信頼 +4）",fx:G=>R_ALL(G,f=>f.trust=Math.min(100,f.trust+4)),then:[{n:"coach",t:"…いいだろう。今年うちから決勝に上がる者がいたら、ワシがこの手でかぶせてやる"}]}]}]},

 {id:"buyout",look:"fight",when:G=>G.week>=37,bg:"gym",steps:[
  {n:"nar",show:[{id:"npc:tiger_boss"}],t:"金色のセダンがジムの前に止まった。黄金虎のタオケーが、分厚い茶封筒を持って入ってくる"},
  {n:"nar",t:"\"五十万だ。このジムの名前を買う。選手はうちに移って給料は倍。あんたは借金がなくなる。みんなハッピーだろう\""},
  {n:"kati",f:"angry",t:"…"},
  /* v1.91.526: the debt is her knee — she hears the price and blames herself */
  {inject:G=>G.debt>0&&evSeen({id:"debt_visit"})&&inCamp(G,"kati")?[{n:"kati",f:"sad",t:"50万… じいちゃんの借金、全部返せちゃいますね"},{n:"kati",f:"sad",t:"わたしの膝のことがなければ、ジムのみんなが、あの人にこんなこと言われずに済んだのに"}]:[]},
  {choice:[{t:"このジムは売らない（全員の士気 +10・信頼 +5）",fx:G=>R_ALL(G,f=>{f.morale=Math.min(100,f.morale+10);f.trust=Math.min(100,f.trust+5);}),
      then:[{n:"kati",f:"happy",t:"聞こえましたか、タオケー！シリチャイジムは売りません！お帰りください！"}]},
    {t:"考えさせてほしいと言う（時間の手間賃 ฿10,000 を得る・全員の信頼 −6）",fx:G=>{G.cash+=10000;R_ALL(G,f=>f.trust=Math.max(0,f.trust-6));},
      then:[{n:"kati",f:"sad",t:"…オーナー、本当にうちのジムを売るつもりなんですか"},{n:"nar",t:"あなたは翌日封筒を返した。でもジムの沈黙は、それから何日も続いた"}]}]}]},

 {id:"songkran",look:"casual",when:G=>G.week>=47&&(G.season||1)===1,bg:"songkran",steps:[
  {n:"nar",t:"ソンクラーンがやってきた。ジムは半日練習を休み、みんなで香りのいいタイの香水入りの水をクルー・デーンにかけて敬意を表した"},
  {n:"coach",t:"みんなが元気で、ケガも病気もなく、シリチャイジムの名に恥じない戦いができますように…"},
  {n:"nar",t:"デーンおばさんが銀の鉢を持って店から出てきて、最初にカティの手に水をかけた。おばあちゃんが毎年していたのと同じように。今日はカティの誕生日でもある"},
  {n:"kati",f:"flustered",t:"デーンおばさん、毎年わたしがケガしませんようにって祈ってくれるんです…今年は、おばさんの祈りが叶うように頑張りますね"},
  {inject:G=>inCamp(G,"mali")?[{n:"mali",f:"happy",t:"水かけが終わったら早く体拭いてくださいね～。七時からニュースのあとのドラマの最終回なんです！主人公がプロポーズするかどうか、わからないんですよ！"}]:[]},
  {n:"kati",f:"happy",t:"儀式は終わりましたね。じゃあ――水かけだ！！！"},
  {choice:[{t:"鉢いっぱいの水でやり返す（全員の士気 +8・疲労 −10）",fx:G=>R_ALL(G,f=>{f.morale=Math.min(100,f.morale+8);f.fatigue=Math.max(0,f.fatigue-10);}),
      then:[{n:"kati",f:"flustered",t:"冷たくて凍えそうです！でも…今年一番楽しいです"}]},
    {t:"クルー・デーンの後ろに隠れる（代わりにクルー・デーンがずぶ濡れ）",fx:G=>{add(G,"kati","bond",3);},then:[{n:"coach",t:"おい！…オーナー！覚えとけよ！"},{n:"kati",f:"happy",t:"あははは、クルー・デーン全身びしょびしょ！"}]}]}]}
);

// ================= v1.12 date twists — something unexpected on some outings =================
const DATE_TWISTS=[
 {id:"rain",t:f=>`急に雨が降ってきた。あなたと${f.name}は同じ店の軒下に駆けこみ、思わず肩が触れ合った`,
  choice:[{t:"上着を脱いで、彼女の頭にかけてあげる",sc:3,rep:"…ありがとうございます。代わりにあなたが濡れちゃいましたね"},{t:"一緒に雨の中を走って帰ろうと誘う",sc:2,rep:"ばかみたい！でも…楽しいね"}]},
 {id:"fan",t:f=>`女の子が一人、サインをもらいに駆け寄ってきた${f.name} "お姉さんの試合、毎回見てます！"`,
  choice:[{t:"二人の写真を撮ってあげる",sc:3,rep:"ファンがいるんだ…緊張して手が震えちゃった"},{t:"お姉さんは今休憩中なんだと女の子に言う",sc:-1,rep:"…大丈夫だよ。サインくらいすぐだから"}]},
 {id:"vendor",t:f=>`道端の売り子さんに声をかけられた。"あら、恋人同士？かわいいわねえ。花輪を一つ贈ってあげたら？"`,
  choice:[{t:"彼女に花輪を買ってあげる",sc:3,rep:"こ、恋人じゃないですよ、おばさん！…でも花輪、いい香りですね"},{t:"笑いながら否定する",sc:1,rep:"おばさん、からかってるだけですよね…ね？"}]},
 {id:"cat",t:f=>`太った茶トラの猫がやってきて、${f.name} の足にすり寄り、二人の前でお腹を見せて寝転がった`,
  choice:[{t:"しゃがんで一緒に猫をなでる",sc:2,rep:"見て、あなたのことも好きみたい。不思議。猫ってなかなか人になつかないのに"},{t:"猫の顔が君に似てるとからかう",sc:-1,rep:"どこが似てるの！…このぽっちゃりしたとこ！？"}]},
 {id:"rival",t:f=>`道中、黄金虎の選手二人とすれ違った。彼らはあざ笑った。"マネージャーが選手を連れて遊び歩きか、練習しないのかよ"`,
  choice:[{t:"言い返さず、黙って彼女の隣に立つ",sc:2,rep:"一人で立たせないでくれて、ありがとうございます。リングで会いましょう"},{t:"強く言い返す",sc:0,rep:"落ち着いてください…でも、すっきりしました"}]},
];
function dateTwist(G,f,D,look){const r=srand(G,(f.twists||[]).length*13+f.id.charCodeAt(0));if(r>.4)return [];f.twists=f.twists||[];
  const pool=DATE_TWISTS.filter(x=>!f.twists.includes(x.id));if(!pool.length)return [];const T=pool[Math.floor(srand(G,f.id.charCodeAt(1)+97)*pool.length)];f.twists.push(T.id);
  return [{n:"nar",t:T.t(f)},{choice:T.choice.map(c=>({t:c.t,fx:()=>{D.score+=c.sc;},then:[{n:f.id,f:c.sc>=2?"flustered":c.sc<0?"pout":"happy",l:look,t:c.by&&c.by[f.id]||c.rep}]}))}];}

// ================= v1.13 temptations — someone else wants your time =================
const topBond=G=>Math.max(...CANON_IDS.map(id=>G.F[id].met?G.F[id].bond:0));
const tempt=(id,wk,steps)=>({id:"tempt_"+id,look:"casual",when:G=>G.week>=wk&&G.F[id].met&&!G.freeUsed&&topBond(G)-G.F[id].bond>=12,bg:"food",steps:[
  ...steps,{choice:[{t:"一緒に行く（今週の自由時間を使う）",fx:G=>{G.freeUsed=true;add(G,id,"bond",6);add(G,id,"trust",2);},then:[{n:id,f:"flustered",t:{kati:"やった！じゃあ行きましょう！",mali:"本当ですか！迷子にならないように、マリが手を引いてあげます！",rin:"…よかった。お出かけプランを三通り用意してあります",ploy:"ありがとうございます…うれしいです",fah:"ふん、こうなるならもっと早く誘えばよかった！"}[id]}]},
    {t:"ごめん、今週は先約があるんだ",fx:G=>add(G,id,"morale",-2),then:[{n:id,f:"pout",t:{kati:"…うん、大丈夫です。また今度ね",mali:"うう…次は空けといてくださいよ！",rin:"わかりました。このデータは記録しておきます",ploy:"大丈夫です。慣れてますから",fah:"誰が一緒に行きたいなんて言ったのよ！…別に落ちこんでないし"}[id]}]}]}]});
EVENTS.push(
 tempt("kati",16,[{n:"nar",t:"カティがあなたの部屋の前でシャツの裾をいじりながら立っている。手には映画のチケットが二枚"},{n:"kati",f:"flustered",t:"あの…友達にチケットを二枚もらったんです。一緒に行く人がいなくて…オーナーが空いてたら…"}]),
 tempt("mali",18,[{n:"nar",t:"グリーンカレーの香りがジムの台所から漂ってきた。マリがおたまを持って顔をのぞかせる"},{n:"mali",f:"happy",t:"マネージャー！お母さんのレシピで作ったら、作りすぎちゃって…一緒に川べりで食べませんか"}]),
 tempt("rin",20,[{n:"nar",t:"リンがグラフでいっぱいのタブレットを差し出した"},{n:"rin",f:"happy",t:"郡大会の対戦相手の分析が終わりました。でもあなたの意見が欲しいんです…今夕、カフェで。予定がなければ"}]),
 tempt("ploy",24,[{n:"nar",t:"夜遅く、プロイからLINEのメッセージが届いた"},{n:"ploy",f:"flustered",t:"\"明日、私のジムの近くでお寺の祭りがあるんです…一緒に見て回りたかったら、どうぞ。強制じゃないです\""}]),
 tempt("fah",22,[{n:"nar",t:"ファーが小さなバイクに乗ってジムの前に現れた"},{n:"fah",f:"angry",t:"ねえ！暇？ムーカタ食べに行こう、ファーのおごり！…勘違いしないでよ、一人で食べたくないだけだから！"}]));

// v1.13: Kru Daeng goes home for a short break — no coach hints while he is away
// v1.35: trust scenes, and the coach spells out what trust is for
EVENTS.push(
 {id:"trust_explain",look:"train",when:G=>G.week>=5,bg:"gym",steps:[
  {n:"coach",t:G=>`${ME(G)}、知ってるか。コーナーからワシが叫ぶと、すぐ従う選手もいれば、ぽかんとする選手もいる。なぜだと思う`},
  {n:"coach",t:"信頼だ。選手がワシらを信じていれば、コーナーからの指示は存分に武器になる。負けても心が折れん。選手情報の、あの金色のゲージを見てみろ"},
  {n:"kati",f:"happy",l:"train",t:G=>`わたしは信じてます${CALL(G,"kati")}もちろんです！…あと一周だけって言うとき以外は`},
  {n:"coach",t:"信頼は、一緒に功徳を積むこと、ワイクルー、壊れるまで練習しないこと、ジムを赤字にしないことで、少しずつ貯まっていく"},{fx:G=>add(G,"kati","trust",2)}]},
 {id:"trust_merit_kati",look:"casual",when:G=>G.week>=9&&inCamp(G,"kati"),bg:"temple",steps:[
  {n:"nar",t:"朝五時半、カティが炊きたてのごはんの入った鉢を持ってドアをノックした。今日はチャイじいさんの誕生日だ"},
  {n:"npc",who:"お寺の隣のペンおばあちゃん",t:"あら、カティちゃん！それでこちらは…ああ、チャイさんがジムを託した新しいマネージャーさんね。チャイさん、よくあなたのことほめてたのよ"},
  {n:"kati",f:"flustered",l:"casual",t:G=>`おばあちゃん、言いすぎです！…でも、${CALL(G,"kati")}が一緒に来てくれてうれしいです。毎年、托鉢は一人だったんです`},
  {choice:[{t:"来年もまた一緒に来よう",fx:G=>{add(G,"kati","trust",6);add(G,"kati","bond",2);},then:[{n:"kati",f:"happy",l:"casual",t:"約束ですよ！カレンダーに書いておきます"},{n:"npc",who:"お寺の隣のペンおばあちゃん",t:"よかったよかった。うちのカオニャオマムアンが余ってるから、ジムに持って帰って食べなさいな"}]},
   {t:"チャイじいさんはきっとカティのことを誇りに思ってるよ",fx:G=>{add(G,"kati","trust",4);add(G,"kati","morale",6);},then:[{n:"kati",f:"happy",l:"casual",t:"…ありがとうございます。もっともっと試合を見せてあげます"}]}]},
  {n:"nar",t:"（カティの信頼が上がった）"}]},
 {id:"trust_fish_mali",look:"casual",when:G=>G.week>=12&&inCamp(G,"mali"),bg:"river",steps:[
  {n:"nar",t:"マリが市場からウナギを三匹、袋に入れて帰ってきた。功徳を積むために放流するという"},
  {n:"mali",f:"happy",l:"casual",t:G=>`チャイヤーの家では、毎年お母さんが魚の放流に連れていってくれたんです。今年はお母さんが来られなくて…${CALL(G,"mali")}、お母さんの代わりになってくれませんか`},
  {n:"nar",t:"三匹目のウナギが水に入らず、マリの足に巻きついた。悲鳴が橋まで響き渡った"},
  {choice:[{t:"（落ち着いてウナギを捕まえてあげる）",fx:G=>{add(G,"mali","trust",6);},then:[{n:"mali",f:"flustered",l:"casual",t:G=>`${CALL(G,"mali")}すごい…ウナギを捕まえてくれた人がいたって、お母さんに話しますね`}]},
   {t:"（お腹が痛くなるほど笑う）",fx:G=>{add(G,"mali","trust",3);add(G,"mali","bond",3);},then:[{n:"mali",f:"pout",l:"casual",t:"笑いごとじゃないですよ！…ふふ、ちょっとはおかしいですけど"}]}]},
  {n:"nar",t:"（マリの信頼が上がった）"}]},
 {id:"trust_plan_rin",look:"casual",when:G=>G.week>=16&&inCamp(G,"rin"),bg:"cafe",steps:[
  {n:"rin",f:"happy",l:"casual",t:G=>`${CALL(G,"rin")}、私、試合の作戦を三ページ自分で立てました。クルー・デーンにチェックしてもらわなかったのは初めてです。使わせてもらえますか`},
  {n:"nar",t:"紙は矢印と数字と、肉まんみたいな丸い選手の絵でいっぱいだ"},
  {choice:[{t:"君の作戦を信じる。そのまま使っていいよ",fx:G=>{add(G,"rin","trust",8);add(G,"rin","morale",5);},then:[{n:"rin",f:"flustered",l:"casual",t:"…「信じる」という言葉は数値化できません。でも感じることはできます。ありがとうございます"}]},
   {t:"もう一度クルー・デーンに見てもらおう",fx:G=>{add(G,"rin","trust",1);G.F.rin.a.iq=Math.min(stCap(G.F.rin),G.F.rin.a.iq+.2);},then:[{n:"rin",f:"sad",l:"casual",t:"わかりました。慎重になるのは合理的です…もっといいものにします"},{n:"nar",t:"（クルー・デーンが二か所直し、リンは一言残らずメモした。試合を読む力が少し上がった）"}]}]}]});
// v1.37: more of Rin between joining and the late-season arc
EVENTS.push(
 {id:"rin_sheet",look:"train",when:G=>G.week>=18&&inCamp(G,"rin"),bg:"gym",steps:[
  {n:"nar",t:"月曜の朝、練習室の壁はA4用紙四十枚で埋め尽くされていた。どの紙にもグラフと矢印と、ジムの選手の名前がある"},
  {n:"kati",f:"surprised",l:"train",t:"リン先輩…これ何ですか。なんでわたしの絵の左ひじに矢印が十一本も向いてるんですか"},
  {n:"rin",f:"happy",l:"train",t:"カティの左ひじは疲れると下がります。1ラウンド平均三回。カウンターを受けた回数だけ矢印を描きました"},
  {n:"coach",t:"二十年ムエタイを教えてきたが、ひじが下がるのにグラフが作れるとは初めて知ったぞ"},
  {n:"nar",t:"壁の一番下の隅に四十一枚目があった。土曜の夜にリンがプレーウに負けたモノポリーの得点表で、赤ペンで「リベンジ希望」と丸がつけてある"},
  {n:"rin",f:"flustered",l:"train",t:G=>`${CALL(G,"rin")}、やりすぎでしょうか。前のジムでは、こういう紙は揚げバナナを包むのに使われていました`},
  {choice:[{t:"続けて。うちのジムにはこういうのが必要なんだ",fx:G=>{add(G,"rin","trust",4);add(G,"rin","bond",3);G.F.kati.a.guard=Math.min(stCap(G.F.kati),G.F.kati.a.guard+.3);},then:[{n:"rin",f:"happy",l:"train",t:"…ありがとうございます。カラー版も作ります"},{n:"nar",t:"（カティのガードが少しよくなった）"}]},
   {t:"十枚くらいに減らせない？壁が崩れそうだよ",fx:G=>{add(G,"rin","bond",2);},then:[{n:"rin",f:"happy",l:"train",t:"十枚ですね…字が少し小さくなりますよ"},{n:"nar",t:"翌日、紙は十枚になった。字はアリくらいの大きさだった"}]}]}]},
 {id:"rin_glasses",look:"train",when:G=>G.week>=22&&inCamp(G,"rin"),bg:"gym",steps:[
  {n:"nar",t:"パキッ！ミット打ちの最中、リンのメガネが吹っ飛んでマリの足に当たった。左のレンズにクモの巣のようなひびが入る"},
  {n:"rin",f:"sad",l:"train",t:"大丈夫です…見えています…あれはマリですよね"},
  {n:"mali",f:"flustered",l:"train",t:"それはサンドバッグです、リン先輩！マリはこっちです！"},
  {n:"rin",f:"flustered",l:"train",t:G=>`${CALL(G,"rin")}、白状します。私は近視でマイナス3です。試合ではメガネを外すので、リングに上がる前に全部覚えておかなければならないんです。それが、私のデータの原点です`},
  {choice:[{t:"（町のメガネ屋に連れていき、自腹で ฿1,500 払う）",fx:G=>{G.cash-=1500;add(G,"rin","bond",5);add(G,"rin","trust",4);MEM(G,"rin_glasses");},then:[{n:"rin",f:"flustered",l:"casual",t:"…このフレーム、前の半分の軽さです。お金は返しますね。分割でもいいですか"},{n:"nar",t:"帰り道、リンはいつもよりあなたにくっついて歩いた。まだ目が慣れないから…たぶん"},{n:"rin",f:"flustered",l:"casual",t:"プレーウからメッセージが来ました。「新しいメガネで写真じゅう笑ってる」…笑ってなんかいません"}]},
   {t:"それならなおさらすごいよ。記憶で戦ってるんだから",fx:G=>{add(G,"rin","morale",6);G.F.rin.a.iq=Math.min(stCap(G.F.rin),G.F.rin.a.iq+.3);MEM(G,"rin_memory");},then:[{n:"rin",f:"happy",l:"train",t:"…そんなふうに見てくれた人はいませんでした。ありがとうございます。その言葉も覚えておきます"},{n:"nar",t:"（リンの試合を読む力が少し上がった）"}]}]}]},
 {id:"rin_dad",look:"casual",when:G=>G.week>=26&&inCamp(G,"rin")&&hAt(G,"rin")>=8,bg:"night",steps:[
  {n:"nar",t:"夜九時、リンはジムの前に座っていた。スマホが震え続け、画面には「父（教授・博士）」と表示されている"},
  {n:"rin",f:"sad",l:"casual",t:"父は工学部の教授で、自分の会社も持っています。私に戻って跡を継いでほしいんです。地方でムエタイをするんじゃなくて"},
  {n:"rin",f:"sad",l:"casual",t:G=>`父は、くだらないことに時間を使うなと言うんです。${CALL(G,"rin")}…父の言うこと、正しいと思いますか`},
  {choice:[{t:"君の試合の統計をお父さんに送ってみて。数字に語らせよう",fx:G=>{add(G,"rin","trust",5);add(G,"rin","bond",3);},then:[{n:"nar",t:"リンは二十分かけて文章を打ち、ファイルを三つ添付して送信した"},{n:"nar",t:"十分後、返信が来た。「三つ目の表は標準偏差の計算が間違っている。だが…興味深い。次の試合はライブで見せてくれ」"},{n:"rin",f:"flustered",l:"casual",t:"…父がライブを見てくれるそうです。父は今まで、私のことを何も見てくれなかったのに"}]},
   {t:"誰にも何も証明しなくていい。君がここにいてくれればそれでいい",fx:G=>{add(G,"rin","morale",8);add(G,"rin","bond",4);},then:[{n:"rin",f:"flustered",l:"casual",t:"…その言葉には、分析する変数がありません。でも、わかります"}]}]}]},
 {id:"rin_cook",look:"casual",when:G=>G.week>=33&&inCamp(G,"rin")&&inCamp(G,"mali"),bg:"kitchen",steps:[
  {n:"nar",t:"ジムの台所。デジタルスケール、ビーカー、温度計が、ソムタムの臼の横に並んでいる"},
  {n:"rin",f:"happy",l:"casual",t:"今日はパッガパオを作ります。ナンプラー12.5ml、砂糖4グラム、強火で3分20秒"},
  {n:"mali",f:"happy",l:"casual",t:"リン先輩、ガパオは量らないんですよ。心と…手で作るんです、こうやって～（ナンプラーをどばどば注ぐ）"},
  {n:"rin",f:"surprised",l:"casual",t:"マリ！それ40mlです。レシピの220パーセント超過です！"},
  {choice:[{t:"まずリンのを味見する",fx:G=>{add(G,"rin","bond",4);},then:[{n:"nar",t:"味はすべて基準どおり…そして人生で一番味が薄い"},{n:"rin",f:"pout",l:"casual",t:"レシピどおりなのに、なんでそんな顔するんですか"}]},
   {t:"まずマリのを味見する",fx:G=>{add(G,"mali","bond",3);add(G,"rin","bond",1);},then:[{n:"nar",t:"しょっぱくて目が寄るほど。でも妙においしい"},{n:"rin",f:"happy",l:"casual",t:"…記録します。「心と手」は、私にはまだ測れない変数です"}]}]}]});
// v1.37: when the camp is flush, bad luck comes for the money (students stay home, repairs cost)
EVENTS.push(
 {id:"dis_storm",pri:1,look:"casual",when:G=>G.week>=44&&G.week<=52&&G.cash>=45000,bg:"camp_rain",steps:[
  {n:"nar",t:"夜中の二時に夏の嵐が来た。ジムの屋根のトタンが飛ばされ、隣家のマンゴーの木にぶつかる音がした"},
  {n:"kati",f:"surprised",l:"casual",t:G=>`${CALL(G,"kati")}、練習室の屋根が半分なくなってます！サンドバッグが全部雨ざらしです！`},
  {n:"coach",t:"子どもたちを屋根のない部屋で教えるわけにはいかない。どう直す"},
  {choice:[{t:G=>"きちんと早く直す（"+trbB(G,25000)+")",fx:G=>{G.cash-=trbC(G,25000);},then:[{n:"nar",t:"業者がチーム総出で二日で仕上げてくれた。新しい屋根はぴかぴかで、クラスも滞りなく再開できた"}]},
   {t:G=>"ひとまず応急処置にする（"+trbB(G,8000)+")",fx:G=>{G.cash-=trbC(G,8000);G.disaster={name:"応急処置の屋根",untilAbs:absWeek(G)+3,inc:.5};roster(G).forEach(f=>f.morale=Math.max(0,f.morale-5));},then:[{n:"nar",t:"屋根を青いビニールシートで覆った。雨が降るたびにリングの真ん中に水が落ち、三週間、生徒は半分しか来なくなった"}]}]}]},
 {id:"dis_termite",pri:1,look:"train",when:G=>G.week>=36&&G.cash>=55000&&G.F.fah.met,bg:"gym",steps:[
  {n:"nar",t:"バキッ！ファーがもたれていたリングのコーナーポストが折れた…待って、ファーはうちのジムで何してるの"},
  {n:"fah",f:"surprised",l:"casual",t:"ファーは通りかかっただけ！練習をのぞきに来たんじゃない！…それとこの柱、中が空っぽだよ。シロアリに全部食われてる！"},
  {n:"coach",t:G=>"シロアリにジムの木の骨組みを全部食われていた。建て直しに "+trbB(G,18000)+" かかる。工事中の二週間、生徒は半分しか来られない"},{fx:G=>{G.cash-=trbC(G,18000);G.disaster={name:"シロアリの修理",untilAbs:absWeek(G)+2,inc:.5};}},
  {n:"fah",f:"happy",l:"casual",t:G=>`ざまあみろ！…冗談だよ、${ME(G)}。黄金虎には腕のいいシロアリ駆除業者がいるから、ファーが番号聞いてあげる。お礼はいらない！`},{fx:G=>add(G,"fah","bond",2)}]});
/* v1.91.205 (Man): more camp troubles, and every trouble can come back in later years.
   Rules for all of them (TROUBLE_IDS): at most one trouble every 6 weeks, the same one not again within 2 years,
   about 1 chance in 4 per eligible week, never in the semi/final weeks. G.trouble = a short training slowdown. */
const TROUBLE_IDS=["dis_storm","dis_termite","dis_power","dis_pump","dis_snake","dis_van","dis_neighbor","dis_dog","dis_ordain","dis_pa","dis_monkey","dis_funeral","dis_somtam","dis_tiktok","dis_sign"];
/* v1.91.217 (Man): trouble costs grow with the camp — against a 3,500/week class income or ฿50k in the bank (square root), whichever is bigger, up to 8× */
const trbK=G=>{let inc=3500;try{inc=students(G)*studentFee(G);}catch(e){}return Math.max(1,Math.min(8,Math.max(inc/3500,Math.sqrt(Math.max(0,G.cash)/50000))));};
const trbC=(G,b)=>Math.round(b*trbK(G)/100)*100;
const trbB=(G,b)=>fmt(trbC(G,b));
const trbSet=(G,name,train,wks)=>{G.trouble={name,train,untilAbs:absWeek(G)+wks};};
const trbNear=G=>roster(G).filter(f=>!f.injury);
EVENTS.push(
 {id:"dis_power",pri:1,look:"casual",when:G=>G.week>=38&&G.week<=52&&G.cash>=15000,bg:"camp_night",steps:[
  {n:"nar",t:"真夏の午後二時、地区全体が停電した。扇風機が全部止まり、練習室はオーブンのような暑さだ"},
  {n:"kati",f:"surprised",l:"casual",t:G=>`${CALL(G,"kati")}、電力会社によると変圧器が爆発したそうです。修理に何日もかかるって！`},
  {n:"coach",t:"この暑さで昼間に練習するのは無理だ。子どもたちが倒れてしまう。発電機を借りるか、夜明け前と夕方に練習を移すか"},
  {choice:[{t:G=>"発電機を借りる（"+trbB(G,6000)+")",fx:G=>{G.cash-=trbC(G,6000);},then:[{n:"nar",t:"発電機の音が路地じゅうに響いたが、扇風機はまた回り出し、いつもどおり練習を続けられた"}]},
   {t:"代わりに夜明け前と夕方に練習する",fx:G=>{trbSet(G,"停電",.85,2);trbNear(G).forEach(f=>{f.fatigue=Math.min(100,f.fatigue+8);f.morale=Math.min(100,f.morale+4);});["kati","mali","rin"].forEach(id=>{if(inCamp(G,id))add(G,id,"bond",1);});},then:[
    {n:"nar",t:"夜、みんなでジムの広場に輪になり、ろうそくの明かりでごはんを食べた。スマホをいじる人は誰もいない。みんな電池が切れていたからだ"},
    {n:"kati",f:"happy",l:"casual",t:"子どものころ村じゅうが停電したとき、お母さんがランプをつけておとぎ話をしてくれたのを思い出します"}]}]}]},
 {id:"dis_pump",pri:1,look:"casual",when:G=>G.week>=5&&G.week<=40&&G.cash>=10000,bg:"camp_day",steps:[
  {n:"nar",t:"月曜の朝、蛇口をひねると空気しか出てこない。ジムのポンプはガラガラと音を立てて、そのまま静かになった"},
  {n:"kati",f:"pout",l:"casual",t:"練習が終わって汗だくなのに、シャワーを浴びる水がない…"},
  {n:"coach",t:"ポンプが壊れた。新しいのを買ってもいいし、しばらくお寺でシャワーを借りてもいい。ルアンポーは優しい方だ"},
  {choice:[{t:G=>"新しいポンプを買う（"+trbB(G,4500)+")",fx:G=>{G.cash-=trbC(G,4500);},then:[{n:"nar",t:"水道屋さんが一日で交換してくれた。水の勢いは前より強いくらいだ"}]},
   {t:"しばらくお寺でシャワーを借りる",fx:G=>{trbNear(G).forEach(f=>{f.trust=Math.min(100,(f.trust||0)+3);f.fatigue=Math.min(100,f.fatigue+9);});},then:[
    {n:"nar",t:"毎夕、ジムの選手全員でお寺へ歩いていき、境内を掃除してからシャワーを浴びた。帰る前にはルアンポーがみんなを祝福してくれた"},
    {n:"kati",f:"happy",l:"casual",t:"ちょっと疲れるけど、心は穏やかです。ルアンポーが、どんなに重いパンチにも穏やかな心が伴わなきゃいけないって"}]}]}]},
 {id:"dis_snake",pri:1,look:"casual",when:G=>G.week>=6&&G.week<=24&&G.cash>=8000&&inCamp(G,"mali"),bg:"camp_rain",steps:[
  {n:"nar",t:"大雨のあと、マリがグローブのロッカーを開けると、お気に入りのグローブの中に何か長くて黒いしっぽのようなものがとぐろを巻いていた"},
  {n:"mali",f:"flustered",l:"casual",t:"へ、ヘビです！マリのグローブにヘビがいます！しかもフードを広げてます！"},
  {n:"kati",f:"surprised",l:"casual",t:"コブラだ！みんな下がれ、近づくな！"},
  {n:"coach",t:"救助隊を呼ぶか、ワシが自分で片づけるか。若いころからヘビは捕まえてきたが、倉庫を一週間閉めることになるぞ"},
  {choice:[{t:G=>"救助隊を呼ぶ（財団に寄付 "+trbB(G,1500)+")",fx:G=>{G.cash-=trbC(G,1500);G.rep+=1;},then:[{n:"nar",t:"救助ボランティアが二十分で駆けつけ、ヘビを袋に入れて森へ優しく放してくれた。ジムじゅうが拍手した"},{n:"mali",f:"happy",l:"casual",t:"本当にありがとうございます！…でもマリ、グローブを三回洗わせてくださいね"}]},
   {t:"クルー・デーンに任せる",fx:G=>{trbSet(G,"倉庫閉鎖",.85,1);if(inCamp(G,"mali"))add(G,"mali","bond",1);},then:[{n:"nar",t:"クルー・デーンはさすまたと古い米袋で五分でヘビを捕まえたが、巣を探して一週間倉庫をひっくり返すはめになった"},{n:"coach",t:"見たか、ワシはまだ年寄りじゃない…うっ、腰をひねった"}]}]}]},
 {id:"dis_van",pri:1,look:"casual",when:G=>G.week>=6&&G.cash>=8000&&(G.bookings||[]).some(b=>b.week===G.week&&inCamp(G,b.a)),bg:"bus",steps:[
  {n:"nar",t:"試合の日、ジムのワゴン車が途中でもくもくと煙を上げ、田んぼの脇で完全に止まってしまった"},
  {n:"kati",f:"surprised",l:"casual",t:G=>`${CALL(G,"kati")}、あと一時間で計量なんですよ！`},
  {n:"coach",t:"ソンテウを捕まえて貸し切って間に合わせるか、ワシが道端で直すか。たぶん直るが、遅刻は確実だ"},
  {choice:[{t:G=>"ソンテウを貸し切って間に合わせる（"+trbB(G,2500)+")",fx:G=>{G.cash-=trbC(G,2500);},then:[{n:"nar",t:"ソンテウのおじさんはレースみたいに飛ばし、計量にぎりぎり間に合った。みんな髪がぼさぼさだ"}]},
   {t:"道端で自分たちで直す",fx:G=>{const ids=(G.bookings||[]).filter(b=>b.week===G.week).map(b=>b.a);ids.forEach(id=>{const f=G.F[id];if(f)f.fatigue=Math.min(100,f.fatigue+15);});},then:[{n:"nar",t:"クルー・デーンは三十分車の下にもぐって、ようやくエンジンがかかった。息を切らして会場に着き、ウォームアップも十分にできず、今日試合の選手はいつもより疲れていた"}]}]}]},
 {id:"dis_neighbor",pri:1,look:"casual",when:G=>G.week>=8&&G.cash>=8000,bg:"camp_day",steps:[
  {n:"nar",t:"朝五時半、サンドバッグを蹴るドスドスという音が路地じゅうに響く。隣のおじさんが、腰巻きのパーカオマー姿のままドアを叩きに来た"},
  {n:"npc",who:"隣のピアックおじさん",t:"孫が毎朝サンドバッグの音で起きちまって、家じゅう泣きわめくんだ。少し静かにしてもらえないか"},
  {n:"coach",t:G=>`${ME(G)}、練習時間を遅らせるか、おじさんにちゃんと謝りに行くか`},
  {choice:[{t:G=>"手土産を持って謝りに行く（"+trbB(G,2000)+")",fx:G=>{G.cash-=trbC(G,2000);G.rep+=2;},then:[{n:"nar",t:"大きなフルーツの盛り籠と女の子たちの笑顔に、おじさんの心もほぐれた"},{n:"npc",who:"隣のピアックおじさん",t:"わかったわかった、耳栓を買うよ。それと、近くで試合がある日は教えてくれ。孫を連れて応援に行くから"}]},
   {t:"練習時間を遅らせる",fx:G=>{trbSet(G,"近所のために練習を遅らせる",.88,3);},then:[{n:"nar",t:"遅い時間の練習は日差しが強く、前より早く疲れる。でも路地は静かになり、ピアックおじさんは毎朝手を振ってくれる"}]}]}]});
/* v1.91.217 (Man): Thai village troubles — funny, small, and the player still has to choose */
const trbRoster=(G,fn)=>trbNear(G).forEach(fn);
EVENTS.push(
 {id:"dis_dog",pri:1,look:"casual",when:G=>G.week>=3&&G.cash>=3000,bg:"temple",steps:[
  {n:"nar",t:"路地のお寺の犬・ダーンが忍びこみ、干してあったカティのバンテージをくわえて、しっぽを立ててジムの門から走り去った"},
  {n:"kati",f:"angry",l:"casual",t:"ダーン！それわたしのお守りのバンテージ！今すぐ返して！"},
  {n:"coach",t:"ダーンはうちの選手の半分より足が速い。追いかけるか、あきらめて新しいのを買うか"},
  {choice:[{t:G=>"新しいバンテージを買い、ダーンに骨をおまけする（"+trbB(G,800)+")",fx:G=>{G.cash-=trbC(G,800);trbRoster(G,f=>{f.morale=Math.min(100,f.morale+2);});},then:[{n:"nar",t:"ダーンは骨をくわえてジムの前で寝そべった。その日から、毎朝タダで門番をしてくれるようになった"}]},
   {t:"ジム総出で追いかける",fx:G=>{trbRoster(G,f=>{f.fatigue=Math.min(100,f.fatigue+8);if(f.a&&f.a.stamina!=null)f.a.stamina=Math.min(stCap(f),f.a.stamina+.15);});},then:[
    {n:"nar",t:"村を三周、市場を抜け、お寺を抜け、出家式の行列を抜けて追いかけた。最後はダーンが疲れて自分から止まった。みんな息切れしたが、少し体力がついた"},
    {n:"kati",f:"happy",l:"casual",t:"取り返しました！…よだれでびしょびしょだけど、まだお守りです"}]}]}]},
 {id:"dis_ordain",pri:1,look:"casual",when:G=>((G.week>=1&&G.week<=8)||(G.week>=21&&G.week<=30))&&G.cash>=3000,bg:"camp_night",steps:[
  {n:"nar",t:"サーイおばさんの家で息子の出家式がある。夜八時から山車がジムの前に止まり、二階建ての建物くらいあるスピーカーで、ルークトゥンのリミックスを流し続けている"},
  {n:"kati",f:"pout",l:"casual",t:"低音が強すぎて、サンドバッグが勝手に揺れてます…明日は朝五時に起きて練習なのに"},
  {n:"coach",t:G=>`${ME(G)}、耳栓をみんなに配って寝るか、いっそ祭りに加わるか`},
  {choice:[{t:G=>"耳栓を買ってジム全員に配る（"+trbB(G,500)+")",fx:G=>{G.cash-=trbC(G,500);},then:[{n:"nar",t:"みんな眠れた…耳栓を外してお気に入りの曲を聴いていたクルー・デーン以外は"}]},
   {t:"出家行列に一緒に加わる",fx:G=>{G.rep+=2;vnPush(G,"シリチャイジムの選手がサーイおばさんの家の出家行列の先頭で踊る動画が、地区のグループで百回以上シェアされた");trbRoster(G,f=>{f.fatigue=Math.min(100,f.fatigue+9);f.morale=Math.min(100,f.morale+4);});},then:[
    {n:"nar",t:"シリチャイジムの選手たちは夜中の一時まで行列の先頭で踊った。サーイおばさんは涙を流して喜び、村人たちは動画を地区のグループに上げた"},
    {n:"npc",who:"サーイおばさん",t:"このジムの子たちは試合より踊りのほうがうまいわね！…あら冗談よ、試合も強いわ"}]}]}]},
 {id:"dis_pa",pri:1,look:"casual",when:G=>G.week>=4&&G.cash>=2000,bg:"camp_day",steps:[
  {n:"nar",t:"朝六時、村の有線放送が鳴った。「もしもし、テスト、テスト」"},
  {n:"npc",who:"村長チャムノン（有線放送）",t:"昨日勝ったシーチャイ・ムエタイジムにお祝いを申し上げます！シーチャイジムのますますの発展を祈ります、シーチャイ、シーチャイ！"},
  {n:"kati",f:"surprised",l:"casual",t:"シリチャイです！シ・リ・チャイ！村長さん、もう三回も間違えてますよ！"},
  {n:"coach",t:"地区じゅうに聞こえてしまった。訂正をお願いしに行くか、村の名物ネタにしておくか"},
  {choice:[{t:G=>"村長にコーヒーを差し入れて、放送し直してもらう（"+trbB(G,300)+")",fx:G=>{G.cash-=trbC(G,300);G.rep+=1;},then:[{n:"npc",who:"村長チャムノン（有線放送）",t:"訂正します。ムエタイジムはシリチャイ、シーチャイではありません。失礼しました。でもコーヒーはとてもおいしいです。持ってきてくれてありがとう"}]},
   {t:"放っておく。おもしろいから",fx:G=>{vnPush(G,"📢 チャムノン村長の放送：シー…シリチャイジムにお祝いを申し上げます！今回は正しく言えました");trbRoster(G,f=>{f.morale=Math.min(100,f.morale+3);});},then:[{n:"nar",t:"その日から、ジムのみんなは自分たちのことを「チーム・シーチャイ」と呼ぶようになった。ジムの名前を正しく言った人はかき氷をおごる"}]}]}]},
 {id:"dis_monkey",pri:1,look:"casual",when:G=>G.week>=5&&G.cash>=4000,bg:"kitchen",steps:[
  {n:"nar",t:"山のお寺のサルの群れがジムの台所を襲った。選手のために買っておいたバナナ三房はきれいになくなり、皮だけがあざけるように一列に並べてあった"},
  {n:"kati",f:"angry",l:"casual",t:"あの子、わたしのタオルを巻いて屋根の上に座ってます！"},
  {n:"coach",t:"こいつらは道を覚えちまった。防がないと毎日来るぞ。網を張るか、交代で台所の番をするか"},
  {choice:[{t:G=>"台所の周りにサルよけの網を張る（"+trbB(G,3000)+")",fx:G=>{G.cash-=trbC(G,3000);},then:[{n:"nar",t:"サルたちは二日間網を眺めていたが、やがて隣のクイッティアオ屋を襲うようになった。ごめんよ、クイッティアオ屋のおじさん"}]},
   {t:"交代で台所の番をする",fx:G=>{trbRoster(G,f=>{f.fatigue=Math.min(100,f.fatigue+6);f.morale=Math.max(0,f.morale-3);});},then:[{n:"nar",t:"選手たちは一週間交代でほうきを持って台所を見張った。サルに二敗、一勝"}]}]}]},
 {id:"dis_funeral",pri:1,look:"casual",when:G=>G.week>=6&&G.cash>=4000,bg:"temple",steps:[
  {n:"nar",t:"夕方になるといつも選手の練習を見に来ていた路地の古株、ラオおじさんが、九十歳で安らかに亡くなった。通夜はジムの隣の家で行われる"},
  {n:"coach",t:"ラオおじさんはチャイじいさんの友達だった。この三晩、騒がしく練習するのはよくない。手伝いに行くか、功徳を積んで部屋で静かに練習するか"},
  {choice:[{t:G=>"功徳を積み、花輪と香典を送る（"+trbB(G,2000)+")",fx:G=>{G.cash-=trbC(G,2000);G.rep+=1;},then:[{n:"nar",t:"花輪には「シリチャイ・ムエタイジム 愛と哀悼をこめて」と書かれていた。ラオおじさんの子や孫たちは、クルー・デーンに手を合わせて礼を言った"}]},
   {t:"騒がしい練習をやめて、三晩手伝いに行く",fx:G=>{trbSet(G,"路地の葬儀の手伝い",.85,1);G.rep+=2;trbRoster(G,f=>{f.trust=Math.min(100,(f.trust||0)+2);});},then:[
    {n:"nar",t:"選手たちはテーブルを運び、皿を洗い、水を配った。路地のおばさんたちには夜遅くまで木の花作りを手伝わされ、このジムの子たちは手先が器用だとほめられっぱなしだった"},
    {n:"kati",f:"sad",l:"casual",t:"ラオおじさん、わたしが勝ったらカノムクロックをおごってくれるって言ってたんです…勝つところ、見せますね"}]}]}]},
 {id:"dis_somtam",pri:1,look:"casual",when:G=>G.week>=4&&G.cash>=3000,bg:"market_morning",steps:[
  {n:"nar",t:"ジムの前にテーウおばさんのソムタム屋が新しく開いた。プーパラー（塩漬けガニ発酵魚）の香りがぷんぷんする。それ以来、選手たちは練習後に一人ずつ姿を消し、みんな口を赤くして戻ってくる"},
  {n:"coach",t:"今朝の計量、ほぼ全員がオーバーだ！一人もち米三包みだと！"},
  {n:"kati",f:"flustered",l:"casual",t:"わたしが食べたのは…カニ入りソムタムタイと、焼き鳥半羽と、それからもち米…二包みです"},
  {choice:[{t:G=>"テーウおばさんと相談して、ボクサー向けメニューを作ってもらう（"+trbB(G,1500)+")",fx:G=>{G.cash-=trbC(G,1500);trbRoster(G,f=>{f.morale=Math.min(100,f.morale+3);});},then:[{n:"npc",who:"テーウおばさん・ジム前のソムタム屋",t:"いいわよ！ボクサー用ソムタム、甘さ控えめ、辛さはお好みで、もち米は半包み、フライドチキンの代わりにゆで卵。「チャンピオンメニュー」って看板出しとくわね"}]},
   {t:"絶対食べるの禁止、走って減量",fx:G=>{trbRoster(G,f=>{f.fatigue=Math.min(100,f.fatigue+8);f.morale=Math.max(0,f.morale-5);});},then:[{n:"nar",t:"ジム全員でレインスーツを着て貯水池の周りを走った。毎周テーウおばさんの店の前を通り、パラーの香りが試練のように漂ってきた"}]}]}]},
 {id:"dis_tiktok",pri:1,look:"casual",when:G=>G.week>=6&&G.cash>=3000,bg:"camp",steps:[
  {n:"nar",t:"村の金髪の若者がスマホを持ってジムの中に入ってきた。ライブ配信中の仲間三人を連れている"},
  {n:"npc",who:"ボーイ・TikTok系",t:"ムエタイの解説動画を三百本見ました！ジムで一番強い人に挑戦します！みなさん、ライブ中です、ハートお願いします！"},
  {n:"coach",t:"訓練してない人とは戦わせん。ケガでもしたら大ごとだ。タダでクラスに入れてやるか、カティに五分だけミットを持たせて試させるか"},
  {choice:[{t:G=>"一か月タダでクラスに通わせる（授業料なし "+trbB(G,1500)+")",fx:G=>{G.cash-=trbC(G,1500);G.rep+=1;},then:[{n:"nar",t:"ボーイは毎日休まず通い、毎回ライブ配信した。視聴者からこのジムはどこにあるのかと質問が来た"}]},
   {t:"カティにミットを持たせて五分試させる",fx:G=>{G.rep+=3;vnPush(G,"「TikTokの若者、シリチャイジムに挑戦して五分で大の字」の動画は二十万再生。クイッティアオ屋の猫の動画を抜いた");const k=G.F.kati;if(k&&k.camp==="player")k.fatigue=Math.min(100,k.fatigue+6);},then:[
    {n:"nar",t:"最初の二分、ボーイは全力で蹴った。三分目には動きが鈍り、四分目には床に座りこみ、五分目には大の字に倒れた。動画は二十万再生"},
    {n:"npc",who:"ボーイ・TikTok系",t:"お姉さん…本物のムエタイって…こんなにきついんですか…入門させてください"}]}]}]},
 {id:"dis_sign",pri:1,look:"casual",when:G=>G.week>=10&&G.cash>=5000,bg:"camp_day",steps:[
  {n:"nar",t:"地区役場（オーボートー）の職員がメジャーを持ってバイクでやってきて、ジムの看板を三回測り、何かを長々と書き留めた"},
  {n:"npc",who:"トムさん・地区役場職員",t:"看板が届け出より大きいんです。看板税がチャイじいさんの時代から滞納されてますし、「チャ」の字が取れてなくなってて、「シリ・ャイ・ムエタイジム」と読めちゃいますよ"},
  {n:"kati",f:"flustered",l:"casual",t:"「チャ」の字は去年の嵐で取れちゃったんです…誰も気づいてないと思ってました"},
  {choice:[{t:G=>"看板税を遡って払い、文字を直す（"+trbB(G,3000)+")",fx:G=>{G.cash-=trbC(G,3000);},then:[{n:"nar",t:"新しい看板は全部の文字がそろった。トムさんは写真を撮って地区役場のページに上げた。「優良ムエタイジム、納税完了」"}]},
   {t:"分割払いを頼み、子どもたちを連れて地区役場の運動会を手伝う",fx:G=>{G.rep+=1;trbRoster(G,f=>{f.fatigue=Math.min(100,f.fatigue+8);});},then:[{n:"nar",t:"選手たちはテントを張り、グラウンドに線を引き、綱引きの審判をした。トムさんは三回払いを認めてくれたうえ、カティとのツーショットを頼んできた"}]}]}]});
/* v1.91.217 (Man): seasons that come back every year at the same time. Protection upgrades (floodwall, purifier, aircon) soften them. */
const rainWk=G=>17+(((G.seed||1)*31+(G.season||1)*7)>>>0)%4;
EVENTS.push(
 {id:"dis_flood",annual:true,pri:2,look:"casual",when:G=>G.week>=rainWk(G)&&G.week<=23&&ytKey(G)!=="flood",bg:"camp_rain",steps:[
  {n:"nar",t:"雨季の終わり、三日三晩雨が降り続いた。毎年のようにピン川があふれて地区に流れこんだ"},
  {inject:G=>{const L=(G.fac&&G.fac.floodwall)||0;
   if(L>=2)return [{fx:G=>{G.rep+=1;vnPush(G,"ピン川が地区じゅうを水浸しにしたが、シリチャイジムはからっと乾いていた。路地じゅうの犬や猫や鶏の避難所になった");}},{n:"nar",t:"今回は水がジムの前まで来て止まった。かさ上げした床と土のう堤防で全部防げた。村人たちは犬や猫や鶏をジムに避難させに来た"},{n:"kati",f:"happy",l:"casual",t:"うちのジム、避難所になっちゃいました！鶏までわたしの練習を見に来てます"}];
   if(L>=1)return [{fx:G=>{G.cash-=trbC(G,2000);}},{n:"nar",t:G=>"水はくるぶしまでしか入らなかった。土のう堤防がかなり守ってくれて、かかったのはジムの掃除代だけ "+trbB(G,2000)+""},{n:"coach",t:"床をもう一段上げれば、来年は水が入らないぞ"}];
   return [inCamp(G,"mali")?{n:"mali",f:"surprised",l:"casual",t:"マリのグローブが流されちゃいました！…あっ、ジムに魚が泳いできてます！"}:{n:"kati",f:"surprised",l:"casual",t:"練習マットが流されてドアに引っかかってます！…あっ、ジムに魚が泳いできてます！"},
    {n:"coach",t:G=>`${ME(G)}、またひざまで浸水した。村人の家も水浸しだ。先に子どもたちを連れて村人を助けに行くか、うちのジムの修理を急ぐか`},
    {choice:[{t:G=>"先に村人の荷物運びを手伝う（ジムの修理 "+trbB(G,6000)+")",fx:G=>{G.cash-=trbC(G,6000);G.rep+=2;G.disaster={name:"洪水",untilAbs:absWeek(G)+3,inc:.5};trbRoster(G,f=>{f.trust=Math.min(100,(f.trust||0)+3);f.fatigue=Math.min(100,f.fatigue+9);});},then:[{n:"nar",t:"シリチャイジムの選手たちは一日じゅう土のうを担いだ。地元の新聞が写真を一面に載せた"},{n:"npc",who:"シーおばさん・八百屋",t:"このジムは郡で一番優しいわ！水が引いたら、孫を三人習わせに行かせるからね！"}]},
     {t:G=>"できるだけ早く再開できるよう、ジムの修理を急ぐ（"+trbB(G,12000)+")",fx:G=>{G.cash-=trbC(G,12000);G.disaster={name:"洪水",untilAbs:absWeek(G)+2,inc:.5};},then:[{n:"nar",t:"ポンプを三台借り、ジムはどこよりも早く乾いた。でもそれから二週間、生徒は半分しか来なかった"}]}]},
    {n:"coach",t:"水は毎年こうやって来る。床のかさ上げと土のう堤防を一度作っておけば、毎年使えるぞ。ジム管理の画面にある"}];}}]},
 {id:"ss_dust",annual:true,pri:2,look:"casual",when:G=>G.week>=38&&G.week<=42&&ytKey(G)!=="pm25",bg:"camp",steps:[
  {n:"nar",t:"乾季が来た。ドイ・ステープがオレンジ色のもやの中に消え始め、いつものように煙害がやってきた"},
  {n:"kati",f:"pout",l:"casual",t:"鼻水が灰色になってきました…"},
  {n:"coach",t:G=>(G.fac.airgym||0)>0||(G.fac.purifier||0)>0?"今年は空気清浄機がある。思いきり練習できる。電気代が少し上がるだけだ":"煙害は第38週から46週ごろまで続く。練習の効果が一割落ちる。空気清浄機は毎年役に立つが、電気を食うし、フィルターも交換しなきゃならん。よく考えろ"}]},
 {id:"yt_intro_elnino",annual:true,pri:2,look:"casual",bg:"camp_day",when:G=>ytKey(G)==="elnino"&&G.week>=1,steps:[
  {n:"nar",t:"気象局が、今年はエルニーニョが強く、この十年で一番暑い夏になると発表した"},
  {n:"coach",t:"第41週から52週ごろ、練習室はオーブンみたいに暑くなる。練習の効果が落ちて、子どもたちはすぐばてる。先に練習室にエアコンをつけておけば楽だが、電気代は高いぞ"},
  {n:"kati",f:"happy",l:"casual",t:"リングの脇に氷入りのクーラーボックスを置いておきます！"},
  {n:"nar",t:"🔥 エルニーニョの年：第41〜52週は練習効果が落ち、疲労が増える。練習室のエアコンはジム管理の画面で設置できる"}]},
 {id:"yt_heat_start",annual:true,pri:2,look:"casual",bg:"camp_day",when:G=>ytIn(G,"elnino"),steps:[
  {n:"nar",t:"四十二度。ジムの前のバイクのタイヤが柔らかくなってスタンドが立たない。トタン屋根に置きっぱなしにした卵が目玉焼きになった"},
  {n:"kati",f:"surprised",l:"casual",t:"クルー！リングのロープが熱すぎて、もたれられません！"},
  {n:"coach",t:G=>coolRoom(G)?"エアコンをつけておいてよかった。中で思いきり練習できる。電気代は払うしかないな":"軽めに練習して、水をたくさん飲め。目の前が暗くなったらすぐワシに言え。この暑さはまだ何週間も続く"}]});
(()=>{const Y2=104;for(const e of EVENTS){if(!TROUBLE_IDS.includes(e.id))continue;const w0=e.when;e.annual=true;
  e.when=G=>{if(!w0(G)||G.week===44||G.week===49)return false;const now=absWeek(G),A=G.seenAbs||{};
    const own=A[e.id]!=null?A[e.id]:(G.seen&&G.seen[e.id])?now-52:null;if(own!=null&&now-own<Y2)return false;
    if(TROUBLE_IDS.some(id=>A[id]!=null&&now-A[id]<6))return false;
    let h=0;for(const c of e.id)h=(h*31+c.charCodeAt(0))>>>0;return mulberry32(((G.seed||1)*7+now*131+h)>>>0)()<.25;};}})();
// v1.39: the player's own story: grandpa's real grandchild who left a good office job in Bangkok
EVENTS.push(
 {id:"me_photo",look:"casual",when:G=>G.week>=5,bg:"night",steps:[
  {n:"nar",t:"おじいさんの部屋を片づけていると、古い靴箱が出てきた。中は色あせた写真でいっぱいだった"},
  {n:"nar",t:"一枚には、大きすぎるグローブをはめた小さな子が、リングの前でチャイじいちゃんの隣に立っている。後ろでは三つ編みの女の子がピース。そのそばに子ども用の自転車が二台、寄りかかっている。"},
  {n:"kati",f:"surprised",l:"casual",t:G=>`これ、わたしです！それでこれが${CALL(G,"kati")}！あの頃はまだ、いちばん上のロープにも届かなかったのに`},
  {n:"kati",f:"happy",l:"casual",t:"あの日は午後じゅう、お寺のまわりを自転車で競走してたんです。夕方になったら、ばあちゃんがマンゴーもち米を作って二人を待ってました。"},
  {choice:[{t:"またここで暮らすことになるなんて思わなかった",fx:G=>{add(G,"kati","bond",4);add(G,"kati","trust",3);},then:[{n:"kati",f:"flustered",l:"casual",t:"わたしは思ってました…いつかあなたが戻ってくるって、ずっと思ってたんです"}]},
   {t:"それで、あの日はどっちが勝ったの？",fx:G=>{add(G,"kati","bond",3);MEM(G,"kati_bike");},then:[{n:"kati",f:"happy",l:"casual",t:"引き分けです！二人一緒に堀に落ちて、おばあちゃんに二人ともお尻を叩かれました"}]}]},
  {n:"nar",t:"その夜、その写真はチャイじいさんの写真の隣、棚の上に飾られた"}]},
 {id:"me_office",look:"casual",when:G=>G.week>=11,bg:"camp",steps:[
  {n:"nar",t:"子どもたちの蹴りの練習を見ていると、バンコクの番号から電話がかかってきた。画面には「ボス（休日は出るな）」"},
  {n:"npc",who:"バンコクの元上司",t:G=>`${ME(G)}、今期の決算、君ほど正確に締められる者はいないよ。戻ってきてくれ。給料は30パーセント上げるし、社用車もつける`},
  {n:"nar",t:"電話の向こうから、会議室のエアコンの音、キーボードの音、誰かがKPIについてぼやく声が聞こえる"},
  {n:"nar",t:"ジムの前では、カティが大声で蹴りを数え、マリが笑い、クルー・デーンが割れた音で笛を吹いている"},
  {choice:[{t:G=>`ありがとう${PA(G)}。でも今は、ここが本当の仕事なんです`,fx:G=>{roster(G).forEach(f=>{f.trust=Math.min(100,f.trust+3);f.morale=Math.min(100,f.morale+4);});},then:[{n:"kati",f:"flustered",l:"casual",t:"…聞こえちゃいました！盗み聞きじゃないですよ、たまたまここに立ってただけです！"}]},
   {t:G=>`少し考えさせてください${PA(G)}（そして電話を切る）`,fx:G=>{add(G,"kati","morale",-3);},then:[{n:"coach",t:"急いで答えなくていい。だが、子どもたちが毎朝ジムの入口を見ていることは知っておいてほしい。いつかお前がいなくなるんじゃないかと怖がってな"}]}]},
  {n:"nar",t:"（君が整理したジムの帳簿は、誰が見てもわかりやすい。地元の人の信用が上がった。評判 +1）"},{fx:G=>{G.rep+=1;}}]},
 {id:"me_grave",look:"casual",when:G=>G.week>=40,bg:"temple",steps:[
  {n:"nar",t:"仏日の朝、あなたとカティはお寺の裏の仏塔へ、チャイじいさんとおばあちゃんにお参りに行った。花輪と、おじいさんの最初の古いグローブを供える"},
  {n:"kati",f:"sad",l:"casual",t:G=>`おじいちゃん、おばあちゃん、${ME(G)}が帰ってきましたよ。それも夏の間だけじゃないんです`},
  {choice:[{t:G=>`おじいちゃん${PA(G)}、孫の僕が、ジムとカティを精一杯守ります`,fx:G=>{add(G,"kati","trust",6);add(G,"kati","bond",3);},then:[{n:"nar",t:"風が菩提樹を揺らし、一枚の葉がちょうどそのグローブの上に落ちた"},{n:"kati",f:"happy",l:"casual",t:"おじいちゃん、聞いてくれましたよ。わたしはそう信じてます"}]},
   {t:"（何も言わず、ただカティの隣に座る）",fx:G=>{add(G,"kati","bond",5);},then:[{n:"nar",t:"二人は長いこと黙って座っていた。昼の鐘が鳴るまで"}]}]}]});
// v1.40: Kru Daeng takes leave more than once; while he is away only Rin's remarks are left
const leaveSteps=(G,why,wk,post)=>[{inject:G2=>{G2.coachAwayAbs=absWeek(G2)+wk;G2.flags.coachBack=false;if(typeof addMail==="function")addMail(G2,{kind:"letter",from:"クルー・デーン",title:post[0],body:post[1]});return [];}},
  {n:"nar",t:`クルー・デーン休暇 ${wk} 週・この間クルーのアドバイスはなし${inCamp(G,"rin")?"。あるのはリンの所見だけ":""}`}];
EVENTS.push(
 {id:"daeng_leave_monk",look:"fight",when:G=>G.week>=17&&G.week<=19&&!(G.coachAwayAbs&&absWeek(G)<G.coachAwayAbs),bg:"camp",steps:[
  {n:"coach",t:"オーナー、甥が出家するんで、二週間お寺の手伝いに行かにゃならん。出家行列に出て、頭を剃って、読経を聞いて"},
  {n:"kati",f:"surprised",l:"casual",t:"クルー・デーンも頭を剃るんですか！？"},
  {n:"coach",t:"ワシが出家するんじゃない！…だが出家する子の父親とのサッカー賭けに負けたら、剃るかもしれん"},
  {n:"rin",f:"happy",l:"casual",t:"その間、私が全部記録しておきます。でも代わりに決断することはできません。分析するだけです"},
  {inject:G=>leaveSteps(G,"monk",2,["出家式からの便り","甥の出家式は無事に終わった。出家する子の父親とのサッカー賭けに負けて、ワシも頭を剃るはめになった。帰ったとき笑うなよ。子どもたちの朝のランニングを頼んだぞ ― クルー・デーン"])}]},
 {id:"daeng_leave_knee",look:"fight",when:G=>G.week>=40&&G.week<=42&&!(G.coachAwayAbs&&absWeek(G)<G.coachAwayAbs),bg:"camp",steps:[
  {n:"coach",t:"医者に小さな膝の手術を勧められてな。二週間入院だ。心配いらん、医者によるとワシの膝は五十歳並みに丈夫だそうだ"},
  {n:"mali",f:"pout",l:"casual",t:"クルー・デーン、六十八歳ですよね…"},
  {n:"coach",t:"だからこそだ、実年齢より十八も若い！今は大事な時期だ、自分たちでしっかり決めろ。ワシはベッドからライブで見てるぞ"},
  {inject:G=>leaveSteps(G,"knee",2,["病院のベッドから","看護師にライブ配信を見ながら叫ぶなと止められてな、心の中で応援してたら血圧が上がった。見舞いはいらん、その時間で練習しろ。来るならソムタムを持ってこい ― クルー・デーン"])}]});
EVENTS.push({id:"daeng_leave",look:"fight",when:G=>G.week>=29&&G.week<=31&&!(G.coachAwayAbs&&absWeek(G)<G.coachAwayAbs),bg:"camp",steps:[
  {n:"coach",t:"オーナー、スリンの実家に二週間帰らせてくれ。姪が結婚するんだ"},
  {n:"coach",t:"練習メニューは壁に貼っておいた。この間は全部自分たちで決めろ。お前たちを信じてる"},
  {n:"kati",f:"surprised",t:"えっ！二週間もですか！…大丈夫です、わたしがみんなの練習を仕切ります！"},{inject:G=>{G.coachAwayAbs=absWeek(G)+2;G.flags.coachBack=false;if(typeof addMail==="function")addMail(G,{kind:"letter",from:"クルー・デーン（スリン）",title:"スリンからの絵はがき",body:"シリチャイジムの子どもたちへ。姪の結婚式はとても楽しかった。客の前でムエタイの舞いを披露して腰をひねった。練習の前は必ずバンテージを巻くこと。カティに一日十周以上走らせないこと。それからマリにルークトゥンを大音量でかけさせないこと ― クルー・デーン（追伸：マンゴーの木に水をやっといてくれ）"});return [];}},
  {n:"nar",t:"クルー・デーン夏休み 2 週間・クルーのアドバイスは戻るまでなし"}]});

// ================= v1.13.1 longer outings: a small shared moment at each place =================
const DATE_BEATS={
 eat:[{n:"カオソーイが二杯、目の前に置かれた。湯気とともにカレーペーストの香りが立ちのぼる",q:"この店のカオソーイ、本気で辛いですよ…マネージャー、辛いの大丈夫ですか？",o:[["大丈夫。唐辛子もう一さじ追加で",2,"あはは、度胸ありますね。涙が出ても知りませんよ"],["氷水もう一杯ください…",1,"あはは、顔真っ赤。かわいいですね"]]},
      {n:"デーンおばさんがスープを足しに来て、「彼氏と来たの？」とささやいた",q:"…おばさん、今何て言いました！？全然聞こえませんでした！",o:[["おばさんが、お似合いだってさ",2,"な、何言ってるんですか、おばさん…"],["おばさんが、ゆで卵いるかって",1,"あ…なんだ、そっか"]]}],
 market:[{n:"ナイトマーケットはにぎやかで、売り子の呼び声が通りじゅうに響いている",q:"見てください、ダーツ屋台でぬいぐるみがもらえます！やってみます？",o:[["投げてあげる。一番大きいのを取るよ",2,"本当に取れた！枕元に飾っておきます"],["自分で投げなよ。ボクサーなら狙いは正確なはず",1,"見ててください！…外れちゃった、あはは"]]},
      {n:"焼きつくねとカノムクロックの香りが鼻をくすぐる",q:"何食べます？焼きつくね、それともカノムクロック？",o:[["両方買って分けよう",2,"こうやって分けて食べると、おいしさ二倍ですね"],["君が選んで",1,"じゃあカノムクロック！あつあつが一番おいしいんです"]]}],
 temple:[{n:"お寺の鐘が鳴り響き、菩提樹の葉が風に揺れる",q:"マネージャーは何をお願いしたんですか？",o:[["ジムのみんなが無事でありますように",2,"…同じです。わたしもそうお願いしました"],["秘密。言えない",1,"けち！今度絶対教えてくださいね"]]},
         {n:"二人でお寺の裏の池に魚を放した",q:"この魚、すごく暴れてる。クルー・デーンに叱られてるときのわたしみたい",o:[["こうやって優しく放すんだよ",2,"手、あったかいですね…あ、魚のことです！"],["早く放して。息ができなくなるよ",1,"元気でね、お魚さん～"]]}],
 cafe:[{n:"カフェの画面に、去年の県チャンピオンの昔の試合が映っている",q:"このタイミング見てください。わたしならここでカウンター打つと思います？",o:[["相手がガードを下げたときにひじで返す",2,"そのとおり！マネージャー、目が肥えてきましたね"],["相手が疲れるまで待つ",1,"安全第一ですね…まあ、そうかも"]]},
      {n:"大きなタイティーのピンスが一杯、テーブルの真ん中に。スプーンは二本",q:"一杯を二人で…最初の一口、どっちが食べます？",o:[["君が先にどうぞ",2,"じゃあ…あーん！すっごくおいしい。マネージャーも食べてみて"],["どっちが早く食べ終わるか競争しよう",1,"さすがムエタイジム！頭がキーンってするぅ！"]]}],
 river:[{n:"川から涼しい風が吹き、オレンジ色の夕日が水面に長く伸びている",q:"橋まで自転車で競走しません？負けたほうが飲み物おごり！",o:[["いいよ、三台分ハンデをあげる",2,"そんなに優しくしたら、負けても知りませんよ！"],["本気でいくよ",1,"はぁ…はぁ…脚ががくがくです"]]},
       {n:"二人は自転車を止め、船着き場に座って休んだ。足が水面の上でぶらぶら揺れる",q:"…静かでしょう、ここ。よく一人で来るんです",o:[["じゃあこれからは二人で来よう",2,"…うん。約束ですよ"],["秘密の場所に連れてきてくれてありがとう",1,"わたしの秘密の場所…今はもう、マネージャーのものでもあります"]]}],
 spar:[{n:"二人は練習用のリングの真ん中に立った。ミット一組とグローブ一組",q:"マネージャー、ミット持ってください。手に気をつけてくださいね！",o:[["しっかり構えて、思いきり打たせる",2,"いい音！もう一セット！"],["お手柔らかに頼むよ…",1,"あはは、心配いりません。力加減はできますから"]]}]};
const _dateScene=dateScene;
dateScene=function(G,id,act){const steps=_dateScene(G,id,act);const L=DATE_BEATS[act];if(!L&&!(typeof HANG_BEATS!=="undefined"&&HANG_BEATS[id])||typeof TALK==="undefined"||!TALK[id])return steps; /* v1.91.451: the shared date questions are written in the five girls' voice (คะ) — Baiyok / Pailin skip them */const f=G.F[id];f.beats=f.beats||{};const kb=f.beats[act]||0,own=typeof hangBeat==="function"&&HANG_BEATS[id];/* v1.91.523: the shared lines are written in Kati's voice, so they stay hers (each once, then her own rows); the other four have their own */
  let B;if(own&&(id!=="kati"||!L||kb>=L.length||romOf(G,id)&&Math.random()<.5))B=hangBeat(G,f,act);if(!B){if(!L)return steps;f.beats[act]=kb+1;B=L[kb%L.length];}
  const look=act==="spar"?"train":"casual";const D=G._date;
  const beat=[{n:"nar",t:B.n},{n:id,f:"happy",l:look,t:B.q},{choice:B.o.map(([t,sc,rep])=>({t,fx:()=>{if(D)D.score+=sc;},then:[{n:id,f:sc>=2?"flustered":"happy",l:look,t:rep}]}))}];
  const at=steps.findIndex(s=>s&&s.inject);steps.splice(at<0?steps.length:at,0,...beat);return steps;};
// v1.15: camp-mates squabble over something silly and ask to settle it in the ring; the manager decides
function sparBout(G,a,b){const A=G.F[a],B=G.F[b];const s=x=>Object.values(x.a).reduce((p,v)=>p+v,0)/14+(x.morale-60)/30;const r=mulberry32(G.seed+G.week*71)();
  const w=s(A)+(r-.5)*3>=s(B)?A:B,l=w===A?B:A;[A,B].forEach(f=>{gainXP(G,f,22);f.fatigue=Math.min(100,f.fatigue+8);});add(G,w.id,"morale",4);add(G,l.id,"morale",-1);return {w,l};}
const SPAR_FEUD=[
 {id:"feud_kati_mali",a:"kati",b:"mali",from:14,lines:[
  {n:"nar",t:"水曜の夕方、ジムの裏から騒ぐ声が聞こえてきた"},
  {n:"mali",f:"pout",l:"train",t:"カティ先輩！最後のカオニャオマムアン、マリが取っておいたのに、誰が食べたんですか！"},
  {n:"kati",f:"surprised",l:"train",t:"名前書いてなかったじゃない…お腹すいたら食べるでしょ！"},
  {n:"mali",f:"angry",l:"train",t:"じゃあリングで勝負です！負けたほうが二つ買って返す！"}],
  win:{kati:"カオニャオ二つ、先にお礼言っとくね、マリ～",mali:"むう！明日二つですよ、先輩、忘れないでくださいね！"},
  stop:[{n:"kati",f:"sad",l:"train",t:"…ごめんね、マリ。明日買ってくるから"},{n:"mali",f:"happy",l:"train",t:"二つですよ！…冗談です、一つでいいです"}]},
 {id:"feud_mali_rin",a:"mali",b:"rin",from:20,lines:[
  {n:"nar",t:"夜十一時、選手の寮の部屋からルークトゥンが大音量で流れてくる"},
  {n:"rin",f:"angry",l:"casual",t:"マリ、予定表では十時就寝です。朝の脈拍がめちゃくちゃになりますよ"},
  {n:"mali",f:"pout",l:"casual",t:"予定表予定表予定表！リン先輩って楽しんだことないんですか"},
  {n:"rin",f:"angry",l:"casual",t:"…いいでしょう。明朝リングで勝負です。私が勝ったら、予定表どおりに寝てもらいます"}],
  win:{rin:"データは嘘をつきません…十時ですよ、マリ",mali:"やった！今夜は音楽続行～（小さめでもいいです）"},
  stop:[{n:"rin",f:"sad",l:"casual",t:"…言い方がきつかったです、ごめんなさい。代わりにイヤホンにしてもらえますか"},{n:"mali",f:"happy",l:"casual",t:"はいはい。でもリン先輩、マリの好きな曲を一曲聴いてくださいね"}]},
 {id:"feud_kati_rin",a:"kati",b:"rin",from:24,lines:[
  {n:"rin",f:"happy",l:"train",t:"カティ、数えておきました。今日の練習であなたのガードは十七回下がりました"},
  {n:"kati",f:"angry",l:"train",t:"なんで数えるのよ！頼んでないのに！"},
  {n:"rin",f:"happy",l:"train",t:"信じないなら、1ラウンドやりましょう。ガードが下がるたびに頭を狙います"},
  {n:"kati",f:"angry",l:"train",t:"いいよ！マネージャー、リング使わせてください！"}],
  win:{kati:"見た！？ガードは下がっても、パンチは先に届くんだから！",rin:"十八回目です、カティ"},
  stop:[{n:"rin",f:"sad",l:"train",t:"…本番であなたにケガしてほしくないだけなんです"},{n:"kati",f:"happy",l:"train",t:"わかってるよ…じゃあ続けて数えて。でも小声で言ってね"}]}];
EVENTS.push(...SPAR_FEUD.map(E=>({id:E.id,look:"train",bg:"gym",when:G=>G.week>=E.from&&G.F[E.a].camp==="player"&&G.F[E.b].camp==="player"&&!G.F[E.a].injury&&!G.F[E.b].injury,steps:[...E.lines,
  {choice:[{t:"許可する。1ラウンドのスパーリング（二人とも EXP +22・疲労 +8）",then:[{n:"nar",t:"二人はグローブをつけてジムの裏のリングに上がった。生徒たちがぎっしり見物に集まる"},{inject:G=>{const r=sparBout(G,E.a,E.b);
      return [{n:"nar",t:`1ラウンド終了。${r.w.name}が明らかに優勢`},{n:r.w.id,f:"happy",l:"train",t:E.win[r.w.id]},{n:r.l.id,f:"pout",l:"train",t:"…次はリベンジだから！"}];}}]},
   {t:"止めて、ちゃんと話し合わせる（信頼 +3）",fx:G=>{add(G,E.a,"trust",3);add(G,E.b,"trust",3);},then:E.stop}]}]})));
// v1.15: Kati (effort) vs Ploy (talent) — the season's spine
EVENTS.push(
 {id:"ploy_dawn",look:"train",when:G=>G.week>=10&&G.F.ploy.met,bg:"camp",steps:[
  {n:"nar",t:"朝五時、まだ暗い。カティが村を六周目に走っていると、紫のジャージ姿の人が向こうから走ってきた"},
  {n:"ploy",f:"surprised",l:"casual",t:"…カティ？毎日こんなに早く練習してるの"},
  {n:"kati",f:"happy",l:"train",t:"毎日です！わたし先輩みたいに才能ないから、先輩より早く起きなきゃ"},
  {n:"ploy",f:"sad",l:"casual",t:"…私は朝五時に起きる必要なんてなかった。たまにうらやましくなるんだ。追いかけるものがある人が"},
  {choice:[{t:"プロイも後ろから追いかけられてるよ。気をつけて",fx:G=>{add(G,"kati","morale",5);add(G,"ploy","bond",3);},then:[{n:"ploy",f:"happy",l:"casual",t:"ふん…いいね。いつ追いつくか楽しみにしてる"}]},
   {t:"三人で一緒に走らない？",fx:G=>{add(G,"ploy","bond",6);add(G,"kati","bond",2);},then:[{n:"nar",t:"三周後、最初に息を切らして止まったのはプロイだった。カティは振り向いてにっこり笑った"},{n:"ploy",f:"flustered",l:"casual",t:"…ランニングで負けたこと、誰にも言わないでね"}]}]}]},
 {id:"ploy_ko40",look:"casual",when:G=>G.week>=17&&G.F.ploy.met,bg:"night",steps:[
  {n:"nar",t:"地域ラジオが今夜の試合結果を伝えた。\"プロイ・黄金虎、1ラウンドKO勝ち。わずか40秒\""},
  {n:"kati",f:"sad",l:"casual",t:"四十秒…わたしは人生ずっと練習してきたのに、先輩は四十秒"},
  {choice:[{t:"才能は彼女を頂点まで連れていった。でも努力は、君をもっと遠くまで連れていける",fx:G=>{add(G,"kati","morale",8);add(G,"kati","bond",3);},then:[{n:"kati",f:"flustered",l:"casual",t:"…もっと遠くまで。うん、その言葉、覚えておきます"}]},
   {t:"じゃあ明日は一時間多く練習しよう",fx:G=>{gainXP(G,G.F.kati,15);G.F.kati.fatigue=Math.min(100,G.F.kati.fatigue+6);},then:[{n:"kati",f:"angry",l:"casual",t:"二時間です！"}]}]}]},
 {id:"kati_overwork",look:"train",when:G=>G.week>=28&&G.F.kati.camp==="player",bg:"night",steps:[
  {n:"nar",t:"真夜中、練習室の明かりがまだついている。カティはサンドバッグにもたれて、バンテージを巻いたまま、いつの間にか眠っていた"},
  {n:"nar",t:"サンドバッグの横のスマホが光った。ヌンからのメッセージ。「ティ、練習室の明かりついてるよ。家の前から見えてる。もう寝な」"},
  {inject:G=>nunIntro(G)},
  {n:"kati",f:"sad",l:"train",show:[],t:"…あっ、マネージャー。わたし、ただ…もう少し蹴りたくて。プロイ先輩はこんなに練習しなくても、わたしより強いのに"},
  {choice:[{t:"休むのも練習のうちだよ。もう寝なさい",fx:G=>{G.F.kati.fatigue=Math.max(0,G.F.kati.fatigue-10);add(G,"kati","trust",5);add(G,"kati","bond",4);},then:[{n:"kati",f:"flustered",l:"train",t:"…はい。でも明日の朝五時ですからね！"}]},
   {t:"じゃあミットを持つよ。あと二十分したら寝よう",fx:G=>{gainXP(G,G.F.kati,18);add(G,"kati","bond",6);G.F.kati.fatigue=Math.min(100,G.F.kati.fatigue+5);},then:[{n:"nar",t:"二十分が一時間になり、ミットの音が路地じゅうに響いた"},{n:"kati",f:"happy",l:"train",t:"今日は一番いい蹴りができました。ミットを持ってくれる人がいたから"}]}]}]},
 {id:"ploy_fear",look:"casual",when:G=>G.week>=38&&G.F.ploy.met,bg:"river",steps:[
  {n:"nar",t:"郡大会のあと、プロイは初めてぎりぎりの判定勝ちだった。川べりに座っている彼女を見つけた"},
  {n:"ploy",f:"sad",l:"casual",t:"昨夜の3ラウンド目、疲れて手が震えた。こんなこと今までなかった"},
  {n:"ploy",f:"sad",l:"casual",t:"みんな私を天才って呼ぶ。でも、いつか負けたら…私に何が残るの"},
  {choice:[{t:"本気で努力し始める自分が残る。初めてね",fx:G=>{add(G,"ploy","bond",7);add(G,"ploy","trust",4);},then:[{n:"ploy",f:"flustered",l:"casual",t:"…初めて努力する。怖いけど、やってみたい気もする"}]},
   {t:"心配いらない。カティは君から何も奪うつもりはないよ。ベルト以外はね",fx:G=>{add(G,"ploy","bond",4);add(G,"kati","morale",4);},then:[{n:"ploy",f:"happy",l:"casual",t:"はは…ファイナルで待ってるって伝えて"}]}]}]},
 {id:"fah_mali",look:"casual",when:G=>G.week>=16&&G.F.mali.camp==="player"&&G.F.fah.met,bg:"fair",steps:[
  {n:"nar",t:"夕方の市場。マリが最後のソーセージを取ろうとしたとき、刺青の入った手が横から先に取っていった"},
  {n:"fah",f:"happy",l:"casual",t:"一拍遅いよ、チャイヤーっ子。リングでもそうやって遅れるんだろうね"},
  {n:"mali",f:"pout",l:"casual",t:"ファー！同じBクラスなのに、ソーセージまで奪う気！"},
  {choice:[{t:"リングで仕返しすればいいよ、マリ",fx:G=>{add(G,"mali","morale",6);add(G,"fah","bond",3);},then:[{n:"fah",f:"happy",l:"casual",t:"いい目してるじゃん。リングで会おう"}]},
   {t:"二人ともソーセージをおごる",fx:G=>{G.cash-=120;add(G,"mali","bond",4);add(G,"fah","bond",5);},then:[{n:"fah",f:"flustered",l:"casual",t:"…あんた変わってるね。ライバルにまでおごるなんて。ありがと"}]}]}]});
// v1.15: the camp talks about last week's big fight
const LOSS_SELF={kati:"…ごめんなさい。あんなに練習したのに…",mali:"うう…マリの蹴り、一発も届きませんでした",rin:"私のデータ、どこが間違っていたの…絶対に突き止めないと"};
// v1.22.1: rotate so the morning-after talk doesn't repeat word for word
const WIN_TEASE={kati:[a=>`見た？！${a}、昨夜は最高だったよ。うちのジムはただ者じゃない！`,a=>`${a}！コーナーから見てて鳥肌が立ちました。また一緒に練習しましょう`,a=>`うちのジム、連勝だよ、${a}。地区じゅうの話題になるね`],
  mali:[a=>`${a}昨夜かっこよかったです～。マリ、叫びすぎて声がかれちゃいました！`,a=>`大皿のカノムクロックでお祝いしましょう！${a}のおごりですよ、ふふ`,a=>`${a}～、テーウおばさんがメニューにあなたの名前をつけるって！`],
  rin:[a=>`記録しました。${a}の昨夜の命中率は今年最高です`,a=>`${a}、2ラウンド目の距離の管理が平均よりずっとよかったです。グラフもあります`,a=>`この勝利で、${a}のベスト4入りの確率が少し上がりました`]};
const pickR=(L,G,k=0)=>{if(!Array.isArray(L))return L;G.rot=G.rot||{};const n=G.rot[k]=(G.rot[k]||0)+1;return L[n%L.length];};
const WIN_SELF={kati:["でもまだ足りません！わたしの目標は、まだずっと先にあるんです","ありがとうございます…でも自分のミスがまだたくさん見えます","勝ちました！今夜は早めに寝ます。明日もいつもどおり朝五時です","昨夜、友達のヌンがまたわたしの名前を間違えた応援ボードを掲げてたんです…でも、あのボードが一番好きです"],
  mali:["やった～。でもマリまだ満足してません！次の試合をください","脚が少し腫れちゃったけど、その価値はありました～。誰かマリにカノムクロック作ってください！","昨夜、チャットでお母さんが笑ってるのが見えたんですよ～","この試合の賞金の使い道、マリ決めてます～。半分は仕送り、もう半分は塩卵を買ってカノムクロックの実験です"],
  rin:["計算どおりの勝利です…でも点差がまだ小さすぎます。もっとよくしないと","モデルどおりの結果です。もっと精度を上げます","…うれしいです。表に出すのが苦手なだけです","試合結果をプレーウに送りました。踊る猫のスタンプが返ってきたので、今解釈しているところです"]};
const COACH_WIN=["勝っても調子に乗るなよ。明日もいつもどおり朝五時だ","よし。だが2ラウンド目にガードが下がったな。見てたぞ","チャイじいさんが見てる。こんな勝ち方なら、あの人も満足だろう","しっかり食べて、ちゃんと寝て、また練習に戻ってこい","勝てるなら負けることもある。今日の勝利が何のおかげか忘れるな"];
/* v1.91.166 (Man): a regional title — the whole village hears, the aunties bring breakfast; up to four cups per edition, so every line rotates */
const CUP_ME={kati:["ありがとうございます、おばさんたち…おじいちゃん、トロフィーを家に持って帰れましたよ","おばさん、もう食べきれません！…でも焼き鳥は断りませんよ"],
  mali:["おばさーん～、マリ全部のピントー（弁当箱）食べちゃいました！…お母さんの分も包んで持って帰っていいですか","またカノムクロック～。マリ、この村が一番大好きです！"],
  rin:["ありがとうございます…もち米三ケース分は計画に入っていませんでした","記録しておきます。トロフィーを取るたびに、ピントーが平均二段増えます"],
  fah:["おばさんたち！ファーがみんなとトロフィーの写真撮ってあげる！並んで、早く早く","ライブ配信しよ！おばさんたち手振って、視聴者がファーの本物のファンを見たいって！"],
  ploy:["…ありがとうございます。黄金虎にいたころは、こうやってピントーを持って会いに来てくれる人なんていなかった","おばさん、私にそんなによそわなくていいですよ…わかりました、あと一杯だけ"]};
const CUP_ARRIVE=["八時にもならないうちに、村のおばさんたちがピントーを持ってジムの門の前にずらりと並んだ",
  "今回はおばさんたちがいつもより早く来た。サイドカーつきのバイクで、カレーを鍋ごと持ってきた人もいる",
  "ジムの前には朝六時から折りたたみテーブルが置いてあった。誰が置いたのかは誰も知らない",
  "四つ目のトロフィー。村の放送塔のアナウンスが朝五時半から鳴り響き、おばさんたちは選手が起きるより早くやってきた"];
const CUP_TAEW=[n=>`${n}！おばさん一晩じゅうライブ見てて、たらいを叩きすぎて一つへこませちゃったよ！カニ抜きソムタム、焼き鳥、もち米、全部食べなさいね`,
  n=>`${n}！前はたらいがへこんだから、今回は鍋のふたを叩いたの…それもへこんだけどね`,
  n=>`おばさん新メニューの名前決めたよ。"タム・${n}"、唐辛子三本。うちのジムのトロフィーの数と同じなの`,
  n=>`${n}…おばさん、お寺の前で三十年ソムタム売ってるけど、このジムのニュースほど売れたニュースはないよ`];
const CUP_AUNT=[["ブンミーおばさん・朝市",r=>`チャンピオン${r}だってね！チャイじいさんが若いころは、おばさんテレビでしか見たことなかったのに、今日はうちの前にいるんだよ`],
  ["チャリアオおばあちゃん・カノムクロック屋",r=>`おばあちゃん、カノムクロックを二皿作ってきたよ。一皿はチャンピオンの${r}に、もう一皿はまだトロフィーを取ってない子に。力が出るようにね`],
  ["サモーンおばさん・果物売り",r=>`屋台で一番きれいなナムドクマイマンゴー、おばさんチャンピオンの${r}だけに取っておいたの。ほかの人は取っちゃだめよ`],
  ["チュックおばさん・昔ながらのコーヒー屋",r=>`このタイティーはお代いらないよ。チャンピオンの${r}は一年タダ…でも毎朝、試合の話をしに来てね`]];
const CUP_COACH=["地方王者でも、明日はいつもどおり朝五時だ…だが今朝は、まず食べろ","しっかり食べたら、おばさんたち一人残らずにお礼を言ってこい。うちのムエタイはこの辺の人たちのおかげで成り立ってるんだ",
  "チャイじいさんがワシに言ってた。おばさんたちがピントーを持ってジムの前に来た日、うちのジムは村のものになったんだって","四地方制覇だ…今朝はワシから教えることは何もない。食え"];
const CUP_END=["その朝、ジム全員で練習用リングの上でごはんを食べた。テーウおばさんは一日だけトロフィーを借りて、ソムタム屋の前に飾った",
  G=>`残ったごはんで、ジム全員があと二食分まかなえた。${hasPet(G,"dog")?petIntro(G,"dog"):"ジムの隣の犬"}は鶏の骨を大袋一つもらった`,
  "おばさんたちは昼前に帰っていった。テーブルいっぱいのピントーと、「洗って返してね」と書かれた小さな紙を残して",
  "四つのトロフィーがチャイじいさんの写真と同じ棚に並んだ。おばさんたちは帰る前に、おじいさんの写真に手を合わせた"];
function cupNewsSteps(G,L,me,m){const rn=(typeof RG!=="undefined"&&RG[L.cup]&&RG[L.cup].name)||L.cupName||"地方";
  const k=Math.max(0,Math.min(3,((G.region&&G.region.cups||[]).length||1)-1)),A=CUP_AUNT[k],own=CUP_ME[me.id];
  return [
  {n:"nar",t:`翌朝、${me.name}が優勝――${rn}。その知らせは、お寺の前のソムタム屋から朝市まで、村じゅうに広まった`},
  {n:"nar",t:CUP_ARRIVE[k]},
  {n:"npc",who:"テーウおばさん",t:CUP_TAEW[k](me.name)},
  {n:"npc",who:A[0],t:A[1](rn)},
  {n:me.id,f:"happy",l:"casual",t:own?pickR(own,G,"cup_"+me.id):"おばさんたち、みんなありがとうございます！"},
  ...(m?[{n:m.id,f:"happy",l:"casual",t:WIN_TEASE[m.id]?pickR(WIN_TEASE[m.id],G,"t_"+m.id)(me.name):`おめでとう、${me.name}!`}]:[]),
  ...(coachOn()?[{n:"coach",t:CUP_COACH[k]}]:[]),
  {n:"nar",t:typeof CUP_END[k]==="function"?CUP_END[k](G):CUP_END[k]}];}
function aftermathSteps(G,L){const me=G.F[L.a],op=G.F[L.b];const mates=roster(G).filter(f=>f.id!==me.id);const m=mates[0];if(L.cup)return cupNewsSteps(G,L,me,m);const steps=[];
  if(L.win==="A"){steps.push({n:"nar",t:`翌朝、${me.name}が${op.name}に勝ったという知らせが村じゅうに広まった`});
    if(m)steps.push({n:m.id,f:"happy",l:"train",t:WIN_TEASE[m.id]?pickR(WIN_TEASE[m.id],G,"t_"+m.id)(me.name):`おめでとう、${me.name}!`});
    if(op.id==="ploy")steps.push({n:me.id,f:"flustered",l:"train",t:"わたし…本当にプロイ先輩に勝てたの？毎日の朝五時は無駄じゃなかったんだ"});
    else steps.push({n:me.id,f:"happy",l:"train",t:WIN_SELF[me.id]?pickR(WIN_SELF[me.id],G,"s_"+me.id):"でもまだ足りません！"});
    if(coachOn())steps.push({n:"coach",t:pickR(COACH_WIN,G,"c")});}
  else{if(op.id==="ploy")steps.push({n:"nar",t:"その夜、プロイは一度も振り返らずにリングを降りていった",show:[{id:"ploy",back:true}]});
    steps.push({n:"nar",t:`負けたあと、${op.name} ${me.name}は朝じゅうずっと、練習室の隅で黙って座っていた`});
    steps.push({n:me.id,f:"sad",l:"train",t:op.id==="ploy"&&me.id==="kati"?"プロイ先輩はまだ遠すぎる…それとも、わたしには本当にたどり着けないの":LOSS_SELF[me.id]||"…ごめんね"});
    if(m)steps.push({n:m.id,f:"sad",l:"train",t:m.id==="rin"?`${me.name}、2ラウンド目はあなたがリードしてたよ。数字で裏づけがある。思ってるほど悪くない`:m.id==="mali"?`${me.name}～、マリがカノムクロック作っておいたよ。先に食べてから落ちこもう`:`${me.name}…明日の朝五時、一緒に練習するの待ってるね`});
    steps.push({choice:[{t:"この負けが、何を直すべきか教えてくれた。一緒に直そう",fx:G=>{add(G,me.id,"morale",6);add(G,me.id,"trust",3);},then:[{n:me.id,f:"happy",l:"train",t:{kati:"…はい！次は同じ負け方はしません",mali:"うん！次はマリの蹴り、全部届かせます！",rin:"弱点を直す予定表、今夜中に仕上げます"}[me.id]||"…はい！"}]},
      {t:"今日は休もう。何かおいしいものを食べに行こう",fx:G=>{add(G,me.id,"bond",4);add(G,me.id,"morale",3);me.fatigue=Math.max(0,me.fatigue-5);},then:[{n:me.id,f:"flustered",l:"casual",t:{kati:"…ありがとうございます。今日はそれだけで十分です",mali:"ムーカタでもいいですか～。マリ一瞬で元気になります",rin:"…おいしいものが役立つという統計的根拠はありません。でも行きます"}[me.id]||"…ありがと"}]}]});}
  return steps;}
// v1.16: year-end hooks — beating them is what makes Ploy and Fah look at Sirichai
/* ---------- v1.91.526 (Man, 23 Dec: "tighter is good, add but never cut") — year one pulled together: Boss Suea shows his face early,
   the torn page sets up the debt, he starts taking notes on us, and the year closes on both. Nothing old was removed. ---------- */
const y1Mine=(G,L)=>[...((L||{}).A||[]),...((L||{}).B||[])].some(id=>G.F[id]&&G.F[id].camp==="player");
const y1Qual=G=>(G.season||1)>1||y1Mine(G,G.qual);
const y1KatiIn=G=>{const F=((G.finalists||{}).A||[]).length?G.finalists.A:((G.semis||{}).A||[]);return F.includes("kati");};
EVENTS.push(
 {id:"tiger_street",pri:1,look:"casual",bg:"market_morning",when:G=>(G.season||1)===1&&G.week>=8&&G.week<=20&&inCamp(G,"kati"),steps:[
  {n:"nar",t:"市の立つ朝。カティとジムの氷を買いに寄ると、金色のセダンが店の前をふさぐように止まり、窓が半分だけ下りた"},
  {n:"npc",who:"タオケー・スア",t:"ほう、チャイさんのお孫さんですか。…あのジムはもう潰れたと思ってましたよ"},
  {n:"kati",f:"angry",l:"casual",t:"潰れてません！毎日開いてます！"},
  {n:"npc",who:"タオケー・スア",t:"熱心なのは結構。熱心な人は好きですよ。ですが、ジムは熱心さだけじゃ続かないんでね"},
  {n:"nar",t:"彼はカティのくたびれたバンテージを眺め、窓を閉めた。金色の車がゆっくりと走り去る"},
  {choice:[
   {t:"今の、誰？",fx:G=>{add(G,"kati","trust",2);},then:[{n:"kati",f:"sad",l:"casual",t:"タオケー・スア、黄金虎のオーナーです。わたしに移籍しろって言ってくる人。…うちのジムを、値下げ品みたいな目で見るんです"}]},
   {t:"戻って練習しよう",fx:G=>{add(G,"kati","morale",3);},then:[{n:"kati",f:"happy",l:"casual",t:"はい！今日は、あの人のジムまで聞こえるくらいサンドバッグを蹴ります！"}]}]}]},
 {id:"debt_page",pri:1,look:"casual",bg:"gymdusk",when:G=>(G.season||1)===1&&G.week>=13&&G.week<=26&&G.debt>0&&inCamp(G,"kati"),steps:[
  {n:"nar",t:"金曜の夕方。じいちゃんの古い帳簿を一ページずつ見ていく。バンコクで何年もやってきた仕事だ。どの行もぴたりと合う"},
  {n:"nar",t:"ただ、三年前のひと月だけは別だ。ページが丸ごと破り取られ、綴じ目に切れ端だけが残っている"},
  {n:"coach",t:"組合から金を借りた月だ。何度聞いても、『大事なものを直すのに使う』としか言わなかった"},
  {n:"nar",t:"リングのそばでバンテージをたたんでいたカティの手が止まった。それから、同じ一本をもう一度たたみ直した"},
  {choice:[
   {t:"カティ、じいちゃんが何を直したか知ってる？",fx:G=>{add(G,"kati","bond",2);},then:[{n:"kati",f:"flustered",l:"casual",t:"し、知りません！わたし、庭を掃いてきますね！"},{n:"nar",t:"庭は、ついさっき夕方に掃いたばかりだ"}]},
   {t:"帳簿を閉じて、たたむのを手伝う",fx:G=>{add(G,"kati","trust",2);},then:[{n:"kati",f:"sad",l:"casual",t:"…マネージャー。直したものって、すごく高くついても、それでも直してよかったって言えますか"},{n:"nar",t:"彼女は目を合わせずに聞いた。片方の手は、自分の膝の上にあった"}]}]}]},
 {id:"tiger_notice",pri:2,look:"casual",bg:"local",when:G=>(G.season||1)===1&&G.week>=21&&G.week<=26&&evSeen({id:"qual_result"}),steps:[
  {inject:G=>y1Qual(G)?[
    {n:"nar",t:"地区大会の結果掲示板。タオケー・スアが後ろで手を組み、シリチャイの名前を二度読み返している"},
    {n:"npc",who:"タオケー・スア",t:"年の初めに、あのジムは放っておけ、そのうち勝手に潰れると部下に言ったんですがね。…考え直さないといけないようだ"}]:[
    {n:"nar",t:"地区大会の結果掲示板。シリチャイの名前はない。それでもタオケー・スアは、そこで君を待っていた"},
    {n:"npc",who:"タオケー・スア",t:"予選落ちしても、明日もまた5時に起きて練習するんでしょうな。…負けてもやめないジムは、勝つジムより厄介だ"}]},
  {n:"nar",t:"彼は名刺を一枚取り出し、裏に君の選手の名前を一人ずつ書きつけて、胸ポケットにしまった"},
  {n:"coach",t:"ああいう男は、遊びで名前を書いたりせん。…しばらく、あの子たちをよく見てやれ"}]}
);
/* the year's books: the torn page goes back in */
function y1Close(G,key){if(key==="bankrupt")return [];const S=[{n:"nar",bg:"gymdusk",t:G.debt>0?`その夜、じいちゃんの古い帳簿に一年目の締めを書き込んだ。残りの借金は ${fmt(G.debt)}`:"その夜、じいちゃんの古い帳簿に一年目の締めを書き込んだ。借金の欄は、三年ぶりにゼロになった"}];
  if(evSeen({id:"debt_page"})&&evSeen({id:"debt_visit"})&&inCamp(G,"kati"))S.push(
    {n:"nar",t:"カティがしわくちゃに折りたたんだ紙を、破れ目にぴったり重ねて置いた。裏返してみると、見たことのないじいちゃんの字があった"},
    {n:"npc",who:"チャイじいちゃん",t:"『カティの膝。今まで払った中で一番高かった…一番、払ってよかった』"},
    {n:"kati",f:"flustered",l:"casual",t:"…もう、じいちゃんったら。どうして最初から言ってくれなかったの"});
  return S;}
function y1Tease(G,key){return key==="bankrupt"?[]:[{n:"nar",bg:"night",t:"郡の反対側、黄金虎ジムの事務所にはまだ明かりがついている。タオケー・スアが背筋を伸ばして電話をしている"},{n:"npc",who:"タオケー・スア",t:"…はい。あのジムはまだ潰れておりません。あと一年だけ、お時間をください"}];}
/* v1.91.569: before week 14 of the first year Mali is only met; she comes to the gate herself later (mali_come) */
const maliEarly=G=>(G.season||1)===1&&G.week<14;
function season2Hooks(G,key){if(key==="bankrupt")return [];const S=[];
  const beatPloy=G.champ.A==="kati"&&G.finalists.A.includes("ploy"),beatFah=G.champ.B==="mali"&&G.finalists.B.includes("fah");
  if(beatPloy||G.F.ploy.bond>=50){S.push({n:"nar",bg:"camp",t:"ファイナルから三日後、朝五時からジムの門の前に誰かが立っていた。みんなが知っている紫のムエタイパンツをはいて、今すぐにでも練習できそうな格好で",show:[{id:"ploy",back:true}]},
    ...(beatPloy?[{n:"ploy",f:"sad",l:"casual",t:"三年ぶりに負けた…不思議だな。あの夜、どの勝ちよりも胸が高鳴ってた"},
      {n:"ploy",f:"flustered",l:"casual",t:"契約はあと一年、私はまだ黄金の虎のキャプテン…でも朝五時は私の時間だ。このジム、一緒に走る人は受け入れてる？"}]:
     [{n:"ploy",f:"flustered",l:"casual",t:"黄金の虎との契約はあと一年…それまで、朝だけここで一緒に走ってもいい？"}]),
    {choice:[{t:"このジムの門は、もう君のために開いてる",fx:G=>{add(G,"ploy","bond",6);G.s2=Object.assign(G.s2||{},{ploy:"yes"});},then:[{n:"ploy",f:"happy",l:"casual",t:"…ありがと。じゃあ明日の朝五時、カティと走りに来る"}]},
     {t:"よく考えて。まだ向こうのキャプテンなんだから",fx:G=>{G.s2=Object.assign(G.s2||{},{ploy:"later"});},then:[{n:"ploy",f:"happy",l:"casual",t:"公平だね…また来るよ"}]}]});}
  if(beatFah||G.F.fah.bond>=50)S.push({n:"fah",f:beatFah?"angry":"happy",l:"casual",t:beatFah?"あのチャイヤーっ子、ファーの耳がキーンとなるほど蹴ってきたんだから！…来年はここで練習させて。じゃなきゃリベンジできない":"ねえ、来年ファー、あんたのジムに移ってもいい！？黄金虎はもう退屈なの"});
  if(!S.length&&inCamp(G,"kati")&&!inCamp(G,"ploy")&&G.F.ploy.met)S.push({n:"nar",bg:"river_dawn",t:"翌朝5時。カティはいつものように走りに出る。向こうから紫のジャージの人が走ってきて、今度は、通り過ぎなかった"},
    {n:"ploy",f:"flustered",l:"casual",t:"カティ…来年は、一緒に走ってもいい？"},{n:"kati",f:"happy",l:"casual",with:"ploy",t:"朝5時ちょうどですよ、プロイ先輩。遅刻は禁止です！"}); /* v1.91.526: nobody closes year one without a door to year two */
  else if(S.length)S.push({n:"nar",t:"来年、シリチャイジムには誰も思っている以上の選手がいるかもしれない…"});
  return S;}
// v1.16: Rin's own arc — the analyst who left Payak Thong and has to decide whether she is a fighter
EVENTS.push(
 {id:"rin_notebook",look:"casual",when:G=>G.week>=30&&G.F.rin.camp==="player"&&G.F.ploy.met,bg:"night",steps:[
  {n:"nar",t:"リンが分厚い黒い手帳をテーブルに置いた。最初のページには\"プロイ・2年・41試合\"と書いてある"},
  {n:"rin",f:"sad",l:"casual",t:"黄金虎にいたころ、プロイ先輩の試合は全部記録していました…先輩の対戦相手を分析しろと言われていたけど、こっそり先輩自身も分析していたんです"},
  {n:"rin",f:"happy",l:"casual",t:"プロイ先輩の唯一の弱点は終盤のラウンドです。本当に疲れたことがないから、疲れたときどうすればいいかわからないんです"},
  {choice:[{t:"この手帳をカティに見せる",fx:G=>{G.F.kati.ployNotes=true;add(G,"kati","morale",5);add(G,"rin","trust",3);},then:[{n:"kati",f:"surprised",l:"train",t:"リン先輩…これ、まさに宝の山です！プロイ先輩を5ラウンドまで引きずりこんでみせます！"},{n:"nar",t:"（プロイと当たったとき、カティの精度が上がる）"}]},
   {t:"しまっておいて。カティには自分の力で勝たせよう",fx:G=>{add(G,"rin","bond",5);add(G,"kati","trust",3);},then:[{n:"rin",f:"flustered",l:"casual",t:"…わかりました。データでは助けられないこともある。心が必要なんですね"}]}]}]},
 {id:"rin_fighter",look:"fight",when:G=>G.week>=36&&G.F.rin.camp==="player",bg:"gym",steps:[
  {n:"nar",t:"練習のあと、リンは自分のバンテージを巻いた手を長いこと見つめていた"},
  {n:"rin",f:"sad",l:"fight",t:"マネージャー…みんな私を\"メガネのアナリスト\"って呼びます。私は本当にボクサーなんでしょうか、それともただ数字が好きな人なんでしょうか"},
  {choice:[{t:"君は僕が見た中で、一番試合を読めるボクサーだよ",fx:G=>{add(G,"rin","morale",8);add(G,"rin","bond",4);},then:[{n:"rin",f:"flustered",l:"fight",t:"…その言葉、手帳の最初のページに書いておきます"}]},
   {t:"次の試合、一度メモを見ないで戦ってみたら",fx:G=>{const f=G.F.rin;f.a.comp=Math.min(stCap(f),f.a.comp+.5);f.a.iq=Math.min(stCap(f),f.a.iq+.3);add(G,"rin","trust",4);},then:[{n:"rin",f:"angry",l:"fight",t:"メモなし…怖いけど、やってみたいです。やります！"},{n:"nar",t:"（リンの平常心と試合を読む力が上がった）"}]}]}]});

// ---------- v1.21: opponent's parting words, shown in a bubble over her head after the bell ----------
const POST_BUBBLE={
 ploy:{win:["まだあなたの時じゃないよ、{foe}","私はあなたより練習してるわけじゃない。ただ生まれつき強いだけ","あなたが一年かけて練習したことを、私は初めて試したときにできた","そんな顔しないで。私たちの差は、努力で埋まるものじゃない","シリチャイジムが教えられるのはこの程度？もったいないね、{foe}","十年早い","あなたの名前なんて覚えなくていい。私に負けた人は多すぎるから","{me}マネージャーに伝えて。決勝で待ってるって。あのジムの子がそこまで来られたらね","もう疲れたの？私はまだ汗もかいてないよ"],lose:["…いいね。次はとことんやり返す","今日のことよく覚えておいて、{foe}。二度と起きないから","才能が努力に負けたって…私は信じない","…あなたの前じゃ泣かない。でも今夜は泣くかも","調子に乗らないで。私が負けたのは一回。あなたは私に何回負けた？"],winKati:["まだあなたの時じゃないよ、カティ…でも、もうすぐだね","倒れるたびに、あなたは起き上がるのが速くなる…いらいらするよ、カティ"],loseKati:["本当に強くなったね。おめでとう","カティ…今年の決勝、私は一発も手加減しない"]},
 fah:{win:["見た！？これがファー！名前よく覚えときな！","弱いね、練習し直してきな！"],lose:["ノーカン！ノーカン！今のはファーの足がすべったの！","…ちっ、強くなったじゃん。覚えときなよ、次は逃がさないから！"]}};
const POST_GENERIC={
 win:["廃ジムはやっぱり廃ジムね！","練習してきたの、これだけ？","ポイントありがとね～","誰に負けたか、クルー・デーンに伝えときな","いい試合だった。でも今日は私の日"],
 lose:["不公平！レフェリーの目は節穴なの！","昨日の夜、寝不足だったんだよね…","再戦！再戦させて！","いたた…脚が…また会おうね！","本当に強い、認める。一礼させて"],
 draw:["引き分け…これで終わりじゃないからね","次ははっきり決着をつける！"]};
const QBUB={gang:{win:["はっ！金貸しに利息の準備させときな！","ムエタイジムなんてこの程度！練習し直してこい！"],lose:["覚えとけ！ヘルメット団はこれで終わりじゃねえ！","いてて…ヘルメットがへこんだ、誰が弁償すんだよ！","ボスに伝えろ…このジムは本物だ！"],draw:["今日のところは勘弁してやる！"]},
 rooster:{win:["コケコッコー！！（ロープの上に立って三分間鳴き続ける）","（自分のポイントを数えるように、リングの床を三回つつく）"],lose:["…コッ（うなだれてリングを降りる）","クック…（羽が二本抜けたが、まだ胸を張っている）"],draw:["コッ？"]},
 bull:{win:["モォォォォ！！（リングを一周しながらしっぽを振る）","（角でコーナーポストを押して傾ける）"],lose:["モォ…（リングの真ん中に寝そべり、草をもらうまで動かない）","（牛舎へ帰っていく。カウベルはもう鳴らない）"],draw:["モォ？"]}};
// v1.35: a lot more (and sillier) parting words; {me} becomes the player's name
POST_GENERIC.win.push("{me}マネージャーに伝えといて。新しいグローブ買ったほうがいいよって","今日はカオマンガイ二皿食べてきたから、パワー全開！","負けても泣かないでね…はい、ティッシュ","お母さんがライブ見てる！お母さん！勝ったよ！",
 "シリチャイジム…いい名前だね。覚えておくよ","自撮りさせて。誰に勝ったかページに載せるから","次はまたおいで。でもちゃんと練習してからね","{me}さん！あのジムに飽きたら、うちのジムに来てもいいよ",
 "勝てたのは、今朝サーンプラプーム（祠）に二回お参りしたから","よし、ムーカタで祝勝会だ！…あんたは呼んでないけど");
POST_GENERIC.lose.push("負けたんじゃない、グローブがすべったの！","{me}マネージャーだよね…伝えといて、あんたのとこの子、パンチがめちゃくちゃ重いって","今の手加減してたんだからね…本当だよ…信じないの？",
 "お母さんがライブ見てる…お母さん、ちょっと配信切って","アイシング用の氷、少し借りていい？うちのジム持ってくるの忘れちゃって","もうお母さんとソムタム売りに帰る…冗談、また会おう！",
 "誰がリングにエアコンつけたの！寒くてパンチが出ない！","待って、もう5ラウンド？三つまでしか数えてなかった","何食べてきたの、レシピ教えて","い…いいね…サイレン鳴らさないで救急車呼んでくれる？");
POST_GENERIC.draw.push("引き分け…じゃあファイトマネー半分こする？冗談","負けた人も勝った人もいない。でも私のほうが疲れてる");
POST_BUBBLE.fah.win.push("はっ！地区の女王は誰？ファーでしょ！","{me}に言っといて、ファーがソーセージで祝勝会するけど、あいつの分はないって！","アイアンフィストが家で見てる！絶対誇りに思ってる！");
POST_BUBBLE.fah.lose.push("…ファー泣いてないから！目にほこりが入ったの！リングがほこりっぽいの！","再戦！明日！今すぐ！…ちょっと座って休ませて","{me}に伝えて、次はこんな強い子よこさないでって！");
QBUB.gang.win.push("ボス、絶対ボーナスくれるぞ、はは！","{me}に言っとけ、今月の利息はさらに十パーセント上がるってな！");
QBUB.gang.lose.push("お母さん！ヘルメットへこんだ！…いや、お母さんじゃない、ボス！","俺は野菜を買いに来ただけっす、取り立てじゃないっす、マジで","ジムの電話番号教えて…入門したい");
QBUB.rooster.win.push("（ミスコンの女王のようにリングを一周する）","コケッ！（アナウンサーのマイクに向かって鳴き、会場じゅうにハウリングが響く）");QBUB.rooster.lose.push("（リングの真ん中で死んだふりをするが、片目を開けてこっそり見ている）","（テントの屋根に飛び上がり、二度と降りてこない）");
QBUB.bull.win.push("（勝者の風格で反芻している）","モォ！（キャンバスの上に立って、リングの一角をへこませる）");QBUB.bull.lose.push("（レフェリーにお尻を向けて去っていく）","モォ…（飼い主のところへ行って、家に連れて帰ってとせがむ）");
// v1.38: teammates meeting in the Death Match say something friendly, not a taunt
const TEAM_BUB={kati:{win:["ふう…ジムの仲間と戦うのって、プロイ先輩と戦うよりどきどきします。ごはん食べに行こ","ごめんね！蹴り強すぎた？冷やしてあげる！"],lose:["すごい！うちのジムの仲間に負けたのが誇らしいよ","次は取り返すからね！…明日の練習でさっそく"]},
 mali:{win:["ふふ、マリの勝ち～。でも今夜のムーカタはマリのおごりです","ごめんね～、マリの脚が勝手に出ちゃった！"],lose:["すっごく強い、マリ本当に参りました～","うう…でも勝ったのがうちのジムの仲間でよかった！"]},
 rin:{win:["全力で戦ってくれてありがとう。この試合のデータはとても貴重です","被弾したポイントのまとめを送りますね。今夜中に"],lose:["…一か所計算を誤りました。あなたの成長はグラフより速かった","おめでとうございます。私に勝てるということは、うちのジムが本当に強いということです"]}};
/* v1.88: more parting words, funny and serious, plus lines that remember your history together (h2h before this fight) */
POST_GENERIC.win.push(...["出直しておいで。腕がまだ足りないよ","見込みはある。でも今日はあなたの日じゃない","1ラウンド目はよかったよ。でもムエタイは5ラウンドあるんだ","疲れるとガードが下がる。そこを直してから出直して","敬意を払うよ。根性ある戦いだった。でも経験の差はまだ大きい","落ちこまないで。私も昔こうやって負けたことがある","この気持ちを覚えておいて、練習にぶつけな","出直しておいで。それとお菓子のお土産もよろしくね","勝ったからフライドチキン一個追加だ、やった！","{me}に伝えて。次は本命を出してきなって","あなたもいい試合してたと思うよ。ただ私のほうが上だっただけ、ふふ","おばあちゃんが最前列に座ってたの。会場で一番大きく拍手してくれた","うちのジムのページ、フォローするの忘れないでね","今夜はメダルを枕元に置いて寝るんだ"]);POST_GENERIC.lose.push(...["認めるよ…あなたのほうが本当に強い","手加減しないでくれてありがとう。帰ってもっと厳しく練習する","今日はあなたの手が全然読めなかった。いい先生についてるね","あのパンチは覚えておく。来年また会おう","こんなに強い人に負けたなら、悔いはないよ","誰がリングにバナナの皮置いたの！","リングの床が柔らかいか確かめたかっただけ…柔らかかった","プロモーターに、モーラム歌手に転向するって伝えといて","大丈夫、ファイトマネーはもらえるし。タピオカミルクティー買って自分を慰めよう","家に帰ったら、なんで顔が腫れてるのって絶対お母さんに聞かれる","星まで見えたよ…きれいな星だった"]);
const POST_CTX={"loseAgain":["またなの！？あなたに負けるの、これで{n}回目なんだけど！","一年じゅう、私を負かすのはシリチャイジムだけ。ほかの誰にも負けないのに！","あなたの顔の悪夢を見るようになってきたよ","{n}回目…先生に、あなたを避けて階級を変えろって言われた","なんでプロモーターは毎回あなたと組ませるの！","{n}回目…あなたの名前をサンドバッグに貼ってやる","あなたに{n}回負けた。ムエタイを一から作り直さなきゃ"],"upset":["普段はあなたに勝ってるんだから！今日はただ…もういい","ずいぶん成長したね。前はこんなじゃなかったのに","私の時代は終わったの…？いや、今日だけだ"],"revenge":["この日を{n}試合も待ってた！ついに！","私があなたに勝てないなんて誰が言ったの！お母さん！やったよ！","恨みは晴れた…ムーカタで祝おう","この日一日のために練習してきたんだから"],"winAgain":["出直しておいで。これで{n}回目だよ","何回やっても結果は同じだよ","{me}に伝えて。たまには別の子をよこしてもいいよって","もう{n}回目。さすがに気が引けてきた","強くなったね。でもまだ私には追いつけない"]};
function postCtx(op,res){const h=typeof G!=="undefined"&&G&&G.h2h&&G.h2h[op.id];if(!h)return null;
  if(res==="lose"){if(h.w>=2&&h.w>=h.l)return [POST_CTX.loseAgain,h.w+1];if(h.l>=2&&h.l>h.w)return [POST_CTX.upset,h.l];}
  if(res==="win"){if(h.l>=1&&h.l>=h.w)return [POST_CTX.winAgain,h.l+1];if(h.w>=2&&h.w>=2*h.l)return [POST_CTX.revenge,h.w];}return null;}
/* v1.88: Vector camp looks down on the provincial camp — until the contract is torn up (y5_vector_resolve), then it turns into rivals' banter */
const VECTOR_BUB={"pailin":{"win":["いまだに目覚まし時計でタイムを計ってるジムが、心拍の一拍一拍まで測れる相手にどうやって勝つの","マンゴーの木の下で練習してなよ。このリングはプロのものだ","{me}に伝えて。田舎流の頑張りには天井があるって","かわいいよね。お守りとムエタイオイルに命を預けてる小さなジム","あなたのデータは、リングに上がる前から全部そろってた"],"lose":["…誤差だ。機材を全部点検させる","喜ぶのは早い。田舎ジムのまぐれは年に一回はある","数字は絶対に間違わない。まだ測ってない何かがあるはず…"]},"vector_A":{"win":["私も昔はあなたみたいな田舎ジムの子だった。先生の気分で練習して、運任せで負けてた","ウボンは私に忍耐を教えて、バンコクは勝ち方を教えてくれた。あなたはまだ最初の段階で止まってる","{me}に伝えて。手書きのノートはもうやめなって。今何年だと思ってるの"],"lose":["…田舎のジムがどうして勝てるの。システムに死角があるはず","私たちが同じだなんて思わないで。私はもうああいう場所から抜け出したの"]},"vector_B":{"win":["遅っ！もみ干し場で練習してきたの？","ソンテウみたいなパンチだね。全部の停留所で止まってる","エアコン付きの練習室ができたら、また挑戦しに来なよ、田舎の子"],"lose":["待って！機械は私が勝つって言ってたのに！","運がよかったね。このリング、あなたの家の田んぼの近くだもんね"]}},VECTOR_BUB_LATE={"pailin":{"win":["相変わらず田舎くさい…でも毎年、あなたに勝つのにどんどんデータが必要になってる"],"lose":["今年は認めてあげる。シリチャイはただの田舎ジムじゃない"]},"vector_A":{"win":["惜しかったね、田舎の子…ほめ言葉だよ"],"lose":["{me}の手書きノート、本当にまだ使えるんだね"]},"vector_B":{"win":["相変わらず遅い。でも怖い遅さになってきた"],"lose":["オーケー、もみ干し場からでもボクサーは育つ。参りました！"]}};
/* v1.88: `me` is our fighter — Ploy only names Kati when she actually fought Kati; {foe} becomes our fighter's name */
function postBubble(op,res,seed,me){const R=a=>a[Math.abs(seed)%a.length].replace(/\{me\}/g,typeof G!=="undefined"&&G?G.player.name:"").replace(/\{foe\}/g,me&&me.name?me.name:"");
  if(op.id==="ploy"&&op.camp!=="player"&&res!=="draw"&&me&&me.id==="kati"&&Math.abs(seed>>1)%3===0)return R(POST_BUBBLE.ploy[res+"Kati"]);
  if(op.camp==="player"&&TEAM_BUB[op.id]&&res!=="draw")return R(TEAM_BUB[op.id][res]);
  if(op.grp&&QBUB[op.grp])return R(QBUB[op.grp][res]||QBUB[op.grp].draw);
  if(VECTOR_BUB[op.id]&&res!=="draw"){const late=typeof G!=="undefined"&&G&&G.seen&&G.seen.y5_vector_resolve;return R((late?VECTOR_BUB_LATE:VECTOR_BUB)[op.id][res]);}
  if(POST_BUBBLE[op.id]&&res!=="draw")return R(POST_BUBBLE[op.id][res]);
  {const c=!op.canon&&postCtx(op,res);if(c&&Math.abs(seed>>2)%10<7)return R(c[0]).replace(/\{n\}/g,c[1]);}
  const P=typeof PERSONA!=="undefined"&&PERSONA[op.name];if(P&&res==="win"&&seed%3===0)return P.line;
  return R(POST_GENERIC[res]);}

// =====================================================================================
// v1.21 CONTENT PACK — decisions with real trade-offs, two-girls-one-evening choices,
// closeness milestones, heartfelt and sportsmanship moments, and a lot more silly neighbours
// =====================================================================================
const inCamp=(G,id)=>G.F[id]&&G.F[id].camp==="player";
const metR=(G,id)=>G.F[id]&&G.F[id].met;
const tire=(G,v)=>roster(G).forEach(f=>f.fatigue=Math.max(0,Math.min(100,f.fatigue+v)));
const cheer=(G,v)=>roster(G).forEach(f=>f.morale=Math.max(0,Math.min(100,f.morale+v)));

DILEMMAS.push(
 {id:"d_tourists",from:6,to:46,need:G=>true,bg:"gym",look:"train",steps:[
  {n:"nar",t:"白いワゴン車がジムの前に止まり、カメラと象柄のシャツの観光客が十二人降りてきた"},
  {n:"npc",who:"マーク（ツアーガイド）",t:"サワッディークラップ！うちのツアー、本物のムエタイを習いたいんです。一人五百バーツで、一日まるごとお願いできますか"},
  {n:"coach",t:"いい金になるな。だが十二人の外国人を一日教えたら、うちの子たちは練習の代わりにへとへとになるぞ"},
  {choice:[{t:"一日教える（+฿6,000・全員の疲労 +12）",fx:G=>{G.cash+=6000;tire(G,12);},then:[{n:"npc",who:"マーク（ツアーガイド）",img:"mark_guide_pain",t:"脚の感覚がもうありません…でもファイブスター！絶対レビュー書きます！"},{n:"nar",t:"その夜のうちに、旅行サイトに星五つのレビューが載った"}]},
   {t:"クルー・デーンが半日教え、選手は少し手伝う（+฿2,500・疲労 +4）",fx:G=>{G.cash+=2500;tire(G,4);},then:[{n:"coach",t:"まずワイクルーだ！ハイタッチじゃない！…まあ、ハイタッチもいいか"}]},
   {t:"選手にワイクルーの舞いだけ披露させる（+฿1,500・評判 +0.3）",fx:G=>{G.cash+=1500;G.rep+=.3;cheer(G,2);},then:[{n:"nar",t:"観光客は静かにワイクルーの舞いを最後まで見届け、一分近く拍手を続けた"}]},
   {t:"ごめんなさい、今は練習が大変な時期で（士気 +2）",fx:G=>cheer(G,2),then:[{n:"npc",who:"マーク（ツアーガイド）",t:"オーケーです！じゃあジムの看板の前で自撮りだけ～"}]}]}]},
 {id:"d_tiktok",from:10,to:46,need:G=>G.rep>=8&&inCamp(G,"mali")&&inCamp(G,"rin"),bg:"gym",look:"train",steps:[
  {n:"nar",t:"「ココナッツを一蹴りで割る」動画が全国で大流行していて、どの動画も再生数百万回だ"},
  ...[{n:"mali",f:"happy",t:"マリできます！チャイヤーでは子どものころからココナッツ蹴って遊んでたんです～。撮って、撮って！"}],
  {n:"rin",f:"pout",t:"熟したココナッツは人のひざくらい硬いんです。すねを痛める確率がとても高いです"},
  {choice:[{t:"マリに蹴らせる！（評判 +1.5・マリの疲労 +6）",fx:G=>{G.rep+=1.5;if(inCamp(G,"mali"))G.F.mali.fatigue=Math.min(100,G.F.mali.fatigue+6);add(G,"mali","bond",3);},then:[{n:"nar",t:"パカッ！ココナッツは真っ二つ、汁がカメラに飛び散り、再生数は一晩で二百万を突破した"},{n:"mali",f:"happy",t:"でもマリのすね…うう…氷もお願いします～"}]},
   {t:"先にリンに安全な蹴りのポイントを計算させる（評判 +0.8）",fx:G=>{G.rep+=.8;add(G,"rin","bond",3);},then:[{n:"rin",f:"happy",t:"殻の継ぎ目を45度の角度で…オーケー、安全です"},{n:"nar",t:"再生数はそこそこだったが、「これが理系のムエタイだ」とシェアされた"}]},
   {t:"流行には乗らない。ケガするから（信頼 +2）",fx:G=>roster(G).forEach(f=>add(G,f.id,"trust",2)),then:[{n:"mali",f:"pout",t:"うう…わかりました。じゃあマリはココナッツを飲みます"}]}]}]},
 {id:"d_drink",from:14,to:46,need:G=>G.rep>=12,bg:"gym",look:"train",steps:[
  {n:"npc",who:"ゴールデンブル・エナジードリンクの営業マン",t:"こんにちは！こちらのジムの選手にCMを撮っていただきたいんです。セリフは「ゴールデンブル、雄牛のパワー、子どものパワーじゃない！」"},
  {n:"kati",f:"surprised",t:"本当にそれを言わなきゃいけないんですか"},
  {choice:[{t:"契約を全部受ける（+฿8,000・カティが少し恥ずかしがる）",fx:G=>{G.cash+=8000;add(G,"kati","morale",-3);},then:[{n:"kati",f:"flustered",t:"ゴールデンブル…雄牛のパワー…子どものパワーじゃない…！（穴があったら入りたい）"}]},
   {t:"スローガンを変えるよう交渉する（+฿5,000・評判 +0.3）",fx:G=>{G.cash+=5000;G.rep+=.3;},then:[{n:"npc",who:"ゴールデンブル・エナジードリンクの営業マン",t:"「飲んで練習続行」でもいいですよ…市場受けしそうです"}]},
   {t:"断る。ジムのイメージのほうが大事だ",fx:G=>add(G,"kati","trust",3),then:[{n:"kati",f:"happy",t:"ふう…命を救ってくれてありがとうございます"}]}]}]},
 {id:"d_poach",from:18,to:44,need:G=>inCamp(G,"mali")&&inCamp(G,"rin"),bg:"night",look:"casual",steps:[
  {n:"nar",t:"バンコクの有名ジムのマネージャーから、マリとリンにメッセージが届いた。ファイトマネーを倍にするという"},
  {n:"coach",t:"話はワシの耳にも入った。子どもたちはまだ返事をしていない。わしらの言葉を待っとる"},
  {choice:[{t:"先に全員のファイトマネーを上げる（−฿5,000・信頼 +6）",fx:G=>{G.cash-=5000;roster(G).forEach(f=>add(G,f.id,"trust",6));},then:[{n:"rin",f:"flustered",t:"もともと行くつもりはありませんでしたよ…でも私たちを評価してくれてありがとうございます"}]},
   {t:"今夜、ジム全員で率直に話し合う",fx:G=>roster(G).forEach(f=>add(G,f.id,"bond",4)),then:[{n:"mali",f:"happy",t:"マリはどこにも行きませんよ～。ここにはカノムクロックとみんながいるから"},{n:"kati",f:"happy",t:"このジムは大きくないけど、家なんです"}]},
   {t:"それぞれに決めさせる。尊重する（士気 +3）",fx:G=>cheer(G,3),then:[{n:"rin",f:"happy",t:"…考えました。どのデータも、ここに残れと言っています"}]}]}]},
 {id:"d_rival_hurt",from:12,to:46,need:G=>Object.keys(G.h2h||{}).length>=2,bg:"night",look:"casual",steps:[
  {n:"nar",t:"夜九時、ジムの前にピックアップトラックが止まった。最近うちと戦ったライバルジムの女子選手が、足を引きずりながら降りてくる"},
  {n:"npc",who:"プレーワー・シットクルーノン",t:"お邪魔してすみません…走ってたら足首をひねっちゃって。ジムの車は故障してるし、病院は遠いし…"},
  {choice:[{t:"自分の車で病院へ送る（評判 +1・信頼 +3）",fx:G=>{G.rep+=1;roster(G).forEach(f=>add(G,f.id,"trust",3));},then:[{n:"npc",who:"プレーワー・シットクルーノン",t:"リングではライバルだけど、今夜は…本当にありがとうございます"},{n:"coach",t:"スポーツマンシップだ。チャイじいさんもそう教えていた"}]},
   {t:"先にジムのマッサージ師に足首を診てもらう（−฿500・評判 +0.5）",fx:G=>{G.cash-=500;G.rep+=.5;},then:[{n:"kati",f:"happy",t:"こうやって巻いておけば治りますよ。治ったら、また試合しましょう！"}]},
   {t:"救急車を呼んであげて、休みに戻る",fx:G=>{},then:[{n:"nar",t:"救急車は二十分で到着した。プレーワーは担架の上から手を振ってお礼を言った"}]}]}]},
 {id:"d_landlord",from:8,to:48,need:G=>G.cash<9000,bg:"gym",look:"casual",steps:[
  {n:"npc",who:"ムアイ姉さん・地主",t:"次の地代、一か月前払いでお願いね。姉さん日本ツアーに行くの"},
  {n:"coach",t:"（小声で）口座の残金、もうあまりないぞ"},
  {choice:[{t:"先に払う（−฿3,000）",fx:G=>{G.cash-=3000;},then:[{n:"npc",who:"ムアイ姉さん・地主",t:"いいわね！抹茶のキットカット買ってきてあげる"}]},
   {t:"クルー・デーンに交渉させる（クルー・デーンは若いころ姉さんを口説いていた）",fx:G=>{add(G,"kati","morale",3);},then:[{n:"coach",t:"ムアイ…覚えてるか、1987年のお寺の祭り"},{n:"npc",who:"ムアイ姉さん・地主",t:"…はいはい、前払いはいいわよ。子どもたちの前でその話はやめて！"},{n:"mali",f:"surprised",t:"クルー・デーン、過去があるんですか！？"}]},
   {t:"選手に市場の前でエキシビションをさせてお金を稼ぐ（+฿2,000・疲労 +10）",fx:G=>{G.cash+=2000;tire(G,10);},then:[{n:"nar",t:"市場じゅうに人だかりができ、売り子たちが鉢にお金を投げ入れてあふれるほどだった"}]}]}]},
 {id:"d_fanart",from:16,to:48,need:G=>G.rep>=25&&inCamp(G,"mali"),bg:"gym",look:"casual",steps:[
  {n:"nar",t:"ファンから小包がジムに届いた。中には、満面の笑みで拳を突き上げる等身大のカティの段ボールパネルが入っていた"},
  {n:"kati",f:"flustered",t:"こ…これわたしですか。なんでこんなに大笑いしてるの！"},
  {n:"mali",f:"happy",t:"そっくり～。カティ先輩がカオニャオマムアンを見たときの顔そのまま！"},
  {choice:[{t:"ジムの門の前に立てる（評判 +0.6）",fx:G=>{G.rep+=.6;},then:[{n:"nar",t:"通りがかりの人が毎日車を止めてパネルと写真を撮り、バイクタクシーのおじさんは祠だと思って毎朝手を合わせた"}]},
   {t:"カティにあげて取っておかせる",fx:G=>{add(G,"kati","bond",4);},then:[{n:"kati",f:"flustered",t:"タンスの裏にしまっておきます…誰にも見せちゃだめですよ！"}]},
   {t:"オークションにかけてジムの資金にする（+฿3,500）",fx:G=>{G.cash+=3500;add(G,"kati","morale",-2);},then:[{n:"kati",f:"pout",t:"わたしを売って三千五百バーツ…安すぎませんか！"}]}]}]},
 {id:"d_uncle",from:20,to:48,need:G=>G.rep>=20,bg:"gym",look:"casual",steps:[
  {n:"npc",who:"見知らぬ男",t:"カティ！おじさんの姪っ子！チャイじいさんの異母弟のおじさんだよ！仕事をなくしちゃってさ、五千ほど貸してくれないか…"},
  {n:"kati",f:"surprised",t:"おじいちゃんに弟はいませんよ。おじいちゃんは一人っ子です"},
  {n:"npc",who:"見知らぬ男",t:"…一人っ子…で、弟がいる…そうそう！"},
  {choice:[{t:"クルー・デーンを呼んで追い払う",fx:G=>{},then:[{n:"coach",t:"こいつ！先月はプロイのおじだと言って来やがった！"},{n:"nar",t:"男はサンダルを片方だけ履いて逃げていった"}]},
   {t:"お弁当を一つあげる（−฿60・評判 +0.2）",fx:G=>{G.cash-=60;G.rep+=.2;},then:[{n:"npc",who:"見知らぬ男",t:"…ガパオライス…ありがとな、嬢ちゃん。もうこのジムはだまさないよ"}]}]}]},
 {id:"d_noodle",from:6,to:48,need:G=>G.cash<6000&&inCamp(G,"mali")&&inCamp(G,"rin"),bg:"gym",look:"casual",steps:[
  {n:"nar",t:"月末、ジムの冷蔵庫にはインスタントラーメン十袋と卵二個しか残っていなかった"},
  {n:"rin",f:"pout",t:"一人あたりのタンパク質が、アスリートに必要な量より六十パーセント少ないです"},
  {n:"mali",f:"happy",t:"大丈夫～。マリ、チャイヤー流の酔っぱらい焼きラーメン作れます！"},
  {choice:[{t:"ジム全員でラーメンパーティー（士気 +4）",fx:G=>cheer(G,4),then:[{n:"kati",f:"happy",t:"お店よりおいしいです！マリ、お店開けますね"}]},
   {t:"お金を出して焼き鳥を買ってあげる（−฿600・疲労 −4）",fx:G=>{G.cash-=600;tire(G,-4);},then:[{n:"rin",f:"happy",t:"タンパク質が安全なレベルに戻りました。ありがとうございます"}]},
   {t:"テーウおばさんにソムタムのツケを頼みに行く",fx:G=>cheer(G,2),then:[{n:"npc",who:"テーウおばさん・ソムタム屋",t:"ツケでいいよ！でも試合に勝ったら、おばさんと写真撮りに来てね！"}]}]}]}
);

// ---------- two of them want the same evening (the one you don't pick drops a little) ----------
DILEMMAS.push(
 {id:"j_loykrathong",from:30,to:40,need:G=>inCamp(G,"kati")&&inCamp(G,"mali"),bg:"loy_night",look:"casual",steps:[
  {n:"nar",t:"ロイクラトンの夜。ピン川のほとりに明かりがきらめいている"},
  {n:"kati",f:"flustered",t:"マネージャー…今夜、一緒にクラトンを流しに行きませんか。バナナの葉のクラトン、作っておいたんです",with:"mali"},
  {n:"mali",f:"happy",t:"あれ！マリも誘おうと思ってたのに～。お魚も食べられるパンのクラトン作ったんですよ！"},
  {choice:[{t:"カティと行く",fx:G=>{add(G,"kati","bond",5);add(G,"mali","bond",-1);},then:[{n:"kati",f:"happy",t:"来年はチャンピオンになれますように…それから、また一緒に流しに来られますように"},{n:"mali",f:"pout",t:"（遠くからこっそり見ている）…はあ、お魚さん、代わりにマリのクラトン食べにおいで"}]},
   {t:"マリと行く",fx:G=>{add(G,"mali","bond",5);add(G,"kati","bond",-1);},then:[{n:"mali",f:"happy",t:"見て！お魚がマリのクラトンにいっぱい集まってる～。お願い事は…秘密！"},{n:"kati",f:"sad",t:"（一人で静かにクラトンを流す）…大丈夫"}]},
   {t:"三人で一緒に行く",fx:G=>{add(G,"kati","bond",2);add(G,"mali","bond",2);},then:[{n:"kati",f:"happy",t:"いいですよ！チームで行きましょう"},{n:"mali",f:"happy",t:"チーム・シリチャイ、一斉にクラトンを流すよ。いち、に、さん！"}]}]}]},
 {id:"j_ploy_coffee",from:18,to:44,need:G=>inCamp(G,"kati")&&metR(G,"ploy"),bg:"cafe",look:"casual",steps:[
  {n:"nar",t:"郡大会の記者会見のあと、プロイがカティの目の前であなたのところへやってきた"},
  {n:"ploy",f:"happy",t:"時間ある？廃ジムを立て直したマネージャーと、ムエタイの話がしたいの。お茶でもどう",with:"kati"},
  {n:"kati",f:"pout",t:"マネージャー、一緒に映像を見る約束してましたよね"},
  {choice:[{t:"プロイとお茶を飲みに行く",fx:G=>{add(G,"ploy","bond",5);add(G,"kati","bond",-1);},then:[{n:"ploy",f:"happy",t:"あなたのジムには、黄金虎にない何かがある…まだそれを何と呼べばいいのかわからないけど"},{n:"kati",f:"pout",t:"（一人で映像を見て、いつもより強く巻き戻しボタンを押す）"}]},
   {t:"断る。カティと約束がある",fx:G=>{add(G,"kati","bond",5);add(G,"ploy","bond",-1);},then:[{n:"kati",f:"happy",t:"（すごい速さで先を歩く）行きましょう！映像が待ってます！"},{n:"ploy",f:"sad",t:"…じゃあまた今度"}]},
   {t:"カティも誘って三人で行く",fx:G=>{add(G,"kati","bond",2);add(G,"ploy","bond",2);},then:[{n:"nar",t:"テーブルは丸五分間静まり返った。二人とも自分のお茶のグラスを見つめている"},{n:"ploy",f:"happy",t:"…ジャブがよくなったね、カティ"},{n:"kati",f:"flustered",t:"…先輩のバックエルボーも…怖くなりました"}]}]}]},
 {id:"j_rin_fah",from:22,to:46,need:G=>inCamp(G,"rin")&&metR(G,"fah"),bg:"fair",look:"casual",steps:[
  {n:"nar",t:"年に一度のお寺の祭り。風船の射的屋台"},
  {n:"fah",f:"angry",t:"あんた！ファーと射的で勝負して、負けたらファーにごはんおごりね！",with:"rin"},
  {n:"rin",f:"happy",t:"マネージャー、予定では向こうの屋台に古いビデオテープを買いに行くんです。残り時間は十二分です"},
  {choice:[{t:"ファーの挑戦を受ける",fx:G=>{add(G,"fah","bond",5);add(G,"rin","bond",-1);},then:[{n:"fah",f:"happy",t:"あはは、あんたの負け！ムーカタ！行こ行こ！"},{n:"rin",f:"pout",t:"（一人でテープを買いに行く）…私が着く一分前に店が閉まりました"}]},
   {t:"リンとテープを買いに行く",fx:G=>{add(G,"rin","bond",5);add(G,"fah","bond",-1);},then:[{n:"rin",f:"happy",t:"見つけました！1992年のチャイじいさんの試合…三年探していたんです"},{n:"fah",f:"angry",t:"ちっ！遊んでくれなくていいし！"}]},
   {t:"リンとファーに射的で勝負させる",fx:G=>{add(G,"rin","bond",2);add(G,"fah","bond",2);},then:[{n:"rin",f:"happy",t:"弾道を計算しました"},{n:"nar",t:"リンは十連続で風船を割り、ファーはあんぐりと口を開けた"},{n:"fah",f:"surprised",t:"ずるい！…ファーにも教えてよ"}]}]}]}
);

// ---------- closeness milestones as weekly events (not only on dates) — heartfelt beats ----------
const BOND_BEATS={
 kati:{20:[{n:"nar",t:"朝五時、予定より早くジムに着くと、カティが棚の上のチャイじいさんの写真を拭いていた"},{n:"kati",f:"happy",l:"train",t:"朝五時に起きるのにはもう慣れちゃいました。子どものころ、お母さんが朝早く仕事に出かけてたから、毎日一緒に起きてたんです…今もやめられなくて"},{n:"kati",f:"flustered",l:"train",t:"…でも最近は、一人で起きてるんじゃないんです。いいですね"}],
   55:[{n:"nar",t:"大雨で練習ができない。カティは軒下に座って、あなたのバンテージを巻いてくれている"},{n:"kati",f:"sad",l:"casual",t:"わたしが一人で練習してたころ、ジムはすごく静かだったんです。もう二度とここに笑い声が戻ることはないって思ってました"},{n:"kati",f:"happy",l:"casual",t:"ジムを静かなままにしないでくれて、ありがとうございます…わたしのことも"},
     {choice:[{t:"僕も君には静かでいてほしくないよ",fx:G=>add(G,"kati","bond",3),then:[{n:"kati",f:"flustered",l:"casual",t:"…じゃあ毎日もっとおしゃべりしますからね。文句禁止です！"}]},{t:"このジムに笑い声があるのは、君のおかげだよ",fx:G=>add(G,"kati","trust",4),then:[{n:"kati",f:"flustered",l:"casual",t:"…そんなこと言われたら泣いちゃいますよ"}]}]}]},
 mali:{20:[{n:"nar",t:"マリがチャイヤーのお母さんにビデオ通話をかけ、いきなりカメラをあなたに向けた"},{n:"mali",f:"happy",l:"casual",t:"お母さん～、この人が話してたマネージャー！マリにカノムクロック買ってくれた人！"},{n:"nar",t:"マリのお母さんは画面越しに手を合わせた。「娘をよろしくお願いします。この子は笑顔が上手だけど、寂しがり屋なんです」"},{n:"mali",f:"flustered",l:"casual",t:"お母さん！！それは言わなくていいの！"}],
   55:[{n:"nar",t:"真夜中、リングの脇でひざを抱えているマリを見つけた"},{n:"mali",f:"sad",l:"casual",t:"お父さんは、女の子がムエタイやっても将来はないって言ってました…それで、マリが勝つところを一度も見られないまま"},{n:"mali",f:"sad",l:"casual",t:"だからマリはずっと笑ってるんです。笑うのをやめたら、お父さんが正しかったことになっちゃう気がして"},
     {choice:[{t:"決勝の日、最前列に君のお父さんの席を一つ空けておくよ",fx:G=>{add(G,"mali","bond",3);add(G,"mali","morale",8);},then:[{n:"mali",f:"flustered",l:"casual",t:"…じゃあマリ、そこからお父さんに見えるように蹴ります。将来はここにあるんだって"}]},{t:"いつも笑ってなくていい。ここでは泣いていいんだよ",fx:G=>add(G,"mali","trust",5),then:[{n:"nar",t:"マリは初めて誰かの前で泣き、泣きながら笑った"},{n:"mali",f:"happy",l:"casual",t:"ちょっとだけ笑うのお休みしますね…明日にはまた笑いますから～"}]}]}]},
 rin:{20:[{n:"nar",t:"夜中の一時、リンがスプレッドシートを作っていた。ノートパソコンの画面が彼女の顔を青く照らしている"},{n:"rin",f:"happy",l:"casual",t:"心配いりません。私はいつも睡眠が少ないんです。データは誰も待ってくれませんから"},{n:"rin",f:"flustered",l:"casual",t:"…でも、そこで一緒に座っていてくれるならそれでもいいです。頼んではいません。いいと言っただけです"}],
   55:[{n:"nar",t:"リンが古いノートを差し出した。中には、八歳から子どもの字で書きためたムエタイの統計があった"},{n:"rin",f:"sad",l:"casual",t:"子どものころ、誰も私をチームに選んでくれませんでした。だから、どうしてそのチームが勝ったのかを座って記録していたんです"},{n:"rin",f:"flustered",l:"casual",t:"今はチームにいます…数字のためじゃなく、私自身を見て選んでくれたのは、あなたが初めてです"},
     {choice:[{t:"君の数字も、君の一部だよ",fx:G=>add(G,"rin","trust",5),then:[{n:"rin",f:"happy",l:"casual",t:"…その言葉、新しいノートの最初のページに書いておきます"}]},{t:"このチームから君が欠けることはないよ",fx:G=>add(G,"rin","bond",3),then:[{n:"rin",f:"flustered",l:"casual",t:"私が今泣く確率…非常に高いです。見ないでください"}]}]}]},
 ploy:{20:[{n:"nar",t:"黄金虎の練習場の脇で、プロイがあなたの顔を見ずに水のボトルを差し出した"},{n:"ploy",f:"happy",l:"casual",t:"みんなサインが欲しくて私のところに来る。あなたは私がどうやって練習してるのか知りたくて来た…変なの"}],
   55:[{n:"nar",t:"夜遅く、プロイは誰もいないスタジアムの観客席に一人で座っていた"},{n:"ploy",f:"sad",l:"casual",t:"十三歳のときから、みんな私を天才って呼んだ。どれだけ練習してるのか聞いてくれた人は一人もいなかった"},{n:"ploy",f:"sad",l:"casual",t:"負けたら才能が尽きたって言われる。勝ったら才能だからって言われる…私はただ努力する人でいられたことがない"},
     {choice:[{t:"僕にとって、君はずっと努力してきた人だよ",fx:G=>{add(G,"ploy","bond",3);add(G,"ploy","trust",4);},then:[{n:"ploy",f:"flustered",l:"casual",t:"…その言葉、十年待ってたんだよ"}]},{t:"カティも君をそう見てる。すごく尊敬してるんだ",fx:G=>add(G,"ploy","trust",5),then:[{n:"ploy",f:"happy",l:"casual",t:"カティが…じゃあ今年の決勝は、尊敬にふさわしい戦いをしなきゃね"}]}]}]},
 fah:{20:[{n:"nar",t:"ファーがソーセージの袋を持ってシリチャイジムの前に現れた"},{n:"fah",f:"flustered",l:"casual",t:"おばあちゃんに分けてこいって言われたの。あんたに会いに来たんじゃないからね！…一緒に食べる？"}],
   55:[{n:"nar",t:"ファーはあなたをバイクの後ろに乗せて、郊外のおばあちゃんの家へ連れていった。小さな木造の家の壁は、グローブをつけた子どものころのファーの写真でいっぱいだ"},{n:"fah",f:"sad",l:"casual",t:"おばあちゃんは一人でファーを育ててくれたの。ソーセージを売ってファーのムエタイ代を出してくれた…ファーは誰にでも強がるけど、おばあちゃんには一度も勝てたことがないんだ"},{n:"fah",f:"flustered",l:"casual",t:"ここはファーの秘密の場所。誰かに言ったら蹴るからね！…道、覚えときなよ"},
     {choice:[{t:"おばあちゃん、きっと君のことをすごく誇りに思ってるよ",fx:G=>add(G,"fah","trust",5),then:[{n:"fah",f:"flustered",l:"casual",t:"…おばあちゃんの前でそんなこと言わないでよ。おばあちゃん泣いちゃうし、ファーもつられて泣いちゃう"}]},{t:"おばあちゃんのソーセージを、ジムのみんなにお土産でもらえないかな",fx:G=>{add(G,"fah","bond",3);G.cash+=0;},then:[{n:"nar",t:"ファーのおばあちゃんは涙が出るほど笑って、ソーセージを大袋で三つ持たせてくれた"},{n:"fah",f:"happy",l:"casual",t:"おばあちゃん、あんたのこと気に入っちゃった。大変だよ、あはは"}]}]}]}};
for(const id of Object.keys(BOND_BEATS))for(const th of [20,55]){
  EVENTS.push({id:`bb_${id}_${th}`,look:"casual",bg:th===55?"night":id==="ploy"||id==="fah"?"camp":"gym",
    when:G=>G.F[id]&&G.F[id].met&&(G.F[id].bond||0)>=th&&(id==="ploy"||id==="fah"||G.F[id].camp==="player")&&!isAway(G,id)&&absWeek(G)-(G.lastBeat||0)>=2,
    steps:[{fx:G=>{G.lastBeat=absWeek(G);}},...BOND_BEATS[id][th]]});}

// ---------- v1.88: heart-level scenes (no gameplay effect — story only) ----------
const hAt=(G,id)=>G.F[id]?heartLv(G.F[id]).lv:0;
const HEART_SCENES={
 kati:{
 12:{bg:"camp",steps:[{n:"nar",t:"夜十時、カティの部屋の明かりがまだついている。一人で小さな声で話しているのが聞こえる"},{n:"kati",f:"flustered",l:"casual",t:"マネージャー！…聞こえちゃいました？わたし、おかしくなったわけじゃないですよ。グローブとしゃべってたんです"},{n:"nar",t:"彼女は色あせた赤い小さなグローブを見せてくれた。革はひび割れ、ひもは何度も替えてある"},{n:"kati",f:"happy",l:"casual",t:"十二歳のとき、おじいちゃんが買ってくれた最初のグローブです。おじいちゃん、店で三十分値切って、二十バーツまけてもらったんです"},{n:"kati",f:"sad",l:"casual",t:"毎晩この子にお話してるんです。何の練習をしたか、クルー・デーンに何で叱られたか…誰かが聞いてくれてるみたいで"},{n:"kati",f:"flustered",l:"casual",t:"最近は…話すことのほとんどがマネージャーのことなんです。この子、マネージャーの名前にもう飽きてるかも"},{choice:[{t:"じゃあグローブに伝えておいて。僕が君をしっかり守るって",fx:G=>add(G,"kati","bond",3),then:[{n:"kati",f:"flustered",l:"casual",t:"…自分で言ってください。ほら、渡しましたから"},{n:"nar",t:"あなたは古いグローブに話しかけた。カティは顔をそむけたが、耳が真っ赤なのがはっきり見えた"}]},{t:"今夜は何の話をするの？僕も聞いていい？",fx:G=>add(G,"kati","trust",3),then:[{n:"kati",f:"happy",l:"casual",t:"今日の話ですよ。マネージャーがみんなにココナッツジュースを買ってきてくれたのに、自分の分を買い忘れたって…グローブ、大笑いしてました"}]},{t:"このグローブから始まって、本当に立派に育ったね",fx:G=>add(G,"kati","bond",2),then:[{n:"kati",f:"sad",l:"casual",t:"…まだなりたい自分ほど強くはないです"},{n:"kati",f:"happy",l:"casual",t:"でもまだ練習してます。毎日。それに今は、一人で練習してるんじゃないんです"}]}]}]},
 15:{bg:"market",steps:[{n:"nar",t:"カティはあなたを朝市の裏、布屋の横の狭い路地へ連れていき、一本の電柱の前で立ち止まった"},{n:"kati",f:"happy",l:"casual",t:"ここなんです。八歳のとき、男の子三人とケンカしたのは。友達の靴を取られたんです"},{n:"kati",f:"pout",l:"casual",t:"わたし、勝ったんですよ！…でも二週間目の周りが青あざで、学校の先生に呼び出されました"},{n:"nar",t:"彼女は向かいの昔ながらのコーヒー屋を指さした"},{n:"kati",f:"happy",l:"casual",t:"おじいちゃん、あそこに座って見てたんです。終わったら歩いてきて、「いいパンチだ。でも使いどころを間違えるな」って言って、パートンコーを買ってくれました"},{n:"kati",f:"sad",l:"casual",t:"子どものころは「使いどころ」ってリングの上のことだと思ってました。全部勝てば、みんなが誇りに思ってくれるって"},{n:"kati",f:"flustered",l:"casual",t:"でも何度も負けて、それでもマネージャーもみんなもいてくれて…別の意味なのかもって思い始めたんです"},{n:"kati",f:"happy",l:"casual",t:"マネージャーはどう思いますか。わたしのパンチ、今は正しく使えてますか"},{choice:[{t:"使えてるよ。勝つときだけじゃなく、誰かを守るために使ってるとき",fx:G=>add(G,"kati","bond",3),then:[{n:"kati",f:"happy",l:"casual",t:"はい。おじいちゃんもきっとそう答えたと思います。それかもっと短く言って、パートンコーを買ってくれたかな"}]},{t:"答えはもう知ってるでしょ。自分で答えてごらん",fx:G=>add(G,"kati","trust",4),then:[{n:"kati",f:"flustered",l:"casual",t:"…知ってます。一度だけ、声に出して聞きたかったんです"},{n:"kati",f:"happy",l:"casual",t:"じゃあ自分で答えますね。使えてます。今のわたしは、自分に価値があると証明するためじゃなく、ジムのために戦ってるから"}]},{t:"まだだよ。君にはまだ学ぶことがたくさんある",fx:G=>add(G,"kati","bond",1),then:[{n:"kati",f:"pout",l:"casual",t:"意地悪！…でもそうですね。学び続けます。でも教えてくれるのはマネージャーですからね"}]}]},{n:"nar",t:"帰り道、カティはあの店に寄ってパートンコーを二袋買った。一袋はあなたに、もう一袋はジムのおじいちゃんの写真の前に"}]},
 20:{bg:"camp",steps:[{n:"nar",t:"休みの朝、カティは倉庫から古い木箱を運び出した。中には分厚い赤いハードカバーのノートが入っていた"},{n:"kati",f:"happy",l:"casual",t:"シリチャイジムの門下生名簿です。おじいちゃんが、四十年前にジムを開いてからここで練習した人全員の名前を書いてたんです"},{n:"nar",t:"最後のページには、おじいちゃんの走り書きで「カティ — 最後の門下生」とあり、ページの残りは空白のままだった"},{n:"kati",f:"sad",l:"casual",t:"おじいちゃんが「最後」って書いてたから、何年も開く勇気がなかったんです"},{inject:G=>[{n:"kati",f:"happy",l:"casual",t:roster(G).length>1?"でも今はもう最後じゃないんです。ジムのみんなの名前を続けて書き足しました":"ジムに来た新しい選手は、どんなに短い間でも、全員名前を書き足してあるんです"}]},{n:"kati",f:"flustered",l:"casual",t:"でも一人だけ、どの欄に書けばいいかわからない名前があって…門下生の欄でもないし、先生の欄ともちょっと違う"},{n:"kati",f:"happy",l:"casual",t:"だから新しい欄を作りました"},{n:"nar",t:"彼女がページをめくって見せた。赤ペンで大きく書かれた新しい見出しは「家族」。その下には、あなたの名前が一つだけ"},{choice:[{t:"君の名前も隣に書いていい？",fx:G=>add(G,"kati","bond",3),then:[{inject:G=>romOf(G,"kati")?[{n:"kati",f:"flustered",l:"casual",t:"…いいですよ。ちょっと詰めてくださいね、欄が小さいので"}]:[{n:"kati",f:"happy",l:"casual",t:"いいですよ！家族は最低二人いなきゃですもんね"}]}]},{t:"このジムは、もう僕の家でもあるよ",fx:G=>add(G,"kati","trust",4),then:[{n:"kati",f:"happy",l:"casual",t:"はい…帰りを待ってくれる人がいる家。お父さんとお母さんがいなくなってから、こんな気持ちになれるなんて思ってませんでした"}]},{t:"おじいちゃん、このページすごく見たかっただろうね",fx:G=>add(G,"kati","bond",2),then:[{n:"kati",f:"sad",l:"casual",t:"…一晩、おじいちゃんの写真の前に置いておきますね。先におじいちゃんに読んでもらいます"}]}]},{inject:G=>romOf(G,"kati")?[{n:"kati",f:"flustered",l:"casual",t:"そのうち…この欄の見出し、変えなきゃいけないかもしれませんね。今答えなくていいですよ！"}]:[{n:"kati",f:"happy",l:"casual",t:"約束ですよ。ジムがいつどうなっても、このページの名前は消さないって"}]}]},
 25:{bg:"camp",steps:[{n:"nar",t:"土曜の朝、シリチャイジムの練習室には女の子が七人。グローブは手の倍くらい大きい"},{n:"kati",f:"happy",l:"casual",t:"こんにちは！先生のカティです。「シリチャイ・ジュニア」へようこそ！"},{n:"nar",t:"一人の子が柱の陰に隠れて、グローブをつけようとせず、ずっと床を見ている。カティはその子の前にしゃがみこんだ"},{n:"kati",f:"happy",l:"casual",t:"怖い？大丈夫だよ。先生も毎試合怖いの。でもそれでもリングに上がるんだ"},{n:"kati",f:"sad",l:"casual",t:"先生があなたくらいの年のとき、友達をいじめる男の子とケンカしたの。そしたらあるおじいさんが言ってくれたんだ。「いいパンチだ。でも使いどころを間違えるな」って"},{n:"kati",f:"happy",l:"casual",t:"今日は先生が、その使いどころがどこなのか教えてあげるね"},{n:"nar",t:"その子はおそるおそる手を差し出し、カティにグローブをつけてもらった。クラスが終わると、カティの腰に駆け寄ってぎゅっと抱きついた"},{n:"kati",f:"flustered",l:"casual",t:"…マネージャー、見ました？あの言葉、ちゃんと受け継げました"},{choice:[{t:"おじいさん、きっと最高の笑顔だよ",fx:G=>add(G,"kati","bond",3),then:[{n:"kati",f:"happy",l:"casual",t:"それに、七人全員にパートンコーを買ってあげたと思います"}]},{t:"君は本当にいい先生だね",fx:G=>add(G,"kati","trust",4),then:[{n:"kati",f:"flustered",l:"casual",t:"カティ先生…まだ照れくさいです。でも慣れてみせます"}]}]}]},
 30:{bg:"camp",steps:[{n:"nar",t:"シリチャイジムの年に一度のワイクルーの日。今年は練習場いっぱいに選手がいて、リングの隅からピーチャワーの音が聞こえてくる"},{n:"nar",t:"カティは最後にワイクルーをした。おじいちゃんの写真の前で三度ひれ伏し、それからあなたのほうを向いて、もう一度ひれ伏した"},{n:"kati",f:"happy",l:"casual",t:"今年は二人の先生に礼をしました。一人目の先生は、わたしにムエタイを教えてくれました"},{n:"kati",f:"flustered",l:"casual",t:"二人目の先生は、負けても帰る家があること、勝たなくてもわたしには価値があることを教えてくれました"},{n:"kati",f:"happy",l:"casual",t:"おじいちゃんの最後の門下生は、もう最後じゃありません。それに、もう一人じゃないんです"},{choice:[{t:"君のことを何より誇りに思うよ",fx:G=>add(G,"kati","bond",3),then:[{inject:G=>romOf(G,"kati")?[{n:"nar",t:"カティは自分で編んだ赤と白の髪ひもをほどき、心をこめてあなたの手首に結んだ"},{n:"kati",f:"flustered",l:"casual",t:"昔の人はこれをプークコーミー（手首の糸結び）って呼んだんです…何も言わなくていいですけど、ほどくのは禁止ですよ"}]:[{n:"kati",f:"happy",l:"casual",t:"わたしの二人目の先生は、毎年わたしのワイクルーを見に来てくれなきゃだめですよ。約束！"}]}]},{t:"おじいさんが君を僕のところへよこしたのかな、それとも僕を君のところへ？",fx:G=>add(G,"kati","trust",4),then:[{n:"kati",f:"happy",l:"casual",t:"両方です。おじいちゃんは一番頭がいいんですから"}]}]},{n:"kati",f:"happy",l:"casual",t:"行きましょう！みんなデーンおばさんのカオソーイを待ってます。今日はわたしのおごり、ジム全員分です！"}]}},
 mali:{
 12:{bg:"camp",steps:[{n:"nar",t:"休日の午後、マリは寮の前であぐらをかいていた。ひざの上はプルメリアの花でいっぱい。編んではほどき、ほどいては編んでいる"},{n:"mali",f:"flustered",l:"casual",t:"あっ！マネージャー来るの早すぎです！これまだできてないのに…また崩れちゃった、これで四つ目"},{n:"mali",f:"happy",l:"casual",t:"お母さんが教えてくれたんです。大切な人のために編む花輪には、傷んだ花を一輪も入れちゃいけないって。だからマリ、選ぶのにちょっと時間がかかっちゃって"},{n:"mali",f:"sad",l:"casual",t:"子どものころ、マリは朝四時から市場の前でお母さんと花輪を編んでたんです。売れ残ったらお坊さんに供えて、一つも捨てませんでした"},{n:"mali",f:"happy",l:"casual",t:"できた！ちょっと頭を下げてください…マネージャー背が高すぎて、マリ届きません"},{choice:[{t:"頭を下げてかけてもらう",fx:G=>add(G,"mali","bond",3),then:[{n:"nar",t:"マリは花輪をかけてくれて、必要以上に長いこと真ん中の花の向きを整えていた"},{n:"mali",f:"flustered",l:"casual",t:"…いい香りですか。マリ、心をいっぱいこめて編んだんですよ"}]},{t:"かけやすいように座る",fx:G=>add(G,"mali","trust",3),then:[{n:"mali",f:"happy",l:"casual",t:"マネージャー、一番わかってくれてますね！ほかの人はいじわるして背伸びして逃げるんですよ"}]},{t:"僕にも一つ君のために編ませて",fx:G=>add(G,"mali","bond",2),then:[{n:"nar",t:"あなたの花輪は左に傾いていて、傷んだ花が二輪あった"},{n:"mali",f:"happy",l:"casual",t:"一番きれいです！…傷んだ花は気にしません。編んだ人の心が傷んでなければそれでいいんです"}]}]}]},
 15:{bg:"night",steps:[{n:"nar",t:"夜遅く、ジムの裏からマリの電話の声が聞こえてくる。いつもどおり明るい声だ"},{n:"mali",f:"happy",l:"casual",t:"大丈夫だよ、お母さん。弟の学費はマリがなんとかするから。次の試合はファイトマネーがいいの…うん、おやすみなさい"},{n:"nar",t:"電話を切ると、マリはひざを抱えてじっと床を見つめた。笑顔はすっかり消えていた"},{n:"mali",f:"flustered",l:"casual",t:"…マネージャー、全部聞こえちゃいました？マリは大丈夫ですよ、本当に"},{n:"mali",f:"sad",l:"casual",t:"ただ…月によってはちょっと多すぎるんです。学費、おばあちゃんの病院代、家の雨漏り。マリのところで終わらせたいんです。誰にも一緒に疲れてほしくないから"},{choice:[{t:"ここでは笑わなくていい。全部話して",fx:G=>add(G,"mali","trust",4),then:[{n:"nar",t:"マリは一つずつ、ゆっくり、夜中の一時近くまで全部話した。あなたはただ座って聞いていた"},{n:"mali",f:"happy",l:"casual",t:"すごく軽くなりました。肩からサンドバッグを下ろしたみたい"}]},{t:"君は一人じゃない。何かあったら言って",fx:G=>add(G,"mali","bond",3),then:[{n:"mali",f:"flustered",l:"casual",t:"…約束します。重すぎたら言います。もう一人でこっそり背負いません"}]},{t:"お母さん、きっと君のことを誇りに思ってるよ",fx:G=>add(G,"mali","bond",2),then:[{n:"mali",f:"sad",l:"casual",t:"お母さん、毎回そう言ってくれます。でもマリは、誇りに思ってもらうより、心配しなくていいようにしてあげたいんです"}]}]},{n:"mali",f:"happy",l:"casual",t:"明日もマリはいつもどおり笑いますね。でも今度は本当の笑顔で"}]},
 20:{bg:"camp",steps:[{n:"nar",t:"マリがスマホを見せてくれた。お母さんが送ってくれた動画で、家の前の海に朝の小さな波が打ち寄せている"},{n:"mali",f:"happy",l:"casual",t:"これがマリの家の海です。子どものころから毎朝この浜辺を走って、波を蹴って遊んでたら脚が強くなったんです"},{n:"mali",f:"sad",l:"casual",t:"ここに来たばかりのころは、毎晩この動画を見てました。恋しくて眠れなくて"},{n:"mali",f:"flustered",l:"casual",t:"でも今月、一度も開いてなかったことに気づいたんです…ここはもう寂しくないから"},{n:"mali",f:"happy",l:"casual",t:"来年のソンクラーン、マリと一緒に家に帰りましょうね。毎日話してる人に、お母さんを会わせたいんです"},{choice:[{t:"行くよ。君をこんなに蹴りが強くした海を見てみたい",fx:G=>add(G,"mali","bond",3),then:[{inject:G=>romOf(G,"mali")?[{n:"mali",f:"flustered",l:"casual",t:"…お母さん、絶対マリとどういう関係なのって聞きますよ。マネージャーが自分で答えてくださいね！"}]:[{n:"mali",f:"happy",l:"casual",t:"やった！朝の浜辺を一緒に走りましょう。負けたほうがカノムチンおごり！"}]}]},{t:"ここはもう君の家でもあるよ",fx:G=>add(G,"mali","trust",4),then:[{n:"mali",f:"happy",l:"casual",t:"はい…マリには家が二つあるんです。一つは海があって、もう一つはみんながいる"}]}]},{inject:G=>romOf(G,"mali")?[{n:"mali",f:"flustered",l:"casual",t:"よろしくお願いしますね、ダーリン～…マリ、三日間鏡の前で呼ぶ練習したんですよ"}]:[{n:"mali",f:"happy",l:"casual",t:"いつだって、マネージャーが疲れたらマリのところに来てくださいね。お菓子と笑顔はいつでもありますから"}]}]},
 25:{bg:"camp",steps:[{n:"nar",t:"学校の休み、マリの真ん中の妹が体より大きいかばんを持ってジムに着いた。髪はお姉さんそっくりのツインのお団子だ"},{n:"mali",f:"happy",l:"casual",t:"マリの妹です！今日はマリが教えます、誰も取らないでくださいね！"},{n:"nar",t:"マリは午前中ずっと妹に蹴りを教えた。誰も見たことがないほど辛抱強く、妹が蹴りを外すたびに笑ってもう一回やらせた"},{n:"mali",f:"sad",l:"casual",t:"…マリが子どものころは、こんなふうに蹴りを教えてくれる人はいなかったんです。お寺の祭りのムエタイをこっそり見て、バナナの木を蹴ってたんです"},{n:"mali",f:"happy",l:"casual",t:"今日のマリは、子どものころのマリが欲しかった人になれました"},{choice:[{t:"こんなお姉さんがいて、妹さんは幸せだね",fx:G=>add(G,"mali","bond",3),then:[{n:"mali",f:"flustered",l:"casual",t:"…二人とも幸せなんです。妹のおかげで、マリはもっと強くなりたくなります"}]},{t:"未来のマリ先生が見えるよ",fx:G=>add(G,"mali","trust",4),then:[{n:"mali",f:"happy",l:"casual",t:"マリ先生～。引退したら、お母さんの家の隣に、海辺の小さなジムを開くんです。マネージャーも手伝いに来てくださいね"}]}]}]},
 30:{bg:"sea",steps:[{n:"nar",t:"ソンクラーン。マリのお母さんの海辺の二階建ての木造の家が完成した。スケッチブックでしか見たことのなかった家の前に、あなたは立っている"},{n:"nar",t:"マリのお母さんは海を向いたベランダで花輪を編んでいる。弟妹三人が駆け出してきて、一斉にあなたに水をかけた"},{n:"mali",f:"happy",l:"casual",t:"マリの家へようこそ！マリが蹴ってきた一発一発でできた家です"},{n:"nar",t:"マリのお母さんが下りてきて、プルメリアの花輪をあなたにかけ、しきたりどおりあなたの手にそっと水をかけてくれた"},{n:"mali",f:"flustered",l:"casual",t:"お母さんが「娘の面倒を見てくれてありがとう」って…マリ、お互いに支え合ってるんだよってお母さんに言いました"},{choice:[{t:"この家の一員にしてくれてありがとう",fx:G=>add(G,"mali","bond",3),then:[{inject:G=>romOf(G,"mali")?[{n:"mali",f:"flustered",l:"casual",t:"…マリの隣の部屋、マネージャーのために取ってあります。それとも…いつか同じ部屋に移りたくなったら、お母さんがいいって"}]:[{n:"mali",f:"happy",l:"casual",t:"マリがどこにいても、この家にはいつでもマネージャーの部屋がありますよ"}]}]},{t:"君の次の夢は何？",fx:G=>add(G,"mali","trust",4),then:[{n:"mali",f:"happy",l:"casual",t:"この家の隣の小さなムエタイジムです。村の小さな子たちが、バナナの木じゃないものを蹴れるように"}]}]},{n:"mali",f:"happy",l:"casual",t:"行きましょう！ゲーンタイプラーの大鍋が待ってます。今夜はみんなでベランダに座って、海を見ながら食べましょう"}]}},
 rin:{
 12:{bg:"cafe",steps:[{n:"nar",t:"夜中の一時、リンの部屋の明かりがまだついている。少し開いたドアから、三台の画面で動画を編集している姿が見えた"},{n:"rin",f:"flustered",l:"casual",t:"マネージャー…残業してるわけじゃありません。これは「構造化された余暇活動」です"},{n:"rin",f:"happy",l:"casual",t:"私の試合分析チャンネルです。登録者313人。この動画は三週間かけて作っています"},{n:"nar",t:"画面には長い表が映っている。列の見出しには「マネージャーの決断・今シーズン」"},{n:"rin",f:"flustered",l:"casual",t:"…これはチャンネルには上げません。あなたがどう考えているのか理解したいだけです。あなたの決断は、どの公式にも当てはまらないので"},{choice:[{t:"それで、わかった？",fx:G=>add(G,"rin","trust",3),then:[{n:"rin",f:"happy",l:"casual",t:"まだです。でも、あなたはいつも統計にとっていいことより、人にとっていいことを先に選ぶとわかりました…このファイルで一番好きなデータだと思います"}]},{t:"もう寝なさい。表は待ってくれる",fx:G=>add(G,"rin","bond",3),then:[{n:"rin",f:"flustered",l:"casual",t:"…データは待てる。この言葉、手帳の最初のページに書いておきます"},{n:"nar",t:"リンは保存ボタンを押して画面を閉じた。何か月ぶりかで、夜中の二時前に眠った"}]},{t:"チャンネルに上げた動画、見せてもらっていい？",fx:G=>add(G,"rin","bond",2),then:[{n:"nar",t:"リンが動画を再生した。動画の中の彼女の声は、普段の倍くらい早口で熱がこもっていた"},{n:"rin",f:"flustered",l:"casual",t:"…見ているあいだ、私の顔を見ないでください。お願いです"}]}]}]},
 15:{bg:"night",steps:[{n:"nar",t:"リンがUSBメモリを差し出した。手が氷のように冷たい"},{n:"rin",f:"sad",l:"casual",t:"私の初試合です。十九歳のとき。両親が最前列にいて、私は2ラウンドでKOされました"},{n:"rin",f:"sad",l:"casual",t:"一度も最後まで見たことがありません。7分12秒になると、毎回止めてしまうんです"},{n:"rin",f:"flustered",l:"casual",t:"今日は最後まで見たいんです。でも一人では見たくなくて…"},{choice:[{t:"一緒に見よう。止めたくなったらいつでも言って",fx:G=>add(G,"rin","trust",4),then:[{n:"nar",t:"7分12秒が過ぎた。一発があごにまともに入り、画面の中のリンが倒れる。あなたの隣のリンは目を閉じなかった"},{n:"rin",f:"sad",l:"casual",t:"…見てください。パンチをもらう半秒前に、私は客席を見ていました。対戦相手じゃなく、母を失望させることが怖かったんです"},{n:"rin",f:"happy",l:"casual",t:"あの日の作戦は間違っていませんでした。私が本当の意味でリングにいなかっただけ…五年間、二度と起きないよう計算しようとしてきました。でも答えは公式の中にはなかったんです"}]},{t:"今日見なくてもいいんだよ",fx:G=>add(G,"rin","bond",2),then:[{n:"rin",f:"sad",l:"casual",t:"…見なきゃいけないんです。あなたが隣にいてくれる日じゃなかったら、一生勇気が出なかったと思います"},{n:"nar",t:"リンは再生ボタンを押し、動画が終わるまであなたの袖をつかんでいた"}]}]},{n:"rin",f:"flustered",l:"casual",t:"ありがとうございます。このファイルは消します。怖いからじゃなく、もう必要ないからです"}]},
 20:{bg:"cafe",steps:[{n:"nar",t:"リンは静かなカフェで話がしたいと言った。ノートパソコンを開き、改まった様子で画面をあなたに向ける"},{n:"rin",f:"happy",l:"casual",t:"これはシリチャイジムの成功モデルです。変数は214個。ジムに来た初日から作ってきました"},{n:"nar",t:"どの欄にも数値が入っている。最後の欄を除いて。その欄には「マネージャー」、値：#計算不能"},{n:"rin",f:"flustered",l:"casual",t:"以前の私なら、こんな欄を見たら眠れなかったでしょう。何としても直さなきゃって"},{n:"rin",f:"happy",l:"casual",t:"でもこの欄は、わざとそのままにしてあるんです。計算できないものもある。そして私は、計算したくもないんです"},{choice:[{t:"隣の欄に君の名前を入れてもいい？",fx:G=>add(G,"rin","bond",3),then:[{inject:G=>romOf(G,"rin")?[{n:"rin",f:"flustered",l:"casual",t:"…この二つの欄を数式でつなげます。片方が変われば、もう片方も変わる。ずっと"}]:[{n:"rin",f:"happy",l:"casual",t:"いいですよ。両方に同じ値を入れます。#計算不能"}]}]},{t:"君も計算できない人だよ",fx:G=>add(G,"rin","trust",4),then:[{n:"rin",f:"flustered",l:"casual",t:"…そんなこと言われたのは初めてです。みんな、私は世界一予測しやすい人だって言うのに"}]}]},{inject:G=>romOf(G,"rin")?[{n:"rin",f:"happy",l:"casual",t:"ファイル名を変えました。「成功モデル」から「私たち」に"}]:[{n:"rin",f:"happy",l:"casual",t:"この欄は消しません。何回ファイルを更新しても"}]}]},
 25:{bg:"hall",steps:[{n:"nar",t:"大学の講堂。三百人の聴衆。リンは48枚のスライドとともに壇上に立ち、リモコンを持つ手が少し震えている"},{n:"rin",f:"flustered",l:"casual",t:"…こんにちは。今日は…その…お話しするのは…"},{n:"nar",t:"リンは最前列の真ん中を見た。あなたが親指を立てる。彼女は深く息を吸った"},{n:"rin",f:"happy",l:"casual",t:"今日は、測れるムエタイと、測れないムエタイについてお話しします"},{n:"nar",t:"リンは四十分間、一度もつかえずに話した。最後のスライドは、古いジムの前で肩を組む五人の女子選手の写真だった"},{n:"rin",f:"happy",l:"casual",t:"私が見つけた最も重要な変数は、データがまだ信じていないときに、自分を信じてくれる人がいることです。ありがとうございました"},{n:"nar",t:"会場全体が立ち上がって拍手した。最前列の真ん中が、誰より先に拍手していた"},{choice:[{t:"やり遂げたね。大きな舞台で",fx:G=>add(G,"rin","bond",3),then:[{n:"rin",f:"flustered",l:"casual",t:"…ずっと怖かった大きな舞台。今日は全然怖くありませんでした。どこを見ればいいかわかっていたから"}]},{t:"最後のスライドって、うちのジムだよね",fx:G=>add(G,"rin","trust",4),then:[{n:"rin",f:"happy",l:"casual",t:"はい。私が持っている、最高のデータです"}]}]}]},
 30:{bg:"local",steps:[{n:"nar",t:"リンの人生最大の試合。会場は満員で、両親が最前列に座っている。KOされたあの日以来、初めてのことだ"},{n:"nar",t:"リングに上がる前、リンはいつもどおりメガネをあなたに預けた。でも今回は、作戦を復唱しなかった"},{n:"rin",f:"happy",l:"casual",t:"今日は作戦なしです。体が覚えているもの全部で戦います。そして客席じゃなく、このコーナーを見ます"},{n:"nar",t:"5ラウンド目、リンは誰もかわせないと思ったパンチをかわし、練習したこともないタイミングでカウンターを返した。会場全体が立ち上がった"},{n:"nar",t:"終了のゴング。リンは採点板を見ずにコーナーへ駆け寄り、それから最前列を見た。お母さんが泣いていた。今度は涙の中で笑っていた"},{n:"rin",f:"flustered",l:"casual",t:"…勝ったのか負けたのか、わかりません。採点も見ていません"},{choice:[{t:"メガネをかけて、ご両親のところへ行こう",fx:G=>add(G,"rin","bond",3),then:[{inject:G=>romOf(G,"rin")?[{n:"rin",f:"flustered",l:"casual",t:"…一緒に来てください。あなたを「私が計算できない人」と紹介します。母はもう意味をわかっています"}]:[{n:"rin",f:"happy",l:"casual",t:"…一緒に来てください。私をもう一度リングに立たせてくれた人を、母に知ってほしいんです"}]}]},{t:"採点板が何と言おうと、君の勝ちだ",fx:G=>add(G,"rin","trust",4),then:[{n:"rin",f:"happy",l:"casual",t:"…このデータは、検証なしで信じます"}]}]}]}},
 ploy:{
 12:{bg:"temple",need:G=>!!G.F.ploy.met,steps:[{n:"nar",t:"朝五時半、お寺の境内はまだ暗い。プロイは石のベンチに座り、試合のときより落ち着いた手つきでバンテージを縫っている"},{n:"ploy",f:"happy",l:"casual",t:"時間どおりだね…もうすぐ縫い終わる。先に座って"},{n:"nar",t:"そのバンテージは濃いグレーで、端に紫の糸で小さく名前が刺繍してある。あなたの名前だ"},{n:"ploy",f:"flustered",l:"casual",t:"後輩たちに三百組縫ってきた。これが三百一組目。あなたは戦わないって、わかってるけど"},{n:"ploy",f:"happy",l:"casual",t:"でもリングの脇に立つ人は、選手のバンテージを巻けなきゃいけない。あなたはいつもゆるく巻いてる。見てたよ"},{choice:[{t:"正しい巻き方を教えて",fx:G=>add(G,"ploy","trust",3),then:[{n:"nar",t:"プロイはあなたの手を取り、一周ずつゆっくり巻きながら、一つ一つの手順を説明した。遠くでルアンターのほうきの音がする"},{n:"ploy",f:"flustered",l:"casual",t:"…あなたの手、思ったよりあったかい。気にしないで、ちゃんと見てて"}]},{t:"大事にしまっておくよ",fx:G=>add(G,"ploy","bond",3),then:[{n:"ploy",f:"happy",l:"casual",t:"しまわないで、使って。使わないバンテージはただの布だよ"}]},{t:"どうして僕の名前を紫で刺繍したの",fx:G=>add(G,"ploy","bond",2),then:[{n:"ploy",f:"flustered",l:"casual",t:"…私の色。誰が縫ったかわかるように。それ以上聞かないで"}]}]}]},
 15:{bg:"night",need:G=>!!G.F.ploy.met,steps:[{n:"nar",t:"夜遅く、プロイは川べりにあなたを呼び出した。手には黄ばんだ古い封筒。何度も開けられて、縁がよれよれだ"},{n:"ploy",f:"sad",l:"casual",t:"十五歳のとき、チャイじいさんがこの手紙をコラートに送ってくれた。シリチャイジムに来ないかって"},{n:"nar",t:"震える走り書きで、こう書いてある。「うちのジムには金も名声もない。だが、ケガをしているときに戦わせない人と、負けたときに隣に立つ人がいる」"},{n:"ploy",f:"sad",l:"casual",t:"私は来なかった。黄金虎が奨学金をくれたから。うちはお金が必要だった。正しい道を選んだけど、この手紙は十一年間とっておいた"},{n:"ploy",f:"flustered",l:"casual",t:"あのころは、おじいさんが書いたようなジムが本当にあるなんて信じてなかった…あなたが負けたカティの隣に立っているのを見るまで"},{choice:[{t:"おじいさん、君がまだ持っててくれて喜んでると思うよ",fx:G=>add(G,"ploy","bond",3),then:[{n:"ploy",f:"sad",l:"casual",t:"…この手紙に、返事を書けなかった。おじいさんが先に逝っちゃったから"}]},{t:"どのジムにいても、手紙のあの言葉は君にとって本当だよ",fx:G=>add(G,"ploy","trust",4),then:[{n:"ploy",f:"flustered",l:"casual",t:"…なんて答えればいいかわからない。だから手紙はいつもどおりたたんでしまっておく。でも今度は、悲しくない"}]}]},{inject:G=>inCamp(G,"ploy")?[{n:"ploy",f:"happy",l:"casual",t:"十一年遅れたけど、おじいさんが書いたジムにやっとたどり着いた"}]:[{n:"ploy",f:"happy",l:"casual",t:"いつか…この手紙には、紙じゃなく自分自身で返事をするかもしれない"}]}]},
 20:{bg:"river",need:G=>!!G.F.ploy.met,steps:[{n:"nar",t:"プロイは川べりであなたの隣に座った。手紙は持っていない。代わりに空いた手を差し出した"},{n:"ploy",f:"happy",l:"casual",t:"やっとわかった。私はずっと負けるのが怖かった。痛いからじゃなく、負けたら誰もいなくなるのが怖かったんだ"},{n:"ploy",f:"flustered",l:"casual",t:"でも今はわかる。いてくれる人がいる。負けても勝っても、その人はここに立っててくれる"},{n:"ploy",f:"happy",l:"casual",t:"私はもうただの「天才」じゃない。自分の道を選べるプロイなんだ"},{choice:[{t:"彼女の手を握る",fx:G=>add(G,"ploy","bond",3),then:[{inject:G=>romOf(G,"ploy")?[{n:"ploy",f:"flustered",l:"casual",t:"…あなたの手、バンテージの巻き方を教えた日と同じであったかい。離さないからね。練習のことじゃなくても"}]:[{n:"ploy",f:"happy",l:"casual",t:"…ありがと。普段、自分から手を差し出したりしないんだからね"}]}]},{t:"いつでもここにいるよ。負けても勝っても",fx:G=>add(G,"ploy","trust",4),then:[{n:"ploy",f:"happy",l:"casual",t:"覚えておく。そして初めて、負けを怖がらずにリングに上がれる気がする"}]}]},{inject:G=>romOf(G,"ploy")?[{n:"ploy",f:"happy",l:"casual",t:"今度のお正月、私の誕生日に一緒にいて。それ以上は何も望まないから"}]:[{n:"ploy",f:"happy",l:"casual",t:"おじいさんの手紙の言葉を本当にしてくれて、ありがとう"}]}]},
 25:{bg:"farm",need:G=>!!G.F.ploy.met,steps:[{n:"nar",t:"コラートのお正月。プロイの木造の家は田んぼのはずれにある。お父さんが古い体育ジャージ姿で、時間ぴったりに家の前で待っていた"},{n:"ploy",f:"flustered",l:"casual",t:"父さん、この人が話してた人"},{n:"nar",t:"プロイのお父さんはあなたを長いこと見つめ、それから手を差し出して握った。娘と同じくらい力強い手だ"},{n:"nar",t:"一月一日の真夜中。プロイはあなたを、子どものころ走っていた花畑へ連れていった。町の新年の花火が遠くで光っている"},{n:"ploy",f:"happy",l:"casual",t:"子どものころ、花火は私のために上がってると思ってた。大きくなって違うって知った。今年はもう一度、子どもみたいに信じたいの"},{choice:[{t:"誕生日おめでとう、プロイ。今年の花火は本当に君のために上がってる",fx:G=>add(G,"ploy","bond",3),then:[{n:"ploy",f:"flustered",l:"casual",t:"…真夜中のちょうど一秒前。私よりタイムを計るのがうまいね"}]},{t:"君の家に連れてきてくれてありがとう",fx:G=>add(G,"ploy","trust",4),then:[{n:"ploy",f:"happy",l:"casual",t:"父さんが「この人は時間を守る、合格だ」って。それが父さんの最高のほめ言葉なの"}]}]}]},
 30:{bg:"temple",need:G=>!!G.F.ploy.met,steps:[{n:"nar",t:"ムエタイ指導者の資格試験の日。プロイは審査員の前で後輩を指導した。怒鳴りも命令もしないのに、全員が熱心に耳を傾けている"},{n:"nar",t:"後輩の一人が蹴りを外して転んだ。プロイは叱らずに隣に座り、ゆるんだバンテージを巻き直してやった"},{n:"ploy",f:"happy",l:"casual",t:"転んでもいい、大丈夫。また起き上がって。私はここで待ってるから"},{n:"nar",t:"審査員は結果を待つまでもなく合格を告げた。プロイはじっと立ち、それからあなたのほうを振り向いた"},{n:"ploy",f:"flustered",l:"casual",t:"今の言葉は、チャイじいさんの手紙からもらった。それから、あなたからも"},{n:"ploy",f:"happy",l:"casual",t:"今の私は自分の道を選んだ。誰も一人で倒れさせない先生になる"},{choice:[{t:"おめでとう、プロイ先生",fx:G=>add(G,"ploy","bond",3),then:[{inject:G=>romOf(G,"ploy")?[{n:"ploy",f:"flustered",l:"casual",t:"…プロイ先生からお願いがある。先生としてじゃなく。毎朝五時、ずっとあなたの隣にいたい。毎日時間どおりにね"}]:[{n:"ploy",f:"happy",l:"casual",t:"プロイ先生…「天才」よりずっといい響き。たくさん呼んでいいよ"}]}]},{t:"チャイじいさん、こんな弟子ができて喜んでるだろうね",fx:G=>add(G,"ploy","trust",4),then:[{n:"ploy",f:"sad",l:"casual",t:"…私はおじいさんの弟子だったことはない。でも今日だけは、おじいさんの弟子の一人に数えさせて"}]}]},{inject:G=>inCamp(G,"ploy")?[{n:"ploy",f:"happy",l:"casual",t:"行こう。ジムに帰ろう。明日からシリチャイの後輩たちを教えるから"}]:[{n:"ploy",f:"happy",l:"casual",t:"黄金虎に戻って後輩を教える。おじいさんが手紙に書いたやり方で。私が教わったやり方じゃなくて"}]}]}},
 fah:{
 12:{bg:"night",need:G=>!!G.F.fah.met,steps:[{n:"nar",t:"夜十時、嵐が来た。稲妻が町じゅうを照らす。あなたのスマホが鳴った。ファーからだ"},{n:"fah",f:"flustered",l:"casual",t:"なんでもない！！ファーはただ…あんたがごはん食べたか聞こうと思っただけ"},{n:"nar",t:"雷が轟いた。電話の向こうが三秒黙り、震える息づかいが聞こえた"},{n:"fah",f:"sad",l:"casual",t:"…オッケー、認める。ファーは雷が怖いの。名前は「ファー（空）」なのに雷が怖いなんて、おかしいでしょ。笑いなよ"},{n:"fah",f:"sad",l:"casual",t:"子どものころ、両親が出ていった夜もこんな大雨で、一晩じゅう雷が鳴ってた。おばあちゃんが朝まで抱きしめてくれた。それからずっとこの音が大嫌い"},{choice:[{t:"笑わないよ。嵐がやむまで電話つないでおく",fx:G=>add(G,"fah","trust",4),then:[{n:"nar",t:"あなたはファーとくだらない話をずっと続けた。ソーセージのこと、虎柄のこと、おばあちゃんのバイクのこと。雨は夜中の一時に小降りになった"},{n:"fah",f:"flustered",l:"casual",t:"…雨やんだ。ファーもう怖くないから…ありがと。誰にも言わないでよ"}]},{t:"音楽を大きくかけて雷をかき消そうか。付き合うよ",fx:G=>add(G,"fah","bond",3),then:[{n:"fah",f:"happy",l:"casual",t:"何の曲よこれ！！親世代のルークトゥンじゃん！あははは、怖いの忘れちゃった"}]},{t:"全然おかしくないよ。誰にだって怖いものはある",fx:G=>add(G,"fah","bond",2),then:[{n:"fah",f:"flustered",l:"casual",t:"…あんた、おばあちゃんと同じこと言うね。おばあちゃんは、怖がってもいい、でも一人で怖がるなって"}]}]}]},
 15:{bg:"market",need:G=>!!G.F.fah.met,steps:[{n:"nar",t:"ファーはあなたを市場の路地の小さなタトゥー店に引っぱりこみ、虎柄のスケッチブックをテーブルに放り投げた"},{n:"fah",f:"happy",l:"casual",t:"今日はファー、虎のタトゥーを足すの！反対禁止！おばあちゃんの許可は取ったから！"},{n:"fah",f:"flustered",l:"casual",t:"十五歳のときにおばあちゃんと入れた虎。今日はあんたが選んでくれたものを、毛並みの中に隠して足すの"},{n:"nar",t:"スケッチの中、虎の前足の下の毛並みに隠れるように、小さな木造の家と小さなムエタイジムが描かれている。顔を近づけないと見えないほど小さい"},{n:"fah",f:"sad",l:"casual",t:"おばあちゃんの家と…ファーが守りたい場所。この虎は、二か所を見張らなきゃいけなくなったの"},{choice:[{t:"彫ってるあいだ、ずっと隣に座ってるよ",fx:G=>add(G,"fah","bond",3),then:[{n:"nar",t:"ファーは歯を食いしばって声一つ上げなかった。でもあなたの手を握る手は、指が白くなるほど強かった"},{n:"fah",f:"flustered",l:"casual",t:"…痛いから握ってるんじゃないからね、握ってるのは…もういい！！"}]},{t:"君の虎なら、きっと二か所とも守れるよ",fx:G=>add(G,"fah","trust",4),then:[{n:"fah",f:"happy",l:"casual",t:"そう。この虎は、もう一匹で見張ってるんじゃないから"}]}]},{inject:G=>inCamp(G,"fah")?[{n:"fah",f:"happy",l:"casual",t:"できた！シリチャイジムはずっとファーの腕にいるんだからね、責任取ってよ！"}]:[{n:"fah",f:"happy",l:"casual",t:"できた！絵の中のジムがどこのジムかなんて聞かないでよ！…あんたもうわかってるでしょ"}]}]},
 20:{bg:"river",need:G=>!!G.F.fah.met,steps:[{n:"nar",t:"朝五時半、ファーはおばあちゃんの古いバイクにあなたを乗せてピン川沿いを走り、朽ちかけた木造の家がある廃れた船着き場に着いた"},{n:"fah",f:"sad",l:"casual",t:"ファーの昔の家。お母さんが出ていく前の。七歳のとき、ファーとお父さんはここを出た。誰も連れてきたことない"},{n:"fah",f:"sad",l:"casual",t:"ずっとわかってたの。ファーがみんなに口が悪いのは怖いから。誰も近づけなければ、誰もいなくならないって"},{n:"fah",f:"flustered",l:"casual",t:"でもあんたは、ファーが追い払えないくらい近くまで来ちゃった…だからここに連れてきたの。怖いのを、ここに一緒に置いていこうと思って"},{choice:[{t:"僕はどこにも行かない。怖いのはここに置いていけばいい",fx:G=>add(G,"fah","bond",3),then:[{n:"nar",t:"ファーは石を拾い、思いきり川へ投げた。水しぶきが高く上がり、彼女は笑った"},{inject:G=>romOf(G,"fah")?[{n:"fah",f:"flustered",l:"casual",t:"…ダーリン…打つのは無理だけど、言えるようになった。ダーリン！これで満足！！"}]:[{n:"fah",f:"happy",l:"casual",t:"置いてきた！これからファーが口悪いのは楽しいからで、怖いからじゃない！"}]}]},{t:"連れてきてくれてありがとう",fx:G=>add(G,"fah","trust",4),then:[{n:"fah",f:"flustered",l:"casual",t:"…お礼なんていらない！お礼を言うのはファーのほう…ありがと、いてくれて"}]}]},{n:"fah",f:"happy",l:"casual",t:"帰ろ。おばあちゃんがおかゆ作って待ってる。今日はお祝いしなきゃって。なんでおばあちゃんにわかったんだろう"}]},
 25:{bg:"mountain",need:G=>!!G.F.fah.met,steps:[{n:"nar",t:"朝五時、カオヤイ。ファーは前に言っていたとおり、おばあちゃんを雲海を見に連れてきた。おばあちゃんは厚い毛布にくるまって車いすに座り、孫娘は一歩も離れずに隣に立っている"},{n:"fah",f:"pout",l:"casual",t:"おばあちゃん寒くない？お腹すいてない？トイレ行きたい？…おばあちゃん、何か一言答えてよ！"},{n:"nar",t:"おばあちゃんは笑ってファーの手を取った。最初の光が雲海に差しこむと、おばあちゃんは黙りこみ、涙がゆっくりこぼれた"},{n:"nar",t:"おばあちゃんは小さな声で言った。「もう見られないと思ってたよ。雲海も、孫がこんなふうに笑うのも」"},{n:"fah",f:"flustered",l:"casual",t:"…おばあちゃん！！この人の前でそういうこと言わないで！！ファー泣いてないから、霧が目に入っただけ！"},{choice:[{t:"二人の写真を撮るよ",fx:G=>add(G,"fah","bond",3),then:[{n:"nar",t:"写真の中で、おばあちゃんは満面の笑み。ファーは顔も目も赤いけど、おばあちゃんよりもっと大きく笑っている"},{n:"fah",f:"happy",l:"casual",t:"この写真、五十三匹目の虎の絵にする"}]},{t:"おばあちゃんを連れてきてくれてありがとう。やり遂げたね",fx:G=>add(G,"fah","trust",4),then:[{n:"fah",f:"happy",l:"casual",t:"二人でやったの！あんたが運転して、ファーがおばあちゃんを押した。チームワーク！"}]}]}]},
 30:{bg:"river",need:G=>!!G.F.fah.met,steps:[{n:"nar",t:"十月三十一日、ファーの誕生日。ファーは毎年どおり銀髪の魔女に扮したが、今年はおばあちゃんの家が人でいっぱいだ"},{n:"nar",t:"路地の子どもたちがお菓子をもらいに来て、市場の売り子たちはソーセージを、タトゥー店のお客さんたちはケーキを持ってきた。誰もほかのハロウィンパーティーに行かなかった"},{n:"fah",f:"flustered",l:"casual",t:"…なんでみんなここに来てるの。いつもはファーの誕生日に誰も来ないのに"},{n:"nar",t:"おばあちゃんがささやいた。「先週から、路地の家を一軒一軒回って誘ってくれた人がいてね」そしてあなたのほうを見た"},{n:"fah",f:"sad",l:"casual",t:"…あんた、なんでこんなことしたの。プレゼントなんかいらないって言ったでしょ。ろうそくが消えるまでいてくれればよかっただけなのに"},{choice:[{t:"ろうそくが消えるまでいるよ。それからそのあとも",fx:G=>add(G,"fah","bond",3),then:[{inject:G=>romOf(G,"fah")?[{n:"nar",t:"ファーは最後のろうそくを吹き消し、あなたの袖を引っぱって家の裏の船着き場へ連れ出した"},{n:"fah",f:"flustered",l:"casual",t:"…ダーリン。ファー、言えるようになった。毎日言える。これからは、あんたがいなくなるって怖がらない。あんたが約束したから。取り消し禁止、一生！"}]:[{n:"fah",f:"happy",l:"casual",t:"あんたって人は！！オッケー！人生最高の誕生日！これで満足！！…ありがと"}]}]},{t:"君の誕生日には、最初からこれくらい人が来るべきだったんだ",fx:G=>add(G,"fah","trust",4),then:[{n:"fah",f:"happy",l:"casual",t:"最初はいなかった。でもこれからはいる。それで十分"}]}]},{n:"fah",f:"happy",l:"casual",t:"行こ！…じゃなくて、行くよ！子どもたちにお菓子を一袋全部配る。今年の銀髪の魔女は世界一優しいんだから！"}]}}};
for(const id in HEART_SCENES)for(const lv in HEART_SCENES[id]){const S=HEART_SCENES[id][lv];
  EVENTS.push({id:`hs_${id}_${lv}`,look:"casual",bg:S.bg,
    when:G=>{const f=G.F[id];return !!(f&&f.met&&hAt(G,id)>=+lv&&(S.need?S.need(G):f.camp==="player")&&!isAway(G,id)&&!(+lv>=30&&topLock(G,id))&&absWeek(G)-(G.lastBeat||0)>=2);},/* v1.89.11: on the harem route the top scene gives way to the group ones */
    steps:[{fx:G=>{G.lastBeat=absWeek(G);}},...S.steps]});}

// ---------- sportsmanship ----------
EVENTS.push(
 {id:"sp_ploy_return",look:"casual",bg:"gym",when:G=>G.flags&&G.flags.vs_ploy&&G.week<48&&metR(G,"ploy")&&inCamp(G,"kati"),steps:[
  {n:"nar",t:"試合の二日後、プロイが古いモンコンを持ってシリチャイジムに来た"},
  {n:"ploy",f:"happy",t:"あの夜、あなたのモンコンがリングの隅に落ちてた。取っておいたよ。こういうのはなくしちゃだめ",with:"kati"},
  {n:"kati",f:"surprised",t:"わたしのモンコン…なくしたと思ってました。ありがとうございます、プロイ先輩"},
  {n:"ploy",f:"happy",t:"リングでは手加減しない。でもリングを降りたら、私たちは同じボクサーだから"},
  {n:"coach",t:"（ぼそっと）誰の弟子だか、こんなに礼儀正しいとは…移籍の件以外はな"}]},
 {id:"sp_kati_wai",look:"fight",bg:"local",when:G=>G.week>=12&&inCamp(G,"kati")&&(G.F.kati.rec.w||0)>=3,steps:[
  {n:"nar",t:"前の試合、カティの対戦相手が倒れて起き上がれなくなった。カティはレフェリーがカウントを終える前に駆け寄って支えた"},
  {n:"npc",who:"地域ラジオの実況者",t:"勝っても手を上げず、まず相手を助けに行く…リスナーのみなさん、これがムエタイです！"},
  {n:"kati",f:"flustered",t:"リングの上の相手には勝てます。でも、人を踏みつけて心をつかんじゃいけないんです"},
  {choice:[{t:"チャイじいさん、すごく誇りに思ってるよ",fx:G=>{add(G,"kati","morale",5);G.rep+=.5;},then:[{n:"kati",f:"happy",t:"そうだといいです"}]},{t:"だからみんな君が好きなんだ",fx:G=>{add(G,"kati","bond",3);G.rep+=.5;},then:[{n:"kati",f:"flustered",t:"す…好きって、ファンのことですよね！"}]}]}]},
 {id:"sp_fah_respect",look:"casual",bg:"camp",when:G=>G.flags&&G.flags.vs_fah==="W"&&metR(G,"fah"),steps:[
  {n:"nar",t:"試合の翌朝、ファーが朝五時からジムの前で待っていた"},
  {n:"fah",f:"flustered",t:"お礼を言いに来たんじゃないからね！言いに来たのは…昨夜の試合、ファーが戦ってきた中で一番楽しかったってこと"},
  {n:"fah",f:"flustered",t:"ファーは負けたけど、悔しくないの…わけわかんないでしょ、ファーもわかんない"},
  {n:"coach",t:"わかるよ。それがスポーツマンシップってものさ"}]},
 {id:"sp_mali_share",look:"train",bg:"gym",when:G=>G.week>=18&&inCamp(G,"mali"),steps:[
  {n:"nar",t:G=>(G.season||1)===1&&G.week<=20?"地区大会の計量の日。小さなジムの選手がバンテージを忘れて、部屋の裏で泣いている":"郡大会の計量の日。小さなジムの選手がバンテージを忘れて、部屋の後ろで泣いていた"},
  {n:"mali",f:"happy",t:"マリのを使って～。マリは二組あるから。ジャスミン柄のほうだよ、こっちのほうがかわいいの！"},
  {n:"npc",who:"小さなジムの選手",t:"でも…わたしたち、試合で当たるんですよ"},
  {n:"mali",f:"happy",t:"そうだよ！あなたがバンテージなしじゃ、マリが勝っても楽しくないもん～"},
  {choice:[{t:"みんなの前でマリをほめる",fx:G=>{add(G,"mali","morale",6);G.rep+=.4;},then:[{n:"mali",f:"flustered",t:"大きな声でほめないでください！みんなこっち見てますよ～"}]},{t:"こっそりジムの予備のバンテージを渡す",fx:G=>{add(G,"mali","bond",3);},then:[{n:"mali",f:"happy",t:"マネージャー、マリより優しいです～"}]}]}]}
);

// ---------- heartfelt camp moments ----------
EVENTS.push(
 {id:"hf_coach_letter",look:"casual",bg:"night",when:G=>G.week>=34&&G.rep>=10&&inCamp(G,"kati"),steps:[
  {n:"nar",t:"クルー・デーンが古い黄色い封筒をあなたに差し出した。表書きはチャイじいさんの字だ。「孫へ。半年たったら」"},
  {n:"coach",t:"チャイじいさんの言いつけだ。孫が半年もたなかったら燃やせと…燃やさずに済んでうれしいぞ"},
  {n:"nar",t:"「孫へ。ムエタイジムはリングで建つんじゃない。互いの手を離さない人たちで建つんだ。カティにはこのジムのほか誰もいない。あの子の手を離さないでいてくれて、ありがとう — じいちゃん」"},
  {choice:[{t:"手紙をジムの額に入れて飾る（全員の士気 +6）",fx:G=>cheer(G,6),then:[{n:"coach",t:"…よし。子どもたちが毎日読めるようにな"}]},{t:"カティに読ませる（カティ 信頼 +）",fx:G=>{add(G,"kati","trust",6);add(G,"kati","morale",6);},then:[{n:"kati",f:"sad",t:"おじいちゃんの字…（泣いて）わたしの手を離さないでいてくれて、ありがとうございます"}]}]}]},
 {id:"hf_team_photo",look:"casual",bg:"gym",when:G=>G.week>=26&&inCamp(G,"kati")&&inCamp(G,"mali")&&inCamp(G,"rin"),steps:[
  {n:"nar",t:"近所の子が、お父さんの古いフィルムカメラでチームの写真を撮らせてほしいと言ってきた"},
  {n:"mali",f:"happy",t:"みんなもっと寄って～。クルー・デーン、笑ってください！",with:"kati"},
  {n:"rin",f:"happy",t:"私はフレームの端に立ちます。ここのほうが光がいいので"},
  {n:"kati",f:"happy",t:"だめです！リン先輩は真ん中に来てください。うちのチームに端っこの人はいません！"},
  {n:"nar",t:"パシャ！写真は少しぶれていて、クルー・デーンは目をつぶっていたけれど、みんな笑っていた"},
  {fx:G=>{cheer(G,5);G.camp.beauty=Math.min(10,(G.camp.beauty||0)+1);}},
  {n:"nar",t:"その写真はチャイじいさんの写真の隣に飾られた。ジムが少しきれいになり、全員の士気 +5"}]}
);

// ---------- silly neighbours (chatter and happenings) ----------
HAPPENINGS.push(
 {id:"h_win",need:G=>inCamp(G,"mali"),bg:"camp",steps:[{n:"npc",who:"ワンおじさん・バイクタクシー",t:"オーナー！おじさんに蹴りを教えてくれ。路地の入口で新しいバイクタクシーに客を取られてるんだ"},{n:"coach",t:"ムエタイは客の取り合いのためのものじゃないですよ、おじさん！"},
  {choice:[{t:"代わりにワイクルーの所作を教える（評判 +0.2）",fx:G=>{G.rep+=.2;},then:[{n:"npc",who:"ワンおじさん・バイクタクシー",t:"拝んだら本当に気持ちが落ち着いた…明日は新しいバイクタクシーにあいさつしに行くか"}]},{t:"マリにサンドバッグを蹴って見せてもらう",fx:G=>cheer(G,2),then:[{n:"nar",t:"バンッ！サンドバッグが揺れて鎖がジャランと鳴った。ワンおじさんは黙ってバイクタクシーに戻っていった"}]}]}]},
 {id:"h_somtam",bg:"camp",steps:[{n:"npc",who:"テーウおばさん・ソムタム屋",t:"おばさん、辛さのレベルに新しい名前つけたよ！小辛は「マリ」、中辛は「リン」、激辛は「カティ」！"},
  {n:"kati",f:"pout",t:"なんでわたしが激辛なんですか！"},{n:"npc",who:"テーウおばさん・ソムタム屋",t:"あんたのパンチだよ！食べたら、あんたのパンチをもらったみたいに涙が出るんだから！"},{fx:G=>{cheer(G,3);G.rep+=.2;}},{n:"nar",t:"新メニューのソムタムが売れに売れて、テーウおばさんは一週間ジムにタダで配ってくれた"}]},
 {id:"h_rooster",need:G=>inCamp(G,"rin"),bg:"camp",steps:[{n:"nar",t:"隣の家の闘鶏が毎朝フェンスを飛び越えてきて、サンドバッグをつつく"},{n:"rin",f:"happy",t:"うちの選手の平均リードパンチより0.3秒速くつつきます。測りました"},
  {choice:[{t:"ジムのマスコットにして「ちびデーン」と名づける",fx:G=>{cheer(G,3);},then:[{n:"coach",t:"なんでデーンなんだ！…まあいい、若いころのワシみたいに気が荒いからな"}]},{t:"飼い主に閉じこめておいてもらうよう頼む",fx:G=>{},then:[{n:"npc",who:"鶏の飼い主",t:"閉じこめられないよ！来月の大一番に向けて練習中なんだ。あんたのとこの選手と同じさ"}]}]}]},
 {id:"h_mark_back",need:G=>G.seen&&G.seen.d_tourists,bg:"camp",steps:[{n:"npc",who:"マーク（ツアーガイド）",t:"また来ました！今回はモンコンもつけてきました。プーケットのショッピングモールをこれで歩いたら、みんなに拝まれっぱなしでしたよ！"},
  {n:"coach",t:"モンコンは試合でつけるものだ、モールを歩くためのものじゃない！"},{n:"npc",who:"マーク（ツアーガイド）",t:"今度は新しいツアーをバス二台分連れてきますね！"},{fx:G=>{G.rep+=.4;}}]},
 {id:"h_karaoke",bg:"night",need:G=>inCamp(G,"mali")&&inCamp(G,"rin"),steps:[{n:"nar",t:"金曜の夜、ジムの隣のカラオケ店で歌のコンテストがある。賞品は米一袋"},
  {n:"mali",f:"happy",t:"マリ、ルークトゥン歌えますよ！出場させてください！"},{n:"rin",f:"pout",t:"マリの声量は100デシベルを超えます。先月近所の人に通報されました"},
  {choice:[{t:"マリを出場させる",fx:G=>{cheer(G,3);G.cash+=500;},then:[{n:"nar",t:"マリが優勝し、米を一袋もらった。ジムは一か月分の米代が浮いた（+฿500）"}]},{t:"ジム全員でバンドとして出場する",fx:G=>{cheer(G,5);},then:[{n:"nar",t:"バンド・シリチャイは最下位だったが、観客賞をもらった。クルー・デーンは一曲ずっとリズムの外れた太鼓を叩いていた"}]}]}]},
 {id:"h_rich_fan",need:G=>G.rep>=28,bg:"camp",steps:[{n:"npc",who:"トンさん・ロンガン農園のオーナー",t:"私はこのジムのファンなんです！息子の出家式でカティにエキシビションをしてもらいたい。報酬はロンガン五トンで！"},
  {n:"coach",t:"…五トン？"},
  {choice:[{t:"代わりに現金にしてもらえますか（+฿4,000）",fx:G=>{G.cash+=4000;tire(G,5);},then:[{n:"npc",who:"トンさん・ロンガン農園のオーナー",t:"いいですよ！でもロンガン十箱はおまけです。受け取らないのはなしですよ！"}]},{t:"ロンガン五トンを受け取る（全員の士気 +4）",fx:G=>{cheer(G,4);G.rep+=.5;},then:[{n:"nar",t:"十輪トラックがロンガンをジムの前にぶちまけた。みんなロンガンを食べすぎてジムの半分がお腹を壊したが、一週間笑いっぱなしだった"}]}]}]},
 {id:"h_ghost",bg:"night",need:G=>inCamp(G,"mali")&&inCamp(G,"rin"),steps:[{n:"nar",t:"真夜中、誰もいない練習場からサンドバッグを叩くドスドスという音がする"},{n:"mali",f:"surprised",t:"お、おばけ…チャイじいさんのおばけが練習してる！！マリもう寝られません！"},{n:"rin",f:"pout",t:"おばけには質量がないので、サンドバッグを動かすことはできません"},
  {n:"nar",t:"みんなで懐中電灯を持って忍び足で見に行くと…太った茶トラ猫がサンドバッグにぶら下がって遊んでいた"},{n:"coach",t:"なんだ！ソムのやつか！誰がこんなに太るまで食わせたんだ！"},{n:"mali",f:"flustered",t:"（カノムクロックの袋をこっそり背中に隠す）"},{fx:G=>cheer(G,3)}]},
 {id:"h_broke_pawn",need:G=>G.cash<5000,bg:"camp",steps:[{n:"nar",t:"クルー・デーンが半日いなくなり、三千バーツを持って戻ってきた。腕時計がなくなっている"},{n:"coach",t:"古い時計だ、どうせ毎日十分遅れてた。心配いらん"},
  {choice:[{t:"ひとまず受け取って、必ず請け出すと約束する（+฿3,000）",fx:G=>{G.cash+=3000;G.flags.watchDebt=true;},then:[{n:"coach",t:"チャンピオンになったら請け出してくれ。リングでつけて写真を撮れるようにな"}]},{t:"受け取らない。今すぐ請け出しに行く",fx:G=>{roster(G).forEach(f=>add(G,f.id,"trust",3));},then:[{n:"coach",t:"…チャイじいさんそっくりの頑固者め"}]}]}]},
 {id:"h_tv_quiz",need:G=>G.rep>=22&&inCamp(G,"rin"),bg:"camp",steps:[{n:"nar",t:"地元局のクイズ番組から、リンに雑学クイズに出てほしいと依頼が来た"},{n:"rin",f:"flustered",t:"全問答えられます…ニュースのあとのドラマの問題以外は"},
  {choice:[{t:"リンを出場させる（評判 +1・+฿2,000）",fx:G=>{G.rep+=1;G.cash+=2000;add(G,"rin","bond",3);},then:[{n:"nar",t:"リンは圧勝し、司会者に「なぜ科学者にならないの」と聞かれた。リンは「ムエタイは科学です」と答えた"}]},{t:"出さない。試合が近い",fx:G=>add(G,"rin","trust",2),then:[{n:"rin",f:"happy",t:"…よかったです。カメラが少し苦手なので"}]}]}]}
);
CHATTER.push(
 {id:"c3_kati_rin_math",need:G=>inCamp(G,"rin"),bg:"camp",look:"train",steps:[{n:"rin",f:"happy",t:"カティ、あなたのストレートは年初より十二パーセント速くなっています",with:"kati"},{n:"kati",f:"surprised",t:"十二…多いんですか"},{n:"rin",f:"happy",t:"あなたを信じない人を黙らせるには十分な数字です"},{n:"kati",f:"flustered",t:"…リン先輩って、優しいことも言えるんですね！"},{fx:G=>{add(G,"kati","morale",3);add(G,"rin","morale",3);}}]},
 {id:"c3_mali_coach",need:G=>inCamp(G,"mali"),bg:"camp",look:"train",steps:[{n:"mali",f:"happy",t:"クルー・デーン、なんで一度も笑わないんですか～"},{n:"coach",t:"笑ってるぞ"},{n:"mali",f:"surprised",t:"どこがですか"},{n:"coach",t:"心の中でな"},{n:"nar",t:"マリは笑いすぎてリングから落ちた。クルー・デーンは本当にこっそり口の端で笑っていた"},{fx:G=>cheer(G,2)}]},
 {id:"c3_trio_dinner",need:G=>inCamp(G,"mali")&&inCamp(G,"rin"),bg:"camp",look:"casual",steps:[{n:"nar",t:"練習後の夕食。三人でムーカタを囲んでいる"},{n:"mali",f:"happy",t:"焦がした人がお皿洗いですよ～",with:"rin"},{n:"rin",f:"pout",t:"鍋の温度にむらがあります。私のせいではありません"},{n:"kati",f:"happy",t:"リン先輩、もう三枚焦がしてますよ！"},
  {choice:[{t:"リンの皿洗いを手伝う",fx:G=>add(G,"rin","bond",3),then:[{n:"rin",f:"flustered",t:"…手伝わなくてもいいです。でも手伝うなら止めません"}]},{t:"自分がみんなの分を焼く（全員の士気 +3）",fx:G=>cheer(G,3),then:[{n:"mali",f:"happy",t:"マネージャー、クルー・デーンより焼くの上手です～"}]}]}]}
);

// ---------- v1.22 mid-season turning points ----------
EVENTS.push(
 {id:"tw_injury",look:"train",bg:"gym",when:G=>G.week>=22&&G.week<=27&&inCamp(G,"kati")&&!G.F.kati.injury,steps:[
  {n:"nar",t:"夕方のスパー。カティのステップの切り替えが速すぎて、足首がグキッとひねり、床に崩れ落ちた"},
  {n:"kati",f:"sad",t:"大丈夫です！ちょっと…ちょっとひねっただけです。郡大会は始まったばかりなのに、今止まれません"},
  {n:"coach",t:"こんなに腫れてるのに無理して戦えば、一年じゅう痛むかもしれん。決めろ"},
  {choice:[{t:"二週間休ませる。リスクは取らない（信頼 +）",fx:G=>{G.F.kati.injury=Math.max(G.F.kati.injury,2);add(G,"kati","trust",5);},then:[{n:"kati",f:"pout",t:"二週間…わかりました。でも椅子に座って手の練習はしますからね、止めるのは禁止！"}]},
   {t:"有名なタイ古式マッサージ師のところへ連れていく（−฿3,000・1週間休み）",fx:G=>{G.cash-=3000;G.F.kati.injury=Math.max(G.F.kati.injury,1);add(G,"kati","bond",3);},then:[{n:"npc",who:"セン先生・タイ古式マッサージ師",t:"ちょっと筋をひねっただけだ。三日もんで、四日湿布すれば走れるよ！"},{n:"kati",f:"happy",t:"もう痛くないです！マネージャー、高いお金払ってくれたんですよね…元が取れるように戦います"}]},
   {t:"カティに自分で決めさせる",fx:G=>{G.F.kati.fatigue=Math.min(100,G.F.kati.fatigue+12);G.F.kati.grit=Math.min(.12,(G.F.kati.grit||0)+.015);add(G,"kati","trust",3);},then:[{n:"kati",f:"angry",t:"足首をしっかりテーピングしてください。練習は続けます。これくらいで止まる必要はありません"},{n:"coach",t:"…チャイじいさんそっくりの頑固者め。ワシが目を光らせておく"},{n:"nar",t:"カティはずっと疲れやすくなったが、決意はさらに一段強くなった"}]}]}]},
 {id:"tw_dirty",look:"casual",bg:"camp",when:G=>G.week>=30&&G.week<=36&&G.rep>=10,steps:[
  {n:"nar",t:"月曜の朝、有名なムエタイニュースのページが「シリチャイジムが禁止薬物を使用」と投稿した。情報源は匿名だが、誰が裏にいるかはみんなわかっている"},
  {n:"npc",who:"タオケー・スア・黄金虎ジム",t:"（インタビューで）私は言ってませんよ。ただ「疑問を呈した」だけです。廃ジムがこんなに早く勝てるようになるなんて、おかしいでしょう"},
  {n:"kati",f:"angry",t:"わたしは毎日朝五時から練習してるんです！なんであんなこと言えるの！"},
  {choice:[{t:"記者会見を開き、ジム全員でドーピング検査を受ける（−฿2,000・評判 +1.5）",fx:G=>{G.cash-=2000;G.rep+=1.5;G.flags.payakShamed=true;},then:[{n:"nar",t:"検査結果は全員クリーンだった。記者たちは代わりにスア・タオケーに質問を向け、ページは一晩で投稿を削除した"}]},
   {t:G=>inCamp(G,"rin")?"リンに、誰が噂を流したのか証拠を集めさせる":"誰が流したのか、クルー・デーンに探ってもらう",fx:G=>{if(inCamp(G,"rin")){G.rep+=2;G.flags.payakShamed=true;add(G,"rin","bond",3);}else{G.rep+=.5;}},then:[{inject:G=>inCamp(G,"rin")?[{n:"rin",f:"happy",t:"投稿したアカウントは、黄金虎のWi-Fiからログインしていました。スクリーンショットを十二枚そろえてあります"},{n:"nar",t:"リンの証拠は県じゅうにシェアされ、スア・タオケーは謝罪に追いこまれた"}]:[{n:"coach",t:"ネットカフェの子が言うには、書き込んだやつは黄金虎のシャツを着てたそうだ。…だが口だけの話じゃ、どこへ持っていっても通らん"},{n:"nar",t:"代わりに話はクルー・デーンの口から市場じゅうに広まった。あの辺りの人は、金色の車を横目で見るようになった"}]}]},
   {t:"反論しない。拳に語らせる（全員の士気 +6）",fx:G=>cheer(G,6),then:[{n:"coach",t:"よし。大声を出さなきゃならんのは、自分の選手に自信がないやつだけだ"}]}]},
  {n:"nar",t:"その夜、ジムの前に誰かが立っていた…プロイだ"},
  {n:"ploy",f:"sad",t:"私はこのことを何も知らなかった。賛成もしてない。うちのジムに代わって謝る"},
  {n:"ploy",f:"happy",t:"あなたに勝つなら、ニュースのページじゃなくリングの上で勝ちたい"},
  {fx:G=>{G.F.ploy.met=true;add(G,"ploy","trust",4);}}]},
 {id:"tw_ploy_night",look:"casual",bg:"night",when:G=>G.week>=43&&G.week<=47&&metR(G,"ploy")&&(G.F.ploy.bond||0)>=10,steps:[
  {n:"nar",t:"決勝の三日前の夜、あなたのスマホが震えた。プロイからのメッセージ。「時間ある？お寺の隣の空き地にいる」"},
  {n:"ploy",f:"sad",t:G=>y1KatiIn(G)?"タオケーに、カティを絶対KOしろって言われた。負けたら来年はもうジムにいなくていいって":"タオケーに、何がなんでもベルトを持って帰れって言われた。負けたら、来年はもうジムにいなくていいって"},
  {n:"ploy",f:"sad",t:"ムエタイが好きだから戦ってきた…今は、何のために戦ってるのかわからない"},
  {choice:[{t:"自分のために戦えばいい。タオケーのためじゃなく",fx:G=>{add(G,"ploy","trust",5);add(G,"ploy","bond",3);},then:[{n:"ploy",f:"happy",t:"自分のため…そうだね。決勝の夜、人生で一番楽しい試合にする"},{n:"nar",t:"（プロイは軽くなった心でリングに上がる。それでも、変わらず恐ろしい）"}]},
   {t:G=>y1KatiIn(G)?"カティもこの試合を待ってる。君のことをすごく尊敬してるんだ":"カティは君の試合を全部見てるよ。本当に尊敬してるんだ",fx:G=>{add(G,"ploy","trust",3);add(G,"kati","morale",4);},then:[{n:"ploy",f:"happy",t:"…じゃあ手加減しない。それが一番の敬意だから"}]},
   {t:"あっちが君を必要としないなら、ここにはいつでも居場所があるよ",fx:G=>{add(G,"ploy","bond",5);G.flags.ployInvite=true;},then:[{n:"ploy",f:"flustered",t:"…決勝の三日前にそんなこと言わないで。殴れなくなっちゃう"},{n:"ploy",f:"happy",t:"決勝のあとで…答えるね"}]}]}]}
);

// ---------- v1.22 personal ending: the person closest to you gets the last word of the season ----------
const PERSONAL_END={
 kati:[{n:"nar",t:"年の最後の夜、カティはあなたをジムの屋根に連れていった。チェンマイの街の灯りが一望できる"},{n:"kati",f:"happy",l:"casual",t:"去年の今ごろ、わたしはここに一人で座って、ジムはもう閉めるしかないって思ってました"},{n:"kati",f:"flustered",l:"casual",t:"今年はあなたが隣にいてくれる…今年はもう寂しくないです"}],
 mali:[{n:"nar",t:"マリは年の最後の夜、あなたをナイトマーケットに引っぱっていき、小さなカノムクロック屋の前で立ち止まった"},{n:"mali",f:"happy",l:"casual",t:"いつかマリもこういうお店を開くんです。店の名前は「チャンピオンのカノムクロック」、ふふ"},{n:"mali",f:"flustered",l:"casual",t:"あなたが最初のお客さんですよ…いや、共同経営者のほうがいいかも～"}],
 rin:[{n:"nar",t:"リンが分厚いファイルを差し出した。表紙には「シリチャイジム三か年計画」"},{n:"rin",f:"happy",l:"casual",t:"三年目まで計画を立てました。どのページにもあなたの名前があります"},{n:"rin",f:"flustered",l:"casual",t:"…あなたがマネージャーだからだけじゃありません。この変数の説明は、まだ見つかっていないんです"}],
 ploy:[{n:"nar",t:"決勝のあと、プロイは駐車場で待っていた。バンテージもまだほどいていない"},{n:"ploy",f:"happy",l:"casual",t:"今年、楽しんで戦うってどういうことか学んだ。あなたのジムのおかげ"},{n:"ploy",f:"flustered",l:"casual",t:"来年また会うね。ライバルとして…それとも別の何かとして。それはあなた次第"}],
 fah:[{n:"nar",t:"ファーが古いバイクで現れた。「乗って。おばあちゃんがごはん作って待ってる」"},{n:"fah",f:"flustered",l:"casual",t:"おばあちゃんが、大晦日は大切な人とごはんを食べなきゃって。だからファーは…えっと…おばあちゃんが無理やり！"},{n:"fah",f:"flustered",l:"casual",t:"…来年も食べに来てよね。頼んでるんじゃないから。言ってるだけ"}]};
function personalEnding(G){if(G.harem&&!hmOut(G).length)return [];let id=romFirst(G);if(!id){const c=["kati","mali","rin","ploy","fah"].filter(k=>G.F[k]&&G.F[k].met&&(G.F[k].bond||0)>=40).sort((a,b)=>G.F[b].bond-G.F[a].bond);id=c[0];}
  if(!romFirst(G)){const sw=["kati","mali","rin","ploy","fah",...XFR].filter(k=>isPact(G,k)&&!isLovAny(G,k)&&G.F[k]&&G.F[k].met&&PACT_END[k]).sort((a,b)=>G.F[b].bond-G.F[a].bond);if(sw.length)id=sw[0];} /* v1.91.475: no lover → the truest friend closes the year (champions, Baiyok and Pailin too — Man, 15 Dec) */
  const base=id&&PERSONAL_END[id]?PERSONAL_END[id]:[];if(romOf(G,id)&&LOVER_END[id])return [...base,...LOVER_END[id]];
  if(isPact(G,id)&&PACT_END[id])return [...base,...PACT_END[id]];
  const pr=G.promise?Object.keys(G.promise).find(k=>PROMISE_END[k]):null;return [...base,...(pr&&pr!==id?[]:pr?PROMISE_END[pr]:[])];}

// v1.41: they remember what you said — callbacks to earlier choices
EVENTS.push(
 {id:"mem_kati_bike",look:"casual",when:G=>G.week>=20&&HAS(G,"kati_bike",12)&&inCamp(G,"kati"),bg:"camp",steps:[
  {n:"nar",t:"夕方の練習のあと、カティが倉庫の裏から錆だらけの自転車を押して出てきた。新しいタイヤが二本、まだ値札がついたままだ"},
  {n:"kati",f:"happy",l:"casual",t:G=>`${CALL(G,"kati")}覚えてますか？古い写真を見つけて、あの日の競走はどっちが勝ったって聞いたこと。だからタイヤ、替えてきました…再戦です！今度は水路に落ちるの禁止ですよ！`},
  {choice:[{t:"（さりげなく勝たせてあげる）",fx:G=>{add(G,"kati","bond",4);},then:[{n:"kati",f:"pout",l:"casual",t:"手加減しましたよね！見てましたよ！…でも勝ちは勝ち、やった！"}]},
   {t:"（全力でこいで、負けを認めない）",fx:G=>{add(G,"kati","bond",3);add(G,"kati","morale",5);},then:[{n:"nar",t:"お寺の前の最後のカーブ、二台の自転車は十五年前と同じように、そろって堀へすべり落ちた"},{n:"kati",f:"happy",l:"casual",t:"あはは、また引き分け！もうお尻を叩くおばあちゃんもいないし…"}]}]}]},
 {id:"mem_mali_promise",look:"train",when:G=>G.week>=30&&HAS(G,"mali_promise")&&inCamp(G,"mali")&&(G.F.mali.rec.w||0)>=4,bg:"gym",steps:[
  {n:"mali",f:"flustered",l:"train",t:G=>`${CALL(G,"mali")}、…お寺の祭りで会った日、${CALL(G,"mali")}は、小さなジムだけど、本気で戦わせてくれるって言いました`},
  {n:"mali",f:"happy",l:"train",t:"今はもう何試合も勝ってます。お母さんが毎週、次はいつ試合なのって電話してくるんです…言ったとおりにしてくれて、ありがとうございます"},
  {fx:G=>{add(G,"mali","trust",5);add(G,"mali","bond",3);}},{n:"nar",t:"（マリはあの日の約束を覚えていた・信頼が上がった）"}]},
 {id:"mem_rin_repay",look:"casual",when:G=>HAS(G,"rin_glasses",8)&&inCamp(G,"rin"),bg:"camp",steps:[
  {n:"nar",t:"月曜の朝、コーヒーカップの下に白い封筒が挟んであった。きっちりと整った字"},
  {n:"rin",f:"flustered",l:"casual",t:"メガネ代です。ちょうど ฿1,500。返すと言いましたよね…断るのは禁止です。あなたが受け取らないようにするところまで計算済みですから"},
  {choice:[{t:"（受け取る）",fx:G=>{G.cash+=1500;add(G,"rin","trust",4);},then:[{n:"rin",f:"happy",l:"casual",t:"よかったです。計画どおりです"}]},
   {t:"分析用の映像を買うのに使って",fx:G=>{add(G,"rin","bond",5);},then:[{n:"rin",f:"flustered",l:"casual",t:"…これは計画にありません。全部計算し直さないと"}]}]}]},
 {id:"mem_rin_memory",look:"train",when:G=>HAS(G,"rin_memory",10)&&inCamp(G,"rin"),bg:"gym",steps:[
  {n:"rin",f:"happy",l:"train",t:G=>`${CALL(G,"rin")}私は記憶で戦っていると言ってくれましたよね。今は全部覚えています。うちのジムの全試合、誰が何ラウンドにどんなパンチを出したか`},
  {n:"rin",f:"flustered",l:"train",t:"…あの日あなたが言ってくれた言葉も含めて"},
  {fx:G=>{add(G,"rin","bond",3);G.F.rin.a.iq=Math.min(stCap(G.F.rin),G.F.rin.a.iq+.2);}},{n:"nar",t:"（リンはあの日の言葉を覚えていた・試合を読む力がもう少し上がった）"}]},
 {id:"mem_kati_promise",look:"casual",when:G=>G.week>=44&&HAS(G,"kati_promise")&&inCamp(G,"kati"),bg:"night",steps:[
  {n:"nar",t:"大事な試合の前夜、カティはジムの前でゆっくりとテーピングを巻いていた"},
  {n:"kati",f:"flustered",l:"casual",t:G=>`${CALL(G,"kati")}、覚えてますか。ここに来て二週目に、わたしを悲しませないって言ってくれたこと`},
  {n:"kati",f:"happy",l:"casual",t:"この言葉は覚えておくって言いましたよね…明日勝っても負けても、あなたは一度も約束を破らなかったです"},
  {fx:G=>{add(G,"kati","trust",6);add(G,"kati","bond",3);}},{n:"nar",t:"（カティは初日の約束を覚えていた・信頼が上がった）"}]});

// v1.44: Rin shows up before she joins (as the Tiger camp's quiet analyst), Mali gets a proper first day
EVENTS.push(
 {id:"rin_corner",look:"casual",when:G=>G.week>=7&&G.F.rin.camp!=="player",bg:"ring",steps:[
  {n:"nar",t:"地区のリング。黄金虎の試合のインターバル中、赤コーナーのメガネの女性は誰も応援せず、ひたすらノートに数字を書きこんでいる"},
  {n:"ploy",f:"angry",l:"fight",t:"リン！書いてばっかりいないで、どうすればいいか言ってよ！"},
  {n:"rin",f:"flustered",l:"casual",t:"…3ラウンド目以降、あなたの左の蹴りは十パーセント遅くなります。先月から言っていますよね"},
  {n:"nar",t:"試合後、彼女はリングの脇で見ていたカティの横を通り過ぎ、半歩だけ立ち止まった"},
  {n:"rin",f:"happy",l:"casual",t:"シリチャイジムですよね。前の試合、下がるときにガードを上げすぎていました。そのせいで三回ボディに蹴りをもらっています"},
  {n:"kati",f:"surprised",l:"train",t:"数えてたんですか"},
  {choice:[{t:"ありがとう。よく見てるね",fx:G=>{add(G,"rin","bond",4);},then:[{n:"rin",f:"flustered",l:"casual",t:"…うちのジムでは、誰もそんなこと言ってくれません"}]},
   {t:"なんでライバルのジムに教えるの",fx:G=>{add(G,"rin","trust",3);add(G,"rin","bond",2);},then:[{n:"rin",f:"happy",l:"casual",t:"データに陣営はありません。使う人と使わない人がいるだけです"}]}]},
  {n:"nar",t:"彼女は振り返らずに黄金虎のコーナーへ戻っていった"}]},
 {id:"rin_note",look:"casual",when:G=>G.week>=11&&G.seen.rin_corner&&G.F.rin.camp!=="player"&&G.bookings.some(b=>G.F[b.a].camp==="player"&&b.week>G.week),bg:"camp",steps:[
  {n:"nar",t:"月曜の朝、郵便受けに三つ折りの紙が差しこまれていた。差出人の名前はなく、小さな字は印刷のように正確だ"},
  {inject:G=>{const b=G.bookings.filter(b=>G.F[b.a].camp==="player"&&b.week>G.week).sort((x,y)=>x.week-y.week)[0];G.scoutAbs=G.scoutAbs||{};G.scoutAbs[b.b]=absWeek(G);const op=G.F[b.b];
   return [{n:"nar",t:`"${op.name} · ${(FSTYLE[fightStyle(op)]||"")}・ラウンド序盤に攻めるのが得意、終盤は明らかに遅くなる" ページいっぱいに数字が並んでいる`},{n:"coach",t:"誰が書いたんだ、こりゃ…ワシが自分で映像を見るより細かいぞ"},{n:"nar",t:"（次の対戦相手のデータをタダで手に入れた）"}];}},
  {fx:G=>{add(G,"rin","bond",3);}}]},
 {id:"mali_day1",look:"casual",when:G=>inCamp(G,"mali")&&G.week>=5&&!G.demo,bg:"camp",steps:[ /* v1.91.620: in the demo she has been here all along */
  {n:"nar",t:"マリが体より大きいリュックと、ジャスミンの鉢植え一つと、家から持ってきたもち米の袋を抱えてジムにやってきた"},
  {n:"mali",f:"happy",l:"casual",t:G=>`${CALL(G,"mali")}、来ました！お母さんがジムのみんなにもち米を持たせてくれました。娘がわがまま言ったら叩いていいって！`},
  {n:"kati",f:"happy",l:"casual",t:"寝室はわたしの隣だよ。朝日が入る窓があるから、ジャスミンも喜ぶと思う"},
  {n:"nar",t:"台所に荷物を運ぶのを手伝っていると、マリが冷蔵庫に貼ってある八百屋の請求書に目を留めた"},
  {n:"mali",f:"surprised",l:"casual",t:"八百屋さん、37バーツ多く請求してます！…すみません、花輪を売ってたころからの癖で"},
  {n:"mali",f:"flustered",l:"casual",t:"…自分の部屋を持つの、初めてなんです"},
  {choice:[{t:"おかえり",fx:G=>{add(G,"mali","bond",5);add(G,"mali","trust",3);},then:[{n:"mali",f:"flustered",l:"casual",t:"…おかえり…この言葉、覚えておきますね"}]},
   {t:"明日の朝五時、初練習だよ",fx:G=>{add(G,"mali","bond",3);add(G,"mali","morale",6);},then:[{n:"mali",f:"happy",l:"casual",t:"五時！マリ、四時に起きます！"}]}]}]});

// v1.45: mid-season stakes — Golden Tiger tries to poach one of your girls; trust decides
const POACH_WHY={mali:"タオケーが給料を倍にしてくれるって…お母さんにもっとたくさん仕送りできるようになります",rin:"タオケーは、今度は私のデータを聞くと言っています。自分専用の分析室もくれるそうです…あそこには一度もなかったものです"};
const POACH_L={mali:{wait:"まだ返事はしていません…先にあなたと話したくて",pay:"…ありがとうございます。行きたかったわけじゃないんです。ここがまだわたしにいてほしいのか知りたかっただけで",ok:"…止めようと思えば止められたのに、止めないんですね。わたしはここにいます。もう考えなくていいです",think:"…二週間考えさせてください",stay:"決めました。わたしはシリチャイジムに残ります…理由は聞かないでくださいね",stay2:"わたしはここにいます…ただ、行きかけたことがまだ変な感じで。少し時間をください"},
 rin:{wait:"まだ返事はしていません…先にあなたと話したくて",pay:"…ありがとうございます。お金が欲しいわけじゃないんです。このジムがまだ私のデータに価値を見てくれているか知りたかっただけです",ok:"…止めようと思えば止められたのに、止めないんですね。この変数は計算に入れていませんでした。私はここにいます",think:"…二週間、分析する時間をください",stay:"決めました。シリチャイジムに残ります…数字はここの味方をしていません。でも、計算しなくていいこともあります",stay2:"私はここにいます…でも、まだ考えが整理できていません。もう少し時間をください"}};
const POACH_REFUSE={mali:"ありがとうございます、タオケー。でもわたしの家はもうここなんです。わたしのジャスミンも、ここの部屋の前に植えてあるんです。動かせませんよ",rin:"オファーはここより三十八パーセント高いです。でもあなたのジムに一度もなかった変数は、私のデータを聞いてくれる人です…ご関心ありがとうございました"};
const POACH_AFTER={mali:"…誰にも相談しないで返事しちゃいました。わたし、正しかったですよね",rin:"まったく迷いませんでした。計算すらしませんでした…不思議ですね"};
const POACH_THX={mali:"お礼なんていりません。同じ家の家族は見捨てたりしないんです！",rin:"お礼はいりません。データはここが私にとって最善だとはっきり示しています…そして、一緒にいたい人にとっても"};
const POACH_RAISE={mali:"お、お金のためにやったんじゃないですよ！…でもお母さん、すごく喜びます。ありがとうございます",rin:"まったく必要ありません…でも、このジムは誠実さに報いると記録しておきます"};
const poachTarget=G=>["mali","rin"].filter(id=>inCamp(G,id)).sort((a,b)=>G.F[a].trust-G.F[b].trust)[0];
EVENTS.push(
 {id:"poach",pri:1,look:"casual",when:G=>G.week>=24&&G.week<=34&&!!poachTarget(G),bg:"camp",steps:[
  // v1.57: the girls are loyal — the offer comes, and she turns it down on her own
  {inject:G=>{const id=poachTarget(G),f=G.F[id];return [
   {n:"nar",show:[{id:"npc:tiger_boss"}],t:`土曜の午後、黄金虎のタオケーが高級車でジムの前に待ち伏せし、虎の紋章入りの金色の封筒を差し出した${f.name}は、みんなの前で`},
   {n:"nar",t:`${f.name}封筒を開けて一行だけ読み、半分に破って、両手でタオケーに返した`},
   {n:id,f:"happy",l:"casual",t:POACH_REFUSE[id]},
   {n:"npc",who:"黄金虎のタオケー",t:"…シリチャイジムってのは、どうやって人を育ててるんだ"},
   {n:id,f:"flustered",l:"casual",t:POACH_AFTER[id]},
   {choice:[{t:"このジムを選んでくれてありがとう（信頼 +）",fx:G2=>{add(G2,id,"trust",8);add(G2,id,"bond",4);},then:[{n:id,f:"happy",l:"casual",t:POACH_THX[id]}]},
    {t:"誠実さへのご褒美として給料を上げる（給料 +฿600/週）",fx:G2=>{f.wage+=600;add(G2,id,"bond",6);add(G2,id,"trust",4);},then:[{n:id,f:"flustered",l:"casual",t:POACH_RAISE[id]}]}]}];}}]},
 {id:"poach_end",look:"casual",when:G=>false,bg:"camp",steps:[{n:"nar",t:""}]}
);

// ===== v1.49: the year loop — calendar, birthdays and festivals that come back every year =====
const CAL_START=[4,25]; // week 1 starts 25 May
const TH_MON=["1月","2月","3月","4月","5月","6月","7月","8月","9月","10月","11月","12月"];
function weekDate(w){const d=new Date(2026,CAL_START[0],CAL_START[1]+(Math.max(1,w)-1)*7);return {d:d.getDate(),m:d.getMonth()};}
const weekDateLabel=w=>{const x=weekDate(w);return `${x.d} ${TH_MON[x.m]}`;};
function dateWeek(d,m){const a=new Date(2026,CAL_START[0],CAL_START[1]);let b=new Date(2026,m,d);if(b<a)b=new Date(2027,m,d);return Math.floor((b-a)/864e5/7)+1;}
const BDAY_DM={kati:[13,3],mali:[2,4],rin:[9,8],ploy:[1,0],fah:[31,9]}; // matches PROFILES bday
function bdayWeek(id){const x=BDAY_DM[id];return x?dateWeek(x[0],x[1]):0;}
const yr=G=>G.season||1;
const annualWhen=(w,extra)=>G=>G.week>=w&&G.week<=w+1&&(!extra||extra(G));
const BDAY_CAMP={
 kati:{bg:"gym",y1:[{n:"nar",t:"ソンクラーンの日は、ちょうどカティの誕生日。クラスの子どもたちが朝から駆けてきて、彼女に水をかけた"},{n:"kati",f:"happy",l:"casual",t:"子どものころ、お母さんは誰よりも先にわたしに水をかけて言ったんです。「タイのお正月に生まれたんだから、人生はいつでもやり直せる」って"},{n:"kati",f:"flustered",l:"casual",t:"今でも毎年、その言葉を言うお母さんの声が聞こえるんです…そして今年は、みんながいて、閉まらなかったジムがあります"}],
   y2:[{n:"nar",t:G=>`またソンクラーンが来た。カティは ${21+yr(G)-1} 歳になり、シリチャイジムはずぶ濡れになった`},{n:"kati",f:"happy",l:"casual",t:G=>`${CALL(G,"kati")}、今年はわたしにあなたへ水をかけさせてください。去年一年、ジムを守ってくれたんですから`}]},
 mali:{bg:"camp",y1:[{n:"nar",t:"土曜の夕方、マリのお母さんからビデオ通話がかかってきた。画面の前には十人以上の親戚がぎゅうぎゅうに並び、それぞれ違うキーでハッピーバースデーを歌っている"},{n:"mali",f:"flustered",l:"casual",t:"今日が誕生日だって、ここでは誰にも言ってないんです…みんなに迷惑かけたくなくて"},{n:"kati",f:"happy",l:"casual",t:"もう遅いよ。バナナケーキ、昼から買ってあるんだから！"}],
   y2:[{n:"nar",t:"またマリの誕生日。今年はお母さんがジムのみんなにカオトムマットを二箱送ってくれた"},{n:"mali",f:"happy",l:"casual",t:G=>`${CALL(G,"mali")}、今年はマリが自分でみんなに誕生日だって言いました！…だってここはもう家だから`}]},
 rin:{bg:"camp",y1:[{n:"nar",t:"リンはいつもの日と同じように、一人で統計表を埋めている"},{n:"kati",f:"surprised",l:"casual",t:"（小声で）今日はリン先輩の誕生日なんです。申込書で見たんですけど、先輩何も言わなくて"},{n:"rin",f:"flustered",l:"casual",t:"…誕生日は三百六十五日のうちの一日にすぎません。統計的有意性はありません"}],
   y2:[{n:"nar",t:"またリンの誕生日。今年は彼女が自分でケーキをテーブルに置いた。「知らないふり禁止」と書いた札をつけて"},{n:"rin",f:"flustered",l:"casual",t:"…去年あなたたちのせいで私のデータが変わりました。誕生日に有意性が出てきたんです"}]},
 /* v1.91.563: once they live with us their birthdays had vanished — only the message to a rival existed */
 ploy:{bg:"kitchen",y1:[{n:"nar",t:"1月1日。ジムのみんなは、まだ年越しの皿を片づけている。テーブルの上に、「あけましておめでとう」とは書かれていない小さなケーキがあった"},{n:"ploy",f:"surprised",l:"casual",t:"…このケーキ、「プロイ」って書いてあるの？今日はいつも、みんな新年のお祝いばかりで、思い出してくれる人なんてほとんどいないのに"},{n:"kati",f:"happy",l:"casual",t:"先輩が引っ越してきた日から、ちゃんとメモしてました！お正月はみんなのものですけど、このケーキは先輩だけのものです"}],
   y2:[{n:"nar",t:"また元日が来た。テーブルにはケーキが二つ。大きいほうには「新年」、小さいほうには「プロイ」と書いてある …プロイは、まだ誰も起きていないうちからそこに座っていた"},{n:"ploy",f:"flustered",l:"casual",t:"…ケーキを待ってたわけじゃないよ。早起きはいつものこと"}]},
 fah:{bg:"camp_night",y1:[{n:"nar",t:"10月31日の夜。銀髪の魔女に仮装したファーが、ジムの前で土曜クラスの子どもたちにアメを配っている。帽子には「今日は誕生日。忘れるの禁止」という紙が貼ってある"},{n:"fah",f:"happy",l:"casual",t:"子どものころは、みんなハロウィンパーティーに行っちゃって、ファーの誕生日には誰も来なかったの。だから今年は先に貼り紙しといた！"},{n:"nar",t:"ファーのおばあちゃんが、焼きソーセージのお盆を持ってジムの門をくぐってきた。ロウソクが一本立っている。その後ろを、ジムのみんなが懐中電灯を持って一列でついてくる"},{n:"fah",f:"flustered",l:"casual",t:"おばあちゃん！？…誰が迎えに行ったの …見ないでよ！ソーセージの煙が目に入っただけなんだから！"}],
   y2:[{n:"nar",t:"今年もハロウィン。ジムじゅうが仮装して、クルー・デーンは昼からネコ耳をつけられている。なのにファーは普通のTシャツで出てきた"},{n:"fah",f:"flustered",l:"casual",t:"…今年はお化けの格好で人のパーティーに行かなくていいんだもん。パーティーは、ファーの家でやってるんだから"}]}};
const BDAY_GIFT_LINE={kati:["去年のプレゼント、今も毎日使ってますよ","去年のパーティーすごく楽しかったです。今年はもっと長くろうそくを吹かせてください！","去年のお祝いの言葉、全部覚えてます"],
 mali:["去年のプレゼント、毎日ジャスミンの横に置いてるんです","去年はみんなの歌声が大きすぎて隣の犬が遠吠えしてましたね。今でも笑っちゃいます","去年あなたのお祝いの言葉はすごく短かったけど、ノートに書いておきましたよ"],
 rin:["去年のプレゼント、毎日使っています。使用率100%です","去年のパーティーは基準値を超える音量でした…でも気に入りました","去年のお祝いの言葉は、「大切」フォルダに保存してあります"],
 ploy:["去年もらったもの、まだグローブのバッグに入ってる。一度も出してない","去年はにぎやかすぎて、花火がまた上がったのかと思った …今年はもっとうるさくてもいいよ","去年もらった言葉、紙に書いて本のしおりにしてる …どの本かは内緒"],
 fah:["去年のプレゼントは特別な箱にしまってあるよ …箱がちょっと寂しがってるけど。言ってみただけ","去年は歌がうるさすぎて、隣のおばさんがアメをもらいに来たよね。今年はもっと大きな声で！","去年のお祝いの言葉、覚えようとしたわけじゃないんだからね！勝手に頭に残ってるだけ！"]};
const BDAY_RE={ploy:["…自分で選んでくれたの？わかるよ。こんなふうに誰かが選んでくれたの、ずいぶん久しぶり","…ありがとう。今年は「あけましておめでとう」より先に、「誕生日おめでとう」を言ってもらえた"],
 fah:["自分で選んだの、マジで！？…べ、別にそこまで嬉しくないんだからね！枕の横に置くだけだし！","…もう一回言ってくれる？今の、聞き取れなかったの。ほ、本当に聞き取れなかったんだからね！"]};
const bdayChoice=id=>({choice:[
  {t:"心をこめて選んだプレゼント（฿800）",fx:G=>{G.cash-=800;add(G,id,"bond",8);add(G,id,"trust",2);(G.bday=G.bday||{})[id]={y:yr(G),c:0};},then:[{n:id,f:"flustered",l:"casual",t:BDAY_RE[id]?BDAY_RE[id][0]:"…自分で選んでくれたんですか。すごくうれしいです"}]},
  {t:"ジム全員でパーティーを開く（฿2,000・全員の士気 +6）",fx:G=>{G.cash-=2000;add(G,id,"bond",5);R_ALL(G,f=>{f.morale=Math.min(100,f.morale+6);});(G.bday=G.bday||{})[id]={y:yr(G),c:1};},then:[{n:"nar",t:"その夜、シリチャイジムは遅くまで明かりがつき、ハッピーバースデーの歌声が市場まで響いた"}]},
  {t:"心からお祝いする",fx:G=>{add(G,id,"bond",3);(G.bday=G.bday||{})[id]={y:yr(G),c:2};},then:[{n:id,f:"happy",l:"casual",t:BDAY_RE[id]?BDAY_RE[id][1]:"ありがとうございます…これで本当に十分です"}]}]});
for(const id of Object.keys(BDAY_CAMP)){const B=BDAY_CAMP[id];
  const rv=id==="ploy"||id==="fah";/* they also have the message to a rival (bday_ploy / bday_fah), so the scene in camp needs its own name */
  EVENTS.push({id:"bday_"+id+(rv?"_in":""),annual:true,pri:1,look:"casual",bg:B.bg,when:G=>{const w=bdayWeek(id);return w>0&&G.week>=w&&G.week<=w+1&&inCamp(G,id)&&!isAway(G,id)&&!(rv&&(G.seenY||{})["bday_"+id]===yr(G));},steps:[
    {inject:G=>{const last=G.bday&&G.bday[id];const lines=last&&last.y<yr(G)?B.y2.concat([{n:id,f:"happy",l:"casual",t:BDAY_GIFT_LINE[id][last.c]}]):B.y1;return lines.concat([bdayChoice(id)]);}}]});}
// rivals: a short message on their birthday
const BDAY_RIVAL={ploy:{t:"一月一日。みんな新年を祝っていて、プロイの誕生日でもあることを覚えている人は誰もいない",reply:["…どうして知ってるの。誰も覚えてたことないのに。みんなお正月で忙しいから…ありがとう","ケーキ？黄金虎に送ってきたの？…後輩たちに全部取られちゃうよ。でも、ありがとう"]},
 fah:{t:"十月三十一日、ハロウィンの夜はファーの誕生日。彼女のストーリーは吸血鬼に扮した自分の写真でいっぱいだ",reply:["なに！？敵のジムのマネージャーから誕生日メッセージ！？…別にうれしくないし！ただ…スクショしとくだけ","かぼちゃのケーキ！ファー一人で全部食べる！…感動してないから。全っ然してないから"]}};
for(const id of Object.keys(BDAY_RIVAL)){const B=BDAY_RIVAL[id];
  EVENTS.push({id:"bday_"+id,annual:true,pri:1,look:"casual",bg:"night",when:G=>{const w=bdayWeek(id);return w>0&&G.week>=w&&G.week<=w+1&&G.F[id]&&G.F[id].met&&!inCamp(G,id);},steps:[
    {n:"nar",t:B.t},
    {choice:[{t:"お祝いのメッセージを送る",fx:G=>{add(G,id,"bond",3);},then:[{n:id,f:"flustered",l:"casual",t:B.reply[0]}]},
      {t:"ケーキを送る（฿600）",fx:G=>{G.cash-=600;add(G,id,"bond",6);},then:[{n:id,f:"happy",l:"casual",t:B.reply[1]}]},
      {t:"（何も送らない）",fx:G=>{}}]}]});}
// v1.60: longer festival nights — every girl in camp gets a moment, pets join in, each festival ends on a quiet beat
const FIN=(G,id)=>inCamp(G,id);
const petOf=(G,k)=>(G.pets||[]).find(p=>p.k===k);
const festTop=G=>roster(G).filter(f=>f.canon).slice().sort((x,y)=>(y.bond||0)-(x.bond||0))[0]||roster(G)[0];
EVENTS.push(
 {id:"fest_newyear",annual:true,pri:1,look:"casual",bg:"market",when:annualWhen(32,G=>roster(G).length>0),steps:[
  {inject:G=>{const S=[],y=yr(G),T=festTop(G);
   S.push({n:"nar",t:y===1?"十二月三十一日の午後遅く。ワローロット市場は路地じゅう人でぎっしり。ジムのみんなで、年越しのお祝いの買い出しに押しかけた":`また十二月三十一日。ワローロット市場は相変わらずの人混みだが、今年はシリチャイジムの面々が行列をなしてやってきた。みんなでの買い出しも、もう ${y} 年目だ`});
   if(FIN(G,"kati"))S.push({n:"kati",f:"happy",l:"casual",t:"サイウア、ケープムー、ナムプリックヌム…このセット、毎年お父さんのためにお坊さんにお供えしてるんです。お父さんの好物ばかり"});
   if(FIN(G,"mali"))S.push({n:"mali",f:"happy",l:"casual",t:"マネージャー、このニワトリの風船！ジムの前に結びましょうよ。全然高くないです、たった二十バーツです～"});
   if(FIN(G,"rin"))S.push({n:"rin",f:"pout",l:"casual",t:"…リストを書いてきました。十二品です。今カートには二十七品あります。誰がニワトリの風船を入れたんですか"});
   if(FIN(G,"fah"))S.push({n:"fah",f:"flustered",l:"casual",t:"花火！花火がなきゃ！ファーが買ったのは…三袋だけ。多くないでしょ！"});
   if(FIN(G,"ploy"))S.push({n:"ploy",f:"happy",l:"casual",t:"ファー、二袋返してきて…残りの一袋は私が持つ。そのほうが安全"});
   S.push({n:"nar",bg:"camp_night",t:"その夜、ジムの広場は宴会場になった。真ん中にはチムチュムの鍋。クルー・デーンはチャイじいさんの古い椅子を運んできて上座に置いた。誰も座らない"});
   S.push({n:"coach",t:"この椅子にはじいさんが毎年大晦日に座ってた…ここに置いておこう。あの人も一緒に祝えるようにな"});
   const dog=petOf(G,"dog"),cat=petOf(G,"cat"),roo=petOf(G,"rooster");
   if(dog)S.push({n:"nar",t:`${dog.name}はチムチュムの鍋のそばを一歩も離れず、しっぽで掃いて広場の半分がきれいになった`});
   if(cat)S.push({n:"nar",t:`${cat.name}はみんなの目の前で肉団子を一つ盗み、何食わぬ顔でチャイじいさんの椅子に座って食べた`});
   if(roo)S.push({n:"nar",t:`${roo.name}は夜九時に鳴いた。新年が来たと言いたいらしいが、まだ三時間ある`});
   S.push({n:"nar",t:"夜十時過ぎ、みんなで輪になってこの一年の話をした。誰かが、来年やりたいことを一人一つずつ言おうと提案した"});
   if(FIN(G,"kati"))S.push({n:"kati",f:"flustered",l:"casual",t:y===1?"県大会のチャンピオンベルトをおじいちゃんの写真の前に置きたいです…それから、ジムにもっと人が増えてほしいです":"去年よりもっと遠くまで戦いたいです…それから、みんながここに今と同じようにそろっていてほしいです"});
   if(FIN(G,"mali"))S.push({n:"mali",f:"happy",l:"casual",t:"お母さんに一度試合を見に来てほしいです！マリがどれだけ高く蹴れるようになったか、まだ見たことないんです"});
   if(FIN(G,"rin"))S.push({n:"rin",f:"flustered",l:"casual",t:"3ラウンド目に全員のガードが下がる率を二十パーセント下げたいです…それと、一度海に行きたいです。後半はメモしなくていいです"});
   if(FIN(G,"fah"))S.push({n:"fah",f:"happy",l:"casual",t:"ファー流の戦いを国じゅうに見せてやる！それと…毎週、いつものカオソーイの店でみんなと食べたい"});
   if(FIN(G,"ploy"))S.push({n:"ploy",f:"sad",l:"casual",t:"一年くらい、天才じゃなくていい暮らしをしてみたい…ここなら、できそう"});
   S.push({n:"coach",t:"ワシは来年、誰の膝も壊れず、誰の手首も折れなければそれでいい。あとはお前たちが自分でできる"});
   S.push({n:"nar",bg:"newyear",t:"十一時五十分、みんなでトタン屋根に登った。チェンマイの街の灯りが遠くできらめき、背後のドイ・ステープは真っ暗だ"});
   S.push({n:T.id,f:"happy",l:"casual",t:"十！九！八！…三！二！一！ハッピーニューイヤー！"});
   S.push({n:"nar",t:"街から上がった花火が、金色の花となって空いっぱいに咲いた"+(FIN(G,"fah")?" 一方、ファーの花火三袋は一発しか火がつかなかったが、路地で一番大きな音を立てた":"")});
   if(dog)S.push({n:"nar",t:`${dog.name}は最初の一発でクルー・デーンのベッドの下にもぐりこみ、朝まで出てこなかった`});
   S.push({choice:[{t:"みんながケガしませんようにと願う（全員の士気 +5）",fx:G2=>R_ALL(G2,f=>{f.morale=Math.min(100,f.morale+5);})},
     {t:`願いをかける：${T.name}の夢が叶いますように（親密度 +）`,fx:G2=>add(G2,T.id,"bond",5),then:[{n:T.id,f:"flustered",l:"casual",t:`…さっき${CALL(G,T.id)}わたしのことをお願いしてくれましたよね。聞こえましたよ、ありがとうございます`}]}]});
   S.push({n:"nar",t:"夜中の一時。みんなもう眠ってしまい、残ったのはあなたと"+T.name+"だけ。まだ屋根の上に座っている"});
   S.push({n:T.id,f:"happy",l:"casual",t:y===1?"去年の今ごろは、まだ会えるなんて知りませんでした、"+CALL(G,T.id)+" …来年もよろしくお願いしますね":"一緒にカウントダウンして、もう "+y+" 年ですね…来年も隣の席、予約しておきます"});
   S.push({fx:G2=>{G2.flags.fc_ny=(G2.flags.fc_ny||0)+1;}});
   return S;}}]},
 {id:"fest_krathong",annual:true,pri:1,look:"casual",bg:"camp",when:annualWhen(26,G=>yr(G)>=2&&roster(G).length>0),steps:[
  {inject:G=>{const S=[],T=festTop(G);
   S.push({n:"nar",t:"またイーペンの日。その午後、ジムの広場はバナナの葉、バナナの幹、マリーゴールド、線香とろうそくでいっぱいになった。クルー・デーンは、今年はクラトンを買うのは禁止、自分で作れと宣言した"});
   S.push({n:"coach",t:"チャイじいさんの時代は、毎年ジム全員でバナナの葉を折った。ボクサーなら花びらくらい折れなきゃいかん。でなきゃバンテージもきれいに巻けん"});
   if(FIN(G,"kati"))S.push({n:"kati",f:"happy",l:"casual",t:"わたしはバラの花びら八段で折ってます…八段目が毎年取れちゃうんです"});
   if(FIN(G,"mali"))S.push({n:"mali",f:"happy",l:"casual",t:"わたしの、花が多すぎますか…浮かぶ前に沈みそうです、うう"});
   if(FIN(G,"rin"))S.push({n:"rin",f:"pout",l:"casual",t:"私のはパンでできています。魚が食べられて、三時間で分解されます…そんな目で見ないでください、これはこれできれいなんです"});
   if(FIN(G,"fah"))S.push({n:"fah",f:"flustered",l:"casual",t:"ファーのクラトンがジムで一番大きい！…バナナの幹を半分使っちゃった。浮くかわかんないけど、きれいなのは確か！"});
   if(FIN(G,"ploy"))S.push({n:"ploy",f:"happy",l:"casual",t:"…（プロイはどの段も花びらがきれいにそろったクラトンを黙ってテーブルに置き、マリのを直すのを手伝い始めた）"});
   const cat=petOf(G,"cat"),tur=petOf(G,"turtle");
   if(cat)S.push({n:"nar",t:`${cat.name}はマリーゴールドの山の上に寝そべって動かず、その周りでクラトンを折るはめになった`});
   S.push({n:"nar",bg:"river",t:"日暮れ、ジムのみんなでピン川へ歩いていった。川は何千ものろうそくの明かりで帯のように輝き、イーペンのコームローイ（天灯）がゆっくりとチェンマイの空いっぱいに昇っていく"});
   if(tur)S.push({n:"nar",t:`誰かが${tur.name}を抱いて連れてきた。首を伸ばして、流れていくクラトンを長いこと見つめている。お寺の川辺のカメだったころを思い出したみたいに`});
   if(FIN(G,"fah"))S.push({n:"fah",f:"surprised",l:"casual",t:"浮いた！浮いた！…あれ、傾いた！傾いてる！誰か助けて！"});
   if(FIN(G,"rin"))S.push({n:"rin",f:"happy",l:"casual",t:"魚が私のを食べに来ました…三匹、いえ五匹。役に立つと言いましたよね"});
   if(FIN(G,"mali"))S.push({n:"mali",f:"happy",l:"casual",t:"お母さんの疲れが取れますように…今年は去年より多く仕送りできたんですよ"});
   if(FIN(G,"kati"))S.push({n:"kati",f:"pout",l:"casual",t:"八段目がまた取れちゃいました…今年もだめでした。この段はもうあきらめます"});
   S.push({n:"coach",t:"さあ、ジム全員で一斉に天灯を上げるぞ。じいさんに何か届けたいやつは、今のうちに託せ"});
   S.push({n:"nar",t:"紙の天灯がみんなの手から一斉に昇り、少しずつ小さくなって、何百もの星の中の一つになった"});
   S.push({n:T.id,f:"flustered",l:"casual",t:`${CALL(G,T.id)}、去年何をお願いしたか覚えてますか…今年も同じお願いをしますね`});
   S.push({choice:[{t:"二人でもう一つ天灯を上げる",fx:G2=>add(G2,T.id,"bond",6),then:[{n:"nar",t:"二つ目の天灯が一つ目を追って昇っていく。二組の手は、最後の一秒まで天灯の縁をつかんでいた"},{n:T.id,f:"happy",l:"casual",t:"…何をお願いしたかは言わなくていいです。わたし、当てられますから"}]},
     {t:"ジム全員で、チャイじいさんのためにもう一つ天灯を上げる（全員の士気 +4）",fx:G2=>R_ALL(G2,x=>{x.morale=Math.min(100,x.morale+4);}),then:[{n:"coach",t:"…ありがとな、マネージャー。じいさんもきっと喜んでる"}]}]});
   S.push({n:"nar",bg:"night",t:"夜十時、ジムへ歩いて帰る。花火の音がまだときどき聞こえる。みんなゆっくり歩いている。誰もこの夜を終わらせたくないみたいに"});
   S.push({fx:G2=>{G2.flags.fc_kt=(G2.flags.fc_kt||0)+1;}});
   return S;}}]},
 {id:"fest_songkran",annual:true,pri:1,look:"casual",bg:"temple",when:annualWhen(47,G=>yr(G)>=2&&roster(G).length>0),steps:[
  {inject:G=>{const S=[],y=yr(G),T=festTop(G);
   S.push({n:"nar",t:"またソンクラーン。十三日の朝、ジムのみんなは花柄のシャツを着て、まずお寺で功徳を積み、砂の仏塔を一列に作った"});
   if(FIN(G,"rin"))S.push({n:"rin",f:"happy",l:"casual",t:"私の砂の仏塔は高さ42センチ、構造は最も頑丈です…ファーのはもう二回崩れました"});
   if(FIN(G,"fah"))S.push({n:"fah",f:"angry",l:"casual",t:"自分で崩れたんじゃない！犬がぶつかったの！…そうでしょ、犬？"});
   S.push({n:"nar",bg:"songkran",t:"ジムに戻ると、みんな一列に並んでクルー・デーンに水をかけて敬意を表した。マネージャーは列の一番前だ"});
   S.push({n:"coach",t:G2=>`このジムは、このマネージャーと ${yr(G2)} 年やってきた…来年も、その次も、ずっと続いていってほしい`});
   if(FIN(G,"kati"))S.push({n:"kati",f:"sad",l:"casual",t:"（カティは誰よりもゆっくり水をかけた）クルー、…ずっとうちのジムにいてくれて、ありがとうございます"});
   if(FIN(G,"ploy"))S.push({n:"ploy",f:"happy",l:"casual",t:"クルー・デーン、失礼します…黄金虎にいたころは、こうやって師匠に水をかけたことなんて一度もなかった"});
   S.push({n:"nar",t:"最後の鉢の水がクルー・デーンの手から乾かないうちに、誰かがカティの背中に水をかけ、水かけ合戦がすぐに始まった"});
   if(FIN(G,"fah"))S.push({n:"fah",f:"happy",l:"casual",t:"三連射の新型水鉄砲！射程十メートル！当たっても怒るの禁止ね！"});
   if(FIN(G,"rin"))S.push({n:"rin",f:"happy",l:"casual",t:"私のチームは氷の入ったバケツを確保しました。うちのチームの人はサンドバッグの後ろに立ってください。これは遊びではありません、戦略です"});
   if(FIN(G,"mali"))S.push({n:"mali",f:"happy",l:"casual",t:"ディンソーポーン（白い泥）ですよ～。マネージャー、ちょっと塗らせてください…ほっぺにちょっとだけ、ここにもちょっと…あとちょっと～"});
   if(FIN(G,"ploy"))S.push({n:"ploy",f:"angry",l:"casual",t:"ファー！顔を狙わないで！…オーケー、いいよ。そういう遊び方がしたいなら、私も本気出す"});
   if(FIN(G,"kati"))S.push({n:"kati",f:"surprised",l:"casual",t:"冷たーーい！誰がバケツに氷入れたの！リン先輩でしょ！"});
   const dog=petOf(G,"dog"),roo=petOf(G,"rooster");
   if(dog)S.push({n:"nar",t:`${dog.name}は水鉄砲の水を追いかけてかぶりつき、人生で一番幸せそうに走り回って、ジムの誰よりもびしょ濡れになった`});
   if(roo)S.push({n:"nar",t:`${roo.name}はジムの屋根の上に避難して、人間が理解できない鶏の目で見下ろしている`});
   S.push({n:"coach",t:"サンドバッグを濡らしたやつは、明日自分で干せよ！…おい、誰だワシに水かけたのは！"});
   S.push({choice:[{t:"チームに入る："+T.name+"（親密度 +）",fx:G2=>add(G2,T.id,"bond",5),then:[{n:T.id,f:"happy",l:"casual",t:"やった！"+CALL(G,T.id)+"わたしの後ろにいてくださいね、わたしが守ります…あれ、なんでわたしだけ当たってるの！"}]},
     {t:"ハーフタイムを宣言して、みんなにカオチェーを配る（全員の士気 +3）",fx:G2=>R_ALL(G2,x=>{x.morale=Math.min(100,x.morale+3);}),then:[{n:"nar",t:"冷たいカオチェーと揚げたルークカピで、戦争はちょうど十五分止まり、それから第二ラウンドが始まった"}]}]});
   S.push({n:"nar",bg:"night",t:"その夕方、みんなジムの前に座って体を乾かした。濡れた花柄のシャツが物干しに並ぶ。練習の話をする人は一人もいなかった"});
   S.push({n:T.id,f:"happy",l:"casual",t:"来年もソンクラーンしましょうね…その次も、そのまた次も"});
   S.push({fx:G2=>{R_ALL(G2,f=>{f.morale=Math.min(100,f.morale+6);f.fatigue=Math.max(0,f.fatigue-8);});G2.flags.fc_sk=(G2.flags.fc_sk||0)+1;}},{n:"nar",t:"（全員の士気 +6・疲労 −8）"});
   return S;}}]});

// v1.50: a new year opens — ties last year's result, the debt and the rivals into the fresh start
function lastYear(G){const t=(G.titles||[]).slice(-1)[0];return t||null;}
EVENTS.push({id:"year_open",annual:true,pri:1,look:"casual",bg:"camp",when:G=>(G.season||1)>=2&&G.week<=2,steps:[
 {inject:G=>{const y=G.season,L=lastYear(G),res=(L&&L.res)||[],champ=res.filter(r=>r.c==="gold"),fin=res.filter(r=>r.c==="green"),k=inCamp(G,"kati")?"kati":(roster(G)[0]||{}).id;
  const out=[{n:"nar",t:`シリチャイジムのシーズン ${y} の始まり。ジムの看板はまた塗り直され、去年の写真はまだ入口に飾られている`},
   {n:"coach",t:champ.length?`去年うちは県大会を制した。今年はどのジムもうちを狙ってくる。古株も新顔もな。一試合たりとも油断するな`
     :fin.length?"去年は決勝まで行って、あと一歩で逃した。今年こそたどり着くぞ":"去年はまだ夢に届かなかった。県大会がまた始まる。地区大会から出直しだ"},
   {n:"coach",t:"もう一つ。噂じゃ、ほかのジムはオフシーズンもずっと厳しく練習してたらしい。今年のライバルはみんな強くなってるぞ"}];
  if(k)out.push({n:k,f:"happy",l:"casual",t:`${CALL(G,k)}、${y===2?"一年になりますね、":`もう ${y-1} 年になりますね、`}あなたがここに来てから…銀行から借金の取り立てに来た人だと思った初日のこと、まだ覚えてます`});
  if(G.F.ploy&&G.F.ploy.met&&!inCamp(G,"ploy"))out.push({n:"ploy",f:"angry",l:"fight",t:champ.length?"今年、県のベルトは黄金虎に戻ってくる。覚えとけ":"新しい年だ。シリチャイジムは少しは成長するのかな。そのうちわかるさ"});
  out.push({choice:[{t:"今年はみんながケガしなければそれでいい（全員の士気 +5）",fx:G2=>R_ALL(G2,f=>{f.morale=Math.min(100,f.morale+5);})},
   {t:"今年の目標はチャンピオンだ（全員の士気 +8・疲労 +5）",fx:G2=>R_ALL(G2,f=>{f.morale=Math.min(100,f.morale+8);f.fatigue=Math.min(100,f.fatigue+5);})}]});
  return out;}}]});

// ===== v1.51: camp pets — each joins through a small story, then has a moment with one of the girls =====
const hasPet=(G,k)=>(G.pets||[]).some(p=>p.k===k);
const petName=(G,k)=>{const p=(G.pets||[]).find(x=>x.k===k);return p?p.name:PETS[k].name;};
/* v1.91.206 (Man: who is "Jao Khiao"? — players name their pets, so a scene's first mention says what the pet is) */
const PET_TAG={cat:"ジムの茶トラ猫",dog:"ジムの犬",rooster:"ジムの闘鶏",turtle:"ジムのカメ",otter:"ジムのカワウソ"};
const petIntro=(G,k)=>`${petName(G,k)} ${PET_TAG[k]||PETS[k].name} `;
function adoptPet(G,k,name,fav){G.pets=G.pets||[];if(hasPet(G,k))return;G.pets.push({k,name:name||PET_NAMES[k][0],joy:60,wk:-1,fav,since:G.week+((G.season||1)-1)*52});}
const nameChoice=(k,fav,then)=>({choice:PET_NAMES[k].map(n=>({t:`名前は「${n}"`,fx:G=>adoptPet(G,k,n,fav),then})).concat([{t:"自分で名前をつける…",fx:G=>{adoptPet(G,k,null,fav);UI.petName=(G.pets.length-1);},then}])});
const petAge=(G,k)=>{const p=(G.pets||[]).find(x=>x.k===k);return p?G.week+((G.season||1)-1)*52-p.since:0;};
const favOr=(G,id)=>inCamp(G,id)?id:"kati";
/* v1.62: adoptions jump the queue on late saves, one new pet every few weeks */
const petGate=G=>!["pet_cat","pet_dog","pet_rooster","pet_turtle"].some(id=>G.seen[id]&&G.seenAbs&&G.seenAbs[id]!=null&&gameWeek(G)-G.seenAbs[id]>=0&&gameWeek(G)-G.seenAbs[id]<3);/* one new pet every 3 weeks at most */
EVENTS.push(
 {id:"pet_cat",look:"casual",bg:"night",pri:2,when:G=>G.week>=3&&petGate(G),steps:[
  {n:"nar",t:"土砂降りの夜、ジムの門が開き、カティがびしょ濡れで駆けこんできた。腕には、彼女よりもっと濡れた太った茶トラ猫を抱えている"},
  {n:"kati",f:"flustered",l:"casual",t:"お寺の裏の茶トラ猫です！東屋の屋根が、ちょうどこの子の寝床のところで壊れちゃって…ヌンとわたし、この子が子猫のころから毎晩こっそりごはんをあげてたんです"},
  {n:"coach",t:"うちのジムは人を養うのもやっとなのに、猫まで…（でもクルーの手はもうタオルを取って猫を拭いていた）"},
  {n:"kati",f:"happy",l:"casual",t:G=>`${CALL(G,"kati")}、この子もここにいさせてください。名前をつけてあげて！`},
  nameChoice("cat","kati",[{n:"nar",t:"茶トラ猫はみんなに水を振りかけ、それからサンドバッグの上に寝そべった。最初からジムの主だったみたいに"}])]},
 {id:"pet_dog",look:"casual",bg:"camp",pri:2,when:G=>G.week>=9&&petGate(G),steps:[
  {n:"nar",t:"三日前から、背中に毛の筋があるタイ犬がジムの門の前で寝泊まりしている。吠えもせず、何もねだらず、ただ朝のランニングに出る選手たちについて走る"},
  {inject:G=>inCamp(G,"mali")?[{n:"mali",f:"flustered",l:"train",t:"わ、わたし犬が怖いんです…子どものころ田んぼでかまれて。でもこの子…毎朝スピードを落として、わたしを待ってくれるんです"},{n:"kati",f:"happy",l:"train",t:"ほらね、この子はマリを選んだんだよ"}]
    :[{n:"kati",f:"happy",l:"train",t:"毎朝、橋までわたしについて走ってくるんです。タダのランニングコーチみたいに"}]},
  {n:"coach",t:"リッジバックは闘士の犬種だ。ムエタイジムにはぴったりだな"},
  {inject:G=>[nameChoice("dog",favOr(G,"mali"),[{n:"nar",t:"新しい犬は三回ぐるぐる回って、いつもの門の前に寝そべった。今度は赤い首輪をつけている"}])]}]},
 {id:"pet_rooster",look:"casual",bg:"camp",pri:2,when:G=>G.week>=18&&petGate(G),steps:[
  {n:"nar",t:"市場のはずれの闘鶏場のおじさんが、木のかごをジムの前に置いた。中には、緑に光る長い尾の闘鶏。片方の目に傷跡がある"},
  {n:"npc",who:"闘鶏のおじさん",t:"こいつは最後の試合で負けちまった。うちで飼っててももう誰も見ねえ…闘士は闘士と一緒にいるべきだ。このジムに頼むよ"},
  {n:"kati",f:"surprised",l:"casual",t:"わたしと戦いたいって顔でにらんでます！"},
  nameChoice("rooster","kati",[{n:"nar",t:"翌朝、四時ちょうど。ジムの闘鶏が高らかに鳴き、みんな飛び起きた…このジムにもう目覚まし時計はいらない"}])]},
 {id:"pet_turtle",look:"casual",bg:"camp",pri:2,when:G=>G.week>=30&&petGate(G),steps:[
  {inject:G=>{const w=favOr(G,"rin");return [
   {n:"nar",t:"仏日の朝市。放生用のカメが売られていたが、一匹だけ甲羅に長いひびが入っていて、誰も選ばない"},
   w==="rin"?{n:"rin",f:"flustered",l:"casual",t:"放すために買ったんです。でもこんなに甲羅にひびがあると、放しても生存率は三十パーセント未満です…治るまで、ジムの裏のたらいで飼ってもいいですか"}
     :{n:"kati",f:"sad",l:"casual",t:"放すつもりで買ったんですけど、甲羅にひびが入ってて、放しても生きられないと思うんです…しばらく飼わせてください"},
   nameChoice("turtle",w,[{n:"nar",t:"新しいカメはゆっくり首を出してジムを眺め、また引っこめた。ここが安全か、まだ確信がないらしい"}])];}}]},
 // a moment with each pet
 {id:"petx_cat_rin",look:"casual",bg:"camp",when:G=>hasPet(G,"cat")&&inCamp(G,"rin")&&petAge(G,"cat")>=4,steps:[
  {n:"nar",t:G=>`夜中の一時、水を飲みに下りてくると、リンが冷蔵庫の前にしゃがんで、${petIntro(G,"cat")}にプラートゥーを一切れずつ食べさせていた`},
  {n:"rin",f:"flustered",l:"casual",t:G=>`…思ってるのと違いますよ。私はただ${petName(G,"cat")}の体重を毎週記録しているだけです。今月三百グラム増えました…その一部は私のせいかもしれません`},
  {choice:[{t:"（隣に座って一緒に食べさせる）",fx:G=>{add(G,"rin","bond",5);},then:[{n:"rin",f:"happy",l:"casual",t:"…じゃあ、責任は半分ずつにしましょう"}]},
   {t:"こっそり優しいんだねとからかう",fx:G=>{add(G,"rin","bond",3);add(G,"rin","morale",4);},then:[{n:"rin",f:"flustered",l:"casual",t:"だ、誰にも言わないでください！特にカティには！"}]}]}]},
 {id:"petx_dog_mali",look:"casual",bg:"camp",when:G=>hasPet(G,"dog")&&inCamp(G,"mali")&&petAge(G,"dog")>=5,steps:[
  {n:"nar",t:G=>`ある夕方、近所の子どもたちがジムの前でマリのかばんを取ってからかった。${petIntro(G,"dog")}が飛び出して立ちはだかり、一声吠えると、子どもたちは散り散りに逃げていった`},
  {n:"mali",f:"flustered",l:"casual",t:G=>`${petName(G,"dog")}…わたしを守ってくれたの？あなたのこと、あんなに怖がってたのに`},
  {n:"nar",t:"マリがおそるおそる手を伸ばすと、リッジバックは頭をそっと手のひらに押しつけてきた"},
  {fx:G=>{add(G,"mali","bond",3);add(G,"mali","morale",8);}},{n:"mali",f:"happy",l:"casual",t:"これからは一緒に朝走ろうね。わたし、もう遅れないから！"}]},
 {id:"petx_rooster_kati",look:"train",bg:"gym",when:G=>hasPet(G,"rooster")&&inCamp(G,"kati")&&petAge(G,"rooster")>=3,steps:[
  {n:"nar",t:G=>`朝四時、${petIntro(G,"rooster")}がカティの部屋の前で高らかに鳴いた。これで十日連続`},
  {n:"kati",f:"angry",l:"train",t:G=>`${petName(G,"rooster")}！！！今日は休みなの！…わかったわかった、起きた。練習すればいいんでしょ`},
  {n:"nar",t:"三十分後、カティはたった一つの明かりの下で一人サンドバッグを蹴っていた。闘鶏はリングのロープにとまって、じっと見守っている"},
  {choice:[{t:"（下りていってミットを持つ）",fx:G=>{add(G,"kati","bond",4);add(G,"kati","morale",5);},then:[{n:"kati",f:"happy",l:"train",t:"マネージャーも起こされたんですか、あはは。じゃあ一緒に朝四時チームになりましょう！"}]},
   {t:"（闘鶏の相棒と練習させておく）",fx:G=>{add(G,"kati","morale",6);G.F.kati.fatigue=Math.max(0,G.F.kati.fatigue-3);},then:[{n:"nar",t:"サンドバッグの音と鶏の鳴き声が、空が白むまで交互に響いた"}]}]}]},
 {id:"petx_turtle_fah",look:"casual",bg:"camp",when:G=>hasPet(G,"turtle")&&G.F.fah&&G.F.fah.met&&!inCamp(G,"fah")&&petAge(G,"turtle")>=3,steps:[
  {n:"nar",t:"日曜の夕方、帽子を目深にかぶった誰かがジムの裏にしゃがみこみ、空芯菜をカメに差し出して食べさせていた"},
  {n:"fah",f:"surprised",l:"casual",t:"ファーはカメを見に来たんじゃないから！敵のジムを偵察に来たの！…でもカメが空芯菜食べるの、めっちゃかわいい"},
  {choice:[{t:"いつでも会いに来ていいよ",fx:G=>{add(G,"fah","bond",5);},then:[{n:"fah",f:"flustered",l:"casual",t:G=>`…ファーは${petName(G,"turtle")}に会いに来るだけ。ほかの誰かに会いに来るんじゃないから！覚えといて！`}]},
   {t:"捕まえたぞ、スパイ",fx:G=>{add(G,"fah","bond",3);},then:[{n:"fah",f:"angry",l:"casual",t:"捕まってない！わざと見つかってあげたの！…バイバイ！"}]}]}]}
);

// ===== v1.53: year 2 — Fah, Golden Tiger's new Bangkok coach, and the prodigy who replaces her =====
const fahRival=G=>G.F.fah&&G.F.fah.camp==="rival";
EVENTS.push(
 {id:"fah_trainer",look:"casual",bg:"night",when:G=>(G.season||1)>=2&&G.week>=4&&fahRival(G)&&G.F.fah.met,steps:[
  {n:"nar",t:"夜九時、ジムの裏の川べりで、誰かが石を思いきり川に投げつけ、水しぶきを上げている。見覚えのある、くしゃくしゃの銀髪"},
  {n:"fah",f:"angry",l:"casual",t:"黄金虎がバンコクから新しいコーチを雇ったの。名前はクリアンクライ！リングで笑うの禁止、見せ場禁止、勝っても踊るの禁止、ファーでいるの禁止！"},
  {n:"fah",f:"sad",l:"casual",t:"ファーの戦い方は子どものお遊びだって…変わらないなら、自分が育てた新人を代わりに出すって"},
  {choice:[{t:"ファーのスタイルは強みだ。捨てちゃだめだ",fx:G=>{add(G,"fah","bond",5);add(G,"fah","trust",3);},then:[{n:"fah",f:"flustered",l:"casual",t:"…別のジムなのにそんなこと言うなんて。あんたって本当に変わってる"}]},
   {t:"（彼女が吐き出し終えるまで、黙って座って聞く）",fx:G=>{add(G,"fah","trust",6);add(G,"fah","bond",2);},then:[{n:"fah",f:"happy",l:"casual",t:"説教しないでくれてありがと。今日は一日じゅう説教されてたから"}]}]},
  {inject:G=>G.F.fah.bond<40?[{n:"nar",t:"（ファーともっと親しくなれば、この話は先に進むかもしれない）"}]:[]}]},
 /* v1.91.195 (playtest): a long run with the camp's two rivals left out never brought them in — Kru Daeng points the way once, in year 2 */
 {id:"coach_rival_hint",look:"casual",bg:"camp",when:G=>(G.season||1)>=2&&G.week>=24&&G.week<=40&&((G.F.ploy&&G.F.ploy.camp==="rival"&&G.F.ploy.met&&(G.F.ploy.bond||0)<40)||(fahRival(G)&&G.F.fah.met&&(G.F.fah.bond||0)<30)),steps:[
  {n:"coach",t:G=>`${G.player&&G.player.name||"トン"}、ちょっと聞くがな。うちのジムはこれだけの人数だ。いつか何人も同時に試合に出さなきゃならなくなったら、足りるか`},
  {n:"coach",t:"プロイとファーは、今は黄金虎にいる。だが一生同じジムにいるやつなんていない"},
  {n:"coach",t:G=>G.F.ploy&&G.F.ploy.camp==="rival"?"プロイは実戦で自分に勝った相手しか認めん。それに、話を聞く気になるくらい親しくならなきゃだめだ。たまには外に連れ出してやれ":"プロイはもううちにいる。大事にしてやればいい"},
  {n:"coach",t:G=>fahRival(G)?"ファーは口は悪いが、心は硬くない。十分親しくなれば、いつか自分から移りたいと言い出すかもしれん":"ファーはもううちにいる。あいつのことは心配いらん"},
  {n:"coach",t:"誰かを奪ってこいと言ってるんじゃない。ジムの門を閉ざさなければそれでいい"}]},
 {id:"fah_join",pri:4,look:"casual",bg:"camp",when:G=>(G.season||1)>=2&&G.week>=10&&(G.seen.fah_trainer||(G.season||1)>=3)&&fahRival(G)&&((G.F.fah.bond||0)>=40||(G.season||1)>=3)&&absWeek(G)>=((G.flags||{}).fahRetry||0)&&(typeof cupLetJoin!=="function"||cupLetJoin(G)),/* v1.91.256: waits for the District Cup final; from year 3 she comes whatever the closeness */steps:[
  {inject:G=>(G.flags||{}).fahAsk?[{n:"nar",t:"ファーがまたジムの門の前に来た。今度はカバンではなく、イサーンソーセージを二本持っている。"},
   {n:"fah",f:"flustered",l:"casual",t:(G.cup&&G.cup.fahFree)||G.flags.fahFree?"黄金の虎がファーの契約書を破ったよ！…これで一バーツもかからない。どうする？":G.flags.fahAsk==="cash"?"ファーは通りかかっただけ！…で、ファーの移籍金、もう貯まった？":"もう一か月たったよ！…ファーは数えてない。ばあちゃんが数えてたの"},
   {n:"fah",f:"pout",l:"casual",t:"これは君の。深い意味はないよ、買いすぎただけ"}]:[
  {n:"nar",t:"月曜の朝、雨がやんだばかり。ジムの門の前に大きな帆布のかばんが置いてあり、その持ち主が横にしゃがんで、空を見ているふりをしていた"},
  {n:"fah",f:"flustered",l:"casual",t:"ファー、練習から逃げてきたんじゃないよ…今日は朝五時に起きて、雨がやむまで走って、それでやっとここに来る勇気が出たの"},
  {n:"nar",t:"ファーは角が濡れた契約書の封筒を机に置いた。会場じゅうにグローブを掲げて挑んでいたその手が、今はかばんのひもを固く握りしめている"},
  {n:"fah",f:"sad",l:"casual",t:"黄金虎では、ファーは勝たなきゃいけない、カメラに笑わなきゃいけない、疲れたって言っちゃいけない…負けた日は、誰もファーの声なんて聞きたくないみたいだった"},
  {n:"coach",t:"リングの上では戦わなきゃならん。だがリングを降りたら、休める場所があるべきだ。どこを間違えたか指さすやつばかりじゃなくてな"},
  {n:"fah",f:"sad",l:"casual",t:"ファー、まだボクサーでいたいんです、クルー。会場じゅうがどよめくような蹴りを打ちたい…ただ、ジムに帰ったら、ごはん食べたかって聞いてくれる人がいてほしいだけなんです"},
  {n:"nar",t:"ジムの裏のサンドバッグの音が止んだ。ファーは一瞬そちらを振り向き、それから息を吸いこんで、マネージャーをまっすぐ見た"},
  {n:"fah",f:"flustered",l:"casual",t:"ここに空きがあるなら、ファー、やり直させてもらえますか？厳しい練習もできるし、早起きもできるし、皿洗いだってやります…一つだけお願い。ずっと平気なふりをしなくていいようにしてほしいんです"},
  {inject:G=>inCamp(G,"mali")?[{n:"mali",f:"surprised",l:"casual",t:"ファー先輩！？かばん持ってきて…わたしたちと一緒に住むの？"},...((G.cal||[]).some(c=>(c.a==="mali"&&c.b==="fah")||(c.a==="fah"&&c.b==="mali"))?[{n:"mali",f:"pout",l:"casual",t:"でもファー先輩、リングの真ん中でマリを蹴り倒したことあるじゃないですか。マリ、まだ覚えてますよ"},{n:"fah",f:"happy",l:"casual",t:"で、あんたも起き上がって、ファーの目に青あざ作ってやり返したでしょ！おあいこってことで！"}]:[{n:"fah",f:"happy",l:"casual",t:"そうだよ！これからは試合の日を待たなくていいの。毎日ファーと練習できるんだからね！"}])]:[]}]},
  {choice:[
   {t:G=>(G.cup&&G.cup.fahFree)||(G.flags&&G.flags.fahFree)?"ようこそ（黄金虎は契約を解除済み・給料 ฿1,800/週）":"ようこそ（契約の買い取り ฿60,000・給料 ฿1,800/週）",fx:G=>{const free=!!((G.cup&&G.cup.fahFree)||(G.flags&&G.flags.fahFree));if(free||G.cash>=60000){if(!free)G.cash-=60000;joinCamp(G,"fah",1800);makeProdigy(G,"B","fah");if(typeof cupMend==="function")cupMend(G);add(G,"fah","trust",8);G.flags.fahJoinedAbs=absWeek(G);}else{G.flags.fahRetry=absWeek(G)+4;G.flags.fahAsk="cash";G.seen.fah_join=false;}},
    then:[{inject:G=>G.F.fah.camp==="player"?[{n:"fah",f:"happy",l:"casual",t:"本当！？…もう心変わり禁止だからね！ファーはここでもいつものファーでいる。リングで笑うし、勝ったら踊る！"},{n:"fah",f:"flustered",l:"casual",t:"それと部屋の壁を一面ちょうだい。描いた虎の絵を貼るの、もう五十匹以上いるんだから…いつかファー、自分のタイ柄タトゥーの店を開くんだ"},{n:"nar",t:"（ファーがシリチャイジムに入った）"}]
      :[{n:"nar",t:"ファーの契約の買い取り額は ฿60,000 もする。黄金虎はスターを簡単には手放さない。ジムの資金はまだ足りない。ファーは待つと言い、また聞きに来ると約束した"},{n:"fah",f:"pout",l:"casual",t:"大丈夫、ファー待てるから。でもあんまり長くは待たせないでよ！"}]}]},
   {t:"ジムの準備をする時間がほしい",fx:G=>{G.flags.fahRetry=absWeek(G)+6;G.flags.fahAsk="wait";G.seen.fah_join=false;add(G,"fah","trust",2);},then:[{n:"fah",f:"pout",l:"casual",t:"いいよ！別に急いでないし！…一か月したらまた聞きに来るからね"}]}]}]},
 {id:"prodigy_intro",look:"fight",bg:"ring",when:G=>!!(G.prodigy&&G.prodigy.B)&&G.flags.fahJoinedAbs!=null&&absWeek(G)>G.flags.fahJoinedAbs,steps:[
  {n:"nar",t:"郡のリング。黄金虎が新人選手をお披露目した。ファーがしていたのと同じ高い位置で結んだ銀髪、金縁の黒い衣装、感情のない無表情。サンドバッグを蹴って鎖を震わせてみせる"},
  {n:"npc",who:"クラインクライ・コーチ",t:"バイヨック、黄金虎の門下生。一日十時間練習し、笑わず、見せびらかさず、負けない…ジムを捨てた者に、何を失ったか思い知らせてやる"},
  {n:"fah",f:"sad",l:"casual",t:"バイヨック…ファーがあそこにいたころ、あの子は一度も休ませてもらえなかった。ごはんに誘う人も誰もいなかった"},{n:"fah",f:"angry",l:"casual",t:"しかもコーチはファーみたいに髪を銀色に染めさせたんだ！銀髪はファーのものなの！…制服じゃない"},
  {inject:G=>inCamp(G,"mali")?[{n:"mali",f:"angry",l:"train",t:"わたしの新しいライバルってことね…いいよ。楽しまずに戦ってる人には負けないんだから！"}]:[]},
  {n:"nar",t:"（バイヨックがファーに代わってBクラスのトップライバルになった）"}]},
 {id:"fah_settle",look:"casual",bg:"camp",when:G=>inCamp(G,"fah")&&G.flags.fahJoinedAbs!=null&&absWeek(G)>=G.flags.fahJoinedAbs+2,steps:[
  {n:"nar",t:"ファーがシリチャイジムに来て最初の週、ジムの騒がしさが二倍になった"},
  {inject:G=>{const o=[];if(inCamp(G,"mali"))o.push({n:"mali",f:"angry",l:"train",t:"ファー先輩！それマリのタオルです！"},{n:"fah",f:"happy",l:"train",t:"先に取ったもの勝ち！黄金虎のルール！"},{n:"kati",f:"pout",l:"train",t:"ここはシリチャイジムです！"});
   if(hasPet(G,"turtle"))o.push({n:"fah",f:"happy",l:"casual",t:`${petName(G,"turtle")}！ファーもここに住むことになったよ。もうこっそり空芯菜を持ってこなくていいね！`});
   o.push({n:"nar",t:"その午後、ファーはジムの横でおばあちゃんのバイクのネジを締めていた。土曜クラスの子どもたちがぐるりと囲んで見ている"});
   o.push({n:"fah",f:"flustered",l:"casual",t:"…ここじゃ、誰もファーに笑うなって言わない。変なの"});return o;}},
  {choice:[{t:"思いきり笑っていいよ。ここはもう君の家だ",fx:G=>{add(G,"fah","bond",5);add(G,"fah","morale",10);},then:[{n:"fah",f:"happy",l:"casual",t:"じゃあファー、みんながうんざりするくらい笑ってやる！"}]},
   {t:"でもマリのタオルを取るのは禁止ね",fx:G=>{add(G,"fah","bond",3);if(G.F.mali)add(G,"mali","bond",2);},then:[{n:"fah",f:"happy",l:"casual",t:"いいよ～。代わりにカティのを取るから！"}]}]}]}
);

// ===== v1.54: Ploy — hard to win over. Needs bond 60+, at least one official win over her, and year 3 (or year 2 with bond 70+) =====
const ployRival=G=>G.F.ploy&&G.F.ploy.camp==="rival";
const ployBeaten=G=>((G.h2h||{}).ploy||{}).w>0;
const ployWins=G=>((G.h2h||{}).ploy||{}).w||0;
/* v1.91.228 (Man): a manager's road to Ploy too — she respects whoever beats her; three official wins over her open the same injury arc without the bond route (from year 2) */
const ployOpen=G=>ployRival(G)&&G.F.ploy.met&&((G.cup&&G.cup.done&&(G.season||1)===G.cup.season&&absWeek(G)>=(G.cup.doneAbs||0)+2)||(G.season||1)>=3||/* v1.91.256: after the District Cup final, or from year 3, Ploy's story moves on whatever the closeness */(G.F.ploy.bond||0)>=60&&ployBeaten(G)&&((G.season||1)>=3||((G.season||1)>=2&&(G.F.ploy.bond||0)>=70))||ployWins(G)>=3&&(G.season||1)>=2);
const pv=G=>(G.flags||{}).ployV||0;
EVENTS.push(
 {id:"ploy_respect",look:"fight",bg:"ring",when:G=>(G.season||1)>=2&&G.week>=8&&ployRival(G)&&G.F.ploy.met&&(G.F.ploy.bond||0)>=50&&!ployBeaten(G),steps:[
  {n:"nar",t:"郡のリングでの試合のあと、プロイが出口ですれ違い、少しのあいだあなたの横で立ち止まった"},
  {n:"ploy",f:"angry",l:"fight",t:"最近よく話しかけてくるね…でも覚えておいて。リングで私を倒したことのないジムに、心は開かないよ"},
  {n:"nar",t:"（プロイは本当に自分に勝った相手しか認めない・公式戦で少なくとも一度プロイに勝つ必要がある）"}]},
 {id:"ploy_injury",look:"casual",bg:"night",when:G=>ployOpen(G)&&G.week>=6&&G.week<=40&&(typeof cupLetJoin!=="function"||cupLetJoin(G)),steps:[
  {n:"nar",t:"市場じゅうに噂が広まった。プロイがスパーリング中にひざの靭帯を断裂したという。クリアンクライコーチがケガを押して練習を続けさせたせいだ。医者は長期の休養を命じた"},
  {n:"nar",t:"黄金虎は翌日すぐに、新人「ペチャラー」を代わりに推し出すと発表した"},
  {n:"nar",t:"郡の病院。長く静かな廊下で、プロイが一人、リハビリ室の前で車いすに座っている"},
  {inject:G=>(G.s2||{}).ploy==="yes"?[{n:"ploy",f:"sad",l:"casual",t:"…明日の朝五時、もう走りに行けそうにないな"}]:[{n:"ploy",f:"sad",l:"casual",t:"…何しに来たの。ライバルがぼろぼろになったのを見に来た？"}]}, /* v1.91.569: what the player answered at the end of year one is remembered here, at the cup and when she joins */
  {choice:[{t:"（彼女が好きな熱いお茶を、何も言わずに差し出す）",fx:G=>{add(G,"ploy","bond",4);add(G,"ploy","trust",4);},then:[{n:"ploy",f:"flustered",l:"casual",t:"…私が何のお茶を飲むか、覚えてたの"}]},
   {t:"君が、僕が一番尊敬するライバルだから来たんだ",fx:G=>{add(G,"ploy","trust",6);},then:[{n:"ploy",f:"sad",l:"casual",t:"尊敬…うちのジムでは、ケガ人にその言葉を使う人はいないよ"}]}]},
  {fx:G=>{const f=G.F.ploy;f.injury=Math.max(f.injury||0,12);G.bookings=G.bookings.filter(b=>b.a!=="ploy"&&b.b!=="ploy");makeProdigy(G,"A","ploy");G.flags.ployV=1;G.flags.ployW=absWeek(G);if(typeof cupMend==="function")cupMend(G);}},
  {n:"nar",t:"（プロイは療養中・黄金虎の門下生ペチャラーが代わりにAクラスのトップライバルになった）"}]},
 {id:"ploy_visit2",look:"casual",bg:"river",when:G=>pv(G)===1&&ployRival(G)&&absWeek(G)>=G.flags.ployW+3,steps:[
  {n:"nar",t:"夕方のピン川のほとり。プロイはひざに装具をつけ、ゆっくり少しずつ脚を上げて空を蹴ろうとしては、座りこんでしまう"},
  {n:"ploy",f:"sad",l:"casual",t:"十歳のときから戦ってきた。みんな、私はこのために生まれてきたって言った…ひざが戻らなかったら、私には何も残らない"},
  {choice:[{t:"君にあるのはひざだけじゃない。県で一番試合を読める頭がある",fx:G=>{add(G,"ploy","trust",6);add(G,"ploy","bond",3);},then:[{n:"ploy",f:"flustered",l:"casual",t:"…あなたって、恥ずかしげもなく人をほめるよね"}]},
   {t:"（隣に座り、暗くなるまで一緒に川の流れを眺める）",fx:G=>{add(G,"ploy","bond",5);},then:[{n:"ploy",f:"sad",l:"casual",t:"…「すぐ治るよ」って言わないでくれてありがと。みんなそう言うから"}]}]},
  {fx:G=>{G.flags.ployV=2;G.flags.ployW=absWeek(G);}}]},
 {id:"ploy_visit3",look:"casual",bg:"gym",when:G=>pv(G)===2&&ployRival(G)&&absWeek(G)>=G.flags.ployW+3,steps:[
  {n:"nar",t:"土曜の朝、松葉杖にもたれた誰かがシリチャイジムのフェンスの外に立ち、サンドバッグを蹴るカティを長いこと見ていた"},
  {n:"kati",f:"surprised",l:"train",t:"プロイ先輩！？…中に入ってください、外は日差しが強いですよ"},
  {n:"ploy",f:"sad",l:"casual",t:"黄金虎は私との契約を更新しなかった。クリアンクライコーチにとって、ケガ人に価値はないの…私を倒した小さなジムがどんな練習をしてるのか、ちょっと見に寄っただけ"},
  {n:"kati",f:"happy",l:"train",t:"じゃあ近くで見てください！それとダメ出しもお願いします。先輩の膝蹴り、今でも毎回思い出すんです"},
  {fx:G=>{add(G,"ploy","bond",4);if(G.F.kati)add(G,"kati","bond",2);G.flags.ployV=3;G.flags.ployW=absWeek(G);}},
  {n:"nar",t:"プロイは夕方まで見ていて、十か所以上ダメ出しをした。カティは一つ残らずメモした"}]},
 {id:"ploy_join",look:"casual",bg:"camp",when:G=>pv(G)===3&&ployRival(G)&&absWeek(G)>=Math.max(G.flags.ployW+2,(G.flags||{}).ployRetry||0),steps:[
  {n:"nar",t:"プロイがマネージャー室に来た。もう松葉杖なしで歩けるが、まだ少し足を引きずっている"},
  {inject:G=>(G.flags||{}).ployAsk?[{n:"ploy",f:"flustered",l:"casual",t:"みんなと話した？…答えがどっちでも、受け止めるよ"}]:(G.s2||{}).ploy==="yes"?[{n:"ploy",f:"flustered",l:"casual",t:"去年、このジムの門は開いてるって言ってくれたよね…まだ開いてる？"}]:(G.s2||{}).ploy==="later"?[{n:"ploy",f:"flustered",l:"casual",t:"去年、よく考えろって言ったよね…一年ずっと考えた"}]:[]},
  {n:"ploy",f:"flustered",l:"casual",t:"ここで回復させてもらえないかな…弱いからじゃない。ここは私をただの統計として見ない、唯一の場所だから"},
  {n:"ploy",f:"angry",l:"casual",t:"それで、また戦えるようになったら、シリチャイジムの名前で戦う…選んだこと、後悔させないでね"},
  {choice:[
   {t:"ようこそ（契約の買い取りなし・給料 ฿2,200/週）",fx:G=>{joinCamp(G,"ploy",2200);add(G,"ploy","trust",10);G.flags.ployJoinedAbs=absWeek(G);},then:[{n:"ploy",f:"happy",l:"casual",t:"…ありがと、マネージャー"},{n:"ploy",f:"flustered",l:"casual",t:"ジムの裏の一角をもらえる？ひざを休めてるあいだ、空芯菜と唐辛子を育てたいの…植物のほうが人より簡単だから"},{n:"nar",t:"（プロイがシリチャイジムに入った・まだひざの療養中）"}]},
   {t:"先にジムのみんなと話したい",fx:G=>{G.flags.ployRetry=absWeek(G)+4;G.flags.ployAsk=1;G.seen.ploy_join=false;},then:[{n:"ploy",f:"sad",l:"casual",t:"…わかってる。私はここのみんなの敵だったんだから。当然だよ"}]}]}]},
 {id:"ploy_back",look:"fight",bg:"gym",when:G=>inCamp(G,"ploy")&&G.flags.ployJoinedAbs!=null&&!(G.F.ploy.injury>0),steps:[
  {n:"nar",t:"ある朝、ひざがサンドバッグを打つ大きな音がジムに響き、みんなが飛び出してきた"},
  {n:"ploy",f:"happy",l:"fight",t:"…戻ってきた。私のひざが戻ってきた！"},
  {inject:G=>inCamp(G,"kati")?[{n:"kati",f:"happy",l:"train",t:"プロイ先輩！じゃあ今日はわたしとスパーしてください、手加減なしで！"},{n:"ploy",f:"angry",l:"fight",t:"手加減？そんな言葉、私の辞書にはないよ。上がっておいで、私のスパーリングパートナー"}]:[]},
  {fx:G=>{add(G,"ploy","morale",20);add(G,"ploy","bond",4);if(G.F.kati&&inCamp(G,"kati"))add(G,"kati","morale",8);}},
  {n:"nar",t:"（去年一年のライバルが、ジムの専属スパーリングパートナーになった）"}]}
);

// Year 2: give Fah and Ploy room between the recruitment beats and the finals.
const year2Pair=(G,a,b)=>arcYear(G,"y2")===1&&metR(G,a)&&metR(G,b)&&(G.F[a].bond||0)>=15&&(G.F[b].bond||0)>=15;
EVENTS.push(
 {id:"y2_fah_rooftop",pri:2,look:"casual",bg:"night",when:G=>arcYear(G,"y2")===1&&G.week>=6&&G.week<=16&&fahRival(G)&&metR(G,"fah"),steps:[
  {n:"nar",t:"試合のあと、ファーは古いジムの屋根に座り、お寺の祭りから流れてくる音楽に合わせて脚を揺らしていた。でもあなたに気づくと、慌ててスマホを切った"},
  {n:"nar",t:"ひざの上にはスケッチブックが開いたまま。新しい虎の絵は、まだインクを入れ終わっていない"},
  {n:"fah",f:"sad",t:"新しいコーチが、ファーがまだ楽しんで戦うならバイヨックを代わりに出すって。だからファーは一晩じゅう言われたとおりの型を練習したの…でもそれ、全然ファーじゃないんだ"},
  {choice:[{t:"ありのままの君でリングに上がればいい",fx:G=>add(G,"fah","bond",4),then:[{n:"fah",f:"happy",t:"また上がれたら、会場じゅうに見えるように笑ってやる、見てなよ！"}]},{t:"違う練習をしてみたくなったら、うちのジムの門は開いてるよ",fx:G=>add(G,"fah","trust",5),then:[{n:"fah",f:"flustered",t:"まるでジムに勧誘してるみたいな言い方…ファーはまだ何もオッケーしてないからね！"}]}]}]},
 {id:"y2_ploy_stands",pri:2,look:"casual",bg:"ring",when:G=>arcYear(G,"y2")===1&&G.week>=14&&G.week<=30&&ployRival(G)&&metR(G,"ploy"),steps:[
  {n:"nar",t:"試合後、プロイはまだ観客席に座り、会場の明かりが半分消えても、新人選手たちの戦いのリズムをノートに書きこんでいた"},
  {n:"ploy",f:"sad",t:"黄金虎は勝ち負けしか聞かない。私がリングで何を見たのか聞く人は誰もいない…あなたは聞いてくれる？"},
  {choice:[{t:"プロイの分析を最後まで聞く",fx:G=>{add(G,"ploy","bond",4);add(G,"ploy","trust",2);},then:[{n:"ploy",f:"happy",t:"よし。じゃあ次はもう一冊ノートを持ってくる。先に帰っちゃだめだよ"}]},{t:"プロイを誘って、ジムで映像を見る",fx:G=>add(G,"ploy","trust",5),then:[{n:"ploy",f:"flustered",t:"ライバルをそんなに簡単にジムに誘うの？…いいよ、映像を見るだけね"}]}]}]},
 {id:"y2_fah_team",pri:3,look:"casual",bg:"gym",when:G=>arcYear(G,"y2")===1&&inCamp(G,"fah")&&G.flags.fahJoinedAbs!=null&&absWeek(G)>=G.flags.fahJoinedAbs+5,steps:[
  {n:"nar",t:"ファーは鏡の前で勝利のダンスをこっそり練習していた。横には、古いジムのポスターから切り取ったバイヨックの写真が貼ってある"},
  {n:"fah",f:"sad",t:"みんな、バイヨックならファーの代わりになれるって言った。ファーなんてただの空いたポジションみたいに…でも今、ファーは本当にこのチームにいるんだよね"},
  {choice:[{t:"ここでは誰も君の代わりにはなれない",fx:G=>{add(G,"fah","bond",5);add(G,"fah","morale",5);},then:[{n:"fah",f:"happy",t:"じゃあファー、うんと練習して、昔のジムの名前じゃなくてファーの名前を覚えてもらうように戦う！"}]},{t:"みんなを誘って、ファーと勝利のダンスを練習する",fx:G=>{add(G,"fah","trust",4);if(inCamp(G,"mali"))add(G,"mali","bond",2);},then:[{n:"nar",t:"笑い声がジムの前まで響いた。クルー・デーンは眺めていたが、とうとう一拍だけ踊ってみせた"}]}]}]},
 {id:"y2_fah_letter",pri:2,look:"casual",bg:"camp",when:G=>arcYear(G,"y2")===1&&inCamp(G,"fah")&&G.flags.fahJoinedAbs!=null&&absWeek(G)>=G.flags.fahJoinedAbs+11,steps:[
  {n:"nar",t:"ファーのおばあちゃんからジムに手紙が届いた。中には、まだ練習生だったころのファーがバイヨックと初めて戦った写真が入っていた"},
  {n:"fah",f:"sad",t:"バイヨックはファーの練習仲間だったの。悪役じゃない…リングで会ったら全力で戦う。それでゴングが鳴ったら、ごはんに誘うんだ"},
  {n:"nar",t:"ファーはその写真をグローブのバッグにしまった。過去を古いジムに置き去りにはしていない"}]},
 {id:"y2_ploy_rehab",pri:3,look:"casual",bg:"gym",when:G=>arcYear(G,"y2")===1&&inCamp(G,"ploy")&&G.flags.ployJoinedAbs!=null&&absWeek(G)>=G.flags.ployJoinedAbs+2,steps:[
  {n:"nar",t:"プロイは誰よりも早くジムに来て、ケガをした脚に体重をかける練習をしていた。カティが椅子を持ってきたが、プロイは首を振った"},
  {n:"ploy",f:"sad",t:"前のジムでは、歩くのが遅くなったらペチャラーに練習を代わられた。ここなら、まだ時間はあるよね"},
  {inject:G=>inCamp(G,"rin")?[{n:"rin",f:"happy",t:"プロイ先輩、友達のプレーウが理学療法士で、ひざのリハビリを十二種類書いてくれました。表にして壁に貼っておきました"},{n:"ploy",f:"flustered",t:"…あなたの友達、あなたより字がきれいだね"}]:[]},
  {choice:[{t:"ゆっくり戻ってくればいい。僕たちは待ってる",fx:G=>{add(G,"ploy","bond",5);add(G,"ploy","trust",3);},then:[{n:"ploy",f:"flustered",t:"…「待ってる」って、思ったよりいい響きだね"}]},{t:"休んでいるあいだ、プロイに練習計画を立てるのを手伝ってもらう",fx:G=>{add(G,"ploy","trust",5);add(G,"kati","morale",4);},then:[{n:"kati",f:"happy",t:"プロイ先輩、わたしの膝蹴りのタイミングも見てください！"},{n:"ploy",f:"happy",t:"いいよ。でも私が言ったこと、全部メモしてね"}]}]}]},
 {id:"y2_ploy_team",pri:2,look:"casual",bg:"night",when:G=>arcYear(G,"y2")===1&&inCamp(G,"ploy")&&G.flags.ployJoinedAbs!=null&&absWeek(G)>=G.flags.ployJoinedAbs+8&&!(G.F.ploy.injury>0),steps:[
  {n:"nar",t:"練習後、プロイは試合計画のノートの新しいページを開いた。見出しは「シリチャイ」、カティの名前と自分の名前が並んでいる"},
  {n:"ploy",f:"happy",t:"自分のためじゃなく、チームのために計画を立てるのは初めて…いつかペチャラーと当たったら、チームがあるってどういうことか見せてあげたい"},
  {n:"kati",f:"happy",t:"わたしもみんなも、先輩のコーナーにいます。勝っても負けても"}]},
 {id:"y2_cross_kati_mali",pri:2,look:"casual",bg:"market",when:G=>year2Pair(G,"kati","mali")&&G.week>=11&&G.week<=18,steps:[
  {n:"nar",t:"カティが市場へ新しいグローブを選びに行こうと誘ってきた。同時にマリがお寺の祭りのチケットを二枚持ってきた。二人とも返事を待っている"},
  {choice:[{t:"カティとグローブを選びに行く",fx:G=>{add(G,"kati","bond",5);add(G,"mali","bond",-4);},then:[{n:"mali",f:"pout",t:"大丈夫ですよ～。マリ、一人で行けますから"}]},{t:"マリとお寺の祭りに行く",fx:G=>{add(G,"mali","bond",5);add(G,"kati","bond",-4);},then:[{n:"kati",f:"sad",t:"はい…グローブは自分で選びます"}]}]}]},
 {id:"y2_cross_rin_fah",pri:2,look:"casual",bg:"fair",when:G=>year2Pair(G,"rin","fah")&&G.week>=19&&G.week<=26,steps:[
  {n:"nar",t:"リンが今夜一緒に対戦相手の映像を見ようと約束していた。そこへファーが戻ってきて、同じ時間に始まるお寺の祭りの生の試合を見に行こうと誘う"},
  {choice:[{t:"リンと映像を見る",fx:G=>{add(G,"rin","bond",5);add(G,"fah","bond",-4);},then:[{n:"fah",f:"pout",t:"あっそ、テープのほうが生身の人間より大事なんだ！"}]},{t:"ファーと試合を見に行く",fx:G=>{add(G,"fah","bond",5);add(G,"rin","bond",-4);},then:[{n:"rin",f:"sad",t:"わかりました…映像は一人で見ます"}]}]}]},
 {id:"y2_cross_kati_ploy",pri:2,look:"casual",bg:"cafe",when:G=>year2Pair(G,"kati","ploy")&&G.week>=27&&G.week<=34,steps:[
  {n:"nar",t:"プロイがお茶の店で試合の作戦について話そうと誘ってきた。カティからは、コーナーワークの練習を手伝ってほしくて待っていると電話が来た"},
  {choice:[{t:"プロイのところへ行く",fx:G=>{add(G,"ploy","bond",5);add(G,"kati","bond",-4);},then:[{n:"kati",f:"sad",t:"わたし、一人で練習できますから…"}]},{t:"カティと練習に戻る",fx:G=>{add(G,"kati","bond",5);add(G,"ploy","bond",-4);},then:[{n:"ploy",f:"pout",t:"わかった。試合の話は自分でしとく"}]}]}]},
 {id:"y2_cross_fah_ploy",pri:2,look:"casual",bg:"night",when:G=>year2Pair(G,"fah","ploy")&&G.week>=35&&G.week<=42,steps:[
  {n:"nar",t:"出発前夜、ファーがもう少しミットを持って練習に付き合ってほしいと頼んできた。プロイは試合計画のノートを差し出し、二人きりで話したいと言う"},
  {choice:[{t:"残ってファーと練習する",fx:G=>{add(G,"fah","bond",5);add(G,"ploy","bond",-4);},then:[{n:"ploy",f:"sad",t:"…じゃあ作戦は自分で立てる"}]},{t:"プロイと話しに行く",fx:G=>{add(G,"ploy","bond",5);add(G,"fah","bond",-4);},then:[{n:"fah",f:"sad",t:"ミットくらい自分で持てるし！…でも、あんたは残ってくれると思ってた"}]}]}]}
);

// The replacement bouts have their own exchange, including a first-fight aftermath.
const prodigyMatch=(G,b)=>G.season>=2&&PROD_PAIRS[b.a]===b.b&&inCamp(G,b.a)&&G.F[b.b];
function prodigyFightScene(G,b){if(!prodigyMatch(G,b))return null;if(b.a==="mali"||b.a==="kati"||(b.a==="fah"&&byFree(G))){if(b.a==="fah")G.seen.prod_face_fah=true;return byFightScene(G,b);}const fah=b.a==="fah",key=`prod_face_${b.a}`;const first=!G.seen[key];G.seen[key]=true;
 return fah?[
  {n:"nar",t:first?"ファーはシリチャイ側からリングに上がった。バイヨックは黄金虎側に、ファーがかつて着ていた衣装で立っている。クリアンクライコーチがリングの脇から見つめている":"ファーとバイヨックが再び相まみえる。今回は互いの手の内を知り尽くしている"},
  {n:"npc",who:"バイヨック",t:first?"コーチは、リングに上がりたければあなたみたいに戦えって言った":"今日はコーチの命令じゃなく、私のやり方で戦う"},
  {n:"fah",f:"angry",l:"fight",t:first?"新しいファーになんてならなくていい！バイヨックとして全力で戦えばそれでいい！":"いいね！じゃあどっちがより練習してきたか、見せ合おうじゃん！"}]:[
  {n:"nar",t:first?"プロイは完治したひざでリングに上がった。ペチャラーは、かつてプロイのものだった古いジムのコーナーに立っている":"プロイとペチャラーが、再びリングの中央で向かい合う"},
  {n:"npc",who:"ペッチャラー",t:first?"あの人たちは私に先輩の代わりになれと言った。でも私が誰になりたいかは、一度も聞かなかった":"前の試合のあとに先輩が言ってくれた言葉、全部覚えています。今回は準備ができています"},
  {n:"ploy",f:"angry",l:"fight",t:first?"誰の代わりにもならなくていい。あなた自身のムエタイを見せて":"じゃあもう一度見せて。自分のために戦うってところを"}];}
function prodigyResultScene(G,b,win){if(!prodigyMatch(G,b))return null;const key=`prod_result_${b.a}`;if(b.a==="mali"||b.a==="kati"||G.seen[key]){const r=byResultScene(G,b,win);prodCount(G,b.a);return r;}G.seen[key]=true;prodCount(G,b.a);const fah=b.a==="fah";
 return fah?[
  {n:"nar",t:"ゴングのあと、ファーとバイヨックはそれぞれのコーナーで息を切らしていたが、やがて歩み寄ってグローブを合わせた"},
  {n:"fah",f:win==="A"?"happy":"sad",l:"fight",t:win==="A"?"見た？ファーは笑うのをやめずに勝ったよ！でも次の試合でまたやろうね、バイヨック":"今日はあんたのほうが上だった。ファーは帰って練習し直す。また会おう！"},
  {n:"npc",who:"バイヨック",t:"これからは自分の名前で戦う…あの日言ってくれて、ありがとう"},
  {n:"fah",f:"happy",l:"fight",t:"しかめっ面はやめて、うちらとごはん食べに行こ。シリチャイのおごり！"}]:[
  {n:"nar",t:"プロイはかがんで自分のひざに触れ、それからリングの中央で待つペチャラーを振り向いた"},
  {n:"ploy",f:win==="A"?"happy":"sad",l:"fight",t:win==="A"?"私は戻ってこられた。でもあなたもいい試合をした。私の影にならなくていい":"今日は負けた。でもひざは言い訳じゃない。あなたは自分の力で勝ったんだ"},
  {n:"npc",who:"ペッチャラー",t:"先輩が戻ってきたら、私の立つ場所はなくなると思っていました…今は、リングには私たち二人の場所があるとわかりました"},
  {n:"ploy",f:"happy",l:"fight",t:"覚えておいて。次の試合でも私たちはライバル。リングを降りてから話そう"}];}

// ===== v1.89.25: Baiyok leaves Golden Tiger and fights in white, unattached — she keeps coming back (visits, Fah's rematch letters, Mali's yearly grudge) · Petchara stays Golden Tiger and gets her own exchanges with Kati =====
const PROD_PAIRS={fah:"prod_B",mali:"prod_B",ploy:"prod_A",kati:"prod_A"};
const prodN=(G,a)=>((G.flags||{}).prodN||{})[a]||0;
const byPick=(G,L)=>L[((G.season||1)*3+prodN(G,"fah")+prodN(G,"mali"))%L.length];
function byFightScene(G,b){const free=byFree(G),n=prodN(G,b.a),me=b.a;G.flags=G.flags||{};
  if(me==="mali"){
    if(n===0)return free?[{n:"nar",t:"マリはリングの中央で、白い衣装のバイヨックと初めて対面した。会場じゅうが、虎柄のないその衣装に目を向けた"},
        {n:"mali",f:"happy",l:"fight",t:"白い衣装のバイヨック先輩！すっごくかっこいいです…でも衣装がきれいだからって負けてあげませんからね！"},{n:"npc",who:"バイヨック",t:"負けなくていい。全力で来て"}]
      :[{n:"nar",t:"マリとバイヨックがリングの中央で初めて対面した。バイヨックは対戦相手の顔を見ず、クリアンクライコーチのコーナーを見つめている"},
        {n:"mali",f:"angry",l:"fight",t:"わたしはここです！わたしを見て！先輩の相手はわたしです、コーチじゃありません！"},{n:"npc",who:"バイヨック",t:"…コーチが、あなたはよくローキックを蹴るから、脚を狙えって"}];
    if(n===1)return [{n:"mali",f:"happy",l:"fight",t:"前はバイヨック先輩、全然笑ってくれませんでした。今回はもう一回挑戦します！"},{n:"npc",who:"バイヨック",t:free?"…やってみな":"リングで笑うのは教本にない"}];
    if(n===2)return [{n:"npc",who:"バイヨック",t:"あなたの映像は毎晩見てる…誰かに言われたからじゃない。自分が見たいから"},{n:"mali",f:"flustered",l:"fight",t:"ま、毎晩見てるんですか！？照れちゃいます！"}];
    return byPick(G,[
      [{n:"mali",f:"happy",l:"fight",t:"また会いましたね！今年は新しいローキックを持ってきましたよ"},{n:"npc",who:"バイヨック",t:free?"知ってる。日曜にジムで練習してるのを見た":"知ってる。映像で見た"},{n:"mali",f:"pout",l:"fight",t:"あっ！ずるい！"}],
      free?[{n:"npc",who:"バイヨック",t:"マリ…勝っても負けても、今日一緒にごはん行かない？"},{n:"mali",f:"happy",l:"fight",t:"行きます！負けたほうのおごりですよ！"}]
        :[{n:"npc",who:"バイヨック",t:"今日はコーチが来てない。だからどこを見ればいいかわからない"},{n:"mali",f:"happy",l:"fight",t:"わたしを見ればいいんですよ！簡単でしょ！"}],
      [{n:"mali",f:"angry",l:"fight",t:"バイヨック先輩、今日は手加減禁止ですよ！"},{n:"npc",who:"バイヨック",t:"手加減なんてしたことない"}]]);}
  if(me==="fah"){
    if(free&&!G.flags.byWhite){G.flags.byWhite=1;return [{n:"nar",t:"バイヨックは真っ白な衣装でリングに上がった。虎柄もジムのロゴもない。彼女のコーナーにはタオルが一枚あるだけだ"},
        {n:"npc",who:"バイヨック",t:"これが私の衣装。ファー、よく見て"},{n:"fah",f:"happy",l:"fight",t:"黒いのよりずっときれい！でもファーは手加減しないからね！"}];}
    if(!free)return null;
    return byPick(G,[
      [{n:"npc",who:"バイヨック",t:"あなたのせいで、左の蹴りを一日百本増やしたんだから"},{n:"fah",f:"angry",l:"fight",t:"じゃあファーは一日二百本増やす！"}],
      [{n:"npc",who:"バイヨック",t:"今日はおばあちゃんが見に来てる。最前列にいる…恥をかかせないで"},{n:"fah",f:"happy",l:"fight",t:"あんたのおばあちゃんに、最高の試合を見せてあげる！"}],
      [{n:"npc",who:"バイヨック",t:"あなたとは何回戦っても飽きない"},{n:"fah",f:"happy",l:"fight",t:"あんたが楽しんでるからだよ。ファーからうつったんだね！"}]]);}
  if(me==="kati"){
    if(n===0)return [{n:"nar",t:"ペチャラーは、プロイがかつて着ていたのと同じ金縁の黒い衣装でリングに上がった。スア・タオケーは最前列で、火のついていない葉巻をくわえている"},
      {n:"npc",who:"ペッチャラー",t:"あなたがプロイ先輩のライバルね…私は先輩のすべての代わりにならなきゃいけない。ライバルも含めて"},{n:"kati",f:"angry",l:"fight",t:"わたしは誰かが代わりに収まるポジションじゃありません！自分の名前で戦ってください！"}];
    const L=[[{n:"npc",who:"ペッチャラー",t:"タオケーが、またあなたに負けたら髪を切れって"},{n:"kati",f:"surprised",l:"fight",t:"えっ！じゃあ…全力で戦います。でも試合のあと、タオケーに口添えしてあげますね"}],
      [{n:"npc",who:"ペッチャラー",t:"今年は二十試合戦った。毎試合、あなたと当たると思ってた"},{n:"kati",f:"happy",l:"fight",t:"わたしも待ってました"}]];
    if(free)L.push([{n:"npc",who:"ペッチャラー",t:"バイヨックがあなたのジムに練習しに行ってるのを見た…あそこってどんなところ"},{n:"kati",f:"happy",l:"fight",t:"先にわたしに勝ってください。そしたら教えてあげます！"}]);
    return L[n%L.length];}
  return null;}
function byResultScene(G,b,win){const me=b.a,W=win==="A",n=prodN(G,me),free=byFree(G);
  if(me==="mali"){
    if(n===0)return W?[{n:"npc",who:"バイヨック",t:"…あなたはカウンターを顔にまともにもらっても、笑いながら戦ってる。わからない"},{n:"mali",f:"happy",l:"fight",t:"楽しいからですよ！次は一緒に笑ってみましょう"}]
      :[{n:"mali",f:"sad",l:"fight",t:"負けちゃった…でもバイヨック先輩、本当に強いです。次は取り返しますからね！"},{n:"npc",who:"バイヨック",t:"次…待ってる"}];
    return W?(n%2?[{n:"npc",who:"バイヨック",t:"あのローキック、来年までに必ず対策する"},{n:"mali",f:"happy",l:"fight",t:"わたしはその対策の対策を考えます！"}]
        :[{n:"npc",who:"バイヨック",t:free?"…ばかにせずに勝ってくれて、ありがとう":"また負けた。コーチは怒るだろうな"},{n:"mali",f:"happy",l:"fight",t:free?"先輩をばかにしたことなんて一度もありません！":"じゃあうちのジムで練習しましょうよ。誰も怒りませんから！"}])
      :(n%2?[{n:"mali",f:"happy",l:"fight",t:"バイヨック先輩、笑った！見ましたよ、レフェリーが手を上げたとき！"},{n:"npc",who:"バイヨック",t:"…笑ってない"}]
        :[{n:"mali",f:"happy",l:"fight",t:"また負けちゃった。でも先輩から新しい技を二つも盗めました！"},{n:"npc",who:"バイヨック",t:"私よりうまく使ってね"}]);}
  if(me==="fah"){if(!free)return null;
    return W?[{n:"fah",f:"happy",l:"fight",t:"ファーの勝ち！負けたほうがムーピン買ってくるんだよ！"},{n:"npc",who:"バイヨック",t:"十本…それと練習を十ラウンド増やす"}]
      :[{n:"fah",f:"pout",l:"fight",t:"今日はあんたのほうが本当に上だった…でもファー落ちこんでないから！帰って練習する！"},{n:"npc",who:"バイヨック",t:"あなたが楽しむことを教えてくれた。今日は本当に楽しかったよ、ファー"}];}
  if(me==="kati")return W?[{n:"npc",who:"ペッチャラー",t:"…黄金虎は二度は負けない。覚えておいて"},{n:"kati",f:"happy",l:"fight",t:"覚えておきます。毎回、待ってますから"}]
    :[{n:"kati",f:"happy",l:"fight",t:"ペチャラーさん、会うたびに強くなってますね"},{n:"npc",who:"ペッチャラー",t:"ずっとあなたを追いかけてきたからだよ"}];
  return null;}
const prodCount=(G,a)=>{G.flags=G.flags||{};const P=G.flags.prodN=G.flags.prodN||{};P[a]=(P[a]||0)+1;G.flags.prodLast=absWeek(G);};

/* the night she leaves: after she has met our camp twice (or the first Fah bout), or a season after she appeared */
const byMet=G=>prodN(G,"fah")+prodN(G,"mali");
EVENTS.push(
 {id:"by_leave",pri:3,look:"casual",bg:"night",when:G=>!!(G.prodigy&&G.prodigy.B&&G.F[G.prodigy.B])&&!byFree(G)&&(G.season||1)>=2&&G.flags.fahJoinedAbs!=null
    &&(G.flags.tgAbs!=null?/* v1.91.230 (Man): inside the Golden Tiger arc she leaves only after the reckoning with Fah */!!G.flags.tgEnd&&absWeek(G)>=(G.flags.tgEndAbs||0)+3:byMet(G)>=3&&absWeek(G)>=G.flags.fahJoinedAbs+20&&absWeek(G)>=((G.flags.prodLast||0)+2)||absWeek(G)>=G.flags.fahJoinedAbs+52),steps:[ /* v1.91.228 (Man): "Baiyok left before I knew who she was" — she now needs three meetings in the ring and at least 20 weeks after her debut (a year at most) */
  {n:"nar",t:"朝から市場じゅうに噂が広まった。バイヨックが練習中に黄金虎を出ていったという。金縁の黒い衣装はたたまれて、リングの上に置かれていた"},
  {inject:G=>G.flags.tgEnd?[{n:"nar",t:G.flags.tgEnd==="won"?"決着戦から三週間後。ペチャラーは黄金虎のキャプテンとして残る道を選び、バイヨックは別の道を選んだ":"黄金虎が決着戦に勝ったにもかかわらず、バイヨックの決意は変わらなかった。ペチャラーはキャプテンとして残る道を選び、バイヨックは別の道を選んだ"},{n:"npc",who:"ペッチャラー",t:"（黄金虎の前で）止めはしないよ。バイヨックはファーと二回戦った。終わったときのあの子の顔を見た…もう前みたいな勝ち方はしたくないんだ"}]:[]},
  {n:"npc",who:"タオケー・スア・黄金虎ジム",t:"（ジムの前でインタビューに答えて）この手で育てた子が…出ていったからには、もう黄金虎の名前は使わせん。どこへでも行けばいい"},
  {n:"nar",t:"その夜は小雨だった。シリチャイジムの門の明かりの下に、誰かが立っていた。高く結んだ銀髪、真っ白な衣装、グローブのバッグを一つだけ持っている"},
  {fx:G=>{G.flags.byFree=absWeek(G);fixProdigies(G);}},
  {n:"npc",who:"バイヨック",t:"ジムに入れてもらいに来たんじゃない…今日、外に出たって、誰かに伝えたかっただけ"},
  {inject:G=>inCamp(G,"fah")?[{n:"fah",f:"surprised",l:"casual",t:"バイヨック！？白い衣装…虎柄が全然ない！"},{n:"npc",who:"バイヨック",t:"初めて自分で選んだ衣装。誰にも命令されてない"},{n:"fah",f:"happy",l:"casual",t:"黒いのよりずっと似合ってる！"}]:[]},
  {n:"coach",t:"それで、これからどこで練習するんだい"},
  {n:"npc",who:"バイヨック",t:"朝は川沿いのお寺の境内で走ってサンドバッグを蹴る。午後はあちこちのジムに練習させてもらう。今月はチャーンプアックのあたりのボクシングジム、来月はメーリムの小さなジム"},{n:"npc",who:"バイヨック",t:"三年分のファイトマネーは全部貯めてある。練習代は自分で払える…いろんな場所のムエタイを学んで、それから、どれが本当の自分のものか見つけたい"},{n:"coach",t:"この子は、そこらの大人より計画を持ってるな"},
  {choice:[
   {t:"ここのリングは毎週日曜の朝に空いているから使っていいと言う",fx:G=>{G.flags.byRing=1;},then:[{n:"npc",who:"バイヨック",t:"…誰よりも早く来て、前よりきれいにリングを片づける"},{n:"coach",t:"この子は口数は少ないが、言ったことはやる。気に入ったぞ"}]},
   {t:"いっそシリチャイジムに入らないかと誘う",fx:G=>{G.flags.byAsked=1;},then:[{n:"npc",who:"バイヨック",t:"ありがとう…でも今どこかのジムに入ったら、命令する人が替わるだけ。まず、本当の自分のムエタイがどんな姿なのか知りたい"}]},
   {t:"（黙って傘を差し出す）",then:[{n:"nar",t:"バイヨックは傘を受け取り、長いこと見つめてから、小さくお辞儀をして雨の中へ消えていった"}]}]},
  {n:"nar",t:"（バイヨックが黄金虎を離脱・今後はフリーの選手として各地のジムで練習しながら戦う・リングではこれまでどおり会える）"}]});

/* visits: five story beats, then short drop-ins every ~10 weeks for as long as the save runs */
const BY_GAP=[3,6,7,8,9],BY_DROP_GAP=10;
function byVisitSteps(G){const F=G.flags,fah=inCamp(G,"fah"),mali=inCamp(G,"mali");
  const V=[
   ()=>fah&&[{n:"nar",bg:"gym",t:"朝五時半、ジムからサンドバッグを蹴る音が聞こえる。バイヨックはもう一時間も一人で練習していて、靴は壁際にきちんと並べてある"},
     {n:"fah",f:"surprised",l:"casual",t:"バイヨック！また朝ごはんの前に練習してる。黄金虎と同じじゃん。ここでは先にごはん食べるの！"},{n:"npc",who:"バイヨック",t:"お腹すいてない"},
     {n:"nar",t:"バイヨックのお腹がジムじゅうに響く音で鳴った"},{n:"fah",f:"happy",l:"casual",t:"ほら！行くよ、テーウおばさんのおかゆが待ってる"},
     ...(inCamp(G,"kati")?[{n:"kati",f:"happy",l:"casual",t:"ピータンを多めによそってあげますね。ジムに練習に来た人は、お腹いっぱい食べなきゃだめですよ"}]:[]),
     {n:"nar",t:"バイヨックは命令を待つように背筋を伸ばしたままおかゆを食べていた。ファーがスプーンで頭を軽く叩いて、力を抜かせた"},{n:"npc",who:"バイヨック",t:"…前のジムでは、朝ごはんは十分。おしゃべり禁止"},
     {choice:[{t:"ここではしゃべっていいよ。ゆっくり食べな",fx:G2=>{G2.F.fah.morale=Math.min(100,(G2.F.fah.morale||0)+3);},then:[{n:"npc",who:"バイヨック",t:"ゆっくり…どれくらいゆっくり食べればいいかわからない"},{n:"fah",f:"happy",l:"casual",t:"しゃべりたいだけゆっくりでいいの！"}]},
       {t:"今朝はどんな練習をしたのか聞かせて",then:[{n:"npc",who:"バイヨック",t:"左の蹴り三百、右三百…誰も数えてくれないから、自分で数えた"},{n:"coach",t:"明日は僕が数えるよ"}]}]}],
   ()=>mali&&[{n:"nar",bg:"ring",t:"練習のあと、マリが腰に手を当ててリングの真ん中に立っている。反対側にはバイヨック。ジムのみんなが見物に集まった"},
     {n:"mali",f:"angry",l:"train",t:"バイヨック先輩！何回も戦ったのに、一度もリングで笑ったことないですよね。今日は絶対笑わせてみせます！"},
     {n:"npc",who:"バイヨック",t:"笑ったら勝てるの"},{n:"mali",f:"happy",l:"train",t:"わかりません！でも負けても楽しめるんですよ。マリはファー先輩に何回も負けたけど、毎回楽しかったです"},
     ...(fah?[{n:"fah",f:"pout",l:"casual",t:"ちょっと待って、なんでファーを巻きこむの！"}]:[]),
     {n:"nar",t:"大きいグローブで三ラウンドのスパー。マリはカウンターをもらうたびに笑いながらローキックを蹴り、バイヨックはどんな顔をすればいいかわからないように何度も動きを止めた"},
     {choice:[{t:"バイヨックに自分流のワイクルーを舞わせてみる",then:[{n:"nar",t:"バイヨックは長いことじっと立ち、それからゆっくり手を合わせた…黄金虎のものとも、ファーのものとも違う型だった。マリが一番大きな拍手を送った"},{n:"npc",who:"バイヨック",t:"…この型は、ジムに入る前におばあちゃんが教えてくれた"}]},
       {t:"誰かが笑うまで、二人にサンドバッグ打ちを競わせる",fx:G2=>{G2.F.mali.morale=Math.min(100,(G2.F.mali.morale||0)+5);},then:[{n:"nar",t:"5ラウンド目、マリが自分のロープにつまずいて尻もちをついた。バイヨックは初めて笑い声をもらし、慌てて口を手で覆った"},{n:"mali",f:"happy",l:"train",t:"見た！見ましたよ！バイヨック先輩が笑った！"}]}]}],
   ()=>[{n:"nar",bg:"camp",t:"郡のリングでのバイヨックの試合の二日前。彼女がジムの前で待っていた。手に持った申込書の「セコンド」の欄はまだ空白だ"},
     {n:"npc",who:"バイヨック",t:"ルールでコーナーに誰かいなきゃいけない。私には誰もいない…一人貸してもらえない？立ってるだけでいいから"},
     {choice:[{t:"クルー・デーンをセコンドに出す",then:[{n:"coach",t:"立ってるだけなんてワシにはできんぞ。ワシは叫ぶしか能がない"},{n:"nar",t:"試合の夜、クルー・デーンは声がかれるまで叫んだ。バイヨックは判定で勝ち、生まれて初めて自分のコーナーにお辞儀をした"}]},
       ...(fah?[{t:"ファーにセコンドをさせる",fx:G2=>add(G2,"fah","bond",3),then:[{n:"fah",f:"happy",l:"casual",t:"任せて！ファーがおしぼり持ってて、勝ったら踊ってあげる！"},{n:"nar",t:"バイヨックが判定で負けたのに、ファーは本当に踊った"},{n:"npc",who:"バイヨック",t:"負けても踊ってくれる人がいる…変なの"}]}]:[]),
       {t:"自分でコーナーに立つ",then:[{n:"nar",t:"あなたは自分のジムの選手ではない選手の横で、赤コーナーに立った。インターバルにバイヨックが短く「どうすればいい」と聞き、あなたは短く「君らしく戦え」と答えた。最終ラウンド、彼女はKOで勝った"},{n:"npc",who:"バイヨック",t:"その一言を…ずっと待ってた"}]}]}],
   ()=>[{n:"nar",bg:"camp",show:[{id:"npc:tiger_boss"}],t:"金色のセダンがジムの門をふさいで止まった。スア・タオケーが分厚い封筒を持って降りてくる。ミットを持って手伝っていたバイヨックが、ぴたりと動きを止めた"},
     {n:"npc",who:"タオケー・スア",t:"帰ってこい、バイヨック。ファイトマネーは三倍、新しい黒の衣装も仕立ててある。クリアンクライコーチもクビにした"},
     {n:"npc",who:"バイヨック",t:"タオケーがコーチをクビにしたのは私のためじゃない。負けたからでしょ"},
     {n:"npc",who:"タオケー・スア",t:"シリチャイジムってのは、本当にうちの余り物を拾うのが好きだな。プロイも、ファーも、今度はバイヨックまで"},
     ...(fah?[{n:"fah",f:"angry",l:"casual",t:"ファーは余り物じゃない！バイヨックだって違う！"}]:[]),...(inCamp(G,"ploy")?[{n:"ploy",f:"sad",l:"casual",t:"タオケーは相変わらず同じことしか言わないね"}]:[]),
     {choice:[{t:"バイヨックは誰のものでもない。自分で決めることだ",then:[{n:"npc",who:"バイヨック",t:"帰らない。私はバイヨックとして戦う。虎の名前じゃなく"},{n:"nar",t:"スア・タオケーは大声で笑い、封筒を車に放りこむと、土ぼこりを巻き上げて走り去った"},{n:"npc",who:"タオケー・スア",t:"いいだろう！じゃあリングで会おう。黄金虎の子は全員、お前を倒すのを待ってるぞ！"}]},
       {t:"取り戻したいなら、まずリングで彼女に勝ってみせることですね",then:[{n:"npc",who:"タオケー・スア",t:"はっ！ペチャラー、聞いたか！今年はやることができたぞ"},{n:"npc",who:"バイヨック",t:"ペチャラーは私の敵じゃない…でもリングで会ったら、引かない"}]}]},
     {n:"npc",who:"バイヨック",t:"…ジムまで面倒を持ちこんでごめん"},{n:"coach",t:"このジムは一年目からあのタオケーとやり合ってる。慣れっこだ"}],
   ()=>fah&&[{n:"nar",bg:"river",t:"ジムの裏の川べりで、バイヨックがぼろぼろにすり切れた白いバンテージを巻いている。隣のファーは紙袋を持っている"},
     {n:"fah",f:"flustered",l:"casual",t:"ほら！買ってあげたんじゃないからね、ただ…店がセールしてたの"},
     {n:"nar",t:"袋の中には、金の縁取りがある新しい白いバンテージ。端に小さく「バイヨック」と刺繍してある"},
     {n:"npc",who:"バイヨック",t:"…どうして私の名前を"},{n:"fah",f:"happy",l:"casual",t:"もう誰にも新しいファーなんて呼ばれたくないでしょ。あんたはバイヨック、一人だけなんだから"},
     {n:"npc",who:"バイヨック",t:"白を選んだのは何の柄もないから。いつか自分の柄を描きこもうと思って…これで最初の柄ができた"},
     {choice:[{t:"（黙って座って、二人に話をさせておく）",fx:G2=>add(G2,"fah","bond",3),then:[{n:"nar",t:"ファーとバイヨックは、練習生のころどっちの蹴りが速かったかで夜露が降りるまで言い争っていた"}]},
       {t:"来年一番戦いたい相手は誰か聞く",then:[{n:"npc",who:"バイヨック",t:"ファー…それからマリ、それからこのジムのみんな。このジムに一人ずつ負けて、一人ずつ勝ち返したい"},{n:"fah",f:"angry",l:"casual",t:"勝ち返すの禁止！"}]}]},
     {n:"nar",t:"（バイヨックはときどきジムに立ち寄り、年に二回、ファーにリベンジマッチの手紙を送ってくる）"}]];
  const D=[
   ()=>[{n:"nar",bg:"camp",t:"ジムの門の前にマンゴーの袋が置いてあった。きっちりした字のメモ付き。「川沿いのお寺の境内から バイヨック」"},{n:"coach",t:"この子はノックしたことがない。いつも物を置いて帰っていく"},{fx:G2=>{for(const f of roster(G2))f.morale=Math.min(100,(f.morale||0)+2);}},{n:"nar",t:"（全員の士気 +2）"}],
   ()=>[{n:"nar",bg:"camp",t:"地元の新聞に「所属なしの白い衣装の選手、連戦連勝」という記事が載った。写真はリングの脇に立つバイヨックで、背景にシリチャイジムの看板がぼやけて写っている"},
     ...(fah?[{n:"fah",f:"happy",l:"casual",t:"有名になった！でもなんで写真にうちの看板が…ああ、毎週ここに練習しに来てるもんね"}]:[]),{fx:G2=>{G2.rep+=.5;}},{n:"nar",t:"（ジムの評判 +0.5）"}],
   ()=>fah&&[{n:"nar",bg:"gym",t:"一晩じゅう大雨。バイヨックがジムに雨宿りに来たので、みんなで昔の試合の映像を見た。ファーとバイヨックがまだ練習生だったころの試合もある"},
     {n:"npc",who:"バイヨック",t:"あの試合は負けた…でも、初めて誰かが私の名前を叫んで応援してくれた試合だった。それがファー"},{n:"fah",f:"flustered",l:"casual",t:"覚えてないし！"}],
   ()=>[{n:"nar",bg:"gym",t:"夕方、バイヨックがスパーをしに立ち寄り、ジムの選手と三ラウンドこなしてから、帰る前にミットを一つ残らず元の場所に片づけていった"},{n:"npc",who:"バイヨック",t:"リングを貸してくれてありがとう。次は氷を自分で持ってくる"},
     ...(mali?[{n:"mali",f:"happy",l:"train",t:"次はアイスも持ってきてくださいね！"}]:[])],
   /* v1.91.428 (Man): Baiyok's everyday side — a second-hand film camera, a menu she can't choose from, a bicycle she never learned to ride */
   ()=>[{n:"nar",bg:"camp",t:"バイヨックがフリーマーケットで買った中古のフィルムカメラを持って立ち寄り、サンドバッグの上で丸くなって寝ている猫を長いこと撮ってから、ようやくシャッターを切った"},
     {n:"npc",who:"バイヨック",t:"十七枚目。今も写真の裏には全部番号を書いてる…でも今は蹴りじゃなくて、写真を数えてる"},
     ...(fah?[{n:"fah",f:"happy",l:"casual",t:"なんで猫を撮るの！ファーを撮りなよ、ファーのほうがかっこいいでしょ！"},{n:"npc",who:"バイヨック",t:"猫は動かない。あなたはずっと動いてる"}]:[]),
     {n:"nar",t:"帰る前に、バイヨックはジムの門に写真を一枚挟んでいった。真ん中が破れた古いミットの写真で、夕日がちょうどその破れ目から差しこんでいる"}],
   ()=>[{n:"nar",bg:"food",t:"路地の入口のボートヌードル屋。バイヨックはメニューの看板を前に長いこと固まっていて、後ろの人が三人も先に注文してしまった"},
     {n:"npc",who:"バイヨック",t:"黄金虎では、毎食誰かがよそってくれた。自分で選んだことがない"},
     ...(mali?[{n:"mali",f:"happy",l:"casual",t:"じゃあバイヨック先輩、目をつぶって指さしちゃいましょう～。当たったものを食べるんです！"},{n:"nar",t:"バイヨックが目をつぶって指さしたのは、細麺のナムトック。一杯平らげて、小さな手帳に「おいしい。自分で選んだ（マリが指さすのを手伝った）」と書いた"}]
       :[{n:"nar",t:"結局バイヨックは前の人と同じものを頼んで一杯平らげ、小さな手帳に「おいしい。次は自分で選ぶ」と書いた"}])],
   ()=>fah&&[{n:"nar",bg:"camp",t:"日曜の夕方、ファーがジムの古い自転車の荷台をつかみ、バイヨックはサドルの上で体をこわばらせている"},
     {n:"npc",who:"バイヨック",t:"子どものころ、毎朝ジムのピックアップトラックを走って追いかけてた。自転車に乗せてくれる人なんて誰もいなかった"},
     {n:"fah",f:"happy",l:"casual",t:"前を見て！足を見ないの！ファーが持ってる、離さないから！"},
     {n:"nar",t:"ファーは広場の半分で手を離していた。バイヨックは気づかないままフェンスの端まで自分でこぎ、誰も見たことのない顔で振り返った"},
     {n:"npc",who:"バイヨック",t:"…嘘つき"},{n:"fah",f:"happy",l:"casual",t:"乗れたじゃん！ファーのおばあちゃんも、ファーにこうやって嘘ついたんだよ！"}]];
  let k=F.byV||0;
  if(k<V.length){while(k<V.length){const s=V[k]();k++;if(s){F.byV=k;F.byNext=absWeek(G)+(BY_GAP[k]||BY_DROP_GAP);return s;}}}
  const d=F.byD||0;for(let i=0;i<D.length;i++){const s=D[(d+i)%D.length]();if(s){F.byV=Math.max(k,V.length);F.byD=d+i+1;F.byNext=absWeek(G)+BY_DROP_GAP;return s;}}
  F.byNext=absWeek(G)+BY_DROP_GAP;return [{n:"nar",t:"バイヨックは夜明け前にリングを使いに来て、誰かが起きる前に帰っていった"}];}
EVENTS.push(
 {id:"by_visit",pri:2,look:"casual",bg:"gym",when:G=>byFree(G)&&!!(G.prodigy&&G.F[G.prodigy.B])&&G.F[G.prodigy.B].camp!=="player"&&absWeek(G)>=(G.flags.byNext!=null?G.flags.byNext:G.flags.byFree+BY_GAP[0])&&!(G.F[G.prodigy.B].injury>0),
  steps:[{inject:G=>byVisitSteps(G)},{fx:G=>{delete G.seen.by_visit;}}]});

/* v1.89.27: Petchara stays Golden Tiger — she becomes its captain, keeps an eye on Kati, takes the boss's anger, and sends Kati a challenge letter every year */
const PC_GAP=[0,6,7,8],PC_DROP_GAP=11;
function pcVisitSteps(G){const F=G.flags,kati=inCamp(G,"kati"),ploy=inCamp(G,"ploy");
  const V=[
   ()=>[{n:"nar",bg:"market",t:"真昼。タオケー・スアが市場の真ん中で新しい看板のお披露目をしている。一面ペチャラーの写真で、その下に「黄金虎・キャプテン」"},
     {n:"npc",who:"タオケー・スア",t:"（マイクで）誰が来ようが去ろうが関係ない！黄金虎にはペチャラー一人いれば十分だ！"},
     {n:"nar",t:"ペチャラーは炎天下で二時間近く、カメラに笑い続けている。顔は汗だくなのに、ジムの誰一人、水の一杯も差し出さない"},
     ...(kati?[{n:"kati",f:"sad",l:"casual",t:"あの笑い方、見たことあります… 一年目のプロイ先輩とそっくりです"}]:[]),
     ...(ploy?[{n:"ploy",f:"sad",l:"casual",t:"あの看板、前は私の顔だった… どのイベントでも、ああやって炎天下に立ってた。大丈夫かなんて、一度も聞かれなかったよ"}]:[]),
     {choice:[{t:"ペチャラーに冷たい水を買っていく",mem:{ploy:"私があのジムにいた頃、こんなことをしてくれる人は一人もいなかった… ペチャラーの分も、ありがとう",kati:"ペチャラーさんが、お水を持ってきてくれた人がいるって話してくれました。誰なのか、すぐ分かりましたよ"},then:[{n:"nar",t:"ペチャラーは一気に飲み干すと、タオケーが振り向く前に空のボトルを急いでグローブのバッグに隠した"},{n:"npc",who:"ペッチャラー",t:"…ありがとう。誰にも言わないで"}]},
       {t:"通り過ぎる。あっちのジムのことだ",nk:1,then:[{n:"coach",t:"それでいい。ジムはジムだ…だがワシはあの子の顔を覚えたぞ"}]}]}],
   ()=>kati&&[{n:"nar",bg:"camp",t:"夜明け前、ジムの裏の丘で、誰かが茂みの陰に隠れて小さなノートを持っている。金縁の黒い衣装が半分のぞいている"},
     {n:"kati",f:"surprised",l:"train",t:"ペチャラーさん！？わたしの練習をのぞきに来たんですか"},{n:"npc",who:"ペッチャラー",t:"タオケーに、あなたが何の練習をしてるか記録してこいって言われた"},
     {n:"kati",f:"happy",l:"train",t:"じゃあ下りてきて近くで見ればいいじゃないですか！丘の上からじゃ足が見えませんよ"},
     {n:"nar",t:"ペチャラーは長いことためらってから下りてきてリングの脇に立ち、カティが蹴る技を一つ残らず記録した。でもカティがしくじって転ぶと、思わず笑ってしまった"},
     {n:"npc",who:"ペッチャラー",t:"…毎日こんな練習してるの。転んでも、一緒に笑ってくれる人がいる"},
     {choice:[{t:"ペチャラーを誘って、一ラウンドだけ一緒にミットを蹴る",fx:G2=>{const k=G2.F.kati;k.morale=Math.min(100,(k.morale||0)+3);},then:[{n:"nar",t:"二人は汗だくになるまでクルー・デーンの持つミットを交代で蹴った。クルー・デーンは腕が取れると文句を言いながらも、ミットを下ろさなかった"},{n:"npc",who:"ペッチャラー",t:"敵と練習したって、タオケーには言わないで"},{n:"kati",f:"happy",l:"train",t:"わたし、敵じゃありません。ライバルです！"}]},
       {t:"何を記録してもいい、うちのジムに秘密はないとペチャラーに言う",then:[{n:"npc",who:"ペッチャラー",t:"秘密のないジム…うちのジムじゃ、ごはんを食べるのにも許可がいるのに"}]}]}],
   ()=>prodN(G,"kati")>=1&&[{n:"nar",bg:"market",t:"月曜の朝市。スア・タオケーがコーヒー屋の前でペチャラーを怒鳴りつけている。市場じゅうの人が振り向くほどの大声だ"},
     ...(ploy&&byFree(G)?[{n:"npc",who:"タオケー・スア",t:"また小さなジムの子に負けやがって！プロイも出ていった、バイヨックも出ていった、お前が次か！"},{n:"npc",who:"ペッチャラー",t:"私はどこにも行きません、タオケー"}]:ploy?[{n:"npc",who:"タオケー・スア",t:"またあの小さいジムの子に負けたのか！プロイはもう出ていった。次はお前か！"},{n:"npc",who:"ペッチャラー",t:"私はどこにも行きません、タオケー"}]:[{n:"npc",who:"タオケー・スア",t:"またあの小さいジムの子に負けたのか！お前にいくら注ぎこんだと思ってる！"},{n:"npc",who:"ペッチャラー",t:"…すみません、タオケー。"}]),/* v1.91.600: he only names the ones who have really left */
     ...(kati?[{n:"kati",f:"angry",l:"casual",t:"タオケー！ペチャラーさんはすごくいい試合をしたんですよ、わたし負けそうだったんですから！"}]:[]),
     {choice:[{t:"割って入り、勝ち負けはリングの常だと言う",then:[{n:"npc",who:"タオケー・スア",t:"シリチャイジムがワシに説教するな！"},{n:"nar",t:"タオケーは足を踏み鳴らして去っていった。ペチャラーはしばらくじっと立っていたが、やがてあなたに小さく頭を下げた"}]},
       {t:"ペチャラーを朝ごはんに誘う",then:[{n:"nar",t:"ペチャラーは首を振った。けれどお腹の音が店じゅうに響いた。"},{n:"npc",who:"ペッチャラー",t:"…うちのジムは十キロ走りきってから朝ごはん。今日はまだ走り終わってない。"}]}]}],
   ()=>(ploy||kati)&&[{n:"nar",bg:"river",t:ploy?"お寺の祭りのあと、川べりのアメリカネムノキの下で、ペチャラーがプロイを待っていた":"お寺の祭りのあと、川べりのアメリカネムノキの下で、ペチャラーがカティを待っていた"},
     ...(ploy?[{n:"npc",who:"ペッチャラー",t:"プロイ先輩…出ていって、幸せですか"},{n:"ploy",f:"sad",l:"casual",t:"幸せ。でも痛い。あそこにいたみんなは、私のチームだったから"},
         {n:"npc",who:"ペッチャラー",t:"私は出られません。ジムにはあと十一人練習生がいて、朝のランニングに連れていく人が必要なんです。私が出ていったら、誰もあの子たちの面倒を見られない"},{n:"ploy",f:"happy",l:"casual",t:"じゃああなたは私よりいいキャプテンだね。私は練習生が何人いるかなんて、数えたこともなかった"}]
       :[{n:"npc",who:"ペッチャラー",t:"ジムを移ろうと思ったことはある？"},{n:"kati",f:"happy",l:"casual",t:"ないです。このジムはわたしの家ですから"},
         {n:"npc",who:"ペッチャラー",t:"私も移らない。あと十一人の練習生が、朝のランニングに連れていってくれる人を必要としてる"},{n:"kati",f:"happy",l:"casual",t:"じゃあペチャラーさんは、あなたのジムの心臓なんですね"}]),
     {n:"nar",t:"（ペチャラーはキャプテンとして黄金虎に残る・毎年カティに挑戦状を送ってくる）"}]];
  const D=[
   ()=>kati&&[{n:"nar",bg:"camp",t:"ジムの門にメモが挟まっていた。「次はあなたの回し蹴りへの対策ができた — ペチャラー」。紙の隅には子どもの字で「ペチャラー姉さん、一晩じゅう練習してたよ」と書き足してある"},{n:"kati",f:"happy",l:"casual",t:"向こうのジムの練習生が、またこっそり告げ口してます！"}],
   ()=>[{n:"nar",bg:"fair",t:"土曜の夜のお寺の祭り。ペチャラーが黄金虎の練習生を十数人連れて回り、一人ずつに列に並んでお菓子を買ってあげている。シリチャイジムの面々に気づくと怖い顔をしてみせたが、手には綿あめを持ったままだ"}],
   ()=>byFree(G)&&[{n:"nar",bg:"market",t:"市場に噂が流れた。ペチャラーとバイヨックが、一人はもうジムを出たのに、川沿いのお寺の境内でこっそり一緒に練習しているという"},{n:"coach",t:"あのタオケーはまだ知らないだろうな。言うんじゃないぞ"}]];
  let k=F.pcV||0;
  if(k<V.length){while(k<V.length){const s=V[k]();k++;if(s){F.pcV=k;F.pcNext=absWeek(G)+(PC_GAP[k]||PC_DROP_GAP);return s;}}}
  const d=F.pcD||0;for(let i=0;i<D.length;i++){const s=D[(d+i)%D.length]();if(s){F.pcV=Math.max(k,V.length);F.pcD=d+i+1;F.pcNext=absWeek(G)+PC_DROP_GAP;return s;}}
  F.pcNext=absWeek(G)+PC_DROP_GAP;return [{n:"nar",t:"朝五時から黄金虎の笛が聞こえる。ペチャラーがまた練習生を連れて、シリチャイジムの前を走り抜けていった"}];}
EVENTS.push(
 {id:"pc_visit",pri:2,look:"casual",bg:"market",when:G=>{const id=G.prodigy&&G.prodigy.A,f=id&&G.F[id];if(!f||f.camp!=="rival"||(G.season||1)<2)return false;G.flags=G.flags||{};
    if(G.flags.pcNext==null)G.flags.pcNext=absWeek(G)+(G.flags.ployW!=null&&absWeek(G)-G.flags.ployW>6?0:6);return absWeek(G)>=G.flags.pcNext&&!(f.injury>0);},
  steps:[{inject:G=>pcVisitSteps(G)},{fx:G=>{delete G.seen.pc_visit;}}]});

// Year 4: Pailin, Ploy's older sister, brings Vector Gym to the province.
// Year 5 closes the main story. From year 6 Pailin returns every year (free mode) and her lines follow the year and the record.
const vecRec=(G,s)=>((G.vecRec||{})[s==null?(G.season||1):s])||{w:0,l:0};
const vecAll=G=>Object.values(G.vecRec||{}).reduce((a,r)=>({w:a.w+(r.w||0),l:a.l+(r.l||0)}),{w:0,l:0});
const vecPick=(G,arr)=>{const k=(G.season||1)-(G.arcs&&G.arcs.vector||1)-(vecLeg(G)?2:1);return arr[((k%arr.length)+arr.length)%arr.length];}; /* v1.91.249: counted from the arc, not the calendar */
EVENTS.push(
 {id:"y4_pailin_arrive",pri:3,look:"fight",bg:"hall",when:G=>vecLeg(G)&&arcYear(G,"vector")===1&&G.week>=3&&!!G.F.pailin,steps:[
  {n:"nar",t:"バンコクから来た黒と紫のワゴン車が県のリングの前に止まった。黒いコートの女性が先に降り、続いて試合分析用のカメラを運ぶスタッフたちが降りてきた"},
  {n:"pailin",f:"happy",t:"私はパイリン。ベクタージムの代表です。うちはすべての段階でスポーツ科学を使っています…でも数字が代わりに戦ってくれたことは一度もない。最後はやっぱり、リングに上がる勇気のある人が必要なんです"},
  {inject:G=>G.F.ploy&&G.F.ploy.met?[{n:"ploy",f:"surprised",t:"パイリン姉さん…もうチェンマイには戻らないって言ってたのに"},{n:"pailin",f:"angry",t:"妹がどれだけ成長したか知りたくて戻ってきたの、プロイ"}]:[{n:"kati",f:"angry",t:"シリチャイジムは挑戦を受けます。でも選手はモルモットじゃありませんよ"},{n:"pailin",f:"happy",t:"言うじゃない。じゃあリングで証明しましょう"}]},
  {n:"nar",t:"パイリンの名前は一週間のうちにAクラスのランキングに現れ、ベクタージムからの最初の挑戦状がシリチャイに届いた"}]},
 {id:"y4_pailin_sister",pri:2,look:"casual",bg:"river",when:G=>vecLeg(G)&&arcYear(G,"vector")===1&&G.week>=17&&G.seen.y4_pailin_arrive&&!!G.F.ploy?.met,steps:[
  {n:"nar",t:"プロイがスマホで古い写真を開いた。姉がバンコクへ移る前、十代のパイリンが妹にバンテージを巻いてあげている写真だ"},
  {n:"ploy",f:"sad",t:"姉さんは毎試合私のコーナーに立ってくれた。でも大きなジムに入ってから、人を数字として話すようになった…本当に変わったのか、負けるのが怖いだけなのか、まだわからない"},
  {choice:[{t:"プロイに自分でお姉さんと話させる",fx:G=>add(G,"ploy","trust",4),then:[{n:"ploy",f:"happy",t:"そう。これは私が自分で姉さんに聞かなきゃいけないこと。誰かに決めてもらうことじゃない"}]},{t:"リングの上でプロイが姉の影になる必要はないと言う",fx:G=>add(G,"ploy","bond",4),then:[{n:"ploy",f:"angry",t:"私のやり方で戦う。姉さんにその目で見せてやる"}]}]}]},
 {id:"y4_pailin_warning",pri:2,look:"casual",bg:"camp",when:G=>vecLeg(G)&&arcYear(G,"vector")===1&&G.week>=34&&G.seen.y4_pailin_arrive,steps:[
  {n:"nar",t:"バンコクからのニュース：ベクタージムは来年、パイリンが地方のジムから自ら選んだ選手を連れて戻ってくる"},
  {n:"pailin",f:"angry",t:"今年は腕前を見に来ただけ。来年はナイトとヴェガも連れてくる。そのときシリチャイがついてこられるか見ものね"},
  {n:"kati",f:"angry",t:"うちのジムは逃げません。来年リングで会いましょう"}]}
);

// Year 5: Vector comes back with a full team. The technology is useful; the conflict is the
// gym treating provincial fighters as test subjects. The arc resolves before the year ends.
EVENTS.push(
 {id:"y5_vector_arrive",pri:3,look:"casual",bg:"camp",when:G=>vecLeg(G)&&arcYear(G,"vector")===2&&G.week>=3&&!!G.F.vector_A,steps:[
  {inject:G=>G.seen.y4_pailin_arrive?[{n:"nar",t:"年の初め、パイリンは宣言どおり戻ってきた。今回は自らシリチャイジムの門をくぐり、後ろには黒と紫の練習着の女性が分厚いファイルを持ってついてくる"},{n:"pailin",f:"happy",t:"戻ってくるって言ったでしょ。今年のベクターはフルメンバーよ"}]:[{n:"nar",t:"バンコクから来た黒と紫のワゴン車がシリチャイジムの前に止まった。黒いコートの女性がスタッフを率いて入ってくる"},{n:"pailin",f:"happy",t:"私はパイリン。プロイの姉で、ベクタージムの代表です。今年は、シリチャイジムがどれだけ戦えるのか見に来ました"}]},
  {n:"npc",who:"メーサー・ベクターのスカウト",t:"こんにちは、メーサーです。元ベクターの選手で、今はスカウトをしています。地方の有望な選手を探して、うちのスポーツ科学プログラムに招いているんです。交通費も健康診断代も全部こちらで持ちますよ"},
  {n:"kati",f:"pout",t:"でもどうして申込書には、「選手」より大きな字で「実験参加者」って書いてあるんですか"},
  {n:"pailin",f:"angry",t:"正確なデータは選手をより安全にします。でも正確にするには、すべてを測らせてくれる人が必要なんです"},
  {choice:[{t:"先に契約書と選手の権利を見せてほしい",fx:G=>{add(G,"kati","trust",4);G.flags.vectorContract=1;},then:[{n:"npc",who:"メーサー",t:"…わかりました。実は、私自身も読んでほしいと思っているページがあるんです"}]},{t:"うちのジムは自分で決める、選手はモルモットじゃないと伝える",fx:G=>{add(G,"kati","bond",4);G.rep+=.5;},then:[{n:"kati",f:"happy",t:"わたしはシリチャイジムの名前でリングに上がります"}]}]}]},
 {id:"y5_vector_fighters",pri:2,look:"fight",bg:"hall",when:G=>vecLeg(G)&&arcYear(G,"vector")===2&&G.week>=9&&!!G.F.vector_B,steps:[
  {n:"nar",t:"ベクタージムの記者会見。AクラスのナイトとBクラスのヴェガがお披露目された。二人とも黒と紫のコートを着て、背後のスクリーンには心拍のグラフが流れ続けている"},
  {n:"npc",who:"ナイト・Aクラス",t:"私はウボンの小さなジムから来た。分析機器を使えるようになって初めて、前の先生が教える時間のなかった間違いが見えたんだ"},
  {n:"npc",who:"ヴェガ・Bクラス",t:"データは好きだよ。でも機械が休むべきだって警告しても、ジムは練習を続けろって言う…その数字を見る人は誰もいない"},
  {n:"nar",t:"二人の名前は今年の試合スケジュールに載り、ベクタージムからの挑戦状がまた何通もシリチャイに届いた"}]},
 {id:"y5_vector_contract",pri:3,look:"casual",bg:"night",when:G=>vecLeg(G)&&arcYear(G,"vector")===2&&G.week>=18&&G.seen.y5_vector_arrive,steps:[
  {n:"nar",t:"メーサーが新しい契約書を持って戻ってきた。ある一行が赤ペンで囲まれている。「選手が離脱した後も、ジムは選手の身体データを保持し続けることができる」"},
  {n:"npc",who:"メーサー",t:"地方の子をバンコクに連れていくのは、その子を助けることだと思っていました。でもテストの結果が悪かったとたんに名前を消された子もいた…このことを伝えずに、もう誰も誘いたくないんです"},
  {n:"pailin",f:"angry",t:"その規則は私が作った。選手を傷つけるなら、私が直さなきゃいけない…でも、私が勝つための戦いをやめるとは思わないで"},
  {inject:G=>inCamp(G,"rin")?[{n:"rin",f:"angry",t:"データは本当に作戦の役に立ちます。でもデータの持ち主は選手であるべきです。ジムじゃなく"}]:[{n:"kati",f:"angry",t:"体は戦う人のものです。どこのジムのものでもありません"}]},
  {choice:[{t:"メーサーに契約書を直してもらい、選手に自分で決めさせる",fx:G=>{G.flags.vectorEthics=1;add(G,"rin","trust",5);},then:[{n:"npc",who:"メーサー",t:"ありがとうございます。その言葉、代表に私から伝えます"}]},{t:"県内の選手たちに契約条項について注意を呼びかける",fx:G=>{G.flags.vectorEthics=2;G.rep+=1;},then:[{n:"kati",f:"angry",t:"うちのジムは誰にもどこへ行くなとは言いません。ただ、何にサインするのか先に知ってほしいだけです"}]}]}]},
 {id:"y5_vector_challenge",pri:2,look:"casual",bg:"hall",when:G=>vecLeg(G)&&arcYear(G,"vector")===2&&G.week>=36&&G.seen.y5_vector_fighters,steps:[
  {n:"nar",t:"年末、ベクターは分厚い報告書の束を抱えて県のリングに戻ってきた。パイリンは、統計でほぼすべての試合結果を予測できたと発表した"},
  {n:"pailin",f:"happy",t:"ほぼすべて、ね。予測できなかった部分こそ、私が今も自分で戦っている理由よ"},
  {n:"kati",f:"happy",t:"じゃあリングの上には、まだ数字にわからないことがあるんですね"},
  {inject:G=>G.h2h&&((G.h2h.vector_A||{}).w||(G.h2h.vector_B||{}).w)?[{n:"npc",who:"ナイト",t:"私は一度あなたたちに負けた。数字は、あなたたちがラウンドの途中であんなに作戦を変えられるとは教えてくれなかった"}]:[{n:"npc",who:"ヴェガ",t:"また当たることがあったら、試合後の検査結果で名前を消される心配なしに戦いたい"}]}]},
 {id:"y5_vector_resolve",pri:3,look:"casual",bg:"hall",when:G=>vecLeg(G)&&arcYear(G,"vector")===2&&G.week>=41&&G.seen.y5_vector_contract,steps:[
  {n:"nar",t:"年末決戦の前夜、メーサーがベクターのコーナーの横に新しい掲示を貼った。「選手には、検査を止める権利、練習を止める権利、自分のデータを持ち帰る権利がある」"},
  {n:"npc",who:"ヴェガ",t:"パイリン代表が、みんなの前で古い契約書を破ったんです。今は私たち、試合も休みの日も自分で選べるようになりました"},
  {n:"pailin",f:"sad",t:"勝ちさえすれば、すべては自然と正しくなると思ってた。本当は、戦う人に選ぶ権利がなければ、どんなにいいデータでも間違った使われ方をする"},
  {inject:G=>inCamp(G,"ploy")?[{n:"ploy",f:"happy",t:"パイリン姉さん…これが私の知ってる姉さんだ"},{n:"pailin",f:"happy",t:"まだ感動するのは早いよ、プロイ。まだあなたに勝ってないんだから"}]:[{n:"kati",f:"happy",t:"これなら、戦いがいがあります"}]},
  {n:"pailin",f:"angry",t:"でも覚えておいて。ベクターはバンコクに永久に帰るわけじゃない。来年も、その次の年も、毎年シリチャイに挑戦しに戻ってくる。あなたたちに勝つまでね"},
  {n:"coach",t:"あはは、ジムの宿命のライバルができたな。じゃあうちも毎年もっと練習しないとな"}]}
);

// Year 6 onward (free mode): Pailin returns every year. Lines follow the year, last year's record and who is in camp.
EVENTS.push(
 {id:"vector_annual_return",annual:true,pri:2,look:"casual",bg:"camp",when:G=>vecPost(G)&&G.week>=5&&!!G.F.pailin,steps:[
  {inject:G=>{const y=G.season,last=vecRec(G,y-1),all=vecAll(G);
    const open=vecPick(G,[`第${y}年目、あの黒と紫のワゴン車がまたジムの前に止まった。今度はナイトとヴェガがスタッフより先に降りてきた。それぞれ、自分で直した練習計画を手にしている`,
      `第${y}年目、最初の月が終わらないうちに、いつものように黒と紫の封筒がジムの門の前に置かれていた。中にはパイリンの字の挑戦状`,
      `第${y}年目、パイリンは朝五時にシリチャイジムに来て、挑戦しに来たのではなく一緒に練習しに来たかのように、ランニングコースで待っていた`,
      `第${y}年目、ベクタージムがチェンマイに小さな分所を開いた。看板には"選手リカバリーセンター・どのジムでも利用可"`]);
    const rec=last.w+last.l===0?"去年はあなたたち、私の挑戦を一試合も受けなかった。今年は逃げられないわよ"
      :last.w>last.l?`去年、シリチャイはベクターに ${last.w} 試合勝った。全部記録してある。今年は私がやり返す番`
      :last.w<last.l?`去年はベクターが ${last.l} 試合勝った。シリチャイジムがもう燃え尽きたなんて言わないでよ`
      :"去年はちょうど引き分け。答えのない数字は嫌い。今年は決着をつける";
    const out=[{n:"nar",t:open},{n:"pailin",f:last.w>last.l?"angry":"happy",t:rec}];
    if(all.w+all.l>=6)out.push({n:"npc",who:"メーサー",t:`今の通算成績、シリチャイの ${all.w} 負け ${all.l} 勝です…代表はこの数字をベッドの横に貼ってますよ`});
    out.push(inCamp(G,"ploy")?{n:"ploy",f:"happy",t:vecPick(G,["姉さん、去年より来るのが早いね","今年は姉さんの髪が伸びたね。でもパンチは相変わらず重いんだろうな","パイリン姉さん、今年は挑戦の前にうちのジムでごはん食べていきなよ","姉さんのムエタイを記録する新しいノート、用意してあるよ"])}
      :{n:"kati",f:"happy",t:vecPick(G,["挑戦を受けます。でも、みんなを予定どおり休ませてくださいね","また来たんですか！…いいですよ、わたしも待ってました","今年はうちのジム、ずっと強くなってますよ。油断しないでくださいね","シリチャイジムはいつでも準備できています"])});
    return out;}}]},
 {id:"vector_annual_plan",annual:true,pri:2,look:"casual",bg:"hall",when:G=>vecPost(G)&&G.week>=28&&!!G.F.vector_B,steps:[
  {inject:G=>[{n:"nar",t:vecPick(G,["中間決戦の前、ベクターがナイトとヴェガの試合映像を送ってきた。交換として、うちのジムの練習計画を見せてほしいという","ベクターの研究者ドクター・ウィーラーが、新しい回復研究の結果をシリチャイジムに送ってきた。練習データとの交換を求めている","ヴェガが一人でジムに立ち寄り、ベクターの練習計画のファイルを差し出して、うちの計画も見せてほしいと言った","ナイトから、中間決戦の前に試合映像を交換したいと直接電話があった。パイリンも知っていて、止めなかったという"])}]},
  {choice:[{t:"選手に確認してから練習データを交換する",fx:G=>roster(G).forEach(f=>add(G,f.id,"trust",2)),then:[{inject:G=>inCamp(G,"rin")?[{n:"rin",f:"happy",t:"全員が同意したデータなら、本当に役に立ちます"}]:[{n:"kati",f:"happy",t:"みんな自分で選びました。これなら安心です"}]}]},{t:"計画はしまっておいて、リングで会おう",fx:G=>roster(G).forEach(f=>add(G,f.id,"morale",4)),then:[{n:"npc",who:"ナイト",t:"いいわね。私もリングで本物を見るほうがいい"}]}]}]},
 {id:"vector_annual_letter",annual:true,pri:1,look:"casual",bg:"night",when:G=>vecPost(G)&&G.week>=46&&(G.seenY||{}).vector_annual_return===G.season,steps:[
  {inject:G=>{const r=vecRec(G),y=G.season;const body=r.w+r.l===0?"今年はリングで一度も当たらなかった。残念。来年はもっと早く挑戦状を送るわ"
     :r.w>r.l?`今年はシリチャイがベクターに ${r.w} 対 ${r.l} 勝。認めるわ。でもシーズン ${y+1} には新しい作戦を持って戻ってくる`
     :r.w<r.l?`今年はベクターが ${r.l} 対 ${r.w} 勝。まだへばらないでよ。シーズン ${y+1} には、もっと強いシリチャイと戦いたい`
     :`今年は引き分け ${r.w} 対 ${r.l}。シーズン ${y+1} には、必ずどちらかが勝つ`;
    return [{n:"nar",t:"年末、黒と紫の封筒の手紙がジムに届いた。誰もが知っている、鋭く整った字"},{n:"pailin",f:"happy",t:body},
      ...(inCamp(G,"ploy")?[{n:"ploy",f:"happy",t:"姉さん、また毎年より長い手紙を書いてる…来年、待ってるよ"}]:[])];}}]}
);
function vectorFightScene(G,b){const op=G.F[b.b];if(arcYear(G,"vector")<1||!op||!op.lab||b.vc==="fin")return null;G.seenY=G.seenY||{};
  const key="vector_face_"+op.id,first=G.seenY[key]!==G.season;G.seenY[key]=G.season;const y=G.season||1,late=arcYear(G,"vector")>=3;
  if(op.id==="pailin")return [{n:"nar",t:first?(late?`第${y}年目、パイリンは新しい黒と紫の衣装でリングに上がった。この戦いが毎年恒例の決戦だと誰もが知っているから、観客の声がすぐに大きくなる`:"パイリンは黒と紫の衣装でリングに上がった。分析画面には目もくれず、まっすぐシリチャイのコーナーを見つめている"):"パイリンが同じ年のうちに再びシリチャイジムに挑んできた。厳しい笑みは相変わらずだ"},
    {n:"pailin",f:"angry",l:"fight",t:b.a==="ploy"?(first?(late?"プロイ、今年も手加減しないよ、上がってきなさい！":"プロイ、ジムの名前の陰に隠れないで。あなたのムエタイを見せなさい！"):"この前だけじゃ足りない。もう一度あなたが戦うところを見たい"):(first?(late?`第${y}年目 回目。まだ私に負けるのに飽きないの？…冗談、来なさい！`:"データは私が勝つと言っている。でも自分の目で確かめたい"):"前の試合のリズムは全部記録してある。上がってきなさい！")},
    {n:b.a,f:"angry",l:"fight",t:b.a==="ploy"?"私は自分の名前で戦う。姉さん、よく見てて":"シリチャイジムは準備できています"}];
  return [{n:"nar",t:first?`黒と紫の衣装のベクターの選手がリングに上がる。背後の画面には動きのグラフが映っている：${G.F[b.a].name}`:`${op.name}再びシリチャイとの対戦。今回は、ゴングの前に分析画面が消された`},
    {n:"npc",who:op.name,t:op.id==="vector_A"?(first?"あなたの映像は全ラウンド見てきた。でも、決めるのはリングに上がってから":"今回はグラフだけじゃなく、自分の目であなたを読む"):(first?"昨日、機械に休めと言われたから休んだ。今日は戦う準備ができてる":"データは助けになる。でも最後の答えはグローブの中にある")},
    {n:b.a,f:"angry",l:"fight",t:"じゃあリングで測り合おう"}];}
function vectorResultScene(G,b,win){const op=G.F[b.b];if(arcYear(G,"vector")<1||!op||!op.lab)return null;G.seenY=G.seenY||{};
  G.vecRec=G.vecRec||{};const R=G.vecRec[G.season]=G.vecRec[G.season]||{w:0,l:0};if(win==="A")R.w++;else if(win==="B")R.l++;
  const key="vector_result_"+op.id;if(G.seenY[key]===G.season)return null;G.seenY[key]=G.season;
  if(op.id==="pailin")return [{n:"nar",t:"終了のゴング。パイリンは片方のグローブを外し、自らリングを横切って対戦相手のもとへ歩いていった"},
    {n:"pailin",f:win==="A"?"surprised":"happy",l:"fight",t:b.a==="ploy"?(win==="A"?"プロイ…あなたは本当に、自分のムエタイで私に勝ったね":"今日の負けはあなたの終わりじゃない。また私と戦いに戻ってきて"):(win==="A"?"いいね！今日は負けた。でも来年はもっと強くなる":"練習をやめないでよ。もっと強いあなたに会いたいから")},
    {inject:G=>b.a==="ploy"?[{n:"ploy",f:"happy",l:"fight",t:"来年また会いましょう、姉さん。今度はリングを降りてから話もしようね"}]:[{n:b.a,f:"happy",l:"fight",t:"挑戦を受けます。来年また"}]}];
  return [{n:"nar",t:"試合後、ベクターの選手は自分で心拍計のベルトを外し、シリチャイの選手とグローブを合わせに来た"},
    {n:"npc",who:op.name,t:win==="A"?"今日はあなたに読まれた。新しいデータはこの試合から始めなきゃ":"今日は私の勝ち。でも次の試合、あなたが同じ戦い方をするとは思ってない"},
    {n:b.a,f:"happy",l:"fight",t:"また会おう。いつもどおり全力でね"}];}

// ===== v1.55: character cards (round 1) — earned in play, collected in an album, each one replays a side story =====
const CARD_R={N:{s:1,c:"#9aa3b5"},R:{s:2,c:"#4a9be0"},SR:{s:3,c:"#c46be0"},SSR:{s:4,c:"#f2c94c"}};
const CARDS={
 k_n1:{c:"kati",r:"N",t:"ガムテープだらけのサンドバッグ",hint:"カティが初勝利",bg:"gym",need:G=>(G.F.kati.rec||{}).w>=1,steps:[
  {n:"nar",t:"ジムで一番古いサンドバッグ。ガムテープで十七か所補修してある"},{n:"kati",f:"happy",l:"train",t:"どの補修跡も全部覚えてるんです。これは十二歳のとき蹴って破いたの。これはおじいちゃんに、リングに上がる準備ができたって言われたとき"},
  {n:"kati",f:"flustered",l:"train",t:"今日、マネージャーのもとで初めて勝ちました…十八個目を貼るテープを探さなきゃ"}]},
 k_r1:{c:"kati",r:"R",t:"夜中一時のカオマンガイ",hint:"カティとの親密度が「親友」に",bg:"night",need:G=>(G.F.kati.bond||0)>=40,steps:[
  {n:"nar",t:"夜中の一時。市場前のカオマンガイ屋だけがまだ開いている。カティは大盛りを二皿続けて頼んだ"},{n:"kati",f:"happy",l:"casual",t:"おじいちゃんは試合のあと、よくこの店に連れてきてくれたんです。負けても勝っても。お腹いっぱいになってから、ほかのことは考えろって"},
  {n:"kati",f:"flustered",l:"casual",t:"…わたしとおじいちゃんの秘密の店なんです。今はメンバーが一人増えました。誰にも言っちゃだめですよ"}]},
 m_n1:{c:"mali",r:"N",t:"最初の花輪",hint:"マリがジムに来て二週間",bg:"camp",need:G=>inCamp(G,"mali")&&(G.flags.maliInAbs!=null?gameWeek(G)-G.flags.maliInAbs>=2:true)&&G.week>=6,steps:[
  {n:"nar",t:"仏日の朝、マネージャーの机にジャスミンの花輪が一つ置いてあった。新人の腕とは思えないほど、ぎっしりきれいに編まれている"},{n:"mali",f:"flustered",l:"casual",t:"わたしが編んだんです！五歳のときからお母さんに教わってて、家では毎朝お寺の前で編んで売ってたんです"},
  {n:"mali",f:"happy",l:"casual",t:"これは売り物じゃないですよ、タダです！…次のはクルー・デーンとカティ先輩、それから棚のチャイじいさんの分です"}]},
 m_r1:{c:"mali",r:"R",t:"実家からのビデオ通話",hint:"マリとの親密度が「親友」に",bg:"camp",need:G=>(G.F.mali.bond||0)>=40,steps:[
  {n:"nar",t:"スマホの画面に子ども三人の顔がぎゅうぎゅうに映り、声をそろえて叫んだ。「マリ姉ちゃん勝った！？」"},{n:"mali",f:"happy",l:"casual",t:"勝ったよ！賞金はお母さんに振り込んだからね。全部お菓子に使っちゃだめだよ！"},
  {n:"mali",f:"flustered",l:"casual",t:"（スマホをあなたに渡して）…弟たちがマネージャーにあいさつしたいって。本当に優しい人なのかって聞くから、一番優しいって言っておきました"}]},
 r_n1:{c:"rin",r:"N",t:"黒い手帳",hint:"リンが入門",bg:"gym",need:G=>inCamp(G,"rin"),steps:[
  {n:"nar",t:"リンの黒い手帳が、リングの脇の椅子の上に開いたまま置いてある。どの行にも数字がぎっしり並んでいる"},{n:"rin",f:"flustered",l:"casual",t:"読むのは禁止です！…わかりました、一ページだけならいいです。このページはカティの最近三十日の蹴りの統計です"},
  {n:"rin",f:"happy",l:"casual",t:"前のジムにいたころから記録しているんです。でも見せてほしいと言われたことは一度もありませんでした…興味を持ってくれて、ありがとうございます"}]},
 r_r1:{c:"rin",r:"R",t:"三杯目のコーヒー",hint:"リンとの親密度が「親友」に",bg:"cafe",need:G=>(G.F.rin.bond||0)>=40,steps:[
  {n:"nar",t:"お寺の近くの小さなコーヒー屋。リンはその日三杯目のアメリカーノを頼んだ"},{n:"rin",f:"happy",l:"casual",t:"一杯目は目覚まし、二杯目は分析、三杯目は…"},
  {n:"rin",f:"flustered",l:"casual",t:"…三杯目には統計的な理由はありません。ただ、目の前の人ともう少し長く座っていたいだけです"}]},
 p_n1:{c:"ploy",r:"N",t:"プロイの左ひざ",hint:"プロイと初対戦",bg:"backstage",need:G=>{const h=(G.h2h||{}).ploy;return !!h&&(h.w+h.l+h.d)>=1;},steps:[
  {n:"nar",t:"初めて当たった試合のあと、プロイは選手控室の隅で左ひざにテーピングを巻いていた"},{n:"ploy",f:"angry",l:"fight",t:"何見てるの…この左ひざは十年鍛えてきた。くらった人はみんな覚えてる"},
  {n:"ploy",f:"flustered",l:"fight",t:"シリチャイジムでしょ…来年はもっと強い子をよこして。楽に勝つのは好きじゃない"}]},
 p_r1:{c:"ploy",r:"R",t:"リング裏の熱いお茶",hint:"プロイとの親密度が「親友」に",bg:"river",need:G=>(G.F.ploy.bond||0)>=40,steps:[
  {n:"nar",t:"スタジアムの裏の川べりで、プロイが水筒のお茶をコップ二つに注ぎ、こちらを見ないまま一つ差し出した"},{n:"ploy",f:"happy",l:"casual",t:"ウーロン茶。母さんが毎朝、練習に出る前に淹れてくれたの…ジムに住むようになってからは、自分で淹れてる"},
  {n:"ploy",f:"flustered",l:"casual",t:"…あなたの分まで淹れたんじゃない。多く淹れちゃっただけ。飲んで"}]},
 f_n1:{c:"fah",r:"N",t:"スタンプ十個",hint:"ファーがチャットを送ってくるようになった",bg:"night",need:G=>G.F.fah.met&&(G.F.fah.bond||0)>=15,steps:[
  {n:"nar",t:"夜中の二時、スマホが十回連続で震えた。全部怒った猫のスタンプだ"},{n:"fah",f:"angry",l:"casual",t:"なんで返事しないの！ファー十個も送ったのに！"},
  {n:"fah",f:"flustered",l:"casual",t:"…あんたがもう寝たか知りたかっただけ。別に何もないから。おやすみ！ファーの夢なんか見ないでよ！"}]},
 f_r1:{c:"fah",r:"R",t:"川べりの吸血鬼",hint:"ファーとの親密度が「親友」に",bg:"river_night",need:G=>(G.F.fah.bond||0)>=40,steps:[
  {n:"nar",t:"ハロウィンの夜、ファーはプラスチックの吸血鬼の牙をつけて、船着き場で水遊びをしていた"},{n:"fah",f:"happy",l:"casual",t:"子どものころ、ファーの誕生日はおばあちゃんとファーの二人だけだったの。おばあちゃんは八時には眠くなっちゃうから、ファーはおばけの格好して一人でお祝いの続きをしてた！"},
  {n:"fah",f:"flustered",l:"casual",t:"…今年は一緒に座ってくれる人がいる。これなら、もうおばけの格好しなくていいかもね"}]}};

/* v1.88 funny-condition cards — helpers read the fight log (G.cal holds our camp's bouts) */
const funCal=(G,id)=>(G.cal||[]).filter(c=>!id||c.a===id).slice().sort((x,y)=>(x.absWeek||0)-(y.absWeek||0));
const funKO1=(G,id)=>funCal(G,id).filter(c=>c.res==="W"&&/KO/.test(c.type||"")&&(c.cards||[]).length===1).length;
const funCount=(G,id,r)=>funCal(G,id).filter(c=>c.res===r).length;
function funStreak(G,id,r){let best=0,cur=0;for(const c of funCal(G,id)){if(c.res===r){cur++;best=Math.max(best,cur);}else cur=0;}return best;}
const funByOne=(G,id)=>funCal(G,id).filter(c=>c.res==="W"&&!/KO/.test(c.type||"")&&(c.cards||[]).length&&Math.abs(c.cards.reduce((s,x)=>s+x[0]-x[1],0))===1).length;
Object.assign(CARDS,{
 x_kati_r1:{c:"kati",r:"R",t:"1ラウンドで終了、クイッティアオはまだ茹で上がらない",hint:"カティが1ラウンドKO勝ちを2回",bg:"local",need:G=>funKO1(G,"kati")>=2,steps:[{"n":"nar","t":"1ラウンド目のゴングの余韻が消えないうちに、相手はキャンバスの上で十カウントを聞いていた。リングの前のクイッティアオ屋のおばさんは、麺をまだ半分しか茹でていない"},{"n":"npc","who":"リング前のクイッティアオ屋のおばさん","t":"前の試合も1ラウンド、今回も1ラウンド！ちょっとあんた、もう少し長く戦っておくれよ、おばさん売る暇もないじゃないの"},{"n":"kati","f":"flustered","l":"fight","t":"ごめんなさい、おばさん！…じゃあわたし麺茹でるの手伝います、クールダウン代わりに"},{"n":"nar","t":"その夜、観客はチャンピオンが茹でたクイッティアオを食べた。スープは少ししょっぱかったが、誰も言い出せなかった"}]},
 x_kati_sr1:{c:"kati",r:"SR",t:"五回負けた相手からの手紙",hint:"同じ相手に5回勝利",bg:"night",need:G=>Object.values(G.h2h||{}).some(h=>h.w>=5),steps:[{"n":"nar","t":"走り書きの手紙がジムに届いた。宛名は「ムエタイをやめさせてくれたシリチャイジムへ」"},{"n":"nar","t":"「あんたたちのジムに五回負けたから、代わりにボートヌードル屋を開いたよ。ムエタイより儲かってる。暇なら食べに来て、半額にしてあげる…でも店で試合するのは禁止」"},{"n":"kati","f":"flustered","l":"casual","t":"ちょっと申し訳ないです…でもボートヌードルは絶対食べに行きます"},{"n":"coach","t":"聞いた話じゃ、店のお客さんはうちの試合の観客より多いらしいぞ"}]},
 x_mali_r1:{c:"mali",r:"R",t:"ジム全員で激辛ソムタムのお祝い",hint:"マリが5連勝",bg:"food",need:G=>funStreak(G,"mali","W")>=5,steps:[{"n":"mali","f":"happy","l":"casual","t":"五連勝です！マリがお祝いにみんなのソムタムを作りますね。唐辛子は試合数と同じ五本！"},{"n":"nar","t":"マリの唐辛子五本は、プリッキーヌーを五つかみだった。クルー・デーンは一口目で三分間黙りこんだ"},{"n":"coach","t":"…水、誰か、水を持ってこい"},{"n":"mali","f":"flustered","l":"casual","t":"チャンピオンは辛いの食べられなきゃ！…マネージャーは辛くないのでもいいですよ。マリこっそり一皿作っておきました"}]},
 x_mali_n1:{c:"mali",r:"N",t:"慰めパーティー",hint:"ジムが4連敗",bg:"night",need:G=>inCamp(G,"mali")&&funStreak(G,null,"L")>=4,steps:[{"n":"nar","t":"四連敗。ジムはヤモリの鳴き声が聞こえるほど静まり返っていた。そこへマリがムーカタの鍋を広場の真ん中に引っぱり出した"},{"n":"mali","f":"happy","l":"casual","t":"新しいルールです！負けた人が最初のお肉を食べて、勝った人は負けた人のためにお肉を焼く…今は誰も勝ってないので、マリが焼きます！"},{"n":"nar","t":"夜更けになっても広場から笑い声が聞こえた。負けた試合の話をする人は、もう誰もいなかった"}]},
 x_rin_r1:{c:"rin",r:"R",t:"計画どおりの1ポイント",hint:"リンが1ポイント差の判定勝ち",bg:"local",need:G=>funByOne(G,"rin")>=1,steps:[{"n":"nar","t":"レフェリーが結果を発表した。リンが1ポイント差の判定勝ち。ジムのみんなはようやく息を吐いた"},{"n":"rin","f":"happy","l":"fight","t":"計画どおりです。体力を温存するため、1ポイント差で勝つよう計算していました"},{"n":"coach","t":"じゃあなんで5ラウンド目に手が震えてたの"},{"n":"rin","f":"flustered","l":"fight","t":"…あれは演技です。相手を油断させるための。この質問にはもう答えません"}]},
 x_rin_sr1:{c:"rin",r:"SR",t:"十五本目のテープ",hint:"リンがジムにいる間に対戦相手15人の映像を見終える",bg:"night",need:G=>inCamp(G,"rin")&&Object.keys(G.scoutAbs||{}).length>=15,steps:[{"n":"nar","t":"夜中の二時、映像室の明かりがまだついている。リンは十五本のテープと十五冊のノートに囲まれて座っていた"},{"n":"rin","f":"happy","l":"casual","t":"十五本目です。パターンを見つけました。この県の選手は全員、左の蹴りの前にまばたきします"},{"n":"rin","f":"flustered","l":"casual","t":"…あなた以外は。あなたは私を見るときにまばたきします。それが何を意味するのかまだわかりません。でも必ず答えを見つけます"}]},
 x_ploy_r1:{c:"ploy",r:"R",t:"猫が抱っこさせてくれた",hint:"プロイがジムにいる間にペットが4匹そろう（猫を含む）",bg:"camp",need:G=>inCamp(G,"ploy")&&(G.pets||[]).length>=4&&(G.pets||[]).some(p=>p.k==="cat"),steps:[{"n":"nar","t":G=>`ジムのペットは四匹になった。今朝、${petIntro(G,"cat")}はみんなの前を素通りして、いきなりプロイのひざに飛び乗った`},{"n":"ploy","f":"flustered","l":"casual","t":"…動かないで。動いた人は殴るから"},{"n":"nar","t":"プロイは二時間じっと座ったまま朝練をまるごと逃した。クルー・デーンも声をかけられなかった"},{"n":"ploy","f":"happy","l":"casual","t":"あったかいね…写真撮ったでしょ。私にも送って。どこにも載せちゃだめだからね"}]},
 x_ploy_r2:{c:"ploy",r:"R",t:"緊張なんてしてない",hint:"プロイがシリチャイジムの選手としてタイトルマッチに勝利",bg:"final",need:G=>(G.cal||[]).some(c=>c.a==="ploy"&&c.tier==="final"&&c.res==="W"),steps:[{"n":"nar","t":"プロイの腰にベルトが巻かれた。観客は総立ちで拍手したが、プロイは無表情で立っている"},{"n":"ploy","f":"happy","l":"fight","t":"緊張なんてしてない。こういう勝ち方はもう何度もしてきた"},{"n":"nar","t":"でもリングを降りるとき、プロイはコーナーポストに一度ぶつかり、小声でポストに謝った"},{"n":"ploy","f":"flustered","l":"fight","t":"…あなたは何も見てない。わかったね"}]},
 x_fah_n1:{c:"fah",r:"N",t:"勝者なし、ファー激怒",hint:"ファーがシリチャイジムの選手として引き分け",bg:"local",need:G=>funCount(G,"fah","D")>=1,steps:[{"n":"nar","t":"レフェリーが二人の手を上げた。引き分けだ。ファーはリングの真ん中で地団駄を踏んでいる"},{"n":"fah","f":"angry","l":"fight","t":"引き分けって何！？ファーわかんない！じゃあメダルは誰がもらうの！焼き鳥は誰がもらうの！"},{"n":"coach","t":"焼き鳥を半羽ずつ分ける"},{"n":"fah","f":"happy","l":"fight","t":"…半羽でもいいけど、ファーはもも肉ね！"}]},
 x_fah_r1:{c:"fah",r:"R",t:"ファーは泣いてない",hint:"ファーが3連敗",bg:"night",need:G=>funStreak(G,"fah","L")>=3,steps:[{"n":"nar","t":"三連敗。ファーは夕方じゅう姿を消し、サンドバッグの裏でひざに顔をうずめているところを見つけられた"},{"n":"fah","f":"pout","l":"casual","t":"ファー泣いてないから！目にほこりが入っただけ！このジムほこりっぽいの！"},{"n":"nar","t":"あなたが何も言わずに隣に座ると、ファーはゆっくり頭をあなたの肩にもたせかけた"},{"n":"fah","f":"flustered","l":"casual","t":"…明日、練習増やしていい？二倍。それと、ファーがここに座ってたこと誰にも言わないで"}]}});
// v1.90 (hidden): regional champions — an R card the first time the camp beats each of them in the visit duel
const RG_DUEL_W=(G,c)=>!!(G.region&&(G.region.duelWon||{})[c]);
Object.assign(CARDS,{
 rg_baibua_r:{c:"baibua",r:"R",rg:1,t:"最後のお皿",hint:"バイブアがジムに立ち寄ったとき勝負に勝つ",bg:"kitchen",need:G=>RG_DUEL_W(G,"baibua"),steps:[
  {n:"nar",t:"夜更け。みんな寝床へ散っていったが、台所ではまだ水の音がしている。バイブアが一人で最後の皿の山を洗っていた"},
  {n:"baibua",f:"happy",l:"casual",t:"手伝わなくて大丈夫ですよ。洗ってると楽しいんです…うちのジムでは、ごはんを食べるのはわたしと父の二人だけなんです"},
  {n:"baibua",f:"flustered",l:"casual",t:"こんなにお皿が多いってことは、このジムにはたくさんの人が一緒に暮らしてるんですね…帰りたくないなあ"}]},
 rg_tabtim_r:{c:"tabtim",r:"R",rg:1,t:"残念賞",hint:"タプティムがジムに立ち寄ったとき勝負に勝つ",bg:"night",need:G=>RG_DUEL_W(G,"tabtim"),steps:[
  {n:"tabtim",f:"happy",l:"casual",t:"負けたら残念賞がなきゃね！今夜はマネージャーさんがムーカタに連れてってくれるの"},
  {n:"nar",t:"その夜、ジムのみんなはムーカタの鍋を囲んだ。タプティムは一番いい焼き加減の肉を、誰より先にマネージャーの皿に入れた"},
  {n:"tabtim",f:"flustered",l:"casual",t:"…深く考えないでね。あれはちょっと焦げてただけだから、あはは"}]},
 rg_alicia_r:{c:"alicia",r:"R",rg:1,t:"カメラのない五分間",hint:"アリシアがジムに立ち寄ったとき勝負に勝つ",bg:"camp",need:G=>RG_DUEL_W(G,"alicia"),steps:[
  {n:"nar",t:"スポンサーのカメラクルーがジムの前までついてきた。アリシアはマネージャーの手首をつかんで事務所に引っぱりこみ、ドアに鍵をかけた"},
  {n:"alicia",f:"flustered",l:"casual",t:"しーっ！…五分ちょうだい。誰にも撮られない五分間"},
  {n:"alicia",f:"happy",l:"casual",t:"小さなジムとの勝負に負けたの、人生で初めて。不思議だね、全然悔しくない…勘違いしないでよ"}]},
 rg_chaba_r:{c:"chaba",r:"R",rg:1,t:"直し終わったフェンス",hint:"チャバーがジムに立ち寄ったとき勝負に勝つ",bg:"gymdusk",need:G=>RG_DUEL_W(G,"chaba"),steps:[
  {n:"nar",t:"チャバーが一列丸ごと直し終えたフェンスの向こうに日が沈んでいく。チャバーは材木の山に座って休み、何も言わない"},
  {n:"nar",t:"マネージャーが隣に座ると、チャバーはこちらを見ないまま水のボトルを滑らせてよこした"},
  {n:"chaba",f:"happy",l:"casual",t:"…このジム、走るの速い"},
  {n:"chaba",f:"flustered",l:"casual",t:"このフェンスはあと十年もつ…本当かどうか、見に来ればいい"}]}});
function cardCheck(G){if(G&&(G.casual||G.demo))return []; /* v1.91.578: the demo opened with seven card windows in a row */ /* v1.91.418 (Man): no story cards in Quick Mode */G.cards=G.cards||{};const got=[];for(const id in CARDS){if(G.cards[id])continue;const C=CARDS[id];if(C.g)continue;try{if(C.need(G)){G.cards[id]={n:1,lv:1,wk:absWeek(G),seen:false};got.push(id);G.dust=(G.dust||0)+5;}}catch(e){}}return got;}


// v1.60: cards round 3 — festival nights and the first pet
Object.assign(CARDS,{
 f_pet:{c:"kati",r:"N",t:"最初のもふもふメンバー",hint:"最初のペットをジムに迎える",bg:"camp",need:G=>(G.pets||[]).length>=1,steps:[
  {n:"nar",t:"ある朝、カティが起きると、新しいジムのメンバーが干してあったバンテージの上で丸くなって寝ていた"},
  {n:"kati",f:"pout",l:"casual",t:"それわたしのバンテージ！…いいよ、今日はあげる。でも明日は返してね"},
  {n:"coach",t:"チャイじいさんの時代、このジムは広場いっぱいに犬や猫がいた。じいさんは、動物がいたがるジムは心の優しいジムだって言ってたな"},
  {n:"kati",f:"happy",l:"casual",t:"じゃあうちのジム、また優しいジムに戻ったんですね…マネージャー、この子のごはん皿を買ってきますね"}]},
 f_ny:{c:"kati",r:"R",t:"屋根の上の花火一発",hint:"ジム全員で年越しを祝う",bg:"rooftop",need:G=>(G.flags.fc_ny||0)>=1,steps:[
  {n:"nar",t:"トタン屋根は昼の日差しでまだ温かい。チェンマイの街の灯りが遠くできらめいている"},
  {n:"kati",f:"happy",l:"casual",t:"子どものころ、おじいちゃんは毎年わたしを抱えてここに上がって花火を見せてくれたんです。ここはジムのVIP席だって"},
  {n:"kati",f:"flustered",l:"casual",t:"おじいちゃんがいなくなった年は、一人でここに座ったんです…すごく静かでした"},
  {n:"nar",t:"彼女が振り向いたちょうどそのとき、花火が一つ金色に弾けた"},
  {n:"kati",f:"happy",l:"casual",t:"今年はもう静かじゃありません。VIP席が満席です"}]},
 f_kt:{c:"kati",r:"R",t:"八段目の花びら",hint:"ジムの仲間とピン川でロイクラトン",bg:"loy_night",need:G=>(G.flags.fc_kt||0)>=1||!!G.seen.loykrathong,steps:[
  {n:"nar",t:"カティのバナナの葉のクラトンは七段の花びらがきれいにそろっている。でも八段目は、いつもクラトン本体より先に流れていってしまう"},
  {n:"kati",f:"pout",l:"casual",t:"十年こうやって折ってるんです。八段目は一度もくっついたことがありません"},
  {n:"kati",f:"sad",l:"casual",t:"おじいちゃんは、八段目はまだ来ていない人のものだって言ってました。先に流れていって待っててもらうんだって"},
  {n:"kati",f:"flustered",l:"casual",t:"…今年は、ちょうどマネージャーのほうに流れていきましたね。は、は、偶然ですね"}]},
 f_sk:{c:"kati",r:"R",t:"ジムの前の水かけ合戦",hint:"ジムのみんなとソンクラーンを楽しむ",bg:"songkran",need:G=>(G.flags.fc_sk||0)>=1||!!G.seen.songkran,steps:[
  {n:"nar",t:"カティはサンドバッグの陰に潜み、ジムで一番大きな水桶を両手で抱えている"},
  {n:"kati",f:"happy",l:"casual",t:"しーっ、マネージャー。クルー・デーンが来ます。クルーに水をかけるんです、今年こそ！"},
  {n:"coach",t:"カティ、見えてるぞ。そんなでかい桶、サンドバッグの陰に隠せるわけないだろ"},
  {n:"nar",t:"次の瞬間、カティもマネージャーも、クルー・デーンのホースで全身びしょ濡れになった"},
  {n:"kati",f:"surprised",l:"casual",t:"ずるい！クルー、ホース使った！…マネージャー、何笑ってるんですか、マネージャーも濡れてるんですよ！"}]}});

// v1.63: cards round 3 — the big moments (SR/SSR), full hearts and birthdays
const wonTitle=(G,id)=>Object.values(G.champ||{}).includes(id)||(G.titles||[]).some(t=>Object.values(t.champ||{}).includes(id));
const bdGot=(G,id)=>!!(G.bday&&G.bday[id])||!!(G.seenY&&G.seenY["bday_"+id]);
Object.assign(CARDS,{
 e_champ:{c:"kati",r:"SSR",t:"おじいちゃんの写真の前のベルト",hint:"県王座を獲得",bg:"camp",need:G=>wonTitle(G,"kati")||wonTitle(G,"mali"),steps:[
  {n:"nar",t:"その夜更け。みんな眠ってしまい、チャイじいさんの写真の祭壇の前に、ろうそくが一本だけ灯っている"},
  {n:"nar",t:"そこにチャンピオンベルトが置かれていた。隣には、おじいさんがジムを開いた日に描いたベルトの鉛筆画。ぞっとするほどそっくりだ"},
  {n:"kati",f:"sad",l:"casual",t:"おじいちゃん…持ってきましたよ。少し遅くなっちゃって、ごめんなさい"},
  {n:"kati",f:"flustered",l:"casual",t:"マネージャー、なんで起きてきたんですか…大丈夫です、一緒に座りましょう。おじいちゃんも、これを家に連れ帰ってくれた人の顔を見たいと思うから"},
  {n:"coach",t:"（暗がりで、クルー・デーンがずっとドアにもたれていた）…チャイ、見てるか。お前の孫がやったぞ"},
  {n:"kati",f:"happy",l:"casual",t:"このジムはもう、おじいちゃん一人のジムじゃないんです。わたしたちみんなのもの…マネージャーのものでもあるんです"}]},
 e_beatploy:{c:"ploy",r:"SR",t:"天才が負けた日",hint:"公式戦でプロイを倒す",bg:"ring",need:G=>(G.flags.beat_ploy||0)>=1,steps:[
  {n:"nar",t:"リング裏の選手控室。プロイはゆっくりとバンテージをほどいている。黄金虎の誰も近づけない中、カティだけが歩み寄り、黙ってもう片方をほどくのを手伝った"},
  {n:"ploy",f:"sad",l:"fight",t:"…シリチャイジムのマネージャー。負けた人を見に来たの"},
  {n:"ploy",f:"happy",l:"fight",t:"そんな顔しないで。悔しくない。不思議だね…すっきりしてる"},
  {n:"ploy",f:"happy",l:"fight",t:"十二歳のときから、みんなに負けちゃだめだって言われてきた。今夜負けた。それでも世界は終わらなかった"},
  {n:"ploy",f:"flustered",l:"fight",t:"あの子に伝えて。次の私は、負けられない天才じゃない。本気であの子に勝ちたい対戦相手になるって"}]},
 e_fahjoin:{c:"fah",r:"SR",t:"銀髪のお引っ越し",hint:"ファーがシリチャイジムに移籍",bg:"camp",need:G=>inCamp(G,"fah"),steps:[
  {n:"nar",t:"ファーのシリチャイジム初日。かばんを三つ運んできた。二つは服、もう一つはヘアスプレーと水鉄砲"},
  {n:"fah",f:"happy",l:"casual",t:"ファーの部屋どこ！…ここ？狭っ！…でも窓から山が見える。オッケー、ここにする！"},
  {n:"fah",f:"flustered",l:"casual",t:"黄金虎では、ファーはいつも一人でごはんを食べてた。コーチが、スター選手は誰とも親しくなるなって"},
  {n:"fah",f:"flustered",l:"casual",t:"ここではみんな一緒にごはんを食べて、卵焼きの取り合いまでする…ファーこういうの好き。誰にも言わないでよ"},
  {n:"fah",f:"happy",l:"casual",t:"銀髪はファーのものなんだから！真似して染めたら蹴る！…マネージャーは例外、染めてもいいよ"}]},
 e_ployjoin:{c:"ploy",r:"SR",t:"シリチャイでの最初の一杯のお茶",hint:"プロイがシリチャイジムに移って療養",bg:"camp",need:G=>inCamp(G,"ploy"),steps:[
  {n:"nar",t:"初日の夜明け前、プロイは誰より早く起き、松葉杖でゆっくりとジムの小さな台所へ行ってお湯を沸かした"},
  {n:"ploy",f:"happy",l:"casual",t:"あなたも早起きなんだ…母さんが持たせてくれたウーロン茶。一緒に飲む？"},
  {n:"ploy",f:"sad",l:"casual",t:"黄金虎では、朝五時は十キロ走る時間で、お茶を淹れる時間じゃなかった。朝がこんなに静かになれるなんて、忘れてた"},
  {n:"ploy",f:"flustered",l:"casual",t:"受け入れてくれてありがとう…天才としてじゃなく、ケガ人の一人として"},
  {n:"ploy",f:"happy",l:"casual",t:"ひざが治ったら、カティの練習を見てあげる。部屋代代わりにね"}]},
 h_kati:{c:"kati",r:"SR",t:"名前で呼んでもいいですか",hint:"カティとの親密度が ♥ Lv.11 に",bg:"night",need:G=>(G.F.kati.bond||0)>=100,steps:[
  {n:"nar",t:"ある夜、夕方の練習のあと、小さくドアをノックする音がした。カティがドアを少し開けて顔を半分のぞかせる。ほっぺが練習のときより赤い"},
  {n:"kati",f:"flustered",l:"casual",t:"マネージャー…一つお願いしてもいいですか"},
  {n:"kati",f:"flustered",l:"casual",t:G=>`二人きりのときは、"${G.player.name}"って呼んでもいいですか…マネージャーって呼ぶと、ちょっと遠い感じがして`},
  {n:"kati",f:"happy",l:"casual",t:G=>`${G.player.name} …${G.player.name} …うん、呼んだら胸がどきどきします。先に寝ますね！`}]},
 h_mali:{c:"mali",r:"SR",t:"本当に出した手紙",hint:"マリとの親密度が ♥ Lv.11 に",bg:"camp",need:G=>(G.F.mali.bond||0)>=100,steps:[
  {n:"nar",t:"マリが封筒を差し出した。まだ封はしていなくて、表には「お母さんへ」と書いてある"},
  {n:"mali",f:"flustered",l:"casual",t:"出す前に読んでもらえますか。書き間違えてないか心配で…ううん、違うんです。マネージャーに読んでほしいんです"},
  {n:"nar",t:"「お母さん、マリは元気です。このジムには、もう一つ家があるって思わせてくれる人がいます。いつかその人を連れて、お母さんに会いに行くね」"},
  {n:"mali",f:"happy",l:"casual",t:"最後の段落は直しちゃだめですよ！…本当にそう書きたかったんです"}]},
 h_rin:{c:"rin",r:"SR",t:"Xの値",hint:"リンとの親密度が ♥ Lv.11 に",bg:"night",need:G=>(G.F.rin.bond||0)>=100,steps:[
  {n:"nar",t:"リンが十三冊目の統計ノートをあなたの前に置いた。最後のページには数式が一つだけ。二重線が引いてある"},
  {n:"rin",f:"flustered",l:"casual",t:"「X = ?」の式、覚えていますか。解けました。"},
  {n:"rin",f:"flustered",l:"casual",t:G=>`X = ${G.player.name} …もっといいオファーがあったのに、私がこのジムに残っている唯一の理由は、この変数一つだけです`},
  {n:"rin",f:"flustered",l:"casual",t:"十七回検算しました。誤りはありません…今答えなくてもいいです。このデータに有効期限はありませんから"}]},
 h_ploy:{c:"ploy",r:"SR",t:"ただのプロイって呼んで",hint:"プロイとの親密度が ♥ Lv.11 に",bg:"river",need:G=>(G.F.ploy.bond||0)>=100,steps:[
  {n:"nar",t:"夕暮れのピン川のほとり。プロイが平たい石を投げると、ちょうど七回跳ねた"},
  {n:"ploy",f:"happy",l:"casual",t:"みんな私をプロイ先輩、天才プロイ、キャプテン・プロイって呼ぶ…ただのプロイって呼ぶ人は誰もいない"},
  {n:"ploy",f:"flustered",l:"casual",t:"呼んでみてくれる？…ただ「プロイ」って"},
  {n:"ploy",f:"happy",l:"casual",t:"…うん、それでいい。今までもらったどんな異名よりいい"}]},
 h_fah:{c:"fah",r:"SR",t:"本物の雨上がりの空",hint:"ファーとの親密度が ♥ Lv.11 に",bg:"camp",need:G=>(G.F.fah.bond||0)>=100,steps:[
  {n:"nar",t:"雨がやんだばかり。ファーが駆けてきて、地面がまだ濡れているのにあなたの腕をジムの広場の真ん中へ引っぱっていった"},
  {n:"fah",f:"happy",l:"casual",t:"見て！二重の虹！お母さんが言ってた。誰かと二重の虹を見たら、その人とはずっと一緒にいられるって"},
  {n:"fah",f:"flustered",l:"casual",t:"…ファーが作った話じゃないからね！お母さんが本当に言ってたの！…半分くらいは"},
  {n:"fah",f:"happy",l:"casual",t:"だから逃げるの禁止だよ。ファーはあんたと虹を見たんだから、お母さんのルールで、あんたはずっとファーと一緒にいなきゃいけないの"}]},
 b_kati:{c:"kati",r:"R",t:"ろうそく一本のカノムクロック",hint:"カティの誕生日を祝う",bg:"camp",need:G=>bdGot(G,"kati"),steps:[
  {n:"nar",t:"小さなカノムクロックの皿がテーブルに置かれ、真ん中にろうそくが一本だけ立っている。ケーキが間に合わなかったからだ"},
  {n:"kati",f:"happy",l:"casual",t:"おじいちゃんも毎年、こうやってカノムクロックにろうそくを立ててくれたんです。子どものころは、誕生日はみんなカノムクロックを吹き消すものだと思ってました"},
  {n:"kati",f:"flustered",l:"casual",t:"お願いごとしますね…言いませんけど、マネージャーも入ってますよ"}]},
 b_mali:{c:"mali",r:"R",t:"実家に送る二切れ目のケーキ",hint:"マリの誕生日を祝う",bg:"camp",need:G=>bdGot(G,"mali"),steps:[
  {n:"nar",t:"マリは自分の誕生日ケーキを切り、一番大きい一切れを急いで箱に包んだ"},
  {n:"mali",f:"happy",l:"casual",t:"これは家の弟たちに送るんです。郵便で二日で着くから、まだ傷んでない…と思います"},
  {n:"mali",f:"flustered",l:"casual",t:"これはマネージャーの分です。一番いちごが多いところ、マリが選んだんですよ～"}]},
 b_rin:{c:"rin",r:"R",t:"記録していなかった誕生日",hint:"リンの誕生日を祝う",bg:"cafe",need:G=>bdGot(G,"rin"),steps:[
  {n:"nar",t:"リンは手の中のプレゼントを十秒以上見つめていた。何でもすぐに決める人にしては、異常な長さだ"},
  {n:"rin",f:"surprised",l:"casual",t:"誰にも誕生日を言ったことはありません…どうやって知ったんですか。データはどこから漏れたんですか"},
  {n:"rin",f:"flustered",l:"casual",t:"…言わなくていいです。今日は「いい日」の分類に記録して、二重線を引いておきます"}]},
 b_ploy:{c:"ploy",r:"R",t:"プロイのお正月",hint:"プロイの誕生日を祝う",bg:"temple",need:G=>bdGot(G,"ploy"),steps:[
  {n:"nar",t:"プロイの誕生日はちょうど元日。みんなお正月のお祝いで忙しいから、生まれてこのかた誰にも覚えてもらえなかった"},
  {n:"ploy",f:"surprised",l:"casual",t:"…覚えてたの？一月一日。みんな忘れる。年によっては私自身も"},
  {n:"ploy",f:"happy",l:"casual",t:"今年は本当に自分の誕生日として数える。ほかの人の休日じゃなくて。ありがとう"}]},
 b_fah:{c:"fah",r:"R",t:"銀髪のハロウィン",hint:"ファーの誕生日を祝う",bg:"market",need:G=>bdGot(G,"fah"),steps:[
  {n:"nar",t:"ファーの誕生日はハロウィン。銀髪の魔女に扮して、市場じゅうにお菓子を配って歩いている"},
  {n:"fah",f:"happy",l:"casual",t:"今日はファーの日！世界じゅうがファーのために仮装してお祝いしてるの！…違う？まあいいや、ファーはそう思ってるから"},
  {n:"fah",f:"flustered",l:"casual",t:"あんたからのプレゼント、特別な箱にしまっておく…深く考えないでよ。その箱には一つしか入ってないだけ"}]}});

// ===== v1.57: when the camp gets rich, funny little disasters eat some of the money =====
const DRAIN_MIN=70000;
const drainAmt=G=>Math.max(3000,Math.round(Math.min(20000,G.cash*.12)/100)*100);
const drainOk=(G,salt)=>G.cash>=DRAIN_MIN&&G.week>=4&&absWeek(G)>=(((G.flags||{}).drainWk)||0)+5&&srand(G,salt)<.35;
const drainPay=(G,mul)=>{const a=Math.round(drainAmt(G)*mul/100)*100;G.cash-=a;G.flags.drainWk=absWeek(G);return a;};
const DRAINS=[
 {id:"drain_cat",need:G=>hasPet(G,"cat"),steps:G=>[{n:"nar",t:`${petIntro(G,"cat")}は羽アリを追いかけて、ジムの新しいテレビに飛びかかった。画面はクモの巣状に割れ、猫は何事もなかったように前足をなめている`},{n:"coach",t:"…このテレビ、ワシが一回目の分割を払ったばっかりなんだぞ"}],cul:G=>petName(G,"cat")},
 {id:"drain_rooster",need:G=>hasPet(G,"rooster"),steps:G=>[{n:"nar",t:`${petIntro(G,"rooster")}はジムを抜け出して市場前のカオマンガイ屋を襲い、店先に吊るしてあったゆで鶏を棚ごとつつき落とした`},{n:"npc",who:"カオマンガイ屋のおかみさん",t:"生きた鶏がゆで鶏とケンカしてるよ！誰が責任取るの！"}],cul:G=>petName(G,"rooster")},
 {id:"drain_roof",need:G=>inCamp(G,"kati"),steps:G=>[{n:"nar",t:"ドカン！カティがサンドバッグを強く蹴りすぎて、フックが外れた。サンドバッグはトタン屋根を突き破り、隣の家に落ちた"},{n:"kati",f:"flustered",l:"train",t:"き、昨日クルーに教わった蹴りを試しただけです！こんなに効くなんて思わなかった！"}],cul:G=>"カティ"},
 {id:"drain_banquet",need:G=>true,steps:G=>[{n:"nar",t:"クルー・デーンがチャイじいさん時代の卒業生の同窓会を開いた。中華の円卓料理を十卓注文し、ジムの名前で伝票にサインした"},{n:"coach",t:"おい…三卓くらいだと思ってたんだ。誰が郡じゅう招いたんだ"}],cul:G=>"クルー・デーン"},
 {id:"drain_durian",need:G=>inCamp(G,"mali"),steps:G=>[{n:"nar",t:"ピックアップトラックがモントーン種のドリアンを三かご積んでジムの前に止まった。伝票の注文者：マリ"},{n:"mali",f:"happy",l:"casual",t:"ドリアンの季節なんです！みんなに食べてほしくて！…でも一かごがこんなに大きいとは思いませんでした"}],cul:G=>"マリ"},
 {id:"drain_flamingo",need:G=>inCamp(G,"fah")||inCamp(G,"kati"),steps:G=>{const w=inCamp(G,"fah")?"fah":"kati";return [{n:"nar",t:"夜中の二時、誰かがライブコマースを見ながらジムのカードで注文した。朝になると、ピンクのフラミンゴの浮き輪が四十個、ジムの前に積まれていた"},{n:w,f:"flustered",l:"casual",t:w==="fah"?"だって一個九バーツに値下げしてたんだもん！…あ、九十九だった。ファー読み間違えた":"一個九バーツだと思ったんです！…九十九ですか。読み間違えました"}];},cul:G=>inCamp(G,"fah")?"ファー":"カティ"}];
DRAINS.forEach((D,k)=>{
  const optPay={t:"払って、みんなで笑う（全員の士気 +4）",fx:G2=>{G2._drain=drainPay(G2,1);R_ALL(G2,f=>{f.morale=Math.min(100,f.morale+4);});},
    then:[{inject:G2=>[{n:"nar",t:`払う ${fmt(G2._drain)}・ジムは一晩じゅう笑い、この件はジムの伝説になった`}]}]};
  const optHalf=G=>({t:`交渉して、${D.cul(G)}に働いて返させる（半額だけ払う）`,fx:G2=>{G2._drain=drainPay(G2,.5);},
    then:[{inject:G2=>[{n:"nar",t:`払う ${fmt(G2._drain)} · ${D.cul(G2)}は最後まで手伝いに行ったが、一週間ずっと文句を言っていた`}]}]});
  EVENTS.push({id:D.id,annual:true,look:"casual",bg:"camp",when:G=>D.need(G)&&drainOk(G,301+k*17),
    steps:[{inject:G=>D.steps(G).concat([{n:"nar",t:`損害はおよそ ${fmt(drainAmt(G))}`},{choice:[optPay,optHalf(G)]}])}]});});

// ===== v1.58: cards round 2 — gacha cards, stardust (✦), pity, duplicates upgrade then turn to dust =====
Object.assign(CARDS,{
 g_kati_n:{g:1,c:"kati",r:"N",t:"日なたに干したバンテージ",bg:"camp",steps:[{n:"nar",t:"ジムの裏の物干しに赤いバンテージが一列に並んでいる。カティは洗濯ばさみを一つずつ丁寧に留めていく"},{n:"kati",f:"happy",l:"casual",t:"しっかり乾かさないと、においがこもっちゃうんです。おじいちゃんが、バンテージの手入れをちゃんとしない選手は、自分の手入れもちゃんとしないって"}]},
 g_mali_n:{g:1,c:"mali",r:"N",t:"ポケットのキャンディー",bg:"gym",steps:[{n:"nar",t:"マリがトランクスのポケットに手を入れ、キャンディーを一握り取り出して、リングの周りのみんなに配った"},{n:"mali",f:"happy",l:"train",t:"実家のタマリンドキャンディーです！食べると目が覚めて、あと3ラウンド練習できます…適当に言いましたけど、おいしいのは本当です！"}]},
 g_rin_n:{g:1,c:"rin",r:"N",t:"三色ボールペン",bg:"gym",steps:[{n:"nar",t:"リンは三色のボールペンで統計を記録する。赤はミス、青は命中、緑は…"},{n:"rin",f:"flustered",l:"casual",t:"緑は、あなたが選手に笑いかけている時間です…それが成績に影響するか試しているだけです。結果は、影響します"}]},
 g_ploy_n:{g:1,c:"ploy",r:"N",t:"抱っこさせてくれない猫",bg:"river",steps:[{n:"nar",t:"野良猫が通りかかった。プロイはしゃがんでゆっくり手を伸ばしたが、猫はぷいと顔をそむけた"},{n:"ploy",f:"sad",l:"casual",t:"…私のこと好きじゃないんだね。いいよ、慣れてる。硬すぎる人には、あんまり誰も近寄りたがらないから"}]},
 g_fah_n:{g:1,c:"fah",r:"N",t:"自撮り三十枚",bg:"fair",steps:[{n:"nar",t:"お寺の祭りで、ファーがスマホを渡して写真を撮ってと言い、一分間に三十回ポーズを変えた"},{n:"fah",f:"happy",l:"casual",t:"ファーが一番かっこよく写ってるやつ！…違う、一番かわいいやつ！…違う、全部ちょうだい！"}]},
 g_kati_sr:{g:1,c:"kati",r:"SR",t:"おじいちゃんの夢のベルト",bg:"night",steps:[{n:"nar",t:"カティがおじいちゃんのベッドの下の古い木箱を開けると、中には実在しないチャンピオンベルトの鉛筆画が入っていた"},{n:"kati",f:"sad",l:"casual",t:"おじいちゃんがジムを開いたときに描いたんです。いつかこのジムはこのベルトを手にするって…おじいちゃんは見られませんでした"},{n:"kati",f:"happy",l:"casual",t:"でもマネージャーが、わたしを連れていって取ってきて、おじいちゃんに見せてくれますよね。おじいちゃん、絶対見てますから"}]},
 g_mali_sr:{g:1,c:"mali",r:"SR",t:"お母さんへの手紙",bg:"camp",steps:[{n:"nar",t:"マリが机に突っ伏して眠っている。書きかけの手紙が半ページ"},{n:"nar",t:"「お母さん、ここにはとても優しいマネージャーがいます。一度も怒らないし、お菓子を買ってくれて、勝つたびにほめてくれます。もう寂しくないよ、お母さん…」"},{n:"mali",f:"flustered",l:"casual",t:"（目を覚まして）あっ！読むの禁止です！！…どこまで読みました！？"}]},
 g_rin_sr:{g:1,c:"rin",r:"SR",t:"解けない方程式",bg:"cafe",steps:[{n:"nar",t:"リンの机の紙は方程式でいっぱいだ。最後の行には「変数 X = ?」"},{n:"rin",f:"flustered",l:"casual",t:"Xは、もっといいオファーがあるのに私がこのジムに残っている理由です…三か月解き続けています"},{n:"rin",f:"happy",l:"casual",t:"でもあなたがここに座ると、答えが自然とはっきりしてきます…何なのかは聞かないでください"}]},
 g_ploy_sr:{g:1,c:"ploy",r:"SR",t:"財布の中のたった一枚の写真",bg:"river",steps:[{n:"nar",t:"プロイの財布が落ちて開いた。中には古い写真が一枚だけ。頭より大きなグローブをつけたショートヘアの女の子が、一人の女性の隣に立っている"},{n:"ploy",f:"sad",l:"casual",t:"私の母さん。私が初めてリングに上がった日。母さんは試合のあいだずっと泣いてた…私、勝ったのに"},{n:"ploy",f:"flustered",l:"casual",t:"あのときはわからなかった。今はわかる…大事な人がリングに上がるのは、自分が上がるより怖いんだ"}]},
 g_fah_sr:{g:1,c:"fah",r:"SR",t:"雨上がりの空",bg:"river",steps:[{n:"nar",t:"雨がやみ、ファーが広場の真ん中へ駆け出して空を指さした。川の上に虹がかかっている"},{n:"fah",f:"happy",l:"casual",t:"見て！ファーって名前は、ただの空って意味じゃないんだよ。お母さんが言ってた。雨上がりの空、一番きれいな空なんだって！"},{n:"fah",f:"flustered",l:"casual",t:"…この話、誰にもしたことないんだからね。照れくさいから"}]},
 /* v1.87: an SSR for every girl — gacha only, each with its own epilogue, special scene and minigame */
 g_mali_ssr:{g:1,c:"mali",r:"SSR",t:"お母さんに会わせに連れていく",bg:"farm",ci:"mali_casual",q:"わたしの二つ目の家が、一つ目の家に会えました",steps:[{n:"nar",t:"最終の長距離バスが朝五時に路地の入口に着いた。マリが先に飛び降りて、あなたが引き返すのを心配するみたいに振り返って手を振る"},{n:"mali",f:"happy",l:"casual",t:"着きました！うちはあの田んぼの一番奥、大きなマンゴーの木がある家です。お母さんがわたしの生まれた日に植えたんです"},{n:"nar",t:"見渡すかぎりの緑の田んぼ。その先に高床式の木造の家があり、一人の女性が手をかざして遠くからこちらを見ている"},{n:"npc",who:"マリのお母さん",img:"mali_mom_tear",t:"来たのね！マリ、母さんの子…痩せたんじゃない？あのジムでちゃんとごはん食べてるの？"},{n:"mali",f:"flustered",l:"casual",t:"お母さん！二キロも太ったんだよ。マネージャーが勝つたびにごはんおごってくれるの…"},{n:"nar",t:"マリはあなたの腕を引いて縁台に座らせ、手を合わせてお母さんに深く拝んだ。あなたも誰に言われるでもなく同じように拝んだ"},{n:"npc",who:"マリのお母さん",t:"手紙はどれも、マネージャーさんのことばっかり。お母さん、会ってみたくなっちゃって…娘をよろしくお願いしますね。この子は体より心が大きいんです"},{choice:[{t:"マリを精一杯大切にすると約束する",then:[{n:"mali",f:"flustered",l:"casual",t:"マネージャー！！…お母さんの前でそんなこと言われたら、わたしどんな顔すればいいんですか"},{n:"npc",who:"マリのお母さん",img:"mali_mom_laugh",t:"あはは、小さいころみたいに真っ赤になって、この子ったら"}]},{t:"ジム全体の面倒を見てるのはむしろマリのほうだと言う",then:[{n:"mali",f:"happy",l:"casual",t:"違うよお母さん！…まあちょっとは本当かな。毎週土曜はみんなにごはん作ってるの"},{n:"npc",who:"マリのお母さん",t:"教えたことは無駄じゃなかったね"}]}]},{n:"nar",t:"夕方、村じゅうの人が高床の下に輪になってごはんを食べた。子どもたちはマリの青いグローブに触らせてと群がってくる"},{n:"mali",f:"happy",l:"casual",t:"小さいころ、みんなにちっちゃすぎてムエタイなんか無理だって言われたんです…今日は子どもたちが、わたしをボクサーのお姉ちゃんって呼んでくれました"},{n:"mali",f:"flustered",l:"casual",t:"一緒に来てくれてありがとうございます。わたしの二つ目の家が、一つ目の家に会えました"}]},
 g_rin_ssr:{g:1,c:"rin",r:"SSR",t:"数字のないページ",bg:"local",ci:"rin_fight_happy",face:"rin_happy_face",q:"今日、私は勝った。先に私を信じてくれた、一人の人を信じたから",steps:[{n:"nar",t:"3ラウンド目、相手がサウスポーに構えを変えた。リンがノート三十ページに記録してきたことは、もう何一つ使えない"},{n:"nar",t:"リンは息を切らしたままコーナーに戻り、かけていないメガネを押し上げようと手を動かした"},{n:"rin",f:"sad",l:"fight",t:"データが全部外れました。予備の作戦がありません…次に何をすればいいのか、わかりません"},{choice:[{t:"ノートのことは忘れて、心のままに戦えと言う",then:[{n:"rin",f:"flustered",l:"fight",t:"心のまま…それは測定できる変数じゃありません…でも、いいです。一度だけ"}]},{t:"リンのことをどのノートよりも信じていると言う",then:[{n:"rin",f:"flustered",l:"fight",t:"あなたが正しい確率は…いいえ、計算しません。信じます"}]}]},{n:"nar",t:"4ラウンド目、リンは歩数を数えなかった。肩のリズムも読まなかった。ただ隙を見つけて、蹴りこんだ"},{n:"nar",t:"左のハイキックが首筋にまともに入り、相手はリングの真ん中に崩れ落ちた。レフェリーのカウントは十まで届かなかった"},{n:"coach",t:"あの技は、どのノートにも載ってなかったね、リン"},{n:"rin",f:"happy",l:"fight",t:"はい、載っていません…あのとき頭の中は真っ白でした。数字は一つもありませんでした"},{n:"nar",t:"その夜、リンは新しいノートを開いた。最初のページには表も数字もない。たった一行だけ"},{n:"nar",t:"「今日、私は勝った。先に私を信じてくれた、一人の人を信じたから」"},{n:"rin",f:"flustered",l:"casual",t:"声に出して読まないでください！…文法、間違ってないですか。答えなくていいです"}]},
 g_ploy_ssr:{g:1,c:"ploy",r:"SSR",t:"母さんの最前列",bg:"final",ci:"ploy_fight_happy",face:"ploy_happy_face",q:"このチケットは私が自分で送った。あなたが勇気をくれたから",steps:[{n:"nar",t:"決勝の夜。リングサイドの1番の席に、一人の女性が背筋を伸ばして座っている。帽子もかぶらず、顔も隠していない"},{n:"npc",who:"プロイの母",t:"娘が自分で最前列のチケットを送ってくれたの。二十年ここに座ったことはなかった…まだ手が震えてるわ"},{n:"nar",t:"リングの裏。プロイはとっくにバンテージを巻き終えているのに、まだ立ち上がろうとしない"},{n:"ploy",f:"flustered",l:"fight",t:"母さん本当に来たの…私が蹴られて血が出たら、母さんまた泣くのかな"},{choice:[{t:"プロイがムエタイを楽しんでいるところをお母さんに見せてあげてと言う",then:[{n:"ploy",f:"happy",l:"fight",t:"楽しむ…そうだ。ムエタイが楽しかったこと、忘れてた。レフェリーしか見てくれる人がいなくなってから"}]},{t:"試合のあいだずっとコーナーに立って、どこにも行かないと言う",then:[{n:"ploy",f:"happy",l:"fight",t:"そのコーナーだよ。動かないでね。何度も振り向くから"}]}]},{n:"nar",t:"クリンチのたびに、プロイはこっそり最前列に目をやった。お母さんは目を覆ってはいない。声がかれるまで応援している"},{n:"nar",t:"その夜十七発目の膝蹴りが胴体にまともに入り、相手は手を上げて降参した。プロイはリングの真ん中でじっと立ち、それから誰も見たことのないことをした"},{n:"nar",t:"彼女は笑った。目が細くなるほど満面の笑みで、最前列を指さした"},{n:"npc",who:"プロイの母",img:"ploy_mom_cry",t:"プロイ！母さんの子が笑った！二十年、リングで笑うのを初めて見たよ！"},{n:"ploy",f:"flustered",l:"fight",t:"…今は私の顔見ないで。泣いてない。汗が目に入っただけ"},{n:"ploy",f:"happy",l:"casual",t:"母さんに最初にチケットを送ったのは、あなただった…このチケットは私が自分で送った。あなたが勇気をくれたから"}]},
 g_fah_ssr:{g:1,c:"fah",r:"SSR",t:"ジムに嵐が来た夜",bg:"night",ci:"fah_casual",q:"ファーはもう何も怖くない！！…雷以外は。でも、そばにいてくれる人がいるもん！！",steps:[{n:"nar",t:"ファーの大一番の前夜、チェンマイに嵐が来た。ジムじゅう停電し、雷でトタン屋根が震えている"},{n:"nar",t:"事務所のドアを小さくノックする音。ファーが入口に立っていた。虎柄の毛布を頭からかぶって、顔しか出ていない"},{n:"fah",f:"flustered",l:"casual",t:"怖いわけじゃないからね！…ファーの部屋、雨漏りしてるだけ"},{n:"nar",t:"どこか近くに雷が落ちた。ファーは飛びこんできて、あなたの腕にしがみついた"},{n:"fah",f:"flustered",l:"casual",t:"…オッケー、怖いよ。子どものころからずっと。名前は「空」なのに雷が怖いなんて、おかしいでしょ。笑っていいよ"},{choice:[{t:"ろうそくをつけて、嵐が過ぎるまで一緒に話そうと誘う",then:[{n:"fah",f:"happy",l:"casual",t:"…あんたって本当に優しいよね。そんなことされたら、ファーくせになっちゃう"}]},{t:"自分も雷が怖いと言う",then:[{n:"fah",f:"happy",l:"casual",t:"嘘つき！…でも嘘ついてくれてありがと。本当に気分がよくなった"}]}]},{n:"nar",t:"ろうそくの明かりの下で、ファーは話した。生意気で誰にでも突っかかるのは、自分の声が大きければ、心の中が震えていることを誰にも聞かれないからだ、と"},{n:"fah",f:"sad",l:"casual",t:"リングに上がる前、ファーはいつも雷のときと同じくらい怖いの…でも誰にも言ったことない"},{n:"nar",t:"嵐は朝四時にやんだ。ファーはいつの間にかあなたの肩で眠っていた"},{n:"nar",t:"その朝、空はドイ・ステープがくっきり見えるほど澄み渡った。その夜、ファーは2ラウンドKOで勝ち、会場の真ん中でマイクをつかんだ"},{n:"fah",f:"happy",l:"fight",t:"ファーはもう何も怖くない！！…雷以外は。でも、そばにいてくれる人がいるもん！！"}]},
 g_kati_ssr:{"g":1,"c":"kati","r":"SSR","t":"新しいモンコン","bg":"temple","ci":"kati_thai","face":"kati_thai_face","q":"おじいちゃん、ワイクルーを終えました…それに、わたしの先生もここにいますよ","steps":[{"n":"nar","t":"チャイじいさんの命日の法要の夜明け前。カティは木箱を抱えてお寺に来た。中にはおじいさんの古いモンコン。糸は色あせてほとんど白くなっている"},{"n":"kati","f":"flustered","l":"thai","t":"ルアンポーが、このモンコンはもうぼろぼろで、リングではつけられないって…でもワイクルーのとき、おじいちゃんにそばにいてほしいんです"},{"n":"npc","who":"ルアンポー","t":"古い糸も新しい糸と編み合わせられる。あのジムと同じだ。古い世代が新しい世代に受け継ぐ。マネージャー、糸の端を持っていてくれるかね"},{"n":"nar","t":"あなたが糸の端をじっと持っているあいだ、ルアンポーは新しい赤い糸を古い白い糸に巻きつけて編んでいった。カティは終わるまで黙って手を合わせていた"},{"choice":[{"t":"カティに、お寺の境内でワイクルーを舞ってもらう","then":[{"n":"kati","f":"flustered","l":"thai","t":"ここでですか…じゃあマネージャーは、おじいちゃんが座ってた場所で見ててくださいね"}]},{"t":"本物のリングで舞うまで取っておこうと言う","then":[{"n":"kati","f":"happy","l":"casual","t":"はい！じゃあその日、マネージャーは赤コーナーにいてください。わたしの一番近くに"}]}]},{"n":"nar","t":"夕方、タイの伝統衣装を着て新しいモンコンをつけたカティが、お寺の境内をゆっくりワイクルーで巡った。風に菩提樹の葉がざわめき、拍手の音のように聞こえた"},{"n":"kati","f":"flustered","l":"thai","t":"おじいちゃん、ワイクルーを終えました…それに、わたしの先生もここにいますよ"}]},
 g_team_ssr:{g:1,c:"kati",r:"SSR",t:"シリチャイジム、集合写真",bg:"camp",steps:[{n:"nar",t:"仏日の朝。ジムのみんなが塗り直した看板の前に並ぶ。クルー・デーンはチャイじいさんの古いカメラを三脚に据えた"},{n:"coach",t:"みんな笑え！このカメラは初代からジムを撮ってきたんだ。最後のフィルムだぞ、無駄にするな"},{n:"kati",f:"happy",l:"casual",t:"マネージャー、真ん中に立ってください！そこです、おじいちゃんがいつも立ってた場所"},{n:"nar",t:"パシャ。新生シリチャイジムの最初の集合写真は額に入れられ、チャイじいさんの写真の隣に飾られた"}]}});
/* v1.91.249 (Man): more gacha cards — a second N and a first R for every girl (stories about herself, not her family),
   plus two N and two R of Kru Daeng, played for laughs. Gacha now has an R tier. */
Object.assign(CARDS,{
 g_kati_n2:{g:1,c:"kati",r:"N",t:"初めてのハンドドリップ",bg:"camp",steps:[{n:"nar",t:"夜明け前。カティはやかんの前に立ち、ネットで注文したばかりのドリッパーを据えて、ラウンドのタイムを計るみたいに真剣にゆっくりお湯を回し注いでいる"},{n:"kati",f:"happy",l:"casual",t:"味見してください！動画では三回に分けて注げって言ってたのに、五回注いじゃいました…ひじ打ちくらったみたいに濃いですよね"}]},
 g_mali_n2:{g:1,c:"mali",r:"N",t:"グローブをつけたゾウのスタンプ",bg:"camp",steps:[{n:"nar",t:"マリがスマホを見せてくれた。自分で描いた、グローブをつけた子ゾウのLINEスタンプ十六種類"},{n:"mali",f:"happy",l:"casual",t:"わたしが描いたんです！もう三セット売れました…二セットはリン先輩が買って、もう一セットは押し間違えて自分で買っちゃいました"}]},
 g_rin_n2:{g:1,c:"rin",r:"N",t:"睡眠グラフ",bg:"night",steps:[{n:"nar",t:"リンの部屋の壁には、過去三か月分の自分の睡眠グラフが貼ってある。赤い点は六時間未満しか眠れなかった夜だ"},{n:"rin",f:"flustered",l:"casual",t:"赤い点のほとんどは、試合の前夜ではなく小説を読んでいた夜です…このデータは誰にも言わないでください"}]},
 g_ploy_n2:{g:1,c:"ploy",r:"N",t:"朝の体重計",bg:"camp",steps:[{n:"nar",t:"プロイは朝、体重計に乗って数字をのぞきこみ、腕時計を外してもう一度乗った"},{n:"ploy",f:"pout",l:"casual",t:"その二百グラムは時計。昨日のカオマンガイじゃない…メモしなくていいから"}]},
 g_fah_n2:{g:1,c:"fah",r:"N",t:"目覚まし時計三つ",bg:"night",steps:[{n:"nar",t:"ファーの部屋には目覚まし時計が三つ。五分ずつずらして、部屋の別々の隅に置いてある"},{n:"fah",f:"flustered",l:"casual",t:"ファーが起きられないわけじゃないからね！ファーはただ…時計の音が好きなの！…そんな目で見ないで！"}]},
 g_kati_r:{g:1,c:"kati",r:"R",t:"三足目のランニングシューズ",bg:"camp_day",steps:[{n:"nar",t:"朝五時半、カティが蛍光オレンジの新しいランニングシューズを履いて、ジムの前で待っていた"},{n:"kati",f:"happy",l:"train",t:"今年三足目なんです。最初の二足は底に穴が開いちゃって、お金を貯めてお店で一番いいのを買いました。マネージャー、一緒に走りましょう。たった五キロです"},{n:"nar",t:"三キロ目であなたは息が切れ始めた。カティは後ろ向きに走って待ちながら、メロディのない自作の応援歌を歌った"},{n:"kati",f:"flustered",l:"train",t:"ごめんなさい、みんなが毎日走ってるわけじゃないの忘れてました…じゃあ歩いて帰りましょう。帰り道におかゆ屋さんが開いてます"},{n:"nar",t:"おかゆ二杯。カティはこしょうをかけすぎて三回くしゃみをし、笑いすぎてスプーンを落とした"},{n:"kati",f:"happy",l:"train",t:"明日は四キロでいいです。ゆっくり走りますから…でも二度寝は禁止ですよ！"}]},
 g_mali_r:{g:1,c:"mali",r:"R",t:"ルークトゥンの舞台の人気者",bg:"fair",steps:[{n:"nar",t:"お寺の祭りでルークトゥンの歌のコンテストがある。マリはこっそり「マリ・シリチャイ門下」の名前で申しこんだ"},{n:"mali",f:"flustered",l:"casual",t:"一位なんて狙ってないですよ。たまには殴られないステージで歌ってみたいだけです…マネージャー、最前列に座ってくれますか。一人だけ見ていられるように"},{n:"nar",t:"一曲目、彼女は二番の歌詞を忘れたが、満面の笑みで最後までハミングで乗り切った。観客は演出だと思って拍手した"},{n:"npc",who:"お寺の祭りの司会者",t:"観客賞！マリちゃん、卓上扇風機を一台どうぞ！"},{n:"mali",f:"happy",l:"casual",t:"扇風機です！！練習室に置きますね。次は歌詞をちゃんと覚えます…それと、もっとゆっくりな曲にしてもらいます"}]},
 g_rin_r:{g:1,c:"rin",r:"R",t:"数えていなかったビアガーイ",bg:"temple",steps:[{n:"nar",t:"お寺の境内の木のテーブルにタイ将棋（マークルック）の盤が置いてある。小さな男の子がリンに勝負を挑んできた"},{n:"rin",f:"happy",l:"casual",t:"九歳で、馬から始める…興味深いです。本気でいきますよ、手加減なしです"},{n:"nar",t:"三十分が過ぎた。リンはまばたきもせずに盤を見つめ、男の子はもうアイスを二本食べ終えている"},{n:"rin",f:"flustered",l:"casual",t:"…負けました。三手先までの読みに入れていなかった、成った歩（ビアガーイ）で来られました"},{choice:[{t:"子どもに負けても恥じゃないと言う",nk:1,then:[{n:"rin",f:"happy",l:"casual",t:"恥ではありません。でも彼の名前はメモしました。来週リベンジします…あなたも来てください。私が手加減していないことの証人として"}]},{t:"慰めにアイスを買いに行こうと誘う",then:[{n:"rin",f:"flustered",l:"casual",t:"アイスで考えるのが速くなるわけではありません…でもココナッツ味ならいいです。買ってくれた人のおかげでおいしいとは言いませんけど"}]}]}]},
 g_ploy_r:{g:1,c:"ploy",r:"R",t:"作りすぎたミルクティー",bg:"cafe",steps:[{n:"nar",t:"路地の入口のタピオカ屋がアルバイト募集の貼り紙を出している。プロイはいつになく長くそれを読んでいた"},{n:"ploy",f:"flustered",l:"casual",t:"私、ムエタイ以外の仕事をしたことないの…一日だけやらせて。普通の人ってどんな感じか知りたいだけ"},{n:"nar",t:"その午後、プロイはカップを振りすぎてふたが二回外れた。ボクサーだと気づいたお客さんの一人がツーショットを頼んできた"},{n:"ploy",f:"flustered",l:"casual",t:"店長に、ノックアウトするみたいにカップを振るねって言われた…でも今日の売り上げは今月最高だって"},{n:"ploy",f:"happy",l:"casual",t:"これは私が作ったやつ。甘さ控えめ、タピオカ多め…誰のためでもないよ。一杯作りすぎただけ"}]},
 g_fah_r:{g:1,c:"fah",r:"R",t:"クレーンゲームの虎",bg:"market",steps:[{n:"nar",t:"ショッピングモール前のクレーンゲーム。山の中に灰色の虎が一匹だけいる。ファーはもう十二枚コインを入れた"},{n:"fah",f:"pout",l:"casual",t:"この機械ずるい！持ち上げるときアームが弱くなるの、ファーにはわかる！…あと一枚だけ、本当に最後"},{choice:[{t:"自分にやらせてと言う",then:[{n:"nar",t:"あなたがボタンを一回押すと、アームはまるで機械がわざとそうしたかのように虎をつかみ上げた"},{n:"fah",f:"flustered",l:"casual",t:"…なんで！？ずるい！…でもこれもうファーのだからね、あげたんだから返してって言うの禁止！"}]},{t:"隣で応援する",then:[{n:"nar",t:"十三枚目、アームが虎のしっぽに引っかかって持ち上がった。ファーが跳び上がり、フロアじゅうの人が振り向いた"},{n:"fah",f:"happy",l:"casual",t:"見た！あきらめなければ取れるんだよ！名前は「ちびファー」…笑うの禁止！"}]}]}]},
 g_coach_n:{g:1,c:"coach",face:"coach_face",r:"N",t:"リモコンはどこへ",bg:"night",steps:[{n:"nar",t:"夜九時、クルー・デーンの声がジムじゅうに響き、みんなでテレビのリモコンを探すはめになった"},{n:"coach",t:"ドラマがあと五分で始まるんだ！誰かリモコン見てないか…ワシを見るな、ワシがなくしたんじゃない、勝手に歩いていったんだ"},{n:"nar",t:"結局、クルー・デーン自身のシャツのポケットから見つかった。誰も何も言えなかった"}]},
 g_coach_n2:{g:1,c:"coach",face:"coach_face",r:"N",t:"クルー・デーン、TikTokに挑戦",bg:"camp_day",steps:[{n:"nar",t:"ファーがリングの前にスマホを立て、この動画にはクルー・デーンも踊らなきゃ、再生数が絶対伸びるからと言った"},{n:"coach",t:"ワシは臼を蹴ることはできるが、踊りはせん！…三十秒でいいんだな。最初は腕をこう上げるのか"},{n:"nar",t:"動画は二十万回再生され、コメントはみんな同じことを聞いていた。\"このおじさん誰\""}]},
 g_coach_r:{g:1,c:"coach",face:"coach_face",r:"R",t:"水曜のエアロビクス",bg:"market",steps:[{n:"nar",t:"クルー・デーンは毎週水曜の夕方になるといなくなる。今日こっそり後をつけると、ショッピングモールの広場のエアロビクス教室で、クルーが最前列に立っていた"},{n:"coach",t:"笑うな！医者に新しい運動をしろと言われたんだ、膝が固まらないようにな…このへんのおばさんたち、うちのジムの選手より動きがいいぞ"},{n:"npc",who:"エアロビクスの先生",t:"デーンさん、左ですよ、左！もう三曲も右を向いてますよ"},{n:"nar",t:"最後の曲、クルー・デーンはリズムぴったりにハイキックを決め、広場じゅうから拍手が起きた"},{n:"coach",t:"…ほらな、ムエタイの動きは何にでも通じる。子どもたちに、来週の水曜はワシは空いてないと伝えておけ"}]},
 g_coach_r2:{g:1,c:"coach",face:"coach_face",r:"R",t:"十バーツのカラオケ",bg:"fair",steps:[{n:"nar",t:"お寺の祭りに一曲十バーツのカラオケボックスがある。クルー・デーンは小銭を一握り両替してきた"},{n:"coach",t:"この曲は、ワシが二十歳のときにコンテストで優勝した歌だ。賞品は蚊帳一張り。よく聞いとけ"},{n:"nar",t:"クルー・デーンの声はスピーカーを突き抜けて響いた。一節も音程が合っていないが、屋台じゅうの人が手拍子で合わせた"},{choice:[{t:"上がってデュエットする",then:[{n:"coach",t:"クルーと同じくらい音痴だな、よし！同じジムなら一緒に外れないとな"}]},{t:"動画を撮っておく",then:[{n:"nar",t:"十分後、動画がジムのLINEグループに上がり、笑いのスタンプが四十七個ついた"},{n:"coach",t:"誰が送った！？…まあいい、カオゲーン屋のセーンさんにも送っといてくれ。あの人この歌が好きなんだ"}]}]},{n:"coach",t:"採点は62点…この機械は小節回しを知らん"}]}});
/* v1.91.249 (Man): round 2 — Nang Tani's own cards, funny ghost cards, and more funny cards.
   gh:1 = only in the gacha/album once Tani has woken (no spoilers) · gh:2 = once her shrine stands */
const cardOpen=(G,k)=>{const C=CARDS[k];if(!C)return true;if(C.fev&&typeof fevShown==="function"&&!fevShown(C.fev)&&!((G&&G.cards)||{})[k])return false;if(C.xlg&&!(typeof xlOn==="function"&&xlOn(G,C.c)))return false;if(!C.gh)return true;/* v1.91.326 (Man: new and old players should both see Tani's Christmas look) — her festival cards sit in the machine for everyone while it runs, and stay in the album for whoever drew them */
if(C.xg&&C.gh===1&&((typeof xmasOn==="function"&&xmasOn())||(G&&G.cards&&G.cards[k])))return true;const S=G&&G.gh;return !!(S&&S.on&&(C.gh<2||S.shrine));};
const TNC=(img,t)=>({n:"npc",who:"ナーン・ターニー",img:"tani_"+img,t});
Object.assign(CARDS,{
 g_tani_n:{g:1,gh:1,c:"tani",face:"npc_tani_smile",r:"N",t:"ニュースのあとのドラマ",bg:"night",steps:[{n:"nar",t:"夜八時、共用室のテレビでニュースのあとのドラマが流れている。窓には、始まったときから緑色の影が張りついたまま動かない"},TNC("angry_smile","わらわは見ておらぬ！…だが主人公は愚か者じゃ。ヒロインが三度も好きだと言うておるのに、まだ気づかぬとは")]},
 g_tani_n2:{g:1,gh:1,c:"tani",face:"npc_tani_angry",r:"N",t:"吸っても上がってこないタピオカ",bg:"night",steps:[{n:"nar",t:"誰かがバナナの茂みにタピオカミルクティーを置いていった。風もないのに、ストローが勝手にかすかに動いている"},TNC("angry","なぜタピオカが上がってこぬのじゃ！…わらわ、バナナの茂みが丸ごと揺れるほど強く吸っておるのに")]},
 g_tani_r:{g:1,gh:1,c:"tani",face:"npc_tani_shy",r:"R",t:"三日間消えていた櫛",bg:"camp",steps:[{n:"nar",t:"マリのジャスミン柄の櫛が三日間なくなり、バナナの茂みの前に戻ってきていた。歯にはバナナの幹の繊維がからまっている"},{n:"mali",f:"flustered",l:"casual",t:"わたしの櫛が戻ってきました！…でもなんでバナナの香りがするの"},TNC("shy","三日借りただけじゃ。わらわの髪は地面まで届く。生きた者の櫛は、ココナッツの葉軸よりずっととかしやすい"),{choice:[{t:"新しい櫛を買ってお供えする",then:[TNC("shy","…緑色じゃぞ。ピンクはいらぬ。わらわはそういう子どもではない")]},{t:"マリに貸し続けてもらうよう頼む",then:[{n:"mali",f:"happy",l:"casual",t:"貸してあげます！でもターニー姉さん、代わりにわたしの髪を三つ編みにしてくださいね"},TNC("smile","…わらわは電気もない時代から三つ編みができる。ここに座れ")]}]}]},
 g_tani_r2:{g:1,gh:1,c:"tani",face:"npc_tani_smile",r:"R",t:"夜露の中の数字",bg:"camp_day",steps:[{n:"nar",t:"朝五時、クルー・デーンがバナナの茂みの前でうつむいて立っている。手には紙とペン"},{n:"coach",t:"いい数字を一つ頼む。半分はお寺に寄付する、約束だ"},TNC("smile","今朝のバナナの葉の夜露は…二、七…もう一つは覚えておらぬ。風で落ちてしもうた"),{n:"nar",t:"その回の当選番号は二、七、四。クルー・デーンが買ったのは二、七、九"},{n:"coach",t:"惜しい！次の回は朝四時から来るぞ"}]},
 g_tani_sr:{g:1,gh:2,c:"tani",face:"npc_tani_shy",r:"SR",t:"祠の屋根に降る雨音",bg:"night",steps:[{n:"nar",t:"祠が完成して最初の夜、小雨が降っている。ジムのみんなは眠り、ろうそくが一本だけ灯っている"},TNC("shy","わらわはバナナの皮の下で長く眠りすぎて、屋根にこんな雨音がすることを忘れておった"),TNC("neutral","…そなたが見張っておらずともよい。わらわはもうどこへも行かぬ。寝るがよい"),{n:"nar",t:"あなたが背を向けて戻ろうとすると、小さな声が追いかけてきた"},TNC("smile","明日…カノムトムを持ってきておくれ。三つでよい。わらわは食いしん坊ではないぞ")]},
 g_kati_gh:{g:1,gh:1,c:"kati",r:"N",t:"相棒のほうき",bg:"night",steps:[{n:"nar",t:"カティが夜のジムを見回っている。ココナッツの葉軸のほうきを、剣のように前に構えて"},{n:"kati",f:"flustered",l:"casual",t:"怖いわけじゃないですよ。このほうきは…クモの巣があったときのためです。大きいクモの巣"}]},
 g_mali_gh:{g:1,gh:1,c:"mali",r:"R",t:"夜中二時の毛布三枚",bg:"night",steps:[{n:"nar",t:"夜中の二時、マリがあなたの部屋のドアをノックした。毛布を三枚かぶって目しか出ていない"},{n:"mali",f:"flustered",l:"casual",t:"トイレが遠いんです…マネージャー、送ってもらえませんか。ドアの前で待っててくれるだけでいいんです。どこにも行っちゃだめですよ"},{n:"nar",t:"途中でバナナの葉がざわっと揺れ、マリは毛布ごとあなたの背中に飛びついた"},{n:"mali",f:"flustered",l:"casual",t:"今の風ですよね！風だって言ってください！"},{choice:[{t:"風だと言う",nk:1,then:[{n:"mali",f:"happy",l:"casual",t:"風…そう、絶対風です。わかってましたよ（まだ背中から離れない）"}]},{t:"ターニー姉さんも送ってくれてるよと言う",then:[{n:"mali",f:"pout",l:"casual",t:"笑えないですよ！！…ありがとう、ターニー姉さん（小声で）"}]}]}]},
 g_rin_gh:{g:1,gh:1,c:"rin",r:"R",t:"1,283本目の動画",bg:"night",steps:[{n:"nar",t:"リンはバナナの茂みの周りに赤外線カメラを四台設置した。科学的に証拠を集めるつもりだ"},{n:"rin",f:"happy",l:"casual",t:"三晩で千二百八十四本の動画。全部分析しました"},{n:"nar",t:"どの動画も同じ茶トラ猫が通り過ぎるだけ。一本だけ映像が乱れ、カメラが勝手に向きを変えている"},{n:"rin",f:"flustered",l:"casual",t:"1,283本目は、まだ説明できません…ひとまず機器の不具合に分類しておきます。今夜はもう見返しません"}]},
 g_ploy_gh:{g:1,gh:1,c:"ploy",r:"N",t:"誰が数えてくれたの",bg:"night",steps:[{n:"nar",t:"夜中の一時、練習室にダンベルが床に当たる音。プロイが一人で持ち上げている"},{n:"ploy",f:"pout",l:"train",t:"五十回目から数えてくれる人がいた。女の声で、ジムの人じゃない…まあいいや。正確だったし、ちょうど百回"}]},
 g_fah_gh:{g:1,gh:1,c:"fah",r:"R",t:"クラスーに駆けっこを挑む",bg:"night",steps:[{n:"nar",t:"ファーは夕食の席で、今夜クラスー（首だけの女の幽霊）にジムの周りで駆けっこを挑むと宣言した"},{n:"fah",f:"happy",l:"casual",t:"ファーはジムで一番足が速いの！どんなおばけだって追いつけないよ！"},{n:"nar",t:"真夜中、ファーは人生で一番の速さで共用室に駆け戻ってきた"},{n:"fah",f:"flustered",l:"casual",t:"あ…あいつ浮いてる！走らなくていいの！ずるい！…ファー負けてないからね、水を取りに戻っただけ"}]},
 g_coach_gh:{g:1,gh:1,c:"coach",face:"coach_face",r:"N",t:"八方のお札",bg:"night",steps:[{n:"nar",t:"クルー・デーンは、市場で買った本に従って、ベッドの周りに八枚のお札を貼った"},{n:"coach",t:"八方、全方位だ。どんな幽霊も通れん"},{n:"nar",t:"翌朝、お札は一枚残らず正しい向きに貼り直されていて、枕の上には小さなバナナの皮の切れ端が置いてあった"}]},
 g_coach_r3:{g:1,c:"coach",face:"coach_face",r:"R",t:"クルー・デーンと銀行アプリ",bg:"camp",steps:[{n:"nar",t:"クルー・デーンは三十分スマホをにらみ、親指で画面を強く押しすぎて本体が震えている"},{n:"coach",t:"送金ボタン押したのに、なんで何も起きないんだ！…もう一回押す"},{n:"nar",t:"氷代五百バーツが、路地の入口のおかゆ屋の口座に三回振り込まれた"},{n:"npc",who:"おかゆ屋のおばさん",t:"デーン先生、ソンクラーンまでおかゆおごりにしとくね"},{n:"coach",t:"…まあいい、前払いってことだ。わざとだぞ"}]},
 g_mali_n3:{g:1,c:"mali",r:"N",t:"いびつなカノムクロック",bg:"camp",steps:[{n:"nar",t:"マリがジムのみんなにカノムクロックを焼いた。どの穴もハート形なのに、一つだけじゃがいもみたいにいびつになっている"},{n:"mali",f:"flustered",l:"casual",t:"あれはクルー・デーンの分です、わざと…わざとじゃないです！…えっと、味は同じです"}]},
 g_rin_n3:{g:1,c:"rin",r:"N",t:"お昼の投票表",bg:"camp",steps:[{n:"nar",t:"リンはジムのお昼のメニューを決める投票表を作った。各自の空腹度で重みづけした採点方式だ"},{n:"rin",f:"pout",l:"casual",t:"結果はガパオライス目玉焼き添えです。いつもと同じ…この表を作るのに四十分かかりました"}]},
 g_ploy_n3:{g:1,c:"ploy",r:"N",t:"一本の傘",bg:"market",steps:[{n:"nar",t:"コンビニの前で土砂降り。プロイは傘を一本持っていて、隣ではジムの生徒二人が雨がやむのを待っている"},{n:"ploy",f:"pout",l:"casual",t:"持っていきな。私は走って帰る…ついでにカーディオ。優しいわけじゃないからね"}]},
 g_fah_n3:{g:1,c:"fah",r:"N",t:"虎柄のネイル",bg:"market",steps:[{n:"nar",t:"試合の二日前、ファーはネイリストに十本全部の爪を虎柄にしてもらった"},{n:"fah",f:"happy",l:"casual",t:"バンテージを巻いたら誰にも見えないけど、中にあるってファーはわかってる。そのほうが自信を持って殴れるの！"}]}});
/* v1.91.250 (Man): gacha cards for Baiyok and Pailin — in the gacha/album only once the camp has grown close to her (xlOn) */
const gB=(f,t)=>({n:"prod_B",f,l:"casual",t}),gT=(f,t)=>({n:"prod_B",f,l:"train",t}),gP=(f,t)=>({n:"pailin",f,l:"casual",t}),gN=t=>({n:"nar",t});
Object.assign(CARDS,{
 g_by_n:{g:1,xlg:1,c:"prod_B",r:"N",t:"三百二段",bg:"temple",steps:[gN("バイヨックは山のお寺の階段を、一段目から声に出して数えながら上っていく"),gT("happy","三百二段。下の看板には三百って書いてある…住職に伝えに行く")]},
 g_by_n2:{g:1,xlg:1,c:"prod_B",r:"N",t:"水曜日の靴下",bg:"camp",steps:[gN("バイヨックは白い靴下を七足持っていて、足首のところに油性ペンで月曜から日曜まで書いてある"),gB("pout","水曜日のが先月片方なくなった。それ以来、私の水曜日は前と同じじゃない")]},
 g_by_r:{g:1,xlg:1,c:"prod_B",r:"R",t:"八拍を四回繰り返す",bg:"camp",steps:[gN("バイヨックがジムに立ち寄ると、ファーが共用室でダンス動画を流していた。彼女は戸口に立って見つめ、口だけ動かして黙々とリズムを数えている"),gT("flustered","八拍を四回繰り返し。三つ目の振りは膝を上げる、ティーカウ（膝蹴り）と同じ…踊りたいわけじゃない。分析してるだけ"),gN("五分後、バイヨックは最前列に立ち、全拍ぴったりに振りをこなしていた。でも表情はゴングを待っているみたいに無表情だ"),gT("happy","一拍だけずれた。ファーが言うには、私が笑うのが遅いから…笑うのも練習が必要なの")]},
 g_by_r2:{g:1,xlg:1,c:"prod_B",r:"R",t:"二センチ切る",bg:"market",steps:[gN("バイヨックは三年ぶりに市場前の床屋の椅子に座った。床屋さんがどんな髪型にするか尋ねる"),gB("pout","考えなくていい髪型で"),{n:"npc",who:"床屋さん",t:"考えなくていいって言っても、選んでもらわないと。三種類あるよ"},{choice:[{t:"新しい髪型を試してみたらと勧める",then:[gB("flustered","…変になったら、三日連続でいいって言ってね")]},{t:"今の髪型のままでいいと言う",then:[gB("happy","今の髪型、二センチ切る。数えておいたのとぴったり")]}]}]},
 g_by_sr:{g:1,xlg:1,c:"prod_B",r:"SR",t:"千回目",bg:"temple",steps:[gN("夜十時、誰もいないお寺の境内。バイヨックがたった一つの街灯の下で縄跳びをしている。縄が地面を打つ音が、飛び回る羽アリと同じリズムを刻む"),gT("happy","一日で一番好きな時間。誰も数えてくれないし、誰も勝たなくていい"),gT("flustered","…見ててもいい。でも声に出して数えるのは禁止。自分で数えるから"),gN("千回目で彼女は止まり、軽く息を切らしながら振り向いて笑った"),gT("happy","千回…今日の千回目は、見てくれた人がいた")]},
 g_pl_n:{g:1,xlg:1,c:"pailin",r:"N",t:"茶トラ猫のステッカー",bg:"cafe",steps:[gN("パイリンのタブレットの裏に、茶トラ猫のステッカーが一枚だけ、斜めに貼ってある"),gP("flustered","ナイトが貼ってくれたんです。私が怖く見えるのが十パーセント減るって…まだ効果は測定していません")]},
 g_pl_n2:{g:1,xlg:1,c:"pailin",r:"N",t:"正午前の三杯目",bg:"cafe",steps:[gN("パイリンは砂糖なしのアメリカーノ・トリプルショットを頼み、飲んだ時間をアプリに記録した"),gP("happy","一番集中できるのは一杯目の四十分後です…三杯目のあとは動悸がします。このデータは痛い思いをして手に入れました")]},
 g_pl_r:{g:1,xlg:1,c:"pailin",r:"R",t:"ラマ4世通りで四時間半",bg:"night",steps:[gN("パイリンからビデオ通話。背景には、ラマ4世通りにどこまでも連なる赤いテールランプ"),gP("pout","移動時間は四十分と計算していました。もう一時間半です。バンコクは誰のモデルも尊重しません"),{choice:[{t:"待っているあいだ、別の話をしようと誘う",then:[gN("車が動き出すまで、チェンマイのカオソーイの店の話をした"),gP("happy","…動き出しました。二十分も時計を見ませんでした。不思議です")]},{t:"降りてBTSに乗り換えたらと言う",nk:1,then:[gP("flustered","ちょうどそうしようとしていたところです…あなたに言われたからじゃありません。でも、ありがとうございます")]}]}]},
 g_pl_r2:{g:1,xlg:1,c:"pailin",r:"R",t:"対照群のサボテン",bg:"cafe",steps:[gN("パイリンがデスクの写真を送ってきた。サボテンが三鉢、名札と水やりの表がついている"),gP("happy","左がAlpha、右がBeta、真ん中は対照群で、一度も水をやっていません"),gP("sad","…対照群が一番よく育っています。人生を見直しているところです"),gN("続けてもう一行メッセージが届いた"),gP("flustered","サボテンを飼うなら、水のやりすぎに気をつけてください。ただ窓辺に置いておいてほしいだけのものもあるんです")]},
 g_pl_sr:{g:1,xlg:1,c:"pailin",r:"SR",t:"点滅する O",bg:"night",steps:[gN("夜九時、ベクタージムの前。電光看板の電球はすべて新しくなったが、O の文字だけがまだ点滅している"),gP("happy","みんなに看板ごと替えろと言われました。でも私は O だけ残させてもらったんです"),gP("flustered","点滅にリズムがなくて、どのモデルでも予測できません…考えがまとまらないとき、それを眺めるのが好きなんです"),gN("O の文字が一秒消えて、またついた"),gP("happy","ほら、まだいるでしょう…この文字の電気代は、私が自分で払っています")]},
 g_by_r3:{g:1,xlg:1,c:"prod_B",r:"R",t:"十二冊目のスケッチブック",bg:"camp",steps:[gN("バイヨックが茶色い表紙のスケッチブックを持ってリングの隅に座っている。鉛筆は短くなりすぎて、ペンのキャップを継ぎ足して使っている"),gB("happy","もう十二冊目。一冊目は九歳のとき、おばあちゃんが買ってくれた。家の壁じゅうに落書きしたから"),gN("スケッチブックにはジムの人たちしかいない。蹴っているカティ、笑っているマリ、ポケットに手を突っこんでいるクルー・デーン。どの絵もほんの数本の線なのに、見た瞬間に誰だかわかる"),gB("pout","人を描くなら、癖が見えるまで見なきゃいけない。カティは右の蹴りの前に、毎回左手を下げる。描き終わってから気づいた"),{choice:[{t:"自分の絵を見せて",then:[gN("最後のページはあなたの絵だった。リングの脇で腕を組み、ほんの少し眉をひそめている"),gB("flustered","…まだ終わってない。まだ見足りない")]},{t:"左手のことをカティに伝えに行かせる",then:[gB("happy","伝えた。カティが、手が下がってないところをもう一回描いてって…新しい絵のほうがいい")]}]}]},
 g_by_sr2:{g:1,xlg:1,c:"prod_B",r:"SSR",t:"ウィハーン・ラーイカムの壁",bg:"temple",steps:[gN("日曜の朝、プラシン寺のウィハーン・ラーイカム。バイヨックは古い壁画の前で正座していた。ひざの上にスケッチブック"),gB("happy","子どものころ、おばあちゃんが毎週ここに連れてきてくれた。おばあちゃんがお参りしてるあいだ、私は壁の絵を写してた"),gN("壁の人々は昔のラーンナーの装いで、腕や脚を上げたまま止まっている。踊っているようにも、技を繰り出そうとしているようにも見える"),gB("happy","私が最初に覚えた型は、リングからじゃなくてこの壁から来た。手が覚えるまで描き続けて、それから体が覚えた"),gB("flustered","みんな私のことを真似がうまいって言う…本当は、ほかの人より少し長く見てるだけ"),gN("彼女は一枚破って差し出した。隣に座るあなたの絵で、鉛筆を一度も離さずに一本の線で描いてある"),gB("happy","ちょうどあなたがあくびしたときに描き終わった…取っておいて。同じ人は二度描かないから")]},
 g_pl_r3:{g:1,xlg:1,c:"pailin",r:"R",t:"木曜夜八時のクラス",bg:"vector_lab",steps:[gN("ベクタージムに新しいクラスができた。教室の前の札には、パイリンの字で「女性のための護身術・無料」"),gP("happy","最初に申しこんでくれたのは、あの夜路地で会った女性です。友達をあと八人連れてきてくれました"),gP("flustered","誰かに勝つことを教えているんじゃありません。まず逃げ道を探すこと、まず相手の手を見ること、それから走ること…逃げ切れたら、それが勝ちなんです"),{choice:[{t:"僕もクラスに入りたい",then:[gP("happy","このクラスは女性限定です…でも練習台になりたいなら、木曜が空いていますよ")]},{t:"プロイはこのことを知ってるのかと聞く",then:[gP("pout","知っていますよ。プロイは毎週教室の前まで来て、毎週ただ通りかかったふりをするんです…妹は嘘が下手なんです")]}]}]},
 g_pl_sr2:{g:1,xlg:1,c:"pailin",r:"SSR",t:"サームヤーンの裏の路地",bg:"conv_night",steps:[gN("夜十一時、カフェからの帰り道。サームヤーンの裏の細い路地を歩いていたパイリンは、女性が「放して」と二度繰り返すのを聞いた"),gN("たった一つの街灯の下で、男四人が一人の女性を取り囲んでいる。真ん中の男が彼女のかばんをひったくろうとしていた"),gP("happy","四人。左は酔っている、真ん中がかばんを持っている、右の二人は足元がふらついている。逃げ道は私の背後…オーケーです"),gN("パイリンは歩み寄って間に立ち、会議の報告書を読み上げるような平坦な声で言った"),gP("happy","コンビニの前のカメラがこっちを向いています。もう一台は電柱の上。191には通報済みです。警察は四分で着きます。この四分を何に使いますか"),gN("真ん中の男が彼女の腕をつかもうとした。パイリンは半歩下がって体をひねり、あごにぴたりとひじを返した。男はゴミ箱の上に倒れこんだ"),gN("残りの三人が一斉に飛びかかってきた。十秒後、四人全員が路地の真ん中に積み重なっていた。パイリンはまだスマホを手から離してもいない"),gP("flustered","…一生タブレットに記録してきたあらゆるタイミングを、今夜初めて自分で試しました。二拍ずれました。モデルを修正しないと"),gN("パイリンはかばんを拾って返し、まだ震えている女性の肩に自分のジャケットをかけた"),gP("happy","もう大丈夫です。駅まで一緒に歩きましょう。私が車道側、あなたは内側を"),gN("パイリンのスマホが震えた。もう家に着いたかと尋ねるあなたからのメッセージだ"),gP("flustered","まだです…今夜は少し遅くなります。でも私は大丈夫")]},
 g_pl_sr3:{g:1,xlg:1,c:"pailin",r:"SR",t:"木曜の練習台",bg:"vector_lab",steps:[gN("木曜の夜八時。あなたはベクターの練習室の真ん中に立っている。全身パッド入りのミットスーツに、目のところしか開いていないヘッドギア"),gP("happy","みなさん、こちらが今日の練習台です。自分から志願してくれました。メッセージという証拠があります"),gN("生徒十人が一斉ににっこりした。最前列の肉団子売りのおばさんが一番大きく笑っている"),gP("happy","一つ目の技。手首をつかまれたら、親指の方向にひねって外して、押す…最初は軽く押してくださいね"),gN("軽く押した人は一人もいなかった。肉団子屋のおばさんが真っ先に、あなたを背負い投げでマットに叩きつけた"),{choice:[{t:"タイムを要求する",nk:1,then:[gP("flustered","犯人はタイムをくれませんよ…でも私はあげます。十秒")]},{t:"立ち上がって練習を続けさせる",then:[gN("教室じゅうに拍手が響き、肉団子屋のおばさんが「この練習台、いいわね」と叫んだ"),gP("happy","記録しました。練習台は想定より三十パーセント頑丈でした")]}]},gN("クラスのあと、パイリンは水のボトルを差し出し、練習室の床のあなたの隣に座った"),gP("flustered","ありがとうございました。今日はみんな、クラスじゅう笑っていました…クラスを始めてから初めてです")]},
 g_by_sr3:{g:1,xlg:1,c:"prod_B",r:"SR",t:"ジムの壁",bg:"camp",steps:[gN("土曜の朝。何年もペンキがはがれていたジムの裏の壁が、なめらかに磨き上げられていた。バイヨックが木のはしごの上に立ち、横にはペンキ缶が五つ"),gB("happy","クルー・デーンの許可はもらった。きれいにできなかったら、風水師に言われたとおりピンクで塗りつぶすって"),gN("三日後、壁には女子ボクサーたちが並んでいた。一人一人が、ジムの人なら一目で誰かわかる構えをとっている"),gB("pout","カティが、腕を一センチ短く描いたって。測った。短くない。練習しすぎて腕が伸びたんだ"),{choice:[{t:"なぜ自分を描かないのか聞く",then:[gB("flustered","来たばかりだから…このジムでの私の型がどれなのか、まだわからない")]},{t:"右の隅がまだ空いていると指さす",then:[gB("happy","まだ来ていない人のために空けてある。このジム、ずっと人が増え続けてるでしょ")]}]},gN("夕方、路地の子どもたちが壁を見に来て、一人ずつガードを真似して構えた"),gB("happy","ほらね、絵は人に教えられる。私もずっとそうやって学んできた")]}});
const GACHA_COST=30,GACHA_PITY=30,DUST_OF={N:5,R:10,SR:25,SSR:60};
function gachaPull(G){if((G.dust||0)<GACHA_COST)return null;G.dust-=GACHA_COST;G.pity=(G.pity||0)+1;G.cards=G.cards||{};
  const pool=Object.keys(CARDS).filter(k=>CARDS[k].g&&cardOpen(G,k));const by=r=>pool.filter(k=>CARDS[k].r===r);const x=srand(G,(G.pity*131+(G.pulls||0)*7)|0);G.pulls=(G.pulls||0)+1;
  const pity=G.pity>=GACHA_PITY;let r=pity?"SSR":gbRoll("n",x); /* v1.91.249 (Man): R tier — SSR 3 · SR 22 · R 25 · N 50 */if(r==="SSR")G.pity=0;let L=by(r);if(pity){const nw=L.filter(k=>!G.cards[k]);if(nw.length)L=nw;} /* v1.87: the guaranteed SSR is one you do not own yet */const id=L[Math.floor(srand(G,G.pulls*97+11)*L.length)];
  const o=G.cards[id];let res;if(!o){G.cards[id]={n:1,lv:1,wk:absWeek(G),seen:false};res={id,isNew:true};}
  else{o.n=(o.n||1)+1;o.spare=(o.spare||0)+1;res={id,spare:o.spare,canUp:(o.lv||1)<3};} /* v1.85.1: every duplicate is kept — the player levels the card up or breaks it down on the card page */
  return res;}
/* v1.85.1: spend one spare copy to raise the card a level (max 3) — the character warms to you a little */
const CARD_MAX_LV=3,CARD_UP_BOND=3;
const cardCanUp=(id,o)=>!!o&&(o.lv||1)<CARD_MAX_LV&&(o.spare||0)>0;
function levelCard(G,id){const o=(G.cards||{})[id],C=CARDS[id];if(!C||!cardCanUp(id,o))return 0;o.spare--;o.lv=(o.lv||1)+1;if(G.F[C.c])add(G,C.c,"bond",CARD_UP_BOND);return o.lv;}
/* v1.91.598 (Man, 30 Dec: "let the story and event cards go up by themselves"): a card from the story, an event or a letter can't be drawn twice, so it could never leave Lv.1 and the hardest cards
   to get were the weakest. They now grow with the time you keep them: Lv.2 after half a year, Lv.3 after a year, the week the hidden picture opens. Box cards still go up with copies.
   o.ag = the level came from time (the "card maker" trophy counts only the ones levelled by hand). No date on an old save's card = kept long enough, the same rule as the hidden picture. */
const CARD_AGE=[26,52];
const cardBox=C=>!!(C&&(C.g||C.lg||C.xg||C.g4));
const cardHeld=(G,o)=>absWeek(G)-(o.wk??-999);
function cardAge(G,say){if(!G||G.casual||!G.cards)return [];const up=[];for(const id in G.cards){const C=CARDS[id],o=G.cards[id];if(!C||!o||cardBox(C))continue;const w=cardHeld(G,o)+(say?1:0)/* called as the week closes: the week that is about to start counts */,lv=w>=CARD_AGE[1]?3:w>=CARD_AGE[0]?2:1;if(lv>(o.lv||1)){o.lv=lv;o.ag=1;up.push(id);}}
  if(say&&up.length&&Array.isArray(G.log))G.log.push(up.length<3?up.map(id=>`カード「${CARDS[id].t}」が Lv.${G.cards[id].lv}`).join(" · "):`ストーリーカード ${up.length}枚がレベルアップ`);return up;}
const cardAgeLeft=(G,o)=>Math.max(1,CARD_AGE[Math.min(1,(o.lv||1)-1)]-cardHeld(G,o));
/* v1.85: break spare copies into stardust (the card itself is never lost) */
function dustCard(G,id,count){const o=(G.cards||{})[id],C=CARDS[id];if(!o||!C)return 0;const k=Math.min(count||1,o.spare||0);if(k<=0)return 0;
  const d=DUST_OF[C.r]*k;o.spare-=k;G.dust=(G.dust||0)+d;G.dustMade=(G.dustMade||0)+d;return d;}
/* a card whose story was rewritten in an update carries rev:n — owners who already read it see a "new" star until they read it again */
const cardFresh=(id,o)=>{if(!o)return false;const C=CARDS[id];if(!o.seen)return true;if(C&&(C.rev||0)>(o.rev||0))return true;
  /* v1.86: a level reached whose epilogue / special scene hasn't been read yet */const lv=o.lv||1,sn=o.lvSeen||1;return !!C&&((C.lv2&&lv>=2&&sn<2)||(C.lv3&&lv>=3&&sn<3));};

// v1.82.4 (CM3/CM4): small annual camp moments — clean-up day, dinner after a hard loss,
// open house, community fair. Choices state their cost or payoff; lines follow who is in camp and the year.
const campVoice=(G,id,lines)=>inCamp(G,id)?[{n:id,f:"happy",l:"casual",t:lines[id]||lines.any}]:[];
EVENTS.push(
 {id:"camp_clean_day",annual:true,pri:1,look:"casual",bg:"camp",when:G=>G.week>=7&&G.week<=9&&roster(G).length>=2,steps:[
  {n:"nar",t:G=>yr(G)>=3?`シーズン ${yr(G)} の休日の朝。ちびっこ生徒たちも広場の掃除を手伝いに来た。ほうきが足りない`:"休日の朝、みんなで広場を掃き、サンドバッグを拭き、グローブを洗った"},
  {inject:G=>[...campVoice(G,"kati",{kati:"リングはわたしが拭きます、誰も取らないでくださいね"}),...campVoice(G,"mali",{mali:"マリが音楽かけますね。リズムに合わせて掃けば速くなりますよ～"}),...campVoice(G,"rin",{rin:"掃除当番表を作っておきました。全員の仕事量は均等です"}),...campVoice(G,"fah",{fah:"一番速く掃いた人はアイスタダ！ファーのおごり！"}),...campVoice(G,"ploy",{ploy:"…床のモップがけも、フットワークの練習みたいなもの"})].slice(0,3)},
  {choice:[{t:"自分も一緒に手伝う",fx:G=>{roster(G).forEach(f=>{f.morale=Math.min(100,f.morale+3);add(G,f.id,"bond",1);});G.camp.beauty=(G.camp.beauty||0)+1;},then:[{n:"nar",t:"広場は見違えるほどきれいになった。みんなで座ってココナッツジュースを飲んで休んだ"}]},
   {t:"新しい掃除道具を買う（฿800）",fx:G=>{G.cash-=800;G.camp.beauty=(G.camp.beauty||0)+1;roster(G).forEach(f=>f.morale=Math.min(100,f.morale+1));},then:[{n:"nar",t:"新しいモップのおかげで、作業は前の半分の時間で終わった"}]}]}]},
 {id:"camp_after_loss",annual:true,pri:1,look:"casual",bg:"night",when:G=>G.week>=6&&G.week<=46&&roster(G).length>=2&&(G.cal||[]).some(c=>(c.season||1)===yr(G)&&c.res==="L"&&c.absWeek!=null&&gameWeek(G)-c.absWeek<=2),steps:[
  {inject:G=>{const L=(G.cal||[]).filter(c=>(c.season||1)===yr(G)&&c.res==="L").slice(-1)[0],f=L&&G.F[L.a];return [{n:"nar",t:f?`試合で${f.name}が負けた夜、誰も彼女を一人でごはんにさせなかった。みんなおかずを持ち寄って、ジムの広場の真ん中で輪になった`:"つらい試合のあとの夜、みんなおかずを持ち寄って、ジムの広場の真ん中で輪になった"},...(f?[{n:f.id,f:"sad",l:"casual",t:"みんなをがっかりさせてごめんなさい…"}]:[])];}},
  {inject:G=>{const others=roster(G).filter(x=>{const L=(G.cal||[]).filter(c=>c.res==="L").slice(-1)[0];return !L||x.id!==L.a;}).slice(0,2);return others.map(o=>({n:o.id,f:"happy",l:"casual",t:{kati:"一回負けたって、ずっと負けるわけじゃないよ。明日の朝五時、トラックで会おう！",mali:"たくさん食べてね。マリが特製の卵焼き作ったから～",rin:"映像を見ました。二週間で直せるポイントが三つあります",fah:"ファーもこうやって負けたことあるけど、また勝てるようになったよ。ファーを信じて！",ploy:"私が初めて負けたのは十四歳のとき。一晩じゅう泣いた…それから練習を続けた"}[o.id]||"僕たちは君の味方だよ"}));}},
  {n:"coach",t:"しっかり食べて、ちゃんと寝て、それからやり直せ。このジムに一人で負ける者はいない"},
  {inject:G=>{roster(G).forEach(f=>{f.morale=Math.min(100,f.morale+4);});return [{n:"nar",t:"（全員の士気が上がった）"}];}}]},
 {id:"camp_open_house",annual:true,pri:1,look:"casual",bg:"camp",when:G=>G.week>=17&&G.week<=19&&roster(G).length>0,steps:[
  {n:"nar",t:G=>yr(G)>=5?`シーズン ${yr(G)} のジムのオープンデー。保護者の列は路地の入口まで続き、よその郡から車で来た人もいた`:yr(G)>=3?"今年のオープンデーには、いくつもの郡から子どもたちが見学に来た。シリチャイジムの名前が、このあたりで知られるようになってきた":"再開したばかりのジムを村の人たちが見に寄った。子どもたちはフェンスにしがみついて、お兄さんお姉さんたちの練習を見ている"},
  {inject:G=>campVoice(G,"kati",{kati:yr(G)>=3?"おじいちゃんがいたころも、オープンデーはこんなに人が多かったんです":"おじいちゃんが見たら喜ぶだろうな。子どもたちがまたムエタイに興味を持ってくれた"})},
  {choice:[{t:"無料体験レッスンを開く",fx:G=>{G.rep+=yr(G)>=3?1:.6;},then:[{n:"nar",t:"子どもたちはバンテージを巻いてみたり、ミットを蹴ってみたり。多くの家族がジムの名前を控えて帰った（評判アップ）"}]},
   {t:"練習見学のチケットを売る",fx:G=>{const v=yr(G)>=5?4000:yr(G)>=3?2500:1000;G.cash+=v;},then:[{inject:G=>[{n:"nar",t:`チケットの売り上げ ${fmt(yr(G)>=5?4000:yr(G)>=3?2500:1000)} がジムの収入になった`}]}]}]}]},
 {id:"camp_community_fair",annual:true,pri:1,look:"casual",bg:"fair",when:G=>G.week>=35&&G.week<=37&&roster(G).length>=2,steps:[
  {n:"nar",t:G=>yr(G)>=3?"今年もコミュニティの祭りがやってきた。広場はシリチャイジムのチームを見に来た人でいっぱいで、選手の名前のボードを持って応援する人もいる":"コミュニティの祭りが、初めてシリチャイジムに屋台を出さないかと誘ってくれた。隣は揚げ肉団子の店とダーツの屋台だ"},
  {inject:G=>[...campVoice(G,"mali",{mali:"屋台の前の呼びこみはマリにやらせてください。ジムで一番声が大きいですから～"}),...campVoice(G,"fah",{fah:"ファーが空中でスイカを蹴り割るの見せようか！絶対みんな悲鳴上げるよ"})].slice(0,1)},
  {choice:[{t:"子どもたちにムエタイを実演する",fx:G=>{G.rep+=yr(G)>=3?1.2:.6;roster(G).forEach(f=>f.morale=Math.min(100,f.morale+3));},then:[{n:"nar",t:"女の子が一人、シャツにサインをもらいに来た。みんな笑顔が止まらない（評判と士気が上がった）"}]},
   {t:"ジムのグッズを売る",fx:G=>{G.cash+=yr(G)>=3?3000:1200;},then:[{inject:G=>[{n:"nar",t:`ジム柄のバンテージは昼前に売り切れ、売り上げは ${fmt(yr(G)>=3?3000:1200)}`}]}]}]}]}
);
// v1.86: the district chief reads the year's lucky colour and announces the camp beauty contest
EVENTS.push({id:"nai_color",annual:true,pri:2,look:"casual",bg:"camp",when:G=>G.week>=((G.season||1)===1?4:2)&&G.week<CONTEST_WEEK,steps:[
  {n:"nar",t:G=>(G.season||1)===1?"郡役所のピックアップトラックがジムの前に止まり、カーキ色の制服の男性が茶色い革のファイルを持って降りてきた":`シリチャイジムのシーズン ${G.season}、郡役所の車がまたジムの前に止まった。郡長が、毎年のように満面の笑みで降りてくる`},
  {n:"npc",who:"郡長",img:"nai",t:G=>(G.season||1)===1?"こんにちは、この郡の郡長です。シリチャイジムが再開したと聞きました。おめでとうございます":"こんにちは。今年もシリチャイジムは相変わらずにぎやかですね"},
  {n:"npc",who:"郡長",img:"nai",t:G=>`今年は郡の占い師が本を開いてくれましたよ。今年の縁起のいい色は"${yearColor(G).n}" ${yearColor(G).luck}`},
  {n:"npc",who:"郡長",img:"nai",t:`第${CONTEST_WEEK}週に、私が自分で全部のジムを見て回ります。年に一度の美しいジムコンテストです。七項目、各十点で採点しますよ`},
  {n:"npc",who:"郡長",img:"nai",t:G=>`飾り付けが${yearColor(G).n} 色だとボーナス点ですよ。それと広場の掃除も忘れずに。去年、${(G.contests&&G.contests[(G.season||1)-1]&&G.contests[(G.season||1)-1].rank===1)?"このジムはとてもよくできていました":"黄金虎は年の初めから準備していますよ"}`},
  {n:"coach",t:G=>`${yearColor(G).n}へえ…マネージャー、ジムの飾り付けのページを見てみないか。色が合っている品には札がついてるぞ`}]});

/* v1.88 yearly theme scenes (annual — play once in the year that drew the theme) */
EVENTS.push(
{id:"yt_intro_flood",annual:true,pri:2,look:"casual",bg:"camp",when:G=>ytKey(G)==="flood"&&G.week>=1,steps:[{"n": "nar", "t": "天気予報によると、今年の雨はどの年より激しいらしい。ジムの隣のおじさんは、年の初めから荷物を高いところに上げ始めた"},{n:"coach",t:G=>`うちのジムは地区で一番低い場所にある。水が来る年は真っ先にやられる。第14週ごろは気をつけろよ、${ME(G)}`},{"n": "kati", "f": "happy", "l": "casual", "t": "大丈夫です！おじいちゃんは水の中で練習させてくれて、脚の鍛錬にいいって言ってました…だまされてたのかもしれないけど"},{n:"nar",t:"🌊 洪水の年：雨季の第14〜16週は練習効果80%、生徒も半分しか来られない"}]},
{id:"yt_flood_hit",annual:true,pri:3,look:"casual",bg:"camp",when:G=>ytIn(G,"flood"),steps:[{fx:G=>{const L=(G.fac&&G.fac.floodwall)||0;G.cash-=trbC(G,L>=2?1500:L>=1?3000:6000);if(L<2)G.disaster={name:"洪水",untilAbs:absWeek(G)+(L>=1?2:3),inc:.5};}},{"n": "nar", "t": "一晩でピン川があふれ、ジムはひざまで浸水した。サンドバッグはブイのように浮かび、闘鶏はリングに上がって不満そうに見下ろしている"},{n:"coach",t:G=>{const L=(G.fac&&G.fac.floodwall)||0;return L>=2?"今年の水は本当に激しかった。でもかさ上げした床がずいぶん助けてくれて、掃除代 "+trbB(G,1500)+" だけで済み、練習もほぼ普段どおりできた":L>=1?"土のう堤防で半分は防げた。修理代 "+trbB(G,3000)+"。この二週間、生徒は半分しか来られない":"修理代 "+trbB(G,6000)+"。この三週間は練習も思うようにできず、生徒も半分しか来られない";}},{"n": "kati", "f": "happy", "l": "casual", "t": "水を蹴る力がついたかもしれません！…あんまり慰めにならないですよね"}]},
{id:"yt_flood_end",annual:true,pri:2,look:"casual",bg:"camp",when:G=>ytKey(G)==="flood"&&G.week>=17&&G.week<=19,steps:[{fx:G=>{roster(G).forEach(f=>f.morale=Math.min(100,f.morale+3));}},{"n": "nar", "t": "水が引くと、地区じゅうの人がほうきを持ってジムの掃除を手伝いに来た。みんなにもち米と揚げ豚を振る舞ってくれた人もいる"},{"n": "npc", "who": "シーおばさん・八百屋", "t": "去年、このジムの子たちがおばさんの野菜を水から運び出してくれたからね。今年はおばさんがお返しに手伝う番"},{n:"nar",t:"全員の士気 +3"}]},
{id:"yt_intro_sponsor",annual:true,pri:2,look:"casual",bg:"camp",when:G=>ytKey(G)==="sponsor"&&G.week>=1,steps:[{"n": "nar", "t": "スーツ姿の男性がファイルを持ってワゴン車から降りてきた。新しいエナジードリンクのブランドから来たという"},{"n": "npc", "who": "「ひとふんばり」ブランドマネージャー", "t": "第40週まで週二千バーツお支払いします。トランクスにロゴをつけていただくだけ。第40週までにジムが8勝すれば、さらにボーナス二万をお出しします"},{choice:[{t:"オファーを受け、「ひとふんばり」のロゴをつける",fx:G=>{G.yt.acc=1;},then:[{"n": "kati", "f": "flustered", "l": "casual", "t": "ロゴ大きいですね…わたしの名前より大きいです"}]},{t:"丁重に断る",nk:1,then:[{"n": "coach", "t": "それでいい。チャイじいさんのトランクスにロゴがついたことは一度もなかった"}]}]}]},
{id:"yt_sponsor_end",annual:true,pri:2,look:"casual",bg:"camp",when:G=>ytKey(G)==="sponsor"&&G.yt.acc&&G.week>=41,steps:[{fx:G=>{const w=ytSponsorWins(G);G.yt.win=w;if(w>=8)G.cash+=20000;}},{n:"npc",who:"「ひとふんばり」ブランドマネージャー",t:G=>G.yt.win>=8?`今年ジムは ${G.yt.win} 勝！約束どおりボーナス二万です。来年またお話ししましょう`:`今年の勝利 ${G.yt.win!=null?G.yt.win:ytSponsorWins(G)} 勝、まだ八勝に届きませんでした。ボーナスは来年までお預けですね。一年間ロゴをつけてくれてありがとうございました`}]},
{id:"yt_intro_pm25",annual:true,pri:2,look:"casual",bg:"camp",when:G=>ytKey(G)==="pm25"&&G.week>=1,steps:[{"n": "nar", "t": "年初のニュースによると、今年の乾季は山火事がひどくなりそうだ。煙害はいつもの年より早く来るだろう"},{"n": "coach", "t": "第37週から46週ごろ、煙が町全体を覆う。屋外の練習は効果が落ちる。金があれば、空気清浄機付きの屋内練習室が役に立つが、かなり高いぞ"},{n:"nar",t:"😷 PM2.5の年：第37〜46週は練習効果が落ちる。空気清浄の練習室はジム管理の画面にある"}]},
{id:"yt_pm_start",annual:true,pri:2,look:"casual",bg:"camp",when:G=>ytIn(G,"pm25"),steps:[{"n": "nar", "t": "今朝はドイ・ステープが見えない。空は濁ったオレンジ色で、みんなマスクをして練習に来た"},{"n": "kati", "f": "pout", "l": "casual", "t": "息をすると焦げたごはんを食べてるみたいです…"},{n:"coach",t:G=>G.fac.airgym?"空気清浄の練習室があってよかった。中で思いきり練習できる":"しばらく軽めに練習しろ。村の人を手伝いたい者は、ジムの活動でマスクを配りに行っていいぞ"}]},
{id:"yt_intro_tourist",annual:true,pri:2,look:"casual",bg:"market",when:G=>ytKey(G)==="tourist"&&G.week>=1,steps:[{"n": "nar", "t": "航空会社が新しい直行便を就航させた。町は観光客でいっぱいで、毎日ジムの前で写真を撮る人がいる"},{"n": "coach", "t": "今年は授業料を20%上げられる。だがジムは忙しくなるし、子どもたちは毎週少しずつ疲れるだろう"},{"n": "kati", "f": "happy", "l": "casual", "t": "「ハウアーユー」の練習し直さなきゃ"}]},
{id:"yt_intro_tv",annual:true,pri:2,look:"casual",bg:"camp",when:G=>ytKey(G)==="tv"&&G.week>=1,steps:[{"n": "nar", "t": "番組「生きるためのムエタイジム」のスタッフが、一年間の撮影を申し込んできた。カメラはどこにでもついてくる。クルー・デーンがごはんを食べるときまで"},{"n": "coach", "t": "勝てばテレビで顔が売れる。負けてもテレビで顔が売れる。気をつけろよ"},{"n": "kati", "f": "flustered", "l": "casual", "t": "メイクしてからでもいいですか…"},{n:"nar",t:"📺 テレビ番組の年：勝てば評判が大きく上がり、負けると少し下がる"}]});

/* v1.88 camp lottery — Coach Daeng asks for a number three times a year (the ticket picker opens right after) */
EVENTS.push(
{id:"lotto_ask_0",annual:true,pri:1,look:"casual",bg:"camp",when:G=>G.week>=LOTTO_WK[0]&&G.week<=LOTTO_WK[0]+2&&!lottoDraw(G,0)&&(G.week===LOTTO_WK[0]+2||!(G.region&&G.region.trip&&G.region.trip.wk===G.week)),steps:[{n:"coach",t:"マネージャー、今回の宝くじ、番号選ぶの手伝ってくれ。ワシは三十年自分で選んできて、当たったのは下一桁の一回だけ。徴兵検査のときだ"},{fx:G=>{lottoSt(G).ask=0;}}]},
{id:"lotto_ask_1",annual:true,pri:1,look:"casual",bg:"camp",when:G=>G.week>=LOTTO_WK[1]&&G.week<=LOTTO_WK[1]+2&&!lottoDraw(G,1)&&(G.week===LOTTO_WK[1]+2||!(G.region&&G.region.trip&&G.region.trip.wk===G.week)),steps:[{n:"coach",t:"お寺の裏のタキアンの木にお参りしてきた。タキアンの精は番号をくれず、蚊だけくれた…マネージャー、ワシの代わりに選んでくれ"},{fx:G=>{lottoSt(G).ask=1;}}]},
{id:"lotto_ask_2",annual:true,pri:1,look:"casual",bg:"camp",when:G=>G.week>=LOTTO_WK[2]&&G.week<=LOTTO_WK[2]+2&&!lottoDraw(G,2)&&(G.week===LOTTO_WK[2]+2||!(G.region&&G.region.trip&&G.region.trip.wk===G.week)),steps:[{n:"coach",t:"今年最後の抽選だ。ジムの子どもたちがみんなで二十バーツずつ出し合って、マネージャーに選んでもらうそうだ。外れたら子どもたちはマネージャーのせいにするぞ、ワシじゃなくてな"},{fx:G=>{lottoSt(G).ask=2;}}]});
const MONO_FEST={"kati":{"sports":[{"n":"nar","t":"運動会が終わった。郡の学校のグラウンドには、まだ誰も片づけていない色とりどりの旗だけが残っている。カティはあなたの手を引いて、いつものトラックへ戻った"},{"n":"kati","f":"happy","l":"casual","t":"子どものころ、おじいちゃんは毎晩このグラウンドで一緒に走ってくれたんです。すごく遅いのに、一度もわたしに負けようとしなかった"},{"n":"kati","f":"flustered","l":"casual","t":"だからあなたと一回走りたいんです。二人で、タイムを計る人も応援する人もいなくて"},{"n":"nar","t":"カティはスタートラインで身をかがめた。十歳の子どものように目を輝かせて"},{"choice":[{"t":"全力で走る。手加減しない","b":2,"then":[{"n":"nar","t":"あなたは三台分差で負けた。カティは息を切らしたまま、あなたのところへ駆け戻ってきた"},{"n":"kati","f":"happy","l":"casual","t":"おじいちゃんみたいに手加減なしですね！…でもおじいちゃんは、こんなに大差で負けたことはありませんでしたよ"}]},{"t":"彼女の手を取って一緒に走る","b":3,"then":[{"n":"nar","t":"二人は同時にゴールした。どちらが先だったか誰にもわからないし、誰も知りたいと思わなかった"},{"n":"kati","f":"flustered","l":"casual","t":"…これもいいですね。誰かと一緒にゴールしたこと、今までなかったんです"}]}]},{"n":"kati","f":"happy","l":"casual","t":"来年もまた走りましょうね。そしたら毎年おじいちゃんに話すことができます"},{"n":"nar","t":"グラウンドの明かりが一つずつ消えていく。二人はゆっくりとジムへ歩いて帰った。誰も急いでいない"}],"loy":[{"n":"nar","t":"イーペンの夜。チェンマイの空は天灯でいっぱいだ。カティは天灯を一つ持って、人の声から離れたジムの屋上へあなたを連れていった"},{"n":"kati","f":"happy","l":"casual","t":"おじいちゃんは、ここから天灯を上げるのが好きだったんです。ジムの屋上は郡で一番空に近いって"},{"n":"nar","t":"天灯の縁に、カティは色あせた古いバンテージの切れ端を一つ結びつけた"},{"n":"kati","f":"flustered","l":"casual","t":"おじいちゃんが最初に巻いてくれたバンテージです…今年は、もうわたしは一人じゃないって、おじいちゃんに知ってほしくて"},{"n":"nar","t":"天灯の火が明るくなり、風が吹き抜けると、天灯は二人の手を空へと引っぱり始めた"},{"choice":[{"t":"おじいさんに聞こえるように、声に出して願う","b":3,"then":[{"n":"nar","t":"あなたはチャイじいさんに、お孫さんを精一杯大切にしますと伝えた。小さな声で、でもはっきりと"},{"n":"kati","f":"flustered","l":"casual","t":"…おじいちゃん、絶対聞いてましたよ。天灯がちょっと揺れたの見えましたから"}]},{"t":"黙って一緒に手を離す","b":2,"then":[{"n":"nar","t":"天灯はほかの灯りに混ざって見分けがつかなくなるまで昇っていった。カティは長いことそれを見つめていた"},{"n":"kati","f":"happy","l":"casual","t":"静かでも聞こえますよ。おじいちゃんは、おしゃべりな人が好きじゃなかったから"}]}]},{"n":"nar","t":"その夜、カティは最後の天灯が空に消えるまで、あなたの肩にもたれて見ていた"}],"newyear":[{"n":"nar","t":"一月一日の朝六時ちょうど。デーンおばさんのカオソーイ屋がカレーの鍋を出したばかり。カティはもう店の前で待っていた"},{"n":"kati","f":"happy","l":"casual","t":"毎年お正月は、わたしとおじいちゃんがデーンおばさんの最初のお客さんなんです。おいしいもので一年を始めれば、一年じゅう食べるに困らないって"},{"n":"npc","who":"デーンおばさん","t":"今年は二人で来たのね、カティ…二杯とも大きいお肉にしてあげる"},{"n":"kati","f":"flustered","l":"casual","t":"デーンおばさん！大きな声で言わなくていいです！"},{"n":"nar","t":"カオソーイが二杯、目の前に置かれた。冷たい朝の空気に湯気が立ちのぼる"},{"choice":[{"t":"大きい鶏肉を彼女によそってあげる","b":3,"then":[{"n":"kati","f":"flustered","l":"casual","t":"…おじいちゃんも毎年こうしてくれたんです。なんでわかったんですか"}]},{"t":"今年は何が欲しいか聞く","b":2,"then":[{"n":"kati","f":"happy","l":"casual","t":"もう一本ベルトです！…それと、来年もここに二人で食べに来たいです。二つお願いしてもいいですか"}]}]},{"n":"kati","f":"happy","l":"casual","t":"あけましておめでとうございます。今年は二つのおいしいもので一年を始められました。カオソーイと、あなた"},{"n":"nar","t":"デーンおばさんはカレー鍋の陰でこっそり笑い、カティは耳を赤くしてうつむいて食べ続けた"}],"songkran":[{"n":"nar","t":"四月十三日、ソンクラーンで、カティの誕生日。夜明け前、カティは香水入りの水の鉢を持って、あなたをチャイじいさんの写真の祭壇へ連れていった"},{"n":"kati","f":"happy","l":"casual","t":"まずおじいちゃんに水をかけましょう。おじいちゃんが一番先です"},{"n":"nar","t":"カティはおじいさんの写真の手に香水入りの水をゆっくり注ぎ、それから振り向いて鉢をあなたに差し出した"},{"n":"kati","f":"flustered","l":"casual","t":"それと…今日はわたしの誕生日なんです。おじいちゃんは毎年水をかけて祝福してくれました。今年は…おじいちゃんの代わりにしてもらえますか"},{"choice":[{"t":"水をかけて、最後まで戦い抜けるよう祝福する","b":3,"then":[{"n":"kati","f":"sad","l":"casual","t":"…おじいちゃんも毎年そう祝福してくれました。一言一句そのまま"},{"n":"nar","t":"カティは目を赤くしながら笑い、誰かに見られる前に急いでぬぐった"}]},{"t":"水をかけて、毎日幸せでいられるよう祝福する","b":2,"then":[{"n":"kati","f":"flustered","l":"casual","t":"毎日ですか…じゃあ毎日いてくれなきゃ。じゃないと叶いませんよ"}]}]},{"n":"nar","t":"あなたが鉢を置いた瞬間、カティは祭壇の裏に隠しておいた水鉄砲をつかんだ"},{"n":"kati","f":"happy","l":"casual","t":"儀式は終わりです！ここからが本物のソンクラーンです！"},{"n":"nar","t":"その日の昼前には二人とも頭から足までびしょ濡れだった。通りかかったクルー・デーンは見えないふりをした"}]},"mali":{"sports":[{"n":"nar","t":"運動会の最後の種目は村人向けの二人三脚。あなたが返事をする前に、マリはパーカオマーで自分の足首とあなたの足首を結んでいた"},{"n":"mali","f":"happy","l":"casual","t":"左、右、左、右～。マリについてきてくださいね。マリは幼稚園の二人三脚チャンピオンだったんです"},{"n":"nar","t":"あなたとマリは二回転び、二回とも笑いながら起き上がって、四位でゴールした"},{"n":"mali","f":"flustered","l":"casual","t":"…小さいころ、マリと二人三脚をしてくれたのはお父さんだったんです。毎年"},{"n":"mali","f":"sad","l":"casual","t":"お父さんがいなくなってから、マリはこの種目に一度も出てませんでした。今日まで"},{"choice":[{"t":"じゃあ来年も一緒に出よう","b":3,"then":[{"n":"mali","f":"happy","l":"casual","t":"約束ですよ！来年はあなたが転ぶのを一回に減らせるよう練習しますね"}]},{"t":"布をほどいても、彼女の手は離さない","b":2,"then":[{"n":"nar","t":"マリはまだつながっている手を見つめ、彼女らしくもなく長いこと黙っていた"},{"n":"mali","f":"flustered","l":"casual","t":"…このパーカオマー、マリが取っておきますね。洗いません"}]}]},{"n":"nar","t":"マリは四位のリボンをもらい、一年じゅうかばんに結んでいた"}],"loy":[{"n":"nar","t":"ロイクラトンの前、マリはジムの裏の木の下でプルメリアの花のクラトンを作っていた。小さなクラトンが二つ並んでいる"},{"n":"mali","f":"happy","l":"casual","t":"これはわたしたちの。こっちの小さいのは…お父さんのです"},{"n":"mali","f":"flustered","l":"casual","t":"チャイヤーの家では、マリとお母さんで毎年お父さんのために流してたんです。今年は帰れないから、ここで流したいんです。あなたと"},{"n":"nar","t":"その夜の川べり、マリはまずお父さんのクラトンを水に浮かべ、それから二人のを続けて浮かべた"},{"n":"mali","f":"flustered","l":"casual","t":"お父さん、この人がいつも話してた人だよ…話してたよりも優しいんだから"},{"choice":[{"t":"マリのことは自分が大切にするとお父さんに伝える","b":3,"then":[{"n":"mali","f":"sad","l":"casual","t":"…マリ泣いてないですよ、泣いてないです。線香の煙が目に入っただけです"},{"n":"nar","t":"あたりに火のついた線香は一本もなかった"}]},{"t":"クラトンが見えなくなるまで、黙って隣に座っている","b":2,"then":[{"n":"mali","f":"happy","l":"casual","t":"何も聞かないでくれてありがとうございます…マリだって、たまには静かにしていたいときがあるんです"}]}]},{"n":"nar","t":"二つのクラトンは一緒に流れていき、川の曲がり角の向こうへ消えた。小さいほうが先を行き、大きいほうがすぐ後ろを離れずについていった"}],"newyear":[{"n":"nar","t":"真夜中の五分前、マリはあなたをスマホのカメラの前に座らせた。画面の向こうはチャイヤーの木造の家で、子ども三人が画面いっぱいにぎゅうぎゅうに映っている"},{"n":"npc","who":"マリの弟妹たち","t":"マリ姉ちゃん！それ彼氏でしょ！写真よりかっこいい！"},{"n":"mali","f":"flustered","l":"casual","t":"みんな静かにして！…お母さん、この人が話してた人だよ"},{"n":"npc","who":"マリのお母さん","t":"マリをよろしくね。うちの娘はよく食べるけど、疲れたって一度も言わない子なの"},{"n":"nar","t":"最初の花火が空で弾け、子どもたちのハッピーニューイヤーの叫び声でスピーカーが割れそうになった"},{"choice":[{"t":"来年マリを家に連れて帰るとお母さんに伝える","b":3,"then":[{"n":"npc","who":"マリのお母さん","t":"じゃあお母さん、寝る場所をもう一つ用意しておくわね"},{"n":"mali","f":"flustered","l":"casual","t":"お母さん！…布団は別々だからね、お母さん、別々！"}]},{"t":"マリ姉ちゃんはジムで一番強いと弟たちに伝える","b":2,"then":[{"n":"npc","who":"マリの弟妹たち","t":"やった！マリ姉ちゃん最強！"},{"n":"mali","f":"happy","l":"casual","t":"ありがとうございます。弟たち、学期じゅう学校で自慢しますよ～"}]}]},{"n":"nar","t":"電話を切っても、マリはスマホを胸に抱きしめたままだった。家がまるごとその中にあるみたいに"},{"n":"mali","f":"happy","l":"casual","t":"今年のお正月、マリはもうプレゼントをもらいました。マリの家族があなたのことを知ったんです"}],"songkran":[{"n":"nar","t":"ソンクラーン。マリは朝五時からジャスミンの花輪を編み、テーブルいっぱいに並べている"},{"n":"mali","f":"happy","l":"casual","t":"これはクルー・デーンの、これはジムの隣のおばあちゃんの、これはチャイじいさんの祭壇の～。それからこれは…"},{"n":"mali","f":"flustered","l":"casual","t":"あなたのです。二重に編みました。こんなふうに誰かに編んだこと、今までないんですよ"},{"n":"nar","t":"あなたが手を伸ばすと、マリはそれを引っこめて、自分であなたの手首にかけた"},{"n":"mali","f":"happy","l":"casual","t":"儀式は完了。じゃあ次は…"},{"n":"nar","t":"マリはテーブルの下から市場で一番大きい水鉄砲を取り出した。笑顔はいつもの倍甘い"},{"choice":[{"t":"逃げる","b":2,"then":[{"n":"nar","t":"三歩逃げたところで、マリは思っていたよりずっと正確だった"},{"n":"mali","f":"happy","l":"casual","t":"チャイヤー流ムエタイは、力をためて一発で撃つって教えなんです～"}]},{"t":"潔く受け止め、花輪が濡れないよう抱えて守る","b":3,"then":[{"n":"mali","f":"flustered","l":"casual","t":"…自分より花輪の心配するなんて。そんなことされたら、マリもう撃てませんよ"}]}]},{"n":"nar","t":"その夕方、あなたの手首の花輪はしおれてしまったが、マリは一番きれいな花を選んでノートに押し花にした"}]},"rin":{"sports":[{"n":"nar","t":"運動会はとっくに終わったのに、リンはまだテントの下に座っている。首にストップウォッチをかけて。人混みが嫌いなのに、今日は最後まで我慢していた"},{"n":"rin","f":"flustered","l":"casual","t":"お願いが一つあります。100メートルを一本、タイムを計ってください。今、グラウンドが空いたので"},{"n":"rin","f":"sad","l":"casual","t":"あのKOされた日から、私は人前で何かするとき、必ず先に計算してきました…今回は試してみたいんです"},{"n":"nar","t":"リンのスタートは遅く、フォームもきれいではなかった。でも一歩も緩めずにゴールまで走りきった"},{"n":"rin","f":"flustered","l":"casual","t":"…何秒でしたか"},{"choice":[{"t":"正直にタイムを伝える","b":2,"then":[{"n":"rin","f":"happy","l":"casual","t":"ジムの平均より1.8秒遅いです…不思議です。全然嫌な気分じゃありません"}]},{"t":"時計なんか見てなかった、君ばかり見てたと言う","b":3,"then":[{"n":"rin","f":"flustered","l":"casual","t":"このフォームはひどいです…でも消しません"}]}]},{"n":"nar","t":"リンは黒い手帳に何か書きつけた。こっそり見えたのは行末の一語だけ。「楽しい」"}],"loy":[{"n":"nar","t":"ロイクラトンの夜。リンは混み合う船着き場には行かず、本を読みによく座っているお寺の裏の静かな池にあなたを連れていった"},{"n":"rin","f":"happy","l":"casual","t":"この池には流れがありません。クラトンはどこにも行かずに、近くに浮いていてくれます。私はそのほうが好きです"},{"n":"nar","t":"リンは小さなクラトンを水に浮かべた。中には小さく折りたたんだ紙が一枚入っている"},{"n":"rin","f":"sad","l":"casual","t":"毎年、あの日リングで倒れた十九歳の女の子のためにクラトンを流しているんです。もう大丈夫だよって伝えるために"},{"n":"rin","f":"flustered","l":"casual","t":"今年の紙には「本当にもう大丈夫」と書きました…隣に立ってくれる人がいるから"},{"choice":[{"t":"紙の最後に一行書き足させてほしいと頼む","b":3,"then":[{"n":"nar","t":"あなたは短く「ここにいるよ」と書き、紙を折ってクラトンに戻した"},{"n":"rin","f":"flustered","l":"casual","t":"…確認してくれる人がもう一人増えました。今は、信じられます"}]},{"t":"池の縁の水の中で、彼女の手を握る","b":2,"then":[{"n":"rin","f":"happy","l":"casual","t":"あなたの手は、水よりおよそ三度温かいです…離さないでくださいね"}]}]},{"n":"nar","t":"小さなクラトンは一晩じゅう池の真ん中を漂い、どこにも行かなかった。リンが言ったとおりに"}],"newyear":[{"n":"nar","t":"年越しの夜、郡じゅうで花火の音が響く。リンはジムの宴会を抜け出して、ブラックコーヒーの水筒を持ってあなたを裏山の丘へ誘った"},{"n":"rin","f":"happy","l":"casual","t":"ここから郡じゅうの花火が見えるんです。この場所を探して三晩歩きました"},{"n":"nar","t":"リンがタブレットを開いた。パステルカラーのスプレッドシートで、見出しには「私たちの一年」"},{"n":"rin","f":"flustered","l":"casual","t":"一マスが一週間です。ピンクは一緒に過ごせた週。今年は…ほとんど全部ピンクです"},{"n":"nar","t":"三つだけ灰色のマスがある。リンは一つずつ指さして、全部理由を説明できた"},{"choice":[{"t":"来年は灰色のマスを作らないと約束する","b":3,"then":[{"n":"rin","f":"flustered","l":"casual","t":"その約束を、来年のシートのセルA1に太字で記録しておきます"}]},{"t":"どのマスが一番好きか見せてもらう","b":2,"then":[{"n":"rin","f":"happy","l":"casual","t":"このマスです。第32週。特別なことは何もなくて、ただ一緒にごはんを食べただけ…自分でもなぜだかわかりません"}]}]},{"n":"nar","t":"その夜最後の花火がピンク色に弾けた。リンは小さく笑った。まるで自分の表にぴったりだとでもいうように"}],"songkran":[{"n":"nar","t":"ソンクラーン。郡じゅうが騒がしく水をかけ合う中、リンは朝早くあなたを静かなお寺へ連れていき、自分で正確な比率で調合した香水で仏像に水を注いだ"},{"n":"rin","f":"happy","l":"casual","t":"バンコクにいたころ、ソンクラーンは毎年部屋に閉じこもっていました。シーロム通りは、私が耐えられる以上に人が多すぎて"},{"n":"rin","f":"flustered","l":"casual","t":"でも今年は水かけをしてみたいんです。あなたとだけ。計画は立ててあります"},{"n":"nar","t":"ジムに戻り、あなたが体育館の扉を半歩くぐったちょうどその瞬間、冷たい水がバケツ一杯、真上からぴったり降ってきた"},{"n":"rin","f":"happy","l":"casual","t":"計画どおりです！角度45度、水量8リットル。サンドバッグで五回テストしました"},{"choice":[{"t":"ホースを丸ごと使って仕返しする","b":2,"then":[{"n":"rin","f":"surprised","l":"casual","t":"待ってください！これはモデルにありません！…不公平です！"},{"n":"nar","t":"十分後、リンはあなたより濡れていて、ジムに来てから一番大きな声で笑っていた"}]},{"t":"完璧な計画だったとほめる","b":3,"then":[{"n":"rin","f":"flustered","l":"casual","t":"…ありがとうございます。ほめられることは想定していなかったので、どんな顔をすればいいかわかりません"}]}]},{"n":"nar","t":"その夕方、リンは手帳に今年のソンクラーンを「人が多すぎ、一人」と書き、二重線を引いた"}]},"ploy":{"sports":[{"n":"nar","t":"運動会のあと、プロイはまだ帰らずにいた。空いたグラウンドで、トラックの白線を前よりまっすぐに石灰で引き直している"},{"n":"ploy","f":"happy","l":"casual","t":"父さんは体育の先生。運動会は父さんの日だった。私はこの石灰の線と一緒に育ったの"},{"n":"ploy","f":"happy","l":"casual","t":"おいで、正しいスタートの構えを教えてあげる。今朝のあなたのスタート、ひどかったよ"},{"n":"nar","t":"プロイはあなたのひざ、肩、指先を一つずつ直した。バンテージを縫うときと同じように、静かで辛抱強い"},{"n":"ploy","f":"flustered","l":"casual","t":"…子どものころ、父さんがこうやって私の構えを直してくれた。誰かにしてあげる日が来るなんて思わなかった"},{"choice":[{"t":"教わったとおりにスタートして全力で走る","b":2,"then":[{"n":"ploy","f":"happy","l":"casual","t":"三十パーセント良くなった…リンみたいな言い方しちゃった。まあいいや、本当に良くなったよ"}]},{"t":"もう一度構えを直してほしいと頼む","b":3,"then":[{"n":"ploy","f":"flustered","l":"casual","t":"構えはもう正しいよ、直さなくていい…いいよ、もう一回だけね"}]}]},{"n":"ploy","f":"happy","l":"casual","t":"明日、父さんに電話で話そう。絶対スタート何秒だったか聞かれる"},{"n":"nar","t":"プロイが引いた石灰の線はどれもまっすぐだった。あなたが立っている一本だけ、わざと少し曲げてあった"}],"loy":[{"n":"nar","t":"プロイは混み合う船着き場が好きではない。彼女は朝五時、まだ薄く霧のかかったお寺の船着き場で、一緒にクラトンを流そうと約束した"},{"n":"ploy","f":"happy","l":"casual","t":"時間どおり、いいね…クラトンは用意しといた。一つだけ。一緒に流そう"},{"n":"nar","t":"クラトンの中には、黄金虎の黒と金のキャプテンの腕章がたたんで置いてあった"},{"n":"ploy","f":"sad","l":"casual","t":"三年間これをつけてた。毎朝結ぶたびに、負けちゃだめだって自分に言い聞かせてた。後輩たちが見てるから"},{"n":"ploy","f":"flustered","l":"casual","t":"今は戦いたいから戦いたいの。負けちゃいけないからじゃなく…一緒に流してくれる？"},{"choice":[{"t":"彼女と一緒にクラトンを流す","b":3,"then":[{"n":"nar","t":"クラトンは霧の中へ消えていった。プロイは見えなくなるまで見送り、ずっとこわばっていた肩が少しずつ下がっていった"}]},{"t":"本当に手放していいのか聞く","b":2,"then":[{"n":"ploy","f":"happy","l":"casual","t":"いいの。迷ってたら朝四時になんて起きない"},{"n":"nar","t":"彼女は自分でクラトンを水に置き、代わりにあなたの手を握った"}]}]},{"n":"ploy","f":"happy","l":"casual","t":"軽い…この腕がこんなに軽くなるなんて思わなかった"},{"n":"nar","t":"帰り道、プロイは水筒の熱いお茶を一杯注いでくれた。今回は、淹れすぎたとは言わなかった"}],"newyear":[{"n":"nar","t":"一月一日。みんなのお正月で、プロイの誕生日。零時五分、あなたは熱いお茶を一杯持って彼女の部屋のドアをノックした"},{"n":"ploy","f":"surprised","l":"casual","t":"…どうして知ってるの。ジムの誰にも言ったことないのに"},{"n":"ploy","f":"sad","l":"casual","t":"私の誕生日は毎年お正月とかぶる。みんなお正月を祝って、誰も覚えてない。だから朝早く一人で練習に行くのに慣れちゃった"},{"n":"nar","t":"プロイは両手でお茶を受け取り、立ちのぼる湯気をいつもより長く見つめていた"},{"choice":[{"t":"今年は朝練に一緒に行くと言う","b":3,"then":[{"n":"ploy","f":"happy","l":"casual","t":"朝五時ちょうどだよ。一分遅れたら、一人で一周走っちゃうからね"},{"n":"nar","t":"朝五時ちょうど、あなたはもうジムの前で待っていた。プロイは足を止め、あなたが今まで見た中で一番大きな笑顔を見せた"}]},{"t":"誕生日のお願いを一つしてもらう","b":2,"then":[{"n":"ploy","f":"flustered","l":"casual","t":"目の前の人が毎年時間どおりに来てくれますように…それだけ。笑わないでよ"}]}]},{"n":"ploy","f":"happy","l":"casual","t":"あけましておめでとう…それと、私の誕生日を覚えててくれてありがとう"}],"songkran":[{"n":"nar","t":"ソンクラーン。プロイは水遊びに出ようとせず、ジムで静かにバンテージを縫っていた。そこへあなたが香水入りの水の鉢を持って入ってきた"},{"n":"ploy","f":"happy","l":"casual","t":"ちょうどいい。私のほうが年上なんだから、しきたりどおり、あなたが私に水をかけて祝福をもらわなきゃね"},{"n":"nar","t":"プロイは真剣に両手を差し出したが、口の端がぴくっと動いている"},{"choice":[{"t":"心をこめて彼女の手に水をかける","b":3,"then":[{"n":"ploy","f":"flustered","l":"casual","t":"…時間を守れますように。ケガしませんように。ずっとここにいられますように"},{"n":"ploy","f":"happy","l":"casual","t":"私の祝福はよく当たるんだよ。父さんが言ってた"}]},{"t":"いたずらで鉢の水を全部彼女の頭にかける","b":2,"then":[{"n":"nar","t":"ジムが二秒静まり返った"},{"n":"ploy","f":"sad","l":"casual","t":"…後悔するよ"},{"n":"nar","t":"プロイは少しも急がずに、リング洗い用のホースのほうへ歩いていった"}]}]},{"n":"nar","t":"その夕方、プロイが縫いかけていたバンテージには、紫の糸であなたの名前を刺繍したものがもう一組増えていた"}]},"fah":{"sports":[{"n":"nar","t":"ファーは100メートル走で黄金虎に半歩差で負けた。観客席でひざを抱え、もう三十分も誰とも話していない"},{"n":"fah","f":"angry","l":"casual","t":"慰めに来なくていい！ファー悔しくなんかない！ただ…ちょっと怒ってるだけ！"},{"n":"fah","f":"happy","l":"casual","t":"あんた、ファーと競走して。ここから路地の入口のセブンまで、負けたほうがソーセージおごり"},{"n":"nar","t":"ファーはカウントが終わる前に飛び出したが、店の前近くまで来ると、目に見えてスピードを落とした"},{"choice":[{"t":"彼女が空けてくれた道でゴールに飛びこむ","b":2,"then":[{"n":"fah","f":"pout","l":"casual","t":"ほら！あんたの勝ち！手加減したんじゃないから！脚がつっただけ！"},{"n":"nar","t":"ファーはあなたにおごってもらったソーセージを三本食べ、一本ごとに機嫌がよくなった"}]},{"t":"ペースを落として一緒に店に入る","b":3,"then":[{"n":"fah","f":"flustered","l":"casual","t":"…なんで抜かないの！これじゃどっちがおごるのよ！"},{"n":"fah","f":"happy","l":"casual","t":"いいよ、ファーがおごる。半分ずつね、優しいからじゃないよ！"}]}]},{"n":"fah","f":"happy","l":"casual","t":"来年は黄金虎に負けないから！…見に来てよね。来なくても別にいいけど！でも来てよ！"}],"loy":[{"n":"nar","t":"ロイクラトンの夜、ファーはおばあちゃんの古いバイクを押してジムの前に止め、ヘルメットを一つあなたに放った"},{"n":"fah","f":"happy","l":"casual","t":"乗って！町なかの船着き場は混んでる。ファーがもっといい場所知ってる"},{"n":"nar","t":"ファーはピン川沿いにあなたを乗せて走り、自分の最初の家からほど遠くない古い木の船着き場に着いた。手にはクラトンが二つ"},{"n":"fah","f":"sad","l":"casual","t":"これはおばあちゃんの分。おばあちゃんが元気でいられますように。こっちは…誰のためでもない。まだ誰かを待ってる人のために流すの"},{"n":"fah","f":"flustered","l":"casual","t":"…ファーはもう待ってないよ！念のため流すだけ！"},{"choice":[{"t":"これからはいつも、ファーを待ってる人がいると言う","b":3,"then":[{"n":"fah","f":"sad","l":"casual","t":"…そういうこと言わないでよ。心の準備できてないのに"},{"n":"nar","t":"ファーは川のほうに顔を向けたが、帰り道ずっと手を引っこめなかった"}]},{"t":"おばあちゃんのクラトンのろうそくに火をつけるのを手伝う","b":2,"then":[{"n":"fah","f":"happy","l":"casual","t":"おばあちゃん絶対喜ぶよ。ずっとあんたに会いたがってたんだから！…おばあちゃんが言ってたの、ファーじゃないよ！"}]}]},{"n":"nar","t":"二つのクラトンはピン川の真ん中へ流れていった。ろうそくの火は揺れたが、消えなかった"}],"newyear":[{"n":"nar","t":"年越しの夜。みんな屋上に上がって花火を見ている。ファーは眠いから先に寝ると言ったが、あなたは屋上の水タンクの陰で耳をふさいでいる彼女を見つけた"},{"n":"fah","f":"angry","l":"casual","t":"そんな目で見ないで！花火が怖いわけじゃない！音が雷に似てるだけ！"},{"n":"fah","f":"sad","l":"casual","t":"自分でつける爆竹は平気。いつ鳴るかわかってるから…でも町じゅうの花火が一斉に鳴ると、どれが来るかわからないの"},{"n":"nar","t":"大きな花火が轟音を立てて弾け、ファーはびくっとしてあなたに肩をぶつけた"},{"choice":[{"t":"彼女の耳を手でふさいであげる","b":3,"then":[{"n":"nar","t":"花火の音が小さくなった。ファーは長いことじっとしていて、それからあなたの腕に顔をうずめた"},{"n":"fah","f":"flustered","l":"casual","t":"…誰にも言わないで。言ったら蹴るから"}]},{"t":"花火の数を競争しようと誘って、音を忘れさせる","b":2,"then":[{"n":"fah","f":"happy","l":"casual","t":"十七！十八！…ファーのほうが多く数えた！ファーの勝ち！"},{"n":"nar","t":"ファーはいつの間にか耳をふさぐのを忘れていた"}]}]},{"n":"fah","f":"flustered","l":"casual","t":"あけましておめでとう！…今年はファー、一人で隠れてなかったよ。喜んでもいいよ、許可する"},{"n":"nar","t":"最後の花火が消えてずいぶんたっても、ファーはあなたの袖を離さなかった"}],"songkran":[{"n":"nar","t":"ソンクラーン。ファーは水鉄砲二丁と氷のバケツ一つ、それに一週間作戦を練ってきた人の目つきで、ジムの前で待ち構えていた"},{"n":"fah","f":"happy","l":"casual","t":"一対一！先に濡れたほうの負け！負けた人はファーとおばあちゃんちに行くこと！"},{"n":"nar","t":"十分後、二人は同時にびしょ濡れになり、勝負はつかなかった"},{"n":"fah","f":"happy","l":"casual","t":"引き分け、じゃあ二人ともおばあちゃんち！ファーのルール！"},{"n":"nar","t":"川沿いの木造の家。おばあちゃんが縁台で待っていた。ファーはおばあちゃんの手に水をかけた。あなたが今まで見た彼女のどんな仕草よりも優しく"},{"n":"npc","who":"ファーのおばあちゃん","t":"ファーは口は悪いけど、誰より心が柔らかいの…この子をよろしく頼むよ"},{"choice":[{"t":"自分の口からおばあちゃんに約束する","b":3,"then":[{"n":"fah","f":"flustered","l":"casual","t":"おばあちゃん！頼まなくていいって！ファーは自分で自分の面倒見れるもん！…でも頼んじゃったんだから、取り消し禁止だよ！"}]},{"t":"自分もおばあちゃんに水をかけて祝福をもらう","b":2,"then":[{"n":"npc","who":"ファーのおばあちゃん","t":"二人が、おばあちゃんみたいに白髪になるまで一緒にいられますように"},{"n":"fah","f":"flustered","l":"casual","t":"…ファーの髪はもう銀色だよ、おばあちゃん！ノーカン！"}]}]},{"n":"nar","t":"帰り道、ファーは来たときの半分の速さでバイクを走らせた"}]}};
const MONO_AGAIN={"kati":{"sports":"今年は去年みたいに簡単に勝たせてあげませんからね！","loy":"今年の天灯には、わたしたち二人の名前を書きました。おじいちゃんが同じ人だってわかるように","newyear":"デーンおばさん、もう覚えてくれてます。今年は昨日の夜から大きい鶏肉を二つ用意してくれてました","songkran":"今年はもう何をすればいいかわかってますよね…わたし、一年待ってたんです"},"mali":{"sports":"去年は二回転んだから、今年はマリが特訓しました。転ぶのは一回までですよ～","loy":"今年はお父さんにもっと長く話せます。わたしたちの話が一年分増えたから～","newyear":"今年は弟たちが、カメラの前にあなたの歓迎ボードを作ったんですよ。覚悟しててくださいね～","songkran":"今年は三重に編みました。来年は四重、手が動かなくなるまで続けます～"},"rin":{"sports":"今年はスタートを練習してきました。0.4秒速くなる見込みです…それとも、また時計を見ないでいてくれてもいいです","loy":"今年の紙は短く書きました。もう自分に謝ることがないので","newyear":"今年の表は去年よりピンクが6.3%多いです。三回確認しました","songkran":"今年は作戦を変えました。水がどこから来るか、あなたには絶対わかりません"},"ploy":{"sports":"今年は線を二本多めに引いておいた。私の線と、あなたの線","loy":"今年はもう手放すものはない。ただ朝、あなたとクラトンを流したいだけ","newyear":"朝五時ちょうど、いつもどおりね…今年はもう、一人で走るのを心配しなくていい","songkran":"今年はもう手を出して待ってるよ。ちゃんと水をかけるか、またホースを浴びるか、選んで"},"fah":{"sports":"今年はファー、黄金虎に負けなかった！…でもあんたとの競走は続けるよ、伝統だからね！","loy":"おばあちゃんがよろしくって。今年はもっと大きなクラトンがいいってさ","newyear":"…今年は隠れてないよ。ここであんたを待ってたの。全然違うでしょ！","songkran":"去年は引き分け、今年は決着つける！どっちが勝っても、おばあちゃんちには行くけどね！"}};
const MONO_VAL={"kati":[{"n":"kati","f":"flustered","l":"casual","t":"今年のチョコはわたしの手作りです。見た目はきれいじゃないけど…ジムでもらえるのは、あなた一人だけです"},{"n":"kati","f":"happy","l":"casual","t":"じいちゃんは、バレンタインは選手の日じゃないって言ってました。…でもばあちゃんがこっそり教えてくれたんです。じいちゃん、毎年バラを買って帰ってきてたって"}],"mali":[{"n":"mali","f":"happy","l":"casual","t":"ハートのカノムクロック、一皿まるごとですよ～。誰にも分けてません、全部あなた一人の分です"},{"n":"mali","f":"flustered","l":"casual","t":"…本当は味見で二個食べちゃいました。でも手間賃ってことで～"}],"rin":[{"n":"rin","f":"flustered","l":"casual","t":"ダークチョコ72%です。十二のブランドを試食しました。このブランドが、あなたにちょうどいい苦さです"},{"n":"rin","f":"happy","l":"casual","t":"これまでのバレンタインの夜は、一人で試合を分析していました。今年は一晩お休みをもらいます"}],"ploy":[{"n":"ploy","f":"flustered","l":"casual","t":"私は誰にもチョコをあげたことがない…だから代わりに新しいバンテージを縫った。内側に二人の名前を刺繍してある"},{"n":"ploy","f":"happy","l":"casual","t":"毎日の練習で使えるよ。バンテージを巻くたびに、私のこと思い出すように…そのつもりで縫ったの"}],"fah":[{"n":"fah","f":"pout","l":"casual","t":"ほら！チョコ！一箱多く買っちゃっただけ。あんたのためにわざわざ買ったんじゃないから！"},{"n":"fah","f":"flustered","l":"casual","t":"…箱にあんたの名前が書いてあるのは、ほかの人に取られないようにしただけ。わかった！"}]};
Object.assign(LOVER_DATES,{"ploy":[[{"n":"nar","t":"日曜の朝六時ちょうど、プロイがお茶の水筒を二つ持ってジムの前で待っていた","bg":"camp"},{"n":"ploy","f":"flustered","l":"casual","t":"初デート…みんなが何をするのかわからなかったから、私の好きなようにプランを立てた。お寺まで駆け上がって、おかゆを食べて、帰る"},{"choice":[{"t":"最高のデートだと思うよ","sc":3,"then":[{"n":"ploy","f":"happy","l":"casual","t":"…本当？じゃあプランを変えなくていいね。一晩じゅう心配してたんだ"}]},{"t":"カフェにも寄っていいか聞く","sc":2,"then":[{"n":"ploy","f":"flustered","l":"casual","t":"プランにはない…でもいいよ。メモしておく。次のデートにはカフェを入れる"}]}]}],[{"n":"nar","t":"夜十時、プロイの部屋の明かりがまだついている。床に座って新しいバンテージを縫っていた","bg":"night"},{"n":"ploy","f":"happy","l":"casual","t":"入りなよ。今あなたのを縫ってるところ。あなたの手は私より指の関節一つ半くらい長い。昨日手をつないだときに測った"},{"n":"ploy","f":"flustered","l":"casual","t":"…愛情をどう表したらいいかわからない。大事な人のためにバンテージを縫う方法しか知らないの"},{"choice":[{"t":"隣に座り、縫い方を教えてほしいと頼む","sc":3,"then":[{"n":"ploy","f":"happy","l":"casual","t":"ゆっくり針を刺して…急がなくていい。一晩じゅう時間はあるから"}]},{"t":"これだってちゃんと愛情表現だよと言う","sc":2,"then":[{"n":"ploy","f":"flustered","l":"casual","t":"…じゃあ私、付き合う前からずっと表してたんだ。まいったな、とっくにバレてたんだね"}]}]}],[{"n":"nar","t":"プロイがスマホを差し出した。コラートからのビデオ通話で、体育ジャージ姿の男性が背筋をぴんと伸ばして座っている","bg":"camp"},{"n":"npc","who":"プロイの父","t":"こんにちは、プロイの父です。娘から恋人ができたと聞きました。一つだけ聞かせてください。あなたは時間を守りますか"},{"choice":[{"t":"はい、プロイとの約束に遅れたことは一度もありません","sc":3,"then":[{"n":"npc","who":"プロイの父","t":"よろしい。ではほかに質問はありません"},{"n":"ploy","f":"happy","l":"casual","t":"…それ、父さんがあなたを気に入ったってこと。父さんは気に入った人にしかそれしか言わないの"}]},{"t":"正直に、二分遅れたことがあると答える","sc":2,"then":[{"n":"npc","who":"プロイの父","t":"正直だ、よろしい。二分なら許そう。三分ならコラートのグラウンドを走りに来なさい"},{"n":"ploy","f":"flustered","l":"casual","t":"父さん！"}]}]}]],"fah":[[{"n":"nar","t":"ファーがおばあちゃんの古いバイクをジムの前に止め、クラクションを三回続けて鳴らした","bg":"camp"},{"n":"fah","f":"happy","l":"casual","t":"初デート！場所はファーが選んだ！文句禁止！県で一番おいしいソーセージ屋に行くよ！"},{"n":"fah","f":"flustered","l":"casual","t":"…この店に誰かを連れてきたことないの。ファーとおばあちゃんの店。あんたが最初、喜びなさいよ"},{"choice":[{"t":"すごくうれしい","sc":3,"then":[{"n":"fah","f":"happy","l":"casual","t":"じゃあファーのおごり！今日だけね！慣れないでよ！"}]},{"t":"初デートがソーセージ屋なのかとからかう","sc":1,"then":[{"n":"fah","f":"angry","l":"casual","t":"この店のソーセージは、県じゅうの高級レストランよりおいしいの！…食べてから言いなさいよ！"}]}]}],[{"n":"nar","t":"夜八時、ファーは選手控室でスケッチブックに虎の絵を描いていた。あなたが入ってくると、慌ててスケッチブックを閉じた","bg":"night"},{"n":"fah","f":"angry","l":"casual","t":"見るの禁止！…いいよ、一ページだけね！"},{"n":"nar","t":"そのページには虎が二匹並んで座り、一匹がもう一匹のほうを振り向いている"},{"n":"fah","f":"flustered","l":"casual","t":"おばあちゃんが言ってた。虎は守るって意味なんだって…これがファーで、これがあんた。どっちがどっちを守るかはまだわかんない！"},{"choice":[{"t":"一枚描いて取っておかせてほしいと頼む","sc":3,"then":[{"n":"fah","f":"happy","l":"casual","t":"いいよ！でも誰にも見せちゃだめ！財布の中にしまっておくこと！"}]},{"t":"この二匹はお互いを守ってるんだと言う","sc":2,"then":[{"n":"fah","f":"flustered","l":"casual","t":"…そう答えられたら、ファー何も言い返せないじゃん。ずるい"}]}]}],[{"n":"nar","t":"その夜、嵐が来た。ジムじゅう停電し、あなたの部屋のドアを小さく三回ノックする音がした","bg":"night"},{"n":"fah","f":"pout","l":"casual","t":"…怖くない！ファーの部屋の屋根が雨漏りしてるだけ！…ちょっとだけ"},{"n":"nar","t":"雷が轟き、ファーは飛びこんできてあなたのベッドの横でひざを抱え、毛布を頭からかぶった"},{"choice":[{"t":"嵐が過ぎるまで隣に座っている","sc":3,"then":[{"n":"fah","f":"flustered","l":"casual","t":"…子どものころ、おばあちゃんもこうやって座っててくれた。何も言わずに、ただ座ってるだけ…ありがと"}]},{"t":"雷の音をかき消すように、おもしろい話をする","sc":2,"then":[{"n":"fah","f":"happy","l":"casual","t":"全然おもしろくない！…もう一回！もう一個話して！"}]}]}]]});
Object.assign(LOVER_FINAL,{"ploy":[{"n":"nar","t":"決勝前の控室。プロイはいつも誰より先にバンテージを巻き終えるのに、今日は座って待っていた。右手のバンテージは巻かれたまま膝の上にある"},{"n":"ploy","f":"flustered","l":"casual","t":"巻いてくれる？このバンテージは私が縫ったの。内側にあなたの名前を刺繍してある…あなたの手で巻いてほしい"},{"n":"nar","t":"あなたが一周ずつ巻いていく。プロイはじっと座り、お寺の朝のように深くゆっくり息をしていた"},{"n":"ploy","f":"happy","l":"casual","t":"勝っても負けても、今夜あなたのところに帰ってくる…負けちゃいけないからじゃなく、帰りたいから"}],"fah":[{"n":"nar","t":"決勝前の控室。ファーは行ったり来たりを繰り返し、もう三回もロッカーの扉を軽く蹴っていた"},{"n":"fah","f":"angry","l":"casual","t":"緊張してない！…いいよ、ちょっとだけ緊張してる！"},{"n":"fah","f":"flustered","l":"casual","t":"あんた、ここに座って。ちょっとだけファーの手を握ってて。しゃべるの禁止、見るのも禁止、握ってるだけ"},{"n":"nar","t":"ファーの手は氷のように冷たく、少し震えていたが、やがてゆっくり温まって落ち着いた"},{"n":"fah","f":"happy","l":"casual","t":"オッケー！準備できた！リングのコーナーからファーのことちゃんと見ててよ。今日はあんた一人のために殴るんだから！"}]});
Object.assign(LOVER_END,{"ploy":[{"n":"ploy","f":"flustered","l":"casual","t":"お茶の水筒のロック番号を、付き合い始めた日にしたの…誰にも当てられないよ"}],"fah":[{"n":"fah","f":"flustered","l":"casual","t":"来年もファーのバイクの後ろに乗ってよね！おばあちゃんのバイクの後ろの席はもうあんたのだから！予約済み！"}]});
const MONO_ANNIV={"kati":{"13":[{"n":"nar","t":"月曜の朝、あなたの練習メニューのクリップボードの右隅に、小さなハートのシールが貼ってあった","bg":"camp"},{"n":"kati","f":"flustered","l":"casual","t":"そのシール、わたしが貼ったんです…付き合って三か月になりました"},{"n":"kati","f":"happy","l":"casual","t":"戦いに行ったリングのシールは全部グローブの箱に貼ってるんです。でもこれはどこのリングのでもなくて、今日のためだけに買いました"},{"n":"nar","t":"カティがグローブの箱を開けて見せた。ふたにはシールがぎっしりで、真ん中に一つ分だけ空いている"},{"n":"kati","f":"flustered","l":"casual","t":"この場所は、わたしたちのシールのために空けておいたんです。あなたが貼ってくれますか"},{"choice":[{"t":"ちょうど真ん中に貼る","b":3,"then":[{"n":"kati","f":"happy","l":"casual","t":"ど真ん中…これでわたしのグローブの箱、完成しました"}]},{"t":"わざと少し曲げて貼って、彼女を笑わせる","b":2,"then":[{"n":"kati","f":"flustered","l":"casual","t":"曲がってる！…いいんです。箱を開けるたびに、誰が貼ったか思い出せますから"}]}]},{"n":"nar","t":"その日から、カティは試合前にグローブの箱を開けるたび、あのシールに一度触れるようになった"}],"26":[{"n":"nar","t":"六か月記念。カティは一日休みをもらい、あなたを電車でウッタラディットへ連れていった。古いお寺の境内に、朽ちかけた木のリングが建っている","bg":"temple"},{"n":"kati","f":"happy","l":"casual","t":"このリングです。おじいちゃんが最後に戦ったリング。おじいちゃんが毎晩話してくれたから、全部のラウンドを覚えてるんです"},{"n":"nar","t":"老人が一人、東屋から出てきて、カティを長いこと見つめてから微笑んだ"},{"n":"npc","who":"お寺の番人のおじいさん","t":"チャイの孫だろう。立ち方がそっくりだ…あいつ、ここに来るたびにこの孫娘の話ばかりしていたよ"},{"n":"kati","f":"sad","l":"casual","t":"…おじいちゃん、ここに来てたんですか。全然知りませんでした"},{"n":"npc","who":"お寺の番人のおじいさん","t":"最後の年はよく来ていた。孫娘が一人になってしまうのが心配だと言ってな…今日で、あいつも安心しただろう"},{"choice":[{"t":"おじいさんに手を合わせ、話してくれたお礼を言う","b":2,"then":[{"n":"npc","who":"お寺の番人のおじいさん","t":"わしに礼はいらん。チャイに言ってやれ。あいつは孫をいい人の手に送り届けたんだ"}]},{"t":"カティを誘って、一緒におじいさんのリングに上がる","b":3,"then":[{"n":"nar","t":"カティは一歩ごとにきしむ木のリングの真ん中に立ち、おじいさんに教わったとおり四方に手を合わせた"},{"n":"kati","f":"happy","l":"casual","t":"おじいちゃん、この人を連れてきましたよ…もうわたしのこと、心配しなくていいからね"}]}]},{"n":"nar","t":"帰り道、カティは最初の駅からあなたの肩で眠ってしまった。手にはまだ電車の切符を固く握っていた"}],"52":[{"n":"nar","t":"記念日の夜、カティが古い布包みを両手で抱えてあなたの部屋のドアをノックした","bg":"night"},{"n":"kati","f":"flustered","l":"casual","t":"この中には、誰にも言ったことのない秘密が入ってるんです"},{"n":"nar","t":"布包みの中には、色あせた赤い小さなグローブが一組。革はところどころはがれている"},{"n":"kati","f":"sad","l":"casual","t":"十二歳のとき、おじいちゃんが最初に買ってくれたグローブです。枕の下にしまって、おじいちゃんがいなくなってから毎晩話しかけてたんです"},{"n":"kati","f":"flustered","l":"casual","t":"片方をあなたに持っていてほしいんです。わたしがもう片方を…一緒にいられない夜も、もう半分がそばにあるように"},{"n":"kati","f":"happy","l":"casual","t":"約束します。このグローブが破れるまで、あなたのそばにいます…おじいちゃんがいい革を選んだから、簡単には破れませんよ"},{"choice":[{"t":"左手のグローブを受け取り、約束を返す","b":3,"then":[{"n":"kati","f":"flustered","l":"casual","t":"左手、心臓の側…ちゃんと正しいほうを選びましたね"}]},{"t":"布包みごと彼女を抱きしめる","b":3,"then":[{"n":"nar","t":"カティはあなたの肩に顔をうずめた。小さなグローブが二人のあいだで抱きしめられている"},{"n":"kati","f":"flustered","l":"casual","t":"…今年は、一人でグローブと話さなくていい最初の夜です"}]}]}],"104":[{"n":"nar","t":"今年の記念日、カティはおじいさんの祭壇の前で小さなワイクルーを催し、チャイじいさんがかつて彼女の入門式で座っていたのと同じ場所にあなたを座らせた","bg":"temple"},{"n":"kati","f":"flustered","l":"casual","t":"しきたりでは、ここに座るのは家族でなきゃいけないんです。おじいちゃんはわたしの唯一の家族でした…今は、あなたがいます"},{"n":"nar","t":"ピーチャワーの音が響き、カティはおじいさんに教わったとおりの所作でゆっくりワイクルーを舞い、あなたの前にひざまずいて拝んだ"},{"n":"coach","t":"…チャイ、見ろよ、お前の孫を"},{"n":"kati","f":"happy","l":"casual","t":"このジムを、あなたと一緒に築いていきたいんです。わたしが戦えなくなる日まで。それから子どもたちを教えて、教えられなくなる日まで"},{"n":"kati","f":"flustered","l":"casual","t":"そのときは…ここで一緒に、子どもたちのワイクルーを見ましょうね。二人で"},{"choice":[{"t":"おじいさんの代わりに、彼女の手首に聖なる糸を結ぶ","b":3,"then":[{"n":"kati","f":"flustered","l":"casual","t":"…入門式の日、おじいちゃんが結んでくれたんです。おじいちゃんの手の重さ、今でも覚えてます。あなたの手も同じ重さです"}]},{"t":"毎年ここに座ると約束する","b":3,"then":[{"n":"kati","f":"happy","l":"casual","t":"毎年ですよ…来ない年があったら、わたしワイクルーできませんから"}]}]},{"n":"nar","t":"その年、ジムの壁に飾られたワイクルーの写真には、何年ぶりかで、おじいさんの場所に座る人の姿があった"}]},"mali":{"13":[{"n":"nar","t":"土曜の夜、ジムの前に小さな折りたたみテーブルが置かれた。紙の看板にはマジックで「チャンピオンのカノムクロック・一夜限り」","bg":"camp"},{"n":"mali","f":"happy","l":"casual","t":"マリの夢のお店ですよ～。今日はわたしたちの三か月記念。だからあなたを最初のお客さんにして、お店を開いたんです"},{"n":"nar","t":"メニューにはカノムクロックが五種類。最後の一つには、あなたの名前がついている"},{"n":"mali","f":"flustered","l":"casual","t":"これはコーンとタロイモ入り。あなたがこの二つが好きだから…初デートのときからメモしてたんですよ"},{"choice":[{"t":"全種類を一皿ずつ注文する","b":2,"then":[{"n":"mali","f":"happy","l":"casual","t":"大口のお客さん！マリお金持ちになっちゃう…お代はいりません。ハグで払ってください"}]},{"t":"お店の最初の従業員にしてほしいと頼む","b":3,"then":[{"n":"mali","f":"flustered","l":"casual","t":"…採用です！役職はカノムクロックひっくり返し係、お給料は毎日カノムクロックです～"}]}]},{"n":"nar","t":"お店は夜十時に閉まり、カノムクロックは完売した。クルー・デーンは二皿買っていき、別に好きじゃないと言った"}],"26":[{"n":"nar","t":"六か月記念。マリは夜行バスであなたをチャイヤーへ連れていった。海辺の二階建ての木造の家から、子ども三人が路地の入口まで駆け出してきた","bg":"sea"},{"n":"npc","who":"マリの弟妹たち","t":"マリ姉ちゃんが帰ってきた！本当に彼氏連れてきた！"},{"n":"nar","t":"マリのお母さんはエプロンも外さないまま家の前で待っていた。後ろの壁には、お寺の祭りのムエタイの衣装を着た男性の写真が額に入れて飾ってある"},{"n":"npc","who":"マリのお母さん","t":"着いたらまずごはん。この家じゃ、遠くから来た人は話す前に食べるのよ"},{"n":"mali","f":"flustered","l":"casual","t":"お母さん、ゲーンタイプラーを一番大きな鍋で作ってます…まだ顔も見てないうちから、あなたのこと気に入ってるってことです"},{"n":"nar","t":"夜更け。みんな眠ってしまい、マリはあなたをお父さんの写真の前に連れていき、線香を一本立てた"},{"n":"mali","f":"sad","l":"casual","t":"お父さん、毎年ロイクラトンのときに話してた人だよ…家まで来てくれたんだよ"},{"choice":[{"t":"お父さんに手を合わせて自己紹介する","b":3,"then":[{"n":"mali","f":"flustered","l":"casual","t":"…お父さん、絶対あなたのこと気に入ります。お父さんは、ボクサーみたいにきれいに手を合わせる人が好きなんです"}]},{"t":"黙って彼女の手を握る","b":2,"then":[{"n":"mali","f":"happy","l":"casual","t":"この家は夜は静かなんです…でも今夜は、マリ全然静けさが怖くありません"}]}]},{"n":"nar","t":"帰る日の朝、マリのお母さんはカピと干し魚の包みをあなたのかばんに、閉まらなくなるまで詰めこんだ"}],"52":[{"n":"nar","t":"記念日、マリは夜明けの浜辺にあなたを誘った。手には古い赤い布のプラチアット（腕守り）を握りしめている","bg":"sea"},{"n":"mali","f":"sad","l":"casual","t":"お父さんのプラチアットです。わたしが初めてリングに上がった日に結んでくれました。結ぶ人は、いつもリングの脇にいる人じゃなきゃいけないって"},{"n":"mali","f":"sad","l":"casual","t":"お父さんがいなくなってから、マリは勝つたびにトイレの裏でこっそり泣いてたんです。お父さんに見てほしかったから…誰にも言ったことありません"},{"n":"mali","f":"flustered","l":"casual","t":"これからは、あなたにプラチアットを結んでほしいんです。そしてマリが勝ったら、あなたの前で泣きます。もう隠れなくていいように"},{"choice":[{"t":"彼女の腕にプラチアットを結び、いつもリングの脇にいると約束する","b":3,"then":[{"n":"mali","f":"sad","l":"casual","t":"…お父さんみたいにきつく結んでくれました…ほら、マリ泣いちゃった。まだ勝ってもいないのに"}]},{"t":"勝つまで待たなくていい、いつ泣いてもいいと言う","b":3,"then":[{"n":"mali","f":"happy","l":"casual","t":"じゃあマリ、今泣きますね。うれしくて泣くんです"}]}]},{"n":"nar","t":"海から日が昇る。マリはあなたの肩にもたれ、浜辺いっぱいに光が差すまで、泣きながら笑っていた"}],"104":[{"n":"nar","t":"今年の記念日、マリはあなたを郡の市場に連れていき、空いている長屋の一室の前で立ち止まった。鉄のシャッターはまだ錆びている","bg":"market"},{"n":"mali","f":"happy","l":"casual","t":"付き合い始めてから、ファイトマネーの一部をこっそり貯めてたんです。今日、手付金を払いました～。本物のチャンピオンのカノムクロック屋さんです！"},{"n":"mali","f":"flustered","l":"casual","t":"まだ開きませんよ。マリが引退したら開くんです…でも看板はもう注文しました"},{"n":"nar","t":"マリが木の看板の包み紙をはがした。店名の下にオーナーの名前が二つ。一つはあなたの名前だ"},{"n":"mali","f":"flustered","l":"casual","t":"…共同経営者、五十対五十です。出資はいりません。カノムクロックの鉄板洗いで働いてくれればいいです"},{"choice":[{"t":"すぐに共同経営者を引き受ける","b":3,"then":[{"n":"mali","f":"happy","l":"casual","t":"契約はハグでサインしてくださいね～。契約書はマリが自分で書きました。条項は一つだけ。「お互いを見捨てないこと」"}]},{"t":"お母さんはもう知ってるのか聞く","b":2,"then":[{"n":"mali","f":"flustered","l":"casual","t":"お母さんはあなたより先に知ってましたよ！あなたが引き受けなかったら、自分でバスに乗って来るって言ってました"}]}]},{"n":"nar","t":"その木の看板はマリの部屋にかけられ、市場の長屋に明かりがともる日を待っている"}]},"rin":{"13":[{"n":"nar","t":"リンが分析室にあなたを呼び、明かりを消してプロジェクターをつけた。最初のスライドには「第1四半期報告・私たちの関係」","bg":"night"},{"n":"rin","f":"happy","l":"casual","t":"三か月記念です。報告書を十七枚用意しました。十五分以内に終わります"},{"n":"nar","t":"どのスライドのグラフも右肩上がり。項目は「理由なく笑った回数」「恋しくて失った睡眠時間」「手をつないだときの心拍数」"},{"n":"rin","f":"flustered","l":"casual","t":"最後のスライドです。提言…第2四半期の契約更新"},{"choice":[{"t":"契約更新を承認する。期限なしで","b":3,"then":[{"n":"rin","f":"flustered","l":"casual","t":"期限なし…横軸を全部作り直さないといけません。長さが足りません"}]},{"t":"心拍数のスライドをもう一度見せてほしいと頼む","b":2,"then":[{"n":"rin","f":"flustered","l":"casual","t":"…だめです。あのスライドは最高機密です。うっかり入れてしまいました"}]}]},{"n":"nar","t":"報告書のファイルは新しいフォルダに保存された。フォルダ名は「次の四半期もずっと」"}],"26":[{"n":"nar","t":"六か月記念。リンはあなたを電車でバンコクへ連れていき、ネオンが点滅する狭い路地の小さなリングに着いた","bg":"local"},{"n":"rin","f":"sad","l":"casual","t":"このリングです。私の初試合。十九歳。両親が最前列にいて、私は2ラウンド目の2分にKOされました"},{"n":"rin","f":"sad","l":"casual","t":"それ以来、このリングを見ることができませんでした。バンコクに帰るたび、タクシーでこの路地を遠回りしていたんです"},{"n":"npc","who":"リンの昔のムエタイの先生","t":"…リンかい。ずいぶん大きくなったね。先生はスマホであんたの試合を全部見てたんだよ"},{"n":"rin","f":"surprised","l":"casual","t":"先生…見てくれてたんですか"},{"n":"npc","who":"リンの昔のムエタイの先生","t":"あの日、早く上げすぎたって、先生はずっと自分を責めてた…リングに上がってみてくれないか。もう一度ここに立つあんたを見せておくれ"},{"choice":[{"t":"リングに上がって彼女の隣に立つ","b":3,"then":[{"n":"nar","t":"リンはかつて倒れたリングの真ん中に立った。脚が少し震え、それから止まった"},{"n":"rin","f":"happy","l":"casual","t":"…ここ、覚えていたよりずっと小さいです"}]},{"t":"下で待ち、彼女一人で上がらせる","b":2,"then":[{"n":"rin","f":"flustered","l":"casual","t":"上がれたのは、あなたがそこに立っているとわかっていたからです…どこにも動かないでくださいね"}]}]},{"n":"nar","t":"その夜、リンは初めて、あの路地をまっすぐタクシーで通り抜けた"}],"52":[{"n":"nar","t":"記念日、リンは分厚い黒い手帳をあなたの前に置いた。ジムに来た初日からずっと持ち歩いていたあの手帳だ","bg":"cafe"},{"n":"rin","f":"flustered","l":"casual","t":"この中には私が計算したすべてが入っています。全試合、全リスク、もう二度と倒れずに済むためのあらゆる道"},{"n":"rin","f":"happy","l":"casual","t":"あなたに持っていてほしいんです。あなたがいてくれるようになってから、私はもう全部を一人で計算しなくてよくなったから"},{"n":"nar","t":"手帳の最後のページ。元の見出し「シリチャイジム三か年計画」には線が引かれ、「一生の計画」と書き直されている。その下は空白だ"},{"n":"rin","f":"flustered","l":"casual","t":"このページにはまだ数字がありません…あなたと一緒に、一行ずつ書いていきたいんです。結果を先に知らなくていい"},{"choice":[{"t":"一緒に最初の一行を書く","b":3,"then":[{"n":"nar","t":"最初の一行には「計算しなきゃいけないことは何もない」と、二人の筆跡が混ざって書かれた"},{"n":"rin","f":"happy","l":"casual","t":"…何の根拠もない一行です。でも、私が一番信じている一行です"}]},{"t":"手帳を彼女に返し、一緒に持っていようと言う","b":3,"then":[{"n":"rin","f":"flustered","l":"casual","t":"…その選択肢は、私が作ったモデルにまったくありませんでした。なぜ私が考えたどれよりもいいんでしょう"}]}]}],"104":[{"n":"nar","t":"今年の記念日、リンは日曜の夜にあなたをバンコクへ連れていった。小さなタウンハウスのダイニングテーブルに、お皿が四枚並んでいる","bg":"night"},{"n":"rin","f":"flustered","l":"casual","t":"父と母があなたに会いたがっているんです…あの試合以来、誰かを家に連れて帰るのは初めてです"},{"n":"npc","who":"リンの父","t":"リンがリングで倒れた日、私は最前列に座っていました。何もしてやれず、ただ見ているだけでした"},{"n":"npc","who":"リンの父","t":"それから娘は、誰にも助けさせようとしなくなった…あなたに会うまでは"},{"n":"rin","f":"sad","l":"casual","t":"お父さん…"},{"n":"npc","who":"リンの母","t":"リンは毎週電話してあなたの話をするの。ムエタイの話より長いのよ。お母さん全部メモしてあるの、この子と同じで"},{"choice":[{"t":"リンの試合には全部そばにいるとご両親に伝える","b":3,"then":[{"n":"npc","who":"リンの父","t":"…ありがとう。その言葉を、五年待っていました"},{"n":"rin","f":"sad","l":"casual","t":"…今夜泣くなんて、まったく計算していませんでした"}]},{"t":"お母さんの料理を一皿残らずほめて平らげる","b":2,"then":[{"n":"npc","who":"リンの母","t":"こんなによく食べてくれるなんて、お母さんうれしいわ。またちょくちょく帰ってらっしゃいね"},{"n":"rin","f":"happy","l":"casual","t":"母があなたを「うちの子」と呼びました…合格ということです"}]}]},{"n":"nar","t":"帰り道、リンは黒い手帳を開き、次の行に書いた。「一緒に家に帰る」"}]},"ploy":{"13":[{"n":"nar","t":"月曜の朝、プロイの部屋のカレンダーに赤い丸が一つ。その下に「13」と書いてある","bg":"camp"},{"n":"ploy","f":"happy","l":"casual","t":"十三週。ちょうど三か月。毎週数えてた。一度も欠かさずに"},{"n":"nar","t":"プロイが新しいバンテージを差し出した。今まで縫ったどれよりも柔らかい生地だ"},{"n":"ploy","f":"flustered","l":"casual","t":"これから十三週ごとに、新しいのを一組縫うね…何組縫えるか知りたいな"},{"choice":[{"t":"棚があふれるくらい欲しいと言う","b":3,"then":[{"n":"ploy","f":"happy","l":"casual","t":"あふれたら新しい棚を買えばいい。私は縫うのをやめないよ"}]},{"t":"自分も彼女に一組縫わせてほしいと頼む","b":2,"then":[{"n":"ploy","f":"flustered","l":"casual","t":"あなた、縫えないでしょ…教えてあげる。でも自分の指を刺さないでね"}]}]},{"n":"nar","t":"そのバンテージは丁寧にたたまれ、小さな紙が貼られた。「1組目」"}],"26":[{"n":"nar","t":"六か月記念。プロイはあなたをバスでコラートへ連れていった。郡の学校のグラウンドで、彼女の父がストップウォッチを手にトラックの真ん中で待っていた","bg":"farm"},{"n":"npc","who":"プロイの父","t":"時間どおりだ、よろしい。400メートルを一周走ってみせなさい。娘が選んだ人の根性がどれほどか知りたい"},{"n":"ploy","f":"flustered","l":"casual","t":"父さん…私が十歳のとき以来、誰にもテスト走なんてさせてなかったじゃない"},{"n":"nar","t":"あなたは息を切らして走りきった。プロイの父はストップウォッチを止め、数字を長く見つめてから一度だけうなずいた"},{"n":"npc","who":"プロイの父","t":"遅い。だが止まらない。十歳のプロイと同じだ…気に入った"},{"n":"nar","t":"その夜、家でプロイは古い黄色い封筒を取り出し、父の前に置いた。彼女が十五歳のときに届いた、チャイじいさんからの手紙だ"},{"n":"ploy","f":"sad","l":"casual","t":"父さん、この手紙覚えてる？あのとき私は行かなかった。小さいジムが怖くて、負けるのが怖くて"},{"n":"npc","who":"プロイの父","t":"覚えてるよ。十年悔やんできた…でも今日、もう悔やんでない。お前はちゃんと行くべき場所にたどり着いた"},{"choice":[{"t":"プロイを大切にするとお父さんに伝える","b":3,"then":[{"n":"npc","who":"プロイの父","t":"そんなに世話はいらん。あいつは自分の面倒を見るのがうまい…約束に遅れさえしなければそれでいい"}]},{"t":"小さいころのプロイはどんな子だったかお父さんに聞く","b":2,"then":[{"n":"npc","who":"プロイの父","t":"タイムが昨日より遅いと、毎回泣いた。でも走るのをやめたことは一度もなかった"},{"n":"ploy","f":"flustered","l":"casual","t":"父さん！なんでその話するの！"}]}]}],"52":[{"n":"nar","t":"記念日の朝、五時半。お寺の境内はまだ暗い。プロイはいつもの石のベンチに座り、手にはあの黄色い手紙を持っていた","bg":"temple"},{"n":"ploy","f":"happy","l":"casual","t":"今日はチャイじいさんの手紙を全部、あなたに読んで聞かせたい。声に出して読むのは初めて"},{"n":"ploy","f":"sad","l":"casual","t":"「うちのジムは大きくない。エアコンもない。有名なコーチを雇うお金もない。でも君が来てくれたら、一人で戦わせはしないと約束する」"},{"n":"ploy","f":"flustered","l":"casual","t":"あのとき私は来なかった。十年たって、やっとおじいさんの言葉の意味がわかった…おじいさんの約束を守らせてくれたのは、あなた"},{"n":"ploy","f":"happy","l":"casual","t":"もうどこにも行かない。このジムからも、あなたからも…約束する。私は約束を破ったことがない"},{"choice":[{"t":"もう二度と一人で戦わせないと約束を返す","b":3,"then":[{"n":"ploy","f":"sad","l":"casual","t":"…チャイじいさんと同じ言葉。十年、その言葉を待ってたんだ"}]},{"t":"手紙を額に入れて、おじいさんの祭壇に飾ろうと言う","b":3,"then":[{"n":"ploy","f":"happy","l":"casual","t":"いいね。私が来たって、おじいさんに読んでもらおう。十年遅れちゃったけど"}]}]},{"n":"nar","t":"朝日が境内を照らした。プロイは手紙をたたんでしまい、あなたの手を取って、いつもの朝のように時間どおり、ゆっくりジムへ帰った"}],"104":[{"n":"nar","t":"今年、プロイはムエタイ指導者の資格試験に合格した。記念日の朝、彼女はジムで初めての子ども教室を開いた。十二人の子どもがきっちり一列に並んでいる","bg":"gym"},{"n":"ploy","f":"happy","l":"casual","t":"みんな、バンテージはしっかり巻いて。でも手がしびれるほどきつくしなくていい。戦いたいから戦うの。負けちゃいけないからじゃない。覚えておいて"},{"n":"nar","t":"子どもたちはみんな、プロイ手縫いのバンテージをつけている。端には紫の糸でそれぞれの名前が刺繍されていた"},{"n":"ploy","f":"flustered","l":"casual","t":"このクラスの名前は「私たちの教室」…あなたの名前、共同講師で入れといた。聞かずにごめん"},{"n":"ploy","f":"happy","l":"casual","t":"あなたと一緒に、年を取るまで子どもたちを教えたい。この子たちが子どもを連れて習いに来るまで…計画、長すぎるかな"},{"choice":[{"t":"全然長くない。それでいこう","b":3,"then":[{"n":"ploy","f":"happy","l":"casual","t":"よし。じゃあ明日朝五時。共同講師は遅刻禁止"}]},{"t":"次のバンテージを今日くださいと頼む","b":2,"then":[{"n":"ploy","f":"flustered","l":"casual","t":"…あなたも数えてたの？数えてるのは私だけだと思ってた"}]}]},{"n":"nar","t":"教室のあと、一人の子が、プロイ先生とマネージャーはどういう関係なのかと聞いた。プロイは淡々と答えた。「一生のスパーリングパートナー」"}]},"fah":{"13":[{"n":"nar","t":"深夜一時、怒った猫のスタンプが十三個連続で届き、続けてメッセージが来た。「数えてないからね！」","bg":"night"},{"n":"fah","f":"pout","l":"casual","t":"十三個、十三週、ただの偶然！誰が数えるかっての！"},{"n":"nar","t":"翌朝、ファーがあなたの部屋の前に紙の箱を置いていった。中には、彼女が自分で作った小さな虎のキーホルダーが入っていた"},{"n":"fah","f":"flustered","l":"casual","t":"ちょっといびつになった。片目が大きいの…捨てるの禁止！捨てたらファーにはわかるからね！"},{"choice":[{"t":"すぐにジムの鍵につける","b":3,"then":[{"n":"fah","f":"happy","l":"casual","t":"本当につけた！ジムのみんなに見られちゃうよ！…まあいいけど！"}]},{"t":"ファーの分もあるのか聞く","b":2,"then":[{"n":"fah","f":"flustered","l":"casual","t":"あるよ！こっちは目が同じ大きさ。ファーのほうがきれい！…おそろいにしたんじゃないよ、偶然！"}]}]},{"n":"nar","t":"その週、おばあちゃんのバイクの鍵に、両目がそろった虎のキーホルダーが下がっているのを見た人がいた"}],"26":[{"n":"nar","t":"六か月記念。ファーはおばあちゃんのバイクをジムの裏の空き地に止め、あなたに鍵を放った","bg":"camp"},{"n":"fah","f":"happy","l":"casual","t":"今日はあんたが運転！ファーが教える！転ぶの禁止！おばあちゃんのバイクに傷つけたら、あんた終わりだからね！"},{"n":"fah","f":"flustered","l":"casual","t":"…ファーね、誰かの後ろに乗ったことないの。おばあちゃんが運転できなくなってから、ずっとファーが運転してきたから"},{"n":"nar","t":"一度転び、植木鉢に二度ぶつかりかけたあと、あなたは乗れるようになった。ファーは後ろに乗り、息ができないほどあなたの腰にしがみついた"},{"n":"fah","f":"happy","l":"casual","t":"後ろに乗るのって、こんなにいいんだ。道を見なくていい。何も怖くない"},{"choice":[{"t":"ピン川沿いを走って、おばあちゃんの家まで彼女を乗せていく","b":3,"then":[{"n":"npc","who":"ファーのおばあちゃん","t":"ファーが誰かの後ろに乗るのは初めてだね。おばあちゃん、この日を十五年待ってたんだよ"},{"n":"fah","f":"flustered","l":"casual","t":"おばあちゃん！本人の前でそういうこと言わないで！"}]},{"t":"初デートのソーセージ屋に寄る","b":2,"then":[{"n":"fah","f":"happy","l":"casual","t":"覚えてたんだ！…今日はあんたのおごり。あんたが運転したから。新しい伝統！"}]}]}],"52":[{"n":"nar","t":"記念日、ファーはあなたをおばあちゃんの家へ連れていった。縁台にスケッチブックが開いて置かれ、おばあちゃんが笑顔で待っていた","bg":"river"},{"n":"npc","who":"ファーのおばあちゃん","t":"ファーったら一年じゅう虎の絵を描いててね、誰かにあげるんだって言うから、もらう人の顔が見たくてね"},{"n":"nar","t":"スケッチブックには、ファーの腕のタトゥーと同じ虎が描かれていた。でもその隣に、もう一匹の虎が描き足されている。同じ方向を向いて"},{"n":"fah","f":"flustered","l":"casual","t":"おばあちゃんが、虎は守るって意味だって言ってた。だから二匹目を描いたの。今は、ファーが守りたい人がいて、ファーを守ってくれる人もいるから"},{"n":"fah","f":"flustered","l":"casual","t":"ファーはずっと、置いていかれるのが怖かった…でもファーはもう逃げない。約束する。あんたもファーを置いていくの禁止だからね。約束して！"},{"choice":[{"t":"おばあちゃんの前で指切りして約束する","b":3,"then":[{"n":"npc","who":"ファーのおばあちゃん","t":"おばあちゃんが証人だよ。約束を破ったら、おばあちゃんが縁台から立ってぶってやるからね"},{"n":"fah","f":"happy","l":"casual","t":"おばあちゃん、本当に立てるんだからね。気をつけなよ！"}]},{"t":"腕を差し出し、二匹目の虎をペンで描いてもらう","b":2,"then":[{"n":"fah","f":"flustered","l":"casual","t":"…ファーにあんたの腕に描けって？…いいよ！自然に消えるまで洗うの禁止だからね！"}]}]}],"104":[{"n":"nar","t":"今年の記念日の週、おばあちゃんの家に一通の手紙が届いた。外国の切手。ファーがひと目でわかる筆跡","bg":"night"},{"n":"fah","f":"sad","l":"casual","t":"…お母さんから。ネットでファーの試合のニュースを見たって。全試合見てるって"},{"n":"fah","f":"sad","l":"casual","t":"子どものころ、ファーは毎日あの人を待ってた。毎晩船着き場で待って、毎年あの人の分もクラトンを流した"},{"n":"nar","t":"ファーは手紙を机に置いた。手は震えていたが、泣かなかった"},{"n":"fah","f":"flustered","l":"casual","t":"ファー、返事書く…もう待ってないって。怒ってるからじゃなくて、ファーにはもう家があるから。おばあちゃんがいて、ジムがあって、あんたがいるから"},{"choice":[{"t":"彼女が手紙を書き終えるまで隣に座っている","b":3,"then":[{"n":"fah","f":"sad","l":"casual","t":"…最後の一行、代わりに書いてくれない？ファーには書けない。「会いたいなら、シリチャイジムにファーの試合を見に来て」"}]},{"t":"何があっても、そばにいると言う","b":3,"then":[{"n":"fah","f":"happy","l":"casual","t":"知ってる！言われなくても知ってる！…もう一回言ってくれる？"}]}]},{"n":"nar","t":"その夜、ファーは一晩じゅう鳴り続ける雷を怖がらなかった。あなたの手を握ったまま眠っていた"}]}};
const HAREM_ANNIV={"open":"マネージャーチームの記念日。みんな正装してジムの看板の前に並んだ。クルー・デーンがカメラマンに引っぱり出された","say":{"kati":"ジム初めての家族写真です…わたし、おじいちゃんとの写真以外に家族写真なんてなかったんです","mali":"マリ、お母さんに送ってチャイヤーの家で額に入れてもらいます～。なんでこんなに人が多いのって絶対聞かれます","rin":"全員の立ち位置を、身長と光に合わせて決めました…マネージャーは真ん中です。ほかの選択肢はありません","ploy":"もう記念日？早いね…まだ誰も一度も約束に遅れてない。いいことだ","fah":"ファー、マネージャーの隣がいい！…みんなもそうなの！？じゃあぎゅうぎゅうに詰めて！"},"react":{"kati":"来年もここで撮りましょうね。ジムの壁がいっぱいになるまで毎年","mali":"みんな、にっこり笑ってね。目つぶった人はマリが目を開けるように修正しちゃいます","rin":"連写を三十枚に設定しました。一枚くらいは全員目を開けているはずです","ploy":"じっとして、動かないで…マネージャーをくすぐってるの誰、やめなさい","fah":"ファー泣いてない！日差しが目に入っただけ！撮り直し！"},"ask":{"q":"クルー・デーンが「いち、に…」と叫ぶ。みんなが一斉にあなたのほうを向いた","o":[{"t":"いつもどおりカメラに笑いかける","r":"撮れた写真では誰一人カメラを見ていなかった。みんなあなたを見ている。クルー・デーンは、今まで撮った中で一番いい写真だと言った"},{"t":"腕の届くかぎり全員を抱きしめる","r":"みんなでバランスを崩して広場の真ん中で倒れこんだ。写真は全部ぶれていたが、みんな額に入れたいと言った"}]},"close":"その写真はジムの壁の真ん中、チャイじいさんの写真の隣に飾られた。額の下には「マネージャーチーム」と書かれている"};
const HAREM_FULL={"open":"五人全員があなたの恋人になった夜、市場の前のムーガタ屋は初めてテーブルを三つつなげた","say":{"kati":"五人そろいました！…わたしが自分で数えたんですよ。リンに数えてもらったんじゃありません","mali":"マリ、豚肉十皿注文しました～。五人なら五倍、マネージャーでさらに五倍です","rin":"計算しました。このチームが喧嘩する確率はほぼゼロまで下がりました。もう嫉妬する相手が残っていないので","ploy":"私が一番年上だから、これから何かあったらまず私に言って…マネージャーもね","fah":"ファーが最後に来たからって、少ないってわけじゃないからね！…でしょ！みんな答えてよ！"},"react":{"kati":"これからは、もう誰もジムで一人でごはんを食べなくていいんですね","mali":"ファーは誰にも負けてませんよ～。歓迎のしるしに、マリが一番大きいお肉をファーにあげます","rin":"ファーが五人目として来て、チームは統計的に完成しました…気持ちの上でも","ploy":"ファー、私の隣においで…慰めるんじゃない。ここが空いてるだけ","fah":"…みんなこんなに優しいと、ファー泣いちゃうよ！見ないで！"},"ask":{"q":"みんなが一斉に赤いジュースのグラスを掲げ、あなたが何か言うのを待っている","o":[{"t":"世界一そろったチームに乾杯する","r":"六つのグラスがぶつかる音に店じゅうが拍手し、店主が豚肉を二皿おまけしてくれた"},{"t":"一緒にいることを選んでくれたみんなにお礼を言う","r":"誰も何も言わなかった。でもテーブルの真ん中で、あなたの手の甲に五つの手が重なった"}]},"close":"その夜、みんなは横一列に並んでジムへ帰った。あなたは真ん中。チームのどの写真とも同じように"};
const MONO_FINALE={"kati":[{"n":"nar","t":"毎年恒例の写真撮影のあと、みんなは散っていった。カティはまだシリチャイジムの看板の前に立っている。四十年前におじいちゃんが自分で塗った看板だ"},{"n":"kati","f":"happy","l":"casual","t":"あなたが来た最初の日、わたしはここに一人で立ってました。古いグローブを一組だけ持って、明日にはジムを閉めなきゃいけないと思ってた"},{"n":"kati","f":"flustered","l":"casual","t":"そしたらあなたが来た…あなたが救ったのはおじいちゃんのジムだけじゃないんです。わたしのことも救ってくれたんです"},{"n":"nar","t":"カティはかばんから古いグローブの右手を取り出した。左手はずっとあなたが持っている"},{"n":"kati","f":"happy","l":"casual","t":"おじいちゃんが、グローブは二つそろって初めて戦えるって言ってました…このグローブには、ずっと一緒に戦っていてほしいんです"},{"choice":[{"t":"引退する日まで、全試合リングの脇にいると約束する","b":5,"then":[{"n":"kati","f":"sad","l":"casual","t":"…泣いてませんよ。おじいちゃんは、ジムの看板の前でボクサーが泣くのを禁止してたから…でも今日は、きっと特別に許してくれますね"},{"n":"kati","f":"flustered","l":"casual","t":"それに、引退したあとも、ずっといてくださいね。どこかへ行っていいなんて、まだ言ってませんから"}]},{"t":"二つのグローブを合わせ、もう離れ離れにしないと約束する","b":5,"then":[{"n":"kati","f":"happy","l":"casual","t":"このグローブ、そろいました…わたしも、そろいました"}]}]},{"n":"nar","t":"ジムの前の明かりがともり、シリチャイの看板が闇の中に浮かび上がった。これからもずっと、そうして輝き続けるように"},{"n":"nar","t":"— カティ · 最愛の人 —"}],"mali":[{"n":"nar","t":"大晦日の夜、ジムの台所に明かりが一つだけついていた。マリが今年最後のカノムクロックの生地を流している。ココナッツの香りがジムじゅうに広がっていた"},{"n":"mali","f":"happy","l":"casual","t":"この一皿は売らないし、配らないし、誰にも分けません～。これはあなた一人の分です"},{"n":"mali","f":"sad","l":"casual","t":"このジムに来たばかりのころ、マリは家に仕送りするためにお寺の祭りで戦ってて、勝つたびにトイレの裏で泣いてました…今は、ここに家があって、あなたがいて、もう隠れて泣かなくていいんです"},{"n":"npc","who":"マリのお母さん","t":"（チャイヤーからのビデオ通話）マリ、もう渡したの？お母さん見てるのよ"},{"n":"mali","f":"flustered","l":"casual","t":"お母さん！…今渡すところ！…真ん中の穴、具が入ってないんです。開けてみてください"},{"n":"nar","t":"皿の真ん中の穴には、ジャスミンの花のブレスレットが二本。本物の花で編まれ、摘んだばかりのように瑞々しい"},{"choice":[{"t":"一本を彼女の手首につけ、もう一本を自分につけてもらう","b":5,"then":[{"n":"mali","f":"sad","l":"casual","t":"…マリ、あなたの前で泣きましたよ。約束どおり。人生で一番うれしくて泣いてるんです"},{"n":"npc","who":"マリの弟妹たち","t":"マリ姉ちゃん、また泣いてる！"},{"n":"mali","f":"happy","l":"casual","t":"泣いていいの！今日は泣いていいの！"}]},{"t":"毎年最後のカノムクロックを、一生食べる係にしてほしいと頼む","b":5,"then":[{"n":"mali","f":"happy","l":"casual","t":"一生分のお代は、毎日そばにいることで払ってくださいね。値引き交渉は禁止です～"}]}]},{"n":"nar","t":"台所の明かりは朝までついていた。あの一皿のカノムクロックは、一つも残らなかった"},{"n":"nar","t":"— マリ · 最愛の人 —"}],"rin":[{"n":"nar","t":"大晦日の夜、リンは黒い手帳の最後のページ「一生の計画」を開いた。どの行にも二人の筆跡が交互に並んでいる"},{"n":"rin","f":"happy","l":"casual","t":"最初の行、計算しなきゃいけないことは何もない…あの行から、数字は一行もありません"},{"n":"rin","f":"flustered","l":"casual","t":"何でも計算できれば、もう倒れないと思っていました…でも私を倒れさせなかったのは、私が唯一計算できなかったものでした"},{"n":"rin","f":"flustered","l":"casual","t":"次の行は、あなたに書いてほしいんです。先に知りたくないので"},{"choice":[{"t":"「来年：君がかつて怖かった場所に、全部一緒に行く」と書く","b":5,"then":[{"n":"nar","t":"リンはその行を三回読み、手からペンが床に落ちた"},{"n":"rin","f":"flustered","l":"casual","t":"…一生ずっと、自分では書けなかった計画です…受け入れます"}]},{"t":"「来年から最後の年まで：一緒にいる」と書く","b":5,"then":[{"n":"rin","f":"happy","l":"casual","t":"データ範囲に終わりがない…このモデルが一番好きです"}]}]},{"n":"nar","t":"黒い手帳は閉じられ、毎年の写真の隣の本棚に置かれた。白いページはまだたくさん残っている"},{"n":"nar","t":"— リン · 最愛の人 —"}],"ploy":[{"n":"nar","t":"一年最後の朝、五時ちょうど。境内はまだ暗い。プロイはいつもの石のベンチで待っていた。隣にはたたんだバンテージが高く積まれている"},{"n":"ploy","f":"happy","l":"casual","t":"最初の日から縫ってあげた全部、返してもらって数えたの…一組残らずそろってる。なくなったのは一つもない"},{"n":"ploy","f":"flustered","l":"casual","t":"次の一組は、ほかのとは違う縫い方をした。私の名前とあなたの名前を、同じ一枚に刺繍したの"},{"n":"ploy","f":"flustered","l":"casual","t":"負けるってどういう気持ちか知らなかった。あなたに会うまで。そしたらわかった。リングの脇で待ってくれる人がいれば、負けなんて怖くないって"},{"n":"ploy","f":"happy","l":"casual","t":"チャイじいさんは、一人で戦わせないって約束してくれた…その約束を、最後の日まで本当にしたいの"},{"choice":[{"t":"彼女がしてくれたように、新しいバンテージをゆっくり彼女の手に巻く","b":5,"then":[{"n":"ploy","f":"flustered","l":"casual","t":"…十一周。数えたよ。私が初めてあなたに巻いたときと同じ"},{"n":"ploy","f":"happy","l":"casual","t":"これからはお互いに巻き合おうね。もう誰も一人でバンテージを巻かなくていい"}]},{"t":"年を取るまで、毎朝時間どおりに来ると約束する","b":5,"then":[{"n":"ploy","f":"happy","l":"casual","t":"年を取るまで…毎日タイムを計るからね。遅れた日はグラウンドを一人で一周"}]}]},{"n":"nar","t":"朝日が境内を照らす。シリチャイジムの新しい一年が始まろうとしていた。そしてプロイはもう、一人で走らなくていい"},{"n":"nar","t":"— プロイ · 最愛の人 —"}],"fah":[{"n":"nar","t":"大晦日の夜、ピン川沿いの木造の家は明かりを全部ともしていた。おばあちゃんが縁台に座り、ファーがその隣に。反対側の空いた場所は、あなたのために空けてある"},{"n":"fah","f":"pout","l":"casual","t":"長かったね！ファー数えてないよ！…毎週数えてた。偶然全部覚えてるだけ！"},{"n":"fah","f":"sad","l":"casual","t":"子どものころ、ファーは毎晩船着き場で待ってた。一度も帰ってこない人を。だからファーは、自分は誰に置いていかれてもしかたない人なんだって思ってた"},{"n":"fah","f":"flustered","l":"casual","t":"でもあんたはどこにも行かなかった。一日だって…ファーはもう船着き場で待つのをやめた。ファーが待ってた人は、ここに座ってるから"},{"n":"npc","who":"ファーのおばあちゃん","t":"ファー、もう一つ言いなさいな。おばあちゃんと一週間練習したことを"},{"n":"fah","f":"angry","l":"casual","t":"おばあちゃん！言わないでって言ったのに！…わかったよ！"},{"n":"fah","f":"flustered","l":"casual","t":"…あんたの髪がファーと同じくらい白くなるまで、一緒にいてよね！お願いじゃないよ！命令！"},{"choice":[{"t":"命令を受け入れ、ファーも白髪になるまでいろと命令し返す","b":5,"then":[{"n":"fah","f":"angry","l":"casual","t":"命令し返すとかありえない！ファーが先に命令したんだから！"},{"n":"npc","who":"ファーのおばあちゃん","t":"命令し合ったって、結局二人とも承知したってことだよ。おばあちゃん聞いたからね"},{"n":"fah","f":"happy","l":"casual","t":"わかったよ！二人とも承知！これで満足！？…ファーは、最高に満足"}]},{"t":"もう一度おばあちゃんの前で指切りし、どこにも行かないと約束する","b":5,"then":[{"n":"fah","f":"happy","l":"casual","t":"二回目の約束だね。破ったら二倍、おばあちゃん二倍ぶつからね！"}]}]},{"n":"nar","t":"その夜、もう誰も誰かの分のクラトンを流さなかった。ファーが待っていた人はみんな、この家にそろっていた"},{"n":"nar","t":"— ファー · 最愛の人 —"}]};
const HAREM_FINALE={"open":"大晦日の夜。マネージャーチームの写真がジムの壁に並んでいる。みんなは一本の電飾の下、ジムの広場で輪になって座っていた","say":{"kati":"最初、このジムにはわたし一人でした。今はごはんのテーブルを毎年つなげ足さなきゃいけないんです","mali":"マリ、愛は分けたら減るものだと思ってました。でもここでは、分けるほど増えるんです～。カノムクロックみたいに、作るほどたくさんになる","rin":"この方程式は絶対に解けないと思っていました…でも長い時間がたっても、結果は今まで測った中で一番安定しています","ploy":"私はこの家の一番上の姉。誰も一度も約束に遅れなかった…みんなを誇りに思う","fah":"ファー、置いていかれるのが怖かった。今は置いていかない人が数えきれないほどいる！…数えられた、五人！ファー込みで！"},"react":{"kati":"おじいちゃん、わたしたちのジムは生き残っただけじゃないんですよ。家になったんです","mali":"来年はみんなでチャイヤーに行きましょうね。お母さん、布団を五つ用意してます。ううん、六つ","rin":"新しい手帳を始めました。題は「私たちの家」。最初のページには全員の名前があります","ploy":"明日朝五時、家じゅうみんなで一緒に走るよ。遅れた人は皿洗い","fah":"ファー泣いてない！泣いてるのはみんなのほう！…わかったよ、一緒に泣けばいいじゃん！"},"ask":{"q":"みんなが一斉にあなたのほうを向き、今年を締めくくる言葉を待っている","o":[{"t":"同じ家族になることを選んでくれたみんなにお礼を言う","r":"誰も答えなかった。ただ五組の手が伸びてきてあなたの手を握り、空いている手は一つもなくなった"},{"t":"来年も、その先も毎年、ここで一緒に写真を撮ると約束する","r":"クルー・デーンがすぐにカメラを構えて撮った。その写真ではみんな笑っていて、誰一人準備できていなかった"}]},"close":"— マネージャーチーム · シリチャイ家 —"};
const LOVE_SSR_TXT={"kati":{"t":"最初のグローブ","hint":"カティとの一本道の恋、一周年","bg":"night","steps":[{"n":"nar","t":"記念日の次の夜、ドアが小さく三回鳴った。カティが古い右のグローブを抱えて、部屋の前に立っている"},{"n":"kati","f":"flustered","l":"casual","t":"このグローブが、寂しいって言うんです。…わたしじゃないですよ。グローブが"},{"choice":[{"t":"「左のほうも、そう言ってた」","then":[{"n":"kati","f":"happy","l":"casual","t":"本当ですか！なんて言ってました？"},{"n":"nar","t":"あなたは三十分、左のグローブの声をあてるはめになった。カティは笑いすぎて、枕で顔を隠した"}]},{"t":"枕元から左のグローブを取って、並べる","then":[{"n":"kati","f":"flustered","l":"casual","t":"…本当に枕元に置いてくれてたんですね。箱にしまっちゃったと思ってました"}]}]},{"n":"nar","t":"色あせた赤い小さなグローブが二つ、枕の上に並んでいる。一つはあなたの、一つはカティの"},{"n":"kati","f":"flustered","l":"casual","t":"今夜、グローブはそろって一緒にいられます…わたしも同じです"},{"n":"nar","t":"翌朝、クルー・デーンが笛を三回鳴らした。カティは左右ちがう靴で飛び出してきた。片方は、あなたの靴だった"}],"rev":1},"mali":{"t":"お父さんのプラチアット","hint":"マリとの一本道の恋、一周年","bg":"sea","steps":[{"n":"nar","t":"試合の前、マリはいつものように腕を差し出し、プラチアットを結んでもらう。今日はハンカチを三枚持ってきた"},{"n":"mali","f":"happy","l":"casual","t":"一枚目は、勝ったとき用です～ 二枚目は、きれいに勝ったとき用。三枚目は、マネージャーのです"},{"choice":[{"t":"「泣かないよ」","then":[{"n":"mali","f":"happy","l":"casual","t":"はい～ 前の試合でもそう言ってました～"}]},{"t":"三枚目を受け取って、持っておく","then":[{"n":"nar","t":"クルー・デーンも一枚くれと手を出した。汗を拭くんだそうだ"}]}]},{"n":"nar","t":"四ラウンド。マリは最後のパンチをかわし、膝をまっすぐ突き上げた。レフェリーが十まで数える"},{"n":"nar","t":"赤い布のプラチアットがマリの二の腕にきつく結ばれている。結んだ人は、どの試合のときと同じようにリングの脇に立っている"},{"n":"mali","f":"sad","l":"casual","t":"勝ちました…マリ、あなたの前で泣けるようになりました。もう隠れなくていいんです"},{"n":"nar","t":"ハンカチは三枚ともびしょ濡れになった。最初に濡れたのは、三枚目だった"}],"rev":1},"rin":{"t":"黒い手帳の最後のページ","hint":"リンとの一本道の恋、一周年","bg":"cafe","steps":[{"n":"nar","t":"いつもの喫茶店。リンはいつも通り十二分前に来ていた。でも今日は、予定表を広げていない"},{"n":"rin","f":"flustered","l":"casual","t":"最初の一行を、六通り書いてみました。五つは消しました"},{"n":"nar","t":"一つ目は二ページ、脚注つき。六つ目は、たった一行になった"},{"choice":[{"t":"消した五つを見せてもらう","then":[{"n":"rin","f":"flustered","l":"casual","t":"だめです！…二つ目には、グラフがあります"}]},{"t":"ペンを借りて、続きを書く","then":[{"n":"nar","t":"あなたの字は三度、右上がり。リンは目で測って、直さなかった"}]}]},{"n":"nar","t":"黒い手帳の最後のページには「一生の計画」。最初の行には二人の筆跡が混ざっている"},{"n":"rin","f":"happy","l":"casual","t":"この行には数字がひとつもありません…そして、私が一番確信している行です"},{"n":"nar","t":"その行には「できる日は毎日、いっしょに朝ごはんを食べる」。リンはすぐ手を上げて、朝食を二つ頼んだ。午後三時に"}],"rev":1},"ploy":{"t":"チャイじいさんの手紙","hint":"プロイとの一本道の恋、一周年","bg":"temple","steps":[{"n":"nar","t":"朝五時、まだ誰も起きていない。プロイが金づちを手に、チャイじいさんの祭壇の横に立っている。新しい棚は十度傾き、釘はもう四本曲がった"},{"n":"ploy","f":"pout","l":"casual","t":"…この釘、規格外よ"},{"choice":[{"t":"棚をまっすぐ支えて、彼女に打たせる","then":[{"n":"nar","t":"五本目はまっすぐ入った。プロイは、KO勝ちしたばかりのような顔で金づちを見た"}]},{"t":"「クルー・デーンを起こして手伝ってもらう？」","then":[{"n":"ploy","f":"pout","l":"casual","t":"起こさないで。…これは、自分でやりたいの"}]}]},{"n":"nar","t":"色あせた黄色い手紙が木の額に入れられ、チャイじいさんの祭壇の横に置かれている。額の下には、二つの名前を刺繍したバンテージ"},{"n":"ploy","f":"happy","l":"casual","t":"おじいさん、私、来たよ。十年以上遅れちゃったけど…もうどこにも行かない"},{"n":"nar","t":"プロイは線香が燃えつきるまで座っていて、それからもう一度、棚を見上げた"},{"n":"ploy","f":"flustered","l":"casual","t":"…まだ傾いてるでしょう"},{"n":"nar","t":"ちょっとだけ。でもその日から、直そうとする人がいると、ジムの誰かが必ず止めた"}],"rev":1},"fah":{"t":"二匹の虎","hint":"ファーとの一本道の恋、一周年","bg":"river","steps":[{"n":"nar","t":"あなたの腕の虎は、三日ごとに薄くなる。ファーは描き足し専用のペンを四本持っている。四本目の名前は「緊急用」"},{"n":"fah","f":"pout","l":"casual","t":"昨日、何回シャワーしたの！虎の耳、片方消えてる！"},{"choice":[{"t":"「二回。暑かったから」","then":[{"n":"fah","f":"flustered","l":"casual","t":"じゃあこれからは腕を上げてシャワーして！…本気だからね！"}]},{"t":"黙って腕を差し出す","then":[{"n":"nar","t":"ペン先はとてもゆっくり進む。あなたは動かない。彼女も急がない。虎の耳ひとつに、十五分"}]}]},{"n":"nar","t":"水辺に二本の腕が並んでいる。ファーの腕にはいつもの虎のタトゥー、あなたの腕にはファーがペンで描いた二匹目の虎。薄れるたびに彼女が描き直してくれる"},{"n":"fah","f":"flustered","l":"casual","t":"これがあんた、これがファー…どっちがどっちを守るのか、今はわかった。お互いに守り合ってるんだ！"},{"n":"nar","t":"帰り道、雨が降ってきた。ファーは上着を脱いで、あなたの片腕にだけかけた。自分はずぶ濡れだ"},{"n":"fah","f":"happy","l":"casual","t":"虎は濡れちゃだめ！人はいいの！"}],"rev":1},"team":{"t":"最初の家族写真","hint":"ハーレム一周年","bg":"camp","steps":[{"n":"coach","t":"ちゃんと並べ！背の高いのは後ろ！ファー、看板から降りろ！"},{"n":"rin","f":"happy","l":"casual","t":"立ち位置は決めてあります。全員、四十センチ間隔です"},{"n":"nar","t":"四十センチは三秒しかもたなかった。まずマリが寄り、カティが続く。プロイは動いていないと言った"},{"choice":[{"t":"真ん中でじっとしている","then":[{"n":"nar","t":"五つの手があなたの袖をつかみ、ばらばらの方向に引っぱっている"}]},{"t":"一歩さがって、みんなの場所をあける","then":[{"n":"fah","f":"angry","l":"casual","t":"どこ行くの！真ん中はあんたの場所でしょ！"}]}]},{"n":"nar","t":"カシャ。ジムの看板の前の集合写真。三人が転んでいて、誰一人カメラを見ていない。みんな、真ん中に立つ人のほうを見ている"},{"n":"nar","t":"クルー・デーンは、今まで撮った中で一番いい写真だと言って、誰にも撮り直させなかった"},{"n":"mali","f":"flustered","l":"casual","t":"でもマリ、地面に座ってますよ～"},{"n":"coach","t":"だから、いい写真だって言ったろ"}],"rev":1}};
const LOVE_TITLE={"mono_t":"最愛の人","mono_d":"最愛の人が試合に出ると、命中率+3%・ラウンド間のスタミナ回復+5","harem_t":"マネージャーチーム","harem_d":"チームのメンバーが試合に出ると、命中率+0.75%、ラウンド間のスタミナ回復+1・ジムにいるチームメンバーの人数に応じてさらに増加（最大+1.75%・+3）","mono_get":"💍 新しい称号：最愛の人・最愛の人が試合に出ると、命中率+3%、ラウンド間のスタミナ回復+5・彼女の名札と写真の枠が最愛の人カラーに変わります","harem_get":"✦ 新しい称号：マネージャーチーム・チーム全員の命中率とラウンド間のスタミナ回復が上がります。チームが大きいほど効果アップ"};
const ANNIV_NOTE2={"3/2":"親密度 +3 · 信頼 +2","4/3":"親密度 +4 · 信頼 +3","5/5":"親密度 +5 · 信頼 +5","6/4":"親密度 +6 · 信頼 +4"};
const HAREM_LBL={"1":"— マネージャーチーム結成1周年 —","2":"— マネージャーチーム結成2周年 —","3":"— マネージャーチーム結成3周年 —","4":"— マネージャーチーム結成4周年 —","5":"— マネージャーチーム結成5周年 —","6":"— マネージャーチーム結成6周年 —","7":"— マネージャーチーム結成7周年 —","8":"— マネージャーチーム結成8周年 —","9":"— マネージャーチーム結成9周年 —","10":"— マネージャーチーム結成10周年 —","11":"— マネージャーチーム結成11周年 —","12":"— マネージャーチーム結成12周年 —","13":"— マネージャーチーム結成13周年 —","14":"— マネージャーチーム結成14周年 —","15":"— マネージャーチーム結成15周年 —","16":"— マネージャーチーム結成16周年 —","17":"— マネージャーチーム結成17周年 —","18":"— マネージャーチーム結成18周年 —","19":"— マネージャーチーム結成19周年 —","20":"— マネージャーチーム結成20周年 —","21":"— マネージャーチーム結成21周年 —","22":"— マネージャーチーム結成22周年 —","23":"— マネージャーチーム結成23周年 —","24":"— マネージャーチーム結成24周年 —","25":"— マネージャーチーム結成25周年 —","26":"— マネージャーチーム結成26周年 —","27":"— マネージャーチーム結成27周年 —","28":"— マネージャーチーム結成28周年 —","29":"— マネージャーチーム結成29周年 —","30":"— マネージャーチーム結成30周年 —","31":"— マネージャーチーム結成31周年 —","32":"— マネージャーチーム結成32周年 —","33":"— マネージャーチーム結成33周年 —","34":"— マネージャーチーム結成34周年 —","35":"— マネージャーチーム結成35周年 —","36":"— マネージャーチーム結成36周年 —","37":"— マネージャーチーム結成37周年 —","38":"— マネージャーチーム結成38周年 —","39":"— マネージャーチーム結成39周年 —","40":"— マネージャーチーム結成40周年 —"};
const ANNIV_LBL={"13":"— 3か月記念 —","26":"— 6か月記念 —","52":"— 1周年 —","104":"— 2周年 —","156":"— 3周年 —","208":"— 4周年 —","260":"— 5周年 —","312":"— 6周年 —","364":"— 7周年 —","416":"— 8周年 —","468":"— 9周年 —","520":"— 10周年 —","572":"— 11周年 —","624":"— 12周年 —","676":"— 13周年 —","728":"— 14周年 —","780":"— 15周年 —","832":"— 16周年 —","884":"— 17周年 —","936":"— 18周年 —","988":"— 19周年 —","1040":"— 20周年 —","1092":"— 21周年 —","1144":"— 22周年 —","1196":"— 23周年 —","1248":"— 24周年 —","1300":"— 25周年 —","1352":"— 26周年 —","1404":"— 27周年 —","1456":"— 28周年 —","1508":"— 29周年 —","1560":"— 30周年 —","1612":"— 31周年 —","1664":"— 32周年 —","1716":"— 33周年 —","1768":"— 34周年 —","1820":"— 35周年 —","1872":"— 36周年 —","1924":"— 37周年 —","1976":"— 38周年 —","2028":"— 39周年 —","2080":"— 40周年 —"};
const MONO_YEARLY={"kati":[[{"n":"nar","t":"記念日の夕方、カティはあなたをデーンおばさんのカオソーイ屋に連れていった。窓際のいつものテーブル、おじいちゃんのお気に入りの席だ","bg":"food"},{"n":"npc","who":"デーンおばさん","t":"またこの二人だね。おばさん覚えてるよ。毎年この日は、大きい鶏肉入りを二杯"},{"n":"kati","f":"happy","l":"casual","t":"デーンおばさん、わたしより正確にわたしたちの記念日を覚えてるんです"},{"choice":[{"t":"来年もこのテーブルに来ようと言う","b":3,"then":[{"n":"kati","f":"flustered","l":"casual","t":"毎年ですよ…このテーブルにわたしたちの名前を書かなきゃいけなくなるまで"}]},{"t":"毎年のように、大きい鶏肉を彼女の器に入れてあげる","b":2,"then":[{"n":"kati","f":"happy","l":"casual","t":"また気が利きますね…今年は半分お返しします"}]}]}],[{"n":"nar","t":"記念日、カティはシリチャイジムの看板の前にカメラを立て、毎年のように二人の写真を撮り、おじいちゃんの祭壇の横に並べた","bg":"camp"},{"n":"kati","f":"happy","l":"casual","t":"おじいちゃん、今年も一緒にいますよ。写真が増えて、祭壇に置ききれなくなりそうです"},{"choice":[{"t":"一緒に写真立ての棚を足そうと誘う","b":3,"then":[{"n":"kati","f":"happy","l":"casual","t":"長くしちゃいましょう。ジムの壁の端まで"}]},{"t":"今年の写真が一番笑顔が大きいと指さす","b":2,"then":[{"n":"kati","f":"flustered","l":"casual","t":"…だって今年が一番幸せなんです。毎年そう言ってますけど、毎年本当なんです"}]}]}],[{"n":"nar","t":"記念日、カティはあなたを朝市に連れていき、初試合のあとおじいちゃんが連れてきてくれた揚げパン屋に寄った","bg":"market_morning"},{"n":"kati","f":"happy","l":"casual","t":"毎年二つ買うんです。一つはわたし、一つはおじいちゃんの…あなたが来てから、三つ買うようになりました"},{"choice":[{"t":"おじいちゃんの分を半分ずつ食べる","b":3,"then":[{"n":"kati","f":"flustered","l":"casual","t":"…おじいちゃん、絶対怒りません。いつもわたしに食べ物を分けてくれる人でしたから"}]},{"t":"クルー・デーンとデーンおばさんにもう一袋買っていく","b":2,"then":[{"n":"kati","f":"happy","l":"casual","t":"来年は六つですね。わたしたちの家族、毎年大きくなります"}]}]}]],"mali":[[{"n":"nar","t":"記念日、マリはハートのカノムクロックを一皿焼いた。どの穴もハート形、一つだけ形が崩れている","bg":"kitchen"},{"n":"mali","f":"happy","l":"casual","t":"崩れたのがあなたのですよ～。マリ、毎年わざと一つ崩して、どれがあなたのかわかるようにしてるんです"},{"choice":[{"t":"崩れたのを食べて、一番おいしいと言う","b":3,"then":[{"n":"mali","f":"flustered","l":"casual","t":"…一番気持ちをこめたからですよ"}]},{"t":"代わりにきれいなハートを彼女に食べさせてあげる","b":2,"then":[{"n":"mali","f":"happy","l":"casual","t":"マネージャーにこうやって食べさせてもらえるなら、マリ一皿全部食べられちゃいます～"}]}]}],[{"n":"nar","t":"記念日、マリのスマホが朝から鳴った。チャイヤーの家からで、毎年のようにみんながカメラの前にぎゅうぎゅうに集まっている。弟たちは去年よりまた大きくなっていた","bg":"camp"},{"n":"npc","who":"マリのお母さん","t":"また一年たったわね。お母さん毎年カレンダーに書いてるのよ。マリのこと、ちゃんと面倒見てくれてる？"},{"choice":[{"t":"毎日ちゃんと見ているとお母さんに伝える","b":3,"then":[{"n":"npc","who":"マリのお母さん","t":"よかった。もう心配してないわ…お正月はうちにごはん食べにいらっしゃいね"}]},{"t":"面倒を見てくれているのはマリのほうだと言う","b":2,"then":[{"n":"mali","f":"flustered","l":"casual","t":"お母さん！聞いた！？…マリ、面倒見るの上手なんですよ、お母さん"}]}]}],[{"n":"nar","t":"記念日、マリは毎年写真を印刷して貼ってきた古いアルバムを開いた。最初のページは、付き合い始めた日のぶれた写真だ","bg":"camp"},{"n":"mali","f":"happy","l":"casual","t":"最初の年は手が震えて写真がぶれちゃったんです。今年は一番くっきり撮ります"},{"choice":[{"t":"最初の年みたいに、わざとぶれたツーショットをもう一枚撮る","b":3,"then":[{"n":"mali","f":"flustered","l":"casual","t":"…最初の年とおんなじぶれ方。最後のページに貼りますね。最初の年と今年が向かい合うように"}]},{"t":"彼女の頼みどおり、一番くっきり撮る","b":2,"then":[{"n":"mali","f":"happy","l":"casual","t":"すっごくくっきり～。マネージャーのほっぺについたカノムクロックの粉まで見えます！"}]}]}]],"rin":[[{"n":"nar","t":"記念日、リンはいつものように分析室でプロジェクターをつけた。でも今年はスライドが一枚だけ","bg":"night"},{"n":"rin","f":"happy","l":"casual","t":"年次まとめです…提言はありません。全部うまくいっているので。こんなスライドが書けたのは、何についても初めてです"},{"choice":[{"t":"このスライドを毎年入れてほしいと頼む","b":3,"then":[{"n":"rin","f":"flustered","l":"casual","t":"わかりました。テンプレートとして保存します…一度も修正しなくて済むといいんですが"}]},{"t":"カットしたスライドには何があったのか聞く","b":2,"then":[{"n":"rin","f":"flustered","l":"casual","t":"…あなたの好きなところのスライドが十六枚です。時間オーバーなので、来年に取っておきます"}]}]}],[{"n":"nar","t":"記念日、リンはスプレッドシート「私たちの一年」を開いた。下のタブは毎年一つずつ増え、長く並んでいる","bg":"cafe"},{"n":"rin","f":"happy","l":"casual","t":"新しいタブを追加しました。まだ全部空白です…この空白のときが一番好きです。ピンクになるとわかっているので"},{"choice":[{"t":"一緒に新しい年の最初のマスを塗る","b":3,"then":[{"n":"rin","f":"flustered","l":"casual","t":"最初のマスがピンクになりました…今年は今までで一番いいスタートです"}]},{"t":"最初の年のタブを見せてほしいと頼む","b":2,"then":[{"n":"rin","f":"happy","l":"casual","t":"最初の年はグレーのマスが三つあります…どれも理由を覚えています。でも一つも後悔していません"}]}]}],[{"n":"nar","t":"記念日、リンが封をした封筒を差し出した。表には「来年の記念日まで開けないこと」","bg":"night"},{"n":"rin","f":"flustered","l":"casual","t":"中には来年の私たちの予測が入っています。来年、当たったかどうか開けて確かめましょう"},{"choice":[{"t":"自分の予測も書いて同じ封筒に入れる","b":3,"then":[{"n":"rin","f":"happy","l":"casual","t":"予測が二つ、封筒は一つ。来年、どちらが私たちのことをよくわかっているか判明しますね"}]},{"t":"中に何が書いてあるか当てさせてほしいと言う","b":2,"then":[{"n":"rin","f":"pout","l":"casual","t":"…当たったら、来年開ける意味がなくなってしまいます。当てるのは禁止です"}]}]}]],"ploy":[[{"n":"nar","t":"記念日の朝、五時ちょうど。プロイは父の古いストップウォッチを手にジムの前で待っていた","bg":"camp"},{"n":"ploy","f":"happy","l":"casual","t":"お寺の周りを一緒に一周しよう。毎年計ってるの。二人で走るのがどれだけ速くなったかわかるように"},{"choice":[{"t":"一周走りきるまで彼女の隣を走る","b":3,"then":[{"n":"ploy","f":"happy","l":"casual","t":"去年より三秒遅い…でも誰も置いていかなかった。どの年よりもいい"}]},{"t":"最後のカーブで彼女を抜く","b":2,"then":[{"n":"ploy","f":"flustered","l":"casual","t":"…速くなったね。誰が教えたの。私か。まあいいや、誇らしい"}]}]}],[{"n":"nar","t":"記念日、プロイはジムの前のベンチであなたの手にバンテージを巻き、それから毎年のように自分の手を差し出して巻き返してもらった","bg":"camp"},{"n":"ploy","f":"flustered","l":"casual","t":"今年の新しいバンテージ、二人の名前を同じ一枚に刺繍した…毎年、名前を少しずつ近づけてるの"},{"choice":[{"t":"一周ずつ心をこめて彼女の手に巻く","b":3,"then":[{"n":"ploy","f":"happy","l":"casual","t":"ちょうどいいきつさ…もう私が教えなくていいね"}]},{"t":"あと何年で名前がくっつくのか聞く","b":2,"then":[{"n":"ploy","f":"happy","l":"casual","t":"あと数年…そしたら重ねて刺繍しちゃう"}]}]}],[{"n":"nar","t":"記念日、プロイは夜遅く、静かなジムにあなたを連れていった。明かりはリングの上の一つだけ","bg":"night"},{"n":"ploy","f":"happy","l":"casual","t":"一ラウンドだけスパーしよう。点数なし、時間なし。どっちかが先に笑うまで"},{"choice":[{"t":"ガードを上げる前に笑ってしまう","b":3,"then":[{"n":"ploy","f":"happy","l":"casual","t":"…史上最速の負け…私もつられて笑っちゃった。引き分け"}]},{"t":"プロイが先に笑うまで真剣にスパーする","b":2,"then":[{"n":"ploy","f":"happy","l":"casual","t":"あなたの本気の顔、おかしすぎる…降参。今年はあなたの勝ち"}]}]}]],"fah":[[{"n":"nar","t":"記念日、ファーは毎年のようにジムの前でおばあちゃんのバイクのクラクションを三回鳴らした","bg":"camp"},{"n":"fah","f":"pout","l":"casual","t":"乗って！ソーセージ屋！伝統！記念日なんて覚えてないからね！お腹すいただけ！"},{"choice":[{"t":"自分が運転するから、後ろに乗ってほしいと言う","b":3,"then":[{"n":"fah","f":"flustered","l":"casual","t":"…いいよ！後ろに乗るのは今日だけ！…毎年今日なんだけどね"}]},{"t":"今日は記念日だよねとからかう","b":2,"then":[{"n":"fah","f":"angry","l":"casual","t":"誰が覚えてるかっての！…ファーの部屋のカレンダーに赤丸がついてるだけ。偶然！"}]}]}],[{"n":"nar","t":"記念日、おばあちゃんが二人を川沿いの家に呼んでごはんを食べさせた。テーブルには毎年のように大鍋のゲーンハンレー","bg":"river"},{"n":"npc","who":"ファーのおばあちゃん","t":"今年で何年目だい。おばあちゃんもう数えきれないよ"},{"n":"fah","f":"flustered","l":"casual","t":"数えてない！…数えてる！でも言わない！"},{"choice":[{"t":"おばあちゃんにこれからもずっと数えていてほしいと言う","b":3,"then":[{"n":"npc","who":"ファーのおばあちゃん","t":"じゃあおばあちゃん長生きしなきゃね…わかった、長生きするよ"}]},{"t":"先におばあちゃんとファーにカレーをよそう","b":2,"then":[{"n":"fah","f":"happy","l":"casual","t":"毎年こうしてくれるから、おばあちゃんファーよりあんたのほうが好きになっちゃったかもね"}]}]}],[{"n":"nar","t":"記念日、ファーはおばあちゃんのバイクであなたを夕暮れの山の展望台へ連れていった。子どものころ、おばあちゃんが連れてきてくれた場所だ","bg":"mountain"},{"n":"fah","f":"happy","l":"casual","t":"毎年ファーはここで叫ぶの！今年は一緒に叫ぶよ！照れるの禁止！"},{"choice":[{"t":"ファーの名前を思いきり叫ぶ","b":3,"then":[{"n":"fah","f":"flustered","l":"casual","t":"…なんでファーの名前叫ぶの！山じゅうに聞こえちゃったじゃん！…もう一回叫んで！"}]},{"t":"おばあちゃんにありがとうと叫ぶ","b":2,"then":[{"n":"fah","f":"sad","l":"casual","t":"…おばあちゃん絶対聞こえてるよ。おばあちゃんちはこの山のふもとだもん"}]}]}]]};
// ---------- v1.90.17 (Man): rewards for both routes ----------
/* One love = depth: a private festival loop with the one you chose, a Valentine of your own, four anniversaries (13 / 26 / 52 / 104 weeks),
   a title + fight perk at one year and her own ending. Harem = breadth: the group loop, a first-anniversary photo, a scene when all five are
   together, a team title + perk and a group ending. Seeing two people without a harem earns neither.
   "One love" = she has been the only one since a given day (G.mono={id,abs}); the clock restarts if you see someone else in between. */
function monoSync(G){const P=partners(G);if(G.harem||P.length!==1||rgLovN(G)||!isLov(G,P[0])){if(G.mono)delete G.mono;return null;}
  if(!G.mono||G.mono.id!==P[0])G.mono={id:P[0],abs:absWeek(G)};return G.mono;}
const monoOf=G=>{const m=monoSync(G);return m?m.id:null;};
const monoWk=G=>{const m=monoSync(G);return m?absWeek(G)-m.abs:-1;};
/* saves from before v1.90.17: a single lover counts from the day you got together */
function monoFix(G){if(G.monoInit)return;G.monoInit=1;const P=partners(G);if(!G.harem&&P.length===1&&isLov(G,P[0])){const w=(G.lovWk||{})[P[0]];G.mono={id:P[0],abs:w!=null?w:absWeek(G)};}}
const rwSteps=(arr,id)=>(arr||[]).map(x=>x.choice?{choice:x.choice.map(o=>({t:o.t,fx:G2=>{if(o.b&&id)add(G2,id,"bond",o.b);},then:rwSteps(o.then,id)}))}:x);
const monoHere=(G,id)=>!!id&&!!G.F[id]&&G.F[id].camp==="player"&&!isAway(G,id);
/* the private festival loop — same weeks as the harem loop; from the second year she says one line about last time */
const MONO_FEST_WK=[["sports",25,"sportsday"],["loy",27,"loy_night"],["newyear",33,"newyear"],["songkran",48,"songkran"]];
const MONO_FEST2={"kati":{"sports":[{"n":"nar","t":"今年の運動会、シリチャイジムは綱引きに出た。カティが綱の先頭に立ち、振り返ってあなたを最後尾の要に呼んだ","bg":"sportsday"},{"n":"kati","f":"happy","l":"casual","t":"おじいちゃんが、綱の一番後ろの人が一番大事だって言ってました。強く引かなくていい、ただ離さないことです"},{"n":"nar","t":"綱が張りつめて手が熱い。黄金虎側が少しずつあなたのチームを引きずっていく"},{"choice":[{"t":"クロンケーク（太鼓）のリズムに合わせて、みんなで一斉に引けと叫ぶ","b":3,"then":[{"n":"nar","t":"シリチャイチームが三拍そろえて引くと、綱があなたの側へ滑り戻り、旗が線を越えた"},{"n":"kati","f":"happy","l":"casual","t":"勝った！…おじいちゃん、今年はわたしの綱の後ろを持ってくれる人がいますよ"}]},{"t":"滑っても綱をしっかり抱えて離さない","b":2,"then":[{"n":"nar","t":"チームは負けたが、審判が終了の笛を吹いても、あなたはまだ綱を抱えていた"},{"n":"kati","f":"happy","l":"casual","t":"本当に離さなかったんですね…わたしが望むのは、それだけです"}]}]},{"n":"nar","t":"あなたの手のひらは綱の跡で赤くなり、カティが冷たいタオルを指一本ずつ巻いてくれた"}],"loy":[{"n":"nar","t":"今年、カティはクラトンを買わなかった。ジムの裏のバナナの木の葉を折って、おじいちゃんに教わったとおり二つ作った","bg":"loy_night"},{"n":"kati","f":"flustered","l":"casual","t":"大きいのはおじいちゃんの、小さいのは…わたしたちのです。おじいちゃんが、ペアのクラトンは同じ方向に流れなきゃいけないって"},{"n":"nar","t":"二つは流れていったが、小さいほうは船着き場でくるくる回り、どこにも行こうとしない"},{"choice":[{"t":"手で水をかいて、小さいほうを大きいほうへ送り出す","b":3,"then":[{"n":"nar","t":"小さいクラトンは大きいほうにぶつかり、そのまま寄り添って見えなくなるまで流れていった"},{"n":"kati","f":"happy","l":"casual","t":"おじいちゃんが受け止めてくれました。おじいちゃん、こうやってよくわたしの手を引いて道を渡ってくれたんです"}]},{"t":"そのまま回らせておく","b":2,"then":[{"n":"kati","f":"happy","l":"casual","t":"きっと、もう少しわたしたちのそばにいたいんですね。大丈夫、おじいちゃんは待ってくれます"}]}]},{"n":"nar","t":"小さいクラトンのろうそくは真夜中に消えたが、カティはまだ船着き場を見つめていた"}],"newyear":[{"n":"nar","t":"年越しの夜、カティはジムの屋上の「VIP席」にあなたを連れていった。手には新しいバンテージ一巻きとマジックペン","bg":"newyear"},{"n":"kati","f":"happy","l":"casual","t":"おじいちゃんは、来年やりたいことをバンテージに書くのが好きでした。巻いて、すり切れるまで戦えば、その願いがかなうって"},{"n":"kati","f":"flustered","l":"casual","t":"わたしはもう書きました…こっそり読むの禁止ですよ"},{"choice":[{"t":"もう片方に自分の願いを書き、両手とも彼女に巻いてあげる","b":3,"then":[{"n":"kati","f":"flustered","l":"casual","t":"両方ともですか…じゃあ今年は早くすり切れるまで戦わなきゃ"},{"n":"nar","t":"最初の花火が弾け、カティは空に向かって二回パンチして笑った"}]},{"t":"花火が弾けた隙に、彼女の願いをこっそり読む","b":2,"then":[{"n":"kati","f":"flustered","l":"casual","t":"マネージャー！…読んでも言っちゃだめですよ。あなたの名前なんですから"}]}]},{"n":"nar","t":"町じゅうの花火とともに新年が来た。カティの膝には、バンテージが二巻き置かれていた"}],"songkran":[{"n":"nar","t":"ソンクラーンはカティの誕生日でもある。彼女は、おじいちゃんのあと自分を育ててくれたクルー・デーンとデーンおばさんに、一緒に水をかけて祝福をもらいに行こうと頼んだ","bg":"songkran"},{"n":"kati","f":"flustered","l":"casual","t":"今年は二人そろって行きたいんです…先生とおばさん、なんて言うかな"},{"n":"npc","who":"デーンおばさん","t":"二人そろって来たのかい。おばさん、あんたがまだ自分でバンテージも巻けなかったころから、この日を待ってたんだよ"},{"choice":[{"t":"二人と同じくらいカティを大切にできるよう、クルー・デーンとデーンおばさんに祝福を願う","b":3,"then":[{"n":"coach","t":"…ワシと同じくらいじゃ足りん。ワシ以上でなきゃならん。チャイのやつに頼まれたんだ"},{"n":"kati","f":"sad","l":"casual","t":"先生…先生、わたしの前でおじいちゃんの名前を出したこと、一度もなかったのに"}]},{"t":"水かけが終わったあと、こっそりカティに水をかける","b":2,"then":[{"n":"kati","f":"happy","l":"casual","t":"マネージャー！わたしの誕生日ですよ！…じゃあ仕返しです！"},{"n":"nar","t":"クルー・デーンは首を振り、デーンおばさんは香水入りの水をこぼすほど笑った"}]}]},{"n":"nar","t":"その夕方、デーンおばさんはカティの誕生日にカノムクロックを焼き、ろうそくを一本立て、あなたの分ももう一皿用意してくれた"}]},"mali":{"sports":[{"n":"nar","t":"今年の運動会、マリは競技に出ず、ジムのチアリーダーになった。ポンポンは赤いビニール袋を細く切って作ったものだ","bg":"sportsday"},{"n":"mali","f":"happy","l":"casual","t":"シリチャイがんばれ～！マネージャー、一緒に踊って！三つ目の振りはマリが考えたの！"},{"n":"nar","t":"三つ目の振りは、くるっと回って空を指さす。観客席じゅうが振り向いた"},{"choice":[{"t":"人目も気にせず、三つ目の振りを全力で一緒に踊る","b":3,"then":[{"n":"mali","f":"happy","l":"casual","t":"上手～！黄金虎の応援団までマネしてます！"},{"n":"nar","t":"その年、シリチャイジムは初めて最優秀応援団賞をとった"}]},{"t":"代わりにポンポンを持ち、後ろから応援する","b":2,"then":[{"n":"mali","f":"happy","l":"casual","t":"マリの後ろにいてくれればいいんです～。そこに誰かいてくれるって、マリにはわかってますから"}]}]},{"n":"nar","t":"ビニール袋のポンポンは半分ちぎれてしまったが、マリは切れ端を一本残らずかばんにしまった"}],"loy":[{"n":"nar","t":"ロイクラトンの前、マリはチャイヤーの実家にビデオ通話をかけた。弟たちがパンのクラトンを持って画面の前で待っている","bg":"loy_night"},{"n":"mali","f":"happy","l":"casual","t":"今年は一緒に流そうね。チャイヤーとこっちで、いち、に、さんで一斉に放すよ！"},{"n":"nar","t":"一番下の弟が三まで数える前に放してしまい、マリはスマホが揺れるほど笑った"},{"choice":[{"t":"スマホを持ってあげて、マリには自分のクラトンを流してもらう","b":3,"then":[{"n":"mali","f":"happy","l":"casual","t":"見て～。二つの家のクラトンが一緒に流れてます。川は違ってもね"},{"n":"npc","who":"マリの弟妹たち","t":"マネージャーさん、来年はチャイヤーで流してね！"}]},{"t":"画面の中の弟たちと一緒に、自分のクラトンを流す","b":2,"then":[{"n":"npc","who":"マリの弟妹たち","t":"マネージャーさんのクラトン、曲がってる！"},{"n":"mali","f":"happy","l":"casual","t":"曲がってても浮かぶんです。マリと同じ"}]}]},{"n":"nar","t":"通話は夜九時に切れたが、マリは真夜中までずっと笑顔だった"}],"newyear":[{"n":"nar","t":"年越しの夜、マリはカノムクロックの皿をジムの裏のベンチに運んできた。穴は十二個、一つにつき一つの願い","bg":"newyear"},{"n":"mali","f":"happy","l":"casual","t":"お母さんに教わったんです～。一つ食べて、一つお願い。十二個で十二か月"},{"n":"mali","f":"flustered","l":"casual","t":"マネージャーに六つ分けます…最後の一つは一緒に食べましょうね"},{"choice":[{"t":"自分の分の願いを全部マリのためにする","b":3,"then":[{"n":"mali","f":"flustered","l":"casual","t":"…六つ全部ですか？じゃあ今年マリの願いは十八個。一年分超えちゃいました！"}]},{"t":"チャイヤーの家の屋根がもう雨漏りしないようにと願う","b":2,"then":[{"n":"mali","f":"happy","l":"casual","t":"あはは、屋根のお願いですか…ありがとうございます。マリも毎年それをお願いしてるんです"}]}]},{"n":"nar","t":"最後の一つがぴったり半分に割れ、最後の一口と真夜中がちょうど重なった"}],"songkran":[{"n":"nar","t":"ソンクラーン。マリは白い粉（ディンソーポーン）の鉢を持ってドアの陰で待ち構え、あなたが挨拶する前に顔に模様を描いた","bg":"songkran"},{"n":"mali","f":"happy","l":"casual","t":"この模様は「マリのもの」って意味です～。見た人にはわかります！"},{"n":"nar","t":"一日じゅう、みんながあなたの顔を指さして笑った。クルー・デーンは猫にひっかかれたのかと聞いた"},{"choice":[{"t":"マリの頬にも同じ模様の白い粉を塗る","b":3,"then":[{"n":"mali","f":"flustered","l":"casual","t":"…同じ模様ですか。市場じゅうに、わたしたち二人が…ってバレちゃいますよ"},{"n":"nar","t":"マリは夜まで顔を洗わなかった"}]},{"t":"水をかぶって自分の顔を洗い、逃げる","b":2,"then":[{"n":"mali","f":"pout","l":"casual","t":"なんで洗うんですか！マリ、また描いちゃいますよ！"},{"n":"nar","t":"マリは粉の鉢を持って、ジムじゅうあなたを追いかけ回した"}]}]},{"n":"nar","t":"その晩、マリは粉だらけのあなたの顔の写真を、ハートのスタンプ二十個と一緒にチャイヤーの家に送った"}]},"rin":{"sports":[{"n":"nar","t":"今年の運動会、リンはジムのテントの裏でノートパソコンを開き、試合前にリレーの走順を四十回組み直した","bg":"sportsday"},{"n":"rin","f":"pout","l":"casual","t":"データによると、あなたはアンカーを走るべきです。一番遅いので、誰もあなたを追いかけずに済みます"},{"n":"rin","f":"flustered","l":"casual","t":"…そして私はゴールで待っています"},{"choice":[{"t":"アンカーで全力でリンのもとへ走る","b":3,"then":[{"n":"rin","f":"happy","l":"casual","t":"データより1.8秒速く走りました…新しい変数は、私がここに立っていることですね"}]},{"t":"第一走者に変えてほしいと頼む","b":2,"then":[{"n":"rin","f":"pout","l":"casual","t":"四十一通り目です…わかりました。私はバトンの受け渡し地点に移動します"}]}]},{"n":"nar","t":"シリチャイチームは二位。リンは結果をパソコンに記録し、その後ろに「重要ではない」と打ちこんだ"}],"loy":[{"n":"nar","t":"ロイクラトンの夜、リンは方眼紙を持ってきた。クラトンがどの方向へ流れるか、水の流れをもう計算してある","bg":"loy_night"},{"n":"rin","f":"happy","l":"casual","t":"モデルによると、私たちのクラトンは十二メートル地点のホテイアオイの茂みに引っかかります"},{"n":"rin","f":"flustered","l":"casual","t":"…計算しなかったら、どこへ行くのか知りたいんです"},{"choice":[{"t":"方眼紙を船に折って、クラトンと一緒に流す","b":3,"then":[{"n":"rin","f":"happy","l":"casual","t":"…私のモデルがクラトンと一緒に流れていきます。どこへ行くか、もうわかりません…いいですね"}]},{"t":"リンの計算が合っているか一緒に見守る","b":2,"then":[{"n":"nar","t":"クラトンはぴったり十二メートル地点でホテイアオイに引っかかった"},{"n":"rin","f":"sad","l":"casual","t":"…正解です。でも、こっそり外れてほしいと思っていました"}]}]},{"n":"nar","t":"帰り道、リンは一度もノートパソコンを取り出さなかった"}],"newyear":[{"n":"nar","t":"年越しの夜、リンは花火と花火のあいだの時間を計り、黒い手帳に記録していた","bg":"newyear"},{"n":"rin","f":"happy","l":"casual","t":"平均一発四秒です。ただ真夜中はみんな一斉に打ち上げるので、データが全部崩れます"},{"n":"rin","f":"flustered","l":"casual","t":"…データがこうやって崩れるときが好きなんです"},{"choice":[{"t":"手帳を閉じてあげて、声に出してカウントダウンしようと誘う","b":3,"then":[{"n":"rin","f":"happy","l":"casual","t":"三…二…一…　…何も記録しませんでした。今年はデータなしで始まります"}]},{"t":"もう一人の計測係として手伝う","b":2,"then":[{"n":"rin","f":"happy","l":"casual","t":"二人で計れば誤差が半分になります…毎年やりましょうね"}]}]},{"n":"nar","t":"黒い手帳の今年の最初のページには日付だけ。残りは空白のまま"}],"songkran":[{"n":"nar","t":"今年のソンクラーン、リンは水かけに出てきた。黒い手帳を三重の防水袋に入れて首から下げている","bg":"songkran"},{"n":"rin","f":"flustered","l":"casual","t":"手帳が濡れるリスクはゼロです。私が濡れるリスクは百パーセントですが"},{"n":"nar","t":"五分もしないうちにリンは全身びしょ濡れになり、眼鏡は曇り、あなたが聞いたことのないほど大きな声で笑っていた"},{"choice":[{"t":"眼鏡を拭いてあげて、また水をかける","b":3,"then":[{"n":"rin","f":"happy","l":"casual","t":"…眼鏡を拭いてすぐ水をかけるなんて、まったく理屈に合いません…もう一回！"}]},{"t":"防水袋を借りて自分のスマホも入れる","b":2,"then":[{"n":"rin","f":"flustered","l":"casual","t":"三つ目は予備の袋です…いいですよ。あなたの分を用意してきたんです"}]}]},{"n":"nar","t":"黒い手帳はまったく濡れなかったが、最新のページに水滴の跡が一つだけついた。リンは消さないと言った"}]},"ploy":{"sports":[{"n":"nar","t":"今年の運動会には保護者リレーがあった。プロイは何も聞かずにあなたを引っぱって一緒にエントリーした","bg":"sportsday"},{"n":"ploy","f":"happy","l":"casual","t":"私は誰の保護者でもない。でも係の人、私の顔を見て止められなかったみたい"},{"n":"ploy","f":"pout","l":"casual","t":"手加減は禁止。手加減されて負けるほうが、本当に負けるより腹が立つから"},{"choice":[{"t":"全力で走り、体一つ分の差で負ける","b":3,"then":[{"n":"ploy","f":"happy","l":"casual","t":"よし、本当に全力だった。見ればわかる…来年は半分の差にしてね"},{"n":"nar","t":"係の人の子どもがプロイにサインをもらいに来た。彼女は自分の名前の後ろにあなたの名前も書いた"}]},{"t":"ゴール直前でわざとつまずき、彼女を楽勝させる","b":2,"then":[{"n":"ploy","f":"pout","l":"casual","t":"…どこでつまずいたの。地面は平らだよ"},{"n":"ploy","f":"happy","l":"casual","t":"来年もう一回走る。今度はずっとあなたの足を見張ってるから"}]}]},{"n":"nar","t":"最優秀保護者のメダルは金色のプラスチックだった。プロイは部屋で、本物のメダルの隣にそれを掛けている"}],"loy":[{"n":"nar","t":"ロイクラトンの夜、プロイは小さなクラトンを作り、父の古い膝サポーターの切れ端を入れた","bg":"loy_night"},{"n":"ploy","f":"sad","l":"casual","t":"父さん、冬になるたび膝が痛むの。文句は言わないけど、椅子から立つ音が毎年ゆっくりになっていくのが聞こえる"},{"n":"ploy","f":"flustered","l":"casual","t":"父さんの厄を流すの…ろうそくに火をつけるの手伝って。手が震えちゃう"},{"choice":[{"t":"ろうそくに火をつけ、その場でプロイのお父さんに電話する","b":3,"then":[{"n":"npc","who":"プロイの父","t":"…父さんの膝のためにクラトンを？ばかな子だ…今年は医者に行ってみるか"},{"n":"ploy","f":"happy","l":"casual","t":"父さんが医者に行くって！私が三年言ってもだめだったのに、あなたは電話一本で"}]},{"t":"ろうそくに火をつけ、クラトンが見えなくなるまで彼女の手を握る","b":2,"then":[{"n":"ploy","f":"happy","l":"casual","t":"…もう手は震えてない。ありがと"}]}]},{"n":"nar","t":"小さなクラトンは北へ流れていった。コラートと同じ方角だ。プロイは偶然だと言った"}],"newyear":[{"n":"nar","t":"一月一日、新年とプロイの誕生日。今年はあなたがレストランを予約した。ケーキのプレートには「誕生日おめでとう」とだけあり、「新年」の文字はない","bg":"night"},{"n":"ploy","f":"surprised","l":"casual","t":"…「新年」って書いてない誕生日ケーキ。物心ついてから一度ももらったことない"},{"n":"ploy","f":"flustered","l":"casual","t":"毎年みんな「あけましておめでとう、それと誕生日もおめでとう」って言うの。私はずっとお正月のおまけだった"},{"choice":[{"t":"店じゅうに聞こえる声でハッピーバースデーを歌う","b":3,"then":[{"n":"nar","t":"店じゅうが一緒に歌い、隣のテーブルからかき氷が一杯届いた"},{"n":"ploy","f":"flustered","l":"casual","t":"…もういい！…もう一回歌ってもいいよ。誰にも言わないで"}]},{"t":"何も言わずに小さなプレゼントを差し出す","b":2,"then":[{"n":"ploy","f":"happy","l":"casual","t":"こういう静かなのが、一番好き"}]}]},{"n":"nar","t":"今年、プロイは新年最初の花火が上がる五分前に、誕生日のろうそくを吹き消した"}],"songkran":[{"n":"nar","t":"ソンクラーン。プロイはコラートから父の古い銀の鉢を持ってきた。縁のへこみはプロイが生まれる前からある","bg":"songkran"},{"n":"ploy","f":"happy","l":"casual","t":"父さんは私が十八になるまで、毎年この鉢で水をかけてくれた。今年は私があなたにかけたい"},{"n":"nar","t":"銀の鉢の香水入りの水は思ったより冷たい。プロイは心をこめて、ゆっくりあなたの手に注いだ"},{"choice":[{"t":"鉢を受け取り、同じ鉢で彼女に水をかけ返す","b":3,"then":[{"n":"ploy","f":"flustered","l":"casual","t":"…この鉢で誰かに水をかけてもらうの、十年ぶり…手、震えてるよ"},{"n":"ploy","f":"happy","l":"casual","t":"来年は交代でやろうね。鉢は一つ、二人で"}]},{"t":"年上だからとプロイに祝福をお願いする","b":2,"then":[{"n":"ploy","f":"pout","l":"casual","t":"…また年上の話！…いいよ。いつか坂道で私に追いつけますように"}]}]},{"n":"nar","t":"その日から、銀の鉢はプロイの部屋の棚に置かれ、二度とコラートには戻らなかった"}]},"fah":{"sports":[{"n":"nar","t":"今年の運動会にはタイヤ転がし競走があった。ファーは一番大きいタイヤを選び、小さいのをあなたに放った","bg":"sportsday"},{"n":"fah","f":"happy","l":"casual","t":"勝負！先に着いたほうが今夜のソーセージ屋を選ぶ！"},{"n":"nar","t":"ファーのタイヤはコースを外れ、役場のテントに二回ぶつかった"},{"choice":[{"t":"止まって待ち、ファーと一緒にタイヤを押してゴールする","b":3,"then":[{"n":"fah","f":"flustered","l":"casual","t":"…なんで先に行かないの！あんたの勝ちだったのに！…ソーセージ屋は一緒に選べばいいじゃん！"}]},{"t":"先にゴールする","b":2,"then":[{"n":"fah","f":"happy","l":"casual","t":"勝てばいいよ！今夜はあんたが選んで！でもファー、ソーセージ二本追加するからね！"}]}]},{"n":"nar","t":"役場のテントから、大きいタイヤが書面の注意書きと一緒に返ってきた。ファーはそれを記念に取ってある"}],"loy":[{"n":"nar","t":"ロイクラトンの夜、ファーはバナナの葉で虎の形のクラトンを作った。耳は曲がり、しっぽは長すぎる","bg":"loy_night"},{"n":"fah","f":"pout","l":"casual","t":"笑うの禁止！これは虎なの！おばあちゃんが虎は守るって意味だって言ってた。だからおばあちゃんを守るために流すの"},{"n":"nar","t":"虎のクラトンは流れていき、葉っぱのしっぽがだんだん外れて片方へ、虎の体はもう片方へ流れていった"},{"choice":[{"t":"しっぽと体が別々の方向からおばあちゃんを守っているんだと言う","b":3,"then":[{"n":"fah","f":"happy","l":"casual","t":"そうだよ！二方向から守ってるの！最初からこうするつもりだったんだから！"}]},{"t":"しっぽがしっかりつくよう、新しい虎のクラトン作りを手伝う","b":2,"then":[{"n":"fah","f":"flustered","l":"casual","t":"…二つ目はしっぽがついたけど頭が取れた！あんたの折り方、ファーよりひどいじゃん！"}]}]},{"n":"nar","t":"ファーは最後のろうそくが消えるまで船着き場で見守り、泣いてない、煙が目に入っただけだと言った"}],"newyear":[{"n":"nar","t":"年越しの夜、ファーは夜十一時にあなたの部屋をノックした。手には防音イヤーマフが二つ","bg":"newyear"},{"n":"fah","f":"flustered","l":"casual","t":"今年はファー、花火を見る！ちゃんと見る！でもこれつけて、あんたがファーの手を握ってて。離すの禁止！"},{"n":"nar","t":"最初の花火が弾けると、ファーは爪が食いこむほどあなたの手を握りしめたが、目は閉じなかった"},{"choice":[{"t":"自分のイヤーマフを片方外し、花火の色を一つずつ教えてあげる","b":3,"then":[{"n":"fah","f":"happy","l":"casual","t":"これは金色、あれは赤…ファーが覚えてたより、ずっときれい"}]},{"t":"花火一つごとに彼女と一緒にカウントダウンする","b":2,"then":[{"n":"fah","f":"pout","l":"casual","t":"ずっと数えてればいいんだ！いつ鳴るかわかってれば怖くない！…ちょっとだけ"}]}]},{"n":"nar","t":"今年、ファーは子どものころ以来初めて、最後の花火まで見届けた"}],"songkran":[{"n":"nar","t":"ソンクラーン。ファーはおばあちゃんのバイクの後ろに水のタンクを積み、市場を回って知り合いを片っ端から攻撃した","bg":"songkran"},{"n":"fah","f":"happy","l":"casual","t":"乗って！あんたはホース係、ファーが運転！水タンク戦車隊！"},{"n":"nar","t":"三周目、クルー・デーンが役場の消防用ホースを手にジムの前で待ち構えていた"},{"choice":[{"t":"クルー・デーンに正面から突っこむ","b":3,"then":[{"n":"nar","t":"二人ともびしょ濡れになり、バイクは広場の真ん中で止まった。クルー・デーンはその年一番の大声で笑った"},{"n":"fah","f":"happy","l":"casual","t":"負け！でも最高に楽しかった！来年は戦車のタンクを二つにする！"}]},{"t":"ファーに路地へよけろと言う","b":2,"then":[{"n":"fah","f":"pout","l":"casual","t":"逃げるの！？…いいよ、今回は逃げてあげる。おばあちゃんが、賢い虎はタイミングを知ってるって言ってた"}]}]},{"n":"nar","t":"その晩、ファーはおばあちゃんのバイクをぴかぴかに拭き上げ、止めたままのバイクの後ろにあなたを呼んで、長いこと一緒に座っていた"}]}};
const HAREM_Y3={"sports":{"open":"今年、マネージャーチームは五人とマネージャーを真ん中にした多人数の二人三脚に出場した。全員の足をつないで一列に","close":"チームは四回転び、五回起き上がり、最下位でゴールした。会場じゅうの観客が一番大きな拍手を送った","say":{"kati":"左、右、左、右！わたしが号令かけます！","mali":"マリ、ひもを全部ピンクのリボン結びにしました～","rin":"チームの平均歩幅がそろっていません。十二メートル地点で転びます","ploy":"転んでもいい。でも起きるときは一緒。私のルール","fah":"もっと速く！なんでみんな遅いの！…あれ、転んだのファーだ！"},"react":{"kati":"転ぶたびに笑っちゃいます","mali":"ピンクのリボン、全部無事です～","rin":"本当に十二メートル地点で転びました。予測的中です","ploy":"誰も手を離さなかった最下位チーム。一位より誇らしい","fah":"来年リベンジ！ファーは最初に転ばないから！"},"banter":[["kati","fah",[["kati","ファー、わたしが右って言うたびに左足出してますよ！"],["fah","だってカティの右はファーの左じゃん！"]]],["rin","mali",[["rin","マリ、リボン結びのせいで歩幅が三センチ短くなっています"],["mali","でも、かわいさが三十パーセント増しです～"]]],["ploy","kati",[["ploy","カティ、号令をもう少しゆっくりにしてください"],["kati","プロイ先輩、みんなより体一つ分歩幅が大きいです！"]]],["fah","rin",[["fah","リン！転ぶならなんで先に言わないの！"],["rin","言いましたよ。二メートル地点から"]]]],"ask":{"q":"ゴールの三メートル手前で、全員がそろって五回目の転倒。そして真ん中のあなたを見た","o":[{"t":"いち、に、さんで一緒に立ち上がる","r":"全員がその日初めてぴったりそろって立ち上がり、六本の足でそろってゴールラインを越えた"},{"t":"一列のまま這ってゴールする","r":"みんな笑いが止まらないまま一緒に這い進み、審判はルールどおりのゴールと認めた"}]}},"loy":{"open":"今年、チームは小さなロングテールボートを借り、船着き場の人混みから離れて川の真ん中でクラトンを流した","close":"エンジンを止めたボートは川の真ん中でじっと浮かび、クラトンが星のようにボートを囲んでいた","say":{"kati":"川の真ん中からクラトンを流すの、初めてです。空に浮かんでるみたい","mali":"マリ、船頭さんの分もカノムクロック持ってきました～","rin":"このボートの定員はちょうど六人です。誰もこれ以上食べないでください","ploy":"風が気持ちいい。子どものころ以来、ボートに乗ってない","fah":"ファー、ボート運転したい！…だめなの！？…じゃあ舳先に座る！"},"react":{"kati":"来年もこうやって流せますように。みんなそろって","mali":"マリ、この川がチャイヤーまで流れていきますようにってお願いします～","rin":"今年の願いは計算しません。ただ願います","ploy":"ここにいるみんなが、もう誰も待たなくていいように","fah":"ファー、来年はボートを運転できますように！"},"banter":[["mali","rin",[["mali","リン、カノムクロック一個って何グラム～？"],["rin","十二グラムです。ボートはまだ大丈夫。あと三個食べられます"]]],["fah","ploy",[["fah","プロイ先輩、見て。ファーが船長みたいに舳先に座ってる！"],["ploy","船長、ボートが傾くほど身を乗り出さないでね"]]],["kati","mali",[["kati","マリ、わたしのろうそく消えちゃいました。火を分けてください"],["mali","マリのから移してください～。同じ火なら一緒に流れていけます"]]],["rin","fah",[["rin","ファー、立たないでください。ボートの重心が変わります"],["fah","ファー、クラトンに手を振りたいだけ！"]]]],"ask":{"q":"船頭さんが、戻るかこのまま浮かんでいるか聞いた。みんながあなたのほうを向く","o":[{"t":"最後のろうそくが消えるまで、ここに浮かんでいよう","r":"もう誰も何も言わなかった。でも、帰りたいと思う人はいなかった"},{"t":"クラトンを追ってゆっくりボートを進める","r":"ボートは川の曲がり角までクラトンを追い、みんなでそろってクラトンに手を振って別れた"}]}},"newyear":{"open":"今年の年越し、チームはジムのバンで山に登り、雲海の中でカウントダウンをした。全員同じテントで寝る","close":"一日の朝、みんなで一緒に雲海を見た。誰も写真を撮る暇がなかった。お互いの顔ばかり見ていたから","say":{"kati":"すっごく寒いです。真ん中に座ってもいいですか","mali":"マリ、毛布を六枚持ってきました～。一人一枚、取り合い禁止です","rin":"真夜中の気温は最低九度です。靴下を二重にしてきました","ploy":"火は私が起こす。寒い人は近くに来て","fah":"山の上の花火は下より音が小さい！ファー、イヤーマフいらない！"},"react":{"kati":"今年は、みんながずっとこんなふうに温かくいられますように","mali":"六枚の毛布が一枚になっちゃいました～","rin":"真夜中の気温、記録してません。忘れました…","ploy":"火はまだ消えてない。今年もきっと消えない","fah":"ファー、花火を全部見た！一回も目つぶらなかった！"},"banter":[["ploy","fah",[["ploy","ファー、枝で火をつつかないで"],["fah","火を強くしてあげてるんだってば！"]]],["rin","kati",[["rin","カティ、あなたは五分ごとに十センチずつ真ん中に寄ってきています"],["kati","リン、そんなことまで記録してるんですか！寒いのに！"]]],["mali","ploy",[["mali","プロイ先輩～、先輩の毛布、マリが半分もらってもいいですか～"],["ploy","全部持ってっていいよ。私には火がある"]]],["fah","mali",[["fah","マリ！カノムクロック残ってる！？"],["mali","六個残ってますよ～。朝、一人一個ずつです"]]]],"ask":{"q":"真夜中の五分前、たき火が小さくなった。みんながあなたのほうを向き、今年は何をお願いするのか聞いた","o":[{"t":"来年も、全員そろってここに座れますように","r":"みんなが示し合わせたわけでもなく、そろってうなずいた"},{"t":"朝三時にテントが雨漏りしませんようにと願う","r":"みんなが笑った。そして朝三時、テントは本当に雨漏りした"}]}},"songkran":{"open":"今年のソンクラーン、チームはあなたをチャイヤーのマリの家へ連れていった。バケツの水の代わりに海で水遊びをして、夕飯はマリのお母さんと食べた","close":"マリのお母さんはテーブルの皿を数えて七枚。この家がこんなに温かかったことはないと微笑んだ","say":{"kati":"チャイヤーの海、思ってたより水が温かいです！","mali":"マリの家へようこそ～。屋根、まだちょっと雨漏りしますけどね","rin":"海水の塩分は三・五パーセントです。目に入れないでください","ploy":"波と三回競泳した。三回とも波の勝ち","fah":"ファー、みんなに海水かけた！バケツの水よりずっとしょっぱい！好き！"},"react":{"kati":"マリのお母さんのゲーンタイプラー、世界一おいしいです","mali":"お母さん、ムエタイのこと全然聞かないんです。ただみんなにごはんをよそってくれるだけ","rin":"ごはんを三杯食べました。記録もしていません","ploy":"マリのお母さん、私のことも「うちの子」って呼んでくれた…その言葉、久しぶりに聞いた","fah":"ファー、お皿洗い手伝った！…一枚割っちゃった、ごめんなさいお母さん！"},"banter":[["mali","kati",[["mali","カティ先輩、客間は三人分しか寝る場所がないんです～"],["kati","じゃあ、みんなでベランダに並んで寝ましょう。風が気持ちいいです"]]],["fah","rin",[["fah","リン！海に入りなよ！立って何メモってんの！"],["rin","ファーが私に水をかけた回数、十七回と記録しています"]]],["ploy","mali",[["ploy","マリ、屋根どこが雨漏りしてる？明日直してあげる"],["mali","プロイ先輩…マリ、泣いちゃいますよ～"]]],["kati","ploy",[["kati","プロイ先輩、波に三回負けてましたよね。見てましたよ"],["ploy","チャイヤーの波はずるい"]]]],"ask":{"q":"夕飯のあと、マリのお母さんはあなたに香水入りの水の鉢を渡し、娘を家に連れてきてくれた人が一番に水をかけて祝福をもらうものだと言った","o":[{"t":"マリのお母さんに水をかけて祝福をもらい、鉢をみんなに回す","r":"みんな一人ずつ水をかけた。マリのお母さんはどの年よりも長い祝福をくれて、みんなを「うちの子」と呼んだ"},{"t":"鉢をマリに渡し、最初にかけてもらう","r":"マリはお母さんの手に水をかけ、何かをささやいた。お母さんは泣き出し、長いこと娘を抱きしめていた"}]}}};
for(const Y of HAREM_YEAR)if(HAREM_Y3[Y.k]&&Y.v.length<3)Y.v.push(HAREM_Y3[Y.k]);
const MEM_LINE={"years":{"kati":"{n}年目ですね。毎年数えてるんですよ","mali":"{n}年ですよ～。マリ、一年目と同じくらいドキドキしてます","rin":"{n}年です。私が集めた中で一番長いデータセットです","ploy":"{n}年。こんなに長く誰かと坂道を走ったことはない","fah":"{n}年だよ！…そんな顔で笑わないで。ファーが勝手に覚えてただけ！"},"belts":{"kati":"わたしのベルト{n}本、どのベルトのときも、あなたがリングの脇にいてくれました","mali":"ベルト{n}本ですよ。マリ、全部お母さんに写真送ってます","rin":"ベルトを{n}本取りました。どれにも私たち二人の作戦が入っています","ploy":"ここで取ったベルト{n}本は、黄金虎のどのベルトより価値がある","fah":"ベルト{n}本！おばあちゃん絶対誇りに思うよ！"},"team":"僕たちのチーム、一緒になって{n}年だね"};
/* v1.91.11: later years alternate two scenes per festival, and repeats carry a line from the save (years together / belts she won) */
const memLine=(G,id,n)=>{const y=Math.floor(Math.max(0,monoWk(G))/52),b=(G.honors||[]).filter(h=>h.id===id).length;
  const k=(n%2&&b)||!y?"belts":"years",v=k==="belts"?b:y;return v>0&&MEM_LINE[k][id]?{n:id,f:"happy",l:"casual",t:MEM_LINE[k][id].replace("{n}",v)}:null;};
function monoFestSteps(G,k){const id=monoOf(G);G.monoFestN=G.monoFestN||{};const key=id+"_"+k,n=G.monoFestN[key]||0,alt=n%2===1&&(MONO_FEST2[id]||{})[k],S=alt||(MONO_FEST[id]||{})[k];if(!S)return [];G.monoFestN[key]=n+1;G.lvEvAbs=absWeek(G);
  const out=rwSteps(S,id);if(n>1&&!alt&&(MONO_AGAIN[id]||{})[k])out.splice(1,0,{n:id,f:"happy",l:"casual",t:MONO_AGAIN[id][k]});const ml=n>0&&memLine(G,id,n);if(ml)out.splice(out.length-1,0,ml);
  out.push({fx:G2=>{add(G2,id,"bond",3);add(G2,id,"morale",4);}},{n:"nar",t:"親密度 +3 · 士気 +4"});return out;}
/* anniversaries — real time (Man): counted from the day you got together (lovWk), at 3 months, 6 months, then every year.
   The label says the real count; the story scenes play in order (3 m → 6 m → 1 y → 2 y), then a yearly scene, two versions alternating.
   A save that loads late plays the latest one only if it passed in the last half year (3 months for the 3/6-month ones), otherwise waits for the next real date.
   A milestone that falls while you see someone else is celebrated late once you are hers alone again (same window). */
const ANNIV_STORY=[13,26,52,104],ANNIV_GAIN={13:[3,2],26:[4,3],52:[5,5],104:[6,4]};
const annRel=(G,id)=>{const w=(G.lovWk||{})[id];return absWeek(G)-(w!=null?w:(G.mono&&G.mono.id===id?G.mono.abs:absWeek(G)));};
const annMile=r=>r>=52?Math.floor(r/52)*52:r>=26?26:r>=13?13:0;
const annState=(G,id)=>{G.monoAnn=G.monoAnn||{};const A=G.monoAnn[id];if(A&&typeof A==="object"&&A.last!=null)return A;return G.monoAnn[id]={last:0,st:0};};
function annDue(G){const id=monoOf(G);if(!id||!MONO_ANNIV[id]||!monoHere(G,id))return null;if(absWeek(G)-(G.monoAnnAbs??-99)<3)return null;
  const r=annRel(G,id),m=annMile(r);if(!m||m<=annState(G,id).last||r-m>=(m>=52?26:13))return null;return m;}
function annSteps(G){const m=annDue(G),id=monoOf(G);if(m==null)return [];const A=annState(G,id);G.monoAnnAbs=absWeek(G);G.lvEvAbs=absWeek(G);
  if(m>=52&&A.st<2)A.st=2;else if(m===26&&A.st<1)A.st=1;const st=A.st,story=st<4;
  const g=story?ANNIV_GAIN[ANNIV_STORY[st]]:[4,3],S=story?MONO_ANNIV[id][ANNIV_STORY[st]]:MONO_YEARLY[id][(st-4)%MONO_YEARLY[id].length];
  A.last=m;A.st=st+1;
  const out=[{n:"nar",t:ANNIV_LBL[m]||ANNIV_LBL[52*40]},...rwSteps(S,id)];
  out.push({fx:G2=>{add(G2,id,"bond",g[0]);add(G2,id,"trust",g[1]);if(st>=2){G2.flags.mono1y=G2.flags.mono1y||{};if(G2.flags.mono1y[id]==null)G2.flags.mono1y[id]=absWeek(G2);}}},{n:"nar",t:ANNIV_NOTE2[g[0]+"/"+g[1]]});
  if(st===2&&!((G.flags.mono1y||{})[id]!=null))out.push({n:"nar",t:LOVE_TITLE.mono_get});return out;}
/* title + fight perk: one love — only her, a bigger edge · harem — everyone on the team, more the bigger the team */
function loveTitle(G,f){if(!G||!f||!f.id)return null;const fl=G.flags||{};
  if(!G.harem&&fl.mono1y&&fl.mono1y[f.id]!=null&&G.mono&&G.mono.id===f.id&&partners(G).length===1)return {k:"mono",t:LOVE_TITLE.mono_t,d:LOVE_TITLE.mono_d};
  if(G.harem&&fl.harem1y&&inHm(G,f.id))return {k:"harem",t:LOVE_TITLE.harem_t,d:LOVE_TITLE.harem_d};return null;}
/* v1.91.483 (Man: "a bonus that is not the same as the romance one"): romance sharpens her aim (accuracy); friendship keeps her going.
   A sworn friend in the ring: between-round recovery +3 and +25% EXP from a loss ("we learn from it together").
   Three or more sworn friends at camp ("ครอบครัวศิริชัย"): every camp fighter loses 15% less morale after a defeat. */
const pactCamp=G=>Object.keys(G.pact||{}).filter(k=>G.F[k]&&G.F[k].camp==="player"&&!isAway(G,k)&&!isLovAny(G,k)).length;
function friendPerk(f){const z={brk:0,lossXp:0,moraleLoss:0};if(typeof G==="undefined"||!G||!G.F||!f||f.camp!=="player")return z;
  if(isPact(G,f.id)&&!isLovAny(G,f.id)){z.brk=3;z.lossXp=.25;}if(pactCamp(G)>=3)z.moraleLoss=.15;return z;}
function friendTitle(G,f){if(!G||!f||!isPact(G,f.id)||isLovAny(G,f.id))return null;const fam=pactCamp(G)>=3;
  return {k:"pact",t:fam?"コーナーの相棒 · シリチャイ家":"コーナーの相棒",d:"彼女が試合に出ると、ラウンド間のスタミナ回復+3 · 負けたときの獲得EXP+25%"+(fam?" · ジムの親友が3人そろうと、敗戦によるジム全員の士気低下が15%減少":" · ジムの親友が3人そろうと、称号「シリチャイ家」を獲得")};}
function lovePerk(f){const z={prep:0,brk:0};if(typeof G==="undefined"||!G||!G.F||!f||f.camp!=="player")return z;const T=loveTitle(G,f);if(!T)return z;
  if(T.k==="mono"){z.prep=.03;z.brk=5;return z;}
  const o=hmList(G).filter(k=>k!==f.id&&G.F[k]&&G.F[k].camp==="player"&&!isAway(G,k)).length;z.prep=.0075+.0025*o;z.brk=1+.5*o;return z;} /* v1.91.32 (Man): the team perk stays below one love even with all five (1.75% / +3 vs 3% / +5) */
/* year end: her line every year (one love) · the group's lines (harem) · from year 5, the route's ending once (after a year on the route) */
function loveYearEnd(G,y){const fl=G.flags||{},id=monoOf(G);
  if(y>=5&&!fl.loveEnd){
    if(id&&MONO_FINALE[id]&&(fl.mono1y||{})[id]!=null)return [...rwSteps(MONO_FINALE[id],id),{fx:G2=>{G2.flags.loveEnd="mono_"+id;}}];
    if(G.harem&&fl.harem1y&&hmList(G).length>=2)return [...hmSteps(G,HAREM_FINALE),{fx:G2=>{G2.flags.loveEnd="harem";}}];}
  if(id&&LOVER_END[id])return LOVER_END[id];if(hmList(G).length>=2)return haremYearEnd(G);return [];}
EVENTS.push(
 ...MONO_FEST_WK.map(([k,wk,bg])=>({id:"lv_mf_"+k,annual:true,look:"casual",bg,pri:30,when:G=>{const id=monoOf(G);return !!id&&!!(MONO_FEST[id]||{})[k]&&monoWk(G)>=3&&G.week>=wk&&G.week<=wk+2&&monoHere(G,id);},
   steps:[{inject:G=>monoFestSteps(G,k)}]})),
 {id:"lv_valm",annual:true,look:"casual",bg:"camp",pri:95,when:G=>{const id=monoOf(G);return !!id&&!!MONO_VAL[id]&&G.week>=38&&G.week<=39&&monoHere(G,id);},
  steps:[{inject:G=>{const id=monoOf(G);if(!id)return [];return [{n:"nar",t:"今年のバレンタインは、誰も隠れなくていいし、誰も怒らなくていい。あなたたち二人だけ"},...MONO_VAL[id],{fx:G2=>add(G2,id,"bond",3)},{n:"nar",t:"親密度 +3"}];}}]},
 {id:"lv_ma",look:"casual",bg:"camp",pri:60,when:G=>annDue(G)!=null&&!lvBusyWeek(G),steps:[{inject:G=>annSteps(G)},{fx:G=>{delete G.seen.lv_ma;}}]},
 {id:"lv_hann",look:"casual",bg:"camp",pri:60,when:G=>!!G.harem&&G.haremAbs!=null&&absWeek(G)-G.haremAbs>=52&&hmList(G).length>=2&&!hmList(G).some(k=>isAway(G,k)),
  steps:[{inject:G=>[{n:"nar",t:HAREM_LBL[Math.min(40,Math.max(1,Math.floor((absWeek(G)-G.haremAbs)/52)))]},...hmSteps(G,HAREM_ANNIV),{fx:G2=>{G2.flags.harem1y=G2.flags.harem1y||absWeek(G2);hmList(G2).forEach(k=>add(G2,k,"trust",3));}},{n:"nar",t:"全員の信頼 +3"},{n:"nar",t:LOVE_TITLE.harem_get}]}]},
 /* Man: the 3 group scenes (market · team shirts · stargazing) come back — one at random every 13 weeks after the third, never the same twice in a row, with different pairs teasing each other each time */
 {id:"lv_hmr",look:"casual",bg:"night",pri:25,when:G=>!!G.harem&&!!G.seen.lv_hm3&&hmList(G).length>=2&&!hmList(G).some(k=>isAway(G,k))&&!lvBusyWeek(G)&&absWeek(G)-(G.hmLoopAbs??((G.haremAbs??0)+9))>=13,
  steps:[{inject:G=>{const n=(G.hmLoopN||0)+1,ix=[0,1,2].filter(i=>i!==G.hmLoopLast),i=ix[Math.floor(Math.random()*ix.length)],S=HAREM_SCENES[i];
    G.hmLoopN=n;G.hmLoopLast=i;G.hmLoopAbs=absWeek(G);G.lvEvAbs=absWeek(G);const out=hmSteps(G,S,n+(G.season||1));if(out[0])out[0]={...out[0],bg:S.bg};return out;}},{fx:G=>{delete G.seen.lv_hmr;}}]},
 {id:"lv_hfull",look:"casual",bg:"food",pri:65,when:G=>!!G.harem&&hmList(G).length>=5&&!hmList(G).some(k=>isAway(G,k)),
  steps:[{inject:G=>[...hmSteps(G,HAREM_FULL),{fx:G2=>{G2.flags.harem5=G2.flags.harem5||absWeek(G2);}}]}]});
/* SSR cards for the two routes (5 soulmates + the team) — the stories are written; Man is drawing the art, so they stay out of the game,
   the album and the gacha until LOVE_SSR_LIVE is true. The conditions are already saved (flags.mono1y / flags.harem1y), so they arrive at once. */
const LOVE_SSR_LIVE=true; /* v1.91.26: art is in (a/ssr_love_*.webp) */
if(LOVE_SSR_LIVE)for(const k in LOVE_SSR_TXT){const C=LOVE_SSR_TXT[k];
  CARDS["lv_ssr_"+k]={c:k==="team"?"kati":k,r:"SSR",t:C.t,hint:C.hint,bg:C.bg,need:k==="team"?(G=>(G.flags||{}).harem1y!=null):(G=>((G.flags||{}).mono1y||{})[k]!=null),steps:C.steps,rev:C.rev||0};}

/* ---------- v1.91.68: she reaches out once after stepping back · you tell her yourself ---------- */
const LOVE_DOOR={kati:"マネージャー…この六週間、何とも思ってないふりをしてみたんです。でもできませんでした。本当に最後にもう一度だけ聞かせてください",
  mali:"マリ、打っては消してもう十回…もう送っちゃう！マリの気持ちは前と同じです。今回が最後、約束します～",
  rin:"六週間のまとめです：私の気持ちはまったく減っていません。最後にもう一度だけ聞きます。どんな答えでも受け入れます",
  ploy:"同じことを二度言う人間じゃない…でも今回で最後にさせて。まだあなたを待ってる",
  fah:"ねえ！ファー、会いたかったわけじゃないからね！…うそ、会いたかった。最後にもう一回聞くよ。ちゃんと答えてよね",
  baibua:G=>`${G.player.gender==="f"?"お姉さん":"お兄さん"}…お寺にお参りして、心が落ち着きますようにってお願いしたんですけど、全然落ち着かんかったです。もう一回だけ聞かせてください`,
  tabtim:"タプティム、六週間忘れたふりしてたけどさ、忘れられんかった！これが最後の質問だからね",
  alicia:"しつこく追いかけてると思わないで…ただ最後の答えが知りたいだけ。カメラもない、誰も見てない、私たちだけ",
  chaba:"…まだ待ってる。最後"};
const TELL_WAIT={kati:"マネージャー…すごくうれしいです。でも、もう少し時間をください。ちゃんと確かめたいんです",
  mali:"えっ！本当ですか…びっくりして心の準備が追いつきません。マリにちょっと考えさせてください。断ってるんじゃないですよ！",
  rin:"答えを出すにはまだデータが足りません…もう少し集める時間をください",
  ploy:"…はっきり言ってくれてありがとう。でもまだ準備ができてない。少し時間をちょうだい",
  fah:"はあ！？あんた何言ってんの！…ファー、まだどう答えていいかわかんない。保留！",
  baibua:G=>`${G.player.gender==="f"?"お姉さん":"お兄さん"}…うれしいです。でも、ちょっと考えさせてくださいね`,
  tabtim:"うわっ！びっくりした…タプティムにちょっと考えさせて。断ってるんじゃないからね！",
  alicia:"…今じゃない。まだ準備ができてないの。誤解しないで。ノーって意味じゃないから",
  chaba:"…まだ"};
const loveLine=(L,G,id)=>{const v=L[id];return typeof v==="function"?v(G):v||"…";};
const isChampLove=(G,id)=>!LOVE_IDS.includes(id)&&!!(G.region&&G.region.joined&&G.region.joined[id]!=null);
const isLovAny=(G,id)=>isLov(G,id)||(typeof REGION!=="undefined"&&REGION.isLovC&&REGION.isLovC(G,id))||!!(G.xlov&&G.xlov[id]!=null);
const twoFor=(G,id)=>partners(G).some(k=>k!==id)||(G.region&&G.region.lov?Object.keys(G.region.lov).some(k=>k!==id):false)||(G.xlov?Object.keys(G.xlov).some(k=>k!==id&&G.F[k]):false);
function takeAny(G,id){if(G.friendz)delete G.friendz[id];setFriend(G,id,false);if(typeof xlIs==="function"&&xlIs(id)){xlTake(G,id);}else if(isChampLove(G,id)){REGION.takeC(G,id);}else takeLover(G,id);}
const yesLine=(G,id)=>typeof xlIs==="function"&&xlIs(id)?XL_YES[id]:isChampLove(G,id)?(RG_JOIN[id]&&RG_JOIN[id].yes(G))||"…":LOVE_YES[id];
/* who is due to reach out (third "no" + 6 weeks, still close, still here) */
function doorWho(G){const ids=[...LOVE_IDS,...Object.keys((G.region&&G.region.joined)||{})];
  return ids.find(id=>{const f=G.F[id];return f&&!platonic(G,id)&&f.camp==="player"&&G.loveOff&&G.loveOff[id]!=null&&!loveOffLeft(G,id)&&!(G.doorDone&&G.doorDone[id])&&!isLovAny(G,id)&&!isAway(G,id)&&(f.bond||0)>=60;})||null;}
function doorSteps(G){const id=doorWho(G);if(!id)return [];const f=G.F[id],two=twoFor(G,id);
  return [{n:"nar",t:`📱 メッセージ／${f.name}`},{n:id,f:"flustered",l:"casual",t:loveLine(LOVE_DOOR,G,id)},...(two?[{n:"nar",t:"⚠ あなたにはすでに恋人がいます。受け入れると二股になります"}]:[]),
    {n:"nar",t:"何と答える？",choice:[{t:two?"「私も同じ気持ち」（二股）":"「私も同じ気持ち」",fx:G2=>takeAny(G2,id),then:[{n:id,f:"happy",l:"casual",t:yesLine(G,id)}]},
      {t:"「ごめん、気持ちは変わらない」",nk:1,then:[{n:"nar",t:`${f.name}わかった、と短い返事が来て、それきりこの話はしなくなった · 気が変わったら、キャラクタータブから自分で伝えに行けます`}]}]},
    {fx:G2=>{(G2.doorDone=G2.doorDone||{})[id]=1;if(G2.seen)delete G2.seen.lv_door;}}];}
EVENTS.push({id:"lv_door",look:"casual",bg:"camp",pri:70,when:G=>!!doorWho(G),steps:[{inject:G=>doorSteps(G)}]});
/* the button in the Characters tab */
function tellState(G,f){const id=f&&f.id;if(!id||!G.F[id])return null;const champ=isChampLove(G,id);
  /* v1.91.70 (Man): the button is not always there — it shows only once the hearts are really there (closeness 75), and stays hidden while she is away, just broken up, stepping back, or after a "not yet" until the 13 weeks are up */
  const xl=typeof xlIs==="function"&&xlIs(id)&&xlOn(G,id); /* v1.91.122: Baiyok and Pailin — wherever they train */
  if(!(LOVE_IDS.includes(id)||champ||xl)||f.camp!=="player"&&!xl||!f.met&&!champ||isLovAny(G,id)||(f.bond||0)<75)return null;
  if(xl&&G.xlex&&G.xlex[id]!=null&&absWeek(G)-G.xlex[id]<12)return null;
  if(isAway(G,id)||(champ?(G.region.ex&&G.region.ex[id]!=null&&gameWeek(G)-G.region.ex[id]<12):exWait(G,id))||loveOffLeft(G,id))return null;
  const t=G.tellAbs&&G.tellAbs[id];if(t!=null&&absWeek(G)-t<(xl?XL_TELL_CD:LOVE_TELL_CD))return null;
  return {ok:true};}
function tellReady(G,f){const id=f.id;if(typeof xlIs==="function"&&xlIs(id))return xlReady(G,id);if(isChampLove(G,id)){const J=G.region.joined||{};return (f.bond||0)>=75&&gameWeek(G)-(J[id]||gameWeek(G))>=6;}return (f.bond||0)>=75&&(f.trust||0)>=40;}
function tellSteps(G,id){const f=G.F[id],two=twoFor(G,id),ready=tellReady(G,f);
  const yes=[{fx:G2=>takeAny(G2,id)},{n:id,f:"flustered",l:"casual",t:yesLine(G,id)},{n:"nar",t:`関係／${f.name}：恋人 ♥`}];
  const wait=[{fx:G2=>{(G2.tellAbs=G2.tellAbs||{})[id]=absWeek(G2);add(G2,id,"bond",1);}},{n:id,f:"flustered",l:"casual",t:loveLine(TELL_WAIT,G,id)},
    {n:"nar",t:typeof xlIs==="function"&&xlIs(id)?`${f.name}はまだ心の準備ができていない · ${G.tellAbs&&G.tellAbs[id]!=null&&!xlProofWon(G,id)?"まず、ジムとして彼女の挑戦にリングで勝つ必要がある":"最初はいつも準備ができていない。もう一度伝えてみよう"} · 再告白まであと ${XL_TELL_CD}週`:`${f.name}まだ心の準備ができていない · もっと親しくなる必要がある${!isChampLove(G,id)&&!(typeof xlIs==="function"&&xlIs(id))&&(f.trust||0)<40?` · 信頼 ${Math.floor(f.trust||0)}/40`:""}${isChampLove(G,id)&&(f.bond||0)>=75?" · 彼女にもう少し長くジムにいてもらおう":""} · 再告白まであと ${LOVE_TELL_CD}週`}];
  const spot=(typeof TELL_SPOT!=="undefined"&&TELL_SPOT[id])||"ジムの裏",open=[{n:"nar",t:`その夜、あなたは約束の場所へ向かった：${spot} · ${f.name}はもう先に待っていた`},{n:"nar",t:"あなたは素直に気持ちを伝えた"}];
  if(!ready)return [...open,...wait];
  if(two)return [open[0],{n:"nar",t:"⚠ あなたにはすでに恋人がいます。伝えると二股になります",choice:[{t:"正直に伝える（二股）",nk:1,then:[open[1],...yes]},{t:"伝えないでおく",nk:1,then:[{n:"nar",t:"あなたは言葉を胸にしまい、代わりに練習の話をした"}]}]}];
  return [...open,...yes];}
function tellLove(id){const f=G.F[id],T=tellState(G,f);if(!T||!T.ok)return;save();playScene(tellSteps(G,id),()=>{save();render();},{bg:"night",look:"casual"});}
/* v1.91.138 (Man): when a fighter is badly hurt, time together can be a visit to her at the hospital */
const HOSP_VISIT={
 kati:{in:"三階の病室。カティは枕にもたれて横になっていた。片脚に弾性包帯を巻いているが、手はハンドグリップのボールを握り続けている",
  a:"マネージャー！なんで来たんですか。全然たいしたことないんです。お医者さんが心配性なだけで",
  q:"…マネージャー、心配しないでくださいね。できるだけ早く練習に戻りますから",
  o:[["「急がなくていい。ジムは待てる」","…ジムは待てても、わたしが待てないんですよ。えへへ、わかりました。ちゃんと休みます"],["みかんをむいてあげる","わたしよりむくの上手ですね…わたしがむくと、いつも皮が細かくちぎれちゃうんです"],["「無理してるのを見たら、おじいちゃんが怒るよ」","…そうですね。おじいちゃんなら絶対わたしの頭をコツンってします。お医者さんの言うこと聞きます"]],
  out:"帰り際、カティがベッドからこっそり手を振り続けるので、看護師さんが振り向いた"},
 mali:{in:"大部屋の病室。マリはベッドにもたれて座っていた。枕元には誰かが置いていったジャスミンの花輪",
  a:"マネージャー～！本当にマリのお見舞いに来てくれた！今日は絶対誰か来るって、看護師さんに言っておいたんです",
  q:"病院のごはん、すっごく味が薄いんです…お母さんのナムプリックが恋しい",
  o:[["こっそりかばんからナムプリックを取り出す","！！！マネージャーはマリのヒーローです！しーっ～、看護師さんに見つからないようにしてくださいね"],["「治ったら食べに連れていくよ」","約束しましたよ～。マリ、一言一句覚えてますから！"],["「お医者さんの言うとおりに食べなきゃ」","…はーい。マネージャー、リン先輩みたいなこと言いますね"]],
  out:"帰り道、マリが隣のベッドのおばさんにルークトゥンを歌ってあげている声が聞こえた"},
 rin:{in:"病室。リンはベッドの頭にもたれ、膝の上のタブレットは回復グラフでいっぱいだった",
  a:"…なぜ来たんですか。統計的に、この程度のけがに見舞いは必要ありません",
  q:"計算しました。明日から軽く練習すれば、四日早く復帰できます",
  o:[["タブレットを閉じてあげる","…私が医者の言うことを聞かない確率を、今あなたが消しました。十パーセント…ありがとうございます"],["「四日と再発を引き換えにするのは割に合わない」","…その数字は方程式に入れていませんでした。あなたの言うとおりです"],["黙ってそばに座っている","…何も言わなくていいです。ここにいてくれれば十分です"]],
  out:"部屋を出るとき、リンが画面をグラフから、ジムのみんなで撮った写真に切り替えるのが見えた"},
 ploy:{in:"個室の病室。プロイは試合を待つようにベッドの上で背筋を伸ばして座っていた。巻く必要もないのに、手にはバンテージが巻かれている",
  a:"…来たの。来なくてよかったのに。私は何ともない",
  q:"前のジムでけがしたとき、誰もお見舞いに来なかった。いつ戦えるかって聞かれただけ",
  o:[["「ここでは、いつ治るかって聞くんだよ」","…そんなこと言われたら、人前で泣いちゃいけないのに"],["バンテージをほどいてあげる","…癖なの。怖いときはいつも巻いちゃう。ありがと"],["「カティから差し入れ預かってきた」","いつもの店のカノムピア…あの子、まだ覚えてたんだ"]],
  out:"あなたが出ていくとき、プロイは目で追わなかった。でも看護師さんは、彼女がしばらく微笑んでいたと言った"},
 fah:{in:"病室。ファーは頭まで布団をかぶり、銀色の髪だけが布団から出ていた",
  a:"…誰が来ていいって言ったの！ファー、今は誰にも見られたくない！",
  q:"ファー、病院は大嫌い…子どものころ、おばあちゃんが三か月ここに入院してたの",
  o:[["「じゃあ、眠るまでここにいる」","…どこにも行っちゃだめだからね。起きたときいなかったら、ファー怒るから"],["ジムでのおもしろい話をする","あはは！マリ、本当にそんなことしたの…いたた、笑うと痛い。もう話さないで！…もっと話して"],["「おばあちゃんはもう知ってる？」","…まだ言ってない。心配するから。あんたも言っちゃだめ。約束"]],
  out:"帰る前、ファーは布団を顔の半分まで下ろした。もう泣いていないのがわかるくらいに"},
 baibua:{in:"病室。バイブアはベッドの上できちんと横座りしていた。そばにはお母さんが持たせてくれた熱いお茶の水筒",
  a:"マネージャー…お見舞いに来てくださったんですか。わざわざいいのに",
  q:"お父さんが一時間ごとに電話してくるんです。大丈夫って言っても、信じてくれなくて",
  o:[["「お父さんには、君がすごく頑張ったって伝えておくよ」","…マネージャーの言うことなら、お父さんも信じますね。ありがとうございます"],["お茶を注いであげる","お母さんのお茶…わたしより注ぐのが上手ですね、ふふ"],["肩のツボを押してあげる","…覚えててくれたんですね。そこを優しく、です"]],
  out:"看護師さんに安静にと言われているのに、バイブアは部屋のドアまで見送りに来た"},
 tabtim:{in:"病室。タプティムのスマホからモーラムが小さく流れている。脚を高く上げたまま、リズムに合わせて首を揺らしていた",
  a:"マネージャー！ちょうどよかった！退屈で死にそうだったんだよ。踊ることもできないし！",
  q:"お母さんがコラートから長距離バスで来るって。来なくていいって言ったのに…聞かないんだよ",
  o:[["「来てもらいなよ。お母さんは心配なんだ」","…うん、あたしもお母さんの顔見たいんだよね。言えないだけで"],["代わりにフォーン（手踊り）を踊ってみせる","あはははは！マネージャーの踊り、電柱みたいにカチカチ！笑いすぎて傷が痛いってば！"],["「お姉さんたちには知らせた？」","ペット姉ちゃんはスタンプ送ってきた。ニン姉ちゃんは…メッセージ一つ、「早く治って」って。それだけで十分だよ"]],
  out:"帰り道も、タプティムがお母さんと電話する声が廊下じゅうに響いていた"},
 alicia:{in:"最上階の病室。カーテンは全部閉まっている。アリシアはベッドの上でも帽子とマスクをつけていた",
  a:"…誰に聞いたの、私がここにいるって。写真が漏れるのは絶対だめ",
  q:"レーベルは、私が元気だって会見してほしいって。ファンに嘘はつきたくない",
  o:[["「けがしたって正直に言って、戻ってくるって伝えればいい」","…Honest. 本当のファンならわかってくれる。自分で書く"],["カーテンを開けて光を入れる","…外にカメラはないよね…OK。日差しがあったかい"],["「今日は誰にもならなくていい。ただ休んで」","…そんなこと、誰にも言われたことなかった。ありがとう"]],
  out:"その夜、アリシアは包帯を巻いた手の写真を、短い一言と一緒に投稿した。「ちょっと休憩。すぐ戻る」"},
 chaba:{in:"病室。チャバーは海の見えない窓を見つめていた。松葉杖がベッドに立てかけてある",
  a:"…なんで来た",
  q:"この松葉杖、姉ちゃんが使ってたやつ。今はチャバーが使ってる…変な感じ",
  o:[["「君は姉さんより早く歩けるようになるよ」","…うん。姉ちゃんも同じこと言ってた。電話で、今朝"],["黙って隣に座る","チャバーは少しだけ肩をこちらにもたせかけ、それきり何も言わなかった"],["貝殻の風鈴を持ってきて吊るしてあげる","…家の音がする…いいね"]],
  out:"部屋を出るとき、風鈴の音が小さく後ろから聞こえてきた"}};
function hospDue(G,id){const f=G.F[id];return !!(f&&HOSP_VISIT[id]&&(f.injury||0)>=2&&f.camp==="player");}
function hospScene(G,id){const f=G.F[id],H=HOSP_VISIT[id];G.freeUsed=true;f.hangWk=G.week;
  return [{n:"nar",bg:"hospital",t:H.in},{n:id,f:"flustered",l:"casual",t:H.a},{n:id,f:"sad",l:"casual",t:H.q},
   {choice:H.o.map(([t,r])=>({t,fx:G2=>{add(G2,id,"bond",6);add(G2,id,"morale",6);},then:[{n:/^ชบาเอียง/.test(r)?"nar":id,f:"happy",l:"casual",t:r}]}))},
   {n:"nar",t:H.out}];}

/* v1.91.422 (Man 9 ธ.ค.: "เพิ่มมิติ ก ข ค"): each main girl gets
   (ข) one scene where her everyday side causes real trouble — the worse choice leaves something unsettled (a flag), and
   (ค) one later scene that shows how she has changed, shown rather than said (only Kati says it out loud), which also settles that flag.
   v1.91.424 (Man: "the regional chapter is where each of them grows"): the growth scenes happen ON the road, the first trip she rides along to her
   partner region (RG_WARM *_grow in region.js · Kati central = her mother from Rayong · Mali south · Rin central · Ploy Isan = her mother from Korat);
   Fah's comes after the Naka underground final. A camp that never takes her on the road sees it at the camp (kcLate: year 2 without the chapter, else year 3). Characters' third layer: claude/character-bible.md. */
const kcCup=(G,r)=>!!(G.region&&G.region.cups&&G.region.cups.includes(r));
/* v1.91.437 (Man, 11 Dec): Kati is an orphan again — a shy child whose parents brought her to Grandpa Chai's camp, then died in a road accident when she was 8; Grandpa and Grandma took her in.
   Her growth scene (name kept: KATI_MOM, trip id kati_mom): o.place = a sleepless night away from camp on a regional trip (any trip — v1.91.563: she has travelled before, so never "the first night"); else she takes you to her parents' ashes at the village temple */
function KATI_MOM(G,o){o=o||{};G.seen=G.seen||{};G.seen.kati_grown=1;const K=(f,t)=>({n:"kati",f,l:"casual",t});
 return [
  o.place?{n:"nar",t:`深夜一時、${o.place}のホテル。カティの部屋の明かりがまだついている。ノックすると、カティはベッドの上で最初のグローブを抱えて座っていた`}
         :{n:"nar",bg:"temple",t:"日曜の午後、カティは村はずれのお寺に一緒に行ってほしいと言った。花輪を二つ持ち、本堂の裏の納骨壁へと先に歩いていく"},
  o.place?K("sad",!o.fought?"眠れないんです…今日は試合もしてないのに。ジムの外で寝る夜は、いつもこうなんです。八歳のときから、ずっと"
                 :o.won?"眠れないんです…今日勝ったのに。ジムの外で寝る夜は、いつもこうなんです。八歳のときから、ずっと"
                 :"眠れないんです…負けたからじゃないですよ。ジムの外で寝る夜は、いつもこうなんです。八歳のときから、ずっと")
         :K("sad","ここに誰かを連れてきたの、初めてです…これがわたしのお父さんとお母さん"),
  K("sad","子どものころ、わたし誰とも話さなかったんです。それでお父さんとお母さんが、チャイじいちゃんのところにムエタイを習いに連れてきてくれて。好きになりすぎて、毎日来たいって泣いてせがみました"),
  K("sad","その年、お父さんとお母さんは地方に荷物を届けに車で出かけました。一晩で帰るって言って…それきり帰ってきませんでした"),
  K("happy","おじいちゃんとおばあちゃんがわたしを引き取ってくれました。おばあちゃんは、わたしが食べないのに毎晩マンゴーもち米を作ってくれて…わたしが初めて笑えた日は、おじいちゃんちの孫が自転車でわたしを乗せて用水路に落ちた日でした"),
  K("sad","それからわたしは一日も休まず練習しました。休んだら、ジムがなくなって、人がいなくなっちゃう気がして。あの夜みたいに"),
  {inject:G=>{if(!(G.flags&&G.flags.nunCold))return [];G.flags.nunCold=0;return o.place?[
   {n:"nar",t:"真夜中、カティのスマホが震えた。画面の名前はヌン"},
   K("surprised","…ヌン？もう一時だよ"),
   {n:"nar",t:"ヌンの大きな声は部屋の反対側にいるあなたにまで聞こえた。今夜ティーが眠れないのはわかってた、ティーの初めての遠征だもん、コーヒー屋台の開店日のことでまだ怒ってても電話しなきゃって"},
   K("sad","ヌン…ごめんね。あの日、本当に忘れちゃってたの"),
   {n:"nar",t:"電話を切るとき、ヌンは絵文字を三十個送ってきて、いつもどおり彼女を「ティー」と呼んだ"}]:[
   {n:"nar",show:[{id:"npc:nun_cool"}],t:"お寺の境内からサンダルの音がした。アイスコーヒーを二つ持ったヌンが、少し離れたところで息を切らして立っている"},
   K("surprised","…ヌン？どうやって来たの"),
   {n:"nar",t:"ヌンは言った。今週の日曜は命日でしょ、ティーは毎年ここに来る。コーヒー屋台の開店日のことでまだ怒ってても、来なきゃって"},
   K("sad","ヌン…ごめんね。あの日、本当に忘れちゃってたの"),
   {n:"nar",show:[{id:"npc:nun"}],t:"ヌンはコーヒーを一つ差し出し、いつもどおり彼女を「ティー」と呼んだ"}];}},
  K("happy","マネージャー、わたしはずっと怖くて戦ってきたんです。ジムの最初の年も、小さいジムの子でも戦えるって証明するために戦ってました"),
  K("flustered","…でも今は、もう何も証明しなくていいんです。楽しいから戦うんです。それに、大好きな人が見ててくれるから"),
  {choice:[
   {t:"じゃあこれからは、楽しいから練習しよう",fx:G=>{add(G,"kati","bond",4);add(G,"kati","trust",3);},then:[K("flustered","はい！…でも練習量は同じですよ。メニューを減らすのは禁止です")]},
   o.place?{t:"彼女が眠るまでそばにいる",fx:G=>{add(G,"kati","bond",3);add(G,"kati","morale",4);},then:[{n:"nar",t:"カティは二時前に眠った。手はまだ最初のグローブを固く握っていたが、もう眉間にしわは寄っていなかった"}]}
          :{t:"一緒に彼女の両親に手を合わせる",fx:G=>{add(G,"kati","bond",3);add(G,"kati","morale",4);},then:[{n:"nar",t:"あなたも手を合わせた。カティはお父さんとお母さんにささやいた。この人がおじいちゃんにジムを託された人だよ…それから、わたしのことも"}]}]}];}
/* fallback timing for a camp that never takes the girl on the road: year 2 without a regional chapter, or year 3 anyway */
/* v1.91.427: the first time Nun turns up, a line says who she is (the introduction in first_win only plays when Kati wins the camp's first fight) */
function nunIntro(G){G.flags=G.flags||{};if(G.flags.nunMet)return [];G.flags.nunMet=1;return [{n:"nar",show:[{id:"npc:nun"}],t:"ヌンはカティの小学一年からの親友だ。朝市でコーヒーの屋台を引いていて、家はジムと同じ路地の入り口にある。カティを「ティー」と呼ぶのは彼女だけだ"}];}
const kcLate=(G,wk)=>(!G.region&&(G.season||1)>=2&&G.week>=wk)||((G.season||1)>=3&&G.week>=10);
const kcMet=(G,r)=>!!(G.region&&G.region.arrived&&G.region.arrived[r]);
/* Mali — on a southern trip (RG_WARM mali_grow), else at the camp. o.has(id) = that girl is here */
function MALI_GROWN(G,o){o=o||{};G.seen=G.seen||{};G.seen.mali_grown=1;const has=o.has||(id=>inCamp(G,id));
 return [
  o.place?{n:"nar",t:`その夜、${o.place}で、マリがマネージャーの部屋をノックした。いつもの笑顔はない。外から波の音が聞こえる`}
         :{n:"nar",t:"月曜の朝、マリがマネージャーの部屋をノックした。いつもの笑顔はない"},
  ...(kcMet(G,"south")?[{n:"mali",f:"sad",l:"casual",t:"チャバー先輩がマリに言ったんです。いつも笑ってる人だって疲れるんだよって…マリ、来る道ずっとそのこと考えてました"}]:[]),
  {n:"mali",f:"sad",l:"casual",t:"マネージャー、マリ疲れました。おばあちゃんの医療費、弟たちの学費、それに両脚ともパンパンで"},
  {n:"nar",t:"マリが「疲れた」と言ったのは初めてだった。後ろに笑い声をつけずに"},
  {n:"mali",f:"flustered",l:"casual",t:"一週間だけ、ハードな練習を休んでもいいですか"},
  {inject:G=>{if(!(G.flags&&G.flags.maliFierceCold))return [];G.flags.maliFierceCold=0;G.flags.maliWhole=1;return [
   {n:"mali",f:"sad",l:"casual",t:"市場の日、マリまた笑ってごまかしてましたよね。中ではまだ怒ってたのに"},
   {n:"mali",f:"angry",l:"casual",t:"今夜、マリは笑いません…マリだって怒れるし、叱れるんです。それをもう謝りません"},
   {n:"nar",t:"その声は硬く、語尾の柔らかさもない。でも少しも震えていなかった"},
   {n:"mali",f:"flustered",l:"casual",t:"…笑うのもマリ、叱るのもマリ。全部まとめてマリなんです"}];}},
  {inject:G=>{if(!(G.flags&&G.flags.maliRinCold)||!has("rin"))return [];G.flags.maliRinCold=0;return [
   {n:"nar",t:"ドアが少し開いた。ファイルを手にしたリンが外に立っていて、すべて聞いていた"},
   {n:"rin",f:"flustered",l:"casual",t:"…チャイヤーの家の支出表を作っておきました。ムーガタの日から作ってたんですが、渡す勇気がなくて"},
   {n:"mali",f:"surprised",l:"casual",t:"リン先輩…"}];}},
  {choice:[
   {t:"いいよ。正直に言ってくれてありがとう",fx:G=>{const f=G.F.mali;f.fatigue=Math.max(0,f.fatigue-15);add(G,"mali","trust",5);add(G,"mali","bond",4);},then:[
    {n:"mali",f:"happy",l:"casual",t:"言ってみたら、思ってたよりずっとすっきりしました～。お礼に塩卵のカノムクロック作りますね。このレシピ、もう失敗しませんから"}]},
   {t:"お金のこと、一緒に考えよう。一人で背負わなくていい",fx:G=>{add(G,"mali","trust",6);add(G,"mali","bond",3);add(G,"mali","morale",5);},then:[
    {n:"nar",t:"チャイヤーの家の支出が一枚の紙にまとまった。マリは相変わらず電卓より速く計算したが、今回は一人ではなかった"},
    {n:"mali",f:"happy",l:"casual",t:"ほらね～。分け合ったら、本当に軽くなりました"}]}]}];}
/* Rin — on a central trip (RG_WARM rin_grow), else in the camp kitchen */
function RIN_GROWN(G,o){o=o||{};G.seen=G.seen||{};G.seen.rin_grown=1;
 return [
  o.place?{n:"nar",t:`その朝、${o.place}。ホテルの隣のおかゆ屋はまだ開いていなかったが、店主がリンにフライパンを貸してくれた。はかりもビーカーもない。あるのは卵三つだけ`}
         :{n:"nar",t:"朝のジムの台所。はかりもビーカーもない。あるのはリンとフライパンと卵三つだけ"},
  {n:"rin",f:"happy",l:"casual",t:"今日ははかりません。デーンおばさんが味見しなさいって"},
  ...(kcMet(G,"central")?[{n:"rin",f:"happy",l:"casual",t:"アリシアが言ってたんです。生配信には台本がない、失敗しても続けるって…まず卵で試してみます"}]:[]),
  {n:"nar",t:"リンは味見して眉をひそめ、ナンプラーを半さじ足し、もう一度味見して、小さく自分にうなずいた。リンの人生初の黄金色のカイジャオが、あなたの前の皿に置かれた"},
  {inject:G=>{if(!(G.flags&&G.flags.rinScarCold))return [];G.flags.rinScarCold=0;G.flags.rinStrong=1;return [
   {n:"rin",f:"sad",l:"casual",t:"舞台裏の日、忘れたって言いましたよね…嘘です。全部覚えています"},
   {n:"rin",f:"happy",l:"casual",t:"でも今日、私ははからずに卵の味見をして、怖くありませんでした。校舎の裏のあの子は弱くなかったんです。自分がどれだけ強いか、まだ知らなかっただけ"}];}},
  {inject:G=>{if(!(G.flags&&G.flags.rinKidGone))return [];G.flags.rinKidGone=0;return o.place?[
   {n:"nar",t:"リンはカティにメッセージを打ち、土曜クラスの女の子のお母さんの番号を聞いた。それから長いこと打っては消していた"},
   {n:"rin",f:"flustered",l:"casual",t:"「帰ったらまたチェッカーをしましょう。今度は私が耳打ちするから、動かすのはあなた」…送りました"}]:[
   {n:"nar",t:"土曜クラスの小さな女の子が台所の入り口から顔をのぞかせた。手にはチェッカーの盤。後ろでカティが微笑んでいる"},
   {n:"rin",f:"flustered",l:"casual",t:"…ちょうどよかった。先にカイジャオを食べて、それから今度は私が耳打ちするから、動かすのはあなた"}];}},
  {choice:[
   {t:"すごくおいしい。また作って",fx:G=>{add(G,"rin","bond",5);add(G,"rin","morale",5);},then:[{n:"rin",f:"happy",l:"casual",t:"…プレーウに写真を送ります。絶対信じないと思います"}]},
   {t:"レシピはメモしないの？",fx:G=>{add(G,"rin","bond",3);add(G,"rin","trust",3);},then:[{n:"rin",f:"happy",l:"casual",t:"しました。一行だけ。「目の前の人が笑うまで味見する」"}]}]}];}
/* Ploy — on an Isan trip her mother comes over from Korat (RG_WARM ploy_grow) — she stopped coming to fights, she comes to hear her sing; else at the camp */
function PLOY_GROWN(G,o){o=o||{};G.seen=G.seen||{};G.seen.ploy_grown=1;const PM=t=>({n:"npc",who:"プロイの母",t});
 return [
  ...(o.place?[{n:"nar",t:`その夜、${o.place}。ホテルの隣のカラオケ店で九十年代の曲が流れていた。プロイのお母さんがコラートからバスで来ていて、いつものようにウーロン茶の水筒を持っていた`},
     PM("お母さんは試合を見に来たんじゃないのよ。心臓がもたないから…あなたの歌を聴きに来たの")]
   :[{n:"nar",t:"ジムの隣のカラオケ店で九十年代の曲が流れ、みんながプロイのほうを向いた"}]),
  {n:"ploy",f:"flustered",l:"casual",t:o.place?"…無理強いしなくていい。自分から歌う":"…無理強いしなくていい。私から歌う"},
  {n:"nar",t:o.place?"プロイは初めて自分からマイクを取り、子どものころお母さんがよくかけていた曲を歌った。お母さんが震える声でサビを一緒に歌い、店じゅうがそれに続いた"
                    :"プロイは初めて自分からマイクを取り、子どものころお母さんがよくかけていた曲を歌った。店は静まり返り、それからサビをみんなで歌った"},
  {n:"nar",t:"曲が終わっても、プロイは早く終わらせたいときのようにマイクをテーブルに置かなかった。次の人にマイクを渡して「あなたの番」と言い、氷のトレイを運ぶのもほかの人に任せた"},
  {inject:G=>{if(!(G.flags&&G.flags.ployProud))return [];G.flags.ployProud=0;return [
   {n:"ploy",f:"flustered",l:"casual",t:"…私の腰が痛かったとき、あなたが水をやった空芯菜。生き残った二本、花が咲いたよ"},
   {n:"ploy",f:"sad",l:"casual",t:"あの日はあなたに怒ってた…本当は、腰がもたない自分に怒ってたんだ"}];}},
  {choice:[
   {t:"もう一曲歌って",fx:G=>{add(G,"ploy","bond",5);add(G,"ploy","morale",6);},then:[{n:"ploy",f:"flustered",l:"casual",t:"…一曲だけ。あなたがデュエットするなら"}]},
   {t:"私たちにも一緒に持たせてくれてありがとう",fx:G=>{add(G,"ploy","bond",3);add(G,"ploy","trust",5);},then:[{n:"ploy",f:"happy",l:"casual",t:"私が「平気」としか言わないのに、一人で持たせないでくれて、ありがとう。"}]}]}];}
EVENTS.push(
 {id:"kati_nun_cart",look:"casual",bg:"food",when:G=>absWeek(G)>=22&&inCamp(G,"kati"),steps:[
  {n:"nar",t:"日曜の夕方、カティは一人でサンドバッグを蹴っていた。ベンチの上のスマホがずっと震えている"},
  {inject:G=>nunIntro(G)},
  {n:"kati",f:"surprised",l:"train",show:[],t:"しまった！今日ヌンの新しいコーヒー屋台の開店日なのに。朝七時から最初のお客さんになるって約束してたんです"},
  {n:"kati",f:"sad",l:"train",t:"ヌンから「いいよ、ティーは練習して」ってメッセージが来ました…でも絵文字がないんです。ヌンはどのメッセージにも絵文字をつけるのに"},
  {choice:[
   {t:"今すぐ一緒にヌンのところへ行こう。車で送るよ",fx:G=>{add(G,"kati","bond",5);add(G,"kati","morale",6);},then:[
    {n:"nar",t:"コーヒー屋台は市場の前に止まっていた。「ヌンのコーヒー」の看板には、まだ風船が二つ結んである"},
    {n:"kati",f:"sad",l:"casual",t:"ヌン…ごめんね、忘れてた。わたしいつもこうなの。ムエタイ以外のこと、何も覚えてられない"},
    {n:"nar",show:[{id:"npc:nun"}],t:"ヌンはしばらく黙っていたが、やがてアイスコーヒーを二つ差し出した。一つには「ティー」、もう一つには「マネージャー」と書いてある"},
    {n:"kati",f:"happy",l:"casual",t:"ヌン、朝から用意してくれてたの…マネージャー、わたしヌンのことでアラームかけておきます"}]},
   {t:"まず練習を終わらせて、明日の朝謝りに行こう",fx:G=>{add(G,"kati","bond",1);add(G,"kati","morale",-3);(G.flags=G.flags||{}).nunCold=1;},then:[
    {n:"kati",f:"sad",l:"train",t:"…はい。マネージャーの言うとおりです"},
    {n:"nar",show:[{id:"npc:nun_cool"}],t:"翌朝、カティはカノムクロックを一箱持って市場へ行った。ヌンの屋台には長い行列ができていた。ヌンは箱を受け取って笑った。お客さんに向けるのと同じ笑顔で"},
    {n:"kati",f:"sad",l:"casual",t:"ヌンは気にしないでって言ってくれました…でも今朝、わたしのこと「ティー」って呼んでくれなかったんです"}]}]}]},
 {id:"kati_grown",look:"casual",bg:"market",when:G=>inCamp(G,"kati")&&!!G.seen.kati_nun_cart&&kcLate(G,30),steps:[{inject:G=>KATI_MOM(G,{})}]},

 {id:"mali_split",look:"casual",bg:"food",when:G=>absWeek(G)>=28/* v1.91.563: not only in year 1 — these three open the "grown" scenes later, and nobody had ever seen them */&&inCamp(G,"mali")&&inCamp(G,"rin"),steps:[
  {n:"nar",t:"練習後のムーガタ。テーブルは空の皿でいっぱい、伝票は腕の長さほどある"},
  {n:"mali",f:"happy",l:"casual",t:"割り勘ですよ～。一人三百四十二バーツ。マリ、もう計算しました"},
  {n:"rin",f:"pout",l:"casual",t:"不公平です。私は野菜と豚肉三切れ。マリはエビを二皿食べました。記録があります"},
  {n:"mali",f:"angry",l:"casual",t:"リン先輩、マリがエビ食べたのメモしてたんですか！？…じゃあマリも、リン先輩が氷だけのグラスを四杯頼んだってメモしてます。一杯三バーツ！"},
  {n:"nar",t:"テーブルが静まり返った。マリとリンがお金のことで本気で言い合うのを見るのは初めてだった"},
  {choice:[
   {t:"足りない分は自分が出すと話を打ち切る",fx:G=>{add(G,"mali","bond",1);add(G,"rin","bond",1);add(G,"mali","morale",-2);(G.flags=G.flags||{}).maliRinCold=1;},then:[
    {n:"mali",f:"sad",l:"casual",t:"…マネージャーに払ってほしいわけじゃないんです。一バーツだって無駄にしたくないだけで。今月、弟の学費がまだそろってないんです"},
    {n:"rin",f:"sad",l:"casual",t:"…学費のことは知りませんでした"},
    {n:"nar",t:"帰りの車で、マリとリンは別々の列に座った。もう誰もエビの話はしなかったが、ほかの話もしなかった"}]},
   {t:"マリとリンに、一緒に割り勘の計算方法を考えさせる",fx:G=>{add(G,"mali","bond",3);add(G,"rin","bond",3);add(G,"mali","morale",3);add(G,"rin","morale",3);},then:[
    {n:"nar",t:"十分後、マリは暗算で、リンはスプレッドシートで計算し、一バーツ単位まで答えが一致した"},
    {n:"rin",f:"happy",l:"casual",t:"…結果が一致しました。マリのほうが私より四秒速かったです"},
    {n:"mali",f:"happy",l:"casual",t:"それと、リン先輩はマリのエビ代もう払ってくれたんですよ～。返さなくていいです…マリ、お返しに氷だけのグラス四杯おごります！"}]}]}]},
 /* v1.91.439 (Man, 11 Dec): Mali — the school beauty who never believed she was that cute; strong, fierce, and scared people will hate that side. Knot: she snaps at bullies at the market and runs. Untied: "the angry one and the smiling one are both you" */
 {id:"mali_fierce",look:"casual",bg:"market_morning",when:G=>inCamp(G,"mali")&&G.week>=9&&hAt(G,"mali")>=6&&!!(G.seen&&G.seen.mali_flowers),steps:[
  {n:"nar",bg:"market_morning",t:"土曜の朝、マリは土曜クラスの子どもたちを連れて市場に果物を買いに来た。通路の脇に、あるおばあさんの花輪の露店が出ている"},
  {n:"nar",t:"若い男が三人、人をかき分けて通り過ぎた。一人が花輪の盆を払い落として笑い、ばあさんが通路で邪魔な商売してるからだと言った"},
  {n:"nar",t:"おばあさんは土で汚れた花輪を一つずつ拾い上げた。手が震えている"},
  {n:"mali",f:"angry",l:"casual",t:"そこで止まりなさい"},
  {n:"nar",t:"その声には語尾の柔らかさも笑顔もなかった。南部なまりが一文まるごとこぼれ出ていた"},
  {n:"mali",f:"angry",l:"casual",t:"一つ残らず拾って。それから踏みつぶした分の代金を払って。一つ二十バーツ、七つで百四十バーツ。一バーツも欠けちゃだめ"},
  {n:"nar",t:"男は言い返そうとしたが、マリと目が合うと黙りこみ、お金を盆に置いて足早に去っていった"},
  {n:"nar",t:"市場の一角が静まり返った。クラスの子どもたちはぽかんと口を開けている。マリが振り返ると、みんなが見ていた"},
  {n:"mali",f:"sad",l:"casual",t:"…ご、ごめんなさい。マリ、そんなつもりじゃ"},
  {n:"nar",t:"そして彼女は果物の袋をその場に置いたまま、早足で市場を出ていった"},
  {n:"nar",bg:"river",t:"あなたが追いかけると、マリは市場の裏の川べりに座り、服の裾を固く握りしめていた"},
  {n:"mali",f:"sad",l:"casual",t:"見ちゃいましたよね。ああいうマリ。子どものころ、弟をいじめた子を怒鳴ったことがあって。さっきみたいに教室中が静まって、それから一か月、誰もマリに話しかけてくれなかったんです"},
  {n:"mali",f:"sad",l:"casual",t:"だからマリはいつも笑ってるんです。笑ってれば好かれるから…言い寄ってくる人はいっぱいいました。でもみんな笑ってるマリが好きなだけ。笑ってないマリがどんなか、誰も知らないんです"},
  {choice:[
   {t:"さっき怒ってたのも君だし、笑ってるのも君だ。僕はどっちも好きだよ",fx:G=>{add(G,"mali","bond",4);add(G,"mali","trust",4);(G.flags=G.flags||{}).maliWhole=1;},then:[{n:"mali",f:"surprised",l:"casual",t:"…どっちもですか"},{n:"mali",f:"flustered",l:"casual",t:"マリ、選ばなくていいんですか。かわいいか、怖いか"},{n:"nar",bg:"market_morning",t:"市場に戻ると、花輪のおばあさんが一番きれいな花輪をマリに差し出し、お金を受け取ろうとしなかった。子どもたちが駆け寄ってきて、一人がマリ姉ちゃんは世界一かっこいいと言った"},{n:"mali",f:"happy",l:"casual",t:"…かっこいい？怖いじゃなくて？"}]},
   {t:"いつもの君らしくないね",fx:G=>{add(G,"mali","bond",1);add(G,"mali","morale",-2);(G.flags=G.flags||{}).maliFierceCold=1;},then:[{n:"mali",f:"happy",l:"casual",t:"そうですよね～。マリはあんなんじゃありません。忘れてくださいね～"},{n:"nar",t:"その笑顔は戻ってくるのが早すぎて、少しだけ大きすぎた"}]}]}]},
 {id:"mali_fierce2",look:"casual",bg:"food",when:G=>!!(G.flags&&G.flags.maliWhole)&&!!(G.seen&&G.seen.mali_fierce)&&inCamp(G,"mali")&&inCamp(G,"fah")&&pairAfter(G,"mali_fierce",2),steps:[
  {n:"nar",t:"皿の上の最後のソーセージに、ファーとマリが同時に手を伸ばした"},
  {n:"fah",f:"happy",l:"casual",t:"ファーの！"},
  {n:"mali",f:"angry",l:"casual",t:"ファー先輩、もう五本食べました。マリ数えてました。今すぐ置いてください"},
  {n:"nar",t:"ファーは本当にソーセージを置いた。テーブルが半秒静まり返った"},
  {n:"fah",f:"surprised",l:"casual",t:"…マリが怒った！？"},
  {n:"mali",f:"happy",l:"casual",t:"怒りました～。謝りもしません"},
  {n:"nar",t:"マリはソーセージを大きくかじり、あなたに向かって眉をくいっと上げてみせた"}]},
 {id:"mali_grown",look:"casual",bg:"camp",when:G=>inCamp(G,"mali")&&!!G.seen.mali_split&&kcLate(G,20),steps:[{inject:G=>MALI_GROWN(G,{})}]},

 /* v1.91.440 (Man, 11 Dec): Rin — scholarship honours kid, beaten and mocked as all brains and a weak body; she learned Muay Thai and stood up to them, and never told her parents. Knot: an old schoolmate at a weigh-in; untie: "you were never weak — they were rotten — strong, squared" */
 {id:"rin_scar",look:"train",bg:"backstage",when:G=>inCamp(G,"rin")&&G.week>=11&&hAt(G,"rin")>=10&&!!(G.seen&&G.seen.rin_flinch),steps:[
  {n:"nar",bg:"backstage",t:"計量前の舞台裏。スポンサー陣の中の身なりのいい女性が、リンの前で足を止めた"},
  {n:"npc",who:"昔の学校の女",t:"あら、奨学生のメガネちゃんじゃない！まだ勉強だけが取り柄？その体じゃ、一押しで倒れちゃうんじゃない？"},
  {n:"nar",t:"リンはじっと立ったまま、かばんのストラップを固く握り、それから平坦な声で話し始めた"},
  {n:"rin",f:"sad",l:"casual",bg:"train",t:"あと十二分で計量です。控室まで四十三歩あります…失礼します"},
  {n:"nar",t:"女は後ろで笑っていた。リンは一度も振り返らずに控室まで歩いた"},
  {n:"nar",bg:"rooftop",t:"その夜、ジムの屋上でリンを見つけた。黒い手帳は膝の上で閉じたまま。何も書いていない"},
  {n:"rin",f:"sad",l:"casual",t:"高校のとき、成績優秀の奨学金をもらっていました。毎学期一位で、それをよく思わない人たちがいたんです"},
  {n:"rin",f:"sad",l:"casual",t:"その人たちは校舎の裏で私を待ち伏せして、突き飛ばして、眼鏡を踏み割りました。そして今日と同じことを言ったんです。勉強だけが取り柄、その体じゃ一押しで倒れるって"},
  {n:"rin",f:"sad",l:"casual",t:"両親には、バスケで眼鏡が割れたと言いました。両親は今も知りません"},
  {n:"rin",f:"flustered",l:"casual",t:"それから私は、毎晩塾のあとに市場の裏の小さなジムへこっそりボクシングを習いに行きました。一年ちょっとして、またあの人たちに待ち伏せされて…そのときは倒れませんでした"},
  {n:"rin",f:"sad",l:"casual",t:"それ以来、弱いところを誰にも見せないようにしてきました。体は強くなきゃいけない、何もかも計算できなきゃいけない…なのに今日、たった一言で、私は校舎の裏のあの子に戻ってしまった"},
  {choice:[
   {t:"君は一度も弱くなかった。悪いのはあいつらだ。それに君が立ち上がって戦ったことが、君が強さの二乗だって証明してる",fx:G=>{add(G,"rin","bond",4);add(G,"rin","trust",4);(G.flags=G.flags||{}).rinStrong=1;},then:[{n:"rin",f:"surprised",l:"casual",t:"…二乗"},{n:"rin",f:"flustered",l:"casual",t:"この方程式、書こうと思ったこともありませんでした。間違った変数は私だとずっと思っていたので"},{n:"nar",t:"リンは黒い手帳を開き、最初のページに一行だけ書いて、あなたに見せた：強さ²、もう証明しなくていい"},{n:"rin",f:"happy",l:"casual",t:"明日またあの人に会ったら、私から声をかけます…声をかけるだけ。計算はしません"}]},
   {t:"あんな連中のことは忘れなよ。もう昔のことだ",fx:G=>{add(G,"rin","bond",1);add(G,"rin","morale",-2);(G.flags=G.flags||{}).rinScarCold=1;},then:[{n:"rin",f:"sad",l:"casual",t:"…はい。もうとっくに忘れました"},{n:"nar",t:"でもその夜、分析室の明かりは朝三時までついていた"}]}]}]},
 {id:"rin_kidgame",look:"casual",bg:"camp",when:G=>absWeek(G)>=34&&inCamp(G,"rin"),steps:[
  {n:"nar",t:"土曜クラスのあと、リンはクラスで一番小さな女の子とチェッカーをしていた"},
  {n:"rin",f:"happy",l:"casual",t:"五局目です。私の五対〇。あなたはマリみたいに運任せで駒を動かしますね"},
  {n:"nar",t:"女の子は口をへの字にして涙ぐんでいる。リンはそれでも六局目の駒を真剣に並べていた"},
  {n:"rin",f:"pout",l:"casual",t:"私がわざと負けたら、この子は間違ったことを学びます。ゲームはゲームです"},
  {choice:[
   {t:"リン、勝つ代わりに教えてあげたら？",fx:G=>{add(G,"rin","bond",4);add(G,"rin","trust",3);},then:[
    {n:"rin",f:"surprised",l:"casual",t:"…教える、ですか"},
    {n:"nar",t:"六局目、リンは一手ずつどこに動かせばいいか女の子に耳打ちした。女の子は勝ち、リンに飛びついて眼鏡がずれるほど抱きついた"},
    {n:"rin",f:"flustered",l:"casual",t:"負けたのに、五連勝したときより気分がいいです…このデータは長いこと考えないと"}]},
   {t:"そのままリンにやらせる。ゲームはゲームだ",fx:G=>{add(G,"rin","morale",-3);(G.flags=G.flags||{}).rinKidGone=1;},then:[
    {n:"nar",t:"リンは六局目も勝ち、女の子は泣いてカティのところへ走っていった"},
    {n:"kati",f:"angry",l:"casual",t:"リン先輩！その子まだ七歳ですよ！"},
    {n:"nar",t:"次の土曜、その子はクラスに来なかった。お母さんはカティに、娘がもう来たくないと言っていると伝えた"},
    {n:"rin",f:"sad",l:"casual",t:"…六局勝って、生徒を一人失いました"}]}]}]},
 {id:"rin_grown",look:"casual",bg:"kitchen",when:G=>inCamp(G,"rin")&&!!G.seen.rin_kidgame&&kcLate(G,30),steps:[{inject:G=>RIN_GROWN(G,{})}]},

 /* v1.91.442 (Man, 11 Dec): Ploy — the all-sports "genius" who actually worked for it; good at everything until it felt empty, chose Muay Thai because the ring makes her heart race; chill underneath, cares from a distance, and the one who makes the first move */
 {id:"ploy_genius",look:"train",bg:"camp",when:G=>inCamp(G,"ploy")&&!!(G.seen&&G.seen.ploy_quiet)&&absWeek(G)>=(((G.flags||{}).ployJoinedAbs)??-99)+6&&hAt(G,"ploy")>=6,steps:[
  {n:"nar",bg:"camp",t:"金曜の夕方、プロイが後輩たちのスパーを十ラウンド見終えたあと、練習生が二人、サンドバッグの陰で息を切らして座っていた。あなたとプロイが柱の陰に立っていることに気づいていない"},
  {n:"npc",who:"ジムの練習生",t:"プロイ先輩みたいに練習なんてできるわけないじゃん。あの人は天才だもん。生まれつきできるんだよ"},
  {n:"npc",who:"ジムの練習生",t:"だよな。俺たちがいくら練習したって、ああはなれないよ"},
  {n:"nar",t:"プロイは何も言わず、タオルを肩にかけて畑のほうへ歩いていった"},
  {n:"nar",t:"追いかけると、プロイは今朝水をやったばかりの唐辛子にまた水をやっていた"},
  {n:"ploy",f:"happy",l:"casual",t:"怒ってないよ。あの子たちの言うことは半分正しい。私は覚えるのが本当に早いし、体の成長も早かった"},
  {n:"ploy",f:"sad",l:"casual",t:"でも残りの半分は、五歳から毎朝五時に起きて、十歳で吐くまで坂道を走ってたってこと。その半分は誰も見てない"},
  {n:"ploy",f:"sad",l:"casual",t:"それに、何でもできちゃうと、空っぽに感じたこともあった。本当に好きなものがあるのか、ただできるだけなのか、わからなくて"},
  {n:"ploy",f:"flustered",l:"casual",t:"ムエタイだけが、リングに上がると胸が高鳴るの。最初の試合から今日まで…だから私はこれを選んだ"},
  {choice:[
   {t:"僕はあいつらが見てない半分を見てるよ。毎朝五時",fx:G=>{add(G,"ploy","bond",3);add(G,"ploy","trust",3);(G.flags=G.flags||{}).ployEffort=1;},then:[{n:"ploy",f:"surprised",l:"casual",t:"…あなたも数えてたの"},{n:"ploy",f:"happy",l:"casual",t:"じゃあ明日、あの二人を朝五時に起こして、その半分を自分の目で見せてあげる"},{n:"nar",t:"翌朝、二人の練習生はプロイについて息が切れるまで坂道を走り、もう誰も「天才」とは言わなくなった"}]},
   {t:"あの子たちにああいうことを言うのをやめさせようか",fx:G=>add(G,"ploy","bond",2),then:[{n:"ploy",f:"happy",l:"casual",t:"いいよ。思わせておけば。自分でわかってればそれでいい"},{n:"nar",t:"プロイは唐辛子の水やりに戻った。口の端が少しだけ上がっていた"}]}]}]},
 {id:"ploy_move",look:"casual",bg:"night",when:G=>inCamp(G,"ploy")&&!!(G.seen&&G.seen.ploy_genius)&&hAt(G,"ploy")>=12&&(!lovList(G).length||isLov(G,"ploy")),steps:[
  {n:"nar",bg:"night",t:"夜十時、あなたはまだ事務室で帳簿をつけていた。プロイはドアを二回ノックし、返事を待たずに入ってきて、ノートパソコンの横に温かいミルクを置いた"},
  {n:"ploy",f:"happy",l:"casual",t:"この部屋、毎晩遅くまで明かりがついてる。数えたよ。十二晩連続"},
  {n:"ploy",f:"happy",l:"casual",t:"あなたはジムのみんなの面倒を見てる…じゃあ、あなたの面倒は誰が見てるの"},
  {n:"nar",t:"彼女は椅子を引き寄せて隣に座った。いつもより近い。首をかしげて、じっとあなたを見ている"},
  {n:"ploy",f:"happy",l:"casual",t:"なんで目をそらすの。顔も赤いよ。ただ聞いただけなのに"},
  {choice:[
   {t:"だって、こんなに近くに座るから",fx:G=>add(G,"ploy","bond",3),then:[{n:"ploy",f:"happy",l:"casual",t:"ああ、近すぎた？"},{n:"nar",t:"彼女は一センチも離れなかった"},{n:"ploy",f:"happy",l:"casual",t:"先にミルクを飲みきって。それから、私がここに座り続けていいか言って"}]},
   {t:"顔なんて赤くない",fx:G=>add(G,"ploy","bond",2),then:[{n:"ploy",f:"happy",l:"casual",t:"じゃあ、私の顔を見て言ってみて"},{n:"nar",t:"あなたは三秒見つめていられた。プロイが小さく笑った。彼女がそんなふうに笑うのを聞いたのは初めてだった"},{n:"ploy",f:"happy",l:"casual",t:"三秒…そのうち五秒に増やそう"}]}]},
  {n:"nar",t:"部屋を出る前、プロイはノートパソコンを閉じ、帳簿は待てるから寝なさいと言った"}]},
 {id:"ploy_alone",look:"train",bg:"camp",when:G=>inCamp(G,"ploy")&&absWeek(G)>=(((G.flags||{}).ployJoinedAbs)??-99)+14,steps:[
  {n:"nar",t:"雨がやんだばかり。ジムの裏の畑は半分水に浸かっていた。プロイは朝五時から一人で排水溝を掘っている"},
  {n:"nar",t:"カティ、マリ、ファーが鍬を持って畑の脇で待っていたが、プロイはみんなに練習へ行けと言った"},
  {n:"ploy",f:"angry",l:"train",t:"私一人でできる。私の畑だから。みんなは試合が近いでしょ"},
  {n:"nar",t:"プロイの手の鍬が宙で止まった。片手で腰を押さえ、何でもないふりをしている"},
  {choice:[
   {t:"もう一本鍬を取って、彼女の隣で掘り始める",fx:G=>{add(G,"ploy","bond",5);add(G,"ploy","trust",4);const f=G.F.ploy;f.fatigue=Math.min(100,f.fatigue+4);},then:[
    {n:"ploy",f:"pout",l:"casual",t:"…一人でできるって言ったのに"},
    {n:"nar",t:"でも彼女はもう誰も追い払わなかった。一人また一人と掘りに加わり、ファーが一番速く、マリは歌いながら掘った。排水溝は昼前に完成した"},
    {n:"ploy",f:"flustered",l:"casual",t:"…みんなでやると、思ったより早いね"}]},
   {t:"プロイに腰を休めるよう命じ、畑は自分が見ると言う",fx:G=>{add(G,"ploy","bond",1);const f=G.F.ploy;f.fatigue=Math.max(0,f.fatigue-8);add(G,"ploy","morale",-3);(G.flags=G.flags||{}).ployProud=1;},then:[
    {n:"ploy",f:"angry",l:"casual",t:"…あなた、野菜育てられるの"},
    {n:"nar",t:"二日後、あなたの空芯菜が三本しおれた。プロイはまだ腰をまっすぐにして歩けないのに、自分で水やりに戻ってきた"},
    {n:"nar",t:"その週ずっと、プロイはあなたには「うん」としか答えなかったが、空芯菜には毎朝話しかけていた"}]}]}]},
 {id:"ploy_grown",look:"casual",bg:"night",when:G=>{const j=(G.flags||{}).ployJoinedAbs;return inCamp(G,"ploy")&&!!G.seen.ploy_alone&&j!=null&&absWeek(G)>=j+(G.region?80:40);},steps:[{inject:G=>PLOY_GROWN(G,{})}]},

 /* v1.91.441 (Man, 11 Dec): Fah — confidence covering sadness; boys look away; her eighth-grade crush called her scary. Untie: "you're already cute, I've always known" */
 {id:"fah_cute",look:"casual",bg:"food",when:G=>inCamp(G,"fah")&&!!(G.seen&&G.seen.fah_hood)&&absWeek(G)>=(((G.flags||{}).fahJoinedAbs)??-99)+8&&hAt(G,"fah")>=12&&!!((G.chatSeen||{}).fah||[]).includes("f_dad"),steps:[
  {n:"nar",bg:"food",t:"ファーはあなたを道端のムーガタ屋に引っぱっていった。店のおばさんはファーの顔を見るなりおたまを置いて駆け寄り、抱きしめた"},
  {n:"npc",who:"ムーガタ屋のおばさん",t:"ファーちゃん！すっかり娘さんになって！子どものころここで皿洗いしてくれてたよね、おばさんの腰くらいの背でさ。今日はおばさんのおごりだよ！"},
  {n:"nar",t:"隣のテーブルからも声がかかる。氷売りも、向かいの酒屋のお兄さんも、みんなファーを知っていた"},
  {n:"nar",t:"そこへ男が一人、恋人と入ってきた。ファーを見るなり固まり、目をそらして、一番遠いテーブルに移らせてくれと頼んだ"},
  {n:"fah",f:"happy",l:"casual",t:"おばさん！豚肉あと三皿！今日はファーが店をつぶすくらい食べるから！"},
  {n:"nar",t:"ファーはその夜ずっと大声で笑っていた。いつもよりも大きな声で"},
  {n:"nar",bg:"river_night",t:"帰り道、ピン川沿いを歩きながら、ファーは長いこと黙っていた"},
  {n:"fah",f:"sad",l:"casual",t:"見た？あいつ、ファーから目をそらした。男なんてほとんどみんなああだよ"},
  {n:"fah",f:"sad",l:"casual",t:"中二のとき、ファーあいつのこと好きだったの。手紙を書いて告白した。返事は一行だけ。ファーは怖いって"},
  {n:"fah",f:"sad",l:"casual",t:"その年、ファーはバイク乗りの不良グループにつきまとわれてた友達を助けに入って、袋叩きにされて頭を七針縫ったの。それからファーはムエタイを習い始めた"},
  {n:"fah",f:"angry",l:"casual",t:"もう二度と誰にもあんなふうに傷つけさせないって自分に誓った…そしたら、誰もファーの顔をまともに見なくなった"},
  {n:"fah",f:"sad",l:"casual",t:"ときどき自分に聞いちゃうんだ。なんでこんな人生に生まれてきたんだろうって"},
  {n:"fah",f:"flustered",l:"casual",t:"ファーだって、かわいくなりたいよ。好きな人には優しくできる女の子になりたい…でも、どうしろっていうの"},
  {choice:[
   {t:"君はもうかわいいよ。君がかわいい人だって、僕はずっと知ってた",fx:G=>{add(G,"fah","bond",4);add(G,"fah","trust",4);(G.flags=G.flags||{}).fahCute=1;},then:[{n:"fah",f:"surprised",l:"casual",t:"…は？"},{n:"fah",f:"flustered",l:"casual",t:"な、何言ってんのあんた！…もう一回言ってくれる？聞き取れなかった"},{n:"nar",t:"ファーはあなたの腕にくっつくように歩き、ジムの前まで何も言わなかった"},{n:"fah",f:"happy",l:"casual",t:"ファー泣いてないからね。川風が強いだけ"}]},
   {t:"君みたいな虎を、誰がまともに見られるっていうんだ",fx:G=>{add(G,"fah","bond",1);add(G,"fah","morale",-2);(G.flags=G.flags||{}).fahCuteCold=1;},then:[{n:"fah",f:"happy",l:"casual",t:"…だよね！ファーは虎だもんね！"},{n:"nar",t:"彼女は大声で笑ったが、帰り道ずっとあなたのほうを見なかった"}]}]}]},
 {id:"fah_jo",look:"casual",bg:"camp",when:G=>inCamp(G,"fah")&&absWeek(G)>=(((G.flags||{}).fahJoinedAbs)??-99)+10,steps:[
  {n:"nar",show:[{id:"npc:jo"}],t:"タトゥー屋のジョー兄さんが、ファーが店に忘れていったデザイン帳を持ってジムに立ち寄った"},
  {n:"npc",who:"ジョー兄さん",t:"みんな見てよ、ファーの虎のデザイン。俺のよりうまいんだ。店の前に貼らせてもらおうと思って"},
  {n:"fah",f:"angry",l:"casual",t:"誰が見せていいって言ったの！ジョー兄さん、余計なことしないで！ファー上手に描けてないし！返して！"},
  {n:"nar",t:"ジョー兄さんは笑顔のまま固まり、黙って帳面をテーブルに戻すと、バイクのほうへ歩いていった"},
  {choice:[
   {t:"一緒にジョー兄さんを追いかけよう。ファーはそういうつもりじゃなかったんだ",fx:G=>{add(G,"fah","bond",5);add(G,"fah","trust",4);},then:[
    {n:"fah",f:"flustered",l:"casual",t:"…だって恥ずかしかったんだもん！みんな見てたし！"},
    {n:"nar",t:"ファーは門のところで追いつき、両手で帳面をジョー兄さんに差し出した"},
    {n:"fah",f:"flustered",l:"casual",t:"…貼ってもいいよ。三十番目のデザイン。でもファーの名前は書いちゃだめだからね！"},
    {n:"npc",who:"ジョー兄さん",t:"「チェンマイ一口の悪いアーティストのデザイン」って書いとけばいいから"}]},
   {t:"ファーが落ち着いてから、自分で謝りに行かせる",fx:G=>{add(G,"fah","morale",-3);(G.flags=G.flags||{}).fahJoCold=1;},then:[
    {n:"nar",t:"三日後、ファーはタトゥー屋に寄り、一言も言わずにジョー兄さんのバイクをただで直した"},
    {n:"nar",t:"ジョー兄さんはバイクを受け取り、ありがとうとだけ言った。虎のデザインのために空けてあった店の前の壁は、空いたままだった"},
    {n:"fah",f:"pout",l:"casual",t:"別に貼ってほしくなかったし"}]}]}]},
 {id:"fah_grown",look:"casual",bg:"night",when:G=>{const j=(G.flags||{}).fahJoinedAbs,F=G.region&&G.region.final;return inCamp(G,"fah")&&!!G.seen.fah_jo&&((F&&F.won&&absWeek(G)>(F.wonAbs||0))||(j!=null&&absWeek(G)>=j+(G.region?80:40)));},steps:[
  {n:"nar",t:"嵐の夜、ジムが停電し、みんな練習場に集まって座っていた。ファーは輪の真ん中で、懐中電灯の明かりの下、虎の絵を描いていた"},
  {n:"nar",t:"どこか近くに雷が落ち、みんなびくっとした。カティはマリの腕をつかんだが、ファーのペンは止まらなかった"},
  {inject:G=>G.region&&G.region.warm&&G.region.warm.fah_storm?[{n:"nar",t:"遠征先の嵐の夜みたいに、枕を抱えて誰かの横に潜りこむ必要は、もうなかった"}]:[]},
  {n:"kati",f:"surprised",l:"casual",t:"ファー、もう怖くないの？"},
  {n:"fah",f:"pout",l:"casual",t:"怖いよ！…描いてるの見えないの？揺らさないで"},
  {n:"fah",f:"flustered",l:"casual",t:"大きな虎を、小さな虎が六匹囲んでる…六匹目には縞がない。あんたは虎じゃないから。別に深い意味はないからね！"},
  {inject:G=>{if(!(G.flags&&G.flags.fahCuteCold))return [];G.flags.fahCuteCold=0;G.flags.fahCute=1;return [
   {n:"fah",f:"flustered",l:"casual",t:"あんた…ムーガタ屋の夜、ファーまた笑ってごまかした。本当はあんたに別のこと言ってほしかったのに"},
   {n:"nar",t:"あなたは、彼女はもうかわいいし、ずっとそう知っていたと伝えた。ファーは半秒ペンを止めた"},
   {n:"fah",f:"happy",l:"casual",t:"…何か月も遅いよ。でも、聞いたってことにしてあげる"}];}},
  {inject:G=>{if(!(G.flags&&G.flags.fahJoCold))return [];G.flags.fahJoCold=0;return [
   {n:"fah",f:"flustered",l:"casual",t:"…このデザイン、ジョー兄さんに渡して店の前に貼ってもらう。ファーの名前入りで"},
   {n:"nar",t:"三日後、タトゥー屋の前の空いていた壁に六匹の虎のデザインが貼られた。右下の隅に小さく「ファー」と書いてある"}];}},
  {choice:[
   {t:"このデザインを、タトゥー屋の最初のデザインとして取っておいて",fx:G=>{add(G,"fah","bond",5);add(G,"fah","trust",4);},then:[{n:"fah",f:"happy",l:"casual",t:"予約したんだから心変わり禁止！ファーの店の最初のデザインは、うちのジムのものだよ"}]},
   {t:"懐中電灯をもう一本渡す",fx:G=>{add(G,"fah","bond",3);add(G,"fah","morale",5);},then:[{n:"fah",f:"happy",l:"casual",t:"ありがと。これでしっぽにちゃんと色が塗れる"}]}]}]}
);

/* v1.91.428 (Man: "fill every thin pair"): Mali × Ploy had no story scene of their own, Rin × Fah and Mali × Fah only gags.
   One quiet scene per pair, built on their everyday side (Ploy's hidden romance novel + Mali's TV drama, Ploy's garden + Mali's house for her mother,
   Fah's motorbike + Rin's burnt eggs, Mali's late father + Fah's parents who never came back). Each waits a few weeks after the last one. */
const pairAfter=(G,id,w)=>!!G.seen[id]&&gameWeek(G)-((G.seenAbs||{})[id]||0)>=w;
const sinceJoin=(G,id,w)=>{const a=(G.flags||{})[id+"JoinedAbs"],b=(G.seenAbs||{})[id+"_join"],t=a!=null?a:b!=null?b:-999;return gameWeek(G)-t>=w;};
EVENTS.push(
 {id:"mp_novel",look:"casual",bg:"night",when:G=>inCamp(G,"mali")&&inCamp(G,"ploy")&&sinceJoin(G,"ploy",3),steps:[
  {n:"nar",t:"金曜の夜、ニュースのあとのドラマは、主人公が最終列車を追いかける回だった。マリはテレビの前で枕を抱えて座っていた"},
  {n:"nar",t:"後ろのソファから鼻をすする音がする。プロイがムエタイ雑誌を持って座っていたが、雑誌は逆さまだった"},
  {n:"mali",f:"surprised",l:"casual",t:"プロイ先輩…泣いてるんですか！？"},
  {n:"ploy",f:"flustered",l:"casual",t:"…目にほこりが入った"},
  {n:"nar",t:"雑誌が膝から滑り落ち、中に隠してあったピンクの表紙の小さな小説が出てきた。テレビのドラマと同じタイトルだ"},
  {n:"mali",f:"happy",l:"casual",t:"このドラマ、この小説が原作なんですよね～。マリ、三週間ずっと結末が気になってたんです！"},
  {n:"ploy",f:"pout",l:"casual",t:"…もう読み終わった。でも教えない。自分で見て"},
  {n:"mali",f:"happy",l:"casual",t:"じゃあ来週の金曜、一緒に見ましょうね。マリ、大きいティッシュ箱買ってきます～。十二バーツ引きなんです"},
  {choice:[
   {t:"黙って一緒に最終回を見る",fx:G=>{add(G,"mali","bond",2);add(G,"ploy","bond",3);add(G,"ploy","morale",4);},then:[
    {n:"nar",t:"ドラマが終わるまで誰も何も言わず、ソファの両側から交互にティッシュを引く音だけがしていた"},
    {n:"ploy",f:"happy",l:"casual",t:"…来週の金曜、夜八時ちょうど。遅れないで"}]},
   {t:"ファーには言わないと約束する",fx:G=>{add(G,"ploy","trust",4);add(G,"mali","bond",2);},then:[
    {n:"mali",f:"happy",l:"casual",t:"金曜の秘密クラブです～。メンバーは三人、四人目は禁止！"},
    {n:"ploy",f:"flustered",l:"casual",t:"…なんであなたまでメンバーなの"}]}]}]},

 {id:"mp_backfoot",look:"train",bg:"camp",when:G=>inCamp(G,"mali")&&inCamp(G,"ploy")&&pairAfter(G,"mp_novel",5),steps:[
  {n:"nar",t:"マリはミットを全力で蹴り、四回目もよろけて前につんのめった。毎回、後ろ足が床から浮いている"},
  {n:"mali",f:"pout",l:"train",t:"また！マリ、すっごく力入れてるのに、力がどこかに消えちゃうんです～"},
  {n:"ploy",f:"happy",l:"train",t:"後ろ足が地面についてないから、力の出どころがないの。ちょっと来て"},
  {n:"nar",t:"プロイはマリをジムの裏の畑に連れていき、唐辛子の苗を一本手渡した"},
  {n:"ploy",f:"happy",l:"casual",t:"植えてみて。浅く植えたら、一回水をやっただけで倒れる。深く植えれば、どんな強い風でも立っていられる"},
  {n:"mali",f:"flustered",l:"casual",t:"家の柱みたいですね。チャイヤーの大工さんがお母さんに、柱は一メートル半埋めなきゃって言ってました。マリ、柱四本分の工事代、もう払ったんです"},
  {n:"ploy",f:"happy",l:"casual",t:"じゃあ、あなたの後ろ足は五本目の柱だね"},
  {n:"nar",t:"その夕方、マリはミットをあと二十回蹴り、よろけたのは一回だけだった。そして畑でまっすぐ立っている唐辛子を指さした"},
  {n:"mali",f:"happy",l:"casual",t:"プロイ先輩、あの苗はマリのですからね。誰も摘んじゃだめ！実がなったら、お母さんに送るんです～"},
  {choice:[
   {t:"息の合った師弟だねとほめる",fx:G=>{add(G,"mali","bond",2);add(G,"ploy","bond",2);add(G,"mali","morale",4);},then:[
    {n:"ploy",f:"flustered",l:"casual",t:"…私は先生じゃない。誰かが同じところで何度も転ぶのを見たくないだけ"}]},
   {t:"いつから野菜を育て始めたのかプロイに聞く",fx:G=>{add(G,"ploy","bond",4);add(G,"ploy","trust",2);},then:[
    {n:"ploy",f:"sad",l:"casual",t:"初めて膝をけがしたとき。三か月練習できなくて、代わりに毎朝起きて苗を植えてた"},
    {n:"ploy",f:"happy",l:"casual",t:"…植物は、いつ戦いに戻るのかって一度も聞いてこなかった"}]}]}]},

 {id:"rf_bike",look:"casual",bg:"camp",when:G=>inCamp(G,"rin")&&inCamp(G,"fah")&&sinceJoin(G,"fah",4),steps:[
  {n:"nar",t:"日曜の朝、ファーのバイクのエンジンがかからない。ファーはバイクの横にしゃがみこみ、リンがクリップボードを持って隣に立っていた"},
  {n:"rin",f:"happy",l:"casual",t:"記録してあります。今週ファーはキックスタートを四十七回して、かかったのは九回。成功率十九パーセントです"},
  {n:"fah",f:"pout",l:"casual",t:"リン先輩は数えなくていいの！ドライバー持っててくれればいいから！"},
  {n:"nar",t:"ファーはエンジンに耳を寄せ、アクセルを少しずつひねり、マニュアルも開かずに一本のパイプを指さした"},
  {n:"fah",f:"happy",l:"casual",t:"ここ！変なヒューって音がする。空気漏れ。おばあちゃんが、バイクも人と同じだって。まず音を聞いて、それから直すの"},
  {n:"rin",f:"surprised",l:"casual",t:"…ファーは何も測っていませんよね"},
  {n:"fah",f:"happy",l:"casual",t:"測らなくていいの！聞くの！"},
  {n:"rin",f:"flustered",l:"casual",t:"デーンおばさんも同じことを言います。料理は味見するもので、はかるものじゃないって…私のカイジャオ、もう十四個焦がしました"},
  {n:"fah",f:"happy",l:"casual",t:"じゃあ明日、ファーとカイジャオ作ろう。油の音の聞き方教えてあげる！その代わり、リン先輩はファーのバイク点検表を作って。ファー、いつもオイル交換忘れちゃうから"},
  {choice:[
   {t:"カイジャオの審査員をやらせてほしいと言う",fx:G=>{add(G,"rin","bond",3);add(G,"fah","bond",3);add(G,"rin","morale",4);},then:[
    {n:"nar",t:"翌日、リンの十五個目のカイジャオは全体がきれいな黄色に焼けた。ファーは平らげて、おかわりを頼んだ"},
    {n:"rin",f:"happy",l:"casual",t:"記録しました…油の準備ができたときの音は、小雨が降る音に似ています"}]},
   {t:"リンにもキックスタートを試させる",fx:G=>{add(G,"rin","morale",5);add(G,"fah","bond",2);},then:[
    {n:"nar",t:"リンが一回蹴っただけでエンジンがかかり、彼女はしばらく固まっていた"},
    {n:"fah",f:"angry",l:"casual",t:"ずるい！！ファーは四十七回蹴ってきたんだよ！"},
    {n:"rin",f:"happy",l:"casual",t:"私の成功率は百パーセントです。もう二回目は蹴りません。この数字をずっときれいなままにしておきたいので"}]}]}]},

 {id:"mf_drama",look:"casual",bg:"night",when:G=>inCamp(G,"mali")&&inCamp(G,"fah")&&sinceJoin(G,"fah",8),steps:[
  {n:"nar",t:"雨の夜、ニュースのあとのドラマは、ヒロインの父親が病院で亡くなる回だった。マリはテレビの前で一人、枕を抱えて座っていた"},
  {n:"nar",t:"ファーは水を取りに来たと言って三回通りかかり、四回目にソファの端に腰を下ろした"},
  {n:"fah",f:"pout",l:"casual",t:"こんな悲しいドラマ、なんで見るの！見たら泣いちゃうじゃん！"},
  {n:"mali",f:"sad",l:"casual",t:"マリのお父さんも、こんなふうに逝ったんです。マリが十四のとき。プラチアットを結んでくれたのに、マリが勝つところは見られなくて"},
  {n:"nar",t:"ファーは黙りこみ、それから虎柄の毛布を引き寄せてマリに半分かけてあげた"},
  {n:"fah",f:"sad",l:"casual",t:"ファーのお父さんはもういない。お母さんは生きてるけど、嵐の夜に出ていったきり帰ってこない。ファーはお母さんのことを恋しく思えないの。思い出すと、いつも腹が立つから"},
  {n:"fah",f:"sad",l:"casual",t:"ときどき、マリみたいに怒らずにお父さんを恋しく思える人がうらやましくなる"},
  {n:"fah",f:"flustered",l:"casual",t:"待って！ファー、ひどいこと言った！マリのお父さんがいなくてよかったって意味じゃないからね！"},
  {n:"mali",f:"happy",l:"casual",t:"わかってますよ～。じゃあマリのお父さん、半分ファー先輩にも恋しく思ってもらいますね。お父さん、まっすぐ物を言う人が好きだったから、絶対ファー先輩のこと気に入ります"},
  {n:"nar",t:"ドラマはとっくに終わっていたが、二人はまだ一枚の毛布にくるまって、洗剤のCMを最後まで見ていた"},
  {choice:[
   {t:"ホットココアを二杯いれて持っていく",fx:G=>{add(G,"mali","bond",3);add(G,"fah","bond",3);},then:[
    {n:"fah",f:"happy",l:"casual",t:"ファーのにはマシュマロ入れてね！マリのにも！"}]},
   {t:"いつか三人でファーのおばあちゃんに会いに行こうと誘う",fx:G=>{add(G,"fah","trust",4);add(G,"mali","bond",2);add(G,"fah","morale",4);},then:[
    {n:"fah",f:"surprised",l:"casual",t:"おばあちゃん絶対喜ぶよ！ファーが女の子の友達を家に連れてきたことないって、いつもぼやいてるもん"},
    {n:"mali",f:"happy",l:"casual",t:"マリ、カノムチーンとゲーンタイプラーを作っておばあちゃんに持っていきますね～。おばあちゃん、辛いの大丈夫ですか"},
    {n:"fah",f:"happy",l:"casual",t:"おばあちゃん、ファーより辛いの強いよ！"}]}]}]}
);

/* v1.91.446 (Man: "more ways back, please, sometimes I pick wrong and it's sad"): every bad choice in a knot scene now gets a second
   chance at camp a few weeks later, on top of the fix in her growth scene. Both choices here mend it. */
EVENTS.push(
 {id:"kati_nun2",look:"casual",bg:"market",pri:2,when:G=>inCamp(G,"kati")&&!!(G.flags&&G.flags.nunCold)&&pairAfter(G,"kati_nun_cart",5),steps:[
  {n:"nar",t:"日曜の朝、カティは朝市を三回往復した。毎回、ヌンのコーヒー屋台からちょうど十歩のところで立ち止まる"},
  {n:"kati",f:"sad",l:"casual",t:"ヌン、まだわたしのことティーって呼んでくれないんです。他人みたいに「カティ」ってフルネームで"},
  {n:"nar",t:"カティがあなたのほうを振り向いた",choice:[{t:"「一緒に行こう。今日最初の一杯を買いに」",fx:G=>{(G.flags=G.flags||{}).nunCold=0;add(G,"kati","bond",2);},then:[{n:"nar",show:[{id:"npc:nun_cool"}],t:"カティは震える声で注文した。「アイスラテ一つ…それと、ごめんなさいを一つ」。ヌンはしばらく黙ってから、マジックでカップに名前を書いた"},{n:"kati",f:"happy",l:"casual",show:[{id:"npc:nun"}],t:"…「ティー」って書いてあります、マネージャー。ティーって！"}]},{t:"「ヌンが君にしてくれたみたいに、ヌンの店の応援ボードを作ろう」",fx:G=>{(G.flags=G.flags||{}).nunCold=0;add(G,"kati","bond",2);},then:[{n:"nar",show:[{id:"npc:nun"}],t:"カティは自分の手でボードを書いた。わざとかどうか、一語だけつづりを間違えて。ヌンはカップを置かなきゃいけないほど笑った"},{n:"kati",f:"happy",l:"casual",t:"ヌン、「こんなつづり間違い、絶対ティーだ」って言ってくれました"}]}]}]},
 {id:"mali_rin2",look:"casual",bg:"kitchen",pri:2,when:G=>inCamp(G,"mali")&&inCamp(G,"rin")&&!!(G.flags&&G.flags.maliRinCold)&&pairAfter(G,"mali_split",5),steps:[
  {n:"nar",t:"夜遅く、マリは台所で一人カノムクロックを焼いていた。二皿作って、一皿はリンの好きなネギ抜き"},
  {n:"mali",f:"sad",l:"casual",t:"ムーガタのことがあってから、マリ、リン先輩とちゃんと話せてないんです…どう切り出したらいいかわからなくて"},
  {n:"nar",t:"マリはネギ抜きの皿を見つめている",choice:[{t:"「一緒に持っていこうか」",fx:G=>{(G.flags=G.flags||{}).maliRinCold=0;add(G,"mali","bond",2);add(G,"rin","bond",2);},then:[{n:"rin",f:"surprised",l:"casual",t:"…ネギ抜き。マリ、覚えててくれたんですか"},{n:"mali",f:"happy",l:"casual",t:"覚えてますよ～。それと、ケチってごめんなさい。弟の学費のこと、マリ正直に言うべきでした"}]},{t:"「メモを書いて皿に貼っておくのもいいよ」",fx:G=>{(G.flags=G.flags||{}).maliRinCold=0;add(G,"mali","bond",2);add(G,"rin","bond",1);},then:[{n:"nar",t:"朝になると、マリのメモはなくなり、新しい紙が貼られていた。費用の分担表で、マリの欄には「無料」と書いてある"},{n:"mali",f:"happy",l:"casual",t:"リン先輩、表で謝ってきました～"}]}]}]},
 {id:"mali_fierce3",look:"casual",bg:"camp",pri:2,when:G=>inCamp(G,"mali")&&!!(G.flags&&G.flags.maliFierceCold)&&pairAfter(G,"mali_fierce",4),steps:[
  {n:"nar",t:"ファーが目の前で最後のソーセージを取った。マリは考える前に硬い声で言っていた。「ファー先輩、置いてください」"},
  {n:"mali",f:"flustered",l:"casual",t:"…ご、ごめんなさい。そんなつもりじゃ。いつものマリはこんなんじゃないんです"},
  {n:"nar",t:"マリはうつむき、あの日のようにあなたが何か言うのを待っている",choice:[{t:"「謝らなくていい。あの日は僕が間違ってた。怒るのも君だ」",fx:G=>{(G.flags=G.flags||{}).maliFierceCold=0;G.flags.maliWhole=1;add(G,"mali","bond",3);},then:[{n:"mali",f:"surprised",l:"casual",t:"…マネージャー、覚えててくれたんですか"},{n:"fah",f:"pout",l:"casual",t:"ファー、置いたよ！本当に怒った！"},{n:"mali",f:"happy",l:"casual",t:"怒りました～。謝りもしません"}]},{t:"ファーの手からソーセージを取って、マリに渡す",fx:G=>{(G.flags=G.flags||{}).maliFierceCold=0;G.flags.maliWhole=1;add(G,"mali","bond",3);},then:[{n:"mali",f:"flustered",l:"casual",t:"…マネージャー、怒ってるマリの味方もしてくれるんですね"},{n:"mali",f:"happy",l:"casual",t:"じゃあこれから、マリもっとたくさん怒ってみせますね～"}]}]}]},
 {id:"rin_scar2",look:"casual",bg:"night",pri:2,when:G=>inCamp(G,"rin")&&!!(G.flags&&G.flags.rinScarCold)&&pairAfter(G,"rin_scar",4),steps:[
  {n:"nar",t:"深夜二時、分析室の明かりはまだついていた。リンは十九歳でKOされた自分の動画を繰り返し見ていた。黒い手帳は白紙のページが開いたままだ"},
  {n:"rin",f:"sad",l:"casual",t:"あの日、あなたは忘れろと言いました。試しました…忘れられません"},
  {n:"nar",t:"リンは振り向かない",choice:[{t:"「僕が間違ってた。君は一度も弱くなかった。悪いのはあいつらだ。君が立ち上がって戦ったこと、それが強さの二乗だ」",fx:G=>{(G.flags=G.flags||{}).rinScarCold=0;G.flags.rinStrong=1;add(G,"rin","bond",3);},then:[{n:"nar",t:"リンはペンを取り、黒い手帳の最初のページに「強さ²、もう証明しなくていい」と書いて、動画を閉じた"},{n:"rin",f:"flustered",l:"casual",t:"…計算はしていません。でも信じます"}]},{t:"画面を消し、朝まで黙って隣に座っている",fx:G=>{(G.flags=G.flags||{}).rinScarCold=0;G.flags.rinStrong=1;add(G,"rin","bond",3);},then:[{n:"nar",t:"夜明け、リンは一言だけ言った。「ありがとう」。そして手帳に書いた。「強さ²――一晩じゅう隣にいてくれた人がいる」"}]}]}]},
 {id:"rin_kid2",look:"casual",bg:"market",pri:2,when:G=>inCamp(G,"rin")&&!!(G.flags&&G.flags.rinKidGone)&&pairAfter(G,"rin_kidgame",4),steps:[
  {n:"nar",t:"リンは市場であの女の子を見つけた。木箱の上で、自分のおばあちゃんとチェッカーをしている"},
  {n:"rin",f:"sad",l:"casual",t:"あの子は、私のせいでもう土曜クラスに来ていないんです"},
  {n:"nar",t:"リンはためらって立ち尽くしている",choice:[{t:"「一局入れてもらって、代わりにあの子に教えてもらおう」",fx:G=>{(G.flags=G.flags||{}).rinKidGone=0;add(G,"rin","bond",2);},then:[{n:"nar",t:"女の子は、おばあちゃんに教わったとおりの駒の取り方をリンに教えた。リンはわざとでもなく一局まるごと負けた"},{n:"rin",f:"happy",l:"casual",t:"今週の土曜、あの子が来てくれるそうです。私に続きを教えに"}]},{t:"「まっすぐ謝ろう」",fx:G=>{(G.flags=G.flags||{}).rinKidGone=0;add(G,"rin","bond",2);},then:[{n:"rin",f:"flustered",l:"casual",t:"本気でやりすぎました、ごめんなさい。今週の土曜、また一緒にやりませんか"},{n:"nar",t:"女の子はうなずき、手付けとして駒を一つリンに渡した"}]}]}]},
 {id:"fah_jo2",look:"casual",bg:"camp",pri:2,when:G=>inCamp(G,"fah")&&!!(G.flags&&G.flags.fahJoCold)&&pairAfter(G,"fah_jo",5),steps:[
  {n:"nar",t:"ファーはジムの前で虎の絵を描いていた。描いては破り、描き直してはまた破る。紙の山は膝の高さ近くまで積もっていた"},
  {n:"fah",f:"pout",l:"casual",t:"ファー、ジョー兄さんに持っていきたいの。でも怒鳴っちゃったから…怖いわけじゃないよ！"},
  {n:"nar",t:"ファーは一番いいデザインを固く握りしめている",choice:[{t:"「一緒に行こう。隣に立ってるから」",fx:G=>{(G.flags=G.flags||{}).fahJoCold=0;add(G,"fah","bond",2);},then:[{n:"nar",t:"ジョー兄さんはデザインを長いこと眺め、それから店の前の空いた壁にテープで貼った。「ここはずっとお前を待ってたんだ」"},{n:"fah",f:"flustered",l:"casual",t:"…ごめんなさい。ジョー兄さんはほめてくれただけなのに、ファー怒鳴っちゃった"}]},{t:"「紙の隅に名前とごめんなさいを書いて、店のドアに挟んでおこう」",fx:G=>{(G.flags=G.flags||{}).fahJoCold=0;add(G,"fah","bond",2);},then:[{n:"nar",t:"二日後、ジョー兄さんから写真が届いた。ファーの虎のデザインが壁の真ん中に貼られ、その下に「専属アーティスト」と書いてある"},{n:"fah",f:"happy",l:"casual",t:"専属だって！見た！？専属！"}]}]}]},
 {id:"fah_cute2",look:"casual",bg:"market",pri:2,when:G=>inCamp(G,"fah")&&!!(G.flags&&G.flags.fahCuteCold)&&pairAfter(G,"fah_cute",4),steps:[
  {n:"nar",t:"露店で、ファーは星の形のヘアピンを手に取って鏡をのぞきこみ、あなたに気づくと慌てて戻した"},
  {n:"fah",f:"pout",l:"casual",t:"買うつもりじゃないからね！虎は星のヘアピンなんてつけないの。あんたが言ったんじゃん"},
  {n:"nar",t:"ファーは背を向けて歩き出そうとした",choice:[{t:"「あの日は僕が間違ってた。君はもうかわいいよ。ずっと知ってた」",fx:G=>{(G.flags=G.flags||{}).fahCuteCold=0;G.flags.fahCute=1;add(G,"fah","bond",3);},then:[{n:"fah",f:"surprised",l:"casual",t:"…もう一回言ってくれる？聞き取れなかった"},{n:"nar",t:"あなたがもう一度言うと、ファーは星のヘアピンを取りに戻って自分でお金を払い、髪の下、あなたにしか見えないところにつけた"}]},{t:"ヘアピンを買って彼女につけてあげる",fx:G=>{(G.flags=G.flags||{}).fahCuteCold=0;G.flags.fahCute=1;add(G,"fah","bond",3);},then:[{n:"fah",f:"flustered",l:"casual",t:"…あんた！虎が星のヘアピンなんてつけていいの"},{n:"nar",t:"この虎ならつけていいし、かわいいとあなたは答えた。ファーは帰り道ずっと、一言も言い返さなかった"}]}]}]},
 {id:"ploy_proud2",look:"casual",bg:"camp",pri:2,when:G=>inCamp(G,"ploy")&&!!(G.flags&&G.flags.ployProud)&&pairAfter(G,"ploy_alone",4),steps:[
  {n:"nar",t:"プロイはまた一人で肥料の袋を二つ担いで畑へ運んでいた。誰に聞かれても「うん」としか答えない"},
  {n:"ploy",f:"pout",l:"casual",t:"…あの日は自分に怒ってた。あなたにじゃない。でもどう言えばいいかわからなくて"},
  {n:"nar",t:"プロイはしばらく袋を下ろした",choice:[{t:"何も言わずにもう一袋担ぐ",fx:G=>{(G.flags=G.flags||{}).ployProud=0;add(G,"ploy","bond",3);},then:[{n:"nar",t:"二人は黙って畑まで歩いた。プロイはスコップを一本あなたに差し出した。彼女がスコップを分けてくれたのは初めてだった"},{n:"ploy",f:"happy",l:"casual",t:"…向こう側の溝はあなた、こっちは私"}]},{t:"「一人で担がなくていいんだよ」",fx:G=>{(G.flags=G.flags||{}).ployProud=0;add(G,"ploy","bond",3);},then:[{n:"ploy",f:"flustered",l:"casual",t:"…父さんは自分で担げって教えた。頼めって教えてくれた人はいなかった"},{n:"ploy",f:"happy",l:"casual",t:"じゃあ頼む。持つの手伝って"}]}]}]});
