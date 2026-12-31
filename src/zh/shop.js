/* v1.91.494 hidden upgrade (Man, 16 Dec: "each mode its own coin, to trade for that mode's rewards — more variety in the economy").
   Three currencies in all: star shards (✦, the gacha) · tower coins (🌟, the Ladder and the monthly league) · battle marks (🏅, PvP).
   Each mode has its own shop: an outfit and a title only that mode sells, plus a few monthly-limited helpers (spark points, shards, EXP). */
const SHOP_CUR={tower:{n:"星币",ic:"🌟",k:"tcoin",get from(){return typeof dreamOn==="function"&&dreamOn()?"猜爷爷的梦之阶、组队 Boss 和大师联赛":"组队头目讨伐战、高手联赛";}},pvp:{n:"战章",ic:"🏅",k:"pmark",from:"影子对战（PvP）"}};
const shopBal=(G,c)=>(G&&G[SHOP_CUR[c].k])||0;
function shopGain(G,c,n){if(!G||!n||!SHOP_CUR[c])return 0;const k=SHOP_CUR[c].k;G[k]=(G[k]||0)+n;return n;}
const shopOwn=(G,id)=>!!(G.shopOwn&&G.shopOwn[id]);
const shopMonth=()=>{const d=new Date();return d.getFullYear()*100+d.getMonth()+1;};
const shopUsed=(G,id)=>{const U=G.shopUse||{};const u=U[id];return u&&u.m===shopMonth()?u.n:0;};
function shopTitle(G){return G.ptitle||"";}
const shopXP=G=>{for(const f of Object.values(G.F))if(f&&f.camp==="player"&&f.canon&&typeof gainXP==="function")gainXP(G,f,150);};
const SHOP_ITEMS={
 tower:[
  {id:"tw_out",n:"星空服装",d:"背后一轮满月的夜紫色服装 · 全馆都能穿",cost:300,once:1,give:G=>{(G.shopOwn=G.shopOwn||{}).tw_out=1;}},
  {id:"tw_title",n:"称号“梦的征服者”",d:"显示在特别拳台和影子对战的拳馆称号",cost:200,once:1,give:G=>{(G.shopOwn=G.shopOwn||{}).tw_title=1;G.ptitle="梦的征服者";}},
  {id:"tw_spark",n:"抽卡次数券 +5",d:"增加5次的计数 · 满40次可以自选1张SSR卡",cost:150,month:2,give:G=>{G.spark=(G.spark||0)+5;}},
  {id:"tw_dust",n:"星屑 ×40",d:"用于拳馆抽卡",cost:120,month:2,give:G=>{G.dust=(G.dust||0)+40;}},
  {id:"tw_xp",n:"特别训练手册",d:"全体主力选手经验值 +150（不超过Arc上限）",cost:100,month:3,give:shopXP}],
 pvp:[
  {id:"pv_out",n:"影子斗士服装",d:"暗影之力环绕的黑色服装 · 全馆都能穿",cost:400,once:1,give:G=>{(G.shopOwn=G.shopOwn||{}).pv_out=1;}},
  {id:"pv_title",n:"称号“影子之王”",d:"显示在特别拳台和影子对战的拳馆称号",cost:250,once:1,give:G=>{(G.shopOwn=G.shopOwn||{}).pv_title=1;G.ptitle="影子之王";}},
  {id:"pv_spark",n:"抽卡次数券 +5",d:"增加5次的计数 · 满40次可以自选1张SSR卡",cost:120,month:2,give:G=>{G.spark=(G.spark||0)+5;}},
  {id:"pv_dust",n:"星屑 ×40",d:"用于拳馆抽卡",cost:100,month:2,give:G=>{G.dust=(G.dust||0)+40;}},
  {id:"pv_xp",n:"特别训练手册",d:"全体主力选手经验值 +150（不超过Arc上限）",cost:80,month:3,give:shopXP}]};
/* the two shop outfits */
if(typeof OUTFITS!=="undefined"&&typeof upgOn==="function"&&upgOn())Object.assign(OUTFITS,{
  tw_out:{name:"星空服装",h:.7,s:.7,lm:.95,sw:"#5b5fd6",fx:"star",hint:"在星星商店兑换",need:G=>shopOwn(G,"tw_out")},
  pv_out:{name:"影子斗士服装",h:.98,s:.75,lm:.7,sw:"#b3262e",fx:"ember",hint:"在战章商店兑换（影子对战）",need:G=>shopOwn(G,"pv_out")}});
function shopCan(G,c,it){if(it.once&&shopOwn(G,it.id))return "已有";if(it.month&&shopUsed(G,it.id)>=it.month)return "本月已兑换过";if(shopBal(G,c)<it.cost)return `${SHOP_CUR[c].ic} 不够`;return "";}
function shopBuy(G,c,id){const it=(SHOP_ITEMS[c]||[]).find(x=>x.id===id);if(!it||shopCan(G,c,it))return false;G[SHOP_CUR[c].k]-=it.cost;
  if(it.month){G.shopUse=G.shopUse||{};const u=G.shopUse[id];G.shopUse[id]={m:shopMonth(),n:(u&&u.m===shopMonth()?u.n:0)+1};}it.give(G);return true;}
function shopHTML(m){const c=m.cur||"tower",C=SHOP_CUR[c],bal=shopBal(G,c);
  const rows=(SHOP_ITEMS[c]||[]).map(it=>{const why=shopCan(G,c,it),own=it.once&&shopOwn(G,it.id);
    return `<div class="shopit${own?" own":""}"><span><b>${esc(it.n)}</b><small>${esc(it.d)}</small>${it.month?`<em>每月 ${it.month} 次 · 已用 ${shopUsed(G,it.id)}</em>`:""}</span>
      <button class="btn ${why?"":"gold"}" data-act="shopbuy" data-v="${c}:${it.id}" ${why?"disabled":""} aria-label="兑换 ${esc(it.n)} ${it.cost} ${C.n}">${own?"已有":`${C.ic} ${it.cost}`}</button></div>`;}).join("");
  return `<div class="shopw"><div class="shoph"><h2>${C.ic} 家${C.n}</h2><b class="shopbal">${C.ic} ${bal.toLocaleString("en-US")}</b></div><p class="meta">获得${C.n}，来自${C.from} · 只能在本商店使用</p>
    ${G.ptitle?`<p class="meta">现在的拳馆称号：“${esc(G.ptitle)}”</p>`:""}<div class="shopl">${rows}</div></div>
    <div class="mfoot">${m.back?`<button class="btn" data-act="${m.back.act}" data-v="${m.back.v||""}">返回</button>`:""}<button class="btn primary" data-act="closeModal">关闭</button></div>`;}
if(typeof UPG_MODAL!=="undefined")UPG_MODAL.shop=shopHTML;
if(typeof ACT!=="undefined")Object.assign(ACT,{
  shopopen:d=>{const [c,back,bv]=String(d.v||"tower").split(":");UI.modal={type:"shop",cur:c,back:back?{act:back,v:bv}:null};render();},
  shopbuy:d=>{const [c,id]=String(d.v).split(":");if(!upgOn())return;if(shopBuy(G,c,id)){const it=SHOP_ITEMS[c].find(x=>x.id===id);save();toast(`兑换 ${it.n} `);try{AU.sfx&&AU.sfx("gift");}catch(e){}}render();},
});
