
/* v1.91.564 (Man, 27 Dec: "new skill lines and new finishing moves for the regional level, some with a condition to unlock; the four champions too; one system for everybody").
   Two things for all eleven fighters, both only once the regional chapter runs:
   1. สายสี่ภาค — a seventh skill line of four moves, one from each region's old school. A region's move opens with the camp's FIRST BELT there
      (not by level: camps reach the regions around Lv.15–25, a Lv.44 gate would never be seen); step 3 asks for that region's cup.
   2. ท่าไม้ตาย — a finishing move the player presses in the ring, once a bout, from round 2. Three a fighter, one carried:
      the first by closeness, the second by a win that fits her, the third (hidden) when the knot in her own story is untied.
   Regional champions, belt holders and the Naka League use theirs on us, so the bouts stay as hard as before (numbers: claude/finisher-spec.md).
   A bout has finishers only when BOTH sides have one: they live in the four-region bouts and change nothing anywhere else (stadiums, arenas, raids, ladder).
   Hidden until SK4_LIVE — planned for January, after the 30 Dec opening. Test link: #sk4dev (off again: #sk4off) */
const SK4_LIVE=false;
let SK4_ON=null;
const sk4On=()=>{if(SK4_ON!=null)return SK4_ON;let d=false;try{const h=location.hash||"";if(/sk4off/.test(h))localStorage.removeItem("mtm_sk4dev");else if(/sk4dev/.test(h))localStorage.setItem("mtm_sk4dev","1");d=localStorage.getItem("mtm_sk4dev")==="1";}catch(e){}return SK4_ON=SK4_LIVE||d;};
const sk4Run=G=>sk4On()&&!!G&&!!G.region&&!G.casual;
const SK4_IDS=["kati","mali","rin","ploy","fah","prod_B","pailin","baibua","tabtim","alicia","chaba"];

/* ================= 1. สายสี่ภาค ================= */
/* the old boxers' rhyme gives each region its character: heavy Korat, clever Lopburi, fine-form Chaiya, faster than Tha Sao */
const SK4_SCH={north:{v:"ターサオより速く",c:"#7fd6ff",belt:"北部ベルト",cup:"北部トロフィー",w1:"先に北部のベルトが1本必要",w2:"3段階目には北部のトロフィーが必要"},
  isan:{v:"コラートの重い拳",c:"#ff9a5a",belt:"イサーンベルト",cup:"イサーントロフィー",w1:"先にイサーンのベルトが1本必要",w2:"3段階目にはイサーンのトロフィーが必要"},
  central:{v:"賢きロッブリー",c:"#ffd65a",belt:"中部ベルト",cup:"中部トロフィー",w1:"先に中部のベルトが1本必要",w2:"3段階目には中部のトロフィーが必要"},
  south:{v:"チャイヤーの美しい型",c:"#6fe3a0",belt:"南部ベルト",cup:"南部トロフィー",w1:"先に南部のベルトが1本必要",w2:"3段階目には南部のトロフィーが必要"}};
const SK4_FXN={hit:{kick:"キック精度",knee:"ヒザ精度",elbow:"ヒジ精度"},dmg:{punch:"パンチ威力",kick:"キック威力",knee:"ヒザ威力",elbow:"ヒジ威力"},pts:{punch:"パンチの採点",kick:"キックの採点"},
  evade:"回避",ctr:"カウンター",ctrDmg:"カウンターのパンチ威力",prep:"基本精度",corner:"インターバル指示",clutch:"体力が低いと精度アップ"};
const sk4Pc=v=>`${Math.round(v*1000)/10}%`;
function sk4FxText(e){const o=[];for(const k in e){const N=SK4_FXN[k];if(!N)continue;if(typeof e[k]==="object"){for(const w in e[k])o.push(`${N[w]} +${sk4Pc(e[k][w])}`);}else o.push(`${N} +${sk4Pc(e[k])}`);}if(typeof window==="undefined"||window.LANG!=="en")return o.join(" ");const t=o.join(", ").toLowerCase();return t.charAt(0).toUpperCase()+t.slice(1);}
/* builders: north = fast and clean · isan = heavy · central = always on · south = take it and answer. h = her own school's region: a little more */
const SK4_FX={
  north:(w,h)=>r=>({hit:{[w]:(h?.05:.035)*r},dmg:{[w]:(h?.16:.11)*r}}),
  isan:(w,h)=>r=>w==="knee"?{dmg:{knee:.3*r},hit:{knee:.06*r}}:{dmg:{[w]:(h?.26:.19)*r},pts:{[w]:(h?.08:.06)*r}}, /* a knee is thrown less often, so it hits harder */
  central:(w,h)=>r=>w==="ctr"?{ctr:(h?.014:.01)*r,ctrDmg:(h?.06:.04)*r}:w==="corner"?{corner:(h?.1:.08)*r,prep:(h?.006:.004)*r}:{prep:(h?.007:.005)*r,clutch:.01*r},
  south:(w,h)=>r=>w==="elbow"?{dmg:{elbow:(h?.23:.17)*r},evade:.01*r}:{evade:.015*r,ctr:.024*r,ctrDmg:.07*r}};
/* [name, weapon or kind, the two stats it trains on, her own school, one line of hers] */
const SK4={
 kati:{north:["ターサオ里帰りの脛","kick",["kick","speed"],1,"カティがずっと蹴ってきたキックは、ここから始まった"],isan:["コラート借り力の拳","punch",["punch","power"],0,"腕ではなく、腰で打つ"],central:["ロッブリー流・考えてから蹴る","prep",["iq"],0,"一つ息をして、それから蹴る"],south:["チャイヤー流・門を閉ざす","def",["guard","counter"],0,"守る、払う、閉じる、開く。チャイヤーの先生に覚えさせられた四つの言葉"]},
 mali:{north:["ターサオ速蹴り","kick",["kick","speed"],0,"相手がまばたきする前に、足はもう床に戻っている"],isan:["コラートの重いヒザ","knee",["knee","power"],0,"米袋を放るように、ヒザを放つ"],central:["ロッブリーのだまし笑い","ctr",["comp"],0,"左に笑って、右から返す"],south:["チャイヤー里帰りのヒジ","elbow",["elbow","foot"],1,"マリがずっと磨いてきたヒジが、やっと家に帰ってきた"]},
 rin:{north:["ターサオ拍数の蹴り","kick",["kick","foot"],0,"三拍ごとに一回。多くも少なくもなく"],isan:["コラートの重り拳","punch",["punch","counter"],0,"届く前に、体重を拳に移しておく"],central:["ロッブリー里帰りの教本","corner",["iq"],1,"リンがぼろぼろになるまで読んだ本は、この町で書かれた"],south:["チャイヤー師範の型ノート","def",["counter","guard"],0,"受けをすべて書き留め、相手が見たことのない型を使う"]},
 ploy:{north:["ターサオの速い脛","kick",["kick","speed"],0,"脚はもともと重い。あとは速くするだけ"],isan:["コラート里帰りの拳","punch",["punch","power"],1,"プロイがずっと振ってきたパンチは、この町で生まれた"],central:["ロッブリーの見切り","ctr",["iq"],0,"相手が考え終わるのを待って、返す"],south:["チャイヤーの壁","def",["guard","counter"],0,"手のひら一つ分低く立てば、二倍堅い"]},
 fah:{north:["ターサオの風ステップ","kick",["kick","foot"],0,"足音は消えて、風の音だけ"],isan:["コラートの大振り","punch",["punch","power"],0,"先に振る、考えるのはあと"],central:["ロッブリー流の挑発","ctr",["comp"],0,"顔を出して誘って、もうそこにはいない"],south:["チャイヤーの見せヒジ","elbow",["elbow","foot"],0,"一番後ろの席まで響くヒジ"]},
 prod_B:{north:["写し・ターサオの脛","kick",["kick","foot"],0,"三回見れば、持ち主と同じように蹴れる"],isan:["写し・コラートの拳","punch",["punch","power"],0,"重さを覚えれば、拳も覚えられる"],central:["ロッブリーの一手も忘れない","ctr",["comp"],0,"相手が外した間合いさえ、忘れない"],south:["写し・チャイヤーのヒジ","elbow",["elbow","foot"],0,"先生のヒジを、バイヨックの間合いで"]},
 pailin:{north:["ターサオ計測キック","kick",["kick","speed"],0,"画面の数字が動かなくなるまで蹴る"],isan:["コラートの衝撃力","punch",["punch","power"],0,"力は質量かける加速度。あとは当てるだけ"],central:["ロッブリーのグラフ","corner",["iq"],0,"これまでの三ラウンドから、次のラウンドへ線を引く"],south:["チャイヤーの防御角","def",["guard","counter"],0,"ガードを四十五度傾ければ、パンチは勝手に滑っていく"]},
 baibua:{north:["ターサオ里帰りのヒジ","elbow",["elbow","power"],1,"心が一番静かなとき、ヒジは一番鋭い"],isan:["コラートのフルスイング","punch",["punch","power"],0,"先に謝らず、腕いっぱいに振る"],central:["ロッブリーのリングの音を聴く","ctr",["iq"],0,"床の音を聴けば、相手が次にどこへ踏むかわかる"],south:["チャイヤーのやわらかい受け","def",["guard","counter"],0,"力をそっと受けて、そっと返す"]},
 tabtim:{north:["ターサオのごきげん脛蹴り","kick",["kick","speed"],0,"笑いながら蹴るから、相手はリズムをつかめない"],isan:["ピマーイ里帰りの脛","kick",["kick","power"],1,"ピマーイの土の庭で育った脛"],central:["ロッブリーの早算","prep",["iq"],0,"足が床につく前に、頭の中で計算を終える"],south:["チャイヤー流・受けて笑う","def",["guard","counter"],0,"打たれても笑っていれば、先に心が折れるのは相手"]},
 alicia:{north:["ターサオの速いステップ","kick",["kick","foot"],0,"足が速くなって、カメラが追いつかない"],isan:["コラートの重いフック","punch",["punch","counter"],0,"フック一発で、観客が席を立つ"],central:["お姫様、ロッブリーへ帰る","ctr",["iq"],1,"カメラが一台もなかった頃から習ってきたメーマイ"],south:["チャイヤー師範のポーズ","def",["counter","guard"],0,"表紙を飾れるほど美しく、パンチを止めるほど堅い構え"]},
 chaba:{north:["ターサオの無音の脛","kick",["kick","speed"],0,"当たるまで、音はしない"],isan:["コラートの釘打ち拳","punch",["punch","power"],0,"沈むまで、同じ場所を打つ"],central:["ロッブリーのまなざし","prep",["comp"],0,"じっと見ていると、先に目をそらすのは相手"],south:["チャイヤーの海辺のヒジ","elbow",["elbow","foot"],1,"毎朝、波の音と一緒に磨いたヒジ"]}};
const sk4Id=(id,r)=>`${id}_r4${r[0]}`;
/* the camp's best result in each region: 1 = a belt, 2 = the cup. Kept for good, also when a new edition clears the belts */
function sk4Sync(G){if(!G||!G.region)return {};const R=G.region,K=((G.flags=G.flags||{}).sk4=G.flags.sk4||{});
  for(const r of RG_ORDER){let v=0;try{if((R.cups||[]).includes(r))v=2;else if(REGION.beltCount(G,r)>0)v=1;}catch(e){}if(v>(K[r]||0))K[r]=v;}return K;}
/* fighters whose closeness is already there get their first finisher with the coach's talk, not one scene each */
function finFirsts(G){for(const id of SK4_IDS){const f=G.F[id],X=FINM[id][0];if(f&&f.camp==="player"&&!(G.fins||{})[X.id]&&finOpen(G,id,X)){(G.fins=G.fins||{})[X.id]=gameWeek(G);if(!f.fin)f.fin=X.id;}}}
const finTrial=G=>{if(G.trial&&!G.fins)finFirsts(G);}; /* the try-it camp has them from its first bout */
const sk4Got=(G,r)=>((G&&G.flags&&G.flags.sk4)||{})[r]||0;
function sk4Init(){if(!sk4On()||typeof SKILLS==="undefined")return;try{REGION.treeInit();}catch(e){}
  if(SKILLS.ploy&&(!SKILLS.pailin||SKILLS.pailin===SKILLS.ploy))SKILLS.pailin=SKILLS.ploy.slice(); /* Pailin learns on her sister's tree — her own copy now, so her regional moves stay hers */
  for(const id of SK4_IDS){const L=SKILLS[id];if(!L||L.some(s=>s.rg4))continue;let pre=null;
    for(const r of RG_ORDER){const [name,w,req,h,fl]=SK4[id][r],fx=SK4_FX[r](w,h),pas=r==="central";
      L.push(SKX(sk4Id(id,r),6,3,null,req,"region4",name,`${fl} · ${sk4FxText(fx(1))}`,fx,{rg4:r,passive:pas?1:undefined}));}}
  if(typeof SK_ICONS!=="undefined")SK_ICONS=null;}
if(typeof skillBlock==="function"){const o=skillBlock;window.skillBlock=skillBlock=function(f,sk){const B=o.apply(this,arguments),d=skillDef(f.id,sk);if(!d||!d.rg4||B.some(b=>b.t==="max"||b.t==="none"))return B;
  const v=typeof G!=="undefined"?sk4Got(G,d.rg4):0,r=(f.skills&&f.skills[sk])||0;if(f.camp!=="player"||!v)return [{t:"rg",r:d.rg4,n:1}];if(r>=2&&v<2)return [{t:"rg",r:d.rg4,n:2}];return B;};}
const sk4Why=b=>SK4_SCH[b.r][b.n===2?"w2":"w1"],sk4Tag=b=>SK4_SCH[b.r][b.n===2?"cup":"belt"];
const sk4Kind=s=>SK4_SCH[s.rg4].v;
/* the third row of the line buttons in the skill tab: one button, four small region lights */
function sk4Nav(f,li,mine){if(!sk4Run(G)||!(SKILLS[f.id]||[]).some(s=>s.rg4))return "";sk4Sync(G);const can=mine&&SKILLS[f.id].some(s=>s.rg4&&skState(f,s,mine).st==="can");
  const lb="地方",nm="四地方";
  return `<div class="seg sklines rg4"><span class="sklbl">${lb}</span><button data-act="skline" data-id="${f.id}" data-v="6" aria-pressed="${li===6}"><span>${nm}</span><i class="rg4l">${RG_ORDER.map(r=>`<em class="${sk4Got(G,r)?"on":""}" style="--c:${SK4_SCH[r].c}"></em>`).join("")}</i>${can?'<i class="tdot2"></i>':""}</button></div>`;}
const sk4Head=()=>`<p class="rg4v">${["isan","central","south","north"].map(r=>`<span class="${sk4Got(G,r)?"on":""}" style="--c:${SK4_SCH[r].c}">${SK4_SCH[r].v}</span>`).join("")}</p>`;

/* ================= 2. ท่าไม้ตาย ================= */
/* what a finisher does (k) — ten kinds, each one line on the card */
const FIN_TX={blow:{punch:"全力のパンチ一発、必ず当たる",kick:"全力のキック一発、必ず当たる",elbow:"全力のヒジ一発、必ず当たる"},
  storm:{punch:"パンチ三連発、すべて当たる",kick:"キック三連発、すべて当たる",elbow:"ヒジ三連発、すべて当たる"},
  drain:{kick:"必ず当たるキック一発、相手は息切れ",knee:"必ず当たるヒザ一発、相手は息切れ"},wild:{punch:"必ず当たるパンチ一発。威力は運しだい"},
  read:"次の四回のやりとりで、よくよけて強くカウンターする",stand:"体力が10戻り、このラウンドの間は倒れない",rage:"闘魂モード。攻撃が鋭くなり、スタミナも戻る",
  mirror:"相手が一番得意な武器で、必ず当たる一発を返す",double:"パンチ一発、キック一発、どちらも必ず当たる",breath:"スタミナが半分以上戻り、五回のやりとりの間よけやすくなる"};
const finText=X=>{const t=FIN_TX[X.k];return typeof t==="string"?t:t[X.w];};
const finWins=(G,id,from)=>{const S=new Set();for(const c of G.cal||[])if(c.a===id&&c.res==="W"&&(c.absWeek||0)>=from)S.add(c.absWeek+"|"+c.b);return S.size;};
const finRg=(G,id,ok)=>(G.cal||[]).filter(c=>c.a===id&&c.res==="W"&&c.tier==="region"&&(!ok||ok(c)));
const finAt=p=>c=>String(c.b).indexOf("rg_"+p+"_")===0;
const finCh10=(G,id)=>finWins(G,id,G.region.startAbs||0)>=10;
const finHome=(p,ch)=>(G,id)=>finRg(G,id,c=>finAt(p)(c)||c.b===ch).length>0||finCh10(G,id);
const finOurs=(G,id)=>{const f=G.F[id];return finWins(G,id,(f&&f.joinAbs)||0)>=5;};
const FIN_HOW10="またはこの章で10勝";
/* n name · k kind · w weapon · ok(G,id) unlocked · how what to do (second) · hint (third, name hidden) · say her line the day it comes */
const FINM={
 kati:[{n:"シリチャイの魂のバックヒジ",k:"blow",w:"elbow",say:"このヒジ、毎朝練習してるんです。一試合に一発だけ取っておくから、外せません！"},
  {n:"メーク師のターサオ脛蹴り",k:"storm",w:"kick",ok:finHome("uttaradit","baibua"),how:"ターサオ流のふるさと、ウッタラディットで勝つ",say:"メーク師のキックは速すぎて、誰も構えが間に合わなかったそうです。わたしも蹴って、蹴って、蹴りまくります！"},
  {n:"楽しいから戦う",k:"stand",w:"elbow",ok:G=>!!(G.seen&&G.seen.kati_grown),hint:"カティは一日も練習を休まない。何かを怖がっているみたいに",say:"前は怖いから戦ってました。今はどんなに打たれても、なぜか笑っちゃうんです…変ですか？"}],
 mali:[{n:"ジャスミンの開花キック",k:"blow",w:"kick",say:"このお花、一試合に一回しか咲かないんです～ 咲いたら相手はばたん、です"},
  {n:"ガルーダ、ナーガを捕らえる",k:"storm",w:"elbow",ok:finHome("surat","chaba"),how:"チャイヤー流のふるさと、スラーターニーで勝つ",say:"チャイヤーの先生が、まずしっかり捕まえてからヒジだって～ 一発じゃ足りないから、連打です！"},
  {n:"一息だけ",k:"breath",w:"elbow",ok:G=>!!(G.seen&&G.seen.mali_grown),hint:"マリは毎日笑っている。でも疲れたとは誰にも言わない",say:"疲れたって言えるようになったら、マリ、元気になるのがすっごく早くなったんです～ 一息だけ、くださいね"}],
 rin:[{n:"勝利の方程式",k:"read",w:"knee",say:"これから四拍、相手が何を出すか、もうわかっています"},
  {n:"オンコットの剣舞",k:"blow",w:"punch",ok:finHome("lopburi","alicia"),how:"リンの流派のふるさと、ロッブリーで勝つ",say:"ロッブリーの猿の兵士の技です。回転の角度は計算済み。あとは力だけ"},
  {n:"計算していない一発",k:"wild",w:"punch",ok:G=>!!(G.seen&&G.seen.rin_grown),hint:"リンは、測らずに何かをしたことがまだない",say:"量ってません、測ってません。軽いかもしれないし、KOかもしれない…わからないのが、好きになってきました"}],
 ploy:[{n:"虎の壁",k:"stand",w:"punch",say:"ずっと壁をやってきたの。一ラウンドくらい、楽勝"},
  {n:"ハヌマーンの関所破り",k:"blow",w:"punch",ok:finHome("buriram","tabtim"),how:"ピマーイでタプティムに勝つ、またはブリーラムで勝つ",say:"コラートの拳に数はいらない。一発で関所を破る"},
  {n:"誰も背負わない拳",k:"storm",w:"punch",ok:G=>!!(G.seen&&G.seen.ploy_grown),hint:"プロイはまだ、何もかも一人で背負っている",say:"前は、どのパンチにもジム全部を背負ってた…下ろしてみたら、手がびっくりするほど軽い"}],
 fah:[{n:"雷鳴の空の嵐",k:"storm",w:"punch",say:"嵐が来たよ！ まばたき禁止！ ファー、止まらないからね！"},
  {n:"獅子、谷を越える",k:"drain",w:"kick",ok:(G,id)=>finRg(G,id,c=>/KO/.test(c.type||"")).length>=2||finCh10(G,id),how:"四地方王座戦でKO勝ち2回",say:"軸足に一発で、相手はカニ歩き！ かっこいいでしょ！"},
  {n:"目をつぶらない虎",k:"rage",w:"punch",ok:G=>!!(G.seen&&G.seen.fah_grown),hint:"雷の鳴る夜、ファーは妙に静かになる",say:"ファー、前は雷が怖かったの…今は音が大きいほど、目がぱっちり開くんだから！ 覚えときなさい！"}],
 prod_B:[{n:"白蓮月のキック",k:"blow",w:"kick",say:"キックは一回。一まで数えれば足りる"},
  {n:"技を持ち主に返す",k:"mirror",w:"elbow",ok:(G,id)=>new Set(finRg(G,id).map(c=>{const p=String(c.b).split("_")[1];return RG_ORDER.find(r=>RG[r].provs?RG[r].provs.includes(p):(((G.region.belts||{})[r]||{})[p]))||c.b;})).size>=2||finCh10(G,id),how:"四地方王座戦で、二つの地方で勝つ",say:"あなたの技、丸一ラウンド見た…返すね"},
  {n:"バイヨックのヒジ",k:"blow",w:"elbow",ok:G=>!!(G.flags&&(G.flags.ybSeen||G.flags.ybWater)),hint:"みんな、バイヨックの戦い方は誰かに似ていると言う",say:"この技は誰の真似でもない。誰に似てるかなんて、聞かないで"}],
 pailin:[{n:"ベクターカウンター",k:"read",w:"punch",say:"四拍です。相手がどの方向から打ってきても、線はもう引いてあります"},
  {n:"最短の直線",k:"blow",w:"punch",ok:finOurs,how:"シリチャイジムの選手として5勝する",say:"拳とあごの最短距離は直線です。これはコンピューターがなくてもわかります"},
  {n:"考えない半秒",k:"storm",w:"punch",ok:G=>!!(G.flags&&G.flags.plJust),hint:"パイリンには、誰にも話していないバス停の出来事がある",say:"今回はグラフなしです。あの夜、バス停でしたのと同じことをします"}],
 baibua:[{n:"蓮咲きのバックヒジ",k:"blow",w:"elbow",say:"蓮はゆっくり咲きます。でも咲くときは、誰もよけられません"},
  {n:"ラーンナーの武の舞",k:"read",w:"elbow",ok:finOurs,how:"シリチャイジムの選手として5勝する",say:"父は、拳より先に武の舞を教えてくれました。舞って、よけて、それからヒジ…ごめんなさい"},
  {n:"もう謝りません",k:"storm",w:"elbow",ok:G=>!!(G.flags&&G.flags.bbFree),hint:"バイブアは誰にでも謝る。サンドバッグにまで",say:"この一発は謝りません。私、何も悪いことしてませんから"}],
 tabtim:[{n:"紅玉の跳び蹴り",k:"blow",w:"kick",say:"ロケットより高く跳ぶよ！ 一発で終わり！"},
  {n:"大ロケットのヒザ",k:"drain",w:"knee",ok:finOurs,how:"シリチャイジムの選手として5勝する",say:"このヒザがおなかに入ったら、息できないよ、あはは"},
  {n:"全国クラスの茶トラ猫",k:"stand",w:"kick",ok:G=>!!(G.flags&&G.flags.ttGoal),hint:"タプティムが一番大きく笑うのは、おかしくもない日",say:"九位だから何？ 全国まではまだ遠いんだよ。この茶トラ猫、倒れてるひまなんてないからね！"}],
 alicia:[{n:"お姫様アッパーカット",k:"blow",w:"punch",say:"One shot です。カメラの準備ができていなくても、打ちます"},
  {n:"最終ラウンドのアンコール",k:"stand",w:"punch",ok:finOurs,how:"シリチャイジムの選手として5勝する",say:"お客さんがまだ帰ってないのに、倒れるわけにはいきません。Encore!"},
  {n:"選びません",k:"double",w:"punch",ok:G=>!!(G.flags&&G.flags.alBoth),hint:"アリシアは「どちらか選んで」と六十一回言われてきた",say:"パンチかキックか、ですか…I love both. 両方どうぞ"}],
 chaba:[{n:"波を鎮める嵐のパンチ",k:"blow",w:"punch",say:"…一発。十分"},
  {n:"七つ目の波",k:"storm",w:"elbow",ok:finOurs,how:"シリチャイジムの選手として5勝する",say:"…船乗りは知ってる。七つ目が一番強い"},
  {n:"五秒のハグ",k:"drain",w:"knee",ok:G=>!!(G.flags&&G.flags.cbFriend),hint:"金曜の夜、チャバーはみんなのために門の前で待っている",say:"…三秒じゃ足りない。五秒"}]};
for(const id in FINM)FINM[id].forEach((X,i)=>{X.id=`${id}_f${i+1}`;X.i=i;});
const FIN_HEART=60; /* ♥ Lv.7 */
const finOpen=(G,id,X)=>{if((G.fins||{})[X.id])return true;const f=G.F[id];if(!f||f.camp!=="player")return false;try{return X.i===0?(f.bond||0)>=FIN_HEART||!!G.trial:!!X.ok(G,id);}catch(e){return false;}};
const finList=(G,id)=>(FINM[id]||[]).filter(X=>(G.fins||{})[X.id]);
const finCarried=(G,f)=>{const L=finList(G,f.id);return L.find(X=>X.id===f.fin)||L[0]||null;};
/* the next one that is ready but not yet shown to the player */
function finNext(G){if(!sk4Run(G))return null;for(const id of SK4_IDS){const f=G.F[id];if(!f||f.camp!=="player"||(typeof isAway==="function"&&isAway(G,id)))continue;for(const X of FINM[id])if(!(G.fins||{})[X.id]&&finOpen(G,id,X))return {id,X};}return null;}

/* ---------- in the ring ---------- */
const FIN_RD=2,FIN_BASE=15;
/* strength of each kind, tuned so that all ten are worth about the same in an even bout (claude/finisher-spec.md) */
const FIN_N={blow:1,storm:[3,.37],read:[4,3.2],stand:[10,5,1.2],drain:[.6,15],wild:[.45,1.25],double:.54,rage:[5,35],breath:[5,2,4,60]};
const FIN_PW={us:1,champ:1,belt:1,nl:1,ladda:1}; /* measured, see claude/finisher-spec.md */
/* plain data only: corner odds clone the whole fighter side */
function finFor(f){if(typeof G==="undefined"||!sk4Run(G)||!f)return null;
  if(f.camp==="player"){const X=FINM[f.id]&&finCarried(G,f);return X?{id:X.id,n:X.n,k:X.k,w:X.w,pw:FIN_PW.us}:null;}
  if(f.nl){const L=(f.spl||[]).filter(m=>!m.awaken),m=(f.nl==="ladda"?L.find(x=>x.prey):null)||L.find(x=>x.w)||L[0];return m?{id:"nl_"+f.nl,n:m.def,k:"blow",w:m.w||"knee",pw:f.nl==="ladda"?FIN_PW.ladda:FIN_PW.nl}:null;}
  if(f.camp==="region"){const X=FINM[f.id]&&FINM[f.id][0];if(X)return {id:X.id,n:X.n,k:X.k,w:X.w,pw:FIN_PW.champ};
    const r=RG_ORDER.find(r=>REGION.champId[r]===f.id),N=r&&G.region.nc&&G.region.nc[r],P=N&&RG_PSP[N.home];return P?{id:"nc_"+r,n:P[0],k:"blow",w:P[1],pw:FIN_PW.champ}:null;} /* later editions: the new champion brings her home province's move */
  if(f.rg&&RG_PSP[f.rg])return {id:"pv_"+f.rg,n:RG_PSP[f.rg][0],k:"blow",w:RG_PSP[f.rg][1],pw:FIN_PW.belt};
  return null;}
/* one of ours against a belt holder, a regional champion or the Naka League — not our own girls sparring */
const finFoe=f=>!!(f&&(f.nl||f.rg||f.camp==="region")),finBout=(a,b)=>(a.camp==="player"&&finFoe(b))||(b.camp==="player"&&finFoe(a));
if(typeof newFight==="function"){const o=newFight;window.newFight=newFight=function(fa,fb,op){const F=o.apply(this,arguments);try{if(F&&F.A&&!(op&&op.noFin)&&finBout(F.A.f,F.B.f)&&sk4Run(G)){finTrial(G);const a=finFor(F.A.f),b=finFor(F.B.f);if(a&&b){F.A.fin=a;F.B.fin=b;}}}catch(e){}return F;};}
/* about 15 health between two even fighters, more from a strong one, less into a good guard */
function finDmg(s,o,w,q){const a=s.f.a,d=o.f.a;return FIN_BASE*q*((.6+a.power/25)/1.35)*((1-d.guard/70)/.79)*((1.25-d.dur/40)/.875)*(1+(s.sk.dmg[w]||0)*.4)*(o.f.hurt?.8:1);}
const finReady=(F,s)=>!!(s&&s.fin&&!s.finUsed&&!F.over&&F.round>=Math.min(FIN_RD,F.rounds));
function useFin(F,s){if(!finReady(F,s))return null;const X=s.fin,o=s===F.A?F.B:F.A,sd=s===F.A?"A":"B",pw=X.pw,L=[];s.finUsed=F.round;
  const ev=(t,k,e,x)=>{const q={ha:F.A.hp,hb:F.B.hp,sa:F.A.sta,sb:F.B.sta,s:sd,t,k,ev:e,rid:s.f.id,an:s.name,dn:o.name,...x};L.push(q);return q;};
  const w=X.k==="mirror"?oppTop(o.f):X.w;ev(`${s.name}が必殺技を放つ「${X.n}"!!`,"big","fin",{skn:X.n,w,fk:X.k,npc:s.f.camp!=="player"});
  const hit=(w,q,soft)=>{if(F.over)return;const dm=finDmg(s,o,w,q)*pw;o.hp-=dm;o.sta=clamp(o.sta-dm*STA.hit,0,100);s.landed++;s.thrown++;s.rlanded++;s.rthrown++;s.wl[w]++;s.rw[w]++;s.dmgDealt+=dm;s.rdmg+=dm;s.pts+=3*q;s.rpts+=3*q;
    if(o.hp<=0&&o.standR===F.round)o.hp=1;
    ev(soft?`${soft===1?"一発目！ ":"二発目！ "}${s.name}はまだ止まらない！`:`クリーンヒット！ ${o.name}が大きくよろめく！`,"big","hit",{w,crit:!soft,fin:soft?2:1,skn:X.n,fk:X.k});
    if(o.hp<=0){F.over=true;F.result={win:sd,type:"KO",round:F.round,fin:X.n};ev(`${o.name} は倒れて立てない！ レフェリーが手を振って試合を止めた`,"big","ko",{fin:2});}
    else if(!soft&&o.hp<38&&o.standR!==F.round&&F.rng()<.5){o.kd++;s.pts+=3;s.rpts+=3;if(o.kd>=3){F.over=true;F.result={win:sd,type:"TKO（3ノックダウン）",round:F.round,fin:X.n};}else o.hp+=8;ev(`${o.name} がダウン！ レフェリーがカウント開始… 立ち上がった`,"big","kd",{fin:2});}};
  const k=X.k,V=FIN_N,burst=(b)=>{s.finB=b;s.burst=b;};
  if(k==="blow"||k==="mirror")hit(w,V.blow);
  else if(k==="double"){hit("punch",V.double);hit("kick",V.double);}
  else if(k==="wild")hit(w,V.wild[0]+F.rng()*V.wild[1]);
  else if(k==="drain"){hit(w,V.drain[0]);if(!F.over){staAddPts(o,-V.drain[1]*pw);ev(`${o.name}が息を切らした！ スタミナが一気に落ちる`,"warn","wake",{fin:2});}}
  else if(k==="storm"){for(let i=1;i<=V.storm[0];i++)hit(w,V.storm[1],i<V.storm[0]?i:0);}
  else if(k==="read"){burst({k:"def",left:V.read[0],pw:V.read[1]*pw});ev(`${s.name}が完全に見切った！ ${o.name}の攻撃は何も当たらない`,"big","wake",{fin:1,fk:k,skn:X.n});}
  else if(k==="stand"){s.hp=Math.min(Math.max(100,s.hp0||100),s.hp+V.stand[0]*pw);s.standR=F.round;burst({k:"def",left:V.stand[1],pw:V.stand[2]*pw,r:F.round});ev(`${s.name}がどっしり構えた！ このラウンド、誰にも倒せない`,"big","wake",{fin:1,fk:k,skn:X.n});}
  else if(k==="rage"){s.sta=clamp(s.sta+V.rage[1],0,100);s.rageUsed=true;s.rage=V.rage[0];ev(`${s.name} の目つきが変わった！ 闘魂モード！`,"big","rage",{fin:1,fk:k,skn:X.n});}
  else if(k==="breath"){s.sta=clamp(s.sta+V.breath[3],0,100);burst({k:"def",left:V.breath[0],pw:V.breath[1]*pw});s.hp=Math.min(Math.max(100,s.hp0||100),s.hp+V.breath[2]);ev(`${s.name}が大きく息を吸った。力が戻ってきた！`,"big","wake",{fin:1,fk:k,skn:X.n});}
  return L;}
/* rivals, and our own on AUTO: late, when behind or hurt, or when one blow can close it */
function aiFin(F,s){if(!finReady(F,s)||F.ex<2)return null;const o=s===F.A?F.B:F.A,k=s.fin.k,last=F.round>=F.rounds,behind=F.cards.reduce((x,c)=>x+(s===F.A?c[0]-c[1]:c[1]-c[0]),0)<0;
  const heal=k==="stand"||k==="breath"||k==="rage";let p=.04+(last?.12:0)+(behind?.07:0);if(heal)p+=s.hp<45?.3:s.sta<35?.15:-.03;else if(o.hp<40)p+=.22;else if(s.hp<45)p+=.12;
  if(last&&F.ex>=EX_PER_ROUND-3)p=1;return F.rng()<p?useFin(F,s):null;}
if(typeof fightEx==="function"){const o=fightEx;window.fightEx=fightEx=function(F){if(!(F.A.fin||F.B.fin))return o.apply(this,arguments);
  /* a normal skill in the middle of a finisher only pauses it */
  for(const s of [F.A,F.B])if(s.finB){if(s.finB.left<=0||(s.finB.r&&s.finB.r!==F.round))s.finB=null;else if(!s.burst)s.burst=s.finB;}
  const pre=[];for(const s of [F.A,F.B])if(s.fin&&s.autoSkill!==false&&!F.over){const e=aiFin(F,s);if(e)pre.push(...e);}
  if(pre.length){F.rlog.push(...pre);if(F.over){F.ex++;return pre;}}
  const log=o.apply(this,arguments);
  /* "won't fall this round": a knockout or a third knockdown is taken back */
  for(const s of [F.A,F.B])if(s.standR===F.round&&F.over&&F.result&&F.result.win!==(s===F.A?"A":"B")){const i=log.findIndex(q=>q.ev==="ko");if(i<0&&s.kd<3)continue;F.over=false;F.result=null;s.hp=Math.max(1,s.hp);if(s.kd>=3)s.kd=2;
    const q=i>=0?log[i]:null;if(q)Object.assign(q,{ev:"wake",s:s===F.A?"A":"B",an:s.name,t:`${s.name}は倒れない！ まだ立っている！`,ha:F.A.hp,hb:F.B.hp});}
  return pre.length?pre.concat(log):log;};}

/* ---------- the button and the cut-in ---------- */
const FIN_PX=typeof pxIcon==="function"?pxIcon(["....kk....","...kyyk...","...kyyk...","kkkkyykkkk","kyyyywyyyk",".kyywwyyk.","..kyyyyk..",".kyykkyyk.","kyyk..kyyk","kkk....kkk"],{k:"#5a2306",y:"#ffc93a",w:"#fff6c8"}):"";
function finBtn(){const U=UI.fight,F=U&&U.F;if(!F||!F.A.fin||U.tape||U.brawl||(U.b&&U.b.watch))return "";const X=F.A.fin,used=F.A.finUsed,lock=!used&&F.round<Math.min(FIN_RD,F.rounds);
  return `<button class="finbtn${used?" used":lock?" wait":" rdy"}" data-act="ffin" ${used||lock||F.over?"disabled":""}>${finArt(F.A.f.id,+String(X.id).slice(-1)-1)}<b>${esc(X.n)}</b><small>${used?"使用済み":lock?"第2Rから":"必殺技"}</small></button>`;}
if(typeof skillBarHTML==="function"){const o=skillBarHTML;window.skillBarHTML=skillBarHTML=function(){return o.apply(this,arguments)+finBtn();};}
if(typeof ACT!=="undefined"){
  ACT.ffin=()=>{const U=UI.fight;if(!U||U.stage!=="playing"||U.tape||U.brawl)return;const F=U.F,p0=ptNow(F),L=useFin(F,F.A);if(!L)return;ptMark(F,L,p0);F.rlog&&F.rlog.push(...L);U.pending.unshift(...L);clearTimeout(U.timer);tick();};
  ACT.fintog=d=>{UI.finOp=UI.finOp===d.id?null:d.id;AU.sfx("ui");render();};
  ACT.finput=d=>{const f=G.F[d.id];if(!f||!finList(G,f.id).some(X=>X.id===d.v))return;f.fin=d.v;AU.sfx("ui");save();render();};}
/* called from tick(). The press shows the cut-in alone; the blow that follows plays her drawn special together with the damage */
function finShow(U,e,F,now){const sd=sideOf(e,F),k=spdK(),calm=HIT_CALM(),ms=calm?380:Math.max(1500/k,850);
  U.cutin={id:e.rid,name:e.an,side:sd,t:now,skill:e.skn,kind:"fin",w:e.w,fin:1,ms};U.caption={text:e.t,side:sd,heat:4};AU.sfx("kd");AU.cheer(1);if(navigator.vibrate&&SETTINGS.sfx!==false)try{navigator.vibrate(sd==="A"?[30,40,60]:40)}catch(_){}
  setTimeout(()=>{if(UI.fight===U&&U.cutin&&U.cutin.t===now){U.cutin=null;render();}},ms-30);return ms*k;}
/* what the ring plays for a finisher's own events (fin 1 = the big one, 2 = the quick blows and the count after it) */
function finPlay(U,e,sd,F,now){U.caption={text:e.t,side:sd,heat:4};if(e.fin!==1){if(e.ev==="hit")U.finW=520;return;}
  const me=F[sd].f,atk=e.ev==="hit",m=atk?spSheet(me.id,e.w,null,me):e.fk==="read"||e.fk==="breath"?spSheet(me.id,null,"def"):null,mv=m&&!m.td&&!m.ph&&!m.awaken?m:null;
  FS.special({side:sd,mv,w:e.w,kind:atk?"atk":e.fk==="rage"||e.fk==="breath"?"rec":"def",name:e.skn},F.round||1,now);FS.banner=null;
  if(!HIT_CALM())FS.heat={tier:Math.max(2,spTier(me)),t0:now,side:sd,len:(FS[sd].sp&&mv?FS[sd].sp.len:1300)};AU.cheer(1);U.spWait=1900;}
/* v1.91.565: the cut-in shows her from head to chest and never larger than the picture's own pixels allow (Man: a portrait must not go soft — it was 4–6 times enlarged on phones).
   [eye line as a share of the picture's height, the picture's height] */
const FIN_EYE={kati:[.155,1536],mali:[.145,1536],rin:[.141,1536],ploy:[.086,1536],fah:[.122,1536],prod_B:[.154,1536],pailin:[.121,1448],baibua:[.153,1536],tabtim:[.135,1536],alicia:[.121,1536],chaba:[.128,1536],nl_nia:[.169,1534],nl_varya:[.201,1530],nl_meili:[.118,1519],nl_rosa:[.104,1535],nl_ladda:[.142,1440]};
function finPic(id){const h=cutPic(id),m=/class="cut-art" src="([^"]+)"[^>]*height:(-?\d+)%;top:(-?\d+)%[^>]*translateX\((-?[\d.]+)%\)/.exec(h);if(!m)return h;
  const k=m[1].split("/").pop().replace(/\.\w+(\?.*)?$/,""),e=FIN_EYE[id]||[(50-m[3])/m[2],((typeof STAND_SCALE!=="undefined"&&STAND_SCALE[k])||[])[2]||960];
  return `<img class="fc-p" src="${m[1]}" alt="" style="--eye:${e[0]};--src:${e[1]};--cx:${m[4]}%">`;}
function finCutHTML(C){const f=G.F[C.id]||{},col=f.color||"#d23246";return (()=>{const lb="必殺技";return `<div class="fincut ${C.side}" aria-live="assertive" style="--c:${col};--d:-${Math.max(0,Math.round(performance.now()-(C.t||0)))}ms;--t:${Math.round(C.ms||1500)}ms"><div class="fc-band"><i></i><div class="fc-face">${finPic(C.id)}</div></div><div class="fc-tx"><small>${lb}</small><b>${esc(C.skill)}</b><span>${esc(C.name)}</span></div></div>`;})();}
/* the result card names it when a finisher ended the bout, or when ours was never pressed */
if(typeof fightInsight==="function"){const o=fightInsight;window.fightInsight=fightInsight=function(F,U){const h=o.apply(this,arguments),r=F&&F.result;if(!r||!r.fin||r.win!=="A")return h;
  const first=String(h).split("</li>")[0];const t=`必殺技で決めた：${esc(r.fin)}`;return `<li class="pos">▲ ${t}</li>${first?first+"</li>":""}`;};}
if(typeof lossWhy==="function"){const o=lossWhy;window.lossWhy=lossWhy=function(F){const L=o.apply(this,arguments);try{const r=F.result;if(!F.A.fin)return L;
  if(r&&r.fin&&r.win==="B"){const t=`必殺技に敗れた：${r.fin}`;L.unshift([t,"","こちらの体力が減ると出してくる。その前に守りを指示しておこう",t]);}
  if(!F.A.finUsed&&F.round>=FIN_RD)L.splice(Math.min(1,L.length),0,["こちらの必殺技を使わなかった","","第2ラウンドから、スキルの下の金色のボタンを押せる。相手の体力が少ないときが一番効く","必殺技を押していない"]);
  return L.slice(0,3);}catch(e){return L;}};}
/* the older drawn moves that go off by themselves keep a smaller word while real finishers are in the bout */
const finWord=()=>{const F=typeof UI!=="undefined"&&UI.fight&&UI.fight.F;return F&&(F.A.fin||F.B.fin)?1:0;};

/* ---------- the skill tab ---------- */
/* v1.91.566: in the new skill page (sktree.js) — each finisher has its own picture like every other move, a raised key carries it, the first one also shows what it gives in every bout */
const FIN_ART={kati:["eback.star","mid.echo","heart.fire"],mali:["high.petal","edown.wind","lungs.wind"],rin:["eye.target","hook.ring","over.spark"],ploy:["body.shield","upper.crack","two.sun"],fah:["two.bolt","lowk.dust","eye.fire"],prod_B:["high.moon","cross.echo","elbow.star"],pailin:["lean.lines","jab.lines","two.star"],baibua:["eback.petal","stance.wind","etwo.beat"],tabtim:["jump.fire","knee.fire","heart.sun"],alicia:["upper.star","stance.sun","two.petal"],chaba:["hook.wave","elbow.wave","clinch.mood"]};
const finArt=(id,i)=>{const f=G.F[id]||{},a=(FIN_ART[id]||[])[i];return a&&typeof skaSVG==="function"?skaSVG(...a.split("."),f.color||"#e23b4e",{hair:SKA_HAIR[id]}):FIN_PX;};
function finCard(f,mine){if(!sk4Run(G)||!FINM[f.id]||f.camp!=="player")return "";finTrial(G);const cur=finCarried(G,f),sg=SIGNATURE[f.id],own=sg&&hasSignature(f),same=sg&&sg.name===FINM[f.id][0].n;
  const row=X=>{const on=(G.fins||{})[X.id],c=cur&&cur.id===X.id,ps=X.i===0&&same?`<small class="${own?"ev":"ev no"}">${esc(sg.desc)}</small>`:"";
    if(!on){const how=X.i===0?`親密度 ♥ Lv.7 · 今は Lv.${heartLv(f).lv}`:X.i===1?(X.ok===finOurs?X.how:`${X.how} · ${FIN_HOW10}`):X.hint;
      return `<div class="q-fn lock"><i class="q-ic">${finArt(f.id,X.i)}</i><div><b>${X.i===2?"???":esc(X.n)}</b><small>${esc(how)}</small></div></div>`;}
    return `<div class="q-fn${c?" on":""}"><i class="q-ic">${finArt(f.id,X.i)}</i><div><b>${esc(X.n)}${mine&&c?" <em>装備中</em>":""}</b><small>${esc(finText(X))}</small>${ps}</div>${mine&&!c?`<button class="q-eqb" data-act="finput" data-id="${f.id}" data-v="${X.id}">持つ</button>`:""}</div>`;};
  const use="四地方王座戦で使える · 持てるのは1つ · 一試合に一度";
  return `<div class="q-fns"><p class="meta">${use}</p>${FINM[f.id].map(row).join("")}</div>`;}

/* ---------- how they arrive: short scenes in the weekly queue ---------- */
const finName=(G,id)=>(G.F[id]||{}).name||"";
function finScene(G){const N=finNext(G);if(!N)return [];const {id,X}=N,f=G.F[id],had=finCarried(G,f);G.finW=gameWeek(G);(G.fins=G.fins||{})[X.id]=gameWeek(G);if(!had)f.fin=X.id;
  const out=[{n:"nar",show:[{id,l:"fight"}],t:`${f.name}が新しい必殺技を覚えた：${X.n} · ${finText(X)}`},{n:id,f:X.i===2?"happy":"angry",l:"fight",t:X.say}];
  if(had)out.push({n:"nar",t:"次の試合、どの技をリングに持っていく？",choice:[{t:`新しい技を持つ：${X.n}`,fx:G2=>{G2.F[id].fin=X.id;},then:[]},{t:`今のまま：${had.n}`,fx:G2=>{G2.F[id].fin=had.id;},then:[]}]});
  else out.push({n:"nar",t:`この技を持たせました · 選手画面のスキルタブで変えられます`});
  return out;}
const SK4_SAY={north:"このベルトには、ターサオの速さがついてきたな",isan:"このベルトには、コラートの拳の重さがついてきたな",central:"このベルトには、ロッブリーの賢さがついてきたな",south:"このベルトには、チャイヤーの美しい型がついてきたな"};
function sk4Scene(G,r){const n=RG_ORDER.filter(x=>(G.seen||{})["sk4_"+x]).length,all=RG_ORDER.every(x=>sk4Got(G,x)>0);
  return [...(n<=1?[{n:"coach",t:"昔から拳士が唱えてきた句がある。「コラートの重い拳、賢きロッブリー、チャイヤーの美しい型、ターサオより速く」。四つの地方を回れば、四句ぜんぶ自分のものだ"}]:[]),
   {n:"coach",t:SK4_SAY[r]},{n:"nar",t:"四地方の系統に、ジム全員が覚えられる新しい技が加わりました · 選手画面のスキルタブで強化できます"},
   ...(all?[{n:"coach",t:"四句ぜんぶそろったな。…五句目は、ワシらが作る番だ"}]:[])];}
if(typeof EVENTS!=="undefined"&&!EVENTS.some(e=>e.id==="fin_new")){EVENTS.push(
  {id:"fin_intro",pri:6,look:"fight",bg:"gym",when:G=>sk4Run(G)&&!!G.region.galaDone,steps:[{fx:G=>finFirsts(G)},{n:"coach",t:"四地方王座戦の相手は、どいつも一段上だ。うちの選手にも、自分だけの必殺技が要るころだな"},
    {n:"coach",t:"使えるのは四地方王座戦だ。一試合に一度きり、二ラウンド目から。タイミングをよく選べ"},
    {n:"coach",t:"それと、気をつけろ。各地方の王者も、自分の技を持っとるぞ"},
    {n:"nar",t:"それぞれの必殺技と新しい技の覚え方は、選手画面のスキルタブで見られます"}]},
  {id:"fin_new",rep:1,pri:5,look:"fight",bg:"gym",when:G=>sk4Run(G)&&!!(G.seen&&G.seen.fin_intro)&&G.finW!==gameWeek(G)&&!!finNext(G),steps:[{inject:G=>finScene(G)}]});
  for(const r of ["north","isan","central","south"])EVENTS.push({id:"sk4_"+r,pri:5,look:"fight",bg:"gym",when:G=>sk4Run(G)&&(sk4Sync(G)[r]||0)>0,steps:[{inject:G=>sk4Scene(G,r)}]});}
sk4Init();
