/* v1.91.476 (Man): one dossier for every fighter who isn't ours — rivals, circuit NPCs, rookies, branch fighters:
   - an auto-written bio (nickname, home town, a funny habit, a story people tell about her) — the same for the same fighter every time
   - the last 10 bouts: who, how, which round, which week
   - honours: belts held, best win streak, knockouts
   - "training to beat a style": after losing to a style, she may switch to one that beats it and work the stats it needs
   - the tape shows her style right now and which styles beat it, so the player can plan the counter
   The profile's "ประวัติ" tab shows it; booking cards link to it before you accept. */

const DS_NICK={punch:["咖喱锅拳","铁拳头","爆竹拳","炸弹拳"],kick:["铁胫骨","闪电腿","剪刀胫","吃鸡踢"],knee:["弧膝","必杀膝","斗牛膝","开盖膝"],elbow:["反肘","剃刀肘","撕裂肘","缝针套餐肘"]};
const DS_HOME=["清迈","南奔府","帕尧府","帕府","素可泰府","彭世洛府","北榄坡府","猜也蓬府","玛哈沙拉堪府","黎逸府","益梭通府","四色菊府","素林府","北碧府","叻丕府","巴蜀府","拉廊府","董里府","博他仑府","沙敦府"];
const DS_QUIRK=["比赛前一定要吃芒果糯米饭，说是心灵的营养品","缠手带的时候会跟自己的拳套说话，左手拳套叫“珍姨”",
 "每晚追着冰淇淋车跑步，一根都没买过","比起对手，更怕斗鸡","在休息室唱乡村歌唱得太起劲，被裁判敲门",
 "有5个护身符，可是哪个是哪位师父的都记不得","每次上拳台都要数步数，不是12步就下来重走","哪里都能睡午觉，连磅秤上都行",
 "养了三只猫，名字叫拳、腿、膝","从出生就没吃过蔬菜，身体却好得让医生都摇头","喜欢用半夜三点想出来的自创舞步上台",
 "过磅时会讲鬼故事给对手听","三年来每场比赛都穿同一双袜子，就是不肯洗","为了练呼吸，早上五点起来把整条巷子的草割完",
 "把赢过自己的人名写在小本子上，那本子到现在还很薄","早上在拳馆门口卖青木瓜沙拉，常客就是台上的裁判"];
const DS_TALE=["曾经手里拿着拖鞋打完一整个回合","据村里人说，她踢椰子树，踢下来一整串椰子","有次迷路跑到别府的会场，就那样上场，还赢了",
 "妈妈开快餐摊，她出拳的速度跟中午打菜一样快","冠军腰带掉进河里，她潜了一整晚自己捞回来","第一位泰拳老师是奶奶，现在每场都还来加油",
 "从13岁第一次赢了庙会比赛起就有了称号","听说她被踢到会笑，很多对手因此心虚","用爸爸拖拉机的轮胎做的沙袋练习",
 "下雨天从没输过","第一次比赛是为了赚回家的车费，之后就再也没停过","传说她是对着田里的白水牛练踢腿的"];
const dsH=(f,k)=>typeof stableHash==="function"?stableHash(f.id+":"+k):0;
const dsPick=(f,k,L)=>L[dsH(f,k)%L.length];
const dsMine=f=>f&&f.camp==="player";
const dsHas=f=>f&&!dsMine(f)&&!(typeof PROFILES!=="undefined"&&PROFILES[f.id]);
function dsTop(a){let b="punch";for(const w of ["kick","knee","elbow"])if((a[w]||0)>(a[b]||0))b=w;return b;}
function dsBio(f){const w=dsTop(f.a);return {nick:dsPick(f,"n",DS_NICK[w]),home:f.home&&typeof ROAD_DEST!=="undefined"&&ROAD_DEST[f.home]?ROAD_DEST[f.home].name:dsPick(f,"h",DS_HOME),quirk:dsPick(f,"q",DS_QUIRK),tale:dsPick(f,"t",DS_TALE)};}

/* ---------- the record: every bout of every fighter ---------- */
function dsRec(G,f,o,res,how,round){if(!f||!o)return;f.hist=f.hist||[];
  f.hist.unshift({s:G.season||1,w:G.week,o:o.name,oid:o.id,os:typeof fightStyle==="function"?fightStyle(o):null,res,how:how||"",rd:round||0});if(f.hist.length>10)f.hist.length=10;
  if(res==="W"){f.streak=(f.streak||0)+1;f.best=Math.max(f.best||0,f.streak);if(/KO|น็อก|TKO/i.test(how||""))f.kos=(f.kos||0)+1;}else f.streak=0;
  if(res==="L"&&!dsMine(f)&&!f.canon&&["npc","rival","rookie"].includes(f.camp))dsAdapt(G,f,o);}
/* she lost to a style: about one time in three she switches to a style that beats it and works on what that style needs */
function dsAdapt(G,f,o){if(typeof FSTYLE_BEATS==="undefined"||Math.random()>.33)return;const os=fightStyle(o);const C=Object.keys(FSTYLE_BEATS).filter(s=>FSTYLE_BEATS[s].includes(os));if(!C.length)return;
  /* v1.91.517: of the styles that answer us she picks the one her own weapons suit best */
  const inv=Object.fromEntries(Object.entries(STAT_STYLE).map(([k,v])=>[v,k])),ns=C.slice().sort((x,y)=>styleVal(f,inv[y])-styleVal(f,inv[x]))[0],P=typeof EDGE_PANEL!=="undefined"?EDGE_PANEL[ns]:null;f.fstyle=ns;f.adapt={vs:os,to:ns,s:G.season||1,w:G.week};
  if(P)for(const [k,v] of Object.entries(P))if(v>0&&f.a[k]!=null)f.a[k]=Math.min(20,f.a[k]+.5);}
{const a0=applyResult;applyResult=function(G,F,b){const ret=a0.apply(this,arguments);try{const fa=F.A.f.__base||F.A.f,fb=F.B.f.__base||F.B.f,r=F.result||{};
  const ra=r.win==="A"?"W":r.win==="B"?"L":"D",rb=ra==="W"?"L":ra==="L"?"W":"D";dsRec(G,fa,fb,ra,r.type,r.round);dsRec(G,fb,fa,rb,r.type,r.round);}catch(e){}return ret;};}

/* ---------- honours ---------- */
function dsHonors(G,f){const L=[];
  if(G.belt)for(const [k,v] of Object.entries(G.belt))if(v&&v.id===f.id)L.push("🏆 塔佩体育馆冠军");
  for(const [v,ds] of Object.entries(G.venueBelts||{}))for(const x of Object.values(ds||{}))if(x&&x.id===f.id)L.push(`🏆 拳台冠军：${typeof VENUE_N!=="undefined"&&VENUE_N[v]?VENUE_N[v]:""}`);
  if(f.rg&&typeof ROAD_DEST!=="undefined"&&ROAD_DEST[f.rg])L.push(`🏆 府冠军：${ROAD_DEST[f.rg].name}`);
  if((f.best||0)>=3)L.push(`🔥 最长连胜 ${f.best} 场`);
  if((f.kos||0)>=2)L.push(`💪 KO胜 ${f.kos} 次`);
  return L;}

/* ---------- the tab ---------- */
function dsCounters(f){const st=fightStyle(f);return Object.keys(FSTYLE_BEATS).filter(s=>FSTYLE_BEATS[s].includes(st));}
function dossierHTML(f){const B=dsBio(f),H=f.hist||[],hon=dsHonors(G,f),st=fightStyle(f),sc=typeof scouted==="function"&&scouted(f.id),ct=dsCounters(f);
  const ours=roster(G).filter(m=>ct.includes(fightStyle(m))).map(m=>m.name);
  return `<div class="dsier">
   <div class="ds-bio"><p><b>称号“${B.nick}”</b> · 家乡：${B.home}</p><p class="meta">性格：${B.quirk}</p><p class="meta">传闻：${B.tale}</p></div>
   ${hon.length?`<div class="ds-hon">${hon.map(h=>`<span class="pill sm gold">${h}</span>`).join(" ")}</div>`:""}
   ${f.adapt?`<p class="meta warnt">⚠ 正在练习克制 ${FSTYLE[f.adapt.vs]||""} · 改成这种打法：${FSTYLE[f.adapt.to]||""} （年 ${f.adapt.s} 第${f.adapt.w}周)</p>`:""}
   <div class="ds-tape">${sc?`<b>录像情报</b> 现在的拳风：<b>${FSTYLE[st]||st}</b> · 能克制的拳风：<b>${ct.map(s=>FSTYLE[s]).join(", ")||"-"}</b>${ours.length?` · 我们拳馆：${ours.join(", ")}`:""}`
     :`<span class="meta">研究录像就能知道现在的拳风和克制人选</span>`}</div>
   <h4>最近比赛 ${f.rec?`<span class="meta">(${rec(f)})</span>`:""}</h4>
   ${H.length?`<div class="ds-hist">${H.map(x=>`<div class="ds-row"><b class="${x.res==="W"?"pos":x.res==="L"?"neg":""}">${x.res==="W"?"胜":x.res==="L"?"负":"平"}</b><span>${esc(x.o)}${x.os&&FSTYLE[x.os]?` <small class="meta">(${FSTYLE[x.os]})</small>`:""}</span><small class="meta">${esc(x.how||"")}${x.rd?` · 第${x.rd}回合 `:""} · 年 ${x.s} 第${x.w}周</small></div>`).join("")}</div>`:`<p class="meta">还没有比赛记录</p>`}</div>`;}
{const r0=relHTML;relHTML=function(f){return dsHas(f)?dossierHTML(f):r0.apply(this,arguments);};}
/* the booking card's intel strip links to the dossier, and the tape adds the style read */
{const i0=intelHTML;intelHTML=function(op){const h=i0.apply(this,arguments);if(!dsHas(op))return h;
  const link=`<button class="linkbtn dslink" data-act="fighter" data-id="${op.id}" data-v="rel">📜 历史档案 ${op.rec?rec(op):""}</button>`;
  const tp=typeof scouted==="function"&&scouted(op.id)?`<small class="meta dstape">现在的拳风 ${FSTYLE[fightStyle(op)]||""} · 能克制的拳风 ${dsCounters(op).map(s=>FSTYLE[s]).join(", ")}${op.adapt?` · ⚠ 刚练过克制 ${FSTYLE[op.adapt.vs]||""}`:""}</small>`:"";
  return h+tp+link;};}
if(typeof module!=="undefined")module.exports={dsBio,dsRec};
