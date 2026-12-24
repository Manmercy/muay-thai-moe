// ================= v1.90 (hidden) ศึกชิงเจ้าสี่ภาค — regional chapter core =================
/* Ships as its own file (region.js, bundled with road.js) and loads only once the chapter opens, so players in years 1–5 never download it.
   Round 1: the invitation, the four regions, planning a trip (calendar + cost + whole camp away), the provincial belt bouts.
   Later rounds: the drive scene, the champion series, minigame duels, the story, the Naka League finale. Spec: claude/regional-chapter.md */

/* v1.91.166 (Man): the walk to the ring rotates instead of one line every trip */
const RG_TO_RING=["拳场的爪哇笛声传到饭店门口，大家抓起包包，出发前往拳场",
  "两辆三轮车停在饭店前等着，司机大喊：“是拳馆的吧？去拳场的上车”",
  "丹师傅一间一间敲门：“时间到了”，全馆排成一列走下饭店楼梯上车",
  "拳场喇叭的播报声随风传来，大家安静下来，然后一起出发"];
const RG={
 north:{name:"北部",champ:"拜布",nick:"兰纳的藏刺莲花",col:"#e86fa0",prov:["chiangrai","nan","uttaradit","lampang"],fin:"chiangmai",tilt:{elbow:2.5,counter:2}},
 isan:{name:"东北部（伊森）",champ:"塔婷",nick:"伊善第一红宝石",col:"#d23246",prov:["udon","khonkaen","buriram","ubon"],fin:"korat",tilt:{kick:2.5,foot:1.5}},
 central:{name:"中部",champ:"艾丽西亚",nick:"泰拳公主",col:"#2f62c8",prov:["lopburi","suphan","phetchaburi","chanthaburi"],fin:"ayutthaya",tilt:{punch:2.5,clinch:1.5}},
 south:{name:"南部",champ:"查芭",nick:"南方扬尘拳",col:"#1f9a7a",prov:["chumphon","surat","nakhonsi","songkhla"],fin:"phuket",tilt:{speed:2,foot:1.5,punch:1}}};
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
const RG_PSP={chiangrai:["白庙之肘","elbow",{dmg:{elbow:.10}}],nan:["难府龙舟膝","knee",{dmg:{knee:.10}}],uttaradit:["披猜断刀肘","elbow",{dmg:{elbow:.08},ctr:.02}],lampang:["南邦铁马蹬","kick",{dmg:{kick:.08},hit:{kick:.02}}],
 udon:["红莲盛开踢","kick",{dmg:{kick:.10}}],khonkaen:["孔敬织绸膝","knee",{dmg:{knee:.08},regen:.06}],buriram:["帕侬蓝闪电拳","punch",{dmg:{punch:.10}}],ubon:["守夏节蜡烛肘","elbow",{dmg:{elbow:.08},hit:{elbow:.02}}],
 lopburi:["猴子骗人拳","punch",{dmg:{punch:.08},evade:.01}],suphan:["素攀古法踢","kick",{dmg:{kick:.10}}],phetchaburi:["佛丕皇宫山膝","knee",{dmg:{knee:.10}}],chanthaburi:["山竹壳拳","punch",{dmg:{punch:.08},clDef:1}],
 chumphon:["海鸥俯冲踢","kick",{dmg:{kick:.08},evade:.01}],surat:["敦萨牡蛎壳肘","elbow",{dmg:{elbow:.10}}],nakhonsi:["皮影戏拳","punch",{dmg:{punch:.10}}],songkhla:["萨米拉美人鱼踢","kick",{dmg:{kick:.08},regen:.06}]};
const RG_JOIN_LVDROP=5,RG_JOIN_STAT=.9;
const RG_SK_ADJ={north:.62,isan:.55,central:.03,south:.38}/* v1.91.291: was 1.75/.75/.72/.85 */,RG_SK_CUP={north:.015,isan:.03,central:.08,south:.065},RG_CH_SKLV=35; /* her tree grows with each cup (Lv.35→37), so the raw strength gives a little back per cup */ /* v1.91.45: champions now fight with a learned tree — their raw strength comes down by this much so the win rates stay where Man set them */
const RG_TRAIT2={baibua:{name:"心静如莲池",desc:"回合间体力恢复加快 10% · 血量低于 45% 时命中 +4%",fx:{regen:.1,clutch:.04}},
  tabtim:{name:"笑着打",desc:"出招消耗体力减少 6% · 士气对比赛的影响 +2%",fx:{staSave:.06,mor:.02}},
  alicia:{name:"镜头前",desc:"基础命中 +1.5% · 拳的得分 +10%",fx:{prep:.015,pts:{punch:.1}}},
  chaba:{name:"水下暗流",desc:"反击率 +4% · 反击威力 +12%",fx:{ctr:.04,ctrDmg:.12}}};
/* v1.91.247 (Man): a province champion is a cut above the ordinary rival camps — hotter special effects (faster, hit-stop, heat glow)
   and two light skills of her own: a home-ground combo with her signature weapon and a champion's guard (skill rank 1, so the v1.90 difficulty barely moves) */
const RG_PSK={punch:"地头蛇连环拳",kick:"地头蛇连环踢",knee:"地头蛇连环膝",elbow:"地头蛇连环肘"};
function rgDress(f){const P=f&&f.rg&&RG_PSP[f.rg];if(!P)return f;f.spl=[{w:P[1],def:P[0],npc:1,p:.45}];f.pfx=P[2];f.rgHot=1;
  f.nlsk=[{id:"pv_combo",name:RG_PSK[P[1]]||"地头蛇连招",k:"atk",w:P[1],r:1},{id:"pv_guard",name:"府冠军防守",k:"def",r:1}];return f;}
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
const RG_TIER={easy:{n:"普通",ic:"🌱",t:-.5,pay:1,dust:0,d:"对手变弱，适合想推进剧情的人"},mid:{n:"挑战",ic:"🔥",t:0,pay:1.25,dust:5,d:"四地区冠军赛的标准难度"},hard:{n:"大师",ic:"👑",t:.5,pay:1.5,dust:12,d:"对手变强，赢得的腰带会带有大师之星"}};
const rgTierOn=()=>typeof upgOn==="function"&&upgOn();
const rgTierK=G=>{if(!rgTierOn()||!G)return "mid";const t=G.wdiff||(G.region&&G.region.tier)||(typeof saWorldD==="function"?saWorldD(G):"mid");return RG_TIER[t]?t:"mid";};
const rgTierT=G=>rgTierOn()?RG_TIER[rgTierK(G)].t:0;
const rgTierPay=G=>rgTierOn()?RG_TIER[rgTierK(G)].pay:1;
const rgTierLock=G=>!!(G.region&&((G.region.champ&&Object.values(G.region.champ).some(c=>c&&c.state==="series"))||G.region.trip));
function rgTierHTML(G){if(!rgTierOn()||!G.region)return "";const k=rgTierK(G),lock=rgTierLock(G),nh=Object.keys(G.region.hardB||{}).length+Object.keys(G.region.hardC||{}).length;
  return `<section class="px card rg-tier"><div class="rg-tierh"><b>难度</b><small>${lock?"🔒 进行中的远征或冠军战结束后才能更改":"全游戏适用（也可在设置中更改） · 从下一个对手起生效"}</small></div>
   <div class="rg-tiers">${Object.entries(RG_TIER).map(([t,T])=>`<button class="rg-tb${t===k?" on":""}" data-act="rgtier" data-v="${t}" ${lock&&t!==k?"disabled":""} aria-pressed="${t===k}"><span>${T.ic}</span><b>${T.n}</b><small>${T.d}</small><em>金钱 ×${T.pay}${T.dust?` · ✦ +${T.dust}`:""}</em></button>`).join("")}</div>
   ${nh?`<p class="meta">👑 已在大师难度获胜 ${nh} 场赛事</p>`:""}</section>`;}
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
const RG_OPP={chiangrai:"高甘·梅赛馆",nan:"南蓬·难城之子",uttaradit:"通迪·断刀门",lampang:"铁马·马车之子",
 udon:"红莲·农汉",khonkaen:"迈考·春那博之子",buriram:"赛法·帕侬蓝",ubon:"天通·湄公河畔",
 lopburi:"卓通·佛塔馆",suphan:"美迈·邦巴马",phetchaburi:"莫耿·佛丕城",chanthaburi:"曼库·尖竹之子",
 chumphon:"南鸥·河口",surat:"南隆·敦萨",nakhonsi:"塔隆·洛坤馆",songkhla:"萨米拉·宋卡之子"};
/* v1.91.9: province champions lean to their region's style (Tha Sao elbows and speed · Korat heavy hands · Lopburi craft · Chaiya stance) — a lean, not a rule */
const RG_BSTY={north:{inside:3,footwork:3,counter:1,power:1,pressure:1},isan:{power:4,footwork:2,inside:1,pressure:1,counter:1},
 central:{counter:3,footwork:2,inside:2,power:1,pressure:1},south:{pressure:3,footwork:3,counter:1,power:1,inside:1}};
function rgBeltSty(r,id){const W=RG_BSTY[r],K=Object.keys(W),tot=K.reduce((a,k)=>a+W[k],0);let x=((stableHash(id+"|sty")>>>0)%1000)/1000*tot;for(const k of K){x-=W[k];if(x<0)return k;}return K[0];}
const RG_TRIP_GAP=2; /* v1.91.38 (Man): one trip every 2 weeks (was every week since v1.90.17) */
const RG_LAST_WK=50; /* trips run until week 50; the last two weeks of the year are the holidays */
const RG_CUP_PRIZE=50000;
const RG_TITLE={north:"北部冠军争夺战",isan:"伊善冠军争夺战",central:"中部冠军争夺战",south:"南部冠军争夺战"};
/* v1.90 round 3: each champion's series — perk, letters, lines before/after each bout, the cup ceremony and the private cup night.
   Draft dialogue (dialects to be checked: คำเมือง by Man, อีสาน/ใต้ by native speakers) — the full regional scripts come in rounds 6–9. */
const RG_CH={
 north:{ring:"north",venue:"兰纳寺拳场 清迈",pair:"kati",nightBg:"doisuthep",
  perk:{name:"藏刺莲花",desc:"反击率 +5% · 肘威力 +12%",fx:{ctr:.05,dmg:{elbow:.12}}},
  letter:"诗里猜拳馆经理 您好\n\n我是拜布，听说经理的拳馆已经集齐北部四个府的腰带了，恭喜您。\n\n清迈的兰纳寺拳场在等着您，冠军争夺战打三场，先赢两场的人拿奖杯，请经理只选一位拳手，跟我打完三场哦。\n\n可在“比赛前 › 四地区冠军赛”选择\n\n拜布 · 莲花他绍拳馆",
  again:"经理 您好\n\n我还在清迈等着哦，诗里猜拳馆准备好了，随时可以再派拳手来，这次选原来的人或新的人都可以。\n\n我也会一边练习一边等的。\n\n拜布",
  wait:"没关系，我可以等，先好好照顾拳手哦 — 拜布",
 pre:[n=>`${n}……很高兴能跟你打，我不会手下留情哦，他绍的手肘从来不对谁留情`,n=>`这一场我会反击得更重，小心背后的手肘哦`,n=>`最后一场了……“比他绍的风还快”，我会打得对得起这句话，我背着莲花他绍拳馆的名字，不能输`],
  sty:["inside","counter","footwork"], /* v1.91.9 (Man): each bout has its own style, hinted in the line before it */
  reply:"来吧，我准备好了",pairLine:"都是他绍派呢……不过今天请让我赢吧",
 win:["谢谢你跟我打，下一场我等你哦","还没结束，我已经知道该改哪里了","…"],
 lose:["你真的很厉害，我有点大意了，下一场见","我的手肘完全被看穿了……最后一场我不会轻易让步","…"],
  lost:(G,J)=>[{n:"baibua",f:"happy",l:"fight",t:"奖杯还在清迈呢……不过能跟诗里猜拳馆打，我好开心"},{n:"baibua",f:"flustered",l:"fight",t:"经理准备好了就写信告诉我，我会等的"},{n:"nar",t:"拜布下台前向大家合掌行礼，然后又回头看了经理一眼"}],
  cup:(G,J)=>{const me=G.F[G.region.champ.north.fid],top=rgTopGirl(G);return [
   {n:"nar",t:`最后一回合铃声响起，裁判举起手来，${me.name} 北部冠军争夺战以 ${J.w}-${J.l}`},
   {n:"npc",who:"主持人",img:"gala_mc_hype",t:`各位观众！四地区冠军赛，北部冠军奖杯属于…… ${me.name}，来自诗里猜拳馆！`},
   {n:"nar",t:"格立先生走上擂台中央颁发金奖杯，几百盏天灯同时升上天空"},
   {n:"baibua",f:"happy",l:"fight",t:"恭喜你……经理，今晚我有个地方想带你去……如果你不介意的话"},
   {n:"baibua",f:"flustered",l:"fight",t:"我有件事想说……呃，没什么，以后再说也行"},
   ...(top?[{n:top.id,f:"pout",l:"fight",t:rgJeal(top.id,"拜布")}]:[]),
   {n:"coach",t:"拳馆第一座地区级的奖杯……爷爷一定在笑着"}];},
  night:(G,T)=>[
   {n:"nar",t:"早上五点，拜布骑着旧机车在饭店门口等着，趁天还没亮骑上素贴山"},
   {n:"baibua",f:"happy",l:"casual",t:"这里是我的老地方，爸爸还能教拳的时候，每年新年都带我来看雾"},
   {n:"nar",t:"寒风从山谷吹上来，拜布摊开一小条提花筒裙，分一半给经理披在肩上"},
   {n:"baibua",f:"sad",l:"casual",t:"爸爸膝盖受伤，不教拳已经两年了，最近隔壁的金龙度假村派人来，要买下整块地，拳馆和妈妈的水疗馆全都要"},
   {n:"baibua",f:"sad",l:"casual",t:"我们不卖，他们就每个星期雇流氓来按摩店门口闹……我不敢跟爸爸说，怕他膝盖还没好就跑去跟人打"},
   {n:"nar",t:"拜布沉默下来，山谷下，清迈市区的灯一盏一盏慢慢熄灭",choice:[
     {t:"“拳馆可以站在一起，我们拳馆当然会帮忙”",fx:G2=>{rgMeet(G2,"baibua",3);},then:[{n:"baibua",f:"happy",l:"casual",t:"……诗里猜拳馆真的是大家互相帮忙，我好羡慕"}]},
     {t:"“不用一个人扛着也没关系哦”",fx:G2=>{rgMeet(G2,"baibua",4);},then:[{n:"baibua",f:"flustered",l:"casual",t:"……经理这样说，我都不知道脸要往哪里摆了"}]}]},
   {n:"nar",t:"太阳从云海上探出头，拜布非常小声地喃喃说了什么"},
   {n:"baibua",f:"flustered",l:"casual",t:G.player.gender==="f"?"……姐":"……哥"},
   {n:"baibua",f:"flustered",l:"casual",t:"啊！不是，我什么都没说！我们下山吧，等一下大家醒来会找人"},
   {n:"nar",t:"下山的路上，拜布骑得比上山时慢了将近一倍"}]},
 isan:{ring:"northeast",venue:"披迈石宫拳场 呵叻",pair:"ploy",nightBg:"mekong",
  perk:{name:"控制距离的踢法",desc:"踢命中 +4% · 闪避 +1%",fx:{hit:{kick:.04},evade:.01}},
  letter:"给诗里猜拳馆经理\n\n太强了！伊善四个府的腰带都集齐了耶，塔婷从第一个府就一直在等着看了\n\n来呵叻的披迈石宫拳场抢奖杯吧，打三场，先赢两场的拿走奖杯，只派一个拳手来打到底哦，不要换来换去\n\n可在“比赛前 › 四地区冠军赛”选择\n\n塔婷 · 披迈重拳拳馆（可是我用踢的，哈哈）",
  again:"经理！\n\n奖杯还在呵叻哦，塔婷哪里都没去，准备好了就再派拳手来，老面孔新面孔都行\n\n不要客气，来吧！\n\n塔婷",
  wait:"没关系，塔婷可以等，谁受伤了就先休息 — 塔婷",
 pre:[n=>`${n}！来吧，塔婷等很久了，呵叻式的踢腿，没有人见识过呢，哈哈`,n=>`这一场塔婷要认真了，小心飞踢哦`,n=>`最后一场了……爸爸从来没来看过塔婷比赛，今天塔婷要用古式的呵叻甩踢，转胯跟爸爸那记水牛摆拳一模一样，让爸爸看到，塔婷的踢腿也是从我们家的重拳来的`],
  sty:["footwork","footwork","power"],
  reply:"我也不会让步",pairLine:"离家很久的呵叻人，拳头还是不是正宗的，你自己看看吧",
 win:["哈哈，超强！不过第一场是塔婷的！","再一场，塔婷要把奖杯留在呵叻","…"],
 lose:["哎哟，好痛！真的很强耶，下一场塔婷要讨回来","哈哈……笑不出来了，最后一场见","…"],
  lost:(G,J)=>[{n:"tabtim",f:"happy",l:"fight",t:"哈哈，奖杯还在呵叻呢！可是诗里猜拳馆真的很猛，塔婷全身都在痛"},{n:"tabtim",f:"flustered",l:"fight",t:"再来哦！塔婷会等，肯定会想你们的，先跟你说，哈哈"},{n:"nar",t:"塔婷挥手道别的声音大到主持人得把麦克风移开"}],
  cup:(G,J)=>{const me=G.F[G.region.champ.isan.fid],top=rgTopGirl(G);return [
   {n:"nar",t:`最后一回合铃声响起，裁判举起手来，${me.name} 伊善冠军争夺战以 ${J.w}-${J.l}`},
   {n:"npc",who:"主持人",img:"gala_mc_hype",t:`各位观众！伊善冠军奖杯属于…… ${me.name}，来自诗里猜拳馆！`},
   {n:"nar",t:"塔婷跑过来，在全场面前抱住经理，抱得紧到格立先生只好捧着奖杯等着"},
   {n:"tabtim",f:"happy",l:"fight",t:"输了就输了！不过让我抱一下讨回来，哈哈……再一下下"},
   {n:"nar",t:"后方观众席后面，一个肤色黝黑的中年男人静静站着，对塔婷点了一次头，然后走了出去"},
   {n:"tabtim",f:"flustered",l:"fight",t:"……爸爸？爸爸来看了吗……"},
   ...(top?[{n:top.id,f:"pout",l:"fight",t:rgJeal(top.id,"塔婷")}]:[])]},
  night:(G,T)=>[
   {n:"nar",t:"那晚，蒙河畔的火箭节还没散，塔婷带经理避开人群走到码头"},
   {n:"tabtim",f:"happy",l:"casual",t:"塔婷从小就坐在这里，看火箭升空，想着有一天要踢得那么高"},
   {n:"nar",t:"最后一支火箭冲上天空，塔婷安静下来，是认识以来第一次"},
   {n:"tabtim",f:"sad",l:"casual",t:"塔婷寄钱供三个弟弟妹妹念书……可是爸爸从来不承认，踢腿也可以是呵叻拳"},
   {n:"tabtim",f:"sad",l:"casual",t:"今天爸爸来看了……塔婷在爸爸面前输了，可是爸爸第一次点了头",choice:[
     {t:"“爸爸看到了，你的踢腿是真正的呵叻拳”",fx:G2=>{rgMeet(G2,"tabtim",4);},then:[{n:"tabtim",f:"flustered",l:"casual",t:"……不要讲这么好听的话啦，塔婷要哭了"}]},
     {t:"“你踢得已经比火箭还高了”",fx:G2=>{rgMeet(G2,"tabtim",3);},then:[{n:"tabtim",f:"happy",l:"casual",t:"哈哈，胡说！……不过谢啦"}]}]},
   {n:"nar",t:"塔婷静静把头靠在经理肩上，直到火箭的烟从天空散去"},
   {n:"tabtim",f:"flustered",l:"casual",t:"……不准跟别人说塔婷会安静，形象都毁了"}]},
 central:{ring:"central",venue:"河畔拳场 大城",pair:"rin",nightBg:"boat",
  perk:{name:"公主之拳",desc:"拳威力 +12% · 近身防守提升",fx:{dmg:{punch:.12},clDef:1}},
  letter:"Dear 诗里猜拳馆经理\n\n中部四条腰带都集齐了呢，恭喜，每场直播我都看了……不是特地看的，是它自己出现在动态上\n\n冠军争夺战在大城的河畔拳场，三场赢两场，整个系列请只派一位拳手来，我不喜欢故事中途换对手\n\n可在“比赛前 › 四地区冠军赛”选择\n\n艾丽西亚 · 华富里哈努曼拳馆",
  again:"经理\n\n奖杯还在我这里哦，不过我们那场的影片点阅还在涨，观众想看 rematch\n\n准备好了随时派拳手来，我可以等……不是因为你才等的哦\n\n艾丽西亚",
  wait:"没关系，拳手的健康比内容重要 — 艾丽西亚",
 pre:[n=>`${n}是吧，幸会，镜头在拍哦，请打得对得起所有正在看的人`,n=>`这一场不是表演了，我会等你先进来，再用专门为你练的拳反击`,n=>`决胜局……我会主动打到你面前，先说清楚，我不是靠脸红的`],
  sty:["footwork","counter","inside"],
  reply:"我是来打拳的，不是来上镜的",pairLine:"你的出拳数据我全读过了，每一个百分点",
 win:["谢谢，这支影片点阅应该会暴涨……不过下一场先别放弃哦","再一场，奖杯就继续留在华富里","…"],
 lose:["……好，我承认，你真的很强，不过别误会，我还没结束","这支影片我不会删，留着看自己哪里失误，最后一场见","…"],
  lost:(G,J)=>[{n:"alicia",f:"happy",l:"fight",t:"奖杯还是我的，谢谢你们让今晚的内容成为今年最棒的"},{n:"alicia",f:"flustered",l:"fight",t:"……不对，不是内容的事，我是真的还想跟你们拳馆打"},{n:"nar",t:"艾丽西亚下台前关掉了镜头，这是那晚第一次"}],
  cup:(G,J)=>{const me=G.F[G.region.champ.central.fid],top=rgTopGirl(G);return [
   {n:"nar",t:`最后一回合铃声响起，裁判举起手来，${me.name} 中部冠军争夺战以 ${J.w}-${J.l}`},
   {n:"npc",who:"主持人",img:"gala_mc_hype",t:`各位观众！中部冠军奖杯属于…… ${me.name}，来自诗里猜拳馆！`},
   {n:"nar",t:"闪光灯蜂拥而来，格立先生对着镜头微笑，递出奖杯，艾丽西亚穿过摄影师，停在经理面前"},
   {n:"alicia",f:"happy",l:"fight",t:"恭喜你……还有，我还没跟任何人签约哦"},
   {n:"alicia",f:"flustered",l:"fight",t:"……懂了吗，不用现在回答"},
   ...(top?[{n:top.id,f:"pout",l:"fight",t:rgJeal(top.id,"艾丽西亚")}]:[])]},
  night:(G,T)=>[
   {n:"nar",t:"那天傍晚，艾丽西亚租了一艘小船，没有工作人员，没有摄影师"},
   {n:"alicia",f:"happy",l:"casual",t:"绕着古城岛一圈，没有人拍，没有人直播……我从第一场就订好了，万一输了，才有地方哭"},
   {n:"nar",t:"船经过打着金色灯光的柴瓦塔那兰寺，艾丽西亚拿出手机，在经理面前把直播App删掉"},
   {n:"alicia",f:"sad",l:"casual",t:"今晚不是内容……大家都以为我是靠脸红的，赞助商也这样想，那伽联赛第一个送合约来的人，就是我"},
   {n:"alicia",f:"sad",l:"casual",t:"我差点就签了，要不是遇到一间不靠任何镜头就能赢我的拳馆",choice:[
     {t:"“你是靠拳头赢来的，不是靠脸”",fx:G2=>{rgMeet(G2,"alicia",3);},then:[{n:"alicia",f:"happy",l:"casual",t:"……可以再说一次吗，我没有录音"}]},
     {t:"“今晚没有镜头，那就只当艾丽西亚吧”",fx:G2=>{rgMeet(G2,"alicia",4);},then:[{n:"alicia",f:"flustered",l:"casual",t:"……那正是我最怕的，不过今晚可以"}]}]},
   {n:"nar",t:"萤火虫绕着船头飞，直到船靠岸，艾丽西亚都没有再说话"},
   {n:"alicia",f:"flustered",l:"casual",t:"别误会哦，明天早上我就把App装回来……可能会晚一点点"}]},
 south:{ring:"south",venue:"老城拳场 普吉",pair:"mali",nightBg:"andaman",
  perk:{name:"平浪风暴",desc:"闪避 +2% · 回合间体力恢复加快 12%",fx:{evade:.02,regen:.12}},
  letter:"给诗里猜拳馆经理\n\n南部腰带四条都齐了\n\n来普吉，打三场，赢两场拿奖杯，派一个人来\n\n在“比赛前 › 四地区冠军赛”选\n\n查芭\n\nP.S. 帮我跟茉莉说……没什么",
  again:"经理\n\n奖杯还在普吉\n\n准备好就来\n\n查芭",
  wait:"可以等 — 查芭",
 pre:[n=>`…${n} 先过来`,n=>`这场不闪了`,n=>`最后一场，让你看“迪猜也式”，谁都不退`],
  sty:["counter","pressure","footwork"],
  reply:"……我也不退",pairLine:"查芭姐……这次茉莉不会哭了哦",
 win:["……打得好","再一场","…"],
 lose:["……不错","……最后一场","…"],
  lost:(G,J)=>[{n:"chaba",f:"happy",l:"fight",t:"……奖杯，在这"},{n:"chaba",f:"flustered",l:"fight",t:"可以再来……希望你来"},{n:"nar",t:"查芭只说了这些就走下擂台，全馆的人面面相觑"}],
  cup:(G,J)=>{const me=G.F[G.region.champ.south.fid],top=rgTopGirl(G);return [
   {n:"nar",t:`最后一回合铃声响起，裁判举起手来，${me.name} 南部冠军争夺战以 ${J.w}-${J.l}`},
   {n:"npc",who:"主持人",img:"gala_mc_hype",t:`各位观众！南部冠军奖杯属于…… ${me.name}，来自诗里猜拳馆！`},
   {n:"nar",t:"擂台边，一位坐轮椅的青年慢慢鼓掌，查芭先走向他，然后才走回来找经理"},
   {n:"nar",t:"查芭紧紧握住经理的手，什么都没说，就这样走开，手却没放，害得经理跟着走了三步"},
   {n:"chaba",f:"flustered",l:"fight",t:"……哥哥，想认识你"},
   ...(top?[{n:top.id,f:"pout",l:"fight",t:rgJeal(top.id,"查芭")}]:[])]},
  night:(G,T)=>[
   {n:"nar",t:"那晚查芭骑着边车机车，载经理到没有观光客的海滩，刚好是满月"},
   {n:"chaba",f:"happy",l:"casual",t:"……这里，小时候，哥哥带我来沙滩练跑"},
   {n:"chaba",f:"sad",l:"casual",t:"船翻了，哥哥的腿伤了，没办法再打，查芭替他打，然后那伽拿哥哥的事去做广告，一句都没问"},
   {n:"nar",t:"查芭把贝壳往海里丢得好远，海浪又把它冲回两人脚边",choice:[
     {t:"“你哥哥一定很以你为傲”",fx:G2=>{rgMeet(G2,"chaba",3);},then:[{n:"chaba",f:"happy",l:"casual",t:"……哥哥也这样说"}]},
     {t:"默默坐到旁边",fx:G2=>{rgMeet(G2,"chaba",4);},then:[{n:"nar",t:"查芭也跟着坐下，肩膀轻轻碰在一起，谁都没有移开"}]}]},
   {n:"chaba",f:"flustered",l:"casual",t:"……可以再待一天吗……好不好"},
   {n:"nar",t:"话一说完，查芭立刻把脸转向大海，可是月光下看得见她的耳朵红了"}]}};
/* the camp girl closest to you (bond 40+) — she reacts when a champion gets near */
function rgTopGirl(G){const TP=G.region&&G.region.trip&&G.region.trip.party,L=CANON_IDS.map(id=>G.F[id]).filter(f=>f&&f.camp==="player"&&(f.bond||0)>=40&&(!TP||TP.includes(f.id))).sort((a,b)=>(b.bond||0)-(a.bond||0));return L[0]||null;}
function rgJeal(id,champ){const L={kati:`经理…… ${champ}是不是站得太近了，我只是注意到而已`,mali:`茉莉也想要经理站近一点嘛～……开玩笑的（不是开玩笑）`,
  rin:`刚才，经理跟${champ}之间的距离，比整晚的平均还短，只是数据而已`,ploy:`笑成那样是怎样……没有，我什么都没说`,fah:`喂！ ${champ}！经理是诗里猜拳馆的！……我是说，拳馆的经理啦！`};return L[id]||"…";}
function rgMeet(G,cid,v){const R=G.region,m=R.meet;m[cid]=(m[cid]||0)+v;if(v>0&&R.joined&&R.joined[cid]&&G.F[cid])add(G,cid,"bond",v);rgTouch(G,cid);(R.meetPk=R.meetPk||{})[cid]=Math.max(R.meetPk[cid]||0,m[cid]);}
/* v1.90: any real contact with a champion (a trip to her region, a bout, a visit, a duel, a night out) resets her "haven't seen you" clock */
function rgTouch(G,cid){const R=G.region;if(!R)return;(R.meetT=R.meetT||{})[cid]=gameWeek(G);if(R.miss)delete R.miss[cid];}
/* three weeks apart: she writes · four or more: the bond fades a little each week (outside-camp rate), never below the level she reached */
const RG_MISS={
 north:"经理\n\n清迈最近变冷了，每天早上都起雾……我没有什么要说的，只是有点想念诗里猜拳馆\n\n明明住在同一座城市，有空就来我们拳馆走走嘛\n— 拜布",
 isan:"经理！\n\n跑去哪里了啊，塔婷每天都看你们拳馆的直播，可是都没看到你出镜\n\n想你们哦（是想拳馆啦，不是想你，哈哈）\n— 塔婷",
 central:"Hi,\n\n你们拳馆影片的点阅掉了一点，我帮你查过了，不是特地看的，刚好滑到而已\n\n有什么进展的话……也可以跟我说一声\n— 艾丽西亚",
 south:"……最近浪大\n\n没什么\n\n— 查芭"};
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
  baibua:[{img:"baibua_special",w:"elbow",def:"莲开反肘",when:(e,hp)=>(e.ev==="hit"||e.ev==="counter")&&e.w==="elbow"&&(e.crit||e.ev==="counter"||hp<45),npc:1,p:.7}],
  tabtim:[{img:"tabtim_special",w:"kick",def:"红宝石飞踢",when:(e,hp)=>e.ev==="hit"&&e.w==="kick"&&(e.crit||hp<45),npc:1,p:.7}],
  alicia:[{img:"alicia_special",w:"punch",def:"公主上勾拳",when:(e,hp)=>(e.ev==="hit"||e.ev==="counter")&&e.w==="punch"&&(e.crit||hp<45),npc:1,p:.7}],
  chaba:[{img:"chaba_special",w:"punch",def:"平浪风暴拳",when:(e,hp)=>e.ev==="hit"&&e.w==="punch"&&(e.crit||hp<50),npc:1,p:.6}]});
/* v1.91.43 (Man): every champion has her own hot-form title once she fights for Sirichai */
if(typeof HOT_TITLES!=="undefined")Object.assign(HOT_TITLES,{
  baibua:{name:"风暴中的大莲花",desc:"反击更频繁，闪避略微提升",ctr:.06,ev:.012},
  tabtim:{name:"伊善烈焰红宝石",desc:"出招更重，开场血量增加",dmg:.07,hp:8},
  alicia:{name:"王座上的公主",desc:"命中提升，出招略微变重",prep:.02,dmg:.05},
  chaba:{name:"不停歇的风暴",desc:"闪避提升，反击略微更频繁",ev:.025,ctr:.03}});


/* ---------- round 4: the champion visits the camp between bout 1 and bout 2 — a minigame duel, best of 3 ---------- */
const DUEL_CFG={
 north:{game:"bag",dk:"hard",bars:5,partner:"kati",label:"跟着手鼓踢沙包（困难）",target:[.74,.78,.82],unit:"准确度"},
 isan:{game:"somtam",dk:"normal",bars:5,partner:"ploy",label:"舂凉拌木瓜",target:[.76,.8,.84],unit:"准确度"},
 central:{game:"live",partner:"rin",label:"30 秒带货直播",target:[9.7,11.75,13.8],unit:"销售额"},
 south:{game:"run",partner:"mali",label:"100 米赛跑",pace:[6.5,6.9,7.3],unit:"时间"}};
const DUEL_TALK={
 north:{intro:"请帮我打手鼓哦……每个音符我都能跟着节奏踢",rw:"好厉害哦……经理选的拳手真的很强",rl:"对不起，我不小心认真起来了",
  win:"我输了……不过这是我上场以来最好玩的一次",lose:"我赢了……再来讨回去哦，我会等的"},
 isan:{intro:"跟伊善人比舂木瓜？真有胆！塔婷这件事绝对不认输哦",rw:"喂！怎么可能舂得比塔婷还好吃！",rl:"哈哈，凉拌木瓜是塔婷的地盘",
  win:"哈哈哈，塔婷舂木瓜输给诗里猜拳馆了！不要跟我妈说哦……可以要个安慰奖吗",lose:"塔婷赢了！今晚塔婷亲自舂给全馆吃"},
 central:{intro:"要不要比直播，一人三十秒，卖得多的赢……我不会手下留情哦",rw:"……我怎么会输给小拳馆的销售额啊",rl:"专业的就是要这样",
  win:"好，我承认，你们拳馆真的很懂观众……别误会，我不是在夸",lose:"我赢了，不过你们的直播比我想的还好看"},
 south:{intro:"……跑，一百米",rw:"……快",rl:"…",
  win:"……输了……痛快",lose:"……还不够，茉莉"}};
const RG_VISIT={
 north:G=>[{n:"nar",t:"拜布一大早来到拳馆，提着一篮粽叶糯米糕送给大家"},{n:"baibua",f:"happy",l:"casual",t:"我来看看第一场赢了我的拳馆是什么样子……这间拳馆大家都互相帮忙呢"},
  ...(G.F.kati&&G.F.kati.camp==="player"?[{n:"kati",f:"happy",l:"train",with:"baibua",t:"都是他绍派，要不要一起练习"},{n:"nar",t:"整个早上，卡蒂和拜布一起练肘击，一个反击，一个闪躲，直到丹师傅大喊休息"}]:[]),
  {n:"nar",t:"中午，拜布坐着看全馆一起搬饭锅、洗拳套、晒手带，然后安静了很久"},
  {n:"baibua",f:"sad",l:"casual",t:"……在我的拳馆，这些事都是我一个人做"},{n:"baibua",f:"flustered",l:"casual",t:DUEL_TALK.north.intro}],
 isan:G=>[{n:"nar",t:"从巷口就传来机车声，塔婷还没停车就在挥手"},{n:"tabtim",f:"happy",l:"casual",t:"来拜访啦！就是这间拳馆，第一场把塔婷踢得头昏眼花，哈哈"},
  ...(G.F.ploy&&G.F.ploy.camp==="player"?[{n:"ploy",f:"pout",l:"casual",with:"tabtim",t:"干嘛这么早来……不是要赶你走哦"},
   {n:"nar",t:"塔婷向珀洛伊挑战打沙包，一人一百拳，输了十七拳，笑声传遍全馆"}]:[]),
  {n:"nar",t:"吃饭休息时，塔婷笑话讲个不停，直到有句话没想清楚就溜了出来"},
  {n:"tabtim",f:"sad",l:"casual",t:"……塔婷家里从来没有人来看过塔婷比赛，一次都没有，哈哈……咦，怎么大家都安静了"},{n:"tabtim",f:"happy",l:"casual",t:DUEL_TALK.isan.intro}],
 central:G=>[{n:"nar",t:"白色厢型车停在拳馆门口，艾丽西亚自己下车，戴着墨镜和鸭舌帽"},{n:"alicia",f:"happy",l:"casual",t:"赞助商团队跟拍我一整个星期，让我在这里躲一天……不是特别来找谁的哦"},
  ...(G.F.rin&&G.F.rin.camp==="player"?[{n:"rin",f:"happy",l:"casual",with:"alicia",t:"第一场的影片点阅涨了 340%，我有图表"}]:[]),
  {n:"nar",t:"艾丽西亚说是来拍“小拳馆的一天”，可是一整天都没开过镜头，坐着跟大家一起折手带直到傍晚"},
  {n:"alicia",f:"sad",l:"casual",t:"……这里没有人要我笑，好奇怪哦"},{n:"alicia",f:"flustered",l:"casual",t:DUEL_TALK.central.intro}],
 south:G=>[{n:"nar",t:"查芭没跟任何人说就来到拳馆，等有人看见时，她已经修好半排后面的围篱了"},{n:"chaba",f:"happy",l:"casual",t:"……围篱会晃"},
  ...(G.F.mali&&G.F.mali.camp==="player"?[{n:"mali",f:"happy",l:"casual",with:"chaba",t:"查芭姐！怎么来也不跟茉莉说～茉莉就可以准备点心了"}]:[]),
  {n:"nar",t:(G.pets||[]).length?"午休时，大家看见查芭静静摸着拳馆的宠物，摸到它在腿上睡着，查芭半小时都没有动一下腿":"午休时，大家看见查芭偷偷分饭给拳馆门口的麻雀，发现有人看到后，立刻摆出若无其事的脸"},
  {n:"chaba",f:"flustered",l:"casual",t:"……不是喜欢，它自己来的"},{n:"chaba",f:"flustered",l:"casual",t:DUEL_TALK.south.intro}]};
const DUEL={st:null,
  el(){return document.getElementById("minibag");},
  open(r,practice,after){const C=DUEL_CFG[r],F=bagFighters(G).filter(f=>C.game!=="live"||f.canon);if(!F.length){toast("没有可以对决的拳手");after&&after(null);return;}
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
      const f=G.F[S.id];if(f){f.morale=Math.min(100,(f.morale||0)+(won?5:2));out.push(`${esc(f.name)}回合 士气 +${won?5:2}`);}
      if(won){G.region.duelWon=G.region.duelWon||{};G.region.duelWon[cid]=(G.region.duelWon[cid]||0)+1;}}
    S.out=out;save();this.draw();AU.sfx&&AU.sfx(won?"level":"ui");},
  dots(){const S=this.st;return `<div class="duel-dots">${[0,1,2].map(i=>{const L=S.log[i];return `<i class="dd${L?(L.win?" w":" l"):""}"></i>`;}).join("")}</div>`;},
  fmt(v){const C=DUEL_CFG[this.st.r];return C.game==="live"?Math.floor(v)+" 件":C.game==="run"?v.toFixed(2)+" 秒":Math.round(v*100)+"%";},
  draw(){const S=this.st,el=this.el();if(!S||!el)return;const C=DUEL_CFG[S.r],T=DUEL_TALK[S.r],champ=RG[S.r].champ,me=G.F[S.id];
    const vs=`<div class="duel-vs"><div><img src="${faceSrc(S.id,"happy")}" alt=""><br><b>${esc(me.name)}</b></div><b class="goldt">${S.w} : ${S.l}</b><div><img src="${faceSrc(S.cid,"happy")}" alt=""><br><b>${esc(champ)}</b></div></div>`;
    if(S.phase==="intro"){const F=bagFighters(G).filter(f=>C.game!=="live"||f.canon),tg=this.target();
      el.innerHTML=`<div class="mbox px"><h2>对决${esc(champ)} · ${esc(C.label)}</h2>${this.dots()}${vs}
       <p class="meta center">第 ${S.round} / 3 回合 · 先赢 2 回合者获胜${tg!=null?` · ${esc(champ)}成绩 ${this.fmt(tg)} (${C.unit})`:""}</p>
       ${S.round===1?`<b class="meta">派谁对决</b><div class="mbpick">${F.map(x=>`<button class="mbf ${x.id===S.id?"on":""}" data-du="pick" data-v="${x.id}"><img src="${faceSrc(x.id,"happy")}" alt=""><small>${esc(x.name)}</small></button>`).join("")}</div>`:""}
       ${S.practice?`<p class="meta center">练习对决 · 没有奖励</p>`:""}
       <div class="mfoot roadbtns"><button class="btn" data-mb="close">认输</button><button class="btn primary" data-du="go">开始第 ${S.round} ▸</button></div></div>`;return;}
    if(S.phase==="round"){const L=S.log[S.log.length-1];
      el.innerHTML=`<div class="mbox px"><h2>${L.win?"这回合赢了！":"这回合输了"}</h2>${this.dots()}${vs}
       <p class="center">${esc(me.name)} <b>${this.fmt(L.score)}</b> · ${esc(champ)} <b>${this.fmt(L.tg)}</b></p>
       <p class="center"><i>${esc(champ)}: "${esc(L.win?T.rw:T.rl)}”</i></p>
       <div class="mfoot roadbtns"><button class="btn primary" data-du="next">继续 ▸</button></div></div>`;return;}
    if(S.phase==="end"){const won=S.w>=2;
      el.innerHTML=`<div class="mbox px"><h2>${won?`赢得对决 ${S.w}-${S.l}!`:`${esc(champ)}先赢 ${S.l}-${S.w}`}</h2>${this.dots()}${vs}
       <p class="center"><i>${esc(champ)}: "${esc(won?T.win:T.lose)}"</i></p>${S.out&&S.out.length?`<p class="center"><span class="rwl">${S.out.map(x=>`<span class="rwi">${x}</span>`).join("")}</span></p>`:""}
       <div class="mfoot roadbtns"><button class="btn primary" data-du="end">回拳馆</button></div></div>`;}}};

/* v1.90 round 5: the opening gala (the week after the invitation) and the story beat after the first cup — the green-gold contract */
/* v1.91.56 (Man): a rematch series gets its own lines — the champion remembers the last time, and each bout still hints at her style (bout 1 / bout 2 / the decider) */
const RG_PRE2={
 baibua:[[n=>`又来了呢……我很高兴你没放弃，我也每天早上多练手肘，尽管靠近一点`,n=>`${n}……上次的每一拳我都记得，今天我还是在肘击的距离等你`,
 n=>`我跟爸爸看上次的录影看了一整夜，爸爸叫我等肘的时候再站近一点`,n=>`这包糯米糕留给你打完吃哦……现在先吃手肘，靠过来吧`],
 [n=>`第二场了……上次我反击成功，这次也会，小心背后的手肘哦`,n=>`上次我反击慢了半拍，这次不会了`,n=>`你攻得越猛，我反击得越重哦`],
 [n=>`又是决胜局……我变快不是靠运气，从上次以来我每天早上都跑上山`,n=>`又跟诗里猜拳馆打决胜局了……我一点都不腻，不过我的腿会比以前快`,n=>`他绍的风吹得比上次更猛哦，要跟上来`]],
 tabtim:[[n=>`又来啦！塔婷一直在数哦，哈哈，塔婷的腿还是一样轻，先抓到再说吧`,n=>`${n}！塔婷好想你……不是不是，是想比赛，哈哈，今天塔婷要绕着擂台跑到你头晕`,
 n=>`村里的人问诗里猜拳馆什么时候再来，塔婷说就是今天，哈哈，轻快的腿准备好了`,n=>`弟弟还帮塔婷写了战术小抄，只写一个字：“跑”，哈哈`],
 [n=>`这一场塔婷跳得比上次还高一掌，小心头哦`,n=>`小心脚哦，塔婷要再一次从你头上跳过去`,n=>`新版红宝石飞踢，就是为了今天练的`],
 [n=>`又是最后一场了……这次塔婷不跑了，转足胯的呵叻甩踢，让爸爸再看一次`,n=>`爸爸又坐在第一排了……塔婷会像上次一样，站定甩踢给爸爸看`,n=>`这一场不跑了，只有甩踢，用爸爸教拳时的转胯方式`]],
 alicia:[[n=>`又回来啦，看直播的人都开始认得你了……我会像以前一样绕着你跳，跟上来吧`,n=>`${n}又来了……别误会，我不是看到你高兴，高兴的是镜头，今天也要跟上我哦`,
 n=>`团队已经把影片标题取好了，叫“雪耻战”……希望影片里赢的人是我，跟上我的脚步节奏吧`,n=>`从上次以来，我把脚步重新练过了，不准误会是因为你`],
 [n=>`这次也一样，我等，你进来，我反击……不过这次反击拳比以前快`,n=>`数据说你喜欢在第二拳之后进来，我就在那里等`,n=>`我会像以前一样站着等，你一进来就会挨反击`],
 [n=>`又是决胜局，我会像以前一样主动打到你面前，没有镜头拍得到`,n=>`决胜局没有表演，我自己过去找你`,n=>`镜头可以关了，这一场我会近身打到结束`]],
 chaba:[[n=>`……又来，好，先过来`,n=>`……还在这里等 ${n} 过来吧`,n=>`……过来，这次可以等得更久`,n=>`……哥哥说，加油……两个人都是`],
 [n=>`……不闪，跟以前一样，比以前重`,n=>`……往前，只有往前`,n=>`……不退`],
 [n=>`……迪猜也式，再一次，谁都不退`,n=>`……猜也，腿很快`,n=>`……在这一场结束`]],
 _nc:[[n=>`${n}又是你，我把上一场的录影重看到每个节奏都记住了`,n=>`又来了……好，我想赢一个不肯放弃的人`,n=>`整个地区都在谈诗里猜拳馆，我想在那些人面前再赢一次`],
 [n=>`又是第二场，这次我换了另一套战术`,n=>`你记得我的战术对吧，我已经换了`],
 [n=>`又是决胜局，谁练得比较多，今天就知道了`,n=>`又是最后一场，奖杯我不会轻易让给谁`]]};
/* after a rematch bout: the champion's line when she wins / loses it */
const RG_POST2={baibua:{win:["又一次呢……我很高兴能再见到你，不过奖杯还不能给","我的手肘还没忘记路……不过你差一点点就成功了哦"],lose:["……诗里猜拳馆这次把我看得比以前更透了","每次都变得更强，我得回去多练了"]},
 tabtim:{win:["哈哈，又是塔婷！不过这次比以前累多了","还不行哦！再来啊，塔婷喜欢跟这间拳馆打"],lose:["哎哟，这次比以前还痛！谁教你那样踢的！","哈哈……笑不出来了，塔婷一定讨回来"]},
 alicia:{win:["这支影片点阅会比上次高……因为我赢了，不是因为你","还不是属于你的日子，不过快了……我不是在夸哦"],lose:["……先关镜头，给我五分钟","你真的变强了……不准把这句话上传"]},
 chaba:{win:["……还没","……可以再来"],lose:["……变强了","……痛，好"]},
 _nc:{win:["我还守得住，不过这次比以前难"],lose:["你比上次强多了"]}};
/* your fighter, walking out for a rematch */
const RG_REPLY2={kati:"这次我看录影看到全背下来了，绝对不会再输",mali:"上次茉莉哭了，这次茉莉会笑的",rin:"上次的资料齐全了，这次数字站在我们这边",ploy:"不能输给同一个人两次",fah:"这次珐一定讨回来，看着吧！"};
/* v1.91.59 (Man): the hotel night changes with the province — a local outing in the menu, and now and then something silly happens first */
const RG_OUT={
 chiangrai:{t:"去看白庙夜间点灯",l:"大家跟白色寺庙拍照拍到没电，{g}拍了四十张自拍，能用的只有一张"},
 nan:{t:"去城墙边看“爱的耳语”壁画",l:"{g}摆出“爱的耳语”的姿势，然后耳语说：“明天吃什么好”，大家笑到警卫跑来看"},
 uttaradit:{t:"去参拜断刀披猜将军像",l:"大家一起合掌，{g}求手肘像刀一样硬，又赶紧补一句：“可是不要断哦”"},
 lampang:{t:"搭马车绕城",l:"马在路中央停下来吃了三次草，车夫说它喜欢{g}，{g}只好下车喂草喂到行程结束"},
 udon:{t:"去逛农巴甲湖边夜市",l:"{g}买了十串伊善香肠，说要分大家，最后回到饭店只剩一串"},
 khonkaen:{t:"去吃考宣光的名店烤鸡",l:"三只烤鸡吃光光，{g}坚称自己只吃了鸡腿，可是骨头只堆在{g}面前"},
 buriram:{t:"晚上去看帕侬蓝石宫的灯光",l:"灯一亮，大家都安静了，{g}耳语说：“要是有一天能在这里的擂台打一场……”"},
 ubon:{t:"去通西孟广场看守夏节大蜡烛",l:"{g}想把自己拍得跟蜡烛一样高，躺在地上拍到衣服都脏了"},
 lopburi:{t:"趁猴子睡着去逛三峰塔",l:"猴子没睡，整群都醒着，{g}的墨镜被偷走，戴在庙顶那只猴子脸上"},
 suphan:{t:"坐在素攀河边吃饭",l:"餐厅整晚放乡村歌曲，{g}每首都会唱，唱到隔壁桌的人请{g}再来一首"},
 phetchaburi:{t:"去买名店的椰糖蛋羹",l:"买了十盒，还没到饭店就吃光了，{g}坚称有一半是蚂蚁吃的"},
 chanthaburi:{t:"去逛夜间宝石市场",l:"{g}为一颗小宝石杀价杀到老板娘投降，结果没买，因为钱包忘在饭店了"},
 chumphon:{t:"去通瓦兰海滩边喝咖啡",l:"春蓬咖啡浓到大家清醒到凌晨三点，{g}数星星数到两百颗，又从头开始数"},
 surat:{t:"去码头吃新鲜生蚝",l:"{g}吃第一颗生蚝的表情像挨了一肘，吃完第二颗又加点了一盘"},
 nakhonsi:{t:"去寺庙旁看皮影戏",l:"皮影师傅看到拳馆来了，就在故事中间让人偶打起拳来，{g}的加油声比全寺的人都大"},
 songkhla:{t:"晚上去逛萨米拉海滩",l:"{g}走去跟美人鱼雕像握手，然后发誓雕像对{g}笑了，没有人相信"}};
const RG_ODD={
 north:[{t:"半夜两点，隔壁房间不停唱北部歌的卡拉OK，{g}去敲门，结果被邀进去一起唱到早上",fx:"tired"},
   {t:"雨停后一大群飞蚁飞进房间，{g}追打到凌晨一点，早上手臂莫名变强了",fx:"exp"},
   {t:"饭店的清洁阿姨从拳馆直播认出了{g}，拿芒果糯米饭来送给全馆",fx:"morale"},
   {t:"饭店的热水九点就没了，{g}冲着山上来的冷水尖叫，叫到饭店老板跑上来",fx:"none"},
   {t:"雾浓到{g}迷了路，敲错两间别人的房门才找到自己的房间",fx:"none"},
   {t:"饭店前的咖喱面店每碗都送蛋，因为老板是拳迷",fx:"morale"}],
 isan:[{t:"凌晨一点，饭店旁的莫兰乐团开演，{g}偷跑去台前跳舞，跳到乐团叫{g}上台一起跳",fx:"tired"},
   {t:"饭店冷气坏了，大家把床垫排成一排，睡在唯一一台电风扇前，{g}整晚说梦话讲凉拌木瓜",fx:"tired"},
   {t:"饭店老板娘送来一罐发酵鱼酱，说：“吃了出拳更重”",fx:"morale"},
   {t:"壁虎从天花板掉进{g}的糯米饭碗里，{g}吓得踢翻桌子，不过糯米饭没洒",fx:"exp"},
   {t:"饭店旁有人办剃度喜宴，大家都被邀去吃，吃到肚子圆滚滚",fx:"morale"},
   {t:"{g}在大厅唱卡拉OK，机器给了满分一百，老板请喝啤酒……{g}说改成红糖浆水就好",fx:"none"}],
 central:[{t:"半夜猴子从{g}房间的窗户爬进来，偷走一整串香蕉，把皮留在枕头上",fx:"none"},
   {t:"卖椰奶冰淇淋的车整晚在饭店前循环放歌，每次经过{g}都跑出去买",fx:"tired"},
   {t:"大雨后饭店前的巷子淹水，大家涉水走回房间，{g}说这就像在水中练跑",fx:"exp"},
   {t:"饭店老板以前是拳手，讲在叻差当能打拳的往事讲到深夜",fx:"exp"},
   {t:"饭店前的通宵粥店认出诗里猜拳馆，给打了对折",fx:"morale"},
   {t:"{g}把钥匙忘在房间里，得爬阳台进去，大家站在下面加油",fx:"none"}],
 south:[{t:"整晚大雨，饭店屋顶刚好在{g}的床上方漏水，{g}撑着伞睡到早上",fx:"tired"},
   {t:"饭店前的煎饼摊开到半夜两点，{g}点了六盘香蕉煎饼，说这是运动员餐",fx:"morale"},
   {t:"沙蟹从海滩跑进房间，{g}追到筋疲力尽，还是让它逃走了",fx:"exp"},
   {t:"渔夫大叔看到车上的拳馆招牌，免费送烤鱿鱼给全馆吃",fx:"morale"},
   {t:"全城停电，大家拿手电筒坐在阳台讲鬼故事，{g}怕到不敢自己去厕所",fx:"none"},
   {t:"{g}试着用南部话点饭，老板娘回了好长一串，结果{g}拿到三盘饭",fx:"none"}]};
const RG_ODD_FX={tired:["大家睡得少 · 疲劳 +4",G=>{for(const f of roadRiders(G))f.fatigue=Math.min(100,(f.fatigue||0)+4);}],exp:["意外练到了 · 经验 +3",G=>{for(const f of roadRiders(G))f.exp=(f.exp||0)+3;}],
  morale:["全馆心情好 · 士气 +3",G=>{for(const f of roadRiders(G))f.morale=Math.min(100,(f.morale||0)+3);}],none:[null,()=>{}]};
const RG_CID={north:"baibua",isan:"tabtim",central:"alicia",south:"chaba"};
const RG_CID0={...RG_CID}; /* v1.91.30: the four first champions — fixed, even when a later edition crowns someone new */
const rgIn=(G,id)=>!!(G.F[id]&&G.F[id].camp==="player");
/* v1.91.78 (Man): on a trip, only the girls who actually rode along can be in the scene */
const rgInT=(G,id)=>rgIn(G,id)&&(()=>{const P=G.region&&G.region.trip&&G.region.trip.party;return !P||P.includes(id);})();
const RG_PAIR={uttaradit:"kati",buriram:"ploy",surat:"mali",suphan:"rin"};
const rgIf=(ok,steps)=>ok?steps:[];
function rgWarn5(G,n,now){const me=G.player&&G.player.name||"经理";return now?[
  {n:"coach",t:`${me} 过来一下，那伽的地下赛是五对五，我们拳馆能上场的人只有 ${n} 人`},
  {n:"coach",t:"我打电话问过格立先生了，哪间拳馆凑不满五人，规则允许一个人一晚打两场"},
  {n:"coach",t:"可是一晚连打两场很吃力，谁要打两次，好好选"},
  {n:"coach",t:"如果还有时间，先找人补强队伍也行……五个人总是比较好"}]:[
  {n:"coach",t:`${me} 我听说这次四地区之战，最后会以那伽的五对五收尾`},
  {n:"coach",t:`现在我们拳馆的拳手只有 ${n} 人，如果要走到那一步，最好先多找些人`},
  {n:"coach",t:"老对手，或是跟我们拳馆要好的地区冠军，要是心意相通，说不定他们会想搬过来"}];}
function rgGala(G){if(typeof vidWarm==="function")vidWarm("regional_open");const top=rgTopGirl(G),fah=rgIn(G,"fah"),ploy=rgIn(G,"ploy"),R=G.region,meet=(id,v)=>G2=>rgMeet(G2,id,v);return [
 {n:"nar",bg:"gala",t:"拳馆的车停在曼谷市中心的饭店前，那伽能量饮料的看板有三层楼高，绿金色的那伽盘着身子昂首立在正中央"},
 {n:"nar",t:"跟真人一样大的那伽吉祥物站在门口挥手，每有客人经过，就打两下空拳给人看"},
 {n:"coach",t:"我上次穿西装是孙子剃度的时候……领口勒得要命"},
 ...rgIf(fah,[{n:"fah",f:"flustered",l:"casual",t:"不是说只是宴会吗！为什么大家穿得像去喝喜酒，珐可是穿运动服来的！"}]),
 ...rgIf(fah&&rgIn(G,"kati"),[{n:"kati",f:"happy",l:"casual",t:"我说过了，邀请卡上写着“请着正式服装”……珐说“运动服也很正式”"}]),
 {n:"nar",show:[],t:"宴会厅灯光暗下，长鼓声越来越急，主持人走到舞台中央"},
 {n:"npc",who:"主持人",t:"欢迎各位莅临四地区冠军赛，泰国史上第一次！有请那伽能量饮料的董事长，昔日国家的奥运奖牌希望……格立先生！"},
 {n:"nar",show:[{id:"npc:krerk"}],t:"一位身穿深绿西装、绣着金色那伽的男人走上台，笑容灿烂，然后抬手轻轻止住掌声"},
 {n:"npc",who:"格立先生",t:"奥运是很久以前的事了，今天是年轻拳手们的日子，不是打不动的老人的"},
 {n:"npc",who:"格立先生",t:"规则很简单，每个地区四个府，集齐四条府冠军腰带，就有资格挑战地区冠军，打三场，赢两场拿奖杯"},
 {n:"npc",who:"格立先生",t:"收集腰带时的旅费，请各拳馆自行负担，至于奖杯战，那伽能量全额支付……喝那伽，打不完！"},
 {n:"nar",show:[],t:"笑声响遍全场，四盏聚光灯照在舞台上，主持人逐一念出各地区冠军的名字"},
 {vid:"regional_open"}, /* v1.91.429 (Man): 10-second anime opening of the four champions, like Kati's first-meeting clip */
 {n:"npc",who:"主持人",show:[{id:"baibua",l:"casual"}],t:"北部冠军，兰纳的藏刺莲花……拜布！"},
 {n:"baibua",f:"happy",l:"casual",t:"大家好……我是拜布，来自清迈莲花他绍拳馆"},
 {n:"nar",t:"声音小到主持人得把麦克风凑近，拜布笑得甜甜的"},
 {n:"baibua",f:"happy",l:"casual",t:"我的手肘也没有多重啦……只是对手常常站不起来而已"},
 {n:"npc",who:"主持人",show:[{id:"tabtim",l:"casual"}],t:"伊善冠军，伊善第一红宝石……塔婷！"},
 {n:"tabtim",f:"happy",l:"casual",t:"大家好啊！冷气超强的，比呵叻的冬天还冷，哈哈哈"},
 {n:"nar",t:"塔婷放声大笑，全场也跟着笑，可是她同时偷偷迈着大步，量着舞台的宽度"},
 {n:"npc",who:"主持人",show:[{id:"alicia",l:"casual"}],t:"中部冠军，泰拳公主……艾丽西亚！"},
 {n:"nar",t:"闪光灯连闪到全场发白，艾丽西亚对着每一台镜头微笑，一台都没漏掉"},
 {n:"alicia",f:"happy",l:"casual",t:"谢谢大家，Thank you, everyone. 今年我不是来拍照的，我是来赢的"},
 {n:"npc",who:"主持人",show:[{id:"chaba",l:"casual"}],t:"还有南部冠军，南方扬尘拳……查芭！"},
 {n:"chaba",f:"happy",l:"casual",t:"……来打拳，不是来说话"},
 {n:"nar",t:"全场安静了三秒，主持人赶紧请大家鼓掌"},
 {n:"nar",t:"开幕式结束后，四位冠军走下台，直直走向诗里猜拳馆的桌子",choice:[
   {t:"先跟拜布打招呼",fx:meet("baibua",1),then:[{n:"baibua",f:"flustered",l:"casual",t:"是诗里猜拳馆的经理本人耶……拳馆跟我爸爸的一样小，却能来到这里，我一直很想知道是怎么做到的"}]},
   {t:"先跟塔婷打招呼",fx:meet("tabtim",1),then:[{n:"tabtim",f:"happy",l:"casual",t:"经理！塔婷认得你的脸，你们拳馆的直播超好玩的"}]},
   {t:"先跟艾丽西亚打招呼",fx:meet("alicia",1),then:[{n:"alicia",f:"happy",l:"casual",t:"Oh，大家都在讲的那间拳馆，本人看起来比影片普通呢……我是在称赞哦"}]},
   {t:"先跟查芭打招呼",fx:meet("chaba",1),then:[{n:"chaba",f:"happy",l:"casual",t:"……查芭"},{n:"nar",t:"查芭只点了一下头，却在那里站得比需要的还久"}]}]},
 ...rgIf(rgIn(G,"kati"),[{n:"baibua",with:"kati",f:"happy",l:"casual",t:"你是卡蒂对吧，也是他绍派……我早就听过你的名字了"},{n:"kati",f:"flustered",l:"casual",t:"我、我也听过拜布的名字！传说中的那招莲开反肘……"}]),
 ...rgIf(ploy,[{n:"tabtim",with:"ploy",f:"happy",l:"casual",t:"啊！你就是呵叻重拳的珀洛伊，我们家乡的孩子，在清迈的拳馆出了名，塔婷想挨一拳看看"},{n:"ploy",f:"happy",l:"casual",t:"……想试就上擂台来啊"}]),
 ...rgIf(rgIn(G,"rin"),[{n:"alicia",with:"rin",f:"happy",l:"casual",t:"你就是那个签约前先读完十四页合约的人吧，那支影片的点阅比我的比赛影片还高"},{n:"rin",f:"happy",l:"casual",t:"当然要读啊，合约最后面的小字，通常是最贵的部分"}]),
 ...rgIf(rgIn(G,"mali"),[{n:"mali",with:"chaba",f:"surprised",l:"casual",t:"查芭姐！！你是查芭姐对吧！我是茉莉啊，猜也的小茉莉！"},{n:"chaba",f:"happy",l:"casual",t:"……认错人了"},
   {n:"nar",t:"查芭转身走开，可是茉莉看到她的耳朵一路红到脖子"},{n:"mali",f:"sad",l:"casual",t:"……没有认错，茉莉记得"}]),
 {n:"nar",show:[{id:"alicia",l:"casual"},{id:"npc:krit"}],t:"四位冠军回座位之前，一个穿米色西装的男人走过来，在艾丽西亚耳边低语，然后把手机给她看"},
 {n:"alicia",f:"pout",l:"casual",t:"……我先失陪了"},
 {n:"nar",show:[],t:"艾丽西亚看了经理一眼，眼神比刚才冷，然后跟那个男人走出会场"},
 ...rgIf(fah,[{n:"fah",f:"pout",l:"casual",t:"等一下！拜布有卡蒂，塔婷有珀洛伊，艾丽西亚有琳，查芭有茉莉……那珐呢！为什么珐没有半个同门！"},
   {n:"coach",t:"你的流派还没有名字，那就自己取啊"}]),
 ...(top?[{n:top.id,f:"pout",l:"casual",t:rgJeal(top.id,"四位冠军")}]:[]),
 {n:"npc",who:"主持人",img:"gala_mc_hype",show:[],t:"还有一个大消息！那伽能量向各位介绍特别来宾拳馆，将参加每个地区的比赛……曼谷维克特拳馆！"},
 {n:"nar",t:ploy?"派琳身穿黑紫色西装走上台，目光扫过全场，在珀洛伊身上停留得比别人更久":"派琳身穿黑紫色西装走上台，目光扫过全场，停在诗里猜拳馆的桌子"},
 {n:"pailin",f:"happy",t:"在场每间拳馆的资料，都已经在我的平板里了……祝各位旅途愉快"},
 {n:"nar",show:[{id:"pailin"},{id:"npc:krerk"}],t:"格立先生走过去跟派琳握手，轻轻拍了她肩膀两下，看起来他们认识的时间，比在场任何人知道的都久"},
 {n:"nar",show:[],t:"摄影师叫各拳馆上台，在那伽看板前拍大合照"},
 {fx:G2=>{for(const r of RG_ORDER)rgTouch(G2,RG_CID[r]);}},{n:"coach",t:"好了，回去练习吧，十六条腰带可不是穿帅气西装就会来的"}];}
/* the week after the first cup: the green-gold contract */
const RG_C1_CALL={
 north:["经理也收到绿信封了对吧……第14.3条，我也卡在那里","维克特年初寄过合约给我，邀我去曼谷练习，里面也有这种条款，连文字都一模一样"],
 isan:["经理，你也收到绿信封了吗！塔婷没读完，可是快考法律系的弟弟说第14条怪怪的","而且你知道吗，维克特年初寄过合约给塔婷，条款完全一样"],
 central:["绿金色信封到了吗？吉先生以前叫我这种东西不用读，直接签，可是我读了第14.3条……","那句话我很眼熟，巡回赛前维克特寄给我的邀约，每个字都一样"],
 south:["……绿信封，到了吗","巡回赛前，维克特寄来合约，同样的条款，同样的字……不是巧合"]};
function rgCup1(G,r){const cid=RG_CID[r],rin=rgIn(G,"rin"),R=G.region,L=RG_C1_CALL[r];return [
 {n:"nar",bg:"camp",t:"一封绿金色的密封信寄到拳馆，信封中央盖着那伽纹的火漆"},
 {n:"nar",t:"“四地区冠军赛奖杯持有者合约”，那伽能量请拿到奖杯的拳馆签字，取得参加宣传活动的权利，还先附上出场费支票的影本，฿30,000"},
 {n:"coach",t:"只是拍个广告就三万？签啊……不过字也太小了吧"},
 ...(rin?[{n:"rin",f:"happy",l:"casual",t:"等一下，给我十五分钟"},
   {n:"nar",t:"十五分钟变成一个小时，琳把二十二页全部读完，用红笔划了七处"},
   {n:"rin",f:"sad",l:"casual",t:"第19页，第14.3条，“所属拳手之比赛数据、影像及声音，均归本公司及关联公司所有，且无期限”"},
   {n:"rin",f:"sad",l:"casual",t:"无期限，意思就是永远，而且里面完全没写“关联公司”是谁"},
   {n:"rin",f:"happy",l:"casual",t:"用三万换全馆每个人一辈子每场比赛的数据……除以场数，比咖啡钱还便宜"}]
  :[{n:"coach",t:"……等等，第19页第14.3条，“所属拳手之比赛数据、影像及声音，均归本公司及关联公司所有，且无期限”"},
   {n:"coach",t:"无期限……我书读得不多，可是这个词我知道，意思是永远"}]),
 {n:"nar",t:`那天晚上，拳馆的电话响了，电话那头是${RG[r].champ}`},
 {n:cid,f:"sad",l:"casual",t:L[0]},{n:cid,f:"sad",l:"casual",t:L[1]},
 rin?{n:"rin",f:"sad",l:"casual",t:"维克特的合约跟主办方的合约，是同一个人拟的"}:{n:"coach",t:"维克特的合约跟主办方的合约长得一模一样……我不喜欢这个味道"},
 {n:"nar",t:"绿金色信封放在办公桌上，该拿它怎么办",choice:[
   {t:"划掉第14.3条，寄回去",fx:()=>{R.c1="edit";},then:[
     rin?{n:"rin",f:"happy",l:"casual",t:"我来写附注，有礼貌，但清清楚楚"}:{n:"coach",t:"红笔拿来，我来划"},
     {n:"nar",t:"三天后，那伽能量打电话来道谢，语气依旧带着笑，可是再也没有人提起支票"}]},
   {t:"先收着，什么都还不签",fx:()=>{R.c1="hold";},then:[
     {n:"coach",t:"这样好，世上没有白吃的午餐，越是一直对你笑的人给的，越不会是免费的"}]}]},
 {n:"nar",t:"绿金色信封被收进办公室抽屉，放在金帽老板那张旧借据旁边"}];}
/* v1.90 round 6: the North in full — the first arrival, the Tha Sao shrine at Uttaradit (Kati's story), a richer visit, the letter after the cup and Baibua's chats.
   คำเมือง lines are drafts for Man to check. The other regions follow in rounds 7–9 (same hooks). */
const RG_ARRIVE={
 north:(G,D)=>{const top=rgTopGirl(G),kati=rgInT(G,"kati"),me=G.F[(G.region.trip||{}).fid];return [
  {n:"nar",bg:"gas_station",t:`拳馆的车在进入${D.name}前的最后一个加油站停下来加油，雾还低低地浮在山上`},
  {n:"nar",t:"咖啡店前停着一辆旧机车，一个粉红头发的女孩紧紧抱着大藤篮站着"},
  {n:"baibua",f:"happy",l:"casual",t:"到了呢！我听说诗里猜拳馆要来收集北部的腰带，就骑车来等你们了"},
  {n:"baibua",f:"happy",l:"casual",t:"粽叶糯米糕，我从凌晨四点就自己包，大家都有份哦"},
  {n:"nar",t:"每人都拿到一包，竹篾绑得整整齐齐，全都一样，只有经理那包的竹篾绑成小小的蝴蝶结",choice:[
    {t:"问为什么这包有蝴蝶结",fx:G2=>rgMeet(G2,"baibua",2),then:[{n:"baibua",f:"flustered",l:"casual",t:"没、没什么啦！是手自己绑的……快吃吧，超好吃的"}]},
    {t:"称赞这包比其他的都漂亮",fx:G2=>rgMeet(G2,"baibua",2),then:[{n:"baibua",f:"flustered",l:"casual",t:"经理眼睛真尖……那包我最用心"}]},
    {t:"道谢后静静坐着吃",fx:G2=>rgMeet(G2,"baibua",1),then:[{n:"baibua",f:"happy",l:"casual",t:"好吃吗？……好吃就好"}]}]},
  {n:"baibua",f:"sad",l:"casual",t:"还有……开幕活动那天不好意思，我讲话太小声，主持人得把麦克风凑到我嘴边"},
  ...rgIf(kati,[{n:"kati",with:"baibua",f:"happy",l:"casual",t:"没关系的，拜布！手肘那句全场都听得一清二楚"},{n:"baibua",f:"flustered",l:"casual",t:"……那句我已经刻意讲大声了"}]),
  {n:"baibua",f:"happy",l:"casual",t:`现在${D.name}的冠军我也打过，她起步很快，第一回合要小心哦，到第三回合她就开始没力了`},
  {fx:G2=>{if(me)me.morale=Math.min(100,(me.morale||0)+3);}},
  {n:"nar",t:me?`${me.name}把拜布的建议记在手机里 · 士气 +3`:"大家都记下了拜布的建议"},
  ...(top&&top.id!=="kati"?[{n:top.id,f:"pout",l:"casual",t:rgJeal(top.id,"拜布")}]:[]),
  {n:"coach",t:"比拳馆门口那家还好吃……不要跟阿丹姨说哦"},
  {n:"nar",t:"拜布挥手送车离开加油站，然后骑着机车远远跟在后面，一路跟到拳场"}];}};
/* a scene on the first night of a particular trip */
const RG_TRIPX={
 uttaradit:{bg:"tasao_shrine",steps:G=>{const kati=rgInT(G,"kati");return [
  {n:"nar",t:"回住处之前，拜布带全馆顺路去他绍拳师的祠堂，菩提树下的旧木祠，神龛旁挂着一副旧拳套"},
  {n:"baibua",f:"happy",l:"casual",t:"这里是他绍派的发源地，爸爸膝盖受伤以前，每年都带我来向祖师跪拜"},
  ...(kati?[
   {n:"nar",t:"卡蒂在祠堂前站得比谁都久，然后慢慢退出来，坐在台阶上"},
   {n:"kati",f:"sad",l:"casual",t:"……我不确定自己有没有资格在这里跪拜"},
   {n:"kati",f:"sad",l:"casual",t:"我的他绍派是偷学来的，爷爷在庙会上偷看他绍拳师打拳，记下来再教我，从来没有人正式收爷爷为徒，一次都没有"},
   {n:"kati",f:"sad",l:"casual",t:"拜布是从爸爸那里传下来的正统……而我只是抄来的",choice:[
     {t:"“猜爷爷看到把每一招都记住，那就是爱着他绍派了”",fx:G2=>add(G2,"kati","bond",2),then:[{n:"kati",f:"sad",l:"casual",t:"……小时候我每天傍晚都在拳馆后面偷偷跟着跳，有时对有时错，可是从来没有停过"}]},
     {t:"“问问拜布看看”",fx:G2=>rgMeet(G2,"baibua",1),then:[{n:"baibua",with:"kati",f:"happy",l:"casual",t:"尽管问我"}]}]},
   {n:"baibua",with:"kati",f:"sad",l:"casual",t:"卡蒂……你知道吗，我很羡慕你"},
   {n:"kati",f:"surprised",l:"casual",t:"羡慕我吗？！"},
   {n:"baibua",f:"sad",l:"casual",t:"招式我是从爸爸那里学的没错，可是现在我一个人扛着拳馆，一个人练习，跟爸爸两个人吃饭……没有人帮忙"},
   {n:"baibua",f:"happy",l:"casual",t:"卡蒂有丹师傅，有经理，有全馆的伙伴看着，卡蒂的他绍派不是来自一位师傅，而是来自整间拳馆的人"},
   {n:"baibua",f:"happy",l:"casual",t:"拳不在血缘里，而在还在打它的人身上……一起来拜祖师吧"},
   {n:"nar",t:"卡蒂和拜布一起跪在祠堂前，拜了三拜，风轻轻吹动神龛旁的旧拳套"},
   {n:"kati",with:"baibua",f:"happy",l:"casual",t:"……拜布，明年也一起来拜祖师吧"},
   {n:"baibua",f:"happy",l:"casual",t:"我答应你"},
   {fx:G2=>{add(G2,"kati","bond",2);const k=G2.F.kati;if(k)k.morale=Math.min(100,(k.morale||0)+5);rgMeet(G2,"baibua",2);G2.flags.tasaoShrine=1;}},
   {n:"nar",t:"卡蒂 士气 +5 · 卡蒂和拜布变得更要好"}]
  :[{n:"baibua",f:"sad",l:"casual",t:"今年我本来一个人来……谢谢你陪我来"},
   {n:"nar",t:"经理跟着拜布向祠堂合掌，风轻轻吹动神龛旁的旧拳套",fx:G2=>rgMeet(G2,"baibua",1)},
   {fx:G2=>rgMeet(G2,"baibua",1)}])];}}};
/* the week after the cup: her answer (v1.91.119: to the Jin Long resort, was Vector), in a letter */
const RG_POST={
 north:"诗里猜拳馆经理 您好\n\n我已经回复金龙度假村了，莲花他绍的地不卖，拳馆、水疗馆、妈妈的莲花池，全都不卖\n\n爸爸问我勇气是从哪里来的，我说：“谁来欺负都不用怕，看看诗里猜拳馆”，爸爸笑了，是两年来第一次\n\n奖杯已经在诗里猜拳馆了，不过他绍派的心还留在清迈哦，有空就上来找我和爸爸玩吧\n\n— 拜布"};
/* champion chats: open after her first visit to the camp (or the cup); a reply moves her bond a little and counts as contact */
const RG_CHAT={
 baibua:[
  {id:"bb_mist",x:[
   ["今天早上雾好浓，经理起床了吗",[["起来了，正要去看大家练习",1,"好勤劳哦，我也正要去练习"],["还没，我是闭着眼睛打字的",2,"嘻嘻，闭着眼也每个字都打对，好厉害"],["这种雾，骑车要小心哦",2,"……我会小心的，谢谢你担心我"]]],
   ["爸爸叫我问，诗里猜拳馆开几年了",[["从猜爷爷那代起，四十多年了",1,"哇，爸爸说比莲花他绍拳馆还老呢"],["改天带你看拳馆的老照片",2,"真的吗！我会等哦"],["怎么问这个",0,"没什么，爸爸只是想知道"]]],
   ["我得去练习了……先聊到这里哦",[["去吧，练完再聊",2,"好！练完我马上传讯息给你"],["别练过头哦",1,"好，我每次都会先拉筋"],["好",0,"那只 "]]]]},
  {id:"bb_dad",x:[
   ["今天爸爸能绕着拳馆走两圈了！医生说膝盖好转了",[["太好了！",1,"谢谢你，我高兴到流眼泪了"],["帮我跟你爸爸说，诗里猜全馆都在为他加油",2,"我说了，爸爸笑着说，那间拳馆真好心"],["别让爸爸太勉强哦",1,"好，我一直都跟在旁边走"]]],
   ["爸爸想要我回去念书，不想让我再打拳了……经理觉得呢",[["先问问自己的心想做什么",2,"……我的心想打拳，我早就知道了，只是想听有人说出来"],["也可以边念书边打拳啊",1,"真的做得到吗……我会想想看"],["爸爸说得对",0,"……好，我会想想看"]]],
   ["谢谢你听我说，我不太有人可以讲这种事",[["什么都可以跟我说",2,"……那我会常常讲哦，不准嫌我烦"],["随时欢迎",1,"好，谢谢你"],["不客气",0,"那只 "]]]]},
  {id:"bb_food",x:[
   ["我煮了一大锅缅式猪肉咖喱，跟爸爸两个人吃不完",[["也寄一点来拳馆啊",2,"好啊！我用邮寄的……咖喱可以邮寄吗"],["好想吃",1,"非常好吃哦，是妈妈的配方"],["放冰箱啊",0,"嗯，我也正打算这样"]]],
   ["经理最喜欢吃什么",[["拜布的粽叶糯米糕",2,"……经理这样说，那我每个星期都包哦"],["市场前的海南鸡饭",1,"是卡蒂喜欢的那家对吧，我也去吃看看"],["什么都好",0,"什么都吃得下也很好呢"]]],
   ["明明都在清迈，经理还没吃过我的秘密咖喱面店呢，改天我带你去",[["说好了哦",2,"说好了哦！那家店我从来没带别人去过"],["带全馆一起去吧",1,"好啊，不过那家店只有两张桌子，嘻嘻"],["有空的话",0,"嗯，有空的话"]]]]},
  {id:"bb_elbow",x:[
   ["今天我练了一百次莲开反肘，手臂都快掉了",[["很棒，不过也要休息",2,"嗯……有人叫我休息，那我就休息"],["可以教教卡蒂吗",1,"好啊！不过卡蒂也要教我她的招式哦"],["一百次太少了",0,"……经理比我师傅还狠"]]],
   ["经理知道吗，这招肘是爸爸看到寺庙池子里莲花绽放时想出来的",[["很有他绍派的美",2,"嗯……爸爸的拳真的很美，我想让全国的人都看到"],["莲花有刺吗",1,"没有！是别人这样叫我的，不是我自己取的，嘻嘻"],["莲花很好啊",0,"那只 "]]],
   ["要是有一天我在擂台上遇到卡蒂，经理会帮谁加油",[["偷偷帮拜布加油",2,"……不可以跟卡蒂说哦，我也会偷偷帮经理加油"],["两个都加油",1,"好会回答……我也会帮卡蒂加油的"],["当然是卡蒂",0,"嘻嘻，这样才对"]]]]},
  {id:"bb_vector",x:[
   ["金龙度假村又派人来了，地价再加两百万",[["不要一个人决定哦",2,"……好，以后每次我都先跟经理商量"],["莲花他绍拳馆不是拿来卖的",2,"爸爸也是这么说的……很高兴听到又一个人这样说"],["两百万也不少耶",0,"……嗯，我知道"]]],
   ["有时候我会想，如果把地卖了，流氓就不会再来骚扰妈妈和按摩师姐姐们了",[["还有很多别的办法，我帮你找",2,"……经理真的在帮我想呢，谢谢你"],["我懂，你很为难",1,"嗯……谢谢你懂我"],["也算一条路",0,"那只 "]]],
   ["跟经理聊完，心就轻了……不知道为什么",[["因为你不再一个人扛了啊",2,"……嗯，我不再一个人扛了呢"],["随时都可以找我",1,"好！我会常常找你的"],["那就好",0,"那只 "]]]]}]};
if(typeof CHAT!=="undefined")for(const k in RG_CHAT)CHAT[k]=RG_CHAT[k];
/* v1.90 round 7: Isan in full — Tabtim hitches a ride on the first trip, Buriram brings Vector (Vega + Pailin) and Ploy's answer, a richer visit, the letter after the cup and Tabtim's chats. Isan lines are drafts for a native speaker to check. */
RG_ARRIVE.isan=(G,D)=>{const top=rgTopGirl(G),ploy=rgInT(G,"ploy"),me=G.F[(G.region.trip||{}).fid];return [
  {n:"nar",bg:"gas_station",t:"笔直的路穿过稻田，一眼望不到尽头，前方废弃加油站门口停着一辆冒烟的机车，一个红发女孩站在路中央挥着双手"},
  {n:"tabtim",f:"happy",l:"casual",t:"停停停！是诗里猜拳馆对吧！我是塔婷！机车刚好坏了，让我搭便车去拳场啦"},
  {n:"nar",t:"还没有人来得及回答，塔婷就打开前门，若无其事地坐到驾驶旁边"},
  {n:"tabtim",f:"happy",l:"casual",t:"塔婷坐前面哦，会晕车……没有啦，不会晕，只是想坐在经理旁边，哈哈，开玩笑的，当我的对象吧，这也是开玩笑的！",choice:[
    {t:"“说两次开玩笑，就表示不是开玩笑哦”",fx:G2=>rgMeet(G2,"tabtim",2),then:[{n:"tabtim",f:"flustered",l:"casual",t:"……咦！经理怎么这么认真回答，塔婷没梗了"}]},
    {t:"笑一笑，继续开车",fx:G2=>rgMeet(G2,"tabtim",1),then:[{n:"tabtim",f:"happy",l:"casual",t:"哈哈，好沉得住气哦，塔婷喜欢沉得住气的人"}]},
    {t:"“安全带也要系哦”",fx:G2=>rgMeet(G2,"tabtim",1),then:[{n:"tabtim",f:"pout",l:"casual",t:"系了系了……真是的，经理也太正经了"}]}]},
  ...(top?[{n:top.id,f:"pout",l:"casual",t:rgJeal(top.id,"塔婷")}]:[]),
  ...rgIf(ploy,[{n:"tabtim",f:"happy",l:"casual",t:"珀洛伊！又见面了！塔婷从开幕活动就一直在想……去清迈住了那么久的呵叻人，还能叫呵叻重拳吗"},
    {n:"ploy",f:"flustered",l:"casual",t:"……坐好面向前面，等一下脖子扭到"},
    {n:"tabtim",f:"happy",l:"casual",t:"塔婷是直接问的，没有别的意思……真的想知道"},{fx:G2=>{G2.flags.ttJab=1;}}]),
  {n:"nar",bg:"somtam_stall",t:"塔婷一路讲个不停，然后要大家顺路去路边的凉拌木瓜店：“这家是全地区最好吃的，塔婷请客！”"},
  {n:"tabtim",f:"happy",l:"casual",t:`现在${D.name}的冠军就是塔婷家附近的人，她踢得重，可是左边防守低，用左踢反击过去就对了`},
  {fx:G2=>{if(me)me.morale=Math.min(100,(me.morale||0)+3);}},
  {n:"nar",t:me?`${me.name}记住了塔婷的建议 · 士气 +3`:"大家都记住了塔婷的建议"},
  {n:"coach",t:"这家凉拌木瓜辣到我流眼泪……不过真的好吃"},
  {n:"tabtim",f:"happy",l:"casual",t:"走啦各位！塔婷会坐在擂台边加油……帮哪边加油不告诉你们，哈哈"}];};
RG_TRIPX.buriram={bg:"night_isan",steps:G=>{const ploy=rgInT(G,"ploy");return [
  {n:"nar",t:"同一晚，同一座擂台，我们拳馆上场前的垫场赛，维克特拳馆的拳手在第二回合就击倒获胜"},
  {n:"npc",who:"维嘉",t:"数据说她第二回合举防守会变慢……数据从不说谎"},
  ...(ploy?[
   {n:"npc",who:"台边的赌客",t:"那个呵叻女孩啊，在清迈的拳馆待那么久了，呵叻重拳还是正宗的吗，还是只剩名字"},
   {n:"nar",t:"周围的人笑了，珀洛伊每个字都听得清清楚楚，却没有转头去看"},
   (G.vec&&!G.vec.legacy&&G.vec.end)?{n:"pailin",f:"happy",t:"（低声）别转头，珀洛伊，我不能再替你问了，在呵叻我们已经说好的"}:{n:"pailin",f:"happy",t:"珀洛伊，来维克特跟我吧，这里没有人把你当呵叻拳手看，在维克特，你是我拥有过最好的数据"},
   {n:"npc",who:"维嘉",t:"珀洛伊姐……你的练习室还空着哦，没有人敢用"},
   {n:"ploy",f:"angry",l:"casual",with:"pailin",t:"派琳姐，我不会用话来回答"},
   {n:"nar",t:"珀洛伊走到擂台边的热身区，拿起手靶，递给站着看的塔婷"},
   {n:"ploy",f:"happy",l:"casual",t:"帮我拿一下，拿稳哦"},
   {n:"nar",t:"一记水牛摆拳，响到整个角落的人都转过头来，塔婷往后弹开三步"},
   {n:"tabtim",f:"surprised",l:"casual",with:"ploy",t:"哎哟！塔婷的手麻到手肘了……这是正宗的，乡亲们！货真价实！"},
   ...(G.flags.ttJab?[{n:"tabtim",f:"flustered",l:"casual",with:"ploy",t:"珀洛伊……塔婷那天的问题收回，真的问错人了"},{n:"ploy",f:"happy",l:"casual",with:"tabtim",t:"……可以问啊，我自己每天也在问"}]:[]),
   {n:"npc",who:"台边的赌客",t:"……正宗的"},
   {n:"pailin",f:"sad",t:"……我的数据，从来没有测出过这一拳的重量"},
   {n:"nar",show:[{id:"pailin"},{id:"ploy",l:"casual",f:"sad"}],t:"派琳转身跟维嘉走出去，不过出门前又停下来看了珀洛伊一次",choice:[
     {t:"“那一拳是珀洛伊自己的，不是别人的”",fx:G2=>add(G2,"ploy","bond",2),then:[{n:"ploy",f:"flustered",l:"casual",t:"……不用说我也知道，不过听到还是……谢谢你"}]},
     {t:"“你姐姐还在关心你哦”",fx:G2=>add(G2,"ploy","bond",1),then:[(G.vec&&!G.vec.legacy&&G.vec.end)?{n:"ploy",f:"happy",l:"casual",t:"我知道，从呵叻那时起，姐姐就是把我当妹妹担心的……虽然还是会偷偷计时啦"}:{n:"ploy",f:"sad",l:"casual",t:"我知道……派琳姐担心我，就像担心一组数据，哪天她把我当妹妹担心，我才会回去跟她谈"}]}]},
   {fx:G2=>{const p=G2.F.ploy;if(p)p.morale=Math.min(100,(p.morale||0)+5);rgMeet(G2,"tabtim",1);G2.flags.ployKorat=1;}},
   {n:"nar",t:"珀洛伊 士气 +5"}]
  :[{n:"pailin",f:"happy",t:"诗里猜拳馆走得比我的数据预测的还远……有意思"},
   {n:"tabtim",f:"happy",l:"casual",t:"数据数据数据，曼谷人真的很爱数据，塔婷觉得还是吃凉拌木瓜好，哈哈"},
   {fx:G2=>rgMeet(G2,"tabtim",1)}])];}};
RG_POST.isan="给经理\n\n爸爸回家之后，三天什么都没说\n\n第四天，爸爸拿他的旧腰布放在塔婷的枕头边，是他年轻时打拳用的那条，他只说：“要踢就踢，不过要踢到底”\n\n塔婷哭了一整晚，不要跟别人说哦\n\n奖杯已经在诗里猜拳馆了，好好保管，塔婷哪天会去讨回来，哈哈\n\n— 塔婷";
RG_CHAT.tabtim=[
 {id:"tt_fee",x:[
  ["经理！塔婷最小的弟弟考上大学了！！",[["恭喜！能供弟弟念到这里，塔婷很厉害",2,"……咦，经理怎么夸塔婷不夸弟弟，塔婷眼泪要流出来了啦"],["要庆祝吗",1,"请全村吃烤肉锅！经理出一半哦，哈哈"],["什么系啊",1,"法律系！就是帮忙看绿信封合约的那个"]]],
  ["可是学费好贵哦……塔婷还得再赢好几场",[["别一个人扛，有什么事可以说",2,"……经理好好哦，塔婷好不习惯"],["一定会赢的，塔婷踢得那么重",1,"哈哈，没错！塔婷的踢腿付得起学费"],["也有奖学金啊",1,"对哦！塔婷去问问弟弟"]]],
  ["塔婷先去练习！踢十下，一下等于一本书的钱，哈哈",[["加油",1,"加油！"],["也帮我踢一脚",2,"没问题！第十一脚踢给经理"],["别忘了休息",1,"知道啦，经理真爱操心"]]]]},
 {id:"tt_somtam",x:[
  ["塔婷教拳馆的妹妹舂凉拌木瓜，放二十根辣椒，她哭了，哈哈",[["二十根太狠了吧！",1,"哪里狠！伊善人吃三十根很正常"],["配方也寄一份给拳馆嘛",2,"没问题！不过不要跟阿黛姨说，是塔婷家的祖传秘方"],["妹妹还好吗",1,"还好还好，喝了三瓶水，现在已经反过来糗塔婷了"]]],
  ["经理能吃辣吗",[["小意思",1,"真的！那下次塔婷舂十根辣椒的给你试试"],["一点点",1,"没关系，塔婷舂微辣的，专门为你一个人做"],["塔婷做的我就吃得下",2,"……哎哟，经理！你这样讲，塔婷都不会舂了"]]],
  ["塔婷先去早市卖凉拌木瓜，赚弟弟的学费！",[["祝你生意兴隆",1,"卖到整臼见底！"],["帮我留一份",2,"已经留好了，特别加发酵鱼！"],["好",0,"好！"]]]]},
 {id:"tt_live",x:[
  ["塔婷每天都看你们拳馆的直播，超好玩的，丹师傅真的很凶吗",[["脸凶，心很软",1,"没错！脸凶凶的，却偷偷塞点心给小朋友，塔婷在直播看到了"],["你每天都看直播啊",2,"……咦，你这样问塔婷要怎么回答，对，每天都看，满意了吧"],["真的凶，小心被罚跑拳馆一圈",1,"哈哈，哪天塔婷也去你们拳馆跑一圈看看"]]],
  ["直播有人留言说，塔婷踢得是全伊善最漂亮的",[["是真的啊",2,"……哈哈，该不会是经理自己留的吧，那个帐号名字很可疑哦"],["那个人有眼光",1,"真有眼光！塔婷去按个赞"],["别看太多留言",1,"哈哈，知道啦，不过好的留言可以看嘛"]]],
  ["下次经理要在直播里出镜哦，塔婷等着看",[["我会挥手",2,"挥吧，塔婷会挥回去……虽然经理看不到"],["我怕镜头耶",1,"不用害羞啦，经理的脸还过得去，哈哈"],["不敢保证",0,"哎唷！"]]]]},
 {id:"tt_dad",x:[
  ["今天爸爸打电话来问塔婷吃饭了没……爸爸以前从来没打过电话",[["爸爸开始敞开心了呢",2,"……塔婷也这么觉得，塔婷跟爸爸说吃了，其实还没吃，哈哈"],["那到底吃了没",1,"还没！经理问得跟爸爸一样"],["太好了呢",1,"谢啦，塔婷笑了一整天"]]],
  ["经理觉得，爸爸有一天会来看塔婷比赛吗",[["一定会来，只要塔婷继续这样踢",2,"……那塔婷会一直踢下去，踢到爸爸来看为止"],["邀爸爸来看啊",1,"对哦，塔婷邀看看……要是爸爸不来，经理替他来哦"],["不好说耶",0,"……好吧"]]],
  ["谢谢你听塔婷说，这种事塔婷只能跟你讲",[["随时都可以跟我说",2,"……哈哈，不好笑了，塔婷会害羞啦"],["随时欢迎",1,"谢啦！"],["不客气",0,"嗯"]]]]},
 {id:"tt_kick",x:[
  ["塔婷的飞踢比以前又高了一掌！再一点点就踢到灯泡了",[["别把灯泡踢破哦",1,"已经破了一颗，哈哈，不要跟我爸说"],["比火箭高了没",2,"……经理还记得火箭的事啊，塔婷好开心"],["好厉害",1,"塔婷厉害吧，再夸再夸"]]],
  ["要是塔婷在擂台上遇到珀洛伊，经理觉得谁会赢",[["比踢塔婷赢，比拳珀洛伊赢",2,"这样回答谁都不会难过，经理好聪明"],["珀洛伊啊，她是我们拳馆的",1,"哎哟！明显偏袒自己拳馆，塔婷要去跟珀洛伊告状"],["不知道",0,"回答得这么中立，不好玩啦"]]],
  ["塔婷继续去练习了，再踢一百下！",[["也帮我踢一脚",2,"第一百下踢给经理！"],["别练过头哦",1,"知道了，知道了"],["好",0,"好！"]]]]}];
CHAT.tabtim=RG_CHAT.tabtim;
/* v1.90 round 8: the South in full — Chaba's sidecar at the bus terminal, Mali's home at Chaiya and the pier at Don Sak (Mali's story), a richer visit, the letter after the cup and Chaba's chats. Southern lines are drafts for a native speaker to check. */
RG_ARRIVE.south=(G,D)=>{const top=rgTopGirl(G),mali=rgInT(G,"mali"),me=G.F[(G.region.trip||{}).fid];return [
  {n:"nar",bg:"bus_terminal",t:"开了一整夜的车，拳馆的车在天刚亮时停进客运站，出口旁只停着一辆褪色的边车机车"},
  {n:"chaba",f:"happy",l:"casual",t:"……住处在巷子里，大车进不去，坐边车，一次一个"},
  {n:"nar",t:"查芭指着边车座位，然后只看着经理一个人，什么都没解释",choice:[
    {t:"照查芭指的坐上去",fx:G2=>rgMeet(G2,"chaba",2),then:[{n:"nar",t:"查芭骑得比该有的速度还慢，一路上一句话都没说，可是每个坑洞都闪开了"}]},
    {t:"问她为什么先选我",fx:G2=>rgMeet(G2,"chaba",2),then:[{n:"chaba",f:"flustered",l:"casual",t:"……不用问，快上来"}]},
    {t:"让别人先坐",fx:G2=>rgMeet(G2,"chaba",1),then:[{n:"chaba",f:"happy",l:"casual",t:"……好吧，下一趟"},{n:"nar",t:"最后一趟，明明大家都到齐了，查芭还是回来只载经理一个人"}]}]},
  ...(top&&top.id!=="mali"?[{n:top.id,f:"pout",l:"casual",t:rgJeal(top.id,"查芭")}]:[]),
  ...rgIf(mali,[{n:"mali",f:"happy",l:"casual",with:"chaba",t:"查芭姐！第二趟让茉莉坐边车！小时候你也这样载过茉莉！"},
    {n:"chaba",f:"happy",l:"casual",t:"……还在认错人"},{n:"nar",t:"可是第二趟坐上边车的就是茉莉，而且查芭绕到海滩转了一圈，没有人叫她这么做"},
    {n:"chaba",f:"sad",l:"casual",with:"mali",t:"……茉莉，别打拳了"},{n:"mali",f:"surprised",l:"casual",t:"咦？查芭姐刚刚说什么"},{n:"chaba",f:"happy",l:"casual",t:"……没什么"},{fx:G2=>{G2.flags.cbQuit=1;}}]),
  {n:"chaba",f:"happy",l:"casual",t:`${D.name}……冠军拳重，可是腿慢……第三回合再进去`},
  {fx:G2=>{if(me)me.morale=Math.min(100,(me.morale||0)+3);}},
  {n:"nar",t:me?`${me.name}记住了查芭的建议 · 士气 +3`:"大家都记住了查芭的建议"},
  {n:"coach",t:"这孩子话真的很少……可是每个字都用得上"}];};
RG_TRIPX.surat={bg:"mali_home",steps:G=>{const mali=rgInT(G,"mali");return mali?[
  {n:"nar",t:"比赛隔天早上，茉莉要车子顺路去猜也：“茉莉家刚好在路上！”其实得绕四十公里"},
  {n:"nar",t:"到了茉莉妈妈家，三个弟弟妹妹跑出来抱住茉莉，茉莉的妈妈端来香料拌饭，摆满整张竹床"},
  {n:"npc",who:"茉莉的妈妈",t:"回来啦！先吃饭，孩子们，大家都来……咦，那个女孩怎么站在门口"},
  {n:"nar",show:[{id:"chaba",l:"casual"}],t:"查芭靠着机车站在围篱门前，不肯走进来，就算茉莉的妈妈叫了两次"},
  {n:"mali",f:"sad",l:"casual",with:"chaba",t:"查芭姐……茉莉六岁的时候，你就这样不见了，一句再见都没说，茉莉每天傍晚都在家门口等你哦"},
  {n:"chaba",f:"sad",l:"casual",t:"…"},
  {n:"nar",bg:"pier_south",t:"那天下午在敦萨码头等船时，查芭走到码头尽头，坐在茉莉旁边"},
  {n:"chaba",f:"sad",l:"casual",t:"那年哥哥的船翻了，哥哥的腿不行了，妈妈当晚就带我们搬去普吉，找医生，找工作"},
  {n:"chaba",f:"sad",l:"casual",t:"没有忘记茉莉……只是不知道怎么说，越久，越说不出口"},
  ...(G.flags.cbQuit?[{n:"chaba",f:"sad",l:"casual",with:"mali",t:"叫你别打拳……查芭每天看着坐轮椅的哥哥，不想看到茉莉变成那样"},
   {n:"mali",f:"sad",l:"casual",with:"chaba",t:"茉莉打拳是因为想打，就跟查芭姐现在也还在打一样"},{n:"chaba",f:"flustered",l:"casual",t:"……好吧，那不准受伤"}]:[]),
  {n:"mali",f:"sad",l:"casual",with:"chaba",t:"……姐姐为什么不寄封信来，那时候茉莉已经识字了",choice:[
    {t:"“现在还不晚，你们两个都是”",fx:G2=>{add(G2,"mali","bond",2);rgMeet(G2,"chaba",1);},then:[{n:"chaba",f:"flustered",l:"casual",t:"……不晚"}]},
    {t:"安静，让她们俩自己聊",fx:G2=>{add(G2,"mali","bond",1);rgMeet(G2,"chaba",2);},then:[{n:"nar",t:"经理退到远处站着，好一段时间，只有海浪拍打码头柱子的声音代替话语"}]}]},
  {n:"chaba",f:"flustered",l:"casual",t:"……写了，十一封，一封都没寄，还在抽屉里"},
  {n:"mali",f:"surprised",l:"casual",t:"十一封？！……查芭姐，全部寄给茉莉！不准再收着了！"},
  {n:"nar",t:"茉莉又哭又笑，查芭抬手摸了摸茉莉的头两下，就像茉莉还小的时候"},
  {n:"chaba",f:"happy",l:"casual",t:"……长大了，茉莉，爱哭还是一样"},
  {n:"mali",f:"happy",l:"casual",t:"不爱哭了！……就一点点"},
  {fx:G2=>{add(G2,"mali","bond",2);const m=G2.F.mali;if(m)m.morale=Math.min(100,(m.morale||0)+5);rgMeet(G2,"chaba",2);G2.flags.chabaMali=1;}},
  {n:"nar",t:"茉莉 士气 +5 · 茉莉和查芭和好了"}]
 :[{n:"nar",bg:"pier_south",t:"回去之前，查芭带经理坐到敦萨码头的尽头，等最后一班渡轮"},
  {n:"chaba",f:"sad",l:"casual",t:"……小时候，猜也隔壁家有个妹妹，很爱哭，搬家时没说再见"},
  {n:"chaba",f:"happy",l:"casual",t:"现在大概长大了……大概在哪里打拳吧"},
  {fx:G2=>rgMeet(G2,"chaba",2)}];}};
RG_POST.south="经理\n\n跟那伽说了，叫他们撤掉用哥哥的事拍的广告\n\n撤了\n\n哥哥要谢谢诗里猜拳馆，他说坐着轮椅在擂台边看的那天，是船翻了以后最好的一天\n\n奖杯在经理那里了，好好照顾\n\n— 查芭\n\nP.S. 十一封信都寄给茉莉了";
RG_CHAT.chaba=[
 {id:"cb_sea",x:[
  ["……今天浪高",[["出海要小心哦",2,"……不出海，在家，在想……算了"],["在沙滩练跑吗",1,"跑了，十圈"],["嗯",0,"…"]]],
  ["哥哥叫我传讯息的",[["你哥哥真好",1,"……他自己说的，不是我"],["很高兴你传讯息来",2,"……知道了"],["有什么事吗",0,"没事"]]],
  ["去练习了",[["去吧，再传讯息给我哦",2,"……嗯"],["加油！",1,"嗯"],["好",0,"…"]]]]},
 {id:"cb_bro",x:[
  ["哥哥能站十秒了，今天",[["太棒了！帮我跟他说",2,"说了，哥哥哭了……我也是，一点点"],["越来越好了呢",1,"……嗯，医生也这么说"],["才十秒啊",0,"……十秒很久"]]],
  ["哥哥想来看诗里猜拳馆",[["随时都可以来，我做好坡道等他",2,"……坡道，跟哥哥说，他一定会高兴"],["欢迎欢迎",1,"嗯，谢啦"],["很远吧",0,"……知道"]]],
  ["谢谢，经理",[["不用谢啦",1,"……还是谢谢"],["查芭也常常传讯息来嘛",2,"……试试看"],["不客气",0,"嗯"]]]]},
 {id:"cb_food",x:[
  ["吃过鱼肠咖喱了吗",[["还没吃过",1,"……从来没吃过？来普吉，带你去"],["对我来说太辣了",1,"弱"],["也寄一点来拳馆嘛",2,"……寄了，两罐，明天到"]]],
  ["家门口的古早咖啡店，热茶最好喝",[["好想一起去坐坐",2,"……有一个空位，在我旁边"],["早上喝热茶不错",1,"嗯，每天早上"],["我比较喜欢咖啡",0,"……知道了"]]],
  ["饿了，先去吃",[["多吃一点哦",1,"嗯"],["拍张照给我看",2,"……（传来一张海南鸡饭的照片，没有文字）"],["好",0,"…"]]]]},
 {id:"cb_mali",x:[
  ["茉莉一天传二十则讯息来",[["你有回吗",1,"有……一天一则"],["茉莉等了你十几年耶",2,"……知道，会多回，变两则"],["会不会太多？",0,"……不多"]]],
  ["茉莉打得好很多了，经理教得好",[["是茉莉自己厉害",2,"……说的一样，跟茉莉讲经理的话一样"],["是丹师傅教的",1,"丹师傅也是"],["谢谢夸奖",0,"嗯"]]],
  ["茉莉拜托你了",[["我一直都有照顾她",2,"……相信"],["查芭也自己来看看啊",1,"……会来"],["茉莉长大了",0,"……还是小孩"]]]]},
 {id:"cb_naka",x:[
  ["那伽又寄合约来了",[["先别签，让琳看看",2,"……寄给琳了，画了十二处红线"],["钱多吗",0,"……不在乎钱"],["不想签就不用签",1,"不签"]]],
  ["格立先生一直笑……不喜欢",[["一直笑的人最可怕",2,"……经理也这样想"],["他人也不错啊",0,"……不是"],["小心点哦",1,"有在小心"]]],
  ["……跟经理聊完，就睡得着",[["那每天晚上都传来吧",2,"……知道了"],["真是好梦",1,"嗯，晚安"],["快睡吧",0,"…"]]]]}];
CHAT.chaba=RG_CHAT.chaba;
/* v1.90 round 9: the Central Plains in full — Alicia's live stream on the first trip, Lopburi's monkeys, the draft Naka League contract (Rin's story) at Suphan, a richer visit, her post after the cup and Alicia's chats. */
RG_ARRIVE.central=(G,D)=>{const rin=rgInT(G,"rin"),me=G.F[(G.region.trip||{}).fid];G.region.alClip=1; /* v1.91.274 (Man): Mr. Krit's cut clip — she starts out set against Sirichai */
 const A=rgLine("alicia");return [
  {n:"nar",bg:"camp_hanuman",t:`在前往${D.name}的路上，拳馆的车在华富里哈努曼拳馆前被拦了下来，环形灯和自拍棒上的镜头都架好了，却没有开直播`},
  A("pout","是诗里猜拳馆吧，我是哈努曼拳馆的艾丽西亚，不用下车，我不会讲很久"),
  {n:"npc",who:"吉先生 私人经纪人",img:"krit",t:"艾丽西亚可是全国女子泰拳的门面，贵拳馆经理说过的那句话，她没办法当没听到"},
  A("pout","我看过你的访问影片了，就是那句：“女拳手能卖，是靠脸蛋”"),
  A("angry","我这辈子一直被人这样说，没想到会从女子拳馆经理的口中听到",{choice:[
    {t:"“那句话还没说完”",fx:G2=>rgMeet(G2,"alicia",1),then:[A("pout","影片不会说谎，我看到你亲口说的")]},
    {t:"“可以让我看看影片吗”",fx:G2=>rgMeet(G2,"alicia",1),then:[{n:"nar",t:"影片长六秒，从句子中间剪进去，在说完之前就切掉了"},A("pout","六秒就够了")]},
    {t:"不反驳，听她说完",fx:G2=>rgMeet(G2,"alicia",2),then:[A("pout","……至少你听完了")]}]}),
  ...rgIf(rin,[{n:"rin",f:"pout",l:"casual",with:"alicia",t:"这支影片六秒，那场访问有十四分钟，我记得，因为我也在那个房间里"},
    A("pout","……你是这间拳馆的人，当然会这么说")]),
  A("angry","我会在中部每一座擂台赢过你们拳馆，让观众看到，女子泰拳不是拿来卖的"),
  A("pout","……这个府的冠军以前在我们拳馆练过，直拳厉害，可是不喜欢挨低踢，我不是在帮你，只是不想看到谁因为不知道而输"),
  {fx:G2=>{if(me)me.morale=Math.min(100,(me.morale||0)+3);}},
  {n:"nar",t:me?`${me.name}记住了艾丽西亚的建议 · 士气 +3`:"大家都记住了艾丽西亚的建议"},
  {n:"coach",t:"这孩子生我们的气，却还是给我们指路……我看她心肠不坏，倒是有人喂了她错的东西"}];};
RG_TRIPX.lopburi={bg:"lopburi_monkeys",steps:G=>{const top=rgTopGirl(G),fah=rgInT(G,"fah");return [
  {n:"nar",t:"那天傍晚，全馆顺路去三峰塔买伴手礼，还没下车，一大群猴子就跳上车顶，有十几只"},
  {n:"nar",t:"最大的那只猴子整袋抢走伴手礼点心，坐在电线杆上当着大家的面拆来吃"},
  fah?{n:"fah",f:"angry",l:"casual",t:"喂！那是珐的点心！现在就下来，不然珐把你从杆子上踢下来！"}:{n:"coach",t:"别去抢，等一下它再叫五十只来"},
  {n:"nar",t:"另一只猴子拿了晾在车后的手带，像拳手一样缠在头上，对着大家摆出防守架势"},
  ...(fah?[{n:"fah",f:"surprised",l:"casual",t:"它的防守比馆里新来的还好"}]:[]),
  ...(top?[{n:top.id,f:"happy",l:"casual",t:"先拍照！这支影片一定要放上拳馆粉丝页！"}]:[]),
  {n:"coach",t:"算了……明年再来要手带，它大概已经当上华富里冠军了"},
  {fx:G2=>{for(const f of roadRiders(G2))f.morale=Math.min(100,(f.morale||0)+2);}},
  {n:"nar",t:"大家笑到肚子痛 · 全员士气 +2 · 少了一副手带"}];}};
RG_TRIPX.suphan={bg:"hotel_room",steps:G=>{const rin=rgInT(G,"rin");return rin?[
  {n:"nar",t:"晚上十点，有人敲房门，艾丽西亚站在门口，戴着连帽衣的帽子，手里拿着厚厚的资料夹"},
  {n:"alicia",f:"sad",l:"casual",t:"抱歉这么晚来……可以借一下琳吗，一小时就好"},
  {n:"alicia",f:"sad",l:"casual",with:"rin",t:"这是那伽联赛的合约草案，我的经纪人说非常好，叫我这星期内签，你很会读合约对吧，帮我看看"},
  {n:"rin",f:"happy",l:"casual",t:"好的，请给我红笔和一杯咖啡"},
  {n:"nar",t:"一小时变成三小时，四十页纸摊满整张床，琳画了二十三处红线"},
  {n:"rin",f:"sad",l:"casual",t:"第9条，拳手影像与内容的收入，公司拿百分之七十，拳手拿百分之三十，合约期间都是"},
  {n:"rin",f:"sad",l:"casual",t:"第21条，合约期十年，自动续约，要解约的话，得付相当于过去三年收入的违约金"},
  {n:"rin",f:"sad",l:"casual",t:"还有第14.3条……跟绿信封里的一字不差，比赛数据、影像、声音，永远归关联公司所有"},
  {n:"alicia",f:"sad",l:"casual",t:"……百分之三十，十年，永远，我的经纪人说这是“业界标准”"},
  {n:"rin",f:"happy",l:"casual",t:"数字我看得懂，可是我不知道业界是不是真的这样签，你比我清楚"},
  {n:"alicia",f:"happy",l:"casual",t:"……没有人这样签的，好拳馆至少给拳手一半，而且没有人敢在运动员合约里写“永远”两个字"},
  {n:"nar",t:"艾丽西亚从琳手上拿过红笔，亲手把第9条、第21条和第14.3条又圈了一次",choice:[
    {t:"“你们两个加起来，就是全国最会读合约的了”",fx:G2=>{add(G2,"rin","bond",2);rgMeet(G2,"alicia",1);},then:[{n:"rin",f:"flustered",l:"casual",t:"……资料还不足以下这个结论，不过我不反驳"}]},
    {t:"“艾丽西亚，接下来要怎么处理”",fx:G2=>{rgMeet(G2,"alicia",2);add(G2,"rin","bond",1);},then:[{n:"alicia",f:"happy",l:"casual",t:"就带着这些红笔痕迹寄回去，还有……可能得找新的经纪人了"}]}]},
  {n:"alicia",f:"flustered",l:"casual",with:"rin",t:"琳……谢谢你，我从来没有这么聪明的朋友，我身边的人都只在点阅数上聪明"},
  {n:"rin",f:"flustered",l:"casual",t:"朋友……已记录"},
  {fx:G2=>{add(G2,"rin","bond",2);const r=G2.F.rin;if(r)r.morale=Math.min(100,(r.morale||0)+5);rgMeet(G2,"alicia",2);G2.flags.rinAlicia=1;}},
  {n:"nar",t:"琳 士气 +5 · 琳和艾丽西亚成为朋友"}]
 :[{n:"nar",t:"晚上十点，艾丽西亚来敲房门，手里拿着厚厚的合约资料夹"},
  {n:"alicia",f:"sad",l:"casual",t:"是那伽联赛的合约，经纪人叫我这星期内签……你可以帮我把第14.3条念出来吗，我自己读，手会抖"},
  {n:"nar",t:"经理慢慢念出声，跟绿信封里的那句一字不差，艾丽西亚静静合上资料夹"},
  {n:"alicia",f:"happy",l:"casual",t:"……谢谢你，我知道该怎么处理它了"},
  {fx:G2=>rgMeet(G2,"alicia",2)}];}};
RG_POST.central="通知：艾丽西亚（@alicia.hanuman）发布了新贴文\n\n“谢谢大家为中部冠军争夺战加油，奖杯已经到诗里猜拳馆了，他们的每一拳都配得上它\n\n有传言说我跟新联赛签约了，我在这里直接回答：我还没有跟任何人签约\n\n而且，凡是写着‘永远’的东西，我都不会签”\n\n— 一小时内 48,000 个赞\n\n接着又来了一则私讯：“看到贴文了吧……不用回，只是想让你比别人先看到”";
RG_CHAT.alicia=[
 {id:"al_live",x:[
  ["昨晚的直播有两万人看，可是一半的留言都在问：“诗里猜的经理在哪里”",[["跟他们说我在工作",1,"……说了，观众狂按失望"],["那下次直播邀请我啊",2,"不行！……不然观众会以为我们……不行不行"],["别管留言了",0,"不能不管，那是我的工作"]]],
  ["赞助商团队要我一天对着镜头笑三小时",[["一定很累，休息一下吧",2,"……你是第一个叫我休息，而不是叫我再笑一点的人"],["你笑起来本来就很美",1,"我知道……不过谢谢"],["工作就是工作",0,"……对，工作就是工作"]]],
  ["我先去练习，是真的练习，不是练习拍影片",[["好好练",1,"当然"],["也传真的练习影片给我看啊",2,"……没有人看过的影片，只传给你一个人哦"],["好",0,"拜拜"]]]]},
 {id:"al_rin",x:[
  ["琳寄来我的出拳分析表，十七页",[["琳很喜欢你，才会做到这种程度",2,"……真的吗，那我十七页全部都读"],["读得完吗",1,"读了两页，剩下的打电话问琳"],["会不会太多？",0,"琳说这是精简版"]]],
  ["我约琳去吃自助餐，她每盘都数卡路里",[["那就是琳",1,"对啊，而且她还吃得比我多"],["你们俩很合得来",2,"……我从来没有过不在乎点阅数的朋友，很自在"],["那好吃吗",0,"好吃"]]],
  ["别跟琳说我告诉你哦",[["绝对不说",1,"说好了哦"],["来不及了，琳什么都知道",2,"……也是，琳大概从一开始就算好了"],["已经说了",0,"经理！！"]]]]},
 {id:"al_hanuman",x:[
  ["哈努曼拳馆每天都有猴子来偷拳套，今天整副都拿走了",[["华富里的猴子也偷过我们的手带",2,"哈哈，那现在那群猴子大概可以自己开拳馆了"],["拳馆叫哈努曼，也是应该的",1,"……好笑，我真的笑出声了"],["怎么不赶走",0,"赶不走，这里的猴子是城市的主人"]]],
  ["我们拳馆的“哈努曼献戒”，师傅说我做得是十年来最漂亮的",[["又漂亮又有力",2,"……你有说到“有力”，我会记住的"],["师傅有眼光",1,"师傅有眼光"],["光漂亮赢不了哦",0,"……我知道，不用强调"]]],
  ["有空也来哈努曼拳馆嘛，我带你逛……只是以主人的身份",[["我当然去",2,"……我不会跟团队说，这样就没有镜头了"],["可以带全馆去吗",1,"可以啊，不过猴子一定会喜欢你胜过我"],["有空的话",0,"……知道了"]]]]},
 {id:"al_mgr",x:[
  ["我把经纪人开除了，就是叫我签那伽联赛合约的那个",[["你决定得对",2,"……我很怕，不过听你这样说就好多了"],["那以后谁来管你的工作",1,"现在我自己来，合约由琳帮忙看"],["你很有勇气",1,"我就说吧！"]]],
  ["……诗里猜拳馆的经理，也照顾别馆的拳手吗，随口问问",[["如果是你，随时欢迎",2,"……只是随口问问！别误会！……不过我记住了"],["我们拳馆很小哦",1,"是赢得了我的小拳馆"],["不接受",0,"……只是随口问的"]]],
  ["把我问的话忘掉哦！",[["已经忘不掉了",2,"……那记着也可以"],["好，忘了",0,"……忘得真快啊"],["忘了，不过记下来了",1,"经理！"]]]]},
 {id:"al_night",x:[
  ["今晚我没直播，一个人坐在水边看萤火虫",[["好像坐船那晚",2,"……你还记得，我以为只有我记得"],["不直播也很好",1,"对啊，好安静"],["小心蚊子",1,"擦防蚊液了，哈哈"]]],
  ["如果有一天没有人看我的直播了，你还会看吗",[["当然会看，就算只剩我一个观众",2,"……一个观众就够了"],["观众不会不见的",1,"你在闪躲，不过还是谢谢"],["不知道",0,"……会不会太直接了"]]],
  ["我去睡了，不要用贴图回哦，这样我就不用再回",[["（传贴图）",1,"……回了，满意了吧（爱心贴图）"],["真是好梦",2,"……晚安，经理"],["好",0,"晚安"]]]]}];
CHAT.alicia=RG_CHAT.alicia;
/* v1.91.135 (Man): chats that only open once she has moved into the camp; the old problem chats close once that problem is behind her */
{const J=G=>!!(G.region&&G.region.joined),inJ=c=>G=>!!(J(G)&&G.region.joined[c]),notJ=c=>G=>!inJ(c)(G),L=c=>G=>!!(inJ(c)(G)&&G.region.lov&&G.region.lov[c]!=null);
for(const [c,id] of [["baibua","bb_vector"],["chaba","cb_naka"],["alicia","al_mgr"]]){const t=(RG_CHAT[c]||[]).find(x=>x.id===id);if(t)t.when=notJ(c);}
{const t=RG_CHAT.alicia.find(x=>x.id==="al_mgr");if(t){const w=t.when;t.when=G=>w(G)&&rgKritOut(G);}} /* v1.91.275: "I fired my manager" only once she has */
const ADD={
 baibua:[
  {id:"bb_j_room",when:inJ("baibua"),x:[
   ["我在拳馆的房间朝着素贴山，每天早上醒来都看得到山上的寺庙",[["那间是特地选给你的",2,"……真的吗，我还以为是巧合"],["喜欢吗",1,"喜欢，像另一个家"],["等一下帮你装窗帘",1,"不用，我喜欢早晨的光"]]],
   ["卡蒂从五点就来敲我房门，邀我去跑步",[["跟卡蒂去跑吧，会更要好的",2,"嗯，跟卡蒂跑步很好玩，不过她跑得好快"],["五点会不会太早",1,"在家里我每天四点半就起床了，嘻嘻"],["我叫卡蒂轻一点",0,"没关系，我不介意"]]],
   ["谢谢你，特地到他绍来接我",[["接几次都可以",2,"……经理老是这样讲，我会害羞到没办法练习哦"],["欢迎来到诗里猜拳馆",1,"好！我会让拳馆以我为傲"],["不用谢啦",1,"该道谢的是我"]]]]},
  {id:"bb_j_spa",when:inJ("baibua"),x:[
   ["妈妈传来水疗馆的照片，每间房都坐满客人",[["因为拜布守住了它",2,"是经理和全馆一起帮忙的，我一个人做不到"],["替你妈妈高兴",1,"妈妈也要我跟经理说谢谢"],["哪天放假去按摩好了",2,"随时来，我亲自帮你按，不收钱"]]],
   ["现在没有人来捣乱了，我这一年来第一次睡得那么熟",[["你也该好好休息了",2,"……嗯，谢谢你"],["要是又有人来，跟我说",2,"我会第一个告诉经理"],["那就好",1,"那只 "]]],
   ["今晚我煮咖喱面给全馆吃哦",[["是那家秘密小店的咖喱面吗",2,"一样的配方！我去跟老板娘要来的"],["我帮忙切洋葱",2,"好！六点到厨房来哦"],["等不及了",1,"好！"]]]]},
  {id:"bb_j_miss",when:L("baibua"),x:[
   ["经理明明就住隔壁，我还是会打字给你",[["随时都可以传",2,"……嗯，比起说话，我比较喜欢打字，这样脸红就看不见"],["出来房门口聊也可以啊",2,"不要啦！卡蒂坐在那里"],["我也是同样的心情",2,"……我又没说想你，不过是啦"]]],
   ["明天我要比赛，给我一点鼓励",[["莲花开了就一定会赢",2,"嘻嘻，用我的招式名来鼓励我吗，很有效哦"],["打得开心，别受伤哦",2,"好，我会完完整整地回来"],["加油！",1,"好！"]]],
   ["晚安……小莲去睡了",[["晚安，小莲",2,"……睡前这样叫，我会睡不着的"],["明天早上见",1,"嗯，在训练场哦"],["也要梦到我哦",2,"都说了我会睡不着啦！"]]]]}],
 tabtim:[
  {id:"tt_j_camp",when:inJ("tabtim"),x:[
   ["经理！我把妈妈的丝绸贴满整个房间了，是全馆最漂亮的房间！",[["让我去看看",2,"来啊！房间收好了……差不多收好了"],["比珀洛伊的房间漂亮吗",2,"当然！不要跟珀洛伊说哦，哈哈"],["别贴太多，小心失火",0,"丝绸没那么容易烧啦！……大概"]]],
   ["珀洛伊教我用勾拳了，说光会踢不够",[["珀洛伊和塔婷，两个呵叻人称霸拳馆了",2,"对！呵叻队！"],["听珀洛伊的没错",1,"有在听啦，虽然有点凶"],["不过你的踢腿本来就很好了",1,"对嘛！我也这么想，哈哈"]]],
   ["住在这间拳馆比我想的还好玩，谢啦",[["很高兴塔婷来了",2,"我也很高兴来了！真的好玩"],["拳馆热闹好多",1,"哈哈，因为我来了嘛！"],["我都还没做什么呢",1,"你做很多了，只是自己不知道"]]]]},
  {id:"tt_j_nil",when:inJ("tabtim"),x:[
   ["宁哥传了一个贴图给我！一个耶，经理！",[["踏出第一步了",2,"对！是橘猫的图……他还记得我叫橘猫"],["快回他啊",2,"回了！回了十个贴图，哈哈"],["只是个贴图嘛",0,"经理不懂啦！对宁哥来说，这已经非常多了"]]],
   ["碧哥问放假可不可以来拳馆玩",[["来啊，非常欢迎",2,"耶！我跟他说，带他去吃拳馆门口的凉拌木瓜"],["叫他也来一起练习",2,"哇，碧哥一定会喜欢"],["先问卡蒂",0,"为什么要问卡蒂啊，哈哈，好啦"]]],
   ["我希望有一天，我们三兄妹能再站上同一座擂台",[["那天会来的",2,"……谢谢你，我相信你"],["我一定会在擂台边加油",2,"要坐第一排哦！"],["得先等宁哥离开那伽联赛",1,"嗯……我知道，不过我可以等"]]]]},
  {id:"tt_j_love",when:L("tabtim"),x:[
   ["经理！昨晚直播有人问你有没有对象，我帮你回答了！",[["你怎么回答？",2,"我说有了！对象超会踢，哈哈，就是我啦"],["别乱回答啦",1,"我只回答有而已！……外加笑得很灿烂"],["塔婷就是塔婷",2,"就是我啊！"]]],
   ["今晚满月哦，要不要跟我到拳馆门口看",[["现在就去",2,"快来！我还带了芒果糯米饭"],["等我忙完",1,"好，我等你，不过别太久哦"],["已经想睡了",0,"不行！月亮不等人哦！"]]],
   ["晚安……不准梦到别人哦",[["只梦到橘猫",2,"哈哈，很好！晚安"],["别威胁我啦",1,"没有威胁！只是提醒，哈哈"],["晚安",1,"晚安！"]]]]}],
 alicia:[
  {id:"al_j_camp",when:inJ("alicia"),x:[
   ["Morning. 我房间没冷气，可是有窗户……没关系，I'll live.",[["我帮你装冷气",1,"No no. 我想试试真正像拳手一样生活一次"],["那扇窗看日出很漂亮哦",2,"……真的，今天早上我醒来看了，好久没看到这样的了"],["受得了吗",1,"I'm tougher than I look."]]],
   ["Rin 帮我做了练习表，还有图表，Who does that?",[["琳啊",2,"Ha. Fair. 表格也做得很好，比我以前拳馆的还好"],["照琳的做就对了",1,"Already am. 她比韩国的训练师还凶"],["别让琳知道你在抱怨",1,"My lips are sealed."]]],
   ["这里没有人叫我要笑，It's… weird. In a good way.",[["想笑的时候再笑就好",2,"……Thank you. 那正是我一直想要的"],["不过你笑起来很美",1,"Don't push it. ……谢谢"],["这里不是经纪公司",2,"Yeah. 这里是拳馆，I love it."]]]]},
  {id:"al_j_song",when:inJ("alicia"),x:[
   ["我写好半段歌了，不是别人写给我的，是我自己写的",[["可以听吗",2,"Not yet. 写完你是第一个听到的，Promise."],["关于什么的",1,"关于一个逃出来当拳手的人……Too obvious?"],["好厉害",1,"Thanks. 你都还没听呢，哈"]]],
   ["唱片公司打电话来，说如果我想回去，有演唱会等着",[["你想回去吗",2,"……不是现在，现在我想打完这个赛季"],["两样都可以做啊",2,"Boxing and music. Why not both? 你讲得跟梅贝尔一样，哈"],["继续留在拳馆吧",1,"I'm staying. Don't worry."]]],
   ["粉丝开始传我戴蒙空的照片来了，不再是演唱会的照片",[["真正的粉丝到哪里都会跟来",2,"……Yeah. 他们一直都在我身边，我很幸运"],["蒙空很适合艾丽西亚",2,"I know, right? 哈哈"],["那就好",1,"Mm."]]]]},
  {id:"al_j_love",when:L("alicia"),x:[
   ["抱歉这么晚传讯息，我睡不着，只是想跟你聊聊",[["随时都可以聊",2,"……That's dangerous. 我会每天晚上都传哦"],["怎么了吗",2,"Nothing's wrong. That's the weird part. 一切都太好了"],["明天还有晨练哦",0,"Fine, fine. Good night, coach."]]],
   ["歌写完了，歌名就是这间拳馆的名字，Don't laugh.",[["我不笑，我很感动",2,"……Okay. 今晚唱给你一个人听哦"],["唱给全馆听嘛",1,"Maybe later. 第一个一定要是你"],["拳馆的名字也能当歌名啊",1,"I can do anything. 你知道的"]]],
   ["Good night. ……你知道吗，在没有人看的时候还在我身边的人，才是最重要的人",[["我会一直在这里",2,"I know. That's why it's you."],["晚安，艾丽西亚",1,"Good night."],["看直播的三十万人也算吧",0,"Ha. 不算"]]]]}],
 chaba:[
  {id:"cb_j_camp",when:inJ("chaba"),x:[
   ["房间在茉莉隔壁，茉莉整晚都在讲话",[["你们感情真好",2,"……嗯，从小就好，不是在怪她，只是很困"],["要换房间吗",0,"不，不用"],["至少不寂寞",2,"……真的，不寂寞"]]],
   ["没有海，不过有滨河也行",[["放假带你去看河",2,"……走"],["想念大海吗",2,"每天都想，不过没关系"],["清迈很冷吧",1,"冷，我穿了三层"]]],
   ["谢谢，让我来",[["欢迎，查芭",2,"……嗯"],["全馆都很高兴",2,"我到的时候茉莉哭了……我也差一点"],["不用谢",1,"要谢"]]]]},
  {id:"cb_j_bro",when:inJ("chaba"),x:[
   ["哥哥传照片来，他能上船了，腿没抖",[["替你哥哥高兴",2,"……我也高兴，哭了一点点，不能跟别人说"],["邀哥哥来拳馆啊",2,"哥哥说等退潮就来……好开心"],["查芭帮了哥哥很多",1,"不是我，是哥哥自己做到的"]]],
   ["已经没有人跟着我家的船了，码头很安静",[["因为查芭抗争了",2,"……因为不是一个人抗争"],["要是又有人来，跟我说",2,"说"],["那就好",1,"嗯"]]],
   ["我学会新绳结了，要教你吗",[["教我",2,"来训练场，带绳子来"],["什么结",1,"不会松的结，暴风雨来了也不会松"],["改天",0,"……嗯"]]]]},
  {id:"cb_j_love",when:L("chaba"),x:[
   ["睡了没",[["还没，在等查芭传讯息",2,"……又没叫你等……你在等吗"],["正要睡",1,"嗯，睡吧"],["怎么了",1,"没什么，只是问问"]]],
   ["今天练得很累，可是看到你的脸就不累了",[["你也会讲这种话啊",2,"……删不掉了，忘掉"],["每天都见得到面啊",2,"那就每天都不累"],["去休息吧",1,"嗯"]]],
   ["晚安，我的人",[["晚安，查芭",2,"……打得好"],["我是你的人吗",2,"对，绑好结了，不会松"],["晚安",1,"嗯"]]]]}]};
for(const c in ADD){RG_CHAT[c]=RG_CHAT[c]||[];for(const t of ADD[c])if(!RG_CHAT[c].some(x=>x.id===t.id))RG_CHAT[c].push(t);if(typeof CHAT!=="undefined")CHAT[c]=RG_CHAT[c];}}

/* ---------- v1.90 limit break: a fighter with every stat at 20 (Lv.20+) leaves camp for two weeks of training and comes back with a ceiling of 25 ---------- */
const LB_CAP=25;
const lbFull=f=>!!f&&ATTRS.every(([k])=>f.a[k]>=19.95);
const LB_COST=150000; /* v1.91.26 (Man): limit-break training should cost a lot */
function lbBlock(G,f){if(!G.region)return "四地区冠军赛的剧情还没开放";if(stCap(f)>=LB_CAP)return "已经突破极限";if(!lbFull(f))return "所有能力值都要满 20";
  if((f.lvl||1)<20)return "需要 Lv.20 以上";if(isAway(G,f.id))return "还不在拳馆";if(f.injury)return "先等伤好";
  if(G.bookings.some(b=>(b.a===f.id||b.b===f.id)&&b.week>=G.week&&b.week<=G.week+2))return "2 周内有比赛，请先取消或打完";
  const T=G.region.trip;if(T&&T.abs!=null&&T.abs-absWeek(G)<=2)return "2 周内全馆有地区行程";if(G.cash<LB_COST)return `金钱不足 · 需要 ${fmt(LB_COST)}`;return "";}
function lbCardHTML(f){if(!G.region||f.camp!=="player")return "";
  if(isAway(G,f.id)&&f.lbTrip)return `<div class="lbcard"><h4>✦ 修行中</h4><p class="meta">${esc(f.name)}回拳馆还有 ${awayLeft(G,f.id)} 周 · 不练习，不接比赛</p></div>`;
  if(stCap(f)>=LB_CAP||!lbFull(f))return "";const why=lbBlock(G,f);
  return `<div class="lbcard"><h4>✦ 突破极限</h4><p class="meta">所有能力值已满 20 · 离馆修行 2 周（不练习，不接比赛），之后能力值上限会提升为 ${LB_CAP}</p>
    <p class="meta">师傅谢礼、住宿、伙食、交通，合计 <b class="goldt">${fmt(LB_COST)}</b></p>
    <p class="meta">超过 20 的部分成长较慢，需要长时间练习</p>${why?`<p class="meta redt">${why}</p>`:""}<button class="btn primary" data-act="lbgo" data-v="${f.id}" ${why?"disabled":""}>送去修行 ▸</button></div>`;}
const LB_GO={
 kati:[{n:"coach",t:"卡蒂，能力全满了，在拳馆继续练也只能维持"},{n:"coach",t:"我认识一位老和尚，在翁贵那边山上的寺庙，他年轻时跟猜爷爷打过，你去跟他住两个星期"},
  {n:"kati",f:"sad",t:"两个星期……我从来没有离开拳馆那么久过"}],
 mali:[{n:"coach",t:"茉莉，能力全满了，猜也有位老拳师，现在还在教传统的三宫步"},{n:"mali",f:"happy",t:"回猜也吗～阿嬷一定很高兴，不过茉莉会想念大家的！"}],
 rin:[{n:"coach",t:"琳，你的数字到顶了，照老方法练不会再上升"},{n:"rin",f:"happy",t:"我知道，而且已经计划好了，曼谷两个星期，就在我十九岁被击倒的那间拳馆"},
  {n:"rin",f:"sad",t:"我要再次站上同一座擂台……那是我唯一还没解开的变数"}],
 ploy:[{n:"coach",t:"珀洛伊，能力全满了，要不要回呵叻两个星期，我打电话跟你爸爸谈过了"},{n:"ploy",f:"sad",t:"我没有想回去啦……不过爸爸每个星期都打电话来问，孩子还跑得上山吗"}],
 fah:[{n:"coach",t:"珐，能力全满了，想去哪里练两个星期吗"},{n:"fah",f:"happy",t:"因他农山！珐每天早上都要跑上山顶，绝对没有人追得上！"}]};
const LB_BACK={
 kati:[{n:"nar",t:"两个星期后，卡蒂在天未亮时走回拳馆，皮肤晒黑了，手上缠着旧旧的白布"},{n:"kati",f:"happy",t:"老和尚叫我每天挑水上山一百趟，一天都没打过沙包"},
  {n:"kati",f:"sad",t:"最后一天他说，猜爷爷不是没把我教完，是把最后一招留给我自己去找"},{n:"coach",t:"那找到了吗"},{n:"kati",f:"happy",t:"还没，不过我知道它不在二十那里了"}],
 mali:[{n:"nar",t:"茉莉带着一个大保丽龙箱回来，阿嬷做了米线配鱼肠咖喱，让她带给全馆"},{n:"mali",f:"happy",t:"老师傅叫茉莉每天在田埂上走三宫步，到最后一天，一次都没有掉进泥巴里哦～"},
  {n:"mali",f:"happy",t:"现在茉莉不用想就能走近对手了，腿自己会走！"}],
 rin:[{n:"nar",t:"琳带着一本新笔记本回来，每一页都是空白"},{n:"rin",f:"happy",t:"我站上同一座擂台了，这次什么都没有数，只是打"},
  {n:"rin",f:"flustered",t:"实验结果：恐惧减少约百分之九十……剩下的百分之十，我会留着提醒自己"}],
 ploy:[{n:"nar",t:"珀洛伊穿着新跑鞋回来，旧的在山上跑坏了"},{n:"ploy",f:"happy",t:"爸爸每天帮我计时跑上山，最后一天，我破了爸爸年轻时的纪录"},
  {n:"ploy",f:"flustered",t:"爸爸没有夸我……只是把板子上自己的名字擦掉，写上我的名字"}],
 fah:[{n:"nar",t:"珐带着十包高山咖啡回来"},{n:"fah",f:"happy",t:"珐跑上山顶十四趟！最后一趟一个人看了日出"},
  {n:"fah",f:"flustered",t:"……然后好想念拳馆，不准跟别人说"},{n:"fah",f:"happy",t:"这咖啡是给大家的！你要付我钱哦！"}]};
const lbGo=(f)=>LB_GO[f.id]||[{n:"coach",t:`${f.name}，能力全满了，我会送你去认识的老拳师那里练两个星期`}];
const lbBack=(f)=>LB_BACK[f.id]||[{n:"nar",t:`${f.name}结束两个星期的修行回来，眼神比以前更沉稳`},{n:"coach",t:"不用说，我看你走路的样子就知道了"}];
function lbStart(G,id){const f=G.F[id];if(!f||lbBlock(G,f))return;const who=LB_GO[id]?id:"coach";
  playScene([...lbGo(f).map(x=>({l:"casual",...x})),{n:"nar",t:`要送${f.name}去修行 2 周吗？`,choice:[
    {t:`去吧，拳馆可以等 (${fmt(LB_COST)})`,fx:G2=>{if(G2.cash<LB_COST)return;G2.cash-=LB_COST;sendAway(G2,id,2,"train");G2.F[id].lbTrip=1;G2.log.push(`${f.name}离馆修行 2 周 · 支付 ${fmt(LB_COST)}`);},then:[{n:who==="coach"?"coach":id,f:"happy",l:"casual",t:"那两个星期后见！"}]},
    {t:"先不要",then:[{n:"coach",t:"好，我不急，准备好了再跟我说"}]}]}],()=>{save();render();},{bg:"camp",look:"casual"});}
/* weekly: the homecoming, else the first time someone hits the ceiling Kru Daeng points it out */
function lbWeek(G,done){const R=roster(G).concat(Object.values(G.F).filter(f=>f.lbTrip&&f.camp==="player"&&!roster(G).includes(f)));
  const back=R.find(f=>f.lbTrip&&!isAway(G,f.id));
  if(back){playScene([...lbBack(back).map(x=>({l:"casual",...x})),{fx:G2=>{const f=G2.F[back.id];f.cap=LB_CAP;f.potential=Math.max(f.potential||14,LB_CAP);f.lbTrip=0;f.awayBack=true;
      for(const [k] of ATTRS)f.a[k]=Math.min(LB_CAP,f.a[k]+.2);f.morale=Math.min(100,(f.morale||0)+10);G2.log.push(`${f.name} 突破极限 · 能力值上限 20 → ${LB_CAP}`);}},
    {n:"nar",t:`${back.name}突破极限 · 能力值上限 20 → ${LB_CAP} · 所有能力值 +0.2 · 士气 +10`}],()=>{save();done();},{bg:"camp",look:"casual"});return true;}
  const ready=roster(G).find(f=>!f.lbNote&&stCap(f)<LB_CAP&&lbFull(f)&&(f.lvl||1)>=20);
  if(ready){ready.lbNote=1;playScene([{n:"coach",t:`经理 ${ready.name}怎么练能力都不会再上升了，全部满 20`},{n:"coach",t:"我有个办法，去看她的能力页"},
    {n:"nar",t:"解锁：突破极限 · 可在拳手页 › 能力 查看"}],()=>{save();done();},{bg:"camp",look:"casual"});return true;}
  return false;}
/* ---------- v1.90 round 10: the Naka League team (names locked 18 Nov 2026 — see project doc claude/naka-league-team.md) ----------
   "Naka" is the family name of Krerk and Ladda only; the four team members are hired fighters from other disciplines.
   shape = stat offsets from the fitted level · grap/sub = takedown / submission game (0–20) · nlsk = the three skills the AI fires
   spl = special sheets (code effects if none) · td:1 = the throw sheet that plays on a takedown */
const NL={
 nia:{name:"奈雅·奥卡福",nick:"黑鼓节奏",art:"拳击",col:"#3a7bd5",sprite:"nl_nia",sty:"pressure",
  shape:{punch:3,kick:-6,knee:-5,elbow:-5,clinch:-4,guard:2,foot:3,counter:3,speed:2,iq:1},grap:0,sub:0,pfx:{dmg:{punch:.12},ctr:.04,evade:.02},
  nlsk:[{id:"nl_peek",name:"躲猫猫式",k:"def"},{id:"nl_liver",name:"肝脏重击",k:"atk",w:"punch"},{id:"nl_dempsey",name:"登普西摇摆",k:"atk",w:"punch"}],
  spl:[{img:"nl_nia_special",w:"punch",def:"登普西摇摆",npc:1,p:.5}],tip:"拳快又善于反击，但从没挨过踢腿和膝撞"},
 varya:{name:"瓦莉娅·索科洛娃",nick:"红熊",art:"桑搏 + MMA",col:"#d43a3a",sprite:"nl_varya",sty:"inside",
  shape:{clinch:3,power:3,dur:2,stamina:1,kick:-3,foot:-2,speed:-1},grap:18,sub:15,tdName:["双腿抱摔","过胯摔","德式背摔"],tdSty:["leg","hip","suplex"],subName:["足跟勾","膝十字固"],pfx:{gnp:.25},
  nlsk:[{id:"nl_double",name:"双腿抱摔",k:"td"},{id:"nl_suplex",name:"德式背摔",k:"td"},{id:"nl_heelhook",name:"足跟勾",k:"sub"}],
  spl:[{code:"suplex",def:"德式背摔",td:1}] /* v1.91.67 (Man): her signature throw is the suplex — code-animated from her own frames until a drawn suplex sheet arrives (the double-leg sheet nl_varya_special stays in the files) */,tip:"摔法重、擅长锁腿 · 一旦把人拖到地上就会打个不停"},
 meili:{name:"陈美丽",nick:"耀华力之龙",art:"功夫",col:"#e0662a",sprite:"nl_meili",sty:"footwork",
  shape:{kick:4,speed:3,foot:2,punch:1,clinch:-4,knee:-3,dur:-2},grap:0,sub:0,pfx:{dmg:{kick:.12},evade:.02},
  nlsk:[{id:"nl_shadowless",name:"无影脚",k:"atk",w:"kick"},{id:"nl_inch",name:"寸拳",k:"atk",w:"punch"},{id:"nl_crane",name:"鹤形拳",k:"def"}],
  spl:[{img:"nl_meili_kick",w:"kick",def:"无影脚",npc:1,p:.5},{img:"nl_meili_special",w:"punch",def:"寸拳",npc:1,p:.5}],tip:"踢得又快又远 · 被近身后只剩一半实力"},
 rosa:{name:"Corazón Rosa",nick:"粉红之心",art:"墨西哥摔角",col:"#ea5aa0",sprite:"nl_rosa",sty:"power",
  shape:{clinch:3,stamina:3,dur:3,power:1,guard:-2,counter:-2,iq:-1},grap:15,sub:10,tdName:["飓风剪腿摔","DDT"],tdSty:["rana","ddt"],subName:["拉米斯蒂卡"],pfx:{regen:.05,dmg:{elbow:.08}},
  nlsk:[{id:"nl_hurricanrana",name:"飓风剪腿摔",k:"td"},{id:"nl_mistica",name:"拉米斯蒂卡",k:"sub"},{id:"nl_moonsault",name:"月面空翻",k:"atk",w:"elbow"}],
  spl:[{img:"nl_rosa_special",def:"飓风剪腿摔",td:1}],tip:"非常耐打，喜欢表演摔技给观众看 · 防守常常打开"},
 /* boss: three forms, one per round (Man 18 Nov 2026) — 1 hood: heavy · 2 hood off: fast and sharp · 3 blood mode: the Naka family's sports medicine,
    she punches herself to boil the blood — red skin, red eyes, furious, very fast */
 ladda:{name:"拉达",nick:"绿色毒蛇",art:"MMA + 现代泰拳",col:"#3ddc84",sprite:"nl_ladda_hood",phR:[1,1,2,2,3]/* v1.91.9 (Man): 5 rounds — hood 1–2 · no hood 3–4 · blood mode 5 */,hpX:45,hurt:{def:.4,ev:.1,sta:.5,rec:1.1,rnd:14},venom:{max:4,hp:.22,sta:.5,prey:.06}/* v1.91.284 (Man): plays with her prey — dodges more while the venom does the work */ /* v1.91.279 (Man): repeats the weak spot — poison-like drain */,
  shape:{elbow:2,knee:1,clinch:2,iq:2,comp:2},grap:16,sub:16,tdName:["咬腿","咬腿摔"],tdSty:["leg","leg"],subName:["绞缠猎物","正面绞缠猎物"],pfx:{dmg:{elbow:.1},gnp:.15},
  nlsk:[{id:"nl_ld_double",name:"咬腿 (Snake Dive)",k:"td"},{id:"nl_ld_superman",name:"毒蛇突袭 (Viper Strike)",k:"atk",w:"punch"},{id:"nl_ld_rnc",name:"绞缠猎物 (Constrictor)",k:"sub"}],
  phases:[{n:1,fst:"power",sprite:"nl_ladda_hood",dmg:1.18,hit:-.01,ini:-1,say:"蟠蛇伺猎 — 拉达把帽子拉下遮住半张脸，静静不动……打出来的每一拳都像铁锤一样重"},
   {n:2,fst:"read",fall:"footwork",sprite:"nl_ladda",dmg:1,hit:.05,ini:3,ev:.04,say:"张开颈冠 — 拉达甩掉帽子，绿色长发散开，异色双瞳亮起，速度瞬间改变！"},
   {n:3,fst:"pressure",lvUp:1,sprite:"nl_ladda_blood",dmg:1.3,hit:.08,ini:4,ev:.03,self:5,blood:1,say:"拉达往自己脸上打了两拳 — 那伽的医术激活血液！绿粉色蒸气从身上冒出，只有粉红那只眼亮起，她笑了出来……Blood Venom！"}],
  spl:[{img:"nl_ladda_sp_superman",w:"punch",def:"毒蛇突袭",npc:1,p:.55,ph:1},{img:"nl_ladda_sp_headkick",w:"kick",def:"毒牙",npc:1,p:.55,ph:1},
   {img:"nl_ladda_sp_hoodnagapunch",w:"punch",def:"那伽之牙 (Naga Fang)",npc:1,p:.9,ph:1,prey:1},{img:"nl_ladda_sp_hoodnagakick",w:"kick",def:"Naga Slash · 那伽甩尾",npc:1,p:.9,ph:1,prey:1},
   {img:"nl_ladda_sp_nagapunch",w:"punch",def:"那伽之牙 (Naga Fang)",npc:1,p:.9,ph:2,prey:1},{img:"nl_ladda_sp_nagakick",w:"kick",def:"Naga Slash · 那伽甩尾",npc:1,p:.9,ph:2,prey:1}, /* v1.91.286 (Man's Phaya Naga art): once the venom is full she finishes the play with a naga strike */
   {img:"nl_ladda_sp_spinkick",w:"kick",def:"蛇尾抽击",npc:1,p:.55,ph:2},{img:"nl_ladda_sp_backfist",w:"punch",def:"蛇尾横扫",npc:1,p:.55,ph:2},
   {img:"nl_ladda_sp_bloodfist",w:"punch",def:"毒拳 (Toxin Fist)",npc:1,p:.6,ph:3},{img:"nl_ladda_sp_bloodkick",w:"kick",def:"毒液上涌 (Venom Rise)",npc:1,p:.6,ph:3},{img:"nl_ladda_sp_bloodslam",def:"那伽缠骨 (Naga Coil)",td:1,ph:3},{img:"nl_ladda_sp_awaken",def:"那伽之道",awaken:1,ph:3}],
  tip:"比赛中变换形态 · 第 1–2 回合 蟠蛇伺猎（戴帽，沉重） · 第 3–4 回合 张开颈冠（脱帽，极快） · 第 5 回合 Blood Venom · 反复打同一处让对手中毒，再退开绕圈等毒发作"}};
const NL_ORDER=["nia","varya","meili","rosa","ladda"];
/* build (or refresh) a team member sized against `me`: she wins about `p` of 5-round bouts, never above the ceiling `ceil` */
/* v1.91.78 (Man): the Naka team and the regional champions talk in their own voice after a bout, not the generic NPC lines */
if(typeof POST_BUBBLE!=="undefined")Object.assign(POST_BUBBLE,{
 nl_nia:{win:["鼓都还没打完一首呢","你的节奏比我慢了半拍，{foe}","回去好好练听节奏吧"],lose:["……我的鼓乱了节奏，一次就够输了","你读懂了我的节奏……不赖","下次我换一首"]},
 nl_varya:{win:["在地上，没有泰拳","你拍地拍得比我想的快，{foe}","熊抓到的东西不会放手"],lose:["……你不肯下地面，聪明","你的腿比资料上写的硬","下次我第一回合就要抓住你"]},
 nl_meili:{win:["看到我的脚了吗……没看到对吧","一寸就够了","要不要回耀华力吃饭，我请客"],lose:["……光快是不够的啊","师父一定会唠叨很久","你接得住我的腿，好胆识"]},
 nl_rosa:{win:["¡Olé! 你是这间仓库里倒得最漂亮的","粉红之心永不停止跳动！","别难过，给自己鼓鼓掌嘛！"],lose:["¡Ay! ……输了也要漂亮地鞠躬","我的面具还在，可是心已经认输了","你让观众替我欢呼了，¡Bravo!"]},
 nl_ladda:{win:["哈……结束了吗","血的颜色真漂亮呢","被尘螨咬还比较痛呢～","下一个，还有谁","就是这间拳馆，让四地区冠军拒绝爸爸的啊……好可爱","都还没开始玩呢","比资料说的弱一点点耶"],lose:["哈……好痛，真好玩","资料……不齐全，哈哈，我喜欢","下次我会陪你玩更久哦"]} /* v1.91.293: her cheerful-psycho voice */,
 baibua:{win:["谢谢你没有退，{foe}","他绍的手肘还很利哦","下次再来哦"],lose:["……我得回去重新练了","你真的变强了","没关系，爸爸应该会懂的"]},
 tabtim:{win:["厉害！不过还不是你的时候","输了别哭哦，塔婷也输过","要不要去吃凉拌木瓜，塔婷请客"],lose:["哎哟！痛，可是好玩","输了就得认，你真的猛","下次塔婷一定讨回来"]},
 alicia:{win:["可以关镜头了，结束了","我不是靠脸赢的哦","谢谢你认真跟我打"],lose:["……先关镜头，给我五分钟","你完全不在意镜头呢，很好","下次我不会再输了"]},
 chaba:{win:["……只差一点点","站得起来，就站","再练"],lose:["……痛，好","你不停，像海浪","……下次"]}});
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
 {n:"nar",bg:"camp",t:"一张金色邀请卡寄到拳馆，格立先生想请经理单独吃饭，地点在那伽能量大楼顶楼的餐厅"},
 {n:"nar",bg:"krerk_dinner",show:[{id:"npc:krerk"}],t:"长桌可以坐二十个人，却只摆了两副餐具，四面玻璃窗看得到整个曼谷"},
 {n:"npc",who:"格立先生",t:(R.cups||[]).length>=2?"一次大赛拿下两座奖杯，这样的小拳馆，我好久没见过了":"清迈来的小拳馆，能打到地区级，我好久没见过了"},
 {n:"npc",who:"格立先生",t:"我自己也打过拳，国家队，那一年，奥运门票已经在手上了"},
 {n:"npc",who:"格立先生",t:"出发前三个星期，球队的厢型车在路上打滑，我的膝盖碎成三块，医生说能走路就算有福气了"},
 {n:"npc",who:"格立先生",t:"那天晚上，我失去的不只是膝盖……不过那不是适合在餐桌上讲的事"},
 {n:"npc",who:"格立先生",t:"没有人有错，下雨，路滑……那是运气，仅此而已"},
 {n:"npc",who:"格立先生",t:"从那天起我答应自己，再也不让运气决定任何一位拳手的人生，钱、数据、科学，我全都要自己掌控"},
 {n:"nar",t:"他把绿金色资料夹推到面前，封面写着“合作伙伴合约”"},
 {n:"npc",who:"格立先生",t:`我想跟诗里猜拳馆合作 ${fmt(RG_DEAL_CASH)} 今天就给，换取担任你们拳手代理人的权利，从每一餐饭，到每一拳的数据`},
 {n:"nar",t:"绿金色资料夹就摆在面前",choice:[
   {t:"收下",fx:G2=>{G2.region.c2="deal";G2.cash+=RG_DEAL_CASH;},then:[
     {n:"npc",who:"格立先生",t:"很好的决定，我会尽全力照顾诗里猜拳馆"},
     rin?{n:"rin",f:"sad",l:"casual",t:"……签字前请让我先读合约，至少我可以知道，我们刚刚卖掉了什么"}:{n:"coach",t:"这么大一笔钱，我从没见过谁白白送人"}]},
   {t:"让我想一想",fx:G2=>{G2.region.c2="later";},then:[
     {n:"npc",who:"格立先生",t:"当然可以，我的大门永远为您开着"}]},
   {t:"拒绝",fx:G2=>{G2.region.c2="no";},then:[
     {n:"npc",who:"格立先生",t:"可惜了……不过我尊重"},
     {n:"nar",t:"他依然面带微笑，可是拉回资料夹的手，紧紧握到指节发白"}]}]},
 {n:"nar",t:"等电梯下楼的时候，对面电梯的门正要关上，里面站着一个绿头发的女孩，只有她一个人，还没看清脸，门就关了"},
 {fx:()=>{R.c2=R.c2||"later";}}];}
/* the week after the third cup: Pailin "forgets" a tablet */
function rgCup3(G){const R=G.region,rin=rgIn(G,"rin"),ploy=rgIn(G,"ploy"),kati=rgIn(G,"kati");return [
 {n:"nar",bg:"camp",t:"下雨的夜晚，派琳站在拳馆门口，没有撑伞"},
 {n:"pailin",f:"sad",t:"我不是来找谁的，只是路过"},
 {n:"nar",t:"她递出维克特的平板，画面上停着三个打开的档案"},
 {n:"nar",t:"第一个是那伽联赛合约的完整草案，第二个是那伽能量从去年起每个月汇进维克特帐户的汇款单，第三个是影片"},
 {n:"nar",bg:"naka_lab",t:"影片里，四个不同流派的女人在垫子上练习，拳击、桑搏、功夫、墨西哥摔角，第五个人戴着绿边黑帽，跟她们一对一练，一个一个把人放倒"},
 {n:"pailin",f:"sad",t:"研究经费、实验室费用、设备费……我以为他给钱，是因为跟我一样相信运动科学"},
 {n:"pailin",f:"sad",t:"可是他拿我收集的每一场比赛数据，去打造了那个人"},
 ...rgIf(ploy,[{n:"ploy",f:"sad",l:"casual",t:"姐……"},{n:"pailin",f:"sad",t:"什么都别说，珀洛伊，我知道自己很蠢"},{n:"ploy",l:"casual",t:"你不蠢，只是信错了人……就一次"}]),
 rin?{n:"rin",f:"sad",l:"casual",t:"那伽联赛合约第14.3条，也涵盖从维克特取得的数据，也就是说，所有跟维克特打过的拳馆的数据都算"}:{n:"coach",t:"跟维克特打过的所有拳馆的数据……都已经在那伽手上了啊"},
 {n:"coach",bg:"camp",t:"包括我们拳馆的"},
 /* v1.91.23 (Man): the money behind Phayak Thong is Krerk's — revealed on the same tablet */
 {n:"nar",t:"合约草案最后还有一页附件，标题写着“那伽能量旗下拳馆”，第一个名字是维克特，第二个是清迈的黄金虎拳馆"},
 {n:"nar",t:"开始持有黄金虎股份的日期，正是猜爷爷离开的那个月"},
 {n:"pailin",f:"sad",t:"这一页我从来没翻开过……我只签了有维克特名字的那几页"},
 ...rgIf(ploy,[{n:"ploy",f:"sad",l:"casual",t:"拳馆一直逼我用的赞助手带……手腕上的花纹，那就是那伽的尾巴"}]),
 ...rgIf(rin,[{n:"rin",f:"sad",l:"casual",t:"老板逼受伤的后辈上场的那年……他拿来逼大家的业绩目标，是有人传给他的"}]),
 {n:"coach",t:"猜爷爷不在之后，我们的孩子一年内全搬去黄金虎……我一直以为只是普通的钱的问题"},
 ...rgIf(kati,[{n:"kati",f:"sad",l:"casual",t:"我以为大家只是不想待在没人的拳馆……原来从一开始，就有人想让我们拳馆变空"}]),
 {n:"nar",t:"经理想起在那伽大楼顶楼餐桌上听到的那句话：“这样的小拳馆，我好久没见过了”……他一直都看着"},
 R.c2==="deal"?{n:"coach",t:"那我们签的那份绿金色资料夹……现在我们拳馆的名字也在那一页了"}:{n:"coach",t:"他递给经理的那份绿金色资料夹……就是同一件事的第二回"},
 {n:"pailin",t:"我不是来警告你们的，只是把平板忘在这里，明天再还我就好"},
 {n:"nar",t:"派琳走回雨中，再也没有回头"},
 {fx:()=>{R.c3="seen";}}];}
/* who in the camp the regional champion likes best: the one who says the camp's name at the ceremony */
const RG_CLOSE_SAY={baibua:"拳馆可以靠自己的脚站着，我亲眼看过，诗里猜拳馆就是",tabtim:"诗里猜拳馆钱不多，可是会为彼此打到尽心尽力，塔婷看过了",
 alicia:"我想像诗里猜拳馆那样打拳，在一个没有人要我对镜头笑的地方",chaba:"……想待在，会一起修围篱的拳馆"};
/* after the fourth cup (or once the tournament has run its course): Naka League, the refusals, Ladda */
function rgClose(G){const R=G.region,fah=rgIn(G,"fah"),rin=rgIn(G,"rin"),kati=rgIn(G,"kati");
 const fav=["baibua","tabtim","alicia","chaba"].sort((a,b)=>((R.meet||{})[b]||0)-((R.meet||{})[a]||0))[0];
 const four=["baibua","tabtim","alicia","chaba"].map(id=>({id,l:"fight",f:"happy"})),tense=["baibua","tabtim","alicia","chaba"].map((id,i)=>({id,l:"fight",f:"angry"})); /* v1.91.90 (Man): the scheme is out in the open — they refuse with their heads up, not in tears */
 /* v1.91.74 (Man): a real closing ceremony first (many guests, ceremony talk), Krerk as the host who backs the provincial and regional rings —
    no signing on stage; the four champions walk over afterwards to say no, and Krerk hands it to Ladda. Tense, no smiling faces; the beatings are text only. */
 return [
 {n:"nar",bg:"closing_ceremony",show:[],t:"四地区冠军赛闭幕式，曼谷市中心的大礼堂，每桌都坐满宾客，有各府体育代表、四个地区的场主、老一辈的拳师，还有所有参赛的拳馆"},
 {n:"npc",who:"主持人",img:"gala_mc_hype",t:"请为四地区冠军鼓掌！北部，拜布 · 伊善，塔婷 · 中部，艾丽西亚 · 南部，查芭"},
 {n:"nar",show:four,t:"四个人一起上台领荣誉奖牌，闪光灯照亮整个会场，老拳师们一桌一桌起身鼓掌"},
 {n:"npc",who:"体育代表",t:"府级和地区级的拳赛是泰拳的根，感谢大大小小每一间拳馆，也感谢三年来一直支持地方拳场的东道主"},
 {n:"npc",who:"格立先生",t:"我只是替拳场付电费的人，让这项赛事有意义的，是在场每一位拳手和拳师"},
 {n:"npc",who:"格立先生",t:"府级和地区级的擂台会继续存在，那伽每年都会支持下去，我保证"},
 {n:"npc",who:"格立先生",t:"不过，我也有我自己的梦想……那伽联赛，把各种流派最强的战士，聚在同一座擂台上的联赛"},
 {n:"npc",who:"格立先生",t:"我已经邀请了四位冠军，不用在台上回答，今晚是属于她们的夜晚"},
 {n:"nar",show:[],t:"宴会继续进行，直到会场渐渐冷清下来"},
 {n:"nar",show:tense,t:"然后四位冠军一起走到格立先生的桌前停下，会场里剩下的人，一桌一桌安静下来"},
 {n:"baibua",f:"angry",l:"fight",t:"谢谢您一直照顾地区的擂台，不过我不加入联赛，莲花他绍拳馆还有我在，我不卖它"},
 {n:"tabtim",f:"happy",l:"fight",t:"塔婷也不加入！弟弟把合约第14条念给我听了，没那么好骗的哦"},
 {n:"alicia",f:"angry",l:"fight",t:"凡是写着“永远”的东西，我都不会签，不管是谁的"},
 {n:"chaba",f:"angry",l:"fight",t:"……不加入"},
 {n:fav,f:"angry",l:"fight",t:RG_CLOSE_SAY[fav]},
 {n:"nar",show:[{id:"npc:krerk"}],t:"格立先生没有打断，听到最后，然后把杯子轻轻放在桌上"},
 {n:"npc",who:"格立先生",t:"我尊重你们的决定，不过我的联赛必须最强，而要让人相信，就得让他们亲眼看见"},
 {n:"npc",who:"格立先生",t:"拉达·那伽"},
 {n:"nar",show:[{id:"lada",l:"casual",f:"glow"}],t:"一个穿黑色连帽衣、粉红内里的女人从角落的桌子站起来，帽子遮住半张脸，几绺绿发垂在脸颊旁，她哼着歌走来，对经过的每一桌灿烂微笑，像来逛庙会一样，却从没看过父亲一眼"},
 /* v1.91.285 (Man): someone has to know who she is — Rin, the camp's data girl, recognises her from the international circuit */
 ...(rin?[{n:"rin",f:"surprised",l:"fight",t:"绿头发，异色双瞳……错不了，是绿色毒蛇"},
  {n:"rin",f:"surprised",l:"fight",t:"国际级女子MMA选手，在她的量级里名列世界前茅，在国外擂台打了三年，没有一个对手撑完全场……业界叫她“杀戮机器”"},
  {n:"rin",f:"sad",l:"fight",t:"从来没有人知道她从哪里来……没想到竟然是格立先生的女儿"}]
  :[{n:"coach",t:"绿色毒蛇……没有人知道来历的世界级MMA选手，原来就是格立先生的女儿"}]),
 {n:"npc",who:"格立先生",t:"处理掉"},
 {n:"lada",f:"happy",l:"casual",t:"四个人一起上来嘛，一个一个来太快结束了，不好玩……谁的血颜色最漂亮呢"},
 fah?{n:"fah",f:"surprised",l:"fight",t:"等一下！这可是宴会耶！"}:{n:"coach",t:"等等！这是宴会啊"},
 rin?{n:"rin",f:"surprised",l:"fight",t:"经理，别让她们上去……没有裁判，没有医生"}:{n:"coach",t:"别上去！没有裁判，没有医生"},
 {n:"nar",show:[],t:"来不及了，四位冠军互看一眼，没有人愿意围攻一个人，拜布脱下鞋子，第一个钻过围绳上去",cut:"ladda"},
 {n:"nar",show:[],t:"擂台一片死寂，四地区冠军各倒在一个角落，拜布咳到弯下身子，塔婷抱着膝盖，艾丽西亚喘不过气，查芭第三次试着站起来，又瘫了下去"},
 {n:"nar",show:[],t:"拉达的嘴角渗出血来，是拜布的手肘擦过的地方，她用指尖摸了摸，然后笑了出来，那笑声让全场的人往后退了半步",
  choice:[{t:"冲上擂台，把冠军们扶下来",fx:G2=>{for(const c of ["baibua","tabtim","alicia","chaba"])rgMeet(G2,c,2);},then:[
    {n:"nar",show:[],t:"你钻过围绳扶起拜布，把她的手搭在自己肩上，拳馆的女孩们也跟上来，扶另外三人下台"},
    {n:"baibua",f:"sad",l:"fight",t:"……我还站得起来……还可以"}]},
   {t:"走上去挡在拉达面前",fx:G2=>{rgMeet(G2,"chaba",3);for(const c of ["baibua","tabtim","alicia"])rgMeet(G2,c,1);R.closeFace=1;},then:[
    {n:"nar",show:[{id:"lada",l:"casual",f:"angry"}],t:"你站到拉达和查芭中间，拉达转过来看，一粉一蓝的眼睛一动也不动，嘴角却还笑着"},
    {n:"lada",f:"happy",l:"casual",t:"咦，你不是拳手嘛……这么单薄，一拳大概就断了吧"},
    {n:"lada",f:"happy",l:"casual",t:"可是你也不退……好可爱，你叫什么名字，我会记住的"},
    {n:"chaba",f:"sad",l:"fight",t:"……不用，查芭自己站得起来"}]},
   ...(fah?[{t:"抓住珐的手臂，不让她上台",fx:G2=>{add(G2,"fah","trust",3);for(const c of ["baibua","tabtim","alicia","chaba"])rgMeet(G2,c,1);},then:[
    {n:"fah",f:"angry",l:"fight",t:"放开珐！珐要上去揍她—"},
    {n:"nar",show:[],t:"你没有放手，珐用尽全力拉了三下，然后停了下来，紧握的手慢慢松开"},
    {n:"fah",f:"sad",l:"fight",t:"……不是今天对吧，珐知道，珐知道了"}]}]:[])]},
 {n:"npc",who:"格立先生",t:"我不是看不起地区的擂台，每一毛钱都是我付的，我爱它……不过今晚大家都看到了，格斗的极致，是什么样子"},
 {n:"nar",show:[{id:"npc:krerk"}],t:"全场都转头看你",choice:[
   {t:"“这不是比赛，这是伤害没有准备的人”",then:[{n:"npc",who:"格立先生",t:"现实世界从来不等谁准备好，这是那辆厢型车教我的"}]},
   {t:"“想知道谁最强，就派你的拳手来跟我们拳馆打”",fx:G2=>{R.closeDare=1;},then:[{n:"npc",who:"格立先生",t:"……我也正希望如此，经理"}]},
   {t:"（不回答，转身带冠军们下台）",then:[{n:"nar",show:[],t:"你转身背对格立先生，全场依然鸦雀无声，只有诗里猜拳馆的人走下台阶的脚步声"}]}]},
 rin?{n:"rin",f:"angry",l:"fight",t:"要是她们签了，第14.3条，打过的每一招都会是那伽的……拉达连一拳都不用猜"}:{n:"coach",t:"要是她们签了，打过的每一招都会是那伽的，拉达连一拳都不用猜"},
 {n:"alicia",f:"sad",l:"fight",t:rin?"要不是琳和你们拳馆帮我看合约……我现在大概就站在他身边了":"要不是你们拳馆……我现在大概就站在他身边了"},
 {n:"nar",show:[{id:"lada",l:"casual",f:"sad"}],t:"拉达拉上帽子，笑容从脸上消失，像有人关掉了开关，跟你擦身而过时，蓝色那只眼低垂着，用几乎听不见的声音说"},
 {n:"lada",f:"sad",l:"casual",t:"……我可没兴趣，只是想知道你们拳馆有什么，让她们不肯签"},
 fah?{n:"fah",f:"surprised",l:"fight",t:"那是……现代泰拳，跟珐一样，可是那家伙流血还在笑……她里面到底还剩下什么啊"}:{n:"coach",t:"那不只是泰拳……那是所有东西合在一起"},
 {n:"pailin",f:"sad",t:"经理……我认识格立先生二十年了，可以让我说点事吗"},
 {n:"pailin",f:"sad",t:"国家队厢型车翻覆的那晚，格立先生的太太也坐在车上，她没有回家，他失去了膝盖、奥运，还有她，在同一个晚上"},
 {n:"pailin",f:"sad",t:"拉达那时候四岁，从那天起，那伽拥有的一切，医生、教练、实验室、数据，全都倾注在一个孩子身上"},
 {n:"pailin",f:"sad",t:"那伽的医生什么伤都治得好，所以她从来不怕痛，大家因为这样怕她……可是我觉得，从来没有人告诉过她，痛了是可以停下来的"},
 {n:"pailin",f:"sad",t:"他不是在养女儿，他是在打造一个答案，回应那夺走一切的运气……而拉达从来没有选择过，一次都没有"},
 kati?{n:"kati",f:"sad",l:"fight",t:"……我打拳是因为我想打，从来没有人逼过我，一次都没有"}:{n:"coach",t:"……好师傅不会把拳手打造成报仇的工具"},
 {n:"nar",bg:"camp",show:[],t:"三天后，一个红边黑信封寄到拳馆，没有盖章，只有一个大家都认得的签名 · 格立·那伽"},
 ...rgIf(R.c2==="deal",[rin?{n:"rin",f:"flustered",l:"fight",t:"经理，我们收了钱的那份合作伙伴合约，第30条写着：“若那伽联赛败给签约拳馆，本合约立即终止”"}:{n:"coach",t:"我们收了钱的那份合作伙伴合约，第30条写着，如果那伽联赛输给我们拳馆，合约立刻结束……"},
   {n:"coach",t:"他有自信到这种程度，才敢写这一条"}]),
 {n:"coach",t:"可以摔，可以锁……这些我们一天都没练过"},
 {n:"coach",t:"有三个星期，把各种应对方式都练起来，到了那晚再一场一场选择怎么应付，卡片已经在信箱里了"}];}
/* v1.91.75 (Man): the original champions have phones — personal words go to her chat; a new champion of a later edition still writes letters */
/* v1.91.78 (Man): the very first personal message is a handwritten letter (with her number on it) — after that she texts */
const RG_PHONE={baibua:"P.S. 我把电话号码写在信封后面了，以后我改用聊天传讯息给经理哦",tabtim:"P.S. 塔婷的号码在信封后面，以后用聊天的，省邮票钱！",alicia:"P.S. 我的私人号码在背面，不是经纪人的，不要给别人",chaba:"P.S. 号码，信封后面"};
function rgSay(G,r,title,body){const R=G.region,cid=RG_CID0[r];if(G.F[cid]&&!(R.nc&&R.nc[r])&&typeof chatNote==="function"){R.wrote=R.wrote||{};
  if(!R.wrote[cid]&&!(G.chatLastAbs||{})[cid]){R.wrote[cid]=1;addMail(G,{kind:"letter",tone:"region",from:`${RG[r].champ} · 冠军 ${RG[r].name}`,title,body:body+"\n\n"+(RG_PHONE[cid]||"")});G.F[cid].met=true;return;}
  R.wrote[cid]=1;chatNote(G,cid,body);return;}
  addMail(G,{kind:"letter",tone:"region",from:`${RG[r].champ} · 冠军 ${RG[r].name}`,title,body});}
const RG_VISITMSG={baibua:"下一场之前，我可以去诗里猜拳馆一趟吗，也带粽叶糯米糕去",tabtim:"下一场还没到，塔婷想先去拳馆看看！",alicia:"第二场之前，我会去你们拳馆一趟，不是去拍内容，只是顺路而已",chaba:"……会去拳馆一趟，第二场之前"};
function rgOrg(G,r,title,body){addMail(G,{kind:"letter",tone:"region",from:"赛事组 四地区冠军赛",title,body});}
const RG_FPREP={sprawl:{n:"防摔",d:"被扑抱时抽腿躲开，并更常以箍颈膝撞反击"},escape:{n:"防锁",d:"更容易从地上撑起身子并挣脱锁技"},strike:{n:"站着对攻",d:"不管摔技，练到出招更准，在被拖到地上之前结束"}};
/* v1.91.57 (Man): the Naka League talk a little before and after their bouts — an introduction the first night, a jab after; Ladda barely speaks */
const NL_SAY={
 nia:{first:"奈雅·奥卡福，拳击，职业十二战，从没输给踢不到我脸的人……来看看你踢不踢得到",again:"又回来了啊，你的节奏从上次我就数得出来了，一，二……倒",
   win:"你的节奏比我的鼓慢了半拍",lose:"……不是我的拳慢，是你的腿太长"},
 varya:{first:"瓦莉娅，桑搏，我不是来跟你对打的，我会把你抓到地上，然后坐上去",again:"垫子还记得你的背哦，再来躺一次吧",
   win:"地上没有泰拳，只有我",lose:"……那记手肘很痛，下次我会先抓住你的手臂"},
 meili:{first:"美丽，耀华力之龙的徒弟，我的脚比你的眼睛快，眨眨眼试试看",again:"咦，又来了，阿嬷说这么固执的人通常会有出息……不过不是今天",
   win:"看到我的脚了吗，没看到吧",lose:"……谁教你靠得那么近的，不公平啦"},
 rosa:{first:"¡Hola, cariño! Corazón Rosa 来了！今晚你会生平第一次飞起来",again:"¡Otra vez! 观众很爱你哦，因为你倒得好漂亮",
   win:"¡Olé! 你是这间仓库里倒得最漂亮的",lose:"……哇，你把我的面具打歪了，从来没有人做到过哦"},
 ladda:{first:"来啦！我等好久了……等一下我会一直打同一个地方哦，慢慢的，打到你动不了，不用急，我们有五个回合呢",again:"又回来了，好开心！上次你在第三回合呼吸乱了，我记得哦……这次我会玩得比以前更久",win:null,lose:null}};
function rgFinalIntro(G){const R=G.region,F=R.final;return [
 {n:"nar",bg:"naka_underground",t:F.tries?"孔提码头那间仓库，灯光跟上次一样昏暗，同一群观众依旧静静站在阴影里":"孔提码头旁的旧仓库，灯光昏暗，旧桶里飘来糖浆发酸的味道，中央有一座黑围绳的擂台，地上铺着像MMA赛场那样的软垫"},
 {n:"npc",who:"格立先生",t:F.tries?"又回来了啊，我喜欢这种固执":"欢迎，没有镜头，没有媒体，没有奖金，只有一个问题"},
 {n:"npc",who:"格立先生",t:"五场，赢三场就算赢，我女儿打最后一场"},
 {n:"nar",t:"拉达坐在围绳上晃着脚，帽子遮住半张脸，轻轻哼着歌，仿佛这间仓库里没有别人"},
 {n:"coach",t:"每一场都要选适合对手的应对方式，摔就防，锁就逃，要站着对攻就得快点结束"}];}
function rgFinalBetween(G,i,me,o,res,w,l){return [
 {n:"nar",t:`${res==="W"?`${me.name}胜${o.name}`:res==="D"?`${me.name}打平：${o.name}`:`${o.name}胜${me.name}`} · 诗里猜 ${w} – ${l} 那伽联赛`}];}
function rgFinalWin(G,w,l,beatLadda,ladFid){const R=G.region,fah=rgIn(G,"fah"),rin=rgIn(G,"rin"),looked=ladFid==="fah"&&fah?"珐":"经理";return [
 {n:"nar",bg:"naka_underground",t:`五场结束，诗里猜 ${w} – ${l} 那伽联赛`},
 {n:"nar",show:[{id:"npc:krerk"}],t:"格立先生在二楼阳台上慢慢鼓掌，掌声在整间仓库回荡"},
 {n:"npc",who:"格立先生",t:"恭喜诗里猜拳馆……今天运气站在你们那边"},
 /* v1.91.124 (Man): the Naka League were not fighting for real yet — each one says so on the way out */
 {n:"nar",t:"那伽联赛的队员一个一个从诗里猜拳馆面前走过，没有人低头"},
 {n:"npc",who:NL.nia.name,t:"才三回合嘛，我的职业赛有十二回合……等回合够长的时候再见"},
 {n:"npc",who:NL.varya.name,t:"格立先生不准我今晚折断谁的手臂，所以我只是抓着而已，下次就没有人拦我了"},
 {n:"npc",who:NL.meili.name,t:"阿嬷不准我在外面用第三套拳……好可惜，真想让你看看"},
 {n:"npc",who:NL.rosa.name,t:"¡Hasta luego! 今晚观众少了一点，我真正的面具还在包包里呢"},
 {n:"npc",who:"格立先生",t:"我的队员照我画的规则打，今晚我只是想知道你们拳馆有什么……现在我知道了"},
 {n:"npc",who:"格立先生",t:"下次就没有我的规则了，国际赛的擂台上见"},
 ...(beatLadda?[{n:"nar",show:[{id:"lada",l:"casual"}],t:"拉达慢慢从垫子上站起来，舔了舔嘴角的血"},{n:"lada",f:"happy",l:"casual",t:"哈……好痛，最好玩了！下次要打得更重哦，答应我"}]
  :[{n:"lada",f:"happy",l:"casual",t:"赢了整队吗，好厉害……不过还没赢我哦，再来嘛"}]),
 {n:"nar",show:[{id:"lada",l:"casual"}],t:`跟着父亲出去之前，拉达停下来看了${looked}，多看了一拍，然后拉上帽子`},
 /* v1.91.124 (Man): Fah calls her out — the first time anyone asks Ladda what she chose */
 ...rgIf(fah,[
  {n:"fah",f:"angry",l:"casual",with:"lada",t:"等等！你，拉达"},
  {n:"nar",show:[{id:"fah",l:"casual"},{id:"lada",l:"casual"}],t:"拉达停下脚步，却没有转身"},
  {n:"fah",f:"angry",l:"casual",with:"lada",t:"打得那么强，可是你整晚一次都没看你爸爸的脸……你只是台机器吗，为什么要那么听他的"},
  {n:"npc",who:"格立先生",t:"拉达，可以走了"},
  {n:"lada",f:"happy",l:"casual",with:"fah",t:"机器？哈哈，也行啊，名字好可爱……机器不用回答问题呢"},
  {n:"fah",f:"angry",l:"casual",with:"lada",t:"珐连可以听话的爸妈都没有，爸爸死了，妈妈在珐小时候就走了……可是至少，珐打的每一场，都是珐自己选的！"},
  {n:"nar",show:[{id:"fah",l:"casual"},{id:"lada",l:"casual"}],t:"拉达顿了半步，笑声停了下来，抓着帽沿的手慢慢松开，蓝色那只眼晃动了一下，仿佛有另一个人从里面往外看"},
  {n:"lada",f:"sad",l:"casual",with:"fah",t:"……从来没有人问过我想选什么"},
  {n:"nar",show:[{id:"lada",l:"casual"}],t:"然后粉红那只眼又亮了起来，拉达恢复灿烂的笑容，对珐挥挥手，像刚玩完一样"},
  {n:"nar",show:[{id:"npc:krerk"}],t:"格立先生从二楼阳台看着女儿，露出仓库里没有人见过的表情，然后转身先走了出去"},
  {n:"nar",show:[{id:"fah",l:"casual"}],t:"拉达没再说什么，跟着父亲走了出去，仓库的铁门慢慢关上"},
  {n:"fah",f:"sad",l:"casual",t:"喂，珐讲得太重了吗",choice:[
   {t:"“也许这是她这辈子第一次有人问她”",fx:G2=>{add(G2,"fah","bond",2);G2.region.final.fahAsk=1;},then:[{n:"fah",f:"flustered",l:"casual",t:"这辈子第一次……谁能那样活着啊，珐可不是在担心那家伙哦！只是……觉得烦"}]},
   {t:"“下次见面，再问她一次”",fx:G2=>{add(G2,"fah","bond",2);G2.region.final.fahAsk=2;},then:[{n:"fah",f:"happy",l:"casual",t:"一定问，问到她回答为止，就算边打边问也行！"}]}]},
  ...rgIf(rin,[{n:"rin",f:"sad",l:"casual",t:"拉达跟珐一样是现代泰拳，我以前以为珐没有同门……今晚我不确定了"},
   {n:"fah",f:"pout",l:"casual",t:"什么同门！珐才不要！……真的不要哦"}])]),
 ...rgIf(R.c2==="deal",[rin?{n:"rin",f:"happy",l:"casual",t:"第30条，那伽联赛败给签约拳馆，合约立即终止，钱是我们的，数据也是我们的"}:{n:"coach",t:"第30条……那伽联赛输给我们，合约结束，钱还是我们的，哈！"}]),
 {n:"nar",show:[{id:"baibua"},{id:"tabtim"},{id:"alicia"},{id:"chaba"}],t:"擂台边，四地区冠军从第一场就站着看，没有人说话，可是大家想的是同一件事"},
 /* v1.91.124 (Man): the hook — the back seat of the black car */
 {n:"nar",bg:"night_central",show:[],t:"那伽的黑色轿车驶离孔提码头，城市的灯光从后座车窗流过"},
 {n:"npc",who:"格立先生",t:"今晚你乱了两次节奏，明天医生会给你加练"},
 {n:"nar",t:"拉达没有回答，也没有笑，她拉下帽子，看着玻璃里自己的倒影，比每个晚上都久，倒影里，蓝色那只眼看起来像还没长大的孩子的眼睛"},
 ...(fah?[{n:"nar",t:"脑海里，那个银发女孩的声音还响个不停：“是珐自己选的！”"}]:[]),
 {n:"coach",bg:"camp",show:[],t:"回家吧，明天早上一样五点"},
 ...(fah?[{n:"nar",bg:"camp_night",t:"那天深夜，珐坐在宿舍门口的灯下，画着第五十几只老虎，纸角有一条小小的绿蛇，一眼粉红，一眼蓝，蜷成一团"},
  {n:"fah",f:"pout",l:"casual",t:"不是谁的蛇！随便画画而已……等下次再见面，珐会画它转过头来的样子"}]:[])];}
function rgFinalLose(G,w,l){return [
 {n:"nar",bg:"naka_underground",t:`五场结束，诗里猜 ${w} – ${l} 那伽联赛`},
 {n:"npc",who:"格立先生",t:"没关系，大门还开着，随时都可以再回来"},
 {n:"lada",f:"happy",l:"casual",t:"就这样吗……都还没痛呢，好可惜"},
 {n:"coach",t:"痛过就记住，然后再来"}];}
/* v1.91.23 (Man): the week after the underground final — Tiger Boss comes without an envelope (once per save) */
function rgTiger(G){const kati=rgIn(G,"kati"),ploy=rgIn(G,"ploy");return [
 {n:"nar",bg:"camp",show:[{id:"npc:tiger_boss"}],t:"金色轿车像每次一样停在拳馆门口，不过这次老虎老板独自下车，没有钱封，没有跟班，衬衫口袋里的雪茄也没有拿出来"},
 {n:"npc",who:"虎老板",t:"不用防备，今天我不是来挖人的"},
 {n:"npc",who:"虎老板",t:"今早那伽寄来公文，黄金虎的资金一毛不剩全断了，格立先生交代我的只有一件事，就是让诗里猜拳馆关门……我没办到"},
 {n:"npc",who:"虎老板",t:"从猜爷爷离开的那个月起，每一毛钱都是他的，这台车也是，我只是站在招牌前面而已"},
 {n:"coach",t:"那你那时候来挖走我们拳馆的孩子呢"},
 {n:"nar",show:[{id:"npc:tiger_boss_cry"}],t:"老虎老板掏出雪茄想点，却从手里掉了下去，他抱着头，在拳馆门口哭了出来"},
 {n:"npc",who:"虎老板",img:"tiger_boss_cry",t:"……他下令，我就做，我以为自己是老虎，原来只是块招牌"},
 ...rgIf(kati,[{n:"kati",f:"sad",l:"casual",t:"老板……那时候搬过去的前辈们，现在还在打吗"},{n:"npc",who:"虎老板",img:"tiger_boss_cry",t:"每一个都还在打，我不太会带孩子没错，可是从来没有抛弃过一个"}]),
 ...rgIf(ploy,[{n:"ploy",l:"casual",t:"那黄金虎以后怎么办"},{n:"npc",who:"虎老板",img:"tiger_boss_cry",t:"以后就用我自己的钱走下去，规模小一点……不过终于真的是我的了"},{n:"ploy",f:"happy",l:"casual",t:"……老板没有逃走，我会自己跟后辈们说"}]),
 {n:"npc",who:"虎老板",img:"tiger_boss_cry",t:"猜爷爷从我年轻时就跟我说，拳头很好，可是要用对地方……我从来没听进去",choice:[
   {t:"伸出手跟他握",then:[{n:"nar",show:[{id:"npc:tiger_boss"}],t:"老虎老板用袖子擦了擦脸，看着那只手好久，久到以为他不会握了，然后他握了，比想像中更紧"}]},
   {t:"“擂台上见”",then:[{n:"npc",who:"虎老板",t:"哈！好，黄金虎的孩子会等着……这次是用我自己的钱"}]},
   {t:"静静点头",then:[{n:"nar",t:"老虎老板从地上捡起雪茄，点头回应，然后转身走向车子"}]}]},
 {n:"nar",t:"金色轿车慢慢倒退出去，这是它第一次没有对着拳馆按喇叭"}];}
/* v1.91.114 (Man): the first time the camp reaches each belt province, that region's champion comes to meet them — a longer scene before the hotel,
   one piece of her story per province so the belts pull you on. Going out with her at the hotel has its own night per province (then her usual nights),
   and the camp girl who sulks about it takes turns. */
const RG_RBG={north:"rg_north",isan:"rg_northeast",central:"rg_central",south:"rg_south"};
const rgLine=id=>(f,t,x)=>Object.assign({n:id,f,l:"casual",t},x||{});
const rgProvWon=(G,dest)=>{const D=ROAD_DEST[dest],R=G.region;return !!(D&&R&&(R.belts[D.r]||{})[dest]);};
const rgProvN=(G,r)=>{const M=(G.region&&G.region.provMet)||{};return RG[r].prov.filter(p=>M[p]).length;};
/* her tip about tonight's local champion: only while the belt is still up for grabs */
function rgProvTip(G,dest,steps,who){if(rgProvWon(G,dest))return [];const me=G.F[(G.region.trip||{}).fid];
  return [...steps,{fx:G2=>{if(me)me.morale=Math.min(100,(me.morale||0)+3);}},{n:"nar",t:me?`${me.name}把建议记在手机里 · 士气 +3`:"大家都把建议记在手机里"}];}
/* the camp girl who sulks takes turns: everyone on the trip who is close to you (bond 40+), round and round */
function rgJealGirl(G){const R=G.region,TP=R&&R.trip&&R.trip.party,L=CANON_IDS.map(id=>G.F[id]).filter(f=>f&&f.camp==="player"&&(f.bond||0)>=40&&(!TP||TP.includes(f.id))).sort((a,b)=>(b.bond||0)-(a.bond||0));
  return L.length?L[((R&&R.jealN)||0)%L.length]:null;}
const RG_JEALP={
  near:{kati:["经理……{c}是不是站得太近了，我只是注意到而已","{c}人好好哦……只对经理一个人"],
   mali:["茉莉也想要经理站近一点嘛～……开玩笑的（不是开玩笑）","{c}好可爱哦～茉莉没有吃醋啦，只是有一点点笑不出来～"],
   rin:["刚才经理跟{c}之间的距离，低于平均值，只是数据而已","{c}……我把这个名字加进笔记本了，标题是“无法控制的变数”"],
   ploy:["笑成那样是怎样……没有，我什么都没说","……我先去车上等，不是在闹别扭，只是很热"],
   fah:["喂！{c}！经理是诗里猜拳馆的！……我是说，拳馆的经理啦！","干嘛笑成那样！……珐才没有在看哦！"]},
  date:{kati:["经理刚才跟{c}去走走了吗……没有，我没有问","我没有闹别扭哦……我只是要先去睡了，而且没有开灯等你"],
   mali:["茉莉看到了哦～是跟{c}去的对吧……茉莉也想去","茉莉帮经理留了点心……不过等太久了，已经吃掉一半了～"],
   rin:["跟{c}出去两小时十二分钟，我没有计时哦，只是刚好看到时钟","我不是坐在大厅等，我是来看报纸的……昨天的"],
   ploy:["跟{c}去了啊，很好啊……干嘛还要问","我没有在等哦，房间灯开着是因为在看书……同一本，同一页，一整晚"],
   fah:["哦，是跟{c}去的对吧！珐没有闹别扭！只是……肚子饿！","珐才不在乎！……不过你还帮{c}拿东西对吧，珐看到了哦！"]}};
/* kind: "near" when she is standing next to the champion, "date" after a night out with her */
/* v1.91.486 (Man): a sworn friend (friendship route) doesn't sulk — she teases like a friend, no morale cost */
const RG_FRTEASE={kati:"经理跟{c}去了啊！下次也约我嘛，我想认识{c}",mali:"是跟{c}去的对吧～跟茉莉说嘛，哪家好吃，茉莉要记下来～",
 rin:"跟{c}去的吗，很好，从最接近的人取得对手情报，晚点说给我听",ploy:"跟{c}去了啊，很好，她也需要圈内的朋友",
 fah:"跟{c}去走走了啊！下次也约珐嘛！珐要跟她赛跑"};
function rgJealStep(G,champ,mood,kind){const g=rgJealGirl(G);if(!g)return [];if((typeof isFriendz==="function"&&isFriendz(G,g.id))||(typeof platonic==="function"&&platonic(G,g.id))||(typeof isPact==="function"&&isPact(G,g.id)))return [{n:g.id,f:"happy",l:"casual",t:(RG_FRTEASE[g.id]||"跟{c}去了啊，好玩吗").replace(/\{c\}/g,champ)}];const R=G.region,P=(RG_JEALP[kind||"date"]||RG_JEALP.date)[g.id]||["…"],k=Math.floor((R.jealN||0)/2)%P.length;
  return [{n:g.id,f:"pout",l:"casual",t:P[k].replace(/\{c\}/g,champ)},{fx:G2=>{const R2=G2.region;R2.jealN=(R2.jealN||0)+1;if(mood){const f=G2.F[g.id];if(f)f.morale=Math.max(0,(f.morale||0)-mood);}}}];}
const RG_PROV={};
const RG_DATE={};
const RG_DATEP={};
/* ---------- North: Baibua carries her father's ring notebook — one page a province ---------- */
{const B=rgLine("baibua");
 const book=(G,r)=>{const n=rgProvN(G,r);return n>=4?[B("happy","四页都齐了……剩下最后一页，爸爸写了标题，却从来没贴过票：“清迈”，那一页，我会在我家的擂台等经理"),{n:"nar",t:"拜布爸爸的擂台手册，集齐 4/4 页"}]
   :[{n:"nar",t:`拜布爸爸的擂台手册 ${n}/4 页 · 剩下的页，拜布会在抵达该府时打开给你看`}];};
 RG_PROV.chiangrai=(G,D)=>{const opp=REGION.oppName(G,"chiangrai"),kati=rgInT(G,"kati");return {
  meet:[{n:"nar",bg:"hill",t:"拳馆的车转进清莱，天空清朗到看得见最远的山，白庙前的停车场上，只有一个人站着挥舞粉红手帕"},
   B("happy","清莱到了！我从七点就在等……没有等很久啦，才三个小时"),
   ...rgProvTip(G,"chiangrai",[B("happy",`${opp}是这附近寺庙的弟子，绝招叫白庙之肘，像寺庙一样洁白，却像玻璃一样锋利`),B("happy","第一回合她会等我们先进去，先别急哦")],"拜布")],
  body:[{n:"nar",bg:"temple",t:"拜布带大家走过白色的桥进入寺庙，阳光照在玻璃上，整座佛殿闪闪发亮，她在树下的长椅停下，从篮子里拿出一本旧布面手册"},
   B("happy","是爸爸的擂台手册，他年轻时在北部到处打拳，到哪个府就把拳赛票贴在一页"),
   B("happy","这页是清莱，爸爸第三回合击倒获胜，票的下面写着：“清莱的天空最清朗”"),
   B("flustered","我一直很想照着这本手册走一遍，可是没有人陪……今年刚好诗里猜拳馆来了",{choice:[
    {t:"“那这趟旅程，就一起照着爸爸的手册走吧”",fx:G2=>rgMeet(G2,"baibua",2),then:[B("flustered","……一起……好，每个府我都会带着手册来")]},
    {t:"可以看看别的页吗",fx:G2=>rgMeet(G2,"baibua",1),then:[B("happy","别的页要等到那个府才行哦，我会一页一页打开给你看，不准偷看")]},
    {t:"“你保存得这么好，爸爸一定很高兴”",fx:G2=>rgMeet(G2,"baibua",2),then:[B("sad","爸爸已经忘了有这本手册，我是在家里屋子底下的箱子里找到的……"),B("happy","不过我会替爸爸记住")]}]}),
   ...rgIf(kati,[{n:"kati",with:"baibua",f:"happy",l:"casual",t:"拜布，手册里有程逸那页吗"},B("happy","有哦，是最厚的一页，到了再跟卡蒂说")]),
   ...rgJealStep(G,"拜布",0,"near"),
   B("happy","爸爸贴了四个府的票，清莱、难府、程逸、南邦……这四页里，只有一页爸爸没贴赢票，经理猜猜看是哪一页"),
   ...book(G,"north")]};};
 RG_PROV.nan=(G,D)=>{const opp=REGION.oppName(G,"nan");return {
  meet:[{n:"nar",bg:"river",t:"蜿蜒山路下山进入难府城，河边停着一排细长的龙舟，拜布坐在一艘船头上晃着脚"},
   B("happy","经理！这边！小心滑倒哦，码头长青苔"),
   ...rgProvTip(G,"nan",[B("happy",`${opp}从小就是龙舟桨手，腿硬得像船桨，绝招是难府龙舟膝`),B("happy","别让她抓到脖子哦，被锁住再来膝撞，会痛很久的")],"拜布")],
  body:[{n:"nar",bg:"temple",t:"拜布带大家去普名寺，佛殿墙上画着男人在女人耳边低语，观光客挤着拍照"},
   B("happy","这幅画叫“布曼雅曼”，大家叫它爱的耳语……他在低语什么，没有人知道"),
   B("flustered","大家喜欢摆一样的姿势拍照……我……我不是在邀你拍哦，只是介绍而已",{choice:[
    {t:"邀她摆画中的姿势拍照",fx:G2=>rgMeet(G2,"baibua",3),then:[{n:"nar",t:"拜布像雕像一样站了三秒，然后快快地点头"},B("flustered","……说什么悄悄话都行，不过别让我听见哦，不然照片里会脸红"),{n:"nar",t:"照片拍糊了，因为按快门时拜布刚好转头，不过她还是要了那张糊掉的照片"}]},
    {t:"“如果只能说一句悄悄话，你会说什么”",fx:G2=>rgMeet(G2,"baibua",2),then:[B("flustered","……“先别回清迈”……咦，我家也在清迈啊！我都忘了！")]},
    {t:"称赞画师的手艺",fx:G2=>rgMeet(G2,"baibua",1),then:[B("happy","画师是傣仂人，画里筒裙的花纹，跟我奶奶的布一模一样")]}]}),
   ...rgJealStep(G,"拜布",0,"near"),
   {n:"nar",t:"离开寺庙前，拜布打开爸爸的擂台手册，难府那页只有一张票，没有写赢，只有爸爸的字迹：“改天再来”"},
   B("sad","爸爸在这里输了，然后就再也没能回来，膝盖先受了伤"),
   B("happy","要是诗里猜拳馆拿到难府的腰带……我可以在爸爸的话下面接着写“我来了”吗"),
   ...book(G,"north")]};};
 RG_PROV.uttaradit=(G,D)=>{const opp=REGION.oppName(G,"uttaradit"),kati=rgInT(G,"kati");return {
  meet:[{n:"nar",bg:"rg_north",t:"程逸府政厅前，断刀将军披猜的雕像双手持刀站着，其中一把断了一半，拜布在底座前合掌行礼"},
   B("happy","到程逸了，他绍派的故乡……我兴奋到整晚睡不着"),
   ...rgProvTip(G,"uttaradit",[B("happy",`${opp}用的是披猜断刀肘，左肘是骗人的，右肘才是真的`),B("happy","看到左肘来，退半步就够了，退一整步她会跟进来")],"拜布")],
  body:[B("happy","经理知道吗，他一直战斗到断了一把刀，还是没有退"),
   B("sad","昨天金龙度假村的流氓又来对水疗馆的招牌丢石头……有些日子，我觉得自己也已经断了一把刀",{choice:[
    {t:"“刀断了还有另一把，而且还有人站在你身边”",fx:G2=>rgMeet(G2,"baibua",3),then:[B("flustered","……站在身边的人……好，我会记住这句话")]},
    {t:"问金龙度假村的事",fx:G2=>rgMeet(G2,"baibua",2),then:[B("sad","他们想要我家河边的地来扩建度假村，我们不卖，就每星期派人来闹……我们拳馆每次都反击，可是我累了"),B("happy","不过跟经理说完，心就轻了一半")]},
    {t:"邀她先去吃兰撒果，脑袋才会清爽",fx:G2=>rgMeet(G2,"baibua",2),then:[B("happy","拉帕莱的兰撒果是全世界最甜的！我知道好吃的店，走走走")]}]}),
   {n:"nar",t:"拜布打开爸爸的擂台手册，程逸那页果然最厚，拳赛票之间贴着一片干菩提叶"},
   B("happy","这片菩提叶是爸爸在他绍拳师祠堂前捡的，爸爸说到哪里打拳都行，可是要先来这里拜祖师"),
   ...rgIf(kati,[{n:"kati",f:"surprised",l:"casual",with:"baibua",t:"他绍拳师的祠堂……在这座城市吗"},B("happy","在哦，一起去吧，卡蒂，有空我就带你去")]),
   ...rgJealStep(G,"拜布",0,"near"),
   ...book(G,"north")]};};
 RG_PROV.lampang=(G,D)=>{const opp=REGION.oppName(G,"lampang");return {
  meet:[{n:"nar",bg:"river",t:"南邦市的早晨，色彩鲜艳的马车在路边小跑，一辆停在饭店前等着，坐在车夫旁边的人挥手挥得帽子差点飞走"},
   B("happy","上马车吧！我订了两辆……经理跟我坐前面那辆哦，因为后面那辆……已经满了"),
   ...rgProvTip(G,"lampang",[B("happy",`${opp}用的是南邦铁马蹬，踹得像马踢一样重`),B("happy","不过踹完会有半拍失去重心，那时候就反击")],"拜布")],
  body:[{n:"nar",t:"马车经过旺河边的老木屋，马甩了一下头，拜布吓得紧紧抓住经理的袖子"},
   B("flustered","我……我有点怕马，小时候帽子被马吃掉",{choice:[
    {t:"“抓着就好，不用放开”",fx:G2=>rgMeet(G2,"baibua",3),then:[B("flustered","……好"),{n:"nar",t:"拜布一直抓着袖子直到马车停下，停下后还忘了放手，又过了一分钟"}]},
    {t:"“这匹马很温柔啦，你看”",fx:G2=>rgMeet(G2,"baibua",2),then:[B("happy","……咦，它真的转过来看我了，眼睛好大")]},
    {t:"“北部冠军怕马啊”",fx:G2=>rgMeet(G2,"baibua",1),then:[B("pout","……不可以跟别人说哦，尤其是塔婷")]}]}),
   {n:"nar",bg:"market",t:"马车停在公鸡碗的店前，拜布挑了好久，久到车夫在座位上睡着了"},
   B("happy","爸爸的饭碗上个月破了，他用了二十年，我要买个新的给他"),
   {n:"nar",t:"拜布打开爸爸的擂台手册，南邦那页有赢票和字迹：“赢了，可是腿痛，铁马踹得很重”"},
   B("sad","这是爸爸退休前的最后一张票……之后爸爸就一直待在拳馆，只教我一个人"),
   ...rgJealStep(G,"拜布",0,"near"),
   ...book(G,"north")]};};
 /* her night out, the first time in each province */
 RG_DATE.chiangrai=G=>[{n:"nar",bg:"night_north",t:"晚上八点整，清莱市中心的钟楼随着音乐变换灯光，拜布拉着经理的袖子跑，刚好赶上"},
   B("happy","刚好赶上！这座钟楼跟白庙是同一个人盖的哦，每个整点都会变换灯光"),
   B("flustered","两年前我来这里打拳时一个人来看……周围的人全都成双成对",{choice:[
    {t:"“今年不是一个人来了哦”",fx:G2=>rgMeet(G2,"baibua",2),then:[B("flustered","……嗯，今年不是一个人来了"),{n:"nar",t:"灯光从金色变成粉红色，拜布看着灯，直到歌曲结束都不肯转头看过来"}]},
    {t:"邀她等着看九点那场",fx:G2=>rgMeet(G2,"baibua",3),then:[B("happy","好啊！……等的时候先去吃云南番茄米线吧，我肚子饿了")]},
    {t:"拍灯光的照片给她爸爸看",fx:G2=>rgMeet(G2,"baibua",1),then:[B("happy","好啊，爸爸喜欢漂亮的东西……不过爸爸一定会问是谁拍的")]}]})];
 RG_DATE.nan=G=>[{n:"nar",bg:"night_north",t:"难府广场夜市，人们坐在普名寺前的草席上吃饭，拜布已经先铺好一张小草席，大小刚好坐两个人"},
   B("happy","我买好米饼和香肠了，这张草席……店里只剩小的了，不是故意的哦"),
   {n:"nar",t:"民俗乐团演奏着北部乐器，孩子们在佛殿前跳舞，墙上的爱的耳语打着昏黄的灯光",choice:[
    {t:"在她耳边低语：“谢谢你带我来”",fx:G2=>rgMeet(G2,"baibua",3),then:[{n:"nar",t:"米饼从拜布手里掉了下来"},B("flustered","……经理！就在那幅画正下方哦！大家全看见了……")]},
    {t:"问她奶奶的事",fx:G2=>rgMeet(G2,"baibua",2),then:[B("happy","奶奶教我织布，可是我每一条都织歪，奶奶就说你还是去打拳好了")]},
    {t:"静静坐着听音乐",fx:G2=>rgMeet(G2,"baibua",2),then:[{n:"nar",t:"三首歌结束，到了第四首，拜布把头靠在经理肩上，假装睡着了"}]}]}];
 RG_DATE.uttaradit=G=>[{n:"nar",bg:"night_north",t:"难河边的粥店，拜布点了两碗鱼粥，然后把一篮兰撒果推到桌子中央"},
   B("sad","我练习跟爸爸讲话已经三天了，说我会自己照顾拳馆，不用担心……可是一看到爸爸的脸，每次都讲不出口"),
   B("flustered","经理可以当我爸爸吗……让我练习说一次",{choice:[
    {t:"压低声音：“说吧，孩子”",fx:G2=>rgMeet(G2,"baibua",3),then:[B("happy","哈哈，爸爸的声音没有那么低！"),B("happy","……爸爸，我会自己照顾莲花他绍拳馆，爸爸让膝盖好好休息吧……我说出来了！全部都说出来了！")]},
    {t:"“跟我练可以，不过真的那天，我也会站在你旁边”",fx:G2=>rgMeet(G2,"baibua",3),then:[B("flustered","……说好了哦，有人站在旁边，我一定说得出来")]},
    {t:"“先吃兰撒果吧，吃饱了就有勇气”",fx:G2=>rgMeet(G2,"baibua",1),then:[B("happy","好……我已经吃了十颗，还是没有勇气")]}]})];
 RG_DATE.lampang=G=>[{n:"nar",bg:"night_north",t:"旺河边的康塔步行街，老木楼亮着黄色灯光，拜布紧紧抱着装公鸡碗的袋子，好像怕它破掉"},
   B("flustered","经理可以帮我拿一下吗……不是说重，只是我想空出手来……好买点心！",{choice:[
    {t:"接过袋子，伸出另一只手",fx:G2=>rgMeet(G2,"baibua",3),then:[{n:"nar",t:"拜布看着那只伸出的手，久到有人撞到她肩膀，然后慢慢握住两根指尖"},B("flustered","……先两根手指就好哦")]},
    {t:"帮她拿袋子，一起去买点心",fx:G2=>rgMeet(G2,"baibua",2),then:[B("happy","西瓜味炸米饼！南邦名产，我买了两袋，一袋给经理")]},
    {t:"“小心碗别打破了”",fx:G2=>rgMeet(G2,"baibua",1),then:[B("pout","……好，我自己拿就好")]}]})];
 /* her usual nights after that, in turn */
 RG_DATEP.baibua=[
  G=>[{n:"nar",bg:"night_north",t:"今晚步行街人很多，拜布走得很慢，好让经理跟得上"},B("flustered","要是走散的话……可以抓住我的袖子哦"),{n:"nar",t:"手好几次差点碰在一起，可是谁都没说什么"}],
  G=>[{n:"nar",bg:"fair",t:"饭店附近的庙会有射气球摊，拜布十次只中一次，拿到一只小象娃娃"},B("flustered","拿去吧……这只象的脸长得像经理，像想睡觉的时候")],
  G=>[{n:"nar",bg:"rooftop_nan",t:"饭店屋顶上，寒风很大，满天星星，拜布解下提花围巾，替经理围上"},B("happy","我比较不怕冷……我一辈子都在北部"),{n:"nar",t:"五分钟后，拜布打了两个喷嚏，却不肯把围巾要回去"}]];
}

/* ---------- Isan: Tabtim's somtam card — one stamp a province, the prize waits in Korat ---------- */
{const T=rgLine("tabtim");
 const card=(G)=>{const n=rgProvN(G,"isan");return n>=4?[T("happy","四格都集满了！奖品是……第五臼凉拌木瓜，塔婷在呵叻老家亲手舂，等你们来披迈抢奖杯的时候"),T("happy","要是输了，塔婷还是会舂给你，不过放三十根辣椒，哈哈"),{n:"nar",t:"塔婷的凉拌木瓜集点卡，集满 4/4 格"}]
   :[{n:"nar",t:`塔婷的凉拌木瓜集点卡 ${n}/4 格 · 剩下的格子在其他府等着`}];};
 RG_PROV.udon=(G,D)=>{const opp=REGION.oppName(G,"udon"),ploy=rgInT(G,"ploy");return {
  meet:[{n:"nar",bg:"boat",t:"早上五点半，塔婷约大家在农汉湖码头集合，三艘小船等在那里，塔婷戴着宽边帽站在船头，双手挥着船桨"},
   T("happy","经理早安！快上船哦，红莲只在早上开，晚了就全都合起来了"),
   ...rgProvTip(G,"udon",[T("happy",`${opp}用的是红莲盛开踢，踢得又高又美，像莲花绽放，可是开得慢`),T("happy","她踢之前每次都会先抬高膝盖，一看到膝盖抬起来，就踏进去拦住她")],"塔婷")],
  body:[{n:"nar",t:"船划到湖中央，红莲开满整片水面，一望无际，薄雾飘在水上，大家同时安静下来"},
   T("happy","漂亮吧！塔婷每年都跟妈妈来这里"),
   {n:"nar",t:"塔婷从腰包里掏出一张厚纸卡，上面用麦克笔写着“四府凉拌木瓜集点卡，塔婷认证”，有四个空格"},
   T("happy","腰带有四条，凉拌木瓜也有四家！到哪个府，塔婷就带你们去那个府最厉害的店，四格吃满……有奖品哦",{choice:[
    {t:"问奖品是什么",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("flustered","不能说！……等集满四格再说，不准再问")]},
    {t:"问第一格是哪家店",fx:G2=>rgMeet(G2,"tabtim",1),then:[T("happy","湖边努阿姨家的米线凉拌木瓜，米线堆满整盘")]},
    {t:"“我不太能吃辣”",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("happy","没问题！塔婷帮你点微辣的……五根，塔婷的微辣是五根，哈哈")]}]}),
   {n:"nar",bg:"somtam_stall",t:"那天近中午，在农汉湖边的努阿姨店，塔婷在第一格盖上臼形印章，然后写下小小的字：“好吃，四根半辣椒”"},
   T("sad","以前爸爸也带塔婷来这里钓鱼……在塔婷不打拳头、改成踢腿之前"),
   T("happy","咦！干嘛摆那种表情，继续吃凉拌木瓜啊，第一格要吃到盘底朝天！"),
   ...rgIf(ploy,[{n:"ploy",with:"tabtim",f:"happy",l:"casual",t:"塔婷……呵叻重拳家的孩子，怎么改踢腿了"},T("happy","塔婷的腿比手长啊，珀洛伊，哈哈……以后再说给你听")]),
   ...rgJealStep(G,"塔婷",0,"near"),
   ...card(G)]};};
 RG_PROV.khonkaen=(G,D)=>{const opp=REGION.oppName(G,"khonkaen");return {
  meet:[{n:"nar",bg:"rg_northeast",t:"孔敬市区前站着一只巨大恐龙，塔婷站在恐龙底下，举着纸牌：“欢迎诗里猜拳馆来到恐龙之乡”"},
   T("happy","经理！孔敬真的有恐龙哦，在普旺挖到了骨头，塔婷要踢得跟恐龙尾巴一样重！"),
   ...rgProvTip(G,"khonkaen",[T("happy",`${opp}用的是孔敬织绸膝，膝撞密密麻麻像织布机，一直织到我们没力气为止`),T("happy","别在内围待太久，出来用远距离踢她，在外面她不行")],"塔婷")],
  body:[{n:"nar",bg:"food",t:"塔婷带大家去考宣光的烤鸡店，脆皮烤鸡摆满桌子，螃蟹发酵鱼凉拌木瓜一大盘端上来"},
   T("happy","集点卡第二格！这家的螃蟹发酵鱼凉拌木瓜，塔婷给满分五根辣椒！"),
   {n:"nar",t:"吃饭时塔婷的手机震个不停，是家族LINE群的讯息"},
   T("happy","弟弟传丝绸的照片来，妈妈织了新的一条，要拿去卖，赚最小的弟弟的学费"),
   T("happy","塔婷是大姐，打拳的每一毛奖金都拿去当学费了，哈哈，所以塔婷只有这一件外套",{choice:[
    {t:"“你是很棒的姐姐”",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("flustered","……不要这样夸啦，塔婷都没梗了")]},
    {t:"说想买一条妈妈的丝绸",fx:G2=>rgMeet(G2,"tabtim",3),then:[{n:"nar",t:"塔婷安静了好久，是认识以来最久的一次"},T("flustered","……不用可怜我们啦，经理，不过如果你真的想要，妈妈织得真的很美，塔婷寄给你")]},
    {t:"“那塔婷自己得到什么呢”",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("sad","…"),T("happy","可以打拳啊！每天能打，塔婷就满足了")]}]}),
   ...rgJealStep(G,"塔婷",0,"near"),
   ...card(G)]};};
 RG_PROV.buriram=(G,D)=>{const opp=REGION.oppName(G,"buriram");return {
  meet:[{n:"nar",bg:"rg_northeast",t:"帕侬蓝石宫坐落在死火山顶上，午后阳光穿过一扇扇排成一列的石门，塔婷坐在那伽阶梯上等着"},
   T("happy","到武里南了！石宫之城，足球之城……还有，闪电之城"),
   ...rgProvTip(G,"buriram",[T("happy",`${opp}用的是帕侬蓝闪电拳，又快又重像打雷，可是雷不会打中同一个地方两次`),T("happy","她打出第一拳后，会数一、二才打下一拳，就是那时候，踢进去吧")],"塔婷")],
  body:[T("happy","你知道吗，一年有四次，阳光会刚好穿过全部十五扇门，古人真会算"),
   T("happy","塔婷也一样，在擂台上每一步都算好，下了擂台什么都不算，哈哈"),
   T("sad","塔婷的爸爸以前是呵叻重拳冠军……塔婷十二岁时，因为腿长，选了踢腿没选拳头"),
   T("sad","爸爸什么都没说，可是他也从来没来看过塔婷比赛，一次都没有",{choice:[
    {t:"“总有一天爸爸一定会来看”",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("happy","……要是那天到了，塔婷会踢出这辈子最漂亮的一脚")]},
    {t:"“塔婷的踢腿也是从呵叻来的啊”",fx:G2=>rgMeet(G2,"tabtim",3),then:[T("surprised","…!"),T("flustered","经理讲这种话，塔婷要在那伽阶梯上哭出来了啦")]},
    {t:"“先笑一个吧”",fx:G2=>rgMeet(G2,"tabtim",1),then:[T("happy","哈哈，这个塔婷最拿手！")]}]}),
   {n:"nar",bg:"somtam_stall",t:"足球场旁的凉拌木瓜店，塔婷盖下第三格，然后写：“泰式加螃蟹，三根辣椒，气氛满分十分”"},
   ...rgJealStep(G,"塔婷",0,"near"),
   ...card(G)]};};
 RG_PROV.ubon=(G,D)=>{const opp=REGION.oppName(G,"ubon");return {
  meet:[{n:"nar",bg:"mekong",t:"在空尖，混浊的湄公河与靛蓝的蒙河交汇，成了双色河，塔婷站在水边的筏子上等着"},
   T("happy","乌汶到了！这个府塔婷等最久了"),
   ...rgProvTip(G,"ubon",[T("happy",`${opp}用的是守夏节蜡烛肘，肘的花样美得像游行的蜡烛，可是慢`),T("happy","如果她一直往前走，别跟她换肘，退后踢她的腿，踢到她走不动")],"塔婷")],
  body:[T("happy","这条双色河啊，流到一起了也不会轻易混在一起，并排流了好几公里"),
   T("flustered","塔婷觉得它像两个人……一个很吵，一个很安静，可是往同一个方向走……哎呀，塔婷在讲什么啊，忘掉忘掉",{choice:[
    {t:"“吵的那个是塔婷，那安静的呢”",fx:G2=>rgMeet(G2,"tabtim",3),then:[T("flustered","……不说！这样问很作弊耶！")]},
    {t:"“再说一次好吗，没听清楚”",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("pout","不说了！……一年只能说一次！")]},
    {t:"邀她跟河一起拍照",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("happy","好！站在颜色的分界线上，一人一边……哈哈")]}]}),
   {n:"nar",bg:"somtam_stall",t:"傍晚蒙河边的凉拌木瓜店，塔婷吃了半盘，拿出集点卡来盖章"},
   ...rgJealStep(G,"塔婷",0,"near"),
   ...card(G)]};};
 RG_DATE.udon=G=>[{n:"nar",bg:"night_isan",t:"那天晚上市场后面有现代莫兰演出，塔婷拉着经理的手穿过人群，站到台前"},
   T("happy","这团是乌隆最嗨的！会跳吗，不会也没关系，塔婷教你",{choice:[
    {t:"跟着塔婷跳",fx:G2=>rgMeet(G2,"tabtim",3),then:[{n:"nar",t:"经理每个动作都跳错拍，塔婷笑到坐在地上，却还是握着手不放"},T("happy","你跳得像机器人耶！……不过塔婷喜欢")]},
    {t:"拿着水在台边等",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("happy","经理连在莫兰台前都是经理，哈哈，水拿来，口好渴")]},
    {t:"帮塔婷点一首歌",fx:G2=>rgMeet(G2,"tabtim",2),then:[{n:"nar",t:"莫兰歌手在台上宣布：“这首歌有人点给台前那位红头发的妹妹！”塔婷的脸比头发还红"}]}]})];
 RG_DATE.khonkaen=G=>[{n:"nar",bg:"night_isan",t:"傍晚的肯那空湖畔，跑道上满是出来跑步的人，塔婷指着跑道"},
   T("happy","挑战跑湖一圈！输的人请糯米饭配烤猪肉串！",{choice:[
    {t:"全力冲刺",fx:G2=>rgMeet(G2,"tabtim",2),then:[{n:"nar",t:"经理输得很惨，不过最后一段，塔婷跑回头来陪在旁边一起跑"},T("happy","你输了！……不过是塔婷自己跑回来找你的，不算赢，哈哈")]},
    {t:"改邀她慢慢散步聊天",fx:G2=>rgMeet(G2,"tabtim",3),then:[T("happy","好啊，走路也行……其实塔婷的腿也很酸，只是不想说")]},
    {t:"还没跑就投降",fx:G2=>rgMeet(G2,"tabtim",1),then:[T("pout","太赖皮了！……要买十串烤肉给塔婷")]}]})];
 RG_DATE.buriram=G=>[{n:"nar",bg:"night_isan",t:"塔婷带你坐到一座小足球场的空看台上，球场的灯还亮着一半"},
   T("happy","塔婷喜欢空旷的地方，可以大喊，大嗓门的人也会累啊，要先找地方喊个够才能回家"),
   T("happy","经理要不要也喊喊看",{choice:[
    {t:"大喊“塔婷最厉害！”",fx:G2=>rgMeet(G2,"tabtim",3),then:[T("flustered","……！喊塔婷的名字干嘛啦！管场子的人都听见了！")]},
    {t:"大喊为诗里猜拳馆加油",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("happy","哈哈，真爱拳馆，塔婷也跟着喊：“诗里猜万岁……不过伊善奖杯是塔婷的！”")]},
    {t:"“我还是听塔婷喊好了”",fx:G2=>rgMeet(G2,"tabtim",2),then:[{n:"nar",t:"塔婷喊到声音沙哑，喊弟弟妹妹的学费，喊痛的膝盖，喊爸爸，然后转过来笑着，像什么都没发生过"},T("happy","舒服了！走，去吃凉拌肉末")]}]})];
 RG_DATE.ubon=G=>[{n:"nar",bg:"night_isan",t:"夜晚的通西孟广场，精雕细琢的巨大守夏节蜡烛立在公园中央，塔婷已经绕着看第三圈了"},
   T("happy","这支蜡烛，师傅要刻好几个月，只要一点点失手就得重来"),
   T("flustered","塔婷性子急，从来没刻成过一次……可是如果是塔婷想送的人，塔婷觉得自己也能等好几个月",{choice:[
    {t:"“你在等谁吗”",fx:G2=>rgMeet(G2,"tabtim",3),then:[T("flustered","……这么直接问，塔婷要怎么回答啦！")]},
    {t:"买一支小雕花蜡烛给她",fx:G2=>rgMeet(G2,"tabtim",3),then:[{n:"nar",t:"回去的路上，塔婷一直双手捧着那支小蜡烛，不肯放进包包"}]},
    {t:"“性子急也好啊，擂台上踢得快”",fx:G2=>rgMeet(G2,"tabtim",1),then:[T("happy","没错！经理最懂塔婷了，哈哈")]}]})];
 RG_DATEP.tabtim=[
  G=>[{n:"nar",bg:"night_isan",t:"饭店前的凉拌木瓜店还开着，塔婷点了三盘"},T("happy","这家超好吃……哈哈哈，辣到流眼泪了"),{n:"nar",t:"塔婷的笑声响遍整间店，可是经理递上卫生纸时，她安静了一会儿"}],
  G=>[{n:"nar",bg:"night_isan",t:"饭店前的卡拉OK店，塔婷大声唱着乡村歌曲，唱到甜蜜的那段就把麦克风递给经理"},T("flustered","这段你唱啦！……就是说想你的那段，塔婷唱不出来，会害羞")],
  G=>[{n:"nar",bg:"night_isan",t:"通宵市场，塔婷点了两份平底锅煎蛋，吃完自己的，就盯着经理那份"},T("happy","那颗荷包蛋一直在看塔婷耶……它想要塔婷吃掉，哈哈")]];
}

/* ---------- South: Chaba picks one shell a province for her brother's wind chime ---------- */
{const C=rgLine("chaba");
 const chime=(G)=>{const n=rgProvN(G,"south");return n>=4?[C("happy","……四个，齐了"),C("flustered","要在普吉串绳子……经理，来帮忙串，来抢奖杯的时候"),{n:"nar",t:"查芭的贝壳风铃，集满 4/4 个"}]
   :[{n:"nar",t:`查芭的贝壳风铃 ${n}/4 个 · 下一个在其他府等着`}];};
 RG_PROV.chumphon=(G,D)=>{const opp=REGION.oppName(G,"chumphon");return {
  meet:[{n:"nar",bg:"phuket_beach",t:"早晨的通瓦兰海滩，褪色的边车机车停在沙滩上，查芭蹲在水边，直到拳馆的车停好才转过头来"},
   C("happy","……到了，春蓬，南部的门户"),
   ...rgProvTip(G,"chumphon",[C("happy",`${opp}用海鸥俯冲踢……从上面扑下来，很快`),C("happy","……可是扑下来就得再飞起来，她飞起来的时候，进去")],"查芭")],
  body:[{n:"nar",t:"查芭弯腰捡起一枚橘粉色的贝壳，用海水洗干净，举起来对着阳光看"},
   C("happy","……给哥哥"),
   C("happy","哥哥不能离家太久，查芭去哪里，就捡贝壳回去给他，做成风铃，挂在窗边"),
   C("flustered","……四个府，四枚，齐了就串起来……帮忙找，好吗",{choice:[
    {t:"弯下腰认真帮忙找",fx:G2=>rgMeet(G2,"chaba",3),then:[{n:"nar",t:"十分钟后，经理递出一枚歪歪的爱心贝壳，查芭看了好久，然后收进衬衫口袋，而不是贝壳袋"},C("flustered","……这个，不给哥哥")]},
    {t:"“哥哥一定会喜欢”",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","……嗯，哥哥喜欢海的声音")]},
    {t:"“怎么不带哥哥一起来呢”",fx:G2=>rgMeet(G2,"chaba",1),then:[C("sad","……有一天，等哥哥的腿好一点")]}]}),
   {n:"nar",t:"离开海滩前，查芭一句话都没说，发给每人一串小香蕉，只有递给经理时开了口"},
   C("happy","……这串，最甜"),
   ...rgJealStep(G,"查芭",0,"near"),
   ...chime(G)]};};
 RG_PROV.surat=(G,D)=>{const opp=REGION.oppName(G,"surat"),mali=rgInT(G,"mali");return {
  meet:[{n:"nar",bg:"market",t:"近午的塔皮河边市场，查芭站在生蚝摊前，手里提着两袋红毛丹"},
   C("happy","……素叻，猜也离这里不远"),
   ...rgProvTip(G,"surat",[C("happy",`${opp}用敦萨牡蛎壳肘……把身体闭得紧紧的，像牡蛎`),C("happy","……等她自己打开，她出肘的时候，下面是空的")],"查芭")],
  body:[{n:"nar",t:"查芭帮大家撬大颗生蚝，手快到连摊贩都转头来看"},
   C("happy","……哥哥教我撬的，小时候"),
   ...rgIf(mali,[{n:"mali",with:"chaba",f:"happy",l:"casual",t:"查芭姐撬得跟以前一样快……"},C("happy","……吃吧")]),
   C("happy","……会撬吗",{choice:[
    {t:"请查芭帮你撬一颗",fx:G2=>rgMeet(G2,"chaba",3),then:[{n:"nar",t:"查芭撬开盘子里最大的一颗，挤上柠檬，撒上油葱，放在经理面前，整个过程都没看经理一眼"}]},
    {t:"自己撬撬看",fx:G2=>rgMeet(G2,"chaba",2),then:[{n:"nar",t:"刀子一滑，查芭及时抓住经理的手"},C("flustered","……笨手笨脚，不用撬，我来撬")]},
    {t:"问她哥哥的事",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","……哥哥是村里最会撬生蚝的，现在也厉害，坐着就能撬")]}]}),
   {n:"nar",t:"有一片蚝壳内侧泛着彩虹般的珍珠光，查芭用水洗干净，包上卫生纸收起来"},
   ...rgJealStep(G,"查芭",0,"near"),
   ...chime(G)]};};
 RG_PROV.nakhonsi=(G,D)=>{const opp=REGION.oppName(G,"nakhonsi");return {
  meet:[{n:"nar",bg:"temple",t:"洛坤的大舍利寺前，金顶白塔高耸入云，查芭站在树下等着，跟每次一样面无表情"},
   C("happy","……洛坤，咖喱饭好吃，先去吃，再说话"),
   ...rgProvTip(G,"nakhonsi",[C("happy",`${opp}用皮影戏拳……动得多，骗得多，像操作皮影一样`),C("happy","……看脚，不看手，脚不会骗人")],"查芭")],
  body:[{n:"nar",bg:"nangtalung",t:"那天下午，查芭带大家去一间老字号皮影戏馆，师傅正在牛皮上敲凿花纹，做出丑角的形状"},
   C("happy","……查芭喜欢阿腾，面无表情，不笑，可是观众会笑",{choice:[
    {t:"“跟查芭很像耶”",fx:G2=>rgMeet(G2,"chaba",3),then:[C("flustered","……不像"),{n:"nar",t:"可是离开店时，查芭买了一个小小的阿腾皮影，递给经理"}]},
    {t:"请查芭操作皮影看看",fx:G2=>rgMeet(G2,"chaba",2),then:[{n:"nar",t:"查芭举起阿腾，压低声音用南部腔说：“诗里猜的经理，没有阿腾好看”，大家笑翻了，查芭依然面无表情"}]},
    {t:"买皮影送给查芭的哥哥",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","……哥哥喜欢阿腾，会跟风铃挂在一起")]}]}),
   {n:"nar",bg:"phuket_beach",t:"回程时，查芭在郊外的海滩停下来，低头找了好久，捡起一枚虎斑贝壳"},
   ...rgJealStep(G,"查芭",0,"near"),
   ...chime(G)]};};
 RG_PROV.songkhla=(G,D)=>{const opp=REGION.oppName(G,"songkhla");return {
  meet:[{n:"nar",bg:"sea",t:"傍晚的萨米拉海滩，金色美人鱼像坐在岩石上梳头，查芭双手抱胸站在雕像旁，表情一样没有变化"},
   C("happy","……宋卡，最远，开车还撑得住吗"),
   ...rgProvTip(G,"songkhla",[C("happy",`${opp}用萨米拉美人鱼踢……踢了就退，退了就踢，像海浪`),C("happy","……别追，站着等，海浪自己会回来")],"查芭")],
  body:[C("happy","……大家喜欢来摸美人鱼的头发，说会变聪明"),
   C("flustered","……查芭高三考试前摸过，考不及格",{choice:[
    {t:"忍不住笑出来",fx:G2=>rgMeet(G2,"chaba",2),then:[C("pout","……好笑吗"),{n:"nar",t:"查芭瞪了一眼，不过嘴角动了一下"}]},
    {t:"“再摸一次，求每场都赢”",fx:G2=>rgMeet(G2,"chaba",3),then:[{n:"nar",t:"查芭伸手碰了碰美人鱼的头发，然后转头看过来"},C("flustered","……许了，也帮经理许了")]},
    {t:"“考试没过，可是当上地区冠军了呢”",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","……嗯，这样比较好")]}]}),
   {n:"nar",t:"查芭走到水边，捡起一枚小小的白色贝壳，先递给经理拿着"},
   ...rgJealStep(G,"查芭",0,"near"),
   ...chime(G)]};};
 RG_DATE.chumphon=G=>[{n:"nar",bg:"night_south",t:"夜晚的春蓬河口，鱿鱼船亮着绿灯排满海面，像一座水上城市，查芭坐在码头上晃着脚"},
   C("happy","……哥哥以前也开那种船出海，查芭坐在这里等，数灯"),
   C("flustered","……今晚，陪我一起数，好吗",{choice:[
    {t:"坐下来一起数灯",fx:G2=>rgMeet(G2,"chaba",3),then:[{n:"nar",t:"数到一百四十二艘，查芭从四十就靠着肩膀睡着了，经理一个人数到最后"}]},
    {t:"“数错了，那里是两艘”",fx:G2=>rgMeet(G2,"chaba",2),then:[C("pout","……重来"),{n:"nar",t:"查芭重数了三次，像是故意数错"}]},
    {t:"买烤鱿鱼来坐着吃",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","……打得好")]}]})];
 RG_DATE.surat=G=>[{n:"nar",bg:"night_south",t:"塔皮河边的步行街，查芭经过娃娃店，在一只圆滚滚的海豹娃娃前停了三秒，然后若无其事地继续走",choice:[
    {t:"折回去买给她",fx:G2=>rgMeet(G2,"chaba",3),then:[C("flustered","……没有想要"),{n:"nar",t:"可是查芭一路紧紧抱着海豹娃娃，直到饭店门口"}]},
    {t:"“喜欢那只啊”",fx:G2=>rgMeet(G2,"chaba",2),then:[C("flustered","……没有"),C("flustered","……一点点")]},
    {t:"假装没注意到",fx:G2=>rgMeet(G2,"chaba",1),then:[{n:"nar",t:"到饭店前，查芭又回头看了娃娃店两次"}]}]}];
 RG_DATE.nakhonsi=G=>[{n:"nar",bg:"night_south",t:"洛坤深夜的茶馆，挤满看足球的人，查芭点了两杯热茶和一盘印度咸煎饼"},
   C("happy","……茶馆，南部人什么都在这里讲，政治、拳赛、狗"),
   C("happy","……要讲什么呢",{choice:[
    {t:"“讲查芭的事”",fx:G2=>rgMeet(G2,"chaba",3),then:[C("flustered","……我的事，没什么"),{n:"nar",t:"可是查芭讲了认识以来最长的一段自己的事，整整五句，家里的猫、哥哥、大海，然后停住，脸红了"}]},
    {t:"“讲拳赛”",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","……可以，讲一整晚都行"),{n:"nar",t:"两个人在餐巾纸上画作战计划，画满整张桌子"}]},
    {t:"“不用说话，静静坐着就好”",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","……喜欢这样")]}]})];
 RG_DATE.songkhla=G=>[{n:"nar",bg:"night_south",t:"夜晚的宋卡老城街道，旧中式楼房亮着橘灯，查芭在一面壁画前停下，画着两个孩子共骑一辆机车"},
   C("happy","……像查芭跟哥哥，小时候"),
   C("flustered","……帮我拍照，我站在画旁边",{choice:[
    {t:"帮她拍，然后邀她合照",fx:G2=>rgMeet(G2,"chaba",3),then:[{n:"nar",t:"合照里，查芭本来站得差半步，可是按快门的那一刻，她靠了过来"}]},
    {t:"帮她从各种角度拍",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","……这个角度，好，传给哥哥")]},
    {t:"“笑一个嘛”",fx:G2=>rgMeet(G2,"chaba",2),then:[{n:"nar",t:"查芭笑到眼睛都眯起来，这是她第一次在照片里笑，然后赶紧要看照片想删掉，可是经理不给"}]}]})];
 RG_DATEP.chaba=[
  G=>[{n:"nar",bg:"andaman",t:"饭店前的海滩，夜晚的大海很安静，只有海浪声"},C("happy","……晚上的海很美"),{n:"nar",t:"查芭没再说什么，不过一直站在旁边，直到海水涨到脚踝"}],
  G=>[{n:"nar",bg:"night_south",t:"查芭骑边车载你去郊外的海岬，看月亮从海上升起"},C("happy","……不用说话，看就好"),{n:"nar",t:"整轮月亮浮出水面，查芭转头看经理有没有在看，然后很快转回去"}],
  G=>[{n:"nar",bg:"night_south",t:"饭店前的煎饼摊，查芭点了两盘香蕉煎饼，然后两盘都放在经理面前"},C("happy","……吃光，太瘦")]];
}
/* ---------- Central: Alicia shoots one vlog episode a province ---------- */
{const A=rgLine("alicia");
 const vlog=(G)=>{const n=rgProvN(G,"central");return n>=4?[A("happy","四集都齐了！特别篇……我会在大城拍，在你来抢奖杯的那天"),A("flustered","到时候我会关掉镜头，那集不上传频道……只有一个观众"),{n:"nar",t:"艾丽西亚的Vlog《四府与诗里猜拳馆》，集齐 4/4 集"}]
   :[{n:"nar",t:`艾丽西亚的Vlog《四府与诗里猜拳馆》 第 ${n}/4 集 · 下一集在下一个府拍摄`}];};
 RG_PROV.lopburi=(G,D)=>{const opp=REGION.oppName(G,"lopburi");return {
  meet:[{n:"nar",bg:"rg_central",t:"华富里的帕甘神庙前，艾丽西亚拿着装在稳定器上的相机，戴着墨镜，肩膀上坐着两只猴子"},
   A("happy","Welcome to Lopburi～不准笑！这些猴子自己爬上来的，我没有打算让它们变成内容的一部分！"),
   ...rgProvTip(G,"lopburi",[A("happy",`${opp}很会用猴子骗人拳，左骗右骗，像猴子抢东西一样`),A("happy","不过她骗三次才会真的出拳，在心里数，第三次再闪哦")],"艾丽西亚")],
  body:[A("happy","我有个新企划，Vlog系列《四府与诗里猜拳馆》，去哪个府，我就拍一集"),
   A("flustered","不是因为想常常见到你哦！是赞助商要求的……粉丝要求的……大家都要求"),
   {n:"nar",t:"艾丽西亚肩上的猴子抓走她的墨镜，逃上佛塔",choice:[
    {t:"跑去帮她拿回墨镜",fx:G2=>rgMeet(G2,"alicia",2),then:[{n:"nar",t:"经理用一串香蕉换回墨镜，猴子看起来很满意，艾丽西亚看起来更满意"},A("flustered","……这一幕我要自己留着看，不上传频道")]},
    {t:"拍下艾丽西亚追猴子的影片",fx:G2=>rgMeet(G2,"alicia",2),then:[A("pout","不准上传！……要上传的话，得把我列为主演哦")]},
    {t:"“没戴墨镜比较美哦”",fx:G2=>rgMeet(G2,"alicia",3),then:[A("flustered","……！直播没有开着吧，没有开着对吧！")]}]},
   ...rgJealStep(G,"艾丽西亚",0,"near"),
   ...vlog(G)]};};
 RG_PROV.suphan=(G,D)=>{const opp=REGION.oppName(G,"suphan");return {
  meet:[{n:"nar",bg:"rg_central",t:"素攀市中心高塔的观景层，艾丽西亚紧靠着玻璃，把镜头对准一望无际的稻田"},
   A("happy","Good morning！从这里看得到整个素攀……这一集要开得很壮观才行"),
   ...rgProvTip(G,"suphan",[A("happy",`${opp}用的是素攀古法踢，照着教本踢得分毫不差`),A("happy","不过教本就是教本，她每次都用同样的节奏踢，抓到节奏就每一脚都能反击")],"艾丽西亚")],
  body:[{n:"nar",bg:"market",t:"那天下午在三粥市场，他钦河畔的百年木造老市场，艾丽西亚拍古早咖啡店、点心店、理发店，什么都拍，就是没拍自己"},
   A("sad","你知道吗，我频道里最多的留言是：“漂亮但不会打”，我每天练六小时，还是有人这样打字"),
   A("sad","所以我比较喜欢拍别人",{choice:[
    {t:"“那今天换我来拍你”",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"nar",t:"经理拿着相机跟着艾丽西亚走遍市场，她僵硬得像人偶走了十分钟，咬下热腾腾的点心时，才慢慢自己笑了出来"},A("flustered","……这支影片我要自己留着，不上传频道")]},
    {t:"“真正看过你打拳的人，没有人会那样打字”",fx:G2=>rgMeet(G2,"alicia",2),then:[A("happy","……你讲得好像已经挨过我的拳头了")]},
    {t:"“少看一点留言比较好哦”",fx:G2=>rgMeet(G2,"alicia",1),then:[A("pout","我知道……可是做不到，我的职业就是留言")]}]}),
   ...rgJealStep(G,"艾丽西亚",0,"near"),
   ...vlog(G)]};};
 RG_PROV.phetchaburi=(G,D)=>{const opp=REGION.oppName(G,"phetchaburi");return {
  meet:[{n:"nar",bg:"hill",t:"佛丕皇宫山的缆车站，艾丽西亚站着等，手里叠着五盒椰糖蛋羹"},
   A("happy","佛丕！最有名的椰糖蛋羹店，得一大早就排队……不是我排的哦，是助理排的……好啦，是我自己排的，一个半小时"),
   ...rgProvTip(G,"phetchaburi",[A("happy",`${opp}用的是佛丕皇宫山膝，膝盖抬得像爬山一样高，非常重`),A("happy","她每次都会先拉脖子，手一碰到你的脖子就立刻用手肘推开，不要等")],"艾丽西亚")],
  body:[{n:"nar",t:"皇宫山顶上，风很大，往下看得到整个佛丕，艾丽西亚架好相机，然后又把它放下，没有按录影"},
   A("sad","那伽的人今早打电话来，又在问联赛合约的事，我说我正在拍Vlog，就挂了"),
   A("sad","有时候我想当个普普通通的拳手，没有人认识，练完就来山上吃点心，没有镜头",{choice:[
    {t:"“现在也没有镜头啊”",fx:G2=>rgMeet(G2,"alicia",3),then:[A("flustered","……真的耶"),{n:"nar",t:"艾丽西亚拿起椰糖蛋羹咬了一大口，沾到嘴角，然后笑了，不在乎谁会看见"}]},
    {t:"“大家认识你，是因为你打得好”",fx:G2=>rgMeet(G2,"alicia",2),then:[A("happy","……你真的很会讲我想听的话")]},
    {t:"一起分椰糖蛋羹吃",fx:G2=>rgMeet(G2,"alicia",2),then:[A("happy","那盒是你的，芋头口味，我帮你选好了……不是记得你喜欢芋头哦，是巧合")]}]}),
   ...rgJealStep(G,"艾丽西亚",0,"near"),
   ...vlog(G)]};};
 RG_PROV.chanthaburi=(G,D)=>{const opp=REGION.oppName(G,"chanthaburi");return {
  meet:[{n:"nar",bg:"market",t:"星期六早上的尖竹汶宝石市场，满街商人都在看宝石，艾丽西亚坐在宝石桌前，像行家一样戴着小放大镜"},
   A("happy","今天我要教大家辨别真宝石！……其实我不会看，不过拿着放大镜看起来就很会"),
   ...rgProvTip(G,"chanthaburi",[A("happy",`${opp}用的是山竹壳拳，防守跟山竹壳一样硬，很难打穿`),A("happy","不用砸壳，一直踢她的腿就好，壳再硬，腿还是软的")],"艾丽西亚")],
  body:[{n:"nar",bg:"river",t:"那天下午，艾丽西亚带你逛尖竹汶水岸社区，老木屋沿河排开，对岸有一座大教堂"},
   A("happy","我十五岁时来这里集训，第一次有人说我打得好，而不是说我漂亮"),
   A("flustered","……那个人是卖山竹的阿姨，哈哈，她每天看我练习，然后每天免费送我一袋山竹",{choice:[
    {t:"邀她一起去找那位卖山竹的阿姨",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"nar",t:"山竹摊还在老地方，阿姨立刻认出艾丽西亚，大喊：“重拳小妞！”艾丽西亚像小孩一样跑过去抱住她"}]},
    {t:"“我也觉得你是打得好，不是漂亮”",fx:G2=>rgMeet(G2,"alicia",2),then:[A("pout","……一点都不漂亮吗"),A("flustered","开玩笑的！……谢谢你")]},
    {t:"帮忙继续拍Vlog",fx:G2=>rgMeet(G2,"alicia",1),then:[A("happy","好啊！这里光线很美，你站在那里……也要在画面里")]}]}),
   ...rgJealStep(G,"艾丽西亚",0,"near"),
   ...vlog(G)]};};
 RG_DATE.lopburi=G=>[{n:"nar",bg:"night_central",t:"三峰塔前的深夜咖啡馆，猴子在电线上睡成一排像串珠，艾丽西亚从坐下来就把手机盖在桌上"},
   A("happy","今晚不直播，不拍摄，不发文……我要试试看普通人是怎么约会的"),
   A("flustered","……不是约会！我是说出来喝咖啡！",{choice:[
    {t:"“那普通人就是坐着聊天而已”",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"nar",t:"两个人聊到打烊，艾丽西亚一次都没碰手机"}]},
    {t:"“约会也可以啊”",fx:G2=>rgMeet(G2,"alicia",3),then:[A("flustered","……！是你自己说的哦，我没说，记住了")]},
    {t:"拍电线上的猴子",fx:G2=>rgMeet(G2,"alicia",1),then:[A("pout","是你来代替我拍吗……好吧，要传给我哦")]}]})];
 RG_DATE.suphan=G=>[{n:"nar",bg:"fair",t:"帕乐莱寺的庙会今晚人山人海，摩天轮慢慢转着，艾丽西亚一句话都没问就买了两张票"},
   {n:"nar",t:"车厢刚好停在最高处，凉风吹来，艾丽西亚紧抓着栏杆"},
   A("flustered","我不是怕高哦……是怕它在上面卡太久",{choice:[
    {t:"伸出手跟他握",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"nar",t:"艾丽西亚紧紧握着手直到车厢落地，然后很快放开，假装在整理头发"}]},
    {t:"指给她看全城的灯火",fx:G2=>rgMeet(G2,"alicia",2),then:[A("happy","……好美，不用拍也会记得")]},
    {t:"故意摇车厢",fx:G2=>rgMeet(G2,"alicia",1),then:[A("angry","……！下去之后你要挨一记上勾拳！")]}]})];
 RG_DATE.phetchaburi=G=>[{n:"nar",bg:"sea",t:"傍晚的七岩海滩，海鲜餐厅沿岸亮着灯，艾丽西亚脱下白靴子拿着，赤脚走在沙滩上"},
   A("happy","这双靴子是我鞋柜里最贵的，可是穿起来脚最痛……就跟名气一样",{choice:[
    {t:"“那我帮你拿靴子”",fx:G2=>rgMeet(G2,"alicia",2),then:[A("happy","……在海滩上帮人拿鞋子，观众看到一定全频道尖叫……幸好没有人看到")]},
    {t:"也脱掉鞋子，一起赤脚走",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"nar",t:"海浪冲上来，淹到两人的脚踝，艾丽西亚轻轻叫了一声，然后笑得比任何一次直播都大声"}]},
    {t:"“名气也让大家看到你打得好啊”",fx:G2=>rgMeet(G2,"alicia",1),then:[A("happy","……你真的很乐观耶")]}]})];
 RG_DATE.chanthaburi=G=>[{n:"nar",bg:"night_central",t:"尖竹汶水岸老木屋里的点心店，艾丽西亚点了两袋鸡蛋糕，然后异常安静地坐了好久"},
   A("happy","我可以问你一个问题吗，不准用拳馆经理的身份回答"),
   A("flustered","如果我不是冠军，没有频道，没有观众……你还会来跟我散步吗",{choice:[
    {t:"“会啊”",fx:G2=>rgMeet(G2,"alicia",3),then:[A("flustered","……回答得太快了，根本没想"),A("happy","……不过，我喜欢你没有想")]},
    {t:"“一定会，不过点心钱可能要你自己付了”",fx:G2=>rgMeet(G2,"alicia",2),then:[A("happy","哈哈，你真是的……好，这袋鸡蛋糕我请")]},
    {t:"“问这个干嘛”",fx:G2=>rgMeet(G2,"alicia",1),then:[A("pout","……不问了")]}]})];
 RG_DATEP.alicia=[
  G=>[{n:"nar",bg:"night_central",t:"河边的咖啡店，艾丽西亚坐在对面，打扮得像要去参加晚宴"},A("happy","别误会哦，我只是想有人陪我走走，今晚镜头已经关了……"),{n:"nar",t:"艾丽西亚整晚把手机盖在桌上，一次都没拿起来过"}],
  G=>[{n:"nar",bg:"night_central",t:"市中心的百货公司还没关，艾丽西亚把经理拖进服饰店，一件一件拿衣服在经理身上比"},A("flustered","这件，不是因为我喜欢哦，只是颜色跟我的外套很搭")],
  G=>[{n:"nar",bg:"night_central",t:"河边的冰淇淋店，艾丽西亚拍了二十张冰淇淋的照片，拍到都融化了"},A("pout","不准笑！……帮忙吃一点，免得滴下来")]];
}

/* ---------- v1.91.121 (Man): off-schedule fights — a champion's own trouble spills into a camp trip ----------
   2nd+ trip to her region (not the trip that first met her), first hotel night, once; before she joins the camp.
   Consecutive bouts, the player sends someone from the travelling party for each, no lingering injury; a loss or a retreat = try again on a later trip. */
if(typeof QK!=="undefined")Object.assign(QK,{
  jl1:{fst:"pressure",name:"穿黑皮衣的金龙手下",sprite:"rg_jinlong1",lvl:-1,tilt:{punch:1.5,power:1,iq:-2,guard:-1,comp:-1},color:"#3c6e5a",grp:"gang"},
  jl2:{fst:"inside",name:"龙哥的右手",sprite:"rg_jinlong1",lvl:-.2,tilt:{punch:1,knee:1.5,power:1,iq:-1},color:"#2f5546",grp:"gang"},
  jl3:{fst:"power",name:"龙哥 金龙流氓头头",sprite:"rg_jinlong2",lvl:.6,tilt:{power:2,punch:1.5,dur:1,foot:-1},color:"#c9a227",grp:"gang"}});
const RG_SIDE={
 north:{cid:"baibua",bg:"camp_buatasao",ring:"bg_camp_buatasao.webp",title:"计划外的比赛 · 莲花他绍水疗馆前",
  foes:[{qk:"jl1",t:"管你哪来的拳馆，老子可是踢断过电线杆的"},{qk:"jl2",t:"没力了吗，你们下一个也会睡着的"},{qk:"jl3",t:"前两个太弱了，我可没他们那么弱"}],
  between:["下一个手下卷起袖子，跨过围绳上来","龙哥脱下西装外套丢到一旁，自己走上擂台"],
  intro:G=>[{n:"nar",t:"傍晚，大家刚回到饭店，经理的手机就响了，是拜布的号码"},
   {n:"baibua",f:"sad",l:"casual",t:"经理……金龙的流氓又来水疗馆门口了，来了一整车的人"},
   {n:"baibua",f:"sad",l:"casual",t:"爸爸膝盖还在痛，却要起身出去，我拦不住他"}],
  go:"“在那里等着，我们拳馆马上过去”",no:"“今晚大家都很累，对不起”",
  noT:G=>[{n:"baibua",f:"sad",l:"casual",t:"……没关系，我懂，拳馆本来就要先照顾自己的人"},{n:"nar",t:"拜布先挂了电话，电话那头还听得到叫骂声"}],
  arrive:G=>[{n:"nar",bg:"camp_buatasao",t:"天还红着的时候，拳馆的车转进莲花他绍的巷子，五六个穿黑皮衣的男人围着被喷上红漆的按摩店招牌"},
   {n:"npc",who:"金龙手下",t:"你们哪来的拳馆，这里不关你们的事"},
   {n:"baibua",f:"angry",l:"casual",t:"我家的地不卖！谁想要，就上拳馆后面的擂台自己来拿！"},
   {n:"npc",who:"龙哥",t:"好啊，三场，全赢了我就先退，输一场，我们每天晚上都来，来到你爸签字为止"},
   {n:"coach",t:"拳馆后面的练习擂台还能用，准备好的就上，太累的话别勉强"}],
  win:G=>[{n:"nar",t:"龙哥倒在练习擂台中央，手下架着他匆匆上了厢型车"},
   {n:"npc",who:"龙哥",img:"hialong_angry",t:"给我记住！金龙老板不会就这样算了！"},
   {n:"nar",t:"一支手机掉在擂台边，萤幕还亮着，最新讯息来自“金龙老板”：“闹大一点，闹到她爸肯卖为止，工钱一晚五千”"},
   {n:"baibua",f:"surprised",l:"casual",t:"这是……度假村雇流氓来的证据！",choice:[
    {t:"拍下来留着，明天早上我们一起去报案",fx:G2=>{rgMeet(G2,"baibua",4);G2.region.side.north.how="police";},then:[{n:"baibua",f:"flustered",l:"casual",t:"一起去吗……好，我一大早就在警察局门口等"}]},
    {t:"传给当地记者，让全府的人都知道",fx:G2=>{rgMeet(G2,"baibua",3);G2.region.side.north.how="news";},then:[{n:"baibua",f:"happy",l:"casual",t:"让全清迈知道是谁在捣乱……好，这样他就会丢脸到不敢再来"}]}]},
   {n:"nar",t:"拜布的爸爸一跛一跛从屋里走出来，对拳馆的每一个人逐一合掌行礼"},
   {n:"baibua",f:"happy",l:"casual",t:"谢谢你们，每一位……诗里猜拳馆真的来帮忙了"}],
  lose:G=>[{n:"npc",who:"龙哥",t:"哈！拳馆也不过如此，明天再来！"},
   {n:"baibua",f:"sad",l:"casual",t:"没关系，大家都受伤了，回去休息吧……光是来帮忙我就很高兴了"},
   {n:"coach",t:"下次来北部，我们再讨回来"}],
  /* v1.91.126 (Man): the massage minigame, then Krerk's offer — she turns it down */
  after:(G,T,cb)=>{const ids=[...new Set(T.sideFought||[])];
   playScene([{n:"baibua",f:"sad",l:"casual",t:"大家全身都瘀青了……先进水疗馆来，我帮你们按摩"},
    {n:"baibua",f:"flustered",l:"casual",t:"经理也来帮我哦，我教你抓筋络，受伤的人太多了，我两只手忙不过来"}],()=>RG_MAS.open(ids,q=>playScene([
    {n:"baibua",f:q!=null&&q>=.6?"happy":"flustered",l:"casual",t:q!=null&&q>=.6?"经理的手抓得好准，像以前就按过的人……妈妈一定要录用你":"手有点重，不过大家都睡得很舒服了，合格"},
    {n:"nar",t:"按摩还没做完，一辆长长的黑色轿车停在水疗馆门口，车灯穿过竹帘照进来"},
    {n:"nar",show:[{id:"npc:krerk"}],t:"格立·那伽从后座下车，深色西装没有一丝皱褶"},
    {n:"npc",who:"格立先生",t:"抱歉这么晚打扰，金龙度假村的事，我上个月就听说了"},
    {n:"npc",who:"格立先生",t:"拜布小姐，只要你签给那伽联赛，我打一通电话，明天起就没有人敢再碰这块地，拳馆、水疗馆、你妈妈的莲花池，全都平安"},
    {n:"nar",show:[{id:"baibua",l:"casual"}],t:"拜布紧紧抓着衣角，转头看了经理一眼",choice:[
     {t:"什么都不说，让拜布自己决定",fx:G2=>rgMeet(G2,"baibua",2)},
     {t:"“我们拳馆可以帮忙，不需要你拿任何东西来换”",fx:G2=>rgMeet(G2,"baibua",3)}]},
    {n:"baibua",f:"happy",l:"casual",t:"谢谢您，格立先生，可是我的家，我想自己守……跟今晚站在我身边的人一起"},
    {n:"npc",who:"格立先生",t:"我尊重你的答案"},
    {n:"npc",who:"格立先生",t:"不过请记住，运气不会永远站在好人那边……这件事，我比任何人都清楚"},
    {n:"nar",show:[{id:"baibua",l:"casual"}],t:"黑色轿车慢慢退出巷子，拜布一动不动站着，直到车尾灯消失，手还在抖"},
    {n:"baibua",f:"flustered",l:"casual",t:"我差点就答应了……要不是经理站在这里"}],cb,{bg:"camp_buatasao",look:"casual"})),{bg:"camp_buatasao",look:"casual"});},
  /* the trouble ends: the evidence works, the resort backs off */
  done:(G,how)=>addMail(G,{kind:"letter",from:"拜布",title:"莲花他绍来的消息",body:how==="news"?
   "经理 您好\n\n消息登上清迈报纸头版了，“度假村雇流氓骚扰当地水疗馆”，全府的人都在分享，金龙度假村出来道歉，也撤回买地的提议了\n\n妈妈要我送免费按摩券给全馆，终身有效哦\n\n拜布":
   "经理 您好\n\n警方已经传唤金龙老板去问话了，那支手机里的讯息清楚到他无法辩解，今早度假村寄来公文，撤回买地的提议了\n\n爸爸说，经理陪我站在警察局门口等的那天，他从车窗看到了……爸爸笑了一整天\n\n拜布"})}};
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
  tips:["跟着呼吸按哦，吐气的时候再慢慢压下去","这条筋从腰往上推，慢慢的，不用急","按在筋上停住，数一到三，是妈妈教我的方法"],
  draw(){const S=this.st,el=this.el();if(!S||!el)return;const f=G.F[S.ids[S.i]];
    if(S.phase==="intro"){el.innerHTML=`<div class="mbox px"><h2>古法按摩 · 莲花他绍水疗馆</h2>
      <div class="mhead"><img src="${faceSrc("baibua","happy")}" alt=""><span>${S.i===0?"圆圈会往筋上的点缩小，刚好重叠的时候点下去哦":esc(this.tips[S.i%this.tips.length])}</span></div>
      <p class="center">第 ${S.i+1}/${S.ids.length} · <b>${esc(f.name)}</b> · 疲劳 ${Math.round(f.fatigue||0)}</p>
      <div class="mfoot roadbtns"><button class="btn primary" data-ms="go">开始按摩 ▸</button></div></div>`;
      el.onclick=e=>{const b=e.target.closest("[data-ms]");if(b&&b.dataset.ms==="go")this.start();else if(b&&b.dataset.ms==="end")this.close();};return;}
    if(S.phase==="play"){el.innerHTML=`<div class="mbox px"><div class="mhead"><img src="${faceSrc(f.id,"happy")}" alt=""><b>${esc(f.name)}</b><span style="margin-left:auto">第 <b id="msn">1</b>/${this.N}</span></div>
      <div class="mspa" id="msspa"><div class="mback"></div><div class="msen" style="left:40%"></div><div class="msen" style="left:60%"></div></div>
      <p class="mtip meta" id="mstip">${esc(this.tips[S.i%this.tips.length])}</p></div>`;return;}
    if(S.phase==="end"){const R=S.res;el.innerHTML=`<div class="mbox px"><h2>${R.q>=.8?"轻重刚刚好！":R.q>=.5?"可以哦，再差一点点":"没关系，慢慢练"}</h2>
      <div class="mhead"><img src="${faceSrc("baibua",R.q>=.5?"happy":"flustered")}" alt=""><span>按准 ${S.hit.p} · 接近 ${S.hit.g} · 失误 ${S.hit.m}</span></div>
      <p class="center">${R.lines.join("<br>")}</p><div class="mfoot roadbtns"><button class="btn primary" data-ms="end">完成 ▸</button></div></div>`;}},
  start(){const S=this.st;S.phase="play";S.k=0;S.got={p:0,g:0,m:0};this.draw();const spa=document.getElementById("msspa");
    const P=[];for(let k=0;k<this.N;k++)P.push({x:k%2?60:40,y:24+k*11+(Math.random()*4-2)});S.pts=P;
    const DUR=1150-S.i*120;let k=0;const spawn=()=>{if(this.st!==S||S.phase!=="play")return;if(k>=this.N)return;this.point(spa,P[k],DUR,k);k++;if(k<this.N)S.to=setTimeout(spawn,DUR*.62);};spawn();},
  point(spa,p,DUR,k){const S=this.st,b=document.createElement("button");b.className="mpt";b.style.left=p.x+"%";b.style.top=p.y+"%";b.innerHTML="<i></i><b></b>";spa.appendChild(b);
    const t0=performance.now(),ring=b.querySelector("b");let done=false;
    const grade=(g)=>{if(done)return;done=true;b.classList.add(g);S.got[g]++;S.hit[g]++;const t=document.createElement("span");t.className="mpop";t.style.left=p.x+"%";t.style.top=p.y+"%";
      t.textContent=g==="p"?"按准了！":g==="g"?"接近":"没按到";t.style.color=g==="p"?"#ffd34d":g==="g"?"#9bd36a":"#bbb";spa.appendChild(t);setTimeout(()=>t.remove(),600);
      AU.sfx&&AU.sfx(g==="m"?"miss":"ui");const n=document.getElementById("msn");if(n)n.textContent=Math.min(this.N,S.k+2);S.k++;if(S.k>=this.N)setTimeout(()=>this.patientDone(),550);};
    b.addEventListener("pointerdown",e=>{e.preventDefault();const d=Math.abs(performance.now()-t0-DUR);grade(d<110?"p":d<260?"g":"m");});
    const tick=()=>{if(done||this.st!==S)return;const u=(performance.now()-t0)/DUR;ring.style.transform=`scale(${Math.max(.36,2.4-2.04*u).toFixed(3)})`;if(u>1+260/DUR){grade("m");return;}requestAnimationFrame(tick);};tick();},
  patientDone(){const S=this.st;if(!S||S.phase!=="play")return;const q=(S.got.p+.6*S.got.g)/this.N;S.per.push({id:S.ids[S.i],q});S.i++;
    if(S.i<S.ids.length){S.phase="intro";this.draw();return;}this.finish();},
  finish(){const S=this.st,tot=S.per.length*this.N,q=(S.hit.p+.6*S.hit.g)/tot,lines=[];
    for(const P of S.per){const f=G.F[P.id];if(!f)continue;const fa=Math.round(8+16*P.q),mo=Math.round(2+4*P.q);f.fatigue=Math.max(0,(f.fatigue||0)-fa);f.morale=Math.min(100,(f.morale||0)+mo);lines.push(`${esc(f.name)} 疲劳 −${fa} · 士气 +${mo}`);}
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
  frame(inner){return `<div class="mbox px"><h2>${this.st.title||"点燃爸爸的火箭"}</h2><div class="rhud"><span>第 <b>${Math.min(3,this.st.n+1)}</b>/3 支</span><span>最高 <b>${this.st.best}</b> 米</span><span>${this.st.who||"碧哥"} ${this.mk()} 米</span></div>${inner}</div>`;},
  sky(extra){const h=this.mk()/340*100;return `<div class="rsky" id="rksky"><div class="rmark" style="bottom:${(8+h*.86).toFixed(1)}%">${this.st.who||"碧哥"} ${this.mk()} 米</div>${extra||""}</div>`;},
  draw(){const S=this.st,el=this.el();if(!S||!el)return;
    if(S.phase==="intro"){el.innerHTML=this.frame(`<div class="mhead" style="display:flex;gap:8px;align-items:center"><img src="${faceSrc("tabtim","happy")}" alt="" style="width:40px;height:40px;image-rendering:pixelated"><span>火箭摇晃时，在它最直的那一刻点一下，然后火药力道进到金色框里时再点一次！</span></div>${this.sky(`<div class="rgauge"></div><div class="rpad"><i></i></div>`)}<button class="btn primary rbig" data-rk="go">开始 ▸</button>`);return;}
    if(S.phase==="aim"||S.phase==="pow"){el.innerHTML=this.frame(`${this.sky(`<div class="rgauge"></div><div class="rpad" id="rkpad"><i></i></div>`)}
      <div class="rbar" id="rkbar"><u></u><b id="rkpow" style="width:0"></b></div><button class="btn primary rbig" data-rk="lock">${S.phase==="aim"?"锁定角度！":"点火！"}</button>`);return;}
    if(S.phase==="fly"){const sh=S.shots[S.shots.length-1];el.innerHTML=this.frame(`${this.sky(`<div class="rfly" id="rkfly" style="transform:rotate(${sh.ang.toFixed(1)}deg)"></div>`)}
      <p class="center"><b>${sh.boom?"火药塞太紧，火箭半路炸开了！":`${sh.h} 米`}</b> · ${esc(sh.line)}</p><button class="btn primary rbig" data-rk="next">${S.n>=3?"看结果 ▸":"下一支 ▸"}</button>`);
      requestAnimationFrame(()=>requestAnimationFrame(()=>{const f=document.getElementById("rkfly");if(f){const up=sh.boom?35:Math.min(96,sh.h/340*86);const dx=Math.tan(sh.ang*Math.PI/180)*up*3;f.style.transform=`translate(${dx.toFixed(0)}px,-${(up*3.4).toFixed(0)}px) rotate(${sh.ang.toFixed(1)}deg)`;}}));return;}
    if(S.phase==="end"){const ok=S.best>=this.mk();el.innerHTML=this.frame(`<h3 class="center">${ok?(this.st.who?"达到目标！":"比碧哥的还高！"):(this.st.who?"还没到目标":"还没到碧哥的高度")}</h3><p class="center">${S.shots.map((s,i)=>`第 ${i+1}: ${s.boom?"炸开":s.h+" 米"}`).join(" · ")}</p><button class="btn primary rbig" data-rk="end">回到庙会 ▸</button>`);}},
  aim(){const S=this.st;S.phase="aim";this.draw();const t0=performance.now(),sp=1.6+S.n*.35;
    const tk=()=>{if(this.st!==S||S.phase!=="aim")return;S.ang=Math.sin((performance.now()-t0)/1000*sp*Math.PI)*38;const p=document.getElementById("rkpad");if(p)p.style.transform=`rotate(${S.ang.toFixed(1)}deg)`;requestAnimationFrame(tk);};tk();},
  lock(){const S=this.st;if(S.phase==="aim"){S.lockAng=S.ang;S.phase="pow";const pad=document.getElementById("rkpad");const btn=document.querySelector("#rgrkt [data-rk=lock]");if(btn)btn.textContent="点火！";
      const t0=performance.now(),sp=1.1+S.n*.25;const tk=()=>{if(this.st!==S||S.phase!=="pow")return;S.pow=(1-Math.cos((performance.now()-t0)/1000*sp*Math.PI))/2*100;const b=document.getElementById("rkpow");if(b)b.style.width=S.pow.toFixed(1)+"%";requestAnimationFrame(tk);};tk();return;}
    if(S.phase==="pow"){const a=Math.abs(S.lockAng),p=S.pow,boom=p>95;const pf=p<78?p/78*.8:p<=92?1:1-(p-92)/20;
      const h=boom?0:Math.round(330*Math.cos(a*Math.PI/180)**6*pf);
      const line=boom?"风把黑烟吹满整个广场，观众哄堂大笑":h>=this.mk()?"整个庙会的人都仰头看到脖子快断了":h>=180?"飞得漂亮，不过还没冲到天顶":a>20?"歪向稻田，村民乱成一团四处闪躲":"才飞一点点就没力了";
      S.shots.push({ang:S.lockAng,pow:p,h,boom,line});S.best=Math.max(S.best,h);S.n++;S.phase="fly";AU.sfx&&AU.sfx(boom?"miss":h>=this.mk()?"level":"ui");this.draw();}},
  next(){const S=this.st;if(S.n>=3){S.phase="end";this.draw();return;}this.aim();},
  close(){const S=this.st,el=this.el();this.st=null;if(el)el.remove();if(S&&S.done)S.done(S.best);}};
if(typeof QK!=="undefined")Object.assign(QK,{
  wn1:{fst:"pressure",name:"庙会背心男",sprite:"rg_chaytrae1",lvl:-1.1,tilt:{punch:1.5,power:1,iq:-2,guard:-1.5},color:"#c8283c",grp:"gang"},
  wn2:{fst:"power",name:"白酒重拳阿东",sprite:"rg_chaytrae1",lvl:-.3,tilt:{power:2,punch:1,dur:1,speed:-1,iq:-1},color:"#8a1f2a",grp:"gang"},
  wn3:{fst:"inside",name:"斑虎 寺庙擂台三届冠军",sprite:"rg_chaytrae2",lvl:.5,tilt:{punch:1.5,knee:1.5,power:1,iq:-.5},color:"#5a1420",grp:"gang"}});
RG_SIDE.isan={cid:"tabtim",bg:"fair",ring:"bg_fair_fest.webp",title:"计划外的比赛 · 庙会擂台",
  foes:[{qk:"wn1",t:"女人上寺庙擂台？哥哥轻轻打就好啦，小妹"},{qk:"wn2",t:"刚刚只是滑倒，这个可不会滑"},{qk:"wn3",t:"三届以来，没有一个女人能在我面前撑完全场"}],
  between:["斑虎的手下甩掉拖鞋，钻过围绳上来","斑虎把酒杯一丢，自己走上擂台，全庙会的观众都站了起来"],
  intro:(G,D)=>[{n:"nar",t:"傍晚，经理的手机跳出塔婷的讯息，是庙会中央擂台的照片，柱子上缠着五颜六色的灯"},
   {n:"tabtim",f:"happy",l:"casual",t:`经理！今晚${D.name}的庙会，塔婷的哥哥们受邀来打表演赛，来玩嘛，塔婷亲自请吃烤丸子！`}],
  go:"“好啊，我带大家一起去”",no:"“今晚先休息吧”",
  noT:G=>[{n:"tabtim",f:"pout",l:"casual",t:"啊……没关系，下次吧，塔婷会帮你留一串丸子"}],
  arrive:G=>[{n:"nar",bg:"fair",t:"庙会人多到肩膀碰肩膀，那头舞台传来现代莫兰的声音，拳赛擂台边，一群人围着两个大个子要合照"},
   {n:"tabtim",f:"happy",l:"casual",t:"那是碧哥和宁哥，塔婷的哥哥们，比塔婷还红哦，哈哈"},
   {n:"npc",who:"碧哥",t:"……来了啊，塔婷，你跟我们说的清迈拳馆，就是这间吧"},
   {n:"npc",who:"宁哥",t:"带女子拳馆来逛庙会啊，塔婷，这擂台是给真正的拳手打的，不是拿来踢漂亮姿势给人拍照的"},
   {n:"nar",t:"宁哥穿着红霓虹线条的黑外套，袖子上布满细小的鳞片纹"},
   {n:"nar",t:"还没有人来得及回话，五六个背心男就挤了进来，带头的是脸上有斑、手里拿着白酒杯的男人"},
   {n:"npc",who:"斑虎",t:"哇，伊善第一红宝石塔婷，带了一整车女子拳馆来啊，女人打拳只能表演而已，对吧宁哥"},
   {n:"npc",who:"宁哥",img:"nil_smirk",t:"是你自己说的，我没说"},
   {n:"tabtim",f:"angry",l:"casual",t:"……宁哥就这样站着跟他一起笑吗"},
   {n:"npc",who:"庙会擂台播报员",img:"caster_shout",t:"各位观众！节目之外的特别赛！清迈来的女子拳馆，连战三场挑战庙会好汉！请大家加油！"},
   {n:"coach",t:"不用拿谁的名字来赌，上去打给他们看就够了，准备好的就上"}],
  win:G=>[{n:"nar",t:"斑虎仰躺在寺庙擂台中央，全庙会的欢呼声盖过了莫兰，手下把老大抬上皮卡，整群人飞奔逃走"},
   {n:"tabtim",f:"happy",l:"casual",t:"看到没！女人打拳只能表演吗！哈哈……经理，真的谢谢你"},
   {n:"npc",who:"宁哥",t:"打赢庙会的醉鬼就算厉害了吗"},
   {n:"npc",who:"宁哥",img:"nil_smirk",t:"我已经跟那伽联赛签约了，塔婷，明年我要上国际赛的擂台，你大概还是在这种庙会上踢吧"},
   {n:"tabtim",f:"sad",l:"casual",t:"……那伽联赛，宁哥什么时候签的，爸爸知道了吗"},
   {n:"npc",who:"宁哥",t:"爸爸知道了，也很高兴，他儿子要出国了"},
   {n:"nar",t:"宁哥消失在人群中，塔婷一动不动站着，庙会五颜六色的灯光映在她眼里"}],
  lose:G=>[{n:"npc",who:"斑虎",t:"看吧，女人打拳只能表演！"},{n:"npc",who:"宁哥",img:"nil_smirk",t:"我就说吧"},
   {n:"tabtim",f:"sad",l:"casual",t:"没关系……大家都受伤了，对不起，塔婷带你们来碰上这种事"},{n:"coach",t:"下次来伊善，这座寺庙擂台还在老地方"}],
  after:(G,T,cb)=>playScene([
    {n:"nar",t:"庙会渐渐散去，碧哥走到塔婷面前停下，手里拿着一支竹火箭，上面手绘着那伽纹样"},
    {n:"npc",who:"碧哥",t:"爸爸的火箭，今年爸爸腰不好，没办法自己点，托我带来"},
    {n:"npc",who:"碧哥",t:"每年都是我代替他点，今年……塔婷，你代替爸爸点"},
    {n:"tabtim",f:"surprised",l:"casual",t:"塔婷吗……碧哥让塔婷点……"},
    {n:"tabtim",f:"flustered",l:"casual",t:"经理，来帮塔婷瞄准，塔婷的手抖得不行了"}],
   ()=>RG_RKT.open(best=>{const ok=best>=RG_RKT.MARK,S=G.region.side.isan;S.rkt=best;rgMeet(G,"tabtim",ok?4:2);save();
    playScene([
     {n:"nar",t:ok?`爸爸的火箭冲上去 ${best} 米，比那晚的任何一支都高，欢呼声从寺庙广场的每个角落传来`:`爸爸的火箭飞了 ${best} 米，没赶上碧哥的，不过全场还是为它鼓掌`},
     {n:"npc",who:"碧哥",t:ok?"比我每年放的都高……你的踢腿也一样，我看了一整晚":"火箭掉下来，明年再点就好，打拳也一样……你今晚的踢腿，我有在看"},
     {n:"npc",who:"碧哥",img:"phet_smile",t:"爸爸还不肯承认的，他太顽固，不过我会自己跟爸爸说，今晚看到了什么"},
     {n:"tabtim",f:"sad",l:"casual",t:"……碧哥"},
     {n:"nar",t:"碧哥用厚实的手揉了揉塔婷的头，大概从她小时候之后就没再这样做过了，然后走回皮卡找爸爸"},
     {n:"tabtim",f:"flustered",l:"casual",t:"哈哈，塔婷没有哭哦，是火箭的烟跑进眼睛里",choice:[
      {t:"静静递上手帕",fx:G2=>rgMeet(G2,"tabtim",3),then:[{n:"tabtim",f:"flustered",l:"casual",t:"……真的是烟啦，借我一下就好"}]},
      {t:"“宁哥总有一天也会看到的”",fx:G2=>rgMeet(G2,"tabtim",2),then:[{n:"tabtim",f:"sad",l:"casual",t:"宁哥走得好远了，走到那伽那边去了……不过哪天在擂台上遇到，塔婷会踢给他亲眼看看"}]}]}],cb,{bg:"fair",look:"casual"});}),{bg:"fair",look:"casual"}),
  done:(G)=>addMail(G,{kind:"letter",from:"塔婷",title:"塔婷家来的消息",body:
   "经理\n\n碧哥把火箭的影片传到家族LINE群，弟弟妹妹们狂按爱心\n\n然后爸爸打电话给塔婷，是两年来第一次，只问了一句：“跟你一起瞄准火箭的那个人是谁”\n\n塔婷说是诗里猜拳馆的经理，爸爸安静了好久，然后说：“帮我谢谢他们”\n\n至于宁哥，还是没回塔婷的讯息，塔婷会再试试\n\n塔婷"})};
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
    if(S.phase==="intro"){el.innerHTML=`<div class="mbox px"><h2>${S.storm?"穿越拉威风暴":"用帆船引开帮派的船"}</h2><div style="display:flex;gap:8px;align-items:center"><img src="${faceSrc("chaba","happy")}" alt="" style="width:40px;height:40px;image-rendering:pixelated"><span>${S.storm?"……雨下很大，礁石比平常密，哥哥会用无线电报路，从深水道把快艇引出去":"……按左右躲礁石，风来了就按扬帆，好吗，我们的船轻，进得了礁石区，他们的船重，进不来"}</span></div>
      <p class="center meta">保持距离撑满 ${this.tt()} 秒</p><div class="mfoot roadbtns"><button class="btn primary" data-sl="go">出航 ▸</button></div></div>`;return;}
    if(S.phase==="play"){el.innerHTML=`<div class="mbox px"><div class="shud"><span>距离</span><div class="sgap"><b id="slgap"></b></div><span><b id="slt">${this.tt()}</b> 秒</span></div>
      <canvas id="slcv" width="240" height="320"></canvas><div class="sbtn"><button class="btn" id="slL">◀ 左</button><button class="btn gust" data-sl="sail">扬帆</button><button class="btn" id="slR">右 ▶</button></div></div>`;
      const hold=(id,d)=>{const b=document.getElementById(id);const on=e=>{e.preventDefault();S.dir=d;},off=()=>{if(S.dir===d)S.dir=0;};b.addEventListener("pointerdown",on);b.addEventListener("pointerup",off);b.addEventListener("pointerleave",off);b.addEventListener("pointercancel",off);};
      hold("slL",-1);hold("slR",1);return;}
    if(S.phase==="end"){el.innerHTML=`<div class="mbox px"><h2>${S.win?(S.storm?"成功引开快艇了！":"帮派的船撞上礁石区了！"):(S.storm?"风暴太强了……":"帮派的船追上来了……")}</h2><p class="center">${S.win?"帮派的快艇冲进礁石区，螺旋桨撞坏了，查芭的帆船却轻轻松松漂了过去":"还没到礁石区，帮派的船就逼近了，不过水警船的灯刚好出现在海湾边缘"}</p>
      <p class="center meta">撞礁石 ${S.hits} 次 · 扬帆乘风 ${S.gusts} 次</p><div class="mfoot roadbtns"><button class="btn primary" data-sl="end">继续 ▸</button></div></div>`;}},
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
    if(S.gust&&!S.gust.used){x.fillStyle="rgba(232,178,58,.35)";x.fillRect(0,S.gust.y-14,240,28);x.fillStyle="#ffe08a";x.font="bold 12px sans-serif";x.fillText("风来了！",96,S.gust.y+4);}
    for(const r of S.rocks){x.fillStyle=r.hit?"#5a5a5a":"#7a6a5a";x.fillRect(r.x-r.r,r.y-r.r*.7,r.r*2,r.r*1.4);x.fillStyle="#cfe9f2";x.fillRect(r.x-r.r,r.y+r.r*.6,r.r*2,2);}
    x.fillStyle="#f2efe6";x.fillRect(S.x-5,240,10,30);x.fillStyle=S.boost>0?"#ffe08a":"#e8e2d0";x.beginPath();x.moveTo(S.x,214);x.lineTo(S.x+16,252);x.lineTo(S.x,252);x.fill();x.fillStyle="#c0392b";x.fillRect(S.x-7,268,14,4);
    const py=274+Math.max(0,S.gap)*1.1;if(py<320){x.fillStyle="#222";x.fillRect(S.x-12,py,24,26);x.fillStyle="#e33";x.fillRect(S.x-12,py,24,4);x.fillStyle="#cfe9f2";x.fillRect(S.x-14,py+26,28,3);}},
  finish(win){const S=this.st;if(S.phase!=="play")return;S.phase="end";S.win=win;AU.sfx&&AU.sfx(win?"level":"ui");this.draw();},
  close(){const S=this.st,el=this.el();this.st=null;if(el)el.remove();if(S&&S.done)S.done(!!S.win);}};
if(typeof QK!=="undefined")Object.assign(QK,{
  ru1:{fst:"pressure",name:"白熊酒吧保镖",sprite:"rg_russian1",lvl:-.9,tilt:{punch:1.5,power:1.5,iq:-2,foot:-1},color:"#4a6fa5",grp:"gang"},
  ru2:{fst:"inside",name:"季马 白熊酒吧的右手",sprite:"rg_russian1",lvl:-.1,tilt:{clinch:1.5,power:1.5,dur:1,speed:-1},color:"#33507a",grp:"gang"},
  ru3:{fst:"power",name:"鲍里斯 白熊酒吧老板",sprite:"rg_russian2",lvl:.7,tilt:{power:2.5,punch:1.5,dur:1.5,foot:-1.5},color:"#d8d8e0",grp:"gang"}});
RG_SIDE.south={cid:"chaba",bg:"pier_south",ring:"bg_pier_south.webp",title:"计划外的比赛 · 码头",
  foes:[{qk:"ru1",t:"这家店每个月都付，这个月不付，就得用别的东西付"},{qk:"ru2",t:"泰拳吗，码头上可没有围绳让你靠"},{qk:"ru3",t:"这码头五年来都是我的，小拳馆的女人想来拿走？"}],
  between:["另一个保镖摘下金表放在鱼箱上，走进圈子中央","鲍里斯把长大衣披在鱼箱上，卷起袖子露出白熊刺青，自己走了下来"],
  intro:(G,D)=>[{n:"nar",t:"那天傍晚，一个陌生号码打来经理的手机，电话那头安静了三秒"},
   {n:"chaba",f:"sad",l:"casual",t:`……我是查芭，阿姨在${D.name}的海鲜餐厅，白熊酒吧的人又来收保护费了`},
   {n:"chaba",f:"sad",l:"casual",t:"哥哥下来帮忙顾店，今晚一个人，坐着轮椅……不想求人，可是求你"}],
  go:"“把地址传来，我现在就过去”",no:"“今晚大家都没力气了，对不起”",
  noT:G=>[{n:"chaba",f:"sad",l:"casual",t:"……嗯，没关系，查芭自己去"},{n:"nar",t:"还来不及道别，电话就断了"}],
  arrive:G=>[{n:"nar",bg:"pier_south",t:"码头边的海鲜餐厅，桌子东倒西歪，三个大汉围着查芭哥哥的轮椅"},
   {n:"npc",who:"鲍里斯",t:"这个月的保护费加倍，同一挂的店都要，不付的话，你家的渔船就别想再出港"},
   {n:"chaba",f:"angry",l:"casual",t:"……滚出这家店"},
   {n:"npc",who:"查芭的哥哥",img:"chaba_bro_sad",t:"查芭，不要……付了吧，我不想看到你也受伤"},
   {n:"chaba",f:"angry",l:"casual",t:"不付，从今天起，一毛都不付"},
   {n:"npc",who:"鲍里斯",t:"那就照拳手的规矩来谈，外面码头空地，三个人，全赢了我不再踏进这家店，输一个，整年付两倍"},
   {n:"coach",t:"没有围绳，没有裁判，小心地滑，准备好的就上"}],
  win:G=>[{n:"nar",t:"鲍里斯倒在鱼箱旁的渔网堆上，两个手下互相搀扶着跑向码头尽头的黑色快艇"},
   {n:"npc",who:"鲍里斯",t:"还没完！今晚你家的渔船一艘都别想剩！"},
   {n:"nar",t:"快艇引擎轰鸣，船头转向查芭家停渔船的码头"},
   {n:"chaba",f:"angry",l:"casual",t:"……经理，上帆船，快，查芭把他们引进礁石区"}],
  lose:G=>[{n:"npc",who:"鲍里斯",t:"两倍，一整年，记住了"},{n:"npc",who:"查芭的哥哥",img:"chaba_bro_sad",t:"没事，没事的，查芭……"},
   {n:"chaba",f:"sad",l:"casual",t:"……对不起，把大家拖来受伤"},{n:"coach",t:"下次来南部，我们把这座码头抢回来"}],
  after:(G,T,cb)=>RG_SAIL.open(won=>{const S=G.region.side.south;S.sail=won?1:0;rgMeet(G,"chaba",won?4:2);save();
   playScene([
    {n:"nar",bg:"sea",t:won?"鲍里斯的快艇轰然撞上礁石区，螺旋桨碎裂四散，水警船的灯刚好从湾口驶来":"鲍里斯的快艇绕圈逼近，可是在它来得及做什么之前，水警船的灯就从湾口驶来了"},
    {n:"chaba",f:"happy",l:"casual",t:won?"……好风，稳手，经理天生就是开帆船的":"……好险，不过逃过了，查芭的帆船从来没输给大海"},
    {n:"nar",bg:"pier_south",t:"回到岸上，好几家同一挂的店老板站在码头等着，今晚的比赛大家都亲眼看到了"},
    {n:"npc",who:"咖喱饭店阿姨",t:"白熊酒吧跟每家店收了五年钱，没有人敢说……小女生都敢了，阿姨也敢"},
    {n:"chaba",f:"sad",l:"casual",t:"……可是如果一家一家不付，他们就会一家一家去找",choice:[
     {t:"“所有店一起不付，然后全部一起去跟水警报案”",fx:G2=>{rgMeet(G2,"chaba",3);G2.region.side.south.how="all";},then:[{n:"nar",t:"店老板们互相看了看，然后一个一个点头，直到全部点完"},{n:"chaba",f:"flustered",l:"casual",t:"……所有店一起，查芭怎么没想到"}]},
     {t:"“把今晚比赛的影片放上拳馆直播，让全南部都知道”",fx:G2=>{rgMeet(G2,"chaba",2);G2.region.side.south.how="live";},then:[{n:"nar",t:"码头比赛的影片，午夜前就传遍了全南部"},{n:"chaba",f:"happy",l:"casual",t:"……传开了，没有人敢再来"}]}]},
    {n:"npc",who:"查芭的哥哥",t:"查芭从来没带过谁回家哦，经理……谢谢你照顾我妹妹"},
    {n:"chaba",f:"flustered",l:"casual",t:"……哥哥，话太多"}],cb,{bg:"sea",look:"casual"});}),
  done:(G,how)=>addMail(G,{kind:"letter",from:"查芭",title:"……来自码头",body:how==="live"?
   "经理\n\n码头的影片有三百万人看过了\n\n白熊酒吧关了，水警每晚都来巡\n\n哥哥每天打开看留言，笑一整天\n\n……谢谢\n\n查芭":
   "经理\n\n全南部同一挂的店一起不付了，一起跟水警报案\n\n白熊酒吧关了，鲍里斯在码头被抓\n\n妈妈要我说，同一挂的店，经理去哪家都终身免费吃\n\n……谢谢\n\n查芭"})};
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
  hate:["漂亮但不会打","偶像干嘛来打拳","去唱你的歌，别来碰拳赛","纯靠脸卖","替赞助商累"],
  cheer:[["梅贝尔","艾丽西亚加油！！一起冲！","m"],["米妮","谁敢酸我朋友，吃我一记灌篮！","m"],["粉丝","声音超好听～～","c"],["粉丝","真正的泰拳公主","c"],["粉丝","谢谢你还愿意唱给我们听","c"],["梅贝尔","Sportygal不抛下自己人！","m"]],
  open(done){this.css();let el=this.el();if(!el){el=document.createElement("div");el.id="rgsing";el.className="mgame";document.body.appendChild(el);}
    this.st={phase:"intro",done};this.draw();
    el.onclick=e=>{const b=e.target.closest("[data-sg]");if(!b)return;const a=b.dataset.sg;if(a==="go")this.start();else if(a==="end")this.close();};
    if(!this.keyH){this.keyH=e=>{const S=this.st;if(!S||S.phase!=="play"||e.repeat)return;const k=e.key.toLowerCase();if(k==="f"||k==="arrowleft")this.tap(0);else if(k==="j"||k==="arrowright")this.tap(1);};document.addEventListener("keydown",this.keyH);}},
  draw(){const S=this.st,el=this.el();if(!S||!el)return;
    if(S.phase==="intro"){el.innerHTML=`<div class="mbox px"><h2>Sportygal直播 · 与艾丽西亚合唱</h2><div style="display:flex;gap:8px;align-items:center"><img src="${faceSrc("alicia","sad")}" alt="" style="width:40px;height:40px;image-rendering:pixelated"><span>……帮我抓拍子，音符落到线上时点左或右，只要你不掉拍，我就不会掉</span></div><div class="mfoot roadbtns"><button class="btn primary" data-sg="go">开始直播 ▸</button></div></div>`;return;}
    if(S.phase==="play"){el.innerHTML=`<div class="mbox px"><div class="shud"><span>LIVE <b id="sgv">0</b> 人观看</span><span>连击 <b id="sgc">0</b></span></div>
      <div class="sgrid"><canvas id="sgcv" width="160" height="214"></canvas><div class="sfeed" id="sgfeed"></div></div>
      <div class="sbtns"><button class="btn" id="sg0">左</button><button class="btn" id="sg1">右</button></div></div>`;
      for(const i of [0,1]){const b=document.getElementById("sg"+i);b.addEventListener("pointerdown",e=>{e.preventDefault();this.tap(i);});}return;}
    if(S.phase==="end"){const q=S.q;el.innerHTML=`<div class="mbox px"><h2>${q>=.8?"今年最爆的直播！":q>=.5?"唱完一首":"声音在抖，但唱到了最后"}</h2><p class="center">完美 ${S.p} · 很好 ${S.g} · 掉拍 ${S.m} · 最高连击 ${S.best}</p><p class="center">最高观看 ${S.peak.toLocaleString()} 人</p><div class="mfoot roadbtns"><button class="btn primary" data-sg="end">结束直播 ▸</button></div></div>`;}},
  start(){const S=this.st,notes=[];let t=1.4;for(let i=0;i<this.N;i++){notes.push({t,l:Math.random()<.5?0:1});t+=i%7===6?.9:(.42+Math.random()*.28);}
    Object.assign(S,{phase:"play",notes,t0:performance.now(),p:0,g:0,m:0,combo:0,best:0,view:1200,peak:1200,feedN:0});this.draw();
    for(let i=0;i<2;i++)this.feed(this.hate[i],"h","留言");
    const loop=()=>{if(this.st!==S||S.phase!=="play")return;const now=(performance.now()-S.t0)/1000;
      for(const n of S.notes)if(!n.done&&now-n.t>.22){n.done=1;this.grade("m");}
      this.paint(now);if(S.notes.every(n=>n.done)){setTimeout(()=>this.finish(),500);return;}requestAnimationFrame(loop);};requestAnimationFrame(loop);},
  tap(l){const S=this.st;if(!S||S.phase!=="play")return;const now=(performance.now()-S.t0)/1000;let best=null;
    for(const n of S.notes)if(!n.done&&n.l===l&&Math.abs(n.t-now)<.3&&(!best||Math.abs(n.t-now)<Math.abs(best.t-now)))best=n;
    if(!best)return;best.done=1;const d=Math.abs(best.t-now);this.grade(d<.09?"p":"g");},
  grade(k){const S=this.st;S[k]++;if(k==="m"){S.combo=0;S.view=Math.max(300,S.view-180);this.feed(this.hate[S.m%this.hate.length],"h","留言");AU.sfx&&AU.sfx("miss");}
    else{S.combo++;S.best=Math.max(S.best,S.combo);S.view+=k==="p"?260:140;if(S.combo%4===0){const c=this.cheer[(S.combo/4-1)%this.cheer.length];this.feed(c[1],c[2],c[0]);}}
    S.peak=Math.max(S.peak,S.view);const v=document.getElementById("sgv");if(v)v.textContent=S.view.toLocaleString();const c=document.getElementById("sgc");if(c)c.textContent=S.combo;},
  feed(t,cls,who){const f=document.getElementById("sgfeed");if(!f)return;const p=document.createElement("p");p.className=cls;p.innerHTML=`<b>${esc(who)}</b> ${esc(t)}`;f.appendChild(p);while(f.children.length>9)f.firstChild.remove();},
  paint(now){const c=document.getElementById("sgcv");if(!c)return;const x=c.getContext("2d");x.fillStyle="#1a1030";x.fillRect(0,0,160,214);
    x.fillStyle="#2a1a48";x.fillRect(78,0,4,214);x.fillStyle="#ea5aa0";x.fillRect(0,184,160,4);
    for(const n of this.st.notes){if(n.done)continue;const y=184-(n.t-now)*150;if(y<-12||y>214)continue;const xx=n.l?120:40;x.fillStyle=n.l?"#9be0ff":"#ffd34d";x.fillRect(xx-14,y-6,28,12);x.fillStyle="#fff";x.fillRect(xx-14,y-6,28,2);}},
  finish(){const S=this.st;if(S.phase!=="play")return;S.q=(S.p+.6*S.g)/this.N;S.phase="end";AU.sfx&&AU.sfx(S.q>=.8?"level":"ui");this.draw();},
  close(){const S=this.st,el=this.el();this.st=null;if(el)el.remove();if(S&&S.done)S.done(S.q||0);}};
if(typeof QK!=="undefined")Object.assign(QK,{
  ss1:{fst:"pressure",name:"拿荧光棒的私生饭",sprite:"rg_sasaeng1",lvl:-1.2,tilt:{speed:1.5,stamina:1,power:-1,iq:-2},color:"#ea5aa0",grp:"gang"},
  ss2:{fst:"footwork",name:"用长镜头偷拍的摄影师",sprite:"rg_sasaeng1",lvl:-.4,tilt:{speed:2,foot:1.5,power:-1,guard:-1},color:"#7a4ab0",grp:"gang"},
  ss3:{fst:"counter",name:"私生饭头头 前业余拳手",sprite:"rg_sasaeng2",lvl:.5,tilt:{counter:1.5,punch:1.5,iq:.5},color:"#3a1f5a",grp:"gang"}});
RG_SIDE.central={cid:"alicia",bg:"tvstudio",ring:"bg_tvstudio.webp",title:"计划外的比赛 · 演唱会后台",
  foes:[{qk:"ss1",t:"艾丽西亚是粉丝的！不是哪间拳馆的！"},{qk:"ss2",t:"一张就好，拍一张就好！让开啦！"},{qk:"ss3",t:"我跟了她三年，每场演唱会，每场比赛……你们拳馆是哪里冒出来的"}],
  between:["另一个粉丝举起长镜头相机，一边狂拍一边冲进来","粉丝头头把粉红连帽衣的拉链拉到顶，推了推眼镜，摆出打过拳的人才有的防守架势"],
  intro:(G,D)=>[{n:"nar",t:"晚上十点，经理的手机跳出艾丽西亚的语音讯息，背景吵成一片"},
   {n:"alicia",f:"sad",l:"casual",t:`经理……今晚 Sportygal 有迷你演唱会，在${D.name}，有一群私生饭从华富里就一路跟着我，昨晚还有人跑到房门口等`},
   {n:"alicia",f:"flustered",l:"casual",t:"活动保全有两个人……不是要你来哦，只是说一声，万一你有空"}],
  go:"“把位置传来，我们拳馆马上过去”",no:"“请他们加派保全吧，今晚我们拳馆真的撑不住了”",
  noT:G=>[{n:"alicia",f:"pout",l:"casual",t:"……It's fine. 我习惯了"}],
  arrive:G=>[{n:"nar",bg:"tvstudio",t:"演唱会后台，走道上排满绿金色的那伽能量饮料看板，后门被一群拿着荧光棒和长镜头的人挤开一条缝"},
   {n:"npc",who:"梅贝尔",t:"是诗里猜拳馆的经理对吧！来得正好，两个保全挡不住了"},
   {n:"npc",who:"米妮",t:"艾丽西亚在化妆室里，门锁着，怎么都不肯出来"},
   {n:"npc",who:"私生饭头头",t:"开门！艾丽西亚在直播里答应过要见粉丝的！"},
   {n:"alicia",f:"angry",l:"casual",t:"我答应过见粉丝，没有答应让人闯进化妆室！……经理？你真的来了吗"},
   {n:"coach",t:"走道很窄，不用打大场面，把这些人从门口挡开就够了，准备好的就上"}],
  win:G=>[{n:"nar",t:"粉丝头头靠墙坐倒，活动保全带着观光警察赶到，私生饭一个一个从后门被带走"},
   {n:"npc",who:"米妮",t:"清场完毕！……哇，诗里猜拳馆是真材实料耶"},
   {n:"nar",show:[{id:"alicia",l:"casual"}],t:"化妆室的门打开了，艾丽西亚坐在镜子前，手在发抖，睫毛膏都晕开了"},
   {n:"npc",who:"吉先生 私人经纪人",t:"再十分钟就直播了，艾丽西亚，赞助商那伽能量饮料想用刚才那场打斗的影片开场，点阅一定会暴涨"},
   {n:"alicia",f:"sad",l:"casual",t:"……我唱不了，经理，声音出不来"},
   {n:"alicia",f:"sad",l:"casual",t:"大家都想要镜头里的公主，没有人想要会打拳的人……有些日子，我都忘了自己为什么打拳"}],
  lose:G=>[{n:"npc",who:"私生饭头头",t:"看吧，拳馆也拦不住我！"},{n:"npc",who:"梅贝尔",t:"保全来了！大家先退开！"},
   {n:"alicia",f:"sad",l:"casual",t:"……谢谢你来，今晚的直播我要取消了"},{n:"coach",t:"下次来中部，我们不会再让任何人靠近那扇门"}],
  after:(G,T,cb)=>playScene([
    {n:"nar",t:"梅贝尔和米妮在艾丽西亚两边坐下，经理靠着门站着",choice:[
     {t:"“你打拳是因为想打，我从第一场就看到了”",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"alicia",f:"flustered",l:"casual",t:"……第一场，你还记得啊"}]},
     {t:"“今晚唱给自己听，不用唱给赞助商”",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"alicia",f:"happy",l:"casual",t:"……唱给自己，我好久没这样做了"}]}]},
    {n:"npc",who:"梅贝尔",t:"Sportygal 永远一起上台，没有人要自己一个人唱"},
    {n:"npc",who:"米妮",img:"minnie_smirk",t:"而且拳馆经理也会抓拍子对吧？"},
    {n:"alicia",f:"flustered",l:"casual",t:"……帮我抓拍子，只要你不掉拍，我就不会掉"}],
   ()=>RG_SING.open(q=>{const S=G.region.side.central;S.sing=+(q||0).toFixed(2);rgMeet(G,"alicia",q>=.6?4:2);save();
    playScene([
     {n:"nar",bg:"tvstudio",t:q>=.6?"歌唱完了，直播留言被粉红爱心刷屏，刷到看不见字":"艾丽西亚的声音抖了两段，可是她唱完了整首歌，梅贝尔和米妮一直搂着她的肩膀"},
     {n:"npc",who:"吉先生 私人经纪人",t:"太棒了！那就照赞助商要求，上传后台打斗的影片吧，那伽一年付我们……"},
     {n:"alicia",f:"happy",l:"casual",t:"不要"},
     {n:"alicia",f:"happy",l:"casual",t:"那支影片是诗里猜拳馆的人为了保护我而受伤，不是内容，从今晚起，什么可以上镜头，由我自己选"},
     {n:"npc",who:"吉先生 私人经纪人",img:"krit_panic",t:"艾丽西亚，那伽的合约不是这样写的……"},
     {n:"alicia",f:"happy",l:"casual",t:"那就重写，不然就不要有合约……I'm a fighter. I choose."},
     {n:"npc",who:"梅贝尔",img:"mabelle_excited",t:"耶！！这才是我朋友！"},
     {n:"alicia",f:"flustered",l:"casual",t:"……别误会哦，我敢这样说，不是因为你站在那里……可能有一点点啦"}],cb,{bg:"tvstudio",look:"casual"});}),{bg:"tvstudio",look:"casual"}),
  done:(G)=>addMail(G,{kind:"letter",from:"艾丽西亚",title:"公主的Update",body:
   "Dear 诗里猜拳馆经理\n\n我已经通知那伽能量饮料了，不是我自己选的内容，我不会做，他们想重新谈……我不会急着回答\n\n那群私生饭已经被所有活动封锁了，梅贝尔做了“诗里猜拳馆”的灯牌挂在后台，米妮要了丹师傅的电话（不准问要做什么）\n\n昨天我练了六小时，完全没开镜头，It felt… mine.\n\nAlicia"})};
function rgSideDue(G,T){const R=G.region,D=ROAD_DEST[T.dest];if(!R||!D||T.fa||T.series)return null; /* v1.91.388: a local (belt-held) trip can bring her act-1 trouble back too, so a lost side fight is never gone for good — the epic waits for it */const X=RG_SIDE[D.r];if(!X)return null;
  const S=(R.side=R.side||{})[D.r]=R.side[D.r]||{};if(S.won)return null;if(R.joined&&R.joined[X.cid])return null;if(!(R.arrived||{})[D.r])return null;
  if(S.triedAbs!=null&&S.triedAbs===T.abs)return null;return X;}
/* ---------- v1.91.122 (Man): the camp's own journey through the Four Regions ----------
   RG_MS: milestone nights back at camp — first province belt, first four-belt ticket, each cup, all four cups (national).
   RG_WARM: quiet hotel-night moments with the five, each once, in place of a hotel gag; lines read the camp's real progress. */
const RG_MSL={
 belt1:{bg:"camp_night",
  head:(G,q)=>`那晚回到拳馆已经很晚了，可是没有人肯去睡，${(ROAD_DEST[q.dest]||{name:""}).name}的府冠军腰带摆在餐桌正中央`,
  me:{kati:"爷爷……这是诗里猜拳馆在清迈以外拿到的第一条腰带，我带来给爷爷看了哦",
   mali:"茉莉把照片传给妈妈了～妈妈只回了一句：“看到了”……那样就够了",
   rin:"那晚的胜率我算的是百分之三十八……很高兴数字错了",
   ploy:"膝盖还行，腰带也到手了……今晚让我在这里静静多坐一会儿",
   fah:"谁想拍珐跟腰带的合照都可以哦！……也传给奶奶，奶奶一定会打电话来问"},
  any:{kati:"外府来的腰带……爷爷说过，总有一天诗里猜拳馆会到比清迈更远的地方打拳，爷爷说对了",
   mali:"让茉莉摸一下嘛～比想像的还重！下一条茉莉也要哦",
   rin:"我在黑色笔记本开了新的一页，标题是“四地区冠军赛”，现在只有一行……我不希望它只有一行太久",
   ploy:"第一条永远最难，后面会比较轻松……不是因为对手弱，是因为我们已经知道自己做得到",
   fah:"珐才没有嫉妒哦！……只是下一条珐要自己拿，记住了！"},
  coach:"我们拳馆在外地的第一条腰带，今晚尽量吃，明天一样五点跑步",
  end:"阿丹姨从厨房端出一锅缅式咖喱，大家同时欢呼"},
 ticket:{bg:"camp_night",
  head:(G,q)=>`协会来的信放在桌上，诗里猜拳馆已集齐${RG[q.r].name}的四条腰带，取得挑战地区冠军的资格`,
  any:{kati:"四条了！接下来是真正的地区冠军……我连大家的份都一起手抖了",
   mali:"都到地区冠军了吗～感觉昨天我们还在为乡镇赛紧张呢",
   rin:"从乡镇赛到这里，花的时间比我预期的少……我喜欢自己这样猜错",
   ploy:"以前在黄金虎的时候，我以为小拳馆到不了这里……我想错了",
   fah:"地区冠军也是人啊！会打就会输，珐才不怕哦……谁要上场跟珐说，珐帮忙当助手"},
  coach:"三场赢两场，不是一场就结束，看录影，拆招，照看到的去练，好了，去休息吧"},
 cup1:{bg:"camp_night",
  head:(G,q)=>`拳馆大厅的架子上，猜爷爷的照片旁边，摆着${RG[q.r].name}冠军奖杯`,
  me:{kati:"爷爷，诗里猜拳馆是地区冠军了哦……我把奖杯放在爷爷旁边，让爷爷每天都看得到",
   mali:"茉莉跟妈妈视讯，妈妈第一次看完全场～……茉莉已经哭了，不要看哦",
   rin:"十九岁那年，我在笔记本写过：“再也没机会站上大擂台”……今天我把那一行划掉了",
   ploy:"我第一座不是为了讨好谁，而是因为自己想打才赢来的奖杯……好奇怪哦",
   fah:"珐是地区冠军了！奶奶一定会讲给全市场的人听……喂，谢谢你，珐只说一次"},
  any:{kati:"我们到地区级了！从爷爷用几个旧沙包盖起来的小拳馆……",
   mali:"地区级了～！茉莉要写信告诉妈妈……这封茉莉会真的寄出去",
   rin:"地区级，我确认过三次了，不是在做梦",
   ploy:"地区级了……大家，明天不用五点起床，我自己去跟丹师傅说",
   fah:"地区级！！珐没有哭哦，是灰尘跑进眼睛里！"},
  coach:"猜爷爷说过，总有一天这间拳馆会有地区级的奖杯……今天到了，不过先别满足，还有三个地区",
  end:"那晚宿舍的灯到两点都没熄，笑声一路传到训练场"},
 cup2:{bg:"camp_night",
  head:(G,q)=>`拳馆大厅的架子上，猜爷爷的照片旁边，摆着${RG[q.r].name}的奖杯放在第一座旁边，大厅的架子开始变窄了`,
  any:{kati:"第二座奖杯了！爷爷照片旁的架子开始挤了，我得请丹师傅加做一层",
   mali:"两个地区了～茉莉开始记得泰国地图上的路了哦",
   rin:"四分之二，百分之五十……后半段总是比前半段累",
   ploy:"两座奖杯了，先别得意，剩下的地区已经知道我们是谁了",
   fah:"两座！珐觉得我们可以拿下全国……珐是说真的，不是开玩笑"}},
 cup3:{bg:"camp_night",
  head:(G,q)=>`拳馆大厅的架子上，猜爷爷的照片旁边，摆着${RG[q.r].name}的奖杯是第三座，架子上只剩一个空位`,
  any:{kati:"只剩一个地区了……再一个地区，诗里猜拳馆就是全国级的拳馆了",
   mali:"只差一点点了～茉莉每天傍晚都要加练，不让谁一个人扛",
   rin:"剩一个地区，我已经拟好三种计画了……第四种是相信彼此",
   ploy:"最后一座最重，因为大家都开始怕失手……别怕，我们能走到这里不是因为运气",
   fah:"再一座！谁累了，珐来扛……不是担心哦，只是不想等"}},
 nat:{bg:"camp_night",
  head:(G,q)=>"第四座奖杯放上架子，四个地区集齐，全国集齐",
  any:{kati:"诗里猜拳馆是全国冠军了哦，爷爷……我不用再在看台上找爷爷了，因为我知道爷爷就在这里",
   mali:"全国耶～从猜也一路到清莱……爸爸一定在笑着",
   rin:"我开始用新的黑色笔记本了，第一页一个数字都没有，只有大家的名字",
   ploy:"我以前打拳是为了不让谁失望……现在是为了你们，这样好多了",
   fah:"重要的人总是会离开……可是你们哪里都没去，珐……珐很高兴哦，只说一次，不准笑！"},
  coach:"全国级……猜爷爷一定比谁都想看到这一天，今年拜师礼的时候我会说给他听",
  end:"那天晚上大家把草席拖到训练场中央睡，数着星星，一个接一个睡着了"}};
function rgCampGirls(G){return CANON_IDS.filter(id=>G.F[id]&&G.F[id].camp==="player"&&!(typeof isAway==="function"&&isAway(G,id)));}
function rgMsSteps(G,q){const M=RG_MSL[q.k];if(!M)return null;const gs=rgCampGirls(G),win=q.id&&gs.includes(q.id)?q.id:null;
  const S=[{n:"nar",t:M.head(G,q)}];
  if(win&&M.me)S.push({n:win,f:"happy",l:"casual",t:M.me[win]});
  const rest=gs.filter(id=>id!==win);const lim=M.me||q.k==="ticket"||q.k==="nat"?5:3;
  for(const id of rest.slice(0,lim))S.push({n:id,f:id==="fah"?"flustered":"happy",l:"casual",t:M.any[id]});
  if(M.coach)S.push({n:"coach",t:M.coach});if(M.end)S.push({n:"nar",t:M.end});
  for(const id of gs)add(G,id,"morale",3);S.push({n:"nar",t:"全馆 士气 +3"});return S;}

const rgB=(G)=>REGION.beltTotal(G),rgC=(G)=>((G.region&&G.region.cups)||[]).length;
const RG_WARM=[
 /* v1.91.422–424 (Man 9 ธ.ค.: "the regional chapter is where each of them grows"): each main girl's growth scene, on the first trip she rides along
    to her partner region (text in story.js). tie = it always plays on that trip's night, ahead of the random moments */
 {id:"kati_mom",g:["kati"],r:"central",tie:1,ok:G=>!(G.seen&&G.seen.kati_grown)&&typeof KATI_MOM==="function",bg:"hotel_room",s:(G,D,T)=>KATI_MOM(G,{place:D.name,won:T&&T.won,fought:!!(T&&T.fid==="kati")})},
 {id:"mali_grow",g:["mali"],r:"south",tie:1,ok:G=>!!(G.seen&&G.seen.mali_split&&!G.seen.mali_grown)&&typeof MALI_GROWN==="function",bg:"hotel_room",s:(G,D,T)=>MALI_GROWN(G,{place:D.name,has:id=>((T&&T.party)||[]).includes(id)})},
 {id:"rin_grow",g:["rin"],r:"central",tie:1,ok:G=>!!(G.seen&&G.seen.rin_kidgame&&!G.seen.rin_grown)&&typeof RIN_GROWN==="function",bg:"hotel_room",s:(G,D,T)=>RIN_GROWN(G,{place:D.name})},
 {id:"ploy_grow",g:["ploy"],r:"isan",tie:1,ok:G=>!!(G.seen&&G.seen.ploy_alone&&!G.seen.ploy_grown)&&typeof PLOY_GROWN==="function",bg:"night",s:(G,D,T)=>PLOY_GROWN(G,{place:D.name})},
 {id:"kati_gloves",g:["kati"],ok:G=>rgB(G)>=1,bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"凌晨一点，卡蒂房间的灯还亮着，门半掩，卡蒂坐在窗边，第一副拳套放在腿上"},
  {n:"kati",f:"sad",l:"casual",t:`爷爷，今晚我住在${D.name}哦，是我到过离家最远的地方`},
  {n:"kati",f:"surprised",l:"casual",t:"经理！你听到了吗，这副拳套我每趟旅程都带着，不然睡不着",choice:[
   {t:"坐到旁边，问爷爷喜欢哪个府",fx:G2=>add(G2,"kati","bond",2),then:[{n:"kati",f:"happy",l:"casual",t:"爷爷最喜欢程逸，爷爷说那里的观众喊得比哪里都大声……我想有一次带大家都去"}]},
   {t:"“孙女带拳馆走到这么远，爷爷一定很高兴”",fx:G2=>add(G2,"kati","bond",2),then:[{n:"kati",f:"flustered",l:"casual",t:"……而且我不是一个人来，有经理和大家一起"}]}]}]},
 {id:"kati_kids",g:["kati"],r:"north",bg:"rg_north",s:(G,D)=>[
  {n:"nar",t:"傍晚，饭店停车场有五六个附近的小孩站着打空拳，模仿卡蒂的招式"},
  {n:"kati",f:"happy",l:"casual",t:"防守要再高一点！这样这样，对，好棒！"},
  {n:"nar",t:"卡蒂教了半小时，就像拳馆星期六的儿童班，最小的孩子抓着她的手不肯放"},
  {n:"kati",f:"flustered",l:"casual",t:"我也是从这样的空地开始的……哪天这些孩子说不定会站上四地区冠军赛的擂台哦"}]},
 {id:"kati_letter",g:["kati"],ok:G=>rgC(G)>=1,bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"卡蒂在房间的桌前写信，写了又擦，第一页已经写满了"},
  {n:"kati",f:"happy",l:"casual",t:`平常我写给爷爷的信都在忌日烧掉，不过这封我要先留着……等拳馆集齐四个地区再烧`},
  {n:"kati",f:"flustered",l:"casual",t:"现在有 "+rgC(G)+" 座奖杯了，我把每个人的名字都写进去了……经理的名字我写得最大，不准看哦！",choice:[
   {t:"答应她不看",fx:G2=>add(G2,"kati","bond",2),then:[{n:"kati",f:"happy",l:"casual",t:"说好了哦！……要是真的想知道，等烧的那天，我念给你听"}]},
   {t:"打趣问写最大是什么意思",fx:G2=>add(G2,"kati","bond",3),then:[{n:"kati",f:"flustered",l:"casual",t:"就…就是重要的意思啊！没有别的意思！快去睡啦！"}]}]}]},
 {id:"mali_garland",g:["mali"],bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:`茉莉把饭店门前树上掉下来的花，在${D.name}要来满满一把，从八点就坐在床上串`},
  {n:"mali",f:"happy",l:"casual",t:"茉莉五岁就会串花了～妈妈教的，每逢佛日都在寺庙门口卖"},
  {n:"mali",f:"happy",l:"casual",t:"这串给卡蒂姐，这串给琳姐，珀洛伊姐的，珐姐的……然后这串是经理的，挂在车前哦，保佑平安回家",choice:[
   {t:"马上挂到车子的后视镜上",fx:G2=>add(G2,"mali","bond",2),then:[{n:"mali",f:"flustered",l:"casual",t:"真的挂了～……茉莉每趟旅程都会串新的"}]},
   {t:"请她教你串",fx:G2=>add(G2,"mali","bond",3),then:[{n:"nar",t:"十分钟过去，经理的花环歪向一边"},{n:"mali",f:"happy",l:"casual",t:"歪歪的可是好可爱～这串茉莉自己留着哦"}]}]}]},
 {id:"mali_sea",g:["mali"],r:"south",bg:"sea",s:(G,D)=>[
  {n:"nar",t:"傍晚，茉莉一个人抱着膝盖坐在海边，没有像平常那样笑"},
  {n:"mali",f:"sad",l:"casual",t:"这里的海跟猜也家门口的一样……爸爸喜欢带茉莉坐着看渔船回港"},
  {n:"mali",f:"sad",l:"casual",t:"今天茉莉不想笑，让茉莉休息一天哦……什么都不用说也可以",choice:[
   {t:"静静坐在旁边，直到天黑",fx:G2=>add(G2,"mali","bond",3),then:[{n:"nar",t:"海浪不断拍上来，直到第一盏船灯出现在海平线上"},{n:"mali",f:"happy",l:"casual",t:"谢谢你没有问，明天茉莉会照常对大家笑的～"}]},
   {t:"“爸爸一定在某个地方看到你打拳了”",fx:G2=>add(G2,"mali","bond",2),then:[{n:"mali",f:"sad",l:"casual",t:"……茉莉也想这样相信，可以再说一次吗，一次就好"}]}]}]},
 {id:"mali_cry",g:["mali"],ok:G=>rgB(G)>=2,bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"大家都聚在珀洛伊房间，可是茉莉不见了好久，经理发现她坐在逃生梯上，眼睛红红的"},
  {n:"mali",f:"flustered",l:"casual",t:"啊！没有哭哦～只是……每次拳馆赢了，茉莉都好想让爸爸看到"},
  {n:"mali",f:"sad",l:"casual",t:"爸爸以前说女生打拳没有未来……现在我们拳馆的腰带已经有 "+rgB(G)+" 条了哦，好想让爸爸看到",choice:[
   {t:"“你的未来已经开始了，全馆的人都看到了”",fx:G2=>add(G2,"mali","bond",3),then:[{n:"mali",f:"happy",l:"casual",t:"全馆的人都看到了……真的耶～我们回去庆祝吧"}]},
   {t:"递上手帕，坐着等到她不再抽泣",fx:G2=>add(G2,"mali","bond",2),then:[{n:"mali",f:"flustered",l:"casual",t:"经理的手帕，茉莉先借走哦，洗好再还……也可能不还～"}]}]}]},
 {id:"rin_stars",g:["rin"],bg:"night",s:(G,D)=>[
  {n:"nar",t:"饭店屋顶上，琳仰躺在帆布椅上，黑色笔记本合着放在一旁"},
  {n:"rin",f:"surprised",l:"casual",t:"……经理，我不是在偷懒哦，今天我刻意什么都不记，想试试看会怎么样"},
  {n:"rin",f:"happy",l:"casual",t:`在${D.name}的星星看得比清迈清楚，大概……不对，不算，今晚不算`,choice:[
   {t:"躺到旁边的椅子上，跟她一起什么都不数",fx:G2=>add(G2,"rin","bond",3),then:[{n:"nar",t:"过了二十分钟，琳一个数字都没说"},{n:"rin",f:"flustered",l:"casual",t:"……这是我在这趟旅程里记得最清楚的二十分钟，这个数字请让我算进去哦"}]},
   {t:"问她不做笔记的感觉如何",fx:G2=>add(G2,"rin","bond",2),then:[{n:"rin",f:"happy",l:"casual",t:"怪怪的，像忘了戴眼镜……不过有些东西看得更清楚了"}]}]}]},
 {id:"rin_laugh",g:["rin"],ok:G=>rgB(G)>=3,bg:"hotel_room",s:(G,D)=>[
  {n:"rin",f:"happy",l:"casual",t:"经理，我想给你看一组统计，我从第一趟旅程就开始收集了"},
  {n:"nar",t:"黑色笔记本那页标题写着：“大家在车上笑的次数”，每趟旅程的划记越排越长"},
  {n:"rin",f:"flustered",l:"casual",t:"第一趟十二次，最近一趟四十一次，光珐一个人就十九次……对打拳完全没用，可是我想留着",choice:[
   {t:"“这是整本笔记里最棒的统计”",fx:G2=>add(G2,"rin","bond",3),then:[{n:"rin",f:"flustered",l:"casual",t:"……我也这么想，只是没想到会有人同意"}]},
   {t:"问她自己笑了几次",fx:G2=>add(G2,"rin","bond",2),then:[{n:"rin",f:"pout",l:"casual",t:"我没有算自己……好啦，有算，七次，五次是因为经理，满意了吗"}]}]}]},
 {id:"rin_dad",g:["rin"],ok:G=>rgC(G)>=1,bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"琳一动不动盯着手机好久，萤幕上是爸爸传来的讯息"},
  {n:"rin",f:"surprised",l:"casual",t:"爸爸传来地区冠军奖杯的新闻……爸爸也会看拳赛新闻吗，我完全不知道"},
  {n:"rin",f:"sad",l:"casual",t:"讯息最后写着：“爸爸懂了，为什么你不回来接公司”……经理，我该回什么才好",choice:[
   {t:"“只要回谢谢，然后邀爸爸来看比赛”",fx:G2=>add(G2,"rin","bond",3),then:[{n:"nar",t:"琳打了又删，重打了三次，才按下送出"},{n:"rin",f:"happy",l:"casual",t:"送出去了……爸爸已读了，爸爸正在输入"}]},
   {t:"“不用急着回，先把这份心情留着也可以”",fx:G2=>add(G2,"rin","bond",2),then:[{n:"rin",f:"happy",l:"casual",t:"好，我先留着……再读个十遍"}]}]}]},
 {id:"ploy_knee",g:["ploy"],bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"半夜十二点，经理下楼买水，遇见珀洛伊一个人坐在贩卖机前，用冰敷着膝盖"},
  {n:"ploy",f:"surprised",l:"casual",t:"……别跟后辈们说哦，只是有点紧而已，没事的"},
  {n:"ploy",f:"sad",l:"casual",t:"以前，这膝盖就是我的全部，要是好不了，就什么都不剩了……不过最近我不太这样想了",choice:[
   {t:"帮她拿着冰袋敷",fx:G2=>add(G2,"ploy","bond",3),then:[{n:"ploy",f:"flustered",l:"casual",t:"……不用啦，我自己来就好……好吧，五分钟"}]},
   {t:"“现在你拥有的不只是膝盖了”",fx:G2=>add(G2,"ploy","bond",2),then:[{n:"ploy",f:"happy",l:"casual",t:"有整晚吵吵闹闹的后辈们，有喜欢半夜下来买水的经理……对，不只是膝盖了"}]}]}]},
 {id:"ploy_tea",g:["ploy"],r:"isan",bg:"night_isan",s:(G,D)=>[
  {n:"nar",t:"珀洛伊打开妈妈托人从呵叻带来的保温壶，把乌龙茶倒进桌上排成一列的纸杯"},
  {n:"ploy",f:"happy",l:"casual",t:"是妈妈泡的……妈妈泡给大家的，说睡前喝会睡得好"},
  {n:"ploy",f:"sad",l:"casual",t:"妈妈从第二年起就不来看我比赛了，心脏受不了……可是每次知道我要上伊善，都会泡茶带来",choice:[
   {t:"一口气喝完，再要第二杯",fx:G2=>add(G2,"ploy","bond",2),then:[{n:"ploy",f:"happy",l:"casual",t:"我会跟妈妈说有人要了第二杯，她一定比我赢了还高兴"}]},
   {t:"“哪天带妈妈来看一场不可怕的比赛吧”",fx:G2=>add(G2,"ploy","bond",3),then:[{n:"ploy",f:"flustered",l:"casual",t:"……有不可怕的比赛吗，要是有，我想让妈妈坐在经理旁边"}]}]}]},
 {id:"ploy_carry",g:["ploy","fah"],bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"在公共房看电影看到一半，珐靠着珀洛伊的肩膀睡着了，手里还抓着零食"},
  {n:"ploy",f:"happy",l:"casual",t:"嘘……我抱她回房间好了，现在叫醒她会吵翻整层楼"},
  {n:"nar",t:"珀洛伊抱着珐走过走廊，珐轻声说着梦话"},
  {n:"fah",f:"flustered",l:"casual",t:"……珀洛伊姐……珐没有睡着哦……只是休息一下眼睛……"},
  {n:"ploy",f:"happy",l:"casual",t:"好好好，没有睡着……经理，帮我开一下门，我帮她盖好被子就过来",choice:[
   {t:"开门，再捡起掉下来的零食跟过去",fx:G2=>{add(G2,"ploy","bond",2);add(G2,"fah","bond",2);},then:[{n:"nar",t:"早上，珐坚持跟每个人说，她是自己走回房间的"}]},
   {t:"拍照存证",fx:G2=>{add(G2,"ploy","bond",1);add(G2,"fah","bond",2);},then:[{n:"nar",t:"早上，珐看到照片，追着经理绕停车场跑"},{n:"fah",f:"pout",l:"casual",t:"现在就删掉！！……先传给珐再删！"}]}]}]},
 {id:"fah_storm",g:["fah"],bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:`半夜两点，暴风雨来袭 · ${D.name}，雷声轰隆，震得玻璃都在抖，然后整间饭店停电`},
  {n:"nar",t:"珐的房门一个接一个被敲响，卡蒂、茉莉、琳、珀洛伊，每人抱着一颗枕头"},
  {n:"fah",f:"flustered",l:"casual",t:"大家都来干嘛啦！……怕打雷哦，那好吧，睡珐的房间也可以，珐帮你们守着"},
  {n:"nar",t:"没有人说破，大家都知道珐从小怕打雷，大家只是挤在两张床上睡，直到暴风雨过去"},
  {n:"fah",f:"flustered",l:"casual",t:"……喂，干嘛站在门口，进来啊，不是在邀你哦，只是停电，走廊很暗",choice:[
   {t:"在房间里靠着门坐到天亮",fx:G2=>add(G2,"fah","bond",3),then:[{n:"fah",f:"flustered",l:"casual",t:"……谢谢，只说一次，不准跟别人讲"}]},
   {t:"讲鬼故事给大家听",fx:G2=>add(G2,"fah","bond",1),then:[{n:"fah",f:"angry",l:"casual",t:"喂喂喂！！……继续讲啊，珐才不怕，珐只是抓着你的手臂而已"}]}]}]},
 {id:"fah_laundry",g:["fah"],ok:G=>rgB(G)>=1,bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"早上，每个人的练习服都折得整整齐齐放在房门口，散发着柔软精的香味"},
  {n:"mali",f:"surprised",l:"casual",t:"是谁帮忙洗的呀～不是茉莉哦"},
  {n:"fah",f:"pout",l:"casual",t:"不是珐！珐睡过头，整晚都在睡！"},
  {n:"nar",t:"珐的指尖还泡得皱皱的，老虎外套口袋里露出投币洗衣机的收据",choice:[
   {t:"假装相信，然后对着空气感谢帮忙洗的人",fx:G2=>add(G2,"fah","bond",3),then:[{n:"fah",f:"flustered",l:"casual",t:"……洗的人大概很高兴吧，不知道啦，珐可没有洗哦！"}]},
   {t:"把收据拿起来亮给她看",fx:G2=>add(G2,"fah","bond",1),then:[{n:"fah",f:"angry",l:"casual",t:"还来！！……好啦，是珐洗的，奶奶教的，住在谁家就要帮忙，满意了没！"}]}]}]},
 {id:"fah_style",g:["fah"],ok:G=>rgB(G)>=4,bg:"night",s:(G,D)=>[
  {n:"nar",t:"白天在车上，大家聊起家乡的拳法，卡蒂讲他绍，茉莉讲猜也，珀洛伊讲呵叻，琳讲华富里，那晚珐异常安静"},
  {n:"fah",f:"pout",l:"casual",t:"大家都有家乡的拳派，珐没有，珐完全是在真正的擂台上打出来的……不是在难过哦，只是说一下"},
  {n:"fah",f:"sad",l:"casual",t:"珐到底算哪一派啊，喂",choice:[
   {t:"“诗里猜拳馆派，你是这一派的第一人”",fx:G2=>add(G2,"fah","bond",3),then:[{n:"fah",f:"flustered",l:"casual",t:"……这一派的第一人，听起来很帅嘛，珐就用这个名字，不准改"}]},
   {t:"“一个不必像任何人的流派”",fx:G2=>add(G2,"fah","bond",2),then:[{n:"fah",f:"happy",l:"casual",t:"不必像任何人……对，珐本来就跟谁都不像！你难得说对一次"}]}]}]},
 {id:"duo_kati_mali",g:["kati","mali"],bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:`卡蒂和茉莉晚上十一点偷偷跑去便利商店买吃的，提着两大袋回来`},
  {n:"kati",f:"happy",l:"casual",t:"经理！不准跟丹师傅说哦，也有经理的份"},
  {n:"mali",f:"happy",l:"casual",t:`当地限定：${D.name}只有便利商店才买得到的那种哦～茉莉自己挑的`},
  {n:"nar",t:"五分钟后，房间里满是笑声和零食碎屑，隔壁房敲门提醒了两次",choice:[
   {t:"一起坐着吃到袋子见底",fx:G2=>{add(G2,"kati","bond",2);add(G2,"mali","bond",2);},then:[{n:"kati",f:"happy",l:"casual",t:"这就是旅行的味道啊！"}]},
   {t:"在门口假装丹师傅的声音",fx:G2=>{add(G2,"kati","bond",1);add(G2,"mali","bond",1);},then:[{n:"nar",t:"卡蒂和茉莉同时钻进被窝，零食袋一秒钟内消失在床底下"},{n:"mali",f:"pout",l:"casual",t:"经理好坏心～！"}]}]}]},
 {id:"duo_rin_ploy",g:["rin","ploy"],ok:G=>rgB(G)>=2,bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"琳的房间还亮着灯，琳和珀洛伊一起用笔电看今晚比赛的录影"},
  {n:"ploy",f:"happy",l:"casual",t:"在黄金虎的时候，我们也每天晚上这样看录影，还记得吗"},
  {n:"rin",f:"sad",l:"casual",t:"记得……我没跟你道别就离开的那晚，我还没说过那天发生了什么"},
  {n:"ploy",f:"happy",l:"casual",t:"不说也没关系，你离开是对的，我只是比你晚一点出来而已……来，继续放，第二回合这里我的防守掉了对吧",choice:[
   {t:"搬椅子过来一起看录影",fx:G2=>{add(G2,"rin","bond",2);add(G2,"ploy","bond",2);},then:[{n:"rin",f:"happy",l:"casual",t:"统计显示，三个人看比两个人好……这统计是我刚刚才定的"}]},
   {t:"轻轻关上门，让她们俩聊",fx:G2=>{add(G2,"rin","bond",1);add(G2,"ploy","bond",1);},then:[{n:"nar",t:"两个人的笑声不时从门缝传出来，直到深夜"}]}]}]},
 {id:"duo_fah_kati",g:["fah","kati"],bg:"night",s:(G,D)=>[
  {n:"fah",f:"happy",l:"casual",t:"卡蒂！比赛跑到转角的便利商店，谁输谁请冰淇淋！"},
  {n:"kati",f:"happy",l:"casual",t:"接受！经理当裁判哦！"},
  {n:"nar",t:"两个人同时起跑，最后一个弯珐超了过去，卡蒂往前一跳，早半步碰到店门"},
  {n:"fah",f:"pout",l:"casual",t:"不算！卡蒂用跳的！喂，重判！",choice:[
   {t:"判卡蒂赢",fx:G2=>{add(G2,"kati","bond",2);add(G2,"fah","bond",1);},then:[{n:"fah",f:"pout",l:"casual",t:"好啦，珐请，不过口味珐来选！"},{n:"kati",f:"happy",l:"casual",t:"赢来的冰淇淋比哪支都好吃！"}]},
   {t:"判平手，然后两个人都请",fx:G2=>{add(G2,"kati","bond",2);add(G2,"fah","bond",2);},then:[{n:"fah",f:"flustered",l:"casual",t:"……平手也行，下次珐会大胜！你请的冰淇淋也不错吃嘛"}]}]}]}];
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
      playScene([{n:"coach",t:`冠军争夺战还有 ${left} 周：${me.name} 对 ${RG[r].champ} 第${x.n||1}场`},
        {n:"coach",t:(x.n||1)>1?`地区冠军不会两场都用同一套打法，${tape?"之前看的录影还能用，不过要照看到的去练":"先去看她最近一场的录影"}，然后针对着练拆招，到比赛那周再换成备战`
          :`地区冠军可不是庙会上的对手，${tape?"录影也看过了":"先看她的录影"}，然后照看到的去练拆招，到比赛那周再换成备战，这样练过来，上台从第一回合就占上风`}],()=>{save();done();},{bg:"camp",look:"casual"});return;}
    /* v1.91.28 round 12: a champion moves in · a camp girl notices a two-timing champion romance · a champion confesses */
    if(R.joinPend&&now>=R.joinPend.abs){const cid=R.joinPend.cid;delete R.joinPend;const S=this.joinSteps(G,cid),k=S.findIndex(x=>x.t==="本周，诗里猜拳馆有新成员加入");this.joinApply(G,cid);
      const B={baibua:"temple",tabtim:"night",alicia:"camp_hanuman",chaba:"sea"};playScene(S.slice(0,k),()=>playScene(S.slice(k),()=>{save();done();},{bg:"camp",look:"casual"}),{bg:B[cid]||"camp",look:"casual"});return;}
    if(R.twoQ&&now>=R.twoQ.abs){const q=R.twoQ;delete R.twoQ;const g=G.F[q.id];if(g&&g.camp==="player"&&!isAway(G,q.id)&&this.isLovC(G,q.cid)&&RG_TWO[q.id]&&(isPartner(G,q.id)||this.isLovC(G,q.id))){add(G,q.id,"bond",-8);
      playScene([{n:q.id,f:"sad",l:"casual",t:RG_TWO[q.id]},{n:"nar",t:`${g.name}知道了你跟${G.F[q.cid].name} `}],()=>{save();done();},{bg:"camp",look:"casual"});return;}}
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
  book(G,dest,fid,now){const R=G.region,D=ROAD_DEST[dest],me=G.F[fid];if(!R||!D||!me)return {ok:false,why:"资料不齐全"};
    if(R.trip)return {ok:false,why:"已经安排好行程了"};const local=!!(R.belts[D.r]||{})[dest];
    const wk=this.tripWeek(G);if(!wk)return {ok:false,why:"今年已经没有空档的周可以出发了"};if(now&&wk!==G.week)return {ok:false,why:`本周还不能出发 · 可以出发的是第${wk}周`};
    if(!this.riders(G,wk).some(f=>f.id===fid))return {ok:false,why:`${me.name}无法出行`};
    const abs=this.base(G)+wk,P=roadPlan(G,dest,null,abs);if(G.cash<P.total)return {ok:false,why:"旅费不够"};
    const opp=local?this.localOpp(G,dest,me,abs,1):this.makeOpp(G,dest,me,abs),pay=local?this.localPurse(G,1):this.purse(G),bid=`rg${abs}_${dest}`;
    G.bookings.push({id:bid,a:fid,b:opp,week:wk,tier:"region",rounds:3,win:pay.win,lose:pay.lose,region:local?{r:D.r,dest,local:1,lr:1}:{r:D.r,dest},bg:dest==="chanthaburi"?"bg_region_east.webp":`bg_ring_${dest}.webp`});
    G.cash-=P.total;G.offers=(G.offers||[]).filter(o=>o.week!==wk);
    R.trip={abs,season:G.season||1,wk,dest,fid,opp,bid,cost:P.total,car:P.car,fat:P.fat,quick:this.canQuick(G,dest)&&!!R.quickPref,party:this.party(G,fid),noCoach:roadCoachAvail(G)&&!roadCoachIn(G),local:local?1:0};UI.rgNoCoach=false;
    G.log=G.log||[];G.log.push(`安排行程前往${D.name} 第${wk}周 · 旅费 ${fmt(P.total)}`);return {ok:true,wk,cost:P.total};},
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
      if(p.res==="W"){R.belts[r]=R.belts[r]||{};R.belts[r][dest]=1;if(rgTierOn()){const of=G.F[p.b],tk=(of&&of.rgTier)||rgTierK(G),TD=RG_TIER[tk];if(TD.dust){G.dust=(G.dust||0)+TD.dust;G.log=G.log||[];G.log.push(`✦ 难度：${TD.n} · 星屑 +${TD.dust}`);}if(tk==="hard")(R.hardB=R.hardB||{})[dest]=1;}G.log=G.log||[];G.log.push(`${G.F[p.a]?G.F[p.a].name:""}夺得府冠军腰带：${D.name}!`);if(G.F[p.a])recordHonor(G,"rgbelt",p.a,G.F[p.a].div,G.week,dest,G.F[p.b]?G.F[p.b].name:this.oppName(G,dest),p.b);rgMsQ(G,{k:"belt1",id:p.a,dest}); /* v1.91.14 (Man): a province belt gets the same ceremony as the main game */
        if(this.beltCount(G,r)===4&&R.champ[r].state==="locked"){rgMsQ(G,{k:"ticket",r});R.champ[r].state="letter";this.champFighter(G,r);
          rgOrg(G,r,`${RG_TITLE[r]}：四条腰带已集齐`,`诗里猜拳馆经理 您好

贵拳馆已集齐${RG[r].name}的四条腰带，${RG[r].champ}（${RG[r].name}冠军）邀请贵馆挑战地区冠军，三场赢两场者胜，旅费由主办方负担

可在“比赛前 › 四地区冠军赛”选择拳手`+((t=>t?`\n\n(${t})`:"")(this.tipText(G,r))));rgSay(G,r,`${RG_TITLE[r]}：四条腰带已集齐`,RG_CH[r].letter);}}
      R.trip=null;R.nextTripAbs=Math.max(R.nextTripAbs||0,abs+RG_TRIP_GAP);(R.gc=R.gc||[]).push(p.b);}},
  /* weekly: post-cup letters and champion chats */
  letters(G){const R=G.region,now=gameWeek(G);R.postDone=R.postDone||{};
    for(const r of RG_ORDER){if(R.post&&R.post[r]!=null&&now>=R.post[r]&&!R.postDone[r]&&RG_POST[r]){R.postDone[r]=1;rgSay(G,r,`来信 · ${RG[r].champ}`,typeof RG_POST[r]==="function"?RG_POST[r](G):RG_POST[r]);}
      const cid=RG_CID0[r],c=R.champ[r]||{},open=RG_CHAT[cid]&&G.F[cid]&&((R.joined&&R.joined[cid])||c.visit==="done"||c.state==="won"||rgEd(G)>=2);G.chatIn=G.chatIn||{};
      if(open&&!G.chatIn[cid]&&now-((G.chatLastAbs||{})[cid]??-999)>=2&&mulberry32((G.seed||1)+now*31+cid.length)()<.45)G.chatIn[cid]=G.week;}},
  fade(G){const R=G.region,now=gameWeek(G),m=R.meet||{};R.meetT=R.meetT||{};R.miss=R.miss||{};
    for(const r of RG_ORDER){const cid=RG_CID0[r];if(!(m[cid]>0))continue;if(R.meetT[cid]==null){R.meetT[cid]=now;continue;}if(R.joined&&R.joined[cid])continue;
      const gap=now-R.meetT[cid];
      if(gap>=3&&!R.miss[cid]){R.miss[cid]=1;rgSay(G,r,`来信 · ${RG[r].champ}`,RG_MISS[r]);}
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
  localRun(b,T,cb){const D=ROAD_DEST[T.dest],k=(b.region&&b.region.lr)||1,RND=["首轮","半决赛","决赛"];
    openFight(b,()=>{const R=G.region,L=R.lastRes,res=L&&L.bid===b.id?L.res:null,me=G.F[b.a],bg=b.bg?b.bg.replace(/\.webp$/,"").replace(/^bg_/,""):"camp";
      if(res==="W"&&k<3&&me&&!(me.injury>0)){const opp=this.localOpp(G,T.dest,me,T.abs,k+1),pay=this.localPurse(G,k+1),b2={...b,id:`${b.id}_r${k+1}`,b:opp,win:pay.win,lose:pay.lose,region:{...b.region,lr:k+1}};G.bookings.push(b2);save();
        playScene([{n:"nar",t:`胜${RND[k-1]}！播报员在台上宣布 · ${D.name} · ${me.name} 晋级${RND[k]}`},{n:"nar",t:`休息十五分钟，下一个对手是 ${G.F[opp].name} ${k===1?"同样赢了首轮":"今晚的头号热门"} · 本轮奖金 ${fmt(pay.win)}`}],()=>this.localRun(b2,T,cb),{bg,look:"fight"});return;}
      const champ=res==="W"&&k===3;
      if(champ){G.rep=(G.rep||0)+1;R.localWins=R.localWins||{};R.localWins[T.dest]=(R.localWins[T.dest]||0)+1;G.log=G.log||[];G.log.push(`${me?me.name:""}夺得当地擂台赛冠军 · ${D.name} 三连胜 · 名望 +1`);save();}
      playScene([{n:"nar",t:champ?`${me.name}三连胜！夺得当地擂台赛冠军 · ${D.name}，观众把花环丢上擂台 · 名望 +1`:
        res==="W"?`${me.name}胜${RND[k-1]}，不过伤到师傅喊停，领了奖金回饭店`:`${me.name}止步 ${RND[k-1]}，拿到出场费和当地人的掌声`}],cb,{bg,look:"fight"});});},
  trip(b,done){if(b.region&&b.region.series){this.seriesTrip(b,done);return;}
    const R=G.region,T=R&&R.trip&&R.trip.bid===b.id?{...R.trip}:null,dest=b.region&&b.region.dest;rgDress(G.F[b.b]);
    if(!T||!ROAD_DEST[dest]||typeof ROAD==="undefined"){openFight(b,done);return;}
    this.css();const P=roadPlan(G,dest,T.car||null,T.abs);
    /* v1.91.50 (playtest): a quick trip to a region you know — no drive, no hotel menu, no shop; the nights are rest */
    const fight=(cb)=>T.local?this.localRun(b,T,cb):typeof rfBout==="function"?rfBout(b,T,cb):openFight(b,cb); /* v1.91.533: the province champion walks in with her own habit */
    if(T.quick&&this.canQuick(G,dest)){this.arrive(G,T,P,null);fight(()=>{const n=P.nights||0;if(n){for(const f of roadRiders(G))f.fatigue=Math.max(0,(f.fatigue||0)-10*n);}
      G.log=G.log||[];G.log.push(`回到拳馆，行程：${ROAD_DEST[dest].name}${n?` · 住饭店 ${n} 晚 疲劳 −${10*n}`:""}`);save();done();});return;}
    ROAD.open(dest,{paid:true,plan:P,onArrive:(P2,front)=>{this.arrive(G,T,P2||P,front);window.__rgHotelR=ROAD_DEST[dest].r;const go=()=>this.hotel(b,T,()=>fight(()=>this.night(T,P2||P,1,done))),A=this.firstArrive(G,ROAD_DEST[dest].r,dest),Bp=this.provArrive(G,dest,!!A);T.fa=A?1:0;
      const goB=()=>Bp?playScene(Bp,go,{bg:RG_RBG[ROAD_DEST[dest].r],look:"casual"}):go();
      if(A){playScene(A,goB,{bg:"gas_station",look:"casual"});}else goB();}});},
  /* v1.91.121 (Man): off-schedule fight — the call, the choice to go, then bout after bout */
  sideRun(T,X,done){const R=G.region,r=ROAD_DEST[T.dest].r,S=R.side[r];S.triedAbs=T.abs;rgTouch(G,X.cid);
    let go=0;playScene([...X.intro(G,ROAD_DEST[T.dest]),{n:"nar",t:"该怎么办？",choice:[{t:X.go,fx:()=>{go=1;}},{t:X.no,then:X.noT(G)}]}],()=>{
      if(!go){save();done();return;}
      playScene(X.arrive(G),()=>this.sideBout(T,X,0,done),{bg:X.bg,look:"casual"});},{bg:this.hotelBg[r],look:"casual"});},
  sideBout(T,X,i,done){const R=G.region,r=ROAD_DEST[T.dest].r,S=R.side[r],N=X.foes.length,F=X.foes[i],K=QK[F.qk];
    const P=T.party||null,riders=roster(G).filter(f=>(!P||P.includes(f.id))&&!(f.injury>=3)).sort((a,b)=>(a.fatigue||0)-(b.fatigue||0));
    const fin=(won)=>{if(won){S.won=1;R.sideN=(R.sideN||0)+1;G.rep=(G.rep||0)+1;G.log=G.log||[];G.log.push(`${X.title} · 全胜 ${N} 场 · 名望 +1`);}
      const end=()=>{if(won&&X.done)X.done(G,S.how);save();done();};playScene(won?X.win(G):X.lose(G),()=>{if(won&&X.after)X.after(G,T,end);else end();},{bg:X.bg,look:"casual"});};
    if(!riders.length){fin(false);return;}
    let pick=null;
    playScene([{n:"npc",who:K.name,t:F.t},{n:"nar",t:`计划外的比赛 第${i+1}场/${N} · 派谁上场？`,choice:[
      ...riders.slice(0,4).map(f=>({t:`派 ${f.name} （疲劳 ${Math.round(f.fatigue||0)})`,fx:()=>{pick=f.id;}})),
      {t:"先撤退，改天再来",then:[{n:"nar",t:"拳馆的人撤回车上，流氓的笑声从背后传来"}]}]}],()=>{
      if(!pick){fin(false);return;}
      (T.sideFought=T.sideFought||[]).push(pick);const me=G.F[pick],inj=me.injury||0,opp=makeQ(G,F.qk,pick,`side_${r}_${T.abs}_${i}`);
      const b={id:`rgs${T.abs}_${r}_${i}`,a:pick,b:opp,week:G.week,tier:"quest",rounds:3,win:0,lose:0,region:{r,side:1},bg:X.ring,title:X.title};
      openFight(b,()=>{me.injury=inj;const L=R.lastRes,res=L&&L.bid===b.id?L.res:null;save();
        if(res!=="W"){fin(false);return;}
        if(i+1>=N){fin(true);return;}
        playScene([{n:"nar",t:`${me.name}赢了！ ${(X.between||[])[i]||""}`}],()=>this.sideBout(T,X,i+1,done),{bg:X.bg,look:"casual"});});},{bg:X.bg,look:"casual"});},
  /* v1.91.114 (Man): the champion meets the camp the first time it reaches each of her belt provinces (after her first-arrival scene, only the province part) */
  provArrive(G,dest,after){const R=G.region,D=ROAD_DEST[dest];if(!R||!D||!RG_PROV[dest])return null;R.provMet=R.provMet||{};if(R.provMet[dest])return null;
    const cid=RG_CID[D.r];if(R.joined&&R.joined[cid])return null;R.provMet[dest]=1;rgTouch(G,cid);const S=RG_PROV[dest](G,D);return after?S.body:[...S.meet,...S.body];},
  /* v1.91.76 (Man): drive → hotel → "head for the ring" → the bout */
  hotel(b,T,go,again){const D=ROAD_DEST[T.dest],me=G.F[b.a],op=G.F[b.b];if(!me||!op){go();return;}
    const girls=roadRiders(G).filter(f=>CANON_IDS.includes(f.id)).sort((a,b2)=>(b2.bond||0)-(a.bond||0)),menu=this.hotelMenu(T,D,girls,1,true);
    const intro=again?[]:[{n:"nar",t:`入住饭店 · ${D.name}，大家放下行李，${me.name}坐在床尾静静缠着手带`},
      T.local?{n:"nar",t:`这趟是来玩的，不过今晚当地擂台有比赛，地点在${D.name}，当地八人淘汰赛，连赢三场就是当晚冠军，${me.name}已经报名了`}:
      roadCoachIn(G)?{n:"coach",t:`今晚的对手是${op.name}，府冠军，在她家乡的人面前打，别被欢呼声吓到`}:{n:"nar",t:`今晚的对手是${op.name}，府冠军，在她家乡的人面前打，丹师傅打电话来简短地说：别被欢呼声吓到`}];
    playScene([...intro,{n:"nar",t:"上场前还有时间，做什么好？",choice:menu}],()=>{save();
      if(T.goShop){T.goShop=0;this.shop(T,()=>this.hotel(b,T,go,1),1,1);return;}
      if(T.menuBack){T.menuBack=0;this.hotel(b,T,go,1);return;}
      T.goRing=0;playScene([{n:"nar",t:RG_TO_RING[(G.region.ringN=(G.region.ringN||0)+1)%RG_TO_RING.length]}],()=>go(),{bg:"hotel_room",look:"casual"});},{bg:"hotel_room",look:"casual"});},
  /* the first trip into a region: its champion comes to meet the camp on the way in */
  firstArrive(G,r,dest){const R=G.region;R.arrived=R.arrived||{};if(R.arrived[r]||!RG_ARRIVE[r])return null;R.arrived[r]=1;rgTouch(G,RG_CID[r]);return RG_ARRIVE[r](G,ROAD_DEST[dest]);},
  /* road fatigue for everyone on board (the fighter only half: the corner keeps her off her feet) · the shotgun seat is a small moment */
  arrive(G,T,P,front){window.__rgHotelR=(ROAD_DEST[T.dest]||{}).r||window.__rgHotelR;const fat=P.fat||0;for(const f of roadRiders(G)){const k=f.id===T.fid?.5:1;f.fatigue=Math.min(100,(f.fatigue||0)+Math.round(fat*k));}
    if(front&&G.F[front]){add(G,front,"bond",1);G.F[front].morale=Math.min(100,(G.F[front].morale||0)+2);}
    G.log=G.log||[];G.log.push(`全馆抵达 · ${ROAD_DEST[T.dest].name} · 疲劳 +${fat}`);},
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
        playScene([{n:"nar",t:`在${D.name}的比赛结束了，大家站在车旁等着`,choice:[
          {t:"直接回拳馆",then:[{n:"nar",t:"车子驶出城市，还没离开府界，大家就都睡着了"}]},
          {t:`再多玩 1 晚（房费 ${fmt(cost)})`,fx:G2=>{if(G2.cash<cost){T.extraNo=1;return;}G2.cash-=cost;T.extra=1;}}]}],
          ()=>{if(T.extra)this.night(T,{...P,nights:1},1,done);else{if(T.extraNo)toast("钱不够付房费，先回拳馆吧");this.home(T,done);}},{bg:this.hotelBg[r],look:"casual"});return;}
      return this.home(T,done);}
    /* v1.91.122 (Man): a quiet moment with the camp's own girls — at most one a trip, each moment once */
    if(!T.backShop&&!T.warmed&&(rgWarmTied(G,T)||Math.random()<(G.region.warmP!=null?G.region.warmP:.55))){T.warmed=1;const w=rgWarmPick(G,T);if(w){G.region.warm[w.id]=1;save();
      playScene(w.s(G,D,T),()=>this.night(T,P,n,done),{bg:w.bg==="night"?this.hotelBg[r]:w.bg,look:"casual"});return;}}
    const girls=roadRiders(G).filter(f=>CANON_IDS.includes(f.id)).sort((a,b)=>(b.bond||0)-(a.bond||0));
    const choice=this.hotelMenu(T,D,girls,n,false);
    const oddL=RG_ODD[r]||[],oddOn=!T.backShop&&oddL.length&&girls.length&&Math.random()<.4,odd=oddOn?oddL[Math.floor(Math.random()*oddL.length)]:null,og=girls.length?girls[Math.floor(Math.random()*girls.length)]:null,
      oddStep=odd&&og?[{inject:G2=>{const X=RG_ODD_FX[odd.fx]||RG_ODD_FX.none;X[1](G2);return [{n:"nar",t:odd.t.replace(/\{g\}/g,og.name)+(X[0]?` · ${X[0]}`:"")}];}}]:[];
    const back=T.backShop;T.backShop=0;
    playScene([...(back?[]:[{n:"nar",t:nights>1?`第 ${n} 晚 · ${D.name}`:`今晚全馆住在${D.name}`}]),...oddStep,{n:"nar",t:"今晚做什么好？",choice}],()=>{
      /* v1.91.78 (Man): the hotel souvenir shop — buy as many as you like, the night is still yours */
      if(T.goShop){T.goShop=0;this.shop(T,()=>{T.backShop=1;this.night(T,P,n,done);},1,1);return;}
      if(T.menuBack){T.menuBack=0;T.backShop=1;this.night(T,P,n,done);return;}this.night(T,P,n+1,done);},{bg:this.hotelBg[r],look:"casual"});},
  /* v1.91.82 (Man): the hotel menu in layers — go out ▸ pick who · go out with the champion · rest at the hotel · souvenirs · (before the bout) straight to the ring */
  hotelMenu(T,D,girls,n,pre){const r=D.r,cid=this.champId[r],C=RG[r],top=girls[0],back={t:"◂ 返回",fx:()=>{T.menuBack=1;}};
    const outs=[...girls.map(g=>({t:`一起去：${g.name}`,fx:G2=>{add(G2,g.id,"bond",2);g.morale=Math.min(100,(g.morale||0)+4);},then:[{n:g.id,f:"happy",l:"casual",t:this.girlLine(g.id,D.name)}]})),
      ...(RG_OUT[T.dest]&&girls.length?[{t:`全队一起去：${RG_OUT[T.dest].t}`,fx:G2=>{for(const f of roadRiders(G2))f.morale=Math.min(100,(f.morale||0)+3);add(G2,girls[0].id,"bond",1);},then:[{n:"nar",t:RG_OUT[T.dest].l.replace(/\{g\}/g,girls[n%girls.length].name)+" · 士气 +3"}]}]:[]),back];
    /* v1.91.343 (Man): ask the local kru for a wai khru posture — once a trip, only after the camp has won here */
    const ramO=!pre&&!T.ramDone&&typeof ramLocalOffer==="function"?ramLocalOffer(G,T.dest):null;
    const ramOpt=ramO?[T.won?{t:`去学拜师舞：${ramO.kru}`,fx:()=>{T.ramDone=1;},then:ramLocalSteps(G,T.dest,ramO,girls)}
      :{t:`去学拜师舞：${ramO.kru}（要先赢下这里的比赛）`,then:[{n:"npc",who:ramO.kru,t:"哪来的拳馆，都还没见识过你们的本事……先在这座城市的擂台赢一场，再来谈"},{n:"nar",t:"要先赢下"+((ROAD_DEST[T.dest]||{}).name||"这个府")+"的比赛，师傅才肯教"}],fx:()=>{T.menuBack=1;}}]:[];
    return [
      ...ramOpt,
      ...(outs.length>1?[{t:`出去玩：${D.name} ▸`,then:[{n:"nar",t:"邀谁去好？",choice:outs}]}]:[]),
      {t:`一起出去：${C.champ}（冠军：${C.name})`,fx:G2=>{rgMeet(G2,cid,3);this.dateMark(G2,cid,T.dest);},
        then:[...this.dateLines(cid,D,T.dest),...rgJealStep(G,C.champ,3)]},
      {t:"在饭店休息（疲劳 −10）",fx:G2=>{for(const f of roadRiders(G2))f.fatigue=Math.max(0,(f.fatigue||0)-10);},then:[{n:"nar",t:pre?"大家在房间休息到出发去拳场 · 疲劳 −10":"大家早早就睡，早上神清气爽 · 疲劳 −10"}]},
      ...(pre?[]:[{t:"在饭店停车场轻松练习",fx:G2=>{for(const f of roadRiders(G2)){f.exp=(f.exp||0)+6;f.fatigue=Math.min(100,(f.fatigue||0)+2);}},then:[{n:"nar",t:"在停车场的灯光下踢靶，踢到饭店警卫跑来看 · 经验 +6"}]}]),
      {t:`🛍 买伴手礼${D.name}（不花时间）`,fx:()=>{T.goShop=1;}},
      ...(pre?[{t:"直接前往拳场 ▸",fx:()=>{T.goRing=1;}}]:[])];},
  home(T,done){window.__rgHotelR=null;const R=G.region;R.shopSeen=R.shopSeen||{};if(!T.shopDone){T.shopDone=1;if(!R.shopSeen[T.dest]){R.shopSeen[T.dest]=1;this.shop(T,()=>this.home(T,done),1);return;}} /* v1.91.166 (Man): the roadside shop stop only the first time per province — the hotel shop stays open every trip */G.log=G.log||[];G.log.push(`回到拳馆，行程：${ROAD_DEST[T.dest].name}`);save();done();},
  /* v1.89.23: the souvenir shop on the way out of town — the only place regional souvenirs are sold; keep buying until you get back on the bus */
  shopIntro:{north:"回程时车子停在路边的伴手礼店，桑皮纸伞挂成一排，漂亮的织布折好放在木桌上",
    isan:"离开城市前，车子停在府立丝绸中心，三角枕堆得像山，帕瓦丝绸挂在玻璃柜里",
    central:"回去之前，车子停在路边的泰式工艺店，孔剧面具从墙上瞪下来，五彩瓷碗排在架上",
    south:"离开城市前，车子停在海边的伴手礼店，皮影人偶透光挂在店门口，玻璃柜里摆着珍珠"},
  shop(T,next,first,hotel){const r=ROAD_DEST[T.dest].r,L=SOUV_IDS.filter(k=>GIFTS[k].souv===r&&(!GIFTS[k].pv||GIFTS[k].pv===T.dest)).sort((a,b)=>(GIFTS[b].pv?1:0)-(GIFTS[a].pv?1:0));if(!L.length){next();return;}
    G.souv=G.souv||{};const st={};
    const choice=[...L.map(k=>({t:`买${GIFTS[k].name} (${fmt(GIFTS[k].price)}${G.souv[k]?` · 持有 ${G.souv[k]}`:""})`,
        fx:G2=>{if(G2.cash<GIFTS[k].price){st.no=1;return;}G2.cash-=GIFTS[k].price;G2.souv=G2.souv||{};G2.souv[k]=(G2.souv[k]||0)+1;st.got=k;}})),
      {t:hotel?"够了，回房间":first?"不买，上车回拳馆":"够了，上车回拳馆",fx:()=>{st.end=1;}}];
    const pv=L.find(k=>GIFTS[k].pv),head=hotel&&first?[{n:"nar",t:`饭店旁的伴手礼店还亮着灯${pv?` ${GIFTS[pv].name}特产：${ROAD_DEST[T.dest].name}，摆在店门口`:""}`}]:first?[{n:"nar",t:this.shopIntro[r]},{n:"nar",t:"伴手礼贵一点，不过很能讨女孩们欢心 · 可以先买来放着，之后再送（这种店只有旅途中才有）"}]:[];
    playScene([...head,{n:"nar",t:first?"要买什么带回去吗？":"还要再买什么吗？",choice}],()=>{
      if(st.end){next();return;}if(st.no)toast("钱不够");if(st.got)toast(`已购买：${GIFTS[st.got].name} · 可在“拳馆管理 › 礼物”赠送`);this.shop(T,next,0,hotel);},{bg:this.hotelBg[r],look:"casual"});},
  /* v1.91.114 (Man): her own night the first time in each province, then her usual nights in turn */
  dateMark(G,cid,dest){const R=G.region;R.dated=R.dated||{};if(RG_DATE[dest]&&!R.dated[dest]){R.dated[dest]=1;return;}R.dateN=R.dateN||{};R.dateN[cid]=(R.dateN[cid]||0)+1;},
  dateLines(cid,D,dest){const R=G.region;if(dest&&RG_DATE[dest]&&!(R.dated||{})[dest])return RG_DATE[dest](G);const P=RG_DATEP[cid];if(P&&P.length)return P[((R.dateN||{})[cid]||0)%P.length](G);
    const L={
    baibua:[{n:"baibua",f:"flustered",l:"casual",t:`今晚步行街人好多……要是走散了，可以抓住我的袖子哦`},{n:"nar",t:"拜布走得很慢，好让经理跟得上，手好几次差点碰在一起，可是谁都没说什么"}],
    tabtim:[{n:"tabtim",f:"happy",l:"casual",t:"去吃凉拌木瓜嘛！这家超好吃……哈哈哈，辣到流眼泪了啦"},{n:"nar",t:"塔婷的笑声响遍整间店，可是经理递上卫生纸时，她安静了一会儿"}],
    alicia:[{n:"alicia",f:"flustered",l:"casual",t:"别误会哦，我只是想有人陪我走走，今晚镜头已经关了……"},{n:"nar",t:"艾丽西亚整晚把手机盖在桌上，一次都没拿起来过"}],
    chaba:[{n:"chaba",f:"happy",l:"casual",t:"……晚上的海很美"},{n:"nar",t:"查芭没再说什么，不过一直站在旁边，直到海水涨到脚踝"}]};
    return L[cid]||[{n:"nar",t:`夜晚散步 · ${D.name}`}];},
  jealLine(id,champ){const L={kati:`经理刚才去散步，是跟${champ}去的吗……没有，我没有问`,mali:`茉莉看到了哦～是跟${champ}去的对吧……茉莉也想去`,
    rin:`一起去：${champ}去了两小时十二分钟，我没有计时哦，只是刚好看到时钟`,ploy:`一起去：${champ}去了啊，很好啊……干嘛还要问`,fah:`哦，是跟${champ}去的对吧！珐没有闹别扭！只是……肚子饿！`};return L[id]||"…";},
  girlLine(id,city){const L={kati:`今晚${city}的市场有好多点心哦……可以买一个给我吗，真的一个就好`,mali:`${city}的夜晚好漂亮哦～谢谢你带茉莉来，茉莉会一直记得的`,
    rin:`我记下了${city}三家好吃的店，先去第一家吧，时间刚刚好`,ploy:`我又没要你带我来……不过，谢谢`,fah:`${city}有好多奇怪的食物！珐要全部试一遍，你付钱哦！`};return L[id]||`今晚在${city}很好玩`;},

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
  startSeries(G,r,fid){const c=G.region.champ[r],me=G.F[fid];if(!c||c.state!=="letter"||!me||me.camp!=="player")return {ok:false,why:"无法选择拳手"};
    if(this.overTime(G))return {ok:false,why:"本届四地区冠军赛已结束 · 下一届可以再次挑战"};
    Object.assign(c,{state:"series",fid,w:0,l:0,n:0,next:null,bo:(c.tries||0)>=1?1:3}); /* v1.91.166 (Man): a rematch after a lost series is one deciding bout */this.champFighter(G,r,me);
    const s=this.schedule(G,r,gameWeek(G)+1);if(!s){c.state="letter";c.fid=null;return {ok:false,why:"今年剩下的周数不够打冠军赛了"};}
    G.log=G.log||[];G.log.push(`${RG_TITLE[r]}: ${me.name} vs ${RG[r].champ} · 第 1 场 第${s.wk}周${s.season!==(G.season||1)?` （明年）`:""}`);
    return {ok:true,s};},
  seriesResult(G,r,p){const R=G.region,c=R.champ[r];if(!c||c.state!=="series")return;rgTouch(G,RG_CID[r]);const abs=c.next?c.next.abs:gameWeek(G),me=G.F[c.fid];
    c.n=(c.n||0)+1;if(p.res==="W")c.w++;else if(p.res==="L")c.l++;c.next=null;R.nextTripAbs=Math.max(R.nextTripAbs||0,abs+RG_TRIP_GAP);G.log=G.log||[];
    const need=c.bo===1?1:2;if(c.w>=need){c.state="won";c.wonAbs=abs;if(rgTierOn()&&c.tier){const TD=RG_TIER[c.tier];if(TD&&TD.dust)G.dust=(G.dust||0)+TD.dust*3;if(c.tier==="hard")(R.hardC=R.hardC||{})[r]=1;}if(me)G.lastBig={a:me.id,b:this.champId[r],win:"A",wk:G.week,absWeek:gameWeek(G),shown:false,cup:r,cupName:RG[r].name}; /* v1.91.166 (Man): a regional title always gets the village news + aunties */(R.post=R.post||{})[r]=abs+1;R.cups=R.cups||[];if(!R.cups.includes(r))R.cups.push(r);G.cash+=RG_CUP_PRIZE;G.rep+=4;
      if(me){G.honors=G.honors||[];const key=`${G.season||1}:rg_${r}:${me.div}::${me.id}`;if(!G.honors.some(h=>h.key===key))G.honors.push({key,season:G.season||1,week:G.week,id:me.id,div:me.div,kind:"rg_"+r,opp:`${RG[r].champ} · 胜 ${c.w}-${c.l}`});}
      /* v1.91.120 (Man): all four regional cups = national level — every fighter who won a cup this edition gets it in the hall */
      if(R.cups.length>=4&&!R.natDone){R.natDone=1;G.honors=G.honors||[];const ws=new Set();for(const h of G.honors)if(/^rg_/.test(h.kind)&&!(h.season&&((h.season-1)*52+(h.week||1))<(R.startAbs||0)))ws.add(h.id);
        for(const id of ws){const k=`${G.season||1}:rgnat:${rgEd(G)}::${id}`;if(!G.honors.some(h=>h.key===k))G.honors.push({key:k,season:G.season||1,week:G.week,id,div:(G.F[id]||{}).div,kind:"rgnat",opp:"4座奖杯 · 四地区冠军赛"});}}
      rgMsQ(G,{k:["cup1","cup2","cup3","nat"][Math.min(3,R.cups.length-1)],id:me?me.id:null,r});rgMeet(G,this.champId[r],4);R.just={r,kind:"cup",res:p.res,w:c.w,l:c.l};
      G.log.push(`${HONOR_LABEL["rg_"+r]}: ${me?me.name:""} ${c.w}-${c.l} ${RG[r].champ} · 奖金 ${fmt(RG_CUP_PRIZE)}`);return;}
    if(c.l>=need){c.state="lost";c.tries=(c.tries||0)+1;c.letterAbs=abs+1;R.just={r,kind:"lost",res:p.res,w:c.w,l:c.l};
      G.log.push(`${RG_TITLE[r]}: ${RG[r].champ}成功卫冕 ${c.l}-${c.w}`);return;}
    R.just={r,kind:"bout",res:p.res,w:c.w,l:c.l,n:c.n};const s=this.schedule(G,r,abs+2); /* v1.90.17 (Man): bouts two weeks apart */
    /* between bout 1 and bout 2 the champion drops by the camp (round 4) — missed if bout 2 comes first */
    if(c.n===1&&!c.visit){c.visit="due";rgSay(G,r,`${RG[r].champ}要来拳馆拜访`,(RG_VISITMSG[RG_CID0[r]]&&!(G.region.nc&&G.region.nc[r])?RG_VISITMSG[RG_CID0[r]]:`${RG[r].champ}传来消息，说第 2 场之前会来拳馆拜访`)+`

（可在“比赛前 › 四地区冠军赛”接待 · 第 2 场之前）`);}
    else if(c.n>=2&&c.visit==="due")c.visit="missed";
    G.log.push(`${RG_TITLE[r]} 第${c.n}场: ${p.res==="W"?"胜":p.res==="L"?"负":"平"} · 比分 ${c.w}-${c.l}${s?` · 下一场 第${s.wk}周`:""}`);},
  /* weekly: a hurt fighter gets the bout moved, a dropped bout is rescheduled, a lost series sends a new letter later */
  seriesWeekly(G){const R=G.region,now=gameWeek(G);
    {const n=(R.cups||[]).length;if(!R.close&&!R.endWarn&&n>=1&&n<4&&now>=(R.startAbs||0)+130){R.endWarn=1; /* v1.91.47: half a year of warning before the time limit */
      addMail(G,{kind:"letter",tone:"naka",from:"那伽能量饮料",title:"四地区冠军赛：剩下约半年",body:"诗里猜拳馆经理 您好\n\n本届四地区冠军赛将在约半年后落幕，之后不会再有新的地区冠军挑战信，尚未打完的场次会打到结束，然后在曼谷举行闭幕式\n\n剩下的奖杯，请在时间截止前拿下\n\n那伽能量饮料 · 喝那伽，打不完！"});}}
    for(const r of RG_ORDER){const c=R.champ[r];if(!c)continue;
      if(c.state==="lost"&&now>=(c.letterAbs||0)&&!this.overTime(G)){c.state="letter";c.fid=null;c.w=0;c.l=0;c.n=0;
        rgOrg(G,r,`${RG_TITLE[r]}：新的挑战书`,`诗里猜拳馆经理 您好

${RG[r].champ}（${RG[r].name}冠军）再次接受地区冠军挑战 · 重赛一场定胜负 · 可在“比赛前 › 四地区冠军赛”选择拳手`+((t=>t?`\n\n(${t})`:"")(this.tipText(G,r))));rgSay(G,r,`${RG_TITLE[r]}：新的挑战书`,RG_CH[r].again);continue;}
      if(c.state!=="series")continue;const me=G.F[c.fid];
      if(!me||me.camp!=="player"){G.bookings=G.bookings.filter(b=>!(c.next&&b.id===c.next.bid));Object.assign(c,{state:"letter",fid:null,w:0,l:0,n:0,next:null});continue;}
      const x=c.next;
      if(!x){this.schedule(G,r,now+1);continue;}
      const booked=G.bookings.find(b=>b.id===x.bid),pend=(R.pend||[]).some(p=>p.bid===x.bid);
      if(x.abs<now&&!booked&&!pend){this.postpone(G,r,now+2,"比赛未按时进行");continue;}
      if(x.abs===now&&me.injury>0){G.bookings=G.bookings.filter(b=>b.id!==x.bid);this.postpone(G,r,now+me.injury+1,`${me.name}伤还没好`);continue;}
      this.ensureBooking(G,r);}},
  postpone(G,r,from,why){const c=G.region.champ[r];c.next=null;const s=this.schedule(G,r,from);
    rgOrg(G,r,`比赛延期：${RG_TITLE[r]}`,`${why} · 主办方延期 第${(c.n||0)+1}场${s?` → 改到第${s.wk}周${s.season!==(G.season||1)?` （明年）`:""}`:""}`);rgSay(G,r,`比赛延期：${RG_TITLE[r]}`,RG_CH[r].wait);},
  /* the championship trip: drive (paid by the sponsor) → the champion before the bell → the bout → cup or hotel → home */
  seriesTrip(b,done){const r=b.region.r,c=G.region.champ[r],dest=RG[r].fin;
    if(!c||!ROAD_DEST[dest]||typeof ROAD==="undefined"){openFight(b,done);return;}
    this.css();const abs=c.next?c.next.abs:gameWeek(G),P=roadPlan(G,dest,null,abs),T={abs,dest,fid:b.a,series:1,bid:b.id};G.region.just=null;
    ROAD.open(dest,{paid:true,sponsor:true,plan:P,onArrive:(P2,front)=>{const PP=P2||P;this.arrive(G,T,PP,front);
      playScene(this.preBout(r,b),()=>openFight2(b,()=>this.afterBout(T,PP,done)),{bg:"rg_"+RG_CH[r].ring,look:"fight"});}});},
  preBout(r,b){const c=G.region.champ[r],H=RG_CH[r],cid=this.champId[r],me=G.F[b.a],n=b.region.series,sc=`${c.w}-${c.l}`;
    const t=c.tries||0,head={n:"nar",t:`${H.venue} · ${RG_TITLE[r]} 第${n}场${n>1?` · 比分 ${me.name} ${sc} ${RG[r].champ}`:""}${t?` · 第${t}次重赛`:""}`};
    const NC=G.region.nc&&G.region.nc[r],bi=n===1?0:c.w===1&&c.l===1?2:1,P2=t?(NC?RG_PRE2._nc:RG_PRE2[cid]):null,line=P2&&P2[bi]?P2[bi][(t-1)%P2[bi].length]:H.pre[bi];
    const mine=CANON_IDS.includes(me.id)?[{n:me.id,f:"angry",l:"fight",...(NC?{}:{with:cid}),t:t&&n===1&&RG_REPLY2[me.id]?RG_REPLY2[me.id]:me.id===H.pair?H.pairLine:H.reply}]:[{n:"nar",t:`${me.name}点点头，走回红角`}];
    return [head,...(rgEd(G)>=2&&n===1&&!NC?[{n:"nar",t:`${RG[r].champ}又卫冕了一届地区冠军，比三年前更强了`}]:[]),{...this.spk(r,n===1?"happy":"angry","fight"),t:line(me.name)},...mine];},
  afterBout(T,P,done){const R=G.region,J=R.just;R.just=null;if(J&&(J.kind==="cup"||J.res==="W"))T.won=1; /* v1.91.343: a win here opens the local kru's posture lesson at the hotel */const r=ROAD_DEST[T.dest].r,H=RG_CH[r],cid=this.champId[r];
    if(!J){this.home(T,done);return;}
    if(J.kind==="cup"){AU.startMusic&&AU.startMusic("victory");AU.sfx&&AU.sfx("champ");
      {const aw={kind:"rg_"+r,key:"cup"+r};AU.startMusic("victory");AU.sfx("champ");playScene(H.cup(G,J),()=>{AU.startMusic("hub");T.cupNight=rgEd(G)===1?1:0;this.night(T,P,1,done);},{bg:"rg_"+H.ring,look:"fight",award:aw});
        [600,1300,2200,3300,4700,6200].forEach(ms=>setTimeout(()=>{if(UI.scene&&UI.scene.award===aw)AU.sfx("pop");},ms));}return;} /* v1.91.14: the cup gets the ceremony overlay, fireworks and the victory song */
    const t2=(R.champ[r]||{}).tries||0,P2=t2?((R.nc&&R.nc[r])?RG_POST2._nc:RG_POST2[cid]):null,L2=P2&&(J.res==="W"?P2.lose:P2.win);
    const steps=J.kind==="lost"?H.lost(G,J):[{...this.spk(r,J.res==="W"?"sad":"happy","fight"),t:L2&&L2.length?L2[(t2+(J.n||1))%L2.length]:(J.res==="W"?H.lose:H.win)[Math.min(2,(J.n||1)-1)]},
      {n:"nar",t:`目前比分 ${J.w}-${J.l} · 下一场约 2 周后`}];
    playScene(steps,()=>this.night(T,P,1,done),{bg:"rg_"+H.ring,look:"fight"});},
  /* the series fighter picker (modal) */
  /* v1.91.50 (playtest): Daeng watches the champion's tapes and says who fits — a player sending the wrong girl lost a series ten times without knowing why */
  /* v1.91.57 (Man): Daeng names the champion's weak spot, not the girl to send — the player works out who fits (fighter styles show on each fighter's page) */
  tipFor(G,r){const H=RG_CH[r],S=(H&&H.sty)||[];if(!S.length||typeof FSTYLE_BEATS==="undefined")return null;
    const sc=Object.keys(FSTYLE_BEATS).map(x=>[x,S.filter(y=>FSTYLE_BEATS[x].includes(y)).length]).sort((a,b)=>b[1]-a[1]);const top=sc[0][1];return top?{weak:sc.filter(x=>x[1]===top).map(x=>x[0]).slice(0,2)}:null;},
  tipText(G,r){const t=this.tipFor(G,r);if(!t)return "";const D={power:"站定对轰重拳的人",pressure:"不停压上进攻的人",counter:"沉着等反击的人",footwork:"移动快、步法好的人",inside:"贴身打内围的人"};
    return `丹师傅看录影：${RG[r].champ} · 弱点：不喜欢碰上${t.weak.map(x=>D[x]).join("，或是")}`;},
  seriesHTML(r){const C=RG[r],H=RG_CH[r],c=G.region.champ[r],R=roster(G).filter(f=>!f.injury);if(!UI.rgFid||!R.some(f=>f.id===UI.rgFid))UI.rgFid=R[0]?R[0].id:null;
    const pay=this.seriesPurse(G);
    return `<h2>${esc(RG_TITLE[r])}</h2><p class="meta">${esc(C.champ)} · ${esc(C.nick)} · 拳场 ${esc(ROAD_DEST[C.fin].name)}</p>
     <div class="kv-row"><span>赛制</span><b>${(G.region.champ[r].tries||0)?"重赛 · 一场定胜负 · 5 回合":"3 场 2 胜 · 每场 5 回合 · 间隔约 2 周"}</b></div>${(G.region.champ[r].tries||0)?`<div class="kv-row"><span>重赛</span><b class="goldt">已输掉系列赛 ${G.region.champ[r].tries} 次 · 我们更了解这位冠军的路数了</b></div>`:""}
     ${(t=>t?`<p class="goldt rg-tip">${rgPx("tape")}${esc(t)}</p>`:"")(this.tipText(G,r))}
     <div class="kv-row"><span>特长：${esc(C.champ)}</span><b>${esc(H.perk.name)}</b></div><p class="meta">${esc(H.perk.desc)}</p>
     <div class="kv-row"><span>每场出场费</span><b class="num">${fmt(pay.win)} / 输 ${fmt(pay.lose)}</b></div><div class="kv-row"><span>夺得奖杯</span><b class="num">${fmt(RG_CUP_PRIZE)}</b></div>
     <h3>谁来打整个系列赛</h3>${R.length?`<div class="rg-pick">${R.map(f=>`<button class="btn sm" data-act="rgsfid" data-v="${f.id}" aria-pressed="${f.id===UI.rgFid}">${faceImg(f,"sm")}${esc(f.name)} <small>Lv.${f.lvl||1}</small></button>`).join("")}</div>`:`<p class="redt">没有可以出赛的拳手</p>`}
     <p class="meta">选定后系列赛结束前不能换人 · 受伤 = 延期 · 每场旅费由主办方负担${c.tries?` · 第${c.tries+1}次`:""}</p>
     <div class="mfoot"><button class="btn" data-act="closeModal">以后再说</button><button class="btn primary" data-act="rgsgo" data-v="${r}" ${UI.rgFid?"":"disabled"}>接受挑战</button></div>`;},
  finRow(r){const C=RG[r],c=G.region.champ[r]||{},n=this.beltCount(G,r),F=ROAD_DEST[C.fin],me=G.F[c.fid];
    const st=c.state==="won"?`<span class="rg-belt">${rgPx("cup")}已夺得奖杯</span>`:n<4?`<span class="meta">${rgPx("lock")}先集齐 4 条腰带（${n}/4)</span>`
      :c.state==="letter"?`<button class="btn sm gold" data-act="rgser" data-v="${r}">选择出战拳手</button>`
      :c.state==="series"?`<span class="meta">${me?esc(me.name):""} ${c.w}-${c.l}${c.next?` · 场次 ${c.next.n} 第${c.next.wk}周${c.next.season!==(G.season||1)?` （明年）`:""}`:""}</span>${c.visit==="due"?`<button class="btn sm gold" data-act="rgvisit" data-v="${r}">在拳馆接待${esc(C.champ)}</button>`:c.visit==="done"?`<button class="btn sm" data-act="rgduel" data-v="${r}">切磋对决</button>`:""}`
      :c.state==="lost"?`<span class="meta">${esc(C.champ)}成功卫冕 · ${this.overTime(G)?"本届大赛已结束":"等待新的挑战信"}</span>`:`<span class="meta">${rgPx("mail")}等待冠军来信约战</span>`;
    const chat=""; /* v1.91.72 (Man): her chat lives in the Characters tab like everyone else's — no chat button on the region card */
    const R=G.region,cid=RG_CID[r],gap=(R.meet||{})[cid]>0&&(R.meetT||{})[cid]!=null?gameWeek(G)-R.meetT[cid]:0;
    return `<div class="rg-prov rg-fin"><span><b>${esc(F.name)}</b> <small>地区冠军赛拳场</small>${gap>=3?`<small class="rg-miss">${rgPx("think")}${gap} 周没见面了${esc(C.champ)}</small>`:""}</span>${chat}${st}</div>`;},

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
    return `<p class="meta">本周油价 <b class="rg-fuel ${b}">฿${p.toFixed(2)}/升 · ${b==="cheap"?"便宜":b==="high"?"贵":"普通"}</b> · ${esc(roadFuelHint(G))}</p>`;},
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
  lbName(G,k){if(k.startsWith("pc:")){const d=k.slice(3);return {n:this.oppName(G,d),c:`府冠军${ROAD_DEST[d]?ROAD_DEST[d].name:""}`,col:RG[ROAD_DEST[d].r].col};}
    if(k.startsWith("rc:")){const r=k.slice(3);return {n:RG[r].champ,c:`冠军：${RG[r].name}`,col:RG[r].col,rc:1};}
    const f=G.F[k];return {n:f?f.name:k,c:"诗里猜拳馆",us:1,f};},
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
    const rows=S.map((k,i)=>{const N=this.lbName(G,k),fm=(L.form[k]||[]).map(x=>`<b class="fm ${x}">${x==="W"?"胜":x==="L"?"负":"平"}</b>`).join("");
      return `<div class="lb-row ${N.us?"us":""}" style="--rc:${N.col||"#c8283c"}"><span class="lb-n">${i+1}</span>${mv(k)}<span class="lb-who">${N.f?faceImg(N.f,"sm"):""}<span><b>${esc(N.n)}</b><small>${esc(N.c)}</small></span></span><span class="lb-rec">${L.w[k]||0}-${L.l[k]||0}${L.d[k]?`-${L.d[k]}`:""}<small>${L.ko[k]?`KO ${L.ko[k]}`:""}</small><span class="lb-fm">${fm}</span></span><b class="lb-pts">${L.pts[k]||0}</b></div>`;}),top=rows.filter((x,i)=>i<5||this.lbName(G,S[i]).us).join(""),rest=rows.filter((x,i)=>!(i<5||this.lbName(G,S[i]).us)).join("");
    const nm=k=>esc(this.lbName(G,k).n);
    const log=L.log.length?L.log.slice(0,10).map(x=>`<div class="kv-row"><span><small>第${x.wk}周</small> ${nm(x.a)} <b>${x.r==="W"?"胜":x.r==="L"?"负":"平"}</b> ${nm(x.b)}${x.stop&&x.r!=="D"?" <small>（提前结束）</small>":""}</span><span class="num">+${x.pa} / +${x.pb}</span></div>`).join(""):`<p class="meta">本届还没有比赛</p>`;
    return `<section class="px card rg-head"><div><h3>四地区冠军赛积分榜</h3><span class="meta">第${R.edition||1}届${this.nextEdTxt(G)}</span></div>
      <p class="meta">胜 3 分 · 提前获胜 +1 · 平 1 · 府冠军与地区冠军之间每周打 2 场 · 箭头为与周初相比</p>
      ${this.overTime(G)?`<p class="meta redt">本届大赛已结束</p>`:""}</section>
      <section class="px card"><div class="lb-head"><span>#</span><span></span><span>拳手</span><span>战绩</span><span>积分</span></div>${top}${rest?`<details class="rg-more"><summary>查看完整排名</summary>${rest}</details>`:""}</section>
      <section class="px card"><h4>最近的比赛</h4>${log}</section>`;},
  html(){this.css();
    if(!G.region){const t=(G.honors||[]).filter(h=>h.kind==="province").length;
      return `<section class="px card"><h3>四地区冠军赛</h3><p>完成 Arc 3，且拳馆两次夺得府冠军后，这项全国大赛会寄来邀请函</p>
       <div class="kv-row"><span>府冠军</span><b>${Math.min(2,t)} / 2</b></div>
       ${!REGION_LIVE?`<div class="mfoot"><button class="btn gold" data-act="rgdevstart">立即开启章节（测试模式）</button></div>`:""}</section>`;}
    rgApply(G);const R=G.region,T=R.trip,cups=(R.cups||[]).length,belts=this.beltTotal(G),nx=T?null:this.tripWeek(G);
    const tripCard=T?`<section class="px card rg-trip"><h3>已约好的行程</h3><div class="kv-row"><span>${esc(ROAD_DEST[T.dest].name)} · ${esc(RG[ROAD_DEST[T.dest].r].name)}</span><b>第${T.wk}周</b></div>
       <div class="kv-row"><span>拳手</span><b>${G.F[T.fid]?esc(G.F[T.fid].name):"-"}</b></div><div class="kv-row"><span>对手</span><b>${G.F[T.opp]?esc(G.F[T.opp].name):"-"}</b></div>
       <div class="kv-row"><span>旅费（已付）</span><b class="num">${fmt(T.cost)}</b></div>
       <p class="meta">那一周全馆一起出发，所以不接其他比赛</p><div class="mfoot"><button class="btn" data-act="rgcancel">取消行程（退款）</button></div></section>`:"";
    const regs=RG_ORDER.map(r=>{const C=RG[r],b=R.belts[r]||{},n=this.beltCount(G,r),ch=R.champ[r]||{},F=ROAD_DEST[C.fin];
      const rows=C.prov.map(p=>{const D=ROAD_DEST[p],got=b[p],nights=roadNights(D.km);
        const P=R.pc&&R.pc[p];return `<div class="rg-prov"><span><b>${esc(D.name)}</b> <small>${D.km}公里 · ${nights?`住 ${nights}晚`:"当天来回"}</small>${P?this.histHTML(P,p,`府冠军：${rgNm(P,p)}`):""}</span>${got?`<span class="rg-belt">${rgPx("belt")}已获腰带${R.hardB&&R.hardB[p]?" 👑":""}</span>`:`<button class="btn sm${T||!nx?"":" primary"}" data-act="rgplan" data-v="${p}" ${T||!nx?"disabled":""}>安排行程</button>`}</div>`;}).join("");
      const fin=this.finRow(r);
      return `<section class="px card rg-reg" style="--rc:${C.col}"><h3>${esc(C.name)}</h3><div class="rg-champ">地区冠军：<b>${esc(C.champ)}</b> · ${esc(C.nick)}${R.nc&&R.nc[r]?this.histHTML(R.nc[r],R.nc[r].home,"新任地区冠军的战绩"):""}</div>${rows}${fin}</section>`;}).join("");
    return `${this.pathHTML(G)}${!R.gala?`<p class="meta rg-gala">${rgPx("party")}四地区冠军赛发布会 曼谷 ${R.galaAbs!=null&&gameWeek(G)<R.galaAbs?"下周末举行":"本周末举行"} · 全馆都受邀出席</p>`:""}${this.nagaStrip(G)}${this.boardHTML2(G)}${rgTierHTML(G)}
     ${!REGION_LIVE?`<p class="meta">测试模式：<button class="btn sm" data-act="rggala" data-v="gala">看发布会</button> <button class="btn sm" data-act="rgclosetest">看闭幕式</button> 地下拳赛测试（开放规则）：${NL_ORDER.map(k=>`<button class="btn sm" data-act="nltest" data-v="${k}">${esc(NL[k].name)}</button>`).join(" ")}${(R.cups||[]).length?` <button class="btn sm" data-act="rggala" data-v="c1">看绿色信封的场景</button>`:""}</p>`:""}${!REGION_LIVE?`<details class="rg-dev"><summary>测试模式：原本的卡片</summary>${this.finalCard(G)}${this.legendCard(G)}<div class="rg-grid">${regs}</div></details>`:""}`;},
  /* v1.91.85 (Man): the warehouse 5v5 also sits as a strip on the regional tab (not only in the black letter); after the first win it opens the other levels */
  nagaStrip(G){const R=G.region,F=R&&R.final;if(!F)return "";const now=gameWeek(G);
    if(!F.won){const ready=now>=F.abs;
      return `<div class="px rg-nstrip"><span class="rg-ncard">${rgPx("card")}</span><span><b>地下拳赛 5 对 5 · 那伽联赛</b><small>空堤港旧仓库 · 开放规则 · 5 场 3 胜${F.tries?` · 已挑战 ${F.tries} 次`:""}</small></span>${ready?`<button class="btn red rg-nbtn" data-act="rgfline">前往仓库 ▸</button>`:`<span class="rg-nwait">可前往：第${((F.abs-1)%52)+1}周<small>再 ${F.abs-now} 周</small></span>`}</div>`;}
    return `<div class="px rg-nstrip won"><span class="rg-ncard">${rgPx("card")}</span><span><b>地下拳赛 5 对 5 · 已获胜 ${esc(F.score||"")}</b><small>选择下一个级别</small></span><span class="rg-nlv"><button class="btn gold rg-nbtn" data-act="rglegopen">✦ 传说级 ▸</button></span></div>`;},
  /* quick trips: only once the region's first meeting and this province's own story have been seen */
  /* v1.91.50 (playtest): a champion coming to visit shows on the home screen too — it was easy to miss on the regional tab */
  visitBanner(G){const R=G.region;if(!R||!R.champ)return "";const r=RG_ORDER.find(x=>R.champ[x]&&R.champ[x].visit==="due");if(!r)return "";const cid=this.champId[r];
    return `<button class="px newfighter" data-act="rgvisit" data-v="${r}"><span class="newb">NEW!</span>${G.F[cid]?`<img src="${faceSrc(cid,"happy")}" alt="">`:""}<span><b>${esc(RG[r].champ)}来拳馆拜访</b><small>点击接待 · 只能待到第 2 场之前</small></span><span class="chev">▸</span></button>`;},
  canQuick(G,dest){const R=G.region,D=ROAD_DEST[dest];if(!R||!D)return false;return !!((R.arrived||{})[D.r])&&!(RG_TRIPX[dest]&&!((R.tx||{})[dest]))&&!(RG_PROV[dest]&&!((R.provMet||{})[dest]))&&!(RG_SIDE[D.r]&&!((R.side||{})[D.r]||{}).won&&!(R.joined&&R.joined[RG_SIDE[D.r].cid]));},
  /* v1.91.82 (Man): two popups — first who comes along (seats), then who fights (from those on board) with the bill */
  planHTML(dest){const D=ROAD_DEST[dest],C=RG[D.r],wk=this.tripWeek(G);if(!wk)return `<h2>${esc(D.name)}</h2><p>今年已经没有空档的周可以出发了</p>`;
    const RD=this.riders(G,wk),max=roadSeats(G),cand=roster(G).filter(f=>!f.injury||f.injury<3);
    if(!UI.rgParty){const pr=this.pairDue(G,dest);UI.rgParty=[...cand].sort((a,b)=>(b.id===pr)-(a.id===pr)||(b.bond||0)-(a.bond||0)).map(f=>f.id).slice(0,max);}
    UI.rgParty=UI.rgParty.filter(id=>cand.some(f=>f.id===id)).slice(0,max);
    const head=`<h2>${esc(D.name)} <small class="meta">· ${esc(C.name)}</small></h2>
     <p class="meta">出发 <b>第${wk}周</b> · ${D.km}公里 · ${roadNights(D.km)?`住 ${roadNights(D.km)}晚`:"当天来回"} · ${((G.region.belts||{})[D.r]||{})[dest]?`已获腰带 · 观光 + <b>当地擂台赛</b>（3 场淘汰赛，对手随机，每赢一场都有奖金）`:`对手：<b>${esc(this.oppName(G,dest))}</b> 府冠军`}</p>`;
    if((UI.rgStep||1)===1){const okF=UI.rgParty.some(id=>RD.some(f=>f.id===id));
      return `${head}<p class="rg-step">第 1/2 步 · 谁一起去</p>
       <p class="meta">${roadCarKey(G)==="none"?`拳馆还没有车 · 坐长途巴士，几个人都行，按人头付车票 · 已选 ${UI.rgParty.length} 人`:`${esc(roadCarName(roadCarKey(G)))} · ${(ROAD_CAR[roadCarKey(G)]||{}).seats} 个座位（经理开车${roadCoachIn(G)?" · 丹师傅 1 位":""}） · 可去的拳手 <b>${max}</b> 人 · 已选 ${UI.rgParty.length}/${max}`}</p>
       ${roadCoachAvail(G)?`<div class="rg-pick"><button class="btn sm" data-act="rgcoach" aria-pressed="${roadCoachIn(G)}"><img class="face sm" src="${faceSrc("coach","happy")}" alt="">丹师傅 <small>${roadCoachIn(G)?"同行 · 帮忙看录影、在场边给建议":"留在拳馆 · 这趟没有建议"}</small></button></div>`:`<p class="meta">丹师傅请假中 · 这趟没有建议</p>`}
       <div class="rg-pick">${cand.map(f=>{const on=UI.rgParty.includes(f.id),full=!on&&UI.rgParty.length>=max,pr=this.pairDue(G,dest)===f.id,fit=RD.some(x=>x.id===f.id);
         return `<button class="btn sm${pr?" rg-pairtag":""}" data-act="rgparty" data-v="${f.id}" aria-pressed="${on}" ${full?"disabled":""}>${faceImg(f,"sm")}${esc(f.name)}${fit?"":` <small>${f.injury?`受伤 还要 ${f.injury} 周 · 去加油`:"不能出赛"}</small>`}${pr?` <small>${rgPx("chat")}有渊源：${esc(C.champ)}</small>`:""}</button>`;}).join("")}</div>
       ${okF?"":`<p class="redt">至少要带 1 名可以出赛的拳手</p>`}
       <div class="mfoot"><button class="btn" data-act="${UI.rgNow?"rgtravel":"closeModal"}">${UI.rgNow?"◂ 返回":"下次吧"}</button><button class="btn primary" data-act="rgstep" data-v="2" ${okF?"":"disabled"}>下一步 · 选择出赛拳手 ▸</button></div>`;}
    const R=RD.filter(f=>UI.rgParty.includes(f.id));if(!UI.rgFid||!R.some(f=>f.id===UI.rgFid))UI.rgFid=R[0]?R[0].id:null;
    const abs=this.base(G)+wk,P=roadPlan(G,dest,null,abs),now=!!UI.rgNow;
    /* v1.91.195 (playtest): the bill warns when the trip leaves the camp only a few weeks of running costs */
    const me=UI.rgFid&&G.F[UI.rgFid],poor=G.cash<P.total,line=(k,v)=>v?`<div class="kv-row"><span>${k}</span><b class="num">${fmt(v)}</b></div>`:"";
    return `${head}<p class="rg-step">第 2/2 步 · 谁上场</p>
     ${R.length?`<div class="rg-pick">${R.map(f=>`<button class="btn sm" data-act="rgfid" data-v="${f.id}" aria-pressed="${f.id===UI.rgFid}">${faceImg(f,"sm")}${esc(f.name)} <small>Lv.${f.lvl||1}</small></button>`).join("")}</div>`:`<p class="redt">同行的人里没有可以出赛的拳手</p>`}
     <p class="meta">同行：${UI.rgParty.map(id=>esc(G.F[id]?G.F[id].name:"")).join(" · ")}</p>
     <h3>来回旅费</h3><div class="rg-bill"><div class="kv-row"><span>车</span><b>${esc(roadCarName(P.car))}</b></div>
      ${line(`${P.ft==="ev"?"电费":"油费"} ${Math.round(P.litres)} ${P.unit||"升"} × ฿${P.price.toFixed(2)}`,P.fuel)}${line("高速公路",P.toll)}${line(`巴士车票 × ${P.onBus}`,P.bus)}${line(`住宿 ${P.nights}晚`,P.lodge)}${line(`餐费 × ${P.people}`,P.food)}
      <div class="kv-row"><span><b>合计</b></span><b class="num ${poor?"redt":"goldt"}">${fmt(P.total)}</b></div><div class="kv-row"><span>付款后的拳馆资金</span><b class="num ${poor?"redt":""}">${fmt(G.cash-P.total)}</b></div></div>
      ${(()=>{const net=typeof weeklyNet==="function"?weeklyNet(G):0,left=G.cash-P.total;return !poor&&net<0&&left<-net*4?`<p class="redt">旅行后，剩下的钱大约还能撑 ${Math.max(0,Math.floor(left/-net))} 周（净支出 ${fmt(-net)}/周） · 小心赤字</p>`:"";})()}
     <p class="meta">一起去 ${P.people} 人（含经理${roadCoachIn(G)?"和丹师傅":""}） · 留守的人照常训练 · 那一周不接其他比赛 · 路途疲劳约 +${P.fat}/人${P.car==="none"?" · 拳馆还没有车，得坐长途巴士（更贵、更累）":""}</p>
     ${this.canQuick(G,dest)?`<label class="rg-quick"><input type="checkbox" data-act="rgquick" ${G.region.quickPref?"checked":""}> 快速出行 <small class="meta">跳过开车、饭店夜晚和伴手礼店的场景 · 过夜算作休息</small></label>`:""}
     <div class="mfoot"><button class="btn" data-act="rgstep" data-v="1">◂ 谁一起去</button>${now&&wk===G.week?`<button class="btn primary" data-act="rggonow" data-v="${dest}" ${me&&!poor?"":"disabled"}>${poor?"钱不够":"立即出发 ▸"}</button>`:`<button class="btn primary" data-act="rggo" data-v="${dest}" ${me&&!poor?"":"disabled"}>${poor?"钱不够":"确认出发"}</button>`}</div>
     ${now&&wk===G.week?`<p class="meta center">出发后本周会立刻结束（照常训练 → 开车 → 饭店 → 拳场）</p>`:""}`;},
  /* v1.91.76 (Man): the "travel" button at the camp vehicle — pick a province, then go this week */
  travelOk(G){const R=G.region;return !!(R&&R.belts&&regionOn()&&R.gala&&R.galaDone!==0);}, /* v1.91.93 (Man): the van stays on the road after the belts are won — holidays and the local ring */
  /* v1.91.78 (Man): once a region's four belts are in, its title match shows in the travel popup as a big blinking button */
  finBtn(G,r){const c=G.region.champ[r]||{};if(this.beltCount(G,r)<4||c.state==="won"||c.state==="locked")return "";const C=RG[r],hot=c.state==="letter"||(c.state==="series"&&c.visit==="due");
    return `<button class="btn rg-finbtn ${hot?"hot":""}" data-act="rgfinopen" data-v="${r}">${rgPx("vs")}冠军争夺战：${esc(C.name)} · ${esc(C.champ)}<small>${c.state==="letter"?"选择出战拳手":c.state==="series"?`${c.w}-${c.l}${c.next?` · 场次 ${c.next.n} 第${c.next.wk}周`:""}${c.visit==="due"?" · 她要来拳馆拜访":""}`:c.state==="lost"?"等待新的挑战书":"等待约战信"}</small></button>`;},
  finHTML(r){const C=RG[r];return `<h2>${rgPx("vs")}冠军赛${esc(C.name)}</h2><div class="rg-reg" style="--rc:${C.col}">${this.finRow(r)}</div><div class="mfoot"><button class="btn" data-act="rgtravel">◂ 返回</button></div>`;},
  /* v1.91.532 (Man 24 Dec: "systems open bit by bit, in step with the story map"): the first tournament opens region by region in the map's order —
     the next one once the one before it has two belts (never closes again; later editions are all open) */
  regOpen(G,r){const R=G.region,i=RG_ORDER.indexOf(r);if(!R)return false;if(i<1||rgEd(G)>1||R.close!=null||(R.cups||[]).includes(r)||this.beltCount(G,r)||(R.arrived||{})[r])return true;
    const pv=RG_ORDER[i-1];return this.beltCount(G,pv)>=2||(R.cups||[]).includes(pv);},
  regNeed(r){const i=RG_ORDER.indexOf(r);return i<1?"":`先在${RG[RG_ORDER[i-1]].name}拿下 2 条腰带`;},
  /* the four regions at a glance on the regional tab: belts, the champion, her story, and the way out of the gate */
  pathHTML(G){const R=G.region;if(!R)return "";const ok=this.travelOk(G);
    const rows=RG_ORDER.map(r=>{const C=RG[r],n=this.beltCount(G,r),c=(R.champ||{})[r]||{},open=this.regOpen(G,r);
      if(!open)return `<div class="rgp-row lock" style="--rc:${C.col}"><div class="rgp-h"><b>${esc(C.name)}</b><span>${rgPx("lock")}${esc(this.regNeed(r))}</span></div></div>`;
      const st=c.state==="won"?`${rgPx("cup")}已夺得奖杯`:c.state==="series"?`${rgPx("vs")}冠军赛 对 ${esc(C.champ)} ${c.w||0}-${c.l||0}`:c.state==="letter"?`${rgPx("mail")}可以挑战${esc(C.champ)}`:c.state==="lost"?"等待新的挑战书":`腰带 ${n}/4`;
      const pips=[0,1,2,3].map(i=>`<i class="${i<n||c.state==="won"?"on":""}"></i>`).join("");
      return `<div class="rgp-row" style="--rc:${C.col}"><div class="rgp-h"><b>${esc(C.name)}</b><em>${pips}</em><span>${st}</span></div>${typeof epLine==="function"?epLine(G,r):""}</div>`;}).join("");
    return `<section class="px card rg-path"><h3>四地区之路</h3>${rows}<div class="mfoot"><button class="btn" data-act="arcmap" data-v="4">剧情地图</button><button class="btn primary" data-act="rgtravel" ${ok?"":"disabled"}>出发 ▸</button></div></section>`;},
  travelHTML(G){const R=G.region,wk=this.tripWeek(G),now=wk===G.week;
    if(R.trip){const T=R.trip,D=ROAD_DEST[T.dest];return `<h2>🚐 出行 · 四地区冠军赛</h2><p>已约好前往<b>${esc(D?D.name:"")}</b> 第${T.wk}周 · 出赛：${esc(G.F[T.fid]?G.F[T.fid].name:"")}</p><p class="meta">到了那一周，结束本周后就会出发</p><div class="mfoot"><button class="btn" data-act="rgcancel">取消行程（退款）</button><button class="btn primary" data-act="closeModal">关闭</button></div>`;}
    const rows=RG_ORDER.map(r=>{const C=RG[r],B=(R.belts||{})[r]||{};if(!this.regOpen(G,r))return `<div class="rgt-reg rgt-lock" style="--rc:${C.col}"><b>${esc(C.name)}</b><small>${rgPx("lock")}${esc(this.regNeed(r))}</small></div>`;return `<div class="rgt-reg" style="--rc:${C.col}"><b>${esc(C.name)}</b><div class="rgt-pv">${C.prov.map(p=>{const D=ROAD_DEST[p];if(!D)return "";const got=!!B[p];
      return `<button class="btn sm ${got?"":"gold"}" data-act="rgtravelto" data-v="${p}">${esc(D.name)}<small>${got?`观光 · 当地擂台`:`${D.km} 公里`}</small></button>`;}).join("")}</div>${this.finBtn(G,r)}</div>`;}).join("");
    return `<h2>🚐 出行 · 四地区冠军赛</h2>${roadSignHTML(G)}<p class="meta">${!wk?"今年已经没有空档的周可以出发了":now?"选好府，本周就能出发":`本周还不能出发 · 可以出发的是第${wk}周（可以先预约）`}</p>
      <div class="rgt-list">${rows}</div>${G.devTravel?this.travelDevHTML(G):""}<div class="mfoot"><button class="btn" data-act="closeModal">关闭</button></div>`;},
  /* v1.91.77 (Man): the travel test save (#demo=travel_test) gets a small test panel — swap the camp vehicle, send Kru Daeng on leave, reset */
  travelDevHTML(G){const cur=roadCarKey(G),cars=["none","tuktuk","citycar","pickup","songthaew","minibus","vipvan","evsuv","evvan","limo","tourbus"],away=!roadCoachIn(G);
    return `<div class="rgt-dev"><b>🧪 出行测试模式</b>
      <div><small>拳馆的车</small>${cars.map(k=>`<button class="btn sm ${k===cur?"gold":""}" data-act="rgtdev" data-v="car:${k}">${esc(roadCarName(k))} · ${Math.max(1,(k==="none"?4:ROAD_CAR[k].seats)-1-(away?0:1))} 人</button>`).join("")}</div>
      <div><button class="btn sm ${away?"gold":""}" data-act="rgtdev" data-v="coach">${away?"丹师傅请假中（点击让他回来）":"让丹师傅请假"}</button><button class="btn sm" data-act="rgtdev" data-v="reset">重置：取消行程 · 归还腰带 · 资金 ฿200,000</button><button class="btn sm" data-act="rgtdev" data-v="quick">${G.region.quickPref?"关闭":"开启"}快速出行</button></div></div>`;}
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
    const ps=R.closeDare?"\n\n附：那晚您要我派拳手去会会贵馆，我派了五个":R.closeFace?"\n\n附：我女儿从来不问别人的名字，那晚她问了您的":"";
    addMail(G,{kind:"letter",tone:"black",bk:1,from:"格立·那伽",title:"黑色卡片",body:`诗里猜拳馆经理 您好

我主办四地区冠军赛这三年，一直在等那四位冠军，而她们不来的原因，就是您

那么，来验证一下吧，教人敢于拒绝的拳馆，能站多久

五对五 · 旧饮料工厂仓库，空堤港
开始时间：第${wk}周起
开放规则，可摔可锁 · 没有奖金，没有媒体，没有借口

大门每晚都开着，派你的拳手来吧

— 格立·那伽${ps}`});},
  letterAct(m){const R=G.region,F=R&&R.final;if(!F)return "";if(m.lg)return `<button class="btn gold big" data-act="rglegopen">✦ 开启传说级 ▸</button>`;if(F.won)return `<p class="meta center">诗里猜拳馆赢下地下拳赛 ${esc(F.score||"")}</p>`;const now=gameWeek(G);
    return now<F.abs?`<p class="meta center">可前往：第${((F.abs-1)%52)+1}周起 · 还能练习 ${F.abs-now} 周</p>`:`<button class="btn red big" data-act="rgfline">${rgPx("card")}前往空堤港仓库 ▸</button>`;},
  finalWeekly(G){const R=G.region,F=R.final,now=gameWeek(G);if(!F||F.intel||now<F.intelAbs)return;F.intel=1;
    addMail(G,{kind:"letter",tone:"naka",from:"（未署名）",title:"那伽联赛队伍资料",body:"不必问是谁寄来的\n\n"+NL_ORDER.map(k=>`${NL[k].name} · ${NL[k].art}\n${NL[k].tip||""}`).join("\n\n")+"\n\n拉达在找贵馆每个人的旧比赛录影，她没看过的人，她就读不出来\n\n附：平板不用还了"});},
  finalCard(G){const R=G.region,F=R.final;if(!F)return "";const now=gameWeek(G),ready=now>=F.abs,wk=((F.abs-1)%52)+1;
    const team=F.intel?`<div class="rg-nl">${NL_ORDER.map(k=>`<div class="kv-row"><span><b>${esc(NL[k].name)}</b> <small>${esc(NL[k].art)}</small></span><small>${NL[k].nlsk.map(s=>esc(s.name)).join(" · ")}</small></div>`).join("")}</div>`:`<p class="meta">对那伽联赛的队伍还一无所知</p>`;
    if(F.won)return `<section class="px card rg-final won"><h3>地下拳赛 · 那伽联赛</h3><p>诗里猜拳馆获胜 ${F.score||""} · ${F.beatLadda?"连拉达也打倒了":"拉达还没输给任何人"}</p></section>`;
    return `<section class="px card rg-final"><h3>${rgPx("card")}黑色卡片 · 地下拳赛 那伽联赛</h3>
      <p class="meta">五对五 · 先赢三场者胜 · 开放规则，可摔可锁 · 没有奖金${F.tries?` · 已去过 ${F.tries} 次`:""} · 在赛前准备画面逐场选择拳手和对策</p>
      <h4>那伽联赛队伍</h4>${team}
      <div class="mfoot">${ready?`<button class="btn primary" data-act="rgfline">${F.live?"回到仓库，继续打 ▸":"前往地下仓库 ▸"}</button>`:`<span class="meta">可前往：第${wk}周起 · 还能练习 ${F.abs-now} 周</span>`}</div></section>`;},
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
    const el=document.createElement("div");el.className="rg-load";el.innerHTML=`<div class="rgl-in"><b>${rgPx("card")}空堤港</b><p>拳馆的车拐进废弃仓库的巷子，车灯照亮一扇半开着等候的铁门……</p><div class="rgl-bar"><i></i></div></div>`;document.body.appendChild(el);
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
      return `<div class="vsb"><h2>第${NL_ORDER.indexOf(k)+1}场 · 派谁上场？对手是${/^[A-Za-z]/.test(NL[k].name)?" ":""}${esc(NL[k].name)}</h2><p class="meta">${esc(NL[k].art)}</p>
        ${(()=>{const od=pool.map(f=>this.finalOdds(k,f)),best=Math.max(...pool.map((f,i)=>this.finalUses(F,f.id)>=this.finalCap(G)?-1:od[i]));return `<div class="vs-pick">${pool.map((f,i)=>{const u=this.finalUses(F,f.id),cap=this.finalCap(G),done=u>=cap,p=od[i],bd=p>=.45?["up","占优"]:p>=.25?["even","势均力敌"]:["down","吃亏"];return `<button class="vs-pc${!done&&p===best?" best":""}" data-act="rgfset" data-v="${k}|${f.id}" ${done?"disabled":""}>
          <span class="vs-art">${this.vsArt(f,"r")}</span><b>${esc(f.name)}</b><small>Lv.${f.lvl||1}${done?(cap>1?" · 已打满两场":" · 已经打过"):u?" · 今晚第二场":""}</small>${done?"":`<i class="vs-odds ${bd[0]}">${bd[1]}${p===best?" · 最适合":""}</i>`}</button>`;}).join("")}</div>`;})()}
        <p class="meta center">教练团队根据目前状态评估，尚未计入针对对手的训练</p>
        ${this.finalCap(G)>1?`<p class="meta center">拳馆的拳手不足五人 · 今晚有一人可以打两场</p>`:""}
        <div class="mfoot"><button class="btn" data-act="rgfpickx">返回</button></div></div>`;}
    const stamp=(r,sd)=>r?`<i class="vs-st ${sd} ${r==="W"?"w":r==="L"?"l":"d"}">${r==="W"?"WIN":r==="L"?"LOSE":"DRAW"}</i>`:"";
    const rows=NL_ORDER.map((k,i)=>{const o=G.F["nl_"+k],kept=!!(K[k]&&!L[k]),me=kept?G.F[K[k]]:L[k]&&G.F[L[k]],r=C[k],their=r==="W"?"L":r==="L"?"W":r;
      return `<div class="vs-row ${r?"done":""} ${kept?"kept":""} ${k===next?"next":""}">
        <div class="vs-l ${r&&their!=="W"?"lost":""}"><span class="vs-art">${o?this.vsArt(o,"l",their==="W"):""}</span><span class="vs-tx">${(n=>`<b>${esc(n[0])}</b>${n[1]?`<em>${esc(n.slice(1).join(" "))}</em>`:""}`)(NL[k].name.split(/[ ・·]/))}<small>${esc(NL[k].art)}</small></span></div>
        <div class="vs-mid">VS<small>第${i+1}场</small></div>
        <button class="vs-r ${r&&r!=="W"?"lost":""}" data-act="rgfslot" data-v="${k}" ${r||k!==next?"disabled":""}>${me?`<span class="vs-tx"><b>${esc(me.name)}</b><small>${kept?"上次赢过":`Lv.${me.lvl||1}`}</small></span><span class="vs-art">${this.vsArt(me,"r")}</span>`:`<span class="vs-tx vs-empty"><b>${k===next?"+ 选择拳手":"等待"}</b></span>`}</button>${stamp(their,"vsl")}${stamp(r,"vsr")}</div>`;}).join("");
    const nk=next&&NL_ORDER.indexOf(next)+1,cap=this.finalCap(G),left=pool.filter(f=>this.finalUses(F,f.id)<cap).length;
    return `<div class="vsb"><div class="vs-head"><span class="vs-tl">那伽联赛</span><b class="vs-sc">${w>0||l>0?`${l} – ${w}`:"VS"}</b><span class="vs-tr">诗里猜拳馆</span></div>
      <p class="meta vs-sub">五对五 · 先赢三场者胜 · 点下一场的蓝色格子选择拳手，再做赛前准备 · 输了要从第一场重来，下周可以再来 · 赛后不会留下伤${cap>1?" · 拳手不足五人：有一人可以打两场":""}</p>
      <div class="vs-rows">${rows}</div>
      <div class="mfoot">${next?`${F.live?"":`<button class="btn" data-act="closeModal">以后再说</button>`}${left?`<button class="btn primary" data-act="rgfslot" data-v="${next}">选择第${nk}场的拳手 ▸</button>`:`<button class="btn red" data-act="rgfforfeit">没有拳手了 · 放弃第${nk}场</button>`}`:`<button class="btn primary" data-act="rgfend">查看地下拳赛结果 ▸</button>`}</div></div>`;},
  finalNext(){const R=G.region,F=R.final,C=F.cur=F.cur||{},k=NL_ORDER.find(x=>!C[x]);if(!k||!(F.line||{})[k])return;UI.modal=null;UI.rgPick=null;
    F.live=true;this.finalBout(k);},
  finalBout(k){const R=G.region,F=R.final,i=NL_ORDER.indexOf(k),me=G.F[F.line[k]];if(!me)return;
    const keep={injury:me.injury||0,fatigue:me.fatigue||0},o=nlFighter(G,k,me);
    const b={id:`nlf${F.tries||0}_${i}_${gameWeek(G)}`,a:me.id,b:o.id,week:G.week,tier:"exhibition",tierName:"那伽地下拳赛",rounds:5,win:0,lose:0,bg:"bg_naka_underground.webp",gprep:null,region:{nlfinal:k}};
    G.bookings.push(b);save();
    const S=NL_SAY[k],spk=t=>k==="ladda"?{n:"lada",l:"fight",f:"happy",t}:{n:"npc",who:NL[k].name,t},
      after=()=>{const res=F.cur[k],t=S&&(res==="W"?S.lose:res==="L"?S.win:null);const fin=()=>{UI.modal={type:"rgfline"};render();};
        if(t)playScene([spk(t)],fin,{bg:"naka_underground",look:"fight"});else if(k==="ladda"&&res==="L")playScene([{n:"nar",t:"拉达一边走回角落，一边舔掉指节上的血，轻轻哼着歌，然后像刚玩完一局游戏似的，转身朝诗里猜这边挥手"}],fin,{bg:"naka_underground",look:"fight"});else fin();};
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
    return `<section class="px card rg-final rg-leg ${tot>=15?"won":""}"><h3>✦ 传说级 · 那伽联赛 <small class="meta">${tot}/15 星</small></h3>
      <p class="meta">自由参加 · 比地下总决战更强 · 每周 1 场 · 受伤和疲劳照常计算 · ★ 获胜 · ★★ 全程不倒地获胜 · ★★★ 不倒地且提前结束 · 每颗新星可得星屑 ${LEG_DUST}</p>
      <div class="rg-nl">${NL_ORDER.map(k=>`<div class="kv-row"><span><b>${esc(NL[k].name)}</b> <small>${esc(NL[k].art)}</small></span><span>${this.legStars(L[k]||0)} <button class="btn sm" data-act="rglegpick" data-v="${k}" ${used?"disabled":""}>挑战 ▸</button></span></div>`).join("")}</div>
      ${used?`<p class="meta">本周已经打过传说级了</p>`:""}</section>`;},
  /* v1.91.78 (Man): the legend tier opens from a Naka letter (the regional tab is only the ranking board now) */
  legendMail(G){const R=G.region,F=R&&R.final;if(!F||!F.won||R.legMail)return;R.legMail=1;
    addMail(G,{kind:"letter",tone:"naka",lg:1,from:"那伽联赛",title:"传说级 · 那伽联赛",body:"致诗里猜拳馆\n\n那伽联赛的队伍重新开始训练了，而且比那晚更强\n想再会会他们的人，每周可以来打一场，开放规则，五回合\n\n集满十五颗星，我们就承认你们拳馆是真材实料"});},
  legPickHTML(k){const R=G.region,pool=this.finalPool(G),L=R.legend||{};
    return `<h2>传说级 · ${esc(NL[k].name)}</h2><p class="meta">${esc(NL[k].art)} · 现在 ${this.legStars(L[k]||0)} · 5 回合 开放规则</p>
      <div class="vs-pick">${pool.map(f=>`<button class="vs-pc" data-act="rglego" data-v="${k}|${f.id}"><span class="vs-art">${this.vsArt(f,"r")}</span><b>${esc(f.name)}</b><small>Lv.${f.lvl||1}</small></button>`).join("")}</div>
      ${pool.length?"":`<p class="redt">没有可以出赛的拳手</p>`}<div class="mfoot"><button class="btn" data-act="closeModal">以后再说</button></div>`;},
  legGo(k,id){const R=G.region,me=G.F[id];if(!me||R.legWk===gameWeek(G))return;UI.modal=null;R.legWk=gameWeek(G);
    const o=nlFighter(G,k,me,0,0,true),b={id:`nlleg_${k}_${gameWeek(G)}`,a:me.id,b:o.id,week:G.week,tier:"exhibition",tierName:"那伽地下拳赛",rounds:5,win:0,lose:0,bg:"bg_naka_underground.webp",region:{nlleg:k}};
    G.bookings.push(b);save();openFight(b,()=>{G.bookings=G.bookings.filter(x=>x.id!==b.id);this.flush(G);save();render();});},
  legResult(G,k,p){const R=G.region,L=R.legend=R.legend||{},st=p.res==="W"?1+(p.kdA?0:1)+(!p.kdA&&p.stop?1:0):0,was=L[k]||0;
    if(st>was){L[k]=st;G.dust=(G.dust||0)+(st-was)*LEG_DUST;toast&&toast(`传说级 · ${NL[k].name} ${"★".repeat(st)} · 星屑 +${(st-was)*LEG_DUST}`);}
    const tot=NL_ORDER.reduce((a,x)=>a+(L[x]||0),0);if(tot>=15&&!R.legAll){R.legAll=gameWeek(G);G.rep+=2;R.hall=R.hall||[];R.hall.push({k:"legend",season:G.season||1});
      G.log=G.log||[];G.log.push("传说级那伽联赛集满 15 星 · 名望 +2");}},
});
if(typeof ACT!=="undefined")Object.assign(ACT,{
  rgtier:d=>{if(!rgTierOn()||!G.region||!RG_TIER[d.v]||rgTierLock(G))return;G.wdiff=d.v;G.region.tier=d.v;toast(`难度：${RG_TIER[d.v].ic} ${RG_TIER[d.v].n}`);render();},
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
  rgfhome:()=>{const F=G.region.final;F.abs=gameWeek(G)+1;UI.modal=null;addMail(G,{kind:"letter",tone:"black",bk:1,from:"格立·那伽",title:"新的黑色卡片",body:"门还开着，经理\n养好伤，再来吧\n\n— 格立·那伽"});save();render();},
});
if(typeof XMODAL!=="undefined"){XMODAL.rgfline=()=>({body:REGION.boardHTML(),foot:false});XMODAL.rgleg=m=>({body:REGION.legPickHTML(m.k),foot:false});
  XMODAL.rgflost=()=>({body:`<h2>输掉地下拳赛</h2><p>下次五场都要从第一场重新打 · 回去训练，下周起就能重新组队再战，也可以等准备好了再来</p><div class="mfoot"><button class="btn primary" data-act="rgfhome">回去训练</button></div>`,foot:false});}
if(typeof XMODAL!=="undefined"){XMODAL.rgplan=m=>({body:REGION.planHTML(m.dest),foot:false});XMODAL.rgtravel=()=>({body:REGION.travelHTML(G),foot:false});XMODAL.rgfin=m=>({body:REGION.finHTML(m.r),foot:false});XMODAL.rglegend=()=>({body:`${REGION.legendCard(G)}<div class="mfoot"><button class="btn" data-act="closeModal">关闭</button></div>`,foot:false});XMODAL.rgser=m=>({body:REGION.seriesHTML(m.r),foot:false});}
if(typeof ACT!=="undefined")Object.assign(ACT,{
  lbgo:d=>{UI.modal=null;lbStart(G,d.v);},
  nltest:d=>{if(REGION_LIVE)return;nlTest(d.v);},
  rgplan:d=>{UI.rgFid=null;UI.rgParty=null;UI.rgNow=false;UI.rgStep=1;UI.modal={type:"rgplan",dest:d.v};render();},
  rgfinopen:d=>{UI.modal={type:"rgfin",r:d.v};render();},
  rglegopen:()=>{if(!G.region||!G.region.final||!G.region.final.won)return;REGION.css();UI.modal={type:"rglegend"};render();},
  rgtravel:()=>{if(!REGION.travelOk(G)){if(G.region&&(!G.region.gala||G.region.galaDone===0))toast("先去曼谷参加发布会，再出发吧");return;}UI.modal={type:"rgtravel"};render();},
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
  rggo:d=>{const r=REGION.book(G,d.v,UI.rgFid);if(!r.ok){toast(r.why);return;}UI.modal=null;UI.rgParty=null;AU.sfx&&AU.sfx("plan");toast(`已约好行程 第${r.wk}周 · 已付旅费 ${fmt(r.cost)}`);save();render();},
  rgvisit:d=>{const r=d.v,c=G.region.champ[r],cid=REGION.champId[r];if(!c||c.visit!=="due")return;
    playScene(RG_VISIT[r](G),()=>DUEL.open(r,false,res=>{if(!res){render();return;}c.visit="done";const T=DUEL_TALK[r];
      playScene([{n:cid,f:res.w>=2?"flustered":"happy",l:"casual",t:res.w>=2?T.win:T.lose},{n:"nar",t:`${RG[r].champ}傍晚回去了 · 第 2 场在地区冠军赛拳场见`}],()=>{const g=typeof cardCheck==="function"?cardCheck(G):[];if(g.length){G.cardPend=(G.cardPend||[]).concat(g);UI.modal={type:"cardnew"};}save();render();},{bg:"camp",look:"casual"});}),{bg:"camp",look:"casual"});},
  rgduel:d=>{DUEL.open(d.v,true,()=>render());},
  rgser:d=>{UI.rgFid=null;UI.modal={type:"rgser",r:d.v};render();},
  rgsfid:d=>{UI.rgFid=d.v;render();},
  rgsgo:d=>{const x=REGION.startSeries(G,d.v,UI.rgFid);if(!x.ok){toast(x.why);return;}UI.modal=null;AU.sfx&&AU.sfx("sign");toast(`已接受挑战 · 第 1 场 第${x.s.wk}周${x.s.season!==(G.season||1)?" 明年":""}`);save();render();},
  rgcancel:()=>{if(REGION.cancel(G)){toast("已取消行程，旅费已退回");save();render();}},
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
const RG_SKN={"baibua":{"ts_fast":["拳带斜踢","先出拳，立刻接斜踢 · 腿命中 +3% 腿得分 +8%"],"ts_low":["扫支撑腿","低头躲过高踢，再扫支撑腿 · 腿威力 +8% 腿命中 +1.5%"],"k_shin":["山里孩子的胫骨","被动 · 走山路长大的胫骨 · 踢击训练的疲劳减少 12%"],"ts_croc":["后旋踢","躲过拳头，转身用脚跟踢 · 腿命中 +3% 腿威力 +10% 腿得分 +8%"],"ts_jab":["道歉拳","像先道歉似的轻轻一拳，但不后退 · 拳命中 +3% 拳得分 +6%"],"ts_elbow":["斜肘反击","侧身躲开，斜肘还击 · 肘威力 +10% 命中 +1%"],"k_blood":["一线一线地织","被动 · 每输一次就多一根线，就像奶奶教的织布 · 输掉的比赛EXP +20%"],"ts_ring":["双拳上勾","蹲身躲开，双拳上击下巴 · 拳命中 +3% 拳威力 +10% 拳得分 +8%"],"ts_step":["后撤半步的架势","只退半步，留下还击的距离 · 闪避 +1.5% 反击 +3%"],"heart":["心不后退","越痛越冷静 · 体力低于45时命中 +4%"],"k_grind":["兰纳草药球","被动 · 家里水疗馆的草药球 · 所有训练疲劳 −7%"],"ts_iron":["挡、拨、还击","先挡住，拨开，再还击 · 闪避 +2% 反击 +3% 内围防守 +0.8"],"ts_thunder":["惊雷踢颈","Lv.14 · 抡圆踢向颈侧，响如惊雷 · 腿命中 +4% 腿威力 +12% 腿得分 +10%"],"ts_wind":["銮山寒风踢","Lv.22 · 宗师级 · 像銮山的寒风，又冷又利的踢击 · 腿威力 +16% 腿命中 +4% 闪避 +1%"],"ts_bolt":["双雷反肘","Lv.14 · 刺拳后，连续两记转身反肘 · 肘威力 +14% 肘命中 +3% 拳威力 +6%"],"ts_trunk":["兰纳象牙肘","Lv.22 · 宗师级 · 接住踢腿，如象牙般的肘砸向大腿根 · 拳威力 +12% 肘威力 +12% 拳命中 +3%"],"ts_heart":["莲花他绍的拳理","Lv.14 · 莲花他绍拳馆的拳理，越痛越准 · 体力低时命中 +5% 闪避 +2% 内围防守 +0.6"],"ts_fort":["塔佩门防守","Lv.22 · 宗师级 · 防守像清迈城门一样严实 · 闪避 +3% 反击 +5% 内围防守 +1 体力恢复 +10%"],"kati_0a1":["全胯中段踢","Lv.26 · 他绍重踢 · 用上整个胯部，踢向躯干正中 · 腿威力 +14% 腿得分 +6%"],"kati_0a2":["柚木胫骨","被动 · Lv.30 · 胫骨硬得像老柚木 · 腿威力 +3% 耗体力 −1%"],"kati_0a3":["同点三连踢","Lv.34 · 他绍重踢 · 同一个地方踢三次 · 腿命中 +4% 腿威力 +12%"],"kati_0a4":["以踢助肘","被动 · 强化拳肘路线 · Lv.38 · 踢击为肘开路 · 肘威力 +3% 拳命中 +1%"],"kati_0b1":["截击踢","Lv.26 · 爸爸手册的踢法 · 在对手出招前先踢断 · 腿命中 +4% 腿得分 +10%"],"kati_0b2":["屏河女儿的眼睛","被动 · Lv.30 · 看得出对手何时要踢的眼睛 · 腿命中 +1.5% 基础命中 +0.4%"],"kati_0b3":["换脚踢","Lv.34 · 爸爸手册的踢法 · 换步后用另一条腿踢 · 腿得分 +12% 闪避 +1.5%"],"kati_0b4":["恰好的踢击距离","被动 · 强化防守与心路线 · Lv.38 · 腿够得着，对手的拳够不着的距离 · 闪避 +1% 内围防守 +0.3"],"kati_1a1":["Sok sap（劈肘）","Lv.26 · 他绍内围肘 · 接住踢腿，转身劈肘 · 肘威力 +14% 肘命中 +2%"],"kati_1a2":["硬肘","被动 · Lv.30 · 每天早上对着沙袋练出来的肘 · 肘威力 +3% 内围防守 +0.2"],"kati_1a3":["斜肘划面","Lv.34 · 他绍内围肘 · 斜肘划过眉上 · 肘威力 +12% 肘得分 +10%"],"kati_1a4":["内围冷静","被动 · 强化防守与心路线 · Lv.38 · 身在内围也不慌不忙 · 内围防守 +0.4 体力低时命中 +1%"],"kati_1b1":["两拍刺拳","Lv.26 · 快速刺拳 · 比眼睛还快的两拍刺拳 · 拳命中 +4% 拳得分 +10%"],"kati_1b2":["按摩的手","被动 · Lv.30 · 从小就会按摩的手，知道哪里有空当 · 拳命中 +1.5% 反击 +1%"],"kati_1b3":["四连组合拳","Lv.34 · 快速刺拳 · 长串组合拳，不让对手站稳 · 拳威力 +10% 拳得分 +10% 耗体力 −2%"],"kati_1b4":["刺拳接踢","被动 · 强化踢击路线 · Lv.38 · 刺拳为踢击开路 · 腿命中 +1.5% 腿得分 +4%"],"kati_2a1":["站定不退","Lv.26 · 莲之根 · 体力所剩无几也不后退 · 体力低时命中 +4% 体力恢复 +10%"],"kati_2a2":["兰纳斗志","被动 · Lv.30 · 在家乡人面前绝不认输的心 · 士气效果 +1% 体力低时命中 +1%"],"kati_2a3":["扎稳接拳","Lv.34 · 莲之根 · 倒下再站起来，比之前更强 · 体力恢复 +15% 体力低时命中 +3% 耗体力 −2%"],"kati_2a4":["静心助踢","被动 · 强化踢击路线 · Lv.38 · 心静了，踢击就重 · 腿威力 +3%"],"kati_2b1":["拨开还击","Lv.26 · 快反防守 · 踏到外侧，还击肋下 · 反击 +4% 闪避 +1.5%"],"kati_2b2":["奶奶的筒裙防守","被动 · Lv.30 · 防守严密得像奶奶织的筒裙花纹 · 闪避 +0.8% 内围防守 +0.2"],"kati_2b3":["拨拳还肘","Lv.34 · 快反防守 · 立肘接踢，再还击 · 反击 +3% 反击拳威力 +12% 内围防守 +0.4"],"kati_2b4":["守转反击拳","被动 · 强化拳肘路线 · Lv.38 · 从防守立刻打出反击拳 · 反击拳威力 +5% 拳命中 +1%"]},"tabtim":{"kr_swing":["短摆拳","短短一记，却有呵叻的重量 · 拳威力 +12% 拳得分 +5%"],"kr_hook":["捣木瓜拳","像捣臼一样，反复砸同一个地方 · 拳威力 +8% 拳命中 +1.5%"],"p_iron":["缠绳的手臂","被动 · 用呵叻缠绳方式练出来的手臂 · 所有训练疲劳 −6%"],"kr_buffalo":["突进双摆拳","冲上去，左右摆拳齐出 · 拳命中 +3% 拳威力 +12% 拳得分 +6%"],"kr_thunder":["夜叉掳娘","Lv.14 · 子招，蹲到拳下，把对手顶起来 · 拳威力 +15% 拳命中 +4%"],"kr_genius":["爸爸没见过的拳","Lv.22 · 宗师级 · 像爸爸一样的重拳，而爸爸从没来看过 · 拳威力 +12% 拳命中 +3% 体力低时命中 +4% 反击 +3%"],"kr_knee":["长腿横扫","用长腿横扫躯干 · 腿命中 +3% 腿得分 +8%"],"kr_sweep":["蹬支撑腿","抬臂挡踢，再蹬对手支撑腿 · 腿命中 +2% 腿威力 +8%"],"p_cold":["一笑抹去败仗","被动 · 输了就笑一笑，明天再练 · 输时士气下降 −20%"],"kr_clinch":["箍颈直膝","箍住脖子，直膝连顶不停 · 膝威力 +10% 命中 +2%"],"kr_neck":["火箭高踢","Lv.14 · 高踢像火箭节的火箭一样冲上去 · 腿威力 +14% 腿命中 +4% 腿得分 +8%"],"kr_tiger":["橘猫甩尾","Lv.22 · 宗师级 · 像猫甩尾一样，踢接膝快速相连 · 腿威力 +16% 膝威力 +10% 腿命中 +3%"],"captain":["抬臂接踢","能挡踢的强壮手臂 · 闪避/防守 +1% 平常心 +1% 内围防守 +0.5"],"p_read":["读对手节奏","台下嘻嘻哈哈，台上每一步都在数 · 反击 +3% 闪避 +1%"],"p_note":["湄公河女儿的眼睛","被动 · 伊善人懂得看人的眼睛 · 每场比赛EXP +6%"],"p_wall":["斜步躲拳","斜步闪开，抬臂接住，再出拳还击 · 闪避 +2% 内围防守 +0.8 反击 +3%"],"p_sister":["碧哥的路","Lv.14 · 从小看着碧哥打出来的招式 · 反击 +5% 回合间指令 +25% 闪避 +1.5%"],"p_crown":["呵叻铁壁","Lv.22 · 宗师级 · 没人打得穿的呵叻式高防守 · 闪避 +3% 内围防守 +1 反击 +5% 体力低时命中 +3%"],"ploy_0a1":["左右轮摆","Lv.26 · 重摆拳 · 左右交替摆三拳 · 拳威力 +14% 拳得分 +6%"],"ploy_0a2":["乡下女孩的肩膀","被动 · Lv.30 · 每天早上扛货去市场的肩膀 · 拳威力 +3%"],"ploy_0a3":["摆拳击颚","Lv.34 · 重摆拳 · 摆拳打向下颚 · 拳威力 +14% 拳命中 +3%"],"ploy_0a4":["以拳开踢","被动 · 强化断颈踢路线 · Lv.38 · 摆拳为踢击开路 · 腿威力 +2.5% 腿命中 +1%"],"ploy_0b1":["测距直拳","Lv.26 · 精算之拳 · 一拳就量出整场的距离 · 拳命中 +4% 拳得分 +10%"],"ploy_0b2":["握紧的拳头","被动 · Lv.30 · 每一拳都握得紧紧的 · 拳命中 +1.2% 基础命中 +0.2%"],"ploy_0b3":["讨价还价式还击","Lv.34 · 精算之拳 · 先让对手开价，再赚回来 · 反击 +3% 反击拳威力 +12%"],"ploy_0b4":["反击回防","被动 · 强化猛虎之墙路线 · Lv.38 · 还击完立刻回到防守 · 反击 +1% 回合间指令 +5%"],"ploy_1a1":["左右踢颈","Lv.26 · 火箭踢 · 左右交替踢颈 · 腿威力 +14% 腿命中 +2%"],"ploy_1a2":["十二岁起的长腿","被动 · Lv.30 · 因为腿长，十二岁时从拳改练踢 · 腿威力 +3%"],"ploy_1a3":["侧蹬转身踢","Lv.34 · 火箭踢 · 侧蹬之后翻身高踢 · 腿威力 +12% 腿得分 +10%"],"ploy_1a4":["以腿围栏","被动 · 强化猛虎之墙路线 · Lv.38 · 用长腿挡住，不让对手进内围 · 内围防守 +0.3 闪避 +0.6%"],"ploy_1b1":["箍颈斜膝","Lv.26 · 伊善箍颈 · 箍颈后斜膝顶肋 · 膝威力 +14% 内围防守 +0.3"],"ploy_1b2":["披迈丝绸手臂","被动 · Lv.30 · 手臂像妈妈织的丝绸一样坚韧 · 内围防守 +0.3 膝命中 +1%"],"ploy_1b3":["弯膝击肋","Lv.34 · 伊善箍颈 · 弯膝撞侧腹 · 膝威力 +14% 膝得分 +8%"],"ploy_1b4":["拉颈接摆拳","被动 · 强化呵叻拳路线 · Lv.38 · 拉下脖子，再放出摆拳 · 拳威力 +3%"],"ploy_2a1":["高防守还击","Lv.26 · 笑着的墙 · 高举防守，再用摆拳还击 · 反击 +4% 反击拳威力 +10%"],"ploy_2a2":["格子布防守","被动 · Lv.30 · 防守像格子布一样缠得紧紧的 · 闪避 +0.8% 内围防守 +0.2"],"ploy_2a3":["抓腿摔","Lv.34 · 笑着的墙 · 抓住踢来的腿，摔倒对手 · 反击拳威力 +18% 反击 +2%"],"ploy_2a4":["爸爸式反击摆拳","被动 · 强化呵叻拳路线 · Lv.38 · 爸爸当年打过的重反击拳 · 拳威力 +2% 反击拳威力 +3%"],"ploy_2b1":["首回合就掌控","Lv.26 · 长姐之心 · 从第一声铃响就压住对手 · 回合间指令 +30% 基础命中 +1%"],"ploy_2b2":["读局之眼","被动 · Lv.30 · 比对手更早看清局势 · 回合间指令 +5% 基础命中 +0.3%"],"ploy_2b3":["为了弟妹的学费","Lv.34 · 长姐之心 · 最后一回合，用尽剩下的力气，为了弟弟妹妹 · 回合间指令 +25% 体力低时命中 +3% 体力恢复 +8%"],"ploy_2b4":["伊善踢法","被动 · 强化断颈踢路线 · Lv.38 · 伊善风格的踢法 · 腿命中 +1.5% 腿得分 +3%"]},"alicia":{"lb_read":["闪身直拳反击","不停移动，躲开后还以直拳 · 反击 +4% 闪避 +1.5%"],"lb_jab":["拨拳上勾","拨开拳头，上勾打下巴 · 反击拳威力 +12% 拳命中 +1%"],"lb_calm":["聚光灯下不动摇","被动 · 灯光再怎么照脸也不动摇 · 每场体力低于45时命中 +2%"],"lb_kris":["反击双直拳","上拨来拳，还以两记直拳 · 反击 +4% 反击拳威力 +15% 拳命中 +2%"],"lb_plan":["偶像微笑引诱","对对手微笑，引她失误 · 回合间指令效果 +25% 基础命中 +1%"],"lb_feint":["压臂还击面部","压下对手手臂，还击脸部 · 闪避 +1.5% 反击 +2%"],"r_note":["一天六小时训练","被动 · 为了证明自己，每天练六小时的偶像 · 每场 基础命中 +0.8%"],"lb_giant":["舞蹈间奏","拨、踢、肘，像舞蹈间奏一样一步到位 · 回合间指令效果 +30% 基础命中 +1.2% 闪避 +1%"],"lb_teep":["蹬胸拦截","抬臂挡拳，再蹬胸口 · 腿命中 +2% 腿得分 +8%"],"lb_range":["外围步法","用蹬腿和步法控制距离 · 腿命中 +2% 腿得分 +8% 闪避 +1%"],"r_pace":["心里数拍子","被动 · 像练舞时一样在心里数节拍 · 每场攻击耗体力 −4%"],"lb_tiger":["后撤引诱再踢","假退真踢 · 腿威力 +10% 腿命中 +3% 反击 +2%"],"lb_shadow":["闪光反击","Lv.14 · 快到闪光灯熄灭前就结束的反击 · 反击 +5% 反击拳威力 +16%"],"lb_proof":["破天直拳","Lv.22 · 宗师级 · 终结比赛的直拳 · 反击 +6% 反击拳威力 +20% 拳命中 +2%"],"lb_three":["读透整盘棋","Lv.14 · 提前读完整场比赛 · 回合间指令 +35% 基础命中 +1.2% 闪避 +1%"],"lb_book":["擂台中央的C位","Lv.22 · 宗师级 · 像团体C位一样站在擂台中央，掌控整场 · 回合间指令 +45% 基础命中 +1.6% 反击 +3%"],"lb_fold":["抢先蹬腿","Lv.14 · 在对手出招前抢先蹬脸 · 腿命中 +3% 腿得分 +10% 闪避 +1.5%"],"lb_circle":["向日葵队形","Lv.22 · 宗师级 · 像向日葵追着太阳，绕着对手转 · 腿命中 +4% 腿威力 +12% 闪避 +2% 反击 +3%"],"rin_0a1":["数到三之前还击","Lv.26 · 融心重拳 · 在对手数完节拍前还击 · 反击 +4% 反击拳威力 +12%"],"rin_0a2":["半拍","被动 · Lv.30 · 比对手快半拍 · 反击 +1.2%"],"rin_0a3":["连环直拳","Lv.34 · 融心重拳 · 连续两记反击直拳 · 反击拳威力 +16% 拳命中 +2%"],"rin_0a4":["记住挨过的每一招","被动 · 强化读局路线 · Lv.38 · 记住挨过的每一招，不再挨第二次 · 回合间指令 +8% 基础命中 +0.3%"],"rin_0b1":["下潜还击","Lv.26 · 闪诱反击 · 踏进内围，下潜躲开再还击 · 闪避 +2% 反击 +3%"],"rin_0b2":["护面防守","被动 · Lv.30 · 把脸护得严严实实 · 闪避 +0.8% 内围防守 +0.2"],"rin_0b3":["引诱反膝","Lv.34 · 闪诱反击 · 引对手进来，用膝还击 · 反击 +3% 膝威力 +10%"],"rin_0b4":["躲蹬还击","被动 · 强化控距路线 · Lv.38 · 躲开蹬腿，立刻还击 · 腿命中 +1.5% 腿得分 +3%"],"rin_1a1":["首回合布局","Lv.26 · 铃响前的布局 · 从第一回合就读对手 · 回合间指令 +30% 基础命中 +1%"],"rin_1a2":["完美镜头角度","被动 · Lv.30 · 永远知道自己站在擂台的哪里 · 基础命中 +0.4% 回合间指令 +5%"],"rin_1a3":["逼到围绳角","Lv.34 · 铃响前的布局 · 把对手逼进角落 · 回合间指令 +25% 闪避 +1.5% 反击 +2%"],"rin_1a4":["每个走位都彩排","被动 · 强化控距路线 · Lv.38 · 每个走位都练到完美 · 腿命中 +1.5% 闪避 +0.6%"],"rin_1b1":["两段假动作","Lv.26 · 虚招引诱 · 假动作里再藏假动作 · 反击 +3% 闪避 +1.5% 回合间指令 +10%"],"rin_1b2":["眼神接触","被动 · Lv.30 · 对上眼神，就知道对手要出什么 · 反击 +0.8% 基础命中 +0.2%"],"rin_1b3":["角落陷阱","Lv.34 · 虚招引诱 · 故意露出空当，再收网 · 反击拳威力 +14% 反击 +3%"],"rin_1b4":["看穿还击","被动 · 强化反击路线 · Lv.38 · 看穿就立刻还击 · 反击 +1.2% 反击拳威力 +3%"],"rin_2a1":["蹬腿封门","Lv.26 · 蹬腿控距 · 用蹬腿切断前进路线 · 腿命中 +4% 腿得分 +10%"],"rin_2a2":["控线之腿","被动 · Lv.30 · 用长腿控制距离线 · 闪避 +0.8% 腿得分 +2%"],"rin_2a3":["飞身蹬腿","Lv.34 · 蹬腿控距 · 全力跃起蹬腿 · 腿威力 +14% 腿命中 +2%"],"rin_2a4":["直拳反击的距离","被动 · 强化反击路线 · Lv.38 · 反击直拳刚好打得到的距离 · 反击 +1% 反击拳威力 +3%"],"rin_2b1":["右绕躲拳","Lv.26 · 外围绕圈 · 绕开重拳 · 闪避 +2.5% 耗体力 −2%"],"rin_2b2":["巡演舞步","被动 · Lv.30 · 跳完整场巡演都不累的轻快步伐 · 耗体力 −1.5%"],"rin_2b3":["转身脚跟踢","Lv.34 · 外围绕圈 · 翻身躲踢，再用脚跟重击 · 腿威力 +10% 闪避 +1.5% 反击 +2%"],"rin_2b4":["不给箍颈的距离","被动 · 强化读局路线 · Lv.38 · 永远待在箍不到颈的距离外 · 回合间指令 +8% 基础命中 +0.2%"]},"chaba":{"cy_kick":["突进肘","以肘领先冲进去 · 肘命中 +2% 肘得分 +10%"],"cy_spin":["上挑肘","拨开拳头，肘上挑下巴 · 肘威力 +10% 肘命中 +1.5%"],"m_heart":["海女儿的心","被动 · 与海一起长大的人的心 · 每场比赛EXP +8%"],"cy_erawan":["拉颈膝肘","抓颈往下拉，由膝转肘 · 肘威力 +12% 肘命中 +3% 内围防守 +0.5"],"cy_tee":["踢开躯干防守","踢躯干撬开防守 · 腿命中 +3% 腿得分 +6%"],"cy_poise":["海民三步法","像站在船上的人那样的三步法 · 回合间恢复 +20% 士气效果 +1%"],"cy_breath":["海女儿的呼吸","被动 · 像玩帆船的人一样悠长的呼吸 · 每场回合间恢复 +8%"],"cy_hanuman":["低潜入内围","低身钻进防守贴入内围 · 闪避 +2.5% 反击 +3% 膝命中 +2%"],"cy_guard":["师傅式拨封","猜也的“挡、拨、封”要诀 · 内围防守 +1 闪避 +1%"],"cy_knee":["中距离飞膝","中距离飞膝 · 膝威力 +10% 命中 +1%"],"m_smile":["家门前的风铃","被动 · 家门前的风铃声，提醒还有人在等 · 输时士气下降 −25%"],"cy_root":["扎稳接招","稳如泰山，几乎不丢分 · 闪避 +2% 内围防守 +1 回合间恢复 +10%"],"cy_flash":["旋风反肘","Lv.14 · 快到看不清的转身反肘 · 肘威力 +14% 肘命中 +3%"],"cy_soar":["台风登陆","Lv.22 · 宗师级 · 肘膝如登陆的风暴般袭来 · 肘威力 +16% 膝威力 +8% 肘命中 +3%"],"cy_bloom":["回风踢","Lv.14 · 像回旋的风一样连绵的踢击 · 腿命中 +4% 腿得分 +10% 体力恢复 +10%"],"cy_gale":["南方烈风","Lv.22 · 宗师级 · 南方风暴的强风 · 闪避 +2.5% 腿命中 +4% 腿威力 +10% 耗体力 −3%"],"cy_gate":["破垒肘","Lv.14 · 拨开拳头，肘撞胸口 · 内围防守 +1 闪避 +2% 反击 +3%"],"cy_meru":["风暴中的孤岛","Lv.22 · 宗师级 · 像风暴中的岛屿一样站定不动 · 内围防守 +1.4 闪避 +3% 体力恢复 +12% 体力低时命中 +3%"],"mali_0a1":["越浪飞肘","Lv.26 · 飞身肘 · 像越过浪头一样，带肘跃入 · 肘威力 +14% 肘命中 +2%"],"mali_0a2":["弹簧腿","被动 · Lv.30 · 随时能弹起的双腿 · 膝威力 +2% 肘威力 +2%"],"mali_0a3":["空中转身肘","Lv.34 · 飞身肘 · 身在半空时转身反肘 · 肘威力 +12% 肘得分 +10%"],"mali_0a4":["弹力送踢","被动 · 强化踢击与速度路线 · Lv.38 · 同样的弹力传到腿上 · 腿命中 +1.5% 腿威力 +2%"],"mali_0b1":["拉网式箍颈","Lv.26 · 猜也内围 · 箍住脖子，像拉渔网一样往下拉，再顶膝 · 膝威力 +14% 内围防守 +0.3"],"mali_0b2":["内围硬颈","被动 · Lv.30 · 脖子够硬，拉不下来 · 内围防守 +0.3 膝命中 +1%"],"mali_0b3":["膝先肘后","Lv.34 · 猜也内围 · 膝开路，肘追击 · 膝威力 +10% 肘威力 +8% 膝得分 +8%"],"mali_0b4":["封锁内围","被动 · 强化防守路线 · Lv.38 · 封住进内围的路 · 内围防守 +0.3 闪避 +0.8%"],"mali_1a1":["连环轻踢","Lv.26 · 连踢不停 · 踢得轻，但不落空 · 腿命中 +4% 腿威力 +10%"],"mali_1a2":["晃船步","被动 · Lv.30 · 船再晃也站得稳 · 闪避 +0.8% 耗体力 −1%"],"mali_1a3":["得分踢","Lv.34 · 连踢不停 · 踢得让裁判看清楚 · 腿得分 +12% 腿命中 +3%"],"mali_1a4":["随节奏闪避","被动 · 强化防守路线 · Lv.38 · 顺着对手的节奏闪避 · 闪避 +1.2%"],"mali_1b1":["双倍速步法","Lv.26 · 师傅步法不泄力 · 三步法快了一倍 · 体力恢复 +15% 闪避 +1.5%"],"mali_1b2":["浪下呼吸","被动 · Lv.30 · 像潜水的人一样悠长的呼吸 · 体力恢复 +5% 耗体力 −1%"],"mali_1b3":["舞诱突进","Lv.34 · 师傅步法不泄力 · 以舞姿迷惑，再攻进去 · 腿得分 +8% 体力恢复 +10% 士气效果 +1%"],"mali_1b4":["松劲送肘","被动 · 强化肘击路线 · Lv.38 · 把省下的力气送进肘里 · 肘威力 +3%"],"mali_2a1":["双层防守","Lv.26 · 海民堡垒 · 把防守叠成两层 · 内围防守 +0.6 闪避 +1.5%"],"mali_2a2":["铁锚","被动 · Lv.30 · 站得像下了锚一样稳 · 内围防守 +0.3 体力恢复 +3%"],"mali_2a3":["拨拳刺肘","Lv.34 · 海民堡垒 · 拨开拳头，肘刺胸口 · 反击 +3% 反击拳威力 +10% 内围防守 +0.4"],"mali_2a4":["守转肘","被动 · 强化肘击路线 · Lv.38 · 从防守送出反击肘 · 肘命中 +1.5% 反击拳威力 +3%"],"mali_2b1":["冷脸还击","Lv.26 · 冷脸心笑 · 冷着脸让对手读不出来，再还击 · 反击 +4% 士气效果 +1%"],"mali_2b2":["哥哥的心","被动 · Lv.30 · 从哥哥那里得来的斗志 · 体力低时命中 +1.5% 士气效果 +0.5%"],"mali_2b3":["末回合反击","Lv.34 · 冷脸心笑 · 到末回合还有力气还击 · 体力低时命中 +4% 体力恢复 +10%"],"mali_2b4":["沙滩轻足","被动 · 强化踢击与速度路线 · Lv.38 · 像在沙滩上跑步的人一样轻的脚步 · 腿命中 +1% 体力恢复 +3%"]}};
const RG_SKR={"baibua":[[{"n":"他绍重踢","m":"沉重的胫骨，速战速决"},{"n":"爸爸手册的踢法","m":"照爸爸的擂台笔记，踢得精准"}],[{"n":"他绍内围肘","m":"近身重肘"},{"n":"快速刺拳","m":"用快拳累积点数"}],[{"n":"莲之根","m":"越痛越不退"},{"n":"快反防守","m":"稳稳挡下，立刻还击"}]],"tabtim":[[{"n":"重摆拳","m":"最重的一记甩拳"},{"n":"精算之拳","m":"想好了才出的精准拳"}],[{"n":"火箭踢","m":"又高又重的踢"},{"n":"伊善箍颈","m":"锁住脖子就不放手"}],[{"n":"笑着的墙","m":"稳稳挡下，重重还击"},{"n":"长姐之心","m":"用心掌控比赛"}]],"alicia":[[{"n":"融心重拳","m":"又快又重的反击"},{"n":"闪诱反击","m":"骗她挥空，趁隙反击"}],[{"n":"铃响前的布局","m":"上台前就布好局"},{"n":"虚招引诱","m":"读懂比赛，马上应对"}],[{"n":"蹬腿控距","m":"用蹬腿守住距离，漂亮拿分"},{"n":"外围绕圈","m":"不停绕圈，不让对手站稳"}]],"chaba":[[{"n":"飞身肘","m":"从远处飞身出肘"},{"n":"猜也内围","m":"锁颈顶膝，以肘收尾"}],[{"n":"连踢不停","m":"踢得快、踢得轻、停不下来"},{"n":"师傅步法不泄力","m":"整场移动也不掉体力"}],[{"n":"海民堡垒","m":"封住所有破绽，绝不丢分"},{"n":"冷脸心笑","m":"板着脸，再还击"}]]};
const RG_CAP={
 baibua:{kati_0a5:["baibua_0a5","擂台中央的莲花","Lv.42 · 传说级 · 像莲花瓣一样绽开的踢击 · 腿威力 +20% 腿命中 +5% 腿得分 +8% · 拜布的个人特色：反击 +1%",r=>({ctr:.01*r})],kati_0b5:["baibua_0b5","莲花他绍踢谱","Lv.42 · 传说级 · 照莲花拳馆世代相传的踢谱踢出 · 腿命中 +5% 腿得分 +12% 反击 +3% · 拜布的个人特色：反击 +1%",r=>({ctr:.01*r})],kati_1a5:["baibua_1a5","翻天莲瓣肘","Lv.42 · 传说级 · 全清迈都认得的反肘 · 肘威力 +20% 拳威力 +8% 肘命中 +4% · 拜布的个人特色：反击 +1%",r=>({ctr:.01*r})],kati_1b5:["baibua_1b5","素贴山雨拳","Lv.42 · 传说级 · 拳头密得像山上的雨 · 拳威力 +18% 拳命中 +4% 拳得分 +8% · 拜布的个人特色：反击 +1%",r=>({ctr:.01*r})],kati_2a5:["baibua_2a5","莲花不沉","Lv.42 · 传说级 · 倒下多少次，都会浮出水面 · 体力低时命中 +6% 体力恢复 +15% 士气效果 +2% · 拜布的个人特色：反击 +1%",r=>({ctr:.01*r})],kati_2b5:["baibua_2b5","兰纳雾幕","Lv.42 · 传说级 · 在雾里接招，再从雾里还击 · 闪避 +3% 反击 +5% 反击拳威力 +15% · 拜布的个人特色：反击 +1%",r=>({ctr:.01*r})]},
 tabtim:{ploy_0a5:["tabtim_0a5","披迈莫兰拳","Lv.42 · 传说级 · 随着品琴节奏打出的重拳 · 拳威力 +22% 拳命中 +3% 拳得分 +6% · 塔婷的个人特色：腿威力 +2%",r=>({dmg:{kick:.02*r}})],ploy_0b5:["tabtim_0b5","先笑先赢","Lv.42 · 传说级 · 先对对手微笑，然后获胜 · 拳命中 +5% 拳威力 +14% 反击 +3% · 塔婷的个人特色：腿威力 +2%",r=>({dmg:{kick:.02*r}})],ploy_1a5:["tabtim_1a5","飞天红宝石","Lv.42 · 传说级 · 从空中跃踢到擂台中央 · 腿威力 +20% 腿命中 +4% 腿得分 +8% · 塔婷的个人特色：腿威力 +2%",r=>({dmg:{kick:.02*r}})],ploy_1b5:["tabtim_1b5","石宫箍颈","Lv.42 · 传说级 · 锁得像披迈的石头一样紧 · 膝威力 +20% 内围防守 +0.6 膝命中 +3% · 塔婷的个人特色：腿威力 +2%",r=>({dmg:{kick:.02*r}})],ploy_2a5:["tabtim_2a5","笑声之墙","Lv.42 · 传说级 · 越挨打越笑，越笑还击越重 · 闪避 +3% 反击 +5% 反击拳威力 +15% · 塔婷的个人特色：腿威力 +2%",r=>({dmg:{kick:.02*r}})],ploy_2b5:["tabtim_2b5","芦笙控场","Lv.42 · 传说级 · 像吹芦笙一样，掌控整场节奏 · 回合间指令 +45% 基础命中 +1.5% 反击 +4% · 塔婷的个人特色：腿威力 +2%",r=>({dmg:{kick:.02*r}})]},
 alicia:{rin_0a5:["alicia_0a5","反击女王","Lv.42 · 传说级 · 在镜头前优雅地还击 · 反击 +6% 反击拳威力 +22% 拳命中 +3% · 艾丽西亚的个人特色：拳命中 +1%",r=>({hit:{punch:.01*r}})],rin_0b5:["alicia_0b5","直播画面里的影子","Lv.42 · 传说级 · 快到镜头只拍得到影子 · 闪避 +3% 反击 +5% 反击拳威力 +12% · 艾丽西亚的个人特色：拳命中 +1%",r=>({hit:{punch:.01*r}})],rin_1a5:["alicia_1a5","赛前宣言","Lv.42 · 传说级 · 上台前的采访就已经赢了 · 回合间指令 +50% 基础命中 +1.8% 反击 +3% · 艾丽西亚的个人特色：拳命中 +1%",r=>({hit:{punch:.01*r}})],rin_1b5:["alicia_1b5","公主的棋盘","Lv.42 · 传说级 · 整座擂台都是她的棋盘 · 回合间指令 +35% 反击 +5% 反击拳威力 +10% · 艾丽西亚的个人特色：拳命中 +1%",r=>({hit:{punch:.01*r}})],rin_2a5:["alicia_2a5","大城宫门","Lv.42 · 传说级 · 没人能闯过这一蹬进宫 · 腿命中 +5% 腿得分 +12% 闪避 +2% · 艾丽西亚的个人特色：拳命中 +1%",r=>({hit:{punch:.01*r}})],rin_2b5:["alicia_2b5","水畔公主之舞","Lv.42 · 传说级 · 步法像跳舞一样绕着对手转 · 闪避 +3.5% 耗体力 −3% 腿命中 +3% · 艾丽西亚的个人特色：拳命中 +1%",r=>({hit:{punch:.01*r}})]},
 chaba:{mali_0a5:["chaba_0a5","安达曼浪肘","Lv.42 · 传说级 · 一波接一波袭来的肘击 · 肘威力 +20% 膝威力 +10% 肘命中 +3% · 查芭的个人特色：闪避 +1%",r=>({evade:.01*r})],mali_0b5:["chaba_0b5","拉颈入海","Lv.42 · 传说级 · 像退潮一样，两拍把脖子拉下来 · 膝威力 +16% 肘威力 +12% 膝命中 +3% · 查芭的个人特色：闪避 +1%",r=>({evade:.01*r})],mali_1a5:["chaba_1a5","红色朱槿风暴","Lv.42 · 传说级 · 连绵攻势，让对手站不稳脚 · 腿威力 +16% 腿命中 +5% 闪避 +2% · 查芭的个人特色：闪避 +1%",r=>({evade:.01*r})],mali_1b5:["chaba_1b5","避浪长尾船","Lv.42 · 传说级 · 顺着浪势流动闪避 · 体力恢复 +20% 闪避 +2.5% 耗体力 −3% · 查芭的个人特色：闪避 +1%",r=>({evade:.01*r})],mali_2a5:["chaba_2a5","攀牙岩壁","Lv.42 · 传说级 · 像海中石山一样站定不动 · 内围防守 +1 闪避 +3% 体力恢复 +10% · 查芭的个人特色：闪避 +1%",r=>({evade:.01*r})],mali_2b5:["chaba_2b5","末回合绽放的朱槿","Lv.42 · 传说级 · 越到比赛后段越盛放 · 体力低时命中 +5% 反击 +4% 士气效果 +2% · 查芭的个人特色：闪避 +1%",r=>({evade:.01*r})]}};
const rgFxAdd=(a,b)=>{const o={...a};for(const k in b){if(b[k]&&typeof b[k]==="object"){o[k]={...(a[k]||{})};for(const w in b[k])o[k][w]=(o[k][w]||0)+b[k][w];}else o[k]=(o[k]||0)+b[k];}return o;};
const RG_TRAIT={
 baibua:{name:"他绍肘法师傅",desc:"他绍式肘击反击为被动（反击 +5% 肘 +12%） · 教全馆肘法：肘/反击未满 17 的拳手每周自动提升"},
 tabtim:{name:"伊善的笑声",desc:"踢得准、躲得快为被动 · 她在哪里哪里就热闹：每周全馆士气 +2"},
 alicia:{name:"直播明星",desc:"重拳和内围防守为被动 · 直播拳馆训练：每周有广告收入（视拳馆名望而定），名望也会慢慢提升"},
 chaba:{name:"安静的修复师",desc:"躲得快、恢复快为被动 · 像照顾哥哥一样照顾伤者：受伤的拳手每周多恢复 1 周"}};
const RG_JOIN={
 baibua:{letter:"经理您好\n\n从拿到奖杯那晚起，我就一直在想，我想在诗里猜拳馆练拳，想在卡蒂身边打，不是跟卡蒂打\n\n爸爸说，他绍的师傅教过，要去找能让自己拳头变好的人，不要一直待在原地\n\n如果拳馆还有空房，请让我加入\n— 拜布",
  leave:[{n:"nar",t:"搬家那天早上，雾还没散，拜布在旧拳馆前的木祠向师傅行礼"},{n:"baibua",f:"sad",l:"casual",t:"师傅，我要去别的拳馆了……我没有丢下他绍，我会带着它一起去"},
   {n:"nar",t:"师傅在她手腕上系了一条白线，轻轻拍了两下她的背"},{n:"baibua",f:"happy",l:"casual",t:"爸爸托我带了北部香肠给全馆，说要是觉得好吃，就好好照顾他女儿"}],
  arrive:[{n:"nar",t:"拜布站在诗里猜拳馆的招牌前，提着两个包，还多抱了一盒香肠"},{n:"baibua",f:"flustered",l:"casual",t:"经理……以后请多关照，我不会让您失望的"}],
  pair:"拜布！你的房间就在我隔壁哦，床我已经帮你铺好了！",pairBack:"……谢谢你，卡蒂，同一间拳馆有两个他绍人，师傅一定在笑",
  hang:[
   [{n:"nar",t:"拜布邀你去早市，她挑菜挑得很认真，像在挑对手一样"},{n:"baibua",f:"happy",l:"casual",t:"北部咖喱猪肉一定要用五花肉……经理能吃辣吗",choice:[
     {t:"“能，多辣都吃”",b:4,then:[{n:"baibua",f:"flustered",l:"casual",t:"那我多放点辣椒哦……不过流眼泪可不能怪我"}]},
     {t:"“就照你家的做法做吧”",b:5,then:[{n:"baibua",f:"happy",l:"casual",t:"……是爸爸喜欢的那种，我好久没做给谁吃了"}]}]}],
   [{n:"nar",t:"晚上，拜布坐在房门口绣提花布，针比想像中还细"},{n:"baibua",f:"flustered",l:"casual",t:"是绣给卡蒂的……不是，是绣给全馆的，这个是经理的，啊，不是，还没绣好",choice:[
     {t:"“我可以等，不急”",b:5,then:[{n:"baibua",f:"happy",l:"casual",t:"……那我就慢慢绣哦"}]},
     {t:"“可以教我绣吗”",b:4,then:[{n:"nar",t:"过了半小时，你的布上多了一朵莲花，长得像颗高丽菜"},{n:"baibua",f:"happy",l:"casual",t:"好看……像高丽菜一样好看"}]}]}],
   [{n:"nar",t:"天还没亮，拜布对着沙袋练反肘，没听见你走过来的声音"},{n:"baibua",f:"surprised",l:"fight",t:"啊！经理……您看很久了吗",choice:[
     {t:"“那是我见过最漂亮的一记肘”",b:5,then:[{n:"baibua",f:"flustered",l:"fight",t:"……我举着肘的时候不可以说这种话，会打歪的"}]},
     {t:"帮她扶着沙袋继续练",b:4,then:[{n:"nar",t:"下一记肘轻了一点点，她说怕您会痛"}]}]}]],
  love:[{n:"nar",t:"这个星期六，拜布带你去步行街，在人群里，她的手自己找到了你的手"},{n:"baibua",f:"flustered",l:"casual",t:"要是走散了……就这样牵着吧"},{n:"baibua",f:"happy",l:"casual",t:"我才不是怕走散呢"}],
  conf:G=>[{n:"nar",t:"夜深了，拜布来敲门，手里拿着素贴山那天的提花披布"},{n:"baibua",f:"flustered",l:"casual",t:"我本来写在合约信里了，可是又擦掉……因为想亲口说"},{n:"baibua",f:"flustered",l:"casual",t:G.player.gender==="f"?"我喜欢您……您什么时候回答都可以":"我喜欢您……您什么时候回答我都可以"}],
  yes:G=>G.player.gender==="f"?"……好，那我以后每天都这样叫，不用再偷偷叫了":"……好，以后我每天都这样叫，不用再偷偷叫了",no:"没关系，我还在这间拳馆，每天都看得到您，这样就够了",bye:"……嗯，我明白，我还是会像以前一样，为这间拳馆全力出赛"},
 tabtim:{letter:"致经理！\n\n我这个伊善冠军可没那么容易输，不过输给诗里猜拳馆，真的太痛快了，好想知道你们拳馆都怎么练\n\n所以，我要搬过去一起练！珀洛伊不用担心哦，我不抢位子，我只抢糯米饭！\n\n有空房就回我一声\n— 塔婷",
  leave:[{n:"nar",t:"在旧拳馆的最后一晚，后辈们围成一圈，吃饭送别塔婷"},{n:"tabtim",f:"happy",l:"casual",t:"大家不要哭啦！我只是去练拳，又不是要去哪里！"},
   {n:"nar",t:"师傅递给她一个大糯米饭篓，塔婷大声笑，眼睛却红了"},{n:"tabtim",f:"sad",l:"casual",t:"……师傅从我连香蕉树都踢不倒的时候就开始教我，经理要好好照顾塔婷哦"}],
  arrive:[{n:"nar",t:"塔婷从厢型车下来，带着三袋烤鸡和一罐发酵鱼酱"},{n:"tabtim",f:"happy",l:"casual",t:"经理！从今天起塔婷就是诗里猜拳馆的人啦……是说拳手，不要想太多！"}],
  pair:"你的房间在我对面，晚上十点后太吵，我会敲墙哦",pairBack:"哈哈，好啊珀洛伊！你什么时候敲，塔婷就用长鼓的节奏敲回去！",
  hang:[
   [{n:"nar",t:"塔婷拉你去凉拌木瓜店，菜单都没翻就点了一整桌"},{n:"tabtim",f:"happy",l:"casual",t:"螃蟹发酵鱼凉拌木瓜，辣椒十根！经理要几根？",choice:[
     {t:"“跟你一样，十根”",b:5,then:[{n:"nar",t:"十分钟后，你已经喝了三杯冰水"},{n:"tabtim",f:"happy",l:"casual",t:"哈哈，有胆量！塔婷喜欢有胆量的人……是说会吃的人啦！"}]},
     {t:"“一根就好”",b:3,then:[{n:"tabtim",f:"pout",l:"casual",t:"一根跟吃白饭一样嘛！来，塔婷的分你一口"}]}]}],
   [{n:"nar",t:"塔婷用手机放莫兰，一个人在拳馆空地中央跳舞"},{n:"tabtim",f:"happy",l:"casual",t:"经理也来一起跳嘛！踢腿用的就是这种脚步",choice:[
     {t:"起来跟她一起跳",b:5,then:[{n:"nar",t:"全馆都跑出来看，塔婷牵着你的手转了三圈，然后笑到坐在地上"}]},
     {t:"坐着拍手打节拍",b:4,then:[{n:"tabtim",f:"flustered",l:"casual",t:"……看好久哦，塔婷也是会害羞的"}]}]}],
   [{n:"nar",t:"练完后，塔婷难得安静，看着手机里弟弟穿大学制服的照片"},{n:"tabtim",f:"sad",l:"casual",t:"这是塔婷的弟弟……考上法律系了，塔婷打拳就是要供他读完",choice:[
     {t:"“他有你这样的姐姐，很幸运”",b:5,then:[{n:"tabtim",f:"flustered",l:"casual",t:"……不要说这种话，塔婷很容易哭的，不是开玩笑"}]},
     {t:"“这间拳馆可以帮你一起供他”",b:4,then:[{n:"tabtim",f:"happy",l:"casual",t:"这间拳馆真的好好……塔婷会打得比以前更重"}]}]}]],
  love:[{n:"nar",t:"黄昏的湄公河畔，塔婷比平常沉默了更久"},{n:"tabtim",f:"flustered",l:"casual",t:"以前塔婷以为幸福就是赢……现在是能跟经理坐在这里"},{n:"tabtim",f:"happy",l:"casual",t:"不可以跟别人说塔婷会讲甜言蜜语哦！"}],
  conf:()=>[{n:"nar",t:"塔婷把你拉到拳馆后面，听不见她房里莫兰声的地方"},{n:"tabtim",f:"flustered",l:"casual",t:"经理！塔婷只说一次，不是平常那种玩笑"},{n:"tabtim",f:"flustered",l:"casual",t:"塔婷很喜欢经理……真的真的好喜欢……回答我吧，塔婷不怕答案"}],
  yes:()=>"……真的！？哈哈，我要去跟全馆讲！……不行不行，好害羞，先不要",no:"没关系啦，我还在这间拳馆，还是跟以前一样每天一起吃糯米饭",bye:"……知道了，我没有生气，我只是要去把沙袋踢得很大声，踢一下下"},
 alicia:{letter:"致经理\n\n哈努曼拳馆跟那伽的赞助合约到期了，我不续约，而且就像我说过的，我不会签任何写着“永远”的东西\n\n琳说诗里猜拳馆的合约只有两页，五分钟就读完，I'm interested. 不代表我是为了你才想去，是因为合约很短，很好\n\n有房间的话，把合约寄来\n— Alicia",
  leave:[{n:"nar",t:"在哈努曼拳馆的最后一天，那伽的赞助团队请艾丽西亚做告别直播"},{n:"alicia",f:"pout",l:"casual",t:"No. 今天不是内容素材"},
   {n:"nar",t:"她把门禁卡放在桌上，拆下赞助商的护腕，只剩下十五岁时自己买的旧手带"},{n:"alicia",f:"happy",l:"casual",t:"好轻松……这种事不准跟别人说哦"}],
  arrive:[{n:"nar",t:"艾丽西亚带着五个行李箱来，四个是衣服，另一个是给全馆的泰式宫廷点心"},{n:"alicia",f:"flustered",l:"casual",t:"不是买来讨好谁的，是手自己拿的"}],
  pair:"洗碗轮值表我已经排好了，艾丽西亚是星期三和星期六",pairBack:"Fine. ……洗碗要用哪一种清洁剂",
  hang:[
   [{n:"nar",t:"艾丽西亚请你帮忙拿镜头，可是镜头一打开，她就把它转向你"},{n:"alicia",f:"happy",l:"casual",t:"今天换拍你，标题叫《不肯笑的经理》",choice:[
     {t:"对镜头笑",b:5,then:[{n:"alicia",f:"flustered",l:"casual",t:"……不用笑成那样也可以，这个档案不会发，留着自己看，我是说，留着检查用"}]},
     {t:"“拍你自己比较好，你比较漂亮”",b:4,then:[{n:"alicia",f:"pout",l:"casual",t:"我早就知道，不用说……不过再说一次也可以"}]}]}],
   [{n:"nar",t:"艾丽西亚坐着看手机留言，手指在某一则上停得特别久"},{n:"alicia",f:"sad",l:"casual",t:"“靠脸红的”……明明都拿到奖杯了，还是有人这样写",choice:[
     {t:"“奖杯不是靠脸拿的”",b:5,then:[{n:"alicia",f:"flustered",l:"casual",t:"……I know. 可是你说出来，听起来比我自己说更真"}]},
     {t:"帮她关掉屏幕",b:4,then:[{n:"alicia",f:"happy",l:"casual",t:"Rude. ……谢谢"}]}]}],
   [{n:"nar",t:"琳和艾丽西亚一起审拳馆的比赛合约，两支红笔"},{n:"alicia",f:"happy",l:"casual",t:"第 6 条，出场费太低了，经理，你会谈价吗",choice:[
     {t:"“教我嘛”",b:5,then:[{n:"alicia",f:"happy",l:"casual",t:"第一课，对方说出数字前不要笑……你现在就在笑，fail"}]},
     {t:"“反正有你和琳在了”",b:4,then:[{n:"alicia",f:"flustered",l:"casual",t:"根本就是占我便宜……好吧，我帮你谈"}]}]}]],
  love:[{n:"nar",t:"艾丽西亚又带你去大城坐船，手机关了机放在包里"},{n:"alicia",f:"flustered",l:"casual",t:"上次我说今晚不是内容素材……这次也一样，下次也是"},{n:"alicia",f:"happy",l:"casual",t:"Don't get used to it. ……开玩笑的，get used to it"}],
  conf:()=>[{n:"nar",t:"艾丽西亚关上训练室的门，熄掉聚光灯，只留下沙袋上方的一盏小灯"},{n:"alicia",f:"flustered",l:"casual",t:"Listen. 我只说一次，不会重拍"},{n:"alicia",f:"flustered",l:"casual",t:"我喜欢你，不是把你当经理那种，老实回答我，我不喜欢看不懂的合约"}],
  yes:()=>"……Deal. 这份合约没有到期日，不过也没有“永远”两个字，要每天续约哦",no:"OK. 我尊重你的回答……没有哭，只是眼睛干",bye:"……明白了，对方不想签的东西，我本来就不会签"},
 chaba:{letter:"经理\n\n哥哥叫我来的\n他说一个人在普吉没问题，会照顾自己\n\n茉莉说她隔壁房还空着\n\n没空也没关系\n— 查芭",
  leave:[{n:"nar",t:"早上的普吉码头，查芭的哥哥推着轮椅，送她到猜也安达曼拳馆门口"},{n:"nar",t:"他递出一枚贝壳：“拿去给茉莉，就说是哥哥送的”"},
   {n:"chaba",f:"sad",l:"casual",t:"……每年拉佛船节都会回来，一次不缺"},{n:"nar",t:"查芭没有回头就上了车，过了第一个弯，才肯看后视镜"}],
  arrive:[{n:"nar",t:"查芭到了，只背一个背包，提一袋丝网煎饼"},{n:"chaba",f:"happy",l:"casual",t:"经理，麻烦了"}],
  pair:"查芭姐！房间在茉莉隔壁哦～茉莉还帮你铺了朱槿花图案的床单！",pairBack:"……不用也行（那天晚上，全馆都看到她抱着同款枕头睡）",
  hang:[
   [{n:"nar",t:"查芭又在修拳馆后面的围栏，明明围栏没有坏"},{n:"chaba",f:"happy",l:"casual",t:"锤子拿来",choice:[
     {t:"递锤子，再帮她扶木头",b:5,then:[{n:"nar",t:"两个小时几乎没人说话，围栏比以前牢固多了"},{n:"chaba",f:"happy",l:"casual",t:"……不错，今天"}]},
     {t:"“围栏没有坏哦”",b:3,then:[{n:"chaba",f:"pout",l:"casual",t:"知道，想敲"}]}]}],
   [{n:"nar",t:"一只流浪猫睡在查芭腿上，她已经四十分钟坐着一动也不动了"},{n:"chaba",f:"flustered",l:"casual",t:"……没有喜欢，它自己来的",choice:[
     {t:"在旁边坐下，什么都不说",b:5,then:[{n:"nar",t:"猫搬到你腿上睡，查芭用被背叛的眼神看着猫，然后轻轻笑了出来"}]},
     {t:"“要帮它取名字吗”",b:4,then:[{n:"chaba",f:"happy",l:"casual",t:"……咸蛋（茉莉听到后高兴了一整天）"}]}]}],
   [{n:"nar",t:"星期天傍晚，查芭跟哥哥视讯，讲到一半把手机递过来"},{n:"chaba",f:"flustered",l:"casual",t:"哥哥想跟经理说话",choice:[
     {t:"“您妹妹就交给我们拳馆吧”",b:5,then:[{n:"nar",t:"哥哥笑了，查芭抢回手机立刻挂断，从耳朵红到脖子"}]},
     {t:"告诉他查芭练得有多认真",b:4,then:[{n:"chaba",f:"happy",l:"casual",t:"……不用什么都讲"}]}]}]],
  love:[{n:"nar",t:"查芭晚上约你去海边，明明你有车，她还是自己骑边车来"},{n:"chaba",f:"flustered",l:"casual",t:"一样让你第一个坐"},{n:"chaba",f:"happy",l:"casual",t:"……可以再待一天吗……怎样，跟上次问的一样"}],
  conf:()=>[{n:"nar",t:"查芭敲了三下门，然后站着不动好久，只好你自己开"},{n:"chaba",f:"flustered",l:"casual",t:"经理"},{n:"nar",t:"一阵风吹过"},{n:"chaba",f:"flustered",l:"casual",t:"……喜欢你，就这样，不会讲长的"}],
  yes:()=>"……嗯（她紧紧握了一下你的手，然后若无其事地走回房间）",no:"……没关系，还是可以一起修围栏",bye:"……知道了，不用再说"}};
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
 MB=(t,img)=>({n:"npc",who:"梅贝尔",img:img||"mabelle",t}),MN=(t,img)=>({n:"npc",who:"米妮",img:img||"minnie",t}),
 MT=(t,img)=>({n:"npc",who:"敏",img:img||"mint",t}),EX=t=>({n:"npc",who:"唱片公司高层",t}),bo=n=>G2=>add(G2,"alicia","bond",n);
RG_ARC.alicia=[
 {gap:0,need:(G,f)=>rgHSeen(G,"alicia",40)&&(f.bond||0)>=45,steps:G=>[
  NR("夜深了，艾丽西亚一个人坐在拳馆前的长椅上，手机盖在腿上",{bg:"night"}),
  AL("sad","唱片公司寄来的邮件，个人专辑，封面上写着大大的 ALICIA"),
  AL("sad","Sportygal 只出现在两首歌的名单里，featuring 的字比制作人的名字还小",{choice:[
   {t:"“那你想要什么”",fx:bo(5),then:[AL("flustered","像小孩一样，什么都想要，想打拳，想唱歌，还想让大家记得梅贝尔和米妮的名字……Too much?")]},
   {t:"“跟她们两个说了吗”",fx:bo(4),then:[AL("sad","还没，要是说了，梅贝尔会笑着说“去吧”……那我就永远不会知道她真正怎么想")]},
   {t:"安静地坐在她旁边",fx:bo(4),then:[NR("过了十分钟，艾丽西亚把头靠在你肩上，手机还是盖着"),AL("happy","谢谢你没有问，今晚我还没有答案")]}]})]},
 {gap:2,need:()=>true,steps:G=>[
  NR("素攀武里的迷你演唱会，经理去帮敏搬东西，台前有三百多个灯牌",{bg:"backstage"}),
  NR("每一个都写着 ALICIA，有的画爱心，有的画拳套，没有任何别的名字"),
  NR("后台，梅贝尔一个人坐在逃生梯吃便当，米妮拿着水瓶经过"),
  MN("我们是长得漂亮的舞者啊，梅贝尔，舞者不需要灯牌，哈","minnie_smirk"),
  MB("哈……对啊"),
  NR("化妆室的门虚掩着，艾丽西亚每个字都听到了",{choice:[
   {t:"去跟梅贝尔一起吃便当",fx:bo(4),then:[MB("拳馆经理怎么来坐逃生梯……我没有难过哦，以前当国家队骑车的时候，也没有人举我的名牌，习惯了"),NR("她笑着说，可是便当几乎没动")]},
   {t:"去找米妮",fx:bo(4),then:[MN("开玩笑的啦……不过要是哪天有一块写着我名字的牌子，我要带回家，挂在国家队球衣旁边")]}]}),
  AL("sad","……三百个灯牌，我数过，只有一个名字")]},
 {gap:2,need:()=>true,steps:G=>[
  NR("经理邀梅贝尔和米妮来拳馆住两天，没有唱片公司，没有赞助商，只有艾丽西亚的手机镜头",{bg:"camp_day"}),
  NR("第一天早上，梅贝尔骑脚踏车带拳手绕着田野跑，第一个坡就没人跟得上"),
  NR("下午，米妮教卡蒂班上的孩子投篮，用钉在拳馆柱子上的篮框，最小的孩子投进第一球，绕着擂台跑"),
  {n:"kati",f:"happy",l:"casual",t:"孩子们说希望米妮姐姐每个星期六都来！"},
  AL("happy","我两天都在镜头后面，一秒都没出现……先发哪一支影片好呢",{choice:[
   {t:"“梅贝尔领跑那支”",fx:bo(4),then:[NR("那天晚上影片上了动态，第一则留言写着：“梅贝尔姐这样骑上坡，国家队亏大了”"),MB("有人记得我进过国家队……明明影片里完全没有艾丽西亚","mabelle_excited")]},
   {t:"“米妮教小孩那支”",fx:bo(4),then:[NR("那天晚上影片上了动态，大家转发时都写着“米妮老师”"),MN("米妮老师！谁取的啦……可以拿来当我的帐号名称吗","minnie_smirk")]}]}),
  AL("flustered","点阅只有我影片的一半，可是留言里完全没有我的名字……Best numbers ever.")]},
 {gap:2,need:()=>true,steps:G=>[
  NR("凌晨两点，拳馆擂台的灯还亮着，三个人在帆布上练新歌的舞",{bg:"gym_night"}),
  MN("这段转身后往左滑，跟艾丽西亚闪拳时一模一样"),
  AL("happy","是拳击步法，步伐小，重心在脚尖，绝对不会跌倒"),
  NR("敏端着一锅粥和四个碗走上来，大家坐在擂台边吃"),
  AL("sad","那年，我们三个同一年离开国家队，梅贝尔膝盖受伤，米妮被除名，是我打电话约她们组团的"),
  AL("sad","我说“大家会像我们穿国家队球衣时那样记得我们”……三年了，大家只记得一个人"),
  MB("真是的，要不是你约我，我现在大概在老家卖二手脚踏车，一次舞台都没上过"),
  MN("我也不是因为想红才来的，是因为你像这样凌晨两点打电话来"),
  NR("艾丽西亚低下头，对着粥碗",{choice:[
   {t:"“可以回复唱片公司了吧”",fx:bo(5),then:[AL("happy","……可以了，明天我跟敏一起去")]},
   {t:"举起粥碗碰一下",fx:bo(4),then:[NR("四个碗在擂台中央碰在一起，敏把粥洒在腿上"),AL("happy","Cheers. ……明天去回复唱片公司吧")]}]})]},
 {gap:1,need:()=>true,steps:G=>[
  NR("唱片公司会议室，艾丽西亚坐在高层对面，敏坐在旁边，紧紧抱着文件夹",{bg:"hall"}),
  EX("个人专辑一定卖得好，三人团体能卖是因为有你在，我只是照数字说话"),
  AL("sad","我不单飞，还有，下一份工作开始，海报上要有三个人的名字，字一样大"),
  EX("那如果没人买票呢"),
  MT("我、我已经订好舞台了，在华富里向日葵田中央的演唱会，花开的时候，三个人的名字一样大，试一场就好","mint_flustered"),
  EX("一场，数字没到，我们就回来谈个人专辑"),
  NR("走出会议室，敏蹲在电梯前，手还在抖"),
  MT("我昨天就把舞台订了，还没问过任何人……","mint_flustered"),
  AL("happy","Mint, you're the best manager. ……经理，演唱会那天要坐第一排哦")]},
 {gap:2,need:()=>true,steps:G=>[
  NR("华富里向日葵田中央的 Sportygal 演唱会，门口海报上三个人的名字一样大",{bg:"sunflower_stage"}),
  NR("座位坐了大约四分之三，后面还空着好几排，唱片公司高层站在台侧看着，没有笑"),
  AL("happy","第一首让我来开场！"),
  NR("最后一首歌，舞台灯光暗下来，艾丽西亚的牌子还是最多，可是整片田里到处都有 MABELLE 和 MINNIE 的牌子，有些是手写的"),
  MN("谁把我名字写错了，MINIE 少一个 N！……先不要放下，我要留着","minnie_smirk"),
  NR("整片田的人跟着唱副歌，唱到艾丽西亚把麦克风放下"),
  MB("艾丽西亚又哭了，今年第二次","mabelle_excited"),
  AL("flustered","不是哭，我在数名字……齐了"),
  NR("后台，高层递来票房表，还没达标"),
  EX("数字没到哦"),
  AL("happy","是，那明年我们自己卖，三个人一起"),
  NR("高层把纸收进包里走了出去，却停下来，看了掉在地上的 MINIE 牌子很久",{choice:[
   {t:"“明年我还要坐第一排”",fx:bo(5),then:[AL("happy","说好了哦，第一排正中间，举着写三个名字的牌子")]},
   {t:"“你最喜欢哪一块牌子”",fx:bo(4),then:[AL("flustered","少一个 N 的 MINIE，写的人很用心……拼错了，但很用心，就像我们一样")]}]})]}];}
/* ---- ใบบัว ---- */
RG_HANG2.baibua=[
 [{n:"nar",t:"星期天下午，拜布跟隔壁大叔借了竹筏，停在屏河码头等着，手里拿着竹篙"},
  {n:"baibua",f:"happy",l:"casual",t:"我家有莲花池，可是没有河……想撑一次竹筏看看，经理坐着就好"},
  {n:"nar",t:"竹筏转了半圈，拜布笑到差点把竹篙掉了",choice:[
   {t:"帮她撑另一边",b:5,then:[{n:"baibua",f:"flustered",l:"casual",t:"节奏对上了……竹筏直直往前走，好像我们一起打靶的时候"}]},
   {t:"坐着看她撑到河湾",b:4,then:[{n:"baibua",f:"happy",l:"casual",t:"到河湾了！我做到了……经理也要帮我拍拍手哦"}]}]}],
 [{n:"nar",t:"凌晨五点，拳馆厨房就飘出香味，拜布和卡蒂用一大堆蕉叶包着椰丝粿"},
  {n:"kati",f:"happy",l:"casual",t:"拜布包的每一个都比我漂亮！经理也来帮忙包嘛！"},
  {n:"baibua",f:"happy",l:"casual",t:"蕉叶这样折，然后在尖端轻轻按一下……破了也不用怕",choice:[
   {t:"故意包得最歪，逗她们俩笑",b:4,then:[{n:"kati",f:"happy",l:"casual",t:"哈哈，这个是经理包的，我要自己留着吃！"},{n:"baibua",f:"flustered",l:"casual",t:"……那个可以给我吗"}]},
   {t:"照她教的，一步一步认真包",b:5,then:[{n:"baibua",f:"happy",l:"casual",t:"这个比卡蒂的还漂亮……不要告诉卡蒂哦"}]}]}]];
RG_AGAIN.baibua=[
 [{n:"nar",t:"傍晚，拜布泡了两杯热茶，坐着看清迈市区的灯一盏一盏亮起"},{n:"baibua",f:"happy",l:"casual",t:"这里好安静……就这样一起坐着就够了"}],
 [{n:"nar",t:"练完后，拜布照妈妈教的，帮你一个穴位一个穴位按肩膀"},{n:"baibua",f:"flustered",l:"casual",t:"经理的肩膀硬得像柚木……又工作过头了吧"}],
 [{n:"nar",t:"拜布给从家里带来的陶缸莲花浇水，今天长出了第一个花苞"},{n:"baibua",f:"happy",l:"casual",t:"它喜欢这里……跟我一样"}]];
RG_HEART.baibua={
 40:G=>[{n:"nar",t:"放假日，拜布的妈妈从水疗馆打视讯来，背后是人造瀑布的水声"},
  {n:"npc",who:"拜布的妈妈",t:((G.region.side||{}).north||{}).won?"水疗馆的客人一天比一天多了，自从金龙那件事上了新闻，大家都想来看看拳馆一起守住的水疗馆":"这边都好，你爸也能走更远了，家里不用担心"},
  {n:"nar",t:"挂断后，拜布安静了很久"},
  {n:"baibua",f:"sad",l:"casual",t:"搬来这里以后……有时候晚上我会怕，怕自己是不是丢下了家，丢下爸爸，丢下妈妈，丢下莲花池",choice:[
   {t:"“你没有丢下，每一场你都带着家的名字上台”",fx:G2=>add(G2,"baibua","bond",4),then:[{n:"baibua",f:"happy",l:"casual",t:"……带着家的名字，嗯，以后每次上台我都这样想"}]},
   {t:"“下次放假，一起回你家看看吧”",fx:G2=>add(G2,"baibua","bond",5),then:[{n:"baibua",f:"flustered",l:"casual",t:"一起去……妈妈一定会煮一大锅北部咖喱猪肉"}]}]}],
 55:G=>[{n:"nar",t:"星期六早上，一位中年男子慢慢走进拳馆大门，没有拿拐杖，拜布手还缠着手带就跑过去"},
  {n:"npc",who:"拜布的爸爸",t:"膝盖好多了，所以想来亲眼看看女儿练拳"},
  {n:"nar",t:"拜布整个上午都跟卡蒂对靶，她爸爸坐在擂台边看，一句话都没说"},
  {n:"npc",who:"拜布的爸爸",t:"这本子从她第一场比赛记到现在，最后一页还空着……我觉得下一页应该由您来写"},
  {n:"baibua",f:"flustered",l:"casual",t:"爸！……经理不收也没关系的",choice:[
   {t:"双手接过本子",fx:G2=>add(G2,"baibua","bond",5),then:[{n:"npc",who:"拜布的爸爸",t:"好，女儿就拜托您了"},{n:"baibua",f:"sad",l:"casual",t:"……爸爸从来没有把我托付给谁过"}]},
   {t:"“我跟拜布两个人一起写”",fx:G2=>add(G2,"baibua","bond",4),then:[{n:"npc",who:"拜布的爸爸",img:"baibua_dad_smile",t:"哈哈，好，那样更好"},{n:"baibua",f:"happy",l:"casual",t:"一起写……下一页，我想把“诗里猜拳馆”写得大大的"}]}]}],
 70:G=>[{n:"nar",t:"夜深了，拜布房里传来小小的织布机声，那是她上个月跟奶奶借来的"},
  {n:"baibua",f:"flustered",l:"casual",t:"奶奶是傣泐人，她说为谁织的布……那个人就一定找得到回家的路"},
  {n:"nar",t:"一小块布，不到一个手肘长，中间是粉红色的莲花，有一条红线从头穿到尾"},
  {n:"baibua",f:"flustered",l:"casual",t:"这条红线就是回拳馆的路……这块是给经理的，我织错了三个地方，可是没有重织，想留下我的痕迹",choice:[
   {t:"立刻把布系在手腕上",fx:G2=>add(G2,"baibua","bond",5),then:[{n:"baibua",f:"happy",l:"casual",t:"……还系得这么紧，我以为您会收进抽屉里"}]},
   {t:"“织错的地方，我最喜欢”",fx:G2=>add(G2,"baibua","bond",5),then:[{n:"baibua",f:"flustered",l:"casual",t:"您这样说……我以后每块都要织错了"}]}]}]};
RG_LOVE2.baibua={
 2:G=>{const A=G.player.gender==="f"?"姐姐":"哥哥";return [{n:"nar",t:"拳馆长桌上的晚餐，拜布第一次在大家面前坐到经理旁边"},
  {n:"baibua",f:"flustered",l:"casual",t:`${A}……帮我盛点汤好吗`},{n:"nar",t:"整桌鸦雀无声，然后卡蒂第一个大笑出来"},
  {n:"kati",f:"happy",l:"casual",t:"拜布叫了！在大家面前叫了！"},
  {n:"baibua",f:"flustered",l:"casual",t:"……我们已经在一起了嘛，要我偷偷叫到什么时候",choice:[
   {t:"把汤盛得满满的",fx:G2=>add(G2,"baibua","bond",4),then:[{n:"baibua",f:"happy",l:"casual",t:"太满了……不过我会喝完的"}]},
   {t:`在大家面前叫她“小莲”`,fx:G2=>add(G2,"baibua","bond",5),then:[{n:"baibua",f:"flustered",l:"casual",t:"……小莲，嗯，以后也要这样叫我哦"}]}]}];},
 8:G=>[{n:"nar",t:"天灯节的夜晚，拳馆后面的屏河边，拜布用微微发抖的手点亮天灯的灯芯"},
  {n:"baibua",f:"happy",l:"casual",t:"每年我都许愿要赢，今年我完全没许跟泰拳有关的愿"},
  {n:"nar",t:"两盏天灯一起升空，风把它们吹往同一个方向，直到看不见"},
  {n:"baibua",f:"flustered",l:"casual",t:"……我许愿每年都能这样一起放天灯，经理许了什么愿",choice:[
   {t:"“一模一样”",fx:G2=>add(G2,"baibua","bond",5),then:[{n:"baibua",f:"happy",l:"casual",t:"那两盏天灯许的是同一个愿……一定会成真的"}]},
   {t:"“秘密，不能说”",fx:G2=>add(G2,"baibua","bond",3),then:[{n:"baibua",f:"pout",l:"casual",t:"耍赖……我都说了耶"}]}]}],
 16:G=>[{n:"nar",bg:"home_baibua",t:"拜布的妈妈请你去家里吃晚饭，莲花池边的长木桌上，摆满了想得到的所有北部菜"},
  {n:"npc",who:"拜布的爸爸",t:"拳的事我不问了，女儿已经比我年轻时还能打……我只问一件事，您会照顾她吗"},
  {n:"baibua",f:"flustered",l:"casual",t:"爸！怎么可以当着客人的面这样问！",choice:[
   {t:"“互相照顾，她也一直在照顾我”",fx:G2=>add(G2,"baibua","bond",5),then:[{n:"npc",who:"拜布的爸爸",img:"baibua_dad_smile",t:"……答得好，继续吃饭吧"},{n:"baibua",f:"happy",l:"casual",t:"爸爸笑了……他很少对人笑的"}]},
   {t:"“只要她愿意让我照顾”",fx:G2=>add(G2,"baibua","bond",4),then:[{n:"npc",who:"拜布的爸爸",img:"baibua_dad_smile",t:"好，不过她一定会想让您照顾很久，我了解我女儿"}]}]},
  {n:"baibua",f:"happy",l:"casual",t:"我家永远有经理的位子……就像拳馆有我的位子一样"}]};
/* ---- ทับทิม ---- */
RG_HANG2.tabtim=[
 [{n:"nar",t:"塔婷抱着一把旧木品琴坐在拳馆前，有一根弦断了，她说剩下两根就够"},
  {n:"tabtim",f:"happy",l:"casual",t:"爸爸教我打拳之前，先教我弹品琴，说好的拳要有节奏，经理要不要弹弹看？"},
  {n:"nar",t:"你弹出来的声音像猫被踩到尾巴，塔婷笑到弯下腰",choice:[
   {t:"请她握着手，一个音一个音教",b:5,then:[{n:"tabtim",f:"flustered",l:"casual",t:"……握手可以，但塔婷脸红的时候不准笑哦"}]},
   {t:"乱弹一通，让她跟着跳",b:4,then:[{n:"tabtim",f:"happy",l:"casual",t:"好好玩！这首歌叫《经理从头弹错到尾》，我要拿去直播放！"}]}]}],
 [{n:"nar",t:"塔婷在房门口架好镜头，桌上堆满妈妈的扎染丝绸"},
  {n:"tabtim",f:"happy",l:"casual",t:"今天直播卖妈妈的丝绸！经理来当模特儿嘛，高的人穿起来布比较好看"},
  {n:"nar",t:"观看人数涨得比她的打拳直播还快，留言全在问“直播里那个人是谁”",choice:[
   {t:"卖力摆姿势",b:4,then:[{n:"tabtim",f:"happy",l:"casual",t:"全卖光了！妈妈打来问，这位模特儿的出场费多少，哈哈"}]},
   {t:"换她来穿给大家看",b:5,then:[{n:"tabtim",f:"flustered",l:"casual",t:"……经理说塔婷穿起来比较美，我听得很清楚哦，观众也听到了"}]}]}]];
RG_AGAIN.tabtim=[
 [{n:"nar",t:"塔婷买了两包烤鸡和糯米饭，坐在训练擂台边吃"},{n:"tabtim",f:"happy",l:"casual",t:"跟喜欢的人吃饭比较好吃哦……我是说拳馆的伙伴啦！"}],
 [{n:"nar",t:"塔婷一支接一支放莫兰影片给你看，笑得比影片里的人还大声"},{n:"tabtim",f:"happy",l:"casual",t:"再一支！真的是最后一支……最后三支"}],
 [{n:"nar",t:"塔婷用视讯教最小的弟妹做数学作业，然后转头向你求救"},{n:"tabtim",f:"flustered",l:"casual",t:"我很会踢，可是不会分数，帮帮我"}]];
RG_HEART.tabtim={
 40:G=>[{n:"nar",t:"塔婷的手机跳出碧哥的讯息，是他自己最近一场的比赛影片"},
  {n:"tabtim",f:"surprised",l:"casual",t:"碧哥问“第二回合我左边哪里有空当，帮我看看”……碧哥请塔婷帮他看比赛！从来没有过"},
  {n:"tabtim",f:"flustered",l:"casual",t:"经理，我该怎么回啊，老实说的话，碧哥会生气吗",choice:[
   {t:"“老实说吧，他问你是因为相信你的本事”",fx:G2=>add(G2,"tabtim","bond",5),then:[{n:"nar",t:"塔婷打了三个屏幕那么长，一个字都没删就送出"},{n:"tabtim",f:"happy",l:"casual",t:"碧哥只回了一句：“嗯，没错”……哈哈，就一句，不过塔婷要截图留一辈子"}]},
   {t:"“一起看吧，我帮你整理”",fx:G2=>add(G2,"tabtim","bond",4),then:[{n:"tabtim",f:"happy",l:"casual",t:"经理讲得比我客气多了，碧哥应该不会生气……不过最后一句让我自己加：“哥，你踢的比打的准哦”"}]}]}],
 55:G=>[{n:"nar",t:"凌晨一点，塔婷的手机响个不停，屏幕上的名字是“宁哥”"},
  {n:"tabtim",f:"sad",l:"casual",t:"宁哥喝醉了……他说在那伽联赛练拳没有人叫名字，都叫号码，训练室冷得像手术室"},
  {n:"tabtim",f:"sad",l:"casual",t:"宁哥说“别告诉爸”……这辈子一直瞧不起我的人，凌晨一点打给我",choice:[
   {t:"“告诉宁哥，这间拳馆永远有空房”",fx:G2=>{add(G2,"tabtim","bond",5);G2.region.nilDoor=1;},then:[{n:"tabtim",f:"flustered",l:"casual",t:"……我传了，宁哥已读没回，可是也没有封锁我，我觉得那就是宁哥的回答"}]},
   {t:"坐在旁边，直到她挂电话",fx:G2=>add(G2,"tabtim","bond",4),then:[{n:"tabtim",f:"sad",l:"casual",t:"谢谢你什么都没问……今晚我不想当冠军，只想当个妹妹"}]}]}],
 70:G=>[{n:"nar",t:"一个从呵叻寄来的包裹到了拳馆，里面是一条丝绸，整条都排着小小的橘猫"},
  {n:"tabtim",f:"flustered",l:"casual",t:"妈妈织了“橘猫”花纹给经理哦！……不是我拜托妈妈的，是妈妈自己要做的！"},
  {n:"tabtim",f:"happy",l:"casual",t:"知道为什么亲近的人都叫我橘猫吗……小时候我养过一只橘猫，小小一只，却追着整条巷子的狗跑，爸爸说我跟它一模一样"},
  {n:"tabtim",f:"flustered",l:"casual",t:"能叫我橘猫的只有家里人……经理想叫的话，也可以哦",choice:[
   {t:"立刻叫她“橘猫”",fx:G2=>add(G2,"tabtim","bond",5),then:[{n:"tabtim",f:"flustered",l:"casual",t:"……从经理嘴里听到，跟爸爸叫的时候完全不一样，心跳得更快"}]},
   {t:"立刻把那条丝绸披上",fx:G2=>add(G2,"tabtim","bond",4),then:[{n:"tabtim",f:"happy",l:"casual",t:"好适合！拍照传给妈妈，妈妈一定会跟全村炫耀"}]}]}]};
RG_LOVE2.tabtim={
 2:G=>[{n:"nar",t:"拳馆每天的训练直播，塔婷把镜头抢过去自己拿"},
  {n:"tabtim",f:"happy",l:"casual",t:"粉丝们！塔婷有事要宣布……塔婷有对象了！就是后面扶着沙袋的那一位！"},
  {n:"nar",t:"留言多到程序卡住，拳馆的女孩们同时转头看过来",choice:[
   {t:"对镜头挥手",fx:G2=>add(G2,"tabtim","bond",5),then:[{n:"tabtim",f:"happy",l:"casual",t:"看到没！我的对象跟我一样有胆量！"}]},
   {t:"用沙袋挡住脸",fx:G2=>add(G2,"tabtim","bond",3),then:[{n:"tabtim",f:"pout",l:"casual",t:"害羞什么啦！……好啦好啦，没先问你，塔婷道歉，不过不后悔哦"}]}]}],
 8:G=>[{n:"nar",bg:"home_tabtim",t:"塔婷村里的火箭节，她凌晨五点就带你搭长途巴士过去"},
  {n:"tabtim",f:"happy",l:"casual",t:"今年我跟经理一起点同一支火箭！爸爸特地为我们两个做的！"},
  {n:"nar",t:"火箭笔直冲上去，消失在云里，整片田野响起欢呼"},
  {n:"tabtim",f:"flustered",l:"casual",t:"火箭升得这么直，听说雨水会好，稻子会丰收……还有，一起点火的人会长长久久在一起哦，不是我自己编的！",choice:[
   {t:"“那明年再来一起点”",fx:G2=>add(G2,"tabtim","bond",5),then:[{n:"tabtim",f:"happy",l:"casual",t:"说好了哦！我叫爸爸做更大支的！"}]},
   {t:"逗她说一定是自己编的",fx:G2=>add(G2,"tabtim","bond",3),then:[{n:"tabtim",f:"pout",l:"casual",t:"……好啦，一半是编的，不过希望成真的那一半是真的"}]}]}],
 16:G=>[{n:"nar",bg:"home_tabtim",t:"泼水节回披迈老家，全家围坐在芒果树下吃饭，塔婷的爸爸坐在主位"},
  {n:"npc",who:"塔婷的爸爸",t:"我女儿踢人很重哦，以前还把她哥踢哭过，你小心点"},
  {n:"tabtim",f:"flustered",l:"casual",t:"爸！那时候我才八岁！",choice:[
   {t:"“一直很小心，不过被踢也心甘情愿”",fx:G2=>add(G2,"tabtim","bond",4),then:[{n:"npc",who:"塔婷的爸爸",img:"tabtim_dad_laugh",t:"哈哈哈！可以，可以，继续吃"}]},
   {t:"“多亏她的踢击，拳馆才拿到奖杯”",fx:G2=>add(G2,"tabtim","bond",5),then:[{n:"npc",who:"塔婷的爸爸",t:"……嗯，每场直播我都看，还是那副踢法，不过踢得真漂亮"},{n:"tabtim",f:"sad",l:"casual",t:"爸爸每场都看……你从来没跟我说过"}]}]},
  {n:"tabtim",f:"happy",l:"casual",t:"谢谢你来我家……我们家一整天都很吵，经理从现在就要习惯哦"}]};
/* ---- อลิเซีย ---- */
RG_HANG2.alicia=[
 [{n:"nar",t:"放假日，梅贝尔和米妮带着一颗篮球和一辆脚踏车出现在拳馆"},
  {n:"npc",who:"米妮",t:"Sportygal 来看朋友的新家啦！经理，要不要二对二斗牛？我和梅贝尔一队，你跟艾丽西亚一队"},
  {n:"alicia",f:"flustered",l:"casual",t:"Don't. 米妮已经在三个人头上灌过篮了……不过你要上场的话，我不会让任何人在你头上灌",choice:[
   {t:"打到没力为止",b:5,then:[{n:"nar",t:"以二十比四落败，那四分全是艾丽西亚拿的，每次进球都回头跟你击掌"},{n:"npc",who:"梅贝尔",t:"从来没看过艾丽西亚跟谁击掌耶～"}]},
   {t:"当裁判，偷偷偏袒艾丽西亚",b:4,then:[{n:"npc",who:"米妮",t:"哪里犯规了！明显偏心！"},{n:"alicia",f:"happy",l:"casual",t:"Referee's call is final. 对吧，经理"}]}]}],
 [{n:"nar",t:"厨房飘出焦味，艾丽西亚拿着平底锅站着，阿丹姨在旁边扶着额头"},
  {n:"alicia",f:"pout",l:"casual",t:"咖喱面比饶舌段落还难……我想亲手做一次给你吃，不是叫外送"},
  {n:"nar",t:"第一碗咖喱面咸到要加半碗水",choice:[
   {t:"整碗吃完",b:5,then:[{n:"alicia",f:"flustered",l:"casual",t:"……你真的吃完了？Liar. 不过是我遇过最可爱的 liar"}]},
   {t:"一起做第二碗",b:4,then:[{n:"alicia",f:"happy",l:"casual",t:"第二碗好吃多了，阿丹姨也点头了！……因为你把盐换成了糖，我看到了哦"}]}]}]];
RG_AGAIN.alicia=[
 [{n:"nar",t:"粉丝见面会前，艾丽西亚递来两件衣服让你选"},{n:"alicia",f:"flustered",l:"casual",t:"不是想听你的意见啦，只是……哪一件"}],
 [{n:"nar",t:"艾丽西亚坐着看留言，最近大家问的几乎都是她的重拳"},{n:"alicia",f:"happy",l:"casual",t:"他们问的是拳，不是脸了……这一天我等了好久"}],
 [{n:"nar",t:"艾丽西亚打了整整一小时沙袋，手机盖着放在远处"},{n:"alicia",f:"happy",l:"casual",t:"这一小时只有你在看。That's enough."}]];
RG_HEART.alicia={
 40:G=>[{n:"nar",t:"艾丽西亚把平板丢在桌上，屏幕上是 Sportygal 巡演行程，十二座城市"},
  {n:"alicia",f:"sad",l:"casual",t:"唱片公司要我去巡演三个月，刚好撞上赛季……去了就错过比赛，不去，梅贝尔和米妮也没得巡演"},
  {n:"alicia",f:"sad",l:"casual",t:"两个都是我的梦想，没有哪个是勉强做的工作……为什么一定要选",choice:[
   {t:"“去谈，把巡演缩短，再把比赛排在巡演之间”",fx:G2=>add(G2,"alicia","bond",5),then:[{n:"alicia",f:"happy",l:"casual",t:"……两个月，六座城市，在沿途的拳场打，我现在就打给唱片公司。You're a genius. 别得意"}]},
   {t:"“自己决定之前，先问问梅贝尔和米妮”",fx:G2=>add(G2,"alicia","bond",4),then:[{n:"nar",t:"十分钟后，Sportygal 群组同时跳出两则讯息：“去打吧，我们等你”"},{n:"alicia",f:"sad",l:"casual",t:"……她们愿意等我，那我就不会让她们等太久"}]}]}],
 55:G=>[{n:"nar",t:"深夜的录影分析室，艾丽西亚和琳各坐一角，已经吵了半小时"},
  {n:"rin",f:"happy",l:"casual",t:"数据说，这个对手后退两步后会出左拳，百分之七十三"},
  {n:"alicia",f:"pout",l:"casual",t:"而眼睛告诉我，她一发现我们看穿了就会改变战术，人不是数字，Rin"},
  {n:"nar",t:"两个人同时转头看经理",choice:[
   {t:"“两个都用，琳读战术，艾丽西亚读人”",fx:G2=>{add(G2,"alicia","bond",4);add(G2,"rin","bond",3);},then:[{n:"rin",f:"happy",l:"casual",t:"……这个答案在统计上非常显著"},{n:"alicia",f:"happy",l:"casual",t:"一间拳馆有两个华富里人，下一个对手惨了。Rin, high five?"}]},
   {t:"“你们俩互相打靶，看谁读得懂谁”",fx:G2=>{add(G2,"alicia","bond",5);add(G2,"rin","bond",2);},then:[{n:"nar",t:"打了三回合，每回合都平手，两个人坐在擂台地板上喘着气大笑"},{n:"alicia",f:"happy",l:"casual",t:"……你比我想的厉害，Rin，我只说一次"}]}]}],
 70:G=>[{n:"nar",t:"晚上十点的拳馆天台，艾丽西亚抱着一把从没见她弹过的木吉他"},
  {n:"alicia",f:"flustered",l:"casual",t:"我唱过的歌全是唱片公司写的……这首是我自己写的，还没写完，也没当面唱给谁听过，没有镜头，没有直播"},
  {n:"nar",t:"一首短短的歌，声音很轻，副歌唱的是一个不透过屏幕看她的人"},
  {n:"alicia",f:"flustered",l:"casual",t:"……唱完了，什么都不说也可以，不，我想听你说，可是要好好说哦",choice:[
   {t:"“再唱一次给我听”",fx:G2=>add(G2,"alicia","bond",5),then:[{n:"alicia",f:"happy",l:"casual",t:"……Encore 吗？就算只有一个观众喊 encore，我也唱，这次声音不会抖了"}]},
   {t:"“这首歌不用发行，留在这里就好”",fx:G2=>add(G2,"alicia","bond",4),then:[{n:"alicia",f:"happy",l:"casual",t:"留在这座天台……Deal. 这是第一首我自己决定不给任何人听的歌"}]}]}]};
RG_LOVE2.alicia={
 2:G=>[{n:"nar",t:"艾丽西亚的新贴文第一个小时就超过一百万个爱心，照片里是两杯咖啡，还有另一个人握着杯把的手"},
  {n:"alicia",f:"flustered",l:"casual",t:"没有放你的脸，只有手……文案只写了 \"I choose.\"，让大家自己猜"},
  {n:"nar",t:"梅贝尔在底下留了三十个爱心，米妮留言说“这只手好眼熟哦”",choice:[
   {t:"“这只手乐意每篇贴文都入镜”",fx:G2=>add(G2,"alicia","bond",5),then:[{n:"alicia",f:"happy",l:"casual",t:"……记住你说的话，因为我每篇都会来收"}]},
   {t:"“那张咖啡的照片，不准删哦”",fx:G2=>add(G2,"alicia","bond",4),then:[{n:"alicia",f:"pout",l:"casual",t:"本来就不会删，还置顶了。Obviously."}]}]}],
 8:G=>[{n:"nar",t:"Sportygal 的曼谷演唱会，最后一首歌之前，艾丽西亚要求一个人在台上说几句"},
  {n:"alicia",f:"flustered",l:"casual",t:"这首歌不在歌单里……是我自己写的，写给在清迈的某个人，今天那个人就站在后台"},
  {n:"npc",who:"米妮",t:"就在这里！就是这一位！"},{n:"npc",who:"梅贝尔",t:"米妮！不要指！"},
  {n:"alicia",f:"happy",l:"casual",t:"……我不会指，没人看得到脸，也不是内容素材，我只是想让你跟上万人一起听见",choice:[
   {t:"一动也不动地听完整首歌",fx:G2=>add(G2,"alicia","bond",5),then:[{n:"alicia",f:"happy",l:"casual",t:"看到你整首歌都站着没动……明明台下上万人，我真的只唱给一个人听"}]},
   {t:"举起米妮塞过来的荧光棒",fx:G2=>add(G2,"alicia","bond",4),then:[{n:"alicia",f:"flustered",l:"casual",t:"还是我的应援色……谁教你跟着节奏挥的，是米妮吧"}]}]}],
 16:G=>[{n:"nar",bg:"home_alicia",t:"艾丽西亚的妈妈请你去曼谷的公寓吃晚饭，房子是赞助商付的，可是今天每道菜都是妈妈亲手做的"},
  {n:"npc",who:"艾丽西亚的妈妈",img:"alicia_mom_soft",t:"我隔着屏幕看女儿看了十年，今天第一次看到她笑的时候没有找镜头"},
  {n:"alicia",f:"flustered",l:"casual",t:"Mum! 怎么可以当着人家的面说这种话",choice:[
   {t:"“她在拳馆每天都这样笑”",fx:G2=>add(G2,"alicia","bond",5),then:[{n:"npc",who:"艾丽西亚的妈妈",img:"alicia_mom_soft",t:"那我就把女儿继续放在你们拳馆了"},{n:"alicia",f:"sad",l:"casual",t:"……Mum 从来没有把我托付给谁过，连唱片公司都没有"}]},
   {t:"“谢谢您让她自己选择道路”",fx:G2=>add(G2,"alicia","bond",4),then:[{n:"npc",who:"艾丽西亚的妈妈",t:"不是我让的，她一直都是自己选，妈妈只是站在旁边看"}]}]},
  {n:"alicia",f:"happy",l:"casual",t:"……今晚不是内容素材，不过我会自己把一切都记住，不用录"}]};
/* ---- ชบา ---- */
RG_HANG2.chaba=[
 [{n:"nar",t:"放假日，查芭在城外水库租了一艘小帆船，下午的风吹得刚好"},
  {n:"chaba",f:"happy",l:"casual",t:"……不是海，不过风是真的，拿着这条绳子，我说拉就拉"},
  {n:"nar",t:"船往一边倾，查芭想都不想就把身体往另一边压",choice:[
   {t:"跟着她的节奏拉绳",b:5,then:[{n:"chaba",f:"happy",l:"casual",t:"……不错，手很稳，风喜欢手稳的人"}]},
   {t:"让她一个人掌舵，坐着看",b:4,then:[{n:"chaba",f:"flustered",l:"casual",t:"看什么……看船，还是看我"}]}]}],
 [{n:"nar",t:"拳馆厨房比平常还热，查芭和茉莉各用一个石臼捣鱼肠咖喱酱"},
  {n:"mali",f:"happy",l:"casual",t:"查芭姐捣得比茉莉大力好多～经理来尝尝嘛，是我们家乡那种辣哦"},
  {n:"chaba",f:"happy",l:"casual",t:"……辣，小心",choice:[
   {t:"尝一大口",b:4,then:[{n:"nar",t:"三秒后，你说不出话来，查芭递来一杯水，嘴角微微动了一下"},{n:"mali",f:"happy",l:"casual",t:"查芭姐笑了！茉莉看到了哦！"}]},
   {t:"尝一点点，用南部话说好吃",b:5,then:[{n:"chaba",f:"flustered",l:"casual",t:"……南部话，谁教的"},{n:"mali",f:"happy",l:"casual",t:"是茉莉哦～"}]}]}]];
RG_AGAIN.chaba=[
 [{n:"nar",t:"查芭静静坐着，帮全馆的拳套一双一双上油"},{n:"chaba",f:"happy",l:"casual",t:"……这双是经理的，靶子，也会上"}],
 [{n:"nar",t:"那只流浪猫坐在查芭房门口等，她倒了饲料，在旁边坐下"},{n:"chaba",f:"happy",l:"casual",t:"……它记得时间，跟经理一样"}],
 [{n:"nar",t:"下了一整个下午的大雨，查芭坐在宿舍阳台看雨，旁边留了一个位子"},{n:"chaba",f:"happy",l:"casual",t:"……坐，这种雨，不用说话"}]];
RG_HEART.chaba={
 40:G=>[{n:"nar",t:"查芭练到一半停下来，盯着手机，一分钟没动"},
  {n:"nar",t:"普吉传来的影片，她哥哥撑着两支拐杖，从轮椅走出了三步"},
  {n:"chaba",f:"sad",l:"casual",t:"……三步，医生说永远不可能的"},
  {n:"nar",t:"眼泪流了下来，查芭的脸却还是跟平常一样没有表情",choice:[
   {t:"站在旁边，什么都不说",fx:G2=>add(G2,"chaba","bond",5),then:[{n:"chaba",f:"sad",l:"casual",t:"……谢谢，没说话"}]},
   {t:"“现在就打给你哥哥”",fx:G2=>add(G2,"chaba","bond",4),then:[{n:"npc",who:"查芭的哥哥",img:"chaba_bro_stand",t:"查芭！看到没，三步！下个月哥要自己走去看你打拳！"},{n:"chaba",f:"happy",l:"casual",t:"……来啊，我赢给你看"}]}]}],
 55:G=>[{n:"nar",t:"查芭坐在宿舍阳台，一寸一寸检查帆绳，一条接一条"},
  {n:"chaba",f:"sad",l:"casual",t:rgHSeen(G,"chaba",30)?"……跟经理讲了帆绳的事之后，我每晚都检查每一条，不让任何一条再断":"……翻船那天，那条帆绳已经旧了，我傍晚看到了，可是没跟任何人说，那天晚上绳子断了，哥哥就掉进海里"},
  {n:"chaba",f:"sad",l:"casual",t:(rgHSeen(G,"chaba",30)?"除了经理，没有人知道 ":"没有人知道 ")+"妈妈不知道，哥哥也不知道……从那天起我就怕海，可是还在开帆船，因为要是不开，就像认输了",choice:[
   {t:"“你每年都出海，是因为你最勇敢，不是因为你有错”",fx:G2=>add(G2,"chaba","bond",5),then:[{n:"chaba",f:"sad",l:"casual",t:"……好长，经理每次都讲很长，不过这次，可以听"}]},
   {t:"请她教怎么看快断的绳子",fx:G2=>add(G2,"chaba","bond",5),then:[{n:"nar",t:"查芭握着你的手，沿着绳子一寸一寸摸过去，每个起毛的地方都指得出来，一个不漏"},{n:"chaba",f:"happy",l:"casual",t:"……对了，每一处都对，这只手，出海时我会记得"}]}]}],
 70:G=>[{n:"nar",t:"天还没亮，经理房门底下塞着一个信封，字又大又歪"},
  {n:"nar",t:"“查芭写过几十封没寄的信，这封寄”……里面只有三行"},
  {n:"nar",t:"“这里，好 / 经理，好 / 想待很久很久”",choice:[
   {t:"也回三行，塞进她的门缝",fx:G2=>add(G2,"chaba","bond",5),then:[{n:"nar",t:"那天上午，查芭红着两只耳朵走过"},{n:"chaba",f:"flustered",l:"casual",t:"……看了，三行，一样，公平"}]},
   {t:"去敲她的门，用嘴回答",fx:G2=>add(G2,"chaba","bond",4),then:[{n:"chaba",f:"flustered",l:"casual",t:"……信是用来看的，不是用来说的，回去写……好吧，听到了"}]}]}]};
RG_LOVE2.chaba={
 2:G=>[{n:"nar",t:"拳馆晚餐，查芭走过来坐在经理旁边，把手放在桌上，盖住你的手"},
  {n:"mali",f:"surprised",l:"casual",t:"查芭姐！在大家面前吗～！"},
  {n:"chaba",f:"happy",l:"casual",t:"……怎样，没有要藏",choice:[
   {t:"回握她的手，直到吃完饭",fx:G2=>add(G2,"chaba","bond",5),then:[{n:"chaba",f:"flustered",l:"casual",t:"……一只手吃饭很难，不过不放"}]},
   {t:"用另一只手帮她夹咸蛋",fx:G2=>add(G2,"chaba","bond",4),then:[{n:"chaba",f:"happy",l:"casual",t:"……猜也咸蛋，你知道啊"},{n:"mali",f:"happy",l:"casual",t:"是茉莉说的哦～"}]}]}],
 8:G=>[{n:"nar",t:"连假，查芭带你回普吉，跟她爸爸一起搭夜间钓小管的船，绿灯把海面照出一大圈"},
  {n:"npc",who:"查芭的爸爸",t:"我女儿从没带人上船过，你是第一个"},
  {n:"chaba",f:"flustered",l:"casual",t:"……爸，话太多",choice:[
   {t:"整晚帮忙拉网",fx:G2=>add(G2,"chaba","bond",5),then:[{n:"npc",who:"查芭的爸爸",t:"手不错，明年再来"},{n:"chaba",f:"happy",l:"casual",t:"……爸邀你了，爸从来不邀人的"}]},
   {t:"跟查芭坐在船尾，看其他船的灯",fx:G2=>add(G2,"chaba","bond",4),then:[{n:"chaba",f:"happy",l:"casual",t:"……小时候我以为那些灯是流星，现在也还这样想"}]}]}],
 16:G=>[{n:"nar",bg:"home_chaba",t:"猜也的拉佛船节，查芭带经理和茉莉一起回老家，她哥哥跟着佛船队伍走了一整个上午"},
  {n:"npc",who:"查芭的哥哥",t:"查芭最近常常笑哦……谢谢你让我妹妹笑得出来"},
  {n:"chaba",f:"flustered",l:"casual",t:"……没有笑，太阳大而已",choice:[
   {t:"“最近每天太阳都很大呢”",fx:G2=>add(G2,"chaba","bond",5),then:[{n:"chaba",f:"happy",l:"casual",t:"……嗯，每天，因为旁边有人站着"}]},
   {t:"邀哥哥一起走到队伍终点",fx:G2=>add(G2,"chaba","bond",4),then:[{n:"npc",who:"查芭的哥哥",img:"chaba_bro_stand",t:"走到终点了！明年哥要用跑的！"},{n:"chaba",f:"sad",l:"casual",t:"……我会看，每年拉佛船节，一次不缺"}]}]}]};

/* v1.91.135 (Man): champions in the camp have birthdays like the heroines (Baibua 12 Nov · Tabtim 14 Apr · Alicia 15 Dec — v1.91.276 (Man): her own day, was 1 Jan with Ploy · Chaba 5 Oct) */
const RG_BDAY={
 baibua:{dm:[12,10],bg:"camp",y1:[{n:"nar",t:"拜布的生日刚好是天灯节，全馆一起在码头折了一大堆天灯"},{n:"baibua",f:"flustered",l:"casual",t:"每年都是我跟爸妈一起放天灯……今年跟全馆一起放，比哪一年都亮"}],
  y2:[{n:"nar",t:"又是一年天灯节，卡蒂偷偷在每一盏天灯上写了拜布的名字"},{n:"baibua",f:"happy",l:"casual",t:"我的名字飘得满天都是……害羞死了"}],
  gift:"……给我的吗，我会收在那块提花布旁边",party:"诗里猜拳馆同时放起二十盏天灯，拜布站在码头中央微笑，直到最后一盏消失在天边",wish:"谢谢……听到经理祝福我就够了"},
 tabtim:{dm:[14,3],bg:"camp",y1:[{n:"nar",t:"塔婷的生日在泼水节，就在卡蒂生日隔天，所以拳馆连湿两天"},{n:"tabtim",f:"happy",l:"casual",t:"我的生日一定要比卡蒂的好玩！放莫兰！谁不跳就泼谁！"}],
  y2:[{n:"nar",t:"又到泼水节，塔婷的弟弟妹妹们搭长途巴士来拳馆，给姐姐生日惊喜"},{n:"tabtim",f:"sad",l:"casual",t:"全都来了……谁叫你们来的！呜，我没有哭，是泼水节的水跑进眼睛"}],
  gift:"真的是给我的！？太开心了！我会每天用的！",party:"莫兰响到凌晨两点，塔婷边跳边把全馆的人一个个拉起来",wish:"这样就够了……经理记得我的生日，我就很开心了"},
 alicia:{dm:[15,11],bg:"camp",y1:[{n:"nar",t:"12 月 15 日，艾丽西亚的生日，正是华富里向日葵田盛开的时候，一早就有粉丝寄来三箱包裹，每一箱都有向日葵"},{n:"alicia",f:"flustered",l:"casual",t:"今年不做生日直播……我想跟拳馆的人庆祝，就这样，不要摆出那种表情"},{n:"npc",who:"敏",img:"mint_flustered",t:"我、我已经在拳馆门口挡住镜头了！今天谁都不准拍"}],
  y2:[{n:"nar",t:"又到了艾丽西亚的生日，她请全馆一起在天亮前坐车去看华富里的向日葵田，一台相机都没带"},{n:"alicia",f:"happy",l:"casual",t:"每年我都为粉丝跟向日葵拍照，今年只想跟你们静静地看"}],
  gift:"……You remembered. 十五号，没有人提醒你",party:"拳馆的训练场摆满向日葵，梅贝尔和米妮打视讯来，用和声唱生日歌",wish:"谢谢……不需要更多了"},
 chaba:{dm:[5,9],bg:"camp",y1:[{n:"nar",t:"10 月 5 日早上，查芭照常训练，没告诉任何人今天是什么日子"},{n:"mali",f:"happy",l:"casual",t:"（小声）今天是查芭姐的生日哦～茉莉从小就记得，姐姐从来没庆祝过"}],
  y2:[{n:"nar",t:"又到了查芭的生日，今年她哥哥从普吉寄来包裹，里面是一串新的贝壳风铃"},{n:"chaba",f:"happy",l:"casual",t:"……哥哥自己做的，花了三个月，挂在房门口"}],
  gift:"……给我的，谢谢，不知道该说什么",party:"全馆唱生日歌，查芭站着不动直到唱完，然后只说了一句“……好吃”，明明蛋糕还没吃",wish:"……嗯，谢谢"}};
if(typeof BDAY_DM!=="undefined"&&typeof EVENTS!=="undefined")for(const id of Object.keys(RG_BDAY)){const B=RG_BDAY[id];BDAY_DM[id]=B.dm;
  if(EVENTS.some(e=>e.id==="bday_"+id))continue;
  EVENTS.push({id:"bday_"+id,annual:true,pri:1,look:"casual",bg:B.bg,when:G=>{const w=bdayWeek(id);return w>0&&G.week>=w&&G.week<=w+1&&!!(G.region&&G.region.joined&&G.region.joined[id])&&inCamp(G,id);},steps:[
    {inject:G=>{const last=G.bday&&G.bday[id],noP=B.alt&&!inCamp(G,"ploy"),Y=last&&last.y<(G.season||1)?(noP?B.alt.y2:B.y2):B.y1.filter(x=>!noP||x.n!=="ploy"),PT=noP?B.alt.party:B.party;return Y.concat([{n:"nar",t:"要为她做什么好？",choice:[
      {t:"用心挑选的礼物（฿800）",fx:G2=>{G2.cash-=800;add(G2,id,"bond",8);(G2.bday=G2.bday||{})[id]={y:G2.season||1,c:0};},then:[{n:id,f:"flustered",l:"casual",t:B.gift}]},
      {t:"全馆一起办派对（฿2,000 · 全员士气 +6）",fx:G2=>{G2.cash-=2000;add(G2,id,"bond",5);R_ALL(G2,f=>{f.morale=Math.min(100,f.morale+6);});(G2.bday=G2.bday||{})[id]={y:G2.season||1,c:1};},then:[{n:"nar",t:PT}]},
      {t:"真心祝福她",fx:G2=>{add(G2,id,"bond",3);(G2.bday=G2.bday||{})[id]={y:G2.season||1,c:2};},then:[{n:id,f:"happy",l:"casual",t:B.wish}]}]}]);}}]});}
/* v1.91.135: the week after she and the manager get together, her partner in the camp says something (only when there is no one else) */
const RG_PAIRSAY={
 baibua:[{n:"kati",f:"happy",l:"casual",t:"拜布和经理……我也替你们高兴！从经理去清迈接拜布那天起，我就知道了"},{n:"baibua",f:"flustered",l:"casual",t:"卡蒂……谢谢你，早上跟你跑步的时候，我不会把经理抢走的"}],
 tabtim:[{n:"ploy",f:"happy",l:"casual",t:"塔婷从上星期起音量又大了两倍，全馆都知道了……你们俩，好好照顾彼此哦"},{n:"tabtim",f:"happy",l:"casual",t:"珀洛伊祝福我了！同样是呵叻人，就是要互相理解嘛！"}],
 alicia:[{n:"rin",f:"happy",l:"casual",t:"我猜错这件事的机率是零，从大城坐船那次我就知道了……恭喜"},{n:"alicia",f:"flustered",l:"casual",t:"……Rin 又猜对了。Annoying. 谢谢"}],
 chaba:[{n:"mali",f:"happy",l:"casual",t:"查芭姐有对象了～！茉莉要打电话跟妈妈说，妈妈一定比谁都高兴"},{n:"chaba",f:"flustered",l:"casual",t:"……不要跟你妈说，她会告诉整个猜也……算了，说也可以"}]};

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
 {n:"nar",bg:"camp_day",show:[{id:"npc:mint_flustered"}],t:"星期二下午，一位薄荷绿头发、穿深蓝西装的女生抓着拳馆围栏站了好久，把厚厚的文件夹抱到纸都皱了"},
 {n:"npc",who:"敏",img:"mint_flustered",t:"不、不好意思！这里是诗里猜拳馆吗，我是敏，Sportygal 的经理……不是艾丽西亚的个人经理哦，我只管团体"},
 {n:"npc",who:"敏",img:"mint_flustered",t:"有件事我没办法一个人告诉艾丽西亚，她信任这间拳馆的经理……所以我来了"},
 {n:"nar",t:"文件夹里的纸掉出来，飘得满空地都是，卡蒂跑去帮忙捡，敏鞠躬道歉了三次"},
 {n:"npc",who:"敏",t:"这是吉先生跟私生饭头头的对话，他把行程、化妆室号码、保全换班时间都传给对方……就是他们闯进后台的那一晚"},
 {n:"npc",who:"敏",t:"还有这张，那伽能量饮料行销部的转帐收据，备注写着“后台爆红影片费”……他出卖了我的朋友"},
 {n:"coach",t:"那晚他要人上传的影片……原来一开始就计划好了"},
 {n:"nar",t:"你打给艾丽西亚，十分钟后她搭计程车到了拳馆，帽子压得低低的，口罩还没拿下来"},
 {n:"alicia",f:"angry",l:"casual",t:"……我自己看"},
 {n:"nar",t:"艾丽西亚把每一页都看完，一句话也没说，拿着纸的手一点都没抖"},
 {n:"nar",t:"一辆银色轿车停在拳馆前，吉先生把手机贴在耳边下了车，跟平常一样笑得很灿烂"},
 {n:"npc",who:"吉先生 私人经纪人",img:"krit",t:"艾丽西亚！找你好久了，那伽有新工作，酬劳两倍，只要在这间拳馆直播练拳一小时——"},
 {n:"nar",show:[{id:"npc:krit"},{id:"npc:mint"}],t:"他的视线停在敏手里的文件夹上"},
 {n:"npc",who:"吉先生 私人经纪人",img:"krit_panic",t:"等等……敏，你怎么拿到我手机里的东西，那是公司资料！"},
 {n:"npc",who:"敏",img:"mint_flustered",t:"是、是你自己传错，传到团体的工作群组的！我只是……没有删"},
 {n:"npc",who:"吉先生 私人经纪人",img:"krit_panic",t:"艾丽西亚，先听我说！那支影片让你多了三十万粉丝，我是为你好——"},
 {n:"alicia",f:"angry",l:"casual",t:"那晚，这间拳馆的人为了帮我挡门流了血，你数的是粉丝，我数的是受伤的人"},
 {n:"nar",t:"全馆的人都转头看经理",choice:[
  {t:"“这间拳馆不欢迎出卖自己人的人”",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"npc",who:"吉先生 私人经纪人",img:"krit_panic",t:"……不过是间乡下拳馆，没资格命令我！"},{n:"coach",t:"就是这间乡下拳馆的孩子替你的歌手受了伤，从哪里进来就从哪里出去"}]},
  {t:"“艾丽西亚，你自己决定”",fx:G2=>rgMeet(G2,"alicia",4),then:[{n:"alicia",f:"happy",l:"casual",t:"……谢谢你让我选，从来没有人让我选过"}]},
  {t:"把手机递给艾丽西亚，让她当着他的面打给唱片公司",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"nar",t:"艾丽西亚打开扩音，拨了唱片公司高层的号码，然后把手机放在吉先生面前的桌上"}]}]},
 {n:"alicia",f:"angry",l:"casual",t:"Mr. Krit, you're fired. 我已经通知唱片公司，个人经理合约今天结束，那伽那笔钱让律师去谈"},
 {n:"npc",who:"吉先生 私人经纪人",img:"krit_panic",t:"你能走多远，没有我，你不过是个会打拳的漂亮小女生——"},
 {n:"alicia",f:"happy",l:"casual",t:"对，我打拳。Goodbye."},
 {n:"nar",show:[{id:"alicia",l:"casual"},{id:"npc:mint"}],t:"银色轿车倒车离开时，擦到了茉莉花的花盆，茉莉抿紧嘴巴忍着不笑出来"},
 {n:"alicia",f:"flustered",l:"casual",t:"敏……对不起，我一直没注意到你都在照顾我们"},
 {n:"alicia",f:"happy",l:"casual",t:"你可以当我的经理吗，不用帮我接很多工作，只要不出卖我就好"},
 {n:"npc",who:"敏",img:"mint",t:"我、我吗！？我每个星期都把咖啡打翻在行程表上耶……"},
 {n:"npc",who:"敏",img:"mint",t:"……不过我不会再让任何人打开你化妆室的门，我保证"},
 {n:"nar",t:"那天晚上，梅贝尔和米妮在群组打视讯来，传了三十个烟火贴图"},
 {n:"npc",who:"米妮",img:"minnie_smirk",t:"看吧，我早说那个眼镜男有鬼，至于敏……升职要请吃涮涮锅哦"},
 {n:"npc",who:"梅贝尔",img:"mabelle_excited",t:"诗里猜拳馆的经理也要来！Sportygal 庆祝就要全员到齐！"},
 {fx:G2=>{G2.region.kritOut=gameWeek(G2);rgMeet(G2,"alicia",2);}}];}

const RG_PROF={
 baibua:{height:"165 厘米",blood:"A",bday:"11 月 12 日（天灯节）",home:"清迈 · 爸爸小拳馆后面的木屋",heritage:"他绍流（与卡蒂同流派）",
  personality:"害羞、端庄、讲话小声，每次用肘反击前都先道歉，可是在擂台上从不后退",likes:["市场后面的隐藏版咖喱面","凌晨的雾","绣提花布"],
  dislikes:["说话时被盯着看","相机","不辣的菜"],hobby:"为重要的人绣提花布，绣得慢，是因为想晚一点绣完",
  story:"自从爸爸膝盖受伤，练拳、洗碗、记帐全一个人来，独自撑起爸爸的小拳馆，直到看见大家互相帮忙的诗里猜拳馆",secret:"第一封合约信里有一句写了又擦掉的话，擦到纸都薄了"},
 tabtim:{height:"168 厘米",blood:"B",bday:"4 月 14 日",home:"呵叻 · 田野中央，爸爸的披迈重拳拳馆",heritage:"呵叻流（与珀洛伊同流派）",
  personality:"什么都直说，嗓门大，爱笑，更爱哭，台下疯疯癫癫，台上每一步都在算",likes:["十根辣椒的凉拌木瓜","现代莫兰","烤鸡配热腾腾的糯米饭"],
  dislikes:["长长的沉默","一个人吃饭","瞧不起乡下小孩的人"],hobby:"没人看的时候一个人在空地中央跳舞（大家都在看）",
  story:"打拳是为了供弟弟读法律系，爸爸是前呵叻重拳冠军，从没来看过她打拳，直到诗里猜拳馆来披迈挑战奖杯那天",secret:"真正开口前，对着镜子练了三个星期的“喜欢你”"},
 alicia:{height:"170 cm",blood:"AB",bday:"12 月 15 日（华富里向日葵盛开时）",home:"曼谷 · 赞助商租的公寓（已搬出）",heritage:"华富里流（与琳同流派）",
  personality:"天真但真诚，只有在镜头前才嘴硬，比她愿意让人看到的更努力，害羞时会夹英文",likes:["泰式宫廷点心","夜晚坐船","五分钟就能读完的合约"],
  dislikes:["“靠脸红的”这句话","写着“永远”的合约","被命令要笑"],hobby:"凌晨两点剪自己的练习影片，但从来没有发过",
  story:"第一场比赛就因为脸红了，所以比谁都练得更勤，想让人记住她的拳，不是脸",secret:"十五岁时自己买的第一副手带还放在包里，虽然已经断了一半"},
 chaba:{height:"160 厘米",blood:"O",bday:"10 月 5 日",home:"生于猜也，茉莉家隔壁 · 长在普吉",heritage:"猜也流（与茉莉同流派）",
  personality:"安静、话少、难捉摸，会一脸正经地搞笑，对所有可爱的东西没抵抗力，撒娇总是让人措手不及",likes:["南部拌饭","流浪猫","夜晚的海"],
  dislikes:["话多的人","拍哥哥的镜头","被问累不累"],hobby:"修没坏的东西",
  story:"哥哥因翻船坐上轮椅，查芭从那晚起代替他打拳，没跟茉莉道别就从猜也搬到普吉",secret:"有 11 封从没寄出、写给茉莉的信，她到现在每一行都记得"}};
const RG_GPREF={baibua:{love:["malai","tea","n_umbrella"],like:["sketch","wrap","khanom","photo"],dislike:["coffee"]},
 tabtim:{love:["sausage","i_pillow","photo"],like:["khanom","stickers","shorts","doll"],dislike:["book"]},
 alicia:{love:["bracelet","c_khon","spa"],like:["tea","sketch","photo","coffee"],dislike:["sausage"]},
 chaba:{love:["doll","s_talung","s_pearl"],like:["khanom","wrap","photo"],dislike:["stickers"]}};
const RG_GLINES={baibua:{love:"……真的是给我的吗，我会好好收着的",like:"谢谢，好可爱哦",ok:"谢谢",dislike:"……我试试看哦"},
 tabtim:{love:"哇！这个就是塔婷想要的！超喜欢！",like:"谢谢！塔婷会每天用",ok:"谢谢啦",dislike:"……这个塔婷读了会想睡耶，不过谢谢"},
 alicia:{love:"……你怎么知道我喜欢，没有高兴哦，只是…… thank you",like:"品味不差，还可以",ok:"谢谢您 ",dislike:"我不太吃太油的东西……不过谢谢"},
 chaba:{love:"……（紧紧抱着，把脸转开）",like:"……喜欢",ok:"谢谢您 ",dislike:"……放那边就好"}};
for(const cid of Object.keys(RG_PROF)){RG_PROF[cid].age=({baibua:22,tabtim:26,alicia:23,chaba:27})[cid]||18+stableHash(cid+"age")%13; /* v1.91.269 (Man): fixed to match how they talk — Kati 21, Ploy 26, Rin 24, Mali 20; Chaba was 13 when she left Chaiya and Mali was 6 */if(typeof PROFILES!=="undefined"&&!PROFILES[cid])PROFILES[cid]=RG_PROF[cid];if(typeof GIFT_PREF!=="undefined"&&!GIFT_PREF[cid])GIFT_PREF[cid]=RG_GPREF[cid];
  if(typeof GIFT_LINES!=="undefined"&&!GIFT_LINES[cid])GIFT_LINES[cid]=RG_GLINES[cid];if(typeof SOUV_LOVE!=="undefined"&&!SOUV_LOVE[cid])SOUV_LOVE[cid]=RG_GPREF[cid].love.filter(g=>GIFTS[g]&&GIFTS[g].souv);}
/* the girl closest to you who notices a champion lover while you are with her */
const RG_TWO={kati:"经理……我听说了，我可以不问，可是我不是不知道哦",mali:"昨晚谁牵着谁的手，茉莉看到了……茉莉不会哭的，不会哭",
 baibua:"……我看到了，我可以不问，可是心里没办法当作不知道",tabtim:"经理……我不笨，我看在眼里，只是不说",alicia:"I'm not blind. ……我只是还没决定要多生气",chaba:"……看到了",
 rin:"你最近不见人影的时间跟行程表对不上，我都记下来了，不需要解释，只是想让你知道我知道",ploy:"……不用说，我已经看出来了",fah:"喂！以为珐是瞎子吗！……不用回答，珐去练拳了"};
Object.assign(REGION,{
  /* v1.91.30 (Man): champions you know show in the Characters tab — before she moves in, her hearts follow your closeness with her */
  bondSync(G){const R=G.region;if(!R)return;for(const cid of Object.values(RG_CID0)){const f=G.F[cid];if(f&&!Number.isFinite(f.age)){delete f.ageAnchorWeek;delete f.age;if(typeof syncFighterAges==="function")syncFighterAges(G);}}for(const r of RG_ORDER){const cid=RG_CID0[r],f=G.F[cid];if(!f||(R.joined&&R.joined[cid]))continue;f.bond=rgBondOf((R.meet||{})[cid]);f.bondX=0;}},
  peopleIds(G){const R=G.region;if(!R)return [];return RG_ORDER.map(r=>RG_CID0[r]).filter(cid=>{const f=G.F[cid];return f&&((R.joined&&R.joined[cid]&&f.camp==="player")||f.met||((R.meet||{})[cid]>0));});},
  campOf(cid){const r=RG_ORDER.find(x=>RG_CID0[x]===cid);return r?{north:"北部冠军",isan:"伊善冠军",central:"中部冠军",south:"南部冠军"}[r]:"";},
  /* her move from her champion days, shown in the skill tab like a signature */
  perkCard(f){const r=f&&RG_ORDER.find(x=>RG_CID0[x]===f.id),R=G.region;if(!r||!R||!R.joined||!R.joined[f.id])return "";const mech=typeof CH_TRAIT_IDS!=="undefined"&&CH_TRAIT_IDS.includes(f.id);if(!mech&&typeof TRAITS!=="undefined"&&TRAITS[f.id])return ""; /* v1.91.45: shown in the hidden-power box now · v1.91.458: champions with their own hidden powers keep the perk as a fixed signature move */const P=RG_CH0[r].perk;
    return `<div class="sigcard on rg-perk"><b>✦ 招牌招式：${esc(P.name)}</b><p class="meta">${esc(P.desc)} · 从担任${esc(RG0[r].name)}冠军时就有 · 每场都有效，不占技能栏</p>${!mech&&typeof traitLvRow==="function"&&G.F[f.id]&&G.F[f.id].camp==="player"?traitLvRow(f,true):""}</div>`;},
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
      rgSay(G,r,`入馆申请：${RG[r].champ}`,RG_JOIN[cid].letter+`

（合约：签约费 ${fmt(RG_JOIN_FEE)} · 工资 ${fmt(RG_JOIN_WAGE)}/周 · 特质：${RG_TRAIT[cid].name} · 转馆后要重新培养：等级 −5，能力略降 · 合约可在“拳馆管理 › 师傅与拳手”查看）`);}},
  joinOk(G,cid){const R=G.region;if(!R.offers||!R.offers.includes(cid)||(R.joined&&R.joined[cid]))return "没有这份合约";if(R.joinPend)return "请先等上一位答应的拳手搬来";{const r=RG_ORDER.find(x=>RG_CID0[x]===cid);if(rgEd(G)>=2&&!(R.nc&&R.nc[r])&&R.champ[r]&&R.champ[r].state!=="won")return "她正在卫冕地区冠军 · 先赢下这次的奖杯";}
    if(this.joinRooms(G)>=dormRooms(G))return `房间已满（${dormRooms(G)} 间） · 请先升级宿舍`;if(G.cash<RG_JOIN_FEE)return `钱不够 · 签约费 ${fmt(RG_JOIN_FEE)}`;return "";},
  joinAccept(G,cid){const why=this.joinOk(G,cid);if(why){toast(why);return;}const R=G.region;G.cash-=RG_JOIN_FEE;R.offers=R.offers.filter(x=>x!==cid);R.joinPend={cid,abs:gameWeek(G)+1};
    G.log=G.log||[];G.log.push(`签约：${G.F[cid]?G.F[cid].name:cid} · 签约费 ${fmt(RG_JOIN_FEE)} · 下周搬来`);toast(`已签约 · ${G.F[cid]?G.F[cid].name:""}下周搬来`);},
  joinApply(G,cid){if(G.region.joined&&G.region.joined[cid])return; /* v1.91.35: never twice */const R=G.region,r=RG_ORDER.find(x=>RG_CID0[x]===cid),f=G.F[cid]||this.champFighter(G,r),pair=G.F[RG_CH[r].pair],now=gameWeek(G);
    f.camp="player";f.canon=true;f.met=true;f.div=(pair&&(pair.div==="A"||pair.div==="B"))?pair.div:"A";
    f.lvl=Math.max(10,(f.rgSkLv||f.lvl||14)-RG_JOIN_LVDROP);for(const k in f.a)f.a[k]=Math.round(Math.min(20,f.a[k])*RG_JOIN_STAT*10)/10;f.vet=0; /* v1.91.45 (Man): she has to be rebuilt — level −5, stats ×0.9, ring craft stays behind */
    f.spv=2;f.xp=0;f.wage=RG_JOIN_WAGE;f.fee=0;f.potential=20;f.fatigue=0;f.injury=0;f.morale=80;f.trust=Math.max(f.trust||0,50);
    f.bond=Math.max(f.bond||0,Math.max(30,rgBondOf(R.meet[cid])));f.joinAbs=now;f.lastTouch=absWeek(G);delete f.rgKey;delete f.rgT;delete f.rgSty;
    G.rank=G.rank||{A:{},B:{}};G.rank[f.div]=G.rank[f.div]||{};if(!G.rank[f.div][f.id])G.rank[f.div][f.id]={pts:0,w:0,l:0,d:0};
    (R.joined=R.joined||{})[cid]=now;this.joinSkills(G);
    /* v1.91.39 (Man): she arrives with her skills already learned along her own line, like a fighter who has been building for years — the player can look and reset */
    this.autoLearn(G,cid);delete f.rgSkLv;if(typeof syncFighterAges==="function")syncFighterAges(G);
    G.log=G.log||[];G.log.push(`${f.name}加入诗里猜拳馆 · Lv.${f.lvl} · 技能点 ${f.sp}`);},
  joinSteps(G,cid){const r=RG_ORDER.find(x=>RG_CID0[x]===cid),J=RG_JOIN[cid],pid=RG_CH[r].pair,pf=G.F[pid],top=typeof rgTopGirl==="function"?rgTopGirl(G):null;
    const S=[...J.leave,{n:"nar",t:"本周，诗里猜拳馆有新成员加入"},...J.arrive];
    if(pf&&pf.camp==="player")S.push({n:pid,f:"happy",l:"casual",t:J.pair},{n:cid,f:"happy",l:"casual",t:J.pairBack});
    else S.push({n:"coach",t:`走廊尽头的房间空着，${RG[r].champ}就住那间，晚饭六点整，迟到就没菜了`});
    if(top&&top.id!==pid)S.push({n:top.id,f:"pout",l:"casual",t:rgJeal(top.id,RG[r].champ)});
    S.push({n:"nar",t:`${RG[r].champ}加入拳馆 · 可在四地区冠军赛画面训练、出赛、相处 · 获得技能点，同流派搭档：${pf?pf.name:"同流派搭档"}`});return S;},
  /* romance: one-love or two-timing, never the harem team */
  isLovC(G,cid){const L=G.region&&G.region.lov;return !!(L&&L[cid]!=null);},
  confDue(G){const R=G.region,J=R.joined||{},now=gameWeek(G);R.confN=R.confN||{};R.confNo=R.confNo||{};
    for(const cid of Object.keys(J)){const f=G.F[cid];if(!f||platonic(G,cid)||leanOf(G,cid)<0||isPact(G,cid)||f.camp!=="player"||this.isLovC(G,cid)||(R.ex&&R.ex[cid]!=null)||isAway(G,cid))continue;
      if((f.bond||0)<75||now-(J[cid]||now)<6||(R.confN[cid]||0)>=3||noCnt(G,cid)>=LOVE_ASK_MAX)continue;if(R.confNo[cid]!=null&&now-R.confNo[cid]<13)continue;return cid;}return null;},
  confSteps(G,cid){const J=RG_JOIN[cid],R=G.region,two=partners(G).length>0||Object.keys(R.lov||{}).some(k=>k!==cid);R.confN[cid]=(R.confN[cid]||0)+1;
    const warn=two?[{n:"nar",t:"你已经有恋人了，答应就会变成脚踏多船……地区冠军不能加入后宫"}]:[];
    return [...J.conf(G),...warn,{n:"nar",t:"她在等你回答",choice:[
      {t:two?"“我也喜欢你”（脚踏多船）":"“我也喜欢你”",fx:G2=>REGION.takeC(G2,cid),then:[{n:cid,f:"happy",l:"casual",t:J.yes(G)}]},
      {t:"“先维持现在这样吧”",fx:G2=>{G2.region.confNo[cid]=gameWeek(G2);add(G2,cid,"trust",3);befriend(G2,cid);},then:[{n:cid,f:"sad",l:"casual",t:J.no}]},...(typeof pactOpt==="function"&&PACT_TURN[cid]?[pactOpt(G,cid)]:[])]}];}, /* v1.91.68: counts toward the one love rule (3 asks → steps back → reaches out once) */
  takeC(G,cid){const R=G.region,now=gameWeek(G);R.lov=R.lov||{};const P=[...partners(G),...Object.keys(R.lov).filter(k=>k!==cid&&G.F[k])];R.lov[cid]=now;if(P.length&&G.mono)delete G.mono;if(R.ex)delete R.ex[cid];const f=G.F[cid];if(f)f.morale=Math.min(100,(f.morale||0)+15);
    if(P.length){const top=P.map(k=>G.F[k]).filter(Boolean).sort((a,b)=>((b.bond||0)+(b.bondX||0))-((a.bond||0)+(a.bondX||0)))[0];if(top)R.twoQ={id:top.id,cid,abs:now+3};}
    G.log=G.log||[];G.log.push(`${f?f.name:cid} 与经理决定交往${P.length?" （脚踏多船）":""}`);},
  breakC(G,cid){const R=G.region,f=G.F[cid];if(!this.isLovC(G,cid))return;delete R.lov[cid];(R.ex=R.ex||{})[cid]=gameWeek(G);if(R.twoQ&&R.twoQ.cid===cid)delete R.twoQ;if(f)add(G,cid,"bond",-35);},
  hangC(G,cid){const f=G.F[cid];if(!f||G.freeUsed||isAway(G,cid))return;if(typeof hospDue==="function"&&hospDue(G,cid)){const st=hospScene(G,cid);save();playScene(st,()=>{save();render();},{bg:"hospital",look:"casual"});return;}const J=RG_JOIN[cid],R=G.region;R.hangI=R.hangI||{};const i=R.hangI[cid]||0,lov=this.isLovC(G,cid);
    R.hangF=R.hangF||{};const H=[...J.hang,...(RG_HANG2[cid]||[])],A=RG_AGAIN[cid]||J.hang;if(R.hangF[cid]==null)R.hangF[cid]=Math.min(Math.ceil(i/(lov?2:1)),J.hang.length);
    let P;if(lov&&i%2===1){const V=typeof RG_LOVE_MORE!=="undefined"&&RG_LOVE_MORE[cid]||[],k=(i-1)/2%(V.length+1);P=k?hangScene(cid,V[k-1],5):J.love;}else if(R.hangF[cid]<H.length)P=H[R.hangF[cid]++];else{R.hangAI=R.hangAI||{};P=A[(R.hangAI[cid]=(R.hangAI[cid]||0)+1)%A.length];}R.hangI[cid]=i+1;G.freeUsed=true;f.hangWk=G.week;
    const S=P.map(x=>x.choice?{...x,choice:x.choice.map(o=>({t:o.t,fx:G2=>{add(G2,cid,"bond",o.b);add(G2,cid,"morale",3);},then:o.then}))}:{...x});
    if(!S.some(x=>x.choice))S.push({fx:G2=>{add(G2,cid,"bond",5);add(G2,cid,"morale",3);}});
    save();playScene(S,()=>{save();render();},{bg:"camp",look:"casual"});},
  /* v1.91.30 (Man): contracts show where every contract shows (camp › trainers & fighters); the champions who moved in live in the Characters tab */
  joinCard(G){const R=G.region;return R&&R.joinPend&&G.F[R.joinPend.cid]?`<section class="px card rg-join"><p class="meta">${rgPx("home")}${esc(G.F[R.joinPend.cid].name)}正在搬来 · 下周到拳馆</p></section>`:"";},
  recruitHTML(G){const R=G.region,offers=(R&&R.offers||[]).filter(cid=>G.F[cid]);if(!offers.length)return "";
    return `<section class="px card recruit rg-recruit"><h3><span class="newb">NEW!</span> 地区冠军想加入拳馆</h3>${offers.map(cid=>{const f=G.F[cid],r=RG_ORDER.find(x=>RG_CID0[x]===cid),T=RG_TRAIT[cid],why=this.joinOk(G,cid);
      return `<div class="rcard"><button class="rface" data-act="fighter" data-id="${cid}" aria-label="查看资料：${esc(f.name)}"><img src="${faceSrc(cid,"happy")}" alt=""></button>
       <div class="rinfo"><b>${esc(f.name)} <small>冠军：${esc(RG[r].name)}</small></b><span class="meta">特质 <b class="goldt">${esc(T.name)}</b> · ${esc(T.desc)}</span><span class="meta">签约费 ${fmt(RG_JOIN_FEE)} · 工资 ${fmt(RG_JOIN_WAGE)}/周 · 房间 ${this.joinRooms(G)}/${dormRooms(G)}</span>${why?`<span class="meta redt">${esc(why)}</span>`:""}</div>
       <div class="rbtns"><button class="btn sm" data-act="fighter" data-id="${cid}">查看资料</button><button class="btn sm gold" data-act="rgjoin" data-v="${cid}" ${why?"disabled":""}>签约</button></div></div>`;}).join("")}
     <p class="meta">刚转馆，身体还没适应 · 抵达时等级 −5，能力略降，要在我们拳馆继续培养（潜能和特质完整保留） · 不回复也可以，合约会一直等着</p></section>`;},
  /* the camp-wide side of each champion's trait, once a week */
  joinPerks(G){const J=(G.region&&G.region.joined)||{},mine=roster(G);
    for(const cid of Object.keys(J)){const f=G.F[cid];if(!f||f.camp!=="player"||isAway(G,cid))continue;
      if(cid==="baibua")for(const x of mine)if(x.id!==cid){const cap=stCap(x);for(const k of ["elbow","counter"])if(x.a[k]<17)x.a[k]=Math.min(cap,Math.round((x.a[k]+.04)*100)/100);} /* she teaches the ones still learning */
      if(cid==="tabtim")for(const x of mine)x.morale=Math.min(100,(x.morale||0)+2);
      if(cid==="alicia"){const v=Math.round((1500+Math.min(G.rep||0,60)*60)/100)*100;G.cash+=v;G.rep=Math.round(((G.rep||0)+.05)*100)/100;G.log=G.log||[];G.log.push(`艾丽西亚直播拳馆训练 · 广告收入 ${fmt(v)}`);}
      if(cid==="chaba")for(const x of mine)if(x.injury>0)x.injury=Math.max(0,x.injury-1);}},

});
if(typeof ACT!=="undefined")Object.assign(ACT,{
  rgjoin:d=>{REGION.joinAccept(G,d.v);save();render();},
  rghang:d=>REGION.hangC(G,d.v),
  rgbreak:d=>{if(!REGION.isLovC(G,d.v))return;UI.modal={type:"rgbreak",cid:d.v};render();},
  rgbreakgo:d=>{const cid=d.v,J=RG_JOIN[cid];UI.modal=null;if(!REGION.isLovC(G,cid))return;REGION.breakC(G,cid);
    playScene([{n:cid,f:"sad",l:"casual",t:J.bye},{n:"nar",t:`${G.F[cid].name}和经理分手了 · 她仍留在拳馆`}],()=>{save();render();},{bg:"camp_night",look:"casual"});},
});
if(typeof XMODAL!=="undefined")XMODAL.rgbreak=m=>({body:`<h2>要跟她分手吗：${esc(G.F[m.cid].name)}</h2><p>亲密度会大幅下降 · 她仍留在拳馆，但不会再告白</p><div class="mfoot"><button class="btn" data-act="closeModal">现在不要</button><button class="btn primary" data-act="rgbreakgo" data-v="${m.cid}">分手</button></div>`,foot:false});
/* ---------- v1.91.34 the Four Regions every 3 years (Man) ----------
   · a new edition opens 3 years after the last one began (the first needs its underground final won), never mid-trip or mid-series
   · province champions are decided by the bots: a 4-woman bracket per province (last edition's holder + 3 challengers), real quick fights — whoever wins holds the belt, each with her own history
   · a regional champion still at her own camp returns stronger; one who moved in to Sirichai is replaced by a new champion (a bracket of the four province runners-up)
   · regional champion data is swapped into the shared tables (RG / RG_CID / champId / RG_CH) per save by rgApply */
const RG_LOOP={wk:156,rest:26,eb:.2,cb:.3,nb:.15,cap:3};
const RG_CH0={...RG_CH};
const RG_FN=["朵伦","珮瓦","宽采","妮鲁蓬","安潘","容娜帕","占彭","布萨芭","兰端","芭凯","木达","通寇","琵昆","嘉珑","丽拉瓦迪","格娇","赛迈","南康","娇达","白黛","玛芭兰","柚子","波攀","占芭","莲雾","帕佳容","蕾莱","巴丽查","本雅","安婵","达拉","拉黛莉","芬法","普颂","怡胡","嘉拉吉","索彤","暖婵"];
const RG_PRE=["索·","席·","鲁·"];
const RG_PL={chiangrai:["清盛","堆东","湄占"],nan:["博县","博格勒","永沙"],uttaradit:["腊黎","他巴","披猜"],lampang:["高卡","节洪","特恩"],
 udon:["衮帕瓦比","班清","农汉"],khonkaen:["普旺","春佩","南蓬"],buriram:["囊隆","巴空猜","南拜玛"],ubon:["披汶","空尖","瓦林"],
 lopburi:["班米","他翁","科桑隆"],suphan:["乌通","双披侬","挽巴玛"],phetchaburi:["七岩","班腊","他扬"],chanthaburi:["他迈","坤隆","廉信"],
 chumphon:["朗双","北南","他赛"],surat:["敦萨","苏梅岛","蓬频"],nakhonsi:["北帕南","童颂","卡侬"],songkhla:["沙廷帕","拉诺","乍那"]};
const RG_FN_EN=["Daoruang", "Praewa", "Khwanjai", "Nilubon", "Amphan", "Rungnapha", "Janpen", "Butsaba", "Lamduan", "Prakai", "Mukda", "Thongkwao", "Phikun", "Kalong", "Leelawadee", "Ketkaew", "Saimai", "Namkhang", "Kaewta", "Baitoey", "Maprang", "Som-o", "Buaphan", "Champa", "Chomphu", "Phakakrong", "Rerai", "Parichat", "Bunga", "Anchan", "Dala", "Ratri", "Fueangfa", "Phutson", "Yihup", "Karaket", "Soithong", "Nuanchan"],RG_PRE_EN=["Sor.","Sit ","Luk "],RG_PL_EN={chiangrai: ["Chiang Saen", "Doi Tung", "Mae Chan"], "nan": ["Pua", "Bo Kluea", "Wiang Sa"], "uttaradit": ["Laplae", "Tha Pla", "Phichai"], "lampang": ["Ko Kha", "Chae Hom", "Thoen"], "udon": ["Kumphawapi", "Ban Chiang", "Nong Han"], "khonkaen": ["Phu Wiang", "Chum Phae", "Nam Phong"], "buriram": ["Nang Rong", "Prakhon Chai", "Lam Plai Mat"], "ubon": ["Phibun", "Khong Chiam", "Warin"], "lopburi": ["Ban Mi", "Tha Wung", "Khok Samrong"], "suphan": ["U Thong", "Song Phi Nong", "Bang Pla Ma"], "phetchaburi": ["Cha-am", "Ban Lat", "Tha Yang"], "chanthaburi": ["Tha Mai", "Khlung", "Laem Sing"], "chumphon": ["Lang Suan", "Pak Nam", "Tha Sae"], "surat": ["Don Sak", "Ko Samui", "Phunphin"], "nakhonsi": ["Pak Phanang", "Thung Song", "Khanom"], "songkhla": ["Sathing Phra", "Ranot", "Chana"]};
const RG_TR=["农家女儿，在谷仓里踢稻谷袋练腿","原本是学校田径队，十六岁转练泰拳","爸爸是庙会拳赛裁判，从懂事起就在看比赛",
 "每晚在拳场前卖丸子，直到拳馆老板邀她上台试试","为了供两个弟妹读书而打拳","前府代表队跆拳道选手，踢得重，但距离还抓不稳",
 "每天早上跑三百级寺庙台阶","白天开车送货，晚上练拳","老一辈拳师的孙女，戴着外公的蒙空上台",
 "首战第一回合就被击倒，之后再也没被击倒过","护理系学生，休学半年来挑战腰带","跟打同量级的双胞胎姐姐一起练",
 "每天直播练拳，固定观众有五十人","被拳馆收留前，靠手机影片学拳","工厂大夜班下班后，早上去练拳","曾是前任地区冠军的陪练"];
const RG_NK={north:["兰纳肘击女王","山中花豹","腊黎双刀"],isan:["伊善踢击风暴","古拉平原女王","重拳金丝"],
 central:["湄南河女王","佛丕之钻","华富里金猴"],south:["安达曼巨浪","南海之鹰","苏梅岛风暴"]};
const RG_NFX={north:{name:"群山之肘",desc:"反击几率提高 4% · 肘威力提高 10%",fx:{ctr:.04,dmg:{elbow:.1}}},isan:{name:"开原之踢",desc:"腿命中 +3% · 腿威力 +8%",fx:{hit:{kick:.03},dmg:{kick:.08}}},
 central:{name:"湄南河之拳",desc:"拳威力 +10% · 内围防守提升",fx:{dmg:{punch:.1},clDef:1}},south:{name:"拍岸之浪",desc:"闪避 +1.5% · 体力恢复快 10%",fx:{evade:.015,regen:.1}}};
/* a returning champion writes again */
const RG_RET={baibua:"经理您好\n\n四地区冠军赛又轮回来了，我还是北部冠军哦\n\n这三年我每天早上练肘，一天都没断过，这次我不会轻易让的\n\n在清迈等您\n— 拜布",
 tabtim:"经理！\n\n塔婷回来啦！伊善的奖杯还在呵叻哦，想要的人自己来拿\n\n这三年我踢倒好多棵香蕉树了，哈哈，来瞧瞧吧\n\n— 塔婷",
 alicia:"致经理\n\n中部的奖杯还是我的，不用惊讶\n\n过去三年我练拳时一次镜头都没开过，这次不是内容素材。Bring your best.\n\n— Alicia",
 chaba:"经理\n\n奖杯还在普吉\n\n练了三年，没停\n\n来吧\n— 查芭"};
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
      letter:`诗里猜拳馆经理 您好

我是${nm}（${RG0[r].name}新冠军），听说贵馆已经集齐四府腰带

前任冠军搬去了贵馆，我想知道她选得对不对

我等着您：${H0.venue}\n— ${nm}`,
      again:`经理

奖杯还在我这里，准备好了就再派拳手来吧

— ${nm}`,wait:`没关系，先把伤养好 — ${nm}`,
      pre:[n=>`${n}……贵馆每一场的录影我都看过，今天没有什么能让我惊讶`,n=>`这一场我换了战术，跟得上就跟吧`,n=>`最后一场，看谁更想要奖杯`],
      win:["谢谢你跟我打，下一场我不会再失误","还没结束","…"],lose:["果然名不虚传","最后一场我不会轻易让的","…"],
      lost:()=>[S("奖杯还在我这里……不过你们拳馆让我得练得更勤了"),{n:"coach",t:"还没结束呢，等下一封挑战信吧"}],
      cup:(G2,J)=>this.genCup(G2,r,J),night:()=>[]};},
  genCup(G2,r,J){const R=G2.region,me=G2.F[R.champ[r].fid],ed=rgEd(G2),n=(R.hall||[]).filter(h=>h.k==="cup"&&h.r===r).length+1,top=typeof rgTopGirl==="function"?rgTopGirl(G2):null;
    const who=this.spk(r,"happy","fight");
    return [{n:"nar",t:`最后一回合铃声响起，裁判举起手来，${me?me.name:""}`},{n:"nar",t:`${RG_TITLE[r]} 第${ed}届 · ${J.w}-${J.l}`},
      {n:"npc",who:"主持人",img:"gala_mc_hype",t:`各位观众！地区之王奖杯，${RG0[r].name} 第${ed}届的得主是…… ${me?me.name:""}，来自诗里猜拳馆！`},
      {...who,t:R.nc&&R.nc[r]?"恭喜，诗里猜拳馆的实力果然名不虚传":"……又输了，不过这次我走得比以前更远，恭喜你们"},
      ...(top?[{n:top.id,f:"happy",l:"fight",t:"太厉害了！我们拳馆又多一座奖杯！"}]:[]),
      {n:"coach",t:`这个地区的奖杯，我们拳馆已经第${n}座了……猜爷爷大概都不敢相信自己的眼睛`}];},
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
  oppName(G,dest){const P=G.region&&G.region.pc&&G.region.pc[dest];return P?rgNm(P,dest):RG_OPP[dest]||"府冠军";},
  mtxt(x){return x.m==="ko"?`提前获胜（回合 ${x.rd})`:"点数胜";},
  histHTML(P,dest,title){const L=[`年龄 ${P.age} 岁 · ${RG_TR[P.tr%RG_TR.length]}`,
      ...P.path.map((x,i)=>`${i?"决赛":"半决赛"}: ${rgNm(x.o,x.o.home||dest)} · ${this.mtxt(x)}`),
      P.reign>1?`成功卫冕 · 第${P.reign}任`:P.prev?`击败前冠军 ${rgNm(P.prev,dest)}`:""].filter(Boolean);
    return `<details class="rg-hist"><summary>${esc(title)}</summary>${L.map(t=>`<p class="meta">${esc(t)}</p>`).join("")}</details>`;},
  /* when the next edition opens (shown once this one is done) */
  nextEdTxt(G){const R=G.region,ed=rgEd(G),done=ed===1?(R.final&&R.final.won?(R.final.wonAbs||gameWeek(G)):null):R.edDone;if(done==null)return "";
    const abs=Math.max((R.startAbs||0)+RG_LOOP.wk,done+RG_LOOP.rest),y=Math.floor((abs-1)/52)+1,w=((abs-1)%52)+1;return ` · 下一届：第${y}年 第${w}周`;},
  loopWeekly(G){const R=G.region,now=gameWeek(G),ed=rgEd(G);
    if(ed===1&&!(R.final&&R.final.won))return;
    const doneAbs=ed===1?(R.final.wonAbs||now):R.edDone;
    if(ed>=2&&(R.cups||[]).length>=4&&!R.edDone){R.edDone=now;G.rep+=2;(R.hall=R.hall||[]).push({k:"ed",ed,season:G.season||1});G.log=G.log||[];G.log.push(`四地区冠军赛 第${ed}届：集齐 4 座奖杯 · 名望 +2`);}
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
    const lines=RG_ORDER.map(r=>{const N=R.nc[r];return N?`${RG0[r].name}: ${rgNm(N,N.home)} "${RG_NK[r][N.nk%3]}" 新冠军（${RG0[r].champ}已转到诗里猜拳馆）`:`${RG0[r].name}: ${RG0[r].champ} 原冠军，变得更强了`;}).join("\n");
    addMail(G,{kind:"letter",tone:"naka",from:"那伽能量饮料",title:`邀请函：四地区冠军赛 第${ed}届`,
      body:`诗里猜拳馆经理 您好

四地区冠军赛 第${ed}届 开幕 · 全部 16 条府腰带都由各府预选赛重新决定，胜者就是等着贵馆的新任府冠军

地区冠军
${lines}

集齐四府腰带，再像以前一样挑战奖杯`});
    G.log=G.log||[];G.log.push(`四地区冠军赛 第${ed}届 开始了`);},
});
if(typeof G!=="undefined"&&G&&G.region)REGION.flush(G);
/* v1.91.60 (Man): the closing ceremony's climax is a real cutscene — the hooded Ladda takes the four regional champions apart one by one on the ring (sprites, specials, effects), then the dialogue picks up */
const RG_SHOW=[
 {cid:"baibua",steps:[[200,"cap","拜布第一个上台，抬肘摆出他绍流架势"],[900,"sp","A","baibua_special","莲开反肘"],[2400,"play","miss","A","elbow"],[2500,"cap","拉达偏头闪开，肘只擦过下巴几毫米"],
   [3100,"sp","B","nl_ladda_sp_superman","毒蛇突袭"],[4500,"play","ko","B","punch"],[4600,"cap","拜布倒在擂台中央，来不及举起防守"]],end:6200},
 {cid:"tabtim",steps:[[200,"cap","塔婷跳过围绳冲进来，不等任何人阻止"],[800,"sp","A","tabtim_special","红宝石飞踢"],[2300,"play","miss","A","kick"],[2400,"cap","拉达在腿完全伸直前就踏进踢击底下"],
   [3000,"sp","B","nl_ladda_sp_headkick","踢后颈"],[4400,"play","ko","B","kick"],[4500,"cap","塔婷在空中翻了一圈，摔倒在擂台角落"]],end:6000},
 {cid:"alicia",steps:[[200,"cap","艾丽西亚举高防守，没有一台相机敢按快门"],[800,"sp","A","alicia_special","公主上勾拳"],[2300,"play","miss","A","punch"],[2700,"play","miss","A","punch"],[3000,"cap","拉达低头躲过每一拳，然后消失在她背后"],
   [3600,"play","takedown","B","punch"],[4500,"play","tap","B","punch"],[4700,"cap","从背后绞住猎物……艾丽西亚五秒内就拍地认输"]],end:6300},
 {cid:"chaba",steps:[[200,"cap","查芭攻了进来，一步都不退"],[700,"play","hit","A","punch"],[1100,"play","hit","A","punch"],[1500,"play","hit","A","elbow"],[1700,"cap","拉达任她打了三拳，退到背贴着围绳……"],
   [2600,"sp","B","nl_ladda_sp_superman","毒蛇突袭"],[3900,"play","takedown","B","punch"],[4400,"play","gnp","B","punch"],[4800,"play","gnp","B","punch"],[5200,"play","ko","B","punch"],[5300,"cap","……然后借着那股力，把查芭拉倒在地"]],end:6800}];
Object.assign(REGION,{
  playClose(done){if(G.region){delete G.region.closeDare;delete G.region.closeFace;}const S=rgClose(G),i=S.findIndex(x=>x&&x.cut==="ladda"),a=i<0?S:S.slice(0,i+1),b=i<0?[]:S.slice(i+1),opt={bg:"closing_ceremony",look:"fight"}; /* v1.91.74 (Man): tense faces — the casual art has no shocked/sad face, the ring gear does */
    playScene(a,()=>{if(i<0){done();return;}this.laddaShow(()=>playScene(b,done,opt));},opt);},
  laddaShow(done){if(typeof document==="undefined"||typeof FS==="undefined"){done();return;}
    const old=document.getElementById("rg-show");if(old)old.remove();
    const el=document.createElement("div");el.id="rg-show";el.className="rg-show";
    el.innerHTML=`<div class="rgs-in"><canvas width="960" height="540"></canvas><div class="rgs-cap"></div><button class="btn sm rgs-skip">跳过场景 ▸</button></div>`;document.body.appendChild(el);
    const cv=el.querySelector("canvas"),cap=el.querySelector(".rgs-cap"),T=[];let fin=false;
    const L={id:"nl_ladda_show",name:"拉达",sprite:"nl_ladda_hood",canon:false,color:"#3ddc84"};
    const end=()=>{if(fin)return;fin=true;T.forEach(clearTimeout);LOOPS.delete&&LOOPS.delete(FS.render);el.remove();FS.cv=null;done();};
    el.querySelector(".rgs-skip").onclick=()=>{AU.sfx&&AU.sfx("ui");end();};
    const champ=cid=>{const f=G.F[cid];return f?{...f,camp:f.camp==="player"?"rival":f.camp}:{id:cid,name:cid,canon:true};};
    ["nl_ladda_sp_superman","nl_ladda_sp_headkick"].forEach(n=>img(n+".webp"));
    let at=300;
    RG_SHOW.forEach((B,bi)=>{const t0=at;
      T.push(setTimeout(()=>{FS.init(cv,"bg_closing_ceremony.webp",champ(B.cid),L);FS.A.x=FS.A.base=330;FS.B.x=FS.B.base=630;if(bi===0){LOOPS.add(FS.render);startLoops();}AU.sfx&&AU.sfx("bell");},t0));
      B.steps.forEach(st=>T.push(setTimeout(()=>{const now=performance.now();
        if(st[1]==="cap")cap.textContent=st[2];
        else if(st[1]==="sp"){FS.special({side:st[2],mv:{img:st[3],noHit:st[2]==="A"}, /* v1.91.63: the champions' specials miss Ladda — no impact burst on her */name:st[4],head:st[2]==="B"?"拉达":RG[RG_ORDER.find(r=>RG_CID0[r]===B.cid)].champ},0,now);AU.sfx&&AU.sfx(st[2]==="B"?"kd":"elbow");}
        else if(st[1]==="play"){FS.play({ev:st[2],side:st[3],w:st[4],crit:true},now);AU.sfx&&AU.sfx(st[2]==="miss"?"miss":st[2]==="ko"?"kd":st[4]||"punch");}},t0+st[0])));
      at+=B.end;});
    T.push(setTimeout(()=>{const now=performance.now();FS.init(cv,"bg_closing_ceremony.webp",champ("chaba"),L);FS.A.ko=true;FS.A.down=now-2000;FS.B.win=true;FS.B.anim="win";FS.B.x=FS.B.base=560;cap.textContent="拉达独自站在擂台中央，黑色帽兜一次都没有滑落";},at));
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
 const AL_BODY1=(G,D)=>[{n:"nar",t:`艾丽西亚跟到了临时训练场，地点在${D.name}，她把镜头架在房间角落，没找任何人聊天`},
  A("pout","影片系列《与诗里猜拳馆走四府》，我要拍给观众看这间拳馆怎么对待女拳手，照实拍，不剪接"),
  {n:"nar",t:"镜头拍了一整个下午，丹师傅一个一个帮忙缠手带，经理坐着记录每位拳手的伤势，没有任何人被要求对镜头笑"},
  A("sad","……没有一个人被要求笑",{choice:[
   {t:"“继续拍吧，什么都不用剪掉”",fx:G2=>rgMeet(G2,"alicia",2),then:[A("flustered","……我说了不剪接，不用再强调")]},
   {t:"递给她一瓶水",fx:G2=>rgMeet(G2,"alicia",1),then:[A("pout","我不是来作客的……不过谢谢")]}]}),
  A("pout","我现在还不下定论，影片的事还没完"),{fx:G2=>{G2.region.alClip=2;}}];
 for(const k of RG.central.prov){const _p=RG_PROV[k];if(!_p)continue;RG_PROV[k]=(G,D)=>{const o=_p(G,D),st=alSt(G);
   if(st===1)o.body=[...AL_BODY1(G,D),o.body[o.body.length-1]];
   else if(st===2)o.body.splice(o.body.length-1,0,A("pout","……别误会，影片的事我还没忘"));return o;};}
 /* the Suphan contract night: she came for Rin, not for you — and isn't ready to watch the full interview yet */
 {const _s=RG_TRIPX.suphan.steps;RG_TRIPX.suphan.steps=G=>{const S=_s(G);if(alSt(G)>=3)return S;
   const at=t=>S.findIndex(x=>x&&x.t===t);let i=at("抱歉这么晚来……可以借一下琳吗，一小时就好");
   if(i>=0){S.splice(i+1,0,A("pout","我不是来找你的，我是来找琳的"));i=at("朋友……已记录");
     if(i>=0)S.splice(i+1,0,{n:"rin",f:"happy",l:"casual",with:"alicia",t:"还有一件事，我有经理访谈的完整档案，十四分钟，如果你想看的话"},A("flustered","……今晚不要，我还没准备好在同一晚错两件事"));}
   else S.push(A("pout","……谢谢，不过影片的事，我还没忘哦"));return S;};}
 /* the backstage night: she won't call a camp she is angry with, so Mabelle does */
 {const X=RG_SIDE.central,_i=X.intro,_a=X.arrive,_n=X.noT;
  X.intro=(G,D)=>alSt(G)>=3?_i(G,D):[{n:"nar",t:"晚上十点，陌生号码传来语音讯息，跳到经理的手机上，背景闹哄哄的"},
   {n:"npc",who:"梅贝尔",t:`是诗里猜拳馆的经理吧！我是 Sportygal 的梅贝尔，今晚有迷你演唱会，地点在${D.name}，有一群私生饭从华富里就一直跟着艾丽西亚`},
   {n:"npc",who:"梅贝尔",t:"艾丽西亚因为那支蠢影片，不肯打给你们拳馆，可是保全只有两个人，所以我自己打了！"}];
  X.noT=G=>alSt(G)>=3?_n(G):[{n:"npc",who:"梅贝尔",t:"……好吧，我自己想办法"}];
  X.arrive=G=>{const S=_a(G);if(alSt(G)<3){const i=S.findIndex(x=>x&&x.n==="alicia"&&/คุณมาจริง ๆ เหรอ$/.test(x.t||""));
    if(i>=0)S[i]={...S[i],t:"我答应过要见粉丝，没答应让人闯进化妆室！……经理？为什么会来，我明明对你们拳馆说过那种话"};}return S;};}
 /* a night out before she knows: not a date, one question */
 {const _d=REGION.dateLines;REGION.dateLines=function(cid,D,dest){if(cid!=="alicia"||alSt(G)>=3)return _d.call(this,cid,D,dest);
   return [{n:"nar",bg:"night_central",t:"艾丽西亚只回了一个字“好”，然后提早十分钟到了店里"},
    A("pout","这不是约会，我只有一个问题"),
    A("sad","如果你真的不是那样想，为什么从来没有出来说过什么",{choice:[
     {t:"“因为我不知道有这支影片，直到你拿给我看”",fx:G2=>rgMeet(G2,"alicia",1),then:[A("flustered","……完全不知道吗"),{n:"nar",t:"艾丽西亚沉默了很久，然后整晚都没再提起影片"}]},
     {t:"“说了你也不会信，所以想让你自己看”",fx:G2=>rgMeet(G2,"alicia",1),then:[A("pout","……我正在看，还没看完")]}]})];};}
 /* the reveal on Krit's day (when the backstage night came first): the same folder holds the editing order */
 {const _k=rgKritSteps;rgKritSteps=function(G){const S=_k(G),at=re=>S.findIndex(x=>x&&typeof x.t==="string"&&re.test(x.t));
   if(alSt(G)<3){let i=at(/^อลิเซียอ่านทุกหน้า/);if(i>=0)S.splice(i+1,0,
      {n:"npc",who:"敏",img:"mint_flustered",t:"还有……最后一页，吉先生跟剪接人员的对话，讲的是这间拳馆经理的访谈影片"},
      {n:"nar",t:"“剪到只剩六秒，签那伽联赛之前，艾丽西亚必须先跟那间拳馆疏远”"},
      A("sad","……害我对这间拳馆生气的那支影片，也是他做的"),A("sad","我用六秒就断定了你，明明这间拳馆的人为了帮我挡门流了血"));
     i=S.findIndex(x=>x&&x.fx&&!x.n&&!x.choice&&S.indexOf(x)===S.length-1);
     S.splice(i<0?S.length:i,0,A("flustered","……经理，影片的事对不起，我会在大家面前把它纠正过来"),
      {n:"nar",t:"那天晚上，艾丽西亚从哈努曼拳馆的训练室开直播，没有环形灯，没有脚本"},
      A("happy","各位，我之前凭一支六秒的影片谈过诗里猜拳馆，是我错了，完整影片贴在这场直播下面……就这样，我回去练拳了"),
      {fx:G2=>{G2.region.alClip=3;}});}
   else if(G.region.alClip===3){const i=at(/^Mr\. Krit, you're fired/);if(i>=0)S.splice(i,0,A("angry","剪影片抹黑这间拳馆还不够，还把我的行程卖掉"));}
   return S;};}
}
/* the reveal on its own: two Central provinces in and the backstage night hasn't come — Mint finds the editing order and the full interview */
function rgClipDue(G){const R=G.region;return !!R&&R.alClip===2&&!R.trip&&rgProvN(G,"central")>=2&&!rgKritDue(G);}
function rgClipSteps(G){const A=rgLine("alicia");return [
 {n:"nar",bg:"camp_day",show:[{id:"npc:mint_flustered"}],t:"星期四傍晚，一位薄荷绿头发的女生躲在拳馆围栏的柱子后面，把平板抱在胸前，一点一点探出头来看"},
 {n:"npc",who:"敏",img:"mint_flustered",t:"不、不好意思！我是敏，Sportygal 的经理，我在团体的云端资料夹里发现了一些东西……跟这间拳馆有关"},
 {n:"npc",who:"敏",img:"mint",t:"这是这间拳馆经理的完整访谈影片，十四分钟，还有这个……是吉先生跟那伽行销部的对话"},
 {n:"nar",t:"对话里的讯息很短：“剪到只剩六秒，签那伽联赛之前，艾丽西亚必须先跟那间拳馆疏远”"},
 {n:"coach",t:"……剪影片让孩子们互相讨厌，就为了卖合约"},
 {n:"nar",t:"你传讯息给艾丽西亚，半小时后她到了拳馆，还穿着训练服，手带也没拆"},
 {n:"nar",show:[{id:"alicia",l:"casual"},{id:"npc:mint"}],t:"艾丽西亚用敏的平板看完整影片，十四分钟都站着没坐下，直到那句她以前只听过一半的话"},
 {n:"nar",t:"“大家常说女拳手能卖是靠脸……根本不是，说这种话的人从来没看过她们练拳”"},
 A("sad","……让我生气的那六秒，原来在一句替我们所有人说话的话里"),
 A("sad","我老是说别人用一张照片就断定我……然后我也对你做了同样的事",{choice:[
  {t:"“没关系，你生气是因为你爱女子泰拳”",fx:G2=>rgMeet(G2,"alicia",3),then:[A("flustered","……不要这么快就对我好，我都还没道歉呢")]},
  {t:"“吉先生的事，接下来怎么办”",fx:G2=>rgMeet(G2,"alicia",2),then:[A("angry","我要先把证据收齐，然后在大家面前处理，不是只在对话里")]}]}),
 A("flustered","对不起，诗里猜拳馆的经理……真的很对不起"),
 {n:"nar",t:"那天晚上，艾丽西亚从哈努曼拳馆的训练室开直播，没有环形灯，没有脚本，没有工作人员"},
 A("happy","各位，几个星期前，我凭一支六秒的影片谈了诗里猜拳馆，是我错了，完整影片贴在这场直播下面"),
 A("happy","如果我希望大家别再用一张照片断定女拳手，我自己也得停止……就这样，我回去练拳了"),
 {n:"nar",t:"直播只有四分钟，转发数比所有有脚本的直播加起来还多"},
 {n:"npc",who:"敏",img:"mint",t:"我、我已经转发三次了……"},
 {fx:G2=>{G2.region.alClip=3;rgMeet(G2,"alicia",2);}}];}

/* Baibua: soft voice, no step back — a Naka crew wants a "poor little camp" sob clip from one of ours */
RG_TRIPX.nan={bg:"rg_north",steps:G=>{const B=rgLine("baibua"),t=rgTopGirl(G),k=rgInT(G,"kati")?"kati":(t&&t.id)||null,who=k?G.F[k].name:"一个小拳馆的孩子";return [
 {n:"nar",t:`回饭店前，难府拳场前的广场上有那伽能量饮料的绿金色摊位，工作人员拿着镜头直直走向${who}`},
 {n:"npc",who:"那伽工作人员",t:"小妹妹，方便做个简短访问吗，讲讲从零打拼的穷拳馆，可以稍微哭一下吗，这类影片点阅很高"},
 ...(k?[{n:k,f:"surprised",l:"casual",t:k==="kati"?"咦……我没有……":"……咦"}]:[]),
 {n:"nar",show:[{id:"baibua",l:"casual"}],t:"还没人来得及回答，拜布就走过来站在中间，个子比工作人员矮半个头"},
 B("flustered","不好意思……真的很不好意思，可是她不愿意，可以先把镜头放下来吗"),
 {n:"npc",who:"那伽工作人员",t:"拜布小姐，那伽是这场大赛的赞助商哦，只要五分钟——"},
 {n:"nar",t:"拜布浅浅一笑，伸手按下镜头侧边的按钮，抽出记忆卡，有礼貌地放在工作人员的手心"},
 B("happy","再说一次不好意思……小拳馆不是穷，只是人少"),
 {n:"nar",t:`工作人员目瞪口呆，拜布双手合十行了个礼，然后牵着${who}若无其事地走回拳馆这边`},
 ...(k==="kati"?[{n:"kati",f:"happy",l:"casual",with:"baibua",t:"拜布……刚刚你超帅的"}]:[]),
 B("flustered","……我的腿到现在还在抖，不要跟别人说哦",{choice:[
  {t:"“个子小小的，却一步也没退呢”",fx:G2=>rgMeet(G2,"baibua",3),then:[B("flustered","……在擂台上我也不退，下来以后才发现自己在怕")]},
  {t:`“谢谢你保护了${who}”`,fx:G2=>{rgMeet(G2,"baibua",2);if(k)add(G2,k,"bond",1);},then:[B("happy","诗里猜拳馆的人都会互相帮忙……今晚就让我当其中一个吧，一晚就好")]}]}),
 {n:"coach",t:"这孩子说话小声，但从来没说错过场合"}];}};

/* Tabtim × Fah: two loud mouths, two kinds of funny — they meet over the hottest dipping sauce in Khon Kaen */
RG_PAIR.khonkaen="fah";
RG_TRIPX.khonkaen={bg:"night_isan",steps:G=>{const T=rgLine("tabtim");return rgInT(G,"fah")?[
 {n:"nar",t:"那晚在孔敬，塔婷拉着全馆去根那空湖边的泰式烤肉锅店，占了店里最长的桌子"},
 T("happy","能吃辣的来这边！塔婷自己捣的沾酱，三十根辣椒！"),
 {n:"fah",f:"happy",l:"casual",t:"三十？珐吃四十根都没问题！拿来！"},
 {n:"nar",t:"十分钟后，两个人眼泪流个不停，可是谁都不肯先放下汤匙"},
 T("happy","哈哈，珐好厉害！跟塔婷比辣比到流眼泪还在顶嘴的人，塔婷就当她是朋友",{with:"fah"}),
 {n:"fah",f:"flustered",l:"casual",with:"tabtim",t:"珐才没有哭！……不过当朋友可以，塔婷姐说话直，珐喜欢直来直往的人"},
 T("happy","我也喜欢嘴硬但心地好的人，哈哈",{choice:[
  {t:"递冰粉红奶给她们俩",fx:G2=>{rgMeet(G2,"tabtim",2);add(G2,"fah","bond",1);},then:[{n:"nar",t:"两个人抢同一杯，然后同时大笑出来，是全店最大声的"}]},
  {t:"“平手啦”",fx:G2=>{rgMeet(G2,"tabtim",1);add(G2,"fah","bond",1);},then:[{n:"fah",f:"pout",l:"casual",t:"怎么可以平手！下次五十根！"},T("happy","来啊！")]}]}),
 {fx:G2=>{G2.flags.ttFah=1;}},{n:"nar",t:"回去前，珐和塔婷交换了电话"}]
 :[{n:"nar",t:"那晚，塔婷带全馆去根那空湖边吃烤肉锅，捣的沾酱辣到没人敢碰"},T("pout","没有人吃辣赢得过塔婷……好寂寞哦"),{fx:G2=>rgMeet(G2,"tabtim",1)}];}};
/* Tabtim's brother Nil sides with the drunk who says women only fight for show — Fah tells him off, Ploy says one line, Tabtim keeps the answer for the ring */
{const X=RG_SIDE.isan,_a=X.arrive;X.arrive=G=>{const S=_a(G),i=S.findIndex(x=>x&&x.n==="tabtim"&&/ยืนหัวเราะตามมัน/.test(x.t||""));if(i<0)return S;
  const fah=rgInT(G,"fah"),ploy=rgInT(G,"ploy"),ex=[];
  if(fah)ex.push({n:"fah",f:"angry",l:"casual",t:"喂！哪有这种哥哥，站在那里跟着瞧不起自己妹妹的人一起笑！珐最讨厌这种男人了！"},
   {n:"npc",who:"宁哥",img:"nil_smirk",t:"哪来的小鬼在叫"},{n:"fah",f:"angry",l:"casual",t:"现在就能上擂台的小鬼！要不要试试！"});
  if(ploy)ex.push({n:"ploy",f:"pout",l:"casual",t:G.flags.ployKorat?"在武里南，有人问我的呵叻拳还正不正宗，那晚帮我拿靶的就是你妹妹……正宗的长什么样，她比谁都清楚":"上擂台打拳的不是姓氏，是站在台上的那个人"});
  if(ex.length)ex.push({n:"tabtim",f:"flustered",l:"casual",t:"……谢谢，不过宁哥的事，塔婷总有一天会自己在擂台上回答"});
  S.splice(i+1,0,...ex);return S;};}

/* Chaba: hard to read, clingy underneath */
RG_DATEP.chaba.push(
 G=>[{n:"nar",bg:"night_south",t:"海边夜市，人挤到肩膀相碰，查芭安静地走在前面，然后头也不回地伸手抓住经理的衣角"},
  {n:"chaba",f:"flustered",l:"casual",t:"……人多，会走散"},{n:"nar",t:"走到夜市尽头，人几乎都散了，查芭还是没有放手"},{n:"chaba",f:"happy",l:"casual",t:"……人还是很多"}],
 G=>[{n:"nar",bg:"night_south",t:"晚上十一点，查芭传来一句：“有空吗”，过了一分钟：“没事”，再过一分钟：“……下来一下”"},
  {n:"nar",t:"查芭坐在饭店门口等，手里拿着两包南部拌饭"},{n:"chaba",f:"flustered",l:"casual",t:"……一个人吃不好吃"}]);
RG_CHAT.chaba.push({id:"cb_cling",x:[
 ["……有空吗",[["有空啊，怎么了",2,"……没事，只是想知道你有没有空"],["有点忙",1,"……嗯，那就这样"],["怎么了",1,"不告诉你"]]],
 ["今天修好了哥哥的手表，没人可以炫耀",[["来炫耀吧",2,"（传来十张照片，全是同一个角度）"],["好厉害",2,"……我知道，可是想听人说"],["那就好",0,"……哦"]]],
 ["我去睡了……没有想继续聊",[["那再聊五分钟",2,"……十分钟也可以"],["真是好梦",1,"……晚安"],["好",0,"…"]]]]});
/* v1.91.275 (story pass): chats that assume something has happened wait for it — Chaba writes about Mali only after the pier,
   Alicia about Rin only after the Suphan night, and Alicia's chats at all only once she knows the clip was cut */
{const g=(c,id,f)=>{const t=(RG_CHAT[c]||[]).find(x=>x.id===id);if(t){const w=t.when;t.when=G=>(!w||w(G))&&f(G);}};
 g("chaba","cb_mali",G=>!!(G.flags&&G.flags.chabaMali));g("alicia","al_rin",G=>!!(G.flags&&G.flags.rinAlicia));
 for(const t of RG_CHAT.alicia)g("alicia",t.id,G=>alSt(G)>=3);}

/* v1.91.277 (story pass 2): Chaba's after-cup letter mentions the eleven letters only once she and Mali have made up ·
   the Suphan contract night speaks of Mr. Krit in the past once he is fired */
{const P=RG_POST.south,P0="经理\n\n跟那伽说了，把用哥哥的事做的广告拿掉\n\n他们拿掉了\n\n哥哥要我谢谢诗里猜拳馆，他说坐轮椅在台边看比赛那天，是翻船以来最好的一天\n\n奖杯在经理那里了，好好照顾\n\n— 查芭";RG_POST.south=G=>(G.flags&&G.flags.chabaMali)?P:P0;}
{const _s=RG_TRIPX.suphan.steps,M=[["这是那伽联赛的合约草案，我的经纪人说非常好，叫我这星期内签，你很会读合约对吧，帮我看看","这是那伽联赛的合约草稿，那伽行销部亲自送到我房里，说条件非常好，要我这星期内签，你很会看合约对吧，帮我看一下"],["……百分之三十，十年，永远，我的经纪人说这是“业界标准”","……百分之三十，十年，永远，吉先生以前说这是“业界标准”"],["是那伽联赛的合约，经纪人叫我这星期内签……你可以帮我把第14.3条念出来吗，我自己读，手会抖","那伽联赛的合约，那伽行销部叫我这星期内签……你可以把第 14.3 条念给我听吗，我看了手会抖"]];
 RG_TRIPX.suphan.steps=G=>{const S=_s(G);if(!rgKritOut(G))return S;return S.map(x=>{if(!x||typeof x.t!=="string")return x;for(const [a,b] of M)if(x.t===a)return {...x,t:b};return x;});};}
/* v1.91.278 (Man): every champion joins with her knot untied — if the player missed Tabtim's or Chaba's key scene on the road,
   a short version plays the night she moves in (never locks the join, never repeats for players who saw the full scene) */
function rgJoinMend(G,cid){const F=G.flags||(G.flags={}),S=[];
  if(cid==="tabtim"){
    if(F.ttJab&&!F.ployKorat&&!F.ttMend&&rgIn(G,"ploy"))S.push(
      {n:"nar",t:"第一晚，塔婷在珀洛伊房门口站了好久，举起手要敲，又放下，反复三次"},
      {n:"tabtim",f:"flustered",l:"casual",with:"ploy",t:"珀洛伊……那天在车上问你的，呵叻拳还正不正宗，塔婷收回，真的问错人了"},
      {n:"ploy",f:"pout",l:"casual",with:"tabtim",t:"……收不回了，都问了"},
      {n:"ploy",f:"happy",l:"casual",with:"tabtim",t:"明天六点来帮我拿靶，你就会知道答案"},
      {n:"nar",t:"隔天早上，全馆被轰隆的拳声吵醒，接着是塔婷的大喊：“正宗的！真的真的是正宗的！”"},
      {fx:G2=>{G2.flags.ttMend=1;add(G2,"ploy","bond",1);}});
    if(!F.ttFah&&rgIn(G,"fah"))S.push(
      {n:"nar",t:"第一顿晚餐，塔婷把凉拌木瓜的石臼放在桌子中央：“三十根辣椒，谁敢？”"},
      {n:"fah",f:"happy",l:"casual",t:"三十？珐吃四十根都没问题！拿来！"},
      {n:"nar",t:"十分钟后，两个人眼泪流个不停，可是谁都不肯先放下汤匙"},
      {n:"tabtim",f:"happy",l:"casual",with:"fah",t:"哈哈，像这种嘴硬又有斗志的人，塔婷就当她是朋友"},
      {n:"fah",f:"flustered",l:"casual",with:"tabtim",t:"珐才没有哭！……不过当朋友可以，塔婷姐说话直，很好"},
      {fx:G2=>{G2.flags.ttFah=1;add(G2,"fah","bond",1);}});}
  if(cid==="chaba"&&!F.chabaMali&&rgIn(G,"mali")){
    if(!F.cbQuit)S.push({n:"mali",f:"surprised",l:"casual",with:"chaba",t:"等一下……查芭姐？是猜也老家隔壁的查芭姐对吧！"},{n:"chaba",f:"flustered",l:"casual",with:"mali",t:"……你还记得"});
    S.push({n:"nar",t:"帮忙把背包搬上楼时，茉莉看到查芭包包侧袋里有一叠用橡皮筋绑着的信封，每一封都写着给茉莉"},
      {n:"chaba",f:"flustered",l:"casual",with:"mali",t:"……十一封，搬去普吉后写的，从没寄过"});
    if(F.cbQuit)S.push({n:"chaba",f:"sad",l:"casual",with:"mali",t:"叫你不要打拳……是因为每天看着坐轮椅的哥哥，不是因为你不行"});
    S.push({n:"mali",f:"sad",l:"casual",with:"chaba",t:"查芭姐不见的那段时间，茉莉每天傍晚都在家门口等你呢"},
      {n:"chaba",f:"sad",l:"casual",with:"mali",t:"……知道，对不起"},
      {n:"nar",t:"茉莉紧紧抱着那叠信，再连查芭一起抱住，查芭愣了一会儿，才抬手摸了两下茉莉的头"},
      {n:"chaba",f:"happy",l:"casual",with:"mali",t:"……还是一样爱哭"},
      {fx:G2=>{G2.flags.chabaMali=1;add(G2,"mali","bond",2);}});}
  return S;}
{const _j=REGION.joinSteps;REGION.joinSteps=function(G,cid){const S=_j.call(this,G,cid),M=rgJoinMend(G,cid);if(!M.length)return S;
  const i=S.findIndex(x=>x&&x.t==="本周，诗里猜拳馆有新成员加入"),J=RG_JOIN[cid],k=i<0?S.length:i+1+((J&&J.arrive)||[]).length;S.splice(k,0,...M);return S;};}
/* her letter no longer assumes she and Mali are already talking */
{const J=RG_JOIN.chaba,L=J.letter;Object.defineProperty(J,"letter",{configurable:true,get(){const g=typeof G!=="undefined"?G:null;
  if(!g||(g.flags&&g.flags.chabaMali))return L;return L.replace("茉莉说隔壁房还空着",rgIn(g,"mali")?"听说茉莉隔壁的房间还空着":"听说拳馆还有空房");}});}
/* v1.91.279 (Man): Khun Krerk comes to the camp himself to hire Rin as the Naka League's head analyst — two weeks after his dinner, once, if Rin is in the camp */
{const _c2=rgCup2;rgCup2=G=>{if(G.region)G.region.c2Abs=gameWeek(G);return _c2(G);};}
function rgRinOfferDue(G){const R=G.region;if(!R||!R.c2||R.rinOff||R.trip||!rgIn(G,"rin")||isAway(G,"rin"))return false;const now=gameWeek(G);if(R.c2Abs==null)R.c2Abs=now;return now>=R.c2Abs+2;}
function rgRinOfferSteps(G){const R=G.region;return [
 {n:"nar",bg:"camp_day",show:[{id:"npc:krerk"}],t:"星期四下午，一辆长长的黑色轿车停在拳馆前，格立先生亲自下车，没有随从，而且他不是来找经理的"},
 {n:"npc",who:"格立先生",t:"您好，我想跟琳小姐谈十分钟左右，经理也请坐下来一起听，我没有什么好隐瞒的"},
 {n:"npc",who:"格立先生",t:"四地区之战期间，贵馆每一场的训练计划我都读过，我的人怎么都查不出是谁写的，直到看见档案最后有您的名字"},
 {n:"npc",who:"格立先生",t:"那伽有实验室，有医生，有三千名拳手的资料，我想请您担任那伽联赛分析团队的主管，薪水多少，您自己写"},
 {n:"rin",f:"surprised",l:"casual",t:"……三千人"},
 {n:"nar",t:"琳沉默得比平常久，手里的笔停止了转动",choice:[
   {t:"什么都不说，让琳自己决定",fx:G2=>{add(G2,"rin","bond",2);add(G2,"rin","trust",2);},then:[{n:"nar",t:"琳回头看了你一眼，再转回去面对格立先生"}]},
   {t:"“琳留在这里”",fx:G2=>{add(G2,"rin","bond",1);},then:[{n:"rin",f:"flustered",l:"casual",t:"……经理，让我自己回答吧"}]}]},
 {n:"rin",f:"happy",l:"casual",t:"谢谢您，三千人的资料真的非常吸引人"},
 {n:"rin",f:"happy",l:"casual",t:"不过我的数据不是从数字开始的，谁累了就爱踢左腿，谁害怕时会笑，我之所以知道，是因为每天早上都看着她们，不是因为镜头拍到"},
 {n:"rin",f:"sad",l:"casual",t:"还有，第 14.3 条我读过了，我不想成为替任何人写那种条款的人"},
 {n:"npc",who:"格立先生",t:"我早就知道您会这样回答，我的资料是这样说的……不过我想亲耳听到"},
 {n:"nar",t:"他把一张绿金色名片放在桌上：“这份邀请没有期限”，然后走回车上"},
 {n:"nar",t:"琳拿起名片，看了很久，然后夹进笔记本的最后一页"},
 {n:"rin",f:"flustered",l:"casual",t:"……不是留着以防万一，是当作资料留着"},
 {n:"rin",f:"happy",l:"casual",t:"三千人吗……这间拳馆才没几个人，可是我连一个都还没写完"},
 {fx:G2=>{G2.region.rinOff=1;add(G2,"rin","bond",3);const f=G2.F.rin;if(f)f.morale=Math.min(100,(f.morale||0)+5);}},
 {n:"nar",t:"琳 士气 +5"}];}

/* v1.91.279 (Man): a champion who joins the camp, or grows close to the manager, brings her home camp in as an ally —
   kept in the save now (R.ally[cid] = {abs, why}) for the branch-camp system later */
const RG_ALLY_MEET=20; /* meet 20 ≈ closeness 60 */
function rgAllySync(G){const R=G.region;if(!R)return;R.ally=R.ally||{};const now=gameWeek(G);
  for(const r of RG_ORDER){const cid=RG_CID0[r];if(R.ally[cid])continue;const why=R.joined&&R.joined[cid]?"join":(R.champ&&R.champ[r]&&R.champ[r].state==="won"&&((R.meetPk||{})[cid]||(R.meet||{})[cid]||0)>=RG_ALLY_MEET)?"bond":null; /* v1.91.282 (playtest): only once her cup is decided — she was turning ally on the first trip, while still the rival */
    if(why){R.ally[cid]={abs:now,why};(G.log=G.log||[]).push(`合作达成：${RG[r].champ}的拳馆已成为诗里猜拳馆的合作伙伴`);}}}
{const _a=REGION.joinApply;REGION.joinApply=function(G,cid){_a.call(this,G,cid);rgAllySync(G);};}
