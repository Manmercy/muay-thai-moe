// ================= v1.90 (hidden) ROAD TRIPS — trip cost by camp vehicle + driving scene =================
/* Regional chapter (loaded with region.js only once the chapter opens). The driving scene is wired in round 2:
   ROAD.open(destKey,{onArrive,charge}) shows the trip sheet, charges the cost, plays the drive, then calls onArrive(plan).
   ROAD.demo() opens a free preview (any region × time × vehicle) — also opens from the URL hash #roaddemo.
   The car is the camp's own vehicle slot (CAMP_DECOR.vehicle), drawn with decorVehicle() from pixel.js.
   Rule from Man: the pricier the car, the more economical the trip. */

const ROAD_FUEL_BASE=35; // ฿ per litre at an average week
/* kmL = km per litre (rises with price) · seats = riders who fit (the rest ride the public bus) · fat = fatigue multiplier on the road */
const ROAD_CAR={
 none:{name:"Intercity bus",kmL:0,seats:0,fat:1.25},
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
const ROAD_FUELS={diesel:{n:"Diesel B7",base:32.9,u:"litre"},g95:{n:"Gasohol 95",base:37.3,u:"litre"},g91:{n:"Gasohol 91",base:36.9,u:"litre"},e20:{n:"E20",base:34.6,u:"litre"},lpg:{n:"LPG",base:21.2,u:"litre"},ev:{n:"Electricity (fast charge)",base:7.5,u:"unit",calm:1}};
const ROAD_SIGN=["diesel","g95","g91","e20","lpg","ev"];
const roadFuelOf=k=>(ROAD_CAR[k]&&ROAD_CAR[k].fuel)||"diesel";
const ROAD_BUS_PER_KM=1.1,ROAD_TOLL_PER_KM=.35,ROAD_ROOM=650,ROAD_FOOD=180; // per person per km / per km / per room per night / per person per day

const ROAD_REGION={north:{name:"the North",tag:"North"},isan:{name:"Isan",tag:"Isan"},central:{name:"the Central Plains",tag:"Central"},south:{name:"the South",tag:"South"}};
/* v1.91.16 (Man): the camp is in Chiang Mai, so these are rough road distances from Chiang Mai. final:1 = the regional title ring.
   Real distances are longer overall, so ROAD_KM_K scales the per-km costs and road fatigue to keep a full regional run about as dear as before
   (the north is now the cheap starter region and the south the long haul). Fuel stays honest: litres = km ÷ km/L, with km/L raised to match. */
const ROAD_DEST={
 chiangrai:{name:"Chiang Rai",r:"north",km:190},nan:{name:"Nan",r:"north",km:320},uttaradit:{name:"Uttaradit",r:"north",km:290},lampang:{name:"Lampang",r:"north",km:100},chiangmai:{name:"Chiang Mai",r:"north",km:15,final:1},
 udon:{name:"Udon Thani",r:"isan",km:700},khonkaen:{name:"Khon Kaen",r:"isan",km:680},buriram:{name:"Buriram",r:"isan",km:880},ubon:{name:"Ubon Ratchathani",r:"isan",km:1030},korat:{name:"Nakhon Ratchasima",r:"isan",km:750,final:1},
 lopburi:{name:"Lopburi",r:"central",km:590},suphan:{name:"Suphan Buri",r:"central",km:600},phetchaburi:{name:"Phetchaburi",r:"central",km:800},chanthaburi:{name:"Chanthaburi",r:"central",km:920},ayutthaya:{name:"Ayutthaya",r:"central",km:620,final:1},
 chumphon:{name:"Chumphon",r:"south",km:1150},surat:{name:"Surat Thani",r:"south",km:1330},nakhonsi:{name:"Nakhon Si Thammarat",r:"south",km:1450},songkhla:{name:"Songkhla",r:"south",km:1650},phuket:{name:"Phuket",r:"south",km:1550,final:1}};
const ROAD_KM_K=.65;
const roadNights=km=>km<600?0:km<1200?1:2;

// ---------- fuel: changes every week, cheap and dear weeks come in turns, holidays push it up ----------
function roadFuelK(G,wk){const w=wk!=null?wk:(G?gameWeek(G):1),s=((G&&G.seed)||1)%997,r=mulberry32(s*131+w*7919)();
  let p=1+.14*Math.sin(w*1.1+s)+.06*Math.sin(w*.37+s*2)+(r-.5)*.08;const wy=((w-1)%52)+1;if((wy>=14&&wy<=16)||wy>=51||wy<=1)p+=.1;return p;}
function roadFuel(G,wk,type){const t=ROAD_FUELS[type||"diesel"]||ROAD_FUELS.diesel,k=roadFuelK(G,wk),m=t.calm?1+(k-1)*.3:k+(type==="lpg"?(k-1)*-.4:0);return Math.round(t.base*m*100)/100;}
const roadFuelBand=(p,type)=>{const b=(ROAD_FUELS[type||"diesel"]||ROAD_FUELS.diesel).base;return p<b*.94?"cheap":p>b*1.07?"high":"mid";};
/* the news ticker guesses next week right about three times in four */
function roadFuelHint(G){const w=G?gameWeek(G):1,now=roadFuelK(G,w),nx=roadFuelK(G,w+1);let up=nx>now;if(mulberry32((((G&&G.seed)||1)%997)*17+w*31)()<.25)up=!up;
  return up?"Energy news: fuel looks set to go up next week ▲":"Energy news: fuel looks set to go down next week ▼";}

function roadSignHTML(G){const w=G?gameWeek(G):1,mine=roadFuelOf(roadCarKey(G)),car=roadCarKey(G);
  return `<div class="pump-sign" role="img" aria-label="This week's fuel prices"><div class="ps-top">⛽ Fuel prices today <small>week ${((w-1)%52)+1}</small></div>${ROAD_SIGN.map(t=>{const p=roadFuel(G,w,t),b=roadFuelBand(p,t),d=p-roadFuel(G,w-1,t);
    return `<div class="ps-row ${car!=="none"&&t===mine?"mine":""}"><span>${esc(ROAD_FUELS[t].n)}</span><b class="ps-led ${b}">${p.toFixed(2)}</b><i class="${d>0.004?"up":d<-0.004?"dn":""}">${d>0.004?"▲":d<-0.004?"▼":"–"}</i></div>`;}).join("")}
    <div class="ps-foot">${car==="none"?"No camp vehicle · taking the bus":`The camp vehicle runs on ${esc(ROAD_FUELS[mine].n)}`} · ${esc(roadFuelHint(G).replace(/^[^:]*:\s*/,""))}</div></div>`;}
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
 north:["The road starts winding up the mountain. Thin mist hangs over the pine tops, cold enough that we close the windows.","Terraced fields step down into the valley, the road signs carrying the Lanna script everyone at camp is used to by now."],
 isan:["Rice fields stretch to the horizon, sugar palms standing far apart. The sky is so wide you can see every whole cloud.","Smoke billows from a roadside grilled-chicken stall, and the smell of sticky rice drifts in through the window."],
 central:["Green rice paddies on both sides, an irrigation canal running beside the road as far as the eye can see.","We pass roadside temples with orange-and-green roofs shining in the sun, souvenir stalls lined up out front."],
 south:["Limestone hills stand in a row, and a jade-green sea peeks out now and then between the rubber trees.","Palm plantations and rubber groves take turns forever. It drizzles for a minute, then the sun comes back out."]};
const ROAD_CAR_GAG={
 none:"The camp has no vehicle yet, so everyone takes the intercity bus. The seats barely recline and the air con is arctic.",
 songthaew:"The wind whips everyone's hair into a mess and the canvas roof flaps the whole way.",yellowthaew:"The wind whips everyone's hair into a mess and the canvas roof flaps the whole way.",rotdaeng:"Wherever the red truck goes, people flag it down thinking it's a taxi.",
 tuktuk:"The tuk-tuk only seats three. Everyone else follows by bus and keeps complaining on LINE.",
 minibus:"The van hums along with the air con on cold. Two people are asleep before we've even left the province.",bluevan:"The van hums along with the air con on cold. Two people are asleep before we've even left the province.",pinkvan:"Wherever the pink van goes, kids by the road wave the whole way.",
 tourbus:"The camp bus has room to stretch out and a karaoke screen up front. Nobody will let go of the mic.",
 limo:"The limousine is so smooth you can't tell it's moving. The car alongside slows down to stare the whole way.",
 goldvan:"The gold van flashes in the sun so much the car behind keeps its distance. People by the road keep snapping photos."};
/* {km} is filled with the distance. Voices follow the heroines' chats: Kati หนู/ค่ะ, Mali มะลิ~, Rin ฉัน/ค่ะ + numbers, Ploy ฉัน/เธอ, Fah ฟ้า/นาย */
const ROAD_TALK={
 kati:{any:["Manager, sleepy? I'll unwrap a candy for you. The driver has to stay awake!","I wrote down which petrol stations have the cleanest toilets. Let's stop at the next one."],
  isan:"Grilled chicken… Manager, can we stop for a second? Just one second, really.",south:"The sea!! Manager, it's the sea! …Sorry. I've never been this way before."},
 mali:{any:["Mali packed sticky rice and fried pork for everyone~ No fighting over it.","Shall we sing~? Mali will put on some luk thung."],
  south:"We're close to Mali's home now~ I can smell the sea. I miss Mom.",north:"So cold~ Can Mali borrow somebody's jacket?"},
 rin:{any:["{km} kilometres. If we hold this speed, we'll arrive seventeen minutes early.","I've summarised the stats for the ring we're heading to. I can read in the car. I don't get carsick. …Probably."],
  north:"There are thirty-two bends on this stretch. I counted. …Nineteen to go."},
 ploy:{any:["At my old camp I always sat alone on trips. A full car like this is… not bad.","You drive smoothly. I can sleep."],
  isan:"Everyone says Korat means heavy punches. …I'd rather see where it comes from with my own eyes."},
 fah:{any:["Hey! Put on Fah's song! You have to sing this one while the car's going fast!","Who ate Fah's snacks!! The bag's nothing but crumbs!"],
  central:"These rice fields look just like Grandma's. …Don't look at me like that, Fah's not homesick!"}};
const ROAD_SHOTGUN={
 kati:"I really get the front seat? …Then I'll read the map! …Manager, you should've turned left back there.",
 mali:"I get to sit up front with you~ Want Mali to feed you a snack? Say aah~",
 rin:"I'm only in front because I don't get carsick. …No other reason. Really, none.",
 ploy:"Quiet like this is nice. …If you get sleepy, say so. I can take the wheel.",
 fah:"The front seat is Fah's! Got a problem?! …Drive carefully, okay. Not that Fah's scared. Just saying."};

const ROAD_STOP=["A stop at a pump halfway. Everyone stretches their legs and Kru Daeng buys canned coffee for the whole car","A stop for khao man gai by the road. The manager falls asleep at the table for five minutes","A stop at a viewpoint for a group photo. Kru Daeng refuses to smile","A stop at the pump toilets, the queue so long the fighters take turns timing it"];
function roadLines(S){const P=S.plan,D=P.D,r=D.r,rng=mulberry32(S.seed),pick=a=>a[Math.floor(rng()*a.length)],L=[];
  L.push({n:"nar",t:`${roadCarName(P.car)} of Sirichai Camp sets off in ${S.time==="night"?"the afternoon":"the small hours"}, heading for ${D.name}, ${D.km} km away.`});
  if(P.car!=="none"&&P.band!=="mid")L.push({n:"nar",t:`${P.ft==="ev"?`Stopped to charge, per unit ${fmt(P.price)}`:`Stopped to fill up with ${(ROAD_FUELS[P.ft]||ROAD_FUELS.diesel).n} per litre ${fmt(P.price)}`} ${P.band==="high"?"— so pricey this week the manager lets out a long sigh":P.band==="cheap"?"— cheaper than last week, everyone cheers":"— a normal price, nobody complains"}`});
  L.push({n:"nar",t:ROAD_CAR_GAG[P.car]||ROAD_CAR_GAG.minibus});
  L.push({n:"nar",t:pick(ROAD_SCENERY[r])});
  const ids=S.riders.filter(id=>ROAD_TALK[id]);
  if(S.front&&ROAD_SHOTGUN[S.front])L.push({n:S.front,t:ROAD_SHOTGUN[S.front]});
  const others=ids.filter(id=>id!==S.front);for(let i=others.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[others[i],others[j]]=[others[j],others[i]];}
  /* v1.91.82 (Man): the talk in the car runs as long as the road — a short hop gets one chat, the far south up to four, with a rest stop on the long hauls */
  const nTalk=D.km<250?1:D.km<700?2:D.km<1200?3:4,hrs=Math.max(1,Math.round(D.km/75));
  L.push({n:"nar",t:`Distance ${D.km} km · about ${hrs} hours`});
  others.slice(0,nTalk).forEach((id,i)=>{const T=ROAD_TALK[id],own=T[r],used=L.map(x=>x.t);let t=(own&&i===0&&rng()<.6?own:pick(T.any));if(used.includes(t.replace("{km}",D.km)))t=pick(T.any);L.push({n:id,t:t.replace("{km}",D.km)});
    if(i===1&&D.km>=700)L.push({n:"nar",t:pick(ROAD_STOP)});if(i===2&&D.km>=1200)L.push({n:"nar",t:pick(ROAD_SCENERY[r])});});
  if(S.wet)L.push({n:"nar",t:"The rain pours so hard the wipers can't keep up. Nobody in the car says a word."});
  L.push({n:"nar",t:S.time==="night"?`The lights of ${D.name} glow up ahead. Only a few more kilometres to the hotel.`:`A "Welcome to ${D.name}" sign slides past on the right. The ring is only a few kilometres away.`,sign:1});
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
    F.text("Welcome to",sx+50,82.5,6,dk("#ffffff"));F.text(S.plan.D.name,sx+50,93,S.plan.D.name.length>9?6:7.5,dk("#ffe9a0"));}}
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
    F.text("Bus",x+30,y+19.5,3.4,dk("#2c5fb3"));for(const wx of [x+9,x+54]){F.disc(wx,y+22,4,ol);F.disc(wx,y+22,2.2,"#9aa0aa");}if(S.time==="night")F.glow(x+74,y+16,18,"rgba(255,240,180,.35)");return;}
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
      const P=S.opts.plan||roadPlan(G,S.dest,S.car);if(S.opts.charge!==false&&!S.opts.paid){if(G.cash<P.total){toast("Not enough money for the trip");return;}G.cash-=P.total;}
      const w=G?gameWeek(G):1,rr=mulberry32((G.seed||1)+w*13)(),D=P.D,wetW=((w-1)%52)+1>=20&&((w-1)%52)+1<=40;
      return this.drive(P,D.km>=1100?"night":D.km>=600?"dusk":"day",wetW&&rr<(D.r==="south"?.5:.3));}},
  sheetHTML(P,S){const band={cheap:["cheap","cheap"],mid:["Normal","mid"],high:["pricey","high"]}[P.band],pos=Math.max(4,Math.min(96,50+(P.price/(ROAD_FUELS[P.ft]||ROAD_FUELS.diesel).base-1)*250)),U=P.unit||"litre";
    const row=(a,b)=>`<div class="kv-row"><span>${a}</span><span>${b}</span></div>`;
    return `<div class="rd-car"><b>${esc(roadCarName(P.car))}</b><small>${P.car==="none"?"The camp has no vehicle yet · everyone buys a bus ticket":`${esc((ROAD_FUELS[P.ft]||ROAD_FUELS.diesel).n)} · ${P.C.kmL} km/${U} · seats ${P.C.seats} fighters in camp ${P.C.fast?" · strong, gets there sooner":""}`}</small></div>
     <div class="rd-fuel ${band[1]}"><span class="rd-pump">⛽</span><div class="rd-gauge"><i style="left:${pos}%"></i></div><b>${fmt(P.price)}/${U} · ${band[0]}</b></div>
     ${G?`<p class="meta center">${roadFuelHint(G)}</p>`:""}
     <div class="px rd-bill">${P.fuel?row(`${P.ft==="ev"?"Electricity":"Fuel"} (round trip ${P.rt.toLocaleString("en-US")} km · ${Math.round(P.litres)} ${U})`,fmt(P.fuel)):""}${P.toll?row("Tolls",fmt(P.toll)):""}
      ${P.bus?row(`Bus tickets ${P.onBus} fighters in camp ${P.car!=="none"?" (not enough seats)":""}`,fmt(P.bus)):""}${P.lodge?row(`Lodging ${P.nights} night(s)`,fmt(P.lodge)):""}${row(`Food ${P.people} fighters in camp`,fmt(P.food))}
      <div class="kv-row rd-total"><span>Total</span><b class="goldt">${fmt(P.total)}</b></div></div>
     <p class="meta center">Road fatigue +${P.fat} each ${P.nights?` · stay ${P.nights} night(s)`:" · day trip"}</p>`;},
  frontHTML(S){const ids=S.riders.filter(id=>ROAD_SHOTGUN[id]);if(!ids.length||(S.car==="none"))return "";
    return `<p class="meta center">Who rides shotgun?</p><div class="mbpick">${ids.map(id=>`<button class="mbf ${S.front===id?"on":""}" data-rd="front" data-v="${id}"><img src="${faceSrc(id,"happy","casual")}" alt=""><small>${esc(G&&G.F[id]?G.F[id].name:id)}</small></button>`).join("")}</div>`;},
  draw(){const S=this.st,el=this.el();if(!S)return;
    if(S.phase==="sheet"){const P=S.opts.plan||roadPlan(G,S.dest,S.car),D=P.D,poor=!S.opts.paid&&S.opts.charge!==false&&G.cash<P.total;
      el.innerHTML=`<div class="mbox px"><h2>🚐 Trip to ${esc(D.name)}</h2><p class="meta center">${ROAD_REGION[D.r].name} · ${D.km} km ${D.final?" · regional title ring":""}</p>
       ${this.sheetHTML(P,S)}${this.frontHTML(S)}
       ${S.opts.paid?`<p class="meta center">${S.opts.sponsor?"NAGA Energy Drink covers travel for camps in a regional title fight":"Travel cost already paid when you planned the trip"}</p><div class="mfoot roadbtns"><button class="btn primary" data-rd="go">Set off ▸</button></div></div>`
        :`<div class="mfoot roadbtns"><button class="btn" data-rd="close">Not now</button><button class="btn primary" data-rd="go" ${poor?"disabled":""}>${poor?"Not enough money":`Set off · ${fmt(P.total)}`}</button></div></div>`}`;return;}
    if(S.phase==="demo"){const cars=["none",...Object.keys(CAMP_DECOR.vehicle.items).filter(k=>k!=="none"&&ROAD_CAR[k])];
      const dk=Object.keys(ROAD_DEST).find(k=>ROAD_DEST[k].r===S.region&&ROAD_DEST[k].final),P=roadPlan(G,dk,S.car);
      const seg=(a,list,cur)=>`<div class="rd-seg">${list.map(([k,n])=>`<button class="btn sm ${k===cur?"primary":""}" data-rd="${a}" data-v="${k}">${n}</button>`).join("")}</div>`;
      el.innerHTML=`<div class="mbox px"><h2>🚐 Driving scene preview</h2><p class="meta center">Free · see the scene and compare each vehicle's trip cost</p>
       ${seg("region",Object.entries(ROAD_REGION).map(([k,R])=>[k,R.tag]),S.region)}
       ${seg("time",[["day","Day"],["dusk","Dusk"],["night","Night"]],S.time)}
       <div class="rd-seg"><button class="btn sm ${S.wet?"primary":""}" data-rd="wet">🌧 Rain</button></div>
       ${seg("car",cars.map(k=>[k,roadCarName(k)]),S.car)}
       <p class="meta center">Sample trip cost to ${esc(ROAD_DEST[dk].name)} (${ROAD_DEST[dk].km} km)</p>${this.sheetHTML(P,S)}${this.frontHTML(S)}
       <div class="mfoot roadbtns"><button class="btn" data-rd="close">Close</button><button class="btn primary" data-rd="go">Set off ▸</button></div></div>`;return;}
    if(S.phase==="drive"){const L=S.lines[S.i],who=L.n!=="nar"&&(G&&G.F[L.n]?G.F[L.n].name:({kati:"Kati",mali:"Mali",rin:"Rin",ploy:"Ploy",fah:"Fah"})[L.n]||L.n);
      el.innerHTML=`<div class="mplay rd-play"><div class="mhud"><b>🚐 ${esc(S.plan.D.name)}</b><span>${ROAD_REGION[S.plan.D.r].name}</span><button class="btn sm" data-rd="skip">Skip ▸▸</button></div>
       <canvas id="rdcv" width="${RW*RS}" height="${RH*RS}"></canvas>
       <div class="rd-say px ${L.n==="nar"?"nar":""}">${who?`<img src="${faceSrc(L.n,"happy","casual")}" alt=""><div><b>${esc(who)}</b><p>${esc(L.t)}</p></div>`:`<p>${esc(L.t)}</p>`}<small>${S.i+1}/${S.lines.length} · tap to continue</small></div></div>`;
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
const RG_TO_RING=["The pi chawa from the ring carries to the hotel door. Everyone grabs their bags and heads for the ring",
  "Two samlors are waiting outside the hotel. A driver shouts, \"The boxing camp? Ring's this way — hop on!\"",
  "Kru Daeng knocks on each door: \"It's time.\" The whole camp files down the hotel stairs to the van.",
  "The ring announcer's voice drifts in on the wind from the speakers. Everyone falls quiet, then heads out together."];
const RG={
 north:{name:"the North",champ:"Baibua",nick:"Thorned Lotus of Lanna",col:"#e86fa0",prov:["chiangrai","nan","uttaradit","lampang"],fin:"chiangmai",tilt:{elbow:2.5,counter:2}},
 isan:{name:"Isan",champ:"Tabtim",nick:"The Ruby of the Isan Plains",col:"#d23246",prov:["udon","khonkaen","buriram","ubon"],fin:"korat",tilt:{kick:2.5,foot:1.5}},
 central:{name:"the Central Plains",champ:"Alicia",nick:"The Muay Thai Princess",col:"#2f62c8",prov:["lopburi","suphan","phetchaburi","chanthaburi"],fin:"ayutthaya",tilt:{punch:2.5,clinch:1.5}},
 south:{name:"the South",champ:"Chaba",nick:"The Typhoon Fist",col:"#1f9a7a",prov:["chumphon","surat","nakhonsi","songkhla"],fin:"phuket",tilt:{speed:2,foot:1.5,punch:1}}};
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
const RG_PSP={chiangrai:["White Temple Elbow","elbow",{dmg:{elbow:.10}}],nan:["Nan Longboat Knee","knee",{dmg:{knee:.10}}],uttaradit:["Broken-Sword Elbow of Phraya Phichai","elbow",{dmg:{elbow:.08},ctr:.02}],lampang:["Iron Horse Push Kick of Lampang","kick",{dmg:{kick:.08},hit:{kick:.02}}],
 udon:["Red Lotus Bloom Kick","kick",{dmg:{kick:.10}}],khonkaen:["Silk-Weaver Knee of Khon Kaen","knee",{dmg:{knee:.08},regen:.06}],buriram:["Phanom Rung Lightning Punch","punch",{dmg:{punch:.10}}],ubon:["Candle Festival Elbow","elbow",{dmg:{elbow:.08},hit:{elbow:.02}}],
 lopburi:["Monkey Fools the Master Punch","punch",{dmg:{punch:.08},evade:.01}],suphan:["Suphan Master-Move Kick","kick",{dmg:{kick:.10}}],phetchaburi:["Khao Wang Knee of Phetchaburi","knee",{dmg:{knee:.10}}],chanthaburi:["Mangosteen Shell Punch","punch",{dmg:{punch:.08},clDef:1}],
 chumphon:["Swooping Gull Kick","kick",{dmg:{kick:.08},evade:.01}],surat:["Don Sak Oyster Shell Elbow","elbow",{dmg:{elbow:.10}}],nakhonsi:["Shadow Puppet Punch","punch",{dmg:{punch:.10}}],songkhla:["Samila Mermaid Kick","kick",{dmg:{kick:.08},regen:.06}]};
const RG_JOIN_LVDROP=5,RG_JOIN_STAT=.9;
const RG_SK_ADJ={north:.62,isan:.55,central:.03,south:.38}/* v1.91.291: was 1.75/.75/.72/.85 */,RG_SK_CUP={north:.015,isan:.03,central:.08,south:.065},RG_CH_SKLV=35; /* her tree grows with each cup (Lv.35→37), so the raw strength gives a little back per cup */ /* v1.91.45: champions now fight with a learned tree — their raw strength comes down by this much so the win rates stay where Man set them */
const RG_TRAIT2={baibua:{name:"Still as the Lotus Pond",desc:"Recovers 10% more between rounds · 4% more accurate below 45% HP",fx:{regen:.1,clutch:.04}},
  tabtim:{name:"Laugh It Off",desc:"Strikes cost 6% less stamina · morale counts 2% more in fights",fx:{staSave:.06,mor:.02}},
  alicia:{name:"On Camera",desc:"Base accuracy +1.5% · punches score 10% more",fx:{prep:.015,pts:{punch:.1}}},
  chaba:{name:"Undertow",desc:"Counters 4% more often · counters hit 12% harder",fx:{ctr:.04,ctrDmg:.12}}};
/* v1.91.247 (Man): a province champion is a cut above the ordinary rival camps — hotter special effects (faster, hit-stop, heat glow)
   and two light skills of her own: a home-ground combo with her signature weapon and a champion's guard (skill rank 1, so the v1.90 difficulty barely moves) */
const RG_PSK={punch:"Home-Ground Punch Combo",kick:"Home-Ground Kick Combo",knee:"Home-Ground Knee Combo",elbow:"Home-Ground Elbow Combo"};
function rgDress(f){const P=f&&f.rg&&RG_PSP[f.rg];if(!P)return f;f.spl=[{w:P[1],def:P[0],npc:1,p:.45}];f.pfx=P[2];f.rgHot=1;
  f.nlsk=[{id:"pv_combo",name:RG_PSK[P[1]]||"Home-Ground Combo",k:"atk",w:P[1],r:1},{id:"pv_guard",name:"Province Champion Guard",k:"def",r:1}];return f;}
/* v1.90 difficulty (18 Nov 2026, Man): every fighter gets a fair-but-hard bout — belts ~38% → 30%, a championship series ~18% → 10% —
   found by sparring her against the opponent at a few strengths (rgFit). The ladder below is the CEILING: past it the opponent stops
   growing, so a fighter beyond the stat ceiling of 20 (limit break) starts winning more. Ceiling values: */
/* (old note) difficulty ladder: opponent strength in stat points + ring craft.
   Tuned (18 Nov 2026, 200 bouts each) so a fully built Ploy (stats 20, Lv.23, full skills) wins belt 1 ~39% → belt 16 ~27% and a championship series 20% (cup 1) → 10% (cup 4).
   A casual build (stats 20, Lv.18) wins ~5% / ~0% — the limit break is meant to be the way past it. */
/* v1.90.17 (Man): no extra comeback odds on belts; a lost championship series keeps the small v1.90.14 nudge (+.03 a bout, twice) */
const RG_RETRY={bout:.03,sMax:2};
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
const RG_OPP={chiangrai:"Kaewkan Sor Mae Sai",nan:"Namphueng Luk Muang Nan",uttaradit:"Thongdee Sit Dap Hak",lampang:"Ma Lek Luk Rot Ma",
 udon:"Buadaeng Nong Han",khonkaen:"Maikaew Luk Chonnabot",buriram:"Saifah Phanom Rung",ubon:"Thianthong Rim Khong",
 lopburi:"Jo Thong Sor Phra Prang",suphan:"Maemai Bang Pla Ma",phetchaburi:"Mokaeng Muang Phet",chanthaburi:"Mangkhut Luk Chan",
 chumphon:"Nangnuan Paknam",surat:"Nangrom Don Sak",nakhonsi:"Talung Sor Muang Khon",songkhla:"Samila Luk Songkhla"};
/* v1.91.9: province champions lean to their region's style (Tha Sao elbows and speed · Korat heavy hands · Lopburi craft · Chaiya stance) — a lean, not a rule */
const RG_BSTY={north:{inside:3,footwork:3,counter:1,power:1,pressure:1},isan:{power:4,footwork:2,inside:1,pressure:1,counter:1},
 central:{counter:3,footwork:2,inside:2,power:1,pressure:1},south:{pressure:3,footwork:3,counter:1,power:1,inside:1}};
function rgBeltSty(r,id){const W=RG_BSTY[r],K=Object.keys(W),tot=K.reduce((a,k)=>a+W[k],0);let x=((stableHash(id+"|sty")>>>0)%1000)/1000*tot;for(const k of K){x-=W[k];if(x<0)return k;}return K[0];}
const RG_TRIP_GAP=2; /* v1.91.38 (Man): one trip every 2 weeks (was every week since v1.90.17) */
const RG_LAST_WK=50; /* trips run until week 50; the last two weeks of the year are the holidays */
const RG_CUP_PRIZE=50000;
const RG_TITLE={north:"Northern title series",isan:"Isan title series",central:"Central title series",south:"Southern title series"};
/* v1.90 round 3: each champion's series — perk, letters, lines before/after each bout, the cup ceremony and the private cup night.
   Draft dialogue (dialects to be checked: คำเมือง by Man, อีสาน/ใต้ by native speakers) — the full regional scripts come in rounds 6–9. */
const RG_CH={
 north:{ring:"north",venue:"Lanna Temple Ring, Chiang Mai",pair:"kati",nightBg:"doisuthep",
  perk:{name:"Lotus with Hidden Thorns",desc:"Counters 5% more often · elbows 12% harder",fx:{ctr:.05,dmg:{elbow:.12}}},
  letter:"Dear Manager of Sirichai Camp,\n\nThis is Baibua. I heard your camp has won all four belts of the North. Congratulations.\n\nThe Lanna Temple Ring in Chiang Mai is waiting. The title series is three bouts; whoever wins two first takes the cup. I'd like you to choose one fighter to face me through all three bouts.\n\nPick at Fights › Four Regions Cup\n\nBaibua · Bua Tha Sao Camp",
  again:"Manager,\n\nI'm still waiting in Chiang Mai. Whenever Sirichai Camp is ready, send a fighter again. The same one or a new one, either is fine.\n\nI'll keep training while I wait.\n\nBaibua",
  wait:"It's all right. I can wait. Take care of your fighter first. — Baibua",
 pre:[n=>`${n}… It's an honour to fight you. I won't hold back. Tha Sao elbows never hold back for anyone.`,n=>`I'll counter harder this time. Watch out for the back elbow.`,n=>`Last bout… "Faster than the wind, Tha Sao" — I'll fight up to those words. I carry the whole Bua Tha Sao camp on my back; I can't lose.`],
  sty:["inside","counter","footwork"], /* v1.91.9 (Man): each bout has its own style, hinted in the line before it */
  reply:"Bring it. I came ready.",pairLine:"Tha Sao, same as you… but today I want to be the one who wins.",
 win:["Thank you for fighting me. I'll be waiting for the next bout.","It's not over. I know what I have to fix now.","…"],
 lose:["You're really good. I got careless. See you next bout.","You read my elbows completely… I won't give in easily in the last bout.","…"],
  lost:(G,J)=>[{n:"baibua",f:"happy",l:"fight",t:"The cup stays in Chiang Mai… but I really enjoyed fighting Sirichai Camp."},{n:"baibua",f:"flustered",l:"fight",t:"Whenever you're ready, write and tell me. I'll be waiting."},{n:"nar",t:"Baibua wais everyone before she leaves the ring, then turns back to look at the Manager once more."}],
  cup:(G,J)=>{const me=G.F[G.region.champ.north.fid],top=rgTopGirl(G);return [
   {n:"nar",t:`The bell for the last round rings. The referee raises the arm of ${me.name} — the Northern title series ends ${J.w}-${J.l}`},
   {n:"npc",who:"MC",img:"gala_mc_hype",t:`Ladies and gentlemen! The Northern Regional Cup of the Four Regions Cup goes to… ${me.name} of Sirichai Gym!`},
   {n:"nar",t:"Khun Krerk hands over a golden cup in the middle of the ring. Hundreds of Yi Peng lanterns rise into the sky at once."},
   {n:"baibua",f:"happy",l:"fight",t:"Congratulations… Manager, tonight there's a place I'd like to take you… if you don't mind."},
   {n:"baibua",f:"flustered",l:"fight",t:"There's something I want to tell you… Um, never mind. Later is fine."},
   ...(top?[{n:top.id,f:"pout",l:"fight",t:rgJeal(top.id,"Baibua")}]:[]),
   {n:"coach",t:"The camp's first regional cup… Grandpa Chai must be smiling."}];},
  night:(G,T)=>[
   {n:"nar",t:"At five in the morning Baibua is waiting outside the hotel on an old motorbike. You ride up Doi Suthep while the sky is still dark."},
   {n:"baibua",f:"happy",l:"casual",t:"This is my place. When Dad could still teach, he brought me to watch the mist every New Year."},
   {n:"nar",t:"A cold wind rises from the valley. Baibua unfolds a small teen-chok cloth and shares half of it over the Manager's shoulders."},
   {n:"baibua",f:"sad",l:"casual",t:"Dad hurt his knee and stopped teaching two years ago. Lately the Jin Long resort next door keeps sending people to buy our whole plot of land: the camp and Mum's spa too."},
   {n:"baibua",f:"sad",l:"casual",t:"Since we won't sell, they hire thugs to cause trouble outside the massage shop every week… I don't dare tell Dad. I'm afraid he'd get up and fight them with his knee still hurt."},
   {n:"nar",t:"Baibua falls silent. Down in the valley, the lights of Chiang Mai go out one by one.",choice:[
     {t:"\"Boxing camps can stand together. Ours is here to help.\"",fx:G2=>{rgMeet(G2,"baibua",3);},then:[{n:"baibua",f:"happy",l:"casual",t:"…That's Sirichai Camp. Everyone helps each other. I'm a little jealous."}]},
     {t:"\"You don't have to carry it alone\"",fx:G2=>{rgMeet(G2,"baibua",4);},then:[{n:"baibua",f:"flustered",l:"casual",t:"…When you say that, I don't know where to put my face."}]}]},
   {n:"nar",t:"The sun rises above the sea of mist. Baibua murmurs something very softly."},
   {n:"baibua",f:"flustered",l:"casual",t:G.player.gender==="f"?"…Phi":"…Ai."},
   {n:"baibua",f:"flustered",l:"casual",t:"Eh! No, I didn't say anything! Let's go down, everyone will wake up and look for us."},
   {n:"nar",t:"On the way down the mountain, Baibua rides almost twice as slowly as on the way up."}]},
 isan:{ring:"northeast",venue:"Phimai Stone Castle Ring, Nakhon Ratchasima",pair:"ploy",nightBg:"mekong",
  perk:{name:"Range-Keeping Kicks",desc:"Kicks 4% more accurate · dodges 1% better",fx:{hit:{kick:.04},evade:.01}},
  letter:"To the Manager of Sirichai Camp\n\nAwesome! All four Isan belts, done! Tabtim's been watching since the first province.\n\nCome fight for the cup at the Phimai Stone Castle Ring in Korat. Three bouts, whoever wins two first takes the cup. Send one fighter to finish all of it, okay? No swapping.\n\nPick at Fights › Four Regions Cup\n\nTabtim · Mat Nak Phimai Camp (but I kick, haha)",
  again:"Manager!\n\nThe cup's still in Korat, okay? Tabtim isn't going anywhere. When you're ready, send a fighter again, old or new, either's fine.\n\nDon't be shy. Come on!\n\nTabtim",
  wait:"No worries, okay? Tabtim can wait. Whoever's hurt, rest first. — Tabtim",
 pre:[n=>`${n}! Come on! Tabtim's been waiting ages. Nobody's ever seen a Korat kicker before, haha!`,n=>`Tabtim's for real this time. Watch out for the leaping kick, okay?`,n=>`Last bout… Dad has never once come to watch me fight. Today I'll throw the old Korat swinging kick, hips turning exactly like Dad's buffalo punch, so he can see my kicks come from our family's heavy hands too.`],
  sty:["footwork","footwork","power"],
  reply:"I'm not giving in either.",pairLine:"Whether a Korat punch is still the real thing after years away from home — see for yourself.",
 win:["Haha, awesome! But Tabtim takes the first one!","Just one more, okay? Tabtim's keeping the cup in Korat.","…"],
 lose:["Ow, that hurt a lot! You're really good. Tabtim'll get it back next time.","Haha… not funny any more. See you in the last bout.","…"],
  lost:(G,J)=>[{n:"tabtim",f:"happy",l:"fight",t:"Haha, the cup's still in Korat! But Sirichai Camp is fierce. Tabtim hurts all over."},{n:"tabtim",f:"flustered",l:"fight",t:"Come back, okay! I'll be waiting. I'll definitely miss you, just so you know. Haha!"},{n:"nar",t:"Tabtim waves so loudly the MC has to move the mic away."}],
  cup:(G,J)=>{const me=G.F[G.region.champ.isan.fid],top=rgTopGirl(G);return [
   {n:"nar",t:`The bell for the last round rings. The referee raises the arm of ${me.name} — the Isan title series ends ${J.w}-${J.l}`},
   {n:"npc",who:"MC",img:"gala_mc_hype",t:`Ladies and gentlemen! The Isan Regional Cup goes to… ${me.name} of Sirichai Gym!`},
   {n:"nar",t:"Tabtim runs over and hugs the Manager in the middle of the ring in front of everyone, so tight that Khun Krerk has to stand there holding the cup."},
   {n:"tabtim",f:"happy",l:"fight",t:"A loss is a loss! But I'm taking a hug back, okay? Haha… just a bit longer."},
   {n:"nar",t:"At the back, a dark-skinned middle-aged man stands still behind the crowd, nods once to Tabtim, then walks out."},
   {n:"tabtim",f:"flustered",l:"fight",t:"…Dad? Dad came to watch…"},
   ...(top?[{n:top.id,f:"pout",l:"fight",t:rgJeal(top.id,"Tabtim")}]:[])]},
  night:(G,T)=>[
   {n:"nar",t:"That night the rocket festival along the Mun River is still going. Tabtim leads the manager away from the crowds down to the landing."},
   {n:"tabtim",f:"happy",l:"casual",t:"Tabtim's sat here since she was tiny, watching the rockets go up, thinking one day she'd kick that high."},
   {n:"nar",t:"The last rocket shoots into the sky. For the first time since you met, Tabtim goes quiet."},
   {n:"tabtim",f:"sad",l:"casual",t:"Tabtim pays for her three little siblings' school, you know… But Dad never accepted that kicking can be Korat boxing."},
   {n:"tabtim",f:"sad",l:"casual",t:"Dad came to watch today… Tabtim lost in front of him, but it's the first time he ever nodded.",choice:[
     {t:"\"Your father saw it. Your kicks are real Korat boxing\"",fx:G2=>{rgMeet(G2,"tabtim",4);},then:[{n:"tabtim",f:"flustered",l:"casual",t:"…Don't say nice things like that. Tabtim's gonna cry, okay?"}]},
     {t:"\"You already kick higher than the rockets\"",fx:G2=>{rgMeet(G2,"tabtim",3);},then:[{n:"tabtim",f:"happy",l:"casual",t:"Haha, silly! …But thanks, okay."}]}]},
   {n:"nar",t:"Tabtim leans her head on the Manager's shoulder in silence until the rocket smoke fades from the sky."},
   {n:"tabtim",f:"flustered",l:"casual",t:"…Don't tell anyone Tabtim can be quiet, okay? It'd ruin my name."}]},
 central:{ring:"central",venue:"Riverside Ring, Ayutthaya",pair:"rin",nightBg:"boat",
  perk:{name:"Princess Punch",desc:"Punches 12% harder · stronger clinch defence",fx:{dmg:{punch:.12},clDef:1}},
  letter:"Dear Manager of Sirichai Camp,\n\nAll four central belts, congratulations. I watched every fight live. …Not on purpose. It was in my feed.\n\nThe title series is at the Riverside Ring in Ayutthaya, best of three. Send one fighter for the whole series, please. I don't like switching co-stars mid-story.\n\nPick at Fights › Four Regions Cup\n\nAlicia · Hanuman Lopburi Camp",
  again:"Manager,\n\nThe cup's still with me. But our fight clips are still climbing. People want a rematch.\n\nSend a fighter whenever you're ready. I can wait. …Not because of you.\n\nAlicia",
  wait:"It's fine. A fighter's health matters more than content. — Alicia",
 pre:[n=>`${n}, right? Nice to meet you. The cameras are on, so fight like everyone's watching.`,n=>`No show this time. I'll let you come in first, then answer with the punch I drilled just for you.`,n=>`The decider… I'll come right in and fight you up close. And for the record, I'm not famous for my face.`],
  sty:["footwork","counter","inside"],
  reply:"I'm here to fight, not to be on camera.",pairLine:"I've read all your punch stats. Every percentage.",
 win:["Thank you. This clip's views will explode… but don't give up next time.","One more and the cup stays in Lopburi.","…"],
 lose:["…Okay, I admit it. You're good. But don't get the wrong idea, I'm not done.","I won't delete this clip. I'll keep it to see where I slipped. See you in the last bout.","…"],
  lost:(G,J)=>[{n:"alicia",f:"happy",l:"fight",t:"The cup is still mine. Thanks for making tonight the best content of the year."},{n:"alicia",f:"flustered",l:"fight",t:"…No, wait. It's not about content. I really want to fight your camp again."},{n:"nar",t:"Alicia switches off her camera before she leaves the ring. The first time all night."}],
  cup:(G,J)=>{const me=G.F[G.region.champ.central.fid],top=rgTopGirl(G);return [
   {n:"nar",t:`The bell for the last round rings. The referee raises the arm of ${me.name} — the Central title series ends ${J.w}-${J.l}`},
   {n:"npc",who:"MC",img:"gala_mc_hype",t:`Ladies and gentlemen! The Central Regional Cup goes to… ${me.name} of Sirichai Gym!`},
   {n:"nar",t:"Camera flashes swarm in. Khun Krerk smiles for the cameras as he hands over the cup. Alicia pushes past the photographers and stops right in front of the Manager."},
   {n:"alicia",f:"happy",l:"fight",t:"Congratulations… And also, I haven't signed with anyone yet."},
   {n:"alicia",f:"flustered",l:"fight",t:"…Understand? You don't have to answer now."},
   ...(top?[{n:top.id,f:"pout",l:"fight",t:rgJeal(top.id,"Alicia")}]:[])]},
  night:(G,T)=>[
   {n:"nar",t:"That evening Alicia has rented a small boat. No crew, no photographers."},
   {n:"alicia",f:"happy",l:"casual",t:"One loop around the island. Nobody filming, nobody streaming. …I booked it after the first bout, in case I lost and needed somewhere to cry."},
   {n:"nar",t:"The boat passes Wat Chaiwatthanaram, lit in gold. Alicia takes out her phone and deletes the live app right in front of the Manager."},
   {n:"alicia",f:"sad",l:"casual",t:"Tonight isn't content. …Everyone thinks I'm famous for my looks. The sponsors think so too. Naga League sent me their contract first."},
   {n:"alicia",f:"sad",l:"casual",t:"I almost signed, you know. If I hadn't met a camp that could beat me without a single camera.",choice:[
     {t:"\"You won with your fists, not your face\"",fx:G2=>{rgMeet(G2,"alicia",3);},then:[{n:"alicia",f:"happy",l:"casual",t:"…Can you say that again? I wasn't recording."}]},
     {t:"\"No cameras tonight. Then just be Alicia\"",fx:G2=>{rgMeet(G2,"alicia",4);},then:[{n:"alicia",f:"flustered",l:"casual",t:"…That's exactly what scares me most. But okay. For tonight."}]}]},
   {n:"nar",t:"Fireflies circle the bow. Alicia doesn't say another word until the boat docks."},
   {n:"alicia",f:"flustered",l:"casual",t:"Don't get the wrong idea. I'm reinstalling the app tomorrow morning. …Maybe late morning."}]},
 south:{ring:"south",venue:"Old Town Ring, Phuket",pair:"mali",nightBg:"andaman",
  perk:{name:"Storm Over the Waves",desc:"Dodges 2% better · recovers stamina between rounds 12% faster",fx:{evade:.02,regen:.12}},
  letter:"To the Manager of Sirichai Camp\n\nAll four southern belts. Done.\n\nCome to Phuket. Three bouts, win two, take the cup. Send one fighter.\n\nPick at Fights › Four Regions Cup\n\nChaba\n\nP.S. Tell Mali that… nothing.",
  again:"Manager\n\nThe cup is still in Phuket.\n\nCome when you're ready.\n\nChaba",
  wait:"I can wait. — Chaba",
 pre:[n=>`…${n}. You come first.`,n=>`No dodging this time.`,n=>`Last bout. I'll show you "Chaiya's fine stance". Nobody backs down.`],
  sty:["counter","pressure","footwork"],
  reply:"…Not backing down either.",pairLine:"Big sis Chaba… This time Mali won't cry.",
 win:["…Tasty.","One more.","…"],
 lose:["…Good.","…Last one.","…"],
  lost:(G,J)=>[{n:"chaba",f:"happy",l:"fight",t:"…Cup stays here."},{n:"chaba",f:"flustered",l:"fight",t:"Come again. …I want you to."},{n:"nar",t:"That's all Chaba says before she walks out of the ring. Everyone at camp looks at each other."}],
  cup:(G,J)=>{const me=G.F[G.region.champ.south.fid],top=rgTopGirl(G);return [
   {n:"nar",t:`The bell for the last round rings. The referee raises the arm of ${me.name} — the Southern title series ends ${J.w}-${J.l}`},
   {n:"npc",who:"MC",img:"gala_mc_hype",t:`Ladies and gentlemen! The Southern Regional Cup goes to… ${me.name} of Sirichai Gym!`},
   {n:"nar",t:"Beside the ring, a young man in a wheelchair claps slowly. Chaba goes to him first, then comes back to the Manager."},
   {n:"nar",t:"Chaba grips the Manager's hand hard, says nothing, and just walks off without letting go, so you have to follow three steps."},
   {n:"chaba",f:"flustered",l:"fight",t:"…My brother. Wants to meet you."},
   ...(top?[{n:top.id,f:"pout",l:"fight",t:rgJeal(top.id,"Chaba")}]:[])]},
  night:(G,T)=>[
   {n:"nar",t:"That night Chaba takes the Manager on her sidecar motorbike to a beach with no tourists. The moon is just full."},
   {n:"chaba",f:"happy",l:"casual",t:"…Here. When I was small, my brother brought me to run in the sand."},
   {n:"chaba",f:"sad",l:"casual",t:"The boat capsized. My brother's leg was hurt, he couldn't fight any more. So I fight instead. Then Naga used his story in an ad. Never asked once."},
   {n:"nar",t:"Chaba throws a seashell far out to sea. A wave washes it back to both their feet.",choice:[
     {t:"\"Your brother must be really proud of you\"",fx:G2=>{rgMeet(G2,"chaba",3);},then:[{n:"chaba",f:"happy",l:"casual",t:"…That's what he says too."}]},
     {t:"Sit down beside her, quietly",fx:G2=>{rgMeet(G2,"chaba",4);},then:[{n:"nar",t:"Chaba sits down too. Their shoulders touch a little. Neither moves away."}]}]},
   {n:"chaba",f:"flustered",l:"casual",t:"…Can you stay one more day? …Yeah?"},
   {n:"nar",t:"Chaba turns to face the sea the moment she finishes, but her ears are red enough to see in the moonlight."}]}};
/* the camp girl closest to you (bond 40+) — she reacts when a champion gets near */
function rgTopGirl(G){const TP=G.region&&G.region.trip&&G.region.trip.party,L=CANON_IDS.map(id=>G.F[id]).filter(f=>f&&f.camp==="player"&&(f.bond||0)>=40&&(!TP||TP.includes(f.id))).sort((a,b)=>(b.bond||0)-(a.bond||0));return L[0]||null;}
function rgJeal(id,champ){const L={kati:`Coach… ${champ} was standing a little close, wasn't she? I'm only noticing.`,mali:`Mali wants the manager standing close too~ …Just kidding. (Not kidding.)`,
  rin:`The distance between the Manager and ${champ} just now was below the average for the whole night. Just data.`,ploy:`What's with the smiling… Nothing. I didn't say anything.`,fah:`Hey, ${champ}! The manager belongs to Sirichai Camp! …I mean, he's the camp's manager!`};return L[id]||"…";}
function rgMeet(G,cid,v){const R=G.region,m=R.meet;m[cid]=(m[cid]||0)+v;if(v>0&&R.joined&&R.joined[cid]&&G.F[cid])add(G,cid,"bond",v);rgTouch(G,cid);(R.meetPk=R.meetPk||{})[cid]=Math.max(R.meetPk[cid]||0,m[cid]);}
/* v1.90: any real contact with a champion (a trip to her region, a bout, a visit, a duel, a night out) resets her "haven't seen you" clock */
function rgTouch(G,cid){const R=G.region;if(!R)return;(R.meetT=R.meetT||{})[cid]=gameWeek(G);if(R.miss)delete R.miss[cid];}
/* three weeks apart: she writes · four or more: the bond fades a little each week (outside-camp rate), never below the level she reached */
const RG_MISS={
 north:"Dear Manager,\n\nIt's getting cold in Chiang Mai, with mist every morning… I don't have any news, really. I just miss Sirichai Camp a little.\n\nWe live in the same city, after all. Drop by my camp when you're free.\n— Baibua",
 isan:"Manager!\n\nWhere did you disappear to? Tabtim watches your camp's lives every day, but you're never on camera.\n\nMiss you! (Miss the camp, I mean, not you, haha)\n— Tabtim",
 central:"Hi,\n\nYour camp's clip views dropped a little. I checked for you. Not on purpose, it just came up.\n\nIf anything's going on… you could tell me sometimes.\n— Alicia",
 south:"…The waves are rough lately.\n\nNothing else.\n\n— Chaba"};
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
  baibua:[{img:"baibua_special",w:"elbow",def:"Blooming Lotus Back Elbow",when:(e,hp)=>(e.ev==="hit"||e.ev==="counter")&&e.w==="elbow"&&(e.crit||e.ev==="counter"||hp<45),npc:1,p:.7}],
  tabtim:[{img:"tabtim_special",w:"kick",def:"Ruby Leaping Kick",when:(e,hp)=>e.ev==="hit"&&e.w==="kick"&&(e.crit||hp<45),npc:1,p:.7}],
  alicia:[{img:"alicia_special",w:"punch",def:"Princess Uppercut",when:(e,hp)=>(e.ev==="hit"||e.ev==="counter")&&e.w==="punch"&&(e.crit||hp<45),npc:1,p:.7}],
  chaba:[{img:"chaba_special",w:"punch",def:"Storm Fist That Calms the Waves",when:(e,hp)=>e.ev==="hit"&&e.w==="punch"&&(e.crit||hp<50),npc:1,p:.6}]});
/* v1.91.43 (Man): every champion has her own hot-form title once she fights for Sirichai */
if(typeof HOT_TITLES!=="undefined")Object.assign(HOT_TITLES,{
  baibua:{name:"Lotus in the Storm",desc:"counters more often, slightly better evasion",ctr:.06,ev:.012},
  tabtim:{name:"Isan Fire Ruby",desc:"heavier strikes, more starting HP",dmg:.07,hp:8},
  alicia:{name:"Princess on the Throne",desc:"more accurate, slightly heavier strikes",prep:.02,dmg:.05},
  chaba:{name:"The Storm Never Stops",desc:"better evasion, counters slightly more often",ev:.025,ctr:.03}});


/* ---------- round 4: the champion visits the camp between bout 1 and bout 2 — a minigame duel, best of 3 ---------- */
const DUEL_CFG={
 north:{game:"bag",dk:"hard",bars:5,partner:"kati",label:"Kicking the bag to the drum (hard)",target:[.74,.78,.82],unit:"Accuracy"},
 isan:{game:"somtam",dk:"normal",bars:5,partner:"ploy",label:"Pounding som tam",target:[.76,.8,.84],unit:"Accuracy"},
 central:{game:"live",partner:"rin",label:"30-second live sale",target:[9.7,11.75,13.8],unit:"Sales"},
 south:{game:"run",partner:"mali",label:"100 m sprint",pace:[6.5,6.9,7.3],unit:"Time"}};
const DUEL_TALK={
 north:{intro:"Play the drum for me… I can kick to every single beat.",rw:"Amazing… you picked a really good fighter, Manager.",rl:"Sorry, I got a little too serious.",
  win:"I lost… but that was the most fun I've had since I started fighting.",lose:"I win… Come back for a rematch, I'll be waiting."},
 isan:{intro:"A som tam contest against an Isan girl? Awesome! Tabtim won't lose at this one, okay?",rw:"Hey! How is your som tam tastier than Tabtim's!",rl:"Haha, som tam is Tabtim's home turf, okay?",
  win:"Ha ha ha, Tabtim lost to Sirichai Camp at som tam! Don't tell my mom… Can I get a consolation prize?",lose:"Tabtim wins! Tonight Tabtim makes som tam for the whole camp."},
 central:{intro:"Live-stream battle? Thirty seconds each, whoever sells more wins. …I won't go easy on you.",rw:"…How did I lose on sales to a small camp?",rl:"That's what a professional looks like.",
  win:"Okay, I admit it. Your camp really knows its audience. …Don't get the wrong idea, that wasn't praise.",lose:"I won, but your live was more fun to watch than I expected."},
 south:{intro:"…Running. Hundred metres.",rw:"…Fast.",rl:"…",
  win:"…Lost. …Tasty.",lose:"…Not enough yet, Mali."}};
const RG_VISIT={
 north:G=>[{n:"nar",t:"Baibua arrives early with a basket of khao tom mat for the whole camp."},{n:"baibua",f:"happy",l:"casual",t:"I came to see what the camp that beat me in bout 1 is like… Everyone here helps each other."},
  ...(G.F.kati&&G.F.kati.camp==="player"?[{n:"kati",f:"happy",l:"train",with:"baibua",t:"Tha Sao, same as me. Want to train together?"},{n:"nar",t:"All morning Kati and Baibua drill elbows together, one countering, one slipping, until Kru Daeng has to shout for a break."}]:[]),
  {n:"nar",t:"At noon Baibua sits and watches the whole camp carry the rice pot, wash gloves and hang hand wraps out to dry, and goes quiet for a long time."},
  {n:"baibua",f:"sad",l:"casual",t:"…At my camp, I do all of this by myself, jao."},{n:"baibua",f:"flustered",l:"casual",t:DUEL_TALK.north.intro}],
 isan:G=>[{n:"nar",t:"You hear the motorbike from the end of the lane. Tabtim waves before she's even stopped."},{n:"tabtim",f:"happy",l:"casual",t:"Visiting, okay! This is the camp that kicked Tabtim dizzy in bout 1, haha"},
  ...(G.F.ploy&&G.F.ploy.camp==="player"?[{n:"ploy",f:"pout",l:"casual",with:"tabtim",t:"Why so early… I'm not telling you to leave."},
   {n:"nar",t:"Tabtim challenges Ploy to a hundred punches each on the bag, loses by seventeen and laughs so loud the whole camp hears."}]:[]),
  {n:"nar",t:"Over lunch Tabtim tells joke after joke, until one thing slips out before she can stop it."},
  {n:"tabtim",f:"sad",l:"casual",t:"…Nobody from home has ever come to watch Tabtim fight. Not once, haha… Hey, why's everyone gone quiet?"},{n:"tabtim",f:"happy",l:"casual",t:DUEL_TALK.isan.intro}],
 central:G=>[{n:"nar",t:"A white van stops outside the camp. Alicia steps out alone in sunglasses and a cap."},{n:"alicia",f:"happy",l:"casual",t:"The sponsor's team has followed me with cameras all week. Let me hide here for a day. …Not to see anyone in particular."},
  ...(G.F.rin&&G.F.rin.camp==="player"?[{n:"rin",f:"happy",l:"casual",with:"alicia",t:"Views on the bout 1 clip are up 340%. I have a graph."}]:[]),
  {n:"nar",t:"Alicia says she came to film \"A Day in a Small Camp\" but never turns the camera on once all day. She just sits folding hand wraps with everyone until evening."},
  {n:"alicia",f:"sad",l:"casual",t:"…Nobody here asks me to smile. It's strange."},{n:"alicia",f:"flustered",l:"casual",t:DUEL_TALK.central.intro}],
 south:G=>[{n:"nar",t:"Chaba arrives without telling anyone and has fixed half the back fence before anyone notices."},{n:"chaba",f:"happy",l:"casual",t:"…Fence wobbles"},
  ...(G.F.mali&&G.F.mali.camp==="player"?[{n:"mali",f:"happy",l:"casual",with:"chaba",t:"Big sis Chaba! Why didn't you tell Mali you were coming~ Mali would've made snacks"}]:[]),
  {n:"nar",t:(G.pets||[]).length?"At lunch everyone sees Chaba quietly stroking the camp's pet until it falls asleep in her lap. She doesn't move her legs for half an hour.":"At lunch everyone catches Chaba sneaking rice to the sparrows outside the camp, then quickly putting on a blank face when she realises she's been seen."},
  {n:"chaba",f:"flustered",l:"casual",t:"…Don't like it. It just came to me."},{n:"chaba",f:"flustered",l:"casual",t:DUEL_TALK.south.intro}]};
const DUEL={st:null,
  el(){return document.getElementById("minibag");},
  open(r,practice,after){const C=DUEL_CFG[r],F=bagFighters(G).filter(f=>C.game!=="live"||f.canon);if(!F.length){toast("Nobody is fit to duel");after&&after(null);return;}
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
    else if(C.game==="run"){BAG.st={phase:"run",mode:"run",practice:true};RUN.pick({id:S.id,duel:{opp:{id:cid,name:RG[S.r].champ,pace:C.pace[S.round-1]},label:`Round ${S.round}/3`}});RUN.set();}},
  /* one round finished: res.win (sprint) or res.score against the champion's mark */
  done(res,X){const S=this.st;if(!S)return;const C=DUEL_CFG[S.r],tg=this.target();
    const win=res.win!=null?res.win:res.score>=tg;S.log.push({win,score:res.score,tg});if(win)S.w++;else S.l++;
    if(LIVE.st&&LIVE.st.duel){LIVE.st=null;}
    if(C.game!=="run"){BAG.st={phase:"duel",mode:C.game,id:S.id,practice:true};S.phase="round";this.draw();}},
  next(){const S=this.st;if(!S)return;if(RUN.st){RUN.stop();RUN.st=null;}BAG.st={phase:"duel",mode:DUEL_CFG[S.r].game,id:S.id,practice:true};
    if(S.phase==="round"||DUEL_CFG[S.r].game==="run"){if(S.w>=2||S.l>=2){this.finish();return;}S.round++;S.phase="intro";this.draw();return;}this.draw();},
  finish(){const S=this.st,cid=S.cid,won=S.w>=2;S.phase="end";const out=[];
    if(!S.practice){rgMeet(G,cid,won?4:2);const du=won?5:2;G.dust=(G.dust||0)+du;out.push(`<b class="goldt">✦ +${du}</b>`);
      const f=G.F[S.id];if(f){f.morale=Math.min(100,(f.morale||0)+(won?5:2));out.push(`${esc(f.name)} morale +${won?5:2}`);}
      if(won){G.region.duelWon=G.region.duelWon||{};G.region.duelWon[cid]=(G.region.duelWon[cid]||0)+1;}}
    S.out=out;save();this.draw();AU.sfx&&AU.sfx(won?"level":"ui");},
  dots(){const S=this.st;return `<div class="duel-dots">${[0,1,2].map(i=>{const L=S.log[i];return `<i class="dd${L?(L.win?" w":" l"):""}"></i>`;}).join("")}</div>`;},
  fmt(v){const C=DUEL_CFG[this.st.r];return C.game==="live"?Math.floor(v)+" sold":C.game==="run"?v.toFixed(2)+" s":Math.round(v*100)+"%";},
  draw(){const S=this.st,el=this.el();if(!S||!el)return;const C=DUEL_CFG[S.r],T=DUEL_TALK[S.r],champ=RG[S.r].champ,me=G.F[S.id];
    const vs=`<div class="duel-vs"><div><img src="${faceSrc(S.id,"happy")}" alt=""><br><b>${esc(me.name)}</b></div><b class="goldt">${S.w} : ${S.l}</b><div><img src="${faceSrc(S.cid,"happy")}" alt=""><br><b>${esc(champ)}</b></div></div>`;
    if(S.phase==="intro"){const F=bagFighters(G).filter(f=>C.game!=="live"||f.canon),tg=this.target();
      el.innerHTML=`<div class="mbox px"><h2>Duel with ${esc(champ)} · ${esc(C.label)}</h2>${this.dots()}${vs}
       <p class="meta center">Round ${S.round} of 3 · first to 2 rounds wins the duel ${tg!=null?` · ${esc(champ)} scored ${this.fmt(tg)} (${C.unit})`:""}</p>
       ${S.round===1?`<b class="meta">Who duels</b><div class="mbpick">${F.map(x=>`<button class="mbf ${x.id===S.id?"on":""}" data-du="pick" data-v="${x.id}"><img src="${faceSrc(x.id,"happy")}" alt=""><small>${esc(x.name)}</small></button>`).join("")}</div>`:""}
       ${S.practice?`<p class="meta center">Practice duel · no rewards</p>`:""}
       <div class="mfoot roadbtns"><button class="btn" data-mb="close">Give up</button><button class="btn primary" data-du="go">Start round ${S.round} ▸</button></div></div>`;return;}
    if(S.phase==="round"){const L=S.log[S.log.length-1];
      el.innerHTML=`<div class="mbox px"><h2>${L.win?"Round won!":"Round lost"}</h2>${this.dots()}${vs}
       <p class="center">${esc(me.name)} <b>${this.fmt(L.score)}</b> · ${esc(champ)} <b>${this.fmt(L.tg)}</b></p>
       <p class="center"><i>${esc(champ)}: "${esc(L.win?T.rw:T.rl)}"</i></p>
       <div class="mfoot roadbtns"><button class="btn primary" data-du="next">Next ▸</button></div></div>`;return;}
    if(S.phase==="end"){const won=S.w>=2;
      el.innerHTML=`<div class="mbox px"><h2>${won?`Duel won ${S.w}-${S.l}!`:`${esc(champ)} wins ${S.l}-${S.w}`}</h2>${this.dots()}${vs}
       <p class="center"><i>${esc(champ)}: "${esc(won?T.win:T.lose)}"</i></p>${S.out&&S.out.length?`<p class="center"><span class="rwl">${S.out.map(x=>`<span class="rwi">${x}</span>`).join("")}</span></p>`:""}
       <div class="mfoot roadbtns"><button class="btn primary" data-du="end">Back to camp</button></div></div>`;}}};

/* v1.90 round 5: the opening gala (the week after the invitation) and the story beat after the first cup — the green-gold contract */
/* v1.91.56 (Man): a rematch series gets its own lines — the champion remembers the last time, and each bout still hints at her style (bout 1 / bout 2 / the decider) */
const RG_PRE2={
 baibua:[[n=>`Back again, jao… I'm glad you don't give up. I've drilled extra elbows every morning too. Come in close.`,n=>`${n}… I remember every punch from last time, jao. Today I'll wait at elbow range again.`,
 n=>`I watched the last tape with Dad all night, jao. He says wait even closer for the elbow.`,n=>`This khao tom mat is for after the fight, jao… elbows first. Come in close.`],
 [n=>`Bout two, jao… Last time I countered you. This time I'll counter again. Watch the spinning elbow.`,n=>`Last time my counter was half a beat late. Not this time, jao.`,n=>`The harder you come in, the harder I counter, jao.`],
 [n=>`The decider again, jao… I'm not faster by luck. I've run up the mountain every morning since last time.`,n=>`The decider with Sirichai again… I never get tired of it, jao. But my feet will be faster.`,n=>`The Tha Sao wind blows harder than last time, jao. Keep up.`]],
 tabtim:[[n=>`Back again, der! Tabtim's been counting, ha ha. Tabtim's feet are as light as ever. Catch me first.`,n=>`${n}! Tabtim missed you so much… no, no, missed the fight, ha ha. Today Tabtim will run circles round the ring till you're dizzy.`,
 n=>`The village asked when Sirichai was coming back. Tabtim said today, ha ha. Light feet ready, der.`,n=>`My little brother wrote me a fight plan. One word: "Run." Ha ha.`],
 [n=>`Tabtim jumps a hand higher than last time. Mind your head, der.`,n=>`Watch your feet, Tabtim's jumping over your head again.`,n=>`The new Red Ruby jumping kick, trained just for today, der.`],
 [n=>`Last bout again… This time I'm done running. Full-hip Korat swinging kicks, for Dad to see once more.`,n=>`Dad's in the front row again… I'll stand and throw swinging kicks for him like last time.`,n=>`No running this bout. Swinging kicks only, hips turning the way Dad taught his punch.`]],
 alicia:[[n=>`Back again? My stream viewers are starting to know your face… I'll dance around you like last time. Keep up.`,n=>`${n} again… Don't get the wrong idea. I'm not happy to see you, the camera is. Try to keep up with me today.`,
 n=>`My team already titled the clip "The Rematch"… I hope the winner in it is me. Keep up with my feet.`,n=>`I rebuilt my footwork since last time. Don't think it was because of you.`],
 [n=>`Same as before. I wait, you come in, I counter… only this time the counter is faster.`,n=>`The stats say you come in after the second punch. That's where I'll be waiting.`,n=>`I'll wait like before. Come in and you get countered.`],
 [n=>`The decider again. I'll come right in and fight you up close, same as before. No camera will keep up.`,n=>`No show in the decider. I'm coming to you.`,n=>`Turn the cameras off. This bout I fight up close to the end.`]],
 chaba:[[n=>`…Back again. Good. You come in first.`,n=>`…Still waiting right here. ${n}, come in.`,n=>`…Come in. I can wait longer this time.`,n=>`…My brother says fight hard. …Both of us.`],
 [n=>`…No dodging. Same as before. Harder than before.`,n=>`…Forward. Only forward.`,n=>`…No backing off.`],
 [n=>`…Tha Dee Chaiya, once more. Nobody backs off.`,n=>`…Chaiya. Fast feet.`,n=>`…It ends this bout.`]],
 _nc:[[n=>`${n} again? I watched the last fight over and over. I know every beat of it.`,n=>`Back again… good. I want to beat someone who doesn't give up.`,n=>`The whole region talks about Sirichai. I want to win in front of them again.`],
 [n=>`Bout two again. I've changed my plan again.`,n=>`You remember my plan, right? I've changed it.`],
 [n=>`The decider again. Today we find out who trained harder.`,n=>`The last bout again. I don't give the cup away easily.`]]};
/* after a rematch bout: the champion's line when she wins / loses it */
const RG_POST2={baibua:{win:["Once more, jao… I'm glad we met again, but the cup stays with me.","My elbow still knows the way, jao… but you nearly had it."],lose:["…This time Sirichai read me even better, jao.","You get better every time, jao. I need to go train more."]},
 tabtim:{win:["Ha ha, Tabtim again! But that was way more tiring this time, der.","Not yet! Come again, Tabtim loves fighting this camp."],lose:["Ow, that hurt more than last time! Who taught you to kick like that!","Ha ha… not funny any more. Tabtim's getting it back."]},
 alicia:{win:["This clip will beat last time's views… because I won, not because of you.","Not your day yet. But close… that wasn't a compliment."],lose:["…Cameras off. Give me five minutes.","You really have got better… don't you dare post that."]},
 chaba:{win:["…Not yet.","…Come again."],lose:["…Better.","…That hurt. Good."]},
 _nc:{win:["I held on, but it was harder this time."],lose:["You've got a lot better since last time."]}};
/* your fighter, walking out for a rematch */
const RG_REPLY2={kati:"I've watched the tape until I know it by heart. I won't lose twice.",mali:"Last time Mali cried. This time Mali's going to smile.",rin:"I have all the data from last time. This time the numbers are on our side.",ploy:"I can't lose to the same person twice.",fah:"This time Fah gets it back. Watch!"};
/* v1.91.59 (Man): the hotel night changes with the province — a local outing in the menu, and now and then something silly happens first */
const RG_OUT={
 chiangrai:{t:"See Wat Rong Khun lit up at night",l:"Everyone shoots the White Temple until their batteries die. {g} takes forty selfies; one is usable."},
 nan:{t:"See the Whispering Lovers mural by the old wall",l:"{g} copies the Whispering Lovers mural and whispers, \"What shall we eat tomorrow?\" The group laughs until a guard comes over."},
 uttaradit:{t:"Pay respects at the Phraya Phichai Broken Sword monument",l:"Everyone wais together. {g} prays for elbows as strong as the sword, then quickly adds, \"but please not broken.\""},
 lampang:{t:"A horse-cart ride round town",l:"The horse stops to graze three times. The driver says it likes {g}, so {g} hand-feeds it grass for the rest of the ride."},
 udon:{t:"Night market by Nong Prajak",l:"{g} buys ten Isan sausage skewers to share. One makes it back to the hotel."},
 khonkaen:{t:"Eat the famous Khao Suan Kwang grilled chicken",l:"Three grilled chickens gone. {g} swears she only had a drumstick, but the bone pile is all in front of {g}."},
 buriram:{t:"See Phanom Rung lit up at dusk",l:"Everyone goes quiet when the lights come on. {g} whispers, \"If I could fight on a ring right here, just once…\""},
 ubon:{t:"See the candle carvings at Thung Si Mueang",l:"{g} tries to look as tall as the candle tower in photos, lying on the ground until her clothes are filthy."},
 lopburi:{t:"Walk by Phra Prang Sam Yot while the monkeys sleep",l:"The monkeys were not asleep. The whole troop is up, and one wears {g}'s sunglasses on the shrine roof."},
 suphan:{t:"Dinner by the Suphan river",l:"The place plays luk thung all night. {g} knows every song and the next table asks for an encore."},
 phetchaburi:{t:"Buy the famous khanom mo kaeng",l:"Ten boxes bought, all gone before the hotel. {g} insists the ants ate half."},
 chanthaburi:{t:"Walk the night gem market",l:"{g} haggles a tiny gem down until the seller gives up, then can't buy it: her wallet's at the hotel."},
 chumphon:{t:"Coffee on Thung Wua Laen beach",l:"Chumphon coffee is so strong everyone's awake till 3 a.m. {g} counts two hundred stars and starts over."},
 surat:{t:"Eat fresh oysters at the pier",l:"{g} eats her first oyster with a face like she took an elbow, then orders a second plate."},
 nakhonsi:{t:"Watch the shadow puppets by the temple",l:"The puppeteer spots a fight camp in the crowd and has two puppets box mid-story. {g} cheers louder than the whole temple."},
 songkhla:{t:"Walk Samila Beach at night",l:"{g} holds the mermaid statue's hand and swears it smiled at her. Nobody believes her."}};
const RG_ODD={
 north:[{t:"At 2 a.m. the next room won't stop singing northern karaoke. {g} goes to knock and gets pulled in to sing until dawn.",fx:"tired"},
   {t:"A swarm of flying termites pours in after the rain. {g} swats until 1 a.m. and wakes up with strangely stronger arms.",fx:"exp"},
   {t:"The housekeeper recognises {g} from the camp's live stream and brings mango sticky rice for everyone.",fx:"morale"},
   {t:"The hot water runs out at nine. {g} showers in mountain-cold water and screams so loud the owner runs upstairs.",fx:"none"},
   {t:"The fog is so thick {g} knocks on two wrong doors before finding her own room.",fx:"none"},
   {t:"The khao soi shop throws an extra egg in every bowl. The owner's a Muay Thai fan.",fx:"morale"}],
 isan:[{t:"At 1 a.m. a mor lam band starts up next door. {g} sneaks out to dance until the band pulls her on stage.",fx:"tired"},
   {t:"The air-con dies. Everyone drags their mattresses in front of one fan. {g} talks about som tam in her sleep all night.",fx:"tired"},
   {t:"The hotel auntie brings a jar of pla ra bong: \"Eat this and you punch harder.\"",fx:"morale"},
   {t:"A gecko drops from the ceiling into {g}'s sticky rice. {g} kicks the table over in fright, but the rice doesn't spill.",fx:"exp"},
   {t:"There's an ordination party next door and the whole camp gets fed until they can't move.",fx:"morale"},
   {t:"{g} sings karaoke in the lobby and scores a perfect 100. The owner offers a free beer… {g} asks for red soda instead.",fx:"none"}],
 central:[{t:"A monkey climbs into {g}'s window at midnight, steals a bunch of bananas and leaves the peels on her pillow.",fx:"none"},
   {t:"A coconut ice-cream cart circles the hotel all night playing its jingle. {g} buys one every lap.",fx:"tired"},
   {t:"The lane floods after the rain and everyone wades back. {g} calls it water running practice.",fx:"exp"},
   {t:"The hotel owner was a fighter once and tells Rajadamnern stories late into the night.",fx:"exp"},
   {t:"The all-night rice soup place recognises Sirichai and knocks half off the bill.",fx:"morale"},
   {t:"{g} locks the key in the room and has to climb the balcony to get in, the whole camp cheering below.",fx:"none"}],
 south:[{t:"It pours all night and the roof leaks right over {g}'s bed. {g} sleeps under an umbrella till morning.",fx:"tired"},
   {t:"The roti stall outside is open till 2 a.m. {g} orders six banana rotis and calls it athlete food.",fx:"morale"},
   {t:"Ghost crabs run in from the beach. {g} chases them until she drops. The crabs get away.",fx:"exp"},
   {t:"A fisherman sees the camp's sign on the van and brings grilled squid for everyone, free.",fx:"morale"},
   {t:"A town-wide blackout. Everyone tells ghost stories by torchlight on the balcony. {g} refuses to go to the bathroom alone.",fx:"none"},
   {t:"{g} tried ordering in the southern dialect. The vendor answered at such length that {g} ended up with three plates of rice.",fx:"none"}]};
const RG_ODD_FX={tired:["nobody slept much · fatigue +4",G=>{for(const f of roadRiders(G))f.fatigue=Math.min(100,(f.fatigue||0)+4);}],exp:["accidental training · experience +3",G=>{for(const f of roadRiders(G))f.exp=(f.exp||0)+3;}],
  morale:["the whole camp's in a good mood · morale +3",G=>{for(const f of roadRiders(G))f.morale=Math.min(100,(f.morale||0)+3);}],none:[null,()=>{}]};
const RG_CID={north:"baibua",isan:"tabtim",central:"alicia",south:"chaba"};
const RG_CID0={...RG_CID}; /* v1.91.30: the four first champions — fixed, even when a later edition crowns someone new */
const rgIn=(G,id)=>!!(G.F[id]&&G.F[id].camp==="player");
/* v1.91.78 (Man): on a trip, only the girls who actually rode along can be in the scene */
const rgInT=(G,id)=>rgIn(G,id)&&(()=>{const P=G.region&&G.region.trip&&G.region.trip.party;return !P||P.includes(id);})();
const RG_PAIR={uttaradit:"kati",buriram:"ploy",surat:"mali",suphan:"rin"};
const rgIf=(ok,steps)=>ok?steps:[];
function rgWarn5(G,n,now){const me=G.player&&G.player.name||"Manager";return now?[
  {n:"coach",t:`${me}, come here. Naka's underground night is five on five, and we only have this many ready: ${n} fighters in camp`},
  {n:"coach",t:"I called Mr. Krirk. If a camp is short of five, the rules let one fighter go twice in the same night."},
  {n:"coach",t:"But two bouts in one night is heavy. Choose carefully who goes twice."},
  {n:"coach",t:"If there's still time, bring someone in first… five is always better."}]:[
  {n:"coach",t:`${me}, word is this Four Regions tournament ends with a five-on-five night run by Naka.`},
  {n:"coach",t:`Right now the camp only has ${n} fighters. If we mean to get that far, better find more before then.`},
  {n:"coach",t:"An old rival, or a regional champion who's close to the camp — if hearts line up, she might want to move in with us."}];}
function rgGala(G){if(typeof vidWarm==="function")vidWarm("regional_open");const top=rgTopGirl(G),fah=rgIn(G,"fah"),ploy=rgIn(G,"ploy"),R=G.region,meet=(id,v)=>G2=>rgMeet(G2,id,v);return [
 {n:"nar",bg:"gala",t:"The camp's van pulls up in front of a hotel in the middle of Bangkok. A Naga Energy Drink banner three storeys high hangs above, a green-gold naga coiled at the centre, head raised high."},
 {n:"nar",t:"A life-size naga mascot waves at the door. Every time a guest walks past, it throws two punches at the air."},
 {n:"coach",t:"The last time I wore a suit was my nephew's ordination… This collar's strangling me."},
 ...rgIf(fah,[{n:"fah",f:"flustered",l:"casual",t:"You said it was a party! Why is everyone dressed for a wedding? Fah came in a tracksuit!"}]),
 ...rgIf(fah&&rgIn(G,"kati"),[{n:"kati",f:"happy",l:"casual",t:"I told you the invitation said \"smart dress\"… and Fah said \"tracksuits are smart\"."}]),
 {n:"nar",show:[],t:"The ballroom lights dim. A long drum roll starts, and the MC walks out to centre stage."},
 {n:"npc",who:"MC",t:"Welcome, everyone, to the Four Regions Cup, the first in Thailand! Please welcome the chairman of Naga Energy Drink, once the nation's Olympic medal hope… Khun Krerk!"},
 {n:"nar",show:[{id:"npc:krerk"}],t:"A man in a dark green suit embroidered with a golden naga walks on stage, smiling wide, and gently raises a hand to quiet the applause."},
 {n:"npc",who:"Khun Krerk",t:"The Olympics was a long time ago. Today belongs to the young fighters, not to an old man who can't fight anymore."},
 {n:"npc",who:"Khun Krerk",t:"The rules are simple. Each region has four provinces. Collect all four provincial champion belts and you earn the right to challenge the regional champion. Three bouts, win two, take the cup."},
 {n:"npc",who:"Khun Krerk",t:"Camps pay their own way while collecting belts. For the cup bouts, Naga Energy covers everything… Drink Naga, never run out of gas!"},
 {n:"nar",show:[],t:"Laughter fills the room. Four spotlights fall on the stage, and the MC reads out the regional champions one by one."},
 {vid:"regional_open"}, /* v1.91.429 (Man): 10-second anime opening of the four champions, like Kati's first-meeting clip */
 {n:"npc",who:"MC",show:[{id:"baibua",l:"casual"}],t:"The champion of the North, the lotus with hidden thorns of Lanna… Baibua!"},
 {n:"baibua",f:"happy",l:"casual",t:"Hello… I'm Baibua, from Bua Tha Sao Camp in Chiang Mai."},
 {n:"nar",t:"So quiet that the MC has to hold the mic right up close. Baibua smiles sweetly."},
 {n:"baibua",f:"happy",l:"casual",t:"My elbows aren't very strong… it's just that people tend not to get up afterwards."},
 {n:"npc",who:"MC",show:[{id:"tabtim",l:"casual"}],t:"The champion of Isan, the Ruby of the Isan Plains… Tabtim!"},
 {n:"tabtim",f:"happy",l:"casual",t:"Hello, everybody! The air-con is freezing, colder than Korat in winter! Hahaha!"},
 {n:"nar",t:"Tabtim laughs so loud the whole room laughs with her, but all the while she's quietly pacing out the width of the ring."},
 {n:"npc",who:"MC",show:[{id:"alicia",l:"casual"}],t:"The champion of the Central Plains, the Muay Thai Princess… Alicia!"},
 {n:"nar",t:"Camera flashes light up the whole room. Alicia smiles at every lens, one by one, without missing a single one."},
 {n:"alicia",f:"happy",l:"casual",t:"Thank you. Thank you, everyone. I'm not here for photos this year. I'm here to win."},
 {n:"npc",who:"MC",show:[{id:"chaba",l:"casual"}],t:"And the champion of the South, the Typhoon Fist… Chaba!"},
 {n:"chaba",f:"happy",l:"casual",t:"…I came to fight, not to talk."},
 {n:"nar",t:"The room goes silent for three seconds, then the MC hurriedly calls for applause."},
 {n:"nar",t:"Once the opening is over, the four champions step down from the stage and head straight for Sirichai's table.",choice:[
   {t:"Greet Baibua first",fx:meet("baibua",1),then:[{n:"baibua",f:"flustered",l:"casual",t:"The real Sirichai manager… a small camp like my father's, and you made it here. I've wanted to know for ages how you did it, jao."}]},
   {t:"Greet Tabtim first",fx:meet("tabtim",1),then:[{n:"tabtim",f:"happy",l:"casual",t:"Manager! Tabtim recognises you! Your camp's lives are so much fun!"}]},
   {t:"Greet Alicia first",fx:meet("alicia",1),then:[{n:"alicia",f:"happy",l:"casual",t:"Oh, the camp everyone talks about. You look more ordinary than in the clips. …That's a compliment."}]},
   {t:"Greet Chaba first",fx:meet("chaba",1),then:[{n:"chaba",f:"happy",l:"casual",t:"…Chaba."},{n:"nar",t:"Chaba nods once, then stays standing there longer than she needs to."}]}]},
 ...rgIf(rgIn(G,"kati"),[{n:"baibua",with:"kati",f:"happy",l:"casual",t:"You're Kati, aren't you? Tha Sao, same as me… I've heard your name for a long time."},{n:"kati",f:"flustered",l:"casual",t:"I-I've heard of you too, Baibua! That reverse spinning elbow everyone talks about…"}]),
 ...rgIf(ploy,[{n:"tabtim",with:"ploy",f:"happy",l:"casual",t:"Oh! So this is Ploy of the Korat punch — one of our own who made her name at a Chiang Mai camp. Tabtim wants to take one of those punches!"},{n:"ploy",f:"happy",l:"casual",t:"…If you want to try, get in the ring."}]),
 ...rgIf(rgIn(G,"rin"),[{n:"alicia",with:"rin",f:"happy",l:"casual",t:"You're the one who read a fourteen-page contract before signing, right? That clip got more views than my fight clips."},{n:"rin",f:"happy",l:"casual",t:"Of course I read it. The small print at the end of a contract is usually the most expensive part."}]),
 ...rgIf(rgIn(G,"mali"),[{n:"mali",with:"chaba",f:"surprised",l:"casual",t:"Big sis Chaba!! It's you, isn't it! It's Mali! Little Mali from Chaiya!"},{n:"chaba",f:"happy",l:"casual",t:"…Wrong person."},
   {n:"nar",t:"Chaba turns and walks off, but Mali catches her ears turning red all the way down her neck."},{n:"mali",f:"sad",l:"casual",t:"…It's not the wrong person. Mali remembers."}]),
 {n:"nar",show:[{id:"alicia",l:"casual"},{id:"npc:krit"}],t:"Before the four champions head back to their tables, a man in a beige suit leans in to whisper in Alicia's ear and holds out his phone."},
 {n:"alicia",f:"pout",l:"casual",t:"…Excuse me."},
 {n:"nar",show:[],t:"Alicia glances at the manager once, her eyes colder than a moment ago, and leaves the room with the man."},
 ...rgIf(fah,[{n:"fah",f:"pout",l:"casual",t:"Wait! Baibua has Kati, Tabtim has Ploy, Alicia has Rin, Chaba has Mali… and Fah?! Why doesn't Fah get a single style sibling!"},
   {n:"coach",t:"Then give your style a name yourself."}]),
 ...(top?[{n:top.id,f:"pout",l:"casual",t:rgJeal(top.id,"all four champions")}]:[]),
 {n:"npc",who:"MC",img:"gala_mc_hype",show:[],t:"And one more big announcement! Naga Energy presents a special guest camp that will fight in every region… Vector Camp, Bangkok!"},
 {n:"nar",t:ploy?"Pailin walks onstage in a purple-and-black suit. Her gaze sweeps the room and stops on Ploy longer than anyone else.":"Pailin walks onstage in a purple-and-black suit. Her gaze sweeps the room and stops at the Sirichai table."},
 {n:"pailin",f:"happy",t:"Every camp in this room is already on my tablet. …Enjoy the trip."},
 {n:"nar",show:[{id:"pailin"},{id:"npc:krerk"}],t:"Khun Krerk walks over and shakes Pailin's hand, patting her shoulder twice, like two people who have known each other far longer than anyone here knows."},
 {n:"nar",show:[],t:"The photographer calls every camp up for a group photo in front of the naga banner."},
 {fx:G2=>{for(const r of RG_ORDER)rgTouch(G2,RG_CID[r]);}},{n:"coach",t:"Right, back to training. Sixteen belts don't come from looking sharp in a suit."}];}
/* the week after the first cup: the green-gold contract */
const RG_C1_CALL={
 north:["You got the green envelope too, Manager… Clause fourteen point three. I tripped over it as well.","Vector sent me a contract early this year, inviting me to train in Bangkok. It had a clause like this too — word for word, jao."],
 isan:["Phi Manager, did you get a green envelope too! I can't read it all, but my little brother who's about to take the law entrance exam says clause fourteen looks weird.","And guess what! Vector sent Tabtim a contract at the start of the year, and it had the exact same clause!"],
 central:["Has the green-and-gold envelope arrived? Mr. Krit used to tell me to sign things like this without reading. But I read clause 14.3…","I know that sentence. Vector sent me an offer before the tour, and it uses the same words, letter for letter."],
 south:["…The green envelope came, didn't it.","Vector sent me a contract before the tour. Same clause, same words. …That's no coincidence."]};
function rgCup1(G,r){const cid=RG_CID[r],rin=rgIn(G,"rin"),R=G.region,L=RG_C1_CALL[r];return [
 {n:"nar",bg:"camp",t:"A sealed green-gold envelope arrives at the camp, the naga crest pressed in wax at its centre."},
 {n:"nar",t:"\"Cup Holder Agreement, Four Regions Cup.\" Naga Energy asks every camp that wins a cup to sign for promotional appearances, with a copy of a ฿30,000 appearance cheque attached as a preview."},
 {n:"coach",t:"Thirty thousand just to shoot an ad? Sign it! …Although the print is awfully small."},
 ...(rin?[{n:"rin",f:"happy",l:"casual",t:"Wait. Give me fifteen minutes."},
   {n:"nar",t:"Fifteen minutes turns into an hour. Rin reads all twenty-two pages and leaves seven red marks."},
   {n:"rin",f:"sad",l:"casual",t:"Page 19, clause 14.3: \"All fight data, images and voices of the fighters under contract become the property of the company and its affiliates, with no time limit.\""},
   {n:"rin",f:"sad",l:"casual",t:"No time limit means forever. And it never says who the \"affiliates\" are."},
   {n:"rin",f:"happy",l:"casual",t:"Thirty thousand for every fight of everyone in this camp, for life… per fight, that's cheaper than a coffee."}]
  :[{n:"coach",t:"…Hold on. Page 19, clause 14.3: \"All fight data, images and voices of the fighters under contract become the property of the company and its affiliates, with no time limit.\""},
   {n:"coach",t:"\"No time limit\"… I'm not much of a reader, but I know that means forever."}]),
 {n:"nar",t:`That night the camp phone rings. On the other end: ${RG[r].champ}`},
 {n:cid,f:"sad",l:"casual",t:L[0]},{n:cid,f:"sad",l:"casual",t:L[1]},
 rin?{n:"rin",f:"sad",l:"casual",t:"Vector's contract and the organiser's were drafted by the same person."}:{n:"coach",t:"Vector's contract and the organiser's look exactly alike… I don't like the smell of this."},
 {n:"nar",t:"The green-gold envelope sits on the office desk. What to do with it?",choice:[
   {t:"Send it back with clause 14.3 struck out",fx:()=>{R.c1="edit";},then:[
     rin?{n:"rin",f:"happy",l:"casual",t:"I'll write a note to go with it. Polite, but clear."}:{n:"coach",t:"Hand me the red pen. I'll strike it out myself."},
     {n:"nar",t:"Three days later Naga Energy calls to say thank you. The voice is still smiling, but nobody mentions the cheque again."}]},
   {t:"Keep it for now. We're not signing anything.",fx:()=>{R.c1="hold";},then:[
     {n:"coach",t:"Good. Nothing in this world is free, least of all something handed over with a smile that never stops."}]}]},
 {n:"nar",t:"The green-gold envelope goes into the office drawer, right next to the old Golden Helmet boss's loan contract."}];}
/* v1.90 round 6: the North in full — the first arrival, the Tha Sao shrine at Uttaradit (Kati's story), a richer visit, the letter after the cup and Baibua's chats.
   คำเมือง lines are drafts for Man to check. The other regions follow in rounds 7–9 (same hooks). */
const RG_ARRIVE={
 north:(G,D)=>{const top=rgTopGirl(G),kati=rgInT(G,"kati"),me=G.F[(G.region.trip||{}).fid];return [
  {n:"nar",bg:"gas_station",t:`The camp's van stops for fuel at the last petrol station before ${D.name}. Mist still hangs low over the mountains.`},
  {n:"nar",t:"An old motorbike is parked in front of the coffee kiosk. A pink-haired girl stands hugging a big rattan basket."},
  {n:"baibua",f:"happy",l:"casual",t:"You're here, jao! I heard Sirichai Camp was coming to collect the northern belts, so I rode out to wait for you."},
  {n:"baibua",f:"happy",l:"casual",t:"Khao tom mat, jao. I wrapped them myself at four this morning. There's enough for everyone."},
  {n:"nar",t:"Everyone gets a khao tom mat, each tied neatly with the same bamboo strip, except the Manager's, which is tied in a little bow.",choice:[
    {t:"Ask why this one has a bow",fx:G2=>rgMeet(G2,"baibua",2),then:[{n:"baibua",f:"flustered",l:"casual",t:"N-no reason, jao! My hands just tied it that way… eat, jao, it's really good."}]},
    {t:"Say it's the prettiest wrap of all",fx:G2=>rgMeet(G2,"baibua",2),then:[{n:"baibua",f:"flustered",l:"casual",t:"You noticed, jao… I put the most care into that one."}]},
    {t:"Say thanks and eat quietly",fx:G2=>rgMeet(G2,"baibua",1),then:[{n:"baibua",f:"happy",l:"casual",t:"Is it good, jao? …Good. I'm glad."}]}]},
  {n:"baibua",f:"sad",l:"casual",t:"And… sorry about the gala, jao. I spoke too softly. The MC had to hold the mic right up to my mouth."},
  ...rgIf(kati,[{n:"kati",with:"baibua",f:"happy",l:"casual",t:"Don't worry, Baibua! Everyone in the room heard the elbow part loud and clear."},{n:"baibua",f:"flustered",l:"casual",t:"…That part I said loudly on purpose, jao."}]),
  {n:"baibua",f:"happy",l:"casual",t:`The champion of ${D.name}, I've fought her before, jao. She starts fast, so be careful in round one. By round three she starts to tire.`},
  {fx:G2=>{if(me)me.morale=Math.min(100,(me.morale||0)+3);}},
  {n:"nar",t:me?`${me.name} notes down Baibua's tips on her phone · morale +3`:"Everyone notes down Baibua's tips."},
  ...(top&&top.id!=="kati"?[{n:top.id,f:"pout",l:"casual",t:rgJeal(top.id,"Baibua")}]:[]),
  {n:"coach",t:"The khao tom mat is better than the shop by the camp… don't tell Auntie Daeng."},
  {n:"nar",t:"Baibua waves the van out of the petrol station, then follows on her motorbike all the way to the arena."}];}};
/* a scene on the first night of a particular trip */
const RG_TRIPX={
 uttaradit:{bg:"tasao_shrine",steps:G=>{const kati=rgInT(G,"kati");return [
  {n:"nar",t:"Before heading back, Baibua takes the whole camp to the Tha Sao teachers' shrine: an old wooden shrine under a bodhi tree, with a worn pair of gloves hanging beside the altar."},
  {n:"baibua",f:"happy",l:"casual",t:"This is where Tha Sao boxing was born, jao. Dad brought me here to pay respects every year, before he hurt his knee."},
  ...(kati?[
   {n:"nar",t:"Kati stands in front of the shrine longer than anyone, then slowly steps back and sits on the stairs."},
   {n:"kati",f:"sad",l:"casual",t:"…I'm not sure I have the right to bow here."},
   {n:"kati",f:"sad",l:"casual",t:"My Tha Sao was learned by watching. Grandpa Chai used to watch Tha Sao masters at temple fights, remembered it all and taught me. Nobody ever formally accepted him as a student."},
   {n:"kati",f:"sad",l:"casual",t:"Baibua is Tha Sao by direct line, from her father… me, I just copied the moves.",choice:[
     {t:"\"Grandpa Chai watched until he knew every move. That's loving Tha Sao boxing.\"",fx:G2=>add(G2,"kati","bond",2),then:[{n:"kati",f:"sad",l:"casual",t:"…When I was little I secretly copied the moves behind the camp every evening. Sometimes wrong, sometimes right, but I never stopped."}]},
     {t:"\"Why not ask Baibua?\"",fx:G2=>rgMeet(G2,"baibua",1),then:[{n:"baibua",with:"kati",f:"happy",l:"casual",t:"Ask me, jao."}]}]},
   {n:"baibua",with:"kati",f:"sad",l:"casual",t:"Kati… you know, I'm jealous of you."},
   {n:"kati",f:"surprised",l:"casual",t:"You're jealous of me?!"},
   {n:"baibua",f:"sad",l:"casual",t:"I got my moves from Dad, it's true, but these days I carry the camp alone, train alone, eat with Dad, just the two of us… nobody helps, jao."},
   {n:"baibua",f:"happy",l:"casual",t:"Kati has Kru Daeng, the Manager, the whole camp watching over her. Her Tha Sao didn't come from one teacher. It came from everyone at the camp."},
   {n:"baibua",f:"happy",l:"casual",t:"Boxing doesn't live in your blood, jao. It lives in the people who still fight it… let's pay our respects together."},
   {n:"nar",t:"Kati and Baibua kneel before the shrine together and bow three times. The breeze gently sways the old gloves beside the altar."},
   {n:"kati",with:"baibua",f:"happy",l:"casual",t:"…Baibua, let's come and pay respects together again next year."},
   {n:"baibua",f:"happy",l:"casual",t:"I promise, jao."},
   {fx:G2=>{add(G2,"kati","bond",2);const k=G2.F.kati;if(k)k.morale=Math.min(100,(k.morale||0)+5);rgMeet(G2,"baibua",2);G2.flags.tasaoShrine=1;}},
   {n:"nar",t:"Kati morale +5 · Kati and Baibua grow closer"}]
  :[{n:"baibua",f:"sad",l:"casual",t:"This year I came alone, jao… thank you for keeping me company."},
   {n:"nar",t:"The Manager raises their hands in a wai to the shrine, following Baibua. The breeze gently sways the old gloves beside the altar.",fx:G2=>rgMeet(G2,"baibua",1)},
   {fx:G2=>rgMeet(G2,"baibua",1)}])];}}};
/* the week after the cup: her answer (v1.91.119: to the Jin Long resort, was Vector), in a letter */
const RG_POST={
 north:"Dear Manager of Sirichai Camp, jao,\n\nI've given the Jin Long resort my answer, jao: the Bua Tha Sao land is not for sale. Not the camp, not the spa, not Mum's lotus pond.\n\nDad asked where I found the nerve. I told him, \"Nobody can push us around. Look at Sirichai Camp, jao.\" Dad laughed for the first time in two years, jao.\n\nThe cup is with Sirichai Camp now, but the heart of Tha Sao boxing is still here in Chiang Mai. Come up and visit me and Dad sometime, jao.\n\n— Baibua"};
/* champion chats: open after her first visit to the camp (or the cup); a reply moves her bond a little and counts as contact */
const RG_CHAT={
 baibua:[
  {id:"bb_mist",x:[
   ["The mist is so thick this morning, jao. Are you up yet, Manager?",[["Up already, about to watch the kids train.",1,"So hard-working, jao. I'm about to go train too."],["Not yet. I'm typing this with my eyes closed.",2,"Hehe, eyes closed and every word spelled right. Impressive, jao."],["Drive carefully in fog like this.",2,"…I'll be careful. Thank you for worrying about me."]]],
   ["Dad asked me to ask how long Sirichai Camp has been open, jao.",[["Since Grandpa Chai's day — over forty years.",1,"Oh, Dad says that's older than Bua Tha Sao Camp, jao."],["I'll show you the old photos at the camp sometime.",2,"Really? I'll be waiting!"],["Why do you ask?",0,"Nothing, jao. Dad was just curious."]]],
   ["I have to go train now, jao… let's leave it here for now.",[["Go on, we'll talk after training.",2,"Yes! I'll message you as soon as I'm done."],["Don't overdo it.",1,"Yes, I always stretch first."],["OK",0,""]]]]},
  {id:"bb_dad",x:[
   ["Dad walked around the camp twice today, jao! The doctor says his knee is getting better.",[["That's great news!",1,"Thank you, jao. I was so happy I cried."],["Tell him the whole of Sirichai is cheering for him.",2,"I told him, jao. He smiled and said that camp has a kind heart."],["Don't let him overdo it.",1,"Yes. I walk right beside him the whole time."]]],
   ["Dad wants me to go back to school and stop fighting… what do you think, Manager?",[["Ask your own heart what you want first.",2,"…My heart wants to fight, jao. I already knew. I just wanted to hear someone say it."],["You could study and fight at the same time.",1,"Can I really? …I'll think about it."],["Your dad's right.",0,"…Yes. I'll think about it."]]],
   ["Thank you for listening, jao. I don't have many people to tell this to.",[["You can tell me anything.",2,"…Then I'll tell you things often. No getting annoyed."],["Always",1,"Yes, thank you, jao."],["No problem",0,""]]]]},
  {id:"bb_food",x:[
   ["I made a huge pot of gaeng hung lay, jao. Dad and I can't finish it.",[["Send some to the camp!",2,"Sure! I'll post it… can you post curry, jao?"],["That sounds delicious.",1,"It's so good, jao. My mum's recipe."],["Put it in the fridge.",0,"Yes, I was going to put it in there."]]],
   ["What's your favourite food, Manager?",[["Baibua's khao tom mat.",2,"…If you say that, I'll wrap them for you every week, jao."],["The chicken rice by the market.",1,"The one Kati likes? I'll go try it too."],["Anything",0,"Eating anything is good too, jao."]]],
   ["We both live in Chiang Mai and you've never eaten at my secret khao soi place. I'll take you one day.",[["Promise",2,"Promise! I've never taken anyone there."],["Bring the whole camp.",1,"Sure! But the shop only has two tables, hehe."],["If I'm free",0,"Yes, if you're free."]]]]},
  {id:"bb_elbow",x:[
   ["I practised the reverse spinning lotus elbow a hundred times today, jao. My arm's about to fall off.",[["Great work, but rest a little too.",2,"Yes… if someone tells me to rest, I'll rest, jao."],["Could you teach Kati too?",1,"Sure! But Kati has to teach me her moves too."],["A hundred isn't many.",0,"…You're stricter than my own teacher, jao."]]],
   ["Did you know, Manager? Dad came up with this elbow when he saw a lotus blooming in the temple pond.",[["Beautiful, just like Tha Sao boxing.",2,"Yes… Dad's boxing is truly beautiful. I want the whole country to see it."],["Do lotuses even have thorns?",1,"They don't! Other people started calling me that, I didn't choose it, hehe."],["Lotus flowers are nice.",0,""]]],
   ["If I ever meet Kati in the ring one day, who will you cheer for, jao?",[["Baibua, quietly.",2,"…Don't tell Kati, jao. I'll cheer for you quietly too."],["Both of you.",1,"Good answer, jao… I'd cheer for Kati too."],["Kati, obviously.",0,"Hehe, that's the right answer, jao."]]]]},
  {id:"bb_vector",x:[
   ["Jin Long resort sent someone again, jao. They raised their offer for the land by another two million.",[["Don't decide on your own yet.",2,"…Yes. I'll talk to you before I decide anything, every time."],["Bua Tha Sao Camp isn't for sale.",2,"That's exactly what Dad said, jao… I'm glad to hear someone else say it."],["Two million is a lot, you know.",0,"…Yes. I know."]]],
   ["Sometimes I think if we sold the land, the thugs would finally leave Mum and the massage ladies alone.",[["There are other ways. I'll help you look.",2,"…You're really thinking it through with me. Thank you, jao."],["I know how hard that is.",1,"Yes… thank you for understanding."],["It's one option.",0,""]]],
   ["Talking to you makes my heart feel lighter, jao… I don't know why.",[["Because you're not carrying it alone anymore.",2,"…Yes. I'm not carrying it alone anymore."],["Message me anytime.",1,"Yes! I'll message you often, jao."],["Good",0,""]]]]}]};
if(typeof CHAT!=="undefined")for(const k in RG_CHAT)CHAT[k]=RG_CHAT[k];
/* v1.90 round 7: Isan in full — Tabtim hitches a ride on the first trip, Buriram brings Vector (Vega + Pailin) and Ploy's answer, a richer visit, the letter after the cup and Tabtim's chats. Isan lines are drafts for a native speaker to check. */
RG_ARRIVE.isan=(G,D)=>{const top=rgTopGirl(G),ploy=rgInT(G,"ploy"),me=G.F[(G.region.trip||{}).fid];return [
  {n:"nar",bg:"gas_station",t:"A straight road runs through the rice fields as far as the eye can see. Ahead, a motorbike sits smoking outside an abandoned petrol station, and a red-haired girl stands in the middle of the road waving with both arms."},
  {n:"tabtim",f:"happy",l:"casual",t:"Stop, stop, stop! Is this Sirichai Camp? It's Tabtim! Tabtim's bike just broke down. Give Tabtim a lift to the ring!"},
  {n:"nar",t:"Before anyone can answer, Tabtim opens the front door and climbs into the passenger seat as if it were hers."},
  {n:"tabtim",f:"happy",l:"casual",t:"Tabtim's sitting in front, car sick… not really car sick, just want to sit near you, haha. Joking, joking. Take Tabtim as your girlfriend. Joking again!",choice:[
    {t:"\"Joking twice means it's not a joke.\"",fx:G2=>rgMeet(G2,"tabtim",2),then:[{n:"tabtim",f:"flustered",l:"casual",t:"…Whoa! You answered seriously. Tabtim's out of jokes now."}]},
    {t:"Laugh and keep driving",fx:G2=>rgMeet(G2,"tabtim",1),then:[{n:"tabtim",f:"happy",l:"casual",t:"Haha, you're so calm. Tabtim likes calm people."}]},
    {t:"\"Put your seatbelt on.\"",fx:G2=>rgMeet(G2,"tabtim",1),then:[{n:"tabtim",f:"pout",l:"casual",t:"Okay, okay… geez, Manager, you're so serious."}]}]},
  ...(top?[{n:top.id,f:"pout",l:"casual",t:rgJeal(top.id,"Tabtim")}]:[]),
  ...rgIf(ploy,[{n:"tabtim",f:"happy",l:"casual",t:"Ploy! We meet again! Tabtim's been wondering since the gala, eh… a Korat girl who's been in Chiang Mai so long — can you still call it a Korat punch?"},
    {n:"ploy",f:"flustered",l:"casual",t:"…Face the front. You'll hurt your neck."},
    {n:"tabtim",f:"happy",l:"casual",t:"Tabtim's just asking straight, eh, not insulting… really want to know."},{fx:G2=>{G2.flags.ttJab=1;}}]),
  {n:"nar",bg:"somtam_stall",t:"Tabtim talks the whole way, then makes them stop at a roadside som tam stall. \"Best in the region, and Tabtim's paying!\""},
  {n:"tabtim",f:"happy",l:"casual",t:`The champion of ${D.name} is from near Tabtim's home. She kicks hard but drops her left guard, so counter with a left kick.`},
  {fx:G2=>{if(me)me.morale=Math.min(100,(me.morale||0)+3);}},
  {n:"nar",t:me?`${me.name} remembers Tabtim's tips · morale +3`:"Everyone remembers Tabtim's tips."},
  {n:"coach",t:"The som tam here is so spicy Kru's crying… but it's really good."},
  {n:"tabtim",f:"happy",l:"casual",t:"Let's go, everyone! Tabtim will cheer by the ring… not saying which side, haha."}];};
RG_TRIPX.buriram={bg:"night_isan",steps:G=>{const ploy=rgInT(G,"ploy");return [
  {n:"nar",t:"Same night, same ring: on the undercard before our bout, a Vector Camp fighter wins by knockout in round two."},
  {n:"npc",who:"Vega",t:"The data said he'd raise his guard late in round two. …Data never lies."},
  ...(ploy?[
   {n:"npc",who:"Ringside gambler",t:"That Korat girl — she's been at a Chiang Mai camp so long. Is her Korat punch still the real thing, or just the name?"},
   {n:"nar",t:"The people around them laugh. Ploy hears every word, but doesn't turn around."},
   (G.vec&&!G.vec.legacy&&G.vec.end)?{n:"pailin",f:"happy",t:"(Whispering) Don't turn around, Ploy. I can't ask for you any more. We settled that in Korat."}:{n:"pailin",f:"happy",t:"Ploy, come to Vector with me. Nobody here sees you as Korat boxing. At Vector, you're the best data I've ever had."},
   {n:"npc",who:"Vega",t:"Big sis Ploy… your training room is still empty. Nobody dares use it."},
   {n:"ploy",f:"angry",l:"casual",with:"pailin",t:"Pailin, I'm not answering with words."},
   {n:"nar",t:"Ploy walks to the warm-up corner, picks up a pair of pads and hands them to Tabtim, who's been watching."},
   {n:"ploy",f:"happy",l:"casual",t:"Hold these for me. Hold them tight."},
   {n:"nar",t:"One swinging Korat punch. It's so loud the whole corner turns to look, and Tabtim staggers three steps back."},
   {n:"tabtim",f:"surprised",l:"casual",with:"ploy",t:"Ow! Tabtim's hand is numb up to the elbow… that's the real thing, everyone! The real deal!"},
   ...(G.flags.ttJab?[{n:"tabtim",f:"flustered",l:"casual",with:"ploy",t:"Ploy… Tabtim takes that question back, eh. Asked the wrong person entirely."},{n:"ploy",f:"happy",l:"casual",with:"tabtim",t:"…You can ask. I ask myself every day."}]:[]),
   {n:"npc",who:"Ringside gambler",t:"…The real thing."},
   {n:"pailin",f:"sad",t:"…My data has never been able to measure that punch."},
   {n:"nar",show:[{id:"pailin"},{id:"ploy",l:"casual",f:"sad"}],t:"Pailin turns and leaves with Vega, but stops to look back at Ploy once more before the door.",choice:[
     {t:"\"That punch is Ploy's own. Nobody else's.\"",fx:G2=>add(G2,"ploy","bond",2),then:[{n:"ploy",f:"flustered",l:"casual",t:"…I knew that without you saying it. But hearing it… thank you."}]},
     {t:"\"Your sister still cares about you.\"",fx:G2=>add(G2,"ploy","bond",1),then:[(G.vec&&!G.vec.legacy&&G.vec.end)?{n:"ploy",f:"happy",l:"casual",t:"I know. Since Korat she worries like a sister. …Even if she still times me on the sly."}:{n:"ploy",f:"sad",l:"casual",t:"I know… she worries about me the way she worries about a dataset. The day she worries about me like a sister, I'll go back and talk."}]}]},
   {fx:G2=>{const p=G2.F.ploy;if(p)p.morale=Math.min(100,(p.morale||0)+5);rgMeet(G2,"tabtim",1);G2.flags.ployKorat=1;}},
   {n:"nar",t:"Ploy morale +5"}]
  :[{n:"pailin",f:"happy",t:"Sirichai Camp has gone further than my data said it would. …Interesting."},
   {n:"tabtim",f:"happy",l:"casual",t:"Data, data, data. Bangkok people really love their data. Tabtim says som tam is better, haha."},
   {fx:G2=>rgMeet(G2,"tabtim",1)}])];}};
RG_POST.isan="To Manager,\n\nDad came home and didn't say a word for three days.\n\nOn the fourth day he left his old sash by Tabtim's pillow, the one he fought in when he was young. All he said was, \"If you're going to kick, kick all the way.\"\n\nTabtim cried all night. Don't tell anyone.\n\nThe cup is at Sirichai now. Look after it, because Tabtim's coming to take it back one day, haha.\n\n— Tabtim";
RG_CHAT.tabtim=[
 {id:"tt_fee",x:[
  ["Manager! Tabtim's little sister got into university!!",[["Congratulations! You did so well getting her this far.",2,"…Hey, you praised Tabtim instead of her. Now Tabtim's going to cry."],["Shall we celebrate?",1,"Moo kratha for the whole village! You're paying half, haha."],["What's she studying?",1,"Law! Same one who read the green envelope contract."]]],
  ["But tuition is so expensive… Tabtim has to win a lot more fights.",[["Don't carry it alone. Tell me if you need anything.",2,"…You're so kind. Tabtim's not used to it."],["You'll win, your kicks are brutal.",1,"Haha, right! Tabtim's kicks pay tuition."],["There are scholarships too.",1,"Yeah! Tabtim'll go ask her."]]],
  ["Off to train! Ten kicks, each one's worth a textbook, haha.",[["Go for it.",1,"Fighting!"],["Kick one for me too",2,"Sure! The eleventh kick is for you, Manager."],["Don't forget to rest.",1,"Okay, okay. You worry so much."]]]]},
 {id:"tt_somtam",x:[
  ["Tabtim taught the girls at camp to make som tam with twenty chillies. One of them cried, haha.",[["Twenty chillies is brutal!",1,"Harsh? Isan people eat thirty chillies, no big deal."],["Send the camp the recipe.",2,"Sure! But don't tell Auntie Taew. It's Tabtim's secret family recipe."],["Is she okay?",1,"She's fine. Drank three bottles of water and now she's teasing Tabtim back."]]],
  ["Can you eat spicy food, Manager?",[["Easily.",1,"Really? Next time Tabtim'll pound ten chillies for you to try!"],["A little.",1,"No problem, Tabtim will make a mild one. Specially, just for you."],["I can if Tabtim makes it.",2,"…Ugh, Manager! Say that and Tabtim can't pound straight anymore."]]],
  ["Off to sell som tam at the morning market. For my sister's tuition!",[["Sell well!",1,"Sold out!"],["Save me a mortar's worth.",2,"Tabtim saved you one, with extra pla ra!"],["OK",0,"Yeah!"]]]]},
 {id:"tt_live",x:[
  ["Tabtim watches your camp's lives every day. It's so fun. Is Kru Daeng really that scary?",[["Scary face, kind heart.",1,"Right! Scary face, but sneaks the kids snacks. Tabtim saw it on the live."],["You watch the lives every day?",2,"…Huh, how is Tabtim supposed to answer that? Yes, every day. Happy now?"],["Really scary. Watch out or you'll be running laps.",1,"Haha, Tabtim will come run laps at your camp one day."]]],
  ["Someone commented on the live that Tabtim has the prettiest kicks in Isan!",[["It's true.",2,"…Haha, did you write it yourself? That account name looks suspicious."],["Whoever wrote that has a good eye.",1,"They've got a good eye! Tabtim's going to like that comment."],["Don't read the comments too much.",1,"Haha, I know, but the nice comments are okay to read."]]],
  ["You're definitely going on camera in the next live. Tabtim will be watching.",[["I'll wave.",2,"Wave away, Tabtim will wave back… even if you can't see it."],["I'm camera-shy.",1,"Don't be shy, your face is fine, haha."],["No promises.",0,"Aww!"]]]]},
 {id:"tt_dad",x:[
  ["Dad called today to ask if Tabtim had eaten… he's never called before.",[["Your dad's starting to open up.",2,"…That's what Tabtim thinks too. Tabtim told him yes, even though Tabtim hadn't eaten yet, haha."],["So have you eaten?",1,"Not yet! You asked just like Dad."],["I'm glad",1,"Thanks. Tabtim's been smiling all day."]]],
  ["Do you think Dad will come to watch Tabtim fight one day?",[["He'll come for sure, if you keep kicking like that.",2,"…Then Tabtim will keep kicking until Dad comes to watch."],["Invite him.",1,"Yeah, Tabtim'll try inviting him… and if Dad doesn't come, you come instead."],["I'm not sure.",0,"…Okay"]]],
  ["Thanks for listening. You're the only one Tabtim can talk to about this.",[["You can tell me anytime.",2,"…Haha, not funny anymore. Tabtim's embarrassed."],["Always",1,"Thanks!"],["No problem",0,"Okay"]]]]},
 {id:"tt_kick",x:[
  ["Tabtim's flying kick is a hand-span higher than before! Almost reaching the light bulb!",[["Don't break the light bulb.",1,"One already broke, haha. Don't tell Dad."],["Higher than the rockets yet?",2,"…You still remember the rockets? Tabtim's so happy."],["Great job",1,"Tabtim's amazing, right? More praise, more!"]]],
  ["If Tabtim met Ploy in the ring, who do you think would win?",[["Tabtim wins on kicks, Ploy wins on punches.",2,"Nobody gets upset with that answer. You're so smart."],["Ploy, she's from our camp.",1,"Ugh! Siding with your own camp. Tabtim's telling Ploy."],["I don't know",0,"Such a middle-of-the-road answer. No fun at all."]]],
  ["Back to training! A hundred more kicks!",[["Kick one for me too",2,"The hundredth kick is for you!"],["Don't overdo it.",1,"I know, I know"],["OK",0,"Yeah!"]]]]}];
CHAT.tabtim=RG_CHAT.tabtim;
/* v1.90 round 8: the South in full — Chaba's sidecar at the bus terminal, Mali's home at Chaiya and the pier at Don Sak (Mali's story), a richer visit, the letter after the cup and Chaba's chats. Southern lines are drafts for a native speaker to check. */
RG_ARRIVE.south=(G,D)=>{const top=rgTopGirl(G),mali=rgInT(G,"mali"),me=G.F[(G.region.trip||{}).fid];return [
  {n:"nar",bg:"bus_terminal",t:"After driving all night, the camp's van pulls into the bus terminal at dawn. By the exit, a faded sidecar motorbike is parked all alone."},
  {n:"chaba",f:"happy",l:"casual",t:"…The guesthouse is down a lane. Big vans can't get in. Sidecar. One at a time."},
  {n:"nar",t:"Chaba points at the sidecar seat and looks only at the Manager, without explaining anything.",choice:[
    {t:"Sit where Chaba points",fx:G2=>rgMeet(G2,"chaba",2),then:[{n:"nar",t:"Chaba rides slower than she needs to. She says nothing the whole way, but swerves around every pothole."}]},
    {t:"Ask why she picked you first",fx:G2=>rgMeet(G2,"chaba",2),then:[{n:"chaba",f:"flustered",l:"casual",t:"…Don't ask. Get on. Quick."}]},
    {t:"Let someone else go first",fx:G2=>rgMeet(G2,"chaba",1),then:[{n:"chaba",f:"happy",l:"casual",t:"…Fine. Next run."},{n:"nar",t:"On the last run, Chaba comes back for the Manager alone, even though everyone else has already arrived."}]}]},
  ...(top&&top.id!=="mali"?[{n:top.id,f:"pout",l:"casual",t:rgJeal(top.id,"Chaba")}]:[]),
  ...rgIf(mali,[{n:"mali",f:"happy",l:"casual",with:"chaba",t:"Big sis Chaba! Mali gets the second ride! You used to give Mali sidecar rides when we were little!"},
    {n:"chaba",f:"happy",l:"casual",t:"…Still got the wrong person."},{n:"nar",t:"But on the second run it's Mali in the sidecar, and Chaba takes a loop along the beach that nobody asked for."},
    {n:"chaba",f:"sad",l:"casual",with:"mali",t:"…Mali, quit Muay Thai."},{n:"mali",f:"surprised",l:"casual",t:"Huh? What did you say, Chaba?"},{n:"chaba",f:"happy",l:"casual",t:"…It's nothing."},{fx:G2=>{G2.flags.cbQuit=1;}}]),
  {n:"chaba",f:"happy",l:"casual",t:`${D.name}… The champion hits hard but moves slowly. …Go in from round three.`},
  {fx:G2=>{if(me)me.morale=Math.min(100,(me.morale||0)+3);}},
  {n:"nar",t:me?`${me.name} remembers Chaba's tips · morale +3`:"Everyone remembers Chaba's tips."},
  {n:"coach",t:"She really doesn't talk much… but every word counts."}];};
RG_TRIPX.surat={bg:"mali_home",steps:G=>{const mali=rgInT(G,"mali");return mali?[
  {n:"nar",t:"The morning after the bout, Mali asks to stop in Chaiya. \"Mali's house is right on the way!\" In fact it's a forty-kilometre detour."},
  {n:"nar",t:"At Mali's mother's house, her three younger siblings run out to hug her, and her mother sets out khao yam until the bench is full."},
  {n:"npc",who:"Mali's mom",t:"You're here! Eat first, all of you… Oh? And why is that girl standing out in front of the house?"},
  {n:"nar",show:[{id:"chaba",l:"casual"}],t:"Chaba leans against her motorbike outside the gate and won't come in, even when Mali's mum calls her twice."},
  {n:"mali",f:"sad",l:"casual",with:"chaba",t:"Big sis Chaba… when Mali was six, you just disappeared without saying goodbye. Mali waited for you in front of the house every evening."},
  {n:"chaba",f:"sad",l:"casual",t:"…"},
  {n:"nar",bg:"pier_south",t:"That afternoon at Don Sak pier, while they wait for the boat, Chaba comes and sits beside Mali at the end of the pier."},
  {n:"chaba",f:"sad",l:"casual",t:"That year my brother's boat capsized. His leg never got better. Mum moved us to Phuket that same night. Doctors. Work."},
  {n:"chaba",f:"sad",l:"casual",t:"I didn't forget you, Mali. …Just didn't know how to say it. The longer it got, the harder."},
  ...(G.flags.cbQuit?[{n:"chaba",f:"sad",l:"casual",with:"mali",t:"Telling you to quit… Chaba sees her brother in his wheelchair every day. Doesn't want to see Mali like that."},
   {n:"mali",f:"sad",l:"casual",with:"chaba",t:"Mali fights because she wants to. Same as you still do, Chaba."},{n:"chaba",f:"flustered",l:"casual",t:"…Fine. Then don't get hurt."}]:[]),
  {n:"mali",f:"sad",l:"casual",with:"chaba",t:"…Why didn't you send even one letter? Mali could read by then.",choice:[
    {t:"\"It's not too late, for either of you.\"",fx:G2=>{add(G2,"mali","bond",2);rgMeet(G2,"chaba",1);},then:[{n:"chaba",f:"flustered",l:"casual",t:"…Not too late."}]},
    {t:"Stay quiet and let them talk",fx:G2=>{add(G2,"mali","bond",1);rgMeet(G2,"chaba",2);},then:[{n:"nar",t:"The Manager steps back and stands at a distance. For a long time, waves against the pier posts speak instead of them."}]}]},
  {n:"chaba",f:"flustered",l:"casual",t:"…I wrote. Eleven letters. Never sent one. Still in the drawer."},
  {n:"mali",f:"surprised",l:"casual",t:"Eleven letters?! …Big sis Chaba, send all of them to Mali! No more keeping them!"},
  {n:"nar",t:"Mali laughs and cries at the same time. Chaba reaches up and pats Mali's head twice, just like when Mali was little."},
  {n:"chaba",f:"happy",l:"casual",t:"…You got bigger, Mali. Still a crybaby."},
  {n:"mali",f:"happy",l:"casual",t:"I'm not a crybaby anymore! …Okay, a little."},
  {fx:G2=>{add(G2,"mali","bond",2);const m=G2.F.mali;if(m)m.morale=Math.min(100,(m.morale||0)+5);rgMeet(G2,"chaba",2);G2.flags.chabaMali=1;}},
  {n:"nar",t:"Mali morale +5 · Mali and Chaba have made up"}]
 :[{n:"nar",bg:"pier_south",t:"Before heading back, Chaba takes the Manager to sit at the end of the Don Sak pier, waiting for the last ferry."},
  {n:"chaba",f:"sad",l:"casual",t:"…When I was little there was a girl next door in Chaiya. Cried a lot. We moved and I never said goodbye."},
  {n:"chaba",f:"happy",l:"casual",t:"She must be grown now. …Probably boxing somewhere."},
  {fx:G2=>rgMeet(G2,"chaba",2)}];}};
RG_POST.south="Manager,\n\nTold Naka to take down the ad that used my brother's story.\n\nThey took it down.\n\nMy brother says thank you to Sirichai Camp. He says the day he watched from his wheelchair by the ring was the best day since the boat.\n\nThe cup is yours now. Look after it.\n\n— Chaba\n\nP.S. Sent Mali the eleven letters.";
RG_CHAT.chaba=[
 {id:"cb_sea",x:[
  ["…Big waves today.",[["Be careful if you go out to sea.",2,"…Not going out. Staying home. Thinking… never mind."],["Training on the sand?",1,"Ran already. Ten laps."],["Mm",0,"…"]]],
  ["My brother said to message you.",[["Your brother's so kind.",1,"…He said to. Not me."],["I'm glad you messaged.",2,"…I know."],["Something up?",0,"Nothing."]]],
  ["Going to train.",[["Go on, and message me again.",2,"…Mm."],["Go go!",1,"Mm."],["OK",0,"…"]]]]},
 {id:"cb_bro",x:[
  ["My brother stood up for ten seconds. Today.",[["Amazing! Tell him I said so.",2,"Told him. He cried. …Me too. A little."],["He's getting better and better.",1,"…Mm. Doctor says so."],["Only ten seconds?",0,"…Ten seconds is long."]]],
  ["My brother wants to see Sirichai Camp.",[["Anytime. I'll build a ramp for him.",2,"…A ramp. Will tell him. He'll be happy."],["He's always welcome.",1,"Mm, thanks"],["It's far",0,"…I know."]]],
  ["Thanks, Manager.",[["No need to thank me.",1,"…Thanks anyway."],["Message me more often, Chaba.",2,"…Will try."],["No problem",0,"Mm."]]]]},
 {id:"cb_food",x:[
  ["Had gaeng tai pla yet?",[["Never had it.",1,"…Never? Come to Phuket. I'll take you."],["Too spicy for me.",1,"Weak."],["Send some to the camp.",2,"…Sent. Two jars. Arrives tomorrow."]]],
  ["The kopi shop by my house. Best hot tea there is.",[["I'd love to sit there with you.",2,"…There's a free seat. One. Next to me."],["Hot tea in the morning is nice.",1,"Mm. Every morning."],["I prefer coffee.",0,"…Fine"]]],
  ["Hungry. Going to eat.",[["Eat lots.",1,"Mm."],["Send me a photo.",2,"…(sends one photo of chicken rice, no text)"],["OK",0,"…"]]]]},
 {id:"cb_mali",x:[
  ["Mali sends twenty messages a day.",[["Do you reply?",1,"I reply. …One a day."],["Mali waited for you for more than ten years, you know.",2,"…I know. I'll reply more. Two messages."],["Isn't that a lot?",0,"…Not too many."]]],
  ["Mali fights much better now. You teach well.",[["Mali's the talented one.",2,"…Same thing Mali says about you."],["Kru Daeng teaches her.",1,"Kru Daeng too."],["Thanks for the compliment.",0,"Mm."]]],
  ["Look after Mali.",[["I already am.",2,"…Trust you."],["Come and see her yourself sometimes.",1,"…Will come."],["Mali's grown up now.",0,"…Still a kid."]]]]},
 {id:"cb_naka",x:[
  ["Naka sent another contract.",[["Don't sign yet. Let Rin read it first.",2,"…Sent it to Rin. Twelve red marks."],["Is it a lot of money?",0,"…Don't care about money."],["If you don't want to sign, don't.",1,"Not signing."]]],
  ["Khun Krerk smiles all the time. …Don't like it.",[["People who smile all the time are the scariest.",2,"…You think so too."],["He seems kind.",0,"…No."],["Be careful, though.",1,"Being careful."]]],
  ["…Talked to you. Now I can sleep.",[["Then message me every night.",2,"…All right."],["What a lovely dream",1,"Mm. Good night."],["Go to sleep.",0,"…"]]]]}];
CHAT.chaba=RG_CHAT.chaba;
/* v1.90 round 9: the Central Plains in full — Alicia's live stream on the first trip, Lopburi's monkeys, the draft Naka League contract (Rin's story) at Suphan, a richer visit, her post after the cup and Alicia's chats. */
RG_ARRIVE.central=(G,D)=>{const rin=rgInT(G,"rin"),me=G.F[(G.region.trip||{}).fid];G.region.alClip=1; /* v1.91.274 (Man): Mr. Krit's cut clip — she starts out set against Sirichai */
 const A=rgLine("alicia");return [
  {n:"nar",bg:"camp_hanuman",t:`On the way to ${D.name}, the camp's van is flagged down outside Hanuman Lopburi camp. A ring light and a phone on a selfie stick are set up and waiting, but she isn't live.`},
  A("pout","Sirichai camp? I'm Alicia, Hanuman camp. No need to get out. I won't be long."),
  {n:"npc",who:"Mr. Krit, personal manager",img:"krit",t:"Alicia is the face of women's Muay Thai for the whole country. What this camp's manager said — she can't let it pass."},
  A("pout","I watched your interview clip. The line where you say 'women fighters sell on their looks'."),
  A("angry","I've had people say that to me my whole life. I never thought I'd hear it from the manager of a women's camp.",{choice:[
    {t:"\"That sentence isn't finished\"",fx:G2=>rgMeet(G2,"alicia",1),then:[A("pout","The clip doesn't lie. I saw you say it.")]},
    {t:"\"Can I see the clip?\"",fx:G2=>rgMeet(G2,"alicia",1),then:[{n:"nar",t:"The clip is six seconds long — it cuts in mid-sentence and cuts out before the sentence ends."},A("pout","Six seconds is enough.")]},
    {t:"Hear her out without arguing",fx:G2=>rgMeet(G2,"alicia",2),then:[A("pout","…At least you listened to the end.")]}]}),
  ...rgIf(rin,[{n:"rin",f:"pout",l:"casual",with:"alicia",t:"That clip is six seconds long. The interview was fourteen minutes. I remember because I was in the room."},
    A("pout","…She's from this camp. Of course she'd say that.")]),
  A("angry","I'll beat your camp on every Central stage, so viewers see that women's Muay Thai isn't for sale."),
  A("pout","…This province's champion trained at my camp before. Good straight punches, hates low kicks. I'm not helping you. I just don't want anyone to lose because they didn't know."),
  {fx:G2=>{if(me)me.morale=Math.min(100,(me.morale||0)+3);}},
  {n:"nar",t:me?`${me.name} remembers Alicia's advice · Morale +3`:"Everyone remembers Alicia's advice"},
  {n:"coach",t:"That girl's angry at us, but she still showed us the way… I don't think she's cruel. Someone fed her something wrong, more like."}];};
RG_TRIPX.lopburi={bg:"lopburi_monkeys",steps:G=>{const top=rgTopGirl(G),fah=rgInT(G,"fah");return [
  {n:"nar",t:"That evening the whole camp stops at Phra Prang Sam Yot to buy souvenirs. Before anyone's out of the van, a troop of monkeys leaps onto the roof, a dozen of them."},
  {n:"nar",t:"The biggest monkey snatches the whole bag of souvenir snacks, then sits on a lamppost unwrapping them in front of everyone."},
  fah?{n:"fah",f:"angry",l:"casual",t:"Hey! That's Fah's snack! Get down here right now, Fah'll kick you off that pole!"}:{n:"coach",t:"Don't try to get it back. It'll call fifty more of its friends."},
  {n:"nar",t:"Another monkey grabs the hand wraps drying behind the van, wraps them round its head like a fighter, and squares up at everyone."},
  ...(fah?[{n:"fah",f:"surprised",l:"casual",t:"Its guard is better than the new kids at camp."}]:[]),
  ...(top?[{n:top.id,f:"happy",l:"casual",t:"Take a photo first! This clip is going straight on the camp page."}]:[]),
  {n:"coach",t:"Forget it… we'll come back for the wraps next year. It'll probably be Lopburi's champion by then."},
  {fx:G2=>{for(const f of roadRiders(G2))f.morale=Math.min(100,(f.morale||0)+2);}},
  {n:"nar",t:"Everyone laughs until their stomachs hurt · Everyone's morale +2 · One pair of hand wraps lost"}];}};
RG_TRIPX.suphan={bg:"hotel_room",steps:G=>{const rin=rgInT(G,"rin");return rin?[
  {n:"nar",t:"Ten at night, someone knocks on the hotel room door. Alicia stands outside, hood pulled over her head, a thick folder in her hands."},
  {n:"alicia",f:"sad",l:"casual",t:"Sorry for coming so late… Could I borrow Rin? Just for an hour."},
  {n:"alicia",f:"sad",l:"casual",with:"rin",t:"This is the draft Naka League contract. My personal manager says it's great and wants me to sign this week. You're good at reading contracts, right? Please take a look."},
  {n:"rin",f:"happy",l:"casual",t:"Sure. I'll need a red pen and a coffee."},
  {n:"nar",t:"One hour becomes three. Forty pages cover the bed. Rin marks twenty-three spots in red."},
  {n:"rin",f:"sad",l:"casual",t:"Clause 9. Of income from the fighter's image and content, the company gets seventy percent and the fighter thirty, for the entire contract."},
  {n:"rin",f:"sad",l:"casual",t:"Clause 21. The contract runs ten years and renews automatically. Cancelling costs a penalty equal to three years of past income."},
  {n:"rin",f:"sad",l:"casual",t:"And clause 14.3… the same sentence as in the green envelope, word for word. Fight data, image and voice belong to the affiliated company forever."},
  {n:"alicia",f:"sad",l:"casual",t:"…Thirty percent, ten years, forever. My manager called it \"industry standard\"."},
  {n:"rin",f:"happy",l:"casual",t:"I can read numbers. But I don't know if people in the industry really sign things like this. You know better than I do."},
  {n:"alicia",f:"happy",l:"casual",t:"…Nobody signs like this. Good camps give fighters at least half, and nobody dares write \"forever\" into an athlete's contract."},
  {n:"nar",t:"Alicia takes the red pen from Rin's hand and circles clauses 9, 21 and 14.3 again herself.",choice:[
    {t:"\"Together you two are the best contract readers in the country.\"",fx:G2=>{add(G2,"rin","bond",2);rgMeet(G2,"alicia",1);},then:[{n:"rin",f:"flustered",l:"casual",t:"…There isn't enough data to conclude that. But I won't argue."}]},
    {t:"\"Alicia, what will you do with it now?\"",fx:G2=>{rgMeet(G2,"alicia",2);add(G2,"rin","bond",1);},then:[{n:"alicia",f:"happy",l:"casual",t:"I'll send it back with these red marks. And… I might need a new personal manager."}]}]},
  {n:"alicia",f:"flustered",l:"casual",with:"rin",t:"Rin… thank you. I've never had a friend this smart. Everyone around me is only smart about view counts."},
  {n:"rin",f:"flustered",l:"casual",t:"Friend… Noted."},
  {fx:G2=>{add(G2,"rin","bond",2);const r=G2.F.rin;if(r)r.morale=Math.min(100,(r.morale||0)+5);rgMeet(G2,"alicia",2);G2.flags.rinAlicia=1;}},
  {n:"nar",t:"Rin, morale +5 · Rin and Alicia have become friends"}]
 :[{n:"nar",t:"Ten at night, Alicia knocks on the hotel room door, holding a thick contract folder."},
  {n:"alicia",f:"sad",l:"casual",t:"The Naka League contract. My personal manager says to sign it this week. …Could you read clause 14.3 to me? My hands shake when I read it."},
  {n:"nar",t:"The Manager reads it aloud slowly: the same sentence as in the green envelope, word for word. Alicia quietly closes the folder."},
  {n:"alicia",f:"happy",l:"casual",t:"…Thank you. I know what to do with it now."},
  {fx:G2=>rgMeet(G2,"alicia",2)}];}};
RG_POST.central="Notification: Alicia (@alicia.hanuman) posted\n\n\"Thank you everyone for cheering on the Central Championship. The cup now belongs to Sirichai camp, and they earned every punch of it.\n\nThere are rumours that I've signed with a new league. Let me answer right here: I haven't signed with anyone.\n\nAnd I will never sign anything with the word 'forever' in it.\"\n\n— 48,000 likes within an hour\n\nOne private message follows: \"You saw the post, right? …You don't have to reply. I just wanted you to see it before anyone else.\"";
RG_CHAT.alicia=[
 {id:"al_live",x:[
  ["Twenty thousand watched my live last night, but half the comments asked \"where's the Sirichai manager?\"",[["Tell them I'm working.",1,"…Already did. The viewers spammed the sad reaction."],["Then invite me on your next live.",2,"No way! …The viewers would get ideas about us… No, no."],["Forget the comments.",0,"Can't. That's my job."]]],
  ["The sponsor team makes me smile at the camera three hours a day.",[["Sounds exhausting. Take a break.",2,"…You're the first person who's told me to rest instead of telling me to smile more."],["Your smile is pretty anyway.",1,"I know. …But thank you."],["Work is work.",0,"…Yes, work is work."]]],
  ["Off to train. Real training, not training for a clip.",[["Train well.",1,"Of course."],["Send me a clip of the real training.",2,"…A clip no one's ever seen. Just for you."],["OK",0,"Bye"]]]]},
 {id:"al_rin",x:[
  ["Rin sent me a seventeen-page analysis of my punches.",[["Rin likes you, that's why she did that much.",2,"…Really? Then I'll read all seventeen pages."],["Can you manage it?",1,"Read two pages, then called Rin to ask about the rest."],["Isn't that a lot?",0,"Rin says this is the short version."]]],
  ["I took Rin to a buffet. She counted the calories on every plate.",[["That's Rin for you.",1,"Yes. And she still ate more than me."],["You two get along well.",2,"…I've never had a friend who doesn't care about view counts. It's comfortable."],["Was it good?",0,"It was delicious."]]],
  ["Don't tell Rin I told you.",[["I definitely won't.",1,"Promise"],["Too late. Rin knows everything.",2,"…True. Rin probably calculated it from the start."],["Already told her",0,"Manager!!"]]]]},
 {id:"al_hanuman",x:[
  ["Monkeys steal gloves from Hanuman camp every day. Today they took a whole pair.",[["Lopburi's monkeys stole our camp's hand wraps too.",2,"Haha, then the monkeys there could start their own boxing camp by now."],["A camp called Hanuman deserves it.",1,"…Funny. I actually laughed out loud."],["Why not chase them off?",0,"Can't. The monkeys here own the town."]]],
  ["Our camp's Hanuman Offers the Ring move. Kru says mine is the most beautiful in ten years.",[["Pretty, and powerful too.",2,"…You said strong before pretty. I'll remember that."],["Kru has a good eye.",1,"Kru has a good eye."],["Pretty alone doesn't win fights.",0,"…I know. No need to rub it in."]]],
  ["Come visit Hanuman camp sometime. I'll show you around. …Just as the host.",[["Definitely",2,"…I won't tell my team, so there'll be no cameras."],["Can I bring the whole camp?",1,"Sure. But the monkeys will like you more than me, for sure."],["If I'm free",0,"…Fine"]]]]},
 {id:"al_mgr",x:[
  ["I fired my personal manager. The one who told me to sign the Naka League contract.",[["You made the right call.",2,"…I was so scared. But hearing you say that helps."],["Who'll handle your work now?",1,"I handle it myself now. Rin checks the contracts for me."],["That took guts",1,"Right?!"]]],
  ["…Does the Sirichai camp manager ever look after fighters from outside the camp? Just asking, as a joke.",[["If it's you, always.",2,"…It was a joke question! Don't get the wrong idea! …But I'll remember that."],["Our camp is small, you know.",1,"The small camp that beat me."],["No.",0,"…It was just a joke question."]]],
  ["Forget I asked!",[["Too late to forget now.",2,"…Then remember it, fine."],["Okay, forgotten.",0,"…You forget fast."],["Forgot it, but wrote it down.",1,"Manager!"]]]]},
 {id:"al_night",x:[
  ["No live stream tonight. Just sitting alone by the river watching fireflies.",[["Just like the night on the boat.",2,"…You still remember. I thought I was the only one."],["Not streaming is nice.",1,"Yes. It's quiet."],["Watch out for mosquitoes.",1,"Already put on bug spray, haha."]]],
  ["If one day nobody watches my lives anymore, would you still watch?",[["Of course. Even if I'm your only viewer.",2,"…One viewer is enough."],["Your viewers won't disappear.",1,"Dodging the question. But thanks anyway."],["I don't know",0,"…That's a bit too honest."]]],
  ["Going to bed. Don't reply with a sticker, so I don't have to answer back.",[["(Send a sticker)",1,"…Replied. Happy? (heart sticker)"],["What a lovely dream",2,"…Sweet dreams, Manager."],["OK",0,"Good night."]]]]}];
CHAT.alicia=RG_CHAT.alicia;
/* v1.91.135 (Man): chats that only open once she has moved into the camp; the old problem chats close once that problem is behind her */
{const J=G=>!!(G.region&&G.region.joined),inJ=c=>G=>!!(J(G)&&G.region.joined[c]),notJ=c=>G=>!inJ(c)(G),L=c=>G=>!!(inJ(c)(G)&&G.region.lov&&G.region.lov[c]!=null);
for(const [c,id] of [["baibua","bb_vector"],["chaba","cb_naka"],["alicia","al_mgr"]]){const t=(RG_CHAT[c]||[]).find(x=>x.id===id);if(t)t.when=notJ(c);}
{const t=RG_CHAT.alicia.find(x=>x.id==="al_mgr");if(t){const w=t.when;t.when=G=>w(G)&&rgKritOut(G);}} /* v1.91.275: "I fired my manager" only once she has */
const ADD={
 baibua:[
  {id:"bb_j_room",when:inJ("baibua"),x:[
   ["My room at the camp faces Doi Suthep. Every morning I wake up to the temple on the mountain.",[["I picked that room for you on purpose.",2,"...Really? I thought it was a coincidence."],["Do you like it?",1,"I do. It's like a second home."],["I'll put up curtains for you.",1,"No need. I like the morning light."]]],
   ["Kati knocked on my door at five this morning to go running.",[["Go running with Kati. You'll get close.",2,"Mm, running with Kati's fun, but she's really fast."],["Isn't five a bit early?",1,"At home I get up at four-thirty every day, hee hee."],["Tell Kati to go easy.",0,"It's fine. I don't mind at all."]]],
   ["Thank you for coming all the way to Tha Sao to get me.",[["I'd come and get you any number of times.",2,"...If you say things like that often, I'll be too flustered to train."],["Welcome to Sirichai Camp.",1,"Mm! I'll make the camp proud."],["No need to thank me.",1,"I have to thank you."]]]]},
  {id:"bb_j_spa",when:inJ("baibua"),x:[
   ["Mum sent photos of the spa. Every room's full of customers.",[["Because you protected it.",2,"Because you and the whole camp helped. I couldn't have done it alone."],["Tell your mum I'm happy for her.",1,"Mum says thank you, Manager."],["I'll come for a massage on a day off.",2,"Come any time. I'll give you the massage myself, free."]]],
   ["Nobody comes to cause trouble now. I slept soundly for the first time in a year.",[["You've earned the rest.",2,"...Mm. Thank you."],["If anyone comes again, tell me.",2,"You'll be the first person I tell."],["Good",1,""]]],
   ["Tonight I'm making khao soi for the whole camp.",[["From that secret shop?",2,"Same recipe! I asked the auntie who owns the shop for it."],["I'll help chop the shallots.",2,"Mm! Come to the kitchen at six."],["Can't wait.",1,"Mm!"]]]]},
  {id:"bb_j_miss",when:L("baibua"),x:[
   ["You're right in the next room, and I'm still messaging you.",[["Message me any time.",2,"...I like typing more than talking, because nobody can see me go red."],["Come out and talk in front of the room.",2,"No way! Kati's sitting right there."],["Missed you too.",2,"...I didn't say I miss you. But yes, I do."]]],
   ["I'm fighting tomorrow. Give me some encouragement?",[["Once the lotus blooms, you'll win.",2,"Hee hee, using my own technique's name to cheer me on? It works."],["Have fun out there. Don't get hurt.",2,"Mm, I'll come back in one piece."],["Go go!",1,"Mm!"]]],
   ["Good night... Bua's going to sleep now.",[["Good night, Bua.",2,"...Calling me that before bed, I won't be able to sleep."],["See you in the morning.",1,"Mm, at the training yard."],["Dream about you too.",2,"I told you I won't be able to sleep!"]]]]}],
 tabtim:[
  {id:"tt_j_camp",when:inJ("tabtim"),x:[
   ["Manager! I've covered my room in Mum's silk. Prettiest room in the camp!",[["Let me see it.",2,"Come on over! I've tidied up... almost tidied up."],["Prettier than Ploy's room?",2,"Of course! Don't tell Ploy, ha ha."],["Don't put up too much, it's a fire hazard.",0,"Silk doesn't burn that easily! ...I think."]]],
   ["Ploy taught me hooks. She says kicks alone aren't enough.",[["Ploy and Tabtim, two Korat girls running the camp now.",2,"Yes! Team Korat!"],["Listen to Ploy carefully.",1,"I'm listening, even if she's a bit strict."],["But your kicks are already good.",1,"Right! That's what I think too, ha ha."]]],
   ["This camp's more fun than I thought. Thank you!",[["Glad you came, Tabtim.",2,"I'm glad I came too! So much fun!"],["The camp's a lot louder now.",1,"Ha ha, well, I'm here now!"],["I haven't done anything yet.",1,"You've done a lot. You just don't notice."]]]]},
  {id:"tt_j_nil",when:inJ("tabtim"),x:[
   ["Brother Nil sent me a sticker! One sticker!",[["That's the first step.",2,"Yes! An orange cat... he even remembered I'm called Orange Cat."],["Reply to him.",2,"I did! I replied with ten stickers, ha ha."],["It's just a sticker.",0,"You don't get it! For Brother Nil that's a lot!"]]],
   ["Phet asked if he can visit the camp on a day off",[["Come any time. He's welcome.",2,"Yay! I'll tell him right away. I'll take him for som tam at the stall outside camp."],["Have him come train with us.",2,"Oh wow, Brother Petch is going to love that."],["Ask Kati first.",0,"Why do you have to ask Kati, ha ha. Okay."]]],
   ["Someday I want all three of us siblings on the same stage again.",[["That day will come.",2,"...Thank you. I believe you."],["I'll definitely be cheering ringside.",2,"You have to sit in the front row!"],["Nil has to get out of the Naka League first.",1,"Mm... I know. But I can wait."]]]]},
  {id:"tt_j_love",when:L("tabtim"),x:[
   ["Manager! On last night's live someone asked if I have a boyfriend. I already answered!",[["What did you say?",2,"I said yes! My boyfriend's great at kicking, ha ha. Well, I am."],["Don't go saying anything weird.",1,"I only said I have one! ...With a big grin."],["That's Tabtim for you.",2,"That's me!"]]],
   ["There's a full moon tonight. Come look at it in front of the camp with me?",[["Coming right now.",2,"Hurry! I brought mango sticky rice."],["Let me finish work first.",1,"Okay, I'll wait. But don't take long."],["I'm sleepy",0,"Nope! The moon won't wait!"]]],
   ["Good night... don't dream about anyone else.",[["I'll only dream about Orange Cat.",2,"Ha ha, good! Good night!"],["No threats.",1,"It's not a threat! Just a warning, ha ha."],["Night",1,"Good night!"]]]]}],
 alicia:[
  {id:"al_j_camp",when:inJ("alicia"),x:[
   ["Morning. My room has no air-con, but it has a window... it's fine. I'll live.",[["I'll get you air-con.",1,"No no. I want to try living like a real fighter, just once."],["That window gets a beautiful sunrise.",2,"...True. I got up to watch it this morning. I haven't seen one like that in a long time."],["Can you put up with it?",1,"I'm tougher than I look."]]],
   ["Rin made me a training schedule. With graphs. Who does that?",[["That's Rin.",2,"Ha. Fair. It's a good schedule too, better than my old camp's."],["Just follow Rin's plan.",1,"Already am. She's stricter than my trainer in Korea."],["Don't tell Rin you complained.",1,"My lips are sealed."]]],
   ["Nobody tells me to smile here. It's... weird. In a good way.",[["Smile when you feel like it. That's enough.",2,"...Thank you. That's what I've wanted all along."],["But you look pretty when you smile.",1,"Don't push it. ...Thank you."],["This isn't an agency.",2,"Yeah. This is a boxing camp. I love it."]]]]},
  {id:"al_j_song",when:inJ("alicia"),x:[
   ["I've written half a verse. Nobody wrote it for me. I wrote it myself.",[["Can I hear it?",2,"Not yet. When it's done, you'll be the first to hear it. Promise."],["What's it about?",1,"About someone who ran away to become a fighter. ...Too obvious?"],["Great job",1,"Thanks. You haven't even heard it yet, ha."]]],
   ["The label called. They say there's a concert waiting if I want to go back.",[["Do you want to go back?",2,"...Not now. Right now I want to finish the season fighting."],["You can do both.",2,"Boxing and music. Why not both? You sound just like Mabelle, ha."],["Stay at the camp.",1,"I'm staying. Don't worry."]]],
   ["Fans have started sending me pictures of me wearing a mongkol. Not concert stage photos anymore.",[["Real fans follow you anywhere.",2,"...Yeah. They've always been with me. I'm lucky."],["The mongkol really suits you.",2,"I know, right? Ha ha."],["Good",1,"Mm."]]]]},
  {id:"al_j_love",when:L("alicia"),x:[
   ["Sorry for messaging so late. I can't sleep. I just wanted to talk to you.",[["We can talk any time.",2,"...That's dangerous. I'll message every night."],["Is something wrong?",2,"Nothing's wrong. That's the weird part. Everything's too good."],["There's morning training tomorrow, you know",0,"Fine, fine. Good night, coach."]]],
   ["The song's finished. The title is this camp's name. Don't laugh.",[["I won't laugh. It's really touching.",2,"...Okay. Tonight I'll sing it just for you."],["Sing it for the whole camp.",1,"Maybe later. You have to be the first."],["A camp's name can be a song title?",1,"I can do anything. You know that."]]],
   ["Good night. ...You know, the person who stays beside you when no one's watching, that's the one who matters.",[["I'll always be here.",2,"I know. That's why it's you."],["Good night, Alicia.",1,"Good night."],["Three hundred thousand live viewers count too, you know.",0,"Ha. Doesn't count."]]]]}],
 chaba:[
  {id:"cb_j_camp",when:inJ("chaba"),x:[
   ["My room's next to Mali's. Mali talks all night.",[["You two are really close.",2,"...Mm. Since we were kids. I'm not complaining. Just sleepy."],["Want to change rooms?",0,"No. No need."],["At least you're not lonely.",2,"...True. Not lonely."]]],
   ["No sea, but the Ping River will do.",[["I'll take you to see the river on a day off.",2,"...Let's go."],["Do you miss the sea?",2,"Every day. But it's fine."],["Chiang Mai's cold, isn't it?",1,"Cold. I'm wearing three layers."]]],
   ["Thanks. For letting me come.",[["Welcome, Chaba.",2,"…Mm."],["The whole camp's happy.",2,"Mali cried when I arrived. ...I almost did too."],["No need to thank me.",1,"I have to."]]]]},
  {id:"cb_j_bro",when:inJ("chaba"),x:[
   ["My brother sent a photo. He can get on a boat now. His legs don't shake.",[["I'm happy for him.",2,"...I'm happy too. Cried a little. Can't tell anyone."],["Invite him to the camp.",2,"He says he'll come at low tide. ...Nice."],["You helped him a lot.",1,"Not me. He did it himself."]]],
   ["Nobody follows my boat anymore. The pier's quiet.",[["Because you fought.",2,"...Because I didn't fight alone."],["If anyone comes again, tell me.",2,"I'll tell."],["Good",1,"Mm."]]],
   ["I can tie a new knot. Want me to teach you?",[["Teach me.",2,"Come to the training yard. Bring rope."],["What kind of knot?",1,"A knot that won't slip. Not even in a storm."],["Another day.",0,"…Mm."]]]]},
  {id:"cb_j_love",when:L("chaba"),x:[
   ["You asleep?",[["Not yet. Waiting for you to message.",2,"...Wasn't waiting. ...Were you?"],["About to sleep.",1,"Mm. Sleep."],["Why?",1,"Nothing. Just asking."]]],
   ["Training wore me out today, but seeing your face made it go away.",[["You say things like this?",2,"...Can't unsend it. Forget it."],["You see my face every day.",2,"Then I feel better every day."],["Go get some rest.",1,"Mm."]]],
   ["Good night, my person.",[["Good night, Chaba.",2,"…Tasty."],["Your person, is it?",2,"Yes. The knot's tied. It won't come loose."],["Night",1,"Mm."]]]]}]};
for(const c in ADD){RG_CHAT[c]=RG_CHAT[c]||[];for(const t of ADD[c])if(!RG_CHAT[c].some(x=>x.id===t.id))RG_CHAT[c].push(t);if(typeof CHAT!=="undefined")CHAT[c]=RG_CHAT[c];}}

/* ---------- v1.90 limit break: a fighter with every stat at 20 (Lv.20+) leaves camp for two weeks of training and comes back with a ceiling of 25 ---------- */
const LB_CAP=25;
const lbFull=f=>!!f&&ATTRS.every(([k])=>f.a[k]>=19.95);
const LB_COST=150000; /* v1.91.26 (Man): limit-break training should cost a lot */
function lbBlock(G,f){if(!G.region)return "The Four Regions chapter isn't open yet";if(stCap(f)>=LB_CAP)return "Limit already broken";if(!lbFull(f))return "Every stat must be 20";
  if((f.lvl||1)<20)return "Needs Lv.20 or higher";if(isAway(G,f.id))return "Not in camp";if(f.injury)return "Wait until she's healed";
  if(G.bookings.some(b=>(b.a===f.id||b.b===f.id)&&b.week>=G.week&&b.week<=G.week+2))return "Has a fight within 2 weeks — cancel it or fight it first";
  const T=G.region.trip;if(T&&T.abs!=null&&T.abs-absWeek(G)<=2)return "The whole camp has a regional trip within 2 weeks";if(G.cash<LB_COST)return `Not enough cash · needs ${fmt(LB_COST)}`;return "";}
function lbCardHTML(f){if(!G.region||f.camp!=="player")return "";
  if(isAway(G,f.id)&&f.lbTrip)return `<div class="lbcard"><h4>✦ Training away</h4><p class="meta">${esc(f.name)} Back in camp in ${awayLeft(G,f.id)} weeks · no training, no fights</p></div>`;
  if(stCap(f)>=LB_CAP||!lbFull(f))return "";const why=lbBlock(G,f);
  return `<div class="lbcard"><h4>✦ Limit Break</h4><p class="meta">Every stat is at 20 · train away from camp for 2 weeks (no training, no fights) and the stat ceiling rises to ${LB_CAP}</p>
    <p class="meta">Teacher, lodging, food and travel, total <b class="goldt">${fmt(LB_COST)}</b></p>
    <p class="meta">Stats above 20 grow slower than usual. It takes a long time</p>${why?`<p class="meta redt">${why}</p>`:""}<button class="btn primary" data-act="lbgo" data-v="${f.id}" ${why?"disabled":""}>Send away to train ▸</button></div>`;}
const LB_GO={
 kati:[{n:"coach",t:"Kati, your stats are all maxed. More training here will only keep them where they are."},{n:"coach",t:"I know an old monk at a mountain temple near Omkoi. When he was young he fought Grandpa Chai. Go stay with him for two weeks."},
  {n:"kati",f:"sad",t:"Two weeks… I've never been away from camp that long."}],
 mali:[{n:"coach",t:"Mali, your stats are all maxed. There's an old master in Chaiya who still teaches Yang Sam Khum the traditional way."},{n:"mali",f:"happy",t:"Back to Chaiya~? Grandma will be so happy! But Mali's going to miss everyone!"}],
 rin:[{n:"coach",t:"Rin, your numbers have topped out. The same training won't raise them."},{n:"rin",f:"happy",t:"I know. And I've planned it already: two weeks in Bangkok, at the camp where I was knocked out at nineteen."},
  {n:"rin",f:"sad",t:"I'll step into that ring again… the one variable I've never solved."}],
 ploy:[{n:"coach",t:"Ploy, your stats are all maxed. How about two weeks back in Korat? I've already talked to your dad."},{n:"ploy",f:"sad",t:"I don't want to go back… but Dad calls every week to ask if I can still run up the hill."}],
 fah:[{n:"coach",t:"Fah, your stats are all maxed. Want to go train somewhere for two weeks?"},{n:"fah",f:"happy",t:"Doi Inthanon! Fah's going to run to the summit every morning. Nobody will keep up!"}]};
const LB_BACK={
 kati:[{n:"nar",t:"Two weeks later Kati walks back into camp before dawn, darker from the sun, hands wrapped in old white cloth."},{n:"kati",f:"happy",t:"The abbot had me carry water up the mountain a hundred times a day. I didn't hit a bag once."},
  {n:"kati",f:"sad",t:"On the last day he said Grandpa Chai didn't leave my training unfinished — he kept the last move for me to find myself."},{n:"coach",t:"And did you find it?"},{n:"kati",f:"happy",t:"Not yet. But I know now it isn't at twenty."}],
 mali:[{n:"nar",t:"Mali comes back with a big foam box — Grandma made khanom jeen with tai pla curry for the whole camp."},{n:"mali",f:"happy",t:"The old master had me walk Yang Sam Khum on the paddy dykes every day, and on the last day I didn't fall in the mud once~"},
  {n:"mali",f:"happy",t:"Now I can walk in on an opponent without thinking. My feet just go!"}],
 rin:[{n:"nar",t:"Rin comes back with a new notebook. Every page is blank."},{n:"rin",f:"happy",t:"I got back in that same ring. This time I didn't count anything. I just fought."},
  {n:"rin",f:"flustered",t:"Results: fear down about ninety percent… I'm keeping the other ten to remind myself."}],
 ploy:[{n:"nar",t:"Ploy comes back in new running shoes. The old pair died on the mountain."},{n:"ploy",f:"happy",t:"Dad timed my hill runs every day. On the last day I beat the record he set when he was young."},
  {n:"ploy",f:"flustered",t:"Dad didn't praise me… he just wiped his own name off the board and wrote mine instead."}],
 fah:[{n:"nar",t:"Fah comes back with ten bags of mountain coffee."},{n:"fah",f:"happy",t:"Fah ran to the summit fourteen times! The last time I watched the sunrise all alone."},
  {n:"fah",f:"flustered",t:"…and I missed the camp a lot. Don't tell anyone."},{n:"fah",f:"happy",t:"Coffee for everyone! You're paying me back, okay!"}]};
const lbGo=(f)=>LB_GO[f.id]||[{n:"coach",t:`${f.name} has maxed every stat. I'll send her to train with an old master I know, for two weeks.`}];
const lbBack=(f)=>LB_BACK[f.id]||[{n:"nar",t:`${f.name} is back from two weeks of training, eyes calmer than before`},{n:"coach",t:"Don't tell me. I can see it in how you walk."}];
function lbStart(G,id){const f=G.F[id];if(!f||lbBlock(G,f))return;const who=LB_GO[id]?id:"coach";
  playScene([...lbGo(f).map(x=>({l:"casual",...x})),{n:"nar",t:`Send ${f.name} away to train for 2 weeks?`,choice:[
    {t:`Go. The camp can wait (${fmt(LB_COST)})`,fx:G2=>{if(G2.cash<LB_COST)return;G2.cash-=LB_COST;sendAway(G2,id,2,"train");G2.F[id].lbTrip=1;G2.log.push(`${f.name} left camp for 2 weeks of training · paid ${fmt(LB_COST)}`);},then:[{n:who==="coach"?"coach":id,f:"happy",l:"casual",t:"See you in two weeks!"}]},
    {t:"Not yet",then:[{n:"coach",t:"All right, no rush. Tell me when you're ready."}]}]}],()=>{save();render();},{bg:"camp",look:"casual"});}
/* weekly: the homecoming, else the first time someone hits the ceiling Kru Daeng points it out */
function lbWeek(G,done){const R=roster(G).concat(Object.values(G.F).filter(f=>f.lbTrip&&f.camp==="player"&&!roster(G).includes(f)));
  const back=R.find(f=>f.lbTrip&&!isAway(G,f.id));
  if(back){playScene([...lbBack(back).map(x=>({l:"casual",...x})),{fx:G2=>{const f=G2.F[back.id];f.cap=LB_CAP;f.potential=Math.max(f.potential||14,LB_CAP);f.lbTrip=0;f.awayBack=true;
      for(const [k] of ATTRS)f.a[k]=Math.min(LB_CAP,f.a[k]+.2);f.morale=Math.min(100,(f.morale||0)+10);G2.log.push(`${f.name} broke the limit · stat ceiling 20 → ${LB_CAP}`);}},
    {n:"nar",t:`${back.name} broke the limit · stat ceiling 20 → ${LB_CAP} · every stat +0.2 · morale +10`}],()=>{save();done();},{bg:"camp",look:"casual"});return true;}
  const ready=roster(G).find(f=>!f.lbNote&&stCap(f)<LB_CAP&&lbFull(f)&&(f.lvl||1)>=20);
  if(ready){ready.lbNote=1;playScene([{n:"coach",t:`Manager, ${ready.name} has maxed every stat at 20 — no amount of training raises them now.`},{n:"coach",t:"There is one way. Go look at her stats page."},
    {n:"nar",t:"Unlocked: Limit Break · see Fighter › Stats"}],()=>{save();done();},{bg:"camp",look:"casual"});return true;}
  return false;}
/* ---------- v1.90 round 10: the Naka League team (names locked 18 Nov 2026 — see project doc claude/naka-league-team.md) ----------
   "Naka" is the family name of Krerk and Ladda only; the four team members are hired fighters from other disciplines.
   shape = stat offsets from the fitted level · grap/sub = takedown / submission game (0–20) · nlsk = the three skills the AI fires
   spl = special sheets (code effects if none) · td:1 = the throw sheet that plays on a takedown */
const NL={
 nia:{name:"Nia Okafor",nick:"Black Drum Rhythm",art:"Boxing",col:"#3a7bd5",sprite:"nl_nia",sty:"pressure",
  shape:{punch:3,kick:-6,knee:-5,elbow:-5,clinch:-4,guard:2,foot:3,counter:3,speed:2,iq:1},grap:0,sub:0,pfx:{dmg:{punch:.12},ctr:.04,evade:.02},
  nlsk:[{id:"nl_peek",name:"Peek-a-Boo",k:"def"},{id:"nl_liver",name:"Liver Shot",k:"atk",w:"punch"},{id:"nl_dempsey",name:"Dempsey Roll",k:"atk",w:"punch"}],
  spl:[{img:"nl_nia_special",w:"punch",def:"Dempsey Roll",npc:1,p:.5}],tip:"Fast hands and great counters, but she's never had to take kicks or knees"},
 varya:{name:"Varya Sokolova",nick:"Red Bear",art:"Sambo + MMA",col:"#d43a3a",sprite:"nl_varya",sty:"inside",
  shape:{clinch:3,power:3,dur:2,stamina:1,kick:-3,foot:-2,speed:-1},grap:18,sub:15,tdName:["Double Leg","Hip Throw","Suplex"],tdSty:["leg","hip","suplex"],subName:["Heel Hook","Kneebar"],pfx:{gnp:.25},
  nlsk:[{id:"nl_double",name:"Double Leg",k:"td"},{id:"nl_suplex",name:"Suplex",k:"td"},{id:"nl_heelhook",name:"Heel Hook",k:"sub"}],
  spl:[{code:"suplex",def:"Suplex",td:1}] /* v1.91.67 (Man): her signature throw is the suplex — code-animated from her own frames until a drawn suplex sheet arrives (the double-leg sheet nl_varya_special stays in the files) */,tip:"Big throws and leg locks · once she drags you down she never stops pounding"},
 meili:{name:"Meili Sae-Tang",nick:"Dragon of Yaowarat",art:"Kung Fu",col:"#e0662a",sprite:"nl_meili",sty:"footwork",
  shape:{kick:4,speed:3,foot:2,punch:1,clinch:-4,knee:-3,dur:-2},grap:0,sub:0,pfx:{dmg:{kick:.12},evade:.02},
  nlsk:[{id:"nl_shadowless",name:"Shadowless Kick",k:"atk",w:"kick"},{id:"nl_inch",name:"One-Inch Punch",k:"atk",w:"punch"},{id:"nl_crane",name:"Crane Stance",k:"def"}],
  spl:[{img:"nl_meili_kick",w:"kick",def:"Shadowless Kick",npc:1,p:.5},{img:"nl_meili_special",w:"punch",def:"One-Inch Punch",npc:1,p:.5}],tip:"Fast, long kicks · in close she's only half the fighter"},
 rosa:{name:"Corazón Rosa",nick:"Pink Heart",art:"Lucha Libre",col:"#ea5aa0",sprite:"nl_rosa",sty:"power",
  shape:{clinch:3,stamina:3,dur:3,power:1,guard:-2,counter:-2,iq:-1},grap:15,sub:10,tdName:["Hurricanrana","DDT"],tdSty:["rana","ddt"],subName:["La Mística"],pfx:{regen:.05,dmg:{elbow:.08}},
  nlsk:[{id:"nl_hurricanrana",name:"Hurricanrana",k:"td"},{id:"nl_mistica",name:"La Mística",k:"sub"},{id:"nl_moonsault",name:"Moonsault",k:"atk",w:"elbow"}],
  spl:[{img:"nl_rosa_special",def:"Hurricanrana",td:1}],tip:"Tireless and tough, loves a showy throw for the crowd · leaves her guard open a lot"},
 /* boss: three forms, one per round (Man 18 Nov 2026) — 1 hood: heavy · 2 hood off: fast and sharp · 3 blood mode: the Naka family's sports medicine,
    she punches herself to boil the blood — red skin, red eyes, furious, very fast */
 ladda:{name:"Ladda",nick:"Green Viper",art:"MMA + Modern Muay Thai",col:"#3ddc84",sprite:"nl_ladda_hood",phR:[1,1,2,2,3]/* v1.91.9 (Man): 5 rounds — hood 1–2 · no hood 3–4 · blood mode 5 */,hpX:45,hurt:{def:.4,ev:.1,sta:.5,rec:1.1,rnd:14},venom:{max:4,hp:.22,sta:.5,prey:.06}/* v1.91.284 (Man): plays with her prey — dodges more while the venom does the work */ /* v1.91.279 (Man): repeats the weak spot — poison-like drain */,
  shape:{elbow:2,knee:1,clinch:2,iq:2,comp:2},grap:16,sub:16,tdName:["Snake Dive","Snake Dive takedown"],tdSty:["leg","leg"],subName:["Constrictor","Front Constrictor"],pfx:{dmg:{elbow:.1},gnp:.15},
  nlsk:[{id:"nl_ld_double",name:"Snake Dive",k:"td"},{id:"nl_ld_superman",name:"Viper Strike",k:"atk",w:"punch"},{id:"nl_ld_rnc",name:"Constrictor",k:"sub"}],
  phases:[{n:1,fst:"power",sprite:"nl_ladda_hood",dmg:1.18,hit:-.01,ini:-1,say:"Coiled — Ladda pulls her hood down over half her face and stands perfectly still… every punch lands like a hammer"},
   {n:2,fst:"read",fall:"footwork",sprite:"nl_ladda",dmg:1,hit:.05,ini:3,ev:.04,say:"Hood Spread — Ladda flings off her hood, long green hair spills out, her two-coloured eyes flare, and her speed changes in an instant!"},
   {n:3,fst:"pressure",lvUp:1,sprite:"nl_ladda_blood",dmg:1.3,hit:.08,ini:4,ev:.03,self:5,blood:1,say:"Ladda punches her own face twice — Naka's medicine boils her blood! A green-and-pink haze bursts around her, only her pink eye flares, and she starts laughing… Blood Venom!"}],
  spl:[{img:"nl_ladda_sp_superman",w:"punch",def:"Viper Strike",npc:1,p:.55,ph:1},{img:"nl_ladda_sp_headkick",w:"kick",def:"Fang Kick",npc:1,p:.55,ph:1},
   {img:"nl_ladda_sp_hoodnagapunch",w:"punch",def:"Naga Fang",npc:1,p:.9,ph:1,prey:1},{img:"nl_ladda_sp_hoodnagakick",w:"kick",def:"Naga Slash",npc:1,p:.9,ph:1,prey:1},
   {img:"nl_ladda_sp_nagapunch",w:"punch",def:"Naga Fang",npc:1,p:.9,ph:2,prey:1},{img:"nl_ladda_sp_nagakick",w:"kick",def:"Naga Slash",npc:1,p:.9,ph:2,prey:1}, /* v1.91.286 (Man's Phaya Naga art): once the venom is full she finishes the play with a naga strike */
   {img:"nl_ladda_sp_spinkick",w:"kick",def:"Serpent Spin",npc:1,p:.55,ph:2},{img:"nl_ladda_sp_backfist",w:"punch",def:"Tail Whip",npc:1,p:.55,ph:2},
   {img:"nl_ladda_sp_bloodfist",w:"punch",def:"Toxin Fist",npc:1,p:.6,ph:3},{img:"nl_ladda_sp_bloodkick",w:"kick",def:"Venom Rise",npc:1,p:.6,ph:3},{img:"nl_ladda_sp_bloodslam",def:"Naga Coil",td:1,ph:3},{img:"nl_ladda_sp_awaken",def:"Way of the Naga",awaken:1,ph:3}],
  tip:"Changes form mid-fight · rounds 1–2 Coiled (hooded, heavy) · rounds 3–4 Hood Spread (hood off, very fast) · round 5 Blood Venom · hits the same spot until the venom takes hold, then circles and lets it work"}};
const NL_ORDER=["nia","varya","meili","rosa","ladda"];
/* build (or refresh) a team member sized against `me`: she wins about `p` of 5-round bouts, never above the ceiling `ceil` */
/* v1.91.78 (Man): the Naka team and the regional champions talk in their own voice after a bout, not the generic NPC lines */
if(typeof POST_BUBBLE!=="undefined")Object.assign(POST_BUBBLE,{
 nl_nia:{win:["The drum hadn't even finished the song.","Your rhythm is half a beat behind mine, {foe}.","Go learn to hear the rhythm again."],lose:["…My drum slipped a beat. Once is enough to lose.","You read my rhythm… not bad.","Next time I change the song."]},
 nl_varya:{win:["On the ground, there's no Muay Thai.","You tapped sooner than I thought, {foe}.","A bear doesn't let go of what it catches."],lose:["…You wouldn't go to the ground. Smart.","Your legs are stronger than the data said.","Next time I'll catch you in the first round."]},
 nl_meili:{win:["Did you see my leg… no, you didn't.","One finger is enough.","Want to come back to Yaowarat for dinner? My treat."],lose:["…Speed alone isn't enough, is it.","My sifu is going to lecture me for ages.","You took my kicks. You've got nerve."]},
 nl_rosa:{win:["¡Olé! Prettiest fall in the whole warehouse!","A pink heart never stops beating!","Don't be sad, give yourself a round of applause!"],lose:["¡Ay! …If you lose, bow beautifully.","My mask stays on, but my heart gives in.","You made the crowd shout for you instead of me. ¡Bravo!"]},
 nl_ladda:{win:["Ha… that's it?","Your blood's a pretty colour.","Dust mites bite harder than that.","Next. Who else?","So this is the camp that made all four regional champions turn my father down… how cute.","I didn't even get to play yet.","A little weaker than the data said."],lose:["Ha… that hurts. That was fun.","The data… wasn't complete. Haha, I love it.","Next time I'll play with you a little longer, okay?"]} /* v1.91.293: her cheerful-psycho voice */,
 baibua:{win:["Thank you for not backing down, {foe}.","The Tha Sao elbow is still sharp.","Come back again next time, jao."],lose:["…I have to go back and train again.","You really have got better.","It's okay. Dad will understand."]},
 tabtim:{win:["Khak thae! Your time hasn't come yet.","Don't cry over a loss. Tabtim's lost too.","Want to get som tam? Tabtim's treat."],lose:["Ow! Hurts, but that was fun.","A loss is a loss. You hit hard, for real.","Next time Tabtim gets it back for sure."]},
 alicia:{win:["You can turn the camera off now. It's over.","I didn't win because of my face.","Thanks for actually fighting me."],lose:["…Cameras off. Give me five minutes.","You really don't care about the camera. Good.","Next time I won't lose."]},
 chaba:{win:["…Just a little more.","If you can stand, stand.","More training."],lose:["…That hurt. Good.","You don't stop. Like the waves.","…Next time."]}});
function nlFighter(G,k,me,p,ceil,leg){const D=NL[k],id="nl_"+k;let f=G.F[id];
  if(!f){f=baseFighter(id,mkNPC(id,D.name,"X",14,mulberry32(hashStr(id)),2));f.camp="quest";f.div="X";G.F[id]=f;}
  Object.assign(f,{name:D.name,full:D.name,color:D.col,grap:D.grap,sub:D.sub,tdName:D.tdName,tdSty:D.tdSty||null,subName:D.subName,pfx:D.pfx,nlsk:D.nlsk,spl:D.spl.length?D.spl:null,nl:k,lvUpd:0,phases:D.phases||null,phR:D.phR||null,rgSty:D.sty||null,hpX:D.hpX||0,hurt:D.hurt||null,venom:D.venom||null});
  if(D.sprite)f.sprite=D.sprite;f.fatigue=0;f.injury=0;f.morale=75;f.lvl=RG_LV.nl[k]||45;f.fixLv=1/* v1.91.290 (Man): Naka members Lv.45–50, Ladda Lv.59 (60 in Blood Venom) — the label only, strength is RG_FIX */;
  const setT=T=>{f.vet=0;for(const [a] of ATTRS)f.a[a]=Math.max(1,Math.min(20,T-.6+(D.shape[a]||0)));liftOpponent(f,T,20);};
  {const T=RG_FIX.nl[k]+(leg?(k==="ladda"?LEG_UP.l:LEG_UP.n):0);setT(T);f.nlT=T;}if(leg)f.lvl+=2;f.leg=!!leg;return f;} /* v1.90.21: fixed strength (p and ceil kept only for the old dev calls) */
function nlTest(k){const me=roster(G).filter(f=>!isAway(G,f.id)).sort((a,b)=>effOvr(G,b)-effOvr(G,a))[0];if(!me)return;
  const o=nlFighter(G,k,me,k==="ladda"?.25:.4,RG_LADDER.champ(3,0)+(k==="ladda"?.5:0));
  const b={id:"nltest"+Date.now(),a:me.id,b:o.id,week:G.week,tier:"exhibition",rounds:5,win:0,lose:0,bg:"bg_naka_underground.webp",nltest:1};G.bookings.push(b);save();openFight(b,()=>{G.bookings=G.bookings.filter(x=>x.id!==b.id);save();render();});}
/* ===================== round 11: cups 2–3 story, the closing ceremony, the underground final (v1.91.20) ===================== */
const RG_DEAL_CASH=200000;
/* the week after the second cup: dinner with Khun Krerk */
function rgCup2(G){const R=G.region,rin=rgIn(G,"rin");return [
 {n:"nar",bg:"camp",t:"A gold invitation arrives at the camp. Khun Krerk invites the manager to a one-on-one dinner at the top-floor restaurant of the Naga Energy tower"},
 {n:"nar",bg:"krerk_dinner",show:[{id:"npc:krerk"}],t:"A long table for twenty, but only two place settings. Glass all around, with all of Bangkok in view"},
 {n:"npc",who:"Khun Krerk",t:(R.cups||[]).length>=2?"Two cups in a single tournament. I haven't seen a small camp like yours in a long time":"A small camp from Chiang Mai fighting at regional level. I haven't seen that in a long time"},
 {n:"npc",who:"Khun Krerk",t:"I used to fight too. National team. That year I already had my Olympic ticket in hand"},
 {n:"npc",who:"Khun Krerk",t:"Three weeks before we left, the team van skidded on the road. My knee broke in three places. The doctor said I was lucky to walk at all"},
 {n:"npc",who:"Khun Krerk",t:"That night I lost more than a knee… but that's not a story for the dinner table."},
 {n:"npc",who:"Khun Krerk",t:"Nobody was at fault. It rained, the road was slick… it was luck, that's all"},
 {n:"npc",who:"Khun Krerk",t:"From that day I promised myself I'd never let luck decide a fighter's life again. Money, data, science, I'll control all of it myself"},
 {n:"nar",t:"He slides a green-and-gold folder in front of you. The cover reads \"Partner Contract\""},
 {n:"npc",who:"Khun Krerk",t:`I'd like to partner with Sirichai Camp. ${fmt(RG_DEAL_CASH)} today, in exchange for the right to manage your fighters, from every meal to the data on every punch`},
 {n:"nar",t:"A green-and-gold folder lies in front of you",choice:[
   {t:"Accept",fx:G2=>{G2.region.c2="deal";G2.cash+=RG_DEAL_CASH;},then:[
     {n:"npc",who:"Khun Krerk",t:"A wise decision. I'll take the very best care of Sirichai Camp"},
     rin?{n:"rin",f:"sad",l:"casual",t:"…Let Rin read the contract before you sign. At least then Rin will know what we just sold"}:{n:"coach",t:"Money this big, I've never seen anyone hand it out for free"}]},
   {t:"Let me think about it",fx:G2=>{G2.region.c2="later";},then:[
     {n:"npc",who:"Khun Krerk",t:"Of course. My door is always open"}]},
   {t:"Refuse",fx:G2=>{G2.region.c2="no";},then:[
     {n:"npc",who:"Khun Krerk",t:"A pity… but I respect that"},
     {n:"nar",t:"He keeps smiling the same way, but the hand pulling the folder back grips it until his knuckles go white"}]}]},
 {n:"nar",t:"While you wait for the lift down, the doors of the lift opposite are closing. Inside stands a single woman with green hair. The doors shut before you can see her face."},
 {fx:()=>{R.c2=R.c2||"later";}}];}
/* the week after the third cup: Pailin "forgets" a tablet */
function rgCup3(G){const R=G.region,rin=rgIn(G,"rin"),ploy=rgIn(G,"ploy"),kati=rgIn(G,"kati");return [
 {n:"nar",bg:"camp",t:"A rainy night. Pailin stands at the camp gate without an umbrella"},
 {n:"pailin",f:"sad",t:"I didn't come to see anyone. I was just passing by"},
 {n:"nar",t:"She hands over Vector's tablet, three files left open on the screen"},
 {n:"nar",t:"The first file is the full Naka League contract draft. The second is monthly transfer slips from Naga Energy to Vector since last year. The third is a video clip"},
 {n:"nar",bg:"naka_lab",t:"In the clip, four women from different arts spar on the mats — boxing, sambo, kung fu, lucha libre — and a fifth in a black hood trimmed with green takes them down one by one."},
 {n:"pailin",f:"sad",t:"Research funding, lab fees, equipment… I thought he gave it because he believed in sports science like I do"},
 {n:"pailin",f:"sad",t:"But he used the data from every fight I logged to build that person"},
 ...rgIf(ploy,[{n:"ploy",f:"sad",l:"casual",t:"Sis…"},{n:"pailin",f:"sad",t:"Don't say anything, Ploy. I know I was stupid"},{n:"ploy",l:"casual",t:"You weren't stupid. You just trusted the wrong person… once"}]),
 rin?{n:"rin",f:"sad",l:"casual",t:"Clause 14.3 of the Naka League contract covers data obtained from Vector too. That means data from every camp Vector has ever fought"}:{n:"coach",t:"Data from every camp Vector has ever fought… it's all in Naka's hands now"},
 {n:"coach",bg:"camp",t:"Including our camp"},
 /* v1.91.23 (Man): the money behind Phayak Thong is Krerk's — revealed on the same tablet */
 {n:"nar",t:"At the end of the draft there's one more page, an appendix headed \"Naka Energy Affiliated Camps\". The first name is Vector. The second is Phayak Thong Camp, Chiang Mai."},
 {n:"nar",t:"The date Naka took its stake in Phayak Thong falls in the same month Grandpa Chai passed away."},
 {n:"pailin",f:"sad",t:"I never opened this page… I only signed the ones with Vector's name on them."},
 ...rgIf(ploy,[{n:"ploy",f:"sad",l:"casual",t:"The sponsor hand wraps the camp always made me use… that pattern at the wrist is a naga's tail."}]),
 ...rgIf(rin,[{n:"rin",f:"sad",l:"casual",t:"The year the boss sent an injured junior into the ring… the results targets he pushed on everyone were handed to him by someone else."}]),
 {n:"coach",t:"Once Grandpa Chai was gone, every one of our kids moved to Phayak Thong within a year… I always thought it was just money."},
 ...rgIf(kati,[{n:"kati",f:"sad",l:"casual",t:"I thought everyone just didn't want to stay at a dying camp… but someone wanted our camp empty from the start."}]),
 {n:"nar",t:"The manager remembers what was said at the top-floor dinner in the Naka tower: \"I haven't seen a small camp like this in a long time.\" …He'd been watching all along."},
 R.c2==="deal"?{n:"coach",t:"And the green-and-gold folder we signed… our camp's name is on that page now too."}:{n:"coach",t:"That green-and-gold folder he slid across to you… it was the same move, second time round."},
 {n:"pailin",t:"I didn't come to warn you. I just forgot my tablet here. You can send it back tomorrow"},
 {n:"nar",t:"Pailin walks back into the rain and never looks back"},
 {fx:()=>{R.c3="seen";}}];}
/* who in the camp the regional champion likes best: the one who says the camp's name at the ceremony */
const RG_CLOSE_SAY={baibua:"A boxing camp can stand on its own two shins, jao. I've seen it with my own eyes. Sirichai Camp.",tabtim:"Sirichai Camp doesn't have much money, but they fight for each other with all their heart. Tabtim has seen it",
 alicia:"I want to fight the Sirichai way. Where nobody asks me to smile for the camera",chaba:"…I want to stay at a camp that fixes its own fence"};
/* after the fourth cup (or once the tournament has run its course): Naka League, the refusals, Ladda */
function rgClose(G){const R=G.region,fah=rgIn(G,"fah"),rin=rgIn(G,"rin"),kati=rgIn(G,"kati");
 const fav=["baibua","tabtim","alicia","chaba"].sort((a,b)=>((R.meet||{})[b]||0)-((R.meet||{})[a]||0))[0];
 const four=["baibua","tabtim","alicia","chaba"].map(id=>({id,l:"fight",f:"happy"})),tense=["baibua","tabtim","alicia","chaba"].map((id,i)=>({id,l:"fight",f:"angry"})); /* v1.91.90 (Man): the scheme is out in the open — they refuse with their heads up, not in tears */
 /* v1.91.74 (Man): a real closing ceremony first (many guests, ceremony talk), Krerk as the host who backs the provincial and regional rings —
    no signing on stage; the four champions walk over afterwards to say no, and Krerk hands it to Ladda. Tense, no smiling faces; the beatings are text only. */
 return [
 {n:"nar",bg:"closing_ceremony",show:[],t:"The closing ceremony of the Four Regions Championship. A grand hall in central Bangkok, every table full: provincial sports officials, promoters from all four regions, old-school teachers, and every camp that took part."},
 {n:"npc",who:"MC",img:"gala_mc_hype",t:"A big round of applause for the four regional champions! North, Baibua · Isan, Tabtim · Central, Alicia · South, Chaba"},
 {n:"nar",show:four,t:"All four step up together to receive their plaques of honour. Camera flashes light up the hall, and the old-school teachers rise to applaud, table by table."},
 {n:"npc",who:"Sports official",t:"Provincial and regional boxing are the roots of Muay Thai. Thank you to every camp, big and small, and thank you to our host for backing the regional rings for three years."},
 {n:"npc",who:"Khun Krerk",t:"I just pay the electricity bill for the ring. The people who gave this tournament meaning are every fighter and every teacher in this room."},
 {n:"npc",who:"Khun Krerk",t:"The provincial and regional rings will stay. Naka will keep backing them every year. I promise."},
 {n:"npc",who:"Khun Krerk",t:"But I have a dream of my own too… the Naka League. A league that brings the strongest fighters of every art onto one stage."},
 {n:"npc",who:"Khun Krerk",t:"I've already invited all four champions. No need to answer on stage. Tonight is their night."},
 {n:"nar",show:[],t:"The party goes on until the hall starts to thin out."},
 {n:"nar",show:tense,t:"Then all four champions walk over together and stop in front of Khun Krerk's table. One by one, the tables still occupied fall silent."},
 {n:"baibua",f:"angry",l:"fight",t:"Thank you for looking after the regional rings all this time. But I'm not joining your league. Bua Tha Sao camp still has me, and I'm not selling it."},
 {n:"tabtim",f:"happy",l:"fight",t:"Tabtim's not joining either! My little brother read me clause fourteen. You won't fool us that easily, okay?"},
 {n:"alicia",f:"angry",l:"fight",t:"I won't sign anything with the word \"forever\" in it. No matter whose it is."},
 {n:"chaba",f:"angry",l:"fight",t:"…Not joining."},
 {n:fav,f:"angry",l:"fight",t:RG_CLOSE_SAY[fav]},
 {n:"nar",show:[{id:"npc:krerk"}],t:"Khun Krerk hears them out without interrupting, then sets his glass down softly on the table."},
 {n:"npc",who:"Khun Krerk",t:"I respect your decision. But my league must be the strongest, and for people to believe that, they have to see it with their own eyes."},
 {n:"npc",who:"Khun Krerk",t:"Ladda Naka"},
 {n:"nar",show:[{id:"lada",l:"casual",f:"glow"}],t:"A woman in a black hoodie lined with pink gets up from a corner table, the hood covering half her face, a lock of green hair at her cheek. She walks over humming, smiling wide at every table she passes like she's at a temple fair, and never once looks at her father."},
 /* v1.91.285 (Man): someone has to know who she is — Rin, the camp's data girl, recognises her from the international circuit */
 ...(rin?[{n:"rin",f:"surprised",l:"fight",t:"Green hair, two-coloured eyes… no doubt about it. The Green Viper."},
  {n:"rin",f:"surprised",l:"fight",t:"An international-level women's MMA fighter, near the top of the world rankings in her division. Three years on foreign stages, and not one opponent has lasted the full round… the scene calls her the killing machine."},
  {n:"rin",f:"sad",l:"fight",t:"Nobody ever knew where she came from… I never thought she'd be Krerk's daughter."}]
  :[{n:"coach",t:"The Green Viper… a world-class MMA fighter nobody knew the origin of. So she's Krerk's daughter."}]),
 {n:"npc",who:"Khun Krerk",t:"Handle it."},
 {n:"lada",f:"happy",l:"casual",t:"All four of you at once, come on. One at a time ends too fast, it's no fun… I wonder whose blood is the prettiest colour."},
 fah?{n:"fah",f:"surprised",l:"fight",t:"Wait! This is a party!"}:{n:"coach",t:"Wait! This is a party."},
 rin?{n:"rin",f:"surprised",l:"fight",t:"Manager, don't let them go up… No referee, no doctor."}:{n:"coach",t:"Don't go up! No referee, no doctor."},
 {n:"nar",show:[],t:"Too late. The four champions look at each other — none of them will gang up on one woman. Baibua kicks off her shoes and slips through the ropes before anyone else.",cut:"ladda"},
 {n:"nar",show:[],t:"The ring is dead silent. The four regional champions lie in separate corners. Baibua coughs until she curls up, Tabtim clutches her knee, Alicia can't catch her breath, and Chaba tries to rise a third time before sinking down again."},
 {n:"nar",show:[],t:"Blood seeps from the corner of Ladda's mouth where Baibua's elbow grazed her. She touches it with a fingertip, then laughs — a laugh that makes the whole room step back half a pace.",
  choice:[{t:"Run up and help the champions down",fx:G2=>{for(const c of ["baibua","tabtim","alicia","chaba"])rgMeet(G2,c,2);},then:[
    {n:"nar",show:[],t:"You duck through the ropes and lift Baibua, her arm over your shoulder. The girls from your camp follow to help the other three down."},
    {n:"baibua",f:"sad",l:"fight",t:"…I can still stand… I can."}]},
   {t:"Step up and stand in front of Ladda",fx:G2=>{rgMeet(G2,"chaba",3);for(const c of ["baibua","tabtim","alicia"])rgMeet(G2,c,1);R.closeFace=1;},then:[
    {n:"nar",show:[{id:"lada",l:"casual",f:"angry"}],t:"You step up between Ladda and Chaba. Ladda turns to look at you — one eye pink, one blue, perfectly still — but the corner of her mouth is still smiling."},
    {n:"lada",f:"happy",l:"casual",t:"Oh, you're not a fighter… you're so skinny, one punch and you'd snap."},
    {n:"lada",f:"happy",l:"casual",t:"But you didn't back off either… that's cute. What's your name? I'll remember it."},
    {n:"chaba",f:"sad",l:"fight",t:"…Don't. I can get up myself."}]},
   ...(fah?[{t:"Grab Fah's arm and keep her off the ring",fx:G2=>{add(G2,"fah","trust",3);for(const c of ["baibua","tabtim","alicia","chaba"])rgMeet(G2,c,1);},then:[
    {n:"fah",f:"angry",l:"fight",t:"Let go of Fah! Fah's going up there to hit her—"},
    {n:"nar",show:[],t:"You don't let go. Fah pulls with everything she has three times, then stops. Her clenched fist slowly opens."},
    {n:"fah",f:"sad",l:"fight",t:"…Not today, right? Fah knows. Fah knows."}]}]:[])]},
 {n:"npc",who:"Khun Krerk",t:"I don't look down on the regional rings. I paid for every baht of them, and I love them… but tonight everyone saw what the very top of fighting looks like."},
 {n:"nar",show:[{id:"npc:krerk"}],t:"The whole hall turns to look at you.",choice:[
   {t:"\"That wasn't a fight. That was hurting people who weren't ready.\"",then:[{n:"npc",who:"Khun Krerk",t:"The real world never waits for anyone to get ready. I learned that from that van."}]},
   {t:"\"If you want to know who's strongest, send your fighters to face our camp.\"",fx:G2=>{R.closeDare=1;},then:[{n:"npc",who:"Khun Krerk",t:"…That's exactly what I was hoping for, Manager."}]},
   {t:"(Say nothing. Turn and lead the champions off the ring.)",then:[{n:"nar",show:[],t:"You turn your back on Mr. Krerk. The hall stays silent except for the footsteps of the Sirichai camp going down the steps."}]}]},
 rin?{n:"rin",f:"angry",l:"fight",t:"If they'd signed, clause 14.3 would make every move they've ever thrown Naka's… Ladda wouldn't have to guess a single punch."}:{n:"coach",t:"If they'd signed, every move they've ever thrown would belong to Naka. Ladda wouldn't have to guess a single punch."},
 {n:"alicia",f:"sad",l:"fight",t:rin?"If Rin and your camp hadn't read that contract for me… I'd be standing next to him by now.":"If it weren't for your camp… I'd be standing next to him by now."},
 {n:"nar",show:[{id:"lada",l:"casual",f:"sad"}],t:"Ladda pulls her hood over her head, and the smile vanishes like someone flipped a switch. As she passes you, her blue eye looks down, and she speaks so quietly you can barely hear."},
 {n:"lada",f:"sad",l:"casual",t:"…Not that I'm interested. I just want to know what your camp has, that made them refuse to sign."},
 fah?{n:"fah",f:"surprised",l:"fight",t:"That's… modern Muay Thai, like mine. But she laughed when she bled… what's even left inside her?"}:{n:"coach",t:"That's not just Muay Thai… that's everything combined"},
 {n:"pailin",f:"sad",t:"Manager… I've known Mr. Krerk for twenty years. May I tell you something?"},
 {n:"pailin",f:"sad",t:"The night the national-team van overturned, Khun Krerk's wife was riding with them. She never came home. He lost his knee, the Olympics, and her, all in one night."},
 {n:"pailin",f:"sad",t:"Ladda was four. From that day on, everything the Nakas had, doctors, coaches, labs, data, was poured into one child."},
 {n:"pailin",f:"sad",t:"Naka's doctors can heal any wound, so she has never been afraid of getting hurt. People fear her for that… but I don't think anyone has ever told her that when it hurts, you can stop."},
 {n:"pailin",f:"sad",t:"He didn't raise a daughter. He built an answer to the luck that took everything from him… and Ladda never got to choose, not once."},
 kati?{n:"kati",f:"sad",l:"fight",t:"…I fight because I want to. Nobody ever made me."}:{n:"coach",t:"…A good teacher doesn't build a fighter to take revenge on anyone."},
 {n:"nar",bg:"camp",show:[],t:"Three days later a black envelope edged in red reaches the camp. No stamp, only one signature everyone knows: Krerk Naka."},
 ...rgIf(R.c2==="deal",[rin?{n:"rin",f:"flustered",l:"fight",t:"Manager, the partner contract we took money for. Clause 30 says: \"Should Naka League lose to the partner camp, this contract shall terminate immediately\""}:{n:"coach",t:"The partner contract we took money for. Clause 30 says if Naka League loses to our camp, the contract ends immediately…"},
   {n:"coach",t:"He was that confident, to write this clause in"}]),
 {n:"coach",t:"Throws allowed, locks allowed… we haven't trained for any of that, not even one day"},
 {n:"coach",t:"We have three weeks. Drill every counter, then on the night we pick one per bout. The card is in the mailbox."}];}
/* v1.91.75 (Man): the original champions have phones — personal words go to her chat; a new champion of a later edition still writes letters */
/* v1.91.78 (Man): the very first personal message is a handwritten letter (with her number on it) — after that she texts */
const RG_PHONE={baibua:"P.S. I wrote my number at the end of the envelope. From now on I'll text you instead.",tabtim:"P.S. Tabtim's number is on the back, okay! From now on just text, it saves on stamps!",alicia:"P.S. My private number is on the back. Not my manager's. Don't give it to anyone.",chaba:"P.S. Number, back of envelope."};
function rgSay(G,r,title,body){const R=G.region,cid=RG_CID0[r];if(G.F[cid]&&!(R.nc&&R.nc[r])&&typeof chatNote==="function"){R.wrote=R.wrote||{};
  if(!R.wrote[cid]&&!(G.chatLastAbs||{})[cid]){R.wrote[cid]=1;addMail(G,{kind:"letter",tone:"region",from:`${RG[r].champ} · Champion of ${RG[r].name}`,title,body:body+"\n\n"+(RG_PHONE[cid]||"")});G.F[cid].met=true;return;}
  R.wrote[cid]=1;chatNote(G,cid,body);return;}
  addMail(G,{kind:"letter",tone:"region",from:`${RG[r].champ} · Champion of ${RG[r].name}`,title,body});}
const RG_VISITMSG={baibua:"Before our next bout, may I drop by Sirichai Camp? I'll bring khao tom mat for everyone.",tabtim:"The next bout's not here yet, so Tabtim's dropping by to see your camp first, okay!",alicia:"Before bout two I'll stop by your camp. Not for content. I'm just passing through.",chaba:"…I'll drop by your camp. Before bout two."};
function rgOrg(G,r,title,body){addMail(G,{kind:"letter",tone:"region",from:"Four Regions Championship organizers",title,body});}
const RG_FPREP={sprawl:{n:"Stop takedowns",d:"Kick them off when they shoot in, and land clinch knees more often"},escape:{n:"Escape locks",d:"Get up off the mat and slip out of locks more often"},strike:{n:"Stand and trade",d:"Ignore the takedowns. Sharpen your strikes and finish it before they drag you down"}};
/* v1.91.57 (Man): the Naka League talk a little before and after their bouts — an introduction the first night, a jab after; Ladda barely speaks */
const NL_SAY={
 nia:{first:"Nia Okafor, boxing. Twelve pro fights, never lost to anyone who couldn't kick up to my face… let's see if you can.",again:"Back again? I had your rhythm counted last time. One, two… down.",
   win:"Your rhythm is half a beat behind my drum.",lose:"…My hands weren't slow. Your legs are just too long."},
 varya:{first:"Varya, sambo. I'm not here to box you. I'm going to take you down and sit on you.",again:"The mat still remembers your back. Come lie down again.",
   win:"There's no Muay Thai on the floor. Only me.",lose:"…That elbow hurt. Next time I take your arm first."},
 meili:{first:"Meili, disciple of the Yaowarat Dragon. My feet are faster than your eyes. Try blinking.",again:"Oh, you're back. Grandma says stubborn people go far… just not today.",
   win:"Did you see my leg? You didn't, did you?",lose:"…Who taught you to come in that close? That's not fair."},
 rosa:{first:"¡Hola, cariño! Corazón Rosa is here! Tonight you fly for the first time in your life.",again:"¡Otra vez! The crowd loves you, you fall so beautifully.",
   win:"¡Olé! Prettiest fall in the whole warehouse!",lose:"…Wow. You knocked my mask crooked. Nobody's ever done that."},
 ladda:{first:"You're here! I've been waiting forever… I'm going to hit the same spot over and over, nice and slow, until you can't move. No rush. We've got five whole rounds.",again:"You came back! I'm so happy! Last time you breathed off-beat in round three, I remember… this time I'll play with you longer.",win:null,lose:null}};
function rgFinalIntro(G){const R=G.region,F=R.final;return [
 {n:"nar",bg:"naka_underground",t:F.tries?"The same warehouse by Khlong Toei port, as dim as last time. The same small crowd stands silent in the shadows":"An old warehouse by Khlong Toei port. Dim lights, the smell of sour syrup drifting from old tanks. In the middle, a ring with black ropes and soft MMA-style mats on the floor"},
 {n:"npc",who:"Khun Krerk",t:F.tries?"Back again, I see. I like that kind of stubbornness":"Welcome. No cameras, no press, no prize money. Just one question"},
 {n:"npc",who:"Khun Krerk",t:"Five bouts, first to three. My daughter fights the last one."},
 {n:"nar",t:"Ladda sits on the ring ropes, legs swinging, hood over half her face, humming softly as if no one else were in the warehouse."},
 {n:"coach",t:"Pick a counter for each opponent. Stop the throws, escape the locks, and if you trade, finish it fast."}];}
function rgFinalBetween(G,i,me,o,res,w,l){return [
 {n:"nar",t:`${res==="W"?`${me.name} Win ${o.name}`:res==="D"?`${me.name} Tied with ${o.name}`:`${o.name} Win ${me.name}`} · Sirichai ${w} – ${l} Naka League`}];}
function rgFinalWin(G,w,l,beatLadda,ladFid){const R=G.region,fah=rgIn(G,"fah"),rin=rgIn(G,"rin"),looked=ladFid==="fah"&&fah?"Fah":"Manager";return [
 {n:"nar",bg:"naka_underground",t:`Five bouts done. Sirichai ${w} – ${l} Naka League`},
 {n:"nar",show:[{id:"npc:krerk"}],t:"Khun Krerk claps slowly from the second-floor balcony. The sound echoes through the whole warehouse"},
 {n:"npc",who:"Khun Krerk",t:"Congratulations, Sirichai Camp… luck was on your side today"},
 /* v1.91.124 (Man): the Naka League were not fighting for real yet — each one says so on the way out */
 {n:"nar",t:"The Naka League walk past Sirichai Camp one by one. None of them lowers her head."},
 {n:"npc",who:NL.nia.name,t:"Only three rounds. My pro fights go twelve... see you when the rounds are long enough."},
 {n:"npc",who:NL.varya.name,t:"Mr. Krerk said no breaking arms tonight, so I only held on. Next time nobody's stopping me."},
 {n:"npc",who:NL.meili.name,t:"Ama forbids the third set of forms outside the house... a shame. I wanted you to see it."},
 {n:"npc",who:NL.rosa.name,t:"¡Hasta luego! The crowd was a little small tonight. My real mask is still in my bag."},
 {n:"npc",who:"Khun Krerk",t:"My team fought by the rules I drew for them. Tonight I only wanted to know what your camp has... now I know."},
 {n:"npc",who:"Khun Krerk",t:"Next time, there are no rules of mine. I'll see you on the international stage."},
 ...(beatLadda?[{n:"nar",show:[{id:"lada",l:"casual"}],t:"Ladda rises slowly from the mat and licks the blood from the corner of her mouth"},{n:"lada",f:"happy",l:"casual",t:"Ha… that hurts. That was the most fun ever! Next time hit me even harder, okay? Promise."}]
  :[{n:"lada",f:"happy",l:"casual",t:"You beat the team? Wow, good for you… but you haven't beaten me yet. Come back again, okay?"}]),
 {n:"nar",show:[{id:"lada",l:"casual"}],t:`Before following her father out, Ladda stops and looks ${looked} One beat too long. Then she pulls the hood back over her head`},
 /* v1.91.124 (Man): Fah calls her out — the first time anyone asks Ladda what she chose */
 ...rgIf(fah,[
  {n:"fah",f:"angry",l:"casual",with:"lada",t:"Wait! You. Ladda."},
  {n:"nar",show:[{id:"fah",l:"casual"},{id:"lada",l:"casual"}],t:"Ladda stops walking, but doesn't turn around."},
  {n:"fah",f:"angry",l:"casual",with:"lada",t:"You fight that well, but all night you never once looked at your father... are you just a machine? Why do you obey him like that?"},
  {n:"npc",who:"Khun Krerk",t:"Ladda. Let's go."},
  {n:"lada",f:"happy",l:"casual",with:"fah",t:"A machine? Haha, sure, that's a cute name… machines don't have to answer questions."},
  {n:"fah",f:"angry",l:"casual",with:"lada",t:"Fah doesn't even have parents to give in to. Dad's dead, and Mom left when Fah was little… but at least every fight Fah fights, Fah chose!"},
  {n:"nar",show:[{id:"fah",l:"casual"},{id:"lada",l:"casual"}],t:"Ladda stops half a step. The laughter goes quiet, and the hand gripping the edge of her hood slowly loosens. For a moment her blue eye wavers, as if someone else were looking out."},
  {n:"lada",f:"sad",l:"casual",with:"fah",t:"...No one has ever asked me what I chose."},
  {n:"nar",show:[{id:"lada",l:"casual"}],t:"Then the pink eye lights up again. Ladda grins as wide as before and waves at Fah like they just finished playing."},
  {n:"nar",show:[{id:"npc:krerk"}],t:"Mr. Krerk looks at his daughter from the second-floor balcony with an expression no one in the warehouse has seen before, then turns and leaves first."},
  {n:"nar",show:[{id:"fah",l:"casual"}],t:"Ladda follows her father out without another word. The warehouse's steel door slides shut."},
  {n:"fah",f:"sad",l:"casual",t:"Hey. Did Fah say too much?",choice:[
   {t:"\"Maybe that's the first time in her life anyone has asked her\"",fx:G2=>{add(G2,"fah","bond",2);G2.region.final.fahAsk=1;},then:[{n:"fah",f:"flustered",l:"casual",t:"First time in her life... who could live like that? Fah's not worried about her! Just... annoyed."}]},
   {t:"\"Next time you meet, ask her again\"",fx:G2=>{add(G2,"fah","bond",2);G2.region.final.fahAsk=2;},then:[{n:"fah",f:"happy",l:"casual",t:"I'll ask. I'll keep asking until she answers, even if I have to punch her between questions!"}]}]},
  ...rgIf(rin,[{n:"rin",f:"sad",l:"casual",t:"Ladda fights the modern style, like Fah. I used to think Fah had no sister in her style... after tonight I'm not so sure."},
   {n:"fah",f:"pout",l:"casual",t:"Sisters? No way! Fah doesn't want that! ...Really doesn't."}])]),
 ...rgIf(R.c2==="deal",[rin?{n:"rin",f:"happy",l:"casual",t:"Clause 30. Naka League lost to its contract partner, so the contract ends immediately. The money is ours. And our data is ours again"}:{n:"coach",t:"Clause 30… Naka League lost to us, the contract's over, and the money's still ours. Ha!"}]),
 {n:"nar",show:[{id:"baibua"},{id:"tabtim"},{id:"alicia"},{id:"chaba"}],t:"At ringside, the four regional champions have watched since the first bout. No one says a word, but they are all thinking the same thing"},
 /* v1.91.124 (Man): the hook — the back seat of the black car */
 {n:"nar",bg:"night_central",show:[],t:"The Naka family's black car pulls away from the Khlong Toei docks, city lights sliding across the back-seat window."},
 {n:"npc",who:"Khun Krerk",t:"You lost the rhythm twice tonight. Tomorrow the doctor will add hours to your training."},
 {n:"nar",t:"Ladda doesn't answer, doesn't smile. She pushes her hood back and looks at her reflection in the glass longer than any other night. In the reflection, her blue eye looks like the eye of a child who never grew up."},
 ...(fah?[{n:"nar",t:"The silver-haired girl's voice keeps ringing in her head: \"Fah chose!\""}]:[]),
 {n:"coach",bg:"camp",show:[],t:"Let's go home. Five a.m. tomorrow, same as always"},
 ...(fah?[{n:"nar",bg:"camp_night",t:"Late that night, Fah sits under the dorm light drawing her fiftieth-something tiger. In the corner of the page, a small green snake lies coiled — one eye pink, one eye blue."},
  {n:"fah",f:"pout",l:"casual",t:"It's nobody's snake! Fah's just doodling... next time, Fah will draw it facing this way."}]:[])];}
function rgFinalLose(G,w,l){return [
 {n:"nar",bg:"naka_underground",t:`Five bouts done. Sirichai ${w} – ${l} Naka League`},
 {n:"npc",who:"Khun Krerk",t:"It's all right. The door is still open. Come back whenever you like"},
 {n:"lada",f:"happy",l:"casual",t:"That's it…? It doesn't even hurt yet. What a shame."},
 {n:"coach",t:"Get hurt, remember it, and come back"}];}
/* v1.91.23 (Man): the week after the underground final — Tiger Boss comes without an envelope (once per save) */
function rgTiger(G){const kati=rgIn(G,"kati"),ploy=rgIn(G,"ploy");return [
 {n:"nar",bg:"camp",show:[{id:"npc:tiger_boss"}],t:"The gold sedan pulls up at the camp like always, but this time Boss Suea gets out alone. No envelope, no entourage. He doesn't even take the cigar out of his shirt pocket."},
 {n:"npc",who:"Boss Suea",t:"No need to put your guard up. I'm not here to buy anyone today."},
 {n:"npc",who:"Boss Suea",t:"Naka sent a letter this morning. Every baht to Phayak Thong, cut. The one job Khun Krerk ever gave me was to get Sirichai Camp shut down… and I couldn't do it."},
 {n:"npc",who:"Boss Suea",t:"Every baht since the month Grandpa Chai passed was his. This car too. I was just the man standing in front of the sign."},
 {n:"coach",t:"And when you took our kids away from this camp back then?"},
 {n:"nar",show:[{id:"npc:tiger_boss_cry"}],t:"Boss Suea pulls out his cigar to light it, and it slips from his fingers. He clutches his head and breaks down crying right there at the camp gate."},
 {n:"npc",who:"Boss Suea",img:"tiger_boss_cry",t:"…He gave the order, I did it. I thought I was the tiger. Turns out I was just the nameplate."},
 ...rgIf(kati,[{n:"kati",f:"sad",l:"casual",t:"Boss… the older kids who moved over back then, are they still fighting?"},{n:"npc",who:"Boss Suea",img:"tiger_boss_cry",t:"Every one of them. I'm no good at raising kids, but I never dropped a single one."}]),
 ...rgIf(ploy,[{n:"ploy",l:"casual",t:"So what happens to Phayak Thong now?"},{n:"npc",who:"Boss Suea",img:"tiger_boss_cry",t:"From now on it runs on my own money. A bit smaller… but finally actually mine."},{n:"ploy",f:"happy",l:"casual",t:"…I'll tell the juniors myself that the boss didn't run off."}]),
 {n:"npc",who:"Boss Suea",img:"tiger_boss_cry",t:"Grandpa Chai told me when I was young: a good punch has to land in the right place. …I never listened.",choice:[
   {t:"Offer your hand",then:[{n:"nar",show:[{id:"npc:tiger_boss"}],t:"Boss Suea wipes his face on his sleeve and looks at the hand so long you think he won't take it. Then he does, firmer than you expected."}]},
   {t:"\"See you in the ring.\"",then:[{n:"npc",who:"Boss Suea",t:"Ha! Deal. Phayak Thong's kids will be waiting… on my own money this time."}]},
   {t:"Nod quietly",then:[{n:"nar",t:"Boss Suea picks his cigar up off the ground, nods back, then turns and walks to his car."}]}]},
 {n:"nar",t:"The gold sedan backs out slowly. For the first time, it doesn't honk at the camp gate."}];}
/* v1.91.114 (Man): the first time the camp reaches each belt province, that region's champion comes to meet them — a longer scene before the hotel,
   one piece of her story per province so the belts pull you on. Going out with her at the hotel has its own night per province (then her usual nights),
   and the camp girl who sulks about it takes turns. */
const RG_RBG={north:"rg_north",isan:"rg_northeast",central:"rg_central",south:"rg_south"};
const rgLine=id=>(f,t,x)=>Object.assign({n:id,f,l:"casual",t},x||{});
const rgProvWon=(G,dest)=>{const D=ROAD_DEST[dest],R=G.region;return !!(D&&R&&(R.belts[D.r]||{})[dest]);};
const rgProvN=(G,r)=>{const M=(G.region&&G.region.provMet)||{};return RG[r].prov.filter(p=>M[p]).length;};
/* her tip about tonight's local champion: only while the belt is still up for grabs */
function rgProvTip(G,dest,steps,who){if(rgProvWon(G,dest))return [];const me=G.F[(G.region.trip||{}).fid];
  return [...steps,{fx:G2=>{if(me)me.morale=Math.min(100,(me.morale||0)+3);}},{n:"nar",t:me?`${me.name} saved the tips on her phone · Morale +3`:"Everyone saved the tips on their phones"}];}
/* the camp girl who sulks takes turns: everyone on the trip who is close to you (bond 40+), round and round */
function rgJealGirl(G){const R=G.region,TP=R&&R.trip&&R.trip.party,L=CANON_IDS.map(id=>G.F[id]).filter(f=>f&&f.camp==="player"&&(f.bond||0)>=40&&(!TP||TP.includes(f.id))).sort((a,b)=>(b.bond||0)-(a.bond||0));
  return L.length?L[((R&&R.jealN)||0)%L.length]:null;}
const RG_JEALP={
  near:{kati:["Um… {c} was standing a little close, wasn't she? I'm only noticing.","{c} is really nice, isn't she… to you, anyway."],
   mali:["Mali wants the manager standing close too~ …Just kidding. (Not kidding.)","{c} is so cute~ Mali's not jealous. Mali just can't quite smile right now~"],
   rin:["The distance between you and {c} just now was below average. Just data.","{c}… I've added that name to my notebook. Under \"Uncontrollable variables.\""],
   ploy:["What's with the smiling… Nothing. I didn't say anything.","…I'll wait in the van. I'm not sulking. It's just hot."],
   fah:["Hey! {c}! The manager belongs to Sirichai Camp! …I mean, he's the camp's manager!","Why are you smiling like that! …Not that I'm looking!"]},
  date:{kati:["You went walking with {c}? …No, I'm not asking.","I'm not sulking… I'm just going to bed first. And I didn't leave the light on for you."],
   mali:["Mali saw that~ You went out with {c}, didn't you… Mali wants to go too.","Mali saved some snacks for you… but she's eaten half of them, because you took too long~"],
   rin:["Two hours and twelve minutes with {c}. I wasn't timing it. I just happened to look at the clock.","I wasn't waiting in the lobby. I came down to read the newspaper… yesterday's."],
   ploy:["You went out with {c}? Good for you. …Why are you even asking me?","I wasn't waiting up. My light was on because I was reading… the same book, the same page, all night."],
   fah:["Oh, so you went out with {c}! I'm not sulking! I'm just… hungry!","Not that I care! …But you carried {c}'s stuff for her, didn't you? I saw!"]}};
/* kind: "near" when she is standing next to the champion, "date" after a night out with her */
function rgJealStep(G,champ,mood,kind){const g=rgJealGirl(G);if(!g)return [];const R=G.region,P=(RG_JEALP[kind||"date"]||RG_JEALP.date)[g.id]||["…"],k=Math.floor((R.jealN||0)/2)%P.length;
  return [{n:g.id,f:"pout",l:"casual",t:P[k].replace(/\{c\}/g,champ)},{fx:G2=>{const R2=G2.region;R2.jealN=(R2.jealN||0)+1;if(mood){const f=G2.F[g.id];if(f)f.morale=Math.max(0,(f.morale||0)-mood);}}}];}
const RG_PROV={};
const RG_DATE={};
const RG_DATEP={};
/* ---------- North: Baibua carries her father's ring notebook — one page a province ---------- */
{const B=rgLine("baibua");
 const book=(G,r)=>{const n=rgProvN(G,r);return n>=4?[B("happy","That's all four pages, jao… only the last page is left. Dad wrote the heading but never pasted a ticket: \"Chiang Mai.\" I'll be waiting for you at my home ring for that page, jao."),{n:"nar",t:"Baibua's father's ring notebook: all 4/4 pages"}]
   :[{n:"nar",t:`Baibua's father's ring notebook: ${n}/4 pages · Baibua will show you the rest when you reach each province`}];};
 RG_PROV.chiangrai=(G,D)=>{const opp=REGION.oppName(G,"chiangrai"),kati=rgInT(G,"kati");return {
  meet:[{n:"nar",bg:"hill",t:"The camp van turns into Chiang Rai under a sky so clear you can see the farthest mountains. In the car park outside Wat Rong Khun, one girl stands alone waving a pink handkerchief."},
   B("happy","We've made it to Chiang Rai, jao! I've been waiting since seven… not long, jao. Only three hours."),
   ...rgProvTip(G,"chiangrai",[B("happy",`${opp} grew up at the temples around here, jao. Her finisher is the Wat Rong Khun Elbow, clean and white like the temple, but sharp as glass.`),B("happy","In the first round she'll wait for us to come in first. Don't rush it, jao.")],"Baibua")],
  body:[{n:"nar",bg:"temple",t:"Baibua leads everyone across the white bridge into the temple. Sunlight flashes off the mirrors all over the hall. She stops at a bench under a tree and takes an old cloth-covered notebook out of her basket."},
   B("happy","It's Dad's ring notebook, jao. When he was young he fought all over the North, and in every province he pasted a ticket on its own page."),
   B("happy","This is the Chiang Rai page. Dad won by knockout in the third round, jao. Under the ticket he wrote: \"Chiang Rai has the clearest sky.\""),
   B("flustered","I've wanted to follow this notebook for so long, but there was nobody to come with me… and this year Sirichai Camp came along, jao.",{choice:[
    {t:"\"Then let's follow your dad's notebook together on this trip.\"",fx:G2=>rgMeet(G2,"baibua",2),then:[B("flustered","…Together… Jao. I'll bring the notebook to every province, jao.")]},
    {t:"Ask to see the other pages",fx:G2=>rgMeet(G2,"baibua",1),then:[B("happy","The other pages have to wait until we reach each province, jao. I'll show you one page at a time. No peeking.")]},
    {t:"\"Your dad must be glad you've kept it so well.\"",fx:G2=>rgMeet(G2,"baibua",2),then:[B("sad","Dad has forgotten he ever had this notebook, jao. I found it in a box under the house…"),B("happy","But I remember it for him, jao.")]}]}),
   ...rgIf(kati,[{n:"kati",with:"baibua",f:"happy",l:"casual",t:"Baibua, is there an Uttaradit page in the notebook?"},B("happy","It does, jao. It's the thickest page. I'll tell you about it when we get there, Kati.")]),
   ...rgJealStep(G,"Baibua",0,"near"),
   B("happy","Dad stuck tickets in for four provinces. Chiang Rai, Nan, Uttaradit, Lampang… Of these four pages, there's only one where he didn't stick a winning ticket. Guess which one, Manager."),
   ...book(G,"north")]};};
 RG_PROV.nan=(G,D)=>{const opp=REGION.oppName(G,"nan");return {
  meet:[{n:"nar",bg:"river",t:"The road winds down from the mountains into Nan. Long racing boats are lined up along the river, and Baibua sits on the prow of one, legs dangling."},
   B("happy","Manager! Over here, jao! Careful, it's slippery. The pier is mossy."),
   ...rgProvTip(G,"nan",[B("happy",`${opp} has paddled racing boats since she was little, jao. Legs as hard as oars. Her finisher is the Nan Racing Boat Knee.`),B("happy","Don't let her grab your neck, jao. Once she locks you and the knees come up, it hurts for days.")],"Baibua")],
  body:[{n:"nar",bg:"temple",t:"Baibua takes everyone to Wat Phumin. On the wall of the hall a man whispers into a woman's ear, and tourists crowd in to take photos."},
   B("happy","This mural is called Pu Man Ya Man, jao. People call it the Whisper of Love… nobody knows what they're whispering."),
   B("flustered","People love posing like the mural… I… I'm not asking you to take one, jao. I'm just telling you.",{choice:[
    {t:"Ask her to pose like the mural",fx:G2=>rgMeet(G2,"baibua",3),then:[{n:"nar",t:"Baibua stands still as a statue for three seconds, then nods quickly."},B("flustered","…Whisper anything you like, jao, just don't let me hear it, or I'll be red in the photo."),{n:"nar",t:"The photo comes out blurry because Baibua turns away right as the shutter clicks, but she asks to keep the blurry one."}]},
    {t:"\"If you could whisper one sentence, what would it be?\"",fx:G2=>rgMeet(G2,"baibua",2),then:[B("flustered","…\"Don't go back to Chiang Mai yet,\" jao… wait, I live in Chiang Mai too! I forgot, jao!")]},
    {t:"Praise the painter's work",fx:G2=>rgMeet(G2,"baibua",1),then:[B("happy","The painter was Tai Lue, jao. The sarong patterns in the mural look just like my grandma's cloth.")]}]}),
   ...rgJealStep(G,"Baibua",0,"near"),
   {n:"nar",t:"Before they leave the temple, Baibua opens her father's ring notebook. The Nan page has a single ticket, no win, only his handwriting: \"Come back someday.\""},
   B("sad","Dad lost here, jao, and never got to come back. His knee went first."),
   B("happy","If Sirichai wins the Nan belt… may I write \"Came back\" under Dad's words, jao?"),
   ...book(G,"north")]};};
 RG_PROV.uttaradit=(G,D)=>{const opp=REGION.oppName(G,"uttaradit"),kati=rgInT(G,"kati");return {
  meet:[{n:"nar",bg:"rg_north",t:"Outside Uttaradit's provincial hall, the statue of Phraya Phichai Dap Hak holds a sword in each hand, one snapped in half. Baibua stands with her palms together at its base."},
   B("happy","We've made it to Uttaradit, jao, the birthplace of Tha Sao boxing… I was so excited I couldn't sleep."),
   ...rgProvTip(G,"uttaradit",[B("happy",`${opp} uses Phraya Phichai's Broken Sword Elbow, jao. The left elbow is the fake, the right one is real.`),B("happy","When the left elbow comes, step back just half a step, jao. A full step and she follows you in.")],"Baibua")],
  body:[B("happy","Did you know, jao? He fought until one of his swords broke, and he still didn't retreat."),
   B("sad","Jin Long resort's thugs threw stones at the spa sign again yesterday, jao… some days I feel like one of my swords has already broken.",{choice:[
    {t:"\"A broken sword still leaves the other one. And you still have someone standing beside you.\"",fx:G2=>rgMeet(G2,"baibua",3),then:[B("flustered","…Someone standing beside me… Jao. I'll remember that, jao.")]},
    {t:"Ask about the Jin Long resort",fx:G2=>rgMeet(G2,"baibua",2),then:[B("sad","They want my family's riverside land to expand the resort, jao. Since we won't sell, they send people to cause trouble every week… our camp fights back every time, but I'm tired, jao."),B("happy","But now I've told you, my heart feels half as heavy, jao.")]},
    {t:"Suggest getting langsat first to clear her head",fx:G2=>rgMeet(G2,"baibua",2),then:[B("happy","Laplae langsat are the sweetest in the world, jao! I know a good stall. Let's go, jao!")]}]}),
   {n:"nar",t:"Baibua opens her father's ring notebook. The Uttaradit page really is the thickest. Between the tickets there's a dried bodhi leaf."},
   B("happy","Dad picked this bodhi leaf in front of the Tha Sao teachers' shrine, jao. He said you can fight anywhere, but you pay respect to the teachers here first."),
   ...rgIf(kati,[{n:"kati",f:"surprised",l:"casual",with:"baibua",t:"The Tha Sao teachers' shrine… it's in this town?"},B("happy","It is, jao. Come with me, Kati. I'll take you whenever we're free.")]),
   ...rgJealStep(G,"Baibua",0,"near"),
   ...book(G,"north")]};};
 RG_PROV.lampang=(G,D)=>{const opp=REGION.oppName(G,"lampang");return {
  meet:[{n:"nar",bg:"river",t:"Lampang in the morning. Brightly painted horse carriages trot along the road. One waits outside the hotel, and the girl beside the driver waves so hard her hat nearly flies off."},
   B("happy","Get in the carriage, jao! I booked two… you ride in the front one with me, jao, because the back one is… full."),
   ...rgProvTip(G,"lampang",[B("happy",`${opp} uses the Lampang Iron Horse Push Kick, jao. It hits as hard as a bucking horse.`),B("happy","But after the kick she's off balance for half a beat. Counter right then, jao.")],"Baibua")],
  body:[{n:"nar",t:"The carriage rolls past old wooden houses by the Wang River. The horse tosses its head, and Baibua flinches and grabs the manager's sleeve tight."},
   B("flustered","I… I'm a little scared of horses, jao. One ate my hat when I was little.",{choice:[
    {t:"\"Hold on if you like. You don't have to let go.\"",fx:G2=>rgMeet(G2,"baibua",3),then:[B("flustered","…Jao."),{n:"nar",t:"Baibua holds the sleeve until the carriage stops, then forgets to let go for another minute."}]},
    {t:"\"This horse is gentle. Look.\"",fx:G2=>rgMeet(G2,"baibua",2),then:[B("happy","…Oh. It really is looking at me, jao. What big eyes.")]},
    {t:"\"The northern champion is scared of horses?\"",fx:G2=>rgMeet(G2,"baibua",1),then:[B("pout","…Don't tell anyone, jao. Especially not Tabtim.")]}]}),
   {n:"nar",bg:"market",t:"The carriage stops at a rooster-bowl ceramics shop. Baibua picks bowls for so long that the driver falls asleep on his seat."},
   B("happy","Dad's rice bowl broke last month, jao. He used it for twenty years. I'm buying him a new one."),
   {n:"nar",t:"Baibua opens her father's ring notebook. The Lampang page has a winning ticket and his handwriting: \"Won, but my leg's hurt. The iron horse kicks hard.\""},
   B("sad","It was Dad's last ticket before he quit, jao… after that he stayed at the camp and taught only me."),
   ...rgJealStep(G,"Baibua",0,"near"),
   ...book(G,"north")]};};
 /* her night out, the first time in each province */
 RG_DATE.chiangrai=G=>[{n:"nar",bg:"night_north",t:"Eight o'clock sharp. The clock tower in the middle of Chiang Rai lights up and changes colour to music. Baibua tugs the manager's sleeve and they run to make it in time."},
   B("happy","Just in time, jao! The same man built this clock tower and Wat Rong Khun. The lights change colour every hour, jao."),
   B("flustered","Two years ago I watched it alone when I came here to fight… everyone around me was in pairs, jao.",{choice:[
    {t:"\"You didn't come alone this year.\"",fx:G2=>rgMeet(G2,"baibua",2),then:[B("flustered","…Jao. This year I didn't come alone."),{n:"nar",t:"The lights turn from gold to pink. Baibua watches the lights and won't look at the manager until the song ends."}]},
    {t:"Suggest waiting for the nine o'clock show",fx:G2=>rgMeet(G2,"baibua",3),then:[B("happy","Okay, jao! …While we wait, let's get khanom jeen nam ngiao first. I'm hungry.")]},
    {t:"Take a photo of the lights for her dad",fx:G2=>rgMeet(G2,"baibua",1),then:[B("happy","Good idea, jao. Dad loves pretty things… but he'll definitely ask who took it.")]}]})];
 RG_DATE.nan=G=>[{n:"nar",bg:"night_north",t:"Nan's Khuang Mueang night market. People eat on mats in front of Wat Phumin. Baibua has already spread a small mat, just big enough for two."},
   B("happy","I bought khao kab and sai ua already, jao. And this mat… it was the only small one left at the stall, jao. I didn't plan it."),
   {n:"nar",t:"A folk band plays salo and sueng fiddles while children dance in front of the hall. The whispering mural glows faintly on the wall.",choice:[
    {t:"Whisper in her ear: \"Thanks for bringing me.\"",fx:G2=>rgMeet(G2,"baibua",3),then:[{n:"nar",t:"The khao kab slips out of Baibua's hand."},B("flustered","…Manager! Right under that mural, jao! Everyone saw…")]},
    {t:"Ask about her grandmother",fx:G2=>rgMeet(G2,"baibua",2),then:[B("happy","Grandma taught me to weave, jao, but every cloth came out crooked. So she said I'd better go box instead.")]},
    {t:"Sit and listen to the music quietly",fx:G2=>rgMeet(G2,"baibua",2),then:[{n:"nar",t:"Three songs end. On the fourth, Baibua leans her head on the manager's shoulder and pretends to be asleep."}]}]}];
 RG_DATE.uttaradit=G=>[{n:"nar",bg:"night_north",t:"A rice-soup shop by the Nan River. Baibua orders two bowls of fish rice soup and slides a basket of langsat into the middle of the table."},
   B("sad","I've been practising for three days, jao, telling Dad I'll run the camp so he doesn't have to worry… but every time I see his face, the words won't come."),
   B("flustered","Could you pretend to be my dad, jao…? Just let me practise once.",{choice:[
    {t:"Put on a deep voice: \"Go on, child.\"",fx:G2=>rgMeet(G2,"baibua",3),then:[B("happy","Ha ha, Dad's voice isn't that deep, jao!"),B("happy","…Dad, jao, I'll look after Bua Tha Sao Camp myself. Rest your knee… I said it, jao! I said all of it!")]},
    {t:"\"Practise with me, and on the day I'll be standing next to you.\"",fx:G2=>rgMeet(G2,"baibua",3),then:[B("flustered","…Promise, jao? If someone is standing next to me, I can say it for sure.")]},
    {t:"\"Eat some langsat first. You'll be braver on a full stomach.\"",fx:G2=>rgMeet(G2,"baibua",1),then:[B("happy","Jao… I've eaten ten already and I'm still not brave enough.")]}]})];
 RG_DATE.lampang=G=>[{n:"nar",bg:"night_north",t:"Kad Kong Ta walking street by the Wang River. Old wooden shophouses glow yellow. Baibua holds her bag with the rooster bowl tight, as if it might break."},
   B("flustered","Could you carry this for me, jao…? It's not heavy. I just want a free hand for… for buying snacks, jao!",{choice:[
    {t:"Carry the bag and offer her your other hand",fx:G2=>rgMeet(G2,"baibua",3),then:[{n:"nar",t:"Baibua looks at the offered hand so long that a passer-by bumps her shoulder, then slowly takes hold of two fingertips."},B("flustered","…Two fingers first, jao.")]},
    {t:"Carry the bag and go buy snacks together",fx:G2=>rgMeet(G2,"baibua",2),then:[B("happy","Khao taen with watermelon syrup, jao! Lampang's best. I bought two bags, and one is yours.")]},
    {t:"\"Careful not to break the bowl.\"",fx:G2=>rgMeet(G2,"baibua",1),then:[B("pout","…Jao. I can carry it myself.")]}]})];
 /* her usual nights after that, in turn */
 RG_DATEP.baibua=[
  G=>[{n:"nar",bg:"night_north",t:"The walking street is crowded tonight. Baibua walks slowly so the manager can keep up."},B("flustered","If we get separated… you can hold on to my sleeve, jao."),{n:"nar",t:"Their hands almost bump a few times, but neither of them says anything."}],
  G=>[{n:"nar",bg:"fair",t:"The temple fair near the hotel has a balloon-dart stall. Baibua hits one balloon out of ten and wins a tiny elephant doll."},B("flustered","Take it, jao… this elephant looks like you when you're sleepy.")],
  G=>[{n:"nar",bg:"rooftop_nan",t:"On the hotel roof the cold wind blows hard and the sky is full of stars. Baibua unwinds her tin-jok scarf and wraps it around the manager."},B("happy","I feel the cold less than you, jao… I've lived up north my whole life."),{n:"nar",t:"Five minutes later Baibua sneezes twice, but she won't take the scarf back."}]];
}

/* ---------- Isan: Tabtim's somtam card — one stamp a province, the prize waits in Korat ---------- */
{const T=rgLine("tabtim");
 const card=(G)=>{const n=rgProvN(G,"isan");return n>=4?[T("happy","All four boxes! The prize is… a fifth mortar of som tam, made by Tabtim herself at home in Korat, when you come to Phimai for the cup."),T("happy","If you lose, Tabtim will still make it for you, but with thirty chillies, haha."),{n:"nar",t:"Tabtim's som tam card: all 4/4 boxes"}]
   :[{n:"nar",t:`Tabtim's som tam card: ${n}/4 boxes · the rest are waiting in other provinces`}];};
 RG_PROV.udon=(G,D)=>{const opp=REGION.oppName(G,"udon"),ploy=rgInT(G,"ploy");return {
  meet:[{n:"nar",bg:"boat",t:"Half past five in the morning. Tabtim has everyone meet at the Nong Han pier, where three small boats wait. Tabtim stands on a prow in a wide-brimmed hat, waving a paddle with both hands."},
   T("happy","How are you, Manager! Get in the boat quick. The red lotus sea only blooms in the morning. By late morning they all close."),
   ...rgProvTip(G,"udon",[T("happy",`${opp} uses the Red Lotus Bloom Kick. High and pretty like a lotus opening, but it opens slowly.`),T("happy","She always lifts her knee high before the kick. When you see the knee come up, step in and cut her off.")],"Tabtim")],
  body:[{n:"nar",t:"The boat glides into the middle of the lake. Red lotuses bloom across the water as far as the eye can see, with thin mist above them. Everyone falls silent at once."},
   T("happy","Pretty, right? Tabtim comes here every year with Mum."),
   {n:"nar",t:"Tabtim pulls a piece of card out of her waist pouch. Written in marker across the top: \"Four-Province Som Tam Card, Certified by Tabtim\", with four empty boxes."},
   T("happy","There are four belts, so there are four som tam shops! Every province we go to, Tabtim takes you to its best one. Fill all four boxes and… there's a prize.",{choice:[
    {t:"Ask what the prize is",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("flustered","Can't tell you! …Fill all four boxes first. No more questions.")]},
    {t:"Ask which shop is the first box",fx:G2=>rgMeet(G2,"tabtim",1),then:[T("happy","Tam sua at Auntie Nu's by the lake, piled with rice noodles.")]},
    {t:"\"I can't really handle spicy food.\"",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("happy","No problem! Tabtim will order mild… five chillies. Mild for Tabtim is five, haha.")]}]}),
   {n:"nar",bg:"somtam_stall",t:"Later that morning at Auntie Nu's stall by Nong Han, Tabtim stamps a mortar-shaped rubber stamp in the first box and writes in small letters: \"Spicy. Four and a half chillies.\""},
   T("sad","Dad used to bring Tabtim fishing here… before Tabtim gave up punching and switched to kicks."),
   T("happy","Hey! Why the long face? Keep eating. The first box means finishing the whole plate!"),
   ...rgIf(ploy,[{n:"ploy",with:"tabtim",f:"happy",l:"casual",t:"Tabtim… you're from a Korat heavy-punch family. Why switch to kicks?"},T("happy","Tabtim's legs are longer than her arms, Sister Ploy, haha. …Tabtim'll tell you later.")]),
   ...rgJealStep(G,"Tabtim",0,"near"),
   ...card(G)]};};
 RG_PROV.khonkaen=(G,D)=>{const opp=REGION.oppName(G,"khonkaen");return {
  meet:[{n:"nar",bg:"rg_northeast",t:"A giant dinosaur stands at the entrance to Khon Kaen. Tabtim stands under it holding up a paper sign: \"Welcome Sirichai Camp to Dinosaur Town\"."},
   T("happy","Manager! Khon Kaen has real dinosaurs! They dug up bones at Phu Wiang. Tabtim's going to kick as hard as a dinosaur's tail!"),
   ...rgProvTip(G,"khonkaen",[T("happy",`${opp} uses the Khon Kaen Silk-Loom Knee. Quick knees like a loom, weaving on and on until you run out of gas.`),T("happy","Don't stay in close for long. Come out and kick from range. She's weak outside.")],"Tabtim")],
  body:[{n:"nar",bg:"food",t:"Tabtim takes everyone to a Khao Suan Kwang grilled-chicken shop. Crispy-skinned chicken covers the table and the crab-and-pla-ra som tam comes by the tray."},
   T("happy","Box two on the card! This shop's crab and pla ra som tam gets five full chillies from Tabtim!"),
   {n:"nar",t:"While they eat, Tabtim's phone buzzes nonstop with messages from the family group chat."},
   T("happy","Tabtim's sibling sent a photo of silk. Mum wove a new piece to sell for the youngest one's tuition."),
   T("happy","Tabtim's the eldest sister to the little ones. Every baht of fight money goes to tuition, haha. That's why Tabtim only has this one jacket.",{choice:[
    {t:"\"You're an amazing big sister.\"",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("flustered","…Don't praise Tabtim like that! Tabtim's out of jokes now.")]},
    {t:"Offer to buy one of her mother's silks",fx:G2=>rgMeet(G2,"tabtim",3),then:[{n:"nar",t:"Tabtim goes quiet for the longest time since they met."},T("flustered","…Don't feel sorry for Tabtim. But if you really want one, Mum weaves beautifully. Tabtim will send it to you.")]},
    {t:"\"And what do you get for yourself?\"",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("sad","…"),T("happy","Tabtim gets to box! Boxing every day is enough for her.")]}]}),
   ...rgJealStep(G,"Tabtim",0,"near"),
   ...card(G)]};};
 RG_PROV.buriram=(G,D)=>{const opp=REGION.oppName(G,"buriram");return {
  meet:[{n:"nar",bg:"rg_northeast",t:"Phanom Rung sits on top of an old volcano. Afternoon light shines through its row of stone doorways. Tabtim waits on the naga staircase."},
   T("happy","Buriram! City of castles, city of football… and city of lightning."),
   ...rgProvTip(G,"buriram",[T("happy",`${opp} uses the Phanom Rung Lightning Punch. Fast and hard like lightning, but lightning never strikes the same place twice.`),T("happy","After her first punch she counts one-two before the next one. That's the gap. Kick right in.")],"Tabtim")],
  body:[T("happy","Did you know? Four times a year the sunlight shines through all fifteen doorways exactly. The ancients were great at maths."),
   T("happy","Tabtim's the same. In the ring she calculates every step. Outside it, she calculates nothing, haha."),
   T("sad","Tabtim's dad was a Korat heavy-punch champion… when Tabtim was twelve she chose kicks over punches, because of her long legs."),
   T("sad","Dad never said anything, but he's never come to watch Tabtim fight. Not once.",{choice:[
    {t:"\"Someday your dad will come and watch.\"",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("happy","…If that day comes, Tabtim will throw the most beautiful kick of her life.")]},
    {t:"\"Your kicks come from Korat too.\"",fx:G2=>rgMeet(G2,"tabtim",3),then:[T("surprised","…!"),T("flustered","If you talk like that, Tabtim's going to cry all over these naga stairs.")]},
    {t:"\"Just keep laughing.\"",fx:G2=>rgMeet(G2,"tabtim",1),then:[T("happy","Haha, Tabtim's good at that!")]}]}),
   {n:"nar",bg:"somtam_stall",t:"At a som tam stall next to the football stadium Tabtim stamps the third box and writes: \"Thai som tam with crab. Three chillies. Atmosphere ten out of ten.\""},
   ...rgJealStep(G,"Tabtim",0,"near"),
   ...card(G)]};};
 RG_PROV.ubon=(G,D)=>{const opp=REGION.oppName(G,"ubon");return {
  meet:[{n:"nar",bg:"mekong",t:"At Khong Chiam the muddy Mekong meets the blue Mun River in two colours. Tabtim waits on a raft at the water's edge."},
   T("happy","Ubon! Tabtim's been waiting longest for this one."),
   ...rgProvTip(G,"ubon",[T("happy",`${opp} uses the Candle Festival Elbow. Beautifully carved like a festival candle, but slow.`),T("happy","If she keeps walking forward, don't trade elbows. Back off and kick her legs until she can't walk.")],"Tabtim")],
  body:[T("happy","This two-coloured river: they meet but don't mix easily. They flow side by side for kilometres."),
   T("flustered","Tabtim thinks it's like two people… one loud, one quiet, but going the same way… oops, what did Tabtim just say? Forget it, forget it!",{choice:[
    {t:"\"The loud one is you. Who's the quiet one?\"",fx:G2=>rgMeet(G2,"tabtim",3),then:[T("flustered","…Not telling! That question's cheating!")]},
    {t:"\"Say that again? I didn't catch it.\"",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("pout","Not saying it again! …Tabtim only says that once a year.")]},
    {t:"Suggest a photo with the river",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("happy","Yes! Stand right on the line where the colours meet, one on each side… haha.")]}]}),
   {n:"nar",bg:"somtam_stall",t:"At a som tam stall by the Mun River in the evening, Tabtim eats half a plate, then takes out the card to stamp it."},
   ...rgJealStep(G,"Tabtim",0,"near"),
   ...card(G)]};};
 RG_DATE.udon=G=>[{n:"nar",bg:"night_isan",t:"That night a mor lam sing band plays behind the market. Tabtim pulls the manager by the hand through the crowd to the front of the stage."},
   T("happy","This band is the most fun in Udon! Can you dance? If not, no problem, Tabtim will teach you.",{choice:[
    {t:"Dance along with Tabtim",fx:G2=>rgMeet(G2,"tabtim",3),then:[{n:"nar",t:"The manager is off the beat on every move. Tabtim laughs so hard she sits down on the ground, but never lets go of the manager's hand."},T("happy","You dance like a robot! …Tabtim likes it.")]},
    {t:"Stand by the stage holding her water",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("happy","You're a manager even in front of a mor lam stage, haha. Pass the water, Tabtim's throat is dry.")]},
    {t:"Request a song for Tabtim",fx:G2=>rgMeet(G2,"tabtim",2),then:[{n:"nar",t:"The mor lam singer announces from the stage, \"This song is requested for the redhead down front!\" Tabtim's face goes redder than her hair."}]}]})];
 RG_DATE.khonkaen=G=>[{n:"nar",bg:"night_isan",t:"Bueng Kaen Nakhon lake in the evening, the path full of runners. Tabtim points at the track."},
   T("happy","Race you around the lake! Loser buys sticky rice and grilled pork!",{choice:[
    {t:"Run flat out",fx:G2=>rgMeet(G2,"tabtim",2),then:[{n:"nar",t:"The manager loses by a mile, but on the last stretch Tabtim runs back to jog alongside."},T("happy","You lose! …But Tabtim came back for you, so it doesn't count as a win, haha.")]},
    {t:"Suggest walking slowly and talking instead",fx:G2=>rgMeet(G2,"tabtim",3),then:[T("happy","Okay, okay, walking's fine… honestly Tabtim's legs are tired, she just didn't want to say.")]},
    {t:"Give up before the race starts",fx:G2=>rgMeet(G2,"tabtim",1),then:[T("pout","Cheater! …Then you're buying Tabtim ten grilled pork skewers.")]}]})];
 RG_DATE.buriram=G=>[{n:"nar",bg:"night_isan",t:"Tabtim takes the manager to sit in the empty stands of a small football pitch. Half the floodlights are still on."},
   T("happy","Tabtim likes open places. You can shout. Being loud is tiring too, you know. You have to shout it all out somewhere before you go home."),
   T("happy","You try shouting.",{choice:[
    {t:"Shout \"Tabtim is the best!\"",fx:G2=>rgMeet(G2,"tabtim",3),then:[T("flustered","…! Why are you shouting Tabtim's name! The groundskeeper heard you!")]},
    {t:"Shout a cheer for Sirichai Camp",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("happy","Haha, you really love your camp. Tabtim'll shout too: \"Long live Sirichai… but the Isan cup belongs to Tabtim!\"")]},
    {t:"\"I'd rather listen to you shout.\"",fx:G2=>rgMeet(G2,"tabtim",2),then:[{n:"nar",t:"Tabtim shouts until she's hoarse: her siblings' tuition, her aching knee, her dad. Then she turns and smiles as if nothing happened."},T("happy","All better! Let's go eat larb.")]}]})];
 RG_DATE.ubon=G=>[{n:"nar",bg:"night_isan",t:"Thung Si Mueang park at night. A giant intricately carved Buddhist Lent candle stands in the middle of the park. Tabtim is circling it for the third time."},
   T("happy","The carvers spend months on a candle like this. One slip and they start over."),
   T("flustered","Tabtim's impatient. She's never managed to carve a candle… but for someone Tabtim wanted to give it to, Tabtim thinks she could wait months too.",{choice:[
    {t:"\"Who are you waiting for?\"",fx:G2=>rgMeet(G2,"tabtim",3),then:[T("flustered","…You ask so straight! How is Tabtim supposed to answer that!")]},
    {t:"Buy her a small carved candle",fx:G2=>rgMeet(G2,"tabtim",3),then:[{n:"nar",t:"Tabtim holds the little candle in both hands all the way back and won't put it in her bag."}]},
    {t:"\"Being impatient's fine. Your kicks are fast in the ring.\"",fx:G2=>rgMeet(G2,"tabtim",1),then:[T("happy","Exactly! You understand Tabtim best, haha.")]}]})];
 RG_DATEP.tabtim=[
  G=>[{n:"nar",bg:"night_isan",t:"The som tam stall outside the hotel is still open. Tabtim orders three plates."},T("happy","This place is so spicy… hahaha, Tabtim's crying from the chillies."),{n:"nar",t:"Tabtim laughs loud enough for the whole stall to hear, but when you hand her a tissue she goes quiet for a moment."}],
  G=>[{n:"nar",bg:"night_isan",t:"At the karaoke bar outside the hotel, Tabtim belts out a luk thung song, then hands the manager the mic for the sweet part."},T("flustered","You sing this part! …The \"I miss you\" part. Tabtim can't sing it, too embarrassing.")],
  G=>[{n:"nar",bg:"night_isan",t:"At the night market Tabtim orders two pan-fried egg sets, finishes hers, and stares at the manager's."},T("happy","That fried egg is looking at Tabtim… it wants Tabtim to eat it, haha.")]];
}

/* ---------- South: Chaba picks one shell a province for her brother's wind chime ---------- */
{const C=rgLine("chaba");
 const chime=(G)=>{const n=rgProvN(G,"south");return n>=4?[C("happy","…All four."),C("flustered","I'll string it in Phuket. …Manager. Come help string it. When you come for the cup."),{n:"nar",t:"Chaba's seashell wind chime: all 4/4 shells"}]
   :[{n:"nar",t:`Chaba's seashell wind chime: ${n}/4 shells · the next one is waiting in another province`}];};
 RG_PROV.chumphon=(G,D)=>{const opp=REGION.oppName(G,"chumphon");return {
  meet:[{n:"nar",bg:"phuket_beach",t:"Thung Wua Laen beach in the morning. A faded sidecar motorbike is parked on the sand. Chaba squats at the water's edge and doesn't turn around until the camp van has stopped."},
   C("happy","…You're here. Chumphon. Gateway to the South."),
   ...rgProvTip(G,"chumphon",[C("happy",`${opp} uses the Swooping Gull Kick. …Swoops down from above. Fast.`),C("happy","…But after the swoop, she has to climb. When she climbs, go in.")],"Chaba")],
  body:[{n:"nar",t:"Chaba bends down and picks up an orange-pink shell, rinses it in the sea and holds it up to the sun."},
   C("happy","…For my brother."),
   C("happy","My brother can't leave home for long. Wherever I go, I bring back a shell. For a wind chime. In his window."),
   C("flustered","…Four provinces, four shells. Then I string them. …Help me look. Okay?",{choice:[
    {t:"Get down and help her search properly",fx:G2=>rgMeet(G2,"chaba",3),then:[{n:"nar",t:"Ten minutes later the manager holds out a lopsided heart-shaped shell. Chaba looks at it a long time, then puts it in her shirt pocket, not the shell bag."},C("flustered","…This one. Not for my brother.")]},
    {t:"\"Your brother will love it.\"",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","…Mm. He likes the sound of the sea.")]},
    {t:"\"Why not bring your brother along?\"",fx:G2=>rgMeet(G2,"chaba",1),then:[C("sad","…Someday. When his leg's better.")]}]}),
   {n:"nar",t:"Before they leave the beach, Chaba hands everyone a bunch of lady-finger bananas without a word, except when she hands one to the manager."},
   C("happy","…This bunch. Sweetest."),
   ...rgJealStep(G,"Chaba",0,"near"),
   ...chime(G)]};};
 RG_PROV.surat=(G,D)=>{const opp=REGION.oppName(G,"surat"),mali=rgInT(G,"mali");return {
  meet:[{n:"nar",bg:"market",t:"Mid-morning at the market on the Tapi River. Chaba stands at an oyster stall holding two bags of rongrien rambutans."},
   C("happy","…Surat. Chaiya's not far."),
   ...rgProvTip(G,"surat",[C("happy",`${opp} uses the Don Sak Oyster Elbow. …Closes up tight. Like an oyster.`),C("happy","…Wait for her to open up. When she throws the elbow, underneath is open.")],"Chaba")],
  body:[{n:"nar",t:"Chaba shucks big oysters for everyone, so fast the vendor turns to watch."},
   C("happy","…My brother taught me. As a kid."),
   ...rgIf(mali,[{n:"mali",with:"chaba",f:"happy",l:"casual",t:"You still shuck oysters as fast as ever, Chaba…"},C("happy","…Eat.")]),
   C("happy","…Can you shuck?",{choice:[
    {t:"Ask Chaba to open one for you",fx:G2=>rgMeet(G2,"chaba",3),then:[{n:"nar",t:"Chaba shucks the biggest one on the tray, squeezes lime, sprinkles fried shallots and sets it in front of the manager, all without once looking at their face."}]},
    {t:"Try shucking one yourself",fx:G2=>rgMeet(G2,"chaba",2),then:[{n:"nar",t:"The knife slips, and Chaba catches the manager's hand just in time."},C("flustered","…Clumsy. Don't. I'll do it.")]},
    {t:"Ask about her brother",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","…Best oyster shucker in the village. Still is. He can do it sitting down.")]}]}),
   {n:"nar",t:"One oyster shell is lined with rainbow mother-of-pearl. Chaba rinses it and wraps it in a tissue."},
   ...rgJealStep(G,"Chaba",0,"near"),
   ...chime(G)]};};
 RG_PROV.nakhonsi=(G,D)=>{const opp=REGION.oppName(G,"nakhonsi");return {
  meet:[{n:"nar",bg:"temple",t:"In front of Wat Phra Mahathat in Nakhon Si Thammarat, the white chedi with its golden spire towers into the sky. Chaba waits under a tree, as expressionless as ever."},
   C("happy","…Nakhon. Good curry rice. Eat first, talk later."),
   ...rgProvTip(G,"nakhonsi",[C("happy",`${opp} uses the Shadow Puppet Punch. …Moves a lot, fakes a lot, like working a puppet.`),C("happy","…Watch the feet, not the hands. Feet don't lie.")],"Chaba")],
  body:[{n:"nar",bg:"nangtalung",t:"That afternoon Chaba takes everyone to an old shadow-puppet house, where a craftsman is punching patterns into cowhide for a clown figure."},
   C("happy","…I like Ai Teng. Deadpan, never smiles, but the audience laughs.",{choice:[
    {t:"\"He's just like you.\"",fx:G2=>rgMeet(G2,"chaba",3),then:[C("flustered","…Not like me."),{n:"nar",t:"But on the way out of the shop, Chaba buys a small Ai Teng puppet and hands it to the manager."}]},
    {t:"Ask Chaba to try working a puppet",fx:G2=>rgMeet(G2,"chaba",2),then:[{n:"nar",t:"Chaba works the Ai Teng puppet and says in a deep southern voice, \"The Sirichai manager is not as handsome as Ai Teng.\" Everyone roars with laughter. Chaba's face doesn't move."}]},
    {t:"Buy a puppet for Chaba's brother",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","…My brother likes Ai Teng. He'll hang it next to the wind chime.")]}]}),
   {n:"nar",bg:"phuket_beach",t:"On the way back Chaba stops at a beach outside town, searches bent over for a long time, then holds up a tiger-striped shell."},
   ...rgJealStep(G,"Chaba",0,"near"),
   ...chime(G)]};};
 RG_PROV.songkhla=(G,D)=>{const opp=REGION.oppName(G,"songkhla");return {
  meet:[{n:"nar",bg:"sea",t:"Samila Beach at dusk. The golden mermaid statue combs her hair on a rock. Chaba stands beside it with her arms folded, just as expressionless."},
   C("happy","…Songkhla. Farthest one. Drive okay?"),
   ...rgProvTip(G,"songkhla",[C("happy",`${opp} uses the Samila Mermaid Kick. …Kick and back off, back off and kick. Like waves.`),C("happy","…Don't chase. Wait. The wave comes back on its own.")],"Chaba")],
  body:[C("happy","…People touch the mermaid's hair. For good grades."),
   C("flustered","…I touched it before my final-year exam. Failed.",{choice:[
    {t:"Burst out laughing",fx:G2=>rgMeet(G2,"chaba",2),then:[C("pout","…Funny, is it."),{n:"nar",t:"Chaba glares, but the corner of her mouth twitches."}]},
    {t:"\"Touch it again and wish to win every fight.\"",fx:G2=>rgMeet(G2,"chaba",3),then:[{n:"nar",t:"Chaba reaches out, touches the mermaid's hair, then turns to look back."},C("flustered","…Wished. For you too.")]},
    {t:"\"You failed, but you became the regional champion.\"",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","…Mm. Better.")]}]}),
   {n:"nar",t:"Chaba walks down to the water's edge, picks up a tiny white shell, and hands it to the manager to hold for now."},
   ...rgJealStep(G,"Chaba",0,"near"),
   ...chime(G)]};};
 RG_DATE.chumphon=G=>[{n:"nar",bg:"night_south",t:"Chumphon's river mouth at night. Squid boats light up the sea in green rows like a floating town. Chaba sits on the fish pier, legs dangling."},
   C("happy","…My brother used to go out on boats like that. I'd sit here waiting. Counting lights."),
   C("flustered","…Tonight. Count with me. Okay?",{choice:[
    {t:"Sit and count the lights together",fx:G2=>rgMeet(G2,"chaba",3),then:[{n:"nar",t:"One hundred and forty-two boats. Chaba falls asleep on the manager's shoulder at forty, and the manager counts the rest alone."}]},
    {t:"\"You miscounted. There are two over there.\"",fx:G2=>rgMeet(G2,"chaba",2),then:[C("pout","…Start over."),{n:"nar",t:"Chaba starts over three times, as if she miscounts on purpose."}]},
    {t:"Buy grilled squid to eat while you sit",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","…Tasty.")]}]})];
 RG_DATE.surat=G=>[{n:"nar",bg:"night_south",t:"The walking street along the Tapi River. Chaba passes a toy shop, stops at a round seal plushie for three seconds, then walks on as if nothing happened.",choice:[
    {t:"Go back and buy it for her",fx:G2=>rgMeet(G2,"chaba",3),then:[C("flustered","…Didn't want it."),{n:"nar",t:"But Chaba hugs the seal tight all the way to the hotel."}]},
    {t:"\"You like that one?\"",fx:G2=>rgMeet(G2,"chaba",2),then:[C("flustered","…No."),C("flustered","…A little.")]},
    {t:"Pretend you didn't see",fx:G2=>rgMeet(G2,"chaba",1),then:[{n:"nar",t:"Chaba looks back at the toy shop twice more before they reach the hotel."}]}]}];
 RG_DATE.nakhonsi=G=>[{n:"nar",bg:"night_south",t:"A late-night tea shop in Nakhon. The place is full of people watching football. Chaba orders two hot teas and a plate of roti mataba."},
   C("happy","…Tea shop. Southerners talk about everything here. Politics, boxing, dogs."),
   C("happy","…What should we talk about.",{choice:[
    {t:"\"You.\"",fx:G2=>rgMeet(G2,"chaba",3),then:[C("flustered","…About me. Nothing to tell."),{n:"nar",t:"But Chaba tells the longest story about herself since they met. Five whole sentences: her cat, her brother, the sea. Then she stops, red-faced."}]},
    {t:"\"Boxing.\"",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","…Okay. All night."),{n:"nar",t:"The two of them sketch fight plans on tissues until the table is covered."}]},
    {t:"\"We don't have to talk. Let's just sit.\"",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","…I like this.")]}]})];
 RG_DATE.songkhla=G=>[{n:"nar",bg:"night_south",t:"Songkhla old town at night. Old Chinese shophouses glow orange. Chaba stops in front of a mural of two children riding double on a motorbike."},
   C("happy","…Like me and my brother. When we were little."),
   C("flustered","…Take a photo. Me next to the painting.",{choice:[
    {t:"Take hers, then ask for one together",fx:G2=>rgMeet(G2,"chaba",3),then:[{n:"nar",t:"In the photo together Chaba stands half a step away, but as the shutter clicks she shifts in close."}]},
    {t:"Take photos from lots of angles",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","…This angle. Good. Sending it to my brother.")]},
    {t:"\"Smile a little.\"",fx:G2=>rgMeet(G2,"chaba",2),then:[{n:"nar",t:"Chaba smiles so wide her eyes crinkle, the first smile in any photo of her, then hurries to grab the phone to delete it. The manager won't let her."}]}]})];
 RG_DATEP.chaba=[
  G=>[{n:"nar",bg:"andaman",t:"The beach in front of the hotel. The sea is quiet at night, only the sound of waves."},C("happy","…The sea is pretty at night."),{n:"nar",t:"Chaba says nothing more, but she stays beside you until the tide reaches her ankles."}],
  G=>[{n:"nar",bg:"night_south",t:"Chaba takes the manager in her sidecar out to a cape past town to watch the moon rise from the sea."},C("happy","…No need to talk. Just watch."),{n:"nar",t:"The whole moon clears the water. Chaba glances over to check the manager is watching, then quickly looks away."}],
  G=>[{n:"nar",bg:"night_south",t:"At the roti stall outside the hotel, Chaba orders two plates of banana roti and puts both in front of the manager."},C("happy","…Eat it all. Too thin.")]];
}
/* ---------- Central: Alicia shoots one vlog episode a province ---------- */
{const A=rgLine("alicia");
 const vlog=(G)=>{const n=rgProvN(G,"central");return n>=4?[A("happy","That's all four episodes! The special episode… I'll shoot it in Ayutthaya, the day you come for the cup."),A("flustered","I'll turn the camera off for that one. It's an episode that won't go on the channel… with an audience of one."),{n:"nar",t:"Alicia's vlog \"Four Provinces with Sirichai Camp\": all 4/4 episodes"}]
   :[{n:"nar",t:`Alicia's vlog "Four Provinces with Sirichai Camp": episode ${n}/4 · the next episode is shot in the next province`}];};
 RG_PROV.lopburi=(G,D)=>{const opp=REGION.oppName(G,"lopburi");return {
  meet:[{n:"nar",bg:"rg_central",t:"Outside the Phra Kan shrine in Lopburi, Alicia stands with a camera on a gimbal and sunglasses on, two monkeys sitting on her shoulders."},
   A("happy","Welcome to Lopburi~ Don't laugh! The monkeys climbed up on their own. I did not plan for them to be part of the content!"),
   ...rgProvTip(G,"lopburi",[A("happy",`${opp} uses monkey fists, really good at feints. Fake left, fake right, like a monkey snatching things.`),A("happy","But she fakes three times before the real punch. Count in your head and slip on the third.")],"Alicia")],
  body:[A("happy","I have a new project: a vlog series, \"Four Provinces with Sirichai Camp\". One episode in every province we visit."),
   A("flustered","Not because I want to see you more often! The sponsors asked… the fans asked… everyone asked."),
   {n:"nar",t:"The monkey on Alicia's shoulder snatches her sunglasses and runs off up the prang.",choice:[
    {t:"Run and get her sunglasses back",fx:G2=>rgMeet(G2,"alicia",2),then:[{n:"nar",t:"The manager trades a bunch of bananas for the sunglasses. The monkey looks very pleased. Alicia looks more pleased."},A("flustered","…I'm keeping this scene to watch by myself. It's not going on the channel.")]},
    {t:"Film Alicia chasing the monkey",fx:G2=>rgMeet(G2,"alicia",2),then:[A("pout","Don't you dare post that! …If you do, credit me as the lead actress.")]},
    {t:"\"You look prettier without the sunglasses.\"",fx:G2=>rgMeet(G2,"alicia",3),then:[A("flustered","…! The live isn't on, is it? It's not on, right!")]}]},
   ...rgJealStep(G,"Alicia",0,"near"),
   ...vlog(G)]};};
 RG_PROV.suphan=(G,D)=>{const opp=REGION.oppName(G,"suphan");return {
  meet:[{n:"nar",bg:"rg_central",t:"On the viewing deck of the tall tower in the middle of Suphan, Alicia presses against the glass and points her camera at rice fields stretching to the horizon."},
   A("happy","Good morning! From up here you can see all of Suphan… this episode needs an epic opening."),
   ...rgProvTip(G,"suphan",[A("happy",`${opp} uses the Suphan Master's Kick. Straight from the textbook, never a miss.`),A("happy","But a textbook is a textbook. She kicks on the same beat every time. Once you catch the rhythm you can counter every kick.")],"Alicia")],
  body:[{n:"nar",bg:"market",t:"That afternoon at Sam Chuk, the hundred-year-old wooden market on the Tha Chin River, Alicia films the old coffee shop, the sweet shop, the barber, everything except herself."},
   A("sad","You know the most common comment on my channel? \"Pretty but can't fight.\" I train six hours a day, and people still write that."),
   A("sad","That's why I'd rather film other people.",{choice:[
    {t:"\"Then today I'll film you.\"",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"nar",t:"The manager follows Alicia through the market with the camera. She walks stiff as a robot for ten minutes, then slowly starts laughing on her own while biting into a hot pastry."},A("flustered","…I'm keeping this clip for myself. It's not going on the channel.")]},
    {t:"\"Nobody who's seen you fight for real would write that.\"",fx:G2=>rgMeet(G2,"alicia",2),then:[A("happy","…You talk like someone I've already punched.")]},
    {t:"\"Maybe read fewer comments.\"",fx:G2=>rgMeet(G2,"alicia",1),then:[A("pout","I know… but I can't. Comments are my job.")]}]}),
   ...rgJealStep(G,"Alicia",0,"near"),
   ...vlog(G)]};};
 RG_PROV.phetchaburi=(G,D)=>{const opp=REGION.oppName(G,"phetchaburi");return {
  meet:[{n:"nar",bg:"hill",t:"At the cable-car station up to Khao Wang, Alicia waits with five boxes of khanom mo kaeng stacked in her arms."},
   A("happy","Phetchaburi! The most famous khanom mo kaeng shop. You have to queue early… I didn't queue myself, my assistant did. …Okay, I queued. An hour and a half."),
   ...rgProvTip(G,"phetchaburi",[A("happy",`${opp} uses the Khao Wang Knee. Her knees come up high like climbing a hill. Very heavy.`),A("happy","She always grabs the neck first. The moment her hand touches your neck, push your elbow out. Don't wait.")],"Alicia")],
  body:[{n:"nar",t:"At the top of Khao Wang the wind blows hard, and all of Phetchaburi spreads below. Alicia sets up her camera, then puts it down without pressing record."},
   A("sad","Naka's people called this morning, asking about the league contract again. I said I was filming a vlog and hung up."),
   A("sad","Sometimes I wish I were just an ordinary boxer. Nobody knows me, and after training I come up the hill for sweets. No camera.",{choice:[
    {t:"\"There's no camera now.\"",fx:G2=>rgMeet(G2,"alicia",3),then:[A("flustered","…That's true."),{n:"nar",t:"Alicia takes a big bite of khanom mo kaeng, gets it on the corner of her mouth, and laughs without caring who sees."}]},
    {t:"\"People know you because you fight well.\"",fx:G2=>rgMeet(G2,"alicia",2),then:[A("happy","…You always say exactly what I want to hear, don't you.")]},
    {t:"Share the khanom mo kaeng",fx:G2=>rgMeet(G2,"alicia",2),then:[A("happy","That box is yours. Taro. I picked it for you… not because I remembered you like taro. Coincidence.")]}]}),
   ...rgJealStep(G,"Alicia",0,"near"),
   ...vlog(G)]};};
 RG_PROV.chanthaburi=(G,D)=>{const opp=REGION.oppName(G,"chanthaburi");return {
  meet:[{n:"nar",bg:"market",t:"Chanthaburi's gem market on a Saturday morning. Traders inspect stones all along the street. Alicia sits at a gem table with a tiny loupe like an expert."},
   A("happy","Today I'll teach everyone how to spot a real gem! …I can't, actually. But holding a loupe makes me look like I can."),
   ...rgProvTip(G,"chanthaburi",[A("happy",`${opp} uses the Mangosteen Shell Punch. Her guard is as tight as a mangosteen rind. Hard to crack.`),A("happy","Don't bother cracking the shell. Keep kicking her legs. However hard the shell is, the legs are still soft.")],"Alicia")],
  body:[{n:"nar",bg:"river",t:"That afternoon Alicia walks everyone through the Chanthaboon waterfront community. Old wooden houses line the river, and a big cathedral stands on the far bank."},
   A("happy","I came to a training camp here when I was fifteen. It was the first time someone told me I fought well, not that I was pretty."),
   A("flustered","…It was the mangosteen lady, ha ha. She watched me train every day and gave me a free bag of mangosteens.",{choice:[
    {t:"Go and look for that mangosteen seller together",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"nar",t:"The mangosteen stall is still in the same spot. The vendor recognises Alicia at once and shouts, \"It's little Heavy Hands!\" Alicia runs in and hugs her like a child."}]},
    {t:"\"I think you fight well too. Not just pretty.\"",fx:G2=>rgMeet(G2,"alicia",2),then:[A("pout","…Not pretty at all?"),A("flustered","Kidding! …Thank you.")]},
    {t:"Help her keep filming the vlog",fx:G2=>rgMeet(G2,"alicia",1),then:[A("happy","Sure! The light is lovely here. You stand over there… in the frame, too.")]}]}),
   ...rgJealStep(G,"Alicia",0,"near"),
   ...vlog(G)]};};
 RG_DATE.lopburi=G=>[{n:"nar",bg:"night_central",t:"A late-night café facing Phra Prang Sam Yot. Monkeys sleep in a row on the power lines like beads. Alicia turned her phone face down the moment she sat."},
   A("happy","No live tonight. No filming, no posting… I want to see how ordinary people go on dates."),
   A("flustered","…Not a date! I mean going out for coffee!",{choice:[
    {t:"\"Then ordinary people just sit and talk.\"",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"nar",t:"They talk until the café closes. Alicia doesn't touch her phone once."}]},
    {t:"\"It can be a date.\"",fx:G2=>rgMeet(G2,"alicia",3),then:[A("flustered","…! You said it, not me. Remember that.")]},
    {t:"Take a photo of the monkeys on the wires",fx:G2=>rgMeet(G2,"alicia",1),then:[A("pout","So now you're taking photos for me? …Fine. Send them to me.")]}]})];
 RG_DATE.suphan=G=>[{n:"nar",bg:"fair",t:"The Wat Pa Lelai temple fair is packed tonight. The Ferris wheel turns slowly. Alicia buys two tickets without asking."},
   {n:"nar",t:"The gondola stops right at the top. The wind is cool, and Alicia grips the rail tight."},
   A("flustered","I'm not scared of heights… I'm scared of getting stuck up here for a long time.",{choice:[
    {t:"Offer your hand",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"nar",t:"Alicia holds the hand tight all the way down, then lets go very fast and pretends to fix her hair."}]},
    {t:"Point out the lights of the whole town",fx:G2=>rgMeet(G2,"alicia",2),then:[A("happy","…It's beautiful. I'll remember it without a photo.")]},
    {t:"Rock the gondola to tease her",fx:G2=>rgMeet(G2,"alicia",1),then:[A("angry","…! When we get down you're getting one uppercut!")]}]})];
 RG_DATE.phetchaburi=G=>[{n:"nar",bg:"sea",t:"Cha-am beach at night. Seafood restaurants glow along the shore. Alicia carries her white boots and walks barefoot on the sand."},
   A("happy","These are the most expensive boots I own, and the most painful to wear… just like fame.",{choice:[
    {t:"\"I'll carry your boots, then.\"",fx:G2=>rgMeet(G2,"alicia",2),then:[A("happy","…Carrying a girl's shoes on the beach. If my viewers saw that, the whole channel would scream… lucky no one's watching.")]},
    {t:"Take your shoes off and walk barefoot with her",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"nar",t:"A wave washes up over both their ankles. Alicia lets out a small shriek, then laughs louder than she ever does on a live."}]},
    {t:"\"Fame is also how people see that you fight well.\"",fx:G2=>rgMeet(G2,"alicia",1),then:[A("happy","…You're such an optimist.")]}]})];
 RG_DATE.chanthaburi=G=>[{n:"nar",bg:"night_central",t:"At a sweet shop in an old wooden house on the Chanthaboon waterfront, Alicia orders two bags of kanom kai and sits unusually still."},
   A("happy","Can I ask you one thing? And you can't answer like a camp manager."),
   A("flustered","If I weren't a champion, with no channel and no viewers… would you still come walking with me?",{choice:[
    {t:"\"Of course.\"",fx:G2=>rgMeet(G2,"alicia",3),then:[A("flustered","…You answered too fast. You didn't even think."),A("happy","…But I like that you didn't think.")]},
    {t:"\"Of course. But I'd probably have to pay for the snacks myself.\"",fx:G2=>rgMeet(G2,"alicia",2),then:[A("happy","Ha ha, you… Fine. The kanom kai is on me.")]},
    {t:"\"Why do you ask?\"",fx:G2=>rgMeet(G2,"alicia",1),then:[A("pout","…I'm not asking anymore.")]}]})];
 RG_DATEP.alicia=[
  G=>[{n:"nar",bg:"night_central",t:"At a riverside café Alicia sits across the table, dressed up as if for an event."},A("happy","Don't get the wrong idea. I just wanted someone to walk with. The camera's off tonight…"),{n:"nar",t:"Alicia leaves her phone face down on the table all night. She never picks it up once."}],
  G=>[{n:"nar",bg:"night_central",t:"The mall downtown is still open. Alicia drags the manager into a clothes shop and holds shirts up against him one by one."},A("flustered","This one. Not because I like it. The colour just goes with my jacket.")],
  G=>[{n:"nar",bg:"night_central",t:"At an ice-cream shop by the river, Alicia takes twenty photos of her ice cream until it melts all over."},A("pout","Don't laugh! …You can help me eat it before it drips, if you like.")]];
}

/* ---------- v1.91.121 (Man): off-schedule fights — a champion's own trouble spills into a camp trip ----------
   2nd+ trip to her region (not the trip that first met her), first hotel night, once; before she joins the camp.
   Consecutive bouts, the player sends someone from the travelling party for each, no lingering injury; a loss or a retreat = try again on a later trip. */
if(typeof QK!=="undefined")Object.assign(QK,{
  jl1:{fst:"pressure",name:"Jin Long thug in a black leather jacket",sprite:"rg_jinlong1",lvl:-1,tilt:{punch:1.5,power:1,iq:-2,guard:-1,comp:-1},color:"#3c6e5a",grp:"gang"},
  jl2:{fst:"inside",name:"Hia Long's right hand",sprite:"rg_jinlong1",lvl:-.2,tilt:{punch:1,knee:1.5,power:1,iq:-1},color:"#2f5546",grp:"gang"},
  jl3:{fst:"power",name:"Hia Long, Jin Long gang boss",sprite:"rg_jinlong2",lvl:.6,tilt:{power:2,punch:1.5,dur:1,foot:-1},color:"#c9a227",grp:"gang"}});
const RG_SIDE={
 north:{cid:"baibua",bg:"camp_buatasao",ring:"bg_camp_buatasao.webp",title:"Off-schedule fight · Bua Tha Sao spa",
  foes:[{qk:"jl1",t:"I don't care which camp you are. I've kicked a lamppost in half."},{qk:"jl2",t:"Running out of fighters? Your next one's going to sleep too."},{qk:"jl3",t:"Those first two were soft. I'm not soft like them."}],
  between:["The next thug rolls up his sleeves and steps through the ropes.","Hia Long throws off his suit jacket and climbs into the ring himself."],
  intro:G=>[{n:"nar",t:"At dusk, just as everyone gets back to the hotel, the manager's phone rings. It's Baibua."},
   {n:"baibua",f:"sad",l:"casual",t:"Manager... the Jin Long thugs are at the spa again. A whole van of them."},
   {n:"baibua",f:"sad",l:"casual",t:"Dad's going to go out there even with his bad knee. I can't stop him."}],
  go:"\"Stay there. The camp is on its way.\"",no:"\"Everyone's exhausted tonight. I'm sorry.\"",
  noT:G=>[{n:"baibua",f:"sad",l:"casual",t:"...It's all right. I understand. A camp has to look after its own people first."},{n:"nar",t:"Baibua hangs up first. The shouting is still going on at her end."}],
  arrive:G=>[{n:"nar",bg:"camp_buatasao",t:"The camp van turns into the Bua Tha Sao lane while the sky is still red. Five or six men in black leather jackets stand around the massage shop's sign, sprayed over in red paint."},
   {n:"npc",who:"Jin Long thug",t:"Which boxing camp are you? This is none of your business."},
   {n:"baibua",f:"angry",l:"casual",t:"Our land isn't for sale! Whoever wants it can climb into the ring behind the camp and take it."},
   {n:"npc",who:"Hia Long",t:"Fine. Three bouts. Win them all and I'll back off for now. Lose one, and we come every night until your father signs."},
   {n:"coach",t:"The practice ring behind the camp will do. Whoever's ready, step up. Don't push it if you're too tired."}],
  win:G=>[{n:"nar",t:"Hia Long hits the canvas of the practice ring. His men haul him into the van in a hurry."},
   {n:"npc",who:"Hia Long",img:"hialong_angry",t:"Remember this! Sia Jin Long won't stop here!"},
   {n:"nar",t:"A phone lies beside the ring, its screen still lit. The latest message, from \"Sia Jin Long\": Make it bad enough that her father sells. Five thousand a night."},
   {n:"baibua",f:"surprised",l:"casual",t:"This is... proof the resort hired thugs!",choice:[
    {t:"Take photos of it, and go to the police together tomorrow morning",fx:G2=>{rgMeet(G2,"baibua",4);G2.region.side.north.how="police";},then:[{n:"baibua",f:"flustered",l:"casual",t:"Together...? Okay. I'll be waiting outside the station first thing."}]},
    {t:"Send it to the local press so the whole province knows",fx:G2=>{rgMeet(G2,"baibua",3);G2.region.side.north.how="news";},then:[{n:"baibua",f:"happy",l:"casual",t:"Let all of Chiang Mai know who caused the trouble… good. They'll be too ashamed to come back."}]}]},
   {n:"nar",t:"Baibua's father limps out of the house and gives a wai to everyone from the camp, one by one."},
   {n:"baibua",f:"happy",l:"casual",t:"Thank you, all of you... Sirichai Camp really came to help."}],
  lose:G=>[{n:"npc",who:"Hia Long",t:"Ha! So that's all a boxing camp's got. We'll be back tomorrow!"},
   {n:"baibua",f:"sad",l:"casual",t:"It's all right. Everyone's hurt already, go back and rest... you came to help, that's enough to make me happy."},
   {n:"coach",t:"Next time we're up north, we take it back."}],
  /* v1.91.126 (Man): the massage minigame, then Krerk's offer — she turns it down */
  after:(G,T,cb)=>{const ids=[...new Set(T.sideFought||[])];
   playScene([{n:"baibua",f:"sad",l:"casual",t:"Everyone's bruised all over... come into the spa first. I'll give you a massage."},
    {n:"baibua",f:"flustered",l:"casual",t:"Manager, help me, please. I'll teach you to find the sen lines. So many are hurt, my two hands can't keep up."}],()=>RG_MAS.open(ids,q=>playScene([
    {n:"baibua",f:q!=null&&q>=.6?"happy":"flustered",l:"casual",t:q!=null&&q>=.6?"You find the sen lines like you've done massage before... Mum would hire you for sure.":"A bit heavy-handed, but everyone's sleeping soundly now. Not bad."},
    {n:"nar",t:"Before the massage is even finished, a long black car pulls up outside the spa, its headlights cutting through the bamboo blinds."},
    {n:"nar",show:[{id:"npc:krerk"}],t:"Krerk Naka steps out of the back seat, his dark suit without a single crease."},
    {n:"npc",who:"Khun Krerk",t:"Forgive me for coming so late. I've known about the Jin Long resort since last month."},
    {n:"npc",who:"Khun Krerk",t:"Miss Baibua, if you sign with the Naka League, one phone call from me and tomorrow no one will dare touch this land again. The camp, the spa, your mother's lotus pond, all safe."},
    {n:"nar",show:[{id:"baibua",l:"casual"}],t:"Baibua grips the hem of her shirt and glances at the manager.",choice:[
     {t:"Say nothing and let Baibua decide",fx:G2=>rgMeet(G2,"baibua",2)},
     {t:"\"Our camp can help, without you having to trade anything\"",fx:G2=>rgMeet(G2,"baibua",3)}]},
    {n:"baibua",f:"happy",l:"casual",t:"Thank you, Mr. Krerk. But this is my home, and I'll fight for it myself... with the people who stood beside me tonight."},
    {n:"npc",who:"Khun Krerk",t:"I respect your answer."},
    {n:"npc",who:"Khun Krerk",t:"But remember, luck doesn't always side with good people... I know that better than anyone."},
    {n:"nar",show:[{id:"baibua",l:"casual"}],t:"The black car backs slowly out of the lane. Baibua stands still until its tail lights are gone, her hands still shaking."},
    {n:"baibua",f:"flustered",l:"casual",t:"I almost said yes... if you hadn't been standing right here."}],cb,{bg:"camp_buatasao",look:"casual"})),{bg:"camp_buatasao",look:"casual"});},
  /* the trouble ends: the evidence works, the resort backs off */
  done:(G,how)=>addMail(G,{kind:"letter",from:"Baibua",title:"News from Bua Tha Sao",body:how==="news"?
   "Manager,\n\nIt made the front page of the Chiang Mai paper: \"Resort hires thugs to harass village spa.\" The whole province is sharing it. Jinlong Resort apologised and withdrew its offer for the land.\n\nMum is sending free massage cards for the whole camp, good for life.\n\nBaibua":
   "Dear Manager,\n\nThe police called Sia Jin Long in for questioning. The messages on that phone were so clear he couldn't argue. This morning the resort sent a letter withdrawing its offer for our land.\n\nDad says that on the day you stood waiting with me outside the police station, he saw it from the car window... he smiled all day.\n\nBaibua"})}};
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
  tips:["Press with the breath. Breathe out, then press down.","This line runs up from the waist. Slowly, no need to rush.","Press on the line and hold, count one to three, the way Mum taught me."],
  draw(){const S=this.st,el=this.el();if(!S||!el)return;const f=G.F[S.ids[S.i]];
    if(S.phase==="intro"){el.innerHTML=`<div class="mbox px"><h2>Thai massage · Bua Tha Sao spa</h2>
      <div class="mhead"><img src="${faceSrc("baibua","happy")}" alt=""><span>${S.i===0?"The ring closes in on the point on the line. Tap right when it covers the point.":esc(this.tips[S.i%this.tips.length])}</span></div>
      <p class="center">Person ${S.i+1}/${S.ids.length} · <b>${esc(f.name)}</b> · fatigue ${Math.round(f.fatigue||0)}</p>
      <div class="mfoot roadbtns"><button class="btn primary" data-ms="go">Start massage ▸</button></div></div>`;
      el.onclick=e=>{const b=e.target.closest("[data-ms]");if(b&&b.dataset.ms==="go")this.start();else if(b&&b.dataset.ms==="end")this.close();};return;}
    if(S.phase==="play"){el.innerHTML=`<div class="mbox px"><div class="mhead"><img src="${faceSrc(f.id,"happy")}" alt=""><b>${esc(f.name)}</b><span style="margin-left:auto">Point <b id="msn">1</b>/${this.N}</span></div>
      <div class="mspa" id="msspa"><div class="mback"></div><div class="msen" style="left:40%"></div><div class="msen" style="left:60%"></div></div>
      <p class="mtip meta" id="mstip">${esc(this.tips[S.i%this.tips.length])}</p></div>`;return;}
    if(S.phase==="end"){const R=S.res;el.innerHTML=`<div class="mbox px"><h2>${R.q>=.8?"Just the right pressure!":R.q>=.5?"Not bad. Almost there.":"It's all right. Practise slowly."}</h2>
      <div class="mhead"><img src="${faceSrc("baibua",R.q>=.5?"happy":"flustered")}" alt=""><span>On the sen ${S.hit.p} · close ${S.hit.g} · Miss ${S.hit.m}</span></div>
      <p class="center">${R.lines.join("<br>")}</p><div class="mfoot roadbtns"><button class="btn primary" data-ms="end">Done ▸</button></div></div>`;}},
  start(){const S=this.st;S.phase="play";S.k=0;S.got={p:0,g:0,m:0};this.draw();const spa=document.getElementById("msspa");
    const P=[];for(let k=0;k<this.N;k++)P.push({x:k%2?60:40,y:24+k*11+(Math.random()*4-2)});S.pts=P;
    const DUR=1150-S.i*120;let k=0;const spawn=()=>{if(this.st!==S||S.phase!=="play")return;if(k>=this.N)return;this.point(spa,P[k],DUR,k);k++;if(k<this.N)S.to=setTimeout(spawn,DUR*.62);};spawn();},
  point(spa,p,DUR,k){const S=this.st,b=document.createElement("button");b.className="mpt";b.style.left=p.x+"%";b.style.top=p.y+"%";b.innerHTML="<i></i><b></b>";spa.appendChild(b);
    const t0=performance.now(),ring=b.querySelector("b");let done=false;
    const grade=(g)=>{if(done)return;done=true;b.classList.add(g);S.got[g]++;S.hit[g]++;const t=document.createElement("span");t.className="mpop";t.style.left=p.x+"%";t.style.top=p.y+"%";
      t.textContent=g==="p"?"On the sen!":g==="g"?"Close":"Miss";t.style.color=g==="p"?"#ffd34d":g==="g"?"#9bd36a":"#bbb";spa.appendChild(t);setTimeout(()=>t.remove(),600);
      AU.sfx&&AU.sfx(g==="m"?"miss":"ui");const n=document.getElementById("msn");if(n)n.textContent=Math.min(this.N,S.k+2);S.k++;if(S.k>=this.N)setTimeout(()=>this.patientDone(),550);};
    b.addEventListener("pointerdown",e=>{e.preventDefault();const d=Math.abs(performance.now()-t0-DUR);grade(d<110?"p":d<260?"g":"m");});
    const tick=()=>{if(done||this.st!==S)return;const u=(performance.now()-t0)/DUR;ring.style.transform=`scale(${Math.max(.36,2.4-2.04*u).toFixed(3)})`;if(u>1+260/DUR){grade("m");return;}requestAnimationFrame(tick);};tick();},
  patientDone(){const S=this.st;if(!S||S.phase!=="play")return;const q=(S.got.p+.6*S.got.g)/this.N;S.per.push({id:S.ids[S.i],q});S.i++;
    if(S.i<S.ids.length){S.phase="intro";this.draw();return;}this.finish();},
  finish(){const S=this.st,tot=S.per.length*this.N,q=(S.hit.p+.6*S.hit.g)/tot,lines=[];
    for(const P of S.per){const f=G.F[P.id];if(!f)continue;const fa=Math.round(8+16*P.q),mo=Math.round(2+4*P.q);f.fatigue=Math.max(0,(f.fatigue||0)-fa);f.morale=Math.min(100,(f.morale||0)+mo);lines.push(`${esc(f.name)} fatigue −${fa} · morale +${mo}`);}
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
  frame(inner){return `<div class="mbox px"><h2>${this.st.title||"Light Dad's bang fai"}</h2><div class="rhud"><span>Rocket <b>${Math.min(3,this.st.n+1)}</b>/3</span><span>Best <b>${this.st.best}</b> m</span><span>${this.st.who||"Brother Petch"} ${this.mk()} m</span></div>${inner}</div>`;},
  sky(extra){const h=this.mk()/340*100;return `<div class="rsky" id="rksky"><div class="rmark" style="bottom:${(8+h*.86).toFixed(1)}%">${this.st.who||"Brother Petch"} ${this.mk()} m</div>${extra||""}</div>`;},
  draw(){const S=this.st,el=this.el();if(!S||!el)return;
    if(S.phase==="intro"){el.innerHTML=this.frame(`<div class="mhead" style="display:flex;gap:8px;align-items:center"><img src="${faceSrc("tabtim","happy")}" alt="" style="width:40px;height:40px;image-rendering:pixelated"><span>While the rocket sways, tap when it's most upright, then tap again when the powder power is inside the gold box!</span></div>${this.sky(`<div class="rgauge"></div><div class="rpad"><i></i></div>`)}<button class="btn primary rbig" data-rk="go">Start ▸</button>`);return;}
    if(S.phase==="aim"||S.phase==="pow"){el.innerHTML=this.frame(`${this.sky(`<div class="rgauge"></div><div class="rpad" id="rkpad"><i></i></div>`)}
      <div class="rbar" id="rkbar"><u></u><b id="rkpow" style="width:0"></b></div><button class="btn primary rbig" data-rk="lock">${S.phase==="aim"?"Lock the angle!":"Light the fuse!"}</button>`);return;}
    if(S.phase==="fly"){const sh=S.shots[S.shots.length-1];el.innerHTML=this.frame(`${this.sky(`<div class="rfly" id="rkfly" style="transform:rotate(${sh.ang.toFixed(1)}deg)"></div>`)}
      <p class="center"><b>${sh.boom?"Packed too tight. The rocket burst halfway!":`${sh.h} m`}</b> · ${esc(sh.line)}</p><button class="btn primary rbig" data-rk="next">${S.n>=3?"See result ▸":"Next rocket ▸"}</button>`);
      requestAnimationFrame(()=>requestAnimationFrame(()=>{const f=document.getElementById("rkfly");if(f){const up=sh.boom?35:Math.min(96,sh.h/340*86);const dx=Math.tan(sh.ang*Math.PI/180)*up*3;f.style.transform=`translate(${dx.toFixed(0)}px,-${(up*3.4).toFixed(0)}px) rotate(${sh.ang.toFixed(1)}deg)`;}}));return;}
    if(S.phase==="end"){const ok=S.best>=this.mk();el.innerHTML=this.frame(`<h3 class="center">${ok?(this.st.who?"Target reached!":"Higher than Petch's!"):(this.st.who?"Not at the target yet":"Not as high as Petch's yet")}</h3><p class="center">${S.shots.map((s,i)=>`Rocket ${i+1}: ${s.boom?"burst":s.h+" m"}`).join(" · ")}</p><button class="btn primary rbig" data-rk="end">Back to the fair ▸</button>`);}},
  aim(){const S=this.st;S.phase="aim";this.draw();const t0=performance.now(),sp=1.6+S.n*.35;
    const tk=()=>{if(this.st!==S||S.phase!=="aim")return;S.ang=Math.sin((performance.now()-t0)/1000*sp*Math.PI)*38;const p=document.getElementById("rkpad");if(p)p.style.transform=`rotate(${S.ang.toFixed(1)}deg)`;requestAnimationFrame(tk);};tk();},
  lock(){const S=this.st;if(S.phase==="aim"){S.lockAng=S.ang;S.phase="pow";const pad=document.getElementById("rkpad");const btn=document.querySelector("#rgrkt [data-rk=lock]");if(btn)btn.textContent="Light the fuse!";
      const t0=performance.now(),sp=1.1+S.n*.25;const tk=()=>{if(this.st!==S||S.phase!=="pow")return;S.pow=(1-Math.cos((performance.now()-t0)/1000*sp*Math.PI))/2*100;const b=document.getElementById("rkpow");if(b)b.style.width=S.pow.toFixed(1)+"%";requestAnimationFrame(tk);};tk();return;}
    if(S.phase==="pow"){const a=Math.abs(S.lockAng),p=S.pow,boom=p>95;const pf=p<78?p/78*.8:p<=92?1:1-(p-92)/20;
      const h=boom?0:Math.round(330*Math.cos(a*Math.PI/180)**6*pf);
      const line=boom?"Black smoke blows across the whole ground. The crowd roars with laughter.":h>=this.mk()?"The whole fair cranes its neck to follow it.":h>=180?"A nice climb, but not all the way to the sky.":a>20?"It veers off over the rice fields. Villagers scatter.":"It barely gets off the ground before it gives out.";
      S.shots.push({ang:S.lockAng,pow:p,h,boom,line});S.best=Math.max(S.best,h);S.n++;S.phase="fly";AU.sfx&&AU.sfx(boom?"miss":h>=this.mk()?"level":"ui");this.draw();}},
  next(){const S=this.st;if(S.n>=3){S.phase="end";this.draw();return;}this.aim();},
  close(){const S=this.st,el=this.el();this.st=null;if(el)el.remove();if(S&&S.done)S.done(S.best);}};
if(typeof QK!=="undefined")Object.assign(QK,{
  wn1:{fst:"pressure",name:"Tank-top guy from the temple fair",sprite:"rg_chaytrae1",lvl:-1.1,tilt:{punch:1.5,power:1,iq:-2,guard:-1.5},color:"#c8283c",grp:"gang"},
  wn2:{fst:"power",name:"Tong, the rice-whisky heavy hitter",sprite:"rg_chaytrae1",lvl:-.3,tilt:{power:2,punch:1,dur:1,speed:-1,iq:-1},color:"#8a1f2a",grp:"gang"},
  wn3:{fst:"inside",name:"Seua Dang, three-time temple ring champion",sprite:"rg_chaytrae2",lvl:.5,tilt:{punch:1.5,knee:1.5,power:1,iq:-.5},color:"#5a1420",grp:"gang"}});
RG_SIDE.isan={cid:"tabtim",bg:"fair",ring:"bg_fair_fest.webp",title:"Off-schedule fight · temple fair ring",
  foes:[{qk:"wn1",t:"A girl in the temple ring? I'll go easy on you, sweetheart."},{qk:"wn2",t:"He just slipped. This one won't slip."},{qk:"wn3",t:"Three titles, and no woman has lasted a full round in front of me."}],
  between:["One of Seua Dang's boys kicks off his flip-flops and ducks through the ropes.","Seua Dang tosses away his glass and climbs into the ring himself. The whole fair gets to its feet."],
  intro:(G,D)=>[{n:"nar",t:"At dusk, a message from Tabtim pops up on the manager's phone: a photo of a boxing ring in the middle of a temple fair, coloured lights wound around the posts."},
   {n:"tabtim",f:"happy",l:"casual",t:`Manager! There's a temple fair tonight in ${D.name}. My brothers were invited to fight an exhibition. Come and have fun! I'm buying the grilled meatballs!`}],
  go:"\"Sure, I'll bring everyone\"",no:"\"I'll rest tonight\"",
  noT:G=>[{n:"tabtim",f:"pout",l:"casual",t:"Aww... it's okay. Next time. I'll save you a skewer."}],
  arrive:G=>[{n:"nar",bg:"fair",t:"The fair is so packed people bump shoulders. Mor lam sing blares from the far stage, and beside the boxing ring a crowd queues for photos with two big men."},
   {n:"tabtim",f:"happy",l:"casual",t:"That's Brother Petch and Brother Nil, my older brothers. They're more famous than me, ha ha."},
   {n:"npc",who:"Brother Petch",t:"...You came, Tabtim. So this is the Chiang Mai camp you told me about."},
   {n:"npc",who:"Brother Nil",t:"Bringing a girls' camp to the temple fair? This ring is for real boxing, Tabtim. Not for pretty kicks for people to photograph."},
   {n:"nar",t:"Nil wears a black jacket cut with neon-red lines, small scales running down the sleeves."},
   {n:"nar",t:"Before anyone can answer, five or six men in tank tops shove their way in. Their leader has a blotchy face and a glass of rice whisky in his hand."},
   {n:"npc",who:"Seua Dang",t:"Well, well. The Ruby of the Isan Plains, with a whole van of girl boxers. Women's boxing is just for show, right, Nil?"},
   {n:"npc",who:"Brother Nil",img:"nil_smirk",t:"He said it, not me."},
   {n:"tabtim",f:"angry",l:"casual",t:"...Brother Nil, you're just standing there laughing along with him?"},
   {n:"npc",who:"Temple ring announcer",img:"caster_shout",t:"Ladies and gentlemen! A special bout, off the programme: a women's camp from Chiang Mai takes on the temple-fair boys, three in a row! Let's hear it!"},
   {n:"coach",t:"Nobody's name is on the line. Just go up and fight so they can see. Whoever's ready, step up."}],
  win:G=>[{n:"nar",t:"Seua Dang lies flat on his back in the temple ring. The whole fair roars over the mor lam music. His boys haul him into a pickup and the whole gang tears off."},
   {n:"tabtim",f:"happy",l:"casual",t:"See that! Women's boxing is just a show, is it? Ha ha... Manager, thank you so much."},
   {n:"npc",who:"Brother Nil",t:"Beat some temple-fair drunks and now you think you're good?"},
   {n:"npc",who:"Brother Nil",img:"nil_smirk",t:"I've signed with the Naka League, Tabtim. Next year I'm on the international stage. And you'll still be kicking at temple fairs like this."},
   {n:"tabtim",f:"sad",l:"casual",t:"...The Naka League. When did you sign, Brother Nil? Does Dad know?"},
   {n:"npc",who:"Brother Nil",t:"Dad knows. He's happy for me. His son is going abroad."},
   {n:"nar",t:"Brother Nil disappears into the crowd. Tabtim stands still, the fair's coloured lights reflected in her eyes."}],
  lose:G=>[{n:"npc",who:"Seua Dang",t:"See? Women's boxing is just a show!"},{n:"npc",who:"Brother Nil",img:"nil_smirk",t:"Told you."},
   {n:"tabtim",f:"sad",l:"casual",t:"It's all right... everyone's hurt. I'm sorry I brought you into this."},{n:"coach",t:"Next time we're in Isan, that temple ring will still be there."}],
  after:(G,T,cb)=>playScene([
    {n:"nar",t:"As the fair thins out, Petch stops in front of Tabtim holding a bamboo rocket, hand-painted with a naga."},
    {n:"npc",who:"Brother Petch",t:"Dad's bang fai. His back's bad this year, he can't light it himself. He sent it with me."},
    {n:"npc",who:"Brother Petch",t:"Every year I light it for him. This year... Tabtim, you light it for Dad."},
    {n:"tabtim",f:"surprised",l:"casual",t:"Me...? Brother Petch, you're letting me light it..."},
    {n:"tabtim",f:"flustered",l:"casual",t:"Manager, help me aim, please. My hands are shaking all over."}],
   ()=>RG_RKT.open(best=>{const ok=best>=RG_RKT.MARK,S=G.region.side.isan;S.rkt=best;rgMeet(G,"tabtim",ok?4:2);save();
    playScene([
     {n:"nar",t:ok?`Dad's rocket shoots up ${best} metres, higher than any rocket at the fair that night. Cheers break out from every corner of the temple ground.`:`Dad's rocket climbs ${best} metres. Not as high as Petch's, but the whole temple ground still applauds.`},
     {n:"npc",who:"Brother Petch",t:ok?"Higher than mine, every year... your kicks too. I watched all night.":"A rocket that falls, you light again next year. Boxing's the same... your kicks tonight, I was watching."},
     {n:"npc",who:"Brother Petch",img:"phet_smile",t:"Dad still won't admit it. He's stubborn. But I'll tell him myself what I saw tonight."},
     {n:"tabtim",f:"sad",l:"casual",t:"...Brother Petch."},
     {n:"nar",t:"Petch ruffles Tabtim's hair once with his big hand, the way he probably hasn't since she was little, then walks back to their father at the pickup truck."},
     {n:"tabtim",f:"flustered",l:"casual",t:"Ha ha, I'm not crying. The rocket smoke got in my eyes.",choice:[
      {t:"Hand her a handkerchief without a word",fx:G2=>rgMeet(G2,"tabtim",3),then:[{n:"tabtim",f:"flustered",l:"casual",t:"...Really, it's the smoke. Just let me borrow it a moment."}]},
      {t:"\"Brother Nil will see it too, someday\"",fx:G2=>rgMeet(G2,"tabtim",2),then:[{n:"tabtim",f:"sad",l:"casual",t:"Brother Nil's gone far now, all the way to Naka... but if we ever meet in the ring, I'll kick so he sees it with his own eyes."}]}]}],cb,{bg:"fair",look:"casual"});}),{bg:"fair",look:"casual"}),
  done:(G)=>addMail(G,{kind:"letter",from:"Tabtim",title:"News from Tabtim's home",body:
   "Manager,\n\nBrother Petch posted the bang fai clip in the family LINE group, and the little ones flooded it with hearts.\n\nThen Dad called me for the first time in two years. He asked just one thing: \"Who was the one aiming the rocket with you?\"\n\nI said the manager of Sirichai Camp. Dad went quiet for a long time, then said, \"Tell him thank you.\"\n\nBrother Nil still hasn't answered my messages. I'll try again.\n\nTabtim"})};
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
    if(S.phase==="intro"){el.innerHTML=`<div class="mbox px"><h2>${S.storm?"Through the Rawai storm":"Lure the gang into the reef"}</h2><div style="display:flex;gap:8px;align-items:center"><img src="${faceSrc("chaba","happy")}" alt="" style="width:40px;height:40px;image-rendering:pixelated"><span>${S.storm?"...Heavy rain, and more rocks than last time. Talk me through it on the radio. We have to lure the speedboat out to the deep channel.":"...Left and right to dodge the rocks. When the wind comes, hit Sail. Our boat's light, it gets through the reef. Theirs is heavy, it can't."}</span></div>
      <p class="center meta">Keep your lead for ${this.tt()} seconds</p><div class="mfoot roadbtns"><button class="btn primary" data-sl="go">Set sail ▸</button></div></div>`;return;}
    if(S.phase==="play"){el.innerHTML=`<div class="mbox px"><div class="shud"><span>Gap</span><div class="sgap"><b id="slgap"></b></div><span><b id="slt">${this.tt()}</b> s</span></div>
      <canvas id="slcv" width="240" height="320"></canvas><div class="sbtn"><button class="btn" id="slL">◀ Left</button><button class="btn gust" data-sl="sail">Sail</button><button class="btn" id="slR">Right ▶</button></div></div>`;
      const hold=(id,d)=>{const b=document.getElementById(id);const on=e=>{e.preventDefault();S.dir=d;},off=()=>{if(S.dir===d)S.dir=0;};b.addEventListener("pointerdown",on);b.addEventListener("pointerup",off);b.addEventListener("pointerleave",off);b.addEventListener("pointercancel",off);};
      hold("slL",-1);hold("slR",1);return;}
    if(S.phase==="end"){el.innerHTML=`<div class="mbox px"><h2>${S.win?(S.storm?"You lured the speedboat out!":"The gang hit the reef!"):(S.storm?"The storm was too strong...":"The gang caught up...")}</h2><p class="center">${S.win?"The gang's speedboat smashed into the reef and wrecked its propeller, while Chaba's sailboat slipped through easily.":"The gang's boat caught up before the reef, but the marine police lights showed up at the edge of the bay just in time."}</p>
      <p class="center meta">Rocks hit ${S.hits} times · gusts caught ${S.gusts} times</p><div class="mfoot roadbtns"><button class="btn primary" data-sl="end">Next ▸</button></div></div>`;}},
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
    if(S.gust&&!S.gust.used){x.fillStyle="rgba(232,178,58,.35)";x.fillRect(0,S.gust.y-14,240,28);x.fillStyle="#ffe08a";x.font="bold 12px sans-serif";x.fillText("Wind!",96,S.gust.y+4);}
    for(const r of S.rocks){x.fillStyle=r.hit?"#5a5a5a":"#7a6a5a";x.fillRect(r.x-r.r,r.y-r.r*.7,r.r*2,r.r*1.4);x.fillStyle="#cfe9f2";x.fillRect(r.x-r.r,r.y+r.r*.6,r.r*2,2);}
    x.fillStyle="#f2efe6";x.fillRect(S.x-5,240,10,30);x.fillStyle=S.boost>0?"#ffe08a":"#e8e2d0";x.beginPath();x.moveTo(S.x,214);x.lineTo(S.x+16,252);x.lineTo(S.x,252);x.fill();x.fillStyle="#c0392b";x.fillRect(S.x-7,268,14,4);
    const py=274+Math.max(0,S.gap)*1.1;if(py<320){x.fillStyle="#222";x.fillRect(S.x-12,py,24,26);x.fillStyle="#e33";x.fillRect(S.x-12,py,24,4);x.fillStyle="#cfe9f2";x.fillRect(S.x-14,py+26,28,3);}},
  finish(win){const S=this.st;if(S.phase!=="play")return;S.phase="end";S.win=win;AU.sfx&&AU.sfx(win?"level":"ui");this.draw();},
  close(){const S=this.st,el=this.el();this.st=null;if(el)el.remove();if(S&&S.done)S.done(!!S.win);}};
if(typeof QK!=="undefined")Object.assign(QK,{
  ru1:{fst:"pressure",name:"White Bear bar bouncer",sprite:"rg_russian1",lvl:-.9,tilt:{punch:1.5,power:1.5,iq:-2,foot:-1},color:"#4a6fa5",grp:"gang"},
  ru2:{fst:"inside",name:"Dima, the White Bear's right hand",sprite:"rg_russian1",lvl:-.1,tilt:{clinch:1.5,power:1.5,dur:1,speed:-1},color:"#33507a",grp:"gang"},
  ru3:{fst:"power",name:"Boris, owner of the White Bear bar",sprite:"rg_russian2",lvl:.7,tilt:{power:2.5,punch:1.5,dur:1.5,foot:-1.5},color:"#d8d8e0",grp:"gang"}});
RG_SIDE.south={cid:"chaba",bg:"pier_south",ring:"bg_pier_south.webp",title:"Off-schedule fight · the pier",
  foes:[{qk:"ru1",t:"This shop pays every month. Don't pay this month, and you pay some other way."},{qk:"ru2",t:"Muay Thai, huh? There are no ropes to lean on out on the pier."},{qk:"ru3",t:"This pier has been mine for five years. A little women's camp thinks it can take it?"}],
  between:["Another guard takes off a gold watch, sets it on a fish crate, and steps into the circle.","Boris drapes his long coat over a fish crate, pushes up his sleeves to show a white bear tattoo, and steps down himself."],
  intro:(G,D)=>[{n:"nar",t:"That evening an unknown number calls the manager's phone. Three seconds of silence on the line."},
   {n:"chaba",f:"sad",l:"casual",t:`…It's Chaba. My aunt's seafood restaurant in ${D.name}, the White Bear bar's men are collecting protection money again.`},
   {n:"chaba",f:"sad",l:"casual",t:"My brother came down to help my aunt mind the shop. He's alone tonight, in his wheelchair. …I don't want to ask. But I'm asking."}],
  go:"\"Send me the address. We're coming now.\"",no:"\"Everyone's spent tonight. I'm sorry.\"",
  noT:G=>[{n:"chaba",f:"sad",l:"casual",t:"...Okay. It's fine. Chaba will go alone."},{n:"nar",t:"The line goes dead before anyone can say goodbye."}],
  arrive:G=>[{n:"nar",bg:"pier_south",t:"A seafood restaurant by the pier, tables knocked over. Three big men stand around Chaba's brother's wheelchair."},
   {n:"npc",who:"Boris",t:"Protection's doubled this month. Every shop in the network. Don't pay, and your family's fishing boats never leave the pier again."},
   {n:"chaba",f:"angry",l:"casual",t:"...Get out of the shop."},
   {n:"npc",who:"Chaba's brother",img:"chaba_bro_sad",t:"Chaba, don't... just pay. I don't want you hurt too."},
   {n:"chaba",f:"angry",l:"casual",t:"Not paying. From today, not one baht."},
   {n:"npc",who:"Boris",t:"Then let's settle it like boxers. Out on the pier. Three of you. Win them all and I never set foot in this shop again. Lose one, and you pay double all year."},
   {n:"coach",t:"No ropes, no referee. Watch the slippery floor. Whoever's ready, go."}],
  win:G=>[{n:"nar",t:"Boris falls onto a pile of nets beside the fish crates. His two men help each other run to the black speedboat at the end of the pier."},
   {n:"npc",who:"Boris",t:"It's not over! Tonight your family won't have a single fishing boat left!"},
   {n:"nar",t:"The speedboat's engine roars. Its bow swings toward the moorings where Chaba's family's fishing boats are tied."},
   {n:"chaba",f:"angry",l:"casual",t:"...Manager, get on the sailboat, quick. Chaba will lure him into the reef."}],
  lose:G=>[{n:"npc",who:"Boris",t:"Double, all year. Remember it."},{n:"npc",who:"Chaba's brother",img:"chaba_bro_sad",t:"It's okay. It's okay, Chaba..."},
   {n:"chaba",f:"sad",l:"casual",t:"...Sorry. For dragging everyone into getting hurt."},{n:"coach",t:"Next time we're down south, we take this pier back."}],
  after:(G,T,cb)=>RG_SAIL.open(won=>{const S=G.region.side.south;S.sail=won?1:0;rgMeet(G,"chaba",won?4:2);save();
   playScene([
    {n:"nar",bg:"sea",t:won?"Boris's speedboat slams into the reef, its propeller shattering, just as the marine police lights come in from the mouth of the bay.":"Boris's speedboat swings round and closes in, but the marine police lights come in from the mouth of the bay before he can do anything."},
    {n:"chaba",f:"happy",l:"casual",t:won?"...Good wind, steady hands. You were born for sailing.":"...Close. But we made it. Chaba's sailboat never loses to the sea."},
    {n:"nar",bg:"pier_south",t:"Back on shore, the owners of several restaurants in the network are waiting on the pier. Every one of them saw tonight's fight."},
    {n:"npc",who:"Auntie who runs the curry shop",t:"The White Bear bar has squeezed every shop for five years and nobody dared speak... if a young girl can be brave, so can I."},
    {n:"chaba",f:"sad",l:"casual",t:"...But if we stop paying one shop at a time, they'll come for us one shop at a time.",choice:[
     {t:"\"Every restaurant in the network refuses together, and you all report to the marine police together\"",fx:G2=>{rgMeet(G2,"chaba",3);G2.region.side.south.how="all";},then:[{n:"nar",t:"The owners look at each other one by one, then nod one by one, until every one of them has."},{n:"chaba",f:"flustered",l:"casual",t:"...Every shop at once. Why didn't Chaba think of that."}]},
     {t:"\"Put tonight's fight on the camp live, so the whole south knows\"",fx:G2=>{rgMeet(G2,"chaba",2);G2.region.side.south.how="live";},then:[{n:"nar",t:"The clip of the fight on the pier is shared across the whole south before midnight."},{n:"chaba",f:"happy",l:"casual",t:"...Famous now. Nobody'll dare come again."}]}]},
    {n:"npc",who:"Chaba's brother",t:"Chaba's never brought anyone home before, Manager... thank you for looking after my little sister."},
    {n:"chaba",f:"flustered",l:"casual",t:"...Brother. Talks too much."}],cb,{bg:"sea",look:"casual"});}),
  done:(G,how)=>addMail(G,{kind:"letter",from:"Chaba",title:"...From the pier",body:how==="live"?
   "Manager\n\nThe pier clip has three million views.\n\nThe White Bear bar is closed. The marine police check every night.\n\nMy brother reads the comments every day. Smiles all day.\n\n...Thanks.\n\nChaba":
   "Manager\n\nEvery restaurant in the network across the south refused at the same time, and reported to the marine police at the same time.\n\nThe White Bear bar is closed. Boris was arrested at the pier.\n\nMum says any restaurant in the network, you eat free for life.\n\n...Thanks.\n\nChaba"})};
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
  hate:["Pretty, but can't fight","Why is an idol boxing?","Just sing, stay out of boxing","All looks, nothing else","Feel sorry for the sponsor"],
  cheer:[["Mabelle","Go Alicia!! We ride together!","m"],["Minnie","Whoever's dissing my friend gets dunked on!","m"],["Fan","Such a good voice","c"],["Fan","A real Muay Thai princess","c"],["Fan","Thank you for still singing for us","c"],["Mabelle","Sportygal never leaves anyone behind!","m"]],
  open(done){this.css();let el=this.el();if(!el){el=document.createElement("div");el.id="rgsing";el.className="mgame";document.body.appendChild(el);}
    this.st={phase:"intro",done};this.draw();
    el.onclick=e=>{const b=e.target.closest("[data-sg]");if(!b)return;const a=b.dataset.sg;if(a==="go")this.start();else if(a==="end")this.close();};
    if(!this.keyH){this.keyH=e=>{const S=this.st;if(!S||S.phase!=="play"||e.repeat)return;const k=e.key.toLowerCase();if(k==="f"||k==="arrowleft")this.tap(0);else if(k==="j"||k==="arrowright")this.tap(1);};document.addEventListener("keydown",this.keyH);}},
  draw(){const S=this.st,el=this.el();if(!S||!el)return;
    if(S.phase==="intro"){el.innerHTML=`<div class="mbox px"><h2>Sportygal live · duet with Alicia</h2><div style="display:flex;gap:8px;align-items:center"><img src="${faceSrc("alicia","sad")}" alt="" style="width:40px;height:40px;image-rendering:pixelated"><span>...Keep the rhythm for me. Tap left or right as each note reaches the line. If you don't slip, I won't either.</span></div><div class="mfoot roadbtns"><button class="btn primary" data-sg="go">Go live ▸</button></div></div>`;return;}
    if(S.phase==="play"){el.innerHTML=`<div class="mbox px"><div class="shud"><span>LIVE <b id="sgv">0</b> viewers</span><span>Combo <b id="sgc">0</b></span></div>
      <div class="sgrid"><canvas id="sgcv" width="160" height="214"></canvas><div class="sfeed" id="sgfeed"></div></div>
      <div class="sbtns"><button class="btn" id="sg0">Left</button><button class="btn" id="sg1">Right</button></div></div>`;
      for(const i of [0,1]){const b=document.getElementById("sg"+i);b.addEventListener("pointerdown",e=>{e.preventDefault();this.tap(i);});}return;}
    if(S.phase==="end"){const q=S.q;el.innerHTML=`<div class="mbox px"><h2>${q>=.8?"The best live of the year!":q>=.5?"Song finished":"Voice shaking, but she sang to the end"}</h2><p class="center">Perfect ${S.p} · Great ${S.g} · slipped ${S.m} · best combo ${S.best}</p><p class="center">Peak viewers ${S.peak.toLocaleString()} viewers</p><div class="mfoot roadbtns"><button class="btn primary" data-sg="end">End live ▸</button></div></div>`;}},
  start(){const S=this.st,notes=[];let t=1.4;for(let i=0;i<this.N;i++){notes.push({t,l:Math.random()<.5?0:1});t+=i%7===6?.9:(.42+Math.random()*.28);}
    Object.assign(S,{phase:"play",notes,t0:performance.now(),p:0,g:0,m:0,combo:0,best:0,view:1200,peak:1200,feedN:0});this.draw();
    for(let i=0;i<2;i++)this.feed(this.hate[i],"h","Comment");
    const loop=()=>{if(this.st!==S||S.phase!=="play")return;const now=(performance.now()-S.t0)/1000;
      for(const n of S.notes)if(!n.done&&now-n.t>.22){n.done=1;this.grade("m");}
      this.paint(now);if(S.notes.every(n=>n.done)){setTimeout(()=>this.finish(),500);return;}requestAnimationFrame(loop);};requestAnimationFrame(loop);},
  tap(l){const S=this.st;if(!S||S.phase!=="play")return;const now=(performance.now()-S.t0)/1000;let best=null;
    for(const n of S.notes)if(!n.done&&n.l===l&&Math.abs(n.t-now)<.3&&(!best||Math.abs(n.t-now)<Math.abs(best.t-now)))best=n;
    if(!best)return;best.done=1;const d=Math.abs(best.t-now);this.grade(d<.09?"p":"g");},
  grade(k){const S=this.st;S[k]++;if(k==="m"){S.combo=0;S.view=Math.max(300,S.view-180);this.feed(this.hate[S.m%this.hate.length],"h","Comment");AU.sfx&&AU.sfx("miss");}
    else{S.combo++;S.best=Math.max(S.best,S.combo);S.view+=k==="p"?260:140;if(S.combo%4===0){const c=this.cheer[(S.combo/4-1)%this.cheer.length];this.feed(c[1],c[2],c[0]);}}
    S.peak=Math.max(S.peak,S.view);const v=document.getElementById("sgv");if(v)v.textContent=S.view.toLocaleString();const c=document.getElementById("sgc");if(c)c.textContent=S.combo;},
  feed(t,cls,who){const f=document.getElementById("sgfeed");if(!f)return;const p=document.createElement("p");p.className=cls;p.innerHTML=`<b>${esc(who)}</b> ${esc(t)}`;f.appendChild(p);while(f.children.length>9)f.firstChild.remove();},
  paint(now){const c=document.getElementById("sgcv");if(!c)return;const x=c.getContext("2d");x.fillStyle="#1a1030";x.fillRect(0,0,160,214);
    x.fillStyle="#2a1a48";x.fillRect(78,0,4,214);x.fillStyle="#ea5aa0";x.fillRect(0,184,160,4);
    for(const n of this.st.notes){if(n.done)continue;const y=184-(n.t-now)*150;if(y<-12||y>214)continue;const xx=n.l?120:40;x.fillStyle=n.l?"#9be0ff":"#ffd34d";x.fillRect(xx-14,y-6,28,12);x.fillStyle="#fff";x.fillRect(xx-14,y-6,28,2);}},
  finish(){const S=this.st;if(S.phase!=="play")return;S.q=(S.p+.6*S.g)/this.N;S.phase="end";AU.sfx&&AU.sfx(S.q>=.8?"level":"ui");this.draw();},
  close(){const S=this.st,el=this.el();this.st=null;if(el)el.remove();if(S&&S.done)S.done(S.q||0);}};
if(typeof QK!=="undefined")Object.assign(QK,{
  ss1:{fst:"pressure",name:"Sasaeng fan with a lightstick",sprite:"rg_sasaeng1",lvl:-1.2,tilt:{speed:1.5,stamina:1,power:-1,iq:-2},color:"#ea5aa0",grp:"gang"},
  ss2:{fst:"footwork",name:"Long-lens sneak photographer",sprite:"rg_sasaeng1",lvl:-.4,tilt:{speed:2,foot:1.5,power:-1,guard:-1},color:"#7a4ab0",grp:"gang"},
  ss3:{fst:"counter",name:"Sasaeng fan club leader, former amateur boxer",sprite:"rg_sasaeng2",lvl:.5,tilt:{counter:1.5,punch:1.5,iq:.5},color:"#3a1f5a",grp:"gang"}});
RG_SIDE.central={cid:"alicia",bg:"tvstudio",ring:"bg_tvstudio.webp",title:"Off-schedule fight · backstage at the concert",
  foes:[{qk:"ss1",t:"Alicia belongs to her fans! Not to some boxing camp!"},{qk:"ss2",t:"One photo, just one photo. Get out of the way!"},{qk:"ss3",t:"I've followed her for three years. Every concert, every fight... where did your camp even come from?"}],
  between:["Another fan raises a long-lens camera, shooting nonstop as he pushes forward.","The fan-club leader zips her pink hoodie all the way up, pushes her glasses back, and raises a guard like someone who's boxed before."],
  intro:(G,D)=>[{n:"nar",t:"At ten at night a voice message from Alicia pops up on the manager's phone, loud noise in the background."},
   {n:"alicia",f:"sad",l:"casual",t:`Manager... Sportygal has a mini concert tonight in ${D.name}. A sasaeng fan group has followed me since Lopburi. Last night someone was waiting outside my hotel room.`},
   {n:"alicia",f:"flustered",l:"casual",t:"The event has two guards... I'm not asking you to come. Just telling you, in case you're free."}],
  go:"\"Send the location. We're on our way.\"",no:"\"Get more security. Our camp really can't tonight.\"",
  noT:G=>[{n:"alicia",f:"pout",l:"casual",t:"...It's fine. I'm used to it."}],
  arrive:G=>[{n:"nar",bg:"tvstudio",t:"Backstage, green-and-gold Naka Energy Drink banners line the whole corridor. The back door has been pushed ajar by a crowd with lightsticks and long-lens cameras."},
   {n:"npc",who:"Mabelle",t:"You're the manager of Sirichai Camp, right? Perfect timing. Our two guards can't hold them anymore."},
   {n:"npc",who:"Minnie",t:"Alicia's in the dressing room. She's locked the door and won't come out."},
   {n:"npc",who:"Sasaeng fan club leader",t:"Open the door! Alicia promised on her live she'd meet the fans!"},
   {n:"alicia",f:"angry",l:"casual",t:"I promised to meet fans, not to let people storm my dressing room! ...Manager? You actually came?"},
   {n:"coach",t:"The hallway's narrow. No need for a show. Just get them away from that door. Whoever's ready, go."}],
  win:G=>[{n:"nar",t:"The fan club leader slumps against the wall. Event security arrives with the tourist police, and the sasaeng group is led out the back door one by one."},
   {n:"npc",who:"Minnie",t:"All clear! ...Wow, Sirichai Camp is the real deal."},
   {n:"nar",show:[{id:"alicia",l:"casual"}],t:"The dressing-room door opens. Alicia sits in front of the mirror, hands shaking, mascara smudged."},
   {n:"npc",who:"Mr. Krit, personal manager",t:"Live in ten minutes, Alicia. Naka Energy Drink wants to open the live with that fight clip. The views will go through the roof."},
   {n:"alicia",f:"sad",l:"casual",t:"...I can't sing, Manager. My voice won't come."},
   {n:"alicia",f:"sad",l:"casual",t:"Everyone wants the princess on camera. Nobody wants the one who fights... some days I forget why I fight at all."}],
  lose:G=>[{n:"npc",who:"Sasaeng fan club leader",t:"See? A boxing camp can't stop me!"},{n:"npc",who:"Mabelle",t:"Security's here! Everyone, back off!"},
   {n:"alicia",f:"sad",l:"casual",t:"...Thank you for coming. I'm cancelling tonight's live."},{n:"coach",t:"Next time we're in the central region, nobody gets near that door again."}],
  after:(G,T,cb)=>playScene([
    {n:"nar",t:"Mabelle and Minnie sit down on either side of Alicia. The manager leans against the door.",choice:[
     {t:"\"You fight because you want to. I've seen it since your first fight\"",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"alicia",f:"flustered",l:"casual",t:"...My first fight. You remember it?"}]},
     {t:"\"Tonight, sing for yourself, not for the sponsor\"",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"alicia",f:"happy",l:"casual",t:"...For myself. I haven't done that in a long time."}]}]},
    {n:"npc",who:"Mabelle",t:"Sportygal always goes on stage together. Nobody sings alone."},
    {n:"npc",who:"Minnie",img:"minnie_smirk",t:"And the camp manager can keep a beat too, right?"},
    {n:"alicia",f:"flustered",l:"casual",t:"...Keep the rhythm for me. If you don't slip, I won't either."}],
   ()=>RG_SING.open(q=>{const S=G.region.side.central;S.sing=+(q||0).toFixed(2);rgMeet(G,"alicia",q>=.6?4:2);save();
    playScene([
     {n:"nar",bg:"tvstudio",t:q>=.6?"The song ends. The live comments turn into a flood of pink hearts, too many to read.":"Alicia's voice shakes through two verses, but she sings to the end, Mabelle and Minnie with their arms around her shoulders."},
     {n:"npc",who:"Mr. Krit, personal manager",t:"Great! Now upload the backstage fight clip like the sponsor asked. Naka pays us a year..."},
     {n:"alicia",f:"happy",l:"casual",t:"No."},
     {n:"alicia",f:"happy",l:"casual",t:"That clip is people from Sirichai Camp getting hurt protecting me. It's not content. From tonight, I choose what goes on camera."},
     {n:"npc",who:"Mr. Krit, personal manager",img:"krit_panic",t:"Alicia, the Naka contract doesn't say that..."},
     {n:"alicia",f:"happy",l:"casual",t:"Then rewrite it, or there's no contract at all... I'm a fighter. I choose."},
     {n:"npc",who:"Mabelle",img:"mabelle_excited",t:"Yay!! That's my girl!"},
     {n:"alicia",f:"flustered",l:"casual",t:"...Don't get the wrong idea. I didn't dare say that because you were standing there... maybe a little."}],cb,{bg:"tvstudio",look:"casual"});}),{bg:"tvstudio",look:"casual"}),
  done:(G)=>addMail(G,{kind:"letter",from:"Alicia",title:"Update from the Princess",body:
   "Dear Manager of Sirichai Camp,\n\nI've told Naka Energy Drink I won't make any content I haven't chosen myself. They want to renegotiate... I'm in no hurry to answer.\n\nThat sasaeng group is banned from every event now. Mabelle made a light-up \"Sirichai Camp\" sign for backstage. Minnie asked for Kru Daeng's number (don't ask why).\n\nYesterday I trained for six hours without turning on a camera once. It felt... mine.\n\nAlicia"})};
function rgSideDue(G,T){const R=G.region,D=ROAD_DEST[T.dest];if(!R||!D||T.fa||T.series)return null; /* v1.91.388: a local (belt-held) trip can bring her act-1 trouble back too, so a lost side fight is never gone for good — the epic waits for it */const X=RG_SIDE[D.r];if(!X)return null;
  const S=(R.side=R.side||{})[D.r]=R.side[D.r]||{};if(S.won)return null;if(R.joined&&R.joined[X.cid])return null;if(!(R.arrived||{})[D.r])return null;
  if(S.triedAbs!=null&&S.triedAbs===T.abs)return null;return X;}
/* ---------- v1.91.122 (Man): the camp's own journey through the Four Regions ----------
   RG_MS: milestone nights back at camp — first province belt, first four-belt ticket, each cup, all four cups (national).
   RG_WARM: quiet hotel-night moments with the five, each once, in place of a hotel gag; lines read the camp's real progress. */
const RG_MSL={
 belt1:{bg:"camp_night",
  head:(G,q)=>`The camp gets home late, but nobody will go to bed. The ${(ROAD_DEST[q.dest]||{name:""}).name} provincial belt lies in the middle of the dinner table.`,
  me:{kati:"Grandpa... the first belt Sirichai Camp has won outside Chiang Mai. I brought it to show you.",
   mali:"Mali sent Mum a photo~ She replied with one word: \"Seen.\" ...That's enough.",
   rin:"I put our chance of winning that night at thirty-eight percent... I'm glad the number was wrong.",
   ploy:"The knee held and the belt is ours... let me just sit here a while longer tonight.",
   fah:"Anyone who wants a photo of Fah with the belt can take one! ...Send one to Grandma too. She'll call to ask for sure."},
  any:{kati:"A belt from another province... Grandpa said one day Sirichai Camp would fight further than Chiang Mai. He was right.",
   mali:"Can Mali hold it~? It's heavier than I thought! The next one's Mali's.",
   rin:"I've started a new page in the black notebook, headed \"Four Regions\". It has one line so far... I don't want it to stay one line for long.",
   ploy:"The first one's always the hardest. The rest get easier... not because the opponents get easy. Because now we know we can.",
   fah:"Fah's not jealous! ...The next belt is Fah's. Remember that!"},
  coach:"The camp's first belt away from home. Eat all you want tonight. Tomorrow we run at five as usual.",
  end:"Auntie Daeng brings a pot of hang lay curry out of the kitchen and everyone cheers."},
 ticket:{bg:"camp_night",
  head:(G,q)=>`A letter from the association lies on the table: Sirichai Camp has all four belts of ${RG[q.r].name} and has earned the right to challenge the regional champion.`,
  any:{kati:"Four belts! Next is the real regional champion... my hands are shaking for everyone.",
   mali:"Regional champion, really~? It feels like yesterday we were sweating over subdistrict fights.",
   rin:"From the subdistrict rings to here took less time than I expected... I like being wrong like this.",
   ploy:"Back at Golden Tiger I thought a small camp could never get this far... I was wrong.",
   fah:"Regional champions are people too! They can win and they can lose. Fah's not scared... whoever fights, tell Fah. Fah will work the corner."},
  coach:"Best of three, not one fight. Watch the tape, find the answer, train for what you see. Now go rest."},
 cup1:{bg:"camp_night",
  head:(G,q)=>`The champion's cup of ${RG[q.r].name} stands on the shelf in the camp hall, next to Grandpa Chai's photo.`,
  me:{kati:"Grandpa, Sirichai Camp is a regional champion... I put the cup next to you so you can see it every day.",
   mali:"Mali video-called Mum, and Mum watched to the end for the first time~ ...Mali's already cried. Don't look.",
   rin:"At nineteen I wrote in my notebook \"I'll never stand on a big stage again\"... today I crossed that line out.",
   ploy:"My first cup where I wasn't fighting to please anyone. I fought because I wanted to... funny, isn't it.",
   fah:"Fah's a regional champion! Grandma's going to tell the whole market... hey, thanks. Fah's only saying it once."},
  any:{kati:"We've made it to regional level! From the little camp Grandpa built with a few old bags...",
   mali:"Regional level~! Mali will write to Mum... and this letter Mali will really send.",
   rin:"Regional level. I checked three times. I'm not dreaming.",
   ploy:"Regional level... everyone, no 5 a.m. tomorrow. I'll talk to Kru Daeng myself.",
   fah:"Regional level!! Fah's not crying. Dust in the eye!"},
  coach:"Grandpa Chai said one day this camp would have a regional cup... today's the day. But don't get comfortable. Three regions to go.",
  end:"That night the dorm lights stay on until 2 a.m., laughter carrying down to the training yard."},
 cup2:{bg:"camp_night",
  head:(G,q)=>`The champion's cup of ${RG[q.r].name} goes up next to the first cup. The shelf in the hall is starting to look small.`,
  any:{kati:"Second cup! The shelf by Grandpa's photo is getting crowded. I'll ask Kru Daeng to build another.",
   mali:"Two regions~ Mali's starting to learn the map of Thailand.",
   rin:"Two of four. Fifty percent... the second half is always harder than the first.",
   ploy:"Two cups. Don't get cocky. The other regions know who we are now.",
   fah:"Two cups! Fah says we can take the whole country... Fah means it. Not joking."}},
 cup3:{bg:"camp_night",
  head:(G,q)=>`The champion's cup of ${RG[q.r].name} is the third. One space left on the shelf.`,
  any:{kati:"One more region... just one more, and Sirichai Camp is a national-level camp.",
   mali:"Just a little more~ Mali will train extra every evening so nobody has to carry it alone.",
   rin:"One region left. I've made three plans... the fourth is trusting each other.",
   ploy:"The last cup is the heaviest, because everyone starts fearing a slip... don't. We didn't come this far on luck.",
   fah:"One more cup! If anyone's tired, Fah will carry them... not worried, okay. Just don't want to wait."}},
 nat:{bg:"camp_night",
  head:(G,q)=>"The fourth cup goes up on the shelf. All four regions. The whole country.",
  any:{kati:"Sirichai Camp is national champion, Grandpa... I don't need to look for you in the stands anymore. I know you're right here.",
   mali:"The whole country~ From Chaiya all the way up to Chiang Rai... Dad must be smiling.",
   rin:"I've started a new black notebook. The first page has no numbers at all. Just everyone's names.",
   ploy:"I used to fight so no one would be disappointed... these days I fight for you all, and it's so much better.",
   fah:"Everyone important leaves... but none of you went anywhere. Fah... Fah's happy. Saying it once. No teasing!"},
  coach:"National level… Grandpa Chai would have wanted to see this more than anyone. I'll tell him about it at this year's wai khru.",
  end:"That night everyone drags mats out into the training yard and lies counting stars until they fall asleep one by one."}};
function rgCampGirls(G){return CANON_IDS.filter(id=>G.F[id]&&G.F[id].camp==="player"&&!(typeof isAway==="function"&&isAway(G,id)));}
function rgMsSteps(G,q){const M=RG_MSL[q.k];if(!M)return null;const gs=rgCampGirls(G),win=q.id&&gs.includes(q.id)?q.id:null;
  const S=[{n:"nar",t:M.head(G,q)}];
  if(win&&M.me)S.push({n:win,f:"happy",l:"casual",t:M.me[win]});
  const rest=gs.filter(id=>id!==win);const lim=M.me||q.k==="ticket"||q.k==="nat"?5:3;
  for(const id of rest.slice(0,lim))S.push({n:id,f:id==="fah"?"flustered":"happy",l:"casual",t:M.any[id]});
  if(M.coach)S.push({n:"coach",t:M.coach});if(M.end)S.push({n:"nar",t:M.end});
  for(const id of gs)add(G,id,"morale",3);S.push({n:"nar",t:"Whole camp: morale +3"});return S;}

const rgB=(G)=>REGION.beltTotal(G),rgC=(G)=>((G.region&&G.region.cups)||[]).length;
const RG_WARM=[
 /* v1.91.422–424 (Man 9 ธ.ค.: "the regional chapter is where each of them grows"): each main girl's growth scene, on the first trip she rides along
    to her partner region (text in story.js). tie = it always plays on that trip's night, ahead of the random moments */
 {id:"kati_mom",g:["kati"],r:"central",tie:1,ok:G=>!(G.seen&&G.seen.kati_grown)&&typeof KATI_MOM==="function",bg:"hotel_room",s:(G,D,T)=>KATI_MOM(G,{place:D.name,won:T&&T.won,fought:!!(T&&T.fid==="kati")})},
 {id:"mali_grow",g:["mali"],r:"south",tie:1,ok:G=>!!(G.seen&&G.seen.mali_split&&!G.seen.mali_grown)&&typeof MALI_GROWN==="function",bg:"hotel_room",s:(G,D,T)=>MALI_GROWN(G,{place:D.name,has:id=>((T&&T.party)||[]).includes(id)})},
 {id:"rin_grow",g:["rin"],r:"central",tie:1,ok:G=>!!(G.seen&&G.seen.rin_kidgame&&!G.seen.rin_grown)&&typeof RIN_GROWN==="function",bg:"hotel_room",s:(G,D,T)=>RIN_GROWN(G,{place:D.name})},
 {id:"ploy_grow",g:["ploy"],r:"isan",tie:1,ok:G=>!!(G.seen&&G.seen.ploy_alone&&!G.seen.ploy_grown)&&typeof PLOY_GROWN==="function",bg:"night",s:(G,D,T)=>PLOY_GROWN(G,{place:D.name})},
 {id:"kati_gloves",g:["kati"],ok:G=>rgB(G)>=1,bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"1 a.m. Kati's light is still on, her door half open. She sits by the window with her first gloves on her lap."},
  {n:"kati",f:"sad",l:"casual",t:`Grandpa, tonight I'm sleeping in ${D.name}. The farthest from home I've ever been.`},
  {n:"kati",f:"surprised",l:"casual",t:"Manager! You heard? I bring these gloves on every trip, or I can't sleep.",choice:[
   {t:"Sit down beside her and ask which province her grandpa liked best",fx:G2=>add(G2,"kati","bond",2),then:[{n:"kati",f:"happy",l:"casual",t:"Grandpa loved Uttaradit most. He said the crowd there shouted louder than anywhere... I want to take everyone there someday."}]},
   {t:"\"Your grandpa must be glad you brought the camp this far\"",fx:G2=>add(G2,"kati","bond",2),then:[{n:"kati",f:"flustered",l:"casual",t:"…and I didn't come alone, either. The manager and everyone came too."}]}]}]},
 {id:"kati_kids",g:["kati"],r:"north",bg:"rg_north",s:(G,D)=>[
  {n:"nar",t:"At dusk, five or six local kids in the hotel car park are shadowboxing, copying Kati."},
  {n:"kati",f:"happy",l:"casual",t:"Guard higher than that! Like this, like this. Yes! Great job!"},
  {n:"nar",t:"Kati teaches for half an hour like her Saturday kids' class. The smallest one won't let go of her hand."},
  {n:"kati",f:"flustered",l:"casual",t:"I started in a yard just like this… Someday these kids might fight at the Four Regions Championship."}]},
 {id:"kati_letter",g:["kati"],ok:G=>rgC(G)>=1,bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"Kati is writing a letter at the desk, writing and erasing. The first page is already full."},
  {n:"kati",f:"happy",l:"casual",t:`Usually I write to Grandpa and burn it on the anniversary. But this one I'm keeping... I'll burn it when the camp has all four regions.`},
  {n:"kati",f:"flustered",l:"casual",t:"We have "+rgC(G)+" cups now. I wrote everyone's names in... and I wrote yours the biggest. Don't ask to read it!",choice:[
   {t:"Promise not to ask to see it",fx:G2=>add(G2,"kati","bond",2),then:[{n:"kati",f:"happy",l:"casual",t:"You promised! ...If you really want to know, on the day I burn it, I'll read it to you."}]},
   {t:"Tease her about what the biggest letters mean",fx:G2=>add(G2,"kati","bond",3),then:[{n:"kati",f:"flustered",l:"casual",t:"It... it means important! It doesn't mean anything else! Go to bed!"}]}]}]},
 {id:"mali_garland",g:["mali"],bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:`Mali gathers a handful of fallen flowers from the tree outside the hotel in ${D.name} and sits stringing them on her bed from eight o'clock.`},
  {n:"mali",f:"happy",l:"casual",t:"Mali's been stringing garlands since she was five~ Mum taught her. We sold them outside the temple every holy day."},
  {n:"mali",f:"happy",l:"casual",t:"This one's Kati's, this one's Rin's, Ploy's, Fah's... and this one's for you, Manager. Hang it in the van so we get home safe.",choice:[
   {t:"Hang it on the rear-view mirror right away",fx:G2=>add(G2,"mali","bond",2),then:[{n:"mali",f:"flustered",l:"casual",t:"You really hung it~ ...Mali will make a new one every trip."}]},
   {t:"Ask her to teach you",fx:G2=>add(G2,"mali","bond",3),then:[{n:"nar",t:"Ten minutes later, the manager's garland leans to one side."},{n:"mali",f:"happy",l:"casual",t:"Crooked but cute~ Mali's keeping this one herself."}]}]}]},
 {id:"mali_sea",g:["mali"],r:"south",bg:"sea",s:(G,D)=>[
  {n:"nar",t:"At dusk Mali sits alone on the beach hugging her knees, not smiling like she usually does."},
  {n:"mali",f:"sad",l:"casual",t:"This sea looks just like the one in front of home in Chaiya... Dad used to bring Mali to watch the fishing boats come in."},
  {n:"mali",f:"sad",l:"casual",t:"Mali doesn't want to smile today. Just for one day... you don't have to say anything.",choice:[
   {t:"Sit beside her quietly until it's dark",fx:G2=>add(G2,"mali","bond",3),then:[{n:"nar",t:"The waves keep coming in until the first boat light shows on the horizon."},{n:"mali",f:"happy",l:"casual",t:"Thank you for not asking. Tomorrow Mali'll smile for everyone like always~"}]},
   {t:"\"Your dad must have seen you fight from somewhere\"",fx:G2=>add(G2,"mali","bond",2),then:[{n:"mali",f:"sad",l:"casual",t:"...Mali wants to believe that. Could you say it again? Just once."}]}]}]},
 {id:"mali_cry",g:["mali"],ok:G=>rgB(G)>=2,bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"Everyone gathers in Ploy's room, but Mali has been gone too long. The manager finds her on the fire stairs, eyes red."},
  {n:"mali",f:"flustered",l:"casual",t:"Oh! I'm not crying~ It's just... every time the camp wins, Mali wishes Dad could see."},
  {n:"mali",f:"sad",l:"casual",t:"Dad used to say women's boxing had no future... our camp has "+rgB(G)+" belts now. I wish Dad could see.",choice:[
   {t:"\"Your future's already started, and everyone in the camp sees it\"",fx:G2=>add(G2,"mali","bond",3),then:[{n:"mali",f:"happy",l:"casual",t:"Everyone in the camp sees it. That's true~ Let's go back in and celebrate."}]},
   {t:"Hand her a handkerchief and wait until she stops crying",fx:G2=>add(G2,"mali","bond",2),then:[{n:"mali",f:"flustered",l:"casual",t:"Your handkerchief, Mali's borrowing it. I'll wash it and give it back... maybe I won't~"}]}]}]},
 {id:"rin_stars",g:["rin"],bg:"night",s:(G,D)=>[
  {n:"nar",t:"On the hotel roof, Rin lies on a deckchair, her black notebook closed beside her."},
  {n:"rin",f:"surprised",l:"casual",t:"...Manager, I'm not slacking. Today I decided not to note anything down, to see what it's like."},
  {n:"rin",f:"happy",l:"casual",t:`The stars in ${D.name} are clearer than Chiang Mai's by about... no. Not counting. Not tonight.`,choice:[
   {t:"Lie on the chair next to her and count nothing together",fx:G2=>add(G2,"rin","bond",3),then:[{n:"nar",t:"Twenty minutes pass. Rin doesn't say a single number."},{n:"rin",f:"flustered",l:"casual",t:"...These are the twenty minutes I'll remember best from this trip. I'm counting this number."}]},
   {t:"Ask how it feels not to write anything",fx:G2=>add(G2,"rin","bond",2),then:[{n:"rin",f:"happy",l:"casual",t:"Strange. Like forgetting my glasses... but something looks clearer."}]}]}]},
 {id:"rin_laugh",g:["rin"],ok:G=>rgB(G)>=3,bg:"hotel_room",s:(G,D)=>[
  {n:"rin",f:"happy",l:"casual",t:"Manager, I'd like you to look at a data set. I've kept it since the first trip."},
  {n:"nar",t:"The page in the black notebook is headed \"Times everyone laughed in the van\", with tally marks growing longer trip by trip."},
  {n:"rin",f:"flustered",l:"casual",t:"Twelve times on the first trip. Forty-one on the latest. Fah alone accounts for nineteen... it's useless for boxing, but I want to keep it.",choice:[
   {t:"\"It's the best statistic in this notebook\"",fx:G2=>add(G2,"rin","bond",3),then:[{n:"rin",f:"flustered",l:"casual",t:"...I thought so too. I just didn't think anyone would agree."}]},
   {t:"Ask how many times she laughed",fx:G2=>add(G2,"rin","bond",2),then:[{n:"rin",f:"pout",l:"casual",t:"I didn't count myself... fine, I did. Seven times. Five because of you. Satisfied?"}]}]}]},
 {id:"rin_dad",g:["rin"],ok:G=>rgC(G)>=1,bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"Rin stares at her phone for a long time. It's a message from her father."},
  {n:"rin",f:"surprised",l:"casual",t:"Dad sent me the news about the regional cup... Dad follows boxing? I never knew."},
  {n:"rin",f:"sad",l:"casual",t:"At the end of the message it says, \"I understand now why you didn't come back to the company.\" …Manager, what should I reply?",choice:[
   {t:"\"Just say thank you, and invite him to a fight\"",fx:G2=>add(G2,"rin","bond",3),then:[{n:"nar",t:"Rin types, deletes and types again three times before pressing send."},{n:"rin",f:"happy",l:"casual",t:"Sent... Dad's read it. He's typing."}]},
   {t:"\"No need to answer yet. Keep the feeling for a while.\"",fx:G2=>add(G2,"rin","bond",2),then:[{n:"rin",f:"happy",l:"casual",t:"Yes. I'll keep it for now... read it another ten times or so."}]}]}]},
 {id:"ploy_knee",g:["ploy"],bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"At midnight the manager goes down for water and finds Ploy alone by the vending machine, icing her knee."},
  {n:"ploy",f:"surprised",l:"casual",t:"...Don't tell the juniors. It's just a bit tight. It's nothing."},
  {n:"ploy",f:"sad",l:"casual",t:"That knee used to be everything I had. If it didn't come back, there'd be nothing left... but lately I don't think that way much.",choice:[
   {t:"Hold the ice pack for her",fx:G2=>add(G2,"ploy","bond",3),then:[{n:"ploy",f:"flustered",l:"casual",t:"...You don't have to. I can do it... fine. Five minutes."}]},
   {t:"\"You have more than your knee now\"",fx:G2=>add(G2,"ploy","bond",2),then:[{n:"ploy",f:"happy",l:"casual",t:"Juniors who are noisy all night, a manager who comes down for water at midnight... yes, I have more than a knee now."}]}]}]},
 {id:"ploy_tea",g:["ploy"],r:"isan",bg:"night_isan",s:(G,D)=>[
  {n:"nar",t:"Ploy opens the flask of tea her mother sent from Korat and pours oolong into a row of paper cups."},
  {n:"ploy",f:"happy",l:"casual",t:"Mum made it... she sent it for everyone. Says if you drink it before bed you'll sleep well."},
  {n:"ploy",f:"sad",l:"casual",t:"Mum stopped coming to my fights in my second year. Her heart couldn't take it... but she sends tea every time she knows I'm going to Isan.",choice:[
   {t:"Finish the tea and ask for a second cup",fx:G2=>add(G2,"ploy","bond",2),then:[{n:"ploy",f:"happy",l:"casual",t:"I'll tell Mum someone asked for a second cup. She'll be happier than if I'd won."}]},
   {t:"\"Someday, bring your mum to a fight that isn't scary\"",fx:G2=>add(G2,"ploy","bond",3),then:[{n:"ploy",f:"flustered",l:"casual",t:"...A fight that isn't scary. Is there such a thing? If there is, I'd want Mum sitting next to you."}]}]}]},
 {id:"ploy_carry",g:["ploy","fah"],bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"Halfway through the movie in the common room, Fah has fallen asleep on Ploy's shoulder, a snack still in her hand."},
  {n:"ploy",f:"happy",l:"casual",t:"Shh... I'll carry her to her room. Wake her now and she'll yell the whole floor down."},
  {n:"nar",t:"Ploy carries Fah down the hall. Fah mumbles in her sleep."},
  {n:"fah",f:"flustered",l:"casual",t:"...Ploy... Fah's not asleep... just resting her eyes..."},
  {n:"ploy",f:"happy",l:"casual",t:"Yes, yes, not asleep... Manager, get the door for me. I'll tuck her in and come back.",choice:[
   {t:"Get the door and carry the snacks she dropped",fx:G2=>{add(G2,"ploy","bond",2);add(G2,"fah","bond",2);},then:[{n:"nar",t:"In the morning Fah insists to everyone that she walked back to her room herself."}]},
   {t:"Take a photo as evidence",fx:G2=>{add(G2,"ploy","bond",1);add(G2,"fah","bond",2);},then:[{n:"nar",t:"In the morning Fah sees the photo and chases the manager around the car park."},{n:"fah",f:"pout",l:"casual",t:"Delete it right now!! ...Send it to Fah first, then delete it!"}]}]}]},
 {id:"fah_storm",g:["fah"],bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:`2 a.m. A storm hits ${D.name}. Thunder cracks so hard the windows shake, then the whole hotel loses power.`},
  {n:"nar",t:"Knocks on Fah's door, one after another: Kati, Mali, Rin, Ploy, each holding a pillow."},
  {n:"fah",f:"flustered",l:"casual",t:"What are you all doing here! ...Scared of thunder? Fine, you can sleep in Fah's room. Fah will keep watch."},
  {n:"nar",t:"Nobody says they know Fah has been afraid of thunder since she was little. They just squeeze onto the two beds until the storm passes."},
  {n:"fah",f:"flustered",l:"casual",t:"...Why are you standing at the door? Come in. Not inviting you, okay. The power's out and the hall is dark.",choice:[
   {t:"Sit against the door inside the room until morning",fx:G2=>add(G2,"fah","bond",3),then:[{n:"fah",f:"flustered",l:"casual",t:"...Thanks. Once. Don't tell anyone."}]},
   {t:"Tell everyone a ghost story",fx:G2=>add(G2,"fah","bond",1),then:[{n:"fah",f:"angry",l:"casual",t:"Youuu!! ...Keep going. Fah's not scared. Fah's just holding your arm."}]}]}]},
 {id:"fah_laundry",g:["fah"],ok:G=>rgB(G)>=1,bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"In the morning everyone's training gear is folded neatly outside their doors, smelling of fabric softener."},
  {n:"mali",f:"surprised",l:"casual",t:"Who washed these~? Mali didn't."},
  {n:"fah",f:"pout",l:"casual",t:"Not Fah! Fah slept in, slept all night!"},
  {n:"nar",t:"Fah's fingertips are still wrinkled from water, and a coin laundry receipt sticks out of her tiger jacket pocket.",choice:[
   {t:"Play along and thank whoever did it, out loud",fx:G2=>add(G2,"fah","bond",3),then:[{n:"fah",f:"flustered",l:"casual",t:"...Whoever washed them is probably glad, I guess. Don't know. Fah didn't do it!"}]},
   {t:"Hold up the receipt",fx:G2=>add(G2,"fah","bond",1),then:[{n:"fah",f:"angry",l:"casual",t:"Give it back!! ...Fine, Fah did it. Grandma says when you live in someone's house you help out. Happy now!"}]}]}]},
 {id:"fah_style",g:["fah"],ok:G=>rgB(G)>=4,bg:"night",s:(G,D)=>[
  {n:"nar",t:"In the van that day everyone talked about their home styles: Kati and Tha Sao, Mali and Chaiya, Ploy and Korat, Rin and Lopburi. That night Fah is oddly quiet."},
  {n:"fah",f:"pout",l:"casual",t:"Everyone has a hometown style. Fah doesn't. Fah learned everything in real rings... not that Fah's upset. Just saying."},
  {n:"fah",f:"sad",l:"casual",t:"So what style is Fah, really?",choice:[
   {t:"\"The Sirichai style. You're the first of it.\"",fx:G2=>add(G2,"fah","bond",3),then:[{n:"fah",f:"flustered",l:"casual",t:"...First of her line. Sounds cool. Fah's taking that name. No changing it."}]},
   {t:"\"A style nobody else has to match\"",fx:G2=>add(G2,"fah","bond",2),then:[{n:"fah",f:"happy",l:"casual",t:"Not like anyone... yes. Fah isn't like anyone anyway! You got one right for once."}]}]}]},
 {id:"duo_kati_mali",g:["kati","mali"],bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:`Kati and Mali sneak out to the convenience store at eleven and come back with two big bags.`},
  {n:"kati",f:"happy",l:"casual",t:"Manager! Don't tell Kru Daeng, okay? There's some for you too."},
  {n:"mali",f:"happy",l:"casual",t:`The official souvenir of ${D.name} that you can only get at a convenience store~ Mali picked it herself.`},
  {n:"nar",t:"Five minutes later the room is full of laughter and crumbs. Next door knocks on the wall twice.",choice:[
   {t:"Sit and eat with them until the bags are empty",fx:G2=>{add(G2,"kati","bond",2);add(G2,"mali","bond",2);},then:[{n:"kati",f:"happy",l:"casual",t:"This is what travelling tastes like!"}]},
   {t:"Do Kru Daeng's voice outside the door",fx:G2=>{add(G2,"kati","bond",1);add(G2,"mali","bond",1);},then:[{n:"nar",t:"Kati and Mali dive under the blanket together. The snack bags vanish under the bed in one second."},{n:"mali",f:"pout",l:"casual",t:"Manager, you're so mean~!"}]}]}]},
 {id:"duo_rin_ploy",g:["rin","ploy"],ok:G=>rgB(G)>=2,bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"Rin's light is still on. She and Ploy are watching tonight's fight together on a laptop."},
  {n:"ploy",f:"happy",l:"casual",t:"Back at Golden Tiger we watched tape like this every night, remember?"},
  {n:"rin",f:"sad",l:"casual",t:"I remember. …The night I left without saying goodbye to you. I've never told you what happened that night."},
  {n:"ploy",f:"happy",l:"casual",t:"You don't have to tell me. You were right to leave. I just left a bit later than you. …Come on, keep going. Round two here, my guard drops, right?",choice:[
   {t:"Pull up a chair and watch the tape too",fx:G2=>{add(G2,"rin","bond",2);add(G2,"ploy","bond",2);},then:[{n:"rin",f:"happy",l:"casual",t:"Three watch better than two. Statistically... I made that statistic up just now."}]},
   {t:"Close the door quietly and leave them to talk",fx:G2=>{add(G2,"rin","bond",1);add(G2,"ploy","bond",1);},then:[{n:"nar",t:"The two of them keep laughing behind the door until late."}]}]}]},
 {id:"duo_fah_kati",g:["fah","kati"],bg:"night",s:(G,D)=>[
  {n:"fah",f:"happy",l:"casual",t:"Kati! Race you to the corner shop. Loser buys ice cream!"},
  {n:"kati",f:"happy",l:"casual",t:"You're on! Manager, you're the referee!"},
  {n:"nar",t:"They take off together. Fah passes her on the last corner, but Kati leaps and slaps the shop door half a step ahead."},
  {n:"fah",f:"pout",l:"casual",t:"Doesn't count! Kati jumped! You, judge it again!",choice:[
   {t:"Give it to Kati",fx:G2=>{add(G2,"kati","bond",2);add(G2,"fah","bond",1);},then:[{n:"fah",f:"pout",l:"casual",t:"Fine, Fah's buying. But Fah picks the flavour!"},{n:"kati",f:"happy",l:"casual",t:"Ice cream you win tastes better than any other!"}]},
   {t:"Call it a draw and buy for both of them",fx:G2=>{add(G2,"kati","bond",2);add(G2,"fah","bond",2);},then:[{n:"fah",f:"flustered",l:"casual",t:"...A draw, then. Next time Fah wins clean! Your ice cream's not bad, by the way."}]}]}]}];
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
      playScene([{n:"coach",t:`Regional title bout in ${left} weeks: ${me.name} vs ${RG[r].champ} bout ${x.n||1}`},
        {n:"coach",t:(x.n||1)>1?`Regional champions never fight the same way twice. ${tape?"The tape you watched still counts, but your training has to match it":"Go watch her latest bout first"}, then train the right counter. Switch to fight prep in fight week`
          :`A regional champion isn't a temple-fair opponent. ${tape?"You've seen the tape":"Watch her tape first"}, then train the counter to match what you saw. Switch to fight prep in fight week. Train like that and you'll have the edge from the first round`}],()=>{save();done();},{bg:"camp",look:"casual"});return;}
    /* v1.91.28 round 12: a champion moves in · a camp girl notices a two-timing champion romance · a champion confesses */
    if(R.joinPend&&now>=R.joinPend.abs){const cid=R.joinPend.cid;delete R.joinPend;const S=this.joinSteps(G,cid),k=S.findIndex(x=>x.t==="This week, Sirichai Camp has a new member");this.joinApply(G,cid);
      const B={baibua:"temple",tabtim:"night",alicia:"camp_hanuman",chaba:"sea"};playScene(S.slice(0,k),()=>playScene(S.slice(k),()=>{save();done();},{bg:"camp",look:"casual"}),{bg:B[cid]||"camp",look:"casual"});return;}
    if(R.twoQ&&now>=R.twoQ.abs){const q=R.twoQ;delete R.twoQ;const g=G.F[q.id];if(g&&g.camp==="player"&&!isAway(G,q.id)&&this.isLovC(G,q.cid)&&RG_TWO[q.id]&&(isPartner(G,q.id)||this.isLovC(G,q.id))){add(G,q.id,"bond",-8);
      playScene([{n:q.id,f:"sad",l:"casual",t:RG_TWO[q.id]},{n:"nar",t:`${g.name} now knows about you and ${G.F[q.cid].name}`}],()=>{save();done();},{bg:"camp",look:"casual"});return;}}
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
    f.rg=dest;rgDress(f);f.lvl=RG_LV.belt(n);f.fixLv=1;/* v1.91.290 (Man): fixed levels — province champions Lv.29–37 */f.fatigue=0;f.morale=70;setT(RG_FIX.belt(n)+rgEdB(G,"eb"));f.rgT=+(RG_FIX.belt(n)+rgEdB(G,"eb")).toFixed(2);f.camp="quest";f.div="X";f.rg=dest;f.rgSty=rgBeltSty(r,id);rgDress(f);f.sprite="rgp_"+dest;/* v1.89.14: high-level sheet dyed in the province colour */f.color=RG[r].col;f.lvl=RG_LV.belt(n);f.fixLv=1;/* v1.91.290 (Man): fixed levels — province champions Lv.29–37 */f.fatigue=0;f.morale=70;
    G.F[id]=f;syncFighterAges(G);return id;},
  purse(G){const n=this.beltTotal(G),w=Math.round((10000+n*800)*(1+Math.min(G.rep,50)/100)/100)*100;return {win:w,lose:Math.round(w*.4/100)*100};},
  book(G,dest,fid,now){const R=G.region,D=ROAD_DEST[dest],me=G.F[fid];if(!R||!D||!me)return {ok:false,why:"Missing data"};
    if(R.trip)return {ok:false,why:"A trip is already planned"};const local=!!(R.belts[D.r]||{})[dest];
    const wk=this.tripWeek(G);if(!wk)return {ok:false,why:"No free week left to travel this year"};if(now&&wk!==G.week)return {ok:false,why:`Can't set off this week · next possible week ${wk}`};
    if(!this.riders(G,wk).some(f=>f.id===fid))return {ok:false,why:`${me.name} isn't fit to travel`};
    const abs=this.base(G)+wk,P=roadPlan(G,dest,null,abs);if(G.cash<P.total)return {ok:false,why:"Not enough money for the trip"};
    const opp=local?this.localOpp(G,dest,me,abs,1):this.makeOpp(G,dest,me,abs),pay=local?this.localPurse(G,1):this.purse(G),bid=`rg${abs}_${dest}`;
    G.bookings.push({id:bid,a:fid,b:opp,week:wk,tier:"region",rounds:3,win:pay.win,lose:pay.lose,region:local?{r:D.r,dest,local:1,lr:1}:{r:D.r,dest},bg:dest==="chanthaburi"?"bg_region_east.webp":`bg_ring_${dest}.webp`});
    G.cash-=P.total;G.offers=(G.offers||[]).filter(o=>o.week!==wk);
    R.trip={abs,season:G.season||1,wk,dest,fid,opp,bid,cost:P.total,car:P.car,fat:P.fat,quick:this.canQuick(G,dest)&&!!R.quickPref,party:this.party(G,fid),noCoach:roadCoachAvail(G)&&!roadCoachIn(G),local:local?1:0};UI.rgNoCoach=false;
    G.log=G.log||[];G.log.push(`Trip planned to ${D.name} week ${wk} · travel cost ${fmt(P.total)}`);return {ok:true,wk,cost:P.total};},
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
      if(p.res==="W"){R.belts[r]=R.belts[r]||{};R.belts[r][dest]=1;G.log=G.log||[];G.log.push(`${G.F[p.a]?G.F[p.a].name:""} wins the provincial belt of ${D.name}!`);if(G.F[p.a])recordHonor(G,"rgbelt",p.a,G.F[p.a].div,G.week,dest,G.F[p.b]?G.F[p.b].name:this.oppName(G,dest),p.b);rgMsQ(G,{k:"belt1",id:p.a,dest}); /* v1.91.14 (Man): a province belt gets the same ceremony as the main game */
        if(this.beltCount(G,r)===4&&R.champ[r].state==="locked"){rgMsQ(G,{k:"ticket",r});R.champ[r].state="letter";this.champFighter(G,r);
          rgOrg(G,r,`${RG_TITLE[r]}: all four belts won`,`Dear Manager of Sirichai Camp,

Your camp now holds all four belts of the ${RG[r].name}. ${RG[r].champ}, the new champion of ${RG[r].name} challenges you for the regional title. Best 2 of 3; the organizer pays for travel.

Pick your fighter under Fights › Four Regions Championship`+((t=>t?`\n\n(${t})`:"")(this.tipText(G,r))));rgSay(G,r,`${RG_TITLE[r]}: all four belts won`,RG_CH[r].letter);}}
      R.trip=null;R.nextTripAbs=Math.max(R.nextTripAbs||0,abs+RG_TRIP_GAP);(R.gc=R.gc||[]).push(p.b);}},
  /* weekly: post-cup letters and champion chats */
  letters(G){const R=G.region,now=gameWeek(G);R.postDone=R.postDone||{};
    for(const r of RG_ORDER){if(R.post&&R.post[r]!=null&&now>=R.post[r]&&!R.postDone[r]&&RG_POST[r]){R.postDone[r]=1;rgSay(G,r,`A letter from ${RG[r].champ}`,typeof RG_POST[r]==="function"?RG_POST[r](G):RG_POST[r]);}
      const cid=RG_CID0[r],c=R.champ[r]||{},open=RG_CHAT[cid]&&G.F[cid]&&((R.joined&&R.joined[cid])||c.visit==="done"||c.state==="won"||rgEd(G)>=2);G.chatIn=G.chatIn||{};
      if(open&&!G.chatIn[cid]&&now-((G.chatLastAbs||{})[cid]??-999)>=2&&mulberry32((G.seed||1)+now*31+cid.length)()<.45)G.chatIn[cid]=G.week;}},
  fade(G){const R=G.region,now=gameWeek(G),m=R.meet||{};R.meetT=R.meetT||{};R.miss=R.miss||{};
    for(const r of RG_ORDER){const cid=RG_CID0[r];if(!(m[cid]>0))continue;if(R.meetT[cid]==null){R.meetT[cid]=now;continue;}if(R.joined&&R.joined[cid])continue;
      const gap=now-R.meetT[cid];
      if(gap>=3&&!R.miss[cid]){R.miss[cid]=1;rgSay(G,r,`A letter from ${RG[r].champ}`,RG_MISS[r]);}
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
  localRun(b,T,cb){const D=ROAD_DEST[T.dest],k=(b.region&&b.region.lr)||1,RND=["first round","Semifinal","Final"];
    openFight(b,()=>{const R=G.region,L=R.lastRes,res=L&&L.bid===b.id?L.res:null,me=G.F[b.a],bg=b.bg?b.bg.replace(/\.webp$/,"").replace(/^bg_/,""):"camp";
      if(res==="W"&&k<3&&me&&!(me.injury>0)){const opp=this.localOpp(G,T.dest,me,T.abs,k+1),pay=this.localPurse(G,k+1),b2={...b,id:`${b.id}_r${k+1}`,b:opp,win:pay.win,lose:pay.lose,region:{...b.region,lr:k+1}};G.bookings.push(b2);save();
        playScene([{n:"nar",t:`Win ${RND[k-1]}! The ring announcer of ${D.name} announces ${me.name} into the ${RND[k]}`},{n:"nar",t:`Fifteen minutes' rest. Next up: ${G.F[opp].name} ${k===1?"also won the first round":"tonight's favourite"} · purse this round ${fmt(pay.win)}`}],()=>this.localRun(b2,T,cb),{bg,look:"fight"});return;}
      const champ=res==="W"&&k===3;
      if(champ){G.rep=(G.rep||0)+1;R.localWins=R.localWins||{};R.localWins[T.dest]=(R.localWins[T.dest]||0)+1;G.log=G.log||[];G.log.push(`${me?me.name:""} wins the local ring of ${D.name} — three wins in a row · fame +1`);save();}
      playScene([{n:"nar",t:champ?`${me.name} wins three in a row! Champion of the local ring of ${D.name}! The crowd throws garlands into the ring · fame +1`:
        res==="W"?`${me.name} Win ${RND[k-1]}, but she's hurt and the corner calls it there — purse in hand, back to the hotel`:`${me.name} goes out in the ${RND[k-1]} — a show purse and applause from the locals`}],cb,{bg,look:"fight"});});},
  trip(b,done){if(b.region&&b.region.series){this.seriesTrip(b,done);return;}
    const R=G.region,T=R&&R.trip&&R.trip.bid===b.id?{...R.trip}:null,dest=b.region&&b.region.dest;rgDress(G.F[b.b]);
    if(!T||!ROAD_DEST[dest]||typeof ROAD==="undefined"){openFight(b,done);return;}
    this.css();const P=roadPlan(G,dest,T.car||null,T.abs);
    /* v1.91.50 (playtest): a quick trip to a region you know — no drive, no hotel menu, no shop; the nights are rest */
    const fight=(cb)=>T.local?this.localRun(b,T,cb):openFight(b,cb);
    if(T.quick&&this.canQuick(G,dest)){this.arrive(G,T,P,null);fight(()=>{const n=P.nights||0;if(n){for(const f of roadRiders(G))f.fatigue=Math.max(0,(f.fatigue||0)-10*n);}
      G.log=G.log||[];G.log.push(`Back at camp from ${ROAD_DEST[dest].name}${n?` · rested at the hotel ${n} night(s), fatigue −${10*n}`:""}`);save();done();});return;}
    ROAD.open(dest,{paid:true,plan:P,onArrive:(P2,front)=>{this.arrive(G,T,P2||P,front);window.__rgHotelR=ROAD_DEST[dest].r;const go=()=>this.hotel(b,T,()=>fight(()=>this.night(T,P2||P,1,done))),A=this.firstArrive(G,ROAD_DEST[dest].r,dest),Bp=this.provArrive(G,dest,!!A);T.fa=A?1:0;
      const goB=()=>Bp?playScene(Bp,go,{bg:RG_RBG[ROAD_DEST[dest].r],look:"casual"}):go();
      if(A){playScene(A,goB,{bg:"gas_station",look:"casual"});}else goB();}});},
  /* v1.91.121 (Man): off-schedule fight — the call, the choice to go, then bout after bout */
  sideRun(T,X,done){const R=G.region,r=ROAD_DEST[T.dest].r,S=R.side[r];S.triedAbs=T.abs;rgTouch(G,X.cid);
    let go=0;playScene([...X.intro(G,ROAD_DEST[T.dest]),{n:"nar",t:"What do you do?",choice:[{t:X.go,fx:()=>{go=1;}},{t:X.no,then:X.noT(G)}]}],()=>{
      if(!go){save();done();return;}
      playScene(X.arrive(G),()=>this.sideBout(T,X,0,done),{bg:X.bg,look:"casual"});},{bg:this.hotelBg[r],look:"casual"});},
  sideBout(T,X,i,done){const R=G.region,r=ROAD_DEST[T.dest].r,S=R.side[r],N=X.foes.length,F=X.foes[i],K=QK[F.qk];
    const P=T.party||null,riders=roster(G).filter(f=>(!P||P.includes(f.id))&&!(f.injury>=3)).sort((a,b)=>(a.fatigue||0)-(b.fatigue||0));
    const fin=(won)=>{if(won){S.won=1;R.sideN=(R.sideN||0)+1;G.rep=(G.rep||0)+1;G.log=G.log||[];G.log.push(`${X.title} · won all ${N} bouts · fame +1`);}
      const end=()=>{if(won&&X.done)X.done(G,S.how);save();done();};playScene(won?X.win(G):X.lose(G),()=>{if(won&&X.after)X.after(G,T,end);else end();},{bg:X.bg,look:"casual"});};
    if(!riders.length){fin(false);return;}
    let pick=null;
    playScene([{n:"npc",who:K.name,t:F.t},{n:"nar",t:`Off-schedule fight, bout ${i+1}/${N} · who steps in?`,choice:[
      ...riders.slice(0,4).map(f=>({t:`Send ${f.name} (fatigue ${Math.round(f.fatigue||0)})`,fx:()=>{pick=f.id;}})),
      {t:"Back off for now, come back another time",then:[{n:"nar",t:"The camp backs off to the van, the thugs' laughter following them out."}]}]}],()=>{
      if(!pick){fin(false);return;}
      (T.sideFought=T.sideFought||[]).push(pick);const me=G.F[pick],inj=me.injury||0,opp=makeQ(G,F.qk,pick,`side_${r}_${T.abs}_${i}`);
      const b={id:`rgs${T.abs}_${r}_${i}`,a:pick,b:opp,week:G.week,tier:"quest",rounds:3,win:0,lose:0,region:{r,side:1},bg:X.ring,title:X.title};
      openFight(b,()=>{me.injury=inj;const L=R.lastRes,res=L&&L.bid===b.id?L.res:null;save();
        if(res!=="W"){fin(false);return;}
        if(i+1>=N){fin(true);return;}
        playScene([{n:"nar",t:`${me.name} wins! ${(X.between||[])[i]||""}`}],()=>this.sideBout(T,X,i+1,done),{bg:X.bg,look:"casual"});});},{bg:X.bg,look:"casual"});},
  /* v1.91.114 (Man): the champion meets the camp the first time it reaches each of her belt provinces (after her first-arrival scene, only the province part) */
  provArrive(G,dest,after){const R=G.region,D=ROAD_DEST[dest];if(!R||!D||!RG_PROV[dest])return null;R.provMet=R.provMet||{};if(R.provMet[dest])return null;
    const cid=RG_CID[D.r];if(R.joined&&R.joined[cid])return null;R.provMet[dest]=1;rgTouch(G,cid);const S=RG_PROV[dest](G,D);return after?S.body:[...S.meet,...S.body];},
  /* v1.91.76 (Man): drive → hotel → "head for the ring" → the bout */
  hotel(b,T,go,again){const D=ROAD_DEST[T.dest],me=G.F[b.a],op=G.F[b.b];if(!me||!op){go();return;}
    const girls=roadRiders(G).filter(f=>CANON_IDS.includes(f.id)).sort((a,b2)=>(b2.bond||0)-(a.bond||0)),menu=this.hotelMenu(T,D,girls,1,true);
    const intro=again?[]:[{n:"nar",t:`Checked into a hotel in ${D.name}. Everyone drops their bags. ${me.name} sits at the end of the bed, quietly wrapping her hands`},
      T.local?{n:"nar",t:`This trip is a holiday, but tonight the local ring of ${D.name} runs a knockout of eight locals — win three in a row and you're champion of the night. ${me.name} is already signed up`}:
      roadCoachIn(G)?{n:"coach",t:`Tonight ${op.name}, the province champion, fights in front of her home crowd tonight. Don't let the cheering rattle you.`}:{n:"nar",t:`Tonight ${op.name}, the province champion, fights in front of her home crowd tonight. Kru Daeng calls briefly: don't let the cheering rattle you.`}];
    playScene([...intro,{n:"nar",t:"There's still time before the bout. What now?",choice:menu}],()=>{save();
      if(T.goShop){T.goShop=0;this.shop(T,()=>this.hotel(b,T,go,1),1,1);return;}
      if(T.menuBack){T.menuBack=0;this.hotel(b,T,go,1);return;}
      T.goRing=0;playScene([{n:"nar",t:RG_TO_RING[(G.region.ringN=(G.region.ringN||0)+1)%RG_TO_RING.length]}],()=>go(),{bg:"hotel_room",look:"casual"});},{bg:"hotel_room",look:"casual"});},
  /* the first trip into a region: its champion comes to meet the camp on the way in */
  firstArrive(G,r,dest){const R=G.region;R.arrived=R.arrived||{};if(R.arrived[r]||!RG_ARRIVE[r])return null;R.arrived[r]=1;rgTouch(G,RG_CID[r]);return RG_ARRIVE[r](G,ROAD_DEST[dest]);},
  /* road fatigue for everyone on board (the fighter only half: the corner keeps her off her feet) · the shotgun seat is a small moment */
  arrive(G,T,P,front){window.__rgHotelR=(ROAD_DEST[T.dest]||{}).r||window.__rgHotelR;const fat=P.fat||0;for(const f of roadRiders(G)){const k=f.id===T.fid?.5:1;f.fatigue=Math.min(100,(f.fatigue||0)+Math.round(fat*k));}
    if(front&&G.F[front]){add(G,front,"bond",1);G.F[front].morale=Math.min(100,(G.F[front].morale||0)+2);}
    G.log=G.log||[];G.log.push(`The whole camp arrives in ${ROAD_DEST[T.dest].name} · fatigue +${fat}`);},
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
        playScene([{n:"nar",t:`The bout in ${D.name} is over. Everyone waits by the car.`,choice:[
          {t:"Head back to camp",then:[{n:"nar",t:"The car pulls out of town, and everyone is asleep before you even leave the province."}]},
          {t:`Stay one more night (rooms ${fmt(cost)})`,fx:G2=>{if(G2.cash<cost){T.extraNo=1;return;}G2.cash-=cost;T.extra=1;}}]}],
          ()=>{if(T.extra)this.night(T,{...P,nights:1},1,done);else{if(T.extraNo)toast("Not enough money for the rooms, so back to camp for now");this.home(T,done);}},{bg:this.hotelBg[r],look:"casual"});return;}
      return this.home(T,done);}
    /* v1.91.122 (Man): a quiet moment with the camp's own girls — at most one a trip, each moment once */
    if(!T.backShop&&!T.warmed&&(rgWarmTied(G,T)||Math.random()<(G.region.warmP!=null?G.region.warmP:.55))){T.warmed=1;const w=rgWarmPick(G,T);if(w){G.region.warm[w.id]=1;save();
      playScene(w.s(G,D,T),()=>this.night(T,P,n,done),{bg:w.bg==="night"?this.hotelBg[r]:w.bg,look:"casual"});return;}}
    const girls=roadRiders(G).filter(f=>CANON_IDS.includes(f.id)).sort((a,b)=>(b.bond||0)-(a.bond||0));
    const choice=this.hotelMenu(T,D,girls,n,false);
    const oddL=RG_ODD[r]||[],oddOn=!T.backShop&&oddL.length&&girls.length&&Math.random()<.4,odd=oddOn?oddL[Math.floor(Math.random()*oddL.length)]:null,og=girls.length?girls[Math.floor(Math.random()*girls.length)]:null,
      oddStep=odd&&og?[{inject:G2=>{const X=RG_ODD_FX[odd.fx]||RG_ODD_FX.none;X[1](G2);return [{n:"nar",t:odd.t.replace(/\{g\}/g,og.name)+(X[0]?` · ${X[0]}`:"")}];}}]:[];
    const back=T.backShop;T.backShop=0;
    playScene([...(back?[]:[{n:"nar",t:nights>1?`Night ${n} in ${D.name}`:`The whole camp stays the night in ${D.name}`}]),...oddStep,{n:"nar",t:"What shall we do tonight?",choice}],()=>{
      /* v1.91.78 (Man): the hotel souvenir shop — buy as many as you like, the night is still yours */
      if(T.goShop){T.goShop=0;this.shop(T,()=>{T.backShop=1;this.night(T,P,n,done);},1,1);return;}
      if(T.menuBack){T.menuBack=0;T.backShop=1;this.night(T,P,n,done);return;}this.night(T,P,n+1,done);},{bg:this.hotelBg[r],look:"casual"});},
  /* v1.91.82 (Man): the hotel menu in layers — go out ▸ pick who · go out with the champion · rest at the hotel · souvenirs · (before the bout) straight to the ring */
  hotelMenu(T,D,girls,n,pre){const r=D.r,cid=this.champId[r],C=RG[r],top=girls[0],back={t:"◂ Back",fx:()=>{T.menuBack=1;}};
    const outs=[...girls.map(g=>({t:`Out with ${g.name}`,fx:G2=>{add(G2,g.id,"bond",2);g.morale=Math.min(100,(g.morale||0)+4);},then:[{n:g.id,f:"happy",l:"casual",t:this.girlLine(g.id,D.name)}]})),
      ...(RG_OUT[T.dest]&&girls.length?[{t:`The whole team: ${RG_OUT[T.dest].t}`,fx:G2=>{for(const f of roadRiders(G2))f.morale=Math.min(100,(f.morale||0)+3);add(G2,girls[0].id,"bond",1);},then:[{n:"nar",t:RG_OUT[T.dest].l.replace(/\{g\}/g,girls[n%girls.length].name)+" · morale +3"}]}]:[]),back];
    /* v1.91.343 (Man): ask the local kru for a wai khru posture — once a trip, only after the camp has won here */
    const ramO=!pre&&!T.ramDone&&typeof ramLocalOffer==="function"?ramLocalOffer(G,T.dest):null;
    const ramOpt=ramO?[T.won?{t:`Ask to learn a wai khru posture from ${ramO.kru}`,fx:()=>{T.ramDone=1;},then:ramLocalSteps(G,T.dest,ramO,girls)}
      :{t:`Ask to learn a wai khru posture from ${ramO.kru} (win a bout here first)`,then:[{n:"npc",who:ramO.kru,t:"Never heard of your camp, never seen you fight… win in this town's ring first, then we'll talk."},{n:"nar",t:"You must win a bout in "+((ROAD_DEST[T.dest]||{}).name||"this province")+" first before the kru will teach"}],fx:()=>{T.menuBack=1;}}]:[];
    return [
      ...ramOpt,
      ...(outs.length>1?[{t:`Go out around ${D.name} ▸`,then:[{n:"nar",t:"Who do you ask out?",choice:outs}]}]:[]),
      {t:`Go out with ${C.champ} (champion of ${C.name})`,fx:G2=>{rgMeet(G2,cid,3);this.dateMark(G2,cid,T.dest);},
        then:[...this.dateLines(cid,D,T.dest),...rgJealStep(G,C.champ,3)]},
      {t:"Rest at the hotel (fatigue −10)",fx:G2=>{for(const f of roadRiders(G2))f.fatigue=Math.max(0,(f.fatigue||0)-10);},then:[{n:"nar",t:pre?"Everyone rests in the room until it's time to go to the ring · fatigue −10":"Everyone turns in early and wakes up fresh · fatigue −10"}]},
      ...(pre?[]:[{t:"Light training in the hotel parking lot",fx:G2=>{for(const f of roadRiders(G2)){f.exp=(f.exp||0)+6;f.fatigue=Math.min(100,(f.fatigue||0)+2);}},then:[{n:"nar",t:"Pad work under the parking-lot lights until the hotel guard comes to watch · EXP +6"}]}]),
      {t:`🛍 Buy souvenirs from ${D.name} (takes no time)`,fx:()=>{T.goShop=1;}},
      ...(pre?[{t:"Straight to the ring ▸",fx:()=>{T.goRing=1;}}]:[])];},
  home(T,done){window.__rgHotelR=null;const R=G.region;R.shopSeen=R.shopSeen||{};if(!T.shopDone){T.shopDone=1;if(!R.shopSeen[T.dest]){R.shopSeen[T.dest]=1;this.shop(T,()=>this.home(T,done),1);return;}} /* v1.91.166 (Man): the roadside shop stop only the first time per province — the hotel shop stays open every trip */G.log=G.log||[];G.log.push(`Back at camp from ${ROAD_DEST[T.dest].name}`);save();done();},
  /* v1.89.23: the souvenir shop on the way out of town — the only place regional souvenirs are sold; keep buying until you get back on the bus */
  shopIntro:{north:"On the way home the bus stops at a roadside souvenir shop. Paper umbrellas hang in rows; fine handwoven cloth lies folded on a wooden table.",
    isan:"On the way out of town the bus stops at the provincial silk centre. Triangle pillows are piled like a mountain; Praewa silk hangs behind glass.",
    central:"Before heading home the bus stops at a roadside Thai crafts shop. Khon masks stare down from the walls; Benjarong cups line the shelves.",
    south:"On the way out of town the bus stops at a seaside souvenir shop. Shadow puppets glow in the shopfront; pearls sit in a glass case."},
  shop(T,next,first,hotel){const r=ROAD_DEST[T.dest].r,L=SOUV_IDS.filter(k=>GIFTS[k].souv===r&&(!GIFTS[k].pv||GIFTS[k].pv===T.dest)).sort((a,b)=>(GIFTS[b].pv?1:0)-(GIFTS[a].pv?1:0));if(!L.length){next();return;}
    G.souv=G.souv||{};const st={};
    const choice=[...L.map(k=>({t:`Buy ${GIFTS[k].name} (${fmt(GIFTS[k].price)}${G.souv[k]?` · own ${G.souv[k]}`:""})`,
        fx:G2=>{if(G2.cash<GIFTS[k].price){st.no=1;return;}G2.cash-=GIFTS[k].price;G2.souv=G2.souv||{};G2.souv[k]=(G2.souv[k]||0)+1;st.got=k;}})),
      {t:hotel?"Enough, back to the room":first?"Nothing today, back on the bus":"That's enough, back on the bus",fx:()=>{st.end=1;}}];
    const pv=L.find(k=>GIFTS[k].pv),head=hotel&&first?[{n:"nar",t:`The souvenir shop next to the hotel still has its lights on.${pv?` ${GIFTS[pv].name} famous in ${ROAD_DEST[T.dest].name} is lined up out front`:""}`}]:first?[{n:"nar",t:this.shopIntro[r]},{n:"nar",t:"Souvenirs aren't cheap, but the girls will love them · buy now, give later (shops like this only on trips)"}]:[];
    playScene([...head,{n:"nar",t:first?"Pick up anything to take home?":"Anything else?",choice}],()=>{
      if(st.end){next();return;}if(st.no)toast("Not enough money");if(st.got)toast(`Bought: ${GIFTS[st.got].name} · give it under Camp › Souvenirs`);this.shop(T,next,0,hotel);},{bg:this.hotelBg[r],look:"casual"});},
  /* v1.91.114 (Man): her own night the first time in each province, then her usual nights in turn */
  dateMark(G,cid,dest){const R=G.region;R.dated=R.dated||{};if(RG_DATE[dest]&&!R.dated[dest]){R.dated[dest]=1;return;}R.dateN=R.dateN||{};R.dateN[cid]=(R.dateN[cid]||0)+1;},
  dateLines(cid,D,dest){const R=G.region;if(dest&&RG_DATE[dest]&&!(R.dated||{})[dest])return RG_DATE[dest](G);const P=RG_DATEP[cid];if(P&&P.length)return P[((R.dateN||{})[cid]||0)%P.length](G);
    const L={
    baibua:[{n:"baibua",f:"flustered",l:"casual",t:`The walking street's crowded tonight, jao… if we get separated, you can hold on to my sleeve, jao.`},{n:"nar",t:"Baibua walks slowly so you can keep up. Your hands almost touch a few times, but neither of you says anything."}],
    tabtim:[{n:"tabtim",f:"happy",l:"casual",t:"Let's go eat som tam! This place is so spicy… haha, my eyes are already watering, phi."},{n:"nar",t:"Tabtim laughs loud enough for the whole stall to hear, but when you hand her a tissue she goes quiet for a moment."}],
    alicia:[{n:"alicia",f:"flustered",l:"casual",t:"Don't get the wrong idea. I just wanted someone to walk with. The camera's off tonight…"},{n:"nar",t:"Alicia leaves her phone face down on the table all night. She never picks it up once."}],
    chaba:[{n:"chaba",f:"happy",l:"casual",t:"…The sea is pretty at night."},{n:"nar",t:"Chaba says nothing more, but she stays beside you until the tide reaches her ankles."}]};
    return L[cid]||[{n:"nar",t:`An evening walk in ${D.name}`}];},
  jealLine(id,champ){const L={kati:`The manager went for a walk with ${champ}? …No, I'm not asking.`,mali:`Mali saw that~ You went out with ${champ}, right? …Mali wants to go too.`,
    rin:`Out with ${champ} Two hours twelve minutes. I wasn't timing it. I just happened to look at the clock.`,ploy:`Out with ${champ}, huh? Good for you. …Why are you even asking?`,fah:`Oh, so you went out with ${champ}, huh! Fah's not sulking! Just… hungry!`};return L[id]||"…";},
  girlLine(id,city){const L={kati:`The night market in ${city} has so many sweets… could you buy me one? Just one, really.`,mali:`${city} is so pretty at night~ Thank you for bringing Mali. I'll remember this.`,
    rin:`I noted three good places to eat in ${city}. Let's hit the first one; we have just enough time.`,ploy:`Didn't ask you to bring me. …But, thanks.`,fah:`${city} has so much weird food! Fah's trying all of it. Manager's paying!`};return L[id]||`Tonight in ${city} was fun.`;},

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
        const T=RG_FIX.champ(cups,c.tries)+rgEdB(G,G.region.nc&&G.region.nc[r]?"nb":"cb")-(RG_SK_ADJ[r]||0)-(RG_SK_CUP[r]||0)*Math.min(3,cups); /* a lost series makes the rematch a little easier (v1.90.14) */setT(T);f.rgT=+T.toFixed(2);f.rgKey=key;}
      /* her tree is built at a fixed level (35 + cups, max 37) — never from your fighter's level, so heavy and casual players meet the same champion (v1.90.21 rule) */
      {const tl=RG_CH_SKLV+Math.min(2,cups);if(f.rgSkLv!==tl&&hasTree(id)){const lv=f.lvl;f.lvl=tl;this.autoLearn(G,id);f.lvl=lv;f.rgSkLv=tl;}}}
    return f;},
  seriesPurse(G){const cups=(G.region.cups||[]).length,w=Math.round((30000+cups*6000)*(1+Math.min(G.rep,50)/100)/100)*100;return {win:w,lose:Math.round(w*.4/100)*100};},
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
  startSeries(G,r,fid){const c=G.region.champ[r],me=G.F[fid];if(!c||c.state!=="letter"||!me||me.camp!=="player")return {ok:false,why:"Can't pick that fighter"};
    if(this.overTime(G))return {ok:false,why:"This Clash of the Four Regions is over · challenge again in the next edition"};
    Object.assign(c,{state:"series",fid,w:0,l:0,n:0,next:null,bo:(c.tries||0)>=1?1:3}); /* v1.91.166 (Man): a rematch after a lost series is one deciding bout */this.champFighter(G,r,me);
    const s=this.schedule(G,r,gameWeek(G)+1);if(!s){c.state="letter";c.fid=null;return {ok:false,why:"There aren't enough free weeks left this year for a title series"};}
    G.log=G.log||[];G.log.push(`${RG_TITLE[r]}: ${me.name} vs ${RG[r].champ} · bout 1, week ${s.wk}${s.season!==(G.season||1)?` (next year)`:""}`);
    return {ok:true,s};},
  seriesResult(G,r,p){const R=G.region,c=R.champ[r];if(!c||c.state!=="series")return;rgTouch(G,RG_CID[r]);const abs=c.next?c.next.abs:gameWeek(G),me=G.F[c.fid];
    c.n=(c.n||0)+1;if(p.res==="W")c.w++;else if(p.res==="L")c.l++;c.next=null;R.nextTripAbs=Math.max(R.nextTripAbs||0,abs+RG_TRIP_GAP);G.log=G.log||[];
    const need=c.bo===1?1:2;if(c.w>=need){c.state="won";c.wonAbs=abs;if(me)G.lastBig={a:me.id,b:this.champId[r],win:"A",wk:G.week,absWeek:gameWeek(G),shown:false,cup:r,cupName:RG[r].name}; /* v1.91.166 (Man): a regional title always gets the village news + aunties */(R.post=R.post||{})[r]=abs+1;R.cups=R.cups||[];if(!R.cups.includes(r))R.cups.push(r);G.cash+=RG_CUP_PRIZE;G.rep+=4;
      if(me){G.honors=G.honors||[];const key=`${G.season||1}:rg_${r}:${me.div}::${me.id}`;if(!G.honors.some(h=>h.key===key))G.honors.push({key,season:G.season||1,week:G.week,id:me.id,div:me.div,kind:"rg_"+r,opp:`${RG[r].champ} · won ${c.w}-${c.l}`});}
      /* v1.91.120 (Man): all four regional cups = national level — every fighter who won a cup this edition gets it in the hall */
      if(R.cups.length>=4&&!R.natDone){R.natDone=1;G.honors=G.honors||[];const ws=new Set();for(const h of G.honors)if(/^rg_/.test(h.kind)&&!(h.season&&((h.season-1)*52+(h.week||1))<(R.startAbs||0)))ws.add(h.id);
        for(const id of ws){const k=`${G.season||1}:rgnat:${rgEd(G)}::${id}`;if(!G.honors.some(h=>h.key===k))G.honors.push({key:k,season:G.season||1,week:G.week,id,div:(G.F[id]||{}).div,kind:"rgnat",opp:"All four cups · Four Regions Championship"});}}
      rgMsQ(G,{k:["cup1","cup2","cup3","nat"][Math.min(3,R.cups.length-1)],id:me?me.id:null,r});rgMeet(G,this.champId[r],4);R.just={r,kind:"cup",res:p.res,w:c.w,l:c.l};
      G.log.push(`${HONOR_LABEL["rg_"+r]}: ${me?me.name:""} ${c.w}-${c.l} ${RG[r].champ} · prize ${fmt(RG_CUP_PRIZE)}`);return;}
    if(c.l>=need){c.state="lost";c.tries=(c.tries||0)+1;c.letterAbs=abs+1;R.just={r,kind:"lost",res:p.res,w:c.w,l:c.l};
      G.log.push(`${RG_TITLE[r]}: ${RG[r].champ} keeps the title ${c.l}-${c.w}`);return;}
    R.just={r,kind:"bout",res:p.res,w:c.w,l:c.l,n:c.n};const s=this.schedule(G,r,abs+2); /* v1.90.17 (Man): bouts two weeks apart */
    /* between bout 1 and bout 2 the champion drops by the camp (round 4) — missed if bout 2 comes first */
    if(c.n===1&&!c.visit){c.visit="due";rgSay(G,r,`${RG[r].champ} is dropping by the camp`,(RG_VISITMSG[RG_CID0[r]]&&!(G.region.nc&&G.region.nc[r])?RG_VISITMSG[RG_CID0[r]]:`${RG[r].champ} sent word she'll drop by the camp before bout 2`)+`

(Welcome her under Fights › Four Regions Championship · before bout 2)`);}
    else if(c.n>=2&&c.visit==="due")c.visit="missed";
    G.log.push(`${RG_TITLE[r]} bout ${c.n}: ${p.res==="W"?"Win":p.res==="L"?"Loss":"Draw"} · score ${c.w}-${c.l}${s?` · next bout in week ${s.wk}`:""}`);},
  /* weekly: a hurt fighter gets the bout moved, a dropped bout is rescheduled, a lost series sends a new letter later */
  seriesWeekly(G){const R=G.region,now=gameWeek(G);
    {const n=(R.cups||[]).length;if(!R.close&&!R.endWarn&&n>=1&&n<4&&now>=(R.startAbs||0)+130){R.endWarn=1; /* v1.91.47: half a year of warning before the time limit */
      addMail(G,{kind:"letter",tone:"naka",from:"NAGA Energy Drink",title:"Clash of the Four Regions: about half a year left",body:"Dear Manager of Sirichai Camp,\n\nThis Clash of the Four Regions closes in about half a year. After that there will be no new challenges to the regional champions. Any series still under way will be fought to the end, and then comes the closing ceremony in Bangkok.\n\nIf there are cups left to win, win them before time runs out.\n\nNaka Energy Drink · Drink Naka, fight without end!"});}}
    for(const r of RG_ORDER){const c=R.champ[r];if(!c)continue;
      if(c.state==="lost"&&now>=(c.letterAbs||0)&&!this.overTime(G)){c.state="letter";c.fid=null;c.w=0;c.l=0;c.n=0;
        rgOrg(G,r,`${RG_TITLE[r]}: a new challenge`,`Dear Manager of Sirichai Camp,

${RG[r].champ}, the new champion of ${RG[r].name} is open to a title challenge again · the rematch is one deciding bout · pick your fighter under Fights › Four Regions`+((t=>t?`\n\n(${t})`:"")(this.tipText(G,r))));rgSay(G,r,`${RG_TITLE[r]}: a new challenge`,RG_CH[r].again);continue;}
      if(c.state!=="series")continue;const me=G.F[c.fid];
      if(!me||me.camp!=="player"){G.bookings=G.bookings.filter(b=>!(c.next&&b.id===c.next.bid));Object.assign(c,{state:"letter",fid:null,w:0,l:0,n:0,next:null});continue;}
      const x=c.next;
      if(!x){this.schedule(G,r,now+1);continue;}
      const booked=G.bookings.find(b=>b.id===x.bid),pend=(R.pend||[]).some(p=>p.bid===x.bid);
      if(x.abs<now&&!booked&&!pend){this.postpone(G,r,now+2,"The bout didn't go ahead as booked");continue;}
      if(x.abs===now&&me.injury>0){G.bookings=G.bookings.filter(b=>b.id!==x.bid);this.postpone(G,r,now+me.injury+1,`${me.name} is still injured`);continue;}
      this.ensureBooking(G,r);}},
  postpone(G,r,from,why){const c=G.region.champ[r];c.next=null;const s=this.schedule(G,r,from);
    rgOrg(G,r,`Bout postponed: ${RG_TITLE[r]}`,`${why} · the organiser has moved bout ${(c.n||0)+1}${s?` to week ${s.wk}${s.season!==(G.season||1)?` (next year)`:""}`:""}`);rgSay(G,r,`Bout postponed: ${RG_TITLE[r]}`,RG_CH[r].wait);},
  /* the championship trip: drive (paid by the sponsor) → the champion before the bell → the bout → cup or hotel → home */
  seriesTrip(b,done){const r=b.region.r,c=G.region.champ[r],dest=RG[r].fin;
    if(!c||!ROAD_DEST[dest]||typeof ROAD==="undefined"){openFight(b,done);return;}
    this.css();const abs=c.next?c.next.abs:gameWeek(G),P=roadPlan(G,dest,null,abs),T={abs,dest,fid:b.a,series:1,bid:b.id};G.region.just=null;
    ROAD.open(dest,{paid:true,sponsor:true,plan:P,onArrive:(P2,front)=>{const PP=P2||P;this.arrive(G,T,PP,front);
      playScene(this.preBout(r,b),()=>openFight2(b,()=>this.afterBout(T,PP,done)),{bg:"rg_"+RG_CH[r].ring,look:"fight"});}});},
  preBout(r,b){const c=G.region.champ[r],H=RG_CH[r],cid=this.champId[r],me=G.F[b.a],n=b.region.series,sc=`${c.w}-${c.l}`;
    const t=c.tries||0,head={n:"nar",t:`${H.venue} · ${RG_TITLE[r]} bout ${n}${n>1?` · score ${me.name} ${sc} ${RG[r].champ}`:""}${t?` · rematch no. ${t}`:""}`};
    const NC=G.region.nc&&G.region.nc[r],bi=n===1?0:c.w===1&&c.l===1?2:1,P2=t?(NC?RG_PRE2._nc:RG_PRE2[cid]):null,line=P2&&P2[bi]?P2[bi][(t-1)%P2[bi].length]:H.pre[bi];
    const mine=CANON_IDS.includes(me.id)?[{n:me.id,f:"angry",l:"fight",...(NC?{}:{with:cid}),t:t&&n===1&&RG_REPLY2[me.id]?RG_REPLY2[me.id]:me.id===H.pair?H.pairLine:H.reply}]:[{n:"nar",t:`${me.name} nods and walks back to the red corner`}];
    return [head,...(rgEd(G)>=2&&n===1&&!NC?[{n:"nar",t:`${RG[r].champ} kept the regional title for another reign, and is stronger than three years ago`}]:[]),{...this.spk(r,n===1?"happy":"angry","fight"),t:line(me.name)},...mine];},
  afterBout(T,P,done){const R=G.region,J=R.just;R.just=null;if(J&&(J.kind==="cup"||J.res==="W"))T.won=1; /* v1.91.343: a win here opens the local kru's posture lesson at the hotel */const r=ROAD_DEST[T.dest].r,H=RG_CH[r],cid=this.champId[r];
    if(!J){this.home(T,done);return;}
    if(J.kind==="cup"){AU.startMusic&&AU.startMusic("victory");AU.sfx&&AU.sfx("champ");
      {const aw={kind:"rg_"+r,key:"cup"+r};AU.startMusic("victory");AU.sfx("champ");playScene(H.cup(G,J),()=>{AU.startMusic("hub");T.cupNight=rgEd(G)===1?1:0;this.night(T,P,1,done);},{bg:"rg_"+H.ring,look:"fight",award:aw});
        [600,1300,2200,3300,4700,6200].forEach(ms=>setTimeout(()=>{if(UI.scene&&UI.scene.award===aw)AU.sfx("pop");},ms));}return;} /* v1.91.14: the cup gets the ceremony overlay, fireworks and the victory song */
    const t2=(R.champ[r]||{}).tries||0,P2=t2?((R.nc&&R.nc[r])?RG_POST2._nc:RG_POST2[cid]):null,L2=P2&&(J.res==="W"?P2.lose:P2.win);
    const steps=J.kind==="lost"?H.lost(G,J):[{...this.spk(r,J.res==="W"?"sad":"happy","fight"),t:L2&&L2.length?L2[(t2+(J.n||1))%L2.length]:(J.res==="W"?H.lose:H.win)[Math.min(2,(J.n||1)-1)]},
      {n:"nar",t:`Score now ${J.w}-${J.l} · next bout in about 2 weeks`}];
    playScene(steps,()=>this.night(T,P,1,done),{bg:"rg_"+H.ring,look:"fight"});},
  /* the series fighter picker (modal) */
  /* v1.91.50 (playtest): Daeng watches the champion's tapes and says who fits — a player sending the wrong girl lost a series ten times without knowing why */
  /* v1.91.57 (Man): Daeng names the champion's weak spot, not the girl to send — the player works out who fits (fighter styles show on each fighter's page) */
  tipFor(G,r){const H=RG_CH[r],S=(H&&H.sty)||[];if(!S.length||typeof FSTYLE_BEATS==="undefined")return null;
    const sc=Object.keys(FSTYLE_BEATS).map(x=>[x,S.filter(y=>FSTYLE_BEATS[x].includes(y)).length]).sort((a,b)=>b[1]-a[1]);const top=sc[0][1];return top?{weak:sc.filter(x=>x[1]===top).map(x=>x[0]).slice(0,2)}:null;},
  tipText(G,r){const t=this.tipFor(G,r);if(!t)return "";const D={power:"stands and trades heavy punches",pressure:"keeps pressing forward",counter:"stays patient and counters",footwork:"moves fast with good footwork",inside:"gets inside and stays close"};
    return `Coach Daeng watched the tapes of ${RG[r].champ} · weak spot: she hates facing someone who ${t.weak.map(x=>D[x]).join(" or someone who ")}`;},
  seriesHTML(r){const C=RG[r],H=RG_CH[r],c=G.region.champ[r],R=roster(G).filter(f=>!f.injury);if(!UI.rgFid||!R.some(f=>f.id===UI.rgFid))UI.rgFid=R[0]?R[0].id:null;
    const pay=this.seriesPurse(G);
    return `<h2>${esc(RG_TITLE[r])}</h2><p class="meta">${esc(C.champ)} · ${esc(C.nick)} · venue ${esc(ROAD_DEST[C.fin].name)}</p>
     <div class="kv-row"><span>Format</span><b>${(G.region.champ[r].tries||0)?"Rematch · one deciding bout · 5 rounds":"Best of 3 · 5 rounds each · about 2 weeks apart"}</b></div>${(G.region.champ[r].tries||0)?`<div class="kv-row"><span>Rematch</span><b class="goldt">Series lost so far: ${G.region.champ[r].tries} · the camp knows this champion's game better now</b></div>`:""}
     ${(t=>t?`<p class="goldt rg-tip">${rgPx("tape")}${esc(t)}</p>`:"")(this.tipText(G,r))}
     <div class="kv-row"><span>Strength of ${esc(C.champ)}</span><b>${esc(H.perk.name)}</b></div><p class="meta">${esc(H.perk.desc)}</p>
     <div class="kv-row"><span>Purse per bout</span><b class="num">${fmt(pay.win)} / loss ${fmt(pay.lose)}</b></div><div class="kv-row"><span>Cup prize</span><b class="num">${fmt(RG_CUP_PRIZE)}</b></div>
     <h3>Who fights the whole series</h3>${R.length?`<div class="rg-pick">${R.map(f=>`<button class="btn sm" data-act="rgsfid" data-v="${f.id}" aria-pressed="${f.id===UI.rgFid}">${faceImg(f,"sm")}${esc(f.name)} <small>Lv.${f.lvl||1}</small></button>`).join("")}</div>`:`<p class="redt">Nobody is fit to fight</p>`}
     <p class="meta">Once picked, she fights the whole series · an injury postpones the bout · the organiser pays travel for every bout ${c.tries?` · attempt ${c.tries+1}`:""}</p>
     <div class="mfoot"><button class="btn" data-act="closeModal">Not now</button><button class="btn primary" data-act="rgsgo" data-v="${r}" ${UI.rgFid?"":"disabled"}>Accept the challenge</button></div>`;},
  finRow(r){const C=RG[r],c=G.region.champ[r]||{},n=this.beltCount(G,r),F=ROAD_DEST[C.fin],me=G.F[c.fid];
    const st=c.state==="won"?`<span class="rg-belt">${rgPx("cup")} Cup won</span>`:n<4?`<span class="meta">${rgPx("lock")} Win all 4 belts first (${n}/4)</span>`
      :c.state==="letter"?`<button class="btn sm gold" data-act="rgser" data-v="${r}">Pick a title fighter</button>`
      :c.state==="series"?`<span class="meta">${me?esc(me.name):""} ${c.w}-${c.l}${c.next?` · bout ${c.next.n} week ${c.next.wk}${c.next.season!==(G.season||1)?` (next year)`:""}`:""}</span>${c.visit==="due"?`<button class="btn sm gold" data-act="rgvisit" data-v="${r}">Welcome ${esc(C.champ)} to camp</button>`:c.visit==="done"?`<button class="btn sm" data-act="rgduel" data-v="${r}">Practice duel</button>`:""}`
      :c.state==="lost"?`<span class="meta">${esc(C.champ)} kept her title · ${this.overTime(G)?"this edition's time is up":"waiting for a new challenge letter"}</span>`:`<span class="meta">${rgPx("mail")} Waiting for the champion's letter</span>`;
    const chat=""; /* v1.91.72 (Man): her chat lives in the Characters tab like everyone else's — no chat button on the region card */
    const R=G.region,cid=RG_CID[r],gap=(R.meet||{})[cid]>0&&(R.meetT||{})[cid]!=null?gameWeek(G)-R.meetT[cid]:0;
    return `<div class="rg-prov rg-fin"><span><b>${esc(F.name)}</b> <small>regional championship ring</small>${gap>=3?`<small class="rg-miss">${rgPx("think")}${gap} weeks since you last saw ${esc(C.champ)}</small>`:""}</span>${chat}${st}</div>`;},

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
@media (prefers-reduced-motion:reduce){.rg-finbtn.hot,.rg-nstrip{animation:none}}.rg-pairtag small{color:#ffd36a}.rgt-dev{margin-top:.6rem;padding:.5rem;border:2px dashed #8fd3ff;display:grid;gap:.4rem}.rgt-dev>div{display:flex;flex-wrap:wrap;gap:5px;align-items:center}.rgt-dev small{opacity:.75;margin-right:4px}.rgt-reg{border-left:6px solid var(--rc);padding:.3rem .5rem;background:rgba(0,0,0,.12)}.rgt-pv{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}.rgt-pv .btn{display:grid;text-align:left}.rgt-pv .btn small{opacity:.75}.rg-load{position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;background:#07040c url(${ASSET}bg_naka_underground.webp) center/cover}.rgl-in{background:rgba(8,4,10,.82);box-shadow:inset 0 0 0 3px #c41d33;padding:1rem 1.2rem;max-width:min(90vw,520px);display:grid;gap:.6rem;color:#f3e9ff}.rgl-in b{color:#ff5a6c;font-size:1.2rem}.rgl-in p{margin:0;line-height:1.5}.rgl-bar{height:10px;background:#2a0d14;box-shadow:inset 0 0 0 2px #5a1520}.rgl-bar i{display:block;height:100%;width:0;background:#e0283c;transition:width .2s}.fprep3{display:grid;gap:6px;margin:.4rem 0}.fprep3 h4{margin:0;color:#ff7a8a}.fprep3 .btn{text-align:left;display:grid;justify-items:start;padding:.5rem .8rem}.fprep3 .btn.gold{box-shadow:inset 0 0 0 3px #ffcf4a}.fprep3 .btn small{opacity:.8}.rg-show{position:fixed;inset:0;z-index:9000;background:#07040c;display:flex;align-items:center;justify-content:center}.rgs-in{position:relative;width:min(100vw,960px)}.rg-show canvas{width:100%;height:auto;display:block;image-rendering:auto}.rgs-cap{min-height:3.2em;padding:.7rem 1rem;color:#f3e9ff;font-size:1.05rem;line-height:1.5;background:linear-gradient(180deg,#1a1028,#0d0815);border-top:3px solid #ff4d6d}.rgs-skip{position:absolute;top:.5rem;right:.5rem}.rg-quick{display:grid;grid-template-columns:auto 1fr;column-gap:.5rem;align-items:center;margin:.6rem 0;cursor:pointer}.rg-quick small{grid-column:2}.rg-pick{display:flex;flex-wrap:wrap;gap:.4rem;margin:.4rem 0}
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
    return `<p class="meta">Fuel this week <b class="rg-fuel ${b}">฿${p.toFixed(2)}/L · ${b==="cheap"?"cheap":b==="high"?"pricey":"Normal"}</b> · ${esc(roadFuelHint(G))}</p>`;},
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
  lbName(G,k){if(k.startsWith("pc:")){const d=k.slice(3);return {n:this.oppName(G,d),c:`Provincial champion ${ROAD_DEST[d]?ROAD_DEST[d].name:""}`,col:RG[ROAD_DEST[d].r].col};}
    if(k.startsWith("rc:")){const r=k.slice(3);return {n:RG[r].champ,c:`Champion ${RG[r].name}`,col:RG[r].col,rc:1};}
    const f=G.F[k];return {n:f?f.name:k,c:"Sirichai Camp",us:1,f};},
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
    const mv=k=>{const p=L.prev[k],c=S.indexOf(k)+1;return !p?`<i class="lb-mv new">new</i>`:p>c?`<i class="lb-mv up">▲${p-c}</i>`:p<c?`<i class="lb-mv dn">▼${c-p}</i>`:`<i class="lb-mv">–</i>`;};
    const rows=S.map((k,i)=>{const N=this.lbName(G,k),fm=(L.form[k]||[]).map(x=>`<b class="fm ${x}">${x==="W"?"W":x==="L"?"L":"D"}</b>`).join("");
      return `<div class="lb-row ${N.us?"us":""}" style="--rc:${N.col||"#c8283c"}"><span class="lb-n">${i+1}</span>${mv(k)}<span class="lb-who">${N.f?faceImg(N.f,"sm"):""}<span><b>${esc(N.n)}</b><small>${esc(N.c)}</small></span></span><span class="lb-rec">${L.w[k]||0}-${L.l[k]||0}${L.d[k]?`-${L.d[k]}`:""}<small>${L.ko[k]?`KO ${L.ko[k]}`:""}</small><span class="lb-fm">${fm}</span></span><b class="lb-pts">${L.pts[k]||0}</b></div>`;}).join("");
    const nm=k=>esc(this.lbName(G,k).n);
    const log=L.log.length?L.log.slice(0,10).map(x=>`<div class="kv-row"><span><small>Week ${x.wk}</small> ${nm(x.a)} <b>${x.r==="W"?"Win":x.r==="L"?"Loss":"Draw"}</b> ${nm(x.b)}${x.stop&&x.r!=="D"?" <small>(inside the distance)</small>":""}</span><span class="num">+${x.pa} / +${x.pb}</span></div>`).join(""):`<p class="meta">No bouts yet this edition</p>`;
    return `<section class="px card rg-head"><div><h3>Four Regions Championship standings</h3><span class="meta">Edition ${R.edition||1}${this.nextEdTxt(G)}</span></div>
      <p class="meta">Win 3 pts · win inside the distance +1 · draw 1 · province and regional champions fight each other twice a week · arrows compare with the start of the week · travel from the 🚐 button by the camp vehicle on the home screen</p>
      ${this.overTime(G)?`<p class="meta redt">This edition has run out of time</p>`:""}</section>
      <section class="px card"><div class="lb-head"><span>#</span><span></span><span>Fighter</span><span>Record</span><span>Pts</span></div>${rows}</section>
      <section class="px card"><h4>Latest bouts</h4>${log}</section>`;},
  html(){this.css();
    if(!G.region){const t=(G.honors||[]).filter(h=>h.kind==="province").length;
      return `<section class="px card"><h3>Four Regions Championship</h3><p>The national tournament sends its invitation once year 5 is over and the camp has won 3 provincial titles.</p>
       <div class="kv-row"><span>Year</span><b>${G.season||1} / 6</b></div><div class="kv-row"><span>Provincial titles</span><b>${t} / 3</b></div>
       ${!REGION_LIVE?`<div class="mfoot"><button class="btn gold" data-act="rgdevstart">Open the chapter now (test mode)</button></div>`:""}</section>`;}
    rgApply(G);const R=G.region,T=R.trip,cups=(R.cups||[]).length,belts=this.beltTotal(G),nx=T?null:this.tripWeek(G);
    const tripCard=T?`<section class="px card rg-trip"><h3>Planned trip</h3><div class="kv-row"><span>${esc(ROAD_DEST[T.dest].name)} · ${esc(RG[ROAD_DEST[T.dest].r].name)}</span><b>Week ${T.wk}</b></div>
       <div class="kv-row"><span>Fighter</span><b>${G.F[T.fid]?esc(G.F[T.fid].name):"-"}</b></div><div class="kv-row"><span>Opponent</span><b>${G.F[T.opp]?esc(G.F[T.opp].name):"-"}</b></div>
       <div class="kv-row"><span>Travel cost (paid)</span><b class="num">${fmt(T.cost)}</b></div>
       <p class="meta">The whole camp travels together that week, so no other bouts.</p><div class="mfoot"><button class="btn" data-act="rgcancel">Cancel trip (refund)</button></div></section>`:"";
    const regs=RG_ORDER.map(r=>{const C=RG[r],b=R.belts[r]||{},n=this.beltCount(G,r),ch=R.champ[r]||{},F=ROAD_DEST[C.fin];
      const rows=C.prov.map(p=>{const D=ROAD_DEST[p],got=b[p],nights=roadNights(D.km);
        const P=R.pc&&R.pc[p];return `<div class="rg-prov"><span><b>${esc(D.name)}</b> <small>${D.km} km · ${nights?`Stay ${nights} night(s)`:"Day trip"}</small>${P?this.histHTML(P,p,`Provincial champion: ${rgNm(P,p)}`):""}</span>${got?`<span class="rg-belt">${rgPx("belt")} Belt won</span>`:`<button class="btn sm${T||!nx?"":" primary"}" data-act="rgplan" data-v="${p}" ${T||!nx?"disabled":""}>Plan</button>`}</div>`;}).join("");
      const fin=this.finRow(r);
      return `<section class="px card rg-reg" style="--rc:${C.col}"><h3>${esc(C.name)}</h3><div class="rg-champ">Regional champion: <b>${esc(C.champ)}</b> · ${esc(C.nick)}${R.nc&&R.nc[r]?this.histHTML(R.nc[r],R.nc[r].home,"The new regional champion's story"):""}</div>${rows}${fin}</section>`;}).join("");
    return `${!R.gala?`<p class="meta rg-gala">${rgPx("party")} The Four Regions Cup opening gala in Bangkok ${R.galaAbs!=null&&gameWeek(G)<R.galaAbs?"is held at the end of next week":"is held at the end of this week"} · the whole camp is invited</p>`:""}${this.nagaStrip(G)}${this.boardHTML2(G)}
     ${!REGION_LIVE?`<p class="meta">Test mode: <button class="btn sm" data-act="rggala" data-v="gala">Watch the gala</button> <button class="btn sm" data-act="rgclosetest">Watch the closing</button> Underground test fight (open rules): ${NL_ORDER.map(k=>`<button class="btn sm" data-act="nltest" data-v="${k}">${esc(NL[k].name)}</button>`).join(" ")}${(R.cups||[]).length?` <button class="btn sm" data-act="rggala" data-v="c1">Watch the green envelope scene</button>`:""}</p>`:""}${!REGION_LIVE?`<details class="rg-dev"><summary>Test mode: old cards</summary>${this.finalCard(G)}${this.legendCard(G)}<div class="rg-grid">${regs}</div></details>`:""}`;},
  /* v1.91.85 (Man): the warehouse 5v5 also sits as a strip on the regional tab (not only in the black letter); after the first win it opens the other levels */
  nagaStrip(G){const R=G.region,F=R&&R.final;if(!F)return "";const now=gameWeek(G);
    if(!F.won){const ready=now>=F.abs;
      return `<div class="px rg-nstrip"><span class="rg-ncard">${rgPx("card")}</span><span><b>Underground 5 vs 5 · Naga League</b><small>Old Khlong Toei dock warehouse · open rules · best of 5${F.tries?` · tried ${F.tries} times`:""}</small></span>${ready?`<button class="btn red rg-nbtn" data-act="rgfline">To the warehouse ▸</button>`:`<span class="rg-nwait">Open from week ${((F.abs-1)%52)+1}<small>${F.abs-now} weeks</small></span>`}</div>`;}
    return `<div class="px rg-nstrip won"><span class="rg-ncard">${rgPx("card")}</span><span><b>Underground 5 vs 5 · won ${esc(F.score||"")}</b><small>Pick your next level</small></span><span class="rg-nlv"><button class="btn gold rg-nbtn" data-act="rglegopen">✦ Legend tier ▸</button></span></div>`;},
  /* quick trips: only once the region's first meeting and this province's own story have been seen */
  /* v1.91.50 (playtest): a champion coming to visit shows on the home screen too — it was easy to miss on the regional tab */
  visitBanner(G){const R=G.region;if(!R||!R.champ)return "";const r=RG_ORDER.find(x=>R.champ[x]&&R.champ[x].visit==="due");if(!r)return "";const cid=this.champId[r];
    return `<button class="px newfighter" data-act="rgvisit" data-v="${r}"><span class="newb">NEW!</span>${G.F[cid]?`<img src="${faceSrc(cid,"happy")}" alt="">`:""}<span><b>${esc(RG[r].champ)} is visiting the camp</b><small>Tap to welcome her · only until bout 2</small></span><span class="chev">▸</span></button>`;},
  canQuick(G,dest){const R=G.region,D=ROAD_DEST[dest];if(!R||!D)return false;return !!((R.arrived||{})[D.r])&&!(RG_TRIPX[dest]&&!((R.tx||{})[dest]))&&!(RG_PROV[dest]&&!((R.provMet||{})[dest]))&&!(RG_SIDE[D.r]&&!((R.side||{})[D.r]||{}).won&&!(R.joined&&R.joined[RG_SIDE[D.r].cid]));},
  /* v1.91.82 (Man): two popups — first who comes along (seats), then who fights (from those on board) with the bill */
  planHTML(dest){const D=ROAD_DEST[dest],C=RG[D.r],wk=this.tripWeek(G);if(!wk)return `<h2>${esc(D.name)}</h2><p>No free week left to travel this year</p>`;
    const RD=this.riders(G,wk),max=roadSeats(G),cand=roster(G).filter(f=>!f.injury||f.injury<3);
    if(!UI.rgParty){const pr=this.pairDue(G,dest);UI.rgParty=[...cand].sort((a,b)=>(b.id===pr)-(a.id===pr)||(b.bond||0)-(a.bond||0)).map(f=>f.id).slice(0,max);}
    UI.rgParty=UI.rgParty.filter(id=>cand.some(f=>f.id===id)).slice(0,max);
    const head=`<h2>${esc(D.name)} <small class="meta">· ${esc(C.name)}</small></h2>
     <p class="meta">Travel in week <b>${wk}</b> · ${D.km} km · ${roadNights(D.km)?`Stay ${roadNights(D.km)} night(s)`:"Day trip"} · ${((G.region.belts||{})[D.r]||{})[dest]?`belt already won · a holiday + the <b>local ring</b> (3-fight knockout, random opponents, a purse for every win)`:`opponent: <b>${esc(this.oppName(G,dest))}</b>, province champion`}</p>`;
    if((UI.rgStep||1)===1){const okF=UI.rgParty.some(id=>RD.some(f=>f.id===id));
      return `${head}<p class="rg-step">Step 1/2 · Who comes along</p>
       <p class="meta">${roadCarKey(G)==="none"?`No camp vehicle · the bus takes any number, a ticket each · picked ${UI.rgParty.length} fighters in camp`:`${esc(roadCarName(roadCarKey(G)))} · ${(ROAD_CAR[roadCarKey(G)]||{}).seats} seats (the manager drives ${roadCoachIn(G)?" · Kru Daeng 1 seat":""}) · fighters who fit: <b>${max}</b> · picked ${UI.rgParty.length}/${max}`}</p>
       ${roadCoachAvail(G)?`<div class="rg-pick"><button class="btn sm" data-act="rgcoach" aria-pressed="${roadCoachIn(G)}"><img class="face sm" src="${faceSrc("coach","happy")}" alt="">Kru Daeng <small>${roadCoachIn(G)?"coming · reads tape, advises from the corner":"stays at camp · no advice this trip"}</small></button></div>`:`<p class="meta">Kru Daeng is on leave · no advice this trip</p>`}
       <div class="rg-pick">${cand.map(f=>{const on=UI.rgParty.includes(f.id),full=!on&&UI.rgParty.length>=max,pr=this.pairDue(G,dest)===f.id,fit=RD.some(x=>x.id===f.id);
         return `<button class="btn sm${pr?" rg-pairtag":""}" data-act="rgparty" data-v="${f.id}" aria-pressed="${on}" ${full?"disabled":""}>${faceImg(f,"sm")}${esc(f.name)}${fit?"":` <small>${f.injury?`injured ${f.injury} wk · cheering`:"can't fight"}</small>`}${pr?` <small>${rgPx("chat")} has a story with ${esc(C.champ)}</small>`:""}</button>`;}).join("")}</div>
       ${okF?"":`<p class="redt">Bring at least one fighter who is fit to fight</p>`}
       <div class="mfoot"><button class="btn" data-act="${UI.rgNow?"rgtravel":"closeModal"}">${UI.rgNow?"◂ Back":"Later"}</button><button class="btn primary" data-act="rgstep" data-v="2" ${okF?"":"disabled"}>Next · pick who fights ▸</button></div>`;}
    const R=RD.filter(f=>UI.rgParty.includes(f.id));if(!UI.rgFid||!R.some(f=>f.id===UI.rgFid))UI.rgFid=R[0]?R[0].id:null;
    const abs=this.base(G)+wk,P=roadPlan(G,dest,null,abs),now=!!UI.rgNow;
    /* v1.91.195 (playtest): the bill warns when the trip leaves the camp only a few weeks of running costs */
    const me=UI.rgFid&&G.F[UI.rgFid],poor=G.cash<P.total,line=(k,v)=>v?`<div class="kv-row"><span>${k}</span><b class="num">${fmt(v)}</b></div>`:"";
    return `${head}<p class="rg-step">Step 2/2 · Who fights</p>
     ${R.length?`<div class="rg-pick">${R.map(f=>`<button class="btn sm" data-act="rgfid" data-v="${f.id}" aria-pressed="${f.id===UI.rgFid}">${faceImg(f,"sm")}${esc(f.name)} <small>Lv.${f.lvl||1}</small></button>`).join("")}</div>`:`<p class="redt">No one on board is fit to fight</p>`}
     <p class="meta">Coming along: ${UI.rgParty.map(id=>esc(G.F[id]?G.F[id].name:"")).join(" · ")}</p>
     <h3>Travel cost, round trip</h3><div class="rg-bill"><div class="kv-row"><span>Vehicle</span><b>${esc(roadCarName(P.car))}</b></div>
      ${line(`${P.ft==="ev"?"Electricity":"Fuel"} ${Math.round(P.litres)} ${P.unit||"litre"} × ฿${P.price.toFixed(2)}`,P.fuel)}${line("Tolls",P.toll)}${line(`Bus tickets × ${P.onBus}`,P.bus)}${line(`Lodging ${P.nights} night(s)`,P.lodge)}${line(`Food × ${P.people}`,P.food)}
      <div class="kv-row"><span><b>Total</b></span><b class="num ${poor?"redt":"goldt"}">${fmt(P.total)}</b></div><div class="kv-row"><span>Camp cash after paying</span><b class="num ${poor?"redt":""}">${fmt(G.cash-P.total)}</b></div></div>
      ${(()=>{const net=typeof weeklyNet==="function"?weeklyNet(G):0,left=G.cash-P.total;return !poor&&net<0&&left<-net*4?`<p class="redt">After this trip, cash covers about ${Math.max(0,Math.floor(left/-net))} weeks of camp costs (net spend ${fmt(-net)}/wk) · careful not to go into the red</p>`:"";})()}
     <p class="meta">Travelling together: ${P.people} people (incl. the manager ${roadCoachIn(G)?" and Kru Daeng":""}) · those who stay train as programmed · no other fights that week · travel fatigue about +${P.fat} each ${P.car==="none"?" · the camp has no vehicle yet, so it's the bus (pricier and more tiring)":""}</p>
     ${this.canQuick(G,dest)?`<label class="rg-quick"><input type="checkbox" data-act="rgquick" ${G.region.quickPref?"checked":""}> Quick trip <small class="meta">skip the drive, the hotel nights and the souvenir shop · nights away count as rest</small></label>`:""}
     <div class="mfoot"><button class="btn" data-act="rgstep" data-v="1">◂ Who comes along</button>${now&&wk===G.week?`<button class="btn primary" data-act="rggonow" data-v="${dest}" ${me&&!poor?"":"disabled"}>${poor?"Not enough money":"Set off now ▸"}</button>`:`<button class="btn primary" data-act="rggo" data-v="${dest}" ${me&&!poor?"":"disabled"}>${poor?"Not enough money":"Confirm the trip"}</button>`}</div>
     ${now&&wk===G.week?`<p class="meta center">Setting off ends this week right away (training → drive → hotel → ring)</p>`:""}`;},
  /* v1.91.76 (Man): the "travel" button at the camp vehicle — pick a province, then go this week */
  travelOk(G){const R=G.region;return !!(R&&R.belts&&regionOn()&&R.gala&&R.galaDone!==0);}, /* v1.91.93 (Man): the van stays on the road after the belts are won — holidays and the local ring */
  /* v1.91.78 (Man): once a region's four belts are in, its title match shows in the travel popup as a big blinking button */
  finBtn(G,r){const c=G.region.champ[r]||{};if(this.beltCount(G,r)<4||c.state==="won"||c.state==="locked")return "";const C=RG[r],hot=c.state==="letter"||(c.state==="series"&&c.visit==="due");
    return `<button class="btn rg-finbtn ${hot?"hot":""}" data-act="rgfinopen" data-v="${r}">${rgPx("vs")} Title match · ${esc(C.name)} · ${esc(C.champ)}<small>${c.state==="letter"?"Pick your title fighter":c.state==="series"?`${c.w}-${c.l}${c.next?` · bout ${c.next.n} week ${c.next.wk}`:""}${c.visit==="due"?" · she'll drop by the camp":""}`:c.state==="lost"?"Waiting for a new challenge":"Waiting for her letter"}</small></button>`;},
  finHTML(r){const C=RG[r];return `<h2>${rgPx("vs")} Final ${esc(C.name)}</h2><div class="rg-reg" style="--rc:${C.col}">${this.finRow(r)}</div><div class="mfoot"><button class="btn" data-act="rgtravel">◂ Back</button></div>`;},
  travelHTML(G){const R=G.region,wk=this.tripWeek(G),now=wk===G.week;
    if(R.trip){const T=R.trip,D=ROAD_DEST[T.dest];return `<h2>🚐 Travel · Four Regions Championship</h2><p>Trip booked to <b>${esc(D?D.name:"")}</b> week ${T.wk} booked · ${esc(G.F[T.fid]?G.F[T.fid].name:"")} fights</p><p class="meta">When that week comes, end the week to set off</p><div class="mfoot"><button class="btn" data-act="rgcancel">Cancel trip (refund)</button><button class="btn primary" data-act="closeModal">Close</button></div>`;}
    const rows=RG_ORDER.map(r=>{const C=RG[r],B=(R.belts||{})[r]||{};return `<div class="rgt-reg" style="--rc:${C.col}"><b>${esc(C.name)}</b><div class="rgt-pv">${C.prov.map(p=>{const D=ROAD_DEST[p];if(!D)return "";const got=!!B[p];
      return `<button class="btn sm ${got?"":"gold"}" data-act="rgtravelto" data-v="${p}">${esc(D.name)}<small>${got?`holiday · local ring`:`${D.km} km`}</small></button>`;}).join("")}</div>${this.finBtn(G,r)}</div>`;}).join("");
    return `<h2>🚐 Travel · Four Regions Championship</h2>${roadSignHTML(G)}<p class="meta">${!wk?"No free week left to travel this year":now?"Pick a province and set off this week":`Can't leave this week · next possible week ${wk} (you can book ahead)`}</p>
      <div class="rgt-list">${rows}</div>${G.devTravel?this.travelDevHTML(G):""}<div class="mfoot"><button class="btn" data-act="closeModal">Close</button></div>`;},
  /* v1.91.77 (Man): the travel test save (#demo=travel_test) gets a small test panel — swap the camp vehicle, send Kru Daeng on leave, reset */
  travelDevHTML(G){const cur=roadCarKey(G),cars=["none","tuktuk","citycar","pickup","songthaew","minibus","vipvan","evsuv","evvan","limo","tourbus"],away=!roadCoachIn(G);
    return `<div class="rgt-dev"><b>🧪 Travel test mode</b>
      <div><small>Camp vehicle</small>${cars.map(k=>`<button class="btn sm ${k===cur?"gold":""}" data-act="rgtdev" data-v="car:${k}">${esc(roadCarName(k))} · ${Math.max(1,(k==="none"?4:ROAD_CAR[k].seats)-1-(away?0:1))} fighters</button>`).join("")}</div>
      <div><button class="btn sm ${away?"gold":""}" data-act="rgtdev" data-v="coach">${away?"Kru Daeng on leave (tap to bring back)":"Send Kru Daeng on leave"}</button><button class="btn sm" data-act="rgtdev" data-v="reset">Reset: cancel trip · return belts · cash ฿200,000</button><button class="btn sm" data-act="rgtdev" data-v="quick">${G.region.quickPref?"Close":"On"} quick trip</button></div></div>`;}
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
    const ps=R.closeDare?"\n\nP.S. That night you told me to send my fighters to your camp. I am sending five.":R.closeFace?"\n\nP.S. My daughter never asks anyone's name. That night she asked yours.":"";
    addMail(G,{kind:"letter",tone:"black",bk:1,from:"Krerk Naka",title:"Black card",body:`To the manager of Sirichai Camp,

For three years I have hosted the Four Regions Championship, waiting for those four champions. You are the reason they did not come.

So let us find out how long a camp that teaches people to say no can stay standing.

Five vs five · the old drinks-factory warehouse, Khlong Toei Port
From week ${wk} onward
Open rules: throws and locks allowed · no prize, no press, no excuses

The door is open every night. Send your fighters.

— Krerk Naka ${ps}`});},
  letterAct(m){const R=G.region,F=R&&R.final;if(!F)return "";if(m.lg)return `<button class="btn gold big" data-act="rglegopen">✦ Open the legend tier ▸</button>`;if(F.won)return `<p class="meta center">Sirichai Camp won the underground night ${esc(F.score||"")}</p>`;const now=gameWeek(G);
    return now<F.abs?`<p class="meta center">Open from week ${((F.abs-1)%52)+1} · trained ${F.abs-now} weeks</p>`:`<button class="btn red big" data-act="rgfline">${rgPx("card")} Go to the Khlong Toei warehouse ▸</button>`;},
  finalWeekly(G){const R=G.region,F=R.final,now=gameWeek(G);if(!F||F.intel||now<F.intelAbs)return;F.intel=1;
    addMail(G,{kind:"letter",tone:"naka",from:"(unsigned)",title:"Naka League team intel",body:"Don't ask who sent this\n\n"+NL_ORDER.map(k=>`${NL[k].name} · ${NL[k].art}\n${NL[k].tip||""}`).join("\n\n")+"\n\nLadda looks for old fight tapes of everyone in your camp. The ones she has never seen fight, she can't read.\n\nP.S. No need to return the tablet."});},
  finalCard(G){const R=G.region,F=R.final;if(!F)return "";const now=gameWeek(G),ready=now>=F.abs,wk=((F.abs-1)%52)+1;
    const team=F.intel?`<div class="rg-nl">${NL_ORDER.map(k=>`<div class="kv-row"><span><b>${esc(NL[k].name)}</b> <small>${esc(NL[k].art)}</small></span><small>${NL[k].nlsk.map(s=>esc(s.name)).join(" · ")}</small></div>`).join("")}</div>`:`<p class="meta">You know nothing about the Naka League team yet</p>`;
    if(F.won)return `<section class="px card rg-final won"><h3>Underground fight · Naka League</h3><p>Sirichai Camp won ${F.score||""} · ${F.beatLadda?"Ladda went down too":"Ladda is still unbeaten"}</p></section>`;
    return `<section class="px card rg-final"><h3>${rgPx("card")} Black card · Naka League underground fight</h3>
      <p class="meta">Five on five · first to three · open rules, throws and locks allowed · no prize ${F.tries?` · attempts so far: ${F.tries} times`:""} · pick each bout's fighter and counter plan on the fight-prep screen</p>
      <h4>Naka League team</h4>${team}
      <div class="mfoot">${ready?`<button class="btn primary" data-act="rgfline">${F.live?"Back into the warehouse ▸":"Go to the underground warehouse ▸"}</button>`:`<span class="meta">Available from week ${wk} · trained ${F.abs-now} more weeks</span>`}</div></section>`;},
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
    const el=document.createElement("div");el.className="rg-load";el.innerHTML=`<div class="rgl-in"><b>${rgPx("card")} Khlong Toei Port</b><p>The camp van turns into the alley of an abandoned warehouse. Its headlights find a steel door left ajar, waiting…</p><div class="rgl-bar"><i></i></div></div>`;document.body.appendChild(el);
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
      return `<div class="vsb"><h2>Bout ${NL_ORDER.indexOf(k)+1} · Who fights ${/^[A-Za-z]/.test(NL[k].name)?" ":""}${esc(NL[k].name)}</h2><p class="meta">${esc(NL[k].art)}</p>
        ${(()=>{const od=pool.map(f=>this.finalOdds(k,f)),best=Math.max(...pool.map((f,i)=>this.finalUses(F,f.id)>=this.finalCap(G)?-1:od[i]));return `<div class="vs-pick">${pool.map((f,i)=>{const u=this.finalUses(F,f.id),cap=this.finalCap(G),done=u>=cap,p=od[i],bd=p>=.45?["up","Advantage"]:p>=.25?["even","Even"]:["down","Disadvantage"];return `<button class="vs-pc${!done&&p===best?" best":""}" data-act="rgfset" data-v="${k}|${f.id}" ${done?"disabled":""}>
          <span class="vs-art">${this.vsArt(f,"r")}</span><b>${esc(f.name)}</b><small>Lv.${f.lvl||1}${done?(cap>1?" · already fought twice":" · already fought"):u?" · second bout of the night":""}</small>${done?"":`<i class="vs-odds ${bd[0]}">${bd[1]}${p===best?" · best pick":""}</i>`}</button>`;}).join("")}</div>`;})()}
        <p class="meta center">The corner's read on her current shape — prep plans not counted yet</p>
        ${this.finalCap(G)>1?`<p class="meta center">The camp has fewer than five fighters · one fighter may take two bouts tonight</p>`:""}
        <div class="mfoot"><button class="btn" data-act="rgfpickx">Back</button></div></div>`;}
    const stamp=(r,sd)=>r?`<i class="vs-st ${sd} ${r==="W"?"w":r==="L"?"l":"d"}">${r==="W"?"WIN":r==="L"?"LOSE":"DRAW"}</i>`:"";
    const rows=NL_ORDER.map((k,i)=>{const o=G.F["nl_"+k],kept=!!(K[k]&&!L[k]),me=kept?G.F[K[k]]:L[k]&&G.F[L[k]],r=C[k],their=r==="W"?"L":r==="L"?"W":r;
      return `<div class="vs-row ${r?"done":""} ${kept?"kept":""} ${k===next?"next":""}">
        <div class="vs-l ${r&&their!=="W"?"lost":""}"><span class="vs-art">${o?this.vsArt(o,"l",their==="W"):""}</span><span class="vs-tx">${(n=>`<b>${esc(n[0])}</b>${n[1]?`<em>${esc(n.slice(1).join(" "))}</em>`:""}`)(NL[k].name.split(" "))}<small>${esc(NL[k].art)}</small></span></div>
        <div class="vs-mid">VS<small>Bout ${i+1}</small></div>
        <button class="vs-r ${r&&r!=="W"?"lost":""}" data-act="rgfslot" data-v="${k}" ${r||k!==next?"disabled":""}>${me?`<span class="vs-tx"><b>${esc(me.name)}</b><small>${kept?"Won last time":`Lv.${me.lvl||1}`}</small></span><span class="vs-art">${this.vsArt(me,"r")}</span>`:`<span class="vs-tx vs-empty"><b>${k===next?"+ Pick fighter":"I'll wait"}</b></span>`}</button>${stamp(their,"vsl")}${stamp(r,"vsr")}</div>`;}).join("");
    const nk=next&&NL_ORDER.indexOf(next)+1,cap=this.finalCap(G),left=pool.filter(f=>this.finalUses(F,f.id)<cap).length;
    return `<div class="vsb"><div class="vs-head"><span class="vs-tl">Naka League</span><b class="vs-sc">${w>0||l>0?`${l} – ${w}`:"VS"}</b><span class="vs-tr">Sirichai Camp</span></div>
      <p class="meta vs-sub">Five vs five · first to three · tap the next bout's blue slot to pick a fighter, then prep the fight · lose and you restart from bout 1 next week · no lasting injuries ${cap>1?" · fewer than five fighters: one fighter may take two bouts":""}</p>
      <div class="vs-rows">${rows}</div>
      <div class="mfoot">${next?`${F.live?"":`<button class="btn" data-act="closeModal">Not yet</button>`}${left?`<button class="btn primary" data-act="rgfslot" data-v="${next}">Pick fighter for bout ${nk} ▸</button>`:`<button class="btn red" data-act="rgfforfeit">No fighters left · forfeit bout ${nk}</button>`}`:`<button class="btn primary" data-act="rgfend">See the result ▸</button>`}</div></div>`;},
  finalNext(){const R=G.region,F=R.final,C=F.cur=F.cur||{},k=NL_ORDER.find(x=>!C[x]);if(!k||!(F.line||{})[k])return;UI.modal=null;UI.rgPick=null;
    F.live=true;this.finalBout(k);},
  finalBout(k){const R=G.region,F=R.final,i=NL_ORDER.indexOf(k),me=G.F[F.line[k]];if(!me)return;
    const keep={injury:me.injury||0,fatigue:me.fatigue||0},o=nlFighter(G,k,me);
    const b={id:`nlf${F.tries||0}_${i}_${gameWeek(G)}`,a:me.id,b:o.id,week:G.week,tier:"exhibition",tierName:"Naka underground bout",rounds:5,win:0,lose:0,bg:"bg_naka_underground.webp",gprep:null,region:{nlfinal:k}};
    G.bookings.push(b);save();
    const S=NL_SAY[k],spk=t=>k==="ladda"?{n:"lada",l:"fight",f:"happy",t}:{n:"npc",who:NL[k].name,t},
      after=()=>{const res=F.cur[k],t=S&&(res==="W"?S.lose:res==="L"?S.win:null);const fin=()=>{UI.modal={type:"rgfline"};render();};
        if(t)playScene([spk(t)],fin,{bg:"naka_underground",look:"fight"});else if(k==="ladda"&&res==="L")playScene([{n:"nar",t:"Ladda walks back to her corner licking the blood off her knuckles, humming, then turns and waves at the Sirichai side like she just finished a game."}],fin,{bg:"naka_underground",look:"fight"});else fin();};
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
    return `<section class="px card rg-final rg-leg ${tot>=15?"won":""}"><h3>✦ Legend · Naka League <small class="meta">${tot}/15 stars</small></h3>
      <p class="meta">Optional · tougher than the underground final · one bout a week · injuries and fatigue count · ★ win · ★★ win without going down · ★★★ no knockdown and inside the distance · each new star gives stardust ${LEG_DUST}</p>
      <div class="rg-nl">${NL_ORDER.map(k=>`<div class="kv-row"><span><b>${esc(NL[k].name)}</b> <small>${esc(NL[k].art)}</small></span><span>${this.legStars(L[k]||0)} <button class="btn sm" data-act="rglegpick" data-v="${k}" ${used?"disabled":""}>Challenge ▸</button></span></div>`).join("")}</div>
      ${used?`<p class="meta">Already fought a legend bout this week</p>`:""}</section>`;},
  /* v1.91.78 (Man): the legend tier opens from a Naka letter (the regional tab is only the ranking board now) */
  legendMail(G){const R=G.region,F=R&&R.final;if(!F||!F.won||R.legMail)return;R.legMail=1;
    addMail(G,{kind:"letter",tone:"naka",lg:1,from:"Naka League",title:"Legend tier · Naka League",body:"To Sirichai Camp,\n\nThe Naka League team is training again, and they are stronger than that night.\nWhoever wants another go can come once a week. Open rules, five rounds.\n\nCollect all fifteen stars and we will admit your camp is the real thing."});},
  legPickHTML(k){const R=G.region,pool=this.finalPool(G),L=R.legend||{};
    return `<h2>Legend · ${esc(NL[k].name)}</h2><p class="meta">${esc(NL[k].art)} · now ${this.legStars(L[k]||0)} · 5 rounds, open rules</p>
      <div class="vs-pick">${pool.map(f=>`<button class="vs-pc" data-act="rglego" data-v="${k}|${f.id}"><span class="vs-art">${this.vsArt(f,"r")}</span><b>${esc(f.name)}</b><small>Lv.${f.lvl||1}</small></button>`).join("")}</div>
      ${pool.length?"":`<p class="redt">Nobody is fit to fight</p>`}<div class="mfoot"><button class="btn" data-act="closeModal">Not yet</button></div>`;},
  legGo(k,id){const R=G.region,me=G.F[id];if(!me||R.legWk===gameWeek(G))return;UI.modal=null;R.legWk=gameWeek(G);
    const o=nlFighter(G,k,me,0,0,true),b={id:`nlleg_${k}_${gameWeek(G)}`,a:me.id,b:o.id,week:G.week,tier:"exhibition",tierName:"Naka underground bout",rounds:5,win:0,lose:0,bg:"bg_naka_underground.webp",region:{nlleg:k}};
    G.bookings.push(b);save();openFight(b,()=>{G.bookings=G.bookings.filter(x=>x.id!==b.id);this.flush(G);save();render();});},
  legResult(G,k,p){const R=G.region,L=R.legend=R.legend||{},st=p.res==="W"?1+(p.kdA?0:1)+(!p.kdA&&p.stop?1:0):0,was=L[k]||0;
    if(st>was){L[k]=st;G.dust=(G.dust||0)+(st-was)*LEG_DUST;toast&&toast(`Legend · ${NL[k].name} ${"★".repeat(st)} · stardust +${(st-was)*LEG_DUST}`);}
    const tot=NL_ORDER.reduce((a,x)=>a+(L[x]||0),0);if(tot>=15&&!R.legAll){R.legAll=gameWeek(G);G.rep+=2;R.hall=R.hall||[];R.hall.push({k:"legend",season:G.season||1});
      G.log=G.log||[];G.log.push("Naka League legend mode: all 15 stars · fame +2");}},
});
if(typeof ACT!=="undefined")Object.assign(ACT,{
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
  rgfhome:()=>{const F=G.region.final;F.abs=gameWeek(G)+1;UI.modal=null;addMail(G,{kind:"letter",tone:"black",bk:1,from:"Krerk Naka",title:"A new black card",body:"The door is still open, manager.\nRest up, then come back.\n\n— Krerk Naka"});save();render();},
});
if(typeof XMODAL!=="undefined"){XMODAL.rgfline=()=>({body:REGION.boardHTML(),foot:false});XMODAL.rgleg=m=>({body:REGION.legPickHTML(m.k),foot:false});
  XMODAL.rgflost=()=>({body:`<h2>Lost the underground fight</h2><p>Next time all five bouts start again from bout 1 · go back and train, then set a new line-up from next week, or wait until you're ready</p><div class="mfoot"><button class="btn primary" data-act="rgfhome">Back to training</button></div>`,foot:false});}
if(typeof XMODAL!=="undefined"){XMODAL.rgplan=m=>({body:REGION.planHTML(m.dest),foot:false});XMODAL.rgtravel=()=>({body:REGION.travelHTML(G),foot:false});XMODAL.rgfin=m=>({body:REGION.finHTML(m.r),foot:false});XMODAL.rglegend=()=>({body:`${REGION.legendCard(G)}<div class="mfoot"><button class="btn" data-act="closeModal">Close</button></div>`,foot:false});XMODAL.rgser=m=>({body:REGION.seriesHTML(m.r),foot:false});}
if(typeof ACT!=="undefined")Object.assign(ACT,{
  lbgo:d=>{UI.modal=null;lbStart(G,d.v);},
  nltest:d=>{if(REGION_LIVE)return;nlTest(d.v);},
  rgplan:d=>{UI.rgFid=null;UI.rgParty=null;UI.rgNow=false;UI.rgStep=1;UI.modal={type:"rgplan",dest:d.v};render();},
  rgfinopen:d=>{UI.modal={type:"rgfin",r:d.v};render();},
  rglegopen:()=>{if(!G.region||!G.region.final||!G.region.final.won)return;REGION.css();UI.modal={type:"rglegend"};render();},
  rgtravel:()=>{if(!REGION.travelOk(G)){if(G.region&&(!G.region.gala||G.region.galaDone===0))toast("Attend the opening gala in Bangkok first, then hit the road");return;}UI.modal={type:"rgtravel"};render();},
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
  rggo:d=>{const r=REGION.book(G,d.v,UI.rgFid);if(!r.ok){toast(r.why);return;}UI.modal=null;UI.rgParty=null;AU.sfx&&AU.sfx("level");toast(`Trip booked for week ${r.wk} · travel cost paid ${fmt(r.cost)}`);save();render();},
  rgvisit:d=>{const r=d.v,c=G.region.champ[r],cid=REGION.champId[r];if(!c||c.visit!=="due")return;
    playScene(RG_VISIT[r](G),()=>DUEL.open(r,false,res=>{if(!res){render();return;}c.visit="done";const T=DUEL_TALK[r];
      playScene([{n:cid,f:res.w>=2?"flustered":"happy",l:"casual",t:res.w>=2?T.win:T.lose},{n:"nar",t:`${RG[r].champ} heads home that evening · bout 2 is at the regional ring`}],()=>{const g=typeof cardCheck==="function"?cardCheck(G):[];if(g.length){G.cardPend=(G.cardPend||[]).concat(g);UI.modal={type:"cardnew"};}save();render();},{bg:"camp",look:"casual"});}),{bg:"camp",look:"casual"});},
  rgduel:d=>{DUEL.open(d.v,true,()=>render());},
  rgser:d=>{UI.rgFid=null;UI.modal={type:"rgser",r:d.v};render();},
  rgsfid:d=>{UI.rgFid=d.v;render();},
  rgsgo:d=>{const x=REGION.startSeries(G,d.v,UI.rgFid);if(!x.ok){toast(x.why);return;}UI.modal=null;AU.sfx&&AU.sfx("level");toast(`Challenge accepted · bout 1 in week ${x.s.wk}${x.s.season!==(G.season||1)?" next year":""}`);save();render();},
  rgcancel:()=>{if(REGION.cancel(G)){toast("Trip cancelled. The travel money is refunded.");save();render();}},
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
const RG_SKN={"baibua":{"ts_fast":["Angled Kick Off the Jab","Jab, then an angled kick right behind it · kick accuracy +3%, kick points +8%"],"ts_low":["Standing-Leg Sweep","Duck the high kick, sweep the standing leg · kick power +8%, kick accuracy +1.5%"],"k_shin":["Hill-Born Shins","Always on · shins raised on mountain paths · 12% less fatigue from kick training"],"ts_croc":["Spinning Back Kick","Slip the punch, spin, heel to the body · kick accuracy +3%, kick power +10%, kick points +8%"],"ts_jab":["The Apology Jab","A soft lead, like saying sorry first — but she doesn't step back · Punch accuracy +3%, punch score +6%"],"ts_elbow":["Angled Counter Elbow","Lean off the line, answer with an angled elbow · elbow power +10%, accuracy +1%"],"k_blood":["One Thread at a Time","Always on · each loss is one more thread, the way Grandma taught weaving · +20% EXP from fights you lose"],"ts_ring":["Double Uppercut","Duck, then two uppercuts to the chin · punch accuracy +3%, punch power +10%, punch points +8%"],"ts_step":["Half-Step Stance","Back half a step — just enough to counter · Evade +1.5%, counter +3%"],"heart":["Won't Back Down","Hurt only makes her steadier · Below 45 body: accuracy +4%"],"k_grind":["Lanna Herbal Compress","Always on · herbal compresses from the family spa · 7% less fatigue from all training"],"ts_iron":["Block, Parry, Counter","Block first, parry it away, then counter · evade +2%, counter +3%, clinch defense +0.8"],"ts_thunder":["Thunderclap Neck Kick","Lv.14 · a full-circle neck kick that lands like thunder · kick accuracy +4%, kick power +12%, kick scoring +10%"],"ts_wind":["Doi Luang Winter Wind","Lv.22 · Master · a kick as cold and sharp as winter wind on Doi Luang · kick power +16%, kick accuracy +4%, evade +1%"],"ts_bolt":["Twin-Lightning Back Elbow","Lv.14 · lead punch, then two spinning back elbows · elbow power +14%, elbow accuracy +3%, punch power +6%"],"ts_trunk":["Lanna Tusk Elbow","Lv.22 · Master · take the kick, drive the elbow into the thigh like a tusk · punch power +12%, elbow power +12%, punch accuracy +3%"],"ts_heart":["Bua Tha Sao Craft","Lv.14 · the Bua Tha Sao camp's craft — the more it hurts, the sharper she gets · +5% accuracy at low health, evade +2%, clinch defense +0.6"],"ts_fort":["Tha Phae Gate Guard","Lv.22 · Master · a guard as solid as Chiang Mai's old city gate · evade +3%, counters +5%, clinch defense +1, recovery +10%"],"kati_0a1":["Full-Hip Body Kick","Lv.26 · Heavy Tha Sao Shins · full hip into the body kick · kick power +14%, kick points +6%"],"kati_0a2":["Teak Shins","Always on · Lv.30 · shins as hard as old teak · kick power +3%, stamina use -1%"],"kati_0a3":["Three on the Same Spot","Lv.34 · Heavy Tha Sao Shins · three kicks to one spot · kick accuracy +4%, kick power +12%"],"kati_0a4":["Kicks Open the Elbow","Always on · boosts Punch & elbow line · Lv.38 · kicks that make room for the elbow · elbow power +3%, punch accuracy +1%"],"kati_0b1":["Timing Kick","Lv.26 · Father's Book Kicks · kick before the opponent fires · kick accuracy +4%, kick points +10%"],"kati_0b2":["Eyes of the Ping","Always on · Lv.30 · eyes that see the kick coming · kick accuracy +1.5%, base accuracy +0.4%"],"kati_0b3":["Switch Kick","Lv.34 · Father's Book Kicks · switch stance, kick the other side · kick points +12%, evade +1.5%"],"kati_0b4":["Perfect Kicking Range","Always on · boosts Guard & heart line · Lv.38 · where her shin lands and their fist can't · evade +1%, clinch defense +0.3"],"kati_1a1":["Chopping Elbow","Lv.26 · Tha Sao Inside Elbows · take the kick, spin, chop down with the elbow · elbow power +14%, elbow accuracy +2%"],"kati_1a2":["Hard Elbows","Always on · Lv.30 · elbows drilled on the bag every morning · elbow power +3%, clinch defense +0.2"],"kati_1a3":["Slicing Brow Elbow","Lv.34 · Tha Sao Inside Elbows · an angled elbow across the brow · elbow power +12%, elbow points +10%"],"kati_1a4":["Calm Inside","Always on · boosts Guard & heart line · Lv.38 · stays calm in close · clinch defense +0.4, +1% accuracy at low health"],"kati_1b1":["Two-Beat Jab","Lv.26 · Fast Lead Hands · a two-beat jab faster than the eye · punch accuracy +4%, punch points +10%"],"kati_1b2":["Masseuse's Hands","Always on · Lv.30 · hands that learned massage young and know where the openings are · punch accuracy +1.5%, counters +1%"],"kati_1b3":["Four-Punch Combo","Lv.34 · Fast Lead Hands · a long combo with no time to reset · punch power +10%, punch points +10%, stamina use -2%"],"kati_1b4":["Jab Into the Kick","Always on · boosts Shin line · Lv.38 · a jab that sets up the kick · kick accuracy +1.5%, kick points +4%"],"kati_2a1":["Rooted Stance","Lv.26 · Lotus Roots · no step back, even on low health · +4% accuracy at low health, recovery +10%"],"kati_2a2":["Lanna Fighting Heart","Always on · Lv.30 · a heart that won't quit in front of home · morale effect +1%, +1% accuracy at low health"],"kati_2a3":["Reset and Take It","Lv.34 · Lotus Roots · gets up stronger than before · recovery +15%, +3% accuracy at low health, stamina use -2%"],"kati_2a4":["Calm Heart, Heavy Shin","Always on · boosts Shin line · Lv.38 · a steady heart behind a heavy shin · kick power +3%"],"kati_2b1":["Parry and Return","Lv.26 · Quick-Counter Guard · step outside, counter to the ribs · counters +4%, evade +1.5%"],"kati_2b2":["Grandma's Sarong Guard","Always on · Lv.30 · a guard as tight as the weave of Grandma's sarong · evade +0.8%, clinch defense +0.2"],"kati_2b3":["Elbow Block Counter","Lv.34 · Quick-Counter Guard · elbow meets the kick, then counter · counters +3%, counter-punch power +12%, clinch defense +0.4"],"kati_2b4":["Guard Into Counter","Always on · boosts Punch & elbow line · Lv.38 · a guard that fires the counter straight back · counter-punch power +5%, punch accuracy +1%"]},"tabtim":{"kr_swing":["Short Hook","A short hook with Korat weight · Punch power +12%, punch score +5%"],"kr_hook":["Som Tam Pounder","Hook after hook into the same spot, like a pestle in a mortar · punch power +8%, punch accuracy +1.5%"],"p_iron":["Rope-Bound Arms","Passive · arms trained the old Korat rope-bound way · training fatigue -6% on every program"],"kr_buffalo":["Charging Double Hook","Charge in behind hooks from both sides · punch accuracy +3%, punch power +12%, punch scoring +6%"],"kr_thunder":["Khun Yak Pa Nang","Lv.14 · Look mai: duck under the punch and drive up through the opponent · punch power +15%, punch accuracy +4%"],"kr_genius":["The Punch Dad Never Saw","Lv.22 · Master · her father's heavy punch — the one he never came to watch · punch power +12%, punch accuracy +3%, +4% accuracy at low health, counters +3%"],"kr_knee":["Long-Leg Cut Kick","A long cutting kick from long legs · Kick accuracy +3%, kick score +8%"],"kr_sweep":["Standing-Leg Stomp Teep","Block the kick, stomp-teep the standing leg · kick accuracy +2%, kick power +8%"],"p_cold":["Laugh It Off","Passive · lose, laugh, train again tomorrow · morale drops 20% less after losses"],"kr_clinch":["Clinch Straight Knees","Lock the neck, straight knees nonstop · Knee power +10%, accuracy +2%"],"kr_neck":["Rocket Neck Kick","Lv.14 · a high kick that shoots up like a festival rocket · kick power +14%, kick accuracy +4%, kick scoring +8%"],"kr_tiger":["Orange Cat Tail Whip","Lv.22 · Master · kick and knee chained as fast as a cat's tail · kick power +16%, knee power +10%, kick accuracy +3%"],"captain":["Arm Check","Strong arms to take the kick · Evade/block +1%, composure +1%, inside defense +0.5"],"p_read":["Reading the Rhythm","Loud outside the ring, counting every step inside it · counters +3%, evade +1%"],"p_note":["Eyes of the Mekong","Passive · Isan eyes that read people · +6% EXP from every fight"],"p_wall":["Angle-Step Slip","Step off at an angle, cover, counter · evade +2%, clinch defense +0.8, counters +3%"],"p_sister":["Brother Phet's Way","Lv.14 · the moves she watched Phet throw since she was little · counters +5%, corner orders +25%, evade +1.5%"],"p_crown":["Korat Iron Guard","Lv.22 · Master · a high Korat guard no one gets through · evade +3%, clinch defense +1, counters +5%, +3% accuracy at low health"],"ploy_0a1":["Left-Right Hooks","Lv.26 · Heavy Hooks · left, right, left · punch power +14%, punch points +6%"],"ploy_0a2":["Country Shoulders","Always on · Lv.30 · shoulders that carry the market load every morning · punch power +3%"],"ploy_0a3":["Hook to the Jaw","Lv.34 · Heavy Hooks · a hook into the jaw · punch power +14%, punch accuracy +3%"],"ploy_0a4":["Hook Into the Kick","Always on · boosts Neck-kick line · Lv.38 · a hook that opens the way for the shin · kick power +2.5%, kick accuracy +1%"],"ploy_0b1":["Range-Finder Straight","Lv.26 · Calculated Punches · one straight to measure the whole fight · punch accuracy +4%, punch points +10%"],"ploy_0b2":["Tight Fist","Always on · Lv.30 · every punch with a tight fist · punch accuracy +1.2%, base accuracy +0.2%"],"ploy_0b3":["Haggler's Counter","Lv.34 · Calculated Punches · let them make the first offer, then counter for a better deal · counters +3%, counter-punch power +12%"],"ploy_0b4":["Counter Back to Guard","Always on · boosts Tiger wall line · Lv.38 · counter, then straight back behind the guard · counters +1%, corner orders +5%"],"ploy_1a1":["Alternating Neck Kicks","Lv.26 · Rocket Shins · neck kicks left and right · kick power +14%, kick accuracy +2%"],"ploy_1a2":["Long Legs Since Twelve","Always on · Lv.30 · the long legs that turned her from punches to kicks at twelve · kick power +3%"],"ploy_1a3":["Side Teep, Spin Kick","Lv.34 · Rocket Shins · side teep, then spin into a high kick · kick power +12%, kick points +10%"],"ploy_1a4":["Shin Fence","Always on · boosts Tiger wall line · Lv.38 · long shins that keep them out of the clinch · clinch defense +0.3, evade +0.6%"],"ploy_1b1":["Diagonal Clinch Knee","Lv.26 · Isan Clinch · lock the neck, angled knee to the ribs · knee power +14%, clinch defense +0.3"],"ploy_1b2":["Phimai Silk Arms","Always on · Lv.30 · arms as tough as the silk her mother weaves · clinch defense +0.3, knee accuracy +1%"],"ploy_1b3":["Curved Knee to the Ribs","Lv.34 · Isan Clinch · a curving knee into the side · knee power +14%, knee points +8%"],"ploy_1b4":["Pull Down Into Hook","Always on · boosts Korat fist line · Lv.38 · pull the head down, release the hook · punch power +3%"],"ploy_2a1":["High Guard Counter","Lv.26 · Laughing Wall · high guard, then hook back · counters +4%, counter-punch power +10%"],"ploy_2a2":["Checkered Cloth Guard","Always on · Lv.30 · a guard wrapped tight like a pha khao ma · evade +0.8%, clinch defense +0.2"],"ploy_2a3":["Catch and Dump","Lv.34 · Laughing Wall · catch the kick, dump them down · counter-punch power +18%, counters +2%"],"ploy_2a4":["Dad's Counter Hook","Always on · boosts Korat fist line · Lv.38 · a heavy counter, the way her father threw it · punch power +2%, counter-punch power +3%"],"ploy_2b1":["Control From Round One","Lv.26 · Eldest Sister's Heart · take charge from the first bell · corner orders +30%, base accuracy +1%"],"ploy_2b2":["Fight-Reading Eyes","Always on · Lv.30 · sees the fight before the opponent does · corner orders +5%, base accuracy +0.3%"],"ploy_2b3":["All In for the Tuition","Lv.34 · Eldest Sister's Heart · everything left in the last round — for her little sibling · corner orders +25%, +3% accuracy at low health, recovery +8%"],"ploy_2b4":["Isan Kicking Craft","Always on · boosts Neck-kick line · Lv.38 · Isan kicking craft · kick accuracy +1.5%, kick points +3%"]},"alicia":{"lb_read":["Slip and Straight","Always moving — slip, then a straight · Counter +4%, evade +1.5%"],"lb_jab":["Parry and Uppercut","Parry the punch, uppercut to the chin · Counter-punch power +12%, punch accuracy +1%"],"lb_calm":["Unshaken by the Spotlight","Always on · however bright the stage lights, she doesn't flinch · below 45 health, accuracy +2% in every fight"],"lb_kris":["Double Straight Counter","Parry up, two straights back · counter +4%, counter-punch power +15%, punch accuracy +2%"],"lb_plan":["Idol Smile Feint","Smile at the opponent, lure the mistake · corner orders +25%, base accuracy +1%"],"lb_feint":["Pin and Counter","Press their arm down, counter to the face · Evade +1.5%, counter +2%"],"r_note":["Six Hours a Day","Always on · an idol who trains six hours a day to prove herself · base accuracy +0.8% in every fight"],"lb_giant":["Dance Break","Parry, kick, elbow in one step, like a dance break · corner orders +30% effect, base accuracy +1.2%, evade +1%"],"lb_teep":["Chest Teep","Cover up, teep to the chest · Kick accuracy +2%, kick score +8%"],"lb_range":["Outside Footwork","Controls range with teeps and footwork · kick accuracy +2%, kick points +8%, evade +1%"],"r_pace":["Counting the Beat","Always on · counts the beat in her head, like dance rehearsal · attacks cost 4% less energy in every fight"],"lb_tiger":["Retreat and Kick","Fake the retreat, kick back · kick power +10%, kick accuracy +3%, counter +2%"],"lb_shadow":["Flash Counter","Lv.14 · a counter that lands before the camera flash fades · counters +5%, counter-punch power +16%"],"lb_proof":["Sky-Piercing Straight","Lv.22 · Master · the straight that ends it · counters +6%, counter-punch power +20%, punch accuracy +2%"],"lb_three":["Reading the Whole Board","Lv.14 · plans the whole fight ahead · corner orders +35%, base accuracy +1.2%, evade +1%"],"lb_book":["Center Stage","Lv.22 · Master · takes the middle of the ring and runs the fight like the group's center · corner orders +45%, base accuracy +1.6%, counters +3%"],"lb_fold":["Beat-Them-to-It Teep","Lv.14 · teep to the face before they fire · kick accuracy +3%, kick scoring +10%, evade +1.5%"],"lb_circle":["Sunflower Formation","Lv.22 · Master · circles the opponent like a sunflower following the sun · kick accuracy +4%, kick power +12%, evade +2%, counters +3%"],"rin_0a1":["Before the Count of Three","Lv.26 · Heart-Melting Heavy Hands · counter before they finish the count · counters +4%, counter-punch power +12%"],"rin_0a2":["Half a Beat","Always on · Lv.30 · half a beat ahead · counters +1.2%"],"rin_0a3":["Two Straights in a Row","Lv.34 · Heart-Melting Heavy Hands · two counter straights back to back · counter-punch power +16%, punch accuracy +2%"],"rin_0a4":["Never the Same Hit Twice","Always on · boosts Ring-reading line · Lv.38 · remembers every shot she ever took · corner orders +8%, base accuracy +0.3%"],"rin_0b1":["Duck In and Counter","Lv.26 · Slip, Lure, Counter · step inside, duck, counter · evade +2%, counters +3%"],"rin_0b2":["Face Cover","Always on · Lv.30 · a tight guard over the face · evade +0.8%, clinch defense +0.2"],"rin_0b3":["Lure and Knee","Lv.34 · Slip, Lure, Counter · draw them in, knee them back · counters +3%, knee power +10%"],"rin_0b4":["Slip the Teep, Counter","Always on · boosts Range line · Lv.38 · slip the teep, answer at once · kick accuracy +1.5%, kick points +3%"],"rin_1a1":["First-Round Game Plan","Lv.26 · Plan Before the Bell · reads the opponent from round one · corner orders +30%, base accuracy +1%"],"rin_1a2":["Perfect Camera Angle","Always on · Lv.30 · always knows exactly where she stands in the ring · base accuracy +0.4%, corner orders +5%"],"rin_1a3":["Pinned to the Ropes","Lv.34 · Plan Before the Bell · squeezes them into the corner · corner orders +25%, evade +1.5%, counters +2%"],"rin_1a4":["Every Cue Rehearsed","Always on · boosts Range line · Lv.38 · every cue rehearsed till it's perfect · kick accuracy +1.5%, evade +0.6%"],"rin_1b1":["Double Feint","Lv.26 · Teasing Feints · a feint inside a feint · counters +3%, evade +1.5%, corner orders +10%"],"rin_1b2":["Eye Contact","Always on · Lv.30 · meets their eyes and knows what's coming · counters +0.8%, base accuracy +0.2%"],"rin_1b3":["Corner Trap","Lv.34 · Teasing Feints · leave an opening, then spring the trap · counter-punch power +14%, counters +3%"],"rin_1b4":["Read and Return","Always on · boosts Counter line · Lv.38 · read it, answer it · counters +1.2%, counter-punch power +3%"],"rin_2a1":["Entry-Blocking Teep","Lv.26 · Teep Control · a teep that cuts off the advance · kick accuracy +4%, kick points +10%"],"rin_2a2":["Leg on the Line","Always on · Lv.30 · long legs that hold the line · evade +0.8%, kick points +2%"],"rin_2a3":["Jumping Teep","Lv.34 · Teep Control · a full-power jumping teep · kick power +14%, kick accuracy +2%"],"rin_2a4":["Straight-Counter Range","Always on · boosts Counter line · Lv.38 · the exact range for a counter straight · counters +1%, counter-punch power +3%"],"rin_2b1":["Circle Off the Power","Lv.26 · Circling Outside · circle away from the heavy hand · evade +2.5%, stamina use -2%"],"rin_2b2":["Concert Tour Steps","Always on · Lv.30 · light steps that last a whole concert tour · stamina use -1.5%"],"rin_2b3":["Spinning Heel Kick","Lv.34 · Circling Outside · spin off the kick, heel back · kick power +10%, evade +1.5%, counters +2%"],"rin_2b4":["Out of Clinch Range","Always on · boosts Ring-reading line · Lv.38 · always just out of clinch range · corner orders +8%, base accuracy +0.2%"]},"chaba":{"cy_kick":["Lead Spear Elbow","Drive in behind a spearing elbow · Elbow accuracy +2%, elbow score +10%"],"cy_spin":["Uppercut Elbow","Parry, elbow up under the chin · elbow power +10%, elbow accuracy +1.5%"],"m_heart":["Child of the Sea","Always on · the heart of someone raised on the sea · +8% EXP from every fight"],"cy_erawan":["Pull, Knee, Elbow","Pull the head down, knee, then elbow · elbow power +12%, elbow accuracy +3%, clinch defense +0.5"],"cy_tee":["Guard-Opening Body Kick","A body kick that opens the guard · Kick accuracy +3%, kick score +6%"],"cy_poise":["Sailor's Three-Step","The Chaiya three-step, with sea legs · recovery between rounds +20%, morale effect +1%"],"cy_breath":["Sea-Born Breath","Always on · the long breath of a sailor · between-round recovery +8% in every fight"],"cy_hanuman":["Low Entry","Duck low through the guard into the clinch · evade +2.5%, counter +3%, knee accuracy +2%"],"cy_guard":["Chaiya Parry and Close","Chaiya's block-parry-close basics · Inside defense +1, evade +1%"],"cy_knee":["Mid-Range Flying Knee","A flying knee from mid range · Knee power +10%, accuracy +1%"],"m_smile":["Wind Chime at Home","Always on · the wind chime at home reminds her someone's waiting · morale drops 25% less after a loss"],"cy_root":["Set to Receive","A solid base that gives up almost nothing · evade +2%, clinch defense +1, between-round recovery +10%"],"cy_flash":["Cyclone Back Elbow","Lv.14 · a spinning back elbow too fast to see · elbow power +14%, elbow accuracy +3%"],"cy_soar":["Typhoon Landfall","Lv.22 · Master · elbows and knees crash in like a storm making landfall · elbow power +16%, knee power +8%, elbow accuracy +3%"],"cy_bloom":["Returning Wind Kicks","Lv.14 · kicks that keep circling back like a turning wind · kick accuracy +4%, kick scoring +10%, recovery +10%"],"cy_gale":["Typhoon Wind","Lv.22 · Master · the wind of a southern storm · evade +2.5%, kick accuracy +4%, kick power +10%, stamina use -3%"],"cy_gate":["Fortress-Breaker Elbow","Lv.14 · parry, drive the elbow into the chest · clinch defense +1, evade +2%, counters +3%"],"cy_meru":["Island in the Monsoon","Lv.22 · Master · stands as still as an island in the storm · clinch defense +1.4, evade +3%, recovery +12%, +3% accuracy at low health"],"mali_0a1":["Wave-Leaping Elbow","Lv.26 · Leaping Elbows · jump in with the elbow like clearing a wave · elbow power +14%, elbow accuracy +2%"],"mali_0a2":["Spring Legs","Always on · Lv.30 · legs that launch instantly · knee power +2%, elbow power +2%"],"mali_0a3":["Midair Spinning Elbow","Lv.34 · Leaping Elbows · spin the elbow back while airborne · elbow power +12%, elbow points +10%"],"mali_0a4":["Spring Into the Kick","Always on · boosts Kick & speed line · Lv.38 · the same spring sent into the kick · kick accuracy +1.5%, kick power +2%"],"mali_0b1":["Net-Hauler's Clinch","Lv.26 · Chaiya Inside · lock the neck, haul it down like a net, knee · knee power +14%, clinch defense +0.3"],"mali_0b2":["Strong Neck","Always on · Lv.30 · a neck that won't be pulled down · clinch defense +0.3, knee accuracy +1%"],"mali_0b3":["Knee Then Elbow","Lv.34 · Chaiya Inside · knee opens it, elbow follows · knee power +10%, elbow power +8%, knee points +8%"],"mali_0b4":["Shut the Inside","Always on · boosts Defence line · Lv.38 · closes the inside lanes · clinch defense +0.3, evade +0.8%"],"mali_1a1":["Light Steady Kicks","Lv.26 · Endless Kicks · light kicks that don't miss · kick accuracy +4%, kick power +10%"],"mali_1a2":["Rocking-Boat Footing","Always on · Lv.30 · balanced even on a rocking boat · evade +0.8%, stamina use -1%"],"mali_1a3":["Point Kick","Lv.34 · Endless Kicks · a kick the judges can't miss · kick points +12%, kick accuracy +3%"],"mali_1a4":["Slip on the Beat","Always on · boosts Defence line · Lv.38 · slips in rhythm with the opponent · evade +1.2%"],"mali_1b1":["Double-Time Step","Lv.26 · Master's Form, Endless Gas · the three-step at double speed · recovery +15%, evade +1.5%"],"mali_1b2":["Breath Under the Waves","Always on · Lv.30 · a diver's long breath · recovery +5%, stamina use -1%"],"mali_1b3":["Dance, Feint, Attack","Lv.34 · Master's Form, Endless Gas · dance to feint, then attack · kick points +8%, recovery +10%, morale effect +1%"],"mali_1b4":["Save It for the Elbow","Always on · boosts Elbow line · Lv.38 · save energy, spend it on the elbow · elbow power +3%"],"mali_2a1":["Double-Layer Guard","Lv.26 · Sea Folk Fortress · two layers of guard · clinch defense +0.6, evade +1.5%"],"mali_2a2":["Diamond Anchor","Always on · Lv.30 · planted like a dropped anchor · clinch defense +0.3, recovery +3%"],"mali_2a3":["Parry and Spear Elbow","Lv.34 · Sea Folk Fortress · parry, spear the elbow into the chest · counters +3%, counter-punch power +10%, clinch defense +0.4"],"mali_2a4":["Guard Into Elbow","Always on · boosts Elbow line · Lv.38 · a guard that sends the elbow back · elbow accuracy +1.5%, counter-punch power +3%"],"mali_2b1":["Poker-Face Counter","Lv.26 · Straight Face, Smile Inside · a face no one can read, then the counter · counters +4%, morale effect +1%"],"mali_2b2":["Brother's Heart","Always on · Lv.30 · the fighting heart she got from her brother · +1.5% accuracy at low health, morale effect +0.5%"],"mali_2b3":["Late-Round Counter","Lv.34 · Straight Face, Smile Inside · still has a counter left in the last round · +4% accuracy at low health, recovery +10%"],"mali_2b4":["Beach-Light Feet","Always on · boosts Kick & speed line · Lv.38 · light feet from running on sand · kick accuracy +1%, recovery +3%"]}};
const RG_SKR={"baibua":[[{"n":"Heavy Tha Sao Shins","m":"Heavy kicks, quick finish"},{"n":"Father's Book Kicks","m":"Precise kicks from her father's ring notebook"}],[{"n":"Tha Sao Inside Elbows","m":"Heavy elbows up close"},{"n":"Fast Lead Hands","m":"Quick hands, fast points"}],[{"n":"Lotus Roots","m":"The more it hurts, the less she backs off"},{"n":"Quick-Counter Guard","m":"Take it, give it straight back"}]],"tabtim":[[{"n":"Heavy Hooks","m":"The heaviest wide punches"},{"n":"Calculated Punches","m":"Accurate, thought-through punches"}],[{"n":"Rocket Shins","m":"High, heavy kicks"},{"n":"Isan Clinch","m":"Lock the neck and don't let go"}],[{"n":"Laughing Wall","m":"Take it, give it back heavy"},{"n":"Eldest Sister's Heart","m":"Run the fight with heart"}]],"alicia":[[{"n":"Heart-Melting Heavy Hands","m":"Fast counters, heavy counters"},{"n":"Slip, Lure, Counter","m":"Make them miss, counter the gap"}],[{"n":"Plan Before the Bell","m":"Set the game before the ring"},{"n":"Teasing Feints","m":"Read it and answer at once"}],[{"n":"Teep Control","m":"Keep range, score clean"},{"n":"Circling Outside","m":"Circle, never let them set"}]],"chaba":[[{"n":"Leaping Elbows","m":"Jumping elbows from range"},{"n":"Chaiya Inside","m":"Grab the neck, knee, finish with the elbow"}],[{"n":"Endless Kicks","m":"Fast, light, nonstop"},{"n":"Master's Form, Endless Gas","m":"Move all fight, never fade"}],[{"n":"Sea Folk Fortress","m":"Close every gap, give up nothing"},{"n":"Straight Face, Smile Inside","m":"Deadpan, then counter"}]]};
const RG_CAP={
 baibua:{kati_0a5:["baibua_0a5","Lotus Blooming in the Ring","Lv.42 · Legend · a kick that opens like a lotus petal · kick power +20%, kick accuracy +5%, kick points +8% · Baibua's mark: counter +1%",r=>({ctr:.01*r})],kati_0b5:["baibua_0b5","The Bua Tasao Kicking Scroll","Lv.42 · Legend · every kick from the scroll Camp Bua handed down · kick accuracy +5%, kick points +12%, counters +3% · Baibua's mark: counter +1%",r=>({ctr:.01*r})],kati_1a5:["baibua_1a5","Lotus-Petal Sky-Flip Elbow","Lv.42 · Legend · the spinning elbow all of Chiang Mai knows · elbow power +20%, punch power +8%, elbow accuracy +4% · Baibua's mark: counter +1%",r=>({ctr:.01*r})],kati_1b5:["baibua_1b5","Doi Suthep Rain Fists","Lv.42 · Legend · fists as thick as mountain rain · punch power +18%, punch accuracy +4%, punch points +8% · Baibua's mark: counter +1%",r=>({ctr:.01*r})],kati_2a5:["baibua_2a5","The Lotus Never Sinks","Lv.42 · Legend · however often she falls, she rises above the water · +6% accuracy at low health, recovery +15%, morale effect +2% · Baibua's mark: counter +1%",r=>({ctr:.01*r})],kati_2b5:["baibua_2b5","Lanna Mist Veil","Lv.42 · Legend · take the blow, answer from inside the mist · evade +3%, counters +5%, counter-punch power +15% · Baibua's mark: counter +1%",r=>({ctr:.01*r})]},
 tabtim:{ploy_0a5:["tabtim_0a5","Phimai Lam Sing Fists","Lv.42 · Legend · heavy fists on the beat of the phin · punch power +22%, punch accuracy +3%, punch points +6% · Tabtim's mark: kick power +2%",r=>({dmg:{kick:.02*r}})],ploy_0b5:["tabtim_0b5","Smile First, Win First","Lv.42 · Legend · she smiles at you first, then she wins · punch accuracy +5%, punch power +14%, counters +3% · Tabtim's mark: kick power +2%",r=>({dmg:{kick:.02*r}})],ploy_1a5:["tabtim_1a5","Red Ruby in the Sky","Lv.42 · Legend · a jumping kick that falls from the sky · kick power +20%, kick accuracy +4%, kick points +8% · Tabtim's mark: kick power +2%",r=>({dmg:{kick:.02*r}})],ploy_1b5:["tabtim_1b5","Stone Castle Neck Lock","Lv.42 · Legend · a lock as solid as the Phimai stones · knee power +20%, clinch defense +0.6, knee accuracy +3% · Tabtim's mark: kick power +2%",r=>({dmg:{kick:.02*r}})],ploy_2a5:["tabtim_2a5","Wall of Laughter","Lv.42 · Legend · the more she is hit, the more she laughs, and the harder she answers · evade +3%, counters +5%, counter-punch power +15% · Tabtim's mark: kick power +2%",r=>({dmg:{kick:.02*r}})],ploy_2b5:["tabtim_2b5","The Khaen Keeps the Game","Lv.42 · Legend · she sets the rhythm of the whole fight like a khaen player · corner orders +45%, base accuracy +1.5%, counters +4% · Tabtim's mark: kick power +2%",r=>({dmg:{kick:.02*r}})]},
 alicia:{rin_0a5:["alicia_0a5","Queen of the Counter","Lv.42 · Legend · an elegant counter, right on camera · counters +6%, counter-punch power +22%, punch accuracy +3% · Alicia's mark: punch accuracy +1%",r=>({hit:{punch:.01*r}})],rin_0b5:["alicia_0b5","Shadow on the Live Stream","Lv.42 · Legend · so fast the camera only catches her shadow · evade +3%, counters +5%, counter-punch power +12% · Alicia's mark: punch accuracy +1%",r=>({hit:{punch:.01*r}})],rin_1a5:["alicia_1a5","The Pre-Fight Speech","Lv.42 · Legend · she wins at the interview before the bell · corner orders +50%, base accuracy +1.8%, counters +3% · Alicia's mark: punch accuracy +1%",r=>({hit:{punch:.01*r}})],rin_1b5:["alicia_1b5","The Princess's Board","Lv.42 · Legend · the whole ring is her game board · corner orders +35%, counters +5%, counter-punch power +10% · Alicia's mark: punch accuracy +1%",r=>({hit:{punch:.01*r}})],rin_2a5:["alicia_2a5","Ayutthaya Palace Gate","Lv.42 · Legend · a push kick no one gets past into the palace · kick accuracy +5%, kick points +12%, evade +2% · Alicia's mark: punch accuracy +1%",r=>({hit:{punch:.01*r}})],rin_2b5:["alicia_2b5","Riverside Princess Dance","Lv.42 · Legend · footwork that circles you like a dance · evade +3.5%, stamina use -3%, kick accuracy +3% · Alicia's mark: punch accuracy +1%",r=>({hit:{punch:.01*r}})]},
 chaba:{mali_0a5:["chaba_0a5","Andaman Wave Elbow","Lv.42 · Legend · elbows that come in waves · elbow power +20%, knee power +10%, elbow accuracy +3% · Chaba's mark: evasion +1%",r=>({evade:.01*r})],mali_0b5:["chaba_0b5","Pulled Under the Sea","Lv.42 · Legend · two pulls on the neck, like an undertow · knee power +16%, elbow power +12%, knee accuracy +3% · Chaba's mark: evasion +1%",r=>({evade:.01*r})],mali_1a5:["chaba_1a5","Red Hibiscus Storm","Lv.42 · Legend · strike after strike until you can't set your feet · kick power +16%, kick accuracy +5%, evade +2% · Chaba's mark: evasion +1%",r=>({evade:.01*r})],mali_1b5:["chaba_1b5","Longtail Boat Through the Waves","Lv.42 · Legend · she slips away with the waves · recovery +20%, evade +2.5%, stamina use -3% · Chaba's mark: evasion +1%",r=>({evade:.01*r})],mali_2a5:["chaba_2a5","Phang Nga Karst","Lv.42 · Legend · she stands as still as a rock island in the sea · clinch defense +1, evade +3%, recovery +10% · Chaba's mark: evasion +1%",r=>({evade:.01*r})],mali_2b5:["chaba_2b5","The Hibiscus Blooms Last Round","Lv.42 · Legend · the later the fight, the brighter she blooms · +5% accuracy at low health, counters +4%, morale effect +2% · Chaba's mark: evasion +1%",r=>({evade:.01*r})]}};
const rgFxAdd=(a,b)=>{const o={...a};for(const k in b){if(b[k]&&typeof b[k]==="object"){o[k]={...(a[k]||{})};for(const w in b[k])o[k][w]=(o[k][w]||0)+b[k][w];}else o[k]=(o[k]||0)+b[k];}return o;};
const RG_TRAIT={
 baibua:{name:"Tha Sao Elbow Teacher",desc:"Tha Sao counter elbows (counter +5%, elbow +12%) · teaches elbows to the camp: fighters whose elbow/counter is under 17 improve a little each week"},
 tabtim:{name:"Isan Laughter",desc:"Accurate kicks and quick evasion · wherever she is, it's lively: every fighter in camp +2 morale each week"},
 alicia:{name:"Live Star",desc:"Heavy hands and inside defence · streams training with the camp: ad income every week (grows with camp fame) and fame slowly rises"},
 chaba:{name:"Silent Fixer",desc:"Quick evasion and fast recovery · looks after the injured like she looks after her brother: injured fighters heal one extra week each week"}};
const RG_JOIN={
 baibua:{letter:"Manager\n\nI've been thinking since the night of the cup. I want to train at Sirichai Camp. I want to fight beside Kati, not against her\n\nMy father says the Tha Sao teachers taught us to go where our fists get better, not to stay in one place forever\n\nIf the camp has a free room, I'd like to apply\n— Baibua",
  leave:[{n:"nar",t:"Moving day. The morning mist hasn't lifted. Baibua bows to her teacher at the wooden shrine in front of her old camp"},{n:"baibua",f:"sad",l:"casual",t:"Teacher, I'm going to another camp… I'm not leaving Tha Sao behind. I'm taking it with me"},
   {n:"nar",t:"Her coach ties a white thread around her wrist, then pats her back lightly twice"},{n:"baibua",f:"happy",l:"casual",t:"My father sent sai ua for the whole camp. He says if it tastes good, take good care of his daughter"}],
  arrive:[{n:"nar",t:"Baibua stands under the Sirichai Camp sign with two bags and one box of sai ua"},{n:"baibua",f:"flustered",l:"casual",t:"Manager… please take care of me. I won't let you down"}],
  pair:"Baibua! Your room's right next to mine. I already made the bed for you!",pairBack:"…Thank you, Kati. Two Tha Sao fighters in one camp. Our teacher must be smiling",
  hang:[
   [{n:"nar",t:"Baibua takes you to the morning market. She picks vegetables as carefully as she picks opponents"},{n:"baibua",f:"happy",l:"casual",t:"Hang lay curry needs pork belly… can you eat spicy food, manager?",choice:[
     {t:"\"Sure, as spicy as you like\"",b:4,then:[{n:"baibua",f:"flustered",l:"casual",t:"Then I'll add more chillies… but if you cry, don't blame me"}]},
     {t:"\"Make it the way your family eats it\"",b:5,then:[{n:"baibua",f:"happy",l:"casual",t:"…The way my father likes it. I haven't cooked for anyone in a long time"}]}]}],
   [{n:"nar",t:"Evening. Baibua sits embroidering teen chok patterns outside her room. The needle is smaller than you'd think"},{n:"baibua",f:"flustered",l:"casual",t:"It's for Kati… no, for the whole camp. This one's the manager's — oh, no, it isn't finished yet",choice:[
     {t:"\"I can wait. No rush\"",b:5,then:[{n:"baibua",f:"happy",l:"casual",t:"…Then I'll embroider slowly"}]},
     {t:"\"Can you teach me to embroider?\"",b:4,then:[{n:"nar",t:"Half an hour later your cloth has one lotus on it. It looks like a cabbage"},{n:"baibua",f:"happy",l:"casual",t:"Pretty… pretty like a cabbage"}]}]}],
   [{n:"nar",t:"Before dawn, Baibua drills spinning elbows on the bag. She doesn't hear you come"},{n:"baibua",f:"surprised",l:"fight",t:"Eh! Manager… have you been watching long?",choice:[
     {t:"\"That's the most beautiful elbow I've ever seen\"",b:5,then:[{n:"baibua",f:"flustered",l:"fight",t:"…Don't say that while I'm throwing an elbow. It'll miss"}]},
     {t:"Hold the bag so she can keep training",b:4,then:[{n:"nar",t:"The next elbow is a little softer. She says she was afraid of hurting you"}]}]}]],
  love:[{n:"nar",t:"This Saturday Baibua takes you to the walking street. Her hand finds yours on its own in the crowd"},{n:"baibua",f:"flustered",l:"casual",t:"If we get separated… hold on like this"},{n:"baibua",f:"happy",l:"casual",t:"I'm not scared of getting lost"}],
  conf:G=>[{n:"nar",t:"Late at night Baibua knocks on your door, holding the same teen chok shawl from Doi Suthep"},{n:"baibua",f:"flustered",l:"casual",t:"I wrote it in the contract letter, but I erased it… because I wanted to say it myself"},{n:"baibua",f:"flustered",l:"casual",t:G.player.gender==="f"?"I love you… you can answer whenever you like":"I love you… you can answer whenever you like"}],
  yes:G=>G.player.gender==="f"?"…Yes. I'll call you that every day now. No more saying it in secret":"…Yes. I'll call you that every day now. No more saying it in secret",no:"It's fine. I'm still at this camp, still see your face every day. That's enough",bye:"…Yes. I understand. I'll still fight my best for this camp, same as always"},
 tabtim:{letter:"Manager\n\nA champion of Isan like me doesn't lose easily, but losing to Sirichai Camp was something else. I want to know how this camp trains\n\nSo I'm moving there to train with you! Ploy, don't worry, I won't take your spot. I'll only take your sticky rice\n\nIf there's a free room, write back\n— Tabtim",
  leave:[{n:"nar",t:"Her last night at the old camp. All the juniors sit in a circle for a farewell dinner"},{n:"tabtim",f:"happy",l:"casual",t:"No crying, everyone! I'm just going to train, not going anywhere!"},
   {n:"nar",t:"Her coach hands her a big basket of sticky rice. Tabtim laughs loudly, but her eyes are red"},{n:"tabtim",f:"sad",l:"casual",t:"…My coach taught me since I couldn't even kick a banana tree down. Take good care of me, manager"}],
  arrive:[{n:"nar",t:"Tabtim steps out of the van with three bags of grilled chicken and a jar of pla ra bong"},{n:"tabtim",f:"happy",l:"casual",t:"Manager! From now on Tabtim belongs to Sirichai Camp …as a fighter. Don't overthink it!"}],
  pair:"Your room is across from mine. If it's loud after ten, I'll knock on the wall",pairBack:"Haha, sure, Ploy! Knock and I'll knock back in a long-drum rhythm",
  hang:[
   [{n:"nar",t:"Tabtim drags you to a som tam stall and orders for the whole table without opening the menu"},{n:"tabtim",f:"happy",l:"casual",t:"Som tam with crab and pla ra, ten chillies! How many for you, manager?",choice:[
     {t:"\"Ten, same as you\"",b:5,then:[{n:"nar",t:"Ten minutes later you're on your third glass of ice water"},{n:"tabtim",f:"happy",l:"casual",t:"Haha, you've got guts! I like people with guts …I mean eaters!"}]},
     {t:"\"Just one\"",b:3,then:[{n:"tabtim",f:"pout",l:"casual",t:"One chilli is just plain rice! Here, have a bite of mine"}]}]}],
   [{n:"nar",t:"Tabtim plays mor lam on her phone and dances alone in the middle of the camp yard"},{n:"tabtim",f:"happy",l:"casual",t:"Come dance, manager! These are the feet I kick with",choice:[
     {t:"Get up and dance with her",b:5,then:[{n:"nar",t:"The whole camp comes out to watch. Tabtim spins you three times by the hand and laughs until she sits on the ground"}]},
     {t:"Clap along to the beat",b:4,then:[{n:"tabtim",f:"flustered",l:"casual",t:"…You're staring a lot. I get shy too, you know"}]}]}],
   [{n:"nar",t:"After training, Tabtim sits unusually quiet, looking at a photo of her brother in his student uniform"},{n:"tabtim",f:"sad",l:"casual",t:"My little brother… he got into law school. I fight to see him through",choice:[
     {t:"\"He's lucky to have a sister like you\"",b:5,then:[{n:"tabtim",f:"flustered",l:"casual",t:"…Don't say that. I cry easily. I'm not joking"}]},
     {t:"\"This camp can help you put him through school\"",b:4,then:[{n:"tabtim",f:"happy",l:"casual",t:"This camp's so kind… I'll fight harder than before"}]}]}]],
  love:[{n:"nar",t:"The Mekong at dusk. Tabtim is quiet for longer than ever"},{n:"tabtim",f:"flustered",l:"casual",t:"I used to think happiness was winning… now it's sitting here with you"},{n:"tabtim",f:"happy",l:"casual",t:"Don't tell anyone I can talk sweet!"}],
  conf:()=>[{n:"nar",t:"Tabtim pulls you out behind the camp, where the mor lam from her room can't be heard"},{n:"tabtim",f:"flustered",l:"casual",t:"Manager! I'm saying this once. I'm not joking like before"},{n:"tabtim",f:"flustered",l:"casual",t:"I really, really like you …answer now. I'm not scared of the answer"}],
  yes:()=>"…Really?! Haha, I'm telling the whole camp! …No, no, too embarrassing. Later",no:"It's fine. I'm still at this camp. We still eat sticky rice together every meal, same as before",bye:"…I get it. I'm not angry. I just need to go kick the bag hard for a while"},
 alicia:{letter:"To the manager\n\nHanuman camp's sponsor deal with Naka is over. I'm not renewing, and I won't sign anything with the word \"forever\" in it, like I said\n\nRin says Sirichai Camp's contract is only two pages. You can read it in five minutes. I'm interested. That doesn't mean I want to come because of you. It's because the contract is short\n\nIf there's a room, send the contract\n— Alicia",
  leave:[{n:"nar",t:"On her last day at Hanuman camp, the Naka sponsor team asks Alicia for a farewell live."},{n:"alicia",f:"pout",l:"casual",t:"No. Today isn't content"},
   {n:"nar",t:"She leaves her pass on the desk and takes off the sponsor's wristband, keeping only the old hand wraps she bought herself at fifteen"},{n:"alicia",f:"happy",l:"casual",t:"I feel so light… don't tell anyone about this"}],
  arrive:[{n:"nar",t:"Alicia arrives with five suitcases: four of clothes, one of royal Thai sweets for the whole camp"},{n:"alicia",f:"flustered",l:"casual",t:"I didn't buy them to please anyone. My hand just picked them up"}],
  pair:"I've made a dishwashing roster. Alicia gets Wednesdays and Saturdays",pairBack:"Fine. …Which dish soap do I use?",
  hang:[
   [{n:"nar",t:"Alicia asks you to hold the camera, but once it's on she turns the lens on you"},{n:"alicia",f:"happy",l:"casual",t:"Today I'm filming you. The content's called 'The Manager Who Won't Smile'",choice:[
     {t:"Smile for the camera",b:5,then:[{n:"alicia",f:"flustered",l:"casual",t:"…You don't have to smile that much. This file isn't getting posted. I'm keeping it to watch. I mean, to review"}]},
     {t:"\"Film yourself instead. You're prettier\"",b:4,then:[{n:"alicia",f:"pout",l:"casual",t:"I know. You don't have to say it. …But you can say it again"}]}]}],
   [{n:"nar",t:"Alicia is reading comments on her phone. Her finger stops on one for too long"},{n:"alicia",f:"sad",l:"casual",t:"'Famous for her face' …people still type it, even after the cup",choice:[
     {t:"\"The cup didn't come from your looks\"",b:5,then:[{n:"alicia",f:"flustered",l:"casual",t:"…I know. But when you say it, it sounds truer than when I say it"}]},
     {t:"Turn her screen off",b:4,then:[{n:"alicia",f:"happy",l:"casual",t:"Rude. …Thank you"}]}]}],
   [{n:"nar",t:"Rin and Alicia go over the camp's fight contracts together. Two red pens"},{n:"alicia",f:"happy",l:"casual",t:"Clause 6, the purse is too low. Manager, can you negotiate?",choice:[
     {t:"\"Teach me\"",b:5,then:[{n:"alicia",f:"happy",l:"casual",t:"Lesson one: don't smile before the other side names a number. …You're smiling right now. Fail"}]},
     {t:"\"I've got you and Rin\"",b:4,then:[{n:"alicia",f:"flustered",l:"casual",t:"Taking advantage, obviously. …Fine, I'll do it"}]}]}]],
  love:[{n:"nar",t:"Alicia takes you on the Ayutthaya boat again. Her phone stays switched off in her bag"},{n:"alicia",f:"flustered",l:"casual",t:"Last time I said tonight isn't content… this time too, and next time as well"},{n:"alicia",f:"happy",l:"casual",t:"Don't get used to it. …Kidding. Get used to it"}],
  conf:()=>[{n:"nar",t:"Alicia closes the training room door and turns off the spotlights, leaving only the small bulb above the bag"},{n:"alicia",f:"flustered",l:"casual",t:"Listen. I'm saying this once. No retakes"},{n:"alicia",f:"flustered",l:"casual",t:"I like you. Not as a manager. Answer straight. I don't like contracts I can't read"}],
  yes:()=>"…Deal. This contract never expires, but it doesn't say forever either. It renews every day",no:"OK. I respect the answer. …Not crying. My eyes are just dry",bye:"…I understand. I don't sign anything the other side doesn't want to sign anyway"},
 chaba:{letter:"Manager\n\nMy brother says go\nHe says he can live in Phuket alone, he can look after himself\n\nMali says the room next to hers is still free\n\nIf there's no room, that's fine\n— Chaba",
  leave:[{n:"nar",t:"Phuket pier in the morning. Chaba's brother wheels himself all the way to the gate of the Chaiya Andaman camp to see her off"},{n:"nar",t:"He hands her a seashell. \"Give this to Mali. Say it's from me\""},
   {n:"chaba",f:"sad",l:"casual",t:"…I'll come home every Chak Phra. Never miss one"},{n:"nar",t:"Chaba gets in the car without looking back, and only checks the mirror after the first bend"}],
  arrive:[{n:"nar",t:"Chaba arrives with one backpack and a bag of khanom la"},{n:"chaba",f:"happy",l:"casual",t:"Manager. Take care of me"}],
  pair:"Pi Chaba! Your room's next to Mali's. Mali put on hibiscus sheets for you!",pairBack:"…Didn't have to. (That night the whole camp sees her asleep hugging a pillow with the same print)",
  hang:[
   [{n:"nar",t:"Chaba is fixing the fence behind the camp again, though the fence isn't broken"},{n:"chaba",f:"happy",l:"casual",t:"Pass the hammer",choice:[
     {t:"Pass the hammer and hold the boards",b:5,then:[{n:"nar",t:"Two hours pass with barely a word. The fence is much sturdier than before"},{n:"chaba",f:"happy",l:"casual",t:"…Good, today"}]},
     {t:"\"The fence isn't broken, you know\"",b:3,then:[{n:"chaba",f:"pout",l:"casual",t:"I know. I want to hammer"}]}]}],
   [{n:"nar",t:"A stray cat is asleep on Chaba's lap. She hasn't moved for forty minutes"},{n:"chaba",f:"flustered",l:"casual",t:"…Don't like it. It just came",choice:[
     {t:"Sit down beside her and say nothing",b:5,then:[{n:"nar",t:"The cat moves to your lap. Chaba looks at it like she's been betrayed, then laughs softly"}]},
     {t:"\"Want to give it a name?\"",b:4,then:[{n:"chaba",f:"happy",l:"casual",t:"…Khai Khem. (Salted Egg — Mali is happy all day when she hears it)"}]}]}],
   [{n:"nar",t:"Sunday evening, Chaba is on a video call with her brother, and hands you the phone mid-call"},{n:"chaba",f:"flustered",l:"casual",t:"My brother wants to talk to the manager",choice:[
     {t:"\"You can trust your sister to our camp.\"",b:5,then:[{n:"nar",t:"Her brother laughs. Chaba grabs the phone back and hangs up at once, red all the way down her neck"}]},
     {t:"Tell him how hard Chaba trains",b:4,then:[{n:"chaba",f:"happy",l:"casual",t:"…You don't have to tell him everything"}]}]}]],
  love:[{n:"nar",t:"Chaba asks you out to the sea at night. She rides the sidecar bike over herself, even though you have a car"},{n:"chaba",f:"flustered",l:"casual",t:"You ride first, same as always"},{n:"chaba",f:"happy",l:"casual",t:"…Can you stay one more day? Same question as before"}],
  conf:()=>[{n:"nar",t:"Chaba knocks three times, then stands so still for so long that you open the door yourself"},{n:"chaba",f:"flustered",l:"casual",t:"Manager"},{n:"nar",t:"The wind passes once"},{n:"chaba",f:"flustered",l:"casual",t:"…Like you. That's all. Can't talk long"}],
  yes:()=>"…Mm. (She squeezes your hand tight, then just walks back to her room)",no:"…It's fine. We can still fix fences together",bye:"…Got it. No need to say more"}};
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
 MB=(t,img)=>({n:"npc",who:"Mabelle",img:img||"mabelle",t}),MN=(t,img)=>({n:"npc",who:"Minnie",img:img||"minnie",t}),
 MT=(t,img)=>({n:"npc",who:"Mint",img:img||"mint",t}),EX=t=>({n:"npc",who:"Label executive",t}),bo=n=>G2=>add(G2,"alicia","bond",n);
RG_ARC.alicia=[
 {gap:0,need:(G,f)=>rgHSeen(G,"alicia",40)&&(f.bond||0)>=45,steps:G=>[
  NR("It's late. Alicia sits alone on the bench outside the camp, her phone face down on her lap.",{bg:"night"}),
  AL("sad","An email from the label. A solo album, with ALICIA in huge letters on the cover."),
  AL("sad","Sportygal is only credited on two songs. 'featuring' in letters smaller than the producer's name.",{choice:[
   {t:"\"So what do you want?\"",fx:bo(5),then:[AL("flustered","I want everything, like a kid. I want to fight, I want to sing, and I want people to remember Mabelle's and Minnie's names too. ...Too much?")]},
   {t:"\"Have you told the other two?\"",fx:bo(4),then:[AL("sad","Not yet. If I tell them, Mabelle will smile and say 'go for it'... and I'll never know what she really thinks.")]},
   {t:"Sit quietly beside her",fx:bo(4),then:[NR("Ten minutes pass. Alicia leans her head on your shoulder. The phone is still face down."),AL("happy","Thanks for not asking. I don't have an answer tonight.")]}]})]},
 {gap:2,need:()=>true,steps:G=>[
  NR("A mini concert in Suphan Buri. The manager helps Mint carry gear. Out front there are over three hundred light signs.",{bg:"backstage"}),
  NR("Every one says ALICIA. Some have hearts, some have gloves. Not a single other name."),
  NR("Backstage, Mabelle eats a boxed lunch alone on the fire stairs. Minnie walks by with a water bottle."),
  MN("We're the pretty backup dancers, Mabelle. Dancers don't get light signs. Ha.","minnie_smirk"),
  MB("Ha... yeah."),
  NR("The dressing room door is ajar. Alicia hears every word.",{choice:[
   {t:"Go eat with Mabelle",fx:bo(4),then:[MB("Why is a boxing camp manager sitting on the fire stairs? ...I'm not sulking. When I raced for the national team, nobody held up signs with my name either. I'm used to it."),NR("She says it with a smile, but her lunch box is still almost full.")]},
   {t:"Go find Minnie",fx:bo(4),then:[MN("Relax, I'm joking. ...But if one day there's a sign with my name on it, I'm taking it home. Hanging it next to my national team shirt.")]}]}),
  AL("sad","...Three hundred light signs, and I counted one name.")]},
 {gap:2,need:()=>true,steps:G=>[
  NR("The manager invites Mabelle and Minnie to stay at the camp for two days. No label, no sponsor, just Alicia's phone camera.",{bg:"camp_day"}),
  NR("The first morning, Mabelle leads the fighters' run on her bike. On the first hill, nobody can keep up."),
  NR("In the afternoon, Minnie teaches Kati's kids' class to shoot at a hoop nailed to a camp post. The smallest kid sinks his first shot and runs a lap around the ring."),
  {n:"kati",f:"happy",l:"casual",t:"The kids want Minnie to come every Saturday!"},
  AL("happy","I stayed behind the camera both days, not one second on screen. ...Which clip should we post first?",{choice:[
   {t:"\"Mabelle leading the run\"",fx:bo(4),then:[NR("That night the clip hits the feed. The first comment: 'Mabelle climbing hills like that — the national team must regret it.'"),MB("Someone remembered I was on the national team... and Alicia isn't even in the clip.","mabelle_excited")]},
   {t:"\"Minnie teaching the kids\"",fx:bo(4),then:[NR("That night the clip hits the feed, and people share it with the words 'Teacher Minnie'."),MN("Teacher Minnie! Who came up with that? ...Can I use it as my IG name?","minnie_smirk")]}]}),
  AL("flustered","Half the views of my clips, but not one comment mentions my name. ...Best numbers ever.")]},
 {gap:2,need:()=>true,steps:G=>[
  NR("2 a.m. The lights over the camp ring are still on. The three of them rehearse a new song on the canvas.",{bg:"gym_night"}),
  MN("This part, spin and slide left. Just like when Alicia slips a punch."),
  AL("happy","Muay Thai footwork. Short steps, weight on the balls of your feet. You won't fall, promise."),
  NR("Mint climbs up with a pot of rice porridge and four bowls. Everyone eats sitting on the edge of the ring."),
  AL("sad","That year all three of us dropped off the national team. Mabelle hurt her knee, Minnie got cut. I'm the one who called them both to start a group."),
  AL("sad","I told them, 'People will remember us like when we wore the national team shirt.' ...Three years later, they remember only one of us."),
  MB("You idiot. If you hadn't asked me, I'd be selling secondhand bikes at home right now. Never would've stood on a stage."),
  MN("I didn't come because I wanted to be famous. I came because you called me at 2 a.m., just like this."),
  NR("Alicia looks down into her bowl of porridge.",{choice:[
   {t:"\"You can answer the label now\"",fx:bo(5),then:[AL("happy","...I do now. Tomorrow, Mint and I will go together.")]},
   {t:"Raise a bowl of porridge for a toast",fx:bo(4),then:[NR("Four bowls clink in the middle of the ring. Mint spills rice porridge on her lap."),AL("happy","Cheers. ...Tomorrow we go give the label our answer.")]}]})]},
 {gap:1,need:()=>true,steps:G=>[
  NR("The label's meeting room. Alicia sits across from the executive; Mint sits beside her, hugging a folder tight.",{bg:"hall"}),
  EX("A solo album will sell, guaranteed. The trio sells because you're in it. I'm just reading the numbers."),
  AL("sad","I'm not going solo. And for the next show, the poster has all three names the same size."),
  EX("And if people don't buy tickets?"),
  MT("I-I've already booked a stage. A concert in the middle of the Lopburi sunflower fields, while they're in bloom. Three names, the same size. One show to try.","mint_flustered"),
  EX("One show. If the numbers don't make it, we come back and talk about the solo album."),
  NR("Out of the room, Mint crouches in front of the elevator, hands still shaking."),
  MT("I booked the stage yesterday. I haven't asked anyone yet...","mint_flustered"),
  AL("happy","Mint, you're the best manager. ...Manager, sit in the front row on concert day.")]},
 {gap:2,need:()=>true,steps:G=>[
  NR("Sportygal's concert in the middle of Lopburi's sunflower field. The poster at the gate has all three names the same size.",{bg:"sunflower_stage"}),
  NR("About three quarters of the seats are filled; several back rows are still empty. The label executive watches from the side of the stage, not smiling."),
  AL("happy","I'm opening the first song myself!"),
  NR("Last song. The stage lights dim. ALICIA signs are still the most, but MABELLE and MINNIE signs are scattered all across the field, some written by hand."),
  MN("Who spelled my name MINIE with one N?! ...Don't take it down. I'm keeping it.","minnie_smirk"),
  NR("The whole field sings the hook back until Alicia has to lower her mic."),
  MB("Alicia's crying again. Second time this year.","mabelle_excited"),
  AL("flustered","I'm not crying. I'm counting names. ...They're all here."),
  NR("Backstage, the executive hands over the ticket sales sheet. It's short of the target."),
  EX("The numbers didn't make it."),
  AL("happy","Okay. Then next year we sell it ourselves. The three of us."),
  NR("The executive puts the paper in his bag and walks off, but stops for a long moment to look at a MINIE sign lying on the ground.",{choice:[
   {t:"\"I'll be in the front row again next year\"",fx:bo(5),then:[AL("happy","It's a promise. Front row, dead centre, holding a sign with three names.")]},
   {t:"\"Which sign did you like best?\"",fx:bo(4),then:[AL("flustered","MINIE with one N. Whoever wrote it really meant it. ...Spelled wrong, but they meant it. Just like us.")]}]})]}];}
/* ---- ใบบัว ---- */
RG_HANG2.baibua=[
 [{n:"nar",t:"Sunday afternoon, Baibua borrows a bamboo raft from the old man next to the camp and waits at the Ping River landing, pole in hand."},
  {n:"baibua",f:"happy",l:"casual",t:"Home has a lotus pond, but no river... I've always wanted to pole a raft. You can just sit."},
  {n:"nar",t:"The raft spins half a turn. Baibua laughs so hard she nearly drops the pole.",choice:[
   {t:"Pole on the other side",b:5,then:[{n:"baibua",f:"flustered",l:"casual",t:"Same rhythm now... the raft's going straight, just like when we do pads together."}]},
   {t:"Watch her pole all the way to the bend",b:4,then:[{n:"baibua",f:"happy",l:"casual",t:"We made the bend! I did it... clap for me."}]}]}],
 [{n:"nar",t:"A sweet smell from the camp kitchen since five in the morning. Baibua and Kati sit wrapping khanom jok in a pile of banana leaves."},
  {n:"kati",f:"happy",l:"casual",t:"Baibua wraps every one prettier than mine! Manager, come help us wrap!"},
  {n:"baibua",f:"happy",l:"casual",t:"Fold the banana leaf like this, then press the top gently... don't worry about tearing it.",choice:[
   {t:"Wrap the most lopsided one possible to make them laugh",b:4,then:[{n:"kati",f:"happy",l:"casual",t:"Ha ha, this one's yours, Manager. I'm keeping it to eat myself!"},{n:"baibua",f:"flustered",l:"casual",t:"...Can I have that one?"}]},
   {t:"Wrap them carefully, step by step as she shows you",b:5,then:[{n:"baibua",f:"happy",l:"casual",t:"This one's prettier than Kati's... don't tell her."}]}]}]];
RG_AGAIN.baibua=[
 [{n:"nar",t:"That evening Baibua makes two cups of hot tea and watches Chiang Mai's lights come on one by one."},{n:"baibua",f:"happy",l:"casual",t:"It's quiet here... just sitting together is enough."}],
 [{n:"nar",t:"After training, Baibua presses the points on your shoulders one by one, the way her mother taught her."},{n:"baibua",f:"flustered",l:"casual",t:"Your shoulders are as stiff as teak... you've been working too hard again."}],
 [{n:"nar",t:"Baibua waters the lotus in the clay jar she brought from home. Today it has its first bud."},{n:"baibua",f:"happy",l:"casual",t:"It likes it here... like me."}]];
RG_HEART.baibua={
 40:G=>[{n:"nar",t:"On a day off, Baibua's mother video-calls from the spa, the sound of the artificial waterfall behind her."},
  {n:"npc",who:"Baibua's mother",t:((G.region.side||{}).north||{}).won?"The spa gets busier every day since the Jin Long news. People come to see the spa a boxing camp protected together.":"The spa's fine, dear. Dad can walk further now. Don't worry about home."},
  {n:"nar",t:"After hanging up, Baibua sits silent for a long time."},
  {n:"baibua",f:"sad",l:"casual",t:"I moved here... some nights I'm scared I abandoned home. Dad, Mum, the lotus pond.",choice:[
   {t:"\"You didn't leave. You bring your home's name into every fight\"",fx:G2=>add(G2,"baibua","bond",4),then:[{n:"baibua",f:"happy",l:"casual",t:"...Bringing home's name with me. I'll think that every time I step into the ring."}]},
   {t:"\"Let's visit home together on the next day off\"",fx:G2=>add(G2,"baibua","bond",5),then:[{n:"baibua",f:"flustered",l:"casual",t:"Together... Mum will make a huge pot of hang lay for sure."}]}]}],
 55:G=>[{n:"nar",t:"Saturday morning, a middle-aged man walks slowly through the camp gate without a cane. Baibua runs to him with her hands still wrapped."},
  {n:"npc",who:"Baibua's father",t:"My knee's better, so I wanted to see my daughter train with my own eyes, just once."},
  {n:"nar",t:"Baibua spends the whole morning on pads with Kati. Her father sits by the ring and says nothing at all."},
  {n:"npc",who:"Baibua's father",t:"I've kept this notebook of my daughter's fights since her very first one. The last page is still empty… I think you should be the one to write the next page."},
  {n:"baibua",f:"flustered",l:"casual",t:"Dad! ...You don't have to take it.",choice:[
   {t:"Take the notebook with both hands",fx:G2=>add(G2,"baibua","bond",5),then:[{n:"npc",who:"Baibua's father",t:"Good. Please look after my daughter."},{n:"baibua",f:"sad",l:"casual",t:"...Dad has never trusted me to anyone."}]},
   {t:"\"Let's write it together, Baibua and me\"",fx:G2=>add(G2,"baibua","bond",4),then:[{n:"npc",who:"Baibua's father",img:"baibua_dad_smile",t:"Ha ha, all right. That's better."},{n:"baibua",f:"happy",l:"casual",t:"Together... on the next page I'll write \"Sirichai Camp\" in big letters."}]}]}],
 70:G=>[{n:"nar",t:"Late at night the clack of a small loom comes from Baibua's room. She borrowed her grandmother's loom last month."},
  {n:"baibua",f:"flustered",l:"casual",t:"Grandma is Tai Lue. She says when you weave cloth for someone... that person will always find their way home."},
  {n:"nar",t:"A small cloth, shorter than a forearm, a pink lotus in the middle and a single red thread running through the whole thing."},
  {n:"baibua",f:"flustered",l:"casual",t:"The red thread is the way back to camp... this one's yours. I made three mistakes, but I didn't start over. I wanted it to have my marks in it.",choice:[
   {t:"Tie the cloth around your wrist right away",fx:G2=>add(G2,"baibua","bond",5),then:[{n:"baibua",f:"happy",l:"casual",t:"...Tied tight, too. I thought you'd keep it in a drawer."}]},
   {t:"\"The mistakes are my favourite part\"",fx:G2=>add(G2,"baibua","bond",5),then:[{n:"baibua",f:"flustered",l:"casual",t:"When you say that... I'll weave mistakes into every one."}]}]}]};
RG_LOVE2.baibua={
 2:G=>{const A=G.player.gender==="f"?"You":"You";return [{n:"nar",t:"Dinner at the camp's long table. For the first time Baibua sits next to the manager in front of everyone."},
  {n:"baibua",f:"flustered",l:"casual",t:`${A}... could you serve me some curry?`},{n:"nar",t:"The whole table goes silent, then Kati is the first to burst out laughing."},
  {n:"kati",f:"happy",l:"casual",t:"She said it! She said it in front of everyone!"},
  {n:"baibua",f:"flustered",l:"casual",t:"...We're together now. How long am I supposed to keep calling you that in secret?",choice:[
   {t:"Fill her bowl to the brim",fx:G2=>add(G2,"baibua","bond",4),then:[{n:"baibua",f:"happy",l:"casual",t:"That's too full... but I'll finish it."}]},
   {t:`Call her "Bua" back in front of everyone`,fx:G2=>add(G2,"baibua","bond",5),then:[{n:"baibua",f:"flustered",l:"casual",t:"...Bua. Keep calling me that."}]}]}];},
 8:G=>[{n:"nar",t:"Yi Peng night by the Ping River behind the camp. Baibua lights the lantern wick with slightly shaking hands."},
  {n:"baibua",f:"happy",l:"casual",t:"Every year I wish to win. This year I didn't wish for anything about boxing."},
  {n:"nar",t:"The two lanterns rise together, and the wind carries them the same way until they're gone."},
  {n:"baibua",f:"flustered",l:"casual",t:"...I wished we could release lanterns like this together every year. What did you wish for?",choice:[
   {t:"\"Same wish as yours\"",fx:G2=>add(G2,"baibua","bond",5),then:[{n:"baibua",f:"happy",l:"casual",t:"Then those two lanterns wished for the same thing... it has to come true."}]},
   {t:"\"It's a secret\"",fx:G2=>add(G2,"baibua","bond",3),then:[{n:"baibua",f:"pout",l:"casual",t:"Cheater... I already told you mine."}]}]}],
 16:G=>[{n:"nar",bg:"home_baibua",t:"Baibua's mother invites you to dinner at home. The long wooden table beside the lotus pond is covered in every northern dish imaginable."},
  {n:"npc",who:"Baibua's father",t:"I won't ask about boxing anymore. My daughter fights better than I did at her age... I'll ask just one thing. Will you look after her?"},
  {n:"baibua",f:"flustered",l:"casual",t:"Dad! How can you ask that in front of a guest!",choice:[
   {t:"\"We look after each other. She's looked after me all along\"",fx:G2=>add(G2,"baibua","bond",5),then:[{n:"npc",who:"Baibua's father",img:"baibua_dad_smile",t:"...Good answer. Let's eat."},{n:"baibua",f:"happy",l:"casual",t:"Dad smiled... he doesn't smile at people easily."}]},
   {t:"\"For as long as she wants me to\"",fx:G2=>add(G2,"baibua","bond",4),then:[{n:"npc",who:"Baibua's father",img:"baibua_dad_smile",t:"Good. But she'll want looking after for a long time, I'm sure. I know my daughter."}]}]},
  {n:"baibua",f:"happy",l:"casual",t:"My home always has room for you... just like this camp has room for me."}]};
/* ---- ทับทิม ---- */
RG_HANG2.tabtim=[
 [{n:"nar",t:"Tabtim carries an old wooden phin out to the front of the camp. One string is broken, but she says two are enough."},
  {n:"tabtim",f:"happy",l:"casual",t:"Dad taught me the phin before he taught me boxing. He said good boxing needs rhythm. Want to try?"},
  {n:"nar",t:"Your phin sounds like a cat whose tail got stepped on. Tabtim laughs until she doubles over.",choice:[
   {t:"Ask her to hold your hand and teach you note by note",b:5,then:[{n:"tabtim",f:"flustered",l:"casual",t:"...I'll hold your hand to teach you, but no laughing when I go red."}]},
   {t:"Pluck at random so she can dance along",b:4,then:[{n:"tabtim",f:"happy",l:"casual",t:"So fun! This song is called \"Manager Plays Every Note Wrong\". I'm playing it on my live!"}]}]}],
 [{n:"nar",t:"Tabtim sets up a camera outside her room, the table piled with her mother's mudmee silk."},
  {n:"tabtim",f:"happy",l:"casual",t:"Today's live is selling Mum's silk! Be my model, Manager. Silk looks better on tall people."},
  {n:"nar",t:"Viewers climb faster than on her boxing lives. Every comment asks \"who's the guy in the live?\"",choice:[
   {t:"Pose with everything you've got",b:4,then:[{n:"tabtim",f:"happy",l:"casual",t:"Sold out! Mum already called asking how much this model charges, ha ha."}]},
   {t:"Have her model the silk instead",b:5,then:[{n:"tabtim",f:"flustered",l:"casual",t:"...You said I look better in it. I heard that clearly. So did the viewers."}]}]}]];
RG_AGAIN.tabtim=[
 [{n:"nar",t:"Tabtim brings two packs of grilled chicken and sticky rice. You eat them sitting on the edge of the practice ring."},{n:"tabtim",f:"happy",l:"casual",t:"Food tastes better with someone you like... I mean a fellow camp member!"}],
 [{n:"nar",t:"Tabtim plays mor lam clips one after another, laughing louder than the people in them."},{n:"tabtim",f:"happy",l:"casual",t:"One more clip! Really the last one... the last three."}],
 [{n:"nar",t:"Tabtim is helping her youngest brother with maths homework on video call, then turns to you for help."},{n:"tabtim",f:"flustered",l:"casual",t:"I'm good at kicks, but not fractions. Help me out."}]];
RG_HEART.tabtim={
 40:G=>[{n:"nar",t:"A message from Brother Petch pops up on Tabtim's phone: a clip of his latest fight."},
  {n:"tabtim",f:"surprised",l:"casual",t:"He asked, \"Round two, where am I open on the left? Take a look for me\"... Brother Petch asked me to look at his fight! That's never happened!"},
  {n:"tabtim",f:"flustered",l:"casual",t:"How should I answer? If I tell him straight, will he get angry?",choice:[
   {t:"\"Tell him straight. He asked because he trusts your eye\"",fx:G2=>add(G2,"tabtim","bond",5),then:[{n:"nar",t:"Tabtim types three screens' worth and sends it without deleting a word."},{n:"tabtim",f:"happy",l:"casual",t:"Brother Petch answered with two words: \"Yeah, true.\" ...Ha ha, two words, but I'm keeping that screenshot for life."}]},
   {t:"\"Let's watch it together and I'll help you phrase it\"",fx:G2=>add(G2,"tabtim","bond",4),then:[{n:"tabtim",f:"happy",l:"casual",t:"You put it more politely than me. Brother Petch won't get angry... but the last line I'm adding myself: \"Kicks are more accurate than punches, brother.\""}]}]}],
 55:G=>[{n:"nar",t:"One in the morning, Tabtim's phone won't stop ringing. The name on the screen is \"Brother Nil\"."},
  {n:"tabtim",f:"sad",l:"casual",t:"Brother Nil's drunk... he says at the Naka League nobody calls you by name, only by number, and the training room is cold as an operating theatre."},
  {n:"tabtim",f:"sad",l:"casual",t:"He said \"don't tell Dad\"... the person who's looked down on me my whole life called me at one in the morning.",choice:[
   {t:"\"Tell him this camp always has a room free\"",fx:G2=>{add(G2,"tabtim","bond",5);G2.region.nilDoor=1;},then:[{n:"tabtim",f:"flustered",l:"casual",t:"...I sent it. He read it and didn't answer. But he didn't block me either. I think that's his answer."}]},
   {t:"Sit beside her until she hangs up",fx:G2=>add(G2,"tabtim","bond",4),then:[{n:"tabtim",f:"sad",l:"casual",t:"Thank you for not asking anything... tonight I don't want to be a champion. Just a little sister."}]}]}],
 70:G=>[{n:"nar",t:"A parcel from Korat arrives at camp: a length of silk patterned all over with little orange cats."},
  {n:"tabtim",f:"flustered",l:"casual",t:"Mum wove you an \"Orange Cat\" pattern! ...I didn't ask her to. She did it herself!"},
  {n:"tabtim",f:"happy",l:"casual",t:"Know why the people close to me call me Orange Cat? When I was little I had an orange cat. Tiny, but it chased every dog off the street. Dad said I'm just like it."},
  {n:"tabtim",f:"flustered",l:"casual",t:"Only family gets to call me Orange Cat... but if you want to, you can.",choice:[
   {t:"Call her \"Orange Cat\" right away",fx:G2=>add(G2,"tabtim","bond",5),then:[{n:"tabtim",f:"flustered",l:"casual",t:"...Hearing it from you isn't like when Dad says it at all. My heart's beating harder."}]},
   {t:"Drape the silk over your shoulders right away",fx:G2=>add(G2,"tabtim","bond",4),then:[{n:"tabtim",f:"happy",l:"casual",t:"It really suits you! Take a picture for Mum. She'll show it off to the whole village."}]}]}]};
RG_LOVE2.tabtim={
 2:G=>[{n:"nar",t:"The camp's daily training live. Tabtim grabs the camera and holds it herself."},
  {n:"tabtim",f:"happy",l:"casual",t:"Fans! Tabtim has an announcement... Tabtim has a boyfriend! The one holding the bag back there!"},
  {n:"nar",t:"Comments flood in until the app freezes. Every girl in the camp turns to look at once.",choice:[
   {t:"Wave at the camera",fx:G2=>add(G2,"tabtim","bond",5),then:[{n:"tabtim",f:"happy",l:"casual",t:"See that! My boyfriend's as bold as me!"}]},
   {t:"Hide your face behind the bag",fx:G2=>add(G2,"tabtim","bond",3),then:[{n:"tabtim",f:"pout",l:"casual",t:"What's there to be shy about! ...Okay, okay, sorry I didn't ask first. But I'm not sorry!"}]}]}],
 8:G=>[{n:"nar",bg:"home_tabtim",t:"The bang fai festival in Tabtim's village. She has you on the first bus at five in the morning."},
  {n:"tabtim",f:"happy",l:"casual",t:"This year you and me light the same one! Dad made it just for the two of us."},
  {n:"nar",t:"The rocket shoots straight up into the clouds. Cheers roll across the fields."},
  {n:"tabtim",f:"flustered",l:"casual",t:"When a bang fai goes up straight like that, they say the rain will be good and the rice will grow... and the people who lit it together stay together a long time. I didn't make that up!",choice:[
   {t:"\"Then let's light one together again next year\"",fx:G2=>add(G2,"tabtim","bond",5),then:[{n:"tabtim",f:"happy",l:"casual",t:"It's a promise! I'll tell Dad to make a bigger one!"}]},
   {t:"Tease her that she made it up",fx:G2=>add(G2,"tabtim","bond",3),then:[{n:"tabtim",f:"pout",l:"casual",t:"...Fine, I made up half. But the half I want to come true is real."}]}]}],
 16:G=>[{n:"nar",bg:"home_tabtim",t:"Back home in Phimai for Songkran, the whole family sits around a jungle-curry feast under the mango tree, Tabtim's father at the head."},
  {n:"npc",who:"Tabtim's father",t:"My daughter kicks hard, you know. She once kicked her big brother till he cried. Watch yourself."},
  {n:"tabtim",f:"flustered",l:"casual",t:"Dad! I was eight!",choice:[
   {t:"\"I've been careful all along, and happy to get kicked\"",fx:G2=>add(G2,"tabtim","bond",4),then:[{n:"npc",who:"Tabtim's father",img:"tabtim_dad_laugh",t:"Ha ha! Good, good. Keep eating."}]},
   {t:"\"Her kicks have already won this camp a cup\"",fx:G2=>add(G2,"tabtim","bond",5),then:[{n:"npc",who:"Tabtim's father",t:"...Yeah. I watch every live fight. Kicks are kicks, but she kicks all the way."},{n:"tabtim",f:"sad",l:"casual",t:"Dad watched every fight... and he never told me."}]}]},
  {n:"tabtim",f:"happy",l:"casual",t:"Thank you for coming to my home... this house is loud all day. You'd better get used to it now."}]};
/* ---- อลิเซีย ---- */
RG_HANG2.alicia=[
 [{n:"nar",t:"On a day off Mabelle and Minnie show up at camp with one basketball and one bicycle."},
  {n:"npc",who:"Minnie",t:"Sportygal is visiting our friend's new home! Manager, two-on-two? Me and Mabelle against you and Alicia."},
  {n:"alicia",f:"flustered",l:"casual",t:"Don't. Minnie has dunked on three people's heads... but if you play, I won't let anyone dunk on you.",choice:[
   {t:"Play until you drop",b:5,then:[{n:"nar",t:"You lose twenty to four. Alicia scores all four and high-fives you every time."},{n:"npc",who:"Mabelle",t:"I've never seen Alicia high-five anyone~"}]},
   {t:"Referee, and quietly favour Alicia",b:4,then:[{n:"npc",who:"Minnie",t:"Foul where?! Totally biased!"},{n:"alicia",f:"happy",l:"casual",t:"Referee's call is final. Right, Manager?"}]}]}],
 [{n:"nar",t:"A burnt smell drifts out of the kitchen. Alicia stands holding a wok, Auntie Daeng clutching her head beside her."},
  {n:"alicia",f:"pout",l:"casual",t:"Khao soi is harder than a rap verse... I wanted to make you something myself for once, not order delivery."},
  {n:"nar",t:"The first bowl of khao soi is so salty it needs half a bowl of water.",choice:[
   {t:"Finish the whole bowl",b:5,then:[{n:"alicia",f:"flustered",l:"casual",t:"...You really finished it? Liar. But the cutest liar I've ever met."}]},
   {t:"Ask to make the second bowl together",b:4,then:[{n:"alicia",f:"happy",l:"casual",t:"The second bowl is much better. Auntie Daeng even nodded! ...Because you added sugar instead of salt. I saw."}]}]}]];
RG_AGAIN.alicia=[
 [{n:"nar",t:"Before a fan meeting, Alicia holds out two shirts for you to pick."},{n:"alicia",f:"flustered",l:"casual",t:"I don't want your opinion or anything. Just... which one."}],
 [{n:"nar",t:"Alicia reads her recent comments. Most of them ask about her heavy hands."},{n:"alicia",f:"happy",l:"casual",t:"They're asking about boxing now, not my face... I've waited a long time for this."}],
 [{n:"nar",t:"Alicia works the bag for an hour, her phone face-down far away."},{n:"alicia",f:"happy",l:"casual",t:"No one's watching this hour but you. That's enough."}]];
RG_HEART.alicia={
 40:G=>[{n:"nar",t:"Alicia drops a tablet on the table: a Sportygal concert tour schedule, twelve cities."},
  {n:"alicia",f:"sad",l:"casual",t:"The label wants a three-month tour, right in fight season... if I go, I miss fights. If I don't, Mabelle and Minnie don't get a tour."},
  {n:"alicia",f:"sad",l:"casual",t:"Both are my dreams. Neither one is a chore... why do I have to choose?",choice:[
   {t:"\"Get the tour shortened and book fights around it\"",fx:G2=>add(G2,"alicia","bond",5),then:[{n:"alicia",f:"happy",l:"casual",t:"...Two months, six cities, and fights at venues along the way. I'm calling the label right now. You're a genius. Don't let it go to your head."}]},
   {t:"\"Ask Mabelle and Minnie before deciding alone\"",fx:G2=>add(G2,"alicia","bond",4),then:[{n:"nar",t:"Ten minutes later two messages pop up in the Sportygal group at once: \"Go fight. We'll wait.\""},{n:"alicia",f:"sad",l:"casual",t:"...They can wait for me, and I won't make them wait too long."}]}]}],
 55:G=>[{n:"nar",t:"The tape room late at night. Alicia and Rin sit in opposite corners, half an hour into an argument."},
  {n:"rin",f:"happy",l:"casual",t:"The numbers say this opponent throws a left after stepping back twice. Seventy-three percent."},
  {n:"alicia",f:"pout",l:"casual",t:"And her eyes say she'll change plans the moment she knows we've read it. People aren't numbers, Rin."},
  {n:"nar",t:"They both turn to the manager at once.",choice:[
   {t:"\"Use both. Rin reads the plan, Alicia reads the person\"",fx:G2=>{add(G2,"alicia","bond",4);add(G2,"rin","bond",3);},then:[{n:"rin",f:"happy",l:"casual",t:"...This answer has very high statistical significance."},{n:"alicia",f:"happy",l:"casual",t:"Two Lopburi fighters in one camp. Our next opponent is in trouble. Rin, high five?"}]},
   {t:"\"Have them hit pads against each other and see who reads whom\"",fx:G2=>{add(G2,"alicia","bond",5);add(G2,"rin","bond",2);},then:[{n:"nar",t:"Three rounds later, every round a draw. They sit panting and laughing on the ring floor."},{n:"alicia",f:"happy",l:"casual",t:"...You're better than I thought, Rin. I'll say it once."}]}]}],
 70:G=>[{n:"nar",t:"The camp roof at ten at night. Alicia sits with an acoustic guitar you've never seen her play."},
  {n:"alicia",f:"flustered",l:"casual",t:"Every song I sing, the label wrote for me… I wrote this one myself. It's not finished. I've never sung it in front of anyone. No camera, no live."},
  {n:"nar",t:"A short song, sung softly. The hook is about someone who looks at her without a screen in between."},
  {n:"alicia",f:"flustered",l:"casual",t:"...That's it. You don't have to say anything. No, I want you to. But say something nice.",choice:[
   {t:"\"Play it again\"",fx:G2=>add(G2,"alicia","bond",5),then:[{n:"alicia",f:"happy",l:"casual",t:"...An encore? One audience member wants an encore, so I'll sing it. My voice won't shake this time."}]},
   {t:"\"Don't release this one. Keep it here\"",fx:G2=>add(G2,"alicia","bond",4),then:[{n:"alicia",f:"happy",l:"casual",t:"Keep it here on this roof... Deal. The first song I choose not to let anyone hear."}]}]}]};
RG_LOVE2.alicia={
 2:G=>[{n:"nar",t:"Alicia's new post gets over a million hearts in the first hour: two coffee cups, and someone else's hand holding one by the handle."},
  {n:"alicia",f:"flustered",l:"casual",t:"I didn't post your face. Just your hand... the caption says \"I choose.\" That's all. Let them guess."},
  {n:"nar",t:"Mabelle comments thirty heart emojis under the post. Minnie comments, \"That hand looks familiar.\"",choice:[
   {t:"\"This hand is happy to be in every post\"",fx:G2=>add(G2,"alicia","bond",5),then:[{n:"alicia",f:"happy",l:"casual",t:"...Remember you said that, because I'll be charging you for every post."}]},
   {t:"\"That's my coffee cup. Don't you dare delete it\"",fx:G2=>add(G2,"alicia","bond",4),then:[{n:"alicia",f:"pout",l:"casual",t:"Not deleting it. Pinned it too. Obviously."}]}]}],
 8:G=>[{n:"nar",t:"Sportygal's Bangkok concert. Before the last song, Alicia asks for the stage alone."},
  {n:"alicia",f:"flustered",l:"casual",t:"This song isn't on the set list... I wrote it myself, for someone from Chiang Mai who's standing backstage tonight."},
  {n:"npc",who:"Minnie",t:"He's here! This one!"},{n:"npc",who:"Mabelle",t:"Minnie! Don't point!"},
  {n:"alicia",f:"happy",l:"casual",t:"...I'm not pointing. No one saw your face. It's not content. I just wanted you to hear it with ten thousand people.",choice:[
   {t:"Stand and listen to the end without moving",fx:G2=>add(G2,"alicia","bond",5),then:[{n:"alicia",f:"happy",l:"casual",t:"I saw you standing still through the whole song... I really sang to just one person, in front of ten thousand."}]},
   {t:"Wave the lightstick Minnie shoved into your hand",fx:G2=>add(G2,"alicia","bond",4),then:[{n:"alicia",f:"flustered",l:"casual",t:"And a lightstick in my colour... who taught you to wave it in rhythm? Minnie, right?"}]}]}],
 16:G=>[{n:"nar",bg:"home_alicia",t:"Alicia's mother invites you to dinner at the Bangkok condo the sponsor pays for, but tonight she cooked every dish herself."},
  {n:"npc",who:"Alicia's mother",img:"alicia_mom_soft",t:"I've watched my daughter through a screen for ten years. Today's the first time I've seen her laugh without looking for the lens."},
  {n:"alicia",f:"flustered",l:"casual",t:"Mum! How can you say that in front of him?",choice:[
   {t:"\"She laughs like this at camp every day\"",fx:G2=>add(G2,"alicia","bond",5),then:[{n:"npc",who:"Alicia's mother",img:"alicia_mom_soft",t:"Then I'll leave my daughter with that camp of yours."},{n:"alicia",f:"sad",l:"casual",t:"...Mum has never trusted me to anyone. Not even the label."}]},
   {t:"\"Thank you for letting her choose her own way\"",fx:G2=>add(G2,"alicia","bond",4),then:[{n:"npc",who:"Alicia's mother",t:"I didn't let her. She's always chosen for herself. I just watched."}]}]},
  {n:"alicia",f:"happy",l:"casual",t:"...Tonight isn't content. But I'll remember all of it myself. No recording."}]};
/* ---- ชบา ---- */
RG_HANG2.chaba=[
 [{n:"nar",t:"On a day off Chaba rents a small sailboat at the reservoir outside town. The afternoon wind is just right."},
  {n:"chaba",f:"happy",l:"casual",t:"...Not the sea, but real wind. Hold this rope. Pull when I say."},
  {n:"nar",t:"The boat heels one way and Chaba leans the other without a thought.",choice:[
   {t:"Pull the rope on her timing",b:5,then:[{n:"chaba",f:"happy",l:"casual",t:"...Good. Steady hands. The wind loves steady hands."}]},
   {t:"Let her steer alone and watch",b:4,then:[{n:"chaba",f:"flustered",l:"casual",t:"Looking at what. ...The boat, or me."}]}]}],
 [{n:"nar",t:"The camp kitchen is hotter than usual. Chaba and Mali are pounding kaeng tai pla paste in two mortars."},
  {n:"mali",f:"happy",l:"casual",t:"Chaba pounds way harder than Mali~ Manager, come taste! Spicy like back home."},
  {n:"chaba",f:"happy",l:"casual",t:"...Spicy. Careful.",choice:[
   {t:"Take a big bite",b:4,then:[{n:"nar",t:"Three seconds later you can't speak. Chaba hands you water, the corner of her mouth twitching."},{n:"mali",f:"happy",l:"casual",t:"Chaba smiled! Mali saw it!"}]},
   {t:"Taste a little and say it's \"roi\"",b:5,then:[{n:"chaba",f:"flustered",l:"casual",t:"...Speaking southern now. Who taught you."},{n:"mali",f:"happy",l:"casual",t:"Mali did~"}]}]}]];
RG_AGAIN.chaba=[
 [{n:"nar",t:"Chaba sits oiling the whole camp's gloves pair by pair, in silence."},{n:"chaba",f:"happy",l:"casual",t:"...This pair is yours. Pads. Oiled too."}],
 [{n:"nar",t:"The same stray cat waits outside Chaba's door. She pours it food and sits down beside it."},{n:"chaba",f:"happy",l:"casual",t:"...It remembers the time. Like you."}],
 [{n:"nar",t:"It pours all afternoon. Chaba watches the rain from the dorm balcony, a space left empty beside her."},{n:"chaba",f:"happy",l:"casual",t:"...Sit. Rain like this, no need to talk."}]];
RG_HEART.chaba={
 40:G=>[{n:"nar",t:"Chaba stops in the middle of training and stares at her phone for a full minute."},
  {n:"nar",t:"A video from Phuket: her brother grips two crutches and takes three steps out of his wheelchair."},
  {n:"chaba",f:"sad",l:"casual",t:"...Three steps. The doctor said never."},
  {n:"nar",t:"Tears run down, but Chaba's face stays as still as ever.",choice:[
   {t:"Stand beside her and say nothing",fx:G2=>add(G2,"chaba","bond",5),then:[{n:"chaba",f:"sad",l:"casual",t:"...Thanks. For not talking."}]},
   {t:"\"Call your brother back right now\"",fx:G2=>add(G2,"chaba","bond",4),then:[{n:"npc",who:"Chaba's brother",img:"chaba_bro_stand",t:"Chaba! See? Three steps! Next month I'm walking to watch you fight myself!"},{n:"chaba",f:"happy",l:"casual",t:"...Come. I'll win for you to see."}]}]}],
 55:G=>[{n:"nar",t:"Chaba sits on the dorm balcony running her eyes along the sail ropes inch by inch, one line after another."},
  {n:"chaba",f:"sad",l:"casual",t:rgHSeen(G,"chaba",30)?"…Ever since I told you about that sail rope, I check every rope, every night. None of them gets to snap again.":"…The day the boat went down, that sail rope was old. I saw it that evening, but I didn't tell anyone. That night it snapped, and my brother went into the water."},
  {n:"chaba",f:"sad",l:"casual",t:(rgHSeen(G,"chaba",30)?"Nobody knows but you. ":"Nobody knows. ")+" Not Mum, not my brother… I've been afraid of the sea since that day. But I still sail, because quitting would be giving up.",choice:[
   {t:"\"You've sailed every year because you're the bravest, not because you were wrong\"",fx:G2=>add(G2,"chaba","bond",5),then:[{n:"chaba",f:"sad",l:"casual",t:"...Long words. You always talk long. But this time, I'll listen."}]},
   {t:"Ask her to teach you to spot a rope about to snap",fx:G2=>add(G2,"chaba","bond",5),then:[{n:"nar",t:"Chaba guides your hand along the rope inch by inch, pointing out every frayed spot. She doesn't miss a single one."},{n:"chaba",f:"happy",l:"casual",t:"…Right. Every spot. I'll remember these hands when I sail."}]}]}],
 70:G=>[{n:"nar",t:"Before dawn, an envelope has been slipped under the manager's door. Big, slanted handwriting."},
  {n:"nar",t:"\"Chaba wrote a dozen letters and never sent them. This one I'm sending.\" ...Inside, only three lines."},
  {n:"nar",t:"\"Here is good / Manager is good / Want to stay long\"",choice:[
   {t:"Write three lines back and slip them under her door",fx:G2=>add(G2,"chaba","bond",5),then:[{n:"nar",t:"Later that morning Chaba walks past with both ears red."},{n:"chaba",f:"flustered",l:"casual",t:"...Read it. Three lines. Same. Fair."}]},
   {t:"Knock on her door and answer out loud",fx:G2=>add(G2,"chaba","bond",4),then:[{n:"chaba",f:"flustered",l:"casual",t:"...Letters are for reading, not talking. Go write. ...Fine. Heard it."}]}]}]};
RG_LOVE2.chaba={
 2:G=>[{n:"nar",t:"At camp dinner Chaba sits down next to the manager and simply rests her hand on yours in the middle of the table."},
  {n:"mali",f:"surprised",l:"casual",t:"Chaba! In front of everyone~!"},
  {n:"chaba",f:"happy",l:"casual",t:"...Why. Not hiding.",choice:[
   {t:"Hold her hand back until dinner's over",fx:G2=>add(G2,"chaba","bond",5),then:[{n:"chaba",f:"flustered",l:"casual",t:"...Eating one-handed is hard. Not letting go."}]},
   {t:"Spoon a salted egg onto her plate with your other hand",fx:G2=>add(G2,"chaba","bond",4),then:[{n:"chaba",f:"happy",l:"casual",t:"...Chaiya salted egg. You know."},{n:"mali",f:"happy",l:"casual",t:"Mali told him~"}]}]}],
 8:G=>[{n:"nar",t:"On a long holiday Chaba takes the manager home to Phuket to go night squid fishing with her father. Green lamps light the sea in a wide circle."},
  {n:"npc",who:"Chaba's father",t:"My daughter has never brought anyone on the boat. You're the first."},
  {n:"chaba",f:"flustered",l:"casual",t:"...Dad. Talks too much.",choice:[
   {t:"Help haul the nets all night",fx:G2=>add(G2,"chaba","bond",5),then:[{n:"npc",who:"Chaba's father",t:"Good hands. Come again next year."},{n:"chaba",f:"happy",l:"casual",t:"...Dad invited you. Dad doesn't invite anyone."}]},
   {t:"Sit at the stern with Chaba and watch the other boats' lights",fx:G2=>add(G2,"chaba","bond",4),then:[{n:"chaba",f:"happy",l:"casual",t:"...When I was little I thought those lights were shooting stars. Still do."}]}]}],
 16:G=>[{n:"nar",bg:"home_chaba",t:"Chak Phra festival in Chaiya. Chaba brings the manager and Mali back to the old neighbourhood. Her brother walks the whole length of the boat procession."},
  {n:"npc",who:"Chaba's brother",t:"Chaba smiles more these days... thank you for making my little sister smile."},
  {n:"chaba",f:"flustered",l:"casual",t:"...Not smiling. Sun's strong.",choice:[
   {t:"\"The sun's been strong every day lately\"",fx:G2=>add(G2,"chaba","bond",5),then:[{n:"chaba",f:"happy",l:"casual",t:"...Mm. Every day. Because someone's standing next to me."}]},
   {t:"Ask her brother to walk with you to the end of the procession",fx:G2=>add(G2,"chaba","bond",4),then:[{n:"npc",who:"Chaba's brother",img:"chaba_bro_stand",t:"End of the procession! Next year I'll run it!"},{n:"chaba",f:"sad",l:"casual",t:"...I'll watch. Every Chak Phra. Never miss one."}]}]}]};

/* v1.91.135 (Man): champions in the camp have birthdays like the heroines (Baibua 12 Nov · Tabtim 14 Apr · Alicia 15 Dec — v1.91.276 (Man): her own day, was 1 Jan with Ploy · Chaba 5 Oct) */
const RG_BDAY={
 baibua:{dm:[12,10],bg:"camp",y1:[{n:"nar",t:"Baibua's birthday falls on Yi Peng night. The whole camp folds a big pile of lanterns down by the landing."},{n:"baibua",f:"flustered",l:"casual",t:"Every year I release lanterns with just Mum and Dad... this year with the whole camp. It's brighter than ever."}],
  y2:[{n:"nar",t:"Another Yi Peng. Kati secretly writes Baibua's name on every lantern."},{n:"baibua",f:"happy",l:"casual",t:"My name is floating all over the sky... I could die of embarrassment."}],
  gift:"...This is for me? I'll keep it next to that teen jok cloth.",party:"Sirichai Camp releases twenty lanterns at once. Baibua stands smiling at the landing until the last one is out of sight.",wish:"Thank you... just hearing you wish me well is enough, Manager."},
 tabtim:{dm:[14,3],bg:"camp",y1:[{n:"nar",t:"Tabtim's birthday falls on Songkran, one day after Kati's, so the camp stays soaked two days running."},{n:"tabtim",f:"happy",l:"casual",t:"My birthday has to be more fun than Kati's! Put on the mor lam! Anyone who doesn't dance gets splashed!"}],
  y2:[{n:"nar",t:"Another Songkran. Tabtim's little brothers and sisters ride the bus all the way to camp to surprise their big sister on her birthday."},{n:"tabtim",f:"sad",l:"casual",t:"All of you came?... Who told you to come! Sniff, I'm not crying. It's Songkran water in my eyes."}],
  gift:"For me, really? So fun! I'll use it every day!",party:"Mor lam blares until two in the morning. Tabtim drags everyone in the camp up to dance, one by one.",wish:"This is enough... I'm happy you remembered my birthday, Manager."},
 alicia:{dm:[15,11],bg:"camp",y1:[{n:"nar",t:"15 December, Alicia's birthday, when the Lopburi sunflower fields are in full bloom. Since morning, fans have delivered three parcels to the camp gate, each with sunflowers inside."},{n:"alicia",f:"flustered",l:"casual",t:"No birthday live this year. ...I want to celebrate with the camp, that's all. Don't make that face."},{n:"npc",who:"Mint",img:"mint_flustered",t:"I-I'm guarding the gate against cameras! Nobody's filming today."}],
  y2:[{n:"nar",t:"Alicia's birthday again. She asks the whole camp to drive out to the Lopburi sunflower fields before dawn. Not a single camera."},{n:"alicia",f:"happy",l:"casual",t:"Every year I take photos with the sunflowers for the fans. This year I just want to look at them, with all of you."}],
  gift:"…You remembered. The fifteenth — nobody had to remind you.",party:"The camp fills the training floor with sunflowers. Mabelle and Minnie video-call in to sing happy birthday in harmony.",wish:"Thank you... I don't need anything more than this."},
 chaba:{dm:[5,9],bg:"camp",y1:[{n:"nar",t:"The morning of the fifth of October. Chaba trains as usual and tells no one what day it is."},{n:"mali",f:"happy",l:"casual",t:"(whispering) Today's big sister Chaba's birthday~ I've remembered since we were kids. She's never celebrated it."}],
  y2:[{n:"nar",t:"Chaba's birthday comes round again. This year her brother sends a parcel from Phuket: a new seashell wind chime."},{n:"chaba",f:"happy",l:"casual",t:"...He made it himself. Took three months. I'm hanging it outside my room."}],
  gift:"...For me. Thanks. Don't know what to say.",party:"The whole camp sings happy birthday. Chaba stands perfectly still until the song ends, then says a single word, \"...Delicious,\" though she hasn't touched the cake.",wish:"...Mm. Thanks."}};
if(typeof BDAY_DM!=="undefined"&&typeof EVENTS!=="undefined")for(const id of Object.keys(RG_BDAY)){const B=RG_BDAY[id];BDAY_DM[id]=B.dm;
  if(EVENTS.some(e=>e.id==="bday_"+id))continue;
  EVENTS.push({id:"bday_"+id,annual:true,pri:1,look:"casual",bg:B.bg,when:G=>{const w=bdayWeek(id);return w>0&&G.week>=w&&G.week<=w+1&&!!(G.region&&G.region.joined&&G.region.joined[id])&&inCamp(G,id);},steps:[
    {inject:G=>{const last=G.bday&&G.bday[id],noP=B.alt&&!inCamp(G,"ploy"),Y=last&&last.y<(G.season||1)?(noP?B.alt.y2:B.y2):B.y1.filter(x=>!noP||x.n!=="ploy"),PT=noP?B.alt.party:B.party;return Y.concat([{n:"nar",t:"What will you do for her?",choice:[
      {t:"A gift chosen with care (฿800)",fx:G2=>{G2.cash-=800;add(G2,id,"bond",8);(G2.bday=G2.bday||{})[id]={y:G2.season||1,c:0};},then:[{n:id,f:"flustered",l:"casual",t:B.gift}]},
      {t:"Throw a party for the whole camp (฿2,000 · everyone: morale +6)",fx:G2=>{G2.cash-=2000;add(G2,id,"bond",5);R_ALL(G2,f=>{f.morale=Math.min(100,f.morale+6);});(G2.bday=G2.bday||{})[id]={y:G2.season||1,c:1};},then:[{n:"nar",t:PT}]},
      {t:"Heartfelt wishes",fx:G2=>{add(G2,id,"bond",3);(G2.bday=G2.bday||{})[id]={y:G2.season||1,c:2};},then:[{n:id,f:"happy",l:"casual",t:B.wish}]}]}]);}}]});}
/* v1.91.135: the week after she and the manager get together, her partner in the camp says something (only when there is no one else) */
const RG_PAIRSAY={
 baibua:[{n:"kati",f:"happy",l:"casual",t:"Baibua and the manager... I'm so happy for you! I knew it the day the manager went all the way to Chiang Mai to fetch you."},{n:"baibua",f:"flustered",l:"casual",t:"Kati... thank you. I promise I won't steal the manager from your morning runs."}],
 tabtim:[{n:"ploy",f:"happy",l:"casual",t:"Tabtim has been twice as loud since last week. The whole camp knows. ...Look after each other, both of you."},{n:"tabtim",f:"happy",l:"casual",t:"Ploy gave us her blessing! Korat girls have to understand each other!"}],
 alicia:[{n:"rin",f:"happy",l:"casual",t:"The probability of me guessing this wrong was zero. I knew since the Ayutthaya boat trip. ...Congratulations."},{n:"alicia",f:"flustered",l:"casual",t:"...Rin guessed right again. Annoying. Thank you."}],
 chaba:[{n:"mali",f:"happy",l:"casual",t:"Big sister Chaba has a boyfriend~! I'm calling Mum. She'll be happier than anyone, I just know it."},{n:"chaba",f:"flustered",l:"casual",t:"...Don't tell Mum. Mum tells all of Chaiya. ...Fine, tell her."}]};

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
 {n:"nar",bg:"camp_day",show:[{id:"npc:mint_flustered"}],t:"Tuesday afternoon, a woman with mint-green hair in a navy suit stands at the camp fence for a long time, hugging a thick folder so tightly the paper crumples."},
 {n:"npc",who:"Mint",img:"mint_flustered",t:"S-sorry! Is this Sirichai Camp? I'm Mint, Sportygal's manager... not Alicia's manager, I only look after the group."},
 {n:"npc",who:"Mint",img:"mint_flustered",t:"There's something I can't tell Alicia alone. She trusts the manager of this camp... so I came here."},
 {n:"nar",t:"Papers fly out of the folder all over the yard. Kati runs to help gather them; Mint bows three times in apology."},
 {n:"npc",who:"Mint",t:"These are Mr. Krit's chats with the sasaeng fan-club leader: her schedule, the dressing-room number, when the guards change shifts... the same night they stormed backstage."},
 {n:"npc",who:"Mint",t:"And this is a transfer slip from Naka Energy Drink's marketing team, with the note 'backstage viral clip fee'... He sold out my friend."},
 {n:"coach",t:"That clip he wanted uploaded that night... it was planned from the start."},
 {n:"nar",t:"You call Alicia. Ten minutes later she arrives by taxi, cap pulled low, mask still on."},
 {n:"alicia",f:"angry",l:"casual",t:"...Let me see it myself."},
 {n:"nar",t:"Alicia reads every page without a word. The hand holding the paper doesn't shake at all."},
 {n:"nar",t:"A silver sedan turns in and parks in front of the camp. Mr. Krit steps out, phone to his ear, wearing the same wide smile as always."},
 {n:"npc",who:"Mr. Krit, personal manager",img:"krit",t:"Alicia! I've been looking everywhere. New job from Naka, double the fee, just a one-hour live of you training at this camp—"},
 {n:"nar",show:[{id:"npc:krit"},{id:"npc:mint"}],t:"His eyes land on the folder in Mint's hands."},
 {n:"npc",who:"Mr. Krit, personal manager",img:"krit_panic",t:"Wait... Mint, how did you get stuff off my phone? That's company data!"},
 {n:"npc",who:"Mint",img:"mint_flustered",t:"Y-you sent it to the band's work group by mistake! I just... didn't delete it."},
 {n:"npc",who:"Mr. Krit, personal manager",img:"krit_panic",t:"Alicia, hear me out! That clip got you three hundred thousand followers. I did it for you—"},
 {n:"alicia",f:"angry",l:"casual",t:"That night people from this camp bled holding the door for me. You count followers. I count the hurt."},
 {n:"nar",t:"Everyone in the camp turns to look at the manager.",choice:[
  {t:"\"This camp doesn't welcome people who sell out their own\"",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"npc",who:"Mr. Krit, personal manager",img:"krit_panic",t:"...This is some backwater boxing camp. You've got no right to order me around!"},{n:"coach",t:"It's this country camp whose kids got hurt for your singer. Leave the way you came."}]},
  {t:"\"Alicia, it's your call\"",fx:G2=>rgMeet(G2,"alicia",4),then:[{n:"alicia",f:"happy",l:"casual",t:"...Thank you for letting me choose. No one ever has."}]},
  {t:"Hand Alicia your phone so she can call the label in front of him",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"nar",t:"Alicia puts it on speaker, dials the label's executive, and sets the phone on the table right in front of Mr. Krit."}]}]},
 {n:"alicia",f:"angry",l:"casual",t:"Mr. Krit, you're fired. I've told the label. Your personal manager contract ends today. The Naka money goes through the lawyers."},
 {n:"npc",who:"Mr. Krit, personal manager",img:"krit_panic",t:"How far do you think you'll get? Without me you're just a pretty girl who boxes—"},
 {n:"alicia",f:"happy",l:"casual",t:"Yes. I box. Goodbye."},
 {n:"nar",show:[{id:"alicia",l:"casual"},{id:"npc:mint"}],t:"The silver sedan reverses out from the front of the camp and clips Mali's jasmine pot. Mali presses her lips together to keep from laughing."},
 {n:"alicia",f:"flustered",l:"casual",t:"Mint... I'm sorry I never noticed you were looking after all of us the whole time."},
 {n:"alicia",f:"happy",l:"casual",t:"Would you be my manager? You don't have to find me lots of work. Just don't sell me out."},
 {n:"npc",who:"Mint",img:"mint",t:"M-me!? I spill coffee on the schedule every single week..."},
 {n:"npc",who:"Mint",img:"mint",t:"...But I won't let anyone open your dressing-room door again. I promise."},
 {n:"nar",t:"That night Mabelle and Minnie video-call the group chat and send thirty firework stickers."},
 {n:"npc",who:"Minnie",img:"minnie_smirk",t:"See? I told you that guy in the glasses was shady. As for Mint... a new title means you're buying shabu."},
 {n:"npc",who:"Mabelle",img:"mabelle_excited",t:"The Sirichai manager has to come too! A Sportygal celebration needs the whole team!"},
 {fx:G2=>{G2.region.kritOut=gameWeek(G2);rgMeet(G2,"alicia",2);}}];}

const RG_PROF={
 baibua:{height:"165 cm",blood:"A",bday:"12 November (Yi Peng)",home:"Chiang Mai · a wooden house behind her father's small camp",heritage:"Muay Tha Sao (same lineage as Kati)",
  personality:"Shy, reserved, soft-spoken, apologises before every counter elbow, yet never backs down in the ring",likes:["Khao soi from a hidden stall behind the market","Mist before dawn","Teen chok embroidery"],
  dislikes:["Being stared at while she talks","Cameras","Food that isn't spicy"],hobby:"Embroiders teen chok for the people who matter, slowly, so it finishes later",
  story:"Carried her father's small camp alone since his knee went: training, dishes, accounts, until she saw Sirichai Camp where everyone helps",secret:"Her first contract letter had one sentence she wrote and erased, erased until the paper wore thin"},
 tabtim:{height:"168 cm",blood:"B",bday:"14 April",home:"Korat · her father's Phimai heavy-punch camp in the rice fields",heritage:"Muay Korat (same lineage as Ploy)",
  personality:"Says everything straight. Loud, laughs easily, cries even more easily. Wild outside the ring, calculates every step inside it",likes:["Som tam with ten chillies","Mor lam sing","Grilled chicken with hot sticky rice"],
  dislikes:["Long silences","Eating alone","People who look down on country kids"],hobby:"Dancing alone in the middle of the yard when nobody's watching (everyone is)",
  story:"Fights to put her little brother through law school. Her father, a former Korat heavy-punch champion, never came to see her fight, until the day Sirichai came to Phimai for the cup.",secret:"Practised saying 'I like you' in Isan in the mirror for three weeks before saying it"},
 alicia:{height:"170 cm",blood:"AB",bday:"15 December (Lopburi sunflowers in bloom)",home:"Bangkok · a condo the sponsor rented (moved out)",heritage:"Muay Lopburi (same lineage as Rin)",
  personality:"Naive but sincere, prickly only in front of the camera. Works harder than she lets anyone see; mixes in English when flustered.",likes:["Royal Thai sweets","Boat rides at night","Contracts you can read in five minutes"],
  dislikes:["The words 'famous for her face'","Contracts with the word forever","Being told to smile"],hobby:"Edits her training clips at 2 a.m. and never posts them",
  story:"Famous since her first fight for her looks, so she trained harder than anyone so people would remember her fists, not her face",secret:"The first hand wraps she bought herself at fifteen are still in her bag, though half of them are torn"},
 chaba:{height:"160 cm",blood:"O",bday:"5 October",home:"Born in Chaiya next door to Mali · grew up in Phuket",heritage:"Muay Chaiya (same lineage as Mali)",
  personality:"Calm, quiet, hard to read, deadpan funny, weak to anything cute — and clingy when you least expect it.",likes:["Khao yam","Stray cats","The sea at night"],
  dislikes:["People who talk too long","Cameras pointed at her brother","Being asked if she's tired"],hobby:"Fixing things that aren't broken",
  story:"Her brother's boat capsized and left him in a wheelchair. Chaba has fought in his place since that night, and moved from Chaiya to Phuket without saying goodbye to Mali",secret:"Eleven letters to Mali she never sent. She still remembers every line"}};
const RG_GPREF={baibua:{love:["malai","tea","n_umbrella"],like:["sketch","wrap","khanom","photo"],dislike:["coffee"]},
 tabtim:{love:["sausage","i_pillow","photo"],like:["khanom","stickers","shorts","doll"],dislike:["book"]},
 alicia:{love:["bracelet","c_khon","spa"],like:["tea","sketch","photo","coffee"],dislike:["sausage"]},
 chaba:{love:["doll","s_talung","s_pearl"],like:["khanom","wrap","photo"],dislike:["stickers"]}};
const RG_GLINES={baibua:{love:"…This is really for me? I'll take good care of it",like:"Thank you, it's lovely",ok:"Thank you",dislike:"…I'll give it a try"},
 tabtim:{love:"Oh! This is exactly what I wanted! Love it!",like:"Thanks! I'll use it every meal",ok:"Thanks a lot!",dislike:"…This one makes me sleepy. Thanks though"},
 alicia:{love:"…How did you know I like this? I'm not happy or anything. Just… thank you",like:"Not bad taste. Acceptable",ok:"Thank you",dislike:"I don't eat much of that. …But thanks"},
 chaba:{love:"……(She hugs it tight and looks away)",like:"…Like it",ok:"Thank you",dislike:"…Just leave it there"}};
for(const cid of Object.keys(RG_PROF)){RG_PROF[cid].age=({baibua:22,tabtim:26,alicia:23,chaba:27})[cid]||18+stableHash(cid+"age")%13; /* v1.91.269 (Man): fixed to match how they talk — Kati 21, Ploy 26, Rin 24, Mali 20; Chaba was 13 when she left Chaiya and Mali was 6 */if(typeof PROFILES!=="undefined"&&!PROFILES[cid])PROFILES[cid]=RG_PROF[cid];if(typeof GIFT_PREF!=="undefined"&&!GIFT_PREF[cid])GIFT_PREF[cid]=RG_GPREF[cid];
  if(typeof GIFT_LINES!=="undefined"&&!GIFT_LINES[cid])GIFT_LINES[cid]=RG_GLINES[cid];if(typeof SOUV_LOVE!=="undefined"&&!SOUV_LOVE[cid])SOUV_LOVE[cid]=RG_GPREF[cid].love.filter(g=>GIFTS[g]&&GIFTS[g].souv);}
/* the girl closest to you who notices a champion lover while you are with her */
const RG_TWO={kati:"Manager… I've already heard. I don't have to ask, but that doesn't mean I don't know.",mali:"Mali saw who was holding whose hand last night… Mali isn't crying. Not crying",
 baibua:"…I've seen it. I don't have to ask, but my heart isn't blind",tabtim:"Manager… I'm not stupid, you know. I see it. I just don't say it",alicia:"I'm not blind. …I just haven't decided how angry to be",chaba:"…Seen it",
 rin:"Lately the hours you disappear don't match the schedule. I've logged it. I don't need an explanation, I just want you to know that I know",ploy:"…Don't say it. I've seen it",fah:"Hey! You think Fah's blind?! …Don't answer. Fah's going to train"};
Object.assign(REGION,{
  /* v1.91.30 (Man): champions you know show in the Characters tab — before she moves in, her hearts follow your closeness with her */
  bondSync(G){const R=G.region;if(!R)return;for(const cid of Object.values(RG_CID0)){const f=G.F[cid];if(f&&!Number.isFinite(f.age)){delete f.ageAnchorWeek;delete f.age;if(typeof syncFighterAges==="function")syncFighterAges(G);}}for(const r of RG_ORDER){const cid=RG_CID0[r],f=G.F[cid];if(!f||(R.joined&&R.joined[cid]))continue;f.bond=rgBondOf((R.meet||{})[cid]);f.bondX=0;}},
  peopleIds(G){const R=G.region;if(!R)return [];return RG_ORDER.map(r=>RG_CID0[r]).filter(cid=>{const f=G.F[cid];return f&&((R.joined&&R.joined[cid]&&f.camp==="player")||f.met||((R.meet||{})[cid]>0));});},
  campOf(cid){const r=RG_ORDER.find(x=>RG_CID0[x]===cid);return r?{north:"Champion of the North",isan:"Champion of Isan",central:"Champion of the Central Plains",south:"Champion of the South"}[r]:"";},
  /* her move from her champion days, shown in the skill tab like a signature */
  perkCard(f){const r=f&&RG_ORDER.find(x=>RG_CID0[x]===f.id),R=G.region;if(!r||!R||!R.joined||!R.joined[f.id])return "";const mech=typeof CH_TRAIT_IDS!=="undefined"&&CH_TRAIT_IDS.includes(f.id);if(!mech&&typeof TRAITS!=="undefined"&&TRAITS[f.id])return ""; /* v1.91.45: shown in the hidden-power box now · v1.91.458: champions with their own hidden powers keep the perk as a fixed signature move */const P=RG_CH0[r].perk;
    return `<div class="sigcard on rg-perk"><b>✦ Signature trait: ${esc(P.name)}</b><p class="meta">${esc(P.desc)} · hers since she was champion of ${esc(RG0[r].name)} · works in every fight, no skill slot needed</p>${!mech&&typeof traitLvRow==="function"&&G.F[f.id]&&G.F[f.id].camp==="player"?traitLvRow(f,true):""}</div>`;},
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
  joinWeekly(G){const R=G.region,F=R.final,now=gameWeek(G);if(!F||!F.won||now<(F.wonAbs||0)+3)return;R.joined=R.joined||{};R.offers=R.offers||[];R.joinQ=R.joinQ||[];R.offers=R.offers.filter(c=>!R.joined[c]);R.joinQ=R.joinQ.filter(c=>!R.joined[c]&&!(R.joinPend&&R.joinPend.cid===c));
    const m=R.meet||{};for(const r of RG_ORDER){const cid=RG_CID0[r];if(rgEd(G)>=2&&!(R.nc&&R.nc[r])&&!(R.champ[r]&&R.champ[r].state==="won"))continue;if(!R.joined[cid]&&!(R.joinPend&&R.joinPend.cid===cid)&&!R.offers.includes(cid)&&!R.joinQ.includes(cid)&&!(R.joinGone||{})[cid]&&(m[cid]||0)>=RG_JOIN_MIN&&(cid!=="alicia"||alSt(G)>=3))R.joinQ.push(cid);}
    R.joinQ.sort((a,b)=>(m[b]||0)-(m[a]||0));
    if(R.joinQ.length&&now>=(R.joinNext||0)){const cid=R.joinQ.shift(),r=RG_ORDER.find(x=>RG_CID0[x]===cid);R.offers.push(cid);R.joinNext=now+RG_JOIN_GAP;
      rgSay(G,r,`Application from ${RG[r].champ}`,RG_JOIN[cid].letter+`

(Contract: signing fee ${fmt(RG_JOIN_FEE)} · wage ${fmt(RG_JOIN_WAGE)}/week · trait: ${RG_TRAIT[cid].name} · she will need rebuilding: 5 levels lower, slightly lower stats · see the contract on the Camp page › Coaches & Fighters)`);}},
  joinOk(G,cid){const R=G.region;if(!R.offers||!R.offers.includes(cid)||(R.joined&&R.joined[cid]))return "No such contract";if(R.joinPend)return "Wait for the one who already said yes to move in first";{const r=RG_ORDER.find(x=>RG_CID0[x]===cid);if(rgEd(G)>=2&&!(R.nc&&R.nc[r])&&R.champ[r]&&R.champ[r].state!=="won")return "She is defending her regional title · win this edition's cup first";}
    if(this.joinRooms(G)>=dormRooms(G))return `Rooms full (${dormRooms(G)} rooms) · upgrade the dorm first`;if(G.cash<RG_JOIN_FEE)return `Not enough cash · signing fee ${fmt(RG_JOIN_FEE)}`;return "";},
  joinAccept(G,cid){const why=this.joinOk(G,cid);if(why){toast(why);return;}const R=G.region;G.cash-=RG_JOIN_FEE;R.offers=R.offers.filter(x=>x!==cid);R.joinPend={cid,abs:gameWeek(G)+1};
    G.log=G.log||[];G.log.push(`Signed a contract with ${G.F[cid]?G.F[cid].name:cid} · signing fee ${fmt(RG_JOIN_FEE)} · moves in next week`);toast(`Contract signed · ${G.F[cid]?G.F[cid].name:""} moves in next week`);},
  joinApply(G,cid){if(G.region.joined&&G.region.joined[cid])return; /* v1.91.35: never twice */const R=G.region,r=RG_ORDER.find(x=>RG_CID0[x]===cid),f=G.F[cid]||this.champFighter(G,r),pair=G.F[RG_CH[r].pair],now=gameWeek(G);
    f.camp="player";f.canon=true;f.met=true;f.div=(pair&&(pair.div==="A"||pair.div==="B"))?pair.div:"A";
    f.lvl=Math.max(10,(f.rgSkLv||f.lvl||14)-RG_JOIN_LVDROP);for(const k in f.a)f.a[k]=Math.round(Math.min(20,f.a[k])*RG_JOIN_STAT*10)/10;f.vet=0; /* v1.91.45 (Man): she has to be rebuilt — level −5, stats ×0.9, ring craft stays behind */
    f.spv=2;f.xp=0;f.wage=RG_JOIN_WAGE;f.fee=0;f.potential=20;f.fatigue=0;f.injury=0;f.morale=80;f.trust=Math.max(f.trust||0,50);
    f.bond=Math.max(f.bond||0,Math.max(30,rgBondOf(R.meet[cid])));f.joinAbs=now;f.lastTouch=absWeek(G);delete f.rgKey;delete f.rgT;delete f.rgSty;
    G.rank=G.rank||{A:{},B:{}};G.rank[f.div]=G.rank[f.div]||{};if(!G.rank[f.div][f.id])G.rank[f.div][f.id]={pts:0,w:0,l:0,d:0};
    (R.joined=R.joined||{})[cid]=now;this.joinSkills(G);
    /* v1.91.39 (Man): she arrives with her skills already learned along her own line, like a fighter who has been building for years — the player can look and reset */
    this.autoLearn(G,cid);delete f.rgSkLv;if(typeof syncFighterAges==="function")syncFighterAges(G);
    G.log=G.log||[];G.log.push(`${f.name} moves into Sirichai Camp · Lv.${f.lvl} · skill points ${f.sp}`);},
  joinSteps(G,cid){const r=RG_ORDER.find(x=>RG_CID0[x]===cid),J=RG_JOIN[cid],pid=RG_CH[r].pair,pf=G.F[pid],top=typeof rgTopGirl==="function"?rgTopGirl(G):null;
    const S=[...J.leave,{n:"nar",t:"This week, Sirichai Camp has a new member"},...J.arrive];
    if(pf&&pf.camp==="player")S.push({n:pid,f:"happy",l:"casual",t:J.pair},{n:cid,f:"happy",l:"casual",t:J.pairBack});
    else S.push({n:"coach",t:`The room at the end of the hall is free. ${RG[r].champ} takes that room. Dinner at six sharp. Late means no side dishes`});
    if(top&&top.id!==pid)S.push({n:top.id,f:"pout",l:"casual",t:rgJeal(top.id,RG[r].champ)});
    S.push({n:"nar",t:`${RG[r].champ} has joined the camp · train, fight and spend time together from the Battle of the Four Regions page · she gets skill points in the same lineage as ${pf?pf.name:"her lineage partner"}`});return S;},
  /* romance: one-love or two-timing, never the harem team */
  isLovC(G,cid){const L=G.region&&G.region.lov;return !!(L&&L[cid]!=null);},
  confDue(G){const R=G.region,J=R.joined||{},now=gameWeek(G);R.confN=R.confN||{};R.confNo=R.confNo||{};
    for(const cid of Object.keys(J)){const f=G.F[cid];if(!f||f.camp!=="player"||this.isLovC(G,cid)||(R.ex&&R.ex[cid]!=null)||isAway(G,cid))continue;
      if((f.bond||0)<75||now-(J[cid]||now)<6||(R.confN[cid]||0)>=3||noCnt(G,cid)>=LOVE_ASK_MAX)continue;if(R.confNo[cid]!=null&&now-R.confNo[cid]<13)continue;return cid;}return null;},
  confSteps(G,cid){const J=RG_JOIN[cid],R=G.region,two=partners(G).length>0||Object.keys(R.lov||{}).some(k=>k!==cid);R.confN[cid]=(R.confN[cid]||0)+1;
    const warn=two?[{n:"nar",t:"You already have someone. Saying yes means two-timing… a regional champion can't join the harem team"}]:[];
    return [...J.conf(G),...warn,{n:"nar",t:"She waits for your answer",choice:[
      {t:two?"\"I like you too\" (two-timing)":"\"I like you too\"",fx:G2=>REGION.takeC(G2,cid),then:[{n:cid,f:"happy",l:"casual",t:J.yes(G)}]},
      {t:"\"Let's stay like this for now\"",fx:G2=>{G2.region.confNo[cid]=gameWeek(G2);add(G2,cid,"trust",3);befriend(G2,cid);},then:[{n:cid,f:"sad",l:"casual",t:J.no}]}]}];}, /* v1.91.68: counts toward the one love rule (3 asks → steps back → reaches out once) */
  takeC(G,cid){const R=G.region,now=gameWeek(G);R.lov=R.lov||{};const P=[...partners(G),...Object.keys(R.lov).filter(k=>k!==cid&&G.F[k])];R.lov[cid]=now;if(P.length&&G.mono)delete G.mono;if(R.ex)delete R.ex[cid];const f=G.F[cid];if(f)f.morale=Math.min(100,(f.morale||0)+15);
    if(P.length){const top=P.map(k=>G.F[k]).filter(Boolean).sort((a,b)=>((b.bond||0)+(b.bondX||0))-((a.bond||0)+(a.bondX||0)))[0];if(top)R.twoQ={id:top.id,cid,abs:now+3};}
    G.log=G.log||[];G.log.push(`${f?f.name:cid} and the Manager started dating ${P.length?" (two-timing)":""}`);},
  breakC(G,cid){const R=G.region,f=G.F[cid];if(!this.isLovC(G,cid))return;delete R.lov[cid];(R.ex=R.ex||{})[cid]=gameWeek(G);if(R.twoQ&&R.twoQ.cid===cid)delete R.twoQ;if(f)add(G,cid,"bond",-35);},
  hangC(G,cid){const f=G.F[cid];if(!f||G.freeUsed||isAway(G,cid))return;if(typeof hospDue==="function"&&hospDue(G,cid)){const st=hospScene(G,cid);save();playScene(st,()=>{save();render();},{bg:"hospital",look:"casual"});return;}const J=RG_JOIN[cid],R=G.region;R.hangI=R.hangI||{};const i=R.hangI[cid]||0,lov=this.isLovC(G,cid);
    R.hangF=R.hangF||{};const H=[...J.hang,...(RG_HANG2[cid]||[])],A=RG_AGAIN[cid]||J.hang;if(R.hangF[cid]==null)R.hangF[cid]=Math.min(Math.ceil(i/(lov?2:1)),J.hang.length);
    let P;if(lov&&i%2===1)P=J.love;else if(R.hangF[cid]<H.length)P=H[R.hangF[cid]++];else{R.hangAI=R.hangAI||{};P=A[(R.hangAI[cid]=(R.hangAI[cid]||0)+1)%A.length];}R.hangI[cid]=i+1;G.freeUsed=true;f.hangWk=G.week;
    const S=P.map(x=>x.choice?{...x,choice:x.choice.map(o=>({t:o.t,fx:G2=>{add(G2,cid,"bond",o.b);add(G2,cid,"morale",3);},then:o.then}))}:{...x});
    if(!S.some(x=>x.choice))S.push({fx:G2=>{add(G2,cid,"bond",5);add(G2,cid,"morale",3);}});
    save();playScene(S,()=>{save();render();},{bg:"camp",look:"casual"});},
  /* v1.91.30 (Man): contracts show where every contract shows (camp › trainers & fighters); the champions who moved in live in the Characters tab */
  joinCard(G){const R=G.region;return R&&R.joinPend&&G.F[R.joinPend.cid]?`<section class="px card rg-join"><p class="meta">${rgPx("home")}${esc(G.F[R.joinPend.cid].name)} is on her way · arrives at camp next week</p></section>`:"";},
  recruitHTML(G){const R=G.region,offers=(R&&R.offers||[]).filter(cid=>G.F[cid]);if(!offers.length)return "";
    return `<section class="px card recruit rg-recruit"><h3><span class="newb">NEW!</span> A regional champion wants to join</h3>${offers.map(cid=>{const f=G.F[cid],r=RG_ORDER.find(x=>RG_CID0[x]===cid),T=RG_TRAIT[cid],why=this.joinOk(G,cid);
      return `<div class="rcard"><button class="rface" data-act="fighter" data-id="${cid}" aria-label="View info ${esc(f.name)}"><img src="${faceSrc(cid,"happy")}" alt=""></button>
       <div class="rinfo"><b>${esc(f.name)} <small>Champion of ${esc(RG[r].name)}</small></b><span class="meta">Trait <b class="goldt">${esc(T.name)}</b> · ${esc(T.desc)}</span><span class="meta">Signing fee ${fmt(RG_JOIN_FEE)} · wage ${fmt(RG_JOIN_WAGE)}/week · rooms ${this.joinRooms(G)}/${dormRooms(G)}</span>${why?`<span class="meta redt">${esc(why)}</span>`:""}</div>
       <div class="rbtns"><button class="btn sm" data-act="fighter" data-id="${cid}">Details</button><button class="btn sm gold" data-act="rgjoin" data-v="${cid}" ${why?"disabled":""}>Sign</button></div></div>`;}).join("")}
     <p class="meta">A new camp takes some settling in · she arrives 5 levels lower with slightly lower stats, to be built up again here (her hidden power and trait come in full) · no need to answer now, the contract will wait</p></section>`;},
  /* the camp-wide side of each champion's trait, once a week */
  joinPerks(G){const J=(G.region&&G.region.joined)||{},mine=roster(G);
    for(const cid of Object.keys(J)){const f=G.F[cid];if(!f||f.camp!=="player"||isAway(G,cid))continue;
      if(cid==="baibua")for(const x of mine)if(x.id!==cid){const cap=stCap(x);for(const k of ["elbow","counter"])if(x.a[k]<17)x.a[k]=Math.min(cap,Math.round((x.a[k]+.04)*100)/100);} /* she teaches the ones still learning */
      if(cid==="tabtim")for(const x of mine)x.morale=Math.min(100,(x.morale||0)+2);
      if(cid==="alicia"){const v=Math.round((1500+Math.min(G.rep||0,60)*60)/100)*100;G.cash+=v;G.rep=Math.round(((G.rep||0)+.05)*100)/100;G.log=G.log||[];G.log.push(`Alicia streams training with the camp · ad income ${fmt(v)}`);}
      if(cid==="chaba")for(const x of mine)if(x.injury>0)x.injury=Math.max(0,x.injury-1);}},

});
if(typeof ACT!=="undefined")Object.assign(ACT,{
  rgjoin:d=>{REGION.joinAccept(G,d.v);save();render();},
  rghang:d=>REGION.hangC(G,d.v),
  rgbreak:d=>{if(!REGION.isLovC(G,d.v))return;UI.modal={type:"rgbreak",cid:d.v};render();},
  rgbreakgo:d=>{const cid=d.v,J=RG_JOIN[cid];UI.modal=null;if(!REGION.isLovC(G,cid))return;REGION.breakC(G,cid);
    playScene([{n:cid,f:"sad",l:"casual",t:J.bye},{n:"nar",t:`${G.F[cid].name} and the manager have broken up · she stays at the camp`}],()=>{save();render();},{bg:"camp_night",look:"casual"});},
});
if(typeof XMODAL!=="undefined")XMODAL.rgbreak=m=>({body:`<h2>Break up with ${esc(G.F[m.cid].name)}?</h2><p>Your closeness drops a lot · she stays at the camp, but she won't confess again</p><div class="mfoot"><button class="btn" data-act="closeModal">Not now</button><button class="btn primary" data-act="rgbreakgo" data-v="${m.cid}">Break up</button></div>`,foot:false});
/* ---------- v1.91.34 the Four Regions every 3 years (Man) ----------
   · a new edition opens 3 years after the last one began (the first needs its underground final won), never mid-trip or mid-series
   · province champions are decided by the bots: a 4-woman bracket per province (last edition's holder + 3 challengers), real quick fights — whoever wins holds the belt, each with her own history
   · a regional champion still at her own camp returns stronger; one who moved in to Sirichai is replaced by a new champion (a bracket of the four province runners-up)
   · regional champion data is swapped into the shared tables (RG / RG_CID / champId / RG_CH) per save by rgApply */
const RG_LOOP={wk:156,rest:26,eb:.2,cb:.3,nb:.15,cap:3};
const RG_CH0={...RG_CH};
const RG_FN=["Daoruang","Praewa","Khwanjai","Nilubon","Amphan","Rungnapha","Janpen","Butsaba","Lamduan","Prakai","Mukda","Thongkwao","Pikul","Kalong","Leelawadee","Ketkaew","Saimai","Namkhang","Kaewta","Baitoey","Maprang","Pomelo","Buaphan","Champa","Chomphu","Phakakrong","Rerai","Parichat","Bunga","Anchan","Dala","Ratri","Fueangfa","Phutson","Yihup","Karaket","Soithong","Nuanchan"];
const RG_PRE=["Sor.","Sit ","Luk "];
const RG_PL={chiangrai:["Chiang Saen","Doi Tung","Mae Chan"],nan:["Pua","Bo Kluea","Wiang Sa"],uttaradit:["Laplae","Tha Pla","Phichai"],lampang:["Ko Kha","Chae Hom","Thoen"],
 udon:["Kumphawapi","Ban Chiang","Nong Han"],khonkaen:["Phu Wiang","Chum Phae","Nam Phong"],buriram:["Nang Rong","Prakhon Chai","Lam Plai Mat"],ubon:["Phibun","Khong Chiam","Warin"],
 lopburi:["Ban Mi","Tha Wung","Khok Samrong"],suphan:["U Thong","Song Phi Nong","Bang Pla Ma"],phetchaburi:["Cha-am","Ban Lat","Tha Yang"],chanthaburi:["Tha Mai","Khlung","Laem Sing"],
 chumphon:["Lang Suan","Pak Nam","Tha Sae"],surat:["Don Sak","Ko Samui","Phunphin"],nakhonsi:["Pak Phanang","Thung Song","Khanom"],songkhla:["Sathing Phra","Ranot","Chana"]};
const RG_FN_EN=["Daoruang", "Praewa", "Khwanjai", "Nilubon", "Amphan", "Rungnapha", "Janpen", "Butsaba", "Lamduan", "Prakai", "Mukda", "Thongkwao", "Phikun", "Kalong", "Leelawadee", "Ketkaew", "Saimai", "Namkhang", "Kaewta", "Baitoey", "Maprang", "Som-o", "Buaphan", "Champa", "Chomphu", "Phakakrong", "Rerai", "Parichat", "Bunga", "Anchan", "Dala", "Ratri", "Fueangfa", "Phutson", "Yihup", "Karaket", "Soithong", "Nuanchan"],RG_PRE_EN=["Sor.","Sit ","Luk "],RG_PL_EN={chiangrai: ["Chiang Saen", "Doi Tung", "Mae Chan"], "nan": ["Pua", "Bo Kluea", "Wiang Sa"], "uttaradit": ["Laplae", "Tha Pla", "Phichai"], "lampang": ["Ko Kha", "Chae Hom", "Thoen"], "udon": ["Kumphawapi", "Ban Chiang", "Nong Han"], "khonkaen": ["Phu Wiang", "Chum Phae", "Nam Phong"], "buriram": ["Nang Rong", "Prakhon Chai", "Lam Plai Mat"], "ubon": ["Phibun", "Khong Chiam", "Warin"], "lopburi": ["Ban Mi", "Tha Wung", "Khok Samrong"], "suphan": ["U Thong", "Song Phi Nong", "Bang Pla Ma"], "phetchaburi": ["Cha-am", "Ban Lat", "Tha Yang"], "chanthaburi": ["Tha Mai", "Khlung", "Laem Sing"], "chumphon": ["Lang Suan", "Pak Nam", "Tha Sae"], "surat": ["Don Sak", "Ko Samui", "Phunphin"], "nakhonsi": ["Pak Phanang", "Thung Song", "Khanom"], "songkhla": ["Sathing Phra", "Ranot", "Chana"]};
const RG_TR=["A farmer's daughter who practises kicks on rice sacks in the granary","School track athlete who switched to Muay Thai at sixteen","Her father referees temple-fair bouts; she's watched fights since she can remember",
 "Sold meatballs outside the stadium every night until a camp owner asked her to try fighting","Fights to put two younger siblings through school","Former provincial taekwondo team member, kicks hard but her range control is loose",
 "Runs up three hundred temple steps every morning","Drives deliveries by day, trains by night","Granddaughter of an old-school teacher, wears her grandfather's mongkhon",
 "Knocked out in round one of her first fight, never knocked out since","Nursing student who took half a year off to try for the belt","Trains with her twin sister in the same weight class",
 "Streams training daily to fifty regular viewers","Learned Muay Thai from phone clips before any camp took her","Works the factory night shift, then trains in the morning","Was the last regional champion's sparring partner"];
const RG_NK={north:["Elbow Queen of Lanna","Mountain Leopard","Twin Swords of Laplae"],isan:["Isan Kick Storm","Queen of Thung Kula","Golden Silk, Heavy Hands"],
 central:["Queen of the Chao Phraya","Diamond of Phetchaburi","Golden Monkey of Lopburi"],south:["Andaman Giant Wave","Southern Sea Hawk","Samui Storm"]};
const RG_NFX={north:{name:"Mountain Elbow",desc:"Counters +4% · elbows +10%",fx:{ctr:.04,dmg:{elbow:.1}}},isan:{name:"Open-Field Kick",desc:"Kicks +3% accuracy · +8% power",fx:{hit:{kick:.03},dmg:{kick:.08}}},
 central:{name:"Chao Phraya Fist",desc:"Punches +10% · better inside defence",fx:{dmg:{punch:.1},clDef:1}},south:{name:"Breaking Wave",desc:"Evasion +1.5% · recovers stamina 10% faster",fx:{evade:.015,regen:.1}}};
/* a returning champion writes again */
const RG_RET={baibua:"Manager\n\nThe Battle of the Four Regions has come round again. I'm still the Northern champion\n\nI've trained my elbows every morning for three years without missing a day. This time I won't give in easily\n\nWaiting in Chiang Mai\n— Baibua",
 tabtim:"Manager!\n\nTabtim's back! The Isan cup is still in Korat. Whoever wants it can come take it\n\nI've kicked down a lot of banana trees these three years, haha. Come and see!\n\n— Tabtim",
 alicia:"To the manager\n\nThe Central cup is still mine. Don't be surprised\n\nFor three years I trained without turning the camera on once. This isn't content. Bring your best.\n\n— Alicia",
 chaba:"Manager\n\nThe cup's still in Phuket\n\nTrained three years. Didn't stop\n\nCome\n— Chaba"};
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
      letter:`Dear Manager of Sirichai Camp

I'm ${nm}, the new champion of ${RG0[r].name}. I hear your camp has collected all four provincial belts

The last champion moved to your camp. I want to know if she chose right

I'll be waiting at ${H0.venue}\n— ${nm}`,
      again:`Manager

The cup is still mine. Send a fighter again whenever you're ready

— ${nm}`,wait:`No problem. Heal up first — ${nm}`,
      pre:[n=>`${n}… I've watched every tape of your camp. Nothing will surprise me today`,n=>`I've changed my plan for this one. Try to keep up`,n=>`Last bout. Let's see who wants the cup more`],
      win:["Thanks for the fight. I won't slip next time","Not over yet","…"],lose:["As good as they say","I won't give the last bout away easily","…"],
      lost:()=>[S("The cup stays with me… but your camp just made me train a lot harder"),{n:"coach",t:"It's not over. Wait for the next challenge letter"}],
      cup:(G2,J)=>this.genCup(G2,r,J),night:()=>[]};},
  genCup(G2,r,J){const R=G2.region,me=G2.F[R.champ[r].fid],ed=rgEd(G2),n=(R.hall||[]).filter(h=>h.k==="cup"&&h.r===r).length+1,top=typeof rgTopGirl==="function"?rgTopGirl(G2):null;
    const who=this.spk(r,"happy","fight");
    return [{n:"nar",t:`The bell for the last round rings. The referee raises the arm of ${me?me.name:""}`},{n:"nar",t:`${RG_TITLE[r]}, Edition ${ed} · ${J.w}-${J.l}`},
      {n:"npc",who:"MC",img:"gala_mc_hype",t:`Ladies and gentlemen! The champion's cup of ${RG0[r].name}, Edition ${ed} is… ${me?me.name:""} of Sirichai Gym!`},
      {...who,t:R.nc&&R.nc[r]?"Congratulations. Sirichai Camp really is as strong as they say":"…Lost again, but I went further this time. Congratulations"},
      ...(top?[{n:top.id,f:"happy",l:"fight",t:"You're the best! Another cup for our camp!"}]:[]),
      {n:"coach",t:`This region's cup no. ${n} for the camp… Grandpa Chai wouldn't believe his eyes`}];},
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
  oppName(G,dest){const P=G.region&&G.region.pc&&G.region.pc[dest];return P?rgNm(P,dest):RG_OPP[dest]||"Provincial champion";},
  mtxt(x){return x.m==="ko"?`Stoppage win (round ${x.rd})`:"Decision win";},
  histHTML(P,dest,title){const L=[`Age ${P.age} yrs · ${RG_TR[P.tr%RG_TR.length]}`,
      ...P.path.map((x,i)=>`${i?"Final":"Semifinal"}: ${rgNm(x.o,x.o.home||dest)} · ${this.mtxt(x)}`),
      P.reign>1?`Defended the title · reign ${P.reign}`:P.prev?`Dethroned the old champion ${rgNm(P.prev,dest)}`:""].filter(Boolean);
    return `<details class="rg-hist"><summary>${esc(title)}</summary>${L.map(t=>`<p class="meta">${esc(t)}</p>`).join("")}</details>`;},
  /* when the next edition opens (shown once this one is done) */
  nextEdTxt(G){const R=G.region,ed=rgEd(G),done=ed===1?(R.final&&R.final.won?(R.final.wonAbs||gameWeek(G)):null):R.edDone;if(done==null)return "";
    const abs=Math.max((R.startAbs||0)+RG_LOOP.wk,done+RG_LOOP.rest),y=Math.floor((abs-1)/52)+1,w=((abs-1)%52)+1;return ` · next edition: year ${y} week ${w}`;},
  loopWeekly(G){const R=G.region,now=gameWeek(G),ed=rgEd(G);
    if(ed===1&&!(R.final&&R.final.won))return;
    const doneAbs=ed===1?(R.final.wonAbs||now):R.edDone;
    if(ed>=2&&(R.cups||[]).length>=4&&!R.edDone){R.edDone=now;G.rep+=2;(R.hall=R.hall||[]).push({k:"ed",ed,season:G.season||1});G.log=G.log||[];G.log.push(`Battle of the Four Regions, Edition ${ed}: all 4 cups · fame +2`);}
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
    const lines=RG_ORDER.map(r=>{const N=R.nc[r];return N?`${RG0[r].name}: ${rgNm(N,N.home)} "${RG_NK[r][N.nk%3]}" — new champion (${RG0[r].champ} has moved to Sirichai Camp)`:`${RG0[r].name}: ${RG0[r].champ} — the reigning champion, back and stronger`;}).join("\n");
    addMail(G,{kind:"letter",tone:"naka",from:"NAGA Energy Drink",title:`Invitation: Battle of the Four Regions, Edition ${ed}`,
      body:`Dear Manager of Sirichai Camp

The Battle of the Four Regions, Edition ${ed} is open · all 16 provincial belts were decided again in each province's own qualifier. The winners are the new provincial champions waiting for your camp

Regional champions
${lines}

Collect all four provincial belts, then challenge for the cup as before`});
    G.log=G.log||[];G.log.push(`Battle of the Four Regions, Edition ${ed} has begun`);},
});
if(typeof G!=="undefined"&&G&&G.region)REGION.flush(G);
/* v1.91.60 (Man): the closing ceremony's climax is a real cutscene — the hooded Ladda takes the four regional champions apart one by one on the ring (sprites, specials, effects), then the dialogue picks up */
const RG_SHOW=[
 {cid:"baibua",steps:[[200,"cap","Baibua is first into the ring, elbows up in the Tha Sao guard."],[900,"sp","A","baibua_special","Blooming Lotus Back Elbow"],[2400,"play","miss","A","elbow"],[2500,"cap","Ladda tilts her head. The elbow misses her chin by millimetres."],
   [3100,"sp","B","nl_ladda_sp_superman","Viper Strike"],[4500,"play","ko","B","punch"],[4600,"cap","Baibua drops in the middle of the ring before her guard comes up."]],end:6200},
 {cid:"tabtim",steps:[[200,"cap","Tabtim vaults the ropes before anyone can stop her."],[800,"sp","A","tabtim_special","Ruby Leaping Kick"],[2300,"play","miss","A","kick"],[2400,"cap","Ladda steps under the kick before the leg can fully extend."],
   [3000,"sp","B","nl_ladda_sp_headkick","Neck-Line Kick"],[4400,"play","ko","B","kick"],[4500,"cap","Tabtim spins in mid-air and crashes down in the corner."]],end:6000},
 {cid:"alicia",steps:[[200,"cap","Alicia raises a high guard. Not one camera dares to click."],[800,"sp","A","alicia_special","Princess Uppercut"],[2300,"play","miss","A","punch"],[2700,"play","miss","A","punch"],[3000,"cap","Ladda slips every punch, then vanishes behind her."],
   [3600,"play","takedown","B","punch"],[4500,"play","tap","B","punch"],[4700,"cap","Constrictor from behind… Alicia taps within five seconds"]],end:6300},
 {cid:"chaba",steps:[[200,"cap","Chaba charges in and never takes a single step back."],[700,"play","hit","A","punch"],[1100,"play","hit","A","punch"],[1500,"play","hit","A","elbow"],[1700,"cap","Ladda lets three shots land, backing up until the ropes are at her back…"],
   [2600,"sp","B","nl_ladda_sp_superman","Viper Strike"],[3900,"play","takedown","B","punch"],[4400,"play","gnp","B","punch"],[4800,"play","gnp","B","punch"],[5200,"play","ko","B","punch"],[5300,"cap","…then uses that same force to drag Chaba to the canvas."]],end:6800}];
Object.assign(REGION,{
  playClose(done){if(G.region){delete G.region.closeDare;delete G.region.closeFace;}const S=rgClose(G),i=S.findIndex(x=>x&&x.cut==="ladda"),a=i<0?S:S.slice(0,i+1),b=i<0?[]:S.slice(i+1),opt={bg:"closing_ceremony",look:"fight"}; /* v1.91.74 (Man): tense faces — the casual art has no shocked/sad face, the ring gear does */
    playScene(a,()=>{if(i<0){done();return;}this.laddaShow(()=>playScene(b,done,opt));},opt);},
  laddaShow(done){if(typeof document==="undefined"||typeof FS==="undefined"){done();return;}
    const old=document.getElementById("rg-show");if(old)old.remove();
    const el=document.createElement("div");el.id="rg-show";el.className="rg-show";
    el.innerHTML=`<div class="rgs-in"><canvas width="960" height="540"></canvas><div class="rgs-cap"></div><button class="btn sm rgs-skip">Skip scene ▸</button></div>`;document.body.appendChild(el);
    const cv=el.querySelector("canvas"),cap=el.querySelector(".rgs-cap"),T=[];let fin=false;
    const L={id:"nl_ladda_show",name:"Ladda",sprite:"nl_ladda_hood",canon:false,color:"#3ddc84"};
    const end=()=>{if(fin)return;fin=true;T.forEach(clearTimeout);LOOPS.delete&&LOOPS.delete(FS.render);el.remove();FS.cv=null;done();};
    el.querySelector(".rgs-skip").onclick=()=>{AU.sfx&&AU.sfx("ui");end();};
    const champ=cid=>{const f=G.F[cid];return f?{...f,camp:f.camp==="player"?"rival":f.camp}:{id:cid,name:cid,canon:true};};
    ["nl_ladda_sp_superman","nl_ladda_sp_headkick"].forEach(n=>img(n+".webp"));
    let at=300;
    RG_SHOW.forEach((B,bi)=>{const t0=at;
      T.push(setTimeout(()=>{FS.init(cv,"bg_closing_ceremony.webp",champ(B.cid),L);FS.A.x=FS.A.base=330;FS.B.x=FS.B.base=630;if(bi===0){LOOPS.add(FS.render);startLoops();}AU.sfx&&AU.sfx("bell");},t0));
      B.steps.forEach(st=>T.push(setTimeout(()=>{const now=performance.now();
        if(st[1]==="cap")cap.textContent=st[2];
        else if(st[1]==="sp"){FS.special({side:st[2],mv:{img:st[3],noHit:st[2]==="A"}, /* v1.91.63: the champions' specials miss Ladda — no impact burst on her */name:st[4],head:st[2]==="B"?"Ladda":RG[RG_ORDER.find(r=>RG_CID0[r]===B.cid)].champ},0,now);AU.sfx&&AU.sfx(st[2]==="B"?"kd":"elbow");}
        else if(st[1]==="play"){FS.play({ev:st[2],side:st[3],w:st[4],crit:true},now);AU.sfx&&AU.sfx(st[2]==="miss"?"miss":st[2]==="ko"?"kd":st[4]||"punch");}},t0+st[0])));
      at+=B.end;});
    T.push(setTimeout(()=>{const now=performance.now();FS.init(cv,"bg_closing_ceremony.webp",champ("chaba"),L);FS.A.ko=true;FS.A.down=now-2000;FS.B.win=true;FS.B.anim="win";FS.B.x=FS.B.base=560;cap.textContent="Ladda stands alone in the middle of the ring. Her black hood never slipped once.";},at));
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
 const AL_BODY1=(G,D)=>[{n:"nar",t:`Alicia follows the camp to its makeshift training floor in ${D.name}, sets up a camera in the corner and doesn't talk to anyone.`},
  A("pout","The vlog series 'Four Provinces with Sirichai'. I'll show viewers how this camp treats women fighters. As it is, no editing."),
  {n:"nar",t:"The camera runs all afternoon: Kru Daeng wraps hands one fighter at a time, the manager logs every fighter's injuries. Not once is anyone told to smile for the camera."},
  A("sad","…Nobody was told to smile.",{choice:[
   {t:"\"Keep filming. No need to cut anything\"",fx:G2=>rgMeet(G2,"alicia",2),then:[A("flustered","…I said I'm not editing it. You don't have to say it again.")]},
   {t:"Hand her a bottle of water",fx:G2=>rgMeet(G2,"alicia",1),then:[A("pout","I'm not here as a guest… but thank you.")]}]}),
  A("pout","I'm not passing judgment yet. The clip business isn't over."),{fx:G2=>{G2.region.alClip=2;}}];
 for(const k of RG.central.prov){const _p=RG_PROV[k];if(!_p)continue;RG_PROV[k]=(G,D)=>{const o=_p(G,D),st=alSt(G);
   if(st===1)o.body=[...AL_BODY1(G,D),o.body[o.body.length-1]];
   else if(st===2)o.body.splice(o.body.length-1,0,A("pout","…Don't get the wrong idea. I haven't forgotten the clip."));return o;};}
 /* the Suphan contract night: she came for Rin, not for you — and isn't ready to watch the full interview yet */
 {const _s=RG_TRIPX.suphan.steps;RG_TRIPX.suphan.steps=G=>{const S=_s(G);if(alSt(G)>=3)return S;
   const at=t=>S.findIndex(x=>x&&x.t===t);let i=at("Sorry for coming so late… Could I borrow Rin? Just for an hour.");
   if(i>=0){S.splice(i+1,0,A("pout","I didn't come to see you. I came for Rin."));i=at("Friend… Noted.");
     if(i>=0)S.splice(i+1,0,{n:"rin",f:"happy",l:"casual",with:"alicia",t:"One more thing. I have the full interview file — fourteen minutes. If you'd like to watch it."},A("flustered","…Not tonight. I'm not ready to be wrong about two things in one night."));}
   else S.push(A("pout","…Thank you. But I haven't forgotten the clip."));return S;};}
 /* the backstage night: she won't call a camp she is angry with, so Mabelle does */
 {const X=RG_SIDE.central,_i=X.intro,_a=X.arrive,_n=X.noT;
  X.intro=(G,D)=>alSt(G)>=3?_i(G,D):[{n:"nar",t:"Ten at night, a voice message from an unknown number pops up on the manager's phone, a roar of noise behind it."},
   {n:"npc",who:"Mabelle",t:`Is this Sirichai's manager? It's Mabelle from Sportygal! We have a mini concert tonight in ${D.name}. A group of sasaeng fans has followed Alicia all the way from Lopburi.`},
   {n:"npc",who:"Mabelle",t:"Alicia won't call your camp because of that stupid clip, but there are only two guards, so I'm calling!"}];
  X.noT=G=>alSt(G)>=3?_n(G):[{n:"npc",who:"Mabelle",t:"…Okay. I'll find a way myself."}];
  X.arrive=G=>{const S=_a(G);if(alSt(G)<3){const i=S.findIndex(x=>x&&x.n==="alicia"&&/คุณมาจริง ๆ เหรอ$/.test(x.t||""));
    if(i>=0)S[i]={...S[i],t:"I promised to meet fans, not to let people break into my dressing room! …Manager? Why did you come, after what I said to your camp?"};}return S;};}
 /* a night out before she knows: not a date, one question */
 {const _d=REGION.dateLines;REGION.dateLines=function(cid,D,dest){if(cid!=="alicia"||alSt(G)>=3)return _d.call(this,cid,D,dest);
   return [{n:"nar",bg:"night_central",t:"Alicia answers the invitation with a single word — 'Fine' — and arrives ten minutes early."},
    A("pout","This isn't a date. I have one question."),
    A("sad","If you didn't really mean it, why did you never say anything?",{choice:[
     {t:"\"Because I didn't know the clip existed until you showed me\"",fx:G2=>rgMeet(G2,"alicia",1),then:[A("flustered","…You didn't know at all?"),{n:"nar",t:"Alicia goes quiet for a long time, and doesn't mention the clip again all night."}]},
     {t:"\"If I'd said it, you wouldn't have believed me. I wanted you to see for yourself\"",fx:G2=>rgMeet(G2,"alicia",1),then:[A("pout","…I'm watching. I haven't finished yet.")]}]})];};}
 /* the reveal on Krit's day (when the backstage night came first): the same folder holds the editing order */
 {const _k=rgKritSteps;rgKritSteps=function(G){const S=_k(G),at=re=>S.findIndex(x=>x&&typeof x.t==="string"&&re.test(x.t));
   if(alSt(G)<3){let i=at(/^อลิเซียอ่านทุกหน้า/);if(i>=0)S.splice(i+1,0,
      {n:"npc",who:"Mint",img:"mint_flustered",t:"And… the last page. Mr. Krit's chat with the editors, about the interview clip of this camp's manager."},
      {n:"nar",t:"'Cut it to six seconds. Alicia has to drop that camp before she signs with the Naka League.'"},
      A("sad","…The clip I was angry at this camp over — that was him too."),A("sad","I judged you from six seconds, while people from this camp bled holding my door shut."));
     i=S.findIndex(x=>x&&x.fx&&!x.n&&!x.choice&&S.indexOf(x)===S.length-1);
     S.splice(i<0?S.length:i,0,A("flustered","…Manager, I'm sorry about the clip. I'll set it right in front of everyone."),
      {n:"nar",t:"That night Alicia goes live from the Hanuman training room. No ring light, no script."},
      A("happy","Everyone, I talked about Sirichai camp based on a six-second clip. I was wrong. The full clip is linked under this live… That's all. Back to training."),
      {fx:G2=>{G2.region.alClip=3;}});}
   else if(G.region.alClip===3){const i=at(/^Mr\. Krit, you're fired/);if(i>=0)S.splice(i,0,A("angry","Cutting a clip to smear this camp wasn't enough — you sold my schedule too."));}
   return S;};}
}
/* the reveal on its own: two Central provinces in and the backstage night hasn't come — Mint finds the editing order and the full interview */
function rgClipDue(G){const R=G.region;return !!R&&R.alClip===2&&!R.trip&&rgProvN(G,"central")>=2&&!rgKritDue(G);}
function rgClipSteps(G){const A=rgLine("alicia");return [
 {n:"nar",bg:"camp_day",show:[{id:"npc:mint_flustered"}],t:"Thursday evening, a woman with mint-coloured hair hides behind the camp's fence post, peeking out bit by bit, a tablet hugged to her chest."},
 {n:"npc",who:"Mint",img:"mint_flustered",t:"S-sorry! I'm Mint, Sportygal's group manager. I found something in the band's work drive… about this camp."},
 {n:"npc",who:"Mint",img:"mint",t:"This is the full interview with this camp's manager — fourteen minutes. And this… is Mr. Krit's chat with Naka's marketing team."},
 {n:"nar",t:"The chat is very short: 'Cut it to six seconds. Alicia has to drop that camp before she signs with the Naka League.'"},
 {n:"coach",t:"…Cutting a clip to make a kid hate us, to sell a contract."},
 {n:"nar",t:"You message Alicia. Half an hour later she arrives, still in training gear, hand wraps still on."},
 {n:"nar",show:[{id:"alicia",l:"casual"},{id:"npc:mint"}],t:"Alicia watches the full clip on Mint's tablet, standing the whole fourteen minutes without sitting, until she reaches the sentence she'd only ever heard half of."},
 {n:"nar",t:"'People like to say women fighters sell on their looks… that's not true at all. The people who say that have never watched them train.'"},
 A("sad","…The six seconds I was angry about were inside a sentence that defends all of us."),
 A("sad","I always say people judge me from a single picture… and then I did exactly that to you.",{choice:[
  {t:"\"It's fine. You were angry because you love women's Muay Thai\"",fx:G2=>rgMeet(G2,"alicia",3),then:[A("flustered","…Don't be kind that fast. I haven't even apologised yet.")]},
  {t:"\"What are you going to do about Mr. Krit?\"",fx:G2=>rgMeet(G2,"alicia",2),then:[A("angry","I'll get all the evidence first. Then I'll deal with him in front of everyone, not just in a chat.")]}]}),
 A("flustered","I'm sorry, Sirichai's manager… truly sorry."),
 {n:"nar",t:"That night Alicia goes live from the Hanuman training room. No ring light, no script, no crew."},
 A("happy","Everyone, weeks ago I talked about Sirichai camp based on a six-second clip. I was wrong. The full clip is linked under this live."),
 A("happy","If I want people to stop judging women fighters from one picture, I have to stop too… That's all. Back to training."),
 {n:"nar",t:"The live is four minutes long. It gets more shares than all her scripted lives put together."},
 {n:"npc",who:"Mint",img:"mint",t:"I-I've shared it three times already…"},
 {fx:G2=>{G2.region.alClip=3;rgMeet(G2,"alicia",2);}}];}

/* Baibua: soft voice, no step back — a Naka crew wants a "poor little camp" sob clip from one of ours */
RG_TRIPX.nan={bg:"rg_north",steps:G=>{const B=rgLine("baibua"),t=rgTopGirl(G),k=rgInT(G,"kati")?"kati":(t&&t.id)||null,who=k?G.F[k].name:"a kid from a small camp";return [
 {n:"nar",t:`Before heading back to the hotel, there's a green-and-gold Naka Energy Drink booth outside the Nan ring. A crewman with a camera heads straight for ${who}`},
 {n:"npc",who:"Naka crew",t:"Hi there! Quick interview about a poor little camp fighting up from nothing? Could you cry a little? Clips like that get great views."},
 ...(k?[{n:k,f:"surprised",l:"casual",t:k==="kati"?"Huh… I didn't…":"…Huh?"}]:[]),
 {n:"nar",show:[{id:"baibua",l:"casual"}],t:"Before anyone can answer, Baibua steps in between — half a head shorter than the crewman."},
 B("flustered","Sorry, jao… truly sorry. But she didn't agree to this, jao. Could you lower the camera first?"),
 {n:"npc",who:"Naka crew",t:"Baibua, Naka is sponsoring this tournament, you know. Just five minutes—"},
 {n:"nar",t:"Baibua smiles faintly, reaches over, presses the button on the side of the camera, takes out the memory card and places it politely in the crewman's palm."},
 B("happy","Sorry once more, jao… a small camp isn't poor. A small camp just has fewer people."),
 {n:"nar",t:`The crew stands there with their mouths open. Baibua gives them a wai, then leads ${who} back to the camp as if nothing happened.`},
 ...(k==="kati"?[{n:"kati",f:"happy",l:"casual",with:"baibua",t:"Baibua… that was so cool just now!"}]:[]),
 B("flustered","…My legs are still shaking, jao. Don't tell anyone.",{choice:[
  {t:"\"Small, but you didn't step back at all\"",fx:G2=>rgMeet(G2,"baibua",3),then:[B("flustered","…In the ring I don't step back either, jao. I only notice I was scared once I'm down.")]},
  {t:`"Thanks for standing up for ${who}"`,fx:G2=>{rgMeet(G2,"baibua",2);if(k)add(G2,k,"bond",1);},then:[B("happy","Everyone at Sirichai helps each other… tonight I'd like to be one of them, just for one night, jao.")]}]}),
 {n:"coach",t:"She speaks softly, that one, but never in the wrong place."}];}};

/* Tabtim × Fah: two loud mouths, two kinds of funny — they meet over the hottest dipping sauce in Khon Kaen */
RG_PAIR.khonkaen="fah";
RG_TRIPX.khonkaen={bg:"night_isan",steps:G=>{const T=rgLine("tabtim");return rgInT(G,"fah")?[
 {n:"nar",t:"That night in Khon Kaen, Tabtim drags the whole camp to a mookata place by Kaen Nakhon lake and grabs the longest table."},
 T("happy","Who can take the heat? Over here, eh! Tabtim pounded this sauce herself — thirty chillies!"),
 {n:"fah",f:"happy",l:"casual",t:"Thirty? Fah can handle forty! Bring it!"},
 {n:"nar",t:"Ten minutes later both of them have tears streaming down their faces, and neither will put her spoon down first."},
 T("happy","Ha ha, Fah's tough! Anyone who goes chilli for chilli with Tabtim till she cries and still argues — Tabtim counts as a friend, eh!",{with:"fah"}),
 {n:"fah",f:"flustered",l:"casual",with:"tabtim",t:"Fah's not crying! …But fine, we can be friends. You say things straight, Tabtim. Fah likes people who say things straight."},
 T("happy","And I like stubborn mouths with soft hearts, eh! Ha ha",{choice:[
  {t:"Hand them both an iced pink milk",fx:G2=>{rgMeet(G2,"tabtim",2);add(G2,"fah","bond",1);},then:[{n:"nar",t:"They grab the same glass, then burst out laughing at the same time — the loudest table in the place."}]},
  {t:"\"Call it a draw\"",fx:G2=>{rgMeet(G2,"tabtim",1);add(G2,"fah","bond",1);},then:[{n:"fah",f:"pout",l:"casual",t:"How is that a draw! Next time, fifty chillies!"},T("happy","You're on, eh!")]}]}),
 {fx:G2=>{G2.flags.ttFah=1;}},{n:"nar",t:"Fah and Tabtim swap numbers before they leave."}]
 :[{n:"nar",t:"That night Tabtim takes the whole camp to a mookata place by Kaen Nakhon lake and pounds a dipping sauce so hot nobody dares touch it."},T("pout","Nobody can out-eat Tabtim on spice… lonely, eh."),{fx:G2=>rgMeet(G2,"tabtim",1)}];}};
/* Tabtim's brother Nil sides with the drunk who says women only fight for show — Fah tells him off, Ploy says one line, Tabtim keeps the answer for the ring */
{const X=RG_SIDE.isan,_a=X.arrive;X.arrive=G=>{const S=_a(G),i=S.findIndex(x=>x&&x.n==="tabtim"&&/ยืนหัวเราะตามมัน/.test(x.t||""));if(i<0)return S;
  const fah=rgInT(G,"fah"),ploy=rgInT(G,"ploy"),ex=[];
  if(fah)ex.push({n:"fah",f:"angry",l:"casual",t:"Hey! What kind of brother laughs along with someone putting his own sister down! Fah hates guys like that the most!"},
   {n:"npc",who:"Brother Nil",img:"nil_smirk",t:"Where'd this kid come from, barking?"},{n:"fah",f:"angry",l:"casual",t:"A kid who's ready to get in the ring right now! Want to try?"});
  if(ploy)ex.push({n:"ploy",f:"pout",l:"casual",t:G.flags.ployKorat?"In Buriram someone asked if my Korat punch was still real. The one holding the pads for me that night was your sister… she knows better than anyone what the real thing looks like.":"A surname doesn't step into the ring. The fighter does."});
  if(ex.length)ex.push({n:"tabtim",f:"flustered",l:"casual",t:"…Thanks, both of you. But Nil's my business. Tabtim will answer him in the ring one day."});
  S.splice(i+1,0,...ex);return S;};}

/* Chaba: hard to read, clingy underneath */
RG_DATEP.chaba.push(
 G=>[{n:"nar",bg:"night_south",t:"A seaside night market, packed shoulder to shoulder. Chaba walks ahead in silence, then reaches back and takes hold of the manager's shirt hem without turning around."},
  {n:"chaba",f:"flustered",l:"casual",t:"…Crowded. Might get lost."},{n:"nar",t:"By the end of the market the crowd has thinned to almost nobody. Chaba still hasn't let go."},{n:"chaba",f:"happy",l:"casual",t:"…Still crowded."}],
 G=>[{n:"nar",bg:"night_south",t:"Eleven at night, a one-word message from Chaba: \"Free?\" A minute later: \"Nothing.\" Another minute: \"…Come down.\""},
  {n:"nar",t:"Chaba is waiting outside the hotel with two packets of khao yam."},{n:"chaba",f:"flustered",l:"casual",t:"…Eating alone doesn't taste good."}]);
RG_CHAT.chaba.push({id:"cb_cling",x:[
 ["…You free?",[["Sure, what's up?",2,"…Nothing. Just wanted to know if you were."],["A bit busy",1,"…Mm. That's all, then."],["Why?",1,"Not telling."]]],
 ["Finished fixing my brother's watch today. No one to show it to.",[["Show it off, then",2,"(Sends ten photos, all from the same angle)"],["That's impressive",2,"…I know. I just wanted to hear someone say it."],["Good",0,"…Hm."]]],
 ["Going to sleep… not that I want to keep talking.",[["Then five more minutes",2,"…Ten minutes, then."],["What a lovely dream",1,"…Sweet dreams."],["OK",0,"…"]]]]});
/* v1.91.275 (story pass): chats that assume something has happened wait for it — Chaba writes about Mali only after the pier,
   Alicia about Rin only after the Suphan night, and Alicia's chats at all only once she knows the clip was cut */
{const g=(c,id,f)=>{const t=(RG_CHAT[c]||[]).find(x=>x.id===id);if(t){const w=t.when;t.when=G=>(!w||w(G))&&f(G);}};
 g("chaba","cb_mali",G=>!!(G.flags&&G.flags.chabaMali));g("alicia","al_rin",G=>!!(G.flags&&G.flags.rinAlicia));
 for(const t of RG_CHAT.alicia)g("alicia",t.id,G=>alSt(G)>=3);}

/* v1.91.277 (story pass 2): Chaba's after-cup letter mentions the eleven letters only once she and Mali have made up ·
   the Suphan contract night speaks of Mr. Krit in the past once he is fired */
{const P=RG_POST.south,P0="Manager,\n\nTold Naka to take down the ad that used my brother's story.\n\nThey took it down.\n\nMy brother says thank you to Sirichai Camp. He says the day he watched from his wheelchair by the ring was the best day since the boat.\n\nThe cup is yours now. Look after it.\n\n— Chaba";RG_POST.south=G=>(G.flags&&G.flags.chabaMali)?P:P0;}
{const _s=RG_TRIPX.suphan.steps,M=[["This is the draft Naka League contract. My personal manager says it's great and wants me to sign this week. You're good at reading contracts, right? Please take a look.","This is the draft Naka League contract. Naka's marketing team brought it to my room themselves, said it's great, sign within the week. You're good at reading contracts, right? Please look it over."],["…Thirty percent, ten years, forever. My manager called it \"industry standard\".","…Thirty percent, ten years, forever. Mr. Krit used to call it \"industry standard\"."],["The Naka League contract. My personal manager says to sign it this week. …Could you read clause 14.3 to me? My hands shake when I read it.","It's the Naka League contract. Naka's marketing team says to sign within the week… could you read clause 14.3 to me? My hands shake when I read it."]];
 RG_TRIPX.suphan.steps=G=>{const S=_s(G);if(!rgKritOut(G))return S;return S.map(x=>{if(!x||typeof x.t!=="string")return x;for(const [a,b] of M)if(x.t===a)return {...x,t:b};return x;});};}
/* v1.91.278 (Man): every champion joins with her knot untied — if the player missed Tabtim's or Chaba's key scene on the road,
   a short version plays the night she moves in (never locks the join, never repeats for players who saw the full scene) */
function rgJoinMend(G,cid){const F=G.flags||(G.flags={}),S=[];
  if(cid==="tabtim"){
    if(F.ttJab&&!F.ployKorat&&!F.ttMend&&rgIn(G,"ploy"))S.push(
      {n:"nar",t:"Her first night, Tabtim stands outside Ploy's door a long time, raising her hand to knock and lowering it three times."},
      {n:"tabtim",f:"flustered",l:"casual",with:"ploy",t:"Ploy… that question in the car, whether your Korat punch is still the real thing. I take it back. I asked the wrong person."},
      {n:"ploy",f:"pout",l:"casual",with:"tabtim",t:"…You can't take it back. You already asked."},
      {n:"ploy",f:"happy",l:"casual",with:"tabtim",t:"Six tomorrow morning. Hold the pads for me and you'll have your answer."},
      {n:"nar",t:"Next morning the whole camp wakes to one thunderous punch, then Tabtim shouting, \"The real thing! The real real thing!\""},
      {fx:G2=>{G2.flags.ttMend=1;add(G2,"ploy","bond",1);}});
    if(!F.ttFah&&rgIn(G,"fah"))S.push(
      {n:"nar",t:"At her first dinner, Tabtim sets a mortar of som tam in the middle of the table. \"Thirty chillies. Who's brave enough?\""},
      {n:"fah",f:"happy",l:"casual",t:"Thirty? Fah can handle forty! Bring it!"},
      {n:"nar",t:"Ten minutes later both of them are streaming tears, and neither will put her spoon down first."},
      {n:"tabtim",f:"happy",l:"casual",with:"fah",t:"Ha ha, stubborn mouth, fighting heart. That makes you my friend!"},
      {n:"fah",f:"flustered",l:"casual",with:"tabtim",t:"I'm not crying! …But fine, we can be friends. You say things straight."},
      {fx:G2=>{G2.flags.ttFah=1;add(G2,"fah","bond",1);}});}
  if(cid==="chaba"&&!F.chabaMali&&rgIn(G,"mali")){
    if(!F.cbQuit)S.push({n:"mali",f:"surprised",l:"casual",with:"chaba",t:"Wait… Chaba? Chaba from next door in Chaiya!?"},{n:"chaba",f:"flustered",l:"casual",with:"mali",t:"…You remember."});
    S.push({n:"nar",t:"Carrying Chaba's pack up to her room, Mali spots a bundle of envelopes held by a rubber band in the side pocket. Every one is addressed to Mali."},
      {n:"chaba",f:"flustered",l:"casual",with:"mali",t:"…Eleven. Wrote them since moving to Phuket. Never sent one."});
    if(F.cbQuit)S.push({n:"chaba",f:"sad",l:"casual",with:"mali",t:"Telling you to quit… it's because I see my brother in his wheelchair every day. Not because you're not good."});
    S.push({n:"mali",f:"sad",l:"casual",with:"chaba",t:"When you disappeared, I waited in front of the house every evening."},
      {n:"chaba",f:"sad",l:"casual",with:"mali",t:"…I know. Sorry."},
      {n:"nar",t:"Mali hugs the bundle of letters tight, then hugs Chaba on top of it. Chaba stands still for a moment, then pats Mali's head twice."},
      {n:"chaba",f:"happy",l:"casual",with:"mali",t:"…Still a crybaby."},
      {fx:G2=>{G2.flags.chabaMali=1;add(G2,"mali","bond",2);}});}
  return S;}
{const _j=REGION.joinSteps;REGION.joinSteps=function(G,cid){const S=_j.call(this,G,cid),M=rgJoinMend(G,cid);if(!M.length)return S;
  const i=S.findIndex(x=>x&&x.t==="This week, Sirichai Camp has a new member"),J=RG_JOIN[cid],k=i<0?S.length:i+1+((J&&J.arrive)||[]).length;S.splice(k,0,...M);return S;};}
/* her letter no longer assumes she and Mali are already talking */
{const J=RG_JOIN.chaba,L=J.letter;Object.defineProperty(J,"letter",{configurable:true,get(){const g=typeof G!=="undefined"?G:null;
  if(!g||(g.flags&&g.flags.chabaMali))return L;return L.replace("Mali says the room next to hers is still free",rgIn(g,"mali")?"Heard the room next to Mali's is still free":"Heard the camp still has a room free");}});}
/* v1.91.279 (Man): Khun Krerk comes to the camp himself to hire Rin as the Naka League's head analyst — two weeks after his dinner, once, if Rin is in the camp */
{const _c2=rgCup2;rgCup2=G=>{if(G.region)G.region.c2Abs=gameWeek(G);return _c2(G);};}
function rgRinOfferDue(G){const R=G.region;if(!R||!R.c2||R.rinOff||R.trip||!rgIn(G,"rin")||isAway(G,"rin"))return false;const now=gameWeek(G);if(R.c2Abs==null)R.c2Abs=now;return now>=R.c2Abs+2;}
function rgRinOfferSteps(G){const R=G.region;return [
 {n:"nar",bg:"camp_day",show:[{id:"npc:krerk"}],t:"Thursday afternoon, a long black car pulls up at the camp. Khun Krerk steps out himself, no entourage — and he hasn't come for the manager."},
 {n:"npc",who:"Khun Krerk",t:"Good afternoon. I'd like ten minutes with Rin. The manager is welcome to sit in. I have nothing to hide."},
 {n:"npc",who:"Khun Krerk",t:"I've read this camp's fight plans for every bout of the Four Regions. My people couldn't work out who wrote them — until they saw your name at the end of the file."},
 {n:"npc",who:"Khun Krerk",t:"Naka has labs, doctors, data on three thousand fighters. I want you as head analyst of the Naka League. Write down whatever salary you like."},
 {n:"rin",f:"surprised",l:"casual",t:"…Three thousand."},
 {n:"nar",t:"Rin is quiet longer than usual. The pen in her hand stops spinning.",choice:[
   {t:"Say nothing — let Rin decide",fx:G2=>{add(G2,"rin","bond",2);add(G2,"rin","trust",2);},then:[{n:"nar",t:"Rin glances at you once, then turns back to Khun Krerk."}]},
   {t:"\"Rin stays here.\"",fx:G2=>{add(G2,"rin","bond",1);},then:[{n:"rin",f:"flustered",l:"casual",t:"…Manager, let me answer myself."}]}]},
 {n:"rin",f:"happy",l:"casual",t:"Thank you. Data on three thousand fighters is genuinely fascinating."},
 {n:"rin",f:"happy",l:"casual",t:"But my data doesn't start with numbers. I know who kicks left when she's tired and who smiles when she's scared, because I see them every morning — not because a camera caught it."},
 {n:"rin",f:"sad",l:"casual",t:"And one more thing. I've read clause 14.3. I don't want to be the one who writes clauses like that for anyone."},
 {n:"npc",who:"Khun Krerk",t:"I knew you'd answer like this. My data told me so… but I wanted to hear it myself."},
 {n:"nar",t:"He leaves a green-and-gold business card on the table. \"This offer never expires.\" Then he walks back to the car."},
 {n:"nar",t:"Rin picks up the card, looks at it a long while, then slips it into the last page of her notebook."},
 {n:"rin",f:"flustered",l:"casual",t:"…I'm not keeping it just in case. I'm keeping it as data."},
 {n:"rin",f:"happy",l:"casual",t:"Three thousand, huh… this camp only has a few, and I haven't finished writing a single one of them."},
 {fx:G2=>{G2.region.rinOff=1;add(G2,"rin","bond",3);const f=G2.F.rin;if(f)f.morale=Math.min(100,(f.morale||0)+5);}},
 {n:"nar",t:"Rin morale +5"}];}

/* v1.91.279 (Man): a champion who joins the camp, or grows close to the manager, brings her home camp in as an ally —
   kept in the save now (R.ally[cid] = {abs, why}) for the branch-camp system later */
const RG_ALLY_MEET=20; /* meet 20 ≈ closeness 60 */
function rgAllySync(G){const R=G.region;if(!R)return;R.ally=R.ally||{};const now=gameWeek(G);
  for(const r of RG_ORDER){const cid=RG_CID0[r];if(R.ally[cid])continue;const why=R.joined&&R.joined[cid]?"join":(R.champ&&R.champ[r]&&R.champ[r].state==="won"&&((R.meetPk||{})[cid]||(R.meet||{})[cid]||0)>=RG_ALLY_MEET)?"bond":null; /* v1.91.282 (playtest): only once her cup is decided — she was turning ally on the first trip, while still the rival */
    if(why){R.ally[cid]={abs:now,why};(G.log=G.log||[]).push(`The camp of ${RG[r].champ} is now an ally of Sirichai Camp`);}}}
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
const rgdBond=(G,c,n)=>{add(G,c,"bond",n);return [{n:"nar",t:`Bond with ${G.F[c].name} +${n}`}];};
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
   ["Today Kati said I said 'sorry' seventeen times during sparring.",[["You count them?",1,"Kati counted… and then teased me about it all evening."],["You don't need to apologise to your sparring partner.",2,"I know. But my mouth always speaks before my head thinks."],["That's polite of you.",0,"…So polite that Kati laughed."]]],
   ["At Dad's camp, if I did something wrong, Dad had to apologise to customers for me. So I always rushed to apologise before he had to.",[["You've been carrying things for your dad for a long time.",2,"…Yes. I only realised when you said it."],["Your dad probably didn't want you to think that way.",2,"Dad says so too, but it's stuck now."],["That's good manners.",0,"…Jao."]]],
   ["Tomorrow I'll count how many times I apologise. If it's under ten, you owe me khao soi.",[["Deal",2,"It's a promise! I'll bite my lip all day."],["And if it's more than ten?",1,"…Then I'll treat. Either way we eat khao soi together."],["Count yourself.",0,"Okay…"]]]]},
  {id:"bbd_camp",x:[
   ["Dad called. There are only three kids left training at the camp back home. He wants to close it.",[["Do you want it to close?",2,"…I don't. But I don't live there anymore. I have no right to say."],["Three kids is still a camp.",2,"…Dad said that when I was the only kid in the camp."],["Maybe closing is fine.",0,"…Jao."]]],
   ["Those three kids are the grandchildren of the somtam auntie outside the camp. I taught them their first kicks myself.",[["They must miss Teacher Bua.",2,"…Teacher Bua. No one's ever called me that."],["You still remember the kids.",1,"I remember every one. The littlest couldn't kick with his left at all."],["Are there many kids around there?",1,"Lots. But they all play video games."]]],
   ["If I go back to teach once a month, will you think I'm abandoning this camp?",[["Not at all. You can have two homes.",2,"…Two homes. I'll remember that."],["If it doesn't affect training, go.",1,"It won't. I promise."],["I need to think about it.",0,"…Okay. I can wait."]]]]},
  {id:"bbd_tinjok",x:[
   ["I've done three rows of a new tin-jok cloth. Slower than usual.",[["Why slower?",1,"…I won't say."],["Who's it for?",2,"…It's a secret. Don't ask again."],["Embroidering it to sell?",0,"Not for sale."]]],
   ["Grandma says a cloth for someone must only be embroidered while thinking of them, or the pattern won't be beautiful.",[["Then the pattern must be beautiful.",2,"…When you say that, I mess up a stitch."],["Your grandma says lovely things.",1,"Grandma is Tai Lue. She speaks in verse about everything."],["That's a bit superstitious.",0,"…It's not superstition. It's true."]]],
   ["When this one's finished… nothing. Forget it.",[["I can wait until it's done.",2,"…You'll really wait? Then I'll keep embroidering slowly."],["Tell me.",1,"I'm not telling. It's not time yet."],["OK",0,""]]]]},
  {id:"bbd_camera",x:[
   ["A boxing magazine wants a cover shoot of the Northern champion. I really don't want to go.",[["If you don't want to, you can say no.",1,"…But Dad wants to see me on a cover."],["Scared of cameras?",2,"I'm afraid of being stared at. When I was little, someone photographed me crying after losing my first fight, and it got shared around the whole village."],["Go — you'll be famous.",0,"…I don't want to be famous."]]],
   ["That photo is still on the neighbour's Facebook. I've asked him three times to delete it.",[["I'm sorry you went through that.",2,"…It's not your fault. But thank you for apologising for it."],["A crying kid photo is cute.",0,"…It's not cute."],["Want me to talk to that neighbour?",1,"No need. He deleted it… just today, after I told you. What a coincidence."]]],
   ["If I really have to do it, can I be photographed while training, without looking at the camera?",[["Of course. Let's tell them together",2,"…Come with me, okay? I can't say it alone."],["Look at the camera for one shot",1,"Just one photo, okay?"],["Just do what they want.",0,"…Jao."]]]]},
  {id:"bbd_mother",x:[
   ["Mum called on her lunch break. The fake waterfall was louder than her voice.",[["Your mum works hard.",2,"Twenty years. Eight customers a day. Her hands are harder than my fists."],["Do you miss your mum?",2,"…I miss her. She's so busy we hardly get to talk for long."],["Which spa?",1,"The spa by the lotus pond at home. I can take you. Mum will do acupressure for free."]]],
   ["I only just found out Mum opened the spa because Dad's camp was in debt, back when I was little.",[["Your mum probably didn't want you to feel guilty.",2,"…Yes. Mum said exactly that."],["Now you can help your mum.",2,"I send half my purse every month. Mum sends half of it back every month."],["Is the debt paid off?",1,"Long gone. These days every room at the spa is booked."]]],
   ["Mum asked if your shoulders are stiff. She'll massage them.",[["I'd love a massage.",2,"…Mum says she'll prepare the best room. I'll come too."],["Your mum knows about me?",1,"I talk about you every time I call… I won't say what."],["No problem",0,"Mum will be hurt."]]]]},
  {id:"bbd_kati",x:[
   ["Kati and I are both Tha Sao, but Kati kicks faster and my elbows are tighter.",[["You complement each other perfectly.",2,"…Yes. Kati's grandpa and my dad used to say that too."],["Who's better?",0,"…No comment. Kati's reading the chat over my shoulder."],["Do you spar together often?",1,"Every morning. Kati gets up before me every day."]]],
   ["Kati asked me to braid her hair every morning. I never had a little sister — I'm an only child.",[["You're a good big sister.",2,"…I'll try. Tomorrow I'll braid it even nicer."],["Do you like it?",1,"I do. It's like having another home."],["Kati's everyone's little sister.",1,"…Yes, but I'll think of it as special."]]],
   ["If Kati and I fight each other in a big event, don't feel torn, okay? We've already agreed.",[["What did you agree?",1,"Fight all out, and no crying if you lose… I'll probably cry first."],["I'll watch every round.",2,"…Watch both of us, okay?"],["I hope you don't meet.",0,"…Jao."]]]]},
  {id:"bbd_mist",x:[
   ["Five a.m. The mist is so thick I can't see the ring. I've run three laps around the camp.",[["Don't run into a post.",1,"I already ran into one. A mango tree."],["Send me a photo of the mist",2,"…Sent. I'm in the photo too, but the mist hides my face."],["Is it cold?",1,"Cold, but I like it."]]],
   ["At home, the mist rises off the rice fields every morning. Dad says the mist is the mountain's blanket.",[["Your dad's a poet.",2,"…Dad doesn't know he is. I'll tell him."],["Homesick?",1,"Just a little. There's mist here too."],["Mist comes from humidity.",0,"…You're not romantic at all."]]],
   ["If the mist comes down again tomorrow, will you run with me?",[["Sure. See you at five",2,"…I'll wait by the mango tree. The one I ran into."],["Five's too early. Half past five.",1,"At half past five the mist will still be there."],["I'd rather sleep.",0,"…Jao."]]]]},
  {id:"bbd_kammuang",x:[
   ["Do you know what 'muan jai' means?",[["It means fun, right?",2,"Yes! You're good!"],["Does it mean dizzy?",0,"Haha, no. It means joyful."],["Teach me.",1,"Muan jai means a happy heart, a joyful heart."]]],
   ["Another word today: 'khit toeng ha' means I miss you.",[["Khit toeng ha too.",2,"…When you speak Kham Mueang my face gets hot."],["It sounds sweeter than Central Thai.",1,"The language of my home is gentle."],["It's hard to remember.",0,"Remember slowly."]]],
   ["If you speak Kham Mueang to Dad, he'll love you for sure.",[["Then I'll practise every day.",2,"…I'll teach you every day. One word a day."],["Your dad will laugh more than anything.",1,"He'll laugh at your accent first, then like you."],["Is your dad scary?",1,"Dad's kind. He just has a stern face."]]]]},
  {id:"bbd_khaosoi",x:[
   ["The owner of my secret khao soi shop behind the market is closing down.",[["Let's eat there together before it closes",2,"…Let's go. I've booked the window table."],["Why is she stopping?",1,"Auntie's eighty. Her grandchildren are taking her to live in Bangkok."],["There are lots of other shops.",0,"…It's not the same."]]],
   ["I asked Auntie for her curry paste recipe. She gave it to me, but said I have to pound it by hand — no machines.",[["You can pound it yourself, surely.",2,"Boxer's arms. Three hours of pounding and I won't be tired."],["Want help pounding?",2,"…Please help. Two of us is faster."],["Ready-made is easier.",0,"…No. Auntie would know."]]],
   ["If I can make Auntie's khao soi, the secret shop will live on — in our camp kitchen.",[["A secret shop with the whole camp as customers.",2,"…Yes. Secret only within our camp."],["It has to be as good as Auntie's.",1,"I'll practise until it is."],["Make it often.",1,"Every other Sunday."]]]]},
  {id:"bbd_elbow2",x:[
   ["Today I countered with an elbow without apologising for the first time. My sparring partner was more surprised than I was.",[["I'm so proud of you.",2,"…Yes. I'm a little proud too."],["Did the elbow land clean?",1,"Full. But I secretly apologised in my head."],["Careful not to get hurt.",0,"It didn't hurt. We wore headguards."]]],
   ["Kru Daeng says my elbows got faster because I don't hesitate anymore.",[["Hesitation is a half second lost.",2,"…The half second I spent apologising."],["Kru Daeng rarely praises.",1,"I've written it down."],["You really have improved.",1,"Thank you."]]],
   ["Dad came up with the blooming-lotus elbow when he saw a lotus open… a lotus never apologises when it blooms.",[["That's a beautiful line.",2,"…I thought of it myself, while kicking the bag."],["A blooming lotus has to bloom.",1,""],["What does 'bua ban' mean?",0,"It means the lotus blooms."]]]]},
  {id:"bbd_rain",x:[
   ["It's been raining all day. I'm embroidering by the window. The rain sounds like Grandma's loom.",[["Send me the sound of the rain.",2,"…I recorded it and sent it. Three minutes. Don't skip."],["How far have you got?",1,"Row five… slow as always."],["If it rains, train indoors.",0,"Today's a rest day."]]],
   ["When I was little and it rained, Dad's camp roof leaked. Dad and I caught the water in twelve basins.",[["Is the roof fixed now?",1,"Fixed. With my purse from my first fight."],["That sounds cosy.",2,"…It was. Dad told a story every time a drop fell."],["That sounds hard.",0,"It wasn't hard. It was fun."]]],
   ["If Sirichai's roof ever leaks, I have twelve basins.",[["Then I'll trust the roof to you.",2,"…You can. I'll catch every drop."],["Let's hope it doesn't leak.",1,"I hope so too."],["Why bring them?",0,"…Just in case."]]]]},
  {id:"bbd_letter",x:[
   ["I still keep my first promise letter. The paper gets thinner every day.",[["Why is it getting thinner?",1,"…Because I keep erasing one line. Erased it many times."],["You read it every day?",2,"Not every day… on days I miss home."],["Throw it away.",0,"I won't throw it out."]]],
   ["The line I erased — I wrote it at two a.m. and erased it at three.",[["What did it say?",1,"…I'm not telling yet."],["Two a.m. is the hour of truth.",2,"…Yes. But three a.m. is the hour of fear."],["Go to sleep early.",0,"…Jao."]]],
   ["Someday I'll tell you what that line said. I promise.",[["I can wait",2,"…You won't have to wait long."],["Tell me now.",0,"I can't."],["I really want to know.",1,"…Be patient, okay?"]]]]},
  {id:"bbd_alms",x:[
   ["I gave alms outside the camp this morning. The monk from my home village is ordained at a temple nearby.",[["What a coincidence.",1,"The monk remembered me. He asked if I'm still good at apologising."],["Let's give alms together tomorrow",2,"…I'll steam extra sticky rice."],["You're up early.",0,"I wake at five every day."]]],
   ["The monk said people who apologise a lot are afraid they're taking up someone else's space.",[["You always have a place.",2,"…I'll remember."],["The monk's very direct.",1,"The monk boxed before he was ordained."],["That's deep.",1,"I thought about it all day."]]],
   ["I wished that no one in this camp gets badly hurt… and one more, which I won't tell.",[["The second one must come true.",2,"…If it comes true, I'll tell you."],["Tell me.",0,"I won't tell."],["Wish for yourself sometimes.",2,"…The second one is for me."]]]]},
  {id:"bbd_gloves",x:[
   ["My first gloves were second-hand from the flea market — Dad bought them. The leather's all peeled and I still keep them.",[["Those gloves must have lots of stories.",2,"Twelve fights. Lost three, won nine."],["Buy a new pair to show your dad?",1,"Dad says the old pair is better."],["You can throw them out now.",0,"…I won't throw them out."]]],
   ["Do you keep old things?",[["I keep everything that means something.",2,"…Could I be something meaningful you keep? Just kidding."],["Not really.",1,"Then I'll keep things for you."],["I keep receipts.",0,"Haha."]]],
   ["The camp's new gloves — may I embroider small names on the wrists?",[["Sure, embroider the camp's name too",2,"…I'll embroider both names. Home's name and this camp's."],["Why embroider them?",1,"So they don't get lost… and because I want to."],["No need",0,"…Jao."]]]]},
  /* when she is yours */
  {id:"bbd_l1",need:G=>rgdL(G,c),x:[
   ["I'm still not used to the word 'sweetheart'. Every time I say it my face gets hot.",[["No need to rush it.",2,"…Get used to it slowly, okay?"],["Say it a lot and you'll get used to it.",1,"Sweetheart, sweetheart, sweetheart… I'm not used to it. My face is even hotter."],["Then call it something else.",1,"…I'll keep calling you manager for now."]]],
   ["Kati asked when I started liking you. I couldn't answer.",[["So when?",2,"…When you took Dad's notebook with both hands."],["Tell Kati it's a secret",1,"I said that, and Kati pestered me even more."],["You don't have to answer.",0,""]]],
   ["Tonight I embroidered two rows — the fastest since I started.",[["Why faster?",2,"…Because now I'm not afraid that once it's done I'll have no reason to be near you."],["Don't embroider too late.",1,"Bed at eleven."],["Great job",0,"Thank you."]]]]},
  {id:"bbd_l2",need:G=>rgdL(G,c),x:[
   ["Dad's asking when I'll bring you home for dinner again. He's already fermenting naem.",[["Let's go this Saturday",2,"…I'll tell Dad right now."],["Your dad makes naem himself?",1,"Grandpa's recipe. Very sour."],["When I'm free.",0,"…Okay. Dad can wait."]]],
   ["I like it when you call me Bua. Call me that a lot.",[["Bua",2,"…Jao."],["Blooming lotus",1,"No teasing!"],["Of course.",1,""]]],
   ["I want one day where no one knows where we've gone. Just the two of us.",[["Let's go to Doi Inthanon",2,"…When the mist comes down, okay? I'll make a packed lunch."],["Go to the morning market quietly",1,"I know every stall at the market. Hard to keep it quiet."],["Everyone would find out anyway.",0,"…Jao."]]]]},
  {id:"bbd_l3",need:G=>rgdL(G,c),x:[
   ["Someone at the competition asked if I have a sweetheart. I said yes, and I didn't apologise.",[["Well done, Bua.",2,"…I've grown up."],["Why did he ask?",1,"He wanted my number. I said no."],["Why would you apologise?",0,"…Habit."]]],
   ["If I do something you don't like, tell me straight, okay? I won't be angry.",[["You can tell me straight too.",2,"…I'll try. First: you stay up too late."],["Nothing so far.",1,"Strange. I thought there'd be something."],["OK",0,""]]],
   ["That tin-jok cloth has three rows left.",[["No need to hurry.",2,"…I'm not hurrying anymore. But I'm not going slow to run away either."],["Who's it for when it's done?",1,"You're still asking! …You already know."],["Finish it soon.",0,""]]]]},
  {id:"bbd_l4",need:G=>rgdL(G,c),x:[
   ["I can massage your shoulders the way Mum taught me now. She sent me tutorial clips.",[["One session tonight, please.",2,"…Sit outside your room, okay? I'll come after my shower."],["She teaches you by video?",1,"Mum demonstrates on a teddy bear."],["No need",0,"…Mum will be disappointed."]]],
   ["Mum says stiff shoulders belong to people who carry other people's worries — like me and Dad.",[["Then we take turns massaging.",2,"…Take turns carrying, take turns massaging."],["Your mum is very wise.",1,"Mum reads people from their shoulders."],["Stiff shoulders come from sitting too long.",0,"…Not romantic again."]]],
   ["One day I want to bring Mum to watch me fight at a big stadium. She's never come — she always has to work.",[["Book your mum a front-row seat",2,"…Next to you, okay? So she has someone to talk to."],["Get your mum a day off too.",2,"Mum says she'll close the shop herself that day."],["She could watch the live.",0,"…It's not the same."]]]]},
  {id:"bbd_l5",need:G=>rgdL(G,c),x:[
   ["Kati secretly asked me if we'll get married. I spilled hot water.",[["Was it hot?",1,"Hot… the water and my face."],["What did you answer?",2,"…I said it isn't time yet. But I was smiling when I said it."],["Kati's good at teasing.",1,"Kati teases everyone, but she teases me the hardest."]]],
   ["In the North, if you want to ask for someone's hand, you first have a wrist-tying ceremony with her elders… I'm just mentioning it.",[["Noted.",2,"…Don't write it down! I'm just mentioning it."],["Your grandma will tie it for sure.",1,"Grandma already has cotton thread ready. I don't know who it's for."],["Why are you telling me?",0,"…It's nothing."]]],
   ["Never mind. Let's go train. My face is so red Kru Daeng asked if I have a fever.",[["Go on, red-face.",2,"…You're red too. I can see it."],["Is it a real fever?",1,"No. Just hot."],["Go train.",0,""]]]]},
  {id:"bbd_l6",need:G=>rgdL(G,c),x:[
   ["Today it's been one year since I moved here, and I didn't apologise to anyone all day.",[["Let's celebrate.",2,"…Let's celebrate with Auntie's khao soi recipe. I can make it now."],["You counted?",1,"Kati counted for me. Kati gives up."],["Great job",1,"Thank you… that's the twelfth time today."]]],
   ["I just realised I apologise so much because I thought I didn't deserve to get anything easily.",[["You don't have to give it back",2,"…Okay. I won't."],["And what do you think now?",2,"Now I think: once you have something, take good care of it."],["Who taught you that?",0,"Nobody taught me. I thought it myself."]]],
   ["Khit toeng ha.",[["Khit toeng ha too.",2,"…Your Kham Mueang is getting clearer. I'm proud."],["I'm right in the next room.",1,"You can miss someone in the next room too."],["Go to sleep",0,"…Jao."]]]]},
  /* things that happen */
  {id:"bbd_vs_kati",need:G=>{const L=(G.cal||[]).filter(x=>(x.a==="kati"&&x.b===c)||(x.a===c&&x.b==="kati"));const x=L[L.length-1];return !!x&&gameWeek(G)-(x.absWeek||0)<=2;},rep:12,x:[
   ["Kati and I just fought each other. We both cried in the locker room.",[["Why were you crying?",1,"…Because we were happy the other one had got better. Sounds strange?"],["It's not strange at all.",2,"…You always understand."],["Who won?",0,"It doesn't matter."]]],
   ["Kati said my elbows didn't hesitate at all today. She's prouder of me than of herself.",[["That's a good little sister.",2,"…Little sister."],["Kati's right.",1,"I didn't apologise when I countered with my elbow, either."],["And what did you say?",1,"I said Kati's kicks were so fast I couldn't see them."]]],
   ["Kati's grandpa and my dad would be smiling if they saw this fight.",[["Your dad's watching for sure.",2,"Dad watched the live and called me crying… this whole family cries easily."],["And Grandpa Chai too.",2,"…Jao."],["Probably",0,""]]]]},
  {id:"bbd_moved",need:G=>rgdIn(G,c)&&!!G.region.joined&&G.region.joined[c]!=null&&gameWeek(G)-(+G.region.joined[c]||gameWeek(G))<=6,x:[
   ["My first night at this camp, I fell asleep to people laughing in the next room.",[["Must be Fah and Ploy's room.",1,"…Yes. They played cards until one in the morning."],["Too noisy?",0,"It wasn't loud. It was fun."],["It's never quiet here.",2,"…I like it this way. Home is too quiet."]]],
   ["I got up and washed last night's dishes before anyone else. Auntie Daeng chased me off to training.",[["You don't have to carry everything alone here.",2,"…I have to learn. Learn to let other people help."],["Auntie Daeng guards her kitchen.",1,"Auntie Daeng says washing up is the job of whoever loses at cards."],["So hardworking.",0,""]]],
   ["I sent Dad a photo of my room. He says it's tidier than at home.",[["Because you don't have much stuff yet.",1,"…It'll fill up soon."],["Your dad must be happy.",2,"Dad says he's glad I have another place to come home to."],["Send me a photo too.",1,"Sent."]]]]}],
 hearts:{
  30:G=>[N("Heavy rain at night. Baibua runs out through the downpour to bring in the washing behind the camp and comes back soaked, arms full of everyone's training clothes."),{...N("Not one of them is hers."),bg:"camp_rain"},
   B("flustered","Sorry! I got the floor wet, sorry, sorry!"),
   {n:"nar",t:"What do you say?",choice:[
    C("\"Stop apologising for a second and go dry off\"",3,[B("sad","…I've apologised so much I'm used to it. Since I was little — if I don't apologise first, I'm afraid people will think I shouldn't be here."),B("flustered","You told me to stop… I'll try to stop for one minute.")]),
    C("Grab a towel and drape it over her head",3,[N("Baibua goes completely still. From under the towel comes a small voice."),B("flustered","…Th— thank you. I almost said sorry again.")])]},
   B("happy","Everyone's clothes are dry now… only mine is wet. It's fine, I'm used to it."),
   N("That night, Baibua's pink training shirt hangs in the middle of the line, between Kati's shirt and yours.")],
  85:G=>[{...N("Sunday night. Baibua hands you a sheet folded in four — the first promise letter she wrote when she decided to move here. The paper is so thin the light shines through."),bg:"dorm_room"},
   B("sad","The line I erased… today I'll tell you."),
   N("She holds the paper up to the light. The pencil, erased many times, is still just legible: 'I want to stay here, because here there's someone I want to see me when I'm not apologising.'"),
   B("flustered","I erased it because I was afraid writing it would look selfish… wanting a place of my own like this."),
   {n:"nar",t:"What do you say?",choice:[
    C("\"Write it back in. In big letters\"",4,[N("Baibua picks up a ballpoint pen, not a pencil, and writes the same sentence over the erased marks, pressing so hard the paper nearly tears."),B("happy","…A pen can't be erased anymore.")]),
    C("\"I saw it already — the first time you countered with your elbow without apologising\"",4,[B("flustered","…You remember that?"),B("happy","Then I don't need to rewrite it. It's already come true.")])]}]},
 ms:[
  {bg:"camp",steps:G=>[N("Monday morning sparring. Baibua lands a full-power counter elbow on Kati's guard, then immediately bows her head."),B("flustered","Sorry! Does it hurt? Sorry, sorry!"),
   K("pout","Baibua! That's the eighteenth time! Are you going to apologise to your opponent in a real fight too?"),
   B("sad","…Sorr— no. I didn't mean it. My mouth says it by itself."),
   N("Kru Daeng turns to you, as if waiting to see what the manager will say."),
   {n:"nar",t:"What do you do?",choice:[
    C("\"Change the word. Every time you want to say sorry, say thank you instead\"",4,[B("flustered","Thank you… for getting hit by my elbow?"),K("happy","Thank you for sparring with me, Baibua! I love it!"),N("Next round Baibua mutters 'thank you' after every counter elbow. The whole camp laughs, but her elbows get so fast Kati has to back off.")]),
    C("\"You can apologise — after the bell, not during the round\"",3,[B("pout","…After the bell. I'll save my apologies for the end."),N("At the end of the round Baibua walks over to Kati, opens her mouth to apologise, stops, and laughs instead."),K("happy","See! You don't have to apologise!")])]},
   B("happy",rgdYL(G,c,"Today I only apologised five times… so you owe me khao soi, as promised.","Today I only apologised five times… Kati counted."))]},
  {bg:"camp_buatasao",steps:G=>[N("Baibua takes you back to her father's little camp at home. The wooden sign 'Bua Tha Sao Camp' is peeling; one side of the ring ropes sags."),
   N("Three kids wait on the edge of the ring. The littlest hugs an adult-sized glove to his chest."),
   {n:"npc",who:"Baibua's father",t:"These three come every Saturday. I can't teach anymore — my knee won't let me… it's time to close this camp, dear."},
   B("sad","…Dad, I grew up in this camp. I threw my first kick right in that corner."),
   N("The littlest kid gets up wearing one glove, kicks left at the air and lands on his bottom."),
   {n:"nar",t:"What do you say?",choice:[
    C("\"Could Baibua come back to teach once a month? Sirichai will send equipment\"",4,[{n:"npc",who:"Baibua's father",t:"…My daughter got a new camp without leaving the old one. First time I've heard anyone say that."},B("flustered","Every first Saturday of the month. I promise.")]),
    C("Hand Baibua the gloves and step back so she can teach",4,[N("Baibua kneels beside the littlest kid and adjusts his legs into stance bit by bit. Not one apology — only 'well done'."),{n:"npc",who:"Baibua's father",t:"…She teaches just like her mother. That calm."}])]},
   B("happy","The Bua Tha Sao sign stays… and I'll repaint it too.")]},
  {bg:"dorm_room",steps:G=>[N("Months pass. The tin-jok Baibua is embroidering is still only half done, folded in a basket by her bed."),
   K("pout","(whispering) Baibua embroiders that cloth slowly on purpose. I've seen her unpick the thread at night!"),
   N("That night you knock on Baibua's door. She really is unpicking the row she just finished."),
   B("sad","…Kati told on me, didn't she."),
   B("sad","Grandma says a cloth embroidered for someone must be given once it's finished. And I'm afraid that once I give it, I won't have a reason to stay near that person anymore."),
   {n:"nar",t:"What do you say?",choice:[
    C("\"You don't need a reason to be close to someone\"",4,[B("flustered","…No reason needed."),N("Baibua sets the needle down, then rethreads the row she unpicked, stitch by stitch. Slowly — but not slow out of fear.")]),
    C("Sit down beside her and hold the embroidery hoop",4,[N("You embroider together until midnight. She teaches you one stitch — the most crooked in the whole cloth."),B("happy","I'm not unpicking this stitch. It has to stay in this cloth.")])]},
   B("happy",rgdYL(G,c,"It'll be finished… and I'll embroider the next one for the same person.","It'll be finished… and I'll give it to the one who should have it."))]},
  {bg:"tvstudio",steps:G=>[N("A boxing magazine cover shoot. Blinding flashes. The photographer tells her 'look at the camera, smile a little' for the tenth time."),
   B("sad","…I can't look at it. Every time I see a lens, I see the picture of me crying when I was ten."),
   N("Baibua stands frozen in the middle of the white backdrop, gripping her gloves so hard her knuckles go pale."),
   {n:"nar",t:"What do you do?",choice:[
    C("Ask the photographer to put on music and let her hit pads with you instead",4,[N("You hold the pads. Baibua strikes to the beat and forgets the camera within three minutes. The shutter never stops."),N("The cover shot catches her mid-elbow, eyes on the pad, a small smile on her lips."),B("flustered","…That's me? I didn't know I smile when I fight.")]),
    C("\"Look at me instead of the camera. I'm right behind the photographer\"",4,[N("Baibua looks past the photographer's shoulder, meets your eyes, and her shoulders slowly drop."),N("The cover shot is her looking straight out — not smiling widely, but no longer looking away."),B("flustered","…Everyone who buys the magazine will see me looking at you.")])]},
   B("happy","Dad bought ten copies and gave them out to the whole village… including that neighbour.")]},
  {bg:"market_morning",steps:G=>[N("The spa by the lotus pond at Baibua's home. Lemongrass and massage oil. Baibua's mother has just finished her eighth client of the day."),
   {n:"npc",who:"Baibua's mother",t:"You're here, dear… so this is the manager. Shoulders as stiff as you said."},
   N("While massaging your shoulder, her mother tells a story Baibua has never heard."),
   {n:"npc",who:"Baibua's mother",t:"When your father's camp was in debt, Mum sold the gold necklace Grandma gave her at her wedding and opened a little spa here by the lotus pond. I never told you because I was afraid you'd spend your whole life apologising to me."},
   B("sad","…Mum, I—"),
   {n:"npc",who:"Baibua's mother",t:"Don't apologise. I chose this. I wanted you to fight in the place your father built."},
   {n:"nar",t:"Baibua turns to you, eyes brimming.",choice:[
    C("\"Tell your mum what you want to say instead of sorry\"",4,[B("flustered","…Thank you, Mum. Thank you for choosing me."),N("Baibua's mother stops kneading your shoulder and hugs her daughter, massage oil and all.")]),
    C("\"Next fight, Mum gets a front-row seat\"",4,[{n:"npc",who:"Baibua's mother",t:"…Mum will close the spa three days ahead."},B("happy","That necklace — I'll buy it back for Mum with my purse from that fight.")])]},
   B("happy","Is your shoulder less stiff now…? Mum says it's only a little less stiff than mine.")]},
  {bg:"tasao_shrine",steps:G=>[N("The Tha Sao boxing masters' shrine in Uttaradit. Kati and Baibua pay respects together while you wait on the steps."),
   N("The shrine keeper shows you an old black-and-white photo: two young men with arms around each other in front of a wooden ring."),
   K("surprised","That's Grandpa! Grandpa Chai when he was young! And the man next to him is…"),B("surprised","…That's my dad. Dad at twenty."),
   {n:"npc",who:"Shrine keeper",t:"These two trained under the same teacher, sparred every morning, then set up camps in different provinces. They promised their children would fight each other one day."},
   K("happy","Then Baibua and I have kept Grandpa's promise!"),
   {n:"nar",t:"They both turn to look at you.",choice:[
    C("\"Take a photo in the same pose as Grandpa and Dad?\"",4,[N("Kati and Baibua put their arms around each other in front of the shrine, in the same pose as the old photo. Kati grins; Baibua smiles shyly but doesn't hide from the lens."),B("happy","I'll send this photo to Dad… I'm not hiding from the camera anymore.")]),
    C("\"Two Tha Sao lines in one camp\"",4,[K("happy","Baibua and I are officially line sisters now!"),B("flustered","…Yes. Officially line sisters.")])]},
   B("happy","Dad and Grandpa Chai never saw each other again after they split… but today their grandchildren are in the same camp.")]},
  {bg:"night_north",steps:G=>[N("A big fight at the Chiang Mai stadium. Baibua wears pink shorts embroidered at the hem with two small names: 'Bua Tha Sao' and 'Sirichai'."),
   N("In the front row sit her father, her mother and her Tai Lue grandmother. Her mother wears a new gold necklace."),
   N("Round three: Baibua lands her blooming-lotus elbow straight through her opponent's guard. No hesitation, no apology. The opponent drops; the referee counts."),
   B("happy","(raising her hand in victory, then turning to her corner) …Thank you!"),
   N("After the fight, in the locker room, Baibua hands you the tin-jok cloth, every row finished — a lotus rising above the water, one crooked stitch in the middle."),
   B("flustered",rgdYL(G,c,"It's finished. I'm giving it to the one I want to be near, without needing a reason.","It's finished. I'm giving it to the one who made me stop apologising for being here.")),
   {n:"nar",t:"What do you say?",choice:[
    C("\"Thank you, Bua\"",5,[B("happy","…You said my words. Thank you instead of sorry.")]),
    C("Tie it around your wrist, beside the small one she wove before",5,[B("flustered","…That's two now. I'll embroider the next one faster.")])]},
   B("happy","I don't apologise anymore. I say thank you instead… thank you for letting me have a place of my own."),N("(All seven chapters of Baibua's story are complete)")]}],
 fest:[
  ["sports","sportsday",G=>[N("District sports day. Sirichai Camp is the pink cheer squad, and Kati drags Baibua to the very front to hold the sign."),
   B("flustered","I've never cheered loudly for anyone… at Dad's camp it was only me and Dad. There was no one to cheer for."),
   {n:"nar",t:"Pink's relay team is about to lose.",choice:[
    C("Cheer beside her as loud as you can",4,[N("Baibua watches you shout yourself hoarse, then shouts along in Kham Mueang — 'Su su nae!' — so loud the whole field turns."),B("happy","…I shouted! So much fun!")]),
    C("Let her run the last leg instead",4,[N("Baibua runs the last leg, passes green on the final bend — then turns and bows an apology to the runner she passed."),K("happy","Baibua! You won, you don't need to apologise!"),B("flustered","…Habit.")])]}]],
  ["salak","temple",G=>[N("The Salak festival at the temple near camp. Baibua weaves a small bamboo basket and fills it with rice, sweets and one small piece of tin-jok cloth."),
   B("happy","In the North we offer salak baskets to those who've passed… this one's for my grandfather. I never met him."),
   B("sad","But this year I want to add another name too — Grandpa Chai, Kati's grandfather, the one who made this camp."),
   {n:"nar",t:"What do you do?",choice:[
    C("Help write Grandpa Chai's name in your own hand",4,[N("The monk draws Baibua's lot and reads the two names on the basket slowly aloud. Kati stands behind, eyes brimming."),B("happy","…Two grandfathers fed by the same granddaughter now.")]),
    C("Invite Kati to make the offering together",4,[K("sad","…Baibua, I didn't know you could do that in the North."),B("happy","Of course. Your grandfather is like my grandfather too.")])]}]],
  ["newyear","newyear",G=>[N("New Year's Eve. Baibua carries two thick blankets up to the camp roof to watch the fireworks."),
   B("happy","Every year Dad and I watch the fireworks from the roof of our camp. This year I called to tell him I'd watch here."),
   B("flustered","Dad said, 'Good. Next year bring them home to watch too.' …He means you."),
   {n:"nar",t:"Three… two… one…",choice:[
    C("Share one blanket",4,[N("Baibua inches closer little by little until your shoulders touch as the first firework bursts."),B("happy","…The first New Year I haven't been cold at all.")]),
    C("\"Next year let's watch them at your home\"",4,[B("flustered","…Dad will be fermenting naem all year for that."),B("happy","It's a promise, okay? Next New Year, on the roof of Bua Tha Sao Camp.")])]}]],
  ["songkran","songkran",G=>[N("Northern New Year. Baibua takes you home to pay respects to her parents. A bowl of som poi water waits on the wooden table."),
   {n:"npc",who:"Baibua's father",t:"You're doing the dam hua for me too…? I'm not your father, you know."},B("flustered","Dad!"),
   {n:"npc",who:"Baibua's mother",t:"(laughing) Let him do the dam hua. He'll have to do it next year anyway."},
   {n:"nar",t:"Baibua's father holds out his hands, waiting.",choice:[
    C("Pour the som poi water over his hands and say a blessing in Kham Mueang",4,[N("You get two Northern words wrong. Her father laughs so hard he spills the som poi water, then ties a cotton thread around your wrist."),{n:"npc",who:"Baibua's father",t:"…Keep practising. My daughter's a good teacher."}]),
    C("Pour the water and thank him for building the camp Bua grew up in",4,[{n:"npc",who:"Baibua's father",t:"…My camp is small, but my daughter's bigger than the camp."},N("Her father ties a cotton thread around your wrist, the same knot he ties for his daughter every year.")])]},
   B("happy","Don't cut that thread, okay? Let it break on its own — that's how the blessing works.")]]],
 anniv:[
  [13,"camp",G=>[N("Exactly three months. Baibua hands you a small cloth pouch; inside is a handkerchief embroidered with a single lotus bud."),
   B("flustered","A bud… at three months it's still a bud. I'll embroider one for you every three months, and the flower will slowly open."),
   B("happy","I embroidered this one really fast. Two nights. Because I'm not afraid of it being finished anymore.")]],
  [26,"kitchen",G=>[N("Half a year. Baibua cooks the secret shop's khao soi recipe for the whole camp, pounding the curry paste herself for three hours."),
   B("happy","The auntie who owns the recipe video-called to taste through the screen. She says it's ninety percent the same."),
   {n:"nar",t:"How does the khao soi taste?",choice:[
    C("\"The other ten percent is Bua's own taste\"",4,[B("flustered","…You get better with words every day. I have to be careful now.")]),
    C("Finish the bowl and ask for another",3,[B("happy","You can have more! I made a big pot — enough for the whole camp and two bowls for you.")])]}]],
  [52,"river",G=>[N("One year. Baibua takes you to the Ping river landing behind the camp — the same spot where she once borrowed the neighbour's raft to pole."),
   N("She hands you a fourth handkerchief, embroidered with a lotus in full bloom."),
   B("happy","Three months, six months, nine months, a year… it's bloomed."),
   B("flustered","Next year I'll start a new flower. After the lotus blooms there's a seed pod, and the pod has seeds… I mean the fabric pattern, okay!"),
   {n:"nar",t:"What do you say?",choice:[C("\"Just a fabric pattern is fine. Keep every one\"",4,[B("happy","…Every one, okay? That's a promise.")]),C("\"Next year let's release lanterns at your home\"",4,[B("flustered","…Yi Peng next year at home. Dad will get two lanterns ready.")])]}]]],
 cards:{
  rgd_bb_n:{r:"N",t:"Thank You Instead of Sorry",hint:"Read Baibua's first chapter",bg:"camp",need:G=>!!G.seen.rgd_baibua_ms_0,steps:[N("A small paper note taped to Baibua's heavy bag, in Kati's handwriting: 'Sorry = 0 times / Thank you = unlimited'"),B("flustered","Kati wrote it… I don't dare take it down."),B("happy","Today I said thank you twenty-three times and sorry once… and that one time I really did step on Auntie Daeng's foot.")]},
  rgd_bb_r1:{r:"R",t:"Bua Tha Sao Camp",hint:"Return to Baibua's father's little camp",bg:"camp_buatasao",need:G=>!!G.seen.rgd_baibua_ms_1,steps:[N("The wooden sign 'Bua Tha Sao Camp', freshly painted pink. Ropes taut on all four sides. Seven kids lined up for the first Saturday of the month."),B("happy","From three kids to seven… and the littlest one can kick with her left now.")]},
  rgd_bb_r2:{r:"R",t:"The Cover That Doesn't Look Away",hint:"Baibua shoots a magazine cover",bg:"tvstudio",need:G=>!!G.seen.rgd_baibua_ms_3,steps:[N("Boxing magazines lined up at the market stall. On the cover, Baibua in pink — not smiling widely, but not looking away from anyone."),B("flustered","…Whenever I pass this stall I look at the ground. But the girl on the cover doesn't anymore.")]},
  rgd_bb_sr:{r:"SR",t:"Two Tha Sao Lines",hint:"Baibua and Kati at the Tha Sao shrine",bg:"tasao_shrine",need:G=>!!G.seen.rgd_baibua_ms_5,steps:[N("Two photos side by side on the shelf in Baibua's room: an old black-and-white one of two young men with arms around each other, and a new colour one of two girls in the same pose."),K("happy","Fifty years later — the exact same pose!"),B("happy","…This time I didn't hide from the camera.")]},
  rgd_bb_ssr:{r:"SSR",t:"The Lotus Rises",hint:"Baibua's last chapter",bg:"night_north",need:G=>!!G.seen.rgd_baibua_ms_6,steps:[N("A finished tin-jok cloth, a lotus rising from the water, with one crooked stitch in the middle — tied around your wrist beside the first small one."),B("happy","The lotus has risen above the water and bloomed. It doesn't have to apologise to anyone for blooming."),B("flustered","…Thank you for waiting for it to bloom, okay?")]}}});}

/* v1.91.235 (Man): ทับทิม — the loud one who can't stand silence or eating alone. Her arc: why the table matters
   (the year her father stopped eating with her after she chose kicks over his punches), her two big brothers, sitting in silence,
   Ploy and the Korat line, her little brother's law degree, her father's phin, and a mo lam stage at Phimai.
   Isan speech (ข้อย · เด้อ · บ่ · อีหลี · คัก · ม่วน). */
{const c="tabtim",T=rgdS(c),N=rgdN,C=(t,n,then)=>rgdC(c,t,n,then),P=(f,t)=>({n:"ploy",f,l:"casual",t}),D=t=>({n:"npc",who:"Tabtim's father",t});
rgdRegister(c,{
 chats:[
  {id:"ttd_alone",x:[
   ["Have you eaten yet? I don't want to eat alone!",[["Just about to. Come along.",2,"Let's go! I'm already waiting outside your room with a plate, haha."],["I already ate.",0,"…Oh no, too late again."],["Why don't you like eating alone?",1,"…I'll tell you another day. Let's eat first."]]],
   ["At home in Korat, we eat in a circle — ten people at least. If you don't show up, Mum comes to your bedroom.",[["Sounds warm.",2,"So much! So loud the neighbour's dog barks."],["The camp has a long table too.",2,"Yes! That's why I loved this camp from the first meal."],["Sounds chaotic.",0,"Chaotic but fun!"]]],
   ["If I ever eat alone, just message me. That's all I need.",[["I'll message every time.",2,"…That's a promise! I screenshotted it."],["We can eat together over video call.",2,"Oh, great idea! Prop the phone against a glass!"],["You're grown up — you can eat alone.",0,"…I can. But I don't like it."]]]]},
  {id:"ttd_bros",x:[
   ["Phet sent me a fight clip — knockout in round one. Showing off.",[["Your brother's good.",1,"He's good! Heavy hands like Dad. I admit it."],["What did you reply?",2,"I sent back a clip of me knocking someone out with a neck kick, haha. He hasn't even read it."],["You two are always competing.",1,"Since birth!"]]],
   ["Nil still says women's boxing is pretty kicks for photos.",[["He's never taken one of your kicks full on.",2,"Haha! He'll get one soon!"],["Don't take it to heart.",1,"I do care! I care a lot!"],["Your brother's harsh.",1,"Harsh words, but his heart isn't that harsh."]]],
   ["As kids, my brothers used me as a living punching bag, so I learned to dodge before I learned to punch.",[["That's what made you good.",2,"…I never thought of it that way. They taught me without meaning to."],["Poor you.",0,"Don't pity me! I kicked back at twelve."],["Your parents didn't stop them?",1,"Mum chased them both with a fly swatter, haha."]]]]},
  {id:"ttd_quiet",x:[
   ["The camp's so quiet today. Where did everyone go? My heart feels cold.",[["They went to the market. They'll be back soon.",1,"…I've put mo lam on while I wait."],["Let's talk for a bit.",2,"Yay! Let's talk for ages. Don't hang up."],["Quiet is nice.",0,"It's not good!"]]],
   ["Why am I scared of silence… I don't know. Only that it feels like when Dad wouldn't speak to me.",[["Your dad went silent on you?",2,"…A whole year, when I was twelve. I'll tell you when I'm ready."],["Silence doesn't always mean anger.",2,"I know… but part of me doesn't believe it yet."],["Put some music on.",0,"It's on! Already at full volume!"]]],
   ["If you ever go quiet on me, tell me why first. That's all I ask.",[["Promise. I'll tell you every time.",2,"…Thank you. I'll keep that in my heart."],["I'll never go quiet on you.",1,"That's not true, but I love hearing it."],["Sure",0,"…All right."]]]]},
  {id:"ttd_ploy",x:[
   ["Ploy's Korat like me, but so quiet! I say ten sentences, Ploy answers with one word.",[["You complement each other.",2,"Yes! I do the talking, Ploy does the thinking."],["Does Ploy get annoyed?",1,"Ploy says it doesn't annoy her… with an annoyed face, haha."],["Can you two even talk?",1,"We talk with knees. We train knees together every morning."]]],
   ["Today Ploy laughed at my joke about eating meatballs standing up. I'm so proud.",[["Ploy doesn't laugh easily.",2,"Yes! I wrote down the date!"],["What joke?",1,"Can't tell. Korat joke — nobody else gets it."],["Great job",1,"Haha, thanks!"]]],
   ["Ploy told me about her knee. I cried for her.",[["You're so kind.",2,"…I cry easily, but I really was crying because it hurt for her."],["What did Ploy say?",1,"Ploy handed me a tissue and said, 'The one telling it doesn't cry, the one listening does', haha."],["You cry easily.",0,"…Yes. I cry easily."]]]]},
  {id:"ttd_law",x:[
   ["My little brother came third in his year in the law midterms!",[["I'm proud for you.",2,"I'm crying! Crying in front of the heavy bag!"],["Because his sister paid for school.",2,"…No, it's because he works hard. I just pay the fees."],["Only third?",0,"Third out of three hundred!"]]],
   ["He says he wants to drop out and work to pay me back. I'm so angry.",[["He just wants to repay you.",2,"…I know. But I didn't pay his tuition to get money back."],["Tell him straight.",1,"I already shouted at him over the phone, haha."],["Let him decide.",1,"…If he chooses it because he wants to, fine. If he chooses it out of guilt, no."]]],
   ["My brother says he studies law because he wants to write contracts that don't exploit fighters, like the one I nearly signed.",[["Your brother's amazing.",2,"…I only found out today. I cried again."],["Our camp could hire him in the future.",2,"What! Really?! I'm telling him right now!"],["A good career.",1,"So good!"]]]]},
  {id:"ttd_phin",x:[
   ["Dad's phin has had a broken string for three years. I still carry it even though I can't play.",[["Why not fix it?",1,"…I want Dad to fix it himself, but I don't dare ask."],["That phin means a lot to you.",2,"Dad played this one the night I was born. Mum told me."],["Buy new ones",0,"No! This is the only one."]]],
   ["Dad taught me that good boxing needs rhythm like a phin, so I kick to the lam phloen beat.",[["Now I want to see it.",2,"Come watch! I'll kick like a song."],["Your dad taught you well.",1,"He taught well — back when he still talked to me."],["What's lam phloen?",1,"A slow, fun mo lam rhythm."]]],
   ["If Dad ever fixes the phin for me, I'll cry harder than when I won the cup.",[["I'll be there that day.",2,"…Promise. You have to hold the tissues for me."],["Maybe soon.",1,"…Don't get my hopes up."],["You cry a lot.",0,"Yes! I cry a lot!"]]]]},
  {id:"ttd_molam",x:[
   ["Do you listen to mo lam? I sent you ten songs — listen to all of them!",[["Listened to all of them. I like the third.",2,"The third one's my favourite! Our hearts match!"],["That's long.",0,"Listen to all of them!"],["I'll listen while driving.",1,"Great! Sing along!"]]],
   ["As a kid I wanted to be a mo lam dancer, even before I wanted to be a fighter.",[["What changed?",1,"Because long legs kick further than they dance, haha."],["You still can be, in your heart.",2,"…Yes! I dance alone every night."],["I can picture it.",1,"And pretty, I guarantee it."]]],
   ["If our camp has a party, can I play mo lam sing?",[["Sure, play it loud.",2,"Yay! I'll hire a mo lam band myself — kidding… or not."],["Something quieter, please.",1,"There's no such thing as quiet mo lam."],["Kru Daeng will complain.",0,"Kru Daeng dances better than anyone. I've seen it!"]]]]},
  {id:"ttd_somtam",x:[
   ["Somtam with ten chillies — how many can you handle?",[["Two is enough.",1,"Weak! I'll make you three."],["Ten, like you.",2,"Whoa! Brave! But don't cry."],["I don't eat spicy",0,"…I'll make you a sweet Thai-style one."]]],
   ["Auntie Daeng banned me from pounding in the kitchen. She says the chilli dust makes everyone cough.",[["Pound it outside.",2,"I moved my mortar outside the camp. People walking by stop to buy some!"],["Use fewer chillies.",1,"Not cutting down! I can only cut down my feelings."],["Auntie Daeng's right.",0,"…True. The whole camp was coughing."]]],
   ["Today Fah ate ten chillies to match me and cried all evening, haha.",[["Fah won't give up, surely.",2,"Fah says eleven tomorrow! I love Fah."],["Teasing Fah again.",1,"I didn't tease her! Fah dared me!"],["Poor Fah.",1,"I already gave her a pink milk."]]]]},
  {id:"ttd_cry",x:[
   ["I cried three times today: once at a video of a dog greeting its owner, once after training, and now.",[["Why this time?",2,"…Because you messaged just when I was alone."],["That's a lot of crying.",0,"Crying makes me feel lighter."],["Send me the dog video too.",1,"Sent! Don't cry along!"]]],
   ["My brothers said crying is weak, so I always cried in the bathroom.",[["Cry anywhere. It's not weak.",2,"…I'll cry outside from now on. In front of you, too."],["Your brothers are wrong.",1,"I know! But they won't admit it."],["The bathroom is private, at least.",0,"…It's cold in there."]]],
   ["People who cry easily feel a lot. My primary-school teacher told me that.",[["Your teacher was right.",2,"…I only believed her today."],["Feeling a lot is a good thing.",2,"Good when you're happy, exhausting when you're sad."],["You remember that?",1,"I remember every word that makes me feel good."]]]]},
  {id:"ttd_silk",x:[
   ["Mum's weaving a new mudmee silk with a naga pattern. Four months so far.",[["It must be beautiful.",1,"Mum sent a photo! It's gorgeous!"],["Who's it for?",2,"…She won't say, but she asked for your measurements."],["Four months is a long time.",1,"Good silk takes time."]]],
   ["Last time I sold Mum's silk on a live, people asked about the model more than the silk.",[["Next time you model it",2,"…When I wear it nobody asks, haha. Kidding. I'll wear it."],["Models are expensive, you know.",1,"Can I pay in somtam?"],["No more lives.",0,"…Mum would be sad."]]],
   ["Mum says the first silk she ever wove was for Dad, before they married.",[["Your mum's romantic.",2,"…Mum says back then Dad didn't even know the cloth was a confession."],["Does your dad still have it?",1,"Dad wears it to every merit ceremony. It's worn thin."],["How long did it take?",0,"Six months!"]]]]},
  {id:"ttd_kicks",x:[
   ["My family's a heavy-punch camp, but I kick, so Dad gave me the camp nickname 'the stray'.",[["That sounds painful.",2,"…It hurt. I never told anyone."],["Does your dad still call you that?",1,"He stopped, since I won the cup."],["That's funny",0,"…It's not funny."]]],
   ["At twelve I chose kicks because of my long legs. Dad didn't speak to me for a year.",[["A whole year?",2,"…The whole year. Dad ate before I got back from training every day, so I always ate alone."],["Your dad's tough.",1,"Dad's hard on his kids but soft on fighting cocks."],["When did it change?",1,"…The day Dad stood at the back of the hall at Phimai."]]],
   ["Now I know why I hate eating alone.",[["Because of that year, right?",2,"…Yes, you guessed right. You always listen to me."],["From now on you don't have to eat alone.",2,"…Promise! I'll remember."],["That's in the past.",0,"…It's not over."]]]]},
  {id:"ttd_rice",x:[
   ["It's raining in Korat. Mum sent a photo of green rice fields. I miss home so much.",[["Want to visit your home?",2,"Let's go! I'll take you rice planting — wet up to your knees."],["Beautiful photo.",1,"The rice fields at home are the most beautiful in the world."],["It's raining here too.",1,"But there are no rice fields."]]],
   ["As a kid I ran along the rice-field dikes to practise balance. I fell in a hundred times.",[["That's what gives you high kicks.",2,"…Yes! You understand my boxing."],["You must have got soaked.",1,"Soaked, and then Mum chased me with a stick, haha."],["That's hilarious.",1,"Haha, yes!"]]],
   ["If I ever stop fighting, I want to go home and farm with Mum — but with a little camp next to the rice field.",[["Sounds wonderful.",2,"…Will you come visit?"],["It'll be a long time before you quit.",1,"A long time. I can still kick."],["Farming is hard work.",0,"Tiring but filling."]]]]},
  /* when she is yours */
  {id:"ttd_l1",need:G=>rgdL(G,c),x:[
   ["I told Mum I have a sweetheart! Her first question was whether you can eat spicy food.",[["Tell her I can handle three chillies",1,"Mum says practise more, haha."],["Tell your mum I can eat pla ra",2,"…Mum says you pass question one. Question two is an exam at home."],["Your mum didn't ask anything else?",1,"The second was whether you can eat sticky rice."]]],
   ["I practised saying 'mak' in front of the mirror for three weeks before saying it to you for real.",[["Now I want to hear it again.",2,"…Mak… enough! My face is hot!"],["The mirror heard it before me.",1,"The mirror doesn't answer. You do."],["Three whole weeks?",1,"Three weeks and five days!"]]],
   ["I haven't eaten alone for thirty days now. I counted.",[["Day thirty-one won't be alone either.",2,"…When you say things like that I cry again."],["You count like Rin.",1,"Rin taught me, haha."],["Good",0,"So good!"]]]]},
  {id:"ttd_l2",need:G=>rgdL(G,c),x:[
   ["A fan asked to hold my hand today. I said my left hand is reserved.",[["Reserved by whom?",2,"…Why ask? You know."],["Let them hold your right hand.",1,"The right one's for kicking, haha."],["You have lots of fans.",1,"Loads. Half of them are aunties from the Korat market, haha."]]],
   ["If you go quiet for a long time, my heart still sinks, even though I know you're busy.",[["I'll send a ginger cat sticker every hour.",2,"…I'll keep every one."],["Sorry, I've been busy.",1,"No need to apologise. Just tell me before you go quiet, like we promised."],["Don't worry.",0,"…I do worry."]]],
   ["Tonight I was quiet for ten minutes without music, because I was sitting next to you.",[["Quiet like this is nice.",2,"…Strangely nice. First time I've heard crickets at this camp."],["Ten whole minutes.",1,"Yes! New record!"],["Why not put music on?",0,"…No need for music anymore."]]]]},
  {id:"ttd_l3",need:G=>rgdL(G,c),x:[
   ["Phet and Nil found out I have a sweetheart. They both sent you threatening messages. I deleted them.",[["What did they threaten?",1,"…If you make me cry, they'll come to Chiang Mai. I told them I cry every day anyway, haha."],["You didn't need to delete them.",2,"…You're brave. Then I'll forward them."],["Your brothers care about you.",2,"…Worrying the Korat way. Worrying with fists."]]],
   ["Nil asked for your number. He says he wants to talk about the women fighters at our camp.",[["Give it to him.",2,"…Nil apologised for the 'women's boxing' thing too — through me."],["What does he want to talk about?",1,"He wants to send our cousin to train with us!"],["Afraid of getting punched.",0,"…He wouldn't punch his sister's sweetheart. Probably."]]],
   ["My family is really loud. Can you handle it?",[["I like loud like this.",2,"…Good, because you'll be hearing it your whole life."],["I'll buy earplugs.",1,"Haha, they don't work. Mum's louder than earplugs."],["Maybe I'll manage.",0,"'Maybe' isn't allowed!"]]]]},
  {id:"ttd_l4",need:G=>rgdL(G,c),x:[
   ["I'm writing you a mo lam song! Not finished — only one verse so far.",[["Sing me that verse.",2,"…I sent a voice note. Don't play it in front of anyone!"],["One verse is already good.",1,"One verse, but I've rewritten it thirty times."],["You can write songs too?",1,"A little. Dad taught me."]]],
   ["That verse goes, 'The ginger cat isn't lonely anymore, because someone eats with her'… don't laugh.",[["I'm not laughing",2,"…I cried while writing it."],["The ginger cat is cute.",1,"Haha, the ginger cat is me!"],["Isn't it a bit short?",0,"I'll write more!"]]],
   ["One day I want to sing this on a real mo lam stage, in front of you.",[["I'll stand in front of the stage.",2,"…The front row! I'll look for you."],["Sing it at camp first.",1,"If you sing at camp, Kru Daeng will definitely dance!"],["Embarrassed?",1,"Embarrassed! But I'll sing!"]]]]},
  {id:"ttd_l5",need:G=>rgdL(G,c),x:[
   ["Dad asked if you can box. I said no. He went quiet for a long time.",[["What does your dad think?",1,"Dad said, 'That's fine — someone who doesn't box won't punch my daughter.' Haha."],["I could learn boxing from your dad.",2,"…Dad would be thrilled. He wants another heavy-punch student."],["You don't need to be able to box.",0,"Dad doesn't think like that."]]],
   ["Mum finished that silk — the naga pattern. Exactly your size.",[["Your mum wove it for me?",2,"…Mum says the first cloth was for Dad, and this one's for her son-in-law — oops, I said too much!"],["It's beautiful. Thank your mum for me.",2,"Mum says wear it to merit-making ceremonies!"],["Isn't it hot to wear?",0,"Silk keeps you cool!"]]],
   ["I said too much — forget it! …Or maybe you don't have to.",[["No need to forget.",2,"…I won't forget either."],["Forgotten.",0,"…You really forgot?"],["I'll remember every word.",2,"Oh, my face is so hot!"]]]]},
  {id:"ttd_l6",need:G=>rgdL(G,c),x:[
   ["Since you, I cry less, but I laugh twice as much.",[["Laughing more is good.",2,"…You laugh along every time I laugh. I see it."],["You count that too?",1,"Rin counts for me! Haha."],["You can cry, you know.",2,"I know! Because I know I'm allowed to cry, I cry less."]]],
   ["Today I ate alone without feeling lonely for the first time, because I knew I'd eat with you tonight.",[["What are we eating tonight?",2,"Grilled chicken and sticky rice! Already ordered!"],["You've grown up.",1,"…Yes. I've grown up."],["Good",0,"So good!"]]],
   ["I mak you. I didn't practise in the mirror. I can just say it.",[["Mak too.",2,"…You said an Isan word! I'm going to cry again!"],["You really don't need to practise anymore.",1,"No need anymore. It just comes out."],["I know.",0,"…Say mak back!"]]]]},
  {id:"ttd_vs_ploy",need:G=>{const L=(G.cal||[]).filter(x=>(x.a==="ploy"&&x.b===c)||(x.a===c&&x.b==="ploy"));const x=L[L.length-1];return !!x&&gameWeek(G)-(x.absWeek||0)<=2;},rep:12,x:[
   ["Ploy and I just fought — Korat versus Korat! Dad watched the live and called us both.",[["What did your dad say?",1,"Dad said, 'These two Korat girls — one kicks, one knees. I'm proud of both.' …Dad finally said the word 'kick'!"],["Was it fun?",2,"So much fun! Ploy smiled in round five too!"],["Who won?",0,"It doesn't matter! We went for somtam afterwards."]]],
   ["Ploy says my kicks made her knees have to think. I'm so proud.",[["That's big praise from Ploy.",2,"…Yes! Ploy's harder to impress than Kru Daeng."],["Good kicks, really.",1,"Thank you!"],["Is Ploy's knee okay?",1,"It's fine. Ploy says it's stronger than before."]]],
   ["Tonight Ploy and I ate meatballs standing up together. Ploy laughed at my joke again.",[["The same joke?",1,"Same joke! Ploy laughs every time."],["I'm glad you two are close.",2,"…Two Korat girls in one camp. So good."],["Were the meatballs good?",1,"Delicious! I bought you some."]]]]},
  {id:"ttd_moved",need:G=>rgdIn(G,c)&&!!G.region.joined&&G.region.joined[c]!=null&&gameWeek(G)-(+G.region.joined[c]||gameWeek(G))<=6,x:[
   ["My first meal here, I sat between Fah and Kati. Louder than my house!",[["Welcome.",2,"…Thank you. I cried a little while serving my rice."],["Fah's the loudest, right?",1,"Fah and I are tied! Kru Daeng had to bang on a plate."],["Used to it yet?",1,"Since the first bite!"]]],
   ["My room's next to Ploy's. She's knocked on the wall three times telling me to turn down the mo lam.",[["Turn it down a bit.",1,"…Turned it down two notches. Still loud."],["Ploy will get used to it.",2,"Ploy says the third song is nice! Haha."],["Use headphones.",0,"It's no fun that way."]]],
   ["Auntie Daeng says I eat more sticky rice than the male fighters.",[["Sticky rice is power.",2,"Yes! Korat power!"],["You eat a lot but don't get fat.",1,"Kicking burns it all!"],["Cut down a bit?",0,"Not cutting down!"]]]]}],
 hearts:{
  30:G=>[{...N("Past ten at night, Tabtim calls from the roadside porridge stall behind the stadium. It's unusually quiet around her."),bg:"night_isan"},
   T("sad","I lost on points today… everyone went back to camp. I said I'd follow, but I'm sitting here alone."),
   T("sad","This porridge has gone cold and I haven't had a single bite… I can't eat alone."),
   {n:"nar",t:"What do you do?",choice:[
    C("\"Wait there. I'm coming to eat with you\"",3,[N("Twenty minutes later you sit down opposite her and order another bowl. Tabtim finishes the cold one completely."),T("flustered","…It's gone stone cold, but I ate it all.")]),
    C("Video-call, prop the phone against a glass, and eat instant noodles together through the screen",3,[N("Tabtim laughs through her tears at the sight of you boiling instant noodles in the camp kitchen at ten at night."),T("happy","…I'm not eating alone anymore.")])]},
   T("happy","Thanks… I'm paying for the khao tom.")],
  85:G=>[{...N("A small party after training. Tabtim blasts mo lam as always — then suddenly switches it off and stands in the middle of the yard holding her father's repaired phin."),bg:"camp_night"},
   T("flustered","I finished the song — the one I said had only one verse… now it has four."),
   N("Tabtim plucks the three-string phin, her voice still trembling a little, and sings a slow lam phloen. The whole camp falls silent; nobody even dares breathe loudly."),
   N("The last verse goes: 'The ginger cat isn't lonely anymore — not because it's loud, but because she can be quiet with this one.'"),
   T("sad","…It's over. Everyone's gone quiet. I'm scared of this kind of silence."),
   {n:"nar",t:"What do you do?",choice:[
    C("Be the first to clap, then shout for an encore",4,[N("The whole camp joins in. Fah cries, Kati shouts for an encore, Ploy nods slowly."),T("happy","…So the silence just now was everyone listening hard? I only just understood.")]),
    C("Walk over, sit beside her in silence and take her hand",4,[N("You sit down beside Tabtim in the middle of the yard without a word. The silence lasts ten seconds, then the whole camp starts to applaud."),T("flustered","…Ten seconds where I wasn't scared at all.")])]}]},
 ms:[
  {bg:"kitchen",steps:G=>[N("One evening, only you and Tabtim are left at the camp's long table; the others have gone to the temple fair. Tabtim is unusually quiet."),
   T("sad","Brother… I'll tell you the story I said I'd tell later. Why I hate eating alone."),
   T("sad","At twelve I chose kicks over punches because of my long legs. Dad's camp is a heavy-punchers' camp, and his daughter chose kicks… Dad didn't speak to me for a whole year."),
   T("sad","Dad ate before I got home from training every day. My food waited under a cover. I ate alone in the kitchen for three hundred and sixty-five days."),
   {n:"nar",t:"What do you say?",choice:[
    C("\"I'll wait to eat with you tomorrow. And the day after.\"",4,[T("flustered","…Promise? I'll be checking."),N("The next day there's a sheet taped to the head of the table, in Kru Daeng's writing: 'Rule 1 of this table: Nobody eats alone.'"),T("happy","Kru Daeng wrote it himself! I took a photo!")]),
    C("Put sticky rice on her plate and sit with her until she finishes",4,[N("You eat as slowly as you can. Tabtim slows down too, and the two of you sit until the curry goes cold."),T("happy","…If someone had sat with me like this even once that year, I wouldn't be this scared.")])]},
   T("happy",rgdYL(G,c,"I've never told anyone this except Mum… you're the second.","I've never told anyone this… thank you for listening to the end."))]},
  {bg:"camp_phimai",steps:G=>[N("The Phimai heavy-hitters' camp. Phet and Nil wait at the ring behind the house, arms folded."),
   {n:"npc",who:"Brother Nil",t:"I hear your Chiang Mai camp is something special, Tabtim. Get in here for a round and show me what your pretty kicks can do against my punches."},
   T("pout","…One round. You'll see."),
   N("Round one, Nil drives forward with heavy punches. Tabtim circles back on the lam phloen beat, then lands a left kick to the neck in a single beat. Nil staggers into the ropes."),
   {n:"npc",who:"Brother Petch",t:"…Nil, come down. Your sister's been better than you for three years."},
   {n:"nar",t:"Nil stands still, then turns to look at you.",choice:[
    C("\"Tabtim's kicks came from dodging both your punches when she was little\"",4,[{n:"npc",who:"Brother Nil",t:"…Really, Tabtim?"},T("flustered","It's true! You two taught me to dodge without meaning to!"),{n:"npc",who:"Brother Nil",t:"…Then it's our family's kick too. Sorry, sis, about the 'pretty kicks'."}]),
    C("Hand Nil a cold towel",3,[{n:"npc",who:"Brother Nil",t:"…This camp has good manners, Tabtim."},T("happy","It's my camp!"),{n:"npc",who:"Brother Nil",t:"Next year come teach me to kick. I want to learn at forty."}])]},
   T("happy","All my life I waited for my brothers to see me… today they did.")]},
  {bg:"temple",steps:G=>[N("Five a.m. at the Phimai stone sanctuary. Tabtim brought you to watch the sunrise through the doorway. Not a single tourist."),
   T("flustered","I'll try being quiet. Ten minutes — no talking, no music… and you're not allowed to speak first."),
   N("Minute one, Tabtim fidgets. Minute three, she taps her foot in rhythm. Minute five, she's still, watching the first light slowly enter the stone doorway."),
   N("In the eighth minute, tears run silently down her cheeks without a sob."),
   {n:"nar",t:"Ten minutes are up.",choice:[
    C("Stay quiet. Let her speak first",4,[T("sad","…I miss Dad. The year he didn't speak to me, I thought he hated me. But just now, in the quiet, I thought maybe he didn't know how to talk either."),T("happy","Silence doesn't always mean hate… I only just learned that here.")]),
    C("\"That's ten minutes of quiet\"",3,[T("happy","…Ten minutes where I wasn't scared at all, because someone was sitting next to me."),T("sad","But I don't know why I'm crying… maybe I miss Dad.")])]},
   T("happy","This temple's been quiet for a thousand years… I managed ten minutes. I'll call that good.")]},
  {bg:"camp",steps:G=>[N("Ploy sits alone in a corner of the yard wrapping her knee. Tabtim walks over and sits beside her with two meatball skewers."),
   T("happy","Ploy! New joke! Why do Korat people eat meatballs standing up… because sitting down kills the Korat mood!"),
   P("pout","…That's the worst joke I've ever heard."),N("Ploy finishes speaking and bursts out laughing, louder than anyone in camp has ever heard."),
   P("sad","Tabtim… nobody at the Korat camp I used to be at laughed like you. We trained in silence, won in silence, got hurt in silence."),
   T("sad","…I'm loud because I'm scared of silence, Ploy. It's not a talent."),
   {n:"nar",t:"The two Korat girls turn to look at you.",choice:[
    C("\"Take turns teaching each other. One teaches stillness, one teaches laughing.\"",4,[P("happy","…You can teach laughing?"),T("happy","Then Ploy teaches me calm and I teach Ploy to laugh! Deal!")]),
    C("Sit down and eat meatballs with them",3,[N("The three of you eat meatballs in a short silence. Tabtim isn't afraid; Ploy isn't uncomfortable."),P("happy","…Quiet like this is fine, Tabtim."),T("happy","Yes! Quiet with Ploy and you — I can do that!")])]},
   T("happy","Two Korat girls in one camp. I'm calling Dad!")]},
  {bg:"lecture_hall",steps:G=>[N("Tabtim takes you to Bangkok to watch her little brother present in his law class: 'Fair Contracts for Athletes'."),
   N("On the screen is Naka League contract clause 14.3, underlined in red. Her brother calmly explains how it exploits fighters."),
   {n:"npc",who:"Tabtim's little brother",t:"I chose law because my sister nearly signed a contract like this… I want every fighter to have someone read their contract for them, the way my sister never did."},
   T("sad","…I never knew. I thought you studied because I made you."),
   N("After class, her brother comes over and hands you a stack of papers."),
   {n:"npc",who:"Tabtim's little brother",t:"A new fighter's contract — I wrote it as my final project. I'd like your camp to try it, if you don't mind."},
   {n:"nar",t:"What will you reply?",choice:[
    C("\"Sirichai will use it, and hire this legal adviser when he graduates\"",4,[T("happy","…Hey! I'm crying again — in front of the whole faculty!"),{n:"npc",who:"Tabtim's little brother",t:"You've been crying since I came on screen."}]),
    C("\"Thank you for looking after your sister this way\"",4,[{n:"npc",who:"Tabtim's little brother",t:"…My sister looks after me with kicks. I look after her with a pen. Seems fair."},T("happy","Totally fair!")])]},
   T("happy","Every baht of tuition I paid… came back as fair contracts for everyone.")]},
  {bg:"home_tabtim",steps:G=>[N("The farmhouse at Phimai. Tabtim's father sits under the mango tree, rough hands cradling the old wooden phin with a broken string that Tabtim brought."),
   D("…You still have this phin? I thought it was thrown away."),T("sad","I didn't throw it away, Dad. I was waiting for you to fix it."),
   N("Her father is quiet for a long time, then goes into the house for a new string and restrings it himself, slowly, hands trembling a little."),
   D("I played this song the night you were born… back then I hoped this child would punch heavy like me."),
   D("The year I didn't speak to you, I wasn't angry. I was ashamed — ashamed that my child chose a path I couldn't teach… and then you got better than me on that path."),
   N("Her father plays a slow lam phloen. Tabtim cries so loudly the chickens wake up in the coop."),
   {n:"nar",t:"What do you do?",choice:[
    C("Hand her tissues, as promised",4,[T("flustered","…You really brought tissues!"),D("Haha, my son-in-law knows what's needed."),T("flustered","Dad! He's not your son-in-law yet!")]),
    C("\"Uncle, would you teach Tabtim to play this song?\"",4,[D("…Come sit here, child."),N("Her father places his daughter's hand on the strings and teaches her note by note, like fifteen years ago, before anyone had chosen kicks or punches.")])]},
   T("happy","Dad called me his child… not 'the stray' anymore.")]},
  {bg:"fair_fest",steps:G=>[N("The Phimai festival. A big mo lam stage beside the stone sanctuary. Tabtim is invited to open with a boxing wai khru, accompanied by her father's phin."),
   N("Her father plays phin beside the stage, Phet and Nil keep time on drums, her mother and siblings sit in the front row, and her law-student brother holds a light-up sign that says 'Tabtim'."),
   N("Tabtim performs the wai khru slowly. Every move is Korat boxing, every step on the lam phloen beat. The whole crowd watches in silence; nobody makes a sound."),
   N("Tabtim isn't afraid of that silence at all."),
   T("happy","(finishing the dance, she turns to you in front of the stage and shouts into the mic) Manager! I finished! Tonight the whole family eats together!"),
   N("That night the khao pa circle under the mango tree is the longest this house has ever seen — Tabtim's family, the Sirichai camp who came to watch, and you beside her."),
   {n:"nar",t:"Tabtim raises her glass of water.",choice:[
    C("\"To Auntie Daeng, who has to do the dishes tomorrow\"",5,[T("happy","…To Auntie Daeng! Haha, she's not raising her glass."),N("The whole circle raises their glasses. Tabtim's father raises his highest.")]),
    C("Ask her to sing the ginger cat song in front of everyone",5,[T("flustered","…In front of Dad?!"),N("Tabtim sings those four verses under the mango tree, her father following on the phin without needing the key.")])]},
   T("happy",rgdYL(G,c,"The ginger cat isn't lonely anymore — not because it's loud, but because someone eats with her every meal… every meal from now on, too.","The ginger cat isn't lonely anymore… thank you for always eating with me.")),N("(All seven chapters of Tabtim's story are complete)")]}],
 fest:[
  ["sports","sportsday",G=>[N("District sports day. Tabtim volunteers as pink's cheerleader without anyone asking — full make-up, a pom-pom in each hand."),
   T("happy","I was a school cheerleader for three years! I still remember all the moves!"),
   {n:"nar",t:"Tabtim holds out one pom-pom.",choice:[
    C("Take the pom-pom and dance along",4,[N("Your dancing is so bad the green cheer squad laughs. Tabtim laughs louder, and both colours end up dancing together across the stands."),T("happy","Who wins doesn't matter. This is already so much fun!")]),
    C("Hold a cheer sign with her name instead",4,[T("flustered","…A sign with my name?! Who made it?!"),N("The sign says 'Go Ginger Cat!' in your handwriting. Tabtim bursts into tears in the middle of the stands in front of every colour's cheer squad.")])]}]],
  ["loy","loy_night",G=>[N("Loy Krathong night. Tabtim builds the biggest banana-trunk krathong at the festival, crammed with so many candles and incense sticks there's barely room."),
   T("happy","Big, so I can make lots of wishes! One for my brother to graduate, two for Dad's health, three for my brothers to calm down, four…"),
   T("flustered","Wish four is a secret."),
   {n:"nar",t:"How will you float the krathong?",choice:[
    C("Float the same one and guess wish number four",4,[T("flustered","…You guessed right! Don't say it out loud!"),N("The big krathong drifts slowly away, a dozen candles lighting up the water.")]),
    C("Make a small krathong to float beside hers",4,[T("happy","Your small one and my big one, floating together!"),N("The two krathongs drift the same way; the small one bumps the big one and they stay together all the way.")])]}]],
  ["newyear","newyear",G=>[N("New Year's Eve. Tabtim sets up a moo kratha grill outside the camp and invites everyone — the shops next door and three stray dogs included."),
   T("happy","New Year has to be eaten with lots of people! Lots of people means a year that isn't lonely!"),
   {n:"nar",t:"Three… two… one…",choice:[
    C("Grill her the first piece of pork of the year",4,[T("flustered","…The first piece of the year! I'll eat it slowly."),N("Tabtim chews more slowly than ever in her life as fireworks fill the sky.")]),
    C("Get everyone to count down in Isan",4,[N("The whole camp counts 'three, two, one' in a wobbly Isan accent. Tabtim laughs so hard she has to sit on the ground."),T("happy","The most fun New Year of my life!")])]}]],
  ["kathin","temple",G=>[N("The kathin merit ceremony at the Phimai village temple. Tabtim takes you home to join the procession, her mother leading it with robes she wove herself."),
   T("happy","Mum wove these monk's robes over three months. Every year I couldn't come home because of fights. This year I can."),
   {n:"npc",who:"Tabtim's mother",t:"Come help carry the kathin tree, son-in-law. It's as heavy as my daughter was as a child."},T("flustered","Mum!"),
   {n:"nar",t:"What do you do?",choice:[
    C("Carry the kathin tree with Phet and Nil",4,[N("The three of you carry the kathin tree around the ordination hall three times. Nil quietly tells you, 'My sister loves hard. Take good care of her.'"),T("happy","…What did Nil say to you? I saw that!")]),
    C("Walk beside Tabtim's mother and help carry the robes",4,[{n:"npc",who:"Tabtim's mother",t:"My daughter's loud but soft-hearted. Look after her."},T("flustered","…What did Mum say to you?! I heard the words 'soft heart'!")])]}]]],
 anniv:[
  [13,"food",G=>[N("Three months. Tabtim takes you to the roadside porridge stall behind the stadium — the same one where she sat alone the night she lost."),
   T("happy","The khao tom here is actually good. That night I never tasted it."),
   T("flustered","I ordered two bowls of porridge, both piping hot. Not letting them go cold anymore.")]],
  [26,"home_tabtim",G=>[N("Half a year. Tabtim takes you back to Phimai, and her mother presents the naga-pattern mudmee silk with both hands."),
   {n:"npc",who:"Tabtim's mother",t:"The first cloth I wove was for her father. This one I wove for the person who makes sure my daughter eats her fill."},
   {n:"nar",t:"What do you do?",choice:[
    C("Put on the silk right away and wai her mother",4,[T("flustered","…You look so handsome in it! Mum! Don't go showing the whole village!"),N("Her mother has already taken thirty photos.")]),
    C("\"Thank you for weaving this, Mum\"",4,[{n:"npc",who:"Tabtim's mother",t:"…You called me Mum, too."},T("happy","Mum's crying now! This whole family cries!")])]}]],
  [52,"camp_night",G=>[N("One year. Tabtim turns off the mo lam in the whole camp and drags two chairs up to the roof. No music, no snacks, only the sky."),
   T("happy","A year ago, silence was what scared me most in the world."),
   T("flustered","Tonight I'll try to stay quiet longer than at Phimai. Time me."),
   {n:"nar",t:"What do you do?",choice:[C("Sit in silence until the sky fills with stars",4,[N("You sit in silence for two hours. Tabtim says one word when a shooting star passes: 'mak'."),T("happy","…That doesn't count as talking.")]),C("Whisper \"mak\" and stay quiet",4,[T("flustered","…Cheater! Now I can't stay quiet!")])]}]]],
 cards:{
  rgd_tt_n:{r:"N",t:"Rule 1 of This Table",hint:"Read Tabtim's first chapter",bg:"kitchen",need:G=>!!G.seen.rgd_tabtim_ms_0,steps:[N("A sheet of paper taped to the head of the camp's long table, in Kru Daeng's writing: 'Rule 1 of this table: Nobody eats alone.'"),T("happy","I laminated it! Rain won't ruin it!")]},
  rgd_tt_r1:{r:"R",t:"Two Big Brothers",hint:"Tabtim steps into the ring with Nil at Phimai",bg:"camp_phimai",need:G=>!!G.seen.rgd_tabtim_ms_1,steps:[N("Brothers Phet and Nil flank Tabtim in front of the Phimai heavy-hitters' ring, each raising a fist; Tabtim raises a foot instead."),T("happy","Two punchers and one kicker… our family's full recipe!")]},
  rgd_tt_r2:{r:"R",t:"Ten Minutes at Phimai",hint:"Tabtim sits in silence at Phimai",bg:"temple",need:G=>!!G.seen.rgd_tabtim_ms_2,steps:[N("First light slips through the stone doorway. Tabtim sits still on the steps — no music, no sound, only dried tear tracks on her cheeks."),T("flustered","…Don't tell anyone I can be quiet. It'll ruin my reputation.")]},
  rgd_tt_sr:{r:"SR",t:"Two Korat Girls",hint:"Tabtim and Ploy share meatballs",bg:"camp",need:G=>!!G.seen.rgd_tabtim_ms_3,steps:[N("A corner of the training yard. Ploy and Tabtim lean on the same post, a meatball skewer each. Ploy is laughing; Tabtim is telling the same joke for the fifth time."),P("happy","…Fifth time. Still terrible."),T("happy","But Ploy laughs every time!")]},
  rgd_tt_ssr:{r:"SSR",t:"Mo Lam on the Phimai Stage",hint:"Tabtim's last chapter",bg:"fair_fest",need:G=>!!G.seen.rgd_tabtim_ms_6,steps:[N("The mo lam stage beside the Phimai stone sanctuary. Tabtim performs the wai khru in Korat style to her father's phin, her two big brothers on drums, the whole crowd watching in silence."),T("happy","The whole festival went silent, but I wasn't scared at all… because I knew everyone was listening."),T("flustered","Tonight the whole family eats together! Nobody eats alone!")]}}});}

/* v1.91.235 (Man): ชบา — few words, fixes things that aren't broken. Her arc: why she fixes everything (she couldn't fix her
   brother), saying "tired" for the first time in ten years, a stray cat she keeps instead of fixing, her brother walking to her
   fight, a twelfth letter, the sea she secretly fears, and a fight for herself. Southern speech, terse (ม่าย · หรอย · แหลง · ฉาน). */
{const c="chaba",S=rgdS(c),N=rgdN,C=(t,n,then)=>rgdC(c,t,n,then),M=(f,t)=>({n:"mali",f,l:"casual",t}),BR=t=>({n:"npc",who:"Chaba's brother",t});
rgdRegister(c,{
 chats:[
  {id:"cbd_fix",x:[
   ["…The fence behind camp. Fixed.",[["Was it broken?",1,"…Not broken. Going to break."],["Thanks",2,"…Mm."],["Why didn't you tell me first?",0,"…Telling you now."]]],
   ["Second-floor bathroom door. Fixed. Squeaky hinge.",[["That's been squeaking for three years. Nobody fixed it.",2,"…It's quiet now."],["You're good at fixing things.",1,"…Dad taught me. Fixing boats."],["Let them rest",0,"…No."]]],
   ["…Tomorrow I'll fix the kitchen fan.",[["It still blows cold.",2,"…I know. Fix before it breaks."],["Want help?",1,"…Just hold the screwdriver."],["Auntie Daeng must be pleased.",1,"…Auntie Daeng chased me off."]]]]},
  {id:"cbd_tired",x:[
   ["…Don't need to ask.",[["Ask what?",1,"…If I'm tired. Everyone asks."],["I don't have to ask.",2,"…Thanks."],["Tired?",0,"…I said don't ask."]]],
   ["When my brother's boat capsized, everyone asked Mum if she was tired. She said no. Every time.",[["Your mum lied?",1,"…Mum was tired. But if she said so, my brother would feel guilty."],["So you answer like your mum.",2,"…Mm. Picked it up."],["Your mum's strong.",1,"…So strong she got tired."]]],
   ["…Today, not tired.",[["Okay, I won't ask more.",2,"…Thanks… a little tired."],["Really?",0,"…Really."],["You can tell me if you're tired.",2,"…I know."]]]]},
  {id:"cbd_cat",x:[
   ["The same stray cat. Back again.",[["Have you named her yet?",2,"…Not naming. Name it and you love it."],["You feed her every day?",1,"…Twice a day."],["There are lots of strays around here.",0,"…This one's different."]]],
   ["She limps on her back leg. Like a car hit her.",[["Let's take her to the vet",2,"…Yes. Tomorrow. I'll pay."],["Can she still run?",1,"…Runs slow. But runs."],["That's how stray cats are.",0,"…Shouldn't be."]]],
   ["…She slept on my lap. One hour. Legs numb.",[["Don't move.",2,"…Not moving."],["That's sweet",1,"…Cute. Very."],["Put her down.",0,"…No."]]]]},
  {id:"cbd_brother",x:[
   ["My brother walked five steps.",[["Congratulations!",2,"…He cried. I didn't… a little."],["Faster than the doctor said.",2,"…Doctor said never. My brother didn't listen."],["Only five steps.",0,"…Five steps is five years."]]],
   ["My brother says next month he'll come watch me fight. Walking.",[["Come together — the camp will save a seat.",2,"…Thanks."],["Is it dangerous?",1,"…Scared he'll fall."],["That's lovely",1,"…Good. Scared too."]]],
   ["…If he falls in front of the crowd, what do I do?",[["Let him fall and get up on his own.",2,"…Hardest thing. Not helping."],["I'll stand beside your brother.",1,"…Thanks."],["He won't fall.",0,"…Don't know."]]]]},
  {id:"cbd_sea",x:[
   ["Mum sent a photo of the sea. Tonight, it's calm.",[["Want to go sit by the water together?",2,"…By Ang Kaew. Nine o'clock. Not the sea, but just as still."],["There's no sea here.",0,"…In a photo."],["Missing Phuket?",1,"…A little."]]],
   ["As a kid I was the best swimmer in Chaiya… before that night.",[["The night your brother's boat capsized.",2,"…Mm. Haven't gone in since."],["Can you still swim?",1,"…Don't know. Haven't tried."],["Better than Mali?",1,"…Better. Mali always sank."]]],
   ["…I can sail but can't go in the water. Strange?",[["Not strange. Being on the water and in the water are different.",2,"…Yes. Not the same."],["You'll manage soon.",1,"…Don't know."],["A little strange.",0,"…Mm."]]]]},
  {id:"cbd_mali",x:[
   ["Mali slipped a letter under my door again. Four lines.",[["How many lines did you reply?",1,"…Four. Equal. Fair."],["You two are so sweet.",2,"…Mali's sweet. I'm not."],["You could just use LINE.",0,"…Not like me."]]],
   ["Mali says when we were kids I taught her to tie her shoelaces. She remembers.",[["Do you remember?",2,"…I remember. Mali cried because the laces came undone. Three times."],["Mali's got a good memory.",1,"…Good about me."],["So sweet.",1,"…Mm."]]],
   ["…Eleven letters. Still in the drawer. Mali wants to read them.",[["Let her read them.",2,"…One a day."],["Up to you.",1,"…Thinking about it."],["You can throw them out now.",0,"…No."]]]]},
  {id:"cbd_food",x:[
   ["Khao yam. I'll make it myself. Tomorrow morning.",[["I'd love some.",2,"…Making two plates."],["What's khao yam?",1,"…Rice, vegetables, budu. Roi."],["I don't eat vegetables.",0,"…Have to."]]],
   ["This budu — Mum sent it from Phuket. She ferments it herself.",[["Your mum's good at fermenting.",1,"…Three years. In a jar."],["Share some with Auntie Daeng.",2,"…Auntie Daeng likes it. Stole half the bottle."],["Is the smell strong?",1,"…Strong. Roi."]]],
   ["…Roi?",[["So roi.",2,"...Speaking southern now. Who taught you."],["Delicious.",1,"…Good."],["A little salty.",0,"…Budu's salty. Normal."]]]]},
  {id:"cbd_words",x:[
   ["You talk a lot.",[["You talk little.",1,"…Just right."],["Annoyed?",2,"…No. I like listening."],["What's 'laeng'?",1,"…Talk."]]],
   ["At home, Dad says ten words a day. Mum talks for the whole house.",[["You're like your dad.",2,"…Mm. Dad and I talk by fixing boats."],["Your mum must get tired.",1,"…Mum likes talking."],["A quiet house.",1,"…A house full of waves."]]],
   ["…I talked a lot today. Thirty words already.",[["You count them?",1,"…Mali counted."],["Glad to hear it.",2,"…Thirty-one tomorrow."],["Great job",0,"…Mm."]]]]},
  {id:"cbd_boat",x:[
   ["The little sailboat at the dam. Torn sail. I sewed it.",[["You can sew sails too?",2,"…Dad taught me. At seven."],["Want to go sailing again?",2,"…Sunday. Good wind."],["Does the owner know?",0,"…He knows. He's given it to me now."]]],
   ["On a boat I'm not scared, because I have to keep my hands steady.",[["Steady hands like when you fight.",2,"…Mm. Wind and opponents. Same."],["But you're scared in the water?",1,"…In the water there's nothing to hold."],["Boats are risky too.",0,"…I know."]]],
   ["…One day, I'll take my brother sailing.",[["Your brother would love that.",2,"…He used to be the one taking me."],["Is it safe?",1,"…I'll watch it myself."],["Can I come too?",2,"…Yes. Three of us."]]]]},
  {id:"cbd_naka",x:[
   ["Naka once used my brother's story in an ad. Didn't ask once.",[["Still angry?",2,"…Angry. Quietly."],["That's awful.",1,"…Mm."],["That's in the past.",0,"…Not over it."]]],
   ["In the ad, my brother's in a wheelchair with sad music… he's never been sad like that. He's funny.",[["How is your brother funny?",2,"…Jokes about his own legs every day. I don't laugh. He laughs himself."],["They don't know your brother at all.",2,"…Don't know him."],["Ads are like that.",0,"…Shouldn't be."]]],
   ["…Thanks for not asking about my brother with pity.",[["Your brother's an ordinary guy who's funny.",2,"…Yes. Ordinary."],["I don't pity him.",1,"…Good."],["My pleasure",0,"…Mm."]]]]},
  {id:"cbd_gloves",x:[
   ["Oiled gloves for the whole camp. Twenty-three pairs.",[["Every single pair?",1,"…Yours too. You don't fight, but I oiled them."],["Thanks so much.",2,"…Leather dries and cracks. Not good."],["Hands tired?",0,"…Don't need to ask."]]],
   ["Kati's gloves have the most patches. I stitched more on.",[["Does Kati know?",1,"…She doesn't know. Don't tell."],["You quietly look after everyone.",2,"…Looking after things is easier than looking after people."],["You could buy her a new pair.",0,"…That pair was Grandpa Chai's."]]],
   ["…Looking after people, hard. I'm not good at it.",[["You're better than you think.",2,"…Don't know."],["Learn slowly.",1,"…Mm."],["That's true",0,"…Mm."]]]]},
  {id:"cbd_storm",x:[
   ["Storm coming. Checked the camp roof. Added more ropes.",[["Come down, it's dangerous.",2,"…Down. All tied."],["Great job",1,"…Mm."],["Why go up during a storm?",1,"…Before the storm. Not during."]]],
   ["Storm nights, I can't sleep. Since that night.",[["Was there a storm the night the boat capsized?",2,"…Mm. Wind like this."],["Let's talk before bed",2,"…Talk until the storm stops."],["Go to sleep.",0,"…Can't sleep."]]],
   ["…Wind's stopped.",[["You can sleep now.",2,"…Will try… thanks for talking."],["Nothing broke, right?",1,"…Not broken. Tied down."],["Good",0,"…Mm."]]]]},
  {id:"cbd_smile",x:[
   ["Mali says I smile a lot lately. Not true.",[["It's true. I've noticed too.",2,"…Not true… a little true."],["Mali has sharp eyes.",1,"…Sharp eyes about me."],["Smiling is nice.",1,"…Careful."]]],
   ["When I smile, I don't know. Only when people tell me.",[["Then I'll tell you every time.",2,"…No need to tell me… tell me, then."],["Smiling without knowing is the best kind.",2,"…Mm."],["Smile often.",0,"…No."]]],
   ["…Did I just smile?",[["Smile",2,"…Mm."],["I can't see — we're in chat.",1,"…Could send a photo. Won't."],["I don't know",0,"…Mm."]]]]},
  {id:"cbd_shop",x:[
   ["My brother's boat-repair shop in Phuket. He runs it alone.",[["Your brother repairs boats too?",1,"…Better at fixing than me. Fixes sitting down."],["Your brother must miss you.",2,"…Calls every night. Talks a lot."],["Does he have staff?",1,"…None. Can't afford to hire."]]],
   ["My last fight purse — I sent it to buy tools for my brother.",[["Your brother must be happy.",2,"…He scolded me. Said save the money."],["So kind",1,"…Not kind. He's my brother."],["Keep some for yourself.",1,"…Kept half."]]],
   ["…My brother says the tools are great. Fixes twice as fast.",[["You and your brother are so alike.",2,"…Fix, same."],["I'm happy for you",1,"…Mm."],["What's next to fix?",1,"…Dad's boat."]]]]},
  /* when she is yours */
  {id:"cbd_l1",need:G=>rgdL(G,c),x:[
   ["…Sweetheart.",[["Yes. Sweetheart.",2,"…Mm."],["Just one word?",1,"…One word is enough."],["Is something up?",0,"…Try typing it."]]],
   ["Mali told Mum. Mum told all of Chaiya and all of Phuket.",[["Now we're famous.",1,"…The khao yam shop in Phuket asked your name."],["Was your mum happy?",2,"…Mum cried. Mum never cried for me."],["Mali's got a big mouth.",1,"…Very fast."]]],
   ["…Tomorrow, what should I fix for you?",[["You don't have to fix anything.",2,"…No fixing, then what?"],["Fix my chair",1,"…The leg wobbles. Know. Fixed it last night."],["Just sit together",2,"…Hardest thing. But okay."]]]]},
  {id:"cbd_l2",need:G=>rgdL(G,c),x:[
   ["…Today I didn't fix anything. All day.",[["I'm proud of you.",2,"…Hands itchy."],["How did it go?",1,"…Watched the cat. Three hours."],["That's unusual.",0,"…Mm."]]],
   ["The cat's named 'Som'. Fix.",[["Perfect name.",2,"…She fixes me. Not me fixing her."],["Why 'Som'?",1,"…Guess."],["Strange name.",0,"…Not strange."]]],
   ["…Som's sleeping on your pillow. Don't know how she got up there.",[["Let her sleep.",2,"…You don't mind?"],["Shoo her down.",0,"…Won't come down."],["She knows who's important.",2,"…Smart cat."]]]]},
  {id:"cbd_l3",need:G=>rgdL(G,c),x:[
   ["…Tired.",[["Come lean on my shoulder.",2,"...Let's go."],["Rest.",1,"…Resting."],["Tired from what?",1,"…Nothing happened. Just tired. Just saying."]]],
   ["I only say that word to you. Not anyone else.",[["Thanks for telling me.",2,"…Mm."],["You can tell others too.",1,"…Slowly."],["Tell me often.",2,"…Not often. Just right."]]],
   ["…Leaned on your shoulder. Slept ten minutes.",[["You can keep sleeping.",2,"…Your legs have gone numb."],["Is your leg numb?",1,"…Numb. It's fine."],["Awake already?",0,"…Mm."]]]]},
  {id:"cbd_l4",need:G=>rgdL(G,c),x:[
   ["Dad's invited us fishing again. All night this time.",[["I'm in",2,"…Dad will get two life jackets ready. A big one for you."],["All night?",1,"…Fish come out at three a.m."],["I get seasick.",0,"…Seasickness pills. Already bought."]]],
   ["Dad said twelve words to you. More than he says to me in a month.",[["What did your dad say?",1,"…Not telling. Men's secret."],["Your dad's kind.",2,"…Kind. Few words. Like me."],["I didn't count.",0,"…I counted."]]],
   ["…Dad said, 'This one — steady hands.' His highest praise.",[["Then I've passed.",2,"…You passed."],["Steady hands hauling the net.",1,"…Mm."],["Happy.",1,"…I'm happy too."]]]]},
  {id:"cbd_l5",need:G=>rgdL(G,c),x:[
   ["Letter twelve. Written. To you.",[["Can you send it?",2,"…Under your door. Tonight."],["What did it say?",1,"…Read it yourself."],["Is it long?",1,"…Three lines."]]],
   ["…Three lines. Reply three lines. Equal.",[["Already replied.",2,"…Read it. Three times."],["Three lines is hard.",1,"…Hard. Took me three days."],["Can I not reply?",0,"…No."]]],
   ["Your last line — I'll keep it in a steel box. Waterproof.",[["Waterproof, even?",1,"…In case of the sea."],["Keep every one, okay?",2,"…Every one."],["Which line?",1,"…The third line."]]]]},
  {id:"cbd_l6",need:G=>rgdL(G,c),x:[
   ["…If I ever stop fighting, I'll go back to fixing boats with my brother.",[["I'll come help fix things.",2,"…Hold the screwdriver."],["Phuket's far.",1,"…Far. But there's sea."],["That's a long way off, right?",1,"…A long time."]]],
   ["But if you're in Chiang Mai, I'll open a repair shop in Chiang Mai.",[["There are no boats in Chiang Mai.",1,"…Wheelchairs. Bicycles."],["What about your brother?",1,"…My brother said I should choose for myself. First time."],["You don't have to pick yet",2,"…Mm… good."]]],
   ["…Sea or mountains, doesn't matter.",[["What matters is who you're with.",2,"…Mm."],["Mountains are better.",0,"…No sea."],["The South has both.",1,"…There are."]]]]},
  {id:"cbd_vs_mali",need:G=>{const L=(G.cal||[]).filter(x=>(x.a==="mali"&&x.b===c)||(x.a===c&&x.b==="mali"));const x=L[L.length-1];return !!x&&gameWeek(G)-(x.absWeek||0)<=2;},rep:12,x:[
   ["Fought Mali. Mali cried from round one, but never stopped fighting.",[["Mali's got much better.",2,"…Good. Chaiya elbows, like my dad's."],["She cried while fighting?",1,"…Cried and fought, fought and cried."],["Who won?",0,"…Doesn't matter."]]],
   ["After the fight, Mali tied Chaba's shoelaces, saying she was paying her back for when they were kids.",[["That's touching.",2,"…Mm. I cried. A little."],["Mali remembers everything.",1,"…Everything."],["Is it tight enough?",1,"…Tight. Won't come undone."]]],
   ["…Two Chaiya fighters in one camp.",[["Your dad must be proud.",2,"…Dad said three words: 'good, good, good'."],["Spar together more often.",1,"…Once a year. Enough."],["Good",0,"…Mm."]]]]},
  {id:"cbd_moved",need:G=>rgdIn(G,c)&&!!G.region.joined&&G.region.joined[c]!=null&&gameWeek(G)-(+G.region.joined[c]||gameWeek(G))<=6,x:[
   ["New room. Fixed it.",[["The room's brand new.",1,"…The drawer stuck. Not anymore."],["Welcome.",2,"...Mm. Thanks."],["What did you fix?",1,"…Three things. Not telling."]]],
   ["Mali knocks on my door every morning to wake me for a run. I'm already up.",[["Mali's happy you're here.",2,"…Mm. Me too."],["You run together every morning?",1,"…Mali's slow. I wait."],["Doesn't it annoy you?",0,"…No."]]],
   ["…No sea here. But there are people's voices.",[["Is that a fair trade?",1,"…Yes. Some nights."],["Tell me when you miss the sea.",2,"…You'll take me to the sea? …Okay."],["Used to it yet?",1,"…Used to it."]]]]}],
 hearts:{
  30:G=>[{...N("One in the morning, the sound of a screwdriver from the manager's office. Chaba is squatting beside the chair that's wobbled for two months."),bg:"camp_night"},
   S("flustered","…I didn't sneak in. The door wasn't locked."),S("sad","Every time you sit, the chair wobbles and you shift. I can hear it… I don't like the sound of things about to break."),
   {n:"nar",t:"What do you say?",choice:[
    C("\"Why do you have to fix everything before it breaks?\"",3,[S("sad",rgHSeen(G,c,55)?"…You know already. About the sail rope that night.":"…That night, my brother's boat. The old sail rope. I saw it that evening. Didn't tell anyone."),S("sad","…Since then, if I see something about to break, I have to fix it."),N("Chaba tightens the last screw until her hand trembles.")]),
    C("Sit down beside her and hold the torch",3,[N("Chaba works in silence for ten more minutes. The torch beam never wavers."),S("happy","…Steady hands. Good.")])]},
   S("happy","…The chair doesn't wobble now. You can sit.")],
  85:G=>[{...N("Chaba puts an old hardback notebook on the table. The cover says 'Things I've fixed'. Inside is a long list going back to age thirteen."),bg:"dorm_room"},
   N("'Mum's fence · door hinge · Dad's sail · my brother's wheelchair (left wheel) · ...' The latest page has one line unlike the rest."),
   N("'The manager — doesn't need fixing'"),
   S("flustered","…The first one in this book I don't need to fix."),S("sad","Everything in this book, I was scared would break… you, I'm not scared of."),
   {n:"nar",t:"What do you say?",choice:[
    C("Write the next line for her: 'Chaba — doesn't need fixing either'",4,[N("Chaba stares at the line for a long time, then slowly closes the notebook."),S("flustered","…I'm not broken, Chaba?"),S("happy","…Mm. Not broken.")]),
    C("\"If I ever wobble, just tell me\"",4,[S("happy","…Tell you, then fix it together."),S("flustered","Not fixing alone anymore.")])]}]},
 ms:[
  {bg:"camp_day",steps:G=>[N("An afternoon off for the whole camp. Chaba is fixing the same fence for the third time. It doesn't wobble at all."),M("sad","Chaba fixes this fence once a week. I asked and she won't answer."),
   N("You go and stand beside Chaba. She stops."),S("sad","…If I don't fix it, it'll break."),
   {n:"nar",t:"What do you do?",choice:[
    C("Put your hand on the fence and shake it hard to show her",4,[N("The fence doesn't budge at all. Chaba looks at the fence, at your hand, then at the screwdriver in her own."),S("sad","…Not broken."),S("flustered","It isn't broken and I'm still scared… so scared I fix good things.")]),
    C("\"How about trying a day of not fixing anything?\"",4,[S("sad","…No fixing, then what do I do?"),N("You take her to sit under the mango tree. The screwdriver lies in her lap; she grips it all afternoon."),N("At five in the evening, Chaba puts the screwdriver on the ground herself, without anyone telling her to.")])]},
   S("happy",rgdYL(G,c,"…This fence. I won't fix it again until it really breaks. Promise.","…This fence. I won't fix it again. I'll try."))]},
  {bg:"night_south",steps:G=>[N("After the hardest five-round fight of the year, Chaba sits in the locker room, hand wraps still on, head against the wall."),
   N("Officials, the MC, reporters — everyone asks the same thing: 'Tired?' Chaba answers 'no' every time."),
   N("When everyone's gone and only you remain, Chaba still says nothing."),
   {n:"nar",t:"What do you do?",choice:[
    C("Don't ask. Just sit down and undo her hand wraps",4,[N("You unwind her left hand wrap slowly, round after round. Chaba looks at her own swollen red hand."),S("sad","…Tired."),N("One word, the quietest you've ever heard."),S("sad","Over ten years I never said it… Mum didn't, so I didn't.")]),
    C("\"Today nobody needs an answer anymore\"",4,[S("sad","…Then, tired."),S("sad","Tired since I was thirteen… never told anyone.")])]},
   N("Chaba falls asleep on your shoulder in the locker room, her right hand wrap still half on."),
   S("flustered","(waking) …I fell asleep? Don't tell anyone.")]},
  {bg:"camp",steps:G=>[N("One morning the stray cat isn't waiting outside Chaba's room. Chaba searches the whole camp three times."),
   N("She finds it breathing faintly under a water tank behind the kitchen, its back leg swollen."),S("sad","…I don't know how to fix this."),
   N("The vet clinic in town. The vet says the leg needs surgery and someone has to look after her for at least two months."),
   {n:"npc",who:"Vet",t:"If there's no owner, we can pass her on to a foundation."},
   S("sad","…I've never looked after anything. I don't know if I can. If she dies…"),
   {n:"nar",t:"What do you say?",choice:[
    C("\"Keeping a pet isn't fixing. It's just living together\"",4,[S("sad","…Just living together."),N("Chaba signs in the 'owner' box in small, neat handwriting."),S("flustered","Her name… 'Som'. Fix."),S("happy","I don't fix her. She fixes me.")]),
    C("\"The camp will help look after her — everyone\"",4,[M("happy","Mali will give it the medicine herself! Phi Kati will play with it!"),S("happy","…Then, I'll keep her."),S("flustered","Her name's 'Som'… don't ask.")])]},
   S("happy","…Two months, Som walks now. Just a little limp. Like my brother.")]},
  {bg:"phuket_beach",steps:G=>[N("Phuket. Chaba's brother stands on two crutches outside his boat-repair shop, grinning just like in the photos she's described."),
   BR("Chaba! Next month I'm walking to watch you fight in Chiang Mai. On my own, from the door to my seat — thirty steps. I counted."),
   S("sad","…No. No need. Come in the wheelchair. I'll push."),BR("No! I've been practising for three months."),
   S("sad","If you fall in front of the crowd… I won't be able to fight."),
   {n:"nar",t:"The siblings turn to look at you.",choice:[
    C("\"Let him walk. If he falls, he gets up himself, and Chaba keeps fighting\"",4,[BR("See! The manager gets it."),S("sad","…Hardest thing. Not helping."),BR("You've been worrying about me for over ten years. Let me worry about myself for once.")]),
    C("\"The camp will build a walkway with a handrail all thirty steps\"",4,[BR("…A rail's fine. But I won't hold it unless I fall."),S("happy","…I'll fix the rail myself. This rail I can fix.")])]},
   N("The next month, fight night in Chiang Mai. Her brother walks thirty steps from the door to his seat, wobbles once at step twenty-two, and stays on his feet. The whole stadium applauds."),
   S("happy","…I saw from the corner. I didn't cry… I did.")]},
  {bg:"mali_home",steps:G=>[N("Chaiya. The old house next to Mali's belongs to someone else now, but the hibiscus out front is still there, covered in red flowers."),
   M("happy","This is the tree! Chaba picked a flower for me every day, and then one day she was gone…"),
   N("Chaba takes eleven old envelopes from her bag and hands them all to Mali, then pulls out a twelfth, still unsealed."),
   S("sad","…Letter twelve isn't to Mali. It's to me at thirteen, the night we moved."),
   {n:"nar",t:"Chaba hands you the envelope to read aloud.",choice:[
    C("Read it aloud slowly",4,[N("'Chaba, it wasn't your fault you didn't say goodbye to Mali. You were thirteen, your brother had just capsized. It wasn't your fault you didn't mention the sail rope. You saw an old rope, not a storm.'"),M("sad","…Chaba."),S("sad","…Not my fault."),N("Mali hugs Chaba under the hibiscus tree. They both cry; nobody tells them to stop.")]),
    C("\"Mali should read it\"",4,[M("sad","(reading, voice shaking) 'Chaba, it wasn't your fault…'"),N("Mali can't finish the sentence. She hugs the girl from next door tight."),S("sad","…Not my fault. It wasn't my fault.")])]},
   S("happy","…Hibiscus. One for Mali. One for you.")]},
  {bg:"andaman",steps:G=>[N("The Andaman Sea under a full moon. Chaba stands at the water's edge, the sea touching only her ankles. She's been standing like this for ten minutes."),
   S("sad","…I can sail, oil gloves, fix anything… but I can't go into the sea. Not since that night."),
   S("flustered","Tonight… I'll try. If you're standing here."),
   {n:"nar",t:"What do you do?",choice:[
    C("Wade in to your waist first, then hold out your hand",4,[N("Chaba holds your hand and wades in step by step — knee, waist, chest. She squeezes so hard it hurts."),N("Then she lets go and leans back, floating, eyes on the moon."),S("sad","…I can float. I still remember."),S("happy","The sea. It isn't that night anymore.")]),
    C("\"No rush. Let's just stand here together first\"",4,[N("You stand in the shallows while a hundred waves come and go. On the hundred and first, Chaba steps in on her own."),N("She swims out ten metres, then turns back and waves."),S("happy","…Still a better swimmer than Mali.")])]},
   S("flustered","Don't tell anyone… you can tell my brother. He'll cry.")]},
  {bg:"ring",steps:G=>[N("The night before a big fight, Chaba's brother calls. She puts him on speaker so you can hear."),
   BR("Chaba, I only ask one thing. Tomorrow's fight, don't fight for me. You've been fighting for me for over ten years. I can walk now. I can fix boats now."),
   BR("Fight for yourself for once. Fight because you love it, not because my legs are bad."),
   S("sad","…I don't know how to fight for myself."),
   {n:"nar",t:"Chaba turns to you.",choice:[
    C("\"Tomorrow I'll be in your corner. Fight the first round to find out what you like about boxing\"",5,[S("sad","…What I like?"),S("flustered","I like it when the elbow lands on the beat, like a wave hitting the shore… I like that moment.")]),
    C("\"Ask yourself why you still fight, if you don't have to fight for anyone else\"",5,[S("sad","…Because the ring is the only place I don't have to fix anything. I just fight."),S("happy","…Fighting because I like it.")])]},
   N("Fight night. Her brother stands in the corner beside you, crutches against the ropes. Chaba fights five full rounds; every elbow lands on rhythm like waves reaching the shore."),
   N("At the final bell, Chaba doesn't look to her brother first. She raises her hand, looks at the sky through the stadium roof, and smiles."),
   S("happy","…This time, I fought for me."),
   S("flustered",rgdYL(G,c,"…And a little bit for the one I don't need to fix.","…Thanks for being in my corner.")),N("(All seven chapters of Chaba's story are complete)")]}],
 fest:[
  ["sports","sportsday",G=>[N("District sports day. Mali has dragged Chaba into the tug-of-war. She stands at the back of the line looking like she's about to fight a title bout."),
   S("flustered","…Never played."),
   {n:"nar",t:"The tug-of-war final.",choice:[
    C("Stand behind Chaba and pull together",4,[N("Chaba hauls in rhythm like pulling a net — a 'hup' every two seconds. The whole line pulls to her beat and pink wins easily."),S("happy","…Like hauling nets with Dad. Fun.")]),
    C("Cheer from the sidelines as loud as you can",3,[N("Chaba glances at you once when the rope is tightest, then pulls until the other team falls over in a heap."),M("happy","Chaba won because you cheered, manager~!"),S("flustered","…No… yes.")])]}]],
  ["loy","loy_night",G=>[N("Loy Krathong night. Chaba builds a krathong from coconut husk like they do in Chaiya — sturdy enough to float to the Gulf of Thailand."),
   S("happy","…As a kid I thought krathong lights were shooting stars. I still do."),
   {n:"nar",t:"What will you wish for?",choice:[
    C("\"I wish Chaba never has to fix anything again\"",4,[S("flustered","…Strange wish."),S("happy","…But good. I wish the same.")]),
    C("Float the krathong together and count the drifting lights like shooting stars",4,[N("You count a hundred and thirty-seven lights. Chaba doesn't miscount a single one."),S("happy","…A hundred and thirty-seven. That's a hundred and thirty-seven wishes.")])]}]],
  ["newyear","newyear",G=>[N("New Year's Eve. Chaba takes you up onto the camp roof — where she climbed to tie ropes during the storm."),
   S("happy","…From here you can see the whole city's fireworks. Nobody knows."),
   {n:"nar",t:"Three… two… one…",choice:[
    C("\"Happy New Year, Chaba\"",4,[S("flustered","…Happy New Year."),S("happy","This year… thirty-one words a day.")]),
    C("Hand her a blanket and lean on each other",4,[N("Chaba leans on your shoulder from the first firework to the last without a word."),S("happy","…New Year. No need to talk.")])]}]],
  ["songkran","songkran",G=>[N("Songkran. Chaba flies you to Phuket. Her father, mother and brother wait at the boat-repair shop with three water bowls lined up."),
   S("happy","…We pour for Mum and Dad, then my brother. He asks us to pour over his head too — says it's cool."),
   {n:"npc",who:"Chaba's father",t:"…Steady hands. Good."},BR("That's all the praise Dad gives in a whole year. You've had it twice."),
   {n:"nar",t:"What do you do?",choice:[
    C("Pour water over Chaba's father's hands, steady with both hands",4,[{n:"npc",who:"Chaba's father",t:"…Good. Good."},S("happy","…Two words. Dad praised you twice.")]),
    C("Play Songkran with her brother outside the shop",4,[N("Her brother fires water from his chair outside the shop with perfect aim. Chaba fires back. Their mother laughs so hard she has to sit."),BR("My sister's laughing! Do you see, manager?"),S("flustered","…I wasn't laughing.")])]}]]],
 anniv:[
  [13,"camp_night",G=>[N("Three months. Chaba slips an envelope under your door. No letter inside — just one small screw."),
   S("flustered","(the next morning) …The chair screw. The one from that night. Keep it."),S("happy","…Three months. Not loose.")]],
  [26,"food",G=>[N("Half a year. Chaba lays out a full table of khao yam — budu from her mother's jar, nine kinds of greens she went out to buy at five a.m."),
   S("happy","…Mum's khao yam. She made it for Dad on their half-year anniversary, she says."),
   {n:"nar",t:"How does the khao yam taste?",choice:[C("\"So roi\"",4,[S("flustered","…Your Southern's getting clear. Mum will like that.")]),C("Clean the plate and ask for the recipe",3,[S("happy","…Mum's recipe. I don't tell anyone… I'm telling you.")])]}]],
  [52,"andaman",G=>[N("One year. Chaba rents a small sailboat in Phang Nga Bay. Perfect wind, calm sea."),
   N("In the middle of the bay she drops the sail, lets the boat drift, then dives in and swims a lap around it."),
   S("happy","…One year. The sea isn't scary anymore."),S("flustered","Coming in? …I'll hold on to you."),
   {n:"nar",t:"What do you do?",choice:[C("Jump in and swim with her",4,[N("You both float on your backs beside the boat, looking at the sky. Chaba holds your hand the whole time."),S("happy","…Good.")]),C("Stay on the boat and hold the sail line steady",4,[S("happy","…Steady hands, steady sail. I can swim far."),N("Chaba swims three laps around the boat, turning each time to check you're still there.")])]}]]],
 cards:{
  rgd_cb_n:{r:"N",t:"The Fence That Doesn't Wobble",hint:"Read Chaba's first chapter",bg:"camp_day",need:G=>!!G.seen.rgd_chaba_ms_0,steps:[N("The fence behind the camp has a small note taped to it in Chaba's writing: 'Don't fix. Not until it really breaks.'"),S("flustered","…Mali already took a photo and sent it to the whole camp.")]},
  rgd_cb_r1:{r:"R",t:"Tired",hint:"Chaba says \"tired\" for the first time",bg:"night_south",need:G=>!!G.seen.rgd_chaba_ms_1,steps:[N("The locker room after the fight. Chaba asleep against your shoulder, her right hand wrap only half undone."),S("flustered","…No photos.")]},
  rgd_cb_r2:{r:"R",t:"A Cat Named Som",hint:"Chaba adopts the stray cat",bg:"camp",need:G=>!!G.seen.rgd_chaba_ms_2,steps:[N("A calico cat with a slight limp in her back leg sleeps on Chaba's lap on the dorm balcony. She hasn't moved for an hour."),S("happy","…Som's asleep. Don't wake her.")]},
  rgd_cb_sr:{r:"SR",t:"Thirty Steps",hint:"Chaba's brother walks to watch her fight",bg:"ring",need:G=>!!G.seen.rgd_chaba_ms_3,steps:[N("The walkway from the stadium door to the front row. Chaba's brother walks on crutches; at step thirty he turns and gives his sister in the ring a thumbs-up."),BR("Thirty steps! I counted them myself!"),S("happy","…I counted too.")]},
  rgd_cb_ssr:{r:"SSR",t:"Chaba Fights for Chaba",hint:"Chaba's last chapter",bg:"ring",need:G=>!!G.seen.rgd_chaba_ms_6,steps:[N("The final bell. Chaba raises her hand and looks up at the stadium roof, smiling wider than anyone has ever seen. Her brother leans on his crutches against the red corner ropes."),S("happy","…This time, I fought for me."),BR("See! My sister can smile!")]}}});}

/* v1.91.235 (Man): อลิเซีย — famous for her face, works harder than anyone so people remember her fists. Her arc: four hundred
   unposted 2 a.m. clips, the torn hand wraps from the Lopburi market, firing the manager who told her to smile, Rin and the Lopburi
   line, her mother's own unfinished dream, smiling only when she means it, and a channel of her own: "fists, not face".
   Polite central Thai, slipping into English when flustered. */
{const c="alicia",A=rgdS(c),N=rgdN,C=(t,n,then)=>rgdC(c,t,n,then),R=(f,t)=>({n:"rin",f,t}),MOM=t=>({n:"npc",who:"Alicia's mother",t});
rgdRegister(c,{
 chats:[
  {id:"ald_clips",x:[
   ["It's two a.m. and I'm still editing training clips. Not insomnia. Just… working.",[["What clip?",1,"This morning's kick practice, cut so you can see the hip turn clearly… I'm not going to post it."],["You can sleep now.",1,"Five more minutes. …Ten."],["Send it to me.",2,"…Sent. Watch alone. Don't forward it."]]],
   ["I have over four hundred clips like this on my phone. Never posted one.",[["Why not post them?",2,"…Because every time I post, the comments talk about my face, not my kick."],["Four hundred is a lot.",1,"Four hundred and seventeen. I counted yesterday."],["Keeping them for yourself is nice too.",0,"…True."]]],
   ["The clip I sent… is the kick okay? Asking like a coach, not a fan.",[["Your hip turn is beautiful.",2,"…That's what I wanted to hear."],["Good",1,"Very good how? Be specific."],["Cute",0,"…I asked about the kick, not about cute."]]]]},
  {id:"ald_wraps",x:[
   ["These hand wraps are half torn, but I bring them to every fight.",[["Your first pair?",2,"…Yes. I bought them myself at fifteen with money from singing at the Lopburi market."],["Buy new ones?",0,"I have new ones. This pair isn't for using."],["Sounds like there's a lot of stories.",1,"Plenty. I'll tell you sometime."]]],
   ["At fifteen I sang by the monkey stall at the Phra Kan shrine. Three hundred baht a day.",[["Did the monkeys steal your money?",1,"They did! Snatched my money box twice, haha."],["You've sung since you were a kid.",2,"I sang because I wanted to buy hand wraps. I never wanted to be a singer."],["You're good.",0,"…Thank you."]]],
   ["Funny, isn't it? I sang so I could box, and now the label wants me to quit boxing to sing.",[["You can choose both.",2,"…I'm learning that I can choose."],["That's darkly funny.",1,"Very dark."],["Singing pays better.",0,"…I didn't ask about income."]]]]},
  {id:"ald_smile",x:[
   ["Today the shoot team told me to smile forty times. I counted.",[["How many times did you smile?",1,"Zero real smiles. Forty fake ones."],["If you don't want to smile, don't.",2,"…Nobody's ever said that to me on a shoot."],["You have a lovely smile.",0,"…Yes. That's exactly the problem."]]],
   ["People say I don't smile much, even though I smile in the ring every time I win.",[["A winning smile is a real smile.",2,"…Yes. Nobody can order a smile like that."],["Smiling often is nice.",0,"…No."],["They don't watch boxing.",1,"They don't. Only photos."]]],
   ["…At your camp, nobody's told me to smile once. Strange.",[["Because you smile on your own anyway.",2,"…Do I? When? That's not true."],["This isn't a film set.",1,"…Yes. This is a place to train."],["Give me a smile.",0,"…That's exactly what I don't like."]]]]},
  {id:"ald_manager",x:[
   ["The label sent next month's schedule: twelve days of shoots, three of training. Mint forwarded it with three apology stickers.",[["Can't you swap them?",2,"…That's exactly what I'm about to ask him. Cheer me on a bit."],["Lots of work is good.",0,"Too much. Not good."],["Tell him no.",1,"I did. The label said we'd talk later."]]],
   ["Mr. Krit used to call clause 14.3 \"industry standard\"… now I read every contract myself.",[["You've got so much better",2,"…Rin taught me. She charges tuition in palace desserts."],["Can you manage it?",1,"I can. Slowly, but nobody can fool me anymore."],["Mint could read them",0,"Mint reads them and cries. The print's too small."]]],
   ["If the label won't cut the shoots, I'll have to negotiate myself. Can I do that?",[["You can. And Rin can help.",2,"…Rin charges in royal Thai sweets. Seems fair."],["The camp can help.",2,"…Thank you. I didn't ask for help, I was just asking."],["That's hard.",0,"…I know."]]]]},
  {id:"ald_rin",x:[
   ["Rin says my left is 0.04 seconds slower than my right. She measured it with her phone camera.",[["Rin's very detailed.",1,"Scarily detailed."],["Can you fix it?",2,"Fixable. I did three hundred extra lefts… don't tell Rin I listened."],["0.04 is tiny.",0,"In the ring it's punch lands or punch doesn't."]]],
   ["Two from Lopburi in one camp. I use feel, Rin uses numbers.",[["Together you're the best.",2,"…Rin would say 'statistically'. Yes."],["Who's more right?",0,"Neither of us is right. You need both."],["Do you argue often?",1,"Every day. But we both get better after we argue."]]],
   ["Today Rin admitted my low kick is unpredictable. She said it like an insult, but I know it's a compliment.",[["From Rin, that's the highest praise.",2,"…Yes. I've written it down."],["Rin's hard to impress.",1,"Harder than Coach Daeng."],["Insult or compliment?",0,"Praising! Can't you tell?"]]]]},
  {id:"ald_mom",x:[
   ["Mum called to say she watches my training lives every day. She's watched through a screen for ten years.",[["Your mum has never watched live?",2,"…Mum says she's afraid of distracting me. I think she's afraid of seeing me hurt."],["Your mum must be proud.",1,"…Mum doesn't say much. She just watches."],["Nice that someone watches every day.",1,"It's nice. But I want Mum ringside once."]]],
   ["Mum was a backup dancer at concerts when she was young. She never got to stand at the front.",[["You've stood at the front for her.",2,"…I never thought of it like that. Mum never said."],["Is your mum a good dancer?",1,"Better than me. I've heard people say."],["So she pushed you?",1,"…No. Mum never pushed. She just stood and watched."]]],
   ["If I invite Mum to watch a fight, will she come?",[["Try inviting her.",2,"…I'll try. If she comes, you have to sit next to her."],["She'll come.",1,"…I hope so."],["Your mum watching the live is enough.",0,"…Not enough."]]]]},
  {id:"ald_desserts",x:[
   ["Royal Thai sweets from an old shop near Talat Noi. I bought some for the whole camp.",[["You like Thai sweets?",1,"I do. You have to make them with care, no shortcuts. Like boxing."],["Thanks",2,"…Your luk chup — I picked the colours myself."],["Too sweet?",0,"…Not too sweet. Just right."]]],
   ["As an idol, the team banned sweets — afraid I'd get fat. So I ate them secretly in the bathroom.",[["Now you can eat all you want.",2,"…Yes. I fight in a weight class that can eat sweets, haha."],["You hid in the bathroom?",1,"A five-star hotel bathroom. At least it was fancy."],["Poor thing.",1,"…Don't pity me. Sweets taste better when you sneak them."]]],
   ["Auntie Daeng asked for my luk chup recipe. I don't have one. I'm just good at buying.",[["Then let's learn together.",2,"…Learn to make sweets? With you? …Okay. Not excited, though."],["Being good at buying is a skill.",1,"It's an important skill."],["Auntie Daeng will be disappointed.",0,"…I'll buy more for Auntie Daeng."]]]]},
  {id:"ald_boat",x:[
   ["Tonight, another boat ride round the island city. Nobody filming, nobody live.",[["Can I come too?",2,"…I've already booked two seats. Not booked just in case — I just booked two."],["It's fun.",1,"Peaceful. Not fun."],["Do you go often?",1,"Whenever I want to disappear from the screen."]]],
   ["On the boat I don't have to be Alicia. I can be anyone.",[["Then who are you tonight?",2,"…The Lopburi kid who sang by the monkey stall."],["Just be yourself.",2,"…What kind of myself? I'm still looking."],["You don't have to be anyone.",1,"…That's nice."]]],
   ["The boatman didn't recognise me. He said I looked a bit like some celebrity.",[["What did you say?",1,"I said I'm a boxer. He said I don't look like one, haha."],["Nice that nobody recognised you.",2,"…Good. Very good."],["Just tell him.",0,"No."]]]]},
  {id:"ald_song",x:[
   ["That song I chose myself back then — I've kept writing it. Haven't told anyone.",[["Sing me some.",2,"…Just the first verse. I've sent a voice note. Don't play it loud."],["What's the song about?",1,"It's about hands, not faces."],["Will you release it?",1,"Not yet. I'm not ready."]]],
   ["The label says this song won't sell. There's no hook for people to dance to.",[["It doesn't have to sell.",2,"…Just sing for the people who want to listen, right?"],["Add a hook.",0,"…No."],["The label won't understand.",1,"They haven't understood since year one."]]],
   ["There's no last verse yet. I've written and erased it for two months.",[["No need to hurry.",2,"…The last verse has to be the truest. That's why it's hard."],["Want help thinking?",1,"…No. This song has to be mine."],["Just write anything.",0,"…I can't."]]]]},
  {id:"ald_lopburi",x:[
   ["The old gym in Lopburi is closing. Uncle Mat is seventy-five now.",[["Who's Uncle Mat?",2,"My first teacher. The only one who told me at fifteen, 'A pretty face won't help when you get punched.'"],["Shall we visit?",2,"…Let's go. I'll bring him sweets."],["Lots of old gyms are closing.",0,"…Yes."]]],
   ["Uncle Mat is the only person who's never taken a photo with me, even now I'm famous.",[["Because he sees you as a fighter.",2,"…Yes. I only just understood."],["That's unusual.",1,"Uncle doesn't have a phone."],["That's a shame.",0,"No regrets."]]],
   ["If the gym closes, I'll buy the gym's sign to keep.",[["Buy the whole gym?",2,"…You're joking, right? I'm thinking seriously."],["A sign means something too.",1,"A wooden sign. Hand-painted."],["Why keep it?",0,"…Because I want to keep it."]]]]},
  {id:"ald_words",x:[
   ["Have you noticed I mix in English when I'm flustered?",[["Noticed from the start.",2,"…Oh no. From the very start?"],["Never noticed.",0,"…Good."],["Cute",1,"I'm not trying to be cute!"]]],
   ["As an idol, the team made me speak English on lives to seem international. Now it slips out when I'm flustered.",[["It's a handy flustered signal.",2,"…Then you'd catch me every time. Not fair."],["Can you stop?",1,"I'm trying."],["That's funny",0,"…"]]],
   ["Today I spoke only Thai with you all day. That means I wasn't flustered at all.",[["Really?",1,"Really… totally."],["One slipped out just now.",2,"…That doesn't count!"],["Great job",1,"Thank— thank you."]]]]},
  {id:"ald_fans",x:[
   ["A fan wrote to say they've stopped supporting me because I cut my hair short.",[["Are you sad?",1,"…A little. They'd cheered for five years."],["Short hair suits boxing.",2,"It does. No tying it back, nothing to grab."],["Why did you cut it?",0,"…Because I wanted to."]]],
   ["But someone else wrote saying she started boxing because she watched my fight. She's thirteen.",[["That's the fan who matters.",2,"…Yes. I wrote that kid back. Two pages."],["I'm happy for you",1,"I'm so happy."],["Thirteen is still young.",0,"I started at fifteen. Not that young."]]],
   ["I want lots of fans like that kid, more than people who like my long hair.",[["It'll happen.",2,"…Thank you. I'll make it happen."],["You can have both kinds.",1,"Sure, but I'd choose the first kind."],["People who like long hair are fine too.",0,"…"]]]]},
  {id:"ald_late",x:[
   ["Can't sleep. Not because I miss anyone. Because of coffee.",[["How many coffees?",1,"One. At nine a.m.… the coffee probably isn't why."],["Then let's talk till you're sleepy.",2,"…Okay. Let's talk about anything that isn't me."],["You can sleep now.",0,"I told you, I can't sleep."]]],
   ["Tell me about you. I don't know anything about you except camp stuff.",[["I like fried rice late at night.",1,"…Noted. Not written down — remembered."],["As a kid I wanted to be a footballer.",2,"What position? …I won't tease."],["There's nothing worth telling.",0,"Of course there is."]]],
   ["…I'm sleepy now. Thanks for talking. I didn't talk because I was lonely.",[["Got it. Sweet dreams.",2,"…Sweet dreams."],["It's okay to be lonely.",2,"…A little. Good night."],["Bye",0,"Bye."]]]]},
  {id:"ald_stage",x:[
   ["What's the difference between a concert stage and a boxing ring — people always ask.",[["What do you answer?",1,"At a concert, the audience wants me pretty. In the ring, my opponent wants me down. I prefer the second."],["The ring is more real.",2,"…Yes. In the ring nobody pretends."],["Concerts are more fun.",0,"…For the audience, maybe."]]],
   ["But before the last song, when the lights go out for one second — I love that moment.",[["Why?",2,"Because nobody can see my face… one second where I'm just a voice."],["Nice and dark.",1,"It's nice and dark."],["That's unusual.",0,"…"]]],
   ["Next concert, I'll make the blackout longer and sing a song I wrote myself.",[["I'll definitely be there.",2,"…Stand in the same spot. I'll find you."],["Did the label agree?",1,"They didn't. I'm doing it anyway."],["Good",1,"…Thank you."]]]]},
  /* when she is yours */
  {id:"ald_l1",need:G=>rgdL(G,c),x:[
   ["I changed my LINE profile picture to a photo of hands, not my face. Whoever asks, I won't say whose.",[["Whose hands?",2,"…The hands that hold pads for me. Why ask? You know."],["Why a photo of hands?",1,"Because there are plenty of photos of my face online already."],["Nice photo.",1,"…Thank you."]]],
   ["A reporter asked today if I have a boyfriend. I said, 'That's not about boxing.'",[["Great answer.",2,"…But I smiled while answering, so the reporters knew."],["You can just tell them.",1,"Not yet. It'd become content."],["Don't tell anyone.",1,"Not telling… but smiling."]]],
   ["…Nothing. I just wanted to message you. You don't have to reply.",[["Replying anyway.",2,"…I knew you would."],["Missed you too.",2,"…I didn't ask. But that's nice."],["OK",0,"…That's all you're replying?"]]]]},
  {id:"ald_l2",need:G=>rgdL(G,c),x:[
   ["I wrote my label a new contract. Not one 'forever' in it.",[["I'm proud of you.",2,"…Rin helped read, you cheered, I wrote it. Good team."],["Did the label agree?",1,"They agreed. I threatened to go to another label, haha."],["Read it to me.",1,"Twelve pages. I could read it to you before bed."]]],
   ["The label wanted one change: a live once a month. I think that's fair.",[["You could do the live while training.",2,"…A live of me wrapping my hands. No music, no make-up. The label will get a headache."],["Isn't that giving in too easily?",1,"I got every clause I wanted. Giving one up costs nothing."],["Good",0,"…Okay."]]],
   ["Rin says I read contracts faster now. Three nights down to one.",[["You really have improved.",2,"…Still using the same red pen."],["Rin helps a lot",1,"She does. But I found the last clause myself."],["One night's still a late night",0,"…Two a.m. Same as always."]]]]},
  {id:"ald_l3",need:G=>rgdL(G,c),x:[
   ["Mum's asking what you can eat. She'll cook for you. She's never cooked for anyone I've brought before.",[["I eat anything.",1,"…She'll really make everything. Be warned."],["I most want to try her cooking.",2,"…If Mum heard that she'd cry. She's a quiet crier."],["She doesn't have to",0,"Mum wants to go to the trouble."]]],
   ["When I was little, Mum made me omelette rice every day before I went to sing at the market.",[["I'd love your mum's omelette.",2,"…I'll tell Mum. She'll load it with minced pork like when I was little."],["Your mum takes good care of you.",1,"She does. Quietly."],["Just ordinary omelette rice.",0,"…It's not ordinary."]]],
   ["I've never taken anyone home. You're the first. Not saying that to make you nervous.",[["Still nervous.",2,"…Me too."],["What an honour.",1,"…Too formal."],["Where's your home?",1,"Lopburi. Near the Phra Kan shrine. Watch out for monkeys."]]]]},
  {id:"ald_l4",need:G=>rgdL(G,c),x:[
   ["The last verse of the song I'm writing — I finally finished it.",[["Can I hear it?",2,"…You'll hear it with everyone else at the concert. I'll sing it for the first time there."],["What did it say?",1,"Not telling. You have to listen."],["Congratulations.",1,"…Thank you."]]],
   ["That verse is about someone who saw my hands before my face.",[["I know who it's about.",2,"…Don't say it out loud. I'm already embarrassed."],["That's touching.",1,"I haven't even heard it yet!"],["Who?",0,"…Are you serious?"]]],
   ["Next concert, stand in the same spot. When the lights go out, I'll sing that verse.",[["Same spot, for sure.",2,"…I won't point anymore. I'll just sing."],["Bring a light stick in your colour",1,"…Wave it in time like before."],["What if I can't make it?",0,"…You have to."]]]]},
  {id:"ald_l5",need:G=>rgdL(G,c),x:[
   ["Today I smiled in a photo without anyone telling me to. The photographer was shocked.",[["What made you smile?",2,"…Because you were pulling a weird face behind the camera. Don't do that again… you can."],["Did the photo come out nice?",1,"It's pretty. But I like it because it's real."],["Smile often.",0,"…No ordering, please."]]],
   ["People in the comments say I look happy in this photo. Not one says pretty.",[["The best ever.",2,"…Yes. The best I've ever posted."],["You look beautiful too.",1,"…No need to say so. I don't need it… a little."],["People have changed.",1,"I changed. People followed."]]],
   ["I'll post photos like this again, if I have reasons to smile.",[["Then I'll take them",2,"…Take them when I'm not looking. Otherwise they're not real."],["Whatever you like.",1,"It is"],["Post every day.",0,"No."]]]]},
  {id:"ald_l6",need:G=>rgdL(G,c),x:[
   ["My birthday falls when the Lopburi sunflowers bloom. Every year the team takes me to shoot in the fields, but I've never really looked at them.",[["Let's just go and look this year",2,"…Not a single photo. Promise."],["Must be beautiful",1,"It is. In photos."],["Photos are nice, though",0,"…Okay."]]],
   ["When I was little, Mum bought me one sunflower every birthday. She said it turns to the sun the way I turn to the stage.",[["What do you turn to now?",2,"…Not telling. You already know."],["Your mum was right",1,"She's always right. It's annoying."],["Sunflowers are pretty",0,"It is"]]],
   ["This year I want the fifteenth, all day. No work, no training. Just you.",[["Sure. Booked.",2,"…I booked it first. Three months ago."],["One hour of training?",0,"…No."],["Where shall we go?",1,"The sunflower fields. Before dawn, before the crowds."]]]]},
  {id:"ald_vs_rin",need:G=>{const L=(G.cal||[]).filter(x=>(x.a==="rin"&&x.b===c)||(x.a===c&&x.b==="rin"));const x=L[L.length-1];return !!x&&gameWeek(G)-(x.absWeek||0)<=2;},rep:12,x:[
   ["Fought Rin. Rin read eighty percent of me; the other twenty I confused her.",[["That twenty is what makes you you.",2,"…Yes. Rin said the same, in statistics."],["Was it fun?",1,"Fun. More tiring for the brain than the body."],["Who won?",0,"…Does it matter?"]]],
   ["After the fight Rin handed me a sheet — a graph of my movement over all five rounds.",[["Rin gives presents the Rin way.",2,"…Yes. The best present this year."],["Can you read the graph?",1,"I can. I retreat to the left too much."],["That's unusual",0,"…It's not strange."]]],
   ["Two from Lopburi in one camp. Your teachers must be proud.",[["Of course",2,"…I'll send the graph to Uncle Mat. He won't be able to read it, haha."],["Spar together often.",1,"Every Wednesday."],["Good",0,"…Okay."]]]]},
  {id:"ald_moved",need:G=>rgdIn(G,c)&&!!G.region.joined&&G.region.joined[c]!=null&&gameWeek(G)-(+G.region.joined[c]||gameWeek(G))<=6,x:[
   ["The new room doesn't have a big mirror. I like that.",[["Why do you like that?",2,"…Because I don't have to look at my face all the time."],["Want me to buy you a mirror?",0,"No need!"],["Isn't the room small?",1,"Ten times smaller than the condo, but warmer."]]],
   ["First night: Fah asked for a selfie, Kati for an autograph, Rin for my height data.",[["Everyone's excited.",2,"…I gave them everything except my weight."],["Annoying?",1,"No. It's nice. Nobody asks me to smile."],["You really are famous.",0,"…Here I don't have to be famous."]]],
   ["Auntie Daeng gives me more rice than anyone. She says I'm too skinny.",[["Auntie Daeng cares.",2,"…Nobody's ever worried I'm too thin. Everyone worries I'll get fat."],["Eat it all.",1,"Finished it all. And asked for more."],["Auntie Daeng gives everyone a lot.",1,"…Let me think I'm special."]]]]}],
 hearts:{
  30:G=>[{...N("2:15 a.m. Your phone buzzes. Alicia has sent a clip with no message — thirty seconds of kicks, no make-up, no music."),bg:"camp_night"},
   N("Five minutes later a message follows: 'Sent by mistake.' A minute after that: 'Not by mistake.'"),
   A("flustered","(calling) …Clip four hundred and eighteen. I wanted someone to watch it. Just one person."),
   A("sad","Everyone who watches my clips looks at my face first. I want to know if anyone looks at my kick first."),
   {n:"nar",t:"What do you say?",choice:[
    C("\"At second twelve, your hips turn a little slower than on the first kick\"",3,[A("flustered","…You really watched the kick."),A("happy","At second twelve I was tired. Nobody's ever caught that. Thank you.")]),
    C("\"I've watched it three times and haven't looked at your face yet\"",3,[A("flustered","…Liar."),A("happy","But it's a lie I want to believe.")])]},
   A("happy","…Clip number 419, tomorrow. I'll send it.")],
  85:G=>[{...N("Alicia sets a stack of paper on the table. The heading reads 'CONTRACT'. She has already signed; the other box is empty."),bg:"rooftop"},
   A("flustered","It's not a real contract. Joking… half joking."),
   N("Clause 1: Nobody has to smile if they don't want to · Clause 2: Look at the hands before the face · Clause 3: No 'forever' · Clause 4: But 'every day', auto-renewing"),
   A("flustered","Clause four… I wrote it at two a.m. Rin says legally it's 'forever' in disguise."),
   {n:"nar",t:"What do you do?",choice:[
    C("Sign in the empty box",4,[A("happy","…You actually signed."),A("flustered","I'll keep it in the same bag as my first hand wraps.")]),
    C("\"Add clause 5: every 15 December belongs to Alicia alone\"",4,[A("flustered","…You remember that day every year."),A("happy","Added. Clause five, in your handwriting.")])]}]},
 ms:[
  {bg:"dorm_room",steps:G=>[N("Half past two in the morning. Alicia opens her laptop: a folder called 'Not posting', four hundred and seventeen clips in date order, going back three years."),
   A("sad","I edit every clip myself so you can see the hips, the feet, the guard… but every time I go to post, I think about the comments."),
   A("sad","'So pretty' 'Single?' 'Why box, what a waste of a face'… not one person talks about the kick."),
   {n:"nar",t:"What do you do?",choice:[
    C("\"Post one clip, the one you're proudest of, and turn comments off for now\"",4,[A("flustered","…You can turn comments off? I didn't know."),N("Alicia picks a thirty-second low-kick clip — no music, no make-up — captions it 'Low kick, rep 300', and presses post with a shaking hand."),N("By morning it has more shares than any of her idol clips. Coaches from several camps share it with the note 'Watch the hips.'")]),
    C("\"Post it, and let's read the comments together\"",4,[N("The clip goes up at 3:05 a.m. For the first ten minutes, comments about her face still come — then suddenly one: 'Lopburi-style hip turn. Who's your teacher?'"),A("happy","…The first person to ask about boxing. I'll answer only this one.")])]},
   A("happy",rgdYL(G,c,"…I'll send you the next clip before I post it. Check my hips for me.","…Thank you for watching my kicks before my face."))]},
  {bg:"lopburi_monkeys",steps:G=>[N("Lopburi. An old gym behind the Phra Kan shrine with a hand-painted sign, 'Uncle Mat's Gym'. Three monkeys sit on the tin roof."),
   {n:"npc",who:"Uncle Mat",t:"…Alicia. What are you doing here? The gym's closing."},A("sad","I brought you something, Uncle. The royal Thai sweets you like."),
   N("Uncle Mat opens a drawer in his wooden desk and takes out a brittle old receipt: 'Hand wraps, 1 pair, 280 baht. Buyer: the girl singing by the monkey stall.'"),
   {n:"npc",who:"Uncle Mat",t:"That day you paid with fifty-six five-baht coins. I kept the receipt, because nobody had ever bought hand wraps with busking money."},
   A("sad","…You never took a photo with me. I thought you weren't proud."),
   {n:"npc",who:"Uncle Mat",t:"Everyone takes photos of you. I don't need to. I see your punches every day."},
   {n:"nar",t:"Alicia turns to you, eyes brimming.",choice:[
    C("\"This gym can't close. Sirichai and Alicia will look after it together\"",4,[{n:"npc",who:"Uncle Mat",t:"…I'm old now."},A("happy","You teach, I pay the electricity, the camp finds kids. Don't you dare refuse.")]),
    C("Ask to take a photo of Uncle Mat and Alicia — their first",4,[{n:"npc",who:"Uncle Mat",t:"…One photo. Just the hands."},N("The photo is Uncle Mat's wrinkled hand holding Alicia's hand, wrapped in the old half-torn wraps."),A("flustered","…The best photo I've ever had.")])]},
   A("happy","These wraps — 280 baht, fifty-six coins… I'll tell this story every time someone asks why I'm famous.")]},
  {bg:"cafe",steps:G=>[N("A café in Bangkok. Sportygal's label executive lays the schedule on the table: twenty days of shoots, zero days of training. Mint sits beside Alicia, hugging her folder tight."),
   {n:"npc",who:"Label executive",t:"Put boxing on hold, sweetie. Your face is trending right now — smile lots, post lots. We'll talk next year."},
   A("sad","…You said that last year too."),
   N("Alicia takes out the same red pen from the night she read the Naka League contract and sets it on the table, hand steady."),
   {n:"nar",t:"Alicia turns to you.",choice:[
    C("\"You can say it yourself. I'm right here\"",4,[A("happy","(turning to the label executive) Thank you for looking after the band for five years. But my schedule — from today, Mint and I set it ourselves."),{n:"npc",who:"Label executive",t:"How can you possibly manage yourself?!"},{n:"npc",who:"Mint",img:"mint_flustered",t:"I-I'm on Alicia's side!"},A("happy","Rin reads my contracts, Sirichai helps with boxing, and I read my own heart.")]),
    C("Slide the schedule over to her and hand her the pen",4,[N("Alicia draws red lines through fifteen shoot days and writes 'TRAINING' over each one."),A("happy","Five days of shoots, fifteen of training… if you don't agree, I'll terminate under clause 9.2, which Rin underlined for me.")])]},
   A("flustered","…I just negotiated with the label myself for the first time. Oh my god. I actually did it."),
   A("happy","I'm not scared… a little scared. But mostly relieved.")]},
  {bg:"lopburi_monkeys",steps:G=>[N("Uncle Mat's training yard, Sunday. Alicia and Rin spar for ten Lopburi kids. Rin has set up three cameras; Alicia ignores them all."),
   R("happy","The data says you kick left after a right hand seventy-three percent of the time."),A("happy","The data doesn't know I'll kick right next time."),
   N("Alicia really does kick right. Rin dodges by a hair; the kids scream across the yard."),
   R("pout","…The remaining twenty-seven percent, I call 'the Alicia variable'."),
   {n:"nar",t:"They both turn to you.",choice:[
    C("\"Design a move together — our camp's Lopburi move\"",4,[N("Half an hour later there's a new move: a right hand following Rin's data, then a kick from Alicia that no data could predict."),R("happy","The move's name… 'Margin of Error'."),A("happy","No! It's called 'Lopburi Monkey'. The kids voted.")]),
    C("\"Each of you teach half the kids\"",4,[N("Rin teaches five kids to count their footwork; Alicia teaches the other five to close their eyes and feel the distance. The two groups pair up again and laugh."),A("happy","…Rin and I teach differently, but the kids get both.")])]},
   R("happy","Two from Lopburi… statistically, we should beat every camp."),A("happy","By feel, we've already won.")]},
  {bg:"home_alicia",steps:G=>[N("A small townhouse in Lopburi. Alicia's mother has made omelette rice with minced pork — more pork than egg."),
   MOM("I didn't know what to make, so I made what you liked as a kid… nothing fancy."),
   N("After the meal, her mother opens an old shoebox. Inside is a photo of a young woman in a dancer's costume, standing in the very back row of a concert stage."),
   MOM("I danced at the back for six years and never stood at the front. The night you first went on stage, I watched on a screen and cried all night."),
   MOM("I didn't dare watch live because I was afraid you'd think I wanted you to do it for me… I didn't. I'm just proud."),
   A("sad","…Mum, I never knew you used to dance."),
   {n:"nar",t:"Alicia turns to you.",choice:[
    C("\"Next concert, Mum sits in the front row with me\"",4,[MOM("…The front row?"),A("happy","Front row, Mum. Next to this one — he waves the light stick in time. Help him keep the beat.")]),
    C("\"Could we see you dance a little?\"",4,[MOM("…I'm old now."),N("Her mother gets up and dances a section in the middle of the living room, so precise Alicia's jaw drops; then she joins in, and mother and daughter laugh until they're out of breath."),A("flustered","…Mum really does dance better than me.")])]},
   A("happy","Mum wasn't just standing and watching… she watched because she didn't want me to choose for her sake.")]},
  {bg:"tvstudio",steps:G=>[N("A sports-drink ad shoot. The photographer says 'Smile a little, Alicia' for the fifteenth time."),
   A("sad","(walking off set) …Five minutes, please."),
   N("Behind the set, Alicia sits on an equipment case, expressionless."),
   A("sad","Every time someone tells me to smile, it feels like my face isn't mine."),
   {n:"nar",t:"What do you do?",choice:[
    C("Talk to the photographer — ask to shoot her really hitting pads, no orders to smile",4,[N("The photographer agrees. You hold pads; Alicia hits them full power for five rounds, drenched in sweat."),N("In round five you trip over a cable and land on your backside. Alicia bursts out laughing across the studio as every shutter fires."),A("flustered","…That shot's unusable. I'm smiling too wide."),N("That photo ends up on billboards all over Bangkok.")]),
    C("\"Smile when you want to. If not, don't\"",4,[A("sad","…And what if I don't feel like smiling all day?"),N("You don't answer — just hand her one luk chup shaped like a grumpy pink pig."),A("happy","…A grumpy luk chup. Just like me. Oh no."),N("Alicia laughs, then walks back onto the set by herself.")])]},
   A("happy","The photographer wants you tripping over cables at every shoot… joking.")]},
  {bg:"rooftop",steps:G=>[N("The camp rooftop. Alicia sets up one camera — no ring light, no make-up artist, just a phone on a tripod and the old half-torn hand wraps on the table."),
   A("happy","(to the camera) Hello. This channel is called 'Fists, Not Face'. Each clip teaches one basic, for girls who want to box but get told it'd be a waste of a pretty face."),
   A("happy","Clip one: hand wrapping… this pair cost two hundred and eighty baht. I bought them with fifty-six five-baht coins when I was fifteen."),
   N("A twelve-minute clip. No edits, no music, not a single fake smile. Two real ones: when she talks about Uncle Mat, and when she looks past the camera at the person holding the tripod."),
   N("In the morning, the first comment is from the thirteen-year-old who once wrote to her: 'I wrapped my hands like you did. Is this right?'"),
   {n:"nar",t:"Alicia turns the screen to show you.",choice:[
    C("\"Reply to that kid before anyone\"",5,[A("happy","…Replied. 'That's right. Wrap the wrist once more and your punches won't hurt.'"),A("flustered","I cried while typing. Don't tell anyone.")]),
    C("\"That kid really did wrap it right\"",5,[A("happy","…Yes. Wrist nice and tight. I zoomed in three times.")])]},
   A("happy",rgdYL(G,c,"Next clip is the guard… hold the tripod again, okay?","Next clip is the guard. I bought my own tripod.")),N("(All seven chapters of Alicia's story are complete)")]}],
 fest:[
  ["sports","sportsday",G=>[N("District sports day. People recognise Alicia, and a queue for photos stretches from the stadium gate."),
   A("sad","…I came to cheer for the camp, not for photos."),
   {n:"nar",t:"What do you do?",choice:[
    C("Get her into the sack race — people will watch the race instead",4,[N("Alicia hops way ahead in her sack, falls at the finish line and laughs out loud. The crowd laughs with her; nobody raises a camera."),A("happy","…A sack race. Don't post this in the camp group chat.")]),
    C("Shield her and take her to sit with the pink cheer squad",4,[N("Alicia sits at the very back of the cheer squad in a cap, shouting for Fah in the relay until she's hoarse."),A("happy","…Nobody recognised me, because my voice isn't pretty when I shout, haha.")])]}]],
  ["loy","loy_night",G=>[N("Loy Krathong at the pond outside town. Alicia doesn't buy a pretty krathong from a stall; she sits folding banana leaves herself though she has no idea how."),
   A("flustered","I don't know how to fold. Don't help… you can help."),
   {n:"nar",t:"One lopsided krathong, done.",choice:[
    C("Float that lopsided krathong together",4,[N("The krathong tilts to one side but doesn't sink, drifting further than plenty of pretty ones."),A("happy","…Not pretty, but it floats. I like it.")]),
    C("\"What did you wish for?\"",3,[A("flustered","…That I'll be able to fold a krathong next year."),A("happy","And to fold one with the same person again. That's all.")])]}]],
  ["cny","fair",G=>[N("Chinese New Year in Yaowarat, the whole street red. Alicia wears a face mask and cap so no one recognises her."),
   A("happy","Mum's grandmother was Chinese. Every Chinese New Year Mum brought me here to pray and buy khanom kheng."),
   {n:"nar",t:"Alicia hands you a red ang pao envelope.",choice:[
    C("Open the envelope",4,[N("There's no money in the envelope — just a small folded note in her handwriting: 'One Smile Voucher. Valid whenever you want to see me really smile.'"),A("flustered","…Not for using now! Keep it!")]),
    C("Give her an ang pao back — with one luk chup inside",4,[A("flustered","…The grumpy-faced luk chup? The same one?"),A("happy","You kept it? …It's gone hard. I'll make you a new one.")])]}]],
  ["songkran","songkran",G=>[N("Songkran in Lopburi. Alicia takes you to pour water for her mother, then for Uncle Mat at the gym."),
   {n:"npc",who:"Uncle Mat",t:"Pour it over my hands. Not my head — I've got no hair left."},
   N("A big troop of monkeys from the Phra Kan shrine snatches two water bowls. Alicia chases them half way down the lane."),
   {n:"nar",t:"What do you do?",choice:[
    C("Help chase the monkeys",4,[N("You both chase the monkeys until you're soaked. You get one bowl back; the monkeys keep the other."),A("happy","…The monkeys win this year. Next year we take it back.")]),
    C("Splash Alicia while her back is turned",4,[A("flustered","…! You!"),N("Alicia splashes back as accurately as a low kick. Uncle Mat laughs so hard he has to sit on the ring apron.")])]}]]],
 anniv:[
  [13,"camp_night",G=>[N("Three months. Alicia sends a file at two a.m. called 'Clip 501'. It isn't a training clip."),
   N("It's a montage of brief moments she secretly filmed over three months: your hand holding pads, your hand passing water, your hand unwrapping her hands. Not a single face."),
   A("flustered","…I didn't make it to be touching. I made it because I was free. At two a.m.")]],
  [26,"kitchen",G=>[N("Half a year. Alicia has been learning to make luk chup with Auntie Daeng for three weeks. Today she finished a tray; not one looks like its fruit."),
   A("flustered","This one's a mango… this one's a mango too. They're all mangoes. Mangoes are all I can make."),
   {n:"nar",t:"What do you say?",choice:[C("\"The best mango I've ever eaten\"",4,[A("happy","…You don't have to lie. But thank you.")]),C("Mould one luk chup into a boxing glove for her",4,[A("happy","…A glove! How? All I can make is mangoes.")])]}]],
  [52,"rooftop",G=>[N(rgHSeen(G,"alicia",70)?"One year. The camp rooftop at sunset. Alicia brings out the same acoustic guitar from that night.":"One year. The camp rooftop at sunset. Alicia brings out an acoustic guitar she's never played in front of anyone."),
   A("flustered",rgLSeen(G,"alicia",8)?"At the concert I sang this for tens of thousands of people… Today I want to sing it just for you. All four verses, no mic, nobody else listening.":rgHSeen(G,"alicia",70)?"That night on the rooftop I only got through half the song… Today it has all four verses. You're the first to hear the whole thing.":"A song I wrote myself. Four verses. I've never sung the whole thing for anyone."),
   N("She sings about hands holding pads, hand wraps that cost two hundred and eighty baht, and someone who watched her kicks before her face. Her voice trembles only on the last verse."),
   {n:"nar",t:"The song ends.",choice:[C("Clap slowly and ask to hear it again",4,[A("happy","…Once more, and next time at the concert. Stand in the same spot.")]),C("\"The third verse is the best\"",4,[A("flustered","…I rewrote the third verse twelve times. You could tell.")])]}]]],
 cards:{
  rgd_al_n:{r:"N",t:"Clip No. 418",hint:"Read Alicia's first chapter",bg:"dorm_room",need:G=>!!G.seen.rgd_alicia_ms_0,steps:[N("A laptop screen at three a.m. A thirty-second low-kick clip, shares climbing nonstop. Top comment: 'Watch the hips.'"),A("happy","…The first comment about my kick. I screenshotted it.")]},
  rgd_al_r1:{r:"R",t:"Fifty-Six Coins",hint:"Alicia returns to Uncle Mat's gym in Lopburi",bg:"lopburi_monkeys",need:G=>!!G.seen.rgd_alicia_ms_1,steps:[N("A brittle receipt in a small frame on Alicia's wall: 'Hand wraps, 1 pair, 280 baht. Buyer: the girl singing by the monkey stall.'"),A("happy","Uncle Mat gave it to me. He said he'd kept it long enough.")]},
  rgd_al_r2:{r:"R",t:"The Red Pen",hint:"Alicia takes charge of her own schedule",bg:"cafe",need:G=>!!G.seen.rgd_alicia_ms_2,steps:[N("Next month's schedule is covered in red. Photo-shoot days are crossed out and 'TRAINING' written over them in Alicia's right-slanting hand."),A("flustered","…This pen's almost out of ink. I use it a lot.")]},
  rgd_al_sr:{r:"SR",t:"The Alicia Variable",hint:"Alicia and Rin design a move together in Lopburi",bg:"lopburi_monkeys",need:G=>!!G.seen.rgd_alicia_ms_3,steps:[N("Uncle Mat's gym. Rin writes figures on the whiteboard; Alicia erases the last number and draws a monkey instead. Ten kids laugh."),R("pout","…The remaining twenty-seven percent."),A("happy","It's the Lopburi monkey!")]},
  rgd_al_ssr:{r:"SSR",t:"Fists, Not Face",hint:"Alicia's last chapter",bg:"rooftop",need:G=>!!G.seen.rgd_alicia_ms_6,steps:[N("The camp rooftop. One camera on a tripod. Alicia is wrapping her hands for it, the old half-torn wraps on the table beside her. She looks up past the camera and smiles — a real one."),A("happy","This channel is called 'Fists, Not Face'… that smile doesn't count. That one was for the person behind the camera.")]}}});}

/* v1.91.263 (Man): each regional champion gets as many cards as Pailin and Baiyok (17). Eleven more for each, all from
   ordinary days at our camp once she trains with us. They are rg cards, so they stay hidden until the regional chapter is open. */
{const N=rgdN,bd=(G,c)=>(rgdF(G,c)&&rgdF(G,c).bond)||0,inB=(c,n)=>G=>rgdIn(G,c)&&bd(G,c)>=n,sn=k=>G=>!!G.seen[k],
 G5=(n,f,t)=>({n,f,l:"casual",t}),CO=t=>({n:"coach",t});
const add2=(c,D)=>{for(const k in D)CARDS[k]=Object.assign({c,rg:1},D[k]);};

/* ---------- ใบบัว ---------- */
{const c="baibua",B=(f,t)=>G5(c,f,t);
add2(c,{
 rgd2_bb_n1:{r:"N",t:"Shoes in a Row",hint:"Baibua has just moved into camp",bg:"camp_day",need:inB(c,10),steps:[
  N("On Baibua's first morning, every pair of shoes outside the training room is lined up straight, toes pointing out the door."),
  G5("fah","surprised","Who lined up Fah's shoes!? …Can't find them at all, it's too neat!"),
  B("flustered","Sor— I mean, I lined them up. At the spa Mom taught me guests' shoes face out so they're easy to put on."),
  B("happy","…But nobody's a guest here, are they. Tomorrow I'll let them be crooked.")]},
 rgd2_bb_n2:{r:"N",t:"Little Bottles of Plai Oil",hint:"Get a little closer to Baibua",bg:"camp",need:inB(c,25),steps:[
  N("After training, five little bottles of plai oil stand in a row by the heavy bag, each labelled in round handwriting."),
  B("happy","Mom sent them from the spa. Rub it in before bed and your muscles won't be tight in the morning."),
  G5("mali","happy","Mali's bottle has flowers on it~"),
  B("flustered","Yours doesn't have a picture. …I couldn't think what to draw, so I just drew a heart, I mean, no, a leaf. A leaf.")]},
 rgd2_bb_n3:{r:"N",t:"Five Bowls of Khao Soi",hint:"Get closer to Baibua",bg:"food",need:inB(c,40),steps:[
  N("Auntie Daeng's shop at noon. Baibua orders chicken khao soi with extra crispy noodles and chats with Auntie Daeng in kham mueang so fast the whole table can't keep up."),
  G5("kati","pout","What are you two talking about? All I understand is 'jao'."),
  B("happy","Auntie Daeng says Kati's eaten spicy food since she was little, and she said the manager…"),
  B("flustered","…Better not say. Auntie Daeng said not to.")]},
 rgd2_bb_r1:{r:"R",t:"Tha Sao Massage",hint:"Read Baibua's fifth chapter",bg:"camp_night",need:sn("rgd_baibua_ms_4"),steps:[
  N("Kru Daeng sits on a plastic chair, his operated leg stretched out on another. Baibua kneels beside him, slowly pressing her thumbs along the line."),
  CO("…Grandpa Chai used to press this exact line. Hurts the exact same way."),
  B("happy","Dad says the Tha Sao line and Grandpa Chai used to trade skills. Fighting moves for massage moves."),
  CO("Then you're paying back the old man's debt right here. …A bit more. Right there."),
  N("That night Kru Daeng walked down the stairs without holding the rail.")]},
 rgd2_bb_r2:{r:"R",t:"A Letter to Dad",hint:"Get very close to Baibua",bg:"camp_night",need:inB(c,55),steps:[
  N("Baibua writes a letter at the common-room table, writing and erasing until the paper is worn thin in spots."),
  B("sad","I wrote Dad that I'm fine, but the more I write, the more it reads like a training report."),
  B("flustered","…Can you tell me? What do people write in letters to their dads?"),
  N("In the end only one line at the bottom isn't erased: 'Lots of people to eat with at this camp. Don't worry, Dad.'")]},
 rgd2_bb_r3:{r:"R",t:"Half Soaked Each",hint:"Date Baibua",bg:"camp_rain",need:G=>rgdL(G,c),steps:[
  N("It rains as training ends and there's one umbrella left. Baibua tilts it toward the manager until her own shoulder is soaked."),
  B("flustered","It's fine. I'm used to it. At home I walk to the lotus pond in the rain every day."),
  N("The manager pushes the umbrella back to the middle, Baibua pushes it back, all the way to the door, until they're each exactly half wet."),
  B("happy","…Each half soaked. That's fair.")]},
 rgd2_bb_r4:{r:"R",t:"The Pink Headband",hint:"Baibua goes to sports day with the camp",bg:"sportsday",need:sn("rgd_baibua_fest_sports"),steps:[
  N("Community sports day. Baibua is the only one from camp on pink. Everyone else is blue."),
  B("sad","…I have to race against everyone?"),
  G5("fah","happy","If you don't want to lose, come be blue! Fah'll swap bands with you!"),
  B("happy","No thank you. I'll win in pink. …Sorry in advance."),
  N("Baibua wins the relay, then wais the whole blue team in apology.")]},
 rgd2_bb_sr1:{r:"SR",t:"A Lotus Pond at Camp",hint:"Read Baibua's third chapter",bg:"camp_day",need:sn("rgd_baibua_ms_2"),steps:[
  N("The old dragon jar behind the camp that only ever held rainwater now has two pink lotus flowers above the surface."),
  B("flustered","I brought a shoot from the pond at home and put it in last month. I didn't think it would bloom."),
  G5("kati","happy","Our camp has a lotus pond now! A bit small, but it's a pond!"),
  B("happy","Lotus grows anywhere, if the water's good. …The water here is good."),
  N("Next morning someone has stuck a little paper sign next to the jar: 'Tha Sao Lotus Pond, Sirichai Branch'.")]},
 rgd2_bb_sr2:{r:"SR",t:"Three Months, One Cloth",hint:"Date Baibua for three months",bg:"camp_night",need:sn("rgd_baibua_ann_13"),steps:[
  N("A small tin-jok cloth lies across her lap, the lotus pattern not yet finished. Baibua counts the stitches one by one with a fingertip."),
  B("happy","Grandma says good cloth has to be woven slowly. Too fast and it doesn't remember who wove it."),
  B("flustered","Three months, half a cloth. …I'm weaving slowly on purpose, so I have a reason to sit next to you every night.")]},
 rgd2_bb_sr3:{r:"SR",t:"I'm Asking",hint:"Become Baibua's closest friend",bg:"night_north",need:inB(c,80),steps:[
  N("The night before the first Saturday of the month, when Baibua goes back to teach the kids at her father's camp, she stops in front of the manager, gripping the hem of her shirt."),
  B("flustered","I… want to ask… not to apologise, I mean. I want to ask for something."),
  B("sad","All my life I waited for others to offer first. I've never asked anyone for anything straight out."),
  B("happy","…Will you come with me to Dad's camp tomorrow? That's all. I asked. I actually asked."),
  N("Next morning Baibua smiles the whole way to Bua Tha Sao camp, like someone who just won a fight.")]},
 /* v1.91.312 (Man): one more SR each — friends and family, not just the manager */
 rgd2_bb_sr4:{r:"SR",t:"The Lantern We Share",hint:"Very close with Baibua",bg:"night_north",need:inB(c,70),steps:[
  N("Yi Peng night. The temple grounds are full of lanterns, and Baibua has brought all the girls from camp to release one together."),
  B("happy","Everyone hold a corner. On three, we let go together. No rush."),
  G5("kati","happy","What should I wish for? Can I wish to win every fight?"),
  B("flustered","I wish that next year… I can still release lanterns with all of you, just like this."),
  N("The lanterns rise slowly over Doi Suthep. Nobody says a word until they vanish among the stars.")]},
 rgd2_bb_sr5:{r:"SR",t:"Gently, I Promise",hint:"Get very close to Baibua",bg:"camp_night",need:inB(c,60),steps:[
  N("After a hundred kicks, Tabtim's calves are rock-hard. Baibua brings a cup of herbal balm from her mother's spa and sits down beside her."),
  B("happy","Sorry in advance. I'll press gently."),
  G5("tabtim","flustered","Really gentle, okay... OW! Is this gentle up north?!"),
  B("happy","This spot is the tightest. Just a little longer."),
  N("Tabtim slaps the mat, laughing through tears. Baibua keeps her polite smile, and her thumbs don't give a millimetre."),
  G5("tabtim","happy","...Can you come again tomorrow? My leg feels like it isn't even mine.")]},
 rgd2_bb_ssr:{r:"SSR",t:"The Elbow That Doesn't Apologise",hint:"Date Baibua for a year",bg:"ring",need:sn("rgd_baibua_ann_52"),steps:[
  N("The anniversary fight, round three. Baibua's counter elbow lands on the chin right on time. Her opponent staggers into the ropes."),
  N("The whole camp holds its breath at ringside, waiting to see if she'll raise her hand to apologise like always."),
  N("Baibua doesn't raise her hand. She steps back into her guard, waits for her opponent to come back, and nods once."),
  B("happy","…I'll apologise once, after the fight. During the fight I'll go all out, the way she goes all out at me."),
  B("flustered","Last year I couldn't. …This year I can, because someone sits by the ring who never once made me apologise.")]}});}

/* ---------- ทับทิม ---------- */
{const c="tabtim",T=(f,t)=>G5(c,f,t);
add2(c,{
 rgd2_tt_n1:{r:"N",t:"A Table Too Long",hint:"Tabtim has just moved into camp",bg:"kitchen",need:inB(c,10),steps:[
  N("At Tabtim's first dinner, she drags two tables together and moves everyone to sit on the same side."),
  G5("rin","surprised","…Why do we have to sit in a row?"),
  T("happy","So we can all see each other! With two sides, the head of the table can't talk to the end!"),
  N("In the end everyone ate the whole meal turned sideways, but nobody moved back to their old seat.")]},
 rgd2_tt_n2:{r:"N",t:"The Third Mortar",hint:"Get a little closer to Tabtim",bg:"somtam_stall",need:inB(c,25),steps:[
  N("Tabtim pounds three mortars of som tam in a row: the first mild, the second medium, the third so red you can't see the papaya."),
  T("happy","First mortar for Kati, second for Mali, third for me and Ploy!"),
  G5("ploy","happy","I didn't ask for it this spicy."),
  T("happy","A Korat girl who can't eat spicy isn't a Korat girl, Ploy!"),
  N("Ten minutes later both of them sit silent and sweating. Neither will put her spoon down first.")]},
 rgd2_tt_n3:{r:"N",t:"The Youngest's Tuition",hint:"Get closer to Tabtim",bg:"camp_night",need:inB(c,40),steps:[
  N("Tabtim sits on her bed counting prize money into big and small piles, each labelled with a sibling's name."),
  T("happy","The big pile's my youngest brother's tuition. He got into law school. Smarter than all of us."),
  T("flustered","…The smallest pile is mine. Enough for one glove of a new pair."),
  T("happy","No problem, I mostly fight with my feet anyway, ha ha.")]},
 rgd2_tt_r1:{r:"R",t:"Mom's Silk",hint:"Read Tabtim's fifth chapter",bg:"home_tabtim",need:sn("rgd_tabtim_ms_4"),steps:[
  N("A parcel from Phimai arrives: six lengths of brick-orange mudmee silk, neatly folded, each with a name tag for someone in camp."),
  T("flustered","Mom wove one for everyone. I tell her about the camp every night, so she remembers all the names."),
  G5("mali","happy","Mali's has flowers~ How did Tabtim's mom know?"),
  T("happy","I said Mali likes flowers, so Mom wove flowers. …I said Kati likes khanom krok, Mom didn't know how to weave that, so she wove circles.")]},
 rgd2_tt_r2:{r:"R",t:"Ten Minutes of Quiet",hint:"Get very close to Tabtim",bg:"rooftop",need:inB(c,55),steps:[
  N("On the camp roof at sunset, Tabtim sits hugging her knees. She hasn't said anything for five minutes."),
  N("The manager sits beside her, also saying nothing. The only sound is a motorbike far away."),
  T("happy","…Ten minutes! I stayed quiet for ten minutes. New record!"),
  T("flustered","Before, every time it went quiet I'd think of when Dad wouldn't talk to me. But today I didn't. …Today it's just quiet.")]},
 rgd2_tt_r3:{r:"R",t:"Orange Cat and Orange Cat",hint:"Date Tabtim",bg:"camp_day",need:G=>rgdL(G,c),steps:[
  N("A fat orange cat from the shop next door comes to sleep on Tabtim's lap every afternoon, like they made a date."),
  T("happy","It knows I'm called Orange Cat too! We're the same kind!"),
  G5("fah","pout","It's never come to sleep on Fah… Fah's not jealous!"),
  T("flustered","…Manager, can you call me Orange Cat again? When nobody else is around. Softly.")]},
 rgd2_tt_r4:{r:"R",t:"Cheering Both Colours",hint:"Tabtim goes to sports day with the camp",bg:"sportsday",need:sn("rgd_tabtim_fest_sports"),steps:[
  N("Community sports day. Tabtim can't compete because she twisted her ankle yesterday, so she cheers from the edge of the field."),
  N("The blue side shouts Kati's name, the pink side shouts Mali's. Tabtim shouts both, back and forth, until she's hoarse."),
  T("happy","No need to pick a colour! Cheer for everyone in our camp!"),
  CO("Only one person here ever cheered this loud: Grandpa Chai, when Kati won her first fight.")]},
 rgd2_tt_sr1:{r:"SR",t:"Dad's Phin",hint:"Read Tabtim's sixth chapter",bg:"home_tabtim",need:sn("rgd_tabtim_ms_5"),steps:[
  N("An old three-string phin leans against Tabtim's wall. One string is new, shinier silver than the other two."),
  T("happy","Dad sent it. No letter, no call. Just the phin."),
  T("flustered","Dad changed that new string himself. He's never changed strings for anyone but himself."),
  N("That night a halting phin played in Tabtim's room until midnight. Nobody in camp complained.")]},
 rgd2_tt_sr2:{r:"SR",t:"Three Months of Dinners",hint:"Date Tabtim for three months",bg:"kitchen",need:sn("rgd_tabtim_ann_13"),steps:[
  N("Tabtim opens a little notebook on the dinner table. Every page has a date and one small tick."),
  T("happy","Three months, ninety dinners, zero eaten alone!"),
  T("flustered","…One night the manager was stuck in a meeting but video-called in to eat with me. I'm counting it. Counting it as eating together.")]},
 rgd2_tt_sr3:{r:"SR",t:"My Own Heavy Hands",hint:"Become Tabtim's closest friend",bg:"gymdusk",need:inB(c,80),steps:[
  N("Tabtim stands at the heavy bag. No kicks, no teeps, just heavy straight punches one by one, Korat heavy-hands style like her family's."),
  T("sad","Since I was twelve I never punched like this again. Scared people would say I gave in to Dad."),
  T("happy","But today I want to punch because I want to, not because anyone told me to."),
  N("The bag swings until the chain clanks. Tabtim laughs out loud with tears running down."),
  T("happy","Kicks are mine, punches are mine. …I'm taking both, P'.")]},
 rgd2_tt_sr4:{r:"SR",t:"A Rocket Named Orange Cat",hint:"Very close with Tabtim, once Nil accepts her",bg:"fair_fest",need:G=>inB(c,70)(G)&&(sn("rgd_tabtim_ms_1")(G)||!!(G.region&&G.region.ep&&G.region.ep.isan&&G.region.ep.isan.fin)),steps:[
  N("Rocket festival. Phet and Nil drive their pickup all the way to the camp to fetch Tabtim — this year the family rocket has their little sister's name on it."),
  {n:"npc",who:"Brother Petch",t:"This one's called 'Orange Cat'. If it doesn't go high, blame Nil."},
  {n:"npc",who:"Brother Nil",img:"nil_smirk",t:"I just mixed the powder. The one who names it owns it."},
  T("happy","Up! Up it goes! Orange Cat is higher than the house next door!"),
  N("The rocket punches up through the smoke until they lose sight of it. Three siblings hug in the middle of the field, and nobody cares which village won.")]},
 rgd2_tt_sr5:{r:"SR",t:"The Orange Cat from the Ring Toss",hint:"Get very close to Tabtim",bg:"fair",need:inB(c,55),steps:[
  N("Friday night at the temple fair, Tabtim has spent ten rounds of rings and won a single keychain."),
  T("flustered","Last round, okay? If I miss, I'm going to sit in the car and sulk."),
  N("The last ring drops over the neck of the biggest bottle. The stall owner hauls down an orange cat plush as big as a person."),
  T("happy","Got it! The orange cat got an orange cat! Awesome!"),
  T("happy","One ring left. Manager, you throw it. We paid, so we use them all.")]},
 rgd2_tt_ssr:{r:"SSR",t:"The Long Table at Phimai",hint:"Date Tabtim for a year",bg:"camp_phimai",need:sn("rgd_tabtim_ann_52"),steps:[
  N("On the anniversary, a long table stands in the middle of the Mat Nak Phimai yard, six tables joined end to end."),
  N("Every seat is full: Phet, Mom, the little ones, everyone from Sirichai, and at the head of the table, Tabtim's father scooping sticky rice onto each plate."),
  T("sad","…Dad put rice on my plate himself. First time since that year, phi."),
  T("happy","We don't have to say anything. Sitting at the same table is enough."),
  {inject:G=>G.region&&G.region.ep&&G.region.ep.isan&&G.region.ep.isan.fin?[N("Nil's seat is empty while the rice goes round, but before dessert he walks in and sits down without a word."),T("happy","I saved the biggest piece of grilled chicken for him since the start of dinner.")]:[N("The only empty seat is Nil's. Tabtim sets a plate there anyway, with the biggest piece of grilled chicken.")]}]} /* v1.91.389: Nil comes to the table once the Isan epic is over */});}

/* ---------- ชบา ---------- */
{const c="chaba",S=(f,t)=>G5(c,f,t);
add2(c,{
 rgd2_cb_n1:{r:"N",t:"The Hinge That Doesn't Creak",hint:"Chaba has just moved into camp",bg:"camp_day",need:inB(c,10),steps:[
  N("The camp bathroom door that has creaked for ten years opens silently this morning."),
  G5("kati","surprised","The door's quiet! …I thought it was a ghost."),
  S("happy","…Chaba. Oiled it."),
  CO("Grandpa Chai meant to fix that door since before Kati came. He let it creak until it became the sound of the camp."),
  S("flustered","…Make it creak again. No?")]},
 rgd2_cb_n2:{r:"N",t:"Fish From Home",hint:"Get a little closer to Chaba",bg:"kitchen",need:inB(c,25),steps:[
  N("A foam box from Phuket arrives before dawn, packed with Spanish mackerel and prawns on ice."),
  S("happy","From the family restaurants. …Every month."),
  G5("mali","happy","Chaba! Can you make spanish mackerel gaeng som like when we were little~"),
  S("happy","…Can. Tastier than when we were kids."),
  N("That meal Kru Daeng had three helpings of gaeng som, then sat silent because it was too spicy to speak.")]},
 rgd2_cb_n3:{r:"N",t:"The Wobbly Chair",hint:"Get closer to Chaba",bg:"camp",need:inB(c,40),steps:[
  N("Chaba crouches in front of an old wooden chair with a wobbly leg, screwdriver frozen in her hand for three minutes."),
  S("sad","…This one, Grandpa Chai sat in. Yes?"),
  CO("Yep, wobbly since the old man was alive. He said rocking helped him sleep."),
  N("Chaba puts down the screwdriver, strokes the back of the chair once, and goes to fix something else."),
  S("happy","…Some things don't need fixing.")]},
 rgd2_cb_r1:{r:"R",t:"The Patched Sail",hint:"Read Chaba's fifth chapter",bg:"pier_south",need:sn("rgd_chaba_ms_4"),steps:[
  N("An old canvas sail lies spread on the camp yard with a long tear down it. Chaba patches it stitch by stitch with a sail needle."),
  S("happy","Brother's boat. …His first, when he was fifteen."),
  G5("rin","happy","Every stitch is exactly the same distance apart. Three millimetres exactly."),
  S("flustered","…Brother taught Chaba when she was eight. He said fixing a sail takes more patience than the wind.")]},
 rgd2_cb_r2:{r:"R",t:"Saying 'Tired' a Second Time",hint:"Get very close to Chaba",bg:"camp_night",need:inB(c,55),steps:[
  N("After a late training session, Chaba sits against the gym wall, unwrapping her hands slower than usual."),
  S("sad","…Tired."),
  N("The manager hands her a water bottle. Chaba takes it and just holds it without drinking."),
  S("happy","Second time saying it. …Easier than the first.")]},
 rgd2_cb_r3:{r:"R",t:"Whose Lap Does Som Sleep On",hint:"Date Chaba",bg:"camp_day",need:G=>rgdL(G,c),steps:[
  N("Chaba's cat Som has picked a regular spot: the manager's lap, during the three o'clock accounts."),
  S("flustered","…Som. Come here."),
  N("Som won't move. Chaba sits down beside them, reaches over to stroke the cat's head, and doesn't get up again all afternoon."),
  S("flustered","…Chaba just came for the cat.")]},
 rgd2_cb_r4:{r:"R",t:"The Last Leg",hint:"Chaba goes to sports day with the camp",bg:"sportsday",need:sn("rgd_chaba_fest_sports"),steps:[
  N("The sports-day relay. Team blue is half a lap behind when the last baton reaches Chaba's hand."),
  N("Chaba isn't the fastest on the field, but she never loses her rhythm once. She passes them one by one and crosses the line first."),
  G5("mali","happy","Chaba's run like this since we were kids! When she chased Mali on the beach!"),
  S("flustered","…Back then, let Mali win.")]},
 rgd2_cb_sr1:{r:"SR",t:"Sailing on the Reservoir",hint:"Read Chaba's sixth chapter",bg:"river",need:sn("rgd_chaba_ms_5"),steps:[
  N("A reservoir near camp, a light breeze. Chaba teaches the manager to hold the sheet of a little sailboat borrowed from a club nearby."),
  S("happy","Pull gently… listen to the wind, don't fight it."),
  N("The boat tilts a little. Chaba reaches over to the hand holding the rope, sets the tension just right, and doesn't let go."),
  S("sad","The sea, Chaba's still scared of. …But here the water's still, and someone's sitting with her."),
  S("happy","…Can try.")]},
 rgd2_cb_sr2:{r:"SR",t:"Three Months, Three Words",hint:"Date Chaba for three months",bg:"camp_night",need:sn("rgd_chaba_ann_13"),steps:[
  N("Chaba hands over a folded note in neat, straight handwriting. There's just one line inside."),
  N("'Three months. Chaba talks more. Three more words a day.'"),
  S("flustered","…Counted. It's true."),
  S("happy","Next year… five words a day.")]},
 rgd2_cb_sr3:{r:"SR",t:"Wheelchair Up the Slope",hint:"Become Chaba's closest friend",bg:"camp_day",need:inB(c,80),steps:[
  N("Chaba's brother visits the camp for the first time. The way in is a dirt slope and three steps."),
  N("That morning there's a wooden ramp just wide enough for a wheelchair, painted white, with rails on both sides. Nobody saw who built it."),
  {n:"npc",who:"Chaba's brother",t:"You did this all night?"},
  S("happy","…Manager held the torch. Chaba hammered the nails."),
  S("flustered","Can't fix you, brother. …But can make a way for you.")]},
 rgd2_cb_sr4:{r:"SR",t:"In the Same Boat Again",hint:"Very close with Chaba, once she sails at sea again",bg:"pier_south",need:G=>inB(c,70)(G)&&(sn("rgd_chaba_ms_6")(G)||!!(G.region&&G.region.ep&&G.region.ep.south&&G.region.ep.south.fin)),steps:[
  N("The sailing club in Phuket has a two-seater rigged so someone in a wheelchair can steer. Chaba booked one."),
  {n:"npc",who:"Chaba's brother",t:"…You really want me on the helm? I haven't touched a boat in years."},
  S("happy","You take the helm, I'll trim the sail. Like when I was eight."),
  N("The little boat leaves the pier and runs slowly with the wind. Her brother laughs so loudly that people on shore turn to look."),
  S("flustered","…Hearing that laugh, I don't want to beat anyone today.")]},
 rgd2_cb_sr5:{r:"SR",t:"Not Chaba's Cat",hint:"Get very close to Chaba",bg:"camp_day",need:inB(c,55),steps:[
  N("A grey tabby kitten from who-knows-where has been curled up on Chaba's lap on the bench under the camp roof since three in the afternoon."),
  S("flustered","...Not Chaba's cat. It came and slept here by itself."),
  G5("mali","happy","Chaba's been sitting still like this for two hours. She won't get up to train at all."),
  S("flustered","If I get up it wakes up. ...Not that I care. Chaba's just lazy."),
  N("In the evening a little bowl of rice sits outside the camp, with a note beside it in big letters: 'Its. Not Chaba's.'")]},
 rgd2_cb_ssr:{r:"SSR",t:"Chaba Talks a Long Time",hint:"Date Chaba for a year",bg:"andaman",need:sn("rgd_chaba_ann_52"),steps:[
  N("The beach at dusk. Chaba sits facing the sea, not turning her back on it like she used to."),
  S("happy","Last year Chaba barely talked, because she was scared talking would break things. Like her brother. Like the boat. Like everything."),
  S("happy","But at your camp, when Chaba says the wrong thing, nothing breaks. Mali laughs, Kru Daeng grumbles, everyone's still here."),
  S("flustered","…That's the longest Chaba's ever talked. Remember it. Next year she won't talk this long again."),
  N("Then Chaba leans her head on a shoulder and watches the waves in silence until it's dark.")]}});}

/* ---------- อลิเซีย ---------- */
{const c="alicia",A=(f,t)=>G5(c,f,t),MB=t=>({n:"npc",who:"Mabelle",t}),MN=t=>({n:"npc",who:"Minnie",t});
add2(c,{
 rgd2_al_n1:{r:"N",t:"The Ring Light",hint:"Alicia has just moved into camp",bg:"camp_day",need:inB(c,10),steps:[
  N("Alicia drags in two bags. One is clothes. The other is a ring light, a tripod and a mic."),
  G5("fah","surprised","Did you come to train or to open a studio!?"),
  A("pout","Both, obviously. …The ring light is for wrapping my hands too. The training room here is so dark."),
  N("A week later the ring light was hanging over the heavy bag for good. Everyone in camp admits it's really bright.")]},
 rgd2_al_n2:{r:"N",t:"Mint Spills the Coffee",hint:"Get a little closer to Alicia",bg:"camp",need:inB(c,25),steps:[
  N("Mint brings next month's schedule to the camp and spills coffee over the whole sheet while bowing to Kru Daeng."),
  {n:"npc",who:"Mint",t:"I-I'm so sorry! I'll print it again!"},
  A("happy","Mint, it's fine. Any day with coffee on it, I'm free. That's the deal."),
  N("That month Alicia got three extra days off. Nobody asked why the coffee spilled right on the Saturdays.")]},
 rgd2_al_n3:{r:"N",t:"Live, No Makeup",hint:"Get closer to Alicia",bg:"camp_night",need:inB(c,40),steps:[
  N("A 10 p.m. live. Alicia turns on the camera bare-faced, hair tied up messily, wrapping her hands on the training-room floor."),
  A("happy","No singing tonight. I'm just going to wrap my hands. Thirty minutes."),
  N("Half as many viewers as a normal live, but longer comments than ever. More than ten people seriously asked how to wrap a wrist the Lopburi way."),
  A("flustered","…These people didn't come to see my face. They came to see my hands. I like them.")]},
 rgd2_al_r1:{r:"R",t:"The Lopburi Monkey Stole My Glove",hint:"Read Alicia's sixth chapter",bg:"lopburi_monkeys",need:sn("rgd_alicia_ms_5"),steps:[
  N("In front of Uncle Mat's gym, a big monkey grabs Alicia's pink glove and leaps onto the roof."),
  A("pout","That's limited edition! Get down here right now!"),
  {n:"npc",who:"Uncle Mat",t:"When you were little this happened every week. You cried every time."},
  A("happy","…I don't cry anymore, Uncle. Now I climb after them."),
  N("Ten minutes later Alicia has her glove back, a scraped knee, and her most-watched clip of the month.")]},
 rgd2_al_r2:{r:"R",t:"Four and a Half Verses",hint:"Get very close to Alicia",bg:"rooftop",need:inB(c,55),steps:[
  N("On the camp roof, Alicia hums the song she wrote, the same four verses she's never sung to the end."),
  A("flustered","I only wrote half of the fifth verse. Last night."),
  A("happy","It's about a small camp with a ring light hanging over the heavy bag. …Don't make that face. It isn't about anyone."),
  N("Then she sang that half verse softly, once. No camera recorded it.")]},
 rgd2_al_r3:{r:"R",t:"A Day With the Phone Off",hint:"Date Alicia",bg:"market",need:G=>rgdL(G,c),steps:[
  N("Her first day off in a month, Alicia hands her switched-off phone to the manager to hold."),
  A("happy","No filming today, no posting, no checking views. Deal?"),
  N("They spent the whole day at Warorot Market, ate sai ua, tried on three woven hats. Alicia couldn't reach for her phone, so she just kept pointing at things."),
  A("flustered","…I didn't take a single photo, but I remember everything. Strange, isn't it.")]},
 rgd2_al_r4:{r:"R",t:"Sportygal Cheers Sports Day",hint:"Alicia goes to sports day with the camp",bg:"sportsday",need:sn("rgd_alicia_fest_sports"),steps:[
  N("This year's community sports day has two uninvited guests: one with blue hair and a horn, the other with pink hair and taller than everyone on the field."),
  MB("Sportygal never leaves anyone behind! Go blue!"),
  MN("Alicia, can we help pull in the tug of war? Slam dunk!"),
  A("flustered","No! This is a community sports day, not the national team!"),
  N("In the end Minnie refereed the tug of war, Mabelle cheered for both colours, and Kru Daeng got Minnie's autograph on his tank top.")]},
 rgd2_al_sr1:{r:"SR",t:"The Light Stick in Mom's Bag",hint:"Read Alicia's fifth chapter",bg:"gym",need:sn("rgd_alicia_ms_4"),steps:[
  N("After the fight in Lopburi, in the fighters' room, a neatly dressed woman in her fifties waits by the door, a Sportygal light stick poking out of her handbag."),
  {n:"npc",who:"Alicia's mother",t:"It's my first time watching you. I didn't know what to bring, so I grabbed this. But I didn't dare switch it on the whole fight."},
  A("flustered","...Where were you sitting, Mom? I didn't see you at all."),
  {n:"npc",who:"Alicia's mother",t:"The very last row, next to Uncle Mat. He told me to sit still and not scream."},
  N("Mom sits down by the bench and unwinds the hand wraps one turn at a time, her hands steady like someone who taped her feet for dance practice for six years."),
  A("happy","...Next time turn it on, Mom. I want to see it.")]},
 rgd2_al_sr2:{r:"SR",t:"Three Months of 2 a.m. Clips",hint:"Date Alicia for three months",bg:"dorm_room",need:sn("rgd_alicia_ann_13"),steps:[
  N("A new folder on Alicia's laptop is called 'Not posting — ours'. It has ninety-something short clips."),
  A("flustered","Still 2 a.m. clips. But they aren't training clips anymore."),
  N("The first clip is the manager asleep on the accounts desk. The latest is two hands holding on a table at the khao soi shop."),
  A("happy","This one isn't for anyone else. Just for us.")]},
 rgd2_al_sr3:{r:"SR",t:"Saturday Class",hint:"Become Alicia's closest friend",bg:"camp_day",need:inB(c,80),steps:[
  N("Kati's Saturday kids' class has a blonde assistant today, in an old T-shirt and track pants, no makeup."),
  {n:"npc",who:"Kid in the class",t:"Is the blonde girl a real boxer? How come she's never on TV?"},
  A("happy","…Yes, really. Not very famous. Look, guard up like this, elbows in."),
  G5("kati","happy","The kids don't know Sportygal at all. They only remember Alicia as the one who kicks the pads loudest."),
  A("flustered","Best review ever. …Manager, can I come again next Saturday?")]},
 rgd2_al_sr4:{r:"SR",t:"Sportygal, All Three",hint:"Very close with Alicia",bg:"gala",need:inB(c,70),steps:[
  N("A charity mini-concert in Lopburi. The poster says Sportygal, all three of them, for the first time in two years."),
  MN("We only rehearsed three days, so if we mess up the dance, blame Alicia. She's spent the whole year kicking bags."),
  MB("Your spin on the hook is way faster than it used to be."),
  A("happy","I spin like I'm slipping a kick. A whole year of practice."),
  N("On the last chorus the three of them stand in a row, Alicia in the middle. She raises a fist instead of blowing a kiss, and the other two raise theirs without being told."),
  A("flustered","…We never rehearsed that. Everyone just knew.")]},
 rgd2_al_sr5:{r:"SR",t:"A Cover With Her Guard Up",hint:"Get very close to Alicia",bg:"tvstudio",need:inB(c,55),steps:[
  N("A sportswear magazine cover shoot. The studio lights are blinding, and the photographer asks for the usual poses: sweet smile, head tilt, a look over the shoulder."),
  A("happy","Can I try one other pose? Just one."),
  N("Alicia wraps her own hands, raises her guard, elbows tight, eyes locked on the lens. The photographer lowers the camera, lifts it again, and fires off a burst."),
  {n:"npc",who:"Photographer",t:"…That's the cover. We're done shooting."},
  A("flustered","It's the first cover where I'm not smiling at all. And it's my favourite.")]},
 rgd2_al_ssr2:{r:"SSR",t:"Three Names in Lights",hint:"Finish Sportygal's light-sign story",bg:"sunflower_stage",need:G=>!!(G.region&&G.region.arc&&G.region.arc.alicia&&G.region.arc.alicia.i>=6),steps:[
  N("A concert in the sunflower field. First song: Alicia runs out to centre stage, winks at the front row, and raises a fist instead of blowing a kiss."),
  A("happy","I'm opening the first song myself. The last song isn't mine anymore."),
  N("Last song. Signs with Mabelle's name, Minnie's name and Alicia's name trade places across the whole field. Alicia sings to the end of the verse while wiping away tears."),
  MN("I got seventeen signs. I counted. Three were spelled wrong. I'm keeping every one."),
  MB("Mine got nineteen. ...Not that it's a contest. Just saying."),
  A("flustered","The seats weren't full. But the signs had all three names. Next year we sell it ourselves.")]},
 rgd2_al_ssr:{r:"SSR",t:"A Stage Without a Script",hint:"Date Alicia for a year",bg:"gala",need:sn("rgd_alicia_ann_52"),steps:[
  N("Sportygal's big concert, last song. Alicia asks for the mic and signals the band to stop."),
  A("happy","This song isn't in the script. It's my song, but tonight it has five verses. I only finished the last one last night."),
  N("She sang about a small camp and a ring light, and ended the last verse by raising her fist instead of blowing a kiss like always."),
  MB("…This girl's crying on stage. First time ever."),
  A("flustered","I'm not crying. It's sweat. …Fine, a little. Because someone by the stage cried first.")]}});}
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
  ["At home I've stood at the spa's front desk since I was fifteen. 'Hello, welcome.' Over a hundred times a day.",[["Standing all day?",1,"Nine in the morning to six in the evening. Weekends too."],["You must be good at smiling.",2,"…I smile until my cheeks cramp. At night I have to massage my own cheeks."],["Sounds like an easy job.",0,"…Yes. Easy."]]],
  ["A customer threw a cold towel in my face for waiting too long. I still smiled and said sorry to him.",[["You did nothing wrong at all.",2,"…Mum says a spa family's daughter has to be sweet. She isn't unkind. She just wants the customers to love me."],["He was awful.",1,"That day I kicked the bag behind the house until it split."],["Customers come in all kinds.",0,"…Jao."]]],
  ["Sometimes I wonder. The one who smiles at the counter, or the one who shouts in the ring. Which is me?",[["We'll find the answer slowly, together.",2,"…I still don't know. But asking you makes it a little lighter."],["It's both of them.",1,"…Maybe."],["Maybe you're overthinking it.",0,"…Sorry."]]]]},
 tabtim:{id:"ttx_enough",need:G=>rdIn(G,"tabtim")&&rdWk(G,"tabtim")>=3&&rdB(G,"tabtim")>=40&&!!(G.seen&&G.seen.ttx_hint),x:[
  ["Manager, if someone's a regional champion and still feels like she's rubbish, is that normal?",[["It's normal. Good fighters often think that.",2,"…Really? I thought I was the only weird one."],["Bad at what?",1,"Left kick half a beat slow, lead punch too light, footwork like a buffalo ploughing a field. I have a list, haha."],["You're amazing.",0,"Haha, you sound like my mum."]]],
  ["There are a dozen fighters in Isan better than me who just didn't enter. Nil says a regional belt is just a regional belt.",[["He's wrong.",1,"…I know. But that line rings in my head every time I win."],["Then how far do you want to go?",2,"The national top! I want the whole country to know what the Orange Cat's kick is like."],["Don't listen to him.",0,"Haha, I already listened."]]],
  ["But don't tell anyone, manager. Everyone thinks Tabtim never gets stressed.",[["I promise, jao.",2,"…Thanks. In this camp only you know."],["Why keep it to yourself?",1,"Because I'm the one who makes everyone laugh. If I'm stressed, the long table goes quiet."],["You can tell me when you're stressed.",1,"…I just did, haha."]]]]},
 alicia:{id:"alx_choose",need:G=>rdIn(G,"alicia")&&rdWk(G,"alicia")>=3&&rdB(G,"alicia")>=40&&!!(G.seen&&G.seen.alx_hint),x:[
  ["You know, every interview has the same question: 'If you had to choose between the band and boxing, which would it be?'",[["What do you say?",2,"I say I don't choose. And the headline always says 'Alicia still can't decide'."],["How often do they ask?",1,"Sixty-one times. I counted."],["Just pick one and be done.",0,"…That's exactly what they say."]]],
  ["Nobody asks a singer who loves cooking to choose. But when it's a woman who boxes, everyone rushes her to choose.",[["Because you're too good at both.",2,"…Huh. That's a new answer. Let me write it down for the next interview."],["That's really unfair.",1,"Not fair at all. But I'll make it look normal."],["Maybe they worry about your health.",1,"For some of them, yes. I know."]]],
  ["Some nights I finish singing at one and have to get up to train at five. I secretly think too that it'd be easier with just one.",[["Thinking it doesn't mean you lost.",2,"…Thank you. I was afraid that just thinking it meant I'd given up."],["Which one would you keep?",0,"…No. I don't want only one. I'm just tired."],["Tell me when you're tired.",2,"Deal. But you have to pick up at one in the morning."]]]]},
 chaba:{id:"cbx_friends",need:G=>rdIn(G,"chaba")&&rdWk(G,"chaba")>=3&&rdB(G,"chaba")>=40&&!!(G.seen&&G.seen.cbx_hint),x:[
  ["…Karaoke. How do you sing it?",[["Pick a song and sing along with the screen.",1,"…That's all? Not hard."],["You've never been?",2,"…Never."],["Why do you ask?",1,"…Nothing."]]],
  ["As a kid, up at four, out on the boat with Dad, back to train, train again in the evening. School friends went to the night market on Fridays. Chaba never went.",[["Nobody invited you?",2,"…They asked once. Chaba said she was busy. Then nobody asked again."],["That's a tiring life.",1,"…Not tired. Used to it."],["A night market is just a market.",0,"…Mm."]]],
  ["Mali cried today. Chaba asked why she was crying and she cried harder. …Chaba said the wrong thing again, didn't she?",[["Not wrong, but try asking 'Are you okay?'",2,"…'Are you okay.' …Got it."],["Mali probably wanted a hug more.",2,"…Hugs. Chaba isn't good at hugs. Is three seconds enough?"],["Forget it.",0,"…Mm."]]]]}};

/* ---------- scenes ---------- */
const RD_EV=[
/* ===== Baibua ===== */
 {id:"bbx_hint",look:"fight",bg:"gym",pri:22,when:G=>rdIn(G,"baibua")&&rdWk(G,"baibua")>=2&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"Thursday-afternoon sparring. Baibua and Kati are in the ring. Kati mistimes a kick."},
  {n:"baibua",f:"angry",t:"Come on! Is that all? Again!"},
  {n:"nar",t:"It's loud enough that the kids hitting bags all turn at once. Baibua steps in again, an elbow missing Kati's chin by a hair."},
  {n:"nar",t:"The bell ends the round. Baibua ducks through the ropes and bows to Kati at once."},
  {n:"baibua",f:"flustered",t:"Sorry, sorry! Does it hurt? Want some cold water? I'll get it."},
  {n:"kati",f:"surprised",t:"…Who was that just now?"},
  {n:"baibua",f:"happy",t:"It was me… I think."},
  {n:"nar",t:"Baibua laughs softly and goes for water, but the hand holding the glass is still shaking."}]},
 {id:"bbx_two",look:"casual",bg:"night",pri:22,when:G=>rdIn(G,"baibua")&&rdWk(G,"baibua")>=6&&rdB(G,"baibua")>=50&&!!(G.seen&&G.seen.bbx_hint)&&rdChatSeenAny(G,"baibua","bbx_smile")&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"Baibua's latest fight clip is all over the feed, the moment she shouts at her opponent cut into a loop."},
  {n:"nar",t:"Top comment: 'Rough as a man, not cute at all.' Second: 'Different person in and out of the ring. Fake much?'"},
  {n:"nar",t:"That evening Baibua's mother calls. You hear her through the speaker as you pass the room."},
  {n:"nar",t:"'A customer at the spa saw the clip and asked if that was our Bua from the front desk. I said yes… When you come down from the ring, come back as our Bua, all right?'"},
  {n:"baibua",f:"happy",l:"casual",t:"Yes, Mum. I know."},
  {n:"nar",t:"Ten at night, the dressing-room light is still on. You see Baibua at the mirror, giving the spa-counter smile, then the ring face, back and forth."},
  {n:"baibua",f:"surprised",l:"casual",t:"…Manager, I'm not doing anything strange."},
  {n:"baibua",f:"pout",l:"casual",t:"I'm just… trying to see which face is really me."},
  {n:"baibua",f:"pout",l:"casual",t:"In the ring I can shout and I'm not afraid of anyone. Out of it I say sorry to everyone and smile at everyone. People like the Bua who smiles. But the Bua who smiles is tired."},
  {n:"baibua",f:"pout",l:"casual",t:"And if the one who shouts is really me, then I'm not the good girl my mother wants, am I?"},
  {n:"nar",t:"Baibua looks in the mirror, not smiling.",choice:[
   {t:"No need to rush to decide which one is the real you. Here at the camp you don't have to smile to please anyone. If you don't feel like smiling, don't.",fx:G=>{add(G,"baibua","bond",4);add(G,"baibua","trust",4);rdSet(G,"bbFree",1);},then:[
    {n:"baibua",f:"surprised",l:"casual",t:"…I don't have to smile?"},
    {n:"nar",t:"Baibua tries a blank face in the mirror. Not a receptionist, not a fighter, just a sleepy young woman."},
    {n:"baibua",f:"happy",l:"casual",t:"…My face isn't scary when I don't smile."},
    {n:"nar",t:"And then she laughs, louder than you've ever heard her, without covering her mouth."},
    {n:"baibua",f:"happy",l:"casual",t:"Tomorrow I'll try not to say sorry first, if I haven't done anything wrong. …Just one day, to try."}]},
   {t:"Off the stage, just be the sweet Bua you've always been. Everyone likes that.",fx:G=>{add(G,"baibua","bond",1);add(G,"baibua","morale",-2);rdSet(G,"bbMaskCold",1);},then:[
    {n:"baibua",f:"happy",l:"casual",t:"Yes. You sound just like my mother. I'll do that."},
    {n:"nar",t:"Baibua smiles at you, exactly the spa-counter smile, and switches off the dressing-room light."}]}]}]},
 {id:"bbx_two2",look:"casual",bg:"camp",pri:2,when:G=>rdIn(G,"baibua")&&rdFl(G,"bbMaskCold")&&pairAfter(G,"bbx_two",4),steps:[rdMk,
  {n:"nar",t:"A delivery man tosses a box of gloves at the gate and it splits. Baibua runs to pick it up, smiling and apologising to him, though he threw it."},
  {n:"nar",t:"Late that night you hear the bag thudding without a pause. Baibua is kicking alone, until the chain rattles, then stops and bows to the bag."},
  {n:"baibua",f:"pout",l:"casual",t:"…Sorry."},
  {n:"nar",t:"She is apologising to the sandbag.",choice:[
   {t:"I was wrong that day. At this camp you don't have to smile for anyone, or say sorry when you did nothing wrong.",fx:G=>{rdSet(G,"bbMaskCold",0);rdSet(G,"bbFree",1);add(G,"baibua","bond",3);},then:[
    {n:"baibua",f:"surprised",l:"casual",t:"…You remember that?"},
    {n:"baibua",f:"happy",l:"casual",t:"Then tomorrow, if the delivery man throws a box again, I'll tell him 'Put it down gently, please.' …Without smiling."}]},
   {t:"Good kicks. Go to sleep now.",fx:G=>{add(G,"baibua","bond",1);},then:[{n:"baibua",f:"happy",l:"casual",t:"Yes. Good night."},{n:"nar",t:"She smiles at you, then smiles at the bag."}]}]}]},

/* ===== Tabtim ===== */
 {id:"ttx_hint",look:"casual",bg:"night",pri:22,when:G=>rdIn(G,"tabtim")&&rdWk(G,"tabtim")>=2&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"The night of a win, the long table is the loudest it's been all month. Tabtim laughs loudest of all and clinks her red soda with everyone twice."},
  {n:"nar",t:"Eleven at night. You pass the tape room and the light is still on. Tabtim is watching her own fight at quarter speed, paused on a single kick."},
  {n:"tabtim",f:"surprised",l:"casual",t:"Oh, manager! I wasn't doing anything. Just watching for fun."},
  {n:"tabtim",f:"happy",l:"casual",t:"We won, haha… but this kick was half a beat slow. A better opponent would have countered me flat."},
  {n:"nar",t:"She shuts the screen faster than usual, laughs it off, and heads back to the long table."}]},
 {id:"ttx_enough",look:"casual",bg:"gym_night",pri:22,when:G=>rdIn(G,"tabtim")&&rdWk(G,"tabtim")>=6&&rdB(G,"tabtim")>=50&&!!(G.seen&&G.seen.ttx_hint)&&rdChatSeenAny(G,"tabtim","ttx_enough")&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"A big women's Muay Thai page publishes its yearly national ranking. Tabtim is ninth."},
  {n:"tabtim",f:"happy",l:"casual",t:"Ninth! Haha, better than I thought! I didn't think I'd make the top ten!"},
  {n:"nar",t:"The whole table claps. Tabtim laughs loudly, then turns in early."},
  {n:"nar",t:"Four in the morning. You wake to the steady thud of pads. Tabtim is kicking a pad hung on a post, alone. There's blood on the knuckles of her wraps."},
  {n:"tabtim",f:"surprised",l:"casual",t:"…Manager, why are you up? Go back to bed. I'm just doing a little extra."},
  {n:"nar",t:"She smiles, but it doesn't reach her eyes."},
  {n:"tabtim",f:"sad",l:"casual",t:"…Ninth means eight people are better than me. Nil texted: 'Only ninth?'"},
  {n:"tabtim",f:"sad",l:"casual",t:"I laugh every time I lose, manager. If I don't laugh, I'll cry. Everyone thinks Tabtim never gets stressed."},
  {n:"tabtim",f:"sad",l:"casual",t:"I'm not enough. I want to reach the national top, but the more I train, the further away it looks."},
  {n:"nar",t:"Blood seeps through the wrap in one more spot.",choice:[
   {t:"You're good already, and you can get better still. Both are true at once. We'll go for the national top together, but without hurting yourself.",fx:G=>{add(G,"tabtim","bond",4);add(G,"tabtim","trust",4);rdSet(G,"ttGoal",1);},then:[
    {n:"tabtim",f:"surprised",l:"casual",t:"…Good already, and can get better. Both at once?"},
    {n:"nar",t:"You help her unwrap her hands. Tabtim sits down on the ring floor, still for a long time, and then the tears come with no laugh to cover them."},
    {n:"tabtim",f:"happy",l:"casual",t:"…Ha. Cried after all. So embarrassing, manager."},
    {n:"nar",t:"That morning the whiteboard outside the training room says in big letters 'Orange Cat → National Top', with a small line below: 'Rest on Sundays (manager's orders)'."}]},
   {t:"Ninth in the country is already really good. Be happy with it.",fx:G=>{add(G,"tabtim","bond",1);add(G,"tabtim","morale",-2);rdSet(G,"ttEnoughCold",1);},then:[
    {n:"tabtim",f:"happy",l:"casual",t:"Haha, right, I'm happy with it. Let's go to bed."},
    {n:"nar",t:"She laughs at all the right moments, but all that week the training-room light comes on at four every night."}]}]}]},
 {id:"ttx_enough2",look:"casual",bg:"camp",pri:2,when:G=>rdIn(G,"tabtim")&&rdFl(G,"ttEnoughCold")&&pairAfter(G,"ttx_enough",4),steps:[rdMk,
  {n:"nar",t:"Dinner at the long table. Fah tells the joke that always makes Tabtim laugh till she cries. Tonight Tabtim laughs two seconds late."},
  {n:"fah",f:"pout",l:"casual",t:"Tabtim! That's Fah's best joke!"},
  {n:"tabtim",f:"happy",l:"casual",t:"Haha, it's funny, it's funny."},
  {n:"nar",t:"After dinner you see three new plasters on her knuckles.",choice:[
   {t:"I was wrong that day. You're good already, and you can get better. We'll go for the national top together, but Sunday is rest.",fx:G=>{rdSet(G,"ttEnoughCold",0);rdSet(G,"ttGoal",1);add(G,"tabtim","bond",3);},then:[
    {n:"tabtim",f:"surprised",l:"casual",t:"…You remembered."},
    {n:"tabtim",f:"happy",l:"casual",t:"Then let me write it on the board, big, 'Orange Cat → National Top', so everyone sees it. Then I won't have to sneak out at four."}]},
   {t:"What happened to your hands?",fx:G=>{add(G,"tabtim","bond",1);},then:[{n:"tabtim",f:"happy",l:"casual",t:"Fell while running. Haha, so clumsy."}]}]}]},

/* ===== Alicia ===== */
 {id:"alx_hint",look:"casual",bg:"camp",pri:22,when:G=>rdIn(G,"alicia")&&rdWk(G,"alicia")>=2&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"Alicia is doing a radio interview by phone outside the camp, switching between English and Thai, laughing prettily on cue."},
  {n:"alicia",f:"happy",l:"casual",t:"…I don't choose. Both are my dream. Thank you for having me."},
  {n:"nar",t:"After she hangs up, she opens a notes app. You glimpse the top line before she turns the screen away: 'Asked to choose: 60'. She deletes the zero and types a one."},
  {n:"alicia",f:"flustered",l:"casual",t:"…You didn't see that, right? Good."}]},
 {id:"alx_both",look:"casual",bg:"gym",pri:22,when:G=>rdIn(G,"alicia")&&rdWk(G,"alicia")>=6&&rdB(G,"alicia")>=50&&!!(G.seen&&G.seen.alx_hint)&&rdChatSeenAny(G,"alicia","alx_choose")&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"Five in the morning. The label's van stops at the gate. Alicia steps out still in stage make-up, glitter on her cheek, and walks straight over to wrap her hands."},
  {n:"alicia",f:"happy",l:"casual",t:"Morning. The show ended at one, I slept three hours in the van. That's enough. Kicks today."},
  {n:"nar",t:"She gets one hand wrapped, then falls asleep sitting on the bench. The other roll of wrap rolls onto the floor."},
  {n:"nar",t:"At seven Kru Daeng finds her, puts a towel over her, and says quietly to you, 'One body, you know,' before going to switch on the training-room lights."},
  {n:"alicia",f:"surprised",l:"casual",t:"…What time is it? Seven!? I missed the morning session."},
  {n:"alicia",f:"pout",l:"casual",t:"Kru Daeng said it, didn't he? One body. Everyone says that. The show director says it. Even my mother said it once."},
  {n:"alicia",f:"pout",l:"casual",t:"I'm tired. So tired. …But if I stop either one, the people who told me to choose will say 'See?' and I'll have lost to them."},
  {n:"alicia",f:"sad",l:"casual",t:"I don't want to choose. I love the band and boxing. I love both. Why does loving two things have to be this tiring?"},
  {n:"nar",t:"The glitter on her cheek runs with tears.",choice:[
   {t:"You don't have to prove anything to them. Doing both because you love both is enough. On tired days, rest. Resting doesn't mean you lost to anyone.",fx:G=>{add(G,"alicia","bond",4);add(G,"alicia","trust",4);rdSet(G,"alBoth",1);},then:[
    {n:"alicia",f:"surprised",l:"casual",t:"…Resting doesn't mean losing."},
    {n:"alicia",f:"happy",l:"casual",t:"You're the first who didn't tell me to choose. You told me to rest. …And it's the easiest answer of all."},
    {n:"nar",t:"That afternoon, you and Alicia sit down and make a schedule together: in concert weeks she trains light but never skips, and trains hard the week after."},
    {n:"alicia",f:"happy",l:"casual",t:"Training at half isn't giving up. It's a plan. I'll use that line for interview number sixty-two."}]},
   {t:"If you're this tired, why not pick one path?",fx:G=>{add(G,"alicia","bond",1);add(G,"alicia","morale",-3);rdSet(G,"alChooseCold",1);},then:[
    {n:"alicia",f:"sad",l:"casual",t:"…You sound like everyone else."},
    {n:"nar",t:"Alicia finishes wrapping the other hand and walks into the training room without another word. The glitter stays on her cheek all day."}]}]}]},
 {id:"alx_both2",look:"casual",bg:"night",pri:2,when:G=>rdIn(G,"alicia")&&rdFl(G,"alChooseCold")&&pairAfter(G,"alx_both",4),steps:[rdMk,
  {n:"nar",t:"One in the morning. Your phone rings. Alicia, calling from backstage after a concert."},
  {n:"alicia",f:"sad",l:"casual",t:"…Sorry for calling so late. The show just ended and I remembered I have to train at five tomorrow, and I didn't want to ask anyone what I should choose."},
  {n:"alicia",f:"sad",l:"casual",t:"That day you told me to choose and I was angry. …But I still called you. Funny, isn't it?"},
  {n:"nar",t:"Behind her you can hear the crew taking down the stage.",choice:[
   {t:"I was wrong that day. You don't have to choose. Don't come at five tomorrow. Rest first, then we'll make a schedule together.",fx:G=>{rdSet(G,"alChooseCold",0);rdSet(G,"alBoth",1);add(G,"alicia","bond",3);},then:[
    {n:"alicia",f:"happy",l:"casual",t:"…I can sleep until eight?"},
    {n:"alicia",f:"happy",l:"casual",t:"Deal. But it has to be a pretty schedule. I'll stick it up in both dressing rooms."}]},
   {t:"Go to sleep. We'll talk tomorrow.",fx:G=>{add(G,"alicia","bond",1);},then:[{n:"alicia",f:"happy",l:"casual",t:"…Okay. Good night."}]}]}]},

/* ===== Chaba ===== */
 {id:"cbx_hint",look:"casual",bg:"camp",pri:22,when:G=>rdIn(G,"chaba")&&rdWk(G,"chaba")>=2&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"Friday evening. The girls are off to karaoke behind the market, loud enough to hear from the gate."},
  {n:"nar",t:"Chaba sits on a bench nearby folding hand wraps, folding the same one for the third time."},
  {n:"nar",t:"Nobody invites her. Not because they don't want to, but because everyone thinks Chaba doesn't like that sort of thing."},
  {n:"nar",t:"The van drives off. Chaba looks at the camp gate for a long time, then bends to fold the same hand wrap a fourth time."},
  {n:"chaba",f:"happy",l:"casual",t:"…Nothing."}]},
 {id:"cbx_alone",look:"casual",bg:"river_night",pri:22,when:G=>rdIn(G,"chaba")&&rdWk(G,"chaba")>=6&&rdB(G,"chaba")>=50&&!!(G.seen&&G.seen.cbx_hint)&&rdChatSeenAny(G,"chaba","cbx_friends")&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"Mali loses a temple-fair fight on points and sits crying backstage. Everyone gathers round to comfort her."},
  {n:"chaba",f:"happy",l:"casual",t:"Lost because the guard dropped. Dropped it twelve times in round three."},
  {n:"nar",t:"Everyone goes quiet. Mali cries harder. Chaba looks around, not understanding why, and walks off."},
  {n:"nar",t:"At eight, the girls go to the night market to cheer Mali up. Nobody calls Chaba."},
  {n:"nar",t:"You find Chaba alone by the river behind the camp, fixing an old fan nobody uses anymore."},
  {n:"chaba",f:"happy",l:"casual",t:"…Chaba told the truth. Why did everyone go quiet?"},
  {n:"chaba",f:"pout",l:"casual",t:"Chaba never understands how other people feel. Every time. Says it, then finds out it was wrong. …Then is alone."},
  {n:"chaba",f:"pout",l:"casual",t:"Growing up it was only boats and boxing. Never went to a night market with friends. Never went to karaoke."},
  {n:"chaba",f:"pout",l:"casual",t:"…Chaba wants to go once. Like a normal person."},
  {n:"nar",t:"The screwdriver in her hand stops turning.",choice:[
   {t:"Let's go to the night market. Right now. On the way I'll help you read how others feel, and then you tell Mali sorry yourself.",fx:G=>{add(G,"chaba","bond",4);add(G,"chaba","trust",4);rdSet(G,"cbFriend",1);},then:[
    {n:"chaba",f:"surprised",l:"casual",t:"…Right now?"},
    {n:"nar",bg:"night_north",t:"The night market is packed. Chaba walks close beside you. On the way you explain that someone crying after a loss doesn't want to hear why she lost, just that someone is there."},
    {n:"chaba",f:"happy",l:"casual",t:"…Got it."},
    {n:"nar",t:"They find the girls at the grilled meatball stall. Chaba walks straight to Mali."},
    {n:"chaba",f:"pout",l:"casual",t:"…Sorry. Chaba said it too hard. Mali fought well. The first round was very good."},
    {n:"mali",f:"surprised",l:"casual",t:"…Chaba."},
    {n:"nar",t:"Mali hugs Chaba. Chaba stands stiff as a post."},
    {n:"chaba",f:"flustered",l:"casual",t:"…Three seconds. …Five is fine."},
    {n:"nar",t:"That night Chaba tries every stall she's never tried, carries five bags of snacks, and finishes two before they reach the camp."}]},
   {t:"She was right, though. The others are just too sensitive.",fx:G=>{add(G,"chaba","bond",1);add(G,"chaba","morale",-2);rdSet(G,"cbAloneCold",1);},then:[
    {n:"chaba",f:"happy",l:"casual",t:"…Mm."},
    {n:"nar",t:"Chaba keeps fixing the fan until it works. It turns, but nobody uses it. The next week she sits at the far end of the long table, one seat further than before."}]}]}]},
 {id:"cbx_alone2",look:"casual",bg:"camp",pri:2,when:G=>rdIn(G,"chaba")&&rdFl(G,"cbAloneCold")&&pairAfter(G,"cbx_alone",4),steps:[rdMk,
  {n:"nar",t:"Everyone comes back from karaoke, still singing loudly in the van. Chaba waits to open the camp gate for them, like always."},
  {n:"nar",t:"Mali hands Chaba a little karaoke light stick. 'I got you this.' Chaba takes it, and doesn't know what to say."},
  {n:"chaba",f:"pout",l:"casual",t:"…Manager. That day you said the others were too sensitive. But Mali bought me something. What should Chaba say?"},
  {n:"nar",t:"Chaba looks at the light stick in her hand.",choice:[
   {t:"I was wrong that day. Try saying 'Thanks. Next time, can Chaba come too?'",fx:G=>{rdSet(G,"cbAloneCold",0);rdSet(G,"cbFriend",1);add(G,"chaba","bond",3);},then:[
    {n:"chaba",f:"flustered",l:"casual",t:"…Mali. Thanks. Next time, can Chaba come too?"},
    {n:"mali",f:"happy",l:"casual",t:"Sure, Chaba! Next Friday!"},
    {n:"chaba",f:"happy",l:"casual",t:"…Next Friday. Noted."}]},
   {t:"Just say thanks.",fx:G=>{add(G,"chaba","bond",1);},then:[{n:"chaba",f:"happy",l:"casual",t:"…Thanks."},{n:"nar",t:"Mali smiles and goes into her room. Chaba stands at the door holding the light stick for a long while."}]}]}]}];

const rdChatSeenAny=rdChatSeen;

/* ---------- camp talk once resolved ---------- */
const RD_TALK=[
 {need:G=>rdFl(G,"bbFree")&&rdIn(G,"baibua"),sk:[["baibua","Put it down gently, please."],["k","Baibua isn't smiling!"],["baibua","I don't feel like smiling today… but the khao soi is good, so a little smile."]]},
 {need:G=>rdFl(G,"bbFree")&&rdIn(G,"baibua"),sk:[["k","Baibua only said sorry three times today. I counted!"],["baibua","Those three times I really was wrong."]]},
 {need:G=>rdFl(G,"ttGoal")&&rdIn(G,"tabtim"),sk:[["tabtim","Lost a spar to Ploy today. No laughing it off. Rematch!"],["p","…Come on, then."]]},
 {need:G=>rdFl(G,"ttGoal")&&rdIn(G,"tabtim"),sk:[["tabtim","(Adds one more line under 'Orange Cat → National Top' on the board)"],["tabtim","Sunday is rest day, the manager said so!"]]},
 {need:G=>rdFl(G,"alBoth")&&rdIn(G,"alicia"),sk:[["alicia","Concert this week, so light training. It's a plan."],["r","Her schedule is more precise than mine."]]},
 {need:G=>rdFl(G,"alBoth")&&rdIn(G,"alicia"),sk:[["alicia","(Hums a Sportygal song in time with the pads)"]]},
 {need:G=>rdFl(G,"cbFriend")&&rdIn(G,"chaba"),sk:[["chaba","…Mali. How do you feel today?"],["m","Chaba asked! I'm good~ really good."]]},
 {need:G=>rdFl(G,"cbFriend")&&rdIn(G,"chaba"),sk:[["tabtim","Chaba scored thirty-eight! Haha!"],["chaba","…One more song."]]}];

/* ---------- Alicia's concert weeks ---------- */
const AL_GIG_PLACE=["Lopburi","Bangkok","Khon Kaen","Hat Yai","Chiang Mai","Pattaya"];
const alGigS=G=>(G.alGig=G.alGig||{n:0,next:null,ann:null});
const alGigShare=G=>Math.min(40000,20000+2000*alGigS(G).n);
function alGigOn(G){return rdIn(G,"alicia");}
function alGigBooked(G,abs){return (G.bookings||[]).some(b=>(b.a==="alicia"||b.b==="alicia")&&absWeek(G)+(b.week-G.week)===abs);}
function alGigPlan(G,rng){const S=alGigS(G),now=absWeek(G);S.next=now+4+Math.floor((rng?rng():Math.random())*3);while(alGigBooked(G,S.next))S.next++;}
/* fights can't be booked for her in a concert week (acceptOffer asks) */
function alGigBlock(G,id,week){if(id!=="alicia"||!G.alGig||G.alGig.next==null)return null;return absWeek(G)+(week-G.week)===G.alGig.next?"Alicia has a Sportygal concert that week. She can't take a fight.":null;}
/* runs after the week's training (engine.weekTrain) */
function alGigWeek(G,rng){if(!alGigOn(G))return;const S=alGigS(G),now=absWeek(G),f=G.F.alicia;
  if(S.next==null||S.next<now){alGigPlan(G,rng);return;}
  if(S.next===now){const both=rdFl(G,"alBoth"),mul=both?.6:.5;
    for(const k in (f.gains||{})){const cut=f.gains[k]*(1-mul);f.a[k]=Math.max(0,f.a[k]-cut);f.gains[k]-=cut;}
    f.fatigue=Math.min(100,(f.fatigue||0)+(both?6:12));const sh=alGigShare(G);G.cash+=sh;G.rep=Math.round(((G.rep||0)+.1)*100)/100;S.n++;
    (G.log=G.log||[]).push(`♪ Alicia sang a Sportygal concert in ${AL_GIG_PLACE[(S.n-1)%AL_GIG_PLACE.length]} The camp took a share of ฿${sh.toLocaleString()}${both?" · Light training, as planned":" · Half training, more fatigue"}`);
    alGigPlan(G,rng);return;}
  if(S.next-now===2&&S.ann!==S.next){while(alGigBooked(G,S.next))S.next++;if(S.next-now!==2)return;S.ann=S.next;(G.pops=G.pops||[]).push({id:"al_gig",k:"al_gig",at:S.next});}}
const alGigWkLabel=(G,abs)=>{let w=G.week+(abs-absWeek(G));while(w>52)w-=52;return w;};
if(typeof POP_DYN!=="undefined")POP_DYN.al_gig=(G,q)=>{const f=G.F.alicia;if(!f)return null;const S=alGigS(G),both=rdFl(G,"alBoth");
  return {ic:"♪",t:"Alicia's concert week",d:`Alicia has a Sportygal concert in ${AL_GIG_PLACE[S.n%AL_GIG_PLACE.length]} in week ${alGigWkLabel(G,q.at)} · No fights can be booked for her that week. ${both?"Light training, as planned":"Half training, and more fatigue"}`,
    res:`The camp will take a share: ฿${alGigShare(G).toLocaleString()}`,faces:[f]};};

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
const rlBond=(c,n)=>({inject:G=>{add(G,c,"bond",n);return [rlN(`Bond with ${G.F[c].name} +${n}`)];}});
const rlInC=c=>G=>rlOk(G,c);

const RL_CHATS={
 baibua:[
  {id:"bbl_khaosoi",x:[["Auntie Daeng's khao soi comes with a boiled egg. At home we don't add one.",[["Which do you prefer?",2,"…The way I eat it with you."],["Want to try ordering it your home style?",1,"Auntie Daeng said she can, but it's ten baht extra."],["Boiled egg's nice.",1,"Good."]]],["When I was little, Mum packed khao soi in a tiffin carrier for Dad's camp every holy day.",[["Homesick?",2,"…I miss it. But here there are people to eat with now."],["Your mum's kind.",1,"Kind. The tiffin carrier's still at home."],["Is it far?",0,"Not far. Same city."]]],["On the next day off I'll make you khao soi, Mum's recipe.",[["Can't wait.",2,"…If it's not good, tell me straight."],["Can I help chop vegetables?",2,"Sure. Are you good at slicing shallots?"],["Don't go to any trouble",0,"…It's no trouble."]]]]},
  {id:"bbl_weave",x:[["I can weave. Grandma taught me at seven.",[["You can weave?",1,"Teen chok pattern. Very slow — three months a piece."],["Your hands can punch and weave.",2,"…The same hands. After punching I rest before weaving, or the thread goes slack."],["Why not just buy one?",0,"Weaving it yourself puts your heart in it."]]],["My favourite pattern is the naga. Grandma says it protects whoever wears it.",[["Will you weave one for me?",2,"…I'm already weaving one. But I won't say whose."],["Pretty pattern.",1,"Beautiful, but hard."],["A naga? Scary.",0,"Not scary. Kind."]]],["If my hands shake when I weave, it means my heart isn't settled yet.",[["Are your hands steady today?",2,"…Steady. Ever since you came and sat beside me."],["Try resting first.",1,"Rest."],["Practise and it'll pass.",0,"…Jao."]]]]},
  {id:"bbl_loud",x:[["Today I shouted in the ring again, and didn't apologise to anyone after.",[["Great job",2,"…Feels strange. But light."],["Did anyone say anything?",1,"Kati said Baibua was cool."],["What did you shout?",0,"'Another one!'"]]],["I still don't know which one is me, but I'm not in a hurry now.",[["No need to rush.",2,"…Yes. Let's find out slowly, together."],["I like both.",1,"…You like the shouting one too?"],["Does it matter?",0,"It matters to me."]]],["If I'm frowning tomorrow, don't be alarmed. Just sleepy.",[["Okay. You can frown.",2,"…Thank you. No one's ever allowed me that."],["Go to bed early.",1,"Sleep."],["Better to keep smiling.",0,"…Jao."]]]]},
  {id:"bbl_dad",x:[["Dad can walk further now. Today he walked three laps of the lotus pond.",[["I'm glad",2,"…I cried when Mum sent the clip."],["Your dad's much stronger.",1,"Takes his medicine on time. Mum makes sure."],["How long until he recovers?",0,"I don't know."]]],["Dad asked if this camp is looking after me well.",[["What did you tell him?",2,"I said good. So good I don't want to go home. …I didn't tell Dad that part."],["I'll take good care of you.",2,"…I'll tell Dad."],["Your dad worries.",1,"Every day."]]],["Will you visit Dad with me one day?",[["Definitely",2,"…Dad will teach you to keep your guard up. Be ready."],["Will your dad mind?",1,"Dad will ask a lot."],["If I'm free.",0,"…Jao."]]]]},
  {id:"bbl_kati",x:[["Kati's teaching me to speak up — shouting 'Dinner!' across the camp.",[["Did it work?",1,"Fourth try. Kru Daeng jumped."],["Kati's a good teacher.",2,"Good. But I taught Kati neck massage in return — she presses a bit hard."],["Don't be too loud.",0,"…Jao."]]],["We're sisters of the same Tha Sao lineage, but nothing alike.",[["How are they different?",2,"Kati fights with her heart. I fight with a fear that won't give up."],["But you're close.",1,"Close. Kati often sleeps in my room."],["That's good.",0,"Good."]]],["Kati secretly asked if I like you.",[["What did you say?",2,"…I said it's a secret. But my face went red before I spoke."],["Kati's nosy.",1,"Kati knows everything at camp."],["You don't have to answer.",0,"…I didn't answer."]]]]},
  {id:"bbl_spa",x:[["Mum sent spa-recipe massage oil for the whole camp.",[["Thank your mum for me.",1,"Mum says you should use it first."],["Can you give me a massage?",2,"…Yes. But no complaining that it hurts."],["Smells nice.",1,"Lemongrass and plai."]]],["At the spa I couldn't massage clients — I had to stand at reception. But I'm the best masseuse in the family.",[["That's a shame",2,"…Here I can massage the people I want to."],["Why didn't you tell your mum?",1,"I did. Mum said my face sells better than my hands."],["Greeting matters too.",0,"…Jao."]]],["If I opened a massage room at this camp one day, would anyone come?",[["Of course. I'll book the first slot.",2,"…Booked. I've written it down."],["Every fighter should come.",1,"Kru Daeng too. His knees are so stiff."],["Try it.",1,"Try it."]]]]},
  {id:"bbl_rain",x:[["It's pouring. I love listening to rain on the tin roof.",[["Want to listen together?",2,"…Yes. Sit right here."],["Why do you like it?",1,"It's so loud nobody can hear me sing."],["Every rain soaks the whole camp.",0,"…Jao."]]],["I sing a northern lullaby Grandma taught me.",[["Will you sing for me?",2,"…Wait until the rain is heavier."],["Does your grandma sing well?",1,"Lovely. I sing more off-key than Grandma."],["I won't understand a word.",0,"It's fine."]]],["…The rain's heavy now. I'm singing. Don't laugh.",[["I won't laugh. It's beautiful.",2,"…Really, nice?"],["Sing another one.",2,"One more song. The rain's about to stop."],["A bit too quiet.",0,"The rain's loud."]]]]},
  {id:"bbl_tough",x:[["Someone told me today I look too delicate to box.",[["He doesn't know you.",2,"…Yes. And I didn't even apologise to him."],["What do you say?",1,"I said, 'Want to train together?' He ran off."],["Ignore them",1,"I don't mind anymore."]]],["A lotus in the pond looks fragile, but its roots run very deep. Grandma says so.",[["Just like you.",2,"…You sound just like Grandma."],["Your grandma's wise.",1,"Grandma's the wisest in the family."],["Bua is Bua.",0,"…Jao."]]],["If I fall, I'll get up slowly, but I'll get up every time.",[["I'll wait every time.",2,"…Thank you."],["Better not to fall at all.",1,"…It's okay to fall sometimes."],["Better to get up fast.",0,"Slowly."]]]]},
  {id:"bbl_star",x:[["The stars on the mountain are clearer than at camp.",[["Want to go up the mountain?",2,"…Let's go. Next day off."],["It's pretty here too.",1,"Lovely. Because someone's watching with me."],["Hard to see any.",0,"…Too many city lights."]]],["As a kid I lay on the roof of Dad's camp, counting stars with him.",[["How many did you count?",1,"Past a hundred, I always fell asleep."],["Want to count with me?",2,"…Count along. If I fall asleep, don't wake me."],["Roofs are dangerous.",0,"Dad held on to me."]]],["That one's the brightest. I've made a wish on it.",[["What did you wish?",2,"…Can't say. But it's about the person sitting next to me."],["For a win?",1,"No."],["You can't wish on stars.",0,"…Yes."]]]]},
  {id:"bbl_after",need:G=>typeof rgdL==="function"&&rgdL(G,"baibua"),x:[["…Bua. You can call me Bua now.",[["Bua",2,"…Yes. Hearing it makes my heart race."],["Shy?",1,"Shy. Don't tease."],["Baibua is fine.",0,"…Bua is better."]]],["Mum asked when I'm bringing my boyfriend home.",[["This Saturday",2,"…Mum will greet you herself. Get ready for a spa smile."],["You told your mum?",1,"Mum guessed by herself."],["Not ready yet",0,"…Jao."]]],["With you I don't have to be anyone.",[["Just being Bua is enough.",2,"…Yes. This Bua."],["Same here",2,"…Then let's be ourselves together."],["Good",0,"Good."]]]]}],
 tabtim:[
  {id:"ttl_somtam",x:[["Manager! I've pounded crab and pla ra som tam for the whole camp!",[["How spicy?",1,"Ten chillies. Kru Daeng broke into a sweat, haha."],["Give me the biggest plate.",2,"The biggest plate's already yours. I set it aside."],["I don't eat pla ra.",0,"Oh! Not eating pla ra means you're not human — kidding, I'll make the Thai style."]]],["Mum's sold som tam at the morning market for thirty years. I pounded my first mortar at five.",[["Like boxing.",2,"Right! Pestle rhythm, punch rhythm — that's why my punches are heavy, haha."],["Your mum's amazing.",1,"Amazing. Sold out before nine every day."],["Five years old?",0,"Pounded and cried — spicy eyes."]]],["Help me pound som tam tomorrow? I'll teach you the secret recipe.",[["Definitely",2,"The secret is to squeeze the lime at the end. Don't tell anyone!"],["I don't know how.",1,"I'll teach you. You're smart."],["Just buy them",0,"…Not the same vibe."]]]]},
  {id:"ttl_brothers",x:[["Phet sent a clip of himself training village kids. He's kinder to them than to me, haha.",[["Jealous?",1,"A bit! As a kid I was his punching bag."],["He's proud of you.",2,"…He never says it, but he posts my clip after every fight."],["That's good.",0,"Good."]]],["Nin still types short every message: 'Good.' 'Not good.' 'Eat.'",[["Still, it's communicating.",2,"Right! I've decoded all three words."],["He's a man of few words.",1,"So little."],["You didn't like it?",0,"I like it, but I wish he'd type more."]]],["If all three siblings ever fought on the same card, I'd cry before the bell.",[["Go ahead and cry.",2,"…I won't laugh to cover it. Promise."],["That'd be a great fight.",1,"The best in the world."],["Don't get ahead of yourself.",0,"Haha, too late."]]]]},
  {id:"ttl_ranking",x:[["The national rankings updated. I'm up to seven!",[["Amazing!",2,"Seven! Six more! I've written it on the board."],["Up two ranks.",1,"Two ranks in three months. By my maths, number one in a year and a half!"],["Rank doesn't matter.",0,"…It matters to me."]]],["But this time I didn't sneak training at four a.m. I rested on Sunday like you said.",[["See? You rested and still improved.",2,"…It's true. I didn't believe it for so long."],["Good",1,"So good!"],["A little secret training is okay.",0,"Can't. You ordered me."]]],["Tonight I'm treating the whole camp to som tam, celebrating rank seven!",[["I'll pay.",2,"No! My treat! You pay when I reach number one."],["On my way",1,"Let's go!"],["You'll treat for every rank?",0,"Every rank! Haha."]]]]},
  {id:"ttl_fah",x:[["Fah challenged me to a chilli-eating contest again. I lost this time.",[["How did you lose?",1,"Fah sneaked milk first! Cheat! Haha."],["You two are really close.",2,"Best friends. Fah's stubborn but the kindest at camp."],["Don't eat too spicy.",0,"My stomach's made of iron."]]],["Fah says I laugh so loud the temple dogs bark.",[["?",1,"True! The temple dogs bark every time."],["I like your laugh.",2,"…When you say that, I can't laugh at all."],["Quieter would be nice.",0,"I don't know how to be quiet."]]],["Fah invited me to fix bikes with her tonight. I can't fix anything, but I hold a torch well.",[["Go.",1,"Let's go!"],["Holding the torch is helping.",2,"Right! The torch is most important. Fah says so."],["Mind your hands.",0,"I'm careful."]]]]},
  {id:"ttl_mor",x:[["I played mor lam in the gym. Kru Daeng told me to turn it down.",[["Turn it up.",2,"Kru Daeng was swaying his hips too! I saw, haha."],["What's she singing?",1,"Lam toei! The rhythm's like a kick."],["Turn it down a little.",0,"…Turned down."]]],["My dad plays the khaen really well. He played it while I slept as a kid.",[["Your dad sounds warm.",2,"…Dad never came to watch me fight, but he played the khaen every night for me to sleep."],["Is the khaen hard?",1,"Hard. I tried and got no sound."],["Cute",1,"So sweet."]]],["If Dad ever came to watch me fight, I'd want him to play the khaen as I walk out.",[["I'll invite your dad myself.",2,"…Really, Manager? I'm going to cry."],["Your dad will come.",1,"…I hope so."],["Request a walkout song instead.",0,"Not the same."]]]]},
  {id:"ttl_kids",x:[["My youngest sister got into university! I've paid her first term's fees!",[["You're both amazing.",2,"…I cried transferring the money, haha. Didn't even laugh to cover it."],["Proud?",1,"So, so proud."],["Is it expensive?",0,"Expensive, but worth it."]]],["My sister says she'll be a doctor and fix Dad's back.",[["Your family's wonderful.",2,"…So I have to keep fighting until she graduates."],["A doctor? Impressive.",1,"Way smarter than me."],["That's a long way off.",0,"Six years."]]],["Sometimes I want money left over to buy myself something.",[["Buy it. You've earned it.",2,"…New running shoes. I've been eyeing them for three months."],["Let's plan your money.",1,"Help me make a budget."],["Save first.",0,"…True."]]]]},
  {id:"ttl_ploy",x:[["Ploy held pads for me for thirty minutes without a single complaint.",[["Ploy's kind.",1,"Kind in a quiet way."],["You're friends now.",2,"…Right. At first I needled her. Now I ask her to teach me punches."],["Is Ploy good?",0,"Brilliant! A genius."]]],["Ploy says I don't need to be better than anyone, just better than myself yesterday.",[["Ploy's right.",2,"…I've written that under the board."],["You sound like a coach.",1,"Ploy's a teacher without knowing it."],["Easy to say.",0,"Right. Hard to do."]]],["Tomorrow Ploy and I are opening a kick class for the Korat kids at the camp.",[["Great idea.",2,"Korat boxing, two styles: punches and kicks! Haha."],["How many Korat kids?",1,"Two. But two is a class."],["Don't scold the kids.",0,"I won't scold. Ploy scolds instead."]]]]},
  {id:"ttl_night",x:[["Eleven p.m. and I still can't sleep. Nervous about tomorrow's fight.",[["Want to talk?",2,"Let's talk! Until I'm sleepy."],["Go to sleep.",1,"…I tried."],["Try counting sheep.",0,"I'm at three hundred."]]],["As a kid, before fights, Mum would rub my feet till I fell asleep.",[["Do you miss your mum?",2,"…Miss her so much. I called and she was already asleep."],["I can massage them for you.",2,"…Really? I'm getting shy."],["Your mum's kind.",1,"The kindest."]]],["Sleepy now. Thanks for talking with me.",[["Sweet dreams. You'll win.",2,"…If I lose I won't laugh it off. But I'll win!"],["You can sleep now.",1,"Good night."],["Wake up on time tomorrow.",0,"I'll be up on time!"]]]]},
  {id:"ttl_cat",x:[["Do you know why people call me Orange Cat?",[["Because of your orange hair?",1,"Partly! The other part: as a kid I climbed a mango tree and couldn't get down."],["Because you're cute.",2,"…Don't say that while I'm eating. I'll choke."],["I don't know",0,"Haha, I'll tell you another day."]]],["Phet gave it to me, and the whole village followed.",[["Cute name.",2,"This year's rocket is named Orange Cat too!"],["Do you like that name?",1,"I didn't like it at first. Now I do."],["That's nice.",0,"Good."]]],["You can call me Orange Cat, but only when it's just us two.",[["Orange cat",2,"…Meow, haha. Didn't mean it!"],["Why only the two of us?",1,"Because when others say it I don't get shy."],["Tabtim is better.",0,"…Fine"]]]]},
  {id:"ttl_after",need:G=>typeof rgdL==="function"&&rgdL(G,"tabtim"),x:[["Manager — can I just call you Phi now?",[["Of course",2,"Phi… oh no, so embarrassing, haha."],["Why not?",1,"Because 'Manager' is too long. I'm in a hurry."],["Same as before is fine.",0,"…Fine"]]],["Mum says if I bring my boyfriend home to Korat, she'll make duck larb.",[["Let's go eat duck larb.",2,"Mum's going to ask you ten questions. Get ready!"],["Your mum knows already?",1,"I didn't tell her. My face went red by itself."],["Another day",0,"…All right."]]],["With you, I don't have to laugh to cover anything.",[["It's okay to cry.",2,"…I know now. That's why I can laugh for real."],["Good",1,"So good."],["Keep laughing.",1,"I'm really laughing. Not covering."]]]]}],
 chaba:[
  {id:"cbl_boat",x:[["…Can't go out on a boat today. No sea.",[["Miss the sea?",2,"…Mm. Here there's only river. Rivers have no waves."],["Want to go boating on the river?",2,"…Longtail boat is fine. Tomorrow."],["Train instead.",0,"…Trained already."]]],["On a boat no one needs to talk. Just watch the wind.",[["You like not having to talk?",2,"…Mm. People on a boat understand without talking."],["What can the wind tell you?",1,"…When rain comes, where the fish are."],["Isn't it lonely not talking?",0,"…Not lonely."]]],["…Go paddling tomorrow. You paddle, Chaba watches the wind.",[["Deal",2,"…No paddling in circles."],["I can't paddle.",1,"…Chaba will teach."],["Chaba should paddle.",0,"…Fine"]]]]},
  {id:"cbl_brother",x:[["Brother sent a photo. He walked to the end of the pier.",[["I'm glad",2,"…Chaba cried. Don't tell."],["He's amazing.",1,"…Brother says Chaba is better."],["How far?",0,"…Thirty steps."]]],["When Brother got hurt, Chaba fixed his wheelchair every week.",[["You've always looked after him.",2,"…Brother looked after Chaba first, when we were kids."],["That's why you're good at fixing things.",1,"…Mm."],["Tired?",0,"…No."]]],["…Brother asked what kind of person you are.",[["What did you say?",2,"…Kind. Answers short. Brother laughed."],["I'd like to talk to your brother.",2,"…Video call tonight. Brother talks southern fast. Don't be upset if you can't follow."],["Just say I'm good.",0,"…Already did."]]]]},
  {id:"cbl_mali",x:[["…Mali taught Chaba to make khanom krok.",[["Did it work?",1,"…Burnt three holes."],["You're close now.",2,"…Mm. Like when we were little. Mali still follows Chaba everywhere."],["Good?",0,"…Mali said it was tasty. A lie."]]],["When Mali was six, Chaba had to move away. Didn't say goodbye.",[["You've found each other now.",2,"…Mm. Eleven letters. Chaba gave them to Mali."],["Are you sad?",1,"…Sad for ten-some years."],["Does Mali remember?",1,"…Remembers. Mali remembers everything."]]],["…Mali hugs Chaba every morning. Five seconds.",[["Are five seconds enough?",2,"…Six is okay, if it's Mali."],["You didn't like it?",1,"…Like it. Don't tell Mali."],["Tell her to stop.",0,"…Won't say."]]]]},
  {id:"cbl_food",x:[["…This shop's tai pla curry. Not tasty.",[["So which is good?",2,"…Mum's shop in Phuket. Or Chaba cooks."],["Cook for me.",2,"…It's spicy. No complaining."],["Edible is enough.",0,"…Not enough."]]],["Chaba's family has twenty restaurants across the south.",[["Twenty!",1,"…Twenty-three now."],["You tasted every shop?",2,"…Tasted at every shop every month. As a kid it was Chaba's job."],["So rich.",0,"…Not rich. Tired."]]],["On Sunday, Chaba cooks sour curry for the whole camp.",[["Can't wait.",2,"…You get the big bowl."],["Can I help?",1,"…Wash the vegetables."],["It's not spicy.",0,"…Spicy."]]]]},
  {id:"cbl_words",x:[["…Chaba is practising talking longer today.",[["Say something to me.",2,"…Today the weather's good, training was good, Mali smiled, you smiled, Chaba… that's all."],["Why practise?",1,"…So I don't say it wrong."],["You don't need to practise.",1,"…Want to practise."]]],["Others talk long. Chaba keeps up listening, but can't answer in time.",[["I can wait.",2,"…Thanks. You wait well."],["You can type your answer.",1,"…Typing is slower than talking."],["Short answers are fine.",1,"…Mm."]]],["…Today Chaba talked to you longer than all month.",[["I can feel it.",2,"…How does it feel?"],["Talk a bit more.",2,"…No. Enough. More tomorrow."],["You count them?",0,"…Rin taught me."]]]]},
  {id:"cbl_cat",x:[["The same stray cat. It has a name now.",[["What's its name?",2,"…Lom Tai. South Wind."],["Name it and you'll love it.",2,"…Loved it already. Can't help it."],["Who named it?",1,"…Chaba."]]],["Lom Tai sleeps on the kick pad every afternoon.",[["Chaba lets it?",1,"…Fine. Use another pad."],["So sweet.",2,"…Took photos. A hundred and twelve."],["Shoo it off.",0,"…No."]]],["If Chaba goes back south, Lom Tai comes too.",[["What about me?",2,"…You come too."],["Good",1,"…Mm."],["That's a long trip.",0,"…By boat."]]]]},
  {id:"cbl_storm",x:[["…Storm tonight.",[["Were you scared?",1,"…Not scared. But not sleeping."],["Want me to stay with you?",2,"…Stay. Don't ask why."],["Close the window too.",0,"…Closed."]]],["The night my brother's boat capsized, it was a storm like this.",[["You don't have to tell me.",2,"…Thanks. Won't tell. Just sit."],["How old were you then?",1,"…Thirteen."],["You're safe now.",1,"…Mm."]]],["…The wind's dropping.",[["You can sleep now.",2,"…Sleep. Don't go yet. Five minutes."],["I'll stay till morning.",2,"…Not till morning. …Till morning is fine."],["What a lovely dream",1,"…Sweet dreams."]]]]},
  {id:"cbl_karaoke",x:[["…Chaba scored forty-five at karaoke.",[["Up from thirty-eight.",2,"…Mm. Practised in the shower."],["What's she singing?",1,"…A southern country song. Tabtim picked."],["Sing me some.",1,"…No. Embarrassing."]]],["Mali says Chaba isn't off-key, just slow.",[["Mali's right.",2,"…Slow because I listen to the music."],["Slow is fine.",1,"…Mm."],["Try faster.",0,"…No."]]],["Next time at karaoke, you sing a duet with Chaba.",[["Deal",2,"…Pick a slow song too."],["I can't sing.",1,"…Chaba can't sing either. Even."],["Solo is better.",0,"…Fine"]]]]},
  {id:"cbl_sail",x:[["…Chaba was a sailor too.",[["Were you good?",1,"…Regional silver medal."],["Why didn't you keep racing?",2,"…Chose boxing. Boxing doesn't wait for wind."],["Is sailing hard?",1,"…Hard. You have to listen to the wind."]]],["Boxing and boats are the same. Wait for the moment.",[["That's why you fight in bursts.",2,"…Wait long, then go all at once."],["Interesting.",1,"…Mm."],["Boxing should attack.",0,"…Wait."]]],["…One day Chaba will take you sailing.",[["Waiting for that day.",2,"…No seasickness."],["I can't swim.",1,"…Chaba can swim. Don't be scared."],["Is it dangerous?",0,"…Not if you listen to Chaba."]]]]},
  {id:"cbl_after",need:G=>typeof rgdL==="function"&&rgdL(G,"chaba"),x:[["…You free?",[["Empty",2,"…Nothing. …Come down for a bit."],["Always free for you.",2,"…Don't say that. Embarrassing."],["Is something up?",0,"…Nothing."]]],["Chaba's not good at saying feelings.",[["You don't have to tell me.",1,"…Want to say it."],["Try one word at a time.",2,"…Like… manager… a lot. The end."],["I already knew.",1,"…How did you know?"]]],["…Today you can't move. Chaba's leaning on your shoulder.",[["Lean all night if you like.",2,"…My shoulder went numb all night."],["I won't move at all.",2,"…Good."],["Can I move a little?",0,"…No."]]]]}],
 alicia:[
  {id:"all_vlog",x:[["I filmed a vlog at the camp today. Mali stole every scene.",[["Mali's adorable.",1,"So cute the views beat my own clips."],["Can I see?",2,"Sure. It's edited. You get to see it first."],["Don't film me.",0,"…Already filmed. Just your arm."]]],["A comment said this camp looks warm. I replied that it really is.",[["You spoke from the heart.",2,"…The first time I didn't need a script."],["Good that people like it.",1,"Three people already want to sign up for classes."],["Watch out for nasty comments.",0,"I'm used to it."]]],["Next episode I want to film you doing the accounts, with sad music.",[["No way.",1,"Haha, then exciting music instead."],["Film it, but don't show my face.",2,"Deal. Just hands and a calculator. People will love it."],["I'm not interesting.",0,"…To me you are."]]]]},
  {id:"all_band",x:[["Mabelle and Minnie want to know when you're coming to a concert.",[["Next show, then.",2,"I've booked you a front-row seat. Don't wave the light stick too hard."],["I don't like loud noise.",1,"I'll bring you earplugs."],["If I'm free.",0,"…You're free. I checked your schedule."]]],["Minnie still keeps asking for Kru Daeng's number.",[["Give it to him.",1,"Haha, Kru Daeng will run off and become a monk."],["Your band is fun.",2,"…Fun. I'm lucky to have them."],["Absolutely not.",0,"I'm forbidding it too."]]],["Sometimes I think if it weren't for the band, I'd have quit boxing long ago.",[["Why not?",2,"Because the band pays for my training, and there's someone to cheer when I'm down."],["Boxing and the band help each other.",2,"…Yes. They don't compete. You understand."],["You're overthinking it.",0,"…Maybe."]]]]},
  {id:"all_mom",x:[["Mum bought me a sunflower. It's not even my birthday yet.",[["Your mum misses you.",2,"…Mum said she saw it at the market and thought of me."],["Just one?",1,"One flower every year. A tradition."],["Sunflowers are lovely.",1,"They turn toward the sun, like I turn toward the stage."]]],["Mum never told me to choose. She just asks if I've eaten.",[["Your mum's wise.",2,"…The wisest."],["Your mum worries.",1,"Worries, but never forces."],["That's good.",0,"Good"]]],["One day I'll bring Mum to watch me fight at this camp.",[["I'll save her a seat.",2,"…Mum will bring a light stick. Not a boxing one."],["Will your mum like it?",1,"She'll love it. Mum likes places where people eat together."],["Is it far?",0,"Lopburi. Not far."]]]]},
  {id:"all_english",x:[["Mali asked me to teach her English. The first sentence she wanted was 'Where is the toilet.'",[["That's useful.",1,"The most useful."],["Are you a good teacher?",2,"Mali learns fast. Now she says 'I'm hungry' every hour."],["Teach me too.",1,"Sure. First sentence: 'You look tired, go to sleep.'"]]],["As a kid, Thai kids teased me for being a foreigner who speaks Thai, and foreign kids for being Thai who speaks English.",[["You're both",2,"…Both. Just like the band and boxing."],["That'll hurt",1,"It hurt then. Not now."],["Ignore them",0,"…Okay."]]],["Now I like that I don't have to pick one language.",[["I like it when you mix them.",2,"Really? …Thank you. A little embarrassing."],["That's cool.",1,"Cool. Yes."],["You can speak all Thai.",0,"…Okay."]]]]},
  {id:"all_rin",x:[["Rin and I watched tape together last night. Rin counts, I watch faces.",[["You two complement each other.",2,"Rin says I read people better than she does. I've written that down."],["Who's better?",1,"Not telling. Rin would be angry."],["Isn't that late?",0,"Two a.m. Rin says that's the average."]]],["Rin is the first person at this camp who's never mentioned my looks.",[["Rin only looks at skill.",2,"…Yes. That's what I like most."],["Rin doesn't talk much.",1,"Few words, but straight."],["Strange?",0,"…It's strange to me."]]],["Rin taught me to log concert stats. I sang off-key three times in twenty songs.",[["Sounds good.",1,"Rin says it's below the industry average, ha."],["Don't let the numbers stress you.",2,"…Yes. Just logging for fun."],["That's very few.",0,"Three is a lot."]]]]},
  {id:"all_tired",x:[["Tonight after training I'm going to dance rehearsal.",[["Rest sometimes",2,"…I'm resting. Ten minutes. Kidding — I'll rest for real."],["Can you manage?",1,"I'm fine. Just shaky legs."],["Great job",0,"…Thank you."]]],["Since our talk that day, I've tried resting all of Monday.",[["How did it feel?",2,"…Tuesday I kick harder. Strange."],["Good",1,"Good"],["Don't you lose training?",0,"No loss. A gain."]]],["Next Monday, shall we do something that isn't boxing or singing?",[["Let's go. Where to?",2,"Ride bikes around the moat. No vlog."],["Sleep all day instead.",1,"…Fine. Separate rooms."],["Another day",0,"…Okay."]]]]},
  {id:"all_fans",x:[["A fan letter came to the camp — from a ten-year-old girl.",[["What did it say?",2,"'Alicia made me brave enough to learn boxing.' …I read it three times."],["So sweet.",1,"There's a drawing too. I'm wearing blue gloves."],["Lots?",0,"Ten or more a month."]]],["I'll answer every one, in my own handwriting.",[["Can I help with the stamps?",2,"…Yes. Stick them on straight."],["That's tiring.",1,"A good kind of tired."],["Couldn't you type them?",0,"No. It has to be handwritten."]]],["If this girl ever comes to fight at this camp, I'll coach her myself.",[["Our camp will be waiting.",2,"…That's a promise."],["You'll be a great coach.",2,"A coach who can sing too."],["That's a long time.",0,"Ten years. I can wait."]]]]},
  {id:"all_sunflower",x:[["The Lopburi sunflower fields are in bloom.",[["Want to go see it?",2,"…I'd love to. No photos, just looking."],["Is it pretty?",1,"The most beautiful in the world."],["It's far",0,"…Okay."]]],["As a kid I ran into the field and got lost. Mum searched for two hours.",[["Your mum must have panicked.",2,"Mum didn't scold me. She just hugged me really tight."],["How did you get lost?",1,"The flowers were taller than me."],["Naughty.",0,"Naughty, yes."]]],["If we go to the field, don't let go of my hand. I'll get lost.",[["I won't let go.",2,"…Good. I'll remember."],["You're grown up, you won't get lost.",1,"I can. The flowers are taller than some people."],["Use GPS.",0,"…Very romantic."]]]]},
  {id:"all_stage",x:[["Before a concert I wrap my hands, like before a fight.",[["Why not?",2,"It calms me. My hands know they have to fight."],["That's odd.",1,"Mabelle says it's weird too."],["Doesn't it hurt your hands?",0,"The wraps are thin."]]],["On both kinds of stage, I'm scared every time.",[["Scared, but you go up anyway.",2,"…Yes. That's what I'm proud of."],["Afraid of what?",1,"Afraid of messing up in front of so many people."],["It's not scary at all.",0,"…For you."]]],["Next time, will you stand by the stage? Both kinds.",[["Every time.",2,"…I'll look for you before every start."],["Ringside, sure.",1,"The concerts too. Non-negotiable."],["Not sure if I'm free.",0,"I checked. You're free."]]]]},
  {id:"all_after",need:G=>typeof rgdL==="function"&&rgdL(G,"alicia"),x:[["The label asked if I have a boyfriend.",[["What did you say?",2,"I said yes, and nothing more. The band manager fainted."],["You don't have to answer.",1,"…I want to answer."],["Is that a problem?",1,"A little. But I can choose for myself."]]],["Mabelle says since you came along, my love songs got better.",[["Really?",2,"…I sing thinking of someone."],["Mabelle's teasing you.",1,"Every day."],["You always sing well.",1,"Thank you. But now it's better."]]],["You never told me to choose, so I chose you myself.",[["I'm so happy.",2,"…Me too. No need to log it as a statistic."],["You can choose more than one thing.",2,"I choose the band, boxing, and you. All of it."],["So serious.",0,"…I'm serious."]]]]}]};

const RL_EV=[];
/* quarrel 1 / quarrel 2 / care, one set per champion */
const RL_SCN={
 baibua:{q1:{bg:"camp",s:[rlN("Baibua folded your laundry by colour, light to dark, and put it away without telling you."),rlN("You spend half an hour looking for your favourite shirt; it's folded at the very back."),rlS("baibua","flustered","Sorry. I just wanted your room to be tidy…")],
   good:"Thanks, but next time just ask first. No need to apologise.",goodR:[rlS("baibua","happy","…No apology, but ask first. Got it."),rlN("Next day Baibua knocks: 'May I fold your shirts?' and actually waits for the answer.")],
   bad:"You don't have to do everything for me.",badR:[rlS("baibua","pout","…Jao."),rlN("Baibua keeps away from your room all day. That evening you see her folding everyone's hand wraps instead."),rlS("baibua","flustered","I like looking after people. It's how I say I care."),rlN("You hand her a shirt to fold. Baibua smiles softly.")]},
  q2:{bg:"night",s:[rlN("You forgot Baibua's father's birthday, though she told you and you promised to call."),rlN("Baibua says nothing, wearing her spa-counter smile all day."),rlS("baibua","happy","It's fine. Dad didn't mind.")],
   good:"That's your spa smile. You don't have to smile. It was my fault.",goodR:[rlS("baibua","pout","…I'm hurt. Hurt that you forgot."),rlN("That night you call her father a day late. He laughs and teaches you a knee massage over the phone."),rlS("baibua","happy","…This time it's a real smile.")],
   bad:"Thanks for not minding.",badR:[rlS("baibua","happy",""),rlN("Two days later you hear her kicking the bag late at night. You go and apologise properly."),rlS("baibua","pout","…I said it was fine, but it wasn't. Next time I'll say so.")]},
  care:{bg:"night",s:[rlN("Your back hurts too much to get up after hauling sandbags all day. Baibua comes in with her mother's massage oil."),rlS("baibua","happy","Lie on your front. No complaining that it hurts."),rlN("Her hands press exactly where it hurts — firm but not painful, as if she knows every muscle."),rlS("baibua","flustered","At the spa I never got to massage anyone. Today I'm doing it because I want to."),rlN("Half an hour later you fall asleep without noticing, and wake under a blanket woven in teen chok pattern.")]}},
 tabtim:{q1:{bg:"food",s:[rlN("Tabtim tells the long table about you tripping over the bell cord. Everyone roars."),rlN("You smile along but don't laugh. She notices.")],
   good:"It's funny, but I'm tired today. Can we talk about something else?",goodR:[rlS("tabtim","flustered","…Oh, I'm sorry. I couldn't read you."),rlN("That night Tabtim hands you a box of mango sticky rice: 'Apology fee, haha… I really am sorry.'")],
   bad:"You don't have to tell everyone every story about me.",badR:[rlS("tabtim","sad","…I didn't mean it."),rlN("Tabtim is silent all meal, and the long table goes quiet too. Fah looks at you."),rlN("Late that night you knock on her door and apologise for being harsh."),rlS("tabtim","happy","I'm sorry too. Tomorrow I'll tell the one about me tripping instead, haha.")]},
  q2:{bg:"gym_night",s:[rlN("You pulled Tabtim from a big fight because her knee is swelling. She found out from the fight schedule, not from you."),rlS("tabtim","angry","You decided for me without even asking? The national ranking…")],
   good:"Sorry I didn't talk to you first, but I don't want your knee to break before you reach number one.",goodR:[rlS("tabtim","sad","…If you'd told me from the start, I'd have agreed."),rlS("tabtim","happy","Next time tell me first. I listen to you anyway.")],
   bad:"I'm the manager. I decide on fights.",badR:[rlS("tabtim","sad","…Right. You're the manager."),rlN("Tabtim doesn't laugh for three days, until you sit her down and say plainly you're worried about her knee."),rlS("tabtim","flustered","…If you're worried about my knee, just say you're worried. I'm never angry at people who worry about me.")]},
  care:{bg:"night",s:[rlN("You've lost your voice to a cold. Tabtim comes in with a pot of free-range chicken tom yum and a basket of sticky rice."),rlS("tabtim","happy","Mum's recipe! Eat, sweat, and the cold's gone."),rlN("She sits with you until the bowl is empty, telling jokes one by one, softer than usual."),rlS("tabtim","flustered","You don't need to laugh. Your throat hurts. I'll laugh for you."),rlN("Before leaving she puts a note by your pillow: 'When you're sick I don't laugh at the long table. It's too quiet without you.'")]}},
 chaba:{q1:{bg:"camp",s:[rlN("Chaba fixed your office fan so it spins at full blast. Your account sheets fly everywhere."),rlN("You spend half an hour picking up papers. Chaba watches from the door.")],
   good:"Thanks for fixing it. Could you turn it down a bit?",goodR:[rlS("chaba","flustered","…Sorry. Didn't think."),rlN("Chaba helps gather the papers, then brings pretty flat stones from the river to weigh down every pile."),rlS("chaba","happy","…Paperweights. No more flying.")],
   bad:"You don't need to fix anything for me.",badR:[rlS("chaba","pout","…Mm."),rlN("Chaba stays away from your room all week, until the fan really does break and you ask her for help."),rlS("chaba","happy","…Fixed it. Gently this time.")]},
  q2:{bg:"river_night",s:[rlN("Chaba vanished all day without telling anyone. You called ten times; she didn't answer."),rlN("She comes back at dusk, soaked, carrying one big fish."),rlS("chaba","happy","…Went fishing at the reservoir. For you.")],
   good:"I was worried. Next time, can you tell me first? Even one word is fine.",goodR:[rlS("chaba","surprised","…Worried."),rlS("chaba","flustered","…Nobody's ever worried like that. From now on I'll tell you. One word. 'Sea' or 'reservoir.'"),rlN("The next day you get a text from Chaba at five a.m.: two words, 'Going running.'")],
   bad:"Why did you disappear all day without telling anyone?",badR:[rlS("chaba","pout","…Sorry."),rlN("The fish is grilled in silence; Chaba doesn't eat a bite. You sit beside her and thank her for it."),rlS("chaba","flustered","…Next time I'll tell you. …Was the fish good?")]},
  care:{bg:"night",s:[rlN("You haven't slept for three nights, stressed about camp money. Chaba walks in at one a.m., saying nothing."),rlN("She sits on the floor by the desk and quietly starts fixing an old fan."),rlS("chaba","happy","…No need to talk. Chaba will just sit."),rlN("The screwdriver clicks in a slow rhythm, like waves. You fall asleep at the desk."),rlN("In the morning there's a blanket on your shoulders, the old fan turning on its slowest setting beside you, and a note: '…Get enough sleep.'")]}},
 alicia:{q1:{bg:"camp",s:[rlN("Alicia posts a new vlog. You're on camera for three seconds, yawning. Two hundred thousand views."),rlN("Top comment: 'Who's the yawning guy?'")],
   good:"Next time, can you ask before posting? I'm not upset, I just want to know first.",goodR:[rlS("alicia","flustered","…Sorry. I forgot you're not in my world."),rlN("Alicia re-cuts the clip at once, leaving only your hands and a coffee cup."),rlS("alicia","happy","From now on I'll ask every time. It's a rule.")],
   bad:"Delete it. I don't like being in the news.",badR:[rlS("alicia","sad","…Deleted."),rlN("Alicia is quiet all day. That evening you see her deleting old clips with you in them, one by one."),rlN("You sit beside her and say she doesn't have to delete everything — just ask first."),rlS("alicia","happy","…Deal. Ask first.")]},
  q2:{bg:"backstage",s:[rlN("You arrive four songs late to Alicia's concert, held up by a meeting at the camp."),rlN("The fourth song was the one she said she'd sing for you."),rlS("alicia","sad","…It's fine. I'm used to important people not making it in time.")],
   good:"Sing it for me now? Right here.",goodR:[rlS("alicia","surprised","…Backstage?"),rlN("She sings it softly among the crew packing up — no mic, no lights."),rlS("alicia","happy","…This version has an audience of one. Better than the stage version.")],
   bad:"The meeting really was important.",badR:[rlS("alicia","sad","…I know."),rlN("That night she doesn't answer messages. The next day you find her in the dance studio and apologise properly."),rlS("alicia","happy","…Next time if you can't make it, tell me before I go on. I'll save the song for last.")]},
  care:{bg:"night",s:[rlN("You're doing the books at three a.m. Alicia has just come back from a concert, still in stage make-up."),rlS("alicia","pout","…You tell me to rest, but you don't rest yourself. Not fair."),rlN("She closes the laptop, wraps a blanket around your shoulders and softly sings a lullaby in English."),rlS("alicia","happy","My mum sang this to me when I was little. I've never sung it to anyone."),rlN("You fall asleep before the song ends. She sings it to the end anyway.")]}}};
for(const c in RL_SCN){const S=RL_SCN[c];
  for(const k of ["q1","q2"]){const Q=S[k];RL_EV.push({id:`rl_${c}_${k}`,look:"casual",bg:Q.bg,pri:27,
    when:G=>rlOk(G,c)&&rlLov(G,c,k==="q1"?3:12)&&(k==="q1"||!!G.seen[`rl_${c}_q1`])&&rlGo(G),
    steps:[rlMk,...Q.s,{n:"nar",t:"What do you say?",choice:[{t:`"${Q.good}"`,fx:G=>add(G,c,"bond",3),then:Q.goodR},{t:`"${Q.bad}"`,fx:G=>add(G,c,"bond",1),then:Q.badR}]}]});}
  RL_EV.push({id:`rl_${c}_care`,look:"casual",bg:S.care.bg,pri:27,when:G=>rlOk(G,c)&&rlLov(G,c,8)&&rlGo(G),steps:[rlMk,...S.care.s,rlBond(c,3)]});}

/* four more date moments each (the trip dates) */
const RL_DATEP={
 baibua:[G=>[rlN("The porridge shop by the hotel opens at five. Baibua orders porridge with two eggs and gives you one."),rlS("baibua","happy","One egg isn't enough for you.")],
  G=>[rlN("A handwoven-cloth market. Baibua strokes each piece and can tell how many months it took to weave."),rlS("baibua","flustered","I'm buying this one for Mum… and this one's for you. Don't say no.")],
  G=>[rlN("Heavy rain. You shelter under a grocery's awning; Baibua sings a northern song softly against the rain."),rlS("baibua","happy","The rain's loud. Nobody can hear but you.")],
  G=>[rlN("Baibua leads you past old temples, stopping to pay respects at each one. You do the same."),rlS("baibua","flustered","…I make the same wish at every temple. I won't say what.")]],
 tabtim:[G=>[rlN("A roadside som tam stall. Tabtim asks to pound it herself; the vendor agrees because she recognises her from TV."),rlS("tabtim","happy","I pounded this plate for you. Two chillies — I went easy!")],
  G=>[rlN("The temple fair has a mor lam band. Tabtim drags you to dance in front of the stage."),rlS("tabtim","happy","You don't need to know how to dance! Hands up and sway!")],
  G=>[rlN("Tabtim pedals with you on the back to watch the sunset over the rice fields."),rlS("tabtim","flustered","You're heavier than I thought, haha. …Not that I mind.")],
  G=>[rlN("A late-night grilled-chicken stall. Tabtim counts out every baht herself and won't let you pay."),rlS("tabtim","happy","Rank seven now! I can treat you! Haha!")]],
 chaba:[G=>[rlN("A fishing pier before dawn. Chaba talks to the fishermen in fast southern dialect you can't follow, and comes back with two skewers of grilled squid."),rlS("chaba","happy","…Free. He knows Dad.")],
  G=>[rlN("Chaba takes you to sit on the rocks by the sea and says nothing for half an hour."),rlS("chaba","flustered","…This is it. Chaba's kind of date.")],
  G=>[rlN("A roadside roti stall. Chaba orders banana-egg roti with double condensed milk."),rlS("chaba","happy","…Sweet. Don't tell anyone.")],
  G=>[rlN("Friday night market. Chaba holds the hem of your shirt the whole way, because it's crowded."),rlS("chaba","flustered","…Not scared of getting lost. …A little scared.")]],
 alicia:[G=>[rlN("An old record shop. Alicia puts on an eighties record and you share one pair of headphones."),rlS("alicia","happy","My mum loves this song. Now I do too.")],
  G=>[rlN("Alicia in a cap and sunglasses at the car-boot market. Three people recognise her; she takes photos with all of them."),rlS("alicia","flustered","…Sorry. Our date got interrupted three times.")],
  G=>[rlN("A coconut ice-cream shop. Alicia orders three flavours and feeds you a spoonful of each."),rlS("alicia","happy","Which flavour is best? Answer fast, no thinking.")],
  G=>[rlN("A beach at sunset. Alicia hums a song she hasn't finished writing."),rlS("alicia","flustered","This song has no name yet. …Maybe I'll name it after you. Kidding. Not kidding.")]]};

const RL_TALK=[
 {need:G=>typeof rgdL==="function"&&rgdL(G,"baibua")&&rlOk(G,"baibua"),sk:[["baibua","(Drapes a small woven cloth over the manager's chair)"],["k","Baibua! Why doesn't my chair have one!"]]},
 {need:G=>typeof rgdL==="function"&&rgdL(G,"tabtim")&&rlOk(G,"tabtim"),sk:[["tabtim","Manager! I set aside the big plate of som tam for you."],["f","Tabtim! Where's Fah's!"],["tabtim","The medium plate, haha."]]},
 {need:G=>typeof rgdL==="function"&&rgdL(G,"chaba")&&rlOk(G,"chaba"),sk:[["chaba","…Manager"],["chaba","…Nothing."],["m","Chaba just wanted to say your name~"]]},
 {need:G=>typeof rgdL==="function"&&rgdL(G,"alicia")&&rlOk(G,"alicia"),sk:[["alicia","(Hums a love song softly while wrapping her hands)"],["r","…Never heard this song."],["alicia","Not released yet. Don't tell anyone."]]}];

(function(){if(typeof CHAT!=="undefined")for(const c in RL_CHATS){CHAT[c]=CHAT[c]||[];for(const x of RL_CHATS[c])if(!CHAT[c].some(y=>y.id===x.id)){if(!x.need)x.need=rlInC(c);CHAT[c].push(x);}}
  if(typeof EVENTS!=="undefined")for(const e of RL_EV)if(!EVENTS.some(x=>x.id===e.id))EVENTS.push(e);
  if(typeof RG_DATEP!=="undefined")for(const c in RL_DATEP)if(RG_DATEP[c]&&RG_DATEP[c].length<6)RG_DATEP[c].push(...RL_DATEP[c]);
  if(typeof CTALK_AFTER!=="undefined")CTALK_AFTER.push(...RL_TALK);})();

// ================= v1.92 (hidden with the regional chapter) สาขาย่อย — branch camps =================
/* Man (9 Dec 2026): late-game money goes into small branch camps, one per region whose champion we beat.
   The champion shows us around for the land; the branch then runs itself with hired NPCs and standing orders.
   Rules: never blocks the week · few events · about a minute a month · everything leads back to the main girls.
   Spec: claude/branch-camp-spec.md. Ships in region.js (lazy) with the rest of the chapter. */

const BR_BG={north:"doisuthep",isan:"farm",central:"lopburi_monkeys",south:"phuket_beach"};
const BR_IMG={north:"bg_doisuthep.webp",isan:"bg_farm.webp",central:"bg_lopburi_monkeys.webp",south:"bg_phuket_beach.webp"};
/* three plots per region: c = land price · dem = how many want to learn · up = running costs · onl/fly/tour = how well online ads, flyers and courses for foreigners work there · cap = highest level per building */
const BR_LOC={
 north:[{n:"Chiang Mai town, near Kad Luang market",c:1200000,dem:1.5,up:1.4,onl:1.3,fly:.5,tour:1.2,cap:{class:5,ring:3,yard:1,dorm:2},tip:"People walk past all day here. But rent is expensive and the training yard is small"},
  {n:"On the Chiang Mai–Lampang Superhighway",c:600000,dem:1,up:1,onl:1,fly:1,tour:.8,cap:{class:4,ring:3,yard:2,dorm:3},tip:"Right on the main road, drivers see the camp sign every day. Not too pricey, not too cheap"},
  {n:"Village at the foot of the hills, Mae Rim",c:250000,dem:.6,up:.7,onl:.6,fly:1.3,tour:.9,cap:{class:3,ring:2,yard:3,dorm:4},tip:"Fresh air, plenty of space, run up the mountain every morning. But fewer people will sign up"}],
 isan:[{n:"Korat town, near the Ya Mo Monument",c:1100000,dem:1.5,up:1.4,onl:1.3,fly:.5,tour:.7,cap:{class:5,ring:3,yard:1,dorm:2},tip:"Right in the city centre. Lots of people, but the land costs a lot too"},
  {n:"On Mittraphap Road",c:550000,dem:1,up:1,onl:1,fly:1,tour:.6,cap:{class:4,ring:3,yard:2,dorm:3},tip:"A thousand cars pass every hour. Everyone will see our camp sign"},
  {n:"Village among the rice fields, Phimai",c:220000,dem:.6,up:.7,onl:.6,fly:1.3,tour:.8,cap:{class:3,ring:2,yard:3,dorm:4},tip:"Farm kids are tough and never complain about training. But fewer people will sign up"}],
 central:[{n:"Lopburi town, near Phra Prang Sam Yot",c:1000000,dem:1.4,up:1.4,onl:1.2,fly:.6,tour:1.3,cap:{class:5,ring:3,yard:1,dorm:2},tip:"So many tourists. So many monkeys too. Don't leave your gloves lying around"},
  {n:"On Phahonyothin Road, Ayutthaya",c:650000,dem:1.1,up:1,onl:1,fly:1,tour:1,cap:{class:4,ring:3,yard:2,dorm:3},tip:"Easy to reach from Bangkok. Office workers can drop by after work"},
  {n:"Riverside village, Bang Pa-in",c:260000,dem:.6,up:.7,onl:.6,fly:1.3,tour:.8,cap:{class:3,ring:2,yard:3,dorm:4},tip:"Quiet and peaceful, perfect for training. But the yard may flood in the rainy season"}],
 south:[{n:"Phuket Old Town",c:1400000,dem:1.5,up:1.5,onl:1.3,fly:.5,tour:1.7,cap:{class:5,ring:3,yard:1,dorm:2},tip:"Foreigners walk past all day, easy to sell courses to them. But the land is eye-wateringly expensive"},
  {n:"On Thepkrasattri Road",c:700000,dem:1,up:1,onl:1,fly:1,tour:1.2,cap:{class:4,ring:3,yard:2,dorm:3},tip:"Halfway between the airport and town. Easy to get anywhere"},
  {n:"Fishing village, Rawai",c:300000,dem:.6,up:.7,onl:.6,fly:1.3,tour:1.3,cap:{class:3,ring:2,yard:3,dorm:4},tip:"Morning runs on the beach every day, legs like steel. Fewer people, but foreigners love a quiet place"}]};
const BR_FAC={class:{n:"Class yard",c:[0,150000,280000,450000,650000],d:"Room for 10 students per level"},
 ring:{n:"Boxing ring",c:[150000,300000,500000],d:"Branch fighters win more · branch reputation rises faster"},
 yard:{n:"training yard",c:[90000,200000,380000],d:"Branch fighters improve faster"},
 dorm:{n:"Fighters' dorm",c:[120000,250000,400000,600000],d:"Room for 2 branch fighters per level"}};
const BR_ROLE={mgr:{n:"Branch manager",base:4000,d:"Runs the money and day-to-day · a good one makes orders work better and causes less trouble"},
 coach:{n:"Coach",base:3500,d:"Trains the branch fighters and finds new ones"},
 teacher:{n:"Course teacher",base:3000,d:"Teaches regular students · without one, very few students come"}};
const BR_TRAIT={mgr:[{k:"stingy",n:"Stingy",d:"Branch costs −10%, but staff complain often"},{k:"social",n:"Smooth talker",d:"Marketing +20%"},{k:"sloppy",n:"Forgetful",d:"Cheap, but trouble happens often"},{k:"steady",n:"Calm",d:"Morale drops slowly"}],
 coach:[{k:"hot",n:"Hot-headed",d:"Fighters improve +20% faster but get hurt more"},{k:"kind",n:"Kind",d:"Fighters rarely get hurt · good morale"},{k:"scout",n:"Sharp eye",d:"Often finds talented fighters"},{k:"old",n:"Old-school coach",d:"Teaches old-school techniques · fighters win a little more"}],
 teacher:[{k:"eng",n:"Speaks English",d:"Can sell courses to foreigners"},{k:"fun",n:"Fun teacher",d:"Students stay longer and tell friends"},{k:"kids",n:"Good with kids",d:"Kids' classes +30%"},{k:"strict",n:"Strict",d:"Can charge higher fees, but slightly fewer students"}]};
/* standing orders: they stay until changed, and grow into full effect over about six weeks */
const BR_ORD={online:{n:"Focus on online marketing",d:"Branch reputation and would-be students rise · ads ฿2,500/week · works best in town",cost:2500},
 flyer:{n:"Hand out flyers around the village",d:"Would-be students rise slowly · ฿500/week · works best in villages",cost:500},
 drill:{n:"Focus on training fighters",d:"Branch fighters improve fast · slightly fewer students",cost:0},
 foreign:{n:"Sell courses to foreigners",d:"Much higher fees · needs a teacher who speaks English · works best near tourist spots",cost:0},
 kids:{n:"Cheap kids' classes",d:"Lots of students at low fees · a talented kid sometimes becomes a fighter",cost:0},
 fight:{n:"Send fighters to fight often",d:"Earn purses and reputation · fighters get hurt more",cost:0},
 save:{n:"Cut costs",d:"Costs −20% · morale and students slowly drop",cost:0}};
const BR_MAX=4,BR_VISIT_GAP=4,BR_VISIT_COST=6000,BR_HIRE=8000;

const brAll=G=>G.branch||(G.branch={});
const brOf=(G,r)=>G.branch&&G.branch[r]||null;
const brList=G=>RG_ORDER.filter(r=>brOf(G,r));
/* v1.92 (Man): a branch opens once that region's story is over and the champion (or her family) has asked — see epic.js */
const brCanOpen=(G,r)=>!!(G.region&&G.region.ep&&G.region.ep[r]&&G.region.ep[r].inv)&&!brOf(G,r);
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

/* ---------- opening ---------- */
function brBuy(G,r,i){const L=BR_LOC[r]&&BR_LOC[r][i];if(!L||!brCanOpen(G,r))return false;const lc=brLandC(r,i);if(G.cash<lc)return false;G.cash-=lc;
  brAll(G)[r]={r,loc:i,open:gameWeek(G),fac:{class:1,ring:0,yard:0,dorm:0},staff:{},ord:[],rep:Math.round(brMainRep(G)*.15),mood:60,stu:0,fighters:[],log:[],mon:{inc:0,out:0,w:0,l:0},hist:[],spent:lc,lastEv:gameWeek(G),lastVisit:-99};
  const B=G.branch[r];brLog(B,`Bought land: ${L.n}. Opened the Sirichai camp branch in ${RG[r].name}`,"good");G.rep+=1;return true;}
function brFacBuy(G,r,k){const B=brOf(G,r),F=BR_FAC[k];if(!B||!F)return false;const lv=B.fac[k]||0,cap=brLoc(B).cap[k];if(lv>=cap)return false;const c=F.c[lv];if(G.cash<c)return false;
  G.cash-=c;B.fac[k]=lv+1;B.spent=(B.spent||0)+c;brLog(B,`${F.n} upgraded to level ${lv+1}`,"good");return true;}
function brHire(G,r,role,i){const B=brOf(G,r);if(!B)return false;const c=brCand(G,B,role)[i];if(!c||G.cash<BR_HIRE)return false;G.cash-=BR_HIRE;B.staff[role]={...c,since:gameWeek(G)};const j=B.cand[role].l.indexOf(c);if(j>=0)B.cand[role].l.splice(j,1);
  brLog(B,`Hire ${brName(c,r)} to ${BR_ROLE[role].n}`,"good");return true;}
function brFire(G,r,role){const B=brOf(G,r),s=B&&brStaff(B,role);if(!s)return false;if(s.nm)(B.gone=B.gone||[]).push(s.nm);brLog(B,`${brName(s,r)} left the post of ${BR_ROLE[role].n}`);delete B.staff[role];B.mood=Math.max(0,B.mood-5);return true;}
function brOrdSet(G,r,slot,k){const B=brOf(G,r);if(!B||slot>=brSlots(B))return false;if(k&&!BR_ORD[k])return false;B.ord=B.ord||[];
  if(k&&B.ord.some((o,j)=>o&&o.k===k&&j!==slot))return false;const cur=B.ord[slot];if(cur&&cur.k===k)return true;B.ord[slot]=k?{k,t:0}:null;
  if(k)brLog(B,`New order: ${BR_ORD[k].n}`);return true;}

/* ---------- the week ---------- */
function brWeekly(G){if(!G.branch)return;let net=0;for(const r of brList(G))net+=brTick(G,G.branch[r]);G.wkBr=net;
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
  for(const f of F){if(f.inj>0){f.inj--;continue;}
    const g=coach?.03*(1+coach.sk*.25+(B.fac.yard||0)*.2)*(1+eDr*.8)*(coach.tr==="hot"?1.2:1)*(.7+B.mood/200):.005;f.sk=Math.min(9.5,Math.round((f.sk+g)*100)/100);
    if(Math.random()<.2+eFi*.25){const opp=2.5+Math.random()*5,p=1/(1+Math.exp(-(f.sk+(B.fac.ring||0)*.4+(brTrait(B,"coach","old")?.3:0)-opp)/1.2));
      if(Math.random()<p){f.w++;fw++;purse+=4000+Math.round(f.sk*700);B.rep=Math.min(60,B.rep+.4);if(Math.random()<.25)brLog(B,brLine("win",G,B,f),"good");}
      else{f.l++;fl++;purse+=1500;B.rep=Math.max(0,B.rep-.1);}
      if(Math.random()<(.06+eFi*.06)*(coach&&coach.tr==="hot"?1.4:coach&&coach.tr==="kind"?.6:1)){f.inj=2+brRnd(4);brLog(B,`${brName(f,B.r)} is injured and must rest ${f.inj} weeks`,"bad");}}}
  inc+=purse;
  if(coach&&F.length<brDorm(B)&&Math.random()<.12+(coach.tr==="scout"?.12:0)+eKid*.1){const f=brFighter(G,B,1.5+Math.random()*2+coach.sk*.3+(coach.tr==="scout"?1:0));F.push(f);brLog(B,`${brName(f,B.r)} joined the branch as a fighter`,"good");}
  while(F.length>brDorm(B)){const f=F.pop();brLog(B,`Not enough dorm rooms. ${brName(f,B.r)} moved to another camp`,"bad");}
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
 online:["A slow-motion clip of a branch fighter kicking the bag got tens of thousands of views","People messaged the branch page about course prices all night","A live stream teaching basic guard drew almost a hundred viewers at once"],
 flyer:["This round of flyers ended up at Auntie Taew's papaya salad stall. Three people called to ask","Camp kids cycled around handing out flyers on every lane","A flyer blew onto the temple roof and the abbot brought it back himself"],
 drill:["The coach added five extra kilometres of running every morning","The whole camp drilled kicks until dark","Branch fighters sparred until the gloves echoed down the lane"],
 foreign:["A foreign student asked what to recite during the wai khru","The teacher has tourists say \"sawasdee krub\" before every class","A Japanese student has stayed for three weeks straight"],
 kids:["The kids' class is so loud the shop next door asked them to keep it down","A primary-school kid kicked the pad so hard the coach turned to look","Mums waiting for their kids' class have started their own little market"],
 fight:["Branch fighters fought at temple fairs three nights in a row","The coach drove the fighters to a ring in another district"],
 save:["The manager switched off half the fans to save on electricity","Torn bags get stitched up instead of replaced"],
 any:["The coach lost to a cat sleeping on the ring and had to train in the car park","A new kid wore the gloves on the wrong hands all week. Nobody dared to say","The big gym fan broke mid-class. Everyone is drenched in sweat",
  "Someone left a rooster behind the camp. It crows at four every morning","A student lost eight kilos and brought snacks for the whole camp","Heavy rain. The gym roof leaks over a corner of the ring",
  "A parent came to say thanks: their kid quit gaming to come to Muay Thai","The rice shop in front of the camp added a \"boxer's lunch box\" to the menu","A letter fell off the camp sign and people misread the name all week","Power cut on the whole lane. Training by phone torchlight"],
 north:["Cold mornings now. The coach boils ginger tea for everyone","The neighbours invited everyone to help at the temple's Poi Luang festival","A student brought sai ua sausage for the whole camp"],
 isan:["The mor lam from the temple fair next door is so loud you can punch to the beat","Heavy rain turned the rice field behind the camp into a pond","Villagers bring sticky rice and grilled chicken for the whole camp"],
 central:["A monkey from the old temple towers stole a roll of hand wraps","Tourists take photos at the gate and ask to try kicking a pad","A long-tail boat roars past in the middle of class"],
 south:["The sea wind blew so hard the camp sign is crooked","A foreign student got so sunburnt they had to skip class","Fishermen bring grilled squid for the whole camp"],
 win:["{f} won by KO in round two. The whole market talked about it all week","{f} won a lopsided decision at the temple-fair ring","{f} won her first bout at an out-of-province ring"]};
function brLine(k,G,B,f){for(let i=0;i<6;i++){const t=brLine1(k,G,B,f);if(!(B.log||[]).slice(0,6).some(l=>l.t===t))return t;}return brLine1(k,G,B,f);}
function brLine1(k,G,B,f){const O=(B.ord||[]).filter(o=>o&&brEff(B,o.k)>.3).map(o=>o.k);const pool=k?BR_LINES[k]:Math.random()<.35&&O.length?BR_LINES[O[brRnd(O.length)]]:Math.random()<.35?BR_LINES[B.r]:BR_LINES.any;
  return pool[brRnd(pool.length)].replace("{f}",f?brName(f,B.r):"");}

/* ---------- events (one decision; unanswered → a neutral outcome) ---------- */
function brEvent(G,B){if((G.mail||[]).some(m=>m.ev==="br"&&!m.done&&!m.expired))return;const mgr=brStaff(B,"mgr"),best=(B.fighters||[]).slice().sort((a,b)=>b.sk-a.sk)[0],nm=RG[B.r].name,mn=mgr?brName(mgr,B.r):"The staff";
  const L=[];
  L.push(()=>{const amt=(2+brRnd(4))*10000*(brTrait(B,"mgr","sloppy")?1.4:1);return {k:"req",t:"Request: new training gear",b:`${mn} writes that several bags and kick pads are torn, and asks to buy new ones for ${fmt(amt)} If we don't, the fighters and students will complain for sure.`,o:[["ok",`Approve ${fmt(amt)}`,amt],["no","Decline. Use the old gear for now",0]],d:{amt}};});
  if(B.rep<15)L.push(()=>({k:"low",t:"Few people know the branch yet",b:`${mn} says people around there barely know there's a Sirichai branch in ${nm} A visit or live stream from one of the main camp's fighters would help a lot`,o:[["live","We'll bring the girls to visit soon (the next visit boosts reputation more than usual)",0],["no","Not now",0]]}));
  if(mgr&&now0(G)-(mgr.since||0)>20)L.push(()=>({k:"raise",t:`${mn} asks for a raise`,b:`${mn} has worked at the branch for half a year and asks for a 20% raise, mentioning that other camps have approached them`,o:[["ok",`Raise it (+${fmt(Math.round(mgr.wage*.2/100)*100)}/wk)`,0],["no","Sorry, I can't raise it right now",0]]}));
  if(best&&best.sk>=5)L.push(()=>({k:"poach",t:`A local camp wants ${brName(best,B.r)}`,b:`A big camp in ${nm} is courting ${brName(best,B.r)}, the branch's best fighter, offering us ฿30,000. Or we can pay her a bonus to stay`,o:[["keep","Pay a ฿20,000 bonus to keep her",20000],["let","Let her go and take ฿30,000",0]],d:{fi:B.fighters.indexOf(best)}}));
  if((B.fac.class||0)>=2)L.push(()=>({k:"storm",t:"Storm damage to the gym roof",b:`Last night's storm tore the gym roof at the branch in ${nm} half off. Urgent repairs cost ${fmt(40000)} or leave it for now, but some students will probably leave`,o:[["ok",`Repair it now ${fmt(40000)}`,40000],["no","Leave it for now",0]]}));
  const e=L[brRnd(L.length)]();B.lastEv=gameWeek(G);
  addMail(G,{kind:"camp",ev:"br",r:B.r,ek:e.k,d:e.d||{},opts:e.o,from:`Sirichai camp, branch: ${nm}`,title:e.t,body:e.b,exp:G.week+2});}
const now0=G=>gameWeek(G);
function brAnswer(G,m,k){const B=m.ek==="kid"?(brOf(G,brList(G)[0])||{}):brOf(G,m.r);if(!B||(m.ek!=="kid"&&!B.r)){m.done=true;m.res="This branch is closed";return true;}const o=(m.opts||[]).find(x=>x[0]===k);if(k!=="def"&&!o)return false;if(o&&o[2]&&G.cash<o[2])return false;if(o&&o[2])G.cash-=o[2];
  const t=m.ek||"",mgr=brStaff(B,"mgr");let res="";
  if(t==="req"){if(k==="ok"){B.mood=Math.min(100,B.mood+12);res="Approved. Everyone at the branch is happy";brLog(B,"New training gear arrived. The whole camp is excited","good");}else{B.mood=Math.max(0,B.mood-(k==="def"?6:10));res="No new gear. The branch staff grumble a little";}}
  else if(t==="low"){if(k==="live"){B.wantLive=1;res="The branch is waiting for the girls from the main camp";}else{B.rep=Math.max(0,B.rep-1);res="The branch will find students on its own";}}
  else if(t==="raise"){if(!mgr)res="";else if(k==="ok"){mgr.wage=Math.round(mgr.wage*1.2/100)*100;mgr.since=gameWeek(G);res=`Raised the pay. ${brName(mgr,B.r)} is staying on happily`;}
    else if(Math.random()<(k==="def"?.5:.4)*(mgr.ally?.3:1)){res=`${brName(mgr,B.r)} quit to join another camp`;brLog(B,res,"bad");delete B.staff.mgr;}else{mgr.since=gameWeek(G);res=`${brName(mgr,B.r)} grumbled a little but is staying`;B.mood=Math.max(0,B.mood-4);}}
  else if(t==="poach"){const f=B.fighters[m.d&&m.d.fi];if(k==="keep"){if(f)f.loyal=1;res="Paid the bonus. She stays with the branch";}
    else{if(f){B.fighters.splice(B.fighters.indexOf(f),1);G.cash+=30000;}res=`Let her go and received a fee of ${fmt(30000)}`;brLog(B,res,"bad");}}
  else if(t==="kid"){const r=k.startsWith("send_")?k.slice(5):null,B2=r&&brOf(G,r),D=m.d||{};
    if(B2&&(B2.fighters||[]).length<brDorm(B2)){const f={...D.o,sk:Math.round((2.6+Math.random())*10)/10,w:0,l:0,inj:0,joined:gameWeek(G),kid:1,loyal:1};B2.fighters.push(f);brLog(B2,`${D.nm}, a kid raised at the Sirichai camp, joined the branch as a fighter`,"good");res=`Send ${D.nm} to the branch: ${RG[r].name}`;m.done=true;m.res=res;return true;}
    if(B2){res="That branch's fighters' dorm is full. She keeps studying at the main camp for now";}else res=`${D.nm||""} keeps studying at the main camp`;}
  else if(t==="storm"){if(k==="ok"){res="The roof is fixed";}else{B.stu=Math.max(0,Math.round(B.stu*.8));B.mood=Math.max(0,B.mood-8);res="Not repaired yet. Some students left";brLog(B,"The roof leaked after the storm and many students left","bad");}}
  m.done=true;m.res=res||"Noted";return true;}


/* ---------- v1.92 phase 2 (Man): our own students who grew up in the camp ask to become fighters — send them to a branch ---------- */
function brKidOffer(G){const L=brList(G);if(!L.length||typeof students!=="function"||students(G)<15)return;const S=G.season||1;G.brKid=G.brKid||{};
  if((G.brKid[S]||0)>=2||(G.mail||[]).some(m=>m.ev==="br"&&m.ek==="kid"&&!m.done&&!m.expired))return;if(Math.random()>.05)return;
  G.brKid[S]=(G.brKid[S]||0)+1;const o={f:brRnd(400),k:brRnd(3),p:brRnd(3),home:"lampang"},yrs=3+brRnd(4),nm=typeof rgNm==="function"?rgNm(o,"lampang"):"";
  const opts=L.map(r=>{const B=G.branch[r],room=(B.fighters||[]).length<brDorm(B);return ["send_"+r,`Send to the branch: ${RG[r].name}${room?"":" (dorm full)"}`,0];}).concat([["no","Keep studying at the main camp for now",0]]);
  addMail(G,{kind:"camp",ev:"br",ek:"kid",d:{o,nm},opts,from:"Coach Daeng",title:`${nm} wants to be a fighter`,
    body:`${nm} has taken courses at our camp for ${yrs} years. Now she's old enough to fight for real, and told the coach she wants to be a Sirichai fighter.

She's not as skilled as the fighters we hire, but she costs half the wage and loves our camp. Which branch should she go to?`,exp:G.week+3});}
/* ---------- once a year (week 45) the branch's best fighter goes for a provincial title in its region ---------- */
function brTitle(G,B){const F=(B.fighters||[]).filter(f=>!f.inj).sort((a,b)=>b.sk-a.sk)[0];if(!F||F.sk<4)return;const P=RG[B.r].prov,prov=P[brRnd(P.length)],D=ROAD_DEST[prov];
  const opp=5.2+Math.min(3,(G.season||1)*.15)+Math.random()*1.2,p=1/(1+Math.exp(-(F.sk+(B.fac.ring||0)*.3-opp)/.9)),won=Math.random()<p;
  if(won){(B.titles=B.titles||[]).push({season:G.season||1,prov,f:brName(F,B.r)});F.title=(F.title||0)+1;B.rep=Math.min(60,B.rep+8);G.rep=(G.rep||0)+1;
    brLog(B,`🏆 ${brName(F,B.r)} Win the provincial championship ${D?D.name:""}! The main camp's reputation rose too`,"good");
    addMail(G,{kind:"letter",from:`Sirichai camp, branch: ${RG[B.r].name}`,title:`${brName(F,B.r)} won the provincial title of ${D?D.name:""}`,body:`Good news from the branch: ${RG[B.r].name}! ${brName(F,B.r)}, a fighter of the branch, won the provincial championship of ${D?D.name:""} this year

The whole province knows the Sirichai name now · branch reputation +8 · main camp reputation +1`});}
  else brLog(B,`${brName(F,B.r)} went for the provincial title of ${D?D.name:""} lost in the final. Next year, then`,"");}
/* ---------- the monthly report (one letter for every branch) ---------- */
function brMonthly(G){const L=brList(G);if(!L.length)return;const lines=[];let tot=0;
  for(const r of L){const B=G.branch[r],M=B.mon,net=M.inc-M.out;tot+=net;B.hist=(B.hist||[]).concat([{w:gameWeek(G),inc:M.inc,out:M.out,stu:B.stu,rep:Math.round(B.rep)}]).slice(-12);
    const best=(B.fighters||[]).slice().sort((a,b)=>b.sk-a.sk)[0];
    lines.push(`Branch: ${RG[r].name}: students ${B.stu} · fighters won ${M.w} lost ${M.l} · ${net>=0?"profit":"loss"} ${fmt(Math.abs(net))}${best?` · top fighter ${brName(best,r)}`:""}`);
    B.mon={inc:0,out:0,w:0,l:0};}
  addMail(G,{kind:"letter",from:"Sirichai camp · Branches",title:"Monthly branch report",body:lines.join("\n")+`

All branches this month: ${tot>=0?"profit":"loss"} ${fmt(Math.abs(tot))} · details in Camp ▸ Branches`,brRep:1});}

/* ---------- scenes: the land tour and the visits ---------- */
const brGuide=r=>RG_CID0[r];
function brTourScene(G,r){const cid=brGuide(r),me=cid?{n:cid,l:"casual"}:{n:"npc",who:RG[r].champ},/* v1.92: the champion's own portrait even before she has a G.F record */L=BR_LOC[r],bg=BR_BG[r];
  return [{n:"nar",bg,t:`${RG[r].champ} promised to show you land for a Sirichai branch in ${RG[r].name}. The car tours the area all day.`},
   {...me,t:r==="north"?"I've looked at three places. Each one's good in its own way. You choose, Manager.":r==="isan"?"I've found three places for you. Each one's good in its own way.":r==="south"?"Three places to see. Each one's good in its own way.":"I've picked out three places. Each one is good in its own way."},
   ...L.map(l=>({...me,t:`${l.n}… ${l.tip}`})),
   {n:"nar",bg,t:"In the evening everyone eats together, the three spots marked on a map in the middle of the table. Pick a site in Camp ▸ Branches."}];}
const BR_VISIT=[
 {k:"live",bg:null,s:(g,B,mn)=>[["nar",`${g} goes live from the branch gate, and the neighbourhood kids pack the lane.`],["g","Hi everyone! Today we're visiting the Sirichai branch in ${RG[B.r].name}!"],["nar","The viewer count keeps climbing until the manager has to hand out sign-up forms at the gate."]],rep:4},
 {k:"kid",s:(g,B)=>[["nar",`A primary-school kid challenges ${g} to a pad-kicking contest`],["g","Come on! If you kick harder than me, ice cream's on me for the whole class."],["nar",`${g} kicks softly on purpose and lets the kid win. The whole class runs off to the ice-cream shop.`]],mood:6},
 {k:"food",s:(g,B)=>[["nar",B.r==="north"?"The manager takes everyone for khao soi at the famous shop in front of the camp.":B.r==="isan"?"The villagers bring papaya salad with fermented fish and grilled chicken to welcome everyone.":B.r==="south"?"The manager takes everyone for southern curry noodles, so hot their ears ring.":"The manager takes everyone for boat noodles by the river."],["g","So good… but so spicy! Another glass of water, please!"],["nar","The whole table bursts out laughing."]],bond:1},
 {k:"teach",s:(g,B)=>[["nar",`The branch coach asks ${g} to demonstrate a move for the branch fighters`],["g","Put your weight on the back leg for this one. Follow me slowly first."],["nar","The branch fighters watch without blinking, then practise it until dark."]],fi:.3},
 {k:"rain",s:(g,B)=>[["nar","Heavy rain knocks out the power to the whole camp."],["g","It's fine, we can train by torchlight. Just like when our camp was starting out."],["nar","The whole camp turns on their phone torches and trains until the rain stops."]],mood:8},
 {k:"walk",s:(g,B)=>[["nar",`In the evening, ${g} suggests a walk around the branch`],["g","I never thought Grandpa's little camp would have a branch this far away."],["g","…Thanks for bringing me along."]],bond:2}];
function brVisitScene(G,B,gid){const f=G.F[gid],g=f?f.name:"",mgr=brStaff(B,"mgr"),mn=mgr?brName(mgr,B.r):"",V=B.wantLive?BR_VISIT[0]:BR_VISIT[brRnd(BR_VISIT.length)],bg=BR_BG[B.r];
  const st=[{n:"nar",bg,t:`${g} and the manager travel to visit the Sirichai branch: ${RG[B.r].name}`},...V.s(g,B,mn).map(([w,t])=>w==="g"?{n:gid,l:"casual",t}:{n:"nar",t})];return {st,V};}
function brVisit(G,r,gid,done){const B=brOf(G,r),f=G.F[gid];if(!B||!f||G.cash<BR_VISIT_COST||gameWeek(G)-(B.lastVisit||-99)<BR_VISIT_GAP)return false;G.cash-=BR_VISIT_COST;B.lastVisit=gameWeek(G);
  const {st,V}=brVisitScene(G,B,gid),live=B.wantLive;B.wantLive=0;
  B.rep=Math.min(60,B.rep+3+(live?6:0)+(V.rep||0));B.mood=Math.min(100,B.mood+10+(V.mood||0));if(V.fi)for(const x of B.fighters||[])x.sk=Math.min(9.5,x.sk+V.fi);
  if(typeof add==="function"){add(G,gid,"bond",2+(V.bond||0));add(G,gid,"morale",4);}
  brLog(B,`${f.name} and the manager visited the branch. Everyone there was thrilled`,"good");
  playScene(st,()=>{save();done&&done();},{bg:BR_BG[r],look:"casual"});return true;}

/* ---------- the page: ค่าย ▸ สาขา ---------- */
function brTabBtn(cs){return brShow(G)?`<button data-act="csub" data-v="branch" aria-pressed="${cs==="branch"}"><i class="cico">🏘</i>Branches</button>`:"";}
function brHTML(){const L=brList(G),sel=L.includes(UI.brSel)?UI.brSel:L[0],open=RG_ORDER.filter(r=>brCanOpen(G,r)),pick=UI.brPick&&brCanOpen(G,UI.brPick)?UI.brPick:null;
  const tabs=L.length>1?`<div class="seg sm brsel">${L.map(r=>`<button data-act="brsel" data-v="${r}" aria-pressed="${r===sel}">${RG[r].name}</button>`).join("")}</div>`:"";
  return `<section class="px card cpane on brpage"><h3>Branches</h3>
   <p class="meta">Sirichai camps in other regions. They run themselves with the staff you hire and the orders you set · no weekly chores · a report arrives in the mailbox every month</p>${pick?brPickHTML(pick):""}
   ${open.length&&!pick?`<div class="bropen">${open.map(r=>`<div class="item nw"><div><div class="t">Open a branch: ${RG[r].name}</div><div class="meta">${RG[r].champ} will show you three plots · land ${fmt(Math.min(...BR_LOC[r].map((l,i)=>brLandC(r,i))))}–${fmt(Math.max(...BR_LOC[r].map(l=>l.c)))}</div></div><button class="btn sm gold" data-act="brtour" data-v="${r}">See the land</button></div>`).join("")}</div>`:""}
   ${!L.length&&!open.length?`<p class="meta center">Finish a region's story (📜 on the Four Regions tab) and its champion will invite you to open a branch</p>`:""}
   ${RG_ORDER.filter(r=>!brOf(G,r)&&!brCanOpen(G,r)).length&&L.length+open.length?`<p class="meta">🔒 ${RG_ORDER.filter(r=>!brOf(G,r)&&!brCanOpen(G,r)).map(r=>RG[r].name).join(" · ")} · finish that region's story first (📜 on the Four Regions tab)</p>`:""}
   </section>${sel?tabs+brOneHTML(brOf(G,sel)):""}`;}
function brPickHTML(r){const cid=brGuide(r);return `<div class="brpick"><p class="meta"><b>Choose a plot: ${RG[r].name}</b> · you can't move once chosen</p>${BR_LOC[r].map((l,i)=>`<div class="item nw brloc"><div><div class="t">${l.n}</div>
   <div class="meta">“${l.tip}” <i>— ${RG[r].champ}</i></div>${brLandC(r,i)<l.c?`<div class="meta goldt">Special price · this land comes from the story the camp helped with</div>`:""}<div class="meta">Would-be students: ${l.dem>=1.3?"many":l.dem>=.9?"some":"few"} · upkeep ${l.up>=1.3?"pricey":l.up>=.9?"average":"cheap"} · class yard up to level ${l.cap.class} · fighters' dorm up to level ${l.cap.dorm}${l.tour>=1.2?" · lots of tourists":""}</div></div>
   <button class="btn sm gold" data-act="brbuy" data-v="${r}" data-k="${i}" ${G.cash<brLandC(r,i)?"disabled":""}>Buy ${fmt(brLandC(r,i))}${brLandC(r,i)<l.c?` <s>${fmt(l.c)}</s>`:""}</button></div>`).join("")}<button class="btn sm ghost" data-act="brpickno">Later</button></div>`;}
function brOneHTML(B){const r=B.r,L=brLoc(B),sub=UI.brSub||"over",now=gameWeek(G),cv=now-(B.lastVisit||-99)>=BR_VISIT_GAP,x=B.last||{};
  const head=`<section class="px card camphead brhead" style="background-image:linear-gradient(90deg,rgba(20,16,32,.95),rgba(20,16,32,.55)),url(${ASSET}${BR_IMG[r]})"><div>
    <span class="pill gold">Branch: ${RG[r].name}</span><h3>${L.n}</h3>
    <p class="meta">Branch reputation <b>${Math.round(B.rep)}</b> · morale <b>${Math.round(B.mood)}</b> · students <b>${B.stu}/${brCap(B)}</b>${B.dem>brCap(B)?" (more want to join)":""} · fighters <b>${(B.fighters||[]).length}/${brDorm(B)}</b></p>
    <p class="meta">Last week: in ${fmt(x.inc||0)} · paid ${fmt(x.out||0)} · <b class="${(x.inc||0)-(x.out||0)<0?"neg":"pos"}">${fmt((x.inc||0)-(x.out||0))}</b></p>
    <button class="btn sm gold" data-act="brvisitpick" data-v="${r}" ${!cv||G.cash<BR_VISIT_COST?"disabled":""}>${cv?`💖 Visit with the girls ${fmt(BR_VISIT_COST)}`:`Visit again in ${BR_VISIT_GAP-(now-B.lastVisit)} weeks`}</button>${B.wantLive?` <span class="pill">The branch is waiting for a live stream</span>`:""}</div></section>`;
  const vp=UI.brVisit===r?`<section class="px card"><p class="meta"><b>Who comes along?</b></p><div class="brgirls">${roster(G).filter(f=>!f.injury&&G.F[f.id]).slice(0,10).map(f=>`<button class="btn sm" data-act="brvisit" data-v="${r}" data-k="${f.id}">${esc(f.name)}</button>`).join("")}</div><button class="btn sm ghost" data-act="brvisitno">Cancel</button></section>`:"";
  const seg=`<div class="seg subtabs brsubs">${[["over","Overview"],["people","Staff"],["ord","Orders"],["log","Log"]].map(([k,n])=>`<button data-act="brsub" data-v="${k}" aria-pressed="${sub===k}">${n}</button>`).join("")}</div>`;
  let body="";
  if(sub==="over"){const H=(B.hist||[]).slice(-6);
    body=`<section class="px card"><h3>Buildings</h3><div class="facs">${Object.entries(BR_FAC).map(([k,F])=>{const l=B.fac[k]||0,m=L.cap[k];
      return `<div class="item fac"><div><div class="t">${F.n} <span class="pips">${Array.from({length:m},(_,i)=>`<i class="${i<l?"on":""}"></i>`).join("")}</span></div><div class="meta">${F.d}</div></div>${l<m?`<button class="btn sm gold" data-act="brfac" data-v="${r}" data-k="${k}" ${G.cash<F.c[l]?"disabled":""}>${fmt(F.c[l])}</button>`:"<span class=\"pill green\">Max</span>"}</div>`;}).join("")}</div>
      <p class="meta">This plot allows the levels shown · invested so far ${fmt(B.spent||0)}</p></section>
     <section class="px card"><h3>Last week's money</h3>
      <div class="kv-row"><span>Fees: ${B.stu} × ${fmt(x.fee||0)}</span><b class="num pos">+${fmt((x.inc||0)-(x.purse||0))}</b></div>
      <div class="kv-row"><span>Branch fighters' purses</span><b class="num pos">+${fmt(x.purse||0)}</b></div>
      <div class="kv-row"><span>Staff and fighter wages</span><b class="num neg">−${fmt(x.wages||0)}</b></div>
      <div class="kv-row"><span>Branch upkeep ${x.ords?" + orders":""}</span><b class="num neg">−${fmt((x.up||0)+(x.ords||0))}</b></div>
      ${(B.titles||[]).length?`<p class="meta">🏆 Provincial champions: ${B.titles.map(t=>`${esc(t.f)} (${esc(ROAD_DEST[t.prov]?ROAD_DEST[t.prov].name:"")} year ${t.season})`).join(" · ")}</p>`:""}
      ${H.length?`<p class="meta">Monthly: ${H.map(h=>`<b class="${h.inc-h.out<0?"neg":"pos"}">${fmt(h.inc-h.out)}</b>`).join(" · ")}</p>`:""}</section>`;}
  if(sub==="people"){const hr=UI.brHire;
    body=`<section class="px card"><h3>Branch staff</h3>${Object.entries(BR_ROLE).map(([k,R])=>{const s=brStaff(B,k),T=s&&BR_TRAIT[k].find(t=>t.k===s.tr);
      return `<div class="item nw"><div><div class="t">${R.n}${s?` · ${esc(brName(s,r))} ${"★".repeat(s.sk)}${"☆".repeat(5-s.sk)}`:` · <span class="goldt">vacant</span>`}</div><div class="meta">${s?`${T?`<b>${T.n}</b> ${T.d} · `:""} wage ${fmt(s.wage)}/wk`:R.d}</div></div>
       <div class="brbtns">${s?`<button class="btn sm ghost" data-act="brfire" data-v="${r}" data-k="${k}">Let go</button>`:""}<button class="btn sm ${s?"":"gold"}" data-act="brhireopen" data-v="${k}">${s?"Find someone new":"Hire"}</button></div></div>
       ${hr===k?`<div class="brcand">${brCand(G,B,k).map((c,i)=>{const T2=BR_TRAIT[k].find(t=>t.k===c.tr);return `<div class="item nw"><div><div class="t">${esc(brName(c,r))} ${"★".repeat(c.sk)}${"☆".repeat(5-c.sk)}</div><div class="meta"><b>${T2.n}</b> ${T2.d} · wage ${fmt(c.wage)}/week</div></div><button class="btn sm gold" data-act="brhire" data-v="${r}" data-k="${k}" data-i="${i}" ${G.cash<BR_HIRE?"disabled":""}>Hire (${fmt(BR_HIRE)})</button></div>`;}).join("")||`<p class="meta">No new applicants yet. Check back in a few weeks</p>`}<p class="meta">New applicants every 4 weeks · the more famous the main camp, the better the applicants</p></div>`:""}`;}).join("")}</section>
     <section class="px card"><h3>Branch fighters ${(B.fighters||[]).length}/${brDorm(B)}</h3>${(B.fighters||[]).length?(B.fighters||[]).slice().sort((a,b)=>b.sk-a.sk).map(f=>`<div class="kv-row"><span>${esc(brName(f,r))}${f.kid?` <span class="pill">Camp kid</span>`:""}${f.title?` <span class="pill gold">🏆×${f.title}</span>`:""}${f.inj?` <span class="pill">injured ${f.inj} more weeks</span>`:""}</span><span class="meta">skill ${f.sk.toFixed(1)} · won ${f.w} lost ${f.l}</span></div>`).join(""):`<p class="meta">${brStaff(B,"coach")?(brDorm(B)?"The coach is looking for fighters":"Build the fighters' dorm first so fighters can live here"):"Hire a coach first. The coach will find fighters for the branch"}</p>`}</section>`;}
  if(sub==="ord"){const n=brSlots(B);
    body=`<section class="px card"><h3>Standing orders</h3><p class="meta">The branch follows these every week until you change them · they reach full effect in about 6 weeks · order slots: ${n} slots ${n<3?` (${brStaff(B,"mgr")?"a ★4+ manager gives 3 slots":"hire a manager for 2 slots"})`:""}</p>
      ${Array.from({length:n},(_,i)=>{const o=(B.ord||[])[i];return `<div class="brslot"><div class="t">Slot ${i+1}: ${o?`<b>${BR_ORD[o.k].n}</b> <small class="meta">effect ${Math.round(brEff(B,o.k)*100)}%</small>`:"<span class=\"meta\">Not set</span>"}</div>
       <div class="seg sm brords">${Object.entries(BR_ORD).map(([k,O])=>{const used=(B.ord||[]).some((x,j)=>x&&x.k===k&&j!==i),lock=k==="foreign"&&!brTrait(B,"teacher","eng");return `<button data-act="brord" data-v="${r}" data-k="${k}" data-i="${i}" aria-pressed="${!!(o&&o.k===k)}" ${used||lock?"disabled":""} title="${O.d}">${O.n}</button>`;}).join("")}${o?`<button data-act="brord" data-v="${r}" data-k="" data-i="${i}">Clear</button>`:""}</div></div>`;}).join("")}
      <div class="brordhelp">${Object.values(BR_ORD).map(O=>`<p class="meta"><b>${O.n}</b> ${O.d}</p>`).join("")}</div></section>`;}
  if(sub==="log")body=`<section class="px card"><h3>Branch log</h3>${(B.log||[]).map(l=>`<p class="brlog ${l.tone}"><small>Year ${Math.ceil(l.w/52)} week ${((l.w-1)%52)+1}</small> ${esc(l.t)}</p>`).join("")||`<p class="meta">Nothing has happened yet</p>`}</section>`;
  return head+vp+seg+body;}

if(typeof ACT!=="undefined")Object.assign(ACT,{
  brsel:d=>{UI.brSel=d.v;UI.brHire=null;UI.brVisit=null;render();},
  brsub:d=>{UI.brSub=d.v;UI.brHire=null;render();},
  brtour:d=>{const r=d.v;if(!brCanOpen(G,r))return;playScene(brTourScene(G,r),()=>{UI.tab="camp";UI.csub="branch";UI.brPick=r;render();},{bg:BR_BG[r],look:"casual"});},
  brpickno:()=>{UI.brPick=null;render();},
  brbuy:d=>{if(brBuy(G,d.v,+d.k)){UI.brPick=null;UI.brSel=d.v;UI.brSub="people";AU.sfx("level");save();toast(`Opened the Sirichai camp branch: ${RG[d.v].name} · hire staff and set orders now`);}else toast("Not enough money");render();},
  brfac:d=>{if(brFacBuy(G,d.v,d.k)){AU.sfx("level");save();}else toast("Not enough money");render();},
  brhireopen:d=>{UI.brHire=UI.brHire===d.v?null:d.v;render();},
  brhire:d=>{if(brHire(G,d.v,d.k,+d.i)){UI.brHire=null;save();toast("Hired");}else toast("Not enough money");render();},
  brfire:d=>{if(brFire(G,d.v,d.k))save();render();},
  brord:d=>{if(brOrdSet(G,d.v,+d.i,d.k||null))save();render();},
  brvisitpick:d=>{UI.brVisit=UI.brVisit===d.v?null:d.v;render();},
  brvisitno:()=>{UI.brVisit=null;render();},
  brvisit:d=>{UI.brVisit=null;if(!brVisit(G,d.v,d.k,()=>render()))toast("You can't visit yet");render();}});

/* the week runs inside the chapter's own weekly step */
if(typeof REGION!=="undefined"&&!REGION.__br){REGION.__br=1;const w0=REGION.weekly;REGION.weekly=function(G){w0.call(this,G);try{brWeekly(G);}catch(e){console.error(e);}};}

// ================= v1.92 (hidden with the regional chapter) มหากาพย์สี่ภาค — the regions' stories beside the cups =================
/* Man (9 Dec 2026): each region's trouble keeps going after the off-schedule fight — the camp goes back to provinces it already
   holds the belt of (local trips) to chase the enemy's network, one province at a time, collects four clues, then a big clash,
   then the champion (or her family) asks us to open a branch there. Not needed for the cups; needed for that region's branch.
   Rules: old story stays · the epic fixes outside trouble (gangs, sasaeng, contracts), hearts stay in the champions' own chapters ·
   never rewrite a past · works whether or not the champion has joined · no new portraits (narration, phones, existing faces).
   Spec: claude/regional-epic-plan.md (v2). */

/* foes: the existing gang sprites under new names */
if(typeof QK!=="undefined")Object.assign(QK,{
  ep_n1:{fst:"pressure",name:"Jin Long's man running the Mekong gambling den",sprite:"rg_jinlong1",lvl:-.8,tilt:{punch:1.5,power:1,iq:-1.5},color:"#3c6e5a",grp:"gang"},
  ep_n2:{fst:"power",name:"Jin Long's leather-jacket thug",sprite:"rg_jinlong1",lvl:-.5,tilt:{power:2,punch:1,speed:-1},color:"#2f5546",grp:"gang"},
  ep_n3:{fst:"inside",name:"Jin Long's trusted man",sprite:"rg_jinlong1",lvl:-.3,tilt:{knee:1.5,clinch:1.5,iq:-1},color:"#2f5546",grp:"gang"},
  ep_n4:{fst:"counter",name:"Ceramics factory guard",sprite:"rg_jinlong1",lvl:-.2,tilt:{guard:1.5,counter:1},color:"#3c6e5a",grp:"gang"},
  ep_n5:{fst:"power",name:"The big boss's hired fighter",sprite:"rg_jinlong2",lvl:.4,tilt:{power:2,punch:1.5,dur:1},color:"#1f3d33",grp:"gang"},
  ep_n6:{fst:"power",name:"Hia Long (back for payback)",sprite:"rg_jinlong2",lvl:.6,tilt:{power:2,punch:1.5,dur:1.5,foot:-1},color:"#c9a227",grp:"gang"},
  ep_i1:{fst:"pressure",name:"Naka district scout",sprite:"rg_chaytrae1",lvl:-.8,tilt:{punch:1.5,iq:-1},color:"#1f6b3a",grp:"gang"},
  ep_i2:{fst:"power",name:"Naka youth coach",sprite:"rg_chaytrae1",lvl:-.4,tilt:{power:2,dur:1,speed:-1},color:"#14532d",grp:"gang"},
  ep_i3:{fst:"inside",name:"Naka hired fighter",sprite:"rg_chaytrae2",lvl:.2,tilt:{knee:1.5,punch:1,power:1},color:"#0f3d24",grp:"gang"},
  ep_i4:{fst:"power",name:"Naka's head scout for Isan",sprite:"rg_chaytrae2",lvl:.55,tilt:{power:2,punch:1.5,dur:1},color:"#0b2e1b",grp:"gang"},
  ep_s1:{fst:"pressure",name:"White Bear protection collector",sprite:"rg_russian1",lvl:-.8,tilt:{punch:1.5,power:1,iq:-1.5},color:"#5a6b7a",grp:"gang"},
  ep_s2:{fst:"inside",name:"White Bear speedboat crewman",sprite:"rg_russian1",lvl:-.4,tilt:{clinch:1.5,knee:1,power:1},color:"#44525e",grp:"gang"},
  ep_s3:{fst:"power",name:"Dima (back for payback)",sprite:"rg_russian1",lvl:.1,tilt:{power:1.5,punch:1.5,dur:1},color:"#33404b",grp:"gang"},
  ep_s3b:{fst:"power",name:"Boris's new right hand",sprite:"rg_russian1",lvl:.1,tilt:{power:1.5,punch:1.5,dur:1},color:"#4b3333",grp:"gang"}, /* v1.91.387: Songkhla — Dima is in jail by then, so the one who stands in for him has his own name */
  ep_s4:{fst:"power",name:"Boris, the White Bear of the Andaman",sprite:"rg_russian2",lvl:.6,tilt:{power:2,punch:1.5,dur:1.5,foot:-1},color:"#e8eef4",grp:"gang"},
  ep_c1:{fst:"footwork",name:"Fake-clip cameraman",sprite:"rg_sasaeng1",lvl:-.9,tilt:{speed:1.5,iq:-1},color:"#b84d8c",grp:"gang"},
  ep_c2:{fst:"pressure",name:"Sasaeng with a new light stick",sprite:"rg_sasaeng1",lvl:-.5,tilt:{punch:1.5,iq:-1.5},color:"#9b3d76",grp:"gang"},
  ep_c3:{fst:"counter",name:"Sasaeng fan-club deputy",sprite:"rg_sasaeng1",lvl:-.1,tilt:{counter:1.5,guard:1},color:"#7d2f60",grp:"gang"},
  ep_c4:{fst:"counter",name:"Sasaeng fan-club leader (new account)",sprite:"rg_sasaeng2",lvl:.6,tilt:{counter:2,guard:1.5,punch:1},color:"#5b1f46",grp:"gang"}});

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
  return out.filter(e=>(R.belts[r]||{})[e.dest]);}
function epDueAt(G,dest){const D=ROAD_DEST[dest];if(!D||!G.region)return null;return epOpen(G,D.r).find(e=>e.dest===dest)||null;}
const epInT=(G,T,id)=>rgIn(G,id)&&(!T||!T.party||T.party.includes(id));
/* how the champion shows up: on the trip with us, at home in her region, or on a video call from our camp */
function epMeet(G,T,r){const cid=epCid(r),f=G.F[cid],nm=f?f.name:RG[r].champ;
  if(rgIn(G,cid))return epInT(G,T,cid)?{n:"nar",t:`${nm}, on this trip with us, leads the way herself. No one needs to show her`}:{n:"nar",t:`${nm} video-calls from the Sirichai camp, the screen shaking with the moving car`};
  return {n:"nar",t:`${nm} has been waiting in the hotel lobby since early evening`};}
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
  if(!epRiders(G,T).length){playScene([...intro,epN("But nobody on this trip can fight tonight. The fighter who came got hurt at the local ring."),epN("The story will still be waiting in this province. Bring one more fighter next trip.")],()=>{save();done();},{bg:e.bg||REGION.hotelBg[r],look:"casual"});return;}
  playScene([...intro,{n:"nar",t:"What do you do?",choice:[{t:e.go||"Go and deal with it tonight",fx:()=>{go=1;}},{t:"Not ready tonight. Next trip",then:[epN("Everyone goes back to their rooms. This is still waiting in the same province")]}]}],()=>{
    if(!go){save();done();return;}epBout(G,T,e,r,0,done);},{bg:e.bg||REGION.hotelBg[r],look:"casual"});}
function epBout(G,T,e,r,i,done){const S=epS(G,r),N=e.foes.length,F=e.foes[i],K=QK[F.qk];
  const riders=epRiders(G,T).filter(f=>!(e.__lost||[]).includes(f.id));
  const fin=won=>{if(won){S.done[e.id]=gameWeek(G);G.rep=(G.rep||0)+.5;if(e.ally&&!S.ally.some(a=>a.nm===e.ally.nm))S.ally.push({...e.ally});G.log=G.log||[];G.log.push(`${EPIC[r].title} · ${e.name}${e.clue?` · clue found: ${e.clue} (${epClues(G,r)}/4)`:""}`);}
    playScene((won?e.win(G,T):e.lose(G,T)).filter(Boolean),()=>{save();done();},{bg:e.bg||REGION.hotelBg[r],look:"casual"});};
  if(!riders.length){fin(false);return;}
  let pick=null;
  playScene([{n:"npc",who:K.name,t:F.t},{n:"nar",t:`${EPIC[r].title} bout ${i+1}/${N} · who steps in?`,choice:[
    ...riders.slice(0,4).map(f=>({t:`Send ${f.name} (fatigue ${Math.round(f.fatigue||0)})`,fx:()=>{pick=f.id;}})),
    {t:"Back off for now, come back another time",then:[epN("The camp pulls back for now. This isn't over")]}]}],()=>{
    if(!pick){fin(false);return;}
    const me=G.F[pick],inj=me.injury||0,opp=makeQ(G,F.qk,pick,`ep_${r}_${e.id}_${i}`);
    const b={id:`rge${gameWeek(G)}_${e.id}_${i}`,a:pick,b:opp,week:G.week,tier:"quest",rounds:3,win:0,lose:0,region:{r,side:1},bg:e.ring||"bg_local.webp",title:EPIC[r].title};
    openFight(b,()=>{me.injury=inj;const L=G.region.lastRes,res=L&&L.bid===b.id?L.res:null;save();
      if(res!=="W"){/* v1.91.388: one rematch a night with someone else */if(!e.__rt&&epRiders(G,T).some(f=>f.id!==pick&&!(e.__lost||[]).includes(f.id))){e.__rt=1;(e.__lost=e.__lost||[]).push(pick);playScene([epN(`${me.name} lost a round... but tonight someone else can still step up for a rematch.`)],()=>epBout(G,T,e,r,i,done),{bg:e.bg||REGION.hotelBg[r],look:"casual"});return;}fin(false);return;}
      if(i+1>=N){fin(true);return;}
      playScene([epN(`${me.name} wins! ${(e.between||[])[i]||""}`)],()=>epBout(G,T,e,r,i+1,done),{bg:e.bg||REGION.hotelBg[r],look:"casual"});});},{bg:e.bg||REGION.hotelBg[r],look:"casual"});}

/* ---------- the big clash (back home at the camp, a week after the last clue) and the invitation ---------- */
function epWeekScene(G,done){const R=G.region,now=gameWeek(G);if(!R||!R.ep)return false;
  for(const r of RG_ORDER){const E=EPIC[r],S=R.ep[r];if(!E||!S)continue;
    if(!S.fin&&epAllDone(G,r)&&now>=Math.max(...Object.values(S.done))+1&&(S.finTry==null||now>=S.finTry+2)){S.finTry=now;epFinal(G,r,done);return true;}
    if(S.fin&&!S.inv&&now>=S.fin+1){S.inv=now;playScene(E.invite(G).filter(Boolean),()=>{save();if(E.inviteAfter)E.inviteAfter(G,()=>{save();done();});else done();},{bg:E.inviteBg||BR_BG[r],look:"casual"});return true;}}
  return false;}
function epFinal(G,r,done){const E=EPIC[r],F=E.fin,S=epS(G,r),e={...F,id:"fin",__rt:0,__lost:[]};let go=0;
  playScene([...F.intro(G).filter(Boolean),{n:"nar",t:"Is the whole camp ready?",choice:[{t:F.go||"The whole camp goes",fx:()=>{go=1;}},{t:"Ask for two more weeks to prepare",then:[epN("Everyone goes back to training. This will come back")]}]}],()=>{
    if(!go){save();done();return;}
    const end=won=>{if(won){S.fin=gameWeek(G);G.rep=(G.rep||0)+3;G.log=G.log||[];G.log.push(`${E.title} · finished the story of ${RG[r].name} · reputation +3`);}
      playScene((won?F.win(G):F.lose(G)).filter(Boolean),()=>{save();done();},{bg:F.bg,look:"casual"});};
    if(F.pre)F.pre(G,()=>epBoutCamp(G,e,r,0,end));else epBoutCamp(G,e,r,0,end);},{bg:F.bg,look:"casual"});}
function epBoutCamp(G,e,r,i,end){const N=e.foes.length,F=e.foes[i],K=QK[F.qk],riders=roster(G).filter(f=>!(f.injury>=3)&&!(e.__lost||[]).includes(f.id)).sort((a,b)=>(a.fatigue||0)-(b.fatigue||0));if(!riders.length){end(false);return;}
  let pick=null;
  playScene([{n:"npc",who:K.name,t:F.t},{n:"nar",t:`${EPIC[r].title} · big clash, bout ${i+1}/${N} · who steps in?`,choice:[
    ...riders.slice(0,5).map(f=>({t:`Send ${f.name} (fatigue ${Math.round(f.fatigue||0)})`,fx:()=>{pick=f.id;}})),
    {t:"Pull back, we need time to prepare",then:[epN("The camp pulls back to regroup. This clash is still waiting")]}]}],()=>{
    if(!pick){end(false);return;}
    const me=G.F[pick],inj=me.injury||0,opp=makeQ(G,F.qk,pick,`epf_${r}_${i}`);
    const b={id:`rgef${gameWeek(G)}_${r}_${i}`,a:pick,b:opp,week:G.week,tier:"quest",rounds:3,win:0,lose:0,region:{r,side:1},bg:e.ring,title:EPIC[r].title};
    openFight(b,()=>{me.injury=inj;const L=G.region.lastRes,res=L&&L.bid===b.id?L.res:null;save();
      if(res!=="W"){if(!e.__rt&&roster(G).some(f=>f.id!==pick&&!(f.injury>=3)&&!(e.__lost||[]).includes(f.id))){e.__rt=1;(e.__lost=e.__lost||[]).push(pick);playScene([epN(`${me.name} lost... the whole camp is still standing. Someone else can step up for a rematch.`)],()=>epBoutCamp(G,e,r,i,end),{bg:e.bg,look:"casual"});return;}end(false);return;}if(i+1>=N){end(true);return;}
      playScene([epN(`${me.name} wins! ${(e.between||[])[i]||""}`)],()=>epBoutCamp(G,e,r,i+1,end),{bg:e.bg,look:"casual"});});},{bg:e.bg,look:"casual"});}

/* ---------- what the pages show ---------- */
function epLine(G,r){const E=EPIC[r];if(!E||!G.region)return "";
  if(!epStarted(G,r)){const R=G.region,S=(R.side||{})[r]||{};/* v1.91.388: her act-1 trouble is still open — say where to pick it up */
    if(!S.won&&((R.cups||[]).includes(r)||Object.keys(R.belts[r]||{}).length>=4))return `<div class="ep-line">📜 ${esc(RG[r].champ)}'s story is still open · take a trip to ${esc(RG[r].name)} again, and the old trouble will come back to be settled</div>`;
    if(r==="central"&&S.won&&!R.kritOut)return `<div class="ep-line">📜 ${esc(E.title)} · someone will come to the camp soon</div>`;return "";}const S=epS(G,r),n=epClues(G,r),O=epOpen(G,r),R=G.region;
  if(S.inv)return `<div class="ep-line done">📜 ${esc(E.title)} · finished ${brOf(G,r)?" · branch opened":" · open a branch in Camp ▸ Branches"}</div>`;
  if(S.fin)return `<div class="ep-line done">📜 ${esc(E.title)} · finished · waiting for news from ${esc(RG[r].champ)}</div>`;
  if(epAllDone(G,r))return `<div class="ep-line hot">📜 ${esc(E.title)} · all clues ${n}/4 · the big clash will come to the camp soon</div>`;
  const next=E.eps.find(e=>!S.done[e.id]),wait=next&&!(R.belts[r]||{})[next.dest];
  return `<div class="ep-line">📜 ${esc(E.title)} · clues ${n}/4${O.length?` · <b>Story waiting in ${O.map(e=>esc(ROAD_DEST[e.dest].name)).join(" · ")}</b> (take a holiday trip to that province's local ring)`:wait?` · win the provincial belt of ${esc(ROAD_DEST[next.dest].name)} first, then the story goes on`:""}</div>`;}
const epBadge=(G,dest)=>epDueAt(G,dest)?`<span class="ep-badge">📜 Story waiting</span>`:"";


/* ---------- hooks into the chapter ---------- */
if(typeof REGION!=="undefined"&&!REGION.__ep){REGION.__ep=1;
  /* local trips: the chapter takes the first night (or comes straight after the bout on a quick trip) */
  const n0=REGION.night;REGION.night=function(T,P,n,done){if(n===1&&!T.epSeen&&T.local){const e=epDueAt(G,T.dest);if(e){T.epSeen=1;epRun(G,T,e,ROAD_DEST[T.dest].r,()=>n0.call(this,T,P,n,done));return;}}return n0.call(this,T,P,n,done);};
  const t0=REGION.trip;REGION.trip=function(b,done){const R=G.region,T=R&&R.trip&&R.trip.bid===b.id?{...R.trip}:null;
    if(T&&T.local&&T.quick&&this.canQuick(G,T.dest)){const e=epDueAt(G,T.dest);if(e){return t0.call(this,b,()=>epRun(G,T,e,ROAD_DEST[T.dest].r,done));}}
    return t0.call(this,b,done);};
  const w0=REGION.weekScene;REGION.weekScene=function(G,done){if(epWeekScene(G,done))return;return w0.call(this,G,done);};
  const h0=REGION.html;REGION.html=function(){let h=h0.call(this);try{for(const r of RG_ORDER){const L=epLine(G,r);if(!L)continue;const k=`<h3>${esc(RG[r].name)}</h3>`;h=h.replace(k,k+L);}}catch(e){}return h;};
  const v0=REGION.travelHTML;if(v0)REGION.travelHTML=function(G){let h=v0.call(this,G);try{for(const r of RG_ORDER)for(const p of RG[r].prov){if(!epDueAt(G,p))continue;h=h.replace(`data-v="${p}">${esc(ROAD_DEST[p].name)}<small>holiday · local ring</small>`,`data-v="${p}">${esc(ROAD_DEST[p].name)}<small class="ep-due">📜 Story waiting</small>`);/* v1.91.386: the hint says what the scroll means */}}catch(e){}return h;};
  /* the quick-trip box is always offered for a story trip */
  const q0=REGION.canQuick;REGION.canQuick=function(G,dest){return q0.call(this,G,dest)||(!!epDueAt(G,dest)&&!!((G.region.arrived||{})[ROAD_DEST[dest].r]));};}

const EPIC={};

/* ================= ภาคเหนือ · ใบบัว · เงาจินหลง ================= */
EPIC.north={title:"Jin Long's Shadow",cid:"baibua",land:2,inviteBg:"home_baibua",
 eps:[
  {id:"n1",dest:"chiangrai",name:"The floating gambling den on the Mekong",bg:"mekong",ring:"bg_ring_chiangrai.webp",clue:"The gambling boat's ledger",
   ally:{role:"mgr",nm:"Uncle Kham, Mekong ferryman",sk:4,tr:"steady"},
   foes:[{qk:"ep_n1",t:"This ring belongs to the boss. Outsiders don't get in, unless they want to be the punching bag"},{qk:"ep_n2",t:"You stepped onto the wrong boat, Chiang Mai camp"}],
   between:["The crowd on the boat goes silent. The other man running the den throws off his leather jacket"],
   intro:(G,T)=>[epMeet(G,T,"north"),
    epC("north","sad","Since Jin Long backed off, the spa's been quiet… but Dad heard a floating gambling den has opened at Chiang Saen. The men running it wear black leather jackets, just like Hia Long's people"),
    epN("The Mekong at nine at night. A big motorboat sits still midstream, orange light leaking past its curtains, boxing cheers carrying across to the bank"),
    epN("The ferryman, Uncle Kham, stands smoking a hand-rolled cigarette at the landing. He says quietly that the boat runs gambling fights every night, and whoever loses their debts has to sell their land to the boat's people"),
    epGirl(G,T,{kati:"Selling land to pay debts… just like they tried to take Baibua's spa",mali:"Mali thinks that boat is so scary… but if we leave it, lots more people around here will get hurt",any:"If we don't go, no one will"}),
    epC("north","angry","I want to know where the money from that boat goes. Uncle Kham says the ledger is in the steel cabinet at the stern")],
   go:"Have Uncle Kham bring his boat alongside, then fight on the boat",
   win:(G,T)=>[epN("The two men running the gambling boat end up in a heap on the deck. The crowd scatters. Uncle Kham pries open the steel cabinet at the stern in five minutes"),
    epC("north","sad","The ledger… every page transfers money to the same account. A company name I've never heard of"),
    epNpc("Uncle Kham","Thirty years I've ferried across the Mekong and never seen anyone dare board that boat… if your camp needs someone to look after a place anywhere, just say the word"),
    epN("First clue: the gambling boat's ledger. Every baht flows to one \"big boss\"")],
   lose:()=>[epN("The camp heads back to shore. That boat still glows orange in the middle of the Mekong")]},
  {id:"n2",dest:"nan",name:"The Bo Kluea land",bg:"mountain",ring:"bg_ring_nan.webp",clue:"The fake deeds",
   ally:{role:"coach",nm:"Teacher Paeng, old boxing teacher of Bo Kluea",sk:4,tr:"old"},
   foes:[{qk:"ep_n2",t:"The villagers already signed. Why are you meddling?"},{qk:"ep_n3",t:"This land belongs to the big boss. Salt or gold, it's the big boss's"}],
   between:["The villagers watching from a distance start edging closer to the dirt ring"],
   intro:(G,T)=>[epMeet(G,T,"north"),
    epNpc("Baibua's father","The Bo Kluea villagers called Dad. Someone came with deeds claiming the whole village's salt land has been sold. Salt wells they've boiled for hundreds of years will be torn down for a resort","baibua_dad"),
    epN("At Bo Kluea, villagers stand around the salt-boiling stoves, smoke still rising from the big iron pans. Beside them stand two men in black leather jackets holding folders"),
    epN("The village's old boxing teacher, Teacher Paeng, takes off his sandals and sets them beside the dirt ring in front of the temple. He says if you want to talk to these people, you speak the only language they understand"),
    epC("north","angry","These deeds have to be fake. This is temple land. I need to take the real ones to Dad")],
   win:(G,T)=>[epN("The men with the folders drop the documents and run for their car. Teacher Paeng picks a deed off the ground and holds it up to the sunlight"),
    epNpc("Teacher Paeng","The Garuda seal is crooked, the parcel numbers don't match the district… the whole stack is fake"),
    epC("north","happy","I'll take them to Dad. Dad knows people at the district land office"),
    epNpc("Teacher Paeng","Sirichai camp… I'm old, but I can still teach boxing. If you've got kids for me to teach anywhere, I'll go"),
    epN("Second clue: the fake deeds, stamped with the same company as in the gambling boat's ledger")],
   lose:()=>[epN("The camp pulls back for now. The Bo Kluea villagers stand guard over the salt pans all night")]},
  {id:"n3",dest:"uttaradit",name:"The Laplae durian orchard",bg:"farm",ring:"bg_ring_uttaradit.webp",clue:"The backdated contract",
   ally:{role:"teacher",nm:"Nampueng, the Laplae orchard owner's daughter",sk:4,tr:"kids"},
   foes:[{qk:"ep_n3",t:"The owner signed. The whole orchard's durians sell at our price"},{qk:"ep_n2",t:"Women who box should go back to the ring. Stay out of orchard business"}],
   between:["Another of the men puts down a basket of durians and steps up instead"],
   intro:(G,T)=>[epMeet(G,T,"north"),
    epN("A hillside durian orchard in Laplae. Durians lie fallen under the trees but no one dares pick them up, because Jin Long's men are guarding the path down the hill"),
    epN("The orchard owner's daughter, Nampueng, says her father was forced to sign a contract selling the whole orchard's durians at half price, and the contract was backdated six months"),
    epHas(G,T,"kati")?{n:"kati",l:"casual",f:"angry",t:"This place is so close to the Tha Sao teachers' shrine… nobody gets to do this to the people of Laplae"}:null,
    epHas(G,T,"kati")?epC("north","happy","Kati… let's go together. Two Tha Sao fighters side by side"):epC("north","angry","I remember the Tha Sao teachers' shrine is less than ten kilometres from here… I won't allow this")],
   win:(G,T)=>[epN("The two orchard guards give up and hand the document bag back to Nampueng themselves"),
    epNpc("Nampueng","The real contract… it really is backdated. Dad signed while they had him surrounded in the orchard"),
    epHas(G,T,"kati")?{n:"kati",l:"casual",f:"happy",t:"Tha Sao protected Laplae… Every Tha Sao master must be glad."}:null,
    epNpc("Nampueng","I teach the village kids to read every evening… if your camp opens kids' classes anywhere, call me"),
    epN("Third clue: the backdated contract, with the same witness signature as on the fake deeds")],
   lose:()=>[epN("The camp heads back down the hill. The durians still lie under the trees with no one to pick them up")]},
  {id:"n4",dest:"lampang",name:"The Lampang ceramics factory",bg:"night_north",ring:"bg_ring_lampang.webp",clue:"The shareholder list",
   foes:[{qk:"ep_n4",t:"The factory's closed. No visitors"},{qk:"ep_n3",t:"Rooster bowls cost five baht each, but what's in this warehouse is worth millions. You shouldn't have seen it"},{qk:"ep_n5",t:"The big boss hired me to guard this, not to lose"}],
   between:["The second guard turns on the warehouse lights. Rooster bowls are stacked like mountains around the ring","The hired fighter who was watching from the corner of the room gets up slowly"],
   intro:(G,T)=>[epMeet(G,T,"north"),
    epC("north","sad","The company in the ledger, the deeds and the contract… they're all registered at the same address. An old rooster-bowl factory in Lampang"),
    epN("The old ceramics factory has lights on one floor only. Three black-plated vans are parked outside the warehouse. Not a single kiln is running"),
    epGirl(G,T,{rin:"A factory that makes nothing but has money coming and going every day… that's money laundering",ploy:"There has to be something inside they're afraid of people seeing",any:"Lights on just one floor, but three vans parked…"}),
    epN("A phone rings inside the middle van. The man who answers only says, \"Yes, boss… yes,\" then turns and looks straight at the camp")],
   win:(G,T)=>[epN("In the filing cabinet behind the warehouse is the company's shareholder list. Every name is fake, except the signature at the end, the same on every page"),
    epC("north","angry","This signature… I've seen it on the letter offering to buy the spa that was sent to Dad"),
    epN("The middle van starts up and leaves before anyone sees who's inside. Blacked-out windows all round"),
    epN("Fourth clue: the shareholder list. Every trail points to one big boss")],
   lose:()=>[epN("The camp pulls back for now. The three vans are still parked guarding the warehouse")]},
  {id:"n5",dest:"lampang",after:"n4",name:"Hia Long's payback",bg:"night_north",ring:"bg_ring_lampang.webp",
   foes:[{qk:"ep_n5",t:"You took the boss's folder. The boss isn't happy"},{qk:"ep_n6",t:"Last time I was careless. This time I keep my suit on"}],
   between:["Hia Long steps into the ring himself. This time not one of his men stands behind him"],
   intro:(G,T)=>[epMeet(G,T,"north"),
    epN("The first night back in Lampang, a note is slipped under every room door, all in the same hand: \"Old factory car park. Midnight\""),
    epNpc("Hia Long","You made me lose face in front of the boss… tonight I get it back. No evidence, no reporters, just boxing","hialong_angry"),
    epC("north","angry","Hia Long, if you lose tonight, tell your boss the North isn't for sale")],
   go:"Accept the challenge. Car park, midnight",
   win:(G,T)=>[epNpc("Hia Long","…You have no idea who the big boss is. No idea","hialong"),
    epN("The phone in Hia Long's jacket pocket vibrates. He doesn't answer. He lets it buzz until it stops"),
    epNpc("Hia Long","In two weeks the boss opens a new resort in Mae Rim, with an exhibition fight for VIP guests… if you want to meet the boss, go there","hialong"),
    epN("Hia Long walks out of the car park alone and doesn't look back")],
   lose:()=>[epN("Hia Long laughs and walks back into the dark. There's still a rematch left for next trip")]}],
 fin:{bg:"gala",ring:"bg_gala_ballroom.webp",
  /* v1.91.389: the special round — the boss cuts the lights before the first bout; the camp chooses how to light the ring */
  pre:(G,go)=>{let pick=0;playScene([epN("Before the first bout, every light in the ballroom goes out. Only the VIP room on the second floor still glows. The guests fall silent."),
    epC("north","angry","The big boss wants us to fight in the dark... so his guests can watch us fall."),
    {n:"nar",t:"What do you do?",choice:[
     {t:"Everyone turn on their phone lights",fx:()=>{pick=1;},then:[epN("The whole camp raises their phones at once. Some tables join in, and the ring lights up one phone at a time until it's bright enough to fight.")]},
     {t:"Ask Baibua's father to find the fuse box",fx:()=>{pick=2;},then:[epNpc("Baibua's father","I've run a spa for thirty years. Every hotel keeps its fuse box behind the kitchen.","baibua_dad"),epN("Two minutes later a single ring light comes back on, right over the centre of the ring.")]}]},
    epC("north","happy","In the dark I can still hear our camp... that's enough.")],()=>{if(typeof rgMeet==="function")rgMeet(G,"baibua",pick?2:1);save();go();},{bg:"gala",look:"casual"});},
  foes:[{qk:"ep_n5",t:"The boss's guests paid to watch women fall. I won't disappoint them"},{qk:"ep_n4",t:"The VIP room is watching. I won't lose in front of the boss"},{qk:"ep_n6",t:"I've chosen. I'll fight for myself, not for the boss"}],
  between:["The VIP room curtain upstairs moves slightly, but no one sees who's behind it","The guests in the banquet hall go quiet, one table at a time"],
  intro:G=>[epN("A black-and-gold invitation arrives at the Sirichai camp: \"Opening of the Mae Rim resort, a special exhibition for guests. The Sirichai camp is invited to fight three bouts.\" No sender's name"),
   epC("north","angry","The big boss invited us himself… I'm coming too. So are Mum and Dad. All four pieces of evidence are in Dad's bag"),
   epNpc("Baibua's father","I've lined up reporters from three outlets outside the resort. When you win the last bout, I'll walk in with the folder","baibua_dad"),
   epN("Opening night. The banquet hall is full of guests in evening dress, a boxing ring in the middle. Upstairs, a single VIP room behind black glass")],
  win:G=>[epN("Hia Long goes and sits in the corner of the ring, takes off his gloves, sets them beside him and nods once at the Sirichai camp manager"),
   epN("Baibua's father walks in with reporters from three outlets. Camera flashes light up the hall. The VIP guests get up and leave one by one"),
   epN("The camp manager's phone rings. No caller ID. A man's voice says slowly, \"Your little camp has cost me several hundred million… congratulations,\" and hangs up"),
   epN("The VIP curtain opens. The room is empty, just a glass of wine nobody drank"),
   epC("north","happy","It's over… the villagers' land, the salt wells, the Laplae orchard, Dad's spa, all safe now"),
   epN("The following week, the Mae Rim resort being ordered shut makes the front page of every northern newspaper")],
  lose:G=>[epN("The Sirichai camp withdraws from the banquet hall. Baibua's father still holds the evidence folder tight. \"It's all right. We have time.\" The big boss will hold another event in two weeks")]},
 invite:G=>[epN("Baibua's parents drive up to the Sirichai camp early in the morning. In the car: a fruit basket, two Laplae durians and a jar of Bo Kluea salt"),
  epNpc("Baibua's mother","The villagers asked us to thank every one of you","baibua_mom_soft"),
  epNpc("Baibua's father","The hillside plot in Mae Rim that Jin Long had its eye on… the owner won't sell to anyone now. He'd like the camp that saved everyone to use it","baibua_dad_smile"),
  epC("north","flustered","Mum and Dad would like the Sirichai camp to open a branch on the hill side of Chiang Mai… I'll help you find the place myself"),
  epN("Sirichai camp can now open a Northern branch · see the land in Camp ▸ Branches · the hillside plot in Mae Rim comes at a special price")]};

/* ================= ภาคอีสาน · ทับทิม · สายเลือดมวยโคราช ================= */
/* her brother Nil signed with the Naka League; the secret (he did it to pay for their father's back) comes out in Ubon.
   He tears up the contract in the big clash but stays gruff — the warmth stays in her chats and cards (sticker, the empty seat). */
EPIC.isan={title:"Korat Blood",cid:"tabtim",land:2,inviteBg:"camp_phimai",
 eps:[
  {id:"i1",dest:"udon",name:"The kids' camp at Ban Chiang",bg:"night_isan",ring:"bg_ring_udon.webp",clue:"The Naka League kids' contract (clause 14.3)",
   ally:{role:"teacher",nm:"Teacher Somporn, head teacher at Ban Chiang school",sk:4,tr:"fun"},
   foes:[{qk:"ep_i1",t:"These kids signed. Their parents signed. What are you trying to stop?"},{qk:"ep_i2",t:"Naka gives kids scholarships, feeds them. What can you give?"}],
   between:["The other scout hides the folder of contracts behind the ring and steps up instead"],
   intro:(G,T)=>[epMeet(G,T,"isan"),
    epC("isan","angry","The head teacher at Ban Chiang school called Tabtim. Half the P5 and P6 kids have vanished to train at the kids' camp Naka opened. They haven't been to class in a month"),
    epN("A kids' camp beside the Ban Chiang archaeological site. A green-and-gold vinyl banner hangs over the gate: \"Naka League: Making Champions from Primary School\". Little kids kick pads from afternoon till dark"),
    epNpc("Teacher Somporn","The parents signed because they give two thousand baht a month, but nobody read clause fourteen. I read it and couldn't sleep"),
    (G.seen||{})["rgd_tabtim_ms_4"]?epC("isan","sad","Clause 14.3... the same clause my little brother put up on the screen in his law class. If a kid quits before eighteen, the family has to pay back ten times."):epC("isan","sad","Clause 14.3... I sent it to my little brother who studies law. He says if a kid quits before eighteen, the family has to pay back ten times.")],
   win:(G,T)=>[epN("The two Naka scouts drive off in a pickup, leaving the folder of original contracts on a plastic chair"),
    epNpc("Teacher Somporn","The kids can come back to school now… if your camp has kids' classes anywhere, let me help teach. I've taught thirty years, kids love my classes"),
    epC("isan","happy","Tabtim will send a photo of the contract to her little brother. This clause… it's exactly what Nil signed"),
    epN("First clue: the Naka League kids' contract. Clause 14.3 is the same as the contract Nil signed")],
   lose:()=>[epN("The camp pulls back for now. The kids keep kicking pads until dark")]},
  {id:"i2",dest:"khonkaen",name:"The university ring in Khon Kaen",bg:"night_isan",ring:"bg_ring_khonkaen.webp",clue:"The medical report",
   ally:{role:"mgr",nm:"Dr. Praew, a Khon Kaen medical student",sk:4,tr:"steady"},
   foes:[{qk:"ep_i2",t:"Five kilos in three days. Every Naka fighter can do it. If you can't, you're no fighter"},{qk:"ep_i3",t:"That kid fell because she had no heart, not because of me"}],
   between:["The Naka coach throws a towel on the floor and shouts for his hired fighter to get in the ring"],
   intro:(G,T)=>[epMeet(G,T,"isan"),
    epN("A charity boxing night at Khon Kaen University. Second round, a Naka kid collapses in the ring without being hit"),
    epN("A medical student named Praew runs into the ring to give first aid. The kid is pale, lips cracked. The Naka coach stands arms folded in the corner"),
    epNpc("Dr. Praew","Severe dehydration… a thirteen-year-old forced to cut five kilos in three days. Who let this happen!"),
    epC("isan","angry","Tabtim can go up herself! Don't stop me!"),
    epGirl(G,T,{rin:"This kid's medical report is the best evidence there is. Don't let them throw it away",ploy:"A coach like that should never be in charge of kids again",any:"Let our camp handle it. Tabtim, look after that kid first"})],
   win:(G,T)=>[epN("The Naka coach grabs his bag and slips out the back. The kid lies on a drip in the university's infirmary"),
    epNpc("Dr. Praew","I've written the full medical report, signed by the attending doctor too… if your camp needs someone to look after its fighters anywhere, I can come every weekend"),
    epC("isan","sad","Nil used to cut weight like this too, when Tabtim was little… Dad scolded him till he cried. Tabtim still remembers"),
    epN("Second clue: the medical report. Naka uses kids like machines")],
   lose:()=>[epN("The camp pulls back for now. Dr. Praew sits up all night with that kid")]},
  {id:"i3",dest:"buriram",name:"The Naka scout in Buriram",bg:"fair",ring:"bg_ring_buriram.webp",clue:"Suea Dang's son's contract",
   ally:{role:"coach",nm:"Suea Dang, three-time temple-ring champion",sk:4,tr:"hot"},
   foes:[{qk:"ep_i1",t:"Naka can buy anyone in this region, you too. Name your price"},{qk:"ep_i3",t:"Suea Dang is a traitor. I'll fight in his place"}],
   between:["Suea Dang walks over to the Sirichai corner, throws his tank top over his shoulder and cheers louder than anyone"],
   intro:(G,T)=>[epMeet(G,T,"isan"),
    epN("The car park beside the big stadium in Buriram. A Naka scout in a black jacket with neon-red trim leans on a van, holding a fat envelope of cash"),
    epNpc("Seua Dang","…It was me who challenged your camp at the temple fair. Remember?","suea"),
    epNpc("Seua Dang","My son is fourteen. He signed with Naka last year. Now he's not in school, he's trained his knees to ruin. I want my boy back… but I can't pay the penalty","suea_angry"),
    epNpc("Seua Dang","These people came today to buy more kids. I told them a girls' camp from Chiang Mai was coming to stop them"),
    epC("isan","happy","Suea Dang is on our side now! Ha ha, who'd have thought")],
   win:(G,T)=>[epN("The Naka scout tosses the cash envelope into the van and drives off. Suea Dang pulls a paper folded in four from his trouser pocket"),
    epNpc("Seua Dang","My son's contract. I kept it. Exactly the same clause. Use it… and if your camp opens a camp anywhere, call me to teach. I've fought on the wrong side long enough","suea"),
    epN("Third clue: Suea Dang's son's contract. Kids all over Isan signed the same contract")],
   lose:()=>[epN("The camp pulls back for now. Suea Dang stands alone in the car park watching the Naka van")]},
  {id:"i4",dest:"buriram",after:"i3",name:"Nil in the other corner",bg:"fair",ring:"bg_ring_buriram.webp",
   foes:[{qk:"ep_i3",t:"Naka told me to embarrass your camp, in front of Tabtim's brother too"},{qk:"ep_i4",t:"The head scout of Isan has never lost to any camp, and won't lose to a girls' camp"}],
   between:["In the Naka corner, Nil picks up the towel and holds it, but doesn't throw it"],
   intro:(G,T)=>[epMeet(G,T,"isan"),
    epN("Naka sets up a ring at the Buriram temple fair to challenge the Sirichai camp, and sends Nil to sit as cornerman on the Naka side"),
    epNpc("Brother Nil",(G.seen||{})["rgd_tabtim_ms_1"]?"...I admit your kicks beat my punches. But today Naka told me to sit here. Don't ask.":"…Naka told me to sit here. Don't ask","nil"),
    epC("isan","sad","Nil… you never told Tabtim why you signed with Naka"),
    epNpc("Brother Nil","You don't need to know","nil")],
   go:"Get in the ring and let Nil see",
   win:(G,T)=>[epN("Final round. The Naka fighter is about to get up and keep going, but Nil whispers something to him and throws the towel into the ring himself"),
    epNpc("Brother Nil","…That's enough. I don't want anyone else getting hurt","nil"),
    epN("The Naka scout turns and yells at Nil. Nil just walks out of the square and doesn't look back"),
    epC("isan","sad","Nil threw in the towel himself… Tabtim has never seen him give up for someone else")],
   lose:()=>[epN("The camp pulls back for now. Nil is still sitting in the Naka corner, not looking this way once")]},
  {id:"i5",dest:"ubon",after:"i4",name:"The letter never sent",bg:"mekong",ring:"bg_ring_ubon.webp",clue:"Nil's letter",
   foes:[{qk:"ep_i2",t:"This old camp is closing. Every kid has moved to Naka"},{qk:"ep_i3",t:"This old man has been in Naka's way for ten years. Tonight it ends"}],
   between:["The old teacher stands blocking the storeroom door and won't move a single step"],
   intro:(G,T)=>[epMeet(G,T,"isan"),
    epN("An old all-wood boxing camp on the Mekong at Khong Chiam. The sign has peeled past reading. Two kids are left training"),
    epC("isan","happy","This is the camp where Dad trained when he was young. The teacher here taught Dad the Korat kick"),
    epN("A white-haired old teacher comes out to greet them. Behind him, two Naka men are loading the heavy bags onto a truck"),
    epN("The teacher says quietly he has something to give Tabtim, but these people have to go first")],
   win:(G,T)=>[epN("Naka's men carry the bags back where they were and drive off. The old teacher opens a drawer of his wooden desk and takes out a crumpled envelope"),
    epN("Nil's handwriting, addressed to Tabtim, never sent: \"Dad's back is wrecked, the surgery costs two hundred thousand. I signed with Naka and used the first payment for the doctor. Don't tell Dad. Don't sign after me. The contract eats people. Your kicks are beautiful already. You don't need anyone to buy them\""),
    epC("isan","sad","…Nil… all the times you put Tabtim down…"),
    epN("The old teacher says Nil wrote this letter at this camp the night before he signed, and left it here because he didn't dare send it"),
    epN("Fourth clue: Nil's letter. The Naka League holds a penalty Nil can't pay")],
   lose:()=>[epN("The camp pulls back for now. The old teacher still stands guarding the storeroom door alone")]}],
 fin:{bg:"tvstudio",ring:"bg_tvstudio.webp",
  foes:[{qk:"ep_i3",t:"The opening bout of the Siblings' Clash, live nationwide. Get ready to be the news"},{qk:"ep_i2",t:"The scout says if I win, I get a new contract at double the money"},{qk:"ep_i4",t:"Beat me first, then we'll talk contracts"}],
  between:["The studio lights swing toward the Sirichai corner. Phet stands arms folded behind the camera","The control room orders a cut to commercials, but the cameraman won't cut"],
  intro:G=>[epN("The Naka League announces \"The Siblings' Clash of Korat\", broadcast nationwide. Main event: Nil vs Tabtim"),
   epNpc("Brother Petch","They've set up siblings to fight each other on TV… Dad saw the news and didn't eat all day","phet"),
   epNpc("Tabtim's little brother","I've read Nil's whole contract. The clause 14.3 penalty can't apply to someone who was coerced. If there's proof Naka coerced kids, the whole contract set is void"),
   (G.seen||{})["rgd_tabtim_ms_1"]?epC("isan","sad","Nil and I already fought behind the house. One round told us everything... no need to put it on live TV."):null,
   epC("isan","angry","We've got all four pieces of evidence… before the main event, Naka has the Sirichai camp fight three undercard bouts. If we win them all, Tabtim asks for the mic"),
   epN("A big studio in Korat. Green-and-gold ring lights, Naka Energy Drink banners all over the walls. Nil sits head down in the corner of the dressing room")],
  win:G=>[epN("Tabtim walks into the ring with a mic and holds the four pieces of evidence up to the camera: the kids' contract, the medical report, Suea Dang's son's contract, Nil's letter"),
   epC("isan","sad","Tabtim won't fight her own brother for anyone to watch… Nil signed because of Dad, not for money"),
   epNpc("Brother Nil","…Where did you get that letter?","nil"),
   epN("Nil stands up slowly, takes the Naka League contract from the scout beside the ring and tears it in two in front of the cameras"),
   epNpc("Brother Petch","…Our family doesn't sell its kids to anyone","phet_smile"),
   epNpc("Brother Nil",(G.seen||{})["rgd_tabtim_ms_1"]?"Don't think I'm going to hug you... About the kicks, I said it already at home. I don't say things twice.":"Don't think I'm going to hug you… your kicks are still okay to watch","nil_smirk"),
   epN("The following week, the Naka League cancelling every Isan kids' contract makes the front page. Suea Dang's son goes back to school")],
  lose:G=>[epN("The Sirichai camp loses the undercard. Naka pushes the main event back two weeks. Tabtim holds the folder of evidence tight")]},
 invite:G=>[epN("Tabtim, Phet and Nil pull up at the Sirichai camp in a pickup. In the back is a new rocket, hand-painted with an orange cat"),
  epNpc("Brother Petch","Dad says the old ring behind the house in Phimai hasn't been used in ten years… he'd like your camp to use it to teach the local kids, instead of Naka","phet_smile"),
  epNpc("Brother Nil","I only drove her here. I didn't come to say thanks","nil"),
  epC("isan","happy","Nil drove four hundred kilometres just to drop me off, ha ha"),
  epN("That night the three siblings light the orange-cat rocket in the middle of the Sirichai yard. It shoots straight up into the sky without the slightest tilt"),
  epN("Sirichai camp can now open an Isan branch · see the land in Camp ▸ Branches · the old boxing yard in Phimai comes at a special price")],
 /* the special round: the three siblings light the orange-cat rocket together (RG_RKT with its own title and target) */
 inviteAfter:(G,done)=>{if(typeof RG_RKT==="undefined"){done();return;}
   playScene([epC("isan","happy","Manager, help us aim one more time! This time the three of us light it together. Higher than any rocket our family's ever lit!")],()=>RG_RKT.open(best=>{const ok=best>=280;if(typeof rgMeet==="function")rgMeet(G,"tabtim",ok?3:1);G.rep=(G.rep||0)+(ok?1:0);save();
     playScene([epN(ok?`The orange-cat bang fai shoots up ${best} metres, higher than any rocket Tabtim's family has ever lit. Nil covers his face with his hand, but everyone sees him smile.`:`The orange-cat bang fai climbs ${best} metres. Not all the way up, but the three siblings laugh until they sit down on the ground.`),
       {n:"npc",who:"Brother Petch",img:"phet_smile",t:ok?"...This one belongs to the three of you. Not just me anymore.":"Light another one next year. All three of you."}],done,{bg:"camp_night",look:"casual"});},{title:"The orange-cat bang fai · three siblings",who:"Siblings' target",mark:280}),{bg:"camp_night",look:"casual"});}};

/* ================= ภาคใต้ · ชบา · หมีขาวแห่งอันดามัน ================= */
/* never rewrite her past: the boat capsized in a storm, the old rope, her brother's "เธอม่ายผิด" letter live in her own chapters.
   The epic is White Bear chasing the family's boatyard; the clash makes her sail into a storm again, her brother walking at the end. */
EPIC.south={title:"The White Bear of the Andaman",cid:"chaba",land:2,inviteBg:"pier_south",
 eps:[
  {id:"s1",dest:"chumphon",name:"The river-mouth coffee shop in Chumphon",bg:"night_south",ring:"bg_ring_chumphon.webp",clue:"Protection receipts",
   ally:{role:"mgr",nm:"Je Huay, owner of the river-mouth coffee shop",sk:4,tr:"stingy"},
   foes:[{qk:"ep_s1",t:"This shop paid two months late. This month it pays double"},{qk:"ep_s2",t:"The Phuket bar is closed, but the White Bear is still hungry"}],
   between:["Je Huay sets the coffee pot on the stove and calls out to the whole shop: \"Coffee's free today. Sit down if you want to watch the fight\""],
   intro:(G,T)=>[epMeet(G,T,"south"),
    epNpc("Chaba's brother","Je Huay's coffee shop at Pak Nam Chumphon called. Someone's collecting protection again, on receipts with exactly the same header as the White Bear bar","chaba_bro"),
    epC("south","angry","…The bar is closed, but the bear isn't dead"),
    epNpc("Chaba's brother","Word is Boris is out and strutting around the Phuket pier again. His men have spread out to collect at piers in other provinces instead","chaba_bro_sad"),
    epN("An old-style coffee shop at the river mouth. Marble tables, coffee boiling on a charcoal stove. Two foreigners eat roti without paying"),
    epNpc("Je Huay","I've run this shop forty years and never paid protection to anyone… but this month his men already smashed one of my windows")],
   win:(G,T)=>[epN("The two foreigners run out of the shop, leaving the receipt book on the marble table"),
    epNpc("Je Huay","These receipts… the signature at the bottom isn't Boris. It's someone called Dima"),
    epC("south","sad","Dima… Boris's right hand. Still in the South"),
    epNpc("Je Huay","Wherever your camp opens, I'll run the money. I'm good at collecting, nobody cheats me"),
    epN("First clue: protection receipts. White Bear is still collecting all over the South")],
   lose:()=>[epN("The camp pulls back for now. Je Huay closes the shop earlier than usual")]},
  {id:"s2",dest:"surat",name:"Mali's mum's house in Chaiya",bg:"mali_home",ring:"bg_ring_surat.webp",clue:"The smuggling boat schedule",
   foes:[{qk:"ep_s2",t:"This house is in the way of the road to Don Sak pier. It has to go"},{qk:"ep_s1",t:"The old woman won't sign. Then we'll talk to the boxing camp instead"}],
   between:["Mali's mum stands in front of the house holding a broom. She won't move an inch"],
   intro:(G,T)=>[epMeet(G,T,"south"),
    epN("A small wooden house in Chaiya. A hammock sways under it, potted orchids hang along the porch. Two black pickups are parked across the front"),
    epNpc("Mali's mom","People come every day to buy the house, dear. They say it's for a road to the pier… I won't sell. Mali's father built this house","mali_mom"),
    epHas(G,T,"mali")?{n:"mali",l:"casual",f:"angry",t:"Anyone who messes with Mum's house, Mali won't allow it!"}:epN("Mali calls from the camp, her voice shaking: \"Please look after Mum for me\""),
    (epHas(G,T,"mali")&&(G.flags||{}).chabaMali)?{n:"chaba",l:"casual",f:"sad",t:"…Mali. Chaiya. We haven't come back together in a long time",with:"mali"}:epHas(G,T,"mali")?epN("Chaba waits at the front fence and won't come in. Mali glances back once, then turns to her mother."):epC("south","sad","…Chaiya. I haven't been back in a long time")],
   win:(G,T)=>[epN("The two black pickups back away toward the pier. A driver drops a sheet of paper: a schedule of boats in and out of Don Sak at 2 a.m."),
    epNpc("Mali's mom","Thank you, dear… thank you, all of you","mali_mom_tear"),
    (epHas(G,T,"mali")&&(G.flags||{}).chabaMali)?{n:"mali",l:"casual",f:"happy",t:"Chaba… sleep at Mali's house tonight, like when we were kids",with:"chaba"}:null,
    (epHas(G,T,"mali")&&(G.flags||{}).chabaMali)?{n:"chaba",l:"casual",f:"flustered",t:"…Mm.",with:"mali"}:null,
    epN("Second clue: the smuggling boat schedule. White Bear moves cargo through Don Sak pier every night")],
   lose:()=>[epN("The camp pulls back for now. Mali's mum sits up all night guarding the house")]},
  {id:"s3",dest:"surat",after:"s2",name:"Dima's payback at Don Sak",bg:"pier_south",ring:"bg_pier_south.webp",
   foes:[{qk:"ep_s2",t:"The boss says the girls' camp likes to meddle. Time to teach it a lesson"},{qk:"ep_s3",t:"In Phuket I lost because I wasn't ready. Tonight I came ready"}],
   between:["The last ferry turns its lights on the ring on the pier. Passengers crowd the whole deck to watch"],
   intro:(G,T)=>[epMeet(G,T,"south"),
    epN("Don Sak pier at 2 a.m., exactly as the schedule said. A black speedboat is unloading wooden crates onto a truck"),
    epN("A tall, short-haired man steps out from behind the crates. Chaba knows him at once: Dima, Boris's right hand"),
    epC("south","angry","…That speedboat. I know the sound of its engine")],
   go:"Block the truck and fight on the pier",
   win:(G,T)=>[epN("Dima sits against a crate and raises his hands. A marine police siren comes in to the pier right then"),
    epN("Dima says in a mix of Thai and English that Boris has moved everything to Phuket, waiting for a storm night when no police boat dares go out"),
    epC("south","sad","…A stormy night")],
   lose:()=>[epN("The black speedboat disappears into the dark. The camp will have to come back next trip")]},
  {id:"s4",dest:"nakhonsi",name:"Shadow puppets in Pak Phanang",bg:"nangtalung",ring:"bg_ring_nakhonsi.webp",clue:"A witness",
   ally:{role:"coach",nm:"Tai Mad, a boat skipper in Pak Phanang",sk:4,tr:"hot"},
   foes:[{qk:"ep_s1",t:"These boats owe White Bear. We can take every one"},{qk:"ep_s2",t:"Shadow puppets can say anything they like. At sea, they can't"}],
   between:["The puppeteer voices the clowns mocking the gang men on the screen. The whole square laughs"],
   intro:(G,T)=>[epMeet(G,T,"south"),
    epN("A fishing village in Pak Phanang. A dozen longtail boats are chained to posts. The fishermen sit silently under a tree; no one dares speak"),
    epNpc("Chaba's father","The villagers are scared. No one will say anything… but there's a shadow puppet show at the temple tonight. The whole village will come","chaba_dad"),
    epGirl(G,T,{rin:"If people don't dare say it straight, let the shadow puppets say it for them",mali:"Mali used to watch shadow puppets with Mum at every temple fair. Whatever the clowns say, no one gets angry",any:"Let the shadow puppets tell the gang's story to the whole village. Then people will dare to speak"}),
    epN("That night the shadow puppeteer agrees to perform a new story, \"The White Bear Steals the Boats\". The clowns Ai Teng and Nu Nui mock the bear on the screen, and the gang men watching up front turn red")],
   win:(G,T)=>[epN("The gang's men run out of the temple grounds. The fishermen get up and unchain their boats one by one"),
    epNpc("Tai Mad","I'll talk now… the night the gang seized the boats, I heard them. They said the next place is \"the boatyard at Rawai\", Chaba's family's"),
    epC("south","angry","…Dad's yard"),
    epNpc("Tai Mad","If your camp has fighters who want to train like sea people, tell me. I'll have them running on a rocking boat all day"),
    epN("Third clue: a witness. White Bear plans to seize Chaba's family boatyard")],
   lose:()=>[epN("The camp pulls back for now. The longtail boats are still chained to the posts")]},
  {id:"s5",dest:"songkhla",name:"The family restaurants in Ranot",bg:"sea",ring:"bg_ring_songkhla.webp",clue:"The storm-night shipment",
   ally:{role:"teacher",nm:"Teacher Amy, an English teacher in Songkhla",sk:4,tr:"eng"},
   foes:[{qk:"ep_s2",t:"These restaurants banded together because of your camp. They'll regret it"},{qk:"ep_s3b",t:"Dima got caught. I'm here instead, and I won't lose like him"}],
   between:["The owners of a dozen-plus restaurants stand in a row in front of their shops. Not one will close"],
   intro:(G,T)=>[epMeet(G,T,"south"),
    epN("Chaba's family's southern restaurant chain in Ranot. A dozen-plus restaurants all put up the same sign: \"We don't pay protection here\""),
    epN("An English teacher named Amy translates one line from the gang's voice recording the restaurant kept: \"The night the storm hits Rawai, the boss lands the cargo at the yard\""),
    epC("south","sad","…A storm"),
    epN("Chaba watches the western sky longer than usual. Clouds are building over the sea")],
   win:(G,T)=>[epN("The gang's men drive off. All dozen-plus restaurants switch their lights on together and hand out southern curry noodles to everyone watching"),
    epNpc("Teacher Amy","If the camp opens classes for foreigners in Phuket, I can help translate. Foreigners love Muay Thai"),
    epNpc("Chaba's brother","The weather office has announced it. A storm hits Rawai within two weeks… Chaba, you don't have to go to sea","chaba_bro_sad"),
    epC("south","sad","…If I don't go out, Dad's yard won't be left"),
    epN("Fourth clue: the storm-night shipment. Boris will seize Chaba's family boatyard the night the storm hits Rawai")],
   lose:()=>[epN("The camp pulls back for now. Every restaurant in the chain still has its sign up")]}],
 fin:{bg:"pier_south",ring:"bg_pier_south.webp",
  foes:[{qk:"ep_s2",t:"The boss says however bad the storm gets, the cargo lands tonight"},{qk:"ep_s3",t:"I broke out of jail for tonight. I won't lose again"},{qk:"ep_s4",t:"A girl who can sail through a storm… I respect that. But this pier is mine now"}],
  between:["The rain is so heavy you can't see the end of the pier. Every fisherman's torch is pointed at the ring","Boris throws his long coat into the sea and steps into the ring himself"],
  intro:G=>[epN("The storm hits Rawai as forecast. The wind bends the coconut palms down to the sand. Every fishing boat is chained to the pier; none dares go out"),
   epNpc("Chaba's brother","Boris's speedboat will come in through the reef at midnight. If someone lures it around to the deep channel, it can't reach the yard","chaba_bro"),
   epC("south","sad","…I'll take the sailboat out"),
   epNpc("Chaba's brother","Chaba…","chaba_bro_sad"),
   epC("south","angry","You hold the radio and guide me from shore. Like when you first taught me to sail"),
   epN("Chaba raises the sail of a small boat into the storm. Her brother's voice comes over the radio every ten seconds: \"Left… hold it… a little more.\" Boris's speedboat chases the sailboat's stern light out toward the deep channel"),
   epN("On the pier, Boris's men waiting on shore turn to find the Sirichai camp blocking the way into the boatyard")],
  /* the special round: Chaba sails into the storm (RG_SAIL storm mode) while the camp holds the pier */
  pre:(G,go)=>{if(typeof RG_SAIL==="undefined"){go();return;}
   playScene([epN("Before the pier ring opens, every eye is on the stern light of a small sailboat out in the storm...")],()=>RG_SAIL.open(won=>{const S=epS(G,"south");S.storm=won?1:0;if(typeof rgMeet==="function")rgMeet(G,"chaba",won?3:1);save();
     playScene([epN(won?"Boris's speedboat chases the light out to the deep channel and runs aground on the rocks. Only three of his men are left on shore.":"Boris's speedboat swerves back to shore. Boris jumps onto the pier himself. Chaba is still out in the storm.")],go,{bg:"pier_south",look:"casual"});},{storm:1}),{bg:"sea",look:"casual"});},
  win:G=>[epN("Boris sits down on the pier in the rain, laughs low, and holds out his wrists to the marine police who have just arrived"),
   epN("Far out at sea, the stern light of the little sailboat is still afloat, slowly heading back to shore"),
   epNpc("Chaba's brother","You're back… you came back from the storm","chaba_bro"),
   epC("south","flustered","…Mm. I'm back"),
   epN("The following week, the arrest of the whole White Bear gang makes the front page across the South. Every restaurant in the family chain gives customers a full day's discount")],
  lose:G=>[epN("The storm is too strong. The whole camp has to retreat to shore. Boris hasn't landed his cargo. The next storm comes in two weeks")]},
 invite:G=>[epN("The morning after the storm, the Rawai sky is so clear you can see the far islands. The fishermen clear broken branches off the pier together"),
  epN("Chaba's brother rises from his wheelchair, takes hold of the pier rail and walks step by step to the very end, with no one holding him up"),
  epNpc("Chaba's brother","Made it… the end of the pier. I told you next year I'd run","chaba_bro_stand"),
  epNpc("Chaba's father","The Rawai fishermen met. The old pier next to the yard isn't used by anyone. They want the boxing camp there: \"This place is safe now because of the camp\"","chaba_dad_soft"),
  epC("south","happy","…A Sirichai camp by the sea. I want to see it"),
  epN("The next stormy night, Chaba slept"),
  epN("Sirichai camp can now open a Southern branch · see the land in Camp ▸ Branches · the Rawai fishermen's pier comes at a special price")]};

/* ================= ภาคกลาง · อลิเซีย · เจ้าหญิงที่เลือกเอง ================= */
/* the villain is the sasaeng leader (back on new accounts after the ban). Sportygal (Alicia, Mabelle, Minnie) is their own group —
   Naka only sponsors Alicia, through her personal manager Krit, who turns out to be selling her schedule. */
EPIC.central={title:"The princess who chooses",cid:"alicia",land:0,inviteBg:"sunflower_stage",
 eps:[
  {id:"c1",dest:"lopburi",name:"The fake clip in Lopburi",bg:"lopburi_monkeys",ring:"bg_ring_lopburi.webp",clue:"The original clip files",
   ally:{role:"mgr",nm:"Oat, freelance photographer",sk:4,tr:"social"},
   foes:[{qk:"ep_c1",t:"This clip has a million views. How are you going to delete that?"},{qk:"ep_c2",t:"The princess has to lose. People love watching the princess lose"}],
   between:["A troop of monkeys leaps down, grabs a tripod and runs off along the Prang's wall. The other cameraman can't catch them"],
   intro:(G,T)=>[epMeet(G,T,"central"),
    epC("central","sad","Have you seen that clip yet?… \"Alicia knocked out in round one.\" It's been shared a million times. I never fought that fight"),
    epNpc("Mabelle","The account that posted the clip is new, but it uses exactly the same hashtags as the banned sasaeng group","mabelle"),
    epN("A small film crew is set up by Phra Prang Sam Yot. A blonde actress dressed like Alicia is faking falls over and over for the camera"),
    epN("A freelance photographer shooting monkeys nearby, Oat, says this crew shoots clips like this every week and sends the files to someone by phone")],
   win:(G,T)=>[epN("A monkey runs up with the crew's hard drive, drops it in front of Alicia and leaps away. Everyone laughs till they cry"),
    epNpc("Oat","The original files, all of them, with timestamps and locations… you can take them to the police or post them. I'll cut the clip for you"),
    epC("central","happy","The Lopburi monkeys can help me too?… I love this town"),
    epNpc("Oat","If the camp opens a branch around here, I'll run the page for you. I'll make your fighters look ten times better than these fake clips"),
    epN("First clue: the original clip files. The sasaeng are back on new accounts")],
   lose:()=>[epN("The camp pulls back for now. The film crew keeps shooting fake clips by the Prang")]},
  {id:"c2",dest:"suphan",name:"Mabelle's bike brakes",bg:"river_bike",ring:"bg_ring_suphan.webp",clue:"The sasaeng go after her friends",
   ally:{role:"teacher",nm:"Mabelle (Sportygal)",sk:5,tr:"fun"},
   foes:[{qk:"ep_c2",t:"The princess's friends get it too. Anyone close to the princess gets it"},{qk:"ep_c3",t:"The boss says next time it won't just be brake cables"}],
   between:["Mabelle stands up with her knee still bandaged and cheers for the Sirichai camp louder than anyone"],
   intro:(G,T)=>[epMeet(G,T,"central"),
    epN("The cycling race at U Thong. Ten minutes before the start, Mabelle crashes on a practice descent. Neither brake works"),
    epNpc("Mabelle","…The brake cables were cut, not snapped. Clear cutter marks","mabelle"),
    epC("central","angry","They hurt my friend… because my friend is close to me"),
    epN("Behind the bike tent, a group with pink light sticks is taking photos of Mabelle bandaging her knee, laughing")],
   win:(G,T)=>[epN("The sasaeng run off toward the car park, leaving a small cutter on the ground behind the tent"),
    epNpc("Mabelle","I can't race this year… but next year I'll be back, and I won't be scared","mabelle_excited"),
    epNpc("Mabelle","If your camp opens a fitness class anywhere, I want to teach. I'm a fun teacher, ask Alicia","mabelle"),
    epC("central","sad","Every one of Sportygal has to be safe… not just me"),
    epN("Second clue: the sasaeng have started going after Alicia's friends")],
   lose:()=>[epN("The camp pulls back for now. Mabelle sits alone looking at her bike with the broken brakes")]},
  {id:"c3",dest:"phetchaburi",name:"The event at Cha-am",bg:"sea_day",ring:"bg_ring_phetchaburi.webp",clue:"A leak from someone close",
   foes:[{qk:"ep_c2",t:"We know everywhere the princess goes. Every minute. Every room"},{qk:"ep_c3",t:"The boss gets her schedule before your camp manager does"}],
   between:["Alicia takes the mic from the host and asks everyone at the event to put their phones away"],
   intro:(G,T)=>[epMeet(G,T,"central"),
    epN("A swimwear brand event on the beach at Cha-am. Alicia changes dressing rooms three times, but the sasaeng are waiting outside each new room before even the crew knows"),
    epNpc("Mint","I-I only send the schedule to the crew on the band's shared calendar. Since Krit left, I haven't given it to anyone...","mint_flustered"),
    epC("central","sad","I only found out about this dressing room an hour ago… how did they know?"),
    epGirl(G,T,{rin:"The information leaks faster than any outsider could know it. Whoever leaks it is on the team",ploy:"That shared calendar. Who can still get in?",any:"The leak is definitely from the inside"})],
   win:(G,T)=>[epN("The sasaeng scatter along the beach. A phone lies on the sand, screen still open on the group chat"),
    epN("The chat holds Alicia's whole week, sent by an account named \"K.\" every Monday morning"),
    epC("central","sad","…K."),
    epN("Third clue: the leak comes from someone close. An account named K. sends her schedule to the sasaeng every week")],
   lose:()=>[epN("The camp pulls back for now. The sasaeng are still waiting outside the new dressing room")]},
  {id:"c4",dest:"phetchaburi",after:"c3",name:"The sasaeng leader in person",bg:"night_central",ring:"bg_ring_phetchaburi.webp",
   foes:[{qk:"ep_c3",t:"The boss is coming down himself. Get ready"},{qk:"ep_c4",t:"I love you more than anyone in the world. So you're mine"}],
   between:["The sasaeng leader pulls off his cloth mask and smiles at his own phone camera before stepping into the ring"],
   intro:(G,T)=>[epMeet(G,T,"central"),
    epN("Second night in Phetchaburi. Alicia's phone gets a message from a new account: \"Come down to the hotel car park. If you don't, your next friend gets hurt worse\""),
    epC("central","angry","I'll go down myself… but not alone"),
    epN("Light sticks form a circle in the car park. In the middle stands a former amateur boxer, the fan-club leader who was banned")],
   go:"Go down together, the whole camp",
   win:(G,T)=>[epN("The sasaeng leader sits on the ground, still smiling. \"Doesn't matter. I have ten more accounts, and I have someone on your team\""),
    epN("He disappears in a van before the hotel guards arrive"),
    epC("central","sad","Someone on my team… I don't want to believe it")],
   lose:()=>[epN("The sasaeng leader laughs and walks back to his van. There's still something to settle on the next trip")]},
  {id:"c5",dest:"chanthaburi",after:"c4",name:"Minnie's basketball team",bg:"sportsday",ring:"bg_region_east.webp",clue:"Proof Mr. Krit sold the schedule",
   ally:{role:"coach",nm:"Minnie (Sportygal)",sk:5,tr:"kind"},
   foes:[{qk:"ep_c2",t:"These kids are Minnie's team. Minnie is the princess's friend. So they get it too"},{qk:"ep_c3",t:"We've already posted these kids' addresses. Want them taken down? Come up here"}],
   between:["The kids from Minnie's basketball team cling to the fence and chant for the Sirichai camp in one rhythm"],
   intro:(G,T)=>[epMeet(G,T,"central"),
    epN("A school basketball court in Tha Mai, Chanthaburi. Minnie sits hugging her knees by the court. Every kid on the team she coaches has had their home address posted in the fan group"),
    epNpc("Minnie","I'm going to quit coaching… if I'm not around, the kids won't be targeted","minnie"),
    epC("central","sad","Minnie… don't quit because of him"),
    epN("By the court, a group with pink light sticks is filming the kids. One of them holds a tablet open on the group chat")],
   win:(G,T)=>[epN("The tablet lies by the court. In the chat is a voice message from the account K. Everyone knows the voice at once"),
    epNpc("Krit (voice message)","\"I may be fired, but the band's shared calendar still opens. Next week's schedule is sent. Half and half, like always.\"","krit"),
    epNpc("Mint","...The shared calendar password. I forgot to change it. I'm sorry. I'm so sorry.","mint_flustered"),
    epC("central","sad","...It's not your fault, Mint. The one selling me is the man I already fired. He hasn't stopped."),
    epNpc("Minnie","I'm not quitting coaching… and if your camp opens somewhere, I'll come and help teach. Kids need somewhere safe","minnie_smirk"),
    epN("Fourth clue: proof that Mr. Krit sold Alicia's schedule to the sasaeng")],
   lose:()=>[epN("The camp pulls back for now. Minnie is still sitting hugging her knees by the court")]}],
 fin:{bg:"ayutthaya",ring:"bg_ayutthaya.webp",
  foes:[{qk:"ep_c2",t:"Sportygal's big live tonight is going to be our live"},{qk:"ep_c3",t:"Two hundred thousand watching. Everyone's waiting to see the princess lose"},{qk:"ep_c4",t:"If I win, you quit fighting and belong to me alone"}],
  between:["The live comments scroll too fast to read. Real fans start typing the Sirichai name together","Mabelle and Minnie stand hand in hand beside the stage. Nobody backs off"],
  intro:G=>[epN("Sportygal holds a big live in the square at the heart of Ayutthaya island. Thousands in front of the stage, hundreds of thousands online"),
   epN("Mid-stream, the sasaeng leader's new account comments a challenge: \"Come down and fight on the live. If you don't dare, your next friend gets hurt.\" Then he really does push through the crowd to the front of the stage with his people"),
   epNpc("Mint","The password's changed. Krit's voice message and the sasaeng chats have gone to the cyber police... they'll be here in half an hour.","mint"),
   epN("At the back of the crowd, a man with a cap pulled low is filming the live on his phone. His face is so familiar that Mabelle points at once. \"Krit.\""),
   epC("central","happy","Sirichai camp, come up with me. Tonight every fight is a real fight")],
  /* v1.91.388: the special round — Alicia, Mabelle and Minnie sing before the main event (RG_SING), the real fans drown out the sasaeng comments */
  pre:(G,go)=>{if(typeof RG_SING==="undefined"){go();return;}
   playScene([epN("Before the main event, Alicia asks for five minutes and hands mics to Mabelle and Minnie. \"Just one song. Let the real fans drown out those comments.\"")],()=>RG_SING.open(q=>{const ok=(q||0)>=.6;if(typeof rgMeet==="function")rgMeet(G,"alicia",ok?3:1);save();
     playScene([epN(ok?"The whole square sings the hook until the sasaeng comments scroll away. The live passes three hundred thousand viewers.":"The singing isn't loud enough yet. Sasaeng comments still fill the screen, but the three stand holding hands and don't back down.")],go,{bg:"ayutthaya",look:"casual"});}),{bg:"ayutthaya",look:"casual"});},
  win:G=>[epN("The sasaeng leader sits down in the middle of the ring, every light on him. The live passes five hundred thousand viewers"),
   epC("central","happy","Everyone watching… I fight because I love it, not because someone is watching"),
   epC("central","happy","If you really love me, don't follow me. You don't need to know which room I sleep in… just come and watch me fight in the ring. That's enough"),
   epN("Real fans report every sasaeng account within one night. The cyber police take the case of the leaked addresses of Minnie's team"),
   epN("The police lead Krit out of the square along with the sasaeng leader, charged with selling personal data. Viewers fill the screen with Mint's name."),
   epN("Alicia announces on the live that she will never take money from NAGA Energy Drink again. Sportygal will look after itself from now on, with Mint as manager."),
   epNpc("Khun Krerk","Your little camp has cost me another sponsor… See you on the international stage","krerk"),
   epN("Mr. Krerk smiles and walks out of the square without a word")],
  lose:G=>[epN("The Sirichai camp lost on the live stream. The sasaeng leader laughed and vanished into the crowd. Alicia announces a new live in two weeks")]},
 invite:G=>[epN("Alicia, Mabelle and Minnie arrive at the Sirichai camp with three boxes of doughnuts and one pink folder"),
  epNpc("Mabelle","Sportygal talked it over. We want a place where no camera gets to boss us around","mabelle_excited"),
  epNpc("Minnie","A place where kids can learn without being afraid someone will post their address","minnie_smirk"),
  epC("central","flustered","A Sirichai branch in the Central Plains… I'd like it in Lopburi town. Near the Prang, near the monkeys who saved me"),
  epNpc("Alicia's mother","Our family has an empty plot in Lopburi town. Take it at whatever price you can manage, darling","alicia_mom_soft"),
  epN("Sirichai camp can now open a Central branch · see the land in Camp ▸ Branches · the plot in Lopburi town comes at a special price")]};


