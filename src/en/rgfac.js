/* ================= v1.91.587 (Man, 28 Dec: "if the region level opens, should there be more buildings?" · 29 Dec: "price as fits, players have a lot of money by then") =================
   Four landmark buildings, one from each region. A region's building can be built once its four belts are home. It stands on the map of Thailand in its own region
   (the ground behind the camp is full) and opens one camp activity nobody else has; the second stage makes that activity stronger.
   They never count toward the camp level and add no upkeep (prot). Prices from what camps of year 4 and up hold (half of them ฿0.6–2.2M, few camps measured): 250k, then 600k. */
const RGF={north:["rg_north","the North",[42,95]],isan:["rg_isan","Isan",[149,115]],central:["rg_central","the Central Plains",[107,158]],south:["rg_south","the South",[34,250]]};
const rgfLv=k=>typeof G!=="undefined"&&G&&G.fac&&G.fac[k]||0,rgfHid=k=>!(typeof G!=="undefined"&&G&&G.region&&rgfLv(k)>0);
Object.assign(FACILITIES,{
 rg_north:{name:"Lanna spa house",cost:[250000,600000],prot:1,rg:"north",desc:"Opens the activity \"Lanna herbal bath\". Baibua brews the first pot"},
 rg_isan:{name:"Korat boxing yard",cost:[250000,600000],prot:1,rg:"isan",desc:"Opens the activity \"Buffalo swing training\". Tabtim hung up her father's buffalo-hide bags"},
 rg_central:{name:"Sirichai live studio",cost:[250000,600000],prot:1,rg:"central",desc:"Opens the activity \"Live fight show from the camp\". Alicia teaches everyone to face the camera"},
 rg_south:{name:"Andaman sand yard",cost:[250000,600000],prot:1,rg:"south",desc:"Opens the activity \"Andaman sand run\". Chaba hauled the white sand here herself"}});
Object.assign(FAC_UI,{rg_north:["♨️","rg",l=>l>1?"All team fatigue gone":"Team fatigue −30"],rg_isan:["🥊","rg",l=>`Everyone's punch and power +${l>1?"0.15":"0.1"}`],rg_central:["🎬","rg",l=>`Earn ฿${l>1?"12,000":"6,000"} · Reputation +${l>1?3:2}`],rg_south:["🏖️","rg",l=>`Everyone's footwork and stamina +${l>1?"0.15":"0.1"}`]});
Object.assign(FU,{rg_north:2,rg_isan:2,rg_central:2,rg_south:2});CU_TAB.push(["rg","Four Regions"]);
Object.assign(CAMP_ACTIONS,{
 rgspa:{name:"Lanna herbal bath",get desc(){return rgfLv("rg_north")>1?"All fatigue gone · Morale +10":"Fatigue −30 · Morale +6";},cost:0,fac:["rg_north",1],get hidden(){return rgfHid("rg_north");}},
 rgkorat:{name:"Buffalo swing training",get desc(){return rgfLv("rg_isan")>1?"Everyone's punch and power +0.15 · EXP +40 · fatigue +6":"Everyone's punch and power +0.1 · EXP +20 · fatigue +6";},cost:0,fac:["rg_isan",1],get hidden(){return rgfHid("rg_isan");}},
 rgshow:{name:"Live fight show from the camp",get desc(){return rgfLv("rg_central")>1?"Earn ฿12,000 · Fame +3 · fatigue +4":"Earn ฿6,000 · Fame +2 · fatigue +4";},cost:0,fac:["rg_central",1],get hidden(){return rgfHid("rg_central");}},
 rgsand:{name:"Andaman sand run",get desc(){return rgfLv("rg_south")>1?"Everyone's footwork and stamina +0.15 · EXP +40 · fatigue +6":"Everyone's footwork and stamina +0.1 · EXP +20 · fatigue +6";},cost:0,fac:["rg_south",1],get hidden(){return rgfHid("rg_south");}}});
{const _ca=doCampAction;doCampAction=function(G,k){const n=_ca.apply(this,arguments);if(n==null)return n;const R=roster(G),two=(a,b,l)=>R.forEach(f=>{const v=l>1?.15:.1;for(const q of [a,b])f.a[q]=Math.max(f.a[q],Math.min(stCap(f),f.a[q]+v));gainXP(G,f,l>1?40:20);f.fatigue=clamp(f.fatigue+6,0,100);});
  if(k==="rgspa"){const l=G.fac.rg_north||1;R.forEach(f=>{f.fatigue=l>1?0:clamp(f.fatigue-30,0,100);f.morale=clamp(f.morale+(l>1?10:6),0,100);});return l>1?"They soaked until their fingers wrinkled. The whole team's fatigue is gone":"The whole house smells of herbs. Fatigue −30";}
  if(k==="rgkorat"){const l=G.fac.rg_isan||1;two("punch","power",l);return `The buffalo-hide bag is heavier than it looks. Everyone's punch and power +${l>1?"0.15":"0.1"}`;}
  if(k==="rgshow"){const l=G.fac.rg_central||1;G.cash+=l>1?12000:6000;G.rep+=l>1?3:2;R.forEach(f=>f.fatigue=clamp(f.fatigue+4,0,100));return l>1?"The crowd spills out in front of the studio. ฿12,000 · Fame +3":"First broadcast and nobody tripped over a cable. ฿6,000 · Fame +2";}
  if(k==="rgsand"){const l=G.fac.rg_south||1;two("foot","stamina",l);return `Ten laps on the sand. Everyone's footwork and stamina +${l>1?"0.15":"0.1"}`;}
  return n;};}
ACT_GRP.find(g=>g[0]==="train")[3].push("rgkorat","rgsand");ACT_GRP.find(g=>g[0]==="care")[3].push("rgspa");ACT_GRP.find(g=>g[0]==="fame")[3].push("rgshow");Object.assign(ACT_FIX.rest,{rgspa:30});Object.assign(ACT_FIX.money,{rgshow:6000});
Object.assign(AB,{rgspa:{bg:"bg_camp_buatasao",ac:"#f0a860",mo:"moon",ly:"trio",rw:"idle",pr:[["p_herb",.84,.8,.23,"b"],["p_herb",.15,.82,.19,"b"]],fx:"steam"},rgkorat:{bg:"bg_night_isan",ac:"#ff7a3a",mo:"burst",ly:"trio",rw:"punch",pr:[],fx:"star"},
 rgshow:{bg:"bg_tvstudio",ac:"#ff4ad0",mo:"rays",ly:"pair",rw:"knee",pr:[["p_cam",.14,.78,.26,"b"],["p_mic",.86,.6,.18,"w"]],fx:"flash"},rgsand:{bg:"bg_pier_south",ac:"#4ac8e8",mo:"sun",ly:"run",rw:"walk",pr:[],fx:"speed"}});
Object.assign(AS,{rgspa:[60,65,"T","plk","0...2...4...5.4.2...0...7...5...","0.......","gong"],rgkorat:[132,57,"m","reed","0.3.5.3.0.3.5.7.5.3.0...7.5.3.0.","0.0.0.0.","klong"],rgshow:[130,67,"J","blip","4.4.7.4.9.7.4.2.4.4.7.9.7.4.2...","0.4.5.4.","house"],rgsand:[146,62,"D","mal","0.2.4.5.7.5.4.2.0.2.4.7.9.7.5.4.","0.0.5.4.","dash"]});
{const C={rgspa:"Baibua's herb pot bubbles and the whole house smells of lemongrass",rgkorat:"The buffalo-hide bag swings slowly, then comes back harder",rgshow:"Three, two… the red light is on. The live fight show begins",rgsand:"The sand swallows every step. Ten metres feel like a hundred"};Object.assign(AB_CAP,C);for(const k in C)if(!CFX[k])CFX[k]={bg:"gym",cap:C[k]};}
