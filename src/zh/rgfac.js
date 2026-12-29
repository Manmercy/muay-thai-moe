/* ================= v1.91.587 (Man, 28 Dec: "if the region level opens, should there be more buildings?" · 29 Dec: "price as fits, players have a lot of money by then") =================
   Four landmark buildings, one from each region. A region's building can be built once its four belts are home. It stands on the map of Thailand in its own region
   (the ground behind the camp is full) and opens one camp activity nobody else has; the second stage makes that activity stronger.
   They never count toward the camp level and add no upkeep (prot). Prices from what camps of year 4 and up hold (half of them ฿0.6–2.2M, few camps measured): 250k, then 600k. */
const RGF={north:["rg_north","北部",[42,95]],isan:["rg_isan","东北部（伊森）",[149,115]],central:["rg_central","中部",[107,158]],south:["rg_south","南部",[34,250]]};
const rgfLv=k=>typeof G!=="undefined"&&G&&G.fac&&G.fac[k]||0,rgfHid=k=>!(typeof G!=="undefined"&&G&&G.region&&rgfLv(k)>0);
Object.assign(FACILITIES,{
 rg_north:{name:"兰纳水疗馆",cost:[250000,600000],prot:1,rg:"north",desc:"解锁活动“兰纳药草浴”。第一锅药由拜布来熬"},
 rg_isan:{name:"呵叻拳场",cost:[250000,600000],prot:1,rg:"isan",desc:"解锁活动“水牛摆拳特训”。塔婷挂上了父亲的水牛皮沙袋"},
 rg_central:{name:"西里猜直播间",cost:[250000,600000],prot:1,rg:"central",desc:"解锁活动“拳馆拳赛直播”。艾丽西亚教大家面对镜头"},
 rg_south:{name:"安达曼沙场",cost:[250000,600000],prot:1,rg:"south",desc:"解锁活动“安达曼沙地跑”。白沙是查芭亲自拉来的"}});
Object.assign(FAC_UI,{rg_north:["♨️","rg",l=>l>1?"全队疲劳全消":"全队疲劳 −30"],rg_isan:["🥊","rg",l=>l>1?"拳法·力量 +0.15<br>比赛命中 +3.5%":"拳法·力量 +0.1<br>比赛命中 +2%"],rg_central:["🎬","rg",l=>`获得 ฿${l>1?"12,000":"6,000"} · 名望 +${l>1?3:2}`],rg_south:["🏖️","rg",l=>l>1?"步法·耐力 +0.15<br>比赛恢复 +50%":"步法·耐力 +0.1<br>比赛恢复 +30%"]});
Object.assign(FU,{rg_north:2,rg_isan:2,rg_central:2,rg_south:2});CU_TAB.push(["rg","四地区"]);
Object.assign(CAMP_ACTIONS,{
 rgspa:{name:"兰纳药草浴",get desc(){return rgfLv("rg_north")>1?"疲劳全消 · 士气 +10":"疲劳 −30 · 士气 +6";},cost:0,fac:["rg_north",1],get hidden(){return rgfHid("rg_north");}},
 rgkorat:{name:"水牛摆拳特训",get desc(){return rgfLv("rg_isan")>1?"本周比赛 命中 +3.5% · 全员拳法与力量 +0.15 · EXP +40 · 疲劳 +6":"本周比赛 命中 +2% · 全员拳法与力量 +0.1 · EXP +20 · 疲劳 +6";},cost:0,fac:["rg_isan",1],get hidden(){return rgfHid("rg_isan");}},
 rgshow:{name:"拳馆拳赛直播",get desc(){return rgfLv("rg_central")>1?"获得 ฿12,000 · 名声 +3 · 疲劳 +4":"获得 ฿6,000 · 名声 +2 · 疲劳 +4";},cost:0,fac:["rg_central",1],get hidden(){return rgfHid("rg_central");}},
 rgsand:{name:"安达曼沙地跑",get desc(){return rgfLv("rg_south")>1?"本周比赛 回合间体力恢复 +50% · 全员步法与耐力 +0.15 · EXP +40 · 疲劳 +6":"本周比赛 回合间体力恢复 +30% · 全员步法与耐力 +0.1 · EXP +20 · 疲劳 +6";},cost:0,fac:["rg_south",1],get hidden(){return rgfHid("rg_south");}}});
{const _ca=doCampAction;doCampAction=function(G,k){const n=_ca.apply(this,arguments);if(n==null)return n;const R=roster(G),two=(a,b,l)=>R.forEach(f=>{const v=l>1?.15:.1;for(const q of [a,b])f.a[q]=Math.max(f.a[q],Math.min(stCap(f),f.a[q]+v));gainXP(G,f,l>1?40:20);f.fatigue=clamp(f.fatigue+6,0,100);});
  if(k==="rgspa"){const l=G.fac.rg_north||1;R.forEach(f=>{f.fatigue=l>1?0:clamp(f.fatigue-30,0,100);f.morale=clamp(f.morale+(l>1?10:6),0,100);});return l>1?"泡到手指起皱，全队疲劳全消":"药草香飘满屋，疲劳 −30";}
  if(k==="rgkorat"){const l=G.fac.rg_isan||1;two("punch","power",l);return l>1?"水牛皮沙袋比看上去更沉。全员拳法与力量 +0.15，本周比赛命中 +3.5%":"水牛皮沙袋比看上去更沉。全员拳法与力量 +0.1，本周比赛命中 +2%";}
  if(k==="rgshow"){const l=G.fac.rg_central||1;G.cash+=l>1?12000:6000;G.rep+=l>1?3:2;R.forEach(f=>f.fatigue=clamp(f.fatigue+4,0,100));return l>1?"直播间门口挤满观众。获得 ฿12,000 · 名声 +3":"首次直播没人被电线绊倒。获得 ฿6,000 · 名声 +2";}
  if(k==="rgsand"){const l=G.fac.rg_south||1;two("foot","stamina",l);return l>1?"在沙地上跑了十圈。全员步法与耐力 +0.15，本周比赛体力恢复 +50%":"在沙地上跑了十圈。全员步法与耐力 +0.1，本周比赛体力恢复 +30%";}
  return n;};}
ACT_GRP.find(g=>g[0]==="train")[3].push("rgkorat","rgsand");ACT_GRP.find(g=>g[0]==="care")[3].push("rgspa");ACT_GRP.find(g=>g[0]==="fame")[3].push("rgshow");Object.assign(ACT_FIX.rest,{rgspa:30});Object.assign(ACT_FIX.money,{rgshow:6000});
Object.assign(AB,{rgspa:{bg:"bg_camp_buatasao",ac:"#f0a860",mo:"moon",ly:"trio",rw:"idle",pr:[["p_herb",.84,.8,.23,"b"],["p_herb",.15,.82,.19,"b"]],fx:"steam"},rgkorat:{bg:"bg_night_isan",ac:"#ff7a3a",mo:"burst",ly:"trio",rw:"punch",pr:[],fx:"star"},
 rgshow:{bg:"bg_tvstudio",ac:"#ff4ad0",mo:"rays",ly:"pair",rw:"knee",pr:[["p_cam",.14,.78,.26,"b"],["p_mic",.86,.6,.18,"w"]],fx:"flash"},rgsand:{bg:"bg_pier_south",ac:"#4ac8e8",mo:"sun",ly:"run",rw:"walk",pr:[],fx:"speed"}});
Object.assign(AS,{rgspa:[60,65,"T","plk","0...2...4...5.4.2...0...7...5...","0.......","gong"],rgkorat:[132,57,"m","reed","0.3.5.3.0.3.5.7.5.3.0...7.5.3.0.","0.0.0.0.","klong"],rgshow:[130,67,"J","blip","4.4.7.4.9.7.4.2.4.4.7.9.7.4.2...","0.4.5.4.","house"],rgsand:[146,62,"D","mal","0.2.4.5.7.5.4.2.0.2.4.7.9.7.5.4.","0.0.5.4.","dash"]});
{const C={rgspa:"拜布的药草锅咕嘟作响，满屋都是香茅味",rgkorat:"水牛皮沙袋慢慢荡开，又更猛地荡回来",rgshow:"三、二……红灯亮起，拳赛直播开始",rgsand:"沙子软得陷脚，跑十米像跑一百米"};Object.assign(AB_CAP,C);for(const k in C)if(!CFX[k])CFX[k]={bg:"gym",cap:C[k]};}
/* v1.91.593 (Man, 30 Dec: "okay" to the simulated numbers): by the time a region's four belts are home most of the girls sit at the 20 ceiling, so +0.1 alone did next to nothing.
   Whoever fights in the week the activity was done gets a hand in the ring too; the next week it is gone (campUsed is cleared). One activity a week, so the two never add up.
   Measured against the four champions, 5 rounds, 10,000 bouts each, even pairs: 49% → Korat 52/54, Andaman 51/52; with a trained corner team 62% → 66 and 64. */
const RGF_FX={rgkorat:["rg_isan",[.02,.035],["命中 +2%","命中 +3.5%"]],rgsand:["rg_south",[.3,.5],["回合间体力恢复 +30%","回合间体力恢复 +50%"]]};
const rgfOn=(G,b)=>{const X=G&&!G.demo&&RGF_FX[G.campUsed],f=X&&b&&!b.ev&&G.F[b.a],l=X?(G.fac||{})[X[0]]||0:0;return f&&f.camp==="player"&&l?{k:X[0],v:X[1][Math.min(2,l)-1],t:X[2][Math.min(2,l)-1]}:null;};
const rgfPre=b=>{const q=rgfOn(G,b);return q?`<b class="goldt">${FACILITIES[q.k].name}</b> ${q.t} · `:"";};
{const _cw=crewApply;crewApply=function(G,S,b){const r=_cw.apply(this,arguments),q=S&&rgfOn(G,b);if(q){if(q.k==="rg_isan")S.prep=(S.prep||0)+q.v;else S.crewRub=(S.crewRub||0)+q.v;}return r;};}
