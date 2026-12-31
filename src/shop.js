/* v1.91.494 hidden upgrade (Man, 16 Dec: "each mode its own coin, to trade for that mode's rewards — more variety in the economy").
   Three currencies in all: star shards (✦, the gacha) · tower coins (🌟, the Ladder and the monthly league) · battle marks (🏅, PvP).
   Each mode has its own shop: an outfit and a title only that mode sells, plus a few monthly-limited helpers (spark points, shards, EXP). */
const SHOP_CUR={tower:{n:"เหรียญดาว",ic:"🌟",k:"tcoin",get from(){return typeof dreamOn==="function"&&dreamOn()?"บันไดฝันปู่ชัย ศึกแท็กทีมบอส และลีกเซียน":"ศึกแท็กทีมบอส และลีกเซียน";}},pvp:{n:"ตราศึก",ic:"🏅",k:"pmark",from:"ศึกเงา (PvP)"}};
const shopBal=(G,c)=>(G&&G[SHOP_CUR[c].k])||0;
function shopGain(G,c,n){if(!G||!n||!SHOP_CUR[c])return 0;const k=SHOP_CUR[c].k;G[k]=(G[k]||0)+n;return n;}
const shopOwn=(G,id)=>!!(G.shopOwn&&G.shopOwn[id]);
const shopMonth=()=>{const d=new Date();return d.getFullYear()*100+d.getMonth()+1;};
const shopUsed=(G,id)=>{const U=G.shopUse||{};const u=U[id];return u&&u.m===shopMonth()?u.n:0;};
function shopTitle(G){return G.ptitle||"";}
const shopXP=G=>{for(const f of Object.values(G.F))if(f&&f.camp==="player"&&f.canon&&typeof gainXP==="function")gainXP(G,f,150);};
const SHOP_ITEMS={
 tower:[
  {id:"tw_out",n:"ชุดดาวราตรี",d:"ชุดม่วงราตรี พระจันทร์เต็มดวงอยู่ข้างหลัง · ใส่ได้ทุกคนในค่าย",cost:300,once:1,give:G=>{(G.shopOwn=G.shopOwn||{}).tw_out=1;}},
  {id:"tw_title",n:"ฉายา “ผู้พิชิตฝัน”",d:"ฉายาค่ายที่แสดงในสนามพิเศษและศึกเงา",cost:200,once:1,give:G=>{(G.shopOwn=G.shopOwn||{}).tw_title=1;G.ptitle="ผู้พิชิตฝัน";}},
  {id:"tw_spark",n:"ตั๋วสะสมกาชา +5",d:"นับเพิ่ม 5 ครั้ง ครบ 40 เลือกการ์ด SSR ฟรี 1 ใบ",cost:150,month:2,give:G=>{G.spark=(G.spark||0)+5;}},
  {id:"tw_dust",n:"เศษดาว ×40",d:"ใช้สุ่มตู้ค่าย",cost:120,month:2,give:G=>{G.dust=(G.dust||0)+40;}},
  {id:"tw_xp",n:"ตำราซ้อมพิเศษ",d:"EXP +150 ให้นักมวยหลักทุกคน (ไม่เกินเพดานของ Arc)",cost:100,month:3,give:shopXP}],
 pvp:[
  {id:"pv_out",n:"ชุดนักสู้เงา",d:"ชุดดำ พลังเงาลุกรอบตัว · ใส่ได้ทุกคนในค่าย",cost:400,once:1,give:G=>{(G.shopOwn=G.shopOwn||{}).pv_out=1;}},
  {id:"pv_title",n:"ฉายา “ราชาเงา”",d:"ฉายาค่ายที่แสดงในสนามพิเศษและศึกเงา",cost:250,once:1,give:G=>{(G.shopOwn=G.shopOwn||{}).pv_title=1;G.ptitle="ราชาเงา";}},
  {id:"pv_spark",n:"ตั๋วสะสมกาชา +5",d:"นับเพิ่ม 5 ครั้ง ครบ 40 เลือกการ์ด SSR ฟรี 1 ใบ",cost:120,month:2,give:G=>{G.spark=(G.spark||0)+5;}},
  {id:"pv_dust",n:"เศษดาว ×40",d:"ใช้สุ่มตู้ค่าย",cost:100,month:2,give:G=>{G.dust=(G.dust||0)+40;}},
  {id:"pv_xp",n:"ตำราซ้อมพิเศษ",d:"EXP +150 ให้นักมวยหลักทุกคน (ไม่เกินเพดานของ Arc)",cost:80,month:3,give:shopXP}]};
/* the two shop outfits */
if(typeof OUTFITS!=="undefined"&&typeof upgOn==="function"&&upgOn())Object.assign(OUTFITS,{
  tw_out:{name:"ชุดดาวราตรี",h:.7,s:.7,lm:.95,sw:"#5b5fd6",fx:"star",hint:"แลกที่ร้านดาว",need:G=>shopOwn(G,"tw_out")},
  pv_out:{name:"ชุดนักสู้เงา",h:.98,s:.75,lm:.7,sw:"#b3262e",fx:"ember",hint:"แลกที่ร้านตราศึก (ศึกเงา)",need:G=>shopOwn(G,"pv_out")}});
function shopCan(G,c,it){if(it.once&&shopOwn(G,it.id))return "มีแล้ว";if(it.month&&shopUsed(G,it.id)>=it.month)return "เดือนนี้ครบแล้ว";if(shopBal(G,c)<it.cost)return `${SHOP_CUR[c].ic} ไม่พอ`;return "";}
function shopBuy(G,c,id){const it=(SHOP_ITEMS[c]||[]).find(x=>x.id===id);if(!it||shopCan(G,c,it))return false;G[SHOP_CUR[c].k]-=it.cost;
  if(it.month){G.shopUse=G.shopUse||{};const u=G.shopUse[id];G.shopUse[id]={m:shopMonth(),n:(u&&u.m===shopMonth()?u.n:0)+1};}it.give(G);return true;}
function shopHTML(m){const c=m.cur||"tower",C=SHOP_CUR[c],bal=shopBal(G,c);
  const rows=(SHOP_ITEMS[c]||[]).map(it=>{const why=shopCan(G,c,it),own=it.once&&shopOwn(G,it.id);
    return `<div class="shopit${own?" own":""}"><span><b>${esc(it.n)}</b><small>${esc(it.d)}</small>${it.month?`<em>เดือนละ ${it.month} ครั้ง · ใช้ไป ${shopUsed(G,it.id)}</em>`:""}</span>
      <button class="btn ${why?"":"gold"}" data-act="shopbuy" data-v="${c}:${it.id}" ${why?"disabled":""} aria-label="แลก ${esc(it.n)} ${it.cost} ${C.n}">${own?"มีแล้ว":`${C.ic} ${it.cost}`}</button></div>`;}).join("");
  return `<div class="shopw"><div class="shoph"><h2>${C.ic} ร้าน${C.n}</h2><b class="shopbal">${C.ic} ${bal.toLocaleString("en-US")}</b></div><p class="meta">ได้${C.n}จาก${C.from} · ใช้ได้เฉพาะร้านนี้</p>
    ${G.ptitle?`<p class="meta">ฉายาค่ายตอนนี้: “${esc(G.ptitle)}”</p>`:""}<div class="shopl">${rows}</div></div>
    <div class="mfoot">${m.back?`<button class="btn" data-act="${m.back.act}" data-v="${m.back.v||""}">กลับ</button>`:""}<button class="btn primary" data-act="closeModal">ปิด</button></div>`;}
if(typeof UPG_MODAL!=="undefined")UPG_MODAL.shop=shopHTML;
if(typeof ACT!=="undefined")Object.assign(ACT,{
  shopopen:d=>{const [c,back,bv]=String(d.v||"tower").split(":");UI.modal={type:"shop",cur:c,back:back?{act:back,v:bv}:null};render();},
  shopbuy:d=>{const [c,id]=String(d.v).split(":");if(!upgOn())return;if(shopBuy(G,c,id)){const it=SHOP_ITEMS[c].find(x=>x.id===id);save();toast(`แลก ${it.n} แล้ว`);try{AU.sfx&&AU.sfx("gift");}catch(e){}}render();},
});
