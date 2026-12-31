/* v1.91.494 hidden upgrade (Man, 16 Dec: "each mode its own coin, to trade for that mode's rewards — more variety in the economy").
   Three currencies in all: star shards (✦, the gacha) · tower coins (🌟, the Ladder and the monthly league) · battle marks (🏅, PvP).
   Each mode has its own shop: an outfit and a title only that mode sells, plus a few monthly-limited helpers (spark points, shards, EXP). */
const SHOP_CUR={tower:{n:"星コイン",ic:"🌟",k:"tcoin",get from(){return typeof dreamOn==="function"&&dreamOn()?"チャイじいちゃんの夢の階段、タッグチーム・ボスレイド、マスターリーグ":"タッグチーム・ボスレイド、マスターリーグ";}},pvp:{n:"戦章",ic:"🏅",k:"pmark",from:"シャドウバトル（PvP）"}};
const shopBal=(G,c)=>(G&&G[SHOP_CUR[c].k])||0;
function shopGain(G,c,n){if(!G||!n||!SHOP_CUR[c])return 0;const k=SHOP_CUR[c].k;G[k]=(G[k]||0)+n;return n;}
const shopOwn=(G,id)=>!!(G.shopOwn&&G.shopOwn[id]);
const shopMonth=()=>{const d=new Date();return d.getFullYear()*100+d.getMonth()+1;};
const shopUsed=(G,id)=>{const U=G.shopUse||{};const u=U[id];return u&&u.m===shopMonth()?u.n:0;};
function shopTitle(G){return G.ptitle||"";}
const shopXP=G=>{for(const f of Object.values(G.F))if(f&&f.camp==="player"&&f.canon&&typeof gainXP==="function")gainXP(G,f,150);};
const SHOP_ITEMS={
 tower:[
  {id:"tw_out",n:"星空の衣装",d:"満月を背負う夜色の紫の衣装 · ジムの全員が着られる",cost:300,once:1,give:G=>{(G.shopOwn=G.shopOwn||{}).tw_out=1;}},
  {id:"tw_title",n:"二つ名「夢の征服者」",d:"特別リングとシャドウバトルで表示されるジムの二つ名",cost:200,once:1,give:G=>{(G.shopOwn=G.shopOwn||{}).tw_title=1;G.ptitle="夢の征服者";}},
  {id:"tw_spark",n:"ガチャ回数券 +5",d:"5回分を加算 · 40回でSSRカードを1枚選べる",cost:150,month:2,give:G=>{G.spark=(G.spark||0)+5;}},
  {id:"tw_dust",n:"星のかけら ×40",d:"ジムのガチャに使う",cost:120,month:2,give:G=>{G.dust=(G.dust||0)+40;}},
  {id:"tw_xp",n:"特別練習の書",d:"メイン選手全員に経験値 +150（Arcの上限まで）",cost:100,month:3,give:shopXP}],
 pvp:[
  {id:"pv_out",n:"影の闘士の衣装",d:"影の力が燃え立つ黒の衣装 · ジムの全員が着られる",cost:400,once:1,give:G=>{(G.shopOwn=G.shopOwn||{}).pv_out=1;}},
  {id:"pv_title",n:"二つ名「影の王」",d:"特別リングとシャドウバトルで表示されるジムの二つ名",cost:250,once:1,give:G=>{(G.shopOwn=G.shopOwn||{}).pv_title=1;G.ptitle="影の王";}},
  {id:"pv_spark",n:"ガチャ回数券 +5",d:"5回分を加算 · 40回でSSRカードを1枚選べる",cost:120,month:2,give:G=>{G.spark=(G.spark||0)+5;}},
  {id:"pv_dust",n:"星のかけら ×40",d:"ジムのガチャに使う",cost:100,month:2,give:G=>{G.dust=(G.dust||0)+40;}},
  {id:"pv_xp",n:"特別練習の書",d:"メイン選手全員に経験値 +150（Arcの上限まで）",cost:80,month:3,give:shopXP}]};
/* the two shop outfits */
if(typeof OUTFITS!=="undefined"&&typeof upgOn==="function"&&upgOn())Object.assign(OUTFITS,{
  tw_out:{name:"星空の衣装",h:.7,s:.7,lm:.95,sw:"#5b5fd6",fx:"star",hint:"星のショップで交換",need:G=>shopOwn(G,"tw_out")},
  pv_out:{name:"影の闘士の衣装",h:.98,s:.75,lm:.7,sw:"#b3262e",fx:"ember",hint:"戦章ショップで交換（シャドウバトル）",need:G=>shopOwn(G,"pv_out")}});
function shopCan(G,c,it){if(it.once&&shopOwn(G,it.id))return "所有";if(it.month&&shopUsed(G,it.id)>=it.month)return "今月はもう交換済み";if(shopBal(G,c)<it.cost)return `${SHOP_CUR[c].ic} 足りない`;return "";}
function shopBuy(G,c,id){const it=(SHOP_ITEMS[c]||[]).find(x=>x.id===id);if(!it||shopCan(G,c,it))return false;G[SHOP_CUR[c].k]-=it.cost;
  if(it.month){G.shopUse=G.shopUse||{};const u=G.shopUse[id];G.shopUse[id]={m:shopMonth(),n:(u&&u.m===shopMonth()?u.n:0)+1};}it.give(G);return true;}
function shopHTML(m){const c=m.cur||"tower",C=SHOP_CUR[c],bal=shopBal(G,c);
  const rows=(SHOP_ITEMS[c]||[]).map(it=>{const why=shopCan(G,c,it),own=it.once&&shopOwn(G,it.id);
    return `<div class="shopit${own?" own":""}"><span><b>${esc(it.n)}</b><small>${esc(it.d)}</small>${it.month?`<em>月 ${it.month} 回 · 使用 ${shopUsed(G,it.id)}</em>`:""}</span>
      <button class="btn ${why?"":"gold"}" data-act="shopbuy" data-v="${c}:${it.id}" ${why?"disabled":""} aria-label="交換 ${esc(it.n)} ${it.cost} ${C.n}">${own?"所有":`${C.ic} ${it.cost}`}</button></div>`;}).join("");
  return `<div class="shopw"><div class="shoph"><h2>${C.ic} ショップ${C.n}</h2><b class="shopbal">${C.ic} ${bal.toLocaleString("en-US")}</b></div><p class="meta">入手：${C.n}、${C.from} · このショップでのみ使える</p>
    ${G.ptitle?`<p class="meta">今のジムの二つ名：“${esc(G.ptitle)}”</p>`:""}<div class="shopl">${rows}</div></div>
    <div class="mfoot">${m.back?`<button class="btn" data-act="${m.back.act}" data-v="${m.back.v||""}">戻る</button>`:""}<button class="btn primary" data-act="closeModal">閉じる</button></div>`;}
if(typeof UPG_MODAL!=="undefined")UPG_MODAL.shop=shopHTML;
if(typeof ACT!=="undefined")Object.assign(ACT,{
  shopopen:d=>{const [c,back,bv]=String(d.v||"tower").split(":");UI.modal={type:"shop",cur:c,back:back?{act:back,v:bv}:null};render();},
  shopbuy:d=>{const [c,id]=String(d.v).split(":");if(!upgOn())return;if(shopBuy(G,c,id)){const it=SHOP_ITEMS[c].find(x=>x.id===id);save();toast(`交換：${it.n}に読み込みました`);try{AU.sfx&&AU.sfx("gift");}catch(e){}}render();},
});
