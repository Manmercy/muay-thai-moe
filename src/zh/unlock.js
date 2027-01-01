/* v1.91.456 (Man: "a new save is still cluttered — start leaner, open new features slowly, and have Kru Daeng teach each one").
   New saves (G.lean) start with training, fights, the camp scene, characters and money only. Everything else opens week by week;
   when a feature opens, Kru Daeng explains it in two or three lines and its button carries a "ใหม่" tag until it is first used.
   Old saves keep everything open. Quick Mode is untouched. */
const FEAT_WK={gift:2,staff:3,fac:3,dgift:4,cards:5,merch:7,decor:9,hall:11};
/* v1.91.516 (Man: "open them one at a time"): camps started from this version (G.lean.v 2) get ONE new thing a week —
   1 train + first fight · 2 camp activity · 3 characters + chat · 4 a day out · 5 gifts · 6 camp page · 7 daily gift · 8 cards · 9 goods · 10 decor · 11 trophies.
   Camps already running keep the timetable they started with. */
const FEAT_WK2={hang:4,gift:5,staff:6,fac:6,dgift:7,cards:8,merch:9,decor:10,hall:11};
const TLOCK_PX=typeof pxIcon==="function"?pxIcon(["..kkkk..",".k....k.",".k....k.","kkkkkkkk","kyyyyyyk","kyykkyyk","kyyyyyyk","kkkkkkkk"],{k:"#8d7fb0",y:"#4a3f68"}):"";
const TAB_WK={people:3,camp:6};
const lean2=()=>!!(typeof G!=="undefined"&&G&&!G.casual&&G.lean&&G.lean.v>=2);
/* a tab stays in its place, dimmed with a padlock, until its week — or until the story sends the player there (then it stays open) */
const tabWk=k=>(typeof TAB_WK3!=="undefined"&&lean3()?TAB_WK3:TAB_WK)[k];
function tabLocked(k){if(!lean2()||!TAB_WK[k]||gameWeek(G)>=tabWk(k)||(G.lean.op&&G.lean.op[k]))return false;
  if(UI.tab===k){G.lean.op=G.lean.op||{};G.lean.op[k]=1;return false;}return true;}
const FEAT_NAME={gift:"礼物",staff:"团队",fac:"强化：",dgift:"每日礼物箱",cards:"防守",merch:"周边",decor:"装饰",hall:"奖杯"};
function featOn(k){if(typeof G==="undefined"||!G||G.casual||!G.lean)return true;if(typeof lean3==="function"&&lean3()){const x=st3On(k);return x==null?true:x;}const w=(lean2()?FEAT_WK2:FEAT_WK)[k];if(w==null)return true;
  if((k==="staff"||k==="fac")&&G.lean.op&&G.lean.op.camp)return true;
  if(k==="hall"&&Object.values(G.champ||{}).length)return true; /* the trophy room opens early with the first belt */
  if(k==="hall"&&G.ms&&G.ms.ach&&Object.values(G.ms.ach).some(Boolean)&&(!lean2()||gameWeek(G)>=4))return true; /* v1.91.488: …or with the first achievement badge · v1.91.561: not before week 4 of a new camp */
  return gameWeek(G)>=w;}
/* "ใหม่" tag on a freshly opened button, cleared the first time it is used */
function featNew(k){return !!(G&&G.lean&&G.lean.nb&&G.lean.nb[k]);}
function featSeen(k){if(G&&G.lean&&G.lean.nb&&G.lean.nb[k]){delete G.lean.nb[k];}}
const featTag=k=>featNew(k)?"<i class=\"ftnew\">NEW</i>":"";
/* Kru Daeng's lesson for each feature (plays once, at the start of the week it opens) */
const FEAT_TEACH={
 gift:[["coach","孩子们练得辛苦了整整一周，送点小东西，心情也会好起来"],["coach","角色页面多了“礼物”按钮，每人每周可以送1次。送她喜欢的，亲密度会比普通东西涨得多"]],
 staff:[["coach","拳馆的名字传开了，附近的孩子都来问能不能学泰拳"],["coach","拳馆管理页面多了“团队”分页，可以看学员、雇教练。“强化”分页可以一样一样修拳馆，不用一次全做"]],
 dgift:[["coach","从这周起，每天都会有礼物箱掉到拳馆院子里。点一下就能领"],["coach","里面有星尘或卡片。再玩一会儿，还会掉下新的箱子"]],
 cards:[["coach","我喜欢把拳馆的重要时刻拍下来，现在都变成卡片了"],["coach","卡片可以给选手装上，训练效果更好。已有的卡在人物页的“卡册”里看，新卡在旁边的“抽卡”抽"]],
 merch:[["coach","区里的人开始问有没有诗里猜拳馆的T恤了，你知道吗"],["coach","拳馆管理页面的“周边”分页可以做些赚外快的东西，先从小的试试"]],
 decor:[["coach","老爷子的拳馆有点破旧了，弄得舒服一点吧"],["coach","“装饰”分页可以换树、拳台、跑道，拳馆漂亮了，想来学的人也会变多"]],
 hall:[["coach","奖杯和奖状我全都摆在奖杯室了"],["coach","拳馆管理页面的“奖杯”分页可以看到拿到的，还有还缺的奖状"]]};
for(const [k,L] of Object.entries(FEAT_TEACH))EVENTS.push({id:"feat_"+k,pri:72,look:"casual",bg:"camp",
  when:G=>!!(G&&G.lean&&!G.casual&&!(typeof lean3==="function"&&lean3())&&featOn(k)&&!(G.lean.taught||{})[k]),
  steps:[{fx:G=>{G.lean.taught=G.lean.taught||{};G.lean.taught[k]=1;G.lean.nb=G.lean.nb||{};G.lean.nb[k]=1;if(k==="staff")G.lean.nb.fac=1;if(k==="cards"&&lean2())G.cardPend=[];/* cards found before the album opened wait in it, not in a row of pop-ups */}},{n:"nar",t:`丹师傅拿着一本旧笔记走了过来 · 新开放：${FEAT_NAME[k]}`},...L.map(([n,t])=>({n,t}))]});
/* sparring is taught to everyone (old saves too) the first time the camp has two fighters */
EVENTS.push({id:"feat_spar",pri:71,look:"train",bg:"gym",when:G=>!!(G&&!G.casual&&roster(G).length>=2),
  steps:[{n:"coach",t:"我们拳馆也有2个选手了，让她们一起对练。一个人踢沙袋，沙袋又不会还手"},
   {fx:G=>{if(G.lean){G.lean.nb=G.lean.nb||{};G.lean.nb.spar=1;}}},
   {n:"coach",t:"训练页面有“对练搭档”按钮，点2个人的脸就能配对。她们会互相教拿手的，成长更快，同一对练久了会越来越合拍"},
   {n:"coach",t:"嫌自己配麻烦，就按“自动配对”，我来帮你配"}]});
/* clear the "ใหม่" tag when the feature is first used */
if(typeof ACT!=="undefined"){const wrap=(a,k)=>{const o=ACT[a];if(!o)return;ACT[a]=d=>{const kk=typeof k==="function"?k(d):k;if(kk&&featNew(kk)){featSeen(kk);try{save();}catch(e){}}return o(d);};};
  wrap("csub",d=>d&&d.v);wrap("giftpick","gift");wrap("dgift","dgift");wrap("album","cards");wrap("tview",d=>d&&d.v==="spar"?"spar":null);}

/* ================= v1.91.516 (playtest: "hard to understand, what do I do next?") — Kru Daeng's one next step on the home page =================
   One line: what to do, what it gives, a button that goes there. Each step stops showing once the player has done it in three weeks;
   when all are learned his normal weekly advice takes over. New camps only (G.lean.v 2). */
const NB_N=3;
const NEXT_OPEN={2:"拳馆活动",3:"和选手聊天",4:"外出",5:"礼物",6:"拳馆页面",7:"每日礼物箱",8:"防守",9:"拳馆周边",10:"拳馆装饰",11:"奖杯室"};
const NX3={2:"拳馆活动",3:"和选手聊天",4:"外出",6:"礼物",8:"拳馆页面",10:"防守"};
const nextOpen=w=>(typeof lean3==="function"&&lean3()?NX3:NEXT_OPEN)[w];
function nbStep(){if(!lean2()||(G.season||1)>1||G.week>12)return null;const D=G.lean.did||{},R=roster(G),f=R.find(x=>!x.injury&&!isAway(G,x.id)&&!trLocked(x));
  const learn=k=>(D[k]||0)<NB_N;
  if(f&&learn("train"))return {s:`${f.name}还没训练，练了会变强`,t:`${f.name}本周还没训练，训练后能力会上升`,act:{k:"tab",v:"train",label:"去训练"}};
  if(G.week>1&&!G.campUsed&&learn("act"))return {s:"选拳馆活动，能得钱或属性",t:"选一项拳馆活动吧，钱或能力会增加",act:{k:"campacts",label:"选活动"}};
  if(G.offers.length&&!G.bookings.some(b=>G.F[b.a]&&G.F[b.a].camp==="player")&&learn("fight"))return {s:"有人约战。绿牌的更容易赢",t:"有比赛邀约了，先从绿色标签的对手开始，比较好赢，能拿到钱和名望",act:{k:"tab",v:"fights",label:"查看对手"}};
  if(!weekTodo().length&&(learn("train")||learn("act")||learn("fight"))){const n=nextOpen(G.week+1);return {s:"都做完了，可以按结束本周了",t:`都做完了，可以按结束本周了${n?` 下周开放：${n}`:""}`,act:{k:"endweek",label:"结束本周"}};}
  return null;}
/* counted when the week closes, from what the player really did */
{const _wf=weekFinish;weekFinish=function(G){try{if(G&&G.lean&&G.lean.v>=2&&!G.casual&&(G.season||1)===1){const D=G.lean.did=G.lean.did||{},R=roster(G);
    if(R.some(f=>trLocked(f)))D.train=(D.train||0)+1;if(G.campUsed)D.act=(D.act||0)+1;if(G.bookings.some(b=>G.F[b.a]&&G.F[b.a].camp==="player"))D.fight=(D.fight||0)+1;}}catch(e){}
  const r=_wf.apply(this,arguments);try{if(G&&G.lean&&G.lean.v>=2){G.lean.c0=G.lean.c1!=null?G.lean.c1:null;G.lean.c1=G.cash;G.lean.r0=G.lean.r1;G.lean.r1=nbRank();}}catch(e){}return r;};}
/* v1.91.516 (Man: "the reading load is high"): weeks 1–5 of a new camp hide what it can't use yet (style.css html.nbq) */
const nbRank=()=>{const f=roster(G)[0];if(!f)return null;const i=standings(G,f.div||"A").findIndex(r=>r.f.id===f.id);return i<0?null:i+1;}; /* the same rank the home goal shows */
function nbq(){return lean2()&&(G.season||1)===1&&G.week<=5;}
{const _r=render;render=function(){try{document.documentElement.classList.toggle("nbq",!!nbq());if(lean2()&&G.week===1&&G.lean.c1==null){G.lean.c1=G.cash;G.lean.r1=nbRank();}}catch(e){}return _r.apply(this,arguments);};}
Object.assign(ACT,{tablock:d=>{toast(`${d.v==="camp"?"拳馆页面":"立绘"}开放：第${tabWk(d.v)}`);}});
{const _t=ACT.tab;ACT.tab=function(d,e){if(d&&d.key&&tabLocked(d.v))return ACT.tablock(d);return _t.apply(this,arguments);};}

/* ================= v1.91.516 (playtest: "why do the camp activities, what do I get?") — everyone: the card says what it gives (green) and costs (orange),
   the result screen shows the numbers that moved, before and after ================= */
const ACT_GIVE={class:["钱+฿1,000","疲劳+6"],rest:["疲劳−4"],drum:["腿 · 拳 · 星屑"],run:["速度 · 耐力 · 星屑"],somtam:["钱 · 名望 · 星屑"],live:["销售额 · 星屑"],promo:["名望 +0.6"],repair:["拳馆更漂亮，士气 +3"],
 merit:["士气+5 信任+1"],clip:["名望+0.9","疲劳+3"],spar:["全员EXP+25","疲劳+8"],ladies:["钱+฿2,500","疲劳+5"],massage:["疲劳−12 士气+3"],media:["名望+2 士气+4"]};
function actGive(k){if(!ACT_GIVE[k]||(typeof actTier==="function"&&actTier(G,k)))return "";const [a,b]=ACT_GIVE[k];return `<em class="agv">${a}</em>${b?` <em class="acs">${b}</em>`:""}`;}
function campSnap(){const R=roster(G),av=k=>R.length?R.reduce((s,f)=>s+(f[k]||0),0)/R.length:0;
  return {cash:G.cash,rep:G.rep||0,dust:G.dust||0,beauty:(G.camp&&G.camp.beauty)||0,fat:av("fatigue"),mor:av("morale"),tr:av("trust"),a:Object.fromEntries(R.map(f=>[f.id,{...f.a}])),inj:R.reduce((s,f)=>s+(f.injury||0),0)};}
function campDiff(s){const e=campSnap(),L=[],row=(n,x,y,fx,bad)=>{const X=fx(x),Y=fx(y);if(X!==Y)L.push([n,X,Y,(y>x)!==!!bad]);};
  const r0=x=>String(Math.round(x)),r1=x=>x.toFixed(1),r2=x=>x.toFixed(2);
  row("现金",s.cash,e.cash,fmt);row("名望",s.rep,e.rep,r1);
  const up={};for(const f of roster(G)){const o=s.a[f.id];if(!o)continue;for(const k in f.a)if(Math.abs(f.a[k]-(o[k]||0))>.004)(up[k]=up[k]||[]).push([f,o[k],f.a[k]]);}
  for(const k in up)if(ATTR_LABEL[k]){const [f,x,y]=up[k].sort((p,q)=>(q[2]-q[1])-(p[2]-p[1]))[0];row(`${ATTR_LABEL[k]} · ${f.name}`,x,y,r2);}
  row("疲劳",s.fat,e.fat,r0,1);row("士气",s.mor,e.mor,r0);row("信任",s.tr,e.tr,r0);row("拳馆美观",s.beauty,e.beauty,r0);row("星屑",s.dust,e.dust,r0);
  return L.slice(0,6);}
const campDiffHTML=L=>`<ul class="cdiff">${L.map(([n,x,y,ok])=>`<li class="${ok?"up":"dn"}"><span>${esc(n)}</span><b>${x?`<i>${x}</i> → `:""}${y}</b></li>`).join("")}</ul>`;
/* the numbers replace the note, except where the note says something the numbers can't */
const cnoteRest=(t,L)=>String(t||"").split(" · ").filter(p=>!L.some(r=>p.startsWith(r[0]+" ")&&/\d$/.test(p))).join(" · ");
const CNOTE_KEEP=new Set(["promo","tape","clinicday","live","ramfuk","spar"]);
{const _ca=ACT.campact;ACT.campact=function(d){const s=campSnap(),r=_ca.apply(this,arguments);try{const M=UI.modal;if(M&&M.type==="campres"&&M.k===d.v){M.d=campDiff(s);render();}}catch(e){}return r;};}

/* v1.91.516 (playtest: "when the camp page opens, tell me what each upgrade gives") — the first visit offers two ways, side by side, then shows the number that moved */
function upFirstDue(){return lean2()&&!(typeof lean3==="function"&&lean3())&&(G.season||1)===1&&G.week>=6&&G.week<=9&&!gtDone("cp")&&!(G.fac.gym||0)&&!(G.fac.classroom||0);}
function upFirstOpt(){const cap=studentCap(G),d=studentDemand(G),n=Math.max(0,Math.min(d,cap+3)-Math.min(d,cap));
  return {gym:{ic:"💪",t:"想让选手快点变强",row:["训练效果","+0%","+10%"]},
   classroom:{ic:"🏫",t:"想增加收入",row:["可收人数",String(cap),String(cap+3)],x:n?`等着来学的有 ${n} 人，收入增加 ${fmt(n*studentFee(G))} /周`:`每位学员付 ${fmt(studentFee(G))} /周`}};}
XMODAL.upfirst=m=>{if(m.done){const [n,x,y]=m.row;return {foot:false,body:`<div class="campres skip"><div class="cr-res"><h2>已强化：${esc(FACILITIES[m.done].name)}</h2>${campDiffHTML([[n,x,y,true],["现金",fmt(m.c0),fmt(G.cash),false]])}
    <p class="cr-note">其他强化可以按本页的强化按钮</p><div class="mfoot"><button class="btn primary" data-act="closeModal">太好了！</button></div></div></div>`};}
  const O=upFirstOpt();return {foot:false,body:`<h2>拳馆的第一次强化</h2><div class="ctip big"><img src="${faceSrc("coach")}" alt=""><span><b>${coachNm()}：</b>有两条路可以选，另一个之后再做也行</span></div>
   <div class="upf">${Object.entries(O).map(([k,o])=>{const c=FACILITIES[k].cost[0];return `<button class="actbtn" data-act="upfirst" data-v="${k}" ${G.cash<c?"disabled":""}><small>${o.t}</small><b>${o.ic} ${FACILITIES[k].name}</b><span class="upr">${o.row[0]} <i>${o.row[1]}</i> → <em class="agv">${o.row[2]}</em></span>${o.x?`<small>${o.x}</small>`:""}<span class="goldt">${fmt(c)}</span></button>`;}).join("")}</div>
   <p class="meta">现在有 ${fmt(G.cash)}</p><div class="mfoot"><button class="btn ghost" data-act="closeModal">以后再说</button></div>`};};
Object.assign(ACT,{upfirst:d=>{const o=upFirstOpt()[d.v];if(!o)return;const c0=G.cash;if(!buyFacility(G,d.v))return;save();AU.sfx("build");UI.modal={type:"upfirst",done:d.v,row:o.row,c0};render();}});
{const _t=ACT.tab;ACT.tab=function(d){const due=d&&d.v==="camp"&&upFirstDue();const r=_t.apply(this,arguments);if(due&&UI.tab==="camp"&&!UI.modal){gtMark("cp");featSeen("staff");featSeen("fac");UI.modal={type:"upfirst"};save();render();}return r;};}
