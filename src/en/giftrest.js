/* ================= v1.91.634 (Man, 3 Jan 2027: "should some gifts take tiredness away too?" → yes) =================
   A gift used to give closeness and spirit only; even a whole day at the spa left her as tired as before. Now what she drinks, eats or soaks her feet in helps her rest, and the card says how much.
   Still one gift a person a week. A gift she does not like goes to somebody else, so it takes nothing off. When she is worn out the wheel always holds at least one that helps. */
const GREST={spa:15,coffee:3,tea:3,khanom:3,sausage:3,mo_press:8,footbath:10};
Object.assign(GIFTS,{footbath:{name:"Warm herbal foot soak",price:600,cat:"exp"}});
if(GIFTS.mo_press)GIFTS.mo_press.price=350; /* the herbal compress was already in the shop, with a line for every girl; it only never helped */
for(const g in GIFTS)if(GIFTS[g].cat==="food"&&!GREST[g])GREST[g]=3; /* anything she eats */
for(const [id,k] of [["rin","footbath"],["mali","footbath"],["ploy","footbath"],["pailin","footbath"]])if(GIFT_PREF[id]&&!GIFT_PREF[id].like.includes(k))GIFT_PREF[id].like.push(k);
if(GIFT_PREF.fah)GIFT_PREF.fah.love.push("footbath");
{const T={kati:{footbath:"A foot soak after the morning run… So good I can feel all ten toes again"},
 mali:{footbath:"With kaffir lime and pandan too~ I'll get everyone to sit round the tub"},
 rin:{footbath:"Warm water, fifteen minutes, just right …I dozed off for ten of them. Don't write that down"},
 ploy:{footbath:"These feet have come a long way too… Thank you for thinking of them"},
 fah:{footbath:"I'm not sore at all! …Five more minutes"}};
 for(const id in T)GIFT_TALK[id]=Object.assign(GIFT_TALK[id]||{},T[id]);}
Object.assign(PIC_G,{
 "g_footbath":["....W.....W",".....W...W....W","....W.....W..W","..............W","..kkkkkkkkkkkkkkkk",".kBBBBBBBBBBBBBBBBk",".kBwBBeBBCCBBBBwBBk",".kbbBeEeBBCBBeBBBbk",".kkbbbebbbbbbbbbbkk",".kMkkkkkkkkkkkkkkMk",".kMMMmMMMMmMMMMmMMk",".kkkkkkkkkkkkkkkkkk","..kMMmMMMMmMMMMmMk","..kmmhmmmmhmmmmhmk","..kmmhmmmmhmmmmhmk","..kkkkkkkkkkkkkkkk","...kmhmmmmhmmmmhk","...khhhhhhhhhhhhk","....kkkkkkkkkkkk",""]});
const grRest=(id,k)=>GREST[k]&&giftTier(id,k)!=="dislike"?GREST[k]:0;
{const _g=giveGift;giveGift=function(G,id,g){const r=_g.apply(this,arguments),n=r&&grRest(id,g),f=G.F[id];if(n&&f){const a=f.fatigue||0;f.fatigue=clamp(a-n,0,100);r.rest=Math.round(a-f.fatigue);}return r;};
 const _s=giftScene;giftScene=function(id,res){if(!res||!res.rest)return _s.apply(this,arguments);const p=playScene;playScene=function(S,done,o){playScene=p;return p.call(this,[...S,{n:"nar",t:`${G.F[id].name} · Fatigue −${res.rest}`}],done,o);};try{return _s.apply(this,arguments);}finally{playScene=p;}};
 const _r=grRoll;grRoll=function(G,id){const f=G.F[id],w=gameWeek(G),had=f.giftRoll&&f.giftRoll.w===w,g=_r.apply(this,arguments);if(had||!g||g.length<2||(f.fatigue||0)<50||g.some(k=>grRest(id,k)))return g;
   const L=giftsFor(id).filter(k=>grRest(id,k)&&giftBond(id,k)<=(f.bond||0)&&!grCool(f,k,w)&&GIFTS[k].price<=G.cash);if(L.length){g[g.length-1]=L[Math.floor(Math.random()*L.length)];if(f.giftRoll)f.giftRoll.g=g;}return g;};
 const _h=giftHTML;giftHTML=function(id){const f=G.F[id],tag=k=>{const n=grRest(id,k);return n?`<s class="grrs">Fatigue −${n}</s>`:"";};
   return _h.apply(this,arguments).replace(/(data-act="grpick" data-id="\w+" data-v="(\w+)"[\s\S]*?<em>[^<]*<\/em>)/g,(m,a,k)=>a+tag(k)).replace(/(class="giftbtn gic" data-act="give" data-id="\w+" data-v="(\w+)"[\s\S]*?<\/small>)/g,(m,a,k)=>a+tag(k)).replace(/(<p class="grlv">)/,a=>`${a}<b class="grft-f${(f.fatigue||0)>=60?" hot":""}">Fatigue ${Math.round(f.fatigue||0)}</b>`);};}
