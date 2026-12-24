/* v1.91.494 (Man, 16 Dec 2026 — a player asked whether a game over wipes the Christmas cards)
   1. The event vault: cards and outfits from time-limited events (Loy Krathong, Christmas) are also kept on this device,
      outside the save slots, so a new manager in any slot starts with them in the album and wardrobe.
      Nothing is written into G.ev, so a new save can still redeem the event code and play the event from the start.
   2. One rewind per save: when the camp goes bankrupt, the manager can go back about four weeks, once. */
const VAULT_KEY="mtm-vault";
function vaultGet(){try{return JSON.parse(localStorage.getItem(VAULT_KEY)||"null")||{cards:{},xmas:{dp:{}},loy:{}};}catch(e){return {cards:{},xmas:{dp:{}},loy:{}};}}
const vaultCard=id=>{const C=CARDS[id];return !!C&&(!!C.xg||!!C.lg||(typeof LOY_CARDS!=="undefined"&&LOY_CARDS.includes(id))||(typeof XFUN_CARD!=="undefined"&&id===XFUN_CARD));};
function vaultRecord(G){if(!G||G.casual||G.trial||G.__tmp)return;try{const V=vaultGet();let ch=0;V.cards=V.cards||{};V.xmas=V.xmas||{dp:{}};V.xmas.dp=V.xmas.dp||{};V.loy=V.loy||{};
  for(const id in (G.cards||{}))if(!V.cards[id]&&vaultCard(id)){V.cards[id]=1;ch=1;}
  const X=G.ev&&G.ev.xmas;if(X){if(X.dress&&!V.xmas.dress){V.xmas.dress=1;ch=1;}for(const id in (X.dp||{}))if(!V.xmas.dp[id]){V.xmas.dp[id]=1;ch=1;}if(X.fun&&!V.xmas.fun){V.xmas.fun=1;ch=1;}}
  const L=G.ev&&G.ev.loy;if(L&&L.dress)for(const id in L.dress)if(!V.loy[id]){V.loy[id]=1;ch=1;}
  if(ch)localStorage.setItem(VAULT_KEY,JSON.stringify(V));}catch(e){}}
function vaultApply(G){if(!G||G.casual)return;try{const V=vaultGet();G.cards=G.cards||{};for(const id in (V.cards||{}))if(CARDS[id]&&!G.cards[id])G.cards[id]={n:1,lv:1,wk:0,seen:true,vault:1};}catch(e){}}
const vaultLook=(k,f)=>{const V=vaultGet();if(k==="xfun")return !!(V.xmas&&V.xmas.fun);if(k==="xmas")return !!(V.xmas&&(V.xmas.dress||(f&&V.xmas.dp&&V.xmas.dp[f.id])));if(k==="loy")return !!(V.loy&&(f?V.loy[f.id]:Object.keys(V.loy).length));return false;};
["xmas","xfun","loy"].forEach(k=>{const O=typeof OUTFITS!=="undefined"&&OUTFITS[k];if(!O)return;const n=O.need;O.need=(G,f)=>{try{if(n&&n(G,f))return true;}catch(e){}return !!G&&!G.casual&&vaultLook(k,f);};});
{const _ng=newGame;newGame=function(o){const g=_ng(o);g.gid=g.gid||Date.now().toString(36)+Math.random().toString(36).slice(2,6);return g;};}
{const _fx=fixSave;fixSave=function(s){const r=_fx(s);const g=r||s;if(g&&!g.gid)g.gid="g"+(g.seed||0)+"_"+(g.savedAt||0).toString(36);if(g)vaultApply(g);if(g&&g.loan>0&&!g.loanTier)g.loanTier=1;return r;};}

/* every save: give this slot the vault's event items, add its own to the vault, keep a week-start copy for the rewind */
function vaultOnSave(i,G){if(!G||G.casual||G.trial||G.__tmp)return;vaultApply(G);vaultRecord(G);snapPush(i,G);}

/* ---- rewind: the last few week-start states of each slot, kept beside the slot ---- */
const snapKey=i=>`${SAVE_KEY}-s${i}-snap`;
function snapPush(i,G){if(!i||!G||G.casual||G.ended||!G.gid)return;try{const aw=absWeek(G);let A=JSON.parse(localStorage.getItem(snapKey(i))||"[]");A=A.filter(x=>x.gid===G.gid&&x.w<=aw);
  if(A.length&&A[A.length-1].w===aw)return; /* keep the first state of each week */
  A.push({gid:G.gid,w:aw,wk:G.week,season:G.season||1,json:JSON.stringify(G)});while(A.length>5)A.shift();const js=JSON.stringify(A);if(js.length>1.5e6){A.splice(0,A.length-2);}localStorage.setItem(snapKey(i),JSON.stringify(A));}catch(e){try{localStorage.removeItem(snapKey(i));}catch(x){}}} /* never let the copies crowd out a real save */
function snapFind(i,G){try{if(!G||!G.gid)return null;const aw=absWeek(G),A=JSON.parse(localStorage.getItem(snapKey(i))||"[]").filter(x=>x.gid===G.gid&&x.w<aw);if(!A.length)return null;
  return A.filter(x=>x.w<=aw-4).pop()||A[0];}catch(e){return null;}}
const canRewind=()=>!!G&&G.ended==="bankrupt"&&!G.rewound&&!G.casual&&!!snapFind(UI.slot,G);
Object.assign(ACT,{rewind:()=>{const s=snapFind(UI.slot,G);if(!s||G.rewound)return;let g;try{g=JSON.parse(s.json);}catch(e){return;}
  fixSave(g);g.rewound=1;g.ended=null;G=g;UI.ending=null;UI.modal=null;UI.scene=null;UI.fight=null;UI.tab="home";save();
  try{AU.startMusic&&AU.startMusic("date");}catch(e){}toast(`已回到第${s.season}年 ，第${s.wk}周 。每个存档只能用一次，也请注意拳馆的钱`);render();}});

/* ---- v1.91.495 (Man: "it has to warn hard — the player must have been shocked") bankruptcy warnings ----
   rules (engine weekFinish): broke if cash < -40,000 at the end of a week, or after 4 weeks in a row below 0 ending under -10,000.
   Easy mode never goes under (Kru Daeng rolls the shortfall into the camp debt). */
function bustRisk(G){if(!G||G.casual||G.ended||G.diff==="easy")return null;
  const net=(typeof weeklyNet==="function"?weeklyNet(G):0)-(G.debt>0?Math.min(5000,G.debt)/4:0),next=Math.round(G.cash+net),nw=next<0?(G.negWeeks||0)+1:0;
  const will=(nw>=4&&next<-10000)||next<-40000;if(G.cash>=0&&next>=0)return null;
  return {cash:G.cash,next,net:Math.round(net),wk:G.negWeeks||0,nw,will,gap:Math.max(0,Math.round(G.cash+40000))};}
const bustMoney=n=>(n<0?"-":"")+"฿"+Math.abs(Math.round(n)).toLocaleString();
function bustBannerHTML(){const r=bustRisk(G);if(!r)return "";
  const head=r.will?`🚨 本周结束后拳馆就会破产！`:r.cash<0?`⚠️ 拳馆有关门风险 · 连续负数第${Math.max(1,r.nw)}周  / 4`:`⚠️ 下周钱会变成负数`;
  const sub=r.will?`预计本周结束时剩下 ${bustMoney(r.next)} · 先赚钱再结束本周`:`负数超过 ฿40,000 立刻关门（现在还有余地 ${bustMoney(r.gap)}）· 连续4周负数且超过 ฿10,000 也会关门`;
  return `<div class="bustbar ${r.will?"hot":""}" role="alert"><div><b>${head}</b><small>${sub}</small></div><button class="btn sm" data-act="busthelp">赚钱办法 ▸</button></div>`;}
function bustHelpHTML(){const r=bustRisk(G)||{cash:G.cash,next:G.cash,wk:G.negWeeks||0,gap:0};
  return `<h2>拳馆快撑不下去了</h2><p class="lead">现在有 <b class="neg">${bustMoney(r.cash)}</b> · 本周结束时预计 <b class="${r.next<0?"neg":""}">${bustMoney(r.next)}</b></p>
  <div class="ctip big"><img src="${faceSrc("coach")}" alt=""><span><b>丹师傅：</b>规矩有两条。负数一超过四万，拳馆马上关门。连续四周负数而且超过一万，也一样关门。拳馆关了，这个存档就没了。快先去赚钱</span></div>
  <ul class="mlist ewgo"><li><span>接有奖金的比赛</span><button class="btn sm" data-act="bustgo" data-v="fights">去比赛页面 ▸</button></li>
  ${typeof loanOk==="function"&&loanOk(G)?`<li><span>借紧急贷款 ${fmt(loanAmt(G))} （有利息）</span><button class="btn sm" data-act="loan">借钱 ▸</button></li>`:""}
  ${sellList(G).length?`<li><span>卖掉拳馆设备，马上拿回一半的钱</span><button class="btn sm" data-act="sellopen">急着卖 ▸</button></li>`:""}
  <li><span>看看支出，减掉不必要的</span><button class="btn sm" data-act="bustgo" data-v="money">财务页面 ▸</button></li>
  <li><span>能赚钱的拳馆活动，例如直播卖货、开班教课</span><button class="btn sm" data-act="bustgo" data-v="acts">拳馆活动 ▸</button></li></ul>`;}
Object.assign(ACT,{busthelp:()=>{UI.modal={type:"busthelp"};render();},
  bustgo:d=>{UI.modal=null;if(d.v==="money"){UI.tab="camp";UI.csub="money";}else if(d.v==="acts"){UI.tab="home";if(ACT.campacts){ACT.campacts();return;}}else UI.tab="fights";render();}});
/* end-of-week: when this week would close the camp, ask twice */
{const _ew=ACT.endweek;ACT.endweek=d=>{const r=bustRisk(G);if(r&&r.will&&!UI.bustOk){UI.modal={type:"bustwarn",step:0};render();return;}UI.bustOk=false;return _ew(d);};
 Object.assign(ACT,{bustgo2:()=>{UI.modal={type:"bustwarn",step:1};render();},bustyes:()=>{UI.bustOk=true;UI.modal=null;ACT.endweek({});}});}
function bustWarnHTML(m){const r=bustRisk(G)||{next:G.cash};
  return m.step?`<h2>真的确定吗？</h2><p class="lead">拳馆一旦关门，这个存档就会被删除${typeof canRewind==="function"?" （回到4周前的按钮只能用一次）":""}</p><div class="center endbtns"><button class="btn primary" data-act="busthelp">先回去赚钱</button><button class="btn danger" data-act="bustyes">结束本周，接受风险</button></div>`
  :` <h2>🚨 结束本周，拳馆就会破产</h2><p class="lead">预计本周结束时剩下 <b class="neg">${bustMoney(r.next)}</b>，已超过拳馆关门的界线</p>${bustHelpHTML().replace(/^<h2>.*?<\/h2><p class="lead">.*?<\/p>/s,"")}<div class="center endbtns"><button class="btn ghost" data-act="bustgo2">还是要结束本周</button></div>`;}

/* ---- v1.91.495 (Man: "ก + ค") tiered loan screen + emergency sale ---- */
function loanModalHTML(){const t=loanTier(G),nt=t+1,a=loanAmt(G),r=loanRate(G,nt),bal=(G.loan||0)+a,in8=Math.round(bal*(1+r)*(1+r)/100)*100;
  const side=nt>=3?"安全帽帮经常来市场找碴":nt===2?"安全帽帮更常来市场找碴":"安全帽帮会越来越常来市场找碴";
  return `<h2>紧急贷款 · 第${nt}级  名，共 ${LOAN_TIERS}</h2><div class="loanbox px"><p>${t?"金盔老大的手下咧嘴一笑：“您是老主顾了，额度随时都给您留着”":"金盔老大的手下递上金色名片：“当天放款，不用担保，不用等”"}</p></div>
    <div class="kv-row"><span>借款（拳馆4周的开销）</span><b class="num pos">${fmt(a)}</b></div>
    ${t?`<div class="kv-row"><span>原有债务</span><b class="num neg">${fmt(G.loan)}</b></div>`:""}
    <div class="kv-row"><span>利息${t?" （对全额计算）":""}</span><b class="num neg">${Math.round(r*100)}% 每4周（复利）</b></div>
    <div class="kv-row"><span>副作用</span><b class="warnt">${side}</b></div>
    <div class="ctip"><img src="${faceSrc("coach")}" alt=""><span><b>丹师傅：</b>一毛不还的话，8周后债会变成 <b class="neg">${fmt(in8)}</b>。这笔钱是买时间让你翻盘的，不是活路</span></div>
    <p class="meta">可以在财务页面分期还 · 还清后利息等级从头算起</p>
    <div class="row2"><button class="btn" data-act="closeModal">还是算了</button><button class="btn red" data-act="loanyes">借 ${fmt(a)}</button></div>`;}
function loanRowHTML(){const rows=[];
  if(G.loan>0){const pays=[5000,10000].filter(x=>x<G.loan);
    rows.push(`<div class="kv-row loanrow"><span>金盔贷款 ${fmt(G.loan)} · 等级 ${loanTier(G)}/${LOAN_TIERS} · 利息 ${Math.round(loanRate(G)*100)}% 每4周</span><span class="loanpay">${pays.map(x=>`<button class="btn sm" data-act="repayloan" data-v="${x}" ${G.cash<x?"disabled":""}>还 ${fmt(x)}</button>`).join("")}<button class="btn sm gold" data-act="repayloan" ${G.cash<G.loan?"disabled":""}>全部还清</button></span></div>`);}
  if(loanOk(G))rows.push(`<div class="kv-row loanrow"><span>钱快用完了 · ${G.loan>0?`可以再借，等级 ${loanTier(G)+1} `:"可以使用紧急贷款"} ${fmt(loanAmt(G))}</span><button class="btn sm red" data-act="loan">查看贷款</button></div>`);
  if((G.cash<LOAN_LOW)&&sellList(G).length)rows.push(`<div class="kv-row loanrow"><span>卖掉拳馆设备，马上拿回一半的钱</span><button class="btn sm" data-act="sellopen">急着卖</button></div>`);
  return rows.join("");}
/* sellable: upgrades that only add training/recovery/season effects (rooms, class yard, ring, shrine, brand and shop stay — they hold people, stock or reputation) */
const SELL_FAC=["gym","recovery","kitchen","hill","video","clinic","sauna","lights","van","purifier","aircon","floodwall","airgym"];
function sellList(G){const L=[];if(!G||!G.fac)return L;
  for(const k of SELL_FAC){const F=FACILITIES[k],lv=G.fac[k]||0;if(!F||!lv)continue;
    const drop=campLevel({...G,fac:{...G.fac,[k]:lv-1}})<campLevel(G);
    L.push({id:"f:"+k,name:F.name+(F.cost.length>1?` （等级 ${lv} → ${lv-1})`:""),v:Math.round(F.cost[lv-1]/2/100)*100,drop});}
  const U=G.decorUnlocks||{};for(const sl in U)for(const key of U[sl]||[]){const D=CAMP_DECOR[sl]&&CAMP_DECOR[sl].items[key];if(D&&D.shop&&D.price>0)L.push({id:`d:${sl}:${key}`,name:D.name,v:Math.round(D.price/2/100)*100,drop:false});}
  return L;}
function sellDo(G,id){const it=sellList(G).find(x=>x.id===id);if(!it||it.drop)return 0;const p=id.split(":");
  if(p[0]==="f"){G.fac[p[1]]--;}else{G.decorUnlocks[p[1]]=G.decorUnlocks[p[1]].filter(x=>x!==p[2]);if(G.decor&&G.decor[p[1]]===p[2])delete G.decor[p[1]];}
  G.cash+=it.v;G.soldN=(G.soldN||0)+1;return it.v;}
function sellHTML(){const L=sellList(G);
  return `<h2>紧急出售</h2><p class="lead">立刻拿回半价 · 卖掉后要用原价重买 · 现在有 <b class="${G.cash<0?"neg":""}">${fmt(G.cash)}</b></p>
  ${L.length?`<ul class="mlist ewgo selll">${L.map(x=>`<li><span>${esc(x.name)}<small>${x.drop?"卖掉会让拳馆等级下降，不能卖":`+${fmt(x.v)}`}</small></span><button class="btn sm" data-act="sellask" data-v="${x.id}" ${x.drop?"disabled":""}>出售</button></li>`).join("")}</ul>`:`<p class="meta">还没有能卖的东西</p>`}`;}
Object.assign(ACT,{sellopen:()=>{UI.modal={type:"sell"};render();},
  sellask:d=>{const it=sellList(G).find(x=>x.id===d.v);if(!it||it.drop)return;UI.modal={type:"confirm",title:`出售：${it.name}?`,text:`，获得 ${fmt(it.v)}，立刻到账，它的效果也会消失`,ok:`出售 +${fmt(it.v)}`,no:"取消",noAct:"sellopen",yes:"sellok",id:it.id};render();},
  sellok:()=>{const m=UI.modal;if(!m||m.yes!=="sellok")return;const v=sellDo(G,m.id);if(v){AU.sfx&&AU.sfx("coin");save();toast(`已出售，获得 ${fmt(v)}`);}UI.modal={type:"sell"};render();}});
