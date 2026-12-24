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
  try{AU.startMusic&&AU.startMusic("date");}catch(e){}toast(`ย้อนกลับไปปีที่ ${s.season} สัปดาห์ที่ ${s.wk} แล้ว ใช้ได้ครั้งเดียวต่อเซฟ ระวังเงินในค่ายด้วยนะ`);render();}});

/* ---- v1.91.495 (Man: "it has to warn hard — the player must have been shocked") bankruptcy warnings ----
   rules (engine weekFinish): broke if cash < -40,000 at the end of a week, or after 4 weeks in a row below 0 ending under -10,000.
   Easy mode never goes under (Kru Daeng rolls the shortfall into the camp debt). */
function bustRisk(G){if(!G||G.casual||G.ended||G.diff==="easy")return null;
  const net=(typeof weeklyNet==="function"?weeklyNet(G):0)-(G.debt>0?Math.min(5000,G.debt)/4:0),next=Math.round(G.cash+net),nw=next<0?(G.negWeeks||0)+1:0;
  const will=(nw>=4&&next<-10000)||next<-40000;if(G.cash>=0&&next>=0)return null;
  return {cash:G.cash,next,net:Math.round(net),wk:G.negWeeks||0,nw,will,gap:Math.max(0,Math.round(G.cash+40000))};}
const bustMoney=n=>(n<0?"-":"")+"฿"+Math.abs(Math.round(n)).toLocaleString();
function bustBannerHTML(){const r=bustRisk(G);if(!r)return "";
  const head=r.will?`🚨 จบสัปดาห์นี้ ค่ายจะล้มละลาย!`:r.cash<0?`⚠️ ค่ายเสี่ยงปิด · เงินติดลบสัปดาห์ที่ ${Math.max(1,r.nw)} จาก 4`:`⚠️ สัปดาห์หน้าเงินจะติดลบ`;
  const sub=r.will?`คาดว่าจบสัปดาห์เงินจะเหลือ ${bustMoney(r.next)} · หาเงินก่อนกดจบสัปดาห์`:`ติดลบเกิน ฿40,000 ปิดทันที (ตอนนี้เหลือที่ว่างอีก ${bustMoney(r.gap)}) · ติดลบ 4 สัปดาห์ติดและเกิน ฿10,000 ก็ปิด`;
  return `<div class="bustbar ${r.will?"hot":""}" role="alert"><div><b>${head}</b><small>${sub}</small></div><button class="btn sm" data-act="busthelp">ทางหาเงิน ▸</button></div>`;}
function bustHelpHTML(){const r=bustRisk(G)||{cash:G.cash,next:G.cash,wk:G.negWeeks||0,gap:0};
  return `<h2>ค่ายกำลังจะไปไม่รอด</h2><p class="lead">เงินตอนนี้ <b class="neg">${bustMoney(r.cash)}</b> · จบสัปดาห์คาดว่า <b class="${r.next<0?"neg":""}">${bustMoney(r.next)}</b></p>
  <div class="ctip big"><img src="${faceSrc("coach")}" alt=""><span><b>ครูแดง:</b> กติกามีสองข้อนะ ติดลบเกินสี่หมื่นเมื่อไหร่ ค่ายปิดทันที กับติดลบสี่สัปดาห์ติดกันจนเกินหมื่น ก็ปิดเหมือนกัน ค่ายปิดแล้วเซฟช่องนี้หายนะ รีบหาเงินก่อน</span></div>
  <ul class="mlist ewgo"><li><span>รับไฟต์ที่มีเงินรางวัล</span><button class="btn sm" data-act="bustgo" data-v="fights">ไปหน้าไฟต์ ▸</button></li>
  ${typeof loanOk==="function"&&loanOk(G)?`<li><span>กู้เงินด่วน ${fmt(loanAmt(G))} (มีดอกเบี้ย)</span><button class="btn sm" data-act="loan">กู้เงิน ▸</button></li>`:""}
  ${sellList(G).length?`<li><span>ขายของในค่าย ได้เงินคืนครึ่งราคาทันที</span><button class="btn sm" data-act="sellopen">ขายของด่วน ▸</button></li>`:""}
  <li><span>ดูรายจ่ายแล้วลดสิ่งที่ไม่จำเป็น</span><button class="btn sm" data-act="bustgo" data-v="money">หน้าการเงิน ▸</button></li>
  <li><span>กิจกรรมค่ายที่ได้เงิน เช่น ไลฟ์ขายของ สอนคลาส</span><button class="btn sm" data-act="bustgo" data-v="acts">กิจกรรมค่าย ▸</button></li></ul>`;}
Object.assign(ACT,{busthelp:()=>{UI.modal={type:"busthelp"};render();},
  bustgo:d=>{UI.modal=null;if(d.v==="money"){UI.tab="camp";UI.csub="money";}else if(d.v==="acts"){UI.tab="home";if(ACT.campacts){ACT.campacts();return;}}else UI.tab="fights";render();}});
/* end-of-week: when this week would close the camp, ask twice */
{const _ew=ACT.endweek;ACT.endweek=d=>{const r=bustRisk(G);if(r&&r.will&&!UI.bustOk){UI.modal={type:"bustwarn",step:0};render();return;}UI.bustOk=false;return _ew(d);};
 Object.assign(ACT,{bustgo2:()=>{UI.modal={type:"bustwarn",step:1};render();},bustyes:()=>{UI.bustOk=true;UI.modal=null;ACT.endweek({});}});}
function bustWarnHTML(m){const r=bustRisk(G)||{next:G.cash};
  return m.step?`<h2>ยืนยันจริง ๆ ใช่ไหม?</h2><p class="lead">ถ้าค่ายปิด เซฟช่องนี้จะถูกลบ${typeof canRewind==="function"?" (มีปุ่มย้อนกลับ 4 สัปดาห์ให้ใช้ได้ครั้งเดียว)":""}</p><div class="center endbtns"><button class="btn primary" data-act="busthelp">กลับไปหาเงินก่อน</button><button class="btn danger" data-act="bustyes">จบสัปดาห์ ยอมรับความเสี่ยง</button></div>`
  :`<h2>🚨 จบสัปดาห์นี้ ค่ายจะล้มละลาย</h2><p class="lead">คาดว่าจบสัปดาห์เงินจะเหลือ <b class="neg">${bustMoney(r.next)}</b> ซึ่งเกินเส้นที่ค่ายจะปิด</p>${bustHelpHTML().replace(/^<h2>.*?<\/h2><p class="lead">.*?<\/p>/s,"")}<div class="center endbtns"><button class="btn ghost" data-act="bustgo2">ยังจะจบสัปดาห์</button></div>`;}

/* ---- v1.91.495 (Man: "ก + ค") tiered loan screen + emergency sale ---- */
function loanModalHTML(){const t=loanTier(G),nt=t+1,a=loanAmt(G),r=loanRate(G,nt),bal=(G.loan||0)+a,in8=Math.round(bal*(1+r)*(1+r)/100)*100;
  const side=nt>=3?"พวกหมวกกันน็อกมาท้าที่ตลาดบ่อยมาก":nt===2?"พวกหมวกกันน็อกมาท้าที่ตลาดบ่อยขึ้นอีก":"พวกหมวกกันน็อกจะมาท้าที่ตลาดบ่อยขึ้น";
  return `<h2>เงินกู้ด่วน · ขั้นที่ ${nt} จาก ${LOAN_TIERS}</h2><div class="loanbox px"><p>${t?"ลูกน้องหมวกทองยิ้มกว้าง \"ลูกค้าประจำนี่นา วงเงินพร้อมเสมอ\"":"ลูกน้องหมวกทองยื่นนามบัตรสีทองมาให้ \"เงินด่วน ไม่ต้องค้ำ ไม่ต้องรอ\""}</p></div>
    <div class="kv-row"><span>ยืม (ค่าใช้จ่ายค่าย 4 สัปดาห์)</span><b class="num pos">${fmt(a)}</b></div>
    ${t?`<div class="kv-row"><span>หนี้เดิม</span><b class="num neg">${fmt(G.loan)}</b></div>`:""}
    <div class="kv-row"><span>ดอกเบี้ย${t?" (คิดทั้งก้อน)":""}</span><b class="num neg">${Math.round(r*100)}% ทุก 4 สัปดาห์ (ทบต้น)</b></div>
    <div class="kv-row"><span>ผลข้างเคียง</span><b class="warnt">${side}</b></div>
    <div class="ctip"><img src="${faceSrc("coach")}" alt=""><span><b>ครูแดง:</b> ถ้าไม่คืนเลย อีก 8 สัปดาห์หนี้จะโตเป็น <b class="neg">${fmt(in8)}</b> เงินนี้ซื้อเวลาให้แก้เกมนะ ไม่ใช่ทางรอด</span></div>
    <p class="meta">ทยอยคืนได้ที่หน้าการเงิน · ขั้นดอกเบี้ยกลับไปเริ่มใหม่เมื่อคืนครบ</p>
    <div class="row2"><button class="btn" data-act="closeModal">ไม่เอาดีกว่า</button><button class="btn red" data-act="loanyes">กู้ ${fmt(a)}</button></div>`;}
function loanRowHTML(){const rows=[];
  if(G.loan>0){const pays=[5000,10000].filter(x=>x<G.loan);
    rows.push(`<div class="kv-row loanrow"><span>เงินกู้หมวกทอง ${fmt(G.loan)} · ขั้น ${loanTier(G)}/${LOAN_TIERS} · ดอก ${Math.round(loanRate(G)*100)}% ทุก 4 สัปดาห์</span><span class="loanpay">${pays.map(x=>`<button class="btn sm" data-act="repayloan" data-v="${x}" ${G.cash<x?"disabled":""}>คืน ${fmt(x)}</button>`).join("")}<button class="btn sm gold" data-act="repayloan" ${G.cash<G.loan?"disabled":""}>คืนทั้งหมด</button></span></div>`);}
  if(loanOk(G))rows.push(`<div class="kv-row loanrow"><span>เงินใกล้หมด · ${G.loan>0?`กู้เพิ่มขั้นที่ ${loanTier(G)+1} ได้`:"มีเงินกู้ด่วนให้ยืม"} ${fmt(loanAmt(G))}</span><button class="btn sm red" data-act="loan">ดูเงินกู้</button></div>`);
  if((G.cash<LOAN_LOW)&&sellList(G).length)rows.push(`<div class="kv-row loanrow"><span>ขายของในค่าย ได้เงินคืนครึ่งราคาทันที</span><button class="btn sm" data-act="sellopen">ขายของด่วน</button></div>`);
  return rows.join("");}
/* sellable: upgrades that only add training/recovery/season effects (rooms, class yard, ring, shrine, brand and shop stay — they hold people, stock or reputation) */
const SELL_FAC=["gym","recovery","kitchen","hill","video","clinic","sauna","lights","van","purifier","aircon","floodwall","airgym"];
function sellList(G){const L=[];if(!G||!G.fac)return L;
  for(const k of SELL_FAC){const F=FACILITIES[k],lv=G.fac[k]||0;if(!F||!lv)continue;
    const drop=campLevel({...G,fac:{...G.fac,[k]:lv-1}})<campLevel(G);
    L.push({id:"f:"+k,name:F.name+(F.cost.length>1?` (ระดับ ${lv} → ${lv-1})`:""),v:Math.round(F.cost[lv-1]/2/100)*100,drop});}
  const U=G.decorUnlocks||{};for(const sl in U)for(const key of U[sl]||[]){const D=CAMP_DECOR[sl]&&CAMP_DECOR[sl].items[key];if(D&&D.shop&&D.price>0)L.push({id:`d:${sl}:${key}`,name:D.name,v:Math.round(D.price/2/100)*100,drop:false});}
  return L;}
function sellDo(G,id){const it=sellList(G).find(x=>x.id===id);if(!it||it.drop)return 0;const p=id.split(":");
  if(p[0]==="f"){G.fac[p[1]]--;}else{G.decorUnlocks[p[1]]=G.decorUnlocks[p[1]].filter(x=>x!==p[2]);if(G.decor&&G.decor[p[1]]===p[2])delete G.decor[p[1]];}
  G.cash+=it.v;G.soldN=(G.soldN||0)+1;return it.v;}
function sellHTML(){const L=sellList(G);
  return `<h2>ขายของด่วน</h2><p class="lead">ได้เงินคืนครึ่งราคาทันที · ของที่ขายแล้วต้องซื้อใหม่ราคาเต็ม · เงินตอนนี้ <b class="${G.cash<0?"neg":""}">${fmt(G.cash)}</b></p>
  ${L.length?`<ul class="mlist ewgo selll">${L.map(x=>`<li><span>${esc(x.name)}<small>${x.drop?"ขายแล้วระดับค่ายจะตก ขายไม่ได้":`+${fmt(x.v)}`}</small></span><button class="btn sm" data-act="sellask" data-v="${x.id}" ${x.drop?"disabled":""}>ขาย</button></li>`).join("")}</ul>`:`<p class="meta">ยังไม่มีของที่ขายได้</p>`}`;}
Object.assign(ACT,{sellopen:()=>{UI.modal={type:"sell"};render();},
  sellask:d=>{const it=sellList(G).find(x=>x.id===d.v);if(!it||it.drop)return;UI.modal={type:"confirm",title:`ขาย${it.name}?`,text:`ได้เงิน ${fmt(it.v)} ทันที ผลของมันจะหายไปด้วย`,ok:`ขาย +${fmt(it.v)}`,no:"ยกเลิก",noAct:"sellopen",yes:"sellok",id:it.id};render();},
  sellok:()=>{const m=UI.modal;if(!m||m.yes!=="sellok")return;const v=sellDo(G,m.id);if(v){AU.sfx&&AU.sfx("coin");save();toast(`ขายแล้ว ได้เงิน ${fmt(v)}`);}UI.modal={type:"sell"};render();}});
