// ================= v1.90 (hidden) ROAD TRIPS — trip cost by camp vehicle + driving scene =================
/* Regional chapter (loaded with region.js only once the chapter opens). The driving scene is wired in round 2:
   ROAD.open(destKey,{onArrive,charge}) shows the trip sheet, charges the cost, plays the drive, then calls onArrive(plan).
   ROAD.demo() opens a free preview (any region × time × vehicle) — also opens from the URL hash #roaddemo.
   The car is the camp's own vehicle slot (CAMP_DECOR.vehicle), drawn with decorVehicle() from pixel.js.
   Rule from Man: the pricier the car, the more economical the trip. */

const ROAD_FUEL_BASE=35; // ฿ per litre at an average week
/* kmL = km per litre (rises with price) · seats = riders who fit (the rest ride the public bus) · fat = fatigue multiplier on the road */
const ROAD_CAR={
 none:{name:"รถทัวร์ประจำทาง",kmL:0,seats:0,fat:1.25},
 songthaew:{kmL:10.5,seats:10,fat:1.15,fuel:"diesel"},
 yellowthaew:{kmL:11,seats:10,fat:1.15,fuel:"diesel"},
 rotdaeng:{kmL:11,seats:10,fat:1.12,fuel:"diesel"},
 tuktuk:{kmL:12,seats:3,fat:1.3,fuel:"lpg"},
 minibus:{kmL:13.5,seats:12,fat:1,fuel:"diesel"},
 bluevan:{kmL:15,seats:12,fat:.95,fuel:"diesel"},
 pinkvan:{kmL:16,seats:12,fat:.95,fuel:"diesel"},
 tourbus:{kmL:16.5,seats:30,fat:.85,fuel:"diesel"},
 limo:{kmL:18,seats:8,fat:.75,fuel:"g95"},
 goldvan:{kmL:21,seats:12,fat:.8,fuel:"diesel"},
 /* v1.91.78 (Man): more cars — diesel = strong, gets there sooner (less road fatigue) but the car costs more; electric = cheapest per km (charged by the unit), dearest to buy */
 pickup:{kmL:12.5,seats:5,fat:.85,fuel:"diesel",fast:1},
 vipvan:{kmL:13,seats:10,fat:.72,fuel:"diesel",fast:1},
 citycar:{kmL:17,seats:5,fat:1.05,fuel:"e20"},
 evsuv:{kmL:6.5,seats:5,fat:.68,fuel:"ev",fast:1},
 evvan:{kmL:5,seats:9,fat:.8,fuel:"ev"}};
/* v1.91.78 (Man): a Thai pump sign — each fuel has its own price; electricity is per unit (kWh) and moves less */
const ROAD_FUELS={diesel:{n:"ดีเซล B7",base:32.9,u:"ลิตร"},g95:{n:"แก๊สโซฮอล์ 95",base:37.3,u:"ลิตร"},g91:{n:"แก๊สโซฮอล์ 91",base:36.9,u:"ลิตร"},e20:{n:"E20",base:34.6,u:"ลิตร"},lpg:{n:"แก๊ส LPG",base:21.2,u:"ลิตร"},ev:{n:"ไฟฟ้า (ชาร์จเร็ว)",base:7.5,u:"หน่วย",calm:1}};
const ROAD_SIGN=["diesel","g95","g91","e20","lpg","ev"];
const roadFuelOf=k=>(ROAD_CAR[k]&&ROAD_CAR[k].fuel)||"diesel";
const ROAD_BUS_PER_KM=1.1,ROAD_TOLL_PER_KM=.35,ROAD_ROOM=650,ROAD_FOOD=180; // per person per km / per km / per room per night / per person per day

const ROAD_REGION={north:{name:"ภาคเหนือ",tag:"เหนือ"},isan:{name:"ภาคอีสาน",tag:"อีสาน"},central:{name:"ภาคกลาง",tag:"กลาง"},south:{name:"ภาคใต้",tag:"ใต้"}};
/* v1.91.16 (Man): the camp is in Chiang Mai, so these are rough road distances from Chiang Mai. final:1 = the regional title ring.
   Real distances are longer overall, so ROAD_KM_K scales the per-km costs and road fatigue to keep a full regional run about as dear as before
   (the north is now the cheap starter region and the south the long haul). Fuel stays honest: litres = km ÷ km/L, with km/L raised to match. */
const ROAD_DEST={
 chiangrai:{name:"เชียงราย",r:"north",km:190},nan:{name:"น่าน",r:"north",km:320},uttaradit:{name:"อุตรดิตถ์",r:"north",km:290},lampang:{name:"ลำปาง",r:"north",km:100},chiangmai:{name:"เชียงใหม่",r:"north",km:15,final:1},
 udon:{name:"อุดรธานี",r:"isan",km:700},khonkaen:{name:"ขอนแก่น",r:"isan",km:680},buriram:{name:"บุรีรัมย์",r:"isan",km:880},ubon:{name:"อุบลราชธานี",r:"isan",km:1030},korat:{name:"นครราชสีมา",r:"isan",km:750,final:1},
 lopburi:{name:"ลพบุรี",r:"central",km:590},suphan:{name:"สุพรรณบุรี",r:"central",km:600},phetchaburi:{name:"เพชรบุรี",r:"central",km:800},chanthaburi:{name:"จันทบุรี",r:"central",km:920},ayutthaya:{name:"พระนครศรีอยุธยา",r:"central",km:620,final:1},
 chumphon:{name:"ชุมพร",r:"south",km:1150},surat:{name:"สุราษฎร์ธานี",r:"south",km:1330},nakhonsi:{name:"นครศรีธรรมราช",r:"south",km:1450},songkhla:{name:"สงขลา",r:"south",km:1650},phuket:{name:"ภูเก็ต",r:"south",km:1550,final:1}};
const ROAD_KM_K=.65;
const roadNights=km=>km<600?0:km<1200?1:2;

// ---------- fuel: changes every week, cheap and dear weeks come in turns, holidays push it up ----------
function roadFuelK(G,wk){const w=wk!=null?wk:(G?gameWeek(G):1),s=((G&&G.seed)||1)%997,r=mulberry32(s*131+w*7919)();
  let p=1+.14*Math.sin(w*1.1+s)+.06*Math.sin(w*.37+s*2)+(r-.5)*.08;const wy=((w-1)%52)+1;if((wy>=14&&wy<=16)||wy>=51||wy<=1)p+=.1;return p;}
function roadFuel(G,wk,type){const t=ROAD_FUELS[type||"diesel"]||ROAD_FUELS.diesel,k=roadFuelK(G,wk),m=t.calm?1+(k-1)*.3:k+(type==="lpg"?(k-1)*-.4:0);return Math.round(t.base*m*100)/100;}
const roadFuelBand=(p,type)=>{const b=(ROAD_FUELS[type||"diesel"]||ROAD_FUELS.diesel).base;return p<b*.94?"cheap":p>b*1.07?"high":"mid";};
/* the news ticker guesses next week right about three times in four */
function roadFuelHint(G){const w=G?gameWeek(G):1,now=roadFuelK(G,w),nx=roadFuelK(G,w+1);let up=nx>now;if(mulberry32((((G&&G.seed)||1)%997)*17+w*31)()<.25)up=!up;
  return up?"ข่าวพลังงาน: สัปดาห์หน้าน้ำมันมีแนวโน้ม ขึ้น ▲":"ข่าวพลังงาน: สัปดาห์หน้าน้ำมันมีแนวโน้ม ลง ▼";}

function roadSignHTML(G){const w=G?gameWeek(G):1,mine=roadFuelOf(roadCarKey(G)),car=roadCarKey(G);
  return `<div class="pump-sign" role="img" aria-label="ป้ายราคาน้ำมันสัปดาห์นี้"><div class="ps-top">⛽ ราคาน้ำมันวันนี้ <small>สัปดาห์ ${((w-1)%52)+1}</small></div>${ROAD_SIGN.map(t=>{const p=roadFuel(G,w,t),b=roadFuelBand(p,t),d=p-roadFuel(G,w-1,t);
    return `<div class="ps-row ${car!=="none"&&t===mine?"mine":""}"><span>${esc(ROAD_FUELS[t].n)}</span><b class="ps-led ${b}">${p.toFixed(2)}</b><i class="${d>0.004?"up":d<-0.004?"dn":""}">${d>0.004?"▲":d<-0.004?"▼":"–"}</i></div>`;}).join("")}
    <div class="ps-foot">${car==="none"?"ค่ายยังไม่มีรถ · นั่งรถทัวร์":`รถค่ายใช้ ${esc(ROAD_FUELS[mine].n)}`} · ${esc(roadFuelHint(G).replace(/^[^:]*:\s*/,""))}</div></div>`;}
function roadCarKey(G){return G?decorChoice(G,"vehicle"):"none";}
function roadCarName(k){return k==="none"?ROAD_CAR.none.name:((CAMP_DECOR.vehicle.items[k]||{}).name||k);}
function roadRiders(G){if(!G)return [];const all=roster(G).filter(f=>!f.injury||f.injury<3);
  /* v1.91.76 (Man): who travels is limited by the camp vehicle's seats — the trip carries its party (planning uses UI.rgParty) */
  const P=(G.region&&G.region.trip&&G.region.trip.party)||(typeof UI!=="undefined"&&UI.rgParty)||null;return P?all.filter(f=>P.includes(f.id)):all;}
/* seats left for fighters: the manager drives, Kru Daeng always comes unless he is on leave; no camp vehicle = bus tickets for a small group */
/* v1.91.87 (Man): Kru Daeng takes a seat and can be left at camp (then no advice on the trip, like when he is on leave); the bus takes any number, a ticket each */
function roadCoachAvail(G){return !(G&&G.coachAwayAbs&&gameWeek(G)<G.coachAwayAbs);}
function roadCoachIn(G){if(!roadCoachAvail(G))return false;const T=G&&G.region&&G.region.trip;if(T&&T.party)return !T.noCoach;return !(typeof UI!=="undefined"&&UI.rgNoCoach);}
function roadSeats(G){const k=roadCarKey(G),C=ROAD_CAR[k]||ROAD_CAR.none;if(k==="none")return 30;return Math.max(1,C.seats-1-(roadCoachIn(G)?1:0));}

/* the whole bill for one trip, there and back */
function roadPlan(G,destKey,carKey,wk){const D=ROAD_DEST[destKey],k=carKey||roadCarKey(G),C=ROAD_CAR[k]||ROAD_CAR.none,ft=C.fuel||"diesel",price=roadFuel(G,wk,ft);
  const people=Math.max(1,roadRiders(G).length)+1/* the manager */+(roadCoachIn(G)?1:0)/* v1.91.76: Kru Daeng */,nights=roadNights(D.km),rt=D.km*2;
  const inCar=k==="none"?0:Math.min(people,C.seats),onBus=people-inCar;
  const litres=C.kmL?rt/C.kmL:0,fuel=Math.round(litres*price),toll=k==="none"?0:Math.round(rt*ROAD_TOLL_PER_KM*ROAD_KM_K),bus=Math.round(onBus*rt*ROAD_BUS_PER_KM*ROAD_KM_K);
  const rooms=Math.ceil(people/2),lodge=nights*rooms*ROAD_ROOM,food=(nights+1)*people*ROAD_FOOD;
  const fat=Math.round(D.km/100*C.fat*1.2*ROAD_KM_K); // fatigue every traveller picks up on the way
  return {dest:destKey,D,car:k,C,ft,unit:(ROAD_FUELS[ft]||ROAD_FUELS.diesel).u,price,band:roadFuelBand(price,ft),people,inCar,onBus,nights,rt,litres,fuel,toll,bus,lodge,food,fat,total:fuel+toll+bus+lodge+food};}

// ---------- driving scene: lines ----------
const ROAD_SCENERY={
 north:["ถนนเริ่มคดเคี้ยวขึ้นเขา หมอกบาง ๆ ลอยเรี่ยยอดสน อากาศเย็นจนต้องปิดหน้าต่าง","นาขั้นบันไดไล่ระดับลงไปในหุบ ป้ายบอกทางมีตัวอักษรล้านนาเขียนกำกับแบบที่เห็นจนชินตา"],
 isan:["ทุ่งนากว้างสุดลูกหูลูกตา ต้นตาลยืนห่าง ๆ กันเป็นระยะ ฟ้ากว้างจนเห็นเมฆทั้งก้อน","ร้านไก่ย่างริมทางควันโขมง กลิ่นข้าวเหนียวลอยเข้ามาทางหน้าต่าง"],
 central:["นาข้าวเขียวสองข้างทาง คลองชลประทานทอดยาวขนานถนนไปจนสุดสายตา","ผ่านวัดริมทางที่หลังคาสีส้มเขียวสะท้อนแดด ร้านของฝากเรียงเป็นแถว"],
 south:["ภูเขาหินปูนตั้งเรียงเป็นแนว ทะเลสีเขียวครามโผล่ให้เห็นเป็นช่วง ๆ ระหว่างสวนยาง","สวนปาล์มกับสวนยางสลับกันไม่รู้จบ ฝนตกปรอยหนึ่งนาที แล้วแดดก็ออก"]};
const ROAD_CAR_GAG={
 none:"ค่ายยังไม่มีรถ ทุกคนเลยนั่งรถทัวร์ประจำทาง เบาะเอนได้นิดเดียว แอร์เย็นเหมือนอยู่ขั้วโลก",
 songthaew:"ลมตีหน้าจนผมทุกคนยุ่งไปหมด ผ้าใบหลังคาสะบัดดังพึ่บพั่บตลอดทาง",yellowthaew:"ลมตีหน้าจนผมทุกคนยุ่งไปหมด ผ้าใบหลังคาสะบัดดังพึ่บพั่บตลอดทาง",rotdaeng:"รถแดงวิ่งผ่านไปทางไหน มีคนโบกเรียกนึกว่ารถรับจ้างตลอด",
 tuktuk:"ตุ๊กตุ๊กนั่งได้แค่สามคน ที่เหลือตามไปด้วยรถทัวร์ แล้วไลน์มาบ่นเป็นระยะ",
 minibus:"รถตู้วิ่งเงียบ ๆ แอร์เย็นสบาย มีคนหลับไปสองคนตั้งแต่ยังไม่พ้นจังหวัด",bluevan:"รถตู้วิ่งเงียบ ๆ แอร์เย็นสบาย มีคนหลับไปสองคนตั้งแต่ยังไม่พ้นจังหวัด",pinkvan:"รถตู้ชมพูวิ่งผ่านไปทางไหน เด็ก ๆ ริมทางโบกมือให้ตลอด",
 tourbus:"รถบัสค่ายกว้างพอให้นอนยืดขา มีจอคาราโอเกะด้านหน้า ไม่มีใครยอมปล่อยไมค์",
 limo:"ลีมูซีนนุ่มจนไม่รู้สึกว่ารถวิ่ง รถคันข้าง ๆ ชะลอมามองตลอดทาง",
 goldvan:"รถตู้สีทองสะท้อนแดดจนคันหลังต้องเว้นระยะ คนริมทางยกมือถือถ่ายรูปเป็นระยะ"};
/* {km} is filled with the distance. Voices follow the heroines' chats: Kati หนู/ค่ะ, Mali มะลิ~, Rin ฉัน/ค่ะ + numbers, Ploy ฉัน/เธอ, Fah ฟ้า/นาย */
const ROAD_TALK={
 kati:{any:["ผู้จัดการคะ ง่วงไหม หนูแกะลูกอมให้ค่ะ คนขับต้องตาสว่าง!","หนูจดไว้แล้วค่ะว่าปั๊มไหนห้องน้ำสะอาดที่สุด แวะปั๊มหน้านะคะ"],
  isan:"กลิ่นไก่ย่าง… ผู้จัดการคะ จอดแป๊บเดียวได้ไหมคะ แป๊บเดียวจริง ๆ",south:"ทะเล!! ผู้จัดการ ทะเลค่ะ! …ขอโทษค่ะ หนูไม่เคยมาทางนี้"},
 mali:{any:["มะลิห่อข้าวเหนียวหมูทอดมาเผื่อทุกคนเลยค่ะ~ ห้ามแย่งกันนะ","ร้องเพลงกันไหมคะ~ มะลิเปิดเพลงลูกทุ่งให้"],
  south:"ทางนี้ใกล้บ้านมะลิแล้วค่ะ~ ได้กลิ่นทะเลแล้วคิดถึงแม่จัง",north:"หนาวจัง~ มะลิขอยืมเสื้อคลุมใครก็ได้หน่อยค่ะ"},
 rin:{any:["ระยะทาง {km} กิโลเมตร ถ้ารักษาความเร็วนี้ เราจะถึงก่อนกำหนดสิบเจ็ดนาทีค่ะ","ฉันสรุปสถิติเวทีปลายทางไว้แล้วค่ะ อ่านในรถได้ ฉันไม่เมารถ …น่าจะ"],
  north:"ทางโค้งช่วงนี้มีสามสิบสองโค้งค่ะ ฉันนับไว้แล้ว …ตอนนี้เหลือสิบเก้า"},
 ploy:{any:["ตอนอยู่ค่ายเก่า เดินทางทีไรนั่งเงียบ ๆ คนเดียว นั่งกันเยอะ ๆ แบบนี้ก็…ไม่แย่","เธอขับนิ่งดีนะ ฉันหลับได้"],
  isan:"ทุกคนชอบพูดว่าโคราชต้องหมัดหนัก …ไว้ไปดูต้นตำรับเขาด้วยตาตัวเองดีกว่า"},
 fah:{any:["นาย! เปิดเพลงฟ้าหน่อย! เพลงนี้ต้องร้องตอนรถวิ่งเร็ว ๆ!","ใครกินขนมฟ้า!! ถุงเหลือแต่เศษแล้ว!"],
  central:"ทุ่งนาเหมือนบ้านยายเลย …อย่ามองแบบนั้น ฟ้าไม่ได้คิดถึงบ้าน!"}};
const ROAD_SHOTGUN={
 kati:"หนูนั่งข้างหน้าจริงเหรอคะ… งั้นหนูดูแผนที่ให้เอง! …ผู้จัดการ เมื่อกี้ต้องเลี้ยวซ้ายค่ะ",
 mali:"ได้นั่งข้างหน้ากับผู้จัดการด้วย~ มะลิป้อนขนมให้ไหมคะ อ้าม~",
 rin:"ฉันนั่งหน้าเพราะไม่เมารถเท่านั้นนะคะ …ไม่ได้มีเหตุผลอื่น ไม่มีจริง ๆ",
 ploy:"เงียบ ๆ แบบนี้ก็ดีนะ …ถ้าง่วงก็บอก ฉันขับแทนได้",
 fah:"ที่นั่งหน้าเป็นของฟ้า! ใครจะทำไม! …นายขับดี ๆ ล่ะ ฟ้าไม่ได้กลัวนะ แค่บอกไว้"};

const ROAD_STOP=["แวะปั๊มกลางทาง ทุกคนลงไปยืดขา ครูแดงซื้อกาแฟกระป๋องให้ทั้งรถ","แวะกินข้าวมันไก่ร้านริมทาง ผู้จัดการนั่งหลับคาโต๊ะไปห้านาที","จอดพักที่จุดชมวิว ทุกคนถ่ายรูปหมู่ ครูแดงไม่ยอมยิ้ม","แวะเข้าห้องน้ำปั๊ม คิวยาวจนนักมวยผลัดกันจับเวลา"];
function roadLines(S){const P=S.plan,D=P.D,r=D.r,rng=mulberry32(S.seed),pick=a=>a[Math.floor(rng()*a.length)],L=[];
  L.push({n:"nar",t:`${roadCarName(P.car)}ของค่ายศิริชัยออกจากค่ายตั้งแต่${S.time==="night"?"บ่าย":"เช้ามืด"} มุ่งหน้าสู่${D.name} ระยะทาง ${D.km} กิโลเมตร`});
  if(P.car!=="none"&&P.band!=="mid")L.push({n:"nar",t:`${P.ft==="ev"?`แวะชาร์จไฟหน่วยละ ${fmt(P.price)}`:`แวะเติม${(ROAD_FUELS[P.ft]||ROAD_FUELS.diesel).n}ลิตรละ ${fmt(P.price)}`} ${P.band==="high"?"สัปดาห์นี้แพงจนผู้จัดการถอนหายใจยาว":P.band==="cheap"?"ถูกกว่าสัปดาห์ก่อน ทุกคนเฮ":"ราคาปกติ ไม่มีใครบ่น"}`});
  L.push({n:"nar",t:ROAD_CAR_GAG[P.car]||ROAD_CAR_GAG.minibus});
  L.push({n:"nar",t:pick(ROAD_SCENERY[r])});
  const ids=S.riders.filter(id=>ROAD_TALK[id]);
  if(S.front&&ROAD_SHOTGUN[S.front])L.push({n:S.front,t:ROAD_SHOTGUN[S.front]});
  const others=ids.filter(id=>id!==S.front);for(let i=others.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[others[i],others[j]]=[others[j],others[i]];}
  /* v1.91.82 (Man): the talk in the car runs as long as the road — a short hop gets one chat, the far south up to four, with a rest stop on the long hauls */
  const nTalk=D.km<250?1:D.km<700?2:D.km<1200?3:4,hrs=Math.max(1,Math.round(D.km/75));
  L.push({n:"nar",t:`ระยะทาง ${D.km} กม. · ขับราว ${hrs} ชั่วโมง`});
  others.slice(0,nTalk).forEach((id,i)=>{const T=ROAD_TALK[id],own=T[r],used=L.map(x=>x.t);let t=(own&&i===0&&rng()<.6?own:pick(T.any));if(used.includes(t.replace("{km}",D.km)))t=pick(T.any);L.push({n:id,t:t.replace("{km}",D.km)});
    if(i===1&&D.km>=700)L.push({n:"nar",t:pick(ROAD_STOP)});if(i===2&&D.km>=1200)L.push({n:"nar",t:pick(ROAD_SCENERY[r])});});
  if(S.wet)L.push({n:"nar",t:"ฝนเทลงมาหนักจนที่ปัดน้ำฝนปัดไม่ทัน ทุกคนในรถเงียบกริบ"});
  L.push({n:"nar",t:S.time==="night"?`ไฟเมือง${D.name}สว่างอยู่ข้างหน้า อีกไม่กี่กิโลก็ถึงที่พักแล้ว`:`ป้าย "ยินดีต้อนรับสู่${D.name}" ผ่านไปทางขวา อีกไม่กี่กิโลก็ถึงเวทีแล้ว`,sign:1});
  return L;}

// ---------- driving scene: drawing (320×180 units, ×2 on canvas, like the camp) ----------
const RW=320,RH=180,RS=2;
const wrapX=(x,p)=>((x%p)+p)%p;
const ROAD_SKY={day:["#78c3ee","#93d0f0","#b4def0","#d8eeec"],dusk:["#3b2c63","#7a3f78","#c8646e","#f09a5c"],night:["#0d0b24","#16133a","#1f1b4c","#29245a"],wet:["#6f7a8c","#808a9a","#929aa6","#a6acb4"]};
const ROAD_DIM={day:0,dusk:.22,night:.55,wet:.18};
function roadDraw(ctx,S,t){const F=decorPainter(ctx,RS),dim=ROAD_DIM[S.wet?"wet":S.time]+(S.wet&&S.time==="night"?.4:0),dk=c=>dim?shadeHex(c,-Math.min(.75,dim)):c,
  P=(x,y,w,h,c)=>F(x,y,w,h,dk(c)),v=S.v,dist=v*t/1000;ctx.imageSmoothingEnabled=false;
  // sky
  const sky=ROAD_SKY[S.wet?"wet":S.time];sky.forEach((c,i)=>F(0,i*28,RW,28,S.wet&&S.time==="night"?shadeHex(c,-.6):c));
  if(S.time==="night"&&!S.wet){const r=mulberry32(9);for(let i=0;i<40;i++){const x=r()*RW,y=r()*80;if((Math.floor(t/500)+i)%7)F(x,y,.5,.5,"#f4e9ff");}F.disc(262,26,7,"#fff3c4");F.disc(259,24,6,"#16133a");}
  else if(!S.wet){const sy=S.time==="dusk"?78:28,sc=S.time==="dusk"?"#ffb26b":"#fff4c8";F.glow(70,sy,26,S.time==="dusk"?"rgba(255,170,100,.55)":"rgba(255,250,210,.6)");F.disc(70,sy,9,sc);}
  // clouds
  for(let i=0;i<5;i++){const x=wrapX(i*83-dist*.03,RW+60)-30,y=14+((i*29)%40);const c=S.wet?"#b8bec8":S.time==="night"?"#3a3566":S.time==="dusk"?"#f2b8a0":"#ffffff";
    F(x,y,24,4,c);F(x+5,y-3,14,4,c);F(x+3,y+2,20,2,S.wet?"#9aa2ae":shadeHex(c,-.08));}
  ROAD_LAYERS[S.r](F,P,dk,dist,t,S);
  // road
  P(0,132,RW,2,"#6a6458");P(0,134,RW,44,"#4a4652");P(0,134,RW,1,"#f2c94c");P(0,175,RW,1,"#f2f2f2");P(0,176,RW,4,"#5f7a45");
  for(let i=0;i<10;i++){const x=wrapX(i*40-dist,400)-40;P(x,154,18,1.5,"#f2f2f2");}
  if(S.wet)for(let i=0;i<6;i++){const x=wrapX(i*57-dist*.9,RW+40)-20;F(x,160+((i*7)%12),14,.5,"rgba(200,220,255,.35)");}
  // km posts beside the far edge
  for(let i=0;i<4;i++){const x=wrapX(i*90+20-dist,360)-20;P(x,125,3,9,"#f2f2f2");P(x,125,3,2,"#c8283c");}
  // welcome sign rolls in for the last line
  if(S.signAt!=null){const sx=RW+10-(t-S.signAt)*v/1000;if(sx>-110){P(sx+6,100,2.5,34,"#6a6a72");P(sx+91,100,2.5,34,"#6a6a72");F.box(sx,74,100,28,dk("#2c5fb3"),"#120c1c",dk("#5a8ae0"));F(sx+2,76,96,.5,dk("#f2f2f2"));F(sx+2,99.5,96,.5,dk("#f2f2f2"));
    F.text("ยินดีต้อนรับสู่",sx+50,82.5,6,dk("#ffffff"));F.text(S.plan.D.name,sx+50,93,S.plan.D.name.length>9?6:7.5,dk("#ffe9a0"));}}
  // the camp's own car (or the public bus)
  roadCar(F,S,t,dk);
  // puffs behind the car
  for(let i=0;i<5;i++){const a=((t/90)+i*7)%30;F.disc(S.carX-8-a*1.4,162-a*.25,1+a*.08,`rgba(${S.wet?"190,200,215":"235,225,210"},${Math.max(0,.45-a/40)})`);}
  // foreground grass + posts pass in front
  for(let i=0;i<14;i++){const x=wrapX(i*27-dist*1.5,RW+30)-15;P(x,176,2,4,"#3f6a2f");P(x+3,177,1.5,3,"#4f7a3a");}
  for(let i=0;i<3;i++){const x=wrapX(i*140-dist*1.6,RW+60)-30;P(x,170,2.5,10,"#d8d8d8");P(x,170,2.5,1.5,"#c8283c");}
  if(S.wet)for(let i=0;i<70;i++){const x=wrapX(i*37+t*.35,RW+20)-10,y=wrapX(i*53+t*.9,RH);F(x,y,.5,4,"rgba(200,215,240,.45)");}
  if(S.time==="night"&&!S.wet)F(0,0,RW,RH,"rgba(10,8,30,.08)");}

/* each region: far range, middle strip, things by the road */
const ROAD_LAYERS={
 north(F,P,dk,d,t,S){
  for(const [sp,base,amp,col,fr] of [[.05,92,26,"#6f8fb0",31],[.1,104,22,"#55779a",23],[.18,114,16,"#3f6a5f",17]])
   for(let x=0;x<RW;x+=2){const X=x+d*sp,h=amp*(.55+.45*Math.sin(X/fr))+Math.sin(X/7)*3;P(x,base-h,2,h+(130-base),col);}
  F(0,86,RW,5,`rgba(255,255,255,${S.time==="night"?.06:.22})`);F(0,100,RW,4,`rgba(255,255,255,${S.time==="night"?.05:.16})`);
  for(let i=0;i<6;i++){const y=118+i*2.4;P(0,y,RW,2.4,i%2?"#7fae4a":"#8fbe55");}
  for(let i=0;i<9;i++){const x=wrapX(i*41-d*.35,RW+40)-20,h=14+(i%3)*4;P(x+3,122-h+10,1.5,h-6,"#4a3a2a");for(let k=0;k<4;k++)P(x+3-k*1.6,122-h+k*3.2,1.5+k*3.2,3,"#2f5a3a");}},
 isan(F,P,dk,d,t,S){
  for(let x=0;x<RW;x+=2){const X=x+d*.04;const mesa=wrapX(X,260)<70?10:0;P(x,108-mesa-Math.sin(X/40)*1.5,2,6+mesa,"#b4accc");}
  P(0,112,RW,20,"#a8c45a");for(let i=0;i<5;i++)P(0,114+i*3.6,RW,.6,"#94b04a");
  for(let i=0;i<3;i++){const x=wrapX(i*150+60-d*.3,RW+120)-60;P(x,110,18,8,"#8a6a4a");for(let k=0;k<6;k++)P(x-2+k,104+k,22-k*2,1,"#6a4a2a");P(x+2,118,1.5,6,"#5a4030");P(x+14,118,1.5,6,"#5a4030");}
  for(let i=0;i<7;i++){const x=wrapX(i*53-d*.42,RW+40)-20,h=26+(i%3)*5;P(x,124-h,1.5,h,"#5a4030");
    for(let k=-4;k<=4;k++){P(x+.75+k*1.6,124-h-Math.abs(k)*.8+1,1.6,1.2,"#3f6a2f");P(x+.75+k*1.2,124-h+Math.abs(k)*.9+1,1.2,1.2,"#4f7a3a");}}},
 central(F,P,dk,d,t,S){
  for(let i=0;i<4;i++){const x=wrapX(i*120+30-d*.05,RW+80)-40,c="#8a92b4";P(x,104,22,4,c);P(x+2,100,18,4,c);
    for(let k=0;k<10;k++){const w=14-Math.abs(k-6)*1.6;if(w>0)P(x+11-w/2,99-k,w,1,c);}for(let k=0;k<14;k++)P(x+11-(1.6-k*.1),89-k,3.2-k*.2,1,c);}
  P(0,108,RW,24,"#5fae4a");for(let i=0;i<6;i++)P(0,110+i*3.6,RW,.6,"#4f9a3c");
  P(0,124,RW,4,"#4f8fc0");for(let i=0;i<8;i++){const x=wrapX(i*45-d*.5,RW+20);F(x,125,4,.5,dk("#bfe4f2"));}
  { const x=wrapX(200-d*.3,RW+260)-60;P(x,96,40,12,"#e8d8b8");for(let k=0;k<3;k++){P(x-4+k*4,92-k*5,48-k*8,4,k%2?"#2f8a4f":"#e8892a");}P(x+18,74,4,6,"#d9a520");}
  for(let i=0;i<6;i++){const x=wrapX(i*61-d*.42,RW+40)-20,h=28+(i%2)*6;for(let k=0;k<h;k+=2)P(x+Math.sin(k/9)*1.5,122-k,1.6,2,"#7a5a3a");
    for(const [a,b] of [[-8,2],[-5,-1],[0,-2],[5,-1],[8,2]])P(x+a*.9,122-h+b,4,1.5,"#2f7a3a");}},
 south(F,P,dk,d,t,S){
  for(let i=0;i<6;i++){const x=wrapX(i*70-d*.05,RW+80)-40,h=38+(i%3)*12,w=20+(i%2)*10;
    for(let c=0;c<w;c+=1){const u=(c-w/2)/(w/2),hh=h*Math.pow(Math.max(0,1-u*u),.35)*(1-.08*Math.sin(c*1.7+i));P(x+c,108-hh,1,hh,c>w*.7?"#557f70":"#628f7f");P(x+c,108-hh,1,2.5,"#4f7a45");}}
  P(0,104,RW,10,"#2f8ab8");for(let i=0;i<12;i++){const x=wrapX(i*29-d*.12+Math.sin(t/400+i)*2,RW);F(x,106+(i%3)*2.5,3,.5,dk("#d8f2ff"));}
  P(0,114,RW,18,"#3f7a3a");
  for(let i=0;i<10;i++){const x=wrapX(i*33-d*.45,RW+30)-15;P(x,104,1.5,22,"#8a7a6a");P(x-5,98,12,8,"#2f5a2f");P(x-3,95,8,4,"#3f6a3a");}}};

function roadCar(F,S,t,dk){const k=S.plan.car,bob=Math.sin(t/90)>.6?-.5:0,ctx=F.ctx;
  if(k==="none"){const x=S.carX-34,y=140+bob,ol="#120c1c";F.shadow(x+34,y+27,36,2.5);
    F.box(x,y,68,22,dk("#f2f2f2"),ol);F(x,y+13,68,3,dk("#2c5fb3"));F(x,y+16.5,68,1,dk("#c8283c"));for(let i=0;i<6;i++)F(x+3+i*9.5,y+3,8,7,dk("#2c3a4a"));F(x+60,y+3,7,9,dk("#2c3a4a"));
    F.text("รถโดยสาร",x+30,y+19.5,3.4,dk("#2c5fb3"));for(const wx of [x+9,x+54]){F.disc(wx,y+22,4,ol);F.disc(wx,y+22,2.2,"#9aa0aa");}if(S.time==="night")F.glow(x+74,y+16,18,"rgba(255,240,180,.35)");return;}
  const CX={songthaew:253,rotdaeng:253,yellowthaew:253,minibus:253,pinkvan:253,bluevan:253,tuktuk:259,tourbus:246,limo:249,goldvan:253}[k]||253;
  ctx.save();ctx.translate(S.carX*RS,(166+bob)*RS);ctx.scale(1.3,1.3);ctx.translate(-CX*RS,-178*RS);
  decorVehicle(null,{decor:{vehicle:k},decorUnlocks:{vehicle:[k]}},t,F);
  ctx.restore();
  if(S.time==="night"||S.wet){F.glow(S.carX+42,156+bob,26,"rgba(255,240,180,.32)");}}

// ---------- overlay: trip sheet → drive → arrive ----------
const ROAD={st:null,
  el(){let el=document.getElementById("roadtrip");if(!el){el=document.createElement("div");el.id="roadtrip";el.className="mgame";document.body.appendChild(el);
    el.onclick=e=>{const b=e.target.closest("[data-rd]");if(!b){if(this.st&&this.st.phase==="drive"&&e.target.closest(".rd-say"))this.next();return;}this.act(b.dataset.rd,b.dataset.v);};}
    if(!this.keyH){this.keyH=e=>{if(!this.st||this.st.phase!=="drive")return;if(e.key===" "||e.key==="Enter"){e.preventDefault();this.next();}else if(e.key==="Escape")this.finish();};document.addEventListener("keydown",this.keyH);}
    return el;},
  /* real trip: charge:true takes the money; onArrive(plan) runs after the drive */
  open(destKey,opts={}){if(!ROAD_DEST[destKey])return;const riders=roadRiders(G).map(f=>f.id);
    this.st={phase:"sheet",dest:destKey,car:roadCarKey(G),front:riders.find(id=>CANON_IDS.includes(id))||null,riders,opts,demo:false};this.el();this.draw();},
  /* free preview of any region, time, weather and car */
  demo(){const riders=G?roadRiders(G).map(f=>f.id).filter(id=>ROAD_TALK[id]):CANON_IDS.slice();
    this.st={phase:"demo",region:"north",time:"day",wet:false,car:G?roadCarKey(G):"minibus",front:riders[0]||null,riders,demo:true,opts:{}};this.el();this.draw();},
  act(a,v){const S=this.st;if(!S)return;
    if(a==="close")return this.close();if(a==="skip")return this.finish();if(a==="next")return this.next();
    if(a==="front"){S.front=S.front===v?null:v;return this.draw();}
    if(a==="region"){S.region=v;return this.draw();}if(a==="time"){S.time=v;return this.draw();}if(a==="wet"){S.wet=!S.wet;return this.draw();}if(a==="car"){S.car=v;return this.draw();}
    if(a==="go"){if(S.demo){const dk=Object.keys(ROAD_DEST).find(k=>ROAD_DEST[k].r===S.region&&ROAD_DEST[k].final);return this.drive(roadPlan(G,dk,S.car),S.time,S.wet);}
      const P=S.opts.plan||roadPlan(G,S.dest,S.car);if(S.opts.charge!==false&&!S.opts.paid){if(G.cash<P.total){toast("เงินไม่พอค่าเดินทาง");return;}G.cash-=P.total;}
      const w=G?gameWeek(G):1,rr=mulberry32((G.seed||1)+w*13)(),D=P.D,wetW=((w-1)%52)+1>=20&&((w-1)%52)+1<=40;
      return this.drive(P,D.km>=1100?"night":D.km>=600?"dusk":"day",wetW&&rr<(D.r==="south"?.5:.3));}},
  sheetHTML(P,S){const band={cheap:["ถูก","cheap"],mid:["ปกติ","mid"],high:["แพง","high"]}[P.band],pos=Math.max(4,Math.min(96,50+(P.price/(ROAD_FUELS[P.ft]||ROAD_FUELS.diesel).base-1)*250)),U=P.unit||"ลิตร";
    const row=(a,b)=>`<div class="kv-row"><span>${a}</span><span>${b}</span></div>`;
    return `<div class="rd-car"><b>${esc(roadCarName(P.car))}</b><small>${P.car==="none"?"ค่ายยังไม่มีรถ · ทุกคนซื้อตั๋วรถทัวร์":`${esc((ROAD_FUELS[P.ft]||ROAD_FUELS.diesel).n)} · ${P.C.kmL} กม./${U} · นั่งได้ ${P.C.seats} คน${P.C.fast?" · แรง ถึงไว":""}`}</small></div>
     <div class="rd-fuel ${band[1]}"><span class="rd-pump">⛽</span><div class="rd-gauge"><i style="left:${pos}%"></i></div><b>${fmt(P.price)}/${U} · ${band[0]}</b></div>
     ${G?`<p class="meta center">${roadFuelHint(G)}</p>`:""}
     <div class="px rd-bill">${P.fuel?row(`${P.ft==="ev"?"ค่าไฟ":"ค่าน้ำมัน"} (ไป-กลับ ${P.rt.toLocaleString("en-US")} กม. · ${Math.round(P.litres)} ${U})`,fmt(P.fuel)):""}${P.toll?row("ค่าทางด่วน",fmt(P.toll)):""}
      ${P.bus?row(`ตั๋วรถทัวร์ ${P.onBus} คน${P.car!=="none"?" (นั่งในรถไม่พอ)":""}`,fmt(P.bus)):""}${P.lodge?row(`ที่พัก ${P.nights} คืน`,fmt(P.lodge)):""}${row(`ค่ากิน ${P.people} คน`,fmt(P.food))}
      <div class="kv-row rd-total"><span>รวม</span><b class="goldt">${fmt(P.total)}</b></div></div>
     <p class="meta center">ความล้าระหว่างทาง +${P.fat} ต่อคน${P.nights?` · ค้าง ${P.nights} คืน`:" · ไปกลับวันเดียว"}</p>`;},
  frontHTML(S){const ids=S.riders.filter(id=>ROAD_SHOTGUN[id]);if(!ids.length||(S.car==="none"))return "";
    return `<p class="meta center">ใครนั่งข้างคนขับ?</p><div class="mbpick">${ids.map(id=>`<button class="mbf ${S.front===id?"on":""}" data-rd="front" data-v="${id}"><img src="${faceSrc(id,"happy","casual")}" alt=""><small>${esc(G&&G.F[id]?G.F[id].name:id)}</small></button>`).join("")}</div>`;},
  draw(){const S=this.st,el=this.el();if(!S)return;
    if(S.phase==="sheet"){const P=S.opts.plan||roadPlan(G,S.dest,S.car),D=P.D,poor=!S.opts.paid&&S.opts.charge!==false&&G.cash<P.total;
      el.innerHTML=`<div class="mbox px"><h2>🚐 เดินทางไป${esc(D.name)}</h2><p class="meta center">${ROAD_REGION[D.r].name} · ${D.km} กม.${D.final?" · เวทีชิงแชมป์ภาค":""}</p>
       ${this.sheetHTML(P,S)}${this.frontHTML(S)}
       ${S.opts.paid?`<p class="meta center">${S.opts.sponsor?"นาคาเอเนอร์จี้ดริงค์ออกค่าเดินทางให้ค่ายที่เข้าชิงแชมป์ภาค":"จ่ายค่าเดินทางไว้แล้วตอนวางแผน"}</p><div class="mfoot roadbtns"><button class="btn primary" data-rd="go">ออกเดินทาง ▸</button></div></div>`
        :`<div class="mfoot roadbtns"><button class="btn" data-rd="close">ไว้ก่อน</button><button class="btn primary" data-rd="go" ${poor?"disabled":""}>${poor?"เงินไม่พอ":`ออกเดินทาง · ${fmt(P.total)}`}</button></div></div>`}`;return;}
    if(S.phase==="demo"){const cars=["none",...Object.keys(CAMP_DECOR.vehicle.items).filter(k=>k!=="none"&&ROAD_CAR[k])];
      const dk=Object.keys(ROAD_DEST).find(k=>ROAD_DEST[k].r===S.region&&ROAD_DEST[k].final),P=roadPlan(G,dk,S.car);
      const seg=(a,list,cur)=>`<div class="rd-seg">${list.map(([k,n])=>`<button class="btn sm ${k===cur?"primary":""}" data-rd="${a}" data-v="${k}">${n}</button>`).join("")}</div>`;
      el.innerHTML=`<div class="mbox px"><h2>🚐 ทดลองฉากขับรถ</h2><p class="meta center">ไม่เสียเงิน · ใช้ดูฉากและเทียบค่าเดินทางของรถแต่ละคัน</p>
       ${seg("region",Object.entries(ROAD_REGION).map(([k,R])=>[k,R.tag]),S.region)}
       ${seg("time",[["day","กลางวัน"],["dusk","เย็น"],["night","กลางคืน"]],S.time)}
       <div class="rd-seg"><button class="btn sm ${S.wet?"primary":""}" data-rd="wet">🌧 ฝนตก</button></div>
       ${seg("car",cars.map(k=>[k,roadCarName(k)]),S.car)}
       <p class="meta center">ตัวอย่างค่าเดินทางไป${esc(ROAD_DEST[dk].name)} (${ROAD_DEST[dk].km} กม.)</p>${this.sheetHTML(P,S)}${this.frontHTML(S)}
       <div class="mfoot roadbtns"><button class="btn" data-rd="close">ปิด</button><button class="btn primary" data-rd="go">ออกเดินทาง ▸</button></div></div>`;return;}
    if(S.phase==="drive"){const L=S.lines[S.i],who=L.n!=="nar"&&(G&&G.F[L.n]?G.F[L.n].name:({kati:"กะทิ",mali:"มะลิ",rin:"ริน",ploy:"พลอย",fah:"ฟ้า"})[L.n]||L.n);
      el.innerHTML=`<div class="mplay rd-play"><div class="mhud"><b>🚐 ${esc(S.plan.D.name)}</b><span>${ROAD_REGION[S.plan.D.r].name}</span><button class="btn sm" data-rd="skip">ข้าม ▸▸</button></div>
       <canvas id="rdcv" width="${RW*RS}" height="${RH*RS}"></canvas>
       <div class="rd-say px ${L.n==="nar"?"nar":""}">${who?`<img src="${faceSrc(L.n,"happy","casual")}" alt=""><div><b>${esc(who)}</b><p>${esc(L.t)}</p></div>`:`<p>${esc(L.t)}</p>`}<small>${S.i+1}/${S.lines.length} · แตะเพื่อไปต่อ</small></div></div>`;
      const cv=document.getElementById("rdcv");S.x=cv.getContext("2d");}},
  drive(P,time,wet){const S=this.st;S.phase="drive";S.plan=P;S.time=time;S.wet=!!wet;S.r=P.D.r;S.v=60;S.carX=150;S.seed=((G&&G.seed)||7)+(G?gameWeek(G):0)*7+P.D.km;
    S.lines=roadLines(S);S.i=0;S.signAt=null;S.t0=performance.now();S.lineAt=S.t0;try{AU.startMusic&&AU.startMusic("date");}catch(e){}
    this.draw();cancelAnimationFrame(this.raf);
    const RMQ=typeof matchMedia==="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches;
    const loop=now=>{if(!this.st||this.st.phase!=="drive")return;const t=RMQ?0:now-S.t0;
      if(S.x&&S.x.canvas.isConnected){S.x.clearRect(0,0,RW*RS,RH*RS);roadDraw(S.x,S,t);}
      const L=S.lines[S.i];if(now-S.lineAt>2600+L.t.length*45)this.next();
      this.raf=requestAnimationFrame(loop);};
    this.raf=requestAnimationFrame(loop);},
  next(){const S=this.st;if(!S||S.phase!=="drive")return;if(S.i>=S.lines.length-1)return this.finish();S.i++;S.lineAt=performance.now();
    if(S.lines[S.i].sign&&S.signAt==null)S.signAt=performance.now()-S.t0;this.draw();},
  finish(){const S=this.st;if(!S)return;cancelAnimationFrame(this.raf);const P=S.plan,cb=S.opts&&S.opts.onArrive;
    if(S.demo){S.phase="demo";this.draw();return;}const front=S.front;this.close(true);if(cb&&P)cb(P,front);},
  close(quiet){cancelAnimationFrame(this.raf);const el=document.getElementById("roadtrip");if(el)el.remove();this.st=null;if(quiet)return;try{AU.startMusic&&AU.startMusic("hub");}catch(e){}if(typeof render==="function"&&G)render();}};
try{if(/roaddemo/.test(location.hash||""))setTimeout(()=>ROAD.demo(),600);}catch(e){}

/* v1.91.78 pump sign */
if(typeof document!=="undefined"&&!document.getElementById("pumpcss")){const st=document.createElement("style");st.id="pumpcss";st.textContent=`.pump-sign{background:linear-gradient(#0b5d3b,#063a25);border:3px solid #f2c230;box-shadow:inset 0 0 0 2px #063a25,0 3px 0 #1b1230;padding:.4rem .5rem;margin:.3rem 0 .6rem;color:#fff;max-width:340px;margin-inline:auto}
.ps-top{background:#f2c230;color:#1b1230;font-weight:700;text-align:center;padding:.15rem;margin:-.4rem -.5rem .4rem;display:flex;justify-content:center;gap:.5rem;align-items:baseline}.ps-top small{opacity:.7}
.ps-row{display:grid;grid-template-columns:1fr auto 1.2em;gap:.4rem;align-items:center;padding:.15rem .25rem;border-bottom:1px dashed rgba(255,255,255,.18)}.ps-row:last-of-type{border:0}.ps-row.mine{background:rgba(242,194,48,.18);outline:1px solid #f2c230}
.ps-led{font-family:ui-monospace,"Courier New",monospace;background:#120808;color:#ff4d3a;padding:0 .35rem;letter-spacing:.06em;text-shadow:0 0 4px rgba(255,77,58,.8);min-width:4.2em;text-align:right}.ps-led.cheap{color:#59ff7a;text-shadow:0 0 4px rgba(89,255,122,.8)}.ps-led.mid{color:#ffcf4a;text-shadow:0 0 4px rgba(255,207,74,.8)}
.ps-row i{font-style:normal;font-size:.8em}.ps-row i.up{color:#ff7a6a}.ps-row i.dn{color:#7aff9a}.ps-foot{font-size:.78rem;opacity:.85;margin-top:.3rem;text-align:center}`;document.head.appendChild(st);}

// ================= v1.90 (hidden) ศึกชิงเจ้าสี่ภาค — regional chapter core =================
/* Ships as its own file (region.js, bundled with road.js) and loads only once the chapter opens, so players in years 1–5 never download it.
   Round 1: the invitation, the four regions, planning a trip (calendar + cost + whole camp away), the provincial belt bouts.
   Later rounds: the drive scene, the champion series, minigame duels, the story, the Naka League finale. Spec: claude/regional-chapter.md */

/* v1.91.166 (Man): the walk to the ring rotates instead of one line every trip */
const RG_TO_RING=["เสียงปี่ชวาจากเวทีดังมาถึงหน้าโรงแรม ทุกคนคว้ากระเป๋าแล้วออกเดินทางไปเวที",
  "รถสามล้อสองคันมาจอดรอหน้าโรงแรม คนขับตะโกนถามว่า \"ค่ายมวยใช่ไหม ไปเวทีขึ้นเลย\"",
  "ครูแดงเคาะประตูทีละห้อง \"ได้เวลาแล้ว\" ทั้งค่ายเดินเรียงแถวลงบันไดโรงแรมไปขึ้นรถ",
  "เสียงพากย์มวยจากลำโพงหน้าเวทีดังมาตามลม ทุกคนเงียบลง แล้วออกเดินทางไปพร้อมกัน"];
const RG={
 north:{name:"ภาคเหนือ",champ:"ใบบัว",nick:"ดอกบัวซ่อนหนามแห่งล้านนา",col:"#e86fa0",prov:["chiangrai","nan","uttaradit","lampang"],fin:"chiangmai",tilt:{elbow:2.5,counter:2}},
 isan:{name:"ภาคอีสาน",champ:"ทับทิม",nick:"ทับทิมเอกแดนอีสาน",col:"#d23246",prov:["udon","khonkaen","buriram","ubon"],fin:"korat",tilt:{kick:2.5,foot:1.5}},
 central:{name:"ภาคกลาง",champ:"อลิเซีย",nick:"เจ้าหญิงมวยไทย",col:"#2f62c8",prov:["lopburi","suphan","phetchaburi","chanthaburi"],fin:"ayutthaya",tilt:{punch:2.5,clinch:1.5}},
 south:{name:"ภาคใต้",champ:"ชบา",nick:"หมัดใต้ฝุ่น",col:"#1f9a7a",prov:["chumphon","surat","nakhonsi","songkhla"],fin:"phuket",tilt:{speed:2,foot:1.5,punch:1}}};
/* v1.91.299 (Man): pixel icons for the Four Regions screens (replaces emoji) */
const RG_PXD={
 cup:[["kkkkkkkkkk","kyywyyyyyk","kyywyyyyyk",".kyyyyyyk.","..kyyyyk..","...kyyk...","....kk....","...kyyk...","..kkkkkk..","..kddddk.."],{k:"#3a2412",y:"#f7d24a",w:"#fff3b0",d:"#b8862a"}],
 belt:[["..........","...kkkk...","kkkyyyykkk","krkywwykrk","krkyyyykrk","krkywyykrk","kkkyyyykkk","...kkkk...","..........",".........."],{k:"#3a1420",r:"#c8283a",y:"#f7d24a",w:"#fff3b0"}],
 lock:[["...gggg...","..g....g..","..g....g..",".kkkkkkkk.",".kyyyyyyk.",".kyyykyyk.",".kyyykyyk.",".kyyyyyyk.",".kkkkkkkk.",".........."],{k:"#2a2638",g:"#8f86b0",y:"#c9c3d8"}],
 mail:[["..........","kkkkkkkkkk","kwkwwwwkwk","kwwkwwkwwk","kwwwkkwwwk","kwwwwrwwwk","kwwwwwwwwk","kkkkkkkkkk","..........",".........."],{k:"#3a3550",w:"#f4f1ea",r:"#e23b4e"}],
 card:[["kkkkkkkk","kddddddk","kdggggdk","kdgddgdk","kdgddgdk","kdggggdk","kddddddk","kdggggdk","kddddddk","kkkkkkkk"],{k:"#000000",d:"#1b1b22",g:"#2ea84a"}],
 vs:[["k........k",".w......w.","..w....w..","...w..w...","....ww....","....ww....","...b..b...","..kb..bk..",".k......k.",".........."],{k:"#3a2412",w:"#e8e8f0",b:"#8a5a2a"}],
 home:[["....kk....","...krrk...","..krrrrk..",".krrrrrrk.","kkkkkkkkkk",".kwwwwwwk.",".kwbbwwwk.",".kwbbwddk.",".kwwwwddk.",".kkkkkkkk."],{k:"#3a1420",r:"#c8283a",w:"#f4e6c8",b:"#4aa8ff",d:"#7a4a22"}],
 tape:[["..........","kkkkkkkkkk","kddddddddk","kdwwddwwdk","kdwkddkwdk","kdwwddwwdk","kddddddddk","kdggggggdk","kkkkkkkkkk",".........."],{k:"#000000",d:"#2a2a36",w:"#e8e8f0",g:"#6a6a80"}],
 think:[[".kkkkkkk..","kwwwwwwwk.","kwwwwwwwk.","kwwwwwwwk.",".kkkkkkk..","..........","..kk......","..kk......","..........","kk........"],{k:"#3a3550",w:"#f4f1ea"}],
 chat:[["kkkkkkkkk.","kwwwwwwwk.","kwkwkwkwk.","kwwwwwwwk.","kkkkkkkkk.","..kwk.....","..kk......","..........","..........",".........."],{k:"#3a3550",w:"#f4f1ea"}],
 party:[["..r....b..","....y...g.",".b.....r..","....kk....","...kyyk...","..kyryyk..",".kyyyybk..","kyryyyyk..","kkkkkkk...",".........."],{k:"#3a2412",y:"#f7d24a",r:"#e23b4e",b:"#4aa8ff",g:"#3fd17a"}]};
const RG_PXC={},rgPx=k=>`<i class="rgpx">${RG_PXC[k]=RG_PXC[k]||pxIcon(RG_PXD[k][0],RG_PXD[k][1])}</i>`;
const RG_ORDER=["north","isan","central","south"];
/* the local belt holder waiting in each province */
/* v1.90: each province champion's own move — a named finisher (code effects in her province colour) plus a small edge on that weapon */
const RG_PSP={chiangrai:["ศอกวัดร่องขุ่น","elbow",{dmg:{elbow:.10}}],nan:["เข่าเรือแข่งน่าน","knee",{dmg:{knee:.10}}],uttaradit:["ศอกดาบหักพระยาพิชัย","elbow",{dmg:{elbow:.08},ctr:.02}],lampang:["ถีบม้าเหล็กลำปาง","kick",{dmg:{kick:.08},hit:{kick:.02}}],
 udon:["เตะบัวแดงบาน","kick",{dmg:{kick:.10}}],khonkaen:["เข่าทอไหมขอนแก่น","knee",{dmg:{knee:.08},regen:.06}],buriram:["หมัดสายฟ้าพนมรุ้ง","punch",{dmg:{punch:.10}}],ubon:["ศอกเทียนพรรษา","elbow",{dmg:{elbow:.08},hit:{elbow:.02}}],
 lopburi:["หมัดลิงหลอกเจ้า","punch",{dmg:{punch:.08},evade:.01}],suphan:["เตะแม่ไม้สุพรรณ","kick",{dmg:{kick:.10}}],phetchaburi:["เข่าเขาวังเมืองเพชร","knee",{dmg:{knee:.10}}],chanthaburi:["หมัดเปลือกมังคุด","punch",{dmg:{punch:.08},clDef:1}],
 chumphon:["เตะนางนวลโฉบ","kick",{dmg:{kick:.08},evade:.01}],surat:["ศอกเปลือกหอยดอนสัก","elbow",{dmg:{elbow:.10}}],nakhonsi:["หมัดหนังตะลุง","punch",{dmg:{punch:.10}}],songkhla:["เตะนางเงือกสมิหลา","kick",{dmg:{kick:.08},regen:.06}]};
const RG_JOIN_LVDROP=5,RG_JOIN_STAT=.9;
const RG_SK_ADJ={north:.62,isan:.55,central:.03,south:.38}/* v1.91.291: was 1.75/.75/.72/.85 */,RG_SK_CUP={north:.015,isan:.03,central:.08,south:.065},RG_CH_SKLV=35; /* her tree grows with each cup (Lv.35→37), so the raw strength gives a little back per cup */ /* v1.91.45: champions now fight with a learned tree — their raw strength comes down by this much so the win rates stay where Man set them */
const RG_TRAIT2={baibua:{name:"ใจนิ่งดั่งบึงบัว",desc:"ฟื้นแรงระหว่างยกเร็วขึ้น 10% · เลือดต่ำกว่า 45% แม่นขึ้น 4%",fx:{regen:.1,clutch:.04}},
  tabtim:{name:"หัวเราะสู้",desc:"ใช้แรงออกอาวุธน้อยลง 6% · กำลังใจมีผลในไฟต์มากขึ้น 2%",fx:{staSave:.06,mor:.02}},
  alicia:{name:"ต่อหน้ากล้อง",desc:"ความแม่นพื้นฐาน +1.5% · หมัดได้คะแนนเพิ่ม 10%",fx:{prep:.015,pts:{punch:.1}}},
  chaba:{name:"คลื่นใต้น้ำ",desc:"สวนกลับบ่อยขึ้น 4% · สวนกลับแรงขึ้น 12%",fx:{ctr:.04,ctrDmg:.12}}};
/* v1.91.247 (Man): a province champion is a cut above the ordinary rival camps — hotter special effects (faster, hit-stop, heat glow)
   and two light skills of her own: a home-ground combo with her signature weapon and a champion's guard (skill rank 1, so the v1.90 difficulty barely moves) */
const RG_PSK={punch:"หมัดชุดเจ้าถิ่น",kick:"เตะชุดเจ้าถิ่น",knee:"เข่าชุดเจ้าถิ่น",elbow:"ศอกชุดเจ้าถิ่น"};
function rgDress(f){const P=f&&f.rg&&RG_PSP[f.rg];if(!P)return f;f.spl=[{w:P[1],def:P[0],npc:1,p:.45}];f.pfx=P[2];f.rgHot=1;
  f.nlsk=[{id:"pv_combo",name:RG_PSK[P[1]]||"ชุดเจ้าถิ่น",k:"atk",w:P[1],r:1},{id:"pv_guard",name:"การ์ดแชมป์จังหวัด",k:"def",r:1}];return f;}
/* v1.90 difficulty (18 Nov 2026, Man): every fighter gets a fair-but-hard bout — belts ~38% → 30%, a championship series ~18% → 10% —
   found by sparring her against the opponent at a few strengths (rgFit). The ladder below is the CEILING: past it the opponent stops
   growing, so a fighter beyond the stat ceiling of 20 (limit break) starts winning more. Ceiling values: */
/* (old note) difficulty ladder: opponent strength in stat points + ring craft.
   Tuned (18 Nov 2026, 200 bouts each) so a fully built Ploy (stats 20, Lv.23, full skills) wins belt 1 ~39% → belt 16 ~27% and a championship series 20% (cup 1) → 10% (cup 4).
   A casual build (stats 20, Lv.18) wins ~5% / ~0% — the limit break is meant to be the way past it. */
/* v1.90.17 (Man): no extra comeback odds on belts; a lost championship series keeps the small v1.90.14 nudge (+.03 a bout, twice) */
const RG_RETRY={bout:.03,sMax:2};
/* upgrade (hidden until UPG_LIVE): a difficulty the player picks for the regional chapter, like a world level. Old saves start on ท้าทาย = the strength
   everyone already plays. Changed between trips; frozen while a championship series is running. Pay and star shards scale up with it. */
const RG_TIER={easy:{n:"ปกติ",ic:"🌱",t:-.5,pay:1,dust:0,d:"คู่ชกเบาลง เหมาะกับการเดินเรื่อง"},mid:{n:"ท้าทาย",ic:"🔥",t:0,pay:1.25,dust:5,d:"ความยากมาตรฐานของศึกสี่ภาค"},hard:{n:"เซียน",ic:"👑",t:.5,pay:1.5,dust:12,d:"คู่ชกแข็งขึ้น เข็มขัดที่ได้มีดาวเซียน"}};
const rgTierOn=()=>typeof upgOn==="function"&&upgOn();
const rgTierK=G=>{if(!rgTierOn()||!G)return "mid";const t=G.wdiff||(G.region&&G.region.tier)||(typeof saWorldD==="function"?saWorldD(G):"mid");return RG_TIER[t]?t:"mid";};
const rgTierT=G=>rgTierOn()?RG_TIER[rgTierK(G)].t:0;
const rgTierPay=G=>rgTierOn()?RG_TIER[rgTierK(G)].pay:1;
const rgTierLock=G=>!!(G.region&&((G.region.champ&&Object.values(G.region.champ).some(c=>c&&c.state==="series"))||G.region.trip));
function rgTierHTML(G){if(!rgTierOn()||!G.region)return "";const k=rgTierK(G),lock=rgTierLock(G),nh=Object.keys(G.region.hardB||{}).length+Object.keys(G.region.hardC||{}).length;
  return `<section class="px card rg-tier"><div class="rg-tierh"><b>ระดับความยาก</b><small>${lock?"🔒 เปลี่ยนได้หลังจบทริปหรือศึกชิงแชมป์ที่ค้างอยู่":"ใช้ทั้งเกม (เปลี่ยนในตั้งค่าได้ด้วย) · มีผลกับคู่ชกคนถัดไป"}</small></div>
   <div class="rg-tiers">${Object.entries(RG_TIER).map(([t,T])=>`<button class="rg-tb${t===k?" on":""}" data-act="rgtier" data-v="${t}" ${lock&&t!==k?"disabled":""} aria-pressed="${t===k}"><span>${T.ic}</span><b>${T.n}</b><small>${T.d}</small><em>เงิน ×${T.pay}${T.dust?` · ✦ +${T.dust}`:""}</em></button>`).join("")}</div>
   ${nh?`<p class="meta">👑 ชนะระดับเซียนแล้ว ${nh} รายการ</p>`:""}</section>`;}
/* v1.90.21 (Man): one bar for everyone — opponent strength is fixed, not fitted to your fighter. It climbs with progress (later belts and champions have studied the tapes of earlier fights).
   Set from a "casual" fighter (stats 20, Lv.18, every skill she can learn, morale 70, no fight prep): the middle of the five heroines wins belts 48% → 32%,
   championship series 22% → 12%, the Naka members 45/40/35/30% and Ladda 20%. Morale, fight prep, the camp and limit-break growth all push past that */
/* v1.91.291 (Man): retuned against a fully prepared year-5 main (stats 20, morale 100, fight prep, counter-training, peak and hot form, a lover, full staff, best plan): belts 80% → 55%, regional champions 40%, each Naka member 35%, Ladda about 12%. Limit break (+2.5) adds roughly 15–25 points on top. */
const RG_FIX={belt:n=>22.72+1.58*Math.min(15,n)/15,champ:(cups,tries)=>23.41+.1067*Math.min(3,cups)-.15*Math.min(2,tries||0),nl:{nia:23.83,varya:25.71,meili:24.62,rosa:27.02,ladda:23.75}} /* v1.91.279: Ladda −0.25 to pay for her venom (same overall win rate) */ /* v1.91.54 (Man, option B): the four members −0.4 now that a lost night starts over (about level with the regional champions; Ladda unchanged) */; /* v1.91.38 (Man): champions a little harder (+.3 → maxed series ~56→45%), the Naka members harder (+.5 → ~40%), Ladda a brutal final (+1.3 → ~18%) */ /* v1.91.13 (Man): set for a maxed fighter (Lv.32, every bonus, stat 20) — belts ~80% · series ~60% · Naka ~50% · Ladda ~40% */ /* v1.91.6: re-set after the heroine rebalance (v1.91.0–1.91.5), same targets, middle of the five home-line builds · v1.91.7: champions −0.35 after opponents got fixed styles */
/* v1.90.18 (Man): belts 40% every time, championship series 20% → 12% — the chapter in about 3 years for a fighter who never outgrows the fit */
const RG_ODDS={belt:n=>.40,series:cups=>.20-.08*Math.min(3,cups)/3,bout:s=>{let lo=0,hi=1;for(let i=0;i<30;i++){const m=(lo+hi)/2;m*m*(3-2*m)<s?lo=m:hi=m;}return (lo+hi)/2;}};
/* the opponent strength (≤ ceil) at which `me` wins about `p` of 5-round bouts. setT(T) rebuilds the opponent at strength T. */
/* the fit sees the fighter's lasting strength only (stats, level, skills, gear, camp): morale, fatigue, injury and this week's fight prep are left out, so they swing the real bout (v1.90.19: prep was counted if done before booking) */
function rgFit(me,opp,setT,p,ceil,rounds){const M={...me,a:{...me.a},fatigue:0,injury:0,morale:70,prepBonus:0,counterPrep:0,labPrep:0,trainLog:[]},N=60;
  const win=T=>{setT(T);let w=0;for(let i=0;i<N;i++){const F=quickFight(M,opp,40417+i*131,rounds||5);if(F.result.win==="A")w++;else if(F.result.win==="D")w+=.5;}return w/N;};
  if(win(ceil)>=p)return ceil;let lo=Math.min(12,ceil-1),hi=ceil;for(let i=0;i<7;i++){const m=(lo+hi)/2;win(m)>p?lo=m:hi=m;}const T=(lo+hi)/2;setT(T);return T;}
/* v1.91.290 (Man): the level shown is fixed, measured against a serious player's main fighter in years 4–5 (about Lv.23): province champions +25–60%, regional champions +70–95%, the Naka team about +100%, Ladda +150%. Real strength stays RG_FIX (already hard for that fighter). */
const RG_LV={belt:n=>29+Math.round(8*Math.min(15,n||0)/15),champ:cups=>39+2*Math.min(3,cups||0),nl:{nia:45,meili:46,varya:48,rosa:50,ladda:59}};
const RG_LADDER={belt:n=>RG_LADDER.b0+n*RG_LADDER.bs,champ:(cups,tries)=>RG_LADDER.c0+cups*RG_LADDER.cs-Math.min(RG_RETRY.sMax,tries||0)*.15,b0:24.9,bs:.027,c0:24.8,cs:.15};
const RG_OPP={chiangrai:"แก้วกาญจน์ ส.แม่สาย",nan:"น้ำผึ้ง ลูกเมืองน่าน",uttaradit:"ทองดี ศิษย์ดาบหัก",lampang:"ม้าเหล็ก ลูกรถม้า",
 udon:"บัวแดง หนองหาน",khonkaen:"ไหมแก้ว ลูกชนบท",buriram:"สายฟ้า พนมรุ้ง",ubon:"เทียนทอง ริมโขง",
 lopburi:"จ๋อทอง ศ.พระปรางค์",suphan:"แม่ไม้ บางปลาม้า",phetchaburi:"หม้อแกง เมืองเพชร",chanthaburi:"มังคุด ลูกจันท์",
 chumphon:"นางนวล ปากน้ำ",surat:"นางรม ดอนสัก",nakhonsi:"ตะลุง ศ.เมืองคอน",songkhla:"สมิหลา ลูกสงขลา"};
/* v1.91.9: province champions lean to their region's style (Tha Sao elbows and speed · Korat heavy hands · Lopburi craft · Chaiya stance) — a lean, not a rule */
const RG_BSTY={north:{inside:3,footwork:3,counter:1,power:1,pressure:1},isan:{power:4,footwork:2,inside:1,pressure:1,counter:1},
 central:{counter:3,footwork:2,inside:2,power:1,pressure:1},south:{pressure:3,footwork:3,counter:1,power:1,inside:1}};
function rgBeltSty(r,id){const W=RG_BSTY[r],K=Object.keys(W),tot=K.reduce((a,k)=>a+W[k],0);let x=((stableHash(id+"|sty")>>>0)%1000)/1000*tot;for(const k of K){x-=W[k];if(x<0)return k;}return K[0];}
const RG_TRIP_GAP=2; /* v1.91.38 (Man): one trip every 2 weeks (was every week since v1.90.17) */
const RG_LAST_WK=50; /* trips run until week 50; the last two weeks of the year are the holidays */
const RG_CUP_PRIZE=50000;
const RG_TITLE={north:"ศึกชิงแชมป์ภาคเหนือ",isan:"ศึกชิงแชมป์ภาคอีสาน",central:"ศึกชิงแชมป์ภาคกลาง",south:"ศึกชิงแชมป์ภาคใต้"};
/* v1.90 round 3: each champion's series — perk, letters, lines before/after each bout, the cup ceremony and the private cup night.
   Draft dialogue (dialects to be checked: คำเมือง by Man, อีสาน/ใต้ by native speakers) — the full regional scripts come in rounds 6–9. */
const RG_CH={
 north:{ring:"north",venue:"เวทีวัดล้านนา เชียงใหม่",pair:"kati",nightBg:"doisuthep",
  perk:{name:"ดอกบัวซ่อนหนาม",desc:"สวนกลับบ่อยขึ้น 5% · ศอกแรงขึ้น 12%",fx:{ctr:.05,dmg:{elbow:.12}}},
  letter:"เรียน ผู้จัดการค่ายศิริชัยเจ้า\n\nหนูใบบัวเจ้า ได้ข่าวว่าค่ายของผู้จัดการเก็บเข็มขัดครบทั้งสี่จังหวัดของภาคเหนือแล้ว ขอแสดงความยินดีด้วยเจ้า\n\nเวทีวัดล้านนาที่เชียงใหม่รออยู่เจ้า ศึกชิงแชมป์ชกสามนัด ใครชนะสองนัดก่อนได้ถ้วย หนูขอให้ผู้จัดการเลือกนักมวยคนเดียว ชกกับหนูให้จบทั้งสามนัดเน้อ\n\nเลือกได้ที่หน้าไฟต์ › ศึกชิงเจ้าสี่ภาค\n\nใบบัว · ค่ายบัวท่าเสา",
  again:"ผู้จัดการเจ้า\n\nหนูยังรออยู่ที่เชียงใหม่เน้อ ถ้าค่ายศิริชัยพร้อมเมื่อไหร่ ส่งนักมวยมาอีกได้เลยเจ้า คราวนี้จะเลือกคนเดิมหรือคนใหม่ก็ได้\n\nหนูก่จะซ้อมรอเหมือนกันเจ้า\n\nใบบัว",
  wait:"บ่เป็นหยังเจ้า หนูรอได้ ดูแลนักมวยให้ดีก่อนเน้อ — ใบบัว",
 pre:[n=>`${n}… ยินดีที่ได้ชกกัน หนูจะไม่ออมมือนะ ศอกของท่าเสาไม่เคยออมใคร`,n=>`นัดนี้หนูจะสวนให้หนักกว่าเดิม ระวังศอกกลับหลังนะ`,n=>`นัดสุดท้ายแล้ว… "ไวกว่าลมท่าเสา" หนูจะชกให้สมคำนี้ หนูแบกชื่อค่ายบัวท่าเสามาทั้งหมด จะยอมแพ้ไม่ได้`],
  sty:["inside","counter","footwork"], /* v1.91.9 (Man): each bout has its own style, hinted in the line before it */
  reply:"มาเลย ฉันเตรียมมาแล้ว",pairLine:"ท่าเสาเหมือนกัน… แต่วันนี้หนูขอเป็นฝ่ายชนะนะคะ",
 win:["ขอบคุณที่ชกด้วยกัน นัดหน้าหนูจะรอนะ","ยังไม่จบนะ หนูรู้แล้วว่าต้องแก้ตรงไหน","…"],
 lose:["เก่งจริง ๆ หนูประมาทไปหน่อย นัดหน้าเจอกันนะ","ศอกหนูโดนอ่านขาดเลย… นัดสุดท้ายหนูจะไม่ยอมง่าย ๆ","…"],
  lost:(G,J)=>[{n:"baibua",f:"happy",l:"fight",t:"ถ้วยยังอยู่ที่เชียงใหม่นะ… แต่หนูสนุกมากที่ได้ชกกับค่ายศิริชัย"},{n:"baibua",f:"flustered",l:"fight",t:"ถ้าผู้จัดการพร้อมเมื่อไหร่ ส่งจดหมายมาบอกหนูนะ หนูจะรอ"},{n:"nar",t:"ใบบัวไหว้ทุกคนก่อนเดินลงเวที แล้วหันกลับมามองผู้จัดการอีกครั้งหนึ่ง"}],
  cup:(G,J)=>{const me=G.F[G.region.champ.north.fid],top=rgTopGirl(G);return [
   {n:"nar",t:`ระฆังยกสุดท้ายดังขึ้น กรรมการชูแขน${me.name} ศึกชิงแชมป์ภาคเหนือจบที่ ${J.w}-${J.l}`},
   {n:"npc",who:"พิธีกร",img:"gala_mc_hype",t:`ท่านผู้ชมครับ! ถ้วยเจ้าภาคเหนือ ศึกชิงเจ้าสี่ภาค ได้แก่… ${me.name} จากค่ายศิริชัย!`},
   {n:"nar",t:"คุณเกริกขึ้นมามอบถ้วยทองกลางเวที โคมยี่เป็งลอยขึ้นฟ้าพร้อมกันหลายร้อยดวง"},
   {n:"baibua",f:"happy",l:"fight",t:"ยินดีด้วยนะ… ผู้จัดการ คืนนี้หนูมีที่หนึ่งอยากพาไป… ถ้าไม่ว่าอะไรนะ"},
   {n:"baibua",f:"flustered",l:"fight",t:"หนูมีเรื่องอยากบอกอยู่เรื่องหนึ่ง… เอ่อ ไม่เป็นไร ไว้ก่อนก็ได้"},
   ...(top?[{n:top.id,f:"pout",l:"fight",t:rgJeal(top.id,"ใบบัว")}]:[]),
   {n:"coach",t:"ถ้วยแรกของค่ายระดับภาค… ปู่ชัยต้องยิ้มอยู่แน่ ๆ"}];},
  night:(G,T)=>[
   {n:"nar",t:"ตีห้า ใบบัวมารอหน้าโรงแรมพร้อมรถมอเตอร์ไซค์คันเก่า ขึ้นดอยสุเทพไปตอนที่ฟ้ายังมืด"},
   {n:"baibua",f:"happy",l:"casual",t:"ตรงนี้เป็นที่ประจำของหนู ตอนพ่อยังสอนมวยได้ พ่อพามาดูหมอกทุกปีใหม่"},
   {n:"nar",t:"ลมหนาวพัดขึ้นมาจากหุบเขา ใบบัวคลี่ผ้าซิ่นตีนจกผืนเล็กออก แล้วแบ่งให้ผู้จัดการคลุมไหล่ครึ่งหนึ่ง"},
   {n:"baibua",f:"sad",l:"casual",t:"พ่อเจ็บเข่าเลิกสอนมาสองปีแล้ว ช่วงนี้รีสอร์ทจินหลงข้างบ้านส่งคนมาขอซื้อที่ดินทั้งแปลง ทั้งค่าย ทั้งสปาของแม่"},
   {n:"baibua",f:"sad",l:"casual",t:"พอเราไม่ขาย เขาก็จ้างนักเลงมาป่วนหน้าร้านนวดทุกอาทิตย์… หนูไม่กล้าบอกพ่อ กลัวพ่อลุกไปสู้ทั้งที่เข่ายังไม่หาย"},
   {n:"nar",t:"ใบบัวเงียบไป ใต้หุบเขาไฟในเมืองเชียงใหม่ค่อย ๆ ดับทีละดวง",choice:[
     {t:"\"ค่ายมวยยืนด้วยกันได้ ค่ายเราช่วยอยู่แล้ว\"",fx:G2=>{rgMeet(G2,"baibua",3);},then:[{n:"baibua",f:"happy",l:"casual",t:"…ค่ายศิริชัยจริง ๆ ทุกคนช่วยกันหมด หนูอิจฉานะ"}]},
     {t:"\"ไม่ต้องแบกคนเดียวก็ได้นะ\"",fx:G2=>{rgMeet(G2,"baibua",4);},then:[{n:"baibua",f:"flustered",l:"casual",t:"…ผู้จัดการพูดแบบนี้ หนูก็ไม่รู้จะเอาหน้าไว้ไหนแล้ว"}]}]},
   {n:"nar",t:"ดวงอาทิตย์โผล่พ้นทะเลหมอก ใบบัวพึมพำอะไรบางอย่างเบามาก"},
   {n:"baibua",f:"flustered",l:"casual",t:G.player.gender==="f"?"…ปี้":"…อ้าย"},
   {n:"baibua",f:"flustered",l:"casual",t:"เอ๊ะ! ไม่ใช่ หนูไม่ได้พูดอะไร! ลงดอยกันเถอะ เดี๋ยวทุกคนตื่นมาหา"},
   {n:"nar",t:"ทางลงดอย ใบบัวขับช้ากว่าตอนขาขึ้นเกือบเท่าตัว"}]},
 isan:{ring:"northeast",venue:"เวทีปราสาทหินพิมาย นครราชสีมา",pair:"ploy",nightBg:"mekong",
  perk:{name:"เตะคุมระยะ",desc:"เตะแม่นขึ้น 4% · หลบได้ดีขึ้น 1%",fx:{hit:{kick:.04},evade:.01}},
  letter:"เถิง ผู้จัดการค่ายศิริชัย\n\nคักแท้! เก็บเข็มขัดอีสานครบสี่จังหวัดแล้วเด้อ ทับทิมรอเบิ่งมาตั้งแต่จังหวัดแรกแล้ว\n\nมาชิงถ้วยกันที่เวทีปราสาทหินพิมาย โคราชเด้อ ชกกันสามนัด ใครชนะสองนัดก่อนเอาถ้วยไป ส่งนักมวยมาคนเดียวชกให้จบเด้อ บ่ต้องเปลี่ยนตัวไปมา\n\nเลือกได้ที่หน้าไฟต์ › ศึกชิงเจ้าสี่ภาค\n\nทับทิม · ค่ายหมัดหนักพิมาย (แต่เตะเด้อ ฮ่า ๆ)",
  again:"ผู้จัดการเด้อ!\n\nถ้วยยังอยู่โคราชเด้อ ทับทิมบ่ได้ไปไส ถ้าพร้อมแล้วกะส่งนักมวยมาอีก คนเก่าคนใหม่กะได้\n\nบ่ต้องเกรงใจเด้อ มาเลย!\n\nทับทิม",
  wait:"บ่เป็นหยังเด้อ ทับทิมรอได้ ไผเจ็บกะพักก่อน — ทับทิม",
 pre:[n=>`${n}! มาเลยนะ ทับทิมรอมานานแล้ว เตะแบบโคราชไม่เคยมีใครเห็นมาก่อนหรอก ฮ่า ๆ`,n=>`นัดนี้ทับทิมเอาจริงแล้วนะ ระวังเตะกระโดดนะ`,n=>`นัดสุดท้ายแล้ว… พ่อไม่เคยมาดูทับทิมชกสักครั้ง วันนี้ทับทิมจะเตะเหวี่ยงแบบโคราชโบราณ หมุนสะโพกเหมือนหมัดเหวี่ยงควายของพ่อเป๊ะ ให้พ่อเห็นว่าเตะของทับทิมก็มาจากหมัดหนักบ้านเรา`],
  sty:["footwork","footwork","power"],
  reply:"ฉันก็ไม่ยอมเหมือนกัน",pairLine:"หมัดโคราชของคนที่จากบ้านมานาน จะยังเป็นของแท้ไหม ดูเอาเองแล้วกัน",
 win:["ฮ่า ๆ เจ๋งมาก แต่นัดแรกเป็นของทับทิมนะ!","อีกนัดเดียวนะ ทับทิมจะเก็บถ้วยไว้ที่โคราช","…"],
 lose:["โอ๊ย เจ็บมาก! เก่งจริงนะ นัดหน้าทับทิมเอาคืน","ฮ่า ๆ…ไม่ขำแล้วนะ นัดสุดท้ายเจอกัน","…"],
  lost:(G,J)=>[{n:"tabtim",f:"happy",l:"fight",t:"ฮ่า ๆ ถ้วยยังอยู่โคราชนะ! แต่ค่ายศิริชัยแรงจริง ๆ ทับทิมเจ็บไปทั้งตัวเลย"},{n:"tabtim",f:"flustered",l:"fight",t:"มาอีกนะ! ทับทิมจะรอ คิดถึงแน่ ๆ บอกไว้ก่อนเลย ฮ่า ๆ"},{n:"nar",t:"ทับทิมโบกมือเสียงดังจนพิธีกรต้องเลื่อนไมค์หนี"}],
  cup:(G,J)=>{const me=G.F[G.region.champ.isan.fid],top=rgTopGirl(G);return [
   {n:"nar",t:`ระฆังยกสุดท้ายดังขึ้น กรรมการชูแขน${me.name} ศึกชิงแชมป์ภาคอีสานจบที่ ${J.w}-${J.l}`},
   {n:"npc",who:"พิธีกร",img:"gala_mc_hype",t:`ท่านผู้ชมครับ! ถ้วยเจ้าภาคอีสาน ได้แก่… ${me.name} จากค่ายศิริชัย!`},
   {n:"nar",t:"ทับทิมวิ่งเข้ามากอดผู้จัดการกลางเวทีต่อหน้าคนทั้งงาน กอดแน่นจนคุณเกริกต้องยืนถือถ้วยรอ"},
   {n:"tabtim",f:"happy",l:"fight",t:"แพ้ก็แพ้! แต่ขอกอดเอาคืนหน่อยนะ ฮ่า ๆ… อีกแป๊บเดียว"},
   {n:"nar",t:"ท้ายเวที ชายวัยกลางคนผิวคล้ำยืนนิ่งอยู่หลังคนดู พยักหน้าให้ทับทิมหนึ่งครั้ง แล้วเดินออกไป"},
   {n:"tabtim",f:"flustered",l:"fight",t:"…พ่อ? พ่อมาดูเหรอ…"},
   ...(top?[{n:top.id,f:"pout",l:"fight",t:rgJeal(top.id,"ทับทิม")}]:[])]},
  night:(G,T)=>[
   {n:"nar",t:"คืนนั้นงานบุญบั้งไฟริมน้ำมูลยังไม่เลิก ทับทิมพาผู้จัดการเดินเลี่ยงคนออกมาที่ท่าน้ำ"},
   {n:"tabtim",f:"happy",l:"casual",t:"ตรงนี้ทับทิมมานั่งตั้งแต่เด็ก ๆ ดูบั้งไฟขึ้นฟ้า แล้วคิดว่าสักวันจะเตะให้สูงเท่านั้น"},
   {n:"nar",t:"บั้งไฟลูกสุดท้ายพุ่งขึ้นฟ้า ทับทิมเงียบไปเป็นครั้งแรกตั้งแต่รู้จักกัน"},
   {n:"tabtim",f:"sad",l:"casual",t:"ทับทิมส่งเงินให้น้องสามคนเรียน… แต่พ่อไม่เคยยอมรับว่าเตะก็เป็นมวยโคราชได้"},
   {n:"tabtim",f:"sad",l:"casual",t:"วันนี้พ่อมาดู… ทับทิมแพ้ต่อหน้าพ่อ แต่เป็นครั้งแรกที่พ่อพยักหน้า",choice:[
     {t:"\"พ่อเห็นแล้วว่าเตะของเธอเป็นมวยโคราชจริง ๆ\"",fx:G2=>{rgMeet(G2,"tabtim",4);},then:[{n:"tabtim",f:"flustered",l:"casual",t:"…อย่าพูดดี ๆ แบบนี้สิ ทับทิมจะร้องไห้แล้วนะ"}]},
     {t:"\"เธอเตะสูงกว่าบั้งไฟไปแล้วนะ\"",fx:G2=>{rgMeet(G2,"tabtim",3);},then:[{n:"tabtim",f:"happy",l:"casual",t:"ฮ่า ๆ บ้าบอ! …แต่ขอบใจนะ"}]}]},
   {n:"nar",t:"ทับทิมเอนหัวพิงไหล่ผู้จัดการเงียบ ๆ จนควันบั้งไฟจางหายไปจากฟ้า"},
   {n:"tabtim",f:"flustered",l:"casual",t:"…ไม่ต้องบอกใครนะว่าทับทิมเงียบได้ เสียชื่อหมด"}]},
 central:{ring:"central",venue:"เวทีริมน้ำ อยุธยา",pair:"rin",nightBg:"boat",
  perk:{name:"หมัดเจ้าหญิง",desc:"หมัดแรงขึ้น 12% · ป้องกันวงในดีขึ้น",fx:{dmg:{punch:.12},clDef:1}},
  letter:"Dear ผู้จัดการค่ายศิริชัย\n\nสี่เข็มขัดภาคกลางครบแล้วนะคะ ยินดีด้วย ฉันดูไลฟ์ทุกไฟต์ …ไม่ได้ตั้งใจดูหรอก มันขึ้นฟีดเอง\n\nศึกชิงแชมป์ที่เวทีริมน้ำอยุธยา 3 นัด ชนะ 2 ส่งนักมวยมาคนเดียวทั้งซีรีส์นะคะ ฉันไม่ชอบเปลี่ยนคู่กลางเรื่อง\n\nเลือกได้ที่หน้าไฟต์ › ศึกชิงเจ้าสี่ภาค\n\nอลิเซีย · ค่ายหนุมานลพบุรี",
  again:"ผู้จัดการคะ\n\nถ้วยยังอยู่กับฉันนะคะ แต่ยอดวิวคลิปไฟต์ของเรายังขึ้นอยู่เลย คนดูอยากเห็น rematch\n\nพร้อมเมื่อไหร่ก็ส่งนักมวยมา ฉันรอได้ …ไม่ได้รอเพราะคุณนะ\n\nอลิเซีย",
  wait:"ไม่เป็นไรค่ะ สุขภาพนักมวยสำคัญกว่าคอนเทนต์ — อลิเซีย",
 pre:[n=>`${n} สินะ ยินดีที่ได้รู้จัก กล้องจับอยู่นะคะ ชกให้สมกับที่ทุกคนดูอยู่`,n=>`นัดนี้ไม่มีโชว์แล้วนะ ฉันจะรอให้เธอเข้ามาก่อน แล้วสวนด้วยหมัดที่ซ้อมมาเพื่อเธอโดยเฉพาะ`,n=>`นัดตัดสิน… ฉันจะเข้าไปชกถึงตัวเธอเอง บอกไว้ก่อน ฉันไม่ได้ดังเพราะหน้าตา`],
  sty:["footwork","counter","inside"],
  reply:"ฉันมาชก ไม่ได้มาออกกล้อง",pairLine:"สถิติหมัดของคุณฉันอ่านมาหมดแล้วค่ะ ทุกเปอร์เซ็นต์",
 win:["ขอบคุณค่ะ คลิปนี้ยอดวิวคงพุ่ง… แต่นัดหน้าอย่าเพิ่งยอมแพ้นะ","อีกนัดเดียว ถ้วยจะอยู่ที่ลพบุรีต่อไป","…"],
 lose:["…โอเค ยอมรับค่ะ เธอเก่งจริง แต่อย่าเข้าใจผิด ฉันยังไม่จบ","ฉันจะไม่ตัดคลิปนี้ทิ้ง เก็บไว้ดูว่าพลาดตรงไหน นัดสุดท้ายเจอกัน","…"],
  lost:(G,J)=>[{n:"alicia",f:"happy",l:"fight",t:"ถ้วยยังเป็นของฉันค่ะ ขอบคุณที่ทำให้คอนเทนต์คืนนี้ดีที่สุดของปี"},{n:"alicia",f:"flustered",l:"fight",t:"…ไม่ใช่สิ ไม่ใช่เรื่องคอนเทนต์ ฉันอยากชกกับค่ายคุณอีกจริง ๆ"},{n:"nar",t:"อลิเซียปิดกล้องก่อนลงเวที ครั้งแรกของคืนนั้น"}],
  cup:(G,J)=>{const me=G.F[G.region.champ.central.fid],top=rgTopGirl(G);return [
   {n:"nar",t:`ระฆังยกสุดท้ายดังขึ้น กรรมการชูแขน${me.name} ศึกชิงแชมป์ภาคกลางจบที่ ${J.w}-${J.l}`},
   {n:"npc",who:"พิธีกร",img:"gala_mc_hype",t:`ท่านผู้ชมครับ! ถ้วยเจ้าภาคกลาง ได้แก่… ${me.name} จากค่ายศิริชัย!`},
   {n:"nar",t:"แฟลชกล้องรุมเข้ามา คุณเกริกยิ้มให้กล้องขณะยื่นถ้วยให้ อลิเซียเดินฝ่าช่างภาพมาหยุดตรงหน้าผู้จัดการ"},
   {n:"alicia",f:"happy",l:"fight",t:"ยินดีด้วยค่ะ… แล้วก็ ฉันยังไม่ได้เซ็นกับใครนะ"},
   {n:"alicia",f:"flustered",l:"fight",t:"…เข้าใจไหม ไม่ต้องตอบตอนนี้"},
   ...(top?[{n:top.id,f:"pout",l:"fight",t:rgJeal(top.id,"อลิเซีย")}]:[])]},
  night:(G,T)=>[
   {n:"nar",t:"ค่ำนั้นอลิเซียเช่าเรือลำเล็กลำหนึ่งไว้ ไม่มีทีมงาน ไม่มีช่างภาพ"},
   {n:"alicia",f:"happy",l:"casual",t:"ล่องรอบเกาะเมืองหนึ่งรอบ ไม่มีใครถ่าย ไม่มีใครไลฟ์ …ฉันจองไว้ตั้งแต่นัดแรก เผื่อแพ้จะได้มีที่ร้องไห้"},
   {n:"nar",t:"เรือผ่านวัดไชยวัฒนารามที่เปิดไฟสีทอง อลิเซียหยิบโทรศัพท์ขึ้นมา แล้วลบแอปไลฟ์ทิ้งต่อหน้าผู้จัดการ"},
   {n:"alicia",f:"sad",l:"casual",t:"คืนนี้ไม่ใช่คอนเทนต์ …ทุกคนคิดว่าฉันดังเพราะหน้าตา สปอนเซอร์ก็คิดแบบนั้น นาคาลีกส่งสัญญามาให้ฉันเป็นคนแรก"},
   {n:"alicia",f:"sad",l:"casual",t:"ฉันเกือบเซ็นแล้วนะ ถ้าไม่ได้เจอค่ายที่ชนะฉันได้โดยไม่ต้องมีกล้องสักตัว",choice:[
     {t:"\"เธอชนะมาด้วยหมัด ไม่ใช่หน้าตา\"",fx:G2=>{rgMeet(G2,"alicia",3);},then:[{n:"alicia",f:"happy",l:"casual",t:"…พูดซ้ำอีกทีได้ไหม ฉันไม่ได้อัดเสียงไว้"}]},
     {t:"\"คืนนี้ไม่มีกล้อง งั้นก็เป็นแค่อลิเซียไปเลย\"",fx:G2=>{rgMeet(G2,"alicia",4);},then:[{n:"alicia",f:"flustered",l:"casual",t:"…นั่นแหละที่ฉันกลัวที่สุด แต่ก็โอเค สำหรับคืนนี้"}]}]},
   {n:"nar",t:"หิ่งห้อยบินวนรอบหัวเรือ อลิเซียไม่พูดอะไรอีกเลยจนเรือเทียบท่า"},
   {n:"alicia",f:"flustered",l:"casual",t:"อย่าเข้าใจผิดนะ ฉันจะโหลดแอปกลับคืนพรุ่งนี้เช้า …อาจจะสาย ๆ หน่อย"}]},
 south:{ring:"south",venue:"เวทีเมืองเก่า ภูเก็ต",pair:"mali",nightBg:"andaman",
  perk:{name:"พายุสยบคลื่น",desc:"หลบได้ดีขึ้น 2% · ฟื้นแรงระหว่างยกเร็วขึ้น 12%",fx:{evade:.02,regen:.12}},
  letter:"ถึง ผู้จัดการค่ายศิริชัย\n\nเข็มขัดภาคใต้ครบสี่แล้ว\n\nมาภูเก็ต ชกสามนัด ชนะสองได้ถ้วย ส่งมาคนเดียว\n\nเลือกที่หน้าไฟต์ › ศึกชิงเจ้าสี่ภาค\n\nชบา\n\nป.ล. ฝากบอกมะลิว่า…ไม่มีอะไร",
  again:"ผู้จัดการ\n\nถ้วยยังอยู่ภูเก็ต\n\nพร้อมเมื่อไหร่ก็มา\n\nชบา",
  wait:"รอได้ — ชบา",
 pre:[n=>`…${n} เข้ามาก่อนเลย`,n=>`นัดนี้ไม่หลบแล้ว`,n=>`นัดสุดท้าย "ท่าดีไชยา" จะให้ดู ไม่มีใครถอย`],
  sty:["counter","pressure","footwork"],
  reply:"…ไม่ถอยเหมือนกัน",pairLine:"พี่ชบา… ครั้งนี้มะลิจะไม่ร้องไห้แล้วนะ",
 win:["…หรอย","อีกนัด","…"],
 lose:["…ดี","…นัดสุดท้าย","…"],
  lost:(G,J)=>[{n:"chaba",f:"happy",l:"fight",t:"…ถ้วยอยู่นี่"},{n:"chaba",f:"flustered",l:"fight",t:"มาอีกได้ …อยากให้มา"},{n:"nar",t:"ชบาพูดเท่านั้นแล้วเดินลงเวทีไป ทุกคนในค่ายหันมามองหน้ากัน"}],
  cup:(G,J)=>{const me=G.F[G.region.champ.south.fid],top=rgTopGirl(G);return [
   {n:"nar",t:`ระฆังยกสุดท้ายดังขึ้น กรรมการชูแขน${me.name} ศึกชิงแชมป์ภาคใต้จบที่ ${J.w}-${J.l}`},
   {n:"npc",who:"พิธีกร",img:"gala_mc_hype",t:`ท่านผู้ชมครับ! ถ้วยเจ้าภาคใต้ ได้แก่… ${me.name} จากค่ายศิริชัย!`},
   {n:"nar",t:"ข้างเวที ชายหนุ่มนั่งรถเข็นปรบมือช้า ๆ ชบาเดินไปหาเขาก่อน แล้วถึงเดินกลับมาหาผู้จัดการ"},
   {n:"nar",t:"ชบาจับมือผู้จัดการแน่น ไม่พูดอะไร แล้วเดินจากไปเฉย ๆ ทั้งที่ยังไม่ปล่อยมือ จนต้องเดินตามไปสามก้าว"},
   {n:"chaba",f:"flustered",l:"fight",t:"…พี่ชาย อยากรู้จัก"},
   ...(top?[{n:top.id,f:"pout",l:"fight",t:rgJeal(top.id,"ชบา")}]:[])]},
  night:(G,T)=>[
   {n:"nar",t:"คืนนั้นชบาพาผู้จัดการขี่มอเตอร์ไซค์พ่วงข้างไปชายหาดที่ไม่มีนักท่องเที่ยว พระจันทร์เต็มดวงพอดี"},
   {n:"chaba",f:"happy",l:"casual",t:"…ที่นี่ ตอนเด็ก พี่ชายพามาซ้อมวิ่งในทราย"},
   {n:"chaba",f:"sad",l:"casual",t:"เรือคว่ำ พี่ขาเจ็บ ไม่ได้ชกอีก ชบาชกแทน แล้วนาคาเอาเรื่องพี่ไปทำโฆษณา ไม่ถามสักคำ"},
   {n:"nar",t:"ชบาโยนเปลือกหอยลงทะเลไกลมาก คลื่นซัดมันกลับมาที่เท้าทั้งคู่",choice:[
     {t:"\"พี่ชายเธอคงภูมิใจในตัวเธอมาก\"",fx:G2=>{rgMeet(G2,"chaba",3);},then:[{n:"chaba",f:"happy",l:"casual",t:"…พี่บอกแบบนั้นเหมือนกัน"}]},
     {t:"นั่งลงข้าง ๆ เงียบ ๆ",fx:G2=>{rgMeet(G2,"chaba",4);},then:[{n:"nar",t:"ชบานั่งลงตาม ไหล่ชนกันนิดหนึ่ง ไม่มีใครขยับหนี"}]}]},
   {n:"chaba",f:"flustered",l:"casual",t:"…อยู่ต่ออีกวันได้ไหม …ไซ"},
   {n:"nar",t:"ชบาหันหน้าไปทางทะเลทันทีที่พูดจบ แต่หูแดงจนเห็นได้ใต้แสงจันทร์"}]}};
/* the camp girl closest to you (bond 40+) — she reacts when a champion gets near */
function rgTopGirl(G){const TP=G.region&&G.region.trip&&G.region.trip.party,L=CANON_IDS.map(id=>G.F[id]).filter(f=>f&&f.camp==="player"&&(f.bond||0)>=40&&(!TP||TP.includes(f.id))).sort((a,b)=>(b.bond||0)-(a.bond||0));return L[0]||null;}
function rgJeal(id,champ){const L={kati:`ผู้จัดการคะ… ${champ}ยืนใกล้ไปหรือเปล่า หนูแค่สังเกตเฉย ๆ ค่ะ`,mali:`มะลิก็อยากให้ผู้จัดการยืนใกล้ ๆ บ้างนะ~ …ล้อเล่นค่ะ (ไม่ได้ล้อเล่น)`,
  rin:`ระยะห่างระหว่างผู้จัดการกับ${champ}เมื่อกี้ น้อยกว่าค่าเฉลี่ยของทั้งคืนค่ะ ข้อมูลเฉย ๆ`,ploy:`ยิ้มอะไรนักหนา …เปล่า ไม่ได้ว่าอะไร`,fah:`เฮ้! ${champ}! ผู้จัดการเป็นของค่ายศิริชัยนะ! …หมายถึงผู้จัดการค่ายน่ะ!`};return L[id]||"…";}
function rgMeet(G,cid,v){const R=G.region,m=R.meet;m[cid]=(m[cid]||0)+v;if(v>0&&R.joined&&R.joined[cid]&&G.F[cid])add(G,cid,"bond",v);rgTouch(G,cid);(R.meetPk=R.meetPk||{})[cid]=Math.max(R.meetPk[cid]||0,m[cid]);}
/* v1.90: any real contact with a champion (a trip to her region, a bout, a visit, a duel, a night out) resets her "haven't seen you" clock */
function rgTouch(G,cid){const R=G.region;if(!R)return;(R.meetT=R.meetT||{})[cid]=gameWeek(G);if(R.miss)delete R.miss[cid];}
/* three weeks apart: she writes · four or more: the bond fades a little each week (outside-camp rate), never below the level she reached */
const RG_MISS={
 north:"ผู้จัดการเจ้า\n\nช่วงนี้เชียงใหม่หนาวแล้วเจ้า หมอกลงทุกเช้าเลย… หนูบ่ได้มีหยังจะเล่าหรอกเจ้า แค่คิดถึงค่ายศิริชัยนิดหน่อย\n\nอยู่เมืองเดียวกันแท้ ๆ ถ้าว่างก็แวะมาแอ่วค่ายหนูเน้อ\n— ใบบัว",
 isan:"พี่ผู้จัดการ!\n\nเงียบหายไปไสเด้อ ทับทิมเปิดไลฟ์ค่ายพี่ดูทุกมื้อ แต่บ่เห็นพี่ออกกล้องเลย\n\nคิดฮอดเด้อ (คิดฮอดค่ายเฉย ๆ บ่ได้คิดฮอดพี่ ฮ่า ๆ)\n— ทับทิม",
 central:"Hi,\n\nยอดวิวคลิปค่ายคุณตกลงนิดหน่อยนะ ฉันเช็กให้แล้ว ไม่ได้ตั้งใจดูหรอก แค่ผ่านตา\n\nมีอะไรคืบหน้าก็… บอกกันบ้างก็ได้\n— อลิเซีย",
 south:"…ช่วงนี้คลื่นแรง\n\nไม่มีอะไร\n\n— ชบา"};
const RG_FLOOR=[20,10,5,0];
/* scenes and fights for the champions */
if(typeof BGIMG!=="undefined"){for(const d of Object.keys(RG_OPP))BGIMG["rgring_"+d]=d==="chanthaburi"?"bg_region_east.webp":`bg_ring_${d}.webp`; /* v1.91.14: the belt ceremony stays in the province's own ring */
/* v1.91.133 (Man): each region has its own hotel room — "hotel_room" follows the region the camp is staying in */
if(typeof BGIMG!=="undefined")Object.defineProperty(BGIMG,"hotel_room",{configurable:true,enumerable:true,get(){const r=window.__rgHotelR;return r?`bg_hotel_${r}.webp`:"bg_hotel_room.webp";},set(v){}});
Object.assign(BGIMG,{rg_north:"bg_region_north.webp",rg_northeast:"bg_region_northeast.webp",rg_central:"bg_region_central.webp",rg_south:"bg_region_south.webp",rg_east:"bg_region_east.webp",
  doisuthep:"bg_doisuthep.webp",mekong:"bg_mekong.webp",boat:"bg_boat.webp",andaman:"bg_andaman.webp",
  night_north:"bg_night_north.webp",night_isan:"bg_night_isan.webp",night_central:"bg_night_central.webp",night_south:"bg_night_south.webp",
  gala:"bg_gala_ballroom.webp",gas_station:"bg_gas_station.webp",camp_buatasao:"bg_camp_buatasao.webp",tasao_shrine:"bg_tasao_shrine.webp",
  camp_phimai:"bg_camp_phimai.webp",somtam_stall:"bg_somtam_stall.webp",bus_terminal:"bg_bus_terminal.webp",mali_home:"bg_mali_home.webp",pier_south:"bg_pier_south.webp",
  camp_andaman:"bg_camp_andaman.webp",camp_hanuman:"bg_camp_hanuman.webp",lopburi_monkeys:"bg_lopburi_monkeys.webp",krerk_dinner:"bg_krerk_dinner.webp",
  closing_ceremony:"bg_closing_ceremony.webp",naka_underground:"bg_naka_underground.webp",naka_lab:"bg_naka_lab.webp"});}
if(typeof SPECIALS!=="undefined")Object.assign(SPECIALS,{
  /* v1.91.43 (Man): a champion's move fires like a heroine's — her weapon landing clean or a big hit when she's hurt — as a rival and in your camp, same art and effects */
  baibua:[{img:"baibua_special",w:"elbow",def:"ศอกบัวบานกลับหลัง",when:(e,hp)=>(e.ev==="hit"||e.ev==="counter")&&e.w==="elbow"&&(e.crit||e.ev==="counter"||hp<45),npc:1,p:.7}],
  tabtim:[{img:"tabtim_special",w:"kick",def:"เตะกระโดดทับทิมแดง",when:(e,hp)=>e.ev==="hit"&&e.w==="kick"&&(e.crit||hp<45),npc:1,p:.7}],
  alicia:[{img:"alicia_special",w:"punch",def:"อัปเปอร์คัตเจ้าหญิง",when:(e,hp)=>(e.ev==="hit"||e.ev==="counter")&&e.w==="punch"&&(e.crit||hp<45),npc:1,p:.7}],
  chaba:[{img:"chaba_special",w:"punch",def:"หมัดพายุสยบคลื่น",when:(e,hp)=>e.ev==="hit"&&e.w==="punch"&&(e.crit||hp<50),npc:1,p:.6}]});
/* v1.91.43 (Man): every champion has her own hot-form title once she fights for Sirichai */
if(typeof HOT_TITLES!=="undefined")Object.assign(HOT_TITLES,{
  baibua:{name:"บัวหลวงกลางพายุ",desc:"สวนกลับบ่อยขึ้น หลบดีขึ้นนิดหน่อย",ctr:.06,ev:.012},
  tabtim:{name:"ทับทิมเพลิงอีสาน",desc:"ออกอาวุธหนักขึ้น เลือดเริ่มต้นมากขึ้น",dmg:.07,hp:8},
  alicia:{name:"เจ้าหญิงบนบัลลังก์",desc:"แม่นขึ้น ออกอาวุธหนักขึ้นนิดหน่อย",prep:.02,dmg:.05},
  chaba:{name:"พายุไม่หยุดพัด",desc:"หลบดีขึ้น สวนกลับบ่อยขึ้นนิดหน่อย",ev:.025,ctr:.03}});


/* ---------- round 4: the champion visits the camp between bout 1 and bout 2 — a minigame duel, best of 3 ---------- */
const DUEL_CFG={
 north:{game:"bag",dk:"hard",bars:5,partner:"kati",label:"เตะกระสอบตามกลองแขก (ยาก)",target:[.74,.78,.82],unit:"ความแม่นยำ"},
 isan:{game:"somtam",dk:"normal",bars:5,partner:"ploy",label:"ตำส้มตำ",target:[.76,.8,.84],unit:"ความแม่นยำ"},
 central:{game:"live",partner:"rin",label:"ไลฟ์ขายของ 30 วินาที",target:[9.7,11.75,13.8],unit:"ยอดขาย"},
 south:{game:"run",partner:"mali",label:"วิ่งแข่ง 100 เมตร",pace:[6.5,6.9,7.3],unit:"เวลา"}};
const DUEL_TALK={
 north:{intro:"ตีกลองแขกให้หนูนะเจ้า… หนูเตะตามจังหวะได้ทุกโน้ตเลย",rw:"เก่งมากเลยเจ้า… ผู้จัดการเลือกนักมวยเก่งจริง ๆ",rl:"ขอโทษเจ้า หนูเผลอเอาจริงไปหน่อย",
  win:"หนูแพ้แล้วเจ้า… แต่สนุกที่สุดตั้งแต่ขึ้นชกมาเลย",lose:"หนูชนะเจ้า… ไว้มาแก้มือใหม่นะ หนูจะรอ"},
 isan:{intro:"ตำส้มตำแข่งกับคนอีสาน? กล้ามาก! ทับทิมไม่ยอมแพ้เรื่องนี้หรอกเด้อ",rw:"เฮ้ย! ตำแซบกว่าทับทิมได้จั่งได๋!",rl:"ฮ่า ๆ ส้มตำคือบ้านทับทิมเด้อ",
  win:"ฮ่า ๆ ๆ ทับทิมแพ้ค่ายศิริชัยเรื่องส้มตำ! อย่าบอกแม่เด้อ… ขอรางวัลปลอบใจได้ไหม",lose:"ทับทิมชนะ! คืนนี้ทับทิมตำเลี้ยงทั้งค่ายเอง"},
 central:{intro:"ไลฟ์แข่งกันไหม คนละสามสิบวินาที ใครขายได้มากกว่าชนะ …ฉันไม่ออมมือให้หรอกนะ",rw:"…ยอดขายแพ้ค่ายเล็กได้ยังไงเนี่ย",rl:"มืออาชีพก็ต้องแบบนี้ค่ะ",
  win:"โอเค ยอมรับ ค่ายเธอรู้จักคนดูจริง ๆ …อย่าเข้าใจผิดนะ ไม่ได้ชม",lose:"ฉันชนะ แต่ไลฟ์ของพวกเธอน่าดูกว่าที่คิด"},
 south:{intro:"…วิ่ง ร้อยเมตร",rw:"…ไว",rl:"…",
  win:"…แพ้ …หรอย",lose:"…ยังไม่พอ มะลิ"}};
const RG_VISIT={
 north:G=>[{n:"nar",t:"ใบบัวมาถึงค่ายแต่เช้า ถือตะกร้าข้าวต้มมัดมาฝากทั้งค่าย"},{n:"baibua",f:"happy",l:"casual",t:"หนูมาดูว่าค่ายที่ชนะหนูนัดแรกเป็นยังไง… ค่ายนี้ทุกคนช่วยกันหมดเลยนะ"},
  ...(G.F.kati&&G.F.kati.camp==="player"?[{n:"kati",f:"happy",l:"train",with:"baibua",t:"ท่าเสาเหมือนกัน มาซ้อมด้วยกันไหมคะ"},{n:"nar",t:"ทั้งเช้ากะทิกับใบบัวซ้อมศอกคู่กัน คนหนึ่งสวน อีกคนหลบ จนครูแดงต้องตะโกนเรียกพัก"}]:[]),
  {n:"nar",t:"ตอนเที่ยง ใบบัวนั่งดูทุกคนในค่ายช่วยกันยกหม้อข้าว ล้างนวม ตากผ้าพันมือ แล้วเงียบไปนาน"},
  {n:"baibua",f:"sad",l:"casual",t:"…ที่ค่ายหนู งานพวกนี้หนูทำคนเดียวทั้งหมดเลย"},{n:"baibua",f:"flustered",l:"casual",t:DUEL_TALK.north.intro}],
 isan:G=>[{n:"nar",t:"เสียงมอเตอร์ไซค์ดังมาตั้งแต่ปากซอย ทับทิมโบกมือก่อนจอดเสียอีก"},{n:"tabtim",f:"happy",l:"casual",t:"มาเยี่ยมนะ! ค่ายนี้แหละที่เตะทับทิมจนมึนนัดแรก ฮ่า ๆ"},
  ...(G.F.ploy&&G.F.ploy.camp==="player"?[{n:"ploy",f:"pout",l:"casual",with:"tabtim",t:"มาทำไมแต่เช้า …ไม่ได้ไล่นะ"},
   {n:"nar",t:"ทับทิมท้าพลอยต่อยกระสอบแข่งกันคนละร้อยหมัด แพ้ไปสิบเจ็ดหมัดแล้วหัวเราะลั่นค่าย"}]:[]),
  {n:"nar",t:"ตอนพักกินข้าว ทับทิมเล่าเรื่องตลกไม่หยุด จนพูดเรื่องหนึ่งหลุดออกมาแบบไม่ทันคิด"},
  {n:"tabtim",f:"sad",l:"casual",t:"…ที่บ้านทับทิมไม่เคยมีใครมาดูทับทิมชกเลย สักครั้ง ฮ่า ๆ… เอ้า ทำไมเงียบกันหมดล่ะ"},{n:"tabtim",f:"happy",l:"casual",t:DUEL_TALK.isan.intro}],
 central:G=>[{n:"nar",t:"รถตู้สีขาวจอดหน้าค่าย อลิเซียลงมาคนเดียว ใส่แว่นดำ หมวกแก๊ป"},{n:"alicia",f:"happy",l:"casual",t:"ทีมสปอนเซอร์ตามถ่ายฉันทั้งอาทิตย์ ขอหลบที่นี่สักวัน …ไม่ได้มาหาใครเป็นพิเศษหรอกนะ"},
  ...(G.F.rin&&G.F.rin.camp==="player"?[{n:"rin",f:"happy",l:"casual",with:"alicia",t:"ยอดวิวคลิปไฟต์นัดแรกขึ้น 340% ค่ะ ฉันมีกราฟ"}]:[]),
  {n:"nar",t:"อลิเซียบอกว่ามาถ่ายคอนเทนต์ \"หนึ่งวันในค่ายเล็ก\" แต่ทั้งวันไม่ได้เปิดกล้องเลยสักครั้ง นั่งช่วยพับผ้าพันมือกับทุกคนจนเย็น"},
  {n:"alicia",f:"sad",l:"casual",t:"…ที่นี่ไม่มีใครขอให้ฉันยิ้ม แปลกดีนะคะ"},{n:"alicia",f:"flustered",l:"casual",t:DUEL_TALK.central.intro}],
 south:G=>[{n:"nar",t:"ชบามาถึงค่ายโดยไม่บอกใคร ช่วยซ่อมรั้วหลังค่ายไปครึ่งแถวก่อนที่จะมีคนเห็น"},{n:"chaba",f:"happy",l:"casual",t:"…รั้วโยก"},
  ...(G.F.mali&&G.F.mali.camp==="player"?[{n:"mali",f:"happy",l:"casual",with:"chaba",t:"พี่ชบา! มาทำไมไม่บอกมะลิ~ มะลิจะได้เตรียมขนม"}]:[]),
  {n:"nar",t:(G.pets||[]).length?"ตอนพักเที่ยง ทุกคนเห็นชบานั่งลูบสัตว์เลี้ยงของค่ายเงียบ ๆ จนมันหลับคาตัก ชบาไม่ยอมขยับขาเลยครึ่งชั่วโมง":"ตอนพักเที่ยง ทุกคนเห็นชบาแอบแบ่งข้าวให้นกกระจอกหน้าค่าย แล้วรีบทำหน้าเฉยตอนรู้ว่ามีคนเห็น"},
  {n:"chaba",f:"flustered",l:"casual",t:"…ไม่ได้ชอบ แค่มันมาเอง"},{n:"chaba",f:"flustered",l:"casual",t:DUEL_TALK.south.intro}]};
const DUEL={st:null,
  el(){return document.getElementById("minibag");},
  open(r,practice,after){const C=DUEL_CFG[r],F=bagFighters(G).filter(f=>C.game!=="live"||f.canon);if(!F.length){toast("ไม่มีนักมวยที่พร้อมดวล");after&&after(null);return;}
    const pick=F.find(f=>f.id===C.partner)||F.slice().sort((a,b)=>(b.bond||0)-(a.bond||0))[0];
    this.st={r,cid:REGION.champId[r],id:pick.id,round:1,w:0,l:0,log:[],practice:!!practice,phase:"intro",after};
    BAG.st={phase:"duel",mode:C.game,id:pick.id,dk:C.dk||"normal",practice:true};BAG.mount();this.draw();},
  abort(){const S=this.st;this.st=null;if(S&&S.after&&S.phase!=="end")setTimeout(()=>S.after(null),0);},
  act(a,v){const S=this.st;if(!S)return;if(a==="pick"){S.id=v;this.draw();}else if(a==="go")this.startRound();else if(a==="next")this.next();
    else if(a==="end"){const after=S.after,res={w:S.w,l:S.l};this.st=null;BAG.close();after&&after(res);}},
  target(){const S=this.st,C=DUEL_CFG[S.r],i=S.round-1;return C.target?C.target[i]:null;},
  startRound(){const S=this.st,C=DUEL_CFG[S.r],cid=S.cid;
    if(C.game==="bag"||C.game==="somtam"){BAG.st={phase:"pick",mode:C.game,id:S.id,dk:C.dk,practice:true,duel:{bars:C.bars}};BAG.start();}
    else if(C.game==="live"){BAG.st={phase:"live",mode:"live",id:S.id,practice:true};LIVE.st={phase:"pick",host:S.id,item:"shirt",practice:true,duel:true};LIVE.start();}
    else if(C.game==="run"){BAG.st={phase:"run",mode:"run",practice:true};RUN.pick({id:S.id,duel:{opp:{id:cid,name:RG[S.r].champ,pace:C.pace[S.round-1]},label:`รอบ ${S.round}/3`}});RUN.set();}},
  /* one round finished: res.win (sprint) or res.score against the champion's mark */
  done(res,X){const S=this.st;if(!S)return;const C=DUEL_CFG[S.r],tg=this.target();
    const win=res.win!=null?res.win:res.score>=tg;S.log.push({win,score:res.score,tg});if(win)S.w++;else S.l++;
    if(LIVE.st&&LIVE.st.duel){LIVE.st=null;}
    if(C.game!=="run"){BAG.st={phase:"duel",mode:C.game,id:S.id,practice:true};S.phase="round";this.draw();}},
  next(){const S=this.st;if(!S)return;if(RUN.st){RUN.stop();RUN.st=null;}BAG.st={phase:"duel",mode:DUEL_CFG[S.r].game,id:S.id,practice:true};
    if(S.phase==="round"||DUEL_CFG[S.r].game==="run"){if(S.w>=2||S.l>=2){this.finish();return;}S.round++;S.phase="intro";this.draw();return;}this.draw();},
  finish(){const S=this.st,cid=S.cid,won=S.w>=2;S.phase="end";const out=[];
    if(!S.practice){rgMeet(G,cid,won?4:2);const du=won?5:2;G.dust=(G.dust||0)+du;out.push(`<b class="goldt">✦ +${du}</b>`);
      const f=G.F[S.id];if(f){f.morale=Math.min(100,(f.morale||0)+(won?5:2));out.push(`${esc(f.name)} กำลังใจ +${won?5:2}`);}
      if(won){G.region.duelWon=G.region.duelWon||{};G.region.duelWon[cid]=(G.region.duelWon[cid]||0)+1;}}
    S.out=out;save();this.draw();AU.sfx&&AU.sfx(won?"level":"ui");},
  dots(){const S=this.st;return `<div class="duel-dots">${[0,1,2].map(i=>{const L=S.log[i];return `<i class="dd${L?(L.win?" w":" l"):""}"></i>`;}).join("")}</div>`;},
  fmt(v){const C=DUEL_CFG[this.st.r];return C.game==="live"?Math.floor(v)+" ชิ้น":C.game==="run"?v.toFixed(2)+" วิ":Math.round(v*100)+"%";},
  draw(){const S=this.st,el=this.el();if(!S||!el)return;const C=DUEL_CFG[S.r],T=DUEL_TALK[S.r],champ=RG[S.r].champ,me=G.F[S.id];
    const vs=`<div class="duel-vs"><div><img src="${faceSrc(S.id,"happy")}" alt=""><br><b>${esc(me.name)}</b></div><b class="goldt">${S.w} : ${S.l}</b><div><img src="${faceSrc(S.cid,"happy")}" alt=""><br><b>${esc(champ)}</b></div></div>`;
    if(S.phase==="intro"){const F=bagFighters(G).filter(f=>C.game!=="live"||f.canon),tg=this.target();
      el.innerHTML=`<div class="mbox px"><h2>ดวลกับ${esc(champ)} · ${esc(C.label)}</h2>${this.dots()}${vs}
       <p class="meta center">รอบที่ ${S.round} จาก 3 · ชนะ 2 รอบก่อนชนะการดวล${tg!=null?` · ${esc(champ)}ทำไว้ ${this.fmt(tg)} (${C.unit})`:""}</p>
       ${S.round===1?`<b class="meta">ใครลงดวล</b><div class="mbpick">${F.map(x=>`<button class="mbf ${x.id===S.id?"on":""}" data-du="pick" data-v="${x.id}"><img src="${faceSrc(x.id,"happy")}" alt=""><small>${esc(x.name)}</small></button>`).join("")}</div>`:""}
       ${S.practice?`<p class="meta center">ดวลซ้อม · ไม่มีรางวัล</p>`:""}
       <div class="mfoot roadbtns"><button class="btn" data-mb="close">ยอมแพ้</button><button class="btn primary" data-du="go">เริ่มรอบ ${S.round} ▸</button></div></div>`;return;}
    if(S.phase==="round"){const L=S.log[S.log.length-1];
      el.innerHTML=`<div class="mbox px"><h2>${L.win?"ชนะรอบนี้!":"แพ้รอบนี้"}</h2>${this.dots()}${vs}
       <p class="center">${esc(me.name)} <b>${this.fmt(L.score)}</b> · ${esc(champ)} <b>${this.fmt(L.tg)}</b></p>
       <p class="center"><i>${esc(champ)}: "${esc(L.win?T.rw:T.rl)}"</i></p>
       <div class="mfoot roadbtns"><button class="btn primary" data-du="next">ต่อไป ▸</button></div></div>`;return;}
    if(S.phase==="end"){const won=S.w>=2;
      el.innerHTML=`<div class="mbox px"><h2>${won?`ชนะการดวล ${S.w}-${S.l}!`:`${esc(champ)}ชนะ ${S.l}-${S.w}`}</h2>${this.dots()}${vs}
       <p class="center"><i>${esc(champ)}: "${esc(won?T.win:T.lose)}"</i></p>${S.out&&S.out.length?`<p class="center"><span class="rwl">${S.out.map(x=>`<span class="rwi">${x}</span>`).join("")}</span></p>`:""}
       <div class="mfoot roadbtns"><button class="btn primary" data-du="end">กลับค่าย</button></div></div>`;}}};

/* v1.90 round 5: the opening gala (the week after the invitation) and the story beat after the first cup — the green-gold contract */
/* v1.91.56 (Man): a rematch series gets its own lines — the champion remembers the last time, and each bout still hints at her style (bout 1 / bout 2 / the decider) */
const RG_PRE2={
 baibua:[[n=>`มาอีกแล้วเหรอ… ดีใจนะที่ไม่ยอมแพ้ หนูก็ซ้อมศอกเพิ่มทุกเช้าเหมือนกัน เข้ามาใกล้ ๆ ได้เลย`,n=>`${n}… หนูจำได้ทุกหมัดของครั้งก่อน วันนี้หนูจะรอในระยะศอกเหมือนเดิม`,
 n=>`หนูนั่งดูเทปครั้งก่อนกับพ่อทั้งคืน พ่อบอกให้ยืนรอศอกให้ใกล้กว่าเดิมอีกนิด`,n=>`ข้าวต้มมัดห่อนี้ไว้ให้หลังชกนะ… ตอนนี้ขอศอกก่อน เข้ามาใกล้ ๆ เลย`],
 [n=>`นัดสองแล้ว… คราวก่อนหนูสวนได้ คราวนี้ก็จะสวนอีก ระวังศอกกลับหลังนะ`,n=>`ครั้งก่อนหนูสวนช้าไปครึ่งจังหวะ คราวนี้ไม่แล้ว`,n=>`ยิ่งเข้ามาแรง หนูยิ่งสวนแรงนะ`],
 [n=>`นัดตัดสินอีกแล้ว… หนูไม่ได้ไวขึ้นเพราะโชคนะ หนูวิ่งขึ้นดอยทุกเช้าตั้งแต่ครั้งที่แล้ว`,n=>`นัดตัดสินกับค่ายศิริชัยอีกแล้ว… หนูไม่เบื่อเลย แต่ขาหนูจะไวกว่าเดิม`,n=>`ลมท่าเสาพัดแรงกว่าครั้งก่อนนะ ตามให้ทันล่ะ`]],
 tabtim:[[n=>`มาอีกแล้วนะ! ทับทิมนับไว้ตลอดนะ ฮ่า ๆ ขาทับทิมยังเบาเหมือนเดิม จับให้ได้ก่อนเถอะ`,n=>`${n}! ทับทิมคิดถึงจะแย่… ไม่ใช่ ๆ คิดถึงไฟต์ ฮ่า ๆ วันนี้ทับทิมจะวิ่งรอบเวทีให้เวียนหัวเลย`,
 n=>`คนในหมู่บ้านถามว่าค่ายศิริชัยจะมาอีกเมื่อไหร่ ทับทิมบอกว่าวันนี้แหละ ฮ่า ๆ ขาเบาพร้อมแล้วนะ`,n=>`น้องชายทับทิมเขียนโพยการชกให้ด้วยนะ เขียนไว้คำเดียวว่า "วิ่ง" ฮ่า ๆ`],
 [n=>`นัดนี้ทับทิมกระโดดได้สูงกว่าครั้งก่อนอีกคืบ ระวังหัวไว้นะ`,n=>`ระวังเท้านะ ทับทิมจะกระโดดข้ามหัวไปอีกรอบ`,n=>`เตะกระโดดทับทิมแดงรุ่นใหม่ ซ้อมมาเพื่อวันนี้เลยนะ`],
 [n=>`นัดสุดท้ายอีกแล้ว… ครั้งนี้ทับทิมไม่วิ่งแล้ว เตะเหวี่ยงโคราชเต็มสะโพก ให้พ่อดูอีกรอบ`,n=>`พ่อมานั่งแถวหน้าอีกแล้ว… ทับทิมจะยืนเตะเหวี่ยงให้พ่อดูเหมือนเดิม`,n=>`ไม่มีวิ่งแล้วนะนัดนี้ เตะเหวี่ยงล้วน ๆ หมุนสะโพกแบบที่พ่อสอนหมัด`]],
 alicia:[[n=>`กลับมาอีกแล้วเหรอคะ คนดูไลฟ์เริ่มจำหน้าคุณได้แล้วนะ… ฉันจะเต้นรอบเธอเหมือนเดิม ตามให้ทันสิ`,n=>`${n} อีกแล้ว… อย่าเข้าใจผิดนะ ฉันไม่ได้ดีใจที่เห็นหน้า กล้องต่างหากที่ดีใจ วันนี้ก็วิ่งตามฉันให้ทันละกัน`,
 n=>`ทีมงานตั้งชื่อคลิปไว้แล้วว่า "นัดล้างตา" …หวังว่าคนที่ชนะในคลิปจะเป็นฉันนะ ตามจังหวะเท้าฉันให้ทันละกัน`,n=>`ฉันซ้อมฟุตเวิร์กใหม่หมดตั้งแต่ครั้งที่แล้วค่ะ ห้ามเข้าใจผิดว่าเพราะเธอ`],
 [n=>`รอบนี้ก็เหมือนเดิมค่ะ ฉันรอ เธอเข้ามา ฉันสวน… แต่คราวนี้หมัดสวนเร็วกว่าเดิม`,n=>`สถิติบอกว่าเธอชอบเข้ามาหลังหมัดที่สอง ฉันจะรอตรงนั้นแหละ`,n=>`ฉันจะยืนรอเหมือนเดิม เข้ามาเมื่อไหร่ก็โดนสวน`],
 [n=>`นัดตัดสินอีกแล้ว ฉันจะเข้าไปชกถึงตัวเธอเองเหมือนเดิม ไม่มีกล้องไหนถ่ายทันหรอก`,n=>`นัดตัดสินไม่มีโชว์ ฉันเข้าไปหาเธอเอง`,n=>`ปิดกล้องได้แล้ว นัดนี้ฉันจะชกประชิดจนจบ`]],
 chaba:[[n=>`…มาอีก ดี เข้ามาก่อน`,n=>`…ยังรออยู่ตรงนี้ ${n} เข้ามาเลย`,n=>`…เข้ามา ครั้งนี้รอได้นานกว่าเดิม`,n=>`…พี่ชายฝากบอก สู้ ๆ …ทั้งสองคน`],
 [n=>`…ไม่หลบ เหมือนเดิม แรงกว่าเดิม`,n=>`…เดินหน้า อย่างเดียว`,n=>`…ไม่มีถอย`],
 [n=>`…ท่าดีไชยา อีกรอบ ไม่มีใครถอย`,n=>`…ไชยา ขาไว`,n=>`…จบที่นัดนี้`]],
 _nc:[[n=>`${n} อีกแล้วเหรอ ฉันดูเทปไฟต์ที่แล้วซ้ำจนจำได้ทุกจังหวะ`,n=>`มาอีกแล้ว… ดี ฉันอยากชนะคนที่ไม่ยอมแพ้`,n=>`ทั้งภาคพูดถึงค่ายศิริชัย ฉันอยากชนะต่อหน้าคนพวกนั้นอีกครั้ง`],
 [n=>`นัดสองอีกแล้ว คราวนี้ฉันเปลี่ยนแผนอีกแบบ`,n=>`เธอจำแผนฉันได้ใช่ไหม ฉันเปลี่ยนแล้ว`],
 [n=>`นัดตัดสินอีกรอบ ใครซ้อมมามากกว่ากันก็รู้กันวันนี้`,n=>`นัดสุดท้ายอีกแล้ว ฉันไม่ยอมเสียถ้วยให้ใครง่าย ๆ`]]};
/* after a rematch bout: the champion's line when she wins / loses it */
const RG_POST2={baibua:{win:["อีกครั้งแล้วนะ… หนูดีใจที่ได้เจอกันอีก แต่ถ้วยยังไม่ให้","ศอกหนูยังไม่ลืมทาง… แต่เกือบได้แล้วนะ"],lose:["…ครั้งนี้ค่ายศิริชัยอ่านหนูขาดกว่าเดิมอีก","เก่งขึ้นทุกครั้งเลย หนูต้องกลับไปซ้อมเพิ่มแล้ว"]},
 tabtim:{win:["ฮ่า ๆ ทับทิมอีกแล้ว! แต่ครั้งนี้เหนื่อยกว่าเดิมเยอะเลยนะ","ยังไม่ได้หรอก! มาอีกนะ ทับทิมชอบชกกับค่ายนี้"],lose:["โอ๊ย ครั้งนี้เจ็บกว่าเดิมอีก! ใครสอนเตะแบบนั้น!","ฮ่า ๆ… ไม่ขำแล้วนะ ทับทิมเอาคืนแน่"]},
 alicia:{win:["ยอดวิวคลิปนี้จะสูงกว่าครั้งก่อนอีก …เพราะฉันชนะ ไม่ใช่เพราะเธอ","ยังไม่ใช่วันของเธอค่ะ แต่ใกล้แล้ว… ฉันไม่ได้ชมนะ"],lose:["…ปิดกล้องก่อน ขอเวลาห้านาที","เธอเก่งขึ้นจริง ๆ …ห้ามเอาประโยคนี้ไปโพสต์"]},
 chaba:{win:["…ยัง","…มาอีกได้"],lose:["…เก่งขึ้น","…เจ็บ ดี"]},
 _nc:{win:["ฉันยังป้องกันไว้ได้ แต่ครั้งนี้ยากกว่าเดิม"],lose:["เธอเก่งขึ้นเยอะจากครั้งก่อน"]}};
/* your fighter, walking out for a rematch */
const RG_REPLY2={kati:"ครั้งนี้หนูดูเทปมาจนจำได้หมดแล้วค่ะ ไม่แพ้ซ้ำแน่",mali:"ครั้งก่อนมะลิร้องไห้ ครั้งนี้มะลิจะยิ้มนะคะ",rin:"ข้อมูลจากครั้งก่อนครบแล้วค่ะ ครั้งนี้ตัวเลขอยู่ข้างเรา",ploy:"แพ้คนเดิมสองครั้งไม่ได้",fah:"คราวนี้ฟ้าเอาคืนแน่ ดูไว้เลย!"};
/* v1.91.59 (Man): the hotel night changes with the province — a local outing in the menu, and now and then something silly happens first */
const RG_OUT={
 chiangrai:{t:"ไปดูวัดร่องขุ่นตอนเปิดไฟกลางคืน",l:"ทุกคนยืนถ่ายรูปกับวัดสีขาวจนแบตหมด {g}ถ่ายเซลฟี่ไปสี่สิบรูป ใช้ได้รูปเดียว"},
 nan:{t:"ไปนั่งริมกำแพงเมืองดูภาพกระซิบรัก",l:"{g}ยืนทำท่าเหมือนภาพกระซิบรักแล้วกระซิบว่า \"พรุ่งนี้กินอะไรดี\" ทั้งกลุ่มหัวเราะจนยามมาดู"},
 uttaradit:{t:"ไปไหว้อนุสาวรีย์พระยาพิชัยดาบหัก",l:"ทุกคนยกมือไหว้พร้อมกัน {g}ขอพรให้ศอกแข็งเหมือนดาบ แล้วรีบขอเพิ่มว่า \"แต่อย่าหักนะคะ\""},
 lampang:{t:"นั่งรถม้ารอบเมือง",l:"ม้าหยุดกินหญ้ากลางถนนสามรอบ คนขับบอกว่ามันชอบ{g} {g}เลยต้องลงไปป้อนหญ้าให้จนจบทริป"},
 udon:{t:"ไปเดินตลาดคืนริมหนองประจักษ์",l:"{g}ซื้อไส้กรอกอีสานมาสิบไม้ บอกว่าจะแบ่ง สุดท้ายเหลือกลับมาโรงแรมไม้เดียว"},
 khonkaen:{t:"ไปกินไก่ย่างเขาสวนกวางเจ้าดัง",l:"ไก่ย่างหมดไปสามตัว {g}ยืนยันว่ากินไปแค่น่อง แต่มีกระดูกกองอยู่หน้า{g}คนเดียว"},
 buriram:{t:"ไปดูไฟส่องปราสาทพนมรุ้งตอนค่ำ",l:"ทุกคนเงียบไปเลยตอนไฟเปิด {g}กระซิบว่า \"ถ้าได้ชกบนเวทีตรงนี้สักครั้งนะ…\""},
 ubon:{t:"ไปดูต้นเทียนพรรษาที่ทุ่งศรีเมือง",l:"{g}พยายามถ่ายรูปให้ตัวเองสูงเท่าต้นเทียน นอนลงกับพื้นถ่ายจนชุดเปื้อน"},
 lopburi:{t:"ไปเดินแถวพระปรางค์สามยอดตอนลิงหลับ",l:"ลิงไม่ได้หลับ ลิงตื่นทั้งฝูง {g}โดนขโมยแว่นกันแดดไปใส่บนหลังคาศาล"},
 suphan:{t:"ไปนั่งกินข้าวริมแม่น้ำสุพรรณ",l:"ร้านเปิดเพลงลูกทุ่งทั้งคืน {g}ร้องตามได้ทุกเพลงจนคนโต๊ะข้าง ๆ ขอให้ร้องอีก"},
 phetchaburi:{t:"ไปซื้อขนมหม้อแกงเจ้าดัง",l:"ซื้อมาสิบกล่อง ไปไม่ถึงโรงแรมก็หมด {g}ยืนยันว่ามดกินไปครึ่งหนึ่ง"},
 chanthaburi:{t:"ไปเดินตลาดพลอยกลางคืน",l:"{g}ต่อราคาพลอยเม็ดเล็กจนแม่ค้ายอมแพ้ แล้วก็ไม่ได้ซื้อ เพราะลืมกระเป๋าตังค์ไว้ที่โรงแรม"},
 chumphon:{t:"ไปนั่งกินกาแฟริมหาดทุ่งวัวแล่น",l:"กาแฟชุมพรเข้มจนทุกคนตาสว่างถึงตีสาม {g}นั่งนับดาวได้สองร้อยดวงแล้วเริ่มนับใหม่"},
 surat:{t:"ไปกินหอยนางรมสดที่ท่าเรือ",l:"{g}กินหอยนางรมตัวแรกแล้วทำหน้าเหมือนโดนศอก ตัวที่สองขอเพิ่มอีกจาน"},
 nakhonsi:{t:"ไปดูหนังตะลุงข้างวัด",l:"นายหนังเห็นค่ายมวยมาดู เลยเล่นตอนรูปหนังชกมวยกันกลางเรื่อง {g}เชียร์ดังกว่าคนทั้งวัด"},
 songkhla:{t:"ไปเดินหาดสมิหลาตอนกลางคืน",l:"{g}เดินไปจับมือรูปปั้นนางเงือก แล้วสาบานว่ารูปปั้นยิ้มให้ ไม่มีใครเชื่อ"}};
const RG_ODD={
 north:[{t:"ตีสอง ห้องข้าง ๆ ร้องคาราโอเกะเพลงคำเมืองไม่หยุด {g}ลุกไปเคาะประตู แล้วโดนชวนเข้าไปร้องด้วยจนเช้า",fx:"tired"},
   {t:"แมลงเม่าบินเข้าห้องทั้งฝูงหลังฝนหยุด {g}ไล่ตบจนตีหนึ่ง เช้ามาแขนแรงขึ้นอย่างประหลาด",fx:"exp"},
   {t:"แม่บ้านโรงแรมจำ{g}ได้จากไลฟ์ค่าย เอาข้าวเหนียวมะม่วงมาฝากทั้งค่าย",fx:"morale"},
   {t:"น้ำอุ่นในโรงแรมหมดตั้งแต่สามทุ่ม {g}อาบน้ำเย็นจากดอยแล้วกรีดร้องดังจนเจ้าของโรงแรมวิ่งขึ้นมา",fx:"none"},
   {t:"หมอกลงหนาจน{g}เดินหลงไปเคาะห้องคนอื่นสองห้องกว่าจะเจอห้องตัวเอง",fx:"none"},
   {t:"ร้านข้าวซอยหน้าโรงแรมแถมไข่ให้ทุกชามเพราะเจ้าของเป็นแฟนมวย",fx:"morale"}],
 isan:[{t:"ตีหนึ่ง วงหมอลำข้างโรงแรมเปิดเวทีสด {g}แอบออกไปเต้นหน้าเวทีจนวงเรียกขึ้นไปฟ้อนด้วย",fx:"tired"},
   {t:"โรงแรมแอร์เสีย ทุกคนเอาฟูกมานอนเรียงกันหน้าพัดลมตัวเดียว {g}พูดละเมอเรื่องส้มตำทั้งคืน",fx:"tired"},
   {t:"ป้าเจ้าของโรงแรมยกปลาร้าบองมาให้หนึ่งกระปุก บอกว่า \"กินแล้วต่อยแรง\"",fx:"morale"},
   {t:"จิ้งจกตกจากเพดานลงชามข้าวเหนียวของ{g} {g}ตกใจจนเตะโต๊ะพลิก แต่ข้าวเหนียวไม่หก",fx:"exp"},
   {t:"มีงานบวชข้างโรงแรม ทุกคนโดนชวนไปกินข้าวงานบวชจนอิ่มแปล้",fx:"morale"},
   {t:"{g}ไปร้องคาราโอเกะที่ล็อบบี้ แล้วได้คะแนนเต็มร้อยจากเครื่อง เจ้าของร้านให้เบียร์ฟรี… {g}ขอเป็นน้ำแดงแทน",fx:"none"}],
 central:[{t:"ลิงปีนเข้าทางหน้าต่างห้อง{g}กลางดึก ขโมยกล้วยไปหนึ่งหวีแล้วทิ้งเปลือกไว้บนหมอน",fx:"none"},
   {t:"รถขายไอศกรีมกะทิเปิดเพลงวนหน้าโรงแรมทั้งคืน {g}ออกไปซื้อทุกรอบที่มันผ่าน",fx:"tired"},
   {t:"น้ำท่วมซอยหน้าโรงแรมหลังฝนตกหนัก ทุกคนลุยน้ำกลับห้อง {g}บอกว่าเหมือนซ้อมวิ่งในน้ำ",fx:"exp"},
   {t:"เจ้าของโรงแรมเคยเป็นนักมวยเก่า เล่าเรื่องสมัยชกที่ราชดำเนินให้ฟังจนดึก",fx:"exp"},
   {t:"ร้านข้าวต้มโต้รุ่งหน้าโรงแรมจำค่ายศิริชัยได้ ลดราคาให้ครึ่งหนึ่ง",fx:"morale"},
   {t:"{g}ลืมกุญแจห้องไว้ข้างใน ต้องปีนระเบียงเข้าห้อง ทุกคนยืนเชียร์อยู่ข้างล่าง",fx:"none"}],
 south:[{t:"ฝนตกหนักทั้งคืน หลังคาโรงแรมรั่วตรงเตียง{g}พอดี {g}นอนกางร่มจนเช้า",fx:"tired"},
   {t:"ร้านโรตีหน้าโรงแรมเปิดถึงตีสอง {g}สั่งโรตีกล้วยไปหกจาน บอกว่าเป็นอาหารนักกีฬา",fx:"morale"},
   {t:"ปูลมวิ่งเข้าห้องจากชายหาด {g}ไล่จับจนหมดแรง ปูหนีไปได้",fx:"exp"},
   {t:"ลุงชาวประมงเห็นป้ายค่ายมวยบนรถ เอาปลาหมึกย่างมาให้ทั้งค่ายฟรี",fx:"morale"},
   {t:"ไฟดับทั้งเมือง ทุกคนเอาไฟฉายมานั่งเล่าเรื่องผีกันที่ระเบียง {g}กลัวจนไม่ยอมไปห้องน้ำคนเดียว",fx:"none"},
   {t:"{g}ลองสั่งข้าวเป็นภาษาใต้ แม่ค้าตอบมายาวมากจน{g}ได้ข้าวมาสามจาน",fx:"none"}]};
const RG_ODD_FX={tired:["ทุกคนนอนน้อย · ความล้า +4",G=>{for(const f of roadRiders(G))f.fatigue=Math.min(100,(f.fatigue||0)+4);}],exp:["ได้ซ้อมโดยไม่ตั้งใจ · ประสบการณ์ +3",G=>{for(const f of roadRiders(G))f.exp=(f.exp||0)+3;}],
  morale:["ทั้งค่ายอารมณ์ดี · กำลังใจ +3",G=>{for(const f of roadRiders(G))f.morale=Math.min(100,(f.morale||0)+3);}],none:[null,()=>{}]};
const RG_CID={north:"baibua",isan:"tabtim",central:"alicia",south:"chaba"};
const RG_CID0={...RG_CID}; /* v1.91.30: the four first champions — fixed, even when a later edition crowns someone new */
const rgIn=(G,id)=>!!(G.F[id]&&G.F[id].camp==="player");
/* v1.91.78 (Man): on a trip, only the girls who actually rode along can be in the scene */
const rgInT=(G,id)=>rgIn(G,id)&&(()=>{const P=G.region&&G.region.trip&&G.region.trip.party;return !P||P.includes(id);})();
const RG_PAIR={uttaradit:"kati",buriram:"ploy",surat:"mali",suphan:"rin"};
const rgIf=(ok,steps)=>ok?steps:[];
function rgWarn5(G,n,now){const me=G.player&&G.player.name||"ผู้จัดการ";return now?[
  {n:"coach",t:`${me} มานี่หน่อย ไฟต์ใต้ดินของนาคาเป็นห้าต่อห้า ค่ายเรามีคนพร้อมชกแค่ ${n} คน`},
  {n:"coach",t:"ครูโทรถามคุณเกริกแล้ว ถ้าค่ายไหนมีคนไม่ครบห้า กติกาให้คนหนึ่งขึ้นชกได้สองนัดในคืนเดียว"},
  {n:"coach",t:"แต่สองนัดติดในคืนเดียวมันหนัก เลือกให้ดีว่าใครจะชกซ้ำ"},
  {n:"coach",t:"ถ้ายังมีเวลา หาคนมาเสริมทีมก่อนก็ได้ …ห้าคนยังไงก็ดีกว่า"}]:[
  {n:"coach",t:`${me} ครูได้ข่าวมาว่าศึกสี่ภาคครั้งนี้จะปิดท้ายด้วยไฟต์ห้าต่อห้าของนาคา`},
  {n:"coach",t:`ตอนนี้ค่ายเรามีนักมวยแค่ ${n} คน ถ้าจะไปถึงตรงนั้น หาคนมาเพิ่มไว้ก่อนดีกว่า`},
  {n:"coach",t:"คู่แข่งเก่า หรือแชมป์ภาคที่สนิทกับค่ายเรา ถ้าใจตรงกัน เขาอาจอยากย้ายมาอยู่ด้วยนะ"}];}
function rgGala(G){if(typeof vidWarm==="function")vidWarm("regional_open");const top=rgTopGirl(G),fah=rgIn(G,"fah"),ploy=rgIn(G,"ploy"),R=G.region,meet=(id,v)=>G2=>rgMeet(G2,id,v);return [
 {n:"nar",bg:"gala",t:"รถของค่ายจอดหน้าโรงแรมกลางกรุงเทพฯ ป้ายนาคาเอเนอร์จี้ดริงค์สูงเท่าตึกสามชั้น พญานาคสีเขียวทองขดตัวชูคออยู่กลางป้าย"},
 {n:"nar",t:"มาสคอตพญานาคตัวเท่าคนยืนโบกมืออยู่หน้าประตู ทุกครั้งที่มีแขกเดินผ่าน มันจะชกลมให้ดูสองที"},
 {n:"coach",t:"ครูใส่สูทครั้งล่าสุดตอนงานบวชหลานชาย… คอเสื้อมันรัดชะมัด"},
 ...rgIf(fah,[{n:"fah",f:"flustered",l:"casual",t:"ไหนบอกว่างานเลี้ยงไง! ทำไมทุกคนแต่งตัวเหมือนไปงานแต่งงาน ฟ้าใส่ชุดวอร์มมานะ!"}]),
 ...rgIf(fah&&rgIn(G,"kati"),[{n:"kati",f:"happy",l:"casual",t:"หนูบอกแล้วนะคะว่าบัตรเชิญเขียนว่า \"แต่งกายสุภาพ\"… ฟ้าตอบว่า \"ชุดวอร์มก็สุภาพ\""}]),
 {n:"nar",show:[],t:"ไฟในห้องบอลรูมหรี่ลง เสียงกลองยาวรัวขึ้น พิธีกรเดินออกมากลางเวที"},
 {n:"npc",who:"พิธีกร",t:"ขอต้อนรับทุกท่านสู่ศึกชิงเจ้าสี่ภาค ครั้งแรกของประเทศไทย! ขอเชิญประธานนาคาเอเนอร์จี้ดริงค์ อดีตความหวังเหรียญโอลิมปิกของชาติ… คุณเกริกครับ!"},
 {n:"nar",show:[{id:"npc:krerk"}],t:"ชายในสูทเขียวเข้มปักลายนาคสีทองเดินขึ้นเวที ยิ้มกว้าง แล้วยกมือห้ามเสียงปรบมือเบา ๆ"},
 {n:"npc",who:"คุณเกริก",t:"เรื่องโอลิมปิกมันนานมาแล้วครับ วันนี้เป็นวันของน้อง ๆ นักมวย ไม่ใช่ของคนแก่ที่ชกไม่ได้แล้ว"},
 {n:"npc",who:"คุณเกริก",t:"กติกาง่าย ๆ ครับ ภาคละสี่จังหวัด เก็บเข็มขัดแชมป์ประจำจังหวัดให้ครบสี่เส้น แล้วจะได้สิทธิ์ท้าแชมป์ประจำภาค ชกสามนัด ชนะสองได้ถ้วย"},
 {n:"npc",who:"คุณเกริก",t:"ค่าเดินทางตอนเก็บเข็มขัด ค่ายจ่ายกันเองนะครับ ส่วนศึกชิงถ้วย นาคาเอเนอร์จี้ออกให้หมด… ดื่มนาคา ชกไม่มีหมด!"},
 {n:"nar",show:[],t:"เสียงหัวเราะดังทั่วห้อง สปอตไลต์สี่ดวงส่องลงมาบนเวที พิธีกรอ่านชื่อแชมป์ประจำภาคทีละคน"},
 {vid:"regional_open"}, /* v1.91.429 (Man): 10-second anime opening of the four champions, like Kati's first-meeting clip */
 {n:"npc",who:"พิธีกร",show:[{id:"baibua",l:"casual"}],t:"แชมป์ภาคเหนือ ดอกบัวซ่อนหนามแห่งล้านนา… ใบบัว!"},
 {n:"baibua",f:"happy",l:"casual",t:"สวัสดีเจ้า… หนูใบบัว มาจากค่ายบัวท่าเสา เชียงใหม่เจ้า"},
 {n:"nar",t:"เสียงเบาจนพิธีกรต้องยื่นไมค์เข้าไปใกล้ ๆ ใบบัวยิ้มหวาน"},
 {n:"baibua",f:"happy",l:"casual",t:"ศอกของหนูบ่ได้แรงหยังหรอกเจ้า… แค่คู่ชกมักจะลุกบ่ขึ้นเท่านั้นเอง"},
 {n:"npc",who:"พิธีกร",show:[{id:"tabtim",l:"casual"}],t:"แชมป์ภาคอีสาน ทับทิมเอกแดนอีสาน… ทับทิม!"},
 {n:"tabtim",f:"happy",l:"casual",t:"สวัสดีพี่น้องทั้งห้องเด้อ! แอร์เย็นคักแท้ หนาวกว่าโคราชหน้าหนาวอีก ฮ่า ๆ ๆ"},
 {n:"nar",t:"ทับทิมหัวเราะลั่นจนทั้งห้องหัวเราะตาม แต่ระหว่างนั้นเธอแอบก้าวยาว ๆ วัดความกว้างของเวทีไปด้วย"},
 {n:"npc",who:"พิธีกร",show:[{id:"alicia",l:"casual"}],t:"แชมป์ภาคกลาง เจ้าหญิงมวยไทย… อลิเซีย!"},
 {n:"nar",t:"แฟลชกล้องรัวจนห้องสว่างวาบ อลิเซียหันยิ้มให้กล้องทีละตัวแบบไม่พลาดสักตัว"},
 {n:"alicia",f:"happy",l:"casual",t:"ขอบคุณค่ะ Thank you, everyone. ปีนี้ฉันไม่ได้มาถ่ายรูปนะคะ ฉันมาเพื่อชนะ"},
 {n:"npc",who:"พิธีกร",show:[{id:"chaba",l:"casual"}],t:"และแชมป์ภาคใต้ หมัดใต้ฝุ่น… ชบา!"},
 {n:"chaba",f:"happy",l:"casual",t:"…มาชก ไม่ได้มาแหลง"},
 {n:"nar",t:"ห้องเงียบไปสามวินาที แล้วพิธีกรก็รีบชวนทุกคนปรบมือ"},
 {n:"nar",t:"พอพิธีเปิดจบ แชมป์ทั้งสี่เดินลงจากเวที แล้วตรงมาที่โต๊ะของค่ายศิริชัย",choice:[
   {t:"ทักใบบัวก่อน",fx:meet("baibua",1),then:[{n:"baibua",f:"flustered",l:"casual",t:"ผู้จัดการค่ายศิริชัยตัวจริงเลย… ค่ายเล็กเหมือนค่ายพ่อหนู แต่มาถึงงานนี้ได้ หนูอยากรู้มานานแล้วเจ้าว่าทำได้จะได"}]},
   {t:"ทักทับทิมก่อน",fx:meet("tabtim",1),then:[{n:"tabtim",f:"happy",l:"casual",t:"พี่ผู้จัดการ! ทับทิมจำหน้าได้ ไลฟ์ค่ายพี่สนุกมากเลย"}]},
   {t:"ทักอลิเซียก่อน",fx:meet("alicia",1),then:[{n:"alicia",f:"happy",l:"casual",t:"Oh ค่ายที่ใคร ๆ ก็พูดถึง ตัวจริงดูธรรมดากว่าในคลิปนะคะ …ฉันชมนะ"}]},
   {t:"ทักชบาก่อน",fx:meet("chaba",1),then:[{n:"chaba",f:"happy",l:"casual",t:"…ชบา"},{n:"nar",t:"ชบาพยักหน้าครั้งเดียว แต่ยืนอยู่ตรงนั้นนานกว่าที่จำเป็น"}]}]},
 ...rgIf(rgIn(G,"kati"),[{n:"baibua",with:"kati",f:"happy",l:"casual",t:"กะทิใช่ไหม ท่าเสาเหมือนกัน… หนูได้ยินชื่อมาตั้งนานแล้ว"},{n:"kati",f:"flustered",l:"casual",t:"ห-หนูก็ได้ยินชื่อใบบัวค่ะ! ศอกบัวบานกลับหลังที่ลือกันนั่น…"}]),
 ...rgIf(ploy,[{n:"tabtim",with:"ploy",f:"happy",l:"casual",t:"อ้อ! นี่เองพลอยหมัดโคราช ลูกหลานบ้านเราที่ไปดังค่ายเชียงใหม่ ทับทิมอยากลองโดนสักหมัด"},{n:"ploy",f:"happy",l:"casual",t:"…อยากลองก็ขึ้นเวทีมาสิ"}]),
 ...rgIf(rgIn(G,"rin"),[{n:"alicia",with:"rin",f:"happy",l:"casual",t:"เธอคือคนที่อ่านสัญญาสิบสี่หน้าก่อนเซ็นใช่ไหม? คลิปนั้นยอดวิวเยอะกว่าคลิปไฟต์ฉันอีกนะ"},{n:"rin",f:"happy",l:"casual",t:"ก็ต้องอ่านสิคะ ตัวหนังสือเล็ก ๆ ท้ายสัญญามักเป็นส่วนที่แพงที่สุด"}]),
 ...rgIf(rgIn(G,"mali"),[{n:"mali",with:"chaba",f:"surprised",l:"casual",t:"พี่ชบา!! พี่ชบาใช่ไหมคะ! มะลิเองไง มะลิตัวเล็กที่ไชยา!"},{n:"chaba",f:"happy",l:"casual",t:"…จำผิดคนแล้ว"},
   {n:"nar",t:"ชบาหันหลังเดินไป แต่มะลิทันเห็นว่าหูของเธอแดงไปถึงต้นคอ"},{n:"mali",f:"sad",l:"casual",t:"…ไม่ผิดคนหรอก มะลิจำได้"}]),
 {n:"nar",show:[{id:"alicia",l:"casual"},{id:"npc:krit"}],t:"ก่อนแชมป์ทั้งสี่จะเดินกลับโต๊ะ ผู้ชายในสูทสีเบจเดินเข้ามากระซิบข้างหูอลิเซีย แล้วยื่นมือถือให้ดู"},
 {n:"alicia",f:"pout",l:"casual",t:"…ขอตัวก่อนนะคะ"},
 {n:"nar",show:[],t:"อลิเซียมองมาที่ผู้จัดการแวบเดียว สายตาเย็นลงกว่าเมื่อครู่ แล้วเดินออกจากห้องไปกับผู้ชายคนนั้น"},
 ...rgIf(fah,[{n:"fah",f:"pout",l:"casual",t:"เดี๋ยวนะ! ใบบัวมีกะทิ ทับทิมมีพี่พลอย อลิเซียมีพี่ริน ชบามีมะลิ… แล้วฟ้าล่ะ! ทำไมฟ้าไม่มีพี่น้องร่วมสายเลยสักคน!"},
   {n:"coach",t:"สายของฟ้ายังไม่มีชื่อ ก็ตั้งชื่อเองสิ"}]),
 ...(top?[{n:top.id,f:"pout",l:"casual",t:rgJeal(top.id,"แชมป์ทั้งสี่")}]:[]),
 {n:"npc",who:"พิธีกร",img:"gala_mc_hype",show:[],t:"และอีกหนึ่งข่าวใหญ่! นาคาเอเนอร์จี้ขอแนะนำค่ายรับเชิญพิเศษ ที่จะร่วมชกในทุกภาค… ค่ายเวกเตอร์ กรุงเทพฯ!"},
 {n:"nar",t:ploy?"ไพลินเดินขึ้นเวทีในชุดสูทม่วงดำ สายตากวาดไปทั่วห้อง แล้วหยุดอยู่ที่พลอยนานกว่าคนอื่น":"ไพลินเดินขึ้นเวทีในชุดสูทม่วงดำ สายตากวาดไปทั่วห้อง แล้วหยุดอยู่ที่โต๊ะค่ายศิริชัย"},
 {n:"pailin",f:"happy",t:"ข้อมูลของทุกค่ายในห้องนี้อยู่ในแท็บเล็ตของฉันหมดแล้วค่ะ …ขอให้สนุกกับการเดินทางนะคะ"},
 {n:"nar",show:[{id:"pailin"},{id:"npc:krerk"}],t:"คุณเกริกเดินเข้าไปจับมือไพลิน ตบไหล่เบา ๆ สองที ท่าทางเหมือนคนที่รู้จักกันมานานกว่าที่ใครในห้องรู้"},
 {n:"nar",show:[],t:"ช่างภาพเรียกทุกค่ายขึ้นถ่ายรูปหมู่หน้าป้ายพญานาค"},
 {fx:G2=>{for(const r of RG_ORDER)rgTouch(G2,RG_CID[r]);}},{n:"coach",t:"เอาล่ะ กลับไปซ้อมกัน เข็มขัดสิบหกเส้นไม่ได้มาเพราะใส่สูทหล่อหรอก"}];}
/* the week after the first cup: the green-gold contract */
const RG_C1_CALL={
 north:["ผู้จัดการได้ซองเขียวเหมือนกันใช่ไหมเจ้า… ข้อสิบสี่จุดสาม หนูก็สะดุดตรงนั้นเหมือนกัน","เวกเตอร์เคยส่งสัญญาชวนหนูไปซ้อมที่กรุงเทพฯ ตอนต้นปี ก็มีข้อแบบนี้ ตัวหนังสือเหมือนกันเปี๊ยบเลยเจ้า"],
 isan:["พี่ผู้จัดการ ได้ซองเขียวเหมือนกันไหม! ทับทิมอ่านไม่จบหรอก แต่น้องชายที่กำลังจะสอบนิติฯ บอกว่าข้อสิบสี่มันแปลก ๆ","แล้วรู้ไหม เวกเตอร์เคยส่งสัญญามาให้ทับทิมตอนต้นปี ข้อเดียวกันเป๊ะเลยเด้อ"],
 central:["ซองเขียวทองมาถึงหรือยังคะ? คุณกฤตเคยบอกให้ฉันเซ็นของแบบนี้โดยไม่ต้องอ่าน แต่ฉันอ่านข้อ 14.3 แล้ว…","ฉันคุ้นประโยคนั้น เวกเตอร์ส่งข้อเสนอมาให้ฉันก่อนทัวร์ ใช้คำเดียวกันทุกตัวอักษรเลยค่ะ"],
 south:["…ซองเขียวมาแล้วใช่ไหม","เวกเตอร์ส่งสัญญามาให้ก่อนทัวร์ ข้อเดียวกัน คำเดียวกัน …ไม่ใช่เรื่องบังเอิญ"]};
function rgCup1(G,r){const cid=RG_CID[r],rin=rgIn(G,"rin"),R=G.region,L=RG_C1_CALL[r];return [
 {n:"nar",bg:"camp",t:"จดหมายปิดผนึกสีเขียวทองมาถึงค่าย ตราพญานาคประทับครั่งไว้กลางซอง"},
 {n:"nar",t:"\"สัญญาเจ้าของถ้วย ศึกชิงเจ้าสี่ภาค\" นาคาเอเนอร์จี้ขอให้ค่ายที่ได้ถ้วยเซ็นรับสิทธิ์ร่วมงานโปรโมต แนบสำเนาเช็คค่าตัวมาให้ดูก่อน ฿30,000"},
 {n:"coach",t:"สามหมื่นแค่ถ่ายโฆษณาเนี่ยนะ? เซ็นเลยสิ… ว่าแต่ตัวหนังสือมันเล็กชะมัด"},
 ...(rin?[{n:"rin",f:"happy",l:"casual",t:"เดี๋ยวก่อนค่ะ ขอสิบห้านาที"},
   {n:"nar",t:"สิบห้านาทีกลายเป็นหนึ่งชั่วโมง รินอ่านครบทั้งยี่สิบสองหน้า ขีดปากกาแดงไปเจ็ดจุด"},
   {n:"rin",f:"sad",l:"casual",t:"หน้า 19 ข้อ 14.3 ค่ะ \"ข้อมูลการชก ภาพ และเสียงของนักมวยในสังกัด ให้ตกเป็นสิทธิ์ของบริษัทและบริษัทในเครือ โดยไม่มีกำหนดเวลา\""},
   {n:"rin",f:"sad",l:"casual",t:"ไม่มีกำหนดเวลา แปลว่าตลอดไปค่ะ แล้วก็ไม่ได้เขียนไว้เลยว่า \"บริษัทในเครือ\" คือใคร"},
   {n:"rin",f:"happy",l:"casual",t:"สามหมื่นแลกข้อมูลทุกไฟต์ของทุกคนในค่ายไปตลอดชีวิต… หารต่อไฟต์แล้วถูกกว่าค่ากาแฟอีกค่ะ"}]
  :[{n:"coach",t:"…เดี๋ยวนะ หน้า 19 ข้อ 14.3 \"ข้อมูลการชก ภาพ และเสียงของนักมวยในสังกัด ให้ตกเป็นสิทธิ์ของบริษัทและบริษัทในเครือ โดยไม่มีกำหนดเวลา\""},
   {n:"coach",t:"ไม่มีกำหนดเวลา… ครูอ่านหนังสือไม่เก่ง แต่คำนี้ครูรู้ว่าแปลว่าตลอดไป"}]),
 {n:"nar",t:`คืนนั้นโทรศัพท์ของค่ายดังขึ้น ปลายสายคือ${RG[r].champ}`},
 {n:cid,f:"sad",l:"casual",t:L[0]},{n:cid,f:"sad",l:"casual",t:L[1]},
 rin?{n:"rin",f:"sad",l:"casual",t:"สัญญาของเวกเตอร์กับของผู้จัดงาน ร่างมาจากคนคนเดียวกันค่ะ"}:{n:"coach",t:"สัญญาของเวกเตอร์กับของผู้จัดงานหน้าตาเหมือนกันเปี๊ยบ… ครูไม่ชอบกลิ่นมันเลย"},
 {n:"nar",t:"ซองเขียวทองวางอยู่บนโต๊ะทำงาน จะเอายังไงกับมันดี",choice:[
   {t:"ส่งกลับไป ขีดฆ่าข้อ 14.3 ทิ้ง",fx:()=>{R.c1="edit";},then:[
     rin?{n:"rin",f:"happy",l:"casual",t:"เดี๋ยวฉันเขียนหมายเหตุแนบไปให้ค่ะ สุภาพ แต่ชัดเจน"}:{n:"coach",t:"เอาปากกาแดงมา ครูขีดเอง"},
     {n:"nar",t:"สามวันต่อมา นาคาเอเนอร์จี้โทรมาขอบคุณ น้ำเสียงยังยิ้มเหมือนเดิม แต่ไม่มีใครพูดถึงเช็คอีกเลย"}]},
   {t:"เก็บไว้ก่อน ยังไม่เซ็นอะไรทั้งนั้น",fx:()=>{R.c1="hold";},then:[
     {n:"coach",t:"ดีแล้ว ของฟรีไม่มีในโลก ยิ่งของที่มีคนยิ้มให้ตลอดเวลายิ่งไม่ฟรี"}]}]},
 {n:"nar",t:"ซองเขียวทองถูกเก็บไว้ในลิ้นชักห้องทำงาน ข้าง ๆ สัญญาเงินกู้ของเสี่ยหมวกทองฉบับเก่า"}];}
/* v1.90 round 6: the North in full — the first arrival, the Tha Sao shrine at Uttaradit (Kati's story), a richer visit, the letter after the cup and Baibua's chats.
   คำเมือง lines are drafts for Man to check. The other regions follow in rounds 7–9 (same hooks). */
const RG_ARRIVE={
 north:(G,D)=>{const top=rgTopGirl(G),kati=rgInT(G,"kati"),me=G.F[(G.region.trip||{}).fid];return [
  {n:"nar",bg:"gas_station",t:`รถของค่ายแวะเติมน้ำมันที่ปั๊มสุดท้ายก่อนเข้า${D.name} หมอกยังลอยต่ำอยู่เหนือภูเขา`},
  {n:"nar",t:"หน้าร้านกาแฟมีมอเตอร์ไซค์คันเก่าจอดรออยู่ ผู้หญิงผมชมพูยืนกอดตะกร้าหวายใบใหญ่ไว้แน่น"},
  {n:"baibua",f:"happy",l:"casual",t:"มาฮอดแล้วเจ้า! หนูได้ข่าวว่าค่ายศิริชัยจะมาเก็บเข็มขัดภาคเหนือ ก่เลยขี่รถมาดักรอเจ้า"},
  {n:"baibua",f:"happy",l:"casual",t:"ข้าวต้มมัด หนูห่อเองตั้งแต่ตีสี่ มีพอให้ทุกคนนะ"},
  {n:"nar",t:"ทุกคนได้ข้าวต้มมัดคนละห่อ มัดตอกเรียบร้อยเหมือนกันหมด ยกเว้นห่อของผู้จัดการที่ผูกตอกเป็นโบเล็ก ๆ",choice:[
    {t:"ถามว่าทำไมห่อนี้มีโบ",fx:G2=>rgMeet(G2,"baibua",2),then:[{n:"baibua",f:"flustered",l:"casual",t:"บ่… บ่มีหยังเจ้า! มือมันผูกไปเองเจ้า… กิ๋นเถอะเจ้า ลำขนาดเลย"}]},
    {t:"ชมว่าห่อนี้สวยกว่าทุกห่อ",fx:G2=>rgMeet(G2,"baibua",2),then:[{n:"baibua",f:"flustered",l:"casual",t:"ผู้จัดการตาไวจัง… ห่อนั้นหนูตั้งใจที่สุด"}]},
    {t:"ขอบคุณแล้วนั่งกินเงียบ ๆ",fx:G2=>rgMeet(G2,"baibua",1),then:[{n:"baibua",f:"happy",l:"casual",t:"อร่อยไหม? …อร่อยก็ดีแล้ว"}]}]},
  {n:"baibua",f:"sad",l:"casual",t:"แล้วก็… ขอโทษเรื่องวันงานเปิดตัวนะ หนูพูดเสียงเบาไป พิธีกรต้องเอาไมค์มาจ่อปากเลย"},
  ...rgIf(kati,[{n:"kati",with:"baibua",f:"happy",l:"casual",t:"ไม่เป็นไรเลยค่ะใบบัว! เรื่องศอกนี่คนทั้งห้องได้ยินชัดแจ๋วเลย"},{n:"baibua",f:"flustered",l:"casual",t:"…อันนั้นหนูตั้งใจพูดดังแล้วนะ"}]),
  {n:"baibua",f:"happy",l:"casual",t:`แชมป์ประจำ${D.name}คนนี้หนูเคยชกด้วย เขาออกตัวไว ยกแรกระวังหน่อยนะ พอยกสามเขาจะเริ่มหมดแรง`},
  {fx:G2=>{if(me)me.morale=Math.min(100,(me.morale||0)+3);}},
  {n:"nar",t:me?`${me.name}จดคำแนะนำของใบบัวไว้ในมือถือ · กำลังใจ +3`:"ทุกคนจดคำแนะนำของใบบัวไว้"},
  ...(top&&top.id!=="kati"?[{n:top.id,f:"pout",l:"casual",t:rgJeal(top.id,"ใบบัว")}]:[]),
  {n:"coach",t:"ข้าวต้มมัดอร่อยกว่าร้านหน้าค่ายอีก… อย่าไปบอกป้าแดงนะ"},
  {n:"nar",t:"ใบบัวโบกมือส่งรถออกจากปั๊ม แล้วขี่มอเตอร์ไซค์ตามมาห่าง ๆ จนถึงสนามมวย"}];}};
/* a scene on the first night of a particular trip */
const RG_TRIPX={
 uttaradit:{bg:"tasao_shrine",steps:G=>{const kati=rgInT(G,"kati");return [
  {n:"nar",t:"ก่อนกลับที่พัก ใบบัวพาทั้งค่ายแวะศาลครูมวยท่าเสา ศาลไม้เก่าใต้ต้นโพธิ์ มีนวมเก่าคู่หนึ่งแขวนอยู่ข้างหิ้ง"},
  {n:"baibua",f:"happy",l:"casual",t:"ตรงนี้เป็นบ้านเกิดของมวยท่าเสา พ่อหนูพามากราบครูทุกปี ก่อนพ่อจะเจ็บเข่า"},
  ...(kati?[
   {n:"nar",t:"กะทิยืนนิ่งอยู่หน้าศาลนานกว่าทุกคน แล้วค่อย ๆ ถอยออกมานั่งที่ขั้นบันได"},
   {n:"kati",f:"sad",l:"casual",t:"…หนูไม่แน่ใจว่าหนูมีสิทธิ์กราบตรงนี้ไหมคะ"},
   {n:"kati",f:"sad",l:"casual",t:"ท่าเสาของหนูเป็นครูพักลักจำค่ะ ปู่ชัยแอบดูครูท่าเสาชกตามงานวัด จำมาแล้วสอนหนู ไม่เคยมีใครครอบครูให้ปู่เลยสักครั้ง"},
   {n:"kati",f:"sad",l:"casual",t:"ใบบัวเป็นท่าเสาสายตรง ตั้งแต่พ่อของเธอ… ส่วนหนู หนูแค่ลอกท่าเขามา",choice:[
     {t:"\"ปู่ชัยดูจนจำได้ทุกท่า นั่นก็คือรักมวยท่าเสาแล้ว\"",fx:G2=>add(G2,"kati","bond",2),then:[{n:"kati",f:"sad",l:"casual",t:"…ตอนเด็ก ๆ หนูแอบรำตามหลังค่ายทุกเย็น ผิดบ้างถูกบ้าง แต่ไม่เคยหยุดเลยค่ะ"}]},
     {t:"\"ลองถามใบบัวดูสิ\"",fx:G2=>rgMeet(G2,"baibua",1),then:[{n:"baibua",with:"kati",f:"happy",l:"casual",t:"ถามหนูได้เลย"}]}]},
   {n:"baibua",with:"kati",f:"sad",l:"casual",t:"กะทิ… รู้ไหม หนูอิจฉากะทินะ"},
   {n:"kati",f:"surprised",l:"casual",t:"อิจฉาหนูเหรอคะ?!"},
   {n:"baibua",f:"sad",l:"casual",t:"หนูได้ท่ามาจากพ่อก็จริง แต่ทุกวันนี้หนูแบกค่ายคนเดียว ซ้อมคนเดียว กินข้าวกับพ่อสองคน… ไม่มีใครช่วยเลย"},
   {n:"baibua",f:"happy",l:"casual",t:"กะทิมีครูแดง มีผู้จัดการ มีเพื่อนทั้งค่ายคอยดู ท่าเสาของกะทิไม่ได้มาจากครูคนเดียว มันมาจากคนทั้งค่าย"},
   {n:"baibua",f:"happy",l:"casual",t:"มวยไม่ได้อยู่ในสายเลือดหรอก มันอยู่ในคนที่ยังชกมันอยู่… มากราบครูด้วยกันนะ"},
   {n:"nar",t:"กะทิกับใบบัวคุกเข่าลงหน้าศาลพร้อมกัน กราบสามครั้ง ลมพัดนวมเก่าข้างหิ้งแกว่งเบา ๆ"},
   {n:"kati",with:"baibua",f:"happy",l:"casual",t:"…ใบบัวคะ ปีหน้ามากราบครูด้วยกันอีกนะคะ"},
   {n:"baibua",f:"happy",l:"casual",t:"สัญญา"},
   {fx:G2=>{add(G2,"kati","bond",2);const k=G2.F.kati;if(k)k.morale=Math.min(100,(k.morale||0)+5);rgMeet(G2,"baibua",2);G2.flags.tasaoShrine=1;}},
   {n:"nar",t:"กะทิ กำลังใจ +5 · กะทิกับใบบัวสนิทกันขึ้น"}]
  :[{n:"baibua",f:"sad",l:"casual",t:"ปีนี้หนูมาคนเดียว… ขอบคุณที่มาเป็นเพื่อนนะ"},
   {n:"nar",t:"ผู้จัดการพนมมือไหว้ศาลครูตามใบบัว ลมพัดนวมเก่าข้างหิ้งแกว่งเบา ๆ",fx:G2=>rgMeet(G2,"baibua",1)},
   {fx:G2=>rgMeet(G2,"baibua",1)}])];}}};
/* the week after the cup: her answer (v1.91.119: to the Jin Long resort, was Vector), in a letter */
const RG_POST={
 north:"เรียน ผู้จัดการค่ายศิริชัยเจ้า\n\nหนูตอบรีสอร์ทจินหลงไปแล้วเจ้า ว่าที่ดินบัวท่าเสาบ่ขาย ทั้งค่าย ทั้งสปา ทั้งสระบัวของแม่\n\nพ่อถามว่าเอาความกล้ามาจากไหน หนูตอบว่า \"ใครมาข่มก็บ่ต้องกลัว ดูค่ายศิริชัยสิเจ้า\" พ่อหัวเราะครั้งแรกในรอบสองปีเลยเจ้า\n\nถ้วยอยู่กับค่ายศิริชัยแล้ว แต่ใจของมวยท่าเสายังอยู่ที่เชียงใหม่เน้อ ว่าง ๆ ขึ้นมาแอ่วหาหนูกับพ่อเจ้า\n\n— ใบบัว"};
/* champion chats: open after her first visit to the camp (or the cup); a reply moves her bond a little and counts as contact */
const RG_CHAT={
 baibua:[
  {id:"bb_mist",x:[
   ["เช้านี้หมอกลงหนามากเลยเจ้า ผู้จัดการตื่นแล้วหรือยัง",[["ตื่นแล้ว กำลังจะไปดูเด็ก ๆ ซ้อม",1,"ขยันจังเลย หนูก็กำลังจะไปซ้อมเหมือนกันเจ้า"],["ยังเลย นี่พิมพ์ทั้งที่หลับตาอยู่",2,"ฮิ ๆ หลับตาก็พิมพ์ถูกทุกตัวเลย เก่งจริง ๆ เจ้า"],["หมอกแบบนี้ขับรถระวังด้วยนะ",2,"…หนูจะระวังเจ้า ขอบคุณที่เป็นห่วงนะ"]]],
   ["พ่อให้หนูถามว่า ค่ายศิริชัยเปิดมากี่ปีแล้วเจ้า",[["ตั้งแต่รุ่นปู่ชัย สี่สิบกว่าปีแล้ว",1,"โอ้ พ่อบอกว่าเก่ากว่าค่ายบัวท่าเสาอีกเจ้า"],["เดี๋ยวพาไปดูรูปเก่าในค่ายนะ",2,"จริงเหรอเจ้า! หนูจะรอนะ"],["ถามทำไมเหรอ",0,"ไม่มีอะไรเจ้า พ่อแค่อยากรู้"]]],
   ["หนูต้องไปซ้อมแล้วเจ้า… คุยกันแค่นี้ก่อนนะ",[["ไปเถอะ ซ้อมเสร็จค่อยคุยต่อ",2,"เจ้า! ซ้อมเสร็จหนูทักไปเลยนะ"],["อย่าหักโหมนะ",1,"เจ้า หนูจะยืดเส้นก่อนทุกครั้ง"],["โอเค",0,"เจ้า"]]]]},
  {id:"bb_dad",x:[
   ["วันนี้พ่อลุกเดินรอบค่ายได้สองรอบเจ้า! หมอบอกว่าเข่าดีขึ้นแล้ว",[["ดีใจด้วยนะ!",1,"ขอบคุณเจ้า หนูดีใจจนน้ำตาไหลเลย"],["ฝากบอกพ่อว่าทั้งค่ายศิริชัยเชียร์อยู่",2,"หนูบอกแล้วเจ้า พ่อยิ้มแล้วบอกว่าค่ายนั้นใจดีจริง ๆ"],["อย่าให้พ่อหักโหมนะ",1,"เจ้า หนูคอยเดินตามอยู่ข้าง ๆ ตลอดเลย"]]],
   ["พ่ออยากให้หนูกลับไปเรียนต่อ ไม่อยากให้ชกมวยแล้ว… ผู้จัดการคิดว่ายังไงเจ้า",[["ถามใจตัวเองก่อนว่าอยากทำอะไร",2,"…ใจหนูอยากชกเจ้า หนูรู้อยู่แล้ว แค่อยากได้ยินคนพูด"],["เรียนไปด้วยชกไปด้วยก็ได้นะ",1,"ทำได้จริง ๆ เหรอเจ้า… หนูจะลองคิดดูนะ"],["พ่อพูดถูกนะ",0,"…เจ้า หนูจะลองคิดดู"]]],
   ["ขอบคุณที่ฟังนะเจ้า หนูไม่ค่อยมีใครให้เล่าเรื่องนี้",[["เล่าได้ทุกเรื่องเลย",2,"…หนูจะเล่าบ่อย ๆ เลยนะ ห้ามรำคาญ"],["ยินดีเสมอ",1,"เจ้า ขอบคุณเจ้า"],["ไม่เป็นไร",0,"เจ้า"]]]]},
  {id:"bb_food",x:[
   ["หนูทำแกงฮังเลหม้อใหญ่เจ้า กินกับพ่อสองคนไม่หมด",[["ส่งมาค่ายบ้างสิ",2,"ได้เจ้า! เดี๋ยวหนูส่งไปรษณีย์… แกงส่งไปรษณีย์ได้ไหมนะ"],["น่ากินจัง",1,"อร่อยมากเลยเจ้า สูตรแม่หนูนะ"],["แช่ตู้เย็นไว้สิ",0,"เจ้า หนูก็ว่าจะแช่ไว้"]]],
   ["ผู้จัดการชอบกินอะไรที่สุดเจ้า",[["ข้าวต้มมัดของใบบัว",2,"…ผู้จัดการพูดแบบนี้ หนูจะห่อให้ทุกอาทิตย์เลยเจ้า"],["ข้าวมันไก่หน้าตลาด",1,"ร้านที่กะทิชอบใช่ไหมเจ้า หนูจะไปลองบ้าง"],["อะไรก็ได้",0,"กินได้ทุกอย่างก็ดีเจ้า"]]],
   ["อยู่เชียงใหม่เหมือนกันแท้ ๆ ผู้จัดการยังไม่เคยกินข้าวซอยร้านลับของหนูเลย วันหลังหนูพาไปนะเจ้า",[["สัญญานะ",2,"สัญญาเจ้า! ร้านนี้หนูไม่เคยพาใครไปเลย"],["พาทั้งค่ายไปเลย",1,"ได้เจ้า แต่ร้านเขามีโต๊ะแค่สองตัว ฮิ ๆ"],["ถ้าว่างนะ",0,"เจ้า ถ้าว่างนะ"]]]]},
  {id:"bb_elbow",x:[
   ["วันนี้หนูซ้อมศอกบัวบานกลับหลังร้อยรอบเจ้า แขนจะหลุดแล้ว",[["เก่งมาก แต่พักบ้างนะ",2,"เจ้า… มีคนบอกให้พัก หนูก็จะพัก"],["สอนกะทิบ้างได้ไหม",1,"ได้เจ้า! แต่กะทิต้องสอนท่าของกะทิให้หนูด้วยนะ"],["ร้อยรอบน้อยไปนะ",0,"…ผู้จัดการโหดกว่าครูหนูอีกเจ้า"]]],
   ["ผู้จัดการรู้ไหมเจ้า ศอกท่านี้พ่อคิดขึ้นตอนเห็นดอกบัวบานในสระวัด",[["สวยแบบมวยท่าเสาเลย",2,"เจ้า… มวยของพ่อสวยจริง ๆ หนูอยากให้คนทั้งประเทศได้เห็น"],["ดอกบัวมีหนามด้วยเหรอ",1,"ไม่มีเจ้า! คนอื่นเขาเรียกหนูเอง หนูไม่ได้ตั้ง ฮิ ๆ"],["ดอกบัวก็ดี",0,"เจ้า"]]],
   ["ถ้าวันหนึ่งหนูเจอกะทิบนเวที ผู้จัดการจะเชียร์ใครเจ้า",[["เชียร์ใบบัวแบบเงียบ ๆ",2,"…ห้ามบอกกะทินะเจ้า หนูก็จะเชียร์ผู้จัดการเงียบ ๆ เหมือนกัน"],["เชียร์ทั้งคู่",1,"ตอบเก่งจังเจ้า… หนูก็จะเชียร์กะทิเหมือนกันนะ"],["เชียร์กะทิสิ",0,"ฮิ ๆ ก็ถูกแล้วเจ้า"]]]]},
  {id:"bb_vector",x:[
   ["รีสอร์ทจินหลงส่งคนมาอีกแล้วเจ้า ขึ้นราคาที่ดินให้อีกสองล้าน",[["อย่าเพิ่งตัดสินใจคนเดียวนะ",2,"…เจ้า หนูจะปรึกษาผู้จัดการก่อนทุกครั้งเลยนะ"],["ค่ายบัวท่าเสาไม่ได้มีไว้ขาย",2,"พ่อก็พูดแบบนี้เลยเจ้า… หนูดีใจที่ได้ยินอีกคน"],["สองล้านก็เยอะนะ",0,"…เจ้า หนูรู้เจ้า"]]],
   ["บางทีหนูก็คิดว่า ถ้าขายที่ไป นักเลงจะได้เลิกมาป่วนแม่กับพี่ ๆ หมอนวด",[["มีทางอื่นอีกหลายทาง เดี๋ยวช่วยหา",2,"…ผู้จัดการช่วยหนูคิดจริง ๆ เลยเจ้า ขอบคุณนะ"],["เข้าใจเลยว่าลำบาก",1,"เจ้า… ขอบคุณที่เข้าใจนะ"],["ก็เป็นทางหนึ่ง",0,"เจ้า"]]],
   ["คุยกับผู้จัดการแล้วใจเบาขึ้นเจ้า… ไม่รู้เป็นเพราะอะไร",[["เพราะไม่ได้แบกคนเดียวแล้วไง",2,"…เจ้า หนูไม่ได้แบกคนเดียวแล้วนะ"],["ทักมาได้ทุกเมื่อ",1,"เจ้า! หนูจะทักบ่อย ๆ"],["ดีแล้ว",0,"เจ้า"]]]]}]};
if(typeof CHAT!=="undefined")for(const k in RG_CHAT)CHAT[k]=RG_CHAT[k];
/* v1.90 round 7: Isan in full — Tabtim hitches a ride on the first trip, Buriram brings Vector (Vega + Pailin) and Ploy's answer, a richer visit, the letter after the cup and Tabtim's chats. Isan lines are drafts for a native speaker to check. */
RG_ARRIVE.isan=(G,D)=>{const top=rgTopGirl(G),ploy=rgInT(G,"ploy"),me=G.F[(G.region.trip||{}).fid];return [
  {n:"nar",bg:"gas_station",t:"ถนนตรงยาวสุดลูกหูลูกตาผ่านทุ่งนา ข้างหน้ามีมอเตอร์ไซค์จอดควันโขมงอยู่หน้าปั๊มร้าง ผู้หญิงผมแดงยืนโบกมือกลางถนนสองมือ"},
  {n:"tabtim",f:"happy",l:"casual",t:"จอด ๆ ๆ! ค่ายศิริชัยแม่นบ่! ทับทิมเองเด้อ! มอไซค์ทับทิมพังพอดี ขอติดรถไปเวทีแน่เด้อ"},
  {n:"nar",t:"ยังไม่ทันมีใครตอบ ทับทิมก็เปิดประตูหน้าแล้วนั่งข้างคนขับหน้าตาเฉย"},
  {n:"tabtim",f:"happy",l:"casual",t:"ทับทิมนั่งหน้าเด้อ เมารถ… บ่ได้เมารถดอก แค่อยากนั่งใกล้พี่ผู้จัดการ ฮ่า ๆ ล้อเล่น ๆ เอาไปเป็นแฟนเด้อ ล้อเล่นอีกแหละ!",choice:[
    {t:"\"ถ้าล้อเล่นสองรอบ แปลว่าไม่ได้ล้อเล่นนะ\"",fx:G2=>rgMeet(G2,"tabtim",2),then:[{n:"tabtim",f:"flustered",l:"casual",t:"…เอ้า! พี่ผู้จัดการตอบจริงจังซะงั้น ทับทิมไม่มีมุกต่อแล้ว"}]},
    {t:"หัวเราะแล้วขับรถต่อ",fx:G2=>rgMeet(G2,"tabtim",1),then:[{n:"tabtim",f:"happy",l:"casual",t:"ฮ่า ๆ ใจเย็นจังเลยพี่ ทับทิมชอบคนใจเย็น"}]},
    {t:"\"คาดเข็มขัดนิรภัยด้วยนะ\"",fx:G2=>rgMeet(G2,"tabtim",1),then:[{n:"tabtim",f:"pout",l:"casual",t:"คาดแล้ว ๆ… โธ่ พี่ผู้จัดการนี่จริงจังแท้"}]}]},
  ...(top?[{n:top.id,f:"pout",l:"casual",t:rgJeal(top.id,"ทับทิม")}]:[]),
  ...rgIf(ploy,[{n:"tabtim",f:"happy",l:"casual",t:"พลอย! เจอกันอีกแล้ว! ทับทิมคิดมาตั้งแต่งานเปิดตัวเด้อ… คนโคราชที่ไปอยู่เชียงใหม่ตั้งนาน ยังเรียกว่าหมัดโคราชได้อยู่บ่"},
    {n:"ploy",f:"flustered",l:"casual",t:"…นั่งหันหน้าไปข้างหน้าเถอะ เดี๋ยวคอเคล็ด"},
    {n:"tabtim",f:"happy",l:"casual",t:"ทับทิมถามตรง ๆ เด้อ บ่ได้ว่า …อยากรู้แท้ ๆ"},{fx:G2=>{G2.flags.ttJab=1;}}]),
  {n:"nar",bg:"somtam_stall",t:"ทับทิมคุยไม่หยุดตลอดทาง แล้วสั่งให้แวะร้านส้มตำริมทาง \"ร้านนี้แซบที่สุดในภาค ทับทิมเลี้ยงเอง!\""},
  {n:"tabtim",f:"happy",l:"casual",t:`แชมป์ประจำ${D.name}ก็คนบ้านใกล้ ๆ ทับทิมนี่แหละ เขาเตะหนักแต่การ์ดซ้ายต่ำ เตะซ้ายสวนเข้าไปเลย`},
  {fx:G2=>{if(me)me.morale=Math.min(100,(me.morale||0)+3);}},
  {n:"nar",t:me?`${me.name}จำคำแนะนำของทับทิมไว้ · กำลังใจ +3`:"ทุกคนจำคำแนะนำของทับทิมไว้"},
  {n:"coach",t:"ส้มตำร้านนี้เผ็ดจนครูน้ำตาไหล… แต่อร่อยจริง"},
  {n:"tabtim",f:"happy",l:"casual",t:"ไปนะทุกคน! ทับทิมจะไปนั่งเชียร์ข้างเวที… เชียร์ฝั่งไหนไม่บอกหรอก ฮ่า ๆ"}];};
RG_TRIPX.buriram={bg:"night_isan",steps:G=>{const ploy=rgInT(G,"ploy");return [
  {n:"nar",t:"คืนเดียวกัน บนเวทีเดียวกัน คู่รองก่อนไฟต์ของค่ายเรา นักมวยจากค่ายเวกเตอร์ชนะน็อกตั้งแต่ยกสอง"},
  {n:"npc",who:"เวกา",t:"ข้อมูลบอกว่าเขาจะยกการ์ดช้าในยกสองค่ะ …ข้อมูลไม่เคยโกหก"},
  ...(ploy?[
   {n:"npc",who:"เซียนมวยข้างเวที",t:"สาวโคราชคนนั้นน่ะ ไปอยู่ค่ายเชียงใหม่มาตั้งนาน หมัดโคราชยังของแท้อยู่บ่ หรือเหลือแต่ชื่อ"},
   {n:"nar",t:"คนรอบ ๆ หัวเราะ พลอยได้ยินชัดทุกคำ แต่ไม่หันไปมอง"},
   (G.vec&&!G.vec.legacy&&G.vec.end)?{n:"pailin",f:"happy",t:"(กระซิบ) อย่าหันไปนะ พลอย พี่ถามแทนเธอไม่ได้แล้ว ตกลงกันไว้ที่โคราชแล้วนี่"}:{n:"pailin",f:"happy",t:"พลอย มาอยู่เวกเตอร์กับพี่เถอะ ที่นี่เขาไม่ได้มองว่าเธอเป็นมวยโคราชหรอก ที่เวกเตอร์ เธอเป็นข้อมูลที่ดีที่สุดที่พี่เคยมี"},
   {n:"npc",who:"เวกา",t:"พี่พลอยคะ… ห้องซ้อมของพี่ยังว่างอยู่นะคะ ไม่มีใครกล้าใช้"},
   {n:"ploy",f:"angry",l:"casual",with:"pailin",t:"พี่ไพลิน ฉันไม่ตอบด้วยคำพูดหรอก"},
   {n:"nar",t:"พลอยเดินไปที่มุมวอร์มข้างเวที หยิบเป้ามือขึ้นมายื่นให้ทับทิมที่ยืนดูอยู่"},
   {n:"ploy",f:"happy",l:"casual",t:"ถือให้หน่อย ถือแน่น ๆ นะ"},
   {n:"nar",t:"หมัดเหวี่ยงควายลูกเดียว เสียงดังจนคนทั้งมุมหันมามอง ทับทิมกระเด็นถอยหลังไปสามก้าว"},
   {n:"tabtim",f:"surprised",l:"casual",with:"ploy",t:"โอ๊ย! มือทับทิมชาไปถึงศอก… อันนี้ของแท้เด้อพี่น้อง! ของแท้แท้ ๆ!"},
   ...(G.flags.ttJab?[{n:"tabtim",f:"flustered",l:"casual",with:"ploy",t:"พลอย… ทับทิมขอถอนคำถามวันนั้นเด้อ ถามผิดคนแท้ ๆ"},{n:"ploy",f:"happy",l:"casual",with:"tabtim",t:"…ถามได้ ฉันก็ถามตัวเองอยู่ทุกวัน"}]:[]),
   {n:"npc",who:"เซียนมวยข้างเวที",t:"…ของแท้"},
   {n:"pailin",f:"sad",t:"…ข้อมูลของพี่ไม่เคยวัดแรงหมัดนี้ได้เลย"},
   {n:"nar",show:[{id:"pailin"},{id:"ploy",l:"casual",f:"sad"}],t:"ไพลินหันหลังเดินออกไปกับเวกา แต่หยุดมองพลอยอีกครั้งก่อนลับประตู",choice:[
     {t:"\"หมัดนั้นเป็นของพลอยเอง ไม่ใช่ของใคร\"",fx:G2=>add(G2,"ploy","bond",2),then:[{n:"ploy",f:"flustered",l:"casual",t:"…ไม่ต้องพูดก็รู้ค่ะ แต่ได้ยินแล้วก็… ขอบคุณค่ะ"}]},
     {t:"\"พี่สาวเธอยังห่วงเธออยู่นะ\"",fx:G2=>add(G2,"ploy","bond",1),then:[(G.vec&&!G.vec.legacy&&G.vec.end)?{n:"ploy",f:"happy",l:"casual",t:"รู้ค่ะ ตั้งแต่โคราช พี่ห่วงแบบห่วงน้องแล้ว …ถึงจะยังแอบจับเวลาอยู่ก็เถอะ"}:{n:"ploy",f:"sad",l:"casual",t:"รู้ค่ะ… พี่ไพลินห่วงแบบที่ห่วงข้อมูลชุดหนึ่ง วันไหนพี่ห่วงแบบห่วงน้อง ฉันถึงจะกลับไปคุย"}]}]},
   {fx:G2=>{const p=G2.F.ploy;if(p)p.morale=Math.min(100,(p.morale||0)+5);rgMeet(G2,"tabtim",1);G2.flags.ployKorat=1;}},
   {n:"nar",t:"พลอย กำลังใจ +5"}]
  :[{n:"pailin",f:"happy",t:"ค่ายศิริชัยไปได้ไกลกว่าที่ข้อมูลของฉันบอกนะคะ …น่าสนใจ"},
   {n:"tabtim",f:"happy",l:"casual",t:"ข้อมูล ๆ ๆ คนกรุงเทพฯ นี่ชอบข้อมูลจริง ๆ ทับทิมว่ากินส้มตำดีกว่า ฮ่า ๆ"},
   {fx:G2=>rgMeet(G2,"tabtim",1)}])];}};
RG_POST.isan="เถิง พี่ผู้จัดการ\n\nพ่อกลับบ้านมาแล้วกะบ่เว้าหยังเลยเด้อ สามมื้อ\n\nมื้อที่สี่ พ่อเอาผ้าคาดเอวเก่าของพ่อมาวางไว้หัวนอนทับทิม ผ้าผืนที่พ่อใช้ชกตอนหนุ่ม ๆ พ่อบอกแค่ว่า \"เตะกะเตะสิ แต่เตะให้สุด\"\n\nทับทิมฮ้องไห้ทั้งคืนเลยเด้อ บ่ต้องบอกไผ\n\nถ้วยอยู่ค่ายศิริชัยแล้ว ดูแลให้ดีเด้อ ทับทิมสิไปเอาคืนจักมื้อ ฮ่า ๆ\n\n— ทับทิม";
RG_CHAT.tabtim=[
 {id:"tt_fee",x:[
  ["พี่ผู้จัดการ! น้องคนเล็กทับทิมสอบติดมหาลัยแล้วเด้อ!!",[["ยินดีด้วย! ทับทิมเก่งมากที่ส่งน้องเรียนมาถึงนี่",2,"…เอ้า พี่ชมทับทิมแทนชมน้องซะงั้น ทับทิมน้ำตาจะไหลแล้วเด้อ"],["เลี้ยงฉลองเลยไหม",1,"เลี้ยงหมูกระทะทั้งหมู่บ้านเลย! พี่ออกครึ่งนึงเด้อ ฮ่า ๆ"],["คณะอะไรเหรอ",1,"นิติฯ เด้อ! คนเดียวกับที่อ่านสัญญาซองเขียวให้นั่นแหละ"]]],
  ["แต่ค่าเทอมแพงมากเลยเด้อ… ทับทิมต้องชนะอีกหลายไฟต์",[["อย่าแบกคนเดียว มีอะไรบอกได้นะ",2,"…พี่ใจดีจัง ทับทิมไม่ชินเลยเด้อ"],["ชนะได้อยู่แล้ว เตะทับทิมหนักจะตาย",1,"ฮ่า ๆ ใช่เลย! เตะทับทิมจ่ายค่าเทอมได้เด้อ"],["ทุนการศึกษาก็มีนะ",1,"เออ! ทับทิมจะไปถามน้องดู"]]],
  ["ไปซ้อมก่อนเด้อ! เตะสิบลูก หนึ่งลูกเท่ากับค่าหนังสือหนึ่งเล่ม ฮ่า ๆ",[["สู้ ๆ นะ",1,"สู้เด้อ!"],["เตะเผื่อฉันด้วย",2,"ได้เลย! ลูกที่สิบเอ็ดเตะให้พี่ผู้จัดการเด้อ"],["อย่าลืมพัก",1,"รู้แล้ว ๆ พี่นี่ห่วงแท้"]]]]},
 {id:"tt_somtam",x:[
  ["ทับทิมสอนน้องในค่ายตำส้มตำ ใส่พริกยี่สิบเม็ด น้องร้องไห้เลยเด้อ ฮ่า ๆ",[["ยี่สิบเม็ดมันโหดไปแล้ว!",1,"โหดตรงไหน! คนอีสานกินสามสิบเม็ดเป็นเรื่องปกติ"],["ส่งสูตรมาให้ค่ายบ้างสิ",2,"ได้เลย! แต่ห้ามบอกป้าแต๋วเด้อ สูตรลับตระกูลทับทิม"],["น้องโอเคไหม",1,"โอเค ๆ ดื่มน้ำไปสามขวด ตอนนี้แซวทับทิมคืนแล้ว"]]],
  ["พี่ผู้จัดการกินเผ็ดได้ไหม",[["ได้สบาย",1,"จริงเหรอ! ครั้งหน้าทับทิมจะตำพริกสิบเม็ดให้ลองเด้อ"],["ได้นิดหน่อย",1,"ไม่เป็นไร ทับทิมตำแบบเผ็ดน้อยให้ ทำพิเศษให้คนเดียวเด้อ"],["กินได้ถ้าทับทิมตำให้",2,"…โอ๊ย พี่ผู้จัดการ! พูดแบบนี้ทับทิมตำไม่ถูกแล้ว"]]],
  ["ไปตำส้มตำขายตลาดเช้าก่อนเด้อ หาค่าเทอมน้อง!",[["ขายดี ๆ นะ",1,"ขายหมดครกเด้อ!"],["เก็บไว้ให้ครกนึง",2,"เก็บไว้ให้แล้ว ใส่ปลาร้าพิเศษเด้อ!"],["โอเค",0,"เด้อ!"]]]]},
 {id:"tt_live",x:[
  ["ทับทิมเปิดไลฟ์ค่ายพี่ดูทุกวันเลย ค่ายพี่สนุกมาก ครูแดงดุจริงไหมเด้อ",[["หน้าดุแต่ใจดี",1,"ใช่เลย! หน้าดุแต่แอบยื่นขนมให้เด็ก ๆ ทับทิมเห็นในไลฟ์เด้อ"],["ทับทิมดูไลฟ์ทุกวันเลยเหรอ",2,"…เอ้า ถามแบบนี้ทับทิมจะตอบยังไงล่ะ ใช่ ดูทุกวัน พอใจหรือยัง"],["ดุจริง ระวังโดนสั่งวิ่งรอบค่าย",1,"ฮ่า ๆ สักวันทับทิมจะไปวิ่งรอบค่ายพี่ดูบ้าง"]]],
  ["มีคนคอมเมนต์ในไลฟ์ว่าทับทิมเตะสวยที่สุดในภาคอีสานเด้อ",[["จริงนี่",2,"…ฮ่า ๆ พี่ผู้จัดการคอมเมนต์เองหรือเปล่า ดูชื่อบัญชีน่าสงสัยอยู่นะ"],["คนนั้นตาถึง",1,"ตาถึงจริง! ทับทิมจะไปกดถูกใจให้"],["อย่าไปอ่านคอมเมนต์มาก",1,"ฮ่า ๆ รู้แล้ว แต่คอมเมนต์ดี ๆ ก็อ่านได้เด้อ"]]],
  ["คราวหน้าพี่ต้องออกกล้องในไลฟ์นะ ทับทิมจะรอดู",[["จะโบกมือให้",2,"โบกมาเลย ทับทิมจะโบกกลับ… ถึงพี่จะไม่เห็นก็ตาม"],["อายกล้องอะ",1,"ไม่ต้องอายเด้อ หน้าพี่ผู้จัดการก็ใช้ได้อยู่ ฮ่า ๆ"],["ไม่รับปากนะ",0,"โธ่!"]]]]},
 {id:"tt_dad",x:[
  ["วันนี้พ่อโทรมาถามว่าทับทิมกินข้าวหรือยัง… พ่อไม่เคยโทรมาก่อนเลยเด้อ",[["พ่อเริ่มเปิดใจแล้วนะ",2,"…ทับทิมก็คิดแบบนั้น ทับทิมตอบพ่อว่ากินแล้ว ทั้งที่ยังไม่ได้กิน ฮ่า ๆ"],["แล้วกินหรือยังล่ะ",1,"ยังเลย! พี่ถามแบบพ่อเลยเด้อ"],["ดีใจด้วยนะ",1,"ขอบใจเด้อ ทับทิมยิ้มทั้งวันเลย"]]],
  ["พี่ว่าสักวันพ่อจะมาดูทับทิมชกไหม",[["ต้องมาแน่ ถ้าทับทิมยังเตะแบบนี้",2,"…ทับทิมจะเตะต่อไปเรื่อย ๆ จนกว่าพ่อจะมาดูเด้อ"],["ชวนพ่อดูสิ",1,"เออ ทับทิมจะลองชวนดู… ถ้าพ่อไม่มา พี่มาแทนนะ"],["ไม่แน่ใจนะ",0,"…เด้อ"]]],
  ["ขอบใจที่ฟังเด้อ ทับทิมพูดเรื่องนี้ได้แค่กับพี่คนเดียว",[["เล่าได้ตลอดเลย",2,"…ฮ่า ๆ ไม่ขำแล้ว ทับทิมเขินเด้อ"],["ยินดีเสมอ",1,"ขอบใจเด้อ!"],["ไม่เป็นไร",0,"เด้อ"]]]]},
 {id:"tt_kick",x:[
  ["ทับทิมฝึกเตะกระโดดได้สูงกว่าเดิมอีกคืบเด้อ! อีกนิดเดียวจะเตะถึงหลอดไฟแล้ว",[["อย่าเตะหลอดไฟแตกนะ",1,"แตกไปแล้วดวงนึง ฮ่า ๆ อย่าบอกพ่อนะ"],["สูงกว่าบั้งไฟหรือยัง",2,"…พี่ยังจำเรื่องบั้งไฟได้อยู่เหรอ ทับทิมดีใจเด้อ"],["เก่งมาก",1,"เก่งจริงเด้อ ชมอีก ๆ"]]],
  ["ถ้าทับทิมเจอพลอยบนเวที พี่ว่าใครจะชนะ",[["ทับทิมชนะเรื่องเตะ พลอยชนะเรื่องหมัด",2,"ตอบแบบนี้ไม่มีใครเสียใจเลย พี่ฉลาดจัง"],["พลอยสิ เป็นคนค่ายเรา",1,"โอ๊ย! เข้าข้างค่ายตัวเองชัด ๆ ทับทิมจะไปฟ้องพลอย"],["ไม่รู้สิ",0,"ตอบกลาง ๆ แบบนี้ ไม่สนุกเลย"]]],
  ["ไปซ้อมต่อเด้อ ขอเตะอีกร้อยลูก!",[["เตะเผื่อฉันด้วย",2,"ลูกที่ร้อยเตะให้พี่เด้อ!"],["อย่าหักโหมนะ",1,"รู้แล้ว ๆ"],["โอเค",0,"เด้อ!"]]]]}];
CHAT.tabtim=RG_CHAT.tabtim;
/* v1.90 round 8: the South in full — Chaba's sidecar at the bus terminal, Mali's home at Chaiya and the pier at Don Sak (Mali's story), a richer visit, the letter after the cup and Chaba's chats. Southern lines are drafts for a native speaker to check. */
RG_ARRIVE.south=(G,D)=>{const top=rgTopGirl(G),mali=rgInT(G,"mali"),me=G.F[(G.region.trip||{}).fid];return [
  {n:"nar",bg:"bus_terminal",t:"ขับรถกันมาทั้งคืน รถของค่ายเข้าจอดที่สถานีขนส่งตอนฟ้าสาง ข้างประตูทางออกมีมอเตอร์ไซค์พ่วงข้างสีซีดจอดอยู่คันเดียว"},
  {n:"chaba",f:"happy",l:"casual",t:"…ที่พักอยู่ในซอย รถใหญ่เข้าม่ายได้ ขึ้นพ่วงข้าง ทีละคน"},
  {n:"nar",t:"ชบาชี้ที่นั่งพ่วงข้าง แล้วมองมาที่ผู้จัดการคนเดียว ไม่อธิบายอะไรเลย",choice:[
    {t:"นั่งตามที่ชบาชี้",fx:G2=>rgMeet(G2,"chaba",2),then:[{n:"nar",t:"ชบาขี่ช้ากว่าที่ควรจะเป็น ตลอดทางไม่พูดสักคำ แต่เลี่ยงหลุมให้ทุกหลุม"}]},
    {t:"ถามว่าทำไมเลือกฉันก่อน",fx:G2=>rgMeet(G2,"chaba",2),then:[{n:"chaba",f:"flustered",l:"casual",t:"…ไม่ต้องถาม ขึ้นเร็ว ๆ"}]},
    {t:"ให้คนอื่นนั่งไปก่อน",fx:G2=>rgMeet(G2,"chaba",1),then:[{n:"chaba",f:"happy",l:"casual",t:"…ก็ได้ เที่ยวหน้า"},{n:"nar",t:"เที่ยวสุดท้าย ชบากลับมารับผู้จัดการคนเดียว ทั้งที่ทุกคนไปถึงหมดแล้ว"}]}]},
  ...(top&&top.id!=="mali"?[{n:top.id,f:"pout",l:"casual",t:rgJeal(top.id,"ชบา")}]:[]),
  ...rgIf(mali,[{n:"mali",f:"happy",l:"casual",with:"chaba",t:"พี่ชบา! มะลิขอนั่งพ่วงข้างเที่ยวที่สองนะ! ตอนเด็ก ๆ พี่ก็เคยพามะลินั่งแบบนี้!"},
    {n:"chaba",f:"happy",l:"casual",t:"…ยังจำผิดคนอยู่อีก"},{n:"nar",t:"แต่เที่ยวที่สอง คนที่ได้นั่งพ่วงข้างคือมะลิ และชบาขี่อ้อมไปทางชายหาดหนึ่งรอบโดยไม่มีใครขอ"},
    {n:"chaba",f:"sad",l:"casual",with:"mali",t:"…มะลิ เลิกชกมวยเถอะ"},{n:"mali",f:"surprised",l:"casual",t:"เอ๊ะ? พี่ชบาว่าอะไรนะคะ"},{n:"chaba",f:"happy",l:"casual",t:"…ไม่มีอะไร"},{fx:G2=>{G2.flags.cbQuit=1;}}]),
  {n:"chaba",f:"happy",l:"casual",t:`${D.name}… แชมป์หมัดหนัก แต่ขาช้า …ยกสามค่อยเข้า`},
  {fx:G2=>{if(me)me.morale=Math.min(100,(me.morale||0)+3);}},
  {n:"nar",t:me?`${me.name}จำคำแนะนำของชบาไว้ · กำลังใจ +3`:"ทุกคนจำคำแนะนำของชบาไว้"},
  {n:"coach",t:"พูดน้อยจริง ๆ เด็กคนนี้… แต่ทุกคำใช้ได้หมด"}];};
RG_TRIPX.surat={bg:"mali_home",steps:G=>{const mali=rgInT(G,"mali");return mali?[
  {n:"nar",t:"เช้าวันรุ่งขึ้นหลังไฟต์ มะลิขอให้รถแวะไชยา \"บ้านมะลิอยู่ทางผ่านพอดีค่ะ!\" ทั้งที่จริงต้องอ้อมไปสี่สิบกิโล"},
  {n:"nar",t:"ถึงบ้านแม่มะลิ น้อง ๆ สามคนวิ่งออกมากอดมะลิ แม่ของมะลิยกข้าวยำมาวางเต็มแคร่"},
  {n:"npc",who:"แม่มะลิ",t:"มาแล้วหรอ! กินข้าวก่อนลูก ทุกคนเลย… อ้าว แล้วหนูคนนั้นทำไมยืนอยู่หน้าบ้านล่ะ"},
  {n:"nar",show:[{id:"chaba",l:"casual"}],t:"ชบายืนพิงมอเตอร์ไซค์อยู่หน้าประตูรั้ว ไม่ยอมเดินเข้ามา แม้แม่ของมะลิจะเรียกสองรอบ"},
  {n:"mali",f:"sad",l:"casual",with:"chaba",t:"พี่ชบา… ตอนมะลิหกขวบ พี่หายไปเฉย ๆ ไม่บอกลาสักคำ มะลิรอพี่อยู่หน้าบ้านทุกเย็นเลยนะ"},
  {n:"chaba",f:"sad",l:"casual",t:"…"},
  {n:"nar",bg:"pier_south",t:"บ่ายนั้นที่ท่าเรือดอนสัก ระหว่างรอเรือ ชบาเดินมานั่งข้างมะลิที่ปลายท่า"},
  {n:"chaba",f:"sad",l:"casual",t:"ปีนั้นเรือพี่ชายคว่ำ ขาพี่ไม่ดีอีก แม่พาย้ายไปภูเก็ตคืนนั้นเลย หาหมอ หางาน"},
  {n:"chaba",f:"sad",l:"casual",t:"ไม่ได้ลืมมะลิ …แค่ไม่รู้จะพูดยังไง ยิ่งนานยิ่งพูดไม่ออก"},
  ...(G.flags.cbQuit?[{n:"chaba",f:"sad",l:"casual",with:"mali",t:"ที่บอกให้เลิกชก… ชบาเห็นพี่ชายบนรถเข็นทุกวัน ไม่อยากเห็นมะลิเป็นแบบนั้น"},
   {n:"mali",f:"sad",l:"casual",with:"chaba",t:"มะลิชกเพราะอยากชกค่ะ เหมือนที่พี่ชบาก็ยังชกอยู่"},{n:"chaba",f:"flustered",l:"casual",t:"…ก็ได้ งั้นห้ามเจ็บ"}]:[]),
  {n:"mali",f:"sad",l:"casual",with:"chaba",t:"…ทำไมพี่ไม่ส่งจดหมายมาสักฉบับล่ะ มะลิอ่านหนังสือออกแล้วนะตอนนั้น",choice:[
    {t:"\"ตอนนี้ยังไม่สายนะ ทั้งสองคน\"",fx:G2=>{add(G2,"mali","bond",2);rgMeet(G2,"chaba",1);},then:[{n:"chaba",f:"flustered",l:"casual",t:"…ไม่สาย"}]},
    {t:"เงียบ ปล่อยให้สองคนคุยกันเอง",fx:G2=>{add(G2,"mali","bond",1);rgMeet(G2,"chaba",2);},then:[{n:"nar",t:"ผู้จัดการถอยออกมายืนห่าง ๆ เสียงคลื่นกระทบเสาท่าเรือดังแทนคำพูดอยู่นาน"}]}]},
  {n:"chaba",f:"flustered",l:"casual",t:"…เขียนแล้ว สิบเอ็ดฉบับ ไม่ได้ส่งสักฉบับ ยังอยู่ในลิ้นชัก"},
  {n:"mali",f:"surprised",l:"casual",t:"สิบเอ็ดฉบับ?! …พี่ชบา ส่งมาให้มะลิหมดเลยนะ! ห้ามเก็บไว้แล้ว!"},
  {n:"nar",t:"มะลิร้องไห้ไปหัวเราะไป ชบายกมือขึ้นลูบหัวมะลิสองที เหมือนตอนที่มะลิยังตัวเล็ก ๆ"},
  {n:"chaba",f:"happy",l:"casual",t:"…ตัวใหญ่ขึ้น มะลิ ขี้แยเท่าเดิม"},
  {n:"mali",f:"happy",l:"casual",t:"ไม่ขี้แยแล้ว! …ก็นิดนึง"},
  {fx:G2=>{add(G2,"mali","bond",2);const m=G2.F.mali;if(m)m.morale=Math.min(100,(m.morale||0)+5);rgMeet(G2,"chaba",2);G2.flags.chabaMali=1;}},
  {n:"nar",t:"มะลิ กำลังใจ +5 · มะลิกับชบาคืนดีกันแล้ว"}]
 :[{n:"nar",bg:"pier_south",t:"ก่อนกลับ ชบาพาผู้จัดการไปนั่งที่ปลายท่าเรือดอนสัก รอเรือข้ามฟากลำสุดท้าย"},
  {n:"chaba",f:"sad",l:"casual",t:"…ตอนเด็กมีน้องข้างบ้านที่ไชยาคนหนึ่ง ร้องไห้เก่ง ย้ายบ้านแล้วไม่ได้บอกลา"},
  {n:"chaba",f:"happy",l:"casual",t:"ป่านนี้คงตัวโตแล้ว …คงชกมวยอยู่ที่ไหนสักที่"},
  {fx:G2=>rgMeet(G2,"chaba",2)}];}};
RG_POST.south="ผู้จัดการ\n\nบอกนาคาแล้ว ให้ถอดโฆษณาที่ใช้เรื่องพี่ชาย\n\nเขาถอดแล้ว\n\nพี่ชายฝากขอบคุณค่ายศิริชัย บอกว่าวันที่นั่งรถเข็นดูข้างเวที เป็นวันที่ดีที่สุดตั้งแต่เรือคว่ำ\n\nถ้วยอยู่กับผู้จัดการแล้ว ดูแลด้วย\n\n— ชบา\n\nป.ล. ส่งจดหมายสิบเอ็ดฉบับให้มะลิแล้ว";
RG_CHAT.chaba=[
 {id:"cb_sea",x:[
  ["…คลื่นวันนี้สูง",[["ออกทะเลระวังด้วยนะ",2,"…ม่ายออก อยู่บ้าน คิด…ช่างเถอะ"],["ซ้อมวิ่งในทรายหรือเปล่า",1,"วิ่งแล้ว สิบรอบ"],["อืม",0,"…"]]],
  ["พี่ชายบอกให้ทักมา",[["พี่ชายใจดีจัง",1,"…บอกเอง ม่ายใช่ฉาน"],["ดีใจที่ทักมานะ",2,"…รู้แล้ว"],["มีอะไรเหรอ",0,"ม่ายมี"]]],
  ["ไปซ้อมแล้ว",[["ไปเถอะ แล้วทักมาอีกนะ",2,"…อือ"],["สู้ ๆ",1,"อือ"],["โอเค",0,"…"]]]]},
 {id:"cb_bro",x:[
  ["พี่ชายลุกยืนได้สิบวินาที วันนี้",[["เก่งมาก! ฝากบอกด้วย",2,"บอกแล้ว พี่ร้องไห้ …ฉานด้วย นิดหนึ่ง"],["ดีขึ้นเรื่อย ๆ แล้วนะ",1,"…อือ หมอบอกงั้น"],["สิบวินาทีเอง",0,"…สิบวินาทีนาน"]]],
  ["พี่อยากมาดูค่ายศิริชัย",[["มาได้ทุกเมื่อ เดี๋ยวทำทางลาดรอ",2,"…ทางลาด จะบอกพี่ พี่ต้องดีใจ"],["ยินดีต้อนรับเลย",1,"อือ ขอบใจ"],["ไกลนะ",0,"…รู้"]]],
  ["ขอบใจ ผู้จัดการ",[["ไม่ต้องขอบใจหรอก",1,"…ขอบใจอยู่ดี"],["ชบาก็ทักมาบ่อย ๆ สิ",2,"…จะลอง"],["ไม่เป็นไร",0,"อือ"]]]]},
 {id:"cb_food",x:[
  ["กินแกงไตปลายัง",[["ยังไม่เคยกินเลย",1,"…ม่ายหอนกิน? มาภูเก็ต จะพาไป"],["เผ็ดเกินไปสำหรับฉัน",1,"อ่อนแอ"],["ส่งมาให้ค่ายบ้างสิ",2,"…ส่งแล้ว สองกระปุก พรุ่งนี้ถึง"]]],
  ["ร้านโกปี้หน้าบ้าน ชาร้อนหรอยที่สุด",[["อยากไปนั่งด้วยจัง",2,"…ที่ว่าง มีหนึ่งที่ ข้างฉาน"],["ชาร้อนตอนเช้าดีนะ",1,"อือ ทุกเช้า"],["ชอบกาแฟมากกว่า",0,"…ก็ได้"]]],
  ["หิว ไปกินก่อน",[["กินเยอะ ๆ นะ",1,"อือ"],["ถ่ายรูปมาให้ดูด้วย",2,"…(ส่งรูปข้าวมันไก่มาหนึ่งรูป ไม่มีข้อความ)"],["โอเค",0,"…"]]]]},
 {id:"cb_mali",x:[
  ["มะลิส่งข้อความมาวันละยี่สิบข้อความ",[["ตอบบ้างหรือเปล่า",1,"ตอบ …วันละข้อความ"],["มะลิรอพี่มาสิบกว่าปีเลยนะ",2,"…รู้ จะตอบเพิ่ม เป็นสองข้อความ"],["เยอะไปไหม",0,"…ม่ายเยอะ"]]],
  ["มะลิชกดีขึ้นมาก ผู้จัดการสอนดี",[["มะลิเก่งเองต่างหาก",2,"…พูดเหมือนกัน กับที่มะลิพูดถึงผู้จัดการ"],["ครูแดงสอนนะ",1,"ครูแดงด้วย"],["ขอบใจที่ชม",0,"อือ"]]],
  ["ฝากดูแลมะลิ",[["ดูแลอยู่แล้ว",2,"…เชื่อ"],["ชบาก็มาดูเองบ้างสิ",1,"…จะมา"],["มะลิโตแล้วนะ",0,"…ยังเด็กอยู่"]]]]},
 {id:"cb_naka",x:[
  ["นาคาส่งสัญญามาอีก",[["อย่าเพิ่งเซ็นนะ ให้รินดูก่อน",2,"…ส่งให้รินแล้ว ขีดแดงสิบสองจุด"],["เงินเยอะไหม",0,"…ม่ายสนเงิน"],["ไม่อยากเซ็นก็ไม่ต้องเซ็น",1,"ม่ายเซ็น"]]],
  ["คุณเกริกยิ้มตลอด …ม่ายชอบ",[["คนยิ้มตลอดน่ากลัวที่สุด",2,"…ผู้จัดการคิดเหมือนกัน"],["เขาก็ใจดีนะ",0,"…ม่ายใช่"],["ระวังตัวด้วยนะ",1,"ระวังอยู่"]]],
  ["…คุยกับผู้จัดการ แล้วนอนหลับ",[["งั้นทักมาทุกคืนเลย",2,"…ได้"],["ฝันดีนะ",1,"อือ ฝันดี"],["ไปนอนเถอะ",0,"…"]]]]}];
CHAT.chaba=RG_CHAT.chaba;
/* v1.90 round 9: the Central Plains in full — Alicia's live stream on the first trip, Lopburi's monkeys, the draft Naka League contract (Rin's story) at Suphan, a richer visit, her post after the cup and Alicia's chats. */
RG_ARRIVE.central=(G,D)=>{const rin=rgInT(G,"rin"),me=G.F[(G.region.trip||{}).fid];G.region.alClip=1; /* v1.91.274 (Man): Mr. Krit's cut clip — she starts out set against Sirichai */
 const A=rgLine("alicia");return [
  {n:"nar",bg:"camp_hanuman",t:`ระหว่างทางไป${D.name} รถของค่ายถูกโบกให้จอดหน้าค่ายหนุมานลพบุรี ไฟวงแหวนกับกล้องบนไม้เซลฟี่ตั้งรออยู่ แต่ไม่ได้เปิดไลฟ์`},
  A("pout","ค่ายศิริชัยใช่ไหมคะ ฉันอลิเซีย ค่ายหนุมาน ไม่ต้องลงจากรถก็ได้ค่ะ ฉันพูดไม่นาน"),
  {n:"npc",who:"คุณกฤต ผู้จัดการส่วนตัว",img:"krit",t:"อลิเซียเป็นหน้าเป็นตาของมวยไทยหญิงทั้งประเทศครับ เรื่องที่ผู้จัดการค่ายนี้พูดไว้ เธอปล่อยผ่านไม่ได้"},
  A("pout","ฉันดูคลิปสัมภาษณ์ของคุณแล้วค่ะ ประโยคที่ว่า 'นักมวยหญิงขายได้เพราะหน้าตา'"),
  A("angry","ฉันโดนคนพูดแบบนั้นใส่มาทั้งชีวิต ไม่คิดว่าจะได้ยินจากปากผู้จัดการค่ายมวยหญิงเอง",{choice:[
    {t:"\"ประโยคนั้นยังไม่จบนะ\"",fx:G2=>rgMeet(G2,"alicia",1),then:[A("pout","คลิปไม่โกหกค่ะ ฉันเห็นปากคุณพูดเอง")]},
    {t:"\"ขอดูคลิปหน่อยได้ไหม\"",fx:G2=>rgMeet(G2,"alicia",1),then:[{n:"nar",t:"คลิปยาวหกวินาที ตัดเข้ากลางประโยค และตัดออกก่อนประโยคจะจบ"},A("pout","หกวินาทีก็พอแล้วค่ะ")]},
    {t:"ฟังเธอพูดจนจบโดยไม่แย้ง",fx:G2=>rgMeet(G2,"alicia",2),then:[A("pout","…อย่างน้อยคุณก็ฟังจนจบ")]}]}),
  ...rgIf(rin,[{n:"rin",f:"pout",l:"casual",with:"alicia",t:"คลิปนี้ยาวหกวินาทีค่ะ บทสัมภาษณ์นั้นยาวสิบสี่นาที ฉันจำได้เพราะฉันนั่งอยู่ในห้องด้วย"},
    A("pout","…เธอเป็นคนของค่ายนี้ ก็ต้องพูดแบบนั้นอยู่แล้ว")]),
  A("angry","ฉันจะชนะค่ายคุณทุกเวทีในภาคกลาง ให้คนดูเห็นว่ามวยไทยหญิงไม่ใช่ของขาย"),
  A("pout","…แชมป์จังหวัดนี้ซ้อมที่ค่ายฉันมาก่อนค่ะ เก่งหมัดตรง แต่ไม่ชอบโดนเตะต่ำ ฉันไม่ได้ช่วยคุณนะคะ ฉันแค่ไม่อยากให้ใครแพ้เพราะไม่รู้"),
  {fx:G2=>{if(me)me.morale=Math.min(100,(me.morale||0)+3);}},
  {n:"nar",t:me?`${me.name}จำคำแนะนำของอลิเซียไว้ · กำลังใจ +3`:"ทุกคนจำคำแนะนำของอลิเซียไว้"},
  {n:"coach",t:"เด็กคนนี้โกรธเรา แต่ยังบอกทางให้ …ครูว่าเขาไม่ได้ใจร้ายหรอก มีใครป้อนอะไรผิด ๆ ให้เขามากกว่า"}];};
RG_TRIPX.lopburi={bg:"lopburi_monkeys",steps:G=>{const top=rgTopGirl(G),fah=rgInT(G,"fah");return [
  {n:"nar",t:"เย็นนั้นทั้งค่ายแวะพระปรางค์สามยอดซื้อของฝาก ยังไม่ทันลงรถ ลิงฝูงใหญ่ก็กระโดดขึ้นหลังคามาเป็นสิบตัว"},
  {n:"nar",t:"ลิงตัวโตที่สุดคว้าถุงขนมของฝากไปทั้งถุง แล้วนั่งแกะกินบนเสาไฟต่อหน้าทุกคน"},
  fah?{n:"fah",f:"angry",l:"casual",t:"เฮ้ย! นั่นขนมของฟ้า! ลงมาเดี๋ยวนี้ ฟ้าจะเตะให้ตกเสาเลย!"}:{n:"coach",t:"อย่าไปแย่งคืนนะ เดี๋ยวมันเรียกพวกมาอีกห้าสิบตัว"},
  {n:"nar",t:"ลิงอีกตัวหยิบผ้าพันมือที่ตากไว้หลังรถไปพันหัวตัวเองเหมือนนักมวย แล้วยืนตั้งการ์ดใส่ทุกคน"},
  ...(fah?[{n:"fah",f:"surprised",l:"casual",t:"มันตั้งการ์ดดีกว่าเด็กใหม่ในค่ายอีกนะ"}]:[]),
  ...(top?[{n:top.id,f:"happy",l:"casual",t:"ถ่ายรูปไว้ก่อนค่ะ! คลิปนี้ต้องขึ้นเพจค่ายแน่ ๆ"}]:[]),
  {n:"coach",t:"ช่างมัน… ปีหน้าค่อยมาเอาผ้าพันมือคืน มันคงเป็นแชมป์ลพบุรีไปแล้ว"},
  {fx:G2=>{for(const f of roadRiders(G2))f.morale=Math.min(100,(f.morale||0)+2);}},
  {n:"nar",t:"ทุกคนหัวเราะกันจนท้องแข็ง · กำลังใจทุกคน +2 · ผ้าพันมือหายไปหนึ่งคู่"}];}};
RG_TRIPX.suphan={bg:"hotel_room",steps:G=>{const rin=rgInT(G,"rin");return rin?[
  {n:"nar",t:"สี่ทุ่ม มีคนเคาะประตูห้องพัก อลิเซียยืนอยู่หน้าห้อง ใส่ฮู้ดคลุมหัว ในมือถือแฟ้มหนาเตอะ"},
  {n:"alicia",f:"sad",l:"casual",t:"ขอโทษที่มาดึกค่ะ… ฉันขอยืมตัวรินได้ไหม แค่ชั่วโมงเดียว"},
  {n:"alicia",f:"sad",l:"casual",with:"rin",t:"นี่สัญญานาคาลีกฉบับร่าง ผู้จัดการส่วนตัวฉันบอกว่าดีมาก ให้เซ็นภายในสัปดาห์นี้ เธออ่านสัญญาเก่งใช่ไหม ช่วยดูให้หน่อย"},
  {n:"rin",f:"happy",l:"casual",t:"ได้ค่ะ ขอปากกาแดงกับกาแฟหนึ่งแก้ว"},
  {n:"nar",t:"หนึ่งชั่วโมงกลายเป็นสามชั่วโมง กระดาษสี่สิบหน้ากระจายเต็มเตียง รินขีดแดงไปยี่สิบสามจุด"},
  {n:"rin",f:"sad",l:"casual",t:"ข้อ 9 ค่ะ รายได้จากภาพและคอนเทนต์ของนักสู้ บริษัทได้เจ็ดสิบเปอร์เซ็นต์ นักสู้ได้สามสิบ ตลอดอายุสัญญา"},
  {n:"rin",f:"sad",l:"casual",t:"ข้อ 21 ค่ะ อายุสัญญาสิบปี ต่ออัตโนมัติ ถ้าจะยกเลิกต้องจ่ายค่าปรับเท่ารายได้สามปีย้อนหลัง"},
  {n:"rin",f:"sad",l:"casual",t:"และข้อ 14.3 ค่ะ… ประโยคเดียวกับในซองเขียวทุกตัวอักษร ข้อมูลการชก ภาพ และเสียง เป็นของบริษัทในเครือตลอดไป"},
  {n:"alicia",f:"sad",l:"casual",t:"…สามสิบเปอร์เซ็นต์ สิบปี ตลอดไป ผู้จัดการของฉันบอกว่ามัน \"มาตรฐานวงการ\""},
  {n:"rin",f:"happy",l:"casual",t:"ฉันอ่านตัวเลขได้ค่ะ แต่ฉันไม่รู้ว่าในวงการเขาเซ็นกันแบบนี้จริงไหม คุณรู้ดีกว่าฉัน"},
  {n:"alicia",f:"happy",l:"casual",t:"…ไม่มีใครเซ็นแบบนี้หรอก ค่ายดี ๆ ให้นักมวยอย่างน้อยครึ่งหนึ่ง แล้วไม่มีใครกล้าเขียนคำว่า \"ตลอดไป\" ลงในสัญญานักกีฬา"},
  {n:"nar",t:"อลิเซียหยิบปากกาแดงจากมือริน แล้ววงข้อ 9 ข้อ 21 กับข้อ 14.3 ซ้ำอีกรอบด้วยมือตัวเอง",choice:[
    {t:"\"สองคนรวมกันอ่านสัญญาเก่งที่สุดในประเทศแล้วนะ\"",fx:G2=>{add(G2,"rin","bond",2);rgMeet(G2,"alicia",1);},then:[{n:"rin",f:"flustered",l:"casual",t:"…ข้อมูลยังไม่พอจะสรุปแบบนั้นค่ะ แต่ฉันจะไม่เถียง"}]},
    {t:"\"อลิเซีย จะเอายังไงกับมันต่อ\"",fx:G2=>{rgMeet(G2,"alicia",2);add(G2,"rin","bond",1);},then:[{n:"alicia",f:"happy",l:"casual",t:"ส่งกลับไปพร้อมรอยปากกาแดงนี่แหละค่ะ แล้วก็… อาจจะต้องหาผู้จัดการส่วนตัวคนใหม่"}]}]},
  {n:"alicia",f:"flustered",l:"casual",with:"rin",t:"ริน… ขอบคุณนะ ฉันไม่เคยมีเพื่อนที่ฉลาดแบบนี้ ทุกคนรอบตัวฉันฉลาดแค่เรื่องยอดวิว"},
  {n:"rin",f:"flustered",l:"casual",t:"เพื่อน… บันทึกไว้แล้วค่ะ"},
  {fx:G2=>{add(G2,"rin","bond",2);const r=G2.F.rin;if(r)r.morale=Math.min(100,(r.morale||0)+5);rgMeet(G2,"alicia",2);G2.flags.rinAlicia=1;}},
  {n:"nar",t:"ริน กำลังใจ +5 · รินกับอลิเซียกลายเป็นเพื่อนกัน"}]
 :[{n:"nar",t:"สี่ทุ่ม อลิเซียมาเคาะประตูห้องพัก ในมือถือแฟ้มสัญญาหนาเตอะ"},
  {n:"alicia",f:"sad",l:"casual",t:"สัญญานาคาลีกค่ะ ผู้จัดการส่วนตัวบอกให้เซ็นภายในสัปดาห์นี้ …คุณช่วยอ่านข้อ 14.3 ให้ฟังหน่อยได้ไหม ฉันอ่านแล้วมือสั่น"},
  {n:"nar",t:"ผู้จัดการอ่านออกเสียงช้า ๆ ประโยคเดียวกับในซองเขียวทุกตัวอักษร อลิเซียปิดแฟ้มเงียบ ๆ"},
  {n:"alicia",f:"happy",l:"casual",t:"…ขอบคุณค่ะ ฉันรู้แล้วว่าจะทำยังไงกับมัน"},
  {fx:G2=>rgMeet(G2,"alicia",2)}];}};
RG_POST.central="แจ้งเตือน: อลิเซีย (@alicia.hanuman) โพสต์ใหม่\n\n\"ขอบคุณทุกคนที่เชียร์ศึกชิงแชมป์ภาคกลางนะคะ ถ้วยไปอยู่กับค่ายศิริชัยแล้ว และพวกเขาสมควรได้มันทุกหมัด\n\nมีข่าวลือว่าฉันเซ็นสัญญากับลีกใหม่แล้ว ขอตอบตรงนี้เลยค่ะ: ฉันยังไม่ได้เซ็นกับใครทั้งนั้น\n\nและจะไม่เซ็นอะไรที่มีคำว่า 'ตลอดไป'\"\n\n— ยอดไลก์ 48,000 ภายในหนึ่งชั่วโมง\n\nข้อความส่วนตัวตามมาอีกหนึ่งข้อความ: \"เห็นโพสต์แล้วใช่ไหม …ไม่ต้องตอบก็ได้ แค่อยากให้คุณเห็นก่อนคนอื่น\"";
RG_CHAT.alicia=[
 {id:"al_live",x:[
  ["ไลฟ์เมื่อคืนคนดูสองหมื่น แต่คอมเมนต์ครึ่งหนึ่งถามว่า \"ผู้จัดการศิริชัยอยู่ไหน\"",[["บอกเขาว่าฉันกำลังทำงาน",1,"…บอกไปแล้ว คนดูกดผิดหวังรัวเลย"],["งั้นไลฟ์หน้าชวนฉันสิ",2,"ไม่ได้! …เดี๋ยวคนดูจะคิดไปเองว่าเรา… ไม่ได้ ๆ"],["ช่างคอมเมนต์เถอะ",0,"ช่างไม่ได้ค่ะ นั่นคืองานฉัน"]]],
  ["ทีมสปอนเซอร์ให้ฉันยิ้มใส่กล้องวันละสามชั่วโมง",[["เหนื่อยแย่เลย พักบ้างนะ",2,"…คุณเป็นคนแรกที่บอกให้ฉันพัก แทนที่จะบอกให้ยิ้มอีก"],["ยิ้มสวยอยู่แล้วนี่",1,"รู้ค่ะ …แต่ขอบคุณ"],["งานก็คืองาน",0,"…ใช่ งานก็คืองาน"]]],
  ["ไปซ้อมก่อนนะ ซ้อมจริง ไม่ได้ซ้อมถ่ายคลิป",[["ซ้อมดี ๆ",1,"แน่นอนค่ะ"],["ส่งคลิปซ้อมจริงมาให้ดูด้วย",2,"…คลิปที่ไม่มีใครเคยเห็น ส่งให้คุณคนเดียวนะ"],["โอเค",0,"บาย"]]]]},
 {id:"al_rin",x:[
  ["รินส่งตารางวิเคราะห์หมัดของฉันมาให้ สิบเจ็ดหน้า",[["รินชอบเธอนะ ถึงทำให้ขนาดนั้น",2,"…จริงเหรอ งั้นฉันจะอ่านทั้งสิบเจ็ดหน้าเลย"],["อ่านไหวเหรอ",1,"อ่านไปสองหน้า แล้วโทรถามรินที่เหลือ"],["เยอะไปไหม",0,"รินบอกว่านี่คือฉบับย่อ"]]],
  ["ฉันชวนรินไปกินบุฟเฟต์ เธอนับแคลอรี่ทุกจานเลย",[["นั่นคือรินแหละ",1,"ใช่ค่ะ แล้วเธอยังกินเยอะกว่าฉันอีก"],["เธอสองคนเข้ากันดีนะ",2,"…ฉันไม่เคยมีเพื่อนที่ไม่สนยอดวิวมาก่อน มันสบายใจดี"],["แล้วอร่อยไหม",0,"อร่อยค่ะ"]]],
  ["อย่าบอกรินนะว่าฉันเล่าให้ฟัง",[["ไม่บอกแน่นอน",1,"สัญญานะ"],["ช้าไปแล้ว รินรู้ทุกอย่าง",2,"…จริงด้วย รินคงคำนวณไว้ตั้งแต่แรกแล้ว"],["บอกไปแล้ว",0,"ผู้จัดการ!!"]]]]},
 {id:"al_hanuman",x:[
  ["ค่ายหนุมานมีลิงมาขโมยนวมทุกวัน วันนี้มันเอาไปทั้งคู่",[["ลิงลพบุรีขโมยผ้าพันมือค่ายเราไปเหมือนกัน",2,"ฮ่า ๆ งั้นตอนนี้ลิงที่นั่นคงตั้งค่ายมวยเองได้แล้ว"],["ค่ายชื่อหนุมานก็สมควรแล้ว",1,"…ตลกค่ะ ฉันหัวเราะออกเสียงเลยนะ"],["ทำไมไม่ไล่ไป",0,"ไล่ไม่ได้ค่ะ ลิงที่นี่เป็นเจ้าของเมือง"]]],
  ["ท่าหนุมานถวายแหวนของค่ายเรา ครูบอกว่าฉันทำสวยที่สุดในรอบสิบปี",[["สวยและแรงด้วย",2,"…คุณพูดคำว่าแรงก่อนสวย ฉันจะจำไว้"],["ครูตาถึง",1,"ครูตาถึงค่ะ"],["สวยอย่างเดียวชนะไม่ได้นะ",0,"…รู้ค่ะ ไม่ต้องย้ำ"]]],
  ["ว่าง ๆ มาค่ายหนุมานบ้างสิ ฉันจะพาเดินดู …ในฐานะเจ้าบ้านเฉย ๆ",[["ไปแน่นอน",2,"…ฉันจะไม่บอกทีมงาน จะได้ไม่มีกล้อง"],["พาทั้งค่ายไปได้ไหม",1,"ได้ค่ะ แต่ลิงจะชอบคุณมากกว่าฉันแน่ ๆ"],["ถ้าว่างนะ",0,"…ก็ได้"]]]]},
 {id:"al_mgr",x:[
  ["ฉันไล่ผู้จัดการส่วนตัวออกแล้ว คนที่บอกให้เซ็นสัญญานาคาลีก",[["ตัดสินใจถูกแล้ว",2,"…ฉันกลัวมาก แต่พอได้ยินคุณพูดแบบนี้ก็ดีขึ้น"],["แล้วใครจะดูแลงานต่อ",1,"ตอนนี้ฉันทำเองค่ะ รินช่วยดูสัญญาให้"],["กล้ามาก",1,"ใช่ไหมล่ะ!"]]],
  ["…ผู้จัดการค่ายศิริชัยรับดูแลนักมวยนอกค่ายบ้างไหมคะ ถามเล่น ๆ",[["ถ้าเป็นเธอ ยินดีเสมอ",2,"…ถามเล่น ๆ เฉย ๆ นะ! อย่าเข้าใจผิด! …แต่จำไว้แล้ว"],["ค่ายเราเล็กนะ",1,"ค่ายเล็กที่ชนะฉันได้ค่ะ"],["ไม่รับ",0,"…ก็แค่ถามเล่น"]]],
  ["ลืมที่ฉันถามไปเลยนะ!",[["ลืมไม่ได้แล้วล่ะ",2,"…งั้นก็จำไว้ก็ได้"],["โอเค ลืมแล้ว",0,"…ลืมเร็วจังนะ"],["ลืมแล้ว แต่จดไว้",1,"ผู้จัดการ!"]]]]},
 {id:"al_night",x:[
  ["คืนนี้ฉันไม่ได้ไลฟ์ นั่งดูหิ่งห้อยที่ริมน้ำคนเดียว",[["เหมือนคืนที่ล่องเรือเลย",2,"…คุณยังจำได้ ฉันนึกว่ามีแต่ฉันที่จำ"],["ไม่ไลฟ์ก็ดีนะ",1,"ใช่ค่ะ เงียบดี"],["ระวังยุงนะ",1,"ทายากันยุงแล้ว ฮ่า ๆ"]]],
  ["ถ้าวันหนึ่งไม่มีใครดูไลฟ์ฉันแล้ว คุณจะยังดูไหม",[["ดูอยู่แล้ว ถึงจะเป็นคนดูคนเดียว",2,"…คนดูคนเดียวก็พอแล้วค่ะ"],["คนดูไม่หายหรอก",1,"ตอบเลี่ยงนะ แต่ก็ขอบคุณ"],["ไม่รู้สิ",0,"…ตอบตรงไปไหม"]]],
  ["ไปนอนแล้ว อย่าส่งสติกเกอร์ตอบนะ ฉันจะได้ไม่ต้องตอบกลับ",[["(ส่งสติกเกอร์)",1,"…ตอบแล้ว พอใจไหม (สติกเกอร์หัวใจ)"],["ฝันดีนะ",2,"…ฝันดีค่ะ ผู้จัดการ"],["โอเค",0,"ราตรีสวัสดิ์"]]]]}];
CHAT.alicia=RG_CHAT.alicia;
/* v1.91.135 (Man): chats that only open once she has moved into the camp; the old problem chats close once that problem is behind her */
{const J=G=>!!(G.region&&G.region.joined),inJ=c=>G=>!!(J(G)&&G.region.joined[c]),notJ=c=>G=>!inJ(c)(G),L=c=>G=>!!(inJ(c)(G)&&G.region.lov&&G.region.lov[c]!=null);
for(const [c,id] of [["baibua","bb_vector"],["chaba","cb_naka"],["alicia","al_mgr"]]){const t=(RG_CHAT[c]||[]).find(x=>x.id===id);if(t)t.when=notJ(c);}
{const t=RG_CHAT.alicia.find(x=>x.id==="al_mgr");if(t){const w=t.when;t.when=G=>w(G)&&rgKritOut(G);}} /* v1.91.275: "I fired my manager" only once she has */
const ADD={
 baibua:[
  {id:"bb_j_room",when:inJ("baibua"),x:[
   ["ห้องหนูที่ค่ายหันไปทางดอยสุเทพเจ้า ตื่นมาเห็นวัดบนดอยทุกเช้า",[["เลือกห้องนั้นให้โดยเฉพาะ",2,"…จริงเหรอเจ้า หนูนึกว่าบังเอิญ"],["ชอบไหม",1,"ชอบเจ้า เหมือนอยู่บ้านอีกหลัง"],["เดี๋ยวติดผ้าม่านให้",1,"ไม่ต้องเจ้า หนูชอบแสงเช้า"]]],
   ["กะทิมาเคาะห้องหนูตั้งแต่ตีห้า ชวนไปวิ่งเจ้า",[["ไปวิ่งกับกะทิเถอะ จะได้สนิทกัน",2,"เจ้า วิ่งกับกะทิสนุกดี แต่เธอวิ่งเร็วมาก"],["ตีห้าเร็วไปไหม",1,"ที่บ้านหนูตื่นตีสี่ครึ่งทุกวันเจ้า ฮิ ๆ"],["บอกให้กะทิเบา ๆ บ้าง",0,"ไม่เป็นไรเจ้า หนูไม่ได้ว่าอะไร"]]],
   ["ขอบใจนะเจ้า ที่ไปรับหนูถึงท่าเสา",[["ไปรับกี่ครั้งก็ได้",2,"…ผู้จัดการพูดแบบนี้บ่อย ๆ หนูจะเขินจนซ้อมไม่ได้นะเจ้า"],["ยินดีต้อนรับสู่ค่ายศิริชัย",1,"เจ้า! หนูจะทำให้ค่ายภูมิใจ"],["ไม่ต้องขอบใจหรอก",1,"ต้องขอบใจสิเจ้า"]]]]},
  {id:"bb_j_spa",when:inJ("baibua"),x:[
   ["แม่ส่งรูปสปามาเจ้า ลูกค้าเต็มทุกห้องเลย",[["เพราะใบบัวปกป้องไว้ได้",2,"เพราะผู้จัดการกับทั้งค่ายช่วยกันเจ้า หนูคนเดียวทำไม่ได้"],["ดีใจกับแม่ด้วยนะ",1,"แม่ฝากขอบใจผู้จัดการด้วยเจ้า"],["วันหยุดไปนวดสักวัน",2,"มาได้เลยเจ้า หนูจะนวดให้เอง ไม่คิดเงิน"]]],
   ["ตอนนี้ไม่มีใครมาป่วนแล้วเจ้า หนูนอนหลับสนิทเป็นครั้งแรกในรอบปี",[["สมควรได้พักแล้ว",2,"…เจ้า ขอบใจนะ"],["ถ้ามีใครมาอีกบอกนะ",2,"หนูจะบอกผู้จัดการเป็นคนแรกเลยเจ้า"],["ดีแล้ว",1,"เจ้า"]]],
   ["คืนนี้หนูทำข้าวซอยให้ทั้งค่ายนะเจ้า",[["ข้าวซอยร้านลับนั่นเหรอ",2,"สูตรเดียวกันเจ้า! หนูไปขอสูตรป้าเจ้าของร้านมาแล้ว"],["ช่วยหั่นหอมให้",2,"เจ้า! มาครัวตอนหกโมงนะ"],["รอเลย",1,"เจ้า!"]]]]},
  {id:"bb_j_miss",when:L("baibua"),x:[
   ["ผู้จัดการอยู่ห้องข้าง ๆ แท้ ๆ แต่หนูก็ยังพิมพ์หาเจ้า",[["พิมพ์มาได้ทุกเมื่อ",2,"…เจ้า หนูชอบพิมพ์มากกว่าพูด เพราะหน้าไม่แดงให้เห็น"],["ออกมาคุยหน้าห้องก็ได้",2,"ไม่เอาเจ้า! กะทินั่งอยู่ตรงนั้น"],["คิดถึงเหมือนกัน",2,"…ไม่ได้บอกว่าคิดถึงสักหน่อย แต่ก็ใช่เจ้า"]]],
   ["พรุ่งนี้หนูชกนะเจ้า ขอกำลังใจหน่อย",[["บัวบานแล้วต้องชนะ",2,"ฮิ ๆ ใช้ชื่อท่าหนูให้กำลังใจหนูเหรอเจ้า ได้ผลนะ"],["ชกให้สนุก อย่าเจ็บตัว",2,"เจ้า หนูจะกลับมาครบทุกส่วน"],["สู้ ๆ",1,"เจ้า!"]]],
   ["ฝันดีนะเจ้า… บัวไปนอนแล้ว",[["ฝันดี บัว",2,"…เรียกแบบนั้นก่อนนอน หนูจะนอนไม่หลับเจ้า"],["พรุ่งนี้เจอกันตอนเช้า",1,"เจ้า ที่ลานซ้อมนะ"],["ฝันถึงด้วย",2,"บอกแล้วไงว่าหนูจะนอนไม่หลับเจ้า!"]]]]}],
 tabtim:[
  {id:"tt_j_camp",when:inJ("tabtim"),x:[
   ["พี่ผู้จัดการ! ข้อยติดผ้าไหมแม่ไว้เต็มห้องเลยเด้อ ห้องสวยที่สุดในค่าย!",[["ขอไปดูหน่อย",2,"มาเลยเด้อ! เก็บห้องแล้ว …เกือบเก็บแล้ว"],["สวยกว่าห้องพลอยไหม",2,"แน่นอน! อย่าบอกพลอยเด้อ ฮ่า ๆ"],["อย่าติดเยอะ เดี๋ยวไฟไหม้",0,"ผ้าไหมไม่ไหม้ง่ายเด้อ! …มั้ง"]]],
   ["พลอยสอนข้อยใช้ฮูกแล้วเด้อ บอกว่าเตะอย่างเดียวไม่พอ",[["พลอยกับทับทิมสองคนโคราชครองค่ายแล้ว",2,"ใช่! ทีมโคราชเด้อ!"],["ฟังพลอยไว้ดี",1,"ฟังอยู่เด้อ ถึงจะดุไปหน่อย"],["แต่เตะของทับทิมก็ดีอยู่แล้ว",1,"เนาะ! ข้อยก็คิดอย่างนั้น ฮ่า ๆ"]]],
   ["อยู่ค่ายนี้ม่วนกว่าที่คิดอีกเด้อ ขอบใจพี่เด้อ",[["ดีใจที่ทับทิมมา",2,"ข้อยก็ดีใจที่มาเด้อ! ม่วนอีหลี"],["ค่ายเสียงดังขึ้นเยอะเลย",1,"ฮ่า ๆ ก็ข้อยมาแล้วนี่!"],["ยังไม่ได้ทำอะไรเลย",1,"ทำเยอะแล้วเด้อ พี่ไม่รู้ตัวเอง"]]]]},
  {id:"tt_j_nil",when:inJ("tabtim"),x:[
   ["พี่นิลส่งสติกเกอร์มาให้ข้อยหนึ่งอัน! หนึ่งอันเด้อพี่!",[["ก้าวแรกแล้ว",2,"ใช่! เป็นรูปแมวส้ม… เขาจำได้ด้วยว่าข้อยชื่อแมวส้ม"],["ตอบกลับไปสิ",2,"ตอบแล้ว! ตอบไปสิบสติกเกอร์ ฮ่า ๆ"],["แค่สติกเกอร์เอง",0,"พี่บ่เข้าใจ! สำหรับพี่นิลมันเยอะมากเด้อ"]]],
   ["พี่เพชรถามว่าวันหยุดจะมาเยี่ยมค่ายได้ไหม",[["มาได้เลย ยินดีต้อนรับ",2,"เย้! ข้อยจะบอกเขาเลย จะพาไปกินส้มตำร้านหน้าค่าย"],["ให้มาซ้อมด้วยกันเลย",2,"โอ้ย อ้ายเพชรต้องชอบแน่ ๆ"],["ถามกะทิก่อน",0,"ทำไมต้องถามกะทิเด้อ ฮ่า ๆ ก็ได้"]]],
   ["สักวันข้อยอยากให้สามพี่น้องอยู่บนเวทีเดียวกันอีกเด้อ",[["วันนั้นจะมาถึง",2,"…ขอบใจเด้อพี่ ข้อยเชื่อพี่"],["เชียร์อยู่ข้างเวทีแน่นอน",2,"พี่ต้องนั่งแถวหน้าเด้อ!"],["ต้องรอนิลออกจากลีกนาคาก่อน",1,"อือ… ข้อยรู้ แต่รอได้เด้อ"]]]]},
  {id:"tt_j_love",when:L("tabtim"),x:[
   ["พี่ผู้จัดการ! ไลฟ์เมื่อคืนมีคนถามว่าพี่มีแฟนยัง ข้อยตอบไปแล้วเด้อ!",[["ตอบว่าอะไร",2,"ตอบว่ามีแล้ว! แฟนเตะเก่งมาก ฮ่า ๆ ก็ข้อยไง"],["อย่าไปตอบอะไรแปลก ๆ นะ",1,"ข้อยตอบแค่ว่ามีแล้ว! …กับยิ้มกว้าง ๆ"],["ทับทิมนี่นะ",2,"ข้อยนี่แหละเด้อ!"]]],
   ["คืนนี้พระจันทร์เต็มดวงเด้อ ออกมาดูหน้าค่ายกับข้อยไหม",[["ไปเดี๋ยวนี้เลย",2,"เร็วเด้อ! ข้อยเอาข้าวเหนียวมะม่วงมาด้วย"],["ขอเสร็จงานก่อน",1,"ได้เด้อ ข้อยรอ แต่อย่านานเด้อ"],["ง่วงแล้ว",0,"ไม่ได้! พระจันทร์ไม่รอเด้อ!"]]],
   ["ฝันดีเด้อ… อย่าฝันถึงคนอื่นเด้อ",[["ฝันถึงแมวส้มคนเดียว",2,"ฮ่า ๆ ดีมาก! ฝันดีเด้อ"],["ห้ามขู่สิ",1,"ไม่ได้ขู่! แค่เตือนเด้อ ฮ่า ๆ"],["ฝันดี",1,"ฝันดีเด้อ!"]]]]}],
 alicia:[
  {id:"al_j_camp",when:inJ("alicia"),x:[
   ["Morning. ห้องฉันไม่มีแอร์ แต่มีหน้าต่าง… ไม่เป็นไร I'll live.",[["เดี๋ยวติดแอร์ให้",1,"No no. ฉันอยากลองอยู่แบบนักมวยจริง ๆ สักครั้ง"],["หน้าต่างนั่นเห็นพระอาทิตย์ขึ้นสวยนะ",2,"…จริง ฉันตื่นมาดูเมื่อเช้า ไม่ได้เห็นแบบนี้มานานแล้ว"],["ทนไหวไหม",1,"I'm tougher than I look."]]],
   ["Rin ทำตารางซ้อมให้ฉัน มีกราฟด้วย Who does that?",[["รินไง",2,"Ha. Fair. ตารางดีด้วยนะ ดีกว่าที่ค่ายเก่าฉันอีก"],["ทำตามรินได้เลย",1,"Already am. เธอดุกว่าเทรนเนอร์ที่เกาหลีอีก"],["อย่าบอกรินว่าบ่น",1,"My lips are sealed."]]],
   ["ไม่มีใครสั่งให้ฉันยิ้มที่นี่ It's… weird. In a good way.",[["ยิ้มเมื่ออยากยิ้มก็พอ",2,"…Thank you. นั่นคือสิ่งที่ฉันต้องการมาตลอด"],["แต่ยิ้มแล้วสวยนะ",1,"Don't push it. …ขอบคุณ"],["ที่นี่ไม่ใช่เอเจนซี่",2,"Yeah. ที่นี่คือค่ายมวย I love it."]]]]},
  {id:"al_j_song",when:inJ("alicia"),x:[
   ["ฉันเขียนเพลงได้ครึ่งท่อนแล้ว ไม่มีใครเขียนให้ ฉันเขียนเอง",[["ขอฟังได้ไหม",2,"Not yet. เสร็จแล้วคุณเป็นคนแรกที่ได้ฟัง Promise."],["เกี่ยวกับอะไร",1,"เกี่ยวกับคนที่หนีมาเป็นนักมวย …Too obvious?"],["เก่งมาก",1,"Thanks. ยังไม่ได้ฟังเลยนะ ฮ่า"]]],
   ["ค่ายเพลงโทรมา บอกว่ามีงานคอนเสิร์ตรอ ถ้าฉันอยากกลับ",[["อยากกลับหรือเปล่า",2,"…ไม่ใช่ตอนนี้ ตอนนี้ฉันอยากชกให้จบซีซั่น"],["ทำได้ทั้งสองอย่าง",2,"Boxing and music. Why not both? คุณพูดเหมือนมาเบลล์เลย ฮ่า"],["อยู่ค่ายต่อเถอะ",1,"I'm staying. Don't worry."]]],
   ["แฟน ๆ เริ่มส่งรูปฉันใส่มงคลมาให้ ไม่ใช่รูปบนเวทีคอนเสิร์ตแล้ว",[["แฟนตัวจริงตามมาทุกที่",2,"…Yeah. พวกนั้นอยู่กับฉันตลอด ฉันโชคดี"],["มงคลเหมาะกับอลิเซียมาก",2,"I know, right? ฮ่า ๆ"],["ดีแล้ว",1,"Mm."]]]]},
  {id:"al_j_love",when:L("alicia"),x:[
   ["ขอโทษที่ทักดึก ฉันนอนไม่หลับ แค่อยากคุยกับคุณ",[["คุยได้ทุกเวลา",2,"…That's dangerous. ฉันจะทักทุกคืนนะ"],["เป็นอะไรหรือเปล่า",2,"Nothing's wrong. That's the weird part. ทุกอย่างดีเกินไป"],["พรุ่งนี้มีซ้อมเช้านะ",0,"Fine, fine. Good night, coach."]]],
   ["เพลงเสร็จแล้ว ชื่อเพลงเป็นชื่อค่ายนี้ Don't laugh.",[["ไม่หัวเราะ แต่ซึ้งมาก",2,"…Okay. คืนนี้ร้องให้ฟังคนเดียวนะ"],["ร้องให้ทั้งค่ายฟังเลย",1,"Maybe later. คนแรกต้องเป็นคุณ"],["ชื่อค่ายเป็นชื่อเพลงได้ด้วยเหรอ",1,"I can do anything. คุณก็รู้"]]],
   ["Good night. …คุณรู้ไหม คนที่อยู่ข้างฉันตอนไม่มีใครดูอยู่ นั่นแหละคนสำคัญ",[["จะอยู่ตรงนี้เสมอ",2,"I know. That's why it's you."],["ฝันดี อลิเซีย",1,"Good night."],["คนดูไลฟ์สามแสนก็นับนะ",0,"Ha. ไม่นับ"]]]]}],
 chaba:[
  {id:"cb_j_camp",when:inJ("chaba"),x:[
   ["ห้องอยู่ติดกับมะลิ มะลิคุยทั้งคืน",[["สนิทกันมากเลย",2,"…อือ ตั้งแต่เด็ก ฉานไม่ได้ว่า แค่ง่วง"],["ย้ายห้องไหม",0,"ไม่ ไม่ต้อง"],["อย่างน้อยไม่เหงา",2,"…จริง ไม่เหงา"]]],
   ["ทะเลไม่มี แต่แม่น้ำปิงก็พอได้",[["วันหยุดพาไปดูแม่น้ำ",2,"…ไป"],["คิดถึงทะเลไหม",2,"ทุกวัน แต่ไม่เป็นไร"],["เชียงใหม่หนาวนะ",1,"หนาว ฉานใส่สามชั้น"]]],
   ["ขอบใจ ที่ให้ฉานมา",[["ยินดีต้อนรับ ชบา",2,"…อือ"],["ทั้งค่ายดีใจ",2,"มะลิร้องไห้ตอนฉานมาถึง …ฉานก็เกือบ"],["ไม่ต้องขอบใจ",1,"ต้องขอบใจ"]]]]},
  {id:"cb_j_bro",when:inJ("chaba"),x:[
   ["พี่ส่งรูปมา เขาลงเรือได้แล้ว ขาไม่สั่น",[["ดีใจกับพี่ด้วย",2,"…ฉานก็ดีใจ ร้องไห้นิดหน่อย บอกใครไม่ได้"],["ชวนพี่มาค่าย",2,"พี่บอกว่าจะมาตอนน้ำลง …หรอย"],["ชบาช่วยพี่ได้มาก",1,"ไม่ใช่ฉาน พี่ทำเอง"]]],
   ["ไม่มีใครตามเรือฉานแล้ว ท่าเรือเงียบ",[["เพราะชบาสู้",2,"…เพราะไม่ได้สู้คนเดียว"],["ถ้ามีใครมาอีก บอกนะ",2,"บอก"],["ดีแล้ว",1,"อือ"]]],
   ["ฉานผูกเงื่อนใหม่ได้ สอนให้ไหม",[["สอนหน่อย",2,"มาลานซ้อม เอาเชือกมาด้วย"],["เงื่อนอะไร",1,"เงื่อนที่ไม่หลุด ถึงพายุมาก็ไม่หลุด"],["วันหลัง",0,"…อือ"]]]]},
  {id:"cb_j_love",when:L("chaba"),x:[
   ["นอนยัง",[["ยัง รอชบาทักอยู่",2,"…ไม่ได้รอสักหน่อย …รอเหรอ"],["กำลังจะนอน",1,"อือ นอน"],["ทำไมเหรอ",1,"ไม่มีอะไร แค่ถาม"]]],
   ["วันนี้ซ้อมเหนื่อย แต่พอเห็นหน้าหายเหนื่อย",[["พูดแบบนี้ด้วยเหรอ",2,"…ลบไม่ได้แล้ว ลืมไปเลย"],["เห็นหน้าทุกวันนะ",2,"ก็หายเหนื่อยทุกวัน"],["ไปพักเถอะ",1,"อือ"]]],
   ["ฝันดี คนของฉาน",[["ฝันดี ชบา",2,"…หรอย"],["คนของฉานเลยเหรอ",2,"ใช่ ผูกเงื่อนแล้ว ไม่หลุด"],["ฝันดี",1,"อือ"]]]]}]};
for(const c in ADD){RG_CHAT[c]=RG_CHAT[c]||[];for(const t of ADD[c])if(!RG_CHAT[c].some(x=>x.id===t.id))RG_CHAT[c].push(t);if(typeof CHAT!=="undefined")CHAT[c]=RG_CHAT[c];}}

/* ---------- v1.90 limit break: a fighter with every stat at 20 (Lv.20+) leaves camp for two weeks of training and comes back with a ceiling of 25 ---------- */
const LB_CAP=25;
const lbFull=f=>!!f&&ATTRS.every(([k])=>f.a[k]>=19.95);
const LB_COST=150000; /* v1.91.26 (Man): limit-break training should cost a lot */
function lbBlock(G,f){if(!G.region)return "บทศึกชิงเจ้าสี่ภาคยังไม่เปิด";if(stCap(f)>=LB_CAP)return "ทะลุขีดจำกัดแล้ว";if(!lbFull(f))return "ค่าพลังต้องเต็ม 20 ทุกช่อง";
  if((f.lvl||1)<20)return "ต้อง Lv.20 ขึ้นไป";if(isAway(G,f.id))return "ยังไม่อยู่ค่าย";if(f.injury)return "รอหายเจ็บก่อน";
  if(G.bookings.some(b=>(b.a===f.id||b.b===f.id)&&b.week>=G.week&&b.week<=G.week+2))return "มีไฟต์ในอีก 2 สัปดาห์ ยกเลิกหรือชกให้จบก่อน";
  const T=G.region.trip;if(T&&T.abs!=null&&T.abs-absWeek(G)<=2)return "ทั้งค่ายมีทริปภาคในอีก 2 สัปดาห์";if(G.cash<LB_COST)return `เงินไม่พอ · ต้องใช้ ${fmt(LB_COST)}`;return "";}
function lbCardHTML(f){if(!G.region||f.camp!=="player")return "";
  if(isAway(G,f.id)&&f.lbTrip)return `<div class="lbcard"><h4>✦ กำลังฝึกวิชา</h4><p class="meta">${esc(f.name)}กลับค่ายอีก ${awayLeft(G,f.id)} สัปดาห์ · ไม่ซ้อม ไม่รับไฟต์</p></div>`;
  if(stCap(f)>=LB_CAP||!lbFull(f))return "";const why=lbBlock(G,f);
  return `<div class="lbcard"><h4>✦ ทะลุขีดจำกัด</h4><p class="meta">ค่าพลังเต็ม 20 ทุกช่องแล้ว · ไปฝึกวิชานอกค่าย 2 สัปดาห์ (ไม่ซ้อม ไม่รับไฟต์) แล้วขีดจำกัดค่าพลังจะขึ้นเป็น ${LB_CAP}</p>
    <p class="meta">ค่าครู ค่าที่พัก ค่ากิน ค่าเดินทาง รวม <b class="goldt">${fmt(LB_COST)}</b></p>
    <p class="meta">ส่วนที่เกิน 20 โตช้ากว่าปกติ ต้องซ้อมกันอีกนาน</p>${why?`<p class="meta redt">${why}</p>`:""}<button class="btn primary" data-act="lbgo" data-v="${f.id}" ${why?"disabled":""}>ส่งไปฝึกวิชา ▸</button></div>`;}
const LB_GO={
 kati:[{n:"coach",t:"กะทิ ค่าพลังเต็มทุกช่องแล้ว ซ้อมที่ค่ายต่อก็ได้แค่รักษาไว้"},{n:"coach",t:"ครูรู้จักหลวงตารูปหนึ่งที่วัดบนดอยแถวอมก๋อย สมัยหนุ่มท่านเคยชกกับปู่ชัย ไปอยู่กับท่านสองสัปดาห์"},
  {n:"kati",f:"sad",t:"สองสัปดาห์… หนูไม่เคยห่างค่ายนานขนาดนั้นเลยค่ะ"}],
 mali:[{n:"coach",t:"มะลิ ค่าพลังเต็มทุกช่องแล้ว ที่ไชยามีครูมวยรุ่นเก่าที่ยังสอนย่างสามขุมแบบดั้งเดิมอยู่"},{n:"mali",f:"happy",t:"กลับไชยาเหรอคะ~ ยายต้องดีใจแน่ ๆ แต่มะลิจะคิดถึงทุกคนนะ!"}],
 rin:[{n:"coach",t:"ริน ตัวเลขของเธอสุดแล้ว ซ้อมแบบเดิมไม่ขึ้นอีก"},{n:"rin",f:"happy",t:"ฉันรู้ค่ะ และวางแผนไว้แล้ว กรุงเทพฯ สองสัปดาห์ ที่ค่ายที่ฉันโดนน็อกตอนอายุสิบเก้า"},
  {n:"rin",f:"sad",t:"ฉันจะขึ้นเวทีเดิมอีกครั้ง …ตัวแปรเดียวที่ฉันยังไม่เคยแก้"}],
 ploy:[{n:"coach",t:"พลอย ค่าพลังเต็มทุกช่องแล้ว กลับไปโคราชสักสองสัปดาห์ไหม ครูโทรคุยกับพ่อเธอแล้ว"},{n:"ploy",f:"sad",t:"ไม่ได้อยากกลับหรอก …แต่พ่อโทรมาถามทุกอาทิตย์ว่าลูกยังวิ่งขึ้นเขาไหวไหม"}],
 fah:[{n:"coach",t:"ฟ้า ค่าพลังเต็มทุกช่องแล้ว อยากไปฝึกที่ไหนสักสองสัปดาห์ไหม"},{n:"fah",f:"happy",t:"ดอยอินทนนท์! ฟ้าจะวิ่งขึ้นยอดทุกเช้า ไม่มีใครตามทันแน่นอน!"}]};
const LB_BACK={
 kati:[{n:"nar",t:"สองสัปดาห์ต่อมา กะทิเดินกลับเข้าค่ายตอนเช้ามืด ผิวคล้ำขึ้น มือพันผ้าขาวเก่า ๆ"},{n:"kati",f:"happy",t:"หลวงตาให้หนูตักน้ำขึ้นดอยวันละร้อยเที่ยว ไม่ได้ต่อยกระสอบเลยสักวันค่ะ"},
  {n:"kati",f:"sad",t:"วันสุดท้ายท่านบอกว่าปู่ชัยไม่ได้สอนหนูไม่ครบหรอก ท่าสุดท้ายปู่เก็บไว้ให้หนูหาเอง"},{n:"coach",t:"แล้วเจอหรือยัง"},{n:"kati",f:"happy",t:"ยังค่ะ แต่หนูรู้แล้วว่ามันไม่ได้อยู่ที่ยี่สิบ"}],
 mali:[{n:"nar",t:"มะลิกลับมาพร้อมกล่องโฟมใบใหญ่ ยายทำขนมจีนแกงไตปลาฝากมาทั้งค่าย"},{n:"mali",f:"happy",t:"ครูเฒ่าให้มะลิเดินย่างสามขุมบนคันนาทุกวัน จนวันสุดท้ายไม่ตกลงไปในโคลนเลยสักครั้ง~"},
  {n:"mali",f:"happy",t:"ตอนนี้มะลิเดินเข้าหาคู่ชกได้โดยไม่ต้องคิดแล้ว ขาไปเองเลยค่ะ!"}],
 rin:[{n:"nar",t:"รินกลับมาพร้อมสมุดเล่มใหม่ ทุกหน้าว่างเปล่า"},{n:"rin",f:"happy",t:"ฉันขึ้นเวทีเดิมแล้วค่ะ ครั้งนี้ไม่ได้นับอะไรเลย แค่ชก"},
  {n:"rin",f:"flustered",t:"ผลการทดลอง: ความกลัวลดลงประมาณเก้าสิบเปอร์เซ็นต์ …อีกสิบเปอร์เซ็นต์ฉันจะเก็บไว้เตือนตัวเอง"}],
 ploy:[{n:"nar",t:"พลอยกลับมาด้วยรองเท้าวิ่งคู่ใหม่ คู่เก่าพังคาเขา"},{n:"ploy",f:"happy",t:"พ่อจับเวลาวิ่งขึ้นเขาทุกวัน วันสุดท้ายพี่ชนะสถิติที่พ่อทำไว้ตอนหนุ่ม"},
  {n:"ploy",f:"flustered",t:"พ่อไม่ได้ชมหรอก …แค่ลบชื่อตัวเองออกจากกระดานแล้วเขียนชื่อพี่แทน"}],
 fah:[{n:"nar",t:"ฟ้ากลับมาพร้อมกาแฟดอยสิบถุง"},{n:"fah",f:"happy",t:"ฟ้าวิ่งขึ้นยอดดอยสิบสี่รอบ! รอบสุดท้ายเห็นพระอาทิตย์ขึ้นอยู่คนเดียว"},
  {n:"fah",f:"flustered",t:"…แล้วก็คิดถึงค่ายมากเลย ห้ามบอกใครนะ"},{n:"fah",f:"happy",t:"กาแฟนี่ฝากทุกคน! นายจ่ายคืนด้วยนะ!"}]};
const lbGo=(f)=>LB_GO[f.id]||[{n:"coach",t:`${f.name}ค่าพลังเต็มทุกช่องแล้ว ครูจะส่งไปฝึกกับครูมวยเก่าที่ครูรู้จักสองสัปดาห์`}];
const lbBack=(f)=>LB_BACK[f.id]||[{n:"nar",t:`${f.name}กลับมาจากการฝึกสองสัปดาห์ สายตานิ่งกว่าเดิม`},{n:"coach",t:"ไม่ต้องเล่า ครูเห็นจากวิธีเดินก็รู้แล้ว"}];
function lbStart(G,id){const f=G.F[id];if(!f||lbBlock(G,f))return;const who=LB_GO[id]?id:"coach";
  playScene([...lbGo(f).map(x=>({l:"casual",...x})),{n:"nar",t:`ให้${f.name}ไปฝึกวิชา 2 สัปดาห์ไหม?`,choice:[
    {t:`ไปเถอะ ค่ายรอได้ (${fmt(LB_COST)})`,fx:G2=>{if(G2.cash<LB_COST)return;G2.cash-=LB_COST;sendAway(G2,id,2,"train");G2.F[id].lbTrip=1;G2.log.push(`${f.name}ออกไปฝึกวิชานอกค่าย 2 สัปดาห์ · จ่าย ${fmt(LB_COST)}`);},then:[{n:who==="coach"?"coach":id,f:"happy",l:"casual",t:"แล้วเจอกันอีกสองสัปดาห์!"}]},
    {t:"ยังก่อน",then:[{n:"coach",t:"ได้ ครูไม่รีบ พร้อมเมื่อไรก็บอก"}]}]}],()=>{save();render();},{bg:"camp",look:"casual"});}
/* weekly: the homecoming, else the first time someone hits the ceiling Kru Daeng points it out */
function lbWeek(G,done){const R=roster(G).concat(Object.values(G.F).filter(f=>f.lbTrip&&f.camp==="player"&&!roster(G).includes(f)));
  const back=R.find(f=>f.lbTrip&&!isAway(G,f.id));
  if(back){playScene([...lbBack(back).map(x=>({l:"casual",...x})),{fx:G2=>{const f=G2.F[back.id];f.cap=LB_CAP;f.potential=Math.max(f.potential||14,LB_CAP);f.lbTrip=0;f.awayBack=true;
      for(const [k] of ATTRS)f.a[k]=Math.min(LB_CAP,f.a[k]+.2);f.morale=Math.min(100,(f.morale||0)+10);G2.log.push(`${f.name} ทะลุขีดจำกัด · ขีดจำกัดค่าพลัง 20 → ${LB_CAP}`);}},
    {n:"nar",t:`${back.name}ทะลุขีดจำกัด · ขีดจำกัดค่าพลัง 20 → ${LB_CAP} · ค่าพลังทุกช่อง +0.2 · กำลังใจ +10`}],()=>{save();done();},{bg:"camp",look:"casual"});return true;}
  const ready=roster(G).find(f=>!f.lbNote&&stCap(f)<LB_CAP&&lbFull(f)&&(f.lvl||1)>=20);
  if(ready){ready.lbNote=1;playScene([{n:"coach",t:`ผู้จัดการ ${ready.name}ซ้อมยังไงค่าพลังก็ไม่ขึ้นแล้ว เต็ม 20 ทุกช่อง`},{n:"coach",t:"ครูมีทางหนึ่ง ไปดูที่หน้าค่าพลังของเธอสิ"},
    {n:"nar",t:"ปลดล็อก: ทะลุขีดจำกัด · ดูได้ที่หน้านักมวย › ค่าพลัง"}],()=>{save();done();},{bg:"camp",look:"casual"});return true;}
  return false;}
/* ---------- v1.90 round 10: the Naka League team (names locked 18 Nov 2026 — see project doc claude/naka-league-team.md) ----------
   "Naka" is the family name of Krerk and Ladda only; the four team members are hired fighters from other disciplines.
   shape = stat offsets from the fitted level · grap/sub = takedown / submission game (0–20) · nlsk = the three skills the AI fires
   spl = special sheets (code effects if none) · td:1 = the throw sheet that plays on a takedown */
const NL={
 nia:{name:"ไนอา โอคาฟอร์",nick:"จังหวะกลองดำ",art:"มวยสากล",col:"#3a7bd5",sprite:"nl_nia",sty:"pressure",
  shape:{punch:3,kick:-6,knee:-5,elbow:-5,clinch:-4,guard:2,foot:3,counter:3,speed:2,iq:1},grap:0,sub:0,pfx:{dmg:{punch:.12},ctr:.04,evade:.02},
  nlsk:[{id:"nl_peek",name:"พีกอะบู",k:"def"},{id:"nl_liver",name:"ลิเวอร์ช็อต",k:"atk",w:"punch"},{id:"nl_dempsey",name:"เดมป์ซีย์โรล",k:"atk",w:"punch"}],
  spl:[{img:"nl_nia_special",w:"punch",def:"เดมป์ซีย์โรล",npc:1,p:.5}],tip:"หมัดไวและสวนเก่ง แต่ไม่เคยรับลูกเตะกับเข่า"},
 varya:{name:"วาร์ยา โซโคโลวา",nick:"หมีแดง",art:"แซมโบ้ + MMA",col:"#d43a3a",sprite:"nl_varya",sty:"inside",
  shape:{clinch:3,power:3,dur:2,stamina:1,kick:-3,foot:-2,speed:-1},grap:18,sub:15,tdName:["ดับเบิลเลก","ทุ่มสะโพก","ซูเพล็กซ์"],tdSty:["leg","hip","suplex"],subName:["ฮีลฮุก","นีบาร์"],pfx:{gnp:.25},
  nlsk:[{id:"nl_double",name:"ดับเบิลเลก",k:"td"},{id:"nl_suplex",name:"ซูเพล็กซ์",k:"td"},{id:"nl_heelhook",name:"ฮีลฮุก",k:"sub"}],
  spl:[{code:"suplex",def:"ซูเพล็กซ์",td:1}] /* v1.91.67 (Man): her signature throw is the suplex — code-animated from her own frames until a drawn suplex sheet arrives (the double-leg sheet nl_varya_special stays in the files) */,tip:"ทุ่มแรงและล็อกขาเก่ง · ถ้าดึงลงพื้นได้จะทุบไม่หยุด"},
 meili:{name:"เหม่ยลี่ แซ่ตั้ง",nick:"มังกรเยาวราช",art:"กังฟู",col:"#e0662a",sprite:"nl_meili",sty:"footwork",
  shape:{kick:4,speed:3,foot:2,punch:1,clinch:-4,knee:-3,dur:-2},grap:0,sub:0,pfx:{dmg:{kick:.12},evade:.02},
  nlsk:[{id:"nl_shadowless",name:"เตะไร้เงา",k:"atk",w:"kick"},{id:"nl_inch",name:"หมัดหนึ่งนิ้ว",k:"atk",w:"punch"},{id:"nl_crane",name:"ท่ากระเรียน",k:"def"}],
  spl:[{img:"nl_meili_kick",w:"kick",def:"เตะไร้เงา",npc:1,p:.5},{img:"nl_meili_special",w:"punch",def:"หมัดหนึ่งนิ้ว",npc:1,p:.5}],tip:"เตะเร็วและไกล · เข้าวงในแล้วเหลือแค่ครึ่งตัว"},
 rosa:{name:"Corazón Rosa",nick:"หัวใจสีชมพู",art:"ลูชาลิเบร",col:"#ea5aa0",sprite:"nl_rosa",sty:"power",
  shape:{clinch:3,stamina:3,dur:3,power:1,guard:-2,counter:-2,iq:-1},grap:15,sub:10,tdName:["เฮอริคานรานา","ดีดีที"],tdSty:["rana","ddt"],subName:["ลามิสติกา"],pfx:{regen:.05,dmg:{elbow:.08}},
  nlsk:[{id:"nl_hurricanrana",name:"เฮอริคานรานา",k:"td"},{id:"nl_mistica",name:"ลามิสติกา",k:"sub"},{id:"nl_moonsault",name:"มูนซอลต์",k:"atk",w:"elbow"}],
  spl:[{img:"nl_rosa_special",def:"เฮอริคานรานา",td:1}],tip:"อึดและทนมาก ชอบทุ่มโชว์คนดู · การ์ดเปิดบ่อย"},
 /* boss: three forms, one per round (Man 18 Nov 2026) — 1 hood: heavy · 2 hood off: fast and sharp · 3 blood mode: the Naka family's sports medicine,
    she punches herself to boil the blood — red skin, red eyes, furious, very fast */
 ladda:{name:"ลดา",nick:"อสรพิษสีเขียว",art:"MMA + มวยไทยสมัยใหม่",col:"#3ddc84",sprite:"nl_ladda_hood",phR:[1,1,2,2,3]/* v1.91.9 (Man): 5 rounds — hood 1–2 · no hood 3–4 · blood mode 5 */,hpX:45,hurt:{def:.4,ev:.1,sta:.5,rec:1.1,rnd:14},venom:{max:4,hp:.22,sta:.5,prey:.06}/* v1.91.284 (Man): plays with her prey — dodges more while the venom does the work */ /* v1.91.279 (Man): repeats the weak spot — poison-like drain */,
  shape:{elbow:2,knee:1,clinch:2,iq:2,comp:2},grap:16,sub:16,tdName:["ฉกขา","ฉกขาล้ม"],tdSty:["leg","leg"],subName:["รัดเหยื่อ","รัดเหยื่อหน้า"],pfx:{dmg:{elbow:.1},gnp:.15},
  nlsk:[{id:"nl_ld_double",name:"ฉกขา (Snake Dive)",k:"td"},{id:"nl_ld_superman",name:"ฉกอสรพิษ (Viper Strike)",k:"atk",w:"punch"},{id:"nl_ld_rnc",name:"รัดเหยื่อ (Constrictor)",k:"sub"}],
  phases:[{n:1,fst:"power",sprite:"nl_ladda_hood",dmg:1.18,hit:-.01,ini:-1,say:"งูขดรอเหยื่อ — ลดาดึงฮู้ดลงปิดครึ่งหน้า ยืนนิ่งไม่ขยับ… ทุกหมัดที่ออกมาหนักเหมือนค้อน"},
   {n:2,fst:"read",fall:"footwork",sprite:"nl_ladda",dmg:1,hit:.05,ini:3,ev:.04,say:"แผ่แม่เบี้ย — ลดาสะบัดฮู้ดทิ้ง ผมสีเขียวยาวสยายออกมา ตาสองสีวาวขึ้น ความเร็วเปลี่ยนไปทันที!"},
   {n:3,fst:"pressure",lvUp:1,sprite:"nl_ladda_blood",dmg:1.3,hit:.08,ini:4,ev:.03,self:5,blood:1,say:"ลดาต่อยหน้าตัวเองสองหมัด — วิชาแพทย์ของนาคากระตุ้นเลือด! ไอสีเขียวชมพูพลุ่งรอบตัว ตาข้างชมพูวาวขึ้นข้างเดียว เธอหัวเราะออกมา… Blood Venom!"}],
  spl:[{img:"nl_ladda_sp_superman",w:"punch",def:"ฉกอสรพิษ",npc:1,p:.55,ph:1},{img:"nl_ladda_sp_headkick",w:"kick",def:"เขี้ยวพิษ",npc:1,p:.55,ph:1},
   {img:"nl_ladda_sp_hoodnagapunch",w:"punch",def:"พญานาคฉก (Naga Fang)",npc:1,p:.9,ph:1,prey:1},{img:"nl_ladda_sp_hoodnagakick",w:"kick",def:"Naga Slash · หางนาคาฟาด",npc:1,p:.9,ph:1,prey:1},
   {img:"nl_ladda_sp_nagapunch",w:"punch",def:"พญานาคฉก (Naga Fang)",npc:1,p:.9,ph:2,prey:1},{img:"nl_ladda_sp_nagakick",w:"kick",def:"Naga Slash · หางนาคาฟาด",npc:1,p:.9,ph:2,prey:1}, /* v1.91.286 (Man's Phaya Naga art): once the venom is full she finishes the play with a naga strike */
   {img:"nl_ladda_sp_spinkick",w:"kick",def:"หางงูหวด",npc:1,p:.55,ph:2},{img:"nl_ladda_sp_backfist",w:"punch",def:"หางงูสะบัด",npc:1,p:.55,ph:2},
   {img:"nl_ladda_sp_bloodfist",w:"punch",def:"หมัดพิษ (Toxin Fist)",npc:1,p:.6,ph:3},{img:"nl_ladda_sp_bloodkick",w:"kick",def:"พิษพุ่ง (Venom Rise)",npc:1,p:.6,ph:3},{img:"nl_ladda_sp_bloodslam",def:"นาคารัดกระดูก (Naga Coil)",td:1,ph:3},{img:"nl_ladda_sp_awaken",def:"วิถีนาคา",awaken:1,ph:3}],
  tip:"เปลี่ยนร่างระหว่างไฟต์ · ยก 1–2 งูขดรอเหยื่อ (คลุมฮู้ด หนักแน่น) · ยก 3–4 แผ่แม่เบี้ย (ถอดฮู้ด เร็วมาก) · ยก 5 Blood Venom · ซ้ำจุดเดิมจนคู่ชกติดพิษ แล้วถอยวนรอให้พิษทำงาน"}};
const NL_ORDER=["nia","varya","meili","rosa","ladda"];
/* build (or refresh) a team member sized against `me`: she wins about `p` of 5-round bouts, never above the ceiling `ceil` */
/* v1.91.78 (Man): the Naka team and the regional champions talk in their own voice after a bout, not the generic NPC lines */
if(typeof POST_BUBBLE!=="undefined")Object.assign(POST_BUBBLE,{
 nl_nia:{win:["กลองยังไม่ทันจบเพลงเลย","จังหวะเธอช้ากว่าฉันครึ่งจังหวะ {foe}","ไปฝึกฟังจังหวะมาใหม่นะ"],lose:["…กลองฉันหลุดจังหวะ ครั้งเดียวก็พอให้แพ้","เธออ่านจังหวะฉันออก… ไม่เลว","ครั้งหน้าฉันเปลี่ยนเพลง"]},
 nl_varya:{win:["บนพื้น ไม่มีมวยไทยหรอก","ตบพื้นเร็วกว่าที่คิดนะ {foe}","หมีไม่ปล่อยของที่จับได้แล้ว"],lose:["…เธอไม่ยอมลงพื้น ฉลาด","ขาเธอแข็งกว่าที่ข้อมูลบอก","ครั้งหน้าฉันจะจับให้ได้ตั้งแต่ยกแรก"]},
 nl_meili:{win:["เห็นขาฉันไหม… ไม่เห็นสินะ","หนึ่งนิ้วก็พอแล้ว","กลับไปเยาวราชกินข้าวกันไหม ฉันเลี้ยง"],lose:["…ความเร็วอย่างเดียวไม่พอสินะ","อาจารย์ฉันคงบ่นยาว","เธอรับขาฉันได้ ใจถึงดี"]},
 nl_rosa:{win:["¡Olé! ล้มได้สวยที่สุดในโกดังนี้เลย","หัวใจสีชมพูไม่เคยหยุดเต้น!","อย่าเศร้าสิ ปรบมือให้ตัวเองหน่อย!"],lose:["¡Ay! …แพ้ก็ต้องโค้งให้สวย","หน้ากากฉันยังอยู่ แต่ใจยอมแล้ว","เธอทำให้คนดูตะโกนแทนฉัน ¡Bravo!"]},
 nl_ladda:{win:["ฮ่า… จบแล้วเหรอ","เลือดสีสวยดีนะ","ไรฝุ่นกัดยังเจ็บกว่าเลยน้า","ต่อไป ใครอีกล่ะ","นี่เหรอ ค่ายที่ทำให้แชมป์สี่ภาคปฏิเสธพ่อ… น่ารักจัง","ยังไม่ทันได้เล่นเลย","อ่อนกว่าที่ข้อมูลบอกนิดนึงนะ"],lose:["ฮ่า… เจ็บจัง สนุกดี","ข้อมูล…ไม่ครบ ฮ่า ๆ ชอบจัง","ครั้งหน้าฉันจะเล่นด้วยให้นานกว่านี้นะ"]} /* v1.91.293: her cheerful-psycho voice */,
 baibua:{win:["ขอบคุณที่ไม่ถอยนะ {foe}","ศอกท่าเสายังคมอยู่","ครั้งหน้ามาอีกนะเจ้า"],lose:["…หนูต้องกลับไปซ้อมใหม่","เธอเก่งขึ้นจริง ๆ","ไม่เป็นไร พ่อคงเข้าใจ"]},
 tabtim:{win:["คักแท้! ยังไม่ถึงเวลาของเธอ","แพ้แล้วอย่าร้องนะ ทับทิมก็เคยแพ้","ไปกินส้มตำกันไหม ทับทิมเลี้ยง"],lose:["โอ๊ย! เจ็บแต่สนุก","แพ้แล้วก็ต้องยอมรับ เธอแรงจริง","รอบหน้าทับทิมเอาคืนแน่"]},
 alicia:{win:["ปิดกล้องได้แล้วค่ะ จบแล้ว","ฉันไม่ได้ชนะเพราะหน้าตานะ","ขอบคุณที่ชกจริงกับฉัน"],lose:["…ปิดกล้องก่อน ขอเวลาห้านาที","เธอไม่สนกล้องเลยสินะ ดีแล้ว","ครั้งหน้าฉันไม่แพ้แล้วค่ะ"]},
 chaba:{win:["…อีกนิดเดียว","ลุกได้ ก็ลุก","ซ้อมอีก"],lose:["…เจ็บ ดี","เธอไม่หยุด เหมือนคลื่น","…ครั้งหน้า"]}});
function nlFighter(G,k,me,p,ceil,leg){const D=NL[k],id="nl_"+k;let f=G.F[id];
  if(!f){f=baseFighter(id,mkNPC(id,D.name,"X",14,mulberry32(hashStr(id)),2));f.camp="quest";f.div="X";G.F[id]=f;}
  Object.assign(f,{name:D.name,full:D.name,color:D.col,grap:D.grap,sub:D.sub,tdName:D.tdName,tdSty:D.tdSty||null,subName:D.subName,pfx:D.pfx,nlsk:D.nlsk,spl:D.spl.length?D.spl:null,nl:k,lvUpd:0,phases:D.phases||null,phR:D.phR||null,rgSty:D.sty||null,hpX:D.hpX||0,hurt:D.hurt||null,venom:D.venom||null});
  if(D.sprite)f.sprite=D.sprite;f.fatigue=0;f.injury=0;f.morale=75;f.lvl=RG_LV.nl[k]||45;f.fixLv=1/* v1.91.290 (Man): Naka members Lv.45–50, Ladda Lv.59 (60 in Blood Venom) — the label only, strength is RG_FIX */;
  const setT=T=>{f.vet=0;for(const [a] of ATTRS)f.a[a]=Math.max(1,Math.min(20,T-.6+(D.shape[a]||0)));liftOpponent(f,T,20);};
  {const T=RG_FIX.nl[k]+(leg?(k==="ladda"?LEG_UP.l:LEG_UP.n):0)+rgTierT(G);setT(T);f.nlT=T;}if(leg)f.lvl+=2;f.leg=!!leg;return f;} /* v1.90.21: fixed strength (p and ceil kept only for the old dev calls) */
function nlTest(k){const me=roster(G).filter(f=>!isAway(G,f.id)).sort((a,b)=>effOvr(G,b)-effOvr(G,a))[0];if(!me)return;
  const o=nlFighter(G,k,me,k==="ladda"?.25:.4,RG_LADDER.champ(3,0)+(k==="ladda"?.5:0));
  const b={id:"nltest"+Date.now(),a:me.id,b:o.id,week:G.week,tier:"exhibition",rounds:5,win:0,lose:0,bg:"bg_naka_underground.webp",nltest:1};G.bookings.push(b);save();openFight(b,()=>{G.bookings=G.bookings.filter(x=>x.id!==b.id);save();render();});}
/* ===================== round 11: cups 2–3 story, the closing ceremony, the underground final (v1.91.20) ===================== */
const RG_DEAL_CASH=200000;
/* the week after the second cup: dinner with Khun Krerk */
function rgCup2(G){const R=G.region,rin=rgIn(G,"rin");return [
 {n:"nar",bg:"camp",t:"บัตรเชิญสีทองมาถึงค่าย คุณเกริกขอเลี้ยงข้าวผู้จัดการแบบสองต่อสอง ที่ห้องอาหารชั้นบนสุดของตึกนาคาเอเนอร์จี้"},
 {n:"nar",bg:"krerk_dinner",show:[{id:"npc:krerk"}],t:"โต๊ะยาวนั่งได้ยี่สิบคน แต่วางจานไว้แค่สองชุด กระจกรอบห้องมองเห็นกรุงเทพฯ ทั้งเมือง"},
 {n:"npc",who:"คุณเกริก",t:(R.cups||[]).length>=2?"ได้ถ้วยสองใบในศึกเดียว ค่ายเล็กแบบนี้ผมไม่เห็นมานานแล้วครับ":"ค่ายเล็ก ๆ จากเชียงใหม่ ชกถึงระดับภาคได้ ผมไม่เห็นมานานแล้วครับ"},
 {n:"npc",who:"คุณเกริก",t:"ผมเองก็เคยชกครับ ทีมชาติ ปีนั้นตั๋วโอลิมปิกอยู่ในมือแล้ว"},
 {n:"npc",who:"คุณเกริก",t:"สามสัปดาห์ก่อนเดินทาง รถตู้ของทีมเสียหลักกลางถนน เข่าผมแตกสามชิ้น หมอบอกว่าเดินได้ก็บุญแล้ว"},
 {n:"npc",who:"คุณเกริก",t:"คืนนั้นผมเสียมากกว่าเข่าครับ… แต่เรื่องนั้นไม่ใช่เรื่องที่จะเล่าบนโต๊ะอาหาร"},
 {n:"npc",who:"คุณเกริก",t:"ไม่มีใครผิดครับ ฝนตก ถนนลื่น… มันคือโชค แค่นั้นเอง"},
 {n:"npc",who:"คุณเกริก",t:"ตั้งแต่วันนั้นผมสัญญากับตัวเองว่า จะไม่ยอมให้โชคตัดสินชีวิตนักมวยคนไหนอีก เงิน ข้อมูล วิทยาศาสตร์ ผมจะคุมทุกอย่างเอง"},
 {n:"nar",t:"เขาเลื่อนแฟ้มสีเขียวทองมาตรงหน้า บนปกเขียนว่า \"สัญญาพันธมิตร\""},
 {n:"npc",who:"คุณเกริก",t:`ผมอยากเป็นพันธมิตรกับค่ายศิริชัยครับ ${fmt(RG_DEAL_CASH)} วันนี้เลย แลกกับสิทธิ์เป็นตัวแทนดูแลนักมวยของคุณ ตั้งแต่ข้าวทุกมื้อ ไปจนถึงข้อมูลทุกหมัด`},
 {n:"nar",t:"แฟ้มสีเขียวทองวางอยู่ตรงหน้า",choice:[
   {t:"รับไว้",fx:G2=>{G2.region.c2="deal";G2.cash+=RG_DEAL_CASH;},then:[
     {n:"npc",who:"คุณเกริก",t:"ตัดสินใจได้ดีครับ ผมจะดูแลค่ายศิริชัยให้ดีที่สุด"},
     rin?{n:"rin",f:"sad",l:"casual",t:"…ขอฉันอ่านสัญญาก่อนเซ็นนะคะ อย่างน้อยฉันจะได้รู้ว่าเราเพิ่งขายอะไรไป"}:{n:"coach",t:"เงินก้อนโตขนาดนี้ ข้าไม่เคยเห็นใครให้ฟรี ๆ หรอกนะ"}]},
   {t:"ขอคิดดูก่อน",fx:G2=>{G2.region.c2="later";},then:[
     {n:"npc",who:"คุณเกริก",t:"ได้เลยครับ ประตูผมเปิดไว้เสมอ"}]},
   {t:"ปฏิเสธ",fx:G2=>{G2.region.c2="no";},then:[
     {n:"npc",who:"คุณเกริก",t:"เสียดายครับ… แต่ผมเคารพ"},
     {n:"nar",t:"เขายังยิ้มเหมือนเดิม แต่มือที่ดึงแฟ้มกลับไปกำแน่นจนข้อนิ้วขาว"}]}]},
 {n:"nar",t:"ระหว่างรอลิฟต์ลง ประตูลิฟต์ฝั่งตรงข้ามกำลังปิด ในลิฟต์มีผู้หญิงผมสีเขียวยืนอยู่คนเดียว ประตูปิดก่อนจะเห็นหน้าชัด"},
 {fx:()=>{R.c2=R.c2||"later";}}];}
/* the week after the third cup: Pailin "forgets" a tablet */
function rgCup3(G){const R=G.region,rin=rgIn(G,"rin"),ploy=rgIn(G,"ploy"),kati=rgIn(G,"kati");return [
 {n:"nar",bg:"camp",t:"คืนฝนตก ไพลินยืนอยู่หน้าประตูค่าย ไม่ได้กางร่ม"},
 {n:"pailin",f:"sad",t:"ฉันไม่ได้มาหาใครนะ แค่ผ่านมา"},
 {n:"nar",t:"เธอยื่นแท็บเล็ตของเวกเตอร์มาให้ หน้าจอเปิดค้างไว้สามไฟล์"},
 {n:"nar",t:"ไฟล์แรกคือร่างสัญญานาคาลีกฉบับเต็ม ไฟล์ที่สองคือสลิปโอนเงินจากนาคาเอเนอร์จี้เข้าบัญชีเวกเตอร์ทุกเดือนตั้งแต่ปีก่อน ไฟล์ที่สามเป็นคลิปวิดีโอ"},
 {n:"nar",bg:"naka_lab",t:"ในคลิป ผู้หญิงสี่คนจากศาสตร์ต่างกันซ้อมอยู่บนเบาะ มวยสากล แซมโบ้ กังฟู มวยปล้ำลูชา และคนที่ห้าใส่ฮู้ดดำขลิบเขียว จับคู่ซ้อมล้มทีละคน"},
 {n:"pailin",f:"sad",t:"ทุนวิจัย ค่าแล็บ ค่าอุปกรณ์… ฉันคิดว่าเขาให้เพราะเชื่อในวิทยาศาสตร์การกีฬาเหมือนฉัน"},
 {n:"pailin",f:"sad",t:"แต่เขาเอาข้อมูลทุกไฟต์ที่ฉันเก็บ ไปสร้างคนคนนั้น"},
 ...rgIf(ploy,[{n:"ploy",f:"sad",l:"casual",t:"พี่…"},{n:"pailin",f:"sad",t:"ไม่ต้องพูดอะไร พลอย พี่รู้ว่าพี่โง่"},{n:"ploy",l:"casual",t:"พี่ไม่ได้โง่ พี่แค่เชื่อคนผิด…ครั้งเดียว"}]),
 rin?{n:"rin",f:"sad",l:"casual",t:"ข้อ 14.3 ของสัญญานาคาลีก ครอบคลุมข้อมูลที่ได้มาจากเวกเตอร์ด้วยค่ะ แปลว่าข้อมูลของทุกค่ายที่เวกเตอร์เคยชกด้วย"}:{n:"coach",t:"ข้อมูลของทุกค่ายที่เวกเตอร์เคยชกด้วย… อยู่ในมือนาคาหมดแล้วสินะ"},
 {n:"coach",bg:"camp",t:"รวมค่ายเราด้วย"},
 /* v1.91.23 (Man): the money behind Phayak Thong is Krerk's — revealed on the same tablet */
 {n:"nar",t:"ท้ายร่างสัญญามีภาคผนวกอีกหนึ่งหน้า หัวกระดาษเขียนว่า \"ค่ายในเครือนาคาเอเนอร์จี้\" ชื่อแรกคือเวกเตอร์ ชื่อที่สองคือค่ายพยัคฆ์ทอง เชียงใหม่"},
 {n:"nar",t:"ช่องวันที่เริ่มถือหุ้นของพยัคฆ์ทอง ตรงกับเดือนที่ปู่ชัยจากไป"},
 {n:"pailin",f:"sad",t:"หน้านี้ฉันไม่เคยเปิดเลย… ฉันเซ็นแค่หน้าที่มีชื่อเวกเตอร์"},
 ...rgIf(ploy,[{n:"ploy",f:"sad",l:"casual",t:"ผ้าพันมือสปอนเซอร์ที่ค่ายบังคับให้พี่ใช้มาตลอด… ลายตรงข้อมือนั่นคือหางนาค"}]),
 ...rgIf(rin,[{n:"rin",f:"sad",l:"casual",t:"ปีที่เถ้าแก่สั่งให้น้องที่เจ็บขึ้นชก… เป้าผลงานที่เขาเอามากดดันทุกคน มีคนส่งมาให้เขาอีกทีค่ะ"}]),
 {n:"coach",t:"พอปู่ชัยไม่อยู่ เด็กเราย้ายไปพยัคฆ์ทองหมดภายในปีเดียว… ข้านึกมาตลอดว่าเป็นเรื่องเงินธรรมดา"},
 ...rgIf(kati,[{n:"kati",f:"sad",l:"casual",t:"หนูนึกว่าทุกคนแค่ไม่อยากอยู่ค่ายร้าง… ที่แท้มีคนอยากให้ค่ายเราร้างตั้งแต่แรก"}]),
 {n:"nar",t:"ผู้จัดการนึกถึงคำพูดบนโต๊ะอาหารชั้นบนสุดของตึกนาคา \"ค่ายเล็กแบบนี้ผมไม่เห็นมานานแล้วครับ\" …เขาเห็นมาตลอด"},
 R.c2==="deal"?{n:"coach",t:"แล้วแฟ้มสีเขียวทองที่เราเซ็นไป… ตอนนี้ชื่อค่ายเราก็อยู่ในหน้านั้นด้วย"}:{n:"coach",t:"แฟ้มสีเขียวทองที่เขายื่นให้ผู้จัดการ… ก็คือรอบที่สองของเรื่องเดิม"},
 {n:"pailin",t:"ฉันไม่ได้มาเตือนพวกเธอนะ แค่ลืมแท็บเล็ตไว้ตรงนี้ เดี๋ยวพรุ่งนี้ค่อยส่งคืนก็ได้"},
 {n:"nar",t:"ไพลินเดินกลับไปในสายฝน ไม่หันมาอีกเลย"},
 {fx:()=>{R.c3="seen";}}];}
/* who in the camp the regional champion likes best: the one who says the camp's name at the ceremony */
const RG_CLOSE_SAY={baibua:"ค่ายมวยยืนด้วยลำแข้งตัวเองได้เจ้า หนูเห็นมากับตา ค่ายศิริชัยไงเจ้า",tabtim:"ค่ายศิริชัยบ่มีเงินมาก แต่ชกให้กันจนสุดใจ ทับทิมเห็นมาแล้วเด้อ",
 alicia:"ฉันอยากชกแบบค่ายศิริชัยค่ะ ที่ที่ไม่มีใครขอให้ฉันยิ้มให้กล้อง",chaba:"…อยากอยู่ค่ายที่ซ่อมรั้วกันเอง"};
/* after the fourth cup (or once the tournament has run its course): Naka League, the refusals, Ladda */
function rgClose(G){const R=G.region,fah=rgIn(G,"fah"),rin=rgIn(G,"rin"),kati=rgIn(G,"kati");
 const fav=["baibua","tabtim","alicia","chaba"].sort((a,b)=>((R.meet||{})[b]||0)-((R.meet||{})[a]||0))[0];
 const four=["baibua","tabtim","alicia","chaba"].map(id=>({id,l:"fight",f:"happy"})),tense=["baibua","tabtim","alicia","chaba"].map((id,i)=>({id,l:"fight",f:"angry"})); /* v1.91.90 (Man): the scheme is out in the open — they refuse with their heads up, not in tears */
 /* v1.91.74 (Man): a real closing ceremony first (many guests, ceremony talk), Krerk as the host who backs the provincial and regional rings —
    no signing on stage; the four champions walk over afterwards to say no, and Krerk hands it to Ladda. Tense, no smiling faces; the beatings are text only. */
 return [
 {n:"nar",bg:"closing_ceremony",show:[],t:"พิธีปิดศึกชิงเจ้าสี่ภาค ห้องโถงใหญ่กลางกรุงเทพฯ แขกเต็มทุกโต๊ะ ทั้งผู้แทนการกีฬาจังหวัด นายสนามจากสี่ภาค ครูมวยรุ่นเก่า และค่ายที่เข้าร่วมทั้งหมด"},
 {n:"npc",who:"พิธีกร",img:"gala_mc_hype",t:"ขอเสียงปรบมือให้แชมป์ทั้งสี่ภาคครับ! ภาคเหนือ ใบบัว · ภาคอีสาน ทับทิม · ภาคกลาง อลิเซีย · ภาคใต้ ชบา"},
 {n:"nar",show:four,t:"ทั้งสี่คนขึ้นเวทีรับโล่เกียรติยศพร้อมกัน แสงแฟลชสว่างทั้งห้อง ครูมวยรุ่นเก่าลุกขึ้นปรบมือให้ทีละโต๊ะ"},
 {n:"npc",who:"ผู้แทนการกีฬา",t:"มวยจังหวัดและมวยภาคคือรากของมวยไทยครับ ขอบคุณค่ายเล็กค่ายใหญ่ทุกค่าย และขอบคุณเจ้าภาพที่สนับสนุนเวทีภูมิภาคมาตลอดสามปี"},
 {n:"npc",who:"คุณเกริก",t:"ผมเป็นแค่คนจ่ายค่าไฟให้เวทีครับ ส่วนคนที่ทำให้ศึกนี้มีความหมาย คือนักมวยกับครูมวยทุกคนในห้องนี้"},
 {n:"npc",who:"คุณเกริก",t:"เวทีจังหวัดและเวทีภาคจะยังอยู่ นาคาจะสนับสนุนต่อทุกปีครับ ผมสัญญา"},
 {n:"npc",who:"คุณเกริก",t:"แต่ผมมีความฝันของผมเองด้วย… นาคาลีก ลีกที่รวมนักสู้ที่แข็งแกร่งที่สุด ทุกศาสตร์ ไว้บนเวทีเดียว"},
 {n:"npc",who:"คุณเกริก",t:"ผมเชิญแชมป์ทั้งสี่คนไว้แล้ว ไม่ต้องตอบบนเวทีนะครับ คืนนี้เป็นคืนของพวกเธอ"},
 {n:"nar",show:[],t:"งานเลี้ยงดำเนินต่อไป จนห้องเริ่มบางตา"},
 {n:"nar",show:tense,t:"แล้วแชมป์ทั้งสี่ก็เดินมาหยุดตรงหน้าโต๊ะของคุณเกริกพร้อมกัน ห้องที่ยังเหลือคนอยู่เงียบลงทีละโต๊ะ"},
 {n:"baibua",f:"angry",l:"fight",t:"ขอบคุณที่ดูแลเวทีภาคมาตลอดเจ้า แต่หนูไม่เข้าลีก ค่ายบัวท่าเสายังมีหนูอยู่ และหนูไม่ขายมัน"},
 {n:"tabtim",f:"happy",l:"fight",t:"ทับทิมก็ไม่เข้า! น้องชายอ่านสัญญาข้อสิบสี่ให้ฟังแล้ว ไม่หลอกกันง่าย ๆ หรอกเด้อ"},
 {n:"alicia",f:"angry",l:"fight",t:"ฉันจะไม่เซ็นอะไรที่มีคำว่า \"ตลอดไป\" ค่ะ ไม่ว่าจะเป็นของใคร"},
 {n:"chaba",f:"angry",l:"fight",t:"…ไม่เข้า"},
 {n:fav,f:"angry",l:"fight",t:RG_CLOSE_SAY[fav]},
 {n:"nar",show:[{id:"npc:krerk"}],t:"คุณเกริกฟังจนจบโดยไม่ขัด แล้ววางแก้วลงบนโต๊ะเบา ๆ"},
 {n:"npc",who:"คุณเกริก",t:"ผมเคารพการตัดสินใจครับ แต่ลีกของผมต้องแข็งที่สุด และคนจะเชื่อแบบนั้นได้ ก็ต้องเห็นกับตา"},
 {n:"npc",who:"คุณเกริก",t:"ลดา นาคา"},
 {n:"nar",show:[{id:"lada",l:"casual",f:"glow"}],t:"ผู้หญิงใส่ฮู้ดดำซับในสีชมพูลุกจากโต๊ะมุมห้อง ฮู้ดคลุมครึ่งหน้า ปอยผมสีเขียวโผล่ข้างแก้ม เธอเดินมาพลางฮัมเพลง ยิ้มกว้างให้ทุกโต๊ะที่เดินผ่าน เหมือนมาเที่ยวงานวัด ไม่มองพ่อเลยสักครั้ง"},
 /* v1.91.285 (Man): someone has to know who she is — Rin, the camp's data girl, recognises her from the international circuit */
 ...(rin?[{n:"rin",f:"surprised",l:"fight",t:"ผมสีเขียว ตาสองสี… ไม่ผิดแน่ค่ะ อสรพิษสีเขียว"},
  {n:"rin",f:"surprised",l:"fight",t:"นักสู้ MMA หญิงระดับอินเตอร์ อันดับต้น ๆ ของโลกในรุ่น ชกเวทีต่างประเทศมาสามปี ยังไม่มีคู่ชกคนไหนอยู่ครบยก… ในวงการเรียกเธอว่าเครื่องจักรสังหาร"},
  {n:"rin",f:"sad",l:"fight",t:"ไม่เคยมีใครรู้ว่าเธอมาจากไหน… ไม่คิดเลยว่าจะเป็นลูกสาวคุณเกริก"}]
  :[{n:"coach",t:"อสรพิษสีเขียว… นักสู้ MMA ระดับโลกที่ไม่มีใครรู้ว่ามาจากไหน ที่แท้ก็เป็นลูกสาวคุณเกริก"}]),
 {n:"npc",who:"คุณเกริก",t:"จัดการ"},
 {n:"lada",f:"happy",l:"casual",t:"ขึ้นมาพร้อมกันสี่คนเลยนะ ทีละคนมันจบเร็วไป ไม่สนุกเลย… เลือดใครสีสวยสุดน้า"},
 fah?{n:"fah",f:"surprised",l:"fight",t:"เดี๋ยวสิ! นี่มันงานเลี้ยงนะ!"}:{n:"coach",t:"เดี๋ยวก่อน! นี่มันงานเลี้ยง"},
 rin?{n:"rin",f:"surprised",l:"fight",t:"ผู้จัดการคะ อย่าให้พวกเธอขึ้น… ไม่มีกรรมการ ไม่มีหมอ"}:{n:"coach",t:"อย่าขึ้นไป! ไม่มีกรรมการ ไม่มีหมอ"},
 {n:"nar",show:[],t:"สายไปแล้ว แชมป์สี่คนมองหน้ากัน ไม่มีใครยอมรุมคนคนเดียว ใบบัวถอดรองเท้า ลอดเชือกขึ้นไปก่อนใคร",cut:"ladda"},
 {n:"nar",show:[],t:"เวทีเงียบกริบ แชมป์สี่ภาคนอนอยู่คนละมุม ใบบัวไอจนตัวงอ ทับทิมกุมเข่า อลิเซียหายใจไม่ทัน ชบาพยายามลุกเป็นครั้งที่สาม แล้วทรุดลงอีก"},
 {n:"nar",show:[],t:"เลือดซึมจากมุมปากลดาตรงที่ศอกใบบัวเฉียด เธอแตะมันด้วยปลายนิ้ว แล้วหัวเราะออกมา เสียงหัวเราะที่ทำให้คนทั้งห้องถอยหลังไปครึ่งก้าว",
  choice:[{t:"วิ่งขึ้นเวทีไปพยุงแชมป์ลงมา",fx:G2=>{for(const c of ["baibua","tabtim","alicia","chaba"])rgMeet(G2,c,2);},then:[
    {n:"nar",show:[],t:"คุณลอดเชือกขึ้นไปพยุงใบบัว พาดแขนเธอไว้บนบ่า สาว ๆ ในค่ายตามขึ้นมาช่วยพยุงอีกสามคนลงจากเวที"},
    {n:"baibua",f:"sad",l:"fight",t:"…หนูยังลุกไหว… ยังไหว"}]},
   {t:"ก้าวขึ้นไปยืนขวางหน้าลดา",fx:G2=>{rgMeet(G2,"chaba",3);for(const c of ["baibua","tabtim","alicia"])rgMeet(G2,c,1);R.closeFace=1;},then:[
    {n:"nar",show:[{id:"lada",l:"casual",f:"angry"}],t:"คุณก้าวขึ้นไปยืนระหว่างลดากับชบา ลดาหันมามอง ตาข้างชมพูข้างฟ้านิ่งสนิท แต่มุมปากยังยิ้ม"},
    {n:"lada",f:"happy",l:"casual",t:"อ้าว คุณไม่ใช่นักมวยนี่นา… ตัวบางแค่นี้ ต่อยทีเดียวก็หักแล้วมั้ง"},
    {n:"lada",f:"happy",l:"casual",t:"แต่ไม่ถอยด้วย… น่ารักจัง ชื่ออะไรเหรอ ฉันจะจำไว้นะ"},
    {n:"chaba",f:"sad",l:"fight",t:"…ไม่ต้อง ชบาลุกเองได้"}]},
   ...(fah?[{t:"คว้าแขนฟ้าไว้ ไม่ให้ขึ้นเวที",fx:G2=>{add(G2,"fah","trust",3);for(const c of ["baibua","tabtim","alicia","chaba"])rgMeet(G2,c,1);},then:[
    {n:"fah",f:"angry",l:"fight",t:"ปล่อยฟ้า! ฟ้าจะขึ้นไปต่อยมันให้—"},
    {n:"nar",show:[],t:"คุณไม่ปล่อย ฟ้าดึงสุดแรงอยู่สามที แล้วหยุด มือที่กำแน่นค่อย ๆ คลายลง"},
    {n:"fah",f:"sad",l:"fight",t:"…ไม่ใช่วันนี้ใช่ไหม ฟ้ารู้ ฟ้ารู้แล้ว"}]}]:[])]},
 {n:"npc",who:"คุณเกริก",t:"ผมไม่ได้ดูถูกเวทีภาคครับ ผมจ่ายให้มันทุกบาท ผมรักมัน… แต่คืนนี้ทุกคนเห็นแล้ว ว่าที่สุดของการต่อสู้หน้าตาเป็นยังไง"},
 {n:"nar",show:[{id:"npc:krerk"}],t:"ทั้งห้องหันมามองคุณ",choice:[
   {t:"\"นี่ไม่ใช่การแข่ง นี่คือการทำร้ายคนที่ไม่ได้เตรียมตัว\"",then:[{n:"npc",who:"คุณเกริก",t:"โลกจริงไม่เคยรอให้ใครเตรียมตัวครับ ผมเรียนเรื่องนี้จากรถตู้คันนั้น"}]},
   {t:"\"อยากรู้ว่าใครแข็งที่สุด ก็ส่งนักมวยของคุณมาเจอค่ายเรา\"",fx:G2=>{R.closeDare=1;},then:[{n:"npc",who:"คุณเกริก",t:"…ผมก็หวังไว้แบบนั้นเหมือนกันครับ ผู้จัดการ"}]},
   {t:"(ไม่ตอบ หันหลังพาแชมป์ลงจากเวที)",then:[{n:"nar",show:[],t:"คุณหันหลังให้คุณเกริก ทั้งห้องยังเงียบ มีแต่เสียงฝีเท้าของคนจากค่ายศิริชัยลงบันได"}]}]},
 rin?{n:"rin",f:"angry",l:"fight",t:"ถ้าพวกเธอเซ็นไป ข้อ 14.3 ทุกท่าที่เคยชกจะเป็นของนาคา… ลดาไม่ต้องเดาเลยสักหมัด"}:{n:"coach",t:"ถ้าพวกเธอเซ็นไป ทุกท่าที่เคยชกจะเป็นของนาคา ลดาจะไม่ต้องเดาเลยสักหมัด"},
 {n:"alicia",f:"sad",l:"fight",t:rin?"ถ้าไม่ได้รินกับค่ายคุณช่วยอ่านสัญญา… ป่านนี้ฉันคงยืนอยู่ข้างเขาแล้ว":"ถ้าไม่ได้ค่ายคุณ… ป่านนี้ฉันคงยืนอยู่ข้างเขาแล้ว"},
 {n:"nar",show:[{id:"lada",l:"casual",f:"sad"}],t:"ลดาดึงฮู้ดคลุมหัว รอยยิ้มหายไปจากหน้าเหมือนมีคนปิดสวิตช์ ตอนเดินสวนคุณ ตาข้างฟ้ามองต่ำ แล้วพูดเสียงเบาจนแทบไม่ได้ยิน"},
 {n:"lada",f:"sad",l:"casual",t:"…ไม่ได้สนใจหรอกนะ แค่อยากรู้ว่าค่ายคุณมีอะไร พวกนั้นถึงไม่ยอมเซ็น"},
 fah?{n:"fah",f:"surprised",l:"fight",t:"นั่นมัน… มวยสมัยใหม่ เหมือนฟ้าเลย แต่ยัยนั่นหัวเราะตอนเลือดออก… ข้างในเหลืออะไรบ้างเนี่ย"}:{n:"coach",t:"นั่นไม่ใช่มวยไทยอย่างเดียว… นั่นมันทุกอย่างรวมกัน"},
 {n:"pailin",f:"sad",t:"ผู้จัดการคะ… ฉันรู้จักคุณเกริกมายี่สิบปี ขอเล่าอะไรหน่อยได้ไหมคะ"},
 {n:"pailin",f:"sad",t:"คืนที่รถตู้ทีมชาติคว่ำ ภรรยาคุณเกริกนั่งไปด้วย เธอไม่ได้กลับบ้าน เขาเสียเข่า เสียโอลิมปิก และเสียเธอ ในคืนเดียว"},
 {n:"pailin",f:"sad",t:"ลดาตอนนั้นสี่ขวบ ตั้งแต่วันนั้นทุกอย่างที่นาคามี หมอ โค้ช ห้องแล็บ ข้อมูล ถูกเทลงที่เด็กคนเดียว"},
 {n:"pailin",f:"sad",t:"หมอของนาคารักษาได้ทุกแผล เธอเลยไม่เคยกลัวเจ็บ คนกลัวเธอเพราะแบบนั้น… แต่ฉันว่าไม่เคยมีใครบอกเธอเลยว่า เจ็บแล้วหยุดได้"},
 {n:"pailin",f:"sad",t:"เขาไม่ได้เลี้ยงลูกค่ะ เขาสร้างคำตอบให้โชคที่พรากทุกอย่างไป… และลดาไม่เคยได้เลือกเลยสักครั้ง"},
 kati?{n:"kati",f:"sad",l:"fight",t:"…หนูชกเพราะหนูอยากชก ไม่มีใครบังคับหนูเลยสักครั้ง"}:{n:"coach",t:"…ครูมวยที่ดีไม่ได้สร้างนักมวยไว้ใช้แก้แค้นใคร"},
 {n:"nar",bg:"camp",show:[],t:"สามวันต่อมา ซองสีดำขอบแดงมาถึงค่าย ไม่มีตราประทับ มีแค่ลายเซ็นเดียวที่ทุกคนจำได้ · เกริก นาคา"},
 ...rgIf(R.c2==="deal",[rin?{n:"rin",f:"flustered",l:"fight",t:"ผู้จัดการคะ สัญญาพันธมิตรที่เรารับเงินมา ข้อ 30 เขียนว่า \"หากนาคาลีกแพ้ให้แก่ค่ายคู่สัญญา ให้สัญญานี้สิ้นสุดทันที\""}:{n:"coach",t:"สัญญาพันธมิตรที่เรารับเงินมา ข้อ 30 เขียนว่าถ้านาคาลีกแพ้ค่ายเรา สัญญาจบทันที…"},
   {n:"coach",t:"เขามั่นใจขนาดนั้นเชียว ถึงกล้าเขียนข้อนี้ไว้"}]),
 {n:"coach",t:"ทุ่มได้ ล็อกได้… พวกเราไม่เคยซ้อมเรื่องพวกนี้เลยสักวัน"},
 {n:"coach",t:"มีเวลาสามสัปดาห์ ซ้อมรับมือไว้ให้ครบทุกแบบ ถึงคืนนั้นค่อยเลือกทีละนัดว่าจะรับมือยังไง การ์ดอยู่ในกล่องจดหมายแล้ว"}];}
/* v1.91.75 (Man): the original champions have phones — personal words go to her chat; a new champion of a later edition still writes letters */
/* v1.91.78 (Man): the very first personal message is a handwritten letter (with her number on it) — after that she texts */
const RG_PHONE={baibua:"ป.ล. หนูเขียนเบอร์ไว้ท้ายซองเจ้า ต่อไปหนูจะทักแชตไปแทนนะ",tabtim:"ป.ล. เบอร์ทับทิมอยู่หลังซองเด้อ ต่อไปทักแชตเอา ประหยัดค่าแสตมป์!",alicia:"ป.ล. เบอร์ส่วนตัวอยู่ด้านหลังค่ะ ไม่ใช่เบอร์ผู้จัดการ อย่าให้ใคร",chaba:"ป.ล. เบอร์ หลังซอง"};
function rgSay(G,r,title,body){const R=G.region,cid=RG_CID0[r];if(G.F[cid]&&!(R.nc&&R.nc[r])&&typeof chatNote==="function"){R.wrote=R.wrote||{};
  if(!R.wrote[cid]&&!(G.chatLastAbs||{})[cid]){R.wrote[cid]=1;addMail(G,{kind:"letter",tone:"region",from:`${RG[r].champ} · แชมป์${RG[r].name}`,title,body:body+"\n\n"+(RG_PHONE[cid]||"")});G.F[cid].met=true;return;}
  R.wrote[cid]=1;chatNote(G,cid,body);return;}
  addMail(G,{kind:"letter",tone:"region",from:`${RG[r].champ} · แชมป์${RG[r].name}`,title,body});}
const RG_VISITMSG={baibua:"ก่อนนัดหน้า หนูขอแวะไปค่ายศิริชัยหน่อยได้ไหมเจ้า เอาข้าวต้มมัดไปฝากด้วย",tabtim:"นัดหน้ายังบ่ทันมาฮอด ทับทิมขอแวะไปเบิ่งค่ายก่อนเด้อ!",alicia:"ก่อนนัดสอง ฉันจะแวะไปที่ค่ายนะคะ ไม่ใช่ไปถ่ายคอนเทนต์ แค่ผ่านทางเฉย ๆ",chaba:"…จะแวะไปค่าย ก่อนนัดสอง"};
function rgOrg(G,r,title,body){addMail(G,{kind:"letter",tone:"region",from:"ฝ่ายจัดการแข่งขัน ศึกชิงเจ้าสี่ภาค",title,body});}
const RG_FPREP={sprawl:{n:"กันทุ่ม",d:"ถีบขาหนีตอนโดนพุ่งจับ และกดคอตีเข่าสวนได้บ่อยขึ้น"},escape:{n:"หนีล็อก",d:"ดันตัวลุกจากพื้นและหลุดจากล็อกได้ดีขึ้น"},strike:{n:"ยืนแลก",d:"ไม่สนการทุ่ม ซ้อมออกอาวุธให้แม่นขึ้น จบก่อนโดนดึงลงพื้น"}};
/* v1.91.57 (Man): the Naka League talk a little before and after their bouts — an introduction the first night, a jab after; Ladda barely speaks */
const NL_SAY={
 nia:{first:"ไนอา โอคาฟอร์ มวยสากล สิบสองไฟต์อาชีพ ไม่เคยแพ้คนที่เตะไม่ถึงหน้า… มาลองดูว่าเธอเตะถึงไหม",again:"กลับมาอีกแล้วเหรอ ฉันนับจังหวะเธอได้ตั้งแต่ครั้งก่อน หนึ่ง สอง… ล้ม",
   win:"จังหวะของเธอช้ากว่ากลองของฉันครึ่งจังหวะ",lose:"…หมัดฉันไม่ได้ช้า ขาเธอยาวเกินไปต่างหาก"},
 varya:{first:"วาร์ยา แซมโบ้ ฉันไม่ได้มาชกกับเธอหรอก ฉันจะจับเธอลงพื้นแล้วนั่งทับ",again:"เบาะยังจำหลังเธอได้นะ มานอนอีกรอบสิ",
   win:"บนพื้นไม่มีมวยไทยหรอก มีแต่ฉัน",lose:"…ศอกนั่นเจ็บ ครั้งหน้าฉันจะจับแขนเธอก่อน"},
 meili:{first:"เหม่ยลี่ ศิษย์มังกรเยาวราช ขาฉันเร็วกว่าตาเธอ ลองกะพริบตาดูสิ",again:"อ้าว มาอีกแล้ว อาม่าบอกว่าคนดื้อแบบนี้มักจะได้ดี… แต่ไม่ใช่วันนี้",
   win:"เห็นขาฉันไหม ไม่เห็นใช่ไหมล่ะ",lose:"…ใครสอนให้เข้ามาใกล้ขนาดนั้น ไม่ยุติธรรมเลย"},
 rosa:{first:"¡Hola, cariño! Corazón Rosa มาแล้ว! คืนนี้เธอจะได้บินครั้งแรกในชีวิต",again:"¡Otra vez! คนดูรักเธอนะ เพราะเธอล้มได้สวยมาก",
   win:"¡Olé! ล้มได้สวยที่สุดในโกดังนี้เลย",lose:"…ว้าว เธอทำให้หน้ากากฉันเบี้ยว ไม่เคยมีใครทำได้นะ"},
 ladda:{first:"มาแล้ว! ฉันรอตั้งนาน… เดี๋ยวฉันจะตีตรงเดิมซ้ำ ๆ นะ ช้า ๆ จนเธอขยับไม่ได้ ไม่ต้องรีบหรอก เรามีตั้งห้ายก",again:"กลับมาอีกแล้ว ดีใจจัง! ครั้งที่แล้วเธอหายใจผิดจังหวะตอนยกสาม ฉันจำได้นะ… รอบนี้ฉันจะเล่นให้นานกว่าเดิม",win:null,lose:null}};
function rgFinalIntro(G){const R=G.region,F=R.final;return [
 {n:"nar",bg:"naka_underground",t:F.tries?"โกดังเดิมริมท่าเรือคลองเตย ไฟสลัวเหมือนครั้งก่อน คนดูกลุ่มเดิมยังยืนเงียบอยู่ในเงามืด":"โกดังเก่าริมท่าเรือคลองเตย ไฟสลัว กลิ่นน้ำหวานบูดลอยมาจากถังเก่า กลางห้องมีเวทีเชือกสีดำ พื้นปูเบาะนุ่มแบบเวที MMA"},
 {n:"npc",who:"คุณเกริก",t:F.tries?"กลับมาอีกแล้วนะครับ ผมชอบความดื้อแบบนี้":"ยินดีต้อนรับครับ ไม่มีกล้อง ไม่มีสื่อ ไม่มีเงินรางวัล มีแค่คำถามข้อเดียว"},
 {n:"npc",who:"คุณเกริก",t:"ห้านัด ชนะสามเอาไป ลูกสาวผมชกนัดสุดท้าย"},
 {n:"nar",t:"ลดานั่งห้อยขาอยู่บนเชือกเวที ฮู้ดคลุมครึ่งหน้า ฮัมเพลงเบา ๆ เหมือนไม่มีใครอยู่ในโกดังนี้เลย"},
 {n:"coach",t:"แต่ละนัดเลือกวิธีรับมือให้ตรงกับคู่ ทุ่มก็กัน ล็อกก็หนี จะยืนแลกก็ต้องจบให้ไว"}];}
function rgFinalBetween(G,i,me,o,res,w,l){return [
 {n:"nar",t:`${res==="W"?`${me.name}ชนะ${o.name}`:res==="D"?`${me.name}เสมอกับ${o.name}`:`${o.name}ชนะ${me.name}`} · ศิริชัย ${w} – ${l} นาคาลีก`}];}
function rgFinalWin(G,w,l,beatLadda,ladFid){const R=G.region,fah=rgIn(G,"fah"),rin=rgIn(G,"rin"),looked=ladFid==="fah"&&fah?"ฟ้า":"ผู้จัดการ";return [
 {n:"nar",bg:"naka_underground",t:`จบห้านัด ศิริชัย ${w} – ${l} นาคาลีก`},
 {n:"nar",show:[{id:"npc:krerk"}],t:"คุณเกริกปรบมือช้า ๆ อยู่บนระเบียงชั้นสอง เสียงปรบมือก้องไปทั้งโกดัง"},
 {n:"npc",who:"คุณเกริก",t:"ยินดีด้วยครับ ค่ายศิริชัย… วันนี้โชคเข้าข้างคุณ"},
 /* v1.91.124 (Man): the Naka League were not fighting for real yet — each one says so on the way out */
 {n:"nar",t:"ทีมนาคาลีกเดินผ่านหน้าค่ายศิริชัยทีละคน ไม่มีใครก้มหน้า"},
 {n:"npc",who:NL.nia.name,t:"สามยกเองนะ เวทีอาชีพของฉันมีสิบสองยก …ไว้เจอกันตอนที่ยกมันยาวพอ"},
 {n:"npc",who:NL.varya.name,t:"คุณเกริกห้ามหักแขนใครคืนนี้ ฉันเลยแค่จับเฉย ๆ ครั้งหน้าไม่มีใครห้ามแล้ว"},
 {n:"npc",who:NL.meili.name,t:"อาม่าห้ามใช้ท่าชุดที่สามนอกบ้าน …เสียดายจัง อยากให้เธอเห็น"},
 {n:"npc",who:NL.rosa.name,t:"¡Hasta luego! คืนนี้คนดูน้อยไปหน่อย หน้ากากจริงของฉันยังอยู่ในกระเป๋าเลย"},
 {n:"npc",who:"คุณเกริก",t:"ทีมผมชกตามกฎที่ผมขีดไว้ให้ คืนนี้ผมแค่อยากรู้ว่าค่ายคุณมีอะไร …ตอนนี้ผมรู้แล้ว"},
 {n:"npc",who:"คุณเกริก",t:"ครั้งหน้าไม่มีกฎของผมแล้วครับ แล้วพบกันบนเวทีนานาชาตินะครับ"},
 ...(beatLadda?[{n:"nar",show:[{id:"lada",l:"casual"}],t:"ลดาลุกขึ้นจากเบาะช้า ๆ เลียเลือดที่มุมปาก"},{n:"lada",f:"happy",l:"casual",t:"ฮ่า… เจ็บจัง สนุกที่สุดเลย! ครั้งหน้าตีให้แรงกว่านี้อีกนะ สัญญาสิ"}]
  :[{n:"lada",f:"happy",l:"casual",t:"ชนะทีมแล้วเหรอ เก่งจัง… แต่ยังไม่ได้ชนะฉันนะ กลับมาอีกน้า"}]),
 {n:"nar",show:[{id:"lada",l:"casual"}],t:`ก่อนเดินตามพ่อออกไป ลดาหยุดมอง${looked}นานเกินไปหนึ่งจังหวะ แล้วดึงฮู้ดขึ้นคลุมหัว`},
 /* v1.91.124 (Man): Fah calls her out — the first time anyone asks Ladda what she chose */
 ...rgIf(fah,[
  {n:"fah",f:"angry",l:"casual",with:"lada",t:"เดี๋ยว! เธอน่ะ ลดา"},
  {n:"nar",show:[{id:"fah",l:"casual"},{id:"lada",l:"casual"}],t:"ลดาหยุดเดิน แต่ไม่หันกลับมา"},
  {n:"fah",f:"angry",l:"casual",with:"lada",t:"ชกเก่งขนาดนั้น แต่ทั้งคืนเธอไม่มองหน้าพ่อเลยสักครั้ง… เธอเป็นแค่เครื่องจักรรึไง ทำไมถึงยอมพ่อขนาดนั้น"},
  {n:"npc",who:"คุณเกริก",t:"ลดา ไปได้แล้ว"},
  {n:"lada",f:"happy",l:"casual",with:"fah",t:"เครื่องจักรเหรอ ฮ่า ๆ ก็ได้นะ ชื่อน่ารักดี… เครื่องจักรไม่ต้องตอบคำถามหรอก"},
  {n:"fah",f:"angry",l:"casual",with:"lada",t:"ฟ้าไม่มีพ่อแม่ให้ยอมด้วยซ้ำ พ่อตายไปแล้ว แม่ก็ไปตั้งแต่ฟ้ายังเด็ก …แต่อย่างน้อยทุกไฟต์ที่ฟ้าชก ฟ้าเลือกเอง!"},
  {n:"nar",show:[{id:"fah",l:"casual"},{id:"lada",l:"casual"}],t:"ลดาชะงักครึ่งก้าว เสียงหัวเราะเงียบลง มือที่กำขอบฮู้ดค่อย ๆ คลายออก ตาข้างฟ้าไหวไปครู่หนึ่ง เหมือนมีใครอีกคนมองออกมา"},
  {n:"lada",f:"sad",l:"casual",with:"fah",t:"…ไม่เคยมีใครถามฉันว่าเลือกอะไร"},
  {n:"nar",show:[{id:"lada",l:"casual"}],t:"แล้วตาข้างชมพูก็วาวขึ้นอีกครั้ง ลดายิ้มกว้างเหมือนเดิม โบกมือให้ฟ้าเหมือนเพิ่งเลิกเล่นกันเสร็จ"},
  {n:"nar",show:[{id:"npc:krerk"}],t:"คุณเกริกมองลูกสาวจากระเบียงชั้นสอง สีหน้าที่ไม่มีใครในโกดังเคยเห็น แล้วหันหลังเดินออกไปก่อน"},
  {n:"nar",show:[{id:"fah",l:"casual"}],t:"ลดาเดินตามพ่อออกไปโดยไม่พูดอะไรอีก ประตูเหล็กของโกดังปิดลงช้า ๆ"},
  {n:"fah",f:"sad",l:"casual",t:"นาย ฟ้าพูดแรงไปไหม",choice:[
   {t:"\"อาจเป็นครั้งแรกในชีวิตที่มีคนถามเธอ\"",fx:G2=>{add(G2,"fah","bond",2);G2.region.final.fahAsk=1;},then:[{n:"fah",f:"flustered",l:"casual",t:"ครั้งแรกในชีวิต… ใครจะไปอยู่แบบนั้นได้ ฟ้าไม่ได้ห่วงยัยนั่นหรอกนะ! แค่… หงุดหงิด"}]},
   {t:"\"เจอกันคราวหน้า ถามเธออีกครั้ง\"",fx:G2=>{add(G2,"fah","bond",2);G2.region.final.fahAsk=2;},then:[{n:"fah",f:"happy",l:"casual",t:"ถามแน่ ถามจนกว่ายัยนั่นจะตอบ ต่อให้ต้องชกไปถามไปก็เอา!"}]}]},
  ...rgIf(rin,[{n:"rin",f:"sad",l:"casual",t:"ลดาเป็นมวยสมัยใหม่เหมือนฟ้าค่ะ ฉันเคยคิดว่าฟ้าไม่มีพี่น้องร่วมสาย …คืนนี้ฉันไม่แน่ใจแล้ว"},
   {n:"fah",f:"pout",l:"casual",t:"พี่น้องอะไร! ฟ้าไม่เอา! …ไม่เอาจริง ๆ นะ"}])]),
 ...rgIf(R.c2==="deal",[rin?{n:"rin",f:"happy",l:"casual",t:"ข้อ 30 ค่ะ นาคาลีกแพ้ค่ายคู่สัญญา สัญญาสิ้นสุดทันที เงินเป็นของเรา ข้อมูลของเราก็เป็นของเราค่ะ"}:{n:"coach",t:"ข้อ 30… นาคาลีกแพ้ค่ายเรา สัญญาจบ เงินก็ยังเป็นของเรา ฮ่า!"}]),
 {n:"nar",show:[{id:"baibua"},{id:"tabtim"},{id:"alicia"},{id:"chaba"}],t:"ข้างเวที แชมป์ทั้งสี่ภาคยืนดูอยู่ตั้งแต่นัดแรก ไม่มีใครพูดอะไร แต่ทุกคนกำลังคิดเรื่องเดียวกัน"},
 /* v1.91.124 (Man): the hook — the back seat of the black car */
 {n:"nar",bg:"night_central",show:[],t:"รถสีดำของนาคาแล่นออกจากท่าเรือคลองเตย ไฟเมืองไหลผ่านกระจกเบาะหลัง"},
 {n:"npc",who:"คุณเกริก",t:"คืนนี้ลูกเสียจังหวะไปสองครั้ง พรุ่งนี้หมอจะเพิ่มชั่วโมงซ้อมให้"},
 {n:"nar",t:"ลดาไม่ตอบ ไม่ยิ้ม เธอเปิดฮู้ดออก มองเงาตัวเองในกระจกนานกว่าทุกคืน ในเงาสะท้อน ตาข้างฟ้าดูเหมือนตาของเด็กที่ยังไม่โต"},
 ...(fah?[{n:"nar",t:"ในหัวยังได้ยินเสียงเด็กผมเงินคนนั้นดังอยู่ไม่หยุด \"ฟ้าเลือกเอง!\""}]:[]),
 {n:"coach",bg:"camp",show:[],t:"กลับบ้านกันเถอะ พรุ่งนี้เช้าตีห้าเหมือนเดิม"},
 ...(fah?[{n:"nar",bg:"camp_night",t:"ดึกคืนนั้น ฟ้านั่งวาดเสือตัวที่ห้าสิบกว่าอยู่ใต้ไฟหน้าหอ มุมกระดาษมีงูตัวเล็ก ๆ สีเขียว ตาข้างชมพูข้างฟ้า ขดอยู่ตัวหนึ่ง"},
  {n:"fah",f:"pout",l:"casual",t:"ไม่ใช่งูของใครทั้งนั้น! วาดเล่นเฉย ๆ …ไว้เจอกันใหม่ ฟ้าจะวาดให้มันหันหน้ามาบ้าง"}]:[])];}
function rgFinalLose(G,w,l){return [
 {n:"nar",bg:"naka_underground",t:`จบห้านัด ศิริชัย ${w} – ${l} นาคาลีก`},
 {n:"npc",who:"คุณเกริก",t:"ไม่เป็นไรครับ ประตูยังเปิดอยู่ จะกลับมาเมื่อไหร่ก็ได้"},
 {n:"lada",f:"happy",l:"casual",t:"แค่นี้เองเหรอ… ยังไม่เจ็บเลย เสียดายจัง"},
 {n:"coach",t:"เจ็บแล้วจำ แล้วกลับมาใหม่"}];}
/* v1.91.23 (Man): the week after the underground final — Tiger Boss comes without an envelope (once per save) */
function rgTiger(G){const kati=rgIn(G,"kati"),ploy=rgIn(G,"ploy");return [
 {n:"nar",bg:"camp",show:[{id:"npc:tiger_boss"}],t:"รถเก๋งสีทองจอดหน้าค่ายเหมือนทุกครั้ง แต่คราวนี้เถ้าแก่เสือลงมาคนเดียว ไม่มีซองเงิน ไม่มีลูกน้องเดินตาม ซิการ์ในกระเป๋าเสื้อก็ไม่ได้หยิบออกมา"},
 {n:"npc",who:"เถ้าแก่เสือ",t:"ไม่ต้องตั้งการ์ดหรอก วันนี้ผมไม่ได้มาซื้อใคร"},
 {n:"npc",who:"เถ้าแก่เสือ",t:"เมื่อเช้านาคาส่งหนังสือมา ตัดเงินพยัคฆ์ทองทุกบาท งานเดียวที่คุณเกริกสั่งผมไว้ คือทำให้ค่ายศิริชัยปิด… ผมทำไม่สำเร็จ"},
 {n:"npc",who:"เถ้าแก่เสือ",t:"เงินทุกบาทตั้งแต่เดือนที่ปู่ชัยจากไป เป็นของเขา รถคันนี้ก็ด้วย ผมแค่ยืนอยู่หน้าป้าย"},
 {n:"coach",t:"แล้วที่แกมาดึงเด็กไปจากค่ายเราตอนนั้นล่ะ"},
 {n:"nar",show:[{id:"npc:tiger_boss_cry"}],t:"เถ้าแก่เสือหยิบซิการ์ออกมาจะจุด แล้วมันก็หล่นจากมือ เขาเอามือกุมหัว ร้องไห้ออกมาตรงหน้าประตูค่าย"},
 {n:"npc",who:"เถ้าแก่เสือ",img:"tiger_boss_cry",t:"…เขาสั่ง ผมก็ทำ ผมนึกว่าตัวเองเป็นเสือ ที่แท้ก็แค่ป้ายชื่อ"},
 ...rgIf(kati,[{n:"kati",f:"sad",l:"casual",t:"เถ้าแก่คะ… พี่ ๆ ที่ย้ายไปตอนนั้น ยังชกอยู่ไหมคะ"},{n:"npc",who:"เถ้าแก่เสือ",img:"tiger_boss_cry",t:"ยังชกอยู่ทุกคน ผมเลี้ยงเด็กไม่เก่งก็จริง แต่ไม่เคยทิ้งเด็กสักคน"}]),
 ...rgIf(ploy,[{n:"ploy",l:"casual",t:"แล้วพยัคฆ์ทองจะเป็นยังไงต่อ"},{n:"npc",who:"เถ้าแก่เสือ",img:"tiger_boss_cry",t:"ต่อจากนี้ก็เดินด้วยเงินผมเอง เล็กลงหน่อย… แต่เป็นของผมจริง ๆ สักที"},{n:"ploy",f:"happy",l:"casual",t:"…พี่จะบอกรุ่นน้องเองว่าเถ้าแก่ไม่ได้หนีไปไหน"}]),
 {n:"npc",who:"เถ้าแก่เสือ",img:"tiger_boss_cry",t:"ปู่ชัยเคยบอกผมตั้งแต่หนุ่ม ๆ ว่าหมัดดีแต่ต้องใช้ให้ถูกที่ …ผมไม่เคยฟังเลย",choice:[
   {t:"ยื่นมือให้จับ",then:[{n:"nar",show:[{id:"npc:tiger_boss"}],t:"เถ้าแก่เสือเช็ดหน้าด้วยแขนเสื้อ มองมือนั้นนานจนคิดว่าจะไม่จับ แล้วก็จับ แน่นกว่าที่คิด"}]},
   {t:"\"เจอกันบนเวทีนะ\"",then:[{n:"npc",who:"เถ้าแก่เสือ",t:"ฮ่า! ได้ เด็กพยัคฆ์ทองจะรอ… คราวนี้ด้วยเงินผมเอง"}]},
   {t:"พยักหน้าเงียบ ๆ",then:[{n:"nar",t:"เถ้าแก่เสือเก็บซิการ์ขึ้นมาจากพื้น พยักหน้าตอบ แล้วหันหลังเดินไปที่รถ"}]}]},
 {n:"nar",t:"รถเก๋งสีทองถอยออกไปช้า ๆ เป็นครั้งแรกที่ไม่บีบแตรใส่หน้าค่าย"}];}
/* v1.91.114 (Man): the first time the camp reaches each belt province, that region's champion comes to meet them — a longer scene before the hotel,
   one piece of her story per province so the belts pull you on. Going out with her at the hotel has its own night per province (then her usual nights),
   and the camp girl who sulks about it takes turns. */
const RG_RBG={north:"rg_north",isan:"rg_northeast",central:"rg_central",south:"rg_south"};
const rgLine=id=>(f,t,x)=>Object.assign({n:id,f,l:"casual",t},x||{});
const rgProvWon=(G,dest)=>{const D=ROAD_DEST[dest],R=G.region;return !!(D&&R&&(R.belts[D.r]||{})[dest]);};
const rgProvN=(G,r)=>{const M=(G.region&&G.region.provMet)||{};return RG[r].prov.filter(p=>M[p]).length;};
/* her tip about tonight's local champion: only while the belt is still up for grabs */
function rgProvTip(G,dest,steps,who){if(rgProvWon(G,dest))return [];const me=G.F[(G.region.trip||{}).fid];
  return [...steps,{fx:G2=>{if(me)me.morale=Math.min(100,(me.morale||0)+3);}},{n:"nar",t:me?`${me.name}จดคำแนะนำไว้ในมือถือ · กำลังใจ +3`:"ทุกคนจดคำแนะนำไว้ในมือถือ"}];}
/* the camp girl who sulks takes turns: everyone on the trip who is close to you (bond 40+), round and round */
function rgJealGirl(G){const R=G.region,TP=R&&R.trip&&R.trip.party,L=CANON_IDS.map(id=>G.F[id]).filter(f=>f&&f.camp==="player"&&(f.bond||0)>=40&&(!TP||TP.includes(f.id))).sort((a,b)=>(b.bond||0)-(a.bond||0));
  return L.length?L[((R&&R.jealN)||0)%L.length]:null;}
const RG_JEALP={
  near:{kati:["ผู้จัดการคะ… {c}ยืนใกล้ไปหรือเปล่า หนูแค่สังเกตเฉย ๆ ค่ะ","{c}ใจดีจังเลยนะคะ… กับผู้จัดการคนเดียว"],
   mali:["มะลิก็อยากให้ผู้จัดการยืนใกล้ ๆ บ้างนะ~ …ล้อเล่นค่ะ (ไม่ได้ล้อเล่น)","{c}น่ารักจังเลย~ มะลิไม่ได้หึงนะ แค่ยิ้มไม่ออกนิดนึง~"],
   rin:["ระยะห่างระหว่างผู้จัดการกับ{c}เมื่อกี้ ต่ำกว่าค่าเฉลี่ยค่ะ ข้อมูลเฉย ๆ","{c}… ฉันเพิ่มชื่อนี้ลงสมุดแล้วค่ะ หัวข้อ \"ตัวแปรที่ควบคุมไม่ได้\""],
   ploy:["ยิ้มอะไรนักหนา …เปล่า ไม่ได้ว่าอะไร","…พี่ไปรอที่รถนะ ไม่ได้งอน แค่ร้อน"],
   fah:["เฮ้! {c}! ผู้จัดการเป็นของค่ายศิริชัยนะ! …หมายถึงผู้จัดการค่ายน่ะ!","ทำหน้ายิ้มแบบนั้นทำไม! …ฟ้าไม่ได้มองหรอกนะ!"]},
  date:{kati:["ผู้จัดการไปเดินกับ{c}มาเหรอคะ… เปล่าค่ะ หนูไม่ได้ถาม","หนูไม่ได้งอนนะคะ… หนูแค่จะไปนอนก่อน แล้วก็ไม่ได้เปิดไฟรอด้วย"],
   mali:["มะลิเห็นนะ~ ไปกับ{c}มาใช่ไหม… มะลิก็อยากไปบ้าง","มะลิเก็บขนมไว้ให้ผู้จัดการ… แต่กินไปครึ่งนึงแล้ว เพราะรอนานเกิน~"],
   rin:["ไปกับ{c}สองชั่วโมงสิบสองนาที ฉันไม่ได้จับเวลานะ แค่บังเอิญดูนาฬิกา","ฉันไม่ได้นั่งรอที่ล็อบบี้นะคะ ฉันมาอ่านหนังสือพิมพ์… ฉบับเมื่อวาน"],
   ploy:["ไปกับ{c}มาเหรอ ก็ดีนี่ …ทำไมต้องถามด้วย","พี่ไม่ได้รอนะ ไฟห้องพี่เปิดอยู่เพราะอ่านหนังสือ …เล่มเดิม หน้าเดิม ทั้งคืน"],
   fah:["อ๋อ ไปกับ{c}มาล่ะสิ! ฟ้าไม่ได้งอนนะ! แค่…หิว!","ฟ้าไม่สนหรอกนะ! …แต่นายถือของให้{c}ด้วยใช่ไหม ฟ้าเห็นนะ!"]}};
/* kind: "near" when she is standing next to the champion, "date" after a night out with her */
/* v1.91.486 (Man): a sworn friend (friendship route) doesn't sulk — she teases like a friend, no morale cost */
const RG_FRTEASE={kati:"ผู้จัดการไปกับ{c}มาเหรอคะ! คราวหน้าชวนหนูด้วยนะ หนูอยากรู้จัก{c}บ้าง",mali:"ไปกับ{c}มาใช่ไหมคะ~ เล่าให้มะลิฟังหน่อย ร้านไหนอร่อย มะลิจะจดไว้~",
 rin:"ไปกับ{c}มาค่ะ? ดี ข้อมูลคู่แข่งจากคนที่ใกล้ที่สุด เล่าให้ฉันฟังทีหลังนะคะ",ploy:"ไปกับ{c}มาเหรอ ดีแล้ว เธอต้องการเพื่อนในวงการเหมือนกัน",
 fah:"ไปเดินกับ{c}มาเหรอ! ครั้งหน้าชวนฟ้าด้วยดิ! ฟ้าจะได้ท้าวิ่งแข่ง"};
function rgJealStep(G,champ,mood,kind){const g=rgJealGirl(G);if(!g)return [];if((typeof isFriendz==="function"&&isFriendz(G,g.id))||(typeof platonic==="function"&&platonic(G,g.id))||(typeof isPact==="function"&&isPact(G,g.id)))return [{n:g.id,f:"happy",l:"casual",t:(RG_FRTEASE[g.id]||"ไปกับ{c}มาเหรอ สนุกไหม").replace(/\{c\}/g,champ)}];const R=G.region,P=(RG_JEALP[kind||"date"]||RG_JEALP.date)[g.id]||["…"],k=Math.floor((R.jealN||0)/2)%P.length;
  return [{n:g.id,f:"pout",l:"casual",t:P[k].replace(/\{c\}/g,champ)},{fx:G2=>{const R2=G2.region;R2.jealN=(R2.jealN||0)+1;if(mood){const f=G2.F[g.id];if(f)f.morale=Math.max(0,(f.morale||0)-mood);}}}];}
const RG_PROV={};
const RG_DATE={};
const RG_DATEP={};
/* ---------- North: Baibua carries her father's ring notebook — one page a province ---------- */
{const B=rgLine("baibua");
 const book=(G,r)=>{const n=rgProvN(G,r);return n>=4?[B("happy","ครบสี่หน้าแล้วเจ้า… เหลือหน้าสุดท้ายที่พ่อเขียนหัวไว้แต่บ่เคยได้แปะตั๋ว \"เชียงใหม่\" หน้านั้นหนูจะรอผู้จัดการที่เวทีบ้านหนูนะเจ้า"),{n:"nar",t:"สมุดเวทีของพ่อใบบัว ครบ 4/4 หน้า"}]
   :[{n:"nar",t:`สมุดเวทีของพ่อใบบัว ${n}/4 หน้า · หน้าที่เหลือ ใบบัวจะเปิดให้ดูเมื่อไปถึงจังหวัดนั้น`}];};
 RG_PROV.chiangrai=(G,D)=>{const opp=REGION.oppName(G,"chiangrai"),kati=rgInT(G,"kati");return {
  meet:[{n:"nar",bg:"hill",t:"รถของค่ายเลี้ยวเข้าเชียงราย ฟ้าใสจนเห็นดอยไกลสุดตา ที่ลานจอดรถหน้าวัดร่องขุ่น มีคนยืนโบกผ้าเช็ดหน้าสีชมพูอยู่คนเดียว"},
   B("happy","มาฮอดเชียงรายแล้วเจ้า! หนูมารอตั้งแต่เจ็ดโมง… บ่ได้รอนานหรอกเจ้า แค่สามชั่วโมงเอง"),
   ...rgProvTip(G,"chiangrai",[B("happy",`${opp}เป็นลูกศิษย์วัดแถวนี้เจ้า ท่าไม้ตายชื่อศอกวัดร่องขุ่น ขาวสะอาดเหมือนวัด แต่คมเหมือนกระจก`),B("happy","ยกแรกเขาจะรอให้เราเข้าไปก่อน อย่าเพิ่งใจร้อนนะเจ้า")],"ใบบัว")],
  body:[{n:"nar",bg:"temple",t:"ใบบัวพาทุกคนเดินข้ามสะพานสีขาวเข้าไปในวัด แดดสะท้อนกระจกเงาวับไปทั้งโบสถ์ เธอหยุดตรงม้านั่งใต้ต้นไม้ แล้วหยิบสมุดปกผ้าเก่า ๆ ออกจากตะกร้า"},
   B("happy","สมุดเวทีของพ่อเจ้า สมัยหนุ่ม ๆ พ่อตระเวนชกทั่วภาคเหนือ ไปจังหวัดไหนก็แปะตั๋วมวยไว้หน้าหนึ่ง"),
   B("happy","หน้าเชียงรายนี่ พ่อชนะน็อกยกสามเจ้า ใต้ตั๋วพ่อเขียนไว้ว่า \"ฟ้าเชียงรายใสที่สุด\""),
   B("flustered","หนูอยากเดินตามสมุดเล่มนี้มานานแล้ว แต่ไม่มีใครมาด้วย… ปีนี้ค่ายศิริชัยมาพอดีเจ้า",{choice:[
    {t:"\"งั้นทริปนี้ก็เดินตามสมุดของพ่อไปด้วยกัน\"",fx:G2=>rgMeet(G2,"baibua",2),then:[B("flustered","…ด้วยกัน… เจ้า หนูจะพกสมุดมาทุกจังหวัดเลยเจ้า")]},
    {t:"ขอดูหน้าอื่นด้วยได้ไหม",fx:G2=>rgMeet(G2,"baibua",1),then:[B("happy","หน้าอื่นต้องรอไปถึงจังหวัดนั้นก่อนเจ้า หนูจะเปิดให้ดูทีละหน้า ห้ามแอบดูนะ")]},
    {t:"\"พ่อคงดีใจที่เธอเก็บไว้ดีขนาดนี้\"",fx:G2=>rgMeet(G2,"baibua",2),then:[B("sad","พ่อลืมไปแล้วว่าเคยมีสมุดเล่มนี้เจ้า หนูเจอในกล่องใต้ถุนบ้าน…"),B("happy","แต่หนูจำแทนพ่อได้เจ้า")]}]}),
   ...rgIf(kati,[{n:"kati",with:"baibua",f:"happy",l:"casual",t:"ใบบัวคะ ในสมุดมีหน้าอุตรดิตถ์ไหมคะ"},B("happy","มีเจ้า เป็นหน้าที่หนาที่สุดเลย ไว้ไปถึงแล้วจะเล่าให้ฟังนะกะทิ")]),
   ...rgJealStep(G,"ใบบัว",0,"near"),
   B("happy","พ่อแปะตั๋วไว้สี่จังหวัดเจ้า เชียงราย น่าน อุตรดิตถ์ ลำปาง… ในสี่หน้านี้มีหน้าเดียวที่พ่อบ่ได้แปะตั๋วชนะ ผู้จัดการทายดูนะเจ้าว่าหน้าไหน"),
   ...book(G,"north")]};};
 RG_PROV.nan=(G,D)=>{const opp=REGION.oppName(G,"nan");return {
  meet:[{n:"nar",bg:"river",t:"ถนนคดเคี้ยวลงจากดอยเข้าเมืองน่าน ริมแม่น้ำมีเรือแข่งลำยาวจอดเรียงกัน ใบบัวนั่งห้อยขาอยู่บนหัวเรือลำหนึ่ง"},
   B("happy","ผู้จัดการ! ทางนี้เจ้า! ระวังลื่นนะเจ้า ท่าน้ำมีตะไคร่"),
   ...rgProvTip(G,"nan",[B("happy",`${opp}เป็นฝีพายเรือแข่งมาตั้งแต่เด็กเจ้า ขาแข็งเหมือนไม้พาย ท่าไม้ตายคือเข่าเรือแข่งน่าน`),B("happy","อย่าให้เขาจับคอได้นะเจ้า โดนล็อกแล้วเข่าขึ้นมาทีไรเจ็บยาว")],"ใบบัว")],
  body:[{n:"nar",bg:"temple",t:"ใบบัวพาทุกคนไปวัดภูมินทร์ บนผนังวิหารมีภาพผู้ชายกำลังกระซิบข้างหูผู้หญิง นักท่องเที่ยวมุงถ่ายรูปกันแน่น"},
   B("happy","ภาพนี้ชื่อปู่ม่านย่าม่านเจ้า คนเรียกกันว่าภาพกระซิบรัก… เขากระซิบอะไรกันก็บ่มีใครรู้"),
   B("flustered","คนชอบมายืนถ่ายท่าเดียวกับในภาพ… หนู… หนูบ่ได้จะชวนถ่ายนะเจ้า แค่เล่าเฉย ๆ",{choice:[
    {t:"ชวนถ่ายรูปท่าเดียวกับในภาพ",fx:G2=>rgMeet(G2,"baibua",3),then:[{n:"nar",t:"ใบบัวยืนนิ่งเหมือนรูปปั้นอยู่สามวินาที แล้วพยักหน้าเร็ว ๆ"},B("flustered","…กระซิบว่าอะไรก็ได้เจ้า แต่อย่าให้หนูได้ยินนะ เดี๋ยวหนูหน้าแดงในรูป"),{n:"nar",t:"รูปออกมาเบลอ เพราะใบบัวหันหนีตอนกดชัตเตอร์พอดี แต่เธอขอเก็บรูปเบลอนั้นไว้"}]},
    {t:"\"ถ้ากระซิบได้หนึ่งประโยค เธอจะกระซิบว่าอะไร\"",fx:G2=>rgMeet(G2,"baibua",2),then:[B("flustered","…\"อย่าเพิ่งกลับเชียงใหม่\" เจ้า… เอ๊ะ บ้านหนูก็อยู่เชียงใหม่นี่นา! ลืมไปเลยเจ้า!")]},
    {t:"ชมฝีมือช่างวาด",fx:G2=>rgMeet(G2,"baibua",1),then:[B("happy","ช่างวาดเป็นคนไทลื้อเจ้า ลายผ้าซิ่นในภาพเหมือนผ้าของยายหนูเลย")]}]}),
   ...rgJealStep(G,"ใบบัว",0,"near"),
   {n:"nar",t:"ก่อนออกจากวัด ใบบัวเปิดสมุดเวทีของพ่อ หน้าน่านมีตั๋วใบเดียว ไม่มีคำว่าชนะ มีแต่ลายมือพ่อเขียนว่า \"ไว้มาใหม่\""},
   B("sad","พ่อแพ้ที่นี่เจ้า แล้วก็บ่เคยได้กลับมาอีกเลย เข่าเจ็บก่อน"),
   B("happy","ถ้าค่ายศิริชัยได้เข็มขัดน่าน… หนูขอเขียนต่อใต้คำของพ่อว่า \"มาใหม่แล้ว\" ได้ไหมเจ้า"),
   ...book(G,"north")]};};
 RG_PROV.uttaradit=(G,D)=>{const opp=REGION.oppName(G,"uttaradit"),kati=rgInT(G,"kati");return {
  meet:[{n:"nar",bg:"rg_north",t:"หน้าศาลากลางอุตรดิตถ์ อนุสาวรีย์พระยาพิชัยดาบหักยืนถือดาบสองมือ ดาบข้างหนึ่งหักครึ่ง ใบบัวพนมมือไหว้อยู่ที่ฐาน"},
   B("happy","มาฮอดอุตรดิตถ์แล้วเจ้า บ้านเกิดของมวยท่าเสา… หนูตื่นเต้นจนนอนบ่หลับเลย"),
   ...rgProvTip(G,"uttaradit",[B("happy",`${opp}ใช้ศอกดาบหักพระยาพิชัยเจ้า ศอกซ้ายหลอก ศอกขวาจริง`),B("happy","เห็นศอกซ้ายมาให้ถอยครึ่งก้าวพอนะเจ้า ถอยเต็มก้าวเขาจะตามเข้ามา")],"ใบบัว")],
  body:[B("happy","ผู้จัดการรู้ไหมเจ้า ท่านสู้จนดาบหักไปข้างหนึ่ง ก็ยังไม่ถอย"),
   B("sad","นักเลงของรีสอร์ทจินหลงมาขว้างหินใส่ป้ายสปาอีกแล้วเมื่อวานเจ้า… บางวันหนูก็รู้สึกเหมือนดาบหักไปข้างแล้ว",{choice:[
    {t:"\"ดาบหักก็ยังเหลืออีกข้าง แล้วเธอก็ยังมีคนยืนข้าง ๆ\"",fx:G2=>rgMeet(G2,"baibua",3),then:[B("flustered","…คนยืนข้าง ๆ… เจ้า หนูจะจำคำนี้ไว้นะเจ้า")]},
    {t:"ถามเรื่องรีสอร์ทจินหลง",fx:G2=>rgMeet(G2,"baibua",2),then:[B("sad","เขาอยากได้ที่ดินริมน้ำของบ้านหนูไปขยายรีสอร์ทเจ้า พอเราบ่ขาย ก็ส่งคนมาป่วนทุกอาทิตย์… ค่ายเราสู้กลับทุกครั้ง แต่หนูเหนื่อยเจ้า"),B("happy","แต่เล่าให้ผู้จัดการฟังแล้ว ใจเบาขึ้นครึ่งหนึ่งเลยเจ้า")]},
    {t:"ชวนไปกินลางสาดก่อน หัวจะได้โล่ง",fx:G2=>rgMeet(G2,"baibua",2),then:[B("happy","ลางสาดลับแลหวานที่สุดในโลกเจ้า! หนูรู้ร้านอร่อย ไปเจ้า ๆ")]}]}),
   {n:"nar",t:"ใบบัวเปิดสมุดเวทีของพ่อ หน้าอุตรดิตถ์หนาที่สุดจริง ๆ ระหว่างตั๋วมวยมีใบโพธิ์แห้งแปะไว้ใบหนึ่ง"},
   B("happy","ใบโพธิ์นี้พ่อเก็บมาจากหน้าศาลครูท่าเสาเจ้า พ่อว่าชกที่ไหนก็ได้ แต่ต้องมาไหว้ครูที่นี่ก่อน"),
   ...rgIf(kati,[{n:"kati",f:"surprised",l:"casual",with:"baibua",t:"ศาลครูท่าเสา… อยู่ในเมืองนี้เหรอคะ"},B("happy","อยู่เจ้า มาด้วยกันนะกะทิ ว่างเมื่อไหร่หนูพาไป")]),
   ...rgJealStep(G,"ใบบัว",0,"near"),
   ...book(G,"north")]};};
 RG_PROV.lampang=(G,D)=>{const opp=REGION.oppName(G,"lampang");return {
  meet:[{n:"nar",bg:"river",t:"เมืองลำปางยามเช้า รถม้าสีสดวิ่งเหยาะ ๆ อยู่ริมถนน คันหนึ่งจอดรอหน้าโรงแรม คนที่นั่งข้างคนขับโบกมือแรงจนหมวกแทบปลิว"},
   B("happy","ขึ้นรถม้าเจ้า! หนูจองไว้สองคัน …ผู้จัดการนั่งคันหน้ากับหนูนะเจ้า เพราะคันหลัง… เต็มแล้ว"),
   ...rgProvTip(G,"lampang",[B("happy",`${opp}ใช้ถีบม้าเหล็กลำปางเจ้า ถีบหนักเหมือนม้าดีด`),B("happy","แต่ถีบเสร็จจะเสียหลักครึ่งจังหวะ สวนตอนนั้นเลยเจ้า")],"ใบบัว")],
  body:[{n:"nar",t:"รถม้าวิ่งผ่านบ้านไม้เก่าริมแม่น้ำวัง ม้าสะบัดหัวทีหนึ่ง ใบบัวสะดุ้งคว้าแขนเสื้อผู้จัดการไว้แน่น"},
   B("flustered","หนู… หนูกลัวม้านิดหน่อยเจ้า ตอนเด็กโดนม้ากินหมวก",{choice:[
    {t:"\"จับไว้ก็ได้ ไม่ต้องปล่อย\"",fx:G2=>rgMeet(G2,"baibua",3),then:[B("flustered","…เจ้า"),{n:"nar",t:"ใบบัวจับแขนเสื้อไว้จนรถม้าจอด แล้วยังลืมปล่อยไปอีกนาทีหนึ่ง"}]},
    {t:"\"ม้าตัวนี้ใจดีนะ ดูสิ\"",fx:G2=>rgMeet(G2,"baibua",2),then:[B("happy","…เอ๊ะ มันหันมามองหนูจริงด้วยเจ้า ตาโตแท้")]},
    {t:"\"แชมป์ภาคเหนือกลัวม้าเหรอ\"",fx:G2=>rgMeet(G2,"baibua",1),then:[B("pout","…ห้ามบอกใครนะเจ้า โดยเฉพาะทับทิม")]}]}),
   {n:"nar",bg:"market",t:"รถม้าแวะร้านถ้วยชามตราไก่ ใบบัวเลือกชามอยู่นานจนคนขับรถม้าหลับคาเบาะ"},
   B("happy","ชามข้าวของพ่อแตกเมื่อเดือนก่อนเจ้า พ่อใช้มายี่สิบปี หนูจะซื้อใบใหม่ไปให้"),
   {n:"nar",t:"ใบบัวเปิดสมุดเวทีของพ่อ หน้าลำปางมีตั๋วชนะกับลายมือว่า \"ชนะ แต่ขาเจ็บ ม้าเหล็กถีบแรง\""},
   B("sad","เป็นตั๋วใบสุดท้ายก่อนพ่อเลิกชกเจ้า… หลังจากนั้นพ่อก็อยู่แต่ในค่าย สอนหนูคนเดียว"),
   ...rgJealStep(G,"ใบบัว",0,"near"),
   ...book(G,"north")]};};
 /* her night out, the first time in each province */
 RG_DATE.chiangrai=G=>[{n:"nar",bg:"night_north",t:"สองทุ่มตรง หอนาฬิกากลางเมืองเชียงรายเปิดไฟเปลี่ยนสีพร้อมเสียงเพลง ใบบัวจูงแขนเสื้อผู้จัดการวิ่งไปให้ทันพอดี"},
   B("happy","ทันพอดีเจ้า! หอนาฬิกานี้คนสร้างคนเดียวกับวัดร่องขุ่นเลยนะ ไฟเปลี่ยนสีทุกชั่วโมงเจ้า"),
   B("flustered","สองปีก่อนหนูมาดูคนเดียวตอนมาชกที่นี่… คนรอบ ๆ มากันเป็นคู่ ๆ หมดเลยเจ้า",{choice:[
    {t:"\"ปีนี้ไม่ได้มาคนเดียวแล้วนะ\"",fx:G2=>rgMeet(G2,"baibua",2),then:[B("flustered","…เจ้า ปีนี้บ่ได้มาคนเดียวแล้ว"),{n:"nar",t:"ไฟเปลี่ยนจากสีทองเป็นสีชมพู ใบบัวมองไฟ ไม่ยอมหันมามองหน้าเลยจนเพลงจบ"}]},
    {t:"ชวนรอดูรอบสามทุ่มอีกรอบ",fx:G2=>rgMeet(G2,"baibua",3),then:[B("happy","ได้เจ้า! …ระหว่างรอ ไปกินขนมจีนน้ำเงี้ยวกันก่อนนะ หนูหิวแล้ว")]},
    {t:"ถ่ายรูปไฟไว้ให้พ่อเธอดู",fx:G2=>rgMeet(G2,"baibua",1),then:[B("happy","ดีเจ้า พ่อชอบของสวย ๆ …แต่พ่อต้องถามแน่ว่าใครถ่าย")]}]})];
 RG_DATE.nan=G=>[{n:"nar",bg:"night_north",t:"ตลาดคืนข่วงเมืองน่าน คนนั่งกินข้าวบนเสื่อหน้าวัดภูมินทร์ ใบบัวปูเสื่อผืนเล็กรอไว้แล้ว ขนาดพอดีสองคน"},
   B("happy","หนูซื้อข้าวแคบกับไส้อั่วมาแล้วเจ้า เสื่อผืนนี้… ร้านเหลือแค่ผืนเล็กเจ้า บ่ได้ตั้งใจนะ"),
   {n:"nar",t:"วงดนตรีพื้นเมืองเล่นสะล้อซอซึง เด็ก ๆ ฟ้อนอยู่หน้าวิหาร ภาพกระซิบรักบนผนังเปิดไฟสลัว ๆ",choice:[
    {t:"กระซิบข้างหูว่า \"ขอบคุณที่พามานะ\"",fx:G2=>rgMeet(G2,"baibua",3),then:[{n:"nar",t:"ข้าวแคบหลุดจากมือใบบัว"},B("flustered","…ผู้จัดการ! ใต้ภาพนั้นเลยนะเจ้า! คนเห็นกันหมดแล้ว…")]},
    {t:"ถามเรื่องยายของเธอ",fx:G2=>rgMeet(G2,"baibua",2),then:[B("happy","ยายสอนหนูทอผ้าเจ้า แต่หนูทอเบี้ยวทุกผืน ยายเลยบอกว่าไปชกมวยดีกว่า")]},
    {t:"นั่งฟังดนตรีเงียบ ๆ",fx:G2=>rgMeet(G2,"baibua",2),then:[{n:"nar",t:"เพลงจบไปสามเพลง พอถึงเพลงที่สี่ ใบบัวเอนหัวพิงไหล่ผู้จัดการ แล้วทำเป็นหลับ"}]}]}];
 RG_DATE.uttaradit=G=>[{n:"nar",bg:"night_north",t:"ร้านข้าวต้มริมแม่น้ำน่าน ใบบัวสั่งข้าวต้มปลาสองถ้วย แล้วเลื่อนตะกร้าลางสาดมาไว้กลางโต๊ะ"},
   B("sad","หนูซ้อมพูดกับพ่อมาสามวันแล้วเจ้า ว่าหนูจะดูแลค่ายเอง บ่ต้องห่วง… แต่พอเจอหน้าพ่อ หนูพูดบ่ออกทุกที"),
   B("flustered","ผู้จัดการลองเป็นพ่อหนูได้ไหมเจ้า… ให้หนูซ้อมพูดรอบเดียว",{choice:[
    {t:"ทำเสียงทุ้ม \"ว่ามาลูก\"",fx:G2=>rgMeet(G2,"baibua",3),then:[B("happy","ฮ่า ๆ พ่อบ่ได้เสียงทุ้มขนาดนั้นเจ้า!"),B("happy","…พ่อเจ้า หนูจะดูแลค่ายบัวท่าเสาเอง พ่อพักเข่าเถอะ… พูดได้แล้วเจ้า! พูดได้ครบเลย!")]},
    {t:"\"ซ้อมกับฉันก็ได้ แต่วันจริงฉันจะไปยืนข้าง ๆ ด้วย\"",fx:G2=>rgMeet(G2,"baibua",3),then:[B("flustered","…สัญญานะเจ้า ถ้ามีคนยืนข้าง ๆ หนูพูดได้แน่")]},
    {t:"\"กินลางสาดก่อน ท้องอิ่มแล้วค่อยกล้า\"",fx:G2=>rgMeet(G2,"baibua",1),then:[B("happy","เจ้า… หนูกินไปสิบลูกแล้วยังบ่กล้าเลยเจ้า")]}]})];
 RG_DATE.lampang=G=>[{n:"nar",bg:"night_north",t:"ถนนคนเดินกาดกองต้าริมแม่น้ำวัง ตึกไม้เก่าเปิดไฟสีเหลือง ใบบัวถือถุงชามตราไก่ไว้แน่นเหมือนกลัวมันแตก"},
   B("flustered","ผู้จัดการช่วยถือให้หน่อยได้ไหมเจ้า… บ่ใช่ว่าหนัก หนูแค่อยากมีมือว่างไว้… ไว้ซื้อขนมเจ้า!",{choice:[
    {t:"ถือถุงให้ แล้วยื่นมืออีกข้างให้",fx:G2=>rgMeet(G2,"baibua",3),then:[{n:"nar",t:"ใบบัวมองมือที่ยื่นมานานจนคนเดินชนไหล่ แล้วค่อย ๆ จับปลายนิ้วไว้สองนิ้ว"},B("flustered","…สองนิ้วก่อนนะเจ้า")]},
    {t:"ถือถุงให้แล้วไปซื้อขนมด้วยกัน",fx:G2=>rgMeet(G2,"baibua",2),then:[B("happy","ข้าวแต๋นน้ำแตงโมเจ้า! ของดีลำปาง หนูซื้อสองถุง ถุงหนึ่งของผู้จัดการ")]},
    {t:"\"ระวังชามแตกนะ\"",fx:G2=>rgMeet(G2,"baibua",1),then:[B("pout","…เจ้า หนูถือเองก็ได้")]}]})];
 /* her usual nights after that, in turn */
 RG_DATEP.baibua=[
  G=>[{n:"nar",bg:"night_north",t:"ถนนคนเดินคืนนี้คนเยอะ ใบบัวเดินช้า ๆ ให้ผู้จัดการเดินทัน"},B("flustered","ถ้าหลงกัน… จับแขนเสื้อหนูไว้ก็ได้นะเจ้า"),{n:"nar",t:"มือเกือบชนกันหลายครั้ง แต่ไม่มีใครพูดอะไร"}],
  G=>[{n:"nar",bg:"fair",t:"งานวัดใกล้โรงแรมมีซุ้มปาลูกโป่ง ใบบัวปาโดนลูกเดียวจากสิบลูก ได้ตุ๊กตาช้างตัวเล็กมา"},B("flustered","เอาไปเจ้า… ช้างตัวนี้หน้าเหมือนผู้จัดการ ตอนง่วง ๆ")],
  G=>[{n:"nar",bg:"rooftop_nan",t:"บนดาดฟ้าโรงแรม ลมหนาวพัดแรง ดาวเต็มฟ้า ใบบัวแกะผ้าพันคอลายตีนจกออกมาพันให้ผู้จัดการ"},B("happy","หนูขี้หนาวน้อยกว่าเจ้า… อยู่เหนือมาทั้งชีวิตแล้ว"),{n:"nar",t:"ห้านาทีต่อมา ใบบัวจามสองที แต่ไม่ยอมขอผ้าพันคอคืน"}]];
}

/* ---------- Isan: Tabtim's somtam card — one stamp a province, the prize waits in Korat ---------- */
{const T=rgLine("tabtim");
 const card=(G)=>{const n=rgProvN(G,"isan");return n>=4?[T("happy","ครบสี่ช่องแล้วเด้อ! รางวัลคือ… ส้มตำครกที่ห้า ทับทิมตำเองที่บ้านโคราช ตอนพี่มาชิงถ้วยที่พิมาย"),T("happy","ถ้าแพ้ ทับทิมกะตำให้คือเก่าเด้อ แต่ใส่พริกสามสิบเม็ด ฮ่า ๆ"),{n:"nar",t:"บัตรสะสมส้มตำของทับทิม ครบ 4/4 ช่อง"}]
   :[{n:"nar",t:`บัตรสะสมส้มตำของทับทิม ${n}/4 ช่อง · ช่องที่เหลือรออยู่ที่จังหวัดอื่น`}];};
 RG_PROV.udon=(G,D)=>{const opp=REGION.oppName(G,"udon"),ploy=rgInT(G,"ploy");return {
  meet:[{n:"nar",bg:"boat",t:"ตีห้าครึ่ง ทับทิมนัดทุกคนที่ท่าเรือหนองหาน เรือลำเล็กสามลำจอดรอ ทับทิมยืนบนหัวเรือ สวมหมวกปีกกว้าง โบกไม้พายสองมือ"},
   T("happy","ซำบายดีบ่พี่ผู้จัดการ! ขึ้นเรือเร็ว ๆ เด้อ ทะเลบัวแดงบานแค่ตอนเช้า สายแล้วหุบหมดเลย"),
   ...rgProvTip(G,"udon",[T("happy",`${opp}ใช้เตะบัวแดงบานเด้อ เตะสูงสวยเหมือนดอกบัวบาน แต่บานช้า`),T("happy","เขาง้างเข่าสูงก่อนเตะทุกที เห็นเข่ายกเมื่อไหร่ ก้าวเข้าไปตัดหน้าเลยเด้อ")],"ทับทิม")],
  body:[{n:"nar",t:"เรือแล่นออกไปกลางหนอง ดอกบัวแดงบานเต็มผิวน้ำสุดสายตา หมอกบาง ๆ ลอยอยู่เหนือน้ำ ทุกคนเงียบไปพร้อมกัน"},
   T("happy","งามบ่ล่ะ! ทับทิมมาที่นี่ทุกปีกับแม่เด้อ"),
   {n:"nar",t:"ทับทิมควักบัตรกระดาษแข็งออกจากกระเป๋าคาดเอว หัวบัตรเขียนด้วยปากกาเมจิกว่า \"บัตรสะสมส้มตำสี่จังหวัด ทับทิมรับรอง\" มีช่องว่างสี่ช่อง"},
   T("happy","เข็มขัดมีสี่เส้น ส้มตำกะมีสี่ร้าน! ไปจังหวัดไหน ทับทิมพาไปร้านเด็ดของจังหวัดนั้น กินครบสี่ช่องแล้ว… มีรางวัลเด้อ",{choice:[
    {t:"ถามว่ารางวัลคืออะไร",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("flustered","บอกบ่ได้! …ไว้ครบสี่ช่องก่อนเด้อ ห้ามถามอีก")]},
    {t:"ถามว่าช่องแรกเป็นร้านไหน",fx:G2=>rgMeet(G2,"tabtim",1),then:[T("happy","ตำซั่วร้านป้าหนูริมหนองเด้อ ใส่ขนมจีนพูนจาน")]},
    {t:"\"ฉันกินเผ็ดไม่ค่อยได้นะ\"",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("happy","บ่เป็นหยัง! ทับทิมสั่งเผ็ดน้อยให้ …ห้าเม็ด เผ็ดน้อยของทับทิมคือห้าเม็ดเด้อ ฮ่า ๆ")]}]}),
   {n:"nar",bg:"somtam_stall",t:"สายวันนั้นที่ร้านป้าหนูริมหนองหาน ทับทิมปั๊มตรายางรูปครกลงช่องแรก แล้วเขียนตัวเล็ก ๆ ว่า \"แซบ สี่พริกครึ่ง\""},
   T("sad","เมื่อก่อนพ่อกะพามาตกปลาที่นี่เด้อ… ก่อนทับทิมเลิกต่อยหมัดแล้วหันมาเตะ"),
   T("happy","อ้าว! ทำหน้าจั่งซั่นเฮ็ดหยัง กินส้มตำต่อเด้อ ช่องแรกต้องกินให้หมดจาน!"),
   ...rgIf(ploy,[{n:"ploy",with:"tabtim",f:"happy",l:"casual",t:"ทับทิม… ลูกหลานหมัดหนักโคราช ทำไมถึงหันมาเตะ"},T("happy","ขาทับทิมยาวกว่าแขนเด้อพลอย ฮ่า ๆ …ไว้ทับทิมเล่าให้ฟังทีหลังเด้อ")]),
   ...rgJealStep(G,"ทับทิม",0,"near"),
   ...card(G)]};};
 RG_PROV.khonkaen=(G,D)=>{const opp=REGION.oppName(G,"khonkaen");return {
  meet:[{n:"nar",bg:"rg_northeast",t:"หน้าเมืองขอนแก่นมีไดโนเสาร์ตัวยักษ์ยืนอยู่ ทับทิมยืนใต้ไดโนเสาร์ ชูป้ายกระดาษ \"ยินดีต้อนรับค่ายศิริชัยสู่บ้านไดโนเสาร์\""},
   T("happy","พี่ผู้จัดการ! ขอนแก่นมีไดโนเสาร์แท้ ๆ เด้อ เขาขุดเจอกระดูกที่ภูเวียง ทับทิมสิเตะให้แรงเท่าหางไดโนเสาร์เลย!"),
   ...rgProvTip(G,"khonkaen",[T("happy",`${opp}ใช้เข่าทอไหมขอนแก่นเด้อ เข่าถี่ ๆ เหมือนกี่ทอผ้า ทอไปเรื่อย ๆ จนเราหมดแรง`),T("happy","อย่ายืนในวงในนาน ออกมาเตะระยะไกลใส่เขาเลย ข้างนอกเขาบ่เก่งเด้อ")],"ทับทิม")],
  body:[{n:"nar",bg:"food",t:"ทับทิมพาไปร้านไก่ย่างเขาสวนกวาง ไก่ย่างหนังกรอบวางเต็มโต๊ะ ส้มตำปูปลาร้ามาเป็นถาด"},
   T("happy","ช่องที่สองของบัตรเด้อ! ตำปูปลาร้าร้านนี้ ทับทิมให้ห้าพริกเต็ม!"),
   {n:"nar",t:"ระหว่างกิน มือถือของทับทิมสั่นไม่หยุด เป็นข้อความจากกลุ่มไลน์ครอบครัว"},
   T("happy","น้องส่งรูปผ้าไหมมาเด้อ แม่ทอผืนใหม่ สิเอาไปขายหาค่าเทอมน้องคนเล็ก"),
   T("happy","ทับทิมเป็นพี่สาวคนโตของน้อง ๆ เงินรางวัลชกมวยทุกบาทไปเป็นค่าเทอมหมดเลยเด้อ ฮ่า ๆ ทับทิมเลยมีแจ็กเก็ตตัวเดียวนี่ล่ะ",{choice:[
    {t:"\"เป็นพี่สาวที่เก่งมากเลยนะ\"",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("flustered","…อย่ามาชมกันจั่งซี้สิเด้อ ทับทิมบ่มีมุกต่อแล้ว")]},
    {t:"ขอซื้อผ้าไหมของแม่สักผืน",fx:G2=>rgMeet(G2,"tabtim",3),then:[{n:"nar",t:"ทับทิมเงียบไปนานที่สุดตั้งแต่เจอกันมา"},T("flustered","…บ่ต้องสงสารเด้อพี่ผู้จัดการ แต่ถ้าอยากได้แท้ ๆ แม่ทองามแท้ ทับทิมสิส่งไปให้")]},
    {t:"\"แล้วทับทิมได้อะไรเป็นของตัวเองบ้าง\"",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("sad","…"),T("happy","ได้ชกมวยไงเด้อ! ได้ชกทุกวันกะพอใจแล้ว")]}]}),
   ...rgJealStep(G,"ทับทิม",0,"near"),
   ...card(G)]};};
 RG_PROV.buriram=(G,D)=>{const opp=REGION.oppName(G,"buriram");return {
  meet:[{n:"nar",bg:"rg_northeast",t:"ปราสาทหินพนมรุ้งตั้งอยู่บนยอดภูเขาไฟเก่า แสงบ่ายลอดประตูหินเรียงกันเป็นแถว ทับทิมนั่งรออยู่บนบันไดนาค"},
   T("happy","มาฮอดบุรีรัมย์แล้วเด้อ! เมืองปราสาท เมืองฟุตบอล… แล้วกะเมืองสายฟ้า"),
   ...rgProvTip(G,"buriram",[T("happy",`${opp}ใช้หมัดสายฟ้าพนมรุ้งเด้อ หมัดเร็วแรงเหมือนฟ้าผ่า แต่ฟ้าบ่ผ่าซ้ำที่เดิม`),T("happy","ปล่อยหมัดแรกแล้วเขาสิรอนับหนึ่งสองก่อนหมัดต่อไป ช่วงนั้นแหละ เตะเข้าไปเลยเด้อ")],"ทับทิม")],
  body:[T("happy","รู้บ่ ปีละสี่เทื่อ แสงตะวันสิลอดประตูทั้งสิบห้าบานพอดีเป๊ะ คนโบราณคำนวณเก่งแท้"),
   T("happy","ทับทิมกะคือกัน บนเวทีคำนวณทุกก้าว นอกเวทีบ่คำนวณหยังเลย ฮ่า ๆ"),
   T("sad","พ่อทับทิมเคยเป็นแชมป์หมัดหนักโคราชเด้อ… ตอนทับทิมสิบสอง ทับทิมเลือกเตะแทนหมัด เพราะขายาว"),
   T("sad","พ่อบ่ว่าหยัง แต่พ่อกะบ่เคยมาเบิ่งทับทิมชกจักเทื่อ",{choice:[
    {t:"\"สักวันพ่อต้องมาดู\"",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("happy","…ถ้าวันนั้นมาฮอด ทับทิมสิเตะให้งามที่สุดในชีวิตเลยเด้อ")]},
    {t:"\"เตะของทับทิมก็มาจากโคราชเหมือนกันนะ\"",fx:G2=>rgMeet(G2,"tabtim",3),then:[T("surprised","…!"),T("flustered","พี่ผู้จัดการเว้าจั่งซี้ ทับทิมสิฮ้องไห้ใส่บันไดนาคแล้วเด้อ")]},
    {t:"\"หัวเราะไว้ก่อนเถอะ\"",fx:G2=>rgMeet(G2,"tabtim",1),then:[T("happy","ฮ่า ๆ ถนัดอยู่แล้ว!")]}]}),
   {n:"nar",bg:"somtam_stall",t:"ร้านส้มตำข้างสนามฟุตบอล ทับทิมปั๊มช่องที่สาม แล้วเขียนว่า \"ตำไทยใส่ปู แซบสามพริก บรรยากาศเต็มสิบ\""},
   ...rgJealStep(G,"ทับทิม",0,"near"),
   ...card(G)]};};
 RG_PROV.ubon=(G,D)=>{const opp=REGION.oppName(G,"ubon");return {
  meet:[{n:"nar",bg:"mekong",t:"ที่โขงเจียม แม่น้ำโขงสีขุ่นกับแม่น้ำมูลสีครามไหลมาบรรจบกันเป็นสองสี ทับทิมยืนรอบนแพริมน้ำ"},
   T("happy","อุบลแล้วเด้อ! จังหวัดนี้ทับทิมรอมานานสุด"),
   ...rgProvTip(G,"ubon",[T("happy",`${opp}ใช้ศอกเทียนพรรษาเด้อ ศอกสลักลายงามเหมือนเทียนแห่ แต่ช้า`),T("happy","ถ้าเขาเดินหน้ามาเรื่อย ๆ อย่าแลกศอก ถอยแล้วเตะขาให้เขาเดินบ่ไหวเด้อ")],"ทับทิม")],
  body:[T("happy","แม่น้ำสองสีนี่เด้อ ไหลมาฮอดกันแล้วกะบ่ปนกันง่าย ๆ ไหลคู่กันไปเป็นกิโล"),
   T("flustered","ทับทิมว่ามันคือคนสองคน… คนหนึ่งเสียงดัง อีกคนเงียบ ๆ แต่ไปทางเดียวกัน… อุ๊ย ทับทิมเว้าหยังไปเนี่ย ลืมไปเด้อ ๆ",{choice:[
    {t:"\"คนเสียงดังคือทับทิม แล้วคนเงียบ ๆ ล่ะ\"",fx:G2=>rgMeet(G2,"tabtim",3),then:[T("flustered","…บ่บอก! ถามจั่งซี้โกงแท้!")]},
    {t:"\"พูดอีกทีได้ไหม ฟังไม่ทัน\"",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("pout","บ่เว้าแล้ว! …เว้าได้ปีละเทื่อเด้อ")]},
    {t:"ชวนถ่ายรูปกับแม่น้ำ",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("happy","ได้! ยืนตรงเส้นแบ่งสีเด้อ คนละฝั่ง… ฮ่า ๆ")]}]}),
   {n:"nar",bg:"somtam_stall",t:"ร้านส้มตำริมแม่น้ำมูลตอนเย็น ทับทิมกินไปครึ่งจานแล้วหยิบบัตรขึ้นมาปั๊ม"},
   ...rgJealStep(G,"ทับทิม",0,"near"),
   ...card(G)]};};
 RG_DATE.udon=G=>[{n:"nar",bg:"night_isan",t:"คืนนั้นมีหมอลำซิ่งเปิดวงหลังตลาด ทับทิมจูงมือผู้จัดการแหวกคนไปยืนหน้าเวที"},
   T("happy","วงนี้ม่วนที่สุดในอุดรเด้อ! ฟ้อนเป็นบ่พี่? บ่เป็นกะบ่เป็นหยัง ทับทิมสอน",{choice:[
    {t:"ฟ้อนตามทับทิม",fx:G2=>rgMeet(G2,"tabtim",3),then:[{n:"nar",t:"ผู้จัดการฟ้อนผิดจังหวะทุกท่า ทับทิมหัวเราะจนนั่งลงกับพื้น แต่ยังจับมือไว้ไม่ปล่อย"},T("happy","พี่ฟ้อนคือหุ่นยนต์เด้อ! …ทับทิมมักอยู่")]},
    {t:"ยืนถือน้ำรอข้างเวที",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("happy","พี่ผู้จัดการเป็นผู้จัดการแม้แต่หน้าเวทีหมอลำ ฮ่า ๆ ยื่นน้ำมาเด้อ คอแห้งแล้ว")]},
    {t:"ขอเพลงให้ทับทิม",fx:G2=>rgMeet(G2,"tabtim",2),then:[{n:"nar",t:"หมอลำประกาศกลางเวที \"เพลงนี้มีคนขอให้น้องผมแดงหน้าเวทีเด้อ\" ทับทิมหน้าแดงกว่าผมตัวเอง"}]}]})];
 RG_DATE.khonkaen=G=>[{n:"nar",bg:"night_isan",t:"รอบบึงแก่นนครตอนค่ำ คนออกมาวิ่งกันเต็มทาง ทับทิมชี้ไปที่ทางวิ่ง"},
   T("happy","ท้าวิ่งรอบบึง! ใครแพ้เลี้ยงข้าวเหนียวหมูปิ้งเด้อ!",{choice:[
    {t:"วิ่งสุดแรง",fx:G2=>rgMeet(G2,"tabtim",2),then:[{n:"nar",t:"ผู้จัดการแพ้ขาดลอย แต่ช่วงสุดท้ายทับทิมวิ่งย้อนกลับมาวิ่งข้าง ๆ"},T("happy","แพ้แล้วเด้อ! …แต่ทับทิมวิ่งกลับมาหาเองนะ บ่นับว่าชนะ ฮ่า ๆ")]},
    {t:"ชวนเดินช้า ๆ คุยกันแทน",fx:G2=>rgMeet(G2,"tabtim",3),then:[T("happy","ได้ ๆ เดินกะได้ …แท้ ๆ ทับทิมกะเมื่อยขาเด้อ แต่บ่อยากบอก")]},
    {t:"ยอมแพ้ตั้งแต่ยังไม่วิ่ง",fx:G2=>rgMeet(G2,"tabtim",1),then:[T("pout","ขี้โกง! …ซื้อหมูปิ้งให้ทับทิมสิบไม้เลยเด้อ")]}]})];
 RG_DATE.buriram=G=>[{n:"nar",bg:"night_isan",t:"ทับทิมพาไปนั่งบนอัฒจันทร์ว่างของสนามฟุตบอลเล็ก ๆ ไฟสนามยังเปิดอยู่ครึ่งหนึ่ง"},
   T("happy","ทับทิมมักที่โล่ง ๆ เด้อ ตะโกนได้ เป็นคนเสียงดังมันกะเหนื่อยคือกัน ต้องหาที่ตะโกนให้หมดก่อนกลับบ้าน"),
   T("happy","พี่ลองตะโกนเบิ่งบ่",{choice:[
    {t:"ตะโกน \"ทับทิมเก่งที่สุด!\"",fx:G2=>rgMeet(G2,"tabtim",3),then:[T("flustered","…! ตะโกนชื่อทับทิมเฮ็ดหยังเล่า! คนเฝ้าสนามได้ยินแล้วเด้อ!")]},
    {t:"ตะโกนเชียร์ค่ายศิริชัย",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("happy","ฮ่า ๆ รักค่ายแท้ ทับทิมตะโกนตามเด้อ \"ศิริชัยจงเจริญ… แต่ถ้วยอีสานเป็นของทับทิม!\"")]},
    {t:"\"ฉันฟังทับทิมตะโกนดีกว่า\"",fx:G2=>rgMeet(G2,"tabtim",2),then:[{n:"nar",t:"ทับทิมตะโกนจนเสียงแหบ เรื่องค่าเทอมน้อง เรื่องเข่าที่เจ็บ เรื่องพ่อ แล้วหันมายิ้มเหมือนไม่มีอะไรเกิดขึ้น"},T("happy","โล่งแล้วเด้อ! ไปกินลาบกัน")]}]})];
 RG_DATE.ubon=G=>[{n:"nar",bg:"night_isan",t:"ทุ่งศรีเมืองยามค่ำ ต้นเทียนพรรษายักษ์แกะสลักลายละเอียดตั้งอยู่กลางสวน ทับทิมเดินวนดูเป็นรอบที่สาม"},
   T("happy","ช่างแกะเทียนต้นนี้ใช้เวลาหลายเดือนเด้อ แกะพลาดนิดเดียวกะต้องเริ่มใหม่"),
   T("flustered","ทับทิมใจร้อน แกะเทียนบ่เคยได้จักเทื่อ… แต่ถ้าเป็นคนที่ทับทิมอยากให้ ทับทิมว่าทับทิมรอได้หลายเดือนคือกัน",{choice:[
    {t:"\"รอใครอยู่เหรอ\"",fx:G2=>rgMeet(G2,"tabtim",3),then:[T("flustered","…ถามซื่อ ๆ จั่งซี้ ทับทิมสิตอบจั่งได๋เล่า!")]},
    {t:"ซื้อเทียนแกะลายเล่มเล็กให้",fx:G2=>rgMeet(G2,"tabtim",3),then:[{n:"nar",t:"ทับทิมถือเทียนเล่มเล็กไว้สองมือตลอดทางกลับ ไม่ยอมใส่กระเป๋า"}]},
    {t:"\"ใจร้อนก็ดีนะ บนเวทีเตะไว\"",fx:G2=>rgMeet(G2,"tabtim",1),then:[T("happy","แม่นแล้ว! พี่ผู้จัดการเข้าใจทับทิมที่สุด ฮ่า ๆ")]}]})];
 RG_DATEP.tabtim=[
  G=>[{n:"nar",bg:"night_isan",t:"ร้านส้มตำหน้าโรงแรมยังเปิดอยู่ ทับทิมสั่งมาสามจาน"},T("happy","ร้านนี้แซบหลาย… ฮ่า ๆ ๆ เผ็ดจนน้ำตาไหลแล้วเด้อ"),{n:"nar",t:"ทับทิมหัวเราะเสียงดังทั้งร้าน แต่พอผู้จัดการยื่นทิชชูให้ เธอเงียบไปครู่หนึ่ง"}],
  G=>[{n:"nar",bg:"night_isan",t:"ร้านคาราโอเกะหน้าโรงแรม ทับทิมร้องเพลงลูกทุ่งเสียงดังลั่น แล้วยื่นไมค์ให้ผู้จัดการตอนท่อนหวาน"},T("flustered","ท่อนนี้พี่ร้องเด้อ! …ท่อนที่ว่าคิดฮอดน่ะ ทับทิมร้องบ่ได้ เขิน")],
  G=>[{n:"nar",bg:"night_isan",t:"ตลาดโต้รุ่ง ทับทิมสั่งไข่กระทะสองชุด กินชุดตัวเองหมดแล้วจ้องชุดของผู้จัดการ"},T("happy","ไข่ดาวลูกนั้นมันมองทับทิมอยู่เด้อพี่… มันอยากให้ทับทิมกิน ฮ่า ๆ")]];
}

/* ---------- South: Chaba picks one shell a province for her brother's wind chime ---------- */
{const C=rgLine("chaba");
 const chime=(G)=>{const n=rgProvN(G,"south");return n>=4?[C("happy","…ครบสี่อัน"),C("flustered","จะร้อยเชือกที่ภูเก็ต …ผู้จัดการ มาช่วยร้อย ตอนมาชิงถ้วย"),{n:"nar",t:"กระดิ่งลมเปลือกหอยของชบา ครบ 4/4 อัน"}]
   :[{n:"nar",t:`กระดิ่งลมเปลือกหอยของชบา ${n}/4 อัน · อันต่อไปรออยู่ที่จังหวัดอื่น`}];};
 RG_PROV.chumphon=(G,D)=>{const opp=REGION.oppName(G,"chumphon");return {
  meet:[{n:"nar",bg:"phuket_beach",t:"หาดทุ่งวัวแล่นตอนเช้า มอเตอร์ไซค์พ่วงข้างสีซีดจอดอยู่บนทราย ชบานั่งยองอยู่ริมน้ำ ไม่หันมาจนรถของค่ายจอดสนิท"},
   C("happy","…มาถึงแล้ว ชุมพร ประตูภาคใต้"),
   ...rgProvTip(G,"chumphon",[C("happy",`${opp}ใช้เตะนางนวลโฉบ …โฉบจากข้างบน เร็ว`),C("happy","…แต่โฉบแล้วต้องบินขึ้น ตอนบินขึ้น เข้าไป")],"ชบา")],
  body:[{n:"nar",t:"ชบาก้มลงเก็บเปลือกหอยสีส้มอมชมพูขึ้นมาหนึ่งอัน ล้างน้ำทะเล แล้วยกขึ้นส่องกับแดด"},
   C("happy","…ให้พี่ชาย"),
   C("happy","พี่ออกจากบ้านนาน ๆ ม่ายได้ ชบาไปไหน เก็บหอยไปให้ ทำกระดิ่งลม แขวนหน้าต่าง"),
   C("flustered","…สี่จังหวัด สี่อัน ครบแล้วจะร้อยเชือก …ช่วยหาด้วย ได้ตะ",{choice:[
    {t:"ก้มลงช่วยหาอย่างจริงจัง",fx:G2=>rgMeet(G2,"chaba",3),then:[{n:"nar",t:"สิบนาทีต่อมา ผู้จัดการยื่นเปลือกหอยรูปหัวใจเบี้ยว ๆ ให้ ชบามองอยู่นาน แล้วเก็บใส่กระเป๋าเสื้อ ไม่ใช่ถุงหอย"},C("flustered","…อันนี้ ม่ายให้พี่ชาย")]},
    {t:"\"พี่ชายต้องชอบแน่\"",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","…อือ พี่ชอบเสียงทะเล")]},
    {t:"\"ทำไมไม่พาพี่ชายมาด้วยล่ะ\"",fx:G2=>rgMeet(G2,"chaba",1),then:[C("sad","…สักวัน ตอนขาพี่ดีขึ้น")]}]}),
   {n:"nar",t:"ก่อนออกจากหาด ชบาแจกกล้วยเล็บมือนางคนละหวีโดยไม่พูดอะไรสักคำ ยกเว้นตอนยื่นให้ผู้จัดการ"},
   C("happy","…หวีนี้ หวานสุด"),
   ...rgJealStep(G,"ชบา",0,"near"),
   ...chime(G)]};};
 RG_PROV.surat=(G,D)=>{const opp=REGION.oppName(G,"surat"),mali=rgInT(G,"mali");return {
  meet:[{n:"nar",bg:"market",t:"ตลาดริมแม่น้ำตาปีตอนสาย ชบายืนอยู่หน้าแผงหอยนางรม มือถือถุงเงาะโรงเรียนสองถุง"},
   C("happy","…สุราษฎร์ ไชยาอยู่ม่ายไกล"),
   ...rgProvTip(G,"surat",[C("happy",`${opp}ใช้ศอกเปลือกหอยดอนสัก …ปิดตัวแน่น เหมือนหอย`),C("happy","…รอให้อ้าเอง ตอนเขาออกศอก ข้างใต้ว่าง")],"ชบา")],
  body:[{n:"nar",t:"ชบาแกะหอยนางรมตัวโตให้ทุกคน มือเร็วจนแม่ค้ายังหันมามอง"},
   C("happy","…พี่ชายสอนแกะ ตอนเด็ก"),
   ...rgIf(mali,[{n:"mali",with:"chaba",f:"happy",l:"casual",t:"พี่ชบาแกะหอยเร็วเหมือนเดิมเลย…"},C("happy","…กินไป")]),
   C("happy","…แกะเป็นตะ",{choice:[
    {t:"ขอให้ชบาแกะให้ตัวหนึ่ง",fx:G2=>rgMeet(G2,"chaba",3),then:[{n:"nar",t:"ชบาแกะตัวที่ใหญ่ที่สุดในถาด บีบมะนาว โรยหอมเจียว แล้ววางตรงหน้าผู้จัดการ ทั้งหมดนั้นโดยไม่มองหน้าเลย"}]},
    {t:"ลองแกะเอง",fx:G2=>rgMeet(G2,"chaba",2),then:[{n:"nar",t:"มีดลื่น ชบาคว้ามือผู้จัดการไว้ทัน"},C("flustered","…ซุ่มซ่าม ม่ายต้องแกะ ฉานแกะเอง")]},
    {t:"ถามเรื่องพี่ชาย",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","…พี่แกะหอยเก่งที่สุดในหมู่บ้าน ตอนนี้ยังเก่ง นั่งแกะได้")]}]}),
   {n:"nar",t:"เปลือกหอยนางรมเปลือกหนึ่ง ด้านในเป็นมุกสีรุ้ง ชบาล้างน้ำแล้วห่อทิชชูเก็บไว้"},
   ...rgJealStep(G,"ชบา",0,"near"),
   ...chime(G)]};};
 RG_PROV.nakhonsi=(G,D)=>{const opp=REGION.oppName(G,"nakhonsi");return {
  meet:[{n:"nar",bg:"temple",t:"หน้าวัดพระมหาธาตุเมืองนครศรีธรรมราช เจดีย์ขาวยอดทองสูงเสียดฟ้า ชบายืนรอใต้ต้นไม้ หน้านิ่งเหมือนทุกครั้ง"},
   C("happy","…เมืองคอน ข้าวแกงหรอย ไปกินก่อน แล้วค่อยแหลง"),
   ...rgProvTip(G,"nakhonsi",[C("happy",`${opp}ใช้หมัดหนังตะลุง …ขยับเยอะ หลอกเยอะ เหมือนเชิดหนัง`),C("happy","…ดูเท้า ม่ายดูมือ เท้าม่ายหลอก")],"ชบา")],
  body:[{n:"nar",bg:"nangtalung",t:"บ่ายนั้น ชบาพาทุกคนไปบ้านหนังตะลุงเก่าแก่ ช่างกำลังตอกลายหนังวัวเป็นรูปตัวตลก"},
   C("happy","…ชบาชอบไอ้เท่ง หน้าตาย ม่ายยิ้ม แต่คนดูหัวเราะ",{choice:[
    {t:"\"เหมือนชบาเลยนะ\"",fx:G2=>rgMeet(G2,"chaba",3),then:[C("flustered","…ม่ายเหมือน"),{n:"nar",t:"แต่ตอนออกจากร้าน ชบาซื้อรูปหนังไอ้เท่งตัวเล็กมาหนึ่งตัว แล้วยื่นให้ผู้จัดการ"}]},
    {t:"ขอให้ชบาลองเชิดหนัง",fx:G2=>rgMeet(G2,"chaba",2),then:[{n:"nar",t:"ชบาเชิดหนังไอ้เท่ง ทำเสียงใต้ทุ้ม ๆ ว่า \"ผู้จัดการศิริชัย หล่อม่ายเท่าไอ้เท่ง\" ทุกคนหัวเราะลั่น ชบายังหน้าตายเหมือนเดิม"}]},
    {t:"ซื้อรูปหนังไปฝากพี่ชายชบา",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","…พี่ชอบไอ้เท่ง จะแขวนคู่กับกระดิ่งลม")]}]}),
   {n:"nar",bg:"phuket_beach",t:"ขากลับ ชบาแวะชายหาดนอกเมือง เดินก้มหาอยู่นาน แล้วยกเปลือกหอยลายเสือขึ้นมาอันหนึ่ง"},
   ...rgJealStep(G,"ชบา",0,"near"),
   ...chime(G)]};};
 RG_PROV.songkhla=(G,D)=>{const opp=REGION.oppName(G,"songkhla");return {
  meet:[{n:"nar",bg:"sea",t:"หาดสมิหลาตอนเย็น รูปปั้นนางเงือกทองนั่งหวีผมอยู่บนโขดหิน ชบายืนกอดอกอยู่ข้างรูปปั้น หน้านิ่งไม่ต่างกัน"},
   C("happy","…สงขลา ไกลสุด ขับมาไหว ตะ"),
   ...rgProvTip(G,"songkhla",[C("happy",`${opp}ใช้เตะนางเงือกสมิหลา …เตะแล้วถอย ถอยแล้วเตะ เหมือนคลื่น`),C("happy","…อย่าไล่ ยืนรอ คลื่นต้องกลับมาเอง")],"ชบา")],
  body:[C("happy","…คนชอบมาจับผมนางเงือก ว่าเรียนเก่ง"),
   C("flustered","…ชบาจับตอนจะสอบ ม.หก สอบตก",{choice:[
    {t:"หลุดหัวเราะ",fx:G2=>rgMeet(G2,"chaba",2),then:[C("pout","…ขำ ตะ"),{n:"nar",t:"ชบามองค้อน แต่มุมปากขยับนิดหนึ่ง"}]},
    {t:"\"ลองจับอีกที ขอให้ชนะทุกไฟต์\"",fx:G2=>rgMeet(G2,"chaba",3),then:[{n:"nar",t:"ชบาเอื้อมมือไปแตะผมนางเงือก แล้วหันกลับมามอง"},C("flustered","…ขอแล้ว ขอให้ผู้จัดการด้วย")]},
    {t:"\"สอบตก แต่ได้เป็นแชมป์ภาคนะ\"",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","…อือ ดีกว่า")]}]}),
   {n:"nar",t:"ชบาเดินลงไปที่ชายน้ำ เก็บเปลือกหอยเม็ดเล็กสีขาวขึ้นมาอันหนึ่ง แล้วยื่นให้ผู้จัดการถือไว้ก่อน"},
   ...rgJealStep(G,"ชบา",0,"near"),
   ...chime(G)]};};
 RG_DATE.chumphon=G=>[{n:"nar",bg:"night_south",t:"ริมปากน้ำชุมพรยามค่ำ เรือไดหมึกเปิดไฟเขียวเรียงเต็มทะเลเหมือนเมืองลอยน้ำ ชบานั่งห้อยขาอยู่บนสะพานปลา"},
   C("happy","…พี่ชายเคยออกเรือแบบนั้น ชบานั่งรอตรงนี้ นับไฟ"),
   C("flustered","…คืนนี้ นับเป็นเพื่อน ได้ตะ",{choice:[
    {t:"นั่งนับไฟด้วยกัน",fx:G2=>rgMeet(G2,"chaba",3),then:[{n:"nar",t:"นับได้หนึ่งร้อยสี่สิบสองลำ ชบาหลับพิงไหล่ไปตั้งแต่เลขสี่สิบ ผู้จัดการนับต่อคนเดียวจนจบ"}]},
    {t:"\"นับผิดแล้ว ตรงนั้นสองลำ\"",fx:G2=>rgMeet(G2,"chaba",2),then:[C("pout","…เริ่มใหม่"),{n:"nar",t:"ชบาเริ่มนับใหม่สามรอบ เหมือนตั้งใจนับผิด"}]},
    {t:"ซื้อปลาหมึกย่างมานั่งกิน",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","…หรอย")]}]})];
 RG_DATE.surat=G=>[{n:"nar",bg:"night_south",t:"ถนนคนเดินริมแม่น้ำตาปี ชบาเดินผ่านร้านตุ๊กตา หยุดตรงตุ๊กตาแมวน้ำตัวกลมอยู่สามวินาที แล้วเดินต่อเหมือนไม่มีอะไรเกิดขึ้น",choice:[
    {t:"ย้อนกลับไปซื้อให้",fx:G2=>rgMeet(G2,"chaba",3),then:[C("flustered","…ม่ายได้อยากได้"),{n:"nar",t:"แต่ชบากอดตุ๊กตาแมวน้ำไว้แน่นจนถึงหน้าโรงแรม"}]},
    {t:"\"ชอบตัวนั้นเหรอ\"",fx:G2=>rgMeet(G2,"chaba",2),then:[C("flustered","…ม่าย"),C("flustered","…นิดหนึ่ง")]},
    {t:"ทำเป็นไม่เห็น",fx:G2=>rgMeet(G2,"chaba",1),then:[{n:"nar",t:"ชบาหันกลับไปมองร้านตุ๊กตาอีกสองครั้งก่อนถึงโรงแรม"}]}]}];
 RG_DATE.nakhonsi=G=>[{n:"nar",bg:"night_south",t:"ร้านน้ำชายามดึกในเมืองคอน คนนั่งดูบอลเต็มร้าน ชบาสั่งชาร้อนสองแก้วกับโรตีมะตะบะหนึ่งจาน"},
   C("happy","…ร้านน้ำชา คนใต้แหลงทุกเรื่องที่นี่ การเมือง มวย หมา"),
   C("happy","…แหลงเรื่องอะไรดี",{choice:[
    {t:"\"เรื่องชบา\"",fx:G2=>rgMeet(G2,"chaba",3),then:[C("flustered","…เรื่องฉาน ม่ายมีอะไร"),{n:"nar",t:"แต่ชบาเล่าเรื่องตัวเองยาวที่สุดตั้งแต่รู้จักกัน ห้าประโยคเต็ม เรื่องแมวที่บ้าน เรื่องพี่ชาย เรื่องทะเล แล้วก็หยุด หน้าแดง"}]},
    {t:"\"เรื่องมวย\"",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","…ได้ แหลงทั้งคืน"),{n:"nar",t:"สองคนวาดแผนชกบนกระดาษทิชชูจนเต็มโต๊ะ"}]},
    {t:"\"ไม่ต้องพูดก็ได้ นั่งเฉย ๆ\"",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","…ชอบแบบนี้")]}]})];
 RG_DATE.songkhla=G=>[{n:"nar",bg:"night_south",t:"ถนนเมืองเก่าสงขลายามค่ำ ตึกจีนเก่าเปิดไฟสีส้ม ชบาหยุดยืนหน้าภาพวาดบนกำแพง เด็กสองคนนั่งซ้อนมอเตอร์ไซค์"},
   C("happy","…เหมือนชบากับพี่ชาย ตอนเด็ก"),
   C("flustered","…ถ่ายรูปให้หน่อย ยืนข้างภาพ",{choice:[
    {t:"ถ่ายให้ แล้วขอถ่ายคู่",fx:G2=>rgMeet(G2,"chaba",3),then:[{n:"nar",t:"ในรูปคู่ ชบายืนห่างครึ่งก้าว แต่ตอนกดชัตเตอร์ เธอขยับเข้ามาชิด"}]},
    {t:"ถ่ายให้หลาย ๆ มุม",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","…มุมนี้ ดี ส่งให้พี่")]},
    {t:"\"ยิ้มหน่อยสิ\"",fx:G2=>rgMeet(G2,"chaba",2),then:[{n:"nar",t:"ชบายิ้มกว้างจนตาหยี เป็นครั้งแรกที่ยิ้มในรูป แล้วรีบขอดูรูปเพื่อลบ แต่ผู้จัดการไม่ให้"}]}]})];
 RG_DATEP.chaba=[
  G=>[{n:"nar",bg:"andaman",t:"ชายหาดหน้าโรงแรม ทะเลกลางคืนเงียบ มีแต่เสียงคลื่น"},C("happy","…ทะเลตอนกลางคืนสวย"),{n:"nar",t:"ชบาไม่พูดอะไรอีก แต่ยืนอยู่ข้าง ๆ จนน้ำขึ้นถึงข้อเท้า"}],
  G=>[{n:"nar",bg:"night_south",t:"ชบาขี่พ่วงข้างพาไปดูพระจันทร์ขึ้นจากทะเลที่แหลมนอกเมือง"},C("happy","…ม่ายต้องพูด ดูอย่างเดียว"),{n:"nar",t:"พระจันทร์ขึ้นพ้นน้ำทั้งดวง ชบาหันมาดูว่าผู้จัดการดูอยู่หรือเปล่า แล้วหันกลับไปเร็ว ๆ"}],
  G=>[{n:"nar",bg:"night_south",t:"ร้านโรตีหน้าโรงแรม ชบาสั่งโรตีกล้วยมาสองจาน แล้ววางไว้ตรงหน้าผู้จัดการทั้งสองจาน"},C("happy","…กินให้หมด ผอม")]];
}
/* ---------- Central: Alicia shoots one vlog episode a province ---------- */
{const A=rgLine("alicia");
 const vlog=(G)=>{const n=rgProvN(G,"central");return n>=4?[A("happy","ครบสี่ตอนแล้วค่ะ! ตอนพิเศษ… ฉันจะถ่ายที่อยุธยา วันที่คุณมาชิงถ้วย"),A("flustered","ตอนนั้นฉันจะปิดกล้องนะคะ เป็นตอนที่ไม่ลงช่อง… มีคนดูคนเดียว"),{n:"nar",t:"วล็อกของอลิเซีย \"สี่จังหวัดกับค่ายศิริชัย\" ครบ 4/4 ตอน"}]
   :[{n:"nar",t:`วล็อกของอลิเซีย "สี่จังหวัดกับค่ายศิริชัย" ตอนที่ ${n}/4 · ตอนต่อไปถ่ายที่จังหวัดถัดไป`}];};
 RG_PROV.lopburi=(G,D)=>{const opp=REGION.oppName(G,"lopburi");return {
  meet:[{n:"nar",bg:"rg_central",t:"หน้าศาลพระกาฬ ลพบุรี อลิเซียยืนถือกล้องบนไม้กันสั่น สวมแว่นดำ ลิงสองตัวนั่งอยู่บนไหล่เธอ"},
   A("happy","Welcome to Lopburi~ ห้ามขำนะคะ! ลิงพวกนี้ขึ้นมาเองค่ะ ฉันไม่ได้ตั้งใจให้มันเป็นส่วนหนึ่งของคอนเทนต์!"),
   ...rgProvTip(G,"lopburi",[A("happy",`${opp}ใช้หมัดลิงหลอกเก่งค่ะ หลอกซ้ายหลอกขวาเหมือนลิงแย่งของ`),A("happy","แต่เขาหลอกสามครั้งถึงจะชกจริง นับในใจไว้ ครั้งที่สามค่อยหลบนะคะ")],"อลิเซีย")],
  body:[A("happy","ฉันมีโปรเจกต์ใหม่ค่ะ วล็อกซีรีส์ \"สี่จังหวัดกับค่ายศิริชัย\" ไปจังหวัดไหน ฉันถ่ายหนึ่งตอน"),
   A("flustered","ไม่ใช่เพราะอยากเจอคุณบ่อย ๆ นะคะ! สปอนเซอร์ขอ… แฟนคลับขอ… ทุกคนขอมาค่ะ"),
   {n:"nar",t:"ลิงบนไหล่อลิเซียคว้าแว่นดำของเธอไป แล้ววิ่งหนีขึ้นพระปรางค์",choice:[
    {t:"วิ่งไปเอาแว่นคืนให้",fx:G2=>rgMeet(G2,"alicia",2),then:[{n:"nar",t:"ผู้จัดการแลกแว่นคืนด้วยกล้วยหนึ่งหวี ลิงดูพอใจมาก อลิเซียดูพอใจกว่า"},A("flustered","…ฉากนี้ฉันขอเก็บไว้ดูคนเดียวค่ะ ไม่ลงช่อง")]},
    {t:"ถ่ายคลิปอลิเซียวิ่งไล่ลิง",fx:G2=>rgMeet(G2,"alicia",2),then:[A("pout","ห้ามโพสต์! …ถ้าโพสต์ ต้องให้เครดิตฉันเป็นนักแสดงนำนะคะ")]},
    {t:"\"ไม่มีแว่น สวยกว่านะ\"",fx:G2=>rgMeet(G2,"alicia",3),then:[A("flustered","…! ไลฟ์ไม่ได้เปิดอยู่ใช่ไหมคะ ไม่ได้เปิดใช่ไหม!")]}]},
   ...rgJealStep(G,"อลิเซีย",0,"near"),
   ...vlog(G)]};};
 RG_PROV.suphan=(G,D)=>{const opp=REGION.oppName(G,"suphan");return {
  meet:[{n:"nar",bg:"rg_central",t:"บนชั้นชมวิวของหอคอยสูงกลางเมืองสุพรรณ อลิเซียยืนชิดกระจก ชี้กล้องลงไปที่ทุ่งนาสุดสายตา"},
   A("happy","Good morning ค่ะ! จากบนนี้เห็นสุพรรณทั้งจังหวัด… ตอนนี้ต้องเปิดฉากให้อลังการค่ะ"),
   ...rgProvTip(G,"suphan",[A("happy",`${opp}ใช้เตะแม่ไม้สุพรรณค่ะ เตะตามตำราเป๊ะ ไม่มีพลาด`),A("happy","แต่ตำราก็คือตำรา เขาเตะจังหวะเดิมทุกครั้ง จับจังหวะได้ก็สวนได้ทุกลูกค่ะ")],"อลิเซีย")],
  body:[{n:"nar",bg:"market",t:"บ่ายนั้นที่ตลาดสามชุก ตลาดไม้ร้อยปีริมแม่น้ำท่าจีน อลิเซียถ่ายร้านกาแฟโบราณ ร้านขนม ร้านตัดผม ถ่ายทุกอย่างยกเว้นตัวเอง"},
   A("sad","รู้ไหมคะ คอมเมนต์ที่เยอะที่สุดในช่องฉันคือ \"สวยแต่ชกไม่เป็น\" ฉันซ้อมวันละหกชั่วโมง ก็ยังมีคนพิมพ์แบบนั้น"),
   A("sad","ฉันเลยชอบถ่ายคนอื่นมากกว่าค่ะ",{choice:[
    {t:"\"งั้นวันนี้ฉันถ่ายเธอเอง\"",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"nar",t:"ผู้จัดการถือกล้องตามอลิเซียทั้งตลาด เธอเดินแข็งเป็นหุ่นอยู่สิบนาที แล้วค่อย ๆ หัวเราะออกมาเองตอนกัดขนมร้อน ๆ"},A("flustered","…คลิปนี้ฉันขอเก็บไว้เองนะคะ ไม่ลงช่อง")]},
    {t:"\"คนที่เคยเห็นเธอชกจริง ไม่มีใครพิมพ์แบบนั้นหรอก\"",fx:G2=>rgMeet(G2,"alicia",2),then:[A("happy","…คุณพูดเหมือนเคยโดนฉันต่อยมาแล้วเลยค่ะ")]},
    {t:"\"อ่านคอมเมนต์ให้น้อยลงหน่อยก็ดีนะ\"",fx:G2=>rgMeet(G2,"alicia",1),then:[A("pout","ฉันรู้ค่ะ… แต่ทำไม่ได้ อาชีพฉันคือคอมเมนต์")]}]}),
   ...rgJealStep(G,"อลิเซีย",0,"near"),
   ...vlog(G)]};};
 RG_PROV.phetchaburi=(G,D)=>{const opp=REGION.oppName(G,"phetchaburi");return {
  meet:[{n:"nar",bg:"hill",t:"ที่สถานีรถรางขึ้นเขาวัง เมืองเพชร อลิเซียยืนรอ ถือกล่องขนมหม้อแกงซ้อนกันห้ากล่อง"},
   A("happy","เมืองเพชรค่ะ! ขนมหม้อแกงร้านดังที่สุด ต้องต่อคิวแต่เช้า… ไม่ได้ต่อเองนะคะ ผู้ช่วยต่อ …โอเค ฉันต่อเองค่ะ ชั่วโมงครึ่ง"),
   ...rgProvTip(G,"phetchaburi",[A("happy",`${opp}ใช้เข่าเขาวังเมืองเพชรค่ะ เข่าขึ้นสูงเหมือนเดินขึ้นเขา หนักมาก`),A("happy","เขาจะดึงคอก่อนทุกครั้ง มือเขาแตะคอเมื่อไหร่ ดันศอกออกทันทีค่ะ อย่ารอ")],"อลิเซีย")],
  body:[{n:"nar",t:"บนยอดเขาวัง ลมพัดแรง มองลงไปเห็นทั้งเมืองเพชรบุรี อลิเซียตั้งกล้องไว้ แล้ววางมันลง ไม่ได้กดอัด"},
   A("sad","คนของนาคาโทรมาเมื่อเช้าค่ะ ถามเรื่องสัญญาลีกอีกแล้ว ฉันบอกว่ากำลังถ่ายวล็อก แล้วก็วางสาย"),
   A("sad","บางทีฉันก็อยากเป็นนักมวยธรรมดา ๆ ค่ะ ไม่มีใครรู้จัก ซ้อมเสร็จก็มากินขนมบนเขา ไม่มีกล้อง",{choice:[
    {t:"\"ตอนนี้ก็ไม่มีกล้องแล้วนะ\"",fx:G2=>rgMeet(G2,"alicia",3),then:[A("flustered","…จริงด้วยค่ะ"),{n:"nar",t:"อลิเซียหยิบขนมหม้อแกงขึ้นมากัดคำโต เลอะมุมปาก แล้วหัวเราะ ไม่สนว่าใครจะเห็น"}]},
    {t:"\"คนรู้จักเธอเพราะเธอชกเก่ง\"",fx:G2=>rgMeet(G2,"alicia",2),then:[A("happy","…คุณนี่ชอบพูดอะไรที่ฉันอยากได้ยินจังเลยนะคะ")]},
    {t:"แบ่งขนมหม้อแกงกันกิน",fx:G2=>rgMeet(G2,"alicia",2),then:[A("happy","กล่องนั้นของคุณค่ะ หน้าเผือก ฉันเลือกให้แล้ว… ไม่ได้จำว่าคุณชอบเผือกนะคะ บังเอิญ")]}]}),
   ...rgJealStep(G,"อลิเซีย",0,"near"),
   ...vlog(G)]};};
 RG_PROV.chanthaburi=(G,D)=>{const opp=REGION.oppName(G,"chanthaburi");return {
  meet:[{n:"nar",bg:"market",t:"ตลาดพลอยจันทบุรีเช้าวันเสาร์ พ่อค้าส่องพลอยกันเต็มถนน อลิเซียนั่งอยู่หน้าโต๊ะพลอย ใส่แว่นขยายอันเล็กเหมือนเซียน"},
   A("happy","วันนี้ฉันจะสอนทุกคนดูพลอยแท้ค่ะ! …ฉันดูไม่เป็นหรอก แต่ถือแว่นขยายแล้วดูเป็นค่ะ"),
   ...rgProvTip(G,"chanthaburi",[A("happy",`${opp}ใช้หมัดเปลือกมังคุดค่ะ การ์ดแน่นเหมือนเปลือกมังคุด เจาะยาก`),A("happy","ไม่ต้องทุบเปลือกค่ะ เตะขาไปเรื่อย ๆ เปลือกแข็งแค่ไหน ขาก็ยังอ่อนอยู่ดี")],"อลิเซีย")],
  body:[{n:"nar",bg:"river",t:"บ่ายนั้น อลิเซียพาเดินชุมชนริมน้ำจันทบูร บ้านไม้เก่าเรียงยาวริมแม่น้ำ มีโบสถ์หลังใหญ่อยู่ฝั่งตรงข้าม"},
   A("happy","ฉันมาเข้าค่ายซ้อมที่นี่ตอนสิบห้าค่ะ เป็นครั้งแรกที่มีคนบอกว่าฉันชกเก่ง ไม่ใช่สวย"),
   A("flustered","…คนนั้นคือแม่ค้ามังคุดค่ะ ฮ่า ๆ แกดูฉันซ้อมทุกวัน แล้วให้มังคุดฟรีวันละถุง",{choice:[
    {t:"ชวนไปตามหาแม่ค้ามังคุดคนนั้น",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"nar",t:"แผงมังคุดยังอยู่ที่เดิม แม่ค้าจำอลิเซียได้ทันที ตะโกนเรียก \"ยัยหนูหมัดหนัก!\" อลิเซียวิ่งเข้าไปกอดเหมือนเด็ก"}]},
    {t:"\"ฉันก็ว่าเธอชกเก่ง ไม่ใช่สวย\"",fx:G2=>rgMeet(G2,"alicia",2),then:[A("pout","…ไม่สวยเลยเหรอคะ"),A("flustered","ล้อเล่นค่ะ! …ขอบคุณค่ะ")]},
    {t:"ช่วยถ่ายวล็อกต่อ",fx:G2=>rgMeet(G2,"alicia",1),then:[A("happy","ได้ค่ะ! ตรงนี้แสงสวย คุณยืนตรงนั้นนะคะ… ในเฟรมด้วย")]}]}),
   ...rgJealStep(G,"อลิเซีย",0,"near"),
   ...vlog(G)]};};
 RG_DATE.lopburi=G=>[{n:"nar",bg:"night_central",t:"คาเฟ่เปิดดึกหน้าพระปรางค์สามยอด ลิงนอนเรียงกันบนสายไฟเหมือนลูกปัด อลิเซียคว่ำโทรศัพท์ไว้บนโต๊ะตั้งแต่นั่งลง"},
   A("happy","คืนนี้ไม่ไลฟ์ค่ะ ไม่ถ่าย ไม่โพสต์… ฉันจะลองดูว่าคนธรรมดาเขาเดตกันยังไง"),
   A("flustered","…ไม่ใช่เดต! หมายถึงออกมากินกาแฟ!",{choice:[
    {t:"\"งั้นคนธรรมดาเขาก็นั่งคุยกันเฉย ๆ\"",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"nar",t:"สองคนคุยกันจนร้านปิด อลิเซียไม่แตะโทรศัพท์เลยสักครั้ง"}]},
    {t:"\"เดตก็ได้นี่\"",fx:G2=>rgMeet(G2,"alicia",3),then:[A("flustered","…! คุณพูดเองนะคะ ฉันไม่ได้พูด จำไว้ด้วย")]},
    {t:"ถ่ายรูปลิงบนสายไฟ",fx:G2=>rgMeet(G2,"alicia",1),then:[A("pout","คุณเป็นคนถ่ายแทนฉันเหรอคะเนี่ย… ก็ได้ ส่งให้ด้วยนะ")]}]})];
 RG_DATE.suphan=G=>[{n:"nar",bg:"fair",t:"งานวัดป่าเลไลยก์คืนนี้คนแน่น ชิงช้าสวรรค์หมุนช้า ๆ อลิเซียซื้อตั๋วมาสองใบโดยไม่ถามสักคำ"},
   {n:"nar",t:"กระเช้าหยุดค้างอยู่บนสุดพอดี ลมพัดเย็น อลิเซียจับราวแน่น"},
   A("flustered","ฉันไม่ได้กลัวความสูงนะคะ… กลัวมันค้างอยู่บนนี้นาน ๆ ต่างหาก",{choice:[
    {t:"ยื่นมือให้จับ",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"nar",t:"อลิเซียจับมือไว้แน่นจนกระเช้าลงถึงพื้น แล้วปล่อยเร็วมาก ทำเป็นจัดผม"}]},
    {t:"ชี้ให้ดูไฟทั้งเมือง",fx:G2=>rgMeet(G2,"alicia",2),then:[A("happy","…สวยจัง ไม่ต้องถ่ายก็จำได้")]},
    {t:"แกล้งโยกกระเช้า",fx:G2=>rgMeet(G2,"alicia",1),then:[A("angry","…! ลงไปแล้วคุณโดนอัปเปอร์คัตหนึ่งที!")]}]})];
 RG_DATE.phetchaburi=G=>[{n:"nar",bg:"sea",t:"ชายหาดชะอำยามค่ำ ร้านอาหารทะเลเปิดไฟเรียงริมหาด อลิเซียถอดบูทขาวถือไว้ เดินเท้าเปล่าบนทราย"},
   A("happy","บูทคู่นี้แพงที่สุดในตู้ค่ะ แต่ใส่แล้วเจ็บเท้าที่สุด… เหมือนชื่อเสียงเลย",{choice:[
    {t:"\"งั้นถือบูทให้นะ\"",fx:G2=>rgMeet(G2,"alicia",2),then:[A("happy","…ถือรองเท้าให้กันบนชายหาด ถ้าคนดูเห็นคงกรี๊ดทั้งช่องค่ะ… โชคดีที่ไม่มีใครเห็น")]},
    {t:"ถอดรองเท้าเดินเท้าเปล่าด้วยกัน",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"nar",t:"คลื่นซัดขึ้นมาถึงข้อเท้าทั้งสองคน อลิเซียกรี๊ดเบา ๆ แล้วหัวเราะเสียงดังกว่าทุกครั้งที่ไลฟ์"}]},
    {t:"\"ชื่อเสียงก็ทำให้คนเห็นว่าเธอชกเก่งนะ\"",fx:G2=>rgMeet(G2,"alicia",1),then:[A("happy","…คุณมองโลกในแง่ดีจังค่ะ")]}]})];
 RG_DATE.chanthaburi=G=>[{n:"nar",bg:"night_central",t:"ร้านขนมในบ้านไม้เก่าริมน้ำจันทบูร อลิเซียสั่งขนมไข่สองถุง แล้วนั่งนิ่งนานผิดปกติ"},
   A("happy","ฉันถามคุณข้อหนึ่งได้ไหมคะ ห้ามตอบแบบผู้จัดการค่าย"),
   A("flustered","ถ้าฉันไม่ได้เป็นแชมป์ ไม่มีช่อง ไม่มีคนดู… คุณจะยังมาเดินกับฉันไหมคะ",{choice:[
    {t:"\"มาสิ\"",fx:G2=>rgMeet(G2,"alicia",3),then:[A("flustered","…ตอบเร็วไปค่ะ ไม่ได้คิดเลย"),A("happy","…แต่ฉันชอบที่ไม่ได้คิด")]},
    {t:"\"มาแน่ แต่คงต้องจ่ายค่าขนมเองแล้ว\"",fx:G2=>rgMeet(G2,"alicia",2),then:[A("happy","ฮ่า ๆ คุณนี่… ได้ค่ะ ขนมไข่ถุงนี้ฉันเลี้ยง")]},
    {t:"\"ถามทำไมล่ะ\"",fx:G2=>rgMeet(G2,"alicia",1),then:[A("pout","…ไม่ถามแล้วค่ะ")]}]})];
 RG_DATEP.alicia=[
  G=>[{n:"nar",bg:"night_central",t:"ร้านกาแฟริมแม่น้ำ อลิเซียนั่งตรงข้าม แต่งตัวเต็มเหมือนจะไปออกงาน"},A("happy","อย่าเข้าใจผิดนะ ฉันแค่อยากมีคนเดินเป็นเพื่อน คืนนี้กล้องปิดแล้ว…"),{n:"nar",t:"อลิเซียคว่ำโทรศัพท์ไว้บนโต๊ะทั้งคืน ไม่ได้หยิบขึ้นมาเลยสักครั้ง"}],
  G=>[{n:"nar",bg:"night_central",t:"ห้างกลางเมืองยังไม่ปิด อลิเซียลากผู้จัดการเข้าร้านเสื้อผ้า หยิบเสื้อมาทาบตัวผู้จัดการทีละตัว"},A("flustered","ตัวนี้ค่ะ ไม่ใช่เพราะฉันชอบนะคะ สีมันเข้ากับแจ็กเก็ตฉันเฉย ๆ")],
  G=>[{n:"nar",bg:"night_central",t:"ร้านไอศกรีมริมแม่น้ำ อลิเซียถ่ายรูปไอศกรีมยี่สิบรูปจนมันละลายเยิ้ม"},A("pout","ไม่ต้องหัวเราะค่ะ! …ช่วยกินก่อนมันหยดก็ได้")]];
}

/* ---------- v1.91.121 (Man): off-schedule fights — a champion's own trouble spills into a camp trip ----------
   2nd+ trip to her region (not the trip that first met her), first hotel night, once; before she joins the camp.
   Consecutive bouts, the player sends someone from the travelling party for each, no lingering injury; a loss or a retreat = try again on a later trip. */
if(typeof QK!=="undefined")Object.assign(QK,{
  jl1:{fst:"pressure",name:"ลูกน้องจินหลงเสื้อหนังดำ",sprite:"rg_jinlong1",lvl:-1,tilt:{punch:1.5,power:1,iq:-2,guard:-1,comp:-1},color:"#3c6e5a",grp:"gang"},
  jl2:{fst:"inside",name:"มือขวาเฮียหลง",sprite:"rg_jinlong1",lvl:-.2,tilt:{punch:1,knee:1.5,power:1,iq:-1},color:"#2f5546",grp:"gang"},
  jl3:{fst:"power",name:"เฮียหลง หัวหน้านักเลงจินหลง",sprite:"rg_jinlong2",lvl:.6,tilt:{power:2,punch:1.5,dur:1,foot:-1},color:"#c9a227",grp:"gang"}});
const RG_SIDE={
 north:{cid:"baibua",bg:"camp_buatasao",ring:"bg_camp_buatasao.webp",title:"ไฟต์นอกตาราง · หน้าสปาบัวท่าเสา",
  foes:[{qk:"jl1",t:"ค่ายมวยจากไหนก็ช่าง ข้าเตะเสาไฟหักมาแล้วนะ"},{qk:"jl2",t:"หมดแรงหรือยังล่ะ คนต่อไปของแกก็หลับเหมือนกัน"},{qk:"jl3",t:"สองคนแรกมันอ่อน ข้าไม่อ่อนแบบมันหรอก"}],
  between:["ลูกน้องคนต่อไปถลกแขนเสื้อ ก้าวข้ามเชือกขึ้นมา","เฮียหลงถอดเสื้อสูทโยนทิ้ง แล้วเดินขึ้นเวทีเอง"],
  intro:G=>[{n:"nar",t:"พลบค่ำ ทุกคนเพิ่งกลับถึงโรงแรม โทรศัพท์ผู้จัดการก็ดังขึ้น เบอร์ใบบัว"},
   {n:"baibua",f:"sad",l:"casual",t:"ผู้จัดการเจ้า… นักเลงจินหลงมาที่หน้าสปาอีกแล้ว มากันเต็มรถตู้เลยเจ้า"},
   {n:"baibua",f:"sad",l:"casual",t:"พ่อจะลุกออกไปทั้งที่เข่ายังเจ็บ หนูห้ามพ่อบ่อยู่แล้วเจ้า"}],
  go:"\"รออยู่ตรงนั้น ค่ายเรากำลังไป\"",no:"\"คืนนี้ทุกคนล้ามาก ขอโทษนะ\"",
  noT:G=>[{n:"baibua",f:"sad",l:"casual",t:"…บ่เป็นหยังเจ้า หนูเข้าใจ ค่ายมวยก็ต้องดูแลคนของตัวเองก่อน"},{n:"nar",t:"ใบบัววางสายไปก่อน เสียงตะโกนยังดังอยู่ปลายสาย"}],
  arrive:G=>[{n:"nar",bg:"camp_buatasao",t:"รถของค่ายเลี้ยวเข้าซอยบัวท่าเสาตอนฟ้ายังแดงอยู่ ผู้ชายเสื้อหนังดำห้าหกคนยืนล้อมป้ายร้านนวดที่โดนพ่นสีแดง"},
   {n:"npc",who:"ลูกน้องจินหลง",t:"ค่ายมวยที่ไหนมาเนี่ย ที่นี่ไม่ใช่เรื่องของแก"},
   {n:"baibua",f:"angry",l:"casual",t:"ที่ดินบ้านหนูบ่ขาย! ใครอยากได้ ขึ้นเวทีหลังค่ายมาเอาเอง"},
   {n:"npc",who:"เฮียหลง",t:"เอาสิ สามคู่ ชนะหมดข้าจะถอยไปก่อน แพ้คู่เดียว พวกข้ามาทุกคืนจนกว่าพ่อแกจะเซ็น"},
   {n:"coach",t:"เวทีซ้อมหลังค่ายพอใช้ได้ ใครพร้อมก็ขึ้น อย่าฝืนถ้าล้าเกินไป"}],
  win:G=>[{n:"nar",t:"เฮียหลงล้มลงกลางเวทีซ้อม ลูกน้องหิ้วปีกขึ้นรถตู้ไปอย่างรีบร้อน"},
   {n:"npc",who:"เฮียหลง",img:"hialong_angry",t:"จำไว้! เสี่ยจินหลงไม่ยอมแค่นี้หรอก"},
   {n:"nar",t:"โทรศัพท์เครื่องหนึ่งหล่นอยู่ข้างเวที หน้าจอยังสว่าง ข้อความล่าสุดจาก \"เสี่ยจินหลง\": ป่วนให้หนักจนพ่อมันยอมขาย ค่าจ้างคืนละห้าพัน"},
   {n:"baibua",f:"surprised",l:"casual",t:"นี่มัน… หลักฐานว่ารีสอร์ทจ้างนักเลงมาเจ้า!",choice:[
    {t:"ถ่ายรูปเก็บไว้ พรุ่งนี้เช้าไปแจ้งความด้วยกัน",fx:G2=>{rgMeet(G2,"baibua",4);G2.region.side.north.how="police";},then:[{n:"baibua",f:"flustered",l:"casual",t:"ไปด้วยกันเหรอเจ้า… เจ้า หนูจะไปรอหน้าโรงพักแต่เช้าเลย"}]},
    {t:"ส่งให้นักข่าวท้องถิ่น ให้ทั้งจังหวัดรู้",fx:G2=>{rgMeet(G2,"baibua",3);G2.region.side.north.how="news";},then:[{n:"baibua",f:"happy",l:"casual",t:"ให้คนทั้งเชียงใหม่รู้ว่าใครเป็นคนป่วน… ดีเจ้า เขาจะได้อายจนบ่กล้ามาอีก"}]}]},
   {n:"nar",t:"พ่อของใบบัวเดินกะเผลกออกมาจากบ้าน ยกมือไหว้ทุกคนในค่ายทีละคน"},
   {n:"baibua",f:"happy",l:"casual",t:"ขอบคุณเจ้า ทุกคนเลย… ค่ายศิริชัยมาช่วยแล้วจริง ๆ"}],
  lose:G=>[{n:"npc",who:"เฮียหลง",t:"ฮ่า! ค่ายมวยก็แค่นี้เอง พรุ่งนี้มาใหม่!"},
   {n:"baibua",f:"sad",l:"casual",t:"บ่เป็นหยังเจ้า ทุกคนเจ็บกันหมดแล้ว กลับไปพักเถอะ… มาช่วยแค่นี้หนูก็ดีใจแล้ว"},
   {n:"coach",t:"คราวหน้าที่มาภาคเหนือ เรามาเอาคืนกัน"}],
  /* v1.91.126 (Man): the massage minigame, then Krerk's offer — she turns it down */
  after:(G,T,cb)=>{const ids=[...new Set(T.sideFought||[])];
   playScene([{n:"baibua",f:"sad",l:"casual",t:"ทุกคนช้ำไปหมดแล้วเจ้า… เข้ามาในสปาก่อน หนูจะนวดให้"},
    {n:"baibua",f:"flustered",l:"casual",t:"ผู้จัดการช่วยหนูด้วยนะเจ้า หนูสอนจับเส้นให้ คนเจ็บหลายคน สองมือหนูบ่ทัน"}],()=>RG_MAS.open(ids,q=>playScene([
    {n:"baibua",f:q!=null&&q>=.6?"happy":"flustered",l:"casual",t:q!=null&&q>=.6?"มือผู้จัดการจับเส้นแม่นเหมือนคนเคยนวดมาก่อนเลยเจ้า… แม่ต้องรับเข้าทำงานแน่ ๆ":"มือหนักไปหน่อยเจ้า แต่ทุกคนหลับสบายแล้ว ใช้ได้เจ้า"},
    {n:"nar",t:"ยังนวดไม่ทันเสร็จ รถสีดำคันยาวก็มาจอดหน้าสปา ไฟหน้ารถส่องทะลุม่านไม้ไผ่เข้ามา"},
    {n:"nar",show:[{id:"npc:krerk"}],t:"คุณเกริก นาคา ก้าวลงจากเบาะหลัง สูทสีเข้มไม่มีรอยยับสักรอย"},
    {n:"npc",who:"คุณเกริก",t:"ขอโทษที่มาดึกครับ ผมได้ข่าวเรื่องรีสอร์ทจินหลงมาตั้งแต่เดือนก่อน"},
    {n:"npc",who:"คุณเกริก",t:"คุณใบบัวครับ ถ้าคุณเซ็นกับนาคาลีก ผมโทรศัพท์ครั้งเดียว พรุ่งนี้จะไม่มีใครกล้าแตะที่ดินผืนนี้อีก ค่าย สปา สระบัวของแม่คุณ ปลอดภัยทั้งหมด"},
    {n:"nar",show:[{id:"baibua",l:"casual"}],t:"ใบบัวกำชายเสื้อแน่น หันมามองผู้จัดการแวบหนึ่ง",choice:[
     {t:"ไม่พูดอะไร ให้ใบบัวตัดสินใจเอง",fx:G2=>rgMeet(G2,"baibua",2)},
     {t:"\"ค่ายเราช่วยได้ โดยไม่ต้องให้เธอแลกอะไร\"",fx:G2=>rgMeet(G2,"baibua",3)}]},
    {n:"baibua",f:"happy",l:"casual",t:"ขอบคุณเจ้า คุณเกริก แต่บ้านหนู หนูขอสู้เอง… กับคนที่มายืนข้างหนูคืนนี้เจ้า"},
    {n:"npc",who:"คุณเกริก",t:"ผมเคารพคำตอบครับ"},
    {n:"npc",who:"คุณเกริก",t:"แต่จำไว้นะครับ โชคไม่ได้เข้าข้างคนดีเสมอไป …ผมรู้เรื่องนี้ดีกว่าใคร"},
    {n:"nar",show:[{id:"baibua",l:"casual"}],t:"รถสีดำถอยออกจากซอยไปช้า ๆ ใบบัวยืนนิ่งจนไฟท้ายรถลับตา มือยังสั่นอยู่"},
    {n:"baibua",f:"flustered",l:"casual",t:"หนูเกือบตอบตกลงไปแล้วเจ้า… ถ้าผู้จัดการบ่ได้ยืนอยู่ตรงนี้"}],cb,{bg:"camp_buatasao",look:"casual"})),{bg:"camp_buatasao",look:"casual"});},
  /* the trouble ends: the evidence works, the resort backs off */
  done:(G,how)=>addMail(G,{kind:"letter",from:"ใบบัว",title:"ข่าวจากบัวท่าเสา",body:how==="news"?
   "ผู้จัดการเจ้า\n\nข่าวขึ้นหน้าหนึ่งหนังสือพิมพ์เชียงใหม่เลยเจ้า \"รีสอร์ทจ้างนักเลงป่วนสปาชาวบ้าน\" คนทั้งจังหวัดแชร์กันใหญ่ รีสอร์ทจินหลงออกมาขอโทษ แล้วถอนข้อเสนอซื้อที่ดินไปแล้วเจ้า\n\nแม่ให้ส่งบัตรนวดฟรีมาให้ทั้งค่าย ใช้ได้ตลอดชีวิตเจ้า\n\nใบบัว":
   "ผู้จัดการเจ้า\n\nตำรวจเรียกเสี่ยจินหลงไปสอบปากคำแล้วเจ้า ข้อความในโทรศัพท์เครื่องนั้นชัดเจนจนเขาเถียงบ่ได้ เมื่อเช้ารีสอร์ทส่งหนังสือมาถอนข้อเสนอซื้อที่ดินแล้วเจ้า\n\nพ่อบอกว่าวันที่ผู้จัดการยืนรอหน้าโรงพักกับหนู พ่อเห็นจากหน้าต่างรถ… พ่อยิ้มทั้งวันเลยเจ้า\n\nใบบัว"})}};
/* v1.91.126 (Man): Baibua's minigame — traditional Thai massage at the Bua Tha Sao spa after the Jin Long fight.
   A ring closes on each pressure point along the sen lines; tap as it meets the point. Three grades: ตรงเส้น / ใกล้เส้น / พลาด. */
const RG_MAS={st:null,N:6,
  css(){if(document.getElementById("rgmas-css"))return;const s=document.createElement("style");s.id="rgmas-css";s.textContent=`
#rgmas{background:linear-gradient(rgba(10,6,22,.72),rgba(10,6,22,.88)),url(a/bg_camp_buatasao.webp) center/cover}#rgmas .mbox{gap:8px}#rgmas .mspa{position:relative;width:100%;aspect-ratio:3/4;max-height:58vh;margin:0 auto;background:linear-gradient(#3a2a22,#2a1d18);border:3px solid #6b4a32;image-rendering:pixelated;overflow:hidden}
#rgmas .mback{position:absolute;left:22%;right:22%;top:8%;bottom:6%;background:#d9a77c;border-radius:42% 42% 18% 18%/22% 22% 10% 10%;box-shadow:inset -8px 0 0 #c48e63,inset 8px 0 0 #e6b88f}
#rgmas .msen{position:absolute;top:14%;bottom:10%;width:2px;background:repeating-linear-gradient(#9a5b38 0 6px,transparent 6px 12px);opacity:.7}
#rgmas .mpt{position:absolute;width:44px;height:44px;margin:-22px 0 0 -22px;border:0;padding:0;background:none;touch-action:manipulation}
#rgmas .mpt i{position:absolute;left:14px;top:14px;width:16px;height:16px;background:#7a2f1c;border:2px solid #f6d7a8}
#rgmas .mpt b{position:absolute;left:50%;top:50%;width:44px;height:44px;margin:-22px 0 0 -22px;border:3px solid #ffe08a;transform-origin:center}
#rgmas .mpt.p i{background:#ffd34d}#rgmas .mpt.g i{background:#9bd36a}#rgmas .mpt.m i{background:#555}
#rgmas .mpt.p b,#rgmas .mpt.g b,#rgmas .mpt.m b{display:none}
#rgmas .mpop{position:absolute;transform:translate(-50%,-140%);font-weight:700;text-shadow:0 2px 0 #000;pointer-events:none;white-space:nowrap}
#rgmas .mtip{min-height:2.6em;text-align:center}#rgmas .mhead{display:flex;align-items:center;gap:8px}#rgmas .mhead img{width:40px;height:40px;image-rendering:pixelated}`;document.head.appendChild(s);},
  el(){return document.getElementById("rgmas");},
  open(ids,done){const L=ids.filter(id=>G.F[id]);if(!L.length){done&&done(null);return;}this.css();
    let el=this.el();if(!el){el=document.createElement("div");el.id="rgmas";el.className="mgame";document.body.appendChild(el);}
    this.st={ids:L,i:0,hit:{p:0,g:0,m:0},per:[],done,phase:"intro"};this.draw();},
  tips:["กดตามลมหายใจเจ้า หายใจออกค่อยกดลงไป","เส้นนี้ไล่ขึ้นจากเอว ช้า ๆ บ่ต้องรีบเจ้า","กดตรงเส้นแล้วค้างไว้ นับหนึ่งถึงสาม แบบที่แม่สอนหนู"],
  draw(){const S=this.st,el=this.el();if(!S||!el)return;const f=G.F[S.ids[S.i]];
    if(S.phase==="intro"){el.innerHTML=`<div class="mbox px"><h2>นวดแผนโบราณ · สปาบัวท่าเสา</h2>
      <div class="mhead"><img src="${faceSrc("baibua","happy")}" alt=""><span>${S.i===0?"วงแหวนจะหดเข้าหาจุดบนเส้น แตะตอนที่มันทับจุดพอดีนะเจ้า":esc(this.tips[S.i%this.tips.length])}</span></div>
      <p class="center">คนที่ ${S.i+1}/${S.ids.length} · <b>${esc(f.name)}</b> · ล้า ${Math.round(f.fatigue||0)}</p>
      <div class="mfoot roadbtns"><button class="btn primary" data-ms="go">เริ่มนวด ▸</button></div></div>`;
      el.onclick=e=>{const b=e.target.closest("[data-ms]");if(b&&b.dataset.ms==="go")this.start();else if(b&&b.dataset.ms==="end")this.close();};return;}
    if(S.phase==="play"){el.innerHTML=`<div class="mbox px"><div class="mhead"><img src="${faceSrc(f.id,"happy")}" alt=""><b>${esc(f.name)}</b><span style="margin-left:auto">จุดที่ <b id="msn">1</b>/${this.N}</span></div>
      <div class="mspa" id="msspa"><div class="mback"></div><div class="msen" style="left:40%"></div><div class="msen" style="left:60%"></div></div>
      <p class="mtip meta" id="mstip">${esc(this.tips[S.i%this.tips.length])}</p></div>`;return;}
    if(S.phase==="end"){const R=S.res;el.innerHTML=`<div class="mbox px"><h2>${R.q>=.8?"มือหนักเบาพอดีเลยเจ้า!":R.q>=.5?"ใช้ได้เจ้า อีกนิดเดียว":"บ่เป็นหยัง ค่อย ๆ ฝึกเจ้า"}</h2>
      <div class="mhead"><img src="${faceSrc("baibua",R.q>=.5?"happy":"flustered")}" alt=""><span>ตรงเส้น ${S.hit.p} · ใกล้เส้น ${S.hit.g} · พลาด ${S.hit.m}</span></div>
      <p class="center">${R.lines.join("<br>")}</p><div class="mfoot roadbtns"><button class="btn primary" data-ms="end">เสร็จแล้ว ▸</button></div></div>`;}},
  start(){const S=this.st;S.phase="play";S.k=0;S.got={p:0,g:0,m:0};this.draw();const spa=document.getElementById("msspa");
    const P=[];for(let k=0;k<this.N;k++)P.push({x:k%2?60:40,y:24+k*11+(Math.random()*4-2)});S.pts=P;
    const DUR=1150-S.i*120;let k=0;const spawn=()=>{if(this.st!==S||S.phase!=="play")return;if(k>=this.N)return;this.point(spa,P[k],DUR,k);k++;if(k<this.N)S.to=setTimeout(spawn,DUR*.62);};spawn();},
  point(spa,p,DUR,k){const S=this.st,b=document.createElement("button");b.className="mpt";b.style.left=p.x+"%";b.style.top=p.y+"%";b.innerHTML="<i></i><b></b>";spa.appendChild(b);
    const t0=performance.now(),ring=b.querySelector("b");let done=false;
    const grade=(g)=>{if(done)return;done=true;b.classList.add(g);S.got[g]++;S.hit[g]++;const t=document.createElement("span");t.className="mpop";t.style.left=p.x+"%";t.style.top=p.y+"%";
      t.textContent=g==="p"?"ตรงเส้น!":g==="g"?"ใกล้เส้น":"พลาด";t.style.color=g==="p"?"#ffd34d":g==="g"?"#9bd36a":"#bbb";spa.appendChild(t);setTimeout(()=>t.remove(),600);
      AU.sfx&&AU.sfx(g==="m"?"miss":"ui");const n=document.getElementById("msn");if(n)n.textContent=Math.min(this.N,S.k+2);S.k++;if(S.k>=this.N)setTimeout(()=>this.patientDone(),550);};
    b.addEventListener("pointerdown",e=>{e.preventDefault();const d=Math.abs(performance.now()-t0-DUR);grade(d<110?"p":d<260?"g":"m");});
    const tick=()=>{if(done||this.st!==S)return;const u=(performance.now()-t0)/DUR;ring.style.transform=`scale(${Math.max(.36,2.4-2.04*u).toFixed(3)})`;if(u>1+260/DUR){grade("m");return;}requestAnimationFrame(tick);};tick();},
  patientDone(){const S=this.st;if(!S||S.phase!=="play")return;const q=(S.got.p+.6*S.got.g)/this.N;S.per.push({id:S.ids[S.i],q});S.i++;
    if(S.i<S.ids.length){S.phase="intro";this.draw();return;}this.finish();},
  finish(){const S=this.st,tot=S.per.length*this.N,q=(S.hit.p+.6*S.hit.g)/tot,lines=[];
    for(const P of S.per){const f=G.F[P.id];if(!f)continue;const fa=Math.round(8+16*P.q),mo=Math.round(2+4*P.q);f.fatigue=Math.max(0,(f.fatigue||0)-fa);f.morale=Math.min(100,(f.morale||0)+mo);lines.push(`${esc(f.name)} ความล้า −${fa} · กำลังใจ +${mo}`);}
    const bd=2+Math.round(3*q);rgMeet(G,"baibua",bd);G.region.masBest=Math.max(G.region.masBest||0,q);save();S.res={q,lines};S.phase="end";this.draw();AU.sfx&&AU.sfx(q>=.8?"level":"ui");},
  close(){const S=this.st,el=this.el();this.st=null;if(el)el.remove();if(S){clearTimeout(S.to);S.done&&S.done(S.res?S.res.q:null);}}};
/* v1.91.128 (Man): Tabtim's minigame — light her father's bang fai. Lock the angle while the rocket sways, then the fuse power while it pulses;
   three rockets, the best one counts against Petch's mark from last year. */
const RG_RKT={st:null,MARK:240,mk(){return this.st&&this.st.mark||this.MARK;},
  css(){if(document.getElementById("rgrkt-css"))return;const s=document.createElement("style");s.id="rgrkt-css";s.textContent=`
#rgrkt{background:linear-gradient(rgba(10,6,22,.6),rgba(10,6,22,.85)),url(a/bg_night_isan.webp) center/cover}#rgrkt .mbox{gap:8px}
#rgrkt .rsky{position:relative;width:100%;height:46vh;max-height:380px;overflow:hidden;border:3px solid #6b4a32;background:linear-gradient(#141030,#3b2c63 70%,#6b4a32 70%,#4a3322)}
#rgrkt .rpad{position:absolute;left:50%;bottom:8%;width:6px;height:60px;margin-left:-3px;transform-origin:50% 100%}
#rgrkt .rpad i{position:absolute;left:-5px;bottom:0;width:16px;height:54px;background:repeating-linear-gradient(#c9a25c 0 8px,#9c7a3c 8px 10px);border:2px solid #3a2a12}
#rgrkt .rpad i:before{content:"";position:absolute;left:-2px;top:-12px;border:8px solid transparent;border-bottom:12px solid #c0392b}
#rgrkt .rgauge{position:absolute;left:50%;bottom:8%;width:200px;height:100px;margin-left:-100px;border:2px dashed rgba(255,224,138,.35);border-bottom:0;border-radius:100px 100px 0 0;pointer-events:none}
#rgrkt .rbar{height:18px;background:#2a1d18;border:2px solid #6b4a32;position:relative}#rgrkt .rbar b{position:absolute;left:0;top:0;bottom:0;background:#e86a2a}
#rgrkt .rbar u{position:absolute;top:-2px;bottom:-2px;left:78%;width:14%;border:2px solid #ffe08a;text-decoration:none}
#rgrkt .rfly{position:absolute;left:50%;bottom:8%;width:16px;height:54px;margin-left:-8px;background:repeating-linear-gradient(#c9a25c 0 8px,#9c7a3c 8px 10px);transition:transform 1.6s cubic-bezier(.2,.7,.3,1)}
#rgrkt .rfly:after{content:"";position:absolute;left:4px;top:54px;width:8px;height:40px;background:linear-gradient(#ffd34d,rgba(255,120,40,.2))}
#rgrkt .rmark{position:absolute;left:0;right:0;border-top:2px dashed #9bd36a;font-size:12px;color:#9bd36a;text-align:right;padding-right:4px}
#rgrkt .rhud{display:flex;justify-content:space-between}#rgrkt .rbig{width:100%;padding:14px;font-size:18px}`;document.head.appendChild(s);},
  el(){return document.getElementById("rgrkt");},
  open(done,opt){this.css();let el=this.el();if(!el){el=document.createElement("div");el.id="rgrkt";el.className="mgame";document.body.appendChild(el);}
    this.st={n:0,best:0,shots:[],done,phase:"intro",title:opt&&opt.title,who:opt&&opt.who,mark:opt&&opt.mark};this.draw();
    el.onclick=e=>{const b=e.target.closest("[data-rk]");if(!b)return;const a=b.dataset.rk;if(a==="go")this.aim();else if(a==="lock")this.lock();else if(a==="next")this.next();else if(a==="end")this.close();};},
  frame(inner){return `<div class="mbox px"><h2>${this.st.title||"จุดบั้งไฟของพ่อ"}</h2><div class="rhud"><span>ลูกที่ <b>${Math.min(3,this.st.n+1)}</b>/3</span><span>สูงสุด <b>${this.st.best}</b> ม.</span><span>${this.st.who||"พี่เพชร"} ${this.mk()} ม.</span></div>${inner}</div>`;},
  sky(extra){const h=this.mk()/340*100;return `<div class="rsky" id="rksky"><div class="rmark" style="bottom:${(8+h*.86).toFixed(1)}%">${this.st.who||"พี่เพชร"} ${this.mk()} ม.</div>${extra||""}</div>`;},
  draw(){const S=this.st,el=this.el();if(!S||!el)return;
    if(S.phase==="intro"){el.innerHTML=this.frame(`<div class="mhead" style="display:flex;gap:8px;align-items:center"><img src="${faceSrc("tabtim","happy")}" alt="" style="width:40px;height:40px;image-rendering:pixelated"><span>ตอนบั้งไฟส่าย แตะตอนมันตั้งตรงที่สุดเด้อ แล้วแตะอีกทีตอนแรงดินปืนอยู่ในกรอบสีทอง!</span></div>${this.sky(`<div class="rgauge"></div><div class="rpad"><i></i></div>`)}<button class="btn primary rbig" data-rk="go">เริ่ม ▸</button>`);return;}
    if(S.phase==="aim"||S.phase==="pow"){el.innerHTML=this.frame(`${this.sky(`<div class="rgauge"></div><div class="rpad" id="rkpad"><i></i></div>`)}
      <div class="rbar" id="rkbar"><u></u><b id="rkpow" style="width:0"></b></div><button class="btn primary rbig" data-rk="lock">${S.phase==="aim"?"ล็อกมุม!":"จุดชนวน!"}</button>`);return;}
    if(S.phase==="fly"){const sh=S.shots[S.shots.length-1];el.innerHTML=this.frame(`${this.sky(`<div class="rfly" id="rkfly" style="transform:rotate(${sh.ang.toFixed(1)}deg)"></div>`)}
      <p class="center"><b>${sh.boom?"ดินปืนแน่นเกินไป บั้งไฟแตกกลางทาง!":`${sh.h} เมตร`}</b> · ${esc(sh.line)}</p><button class="btn primary rbig" data-rk="next">${S.n>=3?"ดูผล ▸":"ลูกต่อไป ▸"}</button>`);
      requestAnimationFrame(()=>requestAnimationFrame(()=>{const f=document.getElementById("rkfly");if(f){const up=sh.boom?35:Math.min(96,sh.h/340*86);const dx=Math.tan(sh.ang*Math.PI/180)*up*3;f.style.transform=`translate(${dx.toFixed(0)}px,-${(up*3.4).toFixed(0)}px) rotate(${sh.ang.toFixed(1)}deg)`;}}));return;}
    if(S.phase==="end"){const ok=S.best>=this.mk();el.innerHTML=this.frame(`<h3 class="center">${ok?(this.st.who?"ถึงเป้าแล้ว!":"สูงกว่าของพี่เพชร!"):(this.st.who?"ยังไม่ถึงเป้า":"ยังไม่ถึงของพี่เพชร")}</h3><p class="center">${S.shots.map((s,i)=>`ลูก ${i+1}: ${s.boom?"แตก":s.h+" ม."}`).join(" · ")}</p><button class="btn primary rbig" data-rk="end">กลับไปที่งานวัด ▸</button>`);}},
  aim(){const S=this.st;S.phase="aim";this.draw();const t0=performance.now(),sp=1.6+S.n*.35;
    const tk=()=>{if(this.st!==S||S.phase!=="aim")return;S.ang=Math.sin((performance.now()-t0)/1000*sp*Math.PI)*38;const p=document.getElementById("rkpad");if(p)p.style.transform=`rotate(${S.ang.toFixed(1)}deg)`;requestAnimationFrame(tk);};tk();},
  lock(){const S=this.st;if(S.phase==="aim"){S.lockAng=S.ang;S.phase="pow";const pad=document.getElementById("rkpad");const btn=document.querySelector("#rgrkt [data-rk=lock]");if(btn)btn.textContent="จุดชนวน!";
      const t0=performance.now(),sp=1.1+S.n*.25;const tk=()=>{if(this.st!==S||S.phase!=="pow")return;S.pow=(1-Math.cos((performance.now()-t0)/1000*sp*Math.PI))/2*100;const b=document.getElementById("rkpow");if(b)b.style.width=S.pow.toFixed(1)+"%";requestAnimationFrame(tk);};tk();return;}
    if(S.phase==="pow"){const a=Math.abs(S.lockAng),p=S.pow,boom=p>95;const pf=p<78?p/78*.8:p<=92?1:1-(p-92)/20;
      const h=boom?0:Math.round(330*Math.cos(a*Math.PI/180)**6*pf);
      const line=boom?"ลมพัดควันดำไปทั้งลาน คนดูหัวเราะลั่น":h>=this.mk()?"คนทั้งงานวัดเงยหน้าตามจนคอตั้งบ่า":h>=180?"ขึ้นสวย แต่ยังไม่สุดฟ้า":a>20?"เอียงไปทางทุ่งนา ชาวบ้านวิ่งหลบกันวุ่น":"ขึ้นได้นิดเดียวก็หมดแรง";
      S.shots.push({ang:S.lockAng,pow:p,h,boom,line});S.best=Math.max(S.best,h);S.n++;S.phase="fly";AU.sfx&&AU.sfx(boom?"miss":h>=this.mk()?"level":"ui");this.draw();}},
  next(){const S=this.st;if(S.n>=3){S.phase="end";this.draw();return;}this.aim();},
  close(){const S=this.st,el=this.el();this.st=null;if(el)el.remove();if(S&&S.done)S.done(S.best);}};
if(typeof QK!=="undefined")Object.assign(QK,{
  wn1:{fst:"pressure",name:"หนุ่มเสื้อกล้ามงานวัด",sprite:"rg_chaytrae1",lvl:-1.1,tilt:{punch:1.5,power:1,iq:-2,guard:-1.5},color:"#c8283c",grp:"gang"},
  wn2:{fst:"power",name:"ไอ้โต้ง เหล้าขาวหมัดหนัก",sprite:"rg_chaytrae1",lvl:-.3,tilt:{power:2,punch:1,dur:1,speed:-1,iq:-1},color:"#8a1f2a",grp:"gang"},
  wn3:{fst:"inside",name:"เสือด่าง แชมป์เวทีวัดสามสมัย",sprite:"rg_chaytrae2",lvl:.5,tilt:{punch:1.5,knee:1.5,power:1,iq:-.5},color:"#5a1420",grp:"gang"}});
RG_SIDE.isan={cid:"tabtim",bg:"fair",ring:"bg_fair_fest.webp",title:"ไฟต์นอกตาราง · เวทีงานวัด",
  foes:[{qk:"wn1",t:"ผู้หญิงขึ้นเวทีวัดเหรอ เดี๋ยวพี่ตีเบา ๆ ให้นะน้อง"},{qk:"wn2",t:"เมื่อกี้มันลื่นเฉย ๆ คนนี้ไม่ลื่นแน่"},{qk:"wn3",t:"สามสมัยไม่มีผู้หญิงคนไหนยืนครบยกต่อหน้าข้า"}],
  between:["ลูกน้องเสือด่างสะบัดรองเท้าแตะทิ้ง แล้วมุดเชือกขึ้นมา","เสือด่างโยนแก้วเหล้าทิ้ง เดินขึ้นเวทีเอง คนดูทั้งงานวัดลุกขึ้นยืน"],
  intro:(G,D)=>[{n:"nar",t:"หัวค่ำ มือถือผู้จัดการเด้งข้อความจากทับทิม เป็นรูปเวทีมวยกลางงานวัด ไฟหลากสีพันรอบเสา"},
   {n:"tabtim",f:"happy",l:"casual",t:`พี่ผู้จัดการ! คืนนี้งานวัดที่${D.name} พี่ชายทับทิมได้รับเชิญมาชกโชว์ มาเที่ยวกันเด้อ ทับทิมเลี้ยงลูกชิ้นปิ้งเอง!`}],
  go:"\"ไปสิ เดี๋ยวพาทุกคนไปด้วย\"",no:"\"คืนนี้ขอพักก่อนนะ\"",
  noT:G=>[{n:"tabtim",f:"pout",l:"casual",t:"โธ่… บ่เป็นหยังเด้อ ไว้คราวหน้า ทับทิมจะเก็บลูกชิ้นไว้ให้ไม้หนึ่ง"}],
  arrive:G=>[{n:"nar",bg:"fair",t:"งานวัดคนแน่นจนเดินไหล่ชนกัน เสียงหมอลำซิ่งดังมาจากเวทีฝั่งโน้น ข้างเวทีมวยมีคนมุงขอถ่ายรูปผู้ชายตัวใหญ่สองคน"},
   {n:"tabtim",f:"happy",l:"casual",t:"นั่นพี่เพชรกับพี่นิล พี่ชายทับทิมเอง ดังกว่าทับทิมอีกเด้อ ฮ่า ๆ"},
   {n:"npc",who:"พี่เพชร",t:"…มาแล้วรึ ทับทิม ค่ายเชียงใหม่ที่เอ็งเล่าให้ฟังนี่ล่ะสิ"},
   {n:"npc",who:"พี่นิล",t:"พาค่ายผู้หญิงมาเที่ยวงานวัดเหรอ เวทีนี้เขาไว้ให้มวยจริงชกนะทับทิม ไม่ใช่ไว้เตะสวย ๆ ให้คนถ่ายรูป"},
   {n:"nar",t:"พี่นิลสวมแจ็กเก็ตสีดำตัดเส้นแดงนีออน ลายเกล็ดเล็ก ๆ ไล่ตามแขนเสื้อ"},
   {n:"nar",t:"ยังไม่ทันมีใครตอบ กลุ่มผู้ชายเสื้อกล้ามห้าหกคนก็เดินเบียดเข้ามา หัวโจกเป็นผู้ชายหน้าด่างที่ถือแก้วเหล้าขาวอยู่ในมือ"},
   {n:"npc",who:"เสือด่าง",t:"โอ้โห ทับทิมเอกแดนอีสาน มาพร้อมค่ายผู้หญิงทั้งคัน ผู้หญิงชกมวยได้แค่โชว์ จริงไหมพี่นิล"},
   {n:"npc",who:"พี่นิล",img:"nil_smirk",t:"เอ็งพูดเอง ข้าไม่ได้พูด"},
   {n:"tabtim",f:"angry",l:"casual",t:"…พี่นิลยืนหัวเราะตามมันจั่งซี้แม่นบ่"},
   {n:"npc",who:"โฆษกเวทีวัด",img:"caster_shout",t:"ท่านผู้ชมครับ! ศึกพิเศษนอกโปรแกรม ค่ายผู้หญิงจากเชียงใหม่ ท้าหนุ่มงานวัดสามคู่ติด! เชียร์กันหน่อยครับ!"},
   {n:"coach",t:"ไม่ต้องเอาชื่อใครมาเดิมพัน ขึ้นไปชกให้เขาเห็นก็พอ ใครพร้อมก็ขึ้น"}],
  win:G=>[{n:"nar",t:"เสือด่างนอนหงายกลางเวทีวัด คนทั้งงานวัดเฮลั่นจนกลบเสียงหมอลำ ลูกน้องหิ้วหัวโจกขึ้นกระบะบึ่งหนีไปทั้งแก๊ง"},
   {n:"tabtim",f:"happy",l:"casual",t:"เห็นบ่! ผู้หญิงชกมวยได้แค่โชว์บ้อ! ฮ่า ๆ …พี่ผู้จัดการ ขอบใจหลาย ๆ เด้อ"},
   {n:"npc",who:"พี่นิล",t:"ชนะพวกขี้เมางานวัดแล้วเก่งนักเหรอ"},
   {n:"npc",who:"พี่นิล",img:"nil_smirk",t:"พี่เซ็นกับนาคาลีกแล้วนะทับทิม ปีหน้าพี่ขึ้นเวทีนานาชาติ ส่วนเอ็งก็คงเตะอยู่งานวัดแบบนี้แหละ"},
   {n:"tabtim",f:"sad",l:"casual",t:"…นาคาลีก พี่นิลไปเซ็นตั้งแต่ตอนไหน พ่อรู้หรือยัง"},
   {n:"npc",who:"พี่นิล",t:"พ่อรู้แล้ว พ่อดีใจด้วย ลูกชายพ่อได้ไปเมืองนอก"},
   {n:"nar",t:"พี่นิลเดินหายไปในฝูงคน ทับทิมยืนนิ่ง ไฟหลากสีของงานวัดสะท้อนในตาเธอ"}],
  lose:G=>[{n:"npc",who:"เสือด่าง",t:"เห็นไหมล่ะ ผู้หญิงชกมวยได้แค่โชว์!"},{n:"npc",who:"พี่นิล",img:"nil_smirk",t:"บอกแล้ว"},
   {n:"tabtim",f:"sad",l:"casual",t:"บ่เป็นหยังเด้อ… ทุกคนเจ็บหมดแล้ว ทับทิมขอโทษที่พามาเจอเรื่องจั่งซี้"},{n:"coach",t:"คราวหน้าที่มาอีสาน เวทีวัดนี้ยังอยู่ที่เดิม"}],
  after:(G,T,cb)=>playScene([
    {n:"nar",t:"งานวัดเริ่มซา พี่เพชรเดินมาหยุดตรงหน้าทับทิม ในมือถือบั้งไฟไม้ไผ่ลูกหนึ่ง ลวดลายพญานาคเพนต์มือ"},
    {n:"npc",who:"พี่เพชร",t:"บั้งไฟของพ่อ ปีนี้พ่อหลังไม่ดี จุดเองไม่ไหว พ่อฝากมา"},
    {n:"npc",who:"พี่เพชร",t:"ทุกปีพี่เป็นคนจุดแทน ปีนี้… ทับทิม จุดแทนพ่อ"},
    {n:"tabtim",f:"surprised",l:"casual",t:"ทับทิมเหรอ… พี่เพชรให้ทับทิมจุด…"},
    {n:"tabtim",f:"flustered",l:"casual",t:"พี่ผู้จัดการ มาช่วยทับทิมเล็งหน่อยเด้อ มือทับทิมสั่นไปหมดแล้ว"}],
   ()=>RG_RKT.open(best=>{const ok=best>=RG_RKT.MARK,S=G.region.side.isan;S.rkt=best;rgMeet(G,"tabtim",ok?4:2);save();
    playScene([
     {n:"nar",t:ok?`บั้งไฟของพ่อพุ่งขึ้นไป ${best} เมตร สูงกว่าทุกลูกในงานคืนนั้น เสียงเฮดังมาจากทุกมุมของลานวัด`:`บั้งไฟของพ่อขึ้นไปได้ ${best} เมตร ไม่ถึงของพี่เพชร แต่คนทั้งลานวัดยังปรบมือให้`},
     {n:"npc",who:"พี่เพชร",t:ok?"สูงกว่าของพี่ทุกปี …เตะของเอ็งก็เหมือนกัน พี่ดูมาทั้งคืนแล้ว":"บั้งไฟตกก็จุดใหม่ปีหน้า มวยก็เหมือนกัน …เตะของเอ็งคืนนี้ พี่ดูอยู่นะ"},
     {n:"npc",who:"พี่เพชร",img:"phet_smile",t:"พ่อยังไม่ยอมรับหรอก พ่อหัวแข็ง แต่พี่จะเล่าให้พ่อฟังเองว่าคืนนี้เห็นอะไร"},
     {n:"tabtim",f:"sad",l:"casual",t:"…พี่เพชร"},
     {n:"nar",t:"พี่เพชรเอามือหนา ๆ ขยี้หัวทับทิมทีหนึ่ง แบบที่คงไม่ได้ทำมาตั้งแต่เธอยังเด็ก แล้วเดินกลับไปหาพ่อที่รถกระบะ"},
     {n:"tabtim",f:"flustered",l:"casual",t:"ฮ่า ๆ ทับทิมบ่ได้ร้องไห้เด้อ ควันบั้งไฟเข้าตา",choice:[
      {t:"ยื่นผ้าเช็ดหน้าให้เงียบ ๆ",fx:G2=>rgMeet(G2,"tabtim",3),then:[{n:"tabtim",f:"flustered",l:"casual",t:"…ควันเข้าตาจริง ๆ เด้อ ขอยืมแป๊บเดียว"}]},
      {t:"\"พี่นิลจะเห็นเหมือนกันสักวัน\"",fx:G2=>rgMeet(G2,"tabtim",2),then:[{n:"tabtim",f:"sad",l:"casual",t:"พี่นิลไปไกลแล้วเด้อ ไปถึงนาคาโน่น… แต่ถ้าวันไหนเจอกันบนเวที ทับทิมจะเตะให้พี่นิลเห็นกับตา"}]}]}],cb,{bg:"fair",look:"casual"});}),{bg:"fair",look:"casual"}),
  done:(G)=>addMail(G,{kind:"letter",from:"ทับทิม",title:"ข่าวจากบ้านทับทิม",body:
   "พี่ผู้จัดการ\n\nพี่เพชรส่งคลิปบั้งไฟลงกลุ่มไลน์ครอบครัว น้อง ๆ กดหัวใจกันรัว ๆ เลยเด้อ\n\nแล้วพ่อโทรมาหาทับทิมเป็นครั้งแรกในรอบสองปี ถามคำเดียวว่า \"คนที่ยืนเล็งบั้งไฟกับเจ้าเป็นไผ\"\n\nทับทิมบอกว่าผู้จัดการค่ายศิริชัย พ่อเงียบไปนานมาก แล้วบอกว่า \"ฝากขอบใจเขาด้วย\"\n\nส่วนพี่นิลยังไม่ตอบข้อความทับทิมเลย ไว้ทับทิมจะลองใหม่เด้อ\n\nทับทิม"})};
/* v1.91.129 (Man): Chaba's minigame — lead the gang's speedboat into the reef. Steer left/right through the rocks;
   tap "กางใบ" while a gust passes to pull away. Keep the gap above zero for 30 seconds. */
const RG_SAIL={st:null,T:30,tt(){return this.st&&this.st.storm?36:this.T;},
  css(){if(document.getElementById("rgsail-css"))return;const s=document.createElement("style");s.id="rgsail-css";s.textContent=`
#rgsail{background:linear-gradient(rgba(10,6,22,.6),rgba(10,6,22,.85)),url(a/bg_night_south.webp) center/cover}#rgsail .mbox{gap:8px}
#rgsail canvas{width:100%;max-height:52vh;aspect-ratio:3/4;display:block;margin:0 auto;border:3px solid #2f5f7a;image-rendering:pixelated;background:#0d3550}
#rgsail .shud{display:flex;justify-content:space-between;align-items:center;gap:8px}#rgsail .sgap{flex:1;height:14px;background:#2a1d18;border:2px solid #6b4a32;position:relative}#rgsail .sgap b{position:absolute;left:0;top:0;bottom:0;background:#4ec3e0}
#rgsail .sbtn{display:grid;grid-template-columns:1fr 1.2fr 1fr;gap:6px}#rgsail .sbtn button{padding:14px 4px;font-size:16px}#rgsail .sbtn .gust{background:#e8b23a;color:#1a1208}`;document.head.appendChild(s);},
  el(){return document.getElementById("rgsail");},
  open(done,opt){this.css();let el=this.el();if(!el){el=document.createElement("div");el.id="rgsail";el.className="mgame";document.body.appendChild(el);}
    this.st={phase:"intro",done,storm:!!(opt&&opt.storm)};el.classList.toggle("storm",!!(opt&&opt.storm));this.draw();
    el.onclick=e=>{const b=e.target.closest("[data-sl]");if(!b)return;const a=b.dataset.sl;if(a==="go")this.start();else if(a==="end")this.close();else if(a==="sail")this.sail();};
    if(!this.keyH){this.keyH=e=>{const S=this.st;if(!S||S.phase!=="play")return;const k=e.key.toLowerCase();if(k==="arrowleft"||k==="a")S.dir=-1;else if(k==="arrowright"||k==="d")S.dir=1;else if(k===" "){e.preventDefault();this.sail();}};
      this.keyU=e=>{const S=this.st;if(S&&(e.key==="ArrowLeft"||e.key==="ArrowRight"||e.key==="a"||e.key==="d"))S.dir=0;};document.addEventListener("keydown",this.keyH);document.addEventListener("keyup",this.keyU);}},
  draw(){const S=this.st,el=this.el();if(!S||!el)return;
    if(S.phase==="intro"){el.innerHTML=`<div class="mbox px"><h2>${S.storm?"ฝ่าพายุราไวย์":"เรือใบล่อเรือแก๊ง"}</h2><div style="display:flex;gap:8px;align-items:center"><img src="${faceSrc("chaba","happy")}" alt="" style="width:40px;height:40px;image-rendering:pixelated"><span>${S.storm?"…ฝนตกหนัก หินโผล่ถี่กว่าเดิม พี่จะบอกทางทางวิทยุ ล่อเรือเร็วออกไปทางร่องน้ำลึกให้ได้":"…กดซ้ายขวาหลบหิน ลมมาเมื่อไหร่ กด กางใบ ตะ เรือเราเบา เข้าแนวหินได้ เรือมันหนัก เข้าม่ายได้"}</span></div>
      <p class="center meta">ประคองระยะห่างให้รอดครบ ${this.tt()} วินาที</p><div class="mfoot roadbtns"><button class="btn primary" data-sl="go">ออกเรือ ▸</button></div></div>`;return;}
    if(S.phase==="play"){el.innerHTML=`<div class="mbox px"><div class="shud"><span>ระยะห่าง</span><div class="sgap"><b id="slgap"></b></div><span><b id="slt">${this.tt()}</b> วิ</span></div>
      <canvas id="slcv" width="240" height="320"></canvas><div class="sbtn"><button class="btn" id="slL">◀ ซ้าย</button><button class="btn gust" data-sl="sail">กางใบ</button><button class="btn" id="slR">ขวา ▶</button></div></div>`;
      const hold=(id,d)=>{const b=document.getElementById(id);const on=e=>{e.preventDefault();S.dir=d;},off=()=>{if(S.dir===d)S.dir=0;};b.addEventListener("pointerdown",on);b.addEventListener("pointerup",off);b.addEventListener("pointerleave",off);b.addEventListener("pointercancel",off);};
      hold("slL",-1);hold("slR",1);return;}
    if(S.phase==="end"){el.innerHTML=`<div class="mbox px"><h2>${S.win?(S.storm?"ล่อเรือเร็วออกไปได้แล้ว!":"เรือแก๊งชนแนวหิน!"):(S.storm?"พายุแรงเกินไป…":"เรือแก๊งตามทัน…")}</h2><p class="center">${S.win?"เรือเร็วของแก๊งพุ่งเข้าแนวหินจนใบพัดพัง ส่วนเรือใบของชบาลอยผ่านไปได้สบาย ๆ":"เรือแก๊งเข้ามาประชิดก่อนถึงแนวหิน แต่ไฟเรือตำรวจน้ำก็โผล่มาที่ขอบอ่าวพอดี"}</p>
      <p class="center meta">ชนหิน ${S.hits} ครั้ง · กางใบรับลม ${S.gusts} ครั้ง</p><div class="mfoot roadbtns"><button class="btn primary" data-sl="end">ต่อไป ▸</button></div></div>`;}},
  start(){const S=this.st;Object.assign(S,{phase:"play",x:120,dir:0,gap:60,t0:performance.now(),last:performance.now(),rocks:[],gust:null,nextRock:0,nextGust:2.5,hits:0,gusts:0,boost:0,scroll:0});this.draw();
    const loop=now=>{if(this.st!==S||S.phase!=="play")return;const dt=Math.min(.05,(now-S.last)/1000);S.last=now;this.step(dt,(now-S.t0)/1000);this.paint();requestAnimationFrame(loop);};requestAnimationFrame(loop);},
  step(dt,t){const S=this.st,sp=110+t*3+(S.boost>0?60:0);S.scroll+=sp*dt;S.x=Math.max(22,Math.min(218,S.x+S.dir*150*dt));S.boost=Math.max(0,S.boost-dt);
    if(t>=S.nextRock){S.rocks.push({x:20+Math.random()*200,y:-20,r:10+Math.random()*10});S.nextRock=t+Math.max(.32,.8-t*.015)*(S.storm?.78:1);}
    if(t>=S.nextGust&&!S.gust){S.gust={y:-30,used:false};S.nextGust=t+3+Math.random()*2;}
    for(const r of S.rocks){r.y+=sp*dt;if(!r.hit&&Math.abs(r.y-262)<r.r+10&&Math.abs(r.x-S.x)<r.r+9){r.hit=1;S.hits++;S.gap-=14;AU.sfx&&AU.sfx("miss");}}
    S.rocks=S.rocks.filter(r=>r.y<360);if(S.gust){S.gust.y+=sp*dt;if(S.gust.y>360)S.gust=null;}
    S.gap+=(S.boost>0?4:-1.2)*dt*3;S.gap=Math.min(100,S.gap);
    const g=document.getElementById("slgap");if(g)g.style.width=Math.max(0,S.gap)+"%";const tt=document.getElementById("slt");if(tt)tt.textContent=Math.max(0,Math.ceil(this.tt()-t));
    if(S.gap<=0||t>=this.tt())this.finish(S.gap>0);},
  sail(){const S=this.st;if(!S||S.phase!=="play"||!S.gust||S.gust.used)return;if(Math.abs(S.gust.y-262)<70){S.gust.used=true;S.boost=2.2;S.gusts++;S.gap=Math.min(100,S.gap+10);AU.sfx&&AU.sfx("level");}},
  paint(){const S=this.st,c=document.getElementById("slcv");if(!c)return;const x=c.getContext("2d");x.fillStyle="#0d3550";x.fillRect(0,0,240,320);
    x.fillStyle="#1d5778";for(let i=0;i<14;i++){const yy=((i*40+S.scroll*.9)%360)-20;x.fillRect((i*53)%220,yy,20,3);}
    if(S.gust&&!S.gust.used){x.fillStyle="rgba(232,178,58,.35)";x.fillRect(0,S.gust.y-14,240,28);x.fillStyle="#ffe08a";x.font="bold 12px sans-serif";x.fillText("ลมมา!",96,S.gust.y+4);}
    for(const r of S.rocks){x.fillStyle=r.hit?"#5a5a5a":"#7a6a5a";x.fillRect(r.x-r.r,r.y-r.r*.7,r.r*2,r.r*1.4);x.fillStyle="#cfe9f2";x.fillRect(r.x-r.r,r.y+r.r*.6,r.r*2,2);}
    x.fillStyle="#f2efe6";x.fillRect(S.x-5,240,10,30);x.fillStyle=S.boost>0?"#ffe08a":"#e8e2d0";x.beginPath();x.moveTo(S.x,214);x.lineTo(S.x+16,252);x.lineTo(S.x,252);x.fill();x.fillStyle="#c0392b";x.fillRect(S.x-7,268,14,4);
    const py=274+Math.max(0,S.gap)*1.1;if(py<320){x.fillStyle="#222";x.fillRect(S.x-12,py,24,26);x.fillStyle="#e33";x.fillRect(S.x-12,py,24,4);x.fillStyle="#cfe9f2";x.fillRect(S.x-14,py+26,28,3);}},
  finish(win){const S=this.st;if(S.phase!=="play")return;S.phase="end";S.win=win;AU.sfx&&AU.sfx(win?"level":"ui");this.draw();},
  close(){const S=this.st,el=this.el();this.st=null;if(el)el.remove();if(S&&S.done)S.done(!!S.win);}};
if(typeof QK!=="undefined")Object.assign(QK,{
  ru1:{fst:"pressure",name:"การ์ดบาร์ไวต์แบร์",sprite:"rg_russian1",lvl:-.9,tilt:{punch:1.5,power:1.5,iq:-2,foot:-1},color:"#4a6fa5",grp:"gang"},
  ru2:{fst:"inside",name:"ดิมา มือขวาบาร์ไวต์แบร์",sprite:"rg_russian1",lvl:-.1,tilt:{clinch:1.5,power:1.5,dur:1,speed:-1},color:"#33507a",grp:"gang"},
  ru3:{fst:"power",name:"บอริส เจ้าของบาร์ไวต์แบร์",sprite:"rg_russian2",lvl:.7,tilt:{power:2.5,punch:1.5,dur:1.5,foot:-1.5},color:"#d8d8e0",grp:"gang"}});
RG_SIDE.south={cid:"chaba",bg:"pier_south",ring:"bg_pier_south.webp",title:"ไฟต์นอกตาราง · ท่าเรือ",
  foes:[{qk:"ru1",t:"ร้านนี้จ่ายทุกเดือน เดือนนี้ไม่จ่าย ก็ต้องจ่ายด้วยอย่างอื่น"},{qk:"ru2",t:"มวยไทยเหรอ บนท่าเรือไม่มีเชือกให้พิงนะ"},{qk:"ru3",t:"ท่าเรือนี้ของฉันมาห้าปี ผู้หญิงค่ายเล็ก ๆ จะมาเอาไปเหรอ"}],
  between:["การ์ดอีกคนถอดนาฬิกาทองวางบนลังปลา แล้วก้าวเข้ามากลางวง","บอริสถอดโค้ทยาวพาดลังปลา ถลกแขนเสื้อจนเห็นรอยสักหมีขาว แล้วก้าวลงมาเอง"],
  intro:(G,D)=>[{n:"nar",t:"ค่ำนั้นเบอร์แปลกโทรเข้ามือถือผู้จัดการ ปลายสายเงียบไปสามวินาที"},
   {n:"chaba",f:"sad",l:"casual",t:`…ชบาเอง ร้านอาหารทะเลของน้าที่${D.name} คนของบาร์ไวต์แบร์มาเก็บค่าคุ้มครองอีกแล้ว`},
   {n:"chaba",f:"sad",l:"casual",t:"พี่ชายลงมาช่วยน้าเฝ้าร้าน คืนนี้อยู่คนเดียว นั่งรถเข็น …ม่ายอยากขอ แต่ขอ"}],
  go:"\"ส่งที่อยู่มา ไปเดี๋ยวนี้\"",no:"\"คืนนี้ทุกคนหมดแรงแล้ว ขอโทษนะ\"",
  noT:G=>[{n:"chaba",f:"sad",l:"casual",t:"…อือ ม่ายเป็นไร ชบาไปเอง"},{n:"nar",t:"สายตัดไปโดยไม่ทันได้ร่ำลา"}],
  arrive:G=>[{n:"nar",bg:"pier_south",t:"ร้านอาหารทะเลริมท่าเรือ โต๊ะล้มกระจาย ผู้ชายตัวใหญ่สามคนยืนล้อมรถเข็นของพี่ชายชบาไว้"},
   {n:"npc",who:"บอริส",t:"ค่าคุ้มครองเดือนนี้ขึ้นเป็นสองเท่า ร้านในเครือทุกร้าน ไม่จ่าย เรือหาปลาของบ้านแกจะไม่ได้ออกจากท่าอีก"},
   {n:"chaba",f:"angry",l:"casual",t:"…ออกไปจากร้าน"},
   {n:"npc",who:"พี่ชายชบา",img:"chaba_bro_sad",t:"ชบา อย่า… จ่ายไปเถอะ พี่ไม่อยากให้เอ็งเจ็บอีกคน"},
   {n:"chaba",f:"angry",l:"casual",t:"ม่ายจ่าย ตั้งแต่วันนี้ ม่ายจ่ายสักบาท"},
   {n:"npc",who:"บอริส",t:"งั้นมาตกลงกันแบบนักมวย ลานท่าเรือข้างนอก สามคน ชนะหมด ฉันจะไม่เหยียบร้านนี้อีก แพ้คนเดียว จ่ายสองเท่าไปทั้งปี"},
   {n:"coach",t:"ไม่มีเชือก ไม่มีกรรมการ ระวังพื้นลื่น ใครพร้อมก็ขึ้น"}],
  win:G=>[{n:"nar",t:"บอริสล้มลงบนกองอวนข้างลังปลา ลูกน้องสองคนพยุงกันวิ่งไปที่เรือเร็วสีดำปลายท่า"},
   {n:"npc",who:"บอริส",t:"ยังไม่จบ! คืนนี้เรือหาปลาบ้านแกจะไม่เหลือสักลำ!"},
   {n:"nar",t:"เครื่องเรือเร็วคำรามขึ้น หัวเรือเบนไปทางท่าจอดเรือหาปลาของครอบครัวชบา"},
   {n:"chaba",f:"angry",l:"casual",t:"…ผู้จัดการ ขึ้นเรือใบ เร็ว ชบาจะล่อมันเข้าแนวหิน"}],
  lose:G=>[{n:"npc",who:"บอริส",t:"สองเท่า ทั้งปี จำไว้"},{n:"npc",who:"พี่ชายชบา",img:"chaba_bro_sad",t:"ม่ายเป็นไร ม่ายเป็นไรนะชบา…"},
   {n:"chaba",f:"sad",l:"casual",t:"…ขอโทษ ที่ลากทุกคนมาเจ็บ"},{n:"coach",t:"คราวหน้าที่มาใต้ เรามาเอาท่าเรือนี้คืน"}],
  after:(G,T,cb)=>RG_SAIL.open(won=>{const S=G.region.side.south;S.sail=won?1:0;rgMeet(G,"chaba",won?4:2);save();
   playScene([
    {n:"nar",bg:"sea",t:won?"เรือเร็วของบอริสชนแนวหินดังสนั่น ใบพัดหักกระจาย ไฟเรือตำรวจน้ำวิ่งเข้ามาจากปากอ่าวพอดี":"เรือเร็วของบอริสตีวงเข้ามาประชิด แต่ไฟเรือตำรวจน้ำวิ่งเข้ามาจากปากอ่าวก่อนที่มันจะได้ทำอะไร"},
    {n:"chaba",f:"happy",l:"casual",t:won?"…ลมดี มือนิ่ง ผู้จัดการเกิดมาเพื่อเรือใบ":"…เกือบ แต่รอด เรือใบชบาไม่เคยแพ้ทะเล"},
    {n:"nar",bg:"pier_south",t:"กลับขึ้นฝั่ง เจ้าของร้านในเครือหลายร้านยืนรออยู่ที่ท่าเรือ ทุกคนเห็นไฟต์คืนนี้กับตา"},
    {n:"npc",who:"ป้าเจ้าของร้านข้าวแกง",t:"บาร์ไวต์แบร์เก็บเงินทุกร้านมาห้าปี ไม่มีใครกล้าพูด …ถ้าเด็กผู้หญิงยังกล้า ป้าก็กล้า"},
    {n:"chaba",f:"sad",l:"casual",t:"…แต่ถ้าม่ายจ่ายทีละร้าน มันก็ไปหาทีละร้าน",choice:[
     {t:"\"ทุกร้านในเครือไม่จ่ายพร้อมกัน แล้วแจ้งตำรวจน้ำด้วยกันทั้งเครือ\"",fx:G2=>{rgMeet(G2,"chaba",3);G2.region.side.south.how="all";},then:[{n:"nar",t:"เจ้าของร้านมองหน้ากันทีละคน แล้วพยักหน้าทีละคนจนครบ"},{n:"chaba",f:"flustered",l:"casual",t:"…ทุกร้านพร้อมกัน ทำไมชบาคิดม่ายถึง"}]},
     {t:"\"เอาคลิปไฟต์คืนนี้ลงไลฟ์ค่าย ให้ทั้งภาคใต้รู้\"",fx:G2=>{rgMeet(G2,"chaba",2);G2.region.side.south.how="live";},then:[{n:"nar",t:"คลิปไฟต์บนท่าเรือถูกแชร์ไปทั่วภาคใต้ก่อนเที่ยงคืน"},{n:"chaba",f:"happy",l:"casual",t:"…ดังแล้ว ม่ายมีใครกล้ามาอีก"}]}]},
    {n:"npc",who:"พี่ชายชบา",t:"ชบาไม่เคยพาใครมาบ้านเลยนะ ผู้จัดการ …ขอบใจที่ดูแลน้องพี่"},
    {n:"chaba",f:"flustered",l:"casual",t:"…พี่ แหลงมาก"}],cb,{bg:"sea",look:"casual"});}),
  done:(G,how)=>addMail(G,{kind:"letter",from:"ชบา",title:"…จากท่าเรือ",body:how==="live"?
   "ผู้จัดการ\n\nคลิปท่าเรือมีคนดูสามล้าน\n\nบาร์ไวต์แบร์ปิดแล้ว ตำรวจน้ำมาตรวจทุกคืน\n\nพี่ชายเปิดอ่านคอมเมนต์ทุกวัน ยิ้มทั้งวัน\n\n…ขอบใจ\n\nชบา":
   "ผู้จัดการ\n\nร้านในเครือทั้งภาคใต้ม่ายจ่ายพร้อมกัน แจ้งตำรวจน้ำพร้อมกัน\n\nบาร์ไวต์แบร์ปิดแล้ว บอริสโดนจับที่ท่าเรือ\n\nแม่ให้บอก ร้านไหนในเครือ ผู้จัดการกินฟรีตลอดชีวิต\n\n…ขอบใจ\n\nชบา"})};
/* v1.91.130 (Man): Alicia's minigame — the Sportygal live. Notes fall in two lanes; tap ซ้าย/ขวา as each crosses the line.
   Misses bring the hate comments back; a streak brings Mabelle, Minnie and the fans. */
const RG_SING={st:null,N:28,
  css(){if(document.getElementById("rgsing-css"))return;const s=document.createElement("style");s.id="rgsing-css";s.textContent=`
#rgsing{background:linear-gradient(rgba(10,6,22,.55),rgba(10,6,22,.85)),url(a/bg_tvstudio.webp) center/cover}#rgsing .mbox{gap:8px}
#rgsing .sgrid{display:grid;grid-template-columns:1fr 1fr;gap:6px}#rgsing canvas{width:100%;aspect-ratio:3/4;max-height:44vh;display:block;border:3px solid #ea5aa0;image-rendering:pixelated;background:#1a1030}
#rgsing .sfeed{height:44vh;max-height:none;aspect-ratio:auto;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end;gap:4px;font-size:12px;background:rgba(0,0,0,.35);padding:4px;border:3px solid #3a2a5a}
#rgsing .sfeed p{margin:0;padding:3px 5px;background:rgba(255,255,255,.08)}#rgsing .sfeed p.h{color:#ff8a8a}#rgsing .sfeed p.c{color:#9be0ff}#rgsing .sfeed p.m{color:#ffd34d}
#rgsing .sbtns{display:grid;grid-template-columns:1fr 1fr;gap:6px}#rgsing .sbtns button{padding:16px;font-size:18px}#rgsing .shud{display:flex;justify-content:space-between}`;document.head.appendChild(s);},
  el(){return document.getElementById("rgsing");},
  hate:["สวยแต่ชกไม่เป็น","ไอดอลมาชกมวยทำไม","ร้องเพลงไปเถอะ อย่ามายุ่งกับมวย","ขายหน้าตาล้วน ๆ","เหนื่อยแทนสปอนเซอร์"],
  cheer:[["มาเบลล์","อลิเซียสู้ ๆ!! ปั่นไปด้วยกัน!","m"],["มินนี่","ใครแซะเพื่อนฉัน เจอดังก์!","m"],["แฟนคลับ","เสียงดีมากกก","c"],["แฟนคลับ","เจ้าหญิงมวยไทยของจริง","c"],["แฟนคลับ","ขอบคุณที่ยังร้องให้ฟัง","c"],["มาเบลล์","Sportygal ไม่ทิ้งกัน!","m"]],
  open(done){this.css();let el=this.el();if(!el){el=document.createElement("div");el.id="rgsing";el.className="mgame";document.body.appendChild(el);}
    this.st={phase:"intro",done};this.draw();
    el.onclick=e=>{const b=e.target.closest("[data-sg]");if(!b)return;const a=b.dataset.sg;if(a==="go")this.start();else if(a==="end")this.close();};
    if(!this.keyH){this.keyH=e=>{const S=this.st;if(!S||S.phase!=="play"||e.repeat)return;const k=e.key.toLowerCase();if(k==="f"||k==="arrowleft")this.tap(0);else if(k==="j"||k==="arrowright")this.tap(1);};document.addEventListener("keydown",this.keyH);}},
  draw(){const S=this.st,el=this.el();if(!S||!el)return;
    if(S.phase==="intro"){el.innerHTML=`<div class="mbox px"><h2>ไลฟ์ Sportygal · ร้องคู่อลิเซีย</h2><div style="display:flex;gap:8px;align-items:center"><img src="${faceSrc("alicia","sad")}" alt="" style="width:40px;height:40px;image-rendering:pixelated"><span>…จับจังหวะให้ฉันหน่อย แตะซ้ายหรือขวาตอนโน้ตตกถึงเส้น ถ้าคุณไม่หลุด ฉันก็จะไม่หลุด</span></div><div class="mfoot roadbtns"><button class="btn primary" data-sg="go">เริ่มไลฟ์ ▸</button></div></div>`;return;}
    if(S.phase==="play"){el.innerHTML=`<div class="mbox px"><div class="shud"><span>LIVE <b id="sgv">0</b> คนดู</span><span>คอมโบ <b id="sgc">0</b></span></div>
      <div class="sgrid"><canvas id="sgcv" width="160" height="214"></canvas><div class="sfeed" id="sgfeed"></div></div>
      <div class="sbtns"><button class="btn" id="sg0">ซ้าย</button><button class="btn" id="sg1">ขวา</button></div></div>`;
      for(const i of [0,1]){const b=document.getElementById("sg"+i);b.addEventListener("pointerdown",e=>{e.preventDefault();this.tap(i);});}return;}
    if(S.phase==="end"){const q=S.q;el.innerHTML=`<div class="mbox px"><h2>${q>=.8?"ไลฟ์ปังที่สุดของปี!":q>=.5?"ร้องจบเพลง":"เสียงสั่น แต่ร้องจนจบ"}</h2><p class="center">เพอร์เฟกต์ ${S.p} · ดี ${S.g} · หลุด ${S.m} · คอมโบสูงสุด ${S.best}</p><p class="center">คนดูสูงสุด ${S.peak.toLocaleString()} คน</p><div class="mfoot roadbtns"><button class="btn primary" data-sg="end">จบไลฟ์ ▸</button></div></div>`;}},
  start(){const S=this.st,notes=[];let t=1.4;for(let i=0;i<this.N;i++){notes.push({t,l:Math.random()<.5?0:1});t+=i%7===6?.9:(.42+Math.random()*.28);}
    Object.assign(S,{phase:"play",notes,t0:performance.now(),p:0,g:0,m:0,combo:0,best:0,view:1200,peak:1200,feedN:0});this.draw();
    for(let i=0;i<2;i++)this.feed(this.hate[i],"h","คอมเมนต์");
    const loop=()=>{if(this.st!==S||S.phase!=="play")return;const now=(performance.now()-S.t0)/1000;
      for(const n of S.notes)if(!n.done&&now-n.t>.22){n.done=1;this.grade("m");}
      this.paint(now);if(S.notes.every(n=>n.done)){setTimeout(()=>this.finish(),500);return;}requestAnimationFrame(loop);};requestAnimationFrame(loop);},
  tap(l){const S=this.st;if(!S||S.phase!=="play")return;const now=(performance.now()-S.t0)/1000;let best=null;
    for(const n of S.notes)if(!n.done&&n.l===l&&Math.abs(n.t-now)<.3&&(!best||Math.abs(n.t-now)<Math.abs(best.t-now)))best=n;
    if(!best)return;best.done=1;const d=Math.abs(best.t-now);this.grade(d<.09?"p":"g");},
  grade(k){const S=this.st;S[k]++;if(k==="m"){S.combo=0;S.view=Math.max(300,S.view-180);this.feed(this.hate[S.m%this.hate.length],"h","คอมเมนต์");AU.sfx&&AU.sfx("miss");}
    else{S.combo++;S.best=Math.max(S.best,S.combo);S.view+=k==="p"?260:140;if(S.combo%4===0){const c=this.cheer[(S.combo/4-1)%this.cheer.length];this.feed(c[1],c[2],c[0]);}}
    S.peak=Math.max(S.peak,S.view);const v=document.getElementById("sgv");if(v)v.textContent=S.view.toLocaleString();const c=document.getElementById("sgc");if(c)c.textContent=S.combo;},
  feed(t,cls,who){const f=document.getElementById("sgfeed");if(!f)return;const p=document.createElement("p");p.className=cls;p.innerHTML=`<b>${esc(who)}</b> ${esc(t)}`;f.appendChild(p);while(f.children.length>9)f.firstChild.remove();},
  paint(now){const c=document.getElementById("sgcv");if(!c)return;const x=c.getContext("2d");x.fillStyle="#1a1030";x.fillRect(0,0,160,214);
    x.fillStyle="#2a1a48";x.fillRect(78,0,4,214);x.fillStyle="#ea5aa0";x.fillRect(0,184,160,4);
    for(const n of this.st.notes){if(n.done)continue;const y=184-(n.t-now)*150;if(y<-12||y>214)continue;const xx=n.l?120:40;x.fillStyle=n.l?"#9be0ff":"#ffd34d";x.fillRect(xx-14,y-6,28,12);x.fillStyle="#fff";x.fillRect(xx-14,y-6,28,2);}},
  finish(){const S=this.st;if(S.phase!=="play")return;S.q=(S.p+.6*S.g)/this.N;S.phase="end";AU.sfx&&AU.sfx(S.q>=.8?"level":"ui");this.draw();},
  close(){const S=this.st,el=this.el();this.st=null;if(el)el.remove();if(S&&S.done)S.done(S.q||0);}};
if(typeof QK!=="undefined")Object.assign(QK,{
  ss1:{fst:"pressure",name:"แฟนคลับซาแซงถือแท่งไฟ",sprite:"rg_sasaeng1",lvl:-1.2,tilt:{speed:1.5,stamina:1,power:-1,iq:-2},color:"#ea5aa0",grp:"gang"},
  ss2:{fst:"footwork",name:"ช่างภาพแอบถ่ายเลนส์ยาว",sprite:"rg_sasaeng1",lvl:-.4,tilt:{speed:2,foot:1.5,power:-1,guard:-1},color:"#7a4ab0",grp:"gang"},
  ss3:{fst:"counter",name:"หัวหน้าแฟนคลับซาแซง อดีตนักมวยสมัครเล่น",sprite:"rg_sasaeng2",lvl:.5,tilt:{counter:1.5,punch:1.5,iq:.5},color:"#3a1f5a",grp:"gang"}});
RG_SIDE.central={cid:"alicia",bg:"tvstudio",ring:"bg_tvstudio.webp",title:"ไฟต์นอกตาราง · หลังเวทีคอนเสิร์ต",
  foes:[{qk:"ss1",t:"อลิเซียเป็นของแฟนคลับ! ไม่ใช่ของค่ายมวยที่ไหน!"},{qk:"ss2",t:"ขอรูปเดียว แค่รูปเดียว หลบไปสิ!"},{qk:"ss3",t:"ฉันตามเธอมาสามปี ทุกคอนเสิร์ต ทุกไฟต์ …ค่ายเธอมาจากไหนกัน"}],
  between:["แฟนคลับอีกคนยกกล้องเลนส์ยาวขึ้นมาถ่ายรัวระหว่างเดินฝ่าเข้ามา","หัวหน้าแฟนคลับรูดซิปฮู้ดสีชมพูขึ้นจนสุด ดันแว่นขึ้น แล้วตั้งการ์ดแบบคนเคยชกมวย"],
  intro:(G,D)=>[{n:"nar",t:"สี่ทุ่ม ข้อความเสียงจากอลิเซียเด้งขึ้นมาในมือถือผู้จัดการ เสียงพื้นหลังดังอื้ออึง"},
   {n:"alicia",f:"sad",l:"casual",t:`ผู้จัดการคะ… คืนนี้ Sportygal มีมินิคอนเสิร์ตที่${D.name} มีกลุ่มแฟนคลับซาแซงตามฉันมาตั้งแต่ลพบุรี เมื่อคืนมีคนไปยืนรอหน้าห้องพักด้วย`},
   {n:"alicia",f:"flustered",l:"casual",t:"การ์ดของอีเวนต์มีสองคน …ไม่ได้ขอให้มานะคะ แค่บอกไว้เฉย ๆ เผื่อคุณว่าง"}],
  go:"\"ส่งโลเคชันมา ค่ายเรากำลังไป\"",no:"\"แจ้งการ์ดเพิ่มนะ คืนนี้ค่ายเราไม่ไหวจริง ๆ\"",
  noT:G=>[{n:"alicia",f:"pout",l:"casual",t:"…It's fine. ฉันชินแล้ว"}],
  arrive:G=>[{n:"nar",bg:"tvstudio",t:"หลังเวทีคอนเสิร์ต ป้ายนาคาเอเนอร์จี้ดริงค์สีเขียวทองตั้งเรียงเต็มทางเดิน ประตูหลังถูกกลุ่มคนถือแท่งไฟกับกล้องเลนส์ยาวเบียดจนแง้ม"},
   {n:"npc",who:"มาเบลล์",t:"ผู้จัดการค่ายศิริชัยใช่ไหมคะ! มาพอดีเลย การ์ดสองคนกันไม่อยู่แล้ว"},
   {n:"npc",who:"มินนี่",t:"อลิเซียอยู่ห้องแต่งตัว ล็อกประตูไว้ ไม่ยอมออกมาเลย"},
   {n:"npc",who:"หัวหน้าแฟนคลับซาแซง",t:"เปิดประตู! อลิเซียสัญญาไว้ในไลฟ์ว่าจะเจอแฟนคลับ!"},
   {n:"alicia",f:"angry",l:"casual",t:"ฉันสัญญาว่าจะเจอแฟนคลับ ไม่ได้สัญญาว่าจะให้คนบุกห้องแต่งตัว! …ผู้จัดการ? คุณมาจริง ๆ เหรอ"},
   {n:"coach",t:"ทางเดินแคบ ไม่ต้องเล่นใหญ่ กันพวกนี้ออกไปจากประตูก็พอ ใครพร้อมก็ขึ้น"}],
  win:G=>[{n:"nar",t:"หัวหน้าแฟนคลับนั่งพิงกำแพง การ์ดของอีเวนต์มาถึงพร้อมตำรวจท่องเที่ยว กลุ่มซาแซงถูกพาออกไปทางประตูหลังทีละคน"},
   {n:"npc",who:"มินนี่",t:"เคลียร์แล้ว! …โอ้โห ค่ายศิริชัยนี่ของจริงนะเนี่ย"},
   {n:"nar",show:[{id:"alicia",l:"casual"}],t:"ประตูห้องแต่งตัวเปิดออก อลิเซียนั่งอยู่หน้ากระจก มือสั่น มาสคาร่าเลอะ"},
   {n:"npc",who:"คุณกฤต ผู้จัดการส่วนตัว",t:"อีกสิบนาทีไลฟ์นะอลิเซีย สปอนเซอร์นาคาเอเนอร์จี้ดริงค์ขอเปิดไลฟ์ด้วยคลิปไฟต์เมื่อกี้ ยอดวิวจะพุ่งแน่"},
   {n:"alicia",f:"sad",l:"casual",t:"…ฉันร้องไม่ได้ ผู้จัดการ เสียงมันไม่ออก"},
   {n:"alicia",f:"sad",l:"casual",t:"ทุกคนอยากได้เจ้าหญิงในกล้อง ไม่มีใครอยากได้คนที่ชกมวย …บางวันฉันก็ลืมไปแล้วว่าฉันชกเพราะอะไร"}],
  lose:G=>[{n:"npc",who:"หัวหน้าแฟนคลับซาแซง",t:"เห็นไหม ค่ายมวยก็กันฉันไม่อยู่!"},{n:"npc",who:"มาเบลล์",t:"การ์ดมาแล้ว! ทุกคนถอยออกมาก่อน!"},
   {n:"alicia",f:"sad",l:"casual",t:"…ขอบคุณที่มา คืนนี้ฉันขอยกเลิกไลฟ์"},{n:"coach",t:"คราวหน้าที่มาภาคกลาง เราจะไม่ให้ใครเข้าใกล้ประตูนั้นอีก"}],
  after:(G,T,cb)=>playScene([
    {n:"nar",t:"มาเบลล์กับมินนี่นั่งลงสองข้างอลิเซีย ผู้จัดการยืนพิงประตู",choice:[
     {t:"\"เธอชกเพราะอยากชก ฉันเห็นมาตั้งแต่ไฟต์แรก\"",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"alicia",f:"flustered",l:"casual",t:"…ไฟต์แรก คุณจำได้ด้วยเหรอ"}]},
     {t:"\"คืนนี้ร้องให้ตัวเองฟัง ไม่ต้องร้องให้สปอนเซอร์\"",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"alicia",f:"happy",l:"casual",t:"…ให้ตัวเอง ฉันไม่ได้ทำแบบนั้นมานานแล้ว"}]}]},
    {n:"npc",who:"มาเบลล์",t:"Sportygal ขึ้นเวทีด้วยกันเสมอ ไม่มีใครร้องคนเดียว"},
    {n:"npc",who:"มินนี่",img:"minnie_smirk",t:"แล้วผู้จัดการค่ายเขาก็จับจังหวะเป็นด้วยนะ ใช่ไหมคะ?"},
    {n:"alicia",f:"flustered",l:"casual",t:"…จับจังหวะให้ฉันหน่อย ถ้าคุณไม่หลุด ฉันก็จะไม่หลุด"}],
   ()=>RG_SING.open(q=>{const S=G.region.side.central;S.sing=+(q||0).toFixed(2);rgMeet(G,"alicia",q>=.6?4:2);save();
    playScene([
     {n:"nar",bg:"tvstudio",t:q>=.6?"เพลงจบลง คอมเมนต์ในไลฟ์ไหลเป็นหัวใจสีชมพูจนมองไม่เห็นข้อความ":"เสียงอลิเซียสั่นอยู่สองท่อน แต่เธอร้องจนจบเพลง มาเบลล์กับมินนี่โอบไหล่เธอไว้ตลอด"},
     {n:"npc",who:"คุณกฤต ผู้จัดการส่วนตัว",t:"ดีมาก! ทีนี้อัปคลิปไฟต์หลังเวทีตามที่สปอนเซอร์ขอ นาคาเขาจ่ายเราปีละ…"},
     {n:"alicia",f:"happy",l:"casual",t:"ไม่ค่ะ"},
     {n:"alicia",f:"happy",l:"casual",t:"คลิปนั้นคือคนในค่ายศิริชัยเจ็บเพื่อปกป้องฉัน ไม่ใช่คอนเทนต์ ฉันจะเลือกเองว่าอะไรได้ออกกล้อง ตั้งแต่คืนนี้"},
     {n:"npc",who:"คุณกฤต ผู้จัดการส่วนตัว",img:"krit_panic",t:"อลิเซีย สัญญานาคามันไม่ได้เขียนแบบนั้น…"},
     {n:"alicia",f:"happy",l:"casual",t:"งั้นก็เขียนใหม่ หรือไม่ก็ไม่ต้องมีสัญญา …I'm a fighter. I choose."},
     {n:"npc",who:"มาเบลล์",img:"mabelle_excited",t:"เย่!! นี่แหละเพื่อนฉัน!"},
     {n:"alicia",f:"flustered",l:"casual",t:"…อย่าเข้าใจผิดนะ ที่ฉันกล้าพูดแบบนี้ไม่ได้เป็นเพราะคุณยืนอยู่ตรงนั้นหรอก …อาจจะนิดหน่อย"}],cb,{bg:"tvstudio",look:"casual"});}),{bg:"tvstudio",look:"casual"}),
  done:(G)=>addMail(G,{kind:"letter",from:"อลิเซีย",title:"Update จากเจ้าหญิง",body:
   "Dear ผู้จัดการค่ายศิริชัย\n\nฉันแจ้งนาคาเอเนอร์จี้ดริงค์แล้วนะคะ ว่าจะไม่ทำคอนเทนต์ที่ฉันไม่ได้เลือกเอง เขาขอคุยใหม่ …ฉันจะไม่รีบตอบ\n\nแฟนคลับซาแซงกลุ่มนั้นโดนแบนจากทุกอีเวนต์แล้ว มาเบลล์ทำป้ายไฟ \"ค่ายศิริชัย\" ไปติดหลังเวทีด้วย มินนี่ขอเบอร์ครูแดง (ห้ามถามว่าเพื่ออะไร)\n\nเมื่อวานฉันซ้อมหกชั่วโมงโดยไม่เปิดกล้องเลย It felt… mine.\n\nAlicia"})};
function rgSideDue(G,T){const R=G.region,D=ROAD_DEST[T.dest];if(!R||!D||T.fa||T.series)return null; /* v1.91.388: a local (belt-held) trip can bring her act-1 trouble back too, so a lost side fight is never gone for good — the epic waits for it */const X=RG_SIDE[D.r];if(!X)return null;
  const S=(R.side=R.side||{})[D.r]=R.side[D.r]||{};if(S.won)return null;if(R.joined&&R.joined[X.cid])return null;if(!(R.arrived||{})[D.r])return null;
  if(S.triedAbs!=null&&S.triedAbs===T.abs)return null;return X;}
/* ---------- v1.91.122 (Man): the camp's own journey through the Four Regions ----------
   RG_MS: milestone nights back at camp — first province belt, first four-belt ticket, each cup, all four cups (national).
   RG_WARM: quiet hotel-night moments with the five, each once, in place of a hotel gag; lines read the camp's real progress. */
const RG_MSL={
 belt1:{bg:"camp_night",
  head:(G,q)=>`คืนนั้นกลับถึงค่ายดึก แต่ไม่มีใครยอมเข้านอน เข็มขัดจังหวัด${(ROAD_DEST[q.dest]||{name:""}).name}วางอยู่กลางโต๊ะกินข้าว`,
  me:{kati:"ปู่คะ… เข็มขัดเส้นแรกนอกเชียงใหม่ของค่ายศิริชัย หนูเอามาให้ปู่ดูแล้วนะคะ",
   mali:"มะลิถ่ายรูปส่งให้แม่แล้วค่ะ~ แม่ตอบมาคำเดียวว่า \"เห็นแล้ว\" …แค่นั้นก็พอแล้วค่ะ",
   rin:"ฉันคำนวณโอกาสชนะคืนนั้นไว้สามสิบแปดเปอร์เซ็นต์ค่ะ …ดีใจที่ตัวเลขผิด",
   ploy:"เข่ายังไหว เข็มขัดก็ได้มา …คืนนี้ขอนั่งเฉย ๆ ตรงนี้นาน ๆ หน่อยนะ",
   fah:"ใครจะถ่ายรูปฟ้ากับเข็มขัดก็ถ่ายได้นะ! …ส่งให้ยายด้วย ยายต้องโทรมาถามแน่"},
  any:{kati:"เข็มขัดจากต่างจังหวัด… ปู่เคยพูดว่าสักวันค่ายศิริชัยจะได้ออกไปชกไกลกว่าเชียงใหม่ ปู่พูดถูกแล้วค่ะ",
   mali:"มะลิขอจับหน่อยนะ~ หนักกว่าที่คิดอีก! เส้นต่อไปมะลิขอบ้างนะคะ",
   rin:"ฉันเปิดหน้าใหม่ในสมุดดำแล้วค่ะ หัวข้อ \"ศึกชิงเจ้าสี่ภาค\" ตอนนี้มีบรรทัดเดียว …ไม่อยากให้มีบรรทัดเดียวนาน",
   ploy:"เส้นแรกยากที่สุดเสมอ ที่เหลือจะง่ายขึ้น …ไม่ใช่เพราะคู่ง่ายนะ เพราะเรารู้แล้วว่าเราทำได้",
   fah:"ฟ้าไม่ได้อิจฉาหรอกนะ! …แค่เส้นต่อไปฟ้าจะเอาเอง จำไว้!"},
  coach:"เข็มขัดเส้นแรกของค่ายนอกบ้านเรา คืนนี้กินให้เต็มที่ พรุ่งนี้ตีห้าวิ่งตามเดิม",
  end:"ป้าแดงยกหม้อแกงฮังเลออกมาจากครัว ทุกคนส่งเสียงเฮพร้อมกัน"},
 ticket:{bg:"camp_night",
  head:(G,q)=>`จดหมายจากสมาคมวางอยู่บนโต๊ะ ค่ายศิริชัยครบสี่เข็มขัดของ${RG[q.r].name}แล้ว ได้สิทธิ์ท้าชิงแชมป์ภาค`,
  any:{kati:"สี่เส้นแล้วค่ะ! ต่อไปคือแชมป์ภาคตัวจริง… หนูมือสั่นแทนทุกคนเลย",
   mali:"แชมป์ภาคเลยเหรอคะ~ เหมือนเมื่อวานเรายังลุ้นแค่ระดับตำบลกันอยู่เลย",
   rin:"จากระดับตำบลถึงตรงนี้ ใช้เวลาน้อยกว่าที่ฉันคาดไว้ค่ะ …ฉันชอบที่ตัวเองคาดผิดแบบนี้",
   ploy:"ตอนอยู่พยัคฆ์ทอง ฉันเคยคิดว่าค่ายเล็ก ๆ ไปไม่ถึงตรงนี้ …ฉันคิดผิด",
   fah:"แชมป์ภาคก็คนเหมือนกัน! ชกได้ก็แพ้ได้ ฟ้าไม่กลัวหรอกนะ …ใครขึ้นชกบอกฟ้า ฟ้าจะคุมมุมให้"},
  coach:"สามนัดชนะสองนะ ไม่ใช่ไฟต์เดียวจบ ดูเทป แก้ทาง ซ้อมให้ตรงกับที่เห็น ไปพักได้แล้ว"},
 cup1:{bg:"camp_night",
  head:(G,q)=>`ถ้วยแชมป์${RG[q.r].name}ตั้งอยู่บนชั้นในห้องโถงค่าย ข้าง ๆ รูปปู่ชัย`,
  me:{kati:"ปู่คะ ค่ายศิริชัยเป็นแชมป์ระดับภาคแล้วนะคะ… หนูวางถ้วยไว้ข้างปู่ จะได้เห็นทุกวัน",
   mali:"มะลิวิดีโอคอลหาแม่ แม่ดูจนจบเป็นครั้งแรกเลยค่ะ~ …มะลิร้องไปแล้ว อย่ามองนะ",
   rin:"ตอนอายุสิบเก้า ฉันเคยจดในสมุดว่า \"ไม่มีวันได้ขึ้นเวทีใหญ่อีก\" …วันนี้ขีดฆ่าบรรทัดนั้นแล้วค่ะ",
   ploy:"ถ้วยแรกของฉันที่ไม่ได้ชกเพื่อให้ใครพอใจ ชกเพราะอยากชกเอง …แปลกดีนะ",
   fah:"ฟ้าเป็นแชมป์ภาค! ยายต้องเล่าให้คนทั้งตลาดฟังแน่ …นาย ขอบใจนะ ฟ้าพูดครั้งเดียว"},
  any:{kati:"เรามาถึงระดับภาคแล้วนะคะ! จากค่ายเล็ก ๆ ที่ปู่สร้างไว้กับกระสอบเก่าไม่กี่ใบ…",
   mali:"ระดับภาคแล้ว~! มะลิจะเขียนจดหมายบอกแม่ …ฉบับนี้มะลิจะส่งจริง ๆ ค่ะ",
   rin:"ระดับภาคค่ะ ฉันเช็กแล้วสามรอบ ไม่ได้ฝัน",
   ploy:"ระดับภาคแล้ว …ทุกคน พรุ่งนี้ไม่ต้องตื่นตีห้า พี่จะไปคุยกับครูแดงให้เอง",
   fah:"ระดับภาค!! ฟ้าไม่ได้ร้องไห้นะ ฝุ่นเข้าตา!"},
  coach:"ปู่ชัยพูดไว้ว่าสักวันค่ายนี้จะมีถ้วยระดับภาค …วันนี้มาถึงแล้ว แต่อย่าเพิ่งพอใจ ยังเหลืออีกสามภาค",
  end:"คืนนั้นไฟในหอพักไม่ดับจนตีสอง เสียงหัวเราะดังลงมาถึงลานซ้อม"},
 cup2:{bg:"camp_night",
  head:(G,q)=>`ถ้วยแชมป์${RG[q.r].name}วางลงข้างถ้วยใบแรก ชั้นในห้องโถงเริ่มดูแคบ`,
  any:{kati:"ถ้วยที่สองแล้วค่ะ! ชั้นข้างรูปปู่เริ่มแคบแล้ว หนูต้องขอครูแดงต่อชั้นเพิ่ม",
   mali:"สองภาคแล้ว~ มะลิเริ่มจำทางในแผนที่ประเทศไทยได้แล้วนะคะ",
   rin:"สองในสี่ค่ะ ห้าสิบเปอร์เซ็นต์ …ครึ่งทางหลังมักเหนื่อยกว่าครึ่งแรกเสมอ",
   ploy:"สองถ้วยแล้ว อย่าเพิ่งหลงตัวเอง ภาคที่เหลือรู้แล้วว่าเราเป็นใคร",
   fah:"สองถ้วย! ฟ้าว่าเราชิงทั้งประเทศได้นะ …ฟ้าพูดจริง ไม่ได้พูดเล่น"}},
 cup3:{bg:"camp_night",
  head:(G,q)=>`ถ้วยแชมป์${RG[q.r].name}เป็นใบที่สาม เหลือที่ว่างบนชั้นอีกช่องเดียว`,
  any:{kati:"อีกภาคเดียวค่ะ… อีกภาคเดียว ค่ายศิริชัยจะเป็นค่ายระดับประเทศ",
   mali:"อีกนิดเดียวเองค่ะ~ มะลิจะซ้อมเพิ่มทุกเย็น ไม่ให้ใครต้องแบกคนเดียว",
   rin:"เหลือหนึ่งภาค ฉันวางแผนไว้สามแบบแล้วค่ะ …แบบที่สี่คือเชื่อใจกัน",
   ploy:"ถ้วยสุดท้ายหนักที่สุด เพราะทุกคนเริ่มกลัวพลาด …อย่ากลัว เราไม่ได้มาไกลขนาดนี้เพราะโชค",
   fah:"อีกถ้วยเดียว! ถ้าใครเหนื่อย ฟ้าแบกเอง …ไม่ได้ห่วงนะ แค่ไม่อยากรอ"}},
 nat:{bg:"camp_night",
  head:(G,q)=>"ถ้วยใบที่สี่วางลงบนชั้น ครบสี่ภาค ครบทั้งประเทศ",
  any:{kati:"ค่ายศิริชัยเป็นแชมป์ระดับประเทศแล้วนะคะปู่… หนูไม่ต้องมองหาปู่บนอัฒจันทร์อีกแล้ว เพราะหนูรู้ว่าปู่อยู่ตรงนี้",
   mali:"ทั้งประเทศเลยนะคะ~ จากไชยาขึ้นไปถึงเชียงราย …พ่อคงยิ้มอยู่แน่ ๆ",
   rin:"ฉันเริ่มสมุดดำเล่มใหม่แล้วค่ะ หน้าแรกไม่มีตัวเลขเลย มีแค่ชื่อทุกคน",
   ploy:"ฉันเคยชกเพื่อไม่ให้ใครผิดหวัง… ช่วงนี้ชกเพื่อพวกเธอ แล้วมันดีกว่าเยอะเลย",
   fah:"ทุกคนที่สำคัญชอบไป… แต่พวกเธอไม่ไปไหนเลย ฟ้า… ฟ้าดีใจนะ พูดครั้งเดียว ห้ามล้อ!"},
  coach:"ระดับประเทศ… ปู่ชัยคงอยากเห็นวันนี้มากกว่าใคร ครูจะเล่าให้แกฟังตอนไหว้ครูปีนี้",
  end:"คืนนั้นทุกคนลากเสื่อมาปูนอนกลางลานซ้อม นับดาวจนหลับไปทีละคน"}};
function rgCampGirls(G){return CANON_IDS.filter(id=>G.F[id]&&G.F[id].camp==="player"&&!(typeof isAway==="function"&&isAway(G,id)));}
function rgMsSteps(G,q){const M=RG_MSL[q.k];if(!M)return null;const gs=rgCampGirls(G),win=q.id&&gs.includes(q.id)?q.id:null;
  const S=[{n:"nar",t:M.head(G,q)}];
  if(win&&M.me)S.push({n:win,f:"happy",l:"casual",t:M.me[win]});
  const rest=gs.filter(id=>id!==win);const lim=M.me||q.k==="ticket"||q.k==="nat"?5:3;
  for(const id of rest.slice(0,lim))S.push({n:id,f:id==="fah"?"flustered":"happy",l:"casual",t:M.any[id]});
  if(M.coach)S.push({n:"coach",t:M.coach});if(M.end)S.push({n:"nar",t:M.end});
  for(const id of gs)add(G,id,"morale",3);S.push({n:"nar",t:"ทั้งค่าย กำลังใจ +3"});return S;}

const rgB=(G)=>REGION.beltTotal(G),rgC=(G)=>((G.region&&G.region.cups)||[]).length;
const RG_WARM=[
 /* v1.91.422–424 (Man 9 ธ.ค.: "the regional chapter is where each of them grows"): each main girl's growth scene, on the first trip she rides along
    to her partner region (text in story.js). tie = it always plays on that trip's night, ahead of the random moments */
 {id:"kati_mom",g:["kati"],r:"central",tie:1,ok:G=>!(G.seen&&G.seen.kati_grown)&&typeof KATI_MOM==="function",bg:"hotel_room",s:(G,D,T)=>KATI_MOM(G,{place:D.name,won:T&&T.won,fought:!!(T&&T.fid==="kati")})},
 {id:"mali_grow",g:["mali"],r:"south",tie:1,ok:G=>!!(G.seen&&G.seen.mali_split&&!G.seen.mali_grown)&&typeof MALI_GROWN==="function",bg:"hotel_room",s:(G,D,T)=>MALI_GROWN(G,{place:D.name,has:id=>((T&&T.party)||[]).includes(id)})},
 {id:"rin_grow",g:["rin"],r:"central",tie:1,ok:G=>!!(G.seen&&G.seen.rin_kidgame&&!G.seen.rin_grown)&&typeof RIN_GROWN==="function",bg:"hotel_room",s:(G,D,T)=>RIN_GROWN(G,{place:D.name})},
 {id:"ploy_grow",g:["ploy"],r:"isan",tie:1,ok:G=>!!(G.seen&&G.seen.ploy_alone&&!G.seen.ploy_grown)&&typeof PLOY_GROWN==="function",bg:"night",s:(G,D,T)=>PLOY_GROWN(G,{place:D.name})},
 {id:"kati_gloves",g:["kati"],ok:G=>rgB(G)>=1,bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"ตีหนึ่ง ไฟห้องกะทิยังเปิดอยู่ ประตูแง้มไว้ครึ่งหนึ่ง กะทินั่งริมหน้าต่าง นวมคู่แรกวางอยู่บนตัก"},
  {n:"kati",f:"sad",l:"casual",t:`ปู่คะ คืนนี้หนูนอนที่${D.name}นะคะ ไกลบ้านที่สุดที่หนูเคยมาเลย`},
  {n:"kati",f:"surprised",l:"casual",t:"ผู้จัดการ! ได้ยินเหรอคะ หนูพกนวมคู่นี้มาทุกทริปเลยค่ะ ไม่งั้นนอนไม่หลับ",choice:[
   {t:"นั่งลงข้าง ๆ แล้วถามว่าปู่ชอบจังหวัดไหน",fx:G2=>add(G2,"kati","bond",2),then:[{n:"kati",f:"happy",l:"casual",t:"ปู่ชอบอุตรดิตถ์ที่สุดค่ะ ปู่บอกว่าเวทีที่นั่นคนดูตะโกนดังกว่าทุกที่… หนูอยากพาทุกคนไปให้ได้สักครั้ง"}]},
   {t:"\"ปู่คงดีใจที่หลานพาค่ายมาไกลขนาดนี้\"",fx:G2=>add(G2,"kati","bond",2),then:[{n:"kati",f:"flustered",l:"casual",t:"…และหนูไม่ได้มาคนเดียวด้วย มีผู้จัดการกับทุกคนมาด้วย"}]}]}]},
 {id:"kati_kids",g:["kati"],r:"north",bg:"rg_north",s:(G,D)=>[
  {n:"nar",t:"หัวค่ำ ลานจอดรถโรงแรมมีเด็กแถวนั้นห้าหกคนยืนชกลมเลียนแบบท่ากะทิ"},
  {n:"kati",f:"happy",l:"casual",t:"การ์ดต้องสูงกว่านี้นะ! แบบนี้ ๆ ใช่แล้ว เก่งมาก!"},
  {n:"nar",t:"กะทิสอนอยู่ครึ่งชั่วโมงเหมือนคลาสเด็กวันเสาร์ที่ค่าย เด็กคนเล็กสุดไม่ยอมปล่อยมือเธอ"},
  {n:"kati",f:"flustered",l:"casual",t:"หนูก็เริ่มที่ลานแบบนี้แหละค่ะ… วันหนึ่งเด็กพวกนี้อาจมาขึ้นเวทีศึกสี่ภาคก็ได้นะคะ"}]},
 {id:"kati_letter",g:["kati"],ok:G=>rgC(G)>=1,bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"กะทิเขียนจดหมายอยู่บนโต๊ะในห้อง เขียนไปลบไป กระดาษหน้าแรกเต็มแล้ว"},
  {n:"kati",f:"happy",l:"casual",t:`ปกติหนูเขียนถึงปู่แล้วเผาวันครบรอบค่ะ แต่ฉบับนี้หนูจะเก็บไว้ก่อน… จะเผาตอนค่ายครบสี่ภาค`},
  {n:"kati",f:"flustered",l:"casual",t:"ตอนนี้ได้ถ้วยแล้ว "+rgC(G)+" ใบ หนูเขียนชื่อทุกคนลงไปหมดเลย …ชื่อผู้จัดการหนูเขียนตัวใหญ่สุดค่ะ ห้ามขอดูนะ!",choice:[
   {t:"สัญญาว่าจะไม่ขอดู",fx:G2=>add(G2,"kati","bond",2),then:[{n:"kati",f:"happy",l:"casual",t:"สัญญาแล้วนะคะ! …ถ้าอยากรู้จริง ๆ ไว้วันที่เผา หนูจะอ่านให้ฟังค่ะ"}]},
   {t:"แซวว่าตัวใหญ่สุดแปลว่าอะไร",fx:G2=>add(G2,"kati","bond",3),then:[{n:"kati",f:"flustered",l:"casual",t:"ก็…ก็แปลว่าสำคัญไงคะ! ไม่ได้แปลว่าอย่างอื่น! ไปนอนได้แล้วค่ะ!"}]}]}]},
 {id:"mali_garland",g:["mali"],bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:`มะลิขอดอกไม้ที่ร่วงจากต้นหน้าโรงแรม${D.name}มาเต็มกำมือ นั่งร้อยอยู่บนเตียงตั้งแต่สองทุ่ม`},
  {n:"mali",f:"happy",l:"casual",t:"มะลิร้อยเป็นตั้งแต่ห้าขวบค่ะ~ แม่สอน ทำขายหน้าวัดทุกวันพระ"},
  {n:"mali",f:"happy",l:"casual",t:"พวงนี้ของพี่กะทิ พวงนี้ของพี่ริน ของพี่พลอย ของพี่ฟ้า… แล้วพวงนี้ของผู้จัดการค่ะ แขวนไว้หน้ารถนะคะ จะได้กลับบ้านปลอดภัย",choice:[
   {t:"แขวนไว้หน้ากระจกรถทันที",fx:G2=>add(G2,"mali","bond",2),then:[{n:"mali",f:"flustered",l:"casual",t:"แขวนจริงด้วย~ …มะลิจะร้อยพวงใหม่ให้ทุกทริปเลยค่ะ"}]},
   {t:"ขอให้สอนร้อยบ้าง",fx:G2=>add(G2,"mali","bond",3),then:[{n:"nar",t:"สิบนาทีผ่านไป พวงมาลัยของผู้จัดการเบี้ยวไปข้างหนึ่ง"},{n:"mali",f:"happy",l:"casual",t:"เบี้ยวแต่น่ารักค่ะ~ มะลิขอเก็บพวงนี้ไว้เองนะ"}]}]}]},
 {id:"mali_sea",g:["mali"],r:"south",bg:"sea",s:(G,D)=>[
  {n:"nar",t:"หัวค่ำ มะลินั่งกอดเข่าอยู่ริมหาดคนเดียว ไม่ได้ยิ้มเหมือนทุกที"},
  {n:"mali",f:"sad",l:"casual",t:"ทะเลตรงนี้เหมือนหน้าบ้านที่ไชยาเลยค่ะ… พ่อชอบพามะลิมานั่งดูเรือหาปลากลับเข้าฝั่ง"},
  {n:"mali",f:"sad",l:"casual",t:"วันนี้มะลิไม่อยากยิ้มค่ะ ขอวันเดียวนะคะ… ไม่ต้องพูดอะไรก็ได้",choice:[
   {t:"นั่งลงข้าง ๆ เงียบ ๆ จนฟ้ามืด",fx:G2=>add(G2,"mali","bond",3),then:[{n:"nar",t:"คลื่นซัดเข้ามาเรื่อย ๆ จนไฟเรือดวงแรกโผล่ที่ขอบฟ้า"},{n:"mali",f:"happy",l:"casual",t:"ขอบคุณที่ไม่ถามนะคะ พรุ่งนี้มะลิจะยิ้มให้ทุกคนเหมือนเดิมค่ะ~"}]},
   {t:"\"พ่อคงได้เห็นเธอชกแล้วจากตรงไหนสักแห่ง\"",fx:G2=>add(G2,"mali","bond",2),then:[{n:"mali",f:"sad",l:"casual",t:"…มะลิอยากเชื่อแบบนั้นค่ะ ช่วยพูดอีกครั้งได้ไหมคะ ครั้งเดียว"}]}]}]},
 {id:"mali_cry",g:["mali"],ok:G=>rgB(G)>=2,bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"ทุกคนรวมตัวกันที่ห้องพลอย แต่มะลิหายไปนานผิดปกติ ผู้จัดการเจอเธอนั่งอยู่ที่บันไดหนีไฟ ตาแดง"},
  {n:"mali",f:"flustered",l:"casual",t:"อ๊ะ! ไม่ได้ร้องไห้นะคะ~ แค่… ทุกครั้งที่ค่ายชนะ มะลิอยากให้พ่อได้เห็นน่ะค่ะ"},
  {n:"mali",f:"sad",l:"casual",t:"พ่อเคยพูดว่าผู้หญิงชกมวยไม่มีอนาคต… ตอนนี้ค่ายเราได้เข็มขัดมา "+rgB(G)+" เส้นแล้วนะคะ อยากให้พ่อเห็นจัง",choice:[
   {t:"\"อนาคตของเธอเริ่มแล้ว และทุกคนในค่ายเห็นอยู่\"",fx:G2=>add(G2,"mali","bond",3),then:[{n:"mali",f:"happy",l:"casual",t:"ทุกคนในค่ายเห็นอยู่ค่ะ จริงด้วย~ กลับเข้าไปฉลองกันเถอะ"}]},
   {t:"ยื่นผ้าเช็ดหน้าให้ แล้วนั่งรอจนหายสะอื้น",fx:G2=>add(G2,"mali","bond",2),then:[{n:"mali",f:"flustered",l:"casual",t:"ผ้าเช็ดหน้าผู้จัดการ มะลิขอยืมก่อนนะคะ ซักแล้วจะคืน… อาจจะไม่คืนก็ได้~"}]}]}]},
 {id:"rin_stars",g:["rin"],bg:"night",s:(G,D)=>[
  {n:"nar",t:"ดาดฟ้าโรงแรม รินนอนหงายบนเก้าอี้ผ้าใบ สมุดดำปิดวางอยู่ข้างตัว"},
  {n:"rin",f:"surprised",l:"casual",t:"…ผู้จัดการ ฉันไม่ได้อู้นะคะ วันนี้ตั้งใจไม่จดอะไรเลย ลองดูว่าจะเป็นยังไง"},
  {n:"rin",f:"happy",l:"casual",t:`ดาวที่${D.name}เห็นชัดกว่าเชียงใหม่ประมาณ… ไม่สิ ไม่นับ คืนนี้ไม่นับ`,choice:[
   {t:"นอนลงเก้าอี้ข้าง ๆ แล้วไม่นับอะไรด้วยกัน",fx:G2=>add(G2,"rin","bond",3),then:[{n:"nar",t:"ผ่านไปยี่สิบนาที รินไม่พูดตัวเลขสักตัวเดียว"},{n:"rin",f:"flustered",l:"casual",t:"…นี่เป็นยี่สิบนาทีที่ฉันจำได้ดีที่สุดในทริปนี้ค่ะ ตัวเลขนี้ขอนับนะคะ"}]},
   {t:"ถามว่ารู้สึกยังไงที่ไม่ได้จด",fx:G2=>add(G2,"rin","bond",2),then:[{n:"rin",f:"happy",l:"casual",t:"แปลก ๆ ค่ะ เหมือนลืมใส่แว่น …แต่เห็นอะไรบางอย่างชัดขึ้น"}]}]}]},
 {id:"rin_laugh",g:["rin"],ok:G=>rgB(G)>=3,bg:"hotel_room",s:(G,D)=>[
  {n:"rin",f:"happy",l:"casual",t:"ผู้จัดการคะ ขอให้ดูสถิติชุดหนึ่งค่ะ ฉันเก็บมาตั้งแต่ทริปแรก"},
  {n:"nar",t:"หน้าสมุดดำเขียนหัวข้อว่า \"จำนวนครั้งที่ทุกคนหัวเราะในรถ\" แต่ละทริปมีขีดนับเรียงกันยาวขึ้นเรื่อย ๆ"},
  {n:"rin",f:"flustered",l:"casual",t:"ทริปแรกสิบสองครั้งค่ะ ทริปล่าสุดสี่สิบเอ็ด ฟ้าคนเดียวนับไปสิบเก้า …ไม่มีประโยชน์ทางมวยเลย แต่ฉันอยากเก็บไว้",choice:[
   {t:"\"เป็นสถิติที่ดีที่สุดในสมุดเล่มนี้\"",fx:G2=>add(G2,"rin","bond",3),then:[{n:"rin",f:"flustered",l:"casual",t:"…ฉันก็คิดแบบนั้นค่ะ แต่ไม่คิดว่าจะมีคนเห็นด้วย"}]},
   {t:"ถามว่าตัวเองหัวเราะกี่ครั้ง",fx:G2=>add(G2,"rin","bond",2),then:[{n:"rin",f:"pout",l:"casual",t:"ไม่ได้นับตัวเองค่ะ …ก็ได้ นับ เจ็ดครั้ง ห้าครั้งเพราะผู้จัดการ พอใจหรือยังคะ"}]}]}]},
 {id:"rin_dad",g:["rin"],ok:G=>rgC(G)>=1,bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"รินจ้องโทรศัพท์นิ่งอยู่นาน หน้าจอเป็นข้อความจากพ่อ"},
  {n:"rin",f:"surprised",l:"casual",t:"พ่อส่งข่าวถ้วยแชมป์ภาคมาให้ค่ะ… พ่อตามข่าวมวยด้วยเหรอ ฉันไม่เคยรู้เลย"},
  {n:"rin",f:"sad",l:"casual",t:"ท้ายข้อความเขียนว่า \"พ่อเข้าใจแล้วว่าทำไมลูกไม่กลับมาทำบริษัท\" …ผู้จัดการคะ ฉันควรตอบว่าอะไรดี",choice:[
   {t:"\"ตอบแค่ว่าขอบคุณ แล้วชวนพ่อมาดูไฟต์\"",fx:G2=>add(G2,"rin","bond",3),then:[{n:"nar",t:"รินพิมพ์ ลบ แล้วพิมพ์ใหม่สามรอบ ก่อนกดส่ง"},{n:"rin",f:"happy",l:"casual",t:"ส่งแล้วค่ะ …พ่ออ่านแล้ว พ่อกำลังพิมพ์อยู่"}]},
   {t:"\"ไม่ต้องรีบตอบ เก็บความรู้สึกนี้ไว้ก่อนก็ได้\"",fx:G2=>add(G2,"rin","bond",2),then:[{n:"rin",f:"happy",l:"casual",t:"ค่ะ ฉันจะเก็บไว้ก่อน …อ่านซ้ำอีกสักสิบรอบ"}]}]}]},
 {id:"ploy_knee",g:["ploy"],bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"เที่ยงคืน ผู้จัดการลงไปซื้อน้ำ เจอพลอยนั่งประคบน้ำแข็งที่เข่าอยู่คนเดียวหน้าตู้กดน้ำ"},
  {n:"ploy",f:"surprised",l:"casual",t:"…อย่าบอกน้อง ๆ นะ แค่ตึงนิดหน่อย ไม่ได้เป็นอะไร"},
  {n:"ploy",f:"sad",l:"casual",t:"เมื่อก่อนเข่านี้คือทุกอย่างที่พี่มี ถ้ามันไม่กลับมาก็ไม่เหลืออะไร …แต่ช่วงนี้พี่ไม่ค่อยคิดแบบนั้นแล้ว",choice:[
   {t:"ถือถุงน้ำแข็งประคบให้แทน",fx:G2=>add(G2,"ploy","bond",3),then:[{n:"ploy",f:"flustered",l:"casual",t:"…ไม่ต้องก็ได้ พี่ทำเองได้ …ก็ได้ ห้านาที"}]},
   {t:"\"ตอนนี้เธอมีมากกว่าเข่าแล้ว\"",fx:G2=>add(G2,"ploy","bond",2),then:[{n:"ploy",f:"happy",l:"casual",t:"มีน้อง ๆ ที่เสียงดังทั้งคืน มีผู้จัดการที่ชอบลงมาซื้อน้ำเที่ยงคืน …ใช่ มีมากกว่าเข่าแล้ว"}]}]}]},
 {id:"ploy_tea",g:["ploy"],r:"isan",bg:"night_isan",s:(G,D)=>[
  {n:"nar",t:"พลอยเปิดกระติกชาที่แม่ฝากมาจากโคราช รินชาอู่หลงใส่แก้วกระดาษเรียงแถวบนโต๊ะ"},
  {n:"ploy",f:"happy",l:"casual",t:"แม่ชงให้ค่ะ… แม่ชงฝากมาให้ทุกคน บอกว่าดื่มก่อนนอนจะหลับสบาย"},
  {n:"ploy",f:"sad",l:"casual",t:"แม่เลิกมาดูพี่ชกตั้งแต่ปีที่สอง ใจไม่ไหว …แต่ชงชาฝากมาทุกครั้งที่รู้ว่าพี่ขึ้นอีสาน",choice:[
   {t:"ดื่มชาจนหมดแก้วแล้วขอแก้วที่สอง",fx:G2=>add(G2,"ploy","bond",2),then:[{n:"ploy",f:"happy",l:"casual",t:"เดี๋ยวพี่จะบอกแม่ว่ามีคนขอแก้วที่สอง แม่ต้องดีใจกว่าพี่ชนะอีก"}]},
   {t:"\"วันหนึ่งพาแม่มาดูไฟต์ที่ไม่น่ากลัวสักไฟต์\"",fx:G2=>add(G2,"ploy","bond",3),then:[{n:"ploy",f:"flustered",l:"casual",t:"…ไฟต์ที่ไม่น่ากลัว มีด้วยเหรอ ถ้ามี พี่อยากให้แม่นั่งข้างผู้จัดการ"}]}]}]},
 {id:"ploy_carry",g:["ploy","fah"],bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"ดูหนังในห้องรวมได้ครึ่งเรื่อง ฟ้าหลับคาไหล่พลอยไปแล้ว ขนมยังคามือ"},
  {n:"ploy",f:"happy",l:"casual",t:"ชู่… อุ้มไปส่งห้องเองดีกว่า ปลุกตอนนี้จะโวยวายทั้งชั้น"},
  {n:"nar",t:"พลอยอุ้มฟ้าเดินไปตามทางเดิน ฟ้าละเมอเบา ๆ"},
  {n:"fah",f:"flustered",l:"casual",t:"…พี่พลอย… ฟ้าไม่ได้หลับนะ… แค่พักตา…"},
  {n:"ploy",f:"happy",l:"casual",t:"จ้ะ ๆ ไม่ได้หลับ …ผู้จัดการ เปิดประตูให้หน่อย เดี๋ยวพี่ห่มผ้าให้แล้วตามไป",choice:[
   {t:"เปิดประตูแล้วถือขนมที่หล่นตามไปให้",fx:G2=>{add(G2,"ploy","bond",2);add(G2,"fah","bond",2);},then:[{n:"nar",t:"เช้ามา ฟ้ายืนยันกับทุกคนว่าเดินกลับห้องเอง"}]},
   {t:"ถ่ายรูปไว้เป็นหลักฐาน",fx:G2=>{add(G2,"ploy","bond",1);add(G2,"fah","bond",2);},then:[{n:"nar",t:"เช้ามา ฟ้าเห็นรูปแล้วไล่ผู้จัดการรอบลานจอดรถ"},{n:"fah",f:"pout",l:"casual",t:"ลบเดี๋ยวนี้นะนาย!! …ส่งให้ฟ้าก่อนแล้วค่อยลบ!"}]}]}]},
 {id:"fah_storm",g:["fah"],bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:`ตีสอง พายุเข้า${D.name} ฟ้าผ่าดังสนั่นจนกระจกสั่น แล้วไฟดับทั้งโรงแรม`},
  {n:"nar",t:"เสียงเคาะประตูห้องฟ้า ทีละคน กะทิ มะลิ ริน พลอย ถือหมอนกันมาคนละใบ"},
  {n:"fah",f:"flustered",l:"casual",t:"มาทำอะไรกันหมดเนี่ย! …กลัวฟ้าร้องกันเหรอ งั้นก็ได้ นอนห้องฟ้าก็ได้ ฟ้าจะเฝ้าให้"},
  {n:"nar",t:"ไม่มีใครพูดว่ารู้ว่าฟ้ากลัวฟ้าร้องมาตั้งแต่เด็ก ทุกคนแค่นอนเบียดกันบนเตียงสองเตียงจนพายุผ่านไป"},
  {n:"fah",f:"flustered",l:"casual",t:"…นาย ยืนอยู่หน้าประตูทำไม เข้ามาสิ ไม่ได้ชวนนะ แค่ไฟดับ ทางเดินมืด",choice:[
   {t:"นั่งพิงประตูอยู่ในห้องจนเช้า",fx:G2=>add(G2,"fah","bond",3),then:[{n:"fah",f:"flustered",l:"casual",t:"…ขอบใจ ครั้งเดียวนะ ห้ามเล่าให้ใครฟัง"}]},
   {t:"เล่าเรื่องผีให้ทุกคนฟัง",fx:G2=>add(G2,"fah","bond",1),then:[{n:"fah",f:"angry",l:"casual",t:"นายยยย!! …เล่าต่อ ฟ้าไม่ได้กลัว ฟ้าแค่จับแขนนายไว้เฉย ๆ"}]}]}]},
 {id:"fah_laundry",g:["fah"],ok:G=>rgB(G)>=1,bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"เช้ามา ชุดซ้อมของทุกคนพับเรียบวางอยู่หน้าประตูห้อง หอมกลิ่นน้ำยาปรับผ้านุ่ม"},
  {n:"mali",f:"surprised",l:"casual",t:"ใครซักให้คะเนี่ย~ มะลิไม่ได้ทำนะ"},
  {n:"fah",f:"pout",l:"casual",t:"ไม่ใช่ฟ้า! ฟ้าตื่นสาย นอนอยู่ทั้งคืน!"},
  {n:"nar",t:"ปลายนิ้วของฟ้ายังย่นจากน้ำ ใบเสร็จเครื่องซักผ้าหยอดเหรียญโผล่อยู่ในกระเป๋าแจ็กเก็ตเสือ",choice:[
   {t:"แกล้งเชื่อ แล้วขอบคุณคนที่ซักให้ลอย ๆ",fx:G2=>add(G2,"fah","bond",3),then:[{n:"fah",f:"flustered",l:"casual",t:"…คนที่ซักคงดีใจมั้ง ไม่รู้สิ ฟ้าไม่ได้ซักนะ!"}]},
   {t:"หยิบใบเสร็จขึ้นมาโชว์",fx:G2=>add(G2,"fah","bond",1),then:[{n:"fah",f:"angry",l:"casual",t:"เอาคืนมา!! …ก็ได้ ฟ้าซักเอง ยายสอนว่าอยู่บ้านใครต้องช่วยกัน พอใจยัง!"}]}]}]},
 {id:"fah_style",g:["fah"],ok:G=>rgB(G)>=4,bg:"night",s:(G,D)=>[
  {n:"nar",t:"กลางวันในรถ ทุกคนคุยกันเรื่องมวยบ้านเกิด กะทิกับท่าเสา มะลิกับไชยา พลอยกับโคราช รินกับลพบุรี คืนนั้นฟ้าเงียบผิดปกติ"},
  {n:"fah",f:"pout",l:"casual",t:"ทุกคนมีสายมวยบ้านเกิดกันหมด ฟ้าไม่มี ฟ้าชกจากเวทีจริงล้วน ๆ …ไม่ได้น้อยใจนะ แค่พูดเฉย ๆ"},
  {n:"fah",f:"sad",l:"casual",t:"ฟ้าเป็นมวยสายไหนกันแน่ นาย",choice:[
   {t:"\"สายค่ายศิริชัย เธอเป็นคนแรกของสายนี้\"",fx:G2=>add(G2,"fah","bond",3),then:[{n:"fah",f:"flustered",l:"casual",t:"…คนแรกของสาย ฟังดูเท่ดีนะ ฟ้าเอาชื่อนี้แหละ ห้ามเปลี่ยน"}]},
   {t:"\"สายที่ไม่ต้องมีใครเหมือน\"",fx:G2=>add(G2,"fah","bond",2),then:[{n:"fah",f:"happy",l:"casual",t:"ไม่ต้องมีใครเหมือน… ใช่ ฟ้าไม่เหมือนใครอยู่แล้ว! พูดถูกครั้งหนึ่งนะนาย"}]}]}]},
 {id:"duo_kati_mali",g:["kati","mali"],bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:`กะทิกับมะลิแอบลงไปซื้อของกินที่ร้านสะดวกซื้อตอนห้าทุ่ม กลับมาพร้อมถุงใหญ่สองถุง`},
  {n:"kati",f:"happy",l:"casual",t:"ผู้จัดการ! ห้ามบอกครูแดงนะคะ มีส่วนของผู้จัดการด้วย"},
  {n:"mali",f:"happy",l:"casual",t:`ของฝากประจำ${D.name}แบบที่ร้านสะดวกซื้อเท่านั้นที่มีค่ะ~ มะลิเลือกเอง`},
  {n:"nar",t:"ห้านาทีต่อมา ห้องเต็มไปด้วยเสียงหัวเราะกับเศษขนม ประตูห้องข้าง ๆ เคาะเตือนสองครั้ง",choice:[
   {t:"นั่งกินด้วยกันจนหมดถุง",fx:G2=>{add(G2,"kati","bond",2);add(G2,"mali","bond",2);},then:[{n:"kati",f:"happy",l:"casual",t:"นี่แหละค่ะรสชาติของการเดินทาง!"}]},
   {t:"แกล้งทำเสียงครูแดงหน้าประตู",fx:G2=>{add(G2,"kati","bond",1);add(G2,"mali","bond",1);},then:[{n:"nar",t:"กะทิกับมะลิมุดเข้าผ้าห่มพร้อมกัน ถุงขนมหายไปใต้เตียงในหนึ่งวินาที"},{n:"mali",f:"pout",l:"casual",t:"ผู้จัดการใจร้ายค่ะ~!"}]}]}]},
 {id:"duo_rin_ploy",g:["rin","ploy"],ok:G=>rgB(G)>=2,bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"ห้องรินยังเปิดไฟ รินกับพลอยนั่งดูเทปไฟต์คืนนี้ด้วยกันบนแล็ปท็อป"},
  {n:"ploy",f:"happy",l:"casual",t:"ตอนอยู่พยัคฆ์ทอง เราก็นั่งดูเทปแบบนี้ทุกคืน จำได้ไหม"},
  {n:"rin",f:"sad",l:"casual",t:"จำได้ค่ะ …คืนที่ฉันลาออกโดยไม่บอกลาพี่ ฉันยังไม่เคยเล่าเลยว่าคืนนั้นเกิดอะไร"},
  {n:"ploy",f:"happy",l:"casual",t:"ไม่ต้องเล่าก็ได้ เธอคิดถูกที่ออกมา พี่แค่ออกมาช้ากว่าเธอหน่อย …เอ้า เล่นต่อ ยกสองตรงนี้พี่การ์ดตกใช่ไหม",choice:[
   {t:"ยกเก้าอี้มานั่งดูเทปด้วย",fx:G2=>{add(G2,"rin","bond",2);add(G2,"ploy","bond",2);},then:[{n:"rin",f:"happy",l:"casual",t:"สามคนดูดีกว่าสองคนค่ะ ตามสถิติ …ฉันเพิ่งตั้งสถิตินี้เมื่อกี้"}]},
   {t:"ปิดประตูให้เงียบ ๆ ปล่อยให้สองคนคุยกัน",fx:G2=>{add(G2,"rin","bond",1);add(G2,"ploy","bond",1);},then:[{n:"nar",t:"เสียงหัวเราะของสองคนดังลอดประตูออกมาเป็นระยะจนดึก"}]}]}]},
 {id:"duo_fah_kati",g:["fah","kati"],bg:"night",s:(G,D)=>[
  {n:"fah",f:"happy",l:"casual",t:"กะทิ! แข่งวิ่งไปร้านสะดวกซื้อหัวมุม ใครแพ้เลี้ยงไอติม!"},
  {n:"kati",f:"happy",l:"casual",t:"รับค่ะ! ผู้จัดการเป็นกรรมการนะคะ!"},
  {n:"nar",t:"สองคนออกตัวพร้อมกัน ฟ้าแซงตอนโค้งสุดท้าย กะทิกระโดดแตะประตูร้านก่อนครึ่งก้าว"},
  {n:"fah",f:"pout",l:"casual",t:"ไม่นับ! กะทิกระโดด! นาย ตัดสินใหม่!",choice:[
   {t:"ให้กะทิชนะ",fx:G2=>{add(G2,"kati","bond",2);add(G2,"fah","bond",1);},then:[{n:"fah",f:"pout",l:"casual",t:"ก็ได้ ฟ้าเลี้ยง แต่ฟ้าเลือกรสเอง!"},{n:"kati",f:"happy",l:"casual",t:"ไอติมที่ชนะมาอร่อยกว่าทุกแท่งเลยค่ะ!"}]},
   {t:"ตัดสินว่าเสมอ แล้วเลี้ยงเองทั้งคู่",fx:G2=>{add(G2,"kati","bond",2);add(G2,"fah","bond",2);},then:[{n:"fah",f:"flustered",l:"casual",t:"…เสมอก็ได้ ครั้งหน้าฟ้าชนะขาด! ไอติมนายก็อร่อยดีนะ"}]}]}]}];
function rgWarmPick(G,T){const R=G.region,D=ROAD_DEST[T.dest];if(!R||!D)return null;const seen=R.warm=R.warm||{},P=T.party||[];
  const here=id=>P.includes(id)&&G.F[id]&&G.F[id].camp==="player";
  const L=RG_WARM.filter(w=>!seen[w.id]&&w.g.every(here)&&(!w.r||w.r===D.r)&&(!w.d||w.d.includes(T.dest))&&(!w.ok||w.ok(G)));if(!L.length)return null;
  const tied=L.filter(w=>w.d||w.tie);if(tied.length)return tied[0]; /* a trip-tied moment comes first */
  const w=L[Math.floor(Math.random()*L.length)];return w;}
/* v1.91.422: a moment tied to this trip's province plays whatever the dice say */
function rgWarmTied(G,T){const w=rgWarmPick(G,T);return w&&(w.d||w.tie)?w:null;}
function rgMsQ(G,q){const R=G.region;R.ms=R.ms||{};if(R.ms[q.k])return;R.ms[q.k]=1;(R.msQ=R.msQ||[]).push(q);}
const REGION={
  /* end of week (after the weekly events): the gala the week after the invitation, the contract beat the week after the first cup */
  weekScene(G,done){const R=G.region;if(!R){done();return;}rgApply(G);rgAllySync(G);const now=gameWeek(G);if(lbWeek(G,done))return;
    /* v1.91.122 (Man): the five celebrate the camp's milestones back home, one a week */
    if(R.msQ&&R.msQ.length){const q=R.msQ.shift(),S=rgMsSteps(G,q);if(S){playScene(S,()=>{save();done();},{bg:RG_MSL[q.k].bg,look:"casual"});return;}}
    /* v1.91.194 (playtest): the opening gala comes before every other regional scene, and no trip leaves before it */
    /* v1.91.201 (Man): the travel button waits until the opening gala has actually been watched; a gala cut short plays again next week */
    if(!R.gala||R.galaDone===0){if(R.galaAbs==null)R.galaAbs=now+1;if(now>=R.galaAbs){R.gala=1;R.galaDone=0;AU.startMusic&&AU.startMusic("hub");playScene(rgGala(G),()=>{R.galaDone=1;save();done();},{bg:"gala",look:"casual"});return;}}
    if(rgKritDue(G)){playScene(rgKritSteps(G),()=>{save();done();},{bg:"camp_day",look:"casual"});return;}
    if(rgClipDue(G)){playScene(rgClipSteps(G),()=>{save();done();},{bg:"camp_day",look:"casual"});return;}
    if(typeof rgRinOfferDue==="function"&&rgRinOfferDue(G)){playScene(rgRinOfferSteps(G),()=>{save();done();},{bg:"camp_day",look:"casual"});return;} /* v1.91.279 (Man): Krerk wants Rin */ /* v1.91.274: the full interview, if the backstage night never came */
    {const hs=rgRelDue(G);if(hs){playScene(hs.steps,()=>{save();done();},{bg:"camp",look:"casual"});return;}}
    /* v1.91.26 (Man): Kru Daeng reminds you to watch tape and train the counter before each regional title bout — no new buttons */
    for(const r of RG_ORDER){const c=R.champ[r],x=c&&c.next;if(!c||c.state!=="series"||!x||x.warned)continue;const left=x.abs-now;if(left<1||left>2)continue;
      const me=G.F[c.fid],cf=G.F[this.champId[r]];if(!me||!cf)continue;const tape=G.scoutAbs&&G.scoutAbs[cf.id]!=null&&now-G.scoutAbs[cf.id]<=8,ok=tape&&me.plan&&me.plan.preset===counterPreset(cf);x.warned=1;if(ok)continue;
      playScene([{n:"coach",t:`นัดชิงแชมป์ภาคอีก ${left} สัปดาห์ข้างหน้า: ${me.name} ปะทะ ${RG[r].champ} นัดที่ ${x.n||1}`},
        {n:"coach",t:(x.n||1)>1?`แชมป์ภาคไม่ชกแบบเดิมสองนัดหรอก ${tape?"เทปที่ดูไว้ยังใช้ได้ แต่ต้องซ้อมให้ตรงกับที่เห็น":"ไปดูเทปนัดล่าสุดของเขาก่อน"} แล้วซ้อมแก้ทางให้ตรง สัปดาห์ชกค่อยเปลี่ยนเป็นเตรียมไฟต์`
          :`แชมป์ภาคไม่ใช่คู่ชกงานวัด ${tape?"เทปก็ดูแล้ว":"ดูเทปเขาก่อน"} แล้วซ้อมแก้ทางให้ตรงกับที่เห็น สัปดาห์ชกค่อยเปลี่ยนเป็นเตรียมไฟต์ ซ้อมมาแบบนี้ ขึ้นเวทีไปจะได้เปรียบตั้งแต่ยกแรก`}],()=>{save();done();},{bg:"camp",look:"casual"});return;}
    /* v1.91.28 round 12: a champion moves in · a camp girl notices a two-timing champion romance · a champion confesses */
    if(R.joinPend&&now>=R.joinPend.abs){const cid=R.joinPend.cid;delete R.joinPend;const S=this.joinSteps(G,cid),k=S.findIndex(x=>x.t==="สัปดาห์นี้ ค่ายศิริชัยมีสมาชิกใหม่");this.joinApply(G,cid);
      const B={baibua:"temple",tabtim:"night",alicia:"camp_hanuman",chaba:"sea"};playScene(S.slice(0,k),()=>playScene(S.slice(k),()=>{save();done();},{bg:"camp",look:"casual"}),{bg:B[cid]||"camp",look:"casual"});return;}
    if(R.twoQ&&now>=R.twoQ.abs){const q=R.twoQ;delete R.twoQ;const g=G.F[q.id];if(g&&g.camp==="player"&&!isAway(G,q.id)&&this.isLovC(G,q.cid)&&RG_TWO[q.id]&&(isPartner(G,q.id)||this.isLovC(G,q.id))){add(G,q.id,"bond",-8);
      playScene([{n:q.id,f:"sad",l:"casual",t:RG_TWO[q.id]},{n:"nar",t:`${g.name}รู้เรื่องของคุณกับ${G.F[q.cid].name}แล้ว`}],()=>{save();done();},{bg:"camp",look:"casual"});return;}}
    {const cid=this.confDue(G);if(cid){playScene(this.confSteps(G,cid),()=>{save();done();},{bg:"camp_night",look:"casual"});return;}}
    /* v1.91.176 (Man): Kru Daeng warns when the camp is short of the five the Naka night needs */
    if(R.final&&!R.final.won&&!R.final.warn5&&this.finalPool(G).length<NL_ORDER.length){R.final.warn5=1;playScene(rgWarn5(G,this.finalPool(G).length,true),()=>{save();done();},{bg:"camp",look:"casual"});return;}
    if(R.endWarn&&!R.final&&!R.warn5e&&roster(G).length<NL_ORDER.length){R.warn5e=1;playScene(rgWarn5(G,roster(G).length,false),()=>{save();done();},{bg:"camp",look:"casual"});return;}
    const r=(R.cups||[])[0],c=r&&R.champ[r];
    if(r&&!R.c1&&c&&now>=(c.wonAbs||0)+1){R.c1="seen";playScene(rgCup1(G,r),()=>{save();done();},{bg:"camp",look:"casual"});return;}
    {const r2=(R.cups||[])[1],c2=r2&&R.champ[r2];if(r2&&!R.c2&&c2&&now>=(c2.wonAbs||0)+1){R.c2="later";playScene(rgCup2(G),()=>{save();done();},{bg:"camp",look:"casual"});return;}}
    {const r3=(R.cups||[])[2],c3=r3&&R.champ[r3];if(r3&&!R.c3&&c3&&now>=(c3.wonAbs||0)+1){R.c3="seen";playScene(rgCup3(G),()=>{save();done();},{bg:"camp",look:"casual"});return;}}
    {const F=R.final;if(F&&F.won&&!G.tigerRev&&now>=(F.wonAbs||0)+1){G.tigerRev=1;playScene(rgTiger(G),()=>{save();done();},{bg:"camp",look:"casual"});return;}}
    /* v1.91.47 (playtest): a camp that reaches the closing ceremony on the time limit with only one or two cups still gets Krerk's dinner and Pailin's tablet first — the ceremony and the reveal lean on them */
    if(this.closeDue(G)&&!R.c2){R.c2="later";playScene(rgCup2(G),()=>{save();done();},{bg:"camp",look:"casual"});return;}
    if(this.closeDue(G)&&!R.c3){R.c3="seen";playScene(rgCup3(G),()=>{save();done();},{bg:"camp",look:"casual"});return;}
    if(this.closeDue(G)){this.openFinal(G);this.playClose(()=>{this.blackCard(G);save();done();});return;} /* v1.91.20 round 11 */
    done();},
  /* ---------- state helpers ---------- */
  base(G){return ((G.season||1)-1)*52;},
  beltCount(G,r){const b=(G.region.belts||{})[r]||{};return RG[r].prov.filter(p=>b[p]).length;},
  beltTotal(G){return RG_ORDER.reduce((s,r)=>s+this.beltCount(G,r),0);},
  /* the first week the whole camp is free to travel: after the rest week, nobody else booked, not past week 50 */
  tripWeek(G){const R=G.region,from=Math.max(G.week,/* v1.90.17 (Man): a trip can go this very week, so one every week */ (R.nextTripAbs||0)-this.base(G));
    for(let w=from;w<=RG_LAST_WK;w++){if(!G.bookings.some(b=>b.week===w&&G.F[b.a]&&G.F[b.a].camp==="player")&&!this.nearSeries(G,this.base(G)+w))return w;}return null;},
  /* a championship bout is booked within a week of this one (the camp needs its rest week either side) */
  nearSeries(G,abs,skip){return RG_ORDER.some(r=>{const c=G.region.champ[r];return r!==skip&&c&&c.next&&c.next.abs===abs;});},
  riders(G,wk){return roster(G).filter(f=>!f.injury&&!G.bookings.some(b=>b.week===wk&&(b.a===f.id||b.b===f.id)));},

  /* ---------- booking a belt trip ---------- */
  makeOpp(G,dest,me,abs){const r=ROAD_DEST[dest].r,id=`rg_${dest}_${abs}`;if(G.F[id]){G.F[id].rgSty=G.F[id].rgSty||rgBeltSty(r,id);return id;}
    /* a little under your fighter at the first belt, a little over by the sixteenth; the regional style (tilt) is part of that budget, not on top of it */
    const n=this.beltTotal(G),target=RG_LADDER.belt(n),rng=mulberry32((G.seed||1)+stableHash(id)),tilt=RG[r].tilt;
    const f=baseFighter(id,mkNPC(id,this.oppName(G,dest),"X",Math.min(19,Math.round(target-1)),rng,RG_ORDER.indexOf(r)+2)),base={...f.a};
    const setT=T=>{f.a={...base};f.vet=0;for(const [k,v] of Object.entries(tilt))f.a[k]=Math.min(20,f.a[k]+v);liftOpponent(f,T,20);
      for(let i=0;i<80&&ovr(f.a)>T+.05;i++)for(const k in f.a)if(!(k in tilt))f.a[k]=Math.max(1,f.a[k]-.15);};
    f.rg=dest;rgDress(f);f.lvl=RG_LV.belt(n);f.fixLv=1;/* v1.91.290 (Man): fixed levels — province champions Lv.29–37 */f.fatigue=0;f.morale=70;setT(RG_FIX.belt(n)+rgEdB(G,"eb")+rgTierT(G));f.rgT=+(RG_FIX.belt(n)+rgEdB(G,"eb")+rgTierT(G)).toFixed(2);f.rgTier=rgTierK(G);f.camp="quest";f.div="X";f.rg=dest;f.rgSty=rgBeltSty(r,id);rgDress(f);f.sprite="rgp_"+dest;/* v1.89.14: high-level sheet dyed in the province colour */f.color=RG[r].col;f.lvl=RG_LV.belt(n);f.fixLv=1;/* v1.91.290 (Man): fixed levels — province champions Lv.29–37 */f.fatigue=0;f.morale=70;
    G.F[id]=f;syncFighterAges(G);return id;},
  purse(G){const n=this.beltTotal(G),w=Math.round((10000+n*800)*(1+Math.min(G.rep,50)/100)*rgTierPay(G)/100)*100;return {win:w,lose:Math.round(w*.4/100)*100};},
  book(G,dest,fid,now){const R=G.region,D=ROAD_DEST[dest],me=G.F[fid];if(!R||!D||!me)return {ok:false,why:"ข้อมูลไม่ครบ"};
    if(R.trip)return {ok:false,why:"มีทริปที่นัดไว้แล้ว"};const local=!!(R.belts[D.r]||{})[dest];
    const wk=this.tripWeek(G);if(!wk)return {ok:false,why:"ปีนี้ไม่มีสัปดาห์ว่างให้เดินทางแล้ว"};if(now&&wk!==G.week)return {ok:false,why:`สัปดาห์นี้ยังออกเดินทางไม่ได้ · ไปได้สัปดาห์ ${wk}`};
    if(!this.riders(G,wk).some(f=>f.id===fid))return {ok:false,why:`${me.name}ไม่พร้อมเดินทาง`};
    const abs=this.base(G)+wk,P=roadPlan(G,dest,null,abs);if(G.cash<P.total)return {ok:false,why:"เงินไม่พอค่าเดินทาง"};
    const opp=local?this.localOpp(G,dest,me,abs,1):this.makeOpp(G,dest,me,abs),pay=local?this.localPurse(G,1):this.purse(G),bid=`rg${abs}_${dest}`;
    G.bookings.push({id:bid,a:fid,b:opp,week:wk,tier:"region",rounds:3,win:pay.win,lose:pay.lose,region:local?{r:D.r,dest,local:1,lr:1}:{r:D.r,dest},bg:dest==="chanthaburi"?"bg_region_east.webp":`bg_ring_${dest}.webp`});
    G.cash-=P.total;G.offers=(G.offers||[]).filter(o=>o.week!==wk);
    R.trip={abs,season:G.season||1,wk,dest,fid,opp,bid,cost:P.total,car:P.car,fat:P.fat,quick:this.canQuick(G,dest)&&!!R.quickPref,party:this.party(G,fid),noCoach:roadCoachAvail(G)&&!roadCoachIn(G),local:local?1:0};UI.rgNoCoach=false;
    G.log=G.log||[];G.log.push(`วางแผนเดินทางไป${D.name} สัปดาห์ ${wk} · ค่าเดินทาง ${fmt(P.total)}`);return {ok:true,wk,cost:P.total};},
  /* v1.91.76 (Man): the travelling party — the fighter always, then whoever the player picked, capped by the vehicle's seats */
  pairDue(G,dest){const R=G.region,D=ROAD_DEST[dest];if(!R||!D)return null;const tx=R.tx||{},dfr=R.txDefer||{};
    const ds=[dest,...Object.keys(dfr).filter(d=>dfr[d]&&ROAD_DEST[d]&&ROAD_DEST[d].r===D.r)];for(const d of ds)if(RG_PAIR[d]&&RG_TRIPX[d]&&!tx[d]&&rgIn(G,RG_PAIR[d]))return RG_PAIR[d];return null;},
  party(G,fid){const max=roadSeats(G),pick=(UI.rgParty||[]).filter(id=>id!==fid&&G.F[id]&&G.F[id].camp==="player");return [fid,...pick].slice(0,Math.max(max,1));},
  cancel(G){const R=G.region,T=R&&R.trip;if(!T)return false;G.bookings=G.bookings.filter(b=>b.id!==T.bid);G.cash+=T.cost;
    (R.gc=R.gc||[]).push(T.opp);R.trip=null;return true;},

  /* ---------- results + weekly upkeep ---------- */
  flush(G){const R=G.region;if(R)rgApply(G);if(R&&R.joined)this.joinSkills(G);if(R)this.bondSync(G);if(!R||!R.pend||!R.pend.length)return;const done=R.pend.splice(0);
    for(const p of done){const rg=p.region||{},r=rg.r,dest=rg.dest,D=ROAD_DEST[dest];if(rg.nlfinal){if(R.final){R.final.cur=R.final.cur||{};R.final.cur[rg.nlfinal]=p.res||"L";}continue;}if(rg.nlleg){this.legResult(G,rg.nlleg,p);continue;}if(rg.side)continue;if(!D||!RG[r])continue;
      if(rg.series){this.lbAdd(G,p.a,"rc:"+r,p.res,p.stop);this.seriesResult(G,r,p);continue;}
      if(rg.local){const T=R.trip,abs=T&&T.abs!=null?T.abs:gameWeek(G);R.trip=null;R.nextTripAbs=Math.max(R.nextTripAbs||0,abs+RG_TRIP_GAP);(R.gc=R.gc||[]).push(p.b);continue;} /* v1.91.93: the local ring pays a purse, no belt */
      this.lbAdd(G,p.a,"pc:"+dest,p.res,p.stop);
      rgTouch(G,RG_CID[r]);const T=R.trip,abs=T&&T.bid===p.bid?T.abs:gameWeek(G);
      if(p.res==="W"){R.belts[r]=R.belts[r]||{};R.belts[r][dest]=1;if(rgTierOn()){const of=G.F[p.b],tk=(of&&of.rgTier)||rgTierK(G),TD=RG_TIER[tk];if(TD.dust){G.dust=(G.dust||0)+TD.dust;G.log=G.log||[];G.log.push(`✦ ศึกระดับ${TD.n} · เศษดาว +${TD.dust}`);}if(tk==="hard")(R.hardB=R.hardB||{})[dest]=1;}G.log=G.log||[];G.log.push(`${G.F[p.a]?G.F[p.a].name:""}คว้าเข็มขัดจังหวัด${D.name}!`);if(G.F[p.a])recordHonor(G,"rgbelt",p.a,G.F[p.a].div,G.week,dest,G.F[p.b]?G.F[p.b].name:this.oppName(G,dest),p.b);rgMsQ(G,{k:"belt1",id:p.a,dest}); /* v1.91.14 (Man): a province belt gets the same ceremony as the main game */
        if(this.beltCount(G,r)===4&&R.champ[r].state==="locked"){rgMsQ(G,{k:"ticket",r});R.champ[r].state="letter";this.champFighter(G,r);
          rgOrg(G,r,`${RG_TITLE[r]}: ครบสี่เข็มขัดแล้ว`,`เรียน ผู้จัดการค่ายศิริชัย\n\nค่ายของท่านครบสี่เข็มขัดของ${RG[r].name}แล้ว ${RG[r].champ} แชมป์${RG[r].name} ขอท้าชิงแชมป์ภาค ชนะ 2 ใน 3 นัด ผู้จัดออกค่าเดินทาง\n\nเลือกนักมวยได้ที่หน้าไฟต์ › ศึกชิงเจ้าสี่ภาค`+((t=>t?`\n\n(${t})`:"")(this.tipText(G,r))));rgSay(G,r,`${RG_TITLE[r]}: ครบสี่เข็มขัดแล้ว`,RG_CH[r].letter);}}
      R.trip=null;R.nextTripAbs=Math.max(R.nextTripAbs||0,abs+RG_TRIP_GAP);(R.gc=R.gc||[]).push(p.b);}},
  /* weekly: post-cup letters and champion chats */
  letters(G){const R=G.region,now=gameWeek(G);R.postDone=R.postDone||{};
    for(const r of RG_ORDER){if(R.post&&R.post[r]!=null&&now>=R.post[r]&&!R.postDone[r]&&RG_POST[r]){R.postDone[r]=1;rgSay(G,r,`จดหมายจาก${RG[r].champ}`,typeof RG_POST[r]==="function"?RG_POST[r](G):RG_POST[r]);}
      const cid=RG_CID0[r],c=R.champ[r]||{},open=RG_CHAT[cid]&&G.F[cid]&&((R.joined&&R.joined[cid])||c.visit==="done"||c.state==="won"||rgEd(G)>=2);G.chatIn=G.chatIn||{};
      if(open&&!G.chatIn[cid]&&now-((G.chatLastAbs||{})[cid]??-999)>=2&&mulberry32((G.seed||1)+now*31+cid.length)()<.45)G.chatIn[cid]=G.week;}},
  fade(G){const R=G.region,now=gameWeek(G),m=R.meet||{};R.meetT=R.meetT||{};R.miss=R.miss||{};
    for(const r of RG_ORDER){const cid=RG_CID0[r];if(!(m[cid]>0))continue;if(R.meetT[cid]==null){R.meetT[cid]=now;continue;}if(R.joined&&R.joined[cid])continue;
      const gap=now-R.meetT[cid];
      if(gap>=3&&!R.miss[cid]){R.miss[cid]=1;rgSay(G,r,`จดหมายจาก${RG[r].champ}`,RG_MISS[r]);}
      if(gap>=4){const pk=(R.meetPk||{})[cid]||m[cid],fl=RG_FLOOR.find(t=>pk>=t)||0;if(m[cid]>fl)m[cid]=Math.max(fl,Math.round((m[cid]-.25)*100)/100);}}},
  weekly(G){const R=G.region;rgApply(G);this.lbWeek(G);this.flush(G);this.legendMail(G);this.seriesWeekly(G);this.fade(G);this.letters(G);this.finalWeekly(G);this.joinWeekly(G);this.joinPerks(G);this.loopWeekly(G);const T=R.trip;
    /* a trip whose bout vanished (the week went by, the booking was dropped) is let go */
    if(T&&gameWeek(G)>T.abs&&!G.bookings.some(b=>b.id===T.bid)){(R.gc=R.gc||[]).push(T.opp);R.trip=null;R.nextTripAbs=Math.max(R.nextTripAbs||0,T.abs+RG_TRIP_GAP);}
    const keep=new Set(G.bookings.map(b=>b.b));R.gc=(R.gc||[]).filter(id=>{if(keep.has(id))return true;if(G.F[id]&&(G.F[id].rg||G.F[id].rgLocal))delete G.F[id];return false;});},

  /* ---------- the trip week: drive → bout → hotel → home (round 2) ---------- */
  champId:{north:"baibua",isan:"tabtim",central:"alicia",south:"chaba"},
  hotelBg:{north:"night_north",isan:"night_isan",central:"night_central",south:"night_south"},
  /* v1.91.93 (Man): the local ring — a one-night knockout of up to three local fighters (random names, generic sprites), each a little better, purse per win, a small honour for the night's champion */
  localOpp(G,dest,me,abs,k){const id=`rgl_${dest}_${abs}_${k}`;if(G.F[id])return id;const rng=mulberry32((G.seed||1)+stableHash(id)),T=21.0+.45*(k-1);
    const nm=rgNm({f:Math.floor(rng()*997),k:Math.floor(rng()*97),p:Math.floor(rng()*3)},dest);
    const f=baseFighter(id,mkNPC(id,nm,"X",Math.min(18,Math.round(T-2)),rng,Math.floor(rng()*9)));liftOpponent(f,T,20);
    f.camp="quest";f.div="X";f.rgLocal=1;f.lvl=Math.max(1,(me.lvl||1)-2+k);f.fatigue=0;f.morale=70;G.F[id]=f;syncFighterAges(G);return id;},
  localPurse(G,k){const w=Math.round(2500*k*(1+Math.min(G.rep||0,50)/100)/100)*100;return {win:w,lose:500};},
  localRun(b,T,cb){const D=ROAD_DEST[T.dest],k=(b.region&&b.region.lr)||1,RND=["รอบแรก","รอบรองชนะเลิศ","รอบชิงชนะเลิศ"];
    openFight(b,()=>{const R=G.region,L=R.lastRes,res=L&&L.bid===b.id?L.res:null,me=G.F[b.a],bg=b.bg?b.bg.replace(/\.webp$/,"").replace(/^bg_/,""):"camp";
      if(res==="W"&&k<3&&me&&!(me.injury>0)){const opp=this.localOpp(G,T.dest,me,T.abs,k+1),pay=this.localPurse(G,k+1),b2={...b,id:`${b.id}_r${k+1}`,b:opp,win:pay.win,lose:pay.lose,region:{...b.region,lr:k+1}};G.bookings.push(b2);save();
        playScene([{n:"nar",t:`ชนะ${RND[k-1]}! โฆษกเวที${D.name}ประกาศชื่อ${me.name}เข้า${RND[k]}`},{n:"nar",t:`พักสิบห้านาที คู่ต่อไป ${G.F[opp].name} ${k===1?"ชนะรอบแรกมาเหมือนกัน":"เต็งหนึ่งของเวทีคืนนี้"} · รางวัลรอบนี้ ${fmt(pay.win)}`}],()=>this.localRun(b2,T,cb),{bg,look:"fight"});return;}
      const champ=res==="W"&&k===3;
      if(champ){G.rep=(G.rep||0)+1;R.localWins=R.localWins||{};R.localWins[T.dest]=(R.localWins[T.dest]||0)+1;G.log=G.log||[];G.log.push(`${me?me.name:""}คว้าแชมป์ศึกเวทีท้องถิ่น${D.name} ชนะสามไฟต์รวด · ชื่อเสียง +1`);save();}
      playScene([{n:"nar",t:champ?`${me.name}ชนะสามไฟต์รวด! คว้าแชมป์ศึกเวทีท้องถิ่น${D.name} คนดูโยนพวงมาลัยขึ้นเวที · ชื่อเสียง +1`:
        res==="W"?`${me.name}ชนะ${RND[k-1]} แต่เจ็บจนครูสั่งพอแค่นี้ เก็บเงินรางวัลกลับโรงแรม`:`${me.name}ตกรอบใน${RND[k-1]} ได้ค่าขึ้นเวทีกับเสียงปรบมือจากคนท้องถิ่น`}],cb,{bg,look:"fight"});});},
  trip(b,done){if(b.region&&b.region.series){this.seriesTrip(b,done);return;}
    const R=G.region,T=R&&R.trip&&R.trip.bid===b.id?{...R.trip}:null,dest=b.region&&b.region.dest;rgDress(G.F[b.b]);
    if(!T||!ROAD_DEST[dest]||typeof ROAD==="undefined"){openFight(b,done);return;}
    this.css();const P=roadPlan(G,dest,T.car||null,T.abs);
    /* v1.91.50 (playtest): a quick trip to a region you know — no drive, no hotel menu, no shop; the nights are rest */
    const fight=(cb)=>T.local?this.localRun(b,T,cb):openFight(b,cb);
    if(T.quick&&this.canQuick(G,dest)){this.arrive(G,T,P,null);fight(()=>{const n=P.nights||0;if(n){for(const f of roadRiders(G))f.fatigue=Math.max(0,(f.fatigue||0)-10*n);}
      G.log=G.log||[];G.log.push(`กลับถึงค่ายจาก${ROAD_DEST[dest].name}${n?` · พักที่โรงแรม ${n} คืน ความล้า −${10*n}`:""}`);save();done();});return;}
    ROAD.open(dest,{paid:true,plan:P,onArrive:(P2,front)=>{this.arrive(G,T,P2||P,front);window.__rgHotelR=ROAD_DEST[dest].r;const go=()=>this.hotel(b,T,()=>fight(()=>this.night(T,P2||P,1,done))),A=this.firstArrive(G,ROAD_DEST[dest].r,dest),Bp=this.provArrive(G,dest,!!A);T.fa=A?1:0;
      const goB=()=>Bp?playScene(Bp,go,{bg:RG_RBG[ROAD_DEST[dest].r],look:"casual"}):go();
      if(A){playScene(A,goB,{bg:"gas_station",look:"casual"});}else goB();}});},
  /* v1.91.121 (Man): off-schedule fight — the call, the choice to go, then bout after bout */
  sideRun(T,X,done){const R=G.region,r=ROAD_DEST[T.dest].r,S=R.side[r];S.triedAbs=T.abs;rgTouch(G,X.cid);
    let go=0;playScene([...X.intro(G,ROAD_DEST[T.dest]),{n:"nar",t:"จะทำยังไงดี?",choice:[{t:X.go,fx:()=>{go=1;}},{t:X.no,then:X.noT(G)}]}],()=>{
      if(!go){save();done();return;}
      playScene(X.arrive(G),()=>this.sideBout(T,X,0,done),{bg:X.bg,look:"casual"});},{bg:this.hotelBg[r],look:"casual"});},
  sideBout(T,X,i,done){const R=G.region,r=ROAD_DEST[T.dest].r,S=R.side[r],N=X.foes.length,F=X.foes[i],K=QK[F.qk];
    const P=T.party||null,riders=roster(G).filter(f=>(!P||P.includes(f.id))&&!(f.injury>=3)).sort((a,b)=>(a.fatigue||0)-(b.fatigue||0));
    const fin=(won)=>{if(won){S.won=1;R.sideN=(R.sideN||0)+1;G.rep=(G.rep||0)+1;G.log=G.log||[];G.log.push(`${X.title} · ชนะครบ ${N} คู่ · ชื่อเสียง +1`);}
      const end=()=>{if(won&&X.done)X.done(G,S.how);save();done();};playScene(won?X.win(G):X.lose(G),()=>{if(won&&X.after)X.after(G,T,end);else end();},{bg:X.bg,look:"casual"});};
    if(!riders.length){fin(false);return;}
    let pick=null;
    playScene([{n:"npc",who:K.name,t:F.t},{n:"nar",t:`ไฟต์นอกตาราง คู่ที่ ${i+1}/${N} · ส่งใครขึ้นชก?`,choice:[
      ...riders.slice(0,4).map(f=>({t:`ส่ง${f.name} (ล้า ${Math.round(f.fatigue||0)})`,fx:()=>{pick=f.id;}})),
      {t:"ถอยก่อน ค่อยมาใหม่",then:[{n:"nar",t:"ค่ายถอยกลับขึ้นรถ เสียงหัวเราะของนักเลงไล่หลังมา"}]}]}],()=>{
      if(!pick){fin(false);return;}
      (T.sideFought=T.sideFought||[]).push(pick);const me=G.F[pick],inj=me.injury||0,opp=makeQ(G,F.qk,pick,`side_${r}_${T.abs}_${i}`);
      const b={id:`rgs${T.abs}_${r}_${i}`,a:pick,b:opp,week:G.week,tier:"quest",rounds:3,win:0,lose:0,region:{r,side:1},bg:X.ring,title:X.title};
      openFight(b,()=>{me.injury=inj;const L=R.lastRes,res=L&&L.bid===b.id?L.res:null;save();
        if(res!=="W"){fin(false);return;}
        if(i+1>=N){fin(true);return;}
        playScene([{n:"nar",t:`${me.name}ชนะ! ${(X.between||[])[i]||""}`}],()=>this.sideBout(T,X,i+1,done),{bg:X.bg,look:"casual"});});},{bg:X.bg,look:"casual"});},
  /* v1.91.114 (Man): the champion meets the camp the first time it reaches each of her belt provinces (after her first-arrival scene, only the province part) */
  provArrive(G,dest,after){const R=G.region,D=ROAD_DEST[dest];if(!R||!D||!RG_PROV[dest])return null;R.provMet=R.provMet||{};if(R.provMet[dest])return null;
    const cid=RG_CID[D.r];if(R.joined&&R.joined[cid])return null;R.provMet[dest]=1;rgTouch(G,cid);const S=RG_PROV[dest](G,D);return after?S.body:[...S.meet,...S.body];},
  /* v1.91.76 (Man): drive → hotel → "head for the ring" → the bout */
  hotel(b,T,go,again){const D=ROAD_DEST[T.dest],me=G.F[b.a],op=G.F[b.b];if(!me||!op){go();return;}
    const girls=roadRiders(G).filter(f=>CANON_IDS.includes(f.id)).sort((a,b2)=>(b2.bond||0)-(a.bond||0)),menu=this.hotelMenu(T,D,girls,1,true);
    const intro=again?[]:[{n:"nar",t:`เช็กอินโรงแรมใน${D.name} ทุกคนวางกระเป๋า ${me.name}นั่งพันมืออยู่ปลายเตียงเงียบ ๆ`},
      T.local?{n:"nar",t:`ทริปนี้มาเที่ยว แต่คืนนี้เวทีท้องถิ่น${D.name}จัดศึกน็อกเอาต์ คนท้องถิ่นแปดคน ใครชนะสามไฟต์รวดคือแชมป์ประจำคืน ${me.name}ลงชื่อไว้แล้ว`}:
      roadCoachIn(G)?{n:"coach",t:`คืนนี้${op.name} แชมป์ประจำจังหวัด ชกต่อหน้าคนบ้านเขา อย่าตื่นเสียงเชียร์`}:{n:"nar",t:`คืนนี้${op.name} แชมป์ประจำจังหวัด ชกต่อหน้าคนบ้านเขา ครูแดงโทรมาสั้น ๆ ว่าอย่าตื่นเสียงเชียร์`}];
    playScene([...intro,{n:"nar",t:"ยังมีเวลาก่อนขึ้นชก ทำอะไรดี?",choice:menu}],()=>{save();
      if(T.goShop){T.goShop=0;this.shop(T,()=>this.hotel(b,T,go,1),1,1);return;}
      if(T.menuBack){T.menuBack=0;this.hotel(b,T,go,1);return;}
      T.goRing=0;playScene([{n:"nar",t:RG_TO_RING[(G.region.ringN=(G.region.ringN||0)+1)%RG_TO_RING.length]}],()=>go(),{bg:"hotel_room",look:"casual"});},{bg:"hotel_room",look:"casual"});},
  /* the first trip into a region: its champion comes to meet the camp on the way in */
  firstArrive(G,r,dest){const R=G.region;R.arrived=R.arrived||{};if(R.arrived[r]||!RG_ARRIVE[r])return null;R.arrived[r]=1;rgTouch(G,RG_CID[r]);return RG_ARRIVE[r](G,ROAD_DEST[dest]);},
  /* road fatigue for everyone on board (the fighter only half: the corner keeps her off her feet) · the shotgun seat is a small moment */
  arrive(G,T,P,front){window.__rgHotelR=(ROAD_DEST[T.dest]||{}).r||window.__rgHotelR;const fat=P.fat||0;for(const f of roadRiders(G)){const k=f.id===T.fid?.5:1;f.fatigue=Math.min(100,(f.fatigue||0)+Math.round(fat*k));}
    if(front&&G.F[front]){add(G,front,"bond",1);G.F[front].morale=Math.min(100,(G.F[front].morale||0)+2);}
    G.log=G.log||[];G.log.push(`ทั้งค่ายเดินทางถึง${ROAD_DEST[T.dest].name} · ความล้า +${fat}`);},
  /* night n of the trip. Far trips stay over (1–2 nights); a day trip may stay one extra night if you pay for the rooms */
  night(T,P,n,done){const D=ROAD_DEST[T.dest],r=D.r,nights=P.nights||0;
    if(T.won==null){const L=G.region&&G.region.lastRes;T.won=L&&L.res==="W"&&(!T.bid||!L.bid||L.bid===T.bid)?1:0;}
    /* after the cup: the champion's private night takes the place of the first hotel night (even on a day trip) */
    if(T.cupNight&&n===1){playScene(RG_CH[r].night(G,T),()=>{T.cupNight=0;this.night(T,P,2,done);},{bg:RG_CH[r].nightBg,look:"casual"});return;}
    /* v1.91.121 (Man): her trouble comes first — the off-schedule fight takes the first night */
    if(n===1&&!T.sideSeen){const X=rgSideDue(G,T);if(X){T.sideSeen=1;this.sideRun(T,X,()=>this.night(T,P,n,done));return;}}
    {const tx=G.region.tx=G.region.tx||{},dfr=G.region.txDefer=G.region.txDefer||{};
      /* v1.91.78 (Man): a province's pair scene waits until her girl rides along — on this trip or a later one in the same region */
      const ready=d=>RG_TRIPX[d]&&!tx[d]&&(!RG_PAIR[d]||rgInT(G,RG_PAIR[d])||!rgIn(G,RG_PAIR[d]));
      let key=null;if(n===1&&!T.series){if(RG_TRIPX[T.dest]&&!tx[T.dest]){if(ready(T.dest))key=T.dest;else dfr[T.dest]=1;}
        if(!key)key=Object.keys(dfr).find(d=>dfr[d]&&ROAD_DEST[d]&&ROAD_DEST[d].r===r&&ready(d))||null;}
      if(key){const X=RG_TRIPX[key];tx[key]=1;delete dfr[key];rgTouch(G,RG_CID[r]);playScene(X.steps(G,T),()=>this.night(T,P,n,done),{bg:X.bg,look:"casual"});return;}}
    if(n>nights){if(nights===0&&n===1&&!T.extra&&!T.series){const rooms=Math.ceil((P.people||roadRiders(G).length)/2),cost=rooms*ROAD_ROOM;
        playScene([{n:"nar",t:`ไฟต์ที่${D.name}จบแล้ว ทุกคนยืนรออยู่ข้างรถ`,choice:[
          {t:"กลับค่ายเลย",then:[{n:"nar",t:"รถเลี้ยวออกจากเมือง ทุกคนหลับกันตั้งแต่ยังไม่พ้นเขตจังหวัด"}]},
          {t:`อยู่เที่ยวต่ออีก 1 คืน (ค่าห้อง ${fmt(cost)})`,fx:G2=>{if(G2.cash<cost){T.extraNo=1;return;}G2.cash-=cost;T.extra=1;}}]}],
          ()=>{if(T.extra)this.night(T,{...P,nights:1},1,done);else{if(T.extraNo)toast("เงินไม่พอค่าห้อง กลับค่ายกันก่อน");this.home(T,done);}},{bg:this.hotelBg[r],look:"casual"});return;}
      return this.home(T,done);}
    /* v1.91.122 (Man): a quiet moment with the camp's own girls — at most one a trip, each moment once */
    if(!T.backShop&&!T.warmed&&(rgWarmTied(G,T)||Math.random()<(G.region.warmP!=null?G.region.warmP:.55))){T.warmed=1;const w=rgWarmPick(G,T);if(w){G.region.warm[w.id]=1;save();
      playScene(w.s(G,D,T),()=>this.night(T,P,n,done),{bg:w.bg==="night"?this.hotelBg[r]:w.bg,look:"casual"});return;}}
    const girls=roadRiders(G).filter(f=>CANON_IDS.includes(f.id)).sort((a,b)=>(b.bond||0)-(a.bond||0));
    const choice=this.hotelMenu(T,D,girls,n,false);
    const oddL=RG_ODD[r]||[],oddOn=!T.backShop&&oddL.length&&girls.length&&Math.random()<.4,odd=oddOn?oddL[Math.floor(Math.random()*oddL.length)]:null,og=girls.length?girls[Math.floor(Math.random()*girls.length)]:null,
      oddStep=odd&&og?[{inject:G2=>{const X=RG_ODD_FX[odd.fx]||RG_ODD_FX.none;X[1](G2);return [{n:"nar",t:odd.t.replace(/\{g\}/g,og.name)+(X[0]?` · ${X[0]}`:"")}];}}]:[];
    const back=T.backShop;T.backShop=0;
    playScene([...(back?[]:[{n:"nar",t:nights>1?`คืนที่ ${n} ที่${D.name}`:`คืนนี้ทั้งค่ายพักที่${D.name}`}]),...oddStep,{n:"nar",t:"คืนนี้ทำอะไรดี?",choice}],()=>{
      /* v1.91.78 (Man): the hotel souvenir shop — buy as many as you like, the night is still yours */
      if(T.goShop){T.goShop=0;this.shop(T,()=>{T.backShop=1;this.night(T,P,n,done);},1,1);return;}
      if(T.menuBack){T.menuBack=0;T.backShop=1;this.night(T,P,n,done);return;}this.night(T,P,n+1,done);},{bg:this.hotelBg[r],look:"casual"});},
  /* v1.91.82 (Man): the hotel menu in layers — go out ▸ pick who · go out with the champion · rest at the hotel · souvenirs · (before the bout) straight to the ring */
  hotelMenu(T,D,girls,n,pre){const r=D.r,cid=this.champId[r],C=RG[r],top=girls[0],back={t:"◂ กลับ",fx:()=>{T.menuBack=1;}};
    const outs=[...girls.map(g=>({t:`ไปกับ${g.name}`,fx:G2=>{add(G2,g.id,"bond",2);g.morale=Math.min(100,(g.morale||0)+4);},then:[{n:g.id,f:"happy",l:"casual",t:this.girlLine(g.id,D.name)}]})),
      ...(RG_OUT[T.dest]&&girls.length?[{t:`ไปกันทั้งทีม: ${RG_OUT[T.dest].t}`,fx:G2=>{for(const f of roadRiders(G2))f.morale=Math.min(100,(f.morale||0)+3);add(G2,girls[0].id,"bond",1);},then:[{n:"nar",t:RG_OUT[T.dest].l.replace(/\{g\}/g,girls[n%girls.length].name)+" · กำลังใจ +3"}]}]:[]),back];
    /* v1.91.343 (Man): ask the local kru for a wai khru posture — once a trip, only after the camp has won here */
    const ramO=!pre&&!T.ramDone&&typeof ramLocalOffer==="function"?ramLocalOffer(G,T.dest):null;
    const ramOpt=ramO?[T.won?{t:`ไปขอเรียนท่ารำไหว้ครูกับ${ramO.kru}`,fx:()=>{T.ramDone=1;},then:ramLocalSteps(G,T.dest,ramO,girls)}
      :{t:`ไปขอเรียนท่ารำไหว้ครูกับ${ramO.kru} (ต้องชนะไฟต์ที่นี่ก่อน)`,then:[{n:"npc",who:ramO.kru,t:"ค่ายไหนก็ไม่รู้ ยังไม่เห็นฝีมือเลย… ชนะที่เวทีเมืองนี้มาก่อน แล้วค่อยมาคุยกัน"},{n:"nar",t:"ต้องชนะไฟต์ใน"+((ROAD_DEST[T.dest]||{}).name||"จังหวัดนี้")+"ก่อน ครูถึงจะยอมสอน"}],fx:()=>{T.menuBack=1;}}]:[];
    return [
      ...ramOpt,
      ...(outs.length>1?[{t:`ออกไปเที่ยว${D.name} ▸`,then:[{n:"nar",t:"ชวนใครไปเที่ยวดี?",choice:outs}]}]:[]),
      {t:`ออกไปเที่ยวกับ${C.champ} (แชมป์${C.name})`,fx:G2=>{rgMeet(G2,cid,3);this.dateMark(G2,cid,T.dest);},
        then:[...this.dateLines(cid,D,T.dest),...rgJealStep(G,C.champ,3)]},
      {t:"พักผ่อนที่โรงแรม (ความล้า −10)",fx:G2=>{for(const f of roadRiders(G2))f.fatigue=Math.max(0,(f.fatigue||0)-10);},then:[{n:"nar",t:pre?"ทุกคนนอนพักในห้องจนถึงเวลาออกไปเวที · ความล้า −10":"ทุกคนเข้านอนแต่หัวค่ำ เช้ามาร่างกายสดชื่นขึ้น · ความล้า −10"}]},
      ...(pre?[]:[{t:"ซ้อมเบา ๆ ที่ลานจอดรถโรงแรม",fx:G2=>{for(const f of roadRiders(G2)){f.exp=(f.exp||0)+6;f.fatigue=Math.min(100,(f.fatigue||0)+2);}},then:[{n:"nar",t:"เตะเป้าใต้ไฟลานจอดรถจนยามโรงแรมมาดู · ประสบการณ์ +6"}]}]),
      {t:`🛍 ซื้อของฝาก${D.name} (ไม่เสียเวลา)`,fx:()=>{T.goShop=1;}},
      ...(pre?[{t:"มุ่งสู่เวทีเลย ▸",fx:()=>{T.goRing=1;}}]:[])];},
  home(T,done){window.__rgHotelR=null;const R=G.region;R.shopSeen=R.shopSeen||{};if(!T.shopDone){T.shopDone=1;if(!R.shopSeen[T.dest]){R.shopSeen[T.dest]=1;this.shop(T,()=>this.home(T,done),1);return;}} /* v1.91.166 (Man): the roadside shop stop only the first time per province — the hotel shop stays open every trip */G.log=G.log||[];G.log.push(`กลับถึงค่ายจาก${ROAD_DEST[T.dest].name}`);save();done();},
  /* v1.89.23: the souvenir shop on the way out of town — the only place regional souvenirs are sold; keep buying until you get back on the bus */
  shopIntro:{north:"ขากลับ รถแวะร้านของฝากริมถนน ร่มกระดาษสาแขวนเรียงเป็นแถว ผ้าทอผืนงามพับวางอยู่บนโต๊ะไม้",
    isan:"ก่อนออกจากเมือง รถแวะศูนย์ผ้าไหมประจำจังหวัด หมอนขวานกองสูงเป็นภูเขา ผ้าไหมแพรวาแขวนอยู่ในตู้กระจก",
    central:"ก่อนกลับ รถแวะร้านงานช่างไทยริมทาง หัวโขนจ้องลงมาจากผนัง ถ้วยเบญจรงค์เรียงอยู่บนชั้น",
    south:"ก่อนออกจากเมือง รถแวะร้านของฝากริมทะเล รูปหนังตะลุงแขวนโปร่งแสงอยู่หน้าร้าน ไข่มุกวางอยู่ในตู้กระจก"},
  shop(T,next,first,hotel){const r=ROAD_DEST[T.dest].r,L=SOUV_IDS.filter(k=>GIFTS[k].souv===r&&(!GIFTS[k].pv||GIFTS[k].pv===T.dest)).sort((a,b)=>(GIFTS[b].pv?1:0)-(GIFTS[a].pv?1:0));if(!L.length){next();return;}
    G.souv=G.souv||{};const st={};
    const choice=[...L.map(k=>({t:`ซื้อ${GIFTS[k].name} (${fmt(GIFTS[k].price)}${G.souv[k]?` · มีอยู่ ${G.souv[k]}`:""})`,
        fx:G2=>{if(G2.cash<GIFTS[k].price){st.no=1;return;}G2.cash-=GIFTS[k].price;G2.souv=G2.souv||{};G2.souv[k]=(G2.souv[k]||0)+1;st.got=k;}})),
      {t:hotel?"พอแล้ว กลับห้อง":first?"ไม่ซื้อ ขึ้นรถกลับค่าย":"พอแล้ว ขึ้นรถกลับค่าย",fx:()=>{st.end=1;}}];
    const pv=L.find(k=>GIFTS[k].pv),head=hotel&&first?[{n:"nar",t:`ร้านของฝากข้างโรงแรมยังเปิดไฟอยู่${pv?` ${GIFTS[pv].name}ของขึ้นชื่อ${ROAD_DEST[T.dest].name}วางเรียงอยู่หน้าร้าน`:""}`}]:first?[{n:"nar",t:this.shopIntro[r]},{n:"nar",t:"ของฝากแพงหน่อย แต่ได้ใจสาว ๆ มาก · ซื้อเก็บไว้แล้วค่อยให้ทีหลังได้ (ร้านแบบนี้มีแค่ตอนมาทริป)"}]:[];
    playScene([...head,{n:"nar",t:first?"จะซื้ออะไรติดมือกลับไปไหม?":"ซื้ออะไรเพิ่มไหม?",choice}],()=>{
      if(st.end){next();return;}if(st.no)toast("เงินไม่พอ");if(st.got)toast(`ซื้อแล้ว: ${GIFTS[st.got].name} · มอบได้ที่จัดการค่าย › ของฝาก`);this.shop(T,next,0,hotel);},{bg:this.hotelBg[r],look:"casual"});},
  /* v1.91.114 (Man): her own night the first time in each province, then her usual nights in turn */
  dateMark(G,cid,dest){const R=G.region;R.dated=R.dated||{};if(RG_DATE[dest]&&!R.dated[dest]){R.dated[dest]=1;return;}R.dateN=R.dateN||{};R.dateN[cid]=(R.dateN[cid]||0)+1;},
  dateLines(cid,D,dest){const R=G.region;if(dest&&RG_DATE[dest]&&!(R.dated||{})[dest])return RG_DATE[dest](G);const P=RG_DATEP[cid];if(P&&P.length)return P[((R.dateN||{})[cid]||0)%P.length](G);
    const L={
    baibua:[{n:"baibua",f:"flustered",l:"casual",t:`ถนนคนเดินคืนนี้คนเยอะ… ถ้าหลงกัน จับแขนเสื้อหนูไว้ก็ได้นะ`},{n:"nar",t:"ใบบัวเดินช้า ๆ ให้ผู้จัดการเดินทัน มือเกือบชนกันหลายครั้ง แต่ไม่มีใครพูดอะไร"}],
    tabtim:[{n:"tabtim",f:"happy",l:"casual",t:"ไปกินส้มตำกันนะ! ร้านนี้แซบมาก… ฮ่า ๆ ๆ เผ็ดจนน้ำตาไหลแล้วเด้อพี่"},{n:"nar",t:"ทับทิมหัวเราะเสียงดังทั้งร้าน แต่พอผู้จัดการยื่นทิชชูให้ เธอเงียบไปครู่หนึ่ง"}],
    alicia:[{n:"alicia",f:"flustered",l:"casual",t:"อย่าเข้าใจผิดนะ ฉันแค่อยากมีคนเดินเป็นเพื่อน คืนนี้กล้องปิดแล้ว…"},{n:"nar",t:"อลิเซียคว่ำโทรศัพท์ไว้บนโต๊ะทั้งคืน ไม่ได้หยิบขึ้นมาเลยสักครั้ง"}],
    chaba:[{n:"chaba",f:"happy",l:"casual",t:"…ทะเลตอนกลางคืนสวย"},{n:"nar",t:"ชบาไม่พูดอะไรอีก แต่ยืนอยู่ข้าง ๆ จนน้ำขึ้นถึงข้อเท้า"}]};
    return L[cid]||[{n:"nar",t:`เดินเล่นยามค่ำที่${D.name}`}];},
  jealLine(id,champ){const L={kati:`ผู้จัดการไปเดินกับ${champ}มาเหรอคะ… เปล่าค่ะ หนูไม่ได้ถาม`,mali:`มะลิเห็นนะ~ ไปกับ${champ}มาใช่ไหม… มะลิก็อยากไปบ้าง`,
    rin:`ไปกับ${champ}สองชั่วโมงสิบสองนาที ฉันไม่ได้จับเวลานะคะ แค่บังเอิญดูนาฬิกา`,ploy:`ไปกับ${champ}มาเหรอ ก็ดีนี่ …ทำไมต้องถามด้วย`,fah:`อ๋อ ไปกับ${champ}มาล่ะสิ! ฟ้าไม่ได้งอนนะ! แค่…หิว!`};return L[id]||"…";},
  girlLine(id,city){const L={kati:`ตลาดคืนนี้ของ${city}มีขนมเยอะจัง… ซื้อให้หนูชิ้นนึงได้ไหมคะ แค่ชิ้นเดียวจริง ๆ`,mali:`${city}ตอนกลางคืนสวยจัง~ ขอบคุณที่พามะลิมานะ จะจำไว้เลย`,
    rin:`รินจดร้านอร่อยของ${city}ไว้สามร้าน ไปร้านแรกก่อนนะคะ เหลือเวลาพอดี`,ploy:`ไม่ได้ขอให้พามานะ …แต่ก็ ขอบใจ`,fah:`${city}มีของกินแปลก ๆ เพียบ! ฟ้าจะลองให้หมดเลย ผู้จัดการจ่ายนะ!`};return L[id]||`คืนนี้ที่${city}สนุกดี`;},

  /* ---------- the championship series: 3 bouts, first to 2 wins (round 3) ---------- */
  /* the champion as a fighter: her own sheet, special move and perk; sized against your fighter before every bout */
  champFighter(G,r,me){this.treeInit();const C=RG[r],H=RG_CH[r],id=this.champId[r];let f=G.F[id];
    if(!f){const rng=mulberry32((G.seed||1)+stableHash(id));f=baseFighter(id,mkNPC(id,C.champ,"X",14,rng,RG_ORDER.indexOf(r)+2));
      Object.assign(f,{name:C.champ,nick:C.nick,color:C.col,canon:true,camp:"region",div:"X",fatigue:0,injury:0,morale:75});G.F[id]=f;syncFighterAges(G);}
    const NC=G.region.nc&&G.region.nc[r];f.pfx=H.perk.fx;f.canon=!NC;f.camp="region";if(NC){f.sprite="rgp_"+NC.home;f.color=C.col;f.name=C.champ;}
    if(me){const cups=(G.region.cups||[]).length,c=G.region.champ[r],ceil=RG_LADDER.champ(cups,c.tries),tilt=C.tilt;
      f.lvl=RG_LV.champ(cups);f.fixLv=1/* v1.91.290 (Man): regional champions Lv.39–45 */;f.fatigue=0;f.injury=0;f.morale=75;
      /* re-fit only when your fighter or the stakes changed (this runs before every bout) */
      const key=[cups,c.tries||0,rgEd(G)].join("|");
      if(f.rgKey!==key){const setT=T=>{f.vet=0;for(const k in f.a)f.a[k]=Math.max(1,Math.min(20,T-.6));for(const [k,v] of Object.entries(tilt))f.a[k]=Math.min(20,f.a[k]+v);
          liftOpponent(f,T,20);for(let i=0;i<80&&ovr(f.a)>T+.05;i++)for(const k in f.a)if(!(k in tilt))f.a[k]=Math.max(1,f.a[k]-.12);};
        const T=RG_FIX.champ(cups,c.tries)+rgEdB(G,G.region.nc&&G.region.nc[r]?"nb":"cb")-(RG_SK_ADJ[r]||0)-(RG_SK_CUP[r]||0)*Math.min(3,cups)+rgTierT(G);c.tier=rgTierK(G); /* a lost series makes the rematch a little easier (v1.90.14) */setT(T);f.rgT=+T.toFixed(2);f.rgKey=key;}
      /* her tree is built at a fixed level (35 + cups, max 37) — never from your fighter's level, so heavy and casual players meet the same champion (v1.90.21 rule) */
      {const tl=RG_CH_SKLV+Math.min(2,cups);if(f.rgSkLv!==tl&&hasTree(id)){const lv=f.lvl;f.lvl=tl;this.autoLearn(G,id);f.lvl=lv;f.rgSkLv=tl;}}}
    return f;},
  seriesPurse(G){const cups=(G.region.cups||[]).length,w=Math.round((30000+cups*6000)*(1+Math.min(G.rep,50)/100)*rgTierPay(G)/100)*100;return {win:w,lose:Math.round(w*.4/100)*100};},
  /* the first week from `from` that suits a championship bout: weeks 1–50, the camp home and rested, no other trip next to it */
  spot(G,r,from){const c=G.region.champ[r],T=G.region.trip;
    for(let abs=Math.max(from,gameWeek(G)+1),i=0;i<80;abs++,i++){const season=Math.floor((abs-1)/52)+1,wk=abs-(season-1)*52;if(wk<2||wk>RG_LAST_WK)continue;
      if(T&&T.abs===abs)continue;if(this.nearSeries(G,abs,r))continue;
      if(season===(G.season||1)&&G.bookings.some(b=>b.week===wk&&G.F[b.a]&&G.F[b.a].camp==="player"))continue;
      return {abs,season,wk};}return null;},
  schedule(G,r,from){const c=G.region.champ[r],s=this.spot(G,r,from);if(!s){c.next=null;return null;}
    c.next={...s,bid:`rgc_${r}_${s.abs}`,n:(c.n||0)+1};this.ensureBooking(G,r);return c.next;},
  ensureBooking(G,r){const c=G.region.champ[r],x=c.next;{const cf=G.F[this.champId[r]];if(x&&cf&&RG_CH[r].sty)cf.rgSty=RG_CH[r].sty[Math.min(2,Math.max(1,x.n||1)-1)];}if(!x||x.season!==(G.season||1)||x.wk<G.week||G.bookings.some(b=>b.id===x.bid))return;
    const me=G.F[c.fid];if(!me||me.camp!=="player")return;const cid=this.champId[r];this.champFighter(G,r,me);const pay=this.seriesPurse(G);
    G.bookings.push({id:x.bid,a:c.fid,b:cid,week:x.wk,tier:"region",rounds:5,win:pay.win,lose:pay.lose,region:{r,dest:RG[r].fin,series:x.n},bg:`bg_region_${RG_CH[r].ring}.webp`});
    G.offers=(G.offers||[]).filter(o=>o.week!==x.wk);},
  /* the letter came: pick the fighter who carries the whole series */
  startSeries(G,r,fid){const c=G.region.champ[r],me=G.F[fid];if(!c||c.state!=="letter"||!me||me.camp!=="player")return {ok:false,why:"เลือกนักมวยไม่ได้"};
    if(this.overTime(G))return {ok:false,why:"ศึกชิงเจ้าสี่ภาคครั้งนี้หมดเวลาแล้ว · ชิงใหม่ได้ในครั้งหน้า"};
    Object.assign(c,{state:"series",fid,w:0,l:0,n:0,next:null,bo:(c.tries||0)>=1?1:3}); /* v1.91.166 (Man): a rematch after a lost series is one deciding bout */this.champFighter(G,r,me);
    const s=this.schedule(G,r,gameWeek(G)+1);if(!s){c.state="letter";c.fid=null;return {ok:false,why:"ปีนี้ไม่มีสัปดาห์ว่างพอสำหรับศึกแชมป์แล้ว"};}
    G.log=G.log||[];G.log.push(`${RG_TITLE[r]}: ${me.name} vs ${RG[r].champ} · นัดที่ 1 สัปดาห์ ${s.wk}${s.season!==(G.season||1)?` (ปีหน้า)`:""}`);
    return {ok:true,s};},
  seriesResult(G,r,p){const R=G.region,c=R.champ[r];if(!c||c.state!=="series")return;rgTouch(G,RG_CID[r]);const abs=c.next?c.next.abs:gameWeek(G),me=G.F[c.fid];
    c.n=(c.n||0)+1;if(p.res==="W")c.w++;else if(p.res==="L")c.l++;c.next=null;R.nextTripAbs=Math.max(R.nextTripAbs||0,abs+RG_TRIP_GAP);G.log=G.log||[];
    const need=c.bo===1?1:2;if(c.w>=need){c.state="won";c.wonAbs=abs;if(rgTierOn()&&c.tier){const TD=RG_TIER[c.tier];if(TD&&TD.dust)G.dust=(G.dust||0)+TD.dust*3;if(c.tier==="hard")(R.hardC=R.hardC||{})[r]=1;}if(me)G.lastBig={a:me.id,b:this.champId[r],win:"A",wk:G.week,absWeek:gameWeek(G),shown:false,cup:r,cupName:RG[r].name}; /* v1.91.166 (Man): a regional title always gets the village news + aunties */(R.post=R.post||{})[r]=abs+1;R.cups=R.cups||[];if(!R.cups.includes(r))R.cups.push(r);G.cash+=RG_CUP_PRIZE;G.rep+=4;
      if(me){G.honors=G.honors||[];const key=`${G.season||1}:rg_${r}:${me.div}::${me.id}`;if(!G.honors.some(h=>h.key===key))G.honors.push({key,season:G.season||1,week:G.week,id:me.id,div:me.div,kind:"rg_"+r,opp:`${RG[r].champ} · ชนะ ${c.w}-${c.l}`});}
      /* v1.91.120 (Man): all four regional cups = national level — every fighter who won a cup this edition gets it in the hall */
      if(R.cups.length>=4&&!R.natDone){R.natDone=1;G.honors=G.honors||[];const ws=new Set();for(const h of G.honors)if(/^rg_/.test(h.kind)&&!(h.season&&((h.season-1)*52+(h.week||1))<(R.startAbs||0)))ws.add(h.id);
        for(const id of ws){const k=`${G.season||1}:rgnat:${rgEd(G)}::${id}`;if(!G.honors.some(h=>h.key===k))G.honors.push({key:k,season:G.season||1,week:G.week,id,div:(G.F[id]||{}).div,kind:"rgnat",opp:"ครบสี่ถ้วย · ศึกชิงเจ้าสี่ภาค"});}}
      rgMsQ(G,{k:["cup1","cup2","cup3","nat"][Math.min(3,R.cups.length-1)],id:me?me.id:null,r});rgMeet(G,this.champId[r],4);R.just={r,kind:"cup",res:p.res,w:c.w,l:c.l};
      G.log.push(`${HONOR_LABEL["rg_"+r]}: ${me?me.name:""} ${c.w}-${c.l} ${RG[r].champ} · เงินรางวัล ${fmt(RG_CUP_PRIZE)}`);return;}
    if(c.l>=need){c.state="lost";c.tries=(c.tries||0)+1;c.letterAbs=abs+1;R.just={r,kind:"lost",res:p.res,w:c.w,l:c.l};
      G.log.push(`${RG_TITLE[r]}: ${RG[r].champ} ป้องกันแชมป์ไว้ได้ ${c.l}-${c.w}`);return;}
    R.just={r,kind:"bout",res:p.res,w:c.w,l:c.l,n:c.n};const s=this.schedule(G,r,abs+2); /* v1.90.17 (Man): bouts two weeks apart */
    /* between bout 1 and bout 2 the champion drops by the camp (round 4) — missed if bout 2 comes first */
    if(c.n===1&&!c.visit){c.visit="due";rgSay(G,r,`${RG[r].champ}จะแวะมาที่ค่าย`,(RG_VISITMSG[RG_CID0[r]]&&!(G.region.nc&&G.region.nc[r])?RG_VISITMSG[RG_CID0[r]]:`${RG[r].champ}ฝากข่าวมาว่าจะแวะมาเยี่ยมค่ายก่อนนัดที่ 2`)+`\n\n(ไปต้อนรับได้ที่หน้าไฟต์ › ศึกชิงเจ้าสี่ภาค · ก่อนนัดที่ 2)`);}
    else if(c.n>=2&&c.visit==="due")c.visit="missed";
    G.log.push(`${RG_TITLE[r]} นัดที่ ${c.n}: ${p.res==="W"?"ชนะ":p.res==="L"?"แพ้":"เสมอ"} · สกอร์ ${c.w}-${c.l}${s?` · นัดต่อไปสัปดาห์ ${s.wk}`:""}`);},
  /* weekly: a hurt fighter gets the bout moved, a dropped bout is rescheduled, a lost series sends a new letter later */
  seriesWeekly(G){const R=G.region,now=gameWeek(G);
    {const n=(R.cups||[]).length;if(!R.close&&!R.endWarn&&n>=1&&n<4&&now>=(R.startAbs||0)+130){R.endWarn=1; /* v1.91.47: half a year of warning before the time limit */
      addMail(G,{kind:"letter",tone:"naka",from:"นาคาเอเนอร์จี้ดริงค์",title:"ศึกชิงเจ้าสี่ภาค: เหลือเวลาอีกราวครึ่งปี",body:"เรียน ผู้จัดการค่ายศิริชัย\n\nศึกชิงเจ้าสี่ภาคครั้งนี้จะปิดฉากในอีกราวครึ่งปี หลังจากนั้นจะไม่มีจดหมายท้าแชมป์ภาคครั้งใหม่ นัดที่ยังชกค้างอยู่จะชกต่อจนจบ แล้วจึงเข้าสู่พิธีปิดที่กรุงเทพฯ\n\nถ้วยที่ยังเหลือ ขอให้รีบเก็บก่อนหมดเวลา\n\nนาคาเอเนอร์จี้ดริงค์ · ดื่มนาคา ชกไม่มีหมด!"});}}
    for(const r of RG_ORDER){const c=R.champ[r];if(!c)continue;
      if(c.state==="lost"&&now>=(c.letterAbs||0)&&!this.overTime(G)){c.state="letter";c.fid=null;c.w=0;c.l=0;c.n=0;
        rgOrg(G,r,`${RG_TITLE[r]}: คำท้าครั้งใหม่`,`เรียน ผู้จัดการค่ายศิริชัย\n\n${RG[r].champ} แชมป์${RG[r].name} เปิดรับคำท้าชิงแชมป์ภาคอีกครั้ง · นัดล้างตาชกนัดเดียวตัดสิน · เลือกนักมวยได้ที่หน้าไฟต์ › ศึกชิงเจ้าสี่ภาค`+((t=>t?`\n\n(${t})`:"")(this.tipText(G,r))));rgSay(G,r,`${RG_TITLE[r]}: คำท้าครั้งใหม่`,RG_CH[r].again);continue;}
      if(c.state!=="series")continue;const me=G.F[c.fid];
      if(!me||me.camp!=="player"){G.bookings=G.bookings.filter(b=>!(c.next&&b.id===c.next.bid));Object.assign(c,{state:"letter",fid:null,w:0,l:0,n:0,next:null});continue;}
      const x=c.next;
      if(!x){this.schedule(G,r,now+1);continue;}
      const booked=G.bookings.find(b=>b.id===x.bid),pend=(R.pend||[]).some(p=>p.bid===x.bid);
      if(x.abs<now&&!booked&&!pend){this.postpone(G,r,now+2,"ไฟต์ไม่ได้ชกตามนัด");continue;}
      if(x.abs===now&&me.injury>0){G.bookings=G.bookings.filter(b=>b.id!==x.bid);this.postpone(G,r,now+me.injury+1,`${me.name}ยังเจ็บอยู่`);continue;}
      this.ensureBooking(G,r);}},
  postpone(G,r,from,why){const c=G.region.champ[r];c.next=null;const s=this.schedule(G,r,from);
    rgOrg(G,r,`เลื่อนนัด: ${RG_TITLE[r]}`,`${why} · ผู้จัดเลื่อนนัดที่ ${(c.n||0)+1}${s?` ไปเป็นสัปดาห์ ${s.wk}${s.season!==(G.season||1)?` (ปีหน้า)`:""}`:""}`);rgSay(G,r,`เลื่อนนัด: ${RG_TITLE[r]}`,RG_CH[r].wait);},
  /* the championship trip: drive (paid by the sponsor) → the champion before the bell → the bout → cup or hotel → home */
  seriesTrip(b,done){const r=b.region.r,c=G.region.champ[r],dest=RG[r].fin;
    if(!c||!ROAD_DEST[dest]||typeof ROAD==="undefined"){openFight(b,done);return;}
    this.css();const abs=c.next?c.next.abs:gameWeek(G),P=roadPlan(G,dest,null,abs),T={abs,dest,fid:b.a,series:1,bid:b.id};G.region.just=null;
    ROAD.open(dest,{paid:true,sponsor:true,plan:P,onArrive:(P2,front)=>{const PP=P2||P;this.arrive(G,T,PP,front);
      playScene(this.preBout(r,b),()=>openFight2(b,()=>this.afterBout(T,PP,done)),{bg:"rg_"+RG_CH[r].ring,look:"fight"});}});},
  preBout(r,b){const c=G.region.champ[r],H=RG_CH[r],cid=this.champId[r],me=G.F[b.a],n=b.region.series,sc=`${c.w}-${c.l}`;
    const t=c.tries||0,head={n:"nar",t:`${H.venue} · ${RG_TITLE[r]} นัดที่ ${n}${n>1?` · สกอร์ ${me.name} ${sc} ${RG[r].champ}`:""}${t?` · นัดล้างตาครั้งที่ ${t}`:""}`};
    const NC=G.region.nc&&G.region.nc[r],bi=n===1?0:c.w===1&&c.l===1?2:1,P2=t?(NC?RG_PRE2._nc:RG_PRE2[cid]):null,line=P2&&P2[bi]?P2[bi][(t-1)%P2[bi].length]:H.pre[bi];
    const mine=CANON_IDS.includes(me.id)?[{n:me.id,f:"angry",l:"fight",...(NC?{}:{with:cid}),t:t&&n===1&&RG_REPLY2[me.id]?RG_REPLY2[me.id]:me.id===H.pair?H.pairLine:H.reply}]:[{n:"nar",t:`${me.name}พยักหน้ารับ แล้วเดินกลับมุมแดง`}];
    return [head,...(rgEd(G)>=2&&n===1&&!NC?[{n:"nar",t:`${RG[r].champ}ป้องกันแชมป์ภาคมาได้อีกสมัย และเก่งกว่าเมื่อสามปีก่อน`}]:[]),{...this.spk(r,n===1?"happy":"angry","fight"),t:line(me.name)},...mine];},
  afterBout(T,P,done){const R=G.region,J=R.just;R.just=null;if(J&&(J.kind==="cup"||J.res==="W"))T.won=1; /* v1.91.343: a win here opens the local kru's posture lesson at the hotel */const r=ROAD_DEST[T.dest].r,H=RG_CH[r],cid=this.champId[r];
    if(!J){this.home(T,done);return;}
    if(J.kind==="cup"){AU.startMusic&&AU.startMusic("victory");AU.sfx&&AU.sfx("champ");
      {const aw={kind:"rg_"+r,key:"cup"+r};AU.startMusic("victory");AU.sfx("champ");playScene(H.cup(G,J),()=>{AU.startMusic("hub");T.cupNight=rgEd(G)===1?1:0;this.night(T,P,1,done);},{bg:"rg_"+H.ring,look:"fight",award:aw});
        [600,1300,2200,3300,4700,6200].forEach(ms=>setTimeout(()=>{if(UI.scene&&UI.scene.award===aw)AU.sfx("pop");},ms));}return;} /* v1.91.14: the cup gets the ceremony overlay, fireworks and the victory song */
    const t2=(R.champ[r]||{}).tries||0,P2=t2?((R.nc&&R.nc[r])?RG_POST2._nc:RG_POST2[cid]):null,L2=P2&&(J.res==="W"?P2.lose:P2.win);
    const steps=J.kind==="lost"?H.lost(G,J):[{...this.spk(r,J.res==="W"?"sad":"happy","fight"),t:L2&&L2.length?L2[(t2+(J.n||1))%L2.length]:(J.res==="W"?H.lose:H.win)[Math.min(2,(J.n||1)-1)]},
      {n:"nar",t:`สกอร์ตอนนี้ ${J.w}-${J.l} · นัดต่อไปอีกราว 2 สัปดาห์`}];
    playScene(steps,()=>this.night(T,P,1,done),{bg:"rg_"+H.ring,look:"fight"});},
  /* the series fighter picker (modal) */
  /* v1.91.50 (playtest): Daeng watches the champion's tapes and says who fits — a player sending the wrong girl lost a series ten times without knowing why */
  /* v1.91.57 (Man): Daeng names the champion's weak spot, not the girl to send — the player works out who fits (fighter styles show on each fighter's page) */
  tipFor(G,r){const H=RG_CH[r],S=(H&&H.sty)||[];if(!S.length||typeof FSTYLE_BEATS==="undefined")return null;
    const sc=Object.keys(FSTYLE_BEATS).map(x=>[x,S.filter(y=>FSTYLE_BEATS[x].includes(y)).length]).sort((a,b)=>b[1]-a[1]);const top=sc[0][1];return top?{weak:sc.filter(x=>x[1]===top).map(x=>x[0]).slice(0,2)}:null;},
  tipText(G,r){const t=this.tipFor(G,r);if(!t)return "";const D={power:"ยืนแลกหมัดหนัก ๆ",pressure:"บุกกดดันไม่หยุด",counter:"ใจเย็น รอสวน",footwork:"เคลื่อนที่เร็ว ฟุตเวิร์กดี",inside:"เข้าประชิดวงใน"};
    return `ครูแดงดูเทป${RG[r].champ}แล้ว · จุดอ่อน: ไม่ชอบเจอคนที่${t.weak.map(x=>D[x]).join(" หรือคนที่")}`;},
  seriesHTML(r){const C=RG[r],H=RG_CH[r],c=G.region.champ[r],R=roster(G).filter(f=>!f.injury);if(!UI.rgFid||!R.some(f=>f.id===UI.rgFid))UI.rgFid=R[0]?R[0].id:null;
    const pay=this.seriesPurse(G);
    return `<h2>${esc(RG_TITLE[r])}</h2><p class="meta">${esc(C.champ)} · ${esc(C.nick)} · เวที ${esc(ROAD_DEST[C.fin].name)}</p>
     <div class="kv-row"><span>รูปแบบ</span><b>${(G.region.champ[r].tries||0)?"นัดล้างตา · ชกนัดเดียวตัดสิน · 5 ยก":"3 นัด ชนะ 2 · นัดละ 5 ยก · ห่างกันราว 2 สัปดาห์"}</b></div>${(G.region.champ[r].tries||0)?`<div class="kv-row"><span>นัดล้างตา</span><b class="goldt">แพ้ซีรีส์มาแล้ว ${G.region.champ[r].tries} ครั้ง · ทีมเรารู้ทางแชมป์คนนี้มากขึ้น</b></div>`:""}
     ${(t=>t?`<p class="goldt rg-tip">${rgPx("tape")}${esc(t)}</p>`:"")(this.tipText(G,r))}
     <div class="kv-row"><span>จุดเด่นของ${esc(C.champ)}</span><b>${esc(H.perk.name)}</b></div><p class="meta">${esc(H.perk.desc)}</p>
     <div class="kv-row"><span>ค่าตัวต่อนัด</span><b class="num">${fmt(pay.win)} / แพ้ ${fmt(pay.lose)}</b></div><div class="kv-row"><span>ได้ถ้วย</span><b class="num">${fmt(RG_CUP_PRIZE)}</b></div>
     <h3>ใครขึ้นชกทั้งซีรีส์</h3>${R.length?`<div class="rg-pick">${R.map(f=>`<button class="btn sm" data-act="rgsfid" data-v="${f.id}" aria-pressed="${f.id===UI.rgFid}">${faceImg(f,"sm")}${esc(f.name)} <small>Lv.${f.lvl||1}</small></button>`).join("")}</div>`:`<p class="redt">ไม่มีนักมวยที่พร้อมชก</p>`}
     <p class="meta">เลือกแล้วเปลี่ยนตัวไม่ได้จนจบซีรีส์ · บาดเจ็บ = เลื่อนนัด · ผู้จัดออกค่าเดินทางให้ทุกนัด${c.tries?` · ครั้งที่ ${c.tries+1}`:""}</p>
     <div class="mfoot"><button class="btn" data-act="closeModal">ไว้ก่อน</button><button class="btn primary" data-act="rgsgo" data-v="${r}" ${UI.rgFid?"":"disabled"}>รับคำท้า</button></div>`;},
  finRow(r){const C=RG[r],c=G.region.champ[r]||{},n=this.beltCount(G,r),F=ROAD_DEST[C.fin],me=G.F[c.fid];
    const st=c.state==="won"?`<span class="rg-belt">${rgPx("cup")}ได้ถ้วย</span>`:n<4?`<span class="meta">${rgPx("lock")}ครบ 4 เข็มขัดก่อน (${n}/4)</span>`
      :c.state==="letter"?`<button class="btn sm gold" data-act="rgser" data-v="${r}">เลือกนักมวยชิงแชมป์</button>`
      :c.state==="series"?`<span class="meta">${me?esc(me.name):""} ${c.w}-${c.l}${c.next?` · นัด ${c.next.n} สัปดาห์ ${c.next.wk}${c.next.season!==(G.season||1)?` (ปีหน้า)`:""}`:""}</span>${c.visit==="due"?`<button class="btn sm gold" data-act="rgvisit" data-v="${r}">ต้อนรับ${esc(C.champ)}ที่ค่าย</button>`:c.visit==="done"?`<button class="btn sm" data-act="rgduel" data-v="${r}">ดวลซ้อม</button>`:""}`
      :c.state==="lost"?`<span class="meta">${esc(C.champ)}ป้องกันแชมป์ไว้ได้ · ${this.overTime(G)?"ศึกครั้งนี้หมดเวลาแล้ว":"รอจดหมายท้าครั้งใหม่"}</span>`:`<span class="meta">${rgPx("mail")}รอจดหมายนัดจากแชมป์</span>`;
    const chat=""; /* v1.91.72 (Man): her chat lives in the Characters tab like everyone else's — no chat button on the region card */
    const R=G.region,cid=RG_CID[r],gap=(R.meet||{})[cid]>0&&(R.meetT||{})[cid]!=null?gameWeek(G)-R.meetT[cid]:0;
    return `<div class="rg-prov rg-fin"><span><b>${esc(F.name)}</b> <small>เวทีชิงแชมป์ภาค</small>${gap>=3?`<small class="rg-miss">${rgPx("think")}${gap} สัปดาห์แล้วที่ไม่ได้เจอ${esc(C.champ)}</small>`:""}</span>${chat}${st}</div>`;},

  /* ---------- screens ---------- */
  css(){if(typeof document==="undefined"||document.getElementById("rg-css"))return;const st=document.createElement("style");st.id="rg-css";
    st.textContent=`.rg-head{display:flex;flex-wrap:wrap;gap:.5rem 1rem;align-items:center;justify-content:space-between}.rg-head h3{margin:0}
.rg-stats{display:flex;gap:.4rem;flex-wrap:wrap}.rg-final{border-top:6px solid #1a1a1a;background:linear-gradient(180deg,#2a1414 0,#160c0c 100%);color:#f3e6e6}.rg-final h3,.rg-final h4{color:#ff5a5a}.rg-final .meta{color:#d9bcbc}.rg-final.won{border-top-color:#d4a52a}.rg-fprep button{display:flex;flex-direction:column;align-items:flex-start;text-align:left;width:100%;max-width:22rem}.rg-fprep small{opacity:.8;font-size:.72rem;white-space:normal}.rg-fprep button,.rg-fprep button *{text-align:left!important;align-self:stretch}.rg-nl .kv-row{border-bottom:1px dashed rgba(255,255,255,.15)}.rg-slot{margin:.4rem 0 .7rem;padding:0 .9rem .4rem 0;border-bottom:1px dashed rgba(0,0,0,.2)}.rg-slot .kv-row{flex-wrap:wrap;gap:4px 12px}.rg-slot .kv-row small{margin-left:auto}.m-rgfline{max-width:580px;background:linear-gradient(180deg,#120a1e,#0b0812);color:#fff}.m-rgfline .meta{color:#c9c0dc}.vs-head{display:flex;align-items:center;justify-content:center;gap:.6rem;margin:.2rem 0 .3rem;font-weight:900;letter-spacing:.02em}.vs-tl,.vs-tr{flex:1;padding:.35rem .6rem;font-size:1.05rem;color:#fff;text-shadow:0 2px 0 rgba(0,0,0,.5)}.vs-tl{text-align:right;background:linear-gradient(90deg,transparent,#c0182a);clip-path:polygon(0 0,100% 0,92% 100%,0 100%)}.vs-tr{text-align:left;background:linear-gradient(90deg,#1d4fe0,transparent);clip-path:polygon(8% 0,100% 0,100% 100%,0 100%)}.vs-sc{font-size:1.7rem;min-width:3.4rem;text-align:center;color:#ffd84a;text-shadow:0 0 12px rgba(255,216,74,.5)}.vs-sub{text-align:center;font-size:.72rem;margin:0 0 .5rem}.vs-rows{display:flex;flex-direction:column;gap:6px}.vs-row{display:grid;grid-template-columns:1fr 46px 1fr;align-items:stretch;height:84px;position:relative}.vs-l,.vs-r{position:relative;display:flex;align-items:center;gap:.4rem;overflow:hidden;color:#fff;border:0;font:inherit;min-width:0}.vs-l{justify-content:flex-start;background:linear-gradient(90deg,#4a0710,#d01d2c 70%,#ff3b47);clip-path:polygon(0 0,100% 0,88% 100%,0 100%);padding-right:12%}.vs-r{justify-content:flex-end;background:linear-gradient(90deg,#3f7bff,#1d4fe0 30%,#0a1f6b);clip-path:polygon(12% 0,100% 0,100% 100%,0 100%);padding-left:12%;cursor:pointer;text-align:right}.vs-r:not([disabled]):hover{filter:brightness(1.15)}.vs-row.next .vs-r{box-shadow:inset 0 0 0 3px #ffd84a}.vs-row.next .vs-r:not(:has(.vs-art)){animation:vsPulse 1.2s ease-in-out infinite}@keyframes vsPulse{50%{filter:brightness(1.35)}}.vs-mid{display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:900;font-size:1.35rem;font-style:italic;color:#fff;  text-shadow:-2px 0 0 #d01d2c,2px 0 0 #1d4fe0,0 0 10px rgba(255,255,255,.4);z-index:2}.vs-mid small{font-size:.58rem;font-style:normal;text-shadow:none;color:#c9c0dc}.vs-art{position:relative;flex:0 0 74px;height:84px;overflow:hidden}.vs-art img{position:absolute;left:50%;top:2px;height:235%;transform:translateX(-50%);max-width:none}.vs-art canvas{position:absolute;left:50%;top:-4px;width:150px;height:150px;transform:translateX(-50%);image-rendering:auto}.vs-tx{display:flex;flex-direction:column;min-width:0;line-height:1.15}.vs-tx b{font-size:.9rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 2px 0 rgba(0,0,0,.45)}.vs-tx em{font-style:normal;font-size:.7rem;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:.95}.vs-tx small{font-size:.64rem;opacity:.85;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.vs-empty b{font-size:.85rem;opacity:.95}.vs-row.done .vs-l,.vs-row.done .vs-r{cursor:default}.vs-row.done .vs-l.lost,.vs-row.done .vs-r.lost{filter:grayscale(1) brightness(.72)}.vs-st{position:absolute;top:50%;transform:translate(-50%,-50%) rotate(-10deg);pointer-events:none;box-shadow:0 2px 8px rgba(0,0,0,.6);font-style:normal;font-weight:900;font-size:1.05rem;letter-spacing:.06em;  padding:.05rem .45rem;border:3px solid currentColor;border-radius:4px;background:rgba(0,0,0,.55);z-index:3}.vs-st.vsl{left:11%}.vs-st.vsr{left:89%}.vs-st.w{color:#ffd84a}.vs-st.l{color:#ff6a6a}.vs-st.d{color:#d8d8d8}.rg-stars i{font-style:normal;color:#5a4a4a;font-size:1rem;letter-spacing:1px}.rg-stars i.on{color:#ffd84a;text-shadow:0 0 6px rgba(255,216,74,.6)}.rg-leg .kv-row{align-items:center}.vs-pick{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px;margin:.5rem 0}.vs-pc{display:flex;flex-direction:column;align-items:center;gap:2px;padding:0 0 .4rem;border:0;color:#fff;font:inherit;cursor:pointer;  background:linear-gradient(180deg,#2a5bf0,#0d2478);box-shadow:inset 0 0 0 2px rgba(255,255,255,.15)}.vs-pc.on{box-shadow:inset 0 0 0 3px #ffd84a}.vs-pc[disabled]{filter:grayscale(1) brightness(.55);cursor:default}.vs-pc .vs-art{flex:none;width:100%;height:96px}.vs-pc small{font-size:.66rem;opacity:.85}@media (prefers-reduced-motion:reduce){.vs-row.next .vs-r{animation:none}}.rg-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:.75rem}
.rg-reg{border-top:6px solid var(--rc);position:relative}.rg-reg h3{margin:.1rem 0 0}.rg-reg h3::first-letter{text-transform:uppercase}.rg-champ{font-size:.85rem;opacity:.85;margin-bottom:.5rem}
.rg-prov{display:flex;align-items:center;justify-content:space-between;gap:.5rem;padding:.35rem 0;border-bottom:1px dashed rgba(0,0,0,.15)}
.rg-prov:last-child{border-bottom:0}.rg-prov small{opacity:.7}.rg-fin{opacity:.9}.rg-miss{display:block;color:#d4688f;opacity:1!important}.rg-belt{color:#b8860b;font-weight:700}
.rg-trip{border-left:6px solid var(--gold,#d9a21b)}.rgt-list{display:grid;gap:.5rem}.rg-step{display:inline-block;background:#d9a21b;color:#1b1230;font-weight:700;padding:.1rem .5rem;margin:.2rem 0}.rg-finbtn{display:grid;width:100%;margin-top:6px;text-align:left;background:#7a1020;color:#fff;box-shadow:inset 0 0 0 2px #ffcf4a}.rg-finbtn small{opacity:.85}.rg-finbtn.hot{animation:finb 1s steps(2) infinite}.rg-nstrip{display:grid;grid-template-columns:auto 1fr auto;gap:.6rem;align-items:center;background:#0d0a12;color:#eee;border:3px solid #b3141f;padding:.55rem .7rem;margin:0 0 .7rem}.rg-nstrip:not(.won){animation:finb 1.2s steps(2) infinite}.rg-nstrip.won{border-color:#d9a21b;animation:none}.rg-nstrip b{display:block;color:#ff6b6b}.rg-nstrip.won b{color:#ffd36a}.rg-nstrip small{display:block;opacity:.8;font-size:.8em}.rg-ncard{font-size:1.9rem;line-height:1;color:#ff3b3b}.rg-nstrip.won .rg-ncard{color:#ffd36a}.rg-nwait{text-align:right;font-weight:700;color:#ffb0b0}.rg-nbtn{white-space:nowrap}@keyframes finb{50%{box-shadow:inset 0 0 0 2px #ffcf4a,0 0 0 4px #ff3b55}}
.lb-head,.lb-row{display:grid;grid-template-columns:1.6em 2.6em 1fr auto 2.6em;gap:.4rem;align-items:center}.lb-head{font-size:.75rem;opacity:.7;padding:0 .3rem}.lb-row{padding:.3rem;border-left:4px solid var(--rc);margin:3px 0;background:rgba(0,0,0,.14)}.lb-row.us{background:rgba(255,207,74,.14);box-shadow:inset 0 0 0 1px #ffcf4a}
.lb-n{font-weight:700;text-align:center}.lb-mv{font-style:normal;font-size:.72rem;opacity:.7}.lb-mv.up{color:#7aff9a;opacity:1}.lb-mv.dn{color:#ff7a6a;opacity:1}.lb-mv.new{color:#ffcf4a;opacity:1}
.lb-who{display:flex;align-items:center;gap:.35rem;min-width:0}.lb-who>span{display:grid;min-width:0}.lb-who small{opacity:.7;font-size:.72rem}.lb-who img{width:26px;height:26px}
.lb-rec{display:grid;justify-items:end;font-size:.82rem}.lb-rec small{opacity:.7;font-size:.7rem}.lb-fm{display:flex;gap:1px}.lb-fm .fm{font-size:.62rem;padding:0 2px}.fm.W{background:#2f8a4f}.fm.L{background:#8a2f3a}.fm.D{background:#6a6a7a}.lb-pts{text-align:right;color:var(--gold,#ffcf4a);font-size:1.05rem}
.rg-path{display:grid;gap:.45rem}.rg-path h3{margin:0}.rgp-row{border-left:4px solid var(--rc);background:rgba(0,0,0,.18);padding:.45rem .55rem}.rgp-h{display:flex;align-items:center;gap:.5rem;font-size:.92rem}.rgp-h b{min-width:4.6em}.rgp-h em{display:inline-flex;gap:4px}.rgp-h em i{width:10px;height:10px;border:2px solid var(--rc);box-sizing:border-box}.rgp-h em i.on{background:var(--rc)}.rgp-h span{margin-left:auto;text-align:right;font-size:.85rem}.rgp-row.lock{opacity:.62}.rgp-row .ep-line{margin:.35rem 0 0;font-size:.82rem}.rg-path .mfoot{display:flex;gap:.5rem;margin:0}.rg-path .mfoot .btn{flex:1}.rgt-lock small{opacity:.8}.rg-more summary{padding:.6rem .3rem;cursor:pointer}@media (prefers-reduced-motion:reduce){.rg-finbtn.hot,.rg-nstrip{animation:none}}.rg-pairtag small{color:#ffd36a}.rgt-dev{margin-top:.6rem;padding:.5rem;border:2px dashed #8fd3ff;display:grid;gap:.4rem}.rgt-dev>div{display:flex;flex-wrap:wrap;gap:5px;align-items:center}.rgt-dev small{opacity:.75;margin-right:4px}.rgt-reg{border-left:6px solid var(--rc);padding:.3rem .5rem;background:rgba(0,0,0,.12)}.rgt-pv{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}.rgt-pv .btn{display:grid;text-align:left}.rgt-pv .btn small{opacity:.75}.rg-load{position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;background:#07040c url(${ASSET}bg_naka_underground.webp) center/cover}.rgl-in{background:rgba(8,4,10,.82);box-shadow:inset 0 0 0 3px #c41d33;padding:1rem 1.2rem;max-width:min(90vw,520px);display:grid;gap:.6rem;color:#f3e9ff}.rgl-in b{color:#ff5a6c;font-size:1.2rem}.rgl-in p{margin:0;line-height:1.5}.rgl-bar{height:10px;background:#2a0d14;box-shadow:inset 0 0 0 2px #5a1520}.rgl-bar i{display:block;height:100%;width:0;background:#e0283c;transition:width .2s}.fprep3{display:grid;gap:6px;margin:.4rem 0}.fprep3 h4{margin:0;color:#ff7a8a}.fprep3 .btn{text-align:left;display:grid;justify-items:start;padding:.5rem .8rem}.fprep3 .btn.gold{box-shadow:inset 0 0 0 3px #ffcf4a}.fprep3 .btn small{opacity:.8}.rg-show{position:fixed;inset:0;z-index:9000;background:#07040c;display:flex;align-items:center;justify-content:center}.rgs-in{position:relative;width:min(100vw,960px)}.rg-show canvas{width:100%;height:auto;display:block;image-rendering:auto}.rgs-cap{min-height:3.2em;padding:.7rem 1rem;color:#f3e9ff;font-size:1.05rem;line-height:1.5;background:linear-gradient(180deg,#1a1028,#0d0815);border-top:3px solid #ff4d6d}.rgs-skip{position:absolute;top:.5rem;right:.5rem}.rg-quick{display:grid;grid-template-columns:auto 1fr;column-gap:.5rem;align-items:center;margin:.6rem 0;cursor:pointer}.rg-quick small{grid-column:2}.rg-pick{display:flex;flex-wrap:wrap;gap:.4rem;margin:.4rem 0}
.rg-pick button{display:flex;align-items:center;gap:.35rem}.rg-pick button[aria-pressed="true"]{outline:3px solid var(--gold,#d9a21b)}
.rg-bill .kv-row{padding:.15rem 0}.rg-fuel.cheap{color:#2f8a50}.rg-fuel.high{color:#c8283c}
#rdcv{width:100%;height:auto;image-rendering:pixelated;background:#1b1530;box-shadow:inset 0 0 0 2px var(--line)}
.rd-play{width:min(560px,100%)}
.rd-say{display:flex;gap:10px;align-items:flex-start;min-height:92px;padding:10px 12px 22px;position:relative;background:var(--bg1,#231c3a);cursor:pointer}
.rd-say img{width:56px;height:56px;object-fit:cover;object-position:top;flex:none;box-shadow:inset 0 0 0 2px #4a3f6b}
.rd-say b{display:block;color:var(--gold)}.rd-say p{margin:2px 0 0;line-height:1.5}.rd-say.nar p{font-style:italic;color:#d8d0ec}
.rd-say small{position:absolute;right:10px;bottom:4px;font-size:11px;color:var(--muted)}
.rd-car{display:grid;justify-items:center;gap:2px}.rd-car small{color:var(--muted);font-size:12px}
.rd-fuel{display:grid;grid-template-columns:auto 1fr;gap:4px 8px;align-items:center}.rd-fuel b{grid-column:1/-1;text-align:center;font-size:14px}.rd-pump{font-size:22px}
.rd-gauge{position:relative;height:12px;background:linear-gradient(90deg,#3f9a4f 0 33%,#e0b41b 33% 66%,#d23246 66%);box-shadow:inset 0 0 0 2px #120c1c}
.rd-gauge i{position:absolute;top:-4px;width:4px;height:20px;margin-left:-2px;background:#fff;box-shadow:0 0 0 1px #120c1c}
.rd-fuel.cheap b{color:#7fd88a}.rd-fuel.high b{color:#ff8f8f}
.rd-bill{display:grid;gap:2px;padding:8px 10px}.rd-bill .kv-row{font-size:13px}.rd-total{border-top:1px dashed #4a3f6b;padding-top:4px;margin-top:2px}
.rd-seg{display:flex;flex-wrap:wrap;gap:4px;justify-content:center}#roadtrip{background:#0a0616}`;document.head.appendChild(st);},
  fuelLine(G){const ft=roadFuelOf(roadCarKey(G)),p=roadFuel(G,gameWeek(G),ft),b=roadFuelBand(p,ft);
    return `<p class="meta">ราคาน้ำมันสัปดาห์นี้ <b class="rg-fuel ${b}">฿${p.toFixed(2)}/ลิตร · ${b==="cheap"?"ถูก":b==="high"?"แพง":"ปกติ"}</b> · ${esc(roadFuelHint(G))}</p>`;},
  /* ---------- v1.91.78 (Man): the regional tab is a ranking board like the sub-district/district/province tables ----------
     points per bout (win 3 · win inside the distance +1 · draw 1), each fighter's record, rank up/down by week; the province and
     regional champions also fight each other on the circuit, two bouts a week */
  lb(G){const R=G.region,ed=R.edition||1;if(!R.lb||R.lb.ed!==ed){const L={ed,pts:{},w:{},l:{},d:{},ko:{},form:{},prev:{},log:[]};R.lb=L;
      for(const r of RG_ORDER){for(const p of RG[r].prov){const P=R.pc&&R.pc[p],k="pc:"+p;L.pts[k]=0;L.w[k]=0;L.l[k]=0;L.ko[k]=0;
          for(const x of (P&&P.path)||[]){L.pts[k]+=3+(x.m==="ko"?1:0);L.w[k]++;if(x.m==="ko")L.ko[k]++;}}
        const k="rc:"+r;L.pts[k]=9;L.w[k]=3;L.l[k]=0;L.ko[k]=1;}
      /* a save already part-way through: count the belts and cups our fighters have won since the chapter opened */
      for(const h of G.honors||[]){if(!G.F[h.id]||G.F[h.id].camp!=="player")continue;if(h.season&&((h.season-1)*52+(h.week||1))<(R.startAbs||0))continue;const n=h.kind==="rgbelt"?1:/^rg_/.test(h.kind)?2:0;if(!n)continue;
        for(const o of [L.pts,L.w,L.l,L.d,L.ko])if(o[h.id]==null)o[h.id]=0;L.pts[h.id]+=3*n;L.w[h.id]+=n;}
      this.lbRank(G,true);}
    return R.lb;},
  lbKeys(G){const L=this.lb(G);return Object.keys(L.pts).filter(k=>!/^(pc|rc):/.test(k)?G.F[k]&&G.F[k].camp==="player":true);},
  lbName(G,k){if(k.startsWith("pc:")){const d=k.slice(3);return {n:this.oppName(G,d),c:`แชมป์จังหวัด${ROAD_DEST[d]?ROAD_DEST[d].name:""}`,col:RG[ROAD_DEST[d].r].col};}
    if(k.startsWith("rc:")){const r=k.slice(3);return {n:RG[r].champ,c:`แชมป์${RG[r].name}`,col:RG[r].col,rc:1};}
    const f=G.F[k];return {n:f?f.name:k,c:"ค่ายศิริชัย",us:1,f};},
  lbSorted(G){const L=this.lb(G);return this.lbKeys(G).sort((a,b)=>(L.pts[b]||0)-(L.pts[a]||0)||(L.w[b]||0)-(L.w[a]||0)||(L.l[a]||0)-(L.l[b]||0)||a.localeCompare(b));},
  lbRank(G,snap){const L=G.region.lb;if(!L)return;if(snap){L.prev={};this.lbSorted(G).forEach((k,i)=>L.prev[k]=i+1);}},
  lbAdd(G,a,b,res,stop){if(!a||!b)return;const L=this.lb(G),one=(k,r)=>{for(const o of [L.pts,L.w,L.l,L.d,L.ko])if(o[k]==null)o[k]=0;
      if(r==="W"){L.pts[k]+=3+(stop?1:0);L.w[k]++;if(stop)L.ko[k]++;}else if(r==="L")L.l[k]++;else{L.pts[k]+=1;L.d[k]++;}(L.form[k]=L.form[k]||[]).push(r||"D");if(L.form[k].length>5)L.form[k].shift();};
    const ra=res==="W"?"W":res==="L"?"L":"D",rb=ra==="W"?"L":ra==="L"?"W":"D";one(a,ra);one(b,rb);
    L.log.unshift({wk:G.week,ss:G.season||1,a,b,r:ra,stop:!!stop,pa:ra==="W"?3+(stop?1:0):ra==="D"?1:0,pb:rb==="W"?3+(stop?1:0):rb==="D"?1:0});if(L.log.length>14)L.log.length=14;},
  lbWeek(G){const R=G.region,now=gameWeek(G),L=this.lb(G);if(L.simWk===now)return;L.simWk=now;this.lbRank(G,true);
    const bots=Object.keys(L.pts).filter(k=>/^(pc|rc):/.test(k)),rng=mulberry32((G.seed||1)*7+now*131+(R.edition||1)*17);
    for(let n=0;n<2&&bots.length>1;n++){const a=bots[Math.floor(rng()*bots.length)];let b=bots[Math.floor(rng()*bots.length)];if(a===b)continue;
      const sa=a.startsWith("rc:")?1.6:1,sb=b.startsWith("rc:")?1.6:1,pw=sa/(sa+sb),x=rng(),res=x<pw*.94?"W":x<.94?"L":"D";this.lbAdd(G,a,b,res,rng()<.35);}},
  boardHTML2(G){const R=G.region,L=this.lb(G),S=this.lbSorted(G);
    const mv=k=>{const p=L.prev[k],c=S.indexOf(k)+1;return !p?`<i class="lb-mv new">ใหม่</i>`:p>c?`<i class="lb-mv up">▲${p-c}</i>`:p<c?`<i class="lb-mv dn">▼${c-p}</i>`:`<i class="lb-mv">–</i>`;};
    const rows=S.map((k,i)=>{const N=this.lbName(G,k),fm=(L.form[k]||[]).map(x=>`<b class="fm ${x}">${x==="W"?"ช":x==="L"?"พ":"ส"}</b>`).join("");
      return `<div class="lb-row ${N.us?"us":""}" style="--rc:${N.col||"#c8283c"}"><span class="lb-n">${i+1}</span>${mv(k)}<span class="lb-who">${N.f?faceImg(N.f,"sm"):""}<span><b>${esc(N.n)}</b><small>${esc(N.c)}</small></span></span><span class="lb-rec">${L.w[k]||0}-${L.l[k]||0}${L.d[k]?`-${L.d[k]}`:""}<small>${L.ko[k]?`KO ${L.ko[k]}`:""}</small><span class="lb-fm">${fm}</span></span><b class="lb-pts">${L.pts[k]||0}</b></div>`;}),top=rows.filter((x,i)=>i<5||this.lbName(G,S[i]).us).join(""),rest=rows.filter((x,i)=>!(i<5||this.lbName(G,S[i]).us)).join("");
    const nm=k=>esc(this.lbName(G,k).n);
    const log=L.log.length?L.log.slice(0,10).map(x=>`<div class="kv-row"><span><small>สัปดาห์ ${x.wk}</small> ${nm(x.a)} <b>${x.r==="W"?"ชนะ":x.r==="L"?"แพ้":"เสมอ"}</b> ${nm(x.b)}${x.stop&&x.r!=="D"?" <small>(ก่อนครบยก)</small>":""}</span><span class="num">+${x.pa} / +${x.pb}</span></div>`).join(""):`<p class="meta">ยังไม่มีไฟต์ในครั้งนี้</p>`;
    return `<section class="px card rg-head"><div><h3>ตารางคะแนนศึกชิงเจ้าสี่ภาค</h3><span class="meta">ครั้งที่ ${R.edition||1}${this.nextEdTxt(G)}</span></div>
      <p class="meta">ชนะ 3 แต้ม · ชนะก่อนครบยก +1 · เสมอ 1 · แชมป์จังหวัดกับแชมป์ภาคชกกันเองสัปดาห์ละ 2 ไฟต์ · ลูกศรเทียบกับต้นสัปดาห์</p>
      ${this.overTime(G)?`<p class="meta redt">ศึกครั้งนี้หมดเวลาแล้ว</p>`:""}</section>
      <section class="px card"><div class="lb-head"><span>#</span><span></span><span>นักมวย</span><span>สถิติ</span><span>แต้ม</span></div>${top}${rest?`<details class="rg-more"><summary>ดูอันดับทั้งหมด</summary>${rest}</details>`:""}</section>
      <section class="px card"><h4>ไฟต์ล่าสุด</h4>${log}</section>`;},
  html(){this.css();
    if(!G.region){const t=(G.honors||[]).filter(h=>h.kind==="province").length;
      return `<section class="px card"><h3>ศึกชิงเจ้าสี่ภาค</h3><p>ทัวร์นาเมนต์ระดับประเทศจะส่งจดหมายเชิญมา เมื่อจบ Arc 3 และค่ายได้แชมป์จังหวัดครบ 2 ครั้ง</p>
       <div class="kv-row"><span>แชมป์จังหวัด</span><b>${Math.min(2,t)} / 2</b></div>
       ${!REGION_LIVE?`<div class="mfoot"><button class="btn gold" data-act="rgdevstart">เปิดบทเลย (โหมดทดสอบ)</button></div>`:""}</section>`;}
    rgApply(G);const R=G.region,T=R.trip,cups=(R.cups||[]).length,belts=this.beltTotal(G),nx=T?null:this.tripWeek(G);
    const tripCard=T?`<section class="px card rg-trip"><h3>ทริปที่นัดไว้</h3><div class="kv-row"><span>${esc(ROAD_DEST[T.dest].name)} · ${esc(RG[ROAD_DEST[T.dest].r].name)}</span><b>สัปดาห์ ${T.wk}</b></div>
       <div class="kv-row"><span>นักมวย</span><b>${G.F[T.fid]?esc(G.F[T.fid].name):"-"}</b></div><div class="kv-row"><span>คู่ชก</span><b>${G.F[T.opp]?esc(G.F[T.opp].name):"-"}</b></div>
       <div class="kv-row"><span>ค่าเดินทาง (จ่ายแล้ว)</span><b class="num">${fmt(T.cost)}</b></div>
       <p class="meta">สัปดาห์นั้นทั้งค่ายไปด้วยกัน จึงไม่รับไฟต์อื่น</p><div class="mfoot"><button class="btn" data-act="rgcancel">ยกเลิกทริป (คืนเงิน)</button></div></section>`:"";
    const regs=RG_ORDER.map(r=>{const C=RG[r],b=R.belts[r]||{},n=this.beltCount(G,r),ch=R.champ[r]||{},F=ROAD_DEST[C.fin];
      const rows=C.prov.map(p=>{const D=ROAD_DEST[p],got=b[p],nights=roadNights(D.km);
        const P=R.pc&&R.pc[p];return `<div class="rg-prov"><span><b>${esc(D.name)}</b> <small>${D.km} กม. · ${nights?`ค้าง ${nights} คืน`:"ไปกลับวันเดียว"}</small>${P?this.histHTML(P,p,`แชมป์จังหวัด: ${rgNm(P,p)}`):""}</span>${got?`<span class="rg-belt">${rgPx("belt")}ได้เข็มขัด${R.hardB&&R.hardB[p]?" 👑":""}</span>`:`<button class="btn sm${T||!nx?"":" primary"}" data-act="rgplan" data-v="${p}" ${T||!nx?"disabled":""}>วางแผน</button>`}</div>`;}).join("");
      const fin=this.finRow(r);
      return `<section class="px card rg-reg" style="--rc:${C.col}"><h3>${esc(C.name)}</h3><div class="rg-champ">แชมป์ภาค: <b>${esc(C.champ)}</b> · ${esc(C.nick)}${R.nc&&R.nc[r]?this.histHTML(R.nc[r],R.nc[r].home,"ประวัติแชมป์ภาคคนใหม่"):""}</div>${rows}${fin}</section>`;}).join("");
    return `${this.pathHTML(G)}${!R.gala?`<p class="meta rg-gala">${rgPx("party")}งานเปิดตัวศึกชิงเจ้าสี่ภาคที่กรุงเทพฯ ${R.galaAbs!=null&&gameWeek(G)<R.galaAbs?"จัดปลายสัปดาห์หน้า":"จัดปลายสัปดาห์นี้"} · ทั้งค่ายได้รับเชิญ</p>`:""}${this.nagaStrip(G)}${this.boardHTML2(G)}${rgTierHTML(G)}
     ${!REGION_LIVE?`<p class="meta">โหมดทดสอบ: <button class="btn sm" data-act="rggala" data-v="gala">ดูงานเปิดตัว</button> <button class="btn sm" data-act="rgclosetest">ดูพิธีปิด</button> ไฟต์ใต้ดินทดสอบ (กติกาเปิด): ${NL_ORDER.map(k=>`<button class="btn sm" data-act="nltest" data-v="${k}">${esc(NL[k].name)}</button>`).join(" ")}${(R.cups||[]).length?` <button class="btn sm" data-act="rggala" data-v="c1">ดูฉากซองเขียว</button>`:""}</p>`:""}${!REGION_LIVE?`<details class="rg-dev"><summary>โหมดทดสอบ: การ์ดเดิม</summary>${this.finalCard(G)}${this.legendCard(G)}<div class="rg-grid">${regs}</div></details>`:""}`;},
  /* v1.91.85 (Man): the warehouse 5v5 also sits as a strip on the regional tab (not only in the black letter); after the first win it opens the other levels */
  nagaStrip(G){const R=G.region,F=R&&R.final;if(!F)return "";const now=gameWeek(G);
    if(!F.won){const ready=now>=F.abs;
      return `<div class="px rg-nstrip"><span class="rg-ncard">${rgPx("card")}</span><span><b>ไฟต์ใต้ดิน 5 ต่อ 5 · นาคาลีก</b><small>โกดังเก่าท่าเรือคลองเตย · กติกาเปิด · ชนะ 3 ใน 5${F.tries?` · ท้ามาแล้ว ${F.tries} ครั้ง`:""}</small></span>${ready?`<button class="btn red rg-nbtn" data-act="rgfline">ไปโกดัง ▸</button>`:`<span class="rg-nwait">ไปได้สัปดาห์ ${((F.abs-1)%52)+1}<small>อีก ${F.abs-now} สัปดาห์</small></span>`}</div>`;}
    return `<div class="px rg-nstrip won"><span class="rg-ncard">${rgPx("card")}</span><span><b>ไฟต์ใต้ดิน 5 ต่อ 5 · ชนะแล้ว ${esc(F.score||"")}</b><small>เลือกระดับต่อไป</small></span><span class="rg-nlv"><button class="btn gold rg-nbtn" data-act="rglegopen">✦ ระดับตำนาน ▸</button></span></div>`;},
  /* quick trips: only once the region's first meeting and this province's own story have been seen */
  /* v1.91.50 (playtest): a champion coming to visit shows on the home screen too — it was easy to miss on the regional tab */
  visitBanner(G){const R=G.region;if(!R||!R.champ)return "";const r=RG_ORDER.find(x=>R.champ[x]&&R.champ[x].visit==="due");if(!r)return "";const cid=this.champId[r];
    return `<button class="px newfighter" data-act="rgvisit" data-v="${r}"><span class="newb">NEW!</span>${G.F[cid]?`<img src="${faceSrc(cid,"happy")}" alt="">`:""}<span><b>${esc(RG[r].champ)}มาเยือนค่าย</b><small>แตะเพื่อต้อนรับ · มาได้ถึงก่อนนัดที่ 2 เท่านั้น</small></span><span class="chev">▸</span></button>`;},
  canQuick(G,dest){const R=G.region,D=ROAD_DEST[dest];if(!R||!D)return false;return !!((R.arrived||{})[D.r])&&!(RG_TRIPX[dest]&&!((R.tx||{})[dest]))&&!(RG_PROV[dest]&&!((R.provMet||{})[dest]))&&!(RG_SIDE[D.r]&&!((R.side||{})[D.r]||{}).won&&!(R.joined&&R.joined[RG_SIDE[D.r].cid]));},
  /* v1.91.82 (Man): two popups — first who comes along (seats), then who fights (from those on board) with the bill */
  planHTML(dest){const D=ROAD_DEST[dest],C=RG[D.r],wk=this.tripWeek(G);if(!wk)return `<h2>${esc(D.name)}</h2><p>ปีนี้ไม่มีสัปดาห์ว่างให้เดินทางแล้ว</p>`;
    const RD=this.riders(G,wk),max=roadSeats(G),cand=roster(G).filter(f=>!f.injury||f.injury<3);
    if(!UI.rgParty){const pr=this.pairDue(G,dest);UI.rgParty=[...cand].sort((a,b)=>(b.id===pr)-(a.id===pr)||(b.bond||0)-(a.bond||0)).map(f=>f.id).slice(0,max);}
    UI.rgParty=UI.rgParty.filter(id=>cand.some(f=>f.id===id)).slice(0,max);
    const head=`<h2>${esc(D.name)} <small class="meta">· ${esc(C.name)}</small></h2>
     <p class="meta">เดินทางสัปดาห์ <b>${wk}</b> · ${D.km} กม. · ${roadNights(D.km)?`ค้าง ${roadNights(D.km)} คืน`:"ไปกลับวันเดียว"} · ${((G.region.belts||{})[D.r]||{})[dest]?`ได้เข็มขัดแล้ว · ไปเที่ยว + <b>ศึกเวทีท้องถิ่น</b> (น็อกเอาต์ 3 ไฟต์ คู่ชกสุ่ม รางวัลทุกไฟต์ที่ชนะ)`:`คู่ชก: <b>${esc(this.oppName(G,dest))}</b> แชมป์ประจำจังหวัด`}</p>`;
    if((UI.rgStep||1)===1){const okF=UI.rgParty.some(id=>RD.some(f=>f.id===id));
      return `${head}<p class="rg-step">ขั้นที่ 1/2 · ใครไปด้วย</p>
       <p class="meta">${roadCarKey(G)==="none"?`ยังไม่มีรถค่าย · นั่งรถทัวร์ไปกี่คนก็ได้ จ่ายค่าตั๋วรายหัว · เลือกแล้ว ${UI.rgParty.length} คน`:`${esc(roadCarName(roadCarKey(G)))} · ${(ROAD_CAR[roadCarKey(G)]||{}).seats} ที่นั่ง (ผู้จัดการขับ${roadCoachIn(G)?" · ครูแดง 1 ที่":""}) · นักมวยไปได้ <b>${max}</b> คน · เลือกแล้ว ${UI.rgParty.length}/${max}`}</p>
       ${roadCoachAvail(G)?`<div class="rg-pick"><button class="btn sm" data-act="rgcoach" aria-pressed="${roadCoachIn(G)}"><img class="face sm" src="${faceSrc("coach","happy")}" alt="">ครูแดง <small>${roadCoachIn(G)?"ไปด้วย · ดูเทปให้ แนะนำมุมเวที":"อยู่ค่าย · ทริปนี้ไม่มีคำแนะนำ"}</small></button></div>`:`<p class="meta">ครูแดงลาอยู่ · ทริปนี้ไม่มีคำแนะนำ</p>`}
       <div class="rg-pick">${cand.map(f=>{const on=UI.rgParty.includes(f.id),full=!on&&UI.rgParty.length>=max,pr=this.pairDue(G,dest)===f.id,fit=RD.some(x=>x.id===f.id);
         return `<button class="btn sm${pr?" rg-pairtag":""}" data-act="rgparty" data-v="${f.id}" aria-pressed="${on}" ${full?"disabled":""}>${faceImg(f,"sm")}${esc(f.name)}${fit?"":` <small>${f.injury?`เจ็บอีก ${f.injury} สัปดาห์ · ไปเชียร์`:"ชกไม่ได้"}</small>`}${pr?` <small>${rgPx("chat")}มีเรื่องกับ${esc(C.champ)}</small>`:""}</button>`;}).join("")}</div>
       ${okF?"":`<p class="redt">ต้องมีนักมวยที่พร้อมชกไปด้วยอย่างน้อย 1 คน</p>`}
       <div class="mfoot"><button class="btn" data-act="${UI.rgNow?"rgtravel":"closeModal"}">${UI.rgNow?"◂ กลับ":"ไว้ก่อน"}</button><button class="btn primary" data-act="rgstep" data-v="2" ${okF?"":"disabled"}>ถัดไป · เลือกคนขึ้นชก ▸</button></div>`;}
    const R=RD.filter(f=>UI.rgParty.includes(f.id));if(!UI.rgFid||!R.some(f=>f.id===UI.rgFid))UI.rgFid=R[0]?R[0].id:null;
    const abs=this.base(G)+wk,P=roadPlan(G,dest,null,abs),now=!!UI.rgNow;
    /* v1.91.195 (playtest): the bill warns when the trip leaves the camp only a few weeks of running costs */
    const me=UI.rgFid&&G.F[UI.rgFid],poor=G.cash<P.total,line=(k,v)=>v?`<div class="kv-row"><span>${k}</span><b class="num">${fmt(v)}</b></div>`:"";
    return `${head}<p class="rg-step">ขั้นที่ 2/2 · ใครขึ้นชก</p>
     ${R.length?`<div class="rg-pick">${R.map(f=>`<button class="btn sm" data-act="rgfid" data-v="${f.id}" aria-pressed="${f.id===UI.rgFid}">${faceImg(f,"sm")}${esc(f.name)} <small>Lv.${f.lvl||1}</small></button>`).join("")}</div>`:`<p class="redt">ไม่มีนักมวยที่พร้อมชกในคนที่ไป</p>`}
     <p class="meta">ไปด้วย: ${UI.rgParty.map(id=>esc(G.F[id]?G.F[id].name:"")).join(" · ")}</p>
     <h3>ค่าเดินทาง ไป-กลับ</h3><div class="rg-bill"><div class="kv-row"><span>รถ</span><b>${esc(roadCarName(P.car))}</b></div>
      ${line(`${P.ft==="ev"?"ไฟฟ้า":"น้ำมัน"} ${Math.round(P.litres)} ${P.unit||"ลิตร"} × ฿${P.price.toFixed(2)}`,P.fuel)}${line("ทางด่วน",P.toll)}${line(`ตั๋วรถทัวร์ × ${P.onBus}`,P.bus)}${line(`ที่พัก ${P.nights} คืน`,P.lodge)}${line(`ค่ากิน × ${P.people}`,P.food)}
      <div class="kv-row"><span><b>รวม</b></span><b class="num ${poor?"redt":"goldt"}">${fmt(P.total)}</b></div><div class="kv-row"><span>เงินค่ายหลังจ่าย</span><b class="num ${poor?"redt":""}">${fmt(G.cash-P.total)}</b></div></div>
      ${(()=>{const net=typeof weeklyNet==="function"?weeklyNet(G):0,left=G.cash-P.total;return !poor&&net<0&&left<-net*4?`<p class="redt">หลังทริปเงินเหลือพอจ่ายค่าค่ายได้อีกราว ${Math.max(0,Math.floor(left/-net))} สัปดาห์ (รายจ่ายสุทธิ ${fmt(-net)}/สัปดาห์) · ระวังติดลบ</p>`:"";})()}
     <p class="meta">ไปด้วยกัน ${P.people} คน (รวมผู้จัดการ${roadCoachIn(G)?"และครูแดง":""}) · คนที่อยู่ค่ายซ้อมตามโปรแกรมเดิม · สัปดาห์นั้นไม่รับไฟต์อื่น · ความล้าระหว่างทางราว +${P.fat} ต่อคน${P.car==="none"?" · ยังไม่มีรถประจำค่าย ต้องนั่งรถทัวร์ (แพงและล้ากว่า)":""}</p>
     ${this.canQuick(G,dest)?`<label class="rg-quick"><input type="checkbox" data-act="rgquick" ${G.region.quickPref?"checked":""}> ไปแบบรวบรัด <small class="meta">ข้ามฉากขับรถ คืนที่โรงแรม และร้านของฝาก · คืนที่ค้างนับเป็นพักผ่อน</small></label>`:""}
     <div class="mfoot"><button class="btn" data-act="rgstep" data-v="1">◂ ใครไปด้วย</button>${now&&wk===G.week?`<button class="btn primary" data-act="rggonow" data-v="${dest}" ${me&&!poor?"":"disabled"}>${poor?"เงินไม่พอ":"ออกเดินทางเลย ▸"}</button>`:`<button class="btn primary" data-act="rggo" data-v="${dest}" ${me&&!poor?"":"disabled"}>${poor?"เงินไม่พอ":"ยืนยันการเดินทาง"}</button>`}</div>
     ${now&&wk===G.week?`<p class="meta center">ออกเดินทางแล้วสัปดาห์นี้จะจบทันที (ซ้อมตามโปรแกรม → ขับรถ → โรงแรม → เวที)</p>`:""}`;},
  /* v1.91.76 (Man): the "travel" button at the camp vehicle — pick a province, then go this week */
  travelOk(G){const R=G.region;return !!(R&&R.belts&&regionOn()&&R.gala&&R.galaDone!==0);}, /* v1.91.93 (Man): the van stays on the road after the belts are won — holidays and the local ring */
  /* v1.91.78 (Man): once a region's four belts are in, its title match shows in the travel popup as a big blinking button */
  finBtn(G,r){const c=G.region.champ[r]||{};if(this.beltCount(G,r)<4||c.state==="won"||c.state==="locked")return "";const C=RG[r],hot=c.state==="letter"||(c.state==="series"&&c.visit==="due");
    return `<button class="btn rg-finbtn ${hot?"hot":""}" data-act="rgfinopen" data-v="${r}">${rgPx("vs")}นัดชิงแชมป์${esc(C.name)} · ${esc(C.champ)}<small>${c.state==="letter"?"เลือกนักมวยชิงแชมป์":c.state==="series"?`${c.w}-${c.l}${c.next?` · นัด ${c.next.n} สัปดาห์ ${c.next.wk}`:""}${c.visit==="due"?" · เธอจะแวะมาค่าย":""}`:c.state==="lost"?"รอคำท้าครั้งใหม่":"รอจดหมายนัด"}</small></button>`;},
  finHTML(r){const C=RG[r];return `<h2>${rgPx("vs")}ชิงแชมป์${esc(C.name)}</h2><div class="rg-reg" style="--rc:${C.col}">${this.finRow(r)}</div><div class="mfoot"><button class="btn" data-act="rgtravel">◂ กลับ</button></div>`;},
  /* v1.91.532 (Man 24 Dec: "systems open bit by bit, in step with the story map"): the first tournament opens region by region in the map's order —
     the next one once the one before it has two belts (never closes again; later editions are all open) */
  regOpen(G,r){const R=G.region,i=RG_ORDER.indexOf(r);if(!R)return false;if(i<1||rgEd(G)>1||R.close!=null||(R.cups||[]).includes(r)||this.beltCount(G,r)||(R.arrived||{})[r])return true;
    const pv=RG_ORDER[i-1];return this.beltCount(G,pv)>=2||(R.cups||[]).includes(pv);},
  regNeed(r){const i=RG_ORDER.indexOf(r);return i<1?"":`เก็บเข็มขัด${RG[RG_ORDER[i-1]].name}ให้ได้ 2 เส้นก่อน`;},
  /* the four regions at a glance on the regional tab: belts, the champion, her story, and the way out of the gate */
  pathHTML(G){const R=G.region;if(!R)return "";const ok=this.travelOk(G);
    const rows=RG_ORDER.map(r=>{const C=RG[r],n=this.beltCount(G,r),c=(R.champ||{})[r]||{},open=this.regOpen(G,r);
      if(!open)return `<div class="rgp-row lock" style="--rc:${C.col}"><div class="rgp-h"><b>${esc(C.name)}</b><span>${rgPx("lock")}${esc(this.regNeed(r))}</span></div></div>`;
      const st=c.state==="won"?`${rgPx("cup")}ได้ถ้วยแล้ว`:c.state==="series"?`${rgPx("vs")}ชิงแชมป์กับ${esc(C.champ)} ${c.w||0}-${c.l||0}`:c.state==="letter"?`${rgPx("mail")}พร้อมท้าชิง${esc(C.champ)}`:c.state==="lost"?"รอคำท้าครั้งใหม่":`เข็มขัด ${n}/4`;
      const pips=[0,1,2,3].map(i=>`<i class="${i<n||c.state==="won"?"on":""}"></i>`).join("");
      return `<div class="rgp-row" style="--rc:${C.col}"><div class="rgp-h"><b>${esc(C.name)}</b><em>${pips}</em><span>${st}</span></div>${typeof epLine==="function"?epLine(G,r):""}</div>`;}).join("");
    return `<section class="px card rg-path"><h3>เส้นทางสี่ภาค</h3>${rows}<div class="mfoot"><button class="btn" data-act="arcmap" data-v="4">แผนที่เนื้อเรื่อง</button><button class="btn primary" data-act="rgtravel" ${ok?"":"disabled"}>ออกเดินทาง ▸</button></div></section>`;},
  travelHTML(G){const R=G.region,wk=this.tripWeek(G),now=wk===G.week;
    if(R.trip){const T=R.trip,D=ROAD_DEST[T.dest];return `<h2>🚐 เดินทาง · ศึกชิงเจ้าสี่ภาค</h2><p>นัดเดินทางไป<b>${esc(D?D.name:"")}</b> สัปดาห์ ${T.wk} แล้ว · ${esc(G.F[T.fid]?G.F[T.fid].name:"")}ขึ้นชก</p><p class="meta">ถึงสัปดาห์นั้น กดจบสัปดาห์แล้วออกเดินทาง</p><div class="mfoot"><button class="btn" data-act="rgcancel">ยกเลิกทริป (คืนเงิน)</button><button class="btn primary" data-act="closeModal">ปิด</button></div>`;}
    const rows=RG_ORDER.map(r=>{const C=RG[r],B=(R.belts||{})[r]||{};if(!this.regOpen(G,r))return `<div class="rgt-reg rgt-lock" style="--rc:${C.col}"><b>${esc(C.name)}</b><small>${rgPx("lock")}${esc(this.regNeed(r))}</small></div>`;return `<div class="rgt-reg" style="--rc:${C.col}"><b>${esc(C.name)}</b><div class="rgt-pv">${C.prov.map(p=>{const D=ROAD_DEST[p];if(!D)return "";const got=!!B[p];
      return `<button class="btn sm ${got?"":"gold"}" data-act="rgtravelto" data-v="${p}">${esc(D.name)}<small>${got?`เที่ยว · เวทีท้องถิ่น`:`${D.km} กม.`}</small></button>`;}).join("")}</div>${this.finBtn(G,r)}</div>`;}).join("");
    return `<h2>🚐 เดินทาง · ศึกชิงเจ้าสี่ภาค</h2>${roadSignHTML(G)}<p class="meta">${!wk?"ปีนี้ไม่มีสัปดาห์ว่างให้เดินทางแล้ว":now?"เลือกจังหวัด แล้วออกเดินทางได้เลยสัปดาห์นี้":`สัปดาห์นี้ยังออกไม่ได้ · ไปได้สัปดาห์ ${wk} (จองไว้ก่อนได้)`}</p>
      <div class="rgt-list">${rows}</div>${G.devTravel?this.travelDevHTML(G):""}<div class="mfoot"><button class="btn" data-act="closeModal">ปิด</button></div>`;},
  /* v1.91.77 (Man): the travel test save (#demo=travel_test) gets a small test panel — swap the camp vehicle, send Kru Daeng on leave, reset */
  travelDevHTML(G){const cur=roadCarKey(G),cars=["none","tuktuk","citycar","pickup","songthaew","minibus","vipvan","evsuv","evvan","limo","tourbus"],away=!roadCoachIn(G);
    return `<div class="rgt-dev"><b>🧪 โหมดทดสอบการเดินทาง</b>
      <div><small>รถค่าย</small>${cars.map(k=>`<button class="btn sm ${k===cur?"gold":""}" data-act="rgtdev" data-v="car:${k}">${esc(roadCarName(k))} · ${Math.max(1,(k==="none"?4:ROAD_CAR[k].seats)-1-(away?0:1))} คน</button>`).join("")}</div>
      <div><button class="btn sm ${away?"gold":""}" data-act="rgtdev" data-v="coach">${away?"ครูแดงลาอยู่ (กดให้กลับ)":"ให้ครูแดงลา"}</button><button class="btn sm" data-act="rgtdev" data-v="reset">รีเซ็ต: ยกเลิกทริป · คืนเข็มขัด · เงิน ฿200,000</button><button class="btn sm" data-act="rgtdev" data-v="quick">${G.region.quickPref?"ปิด":"เปิด"}ไปแบบรวบรัด</button></div></div>`;}
};

/* round 11: the underground final — state, the region-page card, the line-up and the five bouts */
Object.assign(REGION,{
  /* v1.91.47 (playtest): three years in with a cup, no new challenge letters — the series in progress ends, then the closing ceremony comes (before, a player who always re-accepted at once never reached it) */
  overTime(G){const R=G.region;if(!R||(R.cups||[]).length>=4||rgEd(G)>=2)return false; /* later editions have no time limit */return R.close!=null||((R.cups||[]).length>=1&&gameWeek(G)>=(R.startAbs||0)+156);},
  closeDue(G){const R=G.region,now=gameWeek(G),cups=R.cups||[];if(R.close)return false;
    if(cups.length>=4){const last=R.champ[cups[3]];return now>=((last&&last.wonAbs)||0)+2;}
    /* the tournament runs its course without four cups: three years in, nothing in progress */
    return cups.length>=1&&now>=(R.startAbs||0)+156&&!RG_ORDER.some(r=>R.champ[r]&&R.champ[r].state==="series")&&!R.trip;},
  openFinal(G){const R=G.region,now=gameWeek(G);R.close=now;R.final={stage:"prep",abs:now+3,prep:null,tries:0,won:false,intelAbs:now+1};},
  /* v1.91.72 (Man): the black card is Krerk's own challenge — a black letter with a blinking red frame that is also the way into the warehouse */
  blackCard(G){const R=G.region,F=R.final;if(!F)return;const wk=((F.abs-1)%52)+1;
    const ps=R.closeDare?"\n\nป.ล. คืนนั้นคุณบอกให้ผมส่งนักมวยไปเจอค่ายคุณ ผมส่งไปห้าคน":R.closeFace?"\n\nป.ล. ลูกสาวผมไม่เคยถามชื่อใคร คืนนั้นเธอถามชื่อคุณ":"";
    addMail(G,{kind:"letter",tone:"black",bk:1,from:"เกริก นาคา",title:"การ์ดสีดำ",body:`ถึง ผู้จัดการค่ายศิริชัย\n\nสามปีที่ผมเป็นเจ้าภาพศึกชิงเจ้าสี่ภาค ผมรอแชมป์ทั้งสี่คนนั้นมาตลอด และคุณคือเหตุผลที่พวกเธอไม่มา\n\nงั้นมาพิสูจน์กันครับ ว่าค่ายที่สอนให้คนกล้าปฏิเสธ ยืนได้นานแค่ไหน\n\nห้าต่อห้า · โกดังโรงงานเครื่องดื่มเก่า ท่าเรือคลองเตย\nตั้งแต่สัปดาห์ที่ ${wk} เป็นต้นไป\nกติกาเปิด ทุ่มได้ ล็อกได้ · ไม่มีรางวัล ไม่มีสื่อ ไม่มีข้ออ้าง\n\nประตูเปิดรอทุกคืน ส่งนักมวยของคุณมา\n\n— เกริก นาคา${ps}`});},
  letterAct(m){const R=G.region,F=R&&R.final;if(!F)return "";if(m.lg)return `<button class="btn gold big" data-act="rglegopen">✦ เปิดระดับตำนาน ▸</button>`;if(F.won)return `<p class="meta center">ค่ายศิริชัยชนะไฟต์ใต้ดิน ${esc(F.score||"")}</p>`;const now=gameWeek(G);
    return now<F.abs?`<p class="meta center">ไปได้ตั้งแต่สัปดาห์ ${((F.abs-1)%52)+1} · ซ้อมอีก ${F.abs-now} สัปดาห์</p>`:`<button class="btn red big" data-act="rgfline">${rgPx("card")}ไปโกดังท่าเรือคลองเตย ▸</button>`;},
  finalWeekly(G){const R=G.region,F=R.final,now=gameWeek(G);if(!F||F.intel||now<F.intelAbs)return;F.intel=1;
    addMail(G,{kind:"letter",tone:"naka",from:"(ไม่ลงชื่อ)",title:"ข้อมูลทีมนาคาลีก",body:"ไม่ต้องถามว่าใครส่งมา\n\n"+NL_ORDER.map(k=>`${NL[k].name} · ${NL[k].art}\n${NL[k].tip||""}`).join("\n\n")+"\n\nลดามองหาเทปไฟต์เก่าของทุกคนในค่ายคุณ คนที่เธอไม่เคยเห็นชก เธออ่านไม่ออก\n\nป.ล. แท็บเล็ตไม่ต้องคืนแล้ว"});},
  finalCard(G){const R=G.region,F=R.final;if(!F)return "";const now=gameWeek(G),ready=now>=F.abs,wk=((F.abs-1)%52)+1;
    const team=F.intel?`<div class="rg-nl">${NL_ORDER.map(k=>`<div class="kv-row"><span><b>${esc(NL[k].name)}</b> <small>${esc(NL[k].art)}</small></span><small>${NL[k].nlsk.map(s=>esc(s.name)).join(" · ")}</small></div>`).join("")}</div>`:`<p class="meta">ยังไม่รู้อะไรเกี่ยวกับทีมนาคาลีกเลย</p>`;
    if(F.won)return `<section class="px card rg-final won"><h3>ไฟต์ใต้ดิน · นาคาลีก</h3><p>ค่ายศิริชัยชนะ ${F.score||""} · ${F.beatLadda?"ล้มลดาได้ด้วย":"ลดายังไม่แพ้ใคร"}</p></section>`;
    return `<section class="px card rg-final"><h3>${rgPx("card")}การ์ดสีดำ · ไฟต์ใต้ดินนาคาลีก</h3>
      <p class="meta">ห้าต่อห้า · ชนะสามได้ไป · กติกาเปิด ทุ่มได้ ล็อกได้ · ไม่มีรางวัล${F.tries?` · เคยไปแล้ว ${F.tries} ครั้ง`:""} · เลือกนักมวยและวิธีรับมือทีละนัดในหน้าเตรียมไฟต์</p>
      <h4>ทีมนาคาลีก</h4>${team}
      <div class="mfoot">${ready?`<button class="btn primary" data-act="rgfline">${F.live?"กลับเข้าโกดัง ชกต่อ ▸":"ไปโกดังใต้ดิน ▸"}</button>`:`<span class="meta">ไปได้ตั้งแต่สัปดาห์ ${wk} · ซ้อมอีก ${F.abs-now} สัปดาห์</span>`}</div></section>`;},
  finalPool(G){return roster(G).filter(f=>!f.injury&&!isAway(G,f.id));},
  /* v1.91.176 (Man): with fewer than five fighters able to go, one fighter may take two bouts in the night */
  finalCap(G){return this.finalPool(G).length<NL_ORDER.length?2:1;},
  /* v1.91.218 (Man): the corner's read on each pick for this bout — 48 quick sims on her current state, cached for the week */
  finalOdds(k,f){const o=G.F["nl_"+k];if(!o||!f)return 0;const key=`${k}|${f.id}|${gameWeek(G)}|${f.lvl}|${Math.round(f.fatigue||0)}|${f.injury||0}`;UI.rgOdds=UI.rgOdds||{};if(UI.rgOdds[key]!=null)return UI.rgOdds[key];
    let w=0;const N=48;for(let i=0;i<N;i++){const M={...f,a:{...f.a}},O={...o,a:{...o.a}};const Q=quickFight(M,O,7717+i*97,5);if(Q.result.win==="A")w++;else if(Q.result.win==="D")w+=.5;}
    return UI.rgOdds[key]=w/N;},
  finalUses(F,id){const L=F.line||{},C=F.cur||{};return NL_ORDER.filter(x=>L[x]===id&&C[x]).length;},
  /* v1.91.72 (Man): a loading screen on the way in — the board opens only when every portrait and sprite of the night is ready (no blank, stuck cards) */
  finalLoad(done){if(typeof document==="undefined"){done();return;}const pool=this.finalPool(G),ref=pool[0]||roster(G)[0];for(const k of NL_ORDER)if(!G.F["nl_"+k]&&ref)nlFighter(G,k,ref);
    const L=["bg_naka_underground","lada_fight_happy","lada_fight_angry","nl_rosa_win_por",...NL_ORDER.filter(k=>k!=="ladda").map(k=>`nl_${k}_por`),...NL_ORDER.map(k=>G.F["nl_"+k]&&G.F["nl_"+k].sprite?G.F["nl_"+k].sprite+"_sheet":null).filter(Boolean),"nl_ladda_hood_sheet","nl_ladda_sheet","nl_ladda_blood_sheet",...pool.map(f=>`${f.id}_fight_happy`)];
    const el=document.createElement("div");el.className="rg-load";el.innerHTML=`<div class="rgl-in"><b>${rgPx("card")}ท่าเรือคลองเตย</b><p>รถค่ายเลี้ยวเข้าซอยโกดังร้าง ไฟหน้ารถส่องประตูเหล็กที่เปิดแง้มไว้รอ…</p><div class="rgl-bar"><i></i></div></div>`;document.body.appendChild(el);
    const bar=el.querySelector(".rgl-bar i");let n=0;const one=src=>new Promise(r=>{const im=new Image();im.onload=im.onerror=()=>{n++;bar.style.width=Math.round(n/L.length*100)+"%";r();};im.src=standArt(src);});
    const t0=Date.now();Promise.race([Promise.all(L.map(one)),new Promise(r=>setTimeout(r,8000))]).then(()=>setTimeout(()=>{el.remove();done();},Math.max(0,1100-(Date.now()-t0))));},
  vsArt(f,side,win){const A={kati:1,mali:1,rin:1,ploy:1,fah:1,baibua:1,tabtim:1,alicia:1,chaba:1,pailin:1};
    if(f.nl==="ladda")return `<img src="${ASSET}lada_fight_${win?"happy":"angry"}.webp" alt="">`;
    if(f.nl)return `<img src="${ASSET}nl_${f.nl}${f.nl==="rosa"&&win?"_win":""}_por.webp" alt="">`; /* v1.91.23: Man's Naka League portraits */
    if(A[f.id])return `<img src="${standArt(f.id+"_fight_happy")}" alt="">`; /* v1.91.327: the champions' new art is .png — the hardcoded .webp showed Alicia & co. in their old design */
    return `<canvas width="128" height="128" data-sprite="${f.id}" data-mode="guard" ${side==="r"?'data-flip="1"':""}></canvas>`;},
  boardHTML(){const R=G.region,F=R.final,pool=this.finalPool(G),L=F.line=F.line||{},K=F.clear=F.clear||{};
    if(!F.live){F.cur={};F.clear={};for(const k in K)delete K[k];} /* v1.91.53 (Man): a lost night starts again from bout 1 (v1.91.24 kept the bouts already won) */
    const C=F.cur=F.cur||{};
    for(const k of NL_ORDER)if(!C[k]&&k!==F.inBout&&L[k]&&!pool.some(f=>f.id===L[k]))delete L[k];
    for(const k of NL_ORDER)if(!C[k]&&k!==F.inBout)delete L[k]; /* v1.91.282 (playtest): never the bout being fought — the board redrawn mid-bout wiped her name, so "one bout each" stopped counting her */ /* v1.91.72 (Man): our side starts empty — each bout's fighter is picked when that bout comes up, then the prep screen locks her in */
    const ref=pool[0]||roster(G)[0];for(const k of NL_ORDER)if(!G.F["nl_"+k]&&ref)nlFighter(G,k,ref);
    const v=Object.values(C),w=v.filter(x=>x==="W").length,l=v.filter(x=>x==="L").length,next=NL_ORDER.find(k=>!C[k]);
    if(UI.rgPick&&!C[UI.rgPick]){const k=UI.rgPick,o=G.F["nl_"+k],at=id=>NL_ORDER.find(x=>L[x]===id);
      return `<div class="vsb"><h2>นัด ${NL_ORDER.indexOf(k)+1} · ใครจะขึ้นชกกับ${/^[A-Za-z]/.test(NL[k].name)?" ":""}${esc(NL[k].name)}</h2><p class="meta">${esc(NL[k].art)}</p>
        ${(()=>{const od=pool.map(f=>this.finalOdds(k,f)),best=Math.max(...pool.map((f,i)=>this.finalUses(F,f.id)>=this.finalCap(G)?-1:od[i]));return `<div class="vs-pick">${pool.map((f,i)=>{const u=this.finalUses(F,f.id),cap=this.finalCap(G),done=u>=cap,p=od[i],bd=p>=.45?["up","ได้เปรียบ"]:p>=.25?["even","สูสี"]:["down","เสียเปรียบ"];return `<button class="vs-pc${!done&&p===best?" best":""}" data-act="rgfset" data-v="${k}|${f.id}" ${done?"disabled":""}>
          <span class="vs-art">${this.vsArt(f,"r")}</span><b>${esc(f.name)}</b><small>Lv.${f.lvl||1}${done?(cap>1?" · ชกครบสองนัดแล้ว":" · ชกไปแล้ว"):u?" · ชกนัดที่สองของคืน":""}</small>${done?"":`<i class="vs-odds ${bd[0]}">${bd[1]}${p===best?" · เหมาะที่สุด":""}</i>`}</button>`;}).join("")}</div>`;})()}
        <p class="meta center">ทีมพี่เลี้ยงประเมินจากสภาพตอนนี้ ยังไม่รวมแผนซ้อมเตรียมคู่</p>
        ${this.finalCap(G)>1?`<p class="meta center">ค่ายมีนักมวยไม่ครบห้า · คนหนึ่งชกได้สองนัดในคืนนี้</p>`:""}
        <div class="mfoot"><button class="btn" data-act="rgfpickx">กลับ</button></div></div>`;}
    const stamp=(r,sd)=>r?`<i class="vs-st ${sd} ${r==="W"?"w":r==="L"?"l":"d"}">${r==="W"?"WIN":r==="L"?"LOSE":"DRAW"}</i>`:"";
    const rows=NL_ORDER.map((k,i)=>{const o=G.F["nl_"+k],kept=!!(K[k]&&!L[k]),me=kept?G.F[K[k]]:L[k]&&G.F[L[k]],r=C[k],their=r==="W"?"L":r==="L"?"W":r;
      return `<div class="vs-row ${r?"done":""} ${kept?"kept":""} ${k===next?"next":""}">
        <div class="vs-l ${r&&their!=="W"?"lost":""}"><span class="vs-art">${o?this.vsArt(o,"l",their==="W"):""}</span><span class="vs-tx">${(n=>`<b>${esc(n[0])}</b>${n[1]?`<em>${esc(n.slice(1).join(" "))}</em>`:""}`)(NL[k].name.split(" "))}<small>${esc(NL[k].art)}</small></span></div>
        <div class="vs-mid">VS<small>นัด ${i+1}</small></div>
        <button class="vs-r ${r&&r!=="W"?"lost":""}" data-act="rgfslot" data-v="${k}" ${r||k!==next?"disabled":""}>${me?`<span class="vs-tx"><b>${esc(me.name)}</b><small>${kept?"ชนะไว้ครั้งก่อน":`Lv.${me.lvl||1}`}</small></span><span class="vs-art">${this.vsArt(me,"r")}</span>`:`<span class="vs-tx vs-empty"><b>${k===next?"+ เลือกนักมวย":"รอ"}</b></span>`}</button>${stamp(their,"vsl")}${stamp(r,"vsr")}</div>`;}).join("");
    const nk=next&&NL_ORDER.indexOf(next)+1,cap=this.finalCap(G),left=pool.filter(f=>this.finalUses(F,f.id)<cap).length;
    return `<div class="vsb"><div class="vs-head"><span class="vs-tl">นาคาลีก</span><b class="vs-sc">${w>0||l>0?`${l} – ${w}`:"VS"}</b><span class="vs-tr">ค่ายศิริชัย</span></div>
      <p class="meta vs-sub">ห้าต่อห้า · ชนะสามได้ไป · แตะช่องสีน้ำเงินของนัดถัดไปเพื่อเลือกนักมวย แล้วเตรียมไฟต์ · แพ้แล้วต้องเริ่มใหม่ตั้งแต่นัดแรก มาใหม่ได้สัปดาห์หน้า · ไม่มีบาดเจ็บค้างหลังไฟต์${cap>1?" · นักมวยไม่ครบห้า: คนหนึ่งชกได้สองนัด":""}</p>
      <div class="vs-rows">${rows}</div>
      <div class="mfoot">${next?`${F.live?"":`<button class="btn" data-act="closeModal">ไว้ก่อน</button>`}${left?`<button class="btn primary" data-act="rgfslot" data-v="${next}">เลือกนักมวยนัด ${nk} ▸</button>`:`<button class="btn red" data-act="rgfforfeit">ไม่มีนักมวยเหลือ · ยอมแพ้นัด ${nk}</button>`}`:`<button class="btn primary" data-act="rgfend">ดูผลไฟต์ใต้ดิน ▸</button>`}</div></div>`;},
  finalNext(){const R=G.region,F=R.final,C=F.cur=F.cur||{},k=NL_ORDER.find(x=>!C[x]);if(!k||!(F.line||{})[k])return;UI.modal=null;UI.rgPick=null;
    F.live=true;this.finalBout(k);},
  finalBout(k){const R=G.region,F=R.final,i=NL_ORDER.indexOf(k),me=G.F[F.line[k]];if(!me)return;
    const keep={injury:me.injury||0,fatigue:me.fatigue||0},o=nlFighter(G,k,me);
    const b={id:`nlf${F.tries||0}_${i}_${gameWeek(G)}`,a:me.id,b:o.id,week:G.week,tier:"exhibition",tierName:"ไฟต์ใต้ดินนาคา",rounds:5,win:0,lose:0,bg:"bg_naka_underground.webp",gprep:null,region:{nlfinal:k}};
    G.bookings.push(b);save();
    const S=NL_SAY[k],spk=t=>k==="ladda"?{n:"lada",l:"fight",f:"happy",t}:{n:"npc",who:NL[k].name,t},
      after=()=>{const res=F.cur[k],t=S&&(res==="W"?S.lose:res==="L"?S.win:null);const fin=()=>{UI.modal={type:"rgfline"};render();};
        if(t)playScene([spk(t)],fin,{bg:"naka_underground",look:"fight"});else if(k==="ladda"&&res==="L")playScene([{n:"nar",t:"ลดาเดินกลับมุมพลางเลียเลือดที่ข้อนิ้ว ฮัมเพลงเบา ๆ แล้วหันมาโบกมือให้ฝั่งศิริชัยเหมือนเพิ่งเล่นเกมเสร็จ"}],fin,{bg:"naka_underground",look:"fight"});else fin();};
    F.inBout=k;const go=()=>openFight(b,()=>{G.bookings=G.bookings.filter(x=>x.id!==b.id);me.injury=keep.injury;me.fatigue=keep.fatigue;this.flush(G);
      if(!F.cur[k])F.cur[k]="L";F.inBout=null;save();after();});
    if(S)playScene([{...spk(F.tries?S.again:S.first),...(k==="ladda"?{f:"beckon"}:{})}],go,{bg:"naka_underground",look:"fight"});else go();},
  finalEnd(){const R=G.region,F=R.final,v=Object.values(F.cur||{}),w=v.filter(x=>x==="W").length,l=v.filter(x=>x==="L").length,beat=(F.cur||{}).ladda==="W";F.tries=(F.tries||0)+1;F.live=false;UI.modal=null;
    if(w>=3){for(const m of G.mail||[])if(m.bk)m.done=true;F.won=true;F.stage="done";F.wonAbs=gameWeek(G);F.score=`${w}–${l}`;F.beatLadda=beat;R.hall=R.hall||[];R.hall.push({k:"naka",season:G.season||1,score:F.score,ladda:beat});
      for(const r of RG_ORDER)rgTouch(G,RG_CID[r]);G.rep+=3;
      AU.startMusic&&AU.startMusic("victory");playScene(rgFinalWin(G,w,l,beat,F.line.ladda),()=>{AU.startMusic&&AU.startMusic("hub");save();render();},{bg:"naka_underground",look:"casual"});return;}
    F.abs=gameWeek(G)+1;F.cur={};F.clear={}; /* v1.91.53 (Man): back next week at the earliest, from bout 1 */
    playScene(rgFinalLose(G,w,l),()=>{save();UI.modal={type:"rgflost"};render();},{bg:"naka_underground",look:"casual"});},
});
/* v1.91.27 (Man): legend mode — optional, after the underground final. Stars: ★ win · ★★ win without going down · ★★★ that, and inside the distance */
const LEG_UP={n:1.05,l:.6}, /* v1.91.38: the final got harder — legend members stay where they were (~29%), legend Ladda stays above the final */LEG_DUST=4;
Object.assign(REGION,{
  legStars(n){return `<span class="rg-stars">${[1,2,3].map(i=>`<i class="${i<=n?"on":""}">★</i>`).join("")}</span>`;},
  legendCard(G){const R=G.region,F=R.final;if(!F||!F.won)return "";const L=R.legend=R.legend||{},tot=NL_ORDER.reduce((a,k)=>a+(L[k]||0),0),used=R.legWk===gameWeek(G);
    return `<section class="px card rg-final rg-leg ${tot>=15?"won":""}"><h3>✦ ระดับตำนาน · นาคาลีก <small class="meta">${tot}/15 ดาว</small></h3>
      <p class="meta">ไม่บังคับ · เก่งกว่าไฟนอลใต้ดิน · สัปดาห์ละ 1 ไฟต์ · บาดเจ็บและความล้าคิดตามจริง · ★ ชนะ · ★★ ชนะโดยไม่ล้มเลย · ★★★ ไม่ล้มและจบก่อนครบยก · ดาวใหม่ดวงละเศษดาว ${LEG_DUST}</p>
      <div class="rg-nl">${NL_ORDER.map(k=>`<div class="kv-row"><span><b>${esc(NL[k].name)}</b> <small>${esc(NL[k].art)}</small></span><span>${this.legStars(L[k]||0)} <button class="btn sm" data-act="rglegpick" data-v="${k}" ${used?"disabled":""}>ท้า ▸</button></span></div>`).join("")}</div>
      ${used?`<p class="meta">สัปดาห์นี้ชกระดับตำนานไปแล้ว</p>`:""}</section>`;},
  /* v1.91.78 (Man): the legend tier opens from a Naka letter (the regional tab is only the ranking board now) */
  legendMail(G){const R=G.region,F=R&&R.final;if(!F||!F.won||R.legMail)return;R.legMail=1;
    addMail(G,{kind:"letter",tone:"naka",lg:1,from:"นาคาลีก",title:"ระดับตำนาน · นาคาลีก",body:"ถึง ค่ายศิริชัย\n\nทีมนาคาลีกกลับมาซ้อมแล้ว และเก่งกว่าคืนนั้น\nใครอยากเจออีก มาได้สัปดาห์ละหนึ่งไฟต์ กติกาเปิด ห้ายก\n\nเก็บดาวให้ครบสิบห้าดวง แล้วเราจะยอมรับว่าค่ายคุณคือของจริง"});},
  legPickHTML(k){const R=G.region,pool=this.finalPool(G),L=R.legend||{};
    return `<h2>ระดับตำนาน · ${esc(NL[k].name)}</h2><p class="meta">${esc(NL[k].art)} · ตอนนี้ ${this.legStars(L[k]||0)} · ชก 5 ยก กติกาเปิด</p>
      <div class="vs-pick">${pool.map(f=>`<button class="vs-pc" data-act="rglego" data-v="${k}|${f.id}"><span class="vs-art">${this.vsArt(f,"r")}</span><b>${esc(f.name)}</b><small>Lv.${f.lvl||1}</small></button>`).join("")}</div>
      ${pool.length?"":`<p class="redt">ไม่มีนักมวยที่พร้อมชก</p>`}<div class="mfoot"><button class="btn" data-act="closeModal">ไว้ก่อน</button></div>`;},
  legGo(k,id){const R=G.region,me=G.F[id];if(!me||R.legWk===gameWeek(G))return;UI.modal=null;R.legWk=gameWeek(G);
    const o=nlFighter(G,k,me,0,0,true),b={id:`nlleg_${k}_${gameWeek(G)}`,a:me.id,b:o.id,week:G.week,tier:"exhibition",tierName:"ไฟต์ใต้ดินนาคา",rounds:5,win:0,lose:0,bg:"bg_naka_underground.webp",region:{nlleg:k}};
    G.bookings.push(b);save();openFight(b,()=>{G.bookings=G.bookings.filter(x=>x.id!==b.id);this.flush(G);save();render();});},
  legResult(G,k,p){const R=G.region,L=R.legend=R.legend||{},st=p.res==="W"?1+(p.kdA?0:1)+(!p.kdA&&p.stop?1:0):0,was=L[k]||0;
    if(st>was){L[k]=st;G.dust=(G.dust||0)+(st-was)*LEG_DUST;toast&&toast(`ระดับตำนาน · ${NL[k].name} ${"★".repeat(st)} · เศษดาว +${(st-was)*LEG_DUST}`);}
    const tot=NL_ORDER.reduce((a,x)=>a+(L[x]||0),0);if(tot>=15&&!R.legAll){R.legAll=gameWeek(G);G.rep+=2;R.hall=R.hall||[];R.hall.push({k:"legend",season:G.season||1});
      G.log=G.log||[];G.log.push("ระดับตำนานนาคาลีกครบ 15 ดาว · ชื่อเสียง +2");}},
});
if(typeof ACT!=="undefined")Object.assign(ACT,{
  rgtier:d=>{if(!rgTierOn()||!G.region||!RG_TIER[d.v]||rgTierLock(G))return;G.wdiff=d.v;G.region.tier=d.v;toast(`ระดับความยาก: ${RG_TIER[d.v].ic} ${RG_TIER[d.v].n}`);render();},
  rglegpick:d=>{if(!G.region||!G.region.final||!G.region.final.won)return;UI.modal={type:"rgleg",k:d.v};render();},
  rglego:d=>{const [k,id]=d.v.split("|");REGION.legGo(k,id);},
  rgfprep:d=>{const F=G.region&&G.region.final;if(!F||F.won)return;F.prep=d.v;save();render();},
  rgfline:()=>{const F=G.region&&G.region.final;if(!F||F.won||gameWeek(G)<F.abs)return;UI.rgPick=null;UI.modal=null;render();REGION.finalLoad(()=>{const open=()=>{UI.modal={type:"rgfline"};render();};if(F.live){open();return;}
    F.live=true;save();AU.startMusic&&AU.startMusic("hub");playScene(rgFinalIntro(G),open,{bg:"naka_underground",look:"casual"});});},
  rgfswap:()=>{const U=UI.fight;if(!U||!U.b||!U.b.region||!U.b.region.nlfinal||U.stage!=="pre")return;const k=U.b.region.nlfinal,F=G.region.final;G.bookings=G.bookings.filter(x=>x.id!==U.b.id);if(F.line)delete F.line[k];UI.fight=null;UI.rgPick=k;UI.modal={type:"rgfline"};save();render();},
  rgfp:d=>{const U=UI.fight;if(U&&U.b&&U.b.region&&U.b.region.nlfinal){U.b.gprep=d.v;render();}},
  rgfslot:d=>{const F=G.region.final;if((F.cur||{})[d.v])return;UI.rgPick=d.v;render();},
  rgfpickx:()=>{UI.rgPick=null;render();},
  rgfset:d=>{const [k,id]=d.v.split("|"),F=G.region.final,L=F.line=F.line||{},C=F.cur||{};if(C[k])return;
    if(REGION.finalUses(F,id)>=REGION.finalCap(G))return;L[k]=id;UI.rgPick=null;save();REGION.finalNext();},
  rgfforfeit:()=>{const F=G.region.final,k=NL_ORDER.find(x=>!(F.cur||{})[x]);if(!k)return;F.cur=F.cur||{};F.cur[k]="L";F.live=true;save();render();},
  rgfgo:()=>REGION.finalNext(),
  rgfend:()=>{const F=G.region.final;if(NL_ORDER.every(k=>(F.cur||{})[k]))REGION.finalEnd();},
  rgfagain:()=>{const F=G.region.final;if(gameWeek(G)<F.abs){UI.modal=null;render();return;}F.cur={};F.live=false;UI.rgPick=null;UI.modal={type:"rgfline"};render();},
  rgfhome:()=>{const F=G.region.final;F.abs=gameWeek(G)+1;UI.modal=null;addMail(G,{kind:"letter",tone:"black",bk:1,from:"เกริก นาคา",title:"การ์ดสีดำใบใหม่",body:"ประตูยังเปิดอยู่ครับ ผู้จัดการ\nพักให้หาย แล้วกลับมาใหม่\n\n— เกริก นาคา"});save();render();},
});
if(typeof XMODAL!=="undefined"){XMODAL.rgfline=()=>({body:REGION.boardHTML(),foot:false});XMODAL.rgleg=m=>({body:REGION.legPickHTML(m.k),foot:false});
  XMODAL.rgflost=()=>({body:`<h2>แพ้ไฟต์ใต้ดิน</h2><p>ครั้งหน้าต้องชกใหม่ตั้งแต่นัดแรกทั้งห้านัด · กลับไปซ้อม แล้วจัดทีมใหม่ได้ตั้งแต่สัปดาห์หน้า หรือรอจนกว่าจะพร้อม</p><div class="mfoot"><button class="btn primary" data-act="rgfhome">กลับไปซ้อม</button></div>`,foot:false});}
if(typeof XMODAL!=="undefined"){XMODAL.rgplan=m=>({body:REGION.planHTML(m.dest),foot:false});XMODAL.rgtravel=()=>({body:REGION.travelHTML(G),foot:false});XMODAL.rgfin=m=>({body:REGION.finHTML(m.r),foot:false});XMODAL.rglegend=()=>({body:`${REGION.legendCard(G)}<div class="mfoot"><button class="btn" data-act="closeModal">ปิด</button></div>`,foot:false});XMODAL.rgser=m=>({body:REGION.seriesHTML(m.r),foot:false});}
if(typeof ACT!=="undefined")Object.assign(ACT,{
  lbgo:d=>{UI.modal=null;lbStart(G,d.v);},
  nltest:d=>{if(REGION_LIVE)return;nlTest(d.v);},
  rgplan:d=>{UI.rgFid=null;UI.rgParty=null;UI.rgNow=false;UI.rgStep=1;UI.modal={type:"rgplan",dest:d.v};render();},
  rgfinopen:d=>{UI.modal={type:"rgfin",r:d.v};render();},
  rglegopen:()=>{if(!G.region||!G.region.final||!G.region.final.won)return;REGION.css();UI.modal={type:"rglegend"};render();},
  rgtravel:()=>{if(!REGION.travelOk(G)){if(G.region&&(!G.region.gala||G.region.galaDone===0))toast("ไปงานเปิดตัวที่กรุงเทพฯ ก่อน แล้วค่อยออกเดินทาง");return;}UI.modal={type:"rgtravel"};render();},
  rgtravelto:d=>{UI.rgFid=null;UI.rgParty=null;UI.rgNow=true;UI.rgStep=1;UI.modal={type:"rgplan",dest:d.v};render();},
  rgparty:d=>{const P=UI.rgParty=UI.rgParty||[],i=P.indexOf(d.v);if(i>=0)P.splice(i,1);else if(P.length<roadSeats(G))P.push(d.v);render();},
  rgstep:d=>{UI.rgStep=+d.v;render();},
  rgcoach:()=>{UI.rgNoCoach=!UI.rgNoCoach;if(UI.rgParty)UI.rgParty=UI.rgParty.slice(0,roadSeats(G));render();},
  rgtdev:d=>{if(!G.devTravel)return;const v=d.v,R=G.region;
    if(v.startsWith("car:")){const k=v.slice(4);G.decor=G.decor||{};G.decor.vehicle=k;G.decorUnlocks=G.decorUnlocks||{};G.decorUnlocks.vehicle=[...new Set([...(G.decorUnlocks.vehicle||[]),k])];}
    else if(v==="coach"){G.coachAwayAbs=roadCoachIn(G)?gameWeek(G)+4:0;}
    else if(v==="quick"){R.quickPref=!R.quickPref;}
    else if(v==="reset"){REGION.cancel(G);R.nextTripAbs=0;for(const r of RG_ORDER){const B=R.belts[r]||{};RG[r].prov.slice(2).forEach(p=>delete B[p]);R.belts[r]=B;}G.cash=Math.max(G.cash,200000);G.bookings=G.bookings.filter(b=>b.week!==G.week||!(G.F[b.a]&&G.F[b.a].camp==="player"));}
    save();render();},
  rggonow:d=>{const r=REGION.book(G,d.v,UI.rgFid,true);if(!r.ok){toast(r.why);return;}UI.modal=null;UI.rgParty=null;UI.rgNow=false;AU.sfx&&AU.sfx("level");save();endWeek();},
  rgfid:d=>{UI.rgFid=d.v;render();},
  rgclosetest:()=>{const R=G.region,first=R&&!R.final;if(first)REGION.openFinal(G);REGION.playClose(()=>{if(first)REGION.blackCard(G);save();render();});}, /* v1.91.85: the test button also deals the black card (Man watched the closing from here and never got one) */
  rgquick:()=>{G.region.quickPref=!G.region.quickPref;save();render();},
  rggo:d=>{const r=REGION.book(G,d.v,UI.rgFid);if(!r.ok){toast(r.why);return;}UI.modal=null;UI.rgParty=null;AU.sfx&&AU.sfx("plan");toast(`นัดเดินทางสัปดาห์ ${r.wk} แล้ว · จ่ายค่าเดินทาง ${fmt(r.cost)}`);save();render();},
  rgvisit:d=>{const r=d.v,c=G.region.champ[r],cid=REGION.champId[r];if(!c||c.visit!=="due")return;
    playScene(RG_VISIT[r](G),()=>DUEL.open(r,false,res=>{if(!res){render();return;}c.visit="done";const T=DUEL_TALK[r];
      playScene([{n:cid,f:res.w>=2?"flustered":"happy",l:"casual",t:res.w>=2?T.win:T.lose},{n:"nar",t:`${RG[r].champ}กลับไปตอนค่ำ · นัดที่ 2 เจอกันที่เวทีภาค`}],()=>{const g=typeof cardCheck==="function"?cardCheck(G):[];if(g.length){G.cardPend=(G.cardPend||[]).concat(g);UI.modal={type:"cardnew"};}save();render();},{bg:"camp",look:"casual"});}),{bg:"camp",look:"casual"});},
  rgduel:d=>{DUEL.open(d.v,true,()=>render());},
  rgser:d=>{UI.rgFid=null;UI.modal={type:"rgser",r:d.v};render();},
  rgsfid:d=>{UI.rgFid=d.v;render();},
  rgsgo:d=>{const x=REGION.startSeries(G,d.v,UI.rgFid);if(!x.ok){toast(x.why);return;}UI.modal=null;AU.sfx&&AU.sfx("sign");toast(`รับคำท้าแล้ว · นัดที่ 1 สัปดาห์ ${x.s.wk}${x.s.season!==(G.season||1)?" ปีหน้า":""}`);save();render();},
  rgcancel:()=>{if(REGION.cancel(G)){toast("ยกเลิกทริปแล้ว ได้เงินค่าเดินทางคืน");save();render();}},
  rgdevstart:()=>{if(REGION_LIVE)return;regionStart(G);save();render();},
  rgchat:d=>{const f=G.F[d.v];if(!f)return;f.met=true;rgTouch(G,d.v);chatOpen(d.v);},
  rggala:d=>{if(REGION_LIVE)return;const R=G.region;if(d.v==="c1"){const r=R.cups[0];playScene(rgCup1(G,r),()=>{R.c1=R.c1||"seen";save();render();},{bg:"camp",look:"casual"});return;}
    playScene(rgGala(G),()=>{R.gala=1;R.galaDone=1;save();render();},{bg:"gala",look:"casual"});}});
/* ---------- v1.91.28 round 12 (Man): after the underground final the regional champions ask to join, one at a time ----------
   hidden bar: closeness (R.meet) ≥ RG_JOIN_MIN · offers come in order of closeness, 4 weeks apart · accepting needs a free room (5 + dorm level) and the signing fee
   she arrives the next week (leaving her old camp + arriving at Sirichai) at ~70% of her champion level/stats, with skill points for her lineage's tree (the partner girl's)
   romance (Man): one-love or two-timing only — never the harem team. Kept on its own track (R.lov / R.ex), shown through relState */
const rgBondOf=m=>Math.min(70,Math.round((m||0)*3));
const RG0=Object.fromEntries(Object.entries(RG).map(([r,C])=>[r,{name:C.name,champ:C.champ,nick:C.nick}]));
const RG_HOME_LINE={baibua:2,tabtim:1,alicia:2,chaba:0}; /* Baibua counters (Tha Sao) · Tabtim keeps range (Korat) · Alicia fights inside (Lopburi) · Chaba presses (Chaiya) */
const RG_JOIN_MIN=12,RG_JOIN_GAP=4,RG_JOIN_FEE=200000,RG_JOIN_WAGE=5000; /* v1.91.30 (Man): a regional champion costs a fortune, and is worth it · v1.91.220 (Man): fee 350k → 200k so a champion who fights pays herself back in about a season */
/* v1.91.30 (Man): every champion brings something the camp wants — her ring perk stays, plus a camp-wide gift */
/* v1.91.43: each joined champion's own Lv.42 legend skills — old id (her partner's) → [new id, name, desc, signature bonus] */
/* v1.91.304 (Man): each champion's own skill tree — her own names and story on every skill (numbers stay her lineage partner's); generated by /home/claude/sk/gen.py */
const RG_SKN={"baibua":{"ts_fast":["เตะเฉียงนำหมัด","หมัดนำแล้วเตะเฉียงตามทันที · เตะแม่น +3% คะแนนเตะ +8%"],"ts_low":["กวาดขาหลัก","ก้มหลบเตะสูงแล้วกวาดขาหลัก · แรงเตะ +8% เตะแม่น +1.5%"],"k_shin":["แข้งลูกดอย","ติดตัว · แข้งที่โตมากับทางขึ้นดอย · ฝึกโปรแกรมเตะแล้วล้าน้อยลง 12%"],"ts_croc":["เตะหมุนกลับ","หลบหมัดแล้วหมุนตัวเตะส้นเท้า · เตะแม่น +3% แรงเตะ +10% คะแนนเตะ +8%"],"ts_jab":["หมัดขอโทษ","หมัดนำเบา ๆ เหมือนขอโทษไว้ก่อน แต่ไม่ถอย · หมัดแม่น +3% คะแนนหมัด +6%"],"ts_elbow":["ศอกเฉียงสวน","เอียงตัวหลบแล้วศอกเฉียงสวน · แรงศอก +10% แม่น +1%"],"k_blood":["ทอผ้าทีละเส้น","ติดตัว · แพ้ครั้งหนึ่งได้ด้ายหนึ่งเส้น แบบที่ยายสอนทอผ้า · ได้ EXP จากไฟต์ที่แพ้เพิ่ม 20%"],"ts_ring":["หมัดเสยคู่","ย่อหลบแล้วเสยสองหมัดเข้าคาง · หมัดแม่น +3% แรงหมัด +10% คะแนนหมัด +8%"],"ts_step":["จดมวยถอยครึ่งก้าว","ถอยแค่ครึ่งก้าว พอให้สวนได้ · หลบ +1.5% สวนกลับ +3%"],"heart":["ใจไม่ถอย","ยิ่งเจ็บยิ่งนิ่ง · ร่างกายต่ำกว่า 45 แม่นขึ้น 4%"],"k_grind":["ลูกประคบล้านนา","ติดตัว · ลูกประคบสมุนไพรจากสปาที่บ้าน · ล้าจากการฝึกทุกโปรแกรมลดลง 7%"],"ts_iron":["ป้อง ปัด สวน","ป้องก่อน ปัดออก แล้วสวน · หลบ +2% สวนกลับ +3% ป้องกันวงใน +0.8"],"ts_thunder":["เตะก้านคอฟ้าร้อง","Lv.14 · เตะก้านคอเต็มวง ดังเหมือนฟ้าร้อง · เตะแม่น +4% แรงเตะ +12% คะแนนเตะ +10%"],"ts_wind":["เตะลมหนาวดอยหลวง","Lv.22 · ขั้นปรมาจารย์ · เตะเย็นและคมเหมือนลมหนาวบนดอยหลวง · แรงเตะ +16% เตะแม่น +4% หลบ +1%"],"ts_bolt":["ศอกกลับสองสายฟ้า","Lv.14 · หมัดนำแล้วหมุนศอกกลับสองครั้งติด · แรงศอก +14% ศอกแม่น +3% แรงหมัด +6%"],"ts_trunk":["ศอกงาช้างล้านนา","Lv.22 · ขั้นปรมาจารย์ · รับเตะแล้วศอกลงโคนขาเหมือนงาช้าง · แรงหมัด +12% แรงศอก +12% หมัดแม่น +3%"],"ts_heart":["เชิงมวยบัวท่าเสา","Lv.14 · เชิงมวยของค่ายบัวท่าเสา ยิ่งเจ็บยิ่งแม่น · เลือดต่ำแม่นขึ้น 5% หลบ +2% ป้องกันวงใน +0.6"],"ts_fort":["ตั้งการ์ดประตูท่าแพ","Lv.22 · ขั้นปรมาจารย์ · การ์ดแน่นเหมือนประตูเมืองเชียงใหม่ · หลบ +3% สวนกลับ +5% ป้องกันวงใน +1 ฟื้นแรง +10%"],"kati_0a1":["เตะลำตัวเต็มสะโพก","Lv.26 · แข้งหนักท่าเสา · เตะกลางลำตัวเต็มสะโพก · แรงเตะ +14% คะแนนเตะ +6%"],"kati_0a2":["หน้าแข้งไม้สัก","ติดตัว · Lv.30 · แข้งแข็งเหมือนไม้สักเก่า · แรงเตะ +3% ใช้แรงน้อยลง 1%"],"kati_0a3":["เตะซ้ำจุดเดิมสามดอก","Lv.34 · แข้งหนักท่าเสา · เตะที่เดิมสามครั้ง · เตะแม่น +4% แรงเตะ +12%"],"kati_0a4":["แข้งหนุนศอก","ติดตัว · หนุนสายหมัดศอก · Lv.38 · แข้งเปิดทางให้ศอก · แรงศอก +3% หมัดแม่น +1%"],"kati_0b1":["เตะดักจังหวะ","Lv.26 · แข้งตำราพ่อ · เตะดักก่อนคู่ชกออกอาวุธ · เตะแม่น +4% คะแนนเตะ +10%"],"kati_0b2":["สายตาลูกแม่ปิง","ติดตัว · Lv.30 · ตาที่มองออกว่าคู่ชกจะเตะเมื่อไร · เตะแม่น +1.5% ความแม่นพื้นฐาน +0.4%"],"kati_0b3":["เตะสลับเท้า","Lv.34 · แข้งตำราพ่อ · สลับเท้าแล้วเตะอีกข้าง · คะแนนเตะ +12% หลบ +1.5%"],"kati_0b4":["ระยะแข้งพอดี","ติดตัว · หนุนสายการ์ดและใจ · Lv.38 · ระยะที่แข้งถึงแต่หมัดคู่ชกไม่ถึง · หลบ +1% ป้องกันวงใน +0.3"],"kati_1a1":["ศอกสับ","Lv.26 · ศอกวงในท่าเสา · รับเตะแล้วหมุนตัวสับศอกลง · แรงศอก +14% ศอกแม่น +2%"],"kati_1a2":["ข้อศอกแข็ง","ติดตัว · Lv.30 · ศอกที่ซ้อมกับกระสอบทุกเช้า · แรงศอก +3% ป้องกันวงใน +0.2"],"kati_1a3":["ศอกเฉียงปาดหน้า","Lv.34 · ศอกวงในท่าเสา · ศอกเฉียงปาดเหนือคิ้ว · แรงศอก +12% คะแนนศอก +10%"],"kati_1a4":["วงในใจเย็น","ติดตัว · หนุนสายการ์ดและใจ · Lv.38 · อยู่วงในได้โดยไม่รีบ · ป้องกันวงใน +0.4 เลือดต่ำแม่นขึ้น 1%"],"kati_1b1":["หมัดหน้าสองจังหวะ","Lv.26 · หมัดนำเร็ว · หมัดนำสองจังหวะไวกว่าที่ตาเห็น · หมัดแม่น +4% คะแนนหมัด +10%"],"kati_1b2":["มือนวดจับเส้น","ติดตัว · Lv.30 · มือที่นวดจับเส้นเป็นตั้งแต่เด็ก รู้ว่าจุดไหนเปิด · หมัดแม่น +1.5% สวนกลับ +1%"],"kati_1b3":["หมัดชุดสี่ดอก","Lv.34 · หมัดนำเร็ว · หมัดชุดยาวไม่ให้ตั้งตัว · แรงหมัด +10% คะแนนหมัด +10% ใช้แรงน้อยลง 2%"],"kati_1b4":["หมัดนำส่งแข้ง","ติดตัว · หนุนสายแข้ง · Lv.38 · หมัดนำเปิดทางให้แข้ง · เตะแม่น +1.5% คะแนนเตะ +4%"],"kati_2a1":["ยืนหลักไม่ถอย","Lv.26 · รากบัว · ไม่ถอยแม้เลือดเหลือน้อย · เลือดต่ำแม่นขึ้น 4% ฟื้นแรง +10%"],"kati_2a2":["ใจนักสู้ล้านนา","ติดตัว · Lv.30 · ใจที่ไม่ยอมแพ้ต่อหน้าคนบ้าน · กำลังใจมีผล +1% เลือดต่ำแม่นขึ้น 1%"],"kati_2a3":["ตั้งหลักรับหมัด","Lv.34 · รากบัว · ล้มแล้วลุกขึ้นมาแรงกว่าเดิม · ฟื้นแรง +15% เลือดต่ำแม่นขึ้น 3% ใช้แรงน้อยลง 2%"],"kati_2a4":["ใจนิ่งส่งแข้ง","ติดตัว · หนุนสายแข้ง · Lv.38 · ใจนิ่งแล้วแข้งหนัก · แรงเตะ +3%"],"kati_2b1":["ปัดแล้วสวน","Lv.26 · การ์ดสวนไว · ก้าวออกวงนอกแล้วสวนเข้าชายโครง · สวนกลับ +4% หลบ +1.5%"],"kati_2b2":["การ์ดผ้าซิ่นยาย","ติดตัว · Lv.30 · การ์ดแน่นเหมือนลายผ้าซิ่นที่ยายทอ · หลบ +0.8% ป้องกันวงใน +0.2"],"kati_2b3":["ปัดหมัดสวนศอก","Lv.34 · การ์ดสวนไว · ตั้งศอกรับลูกเตะแล้วสวน · สวนกลับ +3% แรงหมัดสวน +12% ป้องกันวงใน +0.4"],"kati_2b4":["การ์ดส่งหมัดสวน","ติดตัว · หนุนสายหมัดศอก · Lv.38 · การ์ดที่ส่งหมัดสวนออกไปทันที · แรงหมัดสวน +5% หมัดแม่น +1%"]},"tabtim":{"kr_swing":["หมัดเหวี่ยงสั้น","เหวี่ยงสั้น ๆ แต่หนักแบบโคราช · แรงหมัด +12% คะแนนหมัด +5%"],"kr_hook":["หมัดตำส้มตำ","เหวี่ยงซ้ำลงที่เดิมเหมือนสากตำครก · แรงหมัด +8% หมัดแม่น +1.5%"],"p_iron":["แขนคาดเชือก","ติดตัว · แขนที่ซ้อมแบบคาดเชือกโคราช · ล้าจากการฝึกทุกโปรแกรมลดลง 6%"],"kr_buffalo":["พุ่งชนเหวี่ยงคู่","พุ่งเข้าพร้อมหมัดเหวี่ยงสองข้าง · หมัดแม่น +3% แรงหมัด +12% คะแนนหมัด +6%"],"kr_thunder":["ขุนยักษ์พานาง","Lv.14 · ลูกไม้มวยไทย ย่อเข้าใต้หมัดแล้วดันคู่ชกขึ้น · แรงหมัด +15% หมัดแม่น +4%"],"kr_genius":["หมัดที่พ่อไม่เคยเห็น","Lv.22 · ขั้นปรมาจารย์ · หมัดหนักแบบพ่อ ที่พ่อไม่เคยมาดู · แรงหมัด +12% หมัดแม่น +3% เลือดต่ำแม่นขึ้น 4% สวนกลับ +3%"],"kr_knee":["เตะตัดขายาว","เตะยาวตัดกลางลำตัวด้วยขายาว · เตะแม่น +3% คะแนนเตะ +8%"],"kr_sweep":["ถีบจิกขาหลัก","ยกแขนกันเตะแล้วถีบจิกขาหลัก · เตะแม่น +2% แรงเตะ +8%"],"p_cold":["หัวเราะกลบแพ้","ติดตัว · แพ้แล้วหัวเราะ พรุ่งนี้ซ้อมใหม่ · กำลังใจตกจากการแพ้น้อยลง 20%"],"kr_clinch":["ล็อกคอตีเข่าตรง","ล็อกคอแล้วตีเข่าตรงไม่ยั้ง · แรงเข่า +10% แม่น +2%"],"kr_neck":["เตะก้านคอบั้งไฟ","Lv.14 · เตะสูงพุ่งขึ้นเหมือนบั้งไฟ · แรงเตะ +14% เตะแม่น +4% คะแนนเตะ +8%"],"kr_tiger":["แมวส้มฟาดหาง","Lv.22 · ขั้นปรมาจารย์ · เตะกับเข่าต่อกันเร็วแบบแมวฟาดหาง · แรงเตะ +16% แรงเข่า +10% เตะแม่น +3%"],"captain":["ยกแขนรับเตะ","แขนแกร่งรับลูกเตะ · หลบ/รับ +1% ใจนิ่ง +1% ป้องกันวงใน +0.5"],"p_read":["อ่านจังหวะคู่ชก","นอกเวทีเฮฮา บนเวทีนับทุกก้าว · สวนกลับ +3% หลบ +1%"],"p_note":["สายตาลูกแม่โขง","ติดตัว · สายตาคนอีสานที่อ่านคนเป็น · ได้ EXP จากทุกไฟต์เพิ่ม 6%"],"p_wall":["ก้าวเฉียงหลบหมัด","ก้าวเฉียงหลบ ยกแขนรับ แล้วชกสวน · หลบ +2% ป้องกันวงใน +0.8 สวนกลับ +3%"],"p_sister":["ทางของพี่เพชร","Lv.14 · ท่าที่เห็นพี่เพชรชกมาตั้งแต่เด็ก · สวนกลับ +5% คำสั่งพักยก +25% หลบ +1.5%"],"p_crown":["การ์ดเหล็กโคราช","Lv.22 · ขั้นปรมาจารย์ · การ์ดสูงแบบโคราชที่ไม่มีใครเจาะได้ · หลบ +3% ป้องกันวงใน +1 สวนกลับ +5% เลือดต่ำแม่นขึ้น 3%"],"ploy_0a1":["เหวี่ยงซ้ายขวาสลับ","Lv.26 · หมัดเหวี่ยงหนัก · เหวี่ยงซ้ายขวาสลับสามดอก · แรงหมัด +14% คะแนนหมัด +6%"],"ploy_0a2":["ไหล่ลูกทุ่ง","ติดตัว · Lv.30 · ไหล่ที่แบกของไปตลาดทุกเช้า · แรงหมัด +3%"],"ploy_0a3":["หมัดเหวี่ยงเข้าขากรรไกร","Lv.34 · หมัดเหวี่ยงหนัก · เหวี่ยงเข้าขากรรไกร · แรงหมัด +14% หมัดแม่น +3%"],"ploy_0a4":["หมัดเปิดทางเตะ","ติดตัว · หนุนสายเตะคอขาด · Lv.38 · หมัดเหวี่ยงเปิดทางให้แข้ง · แรงเตะ +2.5% เตะแม่น +1%"],"ploy_0b1":["หมัดตรงวัดระยะ","Lv.26 · หมัดคำนวณ · หมัดเดียววัดระยะทั้งเกม · หมัดแม่น +4% คะแนนหมัด +10%"],"ploy_0b2":["กำปั้นแน่น","ติดตัว · Lv.30 · กำหมัดแน่นทุกดอก · หมัดแม่น +1.2% ความแม่นพื้นฐาน +0.2%"],"ploy_0b3":["สวนแบบต่อราคา","Lv.34 · หมัดคำนวณ · ปล่อยให้เสนอมาก่อน แล้วสวนกลับให้คุ้ม · สวนกลับ +3% แรงหมัดสวน +12%"],"ploy_0b4":["หมัดสวนส่งการ์ด","ติดตัว · หนุนสายกำแพงพยัคฆ์ · Lv.38 · สวนแล้วกลับเข้าการ์ดทันที · สวนกลับ +1% คำสั่งพักยก +5%"],"ploy_1a1":["เตะก้านคอสลับข้าง","Lv.26 · แข้งบั้งไฟ · เตะก้านคอซ้ายขวา · แรงเตะ +14% เตะแม่น +2%"],"ploy_1a2":["แข้งยาวตั้งแต่สิบสอง","ติดตัว · Lv.30 · ขายาวที่ทำให้เปลี่ยนจากหมัดมาเตะตอนสิบสอง · แรงเตะ +3%"],"ploy_1a3":["ถีบข้างหมุนเตะ","Lv.34 · แข้งบั้งไฟ · ถีบข้างแล้วพลิกตัวเตะสูง · แรงเตะ +12% คะแนนเตะ +10%"],"ploy_1a4":["แข้งกั้นวง","ติดตัว · หนุนสายกำแพงพยัคฆ์ · Lv.38 · แข้งยาวกั้นไม่ให้เข้าวงใน · ป้องกันวงใน +0.3 หลบ +0.6%"],"ploy_1b1":["ล็อกคอตีเข่าทแยง","Lv.26 · ปล้ำคออีสาน · ล็อกคอตีเข่าเฉียงเข้าซี่โครง · แรงเข่า +14% ป้องกันวงใน +0.3"],"ploy_1b2":["แขนไหมพิมาย","ติดตัว · Lv.30 · แขนเหนียวเหมือนไหมที่แม่ทอ · ป้องกันวงใน +0.3 เข่าแม่น +1%"],"ploy_1b3":["เข่าโค้งเข้าซี่โครง","Lv.34 · ปล้ำคออีสาน · เข่าโค้งเข้าข้างลำตัว · แรงเข่า +14% คะแนนเข่า +8%"],"ploy_1b4":["ดึงคอส่งเหวี่ยง","ติดตัว · หนุนสายหมัดโคราช · Lv.38 · ดึงคอลงแล้วปล่อยหมัดเหวี่ยง · แรงหมัด +3%"],"ploy_2a1":["ปิดการ์ดสูงสวน","Lv.26 · กำแพงหัวเราะ · ปิดการ์ดสูงแล้วเหวี่ยงสวน · สวนกลับ +4% แรงหมัดสวน +10%"],"ploy_2a2":["การ์ดผ้าขาวม้า","ติดตัว · Lv.30 · การ์ดที่พันแน่นเหมือนผ้าขาวม้า · หลบ +0.8% ป้องกันวงใน +0.2"],"ploy_2a3":["จับขาทุ่ม","Lv.34 · กำแพงหัวเราะ · จับขาที่เตะมาแล้วทุ่มลง · แรงหมัดสวน +18% สวนกลับ +2%"],"ploy_2a4":["เหวี่ยงสวนแบบพ่อ","ติดตัว · หนุนสายหมัดโคราช · Lv.38 · หมัดสวนหนักแบบที่พ่อเคยชก · แรงหมัด +2% แรงหมัดสวน +3%"],"ploy_2b1":["คุมเกมตั้งแต่ยกแรก","Lv.26 · ใจพี่สาวคนโต · ข่มคู่ชกตั้งแต่ระฆังแรก · คำสั่งพักยก +30% ความแม่นพื้นฐาน +1%"],"ploy_2b2":["ตาอ่านเกม","ติดตัว · Lv.30 · เห็นเกมก่อนคู่ชก · คำสั่งพักยก +5% ความแม่นพื้นฐาน +0.3%"],"ploy_2b3":["ทุ่มให้ค่าเทอมน้อง","Lv.34 · ใจพี่สาวคนโต · ยกสุดท้ายทุ่มแรงที่เหลือทั้งหมด เพื่อน้อง · คำสั่งพักยก +25% เลือดต่ำแม่นขึ้น 3% ฟื้นแรง +8%"],"ploy_2b4":["เชิงเตะอีสาน","ติดตัว · หนุนสายเตะคอขาด · Lv.38 · เชิงเตะแบบอีสาน · เตะแม่น +1.5% คะแนนเตะ +3%"]},"alicia":{"lb_read":["หลบแล้วสวนหมัดตรง","ขยับตลอด หลบแล้วสวนหมัดตรง · สวนกลับ +4% หลบ +1.5%"],"lb_jab":["ปัดแล้วเสยคาง","ปัดหมัดแล้วเสยเข้าคาง · แรงหมัดสวน +12% หมัดแม่น +1%"],"lb_calm":["สปอตไลต์ไม่สะเทือน","ติดตัว · ไฟเวทีส่องหน้าแค่ไหนก็ไม่สะเทือน · ร่างกายต่ำกว่า 45 แม่นขึ้น 2% ทุกไฟต์"],"lb_kris":["สวนหมัดตรงคู่","ปัดหมัดขึ้นแล้วสวนหมัดตรงสองดอก · สวนกลับ +4% แรงหมัดสวน +15% หมัดแม่น +2%"],"lb_plan":["มวยเกี้ยวสไมล์ไอดอล","ยิ้มให้คู่ชก แล้วล่อให้พลาด · คำสั่งพักยกได้ผลแรงขึ้น 25% ความแม่นพื้นฐาน +1%"],"lb_feint":["กดแขนสวนหน้า","กดแขนคู่ชกลงแล้วชกสวนเข้าหน้า · หลบ +1.5% สวนกลับ +2%"],"r_note":["ซ้อมวันละหกชั่วโมง","ติดตัว · ไอดอลที่ซ้อมวันละหกชั่วโมงเพื่อพิสูจน์ตัวเอง · ความแม่นพื้นฐาน +0.8% ทุกไฟต์"],"lb_giant":["ท่อนแดนซ์เบรก","ปัด เตะ ศอก จบในก้าวเดียวเหมือนท่อนแดนซ์เบรก · คำสั่งพักยกได้ผล +30% ความแม่นพื้นฐาน +1.2% หลบ +1%"],"lb_teep":["ถีบสกัดอก","ยกแขนกันหมัดแล้วถีบเข้าอก · เตะแม่น +2% คะแนนเตะ +8%"],"lb_range":["ฟุตเวิร์กวงนอก","คุมระยะด้วยลูกถีบและฟุตเวิร์ก · เตะแม่น +2% คะแนนเตะ +8% หลบ +1%"],"r_pace":["นับบีตในใจ","ติดตัว · นับจังหวะในใจเหมือนตอนซ้อมเต้น · ใช้แรงออกอาวุธน้อยลง 4% ทุกไฟต์"],"lb_tiger":["ถอยล่อแล้วเตะ","ถอยหลอกแล้วเตะกลับ · แรงเตะ +10% เตะแม่น +3% สวนกลับ +2%"],"lb_shadow":["แฟลชเคาน์เตอร์","Lv.14 · สวนเร็วจนจบก่อนแฟลชกล้องจะดับ · สวนกลับ +5% แรงหมัดสวน +16%"],"lb_proof":["หมัดตรงทะลวงฟ้า","Lv.22 · ขั้นปรมาจารย์ · หมัดตรงที่ปิดเกม · สวนกลับ +6% แรงหมัดสวน +20% หมัดแม่น +2%"],"lb_three":["อ่านหมากทั้งกระดาน","Lv.14 · วางแผนล่วงหน้าทั้งไฟต์ · คำสั่งพักยก +35% ความแม่นพื้นฐาน +1.2% หลบ +1%"],"lb_book":["เซ็นเตอร์กลางเวที","Lv.22 · ขั้นปรมาจารย์ · ยืนกลางเวทีแล้วคุมทั้งไฟต์แบบเซ็นเตอร์ของวง · คำสั่งพักยก +45% ความแม่นพื้นฐาน +1.6% สวนกลับ +3%"],"lb_fold":["บาทาชิงจังหวะ","Lv.14 · ชิงถีบหน้าก่อนคู่ชกจะออกอาวุธ · เตะแม่น +3% คะแนนเตะ +10% หลบ +1.5%"],"lb_circle":["ฟอร์เมชันทานตะวัน","Lv.22 · ขั้นปรมาจารย์ · วนรอบคู่ชกเหมือนทานตะวันหันตามแดด · เตะแม่น +4% แรงเตะ +12% หลบ +2% สวนกลับ +3%"],"rin_0a1":["สวนก่อนนับสาม","Lv.26 · หมัดหนักใจละลาย · สวนก่อนคู่ชกนับจังหวะจบ · สวนกลับ +4% แรงหมัดสวน +12%"],"rin_0a2":["ครึ่งจังหวะ","ติดตัว · Lv.30 · เร็วกว่าคู่ชกครึ่งจังหวะ · สวนกลับ +1.2%"],"rin_0a3":["หมัดตรงสองดอกติด","Lv.34 · หมัดหนักใจละลาย · หมัดตรงสวนสองดอกติด · แรงหมัดสวน +16% หมัดแม่น +2%"],"rin_0a4":["จำทุกท่าที่เคยโดน","ติดตัว · หนุนสายอ่านเกม · Lv.38 · จำทุกท่าที่เคยโดน แล้วไม่โดนซ้ำ · คำสั่งพักยก +8% ความแม่นพื้นฐาน +0.3%"],"rin_0b1":["มุดหลบแล้วสวน","Lv.26 · หลบล่อสวน · ก้าวเข้าวงใน มุดหลบแล้วสวน · หลบ +2% สวนกลับ +3%"],"rin_0b2":["การ์ดปิดหน้า","ติดตัว · Lv.30 · การ์ดปิดหน้าแน่น · หลบ +0.8% ป้องกันวงใน +0.2"],"rin_0b3":["ล่อเข้าแล้วเข่าสวน","Lv.34 · หลบล่อสวน · ล่อให้เข้าแล้วสวนเข่า · สวนกลับ +3% แรงเข่า +10%"],"rin_0b4":["หลบถีบส่งสวน","ติดตัว · หนุนสายคุมระยะ · Lv.38 · หลบถีบแล้วสวนทันที · เตะแม่น +1.5% คะแนนเตะ +3%"],"rin_1a1":["วางเกมยกแรก","Lv.26 · วางแผนก่อนระฆัง · อ่านคู่ชกตั้งแต่ยกแรก · คำสั่งพักยก +30% ความแม่นพื้นฐาน +1%"],"rin_1a2":["มุมกล้องเพอร์เฟ็ค","ติดตัว · Lv.30 · รู้เสมอว่าตัวเองยืนตรงไหนของเวที · ความแม่นพื้นฐาน +0.4% คำสั่งพักยก +5%"],"rin_1a3":["บีบเข้ามุมเชือก","Lv.34 · วางแผนก่อนระฆัง · บีบคู่ชกเข้ามุม · คำสั่งพักยก +25% หลบ +1.5% สวนกลับ +2%"],"rin_1a4":["รีเฮิร์สัลทุกคิว","ติดตัว · หนุนสายคุมระยะ · Lv.38 · ซ้อมทุกคิวจนเป๊ะ · เตะแม่น +1.5% หลบ +0.6%"],"rin_1b1":["หลอกสองจังหวะ","Lv.26 · มวยเกี้ยวหลอกล่อ · หลอกซ้อนหลอก · สวนกลับ +3% หลบ +1.5% คำสั่งพักยก +10%"],"rin_1b2":["อายคอนแทกต์","ติดตัว · Lv.30 · สบตาคู่ชกแล้วรู้ว่าจะออกอะไร · สวนกลับ +0.8% ความแม่นพื้นฐาน +0.2%"],"rin_1b3":["กับดักมุมเวที","Lv.34 · มวยเกี้ยวหลอกล่อ · เปิดช่องให้ แล้วปิดกับดัก · แรงหมัดสวน +14% สวนกลับ +3%"],"rin_1b4":["อ่านแล้วสวน","ติดตัว · หนุนสายสวนกลับ · Lv.38 · อ่านออกแล้วสวนทันที · สวนกลับ +1.2% แรงหมัดสวน +3%"],"rin_2a1":["ถีบสกัดทางเข้า","Lv.26 · ถีบคุมระยะ · ถีบตัดทางเดินหน้า · เตะแม่น +4% คะแนนเตะ +10%"],"rin_2a2":["ขาคุมเส้น","ติดตัว · Lv.30 · ขายาวคุมเส้นระยะ · หลบ +0.8% คะแนนเตะ +2%"],"rin_2a3":["กระโดดถีบ","Lv.34 · ถีบคุมระยะ · กระโดดถีบเต็มแรง · แรงเตะ +14% เตะแม่น +2%"],"rin_2a4":["ระยะสวนหมัดตรง","ติดตัว · หนุนสายสวนกลับ · Lv.38 · ระยะที่หมัดตรงสวนถึงพอดี · สวนกลับ +1% แรงหมัดสวน +3%"],"rin_2b1":["วนขวาหลบหมัด","Lv.26 · วนวงนอก · วนออกจากหมัดหนัก · หลบ +2.5% ใช้แรงน้อยลง 2%"],"rin_2b2":["สเต็ปทัวร์คอนเสิร์ต","ติดตัว · Lv.30 · ก้าวเบาที่ใช้ทั้งทัวร์คอนเสิร์ตก็ไม่หมดแรง · ใช้แรงน้อยลง 1.5%"],"rin_2b3":["หมุนตัวเตะส้นเท้า","Lv.34 · วนวงนอก · พลิกหลบเตะแล้วส้นเท้ากระแทก · แรงเตะ +10% หลบ +1.5% สวนกลับ +2%"],"rin_2b4":["ระยะไม่ให้จับคอ","ติดตัว · หนุนสายอ่านเกม · Lv.38 · อยู่นอกระยะจับคอเสมอ · คำสั่งพักยก +8% ความแม่นพื้นฐาน +0.2%"]},"chaba":{"cy_kick":["ศอกพุ่งนำ","พุ่งเข้าพร้อมศอกนำ · ศอกแม่น +2% คะแนนศอก +10%"],"cy_spin":["ศอกเสยปลายคาง","ปัดหมัดแล้วศอกเสยปลายคาง · แรงศอก +10% ศอกแม่น +1.5%"],"m_heart":["ใจลูกทะเล","ติดตัว · ใจของคนที่โตมากับทะเล · ได้ EXP จากทุกไฟต์เพิ่ม 8%"],"cy_erawan":["ดึงคอเข่าศอก","จับคอดึงลง ตีเข่าตามด้วยศอก · แรงศอก +12% ศอกแม่น +3% ป้องกันวงใน +0.5"],"cy_tee":["เตะเปิดการ์ดลำตัว","เตะกลางลำตัวเปิดการ์ด · เตะแม่น +3% คะแนนเตะ +6%"],"cy_poise":["ย่างสามขุมชาวเล","ย่างสามขุมแบบคนยืนบนเรือ · ฟื้นแรงระหว่างยก +20% กำลังใจมีผล +1%"],"cy_breath":["ลมหายใจลูกทะเล","ติดตัว · ลมหายใจยาวแบบคนเล่นเรือใบ · ฟื้นแรงระหว่างยก +8% ทุกไฟต์"],"cy_hanuman":["มุดต่ำเข้าวงใน","มุดต่ำแหวกการ์ดเข้าวงใน · หลบ +2.5% สวนกลับ +3% เข่าแม่น +2%"],"cy_guard":["ปัดปิดแบบท่าครู","หลักป้อง ปัด ปิด ของไชยา · ป้องกันวงใน +1 หลบ +1%"],"cy_knee":["เข่าลอยระยะกลาง","กระโดดเข่าจากระยะกลาง · แรงเข่า +10% แม่น +1%"],"m_smile":["กระดิ่งลมหน้าบ้าน","ติดตัว · เสียงกระดิ่งลมหน้าบ้านเตือนว่ายังมีคนรอ · กำลังใจตกจากการแพ้น้อยลง 25%"],"cy_root":["ตั้งหลักรับอาวุธ","ยืนหลักแน่น แทบไม่เสียคะแนน · หลบ +2% ป้องกันวงใน +1 ฟื้นแรงระหว่างยก +10%"],"cy_flash":["ศอกกลับพายุหมุน","Lv.14 · หมุนศอกกลับเร็วจนมองไม่ทัน · แรงศอก +14% ศอกแม่น +3%"],"cy_soar":["ไต้ฝุ่นขึ้นฝั่ง","Lv.22 · ขั้นปรมาจารย์ · ศอกและเข่าซัดเข้ามาเหมือนพายุขึ้นฝั่ง · แรงศอก +16% แรงเข่า +8% ศอกแม่น +3%"],"cy_bloom":["เตะลมหวน","Lv.14 · เตะต่อเนื่องวนกลับมาเหมือนลมหวน · เตะแม่น +4% คะแนนเตะ +10% ฟื้นแรง +10%"],"cy_gale":["ลมใต้ฝุ่น","Lv.22 · ขั้นปรมาจารย์ · ลมแรงของพายุจากใต้ · หลบ +2.5% เตะแม่น +4% แรงเตะ +10% ใช้แรงน้อยลง 3%"],"cy_gate":["ศอกทลายป้อม","Lv.14 · ปัดหมัดแล้วกระแทกศอกเข้าอก · ป้องกันวงใน +1 หลบ +2% สวนกลับ +3%"],"cy_meru":["เกาะกลางมรสุม","Lv.22 · ขั้นปรมาจารย์ · ยืนนิ่งเหมือนเกาะกลางพายุ · ป้องกันวงใน +1.4 หลบ +3% ฟื้นแรง +12% เลือดต่ำแม่นขึ้น 3%"],"mali_0a1":["กระโดดศอกข้ามคลื่น","Lv.26 · ศอกกระโดด · กระโดดเข้าพร้อมศอกเหมือนข้ามคลื่น · แรงศอก +14% ศอกแม่น +2%"],"mali_0a2":["ขาสปริง","ติดตัว · Lv.30 · ขาที่ดีดตัวได้ทันที · แรงเข่า +2% แรงศอก +2%"],"mali_0a3":["ศอกหมุนกลางอากาศ","Lv.34 · ศอกกระโดด · หมุนศอกกลับตอนลอยตัว · แรงศอก +12% คะแนนศอก +10%"],"mali_0a4":["สปริงส่งเตะ","ติดตัว · หนุนสายเตะและความไว · Lv.38 · แรงดีดเดียวกันส่งไปที่แข้ง · เตะแม่น +1.5% แรงเตะ +2%"],"mali_0b1":["จับคอแบบดึงอวน","Lv.26 · วงในไชยา · ล็อกคอแล้วดึงลงเหมือนดึงอวน แล้วตีเข่า · แรงเข่า +14% ป้องกันวงใน +0.3"],"mali_0b2":["คอแข็งวงใน","ติดตัว · Lv.30 · คอแข็ง ไม่ยอมให้ดึงลง · ป้องกันวงใน +0.3 เข่าแม่น +1%"],"mali_0b3":["เข่านำศอกตาม","Lv.34 · วงในไชยา · เข่าเปิดแล้วศอกตาม · แรงเข่า +10% แรงศอก +8% คะแนนเข่า +8%"],"mali_0b4":["ปิดวงใน","ติดตัว · หนุนสายป้องกัน · Lv.38 · ปิดทางในวงใน · ป้องกันวงใน +0.3 หลบ +0.8%"],"mali_1a1":["เตะเบาต่อเนื่อง","Lv.26 · เตะไม่หยุด · เตะเบาแต่ไม่พลาด · เตะแม่น +4% แรงเตะ +10%"],"mali_1a2":["ก้าวบนเรือโคลง","ติดตัว · Lv.30 · ทรงตัวได้แม้เรือโคลง · หลบ +0.8% ใช้แรงน้อยลง 1%"],"mali_1a3":["เตะเก็บแต้ม","Lv.34 · เตะไม่หยุด · เตะให้กรรมการเห็นชัด · คะแนนเตะ +12% เตะแม่น +3%"],"mali_1a4":["หลบตามจังหวะ","ติดตัว · หนุนสายป้องกัน · Lv.38 · หลบไปตามจังหวะคู่ชก · หลบ +1.2%"],"mali_1b1":["ย่างเร็วสองเท่า","Lv.26 · ท่าครูแรงไม่ตก · ย่างสามขุมเร็วขึ้นเท่าตัว · ฟื้นแรง +15% หลบ +1.5%"],"mali_1b2":["ลมหายใจใต้คลื่น","ติดตัว · Lv.30 · หายใจยาวแบบคนดำน้ำ · ฟื้นแรง +5% ใช้แรงน้อยลง 1%"],"mali_1b3":["รำหลอกแล้วรุก","Lv.34 · ท่าครูแรงไม่ตก · ร่ายรำหลอกแล้วรุกเข้า · คะแนนเตะ +8% ฟื้นแรง +10% กำลังใจมีผล +1%"],"mali_1b4":["ผ่อนแรงส่งศอก","ติดตัว · หนุนสายศอก · Lv.38 · ผ่อนแรงไว้แล้วส่งเข้าศอก · แรงศอก +3%"],"mali_2a1":["การ์ดซ้อนสองชั้น","Lv.26 · ป้อมชาวเล · การ์ดซ้อนกันสองชั้น · ป้องกันวงใน +0.6 หลบ +1.5%"],"mali_2a2":["สมอเพชร","ติดตัว · Lv.30 · ยืนหนักเหมือนทอดสมอ · ป้องกันวงใน +0.3 ฟื้นแรง +3%"],"mali_2a3":["ปัดหมัดแทงศอก","Lv.34 · ป้อมชาวเล · ปัดหมัดแล้วแทงศอกเข้าอก · สวนกลับ +3% แรงหมัดสวน +10% ป้องกันวงใน +0.4"],"mali_2a4":["การ์ดส่งศอก","ติดตัว · หนุนสายศอก · Lv.38 · การ์ดที่ส่งศอกสวนออกไป · ศอกแม่น +1.5% แรงหมัดสวน +3%"],"mali_2b1":["หน้านิ่งแล้วสวน","Lv.26 · หน้านิ่งยิ้มใน · หน้านิ่งจนคู่ชกอ่านไม่ออก แล้วสวน · สวนกลับ +4% กำลังใจมีผล +1%"],"mali_2b2":["ใจพี่ชาย","ติดตัว · Lv.30 · ใจสู้ที่ได้มาจากพี่ชาย · เลือดต่ำแม่นขึ้น 1.5% กำลังใจมีผล +0.5%"],"mali_2b3":["สวนในยกท้าย","Lv.34 · หน้านิ่งยิ้มใน · ยังมีแรงสวนในยกท้าย · เลือดต่ำแม่นขึ้น 4% ฟื้นแรง +10%"],"mali_2b4":["เท้าเบาหาดทราย","ติดตัว · หนุนสายเตะและความไว · Lv.38 · เท้าเบาแบบคนวิ่งบนหาดทราย · เตะแม่น +1% ฟื้นแรง +3%"]}};
const RG_SKR={"baibua":[[{"n":"แข้งหนักท่าเสา","m":"แข้งหนัก ปิดเกมไว"},{"n":"แข้งตำราพ่อ","m":"เตะแม่นตามสมุดเวทีของพ่อ"}],[{"n":"ศอกวงในท่าเสา","m":"ศอกหนักระยะประชิด"},{"n":"หมัดนำเร็ว","m":"หมัดไว เก็บแต้มรัว"}],[{"n":"รากบัว","m":"ยิ่งเจ็บยิ่งไม่ถอย"},{"n":"การ์ดสวนไว","m":"รับให้อยู่ แล้วคืนทันที"}]],"tabtim":[[{"n":"หมัดเหวี่ยงหนัก","m":"หมัดวงกว้างที่หนักที่สุด"},{"n":"หมัดคำนวณ","m":"หมัดแม่นที่คิดมาแล้ว"}],[{"n":"แข้งบั้งไฟ","m":"เตะสูง เตะหนัก"},{"n":"ปล้ำคออีสาน","m":"ล็อกคอแล้วไม่ปล่อย"}],[{"n":"กำแพงหัวเราะ","m":"รับให้อยู่ แล้วคืนหนัก"},{"n":"ใจพี่สาวคนโต","m":"คุมเกมด้วยใจ"}]],"alicia":[[{"n":"หมัดหนักใจละลาย","m":"สวนเร็ว สวนหนัก"},{"n":"หลบล่อสวน","m":"หลบให้พลาด แล้วสวนที่ช่องว่าง"}],[{"n":"วางแผนก่อนระฆัง","m":"วางเกมก่อนขึ้นเวที"},{"n":"มวยเกี้ยวหลอกล่อ","m":"อ่านเกมแล้วตอบทันที"}],[{"n":"ถีบคุมระยะ","m":"ถีบกันระยะ เก็บแต้มสะอาด"},{"n":"วนวงนอก","m":"วนรอบ ไม่ให้ตั้งหลัก"}]],"chaba":[[{"n":"ศอกกระโดด","m":"กระโดดศอกจากระยะไกล"},{"n":"วงในไชยา","m":"จับคอ ตีเข่า ปิดด้วยศอก"}],[{"n":"เตะไม่หยุด","m":"เตะเร็ว เตะเบา ไม่หยุด"},{"n":"ท่าครูแรงไม่ตก","m":"เคลื่อนทั้งไฟต์ แรงไม่ตก"}],[{"n":"ป้อมชาวเล","m":"ปิดทุกช่อง ไม่เสียแต้ม"},{"n":"หน้านิ่งยิ้มใน","m":"หน้าตาย แล้วสวน"}]]};
const RG_CAP={
 baibua:{kati_0a5:["baibua_0a5","บัวบานกลางสังเวียน","Lv.42 · ขั้นตำนาน · เตะที่บานออกเหมือนกลีบบัว · แรงเตะ +20% เตะแม่น +5% คะแนนเตะ +8% · ลายเซ็นใบบัว: สวนกลับ +1%",r=>({ctr:.01*r})],kati_0b5:["baibua_0b5","ตำราเตะบัวท่าเสา","Lv.42 · ขั้นตำนาน · เตะตามตำราที่ค่ายบัวสืบกันมา · เตะแม่น +5% คะแนนเตะ +12% สวนกลับ +3% · ลายเซ็นใบบัว: สวนกลับ +1%",r=>({ctr:.01*r})],kati_1a5:["baibua_1a5","ศอกกลีบบัวพลิกฟ้า","Lv.42 · ขั้นตำนาน · ศอกกลับหลังที่ทั้งเชียงใหม่รู้จัก · แรงศอก +20% แรงหมัด +8% ศอกแม่น +4% · ลายเซ็นใบบัว: สวนกลับ +1%",r=>({ctr:.01*r})],kati_1b5:["baibua_1b5","หมัดฝนดอยสุเทพ","Lv.42 · ขั้นตำนาน · หมัดถี่เหมือนฝนบนดอย · แรงหมัด +18% หมัดแม่น +4% คะแนนหมัด +8% · ลายเซ็นใบบัว: สวนกลับ +1%",r=>({ctr:.01*r})],kati_2a5:["baibua_2a5","บัวไม่จมน้ำ","Lv.42 · ขั้นตำนาน · ล้มกี่ครั้งก็โผล่พ้นน้ำ · เลือดต่ำแม่นขึ้น 6% ฟื้นแรง +15% กำลังใจมีผล +2% · ลายเซ็นใบบัว: สวนกลับ +1%",r=>({ctr:.01*r})],kati_2b5:["baibua_2b5","ม่านหมอกล้านนา","Lv.42 · ขั้นตำนาน · รับแล้วสวนกลับจากในหมอก · หลบ +3% สวนกลับ +5% แรงหมัดสวน +15% · ลายเซ็นใบบัว: สวนกลับ +1%",r=>({ctr:.01*r})]},
 tabtim:{ploy_0a5:["tabtim_0a5","หมัดลำซิ่งพิมาย","Lv.42 · ขั้นตำนาน · หมัดหนักตามจังหวะพิณ · แรงหมัด +22% หมัดแม่น +3% คะแนนหมัด +6% · ลายเซ็นทับทิม: แรงเตะ +2%",r=>({dmg:{kick:.02*r}})],ploy_0b5:["tabtim_0b5","ยิ้มก่อนชก ชนะก่อนใคร","Lv.42 · ขั้นตำนาน · ยิ้มให้คู่ชกก่อน แล้วชนะ · หมัดแม่น +5% แรงหมัด +14% สวนกลับ +3% · ลายเซ็นทับทิม: แรงเตะ +2%",r=>({dmg:{kick:.02*r}})],ploy_1a5:["tabtim_1a5","ทับทิมแดงลอยฟ้า","Lv.42 · ขั้นตำนาน · กระโดดเตะจากฟ้าลงกลางเวที · แรงเตะ +20% เตะแม่น +4% คะแนนเตะ +8% · ลายเซ็นทับทิม: แรงเตะ +2%",r=>({dmg:{kick:.02*r}})],ploy_1b5:["tabtim_1b5","ล็อกคอปราสาทหิน","Lv.42 · ขั้นตำนาน · ล็อกแน่นเหมือนหินพิมาย · แรงเข่า +20% ป้องกันวงใน +0.6 เข่าแม่น +3% · ลายเซ็นทับทิม: แรงเตะ +2%",r=>({dmg:{kick:.02*r}})],ploy_2a5:["tabtim_2a5","กำแพงเสียงหัวเราะ","Lv.42 · ขั้นตำนาน · ยิ่งโดนยิ่งหัวเราะ ยิ่งสวนแรง · หลบ +3% สวนกลับ +5% แรงหมัดสวน +15% · ลายเซ็นทับทิม: แรงเตะ +2%",r=>({dmg:{kick:.02*r}})],ploy_2b5:["tabtim_2b5","เสียงแคนคุมเกม","Lv.42 · ขั้นตำนาน · คุมจังหวะทั้งไฟต์เหมือนเป่าแคน · คำสั่งพักยก +45% ความแม่นพื้นฐาน +1.5% สวนกลับ +4% · ลายเซ็นทับทิม: แรงเตะ +2%",r=>({dmg:{kick:.02*r}})]},
 alicia:{rin_0a5:["alicia_0a5","ราชินีสวนกลับ","Lv.42 · ขั้นตำนาน · สวนกลับอย่างสง่างามต่อหน้ากล้อง · สวนกลับ +6% แรงหมัดสวน +22% หมัดแม่น +3% · ลายเซ็นอลิเซีย: หมัดแม่น +1%",r=>({hit:{punch:.01*r}})],rin_0b5:["alicia_0b5","เงาบนจอไลฟ์","Lv.42 · ขั้นตำนาน · เร็วจนกล้องจับได้แค่เงา · หลบ +3% สวนกลับ +5% แรงหมัดสวน +12% · ลายเซ็นอลิเซีย: หมัดแม่น +1%",r=>({hit:{punch:.01*r}})],rin_1a5:["alicia_1a5","บทพูดก่อนชก","Lv.42 · ขั้นตำนาน · ชนะตั้งแต่สัมภาษณ์ก่อนขึ้นเวที · คำสั่งพักยก +50% ความแม่นพื้นฐาน +1.8% สวนกลับ +3% · ลายเซ็นอลิเซีย: หมัดแม่น +1%",r=>({hit:{punch:.01*r}})],rin_1b5:["alicia_1b5","กระดานของเจ้าหญิง","Lv.42 · ขั้นตำนาน · ทั้งสังเวียนคือกระดานของเธอ · คำสั่งพักยก +35% สวนกลับ +5% แรงหมัดสวน +10% · ลายเซ็นอลิเซีย: หมัดแม่น +1%",r=>({hit:{punch:.01*r}})],rin_2a5:["alicia_2a5","ประตูวังอยุธยา","Lv.42 · ขั้นตำนาน · ลูกถีบที่ไม่มีใครผ่านเข้าวังได้ · เตะแม่น +5% คะแนนเตะ +12% หลบ +2% · ลายเซ็นอลิเซีย: หมัดแม่น +1%",r=>({hit:{punch:.01*r}})],rin_2b5:["alicia_2b5","ระบำเจ้าหญิงริมน้ำ","Lv.42 · ขั้นตำนาน · ฟุตเวิร์กหมุนรอบคู่ชกเหมือนเต้นรำ · หลบ +3.5% ใช้แรงน้อยลง 3% เตะแม่น +3% · ลายเซ็นอลิเซีย: หมัดแม่น +1%",r=>({hit:{punch:.01*r}})]},
 chaba:{mali_0a5:["chaba_0a5","ศอกคลื่นอันดามัน","Lv.42 · ขั้นตำนาน · ศอกที่ซัดมาเป็นระลอก · แรงศอก +20% แรงเข่า +10% ศอกแม่น +3% · ลายเซ็นชบา: หลบ +1%",r=>({evade:.01*r})],mali_0b5:["chaba_0b5","ดึงคอลงทะเล","Lv.42 · ขั้นตำนาน · ดึงคอลงสองจังหวะเหมือนคลื่นดูด · แรงเข่า +16% แรงศอก +12% เข่าแม่น +3% · ลายเซ็นชบา: หลบ +1%",r=>({evade:.01*r})],mali_1a5:["chaba_1a5","พายุชบาแดง","Lv.42 · ขั้นตำนาน · อาวุธต่อเนื่องจนคู่ชกตั้งตัวไม่ทัน · แรงเตะ +16% เตะแม่น +5% หลบ +2% · ลายเซ็นชบา: หลบ +1%",r=>({evade:.01*r})],mali_1b5:["chaba_1b5","เรือหางยาวหลบคลื่น","Lv.42 · ขั้นตำนาน · หลบไหลไปตามคลื่น · ฟื้นแรง +20% หลบ +2.5% ใช้แรงน้อยลง 3% · ลายเซ็นชบา: หลบ +1%",r=>({evade:.01*r})],mali_2a5:["chaba_2a5","หินผาพังงา","Lv.42 · ขั้นตำนาน · ยืนนิ่งเหมือนเขาหินกลางทะเล · ป้องกันวงใน +1 หลบ +3% ฟื้นแรง +10% · ลายเซ็นชบา: หลบ +1%",r=>({evade:.01*r})],mali_2b5:["chaba_2b5","ชบาบานยกสุดท้าย","Lv.42 · ขั้นตำนาน · ยิ่งท้ายไฟต์ยิ่งบาน · เลือดต่ำแม่นขึ้น 5% สวนกลับ +4% กำลังใจมีผล +2% · ลายเซ็นชบา: หลบ +1%",r=>({evade:.01*r})]}};
const rgFxAdd=(a,b)=>{const o={...a};for(const k in b){if(b[k]&&typeof b[k]==="object"){o[k]={...(a[k]||{})};for(const w in b[k])o[k][w]=(o[k][w]||0)+b[k][w];}else o[k]=(o[k]||0)+b[k];}return o;};
const RG_TRAIT={
 baibua:{name:"ครูศอกท่าเสา",desc:"ศอกสวนแบบท่าเสาติดตัว (สวน +5% ศอก +12%) · สอนศอกให้ทั้งค่าย: นักมวยที่ศอก/การสวนยังไม่ถึง 17 ขึ้นเองทุกสัปดาห์"},
 tabtim:{name:"เสียงหัวเราะอีสาน",desc:"เตะแม่น หลบไว ติดตัว · อยู่ที่ไหนที่นั่นครึกครื้น: กำลังใจทุกคนในค่าย +2 ทุกสัปดาห์"},
 alicia:{name:"ดาวไลฟ์",desc:"หมัดหนักและกันวงในติดตัว · ไลฟ์ซ้อมกับค่าย: ได้ค่าโฆษณาทุกสัปดาห์ (ขึ้นกับชื่อเสียงค่าย) และชื่อเสียงค่อย ๆ ขึ้น"},
 chaba:{name:"มือซ่อมเงียบ",desc:"หลบไวและฟื้นแรงเร็วติดตัว · ดูแลคนเจ็บเหมือนดูแลพี่ชาย: นักมวยที่บาดเจ็บหายเร็วขึ้นสัปดาห์ละ 1 สัปดาห์"}};
const RG_JOIN={
 baibua:{letter:"ผู้จัดการเจ้า\n\nหนูคิดมาตั้งแต่คืนที่ได้ถ้วยแล้ว ว่าอยากซ้อมที่ค่ายศิริชัยเจ้า อยากชกข้าง ๆ กะทิ บ่ใช่ชกกับกะทิ\n\nพ่อบอกว่าครูมวยท่าเสาสอนให้ไปหาคนที่ทำให้หมัดเราดีขึ้น บ่ใช่อยู่ที่เดิมตลอด\n\nถ้าค่ายมีห้องว่าง หนูขอสมัครเน้อเจ้า\n— ใบบัว",
  leave:[{n:"nar",t:"เช้าวันย้ายค่าย หมอกยังไม่จาง ใบบัวกราบครูที่ศาลไม้หน้าค่ายเดิม"},{n:"baibua",f:"sad",l:"casual",t:"ครูเจ้า หนูไปอยู่ค่ายอื่นแล้วเน้อ… บ่ได้ทิ้งท่าเสาเจ้า หนูจะเอาไปด้วย"},
   {n:"nar",t:"ครูผูกด้ายขาวที่ข้อมือให้เธอหนึ่งเส้น แล้วตบหลังเบา ๆ สองที"},{n:"baibua",f:"happy",l:"casual",t:"พ่อฝากไส้อั่วมาให้ทั้งค่าย บอกว่าถ้ากินแล้วอร่อย ให้ดูแลลูกสาวพ่อดี ๆ"}],
  arrive:[{n:"nar",t:"ใบบัวยืนหน้าป้ายค่ายศิริชัย ถือกระเป๋าสองใบกับกล่องไส้อั่วอีกหนึ่งกล่อง"},{n:"baibua",f:"flustered",l:"casual",t:"ผู้จัดการ… ฝากตัวด้วยนะ หนูจะไม่ทำให้ผิดหวัง"}],
  pair:"ใบบัว! ห้องอยู่ข้างหนูเลยค่ะ หนูปูที่นอนไว้ให้แล้ว!",pairBack:"…ขอบใจนะกะทิ ท่าเสาสองคนในค่ายเดียว ครูคงยิ้มอยู่แน่ ๆ เจ้า",
  hang:[
   [{n:"nar",t:"ใบบัวชวนไปตลาดเช้า เธอเลือกผักอย่างตั้งใจราวกับเลือกคู่ชก"},{n:"baibua",f:"happy",l:"casual",t:"แกงฮังเลต้องใช้หมูสามชั้น… ผู้จัดการกินเผ็ดได้ไหม",choice:[
     {t:"\"ได้ เผ็ดแค่ไหนก็กิน\"",b:4,then:[{n:"baibua",f:"flustered",l:"casual",t:"งั้นหนูจะใส่พริกเพิ่มนะ… แต่ถ้าน้ำตาไหลห้ามโทษหนูนะ"}]},
     {t:"\"ทำแบบที่บ้านเธอกินเลย\"",b:5,then:[{n:"baibua",f:"happy",l:"casual",t:"…แบบที่พ่อชอบ หนูไม่ได้ทำให้ใครกินนานแล้ว"}]}]}],
   [{n:"nar",t:"ค่ำแล้ว ใบบัวนั่งปักผ้าลายตีนจกอยู่หน้าห้อง เข็มเล็กกว่าที่คิด"},{n:"baibua",f:"flustered",l:"casual",t:"ปักให้กะทิ… ไม่ใช่ ปักให้ทั้งค่าย อันนี้ของผู้จัดการ เอ๊ย ไม่ใช่ ยังไม่เสร็จ",choice:[
     {t:"\"รอได้ ไม่รีบ\"",b:5,then:[{n:"baibua",f:"happy",l:"casual",t:"…งั้นหนูจะปักช้า ๆ นะ"}]},
     {t:"\"สอนฉันปักบ้างได้ไหม\"",b:4,then:[{n:"nar",t:"ผ่านไปครึ่งชั่วโมง ผ้าของคุณมีดอกบัวหนึ่งดอก หน้าตาเหมือนกะหล่ำ"},{n:"baibua",f:"happy",l:"casual",t:"งามเจ้า… สวยแบบกะหล่ำปลี"}]}]}],
   [{n:"nar",t:"เช้ามืด ใบบัวซ้อมศอกกลับหลังกับกระสอบ ไม่ได้ยินเสียงคุณเดินมา"},{n:"baibua",f:"surprised",l:"fight",t:"เอ๊ะ! ผู้จัดการ… ดูอยู่นานแล้วเหรอ",choice:[
     {t:"\"ศอกนั้นสวยที่สุดที่เคยเห็น\"",b:5,then:[{n:"baibua",f:"flustered",l:"fight",t:"…ห้ามพูดแบบนี้ตอนหนูถือศอกอยู่ มันจะพลาด"}]},
     {t:"จับกระสอบให้เธอซ้อมต่อ",b:4,then:[{n:"nar",t:"ศอกต่อไปเบาลงนิดหนึ่ง เธอบอกว่ากลัวคุณเจ็บ"}]}]}]],
  love:[{n:"nar",t:"เสาร์นี้ใบบัวพาไปถนนคนเดิน มือเธอหาเจอเองในฝูงคน"},{n:"baibua",f:"flustered",l:"casual",t:"ถ้าหลงกัน… ก็จับไว้แบบนี้นะ"},{n:"baibua",f:"happy",l:"casual",t:"หนูไม่ได้กลัวหลงหรอก"}],
  conf:G=>[{n:"nar",t:"ดึกแล้ว ใบบัวมาเคาะประตู ถือผ้าคลุมลายตีนจกผืนเดิมจากดอยสุเทพ"},{n:"baibua",f:"flustered",l:"casual",t:"หนูเขียนไว้ในจดหมายสัญญาแล้ว แต่ลบออก… เพราะอยากพูดเอง"},{n:"baibua",f:"flustered",l:"casual",t:G.player.gender==="f"?"หนูฮักปี้เจ้า… ปี้จะตอบเมื่อไหร่ก็ได้เน้อ":"หนูฮักอ้ายเจ้า… อ้ายจะตอบเมื่อไหร่ก็ได้เน้อ"}],
  yes:G=>G.player.gender==="f"?"…เจ้า หนูจะเรียกปี้แบบนี้ทุกวันเน้อ บ่ต้องแอบเรียกแล้ว":"…เจ้า หนูจะเรียกอ้ายแบบนี้ทุกวันเน้อ บ่ต้องแอบเรียกแล้ว",no:"บ่เป็นหยังเจ้า หนูยังอยู่ค่ายนี้ ยังได้เห็นหน้าทุกวัน ก็พอแล้วเจ้า",bye:"…เจ้า หนูเข้าใจ หนูยังจะชกให้ค่ายนี้เต็มที่เหมือนเดิมเจ้า"},
 tabtim:{letter:"พี่ผู้จัดการเด้อ\n\nแชมป์ภาคอีสานอย่างข้อยบ่เคยแพ้ใครง่าย ๆ แต่แพ้ค่ายศิริชัยแล้วมันคักหลาย อยากฮู้ว่าค่ายนี้ซ้อมจั่งใด๋\n\nเลยสิย้ายไปซ้อมนำเลย! พลอยบ่ต้องย้านเด้อ ข้อยบ่แย่งที่ ข้อยสิแย่งข้าวเหนียวอย่างเดียว\n\nถ้ามีห้องว่างตอบมาเด้อ\n— ทับทิม",
  leave:[{n:"nar",t:"คืนสุดท้ายที่ค่ายเก่า รุ่นน้องทั้งค่ายนั่งล้อมวงกินข้าวส่งทับทิม"},{n:"tabtim",f:"happy",l:"casual",t:"บ่ต้องฮ้องไห้เด้อพี่น้อง! ข้อยไปซ้อมเฉย ๆ บ่ได้ไปไส!"},
   {n:"nar",t:"ครูของเธอยื่นกระติบข้าวเหนียวใบใหญ่ให้ ทับทิมหัวเราะเสียงดัง แต่ตาแดง"},{n:"tabtim",f:"sad",l:"casual",t:"…ครูสอนข้อยตั้งแต่เตะต้นกล้วยบ่ล้ม พี่ผู้จัดการต้องดูแลทับทิมดี ๆ นะ"}],
  arrive:[{n:"nar",t:"ทับทิมลงจากรถตู้พร้อมไก่ย่างสามถุงกับปลาร้าบองหนึ่งกระปุก"},{n:"tabtim",f:"happy",l:"casual",t:"พี่ผู้จัดการ! จากนี้ทับทิมเป็นคนของค่ายศิริชัยแล้วนะ …หมายถึงนักมวย อย่าคิดมาก!"}],
  pair:"ห้องเธออยู่ตรงข้ามฉัน เสียงดังหลังสี่ทุ่มฉันเคาะผนังนะ",pairBack:"ฮ่า ๆ ได้เลยพลอย! เคาะมาเมื่อไหร่ ทับทิมจะเคาะตอบเป็นจังหวะกลองยาวเด้อ",
  hang:[
   [{n:"nar",t:"ทับทิมลากคุณไปร้านส้มตำ สั่งเองทั้งโต๊ะโดยไม่เปิดเมนู"},{n:"tabtim",f:"happy",l:"casual",t:"ตำปูปลาร้าพริกสิบเม็ด! พี่ผู้จัดการเอาจั๊กเม็ด?",choice:[
     {t:"\"สิบเม็ดเหมือนเธอ\"",b:5,then:[{n:"nar",t:"สิบนาทีต่อมาคุณดื่มน้ำแข็งไปสามแก้ว"},{n:"tabtim",f:"happy",l:"casual",t:"ฮ่า ๆ ใจถึง! ทับทิมชอบคนใจถึง …หมายถึงนักกินนะ!"}]},
     {t:"\"เม็ดเดียวพอ\"",b:3,then:[{n:"tabtim",f:"pout",l:"casual",t:"เม็ดเดียวก็เหมือนกินข้าวเปล่าแล้ว! เอ้า ทับทิมแบ่งของทับทิมให้คำหนึ่ง"}]}]}],
   [{n:"nar",t:"ทับทิมเปิดหมอลำจากโทรศัพท์ แล้วฟ้อนอยู่กลางลานค่ายคนเดียว"},{n:"tabtim",f:"happy",l:"casual",t:"มาฟ้อนด้วยกันนะพี่ผู้จัดการ! เท้าแบบนี้แหละที่ใช้เตะ",choice:[
     {t:"ลุกไปฟ้อนด้วย",b:5,then:[{n:"nar",t:"ทั้งค่ายออกมายืนดู ทับทิมจับมือคุณหมุนสามรอบแล้วหัวเราะจนนั่งลงกับพื้น"}]},
     {t:"นั่งตบมือให้จังหวะ",b:4,then:[{n:"tabtim",f:"flustered",l:"casual",t:"…มองนานจังเลย ทับทิมก็เขินเป็นนะ"}]}]}],
   [{n:"nar",t:"หลังซ้อม ทับทิมนั่งเงียบผิดปกติ มองรูปน้องชายในชุดนักศึกษาในโทรศัพท์"},{n:"tabtim",f:"sad",l:"casual",t:"น้องชายทับทิมเอง… สอบติดนิติฯ แล้ว ทับทิมชกเพื่อส่งน้องเรียนให้จบ",choice:[
     {t:"\"เขาโชคดีที่มีพี่แบบเธอ\"",b:5,then:[{n:"tabtim",f:"flustered",l:"casual",t:"…อย่าพูดแบบนี้ ทับทิมร้องไห้ง่ายนะ ไม่ได้พูดเล่น"}]},
     {t:"\"ค่ายนี้ช่วยเธอส่งเขาได้\"",b:4,then:[{n:"tabtim",f:"happy",l:"casual",t:"ค่ายนี้ใจดีจริง ๆ… ทับทิมจะชกให้หนักกว่าเดิม"}]}]}]],
  love:[{n:"nar",t:"ริมโขงตอนพลบค่ำ ทับทิมเงียบไปนานกว่าทุกครั้ง"},{n:"tabtim",f:"flustered",l:"casual",t:"แต่ก่อนทับทิมคิดว่าความสุขคือการชนะ… ตอนนี้คือได้นั่งตรงนี้กับพี่ผู้จัดการ"},{n:"tabtim",f:"happy",l:"casual",t:"อย่าบอกใครนะว่าทับทิมพูดหวานเป็น!"}],
  conf:()=>[{n:"nar",t:"ทับทิมดึงคุณออกมาหลังค่าย ที่ที่เสียงหมอลำจากห้องเธอไม่ได้ยิน"},{n:"tabtim",f:"flustered",l:"casual",t:"พี่ผู้จัดการ! ทับทิมพูดครั้งเดียวนะ ไม่ได้ล้อเล่นเหมือนทุกครั้ง"},{n:"tabtim",f:"flustered",l:"casual",t:"ทับทิมชอบพี่ผู้จัดการมาก… ข้อยมักเจ้าหลายแท้ …ตอบมาเลย ทับทิมไม่กลัวคำตอบ"}],
  yes:()=>"…แท้บ่! ฮ่า ๆ ข้อยสิเว้าใส่ทั้งค่ายเลยเด้อ! …บ่ ๆ อายอยู่ ไว้ก่อน",no:"บ่เป็นหยังเด้อ ข้อยยังอยู่ค่ายนี้ ยังกินข้าวเหนียวนำกันทุกมื้อคือเก่า",bye:"…เข้าใจแล้วเด้อ ข้อยบ่โกรธ ข้อยแค่ต้องไปเตะกระสอบดัง ๆ จักพัก"},
 alicia:{letter:"ถึงผู้จัดการ\n\nสัญญาสปอนเซอร์ของค่ายหนุมานกับนาคาหมดแล้ว ฉันไม่ต่อ และจะไม่เซ็นอะไรที่มีคำว่า \"ตลอดไป\" อย่างที่บอกไว้\n\nรินบอกว่าสัญญาค่ายศิริชัยมีแค่สองหน้า อ่านจบในห้านาที I'm interested. ไม่ได้แปลว่าอยากไปเพราะคุณนะ เพราะสัญญามันสั้นดี\n\nถ้ามีห้อง ส่งสัญญามา\n— Alicia",
  leave:[{n:"nar",t:"วันสุดท้ายที่ค่ายหนุมาน ทีมสปอนเซอร์นาคาขอให้อลิเซียไลฟ์อำลา"},{n:"alicia",f:"pout",l:"casual",t:"No. วันนี้ไม่ใช่คอนเทนต์"},
   {n:"nar",t:"เธอวางบัตรผ่านประตูไว้บนโต๊ะ ถอดสายรัดข้อมือของสปอนเซอร์ออก เหลือแค่ผ้าพันมือเก่าที่ซื้อเองตอนอายุสิบห้า"},{n:"alicia",f:"happy",l:"casual",t:"เบาตัวจัง… เรื่องแบบนี้ห้ามบอกใครนะ"}],
  arrive:[{n:"nar",t:"อลิเซียมาพร้อมกระเป๋าเดินทางห้าใบ สี่ใบเป็นชุด อีกใบเป็นขนมไทยชาววังสำหรับทั้งค่าย"},{n:"alicia",f:"flustered",l:"casual",t:"ไม่ได้ซื้อมาเอาใจใครนะ มือมันหยิบไปเอง"}],
  pair:"ฉันเตรียมตารางเวรล้างจานไว้แล้วค่ะ อลิเซียได้วันพุธกับวันเสาร์",pairBack:"Fine. …ล้างจานต้องใช้น้ำยาตัวไหน",
  hang:[
   [{n:"nar",t:"อลิเซียขอให้ช่วยถือกล้อง แต่พอเปิดกล้องได้ เธอหันเลนส์มาที่คุณ"},{n:"alicia",f:"happy",l:"casual",t:"วันนี้ถ่ายคุณบ้าง คอนเทนต์ชื่อ 'ผู้จัดการที่ไม่ยอมยิ้ม'",choice:[
     {t:"ยิ้มให้กล้อง",b:5,then:[{n:"alicia",f:"flustered",l:"casual",t:"…ไม่ต้องยิ้มขนาดนั้นก็ได้ ไฟล์นี้ไม่โพสต์ เก็บไว้ดูเอง หมายถึงเก็บไว้ตรวจสอบ"}]},
     {t:"\"ถ่ายตัวเองดีกว่า สวยกว่า\"",b:4,then:[{n:"alicia",f:"pout",l:"casual",t:"รู้อยู่แล้ว ไม่ต้องบอก …แต่บอกอีกทีก็ได้"}]}]}],
   [{n:"nar",t:"อลิเซียนั่งอ่านคอมเมนต์ในโทรศัพท์ นิ้วหยุดที่ข้อความหนึ่งนานผิดปกติ"},{n:"alicia",f:"sad",l:"casual",t:"'ดังเพราะหน้าตา' …ยังมีคนพิมพ์มาอยู่ดี ทั้งที่ได้ถ้วยมาแล้ว",choice:[
     {t:"\"ถ้วยไม่ได้มาเพราะหน้าตา\"",b:5,then:[{n:"alicia",f:"flustered",l:"casual",t:"…I know. แต่พอคุณพูด มันฟังดูจริงกว่าตอนฉันพูดเอง"}]},
     {t:"ปิดหน้าจอให้เธอ",b:4,then:[{n:"alicia",f:"happy",l:"casual",t:"Rude. …ขอบคุณ"}]}]}],
   [{n:"nar",t:"รินกับอลิเซียนั่งตรวจสัญญาไฟต์ของค่ายด้วยกัน ปากกาแดงสองด้าม"},{n:"alicia",f:"happy",l:"casual",t:"ข้อ 6 ค่าตัวต่ำไป ผู้จัดการ ต่อรองเป็นไหม",choice:[
     {t:"\"สอนหน่อยสิ\"",b:5,then:[{n:"alicia",f:"happy",l:"casual",t:"บทเรียนที่หนึ่ง อย่ายิ้มก่อนอีกฝ่ายพูดตัวเลข …คุณยิ้มอยู่นั่นไง fail"}]},
     {t:"\"มีเธอกับรินอยู่แล้ว\"",b:4,then:[{n:"alicia",f:"flustered",l:"casual",t:"เอาเปรียบกันชัด ๆ …ก็ได้ ฉันทำให้"}]}]}]],
  love:[{n:"nar",t:"อลิเซียพาไปล่องเรือที่อยุธยาอีกครั้ง โทรศัพท์ของเธอปิดอยู่ในกระเป๋า"},{n:"alicia",f:"flustered",l:"casual",t:"ครั้งก่อนบอกว่าคืนนี้ไม่ใช่คอนเทนต์… ครั้งนี้ก็เหมือนกัน และครั้งหน้าด้วย"},{n:"alicia",f:"happy",l:"casual",t:"Don't get used to it. …ล้อเล่น get used to it"}],
  conf:()=>[{n:"nar",t:"อลิเซียปิดประตูห้องซ้อม ปิดไฟสปอตไลต์ เหลือแค่ไฟดวงเล็กเหนือกระสอบ"},{n:"alicia",f:"flustered",l:"casual",t:"Listen. ฉันพูดครั้งเดียว ไม่มีรีเทค"},{n:"alicia",f:"flustered",l:"casual",t:"ฉันชอบคุณ ไม่ใช่ในฐานะผู้จัดการ ตอบมาตรง ๆ ฉันไม่ชอบสัญญาที่อ่านไม่ออก"}],
  yes:()=>"…Deal. สัญญาฉบับนี้ไม่มีวันหมดอายุ แต่ก็ไม่มีคำว่าตลอดไปนะ ต้องต่อทุกวัน",no:"OK. ฉันเคารพคำตอบ …ไม่ได้ร้องไห้ ตาแห้งเฉย ๆ",bye:"…เข้าใจแล้ว ฉันไม่เซ็นอะไรที่อีกฝ่ายไม่อยากเซ็นอยู่แล้ว"},
 chaba:{letter:"ผู้จัดการ\n\nพี่ชายว่าให้มา\nบอกว่าอยู่ภูเก็ตคนเดียวได้ ดูแลตัวเองได้\n\nมะลิว่าห้องข้าง ๆ ยังว่าง\n\nถ้าม่ายว่างก็ม่ายเป็นไร\n— ชบา",
  leave:[{n:"nar",t:"ท่าเรือภูเก็ตตอนเช้า พี่ชายของชบาเข็นรถมาส่งถึงหน้าค่ายไชยาอันดามัน"},{n:"nar",t:"เขายื่นเปลือกหอยให้หนึ่งอัน \"เอาไปให้มะลิ บอกว่าพี่ฝาก\""},
   {n:"chaba",f:"sad",l:"casual",t:"…จะกลับมาทุกงานชักพระ ไม่ขาด"},{n:"nar",t:"ชบาขึ้นรถโดยไม่หันหลังกลับ จนพ้นโค้งแรกถึงยอมมองกระจก"}],
  arrive:[{n:"nar",t:"ชบามาถึงพร้อมเป้ใบเดียวกับถุงขนมลา"},{n:"chaba",f:"happy",l:"casual",t:"ผู้จัดการ ฝากด้วย"}],
  pair:"พี่ชบา! ห้องข้างมะลิค่ะ มะลิปูผ้าปูที่นอนลายดอกชบาไว้ให้ด้วย!",pairBack:"…ม่ายต้องก็ได้ (คืนนั้นทั้งค่ายเห็นว่าเธอนอนกอดหมอนลายเดียวกัน)",
  hang:[
   [{n:"nar",t:"ชบาซ่อมรั้วหลังค่ายอีกแล้ว ทั้งที่รั้วไม่ได้พัง"},{n:"chaba",f:"happy",l:"casual",t:"ส่งค้อนมา",choice:[
     {t:"ส่งค้อนแล้วจับไม้ให้",b:5,then:[{n:"nar",t:"สองชั่วโมงผ่านไปแทบไม่มีใครพูด รั้วแข็งแรงขึ้นกว่าเดิมมาก"},{n:"chaba",f:"happy",l:"casual",t:"…หรอย วันนี้"}]},
     {t:"\"รั้วไม่ได้พังนะ\"",b:3,then:[{n:"chaba",f:"pout",l:"casual",t:"รู้ อยากตอก"}]}]}],
   [{n:"nar",t:"แมวจรตัวหนึ่งมานอนบนตักชบา เธอนั่งนิ่งไม่ขยับมาสี่สิบนาทีแล้ว"},{n:"chaba",f:"flustered",l:"casual",t:"…ไม่ได้ชอบ มันมาเอง",choice:[
     {t:"นั่งลงข้าง ๆ ไม่พูดอะไร",b:5,then:[{n:"nar",t:"แมวย้ายมานอนตักคุณ ชบามองแมวแบบโดนหักหลัง แล้วหัวเราะออกมาเบา ๆ"}]},
     {t:"\"ตั้งชื่อให้มันไหม\"",b:4,then:[{n:"chaba",f:"happy",l:"casual",t:"…ไข่เค็ม (มะลิได้ยินแล้วดีใจทั้งวัน)"}]}]}],
   [{n:"nar",t:"เย็นวันอาทิตย์ ชบาวิดีโอคอลกับพี่ชาย แล้วยื่นโทรศัพท์มาให้กลางสาย"},{n:"chaba",f:"flustered",l:"casual",t:"พี่อยากคุยกับผู้จัดการ",choice:[
     {t:"\"ฝากน้องสาวไว้กับค่ายเราได้\"",b:5,then:[{n:"nar",t:"พี่ชายหัวเราะ ชบาแย่งโทรศัพท์คืนแล้ววางสายทันที หูแดงไปถึงคอ"}]},
     {t:"เล่าว่าชบาซ้อมหนักแค่ไหน",b:4,then:[{n:"chaba",f:"happy",l:"casual",t:"…ไม่ต้องเล่าทุกเรื่องก็ได้"}]}]}]],
  love:[{n:"nar",t:"ชบาชวนออกไปทะเลตอนกลางคืน ขี่มอไซค์พ่วงข้างมาเอง ทั้งที่คุณมีรถ"},{n:"chaba",f:"flustered",l:"casual",t:"ให้นั่งคนแรกเหมือนเดิม"},{n:"chaba",f:"happy",l:"casual",t:"…อยู่ต่ออีกวันได้ไหม ไซ ถามเหมือนเดิม"}],
  conf:()=>[{n:"nar",t:"ชบาเคาะประตูสามที แล้วยืนนิ่งอยู่นานจนคุณต้องเปิดเอง"},{n:"chaba",f:"flustered",l:"casual",t:"ผู้จัดการ"},{n:"nar",t:"ลมพัดผ่านไปหนึ่งรอบ"},{n:"chaba",f:"flustered",l:"casual",t:"…ชอบ แค่นั้น พูดยาวไม่เป็น"}],
  yes:()=>"…อืม (เธอจับมือคุณแน่น แล้วเดินกลับห้องไปเฉย ๆ)",no:"…ม่ายเป็นไร ยังซ่อมรั้วด้วยกันได้",bye:"…รู้แล้ว ม่ายต้องแหลงต่อ"}};
/* v1.91.30: champions who move in get a profile, gift tastes and gift lines like the main cast */
/* ---------- v1.91.134 (Man): champions who moved in get the heroines' rhythm ----------
   time together: her first three + two more new places, then short visits · heart scenes at bond 40/55/70 (before she confesses at 75)
   · as lovers: scenes after 2, 8 and 16 weeks. Heart and love scenes play at camp, one a week, through the regional week scene. */
/* v1.91.300: has this heart (bond threshold) / lover scene already played? lets overlapping scenes acknowledge each other */
const rgHSeen=(G,c,th)=>!!(G.region&&G.region.hs&&G.region.hs[c]&&G.region.hs[c][th]),rgLSeen=(G,c,w)=>!!(G.region&&G.region.ls&&G.region.ls[c]&&G.region.ls[c][w]);
const RG_HANG2={},RG_AGAIN={},RG_HEART={},RG_LOVE2={},RG_HEART_AT=[40,55,70],RG_LOVE_AT=[2,8,16];
function rgRelDue(G){const R=G.region;if(!R||!R.joined)return null;const now=gameWeek(G);R.hs=R.hs||{};R.ls=R.ls||{};
  for(const cid of Object.keys(R.joined)){const f=G.F[cid];if(!f||f.camp!=="player"||(typeof isAway==="function"&&isAway(G,cid)))continue;
    const hs=R.hs[cid]=R.hs[cid]||{};if(RG_HEART[cid])for(const th of RG_HEART_AT)if(!hs[th]&&(f.bond||0)>=th&&RG_HEART[cid][th]){hs[th]=now;return {cid,steps:RG_HEART[cid][th](G)};}
    {const ar=rgArcDue(G,cid,f,now);if(ar)return ar;}
    if(R.lov&&R.lov[cid]!=null&&RG_PAIRSAY[cid]){R.lr=R.lr||{};const r=RG_ORDER.find(x=>RG_CID0[x]===cid),pid=r&&RG_CH[r]&&RG_CH[r].pair,pf=pid&&G.F[pid],solo=!(typeof partners==="function"&&partners(G).length)&&!Object.keys(R.lov).some(k=>k!==cid&&G.F[k]);
      if(!R.lr[cid]&&now-R.lov[cid]>=1&&solo&&pf&&pf.camp==="player"&&!(typeof isAway==="function"&&isAway(G,pid))){R.lr[cid]=now;return {cid,steps:RG_PAIRSAY[cid]};}}
    if(R.lov&&R.lov[cid]!=null&&RG_LOVE2[cid]){const ls=R.ls[cid]=R.ls[cid]||{};for(const w of RG_LOVE_AT)if(!ls[w]&&now-R.lov[cid]>=w){ls[w]=now;return {cid,steps:RG_LOVE2[cid][w](G)};}}}
  return null;}
/* v1.91.317 (Man 4 ธ.ค.): Sportygal arc — the group is famous because of Alicia alone. Six camp scenes after she moves in
   (offer to go solo → a sea of light sticks with one name → camp clips that make Mabelle and Minnie known by their own names →
   2 a.m. rehearsal on the camp ring → "no solo, three names the same size" → the sunflower-field concert that doesn't sell out).
   Plan: claude/alicia-sportygal-arc.md. Finishing it unlocks the SSR "ป้ายไฟสามชื่อ". */
const RG_ARC={};
const rgArcDone=(G,c)=>!!(G.region&&G.region.arc&&G.region.arc[c]&&G.region.arc[c].i>=(RG_ARC[c]||[]).length&&(RG_ARC[c]||[]).length>0);
function rgArcDue(G,cid,f,now){const L=RG_ARC[cid];if(!L)return null;const R=G.region;R.arc=R.arc||{};const a=R.arc[cid]=R.arc[cid]||{i:0,w:-99};
  if(a.i>=L.length)return null;const S=L[a.i];if(now-a.w<S.gap||!S.need(G,f))return null;a.i++;a.w=now;return {cid,steps:S.steps(G)};}
{const AL=(f,t,x)=>Object.assign({n:"alicia",f,l:"casual",t},x||{}),NR=(t,x)=>Object.assign({n:"nar",t},x||{}),
 MB=(t,img)=>({n:"npc",who:"มาเบลล์",img:img||"mabelle",t}),MN=(t,img)=>({n:"npc",who:"มินนี่",img:img||"minnie",t}),
 MT=(t,img)=>({n:"npc",who:"มิ้นท์",img:img||"mint",t}),EX=t=>({n:"npc",who:"ผู้บริหารค่ายเพลง",t}),bo=n=>G2=>add(G2,"alicia","bond",n);
RG_ARC.alicia=[
 {gap:0,need:(G,f)=>rgHSeen(G,"alicia",40)&&(f.bond||0)>=45,steps:G=>[
  NR("ดึกแล้ว อลิเซียนั่งคนเดียวที่ม้านั่งหน้าค่าย มือถือคว่ำอยู่บนตัก",{bg:"night"}),
  AL("sad","อีเมลจากค่ายเพลงค่ะ อัลบั้มเดี่ยว หน้าปกเขียนว่า ALICIA ตัวโต ๆ"),
  AL("sad","Sportygal อยู่ในเครดิตแค่สองเพลง คำว่า featuring ตัวเล็กกว่าชื่อโปรดิวเซอร์อีก",{choice:[
   {t:"\"แล้วเธออยากได้อะไร\"",fx:bo(5),then:[AL("flustered","อยากได้ทุกอย่างแบบเด็ก ๆ ค่ะ อยากชก อยากร้อง แล้วอยากให้คนจำชื่อมาเบลล์กับมินนี่ได้ด้วย …Too much?")]},
   {t:"\"บอกสองคนนั้นหรือยัง\"",fx:bo(4),then:[AL("sad","ยังค่ะ ถ้าบอก มาเบลล์จะยิ้มแล้วบอกว่า 'ไปเลย' …แล้วฉันจะไม่มีวันรู้ว่าเธอคิดยังไงจริง ๆ")]},
   {t:"นั่งเงียบ ๆ อยู่ข้าง ๆ",fx:bo(4),then:[NR("สิบนาทีผ่านไป อลิเซียเอนหัวมาพิงไหล่ มือถือยังคว่ำอยู่เหมือนเดิม"),AL("happy","ขอบคุณที่ไม่ถามค่ะ คืนนี้ฉันยังไม่มีคำตอบ")]}]})]},
 {gap:2,need:()=>true,steps:G=>[
  NR("มินิคอนเสิร์ตที่สุพรรณบุรี ผู้จัดการไปช่วยมิ้นท์ยกของ หน้าเวทีมีป้ายไฟสามร้อยกว่าอัน",{bg:"backstage"}),
  NR("ทุกอันเขียนว่า ALICIA บางอันมีรูปหัวใจ บางอันมีรูปนวม ไม่มีชื่ออื่นสักอัน"),
  NR("หลังเวที มาเบลล์นั่งกินข้าวกล่องคนเดียวที่บันไดหนีไฟ มินนี่เดินผ่านมาพร้อมขวดน้ำ"),
  MN("เราเป็นแดนเซอร์หน้าสวยไงมาเบลล์ แดนเซอร์ไม่ต้องมีป้ายไฟ ฮ่า","minnie_smirk"),
  MB("ฮ่า… ใช่"),
  NR("ประตูห้องแต่งตัวแง้มอยู่ อลิเซียได้ยินทุกคำ",{choice:[
   {t:"ไปนั่งกินข้าวกับมาเบลล์",fx:bo(4),then:[MB("ผู้จัดการค่ายมวยมานั่งบันไดหนีไฟทำไมคะ …ไม่ได้น้อยใจนะ ตอนปั่นทีมชาติก็ไม่มีใครถือป้ายชื่อฉันเหมือนกัน ชินแล้ว"),NR("เธอพูดยิ้ม ๆ แต่ข้าวในกล่องยังเหลือเกือบเต็ม")]},
   {t:"ไปหามินนี่",fx:bo(4),then:[MN("ขำ ๆ น่า พูดเล่น …แต่ถ้าวันหนึ่งมีป้ายชื่อฉันสักอัน ฉันจะขอเก็บกลับบ้าน แขวนไว้ข้างเสื้อทีมชาติ")]}]}),
  AL("sad","…ป้ายไฟสามร้อยอัน ฉันนับได้ชื่อเดียว")]},
 {gap:2,need:()=>true,steps:G=>[
  NR("ผู้จัดการชวนมาเบลล์กับมินนี่มาค้างที่ค่ายสองวัน ไม่มีค่ายเพลง ไม่มีสปอนเซอร์ มีแค่กล้องมือถือของอลิเซีย",{bg:"camp_day"}),
  NR("เช้าแรก มาเบลล์ปั่นจักรยานนำนักมวยวิ่งรอบทุ่ง ขึ้นเนินแรกไม่มีใครตามทัน"),
  NR("บ่าย มินนี่สอนเด็กคลาสกะทิชู้ตบาสกับห่วงที่ตอกติดเสาค่าย เด็กคนเล็กชู้ตลงลูกแรกแล้ววิ่งรอบเวที"),
  {n:"kati",f:"happy",l:"casual",t:"เด็ก ๆ ขอให้พี่มินนี่มาทุกเสาร์เลยค่ะ!"},
  AL("happy","ฉันอยู่หลังกล้องทั้งสองวัน ไม่โผล่สักวินาที …ลงคลิปไหนก่อนดีคะ",{choice:[
   {t:"\"คลิปมาเบลล์นำวิ่ง\"",fx:bo(4),then:[NR("คืนนั้นคลิปขึ้นหน้าฟีด คอมเมนต์แรกเขียนว่า 'พี่มาเบลล์ปั่นขึ้นเนินแบบนี้ ทีมชาติเสียดายแย่เลย'"),MB("มีคนจำได้ว่าฉันเคยติดทีมชาติ… ทั้งที่ไม่มีอลิเซียในคลิปเลย","mabelle_excited")]},
   {t:"\"คลิปมินนี่สอนเด็ก\"",fx:bo(4),then:[NR("คืนนั้นคลิปขึ้นหน้าฟีด คนแชร์ต่อพร้อมคำว่า 'ครูมินนี่'"),MN("ครูมินนี่! ใครตั้งเนี่ย …เอาไปเป็นชื่อในไอจีได้ไหม","minnie_smirk")]}]}),
  AL("flustered","ยอดวิวน้อยกว่าคลิปฉันครึ่งหนึ่ง แต่ในคอมเมนต์ไม่มีชื่อฉันเลยสักอัน …Best numbers ever.")]},
 {gap:2,need:()=>true,steps:G=>[
  NR("ตีสอง ไฟบนเวทีมวยของค่ายยังเปิดอยู่ สามคนซ้อมเต้นเพลงใหม่บนผ้าใบ",{bg:"gym_night"}),
  MN("ท่อนนี้หมุนตัวแล้วสไลด์ซ้าย เหมือนตอนอลิเซียหลบหมัดเลย"),
  AL("happy","ฟุตเวิร์กมวยค่ะ ก้าวสั้น น้ำหนักอยู่ปลายเท้า ไม่ล้มแน่นอน"),
  NR("มิ้นท์เดินขึ้นมาพร้อมหม้อข้าวต้มกับชามสี่ใบ ทุกคนนั่งกินบนขอบเวที"),
  AL("sad","ปีนั้นเราสามคนหลุดทีมชาติปีเดียวกัน มาเบลล์เข่าเจ็บ มินนี่โดนตัดชื่อ ฉันเป็นคนโทรไปชวนทั้งสองคนมาทำวง"),
  AL("sad","ฉันบอกว่า 'เดี๋ยวคนก็จำเราได้เหมือนตอนใส่เสื้อทีมชาติ' …สามปีแล้ว คนจำได้แค่คนเดียว"),
  MB("ยัยนี่ ถ้าไม่ชวน ป่านนี้ฉันขายจักรยานมือสองอยู่ที่บ้าน ไม่ได้ขึ้นเวทีสักครั้ง"),
  MN("ฉันก็ไม่ได้มาเพราะอยากดังนะ ฉันมาเพราะเธอโทรมาตอนตีสองแบบนี้แหละ"),
  NR("อลิเซียก้มหน้าลงกับชามข้าวต้ม",{choice:[
   {t:"\"ตอบค่ายเพลงได้แล้วนะ\"",fx:bo(5),then:[AL("happy","…ได้แล้วค่ะ พรุ่งนี้ฉันกับมิ้นท์จะไปด้วยกัน")]},
   {t:"ยกชามข้าวต้มขึ้นชน",fx:bo(4),then:[NR("ชามสี่ใบชนกันกลางเวที มิ้นท์ทำข้าวต้มหกใส่ตัก"),AL("happy","Cheers. …พรุ่งนี้ไปตอบค่ายเพลงกันค่ะ")]}]})]},
 {gap:1,need:()=>true,steps:G=>[
  NR("ห้องประชุมค่ายเพลง อลิเซียนั่งตรงข้ามผู้บริหาร มิ้นท์นั่งข้าง ๆ กอดแฟ้มไว้แน่น",{bg:"hall"}),
  EX("อัลบั้มเดี่ยวขายได้แน่นอน วงสามคนขายได้เพราะคุณอยู่ในวง ผมแค่พูดตามตัวเลข"),
  AL("sad","ฉันไม่ออกเดี่ยวค่ะ และงานต่อไป โปสเตอร์ต้องมีชื่อสามคนตัวเท่ากัน"),
  EX("แล้วถ้าคนไม่ซื้อบัตรล่ะครับ"),
  MT("ด-ดิฉันจองเวทีไว้แล้วค่ะ คอนเสิร์ตกลางทุ่งทานตะวันลพบุรี ช่วงดอกบาน ชื่อสามคนเท่ากัน ลองหนึ่งรอบ","mint_flustered"),
  EX("หนึ่งรอบ ถ้าตัวเลขไม่ถึง เรากลับมาคุยเรื่องอัลบั้มเดี่ยว"),
  NR("ออกจากห้อง มิ้นท์นั่งยอง ๆ หน้าลิฟต์ มือยังสั่น"),
  MT("ดิฉันจองเวทีไว้ตั้งแต่เมื่อวาน ยังไม่ได้ถามใครเลยค่ะ…","mint_flustered"),
  AL("happy","Mint, you're the best manager. …ผู้จัดการ วันคอนเสิร์ตมานั่งแถวหน้านะคะ")]},
 {gap:2,need:()=>true,steps:G=>[
  NR("คอนเสิร์ต Sportygal กลางทุ่งทานตะวันลพบุรี โปสเตอร์หน้างานมีชื่อสามคนตัวเท่ากัน",{bg:"sunflower_stage"}),
  NR("ที่นั่งเต็มราวสามในสี่ แถวหลังยังว่างอยู่หลายแถว ผู้บริหารค่ายเพลงยืนดูอยู่ข้างเวที ไม่ยิ้ม"),
  AL("happy","เพลงแรกฉันขอเปิดเองนะคะ!"),
  NR("เพลงสุดท้าย ไฟบนเวทีหรี่ลง ป้ายชื่ออลิเซียยังมากที่สุด แต่มีป้าย MABELLE กับ MINNIE กระจายอยู่ทั่วทุ่ง บางอันเขียนด้วยมือ"),
  MN("ใครเขียนชื่อฉันผิด MINIE ตัวเดียว! …อย่าเพิ่งเอาลงนะ ฉันจะขอเก็บ","minnie_smirk"),
  NR("ทั้งทุ่งร้องท่อนฮุกตามจนอลิเซียต้องลดไมค์ลง"),
  MB("อลิเซีย ร้องไห้อีกแล้ว รอบที่สองของปี","mabelle_excited"),
  AL("flustered","ไม่ใช่ร้องไห้ค่ะ ฉันนับชื่ออยู่ …ครบแล้ว"),
  NR("หลังเวที ผู้บริหารยื่นกระดาษยอดขายบัตรให้ ยังไม่ถึงเป้า"),
  EX("ตัวเลขไม่ถึงนะครับ"),
  AL("happy","ค่ะ งั้นปีหน้าเราขายเอง สามคน"),
  NR("ผู้บริหารเก็บกระดาษใส่กระเป๋าแล้วเดินออกไป แต่หยุดมองป้าย MINIE ที่ตกอยู่บนพื้นอยู่นาน",{choice:[
   {t:"\"ปีหน้าจะนั่งแถวหน้าอีก\"",fx:bo(5),then:[AL("happy","สัญญาแล้วนะคะ แถวหน้า ตรงกลาง ถือป้ายสามชื่อ")]},
   {t:"\"ชอบป้ายไหนที่สุด\"",fx:bo(4),then:[AL("flustered","MINIE ตัวเดียวค่ะ คนเขียนตั้งใจมาก …สะกดผิดแต่ตั้งใจ เหมือนพวกเราเลย")]}]})]}];}
/* ---- ใบบัว ---- */
RG_HANG2.baibua=[
 [{n:"nar",t:"บ่ายวันอาทิตย์ ใบบัวยืมแพไม้ไผ่ของลุงข้างค่ายมาจอดรอที่ท่าน้ำปิง ถือไม้ถ่อไว้ในมือ"},
  {n:"baibua",f:"happy",l:"casual",t:"ที่บ้านหนูมีสระบัว แต่บ่มีแม่น้ำเจ้า… อยากลองถ่อแพดูสักครั้ง ผู้จัดการนั่งเฉย ๆ ก็พอ"},
  {n:"nar",t:"แพหมุนไปครึ่งรอบ ใบบัวหัวเราะจนไม้ถ่อเกือบหลุดมือ",choice:[
   {t:"ช่วยถ่ออีกฝั่ง",b:5,then:[{n:"baibua",f:"flustered",l:"casual",t:"จังหวะเดียวกันแล้วเจ้า… แพมันตรงเลย เหมือนตอนเราซ้อมเป้าคู่กัน"}]},
   {t:"นั่งดูเธอถ่อจนถึงโค้งน้ำ",b:4,then:[{n:"baibua",f:"happy",l:"casual",t:"ถึงโค้งแล้ว! หนูทำได้… ผู้จัดการปรบมือให้หนูด้วยเน้อ"}]}]}],
 [{n:"nar",t:"กลิ่นหอมจากครัวค่ายตั้งแต่ตีห้า ใบบัวกับกะทินั่งห่อขนมจ็อกด้วยใบตองกองโต"},
  {n:"kati",f:"happy",l:"casual",t:"ใบบัวห่อสวยกว่าหนูทุกลูกเลยค่ะ! ผู้จัดการมาช่วยห่อด้วยสิคะ"},
  {n:"baibua",f:"happy",l:"casual",t:"พับใบตองแบบนี้ แล้วกดตรงยอดเบา ๆ เจ้า… บ่ต้องกลัวขาด",choice:[
   {t:"ห่อให้เบี้ยวที่สุดเพื่อให้สองคนขำ",b:4,then:[{n:"kati",f:"happy",l:"casual",t:"ฮ่า ๆ ลูกนี้ของผู้จัดการ หนูจะเก็บไว้กินเองค่ะ!"},{n:"baibua",f:"flustered",l:"casual",t:"…หนูขอลูกนั้นได้บ่เจ้า"}]},
   {t:"ตั้งใจห่อตามที่เธอสอนทีละขั้น",b:5,then:[{n:"baibua",f:"happy",l:"casual",t:"ลูกนี้สวยกว่าของกะทิอีกเจ้า… อย่าบอกกะทินะ"}]}]}]];
RG_AGAIN.baibua=[
 [{n:"nar",t:"เย็นนั้นใบบัวชงชาร้อนสองแก้ว นั่งดูไฟเมืองเชียงใหม่ค่อย ๆ ติดทีละดวง"},{n:"baibua",f:"happy",l:"casual",t:"ตรงนี้เงียบดีเจ้า… นั่งด้วยกันเฉย ๆ ก็พอ"}],
 [{n:"nar",t:"หลังซ้อม ใบบัวกดจุดที่ไหล่ให้ทีละจุดแบบที่แม่สอน"},{n:"baibua",f:"flustered",l:"casual",t:"ไหล่ผู้จัดการแข็งเหมือนไม้สักเลยเจ้า… ทำงานหนักไปอีกแล้ว"}],
 [{n:"nar",t:"ใบบัวรดน้ำบัวในโอ่งดินที่เอามาจากบ้าน วันนี้มีดอกตูมดอกแรก"},{n:"baibua",f:"happy",l:"casual",t:"มันชอบที่นี่เจ้า… เหมือนหนู"}]];
RG_HEART.baibua={
 40:G=>[{n:"nar",t:"วันหยุด แม่ของใบบัววิดีโอคอลมาจากสปา เสียงน้ำตกจำลองดังอยู่ข้างหลัง"},
  {n:"npc",who:"แม่ใบบัว",t:((G.region.side||{}).north||{}).won?"สปาคนเยอะขึ้นทุกวันเลยลูก ตั้งแต่ข่าวเรื่องจินหลง คนมาเพราะอยากเห็นสปาที่ค่ายมวยช่วยกันปกป้อง":"สปาเรียบร้อยดีลูก พ่อเดินได้ไกลขึ้นแล้ว อย่าห่วงทางบ้านเลย"},
  {n:"nar",t:"วางสายแล้ว ใบบัวนั่งเงียบอยู่นาน"},
  {n:"baibua",f:"sad",l:"casual",t:"หนูย้ายมาอยู่ที่นี่… บางคืนหนูกลัวว่าหนูทิ้งบ้านมาเจ้า ทิ้งพ่อ ทิ้งแม่ ทิ้งสระบัว",choice:[
   {t:"\"เธอไม่ได้ทิ้ง เธอพาชื่อบ้านมาชกด้วยทุกไฟต์\"",fx:G2=>add(G2,"baibua","bond",4),then:[{n:"baibua",f:"happy",l:"casual",t:"…พาชื่อบ้านมาด้วย เจ้า หนูจะคิดแบบนั้นทุกครั้งที่ขึ้นเวที"}]},
   {t:"\"วันหยุดหน้าไปเยี่ยมบ้านด้วยกัน\"",fx:G2=>add(G2,"baibua","bond",5),then:[{n:"baibua",f:"flustered",l:"casual",t:"ไปด้วยกัน… แม่ต้องทำแกงฮังเลหม้อใหญ่แน่ ๆ เจ้า"}]}]}],
 55:G=>[{n:"nar",t:"เช้าวันเสาร์ ชายวัยกลางคนเดินเข้าประตูค่ายช้า ๆ ไม่มีไม้เท้า ใบบัววิ่งไปหาทั้งที่ยังพันมืออยู่"},
  {n:"npc",who:"พ่อใบบัว",t:"เข่าพ่อดีขึ้นแล้ว เลยอยากมาดูลูกซ้อมกับตาตัวเองสักครั้ง"},
  {n:"nar",t:"ใบบัวซ้อมเป้าคู่กับกะทิทั้งเช้า พ่อของเธอนั่งดูอยู่ข้างเวที ไม่พูดอะไรเลย"},
  {n:"npc",who:"พ่อใบบัว",t:"สมุดเล่มนี้ผมจดไฟต์ของลูกมาตั้งแต่แกชกไฟต์แรก หน้าสุดท้ายยังว่าง… ผมว่าคุณควรเป็นคนจดหน้าต่อไป"},
  {n:"baibua",f:"flustered",l:"casual",t:"พ่อ! …ผู้จัดการบ่ต้องรับก็ได้เจ้า",choice:[
   {t:"รับสมุดไว้สองมือ",fx:G2=>add(G2,"baibua","bond",5),then:[{n:"npc",who:"พ่อใบบัว",t:"ดี ฝากลูกด้วยนะครับ"},{n:"baibua",f:"sad",l:"casual",t:"…พ่อบ่เคยฝากหนูกับใครเลยเจ้า"}]},
   {t:"\"จดด้วยกันสองคนกับใบบัวนะ\"",fx:G2=>add(G2,"baibua","bond",4),then:[{n:"npc",who:"พ่อใบบัว",img:"baibua_dad_smile",t:"ฮ่า ๆ ได้ แบบนั้นดีกว่า"},{n:"baibua",f:"happy",l:"casual",t:"จดด้วยกัน… หน้าต่อไปหนูขอเขียนชื่อค่ายศิริชัยตัวใหญ่ ๆ เจ้า"}]}]}],
 70:G=>[{n:"nar",t:"ดึกแล้ว เสียงกี่ทอผ้าเล็ก ๆ ดังมาจากห้องใบบัว เธอขอยืมกี่ของยายมาตั้งแต่เดือนก่อน"},
  {n:"baibua",f:"flustered",l:"casual",t:"ยายเป็นไทลื้อเจ้า ยายบอกว่าผ้าที่ทอให้ใครสักคน… คนนั้นจะหาทางกลับบ้านถูกเสมอ"},
  {n:"nar",t:"ผืนผ้าเล็ก ๆ ยาวไม่ถึงศอก ลายดอกบัวสีชมพูอยู่ตรงกลาง มีเส้นด้ายแดงเส้นเดียววิ่งผ่านทั้งผืน"},
  {n:"baibua",f:"flustered",l:"casual",t:"เส้นแดงนี่คือทางกลับค่าย… ผืนนี้ของผู้จัดการเจ้า ทอผิดไปสามที แต่บ่เริ่มใหม่ หนูอยากให้มันมีรอยของหนูอยู่",choice:[
   {t:"ผูกผ้าไว้ที่ข้อมือทันที",fx:G2=>add(G2,"baibua","bond",5),then:[{n:"baibua",f:"happy",l:"casual",t:"…ผูกแน่นด้วย หนูนึกว่าจะเก็บใส่ลิ้นชัก"}]},
   {t:"\"รอยที่ทอผิดนั่นแหละที่ชอบที่สุด\"",fx:G2=>add(G2,"baibua","bond",5),then:[{n:"baibua",f:"flustered",l:"casual",t:"ผู้จัดการพูดแบบนี้… หนูจะทอผิดทุกผืนเลยเจ้า"}]}]}]};
RG_LOVE2.baibua={
 2:G=>{const A=G.player.gender==="f"?"ปี้":"อ้าย";return [{n:"nar",t:"มื้อเย็นที่โต๊ะยาวของค่าย ใบบัวนั่งข้างผู้จัดการเป็นครั้งแรกต่อหน้าทุกคน"},
  {n:"baibua",f:"flustered",l:"casual",t:`${A}เจ้า… ตักแกงให้หนูหน่อย`},{n:"nar",t:"ทั้งโต๊ะเงียบกริบ แล้วกะทิก็หัวเราะลั่นเป็นคนแรก"},
  {n:"kati",f:"happy",l:"casual",t:"ใบบัวเรียกแล้ว! เรียกต่อหน้าทุกคนแล้วค่ะ!"},
  {n:"baibua",f:"flustered",l:"casual",t:"…ก็เป็นแฟนกันแล้วนี่เจ้า จะให้หนูแอบเรียกไปถึงเมื่อไหร่",choice:[
   {t:"ตักแกงให้เต็มถ้วย",fx:G2=>add(G2,"baibua","bond",4),then:[{n:"baibua",f:"happy",l:"casual",t:"เต็มเกินแล้วเจ้า… แต่หนูกินหมดเน้อ"}]},
   {t:`เรียกเธอว่า "บัว" กลับต่อหน้าทุกคน`,fx:G2=>add(G2,"baibua","bond",5),then:[{n:"baibua",f:"flustered",l:"casual",t:"…บัว เจ้า เรียกแบบนั้นต่อไปเน้อ"}]}]}];},
 8:G=>[{n:"nar",t:"คืนยี่เป็ง ริมแม่น้ำปิงหลังค่าย ใบบัวจุดไส้โคมลอยด้วยมือที่สั่นนิด ๆ"},
  {n:"baibua",f:"happy",l:"casual",t:"ทุกปีหนูขอให้ชนะ ปีนี้หนูบ่ขอเรื่องมวยเลยเจ้า"},
  {n:"nar",t:"โคมสองใบลอยขึ้นไปพร้อมกัน ลมพาไปทางเดียวกันจนลับตา"},
  {n:"baibua",f:"flustered",l:"casual",t:"…หนูขอให้ได้ปล่อยโคมแบบนี้ด้วยกันทุกปี ผู้จัดการขออะไรเจ้า",choice:[
   {t:"\"ขอเหมือนกันเลย\"",fx:G2=>add(G2,"baibua","bond",5),then:[{n:"baibua",f:"happy",l:"casual",t:"งั้นโคมสองใบนั้นก็ขอเรื่องเดียวกันเจ้า… มันต้องเป็นจริงแน่"}]},
   {t:"\"ความลับ บอกไม่ได้\"",fx:G2=>add(G2,"baibua","bond",3),then:[{n:"baibua",f:"pout",l:"casual",t:"ขี้โกง… หนูบอกไปแล้วนะเจ้า"}]}]}],
 16:G=>[{n:"nar",bg:"home_baibua",t:"แม่ของใบบัวเชิญไปกินข้าวเย็นที่บ้าน โต๊ะไม้ยาวข้างสระบัวเต็มไปด้วยกับข้าวเมืองทุกอย่างที่นึกออก"},
  {n:"npc",who:"พ่อใบบัว",t:"ผมไม่ถามเรื่องมวยแล้วนะ ลูกผมชกเก่งกว่าผมตอนหนุ่มไปแล้ว …ผมขอถามเรื่องเดียว คุณจะดูแลแกไหม"},
  {n:"baibua",f:"flustered",l:"casual",t:"พ่อเจ้า! ถามแบบนั้นต่อหน้าแขกได้จะใด!",choice:[
   {t:"\"ดูแลกันและกัน เธอก็ดูแลมาตลอด\"",fx:G2=>add(G2,"baibua","bond",5),then:[{n:"npc",who:"พ่อใบบัว",img:"baibua_dad_smile",t:"…ตอบดี กินข้าวต่อเถอะ"},{n:"baibua",f:"happy",l:"casual",t:"พ่อยิ้มแล้วเจ้า… พ่อบ่ค่อยยิ้มให้ใครง่าย ๆ เลย"}]},
   {t:"\"ตราบที่เธออยากให้ดูแล\"",fx:G2=>add(G2,"baibua","bond",4),then:[{n:"npc",who:"พ่อใบบัว",img:"baibua_dad_smile",t:"ดี แต่แกอยากให้ดูแลนานแน่ ๆ ผมรู้จักลูกผม"}]}]},
  {n:"baibua",f:"happy",l:"casual",t:"บ้านหนูมีที่ว่างให้ผู้จัดการเสมอเน้อเจ้า… เหมือนที่ค่ายมีที่ให้หนู"}]};
/* ---- ทับทิม ---- */
RG_HANG2.tabtim=[
 [{n:"nar",t:"ทับทิมแบกพิณไม้เก่าออกมานั่งหน้าค่าย สายหนึ่งขาดไปแล้ว แต่เธอบอกว่าอีกสองสายก็พอ"},
  {n:"tabtim",f:"happy",l:"casual",t:"พ่อสอนข้อยดีดพิณก่อนสอนต่อยมวยอีกเด้อ บอกว่ามวยดีต้องมีจังหวะ พี่ผู้จัดการลองจับดูบ่"},
  {n:"nar",t:"เสียงพิณของคุณออกมาเหมือนแมวโดนเหยียบหาง ทับทิมหัวเราะจนตัวงอ",choice:[
   {t:"ขอให้เธอจับมือสอนทีละโน้ต",b:5,then:[{n:"tabtim",f:"flustered",l:"casual",t:"…จับมือก็ได้ แต่ห้ามหัวเราะตอนทับทิมหน้าแดงเด้อ"}]},
   {t:"ดีดมั่ว ๆ ให้เธอฟ้อนตาม",b:4,then:[{n:"tabtim",f:"happy",l:"casual",t:"ม่วนอีหลี! เพลงนี้ชื่อ \"พี่ผู้จัดการดีดผิดทั้งเพลง\" ข้อยจะเอาไปเปิดในไลฟ์!"}]}]}],
 [{n:"nar",t:"ทับทิมตั้งกล้องหน้าห้อง กองผ้าไหมมัดหมี่ของแม่เต็มโต๊ะ"},
  {n:"tabtim",f:"happy",l:"casual",t:"วันนี้ไลฟ์ขายผ้าไหมแม่เด้อ! พี่ผู้จัดการเป็นนายแบบให้หน่อย คนใส่สูง ๆ ใส่แล้วผ้าสวย"},
  {n:"nar",t:"ยอดคนดูขึ้นเร็วกว่าไลฟ์มวยของเธอเสียอีก คอมเมนต์ถามแต่ว่า \"ผู้ชายในไลฟ์คือใคร\"",choice:[
   {t:"โพสท่าเต็มที่",b:4,then:[{n:"tabtim",f:"happy",l:"casual",t:"ขายหมดเกลี้ยง! แม่โทรมาแล้ว ถามว่านายแบบคนนี้ค่าตัวเท่าไหร่ ฮ่า ๆ"}]},
   {t:"ให้เธอเป็นคนใส่ผ้าโชว์แทน",b:5,then:[{n:"tabtim",f:"flustered",l:"casual",t:"…พี่ผู้จัดการบอกว่าทับทิมใส่แล้วสวยกว่า ข้อยได้ยินชัดเด้อ คนดูก็ได้ยิน"}]}]}]];
RG_AGAIN.tabtim=[
 [{n:"nar",t:"ทับทิมซื้อไก่ย่างกับข้าวเหนียวมาสองห่อ นั่งกินกันบนขอบเวทีซ้อม"},{n:"tabtim",f:"happy",l:"casual",t:"กินข้าวกับคนที่ชอบมันอร่อยกว่าเด้อ …ข้อยหมายถึงเพื่อนร่วมค่าย!"}],
 [{n:"nar",t:"ทับทิมเปิดคลิปหมอลำให้ดูทีละคลิป หัวเราะดังกว่าคนในคลิปอีก"},{n:"tabtim",f:"happy",l:"casual",t:"คลิปนี้อีกคลิป! คลิปสุดท้ายแท้ ๆ เด้อ …สามคลิปสุดท้าย"}],
 [{n:"nar",t:"ทับทิมวิดีโอคอลสอนการบ้านคณิตให้น้องคนเล็ก แล้วหันมาขอให้ช่วย"},{n:"tabtim",f:"flustered",l:"casual",t:"ข้อยเตะเก่ง แต่เศษส่วนบ่เก่งเด้อ ช่วยแหน่"}]];
RG_HEART.tabtim={
 40:G=>[{n:"nar",t:"มือถือทับทิมเด้งข้อความจากพี่เพชร เป็นคลิปไฟต์ล่าสุดของเขาเอง"},
  {n:"tabtim",f:"surprised",l:"casual",t:"พี่เพชรถามว่า \"ยกสองข้าเปิดซ้ายตรงไหน ช่วยดูให้หน่อย\" …พี่เพชรขอให้ทับทิมดูไฟต์ให้! บ่เคยมีมาก่อนเลย"},
  {n:"tabtim",f:"flustered",l:"casual",t:"ข้อยจะตอบยังไงดีพี่ผู้จัดการ ถ้าบอกตรง ๆ พี่เพชรจะโกรธบ่",choice:[
   {t:"\"บอกตรง ๆ เขาถามเพราะเชื่อฝีมือเธอ\"",fx:G2=>add(G2,"tabtim","bond",5),then:[{n:"nar",t:"ทับทิมพิมพ์ยาวสามหน้าจอ แล้วกดส่งโดยไม่ลบสักคำ"},{n:"tabtim",f:"happy",l:"casual",t:"พี่เพชรตอบมาคำเดียว \"เออ จริง\" …ฮ่า ๆ คำเดียวแต่ทับทิมจะแคปเก็บไว้ตลอดชีวิตเด้อ"}]},
   {t:"\"ดูด้วยกัน เดี๋ยวช่วยเรียบเรียง\"",fx:G2=>add(G2,"tabtim","bond",4),then:[{n:"tabtim",f:"happy",l:"casual",t:"พี่ผู้จัดการพูดสุภาพกว่าข้อยเยอะเลย พี่เพชรจะได้บ่โกรธ …แต่ประโยคสุดท้ายข้อยขอใส่เอง \"เตะแม่นกว่าหมัดเด้อพี่\""}]}]}],
 55:G=>[{n:"nar",t:"ตีหนึ่ง โทรศัพท์ทับทิมดังไม่หยุด ชื่อที่ขึ้นบนจอคือ \"พี่นิล\""},
  {n:"tabtim",f:"sad",l:"casual",t:"พี่นิลเมาเด้อ… บอกว่าที่นาคาลีกซ้อมแบบไม่มีใครเรียกชื่อ ให้เรียกเป็นตัวเลข ห้องซ้อมเย็นเหมือนห้องผ่าตัด"},
  {n:"tabtim",f:"sad",l:"casual",t:"พี่นิลบอกว่า \"อย่าบอกพ่อ\" …คนที่ดูถูกข้อยมาทั้งชีวิต โทรมาหาข้อยตอนตีหนึ่ง",choice:[
   {t:"\"บอกพี่นิลว่าค่ายนี้มีห้องว่างเสมอ\"",fx:G2=>{add(G2,"tabtim","bond",5);G2.region.nilDoor=1;},then:[{n:"tabtim",f:"flustered",l:"casual",t:"…ข้อยส่งไปแล้ว พี่นิลอ่านแล้วบ่ตอบ แต่ก็บ่ได้บล็อกเด้อ ข้อยว่านั่นแหละคำตอบของพี่นิล"}]},
   {t:"นั่งอยู่ข้าง ๆ จนเธอวางสาย",fx:G2=>add(G2,"tabtim","bond",4),then:[{n:"tabtim",f:"sad",l:"casual",t:"ขอบใจที่บ่ถามอะไรเด้อ… คืนนี้ข้อยบ่อยากเป็นแชมป์ อยากเป็นแค่น้องสาว"}]}]}],
 70:G=>[{n:"nar",t:"พัสดุจากโคราชมาถึงค่าย ข้างในเป็นผ้าไหมหนึ่งผืน ลายแมวตัวเล็ก ๆ สีส้มเรียงกันทั้งผืน"},
  {n:"tabtim",f:"flustered",l:"casual",t:"แม่ทอลาย \"แมวส้ม\" ให้พี่ผู้จัดการเด้อ! …ข้อยบ่ได้ขอให้แม่ทำ แม่ทำเอง!"},
  {n:"tabtim",f:"happy",l:"casual",t:"รู้บ่ทำไมคนสนิทเรียกข้อยว่าแมวส้ม… ตอนเด็กข้อยมีแมวส้มตัวหนึ่ง ตัวเล็กแต่ไล่หมาทั้งซอย พ่อบอกว่าข้อยเหมือนมันทุกอย่าง"},
  {n:"tabtim",f:"flustered",l:"casual",t:"คนที่ได้เรียกข้อยว่าแมวส้มมีแค่คนในบ้าน… ถ้าพี่ผู้จัดการอยากเรียกก็ได้เด้อ",choice:[
   {t:"เรียก \"แมวส้ม\" ทันที",fx:G2=>add(G2,"tabtim","bond",5),then:[{n:"tabtim",f:"flustered",l:"casual",t:"…ได้ยินจากปากพี่ผู้จัดการแล้วมันบ่เหมือนตอนพ่อเรียกเลยเด้อ ใจมันเต้นแรงกว่า"}]},
   {t:"ห่มผ้าไหมผืนนั้นทันที",fx:G2=>add(G2,"tabtim","bond",4),then:[{n:"tabtim",f:"happy",l:"casual",t:"เข้ากันดีแท้! ถ่ายรูปส่งแม่เลย แม่ต้องอวดทั้งหมู่บ้านแน่ ๆ"}]}]}]};
RG_LOVE2.tabtim={
 2:G=>[{n:"nar",t:"ไลฟ์ซ้อมประจำวันของค่าย ทับทิมแย่งกล้องไปถือเอง"},
  {n:"tabtim",f:"happy",l:"casual",t:"แฟนคลับทุกคน! ทับทิมมีเรื่องประกาศ… ทับทิมมีแฟนแล้วเด้อ! คนที่ถือกระสอบอยู่ข้างหลังนั่นแหละ!"},
  {n:"nar",t:"คอมเมนต์ไหลจนแอปค้าง สาว ๆ ในค่ายหันมามองพร้อมกัน",choice:[
   {t:"โบกมือให้กล้อง",fx:G2=>add(G2,"tabtim","bond",5),then:[{n:"tabtim",f:"happy",l:"casual",t:"เห็นบ่! แฟนข้อยใจถึงเหมือนข้อย!"}]},
   {t:"เอากระสอบบังหน้า",fx:G2=>add(G2,"tabtim","bond",3),then:[{n:"tabtim",f:"pout",l:"casual",t:"อายหยังเด้อ! …ก็ได้ ๆ ทับทิมขอโทษที่บ่ถามก่อน แต่บ่เสียใจเด้อ"}]}]}],
 8:G=>[{n:"nar",bg:"home_tabtim",t:"งานบุญบั้งไฟประจำหมู่บ้านของทับทิม เธอพาขึ้นรถทัวร์ไปตั้งแต่ตีห้า"},
  {n:"tabtim",f:"happy",l:"casual",t:"ปีนี้ข้อยกับพี่ผู้จัดการจุดลูกเดียวกันเด้อ! พ่อทำให้สองคนโดยเฉพาะ"},
  {n:"nar",t:"บั้งไฟพุ่งขึ้นไปตรงจนลับเมฆ เสียงเฮดังไปทั้งทุ่ง"},
  {n:"tabtim",f:"flustered",l:"casual",t:"บั้งไฟขึ้นตรงแบบนี้ เขาว่าฝนจะดี ข้าวจะงาม …แล้วคนที่จุดด้วยกันก็จะอยู่ด้วยกันนาน ๆ เด้อ ข้อยแต่งเองบ่ได้แต่งเด้อ!",choice:[
   {t:"\"งั้นปีหน้ามาจุดด้วยกันอีก\"",fx:G2=>add(G2,"tabtim","bond",5),then:[{n:"tabtim",f:"happy",l:"casual",t:"สัญญาแล้วเด้อ! ข้อยจะบอกพ่อให้ทำลูกใหญ่กว่านี้!"}]},
   {t:"แซวว่าแต่งเองแน่ ๆ",fx:G2=>add(G2,"tabtim","bond",3),then:[{n:"tabtim",f:"pout",l:"casual",t:"…ก็ได้ แต่งเองครึ่งหนึ่ง แต่ครึ่งที่อยากให้เป็นจริงคือของจริงเด้อ"}]}]}],
 16:G=>[{n:"nar",bg:"home_tabtim",t:"กลับบ้านที่พิมายช่วงสงกรานต์ ทั้งบ้านนั่งล้อมวงข้าวป่าใต้ต้นมะม่วง พ่อของทับทิมนั่งหัวโต๊ะ"},
  {n:"npc",who:"พ่อทับทิม",t:"ลูกสาวข้อยเตะแรงนะ เคยเตะพี่ชายมันจนร้องไห้ ระวังตัวด้วย"},
  {n:"tabtim",f:"flustered",l:"casual",t:"พ่อเด้อ! ตอนนั้นข้อยแปดขวบ!",choice:[
   {t:"\"ระวังตัวมาตลอด แต่เต็มใจโดนเตะ\"",fx:G2=>add(G2,"tabtim","bond",4),then:[{n:"npc",who:"พ่อทับทิม",img:"tabtim_dad_laugh",t:"ฮ่า ๆ! ใช้ได้ ใช้ได้ กินข้าวต่อ"}]},
   {t:"\"เตะของเธอทำให้ค่ายได้ถ้วยมาแล้ว\"",fx:G2=>add(G2,"tabtim","bond",5),then:[{n:"npc",who:"พ่อทับทิม",t:"…เออ ข้อยดูไลฟ์ทุกไฟต์ เตะกะเตะสิ แต่มันเตะสุดแท้"},{n:"tabtim",f:"sad",l:"casual",t:"พ่อดูทุกไฟต์… พ่อบ่เคยบอกข้อยเลยเด้อ"}]}]},
  {n:"tabtim",f:"happy",l:"casual",t:"ขอบใจที่มาบ้านข้อยเด้อ… บ้านนี้เสียงดังทั้งวัน พี่ผู้จัดการต้องชินไว้ตั้งแต่ตอนนี้"}]};
/* ---- อลิเซีย ---- */
RG_HANG2.alicia=[
 [{n:"nar",t:"วันหยุด มาเบลล์กับมินนี่โผล่มาที่ค่ายพร้อมลูกบาสหนึ่งลูกกับจักรยานหนึ่งคัน"},
  {n:"npc",who:"มินนี่",t:"Sportygal มาเยี่ยมบ้านใหม่เพื่อน! ผู้จัดการ เล่นบาสสองต่อสองไหมคะ ทีมฉันกับมาเบลล์ ทีมคุณกับอลิเซีย"},
  {n:"alicia",f:"flustered",l:"casual",t:"Don't. มินนี่ดังก์ใส่หัวคนมาแล้วสามคน …แต่ถ้าคุณจะลง ฉันจะไม่ให้ใครดังก์ใส่คุณ",choice:[
   {t:"ลงเล่นจนหมดแรง",b:5,then:[{n:"nar",t:"แพ้ยี่สิบต่อสี่ อลิเซียเป็นคนทำสี่แต้มนั้นทั้งหมด แล้วหันมาตีมือคุณทุกครั้ง"},{n:"npc",who:"มาเบลล์",t:"ไม่เคยเห็นอลิเซียตีมือใครเลยนะเนี่ย~"}]},
   {t:"เป็นกรรมการแล้วแอบเข้าข้างอลิเซีย",b:4,then:[{n:"npc",who:"มินนี่",t:"ฟาวล์ตรงไหน! ลำเอียงชัด ๆ!"},{n:"alicia",f:"happy",l:"casual",t:"Referee's call is final. ใช่ไหมคะ ผู้จัดการ"}]}]}],
 [{n:"nar",t:"กลิ่นไหม้ลอยออกมาจากครัว อลิเซียยืนถือกระทะ ป้าแดงยืนกุมขมับอยู่ข้าง ๆ"},
  {n:"alicia",f:"pout",l:"casual",t:"ข้าวซอยมันยากกว่าเพลงท่อนแร็ปอีก… ฉันอยากทำให้คุณกินเองสักครั้ง ไม่ใช่สั่งเดลิเวอรี"},
  {n:"nar",t:"ข้าวซอยถ้วยแรกเค็มจนต้องเติมน้ำเปล่าครึ่งถ้วย",choice:[
   {t:"กินจนหมดถ้วย",b:5,then:[{n:"alicia",f:"flustered",l:"casual",t:"…คุณกินหมดจริงเหรอ Liar. แต่เป็น liar ที่น่ารักที่สุดที่ฉันเคยเจอ"}]},
   {t:"ขอทำถ้วยที่สองด้วยกัน",b:4,then:[{n:"alicia",f:"happy",l:"casual",t:"ถ้วยที่สองอร่อยขึ้นเยอะ ป้าแดงพยักหน้าด้วย! …เพราะคุณใส่น้ำตาลแทนเกลือ ฉันเห็นนะ"}]}]}]];
RG_AGAIN.alicia=[
 [{n:"nar",t:"ก่อนงานแฟนมีต อลิเซียยื่นเสื้อสองตัวมาให้เลือก"},{n:"alicia",f:"flustered",l:"casual",t:"ไม่ได้อยากรู้ความเห็นคุณหรอกนะ แค่… ตัวไหน"}],
 [{n:"nar",t:"อลิเซียนั่งอ่านคอมเมนต์ช่วงนี้ ส่วนใหญ่ถามแต่เรื่องหมัดหนักของเธอ"},{n:"alicia",f:"happy",l:"casual",t:"เขาถามเรื่องมวยแล้ว ไม่ใช่เรื่องหน้า …ฉันรอวันนี้มานาน"}],
 [{n:"nar",t:"อลิเซียซ้อมกระสอบทั้งชั่วโมง โทรศัพท์คว่ำหน้าอยู่ไกล ๆ"},{n:"alicia",f:"happy",l:"casual",t:"ชั่วโมงนี้ไม่มีใครดูนอกจากคุณ That's enough."}]];
RG_HEART.alicia={
 40:G=>[{n:"nar",t:"อลิเซียโยนแท็บเล็ตลงบนโต๊ะ หน้าจอเป็นตารางทัวร์คอนเสิร์ต Sportygal สิบสองเมือง"},
  {n:"alicia",f:"sad",l:"casual",t:"ค่ายเพลงอยากให้ไปทัวร์สามเดือน ตรงกับฤดูชกพอดี …ถ้าไป ฉันพลาดไฟต์ ถ้าไม่ไป มาเบลล์กับมินนี่ก็ไม่ได้ทัวร์"},
  {n:"alicia",f:"sad",l:"casual",t:"ทั้งสองอย่างคือความฝันของฉัน ไม่มีอันไหนเป็นงานจำใจเลย… ทำไมต้องเลือก",choice:[
   {t:"\"ต่อรองทัวร์ให้สั้นลง แล้วจัดไฟต์รอบทัวร์\"",fx:G2=>add(G2,"alicia","bond",5),then:[{n:"alicia",f:"happy",l:"casual",t:"…สองเดือน หกเมือง แล้วชกที่เวทีระหว่างทาง ฉันโทรหาค่ายเพลงเดี๋ยวนี้เลย You're a genius. อย่าเหลิง"}]},
   {t:"\"ถามมาเบลล์กับมินนี่ก่อนตัดสินใจคนเดียว\"",fx:G2=>add(G2,"alicia","bond",4),then:[{n:"nar",t:"สิบนาทีต่อมา ข้อความในกลุ่ม Sportygal เด้งพร้อมกันสองข้อความ \"ไปชกเถอะ เรารอ\""},{n:"alicia",f:"sad",l:"casual",t:"…พวกเธอรอฉันได้ แล้วฉันจะไม่ให้รอนานเกินไป"}]}]}],
 55:G=>[{n:"nar",t:"ห้องดูเทปตอนดึก อลิเซียกับรินนั่งคนละมุม เถียงกันมาครึ่งชั่วโมงแล้ว"},
  {n:"rin",f:"happy",l:"casual",t:"ตัวเลขบอกว่าคู่นี้ชอบออกหมัดซ้ายหลังถอยสองก้าว เจ็ดสิบสามเปอร์เซ็นต์ค่ะ"},
  {n:"alicia",f:"pout",l:"casual",t:"และสายตาบอกว่าเขาจะเปลี่ยนแผนทันทีที่รู้ว่าเราอ่านออก คนไม่ใช่ตัวเลขนะ Rin"},
  {n:"nar",t:"ทั้งคู่หันมามองผู้จัดการพร้อมกัน",choice:[
   {t:"\"ใช้ทั้งสองอย่าง รินอ่านแผน อลิเซียอ่านคน\"",fx:G2=>{add(G2,"alicia","bond",4);add(G2,"rin","bond",3);},then:[{n:"rin",f:"happy",l:"casual",t:"…นัยสำคัญทางสถิติของคำตอบนี้สูงมากค่ะ"},{n:"alicia",f:"happy",l:"casual",t:"ลพบุรีสองคนในค่ายเดียว คู่ชกต่อไปซวยแน่ Rin, high five?"}]},
   {t:"\"ให้สองคนชกเป้ากันเองแล้วดูว่าใครอ่านอีกฝ่ายออก\"",fx:G2=>{add(G2,"alicia","bond",5);add(G2,"rin","bond",2);},then:[{n:"nar",t:"สามยกต่อมา เสมอกันทุกยก ทั้งคู่นั่งหอบหัวเราะอยู่บนพื้นเวที"},{n:"alicia",f:"happy",l:"casual",t:"…เธอเก่งกว่าที่ฉันคิดนะ Rin ฉันพูดครั้งเดียว"}]}]}],
 70:G=>[{n:"nar",t:"ดาดฟ้าค่ายตอนสี่ทุ่ม อลิเซียนั่งกับกีตาร์โปร่งที่ไม่เคยเห็นเธอเล่นมาก่อน"},
  {n:"alicia",f:"flustered",l:"casual",t:"ทุกเพลงที่ฉันร้อง ค่ายเพลงเขียนให้ทั้งหมด… เพลงนี้ฉันเขียนเอง ยังไม่จบ ยังไม่เคยร้องให้ใครฟังต่อหน้า ไม่มีกล้อง ไม่มีไลฟ์"},
  {n:"nar",t:"เพลงสั้น ๆ เสียงเบา ท่อนฮุกพูดถึงคนที่มองเธอโดยไม่ผ่านหน้าจอ"},
  {n:"alicia",f:"flustered",l:"casual",t:"…จบแล้ว อย่าพูดอะไรก็ได้ ไม่ อยากให้พูด แต่พูดดี ๆ นะ",choice:[
   {t:"\"ขอฟังอีกรอบ\"",fx:G2=>add(G2,"alicia","bond",5),then:[{n:"alicia",f:"happy",l:"casual",t:"…Encore เหรอ คนดูคนเดียวขอ encore ฉันก็จะร้องให้ ครั้งนี้เสียงจะไม่สั่นแล้ว"}]},
   {t:"\"เพลงนี้ไม่ต้องปล่อย เก็บไว้ที่นี่ก็พอ\"",fx:G2=>add(G2,"alicia","bond",4),then:[{n:"alicia",f:"happy",l:"casual",t:"เก็บไว้ที่ดาดฟ้านี้… Deal. เพลงแรกที่ฉันเลือกเองว่าจะไม่ให้ใครฟัง"}]}]}]};
RG_LOVE2.alicia={
 2:G=>[{n:"nar",t:"โพสต์ใหม่ของอลิเซียมีคนกดหัวใจล้านกว่าครั้งในชั่วโมงแรก รูปถ้วยกาแฟสองใบ กับมือของใครอีกคนที่จับหูถ้วย"},
  {n:"alicia",f:"flustered",l:"casual",t:"ไม่ได้ลงหน้าคุณนะ ลงแค่มือ …แคปชันเขียนว่า \"I choose.\" แค่นั้น ให้เขาเดาเอาเอง"},
  {n:"nar",t:"มาเบลล์คอมเมนต์ใต้โพสต์เป็นอีโมจิหัวใจสามสิบดวง มินนี่คอมเมนต์ว่า \"มือคุ้น ๆ นะ\"",choice:[
   {t:"\"มือนี้ยินดีออกกล้องทุกโพสต์\"",fx:G2=>add(G2,"alicia","bond",5),then:[{n:"alicia",f:"happy",l:"casual",t:"…จำคำพูดนี้ไว้ เพราะฉันจะเรียกเก็บทุกโพสต์"}]},
   {t:"\"ถ้วยกาแฟของฉันน่ะ ห้ามลบนะ\"",fx:G2=>add(G2,"alicia","bond",4),then:[{n:"alicia",f:"pout",l:"casual",t:"ไม่ลบอยู่แล้ว ปักหมุดไว้ด้วย Obviously."}]}]}],
 8:G=>[{n:"nar",t:"คอนเสิร์ต Sportygal ที่กรุงเทพฯ ก่อนเพลงสุดท้าย อลิเซียขอเวทีพูดคนเดียว"},
  {n:"alicia",f:"flustered",l:"casual",t:"เพลงนี้ไม่มีในเซ็ตลิสต์นะคะ… ฉันเขียนเอง ให้ใครคนหนึ่งที่เชียงใหม่ ที่วันนี้ยืนอยู่หลังเวที"},
  {n:"npc",who:"มินนี่",t:"เขาอยู่นี่! คนนี้แหละ!"},{n:"npc",who:"มาเบลล์",t:"มินนี่! ไม่ต้องชี้!"},
  {n:"alicia",f:"happy",l:"casual",t:"…ไม่ได้ชี้ ไม่มีใครเห็นหน้า ไม่ใช่คอนเทนต์ แค่ฉันอยากให้คุณได้ยินพร้อมคนเป็นหมื่น",choice:[
   {t:"ยืนฟังจนจบเพลงไม่ขยับ",fx:G2=>add(G2,"alicia","bond",5),then:[{n:"alicia",f:"happy",l:"casual",t:"เห็นคุณยืนนิ่งทั้งเพลง… ฉันร้องให้คนเดียวจริง ๆ ทั้งที่คนดูเป็นหมื่น"}]},
   {t:"ชูแท่งไฟที่มินนี่ยัดใส่มือ",fx:G2=>add(G2,"alicia","bond",4),then:[{n:"alicia",f:"flustered",l:"casual",t:"แท่งไฟสีของฉันด้วย …ใครสอนให้ชูเป็นจังหวะเนี่ย มินนี่สินะ"}]}]}],
 16:G=>[{n:"nar",bg:"home_alicia",t:"แม่ของอลิเซียชวนไปกินข้าวเย็นที่คอนโดกรุงเทพฯ ห้องที่สปอนเซอร์จ่ายให้ แต่วันนี้ทุกจานแม่ทำเอง"},
  {n:"npc",who:"แม่อลิเซีย",img:"alicia_mom_soft",t:"แม่ดูลูกผ่านจอมาสิบปี วันนี้เพิ่งเห็นลูกหัวเราะแบบไม่ได้หันหาเลนส์"},
  {n:"alicia",f:"flustered",l:"casual",t:"Mum! พูดแบบนี้ต่อหน้าเขาได้ยังไง",choice:[
   {t:"\"เธอหัวเราะแบบนี้ที่ค่ายทุกวัน\"",fx:G2=>add(G2,"alicia","bond",5),then:[{n:"npc",who:"แม่อลิเซีย",img:"alicia_mom_soft",t:"งั้นแม่ฝากลูกไว้ที่ค่ายนั้นต่อนะ"},{n:"alicia",f:"sad",l:"casual",t:"…Mum ไม่เคยฝากฉันกับใครเลยนะ ไม่แม้แต่ค่ายเพลง"}]},
   {t:"\"ขอบคุณที่ให้เธอเลือกเส้นทางเอง\"",fx:G2=>add(G2,"alicia","bond",4),then:[{n:"npc",who:"แม่อลิเซีย",t:"แม่ไม่ได้ให้หรอก เขาเลือกเองมาตลอด แม่แค่ยืนดู"}]}]},
  {n:"alicia",f:"happy",l:"casual",t:"…คืนนี้ไม่ใช่คอนเทนต์ แต่ฉันจะจำทุกอย่างเอง ไม่ต้องอัด"}]};
/* ---- ชบา ---- */
RG_HANG2.chaba=[
 [{n:"nar",t:"วันหยุด ชบาเช่าเรือใบลำเล็กที่เขื่อนนอกเมือง ลมบ่ายพัดแรงพอดี"},
  {n:"chaba",f:"happy",l:"casual",t:"…ไม่ใช่ทะเล แต่ลมจริง จับเชือกนี่ ดึงตอนบอก"},
  {n:"nar",t:"เรือเอียงไปทางหนึ่ง ชบาเอนตัวถ่วงอีกทางอย่างไม่ต้องคิด",choice:[
   {t:"ดึงเชือกตามจังหวะเธอ",b:5,then:[{n:"chaba",f:"happy",l:"casual",t:"…ดี มือนิ่ง ลมรักคนมือนิ่ง"}]},
   {t:"ปล่อยให้เธอบังคับคนเดียวแล้วนั่งดู",b:4,then:[{n:"chaba",f:"flustered",l:"casual",t:"มองอะไร …มองเรือ หรือมองฉาน"}]}]}],
 [{n:"nar",t:"ครัวค่ายร้อนกว่าปกติ ชบากับมะลิตำเครื่องแกงไตปลาอยู่สองครก"},
  {n:"mali",f:"happy",l:"casual",t:"พี่ชบาตำแรงกว่ามะลิเยอะเลยค่ะ~ ผู้จัดการมาชิมหน่อยสิคะ เผ็ดแบบบ้านเราเลย"},
  {n:"chaba",f:"happy",l:"casual",t:"…เผ็ด ระวัง",choice:[
   {t:"ชิมคำใหญ่",b:4,then:[{n:"nar",t:"สามวินาทีต่อมาคุณพูดไม่ออก ชบายื่นน้ำให้พร้อมกับมุมปากที่กระตุกนิดหนึ่ง"},{n:"mali",f:"happy",l:"casual",t:"พี่ชบายิ้ม! มะลิเห็นนะคะ!"}]},
   {t:"ชิมนิดเดียวแล้วชมว่าหรอย",b:5,then:[{n:"chaba",f:"flustered",l:"casual",t:"…แหลงใต้แล้ว ใครสอน"},{n:"mali",f:"happy",l:"casual",t:"มะลิเองค่ะ~"}]}]}]];
RG_AGAIN.chaba=[
 [{n:"nar",t:"ชบานั่งทาน้ำมันนวมให้ทั้งค่ายทีละคู่ เงียบ ๆ"},{n:"chaba",f:"happy",l:"casual",t:"…คู่นี้ของผู้จัดการ เป้าน่ะ ทาด้วย"}],
 [{n:"nar",t:"แมวจรตัวเดิมมานั่งรอหน้าห้องชบา เธอเทอาหารให้แล้วนั่งลงข้าง ๆ"},{n:"chaba",f:"happy",l:"casual",t:"…มันจำเวลาได้ เหมือนผู้จัดการ"}],
 [{n:"nar",t:"ฝนตกหนักทั้งบ่าย ชบานั่งดูฝนที่ระเบียงหอ เว้นที่ว่างข้าง ๆ ไว้หนึ่งที่"},{n:"chaba",f:"happy",l:"casual",t:"…นั่ง ฝนแบบนี้ ไม่ต้องพูด"}]];
RG_HEART.chaba={
 40:G=>[{n:"nar",t:"ชบาหยุดซ้อมกลางคัน ยืนจ้องโทรศัพท์นิ่งเป็นนาที"},
  {n:"nar",t:"วิดีโอจากภูเก็ต พี่ชายของเธอจับไม้ค้ำสองข้าง แล้วก้าวออกจากรถเข็นได้สามก้าว"},
  {n:"chaba",f:"sad",l:"casual",t:"…สามก้าว หมอบอกว่าไม่มีวัน"},
  {n:"nar",t:"น้ำตาไหลลงมาแต่หน้าของชบายังนิ่งเหมือนเดิม",choice:[
   {t:"ยืนอยู่ข้าง ๆ ไม่พูดอะไร",fx:G2=>add(G2,"chaba","bond",5),then:[{n:"chaba",f:"sad",l:"casual",t:"…ขอบใจ ที่ไม่พูด"}]},
   {t:"\"โทรกลับไปหาพี่ชายเดี๋ยวนี้\"",fx:G2=>add(G2,"chaba","bond",4),then:[{n:"npc",who:"พี่ชายชบา",img:"chaba_bro_stand",t:"ชบา! เห็นไหม สามก้าว! เดือนหน้าพี่จะเดินไปดูเอ็งชกเอง!"},{n:"chaba",f:"happy",l:"casual",t:"…มาเลย ฉานจะชนะให้ดู"}]}]}],
 55:G=>[{n:"nar",t:"ชบานั่งไล่ดูเชือกใบเรือทีละคืบที่ระเบียงหอ เส้นแล้วเส้นเล่า"},
  {n:"chaba",f:"sad",l:"casual",t:rgHSeen(G,"chaba",30)?"…ตั้งแต่เล่าเรื่องเชือกใบให้ผู้จัดการฟัง ฉานไล่ดูเชือกทุกเส้นทุกคืน ไม่ให้มีเส้นไหนขาดอีก":"…วันที่เรือล่ม เชือกใบเส้นนั้นเก่าแล้ว ฉานเห็นตอนเย็น แต่ไม่บอกใคร คืนนั้นมันขาด พี่ชายเลยตกน้ำ"},
  {n:"chaba",f:"sad",l:"casual",t:(rgHSeen(G,"chaba",30)?"นอกจากผู้จัดการ ไม่มีใครรู้ ":"ไม่มีใครรู้ ")+"แม่ไม่รู้ พี่ชายก็ไม่รู้ …ฉานกลัวทะเลตั้งแต่วันนั้น แต่ยังแล่นเรือใบ เพราะถ้าเลิก ก็เหมือนยอมแพ้",choice:[
   {t:"\"เธอแล่นเรือมาทุกปีเพราะกล้าที่สุด ไม่ใช่เพราะผิด\"",fx:G2=>add(G2,"chaba","bond",5),then:[{n:"chaba",f:"sad",l:"casual",t:"…พูดยาว ผู้จัดการพูดยาวทุกที แต่ครั้งนี้ ฟังได้"}]},
   {t:"ขอให้สอนดูเชือกที่ใกล้ขาด",fx:G2=>add(G2,"chaba","bond",5),then:[{n:"nar",t:"ชบาจับมือคุณไล่ตามเชือกทีละคืบ ชี้จุดที่ขุยขึ้นได้ทุกจุด ไม่พลาดสักจุด"},{n:"chaba",f:"happy",l:"casual",t:"…ถูกแล้ว ทุกจุด ฉานจะจำมือนี้ไว้ตอนออกเรือ"}]}]}],
 70:G=>[{n:"nar",t:"เช้ามืด มีซองจดหมายสอดอยู่ใต้ประตูห้องผู้จัดการ ลายมือตัวโตเอียง ๆ"},
  {n:"nar",t:"\"ชบาเคยเขียนจดหมายไม่ส่งมาเป็นสิบฉบับ ฉบับนี้ส่ง\" … ด้านในมีแค่สามบรรทัด"},
  {n:"nar",t:"\"อยู่ที่นี่ ดี / ผู้จัดการ ดี / อยากอยู่นาน ๆ\"",choice:[
   {t:"เขียนตอบสามบรรทัดสอดกลับใต้ประตูเธอ",fx:G2=>add(G2,"chaba","bond",5),then:[{n:"nar",t:"สายวันนั้น ชบาเดินผ่านพร้อมหูแดงทั้งสองข้าง"},{n:"chaba",f:"flustered",l:"casual",t:"…อ่านแล้ว สามบรรทัด เท่ากัน ยุติธรรม"}]},
   {t:"ไปเคาะประตูห้องเธอแล้วตอบด้วยปาก",fx:G2=>add(G2,"chaba","bond",4),then:[{n:"chaba",f:"flustered",l:"casual",t:"…จดหมายไว้อ่าน ไม่ได้ไว้คุย กลับไปเขียน …ก็ได้ ฟังแล้ว"}]}]}]};
RG_LOVE2.chaba={
 2:G=>[{n:"nar",t:"มื้อเย็นของค่าย ชบาเดินมานั่งข้างผู้จัดการ แล้ววางมือไว้บนมือคุณกลางโต๊ะเฉย ๆ"},
  {n:"mali",f:"surprised",l:"casual",t:"พี่ชบา! ต่อหน้าทุกคนเลยเหรอคะ~!"},
  {n:"chaba",f:"happy",l:"casual",t:"…ทำไม ไม่ได้ซ่อน",choice:[
   {t:"จับมือเธอตอบไว้จนกินข้าวเสร็จ",fx:G2=>add(G2,"chaba","bond",5),then:[{n:"chaba",f:"flustered",l:"casual",t:"…กินข้าวมือเดียวลำบาก แต่ไม่ปล่อย"}]},
   {t:"ตักไข่เค็มให้เธอด้วยมืออีกข้าง",fx:G2=>add(G2,"chaba","bond",4),then:[{n:"chaba",f:"happy",l:"casual",t:"…ไข่เค็มไชยา รู้ด้วย"},{n:"mali",f:"happy",l:"casual",t:"มะลิบอกเองค่ะ~"}]}]}],
 8:G=>[{n:"nar",t:"วันหยุดยาว ชบาพากลับภูเก็ต ออกเรือไดหมึกกลางคืนกับพ่อของเธอ ไฟเขียวส่องน้ำทะเลเป็นวงกว้าง"},
  {n:"npc",who:"พ่อชบา",t:"ลูกสาวผมไม่เคยพาใครขึ้นเรือ คุณคนแรก"},
  {n:"chaba",f:"flustered",l:"casual",t:"…พ่อ แหลงมาก",choice:[
   {t:"ช่วยดึงอวนทั้งคืน",fx:G2=>add(G2,"chaba","bond",5),then:[{n:"npc",who:"พ่อชบา",t:"มือใช้ได้ ปีหน้ามาอีก"},{n:"chaba",f:"happy",l:"casual",t:"…พ่อชวน พ่อไม่ชวนใคร"}]},
   {t:"นั่งท้ายเรือกับชบาดูไฟเรือลำอื่น",fx:G2=>add(G2,"chaba","bond",4),then:[{n:"chaba",f:"happy",l:"casual",t:"…ตอนเด็ก ฉานคิดว่าไฟพวกนั้นคือดาวตก ตอนนี้ก็ยังคิด"}]}]}],
 16:G=>[{n:"nar",bg:"home_chaba",t:"งานชักพระที่ไชยา ชบาพาผู้จัดการกับมะลิกลับบ้านเก่าด้วยกัน พี่ชายของเธอเดินตามขบวนเรือพระได้ทั้งสาย"},
  {n:"npc",who:"พี่ชายชบา",t:"ชบายิ้มบ่อยขึ้นนะช่วงนี้ …ขอบใจที่ทำให้น้องพี่ยิ้มได้"},
  {n:"chaba",f:"flustered",l:"casual",t:"…ไม่ได้ยิ้ม แดดแรง",choice:[
   {t:"\"แดดแรงทุกวันเลยนะช่วงนี้\"",fx:G2=>add(G2,"chaba","bond",5),then:[{n:"chaba",f:"happy",l:"casual",t:"…อือ ทุกวัน เพราะมีคนยืนอยู่ข้าง ๆ"}]},
   {t:"ชวนพี่ชายเดินด้วยกันจนสุดขบวน",fx:G2=>add(G2,"chaba","bond",4),then:[{n:"npc",who:"พี่ชายชบา",img:"chaba_bro_stand",t:"สุดขบวนแล้ว! ปีหน้าพี่จะวิ่ง!"},{n:"chaba",f:"sad",l:"casual",t:"…จะรอดู ทุกงานชักพระ ไม่ขาด"}]}]}]};

/* v1.91.135 (Man): champions in the camp have birthdays like the heroines (Baibua 12 Nov · Tabtim 14 Apr · Alicia 15 Dec — v1.91.276 (Man): her own day, was 1 Jan with Ploy · Chaba 5 Oct) */
const RG_BDAY={
 baibua:{dm:[12,10],bg:"camp",y1:[{n:"nar",t:"วันเกิดใบบัวตรงกับคืนยี่เป็ง ทั้งค่ายช่วยกันพับโคมลอยกองโตไว้ที่ท่าน้ำ"},{n:"baibua",f:"flustered",l:"casual",t:"ทุกปีหนูปล่อยโคมกับพ่อแม่สองคน… ปีนี้ปล่อยกับทั้งค่าย มันสว่างกว่าทุกปีเลยเจ้า"}],
  y2:[{n:"nar",t:"ยี่เป็งอีกปี กะทิแอบเขียนชื่อใบบัวไว้บนโคมทุกใบ"},{n:"baibua",f:"happy",l:"casual",t:"ชื่อหนูลอยไปเต็มฟ้าเลยเจ้า… อายจะตายแล้ว"}],
  gift:"…ของหนูเหรอเจ้า หนูจะเก็บไว้ข้างผ้าตีนจกผืนนั้น",party:"ค่ายศิริชัยปล่อยโคมพร้อมกันยี่สิบใบ ใบบัวยืนยิ้มอยู่กลางท่าน้ำจนโคมใบสุดท้ายลับตา",wish:"ขอบใจเจ้า… แค่ได้ยินผู้จัดการอวยพรก็พอแล้ว"},
 tabtim:{dm:[14,3],bg:"camp",y1:[{n:"nar",t:"วันเกิดทับทิมตรงกับสงกรานต์ถัดจากวันเกิดกะทิวันเดียว ค่ายเลยเปียกสองวันติด"},{n:"tabtim",f:"happy",l:"casual",t:"วันเกิดข้อยต้องม่วนกว่าของกะทิเด้อ! เปิดหมอลำ! ใครบ่ฟ้อนโดนสาดน้ำ!"}],
  y2:[{n:"nar",t:"สงกรานต์อีกปี น้อง ๆ ของทับทิมนั่งรถทัวร์มาค่ายเซอร์ไพรส์วันเกิดพี่สาว"},{n:"tabtim",f:"sad",l:"casual",t:"มากันหมดเลยเหรอ… ใครให้มาเด้อ! ฮือ ข้อยบ่ได้ร้องไห้ น้ำสงกรานต์เข้าตา"}],
  gift:"ของข้อยแท้บ่! ม่วนอีหลี ข้อยจะใช้ทุกวันเด้อ",party:"หมอลำดังถึงตีสอง ทับทิมฟ้อนลากทุกคนในค่ายขึ้นมาทีละคน",wish:"แค่นี้ก็พอแล้วเด้อ… ผู้จัดการจำวันเกิดข้อยได้ก็ดีใจแล้ว"},
 alicia:{dm:[15,11],bg:"camp",y1:[{n:"nar",t:"15 ธันวาคม วันเกิดอลิเซีย ช่วงที่ทุ่งทานตะวันลพบุรีบานเต็มที่ ตั้งแต่เช้ามีพัสดุจากแฟนคลับมาส่งหน้าค่ายสามกล่อง ทุกกล่องมีดอกทานตะวัน"},{n:"alicia",f:"flustered",l:"casual",t:"ปีนี้ไม่ไลฟ์วันเกิด …อยากฉลองกับคนในค่าย แค่นั้น ไม่ต้องทำหน้าแบบนั้น"},{n:"npc",who:"มิ้นท์",img:"mint_flustered",t:"ด-ดิฉันยืนกันกล้องไว้หน้าค่ายแล้วค่ะ! วันนี้ไม่มีใครได้ถ่าย"}],
  y2:[{n:"nar",t:"วันเกิดอลิเซียอีกปี เธอขอให้ทั้งค่ายนั่งรถไปดูทุ่งทานตะวันที่ลพบุรีตอนเช้ามืด ไม่มีกล้องสักตัว"},{n:"alicia",f:"happy",l:"casual",t:"ทุกปีฉันถ่ายรูปกับทานตะวันให้แฟนคลับ ปีนี้ขอดูเฉย ๆ กับพวกคุณ"}],
  gift:"…You remembered. วันที่สิบห้า ไม่มีใครต้องเตือนคุณเลย",party:"ค่ายประดับทานตะวันเต็มลานซ้อม มาเบลล์กับมินนี่วิดีโอคอลเข้ามาร้องเพลงวันเกิดเป็นเสียงประสาน",wish:"ขอบคุณ …ไม่ต้องมีอะไรมากกว่านี้แล้ว"},
 chaba:{dm:[5,9],bg:"camp",y1:[{n:"nar",t:"เช้าวันที่ห้าตุลาคม ชบาซ้อมตามปกติ ไม่บอกใครว่าวันนี้วันอะไร"},{n:"mali",f:"happy",l:"casual",t:"(กระซิบ) วันนี้วันเกิดพี่ชบาค่ะ~ มะลิจำได้ตั้งแต่เด็ก พี่ไม่เคยฉลองเลย"}],
  y2:[{n:"nar",t:"วันเกิดชบาอีกปี ปีนี้พี่ชายของเธอส่งพัสดุมาจากภูเก็ต ข้างในเป็นกระดิ่งลมเปลือกหอยอันใหม่"},{n:"chaba",f:"happy",l:"casual",t:"…พี่ทำเอง ใช้เวลาสามเดือน แขวนหน้าห้อง"}],
  gift:"…ของฉาน ขอบใจ ไม่รู้จะพูดอะไร",party:"ทั้งค่ายร้องเพลงวันเกิด ชบายืนนิ่งจนเพลงจบ แล้วพูดคำเดียวว่า \"…หรอย\" ทั้งที่ยังไม่ได้กินเค้ก",wish:"…อือ ขอบใจ"}};
if(typeof BDAY_DM!=="undefined"&&typeof EVENTS!=="undefined")for(const id of Object.keys(RG_BDAY)){const B=RG_BDAY[id];BDAY_DM[id]=B.dm;
  if(EVENTS.some(e=>e.id==="bday_"+id))continue;
  EVENTS.push({id:"bday_"+id,annual:true,pri:1,look:"casual",bg:B.bg,when:G=>{const w=bdayWeek(id);return w>0&&G.week>=w&&G.week<=w+1&&!!(G.region&&G.region.joined&&G.region.joined[id])&&inCamp(G,id);},steps:[
    {inject:G=>{const last=G.bday&&G.bday[id],noP=B.alt&&!inCamp(G,"ploy"),Y=last&&last.y<(G.season||1)?(noP?B.alt.y2:B.y2):B.y1.filter(x=>!noP||x.n!=="ploy"),PT=noP?B.alt.party:B.party;return Y.concat([{n:"nar",t:"จะทำอะไรให้เธอดี?",choice:[
      {t:"ของขวัญที่ตั้งใจเลือกให้ (฿800)",fx:G2=>{G2.cash-=800;add(G2,id,"bond",8);(G2.bday=G2.bday||{})[id]={y:G2.season||1,c:0};},then:[{n:id,f:"flustered",l:"casual",t:B.gift}]},
      {t:"จัดปาร์ตี้ทั้งค่าย (฿2,000 · ทุกคนกำลังใจ +6)",fx:G2=>{G2.cash-=2000;add(G2,id,"bond",5);R_ALL(G2,f=>{f.morale=Math.min(100,f.morale+6);});(G2.bday=G2.bday||{})[id]={y:G2.season||1,c:1};},then:[{n:"nar",t:PT}]},
      {t:"อวยพรจากใจ",fx:G2=>{add(G2,id,"bond",3);(G2.bday=G2.bday||{})[id]={y:G2.season||1,c:2};},then:[{n:id,f:"happy",l:"casual",t:B.wish}]}]}]);}}]});}
/* v1.91.135: the week after she and the manager get together, her partner in the camp says something (only when there is no one else) */
const RG_PAIRSAY={
 baibua:[{n:"kati",f:"happy",l:"casual",t:"ใบบัวกับผู้จัดการ… หนูดีใจด้วยนะคะ! หนูรู้ตั้งแต่วันที่ผู้จัดการไปรับใบบัวถึงเชียงใหม่แล้ว"},{n:"baibua",f:"flustered",l:"casual",t:"กะทิ… ขอบใจเจ้า หนูจะไม่แย่งผู้จัดการไปวิ่งตอนเช้ากับกะทินะ"}],
 tabtim:[{n:"ploy",f:"happy",l:"casual",t:"ทับทิมเสียงดังขึ้นอีกสองเท่าตั้งแต่สัปดาห์ที่แล้ว ทั้งค่ายรู้กันหมดแล้ว …ดูแลกันดี ๆ นะ ทั้งสองคน"},{n:"tabtim",f:"happy",l:"casual",t:"พลอยอวยพรข้อยแล้ว! คนโคราชด้วยกันต้องเข้าใจกันเด้อ!"}],
 alicia:[{n:"rin",f:"happy",l:"casual",t:"ความน่าจะเป็นที่ฉันจะทายเรื่องนี้ผิดคือศูนย์ค่ะ ฉันรู้ตั้งแต่ตอนล่องเรืออยุธยาแล้ว …ยินดีด้วย"},{n:"alicia",f:"flustered",l:"casual",t:"…Rin ทายถูกอีกแล้ว Annoying. ขอบคุณนะ"}],
 chaba:[{n:"mali",f:"happy",l:"casual",t:"พี่ชบามีแฟนแล้ว~! มะลิจะโทรบอกแม่ แม่ต้องดีใจกว่าใครแน่ ๆ เลยค่ะ"},{n:"chaba",f:"flustered",l:"casual",t:"…อย่าบอกแม่ แม่บอกทั้งไชยา …บอกก็ได้"}]};

/* v1.91.138 (Man): each time-together scene shows where it happens (the market, the river, the kitchen, her room…) instead of always the gym */
{const RG_SCENE_BG={"baibua.hang.0": "market_morning", "baibua.hang.1": "night", "baibua.hang.2": "camp", "baibua.love": "night_north", "baibua.h2.0": "river", "baibua.h2.1": "kitchen", "baibua.ag.0": "doisuthep", "baibua.ag.1": "camp", "baibua.ag.2": "camp_day", "baibua.heart.55": "camp", "baibua.heart.70": "dorm_room", "baibua.love2.2": "night", "baibua.love2.8": "loy_night", "tabtim.hang.0": "somtam_stall", "tabtim.hang.1": "camp_day", "tabtim.love": "mekong", "tabtim.h2.0": "camp_day", "tabtim.h2.1": "live_corner", "alicia.hang.0": "live_corner", "tabtim.ag.2": "dorm_room", "tabtim.heart.55": "night", "tabtim.heart.70": "camp_day", "alicia.hang.1": "dorm_room", "alicia.love": "boat", "alicia.h2.0": "camp_day", "alicia.h2.1": "kitchen", "alicia.ag.0": "dorm_room", "alicia.heart.55": "gymdusk", "alicia.heart.70": "rooftop", "alicia.love2.2": "cafe", "alicia.love2.8": "closing_ceremony", "chaba.hang.0": "camp_day", "chaba.hang.1": "camp_day", "chaba.love": "andaman", "chaba.h2.0": "river", "chaba.h2.1": "kitchen", "chaba.ag.1": "camp_day", "chaba.ag.2": "camp_rain", "chaba.heart.55": "camp_day", "chaba.heart.70": "dorm_room", "chaba.love2.2": "night", "chaba.love2.8": "andaman"};
 const tag=(sc,bg)=>{if(!bg||!sc)return sc;if(typeof sc==="function"){const f=sc;return G=>{const a=f(G);if(a&&a[0]&&!a[0].bg)a[0]={...a[0],bg};return a;};}if(sc[0]&&!sc[0].bg)sc[0]={...sc[0],bg};return sc;};
 for(const c of ["baibua","tabtim","alicia","chaba"]){const J=RG_JOIN[c];if(!J)continue;
  (J.hang||[]).forEach((sc,i)=>J.hang[i]=tag(sc,RG_SCENE_BG[c+".hang."+i]));J.love=tag(J.love,RG_SCENE_BG[c+".love"]);
  (RG_HANG2[c]||[]).forEach((sc,i)=>RG_HANG2[c][i]=tag(sc,RG_SCENE_BG[c+".h2."+i]));(RG_AGAIN[c]||[]).forEach((sc,i)=>RG_AGAIN[c][i]=tag(sc,RG_SCENE_BG[c+".ag."+i]));
  for(const k of RG_HEART_AT)if(RG_HEART[c]&&RG_HEART[c][k])RG_HEART[c][k]=tag(RG_HEART[c][k],RG_SCENE_BG[c+".heart."+k]);
  for(const k of RG_LOVE_AT)if(RG_LOVE2[c]&&RG_LOVE2[c][k])RG_LOVE2[c][k]=tag(RG_LOVE2[c][k],RG_SCENE_BG[c+".love2."+k]);}}

/* v1.91.140 (Man): Alicia's manager Mr. Krit is caught — he sold her backstage schedule to the sasaeng crowd for a viral clip the Naka sponsor paid for.
   Mint, Sportygal's shy group manager, finds the proof and brings it to Sirichai; Alicia fires him and asks Mint to manage her. */
const rgKritOut=G=>!!(G.region&&G.region.kritOut);
function rgKritDue(G){const R=G.region,S=R&&R.side&&R.side.central;if(!S||!S.won||R.kritOut||R.trip)return false;return gameWeek(G)-(S.triedAbs||0)>=2;}
function rgKritSteps(G){return [
 {n:"nar",bg:"camp_day",show:[{id:"npc:mint_flustered"}],t:"บ่ายวันอังคาร ผู้หญิงผมสีมินต์ในชุดสูทกรมท่ายืนเกาะรั้วค่ายอยู่นาน กอดแฟ้มหนาไว้แน่นจนกระดาษยับ"},
 {n:"npc",who:"มิ้นท์",img:"mint_flustered",t:"ข-ขอโทษค่ะ! ใช่ค่ายศิริชัยไหมคะ ดิฉันมิ้นท์ ผู้จัดการวง Sportygal …ไม่ใช่ผู้จัดการอลิเซียนะคะ ดิฉันดูแลแค่วง"},
 {n:"npc",who:"มิ้นท์",img:"mint_flustered",t:"มีเรื่องที่ดิฉันบอกอลิเซียคนเดียวไม่ได้ค่ะ เธอเชื่อใจผู้จัดการค่ายนี้ …ดิฉันเลยมาที่นี่"},
 {n:"nar",t:"กระดาษหลุดจากแฟ้มปลิวไปทั่วลาน กะทิวิ่งช่วยเก็บ มิ้นท์ก้มหัวขอโทษสามรอบ"},
 {n:"npc",who:"มิ้นท์",t:"นี่คือแชตของคุณกฤตกับหัวหน้าแฟนคลับซาแซงค่ะ ส่งตารางงาน เลขห้องแต่งตัว เวลาที่การ์ดเปลี่ยนกะ… คืนเดียวกับที่พวกนั้นบุกหลังเวที"},
 {n:"npc",who:"มิ้นท์",t:"แล้วนี่สลิปโอนเงินจากฝ่ายการตลาดนาคาเอเนอร์จี้ดริงค์ หมายเหตุว่า 'ค่าคลิปไวรัลหลังเวที' …เขาขายเพื่อนดิฉันค่ะ"},
 {n:"coach",t:"ไอ้คลิปที่เขาจะให้อัปคืนนั้น… มันวางแผนไว้ตั้งแต่แรก"},
 {n:"nar",t:"คุณโทรหาอลิเซีย สิบนาทีต่อมาเธอมาถึงค่ายด้วยแท็กซี่ หมวกแก๊ปดึงต่ำ แมสก์ยังไม่ทันถอด"},
 {n:"alicia",f:"angry",l:"casual",t:"…ขอดูเอง"},
 {n:"nar",t:"อลิเซียอ่านทุกหน้า ไม่พูดอะไรเลย มือที่จับกระดาษไม่สั่นสักนิด"},
 {n:"nar",t:"รถเก๋งสีเงินเลี้ยวเข้ามาจอดหน้าค่าย คุณกฤตก้าวลงมาพร้อมโทรศัพท์แนบหู ยิ้มกว้างเหมือนทุกครั้ง"},
 {n:"npc",who:"คุณกฤต ผู้จัดการส่วนตัว",img:"krit",t:"อลิเซีย! ตามหาตั้งนาน มีงานใหม่จากนาคา ค่าตัวสองเท่า แค่ไลฟ์ซ้อมมวยในค่ายนี้สักชั่วโมง—"},
 {n:"nar",show:[{id:"npc:krit"},{id:"npc:mint"}],t:"สายตาเขาไปหยุดที่แฟ้มในมือมิ้นท์"},
 {n:"npc",who:"คุณกฤต ผู้จัดการส่วนตัว",img:"krit_panic",t:"เดี๋ยว… มิ้นท์ เอาของในเครื่องผมไปได้ยังไง นั่นมันข้อมูลบริษัท!"},
 {n:"npc",who:"มิ้นท์",img:"mint_flustered",t:"ค-คุณส่งเข้ากลุ่มงานวงผิดกลุ่มเองค่ะ! ดิฉันแค่… ไม่ลบ"},
 {n:"npc",who:"คุณกฤต ผู้จัดการส่วนตัว",img:"krit_panic",t:"อลิเซีย ฟังผมก่อน! คลิปนั้นทำให้ยอดฟอลเธอขึ้นสามแสนนะ ผมทำเพื่อเธอ—"},
 {n:"alicia",f:"angry",l:"casual",t:"คืนนั้นคนค่ายนี้เลือดออกเพราะกันประตูให้ฉัน คุณนับยอดฟอล ฉันนับคนเจ็บ"},
 {n:"nar",t:"ทุกคนในค่ายหันมามองผู้จัดการ",choice:[
  {t:"\"ค่ายนี้ไม่ต้อนรับคนขายคนของตัวเอง\"",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"npc",who:"คุณกฤต ผู้จัดการส่วนตัว",img:"krit_panic",t:"…นี่มันค่ายมวยบ้านนอก ไม่มีสิทธิ์มาสั่งผม!"},{n:"coach",t:"ค่ายบ้านนอกนี่แหละที่เด็กเราไปเจ็บแทนนักร้องของคุณ ออกไปทางเดิมที่เข้ามา"}]},
  {t:"\"อลิเซีย เธอเป็นคนตัดสินเอง\"",fx:G2=>rgMeet(G2,"alicia",4),then:[{n:"alicia",f:"happy",l:"casual",t:"…ขอบคุณที่ให้ฉันเลือก ไม่มีใครเคยให้"}]},
  {t:"ยื่นโทรศัพท์ให้อลิเซียโทรหาค่ายเพลงต่อหน้าเขา",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"nar",t:"อลิเซียเปิดลำโพง กดเบอร์ผู้บริหารค่ายเพลง แล้ววางโทรศัพท์ไว้บนโต๊ะตรงหน้าคุณกฤต"}]}]},
 {n:"alicia",f:"angry",l:"casual",t:"Mr. Krit, you're fired. ฉันแจ้งค่ายเพลงแล้ว สัญญาผู้จัดการส่วนตัวจบวันนี้ เรื่องเงินนาคาให้ทนายคุยกัน"},
 {n:"npc",who:"คุณกฤต ผู้จัดการส่วนตัว",img:"krit_panic",t:"เธอจะไปได้สักกี่น้ำ ไม่มีผมเธอก็แค่เด็กหน้าสวยที่ชกมวย—"},
 {n:"alicia",f:"happy",l:"casual",t:"ใช่ ฉันชกมวย Goodbye."},
 {n:"nar",show:[{id:"alicia",l:"casual"},{id:"npc:mint"}],t:"รถเก๋งสีเงินถอยออกจากหน้าค่ายจนเฉี่ยวกระถางต้นมะลิ มะลิเม้มปากไว้ไม่ให้หัวเราะออกมา"},
 {n:"alicia",f:"flustered",l:"casual",t:"มิ้นท์… ขอโทษที่ไม่เคยสังเกตว่าเธอดูแลพวกเราอยู่ตลอด"},
 {n:"alicia",f:"happy",l:"casual",t:"ช่วยเป็นผู้จัดการของฉันได้ไหม ไม่ต้องหางานให้เยอะ แค่อย่าขายฉันก็พอ"},
 {n:"npc",who:"มิ้นท์",img:"mint",t:"ด-ดิฉันเนี่ยนะคะ!? ดิฉันทำกาแฟหกใส่ตารางงานทุกสัปดาห์เลยนะคะ…"},
 {n:"npc",who:"มิ้นท์",img:"mint",t:"…แต่ดิฉันจะไม่ให้ใครเปิดประตูห้องแต่งตัวคุณอีก สัญญาค่ะ"},
 {n:"nar",t:"คืนนั้นมาเบลล์กับมินนี่วิดีโอคอลเข้ามาในกลุ่ม ส่งสติกเกอร์ดอกไม้ไฟมาสามสิบอัน"},
 {n:"npc",who:"มินนี่",img:"minnie_smirk",t:"เห็นไหม บอกแล้วว่าตาแว่นนั่นมีพิรุธ ส่วนมิ้นท์นี่… ตำแหน่งใหม่ต้องเลี้ยงชาบูนะ"},
 {n:"npc",who:"มาเบลล์",img:"mabelle_excited",t:"ผู้จัดการค่ายศิริชัยต้องมาด้วย! Sportygal ฉลองต้องครบทีม!"},
 {fx:G2=>{G2.region.kritOut=gameWeek(G2);rgMeet(G2,"alicia",2);}}];}

const RG_PROF={
 baibua:{height:"165 ซม.",blood:"A",bday:"12 พฤศจิกายน (ยี่เป็ง)",home:"เชียงใหม่ · บ้านไม้หลังค่ายเล็กของพ่อ",heritage:"มวยท่าเสา (สายเดียวกับกะทิ)",
  personality:"ขี้อาย สำรวม พูดเสียงเบา ขอโทษก่อนสวนศอกทุกครั้ง แต่บนเวทีไม่เคยถอย",likes:["ข้าวซอยร้านลับหลังตลาด","หมอกตอนเช้ามืด","ปักผ้าลายตีนจก"],
  dislikes:["ถูกจ้องหน้าตอนพูด","กล้องถ่ายรูป","อาหารที่ไม่เผ็ด"],hobby:"ปักผ้าตีนจกให้คนที่สำคัญ ปักช้าเพราะอยากให้เสร็จทีหลัง",
  story:"แบกค่ายเล็กของพ่อมาคนเดียวตั้งแต่พ่อเข่าเจ็บ ทั้งซ้อม ทั้งล้างจาน ทั้งทำบัญชี จนมาเห็นค่ายศิริชัยที่ทุกคนช่วยกัน",secret:"จดหมายสัญญาฉบับแรกมีประโยคหนึ่งที่เขียนแล้วลบ ลบจนกระดาษบาง"},
 tabtim:{height:"168 ซม.",blood:"B",bday:"14 เมษายน",home:"โคราช · ค่ายหมัดหนักพิมายกลางทุ่งนาของพ่อ",heritage:"มวยโคราช (สายเดียวกับพลอย)",
  personality:"พูดตรงทุกเรื่อง เสียงดัง หัวเราะง่าย ร้องไห้ง่ายกว่า นอกเวทีบ้า ๆ บนเวทีคำนวณทุกก้าว",likes:["ส้มตำพริกสิบเม็ด","หมอลำซิ่ง","ไก่ย่างกับข้าวเหนียวร้อน ๆ"],
  dislikes:["ความเงียบนาน ๆ","กินข้าวคนเดียว","คนที่ดูถูกเด็กบ้านนอก"],hobby:"ฟ้อนอยู่คนเดียวกลางลานตอนไม่มีใครดู (ทุกคนดูอยู่)",
  story:"ชกเพื่อส่งน้องชายเรียนนิติฯ พ่อเป็นอดีตแชมป์หมัดหนักโคราชที่ไม่เคยมาดูเธอชก จนวันที่ค่ายศิริชัยมาชิงถ้วยที่พิมาย",secret:"ซ้อมพูดคำว่า \"มัก\" หน้ากระจกมาสามอาทิตย์ก่อนพูดจริง"},
 alicia:{height:"170 ซม.",blood:"AB",bday:"15 ธันวาคม (ทุ่งทานตะวันลพบุรีบาน)",home:"กรุงเทพฯ · คอนโดที่สปอนเซอร์เช่าให้ (ย้ายออกแล้ว)",heritage:"มวยลพบุรี (สายเดียวกับริน)",
  personality:"ไร้เดียงสาแต่จริงใจ ปากแข็งเฉพาะตอนอยู่หน้ากล้อง ทำงานหนักกว่าที่ยอมให้ใครเห็น พูดไทยปนอังกฤษเวลาเขิน",likes:["ขนมไทยชาววัง","ล่องเรือตอนกลางคืน","สัญญาที่อ่านจบในห้านาที"],
  dislikes:["คำว่า 'ดังเพราะหน้าตา'","สัญญาที่มีคำว่าตลอดไป","ถูกสั่งให้ยิ้ม"],hobby:"ตัดต่อคลิปซ้อมของตัวเองตอนตีสอง แต่ไม่เคยโพสต์",
  story:"ดังตั้งแต่ไฟต์แรกเพราะหน้าตา เลยซ้อมหนักกว่าทุกคนเพื่อให้คนจำหมัด ไม่ใช่หน้า",secret:"ผ้าพันมือคู่แรกที่ซื้อเองตอนสิบห้ายังพกติดกระเป๋า ทั้งที่ขาดไปครึ่งหนึ่งแล้ว"},
 chaba:{height:"160 ซม.",blood:"O",bday:"5 ตุลาคม",home:"เกิดที่ไชยา ข้างบ้านมะลิ · โตที่ภูเก็ต",heritage:"มวยไชยา (สายเดียวกับมะลิ)",
  personality:"นิ่ง พูดน้อย อ่านยาก ตลกหน้าตาย แพ้ของน่ารักทุกชนิด ขี้อ้อนแบบไม่ทันให้ตั้งตัว",likes:["ข้าวยำ","แมวจร","ทะเลตอนกลางคืน"],
  dislikes:["คนพูดยาว","กล้องที่ถ่ายพี่ชาย","ถูกถามว่าเหนื่อยไหม"],hobby:"ซ่อมของที่ไม่ได้พัง",
  story:"พี่ชายเรือคว่ำจนต้องนั่งรถเข็น ชบาชกแทนตั้งแต่คืนนั้น และย้ายจากไชยาไปภูเก็ตโดยไม่ได้ลามะลิ",secret:"จดหมายถึงมะลิ 11 ฉบับที่ไม่เคยส่ง เธอยังจำได้ทุกบรรทัด"}};
const RG_GPREF={baibua:{love:["malai","tea","n_umbrella"],like:["sketch","wrap","khanom","photo"],dislike:["coffee"]},
 tabtim:{love:["sausage","i_pillow","photo"],like:["khanom","stickers","shorts","doll"],dislike:["book"]},
 alicia:{love:["bracelet","c_khon","spa"],like:["tea","sketch","photo","coffee"],dislike:["sausage"]},
 chaba:{love:["doll","s_talung","s_pearl"],like:["khanom","wrap","photo"],dislike:["stickers"]}};
const RG_GLINES={baibua:{love:"…ของหนูจริง ๆ เหรอเจ้า หนูจะเก็บไว้ดี ๆ นะ",like:"ขอบใจเจ้า น่ารักจัง",ok:"ขอบใจเจ้า",dislike:"…หนูจะลองดูนะเจ้า"},
 tabtim:{love:"โอ๊ย! อันนี้แหละที่ทับทิมอยากได้! ชอบมากเลยเด้อ!",like:"ขอบใจเด้อ! ทับทิมจะใช้ทุกวันเลย",ok:"ขอบใจหลายเด้อ",dislike:"…อันนี้ทับทิมอ่านแล้วง่วงเด้อ แต่ขอบใจนะ"},
 alicia:{love:"…รู้ได้ไงว่าฉันชอบ ไม่ได้ดีใจนะ แค่… thank you",like:"รสนิยมไม่แย่ ใช้ได้",ok:"ขอบคุณ",dislike:"ฉันไม่กินของมันเยอะ ๆ หรอก …แต่ขอบคุณ"},
 chaba:{love:"……(กอดไว้แน่นแล้วหันหน้าหนี)",like:"…ชอบ",ok:"ขอบคุณ",dislike:"…วางไว้ตรงนั้นแหละ"}};
for(const cid of Object.keys(RG_PROF)){RG_PROF[cid].age=({baibua:22,tabtim:26,alicia:23,chaba:27})[cid]||18+stableHash(cid+"age")%13; /* v1.91.269 (Man): fixed to match how they talk — Kati 21, Ploy 26, Rin 24, Mali 20; Chaba was 13 when she left Chaiya and Mali was 6 */if(typeof PROFILES!=="undefined"&&!PROFILES[cid])PROFILES[cid]=RG_PROF[cid];if(typeof GIFT_PREF!=="undefined"&&!GIFT_PREF[cid])GIFT_PREF[cid]=RG_GPREF[cid];
  if(typeof GIFT_LINES!=="undefined"&&!GIFT_LINES[cid])GIFT_LINES[cid]=RG_GLINES[cid];if(typeof SOUV_LOVE!=="undefined"&&!SOUV_LOVE[cid])SOUV_LOVE[cid]=RG_GPREF[cid].love.filter(g=>GIFTS[g]&&GIFTS[g].souv);}
/* the girl closest to you who notices a champion lover while you are with her */
const RG_TWO={kati:"ผู้จัดการคะ… หนูได้ยินมาแล้วค่ะ หนูไม่ถามก็ได้ แต่หนูไม่ได้ไม่รู้นะคะ",mali:"มะลิเห็นนะคะว่าใครเดินจับมือใครเมื่อคืน… มะลิไม่ร้องไห้หรอก ไม่ร้องหรอก",
 baibua:"…หนูเห็นแล้วเจ้า หนูบ่ถามก็ได้ แต่ใจมันบ่ได้บ่รู้เจ้า",tabtim:"ผู้จัดการ… ข้อยบ่ได้โง่เด้อ ข้อยเห็นอยู่ ข้อยแค่บ่เว้า",alicia:"I'm not blind. …ฉันแค่ยังไม่ตัดสินใจว่าจะโกรธแค่ไหน",chaba:"…เห็นแล้ว",
 rin:"ช่วงนี้เวลาที่คุณหายไปไม่ตรงกับตารางค่ะ ฉันบันทึกไว้แล้ว ไม่ได้ต้องการคำอธิบาย แค่อยากให้รู้ว่าฉันรู้",ploy:"…ไม่ต้องพูด ฉันเห็นแล้ว",fah:"นี่! คิดว่าฟ้าตาบอดเหรอ! …ไม่ต้องตอบ ฟ้าไปซ้อมก่อน"};
Object.assign(REGION,{
  /* v1.91.30 (Man): champions you know show in the Characters tab — before she moves in, her hearts follow your closeness with her */
  bondSync(G){const R=G.region;if(!R)return;for(const cid of Object.values(RG_CID0)){const f=G.F[cid];if(f&&!Number.isFinite(f.age)){delete f.ageAnchorWeek;delete f.age;if(typeof syncFighterAges==="function")syncFighterAges(G);}}for(const r of RG_ORDER){const cid=RG_CID0[r],f=G.F[cid];if(!f||(R.joined&&R.joined[cid]))continue;f.bond=rgBondOf((R.meet||{})[cid]);f.bondX=0;}},
  peopleIds(G){const R=G.region;if(!R)return [];return RG_ORDER.map(r=>RG_CID0[r]).filter(cid=>{const f=G.F[cid];return f&&((R.joined&&R.joined[cid]&&f.camp==="player")||f.met||((R.meet||{})[cid]>0));});},
  campOf(cid){const r=RG_ORDER.find(x=>RG_CID0[x]===cid);return r?{north:"แชมป์ภาคเหนือ",isan:"แชมป์ภาคอีสาน",central:"แชมป์ภาคกลาง",south:"แชมป์ภาคใต้"}[r]:"";},
  /* her move from her champion days, shown in the skill tab like a signature */
  perkCard(f){const r=f&&RG_ORDER.find(x=>RG_CID0[x]===f.id),R=G.region;if(!r||!R||!R.joined||!R.joined[f.id])return "";const mech=typeof CH_TRAIT_IDS!=="undefined"&&CH_TRAIT_IDS.includes(f.id);if(!mech&&typeof TRAITS!=="undefined"&&TRAITS[f.id])return ""; /* v1.91.45: shown in the hidden-power box now · v1.91.458: champions with their own hidden powers keep the perk as a fixed signature move */const P=RG_CH0[r].perk;
    return `<div class="sigcard on rg-perk"><b>✦ ท่าประจำตัว: ${esc(P.name)}</b><p class="meta">${esc(P.desc)} · ติดตัวมาตั้งแต่เป็นแชมป์${esc(RG0[r].name)} มีผลทุกไฟต์ ไม่ต้องใส่ช่องสกิล</p>${!mech&&typeof traitLvRow==="function"&&G.F[f.id]&&G.F[f.id].camp==="player"?traitLvRow(f,true):""}</div>`;},
  joinRooms(G){const R=G.region,J=R.joined||{};return CANON_IDS.filter(id=>G.F[id]&&G.F[id].camp==="player").length+Object.keys(J).filter(c=>G.F[c]&&G.F[c].camp==="player").length;},
  /* the champion's skill tree is her lineage's — the partner girl's tree (Tha Sao / Korat / Lopburi / Chaiya) */
  /* v1.91.45: each champion's second hidden power (the first is the signature perk she brought as a champion) */
  /* v1.91.45 (Man): every champion has her tree from the start — as a rival she fights with skills learned along her own line, and the same tree comes with her when she joins */
  treeInit(){for(const r of RG_ORDER){const cid=RG_CID0[r],pr=RG_CH0[r].pair;if(typeof SK_ROOTS!=="undefined"&&RG_SKR[cid]&&!SK_ROOTS[cid])SK_ROOTS[cid]=RG_SKR[cid];if(typeof REQ_ALIAS!=="undefined")REQ_ALIAS[cid]=pr;
      {const P=RG_CH0[r].perk,T2=RG_TRAIT2[cid];if(typeof TRAITS!=="undefined"&&P&&T2&&!TRAITS[cid])TRAITS[cid]=[{id:"rgp_"+cid,name:P.name,desc:P.desc,fx:P.fx},{id:"rg2_"+cid,...T2}];}
      if((!SKILLS[cid]||SKILLS[cid]===SKILLS[pr])&&SKILLS[pr]){const C=RG_CAP[cid]||{};SKILLS[cid]=SKILLS[pr].map(s=>{const c=C[s.id];if(!c){const N=(RG_SKN[cid]||{})[s.id];return N?{...s,name:N[0],desc:N[1]}:s;}const [id,name,desc,ad]=c;return {...s,id,name,desc,fx:r=>rgFxAdd(s.fx(r),ad(r))};});}}},
  /* fresh build along her home line: 3 points a level, home line first, then build lines, then the rest */
  autoLearn(G,cid){const f=G.F[cid];if(!f)return;f.skills={};f.equip=[];f.sp=3*Math.max(0,(f.lvl||1)-1);const L=RG_HOME_LINE[cid],ord=[...skillList(cid)].sort((x,y)=>((x.line===L?0:x.school==="build"?1:2)-(y.line===L?0:y.school==="build"?1:2)));
    let go=true;for(let i=0;go&&f.sp>0&&i<400;i++){go=false;for(const sk of ord){if(f.sp>0&&learnSkill(G,cid,sk.id)){go=true;break;}}}},
  joinSkills(G){this.treeInit();const J=(G.region&&G.region.joined)||{};for(const r of RG_ORDER){const cid=RG_CID0[r],pr=RG_CH0[r].pair;if(!J[cid])continue;
      {const g=G.F&&G.F[cid];if(g&&g.trLv==null){g.trLv=3;g.trBase=3;}} /* v1.91.45 (Man): same standard as the main five — two hidden powers to switch, 10 levels at 5 points; a champion arrives at Lv.3 (her full champion strength) */
    /* v1.91.43 (Man): same roots as her lineage partner, but the Lv.42 legend tips are her own — new name, her story, plus a small signature bonus */
    {const f=G.F&&G.F[cid],C=RG_CAP[cid]||{};if(f)for(const o in C){const n=C[o][0];if(f.skills&&f.skills[o]){f.skills[n]=(f.skills[n]||0)+f.skills[o];delete f.skills[o];}if(Array.isArray(f.equip))f.equip=f.equip.map(x=>x===o?n:x);}}
    /* v1.91.38: in the camp she fights like a main-cast fighter on her lineage's lines — her own home line, the line's style, the same per-line balance as her partner */
    if(typeof HOME_STYLE!=="undefined"&&!HOME_STYLE[cid]){const L=RG_HOME_LINE[cid],sch=(SKILLS[pr]||[]).find(s=>s.school&&s.school!=="build");HOME_LINE[cid]=L;HOME_STYLE[cid]=((LINE_STYLE[sch&&sch.school]||[])[L])||HOME_STYLE[pr];if(LINE_K[pr]&&!LINE_K[cid])LINE_K[cid]=LINE_K[pr];}}},
  joinWeekly(G){const R=G.region,F=R.final,now=gameWeek(G);/* v1.91.469 (Man): a champion asks to join once her own regional story (epic + big clash) is done — no longer after the Naka final */const finOk=!!(F&&F.won&&now>=(F.wonAbs||0)+3),epOk=r=>{const S=R.ep&&R.ep[r];return !!(S&&S.fin&&S.inv&&R.champ&&R.champ[r]&&R.champ[r].state==="won");} /* her cup must be won first — she can't sign before we beat her */;if(!RG_ORDER.some(epOk))return; /* v1.91.481 (Man): the Naka final no longer sends contracts on its own — a champion asks once her own story is done */R.joined=R.joined||{};R.offers=R.offers||[];R.joinQ=R.joinQ||[];R.offers=R.offers.filter(c=>!R.joined[c]);R.joinQ=R.joinQ.filter(c=>!R.joined[c]&&!(R.joinPend&&R.joinPend.cid===c));
    const m=R.meet||{};for(const r of RG_ORDER){const cid=RG_CID0[r];if(!epOk(r))continue;if(rgEd(G)>=2&&!(R.nc&&R.nc[r])&&!(R.champ[r]&&R.champ[r].state==="won"))continue;if(!R.joined[cid]&&!(R.joinPend&&R.joinPend.cid===cid)&&!R.offers.includes(cid)&&!R.joinQ.includes(cid)&&!(R.joinGone||{})[cid]&&(m[cid]||0)>=RG_JOIN_MIN&&(cid!=="alicia"||alSt(G)>=3))R.joinQ.push(cid);}
    R.joinQ.sort((a,b)=>(m[b]||0)-(m[a]||0));
    if(R.joinQ.length&&now>=(R.joinNext||0)){const cid=R.joinQ.shift(),r=RG_ORDER.find(x=>RG_CID0[x]===cid);R.offers.push(cid);R.joinNext=now+RG_JOIN_GAP;
      rgSay(G,r,`ใบสมัครจาก${RG[r].champ}`,RG_JOIN[cid].letter+`\n\n(สัญญา: ค่าเซ็น ${fmt(RG_JOIN_FEE)} · ค่าจ้าง ${fmt(RG_JOIN_WAGE)}/สัปดาห์ · ลักษณะพิเศษ: ${RG_TRAIT[cid].name} · ย้ายมาแล้วต้องปั้นใหม่: เลเวลลดลง 5 ค่าพลังลดลงเล็กน้อย · ดูสัญญาที่หน้าค่าย › ครู & นักมวย)`);}},
  joinOk(G,cid){const R=G.region;if(!R.offers||!R.offers.includes(cid)||(R.joined&&R.joined[cid]))return "ไม่มีสัญญานี้";if(R.joinPend)return "รอคนที่ตอบรับไปก่อนหน้าย้ายมาก่อน";{const r=RG_ORDER.find(x=>RG_CID0[x]===cid);if(rgEd(G)>=2&&!(R.nc&&R.nc[r])&&R.champ[r]&&R.champ[r].state!=="won")return "เธอกำลังป้องกันแชมป์ภาค · ชนะถ้วยครั้งนี้ก่อน";}
    if(this.joinRooms(G)>=dormRooms(G))return `ห้องพักเต็ม (${dormRooms(G)} ห้อง) · อัปเกรดหอพักก่อน`;if(G.cash<RG_JOIN_FEE)return `เงินไม่พอ · ค่าเซ็น ${fmt(RG_JOIN_FEE)}`;return "";},
  joinAccept(G,cid){const why=this.joinOk(G,cid);if(why){toast(why);return;}const R=G.region;G.cash-=RG_JOIN_FEE;R.offers=R.offers.filter(x=>x!==cid);R.joinPend={cid,abs:gameWeek(G)+1};
    G.log=G.log||[];G.log.push(`เซ็นสัญญากับ${G.F[cid]?G.F[cid].name:cid} · ค่าเซ็น ${fmt(RG_JOIN_FEE)} · ย้ายมาสัปดาห์หน้า`);toast(`เซ็นสัญญาแล้ว · ${G.F[cid]?G.F[cid].name:""}ย้ายมาสัปดาห์หน้า`);},
  joinApply(G,cid){if(G.region.joined&&G.region.joined[cid])return; /* v1.91.35: never twice */const R=G.region,r=RG_ORDER.find(x=>RG_CID0[x]===cid),f=G.F[cid]||this.champFighter(G,r),pair=G.F[RG_CH[r].pair],now=gameWeek(G);
    f.camp="player";f.canon=true;f.met=true;f.div=(pair&&(pair.div==="A"||pair.div==="B"))?pair.div:"A";
    f.lvl=Math.max(10,(f.rgSkLv||f.lvl||14)-RG_JOIN_LVDROP);for(const k in f.a)f.a[k]=Math.round(Math.min(20,f.a[k])*RG_JOIN_STAT*10)/10;f.vet=0; /* v1.91.45 (Man): she has to be rebuilt — level −5, stats ×0.9, ring craft stays behind */
    f.spv=2;f.xp=0;f.wage=RG_JOIN_WAGE;f.fee=0;f.potential=20;f.fatigue=0;f.injury=0;f.morale=80;f.trust=Math.max(f.trust||0,50);
    f.bond=Math.max(f.bond||0,Math.max(30,rgBondOf(R.meet[cid])));f.joinAbs=now;f.lastTouch=absWeek(G);delete f.rgKey;delete f.rgT;delete f.rgSty;
    G.rank=G.rank||{A:{},B:{}};G.rank[f.div]=G.rank[f.div]||{};if(!G.rank[f.div][f.id])G.rank[f.div][f.id]={pts:0,w:0,l:0,d:0};
    (R.joined=R.joined||{})[cid]=now;this.joinSkills(G);
    /* v1.91.39 (Man): she arrives with her skills already learned along her own line, like a fighter who has been building for years — the player can look and reset */
    this.autoLearn(G,cid);delete f.rgSkLv;if(typeof syncFighterAges==="function")syncFighterAges(G);
    G.log=G.log||[];G.log.push(`${f.name}ย้ายเข้าค่ายศิริชัย · Lv.${f.lvl} · แต้มสกิล ${f.sp}`);},
  joinSteps(G,cid){const r=RG_ORDER.find(x=>RG_CID0[x]===cid),J=RG_JOIN[cid],pid=RG_CH[r].pair,pf=G.F[pid],top=typeof rgTopGirl==="function"?rgTopGirl(G):null;
    const S=[...J.leave,{n:"nar",t:"สัปดาห์นี้ ค่ายศิริชัยมีสมาชิกใหม่"},...J.arrive];
    if(pf&&pf.camp==="player")S.push({n:pid,f:"happy",l:"casual",t:J.pair},{n:cid,f:"happy",l:"casual",t:J.pairBack});
    else S.push({n:"coach",t:`ห้องปลายทางเดินว่างอยู่ ${RG[r].champ} เอาห้องนั้นไป ข้าวเย็นหกโมงตรง มาสายไม่มีกับข้าว`});
    if(top&&top.id!==pid)S.push({n:top.id,f:"pout",l:"casual",t:rgJeal(top.id,RG[r].champ)});
    S.push({n:"nar",t:`${RG[r].champ}เข้าค่ายแล้ว · ซ้อม ชก และใช้เวลาด้วยกันได้จากหน้าศึกชิงเจ้าสี่ภาค · ได้แต้มสกิลสายเดียวกับ${pf?pf.name:"คู่ร่วมสาย"}`});return S;},
  /* romance: one-love or two-timing, never the harem team */
  isLovC(G,cid){const L=G.region&&G.region.lov;return !!(L&&L[cid]!=null);},
  confDue(G){const R=G.region,J=R.joined||{},now=gameWeek(G);R.confN=R.confN||{};R.confNo=R.confNo||{};
    for(const cid of Object.keys(J)){const f=G.F[cid];if(!f||platonic(G,cid)||leanOf(G,cid)<0||isPact(G,cid)||f.camp!=="player"||this.isLovC(G,cid)||(R.ex&&R.ex[cid]!=null)||isAway(G,cid))continue;
      if((f.bond||0)<75||now-(J[cid]||now)<6||(R.confN[cid]||0)>=3||noCnt(G,cid)>=LOVE_ASK_MAX)continue;if(R.confNo[cid]!=null&&now-R.confNo[cid]<13)continue;return cid;}return null;},
  confSteps(G,cid){const J=RG_JOIN[cid],R=G.region,two=partners(G).length>0||Object.keys(R.lov||{}).some(k=>k!==cid);R.confN[cid]=(R.confN[cid]||0)+1;
    const warn=two?[{n:"nar",t:"คุณมีคนรักอยู่แล้ว ถ้าตอบรับจะกลายเป็นคบซ้อน… แชมป์ภาคเข้าทีมฮาเร็มไม่ได้"}]:[];
    return [...J.conf(G),...warn,{n:"nar",t:"เธอรอคำตอบ",choice:[
      {t:two?"\"ฉันก็ชอบเธอ\" (คบซ้อน)":"\"ฉันก็ชอบเธอ\"",fx:G2=>REGION.takeC(G2,cid),then:[{n:cid,f:"happy",l:"casual",t:J.yes(G)}]},
      {t:"\"ขอเป็นแบบนี้ไปก่อนนะ\"",fx:G2=>{G2.region.confNo[cid]=gameWeek(G2);add(G2,cid,"trust",3);befriend(G2,cid);},then:[{n:cid,f:"sad",l:"casual",t:J.no}]},...(typeof pactOpt==="function"&&PACT_TURN[cid]?[pactOpt(G,cid)]:[])]}];}, /* v1.91.68: counts toward the one love rule (3 asks → steps back → reaches out once) */
  takeC(G,cid){const R=G.region,now=gameWeek(G);R.lov=R.lov||{};const P=[...partners(G),...Object.keys(R.lov).filter(k=>k!==cid&&G.F[k])];R.lov[cid]=now;if(P.length&&G.mono)delete G.mono;if(R.ex)delete R.ex[cid];const f=G.F[cid];if(f)f.morale=Math.min(100,(f.morale||0)+15);
    if(P.length){const top=P.map(k=>G.F[k]).filter(Boolean).sort((a,b)=>((b.bond||0)+(b.bondX||0))-((a.bond||0)+(a.bondX||0)))[0];if(top)R.twoQ={id:top.id,cid,abs:now+3};}
    G.log=G.log||[];G.log.push(`${f?f.name:cid}กับผู้จัดการตกลงคบกัน${P.length?" (คบซ้อน)":""}`);},
  breakC(G,cid){const R=G.region,f=G.F[cid];if(!this.isLovC(G,cid))return;delete R.lov[cid];(R.ex=R.ex||{})[cid]=gameWeek(G);if(R.twoQ&&R.twoQ.cid===cid)delete R.twoQ;if(f)add(G,cid,"bond",-35);},
  hangC(G,cid){const f=G.F[cid];if(!f||G.freeUsed||isAway(G,cid))return;if(typeof hospDue==="function"&&hospDue(G,cid)){const st=hospScene(G,cid);save();playScene(st,()=>{save();render();},{bg:"hospital",look:"casual"});return;}const J=RG_JOIN[cid],R=G.region;R.hangI=R.hangI||{};const i=R.hangI[cid]||0,lov=this.isLovC(G,cid);
    R.hangF=R.hangF||{};const H=[...J.hang,...(RG_HANG2[cid]||[])],A=RG_AGAIN[cid]||J.hang;if(R.hangF[cid]==null)R.hangF[cid]=Math.min(Math.ceil(i/(lov?2:1)),J.hang.length);
    let P;if(lov&&i%2===1){const V=typeof RG_LOVE_MORE!=="undefined"&&RG_LOVE_MORE[cid]||[],k=(i-1)/2%(V.length+1);P=k?hangScene(cid,V[k-1],5):J.love;}else if(R.hangF[cid]<H.length)P=H[R.hangF[cid]++];else{R.hangAI=R.hangAI||{};P=A[(R.hangAI[cid]=(R.hangAI[cid]||0)+1)%A.length];}R.hangI[cid]=i+1;G.freeUsed=true;f.hangWk=G.week;
    const S=P.map(x=>x.choice?{...x,choice:x.choice.map(o=>({t:o.t,fx:G2=>{add(G2,cid,"bond",o.b);add(G2,cid,"morale",3);},then:o.then}))}:{...x});
    if(!S.some(x=>x.choice))S.push({fx:G2=>{add(G2,cid,"bond",5);add(G2,cid,"morale",3);}});
    save();playScene(S,()=>{save();render();},{bg:"camp",look:"casual"});},
  /* v1.91.30 (Man): contracts show where every contract shows (camp › trainers & fighters); the champions who moved in live in the Characters tab */
  joinCard(G){const R=G.region;return R&&R.joinPend&&G.F[R.joinPend.cid]?`<section class="px card rg-join"><p class="meta">${rgPx("home")}${esc(G.F[R.joinPend.cid].name)}กำลังย้ายมา · ถึงค่ายสัปดาห์หน้า</p></section>`:"";},
  recruitHTML(G){const R=G.region,offers=(R&&R.offers||[]).filter(cid=>G.F[cid]);if(!offers.length)return "";
    return `<section class="px card recruit rg-recruit"><h3><span class="newb">NEW!</span> แชมป์ภาคอยากเข้าค่าย</h3>${offers.map(cid=>{const f=G.F[cid],r=RG_ORDER.find(x=>RG_CID0[x]===cid),T=RG_TRAIT[cid],why=this.joinOk(G,cid);
      return `<div class="rcard"><button class="rface" data-act="fighter" data-id="${cid}" aria-label="ดูข้อมูล ${esc(f.name)}"><img src="${faceSrc(cid,"happy")}" alt=""></button>
       <div class="rinfo"><b>${esc(f.name)} <small>แชมป์${esc(RG[r].name)}</small></b><span class="meta">ลักษณะพิเศษ <b class="goldt">${esc(T.name)}</b> · ${esc(T.desc)}</span><span class="meta">ค่าเซ็น ${fmt(RG_JOIN_FEE)} · ค่าจ้าง ${fmt(RG_JOIN_WAGE)}/สัปดาห์ · ห้องพัก ${this.joinRooms(G)}/${dormRooms(G)}</span>${why?`<span class="meta redt">${esc(why)}</span>`:""}</div>
       <div class="rbtns"><button class="btn sm" data-act="fighter" data-id="${cid}">ดูข้อมูล</button><button class="btn sm gold" data-act="rgjoin" data-v="${cid}" ${why?"disabled":""}>เซ็นสัญญา</button></div></div>`;}).join("")}
     <p class="meta">ย้ายค่ายแล้วร่างกายยังไม่เข้าที่ · มาถึงเลเวลลดลง 5 ค่าพลังลดลงเล็กน้อย ต้องปั้นต่อในค่ายเรา (พลังแฝงและลักษณะพิเศษติดมาเต็ม) · ไม่ตอบก็ได้ สัญญายังรออยู่</p></section>`;},
  /* the camp-wide side of each champion's trait, once a week */
  joinPerks(G){const J=(G.region&&G.region.joined)||{},mine=roster(G);
    for(const cid of Object.keys(J)){const f=G.F[cid];if(!f||f.camp!=="player"||isAway(G,cid))continue;
      if(cid==="baibua")for(const x of mine)if(x.id!==cid){const cap=stCap(x);for(const k of ["elbow","counter"])if(x.a[k]<17)x.a[k]=Math.min(cap,Math.round((x.a[k]+.04)*100)/100);} /* she teaches the ones still learning */
      if(cid==="tabtim")for(const x of mine)x.morale=Math.min(100,(x.morale||0)+2);
      if(cid==="alicia"){const v=Math.round((1500+Math.min(G.rep||0,60)*60)/100)*100;G.cash+=v;G.rep=Math.round(((G.rep||0)+.05)*100)/100;G.log=G.log||[];G.log.push(`อลิเซียไลฟ์ซ้อมกับค่าย · ค่าโฆษณา ${fmt(v)}`);}
      if(cid==="chaba")for(const x of mine)if(x.injury>0)x.injury=Math.max(0,x.injury-1);}},

});
if(typeof ACT!=="undefined")Object.assign(ACT,{
  rgjoin:d=>{REGION.joinAccept(G,d.v);save();render();},
  rghang:d=>REGION.hangC(G,d.v),
  rgbreak:d=>{if(!REGION.isLovC(G,d.v))return;UI.modal={type:"rgbreak",cid:d.v};render();},
  rgbreakgo:d=>{const cid=d.v,J=RG_JOIN[cid];UI.modal=null;if(!REGION.isLovC(G,cid))return;REGION.breakC(G,cid);
    playScene([{n:cid,f:"sad",l:"casual",t:J.bye},{n:"nar",t:`${G.F[cid].name}กับผู้จัดการเลิกกันแล้ว · เธอยังอยู่ค่ายต่อ`}],()=>{save();render();},{bg:"camp_night",look:"casual"});},
});
if(typeof XMODAL!=="undefined")XMODAL.rgbreak=m=>({body:`<h2>ขอเลิกกับ${esc(G.F[m.cid].name)}?</h2><p>ความสนิทจะลดลงมาก · เธอยังอยู่ค่ายต่อ แต่จะไม่สารภาพรักอีก</p><div class="mfoot"><button class="btn" data-act="closeModal">ไม่ใช่ตอนนี้</button><button class="btn primary" data-act="rgbreakgo" data-v="${m.cid}">ขอเลิก</button></div>`,foot:false});
/* ---------- v1.91.34 the Four Regions every 3 years (Man) ----------
   · a new edition opens 3 years after the last one began (the first needs its underground final won), never mid-trip or mid-series
   · province champions are decided by the bots: a 4-woman bracket per province (last edition's holder + 3 challengers), real quick fights — whoever wins holds the belt, each with her own history
   · a regional champion still at her own camp returns stronger; one who moved in to Sirichai is replaced by a new champion (a bracket of the four province runners-up)
   · regional champion data is swapped into the shared tables (RG / RG_CID / champId / RG_CH) per save by rgApply */
const RG_LOOP={wk:156,rest:26,eb:.2,cb:.3,nb:.15,cap:3};
const RG_CH0={...RG_CH};
const RG_FN=["ดาวเรือง","แพรวา","ขวัญใจ","นิลุบล","อำพัน","รุ้งนภา","จันทร์เพ็ญ","บุษบา","ลำดวน","ประกาย","มุกดา","ทองกวาว","พิกุล","กาหลง","ลีลาวดี","เกดแก้ว","สายไหม","น้ำค้าง","แก้วตา","ใบเตย","มะปราง","ส้มโอ","บัวผัน","จำปา","ชมพู่","ผกากรอง","เรไร","ปาริชาติ","บุหงา","อัญชัน","ดาหลา","ราตรี","เฟื่องฟ้า","พุดซ้อน","ยี่หุบ","การะเกด","สร้อยทอง","นวลจันทร์"];
const RG_PRE=["ส.","ศิษย์","ลูก"];
const RG_PL={chiangrai:["เชียงแสน","ดอยตุง","แม่จัน"],nan:["ปัว","บ่อเกลือ","เวียงสา"],uttaradit:["ลับแล","ท่าปลา","พิชัย"],lampang:["เกาะคา","แจ้ห่ม","เถิน"],
 udon:["กุมภวาปี","บ้านเชียง","หนองหาน"],khonkaen:["ภูเวียง","ชุมแพ","น้ำพอง"],buriram:["นางรอง","ประโคนชัย","ลำปลายมาศ"],ubon:["พิบูลฯ","โขงเจียม","วารินฯ"],
 lopburi:["บ้านหมี่","ท่าวุ้ง","โคกสำโรง"],suphan:["อู่ทอง","สองพี่น้อง","บางปลาม้า"],phetchaburi:["ชะอำ","บ้านลาด","ท่ายาง"],chanthaburi:["ท่าใหม่","ขลุง","แหลมสิงห์"],
 chumphon:["หลังสวน","ปากน้ำ","ท่าแซะ"],surat:["ดอนสัก","เกาะสมุย","พุนพิน"],nakhonsi:["ปากพนัง","ทุ่งสง","ขนอม"],songkhla:["สทิงพระ","ระโนด","จะนะ"]};
const RG_FN_EN=["Daoruang", "Praewa", "Khwanjai", "Nilubon", "Amphan", "Rungnapha", "Janpen", "Butsaba", "Lamduan", "Prakai", "Mukda", "Thongkwao", "Phikun", "Kalong", "Leelawadee", "Ketkaew", "Saimai", "Namkhang", "Kaewta", "Baitoey", "Maprang", "Som-o", "Buaphan", "Champa", "Chomphu", "Phakakrong", "Rerai", "Parichat", "Bunga", "Anchan", "Dala", "Ratri", "Fueangfa", "Phutson", "Yihup", "Karaket", "Soithong", "Nuanchan"],RG_PRE_EN=["Sor.","Sit ","Luk "],RG_PL_EN={chiangrai: ["Chiang Saen", "Doi Tung", "Mae Chan"], "nan": ["Pua", "Bo Kluea", "Wiang Sa"], "uttaradit": ["Laplae", "Tha Pla", "Phichai"], "lampang": ["Ko Kha", "Chae Hom", "Thoen"], "udon": ["Kumphawapi", "Ban Chiang", "Nong Han"], "khonkaen": ["Phu Wiang", "Chum Phae", "Nam Phong"], "buriram": ["Nang Rong", "Prakhon Chai", "Lam Plai Mat"], "ubon": ["Phibun", "Khong Chiam", "Warin"], "lopburi": ["Ban Mi", "Tha Wung", "Khok Samrong"], "suphan": ["U Thong", "Song Phi Nong", "Bang Pla Ma"], "phetchaburi": ["Cha-am", "Ban Lat", "Tha Yang"], "chanthaburi": ["Tha Mai", "Khlung", "Laem Sing"], "chumphon": ["Lang Suan", "Pak Nam", "Tha Sae"], "surat": ["Don Sak", "Ko Samui", "Phunphin"], "nakhonsi": ["Pak Phanang", "Thung Song", "Khanom"], "songkhla": ["Sathing Phra", "Ranot", "Chana"]};
const RG_TR=["ลูกสาวชาวนา ซ้อมเตะกับกระสอบข้าวเปลือกในยุ้งฉาง","เคยเป็นนักกรีฑาโรงเรียน เปลี่ยนมาชกมวยตอนสิบหก","พ่อเป็นกรรมการมวยงานวัด ดูไฟต์มาตั้งแต่จำความได้",
 "ขายลูกชิ้นหน้าเวทีมวยทุกคืน จนเจ้าของค่ายชวนลองขึ้นชก","ชกเพื่อส่งน้องสองคนเรียน","อดีตนักเทควันโดทีมจังหวัด เตะหนักแต่ยังคุมระยะไม่นิ่ง",
 "วิ่งขึ้นบันไดวัดสามร้อยขั้นทุกเช้า","ขับรถส่งของตอนกลางวัน ซ้อมตอนกลางคืน","หลานครูมวยรุ่นเก่า ได้มงคลของตามาใส่ขึ้นชก",
 "แพ้น็อกยกแรกในไฟต์แรก แล้วไม่เคยแพ้น็อกอีกเลย","นักศึกษาพยาบาล ลาเรียนครึ่งปีเพื่อลองชิงเข็มขัด","ซ้อมกับพี่สาวฝาแฝดที่ชกรุ่นเดียวกัน",
 "ไลฟ์ซ้อมทุกวัน มีคนดูประจำห้าสิบคน","หัดมวยจากคลิปในโทรศัพท์ก่อนมีค่ายรับ","ทำงานโรงงานกะดึก แล้วไปซ้อมตอนเช้า","เคยเป็นคู่ซ้อมของแชมป์ภาคคนก่อน"];
const RG_NK={north:["ราชินีศอกล้านนา","เสือดาวดอย","ดาบคู่ลับแล"],isan:["พายุลูกเตะอีสาน","ราชินีทุ่งกุลา","ไหมทองหมัดหนัก"],
 central:["นางพญาเจ้าพระยา","เพชรเมืองเพชร","ลิงทองลพบุรี"],south:["คลื่นยักษ์อันดามัน","เหยี่ยวทะเลใต้","พายุเกาะสมุย"]};
const RG_NFX={north:{name:"ศอกแห่งขุนเขา",desc:"สวนกลับบ่อยขึ้น 4% · ศอกแรงขึ้น 10%",fx:{ctr:.04,dmg:{elbow:.1}}},isan:{name:"เตะเปิดทุ่ง",desc:"เตะแม่นขึ้น 3% · เตะแรงขึ้น 8%",fx:{hit:{kick:.03},dmg:{kick:.08}}},
 central:{name:"หมัดเจ้าพระยา",desc:"หมัดแรงขึ้น 10% · กันวงในดีขึ้น",fx:{dmg:{punch:.1},clDef:1}},south:{name:"คลื่นซัดฝั่ง",desc:"หลบได้ดีขึ้น 1.5% · ฟื้นแรงเร็วขึ้น 10%",fx:{evade:.015,regen:.1}}};
/* a returning champion writes again */
const RG_RET={baibua:"ผู้จัดการเจ้า\n\nศึกชิงเจ้าสี่ภาคเวียนมาอีกรอบแล้วเจ้า หนูยังเป็นแชมป์ภาคเหนืออยู่เน้อ\n\nสามปีนี้หนูซ้อมศอกทุกเช้า บ่ได้ขาดสักวัน คราวนี้หนูบ่ยอมง่าย ๆ แล้วเจ้า\n\nรอที่เชียงใหม่เน้อ\n— ใบบัว",
 tabtim:"ผู้จัดการเด้อ!\n\nทับทิมกลับมาแล้ว! ถ้วยอีสานยังอยู่โคราชเด้อ ไผอยากได้กะมาเอาเอง\n\nสามปีนี้ข้อยเตะต้นกล้วยล้มไปหลายต้นแล้ว ฮ่า ๆ มาเบิ่งกันเด้อ\n\n— ทับทิม",
 alicia:"ถึงผู้จัดการ\n\nถ้วยภาคกลางยังเป็นของฉัน ไม่ต้องแปลกใจ\n\nสามปีที่ผ่านมาฉันซ้อมโดยไม่เปิดกล้องเลยสักครั้ง ครั้งนี้ไม่ใช่คอนเทนต์ Bring your best.\n\n— Alicia",
 chaba:"ผู้จัดการ\n\nถ้วยยังอยู่ภูเก็ต\n\nซ้อมมาสามปี ม่ายได้หยุด\n\nมาเลย\n— ชบา"};
const rgEd=G=>(G.region&&G.region.edition)||1;
const rgEdB=(G,k)=>RG_LOOP[k]*Math.min(RG_LOOP.cap,rgEd(G)-1);
const rgEN=()=>typeof CUR_LANG!=="undefined"&&CUR_LANG==="en"; /* names and places are spelled, not translated */
const rgNm=(o,dest)=>{if(!o)return "";const e=rgEN(),N=e?RG_FN_EN:RG_FN,P=e?RG_PRE_EN:RG_PRE,L=e?RG_PL_EN:RG_PL;return `${N[o.f%N.length]} ${P[o.k%P.length]}${(L[dest]||L.chiangrai)[o.p%3]}`;};
/* swap this save's regional champions into the shared tables (idempotent) */
function rgApply(G){const R=G&&G.region,key=R?`${rgEd(G)}|${JSON.stringify(R.nc||{})}`:"-";if(rgApply.k===key&&rgApply.g===G)return;rgApply.k=key;rgApply.g=G;
  for(const r of RG_ORDER){const N=R&&R.nc&&R.nc[r],ret=!N&&rgEd(G)>=2;
    RG[r].champ=N?rgNm(N,N.home):RG0[r].champ;RG[r].nick=N?RG_NK[r][N.nk%3]:RG0[r].nick;
    RG_CID[r]=REGION.champId[r]=N?N.id:RG_CID0[r];
    RG_CH[r]=N?REGION.genH(r,N):ret?Object.assign({},RG_CH0[r],{letter:RG_RET[RG_CID0[r]]||RG_CH0[r].letter,cup:(G2,J)=>REGION.genCup(G2,r,J)}):RG_CH0[r];}}
Object.assign(REGION,{
  spk(r,f,l){const N=G.region&&G.region.nc&&G.region.nc[r];return N?{n:"npc",who:RG[r].champ}:{n:this.champId[r],f,l};},
  /* a new champion who has no art of her own speaks as an NPC */
  genH(r,N){const H0=RG_CH0[r],nm=rgNm(N,N.home),S=(t)=>({n:"npc",who:nm,t}),P=RG_NFX[r];
    return {ring:H0.ring,venue:H0.venue,pair:null,nightBg:H0.nightBg,perk:P,sty:H0.sty,reply:H0.reply,pairLine:H0.reply,
      letter:`เรียน ผู้จัดการค่ายศิริชัย\n\nฉัน${nm} แชมป์${RG0[r].name}คนใหม่ ได้ข่าวว่าค่ายของคุณเก็บเข็มขัดครบสี่จังหวัดแล้ว\n\nแชมป์คนก่อนย้ายไปอยู่ค่ายคุณ ฉันอยากรู้ว่าเธอเลือกถูกหรือเปล่า\n\nรอที่${H0.venue}\n— ${nm}`,
      again:`ผู้จัดการ\n\nถ้วยยังอยู่กับฉัน พร้อมเมื่อไหร่ก็ส่งนักมวยมาอีก\n\n— ${nm}`,wait:`ไม่เป็นไร พักให้หายก่อน — ${nm}`,
      pre:[n=>`${n}… ฉันดูเทปค่ายคุณมาทุกไฟต์ วันนี้ไม่มีอะไรเซอร์ไพรส์ฉันได้`,n=>`นัดนี้ฉันเปลี่ยนแผนแล้ว ลองตามให้ทันสิ`,n=>`นัดสุดท้าย ใครอยากได้ถ้วยมากกว่ากัน`],
      win:["ขอบคุณที่ชกด้วยกัน นัดหน้าฉันจะไม่พลาดอีก","ยังไม่จบ","…"],lose:["เก่งสมคำลือ","นัดสุดท้ายฉันจะไม่ยอมง่าย ๆ","…"],
      lost:()=>[S("ถ้วยยังอยู่กับฉัน… แต่ค่ายคุณทำให้ฉันต้องซ้อมหนักขึ้นอีกเยอะ"),{n:"coach",t:"ยังไม่จบหรอก รอจดหมายท้าครั้งหน้า"}],
      cup:(G2,J)=>this.genCup(G2,r,J),night:()=>[]};},
  genCup(G2,r,J){const R=G2.region,me=G2.F[R.champ[r].fid],ed=rgEd(G2),n=(R.hall||[]).filter(h=>h.k==="cup"&&h.r===r).length+1,top=typeof rgTopGirl==="function"?rgTopGirl(G2):null;
    const who=this.spk(r,"happy","fight");
    return [{n:"nar",t:`ระฆังยกสุดท้ายดังขึ้น กรรมการชูแขน${me?me.name:""}`},{n:"nar",t:`${RG_TITLE[r]} ครั้งที่ ${ed} · ${J.w}-${J.l}`},
      {n:"npc",who:"พิธีกร",img:"gala_mc_hype",t:`ท่านผู้ชมครับ! ถ้วยเจ้า${RG0[r].name} ครั้งที่ ${ed} ได้แก่… ${me?me.name:""} จากค่ายศิริชัย!`},
      {...who,t:R.nc&&R.nc[r]?"ยินดีด้วย ค่ายศิริชัยแข็งแกร่งสมคำร่ำลือจริง ๆ":"…แพ้อีกแล้ว แต่ครั้งนี้หนูไปได้ไกลกว่าเดิม ยินดีด้วยนะ"},
      ...(top?[{n:top.id,f:"happy",l:"fight",t:"เก่งที่สุดเลย! ค่ายเราได้ถ้วยอีกใบแล้ว!"}]:[]),
      {n:"coach",t:`ถ้วยภาคนี้ใบที่ ${n} ของค่าย… ปู่ชัยคงไม่เชื่อสายตาตัวเอง`}];},
  /* the bots' own tournament for one province: 4 entrants, semis + final, real quick fights */
  bracket(G,seed,ents,tag){const rng=mulberry32(seed),mk=(e,i)=>{const id=`rgb_${tag}_${i}`,f=baseFighter(id,mkNPC(id,"x","X",Math.round(14+e.s*3),mulberry32(seed+i*977),1+i%5));f.lvl=18+Math.round(e.s*6);return f;};
    const F=ents.map(mk),bout=(a,b,k)=>{const Q=quickFight(F[a],F[b],seed+k*131,3),w=Q.result.win==="A"?a:Q.result.win==="B"?b:(rng()<.5?a:b),rt=Q.result.type||"";
      return {w,l:w===a?b:a,m:Q.result.win==="D"||!(/KO|TKO/.test(rt)||Q.result.sub||Q.result.towel)?"pts":"ko",rd:Q.result.round||3};};
    const s1=bout(0,3,1),s2=bout(1,2,2),fi=bout(s1.w,s2.w,3);return {win:fi.w,ru:fi.l,path:[{o:s1.w===fi.w?s1.l:s2.l,m:(s1.w===fi.w?s1:s2).m,rd:(s1.w===fi.w?s1:s2).rd},{o:fi.l,m:fi.m,rd:fi.rd}]};},
  newEnt(rng,used,dest){let f;if(used.size>=RG_FN.length)used.clear();for(let i=0;i<80;i++){f=Math.floor(rng()*RG_FN.length);if(!used.has(f))break;}used.add(f);return {f,k:Math.floor(rng()*3),p:Math.floor(rng()*3),age:18+Math.floor(rng()*9),tr:Math.floor(rng()*RG_TR.length),s:rng()};},
  provTourney(G,ed){const R=G.region,out={},ru={},seed=(G.seed||1)*31+ed*7919;
    const used=new Set();for(const r of RG_ORDER)for(const dest of RG[r].prov){const rng=mulberry32(seed+stableHash(dest)),prev=R.pc&&R.pc[dest];
      const ents=[prev?{...prev,s:Math.min(1,.55+rng()*.4),def:1,age:(prev.age||22)+3}:null].filter(Boolean);if(prev)used.add(prev.f);while(ents.length<4)ents.push(this.newEnt(rng,used,dest));
      const B=this.bracket(G,seed+stableHash(dest),ents,dest),W=ents[B.win],L=ents[B.ru];
      out[dest]={f:W.f,k:W.k,p:W.p,age:W.age,tr:W.tr,ed,reign:W.def?(prev.reign||1)+1:1,prev:prev&&!W.def?{f:prev.f,k:prev.k,p:prev.p}:null,
        path:B.path.map(x=>({o:{f:ents[x.o].f,k:ents[x.o].k,p:ents[x.o].p},m:x.m,rd:x.rd}))};
      ru[dest]={...L,s:L.s};}
    return {pc:out,ru};},
  /* the regional title left vacant by a champion who moved in: the four province runners-up fight for it */
  genChamp(G,r,ed,ru){const seed=(G.seed||1)*17+ed*104729+stableHash(r),ents=RG[r].prov.map(d=>({...ru[d],home:d}));
    const B=this.bracket(G,seed,ents,"c"+r),W=ents[B.win];
    return {id:`rgc_${r}_${ed}`,f:W.f,k:W.k,p:W.p,age:W.age,tr:W.tr,home:W.home,nk:Math.floor(mulberry32(seed)()*3),ed,
      path:B.path.map(x=>({o:{f:ents[x.o].f,k:ents[x.o].k,p:ents[x.o].p,home:ents[x.o].home},m:x.m,rd:x.rd}))};},
  oppName(G,dest){const P=G.region&&G.region.pc&&G.region.pc[dest];return P?rgNm(P,dest):RG_OPP[dest]||"แชมป์ประจำจังหวัด";},
  mtxt(x){return x.m==="ko"?`ชนะก่อนครบยก (ยก ${x.rd})`:"ชนะคะแนน";},
  histHTML(P,dest,title){const L=[`อายุ ${P.age} ปี · ${RG_TR[P.tr%RG_TR.length]}`,
      ...P.path.map((x,i)=>`${i?"รอบชิง":"รอบรอง"}: ${rgNm(x.o,x.o.home||dest)} · ${this.mtxt(x)}`),
      P.reign>1?`ป้องกันแชมป์ได้ · สมัยที่ ${P.reign}`:P.prev?`โค่นแชมป์เก่า ${rgNm(P.prev,dest)}`:""].filter(Boolean);
    return `<details class="rg-hist"><summary>${esc(title)}</summary>${L.map(t=>`<p class="meta">${esc(t)}</p>`).join("")}</details>`;},
  /* when the next edition opens (shown once this one is done) */
  nextEdTxt(G){const R=G.region,ed=rgEd(G),done=ed===1?(R.final&&R.final.won?(R.final.wonAbs||gameWeek(G)):null):R.edDone;if(done==null)return "";
    const abs=Math.max((R.startAbs||0)+RG_LOOP.wk,done+RG_LOOP.rest),y=Math.floor((abs-1)/52)+1,w=((abs-1)%52)+1;return ` · ครั้งต่อไป ปีที่ ${y} สัปดาห์ ${w}`;},
  loopWeekly(G){const R=G.region,now=gameWeek(G),ed=rgEd(G);
    if(ed===1&&!(R.final&&R.final.won))return;
    const doneAbs=ed===1?(R.final.wonAbs||now):R.edDone;
    if(ed>=2&&(R.cups||[]).length>=4&&!R.edDone){R.edDone=now;G.rep+=2;(R.hall=R.hall||[]).push({k:"ed",ed,season:G.season||1});G.log=G.log||[];G.log.push(`ศึกชิงเจ้าสี่ภาค ครั้งที่ ${ed}: ครบ 4 ถ้วย · ชื่อเสียง +2`);}
    if(now<(R.startAbs||0)+RG_LOOP.wk||(doneAbs!=null&&now<doneAbs+RG_LOOP.rest))return;
    if(R.trip||RG_ORDER.some(r=>R.champ[r]&&R.champ[r].state==="series")||R.joinPend)return;
    this.newEdition(G);},
  newEdition(G){const R=G.region,ed=rgEd(G)+1,now=gameWeek(G);
    for(const r of RG_ORDER)if((R.cups||[]).includes(r))(R.hall=R.hall||[]).push({k:"cup",r,ed:ed-1,season:G.season||1});
    const T=this.provTourney(G,ed);R.pc=T.pc;R.nc=R.nc||{};
    Object.assign(R,{edition:ed,startAbs:now,edDone:null,belts:Object.fromEntries(RG_ORDER.map(r=>[r,{}])),cups:[],trip:null,nextTripAbs:now+1});
    for(const r of RG_ORDER){const c0=RG_CID0[r],gone=R.joined&&R.joined[c0];
      if(gone)R.nc[r]=this.genChamp(G,r,ed,T.ru);else delete R.nc[r];
      R.champ[r]={state:"locked",fid:null,w:0,l:0,tries:0,visit:gone?"none":"done"};}
    rgApply.k=null;rgApply(G);
    const lines=RG_ORDER.map(r=>{const N=R.nc[r];return N?`${RG0[r].name}: ${rgNm(N,N.home)} "${RG_NK[r][N.nk%3]}" แชมป์คนใหม่ (${RG0[r].champ}ย้ายมาอยู่ค่ายศิริชัยแล้ว)`:`${RG0[r].name}: ${RG0[r].champ} แชมป์เดิม กลับมาเก่งกว่าเดิม`;}).join("\n");
    addMail(G,{kind:"letter",tone:"naka",from:"นาคาเอเนอร์จี้ดริงค์",title:`จดหมายเชิญ: ศึกชิงเจ้าสี่ภาค ครั้งที่ ${ed}`,
      body:`เรียน ผู้จัดการค่ายศิริชัย\n\nศึกชิงเจ้าสี่ภาค ครั้งที่ ${ed} เปิดแล้ว · เข็มขัดจังหวัดทั้ง 16 เส้นตัดสินใหม่ด้วยศึกคัดเลือกในแต่ละจังหวัด ผู้ชนะคือแชมป์จังหวัดคนใหม่ที่รอค่ายของท่านอยู่\n\nแชมป์ภาค\n${lines}\n\nเก็บเข็มขัดให้ครบสี่จังหวัด แล้วท้าชิงถ้วยเหมือนเดิม`});
    G.log=G.log||[];G.log.push(`ศึกชิงเจ้าสี่ภาค ครั้งที่ ${ed} เริ่มแล้ว`);},
});
if(typeof G!=="undefined"&&G&&G.region)REGION.flush(G);
/* v1.91.60 (Man): the closing ceremony's climax is a real cutscene — the hooded Ladda takes the four regional champions apart one by one on the ring (sprites, specials, effects), then the dialogue picks up */
const RG_SHOW=[
 {cid:"baibua",steps:[[200,"cap","ใบบัวขึ้นเวทีเป็นคนแรก ยกศอกตั้งการ์ดแบบท่าเสา"],[900,"sp","A","baibua_special","ศอกบัวบานกลับหลัง"],[2400,"play","miss","A","elbow"],[2500,"cap","ลดาเอียงหน้าหลบ ศอกเฉียดคางไปไม่กี่มิล"],
   [3100,"sp","B","nl_ladda_sp_superman","ฉกอสรพิษ"],[4500,"play","ko","B","punch"],[4600,"cap","ใบบัวล้มลงกลางเวที ไม่ทันได้ยกการ์ด"]],end:6200},
 {cid:"tabtim",steps:[[200,"cap","ทับทิมกระโดดข้ามเชือกเข้ามา ไม่รอให้ใครห้าม"],[800,"sp","A","tabtim_special","เตะกระโดดทับทิมแดง"],[2300,"play","miss","A","kick"],[2400,"cap","ลดาก้าวเข้าใต้ลูกเตะก่อนขาจะเหยียดสุด"],
   [3000,"sp","B","nl_ladda_sp_headkick","เตะก้านคอ"],[4400,"play","ko","B","kick"],[4500,"cap","ทับทิมหมุนกลางอากาศแล้วตกลงไปกองที่มุมเวที"]],end:6000},
 {cid:"alicia",steps:[[200,"cap","อลิเซียตั้งการ์ดสูง ไม่มีกล้องตัวไหนกล้ากดถ่าย"],[800,"sp","A","alicia_special","อัปเปอร์คัตเจ้าหญิง"],[2300,"play","miss","A","punch"],[2700,"play","miss","A","punch"],[3000,"cap","ลดาก้มหลบทุกหมัด แล้วหายไปด้านหลัง"],
   [3600,"play","takedown","B","punch"],[4500,"play","tap","B","punch"],[4700,"cap","รัดเหยื่อจากด้านหลัง… อลิเซียตบพื้นในห้าวินาที"]],end:6300},
 {cid:"chaba",steps:[[200,"cap","ชบาบุกเข้ามาไม่ถอยเลยสักก้าว"],[700,"play","hit","A","punch"],[1100,"play","hit","A","punch"],[1500,"play","hit","A","elbow"],[1700,"cap","ลดาปล่อยให้โดนสามหมัด ถอยจนหลังติดเชือก…"],
   [2600,"sp","B","nl_ladda_sp_superman","ฉกอสรพิษ"],[3900,"play","takedown","B","punch"],[4400,"play","gnp","B","punch"],[4800,"play","gnp","B","punch"],[5200,"play","ko","B","punch"],[5300,"cap","…แล้วใช้แรงนั้นเองดึงชบาลงพื้น"]],end:6800}];
Object.assign(REGION,{
  playClose(done){if(G.region){delete G.region.closeDare;delete G.region.closeFace;}const S=rgClose(G),i=S.findIndex(x=>x&&x.cut==="ladda"),a=i<0?S:S.slice(0,i+1),b=i<0?[]:S.slice(i+1),opt={bg:"closing_ceremony",look:"fight"}; /* v1.91.74 (Man): tense faces — the casual art has no shocked/sad face, the ring gear does */
    playScene(a,()=>{if(i<0){done();return;}this.laddaShow(()=>playScene(b,done,opt));},opt);},
  laddaShow(done){if(typeof document==="undefined"||typeof FS==="undefined"){done();return;}
    const old=document.getElementById("rg-show");if(old)old.remove();
    const el=document.createElement("div");el.id="rg-show";el.className="rg-show";
    el.innerHTML=`<div class="rgs-in"><canvas width="960" height="540"></canvas><div class="rgs-cap"></div><button class="btn sm rgs-skip">ข้ามฉาก ▸</button></div>`;document.body.appendChild(el);
    const cv=el.querySelector("canvas"),cap=el.querySelector(".rgs-cap"),T=[];let fin=false;
    const L={id:"nl_ladda_show",name:"ลดา",sprite:"nl_ladda_hood",canon:false,color:"#3ddc84"};
    const end=()=>{if(fin)return;fin=true;T.forEach(clearTimeout);LOOPS.delete&&LOOPS.delete(FS.render);el.remove();FS.cv=null;done();};
    el.querySelector(".rgs-skip").onclick=()=>{AU.sfx&&AU.sfx("ui");end();};
    const champ=cid=>{const f=G.F[cid];return f?{...f,camp:f.camp==="player"?"rival":f.camp}:{id:cid,name:cid,canon:true};};
    ["nl_ladda_sp_superman","nl_ladda_sp_headkick"].forEach(n=>img(n+".webp"));
    let at=300;
    RG_SHOW.forEach((B,bi)=>{const t0=at;
      T.push(setTimeout(()=>{FS.init(cv,"bg_closing_ceremony.webp",champ(B.cid),L);FS.A.x=FS.A.base=330;FS.B.x=FS.B.base=630;if(bi===0){LOOPS.add(FS.render);startLoops();}AU.sfx&&AU.sfx("bell");},t0));
      B.steps.forEach(st=>T.push(setTimeout(()=>{const now=performance.now();
        if(st[1]==="cap")cap.textContent=st[2];
        else if(st[1]==="sp"){FS.special({side:st[2],mv:{img:st[3],noHit:st[2]==="A"}, /* v1.91.63: the champions' specials miss Ladda — no impact burst on her */name:st[4],head:st[2]==="B"?"ลดา":RG[RG_ORDER.find(r=>RG_CID0[r]===B.cid)].champ},0,now);AU.sfx&&AU.sfx(st[2]==="B"?"kd":"elbow");}
        else if(st[1]==="play"){FS.play({ev:st[2],side:st[3],w:st[4],crit:true},now);AU.sfx&&AU.sfx(st[2]==="miss"?"miss":st[2]==="ko"?"kd":st[4]||"punch");}},t0+st[0])));
      at+=B.end;});
    T.push(setTimeout(()=>{const now=performance.now();FS.init(cv,"bg_closing_ceremony.webp",champ("chaba"),L);FS.A.ko=true;FS.A.down=now-2000;FS.B.win=true;FS.B.anim="win";FS.B.x=FS.B.base=560;cap.textContent="ลดายืนอยู่คนเดียวกลางเวที ฮู้ดสีดำไม่เลื่อนหลุดเลยสักครั้ง";},at));
    T.push(setTimeout(end,at+3200));}});

/* v1.91.47 (playtest): styles go in as soon as the chapter loads — the underground board opened before the regional tab was visited showed full-size portraits */
try{REGION.css();}catch(e){}

/* ===================== v1.91.274 (Man): the champions get edges — who they are under the first meeting =====================
   Baibua: strong under the fragile look · Tabtim: blunt and friendly, Fah's closest friend, her brother Nil looks down on women (Fah and Ploy stand up for her)
   Chaba: hard to read, clingy underneath · Alicia: idol charm, naive but sincere — Mr. Krit's 6-second cut of the manager's interview turns her against Sirichai
   (R.alClip: 1 set against us · 2 doubting · 3 knows the truth; saves from before this have no value and count as 3). */
const alSt=G=>{const R=G&&G.region;return R&&R.alClip!=null?R.alClip:3;};
{const A=rgLine("alicia");
 /* the first Central province she films: the vlog is meant to show how this camp treats its fighters — it shows it */
 const AL_BODY1=(G,D)=>[{n:"nar",t:`อลิเซียตามมาถึงลานซ้อมชั่วคราวที่${D.name} ตั้งกล้องไว้มุมห้อง ไม่ได้ชวนใครคุย`},
  A("pout","วล็อกซีรีส์ 'สี่จังหวัดกับค่ายศิริชัย' ค่ะ ฉันจะถ่ายให้คนดูเห็นว่าค่ายนี้ปฏิบัติกับนักมวยหญิงยังไง ตามจริง ไม่ตัดต่อ"),
  {n:"nar",t:"กล้องจับภาพทั้งบ่าย ครูแดงพันมือให้ทีละคน ผู้จัดการนั่งจดตารางเจ็บของนักมวยทุกคน ไม่มีใครถูกสั่งให้ยิ้มใส่กล้องสักครั้ง"},
  A("sad","…ไม่มีใครถูกสั่งให้ยิ้มเลย",{choice:[
   {t:"\"ถ่ายต่อได้เลย ไม่ต้องตัดอะไรออก\"",fx:G2=>rgMeet(G2,"alicia",2),then:[A("flustered","…ฉันบอกแล้วว่าไม่ตัดต่อ ไม่ต้องย้ำค่ะ")]},
   {t:"ยื่นน้ำให้หนึ่งขวด",fx:G2=>rgMeet(G2,"alicia",1),then:[A("pout","ฉันไม่ได้มาเป็นแขกนะคะ …แต่ขอบคุณ")]}]}),
  A("pout","ตอนนี้ฉันยังไม่ตัดสินค่ะ เรื่องคลิปยังไม่จบ"),{fx:G2=>{G2.region.alClip=2;}}];
 for(const k of RG.central.prov){const _p=RG_PROV[k];if(!_p)continue;RG_PROV[k]=(G,D)=>{const o=_p(G,D),st=alSt(G);
   if(st===1)o.body=[...AL_BODY1(G,D),o.body[o.body.length-1]];
   else if(st===2)o.body.splice(o.body.length-1,0,A("pout","…อย่าเข้าใจผิดนะคะ เรื่องคลิปฉันยังไม่ได้ลืม"));return o;};}
 /* the Suphan contract night: she came for Rin, not for you — and isn't ready to watch the full interview yet */
 {const _s=RG_TRIPX.suphan.steps;RG_TRIPX.suphan.steps=G=>{const S=_s(G);if(alSt(G)>=3)return S;
   const at=t=>S.findIndex(x=>x&&x.t===t);let i=at("ขอโทษที่มาดึกค่ะ… ฉันขอยืมตัวรินได้ไหม แค่ชั่วโมงเดียว");
   if(i>=0){S.splice(i+1,0,A("pout","ฉันไม่ได้มาหาคุณนะคะ ฉันมาหาริน"));i=at("เพื่อน… บันทึกไว้แล้วค่ะ");
     if(i>=0)S.splice(i+1,0,{n:"rin",f:"happy",l:"casual",with:"alicia",t:"อีกเรื่องค่ะ ฉันมีไฟล์บทสัมภาษณ์ผู้จัดการตัวเต็ม สิบสี่นาที ถ้าคุณอยากดู"},A("flustered","…ไม่ใช่คืนนี้ ฉันยังไม่พร้อมจะผิดสองเรื่องในคืนเดียว"));}
   else S.push(A("pout","…ขอบคุณค่ะ แต่เรื่องคลิป ฉันยังไม่ลืมนะคะ"));return S;};}
 /* the backstage night: she won't call a camp she is angry with, so Mabelle does */
 {const X=RG_SIDE.central,_i=X.intro,_a=X.arrive,_n=X.noT;
  X.intro=(G,D)=>alSt(G)>=3?_i(G,D):[{n:"nar",t:"สี่ทุ่ม ข้อความเสียงจากเบอร์ที่ไม่รู้จักเด้งขึ้นมาในมือถือผู้จัดการ เสียงพื้นหลังดังอื้ออึง"},
   {n:"npc",who:"มาเบลล์",t:`ผู้จัดการค่ายศิริชัยใช่ไหมคะ! มาเบลล์ Sportygal ค่ะ คืนนี้มีมินิคอนเสิร์ตที่${D.name} แฟนคลับซาแซงกลุ่มหนึ่งตามอลิเซียมาตั้งแต่ลพบุรี`},
   {n:"npc",who:"มาเบลล์",t:"อลิเซียไม่ยอมโทรหาค่ายคุณเพราะเรื่องคลิปบ้า ๆ นั่น แต่การ์ดมีแค่สองคน ฉันเลยโทรเอง!"}];
  X.noT=G=>alSt(G)>=3?_n(G):[{n:"npc",who:"มาเบลล์",t:"…โอเคค่ะ ฉันจะหาทางเอง"}];
  X.arrive=G=>{const S=_a(G);if(alSt(G)<3){const i=S.findIndex(x=>x&&x.n==="alicia"&&/คุณมาจริง ๆ เหรอ$/.test(x.t||""));
    if(i>=0)S[i]={...S[i],t:"ฉันสัญญาว่าจะเจอแฟนคลับ ไม่ได้สัญญาว่าจะให้คนบุกห้องแต่งตัว! …ผู้จัดการ? ทำไมถึงมา ทั้งที่ฉันพูดกับค่ายคุณไว้แบบนั้น"};}return S;};}
 /* a night out before she knows: not a date, one question */
 {const _d=REGION.dateLines;REGION.dateLines=function(cid,D,dest){if(cid!=="alicia"||alSt(G)>=3)return _d.call(this,cid,D,dest);
   return [{n:"nar",bg:"night_central",t:"อลิเซียตอบคำชวนด้วยข้อความคำเดียวว่า 'ได้' แล้วมาถึงร้านก่อนเวลาสิบนาที"},
    A("pout","นี่ไม่ใช่เดตนะคะ ฉันมีคำถามข้อเดียว"),
    A("sad","ถ้าคุณไม่ได้คิดแบบนั้นจริง ทำไมไม่เคยออกมาพูดอะไรเลย",{choice:[
     {t:"\"เพราะไม่รู้ว่ามีคลิปนี้ จนเธอเอามาให้ดู\"",fx:G2=>rgMeet(G2,"alicia",1),then:[A("flustered","…ไม่รู้เลยเหรอคะ"),{n:"nar",t:"อลิเซียเงียบไปนาน แล้วไม่พูดถึงคลิปอีกเลยทั้งคืน"}]},
     {t:"\"พูดไปเธอก็ยังไม่เชื่อ เลยอยากให้เห็นเอง\"",fx:G2=>rgMeet(G2,"alicia",1),then:[A("pout","…ฉันกำลังดูอยู่ค่ะ ยังดูไม่จบ")]}]})];};}
 /* the reveal on Krit's day (when the backstage night came first): the same folder holds the editing order */
 {const _k=rgKritSteps;rgKritSteps=function(G){const S=_k(G),at=re=>S.findIndex(x=>x&&typeof x.t==="string"&&re.test(x.t));
   if(alSt(G)<3){let i=at(/^อลิเซียอ่านทุกหน้า/);if(i>=0)S.splice(i+1,0,
      {n:"npc",who:"มิ้นท์",img:"mint_flustered",t:"แล้ว… หน้าสุดท้ายค่ะ แชตคุณกฤตกับฝ่ายตัดต่อ เรื่องคลิปสัมภาษณ์ผู้จัดการค่ายนี้"},
      {n:"nar",t:"'ตัดให้เหลือหกวินาที อลิเซียต้องเลิกสนิทกับค่ายนั้นก่อนเซ็นนาคาลีก'"},
      A("sad","…คลิปที่ฉันเอามาโกรธค่ายนี้ ก็ฝีมือเขา"),A("sad","ฉันตัดสินคุณจากหกวินาที ทั้งที่คนในค่ายนี้เลือดออกเพื่อกันประตูให้ฉัน"));
     i=S.findIndex(x=>x&&x.fx&&!x.n&&!x.choice&&S.indexOf(x)===S.length-1);
     S.splice(i<0?S.length:i,0,A("flustered","…ผู้จัดการคะ ขอโทษเรื่องคลิปนะคะ ฉันจะแก้ให้ถูกต่อหน้าทุกคน"),
      {n:"nar",t:"คืนนั้นอลิเซียเปิดไลฟ์จากห้องซ้อมค่ายหนุมาน ไม่มีไฟวงแหวน ไม่มีสคริปต์"},
      A("happy","ทุกคนคะ ฉันเคยพูดถึงค่ายศิริชัยจากคลิปหกวินาที ฉันผิดเองค่ะ คลิปเต็มแปะไว้ใต้ไลฟ์นี้แล้ว …แค่นี้ค่ะ ไปซ้อมต่อแล้ว"),
      {fx:G2=>{G2.region.alClip=3;}});}
   else if(G.region.alClip===3){const i=at(/^Mr\. Krit, you're fired/);if(i>=0)S.splice(i,0,A("angry","ตัดคลิปใส่ร้ายค่ายนี้ยังไม่พอ ยังขายตารางงานฉันอีก"));}
   return S;};}
}
/* the reveal on its own: two Central provinces in and the backstage night hasn't come — Mint finds the editing order and the full interview */
function rgClipDue(G){const R=G.region;return !!R&&R.alClip===2&&!R.trip&&rgProvN(G,"central")>=2&&!rgKritDue(G);}
function rgClipSteps(G){const A=rgLine("alicia");return [
 {n:"nar",bg:"camp_day",show:[{id:"npc:mint_flustered"}],t:"เย็นวันพฤหัส ผู้หญิงผมสีมินต์ยืนหลบอยู่หลังเสารั้วค่าย ยื่นหน้าออกมามองทีละนิด กอดแท็บเล็ตไว้กับอก"},
 {n:"npc",who:"มิ้นท์",img:"mint_flustered",t:"ข-ขอโทษค่ะ! ดิฉันมิ้นท์ ผู้จัดการวง Sportygal ดิฉันเจอบางอย่างในไดรฟ์งานของวง …เกี่ยวกับค่ายนี้ค่ะ"},
 {n:"npc",who:"มิ้นท์",img:"mint",t:"นี่คือคลิปสัมภาษณ์ตัวเต็มของผู้จัดการค่ายนี้ค่ะ สิบสี่นาที ส่วนนี่… แชตของคุณกฤตกับฝ่ายการตลาดนาคา"},
 {n:"nar",t:"ข้อความในแชตสั้นมาก: 'ตัดให้เหลือหกวินาที อลิเซียต้องเลิกสนิทกับค่ายนั้นก่อนเซ็นนาคาลีก'"},
 {n:"coach",t:"…ตัดคลิปให้เด็กเกลียดกัน เพื่อขายสัญญา"},
 {n:"nar",t:"คุณส่งข้อความหาอลิเซีย ครึ่งชั่วโมงต่อมาเธอมาถึงค่าย ยังใส่ชุดซ้อม ผ้าพันมือยังไม่ได้แกะ"},
 {n:"nar",show:[{id:"alicia",l:"casual"},{id:"npc:mint"}],t:"อลิเซียดูคลิปเต็มบนแท็บเล็ตของมิ้นท์ ยืนดูทั้งสิบสี่นาทีโดยไม่นั่ง จนถึงประโยคที่เธอเคยได้ยินแค่ครึ่งเดียว"},
 {n:"nar",t:"'คนชอบพูดว่านักมวยหญิงขายได้เพราะหน้าตา …ไม่จริงเลย คนที่พูดแบบนั้นไม่เคยดูพวกเธอซ้อม'"},
 A("sad","…หกวินาทีที่ฉันเอามาโกรธ อยู่ในประโยคที่ปกป้องพวกเราทุกคน"),
 A("sad","ฉันชอบพูดว่าคนตัดสินฉันจากภาพแค่ภาพเดียว …แล้วฉันก็ทำแบบเดียวกันกับคุณ",{choice:[
  {t:"\"ไม่เป็นไร เธอโกรธเพราะรักมวยไทยหญิง\"",fx:G2=>rgMeet(G2,"alicia",3),then:[A("flustered","…อย่าใจดีเร็วขนาดนั้นค่ะ ฉันยังไม่ได้ขอโทษเลย")]},
  {t:"\"เรื่องคุณกฤต จะเอายังไงต่อ\"",fx:G2=>rgMeet(G2,"alicia",2),then:[A("angry","ฉันจะเก็บหลักฐานให้ครบก่อนค่ะ แล้วจะจัดการต่อหน้าทุกคน ไม่ใช่แค่ในแชต")]}]}),
 A("flustered","ขอโทษค่ะ ผู้จัดการค่ายศิริชัย …ขอโทษจริง ๆ"),
 {n:"nar",t:"คืนนั้นอลิเซียเปิดไลฟ์จากห้องซ้อมค่ายหนุมาน ไม่มีไฟวงแหวน ไม่มีสคริปต์ ไม่มีทีมงาน"},
 A("happy","ทุกคนคะ หลายสัปดาห์ก่อนฉันพูดถึงค่ายศิริชัยจากคลิปหกวินาที ฉันผิดเองค่ะ คลิปเต็มแปะไว้ใต้ไลฟ์นี้แล้ว"),
 A("happy","ถ้าฉันอยากให้คนเลิกตัดสินนักมวยหญิงจากภาพเดียว ฉันก็ต้องเลิกเหมือนกัน …แค่นี้ค่ะ ไปซ้อมต่อแล้ว"),
 {n:"nar",t:"ไลฟ์ยาวสี่นาที ยอดแชร์มากกว่าทุกไลฟ์ที่มีสคริปต์รวมกัน"},
 {n:"npc",who:"มิ้นท์",img:"mint",t:"ด-ดิฉันแชร์ไปแล้วสามรอบค่ะ…"},
 {fx:G2=>{G2.region.alClip=3;rgMeet(G2,"alicia",2);}}];}

/* Baibua: soft voice, no step back — a Naka crew wants a "poor little camp" sob clip from one of ours */
RG_TRIPX.nan={bg:"rg_north",steps:G=>{const B=rgLine("baibua"),t=rgTopGirl(G),k=rgInT(G,"kati")?"kati":(t&&t.id)||null,who=k?G.F[k].name:"เด็กค่ายเล็กคนหนึ่ง";return [
 {n:"nar",t:`ก่อนกลับโรงแรม ลานหน้าเวทีน่านมีบูธเขียวทองของนาคาเอเนอร์จี้ดริงค์ ทีมงานถือกล้องเดินตรงเข้าไปหา${who}`},
 {n:"npc",who:"ทีมงานนาคา",t:"น้องครับ ขอสัมภาษณ์สั้น ๆ เรื่องค่ายจน ๆ ที่สู้มาจากศูนย์ ร้องไห้นิดนึงได้ไหมครับ คลิปแนวนี้ยอดวิวดี"},
 ...(k?[{n:k,f:"surprised",l:"casual",t:k==="kati"?"เอ๊ะ… หนูไม่ได้…":"…เอ๊ะ"}]:[]),
 {n:"nar",show:[{id:"baibua",l:"casual"}],t:"ยังไม่ทันมีใครตอบ ใบบัวก็เดินมายืนคั่นกลาง ตัวเล็กกว่าทีมงานครึ่งหัว"},
 B("flustered","ขอโทษเจ้า… ขอโทษแท้ ๆ เน้อ แต่เปิ้นบ่ได้ยินดีเจ้า เอากล้องลงก่อนได้ก่"),
 {n:"npc",who:"ทีมงานนาคา",t:"น้องใบบัวครับ นาคาเป็นสปอนเซอร์ศึกนี้นะครับ ขอแค่ห้านาที—"},
 {n:"nar",t:"ใบบัวยิ้มบาง ๆ ยื่นมือไปกดปุ่มข้างกล้อง ถอดการ์ดความจำออกมาวางบนฝ่ามือทีมงานอย่างสุภาพ"},
 B("happy","ขอโทษอีกเทื่อเจ้า …ค่ายเล็กบ่ได้จน ค่ายเล็กแค่คนน้อย"),
 {n:"nar",t:`ทีมงานยืนอ้าปากค้าง ใบบัวไหว้หนึ่งที แล้วจูง${who}เดินกลับมาหาค่ายเฉยเลย`},
 ...(k==="kati"?[{n:"kati",f:"happy",l:"casual",with:"baibua",t:"ใบบัว… เมื่อกี้เท่มากเลยค่ะ"}]:[]),
 B("flustered","…ขาหนูยังสั่นอยู่เลยเจ้า อย่าบอกไผเน้อ",{choice:[
  {t:"\"ตัวเล็กแต่ไม่ถอยเลยนะ\"",fx:G2=>rgMeet(G2,"baibua",3),then:[B("flustered","…บนเวทีหนูก็บ่ถอยเจ้า ลงจากเวทีถึงจะรู้ตัวว่ากลัว")]},
  {t:`"ขอบใจที่ปกป้อง${who}นะ"`,fx:G2=>{rgMeet(G2,"baibua",2);if(k)add(G2,k,"bond",1);},then:[B("happy","คนค่ายศิริชัยช่วยกันหมด… คืนนี้หนูขอเป็นหนึ่งในนั้นคืนเดียวเจ้า")]}]}),
 {n:"coach",t:"เด็กคนนี้พูดเบา แต่ไม่เคยพูดผิดที่"}];}};

/* Tabtim × Fah: two loud mouths, two kinds of funny — they meet over the hottest dipping sauce in Khon Kaen */
RG_PAIR.khonkaen="fah";
RG_TRIPX.khonkaen={bg:"night_isan",steps:G=>{const T=rgLine("tabtim");return rgInT(G,"fah")?[
 {n:"nar",t:"คืนนั้นที่ขอนแก่น ทับทิมลากทั้งค่ายไปร้านหมูกระทะริมบึงแก่นนคร ได้โต๊ะยาวที่สุดในร้าน"},
 T("happy","ใครกินเผ็ดได้มาทางนี้เด้อ! น้ำจิ้มทับทิมตำเอง พริกสามสิบเม็ด!"),
 {n:"fah",f:"happy",l:"casual",t:"สามสิบเหรอ ฟ้ากินสี่สิบยังไหว! เอามา!"},
 {n:"nar",t:"สิบนาทีต่อมา ทั้งสองคนน้ำตาไหลพราก แต่ไม่มีใครยอมวางช้อนก่อน"},
 T("happy","ฮ่า ๆ ฟ้าเก่งแท้! คนที่แข่งเผ็ดกับทับทิมจนน้ำตาไหลแต่ยังเถียงอยู่ ทับทิมนับเป็นเพื่อนเด้อ",{with:"fah"}),
 {n:"fah",f:"flustered",l:"casual",with:"tabtim",t:"ฟ้าไม่ได้ร้องไห้! …แต่เป็นเพื่อนก็ได้ พี่ทับทิมพูดตรงดี ฟ้าชอบคนพูดตรง"},
 T("happy","ข้อยก็ชอบคนปากแข็งแต่ใจดีเด้อ ฮ่า ๆ",{choice:[
  {t:"ยื่นนมเย็นให้ทั้งสองคน",fx:G2=>{rgMeet(G2,"tabtim",2);add(G2,"fah","bond",1);},then:[{n:"nar",t:"สองคนแย่งแก้วเดียวกัน แล้วหัวเราะออกมาพร้อมกัน เสียงดังที่สุดในร้าน"}]},
  {t:"\"เสมอกันนะ\"",fx:G2=>{rgMeet(G2,"tabtim",1);add(G2,"fah","bond",1);},then:[{n:"fah",f:"pout",l:"casual",t:"เสมอได้ไง! ครั้งหน้าห้าสิบเม็ด!"},T("happy","ได้เลยเด้อ!")]}]}),
 {fx:G2=>{G2.flags.ttFah=1;}},{n:"nar",t:"ฟ้ากับทับทิมแลกเบอร์กันก่อนกลับ"}]
 :[{n:"nar",t:"คืนนั้นทับทิมพาทั้งค่ายไปกินหมูกระทะริมบึงแก่นนคร ตำน้ำจิ้มเผ็ดจนไม่มีใครกล้าแตะ"},T("pout","บ่มีไผกินเผ็ดสู้ทับทิมได้เลยบ้อ… เหงาเด้อ"),{fx:G2=>rgMeet(G2,"tabtim",1)}];}};
/* Tabtim's brother Nil sides with the drunk who says women only fight for show — Fah tells him off, Ploy says one line, Tabtim keeps the answer for the ring */
{const X=RG_SIDE.isan,_a=X.arrive;X.arrive=G=>{const S=_a(G),i=S.findIndex(x=>x&&x.n==="tabtim"&&/ยืนหัวเราะตามมัน/.test(x.t||""));if(i<0)return S;
  const fah=rgInT(G,"fah"),ploy=rgInT(G,"ploy"),ex=[];
  if(fah)ex.push({n:"fah",f:"angry",l:"casual",t:"นี่! พี่ชายประสาอะไร ยืนหัวเราะตามคนที่ดูถูกน้องตัวเอง! ฟ้าเกลียดผู้ชายแบบนี้ที่สุดเลย!"},
   {n:"npc",who:"พี่นิล",img:"nil_smirk",t:"เด็กที่ไหนมาเห่า"},{n:"fah",f:"angry",l:"casual",t:"เด็กที่พร้อมขึ้นเวทีตอนนี้เลยไง! จะลองไหม!"});
  if(ploy)ex.push({n:"ploy",f:"pout",l:"casual",t:G.flags.ployKorat?"ที่บุรีรัมย์มีคนถามว่าหมัดโคราชของฉันยังแท้อยู่ไหม คนที่ถือเป้าให้ฉันคืนนั้นคือน้องสาวคุณ …เธอรู้ดีกว่าใครว่าของแท้หน้าตาเป็นยังไง":"นามสกุลไม่ได้ขึ้นชกมวยหรอกค่ะ คนที่ขึ้นเวทีต่างหาก"});
  if(ex.length)ex.push({n:"tabtim",f:"flustered",l:"casual",t:"…ขอบใจเด้อ แต่เรื่องพี่นิล ทับทิมจะตอบเองบนเวทีสักวัน"});
  S.splice(i+1,0,...ex);return S;};}

/* Chaba: hard to read, clingy underneath */
RG_DATEP.chaba.push(
 G=>[{n:"nar",bg:"night_south",t:"ตลาดกลางคืนริมทะเล คนแน่นจนเดินไหล่ชนกัน ชบาเดินนำไปเงียบ ๆ แล้วเอื้อมมือมาจับชายเสื้อผู้จัดการไว้ โดยไม่หันมามอง"},
  {n:"chaba",f:"flustered",l:"casual",t:"…คนเยอะ หลง"},{n:"nar",t:"เดินจนสุดตลาด คนบางลงจนแทบไม่เหลือแล้ว ชบาก็ยังไม่ปล่อย"},{n:"chaba",f:"happy",l:"casual",t:"…ยังเยอะอยู่"}],
 G=>[{n:"nar",bg:"night_south",t:"ห้าทุ่ม ข้อความจากชบาเด้งขึ้นมาคำเดียว: \"ว่างไหม\" ผ่านไปหนึ่งนาที: \"ไม่มีอะไร\" ผ่านไปอีกหนึ่งนาที: \"…ลงมาหน่อย\""},
  {n:"nar",t:"ชบานั่งรออยู่หน้าโรงแรม ถือข้าวยำมาสองห่อ"},{n:"chaba",f:"flustered",l:"casual",t:"…กินคนเดียวไม่อร่อย"}]);
RG_CHAT.chaba.push({id:"cb_cling",x:[
 ["…ว่างไหม",[["ว่างสิ มีอะไร",2,"…ไม่มีอะไร อยากรู้เฉย ๆ ว่าว่าง"],["ยุ่งนิดหน่อย",1,"…อืม งั้นแค่นี้"],["ทำไมเหรอ",1,"ม่ายบอก"]]],
 ["วันนี้ซ่อมนาฬิกาพี่ชายเสร็จ ไม่มีใครให้อวด",[["อวดมาเลย",2,"(ส่งรูปมาสิบรูป ทุกรูปมุมเดียวกัน)"],["เก่งจัง",2,"…รู้ แต่อยากได้ยินคนพูด"],["ดีแล้ว",0,"…อืม"]]],
 ["ไปนอนแล้ว …ม่ายได้อยากคุยต่อหรอก",[["งั้นคุยต่ออีกห้านาที",2,"…สิบนาทีก็ได้"],["ฝันดีนะ",1,"…ฝันดี"],["โอเค",0,"…"]]]]});
/* v1.91.275 (story pass): chats that assume something has happened wait for it — Chaba writes about Mali only after the pier,
   Alicia about Rin only after the Suphan night, and Alicia's chats at all only once she knows the clip was cut */
{const g=(c,id,f)=>{const t=(RG_CHAT[c]||[]).find(x=>x.id===id);if(t){const w=t.when;t.when=G=>(!w||w(G))&&f(G);}};
 g("chaba","cb_mali",G=>!!(G.flags&&G.flags.chabaMali));g("alicia","al_rin",G=>!!(G.flags&&G.flags.rinAlicia));
 for(const t of RG_CHAT.alicia)g("alicia",t.id,G=>alSt(G)>=3);}

/* v1.91.277 (story pass 2): Chaba's after-cup letter mentions the eleven letters only once she and Mali have made up ·
   the Suphan contract night speaks of Mr. Krit in the past once he is fired */
{const P=RG_POST.south,P0="ผู้จัดการ\n\nบอกนาคาแล้ว ให้ถอดโฆษณาที่ใช้เรื่องพี่ชาย\n\nเขาถอดแล้ว\n\nพี่ชายฝากขอบคุณค่ายศิริชัย บอกว่าวันที่นั่งรถเข็นดูข้างเวที เป็นวันที่ดีที่สุดตั้งแต่เรือคว่ำ\n\nถ้วยอยู่กับผู้จัดการแล้ว ดูแลด้วย\n\n— ชบา";RG_POST.south=G=>(G.flags&&G.flags.chabaMali)?P:P0;}
{const _s=RG_TRIPX.suphan.steps,M=[["นี่สัญญานาคาลีกฉบับร่าง ผู้จัดการส่วนตัวฉันบอกว่าดีมาก ให้เซ็นภายในสัปดาห์นี้ เธออ่านสัญญาเก่งใช่ไหม ช่วยดูให้หน่อย","นี่สัญญานาคาลีกฉบับร่าง ฝ่ายการตลาดนาคาส่งมาถึงห้องเอง บอกว่าดีมาก ให้เซ็นภายในสัปดาห์นี้ เธออ่านสัญญาเก่งใช่ไหม ช่วยดูให้หน่อย"],["…สามสิบเปอร์เซ็นต์ สิบปี ตลอดไป ผู้จัดการของฉันบอกว่ามัน \"มาตรฐานวงการ\"","…สามสิบเปอร์เซ็นต์ สิบปี ตลอดไป คุณกฤตเคยบอกว่ามัน \"มาตรฐานวงการ\""],["สัญญานาคาลีกค่ะ ผู้จัดการส่วนตัวบอกให้เซ็นภายในสัปดาห์นี้ …คุณช่วยอ่านข้อ 14.3 ให้ฟังหน่อยได้ไหม ฉันอ่านแล้วมือสั่น","สัญญานาคาลีกค่ะ ฝ่ายการตลาดนาคาบอกให้เซ็นภายในสัปดาห์นี้ …คุณช่วยอ่านข้อ 14.3 ให้ฟังหน่อยได้ไหม ฉันอ่านแล้วมือสั่น"]];
 RG_TRIPX.suphan.steps=G=>{const S=_s(G);if(!rgKritOut(G))return S;return S.map(x=>{if(!x||typeof x.t!=="string")return x;for(const [a,b] of M)if(x.t===a)return {...x,t:b};return x;});};}
/* v1.91.278 (Man): every champion joins with her knot untied — if the player missed Tabtim's or Chaba's key scene on the road,
   a short version plays the night she moves in (never locks the join, never repeats for players who saw the full scene) */
function rgJoinMend(G,cid){const F=G.flags||(G.flags={}),S=[];
  if(cid==="tabtim"){
    if(F.ttJab&&!F.ployKorat&&!F.ttMend&&rgIn(G,"ploy"))S.push(
      {n:"nar",t:"คืนแรก ทับทิมยืนหน้าห้องพลอยอยู่นาน ยกมือจะเคาะแล้วก็ลดลงสามรอบ"},
      {n:"tabtim",f:"flustered",l:"casual",with:"ploy",t:"พลอย… ที่ทับทิมถามบนรถวันนั้น ว่าหมัดโคราชยังแท้อยู่บ่ ทับทิมขอถอนเด้อ ถามผิดคนแท้ ๆ"},
      {n:"ploy",f:"pout",l:"casual",with:"tabtim",t:"…ถอนไม่ได้หรอก ถามไปแล้ว"},
      {n:"ploy",f:"happy",l:"casual",with:"tabtim",t:"พรุ่งนี้หกโมง มาถือเป้าให้ฉัน แล้วจะรู้คำตอบเอง"},
      {n:"nar",t:"เช้าวันรุ่งขึ้น ทั้งค่ายตื่นเพราะเสียงหมัดดังสนั่น ตามด้วยเสียงทับทิมร้องลั่น \"ของแท้เด้อ! ของแท้แท้ ๆ!\""},
      {fx:G2=>{G2.flags.ttMend=1;add(G2,"ploy","bond",1);}});
    if(!F.ttFah&&rgIn(G,"fah"))S.push(
      {n:"nar",t:"มื้อเย็นแรก ทับทิมวางครกส้มตำกลางโต๊ะ \"พริกสามสิบเม็ด ใครกล้า\""},
      {n:"fah",f:"happy",l:"casual",t:"สามสิบเหรอ ฟ้ากินสี่สิบยังไหว! เอามา!"},
      {n:"nar",t:"สิบนาทีต่อมา สองคนน้ำตาไหลพราก แต่ไม่มีใครยอมวางช้อนก่อน"},
      {n:"tabtim",f:"happy",l:"casual",with:"fah",t:"ฮ่า ๆ คนปากแข็งแต่ใจสู้แบบนี้ ทับทิมนับเป็นเพื่อนเด้อ"},
      {n:"fah",f:"flustered",l:"casual",with:"tabtim",t:"ฟ้าไม่ได้ร้องไห้! …แต่เป็นเพื่อนก็ได้ พี่ทับทิมพูดตรงดี"},
      {fx:G2=>{G2.flags.ttFah=1;add(G2,"fah","bond",1);}});}
  if(cid==="chaba"&&!F.chabaMali&&rgIn(G,"mali")){
    if(!F.cbQuit)S.push({n:"mali",f:"surprised",l:"casual",with:"chaba",t:"เดี๋ยวนะ… พี่ชบา? พี่ชบาข้างบ้านที่ไชยาใช่ไหมคะ!"},{n:"chaba",f:"flustered",l:"casual",with:"mali",t:"…จำได้ด้วย"});
    S.push({n:"nar",t:"ตอนช่วยยกเป้ขึ้นห้อง มะลิเห็นซองจดหมายปึกหนึ่งมัดหนังยางไว้ในกระเป๋าข้างของชบา จ่าหน้าถึงมะลิทุกซอง"},
      {n:"chaba",f:"flustered",l:"casual",with:"mali",t:"…สิบเอ็ดฉบับ เขียนตั้งแต่ย้ายไปภูเก็ต ไม่เคยส่ง"});
    if(F.cbQuit)S.push({n:"chaba",f:"sad",l:"casual",with:"mali",t:"ที่บอกให้เลิกชก… เพราะเห็นพี่ชายบนรถเข็นทุกวัน ไม่ใช่เพราะมะลิไม่เก่ง"});
    S.push({n:"mali",f:"sad",l:"casual",with:"chaba",t:"ตอนพี่หายไป มะลิรอพี่อยู่หน้าบ้านทุกเย็นเลยนะคะ"},
      {n:"chaba",f:"sad",l:"casual",with:"mali",t:"…รู้ ขอโทษ"},
      {n:"nar",t:"มะลิกอดปึกจดหมายไว้แน่น แล้วกอดชบาทับอีกที ชบายืนนิ่งอยู่พักหนึ่ง ก่อนยกมือลูบหัวมะลิสองที"},
      {n:"chaba",f:"happy",l:"casual",with:"mali",t:"…ขี้แยเท่าเดิม"},
      {fx:G2=>{G2.flags.chabaMali=1;add(G2,"mali","bond",2);}});}
  return S;}
{const _j=REGION.joinSteps;REGION.joinSteps=function(G,cid){const S=_j.call(this,G,cid),M=rgJoinMend(G,cid);if(!M.length)return S;
  const i=S.findIndex(x=>x&&x.t==="สัปดาห์นี้ ค่ายศิริชัยมีสมาชิกใหม่"),J=RG_JOIN[cid],k=i<0?S.length:i+1+((J&&J.arrive)||[]).length;S.splice(k,0,...M);return S;};}
/* her letter no longer assumes she and Mali are already talking */
{const J=RG_JOIN.chaba,L=J.letter;Object.defineProperty(J,"letter",{configurable:true,get(){const g=typeof G!=="undefined"?G:null;
  if(!g||(g.flags&&g.flags.chabaMali))return L;return L.replace("มะลิว่าห้องข้าง ๆ ยังว่าง",rgIn(g,"mali")?"ได้ยินว่าห้องข้างมะลิยังว่าง":"ได้ยินว่าค่ายยังมีห้องว่าง");}});}
/* v1.91.279 (Man): Khun Krerk comes to the camp himself to hire Rin as the Naka League's head analyst — two weeks after his dinner, once, if Rin is in the camp */
{const _c2=rgCup2;rgCup2=G=>{if(G.region)G.region.c2Abs=gameWeek(G);return _c2(G);};}
function rgRinOfferDue(G){const R=G.region;if(!R||!R.c2||R.rinOff||R.trip||!rgIn(G,"rin")||isAway(G,"rin"))return false;const now=gameWeek(G);if(R.c2Abs==null)R.c2Abs=now;return now>=R.c2Abs+2;}
function rgRinOfferSteps(G){const R=G.region;return [
 {n:"nar",bg:"camp_day",show:[{id:"npc:krerk"}],t:"บ่ายวันพฤหัส รถสีดำคันยาวจอดหน้าค่าย คุณเกริกลงมาเอง ไม่มีผู้ติดตาม และไม่ได้มาหาผู้จัดการ"},
 {n:"npc",who:"คุณเกริก",t:"สวัสดีครับ ผมขอคุยกับคุณรินสักสิบนาที ผู้จัดการนั่งฟังด้วยได้เลยครับ ผมไม่มีอะไรต้องปิด"},
 {n:"npc",who:"คุณเกริก",t:"ผมอ่านแผนซ้อมของค่ายนี้ทุกไฟต์ในศึกสี่ภาคครับ คนของผมแกะไม่ออกว่าใครเขียน จนเห็นชื่อคุณท้ายไฟล์"},
 {n:"npc",who:"คุณเกริก",t:"นาคามีห้องแล็บ มีหมอ มีข้อมูลนักมวยสามพันคน ผมอยากให้คุณเป็นหัวหน้าทีมวิเคราะห์ของนาคาลีก เงินเดือนเท่าไรเขียนมาเองได้เลยครับ"},
 {n:"rin",f:"surprised",l:"casual",t:"…สามพันคน"},
 {n:"nar",t:"รินเงียบไปนานกว่าปกติ ปากกาในมือหยุดหมุน",choice:[
   {t:"ไม่พูดอะไร ปล่อยให้รินตัดสินใจเอง",fx:G2=>{add(G2,"rin","bond",2);add(G2,"rin","trust",2);},then:[{n:"nar",t:"รินหันมามองคุณครั้งหนึ่ง แล้วหันกลับไปหาคุณเกริก"}]},
   {t:"\"รินอยู่ที่นี่\"",fx:G2=>{add(G2,"rin","bond",1);},then:[{n:"rin",f:"flustered",l:"casual",t:"…ผู้จัดการคะ ให้ฉันตอบเองเถอะค่ะ"}]}]},
 {n:"rin",f:"happy",l:"casual",t:"ขอบคุณค่ะ ข้อมูลสามพันคนน่าสนใจมากจริง ๆ"},
 {n:"rin",f:"happy",l:"casual",t:"แต่ข้อมูลของฉันไม่ได้เริ่มจากตัวเลขค่ะ ฉันรู้ว่าใครเหนื่อยแล้วชอบเตะซ้าย ใครกลัวแล้วยิ้ม เพราะฉันเห็นพวกเธอทุกเช้า ไม่ใช่เพราะกล้องจับได้"},
 {n:"rin",f:"sad",l:"casual",t:"อีกอย่างค่ะ ฉันอ่านข้อ 14.3 มาแล้ว ฉันไม่อยากเป็นคนเขียนข้อแบบนั้นให้ใคร"},
 {n:"npc",who:"คุณเกริก",t:"ผมรู้อยู่แล้วว่าคุณจะตอบแบบนี้ครับ ข้อมูลของผมบอกไว้ …แต่ผมอยากได้ยินเอง"},
 {n:"nar",t:"เขาวางนามบัตรสีเขียวทองไว้บนโต๊ะ \"ข้อเสนอนี้ไม่มีวันหมดอายุครับ\" แล้วเดินกลับไปขึ้นรถ"},
 {n:"nar",t:"รินหยิบนามบัตรขึ้นมา มองอยู่นาน แล้วสอดไว้หน้าสุดท้ายของสมุด"},
 {n:"rin",f:"flustered",l:"casual",t:"…ไม่ได้เก็บไว้เผื่อนะคะ เก็บไว้เป็นข้อมูล"},
 {n:"rin",f:"happy",l:"casual",t:"สามพันคนเหรอคะ… ค่ายนี้มีไม่กี่คนเอง แต่ฉันยังเขียนไม่จบเลยสักคน"},
 {fx:G2=>{G2.region.rinOff=1;add(G2,"rin","bond",3);const f=G2.F.rin;if(f)f.morale=Math.min(100,(f.morale||0)+5);}},
 {n:"nar",t:"ริน กำลังใจ +5"}];}

/* v1.91.279 (Man): a champion who joins the camp, or grows close to the manager, brings her home camp in as an ally —
   kept in the save now (R.ally[cid] = {abs, why}) for the branch-camp system later */
const RG_ALLY_MEET=20; /* meet 20 ≈ closeness 60 */
function rgAllySync(G){const R=G.region;if(!R)return;R.ally=R.ally||{};const now=gameWeek(G);
  for(const r of RG_ORDER){const cid=RG_CID0[r];if(R.ally[cid])continue;const why=R.joined&&R.joined[cid]?"join":(R.champ&&R.champ[r]&&R.champ[r].state==="won"&&((R.meetPk||{})[cid]||(R.meet||{})[cid]||0)>=RG_ALLY_MEET)?"bond":null; /* v1.91.282 (playtest): only once her cup is decided — she was turning ally on the first trip, while still the rival */
    if(why){R.ally[cid]={abs:now,why};(G.log=G.log||[]).push(`ค่ายของ${RG[r].champ}เป็นพันธมิตรกับค่ายศิริชัยแล้ว`);}}}
{const _a=REGION.joinApply;REGION.joinApply=function(G,cid){_a.call(this,G,cid);rgAllySync(G);};}

/* v1.91.235 (Man): the four regional champions get as much to say as the five heroines — twenty more chats each, two more heart
   scenes (closeness 30 and 85, around the 40/55/70 ones), seven chapters of their own (a lover, or a close friend at 60, while
   she trains with us), four festivals and three anniversaries as a lover, and five more cards. Ships with region.js. */
const rgdF=(G,c)=>G&&G.F&&G.F[c];
const rgdIn=(G,c)=>!!G.region&&!!rgdF(G,c)&&rgdF(G,c).camp==="player"&&!isAway(G,c);
const rgdL=(G,c)=>!!(G.region&&G.region.lov&&G.region.lov[c]!=null&&rgdF(G,c));
const rgdLW=(G,c)=>rgdL(G,c)?gameWeek(G)-G.region.lov[c]:-1;
const rgdGap=G=>gameWeek(G)-(G.rgdAbs??-99)>=2&&gameWeek(G)-(G.xlHeartAbs??-99)>=2;
const rgdMark=G=>{G.rgdAbs=gameWeek(G);};
const rgdS=c=>(f,t)=>({n:c,f,l:"casual",t});
const rgdN=t=>({n:"nar",t});
const rgdC=(c,t,n,then)=>({t,fx:G=>add(G,c,"bond",n),then});
const rgdBond=(G,c,n)=>{add(G,c,"bond",n);return [{n:"nar",t:`ความสนิทกับ${G.F[c].name} +${n}`}];};
const rgdYL=(G,c,a,b)=>rgdL(G,c)?a:b;
const RGD_FEST_WK={sports:[25],loy:[27],newyear:[33],songkran:[48],salak:[20,8],kathin:[25,9],cny:[5,1]};
const rgdFestWk=k=>{const w=RGD_FEST_WK[k];return w.length===1?w[0]:dateWeek(w[0],w[1]);};
/* D = {chats, hearts:{30:fn,85:fn}, ms:[{bg,steps}], fest:[[key,bg,fn]], anniv:[[weeks,bg,fn]], cards:{id:card}} */
function rgdRegister(c,D){
  if(D.chats&&typeof CHAT!=="undefined"){CHAT[c]=CHAT[c]||[];CHAT[c].push(...D.chats);}
  if(D.hearts&&typeof RG_HEART!=="undefined"){RG_HEART[c]=RG_HEART[c]||{};for(const k in D.hearts){const th=+k;RG_HEART[c][th]=G=>[{fx:rgdMark},...D.hearts[k](G),{inject:G2=>rgdBond(G2,c,3)}];if(!RG_HEART_AT.includes(th)){RG_HEART_AT.push(th);RG_HEART_AT.sort((a,b)=>a-b);}}}
  (D.ms||[]).forEach((M,k)=>EVENTS.push({id:`rgd_${c}_ms_${k}`,look:"casual",bg:M.bg,pri:24,
    when:G=>rgdIn(G,c)&&(rgdL(G,c)||(rgdF(G,c).bond||0)>=60)&&rgdGap(G)&&gameWeek(G)-((G.rgdMs||{})[c]??-99)>=7&&
      (k===0||!!G.seen[`rgd_${c}_ms_${k-1}`])&&(!M.need||M.need(G)),
    steps:[{fx:G=>{(G.rgdMs=G.rgdMs||{})[c]=gameWeek(G);rgdMark(G);}},{inject:G=>M.steps(G)},{inject:G=>rgdBond(G,c,3)}]}));
  (D.fest||[]).forEach(([k,bg,S])=>EVENTS.push({id:`rgd_${c}_fest_${k}`,annual:true,look:"casual",bg,pri:29,
    when:G=>{const w=rgdFestWk(k);return rgdL(G,c)&&rgdIn(G,c)&&!G.harem&&rgdLW(G,c)>=3&&G.week>=w&&G.week<=w+2&&G.rgdFestWk!==G.week+"_"+(G.season||1)&&rgdGap(G);},
    steps:[{fx:G=>{rgdMark(G);G.rgdFestWk=G.week+"_"+(G.season||1);}},{inject:G=>S(G)},{inject:G=>rgdBond(G,c,2)}]}));
  (D.anniv||[]).forEach(([n,bg,S])=>EVENTS.push({id:`rgd_${c}_ann_${n}`,look:"casual",bg,pri:31,
    when:G=>rgdIn(G,c)&&rgdLW(G,c)>=n&&rgdLW(G,c)<=n+6&&rgdGap(G),
    steps:[{fx:rgdMark},{inject:G=>S(G)},{inject:G=>rgdBond(G,c,3)}]}));
  if(D.cards&&typeof CARDS!=="undefined")for(const k in D.cards)CARDS[k]=Object.assign({c,rg:1},D.cards[k]);}

/* v1.91.235 (Man): ใบบัว — the girl who apologises before every elbow learns to take her own space:
   her father's little camp, the tin-jok she embroiders slowly on purpose, the camera she hides from, her mother at the spa,
   Kati and the Tha Sao line they share, and the erased line in her first letter. Northern speech (เจ้า · บ่ · เน้อ · จะใด). */
{const c="baibua",B=rgdS(c),N=rgdN,C=(t,n,then)=>rgdC(c,t,n,then),K=(f,t)=>({n:"kati",f,l:"casual",t});
rgdRegister(c,{
 chats:[
  {id:"bbd_sorry",x:[
   ["วันนี้กะทิบอกว่าหนูพูดคำว่าขอโทษไปสิบเจ็ดครั้งระหว่างซ้อมเจ้า",[["นับด้วยเหรอ",1,"กะทินับเจ้า …แล้วเอามาล้อหนูทั้งเย็น"],["ไม่ต้องขอโทษคู่ซ้อมก็ได้นะ",2,"หนูรู้เจ้า แต่ปากมันพูดก่อนใจคิดทุกที"],["สุภาพดีนี่",0,"…สุภาพจนกะทิหัวเราะเจ้า"]]],
   ["ที่ค่ายพ่อ ถ้าหนูทำอะไรผิด พ่อต้องขอโทษลูกค้าแทน หนูเลยรีบขอโทษก่อนพ่อทุกครั้ง",[["เธอแบกแทนพ่อมานานแล้ว",2,"…เจ้า หนูเพิ่งรู้ตอนผู้จัดการพูดนี่แหละ"],["พ่อคงไม่ได้อยากให้คิดแบบนั้นหรอก",2,"พ่อก็บอกเจ้า แต่มันติดไปแล้ว"],["นิสัยดีนะ",0,"…เจ้า"]]],
   ["พรุ่งนี้หนูจะลองนับว่าขอโทษกี่ครั้ง ถ้าน้อยกว่าสิบ ผู้จัดการต้องเลี้ยงข้าวซอยเน้อ",[["ได้ ตกลง",2,"สัญญาแล้วเน้อเจ้า! หนูจะกัดปากไว้ทั้งวัน"],["ถ้าเกินสิบล่ะ",1,"…หนูเลี้ยงเองเจ้า ยังไงก็ได้กินข้าวซอยด้วยกัน"],["นับเองนะ",0,"เจ้า…"]]]]},
  {id:"bbd_camp",x:[
   ["พ่อโทรมาว่าที่ค่ายบ้านเหลือเด็กมาซ้อมสามคน พ่ออยากปิดแล้วเจ้า",[["แล้วเธออยากให้ปิดไหม",2,"…บ่อยาก แต่หนูบ่ได้อยู่ที่นั่นแล้ว หนูบ่มีสิทธิ์พูด"],["สามคนก็ยังเป็นค่ายนะ",2,"…พ่อพูดแบบนี้ตอนหนูยังเป็นเด็กคนเดียวในค่ายเจ้า"],["ปิดก็ได้มั้ง",0,"…เจ้า"]]],
   ["เด็กสามคนนั้นเป็นหลานป้าขายส้มตำหน้าค่าย หนูสอนเขาเตะครั้งแรกเองเจ้า",[["เขาคงคิดถึงครูบัว",2,"…ครูบัว หนูบ่เคยมีใครเรียกแบบนั้น"],["ยังจำเด็ก ๆ ได้ด้วย",1,"จำได้ทุกคนเจ้า คนเล็กสุดเตะซ้ายบ่ได้เลย"],["เด็กแถวนั้นเยอะไหม",1,"เยอะเจ้า แต่ไปเล่นเกมกันหมด"]]],
   ["ถ้าหนูกลับไปสอนเดือนละครั้ง ผู้จัดการจะว่าหนูทิ้งค่ายนี้บ่เจ้า",[["ไม่เลย เธอมีสองบ้านได้",2,"…สองบ้าน หนูจะจำคำนี้ไว้เจ้า"],["ถ้าไม่กระทบซ้อมก็ไปได้",1,"บ่กระทบเจ้า หนูสัญญา"],["ต้องคิดดูก่อน",0,"…เจ้า หนูรอได้"]]]]},
  {id:"bbd_tinjok",x:[
   ["ผ้าตีนจกผืนใหม่ หนูปักได้สามแถวแล้วเจ้า ช้ากว่าปกติ",[["ทำไมช้าล่ะ",1,"…บ่บอกเจ้า"],["ปักให้ใครเหรอ",2,"…ความลับเจ้า ห้ามถามอีก"],["ปักไว้ขายเหรอ",0,"บ่ขายเจ้า"]]],
   ["ยายบอกว่าผ้าที่ปักให้ใครสักคน ต้องปักตอนคิดถึงเขาเท่านั้น ลายถึงจะสวย",[["งั้นลายคงสวยมาก",2,"…ผู้จัดการพูดแบบนี้ หนูปักผิดไปหนึ่งเข็มแล้วเจ้า"],["ยายพูดเพราะจัง",1,"ยายเป็นไทลื้อ พูดเป็นกลอนทุกเรื่องเจ้า"],["งมงายนิดหนึ่งนะ",0,"…บ่งมงายเจ้า มันจริง"]]],
   ["ถ้าผืนนี้เสร็จเมื่อไหร่… ไม่มีอะไรเจ้า ลืมไปเถอะ",[["เสร็จเมื่อไหร่ก็รอได้",2,"…รอได้แท้เน้อเจ้า หนูจะปักช้า ๆ ต่อ"],["เล่ามาเถอะ",1,"บ่เล่าเจ้า ยังบ่ถึงเวลา"],["โอเค",0,"เจ้า"]]]]},
  {id:"bbd_camera",x:[
   ["นิตยสารมวยขอถ่ายปกแชมป์ภาคเหนือ หนูบ่อยากไปเลยเจ้า",[["ไม่อยากก็ปฏิเสธได้นะ",1,"…แต่พ่ออยากเห็นหนูบนปกเจ้า"],["กลัวกล้องเหรอ",2,"กลัวถูกจ้องเจ้า ตอนเด็กมีคนถ่ายรูปหนูร้องไห้แพ้ไฟต์แรกแล้วแชร์กันทั้งหมู่บ้าน"],["ไปเถอะ ดังแน่",0,"…บ่อยากดังเจ้า"]]],
   ["รูปนั้นยังอยู่ในเฟซบุ๊กลุงข้างบ้าน หนูขอให้ลบสามรอบแล้วเจ้า",[["ขอโทษที่ต้องเจอแบบนั้น",2,"…บ่ใช่ความผิดผู้จัดการเจ้า แต่ขอบคุณที่ขอโทษแทน"],["รูปเด็กร้องไห้ก็น่ารักนะ",0,"…บ่น่ารักเจ้า"],["ให้ช่วยคุยกับลุงไหม",1,"บ่ต้องเจ้า ลุงลบแล้ว …วันนี้เอง หลังหนูเล่าให้ผู้จัดการฟัง บังเอิญแท้"]]],
   ["ถ้าต้องถ่ายจริง ๆ หนูขอถ่ายตอนซ้อม บ่ต้องมองกล้องได้บ่เจ้า",[["ได้แน่นอน ไปบอกเขาด้วยกัน",2,"…ไปด้วยกันเน้อเจ้า หนูพูดคนเดียวบ่ออก"],["มองกล้องสักรูปก็ได้",1,"สักรูปเดียวเน้อเจ้า"],["ตามใจเขาไปเถอะ",0,"…เจ้า"]]]]},
  {id:"bbd_mother",x:[
   ["แม่โทรมาตอนพักกลางวัน เสียงน้ำตกจำลองดังกว่าเสียงแม่อีกเจ้า",[["แม่ทำงานหนักนะ",2,"ยี่สิบปีแล้วเจ้า นวดวันละแปดคน มือแม่แข็งกว่าหมัดหนูอีก"],["คิดถึงแม่ไหม",2,"…คิดถึงเจ้า แม่ยุ่งจนบ่ค่อยได้คุยกันนาน"],["สปาไหนเหรอ",1,"สปาข้างสระบัวที่บ้านเจ้า หนูพาไปได้ แม่จะกดจุดให้ฟรี"]]],
   ["หนูเพิ่งรู้ว่าแม่เปิดสปาเพราะค่ายพ่อเคยเป็นหนี้ ตั้งแต่หนูยังเล็ก",[["แม่คงไม่อยากให้เธอรู้สึกผิด",2,"…เจ้า แม่บอกแบบนั้นเลยแท้ ๆ"],["ตอนนี้เธอช่วยแม่ได้แล้ว",2,"หนูส่งเงินค่าตัวไปครึ่งหนึ่งทุกเดือนเจ้า แม่ส่งคืนมาครึ่งหนึ่งทุกเดือน"],["หนี้หมดหรือยัง",1,"หมดนานแล้วเจ้า ตอนนี้สปาลูกค้าเต็มทุกห้อง"]]],
   ["แม่ถามว่าผู้จัดการไหล่แข็งบ่ แม่จะนวดให้",[["อยากโดนนวดมาก",2,"…แม่บอกว่าจะเตรียมห้องดีที่สุดเจ้า หนูจะไปด้วย"],["แม่รู้จักด้วยเหรอ",1,"หนูเล่าเรื่องผู้จัดการทุกครั้งที่โทรเจ้า …บ่บอกว่าเล่าอะไรบ้าง"],["ไม่เป็นไร",0,"แม่จะน้อยใจเน้อเจ้า"]]]]},
  {id:"bbd_kati",x:[
   ["กะทิกับหนูเป็นท่าเสาเหมือนกัน แต่กะทิเตะเร็วกว่า หนูศอกแน่นกว่าเจ้า",[["เติมกันพอดีเลย",2,"…เจ้า ปู่กะทิกับพ่อหนูก็เคยพูดแบบนี้"],["ใครเก่งกว่า",0,"…บ่ตอบเจ้า กะทิอ่านแชทอยู่ข้าง ๆ"],["ซ้อมคู่กันบ่อยไหม",1,"ทุกเช้าเจ้า กะทิตื่นก่อนหนูทุกวัน"]]],
   ["กะทิขอให้หนูช่วยถักเปียทุกเช้าเจ้า หนูบ่เคยมีน้องเลย เป็นลูกคนเดียว",[["เป็นพี่ที่ดีนะ",2,"…หนูจะพยายามเจ้า พรุ่งนี้จะถักให้สวยกว่าเดิม"],["ชอบไหม",1,"ชอบเจ้า เหมือนมีบ้านอีกหลัง"],["กะทิเป็นน้องทุกคนแหละ",1,"…เจ้า แต่หนูจะคิดว่าเป็นพิเศษ"]]],
   ["ถ้าหนูกับกะทิได้ชกกันในศึกใหญ่ ผู้จัดการห้ามลำบากใจเน้อ เราตกลงกันแล้ว",[["ตกลงอะไรกัน",1,"ชกเต็มที่ แพ้แล้วห้ามร้องไห้ …หนูคงร้องก่อนเจ้า"],["จะดูทุกยกเลย",2,"…ดูทั้งสองคนเน้อเจ้า"],["หวังว่าจะไม่เจอกัน",0,"…เจ้า"]]]]},
  {id:"bbd_mist",x:[
   ["ตีห้า หมอกลงหนาจนมองบ่เห็นเวที หนูวิ่งรอบค่ายสามรอบแล้วเจ้า",[["ระวังชนเสานะ",1,"ชนไปหนึ่งต้นแล้วเจ้า ต้นมะม่วง"],["ส่งรูปหมอกมาหน่อย",2,"…ส่งแล้วเจ้า หนูอยู่ในรูปด้วย แต่หมอกบังหน้า"],["หนาวไหม",1,"หนาวเจ้า แต่ชอบ"]]],
   ["ที่บ้านหนู หมอกขึ้นจากทุ่งนาทุกเช้า พ่อบอกว่าหมอกคือผ้าห่มของดอย",[["พ่อเธอเป็นกวีนะ",2,"…พ่อบ่รู้ตัวเจ้า หนูจะบอกพ่อ"],["คิดถึงบ้านเหรอ",1,"นิดเดียวเจ้า ที่นี่ก็มีหมอก"],["หมอกมาจากความชื้น",0,"…ผู้จัดการบ่โรแมนติกเลยเจ้า"]]],
   ["พรุ่งนี้ถ้าหมอกลงอีก มาวิ่งด้วยกันได้บ่เจ้า",[["ได้ ตีห้าเจอกัน",2,"…หนูจะรอที่ต้นมะม่วงเจ้า ต้นที่หนูชนนั่นแหละ"],["ตีห้าไม่ไหว ตีห้าครึ่ง",1,"ตีห้าครึ่งหมอกก็ยังอยู่เจ้า"],["นอนดีกว่า",0,"…เจ้า"]]]]},
  {id:"bbd_kammuang",x:[
   ["ผู้จัดการรู้บ่ว่า 'ม่วนใจ๋' แปลว่าอะไรเจ้า",[["แปลว่าสนุก ใช่ไหม",2,"ใช่เจ้า! เก่งแท้ ๆ"],["แปลว่ามึนเหรอ",0,"ฮ่า ๆ บ่ใช่เจ้า แปลว่าสุขใจ"],["สอนหน่อย",1,"ม่วนใจ๋ แปลว่าใจสนุก ใจสุขเจ้า"]]],
   ["วันนี้สอนอีกคำ 'คิดเติงหา' แปลว่าคิดถึงเจ้า",[["คิดเติงหาเหมือนกัน",2,"…ผู้จัดการพูดคำเมืองแล้วหนูหน้าร้อนเจ้า"],["ฟังน่ารักกว่าภาษากลางอีก",1,"ภาษาบ้านหนูอ่อนหวานเจ้า"],["จำยากจัง",0,"ค่อย ๆ จำเจ้า"]]],
   ["ถ้าผู้จัดการพูดคำเมืองกับพ่อ พ่อต้องรักผู้จัดการแน่เจ้า",[["งั้นต้องฝึกทุกวัน",2,"…หนูสอนทุกวันเจ้า วันละคำ"],["พ่อจะหัวเราะมากกว่า",1,"หัวเราะสำเนียงก่อน แล้วค่อยชอบเจ้า"],["พ่อน่ากลัวไหม",1,"พ่อใจดีเจ้า แค่หน้าดุ"]]]]},
  {id:"bbd_khaosoi",x:[
   ["ร้านข้าวซอยลับหลังตลาดของหนู ป้าเจ้าของร้านจะเลิกขายแล้วเจ้า",[["ไปกินด้วยกันก่อนปิด",2,"…ไปเน้อเจ้า หนูจองโต๊ะริมหน้าต่างไว้"],["ทำไมเลิกล่ะ",1,"ป้าอายุแปดสิบแล้วเจ้า หลานจะพาไปอยู่กรุงเทพฯ"],["มีร้านอื่นอีกเยอะ",0,"…บ่เหมือนเจ้า"]]],
   ["หนูขอสูตรน้ำพริกแกงจากป้าแล้วเจ้า ป้าให้ แต่บอกว่าต้องตำเองห้ามใช้เครื่อง",[["เธอตำเองได้แน่",2,"แขนมวยเจ้า ตำสามชั่วโมงบ่เหนื่อย"],["ให้ช่วยตำไหม",2,"…ช่วยเน้อเจ้า สองคนเร็วกว่า"],["ซื้อสำเร็จง่ายกว่า",0,"…บ่ได้เจ้า ป้าจะรู้"]]],
   ["ถ้าหนูทำข้าวซอยสูตรป้าได้ ร้านลับร้านนี้ก็จะยังอยู่ ในครัวค่ายเรา",[["ร้านลับที่มีลูกค้าทั้งค่าย",2,"…เจ้า ลับแค่ในค่ายเรา"],["ต้องอร่อยเท่าป้านะ",1,"หนูจะซ้อมจนเท่าเจ้า"],["ทำบ่อย ๆ นะ",1,"วันอาทิตย์เว้นวันอาทิตย์เจ้า"]]]]},
  {id:"bbd_elbow2",x:[
   ["วันนี้หนูสวนศอกโดยบ่ขอโทษครั้งแรก คู่ซ้อมตกใจกว่าหนูอีกเจ้า",[["ภูมิใจในตัวเธอมาก",2,"…เจ้า หนูก็ภูมิใจนิดหนึ่ง"],["ศอกเข้าเต็มไหม",1,"เต็มเจ้า แต่หนูแอบขอโทษในใจ"],["ระวังเจ็บนะ",0,"บ่เจ็บเจ้า ใส่เฮดการ์ด"]]],
   ["ครูแดงบอกว่าศอกหนูเร็วขึ้นเพราะบ่ลังเลแล้ว",[["ลังเลคือครึ่งวินาทีที่เสียไป",2,"…ครึ่งวินาทีที่หนูใช้ขอโทษเจ้า"],["ครูแดงชมยากนะ",1,"หนูจดไว้แล้วเจ้า"],["เก่งขึ้นจริง",1,"ขอบคุณเจ้า"]]],
   ["ศอกบัวบานพ่อคิดตอนเห็นดอกบัวบาน …บัวบ่เคยขอโทษตอนบานเจ้า",[["ประโยคนี้สวยมาก",2,"…หนูคิดเองเจ้า ตอนเตะกระสอบ"],["บัวบานก็ต้องบาน",1,"เจ้า"],["บัวบานแปลว่าอะไร",0,"แปลว่าบัวบานเจ้า"]]]]},
  {id:"bbd_rain",x:[
   ["ฝนตกทั้งวัน หนูนั่งปักผ้าริมหน้าต่าง เสียงฝนเหมือนเสียงกี่ทอผ้าของยายเจ้า",[["ส่งเสียงฝนมาให้ฟังหน่อย",2,"…อัดเสียงส่งไปแล้วเจ้า สามนาที อย่าฟังข้ามเน้อ"],["ปักถึงไหนแล้ว",1,"แถวที่ห้าเจ้า …ช้าเหมือนเดิม"],["ฝนตกก็ซ้อมในร่มสิ",0,"วันนี้วันพักเจ้า"]]],
   ["ตอนเด็กฝนตก ค่ายพ่อหลังคารั่ว หนูกับพ่อเอากะละมังรองน้ำได้สิบสองใบ",[["ตอนนี้หลังคาซ่อมหรือยัง",1,"ซ่อมแล้วเจ้า ด้วยเงินค่าตัวไฟต์แรกของหนู"],["ฟังดูอบอุ่นนะ",2,"…อบอุ่นเจ้า พ่อเล่านิทานทุกครั้งที่น้ำหยด"],["ลำบากนะ",0,"บ่ลำบากเจ้า ม่วน"]]],
   ["ถ้าค่ายศิริชัยหลังคารั่ว หนูมีกะละมังสิบสองใบเจ้า",[["งั้นฝากหลังคาไว้กับเธอ",2,"…ฝากได้เจ้า หนูจะรองทุกหยด"],["หวังว่าจะไม่รั่ว",1,"หนูก็หวังเจ้า"],["เอามาทำไม",0,"…เผื่อเจ้า"]]]]},
  {id:"bbd_letter",x:[
   ["หนูยังเก็บจดหมายสัญญาฉบับแรกไว้เจ้า กระดาษบางลงทุกวัน",[["ทำไมบางลง",1,"…เพราะหนูลบอยู่บรรทัดหนึ่ง ลบหลายรอบเจ้า"],["อ่านทุกวันเลยเหรอ",2,"บ่ทุกวันเจ้า …วันที่คิดถึงบ้าน"],["ทิ้งไปเถอะ",0,"บ่ทิ้งเจ้า"]]],
   ["บรรทัดที่ลบ หนูเขียนตอนตีสอง แล้วลบตอนตีสามเจ้า",[["เขียนว่าอะไร",1,"…ยังบ่บอกเจ้า"],["ตีสองคือเวลาของความจริง",2,"…เจ้า แต่ตีสามคือเวลาของความกลัว"],["นอนเร็ว ๆ นะ",0,"…เจ้า"]]],
   ["สักวันหนูจะบอกว่าบรรทัดนั้นเขียนว่าอะไร สัญญาเจ้า",[["รอได้",2,"…บ่ต้องรอนานหรอกเจ้า"],["บอกตอนนี้เลย",0,"บ่ได้เจ้า"],["อยากรู้มาก",1,"…อดทนเน้อเจ้า"]]]]},
  {id:"bbd_alms",x:[
   ["เช้านี้หนูตักบาตรหน้าค่าย พระรูปเดิมที่บ้านหนูบวชอยู่วัดใกล้ ๆ นี้เจ้า",[["บังเอิญจัง",1,"หลวงพี่จำหนูได้ด้วยเจ้า ทักว่ายังขอโทษเก่งอยู่บ่"],["ตักบาตรด้วยกันพรุ่งนี้",2,"…หนูจะหุงข้าวเหนียวเผื่อเจ้า"],["ตื่นเช้าจัง",0,"ตื่นตีห้าทุกวันเจ้า"]]],
   ["หลวงพี่บอกว่า คนที่ขอโทษบ่อย คือคนที่กลัวว่าตัวเองกินที่ของคนอื่น",[["เธอมีที่ของเธอเสมอ",2,"…หนูจะจำเจ้า"],["หลวงพี่พูดตรงนะ",1,"หลวงพี่ชกมวยก่อนบวชเจ้า"],["ลึกซึ้งจัง",1,"หนูคิดทั้งวันเจ้า"]]],
   ["หนูขอพรว่าขอให้คนในค่ายนี้บ่เจ็บหนักเจ้า …แล้วก็อีกข้อ บ่บอก",[["ข้อที่สองต้องเป็นจริง",2,"…ถ้าเป็นจริง หนูจะบอกเจ้า"],["บอกมาเถอะ",0,"บ่บอกเจ้า"],["ขอให้ตัวเองบ้างนะ",2,"…ข้อที่สองก็คือของหนูเองเจ้า"]]]]},
  {id:"bbd_gloves",x:[
   ["นวมคู่แรกของหนูพ่อซื้อมือสองจากตลาดนัด หนังลอกหมดแล้วยังเก็บไว้เจ้า",[["นวมคู่นั้นมีเรื่องเยอะแน่",2,"สิบสองไฟต์เจ้า แพ้สามชนะเก้า"],["ซื้อคู่ใหม่ให้พ่อดูไหม",1,"พ่อบอกว่าคู่เก่าดีกว่าเจ้า"],["ทิ้งได้แล้วนะ",0,"…บ่ทิ้งเจ้า"]]],
   ["ผู้จัดการเก็บของเก่าไว้บ้างบ่เจ้า",[["เก็บทุกอย่างที่มีความหมาย",2,"…หนูก็จะเป็นของที่มีความหมายบ้างได้บ่เจ้า ล้อเล่นเจ้า"],["ไม่ค่อยเก็บ",1,"งั้นหนูเก็บแทนเจ้า"],["เก็บใบเสร็จ",0,"ฮ่า ๆ เจ้า"]]],
   ["นวมคู่ใหม่ของค่ายนี้ หนูขอปักชื่อตัวเล็ก ๆ ที่ข้อมือได้บ่เจ้า",[["ได้ ปักชื่อค่ายด้วยก็ได้",2,"…ปักทั้งสองชื่อเจ้า ชื่อบ้านกับชื่อค่ายนี้"],["ปักทำไม",1,"กันหายเจ้า …และเพราะอยากปัก"],["ไม่ต้องหรอก",0,"…เจ้า"]]]]},
  /* when she is yours */
  {id:"bbd_l1",need:G=>rgdL(G,c),x:[
   ["หนูยังบ่ชินกับคำว่าแฟนเลยเจ้า พูดทีไรหน้าร้อน",[["ไม่ต้องรีบชิน",2,"…ค่อย ๆ ชินเน้อเจ้า"],["พูดบ่อย ๆ จะชินเอง",1,"แฟน แฟน แฟน …บ่ชินเจ้า ร้อนกว่าเดิม"],["งั้นเรียกอย่างอื่น",1,"…เรียกผู้จัดการเหมือนเดิมก่อนเจ้า"]]],
   ["กะทิถามว่าหนูชอบผู้จัดการตั้งแต่ตอนไหน หนูตอบบ่ได้",[["แล้วตอนไหนล่ะ",2,"…ตอนผู้จัดการรับสมุดพ่อด้วยสองมือเจ้า"],["บอกกะทิว่าความลับ",1,"หนูบอกแบบนั้นแล้ว กะทิยิ่งตื๊อเจ้า"],["ไม่ต้องตอบก็ได้",0,"เจ้า"]]],
   ["คืนนี้หนูปักผ้าได้สองแถว เร็วที่สุดตั้งแต่เริ่มเลยเจ้า",[["ทำไมเร็วขึ้นล่ะ",2,"…เพราะตอนนี้บ่กลัวว่าเสร็จแล้วจะบ่มีเหตุผลอยู่ใกล้เจ้า"],["อย่าปักดึกนะ",1,"ห้าทุ่มแล้วนอนเจ้า"],["เก่งมาก",0,"ขอบคุณเจ้า"]]]]},
  {id:"bbd_l2",need:G=>rgdL(G,c),x:[
   ["พ่อถามว่าเมื่อไหร่จะพาผู้จัดการไปกินข้าวที่บ้านอีก พ่อหมักแหนมรอแล้วเจ้า",[["เสาร์นี้ไปเลย",2,"…หนูจะบอกพ่อเดี๋ยวนี้เจ้า"],["พ่อทำแหนมเองเหรอ",1,"สูตรปู่เจ้า เปรี้ยวมาก"],["ไว้ว่างก่อน",0,"…เจ้า พ่อรอได้"]]],
   ["หนูชอบที่ผู้จัดการเรียกหนูว่าบัว เรียกบ่อย ๆ เน้อ",[["บัว",2,"…เจ้า"],["บัวบาน",1,"ห้ามล้อเจ้า!"],["ได้เลย",1,"เจ้า"]]],
   ["หนูอยากมีวันหนึ่งที่บ่มีใครรู้ว่าเราไปไหน แค่สองคน",[["ไปดอยอินทนนท์กัน",2,"…ตอนหมอกลงเน้อเจ้า หนูจะทำข้าวห่อไป"],["ไปตลาดเช้าเงียบ ๆ",1,"ตลาดหนูรู้จักทุกร้านเจ้า เงียบยากหน่อย"],["ทุกคนต้องรู้อยู่ดี",0,"…เจ้า"]]]]},
  {id:"bbd_l3",need:G=>rgdL(G,c),x:[
   ["วันนี้มีคนในงานแข่งถามว่าหนูมีแฟนบ่ หนูตอบว่ามี แล้วบ่ขอโทษด้วยเจ้า",[["เก่งมาก บัว",2,"…หนูโตขึ้นแล้วเจ้า"],["เขาถามทำไม",1,"เขาจะขอเบอร์เจ้า หนูบอกว่าบ่ได้"],["ขอโทษทำไมล่ะ",0,"…นิสัยเจ้า"]]],
   ["ถ้าหนูทำอะไรที่ผู้จัดการบ่ชอบ บอกหนูตรง ๆ ได้เลยเน้อเจ้า หนูบ่โกรธ",[["เธอก็บอกฉันตรง ๆ ได้เหมือนกัน",2,"…หนูจะลองเจ้า ข้อแรก ผู้จัดการนอนดึกเกิน"],["ยังไม่มีอะไรเลย",1,"แปลกเจ้า หนูนึกว่าต้องมี"],["โอเค",0,"เจ้า"]]],
   ["ผ้าตีนจกผืนนั้นเหลืออีกสามแถวเจ้า",[["ไม่ต้องรีบ",2,"…บ่รีบแล้วเจ้า แต่ก็บ่ช้าเพื่อหนีแล้ว"],["เสร็จแล้วให้ใคร",1,"ยังถามอีกเจ้า! …รู้อยู่แล้วนี่"],["ปักเสร็จเร็ว ๆ นะ",0,"เจ้า"]]]]},
  {id:"bbd_l4",need:G=>rgdL(G,c),x:[
   ["หนูนวดไหล่ให้ผู้จัดการแบบที่แม่สอนได้แล้ว แม่ส่งคลิปสอนมาเจ้า",[["เย็นนี้ขอสักชุด",2,"…นั่งหน้าห้องเน้อเจ้า หนูจะไปหลังอาบน้ำ"],["แม่สอนทางวิดีโอเหรอ",1,"แม่ใช้ตุ๊กตาหมีสาธิตเจ้า"],["ไม่ต้องหรอก",0,"…แม่จะผิดหวังเจ้า"]]],
   ["แม่บอกว่าคนที่ไหล่แข็ง คือคนที่แบกเรื่องคนอื่นไว้เยอะ เหมือนหนูกับพ่อ",[["งั้นเราผลัดกันนวด",2,"…ผลัดกันแบก ผลัดกันนวดเจ้า"],["แม่เธอฉลาดมาก",1,"แม่อ่านคนจากไหล่เจ้า"],["ไหล่แข็งเพราะนั่งนาน",0,"…ผู้จัดการบ่โรแมนติกอีกแล้วเจ้า"]]],
   ["วันหนึ่งหนูอยากพาแม่มาดูหนูชกที่เวทีใหญ่ แม่บ่เคยมาดูเลย เพราะต้องทำงาน",[["จองที่นั่งแถวหน้าให้แม่",2,"…ข้างผู้จัดการเน้อเจ้า แม่จะได้มีคนคุยด้วย"],["ขอวันหยุดให้แม่ด้วย",2,"แม่บอกว่าวันนั้นแม่จะปิดร้านเองเจ้า"],["แม่ดูทางไลฟ์ก็ได้",0,"…บ่เหมือนเจ้า"]]]]},
  {id:"bbd_l5",need:G=>rgdL(G,c),x:[
   ["กะทิแอบถามหนูว่าจะแต่งงานบ่ หนูทำน้ำร้อนหกเจ้า",[["ร้อนไหม",1,"ร้อนเจ้า …ทั้งน้ำทั้งหน้า"],["แล้วตอบว่าอะไร",2,"…ตอบว่ายังบ่ถึงเวลา แต่ยิ้มตอนตอบเจ้า"],["กะทิแซวเก่งนะ",1,"กะทิแซวทุกคนเจ้า แต่แซวหนูหนักสุด"]]],
   ["ทางเหนือ ถ้าจะไปขอใคร ต้องผูกข้อมือรับขวัญกับผู้ใหญ่ฝ่ายหญิงก่อนเจ้า …หนูบอกเฉย ๆ",[["จดไว้แล้ว",2,"…ห้ามจดเจ้า! หนูบอกเฉย ๆ"],["ยายเธอต้องผูกให้แน่",1,"ยายมีด้ายฝ้ายเตรียมไว้แล้วเจ้า บ่รู้เตรียมไว้ให้ใคร"],["บอกทำไมเหรอ",0,"…บ่มีอะไรเจ้า"]]],
   ["ช่างมันเถอะเจ้า ไปซ้อมดีกว่า หน้าหนูแดงจนครูแดงถามว่าเป็นไข้",[["ไปเถอะ คนแดง",2,"…ผู้จัดการก็แดงเจ้า หนูเห็นนะ"],["เป็นไข้จริงเปล่า",1,"บ่ได้เป็นเจ้า แค่ร้อน"],["ไปซ้อมได้แล้ว",0,"เจ้า"]]]]},
  {id:"bbd_l6",need:G=>rgdL(G,c),x:[
   ["วันนี้ครบหนึ่งปีที่หนูย้ายมาเจ้า หนูบ่ได้ขอโทษใครเลยทั้งวัน",[["ฉลองกัน",2,"…ฉลองด้วยข้าวซอยสูตรป้าเจ้า หนูทำเป็นแล้ว"],["นับเองเหรอ",1,"กะทินับให้เจ้า กะทิยอมแพ้แล้ว"],["เก่งมาก",1,"ขอบคุณเจ้า …วันนี้พูดคำนี้ไปสิบสองรอบแล้ว"]]],
   ["หนูเพิ่งรู้ว่าที่หนูขอโทษบ่อย เพราะหนูคิดว่าหนูบ่ควรได้อะไรมาง่าย ๆ",[["ได้มาแล้วก็ไม่ต้องคืนนะ",2,"…เจ้า หนูจะบ่คืน"],["ตอนนี้คิดยังไง",2,"ตอนนี้คิดว่า ได้มาแล้วก็ดูแลให้ดีเจ้า"],["ใครสอนแบบนั้น",0,"บ่มีใครสอนเจ้า หนูคิดเอง"]]],
   ["คิดเติงหาเจ้า",[["คิดเติงหาเหมือนกัน",2,"…ผู้จัดการพูดคำเมืองชัดขึ้นแล้วเจ้า หนูภูมิใจ"],["อยู่ห้องข้าง ๆ เองนะ",1,"ห้องข้าง ๆ ก็คิดถึงได้เจ้า"],["ไปนอนได้แล้ว",0,"…เจ้า"]]]]},
  /* things that happen */
  {id:"bbd_vs_kati",need:G=>{const L=(G.cal||[]).filter(x=>(x.a==="kati"&&x.b===c)||(x.a===c&&x.b==="kati"));const x=L[L.length-1];return !!x&&gameWeek(G)-(x.absWeek||0)<=2;},rep:12,x:[
   ["หนูกับกะทิชกกันจบแล้ว ทั้งสองคนร้องไห้ในห้องพักนักกีฬาเจ้า",[["ร้องเพราะอะไร",1,"…เพราะดีใจที่อีกคนเก่งขึ้นเจ้า ฟังแปลกบ่"],["ไม่แปลกเลย",2,"…ผู้จัดการเข้าใจเสมอเจ้า"],["ใครชนะ",0,"บ่สำคัญเจ้า"]]],
   ["กะทิบอกว่าศอกหนูวันนี้บ่ลังเลเลย กะทิภูมิใจในตัวหนูมากกว่าตัวเองอีก",[["นั่นคือน้องสาวที่ดี",2,"…น้องสาว เจ้า"],["กะทิพูดถูก",1,"หนูบ่ได้ขอโทษตอนสวนศอกด้วยเจ้า"],["แล้วเธอว่าไง",1,"หนูบอกว่าเตะกะทิเร็วจนหนูมองบ่ทันเจ้า"]]],
   ["ปู่กะทิกับพ่อหนูคงยิ้มอยู่ ถ้าได้ดูไฟต์นี้เจ้า",[["พ่อเธอดูอยู่แน่",2,"พ่อดูไลฟ์แล้วโทรมาร้องไห้เจ้า …ครอบครัวนี้ขี้แยหมด"],["ปู่ชัยก็ด้วย",2,"…เจ้า"],["คงงั้น",0,"เจ้า"]]]]},
  {id:"bbd_moved",need:G=>rgdIn(G,c)&&!!G.region.joined&&G.region.joined[c]!=null&&gameWeek(G)-(+G.region.joined[c]||gameWeek(G))<=6,x:[
   ["คืนแรกที่ค่ายนี้ หนูได้ยินเสียงคนหัวเราะจากห้องข้าง ๆ จนหลับไปเจ้า",[["ห้องฟ้ากับพลอยแน่ ๆ",1,"…เจ้า เขาเล่นไพ่กันจนตีหนึ่ง"],["เสียงดังไปไหม",0,"บ่ดังเจ้า ม่วน"],["ที่นี่ไม่เคยเงียบเลย",2,"…หนูชอบแบบนี้เจ้า ที่บ้านเงียบเกินไป"]]],
   ["หนูตื่นมาล้างจานกองเมื่อคืนก่อนใคร ป้าแดงไล่หนูไปซ้อมเจ้า",[["ที่นี่ไม่ต้องแบกคนเดียวแล้ว",2,"…หนูต้องหัดเจ้า หัดปล่อยให้คนอื่นช่วย"],["ป้าแดงหวงครัว",1,"ป้าแดงบอกว่าล้างจานคือหน้าที่คนแพ้ไพ่เจ้า"],["ขยันจัง",0,"เจ้า"]]],
   ["หนูส่งรูปห้องให้พ่อดู พ่อบอกว่าห้องหนูสะอาดกว่าที่บ้าน",[["เพราะยังไม่มีของเยอะ",1,"…เดี๋ยวก็เยอะเจ้า"],["พ่อคงดีใจ",2,"พ่อบอกว่าดีใจที่หนูมีที่ให้กลับอีกที่เจ้า"],["ส่งรูปให้ดูบ้าง",1,"ส่งแล้วเจ้า"]]]]}],
 hearts:{
  30:G=>[N("ฝนตกหนักกลางคืน ใบบัววิ่งฝ่าฝนไปเก็บผ้าที่ตากไว้หลังค่าย กลับมาเปียกทั้งตัว ถือเสื้อซ้อมของทุกคนไว้เต็มอ้อมแขน"),{...N("ไม่มีของเธอเองสักตัว"),bg:"camp_rain"},
   B("flustered","ขอโทษเจ้า! หนูทำพื้นเปียก ขอโทษ ๆ"),
   {n:"nar",t:"จะพูดว่าอะไร?",choice:[
    C("\"หยุดขอโทษแป๊บหนึ่ง แล้วไปเช็ดตัวก่อน\"",3,[B("sad","…หนูขอโทษจนชินเจ้า ตั้งแต่เด็ก ถ้าบ่ขอโทษก่อน หนูกลัวคนจะคิดว่าหนูบ่ควรอยู่ตรงนี้"),B("flustered","ผู้จัดการบอกให้หยุด …หนูจะลองหยุดหนึ่งนาทีเจ้า")]),
    C("หยิบผ้าขนหนูมาคลุมหัวให้",3,[N("ใบบัวนิ่งไปทั้งตัว ใต้ผ้าขนหนูมีเสียงเบา ๆ"),B("flustered","…ขอ… ขอบคุณเจ้า หนูเกือบพูดขอโทษอีกแล้ว")])]},
   B("happy","เสื้อทุกคนแห้งแล้ว …ของหนูเปียกตัวเดียว บ่เป็นไรเจ้า หนูชิน"),
   N("คืนนั้น เสื้อซ้อมสีชมพูของใบบัวถูกตากไว้ตรงกลางราว ระหว่างเสื้อของกะทิกับเสื้อของคุณ")],
  85:G=>[{...N("คืนวันอาทิตย์ ใบบัวยื่นกระดาษพับสี่ทบให้ เป็นจดหมายสัญญาฉบับแรกที่เธอเขียนตอนตัดสินใจย้ายมา กระดาษบางจนแสงทะลุ"),bg:"dorm_room"},
   B("sad","บรรทัดที่ลบ… วันนี้หนูจะบอกแล้วเจ้า"),
   N("เธอยกกระดาษขึ้นส่องไฟ รอยดินสอที่ถูกลบหลายรอบยังพออ่านออก: 'หนูอยากอยู่ที่นี่ เพราะที่นี่มีคนที่หนูอยากให้เห็นหนูตอนบ่ได้ขอโทษ'"),
   B("flustered","หนูลบเพราะกลัวว่าเขียนแล้วจะดูเห็นแก่ตัว …อยากได้ที่ของตัวเองแบบนี้"),
   {n:"nar",t:"จะพูดว่าอะไร?",choice:[
    C("\"เขียนกลับลงไปเลย ตัวใหญ่ ๆ\"",4,[N("ใบบัวหยิบปากกาลูกลื่น ไม่ใช่ดินสอ เขียนประโยคเดิมทับรอยลบ กดแรงจนกระดาษเกือบขาด"),B("happy","…ปากกาลบบ่ได้แล้วเจ้า")]),
    C("\"ฉันเห็นแล้ว ตั้งแต่ครั้งแรกที่เธอสวนศอกแบบไม่ขอโทษ\"",4,[B("flustered","…ผู้จัดการจำได้ด้วยเหรอเจ้า"),B("happy","งั้นหนูบ่ต้องเขียนใหม่แล้ว มันเป็นจริงแล้วเจ้า")])]}]},
 ms:[
  {bg:"camp",steps:G=>[N("ซ้อมคู่เช้าวันจันทร์ ใบบัวสวนศอกเข้าการ์ดกะทิเต็มแรง แล้วรีบก้มหัวทันที"),B("flustered","ขอโทษเจ้า! เจ็บบ่ ขอโทษ ๆ"),
   K("pout","ใบบัว! ครั้งที่สิบแปดแล้วนะคะ! บนเวทีจริงจะขอโทษคู่ชกด้วยเหรอคะ"),
   B("sad","…ขอโทษ เอ้ย บ่ใช่เจ้า หนูบ่ได้ตั้งใจ ปากมันพูดเอง"),
   N("ครูแดงหันมามองคุณ เหมือนรอว่าผู้จัดการจะว่ายังไง"),
   {n:"nar",t:"จะทำยังไง?",choice:[
    C("\"เปลี่ยนคำ ทุกครั้งที่อยากขอโทษ ให้พูดว่าขอบคุณแทน\"",4,[B("flustered","ขอบคุณ… ที่โดนศอกเหรอเจ้า"),K("happy","ขอบคุณที่ให้ซ้อมด้วยไงคะใบบัว! หนูชอบแบบนี้!"),N("ยกถัดไป ใบบัวสวนศอกแล้วพึมพำ 'ขอบคุณเจ้า' ทุกครั้ง ทั้งค่ายหัวเราะ แต่ศอกเร็วขึ้นจนกะทิต้องถอย")]),
    C("\"ขอโทษได้ แต่ขอหลังระฆัง ไม่ใช่ระหว่างยก\"",3,[B("pout","…หลังระฆัง เจ้า หนูจะเก็บไว้ขอโทษตอนจบ"),N("จบยก ใบบัวเดินไปหากะทิ อ้าปากจะขอโทษ แล้วหยุด หัวเราะออกมาแทน"),K("happy","เห็นไหมคะ! ไม่ต้องขอโทษก็ได้!")])]},
   B("happy",rgdYL(G,c,"วันนี้หนูขอโทษแค่ห้าครั้งเจ้า …ผู้จัดการต้องเลี้ยงข้าวซอยตามสัญญาเน้อ","วันนี้หนูขอโทษแค่ห้าครั้งเจ้า …กะทินับให้"))]},
  {bg:"camp_buatasao",steps:G=>[N("ใบบัวพาคุณกลับไปค่ายเล็กของพ่อที่บ้าน ป้ายไม้ 'ค่ายบัวท่าเสา' สีลอก เวทีเชือกหย่อนหนึ่งด้าน"),
   N("เด็กสามคนนั่งรออยู่บนขอบเวที คนเล็กที่สุดถือนวมขนาดผู้ใหญ่ไว้ในอ้อมแขน"),
   {n:"npc",who:"พ่อของใบบัว",t:"เด็กสามคนนี้มาทุกวันเสาร์ ผมสอนบ่ไหวแล้ว เข่ามันบ่ให้ …ค่ายนี้ถึงเวลาปิดแล้วลูก"},
   B("sad","…พ่อ ค่ายนี้หนูโตมาเจ้า หนูเตะครั้งแรกตรงมุมนี้"),
   N("เด็กคนเล็กที่สุดลุกขึ้นยืน ใส่นวมข้างเดียว แล้วเตะซ้ายใส่อากาศ ล้มก้นจ้ำเบ้า"),
   {n:"nar",t:"จะพูดว่าอะไร?",choice:[
    C("\"ใบบัวกลับมาสอนเดือนละครั้งได้ไหม ค่ายศิริชัยจะส่งอุปกรณ์มาให้\"",4,[{n:"npc",who:"พ่อของใบบัว",t:"…ลูกผมได้ค่ายใหม่ แต่บ่ทิ้งค่ายเก่า ผมได้ยินคนพูดแบบนี้ครั้งแรก"},B("flustered","ทุกเสาร์แรกของเดือนเจ้า หนูสัญญา")]),
    C("ส่งนวมให้ใบบัว แล้วถอยออกมาให้เธอสอนเด็ก",4,[N("ใบบัวคุกเข่าลงข้างเด็กคนเล็ก จับขาเขาตั้งท่าทีละนิด ไม่มีคำขอโทษสักคำ มีแต่คำว่า 'เก่งมากเจ้า'"),{n:"npc",who:"พ่อของใบบัว",t:"…สอนเหมือนแม่เขาเลย ใจเย็นแบบนี้"}])]},
   B("happy","ป้ายค่ายบัวท่าเสาจะยังอยู่เจ้า …หนูจะทาสีใหม่ให้ด้วย")]},
  {bg:"dorm_room",steps:G=>[N("ผ่านไปหลายเดือน ผ้าตีนจกผืนที่ใบบัวปักยังเสร็จแค่ครึ่งผืน วางพับอยู่ในตะกร้าข้างเตียง"),
   K("pout","(กระซิบ) ใบบัวปักผ้าผืนนั้นช้าแบบตั้งใจค่ะ หนูเห็นใบบัวแกะด้ายออกตอนกลางคืนด้วย!"),
   N("คืนนั้นคุณเคาะประตูห้องใบบัว เธอกำลังแกะด้ายแถวที่เพิ่งปักเสร็จออกจริง ๆ"),
   B("sad","…กะทิฟ้องใช่บ่เจ้า"),
   B("sad","ยายบอกว่าผ้าที่ปักให้ใคร พอเสร็จแล้วต้องให้ แล้วหนูกลัวว่าให้แล้ว หนูจะบ่มีเหตุผลอยู่ใกล้คนคนนั้นอีก"),
   {n:"nar",t:"จะพูดว่าอะไร?",choice:[
    C("\"ไม่ต้องมีเหตุผลก็อยู่ใกล้กันได้\"",4,[B("flustered","…บ่ต้องมีเหตุผล"),N("ใบบัววางเข็มลง แล้วร้อยด้ายแถวที่แกะออกกลับเข้าไปใหม่ทีละเข็ม ช้า แต่ไม่ได้ช้าเพราะกลัว")]),
    C("นั่งลงข้าง ๆ แล้วช่วยถือสะดึงให้",4,[N("สองคนนั่งปักผ้าจนเที่ยงคืน เธอสอนคุณปักหนึ่งเข็ม เข็มนั้นเบี้ยวที่สุดในผืน"),B("happy","เข็มนี้หนูบ่แกะเจ้า มันต้องอยู่ในผืนนี้")])]},
   B("happy",rgdYL(G,c,"ผืนนี้จะเสร็จเจ้า …แล้วหนูจะปักผืนต่อไปให้คนเดิม","ผืนนี้จะเสร็จเจ้า …แล้วหนูจะให้คนที่ควรได้"))]},
  {bg:"tvstudio",steps:G=>[N("สตูดิโอถ่ายปกนิตยสารมวย ไฟแฟลชสว่างจ้า ช่างภาพสั่ง 'มองกล้อง ยิ้มหน่อย' เป็นครั้งที่สิบ"),
   B("sad","…หนูมองบ่ได้เจ้า ทุกครั้งที่เห็นเลนส์ หนูเห็นรูปตัวเองร้องไห้ตอนสิบขวบ"),
   N("ใบบัวยืนแข็งอยู่กลางฉากขาว มือกำนวมแน่นจนข้อนิ้วขาว"),
   {n:"nar",t:"จะทำยังไง?",choice:[
    C("ขอให้ช่างภาพเปิดเพลงแล้วให้เธอตีเป้ากับคุณแทน",4,[N("คุณใส่เป้า ใบบัวเริ่มตีเป้าตามจังหวะ ลืมกล้องไปภายในสามนาที ช่างภาพกดชัตเตอร์รัวไม่หยุด"),N("รูปที่ได้ขึ้นปกคือรูปที่เธอกำลังสวนศอก ตามองเป้า ปากยิ้มนิด ๆ"),B("flustered","…นี่หนูเหรอเจ้า หนูบ่รู้ว่าตัวเองยิ้มตอนชก")]),
    C("\"มองฉันแทนกล้องก็ได้ ฉันยืนอยู่ข้างหลังช่างภาพ\"",4,[N("ใบบัวมองข้ามไหล่ช่างภาพ สบตาคุณ แล้วไหล่ค่อย ๆ ลดลง"),N("รูปขึ้นปกคือรูปที่เธอมองตรงมา ไม่ได้ยิ้มกว้าง แต่ไม่ได้หลบตาอีกแล้ว"),B("flustered","…ทุกคนที่ซื้อนิตยสารจะเห็นหนูมองผู้จัดการเจ้า")])]},
   B("happy","พ่อซื้อนิตยสารไปสิบเล่ม แจกทั้งหมู่บ้านเจ้า …รวมถึงลุงข้างบ้านคนนั้นด้วย")]},
  {bg:"market_morning",steps:G=>[N("สปาข้างสระบัวที่บ้านใบบัว กลิ่นตะไคร้กับน้ำมันนวด แม่ของใบบัวเพิ่งนวดลูกค้าคนที่แปดของวันเสร็จ"),
   {n:"npc",who:"แม่ของใบบัว",t:"มาแล้วเหรอลูก …นี่หรือผู้จัดการ ไหล่แข็งจริงอย่างที่ลูกเล่าเลย"},
   N("ระหว่างนวดไหล่ให้คุณ แม่เล่าเรื่องที่ใบบัวไม่เคยได้ยิน"),
   {n:"npc",who:"แม่ของใบบัว",t:"ตอนค่ายพ่อเป็นหนี้ แม่ขายสร้อยทองที่ยายให้ตอนแต่งงาน มาเปิดสปาเล็ก ๆ ข้างสระบัวนี่ แม่บ่เคยเล่าเพราะกลัวลูกจะขอโทษแม่ไปทั้งชีวิต"},
   B("sad","…แม่ หนู—"),
   {n:"npc",who:"แม่ของใบบัว",t:"ห้ามขอโทษ แม่เลือกเอง แม่อยากให้ลูกได้ชกในที่ที่พ่อสร้าง"},
   {n:"nar",t:"ใบบัวหันมามองคุณ น้ำตาคลอ",choice:[
    C("\"บอกแม่สิ่งที่อยากบอกแทนคำขอโทษ\"",4,[B("flustered","…ขอบคุณเจ้า แม่ ขอบคุณที่เลือกหนู"),N("แม่ของใบบัวหยุดมือที่ไหล่คุณ แล้วกอดลูกสาวไว้ทั้งที่มือยังมีน้ำมันนวด")]),
    C("\"ไฟต์หน้า แม่ต้องได้นั่งแถวหน้า\"",4,[{n:"npc",who:"แม่ของใบบัว",t:"…แม่จะปิดสปาล่วงหน้าเลย สามวัน"},B("happy","สร้อยเส้นนั้น หนูจะซื้อคืนให้แม่ด้วยค่าตัวไฟต์นั้นเจ้า")])]},
   B("happy","ไหล่ผู้จัดการหายแข็งบ่เจ้า …แม่บอกว่าแข็งน้อยกว่าไหล่หนูนิดหนึ่ง")]},
  {bg:"tasao_shrine",steps:G=>[N("ศาลครูมวยท่าเสาที่อุตรดิตถ์ กะทิกับใบบัวไหว้ครูพร้อมกัน คุณนั่งรอบนขั้นบันได"),
   N("ผู้ดูแลศาลยื่นรูปขาวดำเก่าให้ดู ชายหนุ่มสองคนยืนกอดคอกันหน้าเวทีไม้"),
   K("surprised","นี่ปู่! ปู่ชัยตอนหนุ่ม! แล้วคนข้าง ๆ คือ…"),B("surprised","…พ่อหนูเจ้า พ่อตอนยี่สิบ"),
   {n:"npc",who:"ผู้ดูแลศาล",t:"สองคนนี้เป็นศิษย์ครูเดียวกัน ซ้อมคู่กันทุกเช้า แล้วแยกไปตั้งค่ายคนละจังหวัด สัญญากันว่าลูกหลานจะได้ชกกันสักครั้ง"},
   K("happy","งั้นใบบัวกับหนูก็ทำตามสัญญาปู่แล้วสิคะ!"),
   {n:"nar",t:"สองคนหันมามองคุณ",choice:[
    C("\"ถ่ายรูปท่าเดียวกับปู่กับพ่อไหม\"",4,[N("กะทิกับใบบัวกอดคอกันหน้าศาล ยืนท่าเดียวกับในรูปเก่า กะทิยิ้มกว้าง ใบบัวยิ้มเขิน ๆ แต่ไม่หลบกล้อง"),B("happy","รูปนี้หนูจะส่งให้พ่อเจ้า …หนูบ่หลบกล้องแล้ว")]),
    C("\"สองสายท่าเสา ในค่ายเดียว\"",4,[K("happy","ใบบัวเป็นพี่น้องร่วมสายของหนูอย่างเป็นทางการแล้วนะคะ!"),B("flustered","…เจ้า พี่น้องร่วมสายอย่างเป็นทางการ")])]},
   B("happy","พ่อหนูกับปู่ชัยบ่ได้เจอกันอีกเลยตั้งแต่แยกค่าย …แต่วันนี้ลูกหลานเขาอยู่ค่ายเดียวกันเจ้า")]},
  {bg:"night_north",steps:G=>[N("ศึกใหญ่ที่เวทีเชียงใหม่ ใบบัวขึ้นชกด้วยกางเกงมวยสีชมพู ปักตัวเล็ก ๆ ที่ขอบสองชื่อ: 'บัวท่าเสา' และ 'ศิริชัย'"),
   N("แถวหน้าข้างเวทีมีพ่อ แม่ และยายไทลื้อนั่งเรียงกัน แม่ใส่สร้อยทองเส้นใหม่"),
   N("ยกสาม ใบบัวสวนศอกบัวบานกลางการ์ดคู่ชก ไม่ลังเล ไม่ขอโทษ คู่ชกทรุดลง กรรมการนับ"),
   B("happy","(ยกมือชนะ แล้วหันมาทางมุม) …ขอบคุณเจ้า!"),
   N("หลังไฟต์ ในห้องพักนักกีฬา ใบบัวยื่นผ้าตีนจกผืนนั้นให้ ปักเสร็จครบทุกแถวแล้ว ลายดอกบัวพ้นน้ำ มีเข็มเบี้ยวหนึ่งเข็มอยู่ตรงกลาง"),
   B("flustered",rgdYL(G,c,"ผืนนี้เสร็จแล้วเจ้า หนูให้คนที่หนูอยากอยู่ใกล้ โดยบ่ต้องมีเหตุผล","ผืนนี้เสร็จแล้วเจ้า หนูให้คนที่ทำให้หนูบ่ต้องขอโทษที่ตัวเองอยู่ตรงนี้")),
   {n:"nar",t:"จะพูดว่าอะไร?",choice:[
    C("\"ขอบคุณนะ บัว\"",5,[B("happy","…ผู้จัดการพูดคำของหนูแล้วเจ้า ขอบคุณแทนขอโทษ")]),
    C("ผูกผ้าไว้ที่ข้อมือ ข้างผืนเล็กที่เธอทอให้ครั้งก่อน",5,[B("flustered","…สองผืนแล้วเจ้า ผืนต่อไปหนูจะปักเร็วกว่านี้")])]},
   B("happy","หนูบ่ขอโทษแล้วเจ้า หนูขอบคุณแทน …ขอบคุณที่ให้หนูได้มีที่ของหนูเอง"),N("(เนื้อเรื่องของใบบัวครบทั้งเจ็ดบท)")]}],
 fest:[
  ["sports","sportsday",G=>[N("งานกีฬาสีอำเภอ ค่ายศิริชัยได้เป็นกองเชียร์สีชมพู ใบบัวถูกกะทิลากไปยืนหน้าสุดถือป้ายเชียร์"),
   B("flustered","หนูบ่เคยเชียร์ใครเสียงดังเลยเจ้า …ที่ค่ายพ่อมีแค่หนูกับพ่อ บ่มีใครให้เชียร์"),
   {n:"nar",t:"วิ่งผลัดสีชมพูกำลังจะแพ้",choice:[
    C("ตะโกนเชียร์ข้าง ๆ เธอให้ดังที่สุด",4,[N("ใบบัวมองคุณตะโกนจนเสียงแหบ แล้วตะโกนตามเป็นคำเมือง 'สู้ ๆ เน้อ!' ดังจนทั้งสนามหันมา"),B("happy","…หนูตะโกนแล้วเจ้า! ม่วนใจ๋แท้ ๆ")]),
    C("ให้เธอลงวิ่งไม้สุดท้ายแทน",4,[N("ใบบัววิ่งไม้สุดท้าย แซงสีเขียวที่โค้งสุดท้าย แล้วหันมาก้มหัวขอโทษคนที่โดนแซง"),K("happy","ใบบัว! ชนะแล้วไม่ต้องขอโทษค่ะ!"),B("flustered","…นิสัยเจ้า")])]}]],
  ["salak","temple",G=>[N("งานตานก๋วยสลากที่วัดใกล้ค่าย ใบบัวสานก๋วยใบเล็กจากไม้ไผ่ ใส่ข้าวสาร ขนม และผ้าตีนจกผืนเล็กหนึ่งผืน"),
   B("happy","ทางเหนือเราถวายก๋วยสลากให้คนที่ล่วงลับไปแล้วเจ้า …ใบนี้ของปู่ หนูบ่เคยเจอปู่เลย"),
   B("sad","แต่ปีนี้หนูอยากเขียนชื่ออีกคนลงไปด้วย ปู่ชัย ปู่ของกะทิ คนที่ทำให้มีค่ายนี้"),
   {n:"nar",t:"จะทำยังไง?",choice:[
    C("ช่วยเขียนชื่อปู่ชัยด้วยลายมือตัวเอง",4,[N("พระจับได้สลากของใบบัว อ่านชื่อสองชื่อบนก๋วยออกเสียงช้า ๆ กะทิยืนน้ำตาคลออยู่ด้านหลัง"),B("happy","…ปู่สองคนได้ข้าวจากหลานคนเดียวกันแล้วเจ้า")]),
    C("ชวนกะทิมาถวายด้วยกัน",4,[K("sad","…ใบบัว หนูไม่รู้ว่าทางเหนือทำแบบนี้ได้"),B("happy","ได้เจ้า ปู่ของน้อง ก็เหมือนปู่ของพี่")])]}]],
  ["newyear","newyear",G=>[N("คืนส่งท้ายปี ใบบัวถือผ้าห่มผืนหนาสองผืนขึ้นดาดฟ้าค่าย เตรียมดูพลุ"),
   B("happy","ทุกปีหนูกับพ่อนั่งดูพลุจากหลังคาค่ายบ้าน ปีนี้หนูโทรไปบอกพ่อแล้วว่าหนูจะดูที่นี่"),
   B("flustered","พ่อบอกว่า 'ดีแล้ว ปีหน้าพามาดูที่บ้านด้วย' …พ่อหมายถึงผู้จัดการเจ้า"),
   {n:"nar",t:"สาม… สอง… หนึ่ง…",choice:[
    C("ห่มผ้าผืนเดียวกัน",4,[N("ใบบัวขยับเข้ามาใกล้ทีละนิด จนไหล่ชนกันตอนพลุลูกแรกแตก"),B("happy","…ปีใหม่ปีแรกที่หนูบ่หนาวเลยเจ้า")]),
    C("\"ปีหน้าไปดูที่บ้านเธอกัน\"",4,[B("flustered","…พ่อจะเตรียมแหนมรอทั้งปีเจ้า"),B("happy","สัญญาแล้วเน้อ ปีใหม่ปีหน้า บนหลังคาค่ายบัวท่าเสา")])]}]],
  ["songkran","songkran",G=>[N("ปี๋ใหม่เมือง ใบบัวพาคุณกลับบ้านไปดำหัวพ่อกับแม่ ขันน้ำส้มป่อยวางรออยู่บนโต๊ะไม้"),
   {n:"npc",who:"พ่อของใบบัว",t:"ดำหัวผมด้วยเหรอ …ผมบ่ใช่พ่อแกนะ"},B("flustered","พ่อ!"),
   {n:"npc",who:"แม่ของใบบัว",t:"(หัวเราะ) ให้เขาดำหัวเถอะ ปีหน้าก็ต้องดำอยู่ดี"},
   {n:"nar",t:"พ่อของใบบัวยื่นมือมารอ",choice:[
    C("รดน้ำส้มป่อยที่มือพ่อ แล้วขอพรเป็นคำเมือง",4,[N("คุณพูดคำเมืองผิดไปสองคำ พ่อหัวเราะจนน้ำส้มป่อยหก แล้วผูกด้ายฝ้ายรอบข้อมือคุณ"),{n:"npc",who:"พ่อของใบบัว",t:"…ฝึกต่อนะ ลูกผมสอนเก่ง"}]),
    C("รดน้ำแล้วขอบคุณพ่อที่สร้างค่ายที่บัวโตมา",4,[{n:"npc",who:"พ่อของใบบัว",t:"…ค่ายผมเล็ก แต่ลูกผมใหญ่กว่าค่าย"},N("พ่อผูกด้ายฝ้ายรอบข้อมือคุณ ปมเดียวกับที่ผูกให้ลูกสาวทุกปี")])]},
   B("happy","ด้ายเส้นนั้นห้ามตัดเน้อเจ้า ปล่อยให้ขาดเอง ถึงจะได้พร")]]],
 anniv:[
  [13,"camp",G=>[N("สามเดือนพอดี ใบบัวยื่นถุงผ้าใบเล็กให้ ข้างในเป็นผ้าเช็ดหน้าปักลายดอกบัวตูมหนึ่งดอก"),
   B("flustered","ดอกตูมเจ้า …สามเดือนยังเป็นดอกตูมอยู่ หนูจะปักให้ทุกสามเดือน ดอกจะค่อย ๆ บาน"),
   B("happy","ผืนนี้หนูปักเร็วมากเจ้า สองคืนเสร็จ เพราะบ่กลัวมันเสร็จแล้ว")]],
  [26,"kitchen",G=>[N("ครึ่งปี ใบบัวทำข้าวซอยสูตรป้าร้านลับเลี้ยงทั้งค่าย ตำน้ำพริกแกงเองสามชั่วโมง"),
   B("happy","ป้าเจ้าของสูตรวิดีโอคอลมาชิมผ่านจอเจ้า ป้าบอกว่าเหมือนเก้าสิบเปอร์เซ็นต์"),
   {n:"nar",t:"ข้าวซอยรสเป็นยังไง?",choice:[
    C("\"อีกสิบเปอร์เซ็นต์คือรสของบัวเอง\"",4,[B("flustered","…ผู้จัดการพูดเก่งขึ้นทุกวันเจ้า หนูต้องระวังแล้ว")]),
    C("กินจนหมดชาม แล้วขอเติมอีกชาม",3,[B("happy","เติมได้เจ้า! หนูทำไว้หม้อใหญ่ เผื่อทั้งค่ายกับผู้จัดการสองชาม")])]}]],
  [52,"river",G=>[N("ครบหนึ่งปี ใบบัวพาคุณไปท่าน้ำปิงหลังค่าย ที่เดียวกับวันที่เธอยืมแพลุงข้างค่ายมาถ่อ"),
   N("เธอยื่นผ้าเช็ดหน้าผืนที่สี่ให้ ลายดอกบัวบานเต็มดอก"),
   B("happy","สามเดือน หกเดือน เก้าเดือน หนึ่งปี …บานแล้วเจ้า"),
   B("flustered","ปีหน้าหนูจะเริ่มปักดอกใหม่ ดอกบัวบานแล้วก็มีฝักบัว ฝักบัวมีเมล็ด …หนูหมายถึงลายผ้าเฉย ๆ เจ้า!"),
   {n:"nar",t:"จะพูดว่าอะไร?",choice:[C("\"ลายผ้าเฉย ๆ ก็ได้ เก็บไว้ทุกผืน\"",4,[B("happy","…ทุกผืนเน้อเจ้า สัญญาแล้ว")]),C("\"ปีหน้าไปปล่อยโคมที่บ้านเธอ\"",4,[B("flustered","…ยี่เป็งปีหน้าที่บ้าน พ่อจะเตรียมโคมสองใบเจ้า")])]}]]],
 cards:{
  rgd_bb_n:{r:"N",t:"ขอบคุณแทนขอโทษ",hint:"อ่านบทแรกของใบบัว",bg:"camp",need:G=>!!G.seen.rgd_baibua_ms_0,steps:[N("ป้ายกระดาษเล็ก ๆ แปะไว้ที่กระสอบทรายของใบบัว ลายมือกะทิ: 'ขอโทษ = 0 ครั้ง / ขอบคุณ = ไม่จำกัด'"),B("flustered","กะทิเขียนเจ้า …หนูบ่กล้าแกะออก"),B("happy","วันนี้ขอบคุณไปยี่สิบสามครั้งเจ้า ขอโทษหนึ่งครั้ง …ครั้งนั้นหนูเหยียบเท้าป้าแดงจริง ๆ")]},
  rgd_bb_r1:{r:"R",t:"ค่ายบัวท่าเสา",hint:"กลับไปค่ายเล็กของพ่อใบบัว",bg:"camp_buatasao",need:G=>!!G.seen.rgd_baibua_ms_1,steps:[N("ป้ายไม้ 'ค่ายบัวท่าเสา' ทาสีชมพูใหม่ เวทีเชือกตึงทั้งสี่ด้าน เด็กเจ็ดคนเข้าแถวรอเสาร์แรกของเดือน"),B("happy","จากสามคนเป็นเจ็ดคนแล้วเจ้า …คนเล็กสุดเตะซ้ายได้แล้ว")]},
  rgd_bb_r2:{r:"R",t:"ปกที่ไม่หลบตา",hint:"ใบบัวถ่ายปกนิตยสารมวย",bg:"tvstudio",need:G=>!!G.seen.rgd_baibua_ms_3,steps:[N("นิตยสารมวยวางเรียงที่แผงหน้าตลาด ปกเป็นใบบัวในชุดชมพู ไม่ได้ยิ้มกว้าง แต่ไม่หลบตาใครเลย"),B("flustered","…ผ่านแผงนี้ทีไร หนูก้มหน้าทุกที แต่คนในปกบ่ก้มแล้วเจ้า")]},
  rgd_bb_sr:{r:"SR",t:"สองสายท่าเสา",hint:"ใบบัวกับกะทิที่ศาลครูท่าเสา",bg:"tasao_shrine",need:G=>!!G.seen.rgd_baibua_ms_5,steps:[N("รูปสองใบวางคู่กันบนหิ้งในห้องใบบัว ใบเก่าขาวดำ ชายหนุ่มสองคนกอดคอกัน ใบใหม่สี สาวสองคนกอดคอกันท่าเดิม"),K("happy","ห้าสิบปีต่อมา ท่าเดิมเป๊ะเลยค่ะ!"),B("happy","…รอบนี้หนูบ่หลบกล้องเจ้า")]},
  rgd_bb_ssr:{r:"SSR",t:"บัวพ้นน้ำ",hint:"บทสุดท้ายของใบบัว",bg:"night_north",need:G=>!!G.seen.rgd_baibua_ms_6,steps:[N("ผ้าตีนจกผืนเต็ม ลายดอกบัวพ้นน้ำ มีเข็มเบี้ยวหนึ่งเข็มอยู่ตรงกลาง ผูกอยู่ที่ข้อมือข้างผืนเล็กผืนแรก"),B("happy","บัวพ้นน้ำแล้วบานเจ้า บ่ต้องขอโทษใครที่บาน"),B("flustered","…ขอบคุณที่รอให้มันบานเน้อเจ้า")]}}});}

/* v1.91.235 (Man): ทับทิม — the loud one who can't stand silence or eating alone. Her arc: why the table matters
   (the year her father stopped eating with her after she chose kicks over his punches), her two big brothers, sitting in silence,
   Ploy and the Korat line, her little brother's law degree, her father's phin, and a mo lam stage at Phimai.
   Isan speech (ข้อย · เด้อ · บ่ · อีหลี · คัก · ม่วน). */
{const c="tabtim",T=rgdS(c),N=rgdN,C=(t,n,then)=>rgdC(c,t,n,then),P=(f,t)=>({n:"ploy",f,l:"casual",t}),D=t=>({n:"npc",who:"พ่อทับทิม",t});
rgdRegister(c,{
 chats:[
  {id:"ttd_alone",x:[
   ["พี่ผู้จัดการกินข้าวยัง! ข้อยบ่อยากกินคนเดียวเด้อ",[["กำลังจะไปกิน มาด้วยกันสิ",2,"ไปเลย! ข้อยถือจานรออยู่หน้าห้องแล้ว ฮ่า ๆ"],["กินไปแล้ว",0,"…โอ๊ย ข้อยช้าไปอีกแล้ว"],["ทำไมไม่ชอบกินคนเดียวล่ะ",1,"…ไว้เล่าวันหลังเด้อ วันนี้กินก่อน"]]],
   ["ที่บ้านโคราช กินข้าวต้องล้อมวง สิบคนขึ้นไปเด้อ ใครบ่มาโดนแม่ตามถึงห้องนอน",[["อบอุ่นดีนะ",2,"คักอีหลี! เสียงดังจนหมาบ้านข้าง ๆ เห่า"],["ที่ค่ายก็โต๊ะยาวเหมือนกัน",2,"ใช่! ข้อยถึงมักค่ายนี้ตั้งแต่มื้อแรก"],["วุ่นวายนะ",0,"วุ่นวายแต่ม่วนเด้อ!"]]],
   ["ถ้าวันไหนข้อยกินคนเดียว พี่ทักมาแหน่เด้อ แค่นั้นกะพอ",[["จะทักทุกครั้ง",2,"…สัญญาแล้วเด้อ! ข้อยแคปไว้แล้ว"],["วิดีโอคอลกินด้วยกันก็ได้",2,"โอ๊ย ไอเดียดีคัก! ตั้งมือถือพิงแก้วน้ำเลย"],["โตแล้วกินคนเดียวได้",0,"…ได้ แต่บ่มัก"]]]]},
  {id:"ttd_bros",x:[
   ["พี่เพชรส่งคลิปไฟต์มาให้ดู ชนะน็อกยกแรก ส่งมาอวดเด้อ",[["พี่ชายเก่งนะ",1,"เก่ง! หมัดหนักเหมือนพ่อ ข้อยยอมรับ"],["ตอบไปว่าอะไร",2,"ข้อยส่งคลิปตัวเองเตะก้านคอน็อกกลับไป ฮ่า ๆ ยังบ่อ่านเลยเด้อ"],["แข่งกันตลอดเลยนะ",1,"ตั้งแต่เกิดเด้อ!"]]],
   ["พี่นิลยังบอกว่ามวยผู้หญิงคือเตะสวย ๆ ให้คนถ่ายรูป",[["เขายังไม่เคยโดนเตะเธอเต็ม ๆ",2,"ฮ่า ๆ! เดี๋ยวสิได้โดนเด้อ!"],["อย่าไปใส่ใจ",1,"ข้อยใส่ใจ! ใส่ใจคักเลย!"],["พี่ชายพูดแรงนะ",1,"แรงแต่ปากเด้อ ใจบ่ได้แรงขนาดนั้น"]]],
   ["ตอนเด็ก พี่สองคนให้ข้อยเป็นกระสอบทรายมีชีวิต ข้อยเลยหัดหลบก่อนหัดต่อย",[["นั่นแหละที่ทำให้เธอเก่ง",2,"…ข้อยบ่เคยคิดแบบนั้นเด้อ เขาสอนข้อยโดยบ่ตั้งใจ"],["น่าสงสารจัง",0,"บ่ต้องสงสาร! ข้อยเตะคืนตอนสิบสองแล้ว"],["พ่อแม่ไม่ห้ามเหรอ",1,"แม่ไล่ตีทั้งสองคนด้วยไม้ตียุง ฮ่า ๆ"]]]]},
  {id:"ttd_quiet",x:[
   ["ค่ายเงียบคักวันนี้ ทุกคนไปไหนหมด ข้อยหนาวใจเด้อ",[["ไปตลาดกัน เดี๋ยวก็กลับ",1,"…ข้อยเปิดหมอลำรอแล้ว"],["มาคุยกันก่อน",2,"เย้! คุยยาว ๆ เด้อ อย่าเพิ่งวาง"],["เงียบก็ดีนะ",0,"บ่ดีเด้อ!"]]],
   ["ทำไมข้อยกลัวความเงียบ …ข้อยบ่รู้เด้อ รู้แค่ว่ามันเหมือนตอนพ่อบ่เว้านำ",[["พ่อเคยเงียบใส่เหรอ",2,"…ปีหนึ่งเต็ม ๆ ตอนข้อยสิบสอง ไว้เล่าตอนข้อยพร้อมเด้อ"],["ความเงียบไม่ได้แปลว่าโกรธเสมอ",2,"ข้อยรู้… แต่ตัวข้อยยังบ่เชื่อเด้อ"],["เปิดเพลงไว้สิ",0,"เปิดอยู่แล้ว! เสียงดังสุดแล้วเด้อ"]]],
   ["ถ้าวันไหนพี่เงียบใส่ข้อย บอกเหตุผลก่อนเงียบเด้อ ข้อยขอแค่นั้น",[["สัญญา จะบอกทุกครั้ง",2,"…ขอบใจเด้อพี่ ข้อยจำไว้ในใจแล้ว"],["จะไม่เงียบใส่เลย",1,"บ่จริงหรอก แต่ข้อยมักที่ได้ยิน"],["ได้",0,"…ได้"]]]]},
  {id:"ttd_ploy",x:[
   ["พลอยเป็นโคราชเหมือนข้อยเด้อ แต่เงียบคักเลย ข้อยเว้าสิบประโยค พลอยตอบคำเดียว",[["เติมกันพอดี",2,"ใช่! ข้อยเว้าแทน พลอยคิดแทน"],["พลอยรำคาญไหม",1,"พลอยบอกว่าบ่รำคาญ …ด้วยสีหน้ารำคาญ ฮ่า ๆ"],["คุยกันรู้เรื่องเหรอ",1,"รู้เรื่องด้วยเข่าเด้อ ซ้อมเข่าด้วยกันทุกเช้า"]]],
   ["วันนี้พลอยหัวเราะเพราะข้อยเล่นมุกเรื่องลูกชิ้นยืนกิน ข้อยภูมิใจมาก",[["พลอยหัวเราะยากนะ",2,"ใช่! ข้อยจดวันที่ไว้แล้วเด้อ"],["มุกอะไรเหรอ",1,"บอกบ่ได้ มุกโคราช คนอื่นบ่เข้าใจ"],["เก่งมาก",1,"ฮ่า ๆ ขอบใจเด้อ"]]],
   ["พลอยเล่าเรื่องเข่าให้ฟังแล้ว ข้อยร้องไห้แทนพลอยเลย",[["เธอใจดีมาก",2,"…ข้อยร้องง่ายเด้อ แต่ร้องเพราะเจ็บแทนจริง ๆ"],["พลอยว่าไง",1,"พลอยยื่นทิชชู่ให้ แล้วบอกว่า 'คนเล่าบ่ร้อง คนฟังร้อง' ฮ่า ๆ"],["ร้องง่ายจัง",0,"…ใช่ ร้องง่าย"]]]]},
  {id:"ttd_law",x:[
   ["น้องชายสอบกลางภาคนิติฯ ได้ที่สามของรุ่นเด้อ!",[["ภูมิใจแทนเลย",2,"ข้อยร้องไห้แล้ว! ร้องอยู่หน้ากระสอบทราย"],["เพราะพี่สาวส่งเรียน",2,"…บ่ใช่ เพราะเขาขยันเอง ข้อยแค่จ่ายค่าเทอม"],["ที่สามเองเหรอ",0,"ที่สามจากสามร้อยเด้อ!"]]],
   ["เขาบอกว่าอยากลาออกไปทำงานหาเงินคืนข้อย ข้อยโกรธคักเลย",[["เขาแค่อยากตอบแทนนะ",2,"…ข้อยรู้ แต่ข้อยบ่ได้ส่งเรียนเพื่อเงินคืนเด้อ"],["บอกเขาตรง ๆ",1,"ข้อยตะโกนใส่โทรศัพท์ไปแล้ว ฮ่า ๆ"],["ให้เขาตัดสินใจเอง",1,"…ถ้าเขาเลือกเพราะอยาก ข้อยยอม ถ้าเลือกเพราะผิด ข้อยบ่ยอม"]]],
   ["น้องบอกว่าเรียนนิติฯ เพราะอยากเขียนสัญญาที่บ่เอาเปรียบนักมวย เหมือนที่ข้อยเกือบโดน",[["น้องเธอเก่งมาก",2,"…ข้อยเพิ่งรู้วันนี้เด้อ ร้องไห้อีกรอบแล้ว"],["ค่ายเราจ้างเขาในอนาคตได้",2,"เอ้า! จริงบ่! ข้อยสิบอกน้องเดี๋ยวนี้เลย!"],["อาชีพที่ดี",1,"ดีคัก!"]]]]},
  {id:"ttd_phin",x:[
   ["พิณของพ่อสายขาดมาสามปีแล้ว ข้อยยังพกมาด้วย ทั้งที่ดีดบ่เป็น",[["ทำไมไม่ซ่อมล่ะ",1,"…ข้อยอยากให้พ่อซ่อมเอง แต่บ่กล้าขอ"],["พิณมีความหมายกับเธอนะ",2,"พ่อดีดเพลงนี้ตอนข้อยเกิดเด้อ แม่เล่า"],["ซื้อใหม่สิ",0,"บ่! อันนี้อันเดียว"]]],
   ["พ่อเคยสอนว่ามวยดีต้องมีจังหวะเหมือนพิณ ข้อยเลยเตะเป็นจังหวะลำเพลิน",[["ฟังแล้วอยากดู",2,"มาเบิ่งเด้อ! เตะให้ฟังเป็นเพลงเลย"],["พ่อสอนดีนะ",1,"สอนดีตอนยังเว้านำกันเด้อ"],["ลำเพลินคืออะไร",1,"จังหวะหมอลำช้า ๆ ม่วน ๆ เด้อ"]]],
   ["ถ้าวันหนึ่งพ่อซ่อมพิณให้ ข้อยคงร้องไห้หนักกว่าตอนได้ถ้วย",[["วันนั้นจะไปอยู่ด้วย",2,"…สัญญาเด้อ พี่ต้องถือทิชชู่ให้ข้อย"],["อาจเร็ว ๆ นี้ก็ได้",1,"…อย่าให้ข้อยหวังเด้อพี่"],["ร้องบ่อยจัง",0,"ใช่! ข้อยร้องบ่อย!"]]]]},
  {id:"ttd_molam",x:[
   ["พี่ฟังหมอลำบ่! ข้อยส่งเพลงไปสิบเพลง ฟังให้หมดเด้อ",[["ฟังหมดแล้ว ชอบเพลงที่สาม",2,"เพลงที่สามข้อยมักที่สุด! ใจตรงกันเด้อ"],["ยาวมาก",0,"ฟังให้หมดเด้อ!"],["ฟังระหว่างขับรถ",1,"ดีคัก! ร้องตามด้วยเด้อ"]]],
   ["ตอนเด็กข้อยอยากเป็นหางเครื่องหมอลำ ก่อนอยากเป็นนักมวยอีก",[["ทำไมเปลี่ยนใจ",1,"เพราะขายาวเตะได้ไกลกว่าเต้น ฮ่า ๆ"],["ยังเป็นได้นะ ในใจ",2,"…ใช่! ข้อยเต้นอยู่คนเดียวทุกคืนเด้อ"],["นึกภาพออกเลย",1,"สวยด้วยเด้อ ข้อยรับรอง"]]],
   ["ถ้าค่ายเรามีงานเลี้ยง ข้อยขอเปิดหมอลำซิ่งได้บ่",[["ได้ เปิดดัง ๆ เลย",2,"เย้! ข้อยสิจ้างหมอลำมาเองด้วย ล้อเล่นเด้อ… หรือบ่ล้อ"],["ขอเป็นเพลงเบา ๆ",1,"หมอลำบ่มีเพลงเบาเด้อพี่"],["ครูแดงต้องบ่น",0,"ครูแดงเต้นเก่งกว่าใคร ข้อยเห็นแล้ว!"]]]]},
  {id:"ttd_somtam",x:[
   ["ส้มตำพริกสิบเม็ด พี่กินได้กี่เม็ด",[["สองเม็ดพอ",1,"อ่อนคัก! ข้อยสิทำให้สามเม็ด"],["สิบเม็ดเหมือนเธอ",2,"เอ้า! ใจถึง! แต่อย่าร้องเด้อ"],["ไม่กินเผ็ด",0,"…ข้อยสิทำตำไทยให้ หวาน ๆ"]]],
   ["ป้าแดงห้ามข้อยตำในครัวแล้ว บอกว่าพริกฟุ้งจนทุกคนไอ",[["ตำข้างนอกก็ได้",2,"ข้อยย้ายครกไปหน้าค่ายแล้ว คนเดินผ่านแวะซื้อด้วยเด้อ!"],["ลดพริกหน่อย",1,"บ่ลด! ลดได้แต่ใจ"],["ป้าแดงพูดถูก",0,"…ใช่ ไอทั้งค่าย"]]],
   ["วันนี้ฟ้ากินพริกสิบเม็ดตามข้อย แล้วร้องไห้ทั้งเย็นเด้อ ฮ่า ๆ",[["ฟ้าต้องไม่ยอมแพ้แน่",2,"ฟ้าบอกว่าพรุ่งนี้สิบเอ็ดเม็ด! ข้อยมักฟ้า"],["แกล้งฟ้าอีกแล้ว",1,"บ่ได้แกล้ง! ฟ้าท้าเอง"],["น่าสงสารฟ้า",1,"ข้อยให้นมเย็นไปแล้วเด้อ"]]]]},
  {id:"ttd_cry",x:[
   ["วันนี้ข้อยร้องไห้สามรอบ ดูคลิปหมาเจ้าของกลับบ้าน รอบหนึ่ง ซ้อมเสร็จ รอบหนึ่ง แล้วก็รอบนี้",[["รอบนี้ร้องเพราะอะไร",2,"…เพราะพี่ทักมาตอนข้อยอยู่คนเดียวพอดี"],["ร้องเยอะจัง",0,"ร้องแล้วโล่งเด้อ"],["ส่งคลิปหมามาด้วย",1,"ส่งแล้ว! อย่าร้องตามเด้อ"]]],
   ["พี่ชายสองคนบอกว่าร้องไห้คืออ่อนแอ ข้อยเลยร้องในห้องน้ำมาตลอด",[["ร้องที่ไหนก็ได้ ไม่อ่อนแอ",2,"…ข้อยสิร้องข้างนอกแล้วเด้อ ต่อหน้าพี่ด้วย"],["พี่ชายเธอคิดผิด",1,"ข้อยรู้! แต่เขาบ่ยอมรับ"],["ห้องน้ำก็เป็นส่วนตัวดี",0,"…มันหนาวเด้อ"]]],
   ["คนที่ร้องไห้ง่าย คือคนที่รู้สึกเยอะ ครูประถมข้อยเคยบอก",[["ครูพูดถูก",2,"…ข้อยเพิ่งเชื่อครูวันนี้"],["รู้สึกเยอะก็ดีนะ",2,"ดีตอนดีใจ เหนื่อยตอนเสียใจเด้อ"],["จำได้ด้วยเหรอ",1,"จำทุกคำที่ทำให้ข้อยรู้สึกดีเด้อ"]]]]},
  {id:"ttd_silk",x:[
   ["แม่ทอผ้าไหมมัดหมี่ผืนใหม่ ลายนาคเกี้ยว ทอมาสี่เดือนแล้ว",[["สวยแน่ ๆ",1,"แม่ส่งรูปมาเด้อ สวยคัก!"],["แม่ทอให้ใคร",2,"…แม่บ่บอก แต่ถามไซส์ตัวพี่ผู้จัดการมาเด้อ"],["สี่เดือนนานจัง",1,"ผ้าไหมดีต้องนานเด้อ"]]],
   ["ไลฟ์ขายผ้าแม่ครั้งก่อน คนถามถึงนายแบบมากกว่าผ้าอีก",[["ครั้งหน้าเธอใส่โชว์เอง",2,"…ข้อยใส่แล้วคนบ่ถาม ฮ่า ๆ ล้อเล่น ใส่ก็ได้"],["ค่าตัวนายแบบแพงนะ",1,"จ่ายเป็นส้มตำได้บ่"],["ไม่ไลฟ์แล้ว",0,"…แม่สิเสียใจเด้อ"]]],
   ["แม่บอกว่าผ้าไหมผืนแรกที่แม่ทอ ทอให้พ่อ ก่อนแต่งงาน",[["แม่โรแมนติกนะ",2,"…แม่บอกว่าตอนนั้นพ่อยังบ่รู้ด้วยว่าผ้าคือคำสารภาพ"],["พ่อยังเก็บอยู่ไหม",1,"พ่อใส่ทุกงานบุญเด้อ เก่าจนบางแล้ว"],["ทอนานไหม",0,"หกเดือน!"]]]]},
  {id:"ttd_kicks",x:[
   ["บ้านข้อยเป็นค่ายหมัดหนัก แต่ข้อยเตะ พ่อเลยตั้งชื่อเล่นค่ายให้ข้อยว่า 'ลูกหลง'",[["ฟังแล้วเจ็บนะ",2,"…เจ็บเด้อ ข้อยบ่เคยบอกใคร"],["ตอนนี้พ่อยังเรียกไหม",1,"บ่เรียกแล้ว ตั้งแต่ข้อยได้ถ้วย"],["ตลกดี",0,"…บ่ตลกเด้อ"]]],
   ["ตอนสิบสอง ข้อยเลือกเตะเพราะขายาว พ่อบ่เว้านำข้อยไปปีหนึ่ง",[["ทั้งปีเลยเหรอ",2,"…ทั้งปี พ่อกินข้าวก่อนข้อยกลับจากซ้อมทุกวัน ข้อยเลยกินคนเดียวมาตลอด"],["พ่อใจแข็งนะ",1,"พ่อใจแข็งกับลูก แต่ใจอ่อนกับไก่ชนเด้อ"],["แล้วเปลี่ยนเมื่อไหร่",1,"…วันที่พ่อมายืนท้ายเวทีที่พิมาย"]]],
   ["ตอนนี้ข้อยรู้แล้ว ทำไมข้อยบ่มักกินข้าวคนเดียว",[["เพราะปีนั้นใช่ไหม",2,"…ใช่ พี่เดาถูก พี่ฟังข้อยเสมอเด้อ"],["ต่อไปไม่ต้องกินคนเดียวแล้ว",2,"…สัญญาเด้อ! ข้อยสิจำ"],["ผ่านมาแล้ว",0,"…ยังบ่ผ่านเด้อ"]]]]},
  {id:"ttd_rice",x:[
   ["ฝนตกที่โคราช แม่ส่งรูปนาเขียวมา ข้อยคิดฮอดบ้านคัก",[["ไปเยี่ยมบ้านกันไหม",2,"ไป! ข้อยสิพาไปดำนาเด้อ ขาเปียกถึงเข่า"],["รูปสวยมาก",1,"ทุ่งนาบ้านข้อยสวยสุดในโลกเด้อ"],["ที่นี่ก็ฝนตก",1,"แต่บ่มีนาเด้อ"]]],
   ["ตอนเด็ก ข้อยวิ่งบนคันนาเพื่อซ้อมทรงตัว ตกนาไปร้อยครั้ง",[["นั่นแหละทำให้เตะสูงได้",2,"…ใช่! พี่เข้าใจมวยข้อยเด้อ"],["ตกนาเปียกหมดเลย",1,"เปียก ๆ แล้วแม่ไล่ตี ฮ่า ๆ"],["ตลกมาก",1,"ฮ่า ๆ ใช่!"]]],
   ["ถ้าวันหนึ่งข้อยเลิกชก ข้อยอยากกลับไปทำนากับแม่ แต่มีค่ายเล็ก ๆ ข้างนา",[["ฟังดูดีมาก",2,"…พี่สิไปเยี่ยมบ่"],["อีกนานกว่าจะเลิก",1,"นานคักเด้อ ข้อยยังเตะไหว"],["ทำนาเหนื่อยนะ",0,"เหนื่อยแต่อิ่มเด้อ"]]]]},
  /* when she is yours */
  {id:"ttd_l1",need:G=>rgdL(G,c),x:[
   ["ข้อยบอกแม่แล้วเด้อว่ามีแฟน! แม่ถามว่ากินเผ็ดได้บ่ เป็นคำถามแรก",[["บอกแม่ว่าได้สามเม็ด",1,"แม่บอกว่าซ้อมเพิ่มเด้อ ฮ่า ๆ"],["บอกแม่ว่ากินปลาร้าได้",2,"…แม่บอกว่าผ่านข้อแรกเด้อ ข้อสองค่อยมาสอบที่บ้าน"],["แม่ไม่ถามอย่างอื่นเหรอ",1,"ถามข้อสองว่ากินข้าวเหนียวเป็นบ่"]]],
   ["ข้อยซ้อมพูดคำว่ามักหน้ากระจกสามอาทิตย์ก่อนพูดกับพี่จริง ๆ เด้อ",[["ฟังแล้วอยากได้ยินอีก",2,"…มัก …พอแล้ว! หน้าร้อน!"],["กระจกได้ยินก่อนฉันอีก",1,"กระจกบ่ตอบเด้อ พี่ตอบ"],["สามอาทิตย์เลยเหรอ",1,"สามอาทิตย์ห้าวัน!"]]],
   ["ตอนนี้ข้อยบ่ได้กินข้าวคนเดียวมาสามสิบวันแล้วเด้อ นับไว้",[["วันที่สามสิบเอ็ดก็ไม่ต้อง",2,"…พี่พูดแบบนี้ข้อยร้องอีกแล้ว"],["นับเก่งเหมือนรินเลย",1,"รินสอนเด้อ ฮ่า ๆ"],["ดีแล้ว",0,"ดีคัก!"]]]]},
  {id:"ttd_l2",need:G=>rgdL(G,c),x:[
   ["วันนี้มีแฟนคลับมาขอจับมือข้อย ข้อยบอกว่ามือข้างซ้ายจองแล้ว",[["จองโดยใครเหรอ",2,"…ถามทำไม รู้อยู่แล้วเด้อ"],["ให้จับข้างขวาไปสิ",1,"ข้างขวาไว้เตะเด้อ ฮ่า ๆ"],["แฟนคลับเยอะนะ",1,"เยอะคัก ครึ่งหนึ่งเป็นป้าตลาดโคราช ฮ่า ๆ"]]],
   ["ถ้าพี่เงียบไปนาน ๆ ข้อยยังใจหายอยู่เด้อ แม้จะรู้ว่าพี่ยุ่ง",[["จะส่งสติกเกอร์แมวส้มทุกชั่วโมง",2,"…ข้อยสิเก็บทุกอันเด้อ"],["ขอโทษนะ ช่วงนี้ยุ่ง",1,"บ่ต้องขอโทษ แค่บอกก่อนเงียบตามสัญญาเด้อ"],["ไม่ต้องกังวล",0,"…กังวลเด้อ"]]],
   ["คืนนี้ข้อยเงียบได้สิบนาทีโดยบ่เปิดเพลงเด้อ เพราะนั่งข้างพี่",[["เงียบแบบนี้ก็ดีนะ",2,"…ดีแปลก ๆ ข้อยเพิ่งได้ยินเสียงจิ้งหรีดในค่ายนี้ครั้งแรก"],["สิบนาทีเชียว",1,"ใช่! สถิติใหม่!"],["ทำไมไม่เปิด",0,"…บ่ต้องเปิดแล้ว"]]]]},
  {id:"ttd_l3",need:G=>rgdL(G,c),x:[
   ["พี่เพชรกับพี่นิลรู้แล้วว่าข้อยมีแฟน สองคนส่งข้อความมาขู่พี่ ข้อยลบให้แล้วเด้อ",[["ขู่ว่าอะไร",1,"…ถ้าทำน้องร้องไห้ จะมาเชียงใหม่ ข้อยบอกว่าข้อยร้องทุกวันอยู่แล้ว ฮ่า ๆ"],["ไม่ต้องลบก็ได้",2,"…พี่ใจกล้าคัก งั้นข้อยส่งต่อให้นะ"],["พี่ชายห่วงเธอนะ",2,"…ห่วงแบบโคราชเด้อ ห่วงด้วยหมัด"]]],
   ["พี่นิลขอเบอร์พี่ด้วย บอกว่าอยากคุยเรื่องมวยผู้หญิงค่ายเรา",[["ให้ไปเลย",2,"…พี่นิลขอโทษเรื่องที่ว่ามวยผู้หญิงด้วยเด้อ ผ่านข้อยมาอีกที"],["คุยเรื่องอะไรเหรอ",1,"เขาอยากส่งน้องสาวลูกพี่ลูกน้องมาซ้อม!"],["กลัวโดนต่อย",0,"…เขาบ่ต่อยแฟนน้องหรอก มั้ง"]]],
   ["ครอบครัวข้อยเสียงดังคัก พี่จะทนไหวบ่",[["ชอบเสียงดังแบบนี้",2,"…ดีแล้ว เพราะพี่สิได้ยินทั้งชีวิตเด้อ"],["ซื้อที่อุดหูไว้",1,"ฮ่า ๆ บ่ได้ผลเด้อ แม่เสียงดังกว่าที่อุดหู"],["ไหวมั้ง",0,"มั้งบ่ได้!"]]]]},
  {id:"ttd_l4",need:G=>rgdL(G,c),x:[
   ["ข้อยแต่งเพลงหมอลำให้พี่เด้อ ยังบ่จบ แต่งได้ท่อนเดียว",[["ร้องท่อนนั้นให้ฟังหน่อย",2,"…ส่งเสียงไปแล้ว อย่าเปิดต่อหน้าคนอื่นเด้อ!"],["ท่อนเดียวก็ดีแล้ว",1,"ท่อนเดียวแต่แก้มาสามสิบรอบเด้อ"],["แต่งเพลงเป็นด้วย",1,"เป็นนิดหน่อย พ่อสอน"]]],
   ["ท่อนนั้นเว้าว่า 'แมวส้มบ่เหงาแล้ว เพราะมีคนนั่งกินข้าวนำ' …ห้ามหัวเราะเด้อ",[["ไม่หัวเราะ",2,"…ข้อยร้องไห้ตอนแต่งเด้อ"],["แมวส้มน่ารัก",1,"ฮ่า ๆ แมวส้มคือข้อย!"],["สั้นไปไหม",0,"เดี๋ยวสิแต่งต่อเด้อ!"]]],
   ["วันหนึ่งข้อยอยากร้องเพลงนี้บนเวทีหมอลำจริง ๆ ต่อหน้าพี่",[["จะไปยืนหน้าเวที",2,"…แถวแรกเด้อ! ข้อยสิมองหาพี่"],["ร้องที่ค่ายก่อน",1,"ร้องที่ค่ายครูแดงต้องเต้นแน่!"],["อายไหม",1,"อาย! แต่สิร้อง!"]]]]},
  {id:"ttd_l5",need:G=>rgdL(G,c),x:[
   ["พ่อถามว่าพี่ชกมวยเป็นบ่ ข้อยบอกว่าบ่เป็น พ่อเงียบไปนานเลยเด้อ",[["แล้วพ่อว่าไง",1,"พ่อบอกว่า 'บ่เป็นไร คนบ่ชกจะได้ไม่ต่อยลูกข้อย' ฮ่า ๆ"],["เรียนชกมวยกับพ่อก็ได้",2,"…พ่อสิดีใจคักเด้อ พ่ออยากมีลูกศิษย์หมัดหนักอีกคน"],["ไม่จำเป็นต้องชกเป็น",0,"พ่อบ่คิดแบบนั้นเด้อ"]]],
   ["แม่ทอผ้าไหมผืนนั้นเสร็จแล้ว ลายนาคเกี้ยว ไซส์พี่พอดีเลย",[["แม่ทอให้ฉันเหรอ",2,"…แม่บอกว่าผืนแรกทอให้พ่อ ผืนนี้ทอให้ลูกเขย อุ๊ย ข้อยพูดเกินไปแล้ว!"],["สวยมาก ขอบคุณแม่ด้วย",2,"แม่ฝากบอกว่าใส่ไปงานบุญเด้อ!"],["ใส่ร้อนไหม",0,"ผ้าไหมเย็นเด้อ!"]]],
   ["ข้อยพูดเกินไป ลืมไปเด้อ! …หรือบ่ต้องลืมกะได้",[["ไม่ต้องลืม",2,"…บ่ลืมเด้อ ข้อยกะบ่ลืม"],["ลืมแล้ว",0,"…ลืมจริงเหรอ"],["จำไว้ทุกคำ",2,"โอ๊ย หน้าร้อนคัก!"]]]]},
  {id:"ttd_l6",need:G=>rgdL(G,c),x:[
   ["ตั้งแต่มีพี่ ข้อยร้องไห้น้อยลงนะ แต่หัวเราะเยอะขึ้นสองเท่าเด้อ",[["หัวเราะเยอะก็ดีแล้ว",2,"…พี่หัวเราะตามข้อยทุกครั้งเด้อ ข้อยเห็น"],["นับไว้ด้วยเหรอ",1,"รินนับให้! ฮ่า ๆ"],["ร้องก็ได้นะ",2,"รู้แล้ว! เพราะรู้ว่าร้องได้ เลยร้องน้อยลง"]]],
   ["วันนี้ข้อยกินข้าวคนเดียวโดยบ่เหงาครั้งแรก เพราะรู้ว่าเย็นนี้สิได้กินกับพี่",[["เย็นนี้กินอะไรกัน",2,"ไก่ย่างกับข้าวเหนียว! ข้อยสั่งไว้แล้วเด้อ"],["โตขึ้นแล้วนะ",1,"…ใช่ ข้อยโตแล้วเด้อ"],["ดีมาก",0,"ดีคัก!"]]],
   ["ข้อยมักพี่เด้อ บ่ได้ซ้อมหน้ากระจกแล้ว พูดได้เลย",[["มักเหมือนกัน",2,"…พี่พูดคำอีสานแล้ว! ข้อยสิร้องอีก!"],["ไม่ต้องซ้อมแล้วจริง ๆ",1,"บ่ต้องแล้ว มันออกมาเอง"],["รู้แล้ว",0,"…ตอบมักคืนแหน่!"]]]]},
  {id:"ttd_vs_ploy",need:G=>{const L=(G.cal||[]).filter(x=>(x.a==="ploy"&&x.b===c)||(x.a===c&&x.b==="ploy"));const x=L[L.length-1];return !!x&&gameWeek(G)-(x.absWeek||0)<=2;},rep:12,x:[
   ["ข้อยกับพลอยชกกันจบแล้ว โคราชเจอโคราชเด้อ พ่อดูไลฟ์แล้วโทรมาสองคน",[["พ่อว่าไง",1,"พ่อบอกว่า 'โคราชสองคนนี้ เตะคนหนึ่ง เข่าคนหนึ่ง ข้อยภูมิใจทั้งสอง' …พ่อยอมพูดคำว่าเตะแล้ว!"],["สนุกไหม",2,"สนุกคัก! พลอยยิ้มตอนยกห้าด้วย!"],["ใครชนะ",0,"บ่สำคัญเด้อ ไปกินส้มตำกันแล้ว"]]],
   ["พลอยบอกว่าเตะของข้อยทำให้เข่าพลอยต้องคิด ข้อยภูมิใจคัก",[["นั่นคือคำชมใหญ่จากพลอย",2,"…ใช่! พลอยชมยากกว่าครูแดงอีก"],["เตะดีจริง",1,"ขอบใจเด้อ"],["เข่าพลอยไม่เป็นไรนะ",1,"บ่เป็นไร พลอยบอกว่าแข็งแรงกว่าเก่าแล้ว"]]],
   ["คืนนี้ข้อยกับพลอยกินลูกชิ้นยืนกินด้วยกัน พลอยหัวเราะมุกข้อยอีกแล้ว",[["มุกเดิมเหรอ",1,"มุกเดิม! พลอยหัวเราะทุกรอบ"],["ดีใจที่สองคนสนิทกัน",2,"…สองสาวโคราช ค่ายเดียว ดีคักเด้อ"],["ลูกชิ้นอร่อยไหม",1,"อร่อย! ซื้อมาฝากพี่แล้ว"]]]]},
  {id:"ttd_moved",need:G=>rgdIn(G,c)&&!!G.region.joined&&G.region.joined[c]!=null&&gameWeek(G)-(+G.region.joined[c]||gameWeek(G))<=6,x:[
   ["มื้อแรกที่ค่ายนี้ ข้อยนั่งระหว่างฟ้ากับกะทิ เสียงดังกว่าบ้านข้อยอีกเด้อ!",[["ยินดีต้อนรับ",2,"…ขอบใจเด้อ ข้อยร้องไห้นิดหนึ่งตอนตักข้าว"],["ฟ้าเสียงดังสุดใช่ไหม",1,"ฟ้ากับข้อยเสมอกัน! ครูแดงต้องเคาะจาน"],["ชินหรือยัง",1,"ชินตั้งแต่คำแรก!"]]],
   ["ห้องข้อยติดห้องพลอย พลอยเคาะผนังบอกให้เบาเสียงหมอลำสามรอบแล้ว",[["เบาหน่อยนะ",1,"…เบาลงสองขีด ยังดังอยู่"],["พลอยจะชินเอง",2,"พลอยบอกว่าเพลงที่สามเพราะดีเด้อ! ฮ่า ๆ"],["ใส่หูฟังสิ",0,"บ่ม่วนเด้อ"]]],
   ["ป้าแดงบอกว่าข้อยกินข้าวเหนียวเยอะกว่านักมวยผู้ชายอีก",[["ข้าวเหนียวคือพลัง",2,"ใช่! พลังโคราช!"],["กินเยอะแต่ไม่อ้วน",1,"เตะเผาหมดเด้อ!"],["ลดหน่อยไหม",0,"บ่ลด!"]]]]}],
 hearts:{
  30:G=>[{...N("สี่ทุ่มกว่า ทับทิมโทรมาจากร้านข้าวต้มริมทางหลังสนามมวย เสียงรอบข้างเงียบผิดปกติ"),bg:"night_isan"},
   T("sad","ข้อยแพ้คะแนนวันนี้เด้อ …ทุกคนกลับค่ายไปแล้ว ข้อยบอกว่าสิตามไป แต่ข้อยนั่งอยู่นี่คนเดียว"),
   T("sad","ข้าวต้มชามนี้เย็นแล้ว ข้อยยังบ่ได้กินเลยสักคำ …กินคนเดียวบ่ลง"),
   {n:"nar",t:"จะทำยังไง?",choice:[
    C("\"รอตรงนั้น จะไปนั่งกินด้วย\"",3,[N("ยี่สิบนาทีต่อมา คุณนั่งลงตรงข้าม สั่งข้าวต้มเพิ่มอีกชาม ทับทิมกินชามที่เย็นแล้วจนหมด"),T("flustered","…ข้าวต้มเย็นชืดแล้ว แต่ข้อยกินหมดเด้อ")]),
    C("วิดีโอคอล ตั้งมือถือพิงแก้วน้ำ แล้วกินมาม่าด้วยกันผ่านจอ",3,[N("ทับทิมหัวเราะทั้งน้ำตาเมื่อเห็นคุณต้มมาม่าในครัวค่ายตอนสี่ทุ่ม"),T("happy","…ตอนนี้บ่ได้กินคนเดียวแล้วเด้อ")])]},
   T("happy","ขอบใจเด้อพี่ …ค่าข้าวต้มข้อยจ่ายเด้อ")],
  85:G=>[{...N("งานเลี้ยงเล็ก ๆ หลังซ้อม ทับทิมเปิดหมอลำเสียงดังเหมือนทุกครั้ง แล้วจู่ ๆ ก็ปิดเพลง ยืนกลางลาน มือถือพิณของพ่อที่ซ่อมแล้ว"),bg:"camp_night"},
   T("flustered","ข้อยแต่งเพลงจบแล้วเด้อ เพลงที่บอกว่าท่อนเดียว …ตอนนี้มีสี่ท่อน"),
   N("ทับทิมดีดพิณสามสาย เสียงยังสั่นนิด ๆ แล้วร้องลำเพลินช้า ๆ ทั้งค่ายเงียบกริบ ไม่มีใครกล้าแม้แต่หายใจดัง"),
   N("ท่อนสุดท้ายเธอร้องว่า 'แมวส้มบ่เหงาแล้ว บ่ใช่เพราะเสียงดัง แต่เพราะเงียบกับคนนี้ได้'"),
   T("sad","…จบแล้วเด้อ ทุกคนเงียบหมดเลย ข้อยกลัวความเงียบแบบนี้"),
   {n:"nar",t:"จะทำยังไง?",choice:[
    C("ปรบมือคนแรก แล้วตะโกนขอเพลงอีกรอบ",4,[N("ทั้งค่ายปรบมือตาม ฟ้าร้องไห้ กะทิตะโกนเรียกเพลงซ้ำ พลอยพยักหน้าช้า ๆ"),T("happy","…ความเงียบเมื่อกี้คือทุกคนตั้งใจฟังใช่บ่ ข้อยเพิ่งเข้าใจเด้อ")]),
    C("เดินไปนั่งข้าง ๆ เงียบ ๆ แล้วจับมือเธอ",4,[N("คุณนั่งลงข้างทับทิมกลางลานโดยไม่พูดอะไร ความเงียบนั้นยาวสิบวินาที แล้วทั้งค่ายเริ่มปรบมือ"),T("flustered","…สิบวินาทีที่ข้อยบ่กลัวเลยเด้อ")])]}]},
 ms:[
  {bg:"kitchen",steps:G=>[N("มื้อเย็นวันหนึ่ง โต๊ะยาวของค่ายเหลือแค่คุณกับทับทิม คนอื่นออกไปดูงานวัด ทับทิมนั่งเงียบผิดปกติ"),
   T("sad","พี่… ข้อยสิเล่าเรื่องที่บอกว่าไว้เล่าวันหลังเด้อ ทำไมข้อยบ่มักกินข้าวคนเดียว"),
   T("sad","ตอนสิบสอง ข้อยเลือกเตะแทนหมัด เพราะขายาว ค่ายพ่อเป็นค่ายหมัดหนัก ลูกสาวพ่อเลือกเตะ …พ่อบ่เว้านำข้อยหนึ่งปีเต็ม"),
   T("sad","พ่อกินข้าวก่อนข้อยกลับจากซ้อมทุกวัน ข้าวของข้อยวางรออยู่ใต้ฝาชี ข้อยกินคนเดียวในครัวสามร้อยหกสิบห้าวัน"),
   {n:"nar",t:"จะพูดว่าอะไร?",choice:[
    C("\"พรุ่งนี้ฉันรอกินด้วยนะ มะรืนด้วย\"",4,[T("flustered","…สัญญาเด้อ ข้อยสิจับผิด"),N("วันรุ่งขึ้น มีกระดาษแผ่นหนึ่งแปะไว้ที่หัวโต๊ะ ลายมือครูแดง: 'กฎข้อ 1 ของโต๊ะนี้: ไม่มีใครกินคนเดียว'"),T("happy","ครูแดงเขียนเองเด้อ! ข้อยถ่ายรูปไว้แล้ว!")]),
    C("ตักข้าวเหนียวใส่จานเธอ แล้วนั่งกินจนเธอกินเสร็จ",4,[N("คุณกินช้าที่สุดเท่าที่ทำได้ ทับทิมกินช้าตาม ทั้งสองคนนั่งอยู่จนแกงเย็นชืด"),T("happy","…ปีนั้นถ้ามีคนนั่งแบบนี้สักวัน ข้อยคงบ่กลัวขนาดนี้เด้อ")])]},
   T("happy",rgdYL(G,c,"ข้อยบ่ได้เล่าเรื่องนี้ให้ใครฟังเลยนอกจากแม่ …พี่เป็นคนที่สองเด้อ","ข้อยบ่ได้เล่าเรื่องนี้ให้ใครฟังเลย …ขอบใจที่ฟังจนจบเด้อ"))]},
  {bg:"camp_phimai",steps:G=>[N("ค่ายหมัดหนักพิมาย พี่เพชรกับพี่นิลยืนรอที่เวทีหลังบ้าน แขนกอดอก"),
   {n:"npc",who:"พี่นิล",t:"ได้ยินว่าค่ายเชียงใหม่เอ็งเก่งนักใช่ไหม ทับทิม ขึ้นมาสักยก ให้พี่ดูว่าเตะสวย ๆ ของเอ็งทำอะไรหมัดพี่ได้"},
   T("pout","…ยกเดียวเด้อ พี่สิได้รู้"),
   N("ยกแรก พี่นิลไล่ต้อนด้วยหมัดหนัก ทับทิมถอยวนตามจังหวะลำเพลิน แล้วเตะก้านคอซ้ายเข้าเต็มจังหวะเดียว พี่นิลเซไปพิงเชือก"),
   {n:"npc",who:"พี่เพชร",t:"…นิล ลงมาเถอะ น้องเอ็งเก่งกว่าเอ็งตั้งแต่สามปีก่อนแล้ว"},
   {n:"nar",t:"พี่นิลยืนนิ่ง แล้วหันมามองคุณ",choice:[
    C("\"เตะของทับทิมเรียนมาจากการหลบหมัดพี่ทั้งสองคนตอนเด็ก\"",4,[{n:"npc",who:"พี่นิล",t:"…จริงเหรอ ทับทิม"},T("flustered","จริงเด้อ! พี่สองคนสอนข้อยหลบโดยบ่ตั้งใจ"),{n:"npc",who:"พี่นิล",t:"…งั้นก็เป็นเตะของบ้านเราด้วยสิ ขอโทษนะน้อง เรื่องเตะสวย ๆ"}]),
    C("ยื่นผ้าเย็นให้พี่นิล",3,[{n:"npc",who:"พี่นิล",t:"…ค่ายนี้มีมารยาทดีนะ ทับทิม"},T("happy","ค่ายข้อยเด้อ!"),{n:"npc",who:"พี่นิล",t:"ปีหน้ามาซ้อมเตะให้พี่บ้าง พี่อยากเตะเป็นตอนสี่สิบ"}])]},
   T("happy","ทั้งชีวิตข้อยรอให้พี่ชายเห็นข้อย …วันนี้เขาเห็นแล้วเด้อ")]},
  {bg:"temple",steps:G=>[N("ตีห้าที่ปราสาทหินพิมาย ทับทิมชวนมาดูพระอาทิตย์ขึ้นตรงช่องประตู ไม่มีนักท่องเที่ยวสักคน"),
   T("flustered","ข้อยสิลองเงียบเด้อ สิบนาที บ่พูด บ่เปิดเพลง …พี่ห้ามพูดก่อน"),
   N("นาทีแรก ทับทิมขยับมือ นาทีที่สาม เธอเคาะเท้าเป็นจังหวะ นาทีที่ห้า เธอนิ่ง มองแสงแรกค่อย ๆ ลอดประตูหิน"),
   N("นาทีที่แปด น้ำตาไหลลงแก้มเธอเงียบ ๆ โดยไม่มีเสียงสะอื้น"),
   {n:"nar",t:"สิบนาทีครบแล้ว",choice:[
    C("ยังไม่พูด ปล่อยให้เธอพูดก่อน",4,[T("sad","…ข้อยคิดถึงพ่อเด้อ ปีที่พ่อบ่เว้านำ ข้อยนึกว่าพ่อเกลียดข้อย แต่ตอนเงียบเมื่อกี้ ข้อยคิดได้ว่าพ่ออาจจะบ่รู้วิธีเว้าเหมือนกัน"),T("happy","ความเงียบบ่ได้แปลว่าเกลียดเสมอ …ข้อยเพิ่งรู้ที่นี่เด้อ")]),
    C("\"เงียบได้สิบนาทีแล้วนะ\"",3,[T("happy","…สิบนาทีที่ข้อยบ่ได้กลัวเลย เพราะมีคนนั่งข้าง ๆ"),T("sad","แต่ข้อยร้องไห้ทำไมก็บ่รู้ …คิดถึงพ่อมั้งเด้อ")])]},
   T("happy","ปราสาทนี้เงียบมาพันปีเด้อ …ข้อยเงียบได้สิบนาที กะถือว่าเก่งแล้ว")]},
  {bg:"camp",steps:G=>[N("พลอยนั่งพันเข่าอยู่มุมลานคนเดียว ทับทิมเดินไปนั่งข้าง ๆ ถือลูกชิ้นมาสองไม้"),
   T("happy","พลอย! มุกใหม่! ทำไมคนโคราชมักกินลูกชิ้นยืนกิน …เพราะนั่งแล้วหมดอารมณ์โคราชเด้อ!"),
   P("pout","…มุกนี้ห่วยที่สุดที่เคยได้ยิน"),N("พลอยพูดจบแล้วหัวเราะออกมา เสียงดังกว่าที่ใครในค่ายเคยได้ยิน"),
   P("sad","ทับทิม …ค่ายโคราชที่ฉันเคยอยู่ ไม่มีใครหัวเราะแบบเธอเลย เราซ้อมจนเงียบ ชนะจนเงียบ เจ็บก็เงียบ"),
   T("sad","…ข้อยเสียงดังเพราะกลัวความเงียบเด้อพลอย บ่ได้เก่งอะไรเลย"),
   {n:"nar",t:"สองสาวโคราชหันมามองคุณ",choice:[
    C("\"สองคนผลัดกันสอนสิ คนหนึ่งสอนนิ่ง คนหนึ่งสอนหัวเราะ\"",4,[P("happy","…สอนหัวเราะได้ด้วยเหรอ"),T("happy","งั้นพลอยสอนข้อยนิ่ง ข้อยสอนพลอยหัวเราะเด้อ! ตกลง!")]),
    C("นั่งลงกินลูกชิ้นด้วย",3,[N("สามคนนั่งกินลูกชิ้นในความเงียบสั้น ๆ ทับทิมไม่ได้กลัว พลอยไม่ได้อึดอัด"),P("happy","…เงียบแบบนี้ก็ได้นะ ทับทิม"),T("happy","ได้! เงียบแบบมีพลอยกับพี่ ข้อยได้!")])]},
   T("happy","สองสาวโคราช ค่ายเดียว ข้อยสิโทรบอกพ่อเด้อ")]},
  {bg:"lecture_hall",steps:G=>[N("ทับทิมพาคุณไปกรุงเทพฯ ดูน้องชายนำเสนองานในห้องเรียนนิติฯ หัวข้อ 'สัญญานักกีฬาที่เป็นธรรม'"),
   N("บนจอเป็นสัญญานาคาลีกข้อ 14.3 ขีดเส้นใต้สีแดง น้องชายอธิบายช้า ๆ ว่าข้อนี้เอาเปรียบนักมวยยังไง"),
   {n:"npc",who:"น้องชายทับทิม",t:"ผมเลือกเรียนนิติฯ เพราะพี่สาวผมเกือบเซ็นสัญญาแบบนี้ …ผมอยากให้นักมวยทุกคนมีคนอ่านสัญญาให้แบบที่พี่ผมไม่เคยมี"},
   T("sad","…ข้อยบ่เคยรู้เด้อ ข้อยนึกว่าน้องเรียนเพราะข้อยบังคับ"),
   N("หลังเลิกเรียน น้องชายเดินมาหา ยื่นเอกสารปึกหนึ่งให้คุณ"),
   {n:"npc",who:"น้องชายทับทิม",t:"ร่างสัญญานักมวยแบบใหม่ ผมเขียนเป็นงานจบ อยากให้ค่ายพี่ลองใช้ดู ถ้าไม่รังเกียจ"},
   {n:"nar",t:"จะตอบว่าอะไร?",choice:[
    C("\"ค่ายศิริชัยจะใช้ แล้วจะจ้างที่ปรึกษากฎหมายคนนี้ตอนเรียนจบ\"",4,[T("happy","…พี่! ข้อยร้องอีกแล้วเด้อ ต่อหน้าทั้งคณะเลย!"),{n:"npc",who:"น้องชายทับทิม",t:"พี่ร้องตั้งแต่ผมขึ้นจอแล้วครับ"}]),
    C("\"ขอบคุณที่ดูแลพี่สาวด้วยวิธีนี้\"",4,[{n:"npc",who:"น้องชายทับทิม",t:"…พี่สาวดูแลผมด้วยเตะ ผมดูแลพี่ด้วยปากกา ยุติธรรมดีครับ"},T("happy","ยุติธรรมคักเด้อ!")])]},
   T("happy","ค่าเทอมทุกบาทที่ข้อยจ่าย …มันกลับมาเป็นสัญญาที่ดีสำหรับทุกคนเด้อ")]},
  {bg:"home_tabtim",steps:G=>[N("บ้านทุ่งนาที่พิมาย พ่อของทับทิมนั่งใต้ต้นมะม่วง มือหยาบ ๆ ประคองพิณไม้เก่าสายขาดที่ทับทิมพกมาด้วย"),
   D("…พิณนี่ยังอยู่เหรอ ข้อยนึกว่าทิ้งไปแล้ว"),T("sad","ข้อยบ่ทิ้งเด้อพ่อ ข้อยรอให้พ่อซ่อม"),
   N("พ่อเงียบไปนาน แล้วลุกไปหยิบสายพิณใหม่จากในบ้าน เปลี่ยนสายเองช้า ๆ มือสั่นนิด ๆ"),
   D("เพลงนี้ข้อยดีดคืนที่มึงเกิด …ตอนนั้นข้อยหวังว่าลูกคนนี้จะต่อยหมัดหนักเหมือนข้อย"),
   D("ปีที่ข้อยบ่เว้านำมึง ข้อยบ่ได้โกรธ ข้อยอาย อายว่าลูกข้อยเลือกทางที่ข้อยสอนบ่เป็น …แล้วมึงก็เก่งกว่าข้อยด้วยทางนั้น"),
   N("พ่อดีดพิณ เพลงลำเพลินช้า ๆ ทับทิมร้องไห้เสียงดังจนไก่ในเล้าตื่น"),
   {n:"nar",t:"จะทำยังไง?",choice:[
    C("ยื่นทิชชู่ให้ตามสัญญา",4,[T("flustered","…พี่ถือทิชชู่ให้จริงด้วย!"),D("ฮ่า ๆ ลูกเขยข้อยรู้ใจ"),T("flustered","พ่อ! ยังบ่ใช่ลูกเขยเด้อ!")]),
    C("\"ลุงลองสอนทับทิมดีดเพลงนี้ไหม\"",4,[D("…มานั่งนี่ ลูก"),N("พ่อจับมือลูกสาววางบนสายพิณ สอนทีละโน้ต เหมือนสิบห้าปีก่อนที่ยังไม่มีใครเลือกเตะหรือเลือกหมัด")])]},
   T("happy","พ่อเรียกข้อยว่าลูกแล้ว …บ่ใช่ลูกหลงแล้วเด้อ")]},
  {bg:"fair_fest",steps:G=>[N("งานเทศกาลพิมาย เวทีหมอลำใหญ่ข้างปราสาทหิน ทับทิมได้รับเชิญขึ้นรำไหว้ครูมวยเปิดงาน ประกอบพิณของพ่อ"),
   N("พ่อนั่งดีดพิณข้างเวที พี่เพชรกับพี่นิลตีกลองให้จังหวะ แม่กับน้อง ๆ นั่งแถวหน้า น้องชายนิติฯ ถือป้ายไฟเขียนว่า 'พี่ทับทิม'"),
   N("ทับทิมรำไหว้ครูช้า ๆ ทุกท่าเป็นท่ามวยโคราช แต่ทุกก้าวตรงจังหวะลำเพลิน คนทั้งงานเงียบดู ไม่มีใครส่งเสียง"),
   N("ทับทิมไม่กลัวความเงียบนั้นเลย"),
   T("happy","(จบรำ หันมาทางคุณที่ยืนหน้าเวที แล้วตะโกนผ่านไมค์) พี่ผู้จัดการ! ข้อยรำจบแล้วเด้อ! คืนนี้กินข้าวด้วยกันทั้งบ้าน!"),
   N("คืนนั้นวงข้าวป่าใต้ต้นมะม่วงยาวที่สุดตั้งแต่บ้านนี้เคยมี ครอบครัวทับทิม ค่ายศิริชัยที่ตามมาดู และคุณนั่งข้างเธอ"),
   {n:"nar",t:"ทับทิมยกแก้วน้ำขึ้น",choice:[
    C("\"แด่ป้าแดงที่ต้องล้างจานพรุ่งนี้\"",5,[T("happy","…แด่ป้าแดงเด้อ! ฮ่า ๆ ป้าแดงบ่ยกแก้วตาม"),N("ทั้งวงยกแก้วตาม พ่อของทับทิมยกแก้วสูงที่สุด")]),
    C("ขอให้เธอร้องเพลงแมวส้มต่อหน้าทุกคน",5,[T("flustered","…ต่อหน้าพ่อเหรอ!"),N("ทับทิมร้องเพลงสี่ท่อนนั้นใต้ต้นมะม่วง พ่อดีดพิณตามโดยไม่ต้องบอกคีย์")])]},
   T("happy",rgdYL(G,c,"แมวส้มบ่เหงาแล้วเด้อ บ่ใช่เพราะเสียงดัง แต่เพราะมีคนนั่งกินข้าวนำทุกมื้อ …ทุกมื้อต่อจากนี้ด้วยเด้อ","แมวส้มบ่เหงาแล้วเด้อ …ขอบใจที่นั่งกินข้าวนำข้อยมาตลอด")),N("(เนื้อเรื่องของทับทิมครบทั้งเจ็ดบท)")]}],
 fest:[
  ["sports","sportsday",G=>[N("งานกีฬาสีอำเภอ ทับทิมสมัครเป็นเชียร์ลีดเดอร์สีชมพูโดยไม่มีใครขอ แต่งหน้าเต็มที่ ถือปอมปอมสองข้าง"),
   T("happy","ตอนเด็กข้อยเป็นเชียร์ลีดเดอร์โรงเรียนสามปีเด้อ! ท่าเต้นยังจำได้หมด!"),
   {n:"nar",t:"ทับทิมยื่นปอมปอมให้หนึ่งข้าง",choice:[
    C("รับปอมปอมแล้วเต้นตาม",4,[N("ท่าเต้นของคุณแย่จนกองเชียร์สีเขียวหัวเราะ ทับทิมหัวเราะดังกว่า แล้วทั้งสองสีเต้นตามกันทั้งอัฒจันทร์"),T("happy","สีไหนชนะบ่สำคัญเด้อ ม่วนคักแล้ว!")]),
    C("ถือป้ายเชียร์ชื่อเธอแทน",4,[T("flustered","…ป้ายชื่อข้อยเหรอ! ใครทำ!"),N("ป้ายเขียนว่า 'แมวส้มสู้ ๆ' ลายมือคุณ ทับทิมร้องไห้กลางอัฒจันทร์ต่อหน้ากองเชียร์ทั้งสี")])]}]],
  ["loy","loy_night",G=>[N("คืนลอยกระทง ทับทิมทำกระทงจากต้นกล้วยใบใหญ่ที่สุดในงาน ปักธูปเทียนแน่นจนแทบไม่มีที่ว่าง"),
   T("happy","ใหญ่เพื่อขอพรหลายข้อเด้อ! ข้อหนึ่งให้น้องเรียนจบ ข้อสองให้พ่อแข็งแรง ข้อสามให้พี่ชายใจเย็น ข้อสี่…"),
   T("flustered","ข้อสี่บ่บอกเด้อ"),
   {n:"nar",t:"จะลอยกระทงยังไง?",choice:[
    C("ลอยใบเดียวกัน แล้วเดาข้อสี่",4,[T("flustered","…เดาถูกเด้อ! อย่าพูดออกมา!"),N("กระทงใบใหญ่ลอยไปช้า ๆ แสงเทียนสิบกว่าเล่มส่องน้ำจนสว่าง")]),
    C("ทำกระทงใบเล็กอีกใบมาลอยคู่",4,[T("happy","ใบเล็กของพี่ ใบใหญ่ของข้อย ลอยนำกันเด้อ!"),N("กระทงสองใบไหลไปทางเดียวกัน ใบเล็กชนใบใหญ่แล้วติดกันไปตลอดทาง")])]}]],
  ["newyear","newyear",G=>[N("คืนส่งท้ายปี ทับทิมจัดหมูกระทะหน้าค่าย เชิญทุกคน รวมถึงร้านข้าง ๆ และหมาจรสามตัว"),
   T("happy","ปีใหม่ต้องกินด้วยกันเยอะ ๆ เด้อ! คนเยอะ ปีนั้นจะบ่เหงา!"),
   {n:"nar",t:"สาม… สอง… หนึ่ง…",choice:[
    C("ปิ้งหมูชิ้นแรกของปีให้เธอ",4,[T("flustered","…ชิ้นแรกของปีเด้อ! ข้อยสิกินช้า ๆ"),N("ทับทิมเคี้ยวช้าที่สุดในชีวิต ขณะที่พลุแตกเต็มฟ้า")]),
    C("ชวนทุกคนนับถอยหลังเป็นภาษาอีสาน",4,[N("ทั้งค่ายนับ 'สาม สอง หนึ่ง' สำเนียงอีสานผิด ๆ ถูก ๆ ทับทิมหัวเราะจนต้องนั่งลงกับพื้น"),T("happy","ปีใหม่ที่ม่วนที่สุดในชีวิตเด้อ!")])]}]],
  ["kathin","temple",G=>[N("งานบุญกฐินที่วัดบ้านพิมาย ทับทิมพาคุณกลับบ้านไปร่วมแห่ผ้ากฐิน แม่ของเธอถือผ้าไตรที่ทอเองนำขบวน"),
   T("happy","ผ้าไตรผืนนี้แม่ทอสามเดือนเด้อ ทุกปีข้อยบ่ได้กลับ เพราะต้องชก ปีนี้กลับได้แล้ว"),
   {n:"npc",who:"แม่ทับทิม",t:"มาช่วยแบกต้นกฐินหน่อยลูกเขย ต้นนี้หนักเหมือนลูกสาวแม่ตอนเด็ก"},T("flustered","แม่!"),
   {n:"nar",t:"จะทำยังไง?",choice:[
    C("แบกต้นกฐินกับพี่เพชรพี่นิล",4,[N("สามคนแบกต้นกฐินรอบโบสถ์สามรอบ พี่นิลแอบบอกคุณว่า 'น้องข้อยรักแรงนะ ดูแลดี ๆ'"),T("happy","…พี่นิลพูดอะไรกับพี่เด้อ ข้อยเห็นนะ!")]),
    C("เดินข้างแม่ของทับทิม ถือผ้าไตรช่วย",4,[{n:"npc",who:"แม่ทับทิม",t:"ลูกสาวแม่เสียงดังแต่ใจอ่อนนะ ฝากด้วย"},T("flustered","…แม่พูดอะไรกับพี่! ข้อยได้ยินคำว่าใจอ่อน!")])]}]]],
 anniv:[
  [13,"food",G=>[N("สามเดือน ทับทิมพาคุณไปร้านข้าวต้มริมทางหลังสนามมวย ร้านเดิมกับคืนที่เธอแพ้แล้วนั่งกินคนเดียว"),
   T("happy","ข้าวต้มร้านนี้อร่อยจริงเด้อ คืนนั้นข้อยบ่ได้ชิมเลย"),
   T("flustered","ข้อยสั่งข้าวต้มสองชาม ร้อน ๆ ทั้งสองชามเด้อ บ่ปล่อยให้เย็นแล้ว")]],
  [26,"home_tabtim",G=>[N("ครึ่งปี ทับทิมพาคุณกลับพิมาย แม่ยื่นผ้าไหมมัดหมี่ลายนาคเกี้ยวผืนนั้นให้ด้วยสองมือ"),
   {n:"npc",who:"แม่ทับทิม",t:"ผ้าผืนแรกแม่ทอให้พ่อ ผืนนี้แม่ทอให้คนที่ทำให้ลูกสาวแม่กินข้าวอิ่ม"},
   {n:"nar",t:"จะทำยังไง?",choice:[
    C("ใส่ผ้าไหมทันที แล้วไหว้แม่",4,[T("flustered","…ใส่แล้วหล่อคักเด้อ แม่! อย่าถ่ายรูปไปอวดทั้งหมู่บ้าน!"),N("แม่ถ่ายรูปไปแล้วสามสิบรูป")]),
    C("\"ขอบคุณแม่ที่ทอให้\"",4,[{n:"npc",who:"แม่ทับทิม",t:"…เรียกแม่แล้วด้วย"},T("happy","แม่ร้องไห้แล้วเด้อ! บ้านนี้ขี้แยทั้งบ้าน!")])]}]],
  [52,"camp_night",G=>[N("ครบหนึ่งปี ทับทิมปิดหมอลำทั้งค่าย ลากเก้าอี้สองตัวขึ้นดาดฟ้า ไม่มีเพลง ไม่มีขนม มีแค่ท้องฟ้า"),
   T("happy","หนึ่งปีที่แล้ว ข้อยกลัวความเงียบที่สุดในโลกเด้อ"),
   T("flustered","คืนนี้ข้อยสิลองเงียบให้นานกว่าที่พิมายเด้อ พี่จับเวลาให้แหน่"),
   {n:"nar",t:"จะทำยังไง?",choice:[C("นั่งเงียบจนดาวขึ้นเต็มฟ้า",4,[N("ทั้งคู่นั่งเงียบอยู่สองชั่วโมง ทับทิมพูดคำเดียวตอนดาวตกผ่าน: 'มัก'"),T("happy","…นั่นบ่นับว่าพูดเด้อ")]),C("กระซิบ \"มัก\" แล้วเงียบต่อ",4,[T("flustered","…ขี้โกงเด้อ! ตอนนี้ข้อยเงียบบ่ลงแล้ว!")])]}]]],
 cards:{
  rgd_tt_n:{r:"N",t:"กฎข้อ 1 ของโต๊ะนี้",hint:"อ่านบทแรกของทับทิม",bg:"kitchen",need:G=>!!G.seen.rgd_tabtim_ms_0,steps:[N("กระดาษแผ่นหนึ่งแปะไว้ที่หัวโต๊ะยาวของค่าย ลายมือครูแดง: 'กฎข้อ 1 ของโต๊ะนี้: ไม่มีใครกินคนเดียว'"),T("happy","ข้อยเคลือบพลาสติกให้แล้วเด้อ! ฝนตกกะบ่เปื่อย!")]},
  rgd_tt_r1:{r:"R",t:"พี่ชายสองคน",hint:"ทับทิมขึ้นเวทีกับพี่นิลที่พิมาย",bg:"camp_phimai",need:G=>!!G.seen.rgd_tabtim_ms_1,steps:[N("พี่เพชรกับพี่นิลยืนขนาบทับทิมหน้าเวทีค่ายหมัดหนักพิมาย สามพี่น้องชูกำปั้นคนละข้าง ทับทิมยกเท้าแทน"),T("happy","หมัดสองคน เตะหนึ่งคน …ครบสูตรบ้านเราเด้อ!")]},
  rgd_tt_r2:{r:"R",t:"สิบนาทีที่พิมาย",hint:"ทับทิมนั่งเงียบที่ปราสาทหินพิมาย",bg:"temple",need:G=>!!G.seen.rgd_tabtim_ms_2,steps:[N("แสงแรกลอดช่องประตูปราสาทหิน ทับทิมนั่งนิ่งบนขั้นบันได ไม่มีเพลง ไม่มีเสียง มีแค่รอยน้ำตาแห้งบนแก้ม"),T("flustered","…ห้ามบอกใครว่าข้อยเงียบได้เด้อ เสียชื่อ")]},
  rgd_tt_sr:{r:"SR",t:"สองสาวโคราช",hint:"ทับทิมกับพลอยกินลูกชิ้นด้วยกัน",bg:"camp",need:G=>!!G.seen.rgd_tabtim_ms_3,steps:[N("มุมลานซ้อม พลอยกับทับทิมนั่งพิงเสาเดียวกัน คนละไม้ลูกชิ้น พลอยกำลังหัวเราะ ทับทิมกำลังเล่ามุกเดิมเป็นรอบที่ห้า"),P("happy","…รอบที่ห้าแล้ว ยังห่วยเหมือนเดิม"),T("happy","แต่พลอยหัวเราะทุกรอบเด้อ!")]},
  rgd_tt_ssr:{r:"SSR",t:"หมอลำกลางเวทีพิมาย",hint:"บทสุดท้ายของทับทิม",bg:"fair_fest",need:G=>!!G.seen.rgd_tabtim_ms_6,steps:[N("เวทีหมอลำข้างปราสาทหินพิมาย ทับทิมรำไหว้ครูท่ามวยโคราชตามเสียงพิณของพ่อ พี่ชายสองคนตีกลอง คนทั้งงานเงียบดู"),T("happy","เงียบทั้งงาน แต่ข้อยบ่กลัวเลยเด้อ …เพราะรู้ว่าทุกคนกำลังฟัง"),T("flustered","คืนนี้กินข้าวด้วยกันทั้งบ้านเด้อ! ห้ามใครกินคนเดียว!")]}}});}

/* v1.91.235 (Man): ชบา — few words, fixes things that aren't broken. Her arc: why she fixes everything (she couldn't fix her
   brother), saying "tired" for the first time in ten years, a stray cat she keeps instead of fixing, her brother walking to her
   fight, a twelfth letter, the sea she secretly fears, and a fight for herself. Southern speech, terse (ม่าย · หรอย · แหลง · ฉาน). */
{const c="chaba",S=rgdS(c),N=rgdN,C=(t,n,then)=>rgdC(c,t,n,then),M=(f,t)=>({n:"mali",f,l:"casual",t}),BR=t=>({n:"npc",who:"พี่ชายชบา",t});
rgdRegister(c,{
 chats:[
  {id:"cbd_fix",x:[
   ["…รั้วหลังค่าย ซ่อมแล้ว",[["มันพังเหรอ",1,"…ม่ายพัง แต่จะพัง"],["ขอบใจนะ",2,"…อือ"],["ทำไมไม่บอกก่อน",0,"…บอกแล้วนี่ไง"]]],
   ["ประตูห้องน้ำชั้นสอง ซ่อมแล้ว บานพับเสียงดัง",[["มันดังมาสามปีแล้ว ไม่มีใครซ่อม",2,"…ตอนนี้ม่ายดังแล้ว"],["ซ่อมเก่งนะ",1,"…พ่อสอน ซ่อมเรือ"],["พักบ้างก็ได้",0,"…ม่าย"]]],
   ["…พรุ่งนี้จะซ่อมพัดลมห้องครัว",[["มันยังเย็นดีอยู่นะ",2,"…รู้ ซ่อมก่อนมันพัง"],["ให้ช่วยไหม",1,"…ถือไขควงให้ก็พอ"],["ป้าแดงต้องดีใจ",1,"…ป้าแดงไล่"]]]]},
  {id:"cbd_tired",x:[
   ["…ม่ายต้องถาม",[["ถามอะไร",1,"…ว่าเหนื่อยไหม ทุกคนถาม"],["ไม่ถามก็ได้",2,"…ขอบใจ"],["เหนื่อยไหม",0,"…บอกว่าม่ายต้องถาม"]]],
   ["ตอนพี่เรือคว่ำ ทุกคนถามแม่ว่าเหนื่อยไหม แม่ตอบว่าม่าย ทุกครั้ง",[["แม่โกหกเหรอ",1,"…แม่เหนื่อย แต่ถ้าบอก พี่จะรู้สึกผิด"],["เธอเลยตอบแบบแม่",2,"…อือ ติดมา"],["แม่เข้มแข็งนะ",1,"…แข็งจนเหนื่อย"]]],
   ["…วันนี้ ม่ายเหนื่อย",[["โอเค ไม่ถามต่อ",2,"…ขอบใจ …เหนื่อยนิดหนึ่ง"],["จริงเหรอ",0,"…จริง"],["ถ้าเหนื่อยบอกได้นะ",2,"…รู้แล้ว"]]]]},
  {id:"cbd_cat",x:[
   ["แมวจรตัวเดิม มาอีกแล้ว",[["ตั้งชื่อให้หรือยัง",2,"…ม่ายตั้ง ตั้งแล้วจะรัก"],["ให้อาหารทุกวันเลยเหรอ",1,"…สองเวลา"],["แมวจรเยอะนะแถวนี้",0,"…ตัวนี้ม่ายเหมือน"]]],
   ["มันขาหลังเดินกะเผลก เหมือนโดนรถ",[["พาไปหาหมอกัน",2,"…ไป พรุ่งนี้ ชบาจ่ายเอง"],["มันยังวิ่งได้ไหม",1,"…วิ่งช้า แต่วิ่ง"],["แมวจรเป็นแบบนี้",0,"…ม่ายควรเป็น"]]],
   ["…มันนอนตักชบา หนึ่งชั่วโมง ขาชาแล้ว",[["อย่าขยับนะ",2,"…ม่ายขยับ"],["น่ารักจัง",1,"…น่ารัก มาก"],["วางลงสิ",0,"…ม่าย"]]]]},
  {id:"cbd_brother",x:[
   ["พี่เดินได้ห้าก้าว",[["ยินดีด้วย!",2,"…พี่ร้องไห้ ชบาม่ายร้อง …นิดเดียว"],["เร็วกว่าที่หมอบอกนะ",2,"…หมอบอกม่ายมีวัน พี่ม่ายฟังหมอ"],["ห้าก้าวเอง",0,"…ห้าก้าว คือห้าปี"]]],
   ["พี่บอกว่าเดือนหน้าจะมาดูชบาชก เดินมาเอง",[["มาด้วยกันเลย ค่ายจะจัดที่ให้",2,"…ขอบใจ"],["อันตรายไหม",1,"…กลัวพี่ล้ม"],["ดีมากเลย",1,"…ดี กลัวด้วย"]]],
   ["…ถ้าพี่ล้มต่อหน้าคนดู ชบาจะทำยังไง",[["ให้พี่ล้มแล้วลุกเอง",2,"…ยากที่สุด ม่ายช่วย"],["จะยืนข้างพี่ให้",1,"…ขอบใจ"],["ไม่ล้มหรอก",0,"…ม่ายรู้"]]]]},
  {id:"cbd_sea",x:[
   ["แม่ส่งรูปทะเลมา คืนนี้ นิ่ง",[["ไปนั่งดูน้ำด้วยกันไหม",2,"…ริมอ่างแก้ว สามทุ่ม ม่ายใช่ทะเล แต่นิ่งเหมือนกัน"],["ที่นี่ไม่มีทะเลนะ",0,"…ดูในรูป"],["คิดถึงภูเก็ตเหรอ",1,"…นิดหนึ่ง"]]],
   ["ตอนเด็กชบาว่ายน้ำเก่งที่สุดในไชยา …ก่อนคืนนั้น",[["คืนที่เรือพี่คว่ำ",2,"…อือ ตั้งแต่นั้นม่ายลงน้ำอีก"],["ตอนนี้ยังว่ายได้ไหม",1,"…ม่ายรู้ ม่ายลอง"],["เก่งกว่ามะลิไหม",1,"…เก่งกว่า มะลิจมตลอด"]]],
   ["…ชบาแล่นเรือใบได้ แต่ลงน้ำม่ายได้ แปลกไหม",[["ไม่แปลก อยู่บนน้ำกับอยู่ในน้ำไม่เหมือนกัน",2,"…ใช่ ม่ายเหมือน"],["เดี๋ยวก็ได้",1,"…ม่ายรู้"],["แปลกนิดหนึ่ง",0,"…อือ"]]]]},
  {id:"cbd_mali",x:[
   ["มะลิสอดจดหมายใต้ประตูอีกแล้ว สี่บรรทัด",[["ตอบไปกี่บรรทัด",1,"…สี่ เท่ากัน ยุติธรรม"],["สองคนน่ารักจัง",2,"…มะลิน่ารัก ชบาม่าย"],["ส่งไลน์ก็ได้นะ",0,"…ม่ายเหมือน"]]],
   ["มะลิบอกว่าตอนเด็ก ชบาสอนมะลิผูกเชือกรองเท้า มะลิจำได้",[["เธอจำได้ไหม",2,"…จำได้ มะลิร้องไห้เพราะเชือกหลุด สามรอบ"],["มะลิความจำดี",1,"…ดีเรื่องชบา"],["น่ารักมาก",1,"…อือ"]]],
   ["…จดหมายสิบเอ็ดฉบับ ยังอยู่ในลิ้นชัก มะลิอยากอ่าน",[["ให้อ่านเถอะ",2,"…ฉบับละวัน"],["แล้วแต่เธอ",1,"…คิดก่อน"],["ทิ้งได้แล้วนะ",0,"…ม่าย"]]]]},
  {id:"cbd_food",x:[
   ["ข้าวยำ ชบาทำเอง พรุ่งนี้เช้า",[["อยากกินมาก",2,"…ทำสองจาน"],["ข้าวยำคืออะไร",1,"…ข้าว ผัก น้ำบูดู หรอย"],["ไม่กินผักนะ",0,"…ต้องกิน"]]],
   ["น้ำบูดูขวดนี้ แม่ส่งมาจากภูเก็ต แม่หมักเอง",[["แม่หมักเก่งนะ",1,"…สามปี ไห"],["แบ่งให้ป้าแดงบ้าง",2,"…ป้าแดงชอบ ขโมยไปครึ่งขวด"],["กลิ่นแรงไหม",1,"…แรง หรอย"]]],
   ["…หรอยไหม",[["หรอยมาก",2,"…แหลงใต้แล้ว ใครสอน"],["อร่อยมาก",1,"…ดี"],["เค็มนิดหนึ่ง",0,"…บูดูเค็ม ปกติ"]]]]},
  {id:"cbd_words",x:[
   ["ผู้จัดการแหลงเยอะ",[["ชบาแหลงน้อย",1,"…พอดี"],["รำคาญเหรอ",2,"…ม่าย ฟังเพลิน"],["แหลงคืออะไร",1,"…พูด"]]],
   ["ที่บ้าน พ่อพูดวันละสิบคำ แม่พูดแทนทั้งบ้าน",[["ชบาเหมือนพ่อ",2,"…อือ พ่อกับชบาคุยกันด้วยการซ่อมเรือ"],["แม่คงเหนื่อย",1,"…แม่ชอบพูด"],["บ้านเงียบจัง",1,"…บ้านเสียงคลื่น"]]],
   ["…วันนี้ชบาพูดเยอะ สามสิบคำแล้ว",[["นับด้วยเหรอ",1,"…มะลินับ"],["ดีใจที่ได้ฟัง",2,"…พรุ่งนี้สามสิบเอ็ด"],["เก่งมาก",0,"…อือ"]]]]},
  {id:"cbd_boat",x:[
   ["เรือใบลำเล็กที่เขื่อน ใบขาด ชบาเย็บแล้ว",[["เย็บใบเรือเป็นด้วย",2,"…พ่อสอน ตอนเจ็ด"],["ไปแล่นกันอีกไหม",2,"…วันอาทิตย์ ลมดี"],["เจ้าของเรือรู้ไหม",0,"…รู้ เขาให้ฟรีแล้ว"]]],
   ["ตอนอยู่บนเรือ ชบาม่ายกลัว เพราะต้องมือนิ่ง",[["มือนิ่งเหมือนตอนชก",2,"…อือ ลมกับคู่ชก เหมือนกัน"],["แต่ในน้ำกลัวเหรอ",1,"…ในน้ำม่ายมีอะไรให้จับ"],["เรือก็เสี่ยงนะ",0,"…รู้"]]],
   ["…วันหนึ่ง จะพาพี่แล่นเรือ",[["พี่ต้องดีใจมาก",2,"…พี่เคยเป็นคนพาชบา"],["ปลอดภัยไหม",1,"…ชบาดูเอง"],["ไปด้วยได้ไหม",2,"…ได้ สามคน"]]]]},
  {id:"cbd_naka",x:[
   ["นาคาเคยเอาเรื่องพี่ไปทำโฆษณา ม่ายถามสักคำ",[["ยังโกรธอยู่ไหม",2,"…โกรธ เงียบ ๆ"],["แย่มากเลย",1,"…อือ"],["ผ่านไปแล้วนะ",0,"…ม่ายผ่าน"]]],
   ["ในโฆษณา พี่นั่งรถเข็น มีเพลงเศร้า …พี่ม่ายเคยเศร้าแบบนั้น พี่ตลก",[["พี่ชายตลกยังไง",2,"…เล่นมุกเรื่องขาตัวเองทุกวัน ชบาม่ายขำ พี่ขำเอง"],["เขาไม่รู้จักพี่จริง",2,"…ม่ายรู้จัก"],["โฆษณาก็แบบนี้",0,"…ม่ายควร"]]],
   ["…ขอบใจที่ม่ายถามเรื่องพี่แบบสงสาร",[["พี่เธอเป็นคนธรรมดาที่ตลก",2,"…ใช่ ธรรมดา"],["ไม่สงสารหรอก",1,"…ดี"],["ยินดี",0,"…อือ"]]]]},
  {id:"cbd_gloves",x:[
   ["ทาน้ำมันนวมให้ทั้งค่ายแล้ว ยี่สิบสามคู่",[["ทุกคู่เลยเหรอ",1,"…คู่ของผู้จัดการด้วย ม่ายได้ชกแต่ก็ทา"],["ขอบใจมากนะ",2,"…หนังแห้งแตก ม่ายดี"],["เมื่อยมือไหม",0,"…ม่ายต้องถาม"]]],
   ["นวมคู่ของกะทิรอยปะเยอะสุด ชบาเย็บเพิ่มให้แล้ว",[["กะทิรู้ไหม",1,"…ม่ายรู้ อย่าบอก"],["เธอดูแลทุกคนเงียบ ๆ",2,"…ดูแลของ ง่ายกว่าดูแลคน"],["ซื้อใหม่ให้ก็ได้นะ",0,"…คู่นั้นของปู่ชัย"]]],
   ["…ดูแลคน ยาก ชบาม่ายเก่ง",[["เธอเก่งกว่าที่คิด",2,"…ม่ายรู้"],["ค่อย ๆ หัด",1,"…อือ"],["ก็จริง",0,"…อือ"]]]]},
  {id:"cbd_storm",x:[
   ["พายุเข้า ชบาตรวจหลังคาค่ายแล้ว ผูกเชือกเพิ่ม",[["ลงมาได้แล้ว อันตราย",2,"…ลงแล้ว ผูกครบ"],["เก่งมาก",1,"…อือ"],["ตอนพายุขึ้นไปทำไม",1,"…ก่อนพายุ ไม่ใช่ตอน"]]],
   ["คืนพายุ ชบานอนม่ายหลับ ตั้งแต่คืนนั้น",[["คืนเรือคว่ำมีพายุเหรอ",2,"…อือ ลมแรงแบบนี้"],["มาคุยกันก่อนนอน",2,"…คุยจนพายุหยุด"],["นอนเถอะ",0,"…ม่ายหลับ"]]],
   ["…ลมหยุดแล้ว",[["หลับได้แล้วนะ",2,"…จะลอง …ขอบใจที่คุย"],["ไม่มีอะไรพังใช่ไหม",1,"…ม่ายพัง ผูกไว้"],["ดีแล้ว",0,"…อือ"]]]]},
  {id:"cbd_smile",x:[
   ["มะลิบอกว่าช่วงนี้ชบายิ้มบ่อย ม่ายจริง",[["จริง เห็นเหมือนกัน",2,"…ม่ายจริง …จริงนิดหนึ่ง"],["มะลิตาไว",1,"…ตาไวเรื่องชบา"],["ยิ้มบ้างก็ดี",1,"…ระวัง"]]],
   ["ตอนยิ้ม ชบาม่ายรู้ตัว คนบอกถึงรู้",[["งั้นจะบอกทุกครั้ง",2,"…ม่ายต้องบอก …บอกก็ได้"],["ยิ้มโดยไม่รู้ตัวดีที่สุด",2,"…อือ"],["ยิ้มบ่อยนะ",0,"…ม่าย"]]],
   ["…เมื่อกี้ยิ้มไหม",[["ยิ้ม",2,"…อือ"],["ไม่เห็นเพราะอยู่ในแชท",1,"…ส่งรูปมาก็ได้ ม่ายส่ง"],["ไม่รู้สิ",0,"…อือ"]]]]},
  {id:"cbd_shop",x:[
   ["ร้านซ่อมเรือของพี่ที่ภูเก็ต พี่ทำคนเดียว",[["พี่ซ่อมเรือเป็นด้วย",1,"…พี่ซ่อมเก่งกว่าชบา นั่งซ่อมได้"],["พี่คงคิดถึงเธอ",2,"…โทรทุกคืน แหลงยาว"],["มีลูกน้องไหม",1,"…ม่ายมี จ้างม่ายไหว"]]],
   ["เงินรางวัลไฟต์ล่าสุด ชบาส่งไปซื้อเครื่องมือให้พี่",[["พี่ต้องดีใจ",2,"…พี่ด่า บอกให้เก็บเงิน"],["ใจดีจัง",1,"…ม่ายใจดี พี่ชบา"],["เก็บไว้ใช้บ้างนะ",1,"…เก็บครึ่งหนึ่ง"]]],
   ["…พี่บอกว่าเครื่องมือดีมาก ซ่อมเร็วขึ้นสองเท่า",[["เธอกับพี่เหมือนกันเลย",2,"…ซ่อมเหมือนกัน"],["ดีใจด้วย",1,"…อือ"],["ต่อไปซ่อมอะไร",1,"…เรือพ่อ"]]]]},
  /* when she is yours */
  {id:"cbd_l1",need:G=>rgdL(G,c),x:[
   ["…แฟน",[["ใช่ แฟน",2,"…อือ"],["พิมพ์คำเดียวเลยเหรอ",1,"…คำเดียวพอ"],["มีอะไรหรือเปล่า",0,"…ลองพิมพ์ดู"]]],
   ["มะลิบอกแม่แล้ว แม่บอกทั้งไชยา ทั้งภูเก็ต",[["ดังแล้วสิ",1,"…ร้านข้าวยำที่ภูเก็ตถามชื่อผู้จัดการ"],["แม่ดีใจไหม",2,"…แม่ร้องไห้ แม่ม่ายเคยร้องให้ชบา"],["มะลิปากไว",1,"…ไว มาก"]]],
   ["…พรุ่งนี้ ซ่อมอะไรให้ดี",[["ไม่ต้องซ่อมอะไรเลย",2,"…ม่ายซ่อม แล้วทำอะไร"],["ซ่อมเก้าอี้ฉันหน่อย",1,"…ขาโยก รู้แล้ว ซ่อมเมื่อคืน"],["นั่งด้วยกันเฉย ๆ",2,"…ยากสุด แต่ได้"]]]]},
  {id:"cbd_l2",need:G=>rgdL(G,c),x:[
   ["…วันนี้ม่ายซ่อมอะไรเลย ทั้งวัน",[["ภูมิใจมาก",2,"…มือคัน"],["เป็นยังไงบ้าง",1,"…นั่งดูแมว สามชั่วโมง"],["แปลกนะ",0,"…อือ"]]],
   ["แมวชื่อ 'ซ่อม' ตั้งแล้ว",[["ชื่อเหมาะมาก",2,"…มันซ่อมชบา ม่ายใช่ชบาซ่อมมัน"],["ทำไมชื่อซ่อม",1,"…เดาเอง"],["ชื่อแปลก",0,"…ม่ายแปลก"]]],
   ["…ซ่อมนอนบนหมอนผู้จัดการ ม่ายรู้ขึ้นไปได้ไง",[["ให้มันนอนไปเถอะ",2,"…ม่ายหวงเหรอ"],["ไล่ลงมาสิ",0,"…ม่ายลง"],["มันรู้ว่าใครสำคัญ",2,"…แมวฉลาด"]]]]},
  {id:"cbd_l3",need:G=>rgdL(G,c),x:[
   ["…เหนื่อย",[["มานั่งพิงไหล่นี่",2,"…ไป"],["พักเถอะ",1,"…พักอยู่"],["เหนื่อยเรื่องอะไร",1,"…ม่ายมีเรื่อง แค่เหนื่อย บอกเฉย ๆ"]]],
   ["ชบาบอกคำนี้กับผู้จัดการคนเดียว ม่ายบอกใคร",[["ขอบใจที่บอก",2,"…อือ"],["บอกคนอื่นด้วยก็ได้",1,"…ค่อย ๆ"],["บอกบ่อย ๆ นะ",2,"…ม่ายบ่อย พอดี"]]],
   ["…พิงไหล่แล้ว หลับไปสิบนาที",[["นอนต่อได้นะ",2,"…ขาผู้จัดการชาแล้ว"],["ขาชาไหม",1,"…ชาแล้ว ม่ายเป็นไร"],["ตื่นแล้วเหรอ",0,"…อือ"]]]]},
  {id:"cbd_l4",need:G=>rgdL(G,c),x:[
   ["พ่อชวนออกเรือหาปลาอีก ครั้งนี้ทั้งคืน",[["ไป",2,"…พ่อจะเตรียมเสื้อชูชีพ สองตัว ของผู้จัดการตัวใหญ่"],["ทั้งคืนเลยเหรอ",1,"…ปลาออกตอนตีสาม"],["เมาเรือนะ",0,"…ยาแก้เมา ชบาซื้อแล้ว"]]],
   ["พ่อพูดกับผู้จัดการสิบสองคำ มากกว่าที่พูดกับชบาทั้งเดือน",[["พ่อพูดว่าอะไรบ้าง",1,"…ม่ายบอก ความลับผู้ชาย"],["พ่อใจดีนะ",2,"…ใจดี พูดน้อย เหมือนชบา"],["ไม่ได้นับเลย",0,"…ชบานับ"]]],
   ["…พ่อบอกว่า 'คนนี้ มือนิ่ง' คำชมสูงสุดของพ่อ",[["งั้นฉันผ่านแล้ว",2,"…ผ่าน"],["มือนิ่งตอนดึงอวน",1,"…อือ"],["ดีใจ",1,"…ชบาก็ดีใจ"]]]]},
  {id:"cbd_l5",need:G=>rgdL(G,c),x:[
   ["จดหมายฉบับที่สิบสอง เขียนแล้ว ถึงผู้จัดการ",[["ส่งมาได้ไหม",2,"…สอดใต้ประตู คืนนี้"],["เขียนว่าอะไร",1,"…อ่านเอง"],["ยาวไหม",1,"…สามบรรทัด"]]],
   ["…สามบรรทัด ตอบสามบรรทัด เท่ากัน",[["ตอบไปแล้ว",2,"…อ่านแล้ว สามรอบ"],["สามบรรทัดยากนะ",1,"…ยาก ชบาเขียนสามวัน"],["ไม่ตอบได้ไหม",0,"…ม่ายได้"]]],
   ["บรรทัดสุดท้ายของผู้จัดการ ชบาจะเก็บไว้ในกล่องเหล็ก กันน้ำ",[["กันน้ำเลยเหรอ",1,"…เผื่อทะเล"],["เก็บไว้ทุกฉบับนะ",2,"…ทุกฉบับ"],["บรรทัดไหน",1,"…บรรทัดที่สาม"]]]]},
  {id:"cbd_l6",need:G=>rgdL(G,c),x:[
   ["…ถ้าวันหนึ่งชบาเลิกชก จะกลับไปซ่อมเรือกับพี่",[["จะไปช่วยซ่อม",2,"…ถือไขควงให้"],["ภูเก็ตไกลนะ",1,"…ไกล แต่มีทะเล"],["อีกนานใช่ไหม",1,"…นาน"]]],
   ["แต่ถ้าผู้จัดการอยู่เชียงใหม่ ชบาจะเปิดร้านซ่อมที่เชียงใหม่",[["เชียงใหม่ไม่มีเรือนะ",1,"…ซ่อมรถเข็นก็ได้ ซ่อมจักรยาน"],["แล้วพี่ล่ะ",1,"…พี่บอกให้ชบาเลือกเอง ครั้งแรก"],["ยังไม่ต้องเลือกตอนนี้ก็ได้",2,"…อือ …ดี"]]],
   ["…ทะเลหรือภูเขา ม่ายสำคัญ",[["สำคัญที่อยู่กับใคร",2,"…อือ"],["ภูเขาดีกว่า",0,"…ม่ายมีทะเล"],["มีทั้งสองที่ภาคใต้",1,"…มี"]]]]},
  {id:"cbd_vs_mali",need:G=>{const L=(G.cal||[]).filter(x=>(x.a==="mali"&&x.b===c)||(x.a===c&&x.b==="mali"));const x=L[L.length-1];return !!x&&gameWeek(G)-(x.absWeek||0)<=2;},rep:12,x:[
   ["ชกกับมะลิจบแล้ว มะลิร้องไห้ตั้งแต่ยกแรก แต่ชกม่ายหยุด",[["มะลิเก่งขึ้นเยอะ",2,"…เก่ง ศอกไชยาเหมือนพ่อชบา"],["ร้องตอนชกเลยเหรอ",1,"…ร้องแล้วชก ชกแล้วร้อง"],["ใครชนะ",0,"…ม่ายสำคัญ"]]],
   ["หลังไฟต์ มะลิผูกเชือกรองเท้าให้ชบา บอกว่าใช้คืนครั้งตอนเด็ก",[["ซึ้งมาก",2,"…อือ ชบาร้อง นิดเดียว"],["มะลิจำทุกอย่าง",1,"…ทุกอย่าง"],["ผูกแน่นไหม",1,"…แน่น ม่ายหลุด"]]],
   ["…มวยไชยาสองคน ค่ายเดียว",[["พ่อเธอคงภูมิใจ",2,"…พ่อพูดสามคำ 'ดี ดี ดี'"],["ต่อไปชกคู่กันบ่อย ๆ",1,"…ปีละครั้ง พอ"],["ดีมาก",0,"…อือ"]]]]},
  {id:"cbd_moved",need:G=>rgdIn(G,c)&&!!G.region.joined&&G.region.joined[c]!=null&&gameWeek(G)-(+G.region.joined[c]||gameWeek(G))<=6,x:[
   ["ห้องใหม่ ซ่อมแล้ว",[["ห้องใหม่เอี่ยมนะ",1,"…ลิ้นชักฝืด ตอนนี้ม่ายฝืด"],["ยินดีต้อนรับ",2,"…อือ ขอบใจ"],["ซ่อมอะไรบ้าง",1,"…สามอย่าง ม่ายบอก"]]],
   ["มะลิมาเคาะห้องทุกเช้า ปลุกไปวิ่ง ชบาตื่นก่อนแล้ว",[["มะลิดีใจที่ได้อยู่ด้วย",2,"…อือ ชบาก็"],["วิ่งด้วยกันทุกเช้าเลยเหรอ",1,"…มะลิช้า รอ"],["ไม่รำคาญเหรอ",0,"…ม่าย"]]],
   ["…ที่นี่ม่ายมีทะเล แต่มีเสียงคน",[["แทนกันได้ไหม",1,"…ได้ บางคืน"],["คิดถึงทะเลบอกนะ",2,"…จะพาไปทะเลเหรอ …ไป"],["ชินหรือยัง",1,"…ชินแล้ว"]]]]}],
 hearts:{
  30:G=>[{...N("ตีหนึ่ง เสียงไขควงดังจากห้องทำงานผู้จัดการ ชบานั่งยอง ๆ อยู่ข้างเก้าอี้ตัวที่โยกมาสองเดือน"),bg:"camp_night"},
   S("flustered","…ม่ายได้แอบเข้า ประตูม่ายล็อก"),S("sad","ทุกครั้งที่นั่ง เก้าอี้โยก ผู้จัดการขยับตัว ชบาได้ยิน …ม่ายชอบเสียงของที่จะพัง"),
   {n:"nar",t:"จะพูดว่าอะไร?",choice:[
    C("\"ทำไมต้องซ่อมทุกอย่างก่อนมันพังล่ะ\"",3,[S("sad",rgHSeen(G,c,55)?"…ผู้จัดการรู้แล้ว เรื่องเชือกใบคืนนั้น":"…คืนนั้น เรือพี่ เชือกใบเก่า ชบาเห็นตอนเย็น ม่ายบอกใคร"),S("sad","…ตั้งแต่นั้น เห็นอะไรจะพัง ต้องซ่อม"),N("ชบาขันน็อตตัวสุดท้ายแน่นจนมือสั่น")]),
    C("นั่งลงข้าง ๆ แล้วถือไฟฉายให้",3,[N("ชบาซ่อมเงียบ ๆ อีกสิบนาที แสงไฟฉายนิ่งตลอดเวลา"),S("happy","…มือนิ่ง ดี")])]},
   S("happy","…เก้าอี้ม่ายโยกแล้ว นั่งได้")],
  85:G=>[{...N("ชบาวางสมุดปกแข็งเล่มเก่าบนโต๊ะ หน้าปกเขียนว่า 'ของที่ซ่อมแล้ว' ในเล่มเป็นรายการยาวตั้งแต่อายุสิบสาม"),bg:"dorm_room"},
   N("'รั้วบ้านแม่ · บานพับประตู · ใบเรือพ่อ · รถเข็นพี่ (ล้อซ้าย) · ...' หน้าล่าสุดมีบรรทัดเดียวที่ไม่เหมือนบรรทัดอื่น"),
   N("'ผู้จัดการ — ม่ายต้องซ่อม'"),
   S("flustered","…คนแรก ในเล่มนี้ ที่ม่ายต้องซ่อม"),S("sad","ทุกอย่างในเล่มนี้ ชบากลัวมันพัง …ผู้จัดการ ม่ายกลัว"),
   {n:"nar",t:"จะพูดว่าอะไร?",choice:[
    C("เขียนบรรทัดต่อไปให้: 'ชบา — ม่ายต้องซ่อมเหมือนกัน'",4,[N("ชบามองบรรทัดนั้นนาน แล้วปิดสมุดช้า ๆ"),S("flustered","…ม่ายพังเหรอ ชบา"),S("happy","…อือ ม่ายพัง")]),
    C("\"ถ้าวันไหนฉันโยก ก็บอกได้เลย\"",4,[S("happy","…บอก แล้วซ่อมด้วยกัน"),S("flustered","ม่ายใช่ซ่อมคนเดียวแล้ว")])]}]},
 ms:[
  {bg:"camp_day",steps:G=>[N("บ่ายวันพักทั้งค่าย ชบาซ่อมรั้วเดิมเป็นรอบที่สาม รั้วไม่ได้โยกเลย"),M("sad","พี่ชบาซ่อมรั้วตรงนี้อาทิตย์ละครั้งค่ะ มะลิถามแล้วพี่ไม่ตอบ"),
   N("คุณเดินไปยืนข้างชบา เธอหยุดมือ"),S("sad","…ถ้าม่ายซ่อม มันจะพัง"),
   {n:"nar",t:"จะทำยังไง?",choice:[
    C("วางมือบนรั้ว แล้วเขย่าแรง ๆ ให้เธอดู",4,[N("รั้วไม่โยกเลยสักนิด ชบามองรั้ว มองมือคุณ แล้วมองไขควงในมือตัวเอง"),S("sad","…ม่ายพัง"),S("flustered","ม่ายพังแล้ว ชบาก็ยังกลัว …กลัวจนซ่อมของดี")]),
    C("\"วันนี้ลองไม่ซ่อมอะไรสักวันไหม\"",4,[S("sad","…ม่ายซ่อม แล้วจะทำอะไร"),N("คุณพาเธอไปนั่งใต้ต้นมะม่วง ไขควงวางอยู่บนตัก มือเธอกำมันแน่นทั้งบ่าย"),N("ห้าโมงเย็น ชบาวางไขควงลงบนพื้นเองโดยไม่มีใครบอก")])]},
   S("happy",rgdYL(G,c,"…รั้วนี้ จะม่ายซ่อมอีก จนกว่ามันพังจริง สัญญา","…รั้วนี้ จะม่ายซ่อมอีก ลองดู"))]},
  {bg:"night_south",steps:G=>[N("หลังไฟต์ห้ายกที่หนักที่สุดของปี ชบานั่งในห้องพักนักกีฬา ผ้าพันมือยังไม่แกะ หัวพิงผนัง"),
   N("กรรมการเทคนิค พิธีกร นักข่าว ทุกคนถามคำเดียวกัน: 'เหนื่อยไหม' ชบาตอบ 'ม่าย' ทุกครั้ง"),
   N("พอทุกคนออกไปหมด เหลือคุณคนเดียว ชบายังไม่พูดอะไร"),
   {n:"nar",t:"จะทำยังไง?",choice:[
    C("ไม่ถาม แค่นั่งลงแกะผ้าพันมือให้",4,[N("คุณแกะผ้าพันมือซ้ายช้า ๆ รอบแล้วรอบเล่า ชบามองมือตัวเองที่บวมแดง"),S("sad","…เหนื่อย"),N("คำเดียว เสียงเบาที่สุดที่คุณเคยได้ยิน"),S("sad","สิบกว่าปี ม่ายเคยพูด …แม่ม่ายพูด ชบาก็ม่ายพูด")]),
    C("\"วันนี้ไม่มีใครต้องการคำตอบแล้ว\"",4,[S("sad","…งั้น เหนื่อย"),S("sad","เหนื่อยมาตั้งแต่สิบสาม …ม่ายได้บอกใครเลย")])]},
   N("ชบาหลับไปบนไหล่คุณในห้องพักนักกีฬา ผ้าพันมือขวายังแกะไม่หมด"),
   S("flustered","(ตื่นขึ้น) …หลับไปเหรอ ม่ายต้องบอกใคร")]},
  {bg:"camp",steps:G=>[N("เช้าวันหนึ่ง แมวจรตัวเดิมไม่มานั่งรอหน้าห้องชบา ชบาเดินหามันรอบค่ายสามรอบ"),
   N("เจอมันนอนหายใจแผ่ว ๆ ใต้ถังน้ำหลังครัว ขาหลังบวม"),S("sad","…ม่ายรู้วิธีซ่อม"),
   N("คลินิกสัตว์ในเมือง หมอบอกว่าต้องผ่าตัดขา แล้วต้องมีคนดูแลอย่างน้อยสองเดือน"),
   {n:"npc",who:"หมอสัตว์",t:"ถ้าไม่มีเจ้าของ เราส่งต่อมูลนิธิได้นะคะ"},
   S("sad","…ชบาม่ายเคยเลี้ยงอะไร ม่ายรู้จะดูแลได้ไหม ถ้ามันตาย…"),
   {n:"nar",t:"จะพูดว่าอะไร?",choice:[
    C("\"เลี้ยงไม่ใช่ซ่อม แค่อยู่ด้วยกัน\"",4,[S("sad","…อยู่ด้วยกัน"),N("ชบาเซ็นชื่อในช่อง 'เจ้าของ' ลายมือเล็กเรียบ"),S("flustered","ชื่อมัน …'ซ่อม'"),S("happy","ม่ายใช่ชบาซ่อมมัน มันซ่อมชบา")]),
    C("\"ค่ายจะช่วยดูแลด้วย ทุกคน\"",4,[M("happy","มะลิป้อนยาเองค่ะ! พี่กะทิจะเล่นด้วย!"),S("happy","…งั้น เลี้ยง"),S("flustered","ชื่อ 'ซ่อม' …ม่ายต้องถาม")])]},
   S("happy","…สองเดือน ซ่อมเดินได้แล้ว ขากะเผลกนิดเดียว เหมือนพี่")]},
  {bg:"phuket_beach",steps:G=>[N("ภูเก็ต พี่ชายของชบายืนพิงไม้ค้ำสองข้างอยู่หน้าร้านซ่อมเรือ ยิ้มกว้างเหมือนในรูปที่ชบาเคยเล่า"),
   BR("ชบา! เดือนหน้าพี่จะเดินไปดูเอ็งชกที่เวทีเชียงใหม่ เดินเองจากประตูถึงที่นั่ง สามสิบก้าว พี่นับแล้ว"),
   S("sad","…ม่าย ม่ายต้อง นั่งรถเข็นมา ชบาเข็นให้"),BR("ไม่! พี่ซ้อมมาสามเดือน"),
   S("sad","ถ้าพี่ล้มต่อหน้าคนดู …ชบาจะม่ายได้ชก"),
   {n:"nar",t:"สองพี่น้องหันมามองคุณ",choice:[
    C("\"ให้พี่เดิน ถ้าล้ม พี่ก็ลุกเอง ชบาชกต่อ\"",4,[BR("เห็นไหม! ผู้จัดการเข้าใจ"),S("sad","…ยากที่สุด ม่ายช่วย"),BR("น้องพี่ห่วงพี่มาสิบกว่าปี ปล่อยให้พี่ห่วงตัวเองบ้าง")]),
    C("\"ค่ายจะทำทางเดินให้ มีราวจับตลอดสามสิบก้าว\"",4,[BR("…ราวจับก็ได้ แต่พี่ไม่จับนะ ถ้าไม่ล้ม"),S("happy","…ชบาซ่อมราวเอง ราวนี้ ซ่อมได้")])]},
   N("เดือนต่อมา คืนไฟต์ที่เชียงใหม่ พี่ชายเดินสามสิบก้าวจากประตูถึงที่นั่ง ก้าวที่ยี่สิบสองเซไปครั้งหนึ่ง ยืนได้เอง ทั้งเวทีปรบมือ"),
   S("happy","…ชบาเห็นจากมุมเวที ม่ายร้อง …ร้อง")]},
  {bg:"mali_home",steps:G=>[N("ไชยา บ้านหลังเก่าข้างบ้านมะลิ ตอนนี้เป็นบ้านคนอื่นแล้ว แต่ต้นชบาหน้าบ้านยังอยู่ ดอกแดงเต็มต้น"),
   M("happy","ต้นนี้แหละค่ะ! พี่ชบาเด็ดดอกให้มะลิทุกวัน แล้ววันหนึ่งก็หายไป…"),
   N("ชบาหยิบซองจดหมายเก่าสิบเอ็ดซองออกจากกระเป๋า ยื่นให้มะลิทั้งหมด แล้วหยิบซองที่สิบสองที่ยังไม่ได้ปิดผนึกออกมาอีกซอง"),
   S("sad","…ฉบับที่สิบสอง ม่ายใช่ถึงมะลิ ถึงชบาตอนสิบสาม คืนที่ย้ายบ้าน"),
   {n:"nar",t:"ชบาหันมายื่นซองให้คุณอ่านออกเสียง",choice:[
    C("อ่านออกเสียงช้า ๆ",4,[N("'ชบา เธอม่ายผิด ที่ม่ายได้ลามะลิ เธออายุสิบสาม พี่เพิ่งเรือคว่ำ เธอม่ายผิด ที่ม่ายบอกเรื่องเชือกใบ เธอเห็นแค่เชือกเก่า ม่ายใช่พายุ'"),M("sad","…พี่ชบา"),S("sad","…ม่ายผิด"),N("มะลิกอดชบาใต้ต้นชบา ทั้งสองคนร้องไห้ ไม่มีใครบอกให้หยุด")]),
    C("\"ให้มะลิอ่านดีกว่า\"",4,[M("sad","(อ่านเสียงสั่น) 'ชบา เธอม่ายผิด…'"),N("มะลิอ่านไม่จบประโยค แล้วกอดพี่สาวข้างบ้านไว้แน่น"),S("sad","…ม่ายผิด ชบาม่ายผิด")])]},
   S("happy","…ดอกชบา เด็ดให้มะลิ หนึ่งดอก ให้ผู้จัดการ หนึ่งดอก")]},
  {bg:"andaman",steps:G=>[N("ทะเลอันดามันตอนพระจันทร์เต็มดวง ชบายืนอยู่ที่ขอบน้ำ น้ำทะเลแตะแค่ข้อเท้า เธอยืนแบบนี้มาสิบนาทีแล้ว"),
   S("sad","…ชบาแล่นเรือใบได้ ทาน้ำมันนวมได้ ซ่อมทุกอย่างได้ …แต่ลงทะเลม่ายได้ ตั้งแต่คืนนั้น"),
   S("flustered","คืนนี้ จะลอง ถ้าผู้จัดการยืนอยู่ตรงนี้"),
   {n:"nar",t:"จะทำยังไง?",choice:[
    C("เดินลงน้ำไปก่อนถึงเอว แล้วยื่นมือให้",4,[N("ชบาจับมือคุณ เดินลงทีละก้าว น้ำถึงเข่า ถึงเอว ถึงอก มือเธอบีบแน่นจนเจ็บ"),N("แล้วเธอก็ปล่อยมือ เอนตัวลอยบนหลัง ตามองพระจันทร์"),S("sad","…ลอยได้ ยังจำได้"),S("happy","ทะเล ม่ายใช่คืนนั้นแล้ว")]),
    C("\"ไม่ต้องรีบ ยืนตรงนี้ด้วยกันก่อน\"",4,[N("สองคนยืนในน้ำตื้นจนคลื่นซัดเข้าออกร้อยครั้ง ครั้งที่ร้อยเอ็ด ชบาก้าวลงไปเอง"),N("เธอว่ายออกไปสิบเมตร แล้วหันกลับมาโบกมือ"),S("happy","…ยังว่ายเก่งกว่ามะลิ")])]},
   S("flustered","ม่ายต้องบอกใคร …บอกพี่ได้ พี่จะร้อง")]},
  {bg:"ring",steps:G=>[N("คืนก่อนไฟต์ใหญ่ พี่ชายของชบาโทรมา ชบาเปิดลำโพงให้คุณฟังด้วย"),
   BR("ชบา พี่มีอย่างเดียวจะขอ ไฟต์พรุ่งนี้ อย่าชกแทนพี่ สิบกว่าปีแล้วที่เอ็งชกแทนพี่ พี่เดินได้แล้ว พี่ซ่อมเรือได้แล้ว"),
   BR("ชกให้ตัวเองสักครั้ง ชกเพราะชอบ ไม่ใช่เพราะพี่ขาไม่ดี"),
   S("sad","…ชบา ม่ายรู้วิธี ชกให้ตัวเอง"),
   {n:"nar",t:"ชบาหันมามองคุณ",choice:[
    C("\"พรุ่งนี้ยืนมุมให้ ชกยกแรกเพื่อดูว่าตัวเองชอบอะไรในมวย\"",5,[S("sad","…ชอบอะไร"),S("flustered","ชอบตอนศอกเข้าจังหวะ เหมือนคลื่นเข้าหาด …ชอบตอนนั้น")]),
    C("\"ถามตัวเองว่าทำไมยังชกอยู่ ถ้าไม่ต้องชกแทนใครแล้ว\"",5,[S("sad","…เพราะเวทีคือที่เดียว ที่ชบาม่ายต้องซ่อมอะไร แค่ชก"),S("happy","…ชกเพราะชอบ")])]},
   N("คืนไฟต์ พี่ชายยืนอยู่ที่มุมเวทีข้างคุณ ไม้ค้ำพิงเชือก ชบาชกห้ายกเต็ม ทุกศอกเข้าจังหวะเหมือนคลื่นเข้าหาด"),
   N("ระฆังสุดท้าย ชบาไม่ได้มองไปที่พี่ชายเป็นคนแรก เธอยกมือขึ้น มองท้องฟ้าผ่านหลังคาเวที แล้วยิ้ม"),
   S("happy","…ครั้งนี้ ชบาชกให้ชบา"),
   S("flustered",rgdYL(G,c,"…แล้วก็ ให้คนที่ม่ายต้องซ่อม นิดหนึ่ง","…ขอบใจที่ยืนมุม")),N("(เนื้อเรื่องของชบาครบทั้งเจ็ดบท)")]}],
 fest:[
  ["sports","sportsday",G=>[N("งานกีฬาสีอำเภอ ชบาถูกมะลิลากมาลงแข่งชักเย่อ ยืนท้ายแถว สีหน้าเหมือนจะไปชกไฟต์ชิง"),
   S("flustered","…ม่ายเคยเล่น"),
   {n:"nar",t:"ชักเย่อรอบชิง",choice:[
    C("ยืนต่อท้ายชบา ดึงเชือกด้วยกัน",4,[N("ชบาดึงเชือกเป็นจังหวะเหมือนดึงอวน 'ฮึบ' ทุกสองวินาที ทั้งแถวดึงตามจังหวะเธอ สีชมพูชนะขาด"),S("happy","…เหมือนดึงอวนกับพ่อ หรอย")]),
    C("เชียร์ข้างสนามเสียงดังที่สุด",3,[N("ชบาหันมามองคุณครั้งเดียวตอนเชือกตึงที่สุด แล้วดึงจนทีมตรงข้ามล้มทั้งแถว"),M("happy","พี่ชบาชนะเพราะผู้จัดการเชียร์ค่ะ~!"),S("flustered","…ม่ายใช่ …ใช่")])]}]],
  ["loy","loy_night",G=>[N("คืนลอยกระทง ชบาประกอบกระทงจากกาบมะพร้าวเหมือนที่ไชยา แข็งแรงจนน่าจะลอยถึงอ่าวไทย"),
   S("happy","…ตอนเด็ก คิดว่าไฟกระทงคือดาวตก ตอนนี้ก็ยังคิด"),
   {n:"nar",t:"จะขออะไร?",choice:[
    C("\"ขอให้ชบาไม่ต้องซ่อมอะไรอีก\"",4,[S("flustered","…ขอแปลก"),S("happy","…แต่ดี ชบาขอเหมือนกัน")]),
    C("ลอยกระทงด้วยกัน แล้วนับไฟที่ลอยไปเหมือนนับดาวตก",4,[N("นับได้ร้อยสามสิบเจ็ดดวง ชบาไม่ได้นับผิดสักดวง"),S("happy","…ร้อยสามสิบเจ็ด ขอได้ร้อยสามสิบเจ็ดข้อ")])]}]],
  ["newyear","newyear",G=>[N("คืนส่งท้ายปี ชบาพาคุณขึ้นไปนั่งบนหลังคาค่าย ที่ที่เธอปีนขึ้นไปผูกเชือกตอนพายุ"),
   S("happy","…ที่นี่ เห็นพลุทั้งเมือง ม่ายมีใครรู้"),
   {n:"nar",t:"สาม… สอง… หนึ่ง…",choice:[
    C("\"สวัสดีปีใหม่ ชบา\"",4,[S("flustered","…สวัสดีปีใหม่"),S("happy","ปีนี้ …จะพูดวันละสามสิบเอ็ดคำ")]),
    C("ส่งผ้าห่มให้ แล้วนั่งพิงกัน",4,[N("ชบาพิงไหล่คุณตั้งแต่พลุลูกแรกจนลูกสุดท้าย ไม่ได้พูดสักคำ"),S("happy","…ปีใหม่ ม่ายต้องแหลง")])]}]],
  ["songkran","songkran",G=>[N("สงกรานต์ ชบาพาคุณบินไปภูเก็ต พ่อ แม่ พี่ชาย นั่งรอที่ร้านซ่อมเรือ ขันน้ำวางเรียงสามใบ"),
   S("happy","…รดน้ำพ่อแม่ แล้วรดพี่ พี่ขอให้รดหัวด้วย พี่บอกว่าเย็น"),
   {n:"npc",who:"พ่อชบา",t:"…มือนิ่ง ดี"},BR("พ่อชมแค่นั้นทั้งปี ผู้จัดการได้ไปสองครั้งแล้ว"),
   {n:"nar",t:"จะทำยังไง?",choice:[
    C("รดน้ำพ่อชบาด้วยสองมือนิ่ง ๆ",4,[{n:"npc",who:"พ่อชบา",t:"…ดี ดี"},S("happy","…สองคำ พ่อชมสองคำ")]),
    C("เล่นน้ำกับพี่ชายหน้าร้าน",4,[N("พี่ชายฉีดน้ำจากเก้าอี้หน้าร้านแม่นยำทุกนัด ชบาฉีดคืน แม่หัวเราะจนต้องนั่ง"),BR("น้องพี่หัวเราะ! ผู้จัดการเห็นไหม!"),S("flustered","…ม่ายได้หัวเราะ")])]}]]],
 anniv:[
  [13,"camp_night",G=>[N("สามเดือน ชบาสอดซองจดหมายใต้ประตูห้องคุณ ไม่มีจดหมายข้างใน มีแค่น็อตตัวเล็กหนึ่งตัว"),
   S("flustered","(เช้ามาเจอกัน) …น็อตเก้าอี้ ตัวที่ซ่อมคืนนั้น เก็บไว้"),S("happy","…สามเดือน ม่ายหลวม")]],
  [26,"food",G=>[N("ครึ่งปี ชบาทำข้าวยำเต็มโต๊ะ น้ำบูดูจากไหของแม่ ผักเก้าอย่างที่ไปหาซื้อเองตั้งแต่ตีห้า"),
   S("happy","…ข้าวยำของแม่ แม่ทำให้พ่อ วันครบครึ่งปีที่แต่งงาน แม่บอก"),
   {n:"nar",t:"ข้าวยำรสเป็นยังไง?",choice:[C("\"หรอยมาก\"",4,[S("flustered","…แหลงใต้ชัดแล้ว แม่ต้องชอบ")]),C("กินจนหมดจาน แล้วถามสูตร",3,[S("happy","…สูตรแม่ ม่ายบอกใคร …บอกผู้จัดการ")])]}]],
  [52,"andaman",G=>[N("ครบหนึ่งปี ชบาเช่าเรือใบลำเล็กที่อ่าวพังงา ลมพอดี ทะเลนิ่ง"),
   N("กลางอ่าว เธอปล่อยใบลง ให้เรือลอยนิ่ง แล้วกระโดดลงน้ำ ว่ายรอบเรือหนึ่งรอบ"),
   S("happy","…หนึ่งปี ทะเลม่ายน่ากลัวแล้ว"),S("flustered","ลงมาไหม …ชบาจับไว้"),
   {n:"nar",t:"จะทำยังไง?",choice:[C("กระโดดลงไปว่ายด้วยกัน",4,[N("สองคนลอยหงายข้างเรือ มองท้องฟ้า ชบาจับมือคุณไว้ตลอด"),S("happy","…ดี")]),C("นั่งบนเรือ ถือเชือกใบให้นิ่ง",4,[S("happy","…มือนิ่ง ใบนิ่ง ชบาว่ายได้ไกล"),N("ชบาว่ายรอบเรือสามรอบ ทุกรอบหันมาดูว่าคุณยังอยู่")])]}]]],
 cards:{
  rgd_cb_n:{r:"N",t:"รั้วที่ม่ายโยก",hint:"อ่านบทแรกของชบา",bg:"camp_day",need:G=>!!G.seen.rgd_chaba_ms_0,steps:[N("รั้วหลังค่าย มีกระดาษแผ่นเล็กติดเทปไว้ ลายมือชบา: 'ม่ายต้องซ่อม จนกว่าพังจริง'"),S("flustered","…มะลิถ่ายรูปไปแล้ว ส่งทั้งค่าย")]},
  rgd_cb_r1:{r:"R",t:"เหนื่อย",hint:"ชบาบอกคำว่าเหนื่อยครั้งแรก",bg:"night_south",need:G=>!!G.seen.rgd_chaba_ms_1,steps:[N("ห้องพักนักกีฬาหลังไฟต์ ชบาหลับพิงไหล่ ผ้าพันมือขวาแกะไปครึ่งเดียว"),S("flustered","…ม่ายต้องถ่ายรูป")]},
  rgd_cb_r2:{r:"R",t:"แมวชื่อซ่อม",hint:"ชบารับแมวจรมาเลี้ยง",bg:"camp",need:G=>!!G.seen.rgd_chaba_ms_2,steps:[N("แมวสีสามขาหลังกะเผลกนิด ๆ นอนบนตักชบาที่ระเบียงหอ เธอไม่ขยับมาหนึ่งชั่วโมงแล้ว"),S("happy","…ซ่อม นอน ม่ายต้องปลุก")]},
  rgd_cb_sr:{r:"SR",t:"สามสิบก้าว",hint:"พี่ชายของชบาเดินมาดูเธอชก",bg:"ring",need:G=>!!G.seen.rgd_chaba_ms_3,steps:[N("ทางเดินจากประตูเวทีถึงที่นั่งแถวหน้า พี่ชายของชบาเดินด้วยไม้ค้ำ ก้าวที่สามสิบ เขาหันไปยกนิ้วโป้งให้น้องสาวบนเวที"),BR("สามสิบก้าว! พี่นับเอง!"),S("happy","…ชบาก็นับ")]},
  rgd_cb_ssr:{r:"SSR",t:"ชบาชกให้ชบา",hint:"บทสุดท้ายของชบา",bg:"ring",need:G=>!!G.seen.rgd_chaba_ms_6,steps:[N("ระฆังสุดท้าย ชบายกมือ มองขึ้นไปบนหลังคาเวที ยิ้มกว้างที่สุดที่ใครเคยเห็น พี่ชายยืนพิงเชือกมุมแดงด้วยไม้ค้ำ"),S("happy","…ครั้งนี้ ชบาชกให้ชบา"),BR("เห็นไหม! น้องพี่ยิ้มเป็น!")]}}});}

/* v1.91.235 (Man): อลิเซีย — famous for her face, works harder than anyone so people remember her fists. Her arc: four hundred
   unposted 2 a.m. clips, the torn hand wraps from the Lopburi market, firing the manager who told her to smile, Rin and the Lopburi
   line, her mother's own unfinished dream, smiling only when she means it, and a channel of her own: "fists, not face".
   Polite central Thai, slipping into English when flustered. */
{const c="alicia",A=rgdS(c),N=rgdN,C=(t,n,then)=>rgdC(c,t,n,then),R=(f,t)=>({n:"rin",f,t}),MOM=t=>({n:"npc",who:"แม่ของอลิเซีย",t});
rgdRegister(c,{
 chats:[
  {id:"ald_clips",x:[
   ["ตีสองแล้ว ฉันยังตัดคลิปซ้อมอยู่ค่ะ ไม่ได้นอนไม่หลับนะ แค่… ทำงาน",[["คลิปอะไรเหรอ",1,"ซ้อมเตะเมื่อเช้า ตัดให้เห็นสะโพกหมุนชัด ๆ …ไม่ได้จะโพสต์หรอก"],["นอนได้แล้ว",1,"Five more minutes. …สิบนาที"],["ส่งมาดูบ้างสิ",2,"…ส่งแล้ว ดูคนเดียวนะคะ ห้ามส่งต่อ"]]],
   ["ในเครื่องมีคลิปแบบนี้สี่ร้อยกว่าคลิป ไม่เคยโพสต์สักคลิป",[["ทำไมไม่โพสต์",2,"…เพราะทุกครั้งที่โพสต์ คอมเมนต์จะพูดถึงหน้าฉัน ไม่ใช่เตะ"],["สี่ร้อยเยอะมาก",1,"สี่ร้อยสิบเจ็ดค่ะ นับเมื่อวาน"],["เก็บไว้ดูเองก็ดี",0,"…ก็ใช่"]]],
   ["คลิปที่ส่งไป …เตะมันโอเคไหมคะ ถามแบบโค้ชนะ ไม่ใช่แบบแฟนคลับ",[["สะโพกหมุนสวยมาก",2,"…นั่นแหละที่อยากได้ยินค่ะ"],["ดีมาก",1,"ดีมากแบบไหนคะ ละเอียดหน่อย"],["น่ารักดี",0,"…ถามเรื่องเตะค่ะ ไม่ใช่เรื่องน่ารัก"]]]]},
  {id:"ald_wraps",x:[
   ["ผ้าพันมือคู่นี้ขาดไปครึ่งหนึ่งแล้ว แต่ฉันพกทุกไฟต์",[["คู่แรกเหรอ",2,"…ใช่ค่ะ ซื้อเองตอนสิบห้า ด้วยเงินร้องเพลงที่ตลาดลพบุรี"],["ซื้อใหม่ไหม",0,"มีคู่ใหม่ค่ะ คู่นี้ไม่ได้ไว้ใช้"],["ดูมีเรื่องเยอะนะ",1,"เยอะค่ะ ไว้เล่า"]]],
   ["ตอนสิบห้า ฉันร้องเพลงข้างแผงลิงที่ศาลพระกาฬ ได้วันละสามร้อย",[["ลิงแย่งเงินไหม",1,"แย่งค่ะ! แย่งกล่องใส่เงินไปสองครั้ง ฮ่า ๆ"],["ร้องเพลงตั้งแต่เด็กเลย",2,"ร้องเพราะอยากซื้อผ้าพันมือ ไม่ได้อยากเป็นนักร้องเลยค่ะ"],["เก่งนะ",0,"…ขอบคุณค่ะ"]]],
   ["ตลกไหมคะ ฉันร้องเพลงเพื่อได้ชกมวย แล้วตอนนี้ค่ายเพลงอยากให้ฉันเลิกชกเพื่อร้องเพลง",[["เธอเลือกได้ทั้งสองอย่าง",2,"…ฉันกำลังเรียนรู้ว่าเลือกได้ค่ะ"],["ตลกร้ายนะ",1,"ร้ายมากค่ะ"],["ร้องเพลงรายได้ดีกว่า",0,"…ฉันไม่ได้ถามเรื่องรายได้"]]]]},
  {id:"ald_smile",x:[
   ["วันนี้ทีมถ่ายแบบสั่งให้ยิ้มสี่สิบครั้ง ฉันนับค่ะ",[["ยิ้มไปกี่ครั้ง",1,"ยิ้มจริงศูนย์ ยิ้มปลอมสี่สิบ"],["ไม่อยากยิ้มก็ไม่ต้อง",2,"…ไม่มีใครเคยบอกฉันแบบนี้ในกองถ่าย"],["ยิ้มสวยนี่",0,"…ใช่ ปัญหาก็อยู่ตรงนั้นแหละค่ะ"]]],
   ["คนชอบบอกว่าฉันยิ้มน้อย ทั้งที่ฉันยิ้มบนเวทีทุกครั้งที่ชนะ",[["ยิ้มตอนชนะคือยิ้มจริง",2,"…ใช่ค่ะ ยิ้มแบบนั้นไม่มีใครสั่งได้"],["ยิ้มบ่อย ๆ ก็ดี",0,"…ไม่ค่ะ"],["เขาไม่ได้ดูมวย",1,"ไม่ดูค่ะ ดูแต่รูป"]]],
   ["…ที่ค่ายคุณ ไม่มีใครสั่งให้ฉันยิ้มเลยนะคะ แปลกดี",[["เพราะเธอยิ้มเองอยู่แล้ว",2,"…เหรอคะ เมื่อไหร่ ไม่จริงหรอก"],["ที่นี่ไม่ใช่กองถ่าย",1,"…ใช่ค่ะ ที่นี่คือที่ซ้อม"],["ยิ้มให้หน่อยสิ",0,"…นั่นแหละที่ฉันไม่ชอบ"]]]]},
  {id:"ald_manager",x:[
   ["ค่ายเพลงส่งตารางเดือนหน้ามา ถ่ายแบบสิบสองวัน ซ้อมสามวัน มิ้นท์ส่งต่อมาพร้อมสติกเกอร์ขอโทษสามอัน",[["สลับกันไม่ได้เหรอ",2,"…ฉันกำลังจะถามเขาแบบนั้นแหละค่ะ ให้กำลังใจหน่อย"],["งานเยอะดีนะ",0,"เยอะค่ะ ไม่ดี"],["บอกเขาว่าไม่",1,"ฉันบอกแล้ว ค่ายเพลงบอกว่าเดี๋ยวคุยกัน"]]],
   ["คุณกฤตเคยบอกว่าข้อ 14.3 \"มาตรฐานวงการ\" …ตอนนี้ฉันอ่านทุกสัญญาเองแล้วค่ะ",[["เก่งขึ้นเยอะเลย",2,"…รินสอนค่ะ คิดค่าเรียนเป็นขนมชาววัง"],["อ่านไหวเหรอ",1,"ไหวค่ะ ช้าหน่อย แต่ไม่มีใครหลอกได้อีกแล้ว"],["ให้มิ้นท์อ่านก็ได้",0,"มิ้นท์อ่านแล้วร้องไห้ค่ะ ตัวหนังสือเล็กเกิน"]]],
   ["ถ้าค่ายเพลงไม่ยอมลดงานถ่ายแบบ ฉันต้องต่อรองเอง ทำได้เหรอคะ",[["ได้ แล้วรินช่วยได้",2,"…รินคิดค่าอ่านเป็นขนมชาววัง ยุติธรรมดีค่ะ"],["ค่ายช่วยได้",2,"…ขอบคุณค่ะ ไม่ได้ขอให้ช่วยนะ แค่ถาม"],["ยากนะ",0,"…รู้ค่ะ"]]]]},
  {id:"ald_rin",x:[
   ["รินบอกว่าหมัดซ้ายฉันช้ากว่าหมัดขวา 0.04 วินาที เธอวัดด้วยกล้องโทรศัพท์",[["รินละเอียดมาก",1,"ละเอียดจนน่ากลัวค่ะ"],["แก้ได้ไหม",2,"แก้ได้ค่ะ ฉันซ้อมซ้ายเพิ่มสามร้อยครั้ง …อย่าบอกรินว่าฉันฟัง"],["0.04 น้อยนิดเดียว",0,"บนเวทีมันคือหมัดโดนหรือไม่โดนค่ะ"]]],
   ["ลพบุรีสองคนในค่ายเดียว ฉันใช้ความรู้สึก รินใช้ตัวเลข",[["รวมกันแล้วเก่งสุด",2,"…รินคงพูดว่า 'ตามสถิติ' ใช่ค่ะ"],["ใครถูกกว่า",0,"ไม่มีใครถูกค่ะ ต้องใช้ทั้งคู่"],["ทะเลาะกันบ่อยไหม",1,"ทุกวันค่ะ แต่ทะเลาะแล้วเก่งขึ้นทั้งคู่"]]],
   ["วันนี้รินยอมรับว่าเตะต่ำของฉันทำนายไม่ได้ รินพูดเหมือนเป็นคำด่า แต่ฉันรู้ว่าเป็นคำชม",[["จากรินนั่นคือชมสูงสุด",2,"…ใช่ค่ะ ฉันจดไว้แล้ว"],["รินชมยากนะ",1,"ยากกว่าครูแดงค่ะ"],["ด่าหรือชมกันแน่",0,"ชมค่ะ! ฟังไม่ออกเหรอคะ"]]]]},
  {id:"ald_mom",x:[
   ["แม่โทรมาบอกว่าดูไลฟ์ซ้อมทุกวัน แม่ดูผ่านจอมาสิบปีแล้วค่ะ",[["แม่ไม่เคยมาดูสด ๆ เลยเหรอ",2,"…แม่บอกว่ากลัวลูกเสียสมาธิ ฉันคิดว่าแม่กลัวเห็นฉันเจ็บ"],["แม่ภูมิใจแน่",1,"…แม่ไม่ค่อยพูดค่ะ แม่แค่ดู"],["ดีจังมีคนดูทุกวัน",1,"ดีค่ะ แต่อยากให้แม่มานั่งข้างเวทีสักครั้ง"]]],
   ["แม่เคยเป็นแดนเซอร์หลังเวทีคอนเสิร์ตตอนสาว ๆ ไม่เคยได้ยืนหน้าเวทีเลย",[["เธอได้ยืนแทนแม่แล้ว",2,"…ฉันไม่เคยคิดแบบนั้น แม่ก็ไม่เคยพูด"],["แม่เต้นเก่งไหม",1,"เก่งกว่าฉันค่ะ ฉันได้ยินคนเล่า"],["เลยผลักดันเธอเหรอ",1,"…ไม่ค่ะ แม่ไม่เคยผลัก แม่ยืนดูเฉย ๆ"]]],
   ["ถ้าฉันชวนแม่มาดูไฟต์ แม่จะมาไหมคะ",[["ลองชวนสิ",2,"…จะลองค่ะ ถ้าแม่มา คุณต้องนั่งข้างแม่"],["คงมานะ",1,"…หวังว่าค่ะ"],["แม่ดูไลฟ์ก็พอแล้ว",0,"…ไม่พอค่ะ"]]]]},
  {id:"ald_desserts",x:[
   ["ขนมชาววังจากร้านเก่าแถวตลาดน้อย ฉันซื้อมาฝากทั้งค่าย",[["ชอบขนมไทยเหรอ",1,"ชอบค่ะ ต้องตั้งใจทำ ไม่มีทางลัด เหมือนมวย"],["ขอบใจนะ",2,"…ชิ้นลูกชุบของคุณ ฉันเลือกสีเอง"],["หวานไปไหม",0,"…ไม่หวานค่ะ กำลังดี"]]],
   ["ตอนเป็นไอดอล ทีมห้ามกินขนม กลัวอ้วน ฉันเลยแอบกินในห้องน้ำ",[["ตอนนี้กินได้เต็มที่แล้ว",2,"…ใช่ค่ะ ฉันชกรุ่นที่กินขนมได้ ฮ่า"],["แอบในห้องน้ำเลยเหรอ",1,"ห้องน้ำโรงแรมห้าดาวค่ะ อย่างน้อยหรู"],["น่าสงสาร",1,"…ไม่ต้องสงสารค่ะ ขนมอร่อยกว่าเดิมเพราะแอบ"]]],
   ["ป้าแดงขอสูตรลูกชุบ ฉันไม่มีสูตร ฉันแค่ซื้อเก่ง",[["งั้นไปเรียนทำด้วยกัน",2,"…เรียนทำขนม? กับคุณ? …ก็ได้ค่ะ ไม่ได้ตื่นเต้นนะ"],["ซื้อเก่งก็เป็นทักษะ",1,"ทักษะสำคัญค่ะ"],["ป้าแดงต้องผิดหวัง",0,"…ฉันจะซื้อเพิ่มให้ป้าแดง"]]]]},
  {id:"ald_boat",x:[
   ["คืนนี้ล่องเรือรอบเกาะเมืองอีกรอบ ไม่มีใครถ่าย ไม่มีใครไลฟ์",[["ไปด้วยได้ไหม",2,"…ฉันจองไว้สองที่แล้วค่ะ ไม่ได้จองเผื่อนะ ก็แค่จองสอง"],["สนุกนะ",1,"สงบค่ะ ไม่ใช่สนุก"],["ไปบ่อยไหม",1,"ทุกครั้งที่อยากหายไปจากจอ"]]],
   ["บนเรือ ฉันไม่ต้องเป็นอลิเซียค่ะ เป็นใครก็ได้",[["งั้นคืนนี้เป็นใคร",2,"…เป็นเด็กลพบุรีที่ร้องเพลงข้างแผงลิง"],["เป็นตัวเองนั่นแหละ",2,"…ตัวเองแบบไหนคะ ฉันกำลังหาอยู่"],["ไม่ต้องเป็นใครเลย",1,"…ก็ดีค่ะ"]]],
   ["คนขับเรือจำฉันไม่ได้ เขาบอกว่าหน้าคุ้น ๆ เหมือนดาราคนหนึ่ง",[["แล้วตอบว่าไง",1,"ฉันบอกว่าเป็นนักมวยค่ะ เขาบอกว่าไม่เหมือน ฮ่า"],["ดีจังไม่มีใครจำได้",2,"…ดีค่ะ ดีมาก"],["บอกเขาไปเลย",0,"ไม่ค่ะ"]]]]},
  {id:"ald_song",x:[
   ["เพลงที่ฉันเลือกเองครั้งนั้น ฉันแต่งต่อแล้วนะคะ ไม่ได้บอกใคร",[["ร้องให้ฟังหน่อย",2,"…ท่อนแรกเท่านั้นนะคะ ส่งเสียงไปแล้ว ห้ามเปิดดัง"],["เพลงเกี่ยวกับอะไร",1,"เกี่ยวกับมือ ไม่ใช่หน้าค่ะ"],["จะปล่อยไหม",1,"ยังค่ะ ยังไม่พร้อม"]]],
   ["ค่ายเพลงบอกว่าเพลงนี้ขายไม่ได้ ไม่มีท่อนฮุคให้คนเต้น",[["ไม่ต้องขายก็ได้",2,"…ร้องให้คนที่อยากฟังก็พอ ใช่ไหมคะ"],["เพิ่มฮุคสิ",0,"…ไม่ค่ะ"],["ค่ายเพลงไม่เข้าใจ",1,"ไม่เข้าใจตั้งแต่ปีแรกค่ะ"]]],
   ["ท่อนสุดท้ายยังไม่มี ฉันเขียนแล้วลบมาสองเดือน",[["ไม่ต้องรีบ",2,"…ท่อนสุดท้ายต้องจริงที่สุดค่ะ เลยยาก"],["ช่วยคิดไหม",1,"…ห้ามค่ะ เพลงนี้ต้องเป็นของฉัน"],["ลองเขียนอะไรก็ได้",0,"…ไม่ได้ค่ะ"]]]]},
  {id:"ald_lopburi",x:[
   ["ยิมเก่าที่ลพบุรีจะปิดแล้วค่ะ ลุงหมัดอายุเจ็ดสิบห้าแล้ว",[["ลุงหมัดคือใคร",2,"ครูคนแรกค่ะ คนเดียวที่บอกฉันตอนสิบห้าว่า 'หน้าสวยไม่ช่วยตอนโดนต่อย'"],["ไปเยี่ยมกันไหม",2,"…ไปค่ะ ฉันจะซื้อขนมไปฝาก"],["ยิมเก่าปิดเยอะนะ",0,"…ใช่ค่ะ"]]],
   ["ลุงหมัดเป็นคนเดียวที่ไม่เคยถ่ายรูปกับฉันเลย แม้ฉันจะดังแล้ว",[["เพราะเขาเห็นเธอเป็นนักมวย",2,"…ใช่ค่ะ ฉันเพิ่งเข้าใจ"],["แปลกนะ",1,"ลุงไม่มีมือถือค่ะ"],["น่าเสียดาย",0,"ไม่เสียดายค่ะ"]]],
   ["ถ้ายิมปิด ฉันจะซื้อป้ายชื่อยิมเก็บไว้",[["ซื้อทั้งยิมเลยไหม",2,"…คุณพูดเล่นใช่ไหมคะ ฉันกำลังคิดจริงจัง"],["ป้ายก็มีความหมายนะ",1,"ป้ายไม้ เขียนมือค่ะ"],["เก็บไว้ทำไม",0,"…เพราะอยากเก็บ"]]]]},
  {id:"ald_words",x:[
   ["ทำไมฉันพูดอังกฤษปนเวลาเขิน คุณสังเกตไหมคะ",[["สังเกตตั้งแต่แรก",2,"…Oh no. ตั้งแต่แรกเลย?"],["ไม่สังเกตเลย",0,"…ดีค่ะ"],["น่ารักดี",1,"ไม่ได้ตั้งใจให้น่ารักค่ะ!"]]],
   ["ตอนเป็นไอดอล ทีมให้พูดอังกฤษเวลาไลฟ์ ดูอินเตอร์ ตอนนี้มันติดเวลาเขิน",[["ใช้เป็นสัญญาณเขินก็ดีนะ",2,"…แบบนั้นคุณก็จับได้ทุกครั้งสิคะ ไม่ยุติธรรม"],["เลิกได้ไหม",1,"พยายามค่ะ"],["ตลกดี",0,"…"]]],
   ["วันนี้ฉันพูดไทยล้วนกับคุณได้ทั้งวัน แปลว่าฉันไม่เขินเลยนะคะ",[["จริงเหรอ",1,"จริงค่ะ …totally."],["เพิ่งหลุดไปเมื่อกี้",2,"…ไม่นับค่ะ!"],["เก่งมาก",1,"Thank— ขอบคุณค่ะ"]]]]},
  {id:"ald_fans",x:[
   ["แฟนคลับคนหนึ่งเขียนจดหมายมาบอกว่าเลิกเชียร์ฉันแล้ว เพราะฉันตัดผมสั้น",[["เสียใจไหม",1,"…นิดหนึ่งค่ะ เขาเชียร์มาห้าปี"],["ผมสั้นเหมาะกับชกมวย",2,"เหมาะค่ะ ไม่ต้องรวบ ไม่โดนดึง"],["ตัดทำไมล่ะ",0,"…เพราะอยากตัดค่ะ"]]],
   ["แต่มีอีกคนเขียนมาบอกว่าเริ่มเรียนมวยเพราะดูไฟต์ฉัน อายุสิบสาม",[["นั่นคือแฟนคลับที่สำคัญ",2,"…ใช่ค่ะ ฉันตอบจดหมายเด็กคนนั้นแล้ว สองหน้า"],["ดีใจด้วย",1,"ดีใจมากค่ะ"],["เด็กสิบสามยังเล็กนะ",0,"ฉันเริ่มสิบห้าค่ะ ไม่เล็ก"]]],
   ["ฉันอยากมีแฟนคลับแบบเด็กคนนั้นเยอะ ๆ มากกว่าคนที่ชอบผมยาว",[["มันจะเกิดขึ้น",2,"…ขอบคุณค่ะ ฉันจะทำให้มันเกิด"],["มีทั้งสองแบบก็ได้",1,"ได้ค่ะ แต่ฉันเลือกแบบแรก"],["คนชอบผมยาวก็ดี",0,"…"]]]]},
  {id:"ald_late",x:[
   ["นอนไม่หลับค่ะ ไม่ใช่เพราะคิดถึงใครนะ เพราะกาแฟ",[["กาแฟกี่แก้ว",1,"หนึ่งค่ะ ตอนสามโมงเช้า …กาแฟคงไม่ใช่สาเหตุ"],["งั้นคุยกันจนง่วง",2,"…ได้ค่ะ คุยเรื่องอะไรก็ได้ที่ไม่ใช่ฉัน"],["นอนได้แล้ว",0,"บอกแล้วว่านอนไม่หลับค่ะ"]]],
   ["เล่าเรื่องคุณบ้างสิคะ ฉันไม่รู้อะไรเกี่ยวกับคุณเลยนอกจากเรื่องค่าย",[["ชอบกินข้าวผัดตอนดึก",1,"…จดไว้แล้วค่ะ ไม่ได้จดนะ จำ"],["ตอนเด็กอยากเป็นนักบอล",2,"ตำแหน่งไหนคะ …ฉันจะไม่ล้อ"],["ไม่มีอะไรน่าเล่า",0,"มีสิคะ"]]],
   ["…ง่วงแล้วค่ะ ขอบคุณที่คุย ไม่ได้คุยเพราะเหงานะ",[["รู้แล้ว ฝันดี",2,"…ฝันดีค่ะ"],["เหงาก็ได้นะ",2,"…นิดหนึ่งค่ะ ฝันดี"],["บาย",0,"บายค่ะ"]]]]},
  {id:"ald_stage",x:[
   ["บนเวทีคอนเสิร์ตกับบนเวทีมวย ต่างกันตรงไหน คนชอบถาม",[["ตอบว่าไง",1,"คอนเสิร์ต คนดูอยากให้ฉันสวย เวทีมวย คู่ชกอยากให้ฉันล้ม ฉันชอบแบบหลัง"],["เวทีมวยจริงกว่า",2,"…ใช่ค่ะ บนเวทีมวยไม่มีใครแกล้งทำ"],["คอนเสิร์ตสนุกกว่า",0,"…สำหรับคนดูมั้งคะ"]]],
   ["แต่ช่วงก่อนเพลงสุดท้าย ตอนไฟดับหนึ่งวินาที ฉันชอบตอนนั้น",[["เพราะอะไร",2,"เพราะไม่มีใครเห็นหน้าฉัน …หนึ่งวินาทีที่ฉันเป็นแค่เสียง"],["มืดดี",1,"มืดดีค่ะ"],["แปลกนะ",0,"…"]]],
   ["คอนเสิร์ตครั้งหน้า ฉันจะให้ไฟดับนานขึ้น แล้วร้องเพลงที่ฉันแต่งเอง",[["จะไปดูแน่นอน",2,"…ยืนที่เดิมนะคะ ฉันจะหาเจอ"],["ค่ายเพลงยอมเหรอ",1,"ไม่ยอมค่ะ ฉันจะทำอยู่ดี"],["ดีมาก",1,"…ขอบคุณค่ะ"]]]]},
  /* when she is yours */
  {id:"ald_l1",need:G=>rgdL(G,c),x:[
   ["ฉันเปลี่ยนรูปโปรไฟล์ไลน์เป็นรูปมือ ไม่ใช่หน้า ใครถามก็ไม่บอกว่ามือใคร",[["มือใครล่ะ",2,"…มือที่ถือเป้าให้ฉันค่ะ ถามทำไม รู้อยู่แล้ว"],["ทำไมรูปมือ",1,"เพราะรูปหน้าฉันมีในอินเทอร์เน็ตเยอะแล้วค่ะ"],["รูปสวยดี",1,"…ขอบคุณค่ะ"]]],
   ["วันนี้มีนักข่าวถามว่าฉันมีแฟนไหม ฉันตอบว่า 'ไม่ใช่เรื่องที่เกี่ยวกับมวย'",[["ตอบดีมาก",2,"…แต่ฉันยิ้มตอนตอบ นักข่าวเลยรู้"],["บอกไปเลยก็ได้",1,"ยังค่ะ เดี๋ยวมันเป็นคอนเทนต์"],["ไม่ต้องบอกใคร",1,"ไม่บอกค่ะ …แต่ยิ้ม"]]],
   ["…ไม่มีอะไรค่ะ แค่อยากพิมพ์หาเฉย ๆ ไม่ต้องตอบก็ได้",[["ตอบอยู่ดี",2,"…I knew you would."],["คิดถึงเหมือนกัน",2,"…ฉันไม่ได้ถามนะคะ แต่ก็ดี"],["โอเค",0,"…ตอบแค่นั้น?"]]]]},
  {id:"ald_l2",need:G=>rgdL(G,c),x:[
   ["ฉันเขียนสัญญาฉบับใหม่ให้ค่ายเพลงแล้ว ไม่มีคำว่าตลอดไปสักคำ",[["ภูมิใจในตัวเธอ",2,"…รินช่วยอ่าน คุณช่วยเชียร์ ฉันเขียนเอง ทีมดีค่ะ"],["ค่ายเพลงยอมไหม",1,"ยอมค่ะ ฉันขู่ว่าจะไปค่ายเพลงอื่น ฮ่า"],["อ่านให้ฟังหน่อย",1,"สิบสองหน้าค่ะ จะอ่านให้ฟังก่อนนอนก็ได้"]]],
   ["ค่ายเพลงขอแก้ข้อเดียว ให้ฉันไลฟ์เดือนละครั้ง ฉันว่าก็ยุติธรรม",[["ไลฟ์ตอนซ้อมก็ได้นะ",2,"…ไลฟ์ตอนพันมือ ไม่มีเพลง ไม่แต่งหน้า ค่ายเพลงคงปวดหัว"],["ยอมง่ายไปไหม",1,"ฉันได้ข้อที่อยากได้หมดแล้วค่ะ ยอมข้อเดียวไม่เสียหาย"],["ดีแล้ว",0,"…ค่ะ"]]],
   ["รินบอกว่าฉันอ่านสัญญาเร็วขึ้นแล้ว จากสามคืนเหลือคืนเดียว",[["เก่งขึ้นจริง",2,"…ยังใช้ปากกาแดงด้ามเดิมค่ะ"],["รินช่วยเยอะ",1,"ช่วยค่ะ แต่ข้อสุดท้ายฉันเจอเอง"],["คืนเดียวก็ดึกอยู่ดี",0,"…ตีสองค่ะ เหมือนเดิม"]]]]},
  {id:"ald_l3",need:G=>rgdL(G,c),x:[
   ["แม่ถามว่าคุณกินอะไรได้บ้าง แม่จะทำกับข้าวรอ แม่ไม่เคยทำกับข้าวให้ใครที่ฉันพามาเลย",[["กินได้ทุกอย่าง",1,"…แม่จะทำทุกอย่างจริง ๆ นะคะ ระวัง"],["อยากกินฝีมือแม่ที่สุด",2,"…แม่ได้ยินแล้วคงร้องไห้ แม่ขี้แยแบบเงียบ ๆ"],["ไม่ต้องลำบาก",0,"แม่อยากลำบากค่ะ"]]],
   ["ตอนเด็ก แม่ทำข้าวไข่เจียวให้ฉันก่อนไปร้องเพลงที่ตลาดทุกวัน",[["อยากกินไข่เจียวสูตรแม่",2,"…ฉันจะบอกแม่ แม่จะทำใส่หมูสับเยอะ ๆ เหมือนตอนฉันเด็ก"],["แม่ดูแลดีนะ",1,"ดีค่ะ แบบเงียบ ๆ"],["ข้าวไข่เจียวธรรมดา",0,"…ไม่ธรรมดาค่ะ"]]],
   ["ฉันไม่เคยพาใครไปบ้านเลยนะคะ คุณคนแรก ไม่ได้บอกให้ตื่นเต้น",[["ตื่นเต้นอยู่ดี",2,"…ฉันก็ค่ะ"],["เป็นเกียรติมาก",1,"…ทางการไปค่ะ"],["บ้านอยู่ไหน",1,"ลพบุรีค่ะ ใกล้ศาลพระกาฬ ระวังลิง"]]]]},
  {id:"ald_l4",need:G=>rgdL(G,c),x:[
   ["ท่อนสุดท้ายของเพลงที่ฉันแต่ง ฉันเขียนได้แล้ว",[["ขอฟังได้ไหม",2,"…ฟังพร้อมคนอื่นที่คอนเสิร์ตค่ะ ฉันจะร้องครั้งแรกที่นั่น"],["เขียนว่าอะไร",1,"ไม่บอกค่ะ ต้องฟังเอง"],["ยินดีด้วย",1,"…ขอบคุณค่ะ"]]],
   ["ท่อนนั้นเกี่ยวกับคนที่เห็นมือฉันก่อนเห็นหน้า",[["รู้แล้วว่าใคร",2,"…อย่าพูดออกมา ฉันเขินแล้ว"],["ซึ้งมาก",1,"ยังไม่ได้ฟังเลยค่ะ!"],["ใครเหรอ",0,"…คุณจริงจังเหรอคะ"]]],
   ["คอนเสิร์ตครั้งหน้า ยืนที่เดิมนะคะ ตอนไฟดับฉันจะร้องท่อนนั้น",[["ยืนที่เดิมแน่นอน",2,"…ฉันจะไม่ชี้แล้ว แค่ร้อง"],["ถือแท่งไฟสีเธอไป",1,"…ชูเป็นจังหวะเหมือนเดิมนะคะ"],["ถ้าไปไม่ได้ล่ะ",0,"…ต้องได้ค่ะ"]]]]},
  {id:"ald_l5",need:G=>rgdL(G,c),x:[
   ["วันนี้ฉันยิ้มในรูปถ่ายโดยไม่มีใครสั่ง ช่างภาพตกใจมาก",[["เพราะอะไรถึงยิ้ม",2,"…เพราะคุณทำหน้าแปลก ๆ อยู่หลังกล้อง ไม่ต้องทำแบบนั้นอีกนะ …ทำได้"],["รูปออกมาสวยไหม",1,"สวยค่ะ แต่ฉันชอบเพราะมันจริง"],["ยิ้มบ่อย ๆ นะ",0,"…ไม่ต้องสั่งค่ะ"]]],
   ["คนในคอมเมนต์บอกว่ารูปนี้ฉันดูมีความสุข ไม่ได้บอกว่าสวยสักคน",[["ดีที่สุดเลย",2,"…ใช่ค่ะ ดีที่สุดตั้งแต่เคยโพสต์"],["สวยด้วยนะ",1,"…ไม่ต้องบอกค่ะ ไม่ได้ต้องการ …นิดหนึ่ง"],["คนเปลี่ยนแล้ว",1,"ฉันเปลี่ยนค่ะ คนตามมาเอง"]]],
   ["ฉันจะโพสต์รูปแบบนี้อีก ถ้ามีเหตุผลให้ยิ้มอีก",[["งั้นฉันถ่ายให้",2,"…ถ่ายตอนฉันไม่รู้ตัวนะคะ ไม่งั้นไม่จริง"],["ตามสบาย",1,"ค่ะ"],["โพสต์ทุกวันเลย",0,"ไม่ค่ะ"]]]]},
  {id:"ald_l6",need:G=>rgdL(G,c),x:[
   ["วันเกิดฉันตรงกับช่วงทานตะวันลพบุรีบาน ทุกปีทีมงานพาไปถ่ายรูปกับทุ่งทานตะวัน แต่ฉันไม่เคยได้ดูมันจริง ๆ",[["ปีนี้ไปดูเฉย ๆ กัน",2,"…ไม่ถ่ายสักรูปเลยนะคะ สัญญา"],["คงสวยมาก",1,"สวยค่ะ ในรูป"],["ถ่ายรูปก็ดีนี่",0,"…ค่ะ"]]],
   ["ตอนเด็กแม่ซื้อทานตะวันให้ดอกเดียวทุกวันเกิด แม่บอกว่ามันหันหาแดด เหมือนฉันหันหาเวที",[["ตอนนี้หันหาอะไร",2,"…ไม่บอกค่ะ คุณรู้อยู่แล้ว"],["แม่พูดถูก",1,"แม่พูดถูกเสมอค่ะ น่ารำคาญ"],["ทานตะวันสวยดี",0,"ค่ะ"]]],
   ["ปีนี้ขอวันที่สิบห้าทั้งวัน ไม่มีงาน ไม่มีซ้อม มีแค่คุณ",[["ได้ จองแล้ว",2,"…ฉันจองก่อนค่ะ เมื่อสามเดือนที่แล้ว"],["ซ้อมสักชั่วโมงไหม",0,"…ไม่ค่ะ"],["ไปไหนดี",1,"ทุ่งทานตะวันค่ะ ตอนเช้ามืด ก่อนคนมา"]]]]},
  {id:"ald_vs_rin",need:G=>{const L=(G.cal||[]).filter(x=>(x.a==="rin"&&x.b===c)||(x.a===c&&x.b==="rin"));const x=L[L.length-1];return !!x&&gameWeek(G)-(x.absWeek||0)<=2;},rep:12,x:[
   ["ชกกับรินจบแล้วค่ะ รินอ่านฉันได้แปดสิบเปอร์เซ็นต์ ส่วนอีกยี่สิบฉันทำให้รินงง",[["ยี่สิบนั้นคือความเป็นเธอ",2,"…ใช่ค่ะ รินก็บอกแบบนั้น ด้วยภาษาสถิติ"],["สนุกไหม",1,"สนุกค่ะ เหนื่อยสมองมากกว่าเหนื่อยตัว"],["ใครชนะ",0,"…สำคัญเหรอคะ"]]],
   ["หลังไฟต์ รินยื่นกระดาษให้ เป็นกราฟการเคลื่อนไหวของฉันทั้งห้ายก",[["รินให้ของขวัญแบบริน",2,"…ใช่ค่ะ ของขวัญที่ดีที่สุดในปีนี้"],["อ่านกราฟออกไหม",1,"ออกค่ะ ฉันถอยซ้ายเยอะไป"],["แปลกดีนะ",0,"…ไม่แปลกค่ะ"]]],
   ["ลพบุรีสองคน ค่ายเดียว ครูของเราคงภูมิใจ",[["แน่นอน",2,"…ฉันจะส่งกราฟไปให้ลุงหมัดดู ลุงคงอ่านไม่ออก ฮ่า"],["ซ้อมคู่กันบ่อย ๆ นะ",1,"ทุกวันพุธค่ะ"],["ดีมาก",0,"…ค่ะ"]]]]},
  {id:"ald_moved",need:G=>rgdIn(G,c)&&!!G.region.joined&&G.region.joined[c]!=null&&gameWeek(G)-(+G.region.joined[c]||gameWeek(G))<=6,x:[
   ["ห้องใหม่ไม่มีกระจกบานใหญ่ ฉันชอบค่ะ",[["ทำไมชอบ",2,"…เพราะไม่ต้องมองหน้าตัวเองตลอดเวลา"],["ซื้อกระจกให้ไหม",0,"ไม่ต้องค่ะ!"],["ห้องเล็กไปไหม",1,"เล็กกว่าคอนโดสิบเท่าค่ะ แต่อุ่นกว่า"]]],
   ["คืนแรก ฟ้ามาขอเซลฟี่ กะทิมาขอลายเซ็น รินมาขอข้อมูลส่วนสูง",[["ทุกคนตื่นเต้น",2,"…ฉันให้ทุกอย่างค่ะ ยกเว้นน้ำหนัก"],["รำคาญไหม",1,"ไม่ค่ะ แปลกดี ไม่มีใครขอให้ยิ้ม"],["ดังจริง ๆ นะ",0,"…ที่นี่ไม่ต้องดังค่ะ"]]],
   ["ป้าแดงตักข้าวให้ฉันเยอะกว่าทุกคน บอกว่าผอมไป",[["ป้าแดงห่วง",2,"…ไม่มีใครห่วงว่าฉันผอมไปเลยค่ะ ทุกคนห่วงว่าฉันอ้วน"],["กินให้หมดนะ",1,"หมดแล้วค่ะ ขอเพิ่มด้วย"],["ป้าแดงตักเยอะทุกคน",1,"…ให้ฉันคิดว่าพิเศษเถอะค่ะ"]]]]}],
 hearts:{
  30:G=>[{...N("ตีสองสิบห้า โทรศัพท์สั่น อลิเซียส่งคลิปมาหนึ่งคลิป ไม่มีข้อความ คลิปซ้อมเตะสามสิบวินาที ไม่แต่งหน้า ไม่มีเพลง"),bg:"camp_night"},
   N("ห้านาทีต่อมา ข้อความตามมา: 'ส่งผิดค่ะ' แล้วอีกนาทีต่อมา: 'ไม่ได้ส่งผิด'"),
   A("flustered","(โทรมา) …คลิปที่สี่ร้อยสิบแปด ฉันอยากให้มีคนดูสักคน แค่คนเดียว"),
   A("sad","ทุกคนที่ดูคลิปฉันดูหน้าฉันก่อน ฉันอยากรู้ว่ามีใครดูเตะฉันก่อนไหม"),
   {n:"nar",t:"จะพูดว่าอะไร?",choice:[
    C("\"วินาทีที่สิบสอง สะโพกหมุนช้ากว่าเตะแรกนิดหนึ่ง\"",3,[A("flustered","…คุณดูเตะจริง ๆ"),A("happy","วินาทีที่สิบสอง ฉันเหนื่อยค่ะ ไม่มีใครเคยจับได้ Thank you.")]),
    C("\"ดูไปสามรอบแล้ว ยังไม่ได้มองหน้าเลย\"",3,[A("flustered","…โกหกค่ะ"),A("happy","แต่เป็นคำโกหกที่ฉันอยากเชื่อ")])]},
   A("happy","…คลิปที่สี่ร้อยสิบเก้า พรุ่งนี้ จะส่งอีก")],
  85:G=>[{...N("อลิเซียวางกระดาษปึกหนึ่งบนโต๊ะ หัวกระดาษพิมพ์ว่า 'สัญญา' ลงชื่อเธอไว้แล้ว ช่องอีกฝั่งว่าง"),bg:"rooftop"},
   A("flustered","ไม่ใช่สัญญาจริงนะคะ ล้อเล่น …ครึ่งหนึ่ง"),
   N("ข้อ 1: ไม่มีใครต้องยิ้มถ้าไม่อยากยิ้ม · ข้อ 2: ดูมือก่อนหน้า · ข้อ 3: ไม่มีคำว่าตลอดไป · ข้อ 4: แต่มีคำว่าทุกวัน ต่ออายุอัตโนมัติ"),
   A("flustered","ข้อสี่… ฉันเขียนตอนตีสอง รินบอกว่าในทางกฎหมายมันคือตลอดไปแบบเนียน ๆ"),
   {n:"nar",t:"จะทำยังไง?",choice:[
    C("เซ็นชื่อในช่องว่าง",4,[A("happy","…เซ็นจริง"),A("flustered","ฉันจะเก็บไว้ในกระเป๋าเดียวกับผ้าพันมือคู่แรกค่ะ")]),
    C("\"ขอเพิ่มข้อ 5: ทุกวันที่สิบห้าธันวา เป็นวันของอลิเซียคนเดียว\"",4,[A("flustered","…คุณจำวันนั้นได้ทุกปีเลย"),A("happy","เพิ่มแล้วค่ะ ข้อห้า ลายมือคุณ")])]}]},
 ms:[
  {bg:"dorm_room",steps:G=>[N("ตีสองครึ่ง อลิเซียเปิดแล็ปท็อปให้ดู โฟลเดอร์ชื่อ 'ไม่โพสต์' คลิปสี่ร้อยสิบเจ็ดคลิปเรียงตามวันที่ ตั้งแต่สามปีก่อน"),
   A("sad","ทุกคลิปฉันตัดเอง ให้เห็นสะโพก เห็นเท้า เห็นการ์ด …แต่ทุกครั้งที่จะกดโพสต์ ฉันนึกถึงคอมเมนต์"),
   A("sad","'สวยจัง' 'แฟนหนูยัง' 'ชกทำไม เสียดายหน้า' …ไม่มีใครพูดถึงเตะเลยสักคน"),
   {n:"nar",t:"จะทำยังไง?",choice:[
    C("\"โพสต์คลิปเดียว คลิปที่เธอภูมิใจที่สุด แล้วปิดคอมเมนต์ไว้ก่อน\"",4,[A("flustered","…ปิดคอมเมนต์ได้ด้วยเหรอคะ I didn't know."),N("อลิเซียเลือกคลิปเตะต่ำสามสิบวินาที ไม่มีเพลง ไม่แต่งหน้า เขียนแคปชันว่า 'เตะต่ำ ซ้อมครั้งที่ 300' แล้วกดโพสต์ มือสั่น"),N("เช้ามา ยอดแชร์มากกว่าคลิปไอดอลทุกคลิป โค้ชมวยหลายค่ายแชร์ไปพร้อมข้อความว่า 'ดูสะโพก'")]),
    C("\"โพสต์เลย แล้วอ่านคอมเมนต์ด้วยกัน\"",4,[N("คลิปขึ้นตอนตีสามสิบห้า สิบนาทีแรก คอมเมนต์เรื่องหน้ายังมา แล้วจู่ ๆ ก็มีคอมเมนต์หนึ่ง: 'สะโพกหมุนแบบลพบุรี ครูใครคะ'"),A("happy","…คนแรกที่ถามเรื่องมวย ฉันจะตอบคนนี้คนเดียว")])]},
   A("happy",rgdYL(G,c,"…คลิปต่อไปฉันจะส่งให้คุณดูก่อนโพสต์นะคะ ช่วยดูสะโพกให้ด้วย","…ขอบคุณที่ดูเตะฉันก่อนดูหน้า"))]},
  {bg:"lopburi_monkeys",steps:G=>[N("ลพบุรี ยิมเก่าหลังศาลพระกาฬ ป้ายไม้เขียนมือ 'ยิมลุงหมัด' ลิงสามตัวนั่งบนหลังคาสังกะสี"),
   {n:"npc",who:"ลุงหมัด",t:"…อลิเซีย มาทำไม ยิมจะปิดแล้ว"},A("sad","มาส่งของค่ะลุง ขนมชาววังที่ลุงชอบ"),
   N("ลุงหมัดเปิดลิ้นชักโต๊ะไม้ หยิบใบเสร็จกระดาษเก่ากรอบออกมาหนึ่งใบ 'ผ้าพันมือ 1 คู่ 280 บาท ผู้ซื้อ: เด็กร้องเพลงหน้าแผงลิง'"),
   {n:"npc",who:"ลุงหมัด",t:"วันนั้นหนูจ่ายด้วยเหรียญห้าบาทห้าสิบหกเหรียญ ลุงเก็บใบเสร็จไว้ เพราะไม่เคยมีใครซื้อผ้าพันมือด้วยเงินร้องเพลง"},
   A("sad","…ลุงไม่เคยถ่ายรูปกับหนูเลย หนูนึกว่าลุงไม่ภูมิใจ"),
   {n:"npc",who:"ลุงหมัด",t:"ใคร ๆ ก็ถ่ายรูปหนู ลุงไม่ต้องถ่ายหรอก ลุงเห็นหมัดหนูทุกวันอยู่แล้ว"},
   {n:"nar",t:"อลิเซียหันมามองคุณ น้ำตาคลอ",choice:[
    C("\"ยิมนี้ปิดไม่ได้ ค่ายศิริชัยกับอลิเซียจะช่วยกันดูแล\"",4,[{n:"npc",who:"ลุงหมัด",t:"…ลุงแก่แล้ว"},A("happy","ลุงสอน หนูจ่ายค่าไฟ ค่ายช่วยหาเด็ก ลุงห้ามปฏิเสธนะคะ")]),
    C("ขอถ่ายรูปลุงกับอลิเซีย รูปแรก",4,[{n:"npc",who:"ลุงหมัด",t:"…รูปเดียวนะ ถ่ายมือก็พอ"},N("รูปที่ได้คือมือเหี่ยว ๆ ของลุงหมัด จับมือที่พันผ้าคู่เก่าขาดครึ่งของอลิเซีย"),A("flustered","…รูปที่ดีที่สุดที่ฉันเคยมีค่ะ")])]},
   A("happy","ผ้าพันมือคู่นี้ 280 บาท ห้าสิบหกเหรียญ …ฉันจะเล่าเรื่องนี้ทุกครั้งที่มีคนถามว่าฉันดังเพราะอะไร")]},
  {bg:"cafe",steps:G=>[N("ร้านกาแฟในกรุงเทพฯ ผู้บริหารค่ายเพลงของ Sportygal วางตารางงานบนโต๊ะ ถ่ายแบบยี่สิบวัน ซ้อมศูนย์วัน มิ้นท์นั่งข้างอลิเซีย กอดแฟ้มไว้แน่น"),
   {n:"npc",who:"ผู้บริหารค่ายเพลง",t:"มวยพักไว้ก่อนนะน้อง ช่วงนี้กระแสหน้าน้องกำลังมา ยิ้มเยอะ ๆ โพสต์เยอะ ๆ ปีหน้าค่อยว่ากัน"},
   A("sad","…ปีที่แล้วพี่ก็พูดแบบนี้ค่ะ"),
   N("อลิเซียหยิบปากกาแดงด้ามเดิมจากคืนที่อ่านสัญญานาคาลีกออกมาวางบนโต๊ะ มือนิ่ง"),
   {n:"nar",t:"อลิเซียหันมามองคุณ",choice:[
    C("\"เธอพูดเองได้ ฉันนั่งอยู่ตรงนี้\"",4,[A("happy","(หันไปหาผู้บริหารค่ายเพลง) พี่คะ ขอบคุณที่ดูแลวงมาห้าปี แต่ตารางของหนู ตั้งแต่วันนี้หนูกับมิ้นท์จัดเอง"),{n:"npc",who:"ผู้บริหารค่ายเพลง",t:"น้องจะทำเองได้ยังไง!"},{n:"npc",who:"มิ้นท์",img:"mint_flustered",t:"ด-ดิฉันอยู่ข้างอลิเซียค่ะ!"},A("happy","รินอ่านสัญญาให้ ค่ายศิริชัยช่วยเรื่องมวย หนูอ่านใจตัวเองค่ะ")]),
    C("เลื่อนตารางมาให้เธอ แล้วยื่นปากกาให้",4,[N("อลิเซียขีดเส้นแดงทับวันถ่ายแบบสิบห้าวัน เขียน 'ซ้อม' ทับลงไปทีละวัน"),A("happy","ห้าวันถ่ายแบบ สิบห้าวันซ้อม …ถ้าพี่ไม่ยอม หนูขอยุติสัญญาตามข้อ 9.2 ที่รินขีดไว้ให้ค่ะ")])]},
   A("flustered","…ฉันเพิ่งต่อรองกับค่ายเพลงเองเป็นครั้งแรก Oh my god. ฉันทำแล้วจริง ๆ"),
   A("happy","ไม่ได้กลัวนะคะ …กลัวนิดหนึ่ง แต่โล่งมากกว่า")]},
  {bg:"lopburi_monkeys",steps:G=>[N("ลานซ้อมยิมลุงหมัด วันอาทิตย์ อลิเซียกับรินซ้อมคู่ให้เด็กลพบุรีสิบคนดู รินตั้งกล้องสามตัว อลิเซียไม่สนใจกล้องเลย"),
   R("happy","ข้อมูลบอกว่าเธอเตะซ้ายตามหลังหมัดขวาเจ็ดสิบสามเปอร์เซ็นต์"),A("happy","ข้อมูลไม่รู้ว่าครั้งต่อไปฉันจะเตะขวาค่ะ"),
   N("อลิเซียเตะขวาจริง รินหลบได้ทันเฉียดฉิว เด็ก ๆ กรี๊ดกันทั้งลาน"),
   R("pout","…ยี่สิบเจ็ดเปอร์เซ็นต์ที่เหลือ ฉันเรียกว่า 'ตัวแปรอลิเซีย'"),
   {n:"nar",t:"ทั้งคู่หันมามองคุณ",choice:[
    C("\"สองคนคิดท่าด้วยกันสักท่า ท่าลพบุรีของค่ายเรา\"",4,[N("ครึ่งชั่วโมงต่อมา ได้ท่าใหม่ หมัดขวาตามข้อมูลของริน ตามด้วยเตะที่ไม่มีข้อมูลไหนทำนายได้ของอลิเซีย"),R("happy","ชื่อท่า… 'ค่าคลาดเคลื่อน'"),A("happy","No! ชื่อ 'ลิงลพบุรี' ค่ะ เด็ก ๆ โหวตแล้ว")]),
    C("\"สอนเด็ก ๆ คนละครึ่ง\"",4,[N("รินสอนเด็กห้าคนนับจังหวะเท้า อลิเซียสอนอีกห้าคนให้หลับตาแล้วรู้สึกระยะ เด็กสองกลุ่มกลับมาซ้อมคู่กันแล้วหัวเราะ"),A("happy","…รินกับฉันสอนคนละแบบ แต่เด็ก ๆ เข้าใจทั้งคู่")])]},
   R("happy","ลพบุรีสองคน …ตามสถิติ เราควรชนะทุกค่าย"),A("happy","ตามความรู้สึก เราชนะแล้วค่ะ")]},
  {bg:"home_alicia",steps:G=>[N("บ้านทาวน์เฮาส์เล็ก ๆ ในลพบุรี แม่ของอลิเซียทำข้าวไข่เจียวหมูสับรอ ใส่หมูสับเยอะเกินไข่"),
   MOM("แม่ไม่รู้จะทำอะไร เลยทำของที่ลูกชอบตอนเด็ก …ไม่ได้ทำของหรูนะ"),
   N("หลังข้าว แม่เปิดกล่องรองเท้าเก่า ข้างในเป็นรูปถ่ายสาวน้อยในชุดแดนเซอร์ยืนแถวหลังสุดบนเวทีคอนเสิร์ต"),
   MOM("แม่เต้นหลังเวทีหกปี ไม่เคยได้ยืนหน้า คืนที่ลูกขึ้นเวทีคอนเสิร์ตครั้งแรก แม่ดูผ่านจอ แล้วร้องไห้ทั้งคืน"),
   MOM("แม่ไม่กล้าไปดูสด ๆ เพราะกลัวลูกคิดว่าแม่อยากให้ลูกทำแทนแม่ …แม่ไม่ได้อยาก แม่แค่ภูมิใจ"),
   A("sad","…แม่ หนูไม่เคยรู้ว่าแม่เคยเต้น"),
   {n:"nar",t:"อลิเซียหันมามองคุณ",choice:[
    C("\"คอนเสิร์ตครั้งหน้า แม่นั่งแถวหน้ากับฉัน\"",4,[MOM("…แถวหน้าเลยเหรอ"),A("happy","แถวหน้าค่ะแม่ ข้างคนนี้ เขาชูแท่งไฟเป็นจังหวะ แม่ช่วยสอนให้ตรงจังหวะหน่อย")]),
    C("\"ขอดูแม่เต้นสักท่อนได้ไหม\"",4,[MOM("…แก่แล้วนะ"),N("แม่ลุกขึ้นเต้นท่อนหนึ่งกลางห้องนั่งเล่น ท่าเป๊ะจนอลิเซียอ้าปากค้าง แล้วลุกขึ้นเต้นตาม สองแม่ลูกหัวเราะจนหอบ"),A("flustered","…แม่เต้นเก่งกว่าหนูจริง ๆ ด้วย")])]},
   A("happy","แม่ไม่ได้ยืนดูเฉย ๆ …แม่ยืนดูเพราะไม่อยากให้หนูเลือกเพราะแม่")]},
  {bg:"tvstudio",steps:G=>[N("กองถ่ายแบบโฆษณาเครื่องดื่มเกลือแร่ ช่างภาพสั่ง 'ยิ้มหน่อยครับ อลิเซีย' เป็นครั้งที่สิบห้า"),
   A("sad","(เดินออกจากฉาก) …ขอห้านาทีค่ะ"),
   N("หลังฉาก อลิเซียนั่งบนกล่องอุปกรณ์ หน้านิ่ง"),
   A("sad","ทุกครั้งที่มีคนสั่งให้ยิ้ม ฉันรู้สึกเหมือนหน้าไม่ใช่ของฉัน"),
   {n:"nar",t:"จะทำยังไง?",choice:[
    C("ไปคุยกับช่างภาพ ขอให้ถ่ายตอนเธอตีเป้าจริง ไม่ต้องสั่งยิ้ม",4,[N("ช่างภาพยอม คุณใส่เป้า อลิเซียตีเป้าเต็มแรงห้ายก เหงื่อท่วม"),N("ยกที่ห้า คุณสะดุดสายไฟล้มก้นจ้ำเบ้า อลิเซียหัวเราะออกมาลั่นสตูดิโอ ชัตเตอร์ลั่นพร้อมกัน"),A("flustered","…รูปนั้นใช้ไม่ได้ ฉันยิ้มกว้างเกินไป"),N("รูปนั้นได้ขึ้นป้ายโฆษณาทั่วกรุงเทพฯ")]),
    C("\"ยิ้มเมื่ออยากยิ้มก็พอ ไม่อยากก็ไม่ต้อง\"",4,[A("sad","…แล้วถ้าไม่อยากยิ้มเลยทั้งวันล่ะคะ"),N("คุณไม่ตอบ แค่ยื่นขนมลูกชุบให้หนึ่งลูก รูปลูกหมูสีชมพูหน้าบูด ๆ"),A("happy","…ลูกชุบหน้าบูดเหมือนฉัน Oh no."),N("อลิเซียหัวเราะ แล้วเดินกลับเข้าฉากเอง")])]},
   A("happy","ช่างภาพขอให้คุณมาสะดุดสายไฟทุกกองเลยค่ะ …ล้อเล่น")]},
  {bg:"rooftop",steps:G=>[N("ดาดฟ้าค่าย อลิเซียตั้งกล้องตัวเดียว ไม่มีไฟวงแหวน ไม่มีช่างแต่งหน้า แค่โทรศัพท์บนขาตั้งกับผ้าพันมือคู่เก่าขาดครึ่งวางบนโต๊ะ"),
   A("happy","(พูดกับกล้อง) สวัสดีค่ะ ช่องนี้ชื่อ 'หมัด ไม่ใช่หน้า' ทุกคลิปจะสอนพื้นฐานหนึ่งอย่าง สำหรับเด็กผู้หญิงที่อยากชกมวยแต่คนรอบตัวบอกว่าเสียดายหน้า"),
   A("happy","คลิปแรก การพันมือ …ผ้าคู่นี้ราคาสองร้อยแปดสิบบาท ฉันซื้อด้วยเหรียญห้าบาทห้าสิบหกเหรียญตอนอายุสิบห้า"),
   N("คลิปความยาวสิบสองนาที ไม่มีตัดต่อ ไม่มีเพลง ไม่มีรอยยิ้มปลอมสักครั้ง ยิ้มจริงสองครั้ง ตอนพูดถึงลุงหมัด กับตอนมองข้ามกล้องไปหาคนที่ถือขาตั้ง"),
   N("เช้ามา คอมเมนต์แรกเป็นของเด็กอายุสิบสามคนที่เคยเขียนจดหมายมา: 'หนูพันมือตามแล้วค่ะ ถูกไหมคะพี่'"),
   {n:"nar",t:"อลิเซียหันจอมาให้ดู",choice:[
    C("\"ตอบเด็กคนนั้นก่อนใครเลย\"",5,[A("happy","…ตอบแล้วค่ะ 'ถูกแล้ว พันอีกรอบที่ข้อมือ หมัดเธอจะไม่เจ็บ'"),A("flustered","ฉันร้องไห้ตอนพิมพ์ ห้ามบอกใคร")]),
    C("\"เด็กคนนั้นพันมือถูกจริง ๆ\"",5,[A("happy","…ใช่ค่ะ ข้อมือแน่นดี ฉันซูมดูสามรอบ")])]},
   A("happy",rgdYL(G,c,"คลิปต่อไปสอนการ์ดค่ะ …ช่วยถือขาตั้งกล้องอีกนะ","คลิปต่อไปสอนการ์ดค่ะ ขาตั้งกล้องฉันซื้อเองแล้ว")),N("(เนื้อเรื่องของอลิเซียครบทั้งเจ็ดบท)")]}],
 fest:[
  ["sports","sportsday",G=>[N("งานกีฬาสีอำเภอ คนจำอลิเซียได้ มีคนมาขอถ่ายรูปเป็นแถวยาวตั้งแต่ประตูสนาม"),
   A("sad","…ฉันมาเชียร์ค่าย ไม่ได้มาถ่ายรูปค่ะ"),
   {n:"nar",t:"จะทำยังไง?",choice:[
    C("ชวนเธอลงแข่งวิ่งกระสอบ คนจะดูการแข่งแทน",4,[N("อลิเซียกระโดดในกระสอบเร็วเกินหน้าทุกคน ล้มที่เส้นชัย หัวเราะออกมาเสียงดัง คนดูหัวเราะตาม ไม่มีใครยกกล้อง"),A("happy","…วิ่งกระสอบ อย่าเอาไปลงไลน์กลุ่มค่ายนะคะ")]),
    C("ยืนบังเธอแล้วพาไปนั่งกองเชียร์สีชมพู",4,[N("อลิเซียนั่งหลังสุดในกองเชียร์ ใส่หมวกแก๊ป ตะโกนเชียร์ฟ้าที่วิ่งผลัดอยู่จนเสียงแหบ"),A("happy","…ไม่มีใครจำได้ว่าเป็นฉัน เพราะเสียงฉันไม่เพราะตอนตะโกน ฮ่า")])]}]],
  ["loy","loy_night",G=>[N("คืนลอยกระทงที่บึงหลังเมือง อลิเซียไม่ซื้อกระทงสวย ๆ จากร้าน นั่งพับใบตองเองทั้งที่พับไม่เป็น"),
   A("flustered","ฉันพับไม่เป็นค่ะ ไม่ต้องช่วย …ช่วยก็ได้"),
   {n:"nar",t:"กระทงเบี้ยวใบหนึ่งเสร็จ",choice:[
    C("ลอยกระทงเบี้ยวใบนั้นด้วยกัน",4,[N("กระทงเอียงไปข้างหนึ่งแต่ไม่จม ลอยไปไกลกว่ากระทงสวย ๆ หลายใบ"),A("happy","…ไม่สวย แต่ลอย ฉันชอบ")]),
    C("\"ขอพรอะไร\"",3,[A("flustered","…ขอให้ปีหน้าพับกระทงเป็น"),A("happy","กับขอให้ได้มาพับกับคนเดิม แค่นั้น")])]}]],
  ["cny","fair",G=>[N("ตรุษจีนที่เยาวราช ถนนทั้งสายแดง อลิเซียใส่หน้ากากอนามัยกับหมวก กันคนจำได้"),
   A("happy","ยายของแม่เป็นคนจีนค่ะ ทุกตรุษจีนแม่พามาไหว้เจ้าที่นี่ แล้วซื้อขนมเข่ง"),
   {n:"nar",t:"อลิเซียยื่นอั่งเปาซองหนึ่งให้",choice:[
    C("เปิดซอง",4,[N("ในซองไม่ใช่เงิน เป็นกระดาษพับเล็ก ๆ ลายมือเธอ: 'บัตรขอยิ้ม 1 ใบ ใช้ได้เมื่อคุณอยากเห็นฉันยิ้มจริง ๆ'"),A("flustered","…ไม่ได้ให้ใช้ตอนนี้! เก็บไว้!")]),
    C("ให้อั่งเปาคืน ในซองคือลูกชุบหนึ่งลูก",4,[A("flustered","…ลูกชุบหน้าบูด ตัวเดิม?"),A("happy","คุณยังเก็บไว้เหรอคะ …มันแข็งแล้วนะ เดี๋ยวปั้นใหม่ให้")])]}]],
  ["songkran","songkran",G=>[N("สงกรานต์ที่ลพบุรี อลิเซียพาคุณไปรดน้ำแม่ แล้วไปรดน้ำลุงหมัดที่ยิม"),
   {n:"npc",who:"ลุงหมัด",t:"รดน้ำมือลุงนะ ไม่ต้องรดหัว ลุงไม่มีผมแล้ว"},
   N("ลิงฝูงใหญ่จากศาลพระกาฬมาแย่งขันน้ำไปสองใบ อลิเซียไล่ตามลิงไปครึ่งซอย"),
   {n:"nar",t:"จะทำยังไง?",choice:[
    C("ช่วยไล่ลิงด้วย",4,[N("สองคนไล่ลิงจนเปียกโชกทั้งตัว ได้ขันคืนมาใบเดียว อีกใบลิงยึดไปเป็นของมัน"),A("happy","…ปีนี้ลิงชนะค่ะ ปีหน้าเอาคืน")]),
    C("สาดน้ำใส่อลิเซียตอนเธอหันหลัง",4,[A("flustered","…! You!"),N("อลิเซียสาดคืนแม่นยำเหมือนเตะต่ำ ลุงหมัดหัวเราะจนต้องนั่งลงกับขอบเวที")])]}]]],
 anniv:[
  [13,"camp_night",G=>[N("สามเดือน อลิเซียส่งไฟล์มาตอนตีสอง ชื่อไฟล์ 'คลิปที่ 501' เปิดดูแล้วไม่ใช่คลิปซ้อม"),
   N("เป็นคลิปรวมช่วงเวลาสั้น ๆ ที่เธอแอบถ่ายไว้สามเดือน มือคุณถือเป้า มือคุณยื่นน้ำ มือคุณแกะผ้าพันมือให้ ไม่มีหน้าใครสักคน"),
   A("flustered","…ไม่ได้ทำให้ซึ้งนะคะ ทำเพราะว่าง ตีสอง")]],
  [26,"kitchen",G=>[N("ครึ่งปี อลิเซียเรียนทำลูกชุบกับป้าแดงมาสามอาทิตย์ วันนี้ทำเสร็จหนึ่งถาด รูปผลไม้ไม่เหมือนผลไม้สักลูก"),
   A("flustered","ลูกนี้มะม่วง …ลูกนี้ก็มะม่วง ทุกลูกมะม่วงค่ะ ฉันปั้นได้แค่มะม่วง"),
   {n:"nar",t:"จะพูดว่าอะไร?",choice:[C("\"มะม่วงที่อร่อยที่สุดที่เคยกิน\"",4,[A("happy","…ไม่ต้องโกหกค่ะ แต่ขอบคุณ")]),C("ปั้นลูกชุบลูกหนึ่งเป็นรูปนวมให้",4,[A("happy","…นวม! ปั้นได้ยังไงคะ ฉันปั้นได้แต่มะม่วง")])]}]],
  [52,"rooftop",G=>[N(rgHSeen(G,"alicia",70)?"ครบหนึ่งปี ดาดฟ้าค่ายตอนพระอาทิตย์ตก อลิเซียหยิบกีตาร์โปร่งตัวเดิมจากคืนนั้นออกมา":"ครบหนึ่งปี ดาดฟ้าค่ายตอนพระอาทิตย์ตก อลิเซียหยิบกีตาร์โปร่งที่ไม่เคยเล่นต่อหน้าใครออกมา"),
   A("flustered",rgLSeen(G,"alicia",8)?"ที่คอนเสิร์ต ฉันร้องเพลงนี้ให้คนเป็นหมื่นฟัง… วันนี้ขอร้องให้คุณคนเดียว ครบสี่ท่อน ไม่มีไมค์ ไม่มีใครได้ยินค่ะ":rgHSeen(G,"alicia",70)?"คืนนั้นบนดาดฟ้าฉันร้องได้ครึ่งเพลง… วันนี้ครบสี่ท่อนแล้วค่ะ ร้องทั้งเพลงให้คุณฟังเป็นคนแรก":"เพลงที่ฉันแต่งเอง สี่ท่อน ยังไม่เคยร้องทั้งเพลงให้ใครฟังเลยค่ะ"),
   N("เธอร้องเพลงเกี่ยวกับมือที่ถือเป้า ผ้าพันมือราคาสองร้อยแปดสิบบาท และคนที่ดูเตะก่อนดูหน้า ท่อนสุดท้ายเสียงสั่นนิดเดียว"),
   {n:"nar",t:"เพลงจบ",choice:[C("ปรบมือช้า ๆ แล้วขอฟังอีกรอบ",4,[A("happy","…อีกรอบ แล้วรอบต่อไปที่คอนเสิร์ต ยืนที่เดิมนะคะ")]),C("\"ท่อนที่สามเพราะที่สุด\"",4,[A("flustered","…ท่อนที่สามฉันแก้สิบสองรอบค่ะ คุณฟังออกด้วย")])]}]]],
 cards:{
  rgd_al_n:{r:"N",t:"คลิปที่ 418",hint:"อ่านบทแรกของอลิเซีย",bg:"dorm_room",need:G=>!!G.seen.rgd_alicia_ms_0,steps:[N("หน้าจอแล็ปท็อปตอนตีสาม คลิปเตะต่ำสามสิบวินาที ยอดแชร์ขึ้นไม่หยุด คอมเมนต์บนสุด: 'ดูสะโพก'"),A("happy","…คอมเมนต์แรกที่พูดถึงเตะ ฉันแคปไว้แล้ว")]},
  rgd_al_r1:{r:"R",t:"ห้าสิบหกเหรียญ",hint:"อลิเซียกลับไปยิมลุงหมัดที่ลพบุรี",bg:"lopburi_monkeys",need:G=>!!G.seen.rgd_alicia_ms_1,steps:[N("ใบเสร็จกระดาษกรอบใส่กรอบรูปเล็ก ๆ แขวนในห้องอลิเซีย 'ผ้าพันมือ 1 คู่ 280 บาท ผู้ซื้อ: เด็กร้องเพลงหน้าแผงลิง'"),A("happy","ลุงหมัดให้มาค่ะ ลุงบอกว่าเก็บไว้นานพอแล้ว")]},
  rgd_al_r2:{r:"R",t:"ปากกาแดง",hint:"อลิเซียจัดการตารางชีวิตเอง",bg:"cafe",need:G=>!!G.seen.rgd_alicia_ms_2,steps:[N("ตารางงานเดือนหน้าเต็มไปด้วยเส้นแดง วันถ่ายแบบถูกขีดฆ่า เขียนทับว่า 'ซ้อม' ลายมือเอียงขวาของอลิเซีย"),A("flustered","…ปากกาด้ามนี้หมึกใกล้หมดแล้วค่ะ ใช้เยอะ")]},
  rgd_al_sr:{r:"SR",t:"ตัวแปรอลิเซีย",hint:"อลิเซียกับรินคิดท่าด้วยกันที่ลพบุรี",bg:"lopburi_monkeys",need:G=>!!G.seen.rgd_alicia_ms_3,steps:[N("ยิมลุงหมัด รินจดตัวเลขบนไวท์บอร์ด อลิเซียลบตัวเลขตัวสุดท้ายแล้ววาดรูปลิงแทน เด็กสิบคนหัวเราะ"),R("pout","…ยี่สิบเจ็ดเปอร์เซ็นต์ที่เหลือ"),A("happy","คือลิงลพบุรีค่ะ!")]},
  rgd_al_ssr:{r:"SSR",t:"หมัด ไม่ใช่หน้า",hint:"บทสุดท้ายของอลิเซีย",bg:"rooftop",need:G=>!!G.seen.rgd_alicia_ms_6,steps:[N("ดาดฟ้าค่าย กล้องตัวเดียวบนขาตั้ง อลิเซียกำลังพันมือให้กล้องดู ผ้าคู่เก่าขาดครึ่งวางบนโต๊ะข้าง ๆ เธอเงยหน้ามองข้ามกล้องแล้วยิ้ม ยิ้มจริง"),A("happy","ช่องนี้ชื่อ 'หมัด ไม่ใช่หน้า' …ยิ้มเมื่อกี้ไม่นับนะคะ อันนั้นของคนหลังกล้อง")]}}});}

/* v1.91.263 (Man): each regional champion gets as many cards as Pailin and Baiyok (17). Eleven more for each, all from
   ordinary days at our camp once she trains with us. They are rg cards, so they stay hidden until the regional chapter is open. */
{const N=rgdN,bd=(G,c)=>(rgdF(G,c)&&rgdF(G,c).bond)||0,inB=(c,n)=>G=>rgdIn(G,c)&&bd(G,c)>=n,sn=k=>G=>!!G.seen[k],
 G5=(n,f,t)=>({n,f,l:"casual",t}),CO=t=>({n:"coach",t});
const add2=(c,D)=>{for(const k in D)CARDS[k]=Object.assign({c,rg:1},D[k]);};

/* ---------- ใบบัว ---------- */
{const c="baibua",B=(f,t)=>G5(c,f,t);
add2(c,{
 rgd2_bb_n1:{r:"N",t:"รองเท้าเรียงแถว",hint:"ใบบัวมาอยู่ค่ายใหม่ ๆ",bg:"camp_day",need:inB(c,10),steps:[
  N("เช้าวันแรกที่ใบบัวมาอยู่ รองเท้าทุกคู่หน้าห้องซ้อมถูกจับเรียงเป็นแถวตรง หันหัวออกทางประตูทั้งหมด"),
  G5("fah","surprised","ใครมาจัดรองเท้าฟ้า!? …หาไม่เจอเลย มันเรียบร้อยเกินไป!"),
  B("flustered","ขอ… เอ้ย หนูเรียงไว้เจ้า ที่สปาแม่สอนว่ารองเท้าแขกต้องหันออก จะได้ใส่กลับง่าย"),
  B("happy","…แต่ที่นี่บ่ใช่แขกเนาะเจ้า พรุ่งนี้หนูจะปล่อยให้มันเบี้ยวบ้าง")]},
 rgd2_bb_n2:{r:"N",t:"น้ำมันไพลขวดเล็ก",hint:"สนิทกับใบบัวขึ้นอีกหน่อย",bg:"camp",need:inB(c,25),steps:[
  N("หลังซ้อม ข้างกระสอบทรายมีขวดน้ำมันไพลขวดเล็กวางเรียงไว้ห้าขวด แต่ละขวดติดชื่อด้วยลายมือตัวกลม"),
  B("happy","แม่ส่งมาจากสปาเจ้า ทาก่อนนอน เช้ามากล้ามเนื้อบ่ตึง"),
  G5("mali","happy","ขวดของมะลิมีรูปดอกไม้ด้วย~"),
  B("flustered","ของผู้จัดการบ่มีรูปเจ้า …หนูคิดบ่ออกว่าจะวาดอะไร เลยวาดแค่หัวใจ เอ้ย บ่ใช่ ใบไม้เจ้า ใบไม้")]},
 rgd2_bb_n3:{r:"N",t:"ข้าวซอยห้าชาม",hint:"สนิทกับใบบัวมากขึ้น",bg:"food",need:inB(c,40),steps:[
  N("ร้านป้าแดงตอนเที่ยง ใบบัวสั่งข้าวซอยไก่ ขอเส้นกรอบเพิ่ม พูดคำเมืองกับป้าแดงไหลลื่นจนทั้งโต๊ะฟังไม่ทัน"),
  G5("kati","pout","สองคนนี้คุยอะไรกันคะ หนูฟังออกแค่คำว่าเจ้า"),
  B("happy","ป้าแดงบอกว่ากะทิกินเผ็ดเก่งตั้งแต่เด็กเจ้า แล้วก็บอกว่าผู้จัดการ…"),
  B("flustered","…บ่บอกดีกว่าเจ้า ป้าแดงห้ามไว้")]},
 rgd2_bb_r1:{r:"R",t:"นวดเส้นแบบท่าเสา",hint:"อ่านบทที่ห้าของใบบัว",bg:"camp_night",need:sn("rgd_baibua_ms_4"),steps:[
  N("ครูแดงนั่งบนเก้าอี้พลาสติก ขาข้างที่เคยผ่าตัดเหยียดวางบนเก้าอี้อีกตัว ใบบัวคุกเข่าข้าง ๆ กดนิ้วโป้งตามแนวเส้นช้า ๆ"),
  CO("…เส้นนี้ปู่ชัยก็เคยกด กดเจ็บเหมือนกันเปี๊ยบ"),
  B("happy","พ่อหนูบอกว่าสายท่าเสากับปู่ชัยเคยแลกวิชากันเจ้า ท่าชกแลกท่านวด"),
  CO("งั้นเอ็งก็กดคืนหนี้ให้ปู่แกอยู่นี่แหละ …อีกนิด ตรงนั้นแหละ"),
  N("คืนนั้นครูแดงเดินลงบันไดได้โดยไม่ต้องจับราว")]},
 rgd2_bb_r2:{r:"R",t:"จดหมายถึงพ่อ",hint:"สนิทกับใบบัวมาก",bg:"camp_night",need:inB(c,55),steps:[
  N("ใบบัวนั่งเขียนจดหมายที่โต๊ะในห้องรวม เขียนแล้วลบ เขียนแล้วลบ จนกระดาษบางเป็นจุด ๆ"),
  B("sad","หนูเขียนบอกพ่อว่าสบายดีเจ้า แต่เขียนไปเขียนมา มันเหมือนรายงานผลซ้อม"),
  B("flustered","…ผู้จัดการช่วยบอกหน่อยเจ้า คนเขียนจดหมายถึงพ่อเขาเขียนอะไรกัน"),
  N("สุดท้ายบรรทัดล่างสุดเหลือแค่ประโยคเดียวที่ไม่ได้ลบ: 'ค่ายนี้มีคนกินข้าวด้วยเยอะ พ่อบ่ต้องห่วงเจ้า'")]},
 rgd2_bb_r3:{r:"R",t:"เปียกคนละครึ่ง",hint:"เป็นแฟนกับใบบัว",bg:"camp_rain",need:G=>rgdL(G,c),steps:[
  N("ฝนตกตอนเลิกซ้อม ร่มที่ค่ายเหลือคันเดียว ใบบัวถือร่มเอียงมาทางผู้จัดการจนไหล่ตัวเองเปียกหมด"),
  B("flustered","บ่เป็นหยังเจ้า หนูชินแล้ว ที่บ้านหนูเดินกลางฝนไปสระบัวทุกวัน"),
  N("ผู้จัดการดันร่มกลับไปตรงกลาง ใบบัวดันกลับมาอีก ดันกันไปมาจนถึงหน้าห้อง ทั้งคู่เปียกคนละครึ่งพอดี"),
  B("happy","…เปียกคนละครึ่งก็ยุติธรรมดีเนาะเจ้า")]},
 rgd2_bb_r4:{r:"R",t:"ผ้าคาดหัวสีชมพู",hint:"ใบบัวไปงานกีฬาสีกับค่าย",bg:"sportsday",need:sn("rgd_baibua_fest_sports"),steps:[
  N("กีฬาสีชุมชน ใบบัวได้อยู่สีชมพูคนเดียวในค่าย ทุกคนที่เหลือได้สีฟ้า"),
  B("sad","…หนูต้องแข่งกับทุกคนเลยเหรอเจ้า"),
  G5("fah","happy","ถ้าไม่อยากแพ้ ก็มาสีฟ้าสิ! ฟ้าแลกผ้าให้!"),
  B("happy","บ่เอาเจ้า หนูจะชนะในสีชมพูนี่แหละ …ขอโทษไว้ก่อนเลยเน้อ"),
  N("ใบบัวชนะวิ่งผลัด แล้วยกมือไหว้ขอโทษทีมสีฟ้าทั้งทีม")]},
 rgd2_bb_sr1:{r:"SR",t:"สระบัวในค่าย",hint:"อ่านบทที่สามของใบบัว",bg:"camp_day",need:sn("rgd_baibua_ms_2"),steps:[
  N("โอ่งมังกรเก่าหลังค่ายที่เคยใส่แต่น้ำฝน วันนี้มีดอกบัวสีชมพูโผล่พ้นน้ำอยู่สองดอก"),
  B("flustered","หนูขอหน่อมาจากสระที่บ้านเจ้า ใส่ไว้ตั้งแต่เดือนก่อน บ่คิดว่ามันจะยอมบาน"),
  G5("kati","happy","ค่ายเรามีสระบัวแล้ว! เล็กไปหน่อยแต่ก็สระนะคะ"),
  B("happy","บัวมันขึ้นที่ไหนก็ได้ ถ้าน้ำดีเจ้า …น้ำที่นี่ดี"),
  N("เช้าวันต่อมา มีใครสักคนเขียนป้ายกระดาษเล็ก ๆ ปักไว้ข้างโอ่ง: 'สระบัวท่าเสา สาขาศิริชัย'")]},
 rgd2_bb_sr2:{r:"SR",t:"สามเดือนกับผ้าหนึ่งผืน",hint:"คบกับใบบัวครบสามเดือน",bg:"camp_night",need:sn("rgd_baibua_ann_13"),steps:[
  N("ผ้าตีนจกผืนเล็กปูอยู่บนตัก ลายดอกบัวยังทอไม่ครบกลีบ ใบบัวนับเข็มทีละเข็มด้วยปลายนิ้ว"),
  B("happy","ยายบอกว่าผ้าดีต้องทอช้าเจ้า เร็วไปมันบ่จำคนทอ"),
  B("flustered","สามเดือนแล้ว ผ้าได้ครึ่งผืน …หนูจงใจทอช้าเน้อเจ้า จะได้มีเรื่องให้มานั่งข้าง ๆ ผู้จัดการทุกคืน")]},
 rgd2_bb_sr3:{r:"SR",t:"หนูขอเอง",hint:"สนิทกับใบบัวที่สุด",bg:"night_north",need:inB(c,80),steps:[
  N("คืนก่อนเสาร์แรกของเดือนที่ใบบัวต้องกลับไปสอนเด็กที่ค่ายพ่อ เธอเดินมาหยุดตรงหน้าผู้จัดการ มือกำชายเสื้อแน่น"),
  B("flustered","หนู… ขอ… บ่ใช่ขอโทษเน้อเจ้า หนูจะขออะไรสักอย่าง"),
  B("sad","ทั้งชีวิตหนูรอให้คนอื่นเสนอก่อนทุกที หนูบ่เคยขออะไรใครตรง ๆ"),
  B("happy","…พรุ่งนี้ไปค่ายพ่อเป็นเพื่อนหนูได้บ่เจ้า แค่นั้นแหละ ขอได้แล้ว หนูขอได้แล้ว"),
  N("เช้าวันรุ่งขึ้น ใบบัวยิ้มกว้างทั้งทางไปค่ายบัวท่าเสา เหมือนคนเพิ่งชนะไฟต์")]},
 /* v1.91.312 (Man): one more SR each — friends and family, not just the manager */
 rgd2_bb_sr4:{r:"SR",t:"โคมลอยลูกเดียวกัน",hint:"สนิทกับใบบัวมาก ๆ",bg:"night_north",need:inB(c,70),steps:[
  N("คืนยี่เป็ง ลานวัดเต็มไปด้วยโคมลอย ใบบัวพาสาว ๆ ทั้งค่ายมาปล่อยโคมด้วยกัน"),
  B("happy","จับขอบโคมคนละมุมเจ้า นับสามแล้วปล่อยพร้อมกัน บ่ต้องรีบ"),
  G5("kati","happy","อธิษฐานอะไรดีคะ ขอชนะทุกไฟต์ได้ไหม"),
  B("flustered","หนูขอให้ปีหน้า …ยังได้มาปล่อยโคมกับทุกคนแบบนี้อีก"),
  N("โคมลอยขึ้นช้า ๆ เหนือดอยสุเทพ ไม่มีใครพูดอะไรจนมันลับไปกับดาว")]},
 rgd2_bb_sr5:{r:"SR",t:"นวดเบา ๆ เจ้า",hint:"สนิทกับใบบัวมาก",bg:"camp_night",need:inB(c,60),steps:[
  N("หลังซ้อมเตะร้อยลูก น่องของทับทิมแข็งเป็นหิน ใบบัวถือถ้วยยาหม่องสมุนไพรจากสปาของแม่มานั่งลงข้าง ๆ"),
  B("happy","ขอโทษล่วงหน้าเน้อเจ้า หนูจะกดเบา ๆ"),
  G5("tabtim","flustered","เบา ๆ จริงเด้อ… โอ๊ย! อันนี้เบาของคนเหนือเหรอ!"),
  B("happy","ตรงนี้แข็งที่สุดเจ้า อดทนอีกนิดเดียว"),
  N("ทับทิมตบเสื่อ หัวเราะทั้งน้ำตา ใบบัวยังยิ้มสุภาพ นิ้วไม่ถอยสักมิล"),
  G5("tabtim","happy","…พรุ่งนี้มาอีกได้บ่ ขาเบาเหมือนบ่แม่นขาข้อยแล้ว")]},
 rgd2_bb_ssr:{r:"SSR",t:"ข้อศอกที่ไม่ขอโทษ",hint:"คบกับใบบัวครบหนึ่งปี",bg:"ring",need:sn("rgd_baibua_ann_52"),steps:[
  N("ไฟต์ครบรอบปี ยกสาม ใบบัวสวนศอกเข้าคางคู่ชกพอดีจังหวะ คู่ชกเซไปเกาะเชือก"),
  N("ทั้งค่ายลุ้นอยู่ข้างเวที รอดูว่าเธอจะยกมือขอโทษเหมือนทุกครั้งหรือเปล่า"),
  N("ใบบัวไม่ยกมือ เธอถอยกลับมาตั้งการ์ด รอให้คู่ชกกลับมาสู้ต่อ แล้วพยักหน้าให้ทีเดียว"),
  B("happy","…หนูขอโทษหลังไฟต์ทีเดียวเลยเจ้า ระหว่างไฟต์หนูจะชกให้เต็มที่ แบบที่เขาก็ชกใส่หนูเต็มที่"),
  B("flustered","ปีที่แล้วหนูทำบ่ได้ …ปีนี้ทำได้ เพราะมีคนนั่งข้างเวทีที่บ่เคยให้หนูขอโทษสักครั้ง")]}});}

/* ---------- ทับทิม ---------- */
{const c="tabtim",T=(f,t)=>G5(c,f,t);
add2(c,{
 rgd2_tt_n1:{r:"N",t:"โต๊ะยาวเกินไป",hint:"ทับทิมมาอยู่ค่ายใหม่ ๆ",bg:"kitchen",need:inB(c,10),steps:[
  N("มื้อเย็นแรกที่ทับทิมมาอยู่ เธอลากโต๊ะสองตัวมาต่อกัน แล้วย้ายทุกคนให้นั่งฝั่งเดียวกันหมด"),
  G5("rin","surprised","…ทำไมต้องนั่งเรียงหน้ากระดานคะ"),
  T("happy","จะได้เห็นหน้ากันทุกคนเด้อ! นั่งสองฝั่ง คนหัวโต๊ะคุยกับท้ายโต๊ะบ่ได้!"),
  N("สุดท้ายทุกคนต้องหันข้างกินข้าวกันทั้งมื้อ แต่ไม่มีใครย้ายกลับไปนั่งที่เดิมเลย")]},
 rgd2_tt_n2:{r:"N",t:"ส้มตำครกที่สาม",hint:"สนิทกับทับทิมขึ้นอีกหน่อย",bg:"somtam_stall",need:inB(c,25),steps:[
  N("ทับทิมตำส้มตำสามครกเรียงกัน ครกแรกเผ็ดน้อย ครกสองเผ็ดกลาง ครกสามแดงจนมองไม่เห็นมะละกอ"),
  T("happy","ครกแรกของกะทิ ครกสองของมะลิ ครกสามของข้อยกับพลอย!"),
  G5("ploy","happy","พี่ไม่ได้ขอเผ็ดขนาดนี้"),
  T("happy","คนโคราชกินเผ็ดบ่ได้ก็บ่แม่นคนโคราชแล้วเด้อพลอย!"),
  N("สิบนาทีต่อมา ทั้งสองคนนั่งเงียบ เหงื่อแตก ไม่มีใครยอมวางช้อนก่อน")]},
 rgd2_tt_n3:{r:"N",t:"ค่าเทอมน้องคนเล็ก",hint:"สนิทกับทับทิมมากขึ้น",bg:"camp_night",need:inB(c,40),steps:[
  N("ทับทิมนั่งนับเงินรางวัลบนเตียง แบ่งเป็นกองเล็กกองใหญ่ เขียนชื่อน้องแต่ละคนติดไว้บนกระดาษ"),
  T("happy","กองใหญ่ค่าเทอมน้องคนเล็กเด้อ มันสอบติดนิติฯ ฉลาดกว่าพี่ทั้งบ้าน"),
  T("flustered","…กองเล็กสุดนี่ของข้อย พอซื้อนวมคู่ใหม่ได้ข้างหนึ่ง"),
  T("happy","บ่เป็นหยัง ข้อยชกด้วยเท้าเป็นหลักอยู่แล้ว ฮ่า ๆ")]},
 rgd2_tt_r1:{r:"R",t:"ผ้าไหมของแม่",hint:"อ่านบทที่ห้าของทับทิม",bg:"home_tabtim",need:sn("rgd_tabtim_ms_4"),steps:[
  N("พัสดุจากพิมายมาถึงค่าย ข้างในเป็นผ้าไหมมัดหมี่สีส้มอิฐหกผืน พับเรียบ ติดกระดาษเขียนชื่อทุกคนในค่าย"),
  T("flustered","แม่ทอให้ทุกคนเลยเด้อ ข้อยเล่าเรื่องค่ายให้ฟังทุกคืน แม่ฟังแล้วจำชื่อได้หมด"),
  G5("mali","happy","ของมะลิลายดอกไม้~ แม่ทับทิมรู้ได้ไงคะ"),
  T("happy","ข้อยบอกว่ามะลิชอบดอกไม้ แม่เลยทอดอกไม้ …บอกว่ากะทิชอบขนมครก แม่ก็บ่รู้จะทอยังไง เลยทอเป็นวงกลมเด้อ")]},
 rgd2_tt_r2:{r:"R",t:"เงียบได้สิบนาที",hint:"สนิทกับทับทิมมาก",bg:"rooftop",need:inB(c,55),steps:[
  N("บนหลังคาค่ายตอนพระอาทิตย์ตก ทับทิมนั่งกอดเข่า ไม่พูดอะไรมาห้านาทีแล้ว"),
  N("ผู้จัดการนั่งข้าง ๆ ไม่พูดอะไรเหมือนกัน เสียงเดียวที่ได้ยินคือเสียงมอเตอร์ไซค์ไกล ๆ"),
  T("happy","…สิบนาทีแล้วเด้อ ข้อยเงียบได้สิบนาที สถิติใหม่!"),
  T("flustered","เมื่อก่อนเงียบทีไรข้อยคิดถึงตอนพ่อบ่เว้านำ แต่วันนี้บ่คิด …วันนี้แค่เงียบเฉย ๆ")]},
 rgd2_tt_r3:{r:"R",t:"แมวส้มกับแมวส้ม",hint:"เป็นแฟนกับทับทิม",bg:"camp_day",need:G=>rgdL(G,c),steps:[
  N("แมวส้มตัวอ้วนจากร้านข้างค่ายเดินมานอนบนตักทับทิมทุกบ่าย ราวกับนัดกันไว้"),
  T("happy","มันรู้เด้อว่าข้อยชื่อแมวส้มเหมือนกัน! พวกเดียวกัน!"),
  G5("fah","pout","มันไม่เคยมานอนกับฟ้าเลย …ฟ้าไม่ได้อิจฉานะ!"),
  T("flustered","…พี่ผู้จัดการเรียกข้อยว่าแมวส้มอีกทีได้บ่ ตอนบ่มีคนอื่นอยู่ แบบเบา ๆ เด้อ")]},
 rgd2_tt_r4:{r:"R",t:"เชียร์ทั้งสองสี",hint:"ทับทิมไปงานกีฬาสีกับค่าย",bg:"sportsday",need:sn("rgd_tabtim_fest_sports"),steps:[
  N("กีฬาสีชุมชน ทับทิมไม่ได้แข่งเพราะเท้าพลิกเมื่อวาน เลยยืนเชียร์อยู่ขอบสนาม"),
  N("ฝั่งสีฟ้าตะโกนชื่อกะทิ ฝั่งสีชมพูตะโกนชื่อมะลิ ทับทิมตะโกนชื่อทั้งสองคนสลับกันจนเสียงแหบ"),
  T("happy","บ่ต้องเลือกสีเด้อ! เชียร์ทุกคนในค่ายเรา!"),
  CO("ที่นี่เคยมีคนเชียร์ดังเท่านี้ครั้งเดียว ปู่ชัยตอนกะทิชนะไฟต์แรก")]},
 rgd2_tt_sr1:{r:"SR",t:"พิณของพ่อ",hint:"อ่านบทที่หกของทับทิม",bg:"home_tabtim",need:sn("rgd_tabtim_ms_5"),steps:[
  N("พิณเก่าสามสายวางพิงผนังห้องทับทิม สายหนึ่งเพิ่งเปลี่ยนใหม่ สีเงินวาวกว่าอีกสองสาย"),
  T("happy","พ่อส่งมาให้เด้อ บ่มีจดหมาย บ่มีโทรมา มาแค่พิณ"),
  T("flustered","สายใหม่นั่นพ่อเปลี่ยนเอง พ่อบ่เคยเปลี่ยนสายให้ใครนอกจากตัวเอง"),
  N("คืนนั้น เสียงพิณตะกุกตะกักดังจากห้องทับทิมจนเที่ยงคืน ไม่มีใครในค่ายบ่นสักคน")]},
 rgd2_tt_sr2:{r:"SR",t:"สามเดือนกับมื้อเย็นทุกมื้อ",hint:"คบกับทับทิมครบสามเดือน",bg:"kitchen",need:sn("rgd_tabtim_ann_13"),steps:[
  N("ทับทิมกางสมุดเล่มเล็กบนโต๊ะกินข้าว ทุกหน้ามีวันที่และขีดเล็ก ๆ หนึ่งขีด"),
  T("happy","สามเดือน เก้าสิบมื้อเย็น ข้อยกินคนเดียวศูนย์มื้อเด้อ!"),
  T("flustered","…มีมื้อนึงพี่ผู้จัดการติดประชุม แต่ก็วิดีโอคอลมากินด้วย ข้อยนับเด้อ นับว่ากินด้วยกัน")]},
 rgd2_tt_sr3:{r:"SR",t:"หมัดหนักของข้อยเอง",hint:"สนิทกับทับทิมที่สุด",bg:"gymdusk",need:inB(c,80),steps:[
  N("ทับทิมยืนหน้ากระสอบทราย ไม่เตะ ไม่ถีบ แต่ปล่อยหมัดตรงหนัก ๆ ทีละหมัด แบบหมัดหนักโคราชของบ้านเธอ"),
  T("sad","ตั้งแต่สิบสอง ข้อยบ่เคยต่อยแบบนี้อีกเลยเด้อ กลัวคนว่าข้อยกลับไปยอมพ่อ"),
  T("happy","แต่วันนี้ข้อยอยากต่อย เพราะอยากต่อย บ่แม่นเพราะใครสั่ง"),
  N("กระสอบสะบัดจนโซ่ดังกร๊อก ทับทิมหัวเราะเสียงดังทั้งที่น้ำตาไหล"),
  T("happy","เตะก็ของข้อย หมัดก็ของข้อย …ข้อยเอาทั้งสองอย่างเด้อพี่")]},
 rgd2_tt_sr4:{r:"SR",t:"บั้งไฟชื่อแมวส้ม",hint:"สนิทกับทับทิมมาก ๆ และพี่นิลยอมรับเธอแล้ว",bg:"fair_fest",need:G=>inB(c,70)(G)&&(sn("rgd_tabtim_ms_1")(G)||!!(G.region&&G.region.ep&&G.region.ep.isan&&G.region.ep.isan.fin)),steps:[
  N("งานบุญบั้งไฟ พี่เพชรกับพี่นิลขับกระบะมารับทับทิมถึงค่าย บอกว่าปีนี้บั้งไฟของบ้านมีชื่อน้องสาวติดมาด้วย"),
  {n:"npc",who:"พี่เพชร",t:"ลูกนี้ชื่อ 'แมวส้ม' ถ้าขึ้นบ่สูง โทษพี่นิลคนเดียว"},
  {n:"npc",who:"พี่นิล",img:"nil_smirk",t:"ข้าแค่ผสมดินปืน คนตั้งชื่อคือเจ้าของ"},
  T("happy","ขึ้น! ขึ้นโลด! แมวส้มขึ้นสูงกว่าบ้านข้าง ๆ แล้วเด้อ!"),
  N("บั้งไฟพุ่งทะลุควันขึ้นไปสุดสายตา สามพี่น้องกอดคอกันกลางทุ่ง ไม่มีใครสนว่าบ้านไหนชนะ")]},
 rgd2_tt_sr5:{r:"SR",t:"แมวส้มจากซุ้มโยนห่วง",hint:"สนิทกับทับทิมมาก",bg:"fair",need:inB(c,55),steps:[
  N("งานวัดคืนวันศุกร์ ทับทิมเสียค่าห่วงไปสิบรอบ ได้แค่พวงกุญแจหนึ่งอัน"),
  T("flustered","รอบสุดท้ายแล้วเด้อ ถ้าบ่ได้ ข้อยจะไปนั่งเศร้าในรถ"),
  N("ห่วงสุดท้ายคล้องคอขวดใบใหญ่สุด เจ้าของซุ้มยกตุ๊กตาแมวส้มตัวเท่าคนลงมาให้"),
  T("happy","ได้แล้ว! แมวส้มได้แมวส้ม! คักแท้!"),
  T("happy","ห่วงเหลืออีกอันเดียว ผู้จัดการโยนต่อเลย เสียตังค์แล้วต้องใช้ให้หมด")]},
 rgd2_tt_ssr:{r:"SSR",t:"โต๊ะยาวที่พิมาย",hint:"คบกับทับทิมครบหนึ่งปี",bg:"camp_phimai",need:sn("rgd_tabtim_ann_52"),steps:[
  N("วันครบปี โต๊ะยาวตั้งอยู่กลางลานค่ายหมัดหนักพิมาย ต่อกันหกตัวจนสุดลาน"),
  N("คนนั่งเต็มทุกที่ พี่เพชร แม่ น้อง ๆ ทุกคนจากค่ายศิริชัย และที่หัวโต๊ะ พ่อของทับทิมนั่งตักข้าวเหนียวใส่จานทีละคน"),
  T("sad","…พ่อตักข้าวใส่จานข้อยเอง ครั้งแรกตั้งแต่ปีนั้นเด้อพี่"),
  T("happy","บ่ต้องเว้าหยังกันก็ได้ แค่นั่งโต๊ะเดียวกันก็พอแล้ว"),
  {inject:G=>G.region&&G.region.ep&&G.region.ep.isan&&G.region.ep.isan.fin?[N("ที่นั่งของพี่นิลว่างอยู่ตอนตักข้าว แต่ก่อนของหวาน พี่นิลเดินเข้ามานั่งเงียบ ๆ ไม่พูดอะไรสักคำ"),T("happy","ทับทิมยื่นไก่ย่างชิ้นที่ใหญ่ที่สุดให้ เก็บไว้ตั้งแต่ต้นมื้อเด้อ")]:[N("ที่นั่งว่างตัวเดียวคือที่ของพี่นิล ทับทิมวางจานข้าวไว้ให้ พร้อมไก่ย่างชิ้นใหญ่ที่สุด")]}]} /* v1.91.389: Nil comes to the table once the Isan epic is over */});}

/* ---------- ชบา ---------- */
{const c="chaba",S=(f,t)=>G5(c,f,t);
add2(c,{
 rgd2_cb_n1:{r:"N",t:"บานพับที่ม่ายดัง",hint:"ชบามาอยู่ค่ายใหม่ ๆ",bg:"camp_day",need:inB(c,10),steps:[
  N("ประตูห้องน้ำค่ายที่ดังเอี๊ยดมาสิบปี เช้านี้เปิดเงียบกริบ"),
  G5("kati","surprised","ประตูมันเงียบ! …หนูนึกว่าเป็นผี"),
  S("happy","…ชบา หยอดน้ำมัน"),
  CO("ประตูบานนั้นปู่ชัยว่าจะซ่อมตั้งแต่ก่อนกะทิมา ปล่อยดังจนเป็นเสียงประจำค่าย"),
  S("flustered","…ให้ดังเหมือนเดิม ม่าย?")]},
 rgd2_cb_n2:{r:"N",t:"ปลาจากบ้าน",hint:"สนิทกับชบาขึ้นอีกหน่อย",bg:"kitchen",need:inB(c,25),steps:[
  N("กล่องโฟมจากภูเก็ตมาถึงค่ายตอนเช้ามืด ข้างในเป็นปลาอินทรีกับกุ้งแช่น้ำแข็งเต็มกล่อง"),
  S("happy","ร้านที่บ้าน ส่งมา …ทุกเดือน"),
  G5("mali","happy","พี่ชบา! แกงส้มปลาอินทรีเหมือนตอนเด็กได้ไหม~"),
  S("happy","…ได้ หรอยกว่าตอนเด็ก"),
  N("มื้อนั้นครูแดงกินแกงส้มไปสามรอบ แล้วนั่งเงียบเพราะเผ็ดจนพูดไม่ออก")]},
 rgd2_cb_n3:{r:"N",t:"เก้าอี้ขาโยก",hint:"สนิทกับชบามากขึ้น",bg:"camp",need:inB(c,40),steps:[
  N("ชบานั่งยอง ๆ หน้าเก้าอี้ไม้ตัวเก่าที่ขาโยก ถือไขควงค้างไว้อยู่สามนาที"),
  S("sad","…ตัวนี้ ปู่ชัยนั่ง ใช่ม่าย"),
  CO("ใช่ ขาโยกมาตั้งแต่ปู่ยังอยู่ แกบอกนั่งโยกแล้วหลับสบาย"),
  N("ชบาวางไขควงลง ลูบพนักเก้าอี้ทีหนึ่ง แล้วเดินไปซ่อมอย่างอื่นแทน"),
  S("happy","…บางอย่าง ม่ายต้องซ่อม")]},
 rgd2_cb_r1:{r:"R",t:"ใบเรือที่ปะ",hint:"อ่านบทที่ห้าของชบา",bg:"pier_south",need:sn("rgd_chaba_ms_4"),steps:[
  N("ใบเรือผ้าใบเก่ากางอยู่บนพื้นลานค่าย มีรอยขาดยาวเป็นแนว ชบาปะด้วยเข็มเย็บใบเรือทีละฝีเข็ม"),
  S("happy","เรือของพี่ชาย …ลำแรก ตอนเขาสิบห้า"),
  G5("rin","happy","ฝีเข็มห่างกันเท่ากันทุกฝีเลยค่ะ สามมิลลิเมตรพอดี"),
  S("flustered","…พี่ชายสอน ตอนชบาแปดขวบ เขาบอกว่าซ่อมใบเรือ ต้องใจเย็นกว่าลม")]},
 rgd2_cb_r2:{r:"R",t:"คำว่าเหนื่อยครั้งที่สอง",hint:"สนิทกับชบามาก",bg:"camp_night",need:inB(c,55),steps:[
  N("หลังซ้อมรอบดึก ชบานั่งพิงกำแพงห้องซ้อม ถอดผ้าพันมือช้ากว่าปกติ"),
  S("sad","…เหนื่อย"),
  N("ผู้จัดการยื่นขวดน้ำให้ ชบารับไว้แล้วถือเฉย ๆ ไม่ได้ดื่ม"),
  S("happy","ครั้งที่สอง ที่พูด …ง่ายกว่าครั้งแรก")]},
 rgd2_cb_r3:{r:"R",t:"ซ่อมนอนตักใคร",hint:"เป็นแฟนกับชบา",bg:"camp_day",need:G=>rgdL(G,c),steps:[
  N("แมวชื่อซ่อมของชบาเลือกที่นอนประจำแล้ว คือตักผู้จัดการ ตอนนั่งทำบัญชีบ่ายสาม"),
  S("flustered","…ซ่อม มานี่"),
  N("ซ่อมไม่ขยับ ชบาเดินมานั่งข้าง ๆ เอื้อมมือไปลูบหัวแมว แล้วก็ไม่ได้ลุกไปไหนอีกเลยทั้งบ่าย"),
  S("flustered","…ชบา แค่มาเอาแมว")]},
 rgd2_cb_r4:{r:"R",t:"ผลัดสุดท้าย",hint:"ชบาไปงานกีฬาสีกับค่าย",bg:"sportsday",need:sn("rgd_chaba_fest_sports"),steps:[
  N("วิ่งผลัดกีฬาสี ทีมสีฟ้าตามอยู่ครึ่งรอบสนาม ไม้สุดท้ายส่งถึงมือชบา"),
  N("ชบาไม่ได้วิ่งเร็วที่สุดในสนาม แต่ไม่เคยเสียจังหวะเลยสักก้าว แซงไปทีละคนจนเข้าเส้นที่หนึ่ง"),
  G5("mali","happy","พี่ชบาวิ่งแบบนี้มาตั้งแต่ตอนเด็กแล้ว! ตอนวิ่งไล่จับมะลิที่ชายหาด!"),
  S("flustered","…ตอนนั้น ปล่อยให้มะลิชนะ")]},
 rgd2_cb_sr1:{r:"SR",t:"เรือใบในอ่างเก็บน้ำ",hint:"อ่านบทที่หกของชบา",bg:"river",need:sn("rgd_chaba_ms_5"),steps:[
  N("อ่างเก็บน้ำใกล้ค่าย ลมเบา ชบาสอนผู้จัดการถือเชือกใบเรือลำเล็กที่ยืมจากชมรมแถวนั้น"),
  S("happy","ดึงเบา ๆ …ฟังลม ม่ายใช่สู้ลม"),
  N("เรือเอียงนิดหนึ่ง ชบาเอื้อมมาจับมือที่ถือเชือก ปรับให้ตึงพอดี แล้วไม่ได้ปล่อยมือ"),
  S("sad","ทะเล ชบายังกลัว …แต่ที่นี่ น้ำนิ่ง มีคนนั่งด้วย"),
  S("happy","…ลองได้")]},
 rgd2_cb_sr2:{r:"SR",t:"สามเดือนกับคำพูดสามคำ",hint:"คบกับชบาครบสามเดือน",bg:"camp_night",need:sn("rgd_chaba_ann_13"),steps:[
  N("ชบายื่นกระดาษพับครึ่งมาให้ ลายมือเรียบตรง ข้างในเขียนไว้แค่บรรทัดเดียว"),
  N("'สามเดือน ชบาพูดมากขึ้น วันละสามคำ'"),
  S("flustered","…นับแล้ว จริง"),
  S("happy","ปีหน้า …วันละห้าคำ")]},
 rgd2_cb_sr3:{r:"SR",t:"รถเข็นขึ้นเนิน",hint:"สนิทกับชบาที่สุด",bg:"camp_day",need:inB(c,80),steps:[
  N("พี่ชายของชบาขึ้นมาเยี่ยมค่ายครั้งแรก ทางเข้าค่ายเป็นเนินดินกับขั้นบันไดสามขั้น"),
  N("เช้าวันนั้นมีทางลาดไม้กว้างพอดีรถเข็น ทาสีขาว ราวจับสองข้าง ไม่มีใครเห็นว่าใครสร้าง"),
  {n:"npc",who:"พี่ชายชบา",t:"เอ็งทำทั้งคืนเหรอ"},
  S("happy","…ผู้จัดการ ถือไฟฉาย ชบาตอกตะปู"),
  S("flustered","ซ่อมพี่ ม่ายได้ …แต่ทำทางให้พี่ได้")]},
 rgd2_cb_sr4:{r:"SR",t:"เรือลำเดียวกันอีกครั้ง",hint:"สนิทกับชบามาก ๆ และเธอกลับไปแล่นเรือในทะเลได้แล้ว",bg:"pier_south",need:G=>inB(c,70)(G)&&(sn("rgd_chaba_ms_6")(G)||!!(G.region&&G.region.ep&&G.region.ep.south&&G.region.ep.south.fin)),steps:[
  N("สโมสรเรือใบที่ภูเก็ตมีเรือสองที่นั่งที่ปรับให้คนนั่งวีลแชร์ถือหางเสือได้ ชบาจองไว้หนึ่งลำ"),
  {n:"npc",who:"พี่ชายชบา",t:"…ให้พี่ถือหางเสือจริงเหรอ พี่ไม่ได้แตะเรือมาหลายปีแล้วนะ"},
  S("happy","พี่ถือหาง ชบาคุมใบ เหมือนตอนชบาแปดขวบ"),
  N("เรือลำเล็กออกจากท่า แล่นตามลมไปช้า ๆ พี่ชายหัวเราะเสียงดังจนคนบนฝั่งหันมามอง"),
  S("flustered","…ได้ยินเสียงนี้แล้ว ชบาไม่อยากชนะใครเลยวันนี้")]},
 rgd2_cb_sr5:{r:"SR",t:"แมวไม่ใช่ของชบา",hint:"สนิทกับชบามาก",bg:"camp_day",need:inB(c,55),steps:[
  N("ลูกแมวลายเทามาจากไหนไม่รู้ นอนขดอยู่บนตักชบาที่ม้านั่งใต้หลังคาค่ายตั้งแต่บ่ายสาม"),
  S("flustered","…ไม่ใช่แมวชบา มันมานอนเอง"),
  G5("mali","happy","พี่ชบานั่งนิ่งแบบนี้มาสองชั่วโมงแล้วค่ะ ไม่ยอมลุกไปซ้อมเลย"),
  S("flustered","ลุกแล้วมันตื่น …ไม่ได้ห่วงมันนะ ชบาแค่ขี้เกียจ"),
  N("ตอนเย็น มีชามข้าวใบเล็กวางอยู่หน้าค่าย ข้างชามมีกระดาษเขียนตัวโต ๆ ว่า 'ของมัน ไม่ใช่ของชบา'")]},
 rgd2_cb_ssr:{r:"SSR",t:"ชบาแหลงยาว",hint:"คบกับชบาครบหนึ่งปี",bg:"andaman",need:sn("rgd_chaba_ann_52"),steps:[
  N("ชายหาดตอนพลบค่ำ ชบานั่งหันหน้าออกทะเล ไม่หันหลังให้มันเหมือนเมื่อก่อน"),
  S("happy","ปีที่แล้ว ชบาพูดน้อย เพราะกลัวพูดแล้วพัง เหมือนพี่ชาย เหมือนเรือ เหมือนทุกอย่าง"),
  S("happy","แต่ที่ค่ายคุณ ชบาพูดผิด ม่ายมีอะไรพัง มะลิหัวเราะ ครูแดงบ่น ทุกคนยังอยู่"),
  S("flustered","…นี่ยาวที่สุดที่ชบาเคยแหลง จำไว้ด้วย ปีหน้าจะม่ายพูดยาวแบบนี้อีกแล้ว"),
  N("แล้วชบาก็เอนหัวพิงไหล่ ดูคลื่นต่อเงียบ ๆ จนฟ้ามืด")]}});}

/* ---------- อลิเซีย ---------- */
{const c="alicia",A=(f,t)=>G5(c,f,t),MB=t=>({n:"npc",who:"มาเบลล์",t}),MN=t=>({n:"npc",who:"มินนี่",t});
add2(c,{
 rgd2_al_n1:{r:"N",t:"วงแหวนไฟถ่ายรูป",hint:"อลิเซียมาอยู่ค่ายใหม่ ๆ",bg:"camp_day",need:inB(c,10),steps:[
  N("อลิเซียลากกระเป๋ามาสองใบ ใบหนึ่งเป็นเสื้อผ้า อีกใบเป็นไฟวงแหวน ขาตั้งกล้อง และไมค์"),
  G5("fah","surprised","มาซ้อมมวยหรือมาเปิดสตูดิโอ!?"),
  A("pout","Both, obviously. …ไฟวงแหวนนี่ใช้ส่องตอนพันมือด้วยนะคะ ห้องซ้อมที่นี่มืดมาก"),
  N("อาทิตย์ต่อมา ไฟวงแหวนไปติดอยู่เหนือกระสอบทรายถาวร ทุกคนในค่ายยอมรับว่ามันสว่างดีจริง")]},
 rgd2_al_n2:{r:"N",t:"มิ้นท์ทำกาแฟหก",hint:"สนิทกับอลิเซียขึ้นอีกหน่อย",bg:"camp",need:inB(c,25),steps:[
  N("มิ้นท์มาส่งตารางงานเดือนหน้าถึงค่าย แล้วทำกาแฟหกใส่ตารางทั้งแผ่นตอนก้มไหว้ครูแดง"),
  {n:"npc",who:"มิ้นท์",t:"ดะ ดิฉันขอโทษค่ะ! ดิฉันจะพิมพ์ใหม่ค่ะ!"},
  A("happy","Mint, it's fine. วันไหนเลอะกาแฟ วันนั้นฉันว่าง ตกลงตามนี้"),
  N("ตารางเดือนนั้นอลิเซียได้วันหยุดเพิ่มสามวัน ไม่มีใครถามว่าทำไมกาแฟหกตรงวันเสาร์พอดี")]},
 rgd2_al_n3:{r:"N",t:"ไลฟ์ไม่แต่งหน้า",hint:"สนิทกับอลิเซียมากขึ้น",bg:"camp_night",need:inB(c,40),steps:[
  N("ไลฟ์ตอนสี่ทุ่ม อลิเซียเปิดกล้องด้วยหน้าสด ผมมัดลวก ๆ นั่งพันมืออยู่บนพื้นห้องซ้อม"),
  A("happy","คืนนี้ไม่ร้องเพลงนะคะ จะพันมือให้ดูอย่างเดียว สามสิบนาที"),
  N("คนดูน้อยกว่าไลฟ์ปกติครึ่งหนึ่ง แต่คอมเมนต์ยาวกว่าทุกไลฟ์ มีคนถามวิธีพันข้อมือแบบลพบุรีจริงจังสิบกว่าคน"),
  A("flustered","…คนพวกนี้ไม่ได้มาดูหน้าฉัน มาดูมือฉัน I like them.")]},
 rgd2_al_r1:{r:"R",t:"ลิงลพบุรีขโมยนวม",hint:"อ่านบทที่หกของอลิเซีย",bg:"lopburi_monkeys",need:sn("rgd_alicia_ms_5"),steps:[
  N("หน้ายิมลุงหมัด ลิงตัวโตคว้านวมสีชมพูของอลิเซียแล้วกระโดดขึ้นหลังคา"),
  A("pout","That's limited edition! ลงมาเดี๋ยวนี้!"),
  {n:"npc",who:"ลุงหมัด",t:"ตอนเด็กหนูก็โดนแบบนี้ทุกอาทิตย์ ร้องไห้ทุกที"},
  A("happy","…ตอนนี้ไม่ร้องแล้วค่ะลุง ตอนนี้ฉันปีนตามเอง"),
  N("สิบนาทีต่อมา อลิเซียได้นวมคืน หัวเข่าถลอก และคลิปที่คนดูมากที่สุดในเดือนนั้น")]},
 rgd2_al_r2:{r:"R",t:"เพลงที่สี่ท่อนครึ่ง",hint:"สนิทกับอลิเซียมาก",bg:"rooftop",need:inB(c,55),steps:[
  N("บนดาดฟ้าค่าย อลิเซียฮัมเพลงที่แต่งเอง สี่ท่อนเดิมที่ยังไม่เคยร้องจบ"),
  A("flustered","ท่อนที่ห้าฉันเขียนได้ครึ่งเดียวค่ะ เมื่อคืน"),
  A("happy","มันเป็นเรื่องค่ายเล็ก ๆ ที่ไฟวงแหวนแขวนเหนือกระสอบทราย …ไม่ต้องทำหน้าแบบนั้น มันไม่ได้หมายถึงใครทั้งนั้น"),
  N("แล้วเธอก็ร้องครึ่งท่อนนั้นเบา ๆ ครั้งเดียว ไม่มีกล้องตัวไหนอัดไว้")]},
 rgd2_al_r3:{r:"R",t:"ปิดโทรศัพท์หนึ่งวัน",hint:"เป็นแฟนกับอลิเซีย",bg:"market",need:G=>rgdL(G,c),steps:[
  N("วันหยุดวันแรกในรอบเดือน อลิเซียยื่นโทรศัพท์ที่ปิดเครื่องแล้วมาให้ผู้จัดการถือ"),
  A("happy","วันนี้ไม่ถ่าย ไม่โพสต์ ไม่เช็กยอดวิว Deal?"),
  N("ทั้งวันเดินตลาดวโรรส กินไส้อั่ว ลองหมวกสานสามใบ อลิเซียหยิบโทรศัพท์ไม่ได้ก็เลยเอาแต่ชี้ให้ดูนั่นนี่"),
  A("flustered","…ฉันไม่ได้ถ่ายรูปสักรูป แต่จำได้ทุกอย่างเลย แปลกดีนะคะ")]},
 rgd2_al_r4:{r:"R",t:"Sportygal เชียร์กีฬาสี",hint:"อลิเซียไปงานกีฬาสีกับค่าย",bg:"sportsday",need:sn("rgd_alicia_fest_sports"),steps:[
  N("กีฬาสีชุมชนปีนี้มีแขกไม่ได้รับเชิญมาสองคน คนหนึ่งผมน้ำเงินถือแตร อีกคนผมชมพูสูงกว่าทุกคนในสนาม"),
  MB("Sportygal ไม่ทิ้งกัน! สีฟ้าสู้ ๆ!"),
  MN("อลิเซีย ชักเย่อเราช่วยดึงได้ไหม เจอดังก์!"),
  A("flustered","ไม่ได้! นี่กีฬาสีชุมชน ไม่ใช่ทีมชาติ!"),
  N("สุดท้ายมินนี่ได้เป็นกรรมการชักเย่อ มาเบลล์ได้เป็นกองเชียร์ทั้งสองสี ครูแดงได้ลายเซ็นมินนี่บนเสื้อกล้าม")]},
 rgd2_al_sr1:{r:"SR",t:"แท่งไฟในกระเป๋าแม่",hint:"อ่านบทที่ห้าของอลิเซีย",bg:"gym",need:sn("rgd_alicia_ms_4"),steps:[
  N("หลังไฟต์ที่ลพบุรี ห้องพักนักมวย มีผู้หญิงวัยห้าสิบกว่าในชุดเรียบร้อยยืนรออยู่หน้าประตู กระเป๋าถือมีแท่งไฟ Sportygal โผล่ออกมา"),
  {n:"npc",who:"แม่ของอลิเซีย",t:"แม่มาดูลูกครั้งแรก ไม่รู้ต้องถืออะไร เลยหยิบอันนี้มา แต่ไม่กล้าเปิดเลยทั้งไฟต์"},
  A("flustered","…แม่นั่งตรงไหนคะ หนูไม่เห็นเลย"),
  {n:"npc",who:"แม่ของอลิเซีย",t:"แถวหลังสุด ข้างลุงหมัด ลุงบอกให้นั่งนิ่ง ๆ อย่ากรี๊ด"},
  N("แม่นั่งลงข้างม้านั่ง ค่อย ๆ แกะผ้าพันมือให้ลูกทีละรอบ มือนิ่งแบบคนที่เคยพันเท้าซ้อมเต้นมาหกปี"),
  A("happy","…ครั้งหน้าเปิดไฟเลยนะคะแม่ หนูอยากเห็น")]},
 rgd2_al_sr2:{r:"SR",t:"สามเดือนกับคลิปตีสอง",hint:"คบกับอลิเซียครบสามเดือน",bg:"dorm_room",need:sn("rgd_alicia_ann_13"),steps:[
  N("แฟ้มใหม่ในแล็ปท็อปของอลิเซียชื่อว่า 'ไม่โพสต์ — ของเรา' มีคลิปสั้น ๆ เก้าสิบกว่าคลิป"),
  A("flustered","คลิปตีสองเหมือนเดิมค่ะ แต่ไม่ใช่คลิปซ้อมแล้ว"),
  N("คลิปแรกเป็นผู้จัดการนั่งหลับคาโต๊ะบัญชี คลิปล่าสุดเป็นมือสองข้างจับกันอยู่บนโต๊ะร้านข้าวซอย"),
  A("happy","อันนี้ไม่ได้ทำให้ใครดู Just for us.")]},
 rgd2_al_sr3:{r:"SR",t:"คลาสวันเสาร์",hint:"สนิทกับอลิเซียที่สุด",bg:"camp_day",need:inB(c,80),steps:[
  N("คลาสเด็กวันเสาร์ของกะทิ วันนี้มีครูผู้ช่วยผมทอง ใส่เสื้อยืดเก่ากับกางเกงวอร์ม ไม่แต่งหน้า"),
  {n:"npc",who:"เด็กในคลาส",t:"พี่สาวผมทองเป็นนักมวยจริงเหรอ ทำไมไม่เคยเห็นในทีวีเลย"},
  A("happy","…จริงค่ะ ไม่ดังเท่าไหร่ ดูนะ ตั้งการ์ดแบบนี้ ศอกชิด"),
  G5("kati","happy","เด็ก ๆ ไม่รู้จัก Sportygal เลยค่ะ เขาจำพี่อลิเซียได้แค่ว่าเป็นพี่ที่เตะเป้าดังที่สุด"),
  A("flustered","Best review ever. …ผู้จัดการ เสาร์หน้าฉันมาอีกได้ไหมคะ")]},
 rgd2_al_sr4:{r:"SR",t:"Sportygal ครบสามคน",hint:"สนิทกับอลิเซียมาก ๆ",bg:"gala",need:inB(c,70),steps:[
  N("มินิคอนเสิร์ตการกุศลที่ลพบุรี โปสเตอร์เขียนว่า Sportygal ครบสามคน ครั้งแรกในรอบสองปี"),
  MN("ซ้อมกันแค่สามวันนะ ถ้าเต้นผิดโทษอลิเซีย เธอไปเตะกระสอบมาทั้งปี"),
  MB("ท่าหมุนตัวท่อนฮุก อลิเซียหมุนไวกว่าเดิมเยอะเลย"),
  A("happy","ก็หมุนแบบหลบลูกเตะไง ฝึกมาทั้งปี"),
  N("ท่อนสุดท้าย สามคนยืนเรียงกัน อลิเซียอยู่ตรงกลาง ชูกำปั้นแทนส่งจูบ อีกสองคนชูกำปั้นตามโดยไม่ได้นัด"),
  A("flustered","…ไม่ได้ซ้อมท่านี้นะคะ แต่ทุกคนรู้เอง")]},
 rgd2_al_sr5:{r:"SR",t:"ปกที่ตั้งการ์ด",hint:"สนิทกับอลิเซียมาก",bg:"tvstudio",need:inB(c,55),steps:[
  N("กองถ่ายปกนิตยสารชุดกีฬา ไฟสตูดิโอสว่างจ้า ช่างภาพขอท่าเดิม ๆ ยิ้มหวาน เอียงคอ ส่งสายตา"),
  A("happy","ขอลองอีกท่าได้ไหมคะ ท่าเดียว"),
  N("อลิเซียพันผ้าพันมือเอง ตั้งการ์ด ศอกชิด ตาจ้องเลนส์ ช่างภาพลดกล้องลงแล้วยกขึ้นใหม่ กดชัตเตอร์รัว"),
  {n:"npc",who:"ช่างภาพ",t:"…อันนี้แหละปก ไม่ต้องถ่ายต่อแล้ว"},
  A("flustered","ปกแรกที่หนูไม่ได้ยิ้มเลยค่ะ แต่ชอบที่สุด")]},
 rgd2_al_ssr2:{r:"SSR",t:"ป้ายไฟสามชื่อ",hint:"จบเรื่องป้ายไฟของ Sportygal",bg:"sunflower_stage",need:G=>!!(G.region&&G.region.arc&&G.region.arc.alicia&&G.region.arc.alicia.i>=6),steps:[
  N("คอนเสิร์ตกลางทุ่งทานตะวัน เพลงแรก อลิเซียวิ่งออกมากลางเวที ขยิบตาให้แถวหน้า แล้วชูกำปั้นแทนส่งจูบ"),
  A("happy","เพลงแรกฉันขอเปิดเองนะคะ เพลงสุดท้ายไม่ใช่ของฉันแล้ว"),
  N("เพลงสุดท้าย ป้ายไฟชื่อมาเบลล์ ชื่อมินนี่ ชื่ออลิเซีย สลับกันทั้งทุ่ง อลิเซียร้องไปเช็ดน้ำตาไปจนจบท่อน"),
  MN("ป้ายชื่อฉันมีสิบเจ็ดอัน ฉันนับแล้ว สะกดผิดสามอัน เก็บหมดทุกอัน"),
  MB("ของฉันสิบเก้า …ไม่ได้แข่งนะ แค่บอกเฉย ๆ"),
  A("flustered","ที่นั่งยังไม่เต็มนะคะ แต่ป้ายครบสามชื่อแล้ว ปีหน้าเราขายเอง")]},
 rgd2_al_ssr:{r:"SSR",t:"เวทีที่ไม่มีบท",hint:"คบกับอลิเซียครบหนึ่งปี",bg:"gala",need:sn("rgd_alicia_ann_52"),steps:[
  N("คอนเสิร์ตใหญ่ของ Sportygal เพลงสุดท้าย อลิเซียขอไมค์ ส่งสัญญาณให้วงหยุด"),
  A("happy","เพลงนี้ไม่อยู่ในบทค่ะ เพลงเดิมของฉัน แต่วันนี้มีห้าท่อน ท่อนสุดท้ายเพิ่งเขียนจบเมื่อคืน"),
  N("เธอร้องเพลงค่ายเล็กกับไฟวงแหวน จบท่อนสุดท้ายด้วยการยกกำปั้นขึ้นแทนการส่งจูบแบบทุกครั้ง"),
  MB("…ยัยนี่ร้องไห้บนเวที ครั้งแรกเลยนะ"),
  A("flustered","I'm not crying. เหงื่อค่ะ …ก็ได้ ร้องนิดเดียว เพราะคนข้างเวทีร้องก่อน")]}});}
}

/* v1.91.461 (Man 15 Dec): the four regional champions get the same "inner side" as the five heroines, once they train with us —
   a hint scene, a chat that opens the subject, a wound scene with a good and a bad answer, a second chance after a bad answer,
   and camp talk that changes once it is resolved. Facts: claude/champion-depth.md.
   Baibua — two selves (fierce in the ring, the smiling spa receptionist off it, not sure which one is her)
   Tabtim — never good enough yet, wants to reach the national top · Alicia — band and boxing both, tired but loves both
   Chaba — can't read or show feelings, lonely, never been to karaoke or a night market with friends.
   Also Alicia's concert weeks: every 4–6 weeks she sings with Sportygal — no fights that week, half training, the camp takes a share. */
const rdF=(G,c)=>G&&G.F&&G.F[c];
const rdIn=(G,c)=>typeof rgdIn==="function"&&rgdIn(G,c);
const rdWk=(G,c)=>{const f=rdF(G,c);return f&&f.joinAbs!=null?gameWeek(G)-f.joinAbs:-1;};
const rdB=(G,c)=>(rdF(G,c)&&rdF(G,c).bond)||0;
const rdFl=(G,k)=>!!(G.flags&&G.flags[k]);
const rdSet=(G,k,v)=>{(G.flags=G.flags||{})[k]=v;};
const rdGo=G=>typeof rgdGap!=="function"||rgdGap(G);
const rdMk={fx:G=>{if(typeof rgdMark==="function")rgdMark(G);}};
const rdChatSeen=(G,c,id)=>!!(G.chatSeen&&Array.isArray(G.chatSeen[c])&&G.chatSeen[c].includes(id)); /* chat.js keeps G.chatSeen[fighter]=[chat ids] */

/* ---------- chats ---------- */
const RD_CHATS={
 baibua:{id:"bbx_smile",need:G=>rdIn(G,"baibua")&&rdWk(G,"baibua")>=3&&rdB(G,"baibua")>=40&&!!(G.seen&&G.seen.bbx_hint),x:[
  ["ตอนอยู่บ้าน หนูยืนเคาน์เตอร์ต้อนรับที่สปาตั้งแต่สิบห้าเจ้า สวัสดีค่ะ ยินดีต้อนรับค่ะ วันละร้อยกว่าครั้ง",[["ยืนทั้งวันเลยเหรอ",1,"เก้าโมงถึงหกโมงเย็นเจ้า เสาร์อาทิตย์ด้วย"],["เธอคงยิ้มเก่งมาก",2,"…ยิ้มจนแก้มเป็นตะคริวเจ้า กลางคืนต้องนวดแก้มตัวเอง"],["งานสบายดีนะ",0,"…เจ้า สบาย"]]],
  ["มีลูกค้าคนหนึ่งปาผ้าเย็นใส่หน้าหนูเพราะรอคิวนาน หนูยังยิ้มแล้วขอโทษเขาเลยเจ้า",[["เธอไม่ผิดสักนิด",2,"…แม่บอกว่าลูกสาวบ้านสปาต้องอ่อนหวาน แม่บ่ได้ใจร้ายนะเจ้า แม่แค่อยากให้ลูกค้ารักหนู"],["เขาแย่มาก",1,"วันนั้นหนูไปเตะกระสอบหลังบ้านจนกระสอบขาดเจ้า"],["ลูกค้าก็มีหลายแบบ",0,"…เจ้า"]]],
  ["บางทีหนูก็สงสัยเจ้า คนที่ยิ้มที่เคาน์เตอร์กับคนที่ตะโกนบนเวที ใครคือหนู",[["ไว้ค่อย ๆ หาคำตอบด้วยกัน",2,"…เจ้า หนูยังบ่รู้ แต่ถามผู้จัดการแล้วรู้สึกเบาขึ้นนิดหนึ่ง"],["ทั้งสองคนแหละ",1,"…ก็อาจจะเจ้า"],["คิดมากไปมั้ง",0,"…ขอโทษเจ้า"]]]]},
 tabtim:{id:"ttx_enough",need:G=>rdIn(G,"tabtim")&&rdWk(G,"tabtim")>=3&&rdB(G,"tabtim")>=40&&!!(G.seen&&G.seen.ttx_hint),x:[
  ["พี่ผู้จัดการ ถ้าคนเป็นแชมป์ภาคแล้วยังรู้สึกว่าตัวเองกากอยู่ อันนี้ปกติบ่",[["ปกติ คนเก่งมักคิดแบบนั้น",2,"…แม่นบ่ ข้อยนึกว่าข้อยเพี้ยนคนเดียว"],["กากตรงไหน",1,"เตะซ้ายช้าครึ่งจังหวะ หมัดนำเบา ฟุตเวิร์กเหมือนควายไถนา ข้อยมีลิสต์เด้อ ฮ่า ๆ"],["เธอเก่งจะตาย",0,"ฮ่า ๆ พี่พูดเหมือนแม่เลย"]]],
  ["ภาคอีสานมีคนเก่งกว่าข้อยที่บ่ได้มาแข่งอีกเป็นสิบ พี่นิลบอกว่าเข็มขัดภาคก็แค่เข็มขัดภาค",[["เขาพูดผิด",1,"…ข้อยรู้ แต่ประโยคนั้นมันดังในหัวทุกครั้งที่ข้อยชนะ"],["แล้วเธออยากไปถึงไหน",2,"ระดับประเทศ! ข้อยอยากให้คนทั้งประเทศรู้ว่าเตะแมวส้มเป็นจั่งใด"],["อย่าไปฟังเลย",0,"ฮ่า ๆ ฟังไปแล้วเด้อ"]]],
  ["แต่ห้ามบอกใครเด้อพี่ ทุกคนคิดว่าทับทิมบ่เคยเครียด",[["สัญญา",2,"…ขอบใจเด้อ ในค่ายนี้พี่รู้คนเดียว"],["ทำไมต้องเก็บไว้",1,"เพราะข้อยเป็นคนทำให้ทุกคนหัวเราะไง ถ้าข้อยเครียด โต๊ะยาวจะเงียบ"],["เครียดก็บอกได้นะ",1,"…บอกแล้วนี่ไง ฮ่า ๆ"]]]]},
 alicia:{id:"alx_choose",need:G=>rdIn(G,"alicia")&&rdWk(G,"alicia")>=3&&rdB(G,"alicia")>=40&&!!(G.seen&&G.seen.alx_hint),x:[
  ["รู้ไหมคะ ทุกสัมภาษณ์จะมีคำถามเดียวกัน 'ถ้าต้องเลือกระหว่างวงกับมวย คุณจะเลือกอะไร'",[["เธอตอบว่าอะไร",2,"ตอบว่าไม่เลือกค่ะ แล้วพาดหัวข่าวก็เขียนว่า 'อลิเซียยังตัดสินใจไม่ได้' ทุกที"],["ถามบ่อยแค่ไหน",1,"หกสิบเอ็ดครั้งค่ะ ฉันนับไว้"],["เลือกง่าย ๆ ก็จบ",0,"…That's exactly what they say."]]],
  ["ไม่มีใครถามนักร้องที่ชอบทำอาหารว่าต้องเลือกอะไร แต่พอเป็นผู้หญิงที่ชกมวย ทุกคนรีบให้เลือก",[["เพราะเธอทำสองอย่างได้ดีเกินไป",2,"…ฮะ คำตอบนี้ใหม่ดีค่ะ ขอจดไว้ตอบสัมภาษณ์ครั้งหน้า"],["ไม่แฟร์จริง ๆ",1,"Not fair at all. แต่ฉันจะทำให้มันดูไม่แปลกเอง"],["คงห่วงสุขภาพเธอ",1,"บางคนก็ใช่ค่ะ ฉันรู้"]]],
  ["บางคืนร้องเพลงเสร็จตีหนึ่ง ต้องตื่นมาซ้อมตีห้า ฉันก็แอบคิดเหมือนกันนะคะว่า ถ้ามีแค่อย่างเดียวคงง่ายกว่า",[["คิดได้ ไม่ได้แปลว่าแพ้",2,"…ขอบคุณค่ะ ฉันกลัวว่าแค่คิดก็เท่ากับยอมแพ้แล้ว"],["แล้วเธออยากเหลืออันไหน",0,"…ไม่ค่ะ ไม่ได้อยากเหลืออันเดียว แค่เหนื่อย"],["เหนื่อยก็บอกฉัน",2,"Deal. แต่คุณต้องรับสายตีหนึ่งนะ"]]]]},
 chaba:{id:"cbx_friends",need:G=>rdIn(G,"chaba")&&rdWk(G,"chaba")>=3&&rdB(G,"chaba")>=40&&!!(G.seen&&G.seen.cbx_hint),x:[
  ["…คาราโอเกะ ร้องยังไง",[["กดเลือกเพลงแล้วร้องตามจอ",1,"…แค่นั้น ม่ายยาก"],["ไม่เคยไปเหรอ",2,"…ม่ายเคย"],["ทำไมถามล่ะ",1,"…ม่ายมีอะไร"]]],
  ["ตอนเด็กตื่นตีสี่ ออกเรือกับพ่อ กลับมาซ้อม เย็นซ้อมอีก เพื่อนที่โรงเรียนไปตลาดนัดกันวันศุกร์ ชบาม่ายเคยไป",[["ไม่มีใครชวนเหรอ",2,"…ชวนครั้งเดียว ชบาบอกว่าม่ายว่าง แล้วก็ม่ายมีใครชวนอีก"],["ชีวิตเหนื่อยนะ",1,"…ม่ายเหนื่อย ชินแล้ว"],["ตลาดนัดก็แค่ตลาด",0,"…อือ"]]],
  ["วันนี้มะลิร้องไห้ ชบาถามว่าร้องทำไม มะลิยิ่งร้อง …ชบาพูดผิดอีกแล้วใช่ไหม",[["ไม่ผิด แต่ลองถามว่า 'เป็นอะไรไหม' ดู",2,"…เป็นอะไรไหม …จำแล้ว"],["มะลิคงอยากให้กอดมากกว่า",2,"…กอด ชบาม่ายเก่งเรื่องกอด สามวินาทีพอไหม"],["ช่างมันเถอะ",0,"…อือ"]]]]}};

/* ---------- scenes ---------- */
const RD_EV=[
/* ===== Baibua ===== */
 {id:"bbx_hint",look:"fight",bg:"gym",pri:22,when:G=>rdIn(G,"baibua")&&rdWk(G,"baibua")>=2&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"ซ้อมสปาร์ริงบ่ายวันพฤหัส ใบบัวกับกะทิอยู่ในเวที กะทิพลาดเตะจังหวะหนึ่ง"},
  {n:"baibua",f:"angry",t:"เข้ามาเลย! แค่นี้เหรอ! อีกลูก!"},
  {n:"nar",t:"เสียงนั้นดังจนเด็ก ๆ ที่ตีกระสอบอยู่หันมาพร้อมกัน ใบบัวเหยียบเข้าไปซ้ำ ศอกเฉียดคางกะทิไปนิดเดียว"},
  {n:"nar",t:"กริ่งหมดยก ใบบัวลอดเชือกออกมา ก้มหัวให้กะทิทันที"},
  {n:"baibua",f:"flustered",t:"ขอโทษเจ้า ขอโทษ เจ็บบ่ น้ำเย็นไหมเจ้า หนูไปเอามาให้"},
  {n:"kati",f:"surprised",t:"เดี๋ยวนะ เมื่อกี้ใครน่ะ"},
  {n:"baibua",f:"happy",t:"หนูเองเจ้า …มั้ง"},
  {n:"nar",t:"ใบบัวหัวเราะเบา ๆ แล้วเดินไปเอาน้ำ แต่มือที่จับแก้วยังสั่นอยู่"}]},
 {id:"bbx_two",look:"casual",bg:"night",pri:22,when:G=>rdIn(G,"baibua")&&rdWk(G,"baibua")>=6&&rdB(G,"baibua")>=50&&!!(G.seen&&G.seen.bbx_hint)&&rdChatSeenAny(G,"baibua","bbx_smile")&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"คลิปไฟต์ล่าสุดของใบบัวขึ้นหน้าฟีด จังหวะที่เธอตะโกนใส่คู่ชกถูกตัดมาวนซ้ำ"},
  {n:"nar",t:"คอมเมนต์อันดับหนึ่ง: 'ห้าวเหมือนผู้ชาย ไม่น่ารักเลย' อันดับสอง: 'บนเวทีกับนอกเวทีคนละคน ตอแหลรึเปล่า'"},
  {n:"nar",t:"ค่ำนั้นแม่ใบบัวโทรมา คุณได้ยินเสียงจากลำโพงตอนเดินผ่านห้อง"},
  {n:"nar",t:"'ลูกค้าที่สปาเห็นคลิป ถามว่าน้องบัวที่ยืนต้อนรับคนนั้นใช่ไหม แม่บอกว่าใช่ …ลงเวทีแล้วก็กลับมาเป็นบัวคนเดิมนะลูก'"},
  {n:"baibua",f:"happy",l:"casual",t:"เจ้าแม่ หนูรู้เจ้า"},
  {n:"nar",t:"สี่ทุ่ม ไฟห้องแต่งตัวยังเปิด คุณเห็นใบบัวยืนหน้ากระจก ยิ้มแบบเคาน์เตอร์สปา แล้วเปลี่ยนเป็นหน้าแบบบนเวที สลับไปมา"},
  {n:"baibua",f:"surprised",l:"casual",t:"…ผู้จัดการ หนูบ่ได้ทำอะไรแปลก ๆ นะเจ้า"},
  {n:"baibua",f:"pout",l:"casual",t:"หนูแค่… ลองดูเจ้า ว่าหน้าไหนคือหนูแท้ ๆ"},
  {n:"baibua",f:"pout",l:"casual",t:"บนเวทีหนูตะโกนได้ บ่กลัวใคร ลงเวทีหนูขอโทษทุกคน ยิ้มให้ทุกคน คนชอบบัวที่ยิ้มเจ้า แต่บัวที่ยิ้มก็เหนื่อย"},
  {n:"baibua",f:"pout",l:"casual",t:"แล้วถ้าคนที่ตะโกนคือหนูจริง ๆ หนูก็บ่ใช่ผู้หญิงที่ดีแบบที่แม่อยากได้ใช่บ่เจ้า"},
  {n:"nar",t:"ใบบัวมองกระจก ไม่ได้ยิ้ม",choice:[
   {t:"ไม่ต้องรีบหาคำตอบหรอกว่าแบบไหนคือตัวจริง อยู่ที่ค่ายนี้เธอไม่ต้องยิ้มเอาใจใคร ไม่อยากยิ้มก็ไม่ต้องยิ้ม",fx:G=>{add(G,"baibua","bond",4);add(G,"baibua","trust",4);rdSet(G,"bbFree",1);},then:[
    {n:"baibua",f:"surprised",l:"casual",t:"…บ่ต้องยิ้มก็ได้เหรอเจ้า"},
    {n:"nar",t:"ใบบัวลองทำหน้าเฉย ๆ ใส่กระจก หน้าที่ไม่ได้เป็นทั้งพนักงานต้อนรับและนักมวย แค่ผู้หญิงคนหนึ่งที่ง่วงนอน"},
    {n:"baibua",f:"happy",l:"casual",t:"…หน้าหนูตอนบ่ยิ้มก็บ่ได้น่ากลัวนี่เจ้า"},
    {n:"nar",t:"แล้วเธอก็หัวเราะออกมา เสียงดังกว่าทุกครั้งที่คุณเคยได้ยิน ไม่ปิดปาก"},
    {n:"baibua",f:"happy",l:"casual",t:"พรุ่งนี้หนูจะลองบ่ขอโทษก่อนเจ้า ถ้าบ่ได้ทำอะไรผิด …ลองดูวันเดียวก่อน"}]},
   {t:"ลงเวทีแล้วก็เป็นบัวที่น่ารักแบบเดิมเถอะ ทุกคนชอบแบบนั้น",fx:G=>{add(G,"baibua","bond",1);add(G,"baibua","morale",-2);rdSet(G,"bbMaskCold",1);},then:[
    {n:"baibua",f:"happy",l:"casual",t:"เจ้า ผู้จัดการพูดเหมือนแม่เลย หนูจะทำแบบนั้นเจ้า"},
    {n:"nar",t:"ใบบัวยิ้มให้คุณ เป็นรอยยิ้มแบบเคาน์เตอร์สปาพอดีเป๊ะ แล้วปิดไฟห้องแต่งตัว"}]}]}]},
 {id:"bbx_two2",look:"casual",bg:"camp",pri:2,when:G=>rdIn(G,"baibua")&&rdFl(G,"bbMaskCold")&&pairAfter(G,"bbx_two",4),steps:[rdMk,
  {n:"nar",t:"คนส่งของโยนกล่องนวมลงหน้าค่าย กล่องแตก ใบบัวรีบวิ่งไปเก็บ ยิ้มขอโทษเขาทั้งที่เขาเป็นคนโยน"},
  {n:"nar",t:"ดึกคืนนั้น คุณได้ยินเสียงกระสอบดังไม่หยุด ใบบัวเตะอยู่คนเดียว เตะจนโซ่กระสอบสั่น แล้วหยุด ก้มหัวให้กระสอบ"},
  {n:"baibua",f:"pout",l:"casual",t:"…ขอโทษเจ้า"},
  {n:"nar",t:"เธอขอโทษกระสอบทราย",choice:[
   {t:"วันนั้นฉันพูดผิด ที่ค่ายนี้ไม่ต้องยิ้มให้ใคร ไม่ต้องขอโทษใครถ้าไม่ได้ผิด",fx:G=>{rdSet(G,"bbMaskCold",0);rdSet(G,"bbFree",1);add(G,"baibua","bond",3);},then:[
    {n:"baibua",f:"surprised",l:"casual",t:"…ผู้จัดการจำได้ด้วยเหรอเจ้า"},
    {n:"baibua",f:"happy",l:"casual",t:"งั้นพรุ่งนี้ถ้าคนส่งของโยนกล่องอีก หนูจะบอกเขาว่า 'วางดี ๆ เจ้า' …บ่ยิ้ม"}]},
   {t:"เตะดีนะ ไปนอนได้แล้ว",fx:G=>{add(G,"baibua","bond",1);},then:[{n:"baibua",f:"happy",l:"casual",t:"เจ้า ราตรีสวัสดิ์เจ้า"},{n:"nar",t:"เธอยิ้มให้คุณ แล้วยิ้มให้กระสอบ"}]}]}]},

/* ===== Tabtim ===== */
 {id:"ttx_hint",look:"casual",bg:"night",pri:22,when:G=>rdIn(G,"tabtim")&&rdWk(G,"tabtim")>=2&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"คืนวันชนะไฟต์ โต๊ะยาวเสียงดังที่สุดในรอบเดือน ทับทิมหัวเราะดังกว่าทุกคน ยกแก้วน้ำแดงชนกับทุกคนสองรอบ"},
  {n:"nar",t:"ห้าทุ่ม คุณเดินผ่านห้องดูเทป ไฟยังเปิด ทับทิมนั่งดูคลิปไฟต์ของตัวเองที่ความเร็วหนึ่งในสี่ กดหยุดที่เตะลูกเดียว"},
  {n:"tabtim",f:"surprised",l:"casual",t:"อ้าว พี่ผู้จัดการ! ข้อยบ่ได้ทำอะไรเด้อ ดูเล่น ๆ"},
  {n:"tabtim",f:"happy",l:"casual",t:"ชนะแล้วเด้อ ฮ่า ๆ …แต่เตะลูกนี้ช้าไปครึ่งจังหวะ ถ้าคู่ชกเก่งกว่านี้ ข้อยโดนสวนตายแล้ว"},
  {n:"nar",t:"เธอปิดจอเร็วกว่าปกติ แล้วหัวเราะกลบ เดินกลับไปที่โต๊ะยาว"}]},
 {id:"ttx_enough",look:"casual",bg:"gym_night",pri:22,when:G=>rdIn(G,"tabtim")&&rdWk(G,"tabtim")>=6&&rdB(G,"tabtim")>=50&&!!(G.seen&&G.seen.ttx_hint)&&rdChatSeenAny(G,"tabtim","ttx_enough")&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"เพจมวยไทยหญิงชื่อดังจัดอันดับนักมวยหญิงทั่วประเทศประจำปี ทับทิมอยู่อันดับเก้า"},
  {n:"tabtim",f:"happy",l:"casual",t:"อันดับเก้า! ฮ่า ๆ ดีกว่าที่คิดเด้อ ข้อยนึกว่าบ่ติดสิบ!"},
  {n:"nar",t:"ทั้งโต๊ะยาวปรบมือ ทับทิมหัวเราะเสียงดัง แล้วขอตัวไปนอนเร็ว"},
  {n:"nar",t:"ตีสี่ คุณตื่นเพราะเสียงเป้าล่อดังเป็นจังหวะ ทับทิมเตะเป้าที่แขวนกับเสาคนเดียว ผ้าพันมือมีรอยเลือดที่ข้อนิ้ว"},
  {n:"tabtim",f:"surprised",l:"casual",t:"…พี่ผู้จัดการ ตื่นมาทำไม ไปนอนเด้อ ข้อยแค่ซ้อมเพิ่มนิดหน่อย"},
  {n:"nar",t:"เธอยิ้ม แต่รอยยิ้มนั้นไม่ขึ้นไปถึงตา"},
  {n:"tabtim",f:"sad",l:"casual",t:"…อันดับเก้า แปลว่ามีแปดคนที่เก่งกว่าข้อย พี่นิลส่งข้อความมาว่า 'ได้แค่ที่เก้าเองเหรอ'"},
  {n:"tabtim",f:"sad",l:"casual",t:"ข้อยหัวเราะทุกครั้งที่แพ้เด้อพี่ เพราะถ้าบ่หัวเราะ ข้อยจะร้อง ทุกคนคิดว่าทับทิมบ่เคยเครียด"},
  {n:"tabtim",f:"sad",l:"casual",t:"ข้อยบ่พอ ข้อยอยากไปถึงระดับประเทศ แต่ยิ่งซ้อม ยิ่งเห็นว่าตัวเองยังห่างอีกไกล"},
  {n:"nar",t:"เลือดซึมผ่านผ้าพันมือมาอีกจุด",choice:[
   {t:"เธอเก่งแล้ว และเธอยังเก่งขึ้นได้อีก สองอย่างนี้จริงพร้อมกัน ระดับประเทศเราไปด้วยกัน แต่ไปแบบไม่ทำร้ายตัวเอง",fx:G=>{add(G,"tabtim","bond",4);add(G,"tabtim","trust",4);rdSet(G,"ttGoal",1);},then:[
    {n:"tabtim",f:"surprised",l:"casual",t:"…เก่งแล้ว กับ เก่งขึ้นได้อีก ได้พร้อมกันเหรอพี่"},
    {n:"nar",t:"คุณช่วยแกะผ้าพันมือออก ทับทิมนั่งลงบนพื้นเวที นิ่งไปนาน แล้วน้ำตาก็ไหลลงมาโดยไม่มีเสียงหัวเราะกลบ"},
    {n:"tabtim",f:"happy",l:"casual",t:"…ฮ่า ร้องจนได้ อายพี่ผู้จัดการแท้"},
    {n:"nar",t:"เช้านั้นกระดานไวต์บอร์ดหน้าห้องซ้อมมีลายมือตัวโต 'แมวส้ม → ระดับประเทศ' และบรรทัดเล็กข้างล่าง 'พักวันอาทิตย์ (พี่ผู้จัดการสั่ง)'"}]},
   {t:"อันดับเก้าของประเทศก็เก่งมากแล้วนะ พอใจเถอะ",fx:G=>{add(G,"tabtim","bond",1);add(G,"tabtim","morale",-2);rdSet(G,"ttEnoughCold",1);},then:[
    {n:"tabtim",f:"happy",l:"casual",t:"ฮ่า ๆ แม่นแล้ว พอใจแล้วเด้อ ไปนอนกัน"},
    {n:"nar",t:"เธอหัวเราะถูกจังหวะทุกอย่าง แต่ทั้งสัปดาห์นั้น ไฟห้องซ้อมเปิดตอนตีสี่ทุกคืน"}]}]}]},
 {id:"ttx_enough2",look:"casual",bg:"camp",pri:2,when:G=>rdIn(G,"tabtim")&&rdFl(G,"ttEnoughCold")&&pairAfter(G,"ttx_enough",4),steps:[rdMk,
  {n:"nar",t:"มื้อเย็นโต๊ะยาว ฟ้าเล่ามุกที่ทุกครั้งทับทิมต้องหัวเราะจนน้ำหูน้ำตาไหล วันนี้ทับทิมหัวเราะช้าไปสองวินาที"},
  {n:"fah",f:"pout",l:"casual",t:"ทับทิม! มุกนี้ฮาที่สุดของฟ้านะ!"},
  {n:"tabtim",f:"happy",l:"casual",t:"ฮ่า ๆ ฮาแล้ว ๆ"},
  {n:"nar",t:"หลังมื้อเย็น คุณเห็นข้อนิ้วเธอพันพลาสเตอร์ใหม่สามแผ่น",choice:[
   {t:"วันนั้นฉันพูดผิด เธอเก่งแล้ว และเก่งขึ้นได้อีก ไประดับประเทศด้วยกัน แต่วันอาทิตย์ต้องพัก",fx:G=>{rdSet(G,"ttEnoughCold",0);rdSet(G,"ttGoal",1);add(G,"tabtim","bond",3);},then:[
    {n:"tabtim",f:"surprised",l:"casual",t:"…พี่จำได้ด้วย"},
    {n:"tabtim",f:"happy",l:"casual",t:"งั้นข้อยขอเขียนกระดานเด้อ 'แมวส้ม → ระดับประเทศ' ตัวโต ๆ ให้ทุกคนเห็น จะได้บ่ต้องแอบซ้อมตีสี่อีก"}]},
   {t:"มือเป็นอะไร",fx:G=>{add(G,"tabtim","bond",1);},then:[{n:"tabtim",f:"happy",l:"casual",t:"ล้มตอนวิ่งเด้อ ฮ่า ๆ ซุ่มซ่ามแท้"}]}]}]},

/* ===== Alicia ===== */
 {id:"alx_hint",look:"casual",bg:"camp",pri:22,when:G=>rdIn(G,"alicia")&&rdWk(G,"alicia")>=2&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"อลิเซียคุยโทรศัพท์สัมภาษณ์รายการวิทยุอยู่หน้าค่าย ตอบเป็นภาษาอังกฤษสลับไทย หัวเราะสวย ๆ ตามจังหวะ"},
  {n:"alicia",f:"happy",l:"casual",t:"…ไม่เลือกค่ะ ทั้งสองอย่างคือความฝันของฉัน ขอบคุณที่ชวนนะคะ"},
  {n:"nar",t:"วางสายแล้ว เธอเปิดแอปโน้ตในมือถือ คุณเห็นบรรทัดบนสุดก่อนเธอจะหันจอหนี 'ถูกถามให้เลือก: 60' เธอลบเลขศูนย์ พิมพ์เลขหนึ่งแทน"},
  {n:"alicia",f:"flustered",l:"casual",t:"…ไม่ได้เห็นใช่ไหมคะ Good."}]},
 {id:"alx_both",look:"casual",bg:"gym",pri:22,when:G=>rdIn(G,"alicia")&&rdWk(G,"alicia")>=6&&rdB(G,"alicia")>=50&&!!(G.seen&&G.seen.alx_hint)&&rdChatSeenAny(G,"alicia","alx_choose")&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"ตีห้า รถตู้ค่ายเพลงจอดหน้าค่าย อลิเซียลงมาทั้งที่ยังแต่งหน้าเวที กากเพชรยังติดแก้ม เดินตรงไปพันมือ"},
  {n:"alicia",f:"happy",l:"casual",t:"Morning. คอนเสิร์ตจบตีหนึ่ง นอนในรถมาสามชั่วโมง พอแล้วค่ะ วันนี้ซ้อมเตะ"},
  {n:"nar",t:"เธอพันมือได้ข้างเดียว แล้วหลับไปทั้งที่นั่งอยู่บนม้านั่ง ผ้าพันมืออีกม้วนกลิ้งลงพื้น"},
  {n:"nar",t:"เจ็ดโมง ครูแดงเดินมาเห็น ห่มผ้าขนหนูให้ แล้วพูดเบา ๆ กับคุณ 'ร่างกายคนมีหนึ่งเดียวนะ' ก่อนเดินไปเปิดไฟห้องซ้อม"},
  {n:"alicia",f:"surprised",l:"casual",t:"…กี่โมงแล้วคะ เจ็ดโมง!? ฉันพลาดคาบเช้า"},
  {n:"alicia",f:"pout",l:"casual",t:"ครูแดงพูดใช่ไหมคะ ร่างกายคนมีหนึ่งเดียว ทุกคนพูดแบบนี้ ผู้กำกับโชว์ก็พูด แม่ก็เคยพูดครั้งหนึ่ง"},
  {n:"alicia",f:"pout",l:"casual",t:"ฉันเหนื่อยค่ะ เหนื่อยมาก …แต่ถ้าฉันหยุดอันไหน คนที่บอกให้เลือกจะพูดว่า 'เห็นไหม' แล้วฉันจะแพ้พวกเขา"},
  {n:"alicia",f:"sad",l:"casual",t:"ฉันไม่ได้อยากเลือก ฉันรักทั้งวงทั้งมวย I love both. ทำไมรักสองอย่างต้องเหนื่อยขนาดนี้"},
  {n:"nar",t:"กากเพชรบนแก้มเธอเปื้อนน้ำตา",choice:[
   {t:"เธอไม่ต้องพิสูจน์ให้คนพวกนั้น ทำทั้งสองอย่างเพราะรักก็พอ วันที่เหนื่อยก็พักได้ พักไม่ได้แปลว่าแพ้ใคร",fx:G=>{add(G,"alicia","bond",4);add(G,"alicia","trust",4);rdSet(G,"alBoth",1);},then:[
    {n:"alicia",f:"surprised",l:"casual",t:"…พักไม่ได้แปลว่าแพ้"},
    {n:"alicia",f:"happy",l:"casual",t:"คุณเป็นคนแรกที่ไม่ได้บอกให้ฉันเลือก แต่บอกให้ฉันพัก …ทั้งที่จริงมันเป็นคำตอบที่ง่ายที่สุดเลยนะคะ"},
    {n:"nar",t:"สายวันนั้น อลิเซียกับคุณนั่งทำตารางด้วยกัน สัปดาห์ไหนมีคอนเสิร์ต ซ้อมเบาแต่ไม่ขาด สัปดาห์ถัดไปค่อยหนัก"},
    {n:"alicia",f:"happy",l:"casual",t:"ซ้อมครึ่งเดียวไม่ใช่ยอมแพ้ It's a plan. ฉันจะเอาคำนี้ไปตอบสัมภาษณ์ครั้งที่หกสิบสอง"}]},
   {t:"ถ้าเหนื่อยขนาดนี้ ลองเลือกสักทางไหม",fx:G=>{add(G,"alicia","bond",1);add(G,"alicia","morale",-3);rdSet(G,"alChooseCold",1);},then:[
    {n:"alicia",f:"sad",l:"casual",t:"…คุณก็พูดเหมือนทุกคน"},
    {n:"nar",t:"อลิเซียพันมืออีกข้างให้เสร็จ เดินเข้าห้องซ้อมโดยไม่พูดอะไรอีก กากเพชรยังติดแก้มอยู่ทั้งวัน"}]}]}]},
 {id:"alx_both2",look:"casual",bg:"night",pri:2,when:G=>rdIn(G,"alicia")&&rdFl(G,"alChooseCold")&&pairAfter(G,"alx_both",4),steps:[rdMk,
  {n:"nar",t:"ตีหนึ่ง โทรศัพท์คุณดัง อลิเซียโทรมาจากหลังเวทีคอนเสิร์ต"},
  {n:"alicia",f:"sad",l:"casual",t:"…ขอโทษที่โทรดึกค่ะ วันนี้ร้องเพลงจบแล้วก็นึกขึ้นได้ว่า พรุ่งนี้ฉันต้องซ้อมตีห้า แล้วฉันก็ไม่อยากถามใครว่าควรเลือกอะไร"},
  {n:"alicia",f:"sad",l:"casual",t:"วันนั้นคุณบอกให้ฉันเลือก ฉันโกรธ …แต่ฉันก็ยังโทรหาคุณ ตลกดีนะคะ"},
  {n:"nar",t:"เสียงคนเก็บเวทีดังอยู่ข้างหลังเธอ",choice:[
   {t:"วันนั้นฉันพูดผิด เธอไม่ต้องเลือก พรุ่งนี้ไม่ต้องมาตีห้า พักก่อน แล้วเราทำตารางด้วยกัน",fx:G=>{rdSet(G,"alChooseCold",0);rdSet(G,"alBoth",1);add(G,"alicia","bond",3);},then:[
    {n:"alicia",f:"happy",l:"casual",t:"…นอนถึงแปดโมงได้เหรอคะ"},
    {n:"alicia",f:"happy",l:"casual",t:"Deal. แต่ตารางต้องสวยนะคะ ฉันจะเอาไปแปะในห้องแต่งตัวทั้งสองที่"}]},
   {t:"ไปนอนเถอะ พรุ่งนี้ค่อยว่ากัน",fx:G=>{add(G,"alicia","bond",1);},then:[{n:"alicia",f:"happy",l:"casual",t:"…ค่ะ Good night."}]}]}]},

/* ===== Chaba ===== */
 {id:"cbx_hint",look:"casual",bg:"camp",pri:22,when:G=>rdIn(G,"chaba")&&rdWk(G,"chaba")>=2&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"เย็นวันศุกร์ สาว ๆ นัดกันไปร้องคาราโอเกะหลังตลาด เสียงดังลั่นหน้าค่าย"},
  {n:"nar",t:"ชบานั่งพับผ้าพันมืออยู่ที่ม้านั่งใกล้ ๆ พับผืนเดิมเป็นรอบที่สาม"},
  {n:"nar",t:"ไม่มีใครชวนเธอ ไม่ใช่เพราะไม่อยากชวน แต่เพราะทุกคนคิดว่าชบาไม่ชอบอะไรแบบนี้"},
  {n:"nar",t:"รถออกไปแล้ว ชบามองประตูค่ายอยู่นาน แล้วก้มลงพับผ้าพันมือผืนเดิมเป็นรอบที่สี่"},
  {n:"chaba",f:"happy",l:"casual",t:"…ม่ายมีอะไร"}]},
 {id:"cbx_alone",look:"casual",bg:"river_night",pri:22,when:G=>rdIn(G,"chaba")&&rdWk(G,"chaba")>=6&&rdB(G,"chaba")>=50&&!!(G.seen&&G.seen.cbx_hint)&&rdChatSeenAny(G,"chaba","cbx_friends")&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"มะลิแพ้คะแนนไฟต์งานวัด นั่งร้องไห้หลังเวที ทุกคนล้อมปลอบ"},
  {n:"chaba",f:"happy",l:"casual",t:"แพ้เพราะการ์ดตก ยกสามตกสิบสองครั้ง"},
  {n:"nar",t:"ทุกคนเงียบ มะลิร้องไห้หนักกว่าเดิม ชบามองไปรอบ ๆ ไม่เข้าใจว่าทำไม แล้วเดินออกไป"},
  {n:"nar",t:"สองทุ่ม สาว ๆ ไปเดินตลาดนัดกันให้มะลิหายเศร้า ไม่มีใครเรียกชบา"},
  {n:"nar",t:"คุณเจอชบานั่งอยู่ริมน้ำหลังค่ายคนเดียว ซ่อมพัดลมตัวเก่าที่ไม่มีใครใช้แล้ว"},
  {n:"chaba",f:"happy",l:"casual",t:"…ชบาพูดความจริง ทำไมทุกคนเงียบ"},
  {n:"chaba",f:"pout",l:"casual",t:"ชบาม่ายเข้าใจว่าคนอื่นรู้สึกยังไง ทุกครั้ง พูดออกไปแล้วถึงรู้ว่าผิด …แล้วก็อยู่คนเดียว"},
  {n:"chaba",f:"pout",l:"casual",t:"ตอนเด็กมีแต่เรือกับมวย ม่ายเคยไปตลาดนัดกับเพื่อน ม่ายเคยไปคาราโอเกะ"},
  {n:"chaba",f:"pout",l:"casual",t:"…ชบาอยากไปสักครั้ง เหมือนคนธรรมดา"},
  {n:"nar",t:"ไขควงในมือเธอหยุดหมุน",choice:[
   {t:"ไปตลาดนัดกัน ตอนนี้เลย ระหว่างทางฉันช่วยบอกว่าคนอื่นรู้สึกยังไง แล้วเธอลองไปบอกมะลิเองว่าขอโทษ",fx:G=>{add(G,"chaba","bond",4);add(G,"chaba","trust",4);rdSet(G,"cbFriend",1);},then:[
    {n:"chaba",f:"surprised",l:"casual",t:"…ตอนนี้เลย"},
    {n:"nar",bg:"night_north",t:"ตลาดนัดคนแน่น ชบาเดินชิดคุณ ระหว่างทางคุณอธิบายว่าคนร้องไห้หลังแพ้ไม่ได้อยากฟังว่าแพ้เพราะอะไร แค่อยากรู้ว่ามีคนอยู่ข้าง ๆ"},
    {n:"chaba",f:"happy",l:"casual",t:"…จำแล้ว"},
    {n:"nar",t:"เจอสาว ๆ ที่ซุ้มลูกชิ้นปิ้ง ชบาเดินตรงไปหามะลิ"},
    {n:"chaba",f:"pout",l:"casual",t:"…ขอโทษ ชบาพูดแรง มะลิชกดี ยกแรกดีมาก"},
    {n:"mali",f:"surprised",l:"casual",t:"…พี่ชบา"},
    {n:"nar",t:"มะลิกอดชบา ชบายืนแข็งทื่อ"},
    {n:"chaba",f:"flustered",l:"casual",t:"…สามวินาที …ห้าก็ได้"},
    {n:"nar",t:"คืนนั้นชบาลองทุกซุ้มที่ไม่เคยลอง ถือถุงขนมห้าถุง กินหมดสองถุงก่อนถึงค่าย"}]},
   {t:"ก็เธอพูดถูกนี่ คนอื่นอ่อนไหวไปเอง",fx:G=>{add(G,"chaba","bond",1);add(G,"chaba","morale",-2);rdSet(G,"cbAloneCold",1);},then:[
    {n:"chaba",f:"happy",l:"casual",t:"…อือ"},
    {n:"nar",t:"ชบาซ่อมพัดลมต่อจนเสร็จ พัดลมหมุนได้ แต่ไม่มีใครใช้ สัปดาห์ต่อมาเธอนั่งปลายโต๊ะยาว ไกลกว่าเดิมอีกหนึ่งที่"}]}]}]},
 {id:"cbx_alone2",look:"casual",bg:"camp",pri:2,when:G=>rdIn(G,"chaba")&&rdFl(G,"cbAloneCold")&&pairAfter(G,"cbx_alone",4),steps:[rdMk,
  {n:"nar",t:"ทุกคนกลับจากคาราโอเกะ ร้องเพลงต่อกันในรถเสียงดัง ชบายืนรอเปิดประตูค่ายให้ เหมือนทุกครั้ง"},
  {n:"nar",t:"มะลิยื่นแท่งไฟคาราโอเกะอันเล็กให้ชบา 'ซื้อมาฝากค่ะ' ชบารับไว้ แล้วไม่รู้จะพูดอะไร"},
  {n:"chaba",f:"pout",l:"casual",t:"…ผู้จัดการ วันนั้นบอกว่าคนอื่นอ่อนไหวเอง แต่มะลิซื้อของมาฝาก ชบาควรพูดอะไร"},
  {n:"nar",t:"ชบามองแท่งไฟในมือ",choice:[
   {t:"วันนั้นฉันพูดผิด ลองพูดว่า 'ขอบใจ ครั้งหน้าชบาไปด้วยได้ไหม'",fx:G=>{rdSet(G,"cbAloneCold",0);rdSet(G,"cbFriend",1);add(G,"chaba","bond",3);},then:[
    {n:"chaba",f:"flustered",l:"casual",t:"…มะลิ ขอบใจ ครั้งหน้า ชบาไปด้วยได้ไหม"},
    {n:"mali",f:"happy",l:"casual",t:"ได้สิคะพี่ชบา! ศุกร์หน้าเลย!"},
    {n:"chaba",f:"happy",l:"casual",t:"…ศุกร์หน้า จดแล้ว"}]},
   {t:"พูดว่าขอบใจก็พอ",fx:G=>{add(G,"chaba","bond",1);},then:[{n:"chaba",f:"happy",l:"casual",t:"…ขอบใจ"},{n:"nar",t:"มะลิยิ้ม แล้วเดินเข้าห้องไป ชบายืนถือแท่งไฟอยู่หน้าประตูอีกพักใหญ่"}]}]}]}];

const rdChatSeenAny=rdChatSeen;

/* ---------- camp talk once resolved ---------- */
const RD_TALK=[
 {need:G=>rdFl(G,"bbFree")&&rdIn(G,"baibua"),sk:[["baibua","วางดี ๆ เจ้า"],["k","ใบบัวไม่ยิ้ม!"],["baibua","วันนี้บ่อยากยิ้มเจ้า …แต่ข้าวซอยอร่อย เลยยิ้มนิดหนึ่ง"]]},
 {need:G=>rdFl(G,"bbFree")&&rdIn(G,"baibua"),sk:[["k","วันนี้ใบบัวขอโทษไปสามครั้งเอง หนูนับ!"],["baibua","สามครั้งนั้นหนูผิดจริงเจ้า"]]},
 {need:G=>rdFl(G,"ttGoal")&&rdIn(G,"tabtim"),sk:[["tabtim","วันนี้แพ้ซ้อมพลอย บ่หัวเราะกลบเด้อ ขอแก้มือ!"],["p","…มาสิ"]]},
 {need:G=>rdFl(G,"ttGoal")&&rdIn(G,"tabtim"),sk:[["tabtim","(ขีดเส้นบนกระดาน 'แมวส้ม → ระดับประเทศ' เพิ่มอีกหนึ่งขีด)"],["tabtim","วันอาทิตย์พักเด้อ พี่ผู้จัดการสั่ง!"]]},
 {need:G=>rdFl(G,"alBoth")&&rdIn(G,"alicia"),sk:[["alicia","สัปดาห์นี้มีคอนเสิร์ต ซ้อมเบาค่ะ It's a plan."],["r","ตารางของเธอแม่นกว่าของฉันอีก"]]},
 {need:G=>rdFl(G,"alBoth")&&rdIn(G,"alicia"),sk:[["alicia","(ฮัมเพลงของ Sportygal ไปพร้อมจังหวะตีเป้า)"]]},
 {need:G=>rdFl(G,"cbFriend")&&rdIn(G,"chaba"),sk:[["chaba","…มะลิ วันนี้รู้สึกยังไง"],["m","พี่ชบาถามด้วย! ดีค่ะ~ ดีมากเลย"]]},
 {need:G=>rdFl(G,"cbFriend")&&rdIn(G,"chaba"),sk:[["tabtim","ชบาได้สามสิบแปดคะแนน! ฮ่า ๆ"],["chaba","…อีกเพลง"]]}];

/* ---------- Alicia's concert weeks ---------- */
const AL_GIG_PLACE=["ลพบุรี","กรุงเทพฯ","ขอนแก่น","หาดใหญ่","เชียงใหม่","พัทยา"];
const alGigS=G=>(G.alGig=G.alGig||{n:0,next:null,ann:null});
const alGigShare=G=>Math.min(40000,20000+2000*alGigS(G).n);
function alGigOn(G){return rdIn(G,"alicia");}
function alGigBooked(G,abs){return (G.bookings||[]).some(b=>(b.a==="alicia"||b.b==="alicia")&&absWeek(G)+(b.week-G.week)===abs);}
function alGigPlan(G,rng){const S=alGigS(G),now=absWeek(G);S.next=now+4+Math.floor((rng?rng():Math.random())*3);while(alGigBooked(G,S.next))S.next++;}
/* fights can't be booked for her in a concert week (acceptOffer asks) */
function alGigBlock(G,id,week){if(id!=="alicia"||!G.alGig||G.alGig.next==null)return null;return absWeek(G)+(week-G.week)===G.alGig.next?"อลิเซียมีคิวคอนเสิร์ตกับ Sportygal สัปดาห์นั้น รับไฟต์ไม่ได้":null;}
/* runs after the week's training (engine.weekTrain) */
function alGigWeek(G,rng){if(!alGigOn(G))return;const S=alGigS(G),now=absWeek(G),f=G.F.alicia;
  if(S.next==null||S.next<now){alGigPlan(G,rng);return;}
  if(S.next===now){const both=rdFl(G,"alBoth"),mul=both?.6:.5;
    for(const k in (f.gains||{})){const cut=f.gains[k]*(1-mul);f.a[k]=Math.max(0,f.a[k]-cut);f.gains[k]-=cut;}
    f.fatigue=Math.min(100,(f.fatigue||0)+(both?6:12));const sh=alGigShare(G);G.cash+=sh;G.rep=Math.round(((G.rep||0)+.1)*100)/100;S.n++;
    (G.log=G.log||[]).push(`♪ อลิเซียร้องคอนเสิร์ต Sportygal ที่${AL_GIG_PLACE[(S.n-1)%AL_GIG_PLACE.length]} ค่ายได้ส่วนแบ่ง ฿${sh.toLocaleString()}${both?" · ซ้อมเบาตามตารางที่วางไว้":" · ซ้อมได้ครึ่งเดียว ล้าเพิ่ม"}`);
    alGigPlan(G,rng);return;}
  if(S.next-now===2&&S.ann!==S.next){while(alGigBooked(G,S.next))S.next++;if(S.next-now!==2)return;S.ann=S.next;(G.pops=G.pops||[]).push({id:"al_gig",k:"al_gig",at:S.next});}}
const alGigWkLabel=(G,abs)=>{let w=G.week+(abs-absWeek(G));while(w>52)w-=52;return w;};
if(typeof POP_DYN!=="undefined")POP_DYN.al_gig=(G,q)=>{const f=G.F.alicia;if(!f)return null;const S=alGigS(G),both=rdFl(G,"alBoth");
  return {ic:"♪",t:"คิวคอนเสิร์ตของอลิเซีย",d:`อลิเซียมีคอนเสิร์ตกับ Sportygal ที่${AL_GIG_PLACE[S.n%AL_GIG_PLACE.length]} สัปดาห์ที่ ${alGigWkLabel(G,q.at)} · สัปดาห์นั้นรับไฟต์ให้เธอไม่ได้ ${both?"ซ้อมเบาตามตารางที่วางไว้":"ซ้อมได้ครึ่งเดียว และล้าเพิ่ม"}`,
    res:`ค่ายจะได้ส่วนแบ่ง ฿${alGigShare(G).toLocaleString()}`,faces:[f]};};

/* ---------- register ---------- */
(function(){for(const c in RD_CHATS){if(typeof CHAT!=="undefined"){CHAT[c]=CHAT[c]||[];if(!CHAT[c].some(x=>x.id===RD_CHATS[c].id))CHAT[c].push(RD_CHATS[c]);}}
  if(typeof EVENTS!=="undefined")for(const e of RD_EV)if(!EVENTS.some(x=>x.id===e.id))EVENTS.push(e);
  if(typeof CTALK_AFTER!=="undefined")CTALK_AFTER.push(...RD_TALK);})();

/* v1.91.467 (Man 15 Dec: "bring the champions' romance up to the five heroines"): ten more chats each, a small quarrel and making up
   twice, a scene where she looks after the manager, four more date moments, camp talk. Cards wait for new art. Ships with region.js. */
const rlOk=(G,c)=>typeof rgdIn==="function"&&rgdIn(G,c);
const rlLov=(G,c,w)=>typeof rgdL==="function"&&rgdL(G,c)&&rgdLW(G,c)>=w;
const rlGo=G=>typeof rgdGap!=="function"||rgdGap(G);
const rlMk={fx:G=>{if(typeof rgdMark==="function")rgdMark(G);}};
const rlS=(c,f,t)=>({n:c,f,l:"casual",t}),rlN=t=>({n:"nar",t});
const rlBond=(c,n)=>({inject:G=>{add(G,c,"bond",n);return [rlN(`ความสนิทกับ${G.F[c].name} +${n}`)];}});
const rlInC=c=>G=>rlOk(G,c);

const RL_CHATS={
 baibua:[
  {id:"bbl_khaosoi",x:[["ข้าวซอยป้าแดงใส่ไข่ต้มด้วยเจ้า ที่บ้านหนูไม่ใส่",[["ชอบแบบไหนมากกว่า",2,"…แบบที่กินกับผู้จัดการเจ้า"],["ลองสั่งแบบบ้านเธอดูไหม",1,"ป้าแดงบอกว่าทำได้ แต่ต้องจ่ายเพิ่มสิบบาทเจ้า"],["ไข่ต้มก็ดีนะ",1,"ดีเจ้า"]]],["ตอนหนูเด็ก แม่ห่อข้าวซอยใส่ปิ่นโตไปให้ที่ค่ายพ่อทุกวันพระ",[["คิดถึงบ้านไหม",2,"…คิดถึงเจ้า แต่ที่นี่ก็มีคนกินข้าวด้วยแล้ว"],["แม่ใจดีนะ",1,"ใจดีเจ้า ปิ่นโตยังอยู่ที่บ้าน"],["ไกลไหม",0,"บ่ไกลเจ้า เมืองเดียวกัน"]]],["วันหยุดหน้าหนูทำข้าวซอยสูตรแม่ให้กินเน้อ",[["รอเลย",2,"…ถ้าไม่อร่อย บอกตรง ๆ เน้อเจ้า"],["ช่วยหั่นผักได้ไหม",2,"ได้เจ้า หั่นหอมแดงเก่งไหม"],["ไม่ต้องลำบากหรอก",0,"…บ่ลำบากเจ้า"]]]]},
  {id:"bbl_weave",x:[["หนูทอผ้าเป็นเจ้า ยายสอนตั้งแต่เจ็ดขวบ",[["ทอผ้าเป็นด้วยเหรอ",1,"ลายตีนจกเจ้า ช้ามาก ผืนหนึ่งสามเดือน"],["มือเธอเก่งทั้งต่อยทั้งทอ",2,"…มือเดียวกันเจ้า ต่อยแล้วต้องพักก่อนทอ ไม่งั้นเส้นด้ายหย่อน"],["ทำไมไม่ซื้อเอา",0,"ทอเองมันได้ใจเจ้า"]]],["ลายที่หนูชอบที่สุดคือลายนาค ยายบอกว่ามันปกป้องคนที่ใส่",[["ทอให้ฉันสักผืนได้ไหม",2,"…ทออยู่แล้วเจ้า แต่ยังบ่บอกว่าของใคร"],["ลายสวยนะ",1,"สวยแต่ยากเจ้า"],["นาคเหรอ น่ากลัวนะ",0,"บ่น่ากลัวเจ้า ใจดี"]]],["ถ้ามือหนูสั่นตอนทอ แปลว่าใจหนูยังไม่นิ่งเจ้า",[["วันนี้มือนิ่งไหม",2,"…นิ่งเจ้า ตั้งแต่ผู้จัดการมานั่งข้าง ๆ"],["ลองพักก่อนก็ได้",1,"พักเจ้า"],["ฝึกบ่อย ๆ ก็หาย",0,"…เจ้า"]]]]},
  {id:"bbl_loud",x:[["วันนี้หนูตะโกนในเวทีอีกแล้วเจ้า แต่ลงมาบ่ได้ขอโทษใคร",[["เก่งมาก",2,"…รู้สึกแปลก แต่เบาเจ้า"],["ใครว่าอะไรไหม",1,"กะทิบอกว่าใบบัวเท่ เจ้า"],["ตะโกนอะไรล่ะ",0,"'อีกลูก!' เจ้า"]]],["หนูยังบ่รู้ว่าคนไหนคือหนู แต่ตอนนี้บ่รีบแล้วเจ้า",[["ไม่ต้องรีบเลย",2,"…เจ้า ค่อย ๆ หาไปด้วยกันเน้อ"],["ฉันชอบทั้งสองแบบ",1,"…ชอบแบบที่ตะโกนด้วยเหรอเจ้า"],["สำคัญด้วยเหรอ",0,"สำคัญกับหนูเจ้า"]]],["พรุ่งนี้ถ้าหนูหน้าบึ้ง บ่ต้องตกใจเน้อเจ้า แค่ง่วง",[["ตกลง หน้าบึ้งได้",2,"…ขอบคุณเจ้า บ่มีใครเคยอนุญาตหนูเลย"],["ไปนอนเร็ว ๆ สิ",1,"นอนเจ้า"],["ยิ้มไว้ดีกว่า",0,"…เจ้า"]]]]},
  {id:"bbl_dad",x:[["พ่อเดินได้ไกลขึ้นแล้วเจ้า วันนี้เดินรอบสระบัวได้สามรอบ",[["ดีใจด้วยนะ",2,"…หนูร้องไห้ตอนแม่ส่งคลิปมาเจ้า"],["พ่อแข็งแรงขึ้นเยอะ",1,"กินยาตรงเวลา แม่คุมเจ้า"],["อีกนานไหมกว่าจะหาย",0,"บ่รู้เจ้า"]]],["พ่อถามว่าค่ายนี้ดูแลหนูดีไหม",[["บอกพ่อว่ายังไง",2,"บอกว่าดีเจ้า ดีจนบ่อยากกลับบ้านเลย …อันนี้บ่ได้บอกพ่อ"],["ฉันจะดูแลเต็มที่",2,"…หนูจะบอกพ่อเจ้า"],["พ่อห่วงนะ",1,"ห่วงทุกวันเจ้า"]]],["วันหนึ่งไปเยี่ยมพ่อด้วยกันได้บ่เจ้า",[["ไปแน่นอน",2,"…พ่อจะสอนผู้จัดการตั้งการ์ดเจ้า เตรียมใจไว้เน้อ"],["พ่อจะว่าอะไรไหม",1,"พ่อจะถามเยอะเจ้า"],["ถ้าว่าง",0,"…เจ้า"]]]]},
  {id:"bbl_kati",x:[["กะทิสอนหนูพูดเสียงดังเจ้า ให้ตะโกน 'ข้าวเย็น!' ทั่วค่าย",[["ทำได้ไหม",1,"ได้ครั้งที่สี่เจ้า ครูแดงสะดุ้ง"],["กะทิเป็นครูที่ดีนะ",2,"ดีเจ้า แต่หนูสอนกะทินวดคอคืน กะทินวดแรงไปหน่อย"],["อย่าเสียงดังเกินไปนะ",0,"…เจ้า"]]],["เราเป็นพี่น้องร่วมสายท่าเสาเจ้า แต่ไม่เหมือนกันเลย",[["ต่างกันยังไง",2,"กะทิสู้ด้วยใจ หนูสู้ด้วยความกลัวที่ไม่ยอมแพ้เจ้า"],["แต่สนิทกันนะ",1,"สนิทเจ้า กะทินอนห้องหนูบ่อย"],["ก็ดีแล้ว",0,"ดีเจ้า"]]],["กะทิแอบถามหนูว่าชอบผู้จัดการไหม",[["ตอบว่าอะไร",2,"…หนูบอกว่าความลับเจ้า แต่หน้าหนูแดงก่อนพูด"],["กะทิสอดรู้นะ",1,"กะทิรู้ทุกเรื่องในค่ายเจ้า"],["ไม่ต้องตอบก็ได้",0,"…บ่ได้ตอบเจ้า"]]]]},
  {id:"bbl_spa",x:[["แม่ส่งน้ำมันนวดสูตรสปามาให้ทั้งค่ายเจ้า",[["ขอบคุณแม่ด้วยนะ",1,"แม่ฝากบอกว่าให้ผู้จัดการใช้ก่อนเจ้า"],["เธอนวดให้ฉันได้ไหม",2,"…ได้เจ้า แต่ห้ามบ่นว่าเจ็บ"],["หอมดีนะ",1,"ตะไคร้กับไพลเจ้า"]]],["ที่สปาหนูนวดลูกค้าไม่ได้ เพราะต้องยืนต้อนรับ แต่หนูนวดเก่งที่สุดในบ้าน",[["น่าเสียดายนะ",2,"…ที่นี่หนูนวดให้คนที่หนูอยากนวดได้เจ้า"],["ทำไมไม่บอกแม่",1,"บอกแล้วเจ้า แม่ว่าหน้าหนูขายได้ดีกว่ามือ"],["ต้อนรับก็สำคัญ",0,"…เจ้า"]]],["ถ้าวันหนึ่งหนูเปิดห้องนวดในค่ายนี้ จะมีคนมาไหมเจ้า",[["มีแน่นอน ฉันจองคิวแรก",2,"…จองแล้วเน้อ หนูจดไว้"],["นักมวยทุกคนต้องมา",1,"ครูแดงด้วยเจ้า เข่าครูแข็งมาก"],["ลองดูสิ",1,"ลองเจ้า"]]]]},
  {id:"bbl_rain",x:[["ฝนตกหนักเจ้า หนูชอบฟังเสียงฝนบนหลังคาสังกะสี",[["ฟังด้วยกันไหม",2,"…เจ้า นั่งตรงนี้เลย"],["ชอบเพราะอะไร",1,"มันดังจนบ่มีใครได้ยินหนูร้องเพลงเจ้า"],["ฝนทีไรเปียกทั้งค่าย",0,"…เจ้า"]]],["หนูร้องเพลงคำเมืองที่ยายสอน เพลงกล่อมเด็กเจ้า",[["ร้องให้ฟังได้ไหม",2,"…รอฝนตกหนักกว่านี้ก่อนเจ้า"],["ยายร้องเพราะไหม",1,"เพราะเจ้า หนูร้องเพี้ยนกว่ายาย"],["ฟังไม่ออกแน่ ๆ",0,"บ่เป็นไรเจ้า"]]],["…ฝนหนักแล้ว หนูร้องแล้วนะเจ้า อย่าหัวเราะ",[["ไม่หัวเราะ เพราะมาก",2,"…เพราะจริงเหรอเจ้า"],["ร้องต่ออีกเพลง",2,"อีกเพลงเดียวเจ้า ฝนจะหยุดแล้ว"],["เบาไปนิด",0,"ฝนดังเจ้า"]]]]},
  {id:"bbl_tough",x:[["วันนี้มีคนบอกว่าหนูดูบอบบาง ไม่น่าจะชกมวยได้",[["เขาไม่รู้จักเธอ",2,"…เจ้า แล้วหนูก็บ่ได้ขอโทษเขาด้วย"],["เธอตอบว่าอะไร",1,"บอกว่า 'มาซ้อมด้วยกันไหมเจ้า' เขาหนีไปเลย"],["ไม่ต้องสนใจ",1,"บ่สนใจแล้วเจ้า"]]],["บัวในสระดูบาง แต่รากยาวมากเจ้า ยายบอก",[["เหมือนเธอเลย",2,"…ผู้จัดการพูดเหมือนยายเลยเจ้า"],["ยายฉลาดนะ",1,"ยายฉลาดที่สุดในบ้านเจ้า"],["บัวก็คือบัว",0,"…เจ้า"]]],["ถ้าหนูล้ม หนูจะลุกช้า ๆ แต่ลุกทุกครั้งเจ้า",[["ฉันจะรอทุกครั้ง",2,"…ขอบคุณเจ้า"],["ไม่ต้องล้มเลยดีกว่า",1,"…ล้มบ้างก็ได้เจ้า"],["ลุกเร็ว ๆ ดีกว่า",0,"ช้า ๆ เจ้า"]]]]},
  {id:"bbl_star",x:[["ดาวที่ดอยชัดกว่าที่ค่ายเจ้า",[["อยากขึ้นดอยไหม",2,"…ไปเจ้า วันหยุดหน้า"],["ที่นี่ก็สวยนะ",1,"สวยเจ้า เพราะมีคนนั่งดูด้วย"],["มองไม่ค่อยเห็นเลย",0,"…ไฟเมืองเยอะเจ้า"]]],["ตอนเด็กหนูนอนบนหลังคาค่ายพ่อ นับดาวกับพ่อ",[["นับได้กี่ดวง",1,"ร้อยกว่าแล้วหลับทุกที เจ้า"],["อยากนับกับฉันไหม",2,"…นับไปด้วย ถ้าหลับ ห้ามปลุกเน้อเจ้า"],["หลังคาอันตรายนะ",0,"พ่อจับไว้เจ้า"]]],["ดวงนั้นสว่างที่สุด หนูขอพรไว้แล้วเจ้า",[["ขอว่าอะไร",2,"…บอกบ่ได้เจ้า แต่เกี่ยวกับคนที่นั่งข้าง ๆ"],["ขอให้ชนะเหรอ",1,"บ่ใช่เจ้า"],["ดาวขอพรไม่ได้หรอก",0,"…ได้เจ้า"]]]]},
  {id:"bbl_after",need:G=>typeof rgdL==="function"&&rgdL(G,"baibua"),x:[["…บัว ผู้จัดการเรียกหนูว่าบัวได้แล้วเน้อเจ้า",[["บัว",2,"…เจ้า ได้ยินแล้วใจเต้นเจ้า"],["เขินเหรอ",1,"เขินเจ้า อย่าล้อ"],["ใบบัวก็ได้",0,"…บัวดีกว่าเจ้า"]]],["แม่ถามว่าพาแฟนมาบ้านเมื่อไหร่",[["เสาร์นี้เลย",2,"…แม่จะยืนต้อนรับเองเจ้า เตรียมใจรับรอยยิ้มแบบสปาเลย"],["บอกแม่แล้วเหรอ",1,"แม่เดาเองเจ้า"],["ยังไม่พร้อม",0,"…เจ้า"]]],["อยู่กับผู้จัดการ หนูบ่ต้องเป็นใครเลยเจ้า",[["เป็นบัวก็พอ",2,"…เจ้า บัวคนนี้แหละ"],["ฉันก็เหมือนกัน",2,"…งั้นเราเป็นตัวเองด้วยกันเน้อเจ้า"],["ดีแล้ว",0,"ดีเจ้า"]]]]}],
 tabtim:[
  {id:"ttl_somtam",x:[["พี่ผู้จัดการ! ข้อยตำส้มตำปูปลาร้าให้ทั้งค่ายแล้วเด้อ",[["เผ็ดแค่ไหน",1,"พริกสิบเม็ด ครูแดงกินแล้วเหงื่อแตก ฮ่า ๆ"],["ขอจานใหญ่สุด",2,"จานใหญ่สุดเป็นของพี่อยู่แล้ว ข้อยแยกไว้ให้เด้อ"],["ไม่กินปลาร้า",0,"โอ๊ย! บ่กินปลาร้ากะบ่แม่นคนแล้วเด้อ ล้อเล่น ทำไทยให้"]]],["แม่ข้อยตำส้มตำขายตลาดเช้ามาสามสิบปี ข้อยตำครกแรกตอนห้าขวบ",[["เหมือนต่อยมวยเลยนะ",2,"แม่น! จังหวะสาก จังหวะหมัด ข้อยถึงหมัดหนัก ฮ่า ๆ"],["แม่เก่งนะ",1,"เก่งคัก ขายหมดก่อนเก้าโมงทุกวัน"],["ห้าขวบเลยเหรอ",0,"ตำแล้วร้องไห้ เผ็ดตา"]]],["พรุ่งนี้มาช่วยข้อยตำได้บ่ จะสอนสูตรลับ",[["ไปแน่นอน",2,"สูตรลับคือมะนาวต้องบีบตอนท้าย อย่าบอกใครเด้อ!"],["ทำไม่เป็นนะ",1,"ข้อยสอนจนเป็น พี่ผู้จัดการฉลาด"],["ซื้อกินดีกว่า",0,"…บ่ได้ฟีลเด้อ"]]]]},
  {id:"ttl_brothers",x:[["พี่เพชรส่งคลิปตัวเองฝึกเด็กในหมู่บ้านมา เขาใจดีกับเด็กกว่าใจดีกับข้อย ฮ่า ๆ",[["อิจฉาเหรอ",1,"นิดหนึ่ง! ตอนเด็กข้อยเป็นกระสอบทรายของเขา"],["เขาภูมิใจเธอนะ",2,"…เขาบ่เคยพูด แต่เขาโพสต์คลิปข้อยทุกไฟต์"],["ก็ดีแล้ว",0,"ดีเด้อ"]]],["พี่นิลยังพิมพ์สั้นทุกข้อความ 'ดี' 'ไม่ดี' 'กินข้าว'",[["ก็สื่อสารอยู่นะ",2,"แม่น! สามคำนั้นข้อยแปลออกหมดแล้วเด้อ"],["พูดน้อยจัง",1,"น้อยคักอีหลี"],["ไม่ชอบเหรอ",0,"ชอบ แต่อยากให้พิมพ์ยาวกว่านี้"]]],["ถ้าวันหนึ่งสามพี่น้องได้ขึ้นเวทีเดียวกัน ข้อยคงร้องไห้ก่อนระฆัง",[["ร้องได้เลย",2,"…บ่หัวเราะกลบเด้อ สัญญา"],["คงเป็นไฟต์ที่ดีมาก",1,"ดีที่สุดในโลก"],["อย่าเพิ่งคิดไกล",0,"ฮ่า ๆ คิดไปแล้ว"]]]]},
  {id:"ttl_ranking",x:[["อันดับประเทศอัปเดตแล้ว ข้อยขึ้นมาที่เจ็ดเด้อ!",[["เก่งมาก!",2,"เจ็ด! อีกหกคน! ข้อยเขียนกระดานแล้ว"],["ขึ้นมาสองอันดับ",1,"สองอันดับในสามเดือน คำนวณแล้วอีกปีครึ่งถึงหนึ่ง!"],["อันดับไม่สำคัญหรอก",0,"…สำคัญกับข้อยเด้อ"]]],["แต่ครั้งนี้ข้อยบ่ได้แอบซ้อมตีสี่เด้อ พักวันอาทิตย์ตามที่พี่สั่ง",[["เห็นไหม พักแล้วยังดีขึ้น",2,"…แม่นอีหลี ข้อยบ่เชื่อมาตั้งนาน"],["ดีมาก",1,"ดีคัก!"],["แอบซ้อมบ้างก็ได้",0,"บ่ได้เด้อ พี่สั่งแล้ว"]]],["คืนนี้ข้อยเลี้ยงส้มตำทั้งค่าย ฉลองอันดับเจ็ด!",[["ฉันจ่ายเอง",2,"บ่ได้! ข้อยเลี้ยง! พี่จ่ายตอนข้อยถึงอันดับหนึ่ง"],["ไปเลย",1,"ไปเด้อ!"],["เลี้ยงทุกอันดับเลยเหรอ",0,"ทุกอันดับ! ฮ่า ๆ"]]]]},
  {id:"ttl_fah",x:[["ฟ้าท้าข้อยแข่งกินพริกอีกแล้ว รอบนี้ข้อยแพ้",[["แพ้ได้ไง",1,"ฟ้าแอบกินนมก่อน! โกง! ฮ่า ๆ"],["สนิทกันมากนะสองคนนี้",2,"ซี้คักอีหลี ฟ้าปากแข็งแต่ใจดีที่สุดในค่าย"],["อย่ากินเผ็ดมากนะ",0,"ท้องข้อยเหล็กเด้อ"]]],["ฟ้าบอกว่าข้อยหัวเราะดังจนหมาวัดเห่า",[["จริงไหม",1,"จริง! หมาวัดเห่าทุกครั้ง"],["ฉันชอบเสียงหัวเราะเธอ",2,"…พี่พูดแบบนี้ ข้อยหัวเราะไม่ออกเลยเด้อ"],["เบาหน่อยก็ดี",0,"เบาบ่เป็นเด้อ"]]],["คืนนี้ฟ้าชวนข้อยไปซ่อมรถด้วยกัน ข้อยซ่อมบ่เป็น แต่ถือไฟฉายเก่ง",[["ไปเถอะ",1,"ไปเด้อ!"],["ถือไฟฉายก็ช่วยแล้ว",2,"แม่น! ไฟฉายสำคัญที่สุด ฟ้าบอกเอง"],["ระวังมือนะ",0,"ระวังแล้ว"]]]]},
  {id:"ttl_mor",x:[["ข้อยเปิดหมอลำในห้องซ้อม ครูแดงบอกให้เบาลง",[["เปิดดังเลย",2,"ครูแดงส่ายเอวตามด้วย! ข้อยเห็นนะ ฮ่า ๆ"],["เพลงอะไร",1,"ลำเต้ยเด้อ จังหวะดีเหมือนเตะ"],["เบาลงหน่อยก็ดี",0,"…เบาแล้ว"]]],["พ่อข้อยเป่าแคนเก่งมาก ตอนเด็กพ่อเป่าตอนข้อยนอน",[["พ่ออบอุ่นนะ",2,"…พ่อบ่เคยมาดูข้อยชก แต่เป่าแคนให้ข้อยนอนทุกคืน"],["เป่าแคนยากไหม",1,"ยาก ข้อยลองแล้วเป่าไม่ดัง"],["น่ารักดี",1,"น่ารักคัก"]]],["ถ้าวันหนึ่งพ่อมาดูข้อยชก ข้อยอยากให้พ่อเป่าแคนตอนข้อยขึ้นเวที",[["ฉันจะชวนพ่อเธอเอง",2,"…จริงบ่ พี่ผู้จัดการ ข้อยจะร้องไห้แล้วเด้อ"],["พ่อต้องมาแน่",1,"…หวังว่าแม่นเด้อ"],["ขอเพลงขึ้นเวทีก็ได้",0,"บ่เหมือนกันเด้อ"]]]]},
  {id:"ttl_kids",x:[["น้องคนเล็กสอบติดมหาลัยแล้ว! ค่าเทอมเทอมแรกข้อยจ่ายแล้วเด้อ",[["เก่งมากทั้งสองคน",2,"…ข้อยร้องไห้ตอนโอนเงิน ฮ่า ๆ บ่ได้หัวเราะกลบเลย"],["ภูมิใจไหม",1,"ภูมิใจคักอีหลี"],["แพงไหม",0,"แพง แต่คุ้ม"]]],["น้องบอกว่าโตขึ้นจะเป็นหมอ จะรักษาหลังพ่อ",[["ครอบครัวเธอดีมาก",2,"…ข้อยเลยต้องชกต่อเด้อ ให้ทันน้องเรียนจบ"],["หมอเหรอ เก่งจัง",1,"เก่งกว่าข้อยตั้งเยอะ"],["อีกนานเลยนะ",0,"หกปีเด้อ"]]],["บางทีข้อยก็อยากมีเงินเหลือซื้อของให้ตัวเองบ้าง",[["ซื้อเลย เธอสมควรได้",2,"…รองเท้าวิ่งคู่ใหม่ ข้อยดูมาสามเดือนแล้วเด้อ"],["วางแผนเงินกัน",1,"พี่ช่วยทำตารางให้หน่อยเด้อ"],["ประหยัดไว้ก่อน",0,"…ก็จริง"]]]]},
  {id:"ttl_ploy",x:[["พลอยถือเป้าให้ข้อยสามสิบนาที บ่บ่นสักคำ",[["พลอยใจดีนะ",1,"ใจดีแบบนิ่ง ๆ เด้อ"],["ตอนนี้เป็นเพื่อนกันแล้ว",2,"…แม่น ตอนแรกข้อยแซะเขา ตอนนี้ข้อยขอให้เขาสอนหมัด"],["พลอยเก่งไหม",0,"เก่งคัก! อัจฉริยะ"]]],["พลอยบอกว่าข้อยไม่ต้องเก่งกว่าใคร แค่เก่งกว่าตัวเองเมื่อวาน",[["พลอยพูดถูก",2,"…ประโยคนี้ข้อยเขียนไว้ใต้กระดานแล้วเด้อ"],["พูดเหมือนครูเลย",1,"พลอยเป็นครูโดยบ่รู้ตัว"],["ง่ายนะพูด",0,"แม่น ทำยาก"]]],["พรุ่งนี้ข้อยกับพลอยจะเปิดคลาสเตะให้เด็กโคราชในค่าย",[["ไอเดียดีมาก",2,"มวยโคราชสองสาย หมัดกับเตะ! ฮ่า ๆ"],["เด็กโคราชมีกี่คน",1,"สองคนเด้อ แต่สองคนก็คือคลาส"],["อย่าดุเด็กนะ",0,"บ่ดุ พลอยดุแทน"]]]]},
  {id:"ttl_night",x:[["ห้าทุ่มแล้ว ข้อยยังนอนบ่หลับ ตื่นเต้นไฟต์พรุ่งนี้",[["คุยกันไหม",2,"คุยเด้อ! คุยจนกว่าจะง่วง"],["นอนเถอะ",1,"…พยายามแล้วเด้อ"],["ลองนับแกะ",0,"นับไปสามร้อยแล้ว"]]],["ตอนเด็กก่อนไฟต์ แม่จะนวดเท้าให้ข้อยจนหลับ",[["คิดถึงแม่ไหม",2,"…คิดถึงคัก โทรหาแล้วแม่หลับไปแล้ว"],["ฉันนวดให้ได้นะ",2,"…จริงบ่ ข้อยเขินเด้อ"],["แม่ใจดีนะ",1,"ใจดีที่สุด"]]],["ง่วงแล้ว ขอบใจที่คุยด้วยเด้อพี่",[["ฝันดี ชนะแน่",2,"…แพ้ก็บ่หัวเราะกลบเด้อ แต่จะชนะ!"],["นอนได้แล้ว",1,"ราตรีสวัสดิ์เด้อ"],["พรุ่งนี้ตื่นทันนะ",0,"ตื่นทัน!"]]]]},
  {id:"ttl_cat",x:[["ทำไมคนเรียกข้อยว่าแมวส้ม พี่รู้บ่",[["เพราะผมสีส้มเหรอ",1,"ส่วนหนึ่ง! อีกส่วนคือตอนเด็กข้อยปีนต้นมะม่วงแล้วลงบ่ได้"],["เพราะเธอน่ารัก",2,"…พี่ อย่าพูดแบบนี้ตอนข้อยกินข้าว สำลักเด้อ"],["ไม่รู้สิ",0,"ฮ่า ๆ ไว้เล่าวันหลัง"]]],["พี่เพชรเป็นคนตั้ง แล้วทั้งหมู่บ้านเรียกตาม",[["ชื่อน่ารักดี",2,"บั้งไฟปีนี้ก็ชื่อแมวส้มเด้อ!"],["เธอชอบชื่อนี้ไหม",1,"ตอนแรกบ่ชอบ ตอนนี้ชอบ"],["ก็ดีนะ",0,"ดีเด้อ"]]],["พี่เรียกข้อยว่าแมวส้มได้เด้อ แต่เฉพาะตอนสองคน",[["แมวส้ม",2,"…เมี้ยว ฮ่า ๆ บ่ได้ตั้งใจ!"],["ทำไมเฉพาะสองคน",1,"เพราะคนอื่นเรียกแล้วข้อยบ่เขิน"],["ทับทิมดีกว่า",0,"…ก็ได้"]]]]},
  {id:"ttl_after",need:G=>typeof rgdL==="function"&&rgdL(G,"tabtim"),x:[["พี่ผู้จัดการ ตอนนี้ข้อยเรียกว่าพี่เฉย ๆ ได้บ่",[["ได้สิ",2,"พี่… โอ๊ย เขินคัก ฮ่า ๆ"],["ทำไมล่ะ",1,"เพราะพี่ผู้จัดการมันยาว ข้อยรีบ"],["เรียกเหมือนเดิมก็ได้",0,"…ก็ได้"]]],["แม่บอกว่าถ้าพาแฟนกลับโคราช แม่จะทำลาบเป็ดรอ",[["ไปกินลาบเป็ดกัน",2,"แม่จะถามพี่สิบคำถามเด้อ เตรียมตัว!"],["แม่รู้แล้วเหรอ",1,"ข้อยบ่ได้บอก ข้อยหน้าแดงเอง"],["ไว้วันหลัง",0,"…ได้"]]],["อยู่กับพี่ ข้อยบ่ต้องหัวเราะกลบอะไรเลยเด้อ",[["ร้องไห้ก็ได้นะ",2,"…รู้แล้ว เลยหัวเราะจริง ๆ ได้"],["ดีแล้ว",1,"ดีคัก"],["หัวเราะต่อไปนะ",1,"หัวเราะจริงเด้อ ไม่ได้กลบ"]]]]}],
 chaba:[
  {id:"cbl_boat",x:[["…วันนี้ออกเรือไม่ได้ ไม่มีทะเล",[["คิดถึงทะเลเหรอ",2,"…อือ ที่นี่มีแต่แม่น้ำ แม่น้ำไม่มีคลื่น"],["ไปพายเรือที่แม่น้ำไหม",2,"…เรือหางยาวก็ได้ ไปพรุ่งนี้"],["ซ้อมแทนสิ",0,"…ซ้อมแล้ว"]]],["บนเรือไม่ต้องพูด แค่ดูลม",[["เธอชอบที่ไม่ต้องพูดเหรอ",2,"…อือ คนบนเรือเข้าใจกันโดยไม่ต้องพูด"],["ลมบอกอะไรได้บ้าง",1,"…ฝนมาเมื่อไหร่ ปลาอยู่ตรงไหน"],["ไม่ต้องพูดก็เหงานะ",0,"…ม่ายเหงา"]]],["…ไปพายเรือพรุ่งนี้ ผู้จัดการพาย ชบาดูลม",[["ตกลง",2,"…ห้ามพายวน"],["ฉันพายไม่เป็นนะ",1,"…ชบาสอน"],["ชบาพายเองดีกว่า",0,"…ก็ได้"]]]]},
  {id:"cbl_brother",x:[["พี่ชายส่งรูปมา เดินถึงปลายท่าเรือแล้ว",[["ดีใจด้วยนะ",2,"…ชบาร้องไห้ อย่าบอกใคร"],["พี่เก่งมาก",1,"…พี่บอกว่าชบาเก่งกว่า"],["ไกลแค่ไหน",0,"…สามสิบก้าว"]]],["ตอนพี่เจ็บ ชบาซ่อมรถเข็นทุกอาทิตย์",[["เธอดูแลพี่มาตลอด",2,"…พี่ดูแลชบาก่อน ตอนเด็ก"],["ซ่อมเก่งเพราะแบบนี้",1,"…อือ"],["เหนื่อยไหม",0,"…ม่าย"]]],["…พี่ถามว่าผู้จัดการเป็นคนยังไง",[["ตอบว่าอะไร",2,"…ใจดี ตอบสั้น ๆ พี่หัวเราะ"],["อยากคุยกับพี่เธอ",2,"…วิดีโอคอลคืนนี้ พี่แหลงใต้เร็ว ฟังไม่ทันอย่าโกรธ"],["บอกว่าดีก็พอ",0,"…บอกแล้ว"]]]]},
  {id:"cbl_mali",x:[["…มะลิสอนชบาทำขนมครก",[["ทำได้ไหม",1,"…ไหม้สามหลุม"],["สนิทกันแล้วนะ",2,"…อือ เหมือนตอนเด็ก มะลิยังตามชบาไปทุกที่"],["อร่อยไหม",0,"…มะลิบอกว่าอร่อย โกหก"]]],["ตอนมะลิหกขวบ ชบาต้องย้ายบ้าน ม่ายได้บอกลา",[["ตอนนี้เจอกันแล้ว",2,"…อือ จดหมายสิบเอ็ดฉบับ ชบาให้มะลิแล้ว"],["เสียใจไหม",1,"…เสียใจสิบกว่าปี"],["มะลิจำได้ไหม",1,"…จำได้ มะลิจำทุกอย่าง"]]],["…มะลิกอดชบาทุกเช้า ห้าวินาที",[["ห้าวินาทีพอไหม",2,"…หกก็ได้ ถ้ามะลิ"],["ไม่ชอบเหรอ",1,"…ชอบ ม่ายบอกมะลิ"],["บอกให้หยุดสิ",0,"…ม่ายบอก"]]]]},
  {id:"cbl_food",x:[["…แกงไตปลาร้านนี้ ม่ายหรอย",[["แล้วร้านไหนอร่อย",2,"…ร้านแม่ที่ภูเก็ต ชบาทำเองก็ได้"],["ทำให้กินหน่อยสิ",2,"…เผ็ดนะ ห้ามบ่น"],["กินได้ก็พอ",0,"…ม่ายพอ"]]],["ครอบครัวชบามีร้านอาหารยี่สิบร้านทั่วใต้",[["ยี่สิบเลย",1,"…ยี่สิบสาม ล่าสุด"],["เธอชิมทุกร้านเหรอ",2,"…ชิมทุกร้าน ทุกเดือน ตอนเด็กเป็นงานของชบา"],["รวยจัง",0,"…ม่ายรวย เหนื่อย"]]],["วันอาทิตย์ ชบาทำแกงส้มให้ทั้งค่าย",[["รอเลย",2,"…ผู้จัดการได้ชามใหญ่"],["ช่วยได้ไหม",1,"…ล้างผัก"],["ไม่เผ็ดนะ",0,"…เผ็ด"]]]]},
  {id:"cbl_words",x:[["…ชบาฝึกพูดยาว ๆ วันนี้",[["พูดให้ฟังหน่อย",2,"…วันนี้อากาศดี ซ้อมดี มะลิยิ้ม ผู้จัดการยิ้ม ชบาก็… พอแค่นี้"],["ทำไมฝึก",1,"…จะได้ม่ายพูดผิด"],["ไม่ต้องฝึกก็ได้",1,"…อยากฝึก"]]],["คนอื่นพูดยาว ชบาฟังทัน แต่ตอบม่ายทัน",[["ฉันรอได้",2,"…ขอบใจ ผู้จัดการรอเก่ง"],["พิมพ์ตอบก็ได้",1,"…พิมพ์ช้ากว่าพูด"],["ตอบสั้นก็ได้",1,"…อือ"]]],["…วันนี้ชบาพูดกับผู้จัดการยาวที่สุดในเดือนนี้",[["ฉันรู้สึกได้",2,"…รู้สึกยังไง"],["พูดต่ออีกนิด",2,"…ม่าย พอแล้ว พรุ่งนี้พูดต่อ"],["นับด้วยเหรอ",0,"…รินสอน"]]]]},
  {id:"cbl_cat",x:[["แมวจรตัวเดิม ตอนนี้มีชื่อแล้ว",[["ชื่ออะไร",2,"…ลมใต้"],["ตั้งชื่อแล้วรักนะ",2,"…รักไปแล้ว ช่วยม่ายได้"],["ใครตั้ง",1,"…ชบา"]]],["ลมใต้นอนบนเป้าล่อทุกบ่าย",[["ชบายอมเหรอ",1,"…ยอม ซ้อมเป้าอื่น"],["น่ารักมาก",2,"…ถ่ายรูปไว้ ร้อยสิบสองรูป"],["ไล่ไปสิ",0,"…ม่าย"]]],["ถ้าชบากลับใต้ ลมใต้จะไปด้วย",[["แล้วฉันล่ะ",2,"…ผู้จัดการก็ไปด้วย"],["ดีแล้ว",1,"…อือ"],["เดินทางไกลนะ",0,"…นั่งเรือ"]]]]},
  {id:"cbl_storm",x:[["…คืนนี้พายุเข้า",[["กลัวไหม",1,"…ม่ายกลัว แต่ม่ายนอน"],["อยู่เป็นเพื่อนไหม",2,"…อยู่ อย่าถามว่าทำไม"],["ปิดหน้าต่างด้วยนะ",0,"…ปิดแล้ว"]]],["คืนที่พี่เรือคว่ำ ก็พายุแบบนี้",[["เธอไม่ต้องเล่าก็ได้",2,"…ขอบใจ ม่ายเล่า แค่นั่ง"],["ตอนนั้นเธออายุเท่าไหร่",1,"…สิบสาม"],["ตอนนี้ปลอดภัยแล้ว",1,"…อือ"]]],["…ลมเบาลงแล้ว",[["นอนได้แล้ว",2,"…นอน ผู้จัดการอย่าเพิ่งไป ห้านาที"],["ฉันจะอยู่ถึงเช้า",2,"…ม่ายต้องถึงเช้า …ถึงเช้าก็ได้"],["ฝันดีนะ",1,"…ฝันดี"]]]]},
  {id:"cbl_karaoke",x:[["…ชบาร้องคาราโอเกะได้สี่สิบห้าคะแนน",[["ขึ้นจากสามสิบแปดแล้ว",2,"…อือ ฝึกในห้องน้ำ"],["เพลงอะไร",1,"…เพลงลูกทุ่งใต้ ทับทิมเลือก"],["ร้องให้ฟังหน่อย",1,"…ม่าย อาย"]]],["มะลิบอกว่าชบาร้องไม่เพี้ยน แค่ช้า",[["มะลิพูดถูก",2,"…ช้าเพราะฟังดนตรี"],["ช้าก็ได้",1,"…อือ"],["ลองเร็วขึ้น",0,"…ม่าย"]]],["ครั้งหน้าไปคาราโอเกะ ผู้จัดการร้องคู่กับชบา",[["ตกลง",2,"…เลือกเพลงช้าด้วย"],["ร้องไม่เป็นนะ",1,"…ชบาก็ร้องไม่เป็น เท่ากัน"],["ร้องเดี่ยวดีกว่า",0,"…ก็ได้"]]]]},
  {id:"cbl_sail",x:[["…ชบาเป็นนักกีฬาเรือใบด้วย",[["เก่งไหม",1,"…ได้เหรียญเงินภาค"],["ทำไมไม่แข่งต่อ",2,"…เลือกมวย เพราะมวยม่ายต้องรอลม"],["เรือใบยากไหม",1,"…ยาก ต้องฟังลม"]]],["มวยกับเรือเหมือนกัน รอจังหวะ",[["เธอเลยชกรัวแบบนี้",2,"…รอนาน แล้วไปทีเดียว"],["น่าสนใจนะ",1,"…อือ"],["มวยต้องรุกสิ",0,"…รอก่อน"]]],["…วันหนึ่งพาผู้จัดการแล่นเรือใบ",[["รอวันนั้นอยู่",2,"…ห้ามเมาเรือ"],["ฉันว่ายน้ำไม่เป็นนะ",1,"…ชบาว่ายเป็น ม่ายต้องกลัว"],["อันตรายไหม",0,"…ม่าย ถ้าฟังชบา"]]]]},
  {id:"cbl_after",need:G=>typeof rgdL==="function"&&rgdL(G,"chaba"),x:[["…ว่างไหม",[["ว่าง",2,"…ม่ายมีอะไร …ลงมาหน่อย"],["ว่างเสมอสำหรับเธอ",2,"…อย่าพูดแบบนี้ เขิน"],["มีอะไรหรือเปล่า",0,"…ม่ายมีอะไร"]]],["ชบาม่ายเก่งเรื่องบอกความรู้สึก",[["ไม่ต้องบอกก็ได้",1,"…อยากบอก"],["ลองบอกทีละคำ",2,"…ชอบ …ผู้จัดการ …มาก จบ"],["ฉันรู้อยู่แล้ว",1,"…รู้ได้ไง"]]],["…วันนี้ห้ามขยับ ชบาจะพิงไหล่",[["พิงได้ทั้งคืน",2,"…ทั้งคืนไหล่ชา"],["ไม่ขยับเลย",2,"…ดี"],["ขยับนิดหนึ่งได้ไหม",0,"…ม่ายได้"]]]]}],
 alicia:[
  {id:"all_vlog",x:[["วันนี้ฉันถ่ายวล็อกในค่าย มะลิแย่งซีนทั้งคลิป",[["มะลิน่ารักนะ",1,"น่ารักจนยอดวิวสูงกว่าคลิปฉันเองค่ะ"],["ขอดูได้ไหม",2,"ได้ค่ะ ตัดเสร็จแล้ว คุณเห็นคนแรก"],["อย่าถ่ายฉันนะ",0,"…ถ่ายไปแล้วค่ะ แค่แขน"]]],["คอมเมนต์บอกว่าค่ายนี้ดูอบอุ่น ฉันตอบว่ามันอบอุ่นจริง",[["เธอพูดจริงใจ",2,"…ครั้งแรกที่ไม่ต้องเขียนสคริปต์ค่ะ"],["ดีที่มีคนชอบ",1,"มีคนอยากมาสมัครเรียนสามคนแล้วค่ะ"],["ระวังคอมเมนต์แย่ ๆ นะ",0,"ชินแล้วค่ะ"]]],["ตอนต่อไปฉันอยากถ่ายคุณทำบัญชี ใส่เพลงเศร้า",[["ไม่เอา",1,"ฮ่า ๆ งั้นใส่เพลงตื่นเต้นแทนค่ะ"],["ถ่ายได้ แต่ไม่โชว์หน้า",2,"Deal. แค่มือกับเครื่องคิดเลข คนดูต้องชอบแน่"],["ฉันไม่น่าสนใจหรอก",0,"…สำหรับฉันน่าสนใจค่ะ"]]]]},
  {id:"all_band",x:[["มาเบลล์กับมินนี่ฝากถามว่าเมื่อไหร่จะมาดูคอนเสิร์ต",[["ไปรอบหน้าเลย",2,"ฉันจองที่นั่งแถวหน้าให้แล้วค่ะ อย่าโบกแท่งไฟแรงนะ"],["ไม่ชอบเสียงดังนะ",1,"ที่ปิดหูฉันมีให้ค่ะ"],["ถ้าว่าง",0,"…ว่างค่ะ ฉันเช็กตารางคุณแล้ว"]]],["มินนี่ยังขอเบอร์ครูแดงไม่เลิก",[["ให้ไปเลย",1,"ฮ่า ๆ ครูแดงจะหนีไปบวชค่ะ"],["วงเธอสนุกนะ",2,"…สนุกค่ะ ฉันโชคดีที่มีพวกเธอ"],["ห้ามเด็ดขาด",0,"ฉันก็ห้ามอยู่ค่ะ"]]],["บางทีฉันคิดว่าถ้าไม่มีวง ฉันคงเลิกชกไปนานแล้ว",[["ทำไมล่ะ",2,"เพราะวงทำให้ฉันมีเงินซ้อม และมีคนเชียร์ตอนท้อค่ะ"],["มวยกับวงช่วยกัน",2,"…ใช่ค่ะ ไม่ได้แย่งกัน คุณเข้าใจ"],["คิดมากไปนะ",0,"…อาจจะค่ะ"]]]]},
  {id:"all_mom",x:[["แม่ซื้อทานตะวันให้ฉันดอกหนึ่ง วันเกิดยังไม่ถึงด้วยซ้ำ",[["แม่คิดถึงเธอ",2,"…แม่บอกว่าเห็นในตลาดแล้วนึกถึงหนูค่ะ"],["ดอกเดียวเองเหรอ",1,"ดอกเดียวทุกปีค่ะ ธรรมเนียม"],["ทานตะวันสวยนะ",1,"หันหาแดดค่ะ เหมือนฉันหันหาเวที"]]],["แม่ไม่เคยบอกให้ฉันเลือก แม่แค่ถามว่ากินข้าวหรือยัง",[["แม่ฉลาดนะ",2,"…ฉลาดที่สุดค่ะ"],["แม่เป็นห่วงนะ",1,"ห่วงแต่ไม่บังคับค่ะ"],["ก็ดีแล้ว",0,"ดีค่ะ"]]],["วันหนึ่งฉันจะพาแม่มาดูฉันชกที่ค่ายนี้",[["ฉันจะเตรียมที่นั่งให้",2,"…แม่จะพกแท่งไฟมาค่ะ ไม่ใช่ไฟมวย"],["แม่จะชอบไหม",1,"ชอบค่ะ แม่ชอบที่ที่มีคนกินข้าวพร้อมกัน"],["ไกลไหม",0,"ลพบุรีค่ะ ไม่ไกล"]]]]},
  {id:"all_english",x:[["มะลิขอให้ฉันสอนภาษาอังกฤษ ประโยคแรกที่ขอคือ 'Where is the toilet'",[["มีประโยชน์นะ",1,"ประโยชน์ที่สุดค่ะ"],["เธอสอนเก่งไหม",2,"มะลิเรียนเร็วมากค่ะ ตอนนี้พูด 'I'm hungry' ได้ทุกชั่วโมง"],["สอนฉันด้วยสิ",1,"ได้ค่ะ ประโยคแรก 'You look tired, go to sleep'"]]],["ตอนเด็กเพื่อนล้อว่าฉันเป็นฝรั่งพูดไทย ฝรั่งล้อว่าฉันเป็นไทยพูดอังกฤษ",[["เธอเป็นทั้งสองอย่าง",2,"…ทั้งสองอย่าง เหมือนวงกับมวยเลยค่ะ"],["เจ็บนะ",1,"ตอนนั้นเจ็บค่ะ ตอนนี้ไม่แล้ว"],["ไม่ต้องสนใจ",0,"…ค่ะ"]]],["ตอนนี้ฉันชอบที่ตัวเองไม่ต้องเลือกภาษาเดียว",[["ฉันชอบตอนเธอพูดปนกัน",2,"Really? …ขอบคุณค่ะ น่าอายนิดหน่อย"],["เท่ดีนะ",1,"เท่ค่ะ ใช่"],["พูดไทยล้วนก็ได้",0,"…ได้ค่ะ"]]]]},
  {id:"all_rin",x:[["รินกับฉันดูเทปด้วยกันเมื่อคืน รินนับ ฉันดูหน้าคน",[["สองคนเสริมกันนะ",2,"รินบอกว่าฉันอ่านคนเก่งกว่าเธอ ฉันจดไว้แล้วค่ะ"],["ใครเก่งกว่า",1,"ไม่บอกค่ะ ริน จะโกรธ"],["ดึกไปไหม",0,"ตีสองค่ะ รินบอกว่าเป็นค่าเฉลี่ย"]]],["รินเป็นคนแรกในค่ายที่ไม่เคยพูดเรื่องหน้าตาฉัน",[["รินดูแต่ฝีมือ",2,"…ใช่ค่ะ ฉันชอบตรงนั้นที่สุด"],["รินพูดน้อยนะ",1,"พูดน้อยแต่ตรงค่ะ"],["แปลกเหรอ",0,"…สำหรับฉันแปลกค่ะ"]]],["รินสอนฉันจดสถิติคอนเสิร์ต ฉันร้องผิดคีย์สามครั้งในยี่สิบเพลง",[["ฟังดูดีนะ",1,"รินบอกว่าต่ำกว่าค่าเฉลี่ยวงการค่ะ ฮ่า"],["อย่าให้ตัวเลขทำให้เครียด",2,"…ค่ะ จดแค่สนุก"],["น้อยมาก",0,"สามครั้งก็เยอะค่ะ"]]]]},
  {id:"all_tired",x:[["คืนนี้ฉันซ้อมเสร็จแล้วไปซ้อมเต้นต่อ",[["พักบ้างนะ",2,"…พักแล้วค่ะ พักสิบนาที ล้อเล่น จะพักจริง"],["ไหวเหรอ",1,"ไหวค่ะ แค่ขาสั่น"],["เก่งมาก",0,"…ขอบคุณค่ะ"]]],["ตั้งแต่คุยกับคุณวันนั้น ฉันลองพักวันจันทร์ทั้งวัน",[["รู้สึกยังไง",2,"…วันอังคารเตะแรงขึ้นค่ะ แปลกดี"],["ดีแล้ว",1,"ดีค่ะ"],["ไม่เสียซ้อมเหรอ",0,"ไม่เสียค่ะ ได้เพิ่ม"]]],["วันจันทร์หน้า ไปทำอะไรที่ไม่ใช่มวยหรือร้องเพลงด้วยกันไหมคะ",[["ไปเลย อยากไปไหน",2,"ปั่นจักรยานริมคูเมืองค่ะ ไม่ถ่ายวล็อกด้วย"],["นอนทั้งวันดีกว่า",1,"…ก็ได้ค่ะ นอนคนละห้อง"],["ไว้วันหลัง",0,"…ค่ะ"]]]]},
  {id:"all_fans",x:[["มีแฟนคลับส่งจดหมายมาที่ค่าย เด็กผู้หญิงอายุสิบขวบ",[["เขียนว่าอะไร",2,"'พี่อลิเซียทำให้หนูกล้าเรียนมวย' …ฉันอ่านสามรอบค่ะ"],["น่ารักมาก",1,"มีรูปวาดด้วยค่ะ ฉันใส่นวมฟ้า"],["เยอะไหม",0,"เดือนละสิบกว่าฉบับค่ะ"]]],["ฉันจะเขียนตอบทุกฉบับ ด้วยลายมือตัวเอง",[["ช่วยติดแสตมป์ได้ไหม",2,"…ได้ค่ะ ติดตรง ๆ นะ"],["เหนื่อยนะ",1,"เหนื่อยดีค่ะ"],["พิมพ์ก็ได้มั้ง",0,"ไม่ได้ค่ะ ต้องลายมือ"]]],["ถ้าวันหนึ่งเด็กคนนี้มาชกที่ค่ายนี้ ฉันจะสอนเอง",[["ค่ายเรารอเลย",2,"…สัญญาแล้วนะคะ"],["เธอจะเป็นครูที่ดี",2,"ครูที่ร้องเพลงได้ด้วยค่ะ"],["อีกนานนะ",0,"สิบปีค่ะ รอได้"]]]]},
  {id:"all_sunflower",x:[["ทุ่งทานตะวันลพบุรีบานแล้วค่ะ",[["อยากไปดูไหม",2,"…อยากค่ะ ไม่ถ่ายรูปด้วย แค่ดู"],["สวยไหม",1,"สวยที่สุดในโลกค่ะ"],["ไกลนะ",0,"…ค่ะ"]]],["ตอนเด็กฉันวิ่งในทุ่งจนหลงทาง แม่ตามหาสองชั่วโมง",[["แม่คงตกใจ",2,"แม่ไม่ดุค่ะ แค่กอดแน่นมาก"],["หลงได้ยังไง",1,"ดอกสูงกว่าตัวฉันค่ะ"],["ซนนะ",0,"ซนค่ะ"]]],["ถ้าไปทุ่งด้วยกัน ห้ามปล่อยมือนะคะ เดี๋ยวหลง",[["ไม่ปล่อยเลย",2,"…Good. ฉันจำแล้ว"],["เธอโตแล้วไม่หลงหรอก",1,"หลงได้ค่ะ ดอกยังสูงกว่าบางคน"],["ใช้ GPS ก็ได้",0,"…โรแมนติกมากค่ะ"]]]]},
  {id:"all_stage",x:[["ก่อนขึ้นเวทีคอนเสิร์ต ฉันพันมือเหมือนก่อนขึ้นเวทีมวย",[["ทำไมล่ะ",2,"มันทำให้ใจนิ่งค่ะ มือรู้ว่าต้องสู้"],["แปลกดี",1,"มาเบลล์ก็ว่าแปลกค่ะ"],["ไม่เจ็บมือเหรอ",0,"ผ้าบางค่ะ"]]],["บนเวทีทั้งสองแบบ ฉันกลัวเหมือนกันทุกครั้ง",[["กลัวแต่ก็ขึ้นไป",2,"…ใช่ค่ะ นั่นแหละที่ฉันภูมิใจ"],["กลัวอะไร",1,"กลัวผิดพลาดต่อหน้าคนเยอะ ๆ ค่ะ"],["ไม่น่ากลัวเลย",0,"…สำหรับคุณค่ะ"]]],["ครั้งหน้าคุณยืนข้างเวทีได้ไหมคะ ทั้งสองแบบ",[["ยืนทุกครั้ง",2,"…ฉันจะมองหาคุณก่อนเริ่มทุกครั้งค่ะ"],["ข้างเวทีมวยได้",1,"คอนเสิร์ตด้วยค่ะ ไม่ต่อรอง"],["ไม่รู้ว่าว่างไหม",0,"ฉันเช็กแล้วค่ะ ว่าง"]]]]},
  {id:"all_after",need:G=>typeof rgdL==="function"&&rgdL(G,"alicia"),x:[["ค่ายเพลงถามว่าฉันมีแฟนหรือยัง",[["ตอบว่าอะไร",2,"ตอบว่ามีค่ะ แล้วไม่ตอบอะไรต่อ ผู้จัดการวงเป็นลม"],["ไม่ต้องตอบก็ได้",1,"…ฉันอยากตอบค่ะ"],["มีปัญหาไหม",1,"มีนิดหน่อยค่ะ แต่ฉันเลือกเองได้"]]],["มาเบลล์บอกว่าตั้งแต่มีคุณ ฉันร้องเพลงรักได้เพราะขึ้น",[["จริงเหรอ",2,"…ฉันร้องโดยคิดถึงคนคนหนึ่งค่ะ"],["มาเบลล์แซวนะ",1,"แซวทุกวันค่ะ"],["ปกติก็เพราะอยู่แล้ว",1,"ขอบคุณค่ะ แต่ตอนนี้เพราะกว่า"]]],["คุณไม่เคยบอกให้ฉันเลือก ฉันเลยเลือกคุณเองค่ะ",[["ฉันดีใจมาก",2,"…ฉันก็ค่ะ ไม่ต้องจดเป็นสถิติ"],["เลือกได้หลายอย่างนะ",2,"ฉันเลือกทั้งวง มวย และคุณค่ะ ทั้งหมด"],["จริงจังจัง",0,"…จริงจังค่ะ"]]]]}]};

const RL_EV=[];
/* quarrel 1 / quarrel 2 / care, one set per champion */
const RL_SCN={
 baibua:{q1:{bg:"camp",s:[rlN("ใบบัวพับเสื้อผ้าของคุณที่ตากไว้ เรียงสีจากอ่อนไปเข้ม แล้วเก็บเข้าตู้ให้โดยไม่บอก"),rlN("คุณหาเสื้อตัวโปรดไม่เจอครึ่งชั่วโมง เพราะมันถูกพับไว้หลังสุด"),rlS("baibua","flustered","ขอโทษเจ้า หนูแค่อยากให้ห้องผู้จัดการเป็นระเบียบ…")],
   good:"ขอบใจนะ แต่ครั้งหน้าถามก่อนก็พอ ไม่ต้องขอโทษ",goodR:[rlS("baibua","happy","…บ่ต้องขอโทษ แต่ถามก่อน จำแล้วเจ้า"),rlN("วันต่อมาใบบัวเคาะประตู 'พับเสื้อให้ได้บ่เจ้า' แล้วรอคำตอบจริง ๆ")],
   bad:"เธอไม่ต้องทำให้ฉันทุกอย่างหรอก",badR:[rlS("baibua","pout","…เจ้า"),rlN("ทั้งวันใบบัวไม่เข้ามาใกล้ห้องคุณเลย ตกค่ำ คุณเห็นเธอนั่งพับผ้าพันมือของทุกคนในค่ายแทน"),rlS("baibua","flustered","หนูชอบดูแลคนเจ้า มันเป็นวิธีที่หนูบอกว่าห่วง"),rlN("คุณยื่นเสื้อตัวหนึ่งให้เธอพับ ใบบัวยิ้มออกมาเบา ๆ")]},
  q2:{bg:"night",s:[rlN("คุณลืมวันเกิดพ่อใบบัว ทั้งที่เธอเคยบอกและคุณรับปากจะโทรอวยพร"),rlN("ใบบัวไม่พูดอะไรสักคำ ยิ้มเหมือนเคาน์เตอร์สปาทั้งวัน"),rlS("baibua","happy","บ่เป็นไรเจ้า พ่อบ่ได้ถือ")],
   good:"เธอยิ้มแบบสปาอยู่นะ ไม่ต้องยิ้มก็ได้ ฉันผิดเอง",goodR:[rlS("baibua","pout","…หนูเสียใจเจ้า เสียใจที่ผู้จัดการลืม"),rlN("คืนนั้นคุณโทรหาพ่อเธอช้าไปหนึ่งวัน พ่อหัวเราะแล้วสอนคุณนวดเข่าทางโทรศัพท์"),rlS("baibua","happy","…คราวนี้ยิ้มจริงเจ้า")],
   bad:"ขอบใจที่ไม่ถือนะ",badR:[rlS("baibua","happy","เจ้า"),rlN("สองวันต่อมา คุณได้ยินเธอเตะกระสอบตอนดึก คุณเดินไปขอโทษตรง ๆ"),rlS("baibua","pout","…หนูบอกว่าบ่เป็นไร แต่มันเป็นเจ้า ครั้งหน้าหนูจะบอกตรง ๆ")]},
  care:{bg:"night",s:[rlN("คุณปวดหลังจนลุกไม่ไหวหลังยกกระสอบทรายทั้งวัน ใบบัวเดินเข้ามาพร้อมขวดน้ำมันนวดของแม่"),rlS("baibua","happy","นอนคว่ำเจ้า ห้ามบ่นว่าเจ็บ"),rlN("มือเธอกดลงตรงจุดที่ปวดพอดี แรงแต่ไม่เจ็บ เหมือนรู้ทางของกล้ามเนื้อทุกเส้น"),rlS("baibua","flustered","ที่สปาหนูบ่ได้นวดใคร วันนี้หนูนวดเพราะอยากนวดเจ้า"),rlN("ครึ่งชั่วโมงต่อมา คุณหลับไปโดยไม่รู้ตัว ตื่นมามีผ้าห่มลายตีนจกคลุมอยู่")]}},
 tabtim:{q1:{bg:"food",s:[rlN("ทับทิมเล่ามุกเรื่องคุณสะดุดสายระฆังให้ทั้งโต๊ะยาวฟัง ทั้งโต๊ะหัวเราะลั่น"),rlN("คุณยิ้มตาม แต่ไม่ได้หัวเราะ เธอสังเกตเห็น")],
   good:"มุกตลกนะ แต่วันนี้ฉันเหนื่อย ขอเรื่องอื่นได้ไหม",goodR:[rlS("tabtim","flustered","…โอ๊ย ข้อยขอโทษเด้อพี่ ข้อยอ่านพี่บ่ออก"),rlN("คืนนั้นทับทิมยื่นข้าวเหนียวมะม่วงให้หนึ่งกล่อง 'ค่าขอโทษ ฮ่า ๆ …ขอโทษจริงเด้อ'")],
   bad:"ไม่ต้องเอาเรื่องฉันไปเล่าทุกเรื่องก็ได้",badR:[rlS("tabtim","sad","…ข้อยบ่ได้ตั้งใจเด้อ"),rlN("ทับทิมเงียบทั้งมื้อ โต๊ะยาวเงียบตาม ฟ้าหันมามองคุณ"),rlN("ดึกคืนนั้นคุณไปเคาะห้องเธอ ขอโทษที่พูดแรง"),rlS("tabtim","happy","ข้อยก็ขอโทษ พรุ่งนี้ข้อยเล่ามุกตัวเองสะดุดแทนเด้อ ฮ่า ๆ")]},
  q2:{bg:"gym_night",s:[rlN("คุณให้ทับทิมพักไฟต์ใหญ่เพราะเข่าเริ่มบวม เธอรู้จากตารางไฟต์ ไม่ใช่จากคุณ"),rlS("tabtim","angry","พี่ตัดสินใจแทนข้อยโดยบ่ถามเลยเหรอ อันดับประเทศ…")],
   good:"ขอโทษที่ไม่ได้คุยก่อน แต่ฉันไม่อยากให้เข่าเธอพังก่อนถึงอันดับหนึ่ง",goodR:[rlS("tabtim","sad","…ถ้าพี่บอกตั้งแต่แรก ข้อยกะยอมเด้อ"),rlS("tabtim","happy","ต่อไปบอกข้อยก่อนเด้อ ข้อยฟังพี่อยู่แล้ว")],
   bad:"ฉันเป็นผู้จัดการ ฉันตัดสินใจเรื่องไฟต์",badR:[rlS("tabtim","sad","…แม่น พี่เป็นผู้จัดการ"),rlN("สามวันทับทิมไม่หัวเราะเลย จนคุณนั่งคุยกับเธอตรง ๆ ว่าห่วงเข่าเธอ"),rlS("tabtim","flustered","…ห่วงเข่าข้อยก็บอกว่าห่วงสิพี่ ข้อยบ่โกรธคนที่ห่วงข้อยเด้อ")]},
  care:{bg:"night",s:[rlN("คุณเป็นหวัดลงคอจนพูดไม่ออก ทับทิมเปิดประตูเข้ามาพร้อมหม้อต้มยำไก่บ้านกับข้าวเหนียวหนึ่งกระติ๊บ"),rlS("tabtim","happy","สูตรแม่เด้อ! กินแล้วเหงื่อออก หวัดหาย"),rlN("เธอนั่งเฝ้าคุณกินจนหมดชาม เล่าเรื่องตลกทีละเรื่องแต่เสียงเบากว่าทุกวัน"),rlS("tabtim","flustered","พี่บ่ต้องหัวเราะก็ได้เด้อ เจ็บคอ ข้อยหัวเราะแทนให้"),rlN("ก่อนออกจากห้อง เธอวางกระดาษโน้ตไว้ข้างหมอน 'พี่ป่วย ข้อยบ่หัวเราะตอนพี่ไม่อยู่โต๊ะยาว มันเงียบเกิน'")]}},
 chaba:{q1:{bg:"camp",s:[rlN("ชบาซ่อมพัดลมห้องคุณจนหมุนแรงที่สุด กระดาษบัญชีปลิวทั่วห้อง"),rlN("คุณเก็บกระดาษอยู่ครึ่งชั่วโมง ชบายืนมองที่ประตู")],
   good:"ขอบใจที่ซ่อมนะ ช่วยปรับให้เบาลงนิดหนึ่งได้ไหม",goodR:[rlS("chaba","flustered","…ขอโทษ ม่ายคิด"),rlN("ชบาช่วยเก็บกระดาษ แล้วเอาก้อนหินแบนสวย ๆ จากริมน้ำมาวางทับกองเอกสารให้ทุกกอง"),rlS("chaba","happy","…ทับกระดาษ ห้ามปลิวอีก")],
   bad:"ไม่ต้องซ่อมอะไรให้ฉันก็ได้",badR:[rlS("chaba","pout","…อือ"),rlN("ชบาไม่เข้าใกล้ห้องคุณทั้งอาทิตย์ จนพัดลมพังเองจริง ๆ คุณเดินไปขอให้เธอช่วย"),rlS("chaba","happy","…ซ่อมให้ คราวนี้เบา ๆ")]},
  q2:{bg:"river_night",s:[rlN("ชบาหายไปทั้งวันโดยไม่บอกใคร คุณโทรหาสิบครั้ง เธอไม่รับ"),rlN("ตกค่ำเธอกลับมา เปียกทั้งตัว ถือปลาตัวใหญ่หนึ่งตัว"),rlS("chaba","happy","…ไปตกปลาที่อ่าง ให้ผู้จัดการ")],
   good:"ฉันเป็นห่วงนะ ครั้งหน้าบอกก่อนได้ไหม แค่คำเดียวก็ได้",goodR:[rlS("chaba","surprised","…ห่วง"),rlS("chaba","flustered","…ม่ายเคยมีใครห่วงแบบนี้ ต่อไปบอก คำเดียว 'ไปทะเล' หรือ 'ไปอ่าง'"),rlN("วันต่อมาคุณได้ข้อความจากชบาตอนตีห้า 'ไปวิ่ง' สองคำ")],
   bad:"หายไปทั้งวันทำไมไม่บอกใคร",badR:[rlS("chaba","pout","…ขอโทษ"),rlN("ปลาตัวนั้นถูกย่างเงียบ ๆ ชบาไม่กินสักคำ คุณนั่งลงข้างเธอ ขอบคุณสำหรับปลา"),rlS("chaba","flustered","…ต่อไปบอกก่อน …ปลาอร่อยไหม")]},
  care:{bg:"night",s:[rlN("คุณนอนไม่หลับมาสามคืนเพราะเครียดเรื่องเงินค่าย ชบาเดินเข้ามาตอนตีหนึ่ง ไม่พูดอะไร"),rlN("เธอนั่งลงที่พื้นข้างโต๊ะ หยิบพัดลมตัวเก่ามาซ่อมเงียบ ๆ"),rlS("chaba","happy","…ม่ายต้องคุย ชบาแค่นั่ง"),rlN("เสียงไขควงดังเป็นจังหวะช้า ๆ เหมือนคลื่น คุณเผลอหลับบนโต๊ะ"),rlN("ตื่นมาตอนเช้า มีผ้าห่มคลุมไหล่ พัดลมตัวเก่าหมุนเบาที่สุดอยู่ข้างตัว กับกระดาษหนึ่งแผ่น '…นอนให้พอ'")]}},
 alicia:{q1:{bg:"camp",s:[rlN("อลิเซียโพสต์วล็อกใหม่ มีคุณติดกล้องสามวินาทีตอนกำลังหาว คนดูสองแสนคน"),rlN("คอมเมนต์อันดับหนึ่งถามว่า 'คนหาวคือใคร'")],
   good:"ครั้งหน้าถามก่อนโพสต์ได้ไหม ฉันไม่ได้ว่าอะไร แค่อยากรู้ก่อน",goodR:[rlS("alicia","flustered","…ขอโทษค่ะ ฉันลืมไปว่าคุณไม่ได้อยู่ในโลกของฉัน"),rlN("อลิเซียตัดคลิปใหม่ทันที เหลือแค่มือคุณกับแก้วกาแฟ"),rlS("alicia","happy","ต่อไปฉันขออนุญาตทุกครั้งค่ะ It's a rule.")],
   bad:"ลบเลย ฉันไม่ชอบเป็นข่าว",badR:[rlS("alicia","sad","…ลบแล้วค่ะ"),rlN("อลิเซียเงียบไปทั้งวัน ตกเย็นคุณเห็นเธอนั่งลบคลิปเก่าที่มีคุณอยู่ทีละคลิป"),rlN("คุณนั่งลงข้างเธอ บอกว่าไม่ต้องลบทั้งหมด แค่ถามก่อน"),rlS("alicia","happy","…Deal. ถามก่อนค่ะ")]},
  q2:{bg:"backstage",s:[rlN("คุณมาดูคอนเสิร์ตอลิเซียช้าไปสี่เพลง เพราะติดประชุมที่ค่าย"),rlN("เพลงที่สี่คือเพลงที่เธอบอกไว้ว่าจะร้องให้คุณ"),rlS("alicia","sad","…ไม่เป็นไรค่ะ ฉันชินแล้วที่คนสำคัญมาไม่ทัน")],
   good:"ร้องให้ฉันฟังตอนนี้ได้ไหม ตรงนี้เลย",goodR:[rlS("alicia","surprised","…หลังเวทีเหรอคะ"),rlN("เธอร้องเพลงนั้นเบา ๆ ท่ามกลางทีมงานที่เก็บของ ไม่มีไมค์ ไม่มีไฟ"),rlS("alicia","happy","…เวอร์ชันนี้มีคนฟังคนเดียว ดีกว่าเวอร์ชันบนเวทีค่ะ")],
   bad:"ประชุมสำคัญจริง ๆ นะ",badR:[rlS("alicia","sad","…รู้ค่ะ"),rlN("คืนนั้นเธอไม่ตอบข้อความ วันต่อมาคุณไปหาเธอที่ห้องซ้อมเต้น ขอโทษตรง ๆ"),rlS("alicia","happy","…ครั้งหน้าถ้ามาไม่ทัน บอกฉันก่อนขึ้นเวทีค่ะ ฉันจะเก็บเพลงไว้เพลงสุดท้าย")]},
  care:{bg:"night",s:[rlN("คุณนั่งทำบัญชีจนตีสาม อลิเซียเพิ่งกลับจากคอนเสิร์ต ยังแต่งหน้าเวทีอยู่"),rlS("alicia","pout","…คุณบอกให้ฉันพัก แต่คุณไม่พักเอง ไม่ยุติธรรมค่ะ"),rlN("เธอปิดแล็ปท็อป หยิบผ้าห่มมาคลุมไหล่คุณ แล้วร้องเพลงกล่อมเบา ๆ เป็นภาษาอังกฤษ"),rlS("alicia","happy","เพลงนี้แม่ร้องให้ฉันตอนเด็กค่ะ ไม่เคยร้องให้ใครฟัง"),rlN("คุณหลับไปก่อนเพลงจบ เธอร้องจนจบอยู่ดี")]}}};
for(const c in RL_SCN){const S=RL_SCN[c];
  for(const k of ["q1","q2"]){const Q=S[k];RL_EV.push({id:`rl_${c}_${k}`,look:"casual",bg:Q.bg,pri:27,
    when:G=>rlOk(G,c)&&rlLov(G,c,k==="q1"?3:12)&&(k==="q1"||!!G.seen[`rl_${c}_q1`])&&rlGo(G),
    steps:[rlMk,...Q.s,{n:"nar",t:"จะพูดว่าอะไร?",choice:[{t:`"${Q.good}"`,fx:G=>add(G,c,"bond",3),then:Q.goodR},{t:`"${Q.bad}"`,fx:G=>add(G,c,"bond",1),then:Q.badR}]}]});}
  RL_EV.push({id:`rl_${c}_care`,look:"casual",bg:S.care.bg,pri:27,when:G=>rlOk(G,c)&&rlLov(G,c,8)&&rlGo(G),steps:[rlMk,...S.care.s,rlBond(c,3)]});}

/* four more date moments each (the trip dates) */
const RL_DATEP={
 baibua:[G=>[rlN("ร้านโจ๊กข้างโรงแรมเปิดตีห้า ใบบัวสั่งโจ๊กใส่ไข่สองฟอง แล้วแบ่งให้คุณหนึ่งฟอง"),rlS("baibua","happy","ไข่ฟองเดียวบ่พอผู้จัดการหรอกเจ้า")],
  G=>[rlN("ตลาดผ้าทอ ใบบัวลูบผ้าแต่ละผืนแล้วบอกได้ว่าทอกี่เดือน"),rlS("baibua","flustered","ผืนนี้หนูซื้อให้แม่ …ผืนนี้ให้ผู้จัดการ บ่ต้องปฏิเสธเน้อเจ้า")],
  G=>[rlN("ฝนตกหนัก ทั้งคู่หลบใต้ชายคาร้านขายของชำ ใบบัวร้องเพลงคำเมืองเบา ๆ แข่งกับเสียงฝน"),rlS("baibua","happy","ฝนดังเจ้า บ่มีใครได้ยินนอกจากผู้จัดการ")],
  G=>[rlN("ใบบัวพาเดินผ่านวัดเก่า หยุดไหว้พระทุกวัดที่ผ่าน คุณไหว้ตาม"),rlS("baibua","flustered","…หนูขอพรเรื่องเดิมทุกวัดเจ้า บ่บอกว่าเรื่องอะไร")]],
 tabtim:[G=>[rlN("ร้านส้มตำริมทาง ทับทิมขอเข้าไปตำเอง แม่ค้ายอมให้เพราะจำเธอได้จากทีวี"),rlS("tabtim","happy","จานนี้ข้อยตำให้พี่เด้อ เผ็ดสองเม็ด ลดให้แล้ว!")],
  G=>[rlN("งานวัดมีหมอลำซิ่ง ทับทิมลากคุณเข้าไปเต้นหน้าเวที"),rlS("tabtim","happy","เต้นบ่เป็นกะได้เด้อ! ยกมือขึ้นแล้วส่ายไป!")],
  G=>[rlN("ทับทิมปั่นจักรยานซ้อน ให้คุณนั่งหลัง ไปดูพระอาทิตย์ตกที่ทุ่งนา"),rlS("tabtim","flustered","พี่หนักกว่าที่คิดเด้อ ฮ่า ๆ …บ่ได้ว่านะ")],
  G=>[rlN("ร้านไก่ย่างเปิดดึก ทับทิมนับตังค์จ่ายเองทุกบาท ไม่ยอมให้คุณจ่าย"),rlS("tabtim","happy","อันดับเจ็ดแล้วเด้อ เลี้ยงได้! ฮ่า ๆ")]],
 chaba:[G=>[rlN("ท่าเรือประมงตอนเช้ามืด ชบาคุยกับชาวประมงเป็นภาษาใต้เร็วจนคุณฟังไม่ทัน แล้วได้ปลาหมึกย่างมาสองไม้"),rlS("chaba","happy","…ฟรี เขารู้จักพ่อ")],
  G=>[rlN("ชบาพาไปนั่งบนโขดหินริมทะเล ไม่พูดอะไรเลยครึ่งชั่วโมง"),rlS("chaba","flustered","…แบบนี้แหละ เดตของชบา")],
  G=>[rlN("ร้านโรตีริมทาง ชบาสั่งโรตีกล้วยไข่ใส่นมข้นสองเท่า"),rlS("chaba","happy","…หวาน ม่ายบอกใคร")],
  G=>[rlN("ตลาดนัดคืนวันศุกร์ ชบาเดินจับชายเสื้อคุณไว้ตลอดทาง เพราะคนเยอะ"),rlS("chaba","flustered","…ม่ายได้กลัวหลง …กลัวนิดหนึ่ง")]],
 alicia:[G=>[rlN("ร้านเพลงเก่า อลิเซียหยิบแผ่นเสียงวงยุคแปดศูนย์มาเปิดฟังในหูฟังเดียวกัน"),rlS("alicia","happy","เพลงนี้แม่ชอบค่ะ ตอนนี้ฉันก็ชอบ")],
  G=>[rlN("อลิเซียใส่หมวกแก๊ปกับแว่นดำ เดินตลาดเปิดท้าย มีคนจำได้สามคน เธอถ่ายรูปให้ทุกคน"),rlS("alicia","flustered","…ขอโทษนะคะ เดตเราโดนขัดสามรอบ")],
  G=>[rlN("ร้านไอศกรีมกะทิ อลิเซียสั่งสามรส แล้วแบ่งให้คุณชิมทีละช้อน"),rlS("alicia","happy","รสไหนดีที่สุดคะ ตอบเร็ว ๆ ห้ามคิด")],
  G=>[rlN("หาดทรายตอนพระอาทิตย์ตก อลิเซียฮัมเพลงที่ยังแต่งไม่เสร็จ"),rlS("alicia","flustered","เพลงนี้ยังไม่มีชื่อค่ะ …อาจจะตั้งชื่อคุณ ล้อเล่น ไม่ล้อเล่น")]]};

const RL_TALK=[
 {need:G=>typeof rgdL==="function"&&rgdL(G,"baibua")&&rlOk(G,"baibua"),sk:[["baibua","(เอาผ้าทอผืนเล็กมาคลุมเก้าอี้ผู้จัดการ)"],["k","ใบบัว! ทำไมเก้าอี้หนูไม่มี!"]]},
 {need:G=>typeof rgdL==="function"&&rgdL(G,"tabtim")&&rlOk(G,"tabtim"),sk:[["tabtim","พี่! ข้อยแยกส้มตำจานใหญ่ไว้ให้แล้วเด้อ"],["f","ทับทิม! ของฟ้าล่ะ!"],["tabtim","จานกลาง ฮ่า ๆ"]]},
 {need:G=>typeof rgdL==="function"&&rgdL(G,"chaba")&&rlOk(G,"chaba"),sk:[["chaba","…ผู้จัดการ"],["chaba","…ม่ายมีอะไร"],["m","พี่ชบาเรียกแค่อยากเรียกค่ะ~"]]},
 {need:G=>typeof rgdL==="function"&&rgdL(G,"alicia")&&rlOk(G,"alicia"),sk:[["alicia","(ฮัมเพลงรักเบา ๆ ระหว่างพันมือ)"],["r","…เพลงนี้ไม่เคยได้ยิน"],["alicia","ยังไม่ปล่อยค่ะ ห้ามบอกใคร"]]}];

(function(){if(typeof CHAT!=="undefined")for(const c in RL_CHATS){CHAT[c]=CHAT[c]||[];for(const x of RL_CHATS[c])if(!CHAT[c].some(y=>y.id===x.id)){if(!x.need)x.need=rlInC(c);CHAT[c].push(x);}}
  if(typeof EVENTS!=="undefined")for(const e of RL_EV)if(!EVENTS.some(x=>x.id===e.id))EVENTS.push(e);
  if(typeof RG_DATEP!=="undefined")for(const c in RL_DATEP)if(RG_DATEP[c]&&RG_DATEP[c].length<6)RG_DATEP[c].push(...RL_DATEP[c]);
  if(typeof CTALK_AFTER!=="undefined")CTALK_AFTER.push(...RL_TALK);})();

// ================= v1.91.523 more to say for the four champions: outings after the first five, couple outings, camp chatter, training replies =================
const RG_MORE={
 baibua:[
  ["kitchen","ใบบัวห่อลูกประคบทีละลูก มัดปลายผ้าเป็นหูกระต่ายเท่ากันทุกใบ","แม่บอกว่าปมแน่นไปคนจะเจ็บ หลวมไปสมุนไพรจะหนีเจ้า","ช่วยมัดสักลูก","ลูกนี้หูข้างเดียวเจ้า น่าเอ็นดูดี หนูขอเก็บไว้ใช้เอง","ขอนอนรอประคบ","นอนเลยเจ้า ร้อนไปต้องบอกเน้อ อย่าทำเป็นเก่ง"],
  ["camp_day","แม่ไก่ข้างบ้านนอนทับนวมของใบบัว เธอยืนไหว้ขอคืนมาห้านาทีแล้ว","ขอโทษเจ้าแม่ไก่ หนูต้องใช้ซ้อม… มันบ่ขยับเลยเจ้า","ล่อมันด้วยข้าวโพด","ลุกแล้วเจ้า! …มีไข่อยู่ในนวมหนูด้วย","ให้ยืมนวมค่ายก่อน","งั้นคู่นั้นยกให้แม่ไก่ไปก่อนเน้อ จนกว่าลูกจะออก"],
  ["gym_night","ใบบัวขอโทษกระสอบหนึ่งครั้ง ก่อนจะฟันศอกจนมันแกว่งไปชนผนัง","หนูติดนิสัยเจ้า ขอโทษก่อนแล้วศอกมันหนักขึ้น บ่รู้เพราะอะหยัง","ลองไม่ขอโทษสักที","โอ๊ะ หนักเท่าเดิมเลยเจ้า แล้วที่ผ่านมาหนูขอโทษทำไมเนี่ย","น่ารักดี ทำต่อเถอะ","กระสอบมันบ่ได้ว่าน่ารักเน้อเจ้า"],
  ["night_north","ใบบัวพาเดินถนนคนเดิน ทักแม่ค้าทุกร้าน ได้ของแถมจนถือไม่หมด","หนูบ่ได้ซื้ออะหยังเลยเจ้า ทำไมถุงเต็มมือ","ช่วยถือครึ่งหนึ่ง","แบ่งแล้วยังหนักอยู่เลย งั้นนั่งกินตรงนี้ให้เบาลงก่อนเน้อ","คนรักเธอทั้งถนน","หนูทักเขาตั้งแต่ตัวเท่านี้เจ้า เขาจำได้ก็ดีใจแล้ว"],
  ["camp","ใบบัวกางกี่ทอผ้าเล็ก ๆ ของยาย เส้นด้ายสีชมพูขึงตึง","ยายบอกว่าทอผิดบ่ต้องเลาะ ให้ทอต่อ แล้วมันจะกลายเป็นลายเจ้า","ลองทอหนึ่งแถว","แถวนี้เอียงชัดเลยเจ้า หนูจะทอแถวต่อไปให้เอียงตาม","เธอเคยทอผิดบ้างไหม","ผืนที่หนูใช้เช็ดเหงื่อทุกวันนั่นแหละเจ้า ผิดทั้งผืน"],
  ["kitchen","ใบบัวตักน้ำพริกหนุ่มใส่ถ้วยเล็ก วางแตงกวาไว้ข้าง ๆ ล่วงหน้า","เผ็ดบ่เจ้า หนูลดพริกให้ผู้จัดการแล้วเน้อ","เผ็ดกำลังดี","หน้าแดงขนาดนั้นบ่ใช่กำลังดีเจ้า เอาแตงกวาไป","ครั้งหน้าไม่ต้องลด","ใจกล้าแต๊ ๆ หนูจะจำคำนี้ไว้เน้อ"],
  ["camp_night","ใบบัวเปิดสมุดเวทีเล่มเก่าของพ่อ หน้าหนึ่งมีรูปเธอตอนหกขวบใส่นวมใหญ่กว่าหัว","พ่อเขียนใต้รูปว่า ศอกดี แต่ขี้อาย …ผ่านมาสิบหกปี ยังถูกทั้งสองอย่างเจ้า","เขียนเพิ่มให้ว่า ใจสู้","หนูจะส่งรูปให้พ่อดู พ่อต้องดีใจแน่ ๆ เจ้า","นวมใหญ่น่ารักมาก","อย่าซูมเน้อ! หนูอายเจ้า"]],
 tabtim:[
  ["kitchen","ทับทิมตำส้มตำสองครกพร้อมกัน มือซ้ายกับมือขวาคนละสูตร","ครกนี้ของข้อย ครกนี้ของพี่ผู้จัดการ ห้ามสลับเด้อ ตายได้","ขอชิมครกเธอ","พี่! กลืนน้ำลายก่อน หน้าเปลี่ยนสีแล้วเด้อ ฮ่า ๆ","ครกไหนอร่อยกว่า","ครกที่มีคนกินนำสิพี่ ถามได้"],
  ["camp_day","ทับทิมโทรหาน้อง ๆ ทีละคน ถามทุกคนว่ากินข้าวหรือยัง","คนสุดท้ายโกหก! เสียงท้องร้องดังเข้ามาในสาย ทับทิมได้ยินเด้อ","สั่งข้าวไปส่งให้น้อง","น้องส่งรูปมาแล้ว กินสองจานเลย ขอบคุณหลาย ๆ เด้อพี่","แล้วเธอกินหรือยัง","…ลืม ฮ่า ๆ ไป ๆ กินข้าวกัน บ่กินคนเดียวเด้อ"],
  ["gym_night","ทับทิมใช้ชอล์กขีดเส้นบนพื้นเวทีเจ็ดเส้น แล้วยืนเอียงคอมอง","คนว่าข้อยเตะมั่ว บ่เคยมั่วจักเทือ ทุกเตะมีเส้นของมันเด้อ","ยืนเป็นเป้าให้วัดระยะ","เส้นสี่พอดี ปลายเท้าห่างจมูกพี่หนึ่งคืบ …บ่ต้องกลั้นหายใจ","สอนนับเส้นบ้าง","เส้นหนึ่งไว้หนี เส้นสี่ไว้เตะ เส้นเจ็ดไว้หัวเราะใส่"],
  ["fair","ทับทิมชนะซุ้มโยนห่วงจนเจ้าของซุ้มขอให้พัก","ข้อยได้แมวส้มมาอีกสองตัว ตัวหนึ่งหน้าคือทับทิมบ่","เหมือนตอนเธอหิว","ฮ่า ๆ ๆ จริงอีหลี! งั้นตัวนี้ชื่อหิวข้าว","ตัวนี้น่ารักกว่า","พี่! ซื้อลูกชิ้นมาง้อเลยเด้อ สองไม้"],
  ["camp","ทับทิมกางจดหมายจากแม่ มีเศษผ้าไหมผืนเล็กติดมาด้วย","แม่ว่าสีนี้ชื่อ แดงลูกสาว ย้อมใหม่ปีนี้ บ่มีขายเด้อ","สวยเหมือนเธอตอนชก","พี่พูดแบบนี้ ทับทิมเกือบซึมแล้วเด้อ …เกือบ","เอาไปทำอะไรดี","ผูกเอวตอนขึ้นเวที แม่จะได้เห็นในไลฟ์"],
  ["night","ทับทิมขี่มอไซค์พาไปส่งขนมให้เด็กหอพัก ร้องเพลงดังแข่งกับเครื่อง","เกาะแน่น ๆ เด้อพี่! โค้งหน้าข้อยเลี้ยวตอนถึงท่อนฮุก","ร้องท่อนฮุกด้วยกัน","หมาเห่าทั้งซอยแล้ว ฮ่า ๆ แปลว่าม่วน!","ขี่ช้า ๆ หน่อย","นี่ช้าแล้วพี่ เข็มไมล์มันพังเฉย ๆ"],
  ["somtam_stall","ทับทิมเปิดบัตรสะสมส้มตำให้ดู ประทับตราครบเก้าช่อง เหลือช่องสุดท้าย","ช่องสิบได้ฟรีหนึ่งจาน ข้อยเก็บช่องนี้ไว้นานแล้วเด้อ","ใช้วันนี้เลย","ป้าประทับตราให้แล้ว! จานนี้หารสองเด้อ บ่มีใครได้ฟรีคนเดียว","เก็บไว้วันสำคัญสิ","วันนี้บ่สำคัญติ …ล้อเล่น ไว้วันได้แชมป์กะได้"]],
 chaba:[
  ["camp_day","ชบารื้อพัดลมตัวเก่าของค่าย ชิ้นส่วนเรียงบนผ้าเป็นระเบียบ","…น็อตเกินมาหนึ่งตัว","เปิดลองดู","หมุนแล้ว …น็อตตัวนี้เก็บไว้ เผื่อมันงอน","ช่วยหาที่ใส่","ตรงนั้นแหละ ตาดีเหมือนกันนี่"],
  ["night","ชบายืนมองชั้นตุ๊กตาหน้าร้านขายของ นานจนไฟร้านเริ่มปิด","…ม่ายได้อยากได้ ดูตะเข็บ","ซื้อตัวนั้นให้","ตะเข็บดี …เก็บไว้ดูต่อที่ห้อง","ตะเข็บแน่นดีนะ","อือ เห็นแล้วใช่ม่าย ว่าฉานดูตะเข็บจริง"],
  ["reservoir","ชบาผูกเชือกเป็นปมช้า ๆ ให้ดู แล้วดึงทีเดียวหลุดหมด","พี่ชายสอน ปมที่ดีต้องแน่นตอนใช้ แก้ง่ายตอนเลิก","ลองผูกตาม","นั่นปมขยะ แต่แน่นดี …ฉานแก้ม่ายออก","ผูกอะไรได้บ้าง","เปล เรือ รั้ว …ผูกคนม่ายได้ ลองแล้ว"],
  ["kitchen","ชบาทำข้าวยำ เรียงผักเป็นวงรอบจาน แล้วคลุกทิ้งในสามวินาที","เรียงให้มะลิถ่ายรูป คลุกให้คนกิน","คลุกแบบเธอ","หรอยใช่ม่าย ม่ายต้องพูด หน้าบอกแล้ว","เสียดายลาย","ลายกินม่ายได้"],
  ["camp_rain","ฟ้าครึ้ม ชบาเช็กหน้าต่างทุกบาน แล้วมานั่งข้างคุณโดยไม่บอกเหตุผล","…ลมแรง","อยู่ตรงนี้จนลมสงบ","ม่ายได้กลัว …แต่อยู่นะ","เปิดเพลงเบา ๆ","ดังกว่าลมนิดหนึ่ง …ดี เอาแค่นี้"],
  ["gym_night","ชบาชกลมอยู่ดี ๆ ก็เปลี่ยนเป็นท่าชักใบเรือ แล้วเปลี่ยนกลับ","มวยกับเรือใช้สะโพกเหมือนกัน ลองดึง","ดึงตามท่าเธอ","อย่าใช้แขน …นั่น ได้แล้ว ลมเข้าใบพอดี","ดูเพลินเลย","ดูเฉย ๆ เก็บตังค์นะ …น้ำแข็งเปล่าแก้วหนึ่ง"],
  ["camp_night","ชบาส่งข้อความมาว่า ว่างไหม คุณลงมาเจอเธอนั่งอยู่กับโอวัลตินสองแก้ว","…ทำเกินมา","ดื่มเป็นเพื่อน","พรุ่งนี้ก็คงทำเกินอีก …บอกไว้ก่อน","ทำเกินหรือตั้งใจ","ดื่มไป ถามมาก"]],
 alicia:[
  ["gym_night","อลิเซียเปิดเพลงวงตัวเองซ้อมเต้นหน้ากระจก แล้วใส่หมัดตรงลงจังหวะสี่ทุกครั้ง","ครูสอนเต้นบอกว่ามันไม่อยู่ในท่า But it feels right. คุณว่าไงคะ","เก็บไว้ เป็นของเธอคนเดียว","Okay. งั้นคอนเสิร์ตหน้า แถวหน้าระวังตัวไว้เลย","เต้นตามสักท่า","Stop, stop! สะโพกคุณไปคนละเพลงกับฉันเลย ฮ่า ๆ"],
  ["market","อลิเซียใส่หมวกกับแมสก์เดินตลาด ป้าแผงผลไม้ทักชื่อเธอทันที","ฉันปลอมตัวไม่ผ่านอีกแล้ว How?","เธอเดินเหมือนขึ้นเวที","Fair. งั้นเดินหลังค่อมดีไหมคะ แบบนี้","ป้าจำคนซื้อมังคุดเก่งได้","โลละสองรอบต่ออาทิตย์ ฉันเลยดังในตลาดนี้มากกว่าในชาร์ต"],
  ["camp","อลิเซียตอบจดหมายแฟนคลับด้วยลายมือ ฉบับที่สี่สิบแล้วยังไม่หยุด","มิ้นท์บอกให้ใช้ตราปั๊ม But they wrote it by hand, too.","ช่วยพับใส่ซอง","พับเบี้ยวค่ะ …ไม่ต้องแก้ แฟนคลับจะได้รู้ว่ามีคนช่วยฉัน","พักมือก่อน","ห้านาที แล้วมือนี้ต้องไปต่อยกระสอบต่อ Busy hand."],
  ["rooftop","อลิเซียนอนดูฟ้า ยกมือถือขึ้นจะถ่าย แล้ววางลงเอง","บางอย่างถ่ายแล้วมันเล็กลงนะคะ","เก็บไว้ดูแค่สองคน","Deal. คืนนี้ไม่มีในไทม์ไลน์ใครทั้งนั้น","ถ่ายสักรูปก็ดีนะ","งั้นถ่ายเงาคุณบนหลังคา Nobody will know."],
  ["kitchen","อลิเซียโทรหาแม่ ขอสูตรแพนเค้กวันอาทิตย์ จดแล้วขีดฆ่าแล้วจดใหม่","แม่บอกว่าใส่นมจนกว่าจะรู้สึกว่าพอ What does that even mean?","ใส่จนเธอยิ้ม","พอแล้วค่ะ …ยิ้มเลยเส้นไปแล้ว แป้งเหลวหมด","ครึ่งถ้วย","Thank you. ในที่สุดก็มีคนพูดเป็นตัวเลข"],
  ["camp_day","เด็กคลาสวันเสาร์ขอลายเซ็นบนนวม อลิเซียเซ็นแล้วเขียนเพิ่มว่า ยกการ์ด","ฉันเซ็นให้คนมาเป็นพัน แต่บนนวมเด็กนี่มือสั่น Weird, right?","เพราะมันมีความหมายกับเธอ","ใช่ค่ะ ถ้าน้องได้แชมป์ ฉันจะบอกทุกคนว่าลายเซ็นฉันอยู่บนนั้น","ขอลายเซ็นบ้าง","บนอะไรคะ …แขนคุณ? Okay. เขียนว่า ของค่ายศิริชัย"],
  ["cafe","คาเฟ่เปิดเพลงใหม่ของ Sportygal อลิเซียเลื่อนตัวลงจนเกือบอยู่ใต้โต๊ะ","ฉันร้องท่อนนี้ยี่สิบเก้าเทค Don't listen to the breathing.","ฟังแล้วเพราะมาก","เทคที่ยี่สิบเก้าค่ะ มาเบลล์นั่งเฝ้าจนตีสาม","ร้องสดให้ฟังหน่อย","ท่อนเดียว เบา ๆ ถ้าใครหันมา คุณต้องบอกว่าเป็นเสียงวิทยุ"]],
};
/* as a couple, every other outing was the same single scene */
const RG_LOVE_MORE={
 baibua:[
  ["night_north","ใบบัวหยิบผ้าคลุมไหล่ออกมาผืนเดียว แล้วคลุมให้ทั้งสองคน","ผืนมันบ่ใหญ่เจ้า… ต้องเดินชิดกันหน่อย","เดินชิดกว่าที่ต้อง","หนูบ่ว่าเจ้า ผ้ามันแคบจริง ๆ","ให้เธอคลุมคนเดียว","บ่เอา หนูตั้งใจหยิบผืนเล็กมาแท้ ๆ"],
  ["camp_night","ใบบัวถักผมให้ตัวเองไม่เสร็จ แล้วหันหลังมาทางคุณ","ช่วยหนูหน่อยได้บ่เจ้า ข้างหลังหนูมองบ่หัน","ค่อย ๆ ถักให้","หลวมมากเจ้า… แต่หนูบ่แก้เน้อ จะไปซ้อมทั้งแบบนี้","เสียบปิ่นให้","มือผู้จัดการอุ่นเจ้า ปิ่นเย็น ๆ ยังอุ่นตามเลย"],
  ["doisuthep","ใบบัวเขียนคำอธิษฐานบนใบโพธิ์ทอง แล้วเอามือปิดไว้","ดูบ่ได้เจ้า… แต่ถ้าทาย หนูจะบอกว่าถูกหรือผิด","มีชื่อฉันอยู่ในนั้น","ทายบ่ยากเลยใช่ก่อเจ้า หนูเขียนตัวใหญ่ไปหน่อย","ขอให้ชนะทุกไฟต์","ผิดเจ้า ลองอีกทีเน้อ คำใบ้คืออยู่ตรงหน้าหนู"],
  ["camp_rain","ฝนตก ใบบัวหลับพิงไหล่คุณ ละเมอคำเมืองเบา ๆ","ฮักเน้อ… อ๊ะ! หนูพูดออกเสียงก่อเจ้า","ได้ยินชัดเลย","งั้นบ่ต้องพูดซ้ำแล้วเน้อ หนูหมดแรงอายแล้วเจ้า","ไม่ได้ยินอะไรเลย","โกหกเจ้า หูผู้จัดการแดงหมดแล้ว"]],
 tabtim:[
  ["river","ทับทิมชวนนั่งริมน้ำ วางมือใกล้มือคุณ แล้วกระแอมสามที","พี่ผู้จัดการ… มือมันว่างอยู่เด้อ บอกไว้เฉย ๆ","วางมือทับ","ใจเต้นดังกว่าหมอลำอีก ข้อยขอหัวเราะก่อน ฮ่า ๆ","มือว่างไปล้างจานไหม","พี่! ข้อยอุตส่าห์รวบรวมความกล้ามาทั้งวัน!"],
  ["camp_night","ทับทิมส่งคลิปเสียงมาทั้งที่นั่งอยู่ข้างกัน เป็นหมอลำที่มีชื่อคุณอยู่ในนั้น","ห้ามเปิดให้ฟ้าฟังเด็ดขาดเด้อ เอาไว้ฟังตอนคิดฮอดข้อย","ตั้งเป็นเสียงเรียกเข้า","บ้าบ่! ตั้งจริงติ …โทรลองดูซิ ฮ่า ๆ อายหลาย","ฟังซ้ำสามรอบ","รอบที่สามข้อยอยากมุดดินแล้วเด้อพี่"],
  ["kitchen","ทับทิมปั้นข้าวเหนียวเป็นก้อนเล็ก จิ้มแจ่ว แล้วยื่นมาถึงปาก","บ้านข้อย ป้อนข้าวคือฮักเด้อ พี่ฮู้บ่","อ้าปากรับ","กินแล้ว ถือว่าฮับคำแล้วเด้อ คืนบ่ได้","ป้อนกลับ","พี่ป้อนคืน… ข้อยเคี้ยวบ่ลง มันเขิน"],
  ["night","ทับทิมหยุดใต้ไฟถนน หันมามองคุณโดยไม่หัวเราะ","ข้อยหัวเราะกลบทุกเรื่อง พี่ฮู้อยู่แล้ว …แต่เรื่องพี่ ข้อยบ่อยากกลบ","งั้นไม่ต้องกลบ","ฮักเด้อ …เห็นบ่ พูดแล้วบ่หัวเราะจักคำ","หัวเราะก็ได้ ฉันรู้ว่าเธอจริงจัง","ฮ่า ๆ ๆ …ฮือ พี่ฮู้จักข้อยดีโพด"]],
 chaba:[
  ["reservoir","ชบาเอนหลังพิงหลังคุณ หันหน้าคนละทาง มองน้ำคนละฝั่ง","ห้ามหันมา …ฉานแหลงยากถ้าเห็นหน้า","ไม่หัน ฟังอยู่","อยู่ด้วยกันแบบนี้ ดีที่สุด …แหลงแล้วนะ","แอบหันไปมอง","บอกว่าห้ามหัน! …เห็นหน้าแดงแล้วใช่ม่าย"],
  ["camp_night","ชบายื่นกระดิ่งลมเปลือกหอยให้ ร้อยด้วยเชือกเส้นเดียวกับของพี่ชาย","แขวนหน้าห้องผู้จัดการ ลมมาเมื่อไหร่ ก็คือฉานทัก","แขวนเดี๋ยวนี้เลย","ดังแล้ว …นั่นฉานบอกว่าหวัดดี","เสียงเพราะเหมือนเธอ","เสียงฉานม่ายเพราะ หูผู้จัดการพัง"],
  ["night","ชบาดึงชายเสื้อคุณไว้ตอนจะแยกกลับห้อง แล้วไม่พูดอะไรสิบวินาที","…ยัง","งั้นเดินต่ออีกรอบ","สองรอบ …รอบแรกมันสั้นไป","ยังอะไร","ยังม่ายอยากให้กลับ ต้องให้แหลงหมดเลยหรือไง"],
  ["camp_rain","ฝนตก ชบาแบ่งผ้าห่มลายแมวให้ครึ่งผืน ห่มแน่นจนขยับไม่ได้","ปมนี้พายุก็ม่ายหลุด","อยู่แบบนี้ก็ดี","อือ …ม่ายแก้แล้ว","หายใจไม่ออก","งั้นหลวมนิดหนึ่ง …นิดเดียว"]],
 alicia:[
  ["rooftop","อลิเซียแบ่งหูฟังให้ข้างหนึ่ง เป็นเดโมที่ยังไม่มีเนื้อเพลง","ท่อนนี้ฉันยังเขียนไม่ออก เพราะทุกคำที่คิดได้มันมีคุณอยู่ในนั้น","งั้นเขียนลงไปเลย","It will be so obvious. …ก็ดีค่ะ ให้มันชัดไปเลย","ฮัมให้ฟังก่อน","แบบนี้… อย่ามองสิคะ ฉันหลุดคีย์"],
  ["camp_night","อลิเซียกลับจากคอนเสิร์ต ยังไม่ล้างเครื่องสำอาง เดินตรงมาหาคุณก่อนเข้าห้อง","สามพันคนตะโกนชื่อฉัน แต่ฉันอยากได้ยินจากคนเดียว","เรียกชื่อเธอเบา ๆ","Yeah. That one. …ดังที่สุดของคืนนี้เลย","บอกว่ากลับมาแล้วเหรอ","กลับมาแล้วค่ะ …คำนี้ดีกว่าอังกอร์อีก"],
  ["market","อลิเซียจับมือคุณกลางตลาด แล้วไม่ปล่อยแม้มีคนยกมือถือขึ้น","ให้ถ่ายไปค่ะ มือนี้ไม่ใช่ความลับ","จับแน่นขึ้น","Good answer. พรุ่งนี้ถ้าเป็นข่าว ขอรูปมุมนี้นะคะ","เธอไม่กลัวเหรอ","กลัวค่ะ แต่กลัวปล่อยมากกว่า"],
  ["kitchen","อลิเซียวางดอกทานตะวันดอกเดียวไว้ในแก้วน้ำตรงหน้าคุณ","แม่ซื้อให้ฉันดอกเดียวทุกปี ปีนี้ฉันอยากเป็นคนให้บ้าง","มันหันมาทางฉันแล้ว","Of course. มันหันหาแดดไง …ฉันก็ด้วย","ฉันจะดูแลอย่างดี","เปลี่ยนน้ำทุกเช้านะคะ ฉันจะมาตรวจ …ทุกเช้า"]],
};
for(const c in RG_MORE)RG_AGAIN[c].push(...RG_MORE[c].map(x=>hangScene(c,x,5)));
if(typeof TR_SAY!=="undefined")Object.assign(TR_SAY,{
 baibua:{rest:["พักเจ้า… หนูจะนวดให้คนอื่นแทนเน้อ"],prep:["ไฟต์ใกล้แล้วเจ้า หนูพร้อม ถึงเสียงจะเบาก็เถอะ"],tired:["หนูไหวเจ้า… ขอนั่งแป๊บเดียวเน้อ"],again:["แบบเดิมเจ้า หนูชอบ ทำแล้วใจนิ่ง"],balanced:["เท่ากันทุกอย่าง เหมือนทอผ้าเจ้า"],punch:["หมัดเจ้า… ขอโทษกระสอบไว้ก่อนเน้อ"],kick:["เตะเจ้า ขาท่าเสาต้องไว"],knee:["เข่าเจ้า… เข้าใกล้แบบนี้หนูเขินเน้อ"],elbow:["ศอก! …เอ่อ ศอกเจ้า ของชอบหนูเลย"],defense:["รอให้เขามาก่อน แล้วหนูค่อยขอโทษเจ้า"],cond:["วิ่งเจ้า ขึ้นดอยได้ก่อ"],heavy:["หนักก็ได้เจ้า หนูบ่ได้บอบบางเน้อ"],light:["เบา ๆ เจ้า เก็บหนามไว้วันชก"]},
 tabtim:{rest:["พักติ! งั้นข้อยตำส้มตำเลี้ยงทั้งค่ายเด้อ!"],prep:["ไฟต์ใกล้แล้ว! ข้อยวัดระยะไว้หมดแล้ว"],tired:["เมื่อยหลาย… แต่หัวเราะได้อยู่ แปลว่าไหว"],again:["อันเดิมกะม่วนคือเก่า!"],balanced:["เอาหมดทุกอย่าง คือกินโต๊ะยาวเด้อ"],punch:["หมัดโคราชของพ่อ ข้อยกะมีเด้อ!"],kick:["เตะ! อันนี้ล่ะข้อยรอ!"],knee:["เข่า กอดกันแน่น ๆ เด้อ!"],elbow:["ศอก ระวังหน้าสวย ๆ แหน่"],defense:["ป้องกัน …ข้อยสิบ่หัวเราะจนกว่าเขาจะพลาด"],cond:["วิ่ง! ใครแพ้เลี้ยงไก่ย่าง!"],heavy:["หนักติ มาโลด!"],light:["เบา ๆ กะได้ มื้อนี้เอาแค่เหงื่อซึม"]},
 chaba:{rest:["…พัก ได้ แมวก็พัก"],prep:["ใกล้แล้ว พร้อม"],tired:["ไหว …น้ำแก้วหนึ่ง"],again:["อีกแล้ว …ดี"],balanced:["ทุกอย่าง ช้า ๆ"],punch:["หมัด รัว"],kick:["เตะ ลมมาทางซ้าย"],knee:["เข่า …เกาะให้แน่น เหมือนเสากระโดง"],elbow:["ศอก สั้น จบ"],defense:["หลบก่อน แล้วซัด"],cond:["วิ่ง ม่ายเอาริมทะเลนะ …ล้อเล่น ก็ได้"],heavy:["หนัก …เอามา"],light:["เบา หรอยแรง"]},
 alicia:{rest:["Rest day. ฉันจะไม่แตะมือถือเลย …สองชั่วโมง"],prep:["Fight week. ปิดแจ้งเตือนทั้งหมดแล้วค่ะ"],tired:["I'm fine. …ขอเก้าอี้หน่อยค่ะ"],again:["อีกรอบ เหมือนซ้อมท่าเต้นเลยค่ะ"],balanced:["สมดุลค่ะ ไม่มีจุดบอด ไม่มีมุมเสีย"],punch:["หมัดค่ะ My favorite track."],kick:["เตะค่ะ เปิดเพลงให้หน่อยนะคะ"],knee:["คลินช์ค่ะ เวทีนี้ฉันเป็นคนคุมจังหวะ"],elbow:["ศอกค่ะ ระวังโปสเตอร์หน้าฉันด้วย"],defense:["ป้องกันค่ะ หน้านี้ยังต้องขึ้นปก …ล้อเล่น"],cond:["วิ่งค่ะ ร้องเพลงไปด้วยได้สองท่อน"],heavy:["หนักค่ะ Six hours? Easy."],light:["เบาค่ะ เก็บเสียงกับแรงไว้คืนจริง"]},
});
CTALK_DAY.push(
 [["baibua","ขอโทษเน้อเจ้า"],["k","ใบบัวขอโทษใครคะ"],["baibua","…กระสอบเจ้า"]],
 [["baibua","ใครปวดไหล่มาทางนี้เจ้า"],["f","ฟ้า!"],["c","ครูก่อน!"]],
 [["baibua","กะทิ ท่าเสายืนแบบนี้เจ้า"],["k","หนูก็ยืนแบบนี้ค่ะ!"],["baibua","…ถูกแล้วเจ้า"]],
 [["m","ผ้าขนหนูพับเป็นดอกบัวหมดเลย"],["baibua","หนูว่างเจ้า…"]],
 [["baibua","วันนี้หนูเสียงดังขึ้นก่อเจ้า"],["r","เท่าเดิมค่ะ"],["baibua","…เจ้า"]],
 [["tabtim","กินข้าวเด้อ! ใครบ่มาข้อยกินหมด!"],["f","มาแล้ว!"]],
 [["tabtim","พลอย งัดกันจักยกบ่"],["p","หมัดหรือเตะ"],["tabtim","หัวเราะ! ใครหยุดก่อนแพ้"]],
 [["f","ทับทิม พริกกี่เม็ด"],["tabtim","สิบ!"],["f","ฟ้าสิบเอ็ด!"],["c","ห้องน้ำมีห้องเดียวนะ!"]],
 [["r","แปดสิบเดซิเบลค่ะ"],["tabtim","ขอบคุณเด้อ ข้อยร้องเพราะแม่นบ่!"]],
 [["tabtim","พี่ผู้จัดการยิ้มแล้ว!"],["k","ไหน ๆ!"],["tabtim","หายแล้ว…"]],
 [["m","พี่ชบาหิวแล้วค่ะ"],["chaba","…รู้ได้ไง"]],
 [["k","ประตูไม่ดังแล้ว!"],["chaba","…หยอดน้ำมันไว้"]],
 [["f","เมื่อกี้พี่ชบาพูดว่าเหมียวเหรอ"],["chaba","ม่ายได้พูด"]],
 [["chaba","ฝนจะมา"],["r","พยากรณ์บอกว่าแดดออกค่ะ"],["chaba","…เก็บผ้า"]],
 [["chaba","…"],["s","พี่ชบายิ้มด้วย!"],["chaba","ม่าย"]],
 [["alicia","One more round!"],["c","แปลว่าอะไร"],["k","อีกยกค่ะครู!"]],
 [["alicia","ใครเอานวมฉันไปถ่ายคลิป"],["m","มะลิเองค่ะ…"],["alicia","…มุมสวยไหม"]],
 [["r","อลิเซีย วันนี้เวรล้างจานค่ะ"],["alicia","I know, I know."]],
 [["f","อลิเซีย ร้องเพลงหน่อย!"],["alicia","ค่าตัวฉันแพงนะ"],["f","ไส้กรอกสองไม้"],["alicia","Deal."]],
 [["s","พี่อลิเซีย เต้นให้ดูหน่อย!"],["alicia","เตะก่อนร้อยที แล้วค่อยเต้น"]]);

/* v1.91.525 result-card lines for the four champions */
Object.assign(BT_WIN,{baibua:["ชนะแล้วเจ้า… ขอโทษเขาไปสามรอบแล้วเน้อ", "ใบบัวยังตกใจอยู่เลยเจ้า ศอกลูกนั้นมันออกไปเอง", "กลับไปนวดให้ทุกคนเน้อ วันนี้หนูอารมณ์ดีขนาด"],
 tabtim:["ม่วนหลาย! ทับทิมชนะแล้วเด้อ! ตำส้มตำฉลองเลย!", "ค่าเทอมน้องมาแล้ว! ฮ่า ๆ เตะคุ้มทุกลูก", "ทุกก้าวข้อยคิดไว้แล้วเด้อ อย่าบอกไผ"],
 chaba:["ชนะ …หรอย", "ลมดีวันนี้", "ผู้จัดการ ก้มหัวหน่อย …ไม่มีอะไร แค่อยากลูบ"],
 alicia:["Yes! ชนะแล้ว! …ไม่มีสคริปต์เลยนะ ของจริงล้วน ๆ", "ได้ยินไหม เขาเชียร์ชื่อฉันแบบนักมวย ไม่ใช่ไอดอล", "ขอกอดหนึ่งที …quick one! ห้ามมีใครถ่าย"]});
Object.assign(BT_LOSE,{baibua:["บ่เป็นหยังเจ้า บัวจมน้ำแล้วก็ลอยขึ้นมาใหม่ได้", "เขาเก่งเจ้า …แต่คราวหน้าหนูจะบ่ขอโทษก่อนแล้ว", "หนูยังยืนได้อยู่เจ้า ผู้จัดการบ่ต้องห่วงเน้อ"],
 tabtim:["ฮ่า ๆ แพ้แล้ว! …หัวเราะก่อนเด้อ เดี๋ยวค่อยคิด", "ล้มแล้วลุก กินแล้วซ้อม ง่าย ๆ เด้อ", "มื้อหน้าข้อยเอาคืนแน่ จดชื่อไว้ข้างครกแล้ว"],
 chaba:["แพ้ …คลื่นมันสูงกว่า", "ม่ายเป็นไร เรือยังลอย", "…มานั่งใกล้ ๆ ห้ามถาม"],
 alicia:["Ugh… แพ้แล้ว แต่ฉันไม่หลบกล้องหรอกนะ", "คนจะพูดว่าไอดอลก็แค่นี้ …งั้นไฟต์หน้าฉันจะทำให้เงียบ", "It's okay. อังกอร์มีไว้ให้คนที่ยังไม่ยอมลงเวที"]});

/* v1.91.532 (Man 24 Dec): "วิถีหมัดหญิง" — the regional chapter's second thread, about women's Muay Thai itself.
   1) เชือกเส้นบน: eight beats from the first belt to after the Naka night — the bottom rope, the three uncles who always guess wrong,
      Grandma Bunma who fought for a duck, half purses, cramps before roadwork, a little girl's question, and the night she steps over the top rope.
      Continues chai_girls (wmt.js): Kati once had to duck under the bottom rope, Grandpa Chai led her over the top one.
   2) after they move in: seven house scenes with the four champions together, two scenes of her own for each.
   3) seven more chats each · four more silly hotel nights a region.
   Tone: laugh first, then mean it. Dialect stays light enough to follow from context. Made-up stadium and people. Ships with region.js. */
const rwN=(t,x)=>Object.assign({n:"nar",t},x||{}),rwS=(id,f,t)=>({n:id,f,l:"casual",t}),rwC=t=>({n:"coach",t}),rwP=(who,t,img)=>img?{n:"npc",who,img,t}:{n:"npc",who,t};
const rwSt=G=>{const R=G.region;return R.way=R.way||{done:{},last:-99,ch:{}};};
const rwDone=(G,k)=>!!(G.region&&G.region.way&&G.region.way.done[k]);
const rwCount=G=>G.region&&G.region.way?Object.keys(G.region.way.done).filter(k=>/^w[1-8]$/.test(k)).length:0;
const rwMark=(G,k)=>{const W=rwSt(G);W.done[k]=gameWeek(G);W.last=gameWeek(G);};
const rwGap=(G,n)=>gameWeek(G)-rwSt(G).last>=n;
const rwB=(ids,n)=>G=>{for(const id of ids)if(G.F[id]&&G.F[id].camp==="player")add(G,id,"bond",n);};
const rwMor=n=>G=>{for(const f of roster(G))f.morale=Math.min(100,(f.morale||0)+n);};
const rwRep=n=>G=>{G.rep=Math.round(((G.rep||0)+n)*100)/100;};
const rwAll=(...a)=>G=>a.forEach(f=>f(G));
const rwPick=(k,v,fx)=>G=>{rwSt(G).ch[k]=v;if(fx)fx(G);};
/* a later edition of the tournament empties the belts: the thread keeps counting from the first one */
const rwBt=G=>rgEd(G)>1?16:rgB(G),rwCt=G=>rgEd(G)>1?4:rgC(G);
const RW_U=["ลุงแม่น","ลุงแม้น","ลุงม้วน"];

/* ---------- 1) the top rope: on the road ---------- */
const RW_TRIP={
 w1:{need:G=>rwBt(G)>=1,bg:"temple_dusk",s:(G,D,h)=>[
  rwN(`เย็นวันนั้นที่${D.name} ลุงคนเฝ้าเวทีข้างวัดให้ค่ายยืมเวทีซ้อมฟรี มีข้อแม้ข้อเดียวเขียนอยู่บนป้ายไม้สีแดง`),
  rwN("\"นักมวยหญิงห้ามข้ามเชือก กรุณาลอดเส้นล่าง\""),
  ...(h("kati")?[rwS("kati","sad","…ป้ายแบบนี้อีกแล้ว ตอนหนูขึ้นชกงานวัดครั้งแรก เขาก็ให้หนูลอดค่ะ")]:[]),
  rwP("ลุงช่วย","ลุงไม่ได้รังเกียจนะลูก ป้ายมันอยู่มาตั้งแต่รุ่นพ่อลุง สีลอกทีลุงก็ทาทับที ไม่เคยถามใครเหมือนกันว่าทำไม"),
  rwC("เป็นความเชื่อเก่า เขากลัวของขลังบนเวทีเสื่อม บางที่เลิกไปแล้ว บางที่ยังไม่เลิก… ที่ค่ายเราไม่เคยมี"),
  rwN("ทุกคนหันมามองผู้จัดการ",{choice:[
   {t:"ลอดเชือกขึ้นไปเป็นคนแรก",fx:rwPick("w1","duck",rwMor(4)),then:[rwN("คุณลอดขึ้นไปก่อน ทั้งค่ายลอดตามทีละคน ครูแดงลอดเป็นคนสุดท้าย แล้วติดอยู่ตรงกลาง"),rwC("อย่ามาดึง! …ข้าไม่ได้ติด ข้าแค่พักหลัง"),rwN("ใช้คนสี่คนดึงครูแดงออก ลุงช่วยหัวเราะจนต้องเกาะเสา · กำลังใจทั้งค่าย +4")]},
   {t:"ปูเสื่อซ้อมข้างล่างเวที",fx:rwPick("w1","ground",rwRep(.1)),then:[rwN("ทั้งค่ายซ้อมบนลานดินหน้าเวที เด็กแถวนั้นมานั่งดูเต็ม ไม่มีใครมองเวทีว่าง ๆ ข้างหลังเลยสักคน"),rwP("ลุงช่วย","…เออ เวทีลุงดูเหงาเลยว่ะ"),rwN("ชื่อเสียงค่าย +0.1")]},
   {t:"\"ถ้าวันหนึ่งป้ายนี้หายไป ลุงจะว่าไหม\"",fx:rwPick("w1","ask",rwB(["kati"],2)),then:[rwP("ลุงช่วย","…ไม่เคยมีใครถามลุงแบบนี้"),rwN("ลุงมองป้ายอยู่นาน แล้วหยิบผ้ามาเช็ดฝุ่น ไม่ตอบ")]}]}),
  rwN("ข้างเวทีมีลุงสามคนนั่งเก้าอี้พลาสติก ดูดน้ำอ้อย ใส่เสื้อลายเดียวกันคนละสี"),
  rwP(RW_U[0],"มวยหญิงเหรอ… ข้าดูมวยมาสี่สิบปี ฟันธง ไม่มันหรอก"),
  rwP(RW_U[1],"ฟันธงด้วย"),
  rwP(RW_U[2],"ข้าหลับแล้ว"),
  ...(h("fah")?[rwS("fah","angry","ใครไม่มัน! ลุงมานี่ มาถือเป้าให้ฟ้าเดี๋ยวนี้!"),rwN("สามสิบวินาทีต่อมา ลุงม้วนตื่นเต็มตา นั่งอยู่บนพื้น เป้ายังติดมือ")]
   :[rwN("เสียงเตะเป้าลูกแรกดังเปรี้ยง น้ำอ้อยในมือลุงแม่นหกรดกางเกง ลุงม้วนตื่นเต็มตา")]),
  rwP(RW_U[2],"…พรุ่งนี้ซ้อมกี่โมงวะ")]},
 w2:{need:G=>rwDone(G,"w1")&&rwBt(G)>=3&&rwGap(G,3),bg:"fair",s:(G,D,h)=>[
  rwN(`หน้าเวที${D.name} มีป้ายผ้าผืนใหญ่กางอยู่แถวหน้าสุด เขียนด้วยสีสเปรย์ "สู้ ๆ ค่ายศิริชาย"`),
  ...(h("mali")?[rwS("mali","surprised","ค่ายศิริ…ชาย~? มะลิว่ามันคุ้น ๆ แต่ไม่ใช่เรานะคะ")]:[rwC("ศิริชาย… ค่ายใครวะ")]),
  rwP(RW_U[0],"มาแล้ว! ค่ายศิริชายของพวกข้า! นั่งรถทัวร์มาเก้าชั่วโมง!"),
  rwN("ลุงสามคนจากวันนั้น เสื้อลายเดิม เก้าอี้พลาสติกเดิม แบกมาเองจากบ้าน"),
  rwP(RW_U[1],"พวกข้าวางเดิมพันกันด้วยเว้ย ใครทายผิดเลี้ยงก๋วยเตี๋ยว ข้าฟันธงว่าคืนนี้ค่ายเอ็งแพ้"),
  ...(h("rin")?[rwS("rin","happy","ลุงทายผิดมากี่ครั้งแล้วคะ"),rwP(RW_U[2],"ทุกครั้ง"),rwS("rin","surprised","…ความแม่นยำศูนย์เปอร์เซ็นต์พอดี เป็นข้อมูลที่มีค่ามากค่ะ ลุงช่วยทายว่าเราแพ้ต่อไปนะคะ")]
   :[rwP(RW_U[2],"มันทายผิดทุกครั้ง ข้าอิ่มก๋วยเตี๋ยวมาสามเดือนแล้ว")]),
  rwN("ป้ายผ้ายังกางอยู่ คนทั้งเวทีเริ่มหันมาอ่าน",{choice:[
   {t:"บอกลุงว่าสะกดผิด",fx:rwPick("w2","fix",rwMor(2)),then:[rwP(RW_U[0],"อ้าว! เดี๋ยวแก้ให้!"),rwN("ลุงแม่นขีดฆ่าแล้วเขียนใหม่ว่า \"ศรีชัย\" ถอยไปดูอย่างภูมิใจ ไม่มีใครกล้าบอกอีก · กำลังใจ +2")]},
   {t:"ถ่ายรูปคู่กับป้าย \"ศิริชาย\"",fx:rwPick("w2","photo",rwRep(.1)),then:[rwN("รูปนั้นถูกแชร์ไปทั่ว คอมเมนต์แรกเขียนว่า 'มวยหญิงค่ายศิริชาย งงแต่เชียร์' · ชื่อเสียง +0.1")]},
   {t:"ถามว่าทำไมถึงตามมาไกลขนาดนี้",fx:rwPick("w2","why",rwMor(3)),then:[rwP(RW_U[2],"เมียข้าไม่อยู่แล้ว ลูกไปทำงานกรุงเทพฯ… วันนั้นเด็กค่ายเอ็งเตะทีเดียว ข้าหัวเราะครั้งแรกในรอบปี"),rwN("ลุงแม่นกับลุงแม้นดูดน้ำอ้อยเสียงดังพร้อมกัน ทำเป็นไม่ได้ยิน · กำลังใจ +3")]}]})]},
 w4:{need:G=>rwDone(G,"w2")&&rwBt(G)>=6&&rwGap(G,3),bg:"night",s:(G,D,h)=>[
  rwN(`หลังเวที${D.name} โปรโมเตอร์เสื้อฮาวายยื่นซองค่าตัวรายการพิเศษให้ บางกว่าที่ตกลงไว้ครึ่งหนึ่ง`),
  rwP("เสี่ยป้อง","อย่าคิดมากเลยผู้จัดการ ผู้หญิงก็เรตนี้ทั้งประเทศ ผู้ชายชกยาวกว่า เจ็บกว่า คนดูเยอะกว่า"),
  ...(h("ploy")?[rwS("ploy","sad","พี่ได้ยินประโยคนี้มาตั้งแต่อายุสิบเจ็ด …คำต่อคำเลย")]:[rwC("ข้าได้ยินประโยคนี้มาสามสิบปีแล้ว คำต่อคำ")]),
  rwN("บนโต๊ะมีสมุดขายตั๋ววางเปิดอยู่ คืนนี้ตั๋วหมดตั้งแต่บ่าย คู่ที่คนลุกขึ้นยืนดูคือคู่ของค่ายศิริชัย",{choice:[
   {t:"ชี้ยอดตั๋วในสมุด แล้วขอค่าตัวเต็ม",fx:rwPick("w4","book",G2=>{G2.cash+=12000;}),then:[
     ...(h("rin")?[rwS("rin","happy","ตั๋วคืนนี้ขายได้มากกว่ารอบที่แล้วสองเท่าค่ะ รอบที่แล้วไม่มีมวยหญิง …ให้ฉันหารให้ดูไหมคะ")]:[rwN("คุณพลิกไปหน้ารอบที่แล้ว รอบที่ไม่มีมวยหญิง ตั๋วขายได้ครึ่งเดียว")]),
     rwP("เสี่ยป้อง","…เออ ๆ เต็มก็เต็ม คราวหน้าเอาสมุดเก็บก่อนก็ดี"),rwN("ได้ค่าตัวเต็ม · เงิน +฿12,000")]},
   {t:"\"งั้นถามคนดูไหม\"",fx:rwPick("w4","crowd",rwRep(.3)),then:[rwN("คุณเปิดม่านออก ลุงสามคนยืนอยู่ตรงนั้นพอดี ไม่รู้แอบฟังมานานแค่ไหน"),rwP(RW_U[0],"คืนเงินครึ่งหนึ่งให้พวกข้าด้วยสิ! ก็ดูผู้หญิงชกนี่หว่า!"),rwP(RW_U[1],"คืนเงิน! คืนเงิน!"),rwN("คนทั้งแถวตะโกนตามโดยไม่รู้ว่าเรื่องอะไร เสี่ยป้องรีบควักซองที่สอง · ชื่อเสียง +0.3")]},
   {t:"รับครึ่งนั้น แล้วยกให้เด็กผู้หญิงที่ชกคู่เปิดรายการ",fx:rwPick("w4","kid",rwAll(rwMor(5),rwB(["kati","ploy"],2))),then:[rwN("เด็กผู้หญิงคนนั้นชกคู่แรกตอนคนยังไม่มา ได้ค่าตัวเป็นข้าวกล่องหนึ่งกล่อง เธอรับซองด้วยสองมือ แล้วก้มไหว้จนนวมแตะพื้น"),rwP("เด็กคู่เปิด","หนูจะเอาไปซื้อสนับแข้งค่ะ! …แล้วก็ให้แม่ครึ่งหนึ่ง"),rwN("เสี่ยป้องยืนดูอยู่ข้างหลัง ไม่พูดอะไร · กำลังใจทั้งค่าย +5")]}]})]},
 w6:{need:G=>rwDone(G,"w4")&&rwBt(G)>=10&&rwGap(G,3),bg:"temple",s:(G,D,h)=>{const g=["kati","mali","ploy","rin","fah"].find(h)||null,L=g?G.F[g].name:"ครูแดง";return [
  rwN("เช้ามืด ลุงช่วยคนเฝ้าเวทีโทรมา เสียงไม่เหมือนวันนั้น"),
  rwP("ลุงช่วย","ผู้จัดการ… หลานลุงมันแปดขวบ มันเห็นค่ายเอ็งในทีวี มันอยากชก เมื่อวานลุงพามันไปเวที"),
  rwP("ลุงช่วย","มันอ่านป้ายออกแล้ว มันถามลุงว่า 'ตา ทำไมหนูต้องลอด' …ลุงตอบไม่ได้"),
  rwN("ขากลับ รถของค่ายเลี้ยวไปที่เวทีข้างวัดนั้นโดยไม่มีใครต้องเสนอ เด็กหญิงตัวเล็กผูกผมแกละยืนอยู่หน้าป้าย มือกำนวมที่ใหญ่กว่าหน้า",{bg:"temple_dusk"}),
  rwP("น้องข้าวจ้าว","พี่ขา พี่ต้องลอดด้วยไหมคะ"),
  rwN(`${L}ย่อตัวลงให้ตาอยู่ระดับเดียวกัน แล้วหันมามองผู้จัดการ`,{choice:[
   {t:`${L} จูงมือน้องข้ามเชือกเส้นบน`,fx:rwPick("w6","over",g?rwB([g],4):rwMor(4)),then:[
     ...(g==="kati"?[rwS("kati","sad","มีคนเคยจูงมือพี่แบบนี้เหมือนกัน… เขาบอกว่า 'ที่นี่ หนูข้ามได้เสมอ'")]:[]),
     rwN(`${L}กดเชือกเส้นบนลงด้วยแขนข้างหนึ่ง อุ้มน้องข้าวจ้าวข้ามไปด้วยแขนอีกข้าง ไม่มีฟ้าผ่า ไม่มีอะไรเสื่อม มีแต่เสียงเด็กหัวเราะ`)]},
   {t:"ส่งไขควงให้ลุงช่วย",fx:rwPick("w6","screw",rwRep(.3)),then:[rwN("ลุงถือไขควงอยู่นาน แล้วหมุนนอตตัวแรก ป้ายที่ทาสีทับมาสี่สิบปีหล่นลงพื้นดังโครม ฝุ่นฟุ้งทั้งลาน"),rwP("ลุงช่วย","…เบากว่าที่คิดว่ะ"),rwN("ชื่อเสียงค่าย +0.3")]}]}),
  rwN("น้องข้าวจ้าวยืนกลางเวที ชกลมหมัดแรกในชีวิต แล้วล้มก้นจ้ำเบ้า"),
  rwP("น้องข้าวจ้าว","ตา! หนูอยู่ข้างบนแล้ว!"),
  rwN("ลุงช่วยหันหลังให้ทุกคน บอกว่าฝุ่นเข้าตา ทั้งที่ฝุ่นหายไปนานแล้ว")];}}};
/* ---------- 1) the top rope: at home, one a month at most ---------- */
const RW_CAMP={
 w3:{need:G=>rwDone(G,"w2")&&rwBt(G)>=4&&rwGap(G,3),bg:"camp_day",s:(G,h)=>[
  rwN("เช้าวันอาทิตย์ ยายผมขาวตัวเล็กคนหนึ่งหาบไข่ต้มมาหยุดหน้าประตูค่าย มองป้ายชื่อค่ายอยู่นาน"),
  rwP("ยายบุญมา","ค่ายของไอ้ชัยใช่ไหม… มันยังอยู่หรือเปล่า"),
  rwC("…ปู่ชัยเสียไปหลายปีแล้วครับยาย"),
  rwP("ยายบุญมา","อือ ยายก็ว่างั้น คนดี ๆ ชอบรีบ"),
  rwN("ยายวางหาบลง หยิบตั๋วมวยเก่าสีเหลืองออกมาจากผ้าขาวม้า ท้ายตั๋วพิมพ์ตัวเล็กว่า \"มวยแถม: นางสาวบุญมา พบ ใครก็ได้\""),
  ...(h("kati")?[rwS("kati","surprised","ยาย… ยายเคยชกเหรอคะ!")]:[rwN("ทั้งค่ายมามุงตั๋วใบนั้น")]),
  rwP("ยายบุญมา","ห้าสิบปีก่อน สามสิบเอ็ดไฟต์ ค่าตัวแพงสุดคือเป็ดหนึ่งตัว …ตัวใหญ่นะ"),
  rwP("ยายบุญมา","ไม่มีใครยอมยืนมุมให้ผู้หญิง คืนหนึ่งยายนั่งยอง ๆ กับพื้นระหว่างยก ไอ้ชัยมันอยู่มุมตรงข้าม มันยกเก้าอี้ตัวเองมาให้ยายนั่ง โดนโห่ทั้งวัด"),
  rwN("ครูแดงถอดหมวกลง ไม่พูดอะไร"),
  rwP("ยายบุญมา","เอ้า ทำหน้าเหมือนงานศพกันทำไม ไหน ใครถือเป้าเป็น"),
  rwN("ครูแดงถือเป้าให้ยายแบบเบามือ หมัดแรก หมวกปลิว หมัดที่สอง ครูแดงลงไปนั่งกับพื้น"),
  ...(h("fah")?[rwS("fah","surprised","ยายยยย!! สอนฟ้าท่านั้นเดี๋ยวนี้!!")]:[rwC("…เป็ดตัวเดียวถูกไปนะยาย")]),
  rwN("ยายนั่งพักปอกไข่แจกทุกคน",{choice:[
   {t:"\"มาสอนที่ค่ายวันอาทิตย์ได้ไหม\"",fx:rwPick("w3","teach",G2=>{for(const f of roster(G2))f.exp=(f.exp||0)+8;}),then:[rwP("ยายบุญมา","ค่าสอนวันละเป็ดหนึ่งตัว …ล้อเล่น ซื้อไข่ยายก็พอ"),rwN("ทั้งค่ายกินไข่ต้มกันอยู่สองอาทิตย์ · ประสบการณ์ทุกคน +8")]},
   {t:"\"มีอะไรที่ยายยังอยากทำบนเวทีไหม\"",fx:rwPick("w3","wish",rwMor(4)),then:[rwP("ยายบุญมา","สามสิบเอ็ดไฟต์ ยายลอดเส้นล่างทุกครั้ง… ก็อยากรู้อยู่นะ ว่าข้างบนมันมองเห็นอะไร"),rwP("ยายบุญมา","แต่เข่ามันเกษียณไปแล้วลูก ช่างมันเถอะ กินไข่"),rwN("ไม่มีใครในค่ายลืมประโยคนั้น · กำลังใจ +4")]}]}),
  rwP("ยายบุญมา","เออ ไอ้ชัยมันเคยบอกยายว่าสักวันจะทำค่ายที่ผู้หญิงมีเก้าอี้นั่งครบทุกคน"),
  rwN("ยายนับเก้าอี้ในโรงซ้อมทีละตัว แล้วหาบไข่กลับไป เดินตัวตรงกว่าตอนมา")]},
 w5:{need:G=>rwDone(G,"w3")&&rwGap(G,4),bg:"camp",s:(G,h)=>{const g=h("fah")?"fah":h("mali")?"mali":h("kati")?"kati":null;if(!g)return [rwN("ครูแดงแขวนกระดานใหม่ข้างตารางซ้อม เขียนว่า \"ปวดท้องประจำเดือน บอกครูได้ ไม่ต้องหาข้ออ้าง\" แล้วเดินหนีไปอย่างรวดเร็ว")];const n=G.F[g].name;return [
  rwN(`ตีห้าครึ่ง ทุกคนออกวิ่งหมดแล้ว เหลือ${n}นั่งกอดเข่าอยู่หน้าโรงซ้อม หน้าซีด`),
  rwC("เป็นอะไร ขาเจ็บเหรอ"),
  g==="fah"?rwS("fah","angry","ไม่ได้เป็นอะไร! …แค่ขาซ้าย เอ้ย ขาขวา เอ้ย รองเท้ากัด!"):g==="mali"?rwS("mali","flustered","รองเท้ามันกัดน่ะค่ะครู~"):rwS("kati","flustered","ร-รองเท้ากัดค่ะครู"),
  rwC("เอ็งใส่รองเท้าแตะ"),
  rwN(`${n}ก้มหน้า ครูแดงมองเธอ มองมือที่กุมท้อง แล้วหูครูก็แดงขึ้นมาทีละข้าง`),
  rwC("…อ้อ"),
  rwN("ครูแดงคว้ากุญแจมอเตอร์ไซค์ หายไปสี่สิบนาที กลับมาพร้อมถุงใบใหญ่จากร้านสะดวกซื้อ เทลงบนโต๊ะ ผ้าอนามัยสิบสี่แบบ"),
  rwC("ข้าไม่รู้ว่าใช้แบบไหน เลยเอามาหมด …อันนี้เขียนว่ามีปีก นักมวยจะเอาปีกไปทำไมวะ"),
  g==="fah"?rwS("fah","flustered","ครู!! พูดเบา ๆ!!"):rwS(g,"flustered","ครูคะ! เบา ๆ ค่ะ!"),
  rwN("ใต้ถุงมีกระเป๋าน้ำร้อนกับช็อกโกแลตหนึ่งแท่ง ครูแดงทำเป็นไม่รู้ว่ามันมาได้ยังไง",{choice:[
   {t:"\"ต่อไปปวดก็บอกตรง ๆ ได้เลย ซ้อมเบาวันนั้น\"",fx:rwPick("w5","tell",rwAll(rwB([g],4),rwMor(3))),then:[rwC("เออ มันก็เหมือนข้อเท้าแพลง ฝืนแล้วพัง พักแล้วหาย ไม่เห็นมีอะไรต้องอาย"),rwN("บ่ายนั้นมีกระดานใบเล็กแขวนข้างตารางซ้อม ลายมือครูแดง: \"ปวดท้องบอกครู ห้ามโทษรองเท้า\" · กำลังใจ +3")]},
   {t:"ช่วยครูแดงเรียงสิบสี่แบบขึ้นชั้น",fx:rwPick("w5","shelf",rwB(["kati","mali","rin","ploy","fah"],1)),then:[rwN("ชั้นยาในโรงซ้อมมีช่องใหม่ เรียงตามขนาดเหมือนนวม ไม่มีใครต้องแอบถามใครอีก"),...(h("rin")?[rwS("rin","happy","ฉันทำตารางเติมของให้แล้วค่ะ …ครูแดงซื้อแบบกลางคืนมาพอใช้ถึงปีหน้า")]:[])]}]}),
  rwC("สมัยก่อนเขาไม่ให้ผู้หญิงข้ามเชือกก็เพราะเรื่องนี้แหละ …ข้าอยู่กับมวยมาห้าสิบปี เพิ่งเคยถามว่าพวกเอ็งปวดไหม วันนี้วันแรก"),
  g==="fah"?rwS("fah","flustered","…ขอบใจ ครู …ช็อกโกแลตอร่อยดี ไม่ได้ชมนะ"):rwS(g,"happy","…ขอบคุณค่ะครู")];}},
 w7:{need:G=>rwDone(G,"w3")&&(rwDone(G,"w6")||!!(G.region.final&&G.region.final.won))&&rwCt(G)>=3&&rwGap(G,3),bg:"letter",s:(G,h)=>[
  rwN("จดหมายหัวกระดาษสีทองจากกรุงเทพฯ เวทีราชพฤกษ์ เวทีมวยเก่าแก่ที่ไม่เคยให้ผู้หญิงขึ้นมาเจ็ดสิบกว่าปี"),
  rwN("\"ปีนี้เวทีราชพฤกษ์จะจัดศึกมวยหญิงเป็นครั้งแรก เงินรางวัลเท่าฝ่ายชายทุกบาท ขอเชิญค่ายศิริชัยเป็นค่ายเปิดเวที\"",{bg:"camp_night"}),
  ...(h("kati")?[rwS("kati","surprised","เท่ากัน… ทุกบาทเลยเหรอคะ")]:[]),
  ...(h("ploy")?[rwS("ploy","happy","อ่านอีกรอบสิ ตรงคำว่า 'เท่า' …ขออีกรอบนะ")]:[]),
  rwC("ตอนหนุ่ม ๆ ข้าเคยชกที่นั่น ป้ายหน้าประตูเขียนว่า 'สุภาพสตรีห้ามแตะเวที' ตัวใหญ่กว่าชื่อเวทีอีก"),
  rwN("ท้ายจดหมายถามว่า ใครจะเป็นผู้หญิงคนแรกที่ก้าวขึ้นเวที ทั้งห้องเงียบ แล้วทุกคนก็คิดถึงคนเดียวกัน"),
  rwN("บ่ายวันอาทิตย์ ยายบุญมาวางหาบไข่ ฟังจนจบ แล้วโบกมือ",{bg:"camp_day"}),
  rwP("ยายบุญมา","จะบ้าเหรอ ยายขายไข่ เขาให้นักมวยขึ้น"),
  rwN("มือที่ปอกไข่อยู่สั่นนิดหนึ่ง",{choice:[
   {t:"หยิบตั๋ว \"มวยแถม\" ใบนั้นวางตรงหน้า",fx:rwPick("w7","ticket",rwMor(3)),then:[rwP("ยายบุญมา","…ใบนี้เขียนว่าใครก็ได้"),rwN("คุณขีดคำว่า \"แถม\" ออก เหลือแค่ \"มวย: นางสาวบุญมา\" ยายมองอยู่นาน แล้วพับเก็บใส่อกเสื้อ"),rwP("ยายบุญมา","…ไปก็ได้ แต่ยายเอาไข่ไปขายด้วยนะ")]},
   {t:"\"มีเก้าอี้ครบทุกคนแล้ว เหลือของยายตัวเดียว\"",fx:rwPick("w7","chair",rwMor(3)),then:[rwN("ยายเงยหน้ามองแถวเก้าอี้ในโรงซ้อม มีตัวหนึ่งเขียนชื่อไว้ด้วยชอล์กว่า บุญมา"),rwP("ยายบุญมา","…ไอ้ชัยเอ๊ย"),rwP("ยายบุญมา","ไปก็ไป แต่ยายเอาไข่ไปขายด้วยนะ")]}]}),
  rwN("เย็นนั้นลุงสามคนโทรมาจองตั๋ว บอกว่าฟันธงแล้ว งานนี้เจ๊งแน่ ทุกคนในค่ายโล่งใจมาก")]},
 w8:{need:G=>rwDone(G,"w7")&&!!(G.region.final&&G.region.final.won)&&gameWeek(G)-(G.region.final.wonAbs||0)>=3&&rwGap(G,2),bg:"final",s:(G,h)=>{const W=rwSt(G).ch;return [
  rwN("เวทีราชพฤกษ์ คนเต็มทุกชั้นจนต้องเปิดประตูให้ยืนดูจากถนน ป้าย \"สุภาพสตรีห้ามแตะเวที\" ถูกถอดไปวางไว้ในห้องเก็บของ",{show:[]}),
  rwN("หลังเวที ยายบุญมานั่งบนเก้าอี้ที่เขียนชื่อตัวเอง ใส่ผ้าถุงใหม่ เข่าสองข้างสั่น"),
  rwP("ยายบุญมา","เชือกมันสูงนะลูก… ยายลอดเอาก็ได้ ยายชินแล้ว"),
  rwN("ชบาเดินเข้ามาเงียบ ๆ วางบันไดไม้สามขั้นลงกับพื้น ขอบขัดเรียบ มีราวให้จับ",{show:[{id:"chaba",l:"casual"}]}),
  rwS("chaba","flustered","…ทำมาให้ วัดเข่ายายตอนซื้อไข่ …ม่ายสูง"),
  rwS("tabtim","happy","ข้อยทดสอบแล้วเด้อยาย! โดดใส่สิบเที่ยว บ่พัง! …พังรอบเดียว ชบาซ่อมแล้ว"),
  rwS("baibua","happy","ผ้าคล้องไหล่ผืนนี้หนูทอเองเจ้า ทอผิดสองแถว แต่บ่เลาะเน้อ"),
  rwS("alicia","happy","กล้องทุกตัวรอยายอยู่ค่ะ ไม่ต้องยิ้มให้ใครนะคะ Just walk."),
  rwN("ไฟในสนามดับลง เหลือดวงเดียว โฆษกอ่านชื่อช้า ๆ",{show:[]}),
  rwP("โฆษก","มุมแดง… สามสิบเอ็ดไฟต์ ค่าตัวสูงสุดเป็ดหนึ่งตัว… นางสาวบุญมา ศิริชัย!"),
  rwP("ยายบุญมา","…ใครให้ใช้นามสกุลค่าย"),
  rwC("ปู่ชัยครับยาย เขียนไว้ในสมุดทะเบียนตั้งแต่คืนที่ยกเก้าอี้ให้ ข้าเพิ่งไปเจอ"),
  rwN("ยายก้าวขึ้นขั้นที่หนึ่ง ขั้นที่สอง ขั้นที่สาม แชมป์สี่ภาคช่วยกันกดเชือกเส้นบนลงคนละมุม"),
  rwN("แล้วยายก็ข้ามไป"),
  rwN("ไม่มีเสียงอะไรอยู่สองวินาที ยายยืนกลางเวที หมุนตัวมองขึ้นไปทีละชั้นจนครบ"),
  rwP("ยายบุญมา","…อ๋อ ข้างบนมันมองเห็นหน้าคนดูนี่เอง"),
  rwN("เสียงเฮดังจนไข่ในหาบกลิ้ง",{choice:[
   {t:"ยกเก้าอี้ไปตั้งที่มุมให้ยาย",fx:rwAll(rwMor(10),rwRep(1),rwB(["kati","mali","rin","ploy","fah","baibua","tabtim","chaba","alicia"],3)),then:[rwN("คุณยกเก้าอี้ข้ามเชือกไปวางที่มุมแดง ยายนั่งลง หลับตา เหมือนได้ยินเสียงโห่เมื่อห้าสิบปีก่อนค่อย ๆ เปลี่ยนเป็นเสียงนี้")]},
   {t:"ไหว้ยายจากข้างเวที",fx:rwAll(rwMor(10),rwRep(1),rwB(["kati","mali","rin","ploy","fah","baibua","tabtim","chaba","alicia"],3)),then:[rwN("คุณไหว้ คนข้าง ๆ ไหว้ตาม แล้วทั้งสนามก็ยกมือไหว้พร้อมกันโดยไม่มีใครบอก")]}]}),
  rwN("แถวหน้าสุด ลุงสามคนกางป้ายผ้าผืนใหม่ คราวนี้เขียนว่า \"ค่ายศิริชัย\" สะกดถูกทุกตัว แต่กางกลับหัว"),
  rwP(RW_U[2],"ข้าฟันธงไว้แล้วว่ามัน"),
  rwP(RW_U[0],"เอ็งไม่ได้ฟันธงว่ามัน เอ็งหลับ!"),
  ...(h("kati")?[rwS("kati","happy","ผู้จัดการคะ… ต่อไปนี้ ที่ไหนหนูก็ข้ามได้เสมอแล้วใช่ไหมคะ")]:[]),
  ...(!rwDone(G,"w6")?[]:[rwN(W.w6==="screw"?"ลุงช่วยส่งรูปมาทางมือถือ ป้ายแดงแผ่นนั้นกลายเป็นที่วางกระถางต้นไม้หน้าเวทีไปแล้ว น้องข้าวจ้าวรดน้ำให้ทุกเช้า":"ลุงช่วยส่งรูปมาทางมือถือ น้องข้าวจ้าวกำลังข้ามเชือกเส้นบนเอง ขาสั้นจนต้องกระโดด")]),
  rwN("เชือกเส้นบน · จบบริบูรณ์ · ชื่อเสียงค่าย +1 · กำลังใจทั้งค่าย +10")];}}};
/* on the road: a tied moment of the trip (one a trip, after the girls' own growth scenes) */
for(const k in RW_TRIP)RG_WARM.push({id:"way_"+k,g:[],tie:1,bg:RW_TRIP[k].bg,ok:G=>{const T=G.region.trip;/* one big thing a night: not on a night a champion's own chapter plays */if(k!=="w1"&&T&&typeof epDueAt==="function"&&epDueAt(G,T.dest))return false;return !rwDone(G,k)&&RW_TRIP[k].need(G);},
  s:(G,D,T)=>{const P=(T&&T.party)||[],h=id=>P.includes(id)&&!!G.F[id]&&G.F[id].camp==="player";const st=RW_TRIP[k].s(G,D,h);rwMark(G,k);return st;}});
/* at home: only on a week when the chapter has nothing else to show */
function rwCampDue(G){const R=G&&G.region;if(!R||!R.galaDone||(R.trip&&R.trip.abs===gameWeek(G))||(G.coachAwayAbs&&gameWeek(G)<G.coachAwayAbs))return null;for(const k of ["w3","w5","w7","w8"])if(!rwDone(G,k)&&RW_CAMP[k].need(G))return k;return null;}
const rwCampPlay=(G,k,done)=>{const h=id=>!!G.F[id]&&G.F[id].camp==="player"&&!isAway(G,id),st=RW_CAMP[k].s(G,h);rwMark(G,k);save();
  playScene(st,()=>{save();done();},{bg:RW_CAMP[k].bg==="letter"?"camp":RW_CAMP[k].bg,look:"casual"});};
{const o=REGION.weekScene;REGION.weekScene=function(G,done){let sync=true,idle=false;
  /* a busy camp (hearts, calls, concerts) used to push these back most of a year: after two weeks of waiting the scene goes first */
  {const k=rwCampDue(G);if(k){const W=rwSt(G);W.due=W.due||{};if(W.due[k]==null)W.due[k]=gameWeek(G);if(gameWeek(G)-W.due[k]>=2){rwCampPlay(G,k,done);return;}}}
  o.call(this,G,()=>{if(sync)idle=true;else done();});sync=false;if(!idle)return;
  const k=rwCampDue(G);if(!k){done();return;}
  rwCampPlay(G,k,done);};}

/* ---------- 2) after they move in ---------- */
const rwIn=(G,...c)=>c.every(x=>rgdIn(G,x)),rwWk=(G,c)=>{const f=G.F[c],j=f&&f.joinAbs!=null?f.joinAbs:(G.region&&G.region.joined||{})[c];return j!=null?gameWeek(G)-j:-1;};
const rwH=(G,id)=>!!G.F[id]&&G.F[id].camp==="player"&&!isAway(G,id);
const rwMk={fx:G=>rgdMark(G)},rwIf=(id,L)=>({inject:G=>rwH(G,id)?L:[]});
const RW_EV=[
 {id:"rw_h_tasty",bg:"kitchen",c:["baibua","tabtim","chaba","alicia"],s:[
  rwN("มื้อเย็นวันแรกที่แชมป์สี่ภาคนั่งโต๊ะเดียวกันครบ ป้าแดงยกแกงหม้อใหญ่มาวาง แล้วยืนรอคำชม"),
  rwS("baibua","happy","ลำขนาดเจ้า!"),
  rwIf("fah",[rwS("fah","surprised","ลำ? ลำโพง? ขนาดไหน?")]),
  rwS("tabtim","happy","แซ่บอีหลี!"),rwS("chaba","happy","…หรอย"),rwS("alicia","happy","So good!"),
  rwN("ป้าแดงยืนถือทัพพีค้าง มองหน้าทีละคน"),
  rwP("ป้าแดง","สรุปมันอร่อยหรือไม่อร่อย"),
  rwIf("rin",[rwS("rin","happy","แปลว่าอร่อยทั้งสี่คำค่ะ ฉันทำตารางเทียบไว้แล้ว แปะที่ตู้เย็นนะคะ")]),
  rwN("คืนนั้นมีกระดาษแปะตู้เย็น \"อร่อย = ลำ / แซ่บ / หรอย / So good\" มีคนเขียนต่อท้ายด้วยลายมือไก่เขี่ยว่า \"ไม่อร่อย = ห้ามพูด\"",{choice:[
   {t:"เขียนเพิ่มอีกแถวว่า \"หิว\"",fx:rwB(["baibua","tabtim","chaba","alicia"],2),then:[rwN("เช้ามาแถวนั้นเต็มแล้ว: ใค่อยาก / หิว / หิ่วแรง / Starving ไม่มีใครรู้ว่าข้อไหนถูก แต่ทุกคนได้กินข้าว")]},
   {t:"ชมป้าแดงด้วยทั้งสี่คำรวด",fx:rwMor(3),then:[rwP("ป้าแดง","…เอาไปอีกทัพพี"),rwN("ทุกคนเห็นแล้วทำตาม แกงหมดหม้อในหกนาที · กำลังใจ +3")]}]})]},
 {id:"rw_h_dip",bg:"kitchen",c:["baibua","tabtim"],s:[
  rwN("ครกสองใบวางเผชิญหน้ากันบนโต๊ะครัว ฝั่งหนึ่งน้ำพริกหนุ่มของใบบัว ฝั่งหนึ่งแจ่วบองของทับทิม"),
  rwS("tabtim","happy","แจ่วบองข้อยแม่นอันดับหนึ่งในหมู่บ้านเด้อ! หมู่บ้านข้อยมีสามสิบหลัง!"),
  rwS("baibua","happy","น้ำพริกหนุ่มหนูบ่เคยประกวดเจ้า …เพราะบ่มีใครกล้าแข่ง"),
  rwN("ทั้งครัวเงียบ ใบบัวเอามือปิดปาก"),
  rwS("baibua","flustered","ข-ขอโทษเจ้า ปากมันไปเอง"),
  rwS("tabtim","surprised","โอ๊ยยย ใบบัวกล้าท้า! ข้อยขนลุกเลย! มา ๆ ให้กรรมการชิม!"),
  rwC("กรรมการคือข้าเอง เรื่องเผ็ดไม่มีใครเกินข้า"),
  rwN("ครูแดงตักสองคำใหญ่เข้าปากพร้อมกัน สามวินาทีผ่านไป น้ำตาไหลลงมาข้างเดียว"),
  rwC("…ข้านึกถึงแม่"),
  rwN("ทุกคนหันมารอผู้จัดการ",{choice:[
   {t:"\"น้ำพริกหนุ่มหอมกว่า\"",fx:rwB(["baibua"],3),then:[rwS("baibua","happy","ชนะแล้วเจ้า! …เอ้ย หนูหมายถึง ขอบคุณเจ้า"),rwS("tabtim","happy","ข้อยยอม! แต่พรุ่งนี้แก้มือ ข้อยใส่พริกเพิ่มอีกกำ!")]},
   {t:"\"แจ่วบองกินแล้วหยุดไม่ได้\"",fx:rwB(["tabtim"],3),then:[rwS("tabtim","happy","สามสิบหลังไชโย!!"),rwS("baibua","pout","…พรุ่งนี้หนูย่างพริกเองเจ้า")]},
   {t:"ผสมสองครกเข้าด้วยกัน",fx:rwB(["baibua","tabtim"],2),then:[rwN("รสชาติออกมาเหมือนโดนศอกพร้อมเตะ ทุกคนตักซ้ำ ป้าแดงขอสูตรไปขาย ตั้งชื่อว่า \"น้ำพริกสองแชมป์\"")]}]})]},
 {id:"rw_h_ghost",bg:"gym_night",c:["chaba"],g:["fah"],s:[
  rwN("ตีสอง เสียงโซ่ลากดังมาจากโรงซ้อม ครืด… ครืด… ฟ้ามาเคาะห้องคุณพร้อมหมอนกับไม้กวาด"),
  rwS("fah","flustered","นาย! ไม่ได้กลัวนะ แค่มาถามว่านายกลัวไหม!"),
  rwN("ในความมืด เงาผมยาวปรกหน้านั่งยองอยู่ใต้กระสอบทราย แสงสีขาวส่องคางจากข้างล่าง"),
  rwS("fah","surprised","กรี๊ดดดดดดดด!!"),
  rwS("chaba","surprised","…กรี๊ด"),
  rwN("เงานั้นคาบไฟฉายไว้ในปาก มือถือประแจ โซ่กระสอบทรายพาดอยู่บนไหล่"),
  rwS("chaba","flustered","…โซ่มันดัง ชบานอนม่ายหลับ เลยมาซ่อม"),
  rwS("fah","angry","ซ่อมตอนเช้าสิ!! เปิดไฟด้วย!!"),
  rwS("chaba","pout","…เปิดไฟแล้วคนตื่น เกรงใจ"),
  rwN("ไฟทุกห้องในค่ายสว่างขึ้นพร้อมกัน",{choice:[
   {t:"ถือไฟฉายให้ชบาซ่อมจนเสร็จ",fx:rwB(["chaba","fah"],2),then:[rwN("สิบนาทีต่อมา ฟ้านั่งส่งประแจให้ทีละอัน ยังไม่ยอมปล่อยไม้กวาด"),rwS("chaba","happy","…ฟ้ากรี๊ดดังดี เหมือนหวูดเรือ"),rwS("fah","flustered","นั่นชมเหรอ!?")]},
   {t:"ประกาศว่าผีชื่อชบา กินโรตี",fx:rwB(["chaba"],3),then:[rwN("เช้ามา มีคนวางโรตีกล้วยไว้ใต้กระสอบทรายพร้อมธูปหนึ่งดอก ชบากินโรตีหมด แล้วไหว้ธูปให้ด้วย")]}]})]},
 {id:"rw_h_queue",bg:"dorm_room",c:["baibua","tabtim","alicia"],s:[
  rwN("หกโมงเช้า หน้าห้องน้ำหอพักมีแถวยาวแปดคน ข้างในมีเสียงหมอลำดังมายี่สิบห้านาทีแล้ว"),
  rwP("เสียงในห้องน้ำ","โอ่ โอ๊ โอ โอยยย… นี่กะแมวส้มเอ้ยยย"),
  rwS("alicia","pout","ทับทิมคะ ฉันมีถ่ายงานเจ็ดโมง Please."),
  rwP("เสียงในห้องน้ำ","ใกล้แล้วเด้อ! เหลืออีกสองกลอน!"),
  rwS("baibua","happy","บ่เป็นหยังเจ้า หนูรอได้"),
  rwN("ใบบัวยิ้มหวาน แต่ศอกข้างซ้ายพิงประตูอยู่ ประตูเริ่มมีเสียงลั่น"),
  rwIf("rin",[rwS("rin","happy","ค่าเฉลี่ยคนละสิบเอ็ดนาทีค่ะ ถ้าหักทับทิมออก เหลือหก")]),
  rwN("ทุกสายตาหันมาที่ผู้จัดการ พร้อมแปรงสีฟันแปดด้าม",{choice:[
   {t:"ติดตารางคิว พร้อมนาฬิกายกมวย",fx:rwMor(3),then:[rwN("ตั้งแต่นั้นมา ครบสามนาทีระฆังดัง ครูแดงตะโกน \"หมดยก!\" คนข้างในต้องออกมาทั้งแชมพู · กำลังใจ +3")]},
   {t:"ให้ทับทิมย้ายไปร้องที่ก๊อกหลังค่าย",fx:rwB(["tabtim"],3),then:[rwN("ข้างบ้านมายืนฟังทุกเช้า วันที่สามมีคนเอาพวงมาลัยแบงก์ยี่สิบมาคล้อง"),rwS("tabtim","happy","พี่ผู้จัดการ! อาบน้ำแล้วได้เงิน!")]}]})]},
 {id:"rw_h_wai",bg:"river_dawn",c:["baibua","tabtim","chaba","alicia"],g:["kati"],s:[
  rwN("เช้ามืดวันพระ กะทิชวนแชมป์ทั้งสี่ขึ้นเวทีซ้อมพร้อมกัน ไม่ใช่เพื่อชก เพื่อรำไหว้ครู"),
  rwS("kati","happy","ปู่เคยบอกว่า ดูคนรำก็รู้ว่าเขารักใคร หนูเลยอยากเห็นของทุกคนค่ะ"),
  rwN("ลำโพงเก่าเปิดเพลงปี่ชวาได้ครึ่งท่อน แล้วก็ดับ"),
  rwS("alicia","happy","ไม่เป็นไรค่ะ ฉันจำทำนองได้ ครูคนแรกของฉันเปิดให้ฟังทุกเช้า"),
  rwN("อลิเซียฮัมทำนองปี่เบา ๆ ชบาเคาะขอบเวทีเป็นจังหวะฉิ่ง ช้า นิ่ง เหมือนคลื่น"),
  rwN("ใบบัวรำก่อน มือค่อย ๆ บานออกเหมือนดอกบัว ทับทิมก้าวยาว ย่ำเท้าหนักจนพื้นสั่น ชบาแทบไม่ขยับ แต่ทุกคนกลั้นหายใจตาม อลิเซียก้มกราบนานกว่าใคร"),
  rwS("tabtim","sad","…ท่าก้มท่อนนี้ พ่อสอนข้อย ตอนนั้นพ่อยังบ่ทันยอมรับว่าข้อยเตะ แต่พ่อสอนให้ไหว้"),
  rwS("baibua","sad","ของหนูก็พ่อเจ้า"),rwS("chaba","sad","…พี่ชาย"),rwS("alicia","sad","ของฉัน… ครูคนแรกค่ะ"),
  rwS("kati","happy","ของหนู… ปู่ค่ะ"),
  rwN("แสงแรกส่องเข้ามาพอดี ห้าคนยืนเรียงกันกลางเวที ไม่มีคนดูสักคน นอกจากผู้จัดการ",{choice:[
   {t:"ยกมือไหว้ตาม",fx:rwAll(rwB(["baibua","tabtim","chaba","alicia","kati"],2),rwMor(4)),then:[rwN("ห้าคนหันมาไหว้ตอบพร้อมกัน ไม่มีใครพูดอะไรจนพระอาทิตย์พ้นยอดไม้ · กำลังใจ +4")]},
   {t:"ชวนครูแดงขึ้นไปรำด้วย",fx:rwAll(rwB(["baibua","tabtim","chaba","alicia","kati"],2),rwMor(4)),then:[rwC("ข้าไม่ได้รำมายี่สิบปีแล้ว…"),rwN("ครูแดงรำได้ครบทุกท่า ตอนก้มลงกราบครั้งสุดท้าย ครูหันหน้าไปทางรูปปู่ชัย · กำลังใจ +4")]}]})]},
 {id:"rw_h_idol",bg:"fair_fest",c:["tabtim","alicia","chaba"],s:[
  rwN("งานวัดข้างค่ายขาดวงดนตรีกะทันหัน กรรมการวัดวิ่งมาหาอลิเซีย เหลือเวลาครึ่งชั่วโมง"),
  rwS("alicia","flustered","ฉันมีแค่คาราโอเกะในมือถือค่ะ แล้วคนดูเป็นคุณตาคุณยายทั้งงาน…"),
  rwS("tabtim","happy","งั้นมาหมอลำไอดอล! เธอร้องท่อนหวาน ข้อยใส่ท่อนแซ่บ!"),
  rwS("alicia","surprised","แล้วใครเล่นเครื่องดนตรีคะ"),
  rwN("ทุกคนหันไปมองชบา ที่กำลังแทะข้าวโพดอยู่เงียบ ๆ"),
  rwS("chaba","surprised","…ม่าย"),
  rwN("ห้านาทีต่อมา ชบายืนตีฉาบอยู่กลางเวทีด้วยหน้านิ่งสนิท ตรงจังหวะทุกครั้ง",{show:[{id:"chaba",l:"casual"}]}),
  rwS("alicia","happy","รักเธอ รักเธอ Baby~"),rwS("tabtim","happy","ฮักแล้วบ่เลี้ยงข้าว กะเมือบ้านไปเด้อออ!"),rwS("chaba","happy","…แช่ะ"),
  rwN("คุณยายแถวหน้าลุกขึ้นเซิ้ง ไม้เท้าถูกทิ้งไว้กับพื้น หลวงพ่อบนศาลาเคาะนิ้วตาม แล้วรีบหยุดเมื่อเห็นคุณมอง",{show:[],choice:[
   {t:"เซิ้งไปกับคุณยาย",fx:rwAll(rwB(["tabtim","alicia","chaba"],2),rwRep(.2)),then:[rwN("คลิปคืนนั้นชื่อ \"แช่ะ\" ยอดวิวเกินเพลงจริงของ Sportygal คนทั้งประเทศจำชบาได้จากคำเดียว · ชื่อเสียง +0.2")]},
   {t:"ขออังกอร์ท่อน \"แช่ะ\"",fx:rwB(["chaba","tabtim","alicia"],3),then:[rwS("chaba","flustered","…แช่ะ"),rwN("ทั้งงานเงียบไปหนึ่งวินาที แล้วเฮลั่น หูของชบาแดงไปถึงต้นคอ")]}]})]},
 {id:"rw_h_moms",bg:"camp",c:["baibua","tabtim","chaba","alicia"],s:[
  rwN("หกโมงเช้า มือถือของแชมป์สี่คนดังพร้อมกัน กลุ่มแชตใหม่ชื่อ \"แม่ ๆ นักมวย 🌹\" มีรูปดอกกุหลาบเขียนว่า สวัสดีวันจันทร์"),
  rwS("alicia","surprised","ใครสอนแม่ฉันส่งรูปดอกไม้คะ!"),
  rwS("tabtim","happy","แม่ข้อยเอง! แม่ส่งวันละแปดรูป เน็ตหมดก่อนวันที่ห้าทุกเดือน!"),
  rwS("baibua","flustered","แม่หนูส่งคูปองนวดให้ทุกคนแล้วเจ้า…"),
  rwS("chaba","flustered","…พ่ออยู่ในกลุ่มด้วย"),
  rwN("ใต้รูปดอกไม้ยี่สิบสามรูป มีข้อความเดียวจากพ่อชบา: \"ครับ\""),
  rwN("สี่คนไถขึ้นไปอ่านข้อความเมื่อคืน เสียงหัวเราะค่อย ๆ เบาลง"),
  rwP("แม่ทับทิม","ตอนลูกชก เปิดทีวีดูกันบ่ ข้อยดูบ่ได้จักเทื่อ ข้อยไปนั่งอยู่ในห้องน้ำ","tabtim_mom"),
  rwP("แม่อลิเซีย","ฉันนึกว่าฉันเป็นคนเดียวค่ะ ฉันปิดเสียงแล้วดูแต่คะแนน","alicia_mom"),
  rwP("แม่ใบบัว","งั้นคราวหน้า เปิดสายคุยกันระหว่างชกไหมเจ้า จะได้บ่ต้องนั่งคนเดียว","baibua_mom_soft"),
  rwP("พ่อชบา","ดี","chaba_dad"),
  rwN("ไม่มีใครในห้องพูดอะไรอยู่พักหนึ่ง",{choice:[
   {t:"ชวนทุกบ้านมาดูไฟต์หน้าด้วยกันที่ค่าย",fx:rwAll(rwB(["baibua","tabtim","chaba","alicia"],3),rwMor(3)),then:[rwN("คืนไฟต์นั้น แม่สามคนกับพ่อหนึ่งคนนั่งแถวเดียวกัน จับมือกันแน่นจนข้อขาว ไม่มีใครไปห้องน้ำเลย · กำลังใจ +3")]},
   {t:"\"ส่งรูปดอกไม้กลับไปสิ\"",fx:rwB(["baibua","tabtim","chaba","alicia"],3),then:[rwN("ชบาถ่ายดอกลีลาวดีหน้าค่ายส่งไป พิมพ์ใต้รูปว่า \"คิดถึง\" พ่อชบาอ่านแล้ว ไม่ตอบ อีกสิบนาทีรูปโปรไฟล์พ่อเปลี่ยนเป็นดอกลีลาวดีดอกนั้น")]}]})]},
 /* her own road as a woman who fights: one that hurts a little, one that is just silly */
 {id:"rw_bb_spa",bg:"home_baibua",c:["baibua"],wk:5,s:[
  rwN("แม่ใบบัวโทรมาเสียงเบา หมอนวดที่สปาโดนลูกค้าจับมือไม่ยอมปล่อย เป็นคนที่สองของเดือนนี้"),
  rwN("วันหยุดนั้นใบบัวขับรถกลับบ้าน เรียกหมอนวดทุกคนมายืนเรียงข้างสระบัว ยายคนโตสุดอายุหกสิบเอ็ด"),
  rwS("baibua","happy","หนูจะสอนท่าเดียวเจ้า ง่ายที่สุดในโลก"),
  rwS("baibua","angry","\"ปล่อยเจ้า\""),
  rwN("เสียงนั้นทำให้นกบินขึ้นจากต้นไม้ทั้งต้น หมอนวดทุกคนสะดุ้ง รวมทั้งคุณ"),
  rwS("baibua","flustered","…อันนี้ท่าที่หนึ่งเจ้า ส่วนใหญ่จบที่ท่านี้ ถ้าบ่จบ ค่อยใช้ศอก"),
  rwP("แม่อุ๊ยคำ","แม่เคยยิ้มแล้วขอโทษเขามาสี่สิบปีแล้วลูก พูดแบบนั้นได้แต๊กา"),
  rwN("ใบบัวไม่ได้ตอบทันที เธอมองไปที่แม่ ซึ่งยืนอยู่หลังเคาน์เตอร์"),
  rwP("แม่ใบบัว","…ได้เจ้า ต่อไปนี้ สปาเราอ่อนหวานกับคนที่ให้เกียรติเราเท่านั้น","baibua_mom_soft"),
  rwN("ใบบัวกัดปากแน่น",{choice:[
   {t:"ตะโกน \"ปล่อยเจ้า\" เป็นคนแรก",fx:rwB(["baibua"],4),then:[rwN("ทั้งแถวตะโกนตาม แม่อุ๊ยคำเสียงดังที่สุด แล้วหัวเราะจนต้องนั่งลง"),rwS("baibua","happy","สำเนียงผู้จัดการบ่ได้เรื่องเลยเจ้า …แต่ดังดี")]},
   {t:"ยืนข้างใบบัวเงียบ ๆ",fx:rwB(["baibua"],4),then:[rwS("baibua","sad","ตอนหนูสิบห้า ถ้ามีคนสอนท่านี้ให้หนูก็คงดี… วันนี้หนูเป็นคนนั้นแล้วเนาะเจ้า")]}]})]},
 {id:"rw_bb_nail",bg:"fair_fest",c:["baibua"],wk:9,s:[
  rwN("งานปอยหลวง ใบบัวรับปากป้าข้างบ้านไปฟ้อนเล็บตอนหกโมง แล้วรับปากกรรมการวัดไปโชว์มวยตอนหกโมงครึ่ง"),
  rwN("หกโมงยี่สิบเก้า เธอวิ่งมาหาคุณในชุดซิ่นเต็มยศ เล็บทองยาวหกนิ้วยังติดอยู่ครบสิบนิ้ว"),
  rwS("baibua","flustered","ผู้จัดการ! นวมใส่บ่เข้าเจ้า!"),
  rwN("คุณดึงเล็บออกได้สามอัน อันที่สี่ติดกาวแน่น โฆษกเรียกชื่อเธอแล้ว",{choice:[
   {t:"\"งั้นใช้ศอก\"",fx:rwAll(rwB(["baibua"],3),rwRep(.1)),then:[rwN("ใบบัวขึ้นเวทีทั้งเล็บ ฟ้อนหนึ่งท่อน ฟันศอกใส่เป้าหนึ่งที เป้าขาด คนทั้งวัดเงียบ แล้วช่างซอก็แต่งกลอนสดให้เดี๋ยวนั้น"),rwP("ช่างซอ","สาวงามฟ้อนเล็บอ่อนหวาน ใครมารำคาญ ระวังศอกเน้อ~"),rwN("ชื่อเสียง +0.1")]},
   {t:"สวมนวมทับเล็บไปเลย",fx:rwB(["baibua"],3),then:[rwN("หมัดแรก เล็บทองเจ็ดอันทะลุนวมออกมาเหมือนเม่น เด็ก ๆ กรี๊ดลั่น ขอถ่ายรูปกับ \"นางฟ้ากรงเล็บ\" ยาวไปถึงประตูวัด"),rwS("baibua","flustered","หนูจะบ่รับปากใครวันเดียวกันสองที่อีกแล้วเจ้า…")]}]})]},
 {id:"rw_tt_girl",bg:"home_tabtim",c:["tabtim"],wk:5,s:[
  rwN("เด็กหญิงสิบสองขวบชื่อน้องแก้ว นั่งรถเมล์จากพิมายมาหาทับทิมคนเดียว นวมอยู่ในถุงก๊อบแก๊บ",{bg:"camp_day"}),
  rwP("น้องแก้ว","พี่แมวส้ม… แม่บอกให้หนูเลิกชก แม่ว่าแขนใหญ่ เดี๋ยวไม่มีใครเอา"),
  rwN("ทับทิมไม่หัวเราะ คุณเพิ่งเคยเห็นเธอไม่หัวเราะเป็นครั้งที่สอง"),
  rwS("tabtim","happy","ไป! พี่ไปส่งบ้าน ข้อยอยากกินข้าวบ้านเอ็งพอดี"),
  rwN("ลานหน้าบ้านที่พิมาย แม่น้องแก้วยืนกอดอก แขนของแม่ก็ใหญ่ จากการแบกข้าวมาทั้งชีวิต"),
  rwS("tabtim","happy","แม่ ข้อยแขนใหญ่กว่าลูกแม่อีก เบิ่งแหน่"),
  rwS("tabtim","sad","แขนนี้ส่งน้องชายเรียนกฎหมาย แขนนี้ซื้อหลังคาบ้านใหม่ให้แม่ข้อย …ข้อยบ่ได้นั่งรอให้ใครมาเอาเด้อ ข้อยเลือกเอง"),
  rwN("แม่น้องแก้วมองแขนตัวเอง แล้วมองลูก"),
  rwP("แม่น้องแก้ว","แม่ก็แค่กลัวมันเจ็บ… ไม่รู้จะพูดยังไง เลยพูดแบบนั้น"),
  rwN("ทับทิมหันมาหาคุณ เหมือนรอให้ช่วยพูดต่อ",{choice:[
   {t:"\"ค่ายมีหมอ มีครู มีกฎเรื่องพักทุกข้อ มาดูกับตาได้\"",fx:rwAll(rwB(["tabtim"],4),rwRep(.1)),then:[rwN("อาทิตย์ต่อมา แม่น้องแก้วมานั่งข้างเวทีจริง ๆ พกข้าวเหนียวมาด้วย เผื่อทุกคน · ชื่อเสียง +0.1")]},
   {t:"\"แม่ลองจับเป้าให้ลูกดูไหม\"",fx:rwB(["tabtim"],4),then:[rwN("แม่น้องแก้วถือเป้า ลูกเตะเปรี้ยง แม่ถอยไปหนึ่งก้าว ตาโต"),rwP("แม่น้องแก้ว","…อีกทีลูก เมื่อกี้แม่ไม่ทันตั้งตัว")]}]}),
  rwN("ขากลับ ทับทิมเงียบอยู่สามป้ายรถเมล์"),
  rwS("tabtim","flustered","ประโยคนั้น… แม่ข้อยก็เคยพูดเด้อพี่ ข้อยเพิ่งได้ตอบมื้อนี้แหละ")]},
 {id:"rw_tt_truck",bg:"camp",c:["tabtim"],wk:9,s:[
  rwN("ตีห้า รถแห่คันใหญ่จอดหน้าค่าย ลำโพงสิบสองตัวเปิดพร้อมกัน"),
  rwP("รถแห่","ฮัลโหลเทส ฮัลโหล… ฝากถึงนางสาวทับทิม แมวส้มของแม่ กินข้าวแล้วบ่ลูก ใส่เสื้อหนา ๆ แหน่ เมื่อคืนแม่ฝันบ่ดี"),
  rwN("ไฟทั้งหมู่บ้านเปิดขึ้นทีละหลัง หมาหอนรับเป็นทอด ๆ"),
  rwS("tabtim","flustered","แม่!! แม่โทรมากะได้!!"),
  rwP("รถแห่","โทรแล้วลูกบ่รับ แม่เลยจ้างอ้ายเบิ้มมา เหมาสามเพลง เหลืออีกสอง… เอ้า ม่วน!"),
  rwN("เพลงที่สองดังขึ้น ป้าแดงเดินออกมาในชุดนอน เริ่มเซิ้งโดยไม่ถามอะไรสักคำ",{choice:[
   {t:"ปล่อยให้ครบสามเพลง",fx:rwAll(rwB(["tabtim"],3),rwMor(4)),then:[rwN("เช้านั้นไม่มีใครต้องวิ่ง ทั้งค่ายเหงื่อท่วมก่อนหกโมง ครูแดงบันทึกว่า \"คาร์ดิโอ\" · กำลังใจ +4")]},
   {t:"ขอไมค์ตอบแม่ผ่านลำโพง",fx:rwB(["tabtim"],4),then:[rwN("คุณยื่นไมค์ให้ทับทิม เสียงเธอดังไปสามหมู่บ้าน"),rwS("tabtim","happy","กินแล้วแม่! สบายดี! คิดฮอดแม่คือกัน!"),rwN("อ้ายเบิ้มอัดเสียงส่งกลับไปให้แม่ แม่เปิดฟังทุกเช้าแทนเพลง")]}]})]},
 {id:"rw_cb_nora",bg:"pier_south",c:["chaba"],wk:5,s:[
  rwN("ชบาพาคุณกลับใต้หนึ่งวัน ไม่บอกว่าไปไหน จนถึงโรงโนราไม้เก่าริมคลอง"),
  rwP("ครูโนราเพ็ญ","มาแล้วเหรอ หลานยายเอียด …ยืนเหมือนยายไม่มีผิด"),
  rwN("ชบาชะงัก เธอยืนอยู่เฉย ๆ เข่างอเล็กน้อย หลังแอ่น มือตั้ง ท่ายืนเดียวกับที่ใช้บนเวทีมวย"),
  rwP("ครูโนราเพ็ญ","ยายหนูรำโนรา สมัยนั้นเขาว่าผู้หญิงเป็นนายโรงไม่ได้ ยายก็รำเป็นนายโรงมันทั้งแบบนั้นแหละ คนมาดูแน่นกว่าโรงผู้ชายอีก"),
  rwS("chaba","surprised","…ม่ายมีใครบอก"),
  rwP("ครูโนราเพ็ญ","พ่อเอ็งบอกว่าเอ็งพูดไม่เก่ง ยายเอียดก็พูดไม่เก่ง เขารำเอา"),
  rwN("ครูวางเล็บโนรากับปีกหางลูกปัดเก่าไว้บนตัก ชบาแตะลูกปัดทีละเม็ด"),
  rwS("chaba","sad","…ชบานึกว่าตัวเองแปลกอยู่คนเดียว"),
  rwN("กลองกับโหม่งเริ่มดัง",{choice:[
   {t:"พยักหน้าให้เธอลุกขึ้นไป",fx:rwB(["chaba"],5),then:[rwN("ชบารำอยู่สามนาที ไม่สวยเหมือนครู แต่ไม่มีใครในโรงละสายตา นั่นเป็นครั้งแรกที่คุณเห็นเธอขยับตัวโดยไม่ได้สู้กับใคร"),rwS("chaba","happy","…เมื่อกี้ พูดไปหลายคำเลย เห็นไหม")]},
   {t:"ถามครูว่ายายเอียดเป็นคนยังไง",fx:rwB(["chaba"],4),then:[rwP("ครูโนราเพ็ญ","ขี้อาย ดื้อ แล้วก็กอดแมวทุกตัวที่เดินผ่าน"),rwN("แมวที่ชบาอุ้มอยู่ตั้งแต่เข้าประตูมา ร้องเหมียวหนึ่งครั้ง"),rwS("chaba","flustered","…ม่ายใช่หลักฐาน")]}]}),
  rwN("เล็บโนราข้างหนึ่งกลับมาที่ค่ายด้วย ชบาแขวนไว้ข้างนวม")]},
 {id:"rw_cb_fish",bg:"market_morning",c:["chaba"],wk:9,s:[
  rwN("แม่ค้าปลาในตลาดท้องเสียกะทันหัน ฝากแผงไว้กับชบาครึ่งชั่วโมง คุณเดินผ่านมาเห็นพอดี"),
  rwN("ชบายืนหลังแผง มือถือมีดแล่ปลา จ้องลูกค้าที่เดินผ่านทีละคน"),
  rwS("chaba","happy","…ปลา"),
  rwN("คุณลุงคนหนึ่งหยุดเดิน ค่อย ๆ ยกมือขึ้นสองข้าง"),
  rwP("คุณลุง","ผ-ผมซื้อก็ได้ครับ"),
  rwS("chaba","happy","…สด"),
  rwP("คุณลุง","สองกิโลเลยครับ!"),
  rwN("ยี่สิบนาทีต่อมา ปลาหมดแผง มีคนต่อแถวถามว่าแผง \"พี่สาวโหด\" เปิดกี่โมง ชบาหันมามองคุณ งงมาก",{choice:[
   {t:"สอนให้เธอยิ้มตอนขาย",fx:rwB(["chaba"],3),then:[rwN("ชบาลองยิ้ม ลูกค้าถอยหลังพร้อมกันหนึ่งก้าว แล้วซื้อเพิ่มอีกคนละกิโล")]},
   {t:"\"แบบนี้แหละดีแล้ว\"",fx:rwB(["chaba"],4),then:[rwS("chaba","flustered","…ขายได้สี่สิบตัว พูดไปเก้าคำ"),rwN("แม่ค้ากลับมาเห็นแผงว่าง น้ำตาคลอ ให้ปลาหมึกแห้งชบามาหนึ่งถุง กับตำแหน่งงานประจำ")]}]})]},
 {id:"rw_al_real",bg:"local",c:["alicia"],wk:5,s:[
  rwN("ใต้คลิปไฟต์ล่าสุดของอลิเซีย คอมเมนต์ที่คนกดชอบมากที่สุดเขียนว่า \"นักร้องพูดอังกฤษคำไทยคำ จะรู้จักมวยไทยแท้ ๆ ได้ยังไง\""),
  rwS("alicia","happy","ฉันไม่โกรธนะคะ ฉันแค่… อ่านไปหกรอบ"),
  rwN("วันต่อมา ครูมวยอาวุโสที่ลพบุรีเชิญเธอไปรำไหว้ครูเปิดงาน คนในงานยกมือถือขึ้นรอถ่ายตอนเธอรำผิด"),
  rwN("อลิเซียถอดต่างหู รวบผม ส่งมือถือให้คุณ แล้วเดินขึ้นเวทีเท้าเปล่า"),
  rwN("เธอไม่ได้รำท่าที่คนชอบในคลิป เธอรำแม่ไม้เก่าของลพบุรี ช้ามาก ท่าที่หัดตอนสิบห้า ก่อนมีใครรู้จักชื่อเธอ"),
  rwN("มือถือค่อย ๆ ลดลงทีละเครื่อง"),
  rwP("ครูมวยอาวุโส","ท่านี้ข้านึกว่าตายไปกับครูของข้าแล้ว… ใครสอนหนู"),
  rwS("alicia","sad","ครูคนแรกของฉันค่ะ ท่านบอกว่าหน้าสวยไม่ช่วยตอนโดนต่อย …ฉันเลยรำท่านี้ทุกเช้า กลัวลืม"),
  rwN("ครูอาวุโสถอดมงคลของตัวเอง ยื่นให้เธอสองมือ",{choice:[
   {t:"ช่วยเธอถือไว้ตอนมือสั่น",fx:rwB(["alicia"],5),then:[rwS("alicia","sad","I'm okay. …ไม่ค่ะ ไม่โอเคเลย แต่ดีมากค่ะ")]},
   {t:"ถ่ายรูปเก็บไว้ แต่ไม่โพสต์",fx:rwB(["alicia"],5),then:[rwS("alicia","happy","ขอบคุณที่ไม่โพสต์ค่ะ …ของจริงไม่ต้องมีคนกดไลก์ก็ได้เนอะ")]}]}),
  rwN("คืนนั้นเธอตอบคอมเมนต์เดิมสั้น ๆ ว่า \"มาดูที่เวทีได้ค่ะ เราเปิดให้ทุกคน\" คนกดชอบมากกว่าต้นเรื่องสามเท่า")]},
 {id:"rw_al_moo",bg:"night",c:["alicia"],wk:9,s:[
  rwN("อลิเซียขอไปกินหมูกระทะแบบคนธรรมดา ใส่หมวก แว่นดำ หน้ากาก ผ้าคลุม นั่งอยู่หน้าเตาร้อน ๆ"),
  rwS("alicia","happy","แบบนี้ไม่มีใครจำได้แน่นอนค่ะ"),
  rwN("ทั้งร้านมองมา เพราะเป็นคนเดียวที่ใส่แว่นดำตอนสามทุ่ม"),
  rwP("ป้าโต๊ะข้าง ๆ","หนู หน้าเหมือนอลิเซียเลยนะ"),
  rwS("alicia","flustered","ม-ไม่ใช่ค่ะ! ใคร ๆ ก็ทัก ฉันชื่อ… สมหญิงค่ะ"),
  rwN("ควันโขมงใส่แว่นจนมองไม่เห็น เธอคีบถ่านขึ้นมาจะจิ้มน้ำจิ้ม",{choice:[
   {t:"คว้าตะเกียบไว้ทัน",fx:rwB(["alicia"],3),then:[rwS("alicia","surprised","Oh! …นี่ไม่ใช่ตับเหรอคะ"),rwN("เธอถอดทุกอย่างออก หน้าแดงเพราะร้อน เหงื่อซึม แล้วกินไปเจ็ดจาน ป้าโต๊ะข้าง ๆ แอบยื่นกระดาษให้เซ็น เธอเซ็นว่า \"สมหญิง\"")]},
   {t:"\"สมหญิง ตับอยู่ทางขวา\"",fx:rwB(["alicia"],4),then:[rwN("อลิเซียหัวเราะจนแว่นตกลงในน้ำซุป ทั้งร้านจำได้พร้อมกัน แต่ไม่มีใครยกมือถือ เจ้าของร้านแค่ยกหมูมาเพิ่มหนึ่งจาน"),rwP("เจ้าของร้าน","ให้คุณสมหญิงครับ กินให้อิ่ม พรุ่งนี้มีชก"),rwS("alicia","happy","…ฉันรักประเทศนี้ค่ะ")]}]}),
  rwN("ตั้งแต่นั้นมา ในมือถือของคุณ ชื่อเธอคือ \"สมหญิง 🥓\"")]}];
for(const e of RW_EV){const x={id:e.id,look:"casual",bg:e.bg,pri:26,
  when:G=>rwIn(G,...e.c)&&(e.g||[]).every(id=>rwH(G,id))&&e.c.every(c=>rwWk(G,c)>=(e.wk||2))&&(!e.wk||(G.F[e.c[0]].bond||0)>=(e.wk>=9?45:35))&&rgdGap(G),steps:[rwMk,...e.s]};
  if(!EVENTS.some(y=>y.id===x.id))EVENTS.push(x);}

/* ---------- 3) seven more chats each ---------- */
const RW_CHATS={
 baibua:[
  ["rwb_nick",["คนส่งของเรียกหนูว่า 'น้องใบบวบ' มาสองอาทิตย์แล้วเจ้า",["ทำไมไม่บอกเขา",1,"หนูจะบอกตั้งแต่วันแรก แต่เขายิ้มดีใจมากเจ้า"],["ใบบวบก็น่ารักนะ",2,"…ผู้จัดการห้ามเรียกตามเน้อ!"],["ก็ใกล้เคียง",0,"บ่ใกล้เลยเจ้า บวบมันอยู่ในแกง"]],["วันนี้หนูรวบรวมใจบอกไปแล้วเจ้า เขาบอกว่า 'ครับน้องใบบวบ'",["พรุ่งนี้ฉันไปรับของเอง",2,"ห้ามดุเขาเน้อ …ดุนิดเดียวก็ได้เจ้า"],["ยอมแพ้เถอะ",1,"หนูเซ็นรับของว่าใบบวบไปแล้วเจ้า ฮือ"],["ส่งพัสดุชื่อ 'ใบบัว' ไปให้เขาดูสิ", 1, "ลองแล้วเจ้า เขาบอกว่าพิมพ์ผิด แล้วแก้ให้เสร็จเลย"]]],
  ["rwb_heels",["มีงานเลี้ยงสปา แม่ให้หนูใส่ส้นสูงเจ้า เดินไปสามก้าว หนูตั้งการ์ดเอง",["ตั้งการ์ดทำไม",1,"มันจะล้มเจ้า ร่างกายมันนึกว่าโดนเตะตัดขา"],["ใส่รองเท้าผ้าใบไปสิ",2,"…ใส่ได้ก๋าเจ้า หนูไม่เคยคิดเลย"],["สวยดีออก",1,"สวยแต่เจ็บกว่าโดนเตะอีกเจ้า"]],["หนูถอดถือไว้ในมือแล้ว เดินเท้าเปล่าข้างสระบัว สบายขนาด",["แม่ว่าไหม",1,"แม่มอง แล้วแม่ก็ถอดของแม่ตามเจ้า"],["แบบนั้นแหละใบบัวตัวจริง",2,"…เจ้า เย็นเท้าดี"],["ระวังเหยียบกรวด", 0, "เหยียบไปแล้วเจ้า โอ๊ย"]]],
  ["rwb_first",["ผู้จัดการรู้บ่ ไฟต์แรกของหนู คู่ชกบ่มาเจ้า",["แล้วทำยังไง",1,"กรรมการชูมือหนูเจ้า หนูร้องไห้ พ่อปลอบอยู่นาน"],["ชนะบายก็ชนะนะ",0,"หนูซ้อมมาสามเดือนเจ้า ได้ชกแค่อากาศ"],["คงผิดหวังแย่",2,"…เจ้า สมัยนั้นหาผู้หญิงชกด้วยยาก ทั้งจังหวัดมีหนูกับเขาสองคน"]],["เดี๋ยวนี้มีเด็กผู้หญิงมาสมัครที่ค่ายพ่อเจ็ดคนแล้วเจ้า หนูเอาตั๋วใบนั้นใส่กรอบไว้ให้เขาดู",["พวกเขามีคู่ชกแล้ว",2,"เจ้า บ่มีใครต้องชกอากาศแล้วเน้อ"],["เล่าให้ฟังด้วยว่าเธอร้องไห้",1,"บ่เล่าเจ้า! หนูเป็นครูบัวแล้วเน้อ"],["แล้วคู่ชกที่ไม่มาคนนั้นล่ะ", 1, "เพิ่งรู้ปีนี้เองเจ้า เขาก็ร้องไห้อยู่ที่บ้านเหมือนกัน พ่อเขาไม่ให้มา"]]],
  ["rwb_horse",["ผู้จัดการ ทับทิมรู้เรื่องที่หนูกลัวม้าแล้วเจ้า วันนี้เขาใส่หัวม้ายางมาซ้อม",["แล้วเธอทำยังไง",1,"หนูศอกไปทีหนึ่งเจ้า บ่ได้ตั้งใจ"],["เดี๋ยวฉันไปยึดหัวม้า",2,"ขอบคุณเจ้า …มันอยู่ในตู้เย็น บ่รู้ทำไม"],["ฮ่า ๆ",0,"บ่ตลกเน้อ!"]],["ตอนนี้หัวม้าเบี้ยวไปข้างหนึ่งแล้ว ทับทิมเอามาขอโทษ พร้อมข้าวเหนียว",["หายโกรธหรือยัง",1,"หายตั้งแต่ข้าวเหนียวแล้วเจ้า"],["หัวม้าเบี้ยวน่ากลัวกว่าเดิมไหม",2,"…กว่าเดิมสามเท่าเจ้า มันมองหนู"],["ให้ใบบัวเลี้ยงม้าจริงสักตัวไหม", 0, "…หนูจะบ่คุยกับผู้จัดการสองวันเจ้า"]]],
  ["rwb_scar",["ลูกค้าสปาทักรอยแผลที่คิ้วหนูเจ้า บอกว่าเสียดาย หน้าสวย ๆ",["เธอตอบว่าอะไร",1,"หนูบอกว่า 'บ่เสียดายเจ้า ไฟต์นั้นหนูชนะ'"],["ฉันชอบรอยนั้นนะ",2,"…ผู้จัดการพูดแบบนี้ หนูต้องไปล้างหน้าแล้วเจ้า ร้อน"],["ทาครีมสิ",0,"…เจ้า"]],["แล้วลูกค้าก็เงียบไป ก่อนกลับเขาถามว่า ค่ายหนูรับคนอายุสี่สิบไหม",["รับสิ",2,"หนูก็ตอบไปแบบนั้นเจ้า! เขามาแล้ว เตะแรงมาก น่ากลัวว่าโกรธใครมา"],["สปาเธอจะเหลือลูกค้าไหม",1,"เหลือเจ้า ซ้อมเสร็จก็มานวดต่อ แม่ดีใจขนาด"],["เขาไปเตะใครมาหรือเปล่า", 1, "หนูบ่กล้าถามเจ้า แต่กระสอบกลัวไปแล้ว"]]],
  ["rwb_lie",["ผู้จัดการ หนูโกหกครั้งแรกในชีวิตเจ้า",["เรื่องอะไร",1,"ฟ้าถามว่ากางเกงใหม่สวยไหม หนูบอกว่าสวย"],["ไม่น่าเชื่อ",1,"หนูก็บ่เชื่อเจ้า ปากมันไปแล้ว"],["เรื่องใหญ่ไหม",0,"ใหญ่เจ้า กางเกงสีเขียวสะท้อนแสง"]],["ตอนนี้ฟ้าซื้อมาให้หนูตัวหนึ่ง เหมือนกันเลยเจ้า",["ต้องใส่แล้วล่ะ",2,"หนูใส่อยู่เจ้า …รถจอดให้หนูข้ามถนนทุกคัน"],["นี่แหละผลของการโกหก",1,"เจ้า หนูจะบ่โกหกอีกแล้วตลอดชีวิต"],["ฉันอยากเห็นรูป", 1, "บ่ได้เจ้า! …ส่งให้แล้วเจ้า ห้ามซูม"]]],
  ["rwb_rest",["วันนี้หนูบ่ได้ยิ้มเลยทั้งวันเจ้า ลองดู",["เป็นยังไง",1,"สบายแก้มเจ้า"],["มีคนทักไหม",1,"ครูแดงถามว่าหนูปวดฟันก่ เจ้า"],["ฉันสังเกตเห็นนะ",2,"…เห็นด้วยเหรอเจ้า"]],["แล้วพอผู้จัดการเดินผ่าน หนูก็ยิ้มเองเจ้า บ่ได้ตั้งใจ นับว่าล้มเหลวก่",["ไม่ล้มเหลวเลย",2,"งั้นหนูจะเก็บไว้ใช้กับคนที่อยากยิ้มให้เน้อ"],["เริ่มนับใหม่พรุ่งนี้",1,"เจ้า …แต่อย่าเดินผ่านเน้อ"],["ยิ้มตลอดก็ดีนะ", 0, "…เจ้า แต่แก้มขอวันหยุดบ้างเน้อ"]]]],
 tabtim:[
  ["rwt_lotto",["พี่! ข้อยฝันเห็นพี่ใส่ชุดไก่! แม่ข้อยว่ามันต้องเป็นเลขแน่นอน",["เลขอะไร",1,"แม่ว่าสองตัว ยายว่าเจ็ด พ่อว่าไปนอน"],["ทำไมต้องชุดไก่",1,"ข้อยกะถามตัวเองอยู่ พี่ขันนำเด้อ เสียงดีคัก"],["เลิกคิดเรื่องหวยไปซ้อม",1,"โอ๊ย พูดคือพ่อเลย"]],["สรุปบ่มีใครถูกจักคน แต่แม่เอาเงินที่จะซื้อไปซื้อไก่ย่างแทน อิ่มกันทั้งบ้าน",["งั้นก็ถูกแล้วนี่",2,"แม่น! ถูกปากเด้อ ฮ่า ๆ ๆ"],["ฝันถึงฉันบ่อยไหม",2,"…ถามหยังจั่งซั่นพี่ ข้อยสิไปวิ่งแล้ว!"],["เหลือไก่ให้ฉันไหม", 1, "เหลือกระดูกเด้อ ฮ่า ๆ …ล้อเล่น น่องหนึ่งอยู่ในตู้"]]],
  ["rwt_brother",["น้องชายข้อยได้ฝึกงานสำนักทนายแล้วเด้อพี่!!",["เก่งมาก เธอก็เก่งที่ส่งน้อง",2,"…พี่เว้าแบบนี้ ข้อยสิไห้แล้ว"],["ยินดีด้วย",1,"ขอบคุณเด้อ! ทั้งหมู่บ้านจุดประทัด หมาหนีหมด"],["เลี้ยงข้าวสิ",0,"ฮ่า ๆ มา ๆ มาม่าถ้วยหนึ่ง"]],["มันโทรมาบอกว่าถ้าได้เป็นทนาย คดีแรกจะทำเรื่องสัญญานักมวยเด็ก บ่เอาเงิน มันว่ามันโตมาจากกำปั้นข้อย",["กำปั้นเธอไปไกลกว่าเวทีแล้ว",2,"…ข้อยเตะเป็นหลักเด้อ แต่ซึ้งอยู่"],["น้องเป็นคนดีนะ",1,"แม่น มันได้ความหล่อจากข้อยไป"],["ค่ายจ้างน้องเป็นทนายได้ไหม", 1, "ได้! แต่มันคิดค่าตัวเป็นส้มตำข้อยเด้อ"]]],
  ["rwt_diet",["พี่ ข้อยต้องลดสองโลก่อนชั่งน้ำหนัก แต่ป้าแดงทอดไก่อยู่ใต้หน้าต่างข้อย",["ปิดหน้าต่าง",1,"ปิดแล้ว กลิ่นมันมาทางรูปลั๊ก"],["ฉันไปขอป้าแดงให้ย้ายเตา",2,"พี่คือฮีโร่ข้อย!"],["กินไปเถอะ",0,"อย่ามาทดสอบจิตใจข้อยเด้อ!"]],["ชั่งแล้วผ่าน! เกินมาแค่ขีดเดียว ข้อยเป่าลมออกแล้วมันลงพอดี",["แบบนั้นได้ด้วยเหรอ",1,"ได้ กรรมการยังปรบมือ"],["คราวหน้าวางแผนลดก่อนสามอาทิตย์นะ",2,"…เด้อพี่ ข้อยฮู้ว่าลดฮีบ ๆ มันบ่ดี เด็กที่ค่ายข้อยเคยเป็นลมมาแล้ว"],["ตอนนี้กินได้แล้วสิ", 1, "กินอยู่! ป้าแดงย้ายเตากลับมาแล้ว!"]]],
  ["rwt_loud",["ผู้ใหญ่บ้านมาเตือนว่าข้อยหัวเราะดังเกินเขตหมู่บ้าน",["จริงเหรอ",1,"จริง! เขามีแผนที่มาด้วย วงกลมเลยไปถึงโรงสี"],["ฉันชอบเสียงหัวเราะเธอนะ",2,"…อย่ามาเว้าหวานตอนข้อยถูกเตือนดิ"],["เบาหน่อยก็ดี",0,"ข้อยพยายามแล้ว มันออกทางจมูกแทน"]],["ตอนนี้คนฝั่งโรงสีโทรมาถามว่าเมื่อวานทำไมเงียบ เขาใช้เสียงข้อยเป็นนาฬิกาเลิกงาน",["หัวเราะต่อไปเถอะ",2,"ฮ่า ๆ ๆ ๆ ๆ! …ห้าโมงแล้วเด้อทุกคน!"],["คิดค่าจ้างโรงสีสิ",1,"พี่นี่หัวการค้าแท้!"],["ลองหัวเราะเป็นทำนองดูสิ", 1, "ฮ่า ฮ้า ฮ่า ฮ้า~ …ผู้ใหญ่บ้านโทรมาอีกแล้วเด้อ"]]],
  ["rwt_nil",["พี่นิลส่งข้อความมา เขียนว่า 'กินข้าวยัง'",["แล้วแปลกตรงไหน",1,"พี่! พี่นิลบ่เคยถามข้อยเรื่องกินข้าวมาสิบหกปี!"],["ตอบไปหรือยัง",1,"ข้อยจ้องอยู่ชั่วโมงแล้ว กลัวส่งผิดคน"],["ดีแล้วนี่",2,"…แม่น มันดีจนข้อยย่าน"]],["ข้อยตอบว่า 'กินแล้ว อ้ายล่ะ' เขาส่งรูปข้าวผัดมา ไข่ดาวไหม้",["ชวนมากินที่ค่ายสิ",2,"…เขาตอบว่า 'ว่าง ๆ' พี่ฮู้บ่ สำหรับพี่นิล มันแปลว่ามาแน่"],["ไข่ไหม้เหมือนกันทั้งบ้านเลย",1,"ฮ่า ๆ สายเลือดเด้อ!"],["ถามเขาตรง ๆ ว่าคิดถึงเหรอ", 1, "พี่! เดี๋ยวเขาปิดเครื่องหนี!"]]],
  ["rwt_ribbon",["เด็กในหมู่บ้านผูกผ้าสีส้มที่แขนไปโรงเรียนกันทั้งห้อง ครูถามว่าประท้วงหยัง",["ประท้วงอะไร",1,"บ่ได้ประท้วง! เขาว่าเป็นประเจียดแมวส้ม!"],["เธอเป็นไอดอลแล้วนะ",2,"…ข้อยเคยผูกผ้าพ่อแบบนั้นคือกัน แอบเอามาจากราวตากผ้า"],["ครูว่าไหม",1,"ครูขอผืนหนึ่ง"]],["มีเด็กชายผูกด้วยสามคน เขาบอกว่าอยากเตะเก่งแบบผู้หญิง",["ประโยคนี้ดีมาก",2,"แม่นบ่! ตอนข้อยเด็ก เขาด่ากันว่า 'เตะคือผู้หญิง' เดี๋ยวนี้มันเป็นคำชมแล้วเด้อพี่"],["สอนให้หมดเลย",1,"จัดไป! วันเสาร์ข้อยรับเจ็ดคน มาสี่สิบ"],["แล้วค่าสอนล่ะ", 1, "คิดเป็นเสียงหัวเราะเด้อ คนละสามที"]]],
  ["rwt_quiet",["พี่ มื้อนี้ข้อยบ่มีมุก",["ไม่ต้องมีก็ได้",2,"…แม่นบ่ พี่บ่เบื่อติ"],["เป็นอะไรหรือเปล่า",2,"บ่เป็นหยัง แค่เมื่อย ปกติข้อยจะปั้นมุกมาก่อน"],["ลองคิดดูอีกที",0,"โอเค มีไก่ตัวหนึ่ง… บ่ บ่มีอีหลี"]],["แค่อยากทักเฉย ๆ เด้อ นั่งดูไฟเวทีอยู่คนเดียว มันกะม่วนดี",["เดี๋ยวลงไปนั่งด้วย",2,"มา ๆ เอาน้ำมาแหน่ …บ่ต้องเว้าหยังเด้อ"],["พักเยอะ ๆ นะ",1,"เด้อพี่ ฝันดี ถ้าฝันเห็นไก่ บอกข้อยนำ"],["งั้นราตรีสวัสดิ์", 0, "เด้อพี่ …ข้อยนั่งต่ออีกหน่อย"]]]],
 chaba:[
  ["rwc_word",["…มะลิให้ชบาฝึกพูดวันละสิบประโยค",["วันนี้ถึงไหนแล้ว",1,"…นี่ประโยคที่สอง"],["นับประโยคนี้ด้วยไหม",2,"…สาม ขอบใจ"],["ไม่ต้องฝืนก็ได้",1,"…ม่ายฝืน อยากลอง สี่"]],["…หมาหน้าปากซอยชื่ออะไร ห้า …ทำไมฟ้าเสียงดัง หก …วันนี้ผู้จัดการกินข้าวยัง เจ็ด",["กินแล้ว เธอล่ะ",2,"…กินแล้ว แปด …ดีใจที่ถาม เก้า"],["เหลืออีกสามนะ",1,"…ฝันดี แปด ฝันดี เก้า ฝันดี สิบ"],["หมาหน้าปากซอยชื่อข้าวตู", 1, "…ข้าวตู แปด ชื่อดี เก้า …ขอบใจ สิบ"]]],
  ["rwc_cat",["…แมวข้างค่ายคลอดในรองเท้าชบา",["กี่ตัว",1,"…สี่ข้างซ้าย หนึ่งข้างขวา"],["แล้วใส่อะไรซ้อม",2,"…รองเท้าฟ้า เขายังม่ายรู้"],["ย้ายออกสิ",0,"…ม่าย เขาหลับ"]],["…ตั้งชื่อแล้ว เหนือ อีสาน กลาง ใต้ ตัวข้างขวาชื่อผู้จัดการ",["ทำไมตัวนั้นถึงชื่อฉัน",2,"…นอนแยก แต่ทุกตัวไปนอนทับ"],["ดูแลดี ๆ นะ",1,"…ดูอยู่ ตั้งแต่ตีสี่"],["แล้วเหนือกับใต้ตีกันไหม", 1, "…ตี ใต้ชนะ เงียบ ๆ"]]],
  ["rwc_boat",["…ตอนเด็ก ชาวประมงบางคนม่ายให้ผู้หญิงเหยียบหัวเรือ",["เหมือนเชือกเวทีเลย",2,"…อือ เหมือน"],["แล้วเธอทำยังไง",1,"…เหยียบ ตอนตีสี่ ม่ายมีใครเห็น"],["ความเชื่อเขาน่ะ",0,"…อือ"]],["…พ่อเห็น พ่อม่ายว่า พ่อผูกผ้าสีหัวเรือให้ใหม่ แล้วบอกว่า 'ยืนให้มั่น'",["พ่อเธอเท่มาก",2,"…เท่ แต่พูดน้อยกว่าชบาอีก"],["ยืนมั่นมาจนถึงวันนี้เลย",2,"…บนเวทีก็ใช้ท่านั้น"],["ตอนนี้เขายอมหรือยัง", 1, "…ยอมแล้ว เรียกให้ไปเหยียบเรือใหม่ทุกลำ บอกว่าโชคดี"]]],
  ["rwc_gift",["…วันเกิดฟ้า ชบาให้คีม",["คีมเหรอ",1,"…คีมดี สแตนเลส"],["ฟ้าว่ายังไง",1,"…กรี๊ด ม่ายรู้ว่าดีใจหรือตกใจ"],["ลองให้อะไรหวาน ๆ ดูไหม",1,"…คีมสีชมพู"]],["…วันนี้ฟ้าเอาคีมไปอวดทุกคน บอกว่า 'ของคนอื่นไม่มี'",["เธอเข้าใจฟ้าดีนะ",2,"…เขาทำล็อกเกอร์พังทุกอาทิตย์ เลยคิดว่าใช้"],["วันเกิดฉันจะได้อะไร",2,"…เตรียมแล้ว ม่ายบอก …ม่ายใช่คีม"],["ฟ้าใช้คีมทำอะไร", 1, "…หนีบขนม บอกว่าเท่"]]],
  ["rwc_song",["…คาราโอเกะ ได้สี่สิบเอ็ดคะแนน",["ดีขึ้นสามคะแนน!",2,"…จำได้ด้วย"],["ร้องเพลงอะไร",1,"…เพลงช้าง เครื่องม่ายมีเพลงอื่นที่รู้จัก ทุกคนเลยต้องทำท่าด้วย"],["เครื่องมันโหด",1,"…อือ ทับทิมได้ร้อย ม่ายยุติธรรม"]],["…มีคนโต๊ะอื่นทำงวงด้วย ทั้งร้านเลย",["เธอทำให้ทั้งร้านเป็นช้างเลยนะ",2,"…เจ้าของร้านให้กล้วยทอด"],["คราวหน้าฉันช่วยเลือกเพลง",2,"…เอาเพลงสั้น ๆ คำน้อย ๆ"],["ฉันอยากไปด้วย", 2, "…ไปสิ ผู้จัดการเป็นงวง"]]],
  ["rwc_hug",["…ผู้จัดการ คำถาม กอดคนต้องกี่วินาที",["ไม่มีกำหนดหรอก",2,"…ม่ายมีกำหนด ยาก"],["สามวินาที",1,"…สั้นไป"],["ถามทำไม",1,"…มะลิแพ้ อยากกอด แต่กลัวผิดเวลา"]],["…กอดแล้ว มะลิร้องไห้หนักกว่าเดิม ชบาทำผิดไหม",["ไม่ผิด แปลว่าเธอทำถูก",2,"…แปลก แต่จำไว้"],["เขาคงรอกอดนั้นอยู่",2,"…สิบเก้าวินาที นับไว้"],["ลองถามมะลิดูไหม", 1, "…ถามแล้ว มะลิบอกว่า 'อีกรอบ'"]]],
  ["rwc_sea",["…คืนนี้ฝนตก แต่หลับได้ ตื่นมาบอกเฉย ๆ",["ดีใจด้วยนะ",2,"…อือ ดีใจ"],["ตื่นมาเพื่อบอกเหรอ",2,"…หลับอยู่ แล้วคิดว่าผู้จัดการน่าจะอยากรู้"],["กลับไปนอนเถอะ",1,"…อือ"]],["…แค่นั้น นอนต่อแล้ว",["ฝันดี",1,"…zzz"],["คราวหน้าก็บอกอีกนะ",2,"…ทุกฝน"],["พรุ่งนี้เจอกันนะ", 1, "…อือ เจอกัน"]]]],
 alicia:[
  ["rwa_thai",["มีคนถามฉันว่า 'ขี้เกียจ' ภาษาอังกฤษคืออะไร ฉันตอบว่า 'วันอาทิตย์' ค่ะ",["ถูกแล้ว",2,"ใช่ไหมคะ! มินนี่ให้ศูนย์"],["Lazy ไง",0,"ฉันรู้ค่ะ! แค่ตอนนั้นมันวันอาทิตย์"],["เธอเหนื่อยหรือเปล่า",2,"…นิดหนึ่งค่ะ แต่เป็นเหนื่อยแบบดี"]],["แล้วคำว่า 'เกรงใจ' ล่ะคะ ฉันแปลให้แฟนคลับต่างชาติไม่ได้สักที",["มันคือห่วงเขาก่อนตัวเอง",2,"…งั้นคนทั้งค่ายนี้คือคำแปลค่ะ"],["ไม่มีคำแปลหรอก",1,"งั้นฉันจะสอนให้พูดว่า Kreng jai เลยค่ะ"],["ลองยกตัวอย่างสิ", 1, "เช่น 'ไม่เป็นไรค่ะ' ทั้งที่เป็นมาก …ใช่ไหมคะ"]]],
  ["rwa_muscle",["ช่างตัดชุดบอกว่าต้องขยายแขนเสื้ออีกแล้วค่ะ รอบที่สามของปี",["แปลว่าหมัดหนักขึ้น",2,"นั่นแหละค่ะที่ฉันตอบเขา!"],["ชุดแขนกุดสิ",1,"Good idea. ประหยัดผ้าด้วย"],["เธอกังวลไหม",2,"เมื่อก่อนกังวลค่ะ เขาเคยบอกให้ฉันใส่แขนยาวปิดไว้"]],["คอนเสิร์ตคืนนี้ฉันใส่แขนกุด แล้วมีป้ายไฟเขียนว่า 'อยากมีแขนแบบอลิเซีย'",["ชอบป้ายนั้นไหม",2,"ชอบกว่าป้ายหัวใจทุกอันค่ะ"],["ใครถือป้าย",1,"เด็กผู้หญิงประมาณสิบขวบค่ะ ยืนเบ่งกล้ามอยู่บนเก้าอี้"],["ถ่ายรูปกับเด็กคนนั้นไหม", 1, "ถ่ายค่ะ เบ่งกล้ามคู่กัน เธอชนะ"]]],
  ["rwa_durian",["ฉันไลฟ์กินทุเรียนครั้งแรก คนดูแสนคนค่ะ ฉันทำหน้าไม่ได้",["ไม่ชอบเหรอ",1,"ชอบมากค่ะ! แต่เคี้ยวไปแล้วเพิ่งนึกได้ว่าคืนนี้มีถ่ายเอ็มวีฉากกระซิบข้างหูพระเอก"],["พระเอกว่าไง",2,"เขาขอสแตนด์อินค่ะ"],["แปรงฟันสิ",0,"ห้ารอบแล้วค่ะ มันยังอยู่"]],["สุดท้ายผู้กำกับเปลี่ยนบทเป็น 'ยืนคุยกันจากคนละฝั่งถนน'",["ฉากนั้นอาจดังก็ได้",2,"ดังจริงค่ะ! คนบอกว่าระยะห่างมันเจ็บปวด"],["ซื้อทุเรียนมาฝากด้วย",2,"อยู่หน้าประตูค่ายแล้วค่ะ ครูแดงใส่หน้ากากเดินผ่าน"],["แล้วเอ็มวีนั้นชื่ออะไร", 1, "'ห่างกันสักพัก' ค่ะ ชื่อเดิมคือ 'ใกล้กันกว่านี้'"]]],
  ["rwa_mint",["มิ้นท์ลาพักร้อนครั้งแรกในสามปีค่ะ ฉันเลยต้องดูตารางตัวเอง",["ไหวไหม",1,"ฉันไปผิดตึกสองครั้งแล้วค่ะ ครั้งที่สองเป็นงานแต่ง"],["ให้รินช่วยสิ",1,"รินส่งตารางมาสิบเจ็ดหน้าค่ะ มีดัชนีด้วย"],["งานแต่งใคร",2,"ไม่รู้ค่ะ แต่ฉันร้องให้เพลงหนึ่ง เจ้าสาวร้องไห้"]],["ฉันเพิ่งรู้ว่ามิ้นท์ทำอะไรให้บ้าง… เธอเขียนเวลาให้ฉันกินน้ำไว้ในปฏิทินด้วยค่ะ",["ขึ้นเงินเดือนให้มิ้นท์",2,"ขึ้นแล้วค่ะ แล้วก็เขียนในปฏิทินมิ้นท์ว่า 'กินน้ำ' ทุกสองชั่วโมง"],["โทรไปขอบคุณสิ",2,"เธอพักร้อนอยู่ค่ะ ห้ามรบกวน …ฉันส่งเพลงไปแทน"],["กลับมาแล้วเลี้ยงข้าวเธอนะ", 1, "จองไว้แล้วค่ะ …ในปฏิทินที่ฉันจดเอง หวังว่าจะถูกวัน"]]],
  ["rwa_ring",["เด็กคนหนึ่งถามฉันว่า 'พี่เป็นนักร้องแล้วทำไมต้องโดนต่อย' ค่ะ",["แล้วตอบว่าไง",1,"ฉันถามกลับว่า 'หนูชอบวาดรูปแล้วทำไมต้องวิ่งเล่น'"],["คำถามที่หกสิบสอง",2,"คุณจำตัวเลขได้ด้วย! …ใช่ค่ะ แต่ข้อนี้ฉันไม่เหนื่อย"],["เด็กก็ถามไปงั้น",0,"ก็จริงค่ะ"]],["เธอคิดอยู่นาน แล้วบอกว่า 'งั้นหนูจะเป็นหมอที่เตะได้'",["โลกต้องการหมอแบบนั้น",2,"ใช่ค่ะ! คนไข้ต้องกินยาตรงเวลาแน่นอน"],["เธอเปลี่ยนชีวิตเด็กไปแล้ว",2,"…หรือเด็กเปลี่ยนของฉันก็ไม่รู้ค่ะ"],["แล้วเธอล่ะ อยากเป็นอะไรอีก", 1, "คนที่ได้นอนแปดชั่วโมงค่ะ"]]],
  ["rwa_bus",["ฉันนั่งรถเมล์คนเดียวเป็นครั้งแรกในรอบหกปีค่ะ!",["เป็นไงบ้าง",1,"กระเป๋ารถเมล์ดุมากค่ะ ฉันชอบเธอ"],["มีคนจำได้ไหม",1,"มีคุณยายคนหนึ่งค่ะ บอกว่า 'หนูหน้าเหมือนคนในกล่องนม'"],["อันตรายนะ",1,"มีฟ้านั่งเฝ้าอยู่เบาะหลังค่ะ เธอคิดว่าฉันไม่เห็น"]],["ฉันเผลอลงเลยไปสี่ป้าย เพราะนั่งมองคนค่ะ ทุกคนกำลังกลับบ้าน",["แล้วเธอล่ะ",2,"ฉันก็กลับบ้านค่ะ …ค่าย ฉันหมายถึงค่าย"],["เดี๋ยวไปรับ",2,"ไม่ต้องค่ะ ฉันอยากเดินเข้าประตูเองแล้วได้ยินคนตะโกนว่า 'กลับมาแล้วเหรอ'"],["คราวหน้าดูป้ายด้วย", 0, "ค่ะ ฟ้าก็หลับเลยป้ายเหมือนกัน เราเดินกลับด้วยกันโดยทำเป็นบังเอิญเจอ"]]],
  ["rwa_unfilter",["คุณคะ ฉันโพสต์รูปไม่แต่งเลยสักนิด ตาบวม คิ้วแตก ผมเปียก กดไปแล้ว ลบไม่ทันแล้ว",["อยากลบไหม",1,"นาทีแรกอยากค่ะ นาทีที่สอง… ไม่"],["รูปนั้นสวยที่สุดของเธอ",2,"…อย่าพูดแบบนี้ตอนคิ้วฉันยังแตกอยู่สิคะ มันเจ็บตอนยิ้ม"],["คนว่าไหม",0,"ยังไม่กล้าอ่านค่ะ"]],["คอมเมนต์แรกมาจากนักมวยหญิงที่ฉันไม่รู้จัก เธอโพสต์คิ้วแตกของเธอตอบค่ะ ตอนนี้มีสองร้อยกว่าคิ้วแล้ว",["คิ้วแตกทั้งประเทศ",2,"ใช่ค่ะ! ใต้โพสต์ฉันเหมือนห้องพยาบาล แต่ทุกคนยิ้ม"],["เธอเริ่มอะไรบางอย่างแล้ว",2,"…แค่ลืมแต่งรูปค่ะ แต่ขอรับไว้นะคะ"],["แล้วคิ้วเธอหายหรือยัง", 1, "ยังค่ะ แต่คิ้วเพื่อนใหม่สองร้อยคนช่วยให้เจ็บน้อยลง"]]]]};
for(const c in RW_CHATS){CHAT[c]=CHAT[c]||[];RW_CHATS[c].forEach((a,i)=>{if(!CHAT[c].some(x=>x.id===a[0]))CHAT[c].push({id:a[0],need:G=>rgdIn(G,c)&&rwWk(G,c)>=1+i,x:a.slice(1).map(q=>[q[0],q.slice(1)])});});}

/* ---------- 3) four more silly nights a region ---------- */
const RW_ODD={
 north:[{t:"ร้านกาแฟหน้าโรงแรมมีแมวชื่อ \"แชมป์\" นั่งทับสมุดคะแนนของ{g} ไม่มีใครกล้าย้าย ทุกคนนั่งรอมันตื่นสองชั่วโมง",fx:"morale"},
  {t:"{g}ไปขอพรพระธาตุให้ชนะ ขากลับเพิ่งนึกได้ว่าลืมบอกชื่อตัวเอง ต้องเดินขึ้นบันไดสามร้อยขั้นกลับไปใหม่",fx:"exp"},
  {t:"ป้าขายไส้อั่วถาม{g}ว่าเป็นมวยหญิงใช่ไหม แล้วแถมให้สามขด บอกว่า \"ลูกสาวป้าก็อยากชก ป้ายังไม่กล้าอนุญาต… เดี๋ยวกลับไปคุยใหม่\"",fx:"morale"},
  {t:"เสียงตามสายของหมู่บ้านประกาศต้อนรับค่ายมวยตอนหกโมงเช้า อ่านชื่อ{g}ผิดสามรอบ รอบที่สี่ยอมแพ้ เรียกว่า \"น้องคนที่ต่อยเก่ง\"",fx:"none"}],
 isan:[{t:"งานบุญผะเหวดข้างโรงแรมขาดคนแบกผ้าผืนยาว ทั้งค่ายโดนเรียกไปแบก {g}อยู่ตรงกลาง มองไม่เห็นทาง เดินไปถึงวัดโดยไม่รู้ตัว",fx:"exp"},
  {t:"แม่ค้าส้มตำถาม{g}ว่าเอาพริกกี่เม็ด {g}ตอบว่า \"เอาแบบแชมป์\" คืนนั้นทั้งค่ายได้ยินเสียงเปิดตู้เย็นทุกยี่สิบนาที",fx:"tired"},
  {t:"เด็กในหมู่บ้านใส่หน้ากากผีตาโขนวิ่งมาเคาะห้อง{g} {g}ตกใจตั้งการ์ด เด็กตั้งการ์ดตอบ จบลงด้วยการสอนมวยกันยันสามทุ่ม",fx:"exp"},
  {t:"คุณตาเจ้าของโรงแรมเป่าแคนกล่อมทั้งค่ายนอน เป่าเพราะมากจนไม่มีใครหลับ ลุกมาเซิ้งกันหมด",fx:"morale"}],
 central:[{t:"ศาลพระภูมิหน้าโรงแรมมีนวมจิ๋ววางถวายอยู่คู่หนึ่ง {g}ไหว้แล้วขอยืมโชค เช้ามามีขนมชั้นวางอยู่หน้าห้อง ไม่มีใครยอมรับว่าเป็นคนวาง",fx:"morale"},
  {t:"คณะลิเกพักโรงแรมเดียวกัน พระเอกลิเกยืมกระจก{g}ไปแต่งหน้า คืนกลับมาพร้อมเพชรติดคิ้วให้ฟรีหนึ่งข้าง",fx:"none"},
  {t:"ลุงขับสามล้อเล่าประวัติเมืองให้{g}ฟังตลอดทาง สนุกจนเลยเวทีไปสองกิโล ต้องวิ่งกลับมาชั่งน้ำหนัก",fx:"exp"},
  {t:"ตลาดน้ำยามค่ำ {g}สั่งก๋วยเตี๋ยวเรือสิบสองชาม เรียงเป็นตึก แม่ค้าถ่ายรูปไปแปะข้างเรือ เขียนว่า \"แชมป์ (กิน)\"",fx:"morale"}],
 south:[{t:"วงหนังตะลุงข้างโรงแรมขอเอา{g}ไปเป็นตัวละครคืนนี้ ตัวหนังคางยื่นกว่าตัวจริงมาก แต่ชกชนะยักษ์",fx:"morale"},
  {t:"{g}สั่งแกงไตปลาโดยไม่ถามว่าเผ็ดแค่ไหน แม่ค้าถามว่า \"แน่นะ\" สามครั้ง {g}ตอบว่าแน่ สามครั้ง",fx:"tired"},
  {t:"ชาวบ้านชวนไปดูแข่งนกเขาชวา ทุกคนต้องเงียบกริบสองชั่วโมง {g}จามตอนนาทีสุดท้าย นกตัวที่กำลังแพ้ตกใจขันลั่นจนได้ที่หนึ่ง",fx:"morale"},
  {t:"ฝนตกจนทางขาด ค่ายกับทีมคู่ชกติดอยู่ร้านน้ำชาด้วยกันทั้งคืน {g}แพ้หมากฮอสคู่ชกพรุ่งนี้ไปหกกระดาน",fx:"none"}]};
for(const r in RW_ODD)RG_ODD[r].push(...RW_ODD[r]);

// ================= v1.92 (hidden with the regional chapter) สาขาย่อย — branch camps =================
/* Man (9 Dec 2026): late-game money goes into small branch camps, one per region whose champion we beat.
   The champion shows us around for the land; the branch then runs itself with hired NPCs and standing orders.
   Rules: never blocks the week · few events · about a minute a month · everything leads back to the main girls.
   Spec: claude/branch-camp-spec.md. Ships in region.js (lazy) with the rest of the chapter. */

const BR_BG={north:"doisuthep",isan:"farm",central:"lopburi_monkeys",south:"phuket_beach"};
const BR_IMG={north:"bg_doisuthep.webp",isan:"bg_farm.webp",central:"bg_lopburi_monkeys.webp",south:"bg_phuket_beach.webp"};
/* three plots per region: c = land price · dem = how many want to learn · up = running costs · onl/fly/tour = how well online ads, flyers and courses for foreigners work there · cap = highest level per building */
const BR_LOC={
 north:[{n:"ในเมืองเชียงใหม่ ใกล้กาดหลวง",c:1200000,dem:1.5,up:1.4,onl:1.3,fly:.5,tour:1.2,cap:{class:5,ring:3,yard:1,dorm:2},tip:"ตรงนี้คนเดินผ่านทั้งวันเจ้า แต่ค่าเช่าแพงเน้อ ลานซ้อมก็แคบ"},
  {n:"ริมถนนซูเปอร์ไฮเวย์ เชียงใหม่-ลำปาง",c:600000,dem:1,up:1,onl:1,fly:1,tour:.8,cap:{class:4,ring:3,yard:2,dorm:3},tip:"ติดถนนใหญ่ รถผ่านเห็นป้ายค่ายทุกวันเจ้า กลาง ๆ บ่แพงบ่ถูก"},
  {n:"หมู่บ้านเชิงดอย แม่ริม",c:250000,dem:.6,up:.7,onl:.6,fly:1.3,tour:.9,cap:{class:3,ring:2,yard:3,dorm:4},tip:"อากาศดี ที่กว้าง วิ่งขึ้นดอยได้ทุกเช้าเจ้า แต่คนมาเรียนจะน้อยหน่อยเน้อ"}],
 isan:[{n:"ในเมืองโคราช ใกล้อนุสาวรีย์ย่าโม",c:1100000,dem:1.5,up:1.4,onl:1.3,fly:.5,tour:.7,cap:{class:5,ring:3,yard:1,dorm:2},tip:"ใจกลางเมืองเลยเด้อ คนเยอะหลาย แต่ค่าที่แพงหลายเหมือนกัน"},
  {n:"ริมถนนมิตรภาพ",c:550000,dem:1,up:1,onl:1,fly:1,tour:.6,cap:{class:4,ring:3,yard:2,dorm:3},tip:"รถวิ่งผ่านมื้อละพันคัน ป้ายค่ายเฮาเห็นชัดเด้อ"},
  {n:"หมู่บ้านกลางทุ่งนา พิมาย",c:220000,dem:.6,up:.7,onl:.6,fly:1.3,tour:.8,cap:{class:3,ring:2,yard:3,dorm:4},tip:"เด็กบ้านนาแข็งแรงหลาย ซ้อมบ่เคยบ่น แต่คนมาเรียนสิน้อยหน่อยเด้อ"}],
 central:[{n:"ในเมืองลพบุรี ใกล้พระปรางค์สามยอด",c:1000000,dem:1.4,up:1.4,onl:1.2,fly:.6,tour:1.3,cap:{class:5,ring:3,yard:1,dorm:2},tip:"นักท่องเที่ยวเยอะมากค่ะ ลิงก็เยอะมากเหมือนกัน อย่าวางนวมทิ้งไว้นะคะ"},
  {n:"ริมถนนพหลโยธิน อยุธยา",c:650000,dem:1.1,up:1,onl:1,fly:1,tour:1,cap:{class:4,ring:3,yard:2,dorm:3},tip:"เดินทางสะดวกจากกรุงเทพฯ ค่ะ คนวัยทำงานแวะมาเรียนหลังเลิกงานได้"},
  {n:"หมู่บ้านริมแม่น้ำ บางปะอิน",c:260000,dem:.6,up:.7,onl:.6,fly:1.3,tour:.8,cap:{class:3,ring:2,yard:3,dorm:4},tip:"เงียบสงบ ซ้อมได้เต็มที่ค่ะ แต่หน้าฝนน้ำอาจขึ้นถึงลานนะคะ"}],
 south:[{n:"ในเมืองภูเก็ต ย่านเมืองเก่า",c:1400000,dem:1.5,up:1.5,onl:1.3,fly:.5,tour:1.7,cap:{class:5,ring:3,yard:1,dorm:2},tip:"ฝรั่งเดินผ่านทั้งวันแหละ ขายคอร์สต่างชาติได้สบาย แต่ค่าที่แพงจนหน้ามืด"},
  {n:"ริมถนนเทพกระษัตรี",c:700000,dem:1,up:1,onl:1,fly:1,tour:1.2,cap:{class:4,ring:3,yard:2,dorm:3},tip:"อยู่ระหว่างสนามบินกับตัวเมือง ไปไหนก็ง่ายแหละ"},
  {n:"หมู่บ้านชาวประมง ราไวย์",c:300000,dem:.6,up:.7,onl:.6,fly:1.3,tour:1.3,cap:{class:3,ring:2,yard:3,dorm:4},tip:"ซ้อมวิ่งบนหาดทุกเช้า ขาแข็งเหมือนเหล็กแหละ คนน้อยหน่อยแต่ฝรั่งชอบมาหาที่เงียบ ๆ"}]};
const BR_FAC={class:{n:"ลานสอนคอร์ส",c:[0,150000,280000,450000,650000],d:"รับนักเรียนได้ระดับละ 10 คน"},
 ring:{n:"เวทีมวย",c:[150000,300000,500000],d:"นักมวยสาขาชนะง่ายขึ้น · ชื่อเสียงสาขาขึ้นเร็วขึ้น"},
 yard:{n:"ลานซ้อม",c:[90000,200000,380000],d:"นักมวยสาขาเก่งขึ้นเร็วขึ้น"},
 dorm:{n:"หอพักนักมวย",c:[120000,250000,400000,600000],d:"นักมวยสาขาอยู่ได้ระดับละ 2 คน"}};
const BR_ROLE={mgr:{n:"ผู้จัดการสาขา",base:4000,d:"ดูการเงินและเรื่องทั่วไป · เก่งแล้วคำสั่งได้ผลดีขึ้นและเรื่องวุ่นน้อยลง"},
 coach:{n:"ครูฝึก",base:3500,d:"ปั้นนักมวยสาขา และหานักมวยใหม่มาเข้าค่าย"},
 teacher:{n:"ครูสอนคอร์ส",base:3000,d:"สอนนักเรียนทั่วไป · ไม่มีครูแล้วคนมาเรียนจะน้อยมาก"}};
const BR_TRAIT={mgr:[{k:"stingy",n:"ขี้งก",d:"ค่าใช้จ่ายสาขา −10% แต่คนในค่ายบ่นบ่อย"},{k:"social",n:"ปากหวาน",d:"การตลาดได้ผล +20%"},{k:"sloppy",n:"ขี้ลืม",d:"ค่าจ้างถูก แต่มีเรื่องวุ่นบ่อย"},{k:"steady",n:"ใจเย็น",d:"ขวัญกำลังใจค่ายลดช้า"}],
 coach:[{k:"hot",n:"ใจร้อน",d:"นักมวยเก่งเร็ว +20% แต่เจ็บง่าย"},{k:"kind",n:"ใจดี",d:"นักมวยไม่ค่อยเจ็บ ขวัญดี"},{k:"scout",n:"ตาดี",d:"หานักมวยฝีมือดีมาเข้าค่ายบ่อย"},{k:"old",n:"ครูรุ่นเก่า",d:"สอนท่าดั้งเดิม นักมวยชนะง่ายขึ้นนิดหน่อย"}],
 teacher:[{k:"eng",n:"พูดอังกฤษได้",d:"ขายคอร์สให้ต่างชาติได้"},{k:"fun",n:"สอนสนุก",d:"นักเรียนอยู่นาน คนบอกต่อ"},{k:"kids",n:"เก่งกับเด็ก",d:"คลาสเด็กได้ผล +30%"},{k:"strict",n:"ดุ",d:"ค่าเรียนแพงขึ้นได้ แต่คนมาเรียนน้อยลงนิด"}]};
/* standing orders: they stay until changed, and grow into full effect over about six weeks */
const BR_ORD={online:{n:"เน้นการตลาดออนไลน์",d:"ชื่อเสียงสาขาและคนอยากเรียนขึ้น · ค่าโฆษณา ฿2,500/สัปดาห์ · ได้ผลดีในเมือง",cost:2500},
 flyer:{n:"แจกใบปลิวรอบหมู่บ้าน",d:"คนอยากเรียนขึ้นช้า ๆ · ฿500/สัปดาห์ · ได้ผลดีในหมู่บ้าน",cost:500},
 drill:{n:"เน้นฝึกนักมวย",d:"นักมวยสาขาเก่งขึ้นเร็ว · คนมาเรียนลดลงนิดหน่อย",cost:0},
 foreign:{n:"เน้นขายคอร์สให้ต่างชาติ",d:"ค่าเรียนสูงขึ้นมาก · ต้องมีครูพูดอังกฤษได้ · ได้ผลดีใกล้ที่เที่ยว",cost:0},
 kids:{n:"เปิดคลาสเด็กราคาถูก",d:"คนมาเรียนเยอะ ค่าเรียนถูก · มีเด็กเก่งโผล่มาเป็นนักมวยบ้าง",cost:0},
 fight:{n:"ส่งนักมวยขึ้นชกบ่อย",d:"ได้เงินรางวัลและชื่อเสียง · นักมวยเจ็บง่ายขึ้น",cost:0},
 save:{n:"ประหยัดงบ",d:"ค่าใช้จ่าย −20% · ขวัญกำลังใจและคนมาเรียนค่อย ๆ ลด",cost:0}};
const BR_MAX=4,BR_VISIT_GAP=4,BR_VISIT_COST=6000,BR_HIRE=8000;

const brAll=G=>G.branch||(G.branch={});
const brOf=(G,r)=>G.branch&&G.branch[r]||null;
const brList=G=>RG_ORDER.filter(r=>brOf(G,r));
/* v1.92 (Man): a branch opens once that region's story is over and the champion (or her family) has asked — see epic.js */
const brFinal=G=>!!(G.region&&G.region.final&&G.region.final.won); /* v1.91.481 (Man): branches open after the Naka final is won */
const brCanOpen=(G,r)=>!!(G.region&&G.region.ep&&G.region.ep[r]&&G.region.ep[r].inv)&&brFinal(G)&&!brOf(G,r);
const brLandC=(r,i)=>{const L=BR_LOC[r][i];return typeof EPIC!=="undefined"&&EPIC[r]&&EPIC[r].land===i?Math.round(L.c*.6/1000)*1000:L.c;};
const brShow=G=>!!(G&&G.region&&((G.region.cups||[]).length||brList(G).length||Object.keys(G.region.ep||{}).length));
const brLoc=B=>BR_LOC[B.r][B.loc];
const brStaff=(B,k)=>B.staff&&B.staff[k]||null;
const brTrait=(B,k,t)=>{const s=brStaff(B,k);return !!(s&&s.tr===t);};
const brSlots=B=>{const m=brStaff(B,"mgr");return !m?1:m.sk>=4?3:2;};
const brCap=B=>(B.fac.class||0)*10;
const brDorm=B=>(B.fac.dorm||0)*2;
const brEff=(B,k)=>{const o=(B.ord||[]).find(x=>x&&x.k===k);return o?Math.min(1,(o.t||0)/6):0;};
const brName=(o,r)=>o&&o.nm?o.nm:typeof rgNm==="function"?rgNm(o,o.home||RG[r].prov[0]):"";
const brRnd=n=>Math.floor(Math.random()*n);
function brLog(B,t,tone){B.log=B.log||[];B.log.unshift({w:gameWeek(G),t,tone:tone||""});if(B.log.length>40)B.log.length=40;}
const brMainRep=G=>Math.min(100,G.rep||0);

/* a new hire to choose from: better people turn up as the main camp gets famous */
function brPerson(G,r,role){const top=Math.min(5,2+Math.floor(brMainRep(G)/30)),sk=Math.max(1,Math.min(5,top-brRnd(3))),T=BR_TRAIT[role],tr=T[brRnd(T.length)].k;
  const P=RG[r].prov,o={f:brRnd(400),k:brRnd(3),p:brRnd(3),home:P[brRnd(P.length)],sk,tr};
  o.wage=Math.round(BR_ROLE[role].base*(.5+sk*.25)*(tr==="sloppy"?.8:1)/100)*100;return o;}
/* people we helped in the region's story apply first: good, cheap and loyal (epic.js) */
function brAllies(G,B,role){const S=G.region&&G.region.ep&&G.region.ep[B.r];if(!S)return [];const hired=Object.values(B.staff||{}).map(s=>s.nm).filter(Boolean);
  return (S.ally||[]).filter(a=>a.role===role&&!hired.includes(a.nm)&&!(B.gone||[]).includes(a.nm)).map(a=>({nm:a.nm,sk:a.sk,tr:a.tr,ally:1,wage:Math.round(BR_ROLE[role].base*(.5+a.sk*.25)*.7/100)*100}));}
function brCand(G,B,role){B.cand=B.cand||{};const c=B.cand[role],now=gameWeek(G);if(!(c&&now-c.w<4))B.cand[role]={w:now,l:[0,1,2].map(()=>brPerson(G,B.r,role))};
  const A=brAllies(G,B,role);return A.concat(B.cand[role].l.filter(x=>!A.some(a=>a.nm===x.nm)));}
function brFighter(G,B,sk){const P=RG[B.r].prov;return {f:brRnd(400),k:brRnd(3),p:brRnd(3),home:P[brRnd(P.length)],sk:Math.round(Math.min(9,sk)*10)/10,w:0,l:0,inj:0,joined:gameWeek(G)};}


/* v1.91.478 (Man: "นักมวย NPC ควรใช้มาตรฐานเดียวกัน"): every branch fighter is a real fighter in G.F (camp "branch") —
   the same stats, styles, NPC skills, level rule, growth, sprite and fight file as rookies and rivals. B.fighters keeps the
   light record (name parts, injury weeks, titles) plus .id; .sk is now read from the real stats (overall ÷ 2). */
const BR_SKP=[{id:"rk_jab",name:"หมัดแย็บรัว",k:"atk",w:"punch"},{id:"rk_mid",name:"เตะกลางลำตัว",k:"atk",w:"kick"},{id:"rk_knee",name:"เข่าโค้ง",k:"atk",w:"knee"},{id:"rk_elb",name:"ศอกกลับ",k:"atk",w:"elbow"},{id:"rk_guard",name:"การ์ดแน่น",k:"def"},{id:"rk_wind",name:"ปอดเหล็ก",k:"rec"}];
const BR_FST=["pressure","power","inside","counter","footwork"];
function brReal(G,B,f){if(f.id&&G.F[f.id])return G.F[f.id];const sd=(G.seed||1)+stableHash(B.r+":"+(f.f||0)+":"+(f.joined||0)+":"+(f.home||""));const rng=mulberry32(sd);
  const id=f.id||("br_"+B.r+"_"+sd.toString(36)),lvl=Math.max(4,Math.min(18,(f.sk||2)*2));
  const x=baseFighter(id,{...mkNPC(id,brName(f,B.r),rng()<.5?"A":"B",lvl,rng,(f.f||0)),camp:"branch"});x.camp="branch";x.fixLv=1;
  x.potBase=Math.round((lvl+6+rng()*7)*2)/2;x.potential=x.potBase;x.gymName=`ค่ายศิริชัยสาขา${RG[B.r].name}`;x.met=true;x.fatigue=0;x.morale=70;
  x.sprite=ROAD_DEST[f.home]?"rgp_"+f.home:"rgp_"+RG[B.r].prov[0];x.tintHue=Math.floor(rng()*360);x.fstyle=BR_FST[Math.floor(rng()*BR_FST.length)];
  x.nlsk=[{...BR_SKP[Math.floor(rng()*BR_SKP.length)],r:2}];x.rec.w=f.w||0;x.rec.l=f.l||0;x.lvl=powLv(x);G.F[id]=x;f.id=id;return x;}
const brGone=(G,f)=>{const x=f&&f.id&&G.F[f.id];if(x){x.camp="npc";x.gymName=null;}};
const brSk=x=>Math.round(ovr(x.a)/2*10)/10;

/* ---------- opening ---------- */
function brBuy(G,r,i){const L=BR_LOC[r]&&BR_LOC[r][i];if(!L||!brCanOpen(G,r))return false;const lc=brLandC(r,i);if(G.cash<lc)return false;G.cash-=lc;
  brAll(G)[r]={r,loc:i,open:gameWeek(G),fac:{class:1,ring:0,yard:0,dorm:0},staff:{},ord:[],rep:Math.round(brMainRep(G)*.15),mood:60,stu:0,fighters:[],log:[],mon:{inc:0,out:0,w:0,l:0},hist:[],spent:lc,lastEv:gameWeek(G),lastVisit:-99};
  const B=G.branch[r];brLog(B,`ซื้อที่ดิน${L.n} เปิดค่ายศิริชัยสาขา${RG[r].name}`,"good");G.rep+=1;return true;}
function brFacBuy(G,r,k){const B=brOf(G,r),F=BR_FAC[k];if(!B||!F)return false;const lv=B.fac[k]||0,cap=brLoc(B).cap[k];if(lv>=cap)return false;const c=F.c[lv];if(G.cash<c)return false;
  G.cash-=c;B.fac[k]=lv+1;B.spent=(B.spent||0)+c;brLog(B,`${F.n}ขึ้นเป็นระดับ ${lv+1}`,"good");return true;}
function brHire(G,r,role,i){const B=brOf(G,r);if(!B)return false;const c=brCand(G,B,role)[i];if(!c||G.cash<BR_HIRE)return false;G.cash-=BR_HIRE;B.staff[role]={...c,since:gameWeek(G)};const j=B.cand[role].l.indexOf(c);if(j>=0)B.cand[role].l.splice(j,1);
  brLog(B,`จ้าง${brName(c,r)}เป็น${BR_ROLE[role].n}`,"good");return true;}
function brFire(G,r,role){const B=brOf(G,r),s=B&&brStaff(B,role);if(!s)return false;if(s.nm)(B.gone=B.gone||[]).push(s.nm);brLog(B,`${brName(s,r)}ออกจากตำแหน่ง${BR_ROLE[role].n}`);delete B.staff[role];B.mood=Math.max(0,B.mood-5);return true;}
function brOrdSet(G,r,slot,k){const B=brOf(G,r);if(!B||slot>=brSlots(B))return false;if(k&&!BR_ORD[k])return false;B.ord=B.ord||[];
  if(k&&B.ord.some((o,j)=>o&&o.k===k&&j!==slot))return false;const cur=B.ord[slot];if(cur&&cur.k===k)return true;B.ord[slot]=k?{k,t:0}:null;
  if(k)brLog(B,`ตั้งคำสั่งใหม่: ${BR_ORD[k].n}`);return true;}

/* ---------- the week ---------- */
function brWeekly(G){if(G.region&&brFinal(G)&&!G.brOpenPop&&RG_ORDER.some(r=>brCanOpen(G,r))){G.brOpenPop=1;(G.pops=G.pops||[]).push({id:"br_open",k:"br_open"});}if(!G.branch)return;let net=0;for(const r of brList(G))net+=brTick(G,G.branch[r]);G.wkBr=net;
  try{brKidOffer(G);if(G.week===45)for(const r of brList(G))brTitle(G,G.branch[r]);}catch(e){console.error(e);}
  const now=gameWeek(G);if(brList(G).length&&now%4===0&&G.brMonAbs!==now){G.brMonAbs=now;brMonthly(G);}}
function brTick(G,B){const L=brLoc(B),now=gameWeek(G),mgr=brStaff(B,"mgr"),coach=brStaff(B,"coach"),tch=brStaff(B,"teacher");
  for(const o of B.ord||[])if(o)o.t=(o.t||0)+1;
  B.ord=(B.ord||[]).slice(0,brSlots(B));
  const eOn=brEff(B,"online")*(L.onl)*(brTrait(B,"mgr","social")?1.2:1)*(mgr?1+mgr.sk*.05:.8),eFly=brEff(B,"flyer")*L.fly,eKid=brEff(B,"kids")*(brTrait(B,"teacher","kids")?1.3:1),
    eFor=tch&&tch.tr==="eng"?brEff(B,"foreign"):0,eDr=brEff(B,"drill"),eFi=brEff(B,"fight"),eSv=brEff(B,"save");
  /* reputation: a share of the main camp's, plus what the branch earns itself */
  B.rep=Math.max(0,Math.min(60,B.rep*.985+eOn*.45+eFly*.25+eKid*.15+(B.fac.ring||0)*.05+brMainRep(G)*.004));
  /* mood */
  B.mood=Math.max(0,Math.min(100,B.mood+(B.mood<60?.6:-.2)-eSv*2+(brTrait(B,"mgr","steady")&&B.mood<60?.5:0)-(brTrait(B,"mgr","stingy")?.4:0)));
  /* students */
  const dem=Math.round(L.dem*(5+brMainRep(G)*.12+B.rep*.35)*(tch?1+tch.sk*.06:.35)*(1+eOn*.3+eFly*.25+eKid*.5-eDr*.1)*(eFor?.55+.45*L.tour:1)*(tch&&tch.tr==="strict"?.92:1)*(.8+B.mood/250));
  const tgt=Math.min(brCap(B),dem);B.dem=dem;B.stu=B.stu<tgt?Math.min(tgt,B.stu+(tch&&tch.tr==="fun"?3:2)):B.stu>tgt?B.stu-1:B.stu;
  const fee=Math.round(700*(tch?1+tch.sk*.08:1)*(1+eFor*.2*L.tour)*(1-eKid*.35)*(tch&&tch.tr==="strict"?1.12:1));
  let inc=B.stu*fee;
  /* fighters */
  const F=B.fighters=B.fighters||[];let fw=0,fl=0,purse=0;
  const rngW=mulberry32((G.seed||1)+gameWeek(G)*53+B.r.length);
  for(const f of F){const x=brReal(G,B,f);if(f.inj>0){f.inj--;f.sk=brSk(x);continue;}
    /* growth: the NPC rule — a good coach, a training yard, the drill order and a happy camp raise the rate and the ceiling */
    const rate=coach?Math.min(.16,.035*(1+coach.sk*.25+(B.fac.yard||0)*.2)*(1+eDr*.8)*(coach.tr==="hot"?1.2:1)*(.7+B.mood/200)):.01;
    x.potential=Math.min(19.5,(x.potBase||12)+(coach?coach.sk*.3:0)+(B.fac.yard||0)*.4);npcGrow(x,rngW,rate);x.lvl=powLv(x);
    {const o=ovr(x.a),n=o>=12?3:o>=10?2:1;x.nlsk=x.nlsk||[];while(x.nlsk.length<n){const pool=BR_SKP.filter(k=>!x.nlsk.some(y=>y.id===k.id));const k=pool[brRnd(pool.length)];if(!k)break;x.nlsk.push({...k,r:2});}}
    f.sk=brSk(x);
    if(Math.random()<.2+eFi*.25){const o=ovr(x.a);const pool=Object.values(G.F).filter(y=>y.camp==="npc"&&!y.injury&&Math.abs(ovr(y.a)-o)<1.6);
      let opp=pool.length?pool[brRnd(pool.length)]:null,tmp=null;if(!opp){tmp="brop_"+x.id;opp=baseFighter(tmp,{...mkNPC(tmp,brName(brFighter(G,B,f.sk),B.r),x.div,Math.round(o),rngW,gameWeek(G)),camp:"npc"});G.F[tmp]=opp;}
      /* the branch ring and an old-school coach give an edge on the night */
      const edge=(B.fac.ring||0)*.4+(brTrait(B,"coach","old")?.3:0),me={...x,a:Object.fromEntries(Object.entries(x.a).map(([k,v])=>[k,Math.min(20,v+edge)]))};
      let won=false,FR=null;try{const Fx=quickFight(me,opp,(G.seed||1)+gameWeek(G)*97+x.id.length,3);FR=Fx.result;won=!!(FR&&FR.win==="A");}catch(e){won=Math.random()<.5;}
      if(typeof dsRec==="function"){const how=FR&&FR.type||"คะแนน",rd=FR&&FR.round||3;dsRec(G,x,opp,won?"W":"L",how,rd);if(!tmp)dsRec(G,opp,x,won?"L":"W",how,rd);}
      if(tmp)delete G.F[tmp];x.form=[...(x.form||[]),won?"W":"L"].slice(-5);
      if(won){f.w++;x.rec.w++;fw++;purse+=4000+Math.round(f.sk*700);B.rep=Math.min(60,B.rep+.4);if(Math.random()<.25)brLog(B,brLine("win",G,B,f),"good");}
      else{f.l++;x.rec.l++;fl++;purse+=1500;B.rep=Math.max(0,B.rep-.1);}
      if(Math.random()<(.06+eFi*.06)*(coach&&coach.tr==="hot"?1.4:coach&&coach.tr==="kind"?.6:1)){f.inj=2+brRnd(4);brLog(B,`${brName(f,B.r)}เจ็บ ต้องพัก ${f.inj} สัปดาห์`,"bad");}}}
  inc+=purse;
  if(coach&&F.length<brDorm(B)&&Math.random()<.12+(coach.tr==="scout"?.12:0)+eKid*.1){const f=brFighter(G,B,1.5+Math.random()*2+coach.sk*.3+(coach.tr==="scout"?1:0));F.push(f);brReal(G,B,f);brLog(B,`${brName(f,B.r)}มาสมัครเป็นนักมวยของสาขา`,"good");}
  while(F.length>brDorm(B)){const f=F.pop();brGone(G,f);brLog(B,`หอพักไม่พอ ${brName(f,B.r)}ย้ายไปอยู่ค่ายอื่น`,"bad");}
  /* costs */
  const lv=Object.values(B.fac).reduce((a,b)=>a+b,0),wages=Object.values(B.staff||{}).reduce((a,s)=>a+(s.wage||0),0)+F.reduce((a,f)=>a+Math.round((800+f.sk*100)*(f.kid?.5:1)),0);
  const ords=(B.ord||[]).reduce((a,o)=>a+(o?BR_ORD[o.k].cost:0),0);
  const up=Math.round(L.up*(1500+400*lv)*(1-eSv*.2)*(brTrait(B,"mgr","stingy")?.9:1)*(mgr?1-mgr.sk*.02:1.1));
  const out=up+wages+ords;G.cash+=inc-out;
  B.mon.inc+=inc;B.mon.out+=out;B.mon.w+=fw;B.mon.l+=fl;B.last={inc,out,fee,up,wages,ords,purse};
  /* the week's story */
  if(Math.random()<.6)brLog(B,brLine(null,G,B),"");
  if(now-(B.lastEv||0)>=5&&Math.random()<.25)brEvent(G,B);
  return inc-out;}

/* one line for the log: what the orders did, or life at the branch (funny, serious, local) */
const BR_LINES={
 online:["คลิปนักมวยสาขาเตะกระสอบแบบสโลว์โมชันมีคนดูหลักหมื่น","เพจสาขามีคนทักมาถามราคาคอร์สทั้งคืน","ไลฟ์สอนพันมือมีคนดูพร้อมกันเกือบร้อยคน"],
 flyer:["ใบปลิวรอบนี้ไปติดอยู่ที่ร้านส้มตำป้าแต๋ว มีคนโทรมาถามสามคน","เด็กในค่ายปั่นจักรยานแจกใบปลิวจนครบทุกซอย","ใบปลิวปลิวไปติดหลังคาวัด หลวงพ่อเก็บมาให้เอง"],
 drill:["ครูฝึกให้นักมวยวิ่งเพิ่มอีกห้ากิโลทุกเช้า","ทั้งค่ายซ้อมเตะเป้ากันจนมืด","นักมวยสาขาซ้อมคู่กันจนเสียงนวมดังทั้งซอย"],
 foreign:["นักเรียนฝรั่งถามว่ารำไหว้ครูต้องท่องอะไรบ้าง","ครูสอนนักท่องเที่ยวพูด \"สวัสดีครับ\" ก่อนเริ่มคลาสทุกครั้ง","นักเรียนญี่ปุ่นมาเรียนสามสัปดาห์ติดแล้ว"],
 kids:["คลาสเด็กเสียงดังจนร้านข้าง ๆ มาขอให้เบาหน่อย","เด็กประถมคนหนึ่งเตะเป้าแรงจนครูหันมามอง","แม่ ๆ นั่งรอลูกเรียนมวยแล้วเปิดวงขายของกันเอง"],
 fight:["นักมวยสาขาขึ้นชกงานวัดติดกันสามคืน","ครูฝึกพานักมวยไปเวทีต่างอำเภอกันทั้งรถ"],
 save:["ผู้จัดการปิดพัดลมครึ่งหนึ่งเพื่อประหยัดค่าไฟ","เปลี่ยนกระสอบที่ขาดมาเย็บซ่อมเองแทนซื้อใหม่"],
 any:["ครูฝึกแพ้แมวที่แอบมานอนบนเวที ต้องย้ายไปซ้อมที่ลานจอดรถ","เด็กใหม่ใส่นวมกลับข้างทั้งสัปดาห์ ไม่มีใครกล้าบอก","พัดลมตัวใหญ่ในยิมพังกลางคลาส ทุกคนเหงื่อท่วม",
  "มีคนเอาไก่มาฝากเลี้ยงไว้หลังค่าย ไก่ขันตอนตีสี่ทุกวัน","นักเรียนคนหนึ่งลดน้ำหนักได้แปดกิโลแล้วเอาขนมมาเลี้ยงทั้งค่าย","ฝนตกหนัก หลังคาโรงยิมรั่วตรงมุมเวที",
  "ผู้ปกครองมาขอบคุณ ลูกเลิกติดเกมเพราะมาเรียนมวย","ร้านข้าวหน้าค่ายเพิ่มเมนู \"ข้าวกล่องนักมวย\"","ป้ายชื่อค่ายตัวอักษรหลุดไปหนึ่งตัว คนอ่านผิดกันทั้งอาทิตย์","ไฟดับทั้งซอย ซ้อมกันใต้ไฟฉายมือถือ"],
 north:["อากาศหนาวลงทุกเช้า ครูฝึกต้มน้ำขิงแจกทั้งค่าย","คนแถวนั้นชวนไปช่วยงานปอยหลวงที่วัด","นักเรียนเอาไส้อั่วมาฝากทั้งค่าย"],
 isan:["เสียงหมอลำจากงานบุญข้างค่ายดังจนนับจังหวะชกตามได้","ฝนตกหนัก ทุ่งนาหลังค่ายกลายเป็นบ่อ","ชาวบ้านเอาข้าวเหนียวกับไก่ย่างมาเลี้ยงทั้งค่าย"],
 central:["ลิงจากพระปรางค์ขโมยผ้าพันมือไปหนึ่งม้วน","นักท่องเที่ยวมาถ่ายรูปหน้าค่ายแล้วขอลองเตะเป้า","เรือหางยาววิ่งผ่านเสียงดังกลางคลาส"],
 south:["ลมทะเลแรงจนป้ายค่ายเอียง","นักเรียนฝรั่งไปตากแดดจนผิวแดงทั้งตัว มาเรียนต่อไม่ไหว","ชาวประมงเอาปลาหมึกย่างมาฝากทั้งค่าย"],
 win:["{f}ชนะน็อกยกสอง คนในตลาดพูดถึงกันทั้งอาทิตย์","{f}ชนะคะแนนขาดลอยที่เวทีงานวัด","{f}ชนะไฟต์แรกในเวทีต่างจังหวัด"]};
function brLine(k,G,B,f){for(let i=0;i<6;i++){const t=brLine1(k,G,B,f);if(!(B.log||[]).slice(0,6).some(l=>l.t===t))return t;}return brLine1(k,G,B,f);}
function brLine1(k,G,B,f){const O=(B.ord||[]).filter(o=>o&&brEff(B,o.k)>.3).map(o=>o.k);const pool=k?BR_LINES[k]:Math.random()<.35&&O.length?BR_LINES[O[brRnd(O.length)]]:Math.random()<.35?BR_LINES[B.r]:BR_LINES.any;
  return pool[brRnd(pool.length)].replace("{f}",f?brName(f,B.r):"");}

/* ---------- events (one decision; unanswered → a neutral outcome) ---------- */
function brEvent(G,B){if((G.mail||[]).some(m=>m.ev==="br"&&!m.done&&!m.expired))return;const mgr=brStaff(B,"mgr"),best=(B.fighters||[]).slice().sort((a,b)=>b.sk-a.sk)[0],nm=RG[B.r].name,mn=mgr?brName(mgr,B.r):"คนในค่าย";
  const L=[];
  L.push(()=>{const amt=(2+brRnd(4))*10000*(brTrait(B,"mgr","sloppy")?1.4:1);return {k:"req",t:"ขอเบิกซ่อมของในค่าย",b:`${mn}เขียนมาว่ากระสอบกับเป้าเตะขาดหลายใบ ขออนุมัติซื้อใหม่ ${fmt(amt)} ถ้าไม่ซื้อ นักมวยกับนักเรียนจะบ่นกันแน่ครับ`,o:[["ok",`อนุมัติ ${fmt(amt)}`,amt],["no","ไม่อนุมัติ ใช้ของเดิมไปก่อน",0]],d:{amt}};});
  if(B.rep<15)L.push(()=>({k:"low",t:"ช่วงนี้คนรู้จักสาขาน้อย",b:`${mn}บอกว่าคนแถวนั้นยังไม่ค่อยรู้ว่ามีค่ายศิริชัยสาขา${nm} ถ้านักมวยหญิงจากค่ายหลักมาไลฟ์หรือมาออกงานสักครั้ง น่าจะช่วยได้มาก`,o:[["live","จะพาสาว ๆ ไปเยี่ยมเร็ว ๆ นี้ (ไปเยี่ยมครั้งหน้าชื่อเสียงขึ้นมากกว่าปกติ)",0],["no","ยังไม่ว่าง",0]]}));
  if(mgr&&now0(G)-(mgr.since||0)>20)L.push(()=>({k:"raise",t:`${mn}ขอขึ้นเงินเดือน`,b:`${mn}ทำงานที่สาขามาครึ่งปีแล้ว ขอขึ้นเงินเดือน 20% บอกว่ามีค่ายอื่นมาชวนอยู่เหมือนกัน`,o:[["ok",`ขึ้นให้ (+${fmt(Math.round(mgr.wage*.2/100)*100)}/สัปดาห์)`,0],["no","ขอโทษ ตอนนี้ยังขึ้นให้ไม่ได้",0]]}));
  if(best&&best.sk>=5)L.push(()=>({k:"poach",t:`ค่ายแถวนั้นอยากได้${brName(best,B.r)}`,b:`ค่ายใหญ่ใน${nm}มาทาบทาม${brName(best,B.r)} นักมวยเก่งที่สุดของสาขา เสนอค่าตัวให้เราสามหมื่น หรือเราจะให้โบนัสรั้งเธอไว้ก็ได้`,o:[["keep","ให้โบนัสรั้งไว้ ฿20,000",20000],["let","ปล่อยไป รับค่าตัว ฿30,000",0]],d:{fi:B.fighters.indexOf(best)}}));
  if((B.fac.class||0)>=2)L.push(()=>({k:"storm",t:"พายุเข้า หลังคาโรงยิมเสียหาย",b:`พายุเมื่อคืนพัดหลังคาโรงยิมสาขา${nm}เปิดไปครึ่งหนึ่ง ซ่อมด่วน ${fmt(40000)} หรือจะปล่อยไว้ก่อนก็ได้ แต่นักเรียนคงหายไปบ้าง`,o:[["ok",`ซ่อมเลย ${fmt(40000)}`,40000],["no","ปล่อยไว้ก่อน",0]]}));
  const e=L[brRnd(L.length)]();B.lastEv=gameWeek(G);
  addMail(G,{kind:"camp",ev:"br",r:B.r,ek:e.k,d:e.d||{},opts:e.o,from:`ค่ายศิริชัยสาขา${nm}`,title:e.t,body:e.b,exp:G.week+2});}
const now0=G=>gameWeek(G);
function brAnswer(G,m,k){const B=m.ek==="kid"?(brOf(G,brList(G)[0])||{}):brOf(G,m.r);if(!B||(m.ek!=="kid"&&!B.r)){m.done=true;m.res="สาขานี้ปิดไปแล้ว";return true;}const o=(m.opts||[]).find(x=>x[0]===k);if(k!=="def"&&!o)return false;if(o&&o[2]&&G.cash<o[2])return false;if(o&&o[2])G.cash-=o[2];
  const t=m.ek||"",mgr=brStaff(B,"mgr");let res="";
  if(t==="req"){if(k==="ok"){B.mood=Math.min(100,B.mood+12);res="อนุมัติแล้ว ทุกคนในสาขาดีใจ";brLog(B,"ได้ของซ้อมชุดใหม่ ทุกคนตื่นเต้นกันทั้งค่าย","good");}else{B.mood=Math.max(0,B.mood-(k==="def"?6:10));res="ไม่ได้ซื้อของใหม่ คนในสาขาบ่นกันนิดหน่อย";}}
  else if(t==="low"){if(k==="live"){B.wantLive=1;res="สาขารอสาว ๆ จากค่ายหลักไปเยี่ยม";}else{B.rep=Math.max(0,B.rep-1);res="สาขาค่อย ๆ หาคนมาเรียนเอง";}}
  else if(t==="raise"){if(!mgr)res="";else if(k==="ok"){mgr.wage=Math.round(mgr.wage*1.2/100)*100;mgr.since=gameWeek(G);res=`ขึ้นเงินเดือนแล้ว ${brName(mgr,B.r)}ตั้งใจทำงานต่อ`;}
    else if(Math.random()<(k==="def"?.5:.4)*(mgr.ally?.3:1)){res=`${brName(mgr,B.r)}ลาออกไปอยู่ค่ายอื่น`;brLog(B,res,"bad");delete B.staff.mgr;}else{mgr.since=gameWeek(G);res=`${brName(mgr,B.r)}บ่นนิดหน่อยแต่ยังอยู่ต่อ`;B.mood=Math.max(0,B.mood-4);}}
  else if(t==="poach"){const f=B.fighters[m.d&&m.d.fi];if(k==="keep"){if(f)f.loyal=1;res="ให้โบนัสแล้ว เธออยู่กับสาขาต่อ";}
    else{if(f){B.fighters.splice(B.fighters.indexOf(f),1);brGone(G,f);G.cash+=30000;}res=`ปล่อยไปแล้ว ได้ค่าตัว ${fmt(30000)}`;brLog(B,res,"bad");}}
  else if(t==="kid"){const r=k.startsWith("send_")?k.slice(5):null,B2=r&&brOf(G,r),D=m.d||{};
    if(B2&&(B2.fighters||[]).length<brDorm(B2)){const f={...D.o,sk:Math.round((2.6+Math.random())*10)/10,w:0,l:0,inj:0,joined:gameWeek(G),kid:1,loyal:1};B2.fighters.push(f);brLog(B2,`${D.nm} เด็กปั้นจากค่ายศิริชัย มาเป็นนักมวยของสาขา`,"good");res=`ส่ง${D.nm}ไปสาขา${RG[r].name}แล้ว`;m.done=true;m.res=res;return true;}
    if(B2){res="หอพักนักมวยสาขานั้นเต็ม ให้เรียนต่อที่ค่ายหลักไปก่อน";}else res=`${D.nm||""}เรียนต่อที่ค่ายหลัก`;}
  else if(t==="storm"){if(k==="ok"){res="ซ่อมหลังคาเรียบร้อย";}else{B.stu=Math.max(0,Math.round(B.stu*.8));B.mood=Math.max(0,B.mood-8);res="ยังไม่ได้ซ่อม นักเรียนหายไปบางส่วน";brLog(B,"หลังคารั่วหลังพายุ นักเรียนหายไปหลายคน","bad");}}
  m.done=true;m.res=res||"รับทราบ";return true;}


/* ---------- v1.92 phase 2 (Man): our own students who grew up in the camp ask to become fighters — send them to a branch ---------- */
function brKidOffer(G){const L=brList(G);if(!L.length||typeof students!=="function"||students(G)<15)return;const S=G.season||1;G.brKid=G.brKid||{};
  if((G.brKid[S]||0)>=2||(G.mail||[]).some(m=>m.ev==="br"&&m.ek==="kid"&&!m.done&&!m.expired))return;if(Math.random()>.05)return;
  G.brKid[S]=(G.brKid[S]||0)+1;const o={f:brRnd(400),k:brRnd(3),p:brRnd(3),home:"lampang"},yrs=3+brRnd(4),nm=typeof rgNm==="function"?rgNm(o,"lampang"):"";
  const opts=L.map(r=>{const B=G.branch[r],room=(B.fighters||[]).length<brDorm(B);return ["send_"+r,`ส่งไปสาขา${RG[r].name}${room?"":" (หอพักเต็ม)"}`,0];}).concat([["no","ให้เรียนต่อที่ค่ายหลักไปก่อน",0]]);
  addMail(G,{kind:"camp",ev:"br",ek:"kid",d:{o,nm},opts,from:"ครูแดง",title:`${nm}อยากเป็นนักมวย`,
    body:`${nm} มาเรียนคอร์สที่ค่ายเรามา ${yrs} ปีแล้ว ตอนนี้โตพอจะชกจริงได้ เขาบอกครูว่าอยากเป็นนักมวยของค่ายศิริชัย\n\nฝีมือยังไม่เท่าคนที่จ้างมา แต่ค่าจ้างครึ่งเดียว และเขารักค่ายเรามาก ส่งไปอยู่สาขาไหนดี?`,exp:G.week+3});}
/* ---------- once a year (week 45) the branch's best fighter goes for a provincial title in its region ---------- */
function brTitle(G,B){const F=(B.fighters||[]).filter(f=>!f.inj).sort((a,b)=>b.sk-a.sk)[0];if(!F||F.sk<4)return;const P=RG[B.r].prov,prov=P[brRnd(P.length)],D=ROAD_DEST[prov];
  const opp=5.2+Math.min(3,(G.season||1)*.15)+Math.random()*1.2,p=1/(1+Math.exp(-(F.sk+(B.fac.ring||0)*.3-opp)/.9)),won=Math.random()<p;
  if(won){(B.titles=B.titles||[]).push({season:G.season||1,prov,f:brName(F,B.r)});F.title=(F.title||0)+1;B.rep=Math.min(60,B.rep+8);G.rep=(G.rep||0)+1;
    brLog(B,`🏆 ${brName(F,B.r)}คว้าแชมป์จังหวัด${D?D.name:""}! ชื่อเสียงค่ายหลักขึ้นด้วย`,"good");
    addMail(G,{kind:"letter",from:`ค่ายศิริชัยสาขา${RG[B.r].name}`,title:`${brName(F,B.r)}ได้แชมป์จังหวัด${D?D.name:""}`,body:`ข่าวดีจากสาขา${RG[B.r].name}! ${brName(F,B.r)} นักมวยของสาขา ชนะศึกชิงแชมป์จังหวัด${D?D.name:""}ปีนี้\n\nคนทั้งจังหวัดรู้จักชื่อค่ายศิริชัยแล้ว · ชื่อเสียงสาขา +8 · ชื่อเสียงค่ายหลัก +1`});}
  else brLog(B,`${brName(F,B.r)}ไปชิงแชมป์จังหวัด${D?D.name:""} แพ้ในรอบชิง ปีหน้าว่ากันใหม่`,"");}
/* ---------- the monthly report (one letter for every branch) ---------- */
/* v1.91.479 (Man: "รายงานของสาขามาทุกเดือน ทางจดหมาย ถึงภาพรวมค่ายสาขา"): one letter a month with the whole picture of every branch —
   money (and against last month), students, fame, fighters and the standout, staff, buildings, orders, the month's notable news,
   and one plain tip — so the player only needs to open a branch when the letter says something is worth doing */
function brTip(G,B){const L=brLoc(B),need=k=>(B.fac[k]||0)<L.cap[k];
  if(!brStaff(B,"mgr"))return "ยังไม่มีผู้จัดการสาขา · จ้างแล้วตั้งคำสั่งได้ 2 ช่อง";
  if(!brStaff(B,"teacher"))return "ยังไม่มีครูสอนคอร์ส · จ้างแล้วคนจะมาเรียนเพิ่ม";
  if(!brStaff(B,"coach"))return "ยังไม่มีครูฝึก · จ้างแล้วจะมีนักมวยมาสมัคร";
  if(B.dem>brCap(B)&&need("class"))return "คนอยากเรียนล้น · ขยายลานสอนคอร์สจะได้ค่าเรียนเพิ่ม";
  if((B.fighters||[]).length>=brDorm(B)&&need("dorm"))return "หอพักเต็ม · สร้างเพิ่มจะได้นักมวยเพิ่ม";
  const H=B.hist||[];if(H.length>=2&&H.slice(-2).every(h=>h.inc-h.out<0))return "ขาดทุนสองเดือนติด · ลองตั้งคำสั่ง \"ประหยัดงบ\" หรือ \"คลาสเด็กราคาถูก\"";
  if(!(B.ord||[]).some(Boolean))return "ยังไม่ได้ตั้งคำสั่งแนวทาง · ตั้งไว้แล้วสาขาทำเองทุกสัปดาห์";
  return "ไม่มีอะไรต้องทำเดือนนี้ · ปล่อยให้สาขาเดินต่อได้เลย";}
function brMonthly(G){const L=brList(G);if(!L.length)return;const parts=[];let tot=0;const now=gameWeek(G);
  for(const r of L){const B=G.branch[r],M=B.mon,net=M.inc-M.out,prev=(B.hist||[]).slice(-1)[0];tot+=net;
    const repNow=Math.round(B.rep),dRep=prev?repNow-prev.rep:0;
    B.hist=(B.hist||[]).concat([{w:now,inc:M.inc,out:M.out,stu:B.stu,rep:repNow}]).slice(-12);
    const F=(B.fighters||[]).map(f=>({f,x:G.F[f.id]})).filter(o=>o.x),best=F.slice().sort((a,b)=>ovr(b.x.a)-ovr(a.x.a))[0],hurt=F.filter(o=>o.f.inj>0);
    const st=k=>{const s2=brStaff(B,k);return s2?`${brName(s2,r)} ${"★".repeat(s2.sk)}`:"ว่าง";},Lc=brLoc(B);
    const news=(B.log||[]).filter(l=>l.w>now-4&&l.tone).slice(0,2).map(l=>`  • ${l.t}`);
    parts.push([`━━ สาขา${RG[r].name} · ${Lc.n} ━━`,
      `เงิน: รับ ${fmt(M.inc)} · จ่าย ${fmt(M.out)} · ${net>=0?"กำไร":"ขาดทุน"} ${fmt(Math.abs(net))}${prev?` (เดือนก่อน ${fmt(prev.inc-prev.out)})`:""}`,
      `นักเรียน ${B.stu}/${brCap(B)} · ชื่อเสียง ${repNow}${dRep?` (${dRep>0?"+":""}${dRep})`:""} · ขวัญกำลังใจ ${Math.round(B.mood)}`,
      `นักมวย ${F.length}/${brDorm(B)} · เดือนนี้ชนะ ${M.w} แพ้ ${M.l}${best?` · เด่น: ${best.x.name} Lv.${best.x.lvl} (${best.x.rec.w}-${best.x.rec.l})`:""}${hurt.length?` · เจ็บ: ${hurt.map(o=>o.x.name).join(", ")}`:""}`,
      `ทีมงาน: ผู้จัดการ ${st("mgr")} · ครูฝึก ${st("coach")} · ครูสอนคอร์ส ${st("teacher")}`,
      `อาคาร: ${Object.entries(BR_FAC).map(([k,Fx])=>`${Fx.n} ${B.fac[k]||0}/${Lc.cap[k]}`).join(" · ")}`,
      `คำสั่ง: ${(B.ord||[]).filter(Boolean).map(o=>BR_ORD[o.k].n).join(", ")||"ยังไม่ได้ตั้ง"}`,
      ...(news.length?["เรื่องเด่นเดือนนี้:",...news]:[]),
      `แนะนำ: ${brTip(G,B)}`].join("\n"));
    B.mon={inc:0,out:0,w:0,l:0};}
  addMail(G,{kind:"letter",from:"ค่ายศิริชัย · ฝ่ายสาขา",title:`รายงานสาขาประจำเดือน · ${tot>=0?"กำไร":"ขาดทุน"} ${fmt(Math.abs(tot))}`,body:parts.join("\n\n")+`\n\nรวมทุกสาขาเดือนนี้ ${tot>=0?"กำไร":"ขาดทุน"} ${fmt(Math.abs(tot))} · เปิดดูสาขาได้ที่ ค่าย ▸ ธุรกิจ ▸ สาขา`,brRep:1});}

/* ---------- scenes: the land tour and the visits ---------- */
const brGuide=r=>RG_CID0[r];
function brTourScene(G,r){const cid=brGuide(r),me=cid?{n:cid,l:"casual"}:{n:"npc",who:RG[r].champ},/* v1.92: the champion's own portrait even before she has a G.F record */L=BR_LOC[r],bg=BR_BG[r];
  return [{n:"nar",bg,t:`${RG[r].champ}รับปากว่าจะพาไปดูที่ดินสำหรับเปิดค่ายศิริชัยสาขา${RG[r].name} รถตระเวนดูกันทั้งวัน`},
   {...me,t:r==="north"?"ดูไว้สามที่เจ้า แต่ละที่ดีคนละแบบ ผู้จัดการเลือกเอาเน้อ":r==="isan"?"ข้อยไปเล็งไว้ให้สามที่เด้อ แต่ละที่ดีคนละแบบ":r==="south"?"พาไปดูสามที่แหละ แต่ละที่ดีคนละอย่าง":"ฉันคัดไว้ให้สามที่ค่ะ แต่ละที่ดีคนละแบบ"},
   ...L.map(l=>({...me,t:`${l.n}… ${l.tip}`})),
   {n:"nar",bg,t:"ตกเย็นทุกคนนั่งกินข้าวด้วยกัน แผนที่สามจุดวางอยู่กลางโต๊ะ เลือกทำเลได้ที่ ค่าย ▸ สาขา"}];}
const BR_VISIT=[
 {k:"live",bg:null,s:(g,B,mn)=>[["nar",`${g}ไลฟ์จากหน้าค่ายสาขา เด็กแถวนั้นมามุงจนแน่นซอย`],["g","สวัสดีค่ะทุกคน วันนี้มาเยี่ยมค่ายศิริชัยสาขา${RG[B.r].name}กัน!"],["nar","ยอดคนดูขึ้นเรื่อย ๆ จนผู้จัดการต้องออกมาแจกใบสมัครหน้าค่าย"]],rep:4},
 {k:"kid",s:(g,B)=>[["nar",`เด็กประถมคนหนึ่งท้า${g}เตะเป้าแข่งกัน`],["g","มาเลย! ถ้าเตะแรงกว่าพี่ พี่เลี้ยงไอติมทั้งคลาส"],["nar",`${g}แกล้งเตะเบาให้เด็กชนะ เด็กทั้งคลาสวิ่งไปร้านไอติมพร้อมกัน`]],mood:6},
 {k:"food",s:(g,B)=>[["nar",B.r==="north"?"ผู้จัดการพาไปกินข้าวซอยร้านดังหน้าค่าย":B.r==="isan"?"ชาวบ้านยกส้มตำปูปลาร้ากับไก่ย่างมาเลี้ยงต้อนรับ":B.r==="south"?"ผู้จัดการพาไปกินขนมจีนแกงใต้เผ็ดจนหูอื้อ":"ผู้จัดการพาไปกินก๋วยเตี๋ยวเรือริมน้ำ"],["g","อร่อยมาก… แต่เผ็ดมาก! ขอน้ำอีกแก้วค่ะ"],["nar","ทุกคนหัวเราะกันทั้งโต๊ะ"]],bond:1},
 {k:"teach",s:(g,B)=>[["nar",`ครูฝึกของสาขาขอให้${g}ช่วยสาธิตท่าให้นักมวยสาขาดู`],["g","ท่านี้ต้องลงน้ำหนักที่ขาหลังนะ ลองตามพี่ช้า ๆ ก่อน"],["nar","นักมวยสาขาตั้งใจดูไม่กะพริบตา แล้วซ้อมตามจนค่ำ"]],fi:.3},
 {k:"rain",s:(g,B)=>[["nar","ฝนตกหนักจนไฟดับทั้งค่าย"],["g","ไม่เป็นไร ซ้อมใต้ไฟฉายก็ได้ เหมือนตอนค่ายเราเพิ่งเริ่มเลย"],["nar","ทั้งค่ายเปิดไฟฉายมือถือ ซ้อมกันต่อจนฝนหยุด"]],mood:8},
 {k:"walk",s:(g,B)=>[["nar",`ตกเย็น${g}ชวนเดินเล่นรอบสาขา`],["g","ไม่คิดเลยนะว่าค่ายเล็ก ๆ ของปู่ จะมีสาขาไกลขนาดนี้"],["g","…ขอบคุณที่พามาด้วยนะ"]],bond:2}];
function brVisitScene(G,B,gid){const f=G.F[gid],g=f?f.name:"",mgr=brStaff(B,"mgr"),mn=mgr?brName(mgr,B.r):"",V=B.wantLive?BR_VISIT[0]:BR_VISIT[brRnd(BR_VISIT.length)],bg=BR_BG[B.r];
  const st=[{n:"nar",bg,t:`${g}กับผู้จัดการค่ายเดินทางไปเยี่ยมค่ายศิริชัยสาขา${RG[B.r].name}`},...V.s(g,B,mn).map(([w,t])=>w==="g"?{n:gid,l:"casual",t}:{n:"nar",t})];return {st,V};}
function brVisit(G,r,gid,done){const B=brOf(G,r),f=G.F[gid];if(!B||!f||G.cash<BR_VISIT_COST||gameWeek(G)-(B.lastVisit||-99)<BR_VISIT_GAP)return false;G.cash-=BR_VISIT_COST;B.lastVisit=gameWeek(G);
  const {st,V}=brVisitScene(G,B,gid),live=B.wantLive;B.wantLive=0;
  B.rep=Math.min(60,B.rep+3+(live?6:0)+(V.rep||0));B.mood=Math.min(100,B.mood+10+(V.mood||0));if(V.fi)for(const f of B.fighters||[]){const x=brReal(G,B,f);for(const k in x.a)x.a[k]=Math.min(20,x.a[k]+V.fi);f.sk=brSk(x);}
  if(typeof add==="function"){add(G,gid,"bond",2+(V.bond||0));add(G,gid,"morale",4);}
  brLog(B,`${f.name}กับผู้จัดการมาเยี่ยมสาขา ทุกคนในค่ายดีใจกันมาก`,"good");
  playScene(st,()=>{save();done&&done();},{bg:BR_BG[r],look:"casual"});return true;}

/* ---------- the page: ค่าย ▸ สาขา ---------- */
function brTabBtn(cs){return brShow(G)?`<button data-act="csub" data-v="branch" aria-pressed="${cs==="branch"}"><i class="cico">🏘</i>สาขา</button>`:"";}
function brHTML(){const L=brList(G),sel=L.includes(UI.brSel)?UI.brSel:L[0],open=RG_ORDER.filter(r=>brCanOpen(G,r)),pick=UI.brPick&&brCanOpen(G,UI.brPick)?UI.brPick:null;
  const tabs=L.length>1?`<div class="seg sm brsel">${L.map(r=>`<button data-act="brsel" data-v="${r}" aria-pressed="${r===sel}">${RG[r].name}</button>`).join("")}</div>`:"";
  return `<section class="px card cpane on brpage"><h3>สาขาย่อย</h3>
   <p class="meta">ค่ายศิริชัยสาขาต่างภาค เดินเองด้วยคนที่จ้างไว้และคำสั่งที่ตั้งไว้ · ไม่ต้องดูแลทุกสัปดาห์ · มีรายงานทุกเดือนในตู้จดหมาย</p>
   ${pick?brPickHTML(pick):""}
   ${open.length&&!pick?`<div class="bropen">${open.map(r=>`<div class="item nw"><div><div class="t">เปิดสาขา${RG[r].name}</div><div class="meta">${RG[r].champ}จะพาไปดูที่ดินสามทำเล · ราคาที่ดิน ${fmt(Math.min(...BR_LOC[r].map((l,i)=>brLandC(r,i))))}–${fmt(Math.max(...BR_LOC[r].map(l=>l.c)))}</div></div><button class="btn sm gold" data-act="brtour" data-v="${r}">ไปดูที่ดิน</button></div>`).join("")}</div>`:""}
   ${!L.length&&!open.length?`<p class="meta center">จบเรื่องราวของภาคไหน (📜 ในหน้าศึกสี่ภาค) แชมป์ภาคนั้นจะชวนเปิดสาขา</p>`:""}
   ${RG_ORDER.filter(r=>!brOf(G,r)&&!brCanOpen(G,r)).length&&L.length+open.length?`<p class="meta">🔒 ${RG_ORDER.filter(r=>!brOf(G,r)&&!brCanOpen(G,r)).map(r=>RG[r].name).join(" · ")} · จบเรื่องราวของภาคนั้นก่อน (📜 ในหน้าศึกสี่ภาค)</p>`:""}
   </section>${sel?tabs+brOneHTML(brOf(G,sel)):""}`;}
function brPickHTML(r){const cid=brGuide(r);return `<div class="brpick"><p class="meta"><b>เลือกทำเลสาขา${RG[r].name}</b> · เลือกแล้วย้ายไม่ได้</p>${BR_LOC[r].map((l,i)=>`<div class="item nw brloc"><div><div class="t">${l.n}</div>
   <div class="meta">“${l.tip}” <i>— ${RG[r].champ}</i></div>${brLandC(r,i)<l.c?`<div class="meta goldt">ราคาพิเศษ · ที่ดินผืนนี้มาจากเรื่องที่ค่ายช่วยไว้</div>`:""}<div class="meta">คนอยากเรียน ${l.dem>=1.3?"มาก":l.dem>=.9?"ปานกลาง":"น้อย"} · ค่าบำรุง ${l.up>=1.3?"แพง":l.up>=.9?"กลาง ๆ":"ถูก"} · ลานสอนสูงสุดระดับ ${l.cap.class} · หอพักนักมวยสูงสุดระดับ ${l.cap.dorm}${l.tour>=1.2?" · นักท่องเที่ยวเยอะ":""}</div></div>
   <button class="btn sm gold" data-act="brbuy" data-v="${r}" data-k="${i}" ${G.cash<brLandC(r,i)?"disabled":""}>ซื้อ ${fmt(brLandC(r,i))}${brLandC(r,i)<l.c?` <s>${fmt(l.c)}</s>`:""}</button></div>`).join("")}<button class="btn sm ghost" data-act="brpickno">ไว้ก่อน</button></div>`;}
function brOneHTML(B){const r=B.r,L=brLoc(B),sub=UI.brSub||"over",now=gameWeek(G),cv=now-(B.lastVisit||-99)>=BR_VISIT_GAP,x=B.last||{};
  const head=`<section class="px card camphead brhead" style="background-image:linear-gradient(90deg,rgba(20,16,32,.95),rgba(20,16,32,.55)),url(${ASSET}${BR_IMG[r]})"><div>
    <span class="pill gold">สาขา${RG[r].name}</span><h3>${L.n}</h3>
    <p class="meta">ชื่อเสียงสาขา <b>${Math.round(B.rep)}</b> · ขวัญกำลังใจ <b>${Math.round(B.mood)}</b> · นักเรียน <b>${B.stu}/${brCap(B)}</b>${B.dem>brCap(B)?" (คนอยากเรียนล้น)":""} · นักมวย <b>${(B.fighters||[]).length}/${brDorm(B)}</b></p>
    <p class="meta">สัปดาห์ที่แล้ว รับ ${fmt(x.inc||0)} · จ่าย ${fmt(x.out||0)} · <b class="${(x.inc||0)-(x.out||0)<0?"neg":"pos"}">${fmt((x.inc||0)-(x.out||0))}</b></p>
    <button class="btn sm gold" data-act="brvisitpick" data-v="${r}" ${!cv||G.cash<BR_VISIT_COST?"disabled":""}>${cv?`💖 พาสาว ๆ ไปเยี่ยม ${fmt(BR_VISIT_COST)}`:`ไปเยี่ยมได้อีก ${BR_VISIT_GAP-(now-B.lastVisit)} สัปดาห์`}</button>${B.wantLive?` <span class="pill">สาขารอไลฟ์อยู่</span>`:""}</div></section>`;
  const vp=UI.brVisit===r?`<section class="px card"><p class="meta"><b>พาใครไปด้วย</b></p><div class="brgirls">${roster(G).filter(f=>!f.injury&&G.F[f.id]).slice(0,10).map(f=>`<button class="btn sm" data-act="brvisit" data-v="${r}" data-k="${f.id}">${esc(f.name)}</button>`).join("")}</div><button class="btn sm ghost" data-act="brvisitno">ยกเลิก</button></section>`:"";
  const seg=`<div class="seg subtabs brsubs">${[["over","ภาพรวม"],["people","คน"],["ord","คำสั่ง"],["log","บันทึก"]].map(([k,n])=>`<button data-act="brsub" data-v="${k}" aria-pressed="${sub===k}">${n}</button>`).join("")}</div>`;
  let body="";
  if(sub==="over"){const H=(B.hist||[]).slice(-6);
    body=`<section class="px card"><h3>สิ่งปลูกสร้าง</h3><div class="facs">${Object.entries(BR_FAC).map(([k,F])=>{const l=B.fac[k]||0,m=L.cap[k];
      return `<div class="item fac"><div><div class="t">${F.n} <span class="pips">${Array.from({length:m},(_,i)=>`<i class="${i<l?"on":""}"></i>`).join("")}</span></div><div class="meta">${F.d}</div></div>${l<m?`<button class="btn sm gold" data-act="brfac" data-v="${r}" data-k="${k}" ${G.cash<F.c[l]?"disabled":""}>${fmt(F.c[l])}</button>`:'<span class="pill green">สูงสุด</span>'}</div>`;}).join("")}</div>
      <p class="meta">ทำเลนี้อัปได้สูงสุดตามจุดที่เห็น · ลงทุนไปแล้วรวม ${fmt(B.spent||0)}</p></section>
     <section class="px card" data-brs="money"><h3>การเงินสัปดาห์ที่แล้ว</h3>
      <div class="kv-row"><span>ค่าเรียน ${B.stu} คน × ${fmt(x.fee||0)}</span><b class="num pos">+${fmt((x.inc||0)-(x.purse||0))}</b></div>
      <div class="kv-row"><span>เงินรางวัลนักมวยสาขา</span><b class="num pos">+${fmt(x.purse||0)}</b></div>
      <div class="kv-row"><span>ค่าจ้างครูและนักมวย</span><b class="num neg">−${fmt(x.wages||0)}</b></div>
      <div class="kv-row"><span>ค่าบำรุงสาขา${x.ords?" + ค่าคำสั่ง":""}</span><b class="num neg">−${fmt((x.up||0)+(x.ords||0))}</b></div>
      ${(B.titles||[]).length?`<p class="meta">🏆 แชมป์จังหวัด: ${B.titles.map(t=>`${esc(t.f)} (${esc(ROAD_DEST[t.prov]?ROAD_DEST[t.prov].name:"")} ปี ${t.season})`).join(" · ")}</p>`:""}
      ${H.length?`<p class="meta">รายเดือน: ${H.map(h=>`<b class="${h.inc-h.out<0?"neg":"pos"}">${fmt(h.inc-h.out)}</b>`).join(" · ")}</p>`:""}</section>`;}
  if(sub==="people"){const hr=UI.brHire;
    body=`<section class="px card" data-brs="staff"><h3>คนในสาขา</h3>${Object.entries(BR_ROLE).map(([k,R])=>{const s=brStaff(B,k),T=s&&BR_TRAIT[k].find(t=>t.k===s.tr);
      return `<div class="item nw"><div><div class="t">${R.n}${s?` · ${esc(brName(s,r))} ${"★".repeat(s.sk)}${"☆".repeat(5-s.sk)}`:` · <span class="goldt">ว่าง</span>`}</div><div class="meta">${s?`${T?`<b>${T.n}</b> ${T.d} · `:""}ค่าจ้าง ${fmt(s.wage)}/สัปดาห์`:R.d}</div></div>
       <div class="brbtns">${s?`<button class="btn sm ghost" data-act="brfire" data-v="${r}" data-k="${k}">ให้ออก</button>`:""}<button class="btn sm ${s?"":"gold"}" data-act="brhireopen" data-v="${k}">${s?"หาคนใหม่":"จ้างคน"}</button></div></div>
       ${hr===k?`<div class="brcand">${brCand(G,B,k).map((c,i)=>{const T2=BR_TRAIT[k].find(t=>t.k===c.tr);return `<div class="item nw"><div><div class="t">${esc(brName(c,r))} ${"★".repeat(c.sk)}${"☆".repeat(5-c.sk)}</div><div class="meta"><b>${T2.n}</b> ${T2.d} · ค่าจ้าง ${fmt(c.wage)}/สัปดาห์</div></div><button class="btn sm gold" data-act="brhire" data-v="${r}" data-k="${k}" data-i="${i}" ${G.cash<BR_HIRE?"disabled":""}>จ้าง (${fmt(BR_HIRE)})</button></div>`;}).join("")||`<p class="meta">ยังไม่มีคนมาสมัครเพิ่ม รออีกสักสองสามสัปดาห์</p>`}<p class="meta">คนที่มาสมัครเปลี่ยนทุก 4 สัปดาห์ · ชื่อเสียงค่ายหลักยิ่งสูง ยิ่งมีคนเก่งมาสมัคร</p></div>`:""}`;}).join("")}</section>
     <section class="px card" data-brs="fighters"><h3>นักมวยสาขา ${(B.fighters||[]).length}/${brDorm(B)}</h3>${(B.fighters||[]).length?(B.fighters||[]).slice().sort((a,b)=>b.sk-a.sk).map(f=>{const x=brReal(G,B,f);return `<div class="item nw rkrow"><div class="l"><button class="rkface" data-act="fighter" data-id="${x.id}" aria-label="${esc(x.name)}">${faceImg(x)}</button><div><div class="t"><button class="linkbtn" data-act="fighter" data-id="${x.id}">${esc(x.name)}</button> <span class="meta">Lv.${x.lvl}</span>${f.kid?` <span class="pill">เด็กปั้น</span>`:""}${f.title?` <span class="pill gold">🏆×${f.title}</span>`:""}${f.inj?` <span class="pill red">เจ็บ ${f.inj} สัปดาห์</span>`:""}</div><div class="meta">${styleOf(x.a)} · ${rec(x)} · ${formHTML(x)}</div></div></div></div>`;}).join(""):`<p class="meta">${brStaff(B,"coach")?(brDorm(B)?"ครูฝึกกำลังหานักมวยมาเข้าค่าย":"สร้างหอพักนักมวยก่อน ถึงจะมีนักมวยมาอยู่"):"จ้างครูฝึกก่อน ครูจะหานักมวยมาเข้าค่ายให้"}</p>`}</section>`;}
  if(sub==="ord"){const n=brSlots(B);
    body=`<section class="px card" data-brs="ord"><h3>คำสั่งแนวทางค่าย</h3><p class="meta">สาขาทำตามทุกสัปดาห์ · ผลขึ้นเต็มใน 6 สัปดาห์</p>
      ${Array.from({length:n},(_,i)=>{const o=(B.ord||[])[i];return `<div class="brslot"><div class="t">ช่อง ${i+1}: ${o?`<b>${BR_ORD[o.k].n}</b> <small class="meta">ผล ${Math.round(brEff(B,o.k)*100)}%</small>`:"<span class=\"meta\">ยังไม่ได้ตั้ง</span>"}</div>
       <div class="seg sm brords">${Object.entries(BR_ORD).map(([k,O])=>{const used=(B.ord||[]).some((x,j)=>x&&x.k===k&&j!==i),lock=k==="foreign"&&!brTrait(B,"teacher","eng");return `<button data-act="brord" data-v="${r}" data-k="${k}" data-i="${i}" aria-pressed="${!!(o&&o.k===k)}" ${used||lock?"disabled":""} title="${O.d}">${O.n}</button>`;}).join("")}${o?`<button data-act="brord" data-v="${r}" data-k="" data-i="${i}">ล้าง</button>`:""}</div></div>`;}).join("")}
      <div class="brordhelp">${Object.values(BR_ORD).map(O=>`<p class="meta"><b>${O.n}</b> ${O.d}</p>`).join("")}</div></section>`;}
  if(sub==="log")body=`<section class="px card" data-brs="log"><h3>บันทึกสาขา</h3>${(B.log||[]).map(l=>`<p class="brlog ${l.tone}"><small>ปี ${Math.ceil(l.w/52)} สัปดาห์ ${((l.w-1)%52)+1}</small> ${esc(l.t)}</p>`).join("")||`<p class="meta">ยังไม่มีเรื่องอะไร</p>`}</section>`;
  return head+vp+seg+body;}

if(typeof ACT!=="undefined")Object.assign(ACT,{
  brsel:d=>{UI.brSel=d.v;UI.brHire=null;UI.brVisit=null;render();},
  brsub:d=>{UI.brSub=d.v;UI.brHire=null;render();},
  brtour:d=>{const r=d.v;if(!brCanOpen(G,r))return;playScene(brTourScene(G,r),()=>{UI.tab="camp";UI.csub="branch";UI.brPick=r;render();},{bg:BR_BG[r],look:"casual"});},
  brpickno:()=>{UI.brPick=null;render();},
  brbuy:d=>{if(brBuy(G,d.v,+d.k)){UI.brPick=null;UI.brSel=d.v;UI.brSub="people";AU.sfx("build");save();toast(`เปิดค่ายศิริชัยสาขา${RG[d.v].name}แล้ว · จ้างคนและตั้งคำสั่งได้เลย`);}else toast("เงินไม่พอ");render();},
  brfac:d=>{if(brFacBuy(G,d.v,d.k)){AU.sfx("build");save();}else toast("เงินไม่พอ");render();},
  brhireopen:d=>{UI.brHire=UI.brHire===d.v?null:d.v;render();},
  brhire:d=>{if(brHire(G,d.v,d.k,+d.i)){UI.brHire=null;save();toast("จ้างแล้ว");}else toast("เงินไม่พอ");render();},
  brfire:d=>{if(brFire(G,d.v,d.k))save();render();},
  brord:d=>{if(brOrdSet(G,d.v,+d.i,d.k||null))save();render();},
  brvisitpick:d=>{UI.brVisit=UI.brVisit===d.v?null:d.v;render();},
  brvisitno:()=>{UI.brVisit=null;render();},
  brvisit:d=>{UI.brVisit=null;if(!brVisit(G,d.v,d.k,()=>render()))toast("ยังไปเยี่ยมไม่ได้");render();}});

/* the week runs inside the chapter's own weekly step */
if(typeof REGION!=="undefined"&&!REGION.__br){REGION.__br=1;const w0=REGION.weekly;REGION.weekly=function(G){w0.call(this,G);try{brWeekly(G);}catch(e){console.error(e);}};}

/* v1.91.477 (Man): "กดดู แล้วป๊อปอัพสาขานั้นขึ้นมาให้เห็นทั้งภาพ มีแทปย่อย อัพเกรด บุคลากร นักมวย รายรับรายจ่าย"
   The branch page is a short list of cards; tapping one opens the branch in a pop-up: the camp drawn by the same renderer as our
   own camp (it grows with the branch's buildings), the key numbers, and four tabs. The old sections are reused inside the tabs. */
const BR_FX={class:l=>l?`รับนักเรียน ${l*10} คน`:"ยังไม่ได้สร้าง",ring:l=>l?`ชนะง่ายขึ้น · ชื่อเสียงขึ้นเร็ว (ระดับ ${l})`:"ยังไม่ได้สร้าง",yard:l=>l?`นักมวยเก่งเร็วขึ้น (ระดับ ${l})`:"ยังไม่ได้สร้าง",dorm:l=>l?`นักมวยอยู่ได้ ${l*2} คน`:"ยังไม่ได้สร้าง"};
const BR_IC={class:"🏫",ring:"🥊",yard:"💪",dorm:"🏠"};
/* a stand-in game state the camp renderer can read: the branch's buildings as our camp's */
function brArtG(B){const f=B.fac||{};return {seed:(G.seed||1)+B.r.length*97,season:G.season,week:G.week,rep:B.rep||0,flags:{},F:{},honors:[],decor:{},
  fac:{classroom:Math.min(10,(f.class||0)*2),ring:Math.min(2,f.ring||0),gym:Math.min(3,f.yard||0),dorm:Math.min(5,f.dorm||0),brand:B.rep>=40?3:B.rep>=20?2:B.rep>=8?1:0,kitchen:f.dorm?1:0}};}
{const m0=typeof mountCanvases==="function"?mountCanvases:null;if(m0)mountCanvases=function(){m0.apply(this,arguments);
  document.querySelectorAll("canvas[data-brcamp]").forEach(cv=>{const B=brOf(G,cv.dataset.brcamp);if(!B)return;const x=cv.getContext("2d"),AG=brArtG(B);
    LOOPS.add(t=>{if(!cv.isConnected)return;x.clearRect(0,0,cv.width,cv.height);try{if(typeof campArt!=="function"||campArt(x,AG,t)===false)cv.classList.add("brcv-fb");}catch(e){cv.classList.add("brcv-fb");}});});
  if(typeof startLoops==="function")startLoops();};}
function brNet(B){const x=B.last||{};return (x.inc||0)-(x.out||0);}
function brListHTML(){const L=brList(G),open=RG_ORDER.filter(r=>brCanOpen(G,r)),pick=UI.brPick&&brCanOpen(G,UI.brPick)?UI.brPick:null;
  return `<section class="px card cpane on brpage"><h3>สาขา ${L.length}/4</h3>${pick?brPickHTML(pick):""}
   <div class="brcards">${L.map(r=>{const B=brOf(G,r),n=brNet(B);return `<button class="brcard" data-act="bropen" data-v="${r}" style="background-image:linear-gradient(180deg,rgba(20,16,32,.1),rgba(20,16,32,.92)),url(${ASSET}${BR_IMG[r]})">
     <b>สาขา${RG[r].name}</b><span>${brLoc(B).n}</span><span class="meta">นักมวย ${(B.fighters||[]).length} · นักเรียน ${B.stu||0} · <b class="${n<0?"neg":"pos"}">${fmt(n)}/สัปดาห์</b></span></button>`;}).join("")}
    ${open.filter(r=>r!==pick).map(r=>`<button class="brcard new" data-act="brtour" data-v="${r}"><b>+ เปิดสาขา${RG[r].name}</b><span class="meta">${RG[r].champ}พาไปดูที่ดิน</span></button>`).join("")}</div>
   ${!L.length&&!open.length?`<p class="meta center">${brFinal(G)?"จบเรื่องราวของภาคไหน แชมป์ภาคนั้นจะชวนเปิดสาขา":"🔒 เปิดสาขาได้หลังชนะศึกนาคาลีก"}</p>`:""}</section>`;}
function brModalHTML(r){const B=brOf(G,r);if(!B)return "";const L=brLoc(B),t=UI.brTab||"fac",now=gameWeek(G),cv=now-(B.lastVisit||-99)>=BR_VISIT_GAP,n=brNet(B);
  const pieces=sub=>{const o=UI.brSub;UI.brSub=sub;const h=brOneHTML(B);UI.brSub=o;return h;};
  const sec=(h,mark)=>{const i=h.indexOf(mark);if(i<0)return "";const s=h.lastIndexOf("<section",i);const e=h.indexOf("</section>",i);return h.slice(s,e+10);};
  let body="";
  if(t==="fac")body=`<div class="fcards">${Object.entries(BR_FAC).map(([k,F])=>{const l=B.fac[k]||0,m=L.cap[k],c=l<m?F.c[l]:null;
     return `<div class="fcard ${l>=m?"max":""}"><div class="fc-top"><i class="fc-ic">${BR_IC[k]}</i><div class="fc-n"><b>${F.n}</b><span class="meta"><span class="pips">${Array.from({length:m},(_,i)=>`<i class="${i<l?"on":""}"></i>`).join("")}</span> ระดับ ${l}/${m}</span></div></div>
      <div class="fc-fx"><div><small>ตอนนี้</small><span>${BR_FX[k](l)}</span></div>${l<m?`<div class="nx"><small>ระดับ ${l+1}</small><span>${BR_FX[k](l+1)}</span></div>`:""}</div>
      <div class="fc-foot"><span></span>${c!=null?`<button class="btn sm gold" data-act="brfac" data-v="${r}" data-k="${k}" ${G.cash<c?"disabled":""}>${fmt(c)}</button>`:'<span class="pill green">สูงสุด</span>'}</div></div>`;}).join("")}</div>`;
  if(t==="staff"){const P=pieces("people");body=sec(P,'data-brs="staff"')+pieces("ord").replace(/^[\s\S]*?(<section class="px card" data-brs="ord">)/,"$1").replace(/<div class="seg subtabs brsubs">[\s\S]*?<\/div>/,"");body=body.slice(0,body.lastIndexOf("</section>")+10);}
  if(t==="fighters")body=sec(pieces("people"),'data-brs="fighters"')||`<p class="meta center">ยังไม่มีนักมวย</p>`;
  if(t==="money"){const O=pieces("over");body=sec(O,'data-brs="money"')+sec(pieces("log"),'data-brs="log"');}
  return `<div class="brmodal"><div class="brart"><canvas class="brcv" width="640" height="360" data-brcamp="${r}" style="background-image:url(${ASSET}${BR_IMG[r]})" aria-label="ภาพค่ายสาขา${RG[r].name}"></canvas>
    <div class="brart-t"><span class="pill gold">สาขา${RG[r].name}</span><b>${L.n}</b></div></div>
   <div class="brstats"><div><small>ชื่อเสียง</small><b>${Math.round(B.rep)}</b></div><div><small>นักเรียน</small><b>${B.stu||0}/${brCap(B)}</b></div><div><small>นักมวย</small><b>${(B.fighters||[]).length}/${brDorm(B)}</b></div><div><small>ต่อสัปดาห์</small><b class="${n<0?"neg":"pos"}">${fmt(n)}</b></div></div>
   <button class="btn sm gold brvisitbtn" data-act="brvisitpick" data-v="${r}" ${!cv||G.cash<BR_VISIT_COST?"disabled":""}>${cv?`💖 พาสาว ๆ ไปเยี่ยม ${fmt(BR_VISIT_COST)}`:`ไปเยี่ยมได้อีก ${BR_VISIT_GAP-(now-B.lastVisit)} สัปดาห์`}</button>
   ${UI.brVisit===r?`<div class="brgirls">${roster(G).filter(f=>!f.injury).slice(0,10).map(f=>`<button class="btn sm" data-act="brvisit" data-v="${r}" data-k="${f.id}">${esc(f.name)}</button>`).join("")}<button class="btn sm ghost" data-act="brvisitno">ยกเลิก</button></div>`:""}
   <div class="seg subtabs brtabs">${[["fac","อาคาร"],["staff","บุคลากร"],["fighters","นักชก"],["money","การเงิน"]].map(([k,nm])=>`<button data-act="brtab" data-v="${k}" aria-pressed="${t===k}">${nm}</button>`).join("")}</div>
   <div class="brbody">${body}</div></div>`;}
if(typeof ACT!=="undefined")Object.assign(ACT,{
  bropen:d=>{UI.brSel=d.v;UI.brTab=UI.brTab||"fac";UI.modal={type:"branch",r:d.v};render();},
  brtab:d=>{UI.brTab=d.v;UI.brHire=null;render();}});
{const b0=brHTML;brHTML=function(){return brListHTML();};}

if(typeof POP_DYN!=="undefined")POP_DYN.br_open=G=>{const L=RG_ORDER.filter(r=>brCanOpen(G,r));if(!L.length)return null;
  return {ic:"🏘",t:"ใหม่! ค่ายสาขา",d:`ชนะศึกนาคาลีกแล้ว ชื่อค่ายศิริชัยดังทั้งประเทศ · ครอบครัวแชมป์ที่เคยช่วยไว้เตรียมที่ดินรออยู่ (${L.map(r=>RG[r].name).join(" · ")}) · สาขาเดินเองด้วยคนที่จ้าง มีรายงานมาทางจดหมายทุกเดือน`,res:"ไปดูที่ดินได้ที่ ค่าย ▸ ธุรกิจ ▸ สาขา"};};

// ================= v1.92 (hidden with the regional chapter) มหากาพย์สี่ภาค — the regions' stories beside the cups =================
/* Man (9 Dec 2026): each region's trouble keeps going after the off-schedule fight — the camp goes back to provinces it already
   holds the belt of (local trips) to chase the enemy's network, one province at a time, collects four clues, then a big clash,
   then the champion (or her family) asks us to open a branch there. Not needed for the cups; needed for that region's branch.
   Rules: old story stays · the epic fixes outside trouble (gangs, sasaeng, contracts), hearts stay in the champions' own chapters ·
   never rewrite a past · works whether or not the champion has joined · no new portraits (narration, phones, existing faces).
   Spec: claude/regional-epic-plan.md (v2). */

/* foes: the existing gang sprites under new names */
if(typeof QK!=="undefined")Object.assign(QK,{
  ep_n1:{fst:"pressure",name:"ลูกน้องจินหลงคุมบ่อนริมโขง",sprite:"rg_jinlong1",lvl:-.8,tilt:{punch:1.5,power:1,iq:-1.5},color:"#3c6e5a",grp:"gang"},
  ep_n2:{fst:"power",name:"นักเลงเสื้อหนังของจินหลง",sprite:"rg_jinlong1",lvl:-.5,tilt:{power:2,punch:1,speed:-1},color:"#2f5546",grp:"gang"},
  ep_n3:{fst:"inside",name:"ลูกน้องคนสนิทของจินหลง",sprite:"rg_jinlong1",lvl:-.3,tilt:{knee:1.5,clinch:1.5,iq:-1},color:"#2f5546",grp:"gang"},
  ep_n4:{fst:"counter",name:"ยามโรงงานเซรามิก",sprite:"rg_jinlong1",lvl:-.2,tilt:{guard:1.5,counter:1},color:"#3c6e5a",grp:"gang"},
  ep_n5:{fst:"power",name:"นักมวยรับจ้างของนายใหญ่",sprite:"rg_jinlong2",lvl:.4,tilt:{power:2,punch:1.5,dur:1},color:"#1f3d33",grp:"gang"},
  ep_n6:{fst:"power",name:"เฮียหลง (กลับมาเอาคืน)",sprite:"rg_jinlong2",lvl:.6,tilt:{power:2,punch:1.5,dur:1.5,foot:-1},color:"#c9a227",grp:"gang"},
  ep_i1:{fst:"pressure",name:"แมวมองนาคาประจำอำเภอ",sprite:"rg_chaytrae1",lvl:-.8,tilt:{punch:1.5,iq:-1},color:"#1f6b3a",grp:"gang"},
  ep_i2:{fst:"power",name:"โค้ชคุมเด็กของนาคา",sprite:"rg_chaytrae1",lvl:-.4,tilt:{power:2,dur:1,speed:-1},color:"#14532d",grp:"gang"},
  ep_i3:{fst:"inside",name:"นักมวยรับจ้างนาคา",sprite:"rg_chaytrae2",lvl:.2,tilt:{knee:1.5,punch:1,power:1},color:"#0f3d24",grp:"gang"},
  ep_i4:{fst:"power",name:"หัวหน้าแมวมองนาคาภาคอีสาน",sprite:"rg_chaytrae2",lvl:.55,tilt:{power:2,punch:1.5,dur:1},color:"#0b2e1b",grp:"gang"},
  ep_s1:{fst:"pressure",name:"คนเก็บค่าคุ้มครองไวต์แบร์",sprite:"rg_russian1",lvl:-.8,tilt:{punch:1.5,power:1,iq:-1.5},color:"#5a6b7a",grp:"gang"},
  ep_s2:{fst:"inside",name:"ลูกเรือเรือเร็วไวต์แบร์",sprite:"rg_russian1",lvl:-.4,tilt:{clinch:1.5,knee:1,power:1},color:"#44525e",grp:"gang"},
  ep_s3:{fst:"power",name:"ดิมา (กลับมาเอาคืน)",sprite:"rg_russian1",lvl:.1,tilt:{power:1.5,punch:1.5,dur:1},color:"#33404b",grp:"gang"},
  ep_s3b:{fst:"power",name:"มือขวาคนใหม่ของบอริส",sprite:"rg_russian1",lvl:.1,tilt:{power:1.5,punch:1.5,dur:1},color:"#4b3333",grp:"gang"}, /* v1.91.387: Songkhla — Dima is in jail by then, so the one who stands in for him has his own name */
  ep_s4:{fst:"power",name:"บอริส หมีขาวแห่งอันดามัน",sprite:"rg_russian2",lvl:.6,tilt:{power:2,punch:1.5,dur:1.5,foot:-1},color:"#e8eef4",grp:"gang"},
  ep_c1:{fst:"footwork",name:"ตากล้องคลิปปลอม",sprite:"rg_sasaeng1",lvl:-.9,tilt:{speed:1.5,iq:-1},color:"#b84d8c",grp:"gang"},
  ep_c2:{fst:"pressure",name:"ซาแซงถือแท่งไฟรุ่นใหม่",sprite:"rg_sasaeng1",lvl:-.5,tilt:{punch:1.5,iq:-1.5},color:"#9b3d76",grp:"gang"},
  ep_c3:{fst:"counter",name:"รองหัวหน้าแฟนคลับซาแซง",sprite:"rg_sasaeng1",lvl:-.1,tilt:{counter:1.5,guard:1},color:"#7d2f60",grp:"gang"},
  ep_c4:{fst:"counter",name:"หัวหน้าแฟนคลับซาแซง (บัญชีใหม่)",sprite:"rg_sasaeng2",lvl:.6,tilt:{counter:2,guard:1.5,punch:1},color:"#5b1f46",grp:"gang"}});

/* ---------- state + helpers ---------- */
const epS=(G,r)=>{const R=G.region;R.ep=R.ep||{};return R.ep[r]=R.ep[r]||{done:{},ally:[]};};
const epCid=r=>RG_CID0[r];
/* act 1 behind us: her off-schedule trouble was won, or the cup is ours */
/* v1.91.388 (Man: match the champions' story): the epic opens once her act-1 trouble is settled (the side fight won) — or, if she moved in before it was, once she lives with us;
   the central one also waits for Krit to be fired (that happens two weeks after the side fight) */
const epStarted=(G,r)=>{const R=G.region;if(!R)return false;const won=!!((R.side||{})[r]||{}).won,joined=!!(R.joined||{})[RG_CID0[r]];if(!won&&!joined)return false;if(r==="central"&&won&&!R.kritOut)return false;return true;};
const epClues=(G,r)=>{const S=epS(G,r),E=EPIC[r];return E?E.eps.filter(e=>e.clue&&S.done[e.id]).length:0;};
const epAllDone=(G,r)=>{const E=EPIC[r],S=epS(G,r);return !!E&&E.eps.every(e=>S.done[e.id]);};
/* the next one or two chapters whose province belt we hold — the trail opens a step at a time */
function epOpen(G,r){const E=EPIC[r],R=G.region;if(!E||!R||!epStarted(G,r))return [];const S=epS(G,r),out=[];
  for(const e of E.eps){if(S.done[e.id])continue;if(e.after&&!S.done[e.after])break;out.push(e);if(out.length>=2)break;}
  return out;} /* v1.91.468 (Man): a chapter no longer waits for that province's belt */
function epDueAt(G,dest){const D=ROAD_DEST[dest];if(!D||!G.region)return null;return epOpen(G,D.r).find(e=>e.dest===dest)||null;}
const epInT=(G,T,id)=>rgIn(G,id)&&(!T||!T.party||T.party.includes(id));
/* how the champion shows up: on the trip with us, at home in her region, or on a video call from our camp */
function epMeet(G,T,r){const cid=epCid(r),f=G.F[cid],nm=f?f.name:RG[r].champ;
  if(rgIn(G,cid))return epInT(G,T,cid)?{n:"nar",t:`${nm}ที่มากับทริปนี้เดินนำไปเอง ไม่ต้องให้ใครบอกทาง`}:{n:"nar",t:`${nm}วิดีโอคอลมาจากค่ายศิริชัย หน้าจอสั่นตามรถที่วิ่ง`};
  return {n:"nar",t:`${nm}มารอที่ล็อบบี้โรงแรมตั้งแต่หัวค่ำ`};}
const epC=(r,f,t)=>({n:epCid(r),f,l:"casual",t});
const epN=t=>({n:"nar",t});
const epNpc=(who,t,img)=>img?{n:"npc",who,img,t}:{n:"npc",who,t};
/* the travelling girl with the most heart says something (falls back to narration) */
function epGirl(G,T,lines){const L=roadRiders(G).filter(f=>CANON_IDS.includes(f.id)&&epInT(G,T,f.id)).sort((a,b)=>(b.bond||0)-(a.bond||0));const f=L[0];
  return f&&lines[f.id]?{n:f.id,l:"casual",t:lines[f.id]}:f&&lines.any?{n:f.id,l:"casual",t:lines.any}:null;}
const epHas=(G,T,id)=>epInT(G,T,id);

/* ---------- running a chapter: the call, the choice, bout after bout ---------- */
const epRiders=(G,T)=>{const P=T&&T.party||null;return roster(G).filter(f=>(!P||P.includes(f.id))&&!(f.injury>=3)).sort((a,b)=>(a.fatigue||0)-(b.fatigue||0));};
function epRun(G,T,e,r,done){const E=EPIC[r];rgTouch(G,epCid(r));let go=0;e.__rt=0;e.__lost=[];
  const intro=e.intro(G,T).filter(Boolean).map(x=>({...x}));if(intro[0])intro[0].bg="hotel_room";{const k=intro.findIndex((x,i)=>i>0&&x.n==="nar"&&!x.bg);if(k>0)intro[k].bg=e.bg||REGION.hotelBg[r];else if(intro[1]&&!intro[1].bg)intro[1].bg=e.bg||REGION.hotelBg[r];}
  /* v1.91.386: nobody on this trip can fight tonight (the only fighter got hurt at the local ring) — say so and keep the chapter waiting, never a silent loss */
  if(!epRiders(G,T).length){playScene([...intro,epN("แต่คืนนี้ไม่มีใครในทริปพร้อมขึ้นชก นักมวยที่มาด้วยเจ็บจากเวทีท้องถิ่น"),epN("เรื่องนี้ยังรออยู่ที่จังหวัดเดิม ทริปหน้าพานักมวยมาเพิ่มสักคน")],()=>{save();done();},{bg:e.bg||REGION.hotelBg[r],look:"casual"});return;}
  e.__way=null;const W=(typeof EP_WAYS!=="undefined"&&EP_WAYS[e.id]||[]).filter(w=>!w.need||w.need===epCid(r)||epHas(G,T,w.need)).slice(0,3); /* v1.91.480: the region's champion leads her own chapters, in our camp or not */
  const opts=W.length?W.map(w=>({t:w.t,fx:()=>{go=1;e.__way=w;},then:(w.then||[]).filter(Boolean)})):[{t:e.go||"ไปจัดการคืนนี้เลย",fx:()=>{go=1;}}];
  playScene([...intro,{n:"nar",t:"จะเข้าไปแบบไหน?",choice:[...opts,{t:"คืนนี้ยังไม่พร้อม ไว้ทริปหน้า",then:[epN("ทุกคนกลับเข้าห้อง เรื่องนี้ยังรออยู่ที่จังหวัดเดิม")]}]}],()=>{
    if(!go){save();done();return;}const wf=(e.__way&&e.__way.fx)||{};if(wf.cost)G.cash-=wf.cost;epBout(G,T,e,r,wf.skip&&e.foes.length>1?1:0,done);},{bg:e.bg||REGION.hotelBg[r],look:"casual"});}
function epBout(G,T,e,r,i,done){const S=epS(G,r),N=e.foes.length,F=e.foes[i],K=QK[F.qk];
  const riders=epRiders(G,T).filter(f=>!(e.__lost||[]).includes(f.id));
  const fin=won=>{if(won){S.done[e.id]=gameWeek(G);G.rep=(G.rep||0)+.5;if(e.ally&&!S.ally.some(a=>a.nm===e.ally.nm))S.ally.push({...e.ally});G.log=G.log||[];G.log.push(`${EPIC[r].title} · ${e.name}${e.clue?` · ได้เบาะแส: ${e.clue} (${epClues(G,r)}/4)`:""}`);
      const wf=(e.__way&&e.__way.fx)||{};if(wf.rep)G.rep+=wf.rep;if(wf.allySk&&e.ally){const a=S.ally.find(x=>x.nm===e.ally.nm);if(a)a.sk=Math.min(5,(a.sk||4)+wf.allySk);}}
    playScene([...((won&&e.__way&&e.__way.wx)||[]),...(won?e.win(G,T):e.lose(G,T))].filter(Boolean),()=>{save();done();},{bg:e.bg||REGION.hotelBg[r],look:"casual"});};
  if(!riders.length){fin(false);return;}
  let pick=null;
  playScene([{n:"npc",who:K.name,t:F.t},{n:"nar",t:`${EPIC[r].title} คู่ที่ ${i+1}/${N} · ส่งใครขึ้นชก?`,choice:[
    ...riders.slice(0,4).map(f=>({t:`ส่ง${f.name} (ล้า ${Math.round(f.fatigue||0)})`,fx:()=>{pick=f.id;}})),
    {t:"ถอยก่อน ค่อยมาใหม่",then:[epN("ค่ายถอยกลับก่อน เรื่องนี้ยังไม่จบ")]}]}],()=>{
    if(!pick){fin(false);return;}
    const me=G.F[pick],inj=me.injury||0,opp=makeQ(G,F.qk,pick,`ep_${r}_${e.id}_${i}`);
    const b={id:`rge${gameWeek(G)}_${e.id}_${i}`,a:pick,b:opp,week:G.week,tier:"quest",rounds:3,win:0,lose:0,region:{r,side:1},bg:e.ring||"bg_local.webp",title:EPIC[r].title,...epEdge(e,F)};
    openFight(b,()=>{me.injury=inj;const L=G.region.lastRes,res=L&&L.bid===b.id?L.res:null;save();
      if(res!=="W"){/* v1.91.388: one rematch a night with someone else */if(!e.__rt&&epRiders(G,T).some(f=>f.id!==pick&&!(e.__lost||[]).includes(f.id))){e.__rt=1;(e.__lost=e.__lost||[]).push(pick);playScene([epN(`${me.name}แพ้ไปหนึ่งยก…แต่คืนนี้ยังส่งคนอื่นขึ้นแก้มือได้อีกครั้ง`)],()=>epBout(G,T,e,r,i,done),{bg:e.bg||REGION.hotelBg[r],look:"casual"});return;}fin(false);return;}
      if(i+1>=N){fin(true);return;}
      playScene([epN(`${me.name}ชนะ! ${(e.between||[])[i]||""}`)],()=>epBout(G,T,e,r,i+1,done),{bg:e.bg||REGION.hotelBg[r],look:"casual"});});},{bg:e.bg||REGION.hotelBg[r],look:"casual"});}

/* ---------- the big clash (back home at the camp, a week after the last clue) and the invitation ---------- */
function epWeekScene(G,done){const R=G.region,now=gameWeek(G);if(!R||!R.ep)return false;
  for(const r of RG_ORDER){const E=EPIC[r],S=R.ep[r];if(!E||!S)continue;
    if(!S.fin&&epAllDone(G,r)&&!(R.champ&&R.champ[r]&&R.champ[r].state==="won")){if(!S.cupWait&&now>=Math.max(...Object.values(S.done))+1){S.cupWait=now;playScene([{n:epCid(r),l:"casual",f:"happy",t:EP_CUPWAIT[r]},epN(`หลักฐานครบสี่ชิ้นแล้ว · ชนะถ้วย${RG[r].name}ก่อน ศึกใหญ่จะตามมา`)],()=>{save();done();},{bg:E.inviteBg||REGION.hotelBg[r],look:"casual"});return true;}continue;} /* v1.91.480 (Man): the cup comes before the big clash */
    if(!S.fin&&epAllDone(G,r)&&now>=Math.max(...Object.values(S.done))+1&&(S.finTry==null||now>=S.finTry+2)){S.finTry=now;epFinal(G,r,done);return true;}
    if(S.fin&&!S.inv&&now>=S.fin+1){S.inv=now;playScene(E.invite(G).filter(Boolean),()=>{save();if(E.inviteAfter)E.inviteAfter(G,()=>{save();done();});else done();},{bg:E.inviteBg||BR_BG[r],look:"casual"});return true;}}
  return false;}
function epFinal(G,r,done){const E=EPIC[r],F=E.fin,S=epS(G,r),e={...F,id:"fin",__rt:0,__lost:[]};let go=0;
  playScene([...F.intro(G).filter(Boolean),{n:"nar",t:"ทั้งค่ายพร้อมไหม?",choice:[{t:F.go||"ไปกันทั้งค่าย",fx:()=>{go=1;}},{t:"ขอเวลาเตรียมตัวอีกสองสัปดาห์",then:[epN("ทุกคนแยกย้ายไปซ้อมต่อ เรื่องนี้จะกลับมาอีกครั้ง")]}]}],()=>{
    if(!go){save();done();return;}
    const end=won=>{if(won){S.fin=gameWeek(G);G.rep=(G.rep||0)+3;G.log=G.log||[];G.log.push(`${E.title} · จบเรื่อง${RG[r].name} · ชื่อเสียง +3`);}
      playScene((won?F.win(G):F.lose(G)).filter(Boolean),()=>{save();done();},{bg:F.bg,look:"casual"});};
    if(F.pre)F.pre(G,()=>epBoutCamp(G,e,r,0,end),e);else epBoutCamp(G,e,r,0,end);},{bg:F.bg,look:"casual"});}
function epBoutCamp(G,e,r,i,end){if(i===e.foes.length-1&&!e.__evAsk&&typeof EP_EVID!=="undefined"&&EP_EVID[r]){e.__evAsk=1;epEvidence(G,e,r,()=>epBoutCamp(G,e,r,i,end));return;}
  const N=e.foes.length,F=e.foes[i],K=QK[F.qk],riders=roster(G).filter(f=>!(f.injury>=3)&&!(e.__lost||[]).includes(f.id)).sort((a,b)=>(a.fatigue||0)-(b.fatigue||0));if(!riders.length){end(false);return;}
  let pick=null;
  playScene([{n:"npc",who:K.name,t:F.t},{n:"nar",t:`${EPIC[r].title} · ศึกใหญ่ คู่ที่ ${i+1}/${N} · ส่งใครขึ้นชก?`,choice:[
    ...riders.slice(0,5).map(f=>({t:`ส่ง${f.name} (ล้า ${Math.round(f.fatigue||0)})`,fx:()=>{pick=f.id;}})),
    {t:"ถอยก่อน ขอเวลาเตรียมตัว",then:[epN("ค่ายถอยกลับไปตั้งหลัก ศึกนี้ยังรออยู่")]}]}],()=>{
    if(!pick){end(false);return;}
    const me=G.F[pick],inj=me.injury||0,opp=makeQ(G,F.qk,pick,`epf_${r}_${i}`);
    const b={id:`rgef${gameWeek(G)}_${r}_${i}`,a:pick,b:opp,week:G.week,tier:"quest",rounds:3,win:0,lose:0,region:{r,side:1},bg:e.ring,title:EPIC[r].title,...epEdge(e,F,i===N-1)};
    openFight(b,()=>{me.injury=inj;const L=G.region.lastRes,res=L&&L.bid===b.id?L.res:null;save();
      if(res!=="W"){if(!e.__rt&&roster(G).some(f=>f.id!==pick&&!(f.injury>=3)&&!(e.__lost||[]).includes(f.id))){e.__rt=1;(e.__lost=e.__lost||[]).push(pick);playScene([epN(`${me.name}แพ้…ทั้งค่ายยังยืนอยู่ ส่งคนอื่นขึ้นแก้มือได้อีกครั้ง`)],()=>epBoutCamp(G,e,r,i,end),{bg:e.bg,look:"casual"});return;}end(false);return;}if(i+1>=N){end(true);return;}
      playScene([epN(`${me.name}ชนะ! ${(e.between||[])[i]||""}`)],()=>epBoutCamp(G,e,r,i+1,end),{bg:e.bg,look:"casual"});});},{bg:e.bg,look:"casual"});}

/* ---------- what the pages show ---------- */
function epLine(G,r){const E=EPIC[r];if(!E||!G.region)return "";
  if(!epStarted(G,r)){const R=G.region,S=(R.side||{})[r]||{};/* v1.91.388: her act-1 trouble is still open — say where to pick it up */
    if(!S.won&&((R.cups||[]).includes(r)||Object.keys(R.belts[r]||{}).length>=4))return `<div class="ep-line">📜 เรื่องของ${esc(RG[r].champ)}ยังค้างอยู่ · ไปทริป${esc(RG[r].name)}อีกครั้ง ปัญหาเดิมจะกลับมาให้แก้</div>`;
    if(r==="central"&&S.won&&!R.kritOut)return `<div class="ep-line">📜 ${esc(E.title)} · อีกไม่นานจะมีคนมาหาที่ค่าย</div>`;return "";}const S=epS(G,r),n=epClues(G,r),O=epOpen(G,r),R=G.region;
  if(S.inv)return `<div class="ep-line done">📜 ${esc(E.title)} · จบแล้ว${brOf(G,r)?" · มีสาขาแล้ว":" · เปิดสาขาได้ที่ ค่าย ▸ สาขา"}</div>`;
  if(S.fin)return `<div class="ep-line done">📜 ${esc(E.title)} · จบแล้ว · รอข่าวจาก${esc(RG[r].champ)}</div>`;
  if(epAllDone(G,r))return `<div class="ep-line hot">📜 ${esc(E.title)} · เบาะแสครบ ${n}/4 · ศึกใหญ่จะมาถึงค่ายเร็ว ๆ นี้</div>`;
  const next=E.eps.find(e=>!S.done[e.id]),wait=next&&!(R.belts[r]||{})[next.dest];
  return `<div class="ep-line">📜 ${esc(E.title)} · เบาะแส ${n}/4${O.length?` · <b>มีเรื่องรออยู่ที่ ${O.map(e=>esc(ROAD_DEST[e.dest].name)).join(" · ")}</b> (ไปเที่ยวเวทีท้องถิ่นจังหวัดนั้น)`:wait?` · ได้เข็มขัดจังหวัด${esc(ROAD_DEST[next.dest].name)}ก่อน เรื่องถึงจะไปต่อ`:""}</div>`;}
const epBadge=(G,dest)=>epDueAt(G,dest)?`<span class="ep-badge">📜 มีเรื่องรออยู่</span>`:"";


/* ---------- hooks into the chapter ---------- */
if(typeof REGION!=="undefined"&&!REGION.__ep){REGION.__ep=1;
  /* local trips: the chapter takes the first night (or comes straight after the bout on a quick trip) */
  const n0=REGION.night;REGION.night=function(T,P,n,done){if(n===1&&!T.epSeen){ /* v1.91.481: belt trips run a waiting chapter too — chapters no longer wait for the belt */const e=epDueAt(G,T.dest);if(e){T.epSeen=1;epRun(G,T,e,ROAD_DEST[T.dest].r,()=>n0.call(this,T,P,n,done));return;}}return n0.call(this,T,P,n,done);};
  const t0=REGION.trip;REGION.trip=function(b,done){const R=G.region,T=R&&R.trip&&R.trip.bid===b.id?{...R.trip}:null;
    if(T&&T.local&&T.quick&&this.canQuick(G,T.dest)){const e=epDueAt(G,T.dest);if(e){return t0.call(this,b,()=>epRun(G,T,e,ROAD_DEST[T.dest].r,done));}}
    return t0.call(this,b,done);};
  const w0=REGION.weekScene;REGION.weekScene=function(G,done){if(epWeekScene(G,done))return;return w0.call(this,G,done);};
  const h0=REGION.html;REGION.html=function(){let h=h0.call(this);try{for(const r of RG_ORDER){const L=epLine(G,r);if(!L)continue;const k=`<h3>${esc(RG[r].name)}</h3>`;h=h.replace(k,k+L);}}catch(e){}return h;};
  const v0=REGION.travelHTML;if(v0)REGION.travelHTML=function(G){let h=v0.call(this,G);try{for(const r of RG_ORDER)for(const p of RG[r].prov){if(!epDueAt(G,p))continue;h=h.replace(`data-v="${p}">${esc(ROAD_DEST[p].name)}<small>เที่ยว · เวทีท้องถิ่น</small>`,`data-v="${p}">${esc(ROAD_DEST[p].name)}<small class="ep-due">📜 มีเรื่องรออยู่</small>`);/* v1.91.386: the hint says what the scroll means */}}catch(e){}return h;};
  /* the quick-trip box is always offered for a story trip */
  const q0=REGION.canQuick;REGION.canQuick=function(G,dest){return q0.call(this,G,dest)||(!!epDueAt(G,dest)&&!!((G.region.arrived||{})[ROAD_DEST[dest].r]));};}

const EPIC={};

/* ================= ภาคเหนือ · ใบบัว · เงาจินหลง ================= */
EPIC.north={title:"เงาจินหลง",cid:"baibua",land:2,inviteBg:"home_baibua",
 eps:[
  {id:"n1",dest:"chiangrai",name:"บ่อนลอยน้ำริมโขง",bg:"night_north",ring:"bg_ring_chiangrai.webp",clue:"สมุดบัญชีบ่อน",
   ally:{role:"mgr",nm:"ลุงคำ คนขับเรือข้ามโขง",sk:4,tr:"steady"},
   foes:[{qk:"ep_n1",t:"เวทีนี้ของนาย คนนอกห้ามขึ้น เว้นแต่จะมาเป็นกระสอบ"},{qk:"ep_n2",t:"แกเหยียบเรือผิดลำแล้ว ค่ายเชียงใหม่"}],
   between:["เสียงคนดูบนเรือเงียบลงทั้งลำ คนคุมบ่อนอีกคนถอดเสื้อแจ็กเก็ตหนังโยนทิ้ง"],
   intro:(G,T)=>[epMeet(G,T,"north"),
    epC("north","sad","ตั้งแต่จินหลงถอยไป ที่สปาก็สงบดีเจ้า… แต่พ่อได้ข่าวมาว่าที่เชียงแสนมีบ่อนลอยน้ำเปิดใหม่ คนคุมใส่เสื้อหนังดำเหมือนคนของเฮียหลงบ่ผิด"),
    epN("ริมโขงตอนสามทุ่ม เรือยนต์ลำใหญ่จอดนิ่งกลางน้ำ ไฟสีส้มลอดม่านออกมา มีเสียงเชียร์มวยดังข้ามมาถึงฝั่ง"),
    epN("ลุงคนขับเรือข้ามฟากชื่อคำ ยืนสูบยาเส้นอยู่ที่ท่า พูดเบา ๆ ว่าเรือลำนั้นจัดมวยพนันทุกคืน ใครแพ้หนี้ก็ต้องขายที่ให้คนของเขา"),
    epGirl(G,T,{kati:"ขายที่ใช้หนี้…เหมือนที่เขาเคยจะเอาสปาของใบบัวเลยค่ะ",mali:"มะลิว่าเรือลำนั้นน่ากลัวจังค่ะ… แต่ถ้าปล่อยไว้ คนแถวนี้คงโดนอีกเยอะ",any:"ถ้าเราไม่ไป ก็คงไม่มีใครไปแล้ว"}),
    epC("north","angry","หนูอยากรู้ว่าเงินจากเรือลำนั้นไหลไปที่ไหนเจ้า ลุงคำว่าบัญชีอยู่ในตู้เหล็กท้ายเรือ")],
   go:"ให้ลุงคำพาเรือไปเทียบ แล้วขึ้นเวทีบนเรือ",
   win:(G,T)=>[epN("คนคุมบ่อนสองคนลงไปนอนกองที่พื้นเรือ คนดูแตกฮือ ลุงคำงัดตู้เหล็กท้ายเรือออกได้ในห้านาที"),
    epC("north","sad","สมุดบัญชี…ทุกหน้าโอนเงินไปบัญชีเดียวกันหมดเจ้า ชื่อบริษัทที่หนูบ่เคยได้ยิน"),
    epNpc("ลุงคำ","สามสิบปีที่ข้าขับเรือข้ามโขง ไม่เคยเห็นใครกล้าขึ้นเรือลำนั้น…กุญแจเรือข้าดอกนี้ เก็บไว้ วันไหนค่ายเอ็งต้องการคนเฝ้าประตูตอนดึก ข้าไม่หลับอยู่แล้ว"),
    epN("เบาะแสชิ้นแรก: สมุดบัญชีบ่อน เงินทุกบาทไหลไปที่ \"นายใหญ่\" คนเดียว")],
   lose:()=>[epN("ค่ายถอยกลับขึ้นฝั่ง เรือลำนั้นยังเปิดไฟสีส้มอยู่กลางโขง")]},
  {id:"n2",dest:"nan",name:"ที่ดินบ่อเกลือ",bg:"mountain",ring:"bg_ring_nan.webp",clue:"โฉนดปลอม",
   ally:{role:"coach",nm:"ครูแปง ครูมวยเฒ่าบ่อเกลือ",sk:4,tr:"old"},
   foes:[{qk:"ep_n2",t:"ชาวบ้านเซ็นขายแล้ว แกจะมายุ่งทำไม"},{qk:"ep_n3",t:"ที่ดินนี้ของนายใหญ่ จะเกลือหรือจะทอง ก็ของนายใหญ่"}],
   between:["ชาวบ้านที่ยืนดูอยู่ห่าง ๆ เริ่มขยับเข้ามาใกล้เวทีดิน"],
   intro:(G,T)=>[epMeet(G,T,"north"),
    epNpc("พ่อใบบัว","ชาวบ้านบ่อเกลือโทรมาหาพ่อ บอกว่ามีคนเอาโฉนดมาอ้างว่าที่ทำเกลือทั้งหมู่บ้านถูกขายไปแล้ว บ่อเกลือที่ต้มกันมาหลายร้อยปีจะโดนรื้อทำรีสอร์ท","baibua_dad"),
    epN("ที่บ่อเกลือ ชาวบ้านยืนล้อมเตาต้มเกลือ หม้อเหล็กใบใหญ่ยังมีควันลอย ข้าง ๆ มีชายเสื้อหนังดำสองคนถือแฟ้มเอกสาร"),
    epN("ครูมวยเฒ่าของหมู่บ้านชื่อครูแปง ถอดรองเท้าแตะวางข้างเวทีดินหน้าวัด บอกว่าถ้าจะคุยกับคนพวกนี้ ต้องคุยภาษาเดียวที่พวกมันฟัง"),
    epC("north","angry","โฉนดพวกนี้ปลอมแน่เจ้า ที่ตรงนี้เป็นที่วัด หนูต้องเอาตัวจริงไปให้พ่อดู")],
   win:(G,T)=>[epN("คนถือแฟ้มทิ้งเอกสารแล้ววิ่งขึ้นรถหนีไป ครูแปงเก็บโฉนดที่ตกอยู่บนพื้นขึ้นมาส่องกับแดด"),
    epNpc("ครูแปง","ตราครุฑเบี้ยว เลขที่ดินไม่ตรงกับอำเภอ…ของปลอมทั้งปึก"),
    epC("north","happy","หนูจะเอาไปให้พ่อ พ่อรู้จักคนที่ดินอำเภอเจ้า"),
    epNpc("ครูแปง","มวยเอ็งชกบนดินเป็น…ข้านึกว่าคนรุ่นนี้ชกเป็นแต่บนผ้าใบ ข้าแก่แล้ว แต่ยังมีท่าเหลือให้สอนอีกหลายท่า"),
    epN("เบาะแสชิ้นที่สอง: โฉนดปลอม ประทับตราบริษัทเดียวกับในสมุดบัญชีบ่อน")],
   lose:()=>[epN("ค่ายถอยกลับก่อน ชาวบ้านบ่อเกลือยังยืนเฝ้าเตาต้มเกลือทั้งคืน")]},
  {id:"n3",dest:"uttaradit",name:"สวนทุเรียนลับแล",bg:"farm",ring:"bg_ring_uttaradit.webp",clue:"สัญญาซื้อขายย้อนหลัง",
   ally:{role:"teacher",nm:"น้ำผึ้ง ลูกสาวเจ้าของสวนลับแล",sk:4,tr:"kids"},
   foes:[{qk:"ep_n3",t:"เจ้าของสวนเซ็นสัญญาแล้ว ทุเรียนทั้งสวนต้องขายราคาเรา"},{qk:"ep_n2",t:"ผู้หญิงชกมวยก็กลับไปชกบนเวทีเถอะ อย่ามายุ่งเรื่องสวน"}],
   between:["ลูกน้องอีกคนวางตะกร้าทุเรียนลงแล้วเดินขึ้นมาแทน"],
   intro:(G,T)=>[epMeet(G,T,"north"),
    epN("สวนทุเรียนบนเขาที่ลับแล ลูกทุเรียนหล่นเต็มโคนต้นแต่ไม่มีใครกล้าเก็บ เพราะมีคนของจินหลงยืนคุมทางลงเขา"),
    epN("ลูกสาวเจ้าของสวนชื่อน้ำผึ้ง เล่าว่าพ่อของเธอถูกบังคับเซ็นสัญญาขายทุเรียนทั้งสวนในราคาครึ่งเดียว และสัญญาลงวันที่ย้อนหลังไปหกเดือน"),
    epHas(G,T,"kati")?{n:"kati",l:"casual",f:"angry",t:"ที่นี่ใกล้ศาลครูท่าเสาแค่นี้เองค่ะ…ใครจะมาทำแบบนี้กับคนลับแลไม่ได้"}:null,
    epHas(G,T,"kati")?epC("north","happy","กะทิ…ไปด้วยกันนะเจ้า ท่าเสาสองคนอยู่ข้างกัน"):epC("north","angry","หนูจำได้ว่าศาลครูท่าเสาอยู่ห่างจากนี่บ่ถึงสิบกิโล…ไม่ยอมเจ้า")],
   win:(G,T)=>[epN("คนคุมสวนสองคนขอยอมแพ้ ส่งกระเป๋าเอกสารคืนให้น้ำผึ้งเอง"),
    epNpc("น้ำผึ้ง","สัญญาตัวจริง…วันที่ลงย้อนหลังจริง ๆ ด้วย พ่อเซ็นตอนโดนล้อมอยู่กลางสวน"),
    epHas(G,T,"kati")?{n:"kati",l:"casual",f:"happy",t:"ท่าเสาได้ปกป้องลับแลแล้วนะคะ …ครูท่าเสาทุกคนคงดีใจ"}:null,
    epNpc("น้ำผึ้ง","พรุ่งนี้หนูจะเล่าให้เด็ก ๆ ฟังว่ามีพี่ผู้หญิงมาชกเพื่อสวนของเรา…เด็กพวกนี้อยากเรียนมวยกันทั้งห้องแน่ ๆ"),
    epN("เบาะแสชิ้นที่สาม: สัญญาลงวันที่ย้อนหลัง มีลายเซ็นพยานคนเดียวกับในโฉนดปลอม")],
   lose:()=>[epN("ค่ายถอยลงจากเขา ทุเรียนยังหล่นเต็มโคนต้นโดยไม่มีใครเก็บ")]},
  {id:"n4",dest:"lampang",name:"โรงงานเซรามิกลำปาง",bg:"night_north",ring:"bg_ring_lampang.webp",clue:"รายชื่อผู้ถือหุ้น",
   foes:[{qk:"ep_n4",t:"โรงงานปิดแล้ว ไม่รับแขก"},{qk:"ep_n3",t:"ชามไก่ใบละห้าบาท แต่ของในโกดังนี่ราคาเป็นล้าน แกไม่ควรเห็น"},{qk:"ep_n5",t:"นายใหญ่จ้างข้ามาเฝ้าสิ่งนี้ ไม่ได้จ้างมาแพ้"}],
   between:["ยามคนที่สองเปิดไฟโกดังจนสว่าง ชามลายไก่เรียงเป็นภูเขาอยู่รอบเวที","นักมวยรับจ้างที่นั่งดูอยู่มุมห้องลุกขึ้นช้า ๆ"],
   intro:(G,T)=>[epMeet(G,T,"north"),
    epC("north","sad","บริษัทในสมุดบัญชี โฉนด กับสัญญา…ที่อยู่จดทะเบียนตรงกันหมดเจ้า โรงงานชามไก่เก่าในลำปาง"),
    epN("โรงงานเซรามิกเก่าเปิดไฟอยู่ชั้นเดียว รถตู้ป้ายดำจอดหน้าโกดังสามคัน ไม่มีเสียงเครื่องปั้นสักเครื่อง"),
    epGirl(G,T,{rin:"โรงงานที่ไม่ผลิตอะไร แต่มีเงินเข้าออกทุกวัน…ฟอกเงินชัด ๆ",ploy:"ข้างในต้องมีของที่เขากลัวคนเห็น",any:"ไฟเปิดแค่ชั้นเดียว แต่มีรถจอดสามคัน…"}),
    epN("เสียงโทรศัพท์ดังจากในรถตู้คันกลาง ผู้ชายที่รับสายพูดแค่ว่า \"ครับนาย…ครับ\" แล้วหันมามองทางค่ายพอดี")],
   win:(G,T)=>[epN("ในตู้เอกสารหลังโกดังมีแฟ้มรายชื่อผู้ถือหุ้นของบริษัท ทุกชื่อเป็นชื่อปลอม ยกเว้นลายเซ็นท้ายแฟ้มที่เหมือนกันทุกหน้า"),
    epC("north","angry","ลายเซ็นนี้…หนูเคยเห็นในจดหมายเสนอซื้อสปาที่ส่งมาหาพ่อเจ้า"),
    epN("รถตู้คันกลางติดเครื่องแล้วออกไปก่อนใครจะทันเห็นคนข้างใน กระจกดำทั้งคัน"),
    epN("เบาะแสชิ้นที่สี่: รายชื่อผู้ถือหุ้น ทุกเส้นทางชี้ไปที่นายใหญ่คนเดียว")],
   lose:()=>[epN("ค่ายถอยกลับก่อน รถตู้สามคันยังจอดเฝ้าโกดังอยู่")]},
  {id:"n5",dest:"lampang",after:"n4",name:"เฮียหลงเอาคืน",bg:"night_north",ring:"bg_ring_lampang.webp",
   foes:[{qk:"ep_n5",t:"แกเอาแฟ้มของนายไป นายไม่พอใจ"},{qk:"ep_n6",t:"ครั้งที่แล้วข้าประมาท ครั้งนี้ข้าจะไม่ถอดสูท"}],
   between:["เฮียหลงก้าวขึ้นเวทีเอง คราวนี้ไม่มีลูกน้องยืนข้างหลังสักคน"],
   intro:(G,T)=>[epMeet(G,T,"north"),
    epN("คืนแรกที่กลับมาลำปาง มีกระดาษสอดใต้ประตูห้องพักทุกห้อง ลายมือเดียวกันทุกแผ่น \"ลานจอดรถโรงงานเก่า เที่ยงคืน\""),
    epNpc("เฮียหลง","แกทำให้ข้าเสียหน้าต่อหน้านาย…คืนนี้ข้าจะเอาคืน ไม่มีหลักฐาน ไม่มีนักข่าว มีแต่มวย","hialong_angry"),
    epC("north","angry","เฮียหลง ถ้าเฮียแพ้คืนนี้ บอกนายของเฮียด้วยเน้อ ว่าภาคเหนือบ่ขายเจ้า")],
   go:"รับคำท้า ไปลานจอดรถเที่ยงคืน",
   win:(G,T)=>[epNpc("เฮียหลง","…แกไม่รู้หรอกว่านายใหญ่เป็นใคร แกไม่รู้หรอก","hialong"),
    epN("โทรศัพท์ในกระเป๋าเสื้อเฮียหลงสั่น เขาไม่รับ ปล่อยให้มันสั่นจนเงียบไปเอง"),
    epNpc("เฮียหลง","อีกสองสัปดาห์ นายจะเปิดรีสอร์ทแห่งใหม่ที่แม่ริม จัดศึกมวยโชว์แขกวีไอพี…ถ้าแกอยากเจอนาย ไปที่นั่น","hialong"),
    epN("เฮียหลงเดินออกไปจากลานจอดรถคนเดียว ไม่หันกลับมาอีก")],
   lose:()=>[epN("เฮียหลงหัวเราะแล้วเดินกลับเข้าความมืด ยังเหลืออีกยกให้แก้มือในทริปหน้า")]}],
 fin:{bg:"gala",ring:"bg_gala_ballroom.webp",
  /* v1.91.389: the special round — the boss cuts the lights before the first bout; the camp chooses how to light the ring */
  pre:(G,go,ee)=>{let pick=0;playScene([epN("ก่อนคู่แรกจะขึ้นเวที ไฟทั้งห้องจัดเลี้ยงดับพรึบ เหลือแค่แสงจากห้องวีไอพีบนชั้นสอง แขกในงานเงียบกริบ"),
    epC("north","angry","นายใหญ่อยากให้เราชกในความมืดเจ้า…ให้แขกของเขาดูเราล้ม"),
    {n:"nar",t:"จะทำยังไง?",choice:[
     {t:"ให้ทุกคนเปิดไฟฉายมือถือส่องเวที",fx:()=>{pick=1;},then:[epN("ทั้งค่ายยกมือถือขึ้นพร้อมกัน แขกบางโต๊ะเริ่มเปิดตาม เวทีกลางห้องสว่างขึ้นทีละดวงจนชกได้")]},
     {t:"ให้พ่อใบบัวหาตู้ไฟ",fx:()=>{pick=2;},then:[epNpc("พ่อใบบัว","พ่อทำสปามาสามสิบปี ตู้ไฟของโรงแรมไหนก็อยู่หลังครัวเหมือนกันหมด","baibua_dad"),epN("สองนาทีต่อมา ไฟเวทีติดกลับมาดวงเดียว แต่ส่องตรงกลางเวทีพอดี")]}]},
    epC("north","happy","ในความมืด หนูยังได้ยินเสียงค่ายเราเจ้า…พอแล้ว")],()=>{if(typeof rgMeet==="function")rgMeet(G,"baibua",pick?2:1);if(ee)ee.__cond=pick===2?"gala_lit":"gala_phone";save();go();},{bg:"gala",look:"casual"});},
  foes:[{qk:"ep_n5",t:"แขกของนายจ่ายเงินมาดูผู้หญิงล้ม ข้าจะไม่ทำให้แขกผิดหวัง"},{qk:"ep_n4",t:"ห้องวีไอพีกำลังดูอยู่ ข้าจะไม่แพ้ต่อหน้านาย"},{qk:"ep_n6",t:"ข้าเลือกแล้ว ข้าจะชกให้ตัวเอง ไม่ใช่ให้นาย"}],
  between:["ม่านห้องวีไอพีบนชั้นสองขยับนิดหนึ่ง แต่ไม่มีใครเห็นคนข้างหลัง","เสียงแขกในห้องจัดเลี้ยงเงียบลงทีละโต๊ะ"],
  intro:G=>[epN("จดหมายเชิญสีดำขลิบทองมาถึงค่ายศิริชัย \"งานเปิดรีสอร์ทแม่ริม ศึกมวยโชว์แขกพิเศษ เชิญค่ายศิริชัยขึ้นชกสามคู่\" ไม่มีชื่อผู้ส่ง"),
   epC("north","angry","นายใหญ่เชิญเราเองเจ้า…หนูจะไปด้วย พ่อกับแม่ก็จะไป หลักฐานทั้งสี่ชิ้นอยู่ในกระเป๋าพ่อแล้ว"),
   epNpc("พ่อใบบัว","พ่อนัดนักข่าวไว้สามสำนัก รอหน้ารีสอร์ท พอหนูชนะคู่สุดท้าย พ่อจะเดินเข้าไปพร้อมแฟ้ม","baibua_dad"),
   epN("คืนงานเปิด ห้องจัดเลี้ยงเต็มไปด้วยแขกชุดราตรี เวทีมวยตั้งอยู่กลางห้อง บนชั้นสองมีห้องวีไอพีกระจกดำบานเดียว")],
  win:G=>[epN("เฮียหลงลงไปนั่งที่มุมเวที ถอดนวมวางข้างตัว แล้วพยักหน้าให้ผู้จัดการค่ายศิริชัยครั้งเดียว"),
   epN("พ่อใบบัวเดินเข้ามาพร้อมนักข่าวสามสำนัก แฟลชกล้องสว่างทั้งห้อง แขกวีไอพีลุกหนีทีละคน"),
   epN("โทรศัพท์ของผู้จัดการค่ายดังขึ้น เบอร์ไม่แสดง เสียงผู้ชายพูดช้า ๆ ว่า \"ค่ายเล็ก ๆ ของคุณทำเงินผมหายไปหลายร้อยล้าน…ยินดีด้วย\" แล้ววางสาย"),
   epN("ม่านห้องวีไอพีเปิดออก ข้างในว่างเปล่า มีแค่แก้วไวน์ที่ยังไม่ได้ดื่ม"),
   epC("north","happy","จบแล้วเจ้า…ที่ดินของชาวบ้าน บ่อเกลือ สวนลับแล สปาของพ่อ ปลอดภัยหมดแล้ว"),
   epN("สัปดาห์ต่อมา ข่าวรีสอร์ทแม่ริมโดนสั่งปิดขึ้นหน้าหนึ่งหนังสือพิมพ์ภาคเหนือทุกฉบับ")],
  lose:G=>[epN("ค่ายศิริชัยถอยออกจากห้องจัดเลี้ยง พ่อใบบัวยังถือแฟ้มหลักฐานไว้แน่น \"ไม่เป็นไร เรามีเวลา\" นายใหญ่จะจัดงานอีกครั้งในอีกสองสัปดาห์")]},
 invite:G=>[epN("พ่อแม่ใบบัวขับรถมาถึงค่ายศิริชัยแต่เช้า ในรถมีกระเช้าผลไม้ ทุเรียนลับแลสองลูก กับเกลือบ่อเกลือหนึ่งโถ"),
  epNpc("แม่ใบบัว","ชาวบ้านฝากมาขอบคุณทุกคนเลยจ้ะ","baibua_mom_soft"),
  epNpc("พ่อใบบัว","ที่ดินเชิงดอยแม่ริมที่จินหลงเคยหมายตา เจ้าของเดิมเขาไม่อยากขายให้ใครแล้ว…เขาอยากให้ค่ายที่ช่วยไว้เป็นคนใช้","baibua_dad_smile"),
  epC("north","flustered","พ่อกับแม่อยากให้ค่ายศิริชัยเปิดสาขาที่เชียงใหม่ฝั่งดอยเจ้า…หนูจะช่วยดูที่ให้เอง"),
  epN("ค่ายศิริชัยเปิดสาขาภาคเหนือได้แล้ว · ไปดูที่ดินได้ที่ ค่าย ▸ สาขา · ที่ดินเชิงดอยแม่ริมได้ราคาพิเศษ")]};

/* ================= ภาคอีสาน · ทับทิม · สายเลือดมวยโคราช ================= */
/* her brother Nil signed with the Naka League; the secret (he did it to pay for their father's back) comes out in Ubon.
   He tears up the contract in the big clash but stays gruff — the warmth stays in her chats and cards (sticker, the empty seat). */
EPIC.isan={title:"สายเลือดมวยโคราช",cid:"tabtim",land:2,inviteBg:"camp_phimai",
 eps:[
  {id:"i1",dest:"udon",name:"ค่ายเด็กบ้านเชียง",bg:"night_isan",ring:"bg_ring_udon.webp",clue:"สัญญานาคาลีกฉบับเด็ก (ข้อ 14.3)",
   ally:{role:"teacher",nm:"ครูสมพร ครูใหญ่โรงเรียนบ้านเชียง",sk:4,tr:"fun"},
   foes:[{qk:"ep_i1",t:"เด็กพวกนี้เซ็นแล้ว ผู้ปกครองก็เซ็นแล้ว แกจะมาขวางอะไร"},{qk:"ep_i2",t:"นาคาให้ทุนเด็ก ให้ข้าวเด็กกิน แกให้อะไรได้"}],
   between:["แมวมองอีกคนดึงแฟ้มสัญญาไปซ่อนหลังเวที แล้วเดินขึ้นมาแทน"],
   intro:(G,T)=>[epMeet(G,T,"isan"),
    epC("isan","angry","ครูใหญ่โรงเรียนบ้านเชียงโทรหาทับทิมเด้อ เด็กป.5 ป.6 ครึ่งห้องหายไปซ้อมมวยกับค่ายเด็กที่นาคาเปิด ไม่มาเรียนเป็นเดือนแล้ว"),
    epN("ค่ายเด็กข้างแหล่งโบราณคดีบ้านเชียง ป้ายไวนิลสีเขียวทองแขวนหน้าประตู \"นาคาลีก ปั้นแชมป์ตั้งแต่ประถม\" เด็กตัวเล็ก ๆ ซ้อมเตะเป้ากันตั้งแต่บ่ายยันมืด"),
    epNpc("ครูสมพร","ผู้ปกครองเซ็นเพราะเขาให้เงินเดือนละสองพัน แต่ไม่มีใครอ่านข้อสิบสี่ ครูอ่านแล้วนอนไม่หลับ"),
    (G.seen||{})["rgd_tabtim_ms_4"]?epC("isan","sad","ข้อ 14.3…ข้อเดียวกับที่น้องชายทับทิมเอาขึ้นจอในห้องเรียนนิติฯ เด้อ ถ้าเด็กเลิกก่อนสิบแปด ครอบครัวต้องจ่ายคืนสิบเท่า"):epC("isan","sad","ข้อ 14.3…ทับทิมส่งให้น้องชายที่เรียนนิติฯ อ่านแล้วเด้อ น้องว่าถ้าเด็กเลิกก่อนสิบแปด ครอบครัวต้องจ่ายคืนสิบเท่า")],
   win:(G,T)=>[epN("แมวมองนาคาสองคนขึ้นรถกระบะออกไป ทิ้งแฟ้มสัญญาฉบับจริงไว้บนเก้าอี้พลาสติก"),
    epNpc("ครูสมพร","เด็ก ๆ จะได้กลับมาเรียนแล้ว…ครูสอนมาสามสิบปี ไม่เคยเห็นเด็กตั้งใจดูอะไรเท่าวันนี้ ครูว่ามวยกับหนังสือไปด้วยกันได้"),
    epC("isan","happy","ทับทิมจะส่งรูปสัญญาให้น้องชายดูเด้อ ข้อนี้…มันเหมือนที่พี่นิลเซ็นเป๊ะเลย"),
    epN("เบาะแสชิ้นแรก: สัญญานาคาลีกฉบับเด็ก ข้อ 14.3 เหมือนกับสัญญาที่พี่นิลเซ็น")],
   lose:()=>[epN("ค่ายถอยกลับก่อน เด็ก ๆ ยังซ้อมเตะเป้าอยู่จนมืดค่ำ")]},
  {id:"i2",dest:"khonkaen",name:"เวทีมหาวิทยาลัยขอนแก่น",bg:"night_isan",ring:"bg_ring_khonkaen.webp",clue:"ใบรายงานแพทย์",
   ally:{role:"mgr",nm:"หมอแพรว นักศึกษาแพทย์ขอนแก่น",sk:4,tr:"steady"},
   foes:[{qk:"ep_i2",t:"ลดน้ำหนักห้ากิโลในสามวัน นักมวยนาคาทำได้ทุกคน ถ้าทำไม่ได้ก็ไม่ใช่นักมวย"},{qk:"ep_i3",t:"เด็กนั่นล้มเพราะใจไม่สู้ ไม่ใช่เพราะข้า"}],
   between:["โค้ชนาคาโยนผ้าเช็ดตัวลงพื้นแล้วตะโกนเรียกนักมวยรับจ้างขึ้นเวที"],
   intro:(G,T)=>[epMeet(G,T,"isan"),
    epN("งานมวยการกุศลในมหาวิทยาลัยขอนแก่น ยกที่สอง นักมวยเด็กของนาคาล้มลงกลางเวทีเอง ทั้งที่ยังไม่โดนหมัด"),
    epN("นักศึกษาแพทย์ชื่อแพรววิ่งขึ้นเวทีไปปฐมพยาบาล เด็กตัวซีด ปากแห้ง โค้ชนาคายืนกอดอกอยู่มุมเวที"),
    epNpc("หมอแพรว","ขาดน้ำรุนแรง…เด็กสิบสามขวบโดนบังคับลดน้ำหนักห้ากิโลในสามวัน ใครปล่อยให้ทำแบบนี้!"),
    epC("isan","angry","ทับทิมขึ้นไปเองก็ได้นะ! บ่ต้องมาห้าม!"),
    epGirl(G,T,{rin:"ใบรายงานแพทย์ของเด็กคนนี้คือหลักฐานที่ดีที่สุด อย่าให้เขาเอาไปทิ้ง",ploy:"โค้ชแบบนี้ไม่ควรได้คุมเด็กอีก",any:"ให้ค่ายเราจัดการเองค่ะ ทับทิมดูแลน้องคนนั้นไว้ก่อน"})],
   win:(G,T)=>[epN("โค้ชนาคาเก็บกระเป๋าหนีออกทางหลังเวที เด็กคนนั้นนอนให้น้ำเกลืออยู่ในห้องพยาบาลของมหาวิทยาลัย"),
    epNpc("หมอแพรว","หมอเขียนใบรายงานแพทย์ไว้ครบแล้ว ลายเซ็นอาจารย์หมอด้วย…จากนี้หนูจะไปทำงานกับค่ายที่ชั่งน้ำหนักเด็กแบบคนปกติเท่านั้น จดชื่อค่ายพี่ไว้แล้ว"),
    epC("isan","sad","พี่นิลก็เคยลดน้ำหนักแบบนี้ ตอนทับทิมยังเด็ก…พ่อดุพี่นิลจนพี่นิลร้องไห้ ทับทิมยังจำได้"),
    epN("เบาะแสชิ้นที่สอง: ใบรายงานแพทย์ นาคาใช้เด็กเหมือนเครื่องจักร")],
   lose:()=>[epN("ค่ายถอยกลับก่อน หมอแพรวยังนั่งเฝ้าเด็กคนนั้นอยู่ทั้งคืน")]},
  {id:"i3",dest:"buriram",name:"แมวมองนาคาที่บุรีรัมย์",bg:"fair",ring:"bg_ring_buriram.webp",clue:"สัญญาลูกชายเสือด่าง",
   ally:{role:"coach",nm:"เสือด่าง อดีตแชมป์เวทีวัดสามสมัย",sk:4,tr:"hot"},
   foes:[{qk:"ep_i1",t:"นาคาซื้อได้ทุกคนในภาคนี้ แกก็ด้วย บอกราคามา"},{qk:"ep_i3",t:"เสือด่างมันทรยศ ข้าจะขึ้นแทนมันเอง"}],
   between:["เสือด่างเดินไปยืนข้างมุมค่ายศิริชัย ถอดเสื้อกล้ามพาดบ่าแล้วเชียร์เสียงดังกว่าใคร"],
   intro:(G,T)=>[epMeet(G,T,"isan"),
    epN("ลานจอดรถข้างสนามใหญ่ที่บุรีรัมย์ แมวมองนาคาในเสื้อแจ็กเก็ตดำตัดแดงนีออนยืนพิงรถตู้ ถือซองเงินหนาเตอะ"),
    epNpc("เสือด่าง","…ข้าเองแหละที่เคยท้าค่ายเอ็งที่งานวัด จำได้ไหม","suea"),
    epNpc("เสือด่าง","ลูกชายข้าอายุสิบสี่ เซ็นนาคาไปเมื่อปีก่อน ตอนนี้มันไม่ได้เรียนหนังสือ ซ้อมจนเข่าพัง ข้าอยากเอาลูกคืน…แต่ข้าไม่มีเงินจ่ายค่าปรับ","suea_angry"),
    epNpc("เสือด่าง","คนพวกนี้มันมาวันนี้เพื่อซื้อตัวเด็กเพิ่ม ข้าบอกมันว่า ค่ายผู้หญิงจากเชียงใหม่จะมาขวาง"),
    epC("isan","happy","เสือด่างอยู่ฝั่งเราแล้วเด้อ! ฮ่า ๆ ใครจะไปคิด")],
   win:(G,T)=>[epN("แมวมองนาคาโยนซองเงินขึ้นรถแล้วขับออกไป เสือด่างล้วงกระดาษพับสี่ทบออกมาจากกระเป๋ากางเกง"),
    epNpc("เสือด่าง","สัญญาของลูกข้า ข้าเก็บไว้ ข้อเดียวกันเป๊ะ ๆ เอาไปใช้เถอะ…ข้าชกผิดฝั่งมาครึ่งชีวิต ที่เหลือข้าจะยืนมุมเดียวกับเอ็ง","suea"),
    epN("เบาะแสชิ้นที่สาม: สัญญาลูกชายเสือด่าง เด็กทั่วภาคอีสานโดนสัญญาฉบับเดียวกัน")],
   lose:()=>[epN("ค่ายถอยกลับก่อน เสือด่างยืนมองรถตู้นาคาอยู่ที่ลานจอดรถคนเดียว")]},
  {id:"i4",dest:"buriram",after:"i3",name:"พี่นิลที่มุมฝั่งโน้น",bg:"fair",ring:"bg_ring_buriram.webp",
   foes:[{qk:"ep_i3",t:"นาคาสั่งให้ข้าทำค่ายเอ็งให้อาย ต่อหน้าพี่ชายทับทิมด้วย"},{qk:"ep_i4",t:"หัวหน้าแมวมองอีสานไม่เคยแพ้ค่ายไหน และจะไม่แพ้ค่ายผู้หญิง"}],
   between:["ที่มุมฝั่งนาคา พี่นิลหยิบผ้าเช็ดตัวขึ้นมาถือไว้ แต่ไม่ได้โยน"],
   intro:(G,T)=>[epMeet(G,T,"isan"),
    epN("นาคาจัดเวทีท้าค่ายศิริชัยกลางลานงานวัดบุรีรัมย์ และส่งพี่นิลมานั่งเป็นพี่เลี้ยงมุมฝั่งนาคา"),
    epNpc("พี่นิล",(G.seen||{})["rgd_tabtim_ms_1"]?"…ข้ายอมรับแล้วว่าเตะเอ็งดีกว่าหมัดข้า แต่วันนี้นาคาสั่งให้ข้ามานั่งตรงนี้ เอ็งไม่ต้องถาม":"…นาคาสั่งให้ข้ามานั่งตรงนี้ เอ็งไม่ต้องถาม","nil"),
    epC("isan","sad","พี่นิล…พี่บ่เคยบอกทับทิมเลยว่าเซ็นนาคาไปทำไม"),
    epNpc("พี่นิล","เอ็งไม่ต้องรู้","nil")],
   go:"ขึ้นเวที ชกให้พี่นิลเห็น",
   win:(G,T)=>[epN("ยกสุดท้าย นักมวยนาคากำลังจะลุกขึ้นสู้ต่อ พี่นิลกลับกระซิบอะไรบางอย่างกับเขา แล้วโยนผ้าเช็ดตัวลงเวทีเอง"),
    epNpc("พี่นิล","…พอแล้ว ข้าไม่อยากให้ใครเจ็บเพิ่มอีก","nil"),
    epN("แมวมองนาคาหันมาต่อว่าพี่นิลเสียงดัง พี่นิลเดินออกจากลานไปเฉย ๆ ไม่หันกลับมาอีก"),
    epC("isan","sad","พี่นิลโยนผ้าเองเลยเด้อ…ทับทิมบ่เคยเห็นพี่ยอมแพ้แทนคนอื่นมาก่อน")],
   lose:()=>[epN("ค่ายถอยกลับก่อน พี่นิลยังนั่งอยู่ที่มุมฝั่งนาคา ไม่ได้มองมาทางนี้สักครั้ง")]},
  {id:"i5",dest:"ubon",after:"i4",name:"จดหมายที่ไม่ได้ส่ง",bg:"mekong",ring:"bg_ring_ubon.webp",clue:"จดหมายของพี่นิล",
   foes:[{qk:"ep_i2",t:"ค่ายเก่านี่จะปิดแล้ว เด็กทุกคนย้ายไปนาคาหมดแล้ว"},{qk:"ep_i3",t:"ตาแก่คนนี้ขวางทางนาคามาสิบปี คืนนี้ต้องจบ"}],
   between:["ครูมวยเฒ่ายืนบังประตูห้องเก็บของไว้ ไม่ยอมขยับแม้แต่ก้าวเดียว"],
   intro:(G,T)=>[epMeet(G,T,"isan"),
    epN("ค่ายมวยเก่าไม้ทั้งหลังริมโขงที่โขงเจียม ป้ายค่ายสีลอกจนอ่านไม่ออก เหลือเด็กซ้อมอยู่สองคน"),
    epC("isan","happy","ค่ายนี้แหละที่พ่อมาเรียนตอนหนุ่ม ๆ เด้อ ครูมวยที่นี่เป็นคนสอนเตะโคราชให้พ่อ"),
    epN("ครูมวยเฒ่าผมขาวทั้งหัวเดินออกมาต้อนรับ ข้างหลังมีคนของนาคาสองคนกำลังยกกระสอบทรายขึ้นรถ"),
    epN("ครูพูดเบา ๆ ว่ามีของชิ้นหนึ่งต้องให้ทับทิม แต่ต้องไล่คนพวกนี้ไปก่อน")],
   win:(G,T)=>[epN("คนของนาคาขนกระสอบทรายกลับลงมาวางที่เดิม แล้วขับรถออกไป ครูมวยเฒ่าเปิดลิ้นชักโต๊ะไม้ หยิบซองจดหมายยับ ๆ ออกมา"),
    epN("ลายมือพี่นิล จ่าหน้าถึงทับทิม ไม่เคยถูกส่ง \"พ่อหลังพัง ต้องผ่าตัดสองแสน ข้าเซ็นนาคาเอาเงินก้อนแรกมาจ่ายหมอ อย่าบอกพ่อ อย่ามาเซ็นตามข้า สัญญามันกินคน เอ็งเตะสวยอยู่แล้ว ไม่ต้องให้ใครซื้อ\""),
    epC("isan","sad","…พี่นิล…ที่พี่ด่าทับทิมมาตลอด…"),
    epN("ครูมวยเฒ่าบอกว่าพี่นิลเขียนจดหมายนี้ที่ค่ายนี้ คืนก่อนไปเซ็นสัญญา แล้วฝากไว้เพราะไม่กล้าส่ง"),
    epN("เบาะแสชิ้นที่สี่: จดหมายของพี่นิล นาคาลีกมีค่าปรับที่พี่นิลจ่ายไม่ไหว")],
   lose:()=>[epN("ค่ายถอยกลับก่อน ครูมวยเฒ่ายังยืนเฝ้าประตูห้องเก็บของอยู่คนเดียว")]}],
 fin:{bg:"tvstudio",ring:"bg_tvstudio.webp",
  foes:[{qk:"ep_i3",t:"คู่เปิดของศึกพี่น้อง ถ่ายทอดสดทั่วประเทศ เตรียมเป็นข่าวได้เลย"},{qk:"ep_i2",t:"แมวมองบอกว่าถ้าข้าชนะ ข้าได้เซ็นสัญญาใหม่ เงินสองเท่า"},{qk:"ep_i4",t:"ชนะข้าได้ ค่อยมาพูดเรื่องสัญญา"}],
  between:["ไฟสตูดิโอหันมาทางมุมค่ายศิริชัย พี่เพชรยืนกอดอกอยู่หลังกล้อง","ห้องควบคุมสั่งตัดเข้าโฆษณา แต่ช่างกล้องไม่ยอมตัด"],
  intro:G=>[epN("นาคาลีกประกาศจัด \"ศึกพี่น้องแห่งโคราช\" ถ่ายทอดสดทั่วประเทศ คู่เอก: พี่นิล ปะทะ ทับทิม"),
   epNpc("พี่เพชร","มันจัดให้พี่น้องตีกันออกทีวี…พ่อดูข่าวแล้วไม่กินข้าวทั้งวัน","phet"),
   epNpc("น้องชายทับทิม","ผมอ่านสัญญาพี่นิลจบแล้วครับ ค่าปรับข้อ 14.3 ใช้กับคนที่ถูกบังคับไม่ได้ ถ้ามีหลักฐานว่านาคาบังคับเด็ก สัญญาทั้งชุดเป็นโมฆะ"),
   (G.seen||{})["rgd_tabtim_ms_1"]?epC("isan","sad","ทับทิมกับพี่นิลชกกันมาแล้วที่หลังบ้าน ยกเดียวก็รู้กันแล้วเด้อ…บ่ต้องให้ใครถ่ายทอดสดอีก"):null,
   epC("isan","angry","หลักฐานสี่ชิ้นอยู่กับเราแล้วเด้อ…ก่อนคู่เอก นาคาให้ค่ายศิริชัยชกคู่รองสามคู่ ถ้าเราชนะครบ ทับทิมจะขอไมค์"),
   epN("สตูดิโอใหญ่ที่โคราช ไฟเวทีสีเขียวทอง ป้ายนาคาเอเนอร์จี้ดริงค์เต็มผนัง พี่นิลนั่งก้มหน้าอยู่มุมห้องแต่งตัว")],
  win:G=>[epN("ทับทิมเดินขึ้นเวทีถือไมค์ ยื่นแฟ้มหลักฐานสี่ชิ้นให้กล้องถ่าย: สัญญาเด็ก ใบรายงานแพทย์ สัญญาลูกเสือด่าง จดหมายของพี่นิล"),
   epC("isan","sad","ทับทิมจะไม่ชกกับพี่ชายตัวเองให้ใครดูเด้อ…พี่นิลเซ็นเพราะพ่อ บ่ใช่เพราะเงิน"),
   epNpc("พี่นิล","…เอ็งเอาจดหมายนั่นมาจากไหน","nil"),
   epN("พี่นิลลุกขึ้นช้า ๆ หยิบสัญญานาคาลีกจากมือแมวมองที่ยืนข้างเวที แล้วฉีกเป็นสองท่อนต่อหน้ากล้อง"),
   epNpc("พี่เพชร","…บ้านเรา ไม่ขายลูกหลานให้ใคร","phet_smile"),
   epNpc("พี่นิล",(G.seen||{})["rgd_tabtim_ms_1"]?"อย่าคิดว่าข้าจะกอดเอ็งนะ…เรื่องเตะ ข้าพูดไปแล้วที่บ้าน ไม่พูดสองรอบ":"อย่าคิดว่าข้าจะกอดเอ็งนะ…เตะเอ็งน่ะ ยังพอดูได้","nil_smirk"),
   epN("สัปดาห์ต่อมา ข่าวนาคาลีกยกเลิกสัญญาเด็กอีสานทั้งหมดขึ้นหน้าหนึ่ง ลูกชายเสือด่างได้กลับไปเรียนหนังสือ")],
  lose:G=>[epN("ค่ายศิริชัยแพ้คู่รอง นาคาเลื่อนคู่เอกออกไปอีกสองสัปดาห์ ทับทิมยังกอดแฟ้มหลักฐานไว้แน่น")]},
 invite:G=>[epN("ทับทิม พี่เพชร และพี่นิล ขับกระบะมาถึงค่ายศิริชัย หลังกระบะมีบั้งไฟลูกใหม่หนึ่งลูก ลายแมวส้มเพนต์มือ"),
  epNpc("พี่เพชร","พ่อฝากมาบอก ลานมวยเก่าหลังบ้านที่พิมาย ไม่มีใครใช้มาสิบปีแล้ว…พ่ออยากให้ค่ายเอ็งเอาไปเปิดสอนเด็กแถวนั้น แทนนาคา","phet_smile"),
  epNpc("พี่นิล","ข้าแค่ขับรถมาส่ง ไม่ได้มาขอบคุณ","nil"),
  epC("isan","happy","พี่นิลขับรถมาสี่ร้อยกิโลเพื่อมาส่งเด้อ ฮ่า ๆ"),
  epN("คืนนั้นสามพี่น้องจุดบั้งไฟลายแมวส้มกลางลานค่ายศิริชัย บั้งไฟพุ่งขึ้นตรงไปบนฟ้าไม่เอียงเลยสักนิด"),
  epN("ค่ายศิริชัยเปิดสาขาภาคอีสานได้แล้ว · ไปดูที่ดินได้ที่ ค่าย ▸ สาขา · ลานมวยเก่าที่พิมายได้ราคาพิเศษ")],
 /* the special round: the three siblings light the orange-cat rocket together (RG_RKT with its own title and target) */
 inviteAfter:(G,done)=>{if(typeof RG_RKT==="undefined"){done();return;}
   playScene([epC("isan","happy","พี่ผู้จัดการ ช่วยเล็งอีกรอบเด้อ! คราวนี้สามพี่น้องจุดพร้อมกัน ขอสูงกว่าทุกลูกที่บ้านเคยจุดมา!")],()=>RG_RKT.open(best=>{const ok=best>=280;if(typeof rgMeet==="function")rgMeet(G,"tabtim",ok?3:1);G.rep=(G.rep||0)+(ok?1:0);save();
     playScene([epN(ok?`บั้งไฟลายแมวส้มพุ่งขึ้นไป ${best} เมตร สูงกว่าทุกลูกที่บ้านทับทิมเคยจุดมา พี่นิลยกมือขึ้นปิดหน้า แต่ทุกคนเห็นว่าเขายิ้ม`:`บั้งไฟลายแมวส้มขึ้นไป ${best} เมตร ยังไม่สุดฟ้า แต่สามพี่น้องหัวเราะกันจนนั่งลงกับพื้น`),
       {n:"npc",who:"พี่เพชร",img:"phet_smile",t:ok?"…ลูกนี้ของพวกเอ็งสามคน ไม่ใช่ของข้าคนเดียวแล้ว":"ปีหน้าค่อยจุดใหม่ ทั้งสามคน"}],done,{bg:"camp_night",look:"casual"});},{title:"บั้งไฟแมวส้ม · สามพี่น้อง",who:"เป้าสามพี่น้อง",mark:280}),{bg:"camp_night",look:"casual"});}};

/* ================= ภาคใต้ · ชบา · หมีขาวแห่งอันดามัน ================= */
/* never rewrite her past: the boat capsized in a storm, the old rope, her brother's "เธอม่ายผิด" letter live in her own chapters.
   The epic is White Bear chasing the family's boatyard; the clash makes her sail into a storm again, her brother walking at the end. */
EPIC.south={title:"หมีขาวแห่งอันดามัน",cid:"chaba",land:2,inviteBg:"pier_south",
 eps:[
  {id:"s1",dest:"chumphon",name:"ร้านกาแฟปากน้ำชุมพร",bg:"night_south",ring:"bg_ring_chumphon.webp",clue:"ใบเสร็จค่าคุ้มครอง",
   ally:{role:"mgr",nm:"เจ๊ฮวย เจ้าของร้านกาแฟปากน้ำ",sk:4,tr:"stingy"},
   foes:[{qk:"ep_s1",t:"ร้านนี้จ่ายช้าสองเดือน เดือนนี้ต้องจ่ายสองเท่า"},{qk:"ep_s2",t:"บาร์ภูเก็ตปิดไป แต่หมีขาวยังหิวอยู่"}],
   between:["เจ๊ฮวยวางกาเฟลงบนเตา แล้วตะโกนบอกทั้งร้านว่า \"วันนี้กาแฟฟรี ใครอยากดูมวยก็นั่งลง\""],
   intro:(G,T)=>[epMeet(G,T,"south"),
    epNpc("พี่ชายชบา","ร้านกาแฟเจ๊ฮวยที่ปากน้ำชุมพรโทรมา บอกว่ามีคนมาเก็บค่าคุ้มครองอีกแล้ว ใบเสร็จหัวเดียวกับบาร์ไวต์แบร์เป๊ะ","chaba_bro"),
    epC("south","angry","…บาร์ปิดแล้ว แต่หมียังไม่ตาย"),
    epNpc("พี่ชายชบา","ได้ข่าวว่าบอริสออกมาเดินลอยหน้าอยู่ที่ท่าเรือภูเก็ตแล้ว คนของมันกระจายไปเก็บเงินตามท่าเรือจังหวัดอื่นแทน","chaba_bro_sad"),
    epN("ร้านกาแฟโบราณริมปากแม่น้ำ โต๊ะหินอ่อน กาเฟเดือดอยู่บนเตาถ่าน ชายต่างชาติสองคนนั่งกินโรตีโดยไม่จ่ายเงิน"),
    epNpc("เจ๊ฮวย","อั๊วเปิดร้านมาสี่สิบปี ไม่เคยจ่ายค่าคุ้มครองให้ใคร…แต่เดือนนี้ลูกน้องมันพังกระจกร้านอั๊วไปบานหนึ่งแล้ว")],
   win:(G,T)=>[epN("ชายต่างชาติสองคนวิ่งออกจากร้าน ทิ้งสมุดใบเสร็จไว้บนโต๊ะหินอ่อน"),
    epNpc("เจ๊ฮวย","ใบเสร็จนี่…ลายเซ็นข้างล่างไม่ใช่บอริส เป็นคนชื่อดิมา"),
    epC("south","sad","ดิมา…มือขวาบอริส ยังอยู่ในภาคใต้"),
    epNpc("เจ๊ฮวย","กาแฟลื้อทุกแก้ว อั๊วไม่คิดเงินตลอดชีวิต…แล้วสมุดบัญชีค่ายลื้อ ส่งมาให้อั๊วดูบ้าง อั๊วเห็นตัวเลขแล้วมันคันมือ"),
    epN("เบาะแสชิ้นแรก: ใบเสร็จค่าคุ้มครอง ไวต์แบร์ยังเก็บเงินอยู่ทั่วภาคใต้")],
   lose:()=>[epN("ค่ายถอยกลับก่อน เจ๊ฮวยปิดร้านเร็วกว่าทุกวัน")]},
  {id:"s2",dest:"surat",name:"บ้านแม่มะลิที่ไชยา",bg:"mali_home",ring:"bg_ring_surat.webp",clue:"ตารางเรือขนของเถื่อน",
   foes:[{qk:"ep_s2",t:"บ้านนี้ขวางทางรถไปท่าเรือดอนสัก ต้องย้าย"},{qk:"ep_s1",t:"ยายแก่ไม่ยอมเซ็น งั้นเรามาคุยกับค่ายมวยแทน"}],
   between:["แม่มะลิยืนถือไม้กวาดอยู่หน้าบ้าน ไม่ยอมถอยไปไหน"],
   intro:(G,T)=>[epMeet(G,T,"south"),
    epN("บ้านไม้หลังเล็กที่ไชยา เปลญวนแกว่งอยู่ใต้ถุน กล้วยไม้ในกระถางห้อยเต็มชาน มีรถกระบะสีดำจอดขวางหน้าบ้านอยู่สองคัน"),
    epNpc("แม่มะลิ","มีคนมาขอซื้อบ้านทุกวันเลยลูก บอกว่าจะทำถนนไปท่าเรือ…แม่ไม่ขาย บ้านนี้พ่อมะลิสร้าง","mali_mom"),
    epHas(G,T,"mali")?{n:"mali",l:"casual",f:"angry",t:"ใครมายุ่งกับบ้านแม่ มะลิไม่ยอมนะคะ!"}:epN("มะลิโทรมาจากค่าย เสียงสั่น \"ฝากดูแลแม่ด้วยนะคะ\""),
    (epHas(G,T,"mali")&&(G.flags||{}).chabaMali)?{n:"chaba",l:"casual",f:"sad",t:"…มะลิ ไชยา ไม่ได้กลับมาด้วยกันนานแล้ว",with:"mali"}:epHas(G,T,"mali")?epN("ชบายืนรออยู่ที่รั้วหน้าบ้าน ไม่ยอมเดินเข้าไป มะลิหันมามองแวบหนึ่งแล้วหันกลับไปหาแม่"):epC("south","sad","…ไชยา ฉานไม่ได้กลับมานานแล้ว")],
   win:(G,T)=>[epN("รถกระบะสีดำสองคันถอยออกไปทางท่าเรือ คนขับทำกระดาษหล่นไว้แผ่นหนึ่ง เป็นตารางเรือเข้าออกท่าดอนสักตอนตีสอง"),
    epNpc("แม่มะลิ","ขอบใจนะลูก…ขอบใจทั้งค่าย","mali_mom_tear"),
    (epHas(G,T,"mali")&&(G.flags||{}).chabaMali)?{n:"mali",l:"casual",f:"happy",t:"ชบา…คืนนี้นอนบ้านมะลินะ เหมือนตอนเด็ก ๆ",with:"chaba"}:null,
    (epHas(G,T,"mali")&&(G.flags||{}).chabaMali)?{n:"chaba",l:"casual",f:"flustered",t:"…อือ",with:"mali"}:null,
    epN("เบาะแสชิ้นที่สอง: ตารางเรือขนของเถื่อน ไวต์แบร์ขนของผ่านท่าเรือดอนสักทุกคืน")],
   lose:()=>[epN("ค่ายถอยกลับก่อน แม่มะลิยังนั่งเฝ้าบ้านอยู่ใต้ถุนทั้งคืน")]},
  {id:"s3",dest:"surat",after:"s2",name:"ดิมาเอาคืนที่ดอนสัก",bg:"pier_south",ring:"bg_pier_south.webp",
   foes:[{qk:"ep_s2",t:"บอสบอกว่า ค่ายผู้หญิงชอบยุ่ง ต้องสอนให้รู้"},{qk:"ep_s3",t:"ที่ภูเก็ตฉันแพ้ เพราะฉันไม่ได้เตรียมตัว คืนนี้ฉันเตรียมมาแล้ว"}],
   between:["เรือข้ามฟากลำสุดท้ายเปิดไฟส่องเวทีบนท่าเรือ ผู้โดยสารมุงดูกันเต็มดาดฟ้า"],
   intro:(G,T)=>[epMeet(G,T,"south"),
    epN("ท่าเรือดอนสักตอนตีสอง ตรงตามตารางที่ได้มา เรือเร็วสีดำลำหนึ่งกำลังขนลังไม้ขึ้นรถบรรทุก"),
    epN("ชายตัวสูงผมสั้นเดินออกมาจากหลังลังไม้ ชบาจำได้ทันที ดิมา มือขวาของบอริส"),
    epC("south","angry","…เรือเร็วลำนั้น ฉานจำเสียงเครื่องมันได้")],
   go:"ขวางรถบรรทุก ขึ้นชกบนท่าเรือ",
   win:(G,T)=>[epN("ดิมานั่งพิงลังไม้ ยกมือยอมแพ้ ตำรวจน้ำเปิดไซเรนเข้ามาที่ท่าพอดี"),
    epN("ดิมาพูดภาษาไทยปนอังกฤษว่า บอริสย้ายของทั้งหมดไปเก็บที่ภูเก็ตแล้ว รอคืนที่พายุเข้า ตอนที่ไม่มีเรือตำรวจกล้าออก"),
    epC("south","sad","…คืนพายุ")],
   lose:()=>[epN("เรือเร็วสีดำหายเข้าไปในความมืด ค่ายต้องกลับมาใหม่ทริปหน้า")]},
  {id:"s4",dest:"nakhonsi",name:"หนังตะลุงปากพนัง",bg:"nangtalung",ring:"bg_ring_nakhonsi.webp",clue:"คนเห็นเหตุการณ์",
   ally:{role:"coach",nm:"ไต๋หมาด ไต๋เรือปากพนัง",sk:4,tr:"hot"},
   foes:[{qk:"ep_s1",t:"เรือพวกนี้ติดหนี้ไวต์แบร์ ยึดได้ทุกลำ"},{qk:"ep_s2",t:"หนังตะลุงพูดอะไรก็ได้ แต่ในทะเลพูดไม่ได้"}],
   between:["นายหนังตะลุงพากย์เสียงตัวตลกเยาะเย้ยคนของแก๊งกลางจอผ้า คนดูหัวเราะทั้งลาน"],
   intro:(G,T)=>[epMeet(G,T,"south"),
    epN("หมู่บ้านชาวประมงที่ปากพนัง เรือหัวโทงสิบกว่าลำถูกโซ่ล่ามไว้กับเสา ชาวประมงนั่งเงียบอยู่ใต้ร่มไม้ ไม่มีใครกล้าพูด"),
    epNpc("พ่อชบา","ชาวบ้านกลัว ไม่มีใครยอมเล่าอะไรเลย…แต่คืนนี้วัดมีหนังตะลุง คนทั้งหมู่บ้านจะมาดู","chaba_dad"),
    epGirl(G,T,{rin:"ถ้าคนไม่กล้าพูดตรง ๆ ให้หนังตะลุงพูดแทนสิคะ",mali:"มะลิเคยดูหนังตะลุงกับแม่ทุกงานวัดเลยค่ะ ตัวตลกพูดอะไรก็ไม่มีใครโกรธ",any:"ให้หนังตะลุงเล่าเรื่องของแก๊งให้ทั้งหมู่บ้านดู คนจะได้กล้าพูด"}),
    epN("คืนนั้นนายหนังตะลุงยอมเล่นเรื่องใหม่ \"หมีขาวยึดเรือ\" ไอ้เท่งกับหนูนุ้ยด่าหมีขาวกลางจอผ้า คนของแก๊งที่ยืนดูอยู่หน้าลานเริ่มหน้าแดง")],
   win:(G,T)=>[epN("คนของแก๊งวิ่งหนีออกจากลานวัด ชาวประมงลุกขึ้นปลดโซ่เรือกันเองทีละลำ"),
    epNpc("ไต๋หมาด","ข้าจะพูดแล้ว…คืนที่แก๊งมันยึดเรือ ข้าได้ยินมันคุยกัน มันบอกว่าที่ต่อไปคือ \"อู่ซ่อมเรือที่ราไวย์\" ของบ้านชบา"),
    epC("south","angry","…อู่ของพ่อ"),
    epNpc("ไต๋หมาด","นักมวยเอ็งยืนบนดินแข็งเกินไป…วันไหนเอาขึ้นเรือข้าสักอาทิตย์ ขาจะแน่นเหมือนรากโกงกาง"),
    epN("เบาะแสชิ้นที่สาม: คนเห็นเหตุการณ์ ไวต์แบร์จะยึดอู่ซ่อมเรือของครอบครัวชบา")],
   lose:()=>[epN("ค่ายถอยกลับก่อน เรือหัวโทงยังถูกโซ่ล่ามไว้กับเสา")]},
  {id:"s5",dest:"songkhla",name:"ร้านในเครือที่ระโนด",bg:"sea",ring:"bg_ring_songkhla.webp",clue:"วันขนของคืนพายุ",
   ally:{role:"teacher",nm:"ครูเอมี่ ครูสอนภาษาอังกฤษที่สงขลา",sk:4,tr:"eng"},
   foes:[{qk:"ep_s2",t:"ร้านพวกนี้รวมตัวกันเพราะค่ายแก พวกมันจะเสียใจ"},{qk:"ep_s3b",t:"ดิมาโดนจับ ฉันมาแทน และฉันจะไม่แพ้เหมือนมัน"}],
   between:["เจ้าของร้านอาหารในเครือสิบกว่าร้านยืนเรียงแถวหน้าร้าน ไม่มีใครยอมปิดร้าน"],
   intro:(G,T)=>[epMeet(G,T,"south"),
    epN("ร้านอาหารใต้ในเครือของครอบครัวชบาที่ระโนด สิบกว่าร้านติดป้ายเหมือนกันทุกร้าน \"ที่นี่ไม่จ่ายค่าคุ้มครอง\""),
    epN("ครูสอนภาษาอังกฤษชื่อเอมี่ แปลข้อความเสียงของคนแก๊งที่ร้านอัดไว้ได้ประโยคหนึ่ง: \"คืนที่พายุเข้าราไวย์ บอสจะขนของขึ้นที่อู่\""),
    epC("south","sad","…พายุ"),
    epN("ชบามองท้องฟ้าทางทิศตะวันตกนานกว่าปกติ เมฆเริ่มก่อตัวเหนือทะเล")],
   win:(G,T)=>[epN("คนของแก๊งขึ้นรถหนีไป ร้านทั้งสิบกว่าร้านเปิดไฟพร้อมกัน แจกขนมจีนแกงใต้ให้ทุกคนที่มาดู"),
    epNpc("ครูเอมี่","ข้อความเสียงพวกนั้น ครูแปลเป็นตัวหนังสือส่งตำรวจแล้วนะคะ…จากนี้ใครพูดอะไรเร็ว ๆ ใส่ค่ายนี้ ครูแปลให้ฟรี"),
    epNpc("พี่ชายชบา","กรมอุตุฯ ประกาศแล้ว พายุเข้าราไวย์ภายในสองสัปดาห์…ชบา เอ็งไม่ต้องออกทะเลก็ได้นะ","chaba_bro_sad"),
    epC("south","sad","…ถ้าฉานไม่ออก อู่ของพ่อก็ไม่เหลือ"),
    epN("เบาะแสชิ้นที่สี่: วันขนของคืนพายุ บอริสจะยึดอู่ซ่อมเรือของครอบครัวชบาคืนที่พายุเข้าราไวย์")],
   lose:()=>[epN("ค่ายถอยกลับก่อน ร้านในเครือยังติดป้ายเดิมไว้ทุกร้าน")]}],
 fin:{bg:"pier_south",ring:"bg_pier_south.webp",
  foes:[{qk:"ep_s2",t:"บอสบอกว่าไม่ว่าพายุจะแรงแค่ไหน ของต้องขึ้นฝั่งคืนนี้"},{qk:"ep_s3",t:"ฉันหนีออกมาจากคุกเพื่อคืนนี้ ฉันจะไม่แพ้อีก"},{qk:"ep_s4",t:"เด็กผู้หญิงที่ขับเรือฝ่าพายุมาได้…ฉันเคารพนะ แต่ท่าเรือนี้เป็นของฉันแล้ว"}],
  between:["ฝนตกหนักจนมองไม่เห็นปลายท่าเรือ ไฟฉายทุกดวงของชาวประมงส่องมาที่เวที","บอริสถอดโค้ทยาวโยนลงทะเล แล้วก้าวขึ้นเวทีเอง"],
  intro:G=>[epN("พายุเข้าราไวย์ตามที่ประกาศ ลมแรงจนต้นมะพร้าวโน้มลงแตะทราย เรือประมงทุกลำผูกโซ่ไว้กับท่า ไม่มีลำไหนกล้าออก"),
   epNpc("พี่ชายชบา","เรือเร็วของบอริสจะเข้ามาทางแนวหินตอนเที่ยงคืน ถ้ามีคนล่อมันให้อ้อมไปทางร่องน้ำลึก มันจะเข้าอู่ไม่ได้","chaba_bro"),
   epC("south","sad","…ฉานจะออกเรือใบ"),
   epNpc("พี่ชายชบา","ชบา…","chaba_bro_sad"),
   epC("south","angry","พี่ถือวิทยุ นำทางให้ฉานจากฝั่ง เหมือนตอนพี่สอนฉานแล่นเรือครั้งแรก"),
   epN("ชบากางใบเรือลำเล็กออกไปกลางพายุ เสียงพี่ชายดังมาจากวิทยุทุกสิบวินาที \"ซ้าย…ประคองไว้…อีกนิด\" เรือเร็วของบอริสไล่ตามแสงไฟท้ายเรือใบออกไปทางร่องน้ำลึก"),
   epN("ที่ท่าเรือ คนของบอริสที่รออยู่บนฝั่งหันมาเจอค่ายศิริชัยยืนขวางทางเข้าอู่")],
  /* the special round: Chaba sails into the storm (RG_SAIL storm mode) while the camp holds the pier */
  pre:(G,go)=>{if(typeof RG_SAIL==="undefined"){go();return;}
   playScene([epN("ก่อนเปิดเวทีบนท่าเรือ ทุกสายตาจ้องไปที่แสงไฟท้ายเรือใบลำเล็กกลางพายุ…")],()=>RG_SAIL.open(won=>{const S=epS(G,"south");S.storm=won?1:0;if(typeof rgMeet==="function")rgMeet(G,"chaba",won?3:1);save();
     playScene([epN(won?"เรือเร็วของบอริสไล่ตามแสงไฟออกไปทางร่องน้ำลึก แล้วเกยหินอยู่กลางทะเล ลูกน้องบนฝั่งเหลือแค่สามคน":"เรือเร็วของบอริสหักหลบกลับเข้าฝั่งได้ บอริสกระโดดขึ้นท่าเรือมาเอง ชบายังลอยลำอยู่กลางพายุ")],go,{bg:"pier_south",look:"casual"});},{storm:1}),{bg:"sea",look:"casual"});},
  win:G=>[epN("บอริสนั่งลงบนพื้นท่าเรือกลางสายฝน หัวเราะเสียงต่ำ แล้วยื่นข้อมือให้ตำรวจน้ำที่เพิ่งมาถึงเอง"),
   epN("ไกลออกไปกลางทะเล แสงไฟท้ายเรือใบลำเล็กยังลอยอยู่ กำลังแล่นกลับเข้าฝั่งช้า ๆ"),
   epNpc("พี่ชายชบา","เอ็งกลับมาแล้ว…เอ็งกลับมาจากพายุได้แล้ว","chaba_bro"),
   epC("south","flustered","…อือ กลับมาแล้ว"),
   epN("สัปดาห์ต่อมา ข่าวแก๊งไวต์แบร์ถูกจับยกแก๊งขึ้นหน้าหนึ่งทั่วภาคใต้ ร้านในเครือทุกร้านลดราคาให้ลูกค้าหนึ่งวันเต็ม")],
  lose:G=>[epN("พายุแรงเกินไป ทั้งค่ายต้องถอยกลับขึ้นฝั่ง บอริสยังไม่ได้ขนของ พายุลูกต่อไปจะมาในอีกสองสัปดาห์")]},
 invite:G=>[epN("รุ่งเช้าหลังพายุ ท้องฟ้าราไวย์ใสจนเห็นเกาะไกล ๆ ชาวประมงช่วยกันเก็บกิ่งไม้ที่หักบนท่าเรือ"),
  epN("พี่ชายชบาลุกขึ้นจากรถเข็น จับราวท่าเรือ แล้วเดินทีละก้าวไปจนถึงปลายท่า โดยไม่มีใครพยุง"),
  epNpc("พี่ชายชบา","ถึงแล้ว…ปลายท่า ข้าบอกแล้วว่าปีหน้าข้าจะวิ่ง","chaba_bro_stand"),
  epNpc("พ่อชบา","ชาวประมงราไวย์ประชุมกันแล้ว ท่าเรือเก่าข้างอู่ไม่มีใครใช้ เขาอยากให้ค่ายมวยมาอยู่ \"ที่ตรงนี้ปลอดภัยแล้วเพราะค่ายมวย\"","chaba_dad_soft"),
  epC("south","happy","…ค่ายศิริชัยริมทะเล ฉานอยากเห็น"),
  epN("คืนพายุครั้งต่อมา ชบานอนหลับ"),
  epN("ค่ายศิริชัยเปิดสาขาภาคใต้ได้แล้ว · ไปดูที่ดินได้ที่ ค่าย ▸ สาขา · ท่าเรือชาวประมงราไวย์ได้ราคาพิเศษ")]};

/* ================= ภาคกลาง · อลิเซีย · เจ้าหญิงที่เลือกเอง ================= */
/* the villain is the sasaeng leader (back on new accounts after the ban). Sportygal (Alicia, Mabelle, Minnie) is their own group —
   Naka only sponsors Alicia, through her personal manager Krit, who turns out to be selling her schedule. */
EPIC.central={title:"เจ้าหญิงที่เลือกเอง",cid:"alicia",land:0,inviteBg:"sunflower_stage",
 eps:[
  {id:"c1",dest:"lopburi",name:"คลิปปลอมที่ลพบุรี",bg:"lopburi_monkeys",ring:"bg_ring_lopburi.webp",clue:"ไฟล์คลิปต้นฉบับ",
   ally:{role:"mgr",nm:"พี่โอ๊ต ช่างภาพอิสระ",sk:4,tr:"social"},
   foes:[{qk:"ep_c1",t:"คลิปนี้ยอดวิวล้านแล้ว แกจะมาลบได้ยังไง"},{qk:"ep_c2",t:"เจ้าหญิงต้องแพ้ คนดูชอบดูเจ้าหญิงแพ้"}],
   between:["ลิงฝูงหนึ่งกระโดดลงมาแย่งขาตั้งกล้องไปวิ่งเล่นบนกำแพงพระปรางค์ ตากล้องอีกคนวิ่งตามไม่ทัน"],
   intro:(G,T)=>[epMeet(G,T,"central"),
    epC("central","sad","คุณเห็นคลิปนั้นหรือยังคะ…\"อลิเซียโดนน็อกยกแรก\" มีคนแชร์ไปเป็นล้านแล้ว ฉันไม่เคยชกไฟต์นั้นเลย"),
    epNpc("มาเบลล์","บัญชีที่ปล่อยคลิปเป็นบัญชีใหม่ แต่ทำแฮชแท็กแบบเดียวกับซาแซงกลุ่มที่โดนแบนเป๊ะ","mabelle"),
    epN("กองถ่ายเล็ก ๆ ตั้งอยู่ข้างพระปรางค์สามยอด นักแสดงหญิงผมบลอนด์ใส่ชุดเหมือนอลิเซียกำลังแกล้งล้มซ้ำไปซ้ำมาให้กล้องถ่าย"),
    epN("ช่างภาพอิสระที่ยืนถ่ายลิงอยู่ใกล้ ๆ ชื่อพี่โอ๊ต บอกว่ากองนี้ถ่ายคลิปแบบนี้ทุกอาทิตย์ แล้วส่งไฟล์ให้ใครบางคนทางมือถือ")],
   win:(G,T)=>[epN("ลิงตัวหนึ่งถือฮาร์ดดิสก์ของกองถ่ายวิ่งมาวางไว้ตรงหน้าอลิเซีย แล้วกระโดดหนีไป ทุกคนหัวเราะจนน้ำตาไหล"),
    epNpc("พี่โอ๊ต","ไฟล์ต้นฉบับครบ มีเวลาถ่ายกับพิกัดติดมาด้วย…น้องจะเอาไปแจ้งความหรือลงเพจก็ได้ พี่ช่วยตัดคลิปให้"),
    epC("central","happy","ลิงลพบุรีช่วยฉันได้ด้วยเหรอคะ…I love this town"),
    epNpc("พี่โอ๊ต","คลิปปลอมพวกนี้ห่วยกว่ารูปลิงพี่อีก…ให้พี่ถ่ายรูปนักมวยค่ายนี้สักชุด คนจะได้เห็นของจริง"),
    epN("เบาะแสชิ้นแรก: ไฟล์คลิปต้นฉบับ ซาแซงกลับมาแล้วด้วยบัญชีใหม่")],
   lose:()=>[epN("ค่ายถอยกลับก่อน กองถ่ายยังถ่ายคลิปปลอมต่อไปข้างพระปรางค์")]},
  {id:"c2",dest:"suphan",name:"สายเบรกจักรยานมาเบลล์",bg:"river_bike",ring:"bg_ring_suphan.webp",clue:"ซาแซงเล่นงานเพื่อนของเธอ",
   ally:{role:"teacher",nm:"มาเบลล์ (Sportygal)",sk:5,tr:"fun"},
   foes:[{qk:"ep_c2",t:"เพื่อนเจ้าหญิงก็ต้องโดนด้วย ใครอยู่ใกล้เจ้าหญิงก็ต้องโดน"},{qk:"ep_c3",t:"หัวหน้าบอกว่าคราวหน้าจะไม่ใช่แค่สายเบรก"}],
   between:["มาเบลล์ลุกขึ้นยืนทั้งที่เข่ายังพันผ้า แล้วตะโกนเชียร์ค่ายศิริชัยเสียงดังกว่าใคร"],
   intro:(G,T)=>[epMeet(G,T,"central"),
    epN("สนามแข่งจักรยานที่อู่ทอง ก่อนปล่อยตัวสิบนาที มาเบลล์ล้มตอนลองลงเนิน เบรกไม่ทำงานทั้งสองข้าง"),
    epNpc("มาเบลล์","…สายเบรกโดนตัด ไม่ใช่ขาด มีรอยคัตเตอร์ชัด ๆ","mabelle"),
    epC("central","angry","เขาทำร้ายเพื่อนฉัน…เพราะเพื่อนฉันอยู่ใกล้ฉัน"),
    epN("หลังเต็นท์ตัวรถ มีกลุ่มคนถือแท่งไฟสีชมพูยืนถ่ายรูปมาเบลล์ที่นั่งพันเข่าอยู่ แล้วหัวเราะกัน")],
   win:(G,T)=>[epN("กลุ่มซาแซงวิ่งหนีไปทางลานจอดรถ ทิ้งคัตเตอร์ตัวเล็กไว้บนพื้นหลังเต็นท์"),
    epNpc("มาเบลล์","ฉันแข่งไม่ได้ปีนี้…แต่ปีหน้าฉันจะกลับมา และฉันจะไม่กลัว","mabelle_excited"),
    epNpc("มาเบลล์","ขาฉันหายเมื่อไหร่ ฉันจะสอนเด็ก ๆ ปั่นจักรยานแบบไม่ต้องกลัวใคร…ที่ไหนก็ได้ที่ไม่มีคนถือแท่งไฟ","mabelle"),
    epC("central","sad","Sportygal ต้องปลอดภัยทุกคน…ไม่ใช่แค่ฉัน"),
    epN("เบาะแสชิ้นที่สอง: ซาแซงเริ่มเล่นงานเพื่อนของอลิเซีย")],
   lose:()=>[epN("ค่ายถอยกลับก่อน มาเบลล์นั่งมองจักรยานที่เบรกพังอยู่คนเดียว")]},
  {id:"c3",dest:"phetchaburi",name:"อีเวนต์ที่ชะอำ",bg:"sea_day",ring:"bg_ring_phetchaburi.webp",clue:"ข้อมูลหลุดจากคนใกล้ตัว",
   foes:[{qk:"ep_c2",t:"เรารู้ทุกที่ที่เจ้าหญิงจะไป ทุกนาที ทุกห้อง"},{qk:"ep_c3",t:"หัวหน้ามีตารางของเธอก่อนผู้จัดการค่ายแกอีก"}],
   between:["อลิเซียคว้าไมค์จากพิธีกร แล้วขอให้ทุกคนในงานเก็บมือถือลงกระเป๋า"],
   intro:(G,T)=>[epMeet(G,T,"central"),
    epN("อีเวนต์แบรนด์ชุดว่ายน้ำริมหาดชะอำ อลิเซียเปลี่ยนห้องแต่งตัวสามครั้ง แต่กลุ่มซาแซงไปรอหน้าห้องใหม่ทุกครั้ง ก่อนทีมงานจะรู้เสียอีก"),
    epNpc("มิ้นท์","ด-ดิฉันส่งตารางให้แค่ทีมงานในปฏิทินกลางของวงนะคะ ตั้งแต่คุณกฤตออกไป ดิฉันไม่ให้ใครอีกเลย…","mint_flustered"),
    epC("central","sad","ตารางห้องแต่งตัวนี่ฉันเพิ่งรู้เมื่อชั่วโมงก่อนเองค่ะ…แล้วเขารู้ได้ยังไง"),
    epGirl(G,T,{rin:"ข้อมูลหลุดเร็วกว่าที่คนนอกจะรู้ได้ คนปล่อยต้องอยู่ในทีม",ploy:"ปฏิทินกลางนั่นแหละ ใครยังเข้าได้บ้าง",any:"ข้อมูลหลุดจากข้างในแน่ ๆ"})],
   win:(G,T)=>[epN("กลุ่มซาแซงแตกกระเจิงไปตามชายหาด มือถือเครื่องหนึ่งตกอยู่บนทราย หน้าจอเปิดค้างไว้ที่แชตกลุ่ม"),
    epN("ในแชตมีตารางชีวิตอลิเซียทั้งสัปดาห์ ส่งมาจากบัญชีชื่อ \"K.\" ทุกเช้าวันจันทร์"),
    epC("central","sad","…K."),
    epN("เบาะแสชิ้นที่สาม: ข้อมูลหลุดจากคนใกล้ตัว บัญชีชื่อ K. ส่งตารางของเธอให้ซาแซงทุกสัปดาห์")],
   lose:()=>[epN("ค่ายถอยกลับก่อน กลุ่มซาแซงยังยืนรอหน้าห้องแต่งตัวห้องใหม่อยู่")]},
  {id:"c4",dest:"phetchaburi",after:"c3",name:"หัวหน้าซาแซงมาเอง",bg:"night_central",ring:"bg_ring_phetchaburi.webp",
   foes:[{qk:"ep_c3",t:"หัวหน้าจะลงมาเอง พวกแกเตรียมตัวได้เลย"},{qk:"ep_c4",t:"ฉันรักเธอมากกว่าทุกคนในโลก เพราะฉะนั้นเธอเป็นของฉัน"}],
   between:["หัวหน้าซาแซงถอดหน้ากากผ้าออก ยิ้มให้กล้องมือถือของตัวเองก่อนก้าวขึ้นเวที"],
   intro:(G,T)=>[epMeet(G,T,"central"),
    epN("คืนที่สองที่เพชรบุรี โทรศัพท์ของอลิเซียได้ข้อความจากบัญชีใหม่ \"ลงมาที่ลานจอดรถโรงแรม ถ้าไม่ลงมา เพื่อนเธอคนต่อไปจะเจ็บกว่าเดิม\""),
    epC("central","angry","ฉันจะลงไปเองค่ะ…แต่ไม่ได้ลงไปคนเดียว"),
    epN("ลานจอดรถมีคนถือแท่งไฟยืนเป็นวงกลม ตรงกลางเป็นชายที่เคยเป็นนักมวยสมัครเล่น หัวหน้าแฟนคลับที่โดนแบนไปแล้ว")],
   go:"ลงไปพร้อมกันทั้งค่าย",
   win:(G,T)=>[epN("หัวหน้าซาแซงนั่งลงกับพื้น ยังยิ้มอยู่ \"ไม่เป็นไร ฉันมีบัญชีอีกสิบบัญชี และฉันมีคนในทีมเธอ\""),
    epN("เขาหายไปกับรถตู้คันหนึ่งก่อนรปภ.โรงแรมจะมาถึง"),
    epC("central","sad","คนในทีมฉัน…ฉันไม่อยากเชื่อเลยค่ะ")],
   lose:()=>[epN("หัวหน้าซาแซงหัวเราะแล้วเดินกลับขึ้นรถตู้ไป ยังเหลือเรื่องให้แก้ในทริปหน้า")]},
  {id:"c5",dest:"chanthaburi",after:"c4",name:"ทีมบาสของมินนี่",bg:"sportsday",ring:"bg_region_east.webp",clue:"หลักฐานว่าคุณกฤตขายตาราง",
   ally:{role:"coach",nm:"มินนี่ (Sportygal)",sk:5,tr:"kind"},
   foes:[{qk:"ep_c2",t:"เด็กพวกนี้เป็นทีมของมินนี่ มินนี่เป็นเพื่อนเจ้าหญิง เพราะฉะนั้นต้องโดน"},{qk:"ep_c3",t:"เราแฉที่อยู่บ้านเด็กพวกนี้ไปแล้ว อยากให้ลบก็ขึ้นมา"}],
   between:["เด็ก ๆ ทีมบาสของมินนี่ยืนเกาะรั้วสนาม ตะโกนเชียร์ค่ายศิริชัยเป็นจังหวะเดียวกัน"],
   intro:(G,T)=>[epMeet(G,T,"central"),
    epN("สนามบาสโรงเรียนที่ท่าใหม่ จันทบุรี มินนี่นั่งกอดเข่าอยู่ข้างสนาม ทีมบาสเด็กที่เธอโค้ชโดนแฉที่อยู่บ้านทุกคนลงในกลุ่มแฟนคลับ"),
    epNpc("มินนี่","ฉันจะเลิกโค้ชแล้ว…ถ้าฉันไม่อยู่ เด็ก ๆ ก็ไม่โดน","minnie"),
    epC("central","sad","มินนี่…อย่าเลิกเพราะเขาเลยนะ"),
    epN("ข้างสนามมีกลุ่มคนถือแท่งไฟสีชมพูยืนถ่ายเด็ก ๆ อยู่ หนึ่งในนั้นถือแท็บเล็ตที่เปิดแชตกลุ่มค้างไว้")],
   win:(G,T)=>[epN("แท็บเล็ตตกอยู่ข้างสนาม ในแชตมีข้อความเสียงจากบัญชี K. เสียงที่ทุกคนจำได้ทันที"),
    epNpc("คุณกฤต (ข้อความเสียง)","\"ถึงผมโดนไล่ออก ปฏิทินกลางของวงยังเปิดได้อยู่ ตารางสัปดาห์หน้าส่งให้แล้ว แบ่งกันครึ่งครึ่งเหมือนเดิม\"","krit"),
    epNpc("มิ้นท์","…รหัสปฏิทินกลาง ดิฉันลืมเปลี่ยน ดิฉันขอโทษค่ะ ดิฉันขอโทษ","mint_flustered"),
    epC("central","sad","…ไม่ใช่ความผิดเธอ มิ้นท์ คนที่ขายฉันคือคนที่ฉันไล่ออกไปแล้ว เขายังไม่หยุด"),
    epNpc("มินนี่","ฉันไม่เลิกโค้ชแล้ว…เด็ก ๆ ต้องมีที่ที่ปลอดภัย และฉันจะเป็นคนสร้างมันเอง","minnie_smirk"),
    epN("เบาะแสชิ้นที่สี่: หลักฐานว่าคุณกฤตขายตารางของอลิเซียให้ซาแซง")],
   lose:()=>[epN("ค่ายถอยกลับก่อน มินนี่ยังนั่งกอดเข่าอยู่ข้างสนาม")]}],
 fin:{bg:"ayutthaya",ring:"bg_ayutthaya.webp",
  foes:[{qk:"ep_c2",t:"ไลฟ์ใหญ่ของ Sportygal คืนนี้ ต้องเป็นไลฟ์ของเรา"},{qk:"ep_c3",t:"ยอดคนดูสองแสนแล้ว ทุกคนรอดูเจ้าหญิงแพ้"},{qk:"ep_c4",t:"ถ้าฉันชนะ เธอต้องเลิกชก แล้วมาเป็นของฉันคนเดียว"}],
  between:["คอมเมนต์ในไลฟ์ไหลเร็วจนอ่านไม่ทัน แฟนคลับตัวจริงเริ่มพิมพ์ชื่อค่ายศิริชัยตามกัน","มาเบลล์กับมินนี่จับมือกันยืนข้างเวที ไม่มีใครถอย"],
  intro:G=>[epN("Sportygal จัดไลฟ์ใหญ่ที่ลานกลางเกาะเมืองอยุธยา คนดูหน้าเวทีหลายพัน คนดูออนไลน์อีกหลายแสน"),
   epN("กลางไลฟ์ บัญชีใหม่ของหัวหน้าซาแซงคอมเมนต์ท้า \"ลงมาชกกลางไลฟ์ ถ้าไม่กล้า เพื่อนเธอคนต่อไปเจ็บ\" แล้วเขาก็เดินแหวกคนดูขึ้นมาที่หน้าเวทีจริง ๆ พร้อมพวก"),
   epNpc("มิ้นท์","รหัสปฏิทินเปลี่ยนแล้วค่ะ หลักฐานเสียงคุณกฤตกับแชตซาแซงส่งตำรวจไซเบอร์แล้ว…ตำรวจมาถึงในครึ่งชั่วโมง","mint"),
   epN("กลางฝูงคนท้ายลาน มีผู้ชายสวมหมวกแก๊ปดึงต่ำยืนถือมือถือถ่ายไลฟ์อยู่ หน้าคุ้นจนมาเบลล์ชี้ทันที \"คุณกฤต\""),
   epC("central","happy","ค่ายศิริชัยคะ ขึ้นกับฉันนะคะ คืนนี้ทุกไฟต์เป็นไฟต์จริง")],
  /* v1.91.388: the special round — Alicia, Mabelle and Minnie sing before the main event (RG_SING), the real fans drown out the sasaeng comments */
  pre:(G,go)=>{if(typeof RG_SING==="undefined"){go();return;}
   playScene([epN("ก่อนคู่เอก อลิเซียขอเวลาห้านาที ยื่นไมค์ให้มาเบลล์กับมินนี่ \"เพลงเดียวค่ะ ให้แฟนคลับตัวจริงร้องกลบคอมเมนต์พวกนั้น\"")],()=>RG_SING.open(q=>{const ok=(q||0)>=.6;if(typeof rgMeet==="function")rgMeet(G,"alicia",ok?3:1);save();
     playScene([epN(ok?"ทั้งลานร้องท่อนฮุกตามจนคอมเมนต์ซาแซงไหลหายไปจากจอ ยอดคนดูไลฟ์ทะลุสามแสน":"เสียงร้องตามยังไม่ดังพอ คอมเมนต์ซาแซงยังขึ้นเต็มจอ แต่สามคนยืนจับมือกันไม่ถอย")],go,{bg:"ayutthaya",look:"casual"});}),{bg:"ayutthaya",look:"casual"});},
  win:G=>[epN("หัวหน้าซาแซงนั่งลงกลางเวที ไฟทุกดวงส่องลงมาที่เขา ยอดคนดูไลฟ์ทะลุห้าแสน"),
   epC("central","happy","ทุกคนที่ดูอยู่คะ…ฉันชกเพราะฉันรักมัน ไม่ใช่เพราะมีใครดู"),
   epC("central","happy","ถ้าใครรักฉันจริง ไม่ต้องตามฉัน ไม่ต้องรู้ว่าฉันนอนห้องไหน…แค่มาดูฉันชกบนเวที แค่นั้นพอแล้วค่ะ"),
   epN("แฟนคลับตัวจริงช่วยกันรายงานบัญชีซาแซงทั้งหมดภายในคืนเดียว ตำรวจไซเบอร์รับเรื่องคดีแฉข้อมูลเด็กของทีมมินนี่"),
   epN("ตำรวจพาตัวคุณกฤตออกจากลานพร้อมหัวหน้าซาแซง ข้อหาขายข้อมูลส่วนตัว คนดูไลฟ์พิมพ์ชื่อมิ้นท์ขึ้นจอเป็นแถว"),
   epN("อลิเซียประกาศกลางไลฟ์ว่าจะไม่รับเงินจากนาคาเอเนอร์จี้ดริงค์อีก Sportygal จะดูแลตัวเองทั้งหมดต่อจากนี้ มีมิ้นท์เป็นผู้จัดการ"),
   epNpc("คุณเกริก","ค่ายเล็กของคุณทำให้สปอนเซอร์ผมหายไปอีกคนแล้วนะครับ…พบกันในระดับนานาชาติ","krerk"),
   epN("คุณเกริกยิ้มแล้วเดินออกจากลานไปเงียบ ๆ")],
  lose:G=>[epN("ค่ายศิริชัยแพ้กลางไลฟ์ หัวหน้าซาแซงหัวเราะแล้วหายเข้าไปในฝูงชน อลิเซียประกาศจะจัดไลฟ์ใหม่ในอีกสองสัปดาห์")]},
 invite:G=>[epN("อลิเซีย มาเบลล์ และมินนี่ มาถึงค่ายศิริชัยพร้อมกล่องโดนัทสามกล่อง กับแฟ้มสีชมพูหนึ่งแฟ้ม"),
  epNpc("มาเบลล์","Sportygal คุยกันแล้ว เราอยากมีที่ที่ไม่มีกล้องตัวไหนบังคับเรา","mabelle_excited"),
  epNpc("มินนี่","ที่ที่เด็ก ๆ มาเรียนได้โดยไม่ต้องกลัวใครแฉที่อยู่","minnie_smirk"),
  epC("central","flustered","ค่ายศิริชัยสาขาภาคกลาง…ฉันอยากให้อยู่ในเมืองลพบุรีค่ะ ใกล้พระปรางค์ ใกล้ลิงที่ช่วยฉันไว้"),
  epNpc("แม่อลิเซีย","ที่ดินในเมืองลพบุรีของครอบครัวเราว่างอยู่แปลงหนึ่ง แม่ให้ลูกใช้ในราคาที่ลูกรับได้","alicia_mom_soft"),
  epN("ค่ายศิริชัยเปิดสาขาภาคกลางได้แล้ว · ไปดูที่ดินได้ที่ ค่าย ▸ สาขา · ที่ดินในเมืองลพบุรีได้ราคาพิเศษ")]};


/* v1.91.468 (Man): "อยากให้แต่ละบทความสนุก 10/10"
   - every chapter: how the camp goes in (2-3 approaches, one needs the right girl on the trip) changes the night
   - every ring is a place: boat, salt-field dirt, storm pier… and every boss has a move of their own
   - the big clash: before the main event, the camp picks which piece of evidence to put in front of the boss
   - the champion calls when her story opens, and calls again if it has been left waiting */

/* ---------- places ---------- */
Object.assign(RING_COND,{
 boat:{n:"เวทีบนเรือ โคลงเคลง",d:"เตะพลาดง่าย · หมดแรงเร็วทั้งคู่"},
 dirt:{n:"เวทีดินหน้าวัด",d:"หลบยากทั้งคู่ · เข่าเข้าง่าย"},
 slope:{n:"ลานดินลาดเขา",d:"เตะเสียหลักง่ายทั้งคู่ · หมัดหนักขึ้น"},
 dim:{n:"โกดังไฟสลัว",d:"ออกอาวุธพลาดง่ายทั้งคู่"},
 lot:{n:"ลานจอดรถเที่ยงคืน",d:"อากาศเย็น · ศอกคมขึ้นทั้งคู่"},
 kids:{n:"เด็ก ๆ เชียร์ข้างเวที",d:"กำลังใจเรา +"},
 charity:{n:"กรรมการการกุศลเข้มงวด",d:"แยกคลินช์เร็ว · เข่าเข้ายากทั้งคู่"},
 fairloud:{n:"ลานงานวัด เสียงเพลงดัง",d:"ได้ยินเสียงมุมไม่ชัด · กำลังใจทั้งคู่ −"},
 wood:{n:"พื้นไม้ค่ายเก่า",d:"เท้ามั่นคง · เตะแม่นขึ้นทั้งคู่"},
 shop:{n:"หน้าร้านแคบ ๆ",d:"หลบยาก · คลินช์บ่อยทั้งคู่"},
 yard:{n:"ลานดินใต้ถุนบ้าน",d:"หลบยากทั้งคู่"},
 pier:{n:"ท่าเรือตอนตีสอง",d:"พื้นเปียก · เตะพลาดง่ายทั้งคู่"},
 lamp:{n:"ลานวัดใต้แสงตะเกียง",d:"ออกอาวุธพลาดง่ายทั้งคู่"},
 lotsouth:{n:"ลานจอดรถหน้าร้าน",d:"พื้นปูนร้อน · ฟื้นแรงช้าทั้งคู่"},
 monkey:{n:"ลิงป่วนข้างเวที",d:"เสียสมาธิง่าย · ออกอาวุธพลาดง่ายทั้งคู่"},
 track:{n:"พื้นยางสนามจักรยาน",d:"เท้าเบา · หลบง่ายทั้งคู่"},
 sand:{n:"เวทีบนหาด ทรายลึก",d:"เตะพลาดง่าย · ฟื้นแรงช้าทั้งคู่"},
 lights:{n:"แท่งไฟแยงตา",d:"ฝั่งเราออกอาวุธพลาดง่าย"},
 court:{n:"พื้นสนามบาส ลื่น",d:"เตะพลาดง่ายทั้งคู่"},
 gala_phone:{n:"ไฟฉายมือถือทั้งห้อง",d:"แสงน้อย แต่ทั้งค่ายเชียร์อยู่ · กำลังใจเรา +"},
 gala_lit:{n:"ไฟห้องจัดเลี้ยงกลับมาแล้ว",d:"ชกได้เต็มที่"},
 studio:{n:"ไฟสตูดิโอร้อนจัด",d:"ฟื้นแรงช้าทั้งคู่"},
 storm:{n:"ท่าเรือกลางพายุ",d:"ฝนตกหนัก · ทุกอาวุธพลาดง่ายทั้งคู่"},
 live:{n:"ไลฟ์สดกลางลานอยุธยา",d:"คนดูหลายหมื่น · กำลังใจทั้งคู่ +"}});
const EP_ARENA={n1:"boat",n2:"dirt",n3:"slope",n4:"dim",n5:"lot",i1:"kids",i2:"charity",i3:"fairloud",i4:"fairloud",i5:"wood",
 s1:"shop",s2:"yard",s3:"pier",s4:"lamp",s5:"lotsouth",c1:"monkey",c2:"track",c3:"sand",c4:"lights",c5:"court",
 fin_isan:"studio",fin_south:"storm",fin_central:"live"};
const EP_CONDFX={
 boat:(A,B,ad)=>{for(const S of [A,B]){ad(S,"hit","kick",-.05);S.brk*=.9;}},
 dirt:(A,B,ad)=>{for(const S of [A,B]){S.sk.evade=(S.sk.evade||0)-.03;ad(S,"hit","knee",.03);}},
 slope:(A,B,ad)=>{for(const S of [A,B]){ad(S,"hit","kick",-.04);ad(S,"dmg","punch",.04);}},
 dim:(A,B,ad)=>{for(const S of [A,B])for(const w of ["punch","kick","knee","elbow"])ad(S,"hit",w,-.03);},
 lot:(A,B,ad)=>{for(const S of [A,B])ad(S,"dmg","elbow",.06);},
 kids:(A)=>{A.mor+=.05;},
 charity:(A,B,ad)=>{for(const S of [A,B])ad(S,"hit","knee",-.04);},
 fairloud:(A,B)=>{A.mor-=.03;B.mor-=.03;},
 wood:(A,B,ad)=>{for(const S of [A,B])ad(S,"hit","kick",.03);},
 shop:(A,B,ad)=>{for(const S of [A,B]){S.sk.evade=(S.sk.evade||0)-.03;ad(S,"hit","knee",.02);}},
 yard:(A,B)=>{for(const S of [A,B])S.sk.evade=(S.sk.evade||0)-.03;},
 pier:(A,B,ad)=>{for(const S of [A,B])ad(S,"hit","kick",-.05);},
 lamp:(A,B,ad)=>{for(const S of [A,B])for(const w of ["punch","kick","knee","elbow"])ad(S,"hit",w,-.03);},
 lotsouth:(A,B)=>{for(const S of [A,B])S.brk*=.9;},
 monkey:(A,B,ad)=>{for(const S of [A,B])for(const w of ["punch","kick"])ad(S,"hit",w,-.03);},
 track:(A,B)=>{for(const S of [A,B])S.sk.evade=(S.sk.evade||0)+.03;},
 sand:(A,B,ad)=>{for(const S of [A,B]){ad(S,"hit","kick",-.04);S.brk*=.9;}},
 lights:(A,B,ad)=>{for(const w of ["punch","kick","knee","elbow"])ad(A,"hit",w,-.03);},
 court:(A,B,ad)=>{for(const S of [A,B])ad(S,"hit","kick",-.04);},
 gala_phone:(A,B,ad)=>{A.mor+=.06;for(const S of [A,B])for(const w of ["punch","kick"])ad(S,"hit",w,-.02);},
 gala_lit:()=>{},
 studio:(A,B)=>{for(const S of [A,B])S.brk*=.88;},
 storm:(A,B,ad)=>{for(const S of [A,B])for(const w of ["punch","kick","knee","elbow"])ad(S,"hit",w,-.05);},
 live:(A,B)=>{A.mor+=.05;B.mor+=.05;}};

/* ---------- the bosses' own moves (opponent side only) ---------- */
const EP_SIG={
 ep_n5:{n:"ศอกรับจ้าง",d:"ศอกหนักผิดปกติ",fx:(B,ad)=>{ad(B,"dmg","elbow",.08);}},
 ep_n6:{n:"หมัดไม่ถอดสูท",d:"หมัดหนักมาก แต่ฟื้นแรงช้า",fx:(B,ad)=>{ad(B,"dmg","punch",.1);B.brk*=.9;}},
 ep_i3:{n:"คลินช์ค่าจ้าง",d:"เข่าในวงใน แม่นและหนัก",fx:(B,ad)=>{ad(B,"hit","knee",.05);ad(B,"dmg","knee",.04);}},
 ep_i4:{n:"สายตาแมวมอง",d:"อ่านเกมขาด หลบเก่ง",fx:(B)=>{B.sk.evade=(B.sk.evade||0)+.05;}},
 ep_s3:{n:"มือขวาของหมี",d:"หมัดขวาหนัก",fx:(B,ad)=>{ad(B,"dmg","punch",.08);}},
 ep_s3b:{n:"มือขวาคนใหม่",d:"หมัดขวาหนัก",fx:(B,ad)=>{ad(B,"dmg","punch",.08);}},
 ep_s4:{n:"กอดหมีขาว",d:"คลินช์แน่นจนหายใจไม่ออก · เข่าหนัก",fx:(B,ad)=>{ad(B,"hit","knee",.05);ad(B,"dmg","knee",.06);}},
 ep_c3:{n:"สวนตามบท",d:"สวนกลับแม่น",fx:(B,ad)=>{for(const w of ["punch","elbow"])ad(B,"hit",w,.04);}},
 ep_c4:{n:"ยิ้มใส่กล้อง",d:"ไม่ยอมเสียกำลังใจ · หลบเก่ง",fx:(B)=>{B.mor+=.08;B.sk.evade=(B.sk.evade||0)+.03;}}};

/* what a bout of the story carries: the place, the boss move, and the edge the approach bought */
function epEdge(e,F,last){const id=e.id==="fin"?"fin_"+(e.__r||""):e.id,w=(e.__way&&e.__way.fx)||{};
  let cond=e.__cond!==undefined?e.__cond:("cond" in w?w.cond:EP_ARENA[id]);if(cond&&!RING_COND[cond])cond=null;
  const x={amor:(w.amor||0)+((last&&e.__ev)?e.__ev.amor:0),bmor:(w.bmor||0)+((last&&e.__ev)?e.__ev.bmor:0),intel:w.intel?1:0};
  return {cond:cond||undefined,sig:EP_SIG[F.qk]?F.qk:undefined,epx:x};}
{const af=applyFlavor;applyFlavor=function(F,b){af(F,b);if(!b)return;const A=F.A,B=F.B,ad=(S,k,w,v)=>{S.sk[k]=S.sk[k]||{};S.sk[k][w]=(S.sk[k][w]||0)+v;};
  if(b.cond&&EP_CONDFX[b.cond])EP_CONDFX[b.cond](A,B,ad);
  if(b.sig&&EP_SIG[b.sig])EP_SIG[b.sig].fx(B,ad);
  const x=b.epx;if(x){A.mor+=x.amor||0;B.mor-=x.bmor||0;if(x.intel)for(const w of ["punch","kick","knee","elbow"])ad(A,"hit",w,.03);}};}
/* pills on the pre-fight sheet */
function epPreHTML(b){if(!b||(!b.sig&&!b.epx&&!b.region))return "";const out=[];
  if(b.region&&b.cond&&RING_COND[b.cond])out.push(`<span class="pill sm red" title="${RING_COND[b.cond].d}">⚠ ${RING_COND[b.cond].n}</span>`);
  if(b.sig&&EP_SIG[b.sig])out.push(`<span class="pill sm red" title="${EP_SIG[b.sig].d}">💀 ${EP_SIG[b.sig].n}</span>`);
  const x=b.epx||{};if(x.amor>0||x.bmor>0||x.intel)out.push(`<span class="pill sm gold">★ ${x.intel?"รู้ทางคู่ชก":x.bmor>=x.amor?"คู่ชกใจเสีย":"ทีมเราฮึด"}</span>`);
  const d=[b.cond&&RING_COND[b.cond]?RING_COND[b.cond].d:"",b.sig&&EP_SIG[b.sig]?EP_SIG[b.sig].d:""].filter(Boolean).join(" · ");
  return out.length?`<div class="oflav center">${out.join("")}${d?`<small class="meta">${d}</small>`:""}</div>`:"";}

/* ---------- how the camp goes in ----------
   fx: skip (start from the 2nd bout) · cond (change/clear the place) · amor (our heart) · bmor (their nerve) · intel (we know their game)
       allySk (the local ally comes away more impressed) · rep · cost (baht) */
const EP_WAYS={
 n1:[{t:"ขึ้นเรือทางหน้า ท้าคนคุมบ่อนต่อหน้าคนดู",fx:{amor:.05,rep:1},then:[epN("ทั้งลำหันมามอง คนคุมบ่อนหัวเราะแล้วโยนนวมมาให้")]},
  {t:"ให้ลุงคำเทียบท้ายเรือ งัดตู้เหล็กก่อนใครรู้ตัว",fx:{skip:1,cost:8000},then:[epN("เรือลุงคำครูดข้างเรือบ่อนจนสีลอก ตู้เหล็กเปิดได้…แต่ยามคนที่เก่งที่สุดได้ยินเสียง เดินมาขวางทางออกพอดี")],wx:[epNpc("ลุงคำ","สีเรือข้าลอกไปแถบหนึ่ง ค่าซ่อมแปดพัน…คุ้ม")]},
  {t:"ให้กะทิเข้าไปดูสมุดบัญชีที่โต๊ะเจ้ามือ",need:"kati",fx:{intel:1,bmor:.05},then:[{n:"kati",l:"casual",f:"sad",t:"สมุดหนี้ของปู่หนูก็หน้าตาแบบนี้เลยค่ะ…ทุกบรรทัดคือบ้านของใครสักคน"},{n:"kati",l:"casual",f:"angry",t:"คนคุมบ่อนยกการ์ดต่ำตอนเหนื่อย หนูเห็นตอนเขาไล่คนออกจากเรือ"}]}],
 n2:[{t:"ชกบนเวทีดินหน้าวัด ตามที่ครูแปงว่า",fx:{allySk:1},then:[epNpc("ครูแปง","ถอดรองเท้า ดินมันบอกเอ็งเองว่าจะยืนตรงไหน")]},
  {t:"ขอให้ชาวบ้านทั้งหมู่บ้านมายืนล้อมเวที",fx:{amor:.06,bmor:.06},then:[epN("ชาวบ้านถือไม้กวาดกับหม้อต้มเกลือมายืนล้อมเวทีดินจนแน่น ชายเสื้อหนังมองหน้ากันเอง")]},
  {t:"เอาโฉนดไปตรวจที่อำเภอก่อน แล้วค่อยกลับมา",fx:{skip:1,cost:5000},then:[epN("ที่ดินอำเภอยืนยันว่าเลขโฉนดปลอม คนถือแฟ้มคนหนึ่งได้ข่าวก็ขับรถหนีไปก่อน เหลือคนคุมที่ไม่ยอมถอย")]}],
 n3:[{t:"เดินขึ้นเขาทางหลัก ผ่านคนคุมทีละคน",fx:{amor:.04}},
  {t:"ให้น้ำผึ้งพาเดินทางลัดหลังสวน",fx:{skip:1,cond:"slope"},then:[epN("ทางลัดชันจนต้องเกาะรากทุเรียน พอโผล่ขึ้นมาก็เจอคนคุมคนสุดท้ายยืนรออยู่บนลานลาดเขาพอดี")]},
  {t:"แวะไหว้ศาลครูท่าเสากับกะทิก่อนขึ้นเขา",need:"kati",fx:{amor:.12},then:[{n:"kati",l:"casual",f:"happy",t:"ครูท่าเสาคะ ขอยืมแรงหน่อยนะคะ วันนี้ไม่ได้มาชกเพื่อตัวเอง"}]}],
 n4:[{t:"พังประตูหน้าเข้าไปตรง ๆ",fx:{amor:.05},then:[epN("ประตูเหล็กล้มลงเสียงดังทั่วโรงงาน ยามทุกคนวิ่งออกมาพร้อมกัน")]},
  {t:"ตัดไฟโกดังแล้วเข้าทางหลัง",fx:{skip:1},then:[epN("ไฟดับทั้งโรงงาน ยามคนแรกวิ่งไปดูตู้ไฟ ทางหลังว่าง…แต่ในโกดังมืดจนมองเห็นแค่เงา")]},
  {t:"ให้ฟ้าแอบถอดสายหัวเทียนรถตู้สามคัน",need:"fah",fx:{skip:1,bmor:.08},then:[{n:"fah",l:"casual",f:"angry",t:"รถตู้ป้ายดำจอดเฝ้า…ตอนเด็กคนทวงหนี้พ่อก็จอดรถแบบนี้หน้าโรงเรียนฟ้า ขอห้านาที"},{n:"nar",t:"รถตู้สามคันสตาร์ทไม่ติด ยามคนแรกวิ่งไปดูรถ ทางเข้าโกดังเหลือคนเฝ้าน้อยลง"}]}],
 n5:[{t:"รับคำท้า ไปตามนัดตรงเวลา",fx:{amor:.05}},
  {t:"ไปก่อนเวลาครึ่งชั่วโมง ดูทางหนีไว้ก่อน",fx:{bmor:.08},then:[epN("พอเฮียหลงมาถึง ทางออกทั้งสองทางมีคนของค่ายยืนอยู่แล้ว เขาหยุดเดินไปครึ่งก้าว")]},
  {t:"ให้ใบบัวพูดกับเฮียหลงก่อนเริ่ม",need:"baibua",fx:{bmor:.12},then:[epC("north","angry","เฮียหลง นายของเฮียบ่เคยมาดูเฮียชกสักครั้งเลยใช่บ่เจ้า"),epNpc("เฮียหลง","…หุบปาก","hialong_angry")]}],
 i1:[{t:"ท้าแมวมองต่อหน้าผู้ปกครองทุกคน",fx:{rep:1,amor:.04}},
  {t:"ให้ครูสมพรอ่านข้อ 14.3 ให้ผู้ปกครองฟังก่อน",fx:{bmor:.1,allySk:1},then:[epNpc("ครูสมพร","ถ้าลูกเลิกก่อนสิบแปด พ่อแม่ต้องจ่ายคืนทุกบาทที่นาคาให้ บวกค่าปรับอีกสามเท่า…ใครอ่านข้อนี้แล้วบ้าง"),epN("ผู้ปกครองเงียบไปทั้งลาน แมวมองเริ่มเก็บแฟ้ม")]},
  {t:"ให้ทับทิมสอนเด็ก ๆ เตะสักสิบนาทีก่อนชก",need:"tabtim",fx:{amor:.1},then:[epC("isan","happy","ยกเข่าให้สูง ๆ แล้วเตะ! ดีคัก! พี่ทับทิมก็ซ้อมแบบนี้ตอนเท่าพวกเจ้าเด้อ"),epN("เด็กครึ่งลานย้ายมายืนข้างมุมค่ายศิริชัย")]},
  {t:"ให้มะลิคุยกับแม่ ๆ ที่ยืนท้ายลาน",need:"mali",fx:{bmor:.08,amor:.05},then:[{n:"mali",l:"casual",f:"sad",t:"แม่หนูก็ต้องเลี้ยงน้องคนเดียวค่ะ…ถ้าตอนนั้นมีคนเอาเงินก้อนมายื่นให้ แม่ก็อาจจะเซ็น"},{n:"mali",l:"casual",f:"happy",t:"แต่น้องหนูอยากชกเพราะอยากชก ไม่ใช่เพราะติดหนี้ใคร…อ่านสัญญาก่อนนะคะแม่"},epN("แม่สามคนพับใบสมัครเก็บใส่กระเป๋า")]}],
 i2:[{t:"ขึ้นชกแทนเด็กคนนั้นทันที",fx:{amor:.06}},
  {t:"ให้หมอแพรวเก็บหลักฐานให้ครบก่อน แล้วค่อยชก",fx:{allySk:1,bmor:.05},then:[epNpc("หมอแพรว","ชั่งน้ำหนัก ตรวจปัสสาวะ ถ่ายรูปตารางลดน้ำหนัก…เสร็จแล้ว ไปเลยค่ะ")]},
  {t:"ให้รินคุยกับหมอแพรวเรื่องตารางลดน้ำหนัก",need:"rin",fx:{intel:1,bmor:.05},then:[{n:"rin",l:"casual",f:"sad",t:"ค่ายเก่าฉันก็เคยสั่งนักมวยที่เจ็บขึ้นชก…ฉันลาออกคืนนั้น ไม่ได้บอกลาใครเลย"},{n:"rin",l:"casual",f:"angry",t:"ข้อ 14.3 ในสัญญาเด็กคนนี้…คือข้อที่คุณเกริกเคยอยากให้ฉันเขียน นักมวยรับจ้างก็ลดน้ำหนักตามตารางเดียวกัน ยกสามเขาจะหมดแรง"}]}],
 i3:[{t:"ให้เสือด่างยืนเชียร์ที่มุมเรา",fx:{amor:.08},then:[epNpc("เสือด่าง","มุมนี้ข้าเคยยืนเชียร์ลูกข้า…วันนี้ข้าเชียร์ค่ายเอ็ง","suea")]},
  {t:"แกล้งทำเป็นจะขายตัวนักมวยให้นาคา ล่อให้เปิดซอง",fx:{skip:1,rep:-1},then:[epN("แมวมองเปิดซองเงินนับต่อหน้า พอรู้ว่าโดนหลอกก็โกรธจนส่งนักมวยรับจ้างคนเก่งที่สุดขึ้นมาทันที"),epN("คนในงานวัดบางคนเห็นค่ายศิริชัยนั่งคุยกับนาคา ซุบซิบกันไปทั้งลาน")]},
  {t:"ให้พลอยคุยภาษาโคราชกับพ่อแม่เด็กในงาน",need:"ploy",fx:{bmor:.08,rep:1},then:[{n:"ploy",l:"casual",t:"ลูกหลานเฮาบ่ต้องขายให้ใครเด้อแม่ ซ้อมที่บ้านเฮาก็เป็นแชมป์ได้"},epN("พ่อแม่หลายคนคืนซองเงินให้แมวมองต่อหน้า")]}],
 i4:[{t:"ขึ้นชกให้พี่นิลเห็นเต็มตา",fx:{amor:.04}},
  {t:"ส่งข้อความหาพี่นิลก่อนขึ้นเวที",fx:{bmor:.08},then:[epN("พี่นิลอ่านข้อความแล้วคว่ำโทรศัพท์ลง ไม่ตอบ นักมวยนาคาที่นั่งข้าง ๆ หันมามองพี่นิลแปลก ๆ")]},
  {t:"ให้ทับทิมเดินไปนั่งข้างพี่นิลก่อนเริ่ม",need:"tabtim",fx:{amor:.12},then:[epC("isan","sad","พี่บ่ต้องพูดก็ได้เด้อ…ทับทิมแค่อยากนั่งตรงนี้สักนาที"),epNpc("พี่นิล","…นั่งไปสิ","nil")]}],
 i5:[{t:"ไล่คนของนาคาออกไปตรง ๆ",fx:{amor:.04}},
  {t:"ช่วยครูยกกระสอบทรายกลับลงจากรถก่อน",fx:{amor:.06,bmor:.06},then:[epN("ทุกคนในค่ายช่วยกันยกกระสอบลงทีละใบ คนของนาคายืนมองจนกระสอบใบสุดท้ายแขวนกลับที่เดิม")]},
  {t:"ให้ทับทิมเตะเป้าให้ครูดูท่าเตะของพ่อ",need:"tabtim",fx:{amor:.12},then:[epN("ครูมวยเฒ่าดูทับทิมเตะสามที แล้วหัวเราะทั้งน้ำตา \"เตะเหมือนพ่อเอ็งเปี๊ยบ ขาซ้ายลอยนิด ๆ ด้วย\"")]}],
 s1:[{t:"นั่งรอในร้านจนพวกมันมาเก็บเงิน",fx:{amor:.04}},
  {t:"ให้เจ๊ฮวยจ่ายเงินด้วยเหรียญบาททั้งถุง ถ่วงเวลา",fx:{bmor:.08,allySk:1},then:[epNpc("เจ๊ฮวย","นับให้ครบนะลื้อ อั๊วนับมาสามคืน"),epN("คนเก็บค่าคุ้มครองนับเหรียญจนเหงื่อแตก คนดูในร้านหัวเราะกันทั้งร้าน")]},
  {t:"ให้ฟ้าไปยืนบังประตูร้าน",need:"fah",fx:{bmor:.1,amor:.05},then:[{n:"fah",l:"casual",f:"angry",t:"ตอนฟ้าอายุสิบขวบ ก็ยืนบังประตูโรงเรียนแบบนี้แหละ…\"พรุ่งนี้ฟ้าเอาเงินมาเอง\""},{n:"fah",l:"casual",t:"วันนี้ไม่มีพรุ่งนี้แล้ว เจ๊ไม่ต้องจ่ายสักบาท"},epNpc("เจ๊ฮวย","อีหนู…ลื้อยืนเหมือนเสือเลยนะ"),epN("คนเก็บเงินหยุดอยู่หน้าร้าน มองลายเสือที่แขนฟ้าอยู่นาน แล้วหันไปเรียกคนชกของมันแทน")]},
  {t:"ให้ชบาพูดภาษาใต้ใส่พวกมันเร็ว ๆ",need:"chaba",fx:{bmor:.1},then:[epC("south","angry","…หิดมาเก็บเงินร้านนี้ไม่ได้ ไปให้พ้น"),epN("ชายต่างชาติสองคนฟังไม่ออกสักคำ แต่เข้าใจทุกคำ")]}],
 s2:[{t:"ยืนเฝ้าหน้าบ้านแม่มะลิทั้งค่าย",fx:{amor:.05}},
  {t:"ตามรถกระบะไปดักที่ท่าเรือ",fx:{skip:1},then:[epN("ค่ายตามรถกระบะไปทันที่ท่าเรือ คนขับคนที่สองยังอยู่บนรถ ส่วนบ้านแม่มะลิเหลือแค่แม่นั่งเฝ้าคนเดียว")],wx:[epNpc("แม่มะลิ","…แม่นั่งกอดหม้อแกงรออยู่ใต้ถุนทั้งคืนเลยลูก")]},
  {t:"ให้มะลิพาชบาเดินเข้าบ้าน",need:"mali",fx:{amor:.12},then:[{n:"mali",l:"casual",f:"happy",t:"ชบา…บ้านนี้ยังมีที่นอนของชบาอยู่นะ แม่ไม่เคยเก็บ"},epC("south","sad","…อือ")]}],
 s3:[{t:"ซุ่มรอหลังลังไม้ จู่โจมตอนเรือเทียบ",fx:{bmor:.08}},
  {t:"แจ้งตำรวจน้ำก่อน ให้ดิมาต้องรีบ",fx:{skip:1,rep:1},then:[epN("ไซเรนตำรวจน้ำดังมาจากปากอ่าว ลูกเรือหนีขึ้นเรือเร็วไปก่อน ดิมาไม่มีทางเลือก ต้องขึ้นชกเองทันที")]},
  {t:"ให้ชบาฟังเสียงเครื่องเรือ บอกว่าใครอยู่ลำไหน",need:"chaba",fx:{intel:1},then:[epC("south","angry","…ลำซ้ายเครื่องดังกว่า คนเยอะ ลำขวาเงียบ ดิมาอยู่ลำขวา")]}],
 s4:[{t:"ขึ้นเวทีหลังจอหนังตะลุงตรง ๆ",fx:{amor:.04}},
  {t:"ขอนายหนังเล่นเรื่องแก๊งยึดเรือให้ชาวบ้านดู",fx:{amor:.06,bmor:.08},then:[epN("ตัวหนังรูปหมีขาวโผล่บนจอ ชาวบ้านทั้งลานโห่ คนของแก๊งที่ยืนท้ายลานเริ่มถอยหลัง")]},
  {t:"ให้ชบาพากย์ตัวหนังเอง",need:"chaba",fx:{amor:.12},then:[epC("south","happy","…หมีขาวมันยึดเรือ แต่ทะเลมันไม่ยอม"),epN("ทั้งลานหัวเราะ ชบาพากย์ช้าแต่ทุกคำโดน")]}],
 s5:[{t:"เปิดร้านตามปกติ รอให้พวกมันมาเอง",fx:{amor:.04}},
  {t:"ให้ครูเอมี่แปลข้อความเสียงของแก๊งก่อน",fx:{intel:1,allySk:1},then:[epNpc("ครูเอมี่","เขาบอกกันว่าคนที่ถนัดซ้ายจะขึ้นก่อน แล้วคนตัวใหญ่จะเตะต่ำ")]},
  {t:"ให้ชบาโทรหาพ่อก่อน",need:"chaba",fx:{amor:.12},then:[epNpc("พ่อชบา","ร้านเปิดได้ ลูกเปิด…ร้านปิด พ่อก็ยังมีลูก"),epC("south","sad","…อือ")]}],
 c1:[{t:"บุกกองถ่ายคลิปปลอมตรง ๆ",fx:{amor:.04}},
  {t:"ให้พี่โอ๊ตไลฟ์สดตลอด ให้คนดูเห็นทั้งหมด",fx:{bmor:.08,rep:1},then:[epN("ยอดคนดูไลฟ์พี่โอ๊ตขึ้นหลักหมื่นในห้านาที กองถ่ายปลอมพยายามเอามือบังกล้อง")]},
  {t:"ให้อลิเซียเดินไปยืนข้างนักแสดงที่แต่งเป็นเธอ",need:"alicia",fx:{bmor:.12},then:[epC("central","happy","Hi. ทรงผมเธอสวยนะคะ แต่ฉันไม่เคยใส่ต่างหูข้างเดียว"),epN("นักแสดงปลอมหน้าซีด กองถ่ายทั้งกองหยุดนิ่ง")]}],
 c2:[{t:"ตามจับคนตัดสายเบรกทันที",fx:{amor:.05}},
  {t:"ให้รินเทียบกล้องหน้าเต็นท์กับคลิปของแฟนคลับ",need:"rin",fx:{skip:1,intel:1},then:[{n:"rin",l:"casual",t:"เฟรมที่ 212 คนใส่หมวกเขียวก้มลงข้างจักรยาน…คลิปของแฟนคลับมุมนี้เห็นหน้าชัด"},epC("central","happy","ฉลาดลพบุรีแบบตัวเลขเลยค่ะ"),{n:"rin",l:"casual",t:"…ฉลาดลพบุรีแบบกล้องต่างหาก"},epN("ค่ายเดินตรงไปหาคนที่ลงมือคนเดียว เพื่อนมันอีกคนหนีไปก่อน")]},
  {t:"ให้มาเบลล์ชี้ตัวคนที่ถ่ายรูปเธอทุกสนาม",fx:{bmor:.08},then:[epNpc("มาเบลล์","คนนั้น…กับคนนั้น ฉันเห็นหน้าทุกสนามมาสามเดือนแล้ว","mabelle")]}],
 c3:[{t:"ล่อพวกซาแซงออกมาที่หาด",fx:{amor:.04}},
  {t:"ย้ายห้องแต่งตัวเงียบ ๆ แล้วดูว่าใครรู้",fx:{intel:1},then:[epN("ภายในสิบนาที คนถือแท่งไฟมายืนหน้าห้องใหม่ แปลว่าตารางหลุดจากคนในจริง ๆ")]},
  {t:"ให้อลิเซียเดินออกไปหาพวกมันเอง",need:"alicia",fx:{amor:.1,bmor:.05},then:[epC("central","angry","ถ่ายเลยค่ะ ถ่ายให้ชัด ๆ ว่าฉันไม่กลัว")]}],
 c4:[{t:"ลงไปตามนัดที่ลานจอดรถ",fx:{amor:.04}},
  {t:"ขอรปภ.โรงแรมปิดทางออกก่อน",fx:{bmor:.1},then:[epN("ประตูลานจอดรถปิดลงทีละบาน หัวหน้าซาแซงหันไปมองทางออกครั้งหนึ่ง แล้วยิ้มกลบ")]},
  {t:"ให้อลิเซียไลฟ์สดตอนเดินลงไป",need:"alicia",fx:{amor:.1,rep:1},then:[epC("central","happy","ทุกคนคะ คืนนี้ฉันจะพาไปดูคนที่ตามฉันมาตลอดปี"),epN("ยอดคนดูไลฟ์พุ่งไม่หยุด แท่งไฟในลานค่อย ๆ ลดลงทีละแท่ง")]}],
 c5:[{t:"ไล่คนที่ถ่ายรูปเด็ก ๆ ออกไปจากสนาม",fx:{amor:.04}},
  {t:"ให้มินนี่พาเด็ก ๆ เข้าห้องเปลี่ยนชุดก่อน",fx:{amor:.08},then:[epNpc("มินนี่","เข้าห้องเลยทุกคน ไม่ต้องเก็บลูกบาส เดี๋ยวพี่เก็บเอง")]},
  {t:"ให้อลิเซียนั่งกอดเข่าข้างมินนี่ก่อน",need:"alicia",fx:{amor:.1,allySk:1},then:[epC("central","sad","มินนี่…เธอไม่ได้ผิดอะไรเลยนะ"),epNpc("มินนี่","…ฉันรู้ แต่ขอนั่งแบบนี้อีกแป๊บ")]},
  {t:"ให้พลอยพาเด็ก ๆ ไปวิ่งลู่อีกฝั่งสนาม",need:"ploy",fx:{amor:.08,allySk:1},then:[{n:"ploy",l:"casual",t:"เส้นลู่นี่พ่อพี่เคยตีให้เด็กแบบพวกเธอ…ใครออกตัวช้า วิ่งใหม่"},{n:"ploy",l:"casual",f:"angry",t:"ไม่ต้องหันไปมองกล้องพวกนั้น มองเส้นชัยพอ"},epN("เด็ก ๆ วิ่งไปอีกฝั่งสนาม คนถือกล้องเหลือแต่อัฒจันทร์ว่าง ๆ")]}]};

/* ---------- the big clash: which piece of evidence goes in front of the boss before the main event ---------- */
const EP_EVID={
 north:{q:"ก่อนคู่สุดท้าย พ่อใบบัวเปิดแฟ้ม…จะยื่นหลักฐานชิ้นไหนให้เฮียหลงดูก่อน?",best:3,
  good:[epNpc("เฮียหลง","…ลายเซ็นนี้","hialong"),epC("north","angry","ลายเซ็นนายของเฮียอยู่ในทุกหน้าเจ้า แต่ชื่อเฮียบ่มีสักหน้า…นายเตรียมทิ้งเฮียไว้ตั้งแต่แรก"),epN("เฮียหลงมองไปที่ห้องวีไอพีบนชั้นสองนานมาก แล้วค่อย ๆ ถอดเสื้อสูทวางพาดเชือก")],
  meh:[epNpc("เฮียหลง","ข้าเห็นของพวกนี้แล้ว ไม่ได้ทำให้ข้าแพ้หรอก","hialong")]},
 isan:{q:"ก่อนคู่เอก ทับทิมขอไมค์ได้หนึ่งนาที…จะยื่นหลักฐานชิ้นไหนให้กล้องถ่าย?",best:1,
  good:[epN("ทับทิมยกใบรายงานแพทย์ของเด็กสิบสามขวบขึ้นจอใหญ่ทั้งสตูดิโอ คนดูทางบ้านส่งข้อความเข้ามาจนระบบล่ม"),epNpc("พี่เพชร","…ทั้งประเทศเห็นแล้ว","phet"),epN("หัวหน้าแมวมองนาคาหันไปมองห้องควบคุม ไม่มีใครกล้าสั่งตัดภาพ")],
  meh:[epN("ทับทิมยกแฟ้มขึ้นจอ คนดูบางส่วนงง ห้องควบคุมรีบตัดเข้าโฆษณา")],
  note:{3:[epC("isan","sad","…จดหมายนี้ของพี่นิล ทับทิมจะเก็บไว้ให้พี่อ่านเอง บ่เอาขึ้นจอเด้อ")]}},
 south:{q:"ก่อนคู่เอกกับบอริส พี่ชายชบาจับวิทยุไว้…จะให้หลักฐานชิ้นไหนดังไปทั้งท่าเรือ?",best:2,
  good:[epN("เสียงไต๋หมาดดังจากวิทยุทุกเครื่องบนท่า \"ข้าเห็นกับตา คืนที่มันยึดเรือ ข้าอยู่ตรงนั้น\""),epN("ชาวประมงราไวย์ทั้งท่าลุกขึ้นยืนกลางฝน บอริสหันไปมองรอบตัว ครั้งแรกที่เขาดูเหมือนคนตัวเล็ก")],
  meh:[epNpc("พี่ชายชบา","มันไม่ฟังหรอก…ฝนกลบเสียงหมด")]},
 central:{q:"ก่อนคู่เอก มิ้นท์ถือแท็บเล็ตไว้หลังเวที…จะเปิดหลักฐานชิ้นไหนขึ้นไลฟ์?",best:3,
  good:[epN("เสียงคุณกฤตดังทั่วลานอยุธยา \"ถึงผมโดนไล่ออก ปฏิทินกลางของวงยังเปิดได้อยู่\""),epN("คอมเมนต์ในไลฟ์หยุดไปครู่หนึ่ง แล้วพุ่งขึ้นทีเดียวเป็นหมื่น หัวหน้าซาแซงหยุดยิ้มเป็นครั้งแรก")],
  meh:[epN("ไลฟ์เปิดหลักฐานขึ้นจอ คนดูส่งหัวใจ แต่หัวหน้าซาแซงยังยิ้มใส่กล้องเหมือนเดิม")]}};
function epEvidence(G,e,r,next){const E=EPIC[r],V=EP_EVID[r],C=E.eps.filter(x=>x.clue).map(x=>x.clue);let pick=-1;
  playScene([{n:"nar",t:V.q,choice:[...C.map((c,k)=>({t:c,fx:()=>{pick=k;}})),{t:"ไม่ต้องยื่นอะไร ให้มวยพูดแทน",fx:()=>{pick=-1;}}]}],()=>{
    const good=pick===V.best;e.__ev=good?{amor:.06,bmor:.15}:pick>=0?{amor:.02,bmor:.04}:{amor:.05,bmor:0};
    const L=good?V.good:pick>=0?((V.note&&V.note[pick])||V.meh):[epN("ทั้งค่ายพยักหน้าพร้อมกัน ไม่มีใครพูดอะไรอีก")];
    if(good){G.rep=(G.rep||0)+1;if(typeof rgMeet==="function")rgMeet(G,epCid(r),1);}
    playScene(L.filter(Boolean),()=>{save();next();},{bg:E.fin.bg,look:"casual"});},{bg:E.fin.bg,look:"casual"});}
{const f0=epFinal;epFinal=function(G,r,done){/* the big clash knows its region (for its place) */const F=EPIC[r].fin;F.__r=r;return f0.call(this,G,r,done);};}

/* ---------- the champion calls: the moment her story opens, and again if it waits too long ---------- */
const EP_CALL={
 north:"หนูได้ข่าวจากพ่อเจ้า…คนของจินหลงกลับมาแล้ว ไม่ได้มาเอง แต่มาในเงาของใครบางคน",
 isan:"ผู้จัดการ…ทับทิมมีเรื่องอยากให้ช่วยเด้อ เรื่องเด็ก ๆ อีสานกับนาคาลีก แล้วก็…พี่นิล",
 central:"คุณคะ…ซาแซงกลับมาแล้ว คราวนี้เขาไม่ได้ตามแค่ฉัน เขาตามเพื่อนฉันด้วย",
 south:"…บาร์ปิดแล้ว แต่หมียังไม่ตาย ฉานได้ยินเสียงเรือเร็วลำนั้นอีกแล้ว"};
function epCallScene(G,done){const R=G.region,now=gameWeek(G);if(!R)return false;
  for(const r of RG_ORDER){if(!EPIC[r]||!epStarted(G,r))continue;const S=epS(G,r);if(S.fin)continue;const o=epOpen(G,r)[0];if(!o)continue;
    const D=ROAD_DEST[o.dest],where=D?D.name:"";const last=Math.max(S.call||0,...Object.values(S.done||{}).map(Number));
    if(!S.call&&Object.keys(S.done||{}).length){S.call=now;continue;} /* an old save already into the story: no 'first chapter' call */
    if(!S.call){S.call=now;playScene([{n:epCid(r),l:"casual",f:"sad",t:EP_CALL[r]},epN(`เรื่องแรกรออยู่ที่${where} · วางแผนทริปไป${where}ได้เลย (มีป้าย 📜 ที่หน้าวางแผนทริป)`)],()=>{save();done();},{bg:REGION.hotelBg[r]||"camp",look:"casual"});return true;}
    if(now-last>=16&&(!S.nudge||now-S.nudge>=16)){S.nudge=now;playScene([{n:epCid(r),l:"casual",f:"sad",t:EP_NUDGE[r](where)},epN(`${E_TITLE(r)} · ตอนต่อไปที่${where}`)],()=>{save();done();},{bg:REGION.hotelBg[r]||"camp",look:"casual"});return true;}}
  return false;}
const E_TITLE=r=>EPIC[r].title;
const EP_NUDGE={north:w=>`ผู้จัดการเจ้า…ชาวบ้านที่${w}ยังรอเราอยู่ หนูนอนบ่หลับเลย`,isan:w=>`ผู้จัดการ! ที่${w}ยังรอเราอยู่เด้อ ทับทิมจัดกระเป๋าไว้แล้ว`,
 south:w=>`…${w} ยังรอ`,central:w=>`คุณคะ…เรื่องที่${w}ยังไม่จบนะคะ ฉันเช็กข่าวทุกคืนเลย`};
{const w0=REGION.weekScene;REGION.weekScene=function(G,done){if(epCallScene(G,done))return;return w0.call(this,G,done);};}

/* v1.91.469 (Man): the big clash's thank-you visit is where the champion asks to come to our camp (the contract letter follows next week);
   not close enough yet → she says so, and asks again once she is */
const EP_ASK={
 north:["หนูอยากถามอีกเรื่องเจ้า…ถ้าหนูขอไปซ้อมที่ค่ายศิริชัย ชกข้าง ๆ กะทิ ผู้จัดการจะรับหนูไหมเจ้า","ที่ค่ายศิริชัย…วันหนึ่งหนูอยากไปซ้อมด้วยเจ้า แต่หนูยังบ่กล้าขอ"],
 isan:["ผู้จัดการ…ทับทิมขอย้ายไปอยู่ค่ายศิริชัยได้บ่ พ่อบอกว่าค่ายที่ช่วยบ้านเฮา ทับทิมต้องไปชกให้เขา","ทับทิมอยากไปอยู่ค่ายผู้จัดการเด้อ…แต่ขอรู้จักกันอีกหน่อยก่อนเนาะ ฮ่า ๆ"],
 south:["…ฉานจะไปอยู่ค่ายศิริชัย ถ้าผู้จัดการรับ","…ค่ายศิริชัย ฉานอยากไป แต่ยังไม่ถึงเวลา"],
 central:["คุณคะ…ฉันอยากชกให้ค่ายที่ปกป้องเพื่อนฉัน ฉันขอไปอยู่ค่ายศิริชัยได้ไหมคะ","สักวันฉันอยากไปอยู่ค่ายคุณนะคะ…ตอนนี้ขอให้เราสนิทกันกว่านี้ก่อน"]};
const EP_CUP={north:"แต่ถ้วยภาคเหนือยังอยู่กับหนูเน้อ…มาชิงให้ได้ก่อน แล้วหนูจะคิดเรื่องค่ายศิริชัย",isan:"แต่ถ้วยอีสานยังเป็นของทับทิมเด้อ! มาเอาไปให้ได้ก่อน ฮ่า ๆ",
 south:"…ถ้วยใต้ยังอยู่กับฉาน มาเอาไปก่อน",central:"แต่ถ้วยภาคกลางยังเป็นของฉันนะคะ…ชนะฉันให้ได้ก่อน แล้วค่อยคุยกัน"};
for(const r of Object.keys(EP_ASK)){const E=EPIC[r];if(!E||!E.invite)continue;const inv=E.invite;
  E.invite=G=>{const L=inv(G),R=G.region||{},cid=epCid(r);if(R.joined&&R.joined[cid])return L;
    const close=((R.meet||{})[cid]||0)>=RG_JOIN_MIN;if(!(R.champ&&R.champ[r]&&R.champ[r].state==="won"))return [...L,{n:cid,l:"casual",f:"happy",t:EP_CUP[r]},epN("ชนะถ้วยของเธอให้ได้ก่อน แล้วเธอจะขอมาอยู่ค่ายเอง")];return [...L,{n:cid,l:"casual",f:close?"flustered":"sad",t:EP_ASK[r][close?0:1]},close?epN("สัปดาห์หน้าจะมีจดหมายสัญญาจากเธอมาที่ค่าย"):epN("ความสนิทกับเธอยังไม่พอ · ไปเที่ยว คุยแชท หรือพาไปทริปด้วยกันบ่อย ๆ แล้วเธอจะขอเอง")];};}

/* v1.91.480 (Man, option A): the chapters can run while she is still our cup rival — she says so on the first one,
   and once the evidence is in she wants the cup settled before the big clash */
const EP_CUPWAIT={north:"หลักฐานครบแล้วเจ้า…แต่ถ้วยภาคเหนือยังไม่ได้ตัดสิน ชนะหนูบนเวทีให้ได้ก่อน แล้วเราค่อยไปจัดการนายใหญ่ด้วยกัน",
 isan:"ครบแล้วเด้อ! แต่ถ้วยอีสานยังอยู่กับทับทิม มาชิงให้ได้ก่อน แล้วเราค่อยไปพังเวทีนาคาด้วยกัน",
 south:"…หลักฐานครบ แต่ถ้วยใต้ยังไม่ได้ตัดสิน ชกกับฉานก่อน แล้วค่อยไปหาหมีด้วยกัน",
 central:"หลักฐานครบแล้วค่ะ…แต่ถ้วยภาคกลางยังเป็นของฉันนะคะ ชนะฉันให้ได้ก่อน แล้วเราค่อยขึ้นไลฟ์ด้วยกัน"};
const EP_RIVAL={n1:["north","เรื่องถ้วยไว้ค่อยตัดสินกันบนเวทีเจ้า…แต่เรื่องนี้ หนูขอให้ช่วยก่อน"],i1:["isan","ถ้วยอีสานเรายังแย่งกันอยู่เด้อ ฮ่า ๆ แต่เรื่องเด็ก ๆ มันใหญ่กว่าถ้วย"],
 s1:["south","…ถ้วยใต้ เราค่อยชกกันทีหลัง เรื่องนี้ก่อน"],c1:["central","บนเวทีเรายังเป็นคู่แข่งกันนะคะ…แต่นอกเวที ฉันไว้ใจค่ายคุณ"]};
for(const [id,[r,t]] of Object.entries(EP_RIVAL)){const e=(EPIC[r]&&EPIC[r].eps||[]).find(x=>x.id===id);if(!e)continue;const i0=e.intro;
  e.intro=(G,T)=>{const L=i0(G,T);const R=G.region||{};if(R.champ&&R.champ[r]&&R.champ[r].state==="won")return L;const k=L.findIndex(x=>x&&x.n===epCid(r));const line=epC(r,"sad",t);if(k<0)return [...L,line];L.splice(k+1,0,line);return L;};}

/* v1.91.481 (Man): before the Naka final the thank-you visit keeps the land for later instead of opening the branch */
for(const r of Object.keys(EPIC)){const E=EPIC[r];if(!E||!E.invite)continue;const inv=E.invite;
  E.invite=G=>{const L=inv(G);if(typeof brFinal==="function"&&brFinal(G))return L;const k=L.findIndex(x=>x&&/^ค่ายศิริชัยเปิดสาขา/.test(x.t||""));if(k>=0)L[k]=epN(`ครอบครัว${RG[r].champ}เก็บที่ดินไว้ให้แล้ว · เปิดสาขาได้หลังชนะศึกนาคาลีก`);return L;};}
/* v1.91.481 (Man): the trip planner hints who would like to come along (a girl whose own story ties into the chapter) */
const EP_HINT={kati:"กะทิ",mali:"มะลิ",ploy:"พลอย",rin:"ริน",fah:"ฟ้า"};
{const v0=REGION.travelHTML;if(v0)REGION.travelHTML=function(G){let h=v0.call(this,G);try{for(const r of RG_ORDER)for(const p of RG[r].prov){const e=epDueAt(G,p);if(!e)continue;
  const w=(EP_WAYS[e.id]||[]).find(x=>x.need&&x.need!==epCid(r)&&rgIn(G,x.need));if(!w)continue;const nm=G.F[w.need]?G.F[w.need].name:EP_HINT[w.need]||"";
  h=h.replace(`data-v="${p}">${esc(ROAD_DEST[p].name)}<small class="ep-due">📜 มีเรื่องรออยู่</small>`,`data-v="${p}">${esc(ROAD_DEST[p].name)}<small class="ep-due">📜 มีเรื่องรออยู่ · ${esc(nm)}น่าจะอยากไปด้วย</small>`);}}catch(x){}
  /* v1.91.481: chapters no longer wait for the belt, so a province still showing its distance gets the scroll too */
  try{for(const r of RG_ORDER)for(const p of RG[r].prov){const e=epDueAt(G,p),D=ROAD_DEST[p];if(!e||!D)continue;const w=(EP_WAYS[e.id]||[]).find(x=>x.need&&x.need!==epCid(r)&&rgIn(G,x.need)),nm=w?(G.F[w.need]?G.F[w.need].name:EP_HINT[w.need]):"";
    h=h.replace(`data-v="${p}">${esc(D.name)}<small>${D.km} กม.</small>`,`data-v="${p}">${esc(D.name)}<small class="ep-due">${D.km} กม. · 📜 มีเรื่องรออยู่${nm?` · ${esc(nm)}น่าจะอยากไปด้วย`:""}</small>`);}}catch(x){}return h;};}

/* v1.91.472 (Man): "รุ่นน้อง + หัวหน้าทีม" — light, look-in-now-and-then
   - rookies live at the main camp, train and fight on their own, get offers from other camps, and may leave
   - each main fighter can coach rookies once she holds a coaching licence (levels 1-5 = 1-5 rookies); the exam costs money
   - coaching costs the coach some fatigue every week; a good coach makes a rookie grow faster and stay loyal
   - the player only picks who coaches whom (and sits the exams); everything else runs by itself
   Rookies come from: a branch fighter who wins a provincial title, and kids who walk in once the camp is known. */

const RK_LIC=[{fee:50000,lv:15},{fee:120000,lv:20},{fee:250000,lv:25},{fee:400000,lv:30},{fee:600000,lv:35,title:1}];
const RK_FAT=[0,4,3.5,3,2.5,2];          /* coach fatigue per rookie per week, by licence level */
const RK_WAGE=1500,RK_GAP=3;             /* weekly wage · a bout every 3 weeks */
/* v1.91.474 (Man): rookies are real fighters — the same stats, fight styles and NPC-type skills as every other fighter in the game,
   rolled at random when they arrive, growing week by week; a re-dyed provincial sprite each; tap a name for the full profile */
const RK_SKP=[
 {id:"rk_jab",name:"หมัดแย็บรัว",k:"atk",w:"punch"},{id:"rk_cross",name:"หมัดตรงหนักแน่น",k:"atk",w:"punch"},
 {id:"rk_mid",name:"เตะกลางลำตัว",k:"atk",w:"kick"},{id:"rk_low",name:"เตะตัดขา",k:"atk",w:"kick"},
 {id:"rk_knee",name:"เข่าโค้ง",k:"atk",w:"knee"},{id:"rk_elb",name:"ศอกกลับ",k:"atk",w:"elbow"},
 {id:"rk_guard",name:"การ์ดแน่น",k:"def"},{id:"rk_slip",name:"เอนหลบ",k:"def"},{id:"rk_wind",name:"ปอดเหล็ก",k:"rec"}];
const RK_FST=["pressure","power","inside","counter","footwork"];
const rkS=G=>G.rk||(G.rk={list:[],seq:0});
const rkList=G=>rkS(G).list;
const rkF=(G,k)=>k&&G.F[k.id];
const rkCap=G=>3+((G.fac&&G.fac.dorm)||0)*2;
const rkOn=G=>typeof brShow==="function"&&brShow(G);
const rkLic=f=>(f&&f.ml)||0;
const rkLoad=(G,fid)=>rkList(G).filter(k=>k.mentor===fid).length;
const rkName=k=>{const f=typeof G!=="undefined"&&G&&G.F&&k&&G.F[k.id];return f?f.name:typeof rgNm==="function"&&k?rgNm(k,k.home):"";};
const rkTitled=(G,f)=>(G.honors||[]).some(h=>h.id===f.id);
const rkRnd=n=>Math.floor(Math.random()*n);
const RK_STY={punch:"สายหมัด",kick:"สายเตะ",knee:"สายเข่า",elbow:"สายศอก"};
function rkSty(f){if(!f)return null;let b="punch";for(const w of ["kick","knee","elbow"])if((f.a[w]||0)>(f.a[b]||0))b=w;return b;}
const rkLv=f=>powLv(f); /* the game's own level-from-power rule for every NPC */
/* a new rookie: ovr ~ sk*2 (sk on the old 0-9 scale), random tilt, random style, one NPC skill, a re-dyed sprite from her home province */
function rkNew(G,sk,from,base){const S=rkS(G),P=RG_ORDER.flatMap(r=>RG[r].prov),nm={f:rkRnd(400),k:rkRnd(3),p:rkRnd(3),home:P[rkRnd(P.length)],...(base||{})};
  const id="rk"+(++S.seq)+"_"+(G.seed||1),rng=mulberry32((G.seed||1)+S.seq*7919),lvl=Math.max(4,Math.min(16,sk*2));
  const f=baseFighter(id,{...mkNPC(id,typeof rgNm==="function"?rgNm(nm,nm.home):"รุ่นน้อง",rng()<.5?"A":"B",lvl,rng,S.seq),camp:"rookie"});
  f.camp="rookie";f.fixLv=1;f.potBase=Math.round((lvl+6+rng()*7)*2)/2;f.potential=f.potBase;f.gymName="ค่ายศิริชัย · รุ่นน้อง";f.met=true;f.fatigue=0;f.morale=70;
  f.sprite=ROAD_DEST[nm.home]&&RG_ORDER.flatMap(r=>RG[r].prov).includes(nm.home)?"rgp_"+nm.home:"rgp_chiangrai";f.tintHue=rkRnd(360);
  f.fstyle=RK_FST[rkRnd(RK_FST.length)];f.nlsk=[{...RK_SKP[rkRnd(RK_SKP.length)],r:2}];f.lvl=rkLv(f);G.F[id]=f;
  const k={id,...nm,mentor:null,loy:55,wage:RK_WAGE,joined:gameWeek(G),from:from||"walk",last:gameWeek(G)};S.list.push(k);return k;}
/* older saves (v1.91.473) kept rookies as a single skill number — give them a real fighter once */
function rkFix(G){const S=rkS(G);for(const k of S.list.slice()){if(G.F[k.id])continue;const old={...k};S.list=S.list.filter(x=>x!==k);const n=rkNew(G,old.sk||2,old.from,{f:old.f,k:old.k,p:old.p,home:old.home});
  Object.assign(n,{mentor:old.mentor,loy:old.loy,wage:old.wage,joined:old.joined});const f=G.F[n.id];f.rec.w=old.w||0;f.rec.l=old.l||0;f.form=old.form||[];}}

/* ---------- the week ---------- */
function rkWeekly(G){if(!rkOn(G))return;const S=rkS(G),now=gameWeek(G);if(S.wk===now)return;S.wk=now;rkFix(G);
  if(!S.intro){S.intro=1;(G.pops=G.pops||[]).push({id:"rk_intro",k:"rk_intro"});if(!rkList(G).length)rkNew(G,2.5,"walk");}
  const rng=mulberry32((G.seed||1)+now*131);
  for(const k of rkList(G).slice()){const f=rkF(G,k);if(!f){S.list=S.list.filter(x=>x!==k);continue;}const m=k.mentor&&G.F[k.mentor];
    if(k.mentor&&(!m||m.camp!=="player"||rkLoad(G,k.mentor)>rkLic(m)))k.mentor=null;
    G.cash-=k.wage;f.fatigue=Math.max(0,(f.fatigue||0)-15);if(f.injury>0)f.injury=Math.max(0,f.injury-1);
    /* growth: the NPC rule (+.5 a stat, up to potential); a coach doubles the rate, lifts the ceiling, and pulls the rookie toward her own weapon */
    const L=m?rkLic(m):0;f.potential=Math.min(19.5,(f.potBase||12)+(m?.5*L:0));
    npcGrow(f,rng,m?.05+.012*L:.022);
    if(m){const w=rkSty(m);if(f.a[w]<f.potential+1&&rng()<.08+.02*L)f.a[w]=Math.min(20,f.a[w]+.5);m.fatigue=Math.min(100,(m.fatigue||0)+RK_FAT[L]);}
    f.lvl=rkLv(f);
    /* a new skill at 11 / 13 / 15 overall (up to three) */
    {const o=ovr(f.a),n=o>=12?3:o>=10?2:1;f.nlsk=f.nlsk||[];while(f.nlsk.length<n){const pool=RK_SKP.filter(x=>!f.nlsk.some(y=>y.id===x.id));const sk=pool[rkRnd(pool.length)];if(!sk)break;f.nlsk.push({...sk,r:2});
      G.log=G.log||[];G.log.push(`รุ่นน้อง ${f.name} ได้ท่าใหม่: ${sk.name}`);}for(const x of f.nlsk)x.r=Math.min(3,2+(o>=13?1:0));}
    /* loyalty drifts toward how life at the camp feels: a coach, recent wins, a fair wage */
    {const f5=(f.form||[]).slice(-5),wr=f5.length?f5.filter(x=>x==="W").length/f5.length:.5,tgt=(m?50+L*3:15)+(wr-.5)*40+(k.wage-RK_WAGE)/100;k.loy=Math.max(0,Math.min(100,k.loy+(tgt-k.loy)*.12));}
    if(now-(k.last||0)>=RK_GAP&&!(f.injury>0))rkFight(G,k,f);
    if(k.loy<=8){rkLeave(G,k,"quit");continue;}
    if((f.rec.w>=5||ovr(f.a)>=11)&&(!k.offerAt||now-k.offerAt>=12)&&!(G.pops||[]).some(q=>q.rid===k.id)&&Math.random()<.06)rkOffer(G,k);}
  rkWalkIn(G);}
/* a real bout: an NPC from the circuit near her level, the game's own fight sim */
function rkFight(G,k,f){const now=gameWeek(G);k.last=now;const o=ovr(f.a)+Math.min(1.2,f.rec.w*.05)-.3;
  let pool=Object.values(G.F).filter(x=>x.camp==="npc"&&!x.injury&&Math.abs(ovr(x.a)-o)<1.6);let opp=pool.length?pool[rkRnd(pool.length)]:null,tmp=null;
  if(!opp){const rng=mulberry32((G.seed||1)+now*17+k.id.length);tmp="rkopp_"+k.id;opp=baseFighter(tmp,{...mkNPC(tmp,RK_OPP_CAMP[rkRnd(RK_OPP_CAMP.length)],f.div,Math.round(o),rng,now),camp:"npc"});G.F[tmp]=opp;}
  let won=false,FR=null;try{const F=quickFight(f,opp,(G.seed||1)+now*97+k.id.length,3);FR=F.result;won=!!(FR&&FR.win==="A");}catch(e){won=Math.random()<.5;}
  if(typeof dsRec==="function"){const how=FR&&FR.type||"คะแนน",rd=FR&&FR.round||3;dsRec(G,f,opp,won?"W":"L",how,rd);if(!tmp)dsRec(G,opp,f,won?"L":"W",how,rd);}
  if(tmp)delete G.F[tmp];
  f.form=[...(f.form||[]),won?"W":"L"].slice(-5);f.lastFight=G.week;f.fatigue=Math.min(100,(f.fatigue||0)+20);G.log=G.log||[];
  if(won){f.rec.w++;k.loy=Math.min(100,k.loy+3);const pay=2500+Math.round(ovr(f.a)*300);G.cash+=pay;G.rep=(G.rep||0)+.2;G.log.push(`รุ่นน้อง ${f.name} ชนะ ${opp.name} · ค่าย +${fmt(pay)}`);}
  else{f.rec.l++;k.loy=Math.max(0,k.loy-2);if(f.form.slice(-3).join("")==="LLL")k.loy=Math.max(0,k.loy-4);G.cash+=800;if(Math.random()<.08)f.injury=2;G.log.push(`รุ่นน้อง ${f.name} แพ้ ${opp.name}`);}}
const RK_OPP_CAMP=["ส.เพชรดี","ลูกแม่ปิง","ศิษย์ดอยคำ","ช.ชัยวัฒน์","พ.พงษ์ไทย","ว.วัดเหนือ","เกียรติสยาม","แสงทองยิม","ต.ประเสริฐ","ศิษย์ครูหน่อง"];
function rkLeave(G,k,why){const S=rkS(G),nm=rkName(k);S.list=S.list.filter(x=>x!==k);(S.gone=S.gone||[]).push({n:nm,w:gameWeek(G),why});const f=G.F[k.id];if(f){f.camp="npc";f.gymName=null;}
  if(why==="quit")(G.pops=G.pops||[]).push({id:"rk_quit",k:"rk_quit",n:nm,coach:k.mentor&&G.F[k.mentor]?G.F[k.mentor].name:""});}

/* another camp wants one of ours */
function rkOffer(G,k){k.offerAt=gameWeek(G);const f=rkF(G,k),camp=RK_OPP_CAMP[rkRnd(RK_OPP_CAMP.length)],fee=Math.round((12000+Math.max(0,ovr(f.a)-6)*6000)/1000)*1000;
  if(k.loy>=80){G.log=G.log||[];G.log.push(`รุ่นน้อง ${rkName(k)} ปฏิเสธข้อเสนอจากค่าย${camp} · ${k.mentor&&G.F[k.mentor]?`อยากอยู่กับ${G.F[k.mentor].name}ต่อ`:"อยากอยู่ค่ายนี้ต่อ"}`);k.loy=Math.min(100,k.loy+5);return;}
  (G.pops=G.pops||[]).push({id:"rk_offer",k:"rk_offer",rid:k.id,camp,fee});}

/* a kid walks in (the camp is known now) — about once every two months, if there is a bed */
function rkWalkIn(G){const S=rkS(G),now=gameWeek(G);if(rkList(G).length>=rkCap(G)||now-(S.walk||0)<8||Math.random()>.2)return;
  if((G.pops||[]).some(q=>q.k==="rk_walk"))return;S.walk=now;(G.pops=G.pops||[]).push({id:"rk_walk",k:"rk_walk",sk:1.5+Math.random()*1.5,f:rkRnd(400),kk:rkRnd(3),p:rkRnd(3)});}

/* a branch fighter who just won a provincial title asks to train at the main camp */
{const t0=typeof brTitle==="function"?brTitle:null;if(t0){brTitle=function(G,B){const n=(B.titles||[]).length;t0(G,B);if((B.titles||[]).length>n){const F=(B.fighters||[]).slice().sort((a,b)=>b.sk-a.sk)[0];
  if(F)(G.pops=G.pops||[]).push({id:"rk_up",k:"rk_up",r:B.r,fid:B.fighters.indexOf(F)});}};}}

/* ---------- the cards ---------- */
if(typeof POP_DYN!=="undefined"){
 POP_DYN.rk_intro=()=>({ic:"🌱",t:"ใหม่! รุ่นน้อง",d:"ค่ายดังขึ้น มีเด็กมาขอเป็นรุ่นน้องแล้ว · รุ่นน้องซ้อมและชกเอง · ให้นักมวยหลักสอบใบอนุญาตครูฝึก แล้วเลือกเป็นครูพี่เลี้ยง รุ่นน้องจะเก่งเร็วขึ้น",res:"ดูได้ที่ ค่าย ▸ บุคลากร ▸ รุ่นน้อง"}),
 POP_DYN.rk_offer=(G,q)=>{const k=rkList(G).find(x=>x.id===q.rid);if(!k)return null;const m=k.mentor&&G.F[k.mentor];
  return {ic:"✉",t:`ค่าย${q.camp}ขอซื้อตัว${rkName(k)}`,d:`ค่าย${q.camp}เสนอค่าตัว ${fmt(q.fee)} ให้ค่ายเรา · ${rkName(k)}ยังลังเล${m?` · ครูพี่เลี้ยงคือ${m.name}`:" · ยังไม่มีครูพี่เลี้ยง"}`,
   ch:[[`ปล่อยไป (+${fmt(q.fee)})`,G=>{G.cash+=q.fee;rkLeave(G,k,"sold");return `${rkName(k)}ย้ายไปค่าย${q.camp} · ค่าย +${fmt(q.fee)}`;}],
    ["ขึ้นค่าจ้าง ฿1,000/สัปดาห์",G=>{k.wage+=1000;k.loy=Math.min(100,k.loy+25);k.offerAt=null;return `${rkName(k)}ตกลงอยู่ต่อ · ค่าจ้างใหม่ ${fmt(k.wage)}/สัปดาห์`;}],
    [m?`ให้${m.name}คุยด้วย`:"คุยเอง",G=>{const ok=Math.random()<(k.loy+(m?25:0))/100;k.offerAt=null;if(ok){k.loy=Math.min(100,k.loy+15);return m?`${m.name}นั่งคุยกับ${rkName(k)}ครึ่งชั่วโมง เธอตัดสินใจอยู่ต่อ`:`${rkName(k)}ตัดสินใจอยู่ต่อ`;}
      rkLeave(G,k,"left");return `${rkName(k)}เลือกไปค่าย${q.camp} โดยไม่ได้ค่าตัว`;}]]};};
 POP_DYN.rk_quit=(G,q)=>({ic:"⚠",t:`${q.n}ลาออก`,d:`${q.n}เก็บกระเป๋าออกจากค่ายตอนเช้ามืด ทิ้งโน้ตไว้ว่า "หนูไม่ได้เก่งขึ้นเลยที่นี่"${q.coach?` · ${q.coach}เงียบไปทั้งวัน`:""}`,res:"ดูแลรุ่นน้องคนที่เหลือให้ดี · มีครูพี่เลี้ยงและชนะบ้าง เธอจะอยากอยู่"});
 POP_DYN.rk_walk=(G,q)=>{if(rkList(G).length>=rkCap(G))return null;const nm=typeof rgNm==="function"?rgNm({f:q.f,k:q.kk,p:q.p},"chiangrai"):"";
  return {ic:"🌱",t:"เด็กมาขอเป็นรุ่นน้อง",d:`${nm} อายุสิบเจ็ด ยืนรอหน้าค่ายตั้งแต่เช้า ขอซ้อมกับค่ายศิริชัย · ค่าจ้าง ${fmt(RK_WAGE)}/สัปดาห์`,
   ch:[["รับไว้",G=>{const k=rkNew(G,q.sk,"walk",{f:q.f,k:q.kk,p:q.p,home:"chiangrai"});return `${rkName(k)}เข้าค่ายแล้ว · เลือกครูพี่เลี้ยงได้ที่ ค่าย ▸ บุคลากร ▸ รุ่นน้อง`;}],["ไม่รับ",()=>"เด็กไหว้แล้วเดินกลับไป"]]};};
 POP_DYN.rk_up=(G,q)=>{const B=brOf(G,q.r),F=B&&B.fighters[q.fid];if(!F)return null;const nm=brName(F,q.r);
  return {ic:"🏆",t:`${nm}ขอมาซ้อมที่ค่ายหลัก`,d:`แชมป์จังหวัดคนใหม่จากสาขา${RG[q.r].name} อยากมาซ้อมกับพี่ ๆ ที่ค่ายศิริชัย${rkList(G).length>=rkCap(G)?" · แต่หอพักค่ายหลักเต็ม":""}`,
   ch:[[rkList(G).length>=rkCap(G)?"หอพักเต็ม ให้อยู่สาขาก่อน":"รับมาค่ายหลัก",G=>{if(rkList(G).length>=rkCap(G))return `${nm}อยู่สาขาต่อ`;B.fighters.splice(q.fid,1);const x=typeof brReal==="function"?brReal(G,B,F):null;let k;if(x){x.camp="rookie";x.gymName="ค่ายศิริชัย · รุ่นน้อง";k={id:x.id,f:F.f,k:F.k,p:F.p,home:F.home,mentor:null,loy:70,wage:RK_WAGE,joined:gameWeek(G),from:q.r,last:gameWeek(G)};rkS(G).list.push(k);}else{k=rkNew(G,F.sk,q.r,{f:F.f,k:F.k,p:F.p,home:F.home});k.loy=70;}return `${nm}ย้ายมาค่ายหลักแล้ว · เลือกครูพี่เลี้ยงได้ที่ ค่าย ▸ บุคลากร ▸ รุ่นน้อง`;}],
    ["ให้อยู่สาขาต่อ",()=>`${nm}อยู่สาขาต่อ เป็นหน้าเป็นตาให้สาขา`]]};};}

/* ---------- the coaching exam ---------- */
function rkExamOk(G,f){const L=rkLic(f);if(L>=5)return "ใบอนุญาตสูงสุดแล้ว";const R=RK_LIC[L];if(f.lvl<R.lv)return `ต้อง Lv.${R.lv}`;if(R.title&&!rkTitled(G,f))return "ต้องเคยได้แชมป์";if(G.cash<R.fee)return "เงินไม่พอ";return "";}
function rkExam(G,fid,done){const f=G.F[fid];if(!f||rkExamOk(G,f))return false;const L=rkLic(f)+1,R=RK_LIC[L-1];G.cash-=R.fee;f.ml=L;
  playScene([{n:"nar",t:`ห้องสอบใบอนุญาตครูฝึกมวยไทย ระดับ ${L} · กรรมการสามคนนั่งหลังโต๊ะยาว`},{n:"coach",t:L===1?`${f.name} สอนคนอื่นไม่เหมือนชกเองนะ ต้องดูให้ออกว่าเด็กแต่ละคนกลัวอะไร`:`ระดับ ${L} แล้ว…ครูแดงเองยังสอบไม่ถึงตรงนี้เลย`},
    {n:fid,l:"casual",f:"happy",t:RK_EXAMLINE[L-1]},{n:"nar",t:`${f.name}สอบผ่าน · ใบอนุญาตครูฝึกระดับ ${L} · ดูแลรุ่นน้องได้ ${L} คน`}],()=>{save();if(done)done();},{bg:"camp",look:"casual"});return true;}
const RK_EXAMLINE=["ไม่คิดว่าจะได้เป็นครูใครเร็วขนาดนี้…ต้องเรียกตัวเองว่าพี่แล้วสินะ","สองคน…ต้องจำให้ได้ว่าใครชอบให้ชมใครชอบให้ดุ","สามคนแล้ว รุ่นน้องเริ่มเรียกว่าครูแทนพี่แล้วล่ะ","สี่คน…บางทีสอนแล้วก็เห็นตัวเองตอนเด็ก ๆ","ระดับสูงสุดแล้ว วันหนึ่งรุ่นน้องพวกนี้จะชนะเราให้ได้"];

/* ---------- the card on Camp ▸ Branch ---------- */
function rkHTML(){if(!rkOn(G))return "";const L=rkList(G),cap=rkCap(G),R=roster(G),pick=UI.rkPick;
  const coaches=R.filter(f=>rkLic(f)>0);
  const row=k=>{const f=rkF(G,k);if(!f)return "";const m=k.mentor&&G.F[k.mentor],f5=(f.form||[]).slice(-5),up=f5.filter(x=>x==="W").length>=3,dn=f5.slice(-3).join("")==="LLL",loy=k.loy>=70?"สูง":k.loy>=35?"กลาง ๆ":"ต่ำ";
    const top=ATTRS.slice().sort((x,y)=>f.a[y[0]]-f.a[x[0]]).slice(0,2).map(([a,n])=>`${n} ${Math.round(f.a[a]*2)/2}`).join(" · ");
    return `<div class="item nw rkrow"><div class="l"><button class="rkface" data-act="fighter" data-id="${f.id}" aria-label="${esc(f.name)}">${faceImg(f)}</button><div><div class="t"><button class="linkbtn" data-act="fighter" data-id="${f.id}">${esc(f.name)}</button> <span class="meta">Lv.${f.lvl}</span> ${dn?`<span class="pill sm red">⚠ แพ้ 3 ติด</span>`:up?`<span class="pill sm gold">ฟอร์มดี</span>`:""}${f.injury>0?` <span class="pill sm red">เจ็บ</span>`:""}</div>
     <div class="meta">${(FSTYLE[fightStyle(f)]||"")} · เด่น: ${top} · ศักยภาพ ${Math.round(f.potential)}</div>
     <div class="meta">${f.rec.w}-${f.rec.l} · ${f5.map(x=>x==="W"?'<b class="pos">▲</b>':'<b class="neg">▼</b>').join("")||"ยังไม่เคยชก"} · ภักดี ${loy} · ท่า: ${(f.nlsk||[]).map(x=>x.name).join(", ")}</div>
     <div class="meta">ครูพี่เลี้ยง: ${m?`<b>${esc(m.name)}</b>`:`<span class="goldt">ยังไม่มี</span>`}</div></div>
     </div><div class="brbtns"><button class="btn sm ${m?"":"gold"}" data-act="rkpick" data-v="${k.id}">${m?"เปลี่ยนครู":"เลือกครู"}</button></div></div>
     ${pick===k.id?`<div class="brcand">${coaches.length?coaches.map(f=>{const ld=rkLoad(G,f.id),full=ld>=rkLic(f)&&k.mentor!==f.id;return `<button class="btn sm ${k.mentor===f.id?"done":""}" data-act="rkset" data-v="${k.id}" data-k="${f.id}" ${full?"disabled":""}>${esc(f.name)} ${ld}/${rkLic(f)}</button>`;}).join(" "):`<p class="meta">ยังไม่มีใครมีใบอนุญาตครูฝึก · สอบได้ด้านล่าง</p>`}${m?` <button class="btn sm ghost" data-act="rkset" data-v="${k.id}" data-k="">ไม่มีครู</button>`:""} <button class="btn sm ghost" data-act="rkrel" data-v="${k.id}">ให้ออก</button></div>`:""}`;};
  const lic=f=>{const Lv=rkLic(f),why=rkExamOk(G,f),nx=RK_LIC[Lv];return `<div class="kv-row"><span>${esc(f.name)} · ${Lv?`ระดับ ${Lv} · ดูแล ${rkLoad(G,f.id)}/${Lv} · ล้า +${RK_FAT[Lv]}/คน`:"ยังไม่มี"}</span>${nx?`<button class="btn sm ${why?"":"gold"}" data-act="rkexam" data-v="${f.id}" ${why?"disabled":""}>${why||`สอบระดับ ${Lv+1} ${fmt(nx.fee)}`}</button>`:""}</div>`;};
  return `<section class="px card cpane on rkpage"><h3>🥊 รุ่นน้อง ${L.length}/${cap}</h3>
   <p class="meta">ซ้อมและชกเอง · มีครูพี่เลี้ยงแล้วเก่งเร็ว และอยากอยู่ต่อ</p>
   ${L.length?L.map(row).join(""):`<p class="meta center">ยังไม่มีรุ่นน้อง · รอเด็กมาสมัคร หรือแชมป์จังหวัดจากสาขา</p>`}
   <details class="rklic"${UI.rkLicOpen?" open":""}><summary>ใบอนุญาตครูฝึก (ระดับ = ดูแลได้กี่คน)</summary>${R.map(lic).join("")}</details></section>`;}
/* v1.91.475: the rookie card has its own place now — Camp ▸ People ▸ Rookies */

if(typeof ACT!=="undefined")Object.assign(ACT,{
 rkpick:d=>{UI.rkPick=UI.rkPick===d.v?null:d.v;render();},
 rkset:d=>{const k=rkList(G).find(x=>x.id===d.v);if(!k)return;if(d.k){const f=G.F[d.k];if(!f||rkLoad(G,f.id)>=rkLic(f)&&k.mentor!==f.id)return;k.mentor=f.id;toast(`${f.name}เป็นครูพี่เลี้ยงของ${rkName(k)}แล้ว`);}else k.mentor=null;UI.rkPick=null;save();render();},
 rkrel:d=>{const k=rkList(G).find(x=>x.id===d.v);if(!k)return;rkLeave(G,k,"released");UI.rkPick=null;toast(`${rkName(k)}ออกจากค่ายแล้ว`);save();render();},
 rkexam:d=>{UI.rkLicOpen=1;if(!rkExam(G,d.v,()=>render()))toast(rkExamOk(G,G.F[d.v])||"สอบไม่ได้");}});

if(typeof REGION!=="undefined"&&!REGION.__rk){REGION.__rk=1;const w0=REGION.weekly;REGION.weekly=function(G){w0.call(this,G);try{rkWeekly(G);}catch(e){console.error(e);}};}

