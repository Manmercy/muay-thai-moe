/* v1.91.122 (Man): Baiyok and Pailin become characters you can grow close to — chat, gifts, time together, heart scenes and love —
   once the camp has fought her often and beaten her more often than not (6 bouts, 4 wins, any of our fighters).
   Both stay in their own corner of the story: Pailin keeps running Vector in Bangkok; Baiyok, once she is yours and fighting free in white,
   can move into the camp. Their romance keeps its own track (G.xlov / G.xlex) beside the heroines' and the regional champions'. */
const XL_IDS=["prod_B","pailin"],XL_NEED={n:6,w:4};
const xlIs=id=>XL_IDS.includes(id);
const xlRec=(G,id)=>{let n=0,w=0;for(const c of G.cal||[])if(c.b===id&&G.F[c.a]){n++;if(c.res==="W")w++;}return {n,w};};
const xlOn=(G,id)=>!!(G&&G.xl&&G.xl[id]&&G.xl[id].open!=null&&G.F[id]);
const xlLov=(G,id)=>!!(G&&G.xlov&&G.xlov[id]!=null);
const xlLovN=G=>G&&G.xlov?Object.keys(G.xlov).filter(k=>G.F[k]).length:0;
const xlDue=(G,id)=>{const f=G.F[id];if(!f||xlOn(G,id))return false;if(id==="pailin"&&typeof vecSettled==="function"&&!vecSettled(G))return false;/* v1.91.249: not while she is trying to take Ploy away */if(id==="prod_B"&&!(G.prodigy&&G.prodigy.B==="prod_B"))return false;const r=xlRec(G,id);return r.n>=XL_NEED.n&&r.w>=XL_NEED.w;};
const xlWho=id=>id==="prod_B"?"バイヨック":"パイリン";
const xlCamp=(G,f)=>f.camp==="player"?"シリチャイジム":f.id==="pailin"?"ベクタージム":f.indie?"フリー":"黄金虎";
function xlOpen(G,id){G.xl=G.xl||{};G.xl[id]={open:absWeek(G)};const f=G.F[id];f.met=true;f.know=f.know||{};if((f.bond||0)<12)f.bond=12;f.lastTouch=absWeek(G);G.chatIn=G.chatIn||{};G.chatIn[id]=G.week;}
function xlTake(G,id){G.xlov=G.xlov||{};G.xlov[id]=absWeek(G);if(G.xlex)delete G.xlex[id];if(G.friendz)delete G.friendz[id];if(G.mono)delete G.mono;add(G,id,"morale",12);}
function xlBreak(G,id){if(!xlLov(G,id))return;delete G.xlov[id];G.xlex=G.xlex||{};G.xlex[id]=absWeek(G);add(G,id,"bond",-20);add(G,id,"morale",-15);}
/* weekly: new chats once she is close enough (same rhythm as the heroines), a lover texts at least every other week */
function xlWeekly(G){G.chatIn=G.chatIn||{};try{xlProofWeekly(G);}catch(e){console.error("xl proof",e);}const rng=mulberry32(G.seed*37+G.week*11+5);
  for(const id of XL_IDS){if(!xlOn(G,id))continue;const f=G.F[id];if(G.chatIn[id]||isAway(G,id))continue;if(gameWeek(G)-(G.chatLastAbs?.[id]??-999)<(xlLov(G,id)?2:3))continue;
    if(xlLov(G,id)||(f.bond||0)>=CHAT_BOND&&rng()<.35+((f.bond||0)>=50?.1:0))G.chatIn[id]=G.week;}}
/* time together — five places each, in order; after that a short visit from a small pool */
function xlHang(id){const f=G.F[id];if(!f||!xlOn(G,id)||G.freeUsed||isAway(G,id))return;G.freeUsed=true;f.lastTouch=absWeek(G);f.xlDate=f.xlDate||0;
  const D=XL_DATE[id],i=f.xlDate,first=i<D.length,d=first?D[i]:XL_AGAIN[id][(i-D.length)%XL_AGAIN[id].length];f.xlDate++;
  const gain=first?7:4;save();AU.startMusic("date");
  playScene([...d.steps(G),{inject:G2=>{add(G2,id,"bond",gain);add(G2,id,"morale",4);return [{n:"nar",t:`親密度：${f.name} +${gain}`}];}}],()=>{AU.startMusic("hub");save();render();},{bg:d.bg,look:"casual"});}
function xlHangHTML(id){const f=G.F[id],D=XL_DATE[id],i=f.xlDate||0;const nx=i<D.length?D[i].name:"気軽に会う";
  return `<h2>一緒に過ごす：${esc(f.name)}</h2><p class="meta">${id==="pailin"?"パイリンはバンコクにいる · チェンマイに来る時に約束しよう":"相手の都合に合わせて約束する"} · 今週の自由時間を使う</p>
   <div class="acts"><button class="actbtn hspot" data-act="xhanggo" data-id="${id}" ${G.freeUsed?"disabled":""}><b>${esc(nx)}</b><small>${i<D.length?`新しい場所 ${i+1}/${D.length}`:"無料"}</small></button></div>`;}
function xlBreakAsk(id){const f=G.F[id];if(!xlLov(G,id))return;playScene([{n:"nar",t:`本当に別れる？ お相手：${f.name}さん`,choice:[
    {t:"別れる",fx:G2=>xlBreak(G2,id),then:XL_BREAK[id]},{t:"今はやめておく",nk:1,then:[{n:"nar",t:"スマホをしまう前に、「会いたい」とだけ打って送った"}]}]}],()=>{save();render();},{bg:"night",look:"casual"});}
/* which heart scene is due (25 / 45 / 65 closeness, in order) */
const xlHeartDue=(G,id,k)=>xlOn(G,id)&&!isAway(G,id)&&(G.F[id].bond||0)>=XL_HEART_AT[k]&&(k===0||G.seen["xlh_"+id+"_"+(k-1)])&&gameWeek(G)-(G.xlHeartAbs||-99)>=2;
const XL_HEART_AT=[25,45,65];
Object.assign(ACT,{xhang:d=>{UI.modal={type:"xhang",id:d.id};render();},xhanggo:d=>{UI.modal=null;xlHang(d.id);},xbreak:d=>xlBreakAsk(d.v)});

/* ---------- Baiyok ---------- */
SPK.prod_B={name:"バイヨック",color:"#d9b24a"};
/* v1.91.166 (Man): Baiyok gets a full kit like everyone else — Fah's tree (her old Division B rival line, 48 skills), Lv.42 legend tips of her own,
   two hidden powers, a signature and a hot-form title. As a rival she still fights without skills (skInert in engine.js); the kit opens when she moves in. */
const BY_CAP={
 fah_0a5:["by_0a5","千手のヒジ","Lv.42 · 伝説級 · 写し取った千の技を、自分だけの一本のヒジに · ヒジ威力 +22% ヒジ精度 +4% · バイヨックの持ち味：スタミナ消費 −1%",r=>({staSave:.01*r})],
 fah_0b5:["by_0b5","自由のヒジ","Lv.42 · 伝説級 · 誰の技も映さず、生まれて初めて思うままに戦う · ヒジの採点 +16% ヒジ威力 +12% 士気の効果 +2% · バイヨックの持ち味：士気の効果 +1%",r=>({mor:.01*r})],
 fah_1a5:["by_1a5","百発のパンチ","Lv.42 · 伝説級 · 一発ずつ数えて、もう外さない · パンチ威力 +18% パンチの採点 +10% スタミナ消費 −4% · バイヨックの持ち味：パンチ精度 +1%",r=>({hit:{punch:.01*r}})],
 fah_1b5:["by_1b5","最初の大雨","Lv.42 · 伝説級 · 練習中に降り出した最初の大雨のように重いパンチ · パンチ威力 +24% パンチ精度 +3% 体力が低いと精度 +3% · バイヨックの持ち味：回避 +1%",r=>({evade:.01*r})],
 fah_2a5:["by_2a5","翡翠のメーマイ","Lv.42 · 伝説級 · 誰も見たことのない笑顔が相手の構えを崩す · カウンター +6% カウンター威力 +16% 回避 +2% · バイヨックの持ち味：カウンター +1%",r=>({ctr:.01*r})],
 fah_2b5:["by_2b5","白い翡翠","Lv.42 · 伝説級 · 自分の白い衣装で最終ラウンドまで立ち続ける · 体力が低いと精度 +6% スタミナ回復 +18% 士気の効果 +2% · バイヨックの持ち味：スタミナ回復 +3%",r=>({regen:.03*r})]};
const BY_NM={ /* v1.91.169 (Man): Muay Thai names — real strikes and mae mai/luk mai (only ones the five don't use), with Baiyok's story kept in the descriptions and the passives */
 tiger:["ばあちゃん直伝の打ちヒジ","七歳の時にばあちゃんが教えてくれた、上から打ち下ろすヒジ · ヒジ威力 +12% 精度 +2%"],
 f_cut:["影のヒジ","相手が使ったばかりの斜めヒジを、そのまま打ち返す · ヒジ威力 +8% ヒジ精度 +1.5%"],
 f_flex:["木の柄の縄跳び","パッシブ · すべての練習の疲労 −5%"],
 f_storm:["三拍子写し","相手の連打を一度見ただけで、同じ連打を返す。打ちヒジ、切りヒジ、回転ヒジ · ヒジ威力 +12% ヒジ精度 +3% ヒジの採点 +6%"],
 f_thunder:["サラップ・ファンプラー（ジグザグの歩み）","Lv.14 · メーマイ · 左右に踏み替えて避け、縄跳びの足替えのように左右のヒジ · ヒジ威力 +14% ヒジ精度 +4%"],
 f_sky:["リング中央の反射ヒジ","Lv.22 · 達人級 · ヒジ威力 +16% パンチ威力 +8% ヒジ精度 +3%"],
 fah_rush:["十まで数えるストレート","前に出ながら、心の中で数えてストレートを連打 · パンチ精度 +2% パンチの採点 +8%"],
 f_blitz:["前に出るジャブ","ラウンド中、静かにジャブで相手を下がらせる · パンチ精度 +1.5% パンチの採点 +6% スタミナ消費 −2%"],
 reckless:["黄金虎の鉄の体","パッシブ · 攻めのスタミナ消費 −8%"],
 f_tornado:["フックとアッパーの連打","ストレート、フック、アッパー。ノートに書いた通りに全部 · パンチ精度 +3% パンチ威力 +10% パンチの採点 +8%"],
 f_hurricane:["コーナーに追い込むフック","Lv.14 · 短いフックで追い込み続け、ラウンド中バテない · パンチ精度 +4% パンチ威力 +12% スタミナ消費 −3%"],
 f_heaven:["接近戦を貫くストレート","Lv.22 · 達人級 · パンチ威力 +16% パンチ精度 +4% パンチの採点 +8%"],
 grin:["静かな構え","体力45未満で精度 +3%"],
 f_taunt:["カウンターの距離に誘う","じっと立って、相手がしびれを切らして飛び込むのを待つ · カウンター +3% 回避 +1%"],
 f_party:["リングの達人","パッシブ · すべての試合で得るEXP +6%"],
 f_show:["歓声を呼ぶヒジ","きれいなヒジに、初めて観客が名前を叫んだ · 士気の効果 +2% パンチの採点 +4% キックの採点 +4% 体力が低いと精度 +2%"],
 f_smile:["ユアン・トートヘー（投網）","Lv.14 · ルークマイ · 腕を広げてパンチを受け、接近戦で返す · 体力が低いと精度 +5% カウンター +4% 士気の効果 +2%"],
 f_star:["ばあちゃんのメーマイ","Lv.22 · 達人級 · 回避 +3% カウンター +5% 体力が低いと精度 +4% スタミナ回復 +10%"],
 fah_0a1:["写しの飛び込みヒジ","Lv.26 · 写し · 相手の飛び込みヒジを一度見ただけで、もっと正確に返す · ヒジ威力 +14% ヒジ精度 +2%"],
 fah_0a2:["写し目","パッシブ · Lv.30 · ヒジ威力 +3% · ラウンドごとに相手がいちばん当てた武器を覚え、次のラウンドでその武器の精度 +1% 威力 +2%（段階ごと）"],
 fah_0a3:["力を借りるヒジ","Lv.34 · 写し · 相手の突進の力を借り、ガードを割ってヒジを突き返す · ヒジ威力 +14% ヒジの採点 +8%"],
 fah_0a4:["パンチの道を開くヒジ","パッシブ · 前進パンチ系統を補強 · Lv.38 · パンチ威力 +2.5% スタミナ消費 −0.5%"],
 fah_0b1:["鏡の回転ヒジ","Lv.26 · 鏡のヒジ · 相手が回したばかりの回転ヒジを、同じ形で返す · ヒジの採点 +14% 士気の効果 +1%"],
 fah_0b2:["重なる影","パッシブ · 映し返す技は、手本よりも美しい · Lv.30 · ヒジの採点 +3% 士気の効果 +0.4%"],
 fah_0b3:["チャーン・プラサーン・ガー（牙を合わせる象）","Lv.34 · 鏡のヒジ · ルークマイ · 軽く動いてから、両ヒジを合わせて落とす · 回避 +1.5% ヒジ威力 +10% ヒジの採点 +6%"],
 fah_0b4:["無表情のヒジ","パッシブ · 静の守り系統を補強 · Lv.38 · 体力が低いと精度 +1% 士気の効果 +0.5%"],
 fah_1a1:["七拍子の連打","Lv.26 · 数えるパンチ · 七発の連打を数え間違えない · パンチの採点 +10% パンチ威力 +10% スタミナ消費 −2%"],
 fah_1a2:["ランナーの肺","パッシブ · Lv.30 · スタミナ消費 −1.5% スタミナ回復 +3%"],
 fah_1a3:["コーナーへ追い込む","Lv.34 · 数えるパンチ · 一言も話さずに、相手をコーナーへ追い詰める · パンチ威力 +16% パンチ精度 +2%"],
 fah_1a4:["圧をかける歩み","パッシブ · 静の守り系統を補強 · Lv.38 · 体力が低いと精度 +1% カウンター +0.6%"],
 fah_1b1:["一発だけのフック","Lv.26 · 自由のパンチ · 誰にも命令されず、思うままに打ち込む一発 · パンチ威力 +18% 体力が低いと精度 +2%"],
 fah_1b2:["ムエタイの心","パッシブ · Lv.30 · 体力が低いと精度 +1.2% パンチ威力 +1%"],
 fah_1b3:["リング中央の打ち合い","Lv.34 · 自由のパンチ · リング中央で下がらずに打ち合う · パンチ威力 +14% 接近戦の防御 +0.3"],
 fah_1b4:["ヒジの道を開くパンチ","パッシブ · 映し返し系統を補強 · Lv.38 · ヒジ威力 +3%"],
 fah_2a1:["腕で払って返す","Lv.26 · 誘い返し · 腕でパンチを払って、すぐに返す · カウンター +4% 回避 +1.5%"],
 fah_2a2:["相手を捉える目","パッシブ · Lv.30 · 士気の効果 +0.5% カウンター +0.6%"],
 fah_2a3:["カー・チークラン（巣を裂くカラス）","Lv.34 · 誘い返し · ルークマイ · パンチを払い分け、飛び込んできたところに返す · カウンター +3% カウンター威力 +14%"],
 fah_2a4:["静かなヒジの間合い","パッシブ · 映し返し系統を補強 · Lv.38 · ヒジ精度 +1.5% カウンター威力 +2%"],
 fah_2b1:["ばあちゃんの受け立ち","Lv.26 · 不動の構え · どんなに痛くても顔色を変えない · 体力が低いと精度 +4% スタミナ回復 +10%"],
 fah_2b2:["ばあちゃんの確かなヒザ","パッシブ · Lv.30 · 体力が低いと精度 +1.5%"],
 fah_2b3:["白い衣装の立て直し","Lv.34 · 不動の構え · 何もなかったように立ち上がり、ほこりを払う · スタミナ回復 +15% 士気の効果 +1.5%"],
 fah_2b4:["静かな歩み","パッシブ · 前進パンチ系統を補強 · Lv.38 · スタミナ消費 −1% パンチの採点 +3%"]};
const byFxAdd=(a,b)=>{const o={...a};for(const k in b){if(b[k]&&typeof b[k]==="object"){o[k]={...(a[k]||{})};for(const w in b[k])o[k][w]=(o[k][w]||0)+b[k][w];}else o[k]=(o[k]||0)+b[k];}return o;};
(function byKit(){if(SKILLS.prod_B||!SKILLS.fah)return;REQ_ALIAS.prod_B="fah";
  SK_LINES.prod_B=["映し返し系統","前進パンチ系統","静の守り系統"];
  SKILLS.prod_B=SKILLS.fah.map(s=>{const c=BY_CAP[s.id];if(!c){const n=BY_NM[s.id];return n?{...s,name:n[0],desc:n[1]}:s;}const [id,name,desc,ad]=c;return {...s,id,name,desc,fx:r=>byFxAdd(s.fx(r),ad(r))};});
  TRAITS.prod_B=[{id:"by_count",name:"百まで数えて外さない",desc:"パンチ精度 +4% · 攻撃のスタミナ消費 −5%",fx:{hit:{punch:.04},staSave:.05}},
    {id:"by_grandma",name:"ばあちゃんのムエタイ",desc:"カウンター +4% · インターバル回復 +10%",fx:{ctr:.04,regen:.1}}];
  SIGNATURE.prod_B={name:"木の柄の縄跳び",desc:"親密度 ♥ Lv.7以上 · ヒジ威力 +12% · スタミナ消費 −5%",fx:{dmg:{elbow:.12},staSave:.05}};
  SK_ROOTS.prod_B=[[{"n":"写し","m":"一度見れば、すぐに返せる"},{"n":"鏡のヒジ","m":"相手の技をヒジで映し返す"}],[{"n":"数えるパンチ","m":"数えた連打は外さない"},{"n":"自由のパンチ","m":"思うままにパンチを打ち込む"}],[{"n":"誘い返し","m":"静かに待ち、飛び込んできたところに返す"},{"n":"不動の構え","m":"白い衣装で最後まで立ち続ける"}]];
  HOT_TITLES.prod_B={name:"笑い始めた天才",desc:"精度と回避が少しアップ",prep:.026,ev:.012};})();
/* in the camp she fights on Fah's lines like a main-cast fighter; her points are re-spent along her home line once (on moving in, or the first load after this update) */
function byCampKit(G){const f=G&&G.F&&G.F.prod_B;if(!f||f.camp!=="player")return;
  if(!HOME_STYLE.prod_B){HOME_LINE.prod_B=HOME_LINE.fah;HOME_STYLE.prod_B=HOME_STYLE.fah;LINE_K.prod_B=[.05,.03,.06];LINE_KR.prod_B=[0,0,0];/* v1.91.168: her own line tuning — Fah's offsets assume Fah's stronger hidden powers; with these she lands level with Fah (sim: 5 girls + Baiyok, Fah-shaped stats, Lv.25/32/42) */}
  if(f.byKit)return;f.byKit=1;f.skills={};f.equip=[];f.spv=2;f.sp=SP_PER_LV(f)*Math.max(0,(f.lvl||1)-1);if(f.trLv==null){f.trLv=3;f.trBase=3;}if(!f.trait)f.trait=TRAITS.prod_B[0].id;
  const L=HOME_LINE.prod_B,ord=[...skillList("prod_B")].sort((x,y)=>((x.line===L?0:x.school==="build"?1:2)-(y.line===L?0:y.school==="build"?1:2)));
  let go=true;for(let i=0;go&&f.sp>0&&i<400;i++){go=false;for(const sk of ord){if(f.sp>0&&learnSkill(G,"prod_B",sk.id)){go=true;break;}}}}
const XL_PROF={
 prod_B:{age:20,height:"171cm",blood:"B",bday:"2月14日",home:"チェンマイ · メーカー運河沿いのばあちゃんの家",heritage:"ばあちゃんのムエタイ（黄金虎ジムに入る前）",
  personality:"静かで口数が少なく、正直すぎて冷たく見える。優しいのに表し方がわからない。生まれて初めて、ムエタイを楽しむことを覚えているところ",likes:["木の柄の縄跳び","朝五時のおかゆ","練習中の雨"],
  dislikes:["笛の音","黒い衣装","「計画通り」という言葉"],hobby:"キックを百回ずつ数えて、小さなノートに書く。ノートの後ろ半分は水彩画で、誰にも見せたことがない",
  story:"七歳からばあちゃんにムエタイを習い、学校の体育祭では毎年二位。十三歳で黄金虎ジムにプロイの控えとして入った。技を写すのが速くて天才と呼ばれたが、自分をすごいと思ったことはない。自分の名前で戦った、あの日までは",
  secret:"シリチャイジムと戦った試合の券を、全部くつ箱にしまっている。券の裏には結果が書いてある"},
 pailin:{age:31,height:"175 cm",blood:"A",bday:"8月23日",home:"コラート · 今はバンコク、ベクターの研究室近くのマンション",heritage:"コラートのムエタイ（プロイと同じ流派）+ スポーツ科学",
  personality:"自信家で、何でも数字で考え、からかうのが上手。間違いはなかなか認めないが、データにはいつも正直。家族と正義をとても大切にし、女性をいじめる男が大嫌い。口で言うよりずっと妹を心配している",likes:["砂糖なしのブラックコーヒー","表計算","カオヤイの雲海"],
  dislikes:["「運」と言う人","単位のないデータ","プロイの姉と呼ばれること","女性を見下す男"],hobby:"朝五時のランニングに、時計を三つ持っていく",
  story:"コラートの体育教師の家の長女。プロイより先にムエタイを始め、バンコクでスポーツ科学を学んでベクタージムを作った。その資金が誰から来たものかは、あとになって知った",
  secret:"プロイの最初のグローブを、今も仕事部屋の棚にしまっている。プロイはとっくに捨てられたと思っている"}};
Object.assign(GIFTS,{
 yb_rope:{name:"名前入りの木の柄の縄跳び",price:600,bond:18,only:"prod_B",cat:"keep"},yb_ribbon:{name:"金糸の新しい髪リボン",price:1500,bond:40,only:"prod_B",cat:"wear"},
 pl_pen:{name:"名前入りの万年筆",price:1400,bond:20,only:"pailin",cat:"keep"},pl_scarf:{name:"紫のコラートシルクのスカーフ",price:2600,bond:42,only:"pailin",cat:"wear"}});
const XL_GPREF={prod_B:{love:["yb_rope","yb_ribbon","khanom","wrap","malai"],like:["sausage","tea","photo","shorts","mongkhon"],dislike:["stickers"]},
 pailin:{love:["pl_pen","pl_scarf","coffee","book","bracelet"],like:["tea","sketch","spa","prajiad"],dislike:["doll"]}};
const XL_GLINES={prod_B:{love:"…私に？ただあげたいからって物をくれた人は、今までいなかった。毎日使う",like:"ありがとう…大切にする",ok:"ありがとう",dislike:"…どこに貼ればいいかわからない。でも、ありがとう"},
 pailin:{love:"…思ったより正確に、私のデータを集めていますね。毎日使います。何日使ったかも数えます",like:"悪くありません。十点満点の八点です",ok:"ありがとうございます",dislike:"ぬいぐるみ…プロイに送ります。こういうのが好きじゃないふりをするのが好きな子なので"}};
const XL_GAGAIN={prod_B:{food:["また{g}…前のは、一晩で全部食べた","半分はばあちゃんに分ける。誰にもらったのか聞かれたけど、まだ答えてない"],wear:["前のはまだ破れてない。でもこれは、試合の日に使う","{g}がもう一つ…これで交互に使える"],keep:["また{g}。券と同じ箱にしまっておく","好きだって覚えててくれた…覚えてくれる人は、あまりいない"],exp:["またか…いい。その日は練習しない"]},
 pailin:{food:["また{g}ですね。何週間おきに買ってくれるか、記録をつけ始めました","今回の分は研究室のみんなに分けます。私にも贈り物をくれる人がいると、わかるように"],wear:["{g}がもう一つ。月曜と木曜で使い分けます","前のもまだきれいです。でも、これもいただきます。ほしかったという意味ではありませんよ"],keep:["また{g}。仕事机に置いています。毎日みんなに聞かれます","データの再確認：あなたは私の好きなものを覚えている"],exp:["またですか？予定を空けておきます"]}};
for(const id of XL_IDS){if(typeof PROFILES!=="undefined"&&!PROFILES[id])PROFILES[id]=XL_PROF[id];if(!GIFT_PREF[id])GIFT_PREF[id]=XL_GPREF[id];if(!GIFT_LINES[id])GIFT_LINES[id]=XL_GLINES[id];if(!GIFT_AGAIN[id])GIFT_AGAIN[id]=XL_GAGAIN[id];if(typeof SOUV_LOVE!=="undefined"&&!SOUV_LOVE[id])SOUV_LOVE[id]=id==="prod_B"?["n_umbrella","p_lampang"]:["c_bencharong","i_praewa"];}
Object.assign(TELL_MEET,{prod_B:"…いい。川辺のお寺の広場。先に行ってる",pailin:"いいですよ。夕方六時の便に乗ります。夜九時に、友人のマンションの下のカフェで会いましょう"});
Object.assign(TELL_SPOT,{prod_B:"川辺のお寺の広場",pailin:"ニマーンの真ん中の深夜カフェ"});
const XL_YES={prod_B:"…どう答えればいいかわからない。誰も教えてくれなかった…でも、第五ラウンドより心臓が速い。だからたぶん、答えは「はい」",
 pailin:"今日あなたが言うことは計算済みでした…でも、自分がこんなに嬉しくなることは計算していませんでした。お受けします"};
const XL_WAIT={prod_B:"…自分の気持ちが、まだわからない。少し時間がほしい。だめという意味じゃない",pailin:"データがまだ足りません…もう少し集めさせてください。誤解しないでくださいね。だめという意味ではありません"};
const XL_BREAK={prod_B:[{n:"prod_B",f:"pout",l:"casual",t:"…わかった"},{n:"prod_B",f:"pout",l:"casual",t:"人前では泣かない。ばあちゃんにそう教わった…でも今夜は、少し長くサンドバッグを蹴る"}],
 pailin:[{n:"pailin",f:"sad",l:"casual",t:"…兆候は前から見えていました。自分のデータを信じたくなかっただけです"},{n:"pailin",f:"sad",l:"casual",t:"正直に言ってくれてありがとうございます。行ってください。私の気が変わって、引き止めてしまう前に"}]};

/* the opening scenes — after 6 bouts and 4 losses she comes to find out why */
EVENTS.push({id:"xl_open_prod_B",look:"casual",bg:"camp_night",pri:45,when:G=>xlDue(G,"prod_B"),steps:[
 {inject:G=>{const r=xlRec(G,"prod_B");return [{n:"nar",t:"夜の九時過ぎ。練習場の明かりはもう消えている。ジムの前に、小さなノートを持った人影が立っていた"},
  {n:"prod_B",f:"happy",l:"casual",t:`数えてある。このジムとの試合は${r.n}回。勝ったのは${r.n-r.w} 負け ${r.w}`}];}},
 {n:"prod_B",f:"pout",l:"casual",t:"黄金虎ジムでは、二回続けて負けたら三時間の追加練習。もう、どこを増やせばいいかわからないくらい増やした"},
 {n:"prod_B",f:"happy",l:"casual",t:"だから、私に勝った選手のコーナーに立っていた人に聞きに来た…このジムは、私がやっていない何を練習してる？"},
 {n:"nar",t:"何と答える？",choice:[
  {t:"「まず楽しく練習して、それから厳しく練習する」",fx:G=>add(G,"prod_B","bond",4),then:[{n:"prod_B",f:"pout",l:"casual",t:"楽しく…書いておいた。まだわからない。でも、書いておいた"}]},
  {t:"「練習のあとに、一緒にご飯を食べる人が待ってる」",fx:G=>add(G,"prod_B","bond",6),then:[{n:"prod_B",f:"flustered",l:"casual",t:"…夕飯も入るの？それが練習に入るなんて、考えたこともなかった"}]},
  {t:"「自分で見においで。日曜日に」",fx:G=>add(G,"prod_B","bond",5),then:[{n:"prod_B",f:"happy",l:"casual",t:"日曜…わかった。みんなが起きる前に来る"}]}]},
 {n:"prod_B",f:"pout",l:"casual",t:"…番号を聞いてもいい？ムエタイのことで聞きたいことができるかもしれない。ムエタイのことだけ"},
 {fx:G=>xlOpen(G,"prod_B")},{n:"nar",t:"バイヨックと友達になった · キャラのタブからチャット、贈り物、一緒に過ごすことができる"}]});
EVENTS.push({id:"xl_open_pailin",look:"casual",bg:"cafe",pri:45,when:G=>xlDue(G,"pailin"),steps:[
 {n:"nar",t:"📱 登録していないバンコクの番号から：「明日チェンマイにいます。大学前のカフェに十時。来なければ、負けを認めたとみなしますね」"},
 {inject:G=>{const r=xlRec(G,"pailin");return [{n:"nar",t:"パイリンは先に来て待っていた。タブレットは机に伏せてあり、二杯目のブラックコーヒーは半分減っている"},
  {n:"pailin",f:"happy",l:"casual",t:`${r.n}試合、データでは私が勝つはずでした。負けたのは${r.w}試合…今日は、ベクターの代表として来たのではありません`}];}},
 {n:"pailin",f:"pout",l:"casual",t:"私に測れない変数が何なのか、そしてなぜそれが私の研究室ではなくあなたのジムにあるのか、知りたい一人として来ました"},
 {n:"nar",t:"何と答える？",choice:[
  {t:"「測れたら、それはもうムエタイじゃないよ」",fx:G=>add(G,"pailin","bond",4),then:[{n:"pailin",f:"pout",l:"casual",t:"いちばん嫌いな答えです…でも、まだ反論できるデータがありません"}]},
  {t:"「待っている人のために戦ってるからだよ。数字のためじゃなく」",fx:G=>add(G,"pailin","bond",6),then:[{n:"pailin",f:"flustered",l:"casual",t:"…十年前、プロイに同じことを言われました。一字一句同じです"}]},
  {t:"「今言ったらつまらないでしょ」",fx:G=>add(G,"pailin","bond",5),then:[{n:"pailin",f:"happy",l:"casual",t:"ずるいですね。では、これからもあなたのデータを集め続けるしかありませんね"}]}]},
 {n:"pailin",f:"happy",l:"casual",t:"連絡先を交換しましょう。純粋に研究のためです…チェンマイに来たこと、プロイには言わないでくださいね"},
 {fx:G=>xlOpen(G,"pailin")},{n:"nar",t:"パイリンと友達になった · キャラのタブからチャット、贈り物、一緒に過ごすことができる"}]});

/* ---------- chats (5 topics each · a reply moves her closeness a little) ---------- */
CHAT.prod_B=[
 {id:"yb_count",x:[
  ["左キック三百、右三百、終わった…数えてくれる人がいないから、あなたに送って数えてもらう",[["数えた。ぴったり六百。すごいよ",2,"…数えてくれる人がいると、なぜか軽くなる"],["脚も休ませてあげて",1,"私の脚を心配してくれた人は、いなかった。ありがとう"],["どうして七百じゃないの？",0,"わかった。明日は七百"]]],
  ["黄金虎ジムでは、キックの数が足りないと、足りるまで笛が長く鳴る。今でも寝ている時に聞こえる",[["ここに笛はないよ。デーンおばさんがご飯だよって呼ぶ声だけ",2,"…ご飯だよって呼ぶ声。そっちを聞きたい"],["少しずつ忘れていこう",1,"そうしようとしてる"],["規律の練習にはなったね",0,"…ふうん"]]],
  ["もう寝る。明日は五時",[["おやすみ。笛の夢を見ませんように",2,"…もし見たら、代わりにデーンおばさんの声を思い出す"],["五時にお寺の広場で会おう",1,"わかった。遅れないで"],["うん",0,"うん"]]]]},
 {id:"yb_grandma",x:[
  ["最近ご飯を食べるのがゆっくりになったのはなぜかって、ばあちゃんに聞かれた",[["それで何て答えたの？",1,"ご飯は十分で食べるものじゃないって教えてくれた人がいる、と言った。ばあちゃんは咳き込むくらい笑った"],["おばあちゃん、よく見てるね",2,"ばあちゃんは何でも見てる…教えてくれた人の名前も聞かれた"],["早く食べるのも悪くないよ",0,"…もう、ゆっくりのほうが好き"]]],
  ["ラウンドの最後に使うヒジは、七歳の時にばあちゃんが教えてくれた。誰かが私を天才と呼ぶより、前のこと",[["おばあちゃんのムエタイが、バイヨックの中でいちばんきれいだよ",2,"ばあちゃんに言っておく。きっとすごく喜ぶ"],["おばあちゃんに会ってみたいな",2,"ばあちゃんもあなたに会いたがってる。おかゆを食べに連れておいでって"],["黄金虎ジムで教わったんじゃないの？",0,"捨てろと言われた。捨てなかった"]]],
  ["日曜にばあちゃんがゲーンソム（すっぱいカレー）を作る。もし空いてたら…",[["空いてる！絶対行く",2,"…辛さを控えめにするよう、ばあちゃんに言っておく"],["予定を見てみるね",1,"大丈夫。また今度でいい"],["辛いのはあまり食べないんだ",0,"ばあちゃんが澄んだスープを作ってくれる…ばあちゃんは私より優しい"]]]]},
 {id:"yb_fah",x:[
  ["ファーが、白地に金の縁のバンデージの写真を送ってきて、まだ使ってるかって",[["今も全部の試合で使ってるよね？",2,"全部の試合で使ってる。でもファーには言わないで。調子に乗るから"],["ファーは心配してるんだよ",1,"…わかってる。心配してくれる人に何て返せばいいか、わからないだけ"],["声をかけてみなよ",0,"三回打って、三回消した"]]],
  ["黄金虎ジムにいた頃は、毎晩ファーの映像を見せられた。ファーのように戦え、と言われて",[["でも今は、自分の戦い方をしてるよ",2,"うん。衣装は自分で選んだ。技も自分で選んだ。話したい相手も、自分で選んだ"],["ファーは本当に強いよ",1,"強い。でも、いつか必ず勝つ"],["大変だったでしょ",0,"もう慣れた"]]],
  ["次に私がファーに勝ったら、怒る？",[["いい試合をしたほうを喜ぶよ",2,"…今まで聞いた中で、いちばん公平な答え"],["もちろんファーを応援するよ",0,"当然だ。ファーはあなたのジムだから"],["やってみなよ",1,"やってみる"]]]]},
 {id:"yb_rain",x:[
  ["雨が降ってる。お寺の広場は泥だらけ。まだ練習してる",[["ジムの屋根の下で練習してもいいよ",2,"…本当に？入る前に足をふく"],["滑らないように気をつけて",1,"もう二回すべった。痛くない"],["雨の日は休みなよ",0,"休み方がわからない"]]],
  ["小さい頃、雨は天使の拍手だとばあちゃんが言ってた。だから雨の日の練習が好き",[["じゃあ天使はバイヨックのファンなんだね",2,"あなたは変なことを言う。でも、好き"],["おばあちゃん、素敵なことを言うね",1,"ばあちゃんの言葉は何でもきれい。お金の話以外は"],["濡れると風邪をひくよ",0,"ひいたことがない"]]],
  ["雨がやんだ。空がすごくオレンジ色…写真を撮った。送る",[["すごくきれい。送ってくれてありがとう",2,"空の写真を誰かに送ったのは、初めて"],["ジムの空も同じ色だよ",1,"じゃあ、同じ空を見てる"],["スマホのカメラ、きれいだね",0,"…ばあちゃんが買ってくれた"]]]]},
 {id:"yb_smile",x:[
  ["今日、お寺の祭りの試合に勝った。手を上げた時に笑ってたって、観客に言われた。自分では気づかなかった",[["見たいな。動画を送って",2,"…笑わないで。笑うのは苦手"],["おめでとう！",1,"ありがとう"],["リングで笑うと打ち返されるよ",1,"わかってる…気をつける"]]],
  ["前のジムの教本に、リングで笑うことは載ってなかった。だから、私は笑えないんだと思ってた",[["笑えるよ。一緒に笑う人がいなかっただけ",2,"今は、いる"],["少しずつ練習すればいいよ",1,"鏡の前で練習した。怖いって、ばあちゃんに言われた"],["笑わないのもかっこいいよ",0,"じゃあ、あなたには笑わない"]]],
  ["私がもっと笑うようになったら、あなたは嬉しい？",[["いちばん嬉しいよ",2,"…じゃあ、もっと笑う。あなたがいる時だけ"],["まず自分のために笑ってね",2,"まず自分のため…書いておいた"],["好きにすればいいよ",0,"うむ"]]]]}];
CHAT.pailin=[
 {id:"pl_data",x:[
  ["そちらのジムの三か月の記録です。第一ラウンドを落とす割合は平均より12%高いのに、第五ラウンドを取る割合は31%高い。彼女たちに何をしたんですか",[["深く息をして、第一ラウンドを楽しめって言ってるだけ",2,"…第一ラウンドを楽しむ。その列を表に追加します"],["ジムの秘密",1,"けちですね。では自分で分析します"],["たまたまだよ",0,"31%の偶然はありません"]]],
  ["うちの研究室では、会議のたびにあなたのジムを「グラフから外れた値」と呼んでいます",[["褒め言葉に聞こえるね",2,"…褒め言葉です。まだ調子に乗らないでください"],["グラフから外れてるくらいがいいよ",1,"あなたには良くても、私には頭痛の種です"],["どうしてそう呼ぶの？",0,"予測できないからです。わかりきったことでしょう"]]],
  ["今夜は二時まで、そちらのジムの映像を見ます。心配はいりません。コーヒーがありますから",[["少しは寝なよ。映像は逃げないから",2,"…プロイみたいなことを言いますね。わかりました。一時まで"],["メモを交換しようよ",1,"夢でも見ててください"],["がんばれ！",1,"ありがとうございます"]]]]},
 {id:"pl_ploy",x:[
  ["プロイは三食きちんと食べていますか。私が聞いたとは言わないでくださいね",[["食べてる。ファーのソーセージまで盗んでるよ",2,"…よかったです。小さい頃は、卵焼きとご飯しか食べない子でした"],["どうして自分で聞かないの？",1,"私が聞いたら「姉さんは口を出さないで」と言われます。わかっていますから"],["まだわからない",0,"知っておくべきですよ。マネージャーなんですから"]]],
  ["プロイが十歳で第一ラウンドKO勝ちをした時、みんなが才能だと言いました。疲れていないかと聞いた人は、一人もいませんでした",[["最初に聞いたのは、パイリンなんだね",2,"…そうです。それなのに、私はバンコクへ行きました。あの子をその言葉と二人きりにして"],["プロイは思ってるより強いよ",1,"知っています。強すぎるくらいです"],["才能があるのはいいことだよ",0,"…見る人にとっては"]]],
  ["妹を見ていてくれて、ありがとうございます。この言葉は一度しか言いません",[["一度で十分。覚えておくよ",2,"…腹が立つくらい、返事が上手ですね"],["プロイは自分で自分の面倒を見られるよ",1,"そうですね。でも、助けてくれる人がいるほうがいいです"],["どういたしまして",0,"です"]]]]},
 {id:"pl_run",x:[
  ["五時二十分、十キロ走って平均心拍数148。見せたかっただけです",[["昨日より速いね",2,"…昨日の記録まで覚えているんですか"],["早起きだね",1,"どの時計よりも先に起きます"],["148って高くない？",0,"基準内です。心配いりません"]]],
  ["もうあまり試合に出ていないのに、なぜ走るのかとよく聞かれます。なぜでしょうね",[["走ると頭がすっきりするから",2,"正解です。代わりに答えられたのは、あなたが初めてです"],["まだ試合に出たいからでしょ",2,"…もう私のことが読めるんですね。不公平です"],["さあね",0,"大丈夫です"]]],
  ["今度、一緒に走りませんか。速度は落としてあげます…少しだけ",[["行く！でも置いていかないでよ",2,"一キロごとに待っています。約束します"],["自転車でついていってもいい？",1,"反則です。でも、許可します"],["無理だよ",0,"では、一人で走ります"]]]]},
 {id:"pl_vector",x:[
  ["今日、これまでの出資契約をもう一件、解約しました。研究室が静まり返りました",[["正しいことをしたよ",2,"…ありがとうございます。誰か一人に、そう言ってほしかったんです"],["ベクターは大丈夫なの？",1,"わかりません。でも、自分を売らずに済む道を探します"],["お金がもったいないよ",0,"…あのお金には、もっと高い代償がついていました"]]],
  ["いっそチェンマイに移ればいいのに、とみんなに言われました。あなたたちには関係ない、と答えました",[["じゃあ誰に関係あるの？",2,"…私にです。まだ自分にも答えていません"],["バンコクもいい所だよ",1,"そうですね。データもそう言っています"],["チェンマイにおいでよ。空気がいいよ",1,"売り込みが上手ですね"]]],
  ["科学は選手をもっと安全にできると、今も信じています。ただ、選手が人間だということを忘れなければ",[["それがパイリンの違うところだよ",2,"…くじけた時のために、その言葉を覚えておきます"],["賛成",1,"よかったです。では、同じチームですね"],["人間も一組の数字だよ",0,"…昔はそう考えていました。そのせいで、道を間違えたんです"]]]]},
 {id:"pl_korat",x:[
  ["母が三段のお弁当箱をマンションまで送ってきました。食べきれません",[["一段、チェンマイに送ってよ",2,"郵便では送れません…飛行機で持っていきます"],["お母さん、心配してるんだよ",1,"母はみんなの心配をします。自分以外の"],["冷蔵庫に入れておきなよ",0,"もう入れました"]]],
  ["小さい頃、父が山道のタイムを計ってくれました。私がいつも勝っていたのは、プロイが十三歳になるまでです。それからは一度も勝てません",[["それで妹と競走するのをやめたの？",1,"私が勝てることで競うようにしました。たとえば数学です"],["あの頃が恋しい？",2,"…カオヤイの霧を見るたびに"],["プロイは本当に強いね",1,"私の妹ですから。当然です"]]],
  ["いつか、霧の出る頃にカオヤイへ連れていくと言ったら、来てくれますか",[["絶対行く。日にちを教えて",2,"…いちばんいい日を探すために、過去十年の気象データを調べます"],["ジムのみんなで行く？",1,"いいえ。今回はジムの旅行ではありません"],["少し考えさせて",0,"急ぎませんよ"]]]]}];

/* ---------- time together: five places each, then short visits ---------- */
const xB=(f,t)=>({n:"prod_B",f,l:"casual",t}),xP=(f,t)=>({n:"pailin",f,l:"casual",t}),xN=t=>({n:"nar",t});
const XL_DATE={
 prod_B:[
  {name:"川辺のお寺の広場、朝五時",bg:"river_dawn",steps:G=>[xN("空はまだ暗い。バイヨックはタマリンドの枝にサンドバッグを一つつるし、縄跳びを首にかけていた"),xB("happy","時間通り…起きられないと思ってた"),
   xN("古い縄跳びを差し出してくれた。木の柄はすり減って、指の跡がついている"),xB("pout","百回。止まるの禁止…冗談。五十回でいい"),xN("三十回で息を切らして止まると、バイヨックは短く笑い、慌てて顔をそむけた"),xB("flustered","笑ってない…風の音")]},
  {name:"ばあちゃんのおかゆ屋",bg:"food",steps:G=>[xN("古い長屋のおかゆ屋。バイヨックのばあちゃんが、孫の二倍も大きな丼に魚のおかゆをよそってくれた"),xB("pout","ばあちゃん、私にはこんなにくれたことない"),
   xN("来ると聞いてから、孫は四時に起きて生姜を切っていたんだよ、とばあちゃんがささやいた"),xB("flustered","ばあちゃん！…全部話さなくていい"),xB("happy","…ゆっくり食べて。ここでは誰も時間を数えないから")]},
  {name:"雨宿りで見る古い映像",bg:"camp_rain",steps:G=>[xN("雨が強くなり、ジムの軒下に逃げ込んだ。バイヨックはスマホで昔の自分の試合を開いた。黒い衣装。笑顔はない"),
   xB("sad","この動画の人は、全部勝ってる。でも、何を感じてたのか、少しも思い出せない"),{n:"nar",t:"何て言う？",choice:[
    {t:"「じゃあ、今は何を感じてる？」",fx:G2=>add(G2,"prod_B","bond",2),then:[xB("flustered","…寒い。それから、雨がやんでほしくない")]},
    {t:"「動画の人もすごい。でも、今隣にいる人のほうが好きだよ」",fx:G2=>add(G2,"prod_B","bond",3),then:[xB("flustered","…動画は閉じた。もう見なくていい")]}]}]},
  {name:"チェンマイのお寺の祭り",bg:"fair",steps:G=>[xN("土曜の夜のお寺の祭り。バイヨックは、ぬいぐるみが当たるダーツの屋台の前で、じっと立っていた"),xB("happy","全部当てた。でも、大きいぬいぐるみはくれなかった"),
   xN("もう一回分の券を買って投げたら、全部外れた。バイヨックは、周りの人が振り向くほど大きな声で笑った"),xB("flustered","…ごめん。こんなに大きな声で笑ったの、久しぶり"),xN("帰り道、もらったいちばん小さなぬいぐるみを、バイヨックはずっとしっかり握っていた")]},
  {name:"夕方のドイステープ",bg:"mountain",steps:G=>[xN("ドイステープの展望台。チェンマイの街の明かりが、一つずつゆっくり灯っていく"),xB("happy","黄金虎ジムに七年いて、ここに上ったことは一度もなかった。日曜も練習だったから"),
   xB("pout","今は、自分の日曜がある…こういうふうに使いたい"),xN("風が強くて、髪の金色のリボンが飛んだ。とっさにつかまえた"),xB("flustered","…ありがとう。結んでくれる？後ろは見えないから")]}],
 pailin:[
  {name:"ニマーンの深夜カフェ",bg:"cafe",steps:G=>[xN("パイリンはブラックコーヒーを二つ頼んだ。一つはこちらに、一つは自分に。それから、予備にもう一つ"),xP("happy","あなたのジムについて、質問を二十個用意してきました"),
   xN("三つ目あたりから、質問が変わってきた。好きな食べ物、休日の過ごし方、どうしてムエタイジムのマネージャーになったのか"),xP("flustered","…四つ目から二十個目は、分類を間違えました。答えなくても構いません"),xP("happy","でも、答えたいなら…閉店まで時間はありますよ")]},
  {name:"朝のお堀一周ランニング",bg:"river",steps:G=>[xN("五時半。パイリンは腕時計を三つつけ、ターペー門でストレッチをしながら待っていた"),xP("happy","速度は落としておきました。1キロ5:30です"),
   xN("三キロで息が切れ始めた。パイリンは後ろ向きに走って待ちながら笑った"),xP("pout","あなたの心拍数、172です。休んでいいですよ。記録にはつけませんから"),xN("二人でお堀のふちに座って休んだ。パイリンが水を差し出す。彼女が持ってきた、たった一本の水だ"),xP("flustered","…計算ミスです。二本持ってくるべきでした")]},
  {name:"まだ開いていないベクターのチェンマイ研究室",bg:"vector_lab",steps:G=>[xN("古いビルの二階の空き部屋。ランニングマシンと動作解析カメラが二台、まだビニールに包まれている"),
   xP("happy","三か月前から借りています。まだ誰にも言っていません。プロイにも"),xP("sad","誰にも何も売らずに、科学で小さなジムを助けられる場所がほしいんです"),{n:"nar",t:"何て言う？",choice:[
    {t:"「シリチャイが最初のお客になるよ」",fx:G2=>add(G2,"pailin","bond",3),then:[xP("flustered","…身内割引はありませんよ。でも、いちばん友好的な値段にします")]},
    {t:"「どうしてプロイより先に教えてくれたの？」",fx:G2=>add(G2,"pailin","bond",2),then:[xP("flustered","…その部分のデータは、まだ公開できません")]}]}]},
  {name:"ワロロット市場",bg:"market",steps:G=>[xN("パイリンは、経路を決めてきた人の足取りで果物の屋台を回っていく。どの屋台もスマホにメモがある"),xP("happy","この店の竜眼は、隣より糖度が1.5高いです。去年測りました"),
   xN("店のおばさんに恋人かと聞かれ、パイリンは「取引先です」と答えた。少しだけ、早すぎた"),xP("flustered","…学術上の取引先です。そんなふうに笑わないでください"),xP("happy","ジムにもお土産に買っていってください。プロイには、自分で買ったと言ってくださいね")]},
  {name:"雨上がりの屋上",bg:"camp_night",steps:G=>[xN("バンコク行きの便が三時間遅れることになった。電話で知らせるパイリンの声は、ちっとも残念そうではなかった"),xP("happy","予定になかった自由時間ができました…不思議と、いい気分です"),
   xN("ジムの屋上はまだ雨でぬれている。パイリンは一つだけのプラスチックの椅子に座り、一度もタブレットを開かなかった"),xP("sad","ベクターを作ってから、五分以上じっと座っていたことがないんです"),xP("flustered","…もう四十分たちました。数えていませんよ。時計が勝手に知らせたんです")]}]};
const XL_AGAIN={
 prod_B:[{bg:"river_dawn",steps:G=>[xN("またお寺の広場で朝五時。バイヨックはキックを数えて見せ、それからこちらに数えさせた"),xB("happy","二百…今日は一回も数え間違えなかった")]},
  {bg:"food",steps:G=>[xN("ばあちゃんのおかゆ。こちらの丼は前よりもっと大きい"),xB("pout","ばあちゃんはもう、私よりあなたのほうが好き")]},
  {bg:"camp",steps:G=>[xN("バイヨックは日曜にジムへ寄り、リングを前よりきれいに片づけてくれた"),xB("happy","また、みんなが起きる前に来た")]}],
 pailin:[{bg:"cafe",steps:G=>[xN("いつものカフェ。パイリンはいつも通り十分前に着いていた"),xP("happy","今日三杯目のコーヒーです。この一杯は、あなたの分として数えます")]},
  {bg:"river",steps:G=>[xN("もう一度お堀を一周。今日のパイリンは水を二本持ってきた"),xP("happy","ミスは修正しました")]},
  {bg:"camp_night",steps:G=>[xN("夜十時のビデオ通話。パイリンはまだ研究室にいるけれど、カメラを回してバンコクの夜景を見せてくれた"),xP("flustered","…何でもありません。明かりを見せたかっただけです")]}]};

/* ---------- heart scenes (closeness 25 / 45 / 65) ---------- */
const XL_HEART={
 prod_B:[
  [xN("真夜中、バイヨックからメッセージが来た。「ちょっとジムの前に出てきて」"),xN("街灯の下に、古いくつ箱を持ったバイヨックが立っていた"),xB("happy","このジムと戦った試合の券を全部取ってある。裏に結果を書いて"),
   xB("pout","最初は「負け。直すこと」と書いてた。今は「楽しい」と書いてる…いつ変わったのか、わからない"),{n:"nar",t:"何て言う？",choice:[
    {t:"「自分の戦い方を選んだ時に変わったんだよ」",fx:G=>add(G,"prod_B","bond",3),then:[xB("flustered","…それか、頼まなくてもコーナーに立ってくれる人ができた時")]},
    {t:"「箱がいっぱいになるまでためよう」",fx:G=>add(G,"prod_B","bond",2),then:[xB("happy","二つ目の箱は、もう買ってある")]}]}],
  [xN("大きな試合の前の夜。バイヨックから電話が来たのに、一分近く何も話さなかった"),xB("sad","…ばあちゃんが入院した。お医者さんは大したことないって。でも、病室の前に一人で座ってる"),
   xN("車で二十分で着いた。こちらを見るとバイヨックはすぐに立ち上がり、それから、自分の手をどうすればいいかわからなくなった"),xB("sad","前のジムでは、家のことはリングの外に置いてこいと言われた。だから、怖い気持ちをどこに置けばいいかわからない"),
   {n:"nar",t:"どうする？",choice:[{t:"隣に座って、朝まで静かにそばにいる",fx:G=>add(G,"prod_B","bond",4),then:[xN("朝六時、おばあちゃんが目を覚ましたと医者が教えてくれた。バイヨックは肩にもたれて眠り込んでいた")]},
    {t:"「とりあえず、こっちに預けて」",fx:G=>add(G,"prod_B","bond",4),then:[xB("flustered","…重いよ"),xN("バイヨックは朝まで、肩に頭をあずけていた")]}]}],
  [xN("第三ラウンドでKO勝ちした試合。バイヨックはリングを降りて、自分のコーナーではないシリチャイジムの側へ走ってきた"),xB("happy","見た？…手を上げた時、笑ってた。今度は自分でわかった"),
   xB("flustered","笑ったのは、客席であなたを探して、見つけたから"),xN("審判が三回リングに呼び戻したのに、バイヨックはまだ手を離そうとしなかった"),xB("pout","…行ってくる。どこにも行かないで")]],
 pailin:[
  [xN("夜中の一時、パイリンからファイルが届いた。名前は「グラフから外れた値_v7」"),xN("開いてみると、ジムの統計ではなかった。リングの横で選手たちと笑っている、ぼやけたあなたの写真だった"),
   xP("flustered","送るファイルを間違えました。消してください"),xP("pout","…まだ消していないなら、教えてください。写真の全員が、どうしてこんなに幸せそうなのか。変数が見つからないんです"),{n:"nar",t:"何と答える？",choice:[
    {t:"「あの時は、誰も測られていなかったからだよ」",fx:G=>add(G,"pailin","bond",3),then:[xP("sad","…聞きたくなかった結論です。でも、書いておきます")]},
    {t:"「そこに一緒に座ってみなよ。そうしたらわかる」",fx:G=>add(G,"pailin","bond",3),then:[xP("flustered","…正しい研究方法ではありません。でも、試してみます")]}]}],
  [xN("パイリンはバンコクで調整試合に出て、十九歳の選手に判定で負けた"),xN("その夜、選手の控室からビデオ通話が来た。バンデージはまだ巻いたままだ"),
   xP("sad","データでは、三年前に引退するべきでした。速さは年に4%ずつ落ちています"),xP("sad","でも今日は、負けたのに、まだリングに立てたことが嬉しかった…自分がわかりません"),
   {n:"nar",t:"何て言う？",choice:[{t:"「わからなくてもいいこともあるよ。続ければいい」",fx:G=>add(G,"pailin","bond",4),then:[xP("flustered","…表計算を一度も開いたことのない人の言い方ですね。でも、信じます")]},
    {t:"「まだ戦っていてくれて嬉しいよ」",fx:G=>add(G,"pailin","bond",4),then:[xP("flustered","…そんなことを言ってくれた人は、父以来です")]}]}],
  [xN("パイリンが予告なしにチェンマイへ来た。日が沈む頃、小さなかばん一つでジムの前に立って待っていた"),xP("happy","会議を三つ取り消し、研究室の試験を一つ延期し、みんなには視察に行くと嘘をつきました"),
   xP("flustered","全部、あなたと夕日を見るためです。統計的には、何の役にも立ちません"),xN("パイリンは話すのをやめて、代わりに空を見上げた"),xP("pout","…変数を制御できなくなっています。それに、制御したいとも思いません")]]};
for(const id of XL_IDS)XL_HEART[id].forEach((st,k)=>EVENTS.push({id:"xlh_"+id+"_"+k,look:"casual",bg:id==="pailin"?["cafe","night","camp"][k]:["camp_night","hospital","hall"][k],pri:30,
  when:G=>xlHeartDue(G,id,k),steps:[{fx:G=>{G.xlHeartAbs=gameWeek(G);}},...st,{inject:G=>{add(G,id,"bond",3);return [{n:"nar",t:`親密度：${G.F[id].name} +3`}];}}]}));

/* ---------- Baiyok moves in while she fights free in white and a dorm room is open: four weeks after she is yours, or (Man) as a close friend (closeness 60) eight weeks after she opened up
   — v1.91.327: if she moves in before the camp has beaten her dare, the "fight everyone" event (xl_yb_gaunt, below) stands in for it ---------- */
const xlJoinDue=G=>{const f=G.F.prod_B;return !!f&&xlOn(G,"prod_B")&&(xlLov(G,"prod_B")?absWeek(G)-G.xlov.prod_B>=4:(f.bond||0)>=60&&absWeek(G)-G.xl.prod_B.open>=8)&&f.camp!=="player"&&byFree(G)&&!(G.xlJoinNo&&absWeek(G)-G.xlJoinNo<8);};
EVENTS.push({id:"xl_join_prod_B",look:"casual",bg:"camp",pri:40,when:xlJoinDue,steps:[
 xN("日曜の朝。バイヨックはいつも通り誰よりも早くジムに来た。でも今日は、古いスーツケースを持っている"),xB("pout","お寺の広場のあずまやが修理になる。三か月、練習できない"),
 xB("flustered","…嘘。修理はない。ここで毎日練習したいだけ。日曜だけじゃなく"),
 {inject:G=>dormUsed(G)>=dormRooms(G)?[xN(`寮が満室（${dormRooms(G)}部屋） · 先に寮をアップグレードすれば、また聞きに来る`),{fx:G2=>{G2.xlJoinNo=absWeek(G2);if(G2.seen)delete G2.seen.xl_join_prod_B;}}]:[{n:"nar",t:"何と答える？",choice:[
  {t:"「二階に空き部屋があるよ。引っ越しておいで」",fx:G2=>{joinCamp(G2,"prod_B",2500);const f=G2.F.prod_B;f.indie=false;f.full="バイヨック";xlJoinDrop(f);byCampKit(G2);add(G2,"prod_B","bond",5);add(G2,"prod_B","morale",15);},
   then:[xB("happy","…誰もがっかりさせない"),xB("flustered","寝坊のこと以外は。寝坊はしたことがない"),xN("バイヨックがシリチャイジムに引っ越してきた · Bクラスでうちのジムの選手として戦う")]},
  {t:"「今はまだ」",fx:G2=>{G2.xlJoinNo=absWeek(G2);if(G2.seen)delete G2.seen.xl_join_prod_B;},then:[xB("pout","…わかった。待ってる。でも、日曜は今まで通り来る")]}]}]}]});

/* ---------- two sisters (Pailin and Ploy) ---------- */
const xlPloyNear=G=>G.F.ploy&&G.F.ploy.met&&(G.F.ploy.bond||0)>=40;
EVENTS.push({id:"xl_sis1",look:"casual",bg:"camp",pri:35,when:G=>xlOn(G,"pailin")&&(G.F.pailin.bond||0)>=45&&xlPloyNear(G)&&!isAway(G,"ploy"),steps:[
 xN("プロイがスマホを目の前に置いた。画面には姉とのチャット。最新の一言は「あなたのジムのマネージャーは走るのがとても遅い。伝えておいて」"),
 {n:"ploy",f:"pout",l:"casual",t:"姉さんは三年間、自分から連絡してこなかったのに。あなたのことだと三日続けて来るの"},{n:"ploy",f:"pout",l:"casual",t:"…いつ姉さんと走りに行ったの"},
 {n:"nar",t:"何と答える？",choice:[{t:"「パイリンはプロイに会いたいんだよ。始め方がわからないだけ」",fx:G=>{add(G,"ploy","bond",3);add(G,"pailin","bond",2);},then:[{n:"ploy",f:"sad",l:"casual",t:"…私もわからない"},{n:"ploy",f:"happy",l:"casual",t:"今週の土曜、空いてたらここの山道を走りに来てって、姉さんに伝えて。三人で走る"}]},
  {t:"「やきもち？」",fx:G=>add(G,"ploy","bond",1),then:[{n:"ploy",f:"flustered",l:"casual",t:"姉さんになのか、あなたになのか、まだ決めてない。今は聞かないで"}]}]}]});
EVENTS.push({id:"xl_sis2",look:"casual",bg:"night",pri:36,when:G=>xlOn(G,"pailin")&&G.F.ploy&&G.F.ploy.met&&!isAway(G,"ploy")&&
  ((xlLov(G,"pailin")&&(G.F.ploy.bond||0)>=45)||(isPartner(G,"ploy")&&(G.F.pailin.bond||0)>=45)),steps:[
 {inject:G=>{const withP=xlLov(G,"pailin");return [xN("その夜、姉妹はジムの食卓の向かい合わせに座っていた。どちらも皿に手をつけていない"),
  withP?{n:"ploy",f:"sad",l:"casual",t:"姉さんはいつも、何でも先に持っていく。試合も先、バンコクも先…今度もまた"}:{n:"pailin",f:"sad",l:"casual",t:"プロイはいつも、私のほしいものを全部持っていた。才能も、パンチも…今度は、この人まで"},
  withP?{n:"pailin",f:"sad",l:"casual",t:"…奪うつもりはないの、プロイ。本当にほしいものをほしいと言う勇気が、今までなかっただけ。今回までは"}:{n:"ploy",f:"sad",l:"casual",t:"…姉さんが私の何をほしがってたのか、全然知らなかった。何も言わなかったから"},
  {n:"nar",t:"二人が同時にこちらを見た",choice:[
   {t:"「二人とも大事だよ。それぞれ違う形で」",fx:G2=>{add(G2,"ploy","bond",2);add(G2,"pailin","bond",2);},then:[{n:"pailin",f:"pout",l:"casual",t:"ずいぶん外交的な答えですね。十点満点の六点です"},{n:"ploy",f:"pout",l:"casual",t:"…五点。でも今日は許す"}]},
   {t:"「まず二人で話して。外で待ってるから」",fx:G2=>{add(G2,"ploy","bond",3);add(G2,"pailin","bond",3);},then:[xN("二十分後、部屋から姉妹の笑い声がもれてきた。二人が一緒に笑うのを聞いたのは、初めてだ"),{n:"ploy",f:"happy",l:"casual",t:"…話はつきました。内容は秘密です"}]}]}];}}]});

/* ---------- when a heroine notices (once per new romance, if she is close to you) ---------- */
const XL_TWO={kati:"マネージャー…わたし、気づいてますからね。一日中スマホを見て笑ってるの。聞きませんけど、わかってますよ",mali:"マネージャー、朝に誰かと走りに行ってるって聞きました…マリ、悲しくなんてないですよ。ちょっとキックの練習が強くなっただけです～",
 rin:"この三週間、あなたは日曜の朝に毎回外出しています。記録してあります。説明は求めていません",ploy:"…言わなくていい。もう見えてるから",fah:"ちょっと！毎晩誰からメッセージが来てるか、ファーが知らないと思ってるの！…答えなくていい。練習してくる"};
const xlTwoWho=(G,id)=>{if(G.harem&&G.xlHm&&G.xlHm[id]!=null)return null;const P=partners(G).filter(k=>XL_TWO[k]&&G.F[k]&&G.F[k].camp==="player"&&!isAway(G,k));if(P.length)return P[0];
  const L=["kati","mali","rin","ploy","fah"].map(k=>G.F[k]).filter(f=>f&&f.camp==="player"&&f.met&&(f.bond||0)>=50&&!isAway(G,f.id)&&!(id==="pailin"&&f.id==="ploy")).sort((a,b)=>(b.bond||0)-(a.bond||0));return L.length?L[0].id:null;};
for(const id of XL_IDS)EVENTS.push({id:"xl_two_"+id,look:"casual",bg:"camp",pri:34,when:G=>xlLov(G,id)&&absWeek(G)-G.xlov[id]>=1&&!!xlTwoWho(G,id),
 steps:[{inject:G=>{const k=xlTwoWho(G,id);add(G,k,"bond",-2);return [{n:k,f:"pout",l:"casual",t:XL_TWO[k]},xN(`${G.F[k].name}は知っている。あなたと${xlWho(id)}`)];}}]});
Object.assign(TELL_WAIT,XL_WAIT);
/* test host only (loadTestSave): Vector and Baiyok exist and the camp already has 6 bouts / 4 wins against each, so both opening scenes play at the end of the first week */
function xlTestSetup(G){try{G.arcs=G.arcs||{};if(!G.arcs.vector){G.arcs.vector=G.season||1;ensureVector(G);}if(!G.F.prod_B&&G.F.fah){makeProdigy(G,"B","fah");}G.flags=G.flags||{};if(G.flags.byFree==null)G.flags.byFree=absWeek(G);fixProdigies(G);
  for(const id of XL_IDS){if(!G.F[id]||xlRec(G,id).n>=6)continue;for(const res of ["W","W","L","W","L","W"])G.cal.push({wk:1,season:1,absWeek:1,a:"kati",b:id,bn:G.F[id].name,tier:"local",res});}}catch(e){console.error("xl test",e);}}

/* ---------- v1.91.124 (Man): a harder route — no harem, slow warm-up, the first confession is always "not yet", and she has to be beaten in a bout she asks for ---------- */
const XL_SLOW=.7,XL_TELL_CD=6;
/* like the regional champions who move in: five levels down (not below 10), stats at 90% */
function xlJoinDrop(f){f.lvl=Math.max(10,(f.lvl||14)-5);for(const k in f.a)f.a[k]=Math.round(f.a[k]*.9*100)/100;}
const xlProof=(G,id)=>G.xlProof&&G.xlProof[id];
const xlProofWon=(G,id)=>{const P=xlProof(G,id);if(!P)return false;if(P.won)return true;const w=(G.cal||[]).some(c=>c.b===id&&c.res==="W"&&(c.absWeek||0)>=P.from);if(w)P.won=absWeek(G);return w;};
function xlReady(G,id){const f=G.F[id],o=G.xl&&G.xl[id];return (f.bond||0)>=75&&!!o&&absWeek(G)-o.open>=6&&G.tellAbs&&G.tellAbs[id]!=null&&xlProofWon(G,id);}
/* the challenge: once the third heart scene has played, she asks the camp's best for a bout; reissued every six weeks until we win one against her */
function xlProofWeekly(G){G.xlProof=G.xlProof||{};for(const id of XL_IDS){const f=G.F[id];if(!xlOn(G,id)||xlLov(G,id)||!G.seen["xlh_"+id+"_2"]||f.camp==="player"||f.injury||xlProofWon(G,id))continue;
  const P=G.xlProof[id]=G.xlProof[id]||{from:absWeek(G),at:-99};if(gameWeek(G)-P.at<6)continue;if(G.offers.some(o=>o.b===id)||G.bookings.some(b=>b.b===id))continue;
  const me=roster(G).filter(x=>!x.injury&&!isAway(G,x.id)).sort((a,b)=>ovr(b.a)-ovr(a.a))[0];if(!me)continue;const wk=[G.week+3,G.week+4,G.week+2].find(w=>w<=48&&!isBooked(G,id,w)&&!G.bookings.some(b=>b.a===me.id&&Math.abs(b.week-w)<=1));if(!wk)continue;
  P.at=gameWeek(G);G.offers.push({id:`o${G.week}_${me.id}_xlp`,a:me.id,b:id,week:wk,tier:"special",rv:1,xlp:1,win:Math.round(TIER.special.win*1.5/100)*100,lose:Math.round(TIER.special.lose*1.3/100)*100});
  if(typeof chatNote==="function")chatNote(G,id,XL_DARE[id](me.name));}}
const XL_DARE={prod_B:n=>`挑戦状をジムに送った。${n}と私、五ラウンド…私に言いたいことがあるなら、まず私に勝って。話はそれから`,
 pailin:n=>`リングは予約してあります。${n}と私です。あなたのジムが勝てば、私のデータが間違っていたと認めます…そして、あなたの話を全部聞きます`};
Object.assign(TELL_WAIT,{prod_B:G=>G.tellAbs&&G.tellAbs.prod_B!=null&&!xlProofWon(G,"prod_B")?"…言ったはず。まずリングで私に勝って。聞きたくないからじゃない。あなたがそのために、どこまで戦えるか知りたい":XL_WAIT.prod_B,
 pailin:G=>G.tellAbs&&G.tellAbs.pailin!=null&&!xlProofWon(G,"pailin")?"最後の変数がまだです。あなたのジムが、リングで私に勝ってからです…必要なのは言葉ではなく、証拠です":XL_WAIT.pailin});
/* on the harem route neither of them joins the group */
const XL_HAREM_NO={prod_B:[{n:"prod_B",f:"pout",l:"casual",t:"…ジムの話は聞いた。相手が何人もいるって"},{n:"prod_B",f:"sad",l:"casual",t:"私は、コーチに選ばれる二十人のうちの一人として育った…もう、何人もの中の一人にはなりたくない"},{n:"prod_B",f:"pout",l:"casual",t:"本当に私にそこにいてほしいなら、言葉はいらない。私が何人もの中の一人じゃないって、見せて"},{n:"prod_B",f:"happy",l:"casual",t:"日曜は、今まで通り来るから"}],
 pailin:[{n:"pailin",f:"pout",l:"casual",t:"あなたのジムの人間関係を分析しました…変数が多すぎます"},{n:"pailin",f:"sad",l:"casual",t:"自分が主要変数ではない実験には参加しません。すみません"},{n:"pailin",f:"pout",l:"casual",t:"変数の多い系の中で、それでも私を主要変数にしたいなら…時間で証明してください。言葉ではなく"},{n:"pailin",f:"happy",l:"casual",t:"コーヒーはこれからも一緒に飲めますよ。チェンマイにも、今まで通り来ます"}]};
{const _tell=tellSteps;tellSteps=function(G,id){if(xlIs(id)&&G.harem)return [{n:"nar",t:`その夜、あなたは約束の場所へ向かった：${TELL_SPOT[id]}`},{fx:G2=>{(G2.tellAbs=G2.tellAbs||{})[id]=absWeek(G2);}},...XL_HAREM_NO[id],{n:"nar",t:`${G.F[id].name}マネージャーチームには入らない · これからも友達でいられる${id==="prod_B"?" · ジムへの移籍もできる":""}`}];return _tell(G,id);};}

/* ---------- v1.91.124: chats for when she is yours, and chats that follow what happens ---------- */
const xlLast=(G,id)=>{const L=(G.cal||[]).filter(c=>c.b===id);return L[L.length-1]||null;};
const xlFresh=(G,id,res)=>{const c=xlLast(G,id);return !!c&&c.res===res&&gameWeek(G)-(c.absWeek||0)<=2;};
CHAT.prod_B.push(
 {id:"yb_lost",need:G=>xlFresh(G,"prod_B","W"),rep:4,x:[
  ["また負けた…映像を三回見た。どこで間違えたのか、まだ見つからない",[["間違えてないよ。今日はうちの日だっただけ",2,"…ばあちゃんみたいなことを言う。ムエタイにはそれぞれの日がある、って"],["休んでから見ればいいよ",1,"わかった。明日の五時に見る"],["もっと練習しなよ",0,"もう増やしてる"]]],
  ["不思議なのは、前みたいに悲しくないこと。あなたのジムと、また戦いたいだけ",[["それが「楽しい」だよ",2,"…楽しい。その言葉が、わかり始めた"],["また今度ね",1,"次は負けない"],["ならいいわ",0,"うむ"]]],
  ["私に勝った子に伝えて。第三ラウンドのヒジ、すごくきれいだった",[["伝えるよ。きっと喜ぶ",2,"私が褒めたとは言わないで。観客が褒めてたって言って"],["自分で言いなよ",1,"話すのは苦手"],["わかった",0,"ありがとう"]]]]},
 {id:"yb_won",need:G=>xlFresh(G,"prod_B","L"),rep:4,x:[
  ["今日は勝った…でも審判が私の手を上げた時、見てたのはあなたのコーナー。観客じゃなくて",[["見えたよ。笑ってたね",2,"…自分でもわかってる。言わなくていい"],["おめでとう。いい試合だった",1,"ありがとう。そちらも強かった"],["今度お返しするよ",0,"いつでも"]]],
  ["負けた子を見てあげて。第四ラウンドの私のヒザ、強く入った",[["見てるよ。大したことない",2,"よかった。一晩中心配してた"],["相手の心配までするの？",1,"相手がけがをしたせいで勝つのは、嫌だ"],["ムエタイではよくあることだよ",0,"…ふうん"]]],
  ["今日は私を慰めなくていい。先にジムの子を慰めてあげて",[["優しいね",2,"優しいわけじゃない…負けたのに誰も慰めてくれなかったことが、私にもあるだけ"],["わかった。あとでまた話そう",1,"うん。明日、五時"],["わかった",0,"うむ"]]]]},
 {id:"yb_miss",need:G=>missGap(G,"prod_B")>=4,rep:6,x:[
  ["何週間も会ってない…キックは毎日数え終わってる。誰も数えてくれなくても、数えられる",[["ごめんね、最近すごく忙しくて",1,"謝らなくていい。言っただけ"],["会いたいよ",2,"…私も、会えない日を数えてる"],["強くなったね",0,"…ふうん"]]],
  ["ばあちゃんにあなたのことを聞かれた。忙しいと答えたら、忙しい人もご飯は食べなきゃって",[["今度の日曜、おかゆを食べに行くよ",2,"…大きい丼を用意するよう、ばあちゃんに言っておく"],["おばあちゃんにお礼を言っておいて",1,"わかった"],["時間ができたらね",0,"わかった…待てる"]]],
  ["寂しくて送ったんじゃない",[["わかってる。でも送ってくれて嬉しい",2,"わかった。少し寂しい"],["じゃあどうして送ったの？",1,"わからない。指が勝手に押した"],["わかった",0,"うむ"]]]]},
 {id:"yb_l1",when:G=>xlLov(G,"prod_B"),x:[
  ["今、私はあなたの何なのかって聞かれたら、何て答えればいい？",[["恋人だって答えて",2,"…恋人。心の中で言ってみた。耳が熱い"],["答えたいように答えて",1,"「キックを数えてくれる人」と答えたい"],["答えなくてもいいよ",0,"…ふうん"]]],
  ["ばあちゃんはもう知ってる。お祝いに大きな鍋でゲーンハンレーを作ってた。何のお祝いかは言わなかった",[["おばあちゃん、最高にかわいいね",2,"全部食べに来なさいって。残すのは禁止"],["どうしてわかったんだろう？",1,"ご飯の時、私が笑ってたから。七年間見たことがないって"],["そのゲーンハンレー、辛い？",0,"辛くない"]]],
  ["…名前で呼んでもいい？マネージャーじゃなくて",[["いいよ",2,"今打ってる。でも送れない。恥ずかしい"],["好きに呼んでいいよ",1,"じゃあ、しばらくは「あなた」で"],["マネージャーのままでいいよ",0,"…わかりました"]]]]},
 {id:"yb_l2",when:G=>xlLov(G,"prod_B"),x:[
  ["今日は練習が早く終わった。暇…誘ってるわけじゃない。言っただけ",[["じゃあ何か食べに行こう",2,"…行く。これを打つ前から、もう着替えて待ってた"],["休もう",1,"休み方はわからない。でも、試してみる"],["ならいいわ",0,"…ふうん"]]],
  ["白以外の服を一枚買った。水色。似合うかどうかわからない",[["絶対似合うよ。着て見せて",2,"…会う日に着る。笑わないで"],["何色でも似合うよ",1,"簡単に答えすぎ"],["白のほうがいいよ",0,"じゃあ、しばらくしまっておく"]]],
  ["今は、起きたいから五時に起きてる。起きなきゃいけないからじゃなくて",[["今日いちばんのいい知らせだよ",2,"最初に、あなたに知ってほしかった"],["ずいぶん良くなったね",1,"あなたのおかげ"],["たまには寝坊してもいいよ",0,"だめ。寝坊はしたことがない"]]]]},
 {id:"yb_l3",when:G=>xlLov(G,"prod_B"),x:[
  ["いつか私がムエタイをやめても、あなたはそばにいる？",[["いるよ。戦っても戦わなくても",2,"…まだ当分は続ける。でも、そう答えてくれてありがとう"],["どうしてそんなことを聞くの？",1,"戦わない私は何なのか、知りたかっただけ"],["まだ考えなくていいよ",0,"…ふうん"]]],
  ["黄金虎ジムでは、私の価値はいちばん新しい試合の結果だった",[["ここはそうじゃないよ",2,"…もうわかってる。二試合負けても、あなたはおかゆを届けてくれた"],["バイヨックにはもっとずっと価値があるよ",2,"まっすぐ言いすぎ。心の準備ができてない"],["試合の結果も大事だよ",0,"…うん。大事"]]],
  ["次の券の裏には「待ってる人がいる」と書く",[["書いて。箱にしまっておこう",2,"もう三つ目の箱…前より大きいのを買った"],["どうして結果を書かないの？",1,"結果より大事だから"],["わかった",0,"うむ"]]]]});
CHAT.pailin.push(
 /* v1.91.447 (Man: justice and family first; the arm-wrestle heartbreak; she has loved men and women) */
 {id:"pl_mute",need:G=>(G.F.pailin.bond||0)>=15,x:[
  ["ベクタージムには、データから生まれたのではない規則が一つだけあります。門の前で女子選手をからかった人は、二度と出入り禁止です",[["誰が決めたの？",1,"私です。自分でマジックで書いて、門に貼りました"],["すごくいい規則だよ",2,"…その規則を褒めたのは、あなたが二人目です。一人目は母でした"],["厳しすぎない？",0,"いいえ。あの人たちの言葉を聞けば、私は優しいほうだと思うはずです"]]],
  ["昨日、試した人がいました。私は何も言わず、隣へ歩いていって立っていただけです。自分から帰っていきました",[["立ってただけ？",1,"身長百七十五センチです。言葉はいりません"],["その時のその人の顔、見たかったな",2,"書いておきました。八秒間に表情が三回変わりました"],["気をつけてね",2,"…心配してくれるんですか。お気に入りのデータとして保存しておきます"]]]]},
 {id:"pl_arm",need:G=>(G.F.pailin.bond||0)>=40&&!!G.seen.plk_hint,x:[
  ["誰かと腕相撲をしたことはありますか。私は五年前にやめました",[["どうしてやめたの？",2,"前の恋人が、友人たちの前で私に負けたんです。次の週に別れようと言われました"],["腕相撲する？",1,"いいえ…今は、まだ"],["きっと誰にでも勝つんだろうね",1,"ほとんどの人には。それが問題なんです"]]],
  ["「君といると男じゃない気がする」と言われました。一語残らず覚えています。書いておきましたから",[["問題は向こうにあるよ。パイリンの力じゃなくて",2,"…当時は逆だと思いました。だから何でも控えめにしたんです。次の恋人に、疲れて見えると言われるまで"],["悲しかった？",2,"三か月。数えました"],["その人は恥ずかしかっただけだよ",0,"恥ずかしがるのは自由です。でも、私は何も悪いことをしていません"]]],
  ["その前の恋人は女性でした。私の力が強いところが好きで、どんな瓶のふたも開けてくれるって…円満に別れました。今でも誕生日には毎年ケーキを送ってくれます",[["いい人そうだね",2,"とても。私にとって最悪の夜の一つに、出会った人です。いつか話します"],["話してくれてありがとう",2,"…思ったより話しやすいですね。変な顔をしないので"],["何味のケーキ？",1,"ココナッツです。毎年。私が好きなのを覚えていてくれるんです"]]]]},
 {id:"pl_lost",need:G=>xlFresh(G,"pailin","W"),rep:4,x:[
  ["またあなたのジムに負けました。バンコクへ帰るバンの中、研究室のみんなはずっと黙っていました",[["すごくいい試合だった。今日はパイリンの日じゃなかっただけだよ",2,"…「あなたの日」は測れる変数ではありません。でも、今夜だけは認めます"],["それで、大丈夫？",2,"データが示すよりは大丈夫です。聞いてくれる人がいたので"],["また次に頑張ろう",1,"もちろんです。もう書いておきました"]]],
  ["予測できない部分があるから、今も自分でリングに上がるんです。前にも言いましたよね",[["言ってた。今でも本当だよ",2,"…はい。今でも本当です"],["まだわからない",0,"言いましたよ。覚えています"],["覚えてるよ",1,"よかった。ちゃんと聞いてくれているんですね"]]],
  ["プロイに、姉さんは悲しんでいないと伝えてください…言わなくてもいいです。もうわかっているでしょうから",[["姉さんの試合はきれいだったって伝えるよ",2,"…ありがとうございます"],["自分で言いなよ",1,"打っているところです。もう二回消しました"],["わかった",0,"です"]]]]},
 {id:"pl_won",need:G=>xlFresh(G,"pailin","L"),rep:4,x:[
  ["今日は私のデータが正しかったです…でも、思ったほど嬉しくありません",[["どうして？",1,"負けたのが、パイリンの大切な人のいるジムの子だから"],["データが正しければいいじゃない",0,"そうですね。それでいいんです"],["そういう勝ち方はしたくなかったんでしょ",2,"…また読まれてしまいました"]]],
  ["あなたの選手の弱点を分析したファイルを送りました。無料です",[["どうして無料なの？",1,"次は、あなたのいちばん強い選手に勝ちたいからです。弱点のある人にではなく"],["本当にありがとう",2,"お礼はいりません。私に勝ってくれれば、それで"],["大丈夫、いらないよ",0,"もう送りました。取り消せません"]]],
  ["今夜は映像を見ません。三年ぶりです",[["よかった。たまには休んで",2,"…十時に寝ます。記録もつけません"],["どうして？",1,"あなたと話すほうがいいからです"],["不思議だね",0,"です"]]]]},
 {id:"pl_miss",need:G=>missGap(G,"pailin")>=4,rep:6,x:[
  ["私たちが話していない時間が、平均の二倍を超えました",[["ごめんね。こっちも会いたかった",2,"…「こっちも」。その言葉を記録しておきます"],["最近すごく忙しくて",1,"わかります。私も忙しいです。でも、私は数えていました"],["数えてたの？",0,"数えました"]]],
  ["金曜にチェンマイ行きの便があります…誰かに会いに行くわけではありませんよ。視察です",[["じゃあ視察が終わったらご飯を食べよう",2,"視察は五時に終わります。店はもう六時に予約してあります"],["何の視察？",1,"…まだ考えていません"],["気をつけて来てね",0,"ありがとうございます"]]],
  ["最近あなたが疲れて見えると、プロイが言っていました。ご飯を食べてください。助言ではなく、命令です",[["了解です、先生",2,"医者ではありません。でも、栄養学の資格はあります"],["心配してくれるの？",1,"その部分のデータは未公開です"],["どういたしまして",0,"心配しています"]]]]},
 {id:"pl_l1",when:G=>xlLov(G,"pailin"),x:[
  ["パソコンに新しいフォルダを作りました。名前は「仕事ではない」。人生で初めてです",[["中には何が入ってるの？",2,"あなたのジムの夕焼けの写真が、三十二枚です"],["仕事以外のこともできてよかったね",1,"はい。病気なのかとみんなに聞かれました"],["不思議だね",0,"です"]]],
  ["予算会議中にスマホを見て笑っているのを、みんなに気づかれました",[["何て答えたの？",1,"予算のグラフがきれいだったから、と。誰も信じませんでした"],["こっちを見て笑ったんでしょ",2,"…その質問は議題にありません"],["会議に集中しなよ",0,"集中していますよ"]]],
  ["プロイにはまだ正式に話していません",[["ゆっくり話せばいいよ",2,"…カオヤイに霧が出る日に話します。私の顔がはっきり見えないように"],["言っちゃえばいいのに",1,"自分の妹が、少し怖いんです"],["そのうち自分で気づくよ",0,"…そうですね。たぶん"]]]]},
 {id:"pl_l2",when:G=>xlLov(G,"pailin"),x:[
  ["四つ目の時計を買いました。心拍も歩数も計りません。時間がわかるだけです",[["どうして買ったの？",1,"次にあなたに会うまでの時間を数えるためです。それだけ"],["かわいいお母さんだね",2,"…このメッセージには返事をしません"],["四つもつけて重くない？",0,"重いです。でも、つけます"]]],
  ["今日は、タブレットを開かずに一食食べ終えました",[["パイリンが誇らしいよ",2,"…向かいにあなたが座っていると思うと、簡単になりました"],["ご飯はおいしかった？",1,"わかりません。別のことを考えていたので"],["どうやってできたの？",0,"練習です"]]],
  ["もしベクターを閉じることになったら、私は失敗したと思いますか",[["全然。正しい道を選んだだけだよ",2,"…その日が来たら、その言葉を思い出します"],["閉じたりしないよ",1,"データはそうは言っていません。でも、ありがとうございます"],["結果次第だね",0,"…はい"]]]]},
 {id:"pl_l3",when:G=>xlLov(G,"pailin"),x:[
  ["昔は、恋とは十分なデータがないまま下す決断だと思っていました",[["じゃあ今は？",2,"今は、データのいらない決断なのだと思います"],["それもそうだね",1,"はい。そして、私はもう決めました"],["考えすぎだよ",0,"考えすぎるのは、いつものことです"]]],
  ["私もプロイも最近幸せそうだけど何があったの、と母に聞かれました",[["お母さんに何て答えたの？",1,"「シリチャイジム」と答えたら、母は笑って、知ってたわ、と"],["二人とも元気そうで嬉しいよ",2,"…予想していなかった贈り物です"],["たまたまだよ",0,"偶然なんてありませんよ"]]],
  ["今夜、今年最後の研究日誌を書きます。題は「測れない変数」",[["結論は？",2,"結論：発見済み。場所はチェンマイ。これ以上の測定は不要です"],["読ませて",1,"一ページだけです。でも、書くのに三年かかりました"],["がんばれ！",1,"ありがとうございます"]]]]});
{const _w=xlWeekly;xlWeekly=function(G){_w(G);for(const id of XL_IDS){if(!xlOn(G,id)||G.chatIn[id]||isAway(G,id))continue;const seen=(G.chatSeen||{})[id]||[],W=G.chatWkAbs||{};
  if((CHAT[id]||[]).some(t=>t.need&&(!t.when||t.when(G))&&t.need(G)&&(!seen.includes(t.id)||(t.rep&&gameWeek(G)-(W[id+":"+t.id]??-999)>=t.rep))))G.chatIn[id]=G.week;}};}

/* ---------- v1.91.124: three scenes once she is yours (2 / 8 / 16 weeks in) ---------- */
const XL_LOVE_AT=[2,8,16];
const xlLoveDue=(G,id,k)=>xlLov(G,id)&&!isAway(G,id)&&absWeek(G)-G.xlov[id]>=XL_LOVE_AT[k]&&(k===0||G.seen["xll_"+id+"_"+(k-1)])&&gameWeek(G)-(G.xlHeartAbs||-99)>=2;
const XL_LOVE={
 prod_B:[
  [xN("いつも通り、朝五時にお寺の広場で待ち合わせ。でも今日はサンドバッグも縄跳びもなく、あるのは弁当箱と小さなござだけ"),xB("flustered","恋人なら一度は一緒に朝ご飯を食べるものだって、ばあちゃんが。本当かどうか知らない。でも、ばあちゃんは嘘をつかない"),
   xN("ゆっくり食べると、バイヨックも同じようにゆっくり食べた。箸を持つ手が、少し震えている"),xB("happy","…もう十五分。まだ、誰も笛を吹かない"),{n:"nar",t:"何て言う？",choice:[
    {t:"「これからは、もう鳴らないよ」",fx:G=>add(G,"prod_B","bond",3),then:[xB("flustered","…わかってる。でも、もう一回言ってくれる？代わりにこの声を覚えておきたい")]},
    {t:"ご飯を一口食べさせてあげる",fx:G=>add(G,"prod_B","bond",3),then:[xN("バイヨックはたっぷり三秒固まってから、口を開けて食べ、すぐに顔をそむけた"),xB("flustered","…ばあちゃんの前では禁止")]}]}],
  [xN("今夜はバイヨックの大きな試合。シリチャイジムからは誰も出ないのに、赤コーナーに立ってほしいと頼まれた"),xB("pout","コーナーには誰かいなきゃいけない決まり…今回は借りたんじゃない。私が選んだ"),
   xN("第五ラウンド。あばらを蹴られて崩れ落ち、口に血をにじませてコーナーに戻ってきた"),xB("sad","…負けたら、がっかりする？"),{n:"nar",t:"鐘の前に何て言う？",choice:[
    {t:"「バイヨックのために来たんだよ。結果のためじゃない」",fx:G=>add(G,"prod_B","bond",4),then:[xN("鐘が鳴ると同時に立ち上がり、バイヨックは最終ラウンドで判定勝ちをつかんだ"),xB("happy","…その言葉、相手のキックより効いた")]},
    {t:"「数えてきた左キック三百回、今使って」",fx:G=>add(G,"prod_B","bond",4),then:[xN("第五ラウンドの途中、バイヨックの左キックが試合を決めた。会場中が総立ちになった"),xB("happy","本当に、全部数えてくれてたんだ")]}]}],
  [xN("雨の夜。バイヨックは部屋の床にくつ箱を三つとも開け、試合の券を床いっぱいに並べた"),xB("happy","数えた。「楽しい」と書いた券が「負け。直すこと」より多くなったのは、先月から"),
   xB("flustered","いちばん新しいのには、違うことを書いた"),xN("最新の券の裏には、小さな字で「帰る家ができた」と書いてあった"),xB("pout","…声に出して読まないで")]],
 pailin:[
  [xN("金曜の夜にチェンマイへ飛んできたパイリンが、目の前でタブレットを開いた。画面にはこの先六か月の予定表"),xP("happy","予定を組みました。月に二回、金曜から日曜までチェンマイに来ます"),
   xP("flustered","…都合が悪ければ、どの欄でも消せます。契約みたいに見えるのは嫌なので"),{n:"nar",t:"何と答える？",choice:[
    {t:"「消さなくていい。もう一つ増やして」",fx:G=>add(G,"pailin","bond",3),then:[xP("flustered","…水曜の欄を足します。みんなに絶対怪しまれますね")]},
    {t:"タブレットを閉じて、手を握る",fx:G=>add(G,"pailin","bond",3),then:[xN("パイリンは暗くなったタブレットを必要以上に長く見つめ、それから一晩中、二度と開かなかった")]}]}],
  [xN("バンコクでベクターの出資者会議。パイリンが二十階のトイレからビデオ通話をかけてきた。ほとんど聞こえないくらい小さな声で"),xP("sad","ナーガの出資を受け直さなければ、ベクターはあと八か月しか持たないと言われました"),
   xP("sad","選択肢は全部計算できます。でも、どれを選べば自分を嫌いにならずに済むか、それだけは計算できません"),{n:"nar",t:"何て言う？",choice:[
    {t:"「八か月あれば新しい道を探せる。一緒に探そう」",fx:G=>add(G,"pailin","bond",4),then:[xP("flustered","…「一緒に」。その言葉を持って、会議室に戻ります")]},
    {t:"「そのお金は一度断ったんだから、今度もできるよ」",fx:G=>add(G,"pailin","bond",4),then:[xP("happy","…過去のデータはあなたの味方です。過去の自分を信じます")]}]}],
  [xN("朝五時、カオヤイは濃い霧に包まれていた。約束通り、パイリンが連れてきてくれた。過去十年の気象データから選んだ日だ"),xP("happy","今日霧が出る確率は83%でした…そして、本当に出ました"),
   xN("展望台の反対側にはプロイが立っていた。パイリンが誘ったのだ"),{n:"ploy",f:"happy",l:"casual",t:"姉さんから聞いたわ…おめでとう。姉さんを泣かせないで"},
   xP("flustered","計算より良くなった計画なんて、一度もありませんでした…今日までは")]]};
for(const id of XL_IDS)XL_LOVE[id].forEach((st,k)=>EVENTS.push({id:"xll_"+id+"_"+k,look:"casual",bg:id==="pailin"?["cafe","night","mountain"][k]:["river_dawn","hall","camp_rain"][k],pri:30,
  when:G=>xlLoveDue(G,id,k),steps:[{fx:G=>{G.xlHeartAbs=gameWeek(G);}},...st,{inject:G=>{add(G,id,"bond",3);return [{n:"nar",t:`親密度：${G.F[id].name} +3`}];}}]}));

/* ---------- v1.91.124: birthdays (Baiyok 14 Feb — Valentine's Day too · Pailin 23 Aug), once she has opened up and is close ---------- */
const XL_BDAY={prod_B:[14,1],pailin:[23,7]};
const xlBdayDue=(G,id)=>{const x=XL_BDAY[id],w=dateWeek(x[0],x[1]);return xlOn(G,id)&&(G.F[id].bond||0)>=30&&!isAway(G,id)&&G.week>=w&&G.week<=w+1;};
EVENTS.push({id:"xl_bday_prod_B",annual:true,look:"casual",bg:"food",pri:33,when:G=>xlBdayDue(G,"prod_B"),steps:[
 {inject:G=>xlLov(G,"prod_B")?[xN("2月14日。バレンタインデーで、バイヨックの誕生日。本人は誰にも言ったことがなく、教えてくれたのはおばあちゃんのささやきだった"),xB("pout","ばあちゃん、言いつけた"),
   xB("flustered","毎年、この日は好きじゃない。街中バラだらけなのに、私の誕生日だとは誰も知らない"),{n:"nar",t:"何をあげる？",choice:[
    {t:"バラじゃなくて、ジャスミンをひと握り",fx:G2=>add(G2,"prod_B","bond",5),then:[xB("flustered","…私がジャスミンのほうを好きだって、覚えてたんだ。言ったことないのに。一度だけ、花輪の屋台を長く見すぎただけ")]},
    {t:"おばあちゃんのおかゆの丼に、ろうそくを一本",fx:G2=>add(G2,"prod_B","bond",5),then:[xN("バイヨックはろうそくを吹き消して、長いこと黙っていた"),xB("happy","来年も…ってお願いした。言わない。言ったら叶わないから")]}]}]
  :[xN("バイヨックのおばあちゃんからメッセージが来た。「今日は孫の誕生日だよ。誰にも言わないから、ばあちゃんが言うね」"),xN("お祝いのメッセージを送ると、五分後に返事が来た"),xB("flustered","…ばあちゃんが言ったんでしょ。ありがとう。今年は、覚えててくれる人が二人になった"),{fx:G2=>add(G2,"prod_B","bond",3)}]}]});
EVENTS.push({id:"xl_bday_pailin",annual:true,look:"casual",bg:"cafe",pri:33,when:G=>xlBdayDue(G,"pailin"),steps:[
 {inject:G=>xlLov(G,"pailin")?[xN("8月23日はパイリンの誕生日。みんなには普段通り仕事をすると言っていたのに、チェンマイ行きの航空券は三か月前に予約してあった"),xP("happy","お祝いに来たのではありません。会議です…議題は一つ、あなたです"),
   {n:"nar",t:"何をあげる？",choice:[{t:"年の数だけろうそくを立てたケーキ",fx:G2=>add(G2,"pailin","bond",5),then:[xP("pout","三十一本…本当に数えたんですね。私にこんなことをした人は、今までいませんでした"),xP("happy","…一息で消えました。肺のデータはまだ良好です")]},
    {t:"最初のページに「測らなくていいもの」と書いた、白紙のノート",fx:G2=>add(G2,"pailin","bond",5),then:[xP("flustered","…最初のページは今すぐ書きます"),xN("パイリンは一言だけ書き、こちらが見る前にノートを閉じた")]}]}]
  :[xN("📱 パイリンから、仕事机の上の小さなケーキの写真が届いた。ろうそくはなく、「23/8」というメモだけ"),xN("電話でお祝いを言うと、相手は二秒黙った"),xP("flustered","…お祝いしてほしくて送ったのではありませんよ。ただ送っただけです…でも、ありがとうございます"),{fx:G2=>add(G2,"pailin","bond",3)}]}]});

/* ---------- v1.91.124 (Man): her cards stay out of the album (and its count) until she has opened up and you are close (25) ---------- */
const xlShow=(G,id)=>xlOn(G,id)&&((G.F[id].bond||0)>=25||Object.keys(G.cards||{}).some(k=>CARDS[k]&&CARDS[k].c===id));
Object.assign(CARDS,{
 xl_by_n:{c:"prod_B",xl:1,r:"N",t:"キックを数えるノート",hint:"バイヨックと「知り合い」になる",bg:"river_dawn",need:G=>xlOn(G,"prod_B")&&(G.F.prod_B.bond||0)>=25,steps:[
  xN("お寺の広場のベンチに、茶色い表紙の小さなノートが置き忘れてあった。中は数字だけ。300 / 300が何百行も並んでいる"),xB("pout","読まないで…数字だけ。おもしろいものは何もない"),xN("いちばん新しい行の終わりに、鉛筆で薄く「今日は数えてくれる人がいた」と書いてあった"),xB("flustered","…読まないでって言ったのに")]},
 xl_by_r:{c:"prod_B",xl:1,r:"R",t:"木の柄の縄跳び",hint:"バイヨックと「親しい仲」になる",bg:"river_dawn",need:G=>xlOn(G,"prod_B")&&(G.F.prod_B.bond||0)>=40,steps:[
  xN("バイヨックが交差跳びを教えてくれた。おばあちゃんの古い縄で、木の柄には親指の跡が深くすり減っている"),xB("happy","ばあちゃんが若い頃に跳んでた縄。私より上手だったって"),xB("flustered","…この縄を誰かに触らせたことはない。あなたが初めて。特別だと思わなくていい")]},
 xl_by_sr:{c:"prod_B",xl:1,r:"SR",t:"まず私に勝って",hint:"うちのジムがバイヨックの「気持ちの証明」の挑戦に勝つ",bg:"hall",need:G=>xlProofWon(G,"prod_B"),steps:[
  xN("試合のあと、バイヨックはロープにもたれて座っていた。白地に金の縁のバンデージは、まだ巻いたままだ"),xB("sad","また負けた…どのラウンドも手加減しなかった"),xB("happy","それでいい。私の手加減で勝ったなら、あなたの言葉を信じなかった"),xB("flustered","…もう、何を言ってもいい")]},
 xl_by_ssr:{rev:1,c:"prod_B",xl:1,r:"SSR",t:"帰る家がある",hint:"バイヨックと恋人になる",bg:"camp_rain",need:G=>xlLov(G,"prod_B"),steps:[
  xN("お寺の広場に強い雨。バイヨックは練習をやめて、初めてあなたの車へ雨宿りに来た"),xB("happy","前は、雨でも練習を続けてた。ほかに行く所がなかったから"),xB("flustered","…今はある。だから、やめられる"),
  xN("彼女は車の後ろに座り、屋根に落ちる雨粒をしばらく数えていた。それから、数えるのをやめた"),{choice:[{t:"タオルをわたす",then:[xB("flustered","…これ、誰の"),xN("タオルの隅に、小さく「バイヨック」と刺繍がある。先月から、車の後ろに用意しておいた")]},{t:"「何粒、数えた？」",then:[xB("happy","三百。…あなたがしゃべるから、忘れた")]}]},xN("雨がやんで、もう十分。二人とも、車から降りようとしない"),xB("pout","…まだ降ってる。あっち。ずっと遠くで")]},
 xl_pl_n:{c:"pailin",xl:1,r:"N",t:"三杯目のコーヒー",hint:"パイリンと「知り合い」になる",bg:"cafe",need:G=>xlOn(G,"pailin")&&(G.F.pailin.bond||0)>=25,steps:[
  xN("窓際の席に、ブラックコーヒーが三つ。一つはパイリン、一つはあなた、もう一つは「予備」"),xP("happy","予備は、会話が計算より長くなった時のためです"),xP("flustered","…毎回、長くなりますけど")]},
 xl_pl_r:{c:"pailin",xl:1,r:"R",t:"三つの腕時計",hint:"パイリンと「親しい仲」になる",bg:"river",need:G=>xlOn(G,"pailin")&&(G.F.pailin.bond||0)>=40,steps:[
  xN("パイリンは腕時計を一つずつ外して机に置いた。一つは心拍、一つは歩数、一つは父親のもの"),xP("sad","これは父が、私とプロイの坂道のタイムを計っていた時計です。もう十年、二分遅れています"),xP("happy","直したことはありません…正確でなくていいものもあります")]},
 xl_pl_sr:{c:"pailin",xl:1,r:"SR",t:"証拠",hint:"うちのジムがパイリンの「気持ちの証明」の挑戦に勝つ",bg:"vector_lab",need:G=>xlProofWon(G,"pailin"),steps:[
  xN("深夜のベクターの研究室。パイリンは負けたばかりの試合を、もう十回も見返していた"),xP("pout","私のデータが間違っていました。認めます"),xP("flustered","そして約束通り…あなたの話を、全部聞く用意ができています")]},
 xl_pl_ssr:{rev:1,c:"pailin",xl:1,r:"SSR",t:"測らなくていいもの",hint:"パイリンと恋人になる",bg:"mountain",need:G=>xlLov(G,"pailin"),steps:[
  xN("カオヤイの雲海。パイリンは腕時計を一つもつけていない"),xP("happy","今日は何時なのかも、心拍がいくつなのかもわかりません"),xP("flustered","…わかるのは、予定より長くここにいたいということだけです"),
  xN("しばらくして、パイリンはいつもの癖で手首を上げた。そこには、手首しかなかった"),{choice:[{t:"「何時か、知りたい？」",then:[xP("flustered","言わないでください。…今、当てようとしてるんです。だんだん楽しくなってきました")]},{t:"彼女の手首を手で覆う",then:[xN("パイリンはあなたの手を見た。手首を返してとは、言わなかった"),xP("happy","三十六度くらいです。…測ってません。感じただけです")]}]},xN("車に戻ると、スマホに十七件の着信。パイリンは一件だけ、かけ直した"),xP("happy","プロイ、何もないの。ただ、幸せなだけ")]}});

/* ---------- v1.91.271 (Man): Baiyok and Pailin can join the harem — the hard way. The first time on the harem route she still says no
   ("not one of many"). After that: closeness 85, the camp has beaten her in her challenge, 8 weeks since the no, three more times together,
   and every heroine on the team is close to you (60). Then she asks the team herself, in front of everyone. ---------- */
const XL_HM_BOND=85,XL_HM_WK=8,XL_HM_DATES=3,XL_HM_GIRL=60;
const xlInHm=(G,id)=>!!(G&&G.harem&&xlLov(G,id)&&G.xlHm&&G.xlHm[id]!=null);
function xlHmLeft(G,id){const f=G.F[id],N=(G.xlHmNo||{})[id],L=[];if(!N)return L;
  if((f.bond||0)<XL_HM_BOND)L.push(`親密度 ${Math.floor(f.bond||0)}/${XL_HM_BOND}`);
  if(!xlProofWon(G,id))L.push("うちのジムがまだ挑戦に勝っていない");
  const d=XL_HM_DATES-((f.xlDate||0)-N.d);if(d>0)L.push(`もっと一緒に過ごす：あと ${d}回`);
  const w=XL_HM_WK-(absWeek(G)-N.abs);if(w>0)L.push(`あと ${w}週`);
  const low=hmList(G).filter(k=>!isAway(G,k)&&(G.F[k].bond||0)<XL_HM_GIRL).map(k=>G.F[k].name);if(low.length)L.push(`${low.join(" ")} との親密度が必要： ${XL_HM_GIRL}`);
  return L;}
const xlHmReady=(G,id)=>!!(G.xlHmNo||{})[id]&&!xlHmLeft(G,id).length;
const XL_HM_WAIT={prod_B:"言ったはず。言葉じゃなくて、見せて…まだ見てる",pailin:"データがまだそろっていません。私は急ぎません。あなたも急がなくていいですよ"};
const XL_HM_OPEN={prod_B:"夕方の練習のあと、バイヨックがマネージャーチームの全員に残ってほしいと頼んだ。練習場の真ん中に立つ彼女は、着替えは済んでいるのに、髪はまだ汗で湿っている",
 pailin:"パイリンが予告なしにチェンマイへ飛んできた。ジムの小部屋を借りて、マネージャーチームの全員を呼んだ。机の上に、タブレットはない"};
const XL_HM_ASK={prod_B:"お願いしに来たんじゃない。聞きに来た…私もここにいていい？みんな、受け入れられる？",
 pailin:"スライドを十二枚用意してきました。でも、使わないことにしました…まっすぐ聞きます。皆さんは、私を受け入れてくれますか"};
const XL_HM_SAY={prod_B:{kati:"受け入れるも何もないですよ。バイヨックさんは、わたしと同じで朝五時起きです。それだけで、もう同じジムの仲間です",
  mali:"バイヨックさん、一緒にいてください～。カノムクロックの二皿目、手伝ってくれる人ができました",
  rin:"異議はありません。バイヨックは何か月も前から、毎週日曜に来ています。本人が思うより、長くここにいますよ",
  ploy:"黄金虎ジムでは、居場所を奪い合えと教えられた。ここではその必要はない…私が保証する",
  fah:"バイヨック！ファーは認める…でもリングでは今まで通り勝つから。同じチームになったからって、手加減すると思わないでよ！"},
 pailin:{kati:"ベクターの代表と同じテーブルに座る日が来るなんて、思ってもみませんでした…でも、マネージャーが幸せなら、わたしも嬉しいです。パイリンさん",
  mali:"パイリンさん、いらっしゃい～。マリからのお願いは一つだけ。チェンマイに来たら、必ずみんなとムーガタを食べること。ブラックコーヒーだけはだめですよ",
  rin:"パイリンさんと私では、数字の使い方が違います…でも、食事の時に試合映像で議論できるのは楽しそうです。ようこそ",
  ploy:"姉さん…自分の姉とこの話をするなんて思わなかった。でも姉さんが幸せなら、邪魔はしない。条件は一つ。この人の前で私を分析しないこと",
  fah:"パイリンはライバルジムのトップでしょ！…でも、あんたが決めたなら文句は言わない。ファーの試合映像を食卓で流さないでくれれば、それでいいわ"}};
const XL_HM_PLOY="わかった。約束する…大人になったわね、プロイ";
const XL_HM_CLOSE={prod_B:"黄金虎ジムには二十人いた。いたいかどうか、聞いてくれた人はいなかった…ここでは、みんなが聞いてくれる",
 pailin:"ずっと人生を計画してきました。今回は、ほかの人に答えてもらうことにしました…思ったほど、怖くありませんね"};
const XL_HM_CH={prod_B:[{t:"「二十人のうちの一人じゃない。バイヨックだよ」",then:[xB("flustered","…みんなの前でそんなことを言われたら、どんな顔をすればいいかわからない")]},
  {t:"手を差し出す",then:[xN("バイヨックは長いこと手を見つめ、それからみんなの前でそっと握った。練習のあとの手は、まだ温かい")]}],
 pailin:[{t:"「スライドはいらない。いてくれるだけでいい」",then:[xP("flustered","…無条件の提案ですね。お受けします")]},
  {t:"隣の空いた椅子を引いてあげる",then:[xN("パイリンは、誰の椅子か聞かずに座った。彼女が聞かなかったのは、これが初めてだ")]}]};
function xlHmMeet(G,id){const P=hmList(G).filter(k=>!isAway(G,k)),who=xlWho(id);
  const out=[{...xN(XL_HM_OPEN[id]),bg:id==="pailin"?"camp":"gym_night"},{n:id,f:"pout",l:"casual",t:XL_HM_ASK[id]}];
  for(const k of P)if(XL_HM_SAY[id][k])out.push({n:k,f:"happy",l:"casual",t:XL_HM_SAY[id][k],with:id});
  if(id==="pailin"&&P.includes("ploy"))out.push(xP("flustered",XL_HM_PLOY));
  out.push({n:id,f:"happy",l:"casual",t:XL_HM_CLOSE[id]},{n:"nar",t:"どうする？",choice:XL_HM_CH[id].map(o=>({t:o.t,then:o.then}))},
    {fx:G2=>{xlTake(G2,id);(G2.xlHm=G2.xlHm||{})[id]=absWeek(G2);if(G2.xlHmNo)delete G2.xlHmNo[id];add(G2,id,"bond",3);hmList(G2).forEach(k=>add(G2,k,"bond",2));}},
    xN(`${who}がマネージャーチームに加わった ♥ · チーム全員との親密度 +2${id==="pailin"?" · パイリンはこれからもバンコクのベクタージムで働く":""}`));
  return out;}
{const _t=tellSteps;tellSteps=function(G,id){if(!(xlIs(id)&&G.harem))return _t(G,id);
  const f=G.F[id],open=xN(`その夜、あなたは約束の場所へ向かった：${TELL_SPOT[id]}`),mark={fx:G2=>{(G2.tellAbs=G2.tellAbs||{})[id]=absWeek(G2);}};
  G.xlHmNo=G.xlHmNo||{};
  if(!G.xlHmNo[id]&&G.tellAbs&&G.tellAbs[id]!=null)G.xlHmNo[id]={abs:G.tellAbs[id],d:f.xlDate||0}; /* saves where she already said no the old way */
  if(!G.xlHmNo[id])return [open,mark,{fx:G2=>{(G2.xlHmNo=G2.xlHmNo||{})[id]={abs:absWeek(G2),d:G2.F[id].xlDate||0};}},...XL_HAREM_NO[id],
    xN(`${f.name}はまだマネージャーチームに加わっていない · 必要な親密度 ${XL_HM_BOND} · 挑戦に勝つ · もっと一緒に過ごす：あと ${XL_HM_DATES}回 · チーム全員との親密度 ${XL_HM_GIRL} · 再告白まであと ${XL_TELL_CD}週`)];
  if(!xlHmReady(G,id))return [open,mark,{n:id,f:"pout",l:"casual",t:XL_HM_WAIT[id]},xN(`${f.name}はまだ心の準備ができていない · ${xlHmLeft(G,id).join(" · ")} · 再告白まであと ${XL_TELL_CD}週`)];
  return xlHmMeet(G,id);};} /* v1.91.327: no "that night you went to the temple" line before a scene set at the training yard after practice */
{const _b=xlBreak;xlBreak=function(G,id){_b(G,id);if(G.xlHm)delete G.xlHm[id];};}
Object.assign(ACT,{xbreak:d=>xlBreakAsk(d.v)});
/* she turns up in the group scenes: Baiyok in person, Pailin by message from Bangkok */
const XL_HM_LINE={prod_B:["遅れた…遅れてない。お寺の広場から走ってきた。遠い","みんな、どうして一緒に話せるの。リズムを数えきれない","次はもっと話す…約束はしない"],
 pailin:["ビデオ通話で見ていました。皆さんの笑い声が大きくて、研究室の人が振り向きました","写真も送ってくださいね。全員です。一人も欠けないように","来週末はそちらへ行きます。席を一つ取っておいてください"]};
{const _h=hmSteps;hmSteps=function(G,S,rot){const out=_h(G,S,rot);try{const n=hmList(G).filter(k=>!isAway(G,k)).length,ex=[];let i=(G.hmXlN=(G.hmXlN||0)+1);
  for(const id of XL_IDS)if(xlInHm(G,id)&&!isAway(G,id)){const t=XL_HM_LINE[id][i++%3];if(id==="pailin")ex.push(xN("📱 パイリンがグループにメッセージを送った"),xP("happy",t));else ex.push(xB("happy",t));}
  if(ex.length)out.splice(1+n,0,...ex);}catch(e){console.error("xl hm",e);}return out;};}

/* ---------- v1.91.271 (Man): one love with Baiyok or Pailin —
   a title at one year, her own scene at two years and one every year after,
   a line at every year end and her own ending from year 5. (The 13/26/52-week anniversaries in baiyok.js / pailin.js play for any lover.) "One love" = she is the only one (no heroine, champion or harem). ---------- */
const xlSoloOf=G=>{if(!G||G.harem||partners(G).length)return null;const L=Object.keys(G.xlov||{}).filter(k=>G.F[k]);
  if(L.length!==1||(G.region&&G.region.lov&&Object.keys(G.region.lov).length))return null;return L[0];};
function xlSoloSync(G){const id=xlSoloOf(G);if(!id){if(G.xlSolo)delete G.xlSolo;return null;}
  if(!G.xlSolo||G.xlSolo.id!==id)G.xlSolo={id,abs:G.xlSolo==null&&!G.xlSoloInit?G.xlov[id]:absWeek(G)};G.xlSoloInit=1;return id;}
const XL_SOLO={
 prod_B:{52:[xN("朝五時、バイヨックからメッセージが来た。いつもより短い"),xB("flustered","誰とも分けなくていい一年…分けなくていいものなんて、今まで何も持ってなかった")],
  104:[xN("二年目の記念日。朝五時のお寺の広場で、バイヨックが小さな布の包みを差し出した。中には、白地に金糸で縁取ったバンデージが一組"),
   xB("flustered","七歳から毎日バンデージを巻いてきた。誰かのために巻いてしまっておくのは、これが初めて"),xB("happy","戦うためじゃない。しまっておくため…私がリングに上がる日に、コーナーで持っていてくれればいい"),{n:"nar",t:"どうする？",choice:[
    {t:"今度はこちらがバンデージを巻いてあげる",then:[xN("一周目から巻き方が間違っていた。バイヨックは直さずに、最後まで巻かせてくれた。そして午前中ずっと、そのまま練習した")]},
    {t:"「もう二年だね」",then:[xB("happy","一年目は毎日、カレンダーに印をつけてた。今年は何日も忘れてた…なくなるのが、もう怖くないから")]}]}],
  yr:[[xN("今年の記念日、バイヨックはおばあちゃんに言われるのを待たなかった。いちばん新しい試合の券の裏に何年目かを書いて、しまっておいてと差し出した"),xB("happy","四つ目のくつ箱がいっぱいになった…五つ目を買わないと")],
   [xN("記念日の朝五時。バイヨックはおばあちゃんの木の柄の縄で三百回跳び、その縄を差し出した"),xB("happy","十回でいい…私が数える")]],
  ye:"来年も同じ場所で五時…聞いてるんじゃない。言っただけ",
  end:[xN("五年目の記念写真。バイヨックは前の列に立っている。白い衣装は朝の練習の土で汚れていて、着替えに行くとは言わなかった"),
   xB("sad","黄金虎ジムにいた頃は、どの写真も怖かった。その日の私が十分強かったかどうか、写ってしまうから"),xB("happy","この写真は、何も証明しなくていい…私と、キックを数えてくれる人がいるだけ"),
   xN("バイヨックは写真を一枚もらい、新しいくつ箱にしまった。試合の券が入っていない、初めての箱に")]},
 pailin:{52:[xN("📱 一周年の夜十一時、パイリンからのメッセージ"),xP("flustered","ほかの変数が一つもない一年でした。確認済みです…確認なんてしていません。わかっていただけです")],
  104:[xN("二周年の夜。パイリンから電話が来た。でも、記念日の話ではなかった"),xP("sad","もうすぐプロイの誕生日です。毎年、必要な物を贈ってきました。時計、ランニングシューズ、心拍計"),
   xP("flustered","今年は、あの子がほしい物を贈りたいんです…でも、妹が何をほしがっているのか、私は知りません"),{n:"nar",t:"何てすすめる？",choice:[
    {t:"お母さんがいれるウーロン茶と、手書きのカード",then:[xP("happy","…仕様書のない贈り物ですね。試してみます")]},
    {t:"「プロイに直接聞いてみなよ」",then:[xP("flustered","直接…二十六年間、一度も聞いたことがありませんでした"),xN("二日後、プロイからメッセージが来た。「姉さんから電話で、何がほしいか聞かれた…あなたが教えたんでしょう」")]}]}],
  yr:[[xN("今年の記念日、パイリンは四つ目の時計の写真を送ってきた。時間しかわからない、あの時計だ。針は五時半で止まっている"),xP("happy","昨日から電池が切れています。替えません…五時半は、私たちが初めてお堀を走った時間なので")],
   [xN("記念日の夜十一時、パイリンから電話が来た。仕事の話でも、映像の話でもない"),xP("flustered","何でもありません。声が聞きたかっただけです")]],
  ye:"来年のチェンマイ行きの券は、もう全部の月で予約してあります。キャンセル不可です。確認しました",
  end:[xN("パイリンがシリチャイジムの記念写真に来るのは五年目。いつもいちばん端に立っているのに、今年は誰かに腕を引かれて、真ん中に立った"),
   xP("happy","五年です。データとして数えるなら、私の人生でいちばん安定しているものです"),xP("flustered","…でも、二年目からはもう数えていません"),
   xN("タイマーのカメラがカシャッと鳴った。パイリンが見ていたのはカメラではなく、あなただった")]}};
const XL_SOLO_T={pailin:{t:"パイリンのデータ",d:"ジムの全選手の命中率 +1%（パイリン一人と付き合って一年たつと）",get:"新しい称号：パイリンのデータ · ジムの全選手の命中率 +1%"}};
const xlSoloMile=r=>r>=52?Math.floor(r/52)*52:0;
function xlSoloDue(G){const id=xlSoloSync(G);if(!id||isAway(G,id)||!G.xlSolo)return null;const r=absWeek(G)-G.xlSolo.abs,m=xlSoloMile(r);
  if(!m||m<=((G.xlSoloAnn||{})[id]||0)||r-m>=13||gameWeek(G)-(G.xlHeartAbs||-99)<2)return null;return m;}
function xlSoloSteps(G){const id=xlSoloOf(G),m=xlSoloDue(G);if(!id||m==null)return [];const D=XL_SOLO[id];(G.xlSoloAnn=G.xlSoloAnn||{})[id]=m;G.xlHeartAbs=gameWeek(G);G.lvEvAbs=absWeek(G);
  const S=D[m]||D.yr[(m/52)%2],g=m===52?3:m===104?5:4,first=m===52&&!((G.flags.xlSolo1y||{})[id]!=null);
  const out=[...(m>52?[{n:"nar",t:ANNIV_LBL[m]||ANNIV_LBL[52*40]}]:[]),...S,{fx:G2=>{add(G2,id,"bond",g);if(m>=52){G2.flags.xlSolo1y=G2.flags.xlSolo1y||{};if(G2.flags.xlSolo1y[id]==null)G2.flags.xlSolo1y[id]=absWeek(G2);}}},xN(`親密度：${G.F[id].name} +${g}`)];
  if(first)out.push(xN(id==="pailin"?XL_SOLO_T.pailin.get:LOVE_TITLE.mono_get));return out;}
EVENTS.push({id:"xl_solo",look:"casual",bg:"camp",pri:58,when:G=>xlSoloDue(G)!=null&&!lvBusyWeek(G),steps:[{inject:G=>xlSoloSteps(G)},{fx:G=>{delete G.seen.xl_solo;}}]});

/* ---------- v1.91.271 (Man): the manager who loves no one — a year in (from year 2) with nobody ever, and three heroines close to you:
   the girls hold a "meeting" and give you a hand-sewn armband. Title for every fighter in the camp, a line every year end, an ending from year 5.
   Gone for good once you are with anyone (or ever were). ---------- */
const everLov=G=>{const fl=G.flags||{},n=o=>Object.keys(o||{}).length;return !!(fl.everLov||lovList(G).length||n(G.promise)||n(G.exAbs)||n(G.xlov)||n(G.xlex)||G.harem||G.haremOK||(G.region&&(n(G.region.lov)||n(G.region.ex))));};
const singleOn=G=>!!G&&!everLov(G);
const SG_IDS=["kati","mali","rin","ploy","fah"];
const sgHere=G=>SG_IDS.filter(k=>{const f=G.F[k];return f&&f.camp==="player"&&f.met&&!isAway(G,k);});
const SG_T={t:"みんなのマネージャー",d:"ジムの全選手の命中率 +1%、インターバル回復 +2 · 恋人ができると消える"};
const SG_MEET={kati:"言ったじゃないですか、マネージャーは寂しくなんてないって！わたしたち全員の相手で忙しいだけです",
 mali:"マリ、ファーさんとの賭けに負けて、カノムクロック三袋取られちゃいました～。三か月以内にこっそり恋人ができるほうに賭けてたのに",
 rin:"会議を始めます。この一年、マネージャーは誰とも交際していません。確認済みです",
 ploy:"個人的なことは聞かなくていいと思うわ…一年ずっとジムと一緒にいた人だもの。何も足りなくなんてない",
 fah:"ファーの勝ち！…あんたに恋人がいないのが嬉しいわけじゃないからね！勝つのが好きなだけ！"};
const SG_GIFT={kati:"みんなで刺繍しました。「みんなのマネージャー」って書いてあります…誰にも貸しちゃだめですよ",mali:"みんなで刺繍しました～。曲がってるところはマリのじゃないですよ",
 rin:"全員で少しずつ刺繍しました。文字の間隔は私が測ってそろえました。ファーの部分を除いて",ploy:"みんなで刺繍したの。最後の一文字は私。つけておいて",fah:"みんなで刺繍したの！いちばんきれいなところがファーの。聞くまでもないでしょ！"};
const SG_YE={kati:"来年も、マネージャーはみんなのものですからね。わたし、見張ってますよ",mali:"マリ、まだ賭けはあきらめてませんからね～。来年こそ絶対誰かいます！",
 rin:"今年のまとめです。マネージャーの恋人は0人、ジムと過ごしたのは52週です",ploy:"腕章の色があせてきたわね。来年、新しく刺繍してあげる",fah:"その腕章、まだつけてるの！…ならいいわ"};
const SG_END={kati:"もう五年です。マネージャーを独り占めした人はいません…このジムには、これがいちばんいいんだと思います",mali:"マリはもう賭けをやめました。五年間、誰も勝てなかったので～",
 rin:"五年。データは明らかです。マネージャーは、もうこのジムと結婚しています",ploy:"家族は血のつながった人のことだと思ってた。このジムのおかげで、考えが変わったわ",
 fah:"五年も恋人なし！…でもファーたちが全員いるんだから、損はしてないでしょ"};
EVENTS.push({id:"lv_single",look:"casual",bg:"camp",pri:40,when:G=>(G.season||1)>=2&&singleOn(G)&&!(G.flags||{}).single1y&&!lvBusyWeek(G)&&sgHere(G).filter(k=>(G.F[k].bond||0)>=60).length>=3,
 steps:[{inject:G=>{const P=sgHere(G),g=P.includes("kati")?"kati":P[0];G.lvEvAbs=absWeek(G);
  const out=[xN("金曜の夕方、ジムの小部屋に呼ばれた。黒板には「特別議題：マネージャー」。みんなはもう座って待っている")];
  for(const k of ["rin",...P.filter(x=>x!=="rin")])if(P.includes(k))out.push({n:k,f:k==="fah"?"pout":"happy",l:"casual",t:SG_MEET[k]});
  out.push(xN(`${G.F[g].name}が赤い布の腕章を差し出した。何色もの糸で刺繍してあり、少しずつ交代で縫ったのがよくわかる`),{n:g,f:"flustered",l:"casual",t:SG_GIFT[g]},
   {n:"nar",t:"どうする？",choice:[{t:"「じゃあ来年もよろしくね、みんな」",then:[xN("全員がいっせいに大きな声で返事をしたので、隣のおばさんがのぞきに来た")]},
    {t:"すぐに腕章をつける",nk:1,then:[xN("その場で腕章をつけると、糸が一本ほつれて出てきた。誰も、それが自分の縫ったところだとは認めなかった")]}]},
   {fx:G2=>{G2.flags.single1y=absWeek(G2);sgHere(G2).forEach(k=>add(G2,k,"bond",3));}},xN(`全員との親密度 +3 · 新しい称号： ${SG_T.t} · ${SG_T.d}`));return out;}}]});

/* titles, perks and year-end lines for the three new routes */
{const _lt=loveTitle;loveTitle=function(G,f){const T=_lt(G,f);if(T||!G||!f||!f.id)return T;const fl=G.flags||{},x=xlSoloOf(G);
  if(f.id==="prod_B"&&x==="prod_B"&&(fl.xlSolo1y||{}).prod_B!=null)return {k:"mono",t:LOVE_TITLE.mono_t,d:LOVE_TITLE.mono_d};
  if(G.harem&&fl.harem1y&&xlInHm(G,f.id))return {k:"harem",t:LOVE_TITLE.harem_t,d:LOVE_TITLE.harem_d};
  if(f.camp!=="player")return null;
  if(x==="pailin"&&(fl.xlSolo1y||{}).pailin!=null)return {k:"pdata",t:XL_SOLO_T.pailin.t,d:XL_SOLO_T.pailin.d};
  if(fl.single1y!=null&&singleOn(G))return {k:"single",t:SG_T.t,d:SG_T.d};return null;};}
{const _lp=lovePerk;lovePerk=function(f){try{if(typeof G!=="undefined"&&G&&G.F&&f&&f.camp==="player"){const T=loveTitle(G,f);
  if(T&&T.k==="single")return {prep:.01,brk:2};if(T&&T.k==="pdata")return {prep:.01,brk:0};}}catch(e){}return _lp(f);};}
{const _ye=loveYearEnd;loveYearEnd=function(G,y){const out=_ye(G,y);if(out.length)return out;const fl=G.flags||{},x=xlSoloOf(G);
  if(x&&XL_SOLO[x]){const D=XL_SOLO[x];if(y>=5&&!fl.loveEnd&&(fl.xlSolo1y||{})[x]!=null)return [...D.end,{fx:G2=>{G2.flags.loveEnd="mono_"+x;}}];
    return x==="pailin"?[xN("📱 パイリンからのメッセージ"),xP("happy",D.ye)]:[xB("happy",D.ye)];}
  if(fl.single1y!=null&&singleOn(G)){const P=sgHere(G);if(!P.length)return out;
    if(y>=5&&!fl.loveEnd)return [xN("五年目の記念写真。赤い腕章は色あせてピンクに近くなったけれど、写真を撮る時は今も必ずつけている"),...P.map(k=>({n:k,f:"happy",l:"casual",t:SG_END[k]})),
      xN("タイマーのカメラがカシャッと鳴った。五年目の写真で、マネージャーの隣を独り占めした人はいない。みんなぎゅうぎゅうに集まって、画面から出てしまいそうだ"),{fx:G2=>{G2.flags.loveEnd="single";}}];
    const k=P[y%P.length];return [{n:k,f:"happy",l:"casual",t:SG_YE[k]}];}
  return out;};}
/* weekly: once anyone has been your lover, the manager-of-everyone route is closed for good; keep the one-love clock in step */
{const _w=xlWeekly;xlWeekly=function(G){_w(G);try{G.flags=G.flags||{};if(!G.flags.everLov&&everLov(G))G.flags.everLov=absWeek(G);xlSoloSync(G);}catch(e){console.error("xl routes",e);}};}

/* ---------- v1.91.327 (Man): Baiyok's challenge when she already lives here. She moved in as a friend, so no camp can send her a dare any more
   and her route stalled (Discord). Now (Man) she may still move in as a friend, and once here she gets this —
   she came last and used to be the enemy, so (Man) she dares every one of them herself, without telling you, to prove she loves you no less than anyone; you corner each of ours against her
   (event bouts you only watch — Man: no corner, you stand at the ropes — no injury, no record) and she carries her damage from bout to bout. Win or lose, everyone takes her in — that counts as her dare. ---------- */
const YBG_IDS=["kati","mali","rin","ploy","fah"],YBG_MAX=5,YBG_WAIT=4;
function ybgFoes(G){const ok=f=>f&&f.camp==="player"&&f.id!=="prod_B"&&!f.injury&&!isAway(G,f.id);
  const L=YBG_IDS.map(k=>G.F[k]).filter(ok);for(const f of roster(G).filter(ok).sort((a,b)=>ovr(b.a)-ovr(a.a)))if(L.length<YBG_MAX&&!L.includes(f))L.push(f);return L.slice(0,YBG_MAX).map(f=>f.id);}
const ybgDue=G=>{const f=G.F.prod_B;return !!f&&f.camp==="player"&&xlOn(G,"prod_B")&&!xlProofWon(G,"prod_B")&&!f.injury&&!isAway(G,"prod_B")&&(f.bond||0)>=75&&!!G.seen["xlh_prod_B_2"]&&ybgFoes(G).length>=1;};
const YBG_PRE={kati:"ここはおじいちゃんのリングです。誰にも手加減しません…バイヨックさんにも",mali:"マリは小さいですけど、逃げませんよ！どうぞ～",
 rin:"あなたの試合は十二試合見ました。今日は、近くから見せてもらいます",ploy:"白い衣装のあなたが、まだ反対のコーナーにいた頃から、この日を待ってた",fah:"来なさいよ！去年から一試合、貸しがあるんだからね！"};
const YBG_AFTER={W:{kati:"…バイヨックさん、まだ立っていられるんですか",mali:"うう、勝ちました！…手がすっごく痛いです",rin:"計算通りです…ほぼ計算通り",ploy:"まだ力は残ってるでしょう。次の相手まで倒れないで",fah:"ほらね！言ったでしょ！"},
 L:{kati:"…本当に強いです。わたしの負けです",mali:"マリの負けです…でも、すっごく楽しかったです",rin:"私のデータは二か所間違っていました。興味深いです",ploy:"いいわ…思ってたより、いい",fah:"ふん！今日はまだ目が覚めてないだけ！"},
 D:{kati:"引き分け…じゃあ、続きはまた今度ですね",mali:"引き分けですか？じゃあ二人とも強いってことです～",rin:"引き分けです。公平な結果ですね",ploy:"引き分け。私はそれでいい",fah:"引き分けは数に入らない！またやるわよ！"}};
/* v1.91.327 (Man): what each of them was thinking, told only at the end, when they gather round her */
const YBG_HUG={kati:["戦ってる間、ずっと考えてました。この場所は、荷物を持って入ってきた日から、もうバイヨックさんのものだったんだって","わたしたちは最初の日から受け入れてました。バイヨックさんが自分を受け入れるのを、待ってただけです"],
 mali:["あの日のご飯のお礼なんていりませんよ。同じ家の人同士は、お礼を言わないんです","毎日夕方の、テーブルの三つ目のソムタム。あれはずっと、バイヨックさんの分だったんですよ。一緒に座って食べてくれるのを待ってました～"],
 rin:["最初の月から読めていました。ここに自分の居場所がないんじゃないかと、怖がっていたことを","練習表には、ずっと前からあなたの名前がありました。足りなかったのは、あなた自身のサインだけです"],
 ploy:["白い服のコーチの声は、私も今でも聞こえる…でも私は、代わりにここの人の声を聞くことにしたの","昔は敵だった。それが何。私もそうだった。家族は、どこから来たかなんて聞かないわ"],
 fah:["ファーはずっとリングの横で待ってたの！振り向かなかったのは、そっちでしょ！","…もう！一回しか言わないからね！とっくにこの家の人なのよ、ばか！"]};
/* her thoughts in the box during each bout */
const YBG_THINK={kati:["カティ…最初の日からマネージャーと一緒にいる。このジムを、まだ誰も知らなかった頃から","うらやましかった…自分でも認められないくらい、うらやましかった","でも私も、あの人の隣に立つ場所がほしい"],
 mali:["マリ…私が引っ越してきた日、最初にご飯をくれたのはマリだった","一度もお礼を言ってない。私が知ってるのは、戦い方だけだから","ごめん…今日は手加減しない"],
 rin:["リン…みんなのことが読めるんだから、私のこともとっくに読めてたはず","いつかここに私の居場所がなくなるんじゃないかって、どれだけ怖がってたか","もう読めてたなら…まだ、誰にも言わないで"],
 ploy:["プロイ…私たちは二人とも、誰かのコーナーに立ってたことがある","どうやって、こちら側に渡ってきた？私は今でも、目を閉じるたびに白い服のコーチの声が聞こえる","今日は、その声が静かになるまで戦う"],
 fah:["ファー…何度負けても立ち上がる。そしていつも、リングの横で待ってる人がいた","私はずっと勝ってきた。でも、待っててくれた人は一度もいなかった","…今日は、マネージャーがリングの横に立ってる。それだけでいい"]};
const ybgThink=(G,fid)=>(YBG_THINK[fid]||[`${G.F[fid].name}…まだ、あなたのことをよく知らない`,"でも、私がどれだけ本気か、みんなに見てほしい","あの人を好きな気持ちは、誰にも負けない"]).map(t=>({n:"prod_B",f:"sad",t}));
const ybgN=G=>G.F.prod_B.name||"バイヨック";
const yF=(f,t)=>({n:"prod_B",f,l:"fight",t});
/* she doesn't ask you — she has already dared all of them; you find out at the ropes */
EVENTS.push({id:"xl_yb_gaunt",look:"fight",bg:"gym_night",pri:38,when:ybgDue,steps:[
 xN("金曜の夜。練習はとっくに終わったのに、リングからグローブのぶつかる音が聞こえる"),
 {inject:G=>{const L=ybgFoes(G),k=L[0],n=L.map(x=>G.F[x].name).join(" ");return [
   xN(`試合の衣装を着たバイヨックが、赤コーナーで待っていた。リングの周りには${n}。みんなもう、バンデージを巻いて待っている`),
   {n:k,f:"surprised",l:"fight",t:"マネージャー…今朝、バイヨックさんがわたしたち全員に挑戦してきたんです。マネージャーには絶対に言わないでって"}];}},
 yF("angry","…誰が言ったの"),
 yF("sad","私はいちばん最後に来た。前はリングの反対側にいた。それなのに、みんな優しくしてくれる…優しすぎる"),
 yF("angry","優しくしてほしいんじゃない。証明したい。あなたを好きな気持ちは、このジムの誰にも負けないって"),
 yF("flustered","…そこで見てて。止めるのは絶対禁止"),
 xN("ロープの横に立つと、もう誰も何も言わなかった。そして鐘が鳴った"),
 {fx:G=>{UI.evThen=ybgRun;}}]});
/* the run: our fighters in turn (you watch), she keeps her damage, a little breath between bouts */
function ybgRun(next){const ids=ybgFoes(G),R={i:0,hp:100,sta:100,res:[]};const yb=G.F.prod_B;
  const bout=()=>{const fid=ids[R.i];if(!fid||!G.F[fid]){fin();return;}const f=G.F[fid];
    const pre=[{n:"nar",bg:"gym_night",t:`試合 ${R.i+1}位、${ids.length} · ${f.name}がリングへ · ${ybgN(G)}残り体力 ${Math.round(R.hp)}%`},YBG_PRE[fid]?{n:fid,f:"angry",l:"fight",t:YBG_PRE[fid]}:{n:"nar",t:`${f.name}は短くワイクルーをしてから、ガードを上げた`}];
    playScene(pre,()=>openFight2({id:"bybg"+R.i,a:fid,b:"prod_B",week:G.week,tier:"evybg",rounds:2,ev:1,watch:1,waiDone:true,think:ybgThink(G,fid),carryB:{hp:R.hp,sta:R.sta},bg:"bg_gym_night.webp"},()=>{
      const F=LASTF,w=F&&F.result&&F.result.win,r=w==="A"?"W":w==="B"?"L":"D";R.res.push([fid,r]);
      if(F&&F.B){R.hp=Math.max(8,F.B.hp);R.sta=Math.max(10,F.B.sta);}
      const L=(YBG_AFTER[r]||{})[fid];playScene([L?{n:fid,f:r==="W"?"happy":r==="L"?"pout":"surprised",l:"fight",t:L}:{n:"nar",t:`${f.name}${r==="W"?"勝ち":r==="L"?"負け":"引き分け：対 "}${ybgN(G)}`}],()=>{R.i++;bout();},{bg:"gym_night",look:"fight"});}),{bg:"gym_night",look:"fight"});};
  const fin=()=>{const won=R.res.filter(x=>x[1]==="W").length,lost=R.res.filter(x=>x[1]==="L").length,she=lost>won;
    G.xlProof=G.xlProof||{};G.xlProof.prod_B=Object.assign(G.xlProof.prod_B||{from:absWeek(G),at:-99},{won:absWeek(G),gaunt:1});
    add(G,"prod_B","bond",5);yb.morale=clamp((yb.morale||0)+20,0,100);if(G.flags)delete G.flags.ybgGo;save();
    const hug=R.res.map(x=>x[0]).filter(k=>YBG_HUG[k]).flatMap(k=>YBG_HUG[k].map((t,i)=>({n:k,f:i?"happy":"sad",l:"fight",t})));
    playScene([{n:"nar",bg:"gym_night",t:`全${R.res.length}試合終了 · うちのジムの勝ち ${won} · ${ybgN(G)}先に ${lost}${R.res.length-won-lost?` · 引き分け ${R.res.length-won-lost}`:""}`},
      she?yF("sad","…勝った。なのに、どうして負けたみたいな気持ちなんだろう"):yF("sad","…負けた。それでいい。このジムがどれだけ強いか、わかったから"),
      xN(`リングを降りる前に、みんながロープをくぐって集まってきた${ybgN(G)}をリングの真ん中で囲んだ`),...hug,
      xN(`は、${ybgN(G)}まだ笑っているのに、涙をこぼしていた`),{n:"prod_B",f:"cry",l:"fight",t:"…何なの、みんな。私、ここで泣くために一時間もバンデージを巻いてたの？"},
      {n:"prod_B",f:"cry",l:"fight",t:"もう、みんなに優しくされるお客さんでいたくない"},{n:"prod_B",f:"flustered",l:"fight",t:"ここにいたい。家族として…いい？"},
      xN("誰も言葉では答えなかった。ただ、前よりもっと強く抱きしめた"),yF("flustered","…それで、あなた。見えたでしょ。私がどれだけ本気か"),
      xN(`${ybgN(G)}このジムを家族に選んだ · 挑戦クリア · 親密度 +5`)],()=>{AU.startMusic&&AU.startMusic("hub");next&&next();},{bg:"gym_night",look:"fight"});};
  bout();}
