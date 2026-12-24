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
  try{AU.startMusic&&AU.startMusic("date");}catch(e){}toast(`第${s.season}年目 第${s.wk}週に戻った。1セーブにつき1回だけ使える。ジムのお金に気をつけてね`);render();}});

/* ---- v1.91.495 (Man: "it has to warn hard — the player must have been shocked") bankruptcy warnings ----
   rules (engine weekFinish): broke if cash < -40,000 at the end of a week, or after 4 weeks in a row below 0 ending under -10,000.
   Easy mode never goes under (Kru Daeng rolls the shortfall into the camp debt). */
function bustRisk(G){if(!G||G.casual||G.ended||G.diff==="easy")return null;
  const net=(typeof weeklyNet==="function"?weeklyNet(G):0)-(G.debt>0?Math.min(5000,G.debt)/4:0),next=Math.round(G.cash+net),nw=next<0?(G.negWeeks||0)+1:0;
  const will=(nw>=4&&next<-10000)||next<-40000;if(G.cash>=0&&next>=0)return null;
  return {cash:G.cash,next,net:Math.round(net),wk:G.negWeeks||0,nw,will,gap:Math.max(0,Math.round(G.cash+40000))};}
const bustMoney=n=>(n<0?"-":"")+"฿"+Math.abs(Math.round(n)).toLocaleString();
function bustBannerHTML(){const r=bustRisk(G);if(!r)return "";
  const head=r.will?`🚨 今週が終わるとジムは破産する！`:r.cash<0?`⚠️ ジム閉鎖の危機 · マイナス ${Math.max(1,r.nw)}/4 週目`:`⚠️ 来週お金がマイナスになる`;
  const sub=r.will?`週末の予想残高 ${bustMoney(r.next)} · 週を終える前にお金を稼ごう`:`−฿40,000を超えると即閉鎖（あと余裕 ${bustMoney(r.gap)}）· マイナスが4週続き ฿10,000 を超えても閉鎖`;
  return `<div class="bustbar ${r.will?"hot":""}" role="alert"><div><b>${head}</b><small>${sub}</small></div><button class="btn sm" data-act="busthelp">お金の稼ぎ方 ▸</button></div>`;}
function bustHelpHTML(){const r=bustRisk(G)||{cash:G.cash,next:G.cash,wk:G.negWeeks||0,gap:0};
  return `<h2>ジムが持ちこたえられない</h2><p class="lead">現在の所持金 <b class="neg">${bustMoney(r.cash)}</b> · 週末の予想 <b class="${r.next<0?"neg":""}">${bustMoney(r.next)}</b></p>
  <div class="ctip big"><img src="${faceSrc("coach")}" alt=""><span><b>クルー・デーン：</b>ルールは2つだ。マイナスが4万を超えたらジムは即閉鎖。4週続けてマイナスで1万を超えても閉鎖だ。ジムが閉まればこのセーブは消える。急いで金を作れ</span></div>
  <ul class="mlist ewgo"><li><span>賞金の出る試合を受ける</span><button class="btn sm" data-act="bustgo" data-v="fights">試合画面へ ▸</button></li>
  ${typeof loanOk==="function"&&loanOk(G)?`<li><span>緊急融資 ${fmt(loanAmt(G))}（利息あり）</span><button class="btn sm" data-act="loan">借りる ▸</button></li>`:""}
  ${sellList(G).length?`<li><span>ジムの設備を売れば、すぐに半額が戻る</span><button class="btn sm" data-act="sellopen">急いで売る ▸</button></li>`:""}
  <li><span>支出を見て、いらないものを減らす</span><button class="btn sm" data-act="bustgo" data-v="money">お金の画面 ▸</button></li>
  <li><span>お金になるジム活動（ライブ販売、教室など）</span><button class="btn sm" data-act="bustgo" data-v="acts">ジム活動 ▸</button></li></ul>`;}
Object.assign(ACT,{busthelp:()=>{UI.modal={type:"busthelp"};render();},
  bustgo:d=>{UI.modal=null;if(d.v==="money"){UI.tab="camp";UI.csub="money";}else if(d.v==="acts"){UI.tab="home";if(ACT.campacts){ACT.campacts();return;}}else UI.tab="fights";render();}});
/* end-of-week: when this week would close the camp, ask twice */
{const _ew=ACT.endweek;ACT.endweek=d=>{const r=bustRisk(G);if(r&&r.will&&!UI.bustOk){UI.modal={type:"bustwarn",step:0};render();return;}UI.bustOk=false;return _ew(d);};
 Object.assign(ACT,{bustgo2:()=>{UI.modal={type:"bustwarn",step:1};render();},bustyes:()=>{UI.bustOk=true;UI.modal=null;ACT.endweek({});}});}
function bustWarnHTML(m){const r=bustRisk(G)||{next:G.cash};
  return m.step?`<h2>本当にいいの？</h2><p class="lead">ジムが閉まると、このセーブは消える${typeof canRewind==="function"?" （4週前に戻るボタンが1回だけ使える）":""}</p><div class="center endbtns"><button class="btn primary" data-act="busthelp">先にお金を作りに戻る</button><button class="btn danger" data-act="bustyes">リスクを承知で週を終える</button></div>`
  :`<h2>🚨 今週が終わるとジムは破産する</h2><p class="lead">週末の予想残高 <b class="neg">${bustMoney(r.next)}</b>。ジム閉鎖のラインを超えている</p>${bustHelpHTML().replace(/^<h2>.*?<\/h2><p class="lead">.*?<\/p>/s,"")}<div class="center endbtns"><button class="btn ghost" data-act="bustgo2">それでも週を終える</button></div>`;}

/* ---- v1.91.495 (Man: "ก + ค") tiered loan screen + emergency sale ---- */
function loanModalHTML(){const t=loanTier(G),nt=t+1,a=loanAmt(G),r=loanRate(G,nt),bal=(G.loan||0)+a,in8=Math.round(bal*(1+r)*(1+r)/100)*100;
  const side=nt>=3?"ヘルメット団がしょっちゅう市場に挑戦しに来る":nt===2?"ヘルメット団がさらに頻繁に市場に挑戦しに来る":"ヘルメット団がもっと頻繁に市場に挑戦しに来るようになる";
  return `<h2>緊急融資 · 段階 ${nt}位、${LOAN_TIERS}</h2><div class="loanbox px"><p>${t?"金ヘルメットの手下がにんまり笑う。「お得意さまですね。枠はいつでもご用意してますよ」":"金ヘルメットの手下が金色の名刺を差し出す。「即日融資、保証人不要、待ち時間なし」"}</p></div>
    <div class="kv-row"><span>借入額（ジムの経費4週分）</span><b class="num pos">${fmt(a)}</b></div>
    ${t?`<div class="kv-row"><span>今の借金</span><b class="num neg">${fmt(G.loan)}</b></div>`:""}
    <div class="kv-row"><span>利息${t?" （全額に対して）":""}</span><b class="num neg">${Math.round(r*100)}% 4週ごと（複利）</b></div>
    <div class="kv-row"><span>副作用</span><b class="warnt">${side}</b></div>
    <div class="ctip"><img src="${faceSrc("coach")}" alt=""><span><b>クルー・デーン：</b>まったく返さないと、8週後に借金は <b class="neg">${fmt(in8)}</b> になる。この金は立て直す時間を買うためのものだ。助かる道じゃないぞ</span></div>
    <p class="meta">お金の画面から少しずつ返せる · 全額返すと利息の段階はリセット</p>
    <div class="row2"><button class="btn" data-act="closeModal">やっぱりやめる</button><button class="btn red" data-act="loanyes">借りる ${fmt(a)}</button></div>`;}
function loanRowHTML(){const rows=[];
  if(G.loan>0){const pays=[5000,10000].filter(x=>x<G.loan);
    rows.push(`<div class="kv-row loanrow"><span>金ヘルメットの融資 ${fmt(G.loan)} · 段階 ${loanTier(G)}/${LOAN_TIERS} · 利息 ${Math.round(loanRate(G)*100)}% 4週ごと</span><span class="loanpay">${pays.map(x=>`<button class="btn sm" data-act="repayloan" data-v="${x}" ${G.cash<x?"disabled":""}>返す ${fmt(x)}</button>`).join("")}<button class="btn sm gold" data-act="repayloan" ${G.cash<G.loan?"disabled":""}>全額返す</button></span></div>`);}
  if(loanOk(G))rows.push(`<div class="kv-row loanrow"><span>お金が尽きそう · ${G.loan>0?`追加融資 段階 ${loanTier(G)+1} が利用可能`:"緊急融資が利用できる"} ${fmt(loanAmt(G))}</span><button class="btn sm red" data-act="loan">融資を見る</button></div>`);
  if((G.cash<LOAN_LOW)&&sellList(G).length)rows.push(`<div class="kv-row loanrow"><span>ジムの設備を売れば、すぐに半額が戻る</span><button class="btn sm" data-act="sellopen">急いで売る</button></div>`);
  return rows.join("");}
/* sellable: upgrades that only add training/recovery/season effects (rooms, class yard, ring, shrine, brand and shop stay — they hold people, stock or reputation) */
const SELL_FAC=["gym","recovery","kitchen","hill","video","clinic","sauna","lights","van","purifier","aircon","floodwall","airgym"];
function sellList(G){const L=[];if(!G||!G.fac)return L;
  for(const k of SELL_FAC){const F=FACILITIES[k],lv=G.fac[k]||0;if(!F||!lv)continue;
    const drop=campLevel({...G,fac:{...G.fac,[k]:lv-1}})<campLevel(G);
    L.push({id:"f:"+k,name:F.name+(F.cost.length>1?` （レベル ${lv} → ${lv-1})`:""),v:Math.round(F.cost[lv-1]/2/100)*100,drop});}
  const U=G.decorUnlocks||{};for(const sl in U)for(const key of U[sl]||[]){const D=CAMP_DECOR[sl]&&CAMP_DECOR[sl].items[key];if(D&&D.shop&&D.price>0)L.push({id:`d:${sl}:${key}`,name:D.name,v:Math.round(D.price/2/100)*100,drop:false});}
  return L;}
function sellDo(G,id){const it=sellList(G).find(x=>x.id===id);if(!it||it.drop)return 0;const p=id.split(":");
  if(p[0]==="f"){G.fac[p[1]]--;}else{G.decorUnlocks[p[1]]=G.decorUnlocks[p[1]].filter(x=>x!==p[2]);if(G.decor&&G.decor[p[1]]===p[2])delete G.decor[p[1]];}
  G.cash+=it.v;G.soldN=(G.soldN||0)+1;return it.v;}
function sellHTML(){const L=sellList(G);
  return `<h2>急いで売る</h2><p class="lead">すぐに半額が戻る · 売ったものは買い直すと定価 · 現在の所持金 <b class="${G.cash<0?"neg":""}">${fmt(G.cash)}</b></p>
  ${L.length?`<ul class="mlist ewgo selll">${L.map(x=>`<li><span>${esc(x.name)}<small>${x.drop?"売るとジムのレベルが下がるので売れない":`+${fmt(x.v)}`}</small></span><button class="btn sm" data-act="sellask" data-v="${x.id}" ${x.drop?"disabled":""}>売る</button></li>`).join("")}</ul>`:`<p class="meta">売れるものはまだない</p>`}`;}
Object.assign(ACT,{sellopen:()=>{UI.modal={type:"sell"};render();},
  sellask:d=>{const it=sellList(G).find(x=>x.id===d.v);if(!it||it.drop)return;UI.modal={type:"confirm",title:`売る：${it.name}?`,text:`受け取り ${fmt(it.v)}。すぐに入るが、その効果もなくなる`,ok:`売る +${fmt(it.v)}`,no:"キャンセル",noAct:"sellopen",yes:"sellok",id:it.id};render();},
  sellok:()=>{const m=UI.modal;if(!m||m.yes!=="sellok")return;const v=sellDo(G,m.id);if(v){AU.sfx&&AU.sfx("coin");save();toast(`売却完了。受け取り ${fmt(v)}`);}UI.modal={type:"sell"};render();}});
