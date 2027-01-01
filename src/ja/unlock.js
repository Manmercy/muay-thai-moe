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
const FEAT_NAME={gift:"プレゼント",staff:"チーム",fac:"強化：",dgift:"毎日のプレゼントボックス",cards:"ガード",merch:"グッズ",decor:"飾りつけ",hall:"トロフィー"};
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
 gift:[["coach","一週間ずっと子どもたちはハードな練習だった。ちょっとしたものでも、気持ちは明るくなるぞ"],["coach","キャラクター画面に「プレゼント」ボタンができた。1人につき週1回渡せる。好きなものを渡すと、普通のものより親密度がぐんと上がる"]],
 staff:[["coach","ジムの名前が知られてきた。このあたりの子どもたちがムエタイを習いたいと聞きに来ているぞ"],["coach","ジム管理画面に「チーム」タブができた。練習生を見たり、トレーナーを雇ったりできる。「アップグレード」タブではジムを1つずつ直せる。一度に全部やらなくていい"]],
 dgift:[["coach","今週から毎日、ジムの庭にプレゼントの箱が落ちてくる。タップすれば受け取れるぞ"],["coach","中身は星のかけらかカードだ。しばらく遊んでいると、また新しい箱が落ちてくる"]],
 cards:[["coach","ワシはジムの大事な瞬間を写真に残すのが好きでな。それが今ではカードになった"],["coach","カードは選手につけられて、練習の効果が上がる。持っているカードは人物ページの「カードアルバム」、新しいカードは隣の「ガチャ」で引ける"]],
 merch:[["coach","地区の連中がシリチャイジムのTシャツはないかと聞いてくるようになったぞ、知ってたか"],["coach","ジム管理画面の「グッズ」タブで、副収入になる品物を作れる。まずは小さいものから試してみろ"]],
 decor:[["coach","じいさんのジムは少しボロいな。もう少し居心地よくしてみるか"],["coach","「デコレーション」タブで木、リング、ランニングコースを変えられる。ジムがきれいになれば、習いたい人も増える"]],
 hall:[["coach","トロフィーと賞状は全部、ワシがトロフィールームに飾っておいた"],["coach","ジム管理画面の「トロフィー」タブで、もらったものと、まだ足りない賞状を見られる"]]};
for(const [k,L] of Object.entries(FEAT_TEACH))EVENTS.push({id:"feat_"+k,pri:72,look:"casual",bg:"camp",
  when:G=>!!(G&&G.lean&&!G.casual&&!(typeof lean3==="function"&&lean3())&&featOn(k)&&!(G.lean.taught||{})[k]),
  steps:[{fx:G=>{G.lean.taught=G.lean.taught||{};G.lean.taught[k]=1;G.lean.nb=G.lean.nb||{};G.lean.nb[k]=1;if(k==="staff")G.lean.nb.fac=1;if(k==="cards"&&lean2())G.cardPend=[];/* cards found before the album opened wait in it, not in a row of pop-ups */}},{n:"nar",t:`クルー・デーンが古いノートを持ってやって来た · 新しく開いた：${FEAT_NAME[k]}`},...L.map(([n,t])=>({n,t}))]});
/* sparring is taught to everyone (old saves too) the first time the camp has two fighters */
EVENTS.push({id:"feat_spar",pri:71,look:"train",bg:"gym",when:G=>!!(G&&!G.casual&&roster(G).length>=2),
  steps:[{n:"coach",t:"うちのジムにも選手が2人になったな。一緒にスパーリングさせろ。一人でサンドバッグを蹴っても、サンドバッグは返してこんからな"},
   {fx:G=>{if(G.lean){G.lean.nb=G.lean.nb||{};G.lean.nb.spar=1;}}},
   {n:"coach",t:"練習画面に「スパー相手」ボタンがある。2人の顔をタップしてペアにしろ。得意なことを教え合って早く伸びる。同じペアで長く続けると息が合ってくる"},
   {n:"coach",t:"自分で組むのが面倒なら「自動でペアを組む」を押せ。ワシが組んでやる"}]});
/* clear the "ใหม่" tag when the feature is first used */
if(typeof ACT!=="undefined"){const wrap=(a,k)=>{const o=ACT[a];if(!o)return;ACT[a]=d=>{const kk=typeof k==="function"?k(d):k;if(kk&&featNew(kk)){featSeen(kk);try{save();}catch(e){}}return o(d);};};
  wrap("csub",d=>d&&d.v);wrap("giftpick","gift");wrap("dgift","dgift");wrap("album","cards");wrap("tview",d=>d&&d.v==="spar"?"spar":null);}

/* ================= v1.91.516 (playtest: "hard to understand, what do I do next?") — Kru Daeng's one next step on the home page =================
   One line: what to do, what it gives, a button that goes there. Each step stops showing once the player has done it in three weeks;
   when all are learned his normal weekly advice takes over. New camps only (G.lean.v 2). */
const NB_N=3;
const NEXT_OPEN={2:"ジム活動",3:"選手とのチャット",4:"おでかけ",5:"プレゼント",6:"ジムのページ",7:"毎日のプレゼントボックス",8:"ガード",9:"ジムグッズ",10:"ジムの飾りつけ",11:"トロフィールーム"};
const NX3={2:"ジム活動",3:"選手とのチャット",4:"おでかけ",6:"プレゼント",8:"ジムのページ",10:"ガード"};
const nextOpen=w=>(typeof lean3==="function"&&lean3()?NX3:NEXT_OPEN)[w];
function nbStep(){if(!lean2()||(G.season||1)>1||G.week>12)return null;const D=G.lean.did||{},R=roster(G),f=R.find(x=>!x.injury&&!isAway(G,x.id)&&!trLocked(x));
  const learn=k=>(D[k]||0)<NB_N;
  if(f&&learn("train"))return {s:`${f.name}はまだ練習していない。練習すれば強くなる`,t:`${f.name}は今週まだ練習していない。練習すると能力が上がる。`,act:{k:"tab",v:"train",label:"練習へ"}};
  if(G.week>1&&!G.campUsed&&learn("act"))return {s:"ジム活動を選べ。お金か能力が増える",t:"ジムの活動を1つ選べる。お金か能力が増えるぞ。",act:{k:"campacts",label:"活動を選ぶ"}};
  if(G.offers.length&&!G.bookings.some(b=>G.F[b.a]&&G.F[b.a].camp==="player")&&learn("fight"))return {s:"試合の申し込みだ。緑の札のほうが勝ちやすい",t:"試合の申し込みが来ている。まずは緑の札の相手からだ。勝ちやすくて、お金と名声が入る。",act:{k:"tab",v:"fights",label:"相手を見る"}};
  if(!weekTodo().length&&(learn("train")||learn("act")||learn("fight"))){const n=nextOpen(G.week+1);return {s:"全部終わった。「週を終える」を押していいぞ。",t:`全部終わった。「週を終える」を押していいぞ。${n?` 来週開くもの: ${n}`:""}`,act:{k:"endweek",label:"週を終える"}};}
  return null;}
/* counted when the week closes, from what the player really did */
{const _wf=weekFinish;weekFinish=function(G){try{if(G&&G.lean&&G.lean.v>=2&&!G.casual&&(G.season||1)===1){const D=G.lean.did=G.lean.did||{},R=roster(G);
    if(R.some(f=>trLocked(f)))D.train=(D.train||0)+1;if(G.campUsed)D.act=(D.act||0)+1;if(G.bookings.some(b=>G.F[b.a]&&G.F[b.a].camp==="player"))D.fight=(D.fight||0)+1;}}catch(e){}
  const r=_wf.apply(this,arguments);try{if(G&&G.lean&&G.lean.v>=2){G.lean.c0=G.lean.c1!=null?G.lean.c1:null;G.lean.c1=G.cash;G.lean.r0=G.lean.r1;G.lean.r1=nbRank();}}catch(e){}return r;};}
/* v1.91.516 (Man: "the reading load is high"): weeks 1–5 of a new camp hide what it can't use yet (style.css html.nbq) */
const nbRank=()=>{const f=roster(G)[0];if(!f)return null;const i=standings(G,f.div||"A").findIndex(r=>r.f.id===f.id);return i<0?null:i+1;}; /* the same rank the home goal shows */
function nbq(){return lean2()&&(G.season||1)===1&&G.week<=5;}
{const _r=render;render=function(){try{document.documentElement.classList.toggle("nbq",!!nbq());if(lean2()&&G.week===1&&G.lean.c1==null){G.lean.c1=G.cash;G.lean.r1=nbRank();}}catch(e){}return _r.apply(this,arguments);};}
Object.assign(ACT,{tablock:d=>{toast(`${d.v==="camp"?"ジムのページ":"立ち絵"}解放：第${tabWk(d.v)}週`);}});
{const _t=ACT.tab;ACT.tab=function(d,e){if(d&&d.key&&tabLocked(d.v))return ACT.tablock(d);return _t.apply(this,arguments);};}

/* ================= v1.91.516 (playtest: "why do the camp activities, what do I get?") — everyone: the card says what it gives (green) and costs (orange),
   the result screen shows the numbers that moved, before and after ================= */
const ACT_GIVE={class:["お金+฿1,000","疲労+6"],rest:["疲労−4"],drum:["蹴り・パンチ・星のかけら"],run:["スピード・スタミナ・星のかけら"],somtam:["お金・名声・星のかけら"],live:["売上・星のかけら"],promo:["名声 +0.6"],repair:["ジムがきれいになり、士気 +3"],
 merit:["士気+5 信頼+1"],clip:["名声+0.9","疲労+3"],spar:["全員EXP+25","疲労+8"],ladies:["お金+฿2,500","疲労+5"],massage:["疲労−12 士気+3"],media:["名声+2 士気+4"]};
function actGive(k){if(!ACT_GIVE[k]||(typeof actTier==="function"&&actTier(G,k)))return "";const [a,b]=ACT_GIVE[k];return `<em class="agv">${a}</em>${b?` <em class="acs">${b}</em>`:""}`;}
function campSnap(){const R=roster(G),av=k=>R.length?R.reduce((s,f)=>s+(f[k]||0),0)/R.length:0;
  return {cash:G.cash,rep:G.rep||0,dust:G.dust||0,beauty:(G.camp&&G.camp.beauty)||0,fat:av("fatigue"),mor:av("morale"),tr:av("trust"),a:Object.fromEntries(R.map(f=>[f.id,{...f.a}])),inj:R.reduce((s,f)=>s+(f.injury||0),0)};}
function campDiff(s){const e=campSnap(),L=[],row=(n,x,y,fx,bad)=>{const X=fx(x),Y=fx(y);if(X!==Y)L.push([n,X,Y,(y>x)!==!!bad]);};
  const r0=x=>String(Math.round(x)),r1=x=>x.toFixed(1),r2=x=>x.toFixed(2);
  row("所持金",s.cash,e.cash,fmt);row("名声",s.rep,e.rep,r1);
  const up={};for(const f of roster(G)){const o=s.a[f.id];if(!o)continue;for(const k in f.a)if(Math.abs(f.a[k]-(o[k]||0))>.004)(up[k]=up[k]||[]).push([f,o[k],f.a[k]]);}
  for(const k in up)if(ATTR_LABEL[k]){const [f,x,y]=up[k].sort((p,q)=>(q[2]-q[1])-(p[2]-p[1]))[0];row(`${ATTR_LABEL[k]} · ${f.name}`,x,y,r2);}
  row("疲労",s.fat,e.fat,r0,1);row("士気",s.mor,e.mor,r0);row("信頼",s.tr,e.tr,r0);row("ジムの美しさ",s.beauty,e.beauty,r0);row("星のかけら",s.dust,e.dust,r0);
  return L.slice(0,6);}
const campDiffHTML=L=>`<ul class="cdiff">${L.map(([n,x,y,ok])=>`<li class="${ok?"up":"dn"}"><span>${esc(n)}</span><b>${x?`<i>${x}</i> → `:""}${y}</b></li>`).join("")}</ul>`;
/* the numbers replace the note, except where the note says something the numbers can't */
const cnoteRest=(t,L)=>String(t||"").split(" · ").filter(p=>!L.some(r=>p.startsWith(r[0]+" ")&&/\d$/.test(p))).join(" · ");
const CNOTE_KEEP=new Set(["promo","tape","clinicday","live","ramfuk","spar"]);
{const _ca=ACT.campact;ACT.campact=function(d){const s=campSnap(),r=_ca.apply(this,arguments);try{const M=UI.modal;if(M&&M.type==="campres"&&M.k===d.v){M.d=campDiff(s);render();}}catch(e){}return r;};}

/* v1.91.516 (playtest: "when the camp page opens, tell me what each upgrade gives") — the first visit offers two ways, side by side, then shows the number that moved */
function upFirstDue(){return lean2()&&!(typeof lean3==="function"&&lean3())&&(G.season||1)===1&&G.week>=6&&G.week<=9&&!gtDone("cp")&&!(G.fac.gym||0)&&!(G.fac.classroom||0);}
function upFirstOpt(){const cap=studentCap(G),d=studentDemand(G),n=Math.max(0,Math.min(d,cap+3)-Math.min(d,cap));
  return {gym:{ic:"💪",t:"選手を早く強くしたい",row:["練習の効果","+0%","+10%"]},
   classroom:{ic:"🏫",t:"収入を増やしたい",row:["受け入れ人数",String(cap),String(cap+3)],x:n?`入会希望者${n}人が待っている。収入+${fmt(n*studentFee(G))}/週`:`生徒1人の月謝: ${fmt(studentFee(G))}/週`}};}
XMODAL.upfirst=m=>{if(m.done){const [n,x,y]=m.row;return {foot:false,body:`<div class="campres skip"><div class="cr-res"><h2>${esc(FACILITIES[m.done].name)}を強化した</h2>${campDiffHTML([[n,x,y,true],["所持金",fmt(m.c0),fmt(G.cash),false]])}
    <p class="cr-note">他の強化は、このページの強化ボタンから</p><div class="mfoot"><button class="btn primary" data-act="closeModal">すばらしい！</button></div></div></div>`};}
  const O=upFirstOpt();return {foot:false,body:`<h2>はじめてのジム強化</h2><div class="ctip big"><img src="${faceSrc("coach")}" alt=""><span><b>${coachNm()}:</b> 道は2つある。もう一方は後でもいい。</span></div>
   <div class="upf">${Object.entries(O).map(([k,o])=>{const c=FACILITIES[k].cost[0];return `<button class="actbtn" data-act="upfirst" data-v="${k}" ${G.cash<c?"disabled":""}><small>${o.t}</small><b>${o.ic} ${FACILITIES[k].name}</b><span class="upr">${o.row[0]} <i>${o.row[1]}</i> → <em class="agv">${o.row[2]}</em></span>${o.x?`<small>${o.x}</small>`:""}<span class="goldt">${fmt(c)}</span></button>`;}).join("")}</div>
   <p class="meta">所持金: ${fmt(G.cash)}</p><div class="mfoot"><button class="btn ghost" data-act="closeModal">あとで</button></div>`};};
Object.assign(ACT,{upfirst:d=>{const o=upFirstOpt()[d.v];if(!o)return;const c0=G.cash;if(!buyFacility(G,d.v))return;save();AU.sfx("build");UI.modal={type:"upfirst",done:d.v,row:o.row,c0};render();}});
{const _t=ACT.tab;ACT.tab=function(d){const due=d&&d.v==="camp"&&upFirstDue();const r=_t.apply(this,arguments);if(due&&UI.tab==="camp"&&!UI.modal){gtMark("cp");featSeen("staff");featSeen("fac");UI.modal={type:"upfirst"};save();render();}return r;};}
