/* v1.91.494 (Man, 15 Dec: "the card system is good, make it more fun"): four layers on top of the support cards (scard.js).
   1. ซ้อมประสานใจ (merged with sparring pairs): only the card of the fighter's sparring mate, mate at heart ♥5+, can fire —
      that week her themed stats train ×1.5 and the report says who came to help.
   2. ท่าไม้ตาย: an SSR card at Lv.3 fires once per fight as a finisher — its card art cuts in and the blow lands 8 extra damage.
   3. โบนัสชุดภาค: wearing 2 / 3+ cards of the same region (north · isan · central · south) adds that region's fight bonus.
   4. แต้มดาว (spark): every pull on the camp box gives a point; 40 points trade for any gacha SSR you choose.
   Hidden behind upgOn(); numbers wait for Man's approval. */
const CU_BOND_HEART=5,CU_BOND_MUL=1.3,CU_BOND_BASE=.35,CU_BOND_PER=0,CU_BOND_MAX=.35,CU_ULT_DMG=8,CU_SPARK_COST=40;
const CU_REGION={kati:"north",baibua:"north",fah:"north",ploy:"isan",tabtim:"isan",pailin:"isan",rin:"central",alicia:"central",prod_B:"central",mali:"south",chaba:"south"};
const CU_REGION_NAME={north:"Lanna",isan:"Isan",central:"the Central Plains",south:"the Southern tip"};
const CU_SET={north:{2:{ctr:.02},3:{ctr:.04,ctrDmg:.06},d:"Counter"},isan:{2:{dmg:{kick:.05}},3:{dmg:{kick:.1}},d:"stronger kicks"},
  central:{2:{dmg:{punch:.05}},3:{dmg:{punch:.1}},d:"stronger punches"},south:{2:{evade:.015},3:{evade:.03},d:"Evade"}};
const cuOn=()=>typeof upgOn==="function"&&upgOn()&&typeof scOn==="function"&&scOn();
const cuOwner=id=>{const C=CARDS[id];return C&&C.c&&!(typeof scTeam==="function"&&scTeam(id))?(typeof REQ_ALIAS!=="undefined"&&REQ_ALIAS[C.c])||C.c:null;};
/* v1.91.595: "the card of her mate" means the girl on the card herself. The line-up name (Baibua counts as Kati, and so on) is only for the region sets:
   with it, a champion's or Baiyok's card never fired when she was the mate, and fired for someone else instead */
const cuRaw=id=>{const C=CARDS[id];return C&&C.c&&!(typeof scTeam==="function"&&scTeam(id))?C.c:null;};
/* ---- 1. bond training: rolled once per fighter per week ---- */
function cuBond(G,f){if(!cuOn()||!f||f.camp!=="player")return null;const wk=typeof absWeek==="function"?absWeek(G):G.week;if(f.__bondWk===wk)return f.__bond||null;
  f.__bondWk=wk;f.__bond=null;const mate=typeof sparOn==="function"&&sparOn(G,f.id)?sparMate(G,f.id):null;if(!mate)return null;const L=scList(G,f).filter(id=>{const o=cuRaw(id);return o===mate&&G.F[o]&&typeof hAt==="function"&&hAt(G,o)>=CU_BOND_HEART;});if(!L.length)return null;
  const rng=typeof mulberry32==="function"?mulberry32(((G.seed||1)^0xb0d)+wk*131+f.id.length*7):Math.random;const p=Math.min(CU_BOND_MAX,CU_BOND_BASE+CU_BOND_PER*(L.length-1));
  if(rng()>=p)return null;const id=L[Math.floor(rng()*L.length)],T=scTheme(id);f.__bond={id,o:cuRaw(id),tr:T.tr||ATTRS.map(a=>a[0])};
  try{const who=G.F[f.__bond.o];G.log=G.log||[];G.log.push(`💗 In-sync training! ${who?who.name:"Sparring partners"} and ${f.name} are perfectly in sync · ${f.__bond.tr.map(k=>(ATTRS.find(a=>a[0]===k)||[k,k])[1]).join(" ")} get ×${CU_BOND_MUL}`);
    G.ms=G.ms||{};G.ms.bondT=(G.ms.bondT||0)+1;}catch(e){}return f.__bond;}
if(typeof scTrainMul==="function"){const o=scTrainMul;window.scTrainMul=scTrainMul=function(G,f,k){const m=o.apply(this,arguments);try{const b=cuBond(G,f);if(b&&b.tr.includes(k))return m*CU_BOND_MUL;}catch(e){}return m;};}
/* ---- 2. SSR finisher ---- */
if(typeof scProc==="function"){const o=scProc;window.scProc=scProc=function(F,s,key,w){const r=o.apply(this,arguments);try{if(r&&cuOn()&&!s.ultDone){const C=CARDS[r.id],own=(G.cards||{})[r.id];
  if(C&&C.r==="SSR"&&own&&(own.lv||1)>=3){s.ultDone=1;const df=s===F.A?F.B:F.A;df.hp=Math.max(1,df.hp-CU_ULT_DMG);r.t=typeof finWord==="function"&&finWord()?`Card assist! ${C.t}`:`Finisher! ${C.t}`;r.ult=1;}}}catch(e){}return r;};}
/* ---- 3. region set bonus ---- */
function cuSets(G,f){const n={};for(const id of scList(G,f)){const r=CU_REGION[cuOwner(id)];if(r)n[r]=(n[r]||0)+1;}const out=[];for(const r in n)if(n[r]>=2)out.push({r,n:n[r],fx:CU_SET[r][Math.min(3,n[r])]});return out;}
if(typeof scFightMods==="function"){const o=scFightMods;window.scFightMods=scFightMods=function(f,sk){o.apply(this,arguments);try{if(!cuOn())return;const g=Array.isArray(f.scards)?f:G.F[f.id];if(!g||g.camp!=="player")return;
  for(const S of cuSets(G,g)){const x=S.fx;sk.evade+=x.evade||0;sk.ctr+=x.ctr||0;sk.ctrDmg=(sk.ctrDmg||0)+(x.ctrDmg||0);for(const w in x.dmg||{})sk.dmg[w]=(sk.dmg[w]||0)+x.dmg[w];}}catch(e){}};}
function cuSetHTML(f){if(!cuOn())return "";const S=cuSets(G,f);const n={};for(const id of scList(G,f)){const r=CU_REGION[cuOwner(id)];if(r)n[r]=(n[r]||0)+1;}
  const rows=Object.keys(CU_SET).map(r=>{const k=n[r]||0;return `<span class="cuset${k>=2?" on":""}"><b>${CU_REGION_NAME[r]}</b> ${k}/3 · ${CU_SET[r].d}${k>=3?" upper tier":k>=2?"":""}</span>`;}).join("");
  const b=f.__bond&&f.__bondWk===absWeek(G)?`<p class="cubond">💗 This week: in-sync training with ${esc((G.F[f.__bond.o]||{}).name||"")}</p>`:"";
  return `<div class="cusets"><b>Region set bonus</b><small>Wear 2 cards of girls from one region for a bonus · 3 for the upper tier</small><div>${rows}</div>${b}
    <small>💗 Heart-in-sync training: wear your sparring mate's card (heart ♥${CU_BOND_HEART}+) may boost themed stats ×${CU_BOND_MUL} · ⚡ SSR cards at Lv.3 have a finisher once per fight</small></div>`;}
if(typeof scTabHTML==="function"){const o=scTabHTML;window.scTabHTML=scTabHTML=function(f){const s=o.apply(this,arguments);let x="";try{x=cuSetHTML(f);}catch(e){}return s+x;};}
/* ---- 4. spark points ---- */
if(typeof gachaPull==="function"){const o=gachaPull;window.gachaPull=gachaPull=function(G){const r=o.apply(this,arguments);if(r&&cuOn())G.spark=(G.spark||0)+1;return r;};}
const cuSparkPool=()=>Object.keys(CARDS).filter(k=>{const C=CARDS[k];return C.g&&!C.lg&&!C.xg&&C.r==="SSR"&&(typeof cardOpen!=="function"||cardOpen(G,k));});
/* v1.91.517 (Man: "take the star points out, nobody knows what they are, it's clutter") — still counted quietly, nothing is lost: once there are enough, a button to pick an SSR takes the card-count's place */
if(typeof gbFootHTML==="function"){const o=gbFootHTML;window.gbFootHTML=gbFootHTML=function(){const h=o.apply(this,arguments);try{if(!cuOn()||(typeof GB!=="undefined"&&(GB.box==="loy"||GB.box==="xmas"||GB.box==="four"))||(G.spark||0)<CU_SPARK_COST)return h;
  return h.replace(/<span class="gbown">[^]*?<\/span>/,`<button class="btn sm gold gbpick" data-act="sparkopen">Pick a free SSR</button>`);}catch(e){return h;}};}
function cuSparkHTML(){const P=cuSparkPool(),n=G.spark||0;
  return `<div class="cuspk"><h2>Pick a free SSR card</h2><p class="meta">${CU_SPARK_COST} pulls done, pick 1 card · a card you own is kept for upgrades</p>
    <div class="cuspg">${P.map(k=>{const C=CARDS[k],o=(G.cards||{})[k];return `<button class="cuspc" data-act="sparkget" data-v="${k}" ${n>=CU_SPARK_COST?"":"disabled"}><img src="${typeof faceSrc==="function"?faceSrc(C.c,"happy"):""}" alt="" onerror="this.remove()"><b>${esc(C.t)}</b><small>${o?`Owned Lv.${o.lv||1}`:"none yet"}</small></button>`;}).join("")}</div></div>
    <div class="mfoot"><button class="btn primary" data-act="closeModal">Close</button></div>`;}
if(typeof UPG_MODAL!=="undefined")UPG_MODAL.spark=cuSparkHTML;
if(typeof ACT!=="undefined")Object.assign(ACT,{
  sparkopen:()=>{UI.modal={type:"spark"};render();},
  sparkget:d=>{const id=d.v;if(!CARDS[id]||(G.spark||0)<CU_SPARK_COST)return;G.spark-=CU_SPARK_COST;G.cards=G.cards||{};const o=G.cards[id];
    let res;if(!o){G.cards[id]={n:1,lv:1,wk:absWeek(G),seen:false};res={id,isNew:true};}else{o.n=(o.n||1)+1;o.spare=(o.spare||0)+1;res={id,spare:o.spare,canUp:(o.lv||1)<3};}
    try{save();}catch(e){}try{AU.sfx&&AU.sfx("level");}catch(e){}UI.modal={type:"gacha",res};render();}});
if(typeof module!=="undefined")module.exports={CU_REGION,CU_SET};
