/* ================= v1.91.593 (Man, 30 Dec 2026): Children's Day, Chinese New Year and Valentine — built, and hidden =================
   "build the three of them now but keep them hidden; judge how long each should run and what it gives; a fun, new story, old ways of playing mixed with new ones"
   This file is the door: the dates, the letter, the switch and the loader. Everything a player only needs once an event is open (scenes, games, music, pictures) sits in fest.js,
   a file of its own like region.js, so nobody downloads it before. Before its first day nothing of an event shows: no letter, no card in the album, no line in Settings.
   30 Dec, Man: "let them open by themselves on their dates" — FEV_LIVE.<k>=1 means exactly that; 0 shuts one for good. To look at one before its day: …/#festdev (stays on in this browser), or …/#fest=kid | cny | val to walk straight into one. */
const FEV_LIVE={kid:1,cny:1,val:1};
/* Every event runs ten real days with two weekends in them, and comes back by itself every year.
   Children's Day = the second Saturday of January (from the Friday before). Chinese New Year follows the moon: big day from the table, eight days before it to the day after. Valentine = 12–21 February.
   Why ten days: of the players of the last ten days nine in ten came on a single day (PostHog, 30 Dec), so the first outfit is won on the first visit and whoever comes late can catch up on every day missed (fevCap). */
const FEV_MOON={2027:"02-06",2028:"01-26",2029:"02-13",2030:"02-03",2031:"01-23",2032:"02-11",2033:"01-31",2034:"02-19",2035:"02-08"};
const FEV={
 kid:{n:"วันเด็ก",t:"วันที่ทั้งค่ายเจ็ดขวบ",img:"bg_kidday.webp",ic:"🎈",per:6,from:"ป้าแต๋ว ร้านส้มตำหน้าวัด",say:"ปีนี้ค่ายเราเปิดบ้านให้เด็กทั้งตำบลเลยนะ ป้าทำน้ำแดงไว้สองโอ่ง แต่ห้ามใครไปแตะกล้องถ่ายรูปเก่าของปู่ชัยเด็ดขาด ป้าเตือนแล้วนะ"},
 cny:{n:"ตรุษจีน",t:"สิงโตตัวนี้ไม่มีก้น",img:"bg_cny_poles.webp",ic:"🦁",per:6,from:"หงส์ คณะสิงโตหงส์ฟ้า",say:"ถึงผู้จัดการค่ายศิริชัย ฉันชื่อหงส์ หัวหน้าคณะสิงโต คนเล่นก้นสิงโตของฉันลาออกไปขายชานม เหลือเวลาไม่กี่วัน ได้ยินว่าที่ค่ายคุณมีแต่คนขาแข็งแรง ขอยืมสองคน"},
 val:{n:"วาเลนไทน์",t:"เวทีนี้มีกี่กล่อง",img:"bg_val_stage.webp",ic:"🎁",per:6,from:"โกโก้ เชฟช็อกโกแลต แชมป์ของขวัญสามปีซ้อน",say:"สวัสดีชาวค่ายศิริชัย ปีนี้เวทีวาเลนไทน์นับแต้มด้วยกล่องของขวัญจากคนดู ฉันได้เยอะสุดมาสามปีแล้ว เหงามากเลย มีใครกล้ามาแข่งไหม"}};
const fevDay=(y,m,d)=>{const t=new Date(y,m-1,d);return `${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,"0")}-${String(t.getDate()).padStart(2,"0")}`;};
function fevWin(k,y){y=y||+todayStr().slice(0,4);if(k==="kid"){const s=1+(6-new Date(y,0,1).getDay())+7;return {from:fevDay(y,1,s-1),big:fevDay(y,1,s),to:fevDay(y,1,s+8)};}
  if(k==="cny"){const [m,d]=(FEV_MOON[y]||"02-06").split("-").map(Number);return {from:fevDay(y,m,d-8),big:fevDay(y,m,d),to:fevDay(y,m,d+1)};}
  return {from:fevDay(y,2,12),big:fevDay(y,2,14),to:fevDay(y,2,21)};}
function fevDev(){try{if(/festdev|fest=/.test(location.hash||""))localStorage.setItem("mtm_festdev","1");return window.MTM_FESTGO||localStorage.getItem("mtm_festdev")==="1";}catch(e){return false;}}
const fevIn=k=>{const W=fevWin(k),t=todayStr();return t>=W.from&&t<=W.to;};
/* on = its days are here (or it is being looked at before they are) */
const fevOn=k=>!liveEvOff()&&(FEV_LIVE[k]?fevIn(k)||fevDev():fevDev());
const fevOf=(G,k)=>G&&G.ev&&G.ev[k]&&G.ev[k].got?G.ev[k]:null;
const fevShown=k=>(!!FEV_LIVE[k]&&fevIn(k))||fevDev()||!!(typeof G!=="undefined"&&fevOf(G,k));
/* stars that can be on the board by now: so many for every day the event has been running, whether the player was there or not; all of them once it is over */
function fevCap(G,k){const L=fevOf(G,k);if(!L)return 0;const W=fevWin(k,L.yr),t=todayStr();if(t<W.from||t>W.to)return 999;return FEV[k].per*(1+Math.round((new Date(t+"T00:00:00")-new Date(W.from+"T00:00:00"))/864e5));}
/* which day of the event it is, for the numbers in PostHog: 1..10, 0 before it, 99 after */
function fevDayN(G,k){const L=fevOf(G,k),W=fevWin(k,L&&L.yr),t=todayStr();return t<W.from?0:t>W.to?99:1+Math.round((new Date(t+"T00:00:00")-new Date(W.from+"T00:00:00"))/864e5);}
const fevBig=k=>todayStr()===fevWin(k).big;
let FEST_P=null;
function festLoad(){if(typeof FXG!=="undefined")return Promise.resolve(1);if(FEST_P)return FEST_P;if(typeof window==="undefined"||!window.MTM_JS)return Promise.reject(new Error("no loader"));
  const l=window.LANG;FEST_P=window.MTM_JS((l==="en"?"fest-en.js":l==="ja"?"fest-ja.js":l==="zh"?"fest-zh.js":"fest.js")+"?v="+(window.MTM_BUILD||"")).then(()=>{if(typeof FXG==="undefined")throw new Error("fest.js did not run");return 1;},e=>{FEST_P=null;throw e;});return FEST_P;}
function fevNew(G,k){G.ev=G.ev||{};const d=G.ev[k]&&G.ev[k].dress||{},y=+todayStr().slice(0,4);G.ev[k]=Object.assign({st:0,best:{},runs:{},seen:{},rw:{},won:0},G.ev[k]||{},{got:G.week||1,season:G.season||1,yr:todayStr()>fevWin(k,y).to?y+1:y,dress:d});return G.ev[k];}
/* a bout of an event dresses its fighter for the evening; if the page was closed in the middle she gets her own clothes back here */
function fevUndress(G){if(typeof UI!=="undefined"&&UI.fight)return;for(const k in FEV){const L=fevOf(G,k);if(L&&L.of){for(const [id,o] of L.of)if(G.F[id])G.F[id].outfit=o;delete L.of;}}}
function fevOpen(k){if(!G||!FEV[k])return;fevUndress(G);festLoad().then(()=>{const L=fevOf(G,k)||fevNew(G,k);evTrack("fest_open",{k,first:L.seen.a?0:1,day:fevDayN(G,k),st:L.st,week:G.week,season:G.season||1});save();if(!L.seen.a)FXG.story(k,"a",()=>fevHub(k));else fevHub(k);})
  .catch(e=>{console.warn("fest",e);evTrack("fest_fail",{k,msg:String(e&&e.message||e).slice(0,120)});toast("เปิดงานไม่ได้ ลองใหม่อีกครั้ง");});}
function fevHub(k){UI.modal={type:"fev",k};render();}
UPG_MODAL.fev=m=>{if(typeof FXG==="undefined"){festLoad().then(()=>render()).catch(()=>{});return `<p class="center">กำลังเปิดงาน…</p>`;}return FXG.hub(m.k);};
/* ---------- Tani, some nights later: she kept the suit on, and comes to say so in a dream (Man, 30 Dec) ---------- */
{const T=t=>({n:"npc",who:"นางตานี",img:"tani_dino",t}),R=t=>({n:"npc",who:"นางตานี",img:"tani_cny",t}),N=(t,o)=>({n:"nar",t,...(o||{})}),due=(G,k)=>{const L=fevOf(G,k);return !!(L&&L.tani&&!G.casual&&!G.trial&&typeof GHX!=="undefined"&&GHX.gnHas(G)&&absWeek(G)>=(L.twk||0)+2);};
EVENTS.push({id:"fev_tani_kid",pri:22,look:"casual",bg:"dream",when:G=>due(G,"kid"),steps:G=>[
  N("คืนนั้นคุณฝันว่ายืนอยู่หน้ากอกล้วย ใบกล้วยไหวทั้งที่ไม่มีลม"),
  T("หลับแล้วใช่ไหม ดี ข้าไม่ชอบพูดกับคนกรน"),
  N("นางตานียังใส่ชุดไดโนเสาร์อยู่ หางพาดอยู่บนใบตอง"),
  T("อย่าเข้าใจผิด ข้าใส่เพราะมันอุ่น …กลางคืนในกอกล้วยมันเย็น"),
  {choice:[{t:"\"เข้ากับเธอดีนะ\"",then:[T("…พูดอีกทีซิ เมื่อครู่ลมมันแรง ข้าไม่ได้ยิน")]},{t:"\"สมัยก่อนมีวันเด็กไหม\"",then:[T("ไม่มีหรอก สมัยข้า เด็กโตขึ้นทีละนิด โดยไม่มีใครฉลองให้")]}]},
  T("ข้าจำไม่ได้แล้วว่าตอนเจ็ดขวบเป็นอย่างไร มันนานเกินไป"),
  T("แต่วันนั้น ตอนที่เจ้าเด็กผมขาวปีนขึ้นมาขี่คอข้า ข้านึกออกขึ้นมานิดหนึ่ง …ว่าเคยมีคนให้ข้าขี่คอเหมือนกัน"),
  N("ใบกล้วยใบหนึ่งร่วงลงในมือคุณ มันถูกพับเป็นไดโนเสาร์ตัวเล็ก ๆ"),
  T("เอาไปให้พวกนั้น บอกว่าเก็บได้ อย่าบอกว่าข้าพับ"),
  N("ตอนเช้า ในมือคุณมีใบตองแห้งหนึ่งใบ ยังพับเป็นรูปเดิม",{bg:"camp",show:[]})]},
 {id:"fev_tani_cny",pri:22,look:"casual",bg:"dream",when:G=>due(G,"cny"),steps:G=>[
  N("คุณฝันเห็นโคมแดงดวงหนึ่ง แขวนอยู่กลางกอกล้วย ทั้งที่ไม่มีใครเอาไปแขวน"),
  R("คนเขาว่าผีกลัวสีแดง ข้าใส่มาทั้งคืนแล้ว ไม่เห็นกลัวเลย"),
  {choice:[{t:"\"สีแดงสวยดี\"",then:[R("…ข้ารู้อยู่แล้ว แต่พูดต่อได้")]},{t:"\"คืนนั้นกินอิ่มไหม\"",then:[R("ผีไม่อิ่ม ผีได้แค่กลิ่น …แต่กลิ่นหมูกรอบนั่นใช้ได้")]}]},
  R("สมัยก่อน คืนแบบนั้น แต่ละบ้านจะวางจานเผื่อไว้หนึ่งใบ ให้คนที่ไม่อยู่แล้ว"),
  R("ข้าเห็นนะ ที่โต๊ะของพวกเจ้ามีจานเกินมาใบหนึ่ง ไม่มีใครถามว่าของใคร"),
  N("คุณนึกออก คืนนั้นมะลินับจานสองรอบ แล้วบอกว่าครบแล้ว ทั้งที่มันเกิน"),
  R("หกสิบปีแล้ว ที่ไม่มีใครวางจานให้ข้า"),
  R("…บอกนางด้วยว่าอร่อย"),
  N("เช้าวันนั้นมีส้มหนึ่งลูกวางอยู่บนโต๊ะครัว ข้าง ๆ จานของมะลิ ไม่มีใครรู้ว่าใครเอามาวาง",{bg:"camp",show:[]})]});}
/* ---------- the letter: one per event and year, from somebody who has a part in it ---------- */
const fevMail=(G,k)=>(G.mail||[]).find(m=>m.kind==="event"&&m.ev===k);
function fevWeekly(G){if(!G||G.casual||G.trial||G.ended)return;for(const k in FEV){if(!fevOn(k)||!evOpen(G))continue;const y=+todayStr().slice(0,4),F=G.flags=G.flags||{};if(F["fev_"+k]===y||fevMail(G,k))continue;F["fev_"+k]=y;
  addMail(G,{kind:"event",ev:k,from:FEV[k].from,title:`${FEV[k].n}: ${FEV[k].t}`,body:FEV[k].say});evTrack("fest_letter",{k,week:G.week,season:G.season||1});}}
{const _w=mailWeekly;mailWeekly=function(G){const r=_w.apply(this,arguments);try{fevUndress(G);fevWeekly(G);}catch(e){console.warn("fest letter",e);}return r;};}
{const _a=evMailAct;evMailAct=function(m){if(!m||!FEV[m.ev])return _a.apply(this,arguments);const W=fevWin(m.ev);return `<button class="fevgo" data-act="fevgo" data-v="${m.ev}"><span style="background-image:url(${ASSET+FEV[m.ev].img})"></span><b>ไปงาน${FEV[m.ev].n} ▸</b><small>ถึง ${dayTxt(W.to)}</small></button>`;};}
{const _k=mailKeep;mailKeep=function(m){return m&&m.kind==="event"&&FEV[m.ev]?"event":_k.apply(this,arguments);};}
{const _h=loyMailHot;loyMailHot=function(m){return m&&m.kind==="event"&&FEV[m.ev]?true:_h.apply(this,arguments);};}
EV_SHOWN.push("kid","cny","val");
/* an event that was opened is played from Settings from then on, like the older ones */
{const _c=codeContentHTML;codeContentHTML=function(){const h=_c.apply(this,arguments),B=Object.keys(FEV).filter(k=>fevOf(G,k)||(fevDev()&&!liveEvOff())).map(k=>`<button class="btn sm" data-act="fevgo" data-v="${k}">${FEV[k].n} ▸</button>`).join("");if(!B)return h;
  return h?h.replace('<span class="obtns">',`<span class="obtns">${B}`):`<div class="set"><span><b>อีเวนต์</b><small>กลับไปเล่นได้ทุกเมื่อ</small></span><span class="obtns">${B}</span></div>`;};}
/* ================= v1.91.618 (Man, 31 Dec 2026, 01:10): "make camp decorations to give away in the Children's Day, Chinese New Year and Valentine events too, along the lines of Christmas" =================
   Six pieces an event, all of them won with the stars of the board and none of them sold; they stay with the camp for good. The pictures are put together from the events' own drawings (balloons, firecrackers, chocolate boxes) on the camp's own gates, rings and trees.
   [stars, slot, name, stars on the decor page] — the slot's key is f + the event */
const FEV_DEC={kid:[[2,"bags","กระสอบลูกโป่ง","R"],[6,"track","ลู่วิ่งลูกโป่ง","R"],[11,"gate","ซุ้มลูกโป่งไดโนเสาร์","SR"],[16,"tree","ต้นไม้ออกลูกโป่ง","SR"],[20,"vehicle","สองแถวพาเหรดวันเด็ก","SR"],[24,"ring","เวทีวันเด็ก","SR"]],
 cny:[[2,"bags","กระสอบดอกเหมย","R"],[6,"track","ลู่วิ่งพรมมงคล","R"],[11,"gate","ซุ้มประทัดโคมแดง","SR"],[16,"tree","ต้นเหมยแขวนอั่งเปา","SR"],[20,"vehicle","รถแดงคณะสิงโต","SR"],[24,"ring","เวทีก้อนทอง","SR"]],
 val:[[2,"bags","กระสอบหัวใจ","R"],[6,"track","ลู่วิ่งหัวใจ","R"],[11,"gate","ซุ้มดอกไม้หัวใจ","SR"],[16,"tree","ต้นซากุระหัวใจ","SR"],[20,"vehicle","รถตู้ส่งช็อกโกแลต","SR"],[24,"ring","เวทีกล่องหัวใจ","SR"]]};
{const COL={kid:{ring:"blue",tree:"green",track:"blue"},cny:{tree:"pink"},val:{}},ALL={kid:"yellow",cny:"red",val:"pink"};
 for(const k in FEV_DEC)for(const [at,slot,name,r] of FEV_DEC[k]){CAMP_DECOR[slot].items["f"+k]={name,r,fe:k,xq:`งาน${FEV[k].n} ★ ${at}`};DECOR_COL[slot]=Object.assign(DECOR_COL[slot]||{},{["f"+k]:COL[k][slot]||ALL[k]});}}
/* on the decor page from the day the event opens; afterwards only for whoever has it */
{const _v=decorVis;decorVis=function(G,slot,key){const D=CAMP_DECOR[slot]&&CAMP_DECOR[slot].items[key];if(D&&D.fe&&!decorOwned(G,slot,key)&&!fevOn(D.fe))return false;return _v.apply(this,arguments);};}
const FEV_PFX={bags:"bag_",track:"track_",gate:"gate_",tree:"tree_",vehicle:"car_",ring:"ring_"},fevDecImg=(slot,k)=>"camp/"+FEV_PFX[slot]+"f"+k+".webp";
/* everything the stars have earned by now and the camp does not have yet */
function fevDecDue(G,k){const L=fevOf(G,k);return L?FEV_DEC[k].filter(([at,slot])=>L.st>=at&&!decorOwned(G,slot,"f"+k)):[];}
function fevDecGive(G,k){return fevDecDue(G,k).map(([at,slot,name])=>{xUnlockDec(slot,"f"+k);evTrack("fest_decor",{k,slot,at,day:fevDayN(G,k)});return {t:name,img:fevDecImg(slot,k),dec:slot};});}
const fevDecUse=(G,k,slot)=>{G.decor=G.decor||{};G.decor[slot]="f"+k;};
Object.assign(ACT,{fevgo:d=>{AU.sfx&&AU.sfx("gift");UI.modal=null;fevOpen(d.v);}});
/* ---------- festival clothes in the talks: look "kid", "dino", "cny", "val" ---------- */
function festArt(id,look,mood){if(!/^(kid|dino|cny|val)$/.test(look||""))return null;const five=THAI_IDS.includes(id);if(id==="coach")return look==="cny"?"coach_cny":look==="val"?null:"coach_dino";
  if(id==="pailin")return look==="cny"?"pailin_cny":null;if(id==="prod_B")return look==="cny"?"npc_baiyok_cny":null;if(!five)return null;return `${id}_${look}${look==="val"&&/^(shy|flustered|surprised|pout|sad)$/.test(mood||"")?"_fl":""}`;}
/* read by stand() in ui.js */
/* k, dy, height — measured against the five fighting portraits; the seven-year-olds stand lower and a little smaller */
Object.assign(STAND_SCALE,{kati_kid:[.8,-.027,1536],mali_kid:[.79,-.012,1536],rin_kid:[.8,-.034,1536],ploy_kid:[.78,-.008,1536],fah_kid:[.76,-.02,1536],kati_dino:[1.1,-.004,1536],mali_dino:[1.03,-.082,1536],rin_dino:[1.15,.006,1536],ploy_dino:[1.13,.032,1536],fah_dino:[.98,-.068,1536],
 kati_cny:[1.06,.022,1536],mali_cny:[1.03,.016,1536],rin_cny:[1.13,.034,1536],ploy_cny:[1.08,.05,1536],fah_cny:[.98,.003,1536],kati_val:[1.045,.006,1536],kati_val_fl:[1.045,-.014,1536],mali_val:[.93,-.034,1536],mali_val_fl:[.95,-.044,1536],rin_val:[1.06,.001,1536],rin_val_fl:[1.03,-.022,1536],
 ploy_val:[1.02,.033,1536],ploy_val_fl:[1,.006,1536],fah_val:[1.03,.001,1536],fah_val_fl:[1.03,.013,1536],pailin_cny:[1.1,.032,1536],npc_baiyok_cny:[1,-.034,1536],npc_hong:[1.09,.039,1536],npc_hong_smile:[1.07,.024,1536],npc_koko:[1.1,.053,1536],npc_koko_laugh:[1.1,.055,1536],
 npc_tani_dino:[1.2,.017,1536],npc_tani_cny:[1.22,.076,1536],coach_cny:[1.15,-.002,1536],coach_dino:[1.12,-.004,1536]});
Object.assign(STANDFIT,{kati_kid:[1.7,-.8,.554],mali_kid:[1.7,-.8,.506],rin_kid:[1.7,-.8,.554],ploy_kid:[1.7,-.8,.469],fah_kid:[1.7,-.8,.555],kati_dino:[1.7,-.8,.566],mali_dino:[1.7,-.8,.505],rin_dino:[1.7,-.8,.559],ploy_dino:[1.7,-.8,.456],fah_dino:[1.7,-.8,.58],
 kati_cny:[1.7,-.8,.563],mali_cny:[1.7,-.8,.479],rin_cny:[1.7,-.8,.536],ploy_cny:[1.7,-.8,.47],fah_cny:[1.7,-.8,.531],kati_val:[1.7,-.8,.545],kati_val_fl:[1.7,-.8,.557],mali_val:[1.7,-.8,.486],mali_val_fl:[1.7,-.8,.501],rin_val:[1.7,-.8,.537],rin_val_fl:[1.7,-.8,.532],ploy_val:[1.7,-.8,.435],ploy_val_fl:[1.7,-.8,.456],fah_val:[1.7,-.8,.526],fah_val_fl:[1.7,-.8,.522],
 pailin_cny:[1.7,-.8,.484],npc_baiyok_cny:[1.7,-.8,.544],npc_hong:[1.7,-.8,.526],npc_hong_smile:[1.7,-.8,.538],npc_koko:[1.7,-.8,.517],npc_koko_laugh:[1.7,-.8,.518],npc_tani_dino:[1.7,-.8,.56],npc_tani_cny:[1.7,-.8,.514],coach_cny:[1.7,-.8,.515],coach_dino:[1.7,-.8,.532]});
Object.assign(BGIMG,{kidday:"bg_kidday.webp",kidstage:"bg_kidstage.webp",cnypoles:"bg_cny_poles.webp",cnytable:"bg_cny_table.webp",valstage:"bg_val_stage.webp",valkitchen:"bg_val_kitchen.webp"});
/* ---------- the cards of the events: never in a machine, and in the album only for whoever can win them ----------
   v1.91.594 (Man, 30 Dec: "fix them, make the stories fun to read"): each card is a scene of its own, what happened after the event, not one line under a picture.
   tm:1 = a picture of the whole camp: it works like the other group cards (every stat, half as much) and not as one girl's own card, so no girl is ahead because of an event */
const FC={N:(t,o)=>({n:"nar",t,...(o||{})}),G:(n,f,t)=>({n,f,l:"casual",t}),P:(who,t)=>({n:"npc",who,t}),C:t=>({n:"coach",t}),Q:(...L)=>({choice:L.map(([t,...then])=>({t,then}))})};
const fevCard=(id,k,c,r,t,f,bg,at,q,steps,o)=>{CARDS[id]={c,r,ev:1,fev:k,t,q,hint:`รางวัลงาน${FEV[k].n}`,bg,need:()=>false,steps,...(o||{})};CARD_ART[id]={f,at};};
{const {N,G:S,P,C,Q}=FC,TW="ป้าแต๋ว";
fevCard("fev_kid","kid","kati","SSR","รูปหมู่วันเด็ก","ssr_kidday","kidday",0,"แถวหน้าเด็กเจ็ดขวบห้าคน แถวหลังไดโนเสาร์หนึ่งตัว ทุกคนยิ้มพร้อมกันพอดี ไม่มีใครนับหนึ่งสองสาม",[
 N("รูปวันเด็กแขวนข้างตู้กับข้าวได้สามวัน ป้าแต๋วก็เดินมาเพ่งใกล้ ๆ จนจมูกเกือบชนกระจก",{bg:"kitchen"}),
 P(TW,"เด็กห้าคนแถวหน้านี่ วันนั้นป้าปูเสื่อให้นอน แล้วหายไปไหนกันหมด ยังไม่ทันได้กินขนมเลย"),
 N("ห้าคนที่กำลังกินข้าวอยู่ หยุดเคี้ยวพร้อมกัน"),
 S("kati","flustered","กลับบ้านไปแล้วค่ะ! บ้านไกลมากเลยค่ะ!"),
 P(TW,"ไกลแค่ไหน"),
 S("rin","flustered","ประมาณสิบเจ็ดปีค่ะ"),
 S("ploy","pout","…ริน"),
 P(TW,"คนผมม่วงนี่ เก็บค่าที่นอนหน้าพัดลมป้าไปห้าบาท"),
 N("พลอยวางช้อน ล้วงเหรียญห้าบาทมาวางบนโต๊ะเงียบ ๆ"),
 S("ploy","flustered","…เขาฝากมาคืน"),
 P(TW,"แล้วแถวหลังก็มีเกินมาคนหนึ่ง คนนี้ป้าไม่ได้ปูเสื่อให้"),
 N("ทุกคนหันมามองคุณ คุณก้มหน้ากินข้าวเร็วขึ้น"),
 Q(["\"ปีหน้าเด็ก ๆ จะมาอีก\"",P(TW,"งั้นฝากบอกเด็ก ๆ ด้วยนะ ว่าป้ารอ"),S("mali","happy","ได้ยินแล้วค่ะ~"),N("รินเตะขามะลิใต้โต๊ะหนึ่งที")],
   ["\"ป้าจำหน้าเด็กได้ด้วยเหรอ\"",P(TW,"จำได้สิ คนนี้ยิ้มทั้งวันเลย แต่ตอนนอนกำนิ้วป้าไว้แน่น"),N("มะลิก้มหน้าลงไปในชามข้าว หูแดงไปหมด")]),
 N("เย็นนั้นมีขนมครกห้าถุงแขวนอยู่ใต้รูป กับถุงเล็กอีกหนึ่งถุง เขียนว่า \"ของคนที่เกินมา\""),
 S("fah","happy","ถุงนี้ของฟ้า! …ของเด็กผมเงินคนนั้น! ฟ้าเก็บไว้ให้เฉย ๆ!"),
 N("ป้าแต๋วหันไปล้างจาน ไหล่สั่นอยู่นานมาก ไม่มีใครกล้าถามว่าป้ารู้ตั้งแต่เมื่อไหร่")],{tm:1});
fevCard("fev_cny","cny","fah","SSR","โต๊ะวันรวมญาติ","ssr_cny_table","cnytable",10,"เก้าอี้ไม่พอ เลยลากเบาะซ้อมมานั่ง คนที่ไม่มีบ้านให้กลับในวันตรุษจีน มีที่นั่งตรงนี้ครบทุกคน",[
 N("บ่ายก่อนมื้อรวมญาติ รินแปะผังที่นั่งไว้ข้างเวที สิบที่นั่ง ลงตัวพอดี ห้ามใครแตะ",{bg:"camp"}),
 S("kati","flustered","คือ… หนูชวนลุงช่างเงินไว้ค่ะ ลุงบอกว่าทุกปีกินกับทีวี"),
 S("rin","happy","สิบเอ็ดค่ะ ยังขยับได้"),
 S("mali","happy","มะลิก็ชวนไว้ค่ะ~ คุณป้าที่ตลาด …กับเพื่อนคุณป้า …กับหลานเพื่อนคุณป้า"),
 S("ploy","pout","พี่ไม่ได้ชวนใคร"),
 N("ผู้ชายคนหนึ่งยืนถือลังส้มอยู่หน้าประตู บอกว่าคนผมม่วงให้ที่อยู่มา"),
 S("ploy","flustered","…เขาเป็นยามหน้าห้าง เฝ้าประตูมาสิบปี วันตรุษจีนไม่เคยได้นั่งกินข้าว แค่นั้นแหละ"),
 N("รินขีดฆ่าผังฉบับที่เจ็ด แล้ววางปากกาลง"),
 S("rin","happy","ฉันเลิกวาดแล้วค่ะ ใครมาก็ลากอะไรมานั่งได้เลย"),
 N("เก้าอี้หมดก็ใช้ลังน้ำ ลังหมดก็ใช้เบาะซ้อม เบาะหมด ครูแดงก็ล้มกระสอบทรายลงมานอน นั่งได้สี่คน"),
 N("ค่ำนั้นไม่มีใครนั่งตรงผังเลยสักคน และไม่มีใครไม่มีที่นั่ง"),
 C("กระสอบใบนี้โดนเตะมาสิบปี วันนี้ให้มันพักบ้าง"),
 Q(["ลองนับหัวคนดู",N("นับสามรอบ ได้ไม่เท่ากันสักรอบ เพราะมีคนเดินเข้ามาเรื่อย ๆ"),S("rin","flustered","ไม่ต้องนับก็ได้ค่ะ …ฉันพูดเองยังตกใจเลย")],
   ["ยืนดูอยู่ข้างเวที",S("fah","happy","นายยืนทำไม! ที่นายอยู่นี่!"),N("ฟ้าตบเบาะข้างตัวสองที ฝุ่นขึ้นมาหนึ่งก้อน")]),
 N("พี่ยามกินไปครึ่งชาม แล้วลุกไปยืนเฝ้าประตูค่ายเองตามความเคยชิน"),
 S("ploy","happy","นั่งลงเถอะ วันนี้ประตูไม่ต้องมีคนเฝ้า ใครจะเข้าก็เข้ามา"),
 N("คืนนั้นประตูค่ายเปิดทิ้งไว้จนเช้า มีหมาเดินเข้ามาสองตัว ได้ที่นั่งทั้งคู่")],{tm:1});
fevCard("fev_lion","cny","fah","SR","สิงโตของค่ายศิริชัย","ssr_cny_lion","cnypoles",8,"หัวไปทางซ้าย ก้นไปทางขวา แต่กระโดดถึงเสาต้นสุดท้ายพร้อมกัน",[
 N("วันรุ่งขึ้น เด็ก ๆ จากตลาดมายืนเต็มหน้าค่าย ขอดูสิงโตกระโดดอีกรอบ",{bg:"camp"}),
 S("kati","happy","ฟ้า! รอบเดียว! เสาเดียวก็ได้!"),
 S("fah","pout","ก้นลาพักร้อน"),
 N("เด็กคนหนึ่งเดินอ้อมไปข้างหลังสิงโต แล้วถามว่าทำไมก้นไม่มีตา"),
 S("fah","flustered","…ก็ข้างหน้ามีแล้วไง ข้างหลังมีไว้ดันให้ลอย"),
 P("เด็กจากตลาด","งั้นก้นก็เก่งกว่าหัวสิ หัวแค่ลอยเฉย ๆ"),
 N("ฟ้าลุกขึ้นใส่ขาสิงโต เร็วที่สุดในรอบสิบวัน"),
 Q(["\"ไม่ลาแล้วเหรอ\"",S("fah","happy","ก้นมีแฟนคลับแล้ว! นายไม่เห็นเหรอ!")],
   ["ไปตีกลองให้",N("คุณตีเร็วไปหนึ่งจังหวะ สิงโตเลี้ยวซ้ายครึ่งตัว เลี้ยวขวาครึ่งตัว"),S("kati","surprised","ผู้จัดการ! เป็นสองตัวแล้วค่ะ!")]),
 N("แล้วทั้งสองคนก็กระโดดพร้อมกัน ผ้าแดงกางเต็มฟ้า เด็กทั้งแถวร้องออกมาเป็นเสียงเดียว"),
 N("ในเสียงนั้น มีเสียงหนึ่งตะโกนว่า \"ก้นสู้ ๆ\""),
 S("fah","flustered","…ปีหน้าฟ้าไม่เป็นหัวแล้ว บอกกะทิด้วย")]);
/* the five evenings of Valentine: SR, they are given and not drawn, so an SSR from a machine keeps its worth. The first line is that night, the rest is what came of it */
fevCard("fev_val_kati","val","kati","SR","พันมือข้างนี้","ssr_val_kati","valstage",0,"กะทิพันมือให้ช้ามาก เพราะถ้าเสร็จเร็วก็ไม่มีข้ออ้างจะนั่งต่อ",[
 N("คืนวาเลนไทน์ กะทิพันมือให้คุณช้ามาก เพราะถ้าเสร็จเร็วก็ไม่มีข้ออ้างจะนั่งต่อ",{bg:"camp"}),
 N("สี่วันผ่านไป แผลกระดาษบาดหายสนิทแล้ว ผ้ายังอยู่"),
 C("เอ็งเจ็บมือข้างนั้นมาสี่วันแล้วนะ ไปหาหมอไหม"),
 N("กะทิเตะกระสอบพลาดเป็นครั้งแรกของสัปดาห์"),
 S("kati","flustered","ยะ… ยังไม่หายค่ะครู! หนูพันเอง หนูรู้!"),
 C("พันท่าไหนวะ เงื่อนออกมาเป็นตัว ก ไก่"),
 Q(["\"เงื่อนนี้แก้ไม่ออก\"",S("kati","flustered","แก้ได้ค่ะ ดึงตรงหาง …แต่อย่าดึงนะคะ")],
   ["ซ่อนมือไว้ข้างหลัง",N("ครูแดงมองมือคุณ มองกะทิ แล้วเงยหน้ามองเพดาน"),C("…เออ แผลแบบนี้หายช้า")]),
 N("เย็นนั้นกะทิเดินมาหา ในมือมีผ้าพันมือม้วนใหม่"),
 S("kati","flustered","ผืนเก่าเลอะแล้วค่ะ หนูมาเปลี่ยนให้ …แผลหายแล้วก็เปลี่ยนได้ใช่ไหมคะ"),
 N("คราวนี้ใช้เวลานานกว่าคืนนั้นอีกสิบนาที")]);
fevCard("fev_val_mali","val","mali","SR","คำแรกของชาม","ssr_val_mali","valstage",0,"มะลิป้อนเกี๊ยวคำแรกให้คนอื่นก่อนเสมอ คืนนี้มีคนป้อนกลับ",[
 N("คืนวาเลนไทน์ มะลิป้อนเกี๊ยวคำแรกให้คนอื่นเหมือนเคย แล้วมีคนป้อนกลับ",{bg:"kitchen"}),
 N("ตั้งแต่คืนนั้น กฎของมะลิก็เริ่มรวน"),
 N("มื้อเช้า มะลิตักไข่เจียวคำแรก ยื่นไปทางกะทิ แล้วช้อนก็ค้างอยู่กลางอากาศ"),
 S("kati","surprised","มะลิ? ไม่ให้แล้วเหรอ"),
 S("mali","flustered","ให้ค่ะ! ให้… เดี๋ยวนะคะ มะลิลืมว่าต่อไปต้องทำยังไง"),
 N("เธอหันช้อนกลับมาเข้าปากตัวเอง ทั้งโต๊ะวางช้อนลงพร้อมกัน"),
 S("fah","surprised","มะลิกินคำแรกเอง!"),
 S("mali","flustered","อร่อยจังค่ะ… คำแรกมันร้อนแบบนี้เองเหรอคะ~"),
 Q(["ตักคำที่สองให้เธอ",S("mali","flustered","ผู้จัดการคะ! แบบนี้มะลิก็ไม่ได้ให้ใครเลยสิคะ~"),N("พูดแบบนั้น แต่ก็อ้าปากรอ")],
   ["\"พรุ่งนี้คำแรกของใคร\"",S("mali","happy","พรุ่งนี้ของผู้จัดการค่ะ~ มะรืนของมะลิ สลับกันนะคะ")]),
 N("กฎใหม่ติดอยู่ข้างตู้กับข้าว ลายมือมะลิ \"คำแรกผลัดกันกิน ยกเว้นครูแดง ครูแย่งอยู่แล้ว\"")]);
fevCard("fev_val_rin","val","rin","SR","หน้าที่ยังว่าง","ssr_val_rin","valstage",0,"ในสมุดของรินมีหน้าหนึ่งที่ยังว่าง เธอเว้นไว้ตั้งใจ",[
 N("คืนวาเลนไทน์ รินเปิดหน้าว่างให้คุณดู ไม่มีแม้แต่วันที่ เธอเว้นไว้ตั้งใจ",{bg:"kitchen"}),
 N("แล้วเธอก็ลืมสมุดเล่มนั้นไว้ในโรงอาหาร"),
 N("บ่ายวันต่อมา ทั้งค่ายยืนล้อมหน้าว่างหน้านั้น"),
 S("fah","happy","พี่รินเขียนไม่ทันแน่เลย! ฟ้าช่วยเติมให้!"),
 N("ฟ้าวาดเสือ มะลิแปะดอกไม้แห้ง กะทิเขียนว่า \"สู้ ๆ\" ครูแดงจดเบอร์ร้านก๋วยเตี๋ยว"),
 S("ploy","pout","…แล้วใครจะบอกเธอ"),
 N("รินเดินเข้ามา เห็นหน้าสมุด แล้วยืนนิ่งไปสี่วินาทีครึ่ง"),
 S("rin","flustered","หน้านี้… ฉันเขียนเสร็จแล้วค่ะ มันเสร็จแบบว่าง ๆ"),
 Q(["\"เดี๋ยวช่วยลบให้\"",S("rin","flustered","ไม่ต้องลบค่ะ …หน้าว่างหน้านั้น ฉันจำได้ทุกตารางเซนติเมตร")],
   ["พลิกไปหน้าถัดไป แล้วส่งปากกาคืน",N("รินรับปากกา มองหน้าใหม่อยู่ครู่หนึ่ง แล้วปิดสมุดโดยไม่เขียน"),S("rin","happy","หน้านี้ก็ว่างไว้ก่อนค่ะ เผื่อคุณว่าง")]),
 N("คืนนั้น รินโทรไปที่เบอร์ร้านก๋วยเตี๋ยวที่ครูแดงจดไว้ จองสองที่")]);
fevCard("fev_val_ploy","val","ploy","SR","รับไปสิ","ssr_val_ploy","valstage",0,"พลอยบอกว่าเป็นของค่ายแจก แต่ใต้ฝามีชื่อคุณ",[
 N("คืนวาเลนไทน์ พลอยยื่นกล่องมาให้ บอกว่าเป็นของค่ายแจก แต่ใต้ฝามีชื่อคุณ",{bg:"kitchen"}),
 N("เช้าวันต่อมา รินเปิดสมุดบัญชีค่ายกลางโต๊ะอาหาร"),
 S("rin","happy","ของค่ายแจกเมื่อคืน ลงบัญชีหมวดไหนดีคะ ฉันหาใบเบิกไม่เจอ"),
 S("ploy","pout","…ไม่ต้องลง"),
 S("kati","surprised","ค่ายแจกของด้วยเหรอคะ! หนูไม่ได้เลย!"),
 S("mali","happy","มะลิก็ไม่ได้ค่ะ~"),
 S("fah","surprised","ฟ้าก็ไม่ได้! แจกกี่กล่องอะ!"),
 N("พลอยเคี้ยวข้าวคำเดิมอยู่นานมาก"),
 Q(["\"แจกกล่องเดียว หมดแล้ว\"",N("ทั้งโต๊ะหันมามองคุณพร้อมกัน แล้วหันไปมองพลอยพร้อมกัน"),S("ploy","flustered","…กินข้าวไป")],
   ["กินข้าวเงียบ ๆ",N("ใต้โต๊ะ มีเท้าข้างหนึ่งเขี่ยเท้าคุณหนึ่งที ไม่ขอบคุณก็ขู่")]),
 N("สายวันนั้น ในตู้เย็นมีช็อกโกแลตอีกสี่กล่อง ติดกระดาษว่า \"ของค่ายแจก\" ลายมือเดิม"),
 S("ploy","flustered","จะได้ลงบัญชีได้ …แต่สี่กล่องนั้นไม่มีชื่อใต้ฝานะ")]);
fevCard("fev_val_fah","val","fah","SR","เหลือลูกสุดท้าย","ssr_val_fah","valstage",0,"ฟ้าแข่งกินช็อกโกแลตชนะขาด แล้วยอมแพ้ตรงลูกสุดท้าย",[
 N("คืนวาเลนไทน์ ฟ้าแข่งกินช็อกโกแลตชนะขาด แล้วยอมแพ้ตรงลูกสุดท้าย",{bg:"dorm_room"}),
 N("เช้าวันต่อมา เธอปวดท้อง"),
 S("fah","sad","นาย… ฟ้าจะตายแล้ว… ฝากบอกกะทิด้วย ไข่เจียวของฟ้า ห้ามแตะ"),
 N("รินวางยาธาตุไว้ข้างหมอน พร้อมกราฟน้ำตาลหนึ่งแผ่น เส้นพุ่งทะลุขอบกระดาษ"),
 N("ตอนเปลี่ยนผ้าห่ม มีช้างพับจากกระดาษห่อช็อกโกแลตหล่นออกมาจากฮู้ด แล้วก็อีกตัว แล้วก็อีกตัว"),
 S("fah","flustered","อย่าดู! …ของเหลือ! ฟ้าพับเล่น!"),
 Q(["\"ไหนว่าไม่เก็บอะไรไว้\"",S("fah","flustered","ก็มันแบน! ใส่กระเป๋าได้! ไม่นับ!")],
   ["เรียงช้างไว้ข้างเตียงให้",N("สิบสองตัวเรียงเป็นแถว ตัวสุดท้ายพับสวยกว่าเพื่อน"),S("fah","flustered","…ตัวนั้นลูกที่ฟ้าแพ้")]),
 N("บ่ายนั้นฟ้าหายดี แล้วเดินไปซื้อกล่องเหล็กใบเล็กมาหนึ่งใบ"),
 S("fah","happy","เอาไว้ใส่ช้าง! ย้ายไปไหนก็ถือมือเดียวได้ …อีกมือฟ้าว่างนะ บอกไว้เฉย ๆ")]);}
/* cardOpen() in story.js keeps them out of sight until the event is open or the card is owned */
/* Tani's two festival suits hang in her own wardrobe */
Object.assign(TANI_FITS,{dino:{n:"ไดโนเสาร์",own:()=>typeof G!=="undefined"&&!!(G&&G.ev&&G.ev.kid&&G.ev.kid.tani),pic:"npc_tani_dino",face:"npc_tani_dino_face",sheet:"tani_dino_sheet.webp",say:"ร้านบอกว่าซื้อสองตัวถูกกว่า ข้าไม่ได้อยากได้นะ"},
 cny:{n:"ตรุษจีน",own:()=>typeof G!=="undefined"&&!!(G&&G.ev&&G.ev.cny&&G.ev.cny.tani),pic:"npc_tani_cny",face:"npc_tani_cny_face",sheet:"tani_cny_sheet.webp",say:"สีแดงก็ดี …แต่ใบตองยังสวยกว่า"}});
(()=>{const s=document.createElement("style");s.textContent=`.fevgo{position:relative;display:grid;grid-template-columns:1fr auto;align-items:end;width:100%;min-height:120px;margin:10px 0 6px;padding:12px;text-align:left;font:inherit;color:#fff;border:0;cursor:pointer;overflow:hidden;background:#2a1a30;box-shadow:0 0 0 2px #0c0818,0 0 0 4px #ffd34d,0 8px 0 2px #0c0818}.fevgo:active{translate:0 4px}
.fevgo span{position:absolute;inset:0;background:center/cover;image-rendering:auto}.fevgo span:after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 35%,rgba(12,8,24,.88))}.fevgo b{position:relative;font-size:20px}.fevgo small{position:relative;color:#ffe9b0}`;document.head.appendChild(s);})();
/* …/#fest=kid: straight into the event, in a save of its own (slot "f"), so nobody has to play up to it */
function fevDemo(k){if(!FEV[k])return;UI.modal=null;toast("กำลังเปิดงาน…");Promise.all([fetch(`saves/trial4.json?v=${window.MTM_BUILD||Date.now()}`).then(r=>{if(!r.ok)throw 0;return r.json();}),festLoad()]).then(([s])=>{if(typeof I18N_FIX==="function")s=I18N_FIX(s);s=safeFix(s);if(!s)throw 0;const sv=typeof loadSave==="function"?loadSave():null;G=s;delete G.demo;G.trial=1;G.lb={off:1};G.gid="fest"+Date.now().toString(36);G.newsSeen=PATCH.id;if(sv&&sv.player)G.player={name:sv.player.name,gender:sv.player.gender};
  G.ev={};G.region=null;try{Object.assign(GHX.ghSt(G),{on:1,stage:3,shrine:1,shrineOK:1});}catch(e){}UI.slot="f";UI.title=null;UI.creator=null;UI.tab="home";UI.advCache={};try{AU.resume();}catch(e){}render();fevOpen(k);}).catch(e=>{console.error(e);toast("เปิดงานไม่ได้ ลองใหม่อีกครั้ง");});}
try{const _h=window.MTM_FESTGO||((/fest=(kid|cny|val)/.exec(location.hash||"")||[])[1]);if(_h)setTimeout(()=>{if(fevDev()&&!(typeof G!=="undefined"&&G))fevDemo(_h);},900);}catch(e){}
