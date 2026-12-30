/* ================= v1.91.587 (Man, 28 Dec: "if the region level opens, should there be more buildings?" · 29 Dec: "price as fits, players have a lot of money by then") =================
   Four landmark buildings, one from each region. A region's building can be built once its four belts are home. It stands on the map of Thailand in its own region
   (the ground behind the camp is full) and opens one camp activity nobody else has; the second stage makes that activity stronger.
   They never count toward the camp level and add no upkeep (prot). Prices from what camps of year 4 and up hold (half of them ฿0.6–2.2M, few camps measured): 250k, then 600k. */
const RGF={north:["rg_north","北部",[42,95]],isan:["rg_isan","イサーン",[149,115]],central:["rg_central","中部",[107,158]],south:["rg_south","南部",[34,250]]};
const rgfLv=k=>typeof G!=="undefined"&&G&&G.fac&&G.fac[k]||0,rgfHid=k=>!(typeof G!=="undefined"&&G&&G.region&&rgfLv(k)>0);
Object.assign(FACILITIES,{
 rg_north:{name:"ラーンナー・スパの家",cost:[250000,600000],prot:1,rg:"north",desc:"活動「ラーンナー薬草湯」を解放。最初のひと鍋はバイブアが煎じてくれる"},
 rg_isan:{name:"コラート拳闘場",cost:[250000,600000],prot:1,rg:"isan",desc:"活動「水牛フック特訓」を解放。タプティムが父の水牛革バッグを吊るしてくれた"},
 rg_central:{name:"シリチャイ・ライブスタジオ",cost:[250000,600000],prot:1,rg:"central",desc:"活動「ジムから生放送ムエタイ番組」を解放。アリシアがカメラの前での立ち方を教える"},
 rg_south:{name:"アンダマンの砂場",cost:[250000,600000],prot:1,rg:"south",desc:"活動「アンダマン砂浜ラン」を解放。白い砂はチャバーが自分で運んできた"}});
Object.assign(FAC_UI,{rg_north:["♨️","rg",l=>l>1?"チーム全員の疲労が全快":"チーム全員の疲労 −30"],rg_isan:["🥊","rg",l=>l>1?"パンチ・パワー +0.15<br>試合の命中 +3.5%":"パンチ・パワー +0.1<br>試合の命中 +2%"],rg_central:["🎬","rg",l=>`獲得 ฿${l>1?"12,000":"6,000"} · 名声 +${l>1?3:2}`],rg_south:["🏖️","rg",l=>l>1?"足さばき・スタミナ +0.15<br>試合の回復 +50%":"足さばき・スタミナ +0.1<br>試合の回復 +30%"]});
Object.assign(FU,{rg_north:2,rg_isan:2,rg_central:2,rg_south:2});CU_TAB.push(["rg","四地方"]);
Object.assign(CAMP_ACTIONS,{
 rgspa:{name:"ラーンナー薬草湯",get desc(){return rgfLv("rg_north")>1?"疲労全快 · 士気 +10":"疲労 −30 · 士気 +6";},cost:0,fac:["rg_north",1],get hidden(){return rgfHid("rg_north");}},
 rgkorat:{name:"水牛フック特訓",get desc(){return rgfLv("rg_isan")>1?"今週の試合 命中 +3.5% · 全員のパンチとパワー +0.15 · EXP +40 · 疲労 +6":"今週の試合 命中 +2% · 全員のパンチとパワー +0.1 · EXP +20 · 疲労 +6";},cost:0,fac:["rg_isan",1],get hidden(){return rgfHid("rg_isan");}},
 rgshow:{name:"ジムから生放送ムエタイ番組",get desc(){return rgfLv("rg_central")>1?"฿12,000 獲得 · 名声 +3 · 疲労 +4":"฿6,000 獲得 · 名声 +2 · 疲労 +4";},cost:0,fac:["rg_central",1],get hidden(){return rgfHid("rg_central");}},
 rgsand:{name:"アンダマン砂浜ラン",get desc(){return rgfLv("rg_south")>1?"今週の試合 休憩中のスタミナ回復 +50% · 全員のフットワークとスタミナ +0.15 · EXP +40 · 疲労 +6":"今週の試合 休憩中のスタミナ回復 +30% · 全員のフットワークとスタミナ +0.1 · EXP +20 · 疲労 +6";},cost:0,fac:["rg_south",1],get hidden(){return rgfHid("rg_south");}}});
{const _ca=doCampAction;doCampAction=function(G,k){const n=_ca.apply(this,arguments);if(n==null)return n;const R=roster(G),two=(a,b,l)=>R.forEach(f=>{const v=l>1?.15:.1;for(const q of [a,b])f.a[q]=Math.max(f.a[q],Math.min(stCap(f),f.a[q]+v));gainXP(G,f,l>1?40:20);f.fatigue=clamp(f.fatigue+6,0,100);});
  if(k==="rgspa"){const l=G.fac.rg_north||1;R.forEach(f=>{f.fatigue=l>1?0:clamp(f.fatigue-30,0,100);f.morale=clamp(f.morale+(l>1?10:6),0,100);});return l>1?"指がふやけるまで入浴。チーム全員の疲労が全快":"薬草湯の香りが家じゅうに。疲労 −30";}
  if(k==="rgkorat"){const l=G.fac.rg_isan||1;two("punch","power",l);return l>1?"水牛革のバッグは見た目より重い。全員のパンチとパワー +0.15、今週の試合は命中 +3.5%":"水牛革のバッグは見た目より重い。全員のパンチとパワー +0.1、今週の試合は命中 +2%";}
  if(k==="rgshow"){const l=G.fac.rg_central||1;G.cash+=l>1?12000:6000;G.rep+=l>1?3:2;R.forEach(f=>f.fatigue=clamp(f.fatigue+4,0,100));return l>1?"スタジオ前は観客でいっぱい。฿12,000 · 名声 +3":"初放送、誰もコードにつまずかなかった。฿6,000 · 名声 +2";}
  if(k==="rgsand"){const l=G.fac.rg_south||1;two("foot","stamina",l);return l>1?"砂の上を十周。全員のフットワークとスタミナ +0.15、今週の試合はスタミナ回復 +50%":"砂の上を十周。全員のフットワークとスタミナ +0.1、今週の試合はスタミナ回復 +30%";}
  return n;};}
ACT_GRP.find(g=>g[0]==="train")[3].push("rgkorat","rgsand");ACT_GRP.find(g=>g[0]==="care")[3].push("rgspa");ACT_GRP.find(g=>g[0]==="fame")[3].push("rgshow");Object.assign(ACT_FIX.rest,{rgspa:30});Object.assign(ACT_FIX.money,{rgshow:6000});
Object.assign(AB,{rgspa:{bg:"bg_camp_buatasao",ac:"#f0a860",mo:"moon",ly:"trio",rw:"idle",pr:[["p_herb",.84,.8,.23,"b"],["p_herb",.15,.82,.19,"b"]],fx:"steam"},rgkorat:{bg:"bg_night_isan",ac:"#ff7a3a",mo:"burst",ly:"trio",rw:"punch",pr:[],fx:"star"},
 rgshow:{bg:"bg_tvstudio",ac:"#ff4ad0",mo:"rays",ly:"pair",rw:"knee",pr:[["p_cam",.14,.78,.26,"b"],["p_mic",.86,.6,.18,"w"]],fx:"flash"},rgsand:{bg:"bg_pier_south",ac:"#4ac8e8",mo:"sun",ly:"run",rw:"walk",pr:[],fx:"speed"}});
Object.assign(AS,{rgspa:[60,65,"T","plk","0...2...4...5.4.2...0...7...5...","0.......","gong"],rgkorat:[132,57,"m","reed","0.3.5.3.0.3.5.7.5.3.0...7.5.3.0.","0.0.0.0.","klong"],rgshow:[130,67,"J","blip","4.4.7.4.9.7.4.2.4.4.7.9.7.4.2...","0.4.5.4.","house"],rgsand:[146,62,"D","mal","0.2.4.5.7.5.4.2.0.2.4.7.9.7.5.4.","0.0.5.4.","dash"]});
{const C={rgspa:"バイブアの薬草鍋がぐつぐつ、家じゅうレモングラスの香り",rgkorat:"水牛革のバッグがゆっくり揺れ、もっと強く戻ってくる",rgshow:"3、2…赤いランプが点灯。生放送スタート",rgsand:"砂に足が沈む。10メートルが100メートルに感じる"};Object.assign(AB_CAP,C);for(const k in C)if(!CFX[k])CFX[k]={bg:"gym",cap:C[k]};}
/* v1.91.593 (Man, 30 Dec: "okay" to the simulated numbers): by the time a region's four belts are home most of the girls sit at the 20 ceiling, so +0.1 alone did next to nothing.
   Whoever fights in the week the activity was done gets a hand in the ring too; the next week it is gone (campUsed is cleared). One activity a week, so the two never add up.
   Measured against the four champions, 5 rounds, 10,000 bouts each, even pairs: 49% → Korat 52/54, Andaman 51/52; with a trained corner team 62% → 66 and 64. */
const RGF_FX={rgkorat:["rg_isan",[.02,.035],["命中 +2%","命中 +3.5%"]],rgsand:["rg_south",[.3,.5],["休憩中のスタミナ回復 +30%","休憩中のスタミナ回復 +50%"]]};
const rgfOn=(G,b)=>{const X=G&&!G.demo&&RGF_FX[G.campUsed],f=X&&b&&!b.ev&&G.F[b.a],l=X?(G.fac||{})[X[0]]||0:0;return f&&f.camp==="player"&&l?{k:X[0],v:X[1][Math.min(2,l)-1],t:X[2][Math.min(2,l)-1]}:null;};
const rgfPre=b=>{const q=rgfOn(G,b);return q?`<b class="goldt">${FACILITIES[q.k].name}</b> ${q.t} · `:"";};
{const _cw=crewApply;crewApply=function(G,S,b){const r=_cw.apply(this,arguments),q=S&&rgfOn(G,b);if(q){if(q.k==="rg_isan")S.prep=(S.prep||0)+q.v;else S.crewRub=(S.crewRub||0)+q.v;}return r;};}
