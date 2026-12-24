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
  try{AU.startMusic&&AU.startMusic("date");}catch(e){}toast(`Went back to year ${s.season} in week ${s.wk} — you can only do this once per save, so watch the camp's cash`);render();}});

/* ---- v1.91.495 (Man: "it has to warn hard — the player must have been shocked") bankruptcy warnings ----
   rules (engine weekFinish): broke if cash < -40,000 at the end of a week, or after 4 weeks in a row below 0 ending under -10,000.
   Easy mode never goes under (Kru Daeng rolls the shortfall into the camp debt). */
function bustRisk(G){if(!G||G.casual||G.ended||G.diff==="easy")return null;
  const net=(typeof weeklyNet==="function"?weeklyNet(G):0)-(G.debt>0?Math.min(5000,G.debt)/4:0),next=Math.round(G.cash+net),nw=next<0?(G.negWeeks||0)+1:0;
  const will=(nw>=4&&next<-10000)||next<-40000;if(G.cash>=0&&next>=0)return null;
  return {cash:G.cash,next,net:Math.round(net),wk:G.negWeeks||0,nw,will,gap:Math.max(0,Math.round(G.cash+40000))};}
const bustMoney=n=>(n<0?"-":"")+"฿"+Math.abs(Math.round(n)).toLocaleString();
function bustBannerHTML(){const r=bustRisk(G);if(!r)return "";
  const head=r.will?`🚨 Ending this week will bankrupt the camp!`:r.cash<0?`⚠️ Camp at risk · in the red, week ${Math.max(1,r.nw)} of 4`:`⚠️ Cash goes negative next week`;
  const sub=r.will?`Expected cash at the end of the week: ${bustMoney(r.next)} · get money before you end the week`:`Over ฿40,000 under closes the camp at once (room left: ${bustMoney(r.gap)}) · 4 weeks in a row in the red and over ฿10,000 under also closes it`;
  return `<div class="bustbar ${r.will?"hot":""}" role="alert"><div><b>${head}</b><small>${sub}</small></div><button class="btn sm" data-act="busthelp">Ways to get money ▸</button></div>`;}
function bustHelpHTML(){const r=bustRisk(G)||{cash:G.cash,next:G.cash,wk:G.negWeeks||0,gap:0};
  return `<h2>The camp won't survive like this</h2><p class="lead">Cash now <b class="neg">${bustMoney(r.cash)}</b> · expected at week's end <b class="${r.next<0?"neg":""}">${bustMoney(r.next)}</b></p>
  <div class="ctip big"><img src="${faceSrc("coach")}" alt=""><span><b>Kru Daeng:</b> Two rules. More than 40,000 under and the camp closes on the spot. Four weeks in a row in the red and more than 10,000 under, it closes too. If the camp closes, this save is gone. Find money now.</span></div>
  <ul class="mlist ewgo"><li><span>Take fights with prize money</span><button class="btn sm" data-act="bustgo" data-v="fights">Fights ▸</button></li>
  ${typeof loanOk==="function"&&loanOk(G)?`<li><span>Quick loan ${fmt(loanAmt(G))} (with interest)</span><button class="btn sm" data-act="loan">Borrow ▸</button></li>`:""}
  ${sellList(G).length?`<li><span>Sell camp items for half price, right away</span><button class="btn sm" data-act="sellopen">Emergency sale ▸</button></li>`:""}
  <li><span>Check your costs and cut what you don't need</span><button class="btn sm" data-act="bustgo" data-v="money">Finances ▸</button></li>
  <li><span>Camp activities that earn money, like live selling or classes</span><button class="btn sm" data-act="bustgo" data-v="acts">Camp activities ▸</button></li></ul>`;}
Object.assign(ACT,{busthelp:()=>{UI.modal={type:"busthelp"};render();},
  bustgo:d=>{UI.modal=null;if(d.v==="money"){UI.tab="camp";UI.csub="money";}else if(d.v==="acts"){UI.tab="home";if(ACT.campacts){ACT.campacts();return;}}else UI.tab="fights";render();}});
/* end-of-week: when this week would close the camp, ask twice */
{const _ew=ACT.endweek;ACT.endweek=d=>{const r=bustRisk(G);if(r&&r.will&&!UI.bustOk){UI.modal={type:"bustwarn",step:0};render();return;}UI.bustOk=false;return _ew(d);};
 Object.assign(ACT,{bustgo2:()=>{UI.modal={type:"bustwarn",step:1};render();},bustyes:()=>{UI.bustOk=true;UI.modal=null;ACT.endweek({});}});}
function bustWarnHTML(m){const r=bustRisk(G)||{next:G.cash};
  return m.step?`<h2>Are you really sure?</h2><p class="lead">If the camp closes, this save slot is deleted ${typeof canRewind==="function"?" (you get one 'go back 4 weeks' per save)":""}</p><div class="center endbtns"><button class="btn primary" data-act="busthelp">Go find money first</button><button class="btn danger" data-act="bustyes">End the week and take the risk</button></div>`
  :`<h2>🚨 Ending this week will bankrupt the camp</h2><p class="lead">Expected cash at the end of the week: <b class="neg">${bustMoney(r.next)}</b>, past the line where the camp closes</p>${bustHelpHTML().replace(/^<h2>.*?<\/h2><p class="lead">.*?<\/p>/s,"")}<div class="center endbtns"><button class="btn ghost" data-act="bustgo2">End the week anyway</button></div>`;}

/* ---- v1.91.495 (Man: "ก + ค") tiered loan screen + emergency sale ---- */
function loanModalHTML(){const t=loanTier(G),nt=t+1,a=loanAmt(G),r=loanRate(G,nt),bal=(G.loan||0)+a,in8=Math.round(bal*(1+r)*(1+r)/100)*100;
  const side=nt>=3?"The helmet gang will be at the market all the time":nt===2?"The helmet gang will show up at the market even more":"The helmet gang will come challenge you at the market more often";
  return `<h2>Quick loan · tier ${nt} of ${LOAN_TIERS}</h2><div class="loanbox px"><p>${t?"The Gold Helmet runner grins: \"A regular! Your credit's always ready.\"":"A Gold Helmet runner hands you a gold business card: \"Fast cash. No guarantor. No waiting.\""}</p></div>
    <div class="kv-row"><span>Borrow (4 weeks of camp costs)</span><b class="num pos">${fmt(a)}</b></div>
    ${t?`<div class="kv-row"><span>Current debt</span><b class="num neg">${fmt(G.loan)}</b></div>`:""}
    <div class="kv-row"><span>Interest ${t?" (on the whole balance)":""}</span><b class="num neg">${Math.round(r*100)}% every 4 weeks (compounding)</b></div>
    <div class="kv-row"><span>Side effect</span><b class="warnt">${side}</b></div>
    <div class="ctip"><img src="${faceSrc("coach")}" alt=""><span><b>Kru Daeng:</b> Pay nothing back and in 8 weeks this grows to <b class="neg">${fmt(in8)}</b>. This money buys you time to fix things, it won't save you.</span></div>
    <p class="meta">Pay back bit by bit on the Finances page · The rate tier resets once it's all paid</p>
    <div class="row2"><button class="btn" data-act="closeModal">Better not</button><button class="btn red" data-act="loanyes">Borrow ${fmt(a)}</button></div>`;}
function loanRowHTML(){const rows=[];
  if(G.loan>0){const pays=[5000,10000].filter(x=>x<G.loan);
    rows.push(`<div class="kv-row loanrow"><span>Gold Helmet loan ${fmt(G.loan)} · rank ${loanTier(G)}/${LOAN_TIERS} · interest ${Math.round(loanRate(G)*100)} every 4 weeks</span><span class="loanpay">${pays.map(x=>`<button class="btn sm" data-act="repayloan" data-v="${x}" ${G.cash<x?"disabled":""}>Pay ${fmt(x)}</button>`).join("")}<button class="btn sm gold" data-act="repayloan" ${G.cash<G.loan?"disabled":""}>Pay back all</button></span></div>`);}
  if(loanOk(G))rows.push(`<div class="kv-row loanrow"><span>Money's running out · ${G.loan>0?` Borrow more, tier ${loanTier(G)+1} is open`:"A quick loan is on offer"} ${fmt(loanAmt(G))}</span><button class="btn sm red" data-act="loan">See the loan</button></div>`);
  if((G.cash<LOAN_LOW)&&sellList(G).length)rows.push(`<div class="kv-row loanrow"><span>Sell camp items for half price, right away</span><button class="btn sm" data-act="sellopen">Emergency sale</button></div>`);
  return rows.join("");}
/* sellable: upgrades that only add training/recovery/season effects (rooms, class yard, ring, shrine, brand and shop stay — they hold people, stock or reputation) */
const SELL_FAC=["gym","recovery","kitchen","hill","video","clinic","sauna","lights","van","purifier","aircon","floodwall","airgym"];
function sellList(G){const L=[];if(!G||!G.fac)return L;
  for(const k of SELL_FAC){const F=FACILITIES[k],lv=G.fac[k]||0;if(!F||!lv)continue;
    const drop=campLevel({...G,fac:{...G.fac,[k]:lv-1}})<campLevel(G);
    L.push({id:"f:"+k,name:F.name+(F.cost.length>1?` (level ${lv} → ${lv-1})`:""),v:Math.round(F.cost[lv-1]/2/100)*100,drop});}
  const U=G.decorUnlocks||{};for(const sl in U)for(const key of U[sl]||[]){const D=CAMP_DECOR[sl]&&CAMP_DECOR[sl].items[key];if(D&&D.shop&&D.price>0)L.push({id:`d:${sl}:${key}`,name:D.name,v:Math.round(D.price/2/100)*100,drop:false});}
  return L;}
function sellDo(G,id){const it=sellList(G).find(x=>x.id===id);if(!it||it.drop)return 0;const p=id.split(":");
  if(p[0]==="f"){G.fac[p[1]]--;}else{G.decorUnlocks[p[1]]=G.decorUnlocks[p[1]].filter(x=>x!==p[2]);if(G.decor&&G.decor[p[1]]===p[2])delete G.decor[p[1]];}
  G.cash+=it.v;G.soldN=(G.soldN||0)+1;return it.v;}
function sellHTML(){const L=sellList(G);
  return `<h2>Emergency sale</h2><p class="lead">Get half the price back right away · Buying it again costs full price · Cash now <b class="${G.cash<0?"neg":""}">${fmt(G.cash)}</b></p>
  ${L.length?`<ul class="mlist ewgo selll">${L.map(x=>`<li><span>${esc(x.name)}<small>${x.drop?"Selling this would drop the camp level":`+${fmt(x.v)}`}</small></span><button class="btn sm" data-act="sellask" data-v="${x.id}" ${x.drop?"disabled":""}>Sell</button></li>`).join("")}</ul>`:`<p class="meta">Nothing to sell yet</p>`}`;}
Object.assign(ACT,{sellopen:()=>{UI.modal={type:"sell"};render();},
  sellask:d=>{const it=sellList(G).find(x=>x.id===d.v);if(!it||it.drop)return;UI.modal={type:"confirm",title:`Sell ${it.name}?`,text:`You get ${fmt(it.v)} right away. Its effect goes with it.`,ok:`Sell +${fmt(it.v)}`,no:"Cancel",noAct:"sellopen",yes:"sellok",id:it.id};render();},
  sellok:()=>{const m=UI.modal;if(!m||m.yes!=="sellok")return;const v=sellDo(G,m.id);if(v){AU.sfx&&AU.sfx("coin");save();toast(`Sold for ${fmt(v)}`);}UI.modal={type:"sell"};render();}});
