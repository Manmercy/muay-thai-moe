/* ================= v1.91.587 (Man, 28 Dec: "if the region level opens, should there be more buildings?" · 29 Dec: "price as fits, players have a lot of money by then") =================
   Four landmark buildings, one from each region. A region's building can be built once its four belts are home. It stands on the map of Thailand in its own region
   (the ground behind the camp is full) and opens one camp activity nobody else has; the second stage makes that activity stronger.
   They never count toward the camp level and add no upkeep (prot). Prices from what camps of year 4 and up hold (half of them ฿0.6–2.2M, few camps measured): 250k, then 600k. */
const RGF={north:["rg_north","ภาคเหนือ",[42,95]],isan:["rg_isan","ภาคอีสาน",[149,115]],central:["rg_central","ภาคกลาง",[107,158]],south:["rg_south","ภาคใต้",[34,250]]};
const rgfLv=k=>typeof G!=="undefined"&&G&&G.fac&&G.fac[k]||0,rgfHid=k=>!(typeof G!=="undefined"&&G&&G.region&&rgfLv(k)>0);
Object.assign(FACILITIES,{
 rg_north:{name:"เรือนสปาล้านนา",cost:[250000,600000],prot:1,rg:"north",desc:"เปิดกิจกรรม \"แช่น้ำสมุนไพรล้านนา\" ใบบัวเป็นคนต้มยาหม้อแรกให้"},
 rg_isan:{name:"ลานหมัดโคราช",cost:[250000,600000],prot:1,rg:"isan",desc:"เปิดกิจกรรม \"ฝึกหมัดเหวี่ยงควาย\" ทับทิมยกกระสอบหนังควายของพ่อมาแขวนให้"},
 rg_central:{name:"สตูดิโอไลฟ์ศิริชัย",cost:[250000,600000],prot:1,rg:"central",desc:"เปิดกิจกรรม \"รายการมวยสดจากค่าย\" อลิเซียสอนทุกคนยืนหน้ากล้อง"},
 rg_south:{name:"ลานทรายอันดามัน",cost:[250000,600000],prot:1,rg:"south",desc:"เปิดกิจกรรม \"วิ่งทรายอันดามัน\" ชบาขนทรายขาวขึ้นรถมาเอง"}});
Object.assign(FAC_UI,{rg_north:["♨️","rg",l=>l>1?"ความล้าทั้งทีมหายหมด":"ความล้าทั้งทีม −30"],rg_isan:["🥊","rg",l=>l>1?"หมัดกับพลัง +0.15<br>ไฟต์แม่น +3.5%":"หมัดกับพลัง +0.1<br>ไฟต์แม่น +2%"],rg_central:["🎬","rg",l=>`ได้ ฿${l>1?"12,000":"6,000"} · ชื่อเสียง +${l>1?3:2}`],rg_south:["🏖️","rg",l=>l>1?"ฟุตเวิร์ก อึด +0.15<br>ไฟต์ฟื้นแรง +50%":"ฟุตเวิร์ก อึด +0.1<br>ไฟต์ฟื้นแรง +30%"]});
Object.assign(FU,{rg_north:2,rg_isan:2,rg_central:2,rg_south:2});CU_TAB.push(["rg","สี่ภาค"]);
Object.assign(CAMP_ACTIONS,{
 rgspa:{name:"แช่น้ำสมุนไพรล้านนา",get desc(){return rgfLv("rg_north")>1?"ความล้าหายหมด · กำลังใจ +10":"ความล้า −30 · กำลังใจ +6";},cost:0,fac:["rg_north",1],get hidden(){return rgfHid("rg_north");}},
 rgkorat:{name:"ฝึกหมัดเหวี่ยงควาย",get desc(){return rgfLv("rg_isan")>1?"ไฟต์สัปดาห์นี้ ออกอาวุธแม่น +3.5% · หมัดกับพลัง ทุกคน +0.15 · EXP +40 · ล้า +6":"ไฟต์สัปดาห์นี้ ออกอาวุธแม่น +2% · หมัดกับพลัง ทุกคน +0.1 · EXP +20 · ล้า +6";},cost:0,fac:["rg_isan",1],get hidden(){return rgfHid("rg_isan");}},
 rgshow:{name:"รายการมวยสดจากค่าย",get desc(){return rgfLv("rg_central")>1?"ได้ ฿12,000 · ชื่อเสียง +3 · ล้า +4":"ได้ ฿6,000 · ชื่อเสียง +2 · ล้า +4";},cost:0,fac:["rg_central",1],get hidden(){return rgfHid("rg_central");}},
 rgsand:{name:"วิ่งทรายอันดามัน",get desc(){return rgfLv("rg_south")>1?"ไฟต์สัปดาห์นี้ แรงฟื้นตอนพัก +50% · ฟุตเวิร์กกับความอึด ทุกคน +0.15 · EXP +40 · ล้า +6":"ไฟต์สัปดาห์นี้ แรงฟื้นตอนพัก +30% · ฟุตเวิร์กกับความอึด ทุกคน +0.1 · EXP +20 · ล้า +6";},cost:0,fac:["rg_south",1],get hidden(){return rgfHid("rg_south");}}});
{const _ca=doCampAction;doCampAction=function(G,k){const n=_ca.apply(this,arguments);if(n==null)return n;const R=roster(G),two=(a,b,l)=>R.forEach(f=>{const v=l>1?.15:.1;for(const q of [a,b])f.a[q]=Math.max(f.a[q],Math.min(stCap(f),f.a[q]+v));gainXP(G,f,l>1?40:20);f.fatigue=clamp(f.fatigue+6,0,100);});
  if(k==="rgspa"){const l=G.fac.rg_north||1;R.forEach(f=>{f.fatigue=l>1?0:clamp(f.fatigue-30,0,100);f.morale=clamp(f.morale+(l>1?10:6),0,100);});return l>1?"แช่กันจนนิ้วเหี่ยว ความล้าหายหมดทั้งทีม":"น้ำสมุนไพรหอมไปทั้งเรือน ความล้า −30";}
  if(k==="rgkorat"){const l=G.fac.rg_isan||1;two("punch","power",l);return l>1?"กระสอบหนังควายหนักกว่าที่คิด หมัดกับพลังทุกคน +0.15 ไฟต์สัปดาห์นี้แม่น +3.5%":"กระสอบหนังควายหนักกว่าที่คิด หมัดกับพลังทุกคน +0.1 ไฟต์สัปดาห์นี้แม่น +2%";}
  if(k==="rgshow"){const l=G.fac.rg_central||1;G.cash+=l>1?12000:6000;G.rep+=l>1?3:2;R.forEach(f=>f.fatigue=clamp(f.fatigue+4,0,100));return l>1?"คนดูล้นหน้าสตูดิโอ ได้ ฿12,000 · ชื่อเสียง +3":"ออกอากาศครั้งแรกไม่มีใครสะดุดสายไฟ ได้ ฿6,000 · ชื่อเสียง +2";}
  if(k==="rgsand"){const l=G.fac.rg_south||1;two("foot","stamina",l);return l>1?"วิ่งบนทรายสิบรอบ ฟุตเวิร์กกับความอึดทุกคน +0.15 ไฟต์สัปดาห์นี้ฟื้นแรง +50%":"วิ่งบนทรายสิบรอบ ฟุตเวิร์กกับความอึดทุกคน +0.1 ไฟต์สัปดาห์นี้ฟื้นแรง +30%";}
  return n;};}
ACT_GRP.find(g=>g[0]==="train")[3].push("rgkorat","rgsand");ACT_GRP.find(g=>g[0]==="care")[3].push("rgspa");ACT_GRP.find(g=>g[0]==="fame")[3].push("rgshow");Object.assign(ACT_FIX.rest,{rgspa:30});Object.assign(ACT_FIX.money,{rgshow:6000});
Object.assign(AB,{rgspa:{bg:"bg_camp_buatasao",ac:"#f0a860",mo:"moon",ly:"trio",rw:"idle",pr:[["p_herb",.84,.8,.23,"b"],["p_herb",.15,.82,.19,"b"]],fx:"steam"},rgkorat:{bg:"bg_night_isan",ac:"#ff7a3a",mo:"burst",ly:"trio",rw:"punch",pr:[],fx:"star"},
 rgshow:{bg:"bg_tvstudio",ac:"#ff4ad0",mo:"rays",ly:"pair",rw:"knee",pr:[["p_cam",.14,.78,.26,"b"],["p_mic",.86,.6,.18,"w"]],fx:"flash"},rgsand:{bg:"bg_pier_south",ac:"#4ac8e8",mo:"sun",ly:"run",rw:"walk",pr:[],fx:"speed"}});
Object.assign(AS,{rgspa:[60,65,"T","plk","0...2...4...5.4.2...0...7...5...","0.......","gong"],rgkorat:[132,57,"m","reed","0.3.5.3.0.3.5.7.5.3.0...7.5.3.0.","0.0.0.0.","klong"],rgshow:[130,67,"J","blip","4.4.7.4.9.7.4.2.4.4.7.9.7.4.2...","0.4.5.4.","house"],rgsand:[146,62,"D","mal","0.2.4.5.7.5.4.2.0.2.4.7.9.7.5.4.","0.0.5.4.","dash"]});
{const C={rgspa:"หม้อยาของใบบัวเดือดปุด ๆ ทั้งเรือนหอมตะไคร้",rgkorat:"กระสอบหนังควายแกว่งช้า ๆ แล้วเหวี่ยงกลับมาแรงกว่าเดิม",rgshow:"สามสอง… ไฟแดงติด รายการมวยสดเริ่มแล้ว",rgsand:"ทรายนุ่มจนขาจม วิ่งสิบเมตรเหมือนวิ่งร้อยเมตร"};Object.assign(AB_CAP,C);for(const k in C)if(!CFX[k])CFX[k]={bg:"gym",cap:C[k]};}
/* v1.91.593 (Man, 30 Dec: "okay" to the simulated numbers): by the time a region's four belts are home most of the girls sit at the 20 ceiling, so +0.1 alone did next to nothing.
   Whoever fights in the week the activity was done gets a hand in the ring too; the next week it is gone (campUsed is cleared). One activity a week, so the two never add up.
   Measured against the four champions, 5 rounds, 10,000 bouts each, even pairs: 49% → Korat 52/54, Andaman 51/52; with a trained corner team 62% → 66 and 64. */
const RGF_FX={rgkorat:["rg_isan",[.02,.035],["ออกอาวุธแม่น +2%","ออกอาวุธแม่น +3.5%"]],rgsand:["rg_south",[.3,.5],["แรงฟื้นตอนพัก +30%","แรงฟื้นตอนพัก +50%"]]};
const rgfOn=(G,b)=>{const X=G&&!G.demo&&RGF_FX[G.campUsed],f=X&&b&&!b.ev&&G.F[b.a],l=X?(G.fac||{})[X[0]]||0:0;return f&&f.camp==="player"&&l?{k:X[0],v:X[1][Math.min(2,l)-1],t:X[2][Math.min(2,l)-1]}:null;};
const rgfPre=b=>{const q=rgfOn(G,b);return q?`<b class="goldt">${FACILITIES[q.k].name}</b> ${q.t} · `:"";};
{const _cw=crewApply;crewApply=function(G,S,b){const r=_cw.apply(this,arguments),q=S&&rgfOn(G,b);if(q){if(q.k==="rg_isan")S.prep=(S.prep||0)+q.v;else S.crewRub=(S.crewRub||0)+q.v;}return r;};}
