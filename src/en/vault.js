/* v1.91.494 (Man, 16 Dec 2026 — a player asked whether a game over wipes the Christmas cards)
   1. The event vault: cards and outfits from time-limited events (Loy Krathong, Christmas) are also kept on this device,
      outside the save slots, so a new manager in any slot starts with them in the album and wardrobe.
      Nothing is written into G.ev, so a new save can still redeem the event code and play the event from the start.
   2. One rewind per save: when the camp goes bankrupt, the manager can go back about four weeks, once. */
const VAULT_KEY="mtm-vault";
function vaultGet(){try{return JSON.parse(localStorage.getItem(VAULT_KEY)||"null")||{cards:{},xmas:{dp:{}},loy:{}};}catch(e){return {cards:{},xmas:{dp:{}},loy:{}};}}
const vaultCard=id=>{const C=CARDS[id];return !!C&&(!!C.xg||!!C.lg||(typeof LOY_CARDS!=="undefined"&&LOY_CARDS.includes(id))||(typeof XFUN_CARD!=="undefined"&&id===XFUN_CARD));};
function vaultRecord(G){if(!G||G.casual||G.__tmp)return;try{const V=vaultGet();let ch=0;V.cards=V.cards||{};V.xmas=V.xmas||{dp:{}};V.xmas.dp=V.xmas.dp||{};V.loy=V.loy||{};
  for(const id in (G.cards||{}))if(!V.cards[id]&&vaultCard(id)){V.cards[id]=1;ch=1;}
  const X=G.ev&&G.ev.xmas;if(X){if(X.dress&&!V.xmas.dress){V.xmas.dress=1;ch=1;}for(const id in (X.dp||{}))if(!V.xmas.dp[id]){V.xmas.dp[id]=1;ch=1;}if(X.fun&&!V.xmas.fun){V.xmas.fun=1;ch=1;}}
  const L=G.ev&&G.ev.loy;if(L&&L.dress)for(const id in L.dress)if(!V.loy[id]){V.loy[id]=1;ch=1;}
  if(ch)localStorage.setItem(VAULT_KEY,JSON.stringify(V));}catch(e){}}
function vaultApply(G){if(!G||G.casual)return;try{const V=vaultGet();G.cards=G.cards||{};for(const id in (V.cards||{}))if(CARDS[id]&&!G.cards[id])G.cards[id]={n:1,lv:1,wk:0,seen:true,vault:1};}catch(e){}}
const vaultLook=(k,f)=>{const V=vaultGet();if(k==="xfun")return !!(V.xmas&&V.xmas.fun);if(k==="xmas")return !!(V.xmas&&(V.xmas.dress||(f&&V.xmas.dp&&V.xmas.dp[f.id])));if(k==="loy")return !!(V.loy&&(f?V.loy[f.id]:Object.keys(V.loy).length));return false;};
["xmas","xfun","loy"].forEach(k=>{const O=typeof OUTFITS!=="undefined"&&OUTFITS[k];if(!O)return;const n=O.need;O.need=(G,f)=>{try{if(n&&n(G,f))return true;}catch(e){}return !!G&&!G.casual&&vaultLook(k,f);};});
{const _ng=newGame;newGame=function(o){const g=_ng(o);g.gid=g.gid||Date.now().toString(36)+Math.random().toString(36).slice(2,6);return g;};}
{const _fx=fixSave;fixSave=function(s){const r=_fx(s);const g=r||s;if(g&&!g.gid)g.gid="g"+(g.seed||0)+"_"+(g.savedAt||0).toString(36);if(g)vaultApply(g);return r;};}

/* every save: give this slot the vault's event items, add its own to the vault, keep a week-start copy for the rewind */
function vaultOnSave(i,G){if(!G||G.casual||G.__tmp)return;vaultApply(G);vaultRecord(G);snapPush(i,G);}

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
