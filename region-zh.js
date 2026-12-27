// ================= v1.90 (hidden) ROAD TRIPS — trip cost by camp vehicle + driving scene =================
/* Regional chapter (loaded with region.js only once the chapter opens). The driving scene is wired in round 2:
   ROAD.open(destKey,{onArrive,charge}) shows the trip sheet, charges the cost, plays the drive, then calls onArrive(plan).
   ROAD.demo() opens a free preview (any region × time × vehicle) — also opens from the URL hash #roaddemo.
   The car is the camp's own vehicle slot (CAMP_DECOR.vehicle), drawn with decorVehicle() from pixel.js.
   Rule from Man: the pricier the car, the more economical the trip. */

const ROAD_FUEL_BASE=35; // ฿ per litre at an average week
/* kmL = km per litre (rises with price) · seats = riders who fit (the rest ride the public bus) · fat = fatigue multiplier on the road */
const ROAD_CAR={
 none:{name:"长途巴士",kmL:0,seats:0,fat:1.25},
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
const ROAD_FUELS={diesel:{n:"柴油B7",base:32.9,u:"升"},g95:{n:"乙醇汽油95",base:37.3,u:"升"},g91:{n:"乙醇汽油91",base:36.9,u:"升"},e20:{n:"E20",base:34.6,u:"升"},lpg:{n:"LPG液化气",base:21.2,u:"升"},ev:{n:"电（快充）",base:7.5,u:"度",calm:1}};
const ROAD_SIGN=["diesel","g95","g91","e20","lpg","ev"];
const roadFuelOf=k=>(ROAD_CAR[k]&&ROAD_CAR[k].fuel)||"diesel";
const ROAD_BUS_PER_KM=1.1,ROAD_TOLL_PER_KM=.35,ROAD_ROOM=650,ROAD_FOOD=180; // per person per km / per km / per room per night / per person per day

const ROAD_REGION={north:{name:"北部",tag:"北部"},isan:{name:"东北部（伊森）",tag:"伊森"},central:{name:"中部",tag:"中部"},south:{name:"南部",tag:"南部"}};
/* v1.91.16 (Man): the camp is in Chiang Mai, so these are rough road distances from Chiang Mai. final:1 = the regional title ring.
   Real distances are longer overall, so ROAD_KM_K scales the per-km costs and road fatigue to keep a full regional run about as dear as before
   (the north is now the cheap starter region and the south the long haul). Fuel stays honest: litres = km ÷ km/L, with km/L raised to match. */
const ROAD_DEST={
 chiangrai:{name:"清莱",r:"north",km:190},nan:{name:"难府",r:"north",km:320},uttaradit:{name:"程逸",r:"north",km:290},lampang:{name:"南邦",r:"north",km:100},chiangmai:{name:"清迈",r:"north",km:15,final:1},
 udon:{name:"乌隆他尼",r:"isan",km:700},khonkaen:{name:"孔敬",r:"isan",km:680},buriram:{name:"武里南",r:"isan",km:880},ubon:{name:"乌汶",r:"isan",km:1030},korat:{name:"呵叻府",r:"isan",km:750,final:1},
 lopburi:{name:"华富里",r:"central",km:590},suphan:{name:"素攀武里",r:"central",km:600},phetchaburi:{name:"佛丕",r:"central",km:800},chanthaburi:{name:"尖竹汶",r:"central",km:920},ayutthaya:{name:"大城",r:"central",km:620,final:1},
 chumphon:{name:"春蓬",r:"south",km:1150},surat:{name:"素叻他尼",r:"south",km:1330},nakhonsi:{name:"洛坤",r:"south",km:1450},songkhla:{name:"宋卡",r:"south",km:1650},phuket:{name:"普吉",r:"south",km:1550,final:1}};
const ROAD_KM_K=.65;
const roadNights=km=>km<600?0:km<1200?1:2;

// ---------- fuel: changes every week, cheap and dear weeks come in turns, holidays push it up ----------
function roadFuelK(G,wk){const w=wk!=null?wk:(G?gameWeek(G):1),s=((G&&G.seed)||1)%997,r=mulberry32(s*131+w*7919)();
  let p=1+.14*Math.sin(w*1.1+s)+.06*Math.sin(w*.37+s*2)+(r-.5)*.08;const wy=((w-1)%52)+1;if((wy>=14&&wy<=16)||wy>=51||wy<=1)p+=.1;return p;}
function roadFuel(G,wk,type){const t=ROAD_FUELS[type||"diesel"]||ROAD_FUELS.diesel,k=roadFuelK(G,wk),m=t.calm?1+(k-1)*.3:k+(type==="lpg"?(k-1)*-.4:0);return Math.round(t.base*m*100)/100;}
const roadFuelBand=(p,type)=>{const b=(ROAD_FUELS[type||"diesel"]||ROAD_FUELS.diesel).base;return p<b*.94?"cheap":p>b*1.07?"high":"mid";};
/* the news ticker guesses next week right about three times in four */
function roadFuelHint(G){const w=G?gameWeek(G):1,now=roadFuelK(G,w),nx=roadFuelK(G,w+1);let up=nx>now;if(mulberry32((((G&&G.seed)||1)%997)*17+w*31)()<.25)up=!up;
  return up?"能源新闻：下周油价可能 上涨 ▲":"能源新闻：下周油价可能 下跌 ▼";}

function roadSignHTML(G){const w=G?gameWeek(G):1,mine=roadFuelOf(roadCarKey(G)),car=roadCarKey(G);
  return `<div class="pump-sign" role="img" aria-label="本周油价牌"><div class="ps-top">⛽ 今日油价 <small>周 ${((w-1)%52)+1}</small></div>${ROAD_SIGN.map(t=>{const p=roadFuel(G,w,t),b=roadFuelBand(p,t),d=p-roadFuel(G,w-1,t);
    return `<div class="ps-row ${car!=="none"&&t===mine?"mine":""}"><span>${esc(ROAD_FUELS[t].n)}</span><b class="ps-led ${b}">${p.toFixed(2)}</b><i class="${d>0.004?"up":d<-0.004?"dn":""}">${d>0.004?"▲":d<-0.004?"▼":"–"}</i></div>`;}).join("")}
    <div class="ps-foot">${car==="none"?"拳馆还没有车 · 搭巴士":`拳馆的车使用：${esc(ROAD_FUELS[mine].n)}`} · ${esc(roadFuelHint(G).replace(/^[^:]*:\s*/,""))}</div></div>`;}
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

/* v1.91.560 (Man): any region can come first now, so the organiser pays half of what a long trip costs above ฿6,000 — a win leaves money in every region, far still costs more than near, a camp vehicle still pays off */
const ROAD_HELP={over:6000,share:.5};
function roadHelp(gross){return Math.max(0,Math.round((gross-ROAD_HELP.over)*ROAD_HELP.share));}
/* the whole bill for one trip, there and back */
function roadPlan(G,destKey,carKey,wk){const D=ROAD_DEST[destKey],k=carKey||roadCarKey(G),C=ROAD_CAR[k]||ROAD_CAR.none,ft=C.fuel||"diesel",price=roadFuel(G,wk,ft);
  const people=Math.max(1,roadRiders(G).length)+1/* the manager */+(roadCoachIn(G)?1:0)/* v1.91.76: Kru Daeng */,nights=roadNights(D.km),rt=D.km*2;
  const inCar=k==="none"?0:Math.min(people,C.seats),onBus=people-inCar;
  const litres=C.kmL?rt/C.kmL:0,fuel=Math.round(litres*price),toll=k==="none"?0:Math.round(rt*ROAD_TOLL_PER_KM*ROAD_KM_K),bus=Math.round(onBus*rt*ROAD_BUS_PER_KM*ROAD_KM_K);
  const rooms=Math.ceil(people/2),lodge=nights*rooms*ROAD_ROOM,food=(nights+1)*people*ROAD_FOOD;
  const fat=Math.round(D.km/100*C.fat*1.2*ROAD_KM_K); // fatigue every traveller picks up on the way
  const gross=fuel+toll+bus+lodge+food,help=roadHelp(gross);
  return {dest:destKey,D,car:k,C,ft,unit:(ROAD_FUELS[ft]||ROAD_FUELS.diesel).u,price,band:roadFuelBand(price,ft),people,inCar,onBus,nights,rt,litres,fuel,toll,bus,lodge,food,fat,gross,help,total:gross-help};}

// ---------- driving scene: lines ----------
const ROAD_SCENERY={
 north:["路开始弯弯曲曲地往山上爬，薄雾掠过松树梢，冷得得把窗户关上","梯田一层层往山谷下去，路标上写着已经看惯了的兰纳文字"],
 isan:["一望无际的田野，糖棕树远远地一棵一棵站着，天空宽得看得见整朵云","路边的烤鸡店浓烟滚滚，糯米饭的香味从窗户飘了进来"],
 central:["两边是绿油油的稻田，灌溉渠沿着路，一直延伸到看不见的地方","经过路边的寺庙，橘绿色的屋顶映着阳光，土产店排成一排"],
 south:["石灰岩的山排成一列，橡胶园之间，不时露出蓝绿色的海","油棕园和橡胶园交替着，没有尽头，下了一分钟的小雨，太阳又出来了"]};
const ROAD_CAR_GAG={
 none:"拳馆还没有车，所以大家搭长途巴士，椅背只能往后倒一点点，冷气冷得像在北极",
 songthaew:"风吹在脸上，大家的头发都乱成一团，车顶的帆布一路啪嗒啪嗒地响",yellowthaew:"风吹在脸上，大家的头发都乱成一团，车顶的帆布一路啪嗒啪嗒地响",rotdaeng:"红色双条车不管开到哪，都有人招手，以为是载客的",
 tuktuk:"嘟嘟车只能坐三个人，剩下的搭巴士跟上，不时在LINE上抱怨",
 minibus:"面包车安静地跑着，冷气很舒服，还没出府，就有两个人睡着了",bluevan:"面包车安静地跑着，冷气很舒服，还没出府，就有两个人睡着了",pinkvan:"粉红色的面包车开到哪，路边的孩子就一路挥手",
 tourbus:"拳馆的巴士宽到可以伸直腿睡，前面有卡拉OK屏幕，没有人肯放下麦克风",
 limo:"豪华轿车平稳到感觉不出在跑，旁边的车一路放慢速度来看",
 goldvan:"金色的面包车反射着阳光，后面的车都得保持距离，路边的人不时拿手机拍照"};
/* {km} is filled with the distance. Voices follow the heroines' chats: Kati หนู/ค่ะ, Mali มะลิ~, Rin ฉัน/ค่ะ + numbers, Ploy ฉัน/เธอ, Fah ฟ้า/นาย */
const ROAD_TALK={
 kati:{any:["经理，困吗？我帮你剥糖果，开车的人眼睛要亮亮的！","我都记下来了，哪个加油站的厕所最干净，下一站停一下哦"],
  isan:"烤鸡的香味……经理，可以停一下下吗？真的只要一下下",south:"海！！经理，是海！……对不起，我没有来过这边"},
 mali:{any:["茉莉包了大家份的糯米饭和炸猪肉～，不可以抢哦","要不要一起唱歌～？茉莉来放乡村歌"],
  south:"这里已经离茉莉家很近了～，闻到海的味道，好想妈妈哦",north:"好冷哦～，谁都好，借茉莉一件外套嘛"},
 rin:{any:["距离{km}公里，保持这个速度的话，会比预定早十七分钟到","目的地会场的数据，我已经整理好了，可以在车上读，我不会晕车……大概"],
  north:"这一段有三十二个弯，我数过了……现在剩十九个"},
 ploy:{any:["在以前的拳馆，每次出门，我都一个人静静坐着，像这样坐满人……也不坏","你开车很稳呢，我睡得着"],
  isan:"大家都说，呵叻就是要重拳……还是用自己的眼睛，去看看正宗的吧"},
 fah:{any:["喂，你！放珐的歌啦！这首歌就是要车开很快的时候唱！","是谁吃了珐的零食！！袋子里只剩碎屑了！"],
  central:"田野好像奶奶家哦……不要那样看珐，珐才没有想家！"}};
const ROAD_SHOTGUN={
 kati:"真的可以坐前面吗……那，地图我来看！……经理，刚才应该左转的",
 mali:"可以跟经理一起坐前面耶～，要不要茉莉喂你吃零食？啊——～",
 rin:"我坐前面，只是因为不会晕车……没有别的理由，真的没有",
 ploy:"这样安安静静的，也不错呢……困了就说，我可以换你开",
 fah:"前座是珐的！谁有意见！……你要好好开哦，珐才不怕，只是说说而已"};

const ROAD_STOP=["半路停在加油站，大家下车伸伸腿，丹师傅买了罐装咖啡请整车的人","停在路边吃海南鸡饭，经理坐在桌边睡着了五分钟","停在观景台休息，大家拍了大合照，丹师傅死都不笑","停在加油站上厕所，队伍长到选手们轮流计时"];
function roadLines(S){const P=S.plan,D=P.D,r=D.r,rng=mulberry32(S.seed),pick=a=>a[Math.floor(rng()*a.length)],L=[];
  L.push({n:"nar",t:`${roadCarName(P.car)}，诗里猜拳馆的车，出发时间：${S.time==="night"?"下午":"天亮前"}，目的地：${D.name}，距离 ${D.km}公里`});
  if(P.car!=="none"&&P.band!=="mid")L.push({n:"nar",t:`${P.ft==="ev"?`停车充电，每度 ${fmt(P.price)}`:`停车加油：${(ROAD_FUELS[P.ft]||ROAD_FUELS.diesel).n}，每升 ${fmt(P.price)}`} ${P.band==="high"?" 本周贵到经理长长叹了一口气":P.band==="cheap"?" 比上周便宜，大家欢呼":" 正常价格，没有人抱怨"}`});
  L.push({n:"nar",t:ROAD_CAR_GAG[P.car]||ROAD_CAR_GAG.minibus});
  L.push({n:"nar",t:pick(ROAD_SCENERY[r])});
  const ids=S.riders.filter(id=>ROAD_TALK[id]);
  if(S.front&&ROAD_SHOTGUN[S.front])L.push({n:S.front,t:ROAD_SHOTGUN[S.front]});
  const others=ids.filter(id=>id!==S.front);for(let i=others.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[others[i],others[j]]=[others[j],others[i]];}
  /* v1.91.82 (Man): the talk in the car runs as long as the road — a short hop gets one chat, the far south up to four, with a rest stop on the long hauls */
  const nTalk=D.km<250?1:D.km<700?2:D.km<1200?3:4,hrs=Math.max(1,Math.round(D.km/75));
  L.push({n:"nar",t:`距离 ${D.km}公里 · 车程约 ${hrs}小时`});
  others.slice(0,nTalk).forEach((id,i)=>{const T=ROAD_TALK[id],own=T[r],used=L.map(x=>x.t);let t=(own&&i===0&&rng()<.6?own:pick(T.any));if(used.includes(t.replace("{km}",D.km)))t=pick(T.any);L.push({n:id,t:t.replace("{km}",D.km)});
    if(i===1&&D.km>=700)L.push({n:"nar",t:pick(ROAD_STOP)});if(i===2&&D.km>=1200)L.push({n:"nar",t:pick(ROAD_SCENERY[r])});});
  if(S.wet)L.push({n:"nar",t:"雨大到雨刷都来不及刷，车里所有人都安静了下来"});
  L.push({n:"nar",t:S.time==="night"?`城市的灯火：${D.name} 就在前方亮着，离住处只剩几公里了`:`“欢迎来到 ${D.name}”的牌子从右边掠过，离会场只剩几公里了`,sign:1});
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
    F.text("欢迎来到",sx+50,82.5,6,dk("#ffffff"));F.text(S.plan.D.name,sx+50,93,S.plan.D.name.length>9?6:7.5,dk("#ffe9a0"));}}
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
    F.text("巴士",x+30,y+19.5,3.4,dk("#2c5fb3"));for(const wx of [x+9,x+54]){F.disc(wx,y+22,4,ol);F.disc(wx,y+22,2.2,"#9aa0aa");}if(S.time==="night")F.glow(x+74,y+16,18,"rgba(255,240,180,.35)");return;}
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
    this.st={phase:"sheet",dest:destKey,car:roadCarKey(G),front:riders.find(id=>CANON_IDS.includes(id))||null,riders,opts,demo:false};this.el();
    /* v1.91.566 (Man 28 Dec: "…choose who comes, then go"): the bill was settled on the party page, so a paid trip rolls at once — no second sheet. The seat by the driver goes round: whoever has sat there least */
    if(opts.paid&&!opts.sponsor){const N=G.region?(G.region.frontN=G.region.frontN||{}):{},L=riders.filter(id=>ROAD_SHOTGUN[id]).sort((a,b)=>(N[a]||0)-(N[b]||0)||(G.F[b].bond||0)-(G.F[a].bond||0));if(L.length&&this.st.car!=="none"){this.st.front=L[0];N[L[0]]=(N[L[0]]||0)+1;}this.act("go");return;}this.draw();},
  /* free preview of any region, time, weather and car */
  demo(){const riders=G?roadRiders(G).map(f=>f.id).filter(id=>ROAD_TALK[id]):CANON_IDS.slice();
    this.st={phase:"demo",region:"north",time:"day",wet:false,car:G?roadCarKey(G):"minibus",front:riders[0]||null,riders,demo:true,opts:{}};this.el();this.draw();},
  act(a,v){const S=this.st;if(!S)return;
    if(a==="close")return this.close();if(a==="skip")return this.finish();if(a==="next")return this.next();
    if(a==="front"){S.front=S.front===v?null:v;return this.draw();}
    if(a==="region"){S.region=v;return this.draw();}if(a==="time"){S.time=v;return this.draw();}if(a==="wet"){S.wet=!S.wet;return this.draw();}if(a==="car"){S.car=v;return this.draw();}
    if(a==="go"){if(S.demo){const dk=Object.keys(ROAD_DEST).find(k=>ROAD_DEST[k].r===S.region&&ROAD_DEST[k].final);return this.drive(roadPlan(G,dk,S.car),S.time,S.wet);}
      const P=S.opts.plan||roadPlan(G,S.dest,S.car);if(S.opts.charge!==false&&!S.opts.paid){if(G.cash<P.total){toast("旅费不够");return;}G.cash-=P.total;}
      const w=G?gameWeek(G):1,rr=mulberry32((G.seed||1)+w*13)(),D=P.D,wetW=((w-1)%52)+1>=20&&((w-1)%52)+1<=40;
      return this.drive(P,D.km>=1100?"night":D.km>=600?"dusk":"day",wetW&&rr<(D.r==="south"?.5:.3));}},
  sheetHTML(P,S){const band={cheap:["便宜","cheap"],mid:["普通","mid"],high:["贵","high"]}[P.band],pos=Math.max(4,Math.min(96,50+(P.price/(ROAD_FUELS[P.ft]||ROAD_FUELS.diesel).base-1)*250)),U=P.unit||"升";
    const row=(a,b)=>`<div class="kv-row"><span>${a}</span><span>${b}</span></div>`;
    return `<div class="rd-car"><b>${esc(roadCarName(P.car))}</b><small>${P.car==="none"?"拳馆还没有车 · 大家买巴士票":`${esc((ROAD_FUELS[P.ft]||ROAD_FUELS.diesel).n)} · ${P.C.kmL} 公里/${U} · 可坐 ${P.C.seats} 人${P.C.fast?" · 马力大，到得快":""}`}</small></div>
     <div class="rd-fuel ${band[1]}"><span class="rd-pump">⛽</span><div class="rd-gauge"><i style="left:${pos}%"></i></div><b>${fmt(P.price)}/${U} · ${band[0]}</b></div>
     ${G?`<p class="meta center">${roadFuelHint(G)}</p>`:""}
     <div class="px rd-bill">${P.fuel?row(`${P.ft==="ev"?"电费":"油费"}（来回 ${P.rt.toLocaleString("en-US")}公里 · ${Math.round(P.litres)} ${U})`,fmt(P.fuel)):""}${P.toll?row("过路费",fmt(P.toll)):""}
      ${P.bus?row(`巴士票 ${P.onBus} 人${P.car!=="none"?"（车坐不下）":""}`,fmt(P.bus)):""}${P.lodge?row(`住宿 ${P.nights}晚`,fmt(P.lodge)):""}${row(`餐费 ${P.people} 人`,fmt(P.food))}${P.help?row("主办方旅费补助",`<b class="goldt">−${fmt(P.help)}</b>`):""}
      <div class="kv-row rd-total"><span>合计</span><b class="goldt">${fmt(P.total)}</b></div></div>
     <p class="meta center">路途疲劳 +${P.fat}/人${P.nights?` · 过夜 ${P.nights}晚`:" · 当天来回"}</p>`;},
  frontHTML(S){const ids=S.riders.filter(id=>ROAD_SHOTGUN[id]);if(!ids.length||(S.car==="none"))return "";
    return `<p class="meta center">谁坐副驾驶座？</p><div class="mbpick">${ids.map(id=>`<button class="mbf ${S.front===id?"on":""}" data-rd="front" data-v="${id}"><img src="${faceSrc(id,"happy","casual")}" alt=""><small>${esc(G&&G.F[id]?G.F[id].name:id)}</small></button>`).join("")}</div>`;},
  draw(){const S=this.st,el=this.el();if(!S)return;
    if(S.phase==="sheet"){const P=S.opts.plan||roadPlan(G,S.dest,S.car),D=P.D,poor=!S.opts.paid&&S.opts.charge!==false&&G.cash<P.total;
      el.innerHTML=`<div class="mbox px"><h2>🚐 前往 ${esc(D.name)}</h2><p class="meta center">${ROAD_REGION[D.r].name} · ${D.km} 公里${D.final?" · 地区冠军赛会场":""}</p>
       ${this.sheetHTML(P,S)}${this.frontHTML(S)}
       ${S.opts.paid?`<p class="meta center">${S.opts.sponsor?"挑战地区冠军的拳馆，旅费由那伽能量饮料负担":"旅费在计划时已付清"}</p><div class="mfoot roadbtns"><button class="btn primary" data-rd="go">出发 ▸</button></div></div>`
        :`<div class="mfoot roadbtns"><button class="btn" data-rd="close">先不要</button><button class="btn primary" data-rd="go" ${poor?"disabled":""}>${poor?"钱不够":`出发 · ${fmt(P.total)}`}</button></div></div>`}`;return;}
    if(S.phase==="demo"){const cars=["none",...Object.keys(CAMP_DECOR.vehicle.items).filter(k=>k!=="none"&&ROAD_CAR[k])];
      const dk=Object.keys(ROAD_DEST).find(k=>ROAD_DEST[k].r===S.region&&ROAD_DEST[k].final),P=roadPlan(G,dk,S.car);
      const seg=(a,list,cur)=>`<div class="rd-seg">${list.map(([k,n])=>`<button class="btn sm ${k===cur?"primary":""}" data-rd="${a}" data-v="${k}">${n}</button>`).join("")}</div>`;
      el.innerHTML=`<div class="mbox px"><h2>🚐 试看开车场景</h2><p class="meta center">不花钱 · 用来看场景，比较每辆车的旅费</p>
       ${seg("region",Object.entries(ROAD_REGION).map(([k,R])=>[k,R.tag]),S.region)}
       ${seg("time",[["day","白天"],["dusk","傍晚"],["night","夜晚"]],S.time)}
       <div class="rd-seg"><button class="btn sm ${S.wet?"primary":""}" data-rd="wet">🌧 下雨</button></div>
       ${seg("car",cars.map(k=>[k,roadCarName(k)]),S.car)}
       <p class="meta center">旅费示例 ▸ ${esc(ROAD_DEST[dk].name)} (${ROAD_DEST[dk].km}公里）</p>${this.sheetHTML(P,S)}${this.frontHTML(S)}
       <div class="mfoot roadbtns"><button class="btn" data-rd="close">关闭</button><button class="btn primary" data-rd="go">出发 ▸</button></div></div>`;return;}
    if(S.phase==="drive"){const L=S.lines[S.i],who=L.n!=="nar"&&(G&&G.F[L.n]?G.F[L.n].name:({kati:"卡蒂",mali:"茉莉",rin:"琳",ploy:"珀洛伊",fah:"珐"})[L.n]||L.n);
      el.innerHTML=`<div class="mplay rd-play"><div class="mhud"><b>🚐 ${esc(S.plan.D.name)}</b><span>${ROAD_REGION[S.plan.D.r].name}</span><button class="btn sm" data-rd="skip">跳过 ▸▸</button></div>
       <canvas id="rdcv" width="${RW*RS}" height="${RH*RS}"></canvas>
       <div class="rd-say px ${L.n==="nar"?"nar":""}">${who?`<img src="${faceSrc(L.n,"happy","casual")}" alt=""><div><b>${esc(who)}</b><p>${esc(L.t)}</p></div>`:`<p>${esc(L.t)}</p>`}<small>${S.i+1}/${S.lines.length} · 点击继续</small></div></div>`;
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
const RG_TO_RING=["拳场的爪哇笛声传到饭店门口，大家抓起包包，出发前往拳场",
  "两辆三轮车停在饭店前等着，司机大喊：“是拳馆的吧？去拳场的上车”",
  "丹师傅一间一间敲门：“时间到了”，全馆排成一列走下饭店楼梯上车",
  "拳场喇叭的播报声随风传来，大家安静下来，然后一起出发"];
const RG={
 north:{name:"北部",champ:"拜布",nick:"兰纳的藏刺莲花",col:"#e86fa0",prov:["chiangrai","nan","uttaradit","lampang"],fin:"chiangmai",tilt:{elbow:2.5,counter:2}},
 isan:{name:"东北部（伊森）",champ:"塔婷",nick:"伊善第一红宝石",col:"#d23246",prov:["udon","khonkaen","buriram","ubon"],fin:"korat",tilt:{kick:2.5,foot:1.5}},
 central:{name:"中部",champ:"艾丽西亚",nick:"泰拳公主",col:"#2f62c8",prov:["lopburi","suphan","phetchaburi","chanthaburi"],fin:"ayutthaya",tilt:{punch:2.5,clinch:1.5}},
 south:{name:"南部",champ:"查芭",nick:"南方扬尘拳",col:"#1f9a7a",prov:["chumphon","surat","nakhonsi","songkhla"],fin:"phuket",tilt:{speed:2,foot:1.5,punch:1}}};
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
const RG_PSP={chiangrai:["白庙之肘","elbow",{dmg:{elbow:.10}}],nan:["难府龙舟膝","knee",{dmg:{knee:.10}}],uttaradit:["披猜断刀肘","elbow",{dmg:{elbow:.08},ctr:.02}],lampang:["南邦铁马蹬","kick",{dmg:{kick:.08},hit:{kick:.02}}],
 udon:["红莲盛开踢","kick",{dmg:{kick:.10}}],khonkaen:["孔敬织绸膝","knee",{dmg:{knee:.08},regen:.06}],buriram:["帕侬蓝闪电拳","punch",{dmg:{punch:.10}}],ubon:["守夏节蜡烛肘","elbow",{dmg:{elbow:.08},hit:{elbow:.02}}],
 lopburi:["猴子骗人拳","punch",{dmg:{punch:.08},evade:.01}],suphan:["素攀古法踢","kick",{dmg:{kick:.10}}],phetchaburi:["佛丕皇宫山膝","knee",{dmg:{knee:.10}}],chanthaburi:["山竹壳拳","punch",{dmg:{punch:.08},clDef:1}],
 chumphon:["海鸥俯冲踢","kick",{dmg:{kick:.08},evade:.01}],surat:["敦萨牡蛎壳肘","elbow",{dmg:{elbow:.10}}],nakhonsi:["皮影戏拳","punch",{dmg:{punch:.10}}],songkhla:["萨米拉美人鱼踢","kick",{dmg:{kick:.08},regen:.06}]};
const RG_JOIN_LVDROP=5,RG_JOIN_STAT=.9;
const RG_SK_ADJ={north:.62,isan:.55,central:.03,south:.38}/* v1.91.291: was 1.75/.75/.72/.85 */,RG_SK_CUP={north:.015,isan:.03,central:.08,south:.065},RG_CH_SKLV=35; /* her tree grows with each cup (Lv.35→37), so the raw strength gives a little back per cup */ /* v1.91.45: champions now fight with a learned tree — their raw strength comes down by this much so the win rates stay where Man set them */
const RG_TRAIT2={baibua:{name:"心静如莲池",desc:"回合间体力恢复加快 10% · 血量低于 45% 时命中 +4%",fx:{regen:.1,clutch:.04}},
  tabtim:{name:"笑着打",desc:"出招消耗体力减少 6% · 士气对比赛的影响 +2%",fx:{staSave:.06,mor:.02}},
  alicia:{name:"镜头前",desc:"基础命中 +1.5% · 拳的得分 +10%",fx:{prep:.015,pts:{punch:.1}}},
  chaba:{name:"水下暗流",desc:"反击率 +4% · 反击威力 +12%",fx:{ctr:.04,ctrDmg:.12}}};
/* v1.91.247 (Man): a province champion is a cut above the ordinary rival camps — hotter special effects (faster, hit-stop, heat glow)
   and two light skills of her own: a home-ground combo with her signature weapon and a champion's guard (skill rank 1, so the v1.90 difficulty barely moves) */
const RG_PSK={punch:"地头蛇连环拳",kick:"地头蛇连环踢",knee:"地头蛇连环膝",elbow:"地头蛇连环肘"};
function rgDress(f){const P=f&&f.rg&&RG_PSP[f.rg];if(!P)return f;f.spl=[{w:P[1],def:P[0],npc:1,p:.45}];f.pfx=P[2];f.rgHot=1;
  f.nlsk=[{id:"pv_combo",name:RG_PSK[P[1]]||"地头蛇连招",k:"atk",w:P[1],r:1},{id:"pv_guard",name:"府冠军防守",k:"def",r:1}];return f;}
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
const RG_TIER={easy:{n:"普通",ic:"🌱",t:-.5,pay:1,dust:0,d:"对手变弱，适合想推进剧情的人"},mid:{n:"挑战",ic:"🔥",t:0,pay:1.25,dust:5,d:"四地区冠军赛的标准难度"},hard:{n:"大师",ic:"👑",t:.5,pay:1.5,dust:12,d:"对手变强，赢得的腰带会带有大师之星"}};
const rgTierOn=()=>typeof upgOn==="function"&&upgOn();
const rgTierK=G=>{if(!rgTierOn()||!G)return "mid";const t=G.wdiff||(G.region&&G.region.tier)||(typeof saWorldD==="function"?saWorldD(G):"mid");return RG_TIER[t]?t:"mid";};
const rgTierT=G=>rgTierOn()?RG_TIER[rgTierK(G)].t:0;
const rgTierPay=G=>rgTierOn()?RG_TIER[rgTierK(G)].pay:1;
const rgTierLock=G=>!!(G.region&&((G.region.champ&&Object.values(G.region.champ).some(c=>c&&c.state==="series"))||G.region.trip));
function rgTierHTML(G){if(!rgTierOn()||!G.region)return "";const k=rgTierK(G),lock=rgTierLock(G),nh=Object.keys(G.region.hardB||{}).length+Object.keys(G.region.hardC||{}).length;
  return `<section class="px card rg-tier"><div class="rg-tierh"><b>难度</b><small>${lock?"🔒 进行中的远征或冠军战结束后才能更改":"全游戏适用（也可在设置中更改） · 从下一个对手起生效"}</small></div>
   <div class="rg-tiers">${Object.entries(RG_TIER).map(([t,T])=>`<button class="rg-tb${t===k?" on":""}" data-act="rgtier" data-v="${t}" ${lock&&t!==k?"disabled":""} aria-pressed="${t===k}"><span>${T.ic}</span><b>${T.n}</b><small>${T.d}</small><em>金钱 ×${T.pay}${T.dust?` · ✦ +${T.dust}`:""}</em></button>`).join("")}</div>
   ${nh?`<p class="meta">👑 已在大师难度获胜 ${nh} 场赛事</p>`:""}</section>`;}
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
/* v1.91.558 (Man 26 Dec: "let's bring the level of the first ones down"): a camp fresh out of Arc 3 (best girls about Lv.15–20, strength 15.6–17.5) won 6–10% against the first
   province champions. The first seven belts now climb from there and meet the old line at the eighth; regional champions and the Naka League are as they were.
   First edition only — later editions and the try-it camp (its team is tuned to win) keep the old line. [strength, level shown] */
const RG_EARLY=[[20,18],[20.4,20],[20.9,22],[21.4,25],[22,28],[22.6,30],[23,31]];
const rgEarly=(G,n)=>rgEd(G)===1&&!G.trial?RG_EARLY[n]||null:null;
const rgBeltT=(G,n)=>(rgEarly(G,n)||[RG_FIX.belt(n)])[0],rgBeltLv=(G,n)=>(rgEarly(G,n)||[0,RG_LV.belt(n)])[1];
/* v1.91.559 (Man 26 Dec): the first regional champion, whichever region comes first, stands at Lv.30 (was 39): a Lv.23 team wins her series about half the time (13% before),
   a Lv.28 team 73% (25%), a camp that has just arrived 9%. Champions two to four, later editions and the try-it camp are unchanged. */
const RG_CH1={lv:30,t:-1.4},rgCh1=(G,r)=>rgEd(G)===1&&!G.trial&&!((G.region.cups||[]).length)&&!(G.region.nc&&G.region.nc[r]);
const RG_LADDER={belt:n=>RG_LADDER.b0+n*RG_LADDER.bs,champ:(cups,tries)=>RG_LADDER.c0+cups*RG_LADDER.cs-Math.min(RG_RETRY.sMax,tries||0)*.15,b0:24.9,bs:.027,c0:24.8,cs:.15};
const RG_OPP={chiangrai:"高甘·梅赛馆",nan:"南蓬·难城之子",uttaradit:"通迪·断刀门",lampang:"铁马·马车之子",
 udon:"红莲·农汉",khonkaen:"迈考·春那博之子",buriram:"赛法·帕侬蓝",ubon:"天通·湄公河畔",
 lopburi:"卓通·佛塔馆",suphan:"美迈·邦巴马",phetchaburi:"莫耿·佛丕城",chanthaburi:"曼库·尖竹之子",
 chumphon:"南鸥·河口",surat:"南隆·敦萨",nakhonsi:"塔隆·洛坤馆",songkhla:"萨米拉·宋卡之子"};
/* v1.91.9: province champions lean to their region's style (Tha Sao elbows and speed · Korat heavy hands · Lopburi craft · Chaiya stance) — a lean, not a rule */
const RG_BSTY={north:{inside:3,footwork:3,counter:1,power:1,pressure:1},isan:{power:4,footwork:2,inside:1,pressure:1,counter:1},
 central:{counter:3,footwork:2,inside:2,power:1,pressure:1},south:{pressure:3,footwork:3,counter:1,power:1,inside:1}};
function rgBeltSty(r,id){const W=RG_BSTY[r],K=Object.keys(W),tot=K.reduce((a,k)=>a+W[k],0);let x=((stableHash(id+"|sty")>>>0)%1000)/1000*tot;for(const k of K){x-=W[k];if(x<0)return k;}return K[0];}
const RG_TRIP_GAP=2; /* v1.91.38 (Man): one trip every 2 weeks (was every week since v1.90.17) */
const RG_LAST_WK=50; /* trips run until week 50; the last two weeks of the year are the holidays */
const RG_CUP_PRIZE=50000;
const RG_TITLE={north:"北部冠军争夺战",isan:"伊善冠军争夺战",central:"中部冠军争夺战",south:"南部冠军争夺战"};
/* v1.90 round 3: each champion's series — perk, letters, lines before/after each bout, the cup ceremony and the private cup night.
   Draft dialogue (dialects to be checked: คำเมือง by Man, อีสาน/ใต้ by native speakers) — the full regional scripts come in rounds 6–9. */
const RG_CH={
 north:{ring:"north",venue:"兰纳寺拳场 清迈",pair:"kati",nightBg:"doisuthep",
  perk:{name:"藏刺莲花",desc:"反击率 +5% · 肘威力 +12%",fx:{ctr:.05,dmg:{elbow:.12}}},
  letter:"诗里猜拳馆经理 您好\n\n我是拜布，听说经理的拳馆已经集齐北部四个府的腰带了，恭喜您。\n\n清迈的兰纳寺拳场在等着您，冠军争夺战打三场，先赢两场的人拿奖杯，请经理只选一位拳手，跟我打完三场哦。\n\n可在“比赛前 › 四地区冠军赛”选择\n\n拜布 · 莲花他绍拳馆",
  again:"经理 您好\n\n我还在清迈等着哦，诗里猜拳馆准备好了，随时可以再派拳手来，这次选原来的人或新的人都可以。\n\n我也会一边练习一边等的。\n\n拜布",
  wait:"没关系，我可以等，先好好照顾拳手哦 — 拜布",
 pre:[n=>`${n}……很高兴能跟你打，我不会手下留情哦，他绍的手肘从来不对谁留情`,n=>`这一场我会反击得更重，小心背后的手肘哦`,n=>`最后一场了……“比他绍的风还快”，我会打得对得起这句话，我背着莲花他绍拳馆的名字，不能输`],
  sty:["inside","counter","footwork"], /* v1.91.9 (Man): each bout has its own style, hinted in the line before it */
  reply:"来吧，我准备好了",pairLine:"都是他绍派呢……不过今天请让我赢吧",
 win:["谢谢你跟我打，下一场我等你哦","还没结束，我已经知道该改哪里了","…"],
 lose:["你真的很厉害，我有点大意了，下一场见","我的手肘完全被看穿了……最后一场我不会轻易让步","…"],
  lost:(G,J)=>[{n:"baibua",f:"happy",l:"fight",t:"奖杯还是留在我们拳馆呢……不过能跟诗里猜拳馆打，我好开心"},{n:"baibua",f:"flustered",l:"fight",t:"经理准备好了就写信告诉我，我会等的"},{n:"nar",t:"拜布下台前向大家合掌行礼，然后又回头看了经理一眼"}],
  cup:(G,J)=>{const me=G.F[G.region.champ.north.fid],top=rgTopGirl(G);return [
   {n:"nar",t:`最后一回合铃声响起，裁判举起手来，${me.name} 北部冠军争夺战以 ${J.w}-${J.l}`},
   {n:"npc",who:"当地主持人",img:"mc_north_hype",t:`来来来，乡亲们！今年的北部冠军杯，要搬新家咯！${me.name}，诗里猜拳馆！`},
   {n:"nar",t:"格立先生走上擂台中央颁发金奖杯，几百盏天灯同时升上天空"},
   {n:"baibua",f:"happy",l:"fight",t:"恭喜你……经理，今晚我有个地方想带你去……如果你不介意的话"},
   {n:"baibua",f:"flustered",l:"fight",t:"我有件事想说……呃，没什么，以后再说也行"},
   ...(top?[{n:top.id,f:"pout",l:"fight",t:rgJeal(top.id,"拜布")}]:[]),
   {n:"coach",t:(G.region.cups||[]).length<=1&&rgEd(G)<2?"拳馆第一座地区级的奖杯……爷爷一定在笑着":"又一座地区奖杯……猜师傅的柜子开始挤不下了，他在上面大概正笑着抱怨呢"}];},
  night:(G,T)=>[
   {n:"nar",t:"早上五点，拜布骑着旧机车在饭店门口等着，趁天还没亮骑上素贴山"},
   {n:"baibua",f:"happy",l:"casual",t:"这里是我的老地方，爸爸还能教拳的时候，每年新年都带我来看雾"},
   {n:"nar",t:"寒风从山谷吹上来，拜布摊开一小条提花筒裙，分一半给经理披在肩上"},
   {n:"baibua",f:"sad",l:"casual",t:"爸爸膝盖受伤，不教拳已经两年了，最近隔壁的金龙度假村派人来，要买下整块地，拳馆和妈妈的水疗馆全都要"},
   {n:"baibua",f:"sad",l:"casual",t:"我们不卖，他们就每个星期雇流氓来按摩店门口闹……我不敢跟爸爸说，怕他膝盖还没好就跑去跟人打"},
   {n:"nar",t:"拜布沉默下来，山谷下，清迈市区的灯一盏一盏慢慢熄灭",choice:[
     {t:"“拳馆可以站在一起，我们拳馆当然会帮忙”",fx:G2=>{rgMeet(G2,"baibua",3);},then:[{n:"baibua",f:"happy",l:"casual",t:"……诗里猜拳馆真的是大家互相帮忙，我好羡慕"}]},
     {t:"“不用一个人扛着也没关系哦”",fx:G2=>{rgMeet(G2,"baibua",4);},then:[{n:"baibua",f:"flustered",l:"casual",t:"……经理这样说，我都不知道脸要往哪里摆了"}]}]},
   {n:"nar",t:"太阳从云海上探出头，拜布非常小声地喃喃说了什么"},
   {n:"baibua",f:"flustered",l:"casual",t:G.player.gender==="f"?"……姐":"……哥"},
   {n:"baibua",f:"flustered",l:"casual",t:"啊！不是，我什么都没说！我们下山吧，等一下大家醒来会找人"},
   {n:"nar",t:"下山的路上，拜布骑得比上山时慢了将近一倍"}]},
 isan:{ring:"northeast",venue:"披迈石宫拳场 呵叻",pair:"ploy",nightBg:"mekong",
  perk:{name:"控制距离的踢法",desc:"踢命中 +4% · 闪避 +1%",fx:{hit:{kick:.04},evade:.01}},
  letter:"给诗里猜拳馆经理\n\n太强了！伊善四个府的腰带都集齐了耶，塔婷从第一个府就一直在等着看了\n\n来呵叻的披迈石宫拳场抢奖杯吧，打三场，先赢两场的拿走奖杯，只派一个拳手来打到底哦，不要换来换去\n\n可在“比赛前 › 四地区冠军赛”选择\n\n塔婷 · 披迈重拳拳馆（可是我用踢的，哈哈）",
  again:"经理！\n\n奖杯还在呵叻哦，塔婷哪里都没去，准备好了就再派拳手来，老面孔新面孔都行\n\n不要客气，来吧！\n\n塔婷",
  wait:"没关系，塔婷可以等，谁受伤了就先休息 — 塔婷",
 pre:[n=>`${n}！来吧，塔婷等很久了，呵叻式的踢腿，没有人见识过呢，哈哈`,n=>`这一场塔婷要认真了，小心飞踢哦`,n=>`最后一场了……爸爸从来没来看过塔婷比赛，今天塔婷要用古式的呵叻甩踢，转胯跟爸爸那记水牛摆拳一模一样，让爸爸看到，塔婷的踢腿也是从我们家的重拳来的`],
  sty:["footwork","footwork","power"],
  reply:"我也不会让步",pairLine:"离家很久的呵叻人，拳头还是不是正宗的，你自己看看吧",
 win:["哈哈，超强！不过第一场是塔婷的！","再一场，塔婷要把奖杯留在呵叻","…"],
 lose:["哎哟，好痛！真的很强耶，下一场塔婷要讨回来","哈哈……笑不出来了，最后一场见","…"],
  lost:(G,J)=>[{n:"tabtim",f:"happy",l:"fight",t:"哈哈，奖杯还在呵叻呢！可是诗里猜拳馆真的很猛，塔婷全身都在痛"},{n:"tabtim",f:"flustered",l:"fight",t:"再来哦！塔婷会等，肯定会想你们的，先跟你说，哈哈"},{n:"nar",t:"塔婷挥手道别的声音大到主持人得把麦克风移开"}],
  cup:(G,J)=>{const me=G.F[G.region.champ.isan.fid],top=rgTopGirl(G);return [
   {n:"nar",t:`最后一回合铃声响起，裁判举起手来，${me.name} 伊善冠军争夺战以 ${J.w}-${J.l}`},
   {n:"npc",who:"当地主持人",img:"mc_isan_hype",t:`东北的乡亲们！东北冠军杯有新主人啦！${me.name}，诗里猜拳馆！太厉害啦！`},
   {n:"nar",t:"塔婷跑过来，在全场面前抱住经理，抱得紧到格立先生只好捧着奖杯等着"},
   {n:"tabtim",f:"happy",l:"fight",t:"输了就输了！不过让我抱一下讨回来，哈哈……再一下下"},
   {n:"nar",t:"后方观众席后面，一个肤色黝黑的中年男人静静站着，对塔婷点了一次头，然后走了出去"},
   {n:"tabtim",f:"flustered",l:"fight",t:"……爸爸？爸爸来看了吗……"},
   ...(top?[{n:top.id,f:"pout",l:"fight",t:rgJeal(top.id,"塔婷")}]:[])]},
  night:(G,T)=>[
   {n:"nar",t:"那晚，蒙河畔的火箭节还没散，塔婷带经理避开人群走到码头"},
   {n:"tabtim",f:"happy",l:"casual",t:"塔婷从小就坐在这里，看火箭升空，想着有一天要踢得那么高"},
   {n:"nar",t:"最后一支火箭冲上天空，塔婷安静下来，是认识以来第一次"},
   {n:"tabtim",f:"sad",l:"casual",t:"塔婷寄钱供三个弟弟妹妹念书……可是爸爸从来不承认，踢腿也可以是呵叻拳"},
   {n:"tabtim",f:"sad",l:"casual",t:"今天爸爸来看了……塔婷在爸爸面前输了，可是爸爸第一次点了头",choice:[
     {t:"“爸爸看到了，你的踢腿是真正的呵叻拳”",fx:G2=>{rgMeet(G2,"tabtim",4);},then:[{n:"tabtim",f:"flustered",l:"casual",t:"……不要讲这么好听的话啦，塔婷要哭了"}]},
     {t:"“你踢得已经比火箭还高了”",fx:G2=>{rgMeet(G2,"tabtim",3);},then:[{n:"tabtim",f:"happy",l:"casual",t:"哈哈，胡说！……不过谢啦"}]}]},
   {n:"nar",t:"塔婷静静把头靠在经理肩上，直到火箭的烟从天空散去"},
   {n:"tabtim",f:"flustered",l:"casual",t:"……不准跟别人说塔婷会安静，形象都毁了"}]},
 central:{ring:"central",venue:"河畔拳场 大城",pair:"rin",nightBg:"boat",
  perk:{name:"公主之拳",desc:"拳威力 +12% · 近身防守提升",fx:{dmg:{punch:.12},clDef:1}},
  letter:"Dear 诗里猜拳馆经理\n\n中部四条腰带都集齐了呢，恭喜，每场直播我都看了……不是特地看的，是它自己出现在动态上\n\n冠军争夺战在大城的河畔拳场，三场赢两场，整个系列请只派一位拳手来，我不喜欢故事中途换对手\n\n可在“比赛前 › 四地区冠军赛”选择\n\n艾丽西亚 · 华富里哈努曼拳馆",
  again:"经理\n\n奖杯还在我这里哦，不过我们那场的影片点阅还在涨，观众想看 rematch\n\n准备好了随时派拳手来，我可以等……不是因为你才等的哦\n\n艾丽西亚",
  wait:"没关系，拳手的健康比内容重要 — 艾丽西亚",
 pre:[n=>`${n}是吧，幸会，镜头在拍哦，请打得对得起所有正在看的人`,n=>`这一场不是表演了，我会等你先进来，再用专门为你练的拳反击`,n=>`决胜局……我会主动打到你面前，先说清楚，我不是靠脸红的`],
  sty:["footwork","counter","inside"],
  reply:"我是来打拳的，不是来上镜的",pairLine:"你的出拳数据我全读过了，每一个百分点",
 win:["谢谢，这支影片点阅应该会暴涨……不过下一场先别放弃哦","再一场，奖杯就继续留在华富里","…"],
 lose:["……好，我承认，你真的很强，不过别误会，我还没结束","这支影片我不会删，留着看自己哪里失误，最后一场见","…"],
  lost:(G,J)=>[{n:"alicia",f:"happy",l:"fight",t:"奖杯还是我的，谢谢你们让今晚的内容成为今年最棒的"},{n:"alicia",f:"flustered",l:"fight",t:"……不对，不是内容的事，我是真的还想跟你们拳馆打"},{n:"nar",t:"艾丽西亚下台前关掉了镜头，这是那晚第一次"}],
  cup:(G,J)=>{const me=G.F[G.region.champ.central.fid],top=rgTopGirl(G);return [
   {n:"nar",t:`最后一回合铃声响起，裁判举起手来，${me.name} 中部冠军争夺战以 ${J.w}-${J.l}`},
   {n:"npc",who:"当地主持人",img:"mc_central_hype",t:`各位观众！中部冠军奖杯属于…… ${me.name}，来自诗里猜拳馆！`},
   {n:"nar",t:"闪光灯蜂拥而来，格立先生对着镜头微笑，递出奖杯，艾丽西亚穿过摄影师，停在经理面前"},
   {n:"alicia",f:"happy",l:"fight",t:"恭喜你……还有，我还没跟任何人签约哦"},
   {n:"alicia",f:"flustered",l:"fight",t:"……懂了吗，不用现在回答"},
   ...(top?[{n:top.id,f:"pout",l:"fight",t:rgJeal(top.id,"艾丽西亚")}]:[])]},
  night:(G,T)=>[
   {n:"nar",t:"那天傍晚，艾丽西亚租了一艘小船，没有工作人员，没有摄影师"},
   {n:"alicia",f:"happy",l:"casual",t:"绕着古城岛一圈，没有人拍，没有人直播……我从第一场就订好了，万一输了，才有地方哭"},
   {n:"nar",t:"船经过打着金色灯光的柴瓦塔那兰寺，艾丽西亚拿出手机，在经理面前把直播App删掉"},
   {n:"alicia",f:"sad",l:"casual",t:"今晚不是内容……大家都以为我是靠脸红的，赞助商也这样想，那伽联赛第一个送合约来的人，就是我"},
   {n:"alicia",f:"sad",l:"casual",t:"我差点就签了，要不是遇到一间不靠任何镜头就能赢我的拳馆",choice:[
     {t:"“你是靠拳头赢来的，不是靠脸”",fx:G2=>{rgMeet(G2,"alicia",3);},then:[{n:"alicia",f:"happy",l:"casual",t:"……可以再说一次吗，我没有录音"}]},
     {t:"“今晚没有镜头，那就只当艾丽西亚吧”",fx:G2=>{rgMeet(G2,"alicia",4);},then:[{n:"alicia",f:"flustered",l:"casual",t:"……那正是我最怕的，不过今晚可以"}]}]},
   {n:"nar",t:"萤火虫绕着船头飞，直到船靠岸，艾丽西亚都没有再说话"},
   {n:"alicia",f:"flustered",l:"casual",t:"别误会哦，明天早上我就把App装回来……可能会晚一点点"}]},
 south:{ring:"south",venue:"老城拳场 普吉",pair:"mali",nightBg:"andaman",
  perk:{name:"平浪风暴",desc:"闪避 +2% · 回合间体力恢复加快 12%",fx:{evade:.02,regen:.12}},
  letter:"给诗里猜拳馆经理\n\n南部腰带四条都齐了\n\n来普吉，打三场，赢两场拿奖杯，派一个人来\n\n在“比赛前 › 四地区冠军赛”选\n\n查芭\n\nP.S. 帮我跟茉莉说……没什么",
  again:"经理\n\n奖杯还在普吉\n\n准备好就来\n\n查芭",
  wait:"可以等 — 查芭",
 pre:[n=>`…${n} 先过来`,n=>`这场不闪了`,n=>`最后一场，让你看“迪猜也式”，谁都不退`],
  sty:["counter","pressure","footwork"],
  reply:"……我也不退",pairLine:"查芭姐……这次茉莉不会哭了哦",
 win:["……打得好","再一场","…"],
 lose:["……不错","……最后一场","…"],
  lost:(G,J)=>[{n:"chaba",f:"happy",l:"fight",t:"……奖杯，在这"},{n:"chaba",f:"flustered",l:"fight",t:"可以再来……希望你来"},{n:"nar",t:"查芭只说了这些就走下擂台，全馆的人面面相觑"}],
  cup:(G,J)=>{const me=G.F[G.region.champ.south.fid],top=rgTopGirl(G);return [
   {n:"nar",t:`最后一回合铃声响起，裁判举起手来，${me.name} 南部冠军争夺战以 ${J.w}-${J.l}`},
   {n:"npc",who:"当地主持人",img:"mc_south_hype",t:`我们南部的各位！南部冠军杯有主人了！${me.name}，诗里猜拳馆！太棒了！`},
   {n:"nar",t:"擂台边，一位坐轮椅的青年慢慢鼓掌，查芭先走向他，然后才走回来找经理"},
   {n:"nar",t:"查芭紧紧握住经理的手，什么都没说，就这样走开，手却没放，害得经理跟着走了三步"},
   {n:"chaba",f:"flustered",l:"fight",t:"……哥哥，想认识你"},
   ...(top?[{n:top.id,f:"pout",l:"fight",t:rgJeal(top.id,"查芭")}]:[])]},
  night:(G,T)=>[
   {n:"nar",t:"那晚查芭骑着边车机车，载经理到没有观光客的海滩，刚好是满月"},
   {n:"chaba",f:"happy",l:"casual",t:"……这里，小时候，哥哥带我来沙滩练跑"},
   {n:"chaba",f:"sad",l:"casual",t:"船翻了，哥哥的腿伤了，没办法再打，查芭替他打，然后那伽拿哥哥的事去做广告，一句都没问"},
   {n:"nar",t:"查芭把贝壳往海里丢得好远，海浪又把它冲回两人脚边",choice:[
     {t:"“你哥哥一定很以你为傲”",fx:G2=>{rgMeet(G2,"chaba",3);},then:[{n:"chaba",f:"happy",l:"casual",t:"……哥哥也这样说"}]},
     {t:"默默坐到旁边",fx:G2=>{rgMeet(G2,"chaba",4);},then:[{n:"nar",t:"查芭也跟着坐下，肩膀轻轻碰在一起，谁都没有移开"}]}]},
   {n:"chaba",f:"flustered",l:"casual",t:"……可以再待一天吗……好不好"},
   {n:"nar",t:"话一说完，查芭立刻把脸转向大海，可是月光下看得见她的耳朵红了"}]}};
/* the camp girl closest to you (bond 40+) — she reacts when a champion gets near */
function rgTopGirl(G){const TP=G.region&&G.region.trip&&G.region.trip.party,L=CANON_IDS.map(id=>G.F[id]).filter(f=>f&&f.camp==="player"&&(f.bond||0)>=40&&(!TP||TP.includes(f.id))).sort((a,b)=>(b.bond||0)-(a.bond||0));return L[0]||null;}
function rgJeal(id,champ){const L={kati:`经理…… ${champ}是不是站得太近了，我只是注意到而已`,mali:`茉莉也想要经理站近一点嘛～……开玩笑的（不是开玩笑）`,
  rin:`刚才，经理跟${champ}之间的距离，比整晚的平均还短，只是数据而已`,ploy:`笑成那样是怎样……没有，我什么都没说`,fah:`喂！ ${champ}！经理是诗里猜拳馆的！……我是说，拳馆的经理啦！`};return L[id]||"…";}
function rgMeet(G,cid,v){const R=G.region,m=R.meet;m[cid]=(m[cid]||0)+v;if(v>0&&R.joined&&R.joined[cid]&&G.F[cid])add(G,cid,"bond",v);rgTouch(G,cid);(R.meetPk=R.meetPk||{})[cid]=Math.max(R.meetPk[cid]||0,m[cid]);}
/* v1.90: any real contact with a champion (a trip to her region, a bout, a visit, a duel, a night out) resets her "haven't seen you" clock */
function rgTouch(G,cid){const R=G.region;if(!R)return;(R.meetT=R.meetT||{})[cid]=gameWeek(G);if(R.miss)delete R.miss[cid];}
/* three weeks apart: she writes · four or more: the bond fades a little each week (outside-camp rate), never below the level she reached */
const RG_MISS={
 north:"经理\n\n清迈最近变冷了，每天早上都起雾……我没有什么要说的，只是有点想念诗里猜拳馆\n\n明明住在同一座城市，有空就来我们拳馆走走嘛\n— 拜布",
 isan:"经理！\n\n跑去哪里了啊，塔婷每天都看你们拳馆的直播，可是都没看到你出镜\n\n想你们哦（是想拳馆啦，不是想你，哈哈）\n— 塔婷",
 central:"Hi,\n\n你们拳馆影片的点阅掉了一点，我帮你查过了，不是特地看的，刚好滑到而已\n\n有什么进展的话……也可以跟我说一声\n— 艾丽西亚",
 south:"……最近浪大\n\n没什么\n\n— 查芭"};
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
  closing_ceremony:"bg_closing_ceremony.webp",naka_underground:"bg_naka_underground.webp",naka_lab:"bg_naka_lab.webp",
  /* v1.91.547 (Man): the landmark scenes stand in front of the real landmark */
  lopburi_night:"bg_lopburi_night.webp",whitetemple:"bg_whitetemple.webp",lotuslake:"bg_lotuslake.webp",khmer:"bg_khmer.webp",dinopark:"bg_dinopark.webp",phrathat:"bg_phrathat.webp",samila:"bg_samila.webp",suphantower:"bg_suphantower.webp",lampang_street:"bg_lampang_street.webp"});}
if(typeof SPECIALS!=="undefined")Object.assign(SPECIALS,{
  /* v1.91.43 (Man): a champion's move fires like a heroine's — her weapon landing clean or a big hit when she's hurt — as a rival and in your camp, same art and effects */
  baibua:[{img:"baibua_special",w:"elbow",def:"莲开反肘",when:(e,hp)=>(e.ev==="hit"||e.ev==="counter")&&e.w==="elbow"&&(e.crit||e.ev==="counter"||hp<45),npc:1,p:.7}],
  tabtim:[{img:"tabtim_special",w:"kick",def:"红宝石飞踢",when:(e,hp)=>e.ev==="hit"&&e.w==="kick"&&(e.crit||hp<45),npc:1,p:.7}],
  alicia:[{img:"alicia_special",w:"punch",def:"公主上勾拳",when:(e,hp)=>(e.ev==="hit"||e.ev==="counter")&&e.w==="punch"&&(e.crit||hp<45),npc:1,p:.7}],
  chaba:[{img:"chaba_special",w:"punch",def:"平浪风暴拳",when:(e,hp)=>e.ev==="hit"&&e.w==="punch"&&(e.crit||hp<50),npc:1,p:.6}]});
/* v1.91.43 (Man): every champion has her own hot-form title once she fights for Sirichai */
if(typeof HOT_TITLES!=="undefined")Object.assign(HOT_TITLES,{
  baibua:{name:"风暴中的大莲花",desc:"反击更频繁，闪避略微提升",ctr:.06,ev:.012},
  tabtim:{name:"伊善烈焰红宝石",desc:"出招更重，开场血量增加",dmg:.07,hp:8},
  alicia:{name:"王座上的公主",desc:"命中提升，出招略微变重",prep:.02,dmg:.05},
  chaba:{name:"不停歇的风暴",desc:"闪避提升，反击略微更频繁",ev:.025,ctr:.03}});


/* ---------- round 4: the champion visits the camp between bout 1 and bout 2 — a minigame duel, best of 3 ---------- */
const DUEL_CFG={
 north:{game:"bag",dk:"hard",bars:5,partner:"kati",label:"跟着手鼓踢沙包（困难）",target:[.74,.78,.82],unit:"准确度"},
 isan:{game:"somtam",dk:"normal",bars:5,partner:"ploy",label:"舂凉拌木瓜",target:[.76,.8,.84],unit:"准确度"},
 central:{game:"live",partner:"rin",label:"30 秒带货直播",target:[9.7,11.75,13.8],unit:"销售额"},
 south:{game:"run",partner:"mali",label:"100 米赛跑",pace:[6.5,6.9,7.3],unit:"时间"}};
const DUEL_TALK={
 north:{intro:"请帮我打手鼓哦……每个音符我都能跟着节奏踢",rw:"好厉害哦……经理选的拳手真的很强",rl:"对不起，我不小心认真起来了",
  win:"我输了……不过这是我上场以来最好玩的一次",lose:"我赢了……再来讨回去哦，我会等的"},
 isan:{intro:"跟伊善人比舂木瓜？真有胆！塔婷这件事绝对不认输哦",rw:"喂！怎么可能舂得比塔婷还好吃！",rl:"哈哈，凉拌木瓜是塔婷的地盘",
  win:"哈哈哈，塔婷舂木瓜输给诗里猜拳馆了！不要跟我妈说哦……可以要个安慰奖吗",lose:"塔婷赢了！今晚塔婷亲自舂给全馆吃"},
 central:{intro:"要不要比直播，一人三十秒，卖得多的赢……我不会手下留情哦",rw:"……我怎么会输给小拳馆的销售额啊",rl:"专业的就是要这样",
  win:"好，我承认，你们拳馆真的很懂观众……别误会，我不是在夸",lose:"我赢了，不过你们的直播比我想的还好看"},
 south:{intro:"……跑，一百米",rw:"……快",rl:"…",
  win:"……输了……痛快",lose:"……还不够，茉莉"}};
const RG_VISIT={
 north:G=>[{n:"nar",t:"拜布一大早来到拳馆，提着一篮粽叶糯米糕送给大家"},{n:"baibua",f:"happy",l:"casual",t:"我来看看第一场赢了我的拳馆是什么样子……这间拳馆大家都互相帮忙呢"},
  ...(G.F.kati&&G.F.kati.camp==="player"?[{n:"kati",f:"happy",l:"train",with:"baibua",t:"都是他绍派，要不要一起练习"},{n:"nar",t:"整个早上，卡蒂和拜布一起练肘击，一个反击，一个闪躲，直到丹师傅大喊休息"}]:[]),
  {n:"nar",t:"中午，拜布坐着看全馆一起搬饭锅、洗拳套、晒手带，然后安静了很久"},
  {n:"baibua",f:"sad",l:"casual",t:"……在我的拳馆，这些事都是我一个人做"},{n:"baibua",f:"flustered",l:"casual",t:DUEL_TALK.north.intro}],
 isan:G=>[{n:"nar",t:"从巷口就传来机车声，塔婷还没停车就在挥手"},{n:"tabtim",f:"happy",l:"casual",t:"来拜访啦！就是这间拳馆，第一场把塔婷踢得头昏眼花，哈哈"},
  ...(G.F.ploy&&G.F.ploy.camp==="player"?[{n:"ploy",f:"pout",l:"casual",with:"tabtim",t:"干嘛这么早来……不是要赶你走哦"},
   {n:"nar",t:"塔婷向珀洛伊挑战打沙包，一人一百拳，输了十七拳，笑声传遍全馆"}]:[]),
  {n:"nar",t:"吃饭休息时，塔婷笑话讲个不停，直到有句话没想清楚就溜了出来"},
  {n:"tabtim",f:"sad",l:"casual",t:"……塔婷家里从来没有人来看过塔婷比赛，一次都没有，哈哈……咦，怎么大家都安静了"},{n:"tabtim",f:"happy",l:"casual",t:DUEL_TALK.isan.intro}],
 central:G=>[{n:"nar",t:"白色厢型车停在拳馆门口，艾丽西亚自己下车，戴着墨镜和鸭舌帽"},{n:"alicia",f:"happy",l:"casual",t:"赞助商团队跟拍我一整个星期，让我在这里躲一天……不是特别来找谁的哦"},
  ...(G.F.rin&&G.F.rin.camp==="player"?[{n:"rin",f:"happy",l:"casual",with:"alicia",t:"第一场的影片点阅涨了 340%，我有图表"}]:[]),
  {n:"nar",t:"艾丽西亚说是来拍“小拳馆的一天”，可是一整天都没开过镜头，坐着跟大家一起折手带直到傍晚"},
  {n:"alicia",f:"sad",l:"casual",t:"……这里没有人要我笑，好奇怪哦"},{n:"alicia",f:"flustered",l:"casual",t:DUEL_TALK.central.intro}],
 south:G=>[{n:"nar",t:"查芭没跟任何人说就来到拳馆，等有人看见时，她已经修好半排后面的围篱了"},{n:"chaba",f:"happy",l:"casual",t:"……围篱会晃"},
  ...(G.F.mali&&G.F.mali.camp==="player"?[{n:"mali",f:"happy",l:"casual",with:"chaba",t:"查芭姐！怎么来也不跟茉莉说～茉莉就可以准备点心了"}]:[]),
  {n:"nar",t:(G.pets||[]).length?"午休时，大家看见查芭静静摸着拳馆的宠物，摸到它在腿上睡着，查芭半小时都没有动一下腿":"午休时，大家看见查芭偷偷分饭给拳馆门口的麻雀，发现有人看到后，立刻摆出若无其事的脸"},
  {n:"chaba",f:"flustered",l:"casual",t:"……不是喜欢，它自己来的"},{n:"chaba",f:"flustered",l:"casual",t:DUEL_TALK.south.intro}]};
const DUEL={st:null,
  el(){return document.getElementById("minibag");},
  open(r,practice,after){const C=DUEL_CFG[r],F=bagFighters(G).filter(f=>C.game!=="live"||f.canon);if(!F.length){toast("没有可以对决的拳手");after&&after(null);return;}
    const pick=F.find(f=>f.id===C.partner)||F.slice().sort((a,b)=>(b.bond||0)-(a.bond||0))[0];
    this.st={r,cid:REGION.champId[r],id:pick.id,round:1,w:0,l:0,log:[],practice:!!practice,phase:"intro",after};
    BAG.st={phase:"duel",mode:C.game,id:pick.id,dk:C.dk||"normal",practice:true};BAG.mount();this.draw();},
  abort(){const S=this.st;this.st=null;if(S&&S.after&&S.phase!=="end")setTimeout(()=>S.after(null),0);},
  act(a,v){const S=this.st;if(!S)return;if(a==="pick"){S.id=v;this.draw();}else if(a==="go")this.startRound();else if(a==="next")this.next();
    else if(a==="end"){const after=S.after,res={w:S.w,l:S.l};this.st=null;BAG.close();after&&after(res);}},
  target(){const S=this.st,C=DUEL_CFG[S.r],i=S.round-1;return C.target?C.target[i]:null;},
  startRound(){const S=this.st,C=DUEL_CFG[S.r],cid=S.cid;
    if(C.game==="bag"||C.game==="somtam"){BAG.st={phase:"pick",mode:C.game,id:S.id,dk:C.dk,practice:true,duel:{bars:C.bars,opp:cid}};BAG.start();BAG.st.bgN=C.game==="bag"?"bg_camp_buatasao.webp":"bg_somtam_stall.webp";BAG.st.bgImg=img(BAG.st.bgN);}
    else if(C.game==="live"){BAG.st={phase:"live",mode:"live",id:S.id,practice:true};LIVE.st={phase:"pick",host:S.id,item:"shirt",practice:true,duel:true};LIVE.start();}
    else if(C.game==="run"){BAG.st={phase:"run",mode:"run",practice:true};RUN.pick({id:S.id,duel:{opp:{id:cid,name:RG[S.r].champ,pace:C.pace[S.round-1]},label:`第${S.round}/3`}});RUN.set();}},
  /* one round finished: res.win (sprint) or res.score against the champion's mark */
  done(res,X){const S=this.st;if(!S)return;const C=DUEL_CFG[S.r],tg=this.target();
    const win=res.win!=null?res.win:res.score>=tg;S.log.push({win,score:res.score,tg});if(win)S.w++;else S.l++;
    if(LIVE.st&&LIVE.st.duel){LIVE.st=null;}
    if(C.game!=="run"){BAG.st={phase:"duel",mode:C.game,id:S.id,practice:true};S.phase="round";this.draw();}},
  next(){const S=this.st;if(!S)return;if(RUN.st){RUN.stop();RUN.st=null;}BAG.st={phase:"duel",mode:DUEL_CFG[S.r].game,id:S.id,practice:true};
    if(S.phase==="round"||DUEL_CFG[S.r].game==="run"){if(S.w>=2||S.l>=2){this.finish();return;}S.round++;S.phase="intro";this.draw();return;}this.draw();},
  finish(){const S=this.st,cid=S.cid,won=S.w>=2;S.phase="end";const out=[];
    if(!S.practice){rgMeet(G,cid,won?4:2);const du=won?5:2;G.dust=(G.dust||0)+du;out.push(`<b class="goldt">✦ +${du}</b>`);
      const f=G.F[S.id];if(f){f.morale=Math.min(100,(f.morale||0)+(won?5:2));out.push(`${esc(f.name)}回合 士气 +${won?5:2}`);}
      if(won){G.region.duelWon=G.region.duelWon||{};G.region.duelWon[cid]=(G.region.duelWon[cid]||0)+1;}}
    S.out=out;save();this.draw();AU.sfx&&AU.sfx(won?"level":"ui");},
  dots(){const S=this.st;return `<div class="duel-dots">${[0,1,2].map(i=>{const L=S.log[i];return `<i class="dd${L?(L.win?" w":" l"):""}"></i>`;}).join("")}</div>`;},
  fmt(v){const C=DUEL_CFG[this.st.r];return C.game==="live"?Math.floor(v)+" 件":C.game==="run"?v.toFixed(2)+" 秒":Math.round(v*100)+"%";},
  draw(){const S=this.st,el=this.el();if(!S||!el)return;const C=DUEL_CFG[S.r],T=DUEL_TALK[S.r],champ=RG[S.r].champ,me=G.F[S.id];
    const vs=`<div class="duel-vs"><div><img src="${faceSrc(S.id,"happy")}" alt=""><br><b>${esc(me.name)}</b></div><b class="goldt">${S.w} : ${S.l}</b><div><img src="${faceSrc(S.cid,"happy")}" alt=""><br><b>${esc(champ)}</b></div></div>`;
    if(S.phase==="intro"){const F=bagFighters(G).filter(f=>C.game!=="live"||f.canon),tg=this.target();
      el.innerHTML=`<div class="mbox px"><h2>对决${esc(champ)} · ${esc(C.label)}</h2>${this.dots()}${vs}
       <p class="meta center">第 ${S.round} / 3 回合 · 先赢 2 回合者获胜${tg!=null?` · ${esc(champ)}成绩 ${this.fmt(tg)} (${C.unit})`:""}</p>
       ${S.round===1?`<b class="meta">派谁对决</b><div class="mbpick">${F.map(x=>`<button class="mbf ${x.id===S.id?"on":""}" data-du="pick" data-v="${x.id}"><img src="${faceSrc(x.id,"happy")}" alt=""><small>${esc(x.name)}</small></button>`).join("")}</div>`:""}
       ${S.practice?`<p class="meta center">练习对决 · 没有奖励</p>`:""}
       <div class="mfoot roadbtns"><button class="btn" data-mb="close">认输</button><button class="btn primary" data-du="go">开始第 ${S.round} ▸</button></div></div>`;return;}
    if(S.phase==="round"){const L=S.log[S.log.length-1];
      el.innerHTML=`<div class="mbox px"><h2>${L.win?"这回合赢了！":"这回合输了"}</h2>${this.dots()}${vs}
       <p class="center">${esc(me.name)} <b>${this.fmt(L.score)}</b> · ${esc(champ)} <b>${this.fmt(L.tg)}</b></p>
       <p class="center"><i>${esc(champ)}: "${esc(L.win?T.rw:T.rl)}”</i></p>
       <div class="mfoot roadbtns"><button class="btn primary" data-du="next">继续 ▸</button></div></div>`;return;}
    if(S.phase==="end"){const won=S.w>=2;
      el.innerHTML=`<div class="mbox px"><h2>${won?`赢得对决 ${S.w}-${S.l}!`:`${esc(champ)}先赢 ${S.l}-${S.w}`}</h2>${this.dots()}${vs}
       <p class="center"><i>${esc(champ)}: "${esc(won?T.win:T.lose)}"</i></p>${S.out&&S.out.length?`<p class="center"><span class="rwl">${S.out.map(x=>`<span class="rwi">${x}</span>`).join("")}</span></p>`:""}
       <div class="mfoot roadbtns"><button class="btn primary" data-du="end">回拳馆</button></div></div>`;}}};

/* v1.90 round 5: the opening gala (the week after the invitation) and the story beat after the first cup — the green-gold contract */
/* v1.91.56 (Man): a rematch series gets its own lines — the champion remembers the last time, and each bout still hints at her style (bout 1 / bout 2 / the decider) */
const RG_PRE2={
 baibua:[[n=>`又来了呢……我很高兴你没放弃，我也每天早上多练手肘，尽管靠近一点`,n=>`${n}……上次的每一拳我都记得，今天我还是在肘击的距离等你`,
 n=>`我跟爸爸看上次的录影看了一整夜，爸爸叫我等肘的时候再站近一点`,n=>`这包糯米糕留给你打完吃哦……现在先吃手肘，靠过来吧`],
 [n=>`第二场了……上次我反击成功，这次也会，小心背后的手肘哦`,n=>`上次我反击慢了半拍，这次不会了`,n=>`你攻得越猛，我反击得越重哦`],
 [n=>`又是决胜局……我变快不是靠运气，从上次以来我每天早上都跑上山`,n=>`又跟诗里猜拳馆打决胜局了……我一点都不腻，不过我的腿会比以前快`,n=>`他绍的风吹得比上次更猛哦，要跟上来`]],
 tabtim:[[n=>`又来啦！塔婷一直在数哦，哈哈，塔婷的腿还是一样轻，先抓到再说吧`,n=>`${n}！塔婷好想你……不是不是，是想比赛，哈哈，今天塔婷要绕着擂台跑到你头晕`,
 n=>`村里的人问诗里猜拳馆什么时候再来，塔婷说就是今天，哈哈，轻快的腿准备好了`,n=>`弟弟还帮塔婷写了战术小抄，只写一个字：“跑”，哈哈`],
 [n=>`这一场塔婷跳得比上次还高一掌，小心头哦`,n=>`小心脚哦，塔婷要再一次从你头上跳过去`,n=>`新版红宝石飞踢，就是为了今天练的`],
 [n=>`又是最后一场了……这次塔婷不跑了，转足胯的呵叻甩踢，让爸爸再看一次`,n=>`爸爸又坐在第一排了……塔婷会像上次一样，站定甩踢给爸爸看`,n=>`这一场不跑了，只有甩踢，用爸爸教拳时的转胯方式`]],
 alicia:[[n=>`又回来啦，看直播的人都开始认得你了……我会像以前一样绕着你跳，跟上来吧`,n=>`${n}又来了……别误会，我不是看到你高兴，高兴的是镜头，今天也要跟上我哦`,
 n=>`团队已经把影片标题取好了，叫“雪耻战”……希望影片里赢的人是我，跟上我的脚步节奏吧`,n=>`从上次以来，我把脚步重新练过了，不准误会是因为你`],
 [n=>`这次也一样，我等，你进来，我反击……不过这次反击拳比以前快`,n=>`数据说你喜欢在第二拳之后进来，我就在那里等`,n=>`我会像以前一样站着等，你一进来就会挨反击`],
 [n=>`又是决胜局，我会像以前一样主动打到你面前，没有镜头拍得到`,n=>`决胜局没有表演，我自己过去找你`,n=>`镜头可以关了，这一场我会近身打到结束`]],
 chaba:[[n=>`……又来，好，先过来`,n=>`……还在这里等 ${n} 过来吧`,n=>`……过来，这次可以等得更久`,n=>`……哥哥说，加油……两个人都是`],
 [n=>`……不闪，跟以前一样，比以前重`,n=>`……往前，只有往前`,n=>`……不退`],
 [n=>`……迪猜也式，再一次，谁都不退`,n=>`……猜也，腿很快`,n=>`……在这一场结束`]],
 _nc:[[n=>`${n}又是你，我把上一场的录影重看到每个节奏都记住了`,n=>`又来了……好，我想赢一个不肯放弃的人`,n=>`整个地区都在谈诗里猜拳馆，我想在那些人面前再赢一次`],
 [n=>`又是第二场，这次我换了另一套战术`,n=>`你记得我的战术对吧，我已经换了`],
 [n=>`又是决胜局，谁练得比较多，今天就知道了`,n=>`又是最后一场，奖杯我不会轻易让给谁`]]};
/* after a rematch bout: the champion's line when she wins / loses it */
const RG_POST2={baibua:{win:["又一次呢……我很高兴能再见到你，不过奖杯还不能给","我的手肘还没忘记路……不过你差一点点就成功了哦"],lose:["……诗里猜拳馆这次把我看得比以前更透了","每次都变得更强，我得回去多练了"]},
 tabtim:{win:["哈哈，又是塔婷！不过这次比以前累多了","还不行哦！再来啊，塔婷喜欢跟这间拳馆打"],lose:["哎哟，这次比以前还痛！谁教你那样踢的！","哈哈……笑不出来了，塔婷一定讨回来"]},
 alicia:{win:["这支影片点阅会比上次高……因为我赢了，不是因为你","还不是属于你的日子，不过快了……我不是在夸哦"],lose:["……先关镜头，给我五分钟","你真的变强了……不准把这句话上传"]},
 chaba:{win:["……还没","……可以再来"],lose:["……变强了","……痛，好"]},
 _nc:{win:["我还守得住，不过这次比以前难"],lose:["你比上次强多了"]}};
/* your fighter, walking out for a rematch */
const RG_REPLY2={kati:"这次我看录影看到全背下来了，绝对不会再输",mali:"上次茉莉哭了，这次茉莉会笑的",rin:"上次的资料齐全了，这次数字站在我们这边",ploy:"不能输给同一个人两次",fah:"这次珐一定讨回来，看着吧！"};
/* v1.91.59 (Man): the hotel night changes with the province — a local outing in the menu, and now and then something silly happens first */
const RG_OUT={
 chiangrai:{t:"去看白庙夜间点灯",l:"大家跟白色寺庙拍照拍到没电，{g}拍了四十张自拍，能用的只有一张"},
 nan:{t:"去城墙边看“爱的耳语”壁画",l:"{g}摆出“爱的耳语”的姿势，然后耳语说：“明天吃什么好”，大家笑到警卫跑来看"},
 uttaradit:{t:"去参拜断刀披猜将军像",l:"大家一起合掌，{g}求手肘像刀一样硬，又赶紧补一句：“可是不要断哦”"},
 lampang:{t:"搭马车绕城",l:"马在路中央停下来吃了三次草，车夫说它喜欢{g}，{g}只好下车喂草喂到行程结束"},
 udon:{t:"去逛农巴甲湖边夜市",l:"{g}买了十串伊善香肠，说要分大家，最后回到饭店只剩一串"},
 khonkaen:{t:"去吃考宣光的名店烤鸡",l:"三只烤鸡吃光光，{g}坚称自己只吃了鸡腿，可是骨头只堆在{g}面前"},
 buriram:{t:"晚上去看帕侬蓝石宫的灯光",l:"灯一亮，大家都安静了，{g}耳语说：“要是有一天能在这里的擂台打一场……”"},
 ubon:{t:"去通西孟广场看守夏节大蜡烛",l:"{g}想把自己拍得跟蜡烛一样高，躺在地上拍到衣服都脏了"},
 lopburi:{t:"趁猴子睡着去逛三峰塔",l:"猴子没睡，整群都醒着，{g}的墨镜被偷走，戴在庙顶那只猴子脸上"},
 suphan:{t:"坐在素攀河边吃饭",l:"餐厅整晚放乡村歌曲，{g}每首都会唱，唱到隔壁桌的人请{g}再来一首"},
 phetchaburi:{t:"去买名店的椰糖蛋羹",l:"买了十盒，还没到饭店就吃光了，{g}坚称有一半是蚂蚁吃的"},
 chanthaburi:{t:"去逛夜间宝石市场",l:"{g}为一颗小宝石杀价杀到老板娘投降，结果没买，因为钱包忘在饭店了"},
 chumphon:{t:"去通瓦兰海滩边喝咖啡",l:"春蓬咖啡浓到大家清醒到凌晨三点，{g}数星星数到两百颗，又从头开始数"},
 surat:{t:"去码头吃新鲜生蚝",l:"{g}吃第一颗生蚝的表情像挨了一肘，吃完第二颗又加点了一盘"},
 nakhonsi:{t:"去寺庙旁看皮影戏",l:"皮影师傅看到拳馆来了，就在故事中间让人偶打起拳来，{g}的加油声比全寺的人都大"},
 songkhla:{t:"晚上去逛萨米拉海滩",l:"{g}走去跟美人鱼雕像握手，然后发誓雕像对{g}笑了，没有人相信"}};
const RG_ODD={
 north:[{t:"半夜两点，隔壁房间不停唱北部歌的卡拉OK，{g}去敲门，结果被邀进去一起唱到早上",fx:"tired"},
   {t:"雨停后一大群飞蚁飞进房间，{g}追打到凌晨一点，早上手臂莫名变强了",fx:"exp"},
   {t:"饭店的清洁阿姨从拳馆直播认出了{g}，拿芒果糯米饭来送给全馆",fx:"morale"},
   {t:"饭店的热水九点就没了，{g}冲着山上来的冷水尖叫，叫到饭店老板跑上来",fx:"none"},
   {t:"雾浓到{g}迷了路，敲错两间别人的房门才找到自己的房间",fx:"none"},
   {t:"饭店前的咖喱面店每碗都送蛋，因为老板是拳迷",fx:"morale"}],
 isan:[{t:"凌晨一点，饭店旁的莫兰乐团开演，{g}偷跑去台前跳舞，跳到乐团叫{g}上台一起跳",fx:"tired"},
   {t:"饭店冷气坏了，大家把床垫排成一排，睡在唯一一台电风扇前，{g}整晚说梦话讲凉拌木瓜",fx:"tired"},
   {t:"饭店老板娘送来一罐发酵鱼酱，说：“吃了出拳更重”",fx:"morale"},
   {t:"壁虎从天花板掉进{g}的糯米饭碗里，{g}吓得踢翻桌子，不过糯米饭没洒",fx:"exp"},
   {t:"饭店旁有人办剃度喜宴，大家都被邀去吃，吃到肚子圆滚滚",fx:"morale"},
   {t:"{g}在大厅唱卡拉OK，机器给了满分一百，老板请喝啤酒……{g}说改成红糖浆水就好",fx:"none"}],
 central:[{t:"半夜猴子从{g}房间的窗户爬进来，偷走一整串香蕉，把皮留在枕头上",fx:"none"},
   {t:"卖椰奶冰淇淋的车整晚在饭店前循环放歌，每次经过{g}都跑出去买",fx:"tired"},
   {t:"大雨后饭店前的巷子淹水，大家涉水走回房间，{g}说这就像在水中练跑",fx:"exp"},
   {t:"饭店老板以前是拳手，讲在叻差当能打拳的往事讲到深夜",fx:"exp"},
   {t:"饭店前的通宵粥店认出诗里猜拳馆，给打了对折",fx:"morale"},
   {t:"{g}把钥匙忘在房间里，得爬阳台进去，大家站在下面加油",fx:"none"}],
 south:[{t:"整晚大雨，饭店屋顶刚好在{g}的床上方漏水，{g}撑着伞睡到早上",fx:"tired"},
   {t:"饭店前的煎饼摊开到半夜两点，{g}点了六盘香蕉煎饼，说这是运动员餐",fx:"morale"},
   {t:"沙蟹从海滩跑进房间，{g}追到筋疲力尽，还是让它逃走了",fx:"exp"},
   {t:"渔夫大叔看到车上的拳馆招牌，免费送烤鱿鱼给全馆吃",fx:"morale"},
   {t:"全城停电，大家拿手电筒坐在阳台讲鬼故事，{g}怕到不敢自己去厕所",fx:"none"},
   {t:"{g}试着用南部话点饭，老板娘回了好长一串，结果{g}拿到三盘饭",fx:"none"}]};
const RG_ODD_FX={tired:["大家睡得少 · 疲劳 +4",G=>{for(const f of roadRiders(G))f.fatigue=Math.min(100,(f.fatigue||0)+4);}],exp:["意外练到了 · 经验 +3",G=>{for(const f of roadRiders(G))f.exp=(f.exp||0)+3;}],
  morale:["全馆心情好 · 士气 +3",G=>{for(const f of roadRiders(G))f.morale=Math.min(100,(f.morale||0)+3);}],none:[null,()=>{}]};
const RG_CID={north:"baibua",isan:"tabtim",central:"alicia",south:"chaba"};
const RG_CID0={...RG_CID}; /* v1.91.30: the four first champions — fixed, even when a later edition crowns someone new */
const rgIn=(G,id)=>!!(G.F[id]&&G.F[id].camp==="player");
/* v1.91.78 (Man): on a trip, only the girls who actually rode along can be in the scene */
const rgInT=(G,id)=>rgIn(G,id)&&(()=>{const P=G.region&&G.region.trip&&G.region.trip.party;return !P||P.includes(id);})();
const RG_PAIR={uttaradit:"kati",buriram:"ploy",surat:"mali",suphan:"rin"};
const rgIf=(ok,steps)=>ok?steps:[];
function rgWarn5(G,n,now){const me=G.player&&G.player.name||"经理";return now?[
  {n:"coach",t:`${me} 过来一下，那伽的地下赛是五对五，我们拳馆能上场的人只有 ${n} 人`},
  {n:"coach",t:"我打电话问过格立先生了，哪间拳馆凑不满五人，规则允许一个人一晚打两场"},
  {n:"coach",t:"可是一晚连打两场很吃力，谁要打两次，好好选"},
  {n:"coach",t:"如果还有时间，先找人补强队伍也行……五个人总是比较好"}]:[
  {n:"coach",t:`${me} 我听说这次四地区之战，最后会以那伽的五对五收尾`},
  {n:"coach",t:`现在我们拳馆的拳手只有 ${n} 人，如果要走到那一步，最好先多找些人`},
  {n:"coach",t:"老对手，或是跟我们拳馆要好的地区冠军，要是心意相通，说不定他们会想搬过来"}];}
/* v1.91.566 (Man 28 Dec: "at the opening I should be able to go round and talk to everyone") — a board of faces: whoever has been greeted gets a tick, and it comes back
   until everyone is done or the manager moves on. The first champion greeted still gets the small bonus, the others none (as before). HS = one evening's memory */
const RG_WHO={baibua:["拜布","北部"],tabtim:["塔婷","东北部（伊森）"],alicia:["艾丽西亚","中部"],chaba:["查芭","南部"],krerk:["格立先生","主办人"],pailin:["派琳","维克特拳馆"]};
function rgHall(G,ids,S,bye){const left=ids.filter(id=>!S.met[id]),any=!!bye||Object.keys(S.met).length>0;if(!left.length)return [];
  const o=id=>({t:RG_WHO[id][0],face:id==="krerk"?"npc_krerk":id+"_casual",at:ids.indexOf(id),sub:RG_WHO[id][1],ok:!!S.met[id],fx:G2=>{if(!S.first&&RG_CID0&&Object.values(RG_CID0).includes(id)){S.first=id;rgMeet(G2,id,1);}S.met[id]=1;},then:[...rgHallTalk(G,id),{inject:()=>rgHall(G,ids,S,bye)}]});
  const t=S.n++?`还有${left.length}人没打招呼`:S.t||"开幕式结束后，四位冠军走下台，直直走向诗里猜拳馆的桌子";
  return [{n:"nar",show:[],t,choice:[...left.map(o),...(any?[{t:bye?"就到这里，回拳馆 ▸":"就到这里，继续 ▸"}]:[]),...ids.filter(id=>S.met[id]).map(o)]}];}
function rgHallTalk(G,id){const C=(n,f,t,x)=>({n,f,l:"casual",t,...x});
  if(id==="baibua")return [C("baibua","flustered","是诗里猜拳馆的经理本人耶……拳馆跟我爸爸的一样小，却能来到这里，我一直很想知道是怎么做到的"),
    ...rgIf(rgIn(G,"kati"),[{n:"baibua",with:"kati",f:"happy",l:"casual",t:"你是卡蒂对吧，也是他绍派……我早就听过你的名字了"},C("kati","flustered","我、我也听过拜布的名字！传说中的那招莲开反肘……")])];
  if(id==="tabtim")return [C("tabtim","happy","经理！塔婷认得你的脸，你们拳馆的直播超好玩的"),
    ...rgIf(rgIn(G,"ploy"),[{n:"tabtim",with:"ploy",f:"happy",l:"casual",t:"啊！你就是呵叻重拳的珀洛伊，我们家乡的孩子，在清迈的拳馆出了名，塔婷想挨一拳看看"},C("ploy","happy","……想试就上擂台来啊")])];
  if(id==="alicia")return [C("alicia","happy","Oh，大家都在讲的那间拳馆，本人看起来比影片普通呢……我是在称赞哦"),
    ...rgIf(rgIn(G,"rin"),[{n:"alicia",with:"rin",f:"happy",l:"casual",t:"你就是那个签约前先读完十四页合约的人吧，那支影片的点阅比我的比赛影片还高"},C("rin","happy","当然要读啊，合约最后面的小字，通常是最贵的部分")])];
  if(id==="chaba")return [C("chaba","happy","……查芭"),{n:"nar",t:"查芭只点了一下头，却在那里站得比需要的还久"},
    ...rgIf(rgIn(G,"mali"),[{n:"mali",with:"chaba",f:"surprised",l:"casual",t:"查芭姐！！你是查芭姐对吧！我是茉莉啊，猜也的小茉莉！"},C("chaba","happy","……认错人了"),{n:"nar",t:"查芭转身走开，可是茉莉看到她的耳朵一路红到脖子"},C("mali","sad","……没有认错，茉莉记得")])];
  if(id==="krerk")return [{n:"npc",who:"格立先生",t:"是诗里猜拳馆吧？你们的历史我读过了。一家不肯关门的小拳馆，我喜欢这样的故事。",choice:[
      {t:"谢谢您办这么大的赛事",then:[{n:"npc",who:"格立先生",t:"先别谢。等你拿到一座奖杯，我们再好好聊。"}]},
      {t:"为什么要四个地区都办？",then:[{n:"npc",who:"格立先生",t:"好东西不会只在一个地方。我只是想看它们站上同一个擂台。"}]}]}];
  if(id==="pailin")return [C("pailin","happy","你们拳馆拿下第一座奖杯的概率是百分之三十一。……我已经往上取整了。",{choice:[
      {t:"那剩下的六十九呢？",then:[C("pailin","happy","那部分，我想看看你会怎么做。")]},
      {t:"平板也会算错的",then:[C("pailin","pout","会啊。今年错过两次……两次都是你们拳馆。")]}]})];
  return [];}
/* tr:1 = kept in the short gala of the try-it camp (trial.js) */
function rgGala(G){if(typeof vidWarm==="function")vidWarm("regional_open");const top=rgTopGirl(G),fah=rgIn(G,"fah"),ploy=rgIn(G,"ploy"),HS={met:{},n:0};return [
 {tr:1,n:"nar",bg:"gala",t:"拳馆的车停在曼谷市中心的饭店前，那伽能量饮料的看板有三层楼高，绿金色的那伽盘着身子昂首立在正中央"},
 {n:"nar",t:"跟真人一样大的那伽吉祥物站在门口挥手，每有客人经过，就打两下空拳给人看"},
 {n:"coach",t:"我上次穿西装是孙子剃度的时候……领口勒得要命"},
 ...rgIf(fah,[{n:"fah",f:"flustered",l:"casual",t:"不是说只是宴会吗！为什么大家穿得像去喝喜酒，珐可是穿运动服来的！"}]),
 ...rgIf(fah&&rgIn(G,"kati"),[{n:"kati",f:"happy",l:"casual",t:"我说过了，邀请卡上写着“请着正式服装”……珐说“运动服也很正式”"}]),
 {n:"nar",show:[],t:"宴会厅灯光暗下，长鼓声越来越急，主持人走到舞台中央"},
 {tr:1,n:"npc",who:"主持人",t:"欢迎各位莅临四地区冠军赛，泰国史上第一次！有请那伽能量饮料的董事长，昔日国家的奥运奖牌希望……格立先生！"},
 {n:"nar",show:[{id:"npc:krerk"}],t:"一位身穿深绿西装、绣着金色那伽的男人走上台，笑容灿烂，然后抬手轻轻止住掌声"},
 {n:"npc",who:"格立先生",t:"奥运是很久以前的事了，今天是年轻拳手们的日子，不是打不动的老人的"},
 {tr:1,n:"npc",who:"格立先生",t:"规则很简单，每个地区四个府，集齐四条府冠军腰带，就有资格挑战地区冠军，打三场，赢两场拿奖杯"},
 {tr:1,n:"npc",who:"格立先生",t:"哪家拳馆集齐四座奖杯，就是四地区冠军"},
 {n:"npc",who:"格立先生",t:"收集腰带时的旅费，请各拳馆自行负担，路费贵的行程，主办方会补助一部分。至于奖杯战，那伽能量全额支付……喝那伽，打不完！"},
 {n:"nar",show:[],t:"笑声响遍全场，四盏聚光灯照在舞台上，主持人逐一念出各地区冠军的名字"},
 {tr:1,vid:"regional_open"}, /* v1.91.429 (Man): 10-second anime opening of the four champions, like Kati's first-meeting clip */
 {tr:1,n:"npc",who:"主持人",show:[{id:"baibua",l:"casual"}],t:"北部冠军，兰纳的藏刺莲花……拜布！"},
 {n:"baibua",f:"happy",l:"casual",t:"大家好……我是拜布，来自清迈莲花他绍拳馆"},
 {n:"nar",t:"声音小到主持人得把麦克风凑近，拜布笑得甜甜的"},
 {tr:1,n:"baibua",f:"happy",l:"casual",t:"我的手肘也没有多重啦……只是对手常常站不起来而已"},
 {tr:1,n:"npc",who:"主持人",show:[{id:"tabtim",l:"casual"}],t:"伊善冠军，伊善第一红宝石……塔婷！"},
 {tr:1,n:"tabtim",f:"happy",l:"casual",t:"大家好啊！冷气超强的，比呵叻的冬天还冷，哈哈哈"},
 {n:"nar",t:"塔婷放声大笑，全场也跟着笑，可是她同时偷偷迈着大步，量着舞台的宽度"},
 {tr:1,n:"npc",who:"主持人",show:[{id:"alicia",l:"casual"}],t:"中部冠军，泰拳公主……艾丽西亚！"},
 {n:"nar",t:"闪光灯连闪到全场发白，艾丽西亚对着每一台镜头微笑，一台都没漏掉"},
 {tr:1,n:"alicia",f:"happy",l:"casual",t:"谢谢大家，Thank you, everyone. 今年我不是来拍照的，我是来赢的"},
 {tr:1,n:"npc",who:"主持人",show:[{id:"chaba",l:"casual"}],t:"还有南部冠军，南方扬尘拳……查芭！"},
 {tr:1,n:"chaba",f:"happy",l:"casual",t:"……来打拳，不是来说话"},
 {n:"nar",t:"全场安静了三秒，主持人赶紧请大家鼓掌"},
 {tr:1,inject:()=>rgHall(G,G.trial?[...RG_ORDER.map(r=>RG_CID0[r]),"krerk"]:RG_ORDER.map(r=>RG_CID0[r]),HS)},
 {n:"nar",show:[{id:"alicia",l:"casual"},{id:"npc:krit"}],t:"四位冠军回座位之前，一个穿米色西装的男人走过来，在艾丽西亚耳边低语，然后把手机给她看"},
 {n:"alicia",f:"pout",l:"casual",t:"……我先失陪了"},
 {n:"nar",show:[],t:"艾丽西亚看了经理一眼，眼神比刚才冷，然后跟那个男人走出会场"},
 ...rgIf(fah,[{n:"fah",f:"pout",l:"casual",t:"等一下！拜布有卡蒂，塔婷有珀洛伊，艾丽西亚有琳，查芭有茉莉……那珐呢！为什么珐没有半个同门！"},
   {n:"coach",t:"你的流派还没有名字，那就自己取啊"}]),
 ...(top?[{n:top.id,f:"pout",l:"casual",t:rgJeal(top.id,"四位冠军")}]:[]),
 {n:"npc",who:"主持人",img:"gala_mc_hype",show:[],t:"还有一个大消息！那伽能量向各位介绍特别来宾拳馆，将参加每个地区的比赛……曼谷维克特拳馆！"},
 {n:"nar",t:ploy?"派琳身穿黑紫色西装走上台，目光扫过全场，在珀洛伊身上停留得比别人更久":"派琳身穿黑紫色西装走上台，目光扫过全场，停在诗里猜拳馆的桌子"},
 {n:"pailin",f:"happy",t:"在场每间拳馆的资料，都已经在我的平板里了……祝各位旅途愉快"},
 {n:"nar",show:[{id:"pailin"},{id:"npc:krerk"}],t:"格立先生走过去跟派琳握手，轻轻拍了她肩膀两下，看起来他们认识的时间，比在场任何人知道的都久"},
 {n:"nar",show:[],t:"摄影师叫各拳馆上台，在那伽看板前拍大合照"},
 {inject:()=>{HS.met.alicia=1;HS.t="合影结束，客人陆续离场。还有时间再跟几个人打招呼。";HS.n=0;return rgHall(G,[...RG_ORDER.map(r=>RG_CID0[r]).filter(id=>!HS.met[id]),"krerk",...(G.F.pailin&&G.F.pailin.camp==="player"?[]:["pailin"])],HS,1);}},
 {tr:1,fx:G2=>{for(const r of RG_ORDER)rgTouch(G2,RG_CID[r]);}},{tr:1,n:"coach",t:"好了，回去练习吧，十六条腰带可不是穿帅气西装就会来的"}];}
/* the week after the first cup: the green-gold contract */
const RG_C1_CALL={
 north:["经理也收到绿信封了对吧……第14.3条，我也卡在那里","维克特年初寄过合约给我，邀我去曼谷练习，里面也有这种条款，连文字都一模一样"],
 isan:["经理，你也收到绿信封了吗！塔婷没读完，可是快考法律系的弟弟说第14条怪怪的","而且你知道吗，维克特年初寄过合约给塔婷，条款完全一样"],
 central:["绿金色信封到了吗？吉先生以前叫我这种东西不用读，直接签，可是我读了第14.3条……","那句话我很眼熟，巡回赛前维克特寄给我的邀约，每个字都一样"],
 south:["……绿信封，到了吗","巡回赛前，维克特寄来合约，同样的条款，同样的字……不是巧合"]};
function rgCup1(G,r){const cid=RG_CID[r],rin=rgIn(G,"rin"),R=G.region,L=RG_C1_CALL[r];return [
 {n:"nar",bg:"camp",t:"一封绿金色的密封信寄到拳馆，信封中央盖着那伽纹的火漆"},
 {n:"nar",t:"“四地区冠军赛奖杯持有者合约”，那伽能量请拿到奖杯的拳馆签字，取得参加宣传活动的权利，还先附上出场费支票的影本，฿30,000"},
 {n:"coach",t:"只是拍个广告就三万？签啊……不过字也太小了吧"},
 ...(rin?[{n:"rin",f:"happy",l:"casual",t:"等一下，给我十五分钟"},
   {n:"nar",t:"十五分钟变成一个小时，琳把二十二页全部读完，用红笔划了七处"},
   {n:"rin",f:"sad",l:"casual",t:"第19页，第14.3条，“所属拳手之比赛数据、影像及声音，均归本公司及关联公司所有，且无期限”"},
   {n:"rin",f:"sad",l:"casual",t:"无期限，意思就是永远，而且里面完全没写“关联公司”是谁"},
   {n:"rin",f:"happy",l:"casual",t:"用三万换全馆每个人一辈子每场比赛的数据……除以场数，比咖啡钱还便宜"}]
  :[{n:"coach",t:"……等等，第19页第14.3条，“所属拳手之比赛数据、影像及声音，均归本公司及关联公司所有，且无期限”"},
   {n:"coach",t:"无期限……我书读得不多，可是这个词我知道，意思是永远"}]),
 {n:"nar",t:`那天晚上，拳馆的电话响了，电话那头是${RG[r].champ}`},
 {n:cid,f:"sad",l:"casual",t:L[0]},{n:cid,f:"sad",l:"casual",t:L[1]},
 rin?{n:"rin",f:"sad",l:"casual",t:"维克特的合约跟主办方的合约，是同一个人拟的"}:{n:"coach",t:"维克特的合约跟主办方的合约长得一模一样……我不喜欢这个味道"},
 {n:"nar",t:"绿金色信封放在办公桌上，该拿它怎么办",choice:[
   {t:"划掉第14.3条，寄回去",fx:()=>{R.c1="edit";},then:[
     rin?{n:"rin",f:"happy",l:"casual",t:"我来写附注，有礼貌，但清清楚楚"}:{n:"coach",t:"红笔拿来，我来划"},
     {n:"nar",t:"三天后，那伽能量打电话来道谢，语气依旧带着笑，可是再也没有人提起支票"}]},
   {t:"先收着，什么都还不签",fx:()=>{R.c1="hold";},then:[
     {n:"coach",t:"这样好，世上没有白吃的午餐，越是一直对你笑的人给的，越不会是免费的"}]}]},
 {n:"nar",t:"绿金色信封被收进办公室抽屉，放在金帽老板那张旧借据旁边"}];}
/* v1.90 round 6: the North in full — the first arrival, the Tha Sao shrine at Uttaradit (Kati's story), a richer visit, the letter after the cup and Baibua's chats.
   คำเมือง lines are drafts for Man to check. The other regions follow in rounds 7–9 (same hooks). */
const RG_ARRIVE={
 north:(G,D)=>{const top=rgTopGirl(G),kati=rgInT(G,"kati"),me=G.F[(G.region.trip||{}).fid];return [
  {n:"nar",bg:"gas_station",t:`拳馆的车在进入${D.name}前的最后一个加油站停下来加油，雾还低低地浮在山上`},
  {n:"nar",t:"咖啡店前停着一辆旧机车，一个粉红头发的女孩紧紧抱着大藤篮站着"},
  {n:"baibua",f:"happy",l:"casual",t:"到了呢！我听说诗里猜拳馆要来收集北部的腰带，就骑车来等你们了"},
  {n:"baibua",f:"happy",l:"casual",t:"粽叶糯米糕，我从凌晨四点就自己包，大家都有份哦"},
  {n:"nar",t:"每人都拿到一包，竹篾绑得整整齐齐，全都一样，只有经理那包的竹篾绑成小小的蝴蝶结",choice:[
    {t:"问为什么这包有蝴蝶结",fx:G2=>rgMeet(G2,"baibua",2),then:[{n:"baibua",f:"flustered",l:"casual",t:"没、没什么啦！是手自己绑的……快吃吧，超好吃的"}]},
    {t:"称赞这包比其他的都漂亮",fx:G2=>rgMeet(G2,"baibua",2),then:[{n:"baibua",f:"flustered",l:"casual",t:"经理眼睛真尖……那包我最用心"}]},
    {t:"道谢后静静坐着吃",fx:G2=>rgMeet(G2,"baibua",1),then:[{n:"baibua",f:"happy",l:"casual",t:"好吃吗？……好吃就好"}]}]},
  {n:"baibua",f:"sad",l:"casual",t:"还有……开幕活动那天不好意思，我讲话太小声，主持人得把麦克风凑到我嘴边"},
  ...rgIf(kati,[{n:"kati",with:"baibua",f:"happy",l:"casual",t:"没关系的，拜布！手肘那句全场都听得一清二楚"},{n:"baibua",f:"flustered",l:"casual",t:"……那句我已经刻意讲大声了"}]),
  {n:"baibua",f:"happy",l:"casual",t:`现在${D.name}的冠军我也打过，她起步很快，第一回合要小心哦，到第三回合她就开始没力了`},
  {fx:G2=>{if(me)me.morale=Math.min(100,(me.morale||0)+3);}},
  {n:"nar",t:me?`${me.name}把拜布的建议记在手机里 · 士气 +3`:"大家都记下了拜布的建议"},
  ...(top&&top.id!=="kati"?[{n:top.id,f:"pout",l:"casual",t:rgJeal(top.id,"拜布")}]:[]),
  {n:"coach",t:"比拳馆门口那家还好吃……不要跟阿丹姨说哦"},
  {n:"nar",t:"拜布挥手送车离开加油站，然后骑着机车远远跟在后面，一路跟到拳场"}];}};
/* a scene on the first night of a particular trip */
const RG_TRIPX={
 uttaradit:{bg:"tasao_shrine",steps:G=>{const kati=rgInT(G,"kati");return [
  {n:"nar",t:"回住处之前，拜布带全馆顺路去他绍拳师的祠堂，菩提树下的旧木祠，神龛旁挂着一副旧拳套"},
  {n:"baibua",f:"happy",l:"casual",t:"这里是他绍派的发源地，爸爸膝盖受伤以前，每年都带我来向祖师跪拜"},
  ...(kati?[
   {n:"nar",t:"卡蒂在祠堂前站得比谁都久，然后慢慢退出来，坐在台阶上"},
   {n:"kati",f:"sad",l:"casual",t:"……我不确定自己有没有资格在这里跪拜"},
   {n:"kati",f:"sad",l:"casual",t:"我的他绍派是偷学来的，爷爷在庙会上偷看他绍拳师打拳，记下来再教我，从来没有人正式收爷爷为徒，一次都没有"},
   {n:"kati",f:"sad",l:"casual",t:"拜布是从爸爸那里传下来的正统……而我只是抄来的",choice:[
     {t:"“猜爷爷看到把每一招都记住，那就是爱着他绍派了”",fx:G2=>add(G2,"kati","bond",2),then:[{n:"kati",f:"sad",l:"casual",t:"……小时候我每天傍晚都在拳馆后面偷偷跟着跳，有时对有时错，可是从来没有停过"}]},
     {t:"“问问拜布看看”",fx:G2=>rgMeet(G2,"baibua",1),then:[{n:"baibua",with:"kati",f:"happy",l:"casual",t:"尽管问我"}]}]},
   {n:"baibua",with:"kati",f:"sad",l:"casual",t:"卡蒂……你知道吗，我很羡慕你"},
   {n:"kati",f:"surprised",l:"casual",t:"羡慕我吗？！"},
   {n:"baibua",f:"sad",l:"casual",t:"招式我是从爸爸那里学的没错，可是现在我一个人扛着拳馆，一个人练习，跟爸爸两个人吃饭……没有人帮忙"},
   {n:"baibua",f:"happy",l:"casual",t:"卡蒂有丹师傅，有经理，有全馆的伙伴看着，卡蒂的他绍派不是来自一位师傅，而是来自整间拳馆的人"},
   {n:"baibua",f:"happy",l:"casual",t:"拳不在血缘里，而在还在打它的人身上……一起来拜祖师吧"},
   {n:"nar",t:"卡蒂和拜布一起跪在祠堂前，拜了三拜，风轻轻吹动神龛旁的旧拳套"},
   {n:"kati",with:"baibua",f:"happy",l:"casual",t:"……拜布，明年也一起来拜祖师吧"},
   {n:"baibua",f:"happy",l:"casual",t:"我答应你"},
   {fx:G2=>{add(G2,"kati","bond",2);const k=G2.F.kati;if(k)k.morale=Math.min(100,(k.morale||0)+5);rgMeet(G2,"baibua",2);G2.flags.tasaoShrine=1;}},
   {n:"nar",t:"卡蒂 士气 +5 · 卡蒂和拜布变得更要好"}]
  :[{n:"baibua",f:"sad",l:"casual",t:"今年我本来一个人来……谢谢你陪我来"},
   {n:"nar",t:"经理跟着拜布向祠堂合掌，风轻轻吹动神龛旁的旧拳套",fx:G2=>rgMeet(G2,"baibua",1)},
   {fx:G2=>rgMeet(G2,"baibua",1)}])];}}};
/* the week after the cup: her answer (v1.91.119: to the Jin Long resort, was Vector), in a letter */
const RG_POST={
 north:"诗里猜拳馆经理 您好\n\n我已经回复金龙度假村了，莲花他绍的地不卖，拳馆、水疗馆、妈妈的莲花池，全都不卖\n\n爸爸问我勇气是从哪里来的，我说：“谁来欺负都不用怕，看看诗里猜拳馆”，爸爸笑了，是两年来第一次\n\n奖杯已经在诗里猜拳馆了，不过他绍派的心还留在我们拳馆哦，我们就住同一座城，有空就过来找我和爸爸玩吧\n\n— 拜布"};
/* champion chats: open after her first visit to the camp (or the cup); a reply moves her bond a little and counts as contact */
const RG_CHAT={
 baibua:[
  {id:"bb_mist",x:[
   ["今天早上雾好浓，经理起床了吗",[["起来了，正要去看大家练习",1,"好勤劳哦，我也正要去练习"],["还没，我是闭着眼睛打字的",2,"嘻嘻，闭着眼也每个字都打对，好厉害"],["这种雾，骑车要小心哦",2,"……我会小心的，谢谢你担心我"]]],
   ["爸爸叫我问，诗里猜拳馆开几年了",[["从猜爷爷那代起，四十多年了",1,"哇，爸爸说比莲花他绍拳馆还老呢"],["改天带你看拳馆的老照片",2,"真的吗！我会等哦"],["怎么问这个",0,"没什么，爸爸只是想知道"]]],
   ["我得去练习了……先聊到这里哦",[["去吧，练完再聊",2,"好！练完我马上传讯息给你"],["别练过头哦",1,"好，我每次都会先拉筋"],["好",0,"那只 "]]]]},
  {id:"bb_dad",x:[
   ["今天爸爸能绕着拳馆走两圈了！医生说膝盖好转了",[["太好了！",1,"谢谢你，我高兴到流眼泪了"],["帮我跟你爸爸说，诗里猜全馆都在为他加油",2,"我说了，爸爸笑着说，那间拳馆真好心"],["别让爸爸太勉强哦",1,"好，我一直都跟在旁边走"]]],
   ["爸爸想要我回去念书，不想让我再打拳了……经理觉得呢",[["先问问自己的心想做什么",2,"……我的心想打拳，我早就知道了，只是想听有人说出来"],["也可以边念书边打拳啊",1,"真的做得到吗……我会想想看"],["爸爸说得对",0,"……好，我会想想看"]]],
   ["谢谢你听我说，我不太有人可以讲这种事",[["什么都可以跟我说",2,"……那我会常常讲哦，不准嫌我烦"],["随时欢迎",1,"好，谢谢你"],["不客气",0,"那只 "]]]]},
  {id:"bb_food",x:[
   ["我煮了一大锅缅式猪肉咖喱，跟爸爸两个人吃不完",[["也寄一点来拳馆啊",2,"好啊！我用邮寄的……咖喱可以邮寄吗"],["好想吃",1,"非常好吃哦，是妈妈的配方"],["放冰箱啊",0,"嗯，我也正打算这样"]]],
   ["经理最喜欢吃什么",[["拜布的粽叶糯米糕",2,"……经理这样说，那我每个星期都包哦"],["市场前的海南鸡饭",1,"是卡蒂喜欢的那家对吧，我也去吃看看"],["什么都好",0,"什么都吃得下也很好呢"]]],
   ["明明都在清迈，经理还没吃过我的秘密咖喱面店呢，改天我带你去",[["说好了哦",2,"说好了哦！那家店我从来没带别人去过"],["带全馆一起去吧",1,"好啊，不过那家店只有两张桌子，嘻嘻"],["有空的话",0,"嗯，有空的话"]]]]},
  {id:"bb_elbow",x:[
   ["今天我练了一百次莲开反肘，手臂都快掉了",[["很棒，不过也要休息",2,"嗯……有人叫我休息，那我就休息"],["可以教教卡蒂吗",1,"好啊！不过卡蒂也要教我她的招式哦"],["一百次太少了",0,"……经理比我师傅还狠"]]],
   ["经理知道吗，这招肘是爸爸看到寺庙池子里莲花绽放时想出来的",[["很有他绍派的美",2,"嗯……爸爸的拳真的很美，我想让全国的人都看到"],["莲花有刺吗",1,"没有！是别人这样叫我的，不是我自己取的，嘻嘻"],["莲花很好啊",0,"那只 "]]],
   ["要是有一天我在擂台上遇到卡蒂，经理会帮谁加油",[["偷偷帮拜布加油",2,"……不可以跟卡蒂说哦，我也会偷偷帮经理加油"],["两个都加油",1,"好会回答……我也会帮卡蒂加油的"],["当然是卡蒂",0,"嘻嘻，这样才对"]]]]},
  {id:"bb_vector",x:[
   ["金龙度假村又派人来了，地价再加两百万",[["不要一个人决定哦",2,"……好，以后每次我都先跟经理商量"],["莲花他绍拳馆不是拿来卖的",2,"爸爸也是这么说的……很高兴听到又一个人这样说"],["两百万也不少耶",0,"……嗯，我知道"]]],
   ["有时候我会想，如果把地卖了，流氓就不会再来骚扰妈妈和按摩师姐姐们了",[["还有很多别的办法，我帮你找",2,"……经理真的在帮我想呢，谢谢你"],["我懂，你很为难",1,"嗯……谢谢你懂我"],["也算一条路",0,"那只 "]]],
   ["跟经理聊完，心就轻了……不知道为什么",[["因为你不再一个人扛了啊",2,"……嗯，我不再一个人扛了呢"],["随时都可以找我",1,"好！我会常常找你的"],["那就好",0,"那只 "]]]]}]};
if(typeof CHAT!=="undefined")for(const k in RG_CHAT)CHAT[k]=RG_CHAT[k];
/* v1.90 round 7: Isan in full — Tabtim hitches a ride on the first trip, Buriram brings Vector (Vega + Pailin) and Ploy's answer, a richer visit, the letter after the cup and Tabtim's chats. Isan lines are drafts for a native speaker to check. */
RG_ARRIVE.isan=(G,D)=>{const top=rgTopGirl(G),ploy=rgInT(G,"ploy"),me=G.F[(G.region.trip||{}).fid];return [
  {n:"nar",bg:"gas_station",t:"笔直的路穿过稻田，一眼望不到尽头，前方废弃加油站门口停着一辆冒烟的机车，一个红发女孩站在路中央挥着双手"},
  {n:"tabtim",f:"happy",l:"casual",t:"停停停！是诗里猜拳馆对吧！我是塔婷！机车刚好坏了，让我搭便车去拳场啦"},
  {n:"nar",t:"还没有人来得及回答，塔婷就打开前门，若无其事地坐到驾驶旁边"},
  {n:"tabtim",f:"happy",l:"casual",t:"塔婷坐前面哦，会晕车……没有啦，不会晕，只是想坐在经理旁边，哈哈，开玩笑的，当我的对象吧，这也是开玩笑的！",choice:[
    {t:"“说两次开玩笑，就表示不是开玩笑哦”",fx:G2=>rgMeet(G2,"tabtim",2),then:[{n:"tabtim",f:"flustered",l:"casual",t:"……咦！经理怎么这么认真回答，塔婷没梗了"}]},
    {t:"笑一笑，继续开车",fx:G2=>rgMeet(G2,"tabtim",1),then:[{n:"tabtim",f:"happy",l:"casual",t:"哈哈，好沉得住气哦，塔婷喜欢沉得住气的人"}]},
    {t:"“安全带也要系哦”",fx:G2=>rgMeet(G2,"tabtim",1),then:[{n:"tabtim",f:"pout",l:"casual",t:"系了系了……真是的，经理也太正经了"}]}]},
  ...(top?[{n:top.id,f:"pout",l:"casual",t:rgJeal(top.id,"塔婷")}]:[]),
  ...rgIf(ploy,[{n:"tabtim",f:"happy",l:"casual",t:"珀洛伊！又见面了！塔婷从开幕活动就一直在想……去清迈住了那么久的呵叻人，还能叫呵叻重拳吗"},
    {n:"ploy",f:"flustered",l:"casual",t:"……坐好面向前面，等一下脖子扭到"},
    {n:"tabtim",f:"happy",l:"casual",t:"塔婷是直接问的，没有别的意思……真的想知道"},{fx:G2=>{G2.flags.ttJab=1;}}]),
  {n:"nar",bg:"somtam_stall",t:"塔婷一路讲个不停，然后要大家顺路去路边的凉拌木瓜店：“这家是全地区最好吃的，塔婷请客！”"},
  {n:"tabtim",f:"happy",l:"casual",t:`现在${D.name}的冠军就是塔婷家附近的人，她踢得重，可是左边防守低，用左踢反击过去就对了`},
  {fx:G2=>{if(me)me.morale=Math.min(100,(me.morale||0)+3);}},
  {n:"nar",t:me?`${me.name}记住了塔婷的建议 · 士气 +3`:"大家都记住了塔婷的建议"},
  {n:"coach",t:"这家凉拌木瓜辣到我流眼泪……不过真的好吃"},
  {n:"tabtim",f:"happy",l:"casual",t:"走啦各位！塔婷会坐在擂台边加油……帮哪边加油不告诉你们，哈哈"}];};
RG_TRIPX.buriram={bg:"rgring_buriram",steps:G=>{const ploy=rgInT(G,"ploy");return [
  {n:"nar",t:"同一晚，同一座擂台，我们拳馆上场前的垫场赛，维克特拳馆的拳手在第二回合就击倒获胜"},
  {n:"npc",who:"维嘉",t:"数据说她第二回合举防守会变慢……数据从不说谎"},
  ...(ploy?[
   {n:"npc",who:"台边的赌客",t:"那个呵叻女孩啊，在清迈的拳馆待那么久了，呵叻重拳还是正宗的吗，还是只剩名字"},
   {n:"nar",t:"周围的人笑了，珀洛伊每个字都听得清清楚楚，却没有转头去看"},
   (G.vec&&!G.vec.legacy&&G.vec.end)?{n:"pailin",f:"happy",t:"（低声）别转头，珀洛伊，我不能再替你问了，在呵叻我们已经说好的"}:{n:"pailin",f:"happy",t:"珀洛伊，来维克特跟我吧，这里没有人把你当呵叻拳手看，在维克特，你是我拥有过最好的数据"},
   {n:"npc",who:"维嘉",t:"珀洛伊姐……你的练习室还空着哦，没有人敢用"},
   {n:"ploy",f:"angry",l:"casual",with:"pailin",t:"派琳姐，我不会用话来回答"},
   {n:"nar",t:"珀洛伊走到擂台边的热身区，拿起手靶，递给站着看的塔婷"},
   {n:"ploy",f:"happy",l:"casual",t:"帮我拿一下，拿稳哦"},
   {n:"nar",t:"一记水牛摆拳，响到整个角落的人都转过头来，塔婷往后弹开三步"},
   {n:"tabtim",f:"surprised",l:"casual",with:"ploy",t:"哎哟！塔婷的手麻到手肘了……这是正宗的，乡亲们！货真价实！"},
   ...(G.flags.ttJab?[{n:"tabtim",f:"flustered",l:"casual",with:"ploy",t:"珀洛伊……塔婷那天的问题收回，真的问错人了"},{n:"ploy",f:"happy",l:"casual",with:"tabtim",t:"……可以问啊，我自己每天也在问"}]:[]),
   {n:"npc",who:"台边的赌客",t:"……正宗的"},
   {n:"pailin",f:"sad",t:"……我的数据，从来没有测出过这一拳的重量"},
   {n:"nar",show:[{id:"pailin"},{id:"ploy",l:"casual",f:"sad"}],t:"派琳转身跟维嘉走出去，不过出门前又停下来看了珀洛伊一次",choice:[
     {t:"“那一拳是珀洛伊自己的，不是别人的”",fx:G2=>add(G2,"ploy","bond",2),then:[{n:"ploy",f:"flustered",l:"casual",t:"……不用说我也知道，不过听到还是……谢谢你"}]},
     {t:"“你姐姐还在关心你哦”",fx:G2=>add(G2,"ploy","bond",1),then:[(G.vec&&!G.vec.legacy&&G.vec.end)?{n:"ploy",f:"happy",l:"casual",t:"我知道，从呵叻那时起，姐姐就是把我当妹妹担心的……虽然还是会偷偷计时啦"}:{n:"ploy",f:"sad",l:"casual",t:"我知道……派琳姐担心我，就像担心一组数据，哪天她把我当妹妹担心，我才会回去跟她谈"}]}]},
   {fx:G2=>{const p=G2.F.ploy;if(p)p.morale=Math.min(100,(p.morale||0)+5);rgMeet(G2,"tabtim",1);G2.flags.ployKorat=1;}},
   {n:"nar",t:"珀洛伊 士气 +5"}]
  :[{n:"pailin",f:"happy",t:"诗里猜拳馆走得比我的数据预测的还远……有意思"},
   {n:"tabtim",f:"happy",l:"casual",t:"数据数据数据，曼谷人真的很爱数据，塔婷觉得还是吃凉拌木瓜好，哈哈"},
   {fx:G2=>rgMeet(G2,"tabtim",1)}])];}};
RG_POST.isan="给经理\n\n爸爸回家之后，三天什么都没说\n\n第四天，爸爸拿他的旧腰布放在塔婷的枕头边，是他年轻时打拳用的那条，他只说：“要踢就踢，不过要踢到底”\n\n塔婷哭了一整晚，不要跟别人说哦\n\n奖杯已经在诗里猜拳馆了，好好保管，塔婷哪天会去讨回来，哈哈\n\n— 塔婷";
RG_CHAT.tabtim=[
 {id:"tt_fee",x:[
  ["经理！塔婷最小的弟弟考上大学了！！",[["恭喜！能供弟弟念到这里，塔婷很厉害",2,"……咦，经理怎么夸塔婷不夸弟弟，塔婷眼泪要流出来了啦"],["要庆祝吗",1,"请全村吃烤肉锅！经理出一半哦，哈哈"],["什么系啊",1,"法律系！就是帮忙看绿信封合约的那个"]]],
  ["可是学费好贵哦……塔婷还得再赢好几场",[["别一个人扛，有什么事可以说",2,"……经理好好哦，塔婷好不习惯"],["一定会赢的，塔婷踢得那么重",1,"哈哈，没错！塔婷的踢腿付得起学费"],["也有奖学金啊",1,"对哦！塔婷去问问弟弟"]]],
  ["塔婷先去练习！踢十下，一下等于一本书的钱，哈哈",[["加油",1,"加油！"],["也帮我踢一脚",2,"没问题！第十一脚踢给经理"],["别忘了休息",1,"知道啦，经理真爱操心"]]]]},
 {id:"tt_somtam",x:[
  ["塔婷教拳馆的妹妹舂凉拌木瓜，放二十根辣椒，她哭了，哈哈",[["二十根太狠了吧！",1,"哪里狠！伊善人吃三十根很正常"],["配方也寄一份给拳馆嘛",2,"没问题！不过不要跟阿黛姨说，是塔婷家的祖传秘方"],["妹妹还好吗",1,"还好还好，喝了三瓶水，现在已经反过来糗塔婷了"]]],
  ["经理能吃辣吗",[["小意思",1,"真的！那下次塔婷舂十根辣椒的给你试试"],["一点点",1,"没关系，塔婷舂微辣的，专门为你一个人做"],["塔婷做的我就吃得下",2,"……哎哟，经理！你这样讲，塔婷都不会舂了"]]],
  ["塔婷先去早市卖凉拌木瓜，赚弟弟的学费！",[["祝你生意兴隆",1,"卖到整臼见底！"],["帮我留一份",2,"已经留好了，特别加发酵鱼！"],["好",0,"好！"]]]]},
 {id:"tt_live",x:[
  ["塔婷每天都看你们拳馆的直播，超好玩的，丹师傅真的很凶吗",[["脸凶，心很软",1,"没错！脸凶凶的，却偷偷塞点心给小朋友，塔婷在直播看到了"],["你每天都看直播啊",2,"……咦，你这样问塔婷要怎么回答，对，每天都看，满意了吧"],["真的凶，小心被罚跑拳馆一圈",1,"哈哈，哪天塔婷也去你们拳馆跑一圈看看"]]],
  ["直播有人留言说，塔婷踢得是全伊善最漂亮的",[["是真的啊",2,"……哈哈，该不会是经理自己留的吧，那个帐号名字很可疑哦"],["那个人有眼光",1,"真有眼光！塔婷去按个赞"],["别看太多留言",1,"哈哈，知道啦，不过好的留言可以看嘛"]]],
  ["下次经理要在直播里出镜哦，塔婷等着看",[["我会挥手",2,"挥吧，塔婷会挥回去……虽然经理看不到"],["我怕镜头耶",1,"不用害羞啦，经理的脸还过得去，哈哈"],["不敢保证",0,"哎唷！"]]]]},
 {id:"tt_dad",x:[
  ["今天爸爸打电话来问塔婷吃饭了没……爸爸以前从来没打过电话",[["爸爸开始敞开心了呢",2,"……塔婷也这么觉得，塔婷跟爸爸说吃了，其实还没吃，哈哈"],["那到底吃了没",1,"还没！经理问得跟爸爸一样"],["太好了呢",1,"谢啦，塔婷笑了一整天"]]],
  ["经理觉得，爸爸有一天会来看塔婷比赛吗",[["一定会来，只要塔婷继续这样踢",2,"……那塔婷会一直踢下去，踢到爸爸来看为止"],["邀爸爸来看啊",1,"对哦，塔婷邀看看……要是爸爸不来，经理替他来哦"],["不好说耶",0,"……好吧"]]],
  ["谢谢你听塔婷说，这种事塔婷只能跟你讲",[["随时都可以跟我说",2,"……哈哈，不好笑了，塔婷会害羞啦"],["随时欢迎",1,"谢啦！"],["不客气",0,"嗯"]]]]},
 {id:"tt_kick",x:[
  ["塔婷的飞踢比以前又高了一掌！再一点点就踢到灯泡了",[["别把灯泡踢破哦",1,"已经破了一颗，哈哈，不要跟我爸说"],["比火箭高了没",2,"……经理还记得火箭的事啊，塔婷好开心"],["好厉害",1,"塔婷厉害吧，再夸再夸"]]],
  ["要是塔婷在擂台上遇到珀洛伊，经理觉得谁会赢",[["比踢塔婷赢，比拳珀洛伊赢",2,"这样回答谁都不会难过，经理好聪明"],["珀洛伊啊，她是我们拳馆的",1,"哎哟！明显偏袒自己拳馆，塔婷要去跟珀洛伊告状"],["不知道",0,"回答得这么中立，不好玩啦"]]],
  ["塔婷继续去练习了，再踢一百下！",[["也帮我踢一脚",2,"第一百下踢给经理！"],["别练过头哦",1,"知道了，知道了"],["好",0,"好！"]]]]}];
CHAT.tabtim=RG_CHAT.tabtim;
/* v1.90 round 8: the South in full — Chaba's sidecar at the bus terminal, Mali's home at Chaiya and the pier at Don Sak (Mali's story), a richer visit, the letter after the cup and Chaba's chats. Southern lines are drafts for a native speaker to check. */
RG_ARRIVE.south=(G,D)=>{const top=rgTopGirl(G),mali=rgInT(G,"mali"),me=G.F[(G.region.trip||{}).fid];return [
  {n:"nar",bg:"bus_terminal",t:"开了一整夜的车，拳馆的车在天刚亮时停进客运站，出口旁只停着一辆褪色的边车机车"},
  {n:"chaba",f:"happy",l:"casual",t:"……住处在巷子里，大车进不去，坐边车，一次一个"},
  {n:"nar",t:"查芭指着边车座位，然后只看着经理一个人，什么都没解释",choice:[
    {t:"照查芭指的坐上去",fx:G2=>rgMeet(G2,"chaba",2),then:[{n:"nar",t:"查芭骑得比该有的速度还慢，一路上一句话都没说，可是每个坑洞都闪开了"}]},
    {t:"问她为什么先选我",fx:G2=>rgMeet(G2,"chaba",2),then:[{n:"chaba",f:"flustered",l:"casual",t:"……不用问，快上来"}]},
    {t:"让别人先坐",fx:G2=>rgMeet(G2,"chaba",1),then:[{n:"chaba",f:"happy",l:"casual",t:"……好吧，下一趟"},{n:"nar",t:"最后一趟，明明大家都到齐了，查芭还是回来只载经理一个人"}]}]},
  ...(top&&top.id!=="mali"?[{n:top.id,f:"pout",l:"casual",t:rgJeal(top.id,"查芭")}]:[]),
  ...rgIf(mali,[{n:"mali",f:"happy",l:"casual",with:"chaba",t:"查芭姐！第二趟让茉莉坐边车！小时候你也这样载过茉莉！"},
    {n:"chaba",f:"happy",l:"casual",t:"……还在认错人"},{n:"nar",t:"可是第二趟坐上边车的就是茉莉，而且查芭绕到海滩转了一圈，没有人叫她这么做"},
    {n:"chaba",f:"sad",l:"casual",with:"mali",t:"……茉莉，别打拳了"},{n:"mali",f:"surprised",l:"casual",t:"咦？查芭姐刚刚说什么"},{n:"chaba",f:"happy",l:"casual",t:"……没什么"},{fx:G2=>{G2.flags.cbQuit=1;}}]),
  {n:"chaba",f:"happy",l:"casual",t:`${D.name}……冠军拳重，可是腿慢……第三回合再进去`},
  {fx:G2=>{if(me)me.morale=Math.min(100,(me.morale||0)+3);}},
  {n:"nar",t:me?`${me.name}记住了查芭的建议 · 士气 +3`:"大家都记住了查芭的建议"},
  {n:"coach",t:"这孩子话真的很少……可是每个字都用得上"}];};
RG_TRIPX.surat={bg:"mali_home",steps:G=>{const mali=rgInT(G,"mali");return mali?[
  {n:"nar",t:"比赛隔天早上，茉莉要车子顺路去猜也：“茉莉家刚好在路上！”其实得绕四十公里"},
  {n:"nar",t:"到了茉莉妈妈家，三个弟弟妹妹跑出来抱住茉莉，茉莉的妈妈端来香料拌饭，摆满整张竹床"},
  {n:"npc",who:"茉莉的妈妈",t:"回来啦！先吃饭，孩子们，大家都来……咦，那个女孩怎么站在门口"},
  {n:"nar",show:[{id:"chaba",l:"casual"}],t:"查芭靠着机车站在围篱门前，不肯走进来，就算茉莉的妈妈叫了两次"},
  {n:"mali",f:"sad",l:"casual",with:"chaba",t:"查芭姐……茉莉六岁的时候，你就这样不见了，一句再见都没说，茉莉每天傍晚都在家门口等你哦"},
  {n:"chaba",f:"sad",l:"casual",t:"…"},
  {n:"nar",bg:"pier_south",t:"那天下午在敦萨码头等船时，查芭走到码头尽头，坐在茉莉旁边"},
  {n:"chaba",f:"sad",l:"casual",t:"那年哥哥的船翻了，哥哥的腿不行了，妈妈当晚就带我们搬去普吉，找医生，找工作"},
  {n:"chaba",f:"sad",l:"casual",t:"没有忘记茉莉……只是不知道怎么说，越久，越说不出口"},
  ...(G.flags.cbQuit?[{n:"chaba",f:"sad",l:"casual",with:"mali",t:"叫你别打拳……查芭每天看着坐轮椅的哥哥，不想看到茉莉变成那样"},
   {n:"mali",f:"sad",l:"casual",with:"chaba",t:"茉莉打拳是因为想打，就跟查芭姐现在也还在打一样"},{n:"chaba",f:"flustered",l:"casual",t:"……好吧，那不准受伤"}]:[]),
  {n:"mali",f:"sad",l:"casual",with:"chaba",t:"……姐姐为什么不寄封信来，那时候茉莉已经识字了",choice:[
    {t:"“现在还不晚，你们两个都是”",fx:G2=>{add(G2,"mali","bond",2);rgMeet(G2,"chaba",1);},then:[{n:"chaba",f:"flustered",l:"casual",t:"……不晚"}]},
    {t:"安静，让她们俩自己聊",fx:G2=>{add(G2,"mali","bond",1);rgMeet(G2,"chaba",2);},then:[{n:"nar",t:"经理退到远处站着，好一段时间，只有海浪拍打码头柱子的声音代替话语"}]}]},
  {n:"chaba",f:"flustered",l:"casual",t:"……写了，十一封，一封都没寄，还在抽屉里"},
  {n:"mali",f:"surprised",l:"casual",t:"十一封？！……查芭姐，全部寄给茉莉！不准再收着了！"},
  {n:"nar",t:"茉莉又哭又笑，查芭抬手摸了摸茉莉的头两下，就像茉莉还小的时候"},
  {n:"chaba",f:"happy",l:"casual",t:"……长大了，茉莉，爱哭还是一样"},
  {n:"mali",f:"happy",l:"casual",t:"不爱哭了！……就一点点"},
  {fx:G2=>{add(G2,"mali","bond",2);const m=G2.F.mali;if(m)m.morale=Math.min(100,(m.morale||0)+5);rgMeet(G2,"chaba",2);G2.flags.chabaMali=1;}},
  {n:"nar",t:"茉莉 士气 +5 · 茉莉和查芭和好了"}]
 :[{n:"nar",bg:"pier_south",t:"回去之前，查芭带经理坐到敦萨码头的尽头，等最后一班渡轮"},
  {n:"chaba",f:"sad",l:"casual",t:"……小时候，猜也隔壁家有个妹妹，很爱哭，搬家时没说再见"},
  {n:"chaba",f:"happy",l:"casual",t:"现在大概长大了……大概在哪里打拳吧"},
  {fx:G2=>rgMeet(G2,"chaba",2)}];}};
RG_POST.south="经理\n\n跟那伽说了，叫他们撤掉用哥哥的事拍的广告\n\n撤了\n\n哥哥要谢谢诗里猜拳馆，他说坐着轮椅在擂台边看的那天，是船翻了以后最好的一天\n\n奖杯在经理那里了，好好照顾\n\n— 查芭\n\nP.S. 十一封信都寄给茉莉了";
RG_CHAT.chaba=[
 {id:"cb_sea",x:[
  ["……今天浪高",[["出海要小心哦",2,"……不出海，在家，在想……算了"],["在沙滩练跑吗",1,"跑了，十圈"],["嗯",0,"…"]]],
  ["哥哥叫我传讯息的",[["你哥哥真好",1,"……他自己说的，不是我"],["很高兴你传讯息来",2,"……知道了"],["有什么事吗",0,"没事"]]],
  ["去练习了",[["去吧，再传讯息给我哦",2,"……嗯"],["加油！",1,"嗯"],["好",0,"…"]]]]},
 {id:"cb_bro",x:[
  ["哥哥能站十秒了，今天",[["太棒了！帮我跟他说",2,"说了，哥哥哭了……我也是，一点点"],["越来越好了呢",1,"……嗯，医生也这么说"],["才十秒啊",0,"……十秒很久"]]],
  ["哥哥想来看诗里猜拳馆",[["随时都可以来，我做好坡道等他",2,"……坡道，跟哥哥说，他一定会高兴"],["欢迎欢迎",1,"嗯，谢啦"],["很远吧",0,"……知道"]]],
  ["谢谢，经理",[["不用谢啦",1,"……还是谢谢"],["查芭也常常传讯息来嘛",2,"……试试看"],["不客气",0,"嗯"]]]]},
 {id:"cb_food",x:[
  ["吃过鱼肠咖喱了吗",[["还没吃过",1,"……从来没吃过？来普吉，带你去"],["对我来说太辣了",1,"弱"],["也寄一点来拳馆嘛",2,"……寄了，两罐，明天到"]]],
  ["家门口的古早咖啡店，热茶最好喝",[["好想一起去坐坐",2,"……有一个空位，在我旁边"],["早上喝热茶不错",1,"嗯，每天早上"],["我比较喜欢咖啡",0,"……知道了"]]],
  ["饿了，先去吃",[["多吃一点哦",1,"嗯"],["拍张照给我看",2,"……（传来一张海南鸡饭的照片，没有文字）"],["好",0,"…"]]]]},
 {id:"cb_mali",x:[
  ["茉莉一天传二十则讯息来",[["你有回吗",1,"有……一天一则"],["茉莉等了你十几年耶",2,"……知道，会多回，变两则"],["会不会太多？",0,"……不多"]]],
  ["茉莉打得好很多了，经理教得好",[["是茉莉自己厉害",2,"……说的一样，跟茉莉讲经理的话一样"],["是丹师傅教的",1,"丹师傅也是"],["谢谢夸奖",0,"嗯"]]],
  ["茉莉拜托你了",[["我一直都有照顾她",2,"……相信"],["查芭也自己来看看啊",1,"……会来"],["茉莉长大了",0,"……还是小孩"]]]]},
 {id:"cb_naka",x:[
  ["那伽又寄合约来了",[["先别签，让琳看看",2,"……寄给琳了，画了十二处红线"],["钱多吗",0,"……不在乎钱"],["不想签就不用签",1,"不签"]]],
  ["格立先生一直笑……不喜欢",[["一直笑的人最可怕",2,"……经理也这样想"],["他人也不错啊",0,"……不是"],["小心点哦",1,"有在小心"]]],
  ["……跟经理聊完，就睡得着",[["那每天晚上都传来吧",2,"……知道了"],["真是好梦",1,"嗯，晚安"],["快睡吧",0,"…"]]]]}];
CHAT.chaba=RG_CHAT.chaba;
/* v1.90 round 9: the Central Plains in full — Alicia's live stream on the first trip, Lopburi's monkeys, the draft Naka League contract (Rin's story) at Suphan, a richer visit, her post after the cup and Alicia's chats. */
RG_ARRIVE.central=(G,D)=>{const rin=rgInT(G,"rin"),me=G.F[(G.region.trip||{}).fid];G.region.alClip=1; /* v1.91.274 (Man): Mr. Krit's cut clip — she starts out set against Sirichai */
 const A=rgLine("alicia");return [
  {n:"nar",bg:"camp_hanuman",t:`在前往${D.name}的路上，拳馆的车在华富里哈努曼拳馆前被拦了下来，环形灯和自拍棒上的镜头都架好了，却没有开直播`},
  A("pout","是诗里猜拳馆吧，我是哈努曼拳馆的艾丽西亚，不用下车，我不会讲很久"),
  {n:"npc",who:"吉先生 私人经纪人",img:"krit",t:"艾丽西亚可是全国女子泰拳的门面，贵拳馆经理说过的那句话，她没办法当没听到"},
  A("pout","我看过你的访问影片了，就是那句：“女拳手能卖，是靠脸蛋”"),
  A("angry","我这辈子一直被人这样说，没想到会从女子拳馆经理的口中听到",{choice:[
    {t:"“那句话还没说完”",fx:G2=>rgMeet(G2,"alicia",1),then:[A("pout","影片不会说谎，我看到你亲口说的")]},
    {t:"“可以让我看看影片吗”",fx:G2=>rgMeet(G2,"alicia",1),then:[{n:"nar",t:"影片长六秒，从句子中间剪进去，在说完之前就切掉了"},A("pout","六秒就够了")]},
    {t:"不反驳，听她说完",fx:G2=>rgMeet(G2,"alicia",2),then:[A("pout","……至少你听完了")]}]}),
  ...rgIf(rin,[{n:"rin",f:"pout",l:"casual",with:"alicia",t:"这支影片六秒，那场访问有十四分钟，我记得，因为我也在那个房间里"},
    A("pout","……你是这间拳馆的人，当然会这么说")]),
  A("angry","我会在中部每一座擂台赢过你们拳馆，让观众看到，女子泰拳不是拿来卖的"),
  A("pout","……这个府的冠军以前在我们拳馆练过，直拳厉害，可是不喜欢挨低踢，我不是在帮你，只是不想看到谁因为不知道而输"),
  {fx:G2=>{if(me)me.morale=Math.min(100,(me.morale||0)+3);}},
  {n:"nar",t:me?`${me.name}记住了艾丽西亚的建议 · 士气 +3`:"大家都记住了艾丽西亚的建议"},
  {n:"coach",t:"这孩子生我们的气，却还是给我们指路……我看她心肠不坏，倒是有人喂了她错的东西"}];};
RG_TRIPX.lopburi={bg:"lopburi_monkeys",steps:G=>{const top=rgTopGirl(G),fah=rgInT(G,"fah");return [
  {n:"nar",t:"那天傍晚，全馆顺路去三峰塔买伴手礼，还没下车，一大群猴子就跳上车顶，有十几只"},
  {n:"nar",t:"最大的那只猴子整袋抢走伴手礼点心，坐在电线杆上当着大家的面拆来吃"},
  fah?{n:"fah",f:"angry",l:"casual",t:"喂！那是珐的点心！现在就下来，不然珐把你从杆子上踢下来！"}:{n:"coach",t:"别去抢，等一下它再叫五十只来"},
  {n:"nar",t:"另一只猴子拿了晾在车后的手带，像拳手一样缠在头上，对着大家摆出防守架势"},
  ...(fah?[{n:"fah",f:"surprised",l:"casual",t:"它的防守比馆里新来的还好"}]:[]),
  ...(top?[{n:top.id,f:"happy",l:"casual",t:"先拍照！这支影片一定要放上拳馆粉丝页！"}]:[]),
  {n:"coach",t:"算了……明年再来要手带，它大概已经当上华富里冠军了"},
  {fx:G2=>{for(const f of roadRiders(G2))f.morale=Math.min(100,(f.morale||0)+2);}},
  {n:"nar",t:"大家笑到肚子痛 · 全员士气 +2 · 少了一副手带"}];}};
RG_TRIPX.suphan={bg:"hotel_room",steps:G=>{const rin=rgInT(G,"rin");return rin?[
  {n:"nar",t:"晚上十点，有人敲房门，艾丽西亚站在门口，戴着连帽衣的帽子，手里拿着厚厚的资料夹"},
  {n:"alicia",f:"sad",l:"casual",t:"抱歉这么晚来……可以借一下琳吗，一小时就好"},
  {n:"alicia",f:"sad",l:"casual",with:"rin",t:"这是那伽联赛的合约草案，我的经纪人说非常好，叫我这星期内签，你很会读合约对吧，帮我看看"},
  {n:"rin",f:"happy",l:"casual",t:"好的，请给我红笔和一杯咖啡"},
  {n:"nar",t:"一小时变成三小时，四十页纸摊满整张床，琳画了二十三处红线"},
  {n:"rin",f:"sad",l:"casual",t:"第9条，拳手影像与内容的收入，公司拿百分之七十，拳手拿百分之三十，合约期间都是"},
  {n:"rin",f:"sad",l:"casual",t:"第21条，合约期十年，自动续约，要解约的话，得付相当于过去三年收入的违约金"},
  {n:"rin",f:"sad",l:"casual",t:"还有第14.3条……跟绿信封里的一字不差，比赛数据、影像、声音，永远归关联公司所有"},
  {n:"alicia",f:"sad",l:"casual",t:"……百分之三十，十年，永远，我的经纪人说这是“业界标准”"},
  {n:"rin",f:"happy",l:"casual",t:"数字我看得懂，可是我不知道业界是不是真的这样签，你比我清楚"},
  {n:"alicia",f:"happy",l:"casual",t:"……没有人这样签的，好拳馆至少给拳手一半，而且没有人敢在运动员合约里写“永远”两个字"},
  {n:"nar",t:"艾丽西亚从琳手上拿过红笔，亲手把第9条、第21条和第14.3条又圈了一次",choice:[
    {t:"“你们两个加起来，就是全国最会读合约的了”",fx:G2=>{add(G2,"rin","bond",2);rgMeet(G2,"alicia",1);},then:[{n:"rin",f:"flustered",l:"casual",t:"……资料还不足以下这个结论，不过我不反驳"}]},
    {t:"“艾丽西亚，接下来要怎么处理”",fx:G2=>{rgMeet(G2,"alicia",2);add(G2,"rin","bond",1);},then:[{n:"alicia",f:"happy",l:"casual",t:"就带着这些红笔痕迹寄回去，还有……可能得找新的经纪人了"}]}]},
  {n:"alicia",f:"flustered",l:"casual",with:"rin",t:"琳……谢谢你，我从来没有这么聪明的朋友，我身边的人都只在点阅数上聪明"},
  {n:"rin",f:"flustered",l:"casual",t:"朋友……已记录"},
  {fx:G2=>{add(G2,"rin","bond",2);const r=G2.F.rin;if(r)r.morale=Math.min(100,(r.morale||0)+5);rgMeet(G2,"alicia",2);G2.flags.rinAlicia=1;}},
  {n:"nar",t:"琳 士气 +5 · 琳和艾丽西亚成为朋友"}]
 :[{n:"nar",t:"晚上十点，艾丽西亚来敲房门，手里拿着厚厚的合约资料夹"},
  {n:"alicia",f:"sad",l:"casual",t:"是那伽联赛的合约，经纪人叫我这星期内签……你可以帮我把第14.3条念出来吗，我自己读，手会抖"},
  {n:"nar",t:"经理慢慢念出声，跟绿信封里的那句一字不差，艾丽西亚静静合上资料夹"},
  {n:"alicia",f:"happy",l:"casual",t:"……谢谢你，我知道该怎么处理它了"},
  {fx:G2=>rgMeet(G2,"alicia",2)}];}};
RG_POST.central="通知：艾丽西亚（@alicia.hanuman）发布了新贴文\n\n“谢谢大家为中部冠军争夺战加油，奖杯已经到诗里猜拳馆了，他们的每一拳都配得上它\n\n有传言说我跟新联赛签约了，我在这里直接回答：我还没有跟任何人签约\n\n而且，凡是写着‘永远’的东西，我都不会签”\n\n— 一小时内 48,000 个赞\n\n接着又来了一则私讯：“看到贴文了吧……不用回，只是想让你比别人先看到”";
RG_CHAT.alicia=[
 {id:"al_live",x:[
  ["昨晚的直播有两万人看，可是一半的留言都在问：“诗里猜的经理在哪里”",[["跟他们说我在工作",1,"……说了，观众狂按失望"],["那下次直播邀请我啊",2,"不行！……不然观众会以为我们……不行不行"],["别管留言了",0,"不能不管，那是我的工作"]]],
  ["赞助商团队要我一天对着镜头笑三小时",[["一定很累，休息一下吧",2,"……你是第一个叫我休息，而不是叫我再笑一点的人"],["你笑起来本来就很美",1,"我知道……不过谢谢"],["工作就是工作",0,"……对，工作就是工作"]]],
  ["我先去练习，是真的练习，不是练习拍影片",[["好好练",1,"当然"],["也传真的练习影片给我看啊",2,"……没有人看过的影片，只传给你一个人哦"],["好",0,"拜拜"]]]]},
 {id:"al_rin",x:[
  ["琳寄来我的出拳分析表，十七页",[["琳很喜欢你，才会做到这种程度",2,"……真的吗，那我十七页全部都读"],["读得完吗",1,"读了两页，剩下的打电话问琳"],["会不会太多？",0,"琳说这是精简版"]]],
  ["我约琳去吃自助餐，她每盘都数卡路里",[["那就是琳",1,"对啊，而且她还吃得比我多"],["你们俩很合得来",2,"……我从来没有过不在乎点阅数的朋友，很自在"],["那好吃吗",0,"好吃"]]],
  ["别跟琳说我告诉你哦",[["绝对不说",1,"说好了哦"],["来不及了，琳什么都知道",2,"……也是，琳大概从一开始就算好了"],["已经说了",0,"经理！！"]]]]},
 {id:"al_hanuman",x:[
  ["哈努曼拳馆每天都有猴子来偷拳套，今天整副都拿走了",[["华富里的猴子也偷过我们的手带",2,"哈哈，那现在那群猴子大概可以自己开拳馆了"],["拳馆叫哈努曼，也是应该的",1,"……好笑，我真的笑出声了"],["怎么不赶走",0,"赶不走，这里的猴子是城市的主人"]]],
  ["我们拳馆的“哈努曼献戒”，师傅说我做得是十年来最漂亮的",[["又漂亮又有力",2,"……你有说到“有力”，我会记住的"],["师傅有眼光",1,"师傅有眼光"],["光漂亮赢不了哦",0,"……我知道，不用强调"]]],
  ["有空也来哈努曼拳馆嘛，我带你逛……只是以主人的身份",[["我当然去",2,"……我不会跟团队说，这样就没有镜头了"],["可以带全馆去吗",1,"可以啊，不过猴子一定会喜欢你胜过我"],["有空的话",0,"……知道了"]]]]},
 {id:"al_mgr",x:[
  ["我把经纪人开除了，就是叫我签那伽联赛合约的那个",[["你决定得对",2,"……我很怕，不过听你这样说就好多了"],["那以后谁来管你的工作",1,"现在我自己来，合约由琳帮忙看"],["你很有勇气",1,"我就说吧！"]]],
  ["……诗里猜拳馆的经理，也照顾别馆的拳手吗，随口问问",[["如果是你，随时欢迎",2,"……只是随口问问！别误会！……不过我记住了"],["我们拳馆很小哦",1,"是赢得了我的小拳馆"],["不接受",0,"……只是随口问的"]]],
  ["把我问的话忘掉哦！",[["已经忘不掉了",2,"……那记着也可以"],["好，忘了",0,"……忘得真快啊"],["忘了，不过记下来了",1,"经理！"]]]]},
 {id:"al_night",x:[
  ["今晚我没直播，一个人坐在水边看萤火虫",[["好像坐船那晚",2,"……你还记得，我以为只有我记得"],["不直播也很好",1,"对啊，好安静"],["小心蚊子",1,"擦防蚊液了，哈哈"]]],
  ["如果有一天没有人看我的直播了，你还会看吗",[["当然会看，就算只剩我一个观众",2,"……一个观众就够了"],["观众不会不见的",1,"你在闪躲，不过还是谢谢"],["不知道",0,"……会不会太直接了"]]],
  ["我去睡了，不要用贴图回哦，这样我就不用再回",[["（传贴图）",1,"……回了，满意了吧（爱心贴图）"],["真是好梦",2,"……晚安，经理"],["好",0,"晚安"]]]]}];
CHAT.alicia=RG_CHAT.alicia;
/* v1.91.135 (Man): chats that only open once she has moved into the camp; the old problem chats close once that problem is behind her */
{const J=G=>!!(G.region&&G.region.joined),inJ=c=>G=>!!(J(G)&&G.region.joined[c]),notJ=c=>G=>!inJ(c)(G),L=c=>G=>!!(inJ(c)(G)&&G.region.lov&&G.region.lov[c]!=null);
for(const [c,id] of [["baibua","bb_vector"],["chaba","cb_naka"],["alicia","al_mgr"]]){const t=(RG_CHAT[c]||[]).find(x=>x.id===id);if(t)t.when=notJ(c);}
{const t=RG_CHAT.alicia.find(x=>x.id==="al_mgr");if(t){const w=t.when;t.when=G=>w(G)&&rgKritOut(G);}} /* v1.91.275: "I fired my manager" only once she has */
const ADD={
 baibua:[
  {id:"bb_j_room",when:inJ("baibua"),x:[
   ["我在拳馆的房间朝着素贴山，每天早上醒来都看得到山上的寺庙",[["那间是特地选给你的",2,"……真的吗，我还以为是巧合"],["喜欢吗",1,"喜欢，像另一个家"],["等一下帮你装窗帘",1,"不用，我喜欢早晨的光"]]],
   ["卡蒂从五点就来敲我房门，邀我去跑步",[["跟卡蒂去跑吧，会更要好的",2,"嗯，跟卡蒂跑步很好玩，不过她跑得好快"],["五点会不会太早",1,"在家里我每天四点半就起床了，嘻嘻"],["我叫卡蒂轻一点",0,"没关系，我不介意"]]],
   ["谢谢你，特地到他绍来接我",[["接几次都可以",2,"……经理老是这样讲，我会害羞到没办法练习哦"],["欢迎来到诗里猜拳馆",1,"好！我会让拳馆以我为傲"],["不用谢啦",1,"该道谢的是我"]]]]},
  {id:"bb_j_spa",when:inJ("baibua"),x:[
   ["妈妈传来水疗馆的照片，每间房都坐满客人",[["因为拜布守住了它",2,"是经理和全馆一起帮忙的，我一个人做不到"],["替你妈妈高兴",1,"妈妈也要我跟经理说谢谢"],["哪天放假去按摩好了",2,"随时来，我亲自帮你按，不收钱"]]],
   ["现在没有人来捣乱了，我这一年来第一次睡得那么熟",[["你也该好好休息了",2,"……嗯，谢谢你"],["要是又有人来，跟我说",2,"我会第一个告诉经理"],["那就好",1,"那只 "]]],
   ["今晚我煮咖喱面给全馆吃哦",[["是那家秘密小店的咖喱面吗",2,"一样的配方！我去跟老板娘要来的"],["我帮忙切洋葱",2,"好！六点到厨房来哦"],["等不及了",1,"好！"]]]]},
  {id:"bb_j_miss",when:L("baibua"),x:[
   ["经理明明就住隔壁，我还是会打字给你",[["随时都可以传",2,"……嗯，比起说话，我比较喜欢打字，这样脸红就看不见"],["出来房门口聊也可以啊",2,"不要啦！卡蒂坐在那里"],["我也是同样的心情",2,"……我又没说想你，不过是啦"]]],
   ["明天我要比赛，给我一点鼓励",[["莲花开了就一定会赢",2,"嘻嘻，用我的招式名来鼓励我吗，很有效哦"],["打得开心，别受伤哦",2,"好，我会完完整整地回来"],["加油！",1,"好！"]]],
   ["晚安……小莲去睡了",[["晚安，小莲",2,"……睡前这样叫，我会睡不着的"],["明天早上见",1,"嗯，在训练场哦"],["也要梦到我哦",2,"都说了我会睡不着啦！"]]]]}],
 tabtim:[
  {id:"tt_j_camp",when:inJ("tabtim"),x:[
   ["经理！我把妈妈的丝绸贴满整个房间了，是全馆最漂亮的房间！",[["让我去看看",2,"来啊！房间收好了……差不多收好了"],["比珀洛伊的房间漂亮吗",2,"当然！不要跟珀洛伊说哦，哈哈"],["别贴太多，小心失火",0,"丝绸没那么容易烧啦！……大概"]]],
   ["珀洛伊教我用勾拳了，说光会踢不够",[["珀洛伊和塔婷，两个呵叻人称霸拳馆了",2,"对！呵叻队！"],["听珀洛伊的没错",1,"有在听啦，虽然有点凶"],["不过你的踢腿本来就很好了",1,"对嘛！我也这么想，哈哈"]]],
   ["住在这间拳馆比我想的还好玩，谢啦",[["很高兴塔婷来了",2,"我也很高兴来了！真的好玩"],["拳馆热闹好多",1,"哈哈，因为我来了嘛！"],["我都还没做什么呢",1,"你做很多了，只是自己不知道"]]]]},
  {id:"tt_j_nil",when:inJ("tabtim"),x:[
   ["宁哥传了一个贴图给我！一个耶，经理！",[["踏出第一步了",2,"对！是橘猫的图……他还记得我叫橘猫"],["快回他啊",2,"回了！回了十个贴图，哈哈"],["只是个贴图嘛",0,"经理不懂啦！对宁哥来说，这已经非常多了"]]],
   ["碧哥问放假可不可以来拳馆玩",[["来啊，非常欢迎",2,"耶！我跟他说，带他去吃拳馆门口的凉拌木瓜"],["叫他也来一起练习",2,"哇，碧哥一定会喜欢"],["先问卡蒂",0,"为什么要问卡蒂啊，哈哈，好啦"]]],
   ["我希望有一天，我们三兄妹能再站上同一座擂台",[["那天会来的",2,"……谢谢你，我相信你"],["我一定会在擂台边加油",2,"要坐第一排哦！"],["得先等宁哥离开那伽联赛",1,"嗯……我知道，不过我可以等"]]]]},
  {id:"tt_j_love",when:L("tabtim"),x:[
   ["经理！昨晚直播有人问你有没有对象，我帮你回答了！",[["你怎么回答？",2,"我说有了！对象超会踢，哈哈，就是我啦"],["别乱回答啦",1,"我只回答有而已！……外加笑得很灿烂"],["塔婷就是塔婷",2,"就是我啊！"]]],
   ["今晚满月哦，要不要跟我到拳馆门口看",[["现在就去",2,"快来！我还带了芒果糯米饭"],["等我忙完",1,"好，我等你，不过别太久哦"],["已经想睡了",0,"不行！月亮不等人哦！"]]],
   ["晚安……不准梦到别人哦",[["只梦到橘猫",2,"哈哈，很好！晚安"],["别威胁我啦",1,"没有威胁！只是提醒，哈哈"],["晚安",1,"晚安！"]]]]}],
 alicia:[
  {id:"al_j_camp",when:inJ("alicia"),x:[
   ["Morning. 我房间没冷气，可是有窗户……没关系，I'll live.",[["我帮你装冷气",1,"No no. 我想试试真正像拳手一样生活一次"],["那扇窗看日出很漂亮哦",2,"……真的，今天早上我醒来看了，好久没看到这样的了"],["受得了吗",1,"I'm tougher than I look."]]],
   ["Rin 帮我做了练习表，还有图表，Who does that?",[["琳啊",2,"Ha. Fair. 表格也做得很好，比我以前拳馆的还好"],["照琳的做就对了",1,"Already am. 她比韩国的训练师还凶"],["别让琳知道你在抱怨",1,"My lips are sealed."]]],
   ["这里没有人叫我要笑，It's… weird. In a good way.",[["想笑的时候再笑就好",2,"……Thank you. 那正是我一直想要的"],["不过你笑起来很美",1,"Don't push it. ……谢谢"],["这里不是经纪公司",2,"Yeah. 这里是拳馆，I love it."]]]]},
  {id:"al_j_song",when:inJ("alicia"),x:[
   ["我写好半段歌了，不是别人写给我的，是我自己写的",[["可以听吗",2,"Not yet. 写完你是第一个听到的，Promise."],["关于什么的",1,"关于一个逃出来当拳手的人……Too obvious?"],["好厉害",1,"Thanks. 你都还没听呢，哈"]]],
   ["唱片公司打电话来，说如果我想回去，有演唱会等着",[["你想回去吗",2,"……不是现在，现在我想打完这个赛季"],["两样都可以做啊",2,"Boxing and music. Why not both? 你讲得跟梅贝尔一样，哈"],["继续留在拳馆吧",1,"I'm staying. Don't worry."]]],
   ["粉丝开始传我戴蒙空的照片来了，不再是演唱会的照片",[["真正的粉丝到哪里都会跟来",2,"……Yeah. 他们一直都在我身边，我很幸运"],["蒙空很适合艾丽西亚",2,"I know, right? 哈哈"],["那就好",1,"Mm."]]]]},
  {id:"al_j_love",when:L("alicia"),x:[
   ["抱歉这么晚传讯息，我睡不着，只是想跟你聊聊",[["随时都可以聊",2,"……That's dangerous. 我会每天晚上都传哦"],["怎么了吗",2,"Nothing's wrong. That's the weird part. 一切都太好了"],["明天还有晨练哦",0,"Fine, fine. Good night, coach."]]],
   ["歌写完了，歌名就是这间拳馆的名字，Don't laugh.",[["我不笑，我很感动",2,"……Okay. 今晚唱给你一个人听哦"],["唱给全馆听嘛",1,"Maybe later. 第一个一定要是你"],["拳馆的名字也能当歌名啊",1,"I can do anything. 你知道的"]]],
   ["Good night. ……你知道吗，在没有人看的时候还在我身边的人，才是最重要的人",[["我会一直在这里",2,"I know. That's why it's you."],["晚安，艾丽西亚",1,"Good night."],["看直播的三十万人也算吧",0,"Ha. 不算"]]]]}],
 chaba:[
  {id:"cb_j_camp",when:inJ("chaba"),x:[
   ["房间在茉莉隔壁，茉莉整晚都在讲话",[["你们感情真好",2,"……嗯，从小就好，不是在怪她，只是很困"],["要换房间吗",0,"不，不用"],["至少不寂寞",2,"……真的，不寂寞"]]],
   ["没有海，不过有滨河也行",[["放假带你去看河",2,"……走"],["想念大海吗",2,"每天都想，不过没关系"],["清迈很冷吧",1,"冷，我穿了三层"]]],
   ["谢谢，让我来",[["欢迎，查芭",2,"……嗯"],["全馆都很高兴",2,"我到的时候茉莉哭了……我也差一点"],["不用谢",1,"要谢"]]]]},
  {id:"cb_j_bro",when:inJ("chaba"),x:[
   ["哥哥传照片来，他能上船了，腿没抖",[["替你哥哥高兴",2,"……我也高兴，哭了一点点，不能跟别人说"],["邀哥哥来拳馆啊",2,"哥哥说等退潮就来……好开心"],["查芭帮了哥哥很多",1,"不是我，是哥哥自己做到的"]]],
   ["已经没有人跟着我家的船了，码头很安静",[["因为查芭抗争了",2,"……因为不是一个人抗争"],["要是又有人来，跟我说",2,"说"],["那就好",1,"嗯"]]],
   ["我学会新绳结了，要教你吗",[["教我",2,"来训练场，带绳子来"],["什么结",1,"不会松的结，暴风雨来了也不会松"],["改天",0,"……嗯"]]]]},
  {id:"cb_j_love",when:L("chaba"),x:[
   ["睡了没",[["还没，在等查芭传讯息",2,"……又没叫你等……你在等吗"],["正要睡",1,"嗯，睡吧"],["怎么了",1,"没什么，只是问问"]]],
   ["今天练得很累，可是看到你的脸就不累了",[["你也会讲这种话啊",2,"……删不掉了，忘掉"],["每天都见得到面啊",2,"那就每天都不累"],["去休息吧",1,"嗯"]]],
   ["晚安，我的人",[["晚安，查芭",2,"……打得好"],["我是你的人吗",2,"对，绑好结了，不会松"],["晚安",1,"嗯"]]]]}]};
for(const c in ADD){RG_CHAT[c]=RG_CHAT[c]||[];for(const t of ADD[c])if(!RG_CHAT[c].some(x=>x.id===t.id))RG_CHAT[c].push(t);if(typeof CHAT!=="undefined")CHAT[c]=RG_CHAT[c];}}

/* ---------- v1.90 limit break: a fighter with every stat at 20 (Lv.20+) leaves camp for two weeks of training and comes back with a ceiling of 25 ---------- */
const LB_CAP=25;
const lbFull=f=>!!f&&ATTRS.every(([k])=>f.a[k]>=19.95);
const LB_COST=150000; /* v1.91.26 (Man): limit-break training should cost a lot */
function lbBlock(G,f){if(!G.region)return "四地区冠军赛的剧情还没开放";if(stCap(f)>=LB_CAP)return "已经突破极限";if(!lbFull(f))return "所有能力值都要满 20";
  if((f.lvl||1)<20)return "需要 Lv.20 以上";if(isAway(G,f.id))return "还不在拳馆";if(f.injury)return "先等伤好";
  if(G.bookings.some(b=>(b.a===f.id||b.b===f.id)&&b.week>=G.week&&b.week<=G.week+2))return "2 周内有比赛，请先取消或打完";
  const T=G.region.trip;if(T&&T.abs!=null&&T.abs-absWeek(G)<=2)return "2 周内全馆有地区行程";if(G.cash<LB_COST)return `金钱不足 · 需要 ${fmt(LB_COST)}`;return "";}
function lbCardHTML(f){if(!G.region||f.camp!=="player")return "";
  if(isAway(G,f.id)&&f.lbTrip)return `<div class="lbcard"><h4>✦ 修行中</h4><p class="meta">${esc(f.name)}回拳馆还有 ${awayLeft(G,f.id)} 周 · 不练习，不接比赛</p></div>`;
  if(stCap(f)>=LB_CAP||!lbFull(f))return "";const why=lbBlock(G,f);
  return `<div class="lbcard"><h4>✦ 突破极限</h4><p class="meta">所有能力值已满 20 · 离馆修行 2 周（不练习，不接比赛），之后能力值上限会提升为 ${LB_CAP}</p>
    <p class="meta">师傅谢礼、住宿、伙食、交通，合计 <b class="goldt">${fmt(LB_COST)}</b></p>
    <p class="meta">超过 20 的部分成长较慢，需要长时间练习</p>${why?`<p class="meta redt">${why}</p>`:""}<button class="btn primary" data-act="lbgo" data-v="${f.id}" ${why?"disabled":""}>送去修行 ▸</button></div>`;}
const LB_GO={
 kati:[{n:"coach",t:"卡蒂，能力全满了，在拳馆继续练也只能维持"},{n:"coach",t:"我认识一位老和尚，在翁贵那边山上的寺庙，他年轻时跟猜爷爷打过，你去跟他住两个星期"},
  {n:"kati",f:"sad",t:"两个星期……我从来没有离开拳馆那么久过"}],
 mali:[{n:"coach",t:"茉莉，能力全满了，猜也有位老拳师，现在还在教传统的三宫步"},{n:"mali",f:"happy",t:"回猜也吗～阿嬷一定很高兴，不过茉莉会想念大家的！"}],
 rin:[{n:"coach",t:"琳，你的数字到顶了，照老方法练不会再上升"},{n:"rin",f:"happy",t:"我知道，而且已经计划好了，曼谷两个星期，就在我十九岁被击倒的那间拳馆"},
  {n:"rin",f:"sad",t:"我要再次站上同一座擂台……那是我唯一还没解开的变数"}],
 ploy:[{n:"coach",t:"珀洛伊，能力全满了，要不要回呵叻两个星期，我打电话跟你爸爸谈过了"},{n:"ploy",f:"sad",t:"我没有想回去啦……不过爸爸每个星期都打电话来问，孩子还跑得上山吗"}],
 fah:[{n:"coach",t:"珐，能力全满了，想去哪里练两个星期吗"},{n:"fah",f:"happy",t:"因他农山！珐每天早上都要跑上山顶，绝对没有人追得上！"}]};
const LB_BACK={
 kati:[{n:"nar",t:"两个星期后，卡蒂在天未亮时走回拳馆，皮肤晒黑了，手上缠着旧旧的白布"},{n:"kati",f:"happy",t:"老和尚叫我每天挑水上山一百趟，一天都没打过沙包"},
  {n:"kati",f:"sad",t:"最后一天他说，猜爷爷不是没把我教完，是把最后一招留给我自己去找"},{n:"coach",t:"那找到了吗"},{n:"kati",f:"happy",t:"还没，不过我知道它不在二十那里了"}],
 mali:[{n:"nar",t:"茉莉带着一个大保丽龙箱回来，阿嬷做了米线配鱼肠咖喱，让她带给全馆"},{n:"mali",f:"happy",t:"老师傅叫茉莉每天在田埂上走三宫步，到最后一天，一次都没有掉进泥巴里哦～"},
  {n:"mali",f:"happy",t:"现在茉莉不用想就能走近对手了，腿自己会走！"}],
 rin:[{n:"nar",t:"琳带着一本新笔记本回来，每一页都是空白"},{n:"rin",f:"happy",t:"我站上同一座擂台了，这次什么都没有数，只是打"},
  {n:"rin",f:"flustered",t:"实验结果：恐惧减少约百分之九十……剩下的百分之十，我会留着提醒自己"}],
 ploy:[{n:"nar",t:"珀洛伊穿着新跑鞋回来，旧的在山上跑坏了"},{n:"ploy",f:"happy",t:"爸爸每天帮我计时跑上山，最后一天，我破了爸爸年轻时的纪录"},
  {n:"ploy",f:"flustered",t:"爸爸没有夸我……只是把板子上自己的名字擦掉，写上我的名字"}],
 fah:[{n:"nar",t:"珐带着十包高山咖啡回来"},{n:"fah",f:"happy",t:"珐跑上山顶十四趟！最后一趟一个人看了日出"},
  {n:"fah",f:"flustered",t:"……然后好想念拳馆，不准跟别人说"},{n:"fah",f:"happy",t:"这咖啡是给大家的！你要付我钱哦！"}]};
const lbGo=(f)=>LB_GO[f.id]||[{n:"coach",t:`${f.name}，能力全满了，我会送你去认识的老拳师那里练两个星期`}];
const lbBack=(f)=>LB_BACK[f.id]||[{n:"nar",t:`${f.name}结束两个星期的修行回来，眼神比以前更沉稳`},{n:"coach",t:"不用说，我看你走路的样子就知道了"}];
function lbStart(G,id){const f=G.F[id];if(!f||lbBlock(G,f))return;const who=LB_GO[id]?id:"coach";
  playScene([...lbGo(f).map(x=>({l:"casual",...x})),{n:"nar",t:`要送${f.name}去修行 2 周吗？`,choice:[
    {t:`去吧，拳馆可以等 (${fmt(LB_COST)})`,fx:G2=>{if(G2.cash<LB_COST)return;G2.cash-=LB_COST;sendAway(G2,id,2,"train");G2.F[id].lbTrip=1;G2.log.push(`${f.name}离馆修行 2 周 · 支付 ${fmt(LB_COST)}`);},then:[{n:who==="coach"?"coach":id,f:"happy",l:"casual",t:"那两个星期后见！"}]},
    {t:"先不要",then:[{n:"coach",t:"好，我不急，准备好了再跟我说"}]}]}],()=>{save();render();},{bg:"camp",look:"casual"});}
/* weekly: the homecoming, else the first time someone hits the ceiling Kru Daeng points it out */
function lbWeek(G,done){const R=roster(G).concat(Object.values(G.F).filter(f=>f.lbTrip&&f.camp==="player"&&!roster(G).includes(f)));
  const back=R.find(f=>f.lbTrip&&!isAway(G,f.id));
  if(back){playScene([...lbBack(back).map(x=>({l:"casual",...x})),{fx:G2=>{const f=G2.F[back.id];f.cap=LB_CAP;f.potential=Math.max(f.potential||14,LB_CAP);f.lbTrip=0;f.awayBack=true;
      for(const [k] of ATTRS)f.a[k]=Math.min(LB_CAP,f.a[k]+.2);f.morale=Math.min(100,(f.morale||0)+10);G2.log.push(`${f.name} 突破极限 · 能力值上限 20 → ${LB_CAP}`);}},
    {n:"nar",t:`${back.name}突破极限 · 能力值上限 20 → ${LB_CAP} · 所有能力值 +0.2 · 士气 +10`}],()=>{save();done();},{bg:"camp",look:"casual"});return true;}
  const ready=roster(G).find(f=>!f.lbNote&&stCap(f)<LB_CAP&&lbFull(f)&&(f.lvl||1)>=20);
  if(ready){ready.lbNote=1;playScene([{n:"coach",t:`经理 ${ready.name}怎么练能力都不会再上升了，全部满 20`},{n:"coach",t:"我有个办法，去看她的能力页"},
    {n:"nar",t:"解锁：突破极限 · 可在拳手页 › 能力 查看"}],()=>{save();done();},{bg:"camp",look:"casual"});return true;}
  return false;}
/* ---------- v1.90 round 10: the Naka League team (names locked 18 Nov 2026 — see project doc claude/naka-league-team.md) ----------
   "Naka" is the family name of Krerk and Ladda only; the four team members are hired fighters from other disciplines.
   shape = stat offsets from the fitted level · grap/sub = takedown / submission game (0–20) · nlsk = the three skills the AI fires
   spl = special sheets (code effects if none) · td:1 = the throw sheet that plays on a takedown */
const NL={
 nia:{name:"奈雅·奥卡福",nick:"黑鼓节奏",art:"拳击",col:"#3a7bd5",sprite:"nl_nia",sty:"pressure",
  shape:{punch:3,kick:-6,knee:-5,elbow:-5,clinch:-4,guard:2,foot:3,counter:3,speed:2,iq:1},grap:0,sub:0,pfx:{dmg:{punch:.12},ctr:.04,evade:.02},
  nlsk:[{id:"nl_peek",name:"躲猫猫式",k:"def"},{id:"nl_liver",name:"肝脏重击",k:"atk",w:"punch"},{id:"nl_dempsey",name:"登普西摇摆",k:"atk",w:"punch"}],
  spl:[{img:"nl_nia_special",w:"punch",def:"登普西摇摆",npc:1,p:.5}],tip:"拳快又善于反击，但从没挨过踢腿和膝撞"},
 varya:{name:"瓦莉娅·索科洛娃",nick:"红熊",art:"桑搏 + MMA",col:"#d43a3a",sprite:"nl_varya",sty:"inside",
  shape:{clinch:3,power:3,dur:2,stamina:1,kick:-3,foot:-2,speed:-1},grap:18,sub:15,tdName:["双腿抱摔","过胯摔","德式背摔"],tdSty:["leg","hip","suplex"],subName:["足跟勾","膝十字固"],pfx:{gnp:.25},
  nlsk:[{id:"nl_double",name:"双腿抱摔",k:"td"},{id:"nl_suplex",name:"德式背摔",k:"td"},{id:"nl_heelhook",name:"足跟勾",k:"sub"}],
  spl:[{code:"suplex",def:"德式背摔",td:1}] /* v1.91.67 (Man): her signature throw is the suplex — code-animated from her own frames until a drawn suplex sheet arrives (the double-leg sheet nl_varya_special stays in the files) */,tip:"摔法重、擅长锁腿 · 一旦把人拖到地上就会打个不停"},
 meili:{name:"陈美丽",nick:"耀华力之龙",art:"功夫",col:"#e0662a",sprite:"nl_meili",sty:"footwork",
  shape:{kick:4,speed:3,foot:2,punch:1,clinch:-4,knee:-3,dur:-2},grap:0,sub:0,pfx:{dmg:{kick:.12},evade:.02},
  nlsk:[{id:"nl_shadowless",name:"无影脚",k:"atk",w:"kick"},{id:"nl_inch",name:"寸拳",k:"atk",w:"punch"},{id:"nl_crane",name:"鹤形拳",k:"def"}],
  spl:[{img:"nl_meili_kick",w:"kick",def:"无影脚",npc:1,p:.5},{img:"nl_meili_special",w:"punch",def:"寸拳",npc:1,p:.5}],tip:"踢得又快又远 · 被近身后只剩一半实力"},
 rosa:{name:"Corazón Rosa",nick:"粉红之心",art:"墨西哥摔角",col:"#ea5aa0",sprite:"nl_rosa",sty:"power",
  shape:{clinch:3,stamina:3,dur:3,power:1,guard:-2,counter:-2,iq:-1},grap:15,sub:10,tdName:["飓风剪腿摔","DDT"],tdSty:["rana","ddt"],subName:["拉米斯蒂卡"],pfx:{regen:.05,dmg:{elbow:.08}},
  nlsk:[{id:"nl_hurricanrana",name:"飓风剪腿摔",k:"td"},{id:"nl_mistica",name:"拉米斯蒂卡",k:"sub"},{id:"nl_moonsault",name:"月面空翻",k:"atk",w:"elbow"}],
  spl:[{img:"nl_rosa_special",def:"飓风剪腿摔",td:1}],tip:"非常耐打，喜欢表演摔技给观众看 · 防守常常打开"},
 /* boss: three forms, one per round (Man 18 Nov 2026) — 1 hood: heavy · 2 hood off: fast and sharp · 3 blood mode: the Naka family's sports medicine,
    she punches herself to boil the blood — red skin, red eyes, furious, very fast */
 ladda:{name:"拉达",nick:"绿色毒蛇",art:"MMA + 现代泰拳",col:"#3ddc84",sprite:"nl_ladda_hood",phR:[1,1,2,2,3]/* v1.91.9 (Man): 5 rounds — hood 1–2 · no hood 3–4 · blood mode 5 */,hpX:45,hurt:{def:.4,ev:.1,sta:.5,rec:1.1,rnd:14},venom:{max:4,hp:.22,sta:.5,prey:.06}/* v1.91.284 (Man): plays with her prey — dodges more while the venom does the work */ /* v1.91.279 (Man): repeats the weak spot — poison-like drain */,
  shape:{elbow:2,knee:1,clinch:2,iq:2,comp:2},grap:16,sub:16,tdName:["咬腿","咬腿摔"],tdSty:["leg","leg"],subName:["绞缠猎物","正面绞缠猎物"],pfx:{dmg:{elbow:.1},gnp:.15},
  nlsk:[{id:"nl_ld_double",name:"咬腿 (Snake Dive)",k:"td"},{id:"nl_ld_superman",name:"毒蛇突袭 (Viper Strike)",k:"atk",w:"punch"},{id:"nl_ld_rnc",name:"绞缠猎物 (Constrictor)",k:"sub"}],
  phases:[{n:1,fst:"power",sprite:"nl_ladda_hood",dmg:1.18,hit:-.01,ini:-1,say:"蟠蛇伺猎 — 拉达把帽子拉下遮住半张脸，静静不动……打出来的每一拳都像铁锤一样重"},
   {n:2,fst:"read",fall:"footwork",sprite:"nl_ladda",dmg:1,hit:.05,ini:3,ev:.04,say:"张开颈冠 — 拉达甩掉帽子，绿色长发散开，异色双瞳亮起，速度瞬间改变！"},
   {n:3,fst:"pressure",lvUp:1,sprite:"nl_ladda_blood",dmg:1.3,hit:.08,ini:4,ev:.03,self:5,blood:1,say:"拉达往自己脸上打了两拳 — 那伽的医术激活血液！绿粉色蒸气从身上冒出，只有粉红那只眼亮起，她笑了出来……Blood Venom！"}],
  spl:[{img:"nl_ladda_sp_superman",w:"punch",def:"毒蛇突袭",npc:1,p:.55,ph:1},{img:"nl_ladda_sp_headkick",w:"kick",def:"毒牙",npc:1,p:.55,ph:1},
   {img:"nl_ladda_sp_hoodnagapunch",w:"punch",def:"那伽之牙 (Naga Fang)",npc:1,p:.9,ph:1,prey:1},{img:"nl_ladda_sp_hoodnagakick",w:"kick",def:"Naga Slash · 那伽甩尾",npc:1,p:.9,ph:1,prey:1},
   {img:"nl_ladda_sp_nagapunch",w:"punch",def:"那伽之牙 (Naga Fang)",npc:1,p:.9,ph:2,prey:1},{img:"nl_ladda_sp_nagakick",w:"kick",def:"Naga Slash · 那伽甩尾",npc:1,p:.9,ph:2,prey:1}, /* v1.91.286 (Man's Phaya Naga art): once the venom is full she finishes the play with a naga strike */
   {img:"nl_ladda_sp_spinkick",w:"kick",def:"蛇尾抽击",npc:1,p:.55,ph:2},{img:"nl_ladda_sp_backfist",w:"punch",def:"蛇尾横扫",npc:1,p:.55,ph:2},
   {img:"nl_ladda_sp_bloodfist",w:"punch",def:"毒拳 (Toxin Fist)",npc:1,p:.6,ph:3},{img:"nl_ladda_sp_bloodkick",w:"kick",def:"毒液上涌 (Venom Rise)",npc:1,p:.6,ph:3},{img:"nl_ladda_sp_bloodslam",def:"那伽缠骨 (Naga Coil)",td:1,ph:3},{img:"nl_ladda_sp_awaken",def:"那伽之道",awaken:1,ph:3}],
  tip:"比赛中变换形态 · 第 1–2 回合 蟠蛇伺猎（戴帽，沉重） · 第 3–4 回合 张开颈冠（脱帽，极快） · 第 5 回合 Blood Venom · 反复打同一处让对手中毒，再退开绕圈等毒发作"}};
const NL_ORDER=["nia","varya","meili","rosa","ladda"];
/* build (or refresh) a team member sized against `me`: she wins about `p` of 5-round bouts, never above the ceiling `ceil` */
/* v1.91.78 (Man): the Naka team and the regional champions talk in their own voice after a bout, not the generic NPC lines */
if(typeof POST_BUBBLE!=="undefined")Object.assign(POST_BUBBLE,{
 nl_nia:{win:["鼓都还没打完一首呢","你的节奏比我慢了半拍，{foe}","回去好好练听节奏吧"],lose:["……我的鼓乱了节奏，一次就够输了","你读懂了我的节奏……不赖","下次我换一首"]},
 nl_varya:{win:["在地上，没有泰拳","你拍地拍得比我想的快，{foe}","熊抓到的东西不会放手"],lose:["……你不肯下地面，聪明","你的腿比资料上写的硬","下次我第一回合就要抓住你"]},
 nl_meili:{win:["看到我的脚了吗……没看到对吧","一寸就够了","要不要回耀华力吃饭，我请客"],lose:["……光快是不够的啊","师父一定会唠叨很久","你接得住我的腿，好胆识"]},
 nl_rosa:{win:["¡Olé! 你是这间仓库里倒得最漂亮的","粉红之心永不停止跳动！","别难过，给自己鼓鼓掌嘛！"],lose:["¡Ay! ……输了也要漂亮地鞠躬","我的面具还在，可是心已经认输了","你让观众替我欢呼了，¡Bravo!"]},
 nl_ladda:{win:["哈……结束了吗","血的颜色真漂亮呢","被尘螨咬还比较痛呢～","下一个，还有谁","就是这间拳馆，让四地区冠军拒绝爸爸的啊……好可爱","都还没开始玩呢","比资料说的弱一点点耶"],lose:["哈……好痛，真好玩","资料……不齐全，哈哈，我喜欢","下次我会陪你玩更久哦"]} /* v1.91.293: her cheerful-psycho voice */,
 baibua:{win:["谢谢你没有退，{foe}","他绍的手肘还很利哦","下次再来哦"],lose:["……我得回去重新练了","你真的变强了","没关系，爸爸应该会懂的"]},
 tabtim:{win:["厉害！不过还不是你的时候","输了别哭哦，塔婷也输过","要不要去吃凉拌木瓜，塔婷请客"],lose:["哎哟！痛，可是好玩","输了就得认，你真的猛","下次塔婷一定讨回来"]},
 alicia:{win:["可以关镜头了，结束了","我不是靠脸赢的哦","谢谢你认真跟我打"],lose:["……先关镜头，给我五分钟","你完全不在意镜头呢，很好","下次我不会再输了"]},
 chaba:{win:["……只差一点点","站得起来，就站","再练"],lose:["……痛，好","你不停，像海浪","……下次"]}});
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
 {n:"nar",bg:"camp",t:"一张金色邀请卡寄到拳馆，格立先生想请经理单独吃饭，地点在那伽能量大楼顶楼的餐厅"},
 {n:"nar",bg:"krerk_dinner",show:[{id:"npc:krerk"}],t:"长桌可以坐二十个人，却只摆了两副餐具，四面玻璃窗看得到整个曼谷"},
 {n:"npc",who:"格立先生",t:(R.cups||[]).length>=2?"一次大赛拿下两座奖杯，这样的小拳馆，我好久没见过了":"清迈来的小拳馆，能打到地区级，我好久没见过了"},
 {n:"npc",who:"格立先生",t:"我自己也打过拳，国家队，那一年，奥运门票已经在手上了"},
 {n:"npc",who:"格立先生",t:"出发前三个星期，球队的厢型车在路上打滑，我的膝盖碎成三块，医生说能走路就算有福气了"},
 {n:"npc",who:"格立先生",t:"那天晚上，我失去的不只是膝盖……不过那不是适合在餐桌上讲的事"},
 {n:"npc",who:"格立先生",t:"没有人有错，下雨，路滑……那是运气，仅此而已"},
 {n:"npc",who:"格立先生",t:"从那天起我答应自己，再也不让运气决定任何一位拳手的人生，钱、数据、科学，我全都要自己掌控"},
 {n:"nar",t:"他把绿金色资料夹推到面前，封面写着“合作伙伴合约”"},
 {n:"npc",who:"格立先生",t:`我想跟诗里猜拳馆合作 ${fmt(RG_DEAL_CASH)} 今天就给，换取担任你们拳手代理人的权利，从每一餐饭，到每一拳的数据`},
 {n:"nar",t:"绿金色资料夹就摆在面前",choice:[
   {t:"收下",fx:G2=>{G2.region.c2="deal";G2.cash+=RG_DEAL_CASH;},then:[
     {n:"npc",who:"格立先生",t:"很好的决定，我会尽全力照顾诗里猜拳馆"},
     rin?{n:"rin",f:"sad",l:"casual",t:"……签字前请让我先读合约，至少我可以知道，我们刚刚卖掉了什么"}:{n:"coach",t:"这么大一笔钱，我从没见过谁白白送人"}]},
   {t:"让我想一想",fx:G2=>{G2.region.c2="later";},then:[
     {n:"npc",who:"格立先生",t:"当然可以，我的大门永远为您开着"}]},
   {t:"拒绝",fx:G2=>{G2.region.c2="no";},then:[
     {n:"npc",who:"格立先生",t:"可惜了……不过我尊重"},
     {n:"nar",t:"他依然面带微笑，可是拉回资料夹的手，紧紧握到指节发白"}]}]},
 {n:"nar",t:"等电梯下楼的时候，对面电梯的门正要关上，里面站着一个绿头发的女孩，只有她一个人，还没看清脸，门就关了"},
 {fx:()=>{R.c2=R.c2||"later";}}];}
/* the week after the third cup: Pailin "forgets" a tablet */
function rgCup3(G){const R=G.region,rin=rgIn(G,"rin"),ploy=rgIn(G,"ploy"),kati=rgIn(G,"kati");return [
 {n:"nar",bg:"camp_rain",t:"下雨的夜晚，派琳站在拳馆门口，没有撑伞"},
 {n:"pailin",f:"sad",t:"我不是来找谁的，只是路过"},
 {n:"nar",t:"她递出维克特的平板，画面上停着三个打开的档案"},
 {n:"nar",t:"第一个是那伽联赛合约的完整草案，第二个是那伽能量从去年起每个月汇进维克特帐户的汇款单，第三个是影片"},
 {n:"nar",bg:"naka_lab",t:"影片里，四个不同流派的女人在垫子上练习，拳击、桑搏、功夫、墨西哥摔角，第五个人戴着绿边黑帽，跟她们一对一练，一个一个把人放倒"},
 {n:"pailin",f:"sad",t:"研究经费、实验室费用、设备费……我以为他给钱，是因为跟我一样相信运动科学"},
 {n:"pailin",f:"sad",t:"可是他拿我收集的每一场比赛数据，去打造了那个人"},
 ...rgIf(ploy,[{n:"ploy",f:"sad",l:"casual",t:"姐……"},{n:"pailin",f:"sad",t:"什么都别说，珀洛伊，我知道自己很蠢"},{n:"ploy",l:"casual",t:"你不蠢，只是信错了人……就一次"}]),
 rin?{n:"rin",f:"sad",l:"casual",t:"那伽联赛合约第14.3条，也涵盖从维克特取得的数据，也就是说，所有跟维克特打过的拳馆的数据都算"}:{n:"coach",t:"跟维克特打过的所有拳馆的数据……都已经在那伽手上了啊"},
 {n:"coach",bg:"camp",t:"包括我们拳馆的"},
 /* v1.91.23 (Man): the money behind Phayak Thong is Krerk's — revealed on the same tablet */
 {n:"nar",t:"合约草案最后还有一页附件，标题写着“那伽能量旗下拳馆”，第一个名字是维克特，第二个是清迈的黄金虎拳馆"},
 {n:"nar",t:"开始持有黄金虎股份的日期，正是猜爷爷离开的那个月"},
 {n:"pailin",f:"sad",t:"这一页我从来没翻开过……我只签了有维克特名字的那几页"},
 ...rgIf(ploy,[{n:"ploy",f:"sad",l:"casual",t:"拳馆一直逼我用的赞助手带……手腕上的花纹，那就是那伽的尾巴"}]),
 ...rgIf(rin,[{n:"rin",f:"sad",l:"casual",t:"老板逼受伤的后辈上场的那年……他拿来逼大家的业绩目标，是有人传给他的"}]),
 {n:"coach",t:"猜爷爷不在之后，我们的孩子一年内全搬去黄金虎……我一直以为只是普通的钱的问题"},
 ...rgIf(kati,[{n:"kati",f:"sad",l:"casual",t:"我以为大家只是不想待在没人的拳馆……原来从一开始，就有人想让我们拳馆变空"}]),
 {n:"nar",t:"经理想起在那伽大楼顶楼餐桌上听到的那句话：“这样的小拳馆，我好久没见过了”……他一直都看着"},
 R.c2==="deal"?{n:"coach",t:"那我们签的那份绿金色资料夹……现在我们拳馆的名字也在那一页了"}:{n:"coach",t:"他递给经理的那份绿金色资料夹……就是同一件事的第二回"},
 {n:"pailin",t:"我不是来警告你们的，只是把平板忘在这里，明天再还我就好"},
 {n:"nar",t:"派琳走回雨中，再也没有回头"},
 {fx:()=>{R.c3="seen";}}];}
/* who in the camp the regional champion likes best: the one who says the camp's name at the ceremony */
const RG_CLOSE_SAY={baibua:"拳馆可以靠自己的脚站着，我亲眼看过，诗里猜拳馆就是",tabtim:"诗里猜拳馆钱不多，可是会为彼此打到尽心尽力，塔婷看过了",
 alicia:"我想像诗里猜拳馆那样打拳，在一个没有人要我对镜头笑的地方",chaba:"……想待在，会一起修围篱的拳馆"};
/* after the fourth cup (or once the tournament has run its course): Naka League, the refusals, Ladda */
function rgClose(G){const R=G.region,fah=rgIn(G,"fah"),rin=rgIn(G,"rin"),kati=rgIn(G,"kati");
 const fav=["baibua","tabtim","alicia","chaba"].sort((a,b)=>((R.meet||{})[b]||0)-((R.meet||{})[a]||0))[0];
 const four=["baibua","tabtim","alicia","chaba"].map(id=>({id,l:"fight",f:"happy"})),tense=["baibua","tabtim","alicia","chaba"].map((id,i)=>({id,l:"fight",f:"angry"})); /* v1.91.90 (Man): the scheme is out in the open — they refuse with their heads up, not in tears */
 /* v1.91.74 (Man): a real closing ceremony first (many guests, ceremony talk), Krerk as the host who backs the provincial and regional rings —
    no signing on stage; the four champions walk over afterwards to say no, and Krerk hands it to Ladda. Tense, no smiling faces; the beatings are text only. */
 return [
 {n:"nar",bg:"closing_ceremony",show:[],t:"四地区冠军赛闭幕式，曼谷市中心的大礼堂，每桌都坐满宾客，有各府体育代表、四个地区的场主、老一辈的拳师，还有所有参赛的拳馆"},
 {n:"npc",who:"主持人",img:"gala_mc_hype",t:"请为四地区冠军鼓掌！北部，拜布 · 伊善，塔婷 · 中部，艾丽西亚 · 南部，查芭"},
 {n:"nar",show:four,t:"四个人一起上台领荣誉奖牌，闪光灯照亮整个会场，老拳师们一桌一桌起身鼓掌"},
 {n:"npc",who:"体育代表",t:"府级和地区级的拳赛是泰拳的根，感谢大大小小每一间拳馆，也感谢三年来一直支持地方拳场的东道主"},
 {n:"npc",who:"格立先生",t:"我只是替拳场付电费的人，让这项赛事有意义的，是在场每一位拳手和拳师"},
 {n:"npc",who:"格立先生",t:"府级和地区级的擂台会继续存在，那伽每年都会支持下去，我保证"},
 {n:"npc",who:"格立先生",t:"不过，我也有我自己的梦想……那伽联赛，把各种流派最强的战士，聚在同一座擂台上的联赛"},
 {n:"npc",who:"格立先生",t:"我已经邀请了四位冠军，不用在台上回答，今晚是属于她们的夜晚"},
 {n:"nar",show:[],t:"宴会继续进行，直到会场渐渐冷清下来"},
 {n:"nar",show:tense,t:"然后四位冠军一起走到格立先生的桌前停下，会场里剩下的人，一桌一桌安静下来"},
 {n:"baibua",f:"angry",l:"fight",t:"谢谢您一直照顾地区的擂台，不过我不加入联赛，莲花他绍拳馆还有我在，我不卖它"},
 {n:"tabtim",f:"happy",l:"fight",t:"塔婷也不加入！弟弟把合约第14条念给我听了，没那么好骗的哦"},
 {n:"alicia",f:"angry",l:"fight",t:"凡是写着“永远”的东西，我都不会签，不管是谁的"},
 {n:"chaba",f:"angry",l:"fight",t:"……不加入"},
 {n:fav,f:"angry",l:"fight",t:RG_CLOSE_SAY[fav]},
 {n:"nar",show:[{id:"npc:krerk"}],t:"格立先生没有打断，听到最后，然后把杯子轻轻放在桌上"},
 {n:"npc",who:"格立先生",t:"我尊重你们的决定，不过我的联赛必须最强，而要让人相信，就得让他们亲眼看见"},
 {n:"npc",who:"格立先生",t:"拉达·那伽"},
 {n:"nar",show:[{id:"lada",l:"casual",f:"glow"}],t:"一个穿黑色连帽衣、粉红内里的女人从角落的桌子站起来，帽子遮住半张脸，几绺绿发垂在脸颊旁，她哼着歌走来，对经过的每一桌灿烂微笑，像来逛庙会一样，却从没看过父亲一眼"},
 /* v1.91.285 (Man): someone has to know who she is — Rin, the camp's data girl, recognises her from the international circuit */
 ...(rin?[{n:"rin",f:"surprised",l:"fight",t:"绿头发，异色双瞳……错不了，是绿色毒蛇"},
  {n:"rin",f:"surprised",l:"fight",t:"国际级女子MMA选手，在她的量级里名列世界前茅，在国外擂台打了三年，没有一个对手撑完全场……业界叫她“杀戮机器”"},
  {n:"rin",f:"sad",l:"fight",t:"从来没有人知道她从哪里来……没想到竟然是格立先生的女儿"}]
  :[{n:"coach",t:"绿色毒蛇……没有人知道来历的世界级MMA选手，原来就是格立先生的女儿"}]),
 {n:"npc",who:"格立先生",t:"处理掉"},
 {n:"lada",f:"happy",l:"casual",t:"四个人一起上来嘛，一个一个来太快结束了，不好玩……谁的血颜色最漂亮呢"},
 fah?{n:"fah",f:"surprised",l:"fight",t:"等一下！这可是宴会耶！"}:{n:"coach",t:"等等！这是宴会啊"},
 rin?{n:"rin",f:"surprised",l:"fight",t:"经理，别让她们上去……没有裁判，没有医生"}:{n:"coach",t:"别上去！没有裁判，没有医生"},
 {n:"nar",show:[],t:"来不及了，四位冠军互看一眼，没有人愿意围攻一个人，拜布脱下鞋子，第一个钻过围绳上去",cut:"ladda"},
 {n:"nar",show:[],t:"擂台一片死寂，四地区冠军各倒在一个角落，拜布咳到弯下身子，塔婷抱着膝盖，艾丽西亚喘不过气，查芭第三次试着站起来，又瘫了下去"},
 {n:"nar",show:[],t:"拉达的嘴角渗出血来，是拜布的手肘擦过的地方，她用指尖摸了摸，然后笑了出来，那笑声让全场的人往后退了半步",
  choice:[{t:"冲上擂台，把冠军们扶下来",fx:G2=>{for(const c of ["baibua","tabtim","alicia","chaba"])rgMeet(G2,c,2);},then:[
    {n:"nar",show:[],t:"你钻过围绳扶起拜布，把她的手搭在自己肩上，拳馆的女孩们也跟上来，扶另外三人下台"},
    {n:"baibua",f:"sad",l:"fight",t:"……我还站得起来……还可以"}]},
   {t:"走上去挡在拉达面前",fx:G2=>{rgMeet(G2,"chaba",3);for(const c of ["baibua","tabtim","alicia"])rgMeet(G2,c,1);R.closeFace=1;},then:[
    {n:"nar",show:[{id:"lada",l:"casual",f:"angry"}],t:"你站到拉达和查芭中间，拉达转过来看，一粉一蓝的眼睛一动也不动，嘴角却还笑着"},
    {n:"lada",f:"happy",l:"casual",t:"咦，你不是拳手嘛……这么单薄，一拳大概就断了吧"},
    {n:"lada",f:"happy",l:"casual",t:"可是你也不退……好可爱，你叫什么名字，我会记住的"},
    {n:"chaba",f:"sad",l:"fight",t:"……不用，查芭自己站得起来"}]},
   ...(fah?[{t:"抓住珐的手臂，不让她上台",fx:G2=>{add(G2,"fah","trust",3);for(const c of ["baibua","tabtim","alicia","chaba"])rgMeet(G2,c,1);},then:[
    {n:"fah",f:"angry",l:"fight",t:"放开珐！珐要上去揍她—"},
    {n:"nar",show:[],t:"你没有放手，珐用尽全力拉了三下，然后停了下来，紧握的手慢慢松开"},
    {n:"fah",f:"sad",l:"fight",t:"……不是今天对吧，珐知道，珐知道了"}]}]:[])]},
 {n:"npc",who:"格立先生",t:"我不是看不起地区的擂台，每一毛钱都是我付的，我爱它……不过今晚大家都看到了，格斗的极致，是什么样子"},
 {n:"nar",show:[{id:"npc:krerk"}],t:"全场都转头看你",choice:[
   {t:"“这不是比赛，这是伤害没有准备的人”",then:[{n:"npc",who:"格立先生",t:"现实世界从来不等谁准备好，这是那辆厢型车教我的"}]},
   {t:"“想知道谁最强，就派你的拳手来跟我们拳馆打”",fx:G2=>{R.closeDare=1;},then:[{n:"npc",who:"格立先生",t:"……我也正希望如此，经理"}]},
   {t:"（不回答，转身带冠军们下台）",then:[{n:"nar",show:[],t:"你转身背对格立先生，全场依然鸦雀无声，只有诗里猜拳馆的人走下台阶的脚步声"}]}]},
 rin?{n:"rin",f:"angry",l:"fight",t:"要是她们签了，第14.3条，打过的每一招都会是那伽的……拉达连一拳都不用猜"}:{n:"coach",t:"要是她们签了，打过的每一招都会是那伽的，拉达连一拳都不用猜"},
 {n:"alicia",f:"sad",l:"fight",t:rin?"要不是琳和你们拳馆帮我看合约……我现在大概就站在他身边了":"要不是你们拳馆……我现在大概就站在他身边了"},
 {n:"nar",show:[{id:"lada",l:"casual",f:"sad"}],t:"拉达拉上帽子，笑容从脸上消失，像有人关掉了开关，跟你擦身而过时，蓝色那只眼低垂着，用几乎听不见的声音说"},
 {n:"lada",f:"sad",l:"casual",t:"……我可没兴趣，只是想知道你们拳馆有什么，让她们不肯签"},
 fah?{n:"fah",f:"surprised",l:"fight",t:"那是……现代泰拳，跟珐一样，可是那家伙流血还在笑……她里面到底还剩下什么啊"}:{n:"coach",t:"那不只是泰拳……那是所有东西合在一起"},
 {n:"pailin",f:"sad",t:"经理……我认识格立先生二十年了，可以让我说点事吗"},
 {n:"pailin",f:"sad",t:"国家队厢型车翻覆的那晚，格立先生的太太也坐在车上，她没有回家，他失去了膝盖、奥运，还有她，在同一个晚上"},
 {n:"pailin",f:"sad",t:"拉达那时候四岁，从那天起，那伽拥有的一切，医生、教练、实验室、数据，全都倾注在一个孩子身上"},
 {n:"pailin",f:"sad",t:"那伽的医生什么伤都治得好，所以她从来不怕痛，大家因为这样怕她……可是我觉得，从来没有人告诉过她，痛了是可以停下来的"},
 {n:"pailin",f:"sad",t:"他不是在养女儿，他是在打造一个答案，回应那夺走一切的运气……而拉达从来没有选择过，一次都没有"},
 kati?{n:"kati",f:"sad",l:"fight",t:"……我打拳是因为我想打，从来没有人逼过我，一次都没有"}:{n:"coach",t:"……好师傅不会把拳手打造成报仇的工具"},
 {n:"nar",bg:"camp",show:[],t:"三天后，一个红边黑信封寄到拳馆，没有盖章，只有一个大家都认得的签名 · 格立·那伽"},
 ...rgIf(R.c2==="deal",[rin?{n:"rin",f:"flustered",l:"fight",t:"经理，我们收了钱的那份合作伙伴合约，第30条写着：“若那伽联赛败给签约拳馆，本合约立即终止”"}:{n:"coach",t:"我们收了钱的那份合作伙伴合约，第30条写着，如果那伽联赛输给我们拳馆，合约立刻结束……"},
   {n:"coach",t:"他有自信到这种程度，才敢写这一条"}]),
 {n:"coach",t:"可以摔，可以锁……这些我们一天都没练过"},
 {n:"coach",t:"有三个星期，把各种应对方式都练起来，到了那晚再一场一场选择怎么应付，卡片已经在信箱里了"}];}
/* v1.91.75 (Man): the original champions have phones — personal words go to her chat; a new champion of a later edition still writes letters */
/* v1.91.78 (Man): the very first personal message is a handwritten letter (with her number on it) — after that she texts */
const RG_PHONE={baibua:"P.S. 我把电话号码写在信封后面了，以后我改用聊天传讯息给经理哦",tabtim:"P.S. 塔婷的号码在信封后面，以后用聊天的，省邮票钱！",alicia:"P.S. 我的私人号码在背面，不是经纪人的，不要给别人",chaba:"P.S. 号码，信封后面"};
function rgSay(G,r,title,body){const R=G.region,cid=RG_CID0[r];if(G.F[cid]&&!(R.nc&&R.nc[r])&&typeof chatNote==="function"){R.wrote=R.wrote||{};
  if(!R.wrote[cid]&&!(G.chatLastAbs||{})[cid]){R.wrote[cid]=1;addMail(G,{kind:"letter",tone:"region",from:`${RG[r].champ} · 冠军 ${RG[r].name}`,title,body:body+"\n\n"+(RG_PHONE[cid]||"")});G.F[cid].met=true;return;}
  R.wrote[cid]=1;chatNote(G,cid,body);return;}
  addMail(G,{kind:"letter",tone:"region",from:`${RG[r].champ} · 冠军 ${RG[r].name}`,title,body});}
const RG_VISITMSG={baibua:"下一场之前，我可以去诗里猜拳馆一趟吗，也带粽叶糯米糕去",tabtim:"下一场还没到，塔婷想先去拳馆看看！",alicia:"第二场之前，我会去你们拳馆一趟，不是去拍内容，只是顺路而已",chaba:"……会去拳馆一趟，第二场之前"};
function rgOrg(G,r,title,body){addMail(G,{kind:"letter",tone:"region",from:"赛事组 四地区冠军赛",title,body});}
const RG_FPREP={sprawl:{n:"防摔",d:"被扑抱时抽腿躲开，并更常以箍颈膝撞反击"},escape:{n:"防锁",d:"更容易从地上撑起身子并挣脱锁技"},strike:{n:"站着对攻",d:"不管摔技，练到出招更准，在被拖到地上之前结束"}};
/* v1.91.57 (Man): the Naka League talk a little before and after their bouts — an introduction the first night, a jab after; Ladda barely speaks */
const NL_SAY={
 nia:{first:"奈雅·奥卡福，拳击，职业十二战，从没输给踢不到我脸的人……来看看你踢不踢得到",again:"又回来了啊，你的节奏从上次我就数得出来了，一，二……倒",
   win:"你的节奏比我的鼓慢了半拍",lose:"……不是我的拳慢，是你的腿太长"},
 varya:{first:"瓦莉娅，桑搏，我不是来跟你对打的，我会把你抓到地上，然后坐上去",again:"垫子还记得你的背哦，再来躺一次吧",
   win:"地上没有泰拳，只有我",lose:"……那记手肘很痛，下次我会先抓住你的手臂"},
 meili:{first:"美丽，耀华力之龙的徒弟，我的脚比你的眼睛快，眨眨眼试试看",again:"咦，又来了，阿嬷说这么固执的人通常会有出息……不过不是今天",
   win:"看到我的脚了吗，没看到吧",lose:"……谁教你靠得那么近的，不公平啦"},
 rosa:{first:"¡Hola, cariño! Corazón Rosa 来了！今晚你会生平第一次飞起来",again:"¡Otra vez! 观众很爱你哦，因为你倒得好漂亮",
   win:"¡Olé! 你是这间仓库里倒得最漂亮的",lose:"……哇，你把我的面具打歪了，从来没有人做到过哦"},
 ladda:{first:"来啦！我等好久了……等一下我会一直打同一个地方哦，慢慢的，打到你动不了，不用急，我们有五个回合呢",again:"又回来了，好开心！上次你在第三回合呼吸乱了，我记得哦……这次我会玩得比以前更久",win:null,lose:null}};
function rgFinalIntro(G){const R=G.region,F=R.final;return [
 {n:"nar",bg:"naka_underground",t:F.tries?"孔提码头那间仓库，灯光跟上次一样昏暗，同一群观众依旧静静站在阴影里":"孔提码头旁的旧仓库，灯光昏暗，旧桶里飘来糖浆发酸的味道，中央有一座黑围绳的擂台，地上铺着像MMA赛场那样的软垫"},
 {n:"npc",who:"格立先生",t:F.tries?"又回来了啊，我喜欢这种固执":"欢迎，没有镜头，没有媒体，没有奖金，只有一个问题"},
 {n:"npc",who:"格立先生",t:"五场，赢三场就算赢，我女儿打最后一场"},
 {n:"nar",t:"拉达坐在围绳上晃着脚，帽子遮住半张脸，轻轻哼着歌，仿佛这间仓库里没有别人"},
 {n:"coach",t:"每一场都要选适合对手的应对方式，摔就防，锁就逃，要站着对攻就得快点结束"}];}
function rgFinalBetween(G,i,me,o,res,w,l){return [
 {n:"nar",t:`${res==="W"?`${me.name}胜${o.name}`:res==="D"?`${me.name}打平：${o.name}`:`${o.name}胜${me.name}`} · 诗里猜 ${w} – ${l} 那伽联赛`}];}
function rgFinalWin(G,w,l,beatLadda,ladFid){const R=G.region,fah=rgIn(G,"fah"),rin=rgIn(G,"rin"),looked=ladFid==="fah"&&fah?"珐":"经理";return [
 {n:"nar",bg:"naka_underground",t:`五场结束，诗里猜 ${w} – ${l} 那伽联赛`},
 {n:"nar",show:[{id:"npc:krerk"}],t:"格立先生在二楼阳台上慢慢鼓掌，掌声在整间仓库回荡"},
 {n:"npc",who:"格立先生",t:"恭喜诗里猜拳馆……今天运气站在你们那边"},
 /* v1.91.124 (Man): the Naka League were not fighting for real yet — each one says so on the way out */
 {n:"nar",t:"那伽联赛的队员一个一个从诗里猜拳馆面前走过，没有人低头"},
 {n:"npc",who:NL.nia.name,t:"才三回合嘛，我的职业赛有十二回合……等回合够长的时候再见"},
 {n:"npc",who:NL.varya.name,t:"格立先生不准我今晚折断谁的手臂，所以我只是抓着而已，下次就没有人拦我了"},
 {n:"npc",who:NL.meili.name,t:"阿嬷不准我在外面用第三套拳……好可惜，真想让你看看"},
 {n:"npc",who:NL.rosa.name,t:"¡Hasta luego! 今晚观众少了一点，我真正的面具还在包包里呢"},
 {n:"npc",who:"格立先生",t:"我的队员照我画的规则打，今晚我只是想知道你们拳馆有什么……现在我知道了"},
 {n:"npc",who:"格立先生",t:"下次就没有我的规则了，国际赛的擂台上见"},
 ...(beatLadda?[{n:"nar",show:[{id:"lada",l:"casual"}],t:"拉达慢慢从垫子上站起来，舔了舔嘴角的血"},{n:"lada",f:"happy",l:"casual",t:"哈……好痛，最好玩了！下次要打得更重哦，答应我"}]
  :[{n:"lada",f:"happy",l:"casual",t:"赢了整队吗，好厉害……不过还没赢我哦，再来嘛"}]),
 {n:"nar",show:[{id:"lada",l:"casual"}],t:`跟着父亲出去之前，拉达停下来看了${looked}，多看了一拍，然后拉上帽子`},
 /* v1.91.124 (Man): Fah calls her out — the first time anyone asks Ladda what she chose */
 ...rgIf(fah,[
  {n:"fah",f:"angry",l:"casual",with:"lada",t:"等等！你，拉达"},
  {n:"nar",show:[{id:"fah",l:"casual"},{id:"lada",l:"casual"}],t:"拉达停下脚步，却没有转身"},
  {n:"fah",f:"angry",l:"casual",with:"lada",t:"打得那么强，可是你整晚一次都没看你爸爸的脸……你只是台机器吗，为什么要那么听他的"},
  {n:"npc",who:"格立先生",t:"拉达，可以走了"},
  {n:"lada",f:"happy",l:"casual",with:"fah",t:"机器？哈哈，也行啊，名字好可爱……机器不用回答问题呢"},
  {n:"fah",f:"angry",l:"casual",with:"lada",t:"珐连可以听话的爸妈都没有，爸爸死了，妈妈在珐小时候就走了……可是至少，珐打的每一场，都是珐自己选的！"},
  {n:"nar",show:[{id:"fah",l:"casual"},{id:"lada",l:"casual"}],t:"拉达顿了半步，笑声停了下来，抓着帽沿的手慢慢松开，蓝色那只眼晃动了一下，仿佛有另一个人从里面往外看"},
  {n:"lada",f:"sad",l:"casual",with:"fah",t:"……从来没有人问过我想选什么"},
  {n:"nar",show:[{id:"lada",l:"casual"}],t:"然后粉红那只眼又亮了起来，拉达恢复灿烂的笑容，对珐挥挥手，像刚玩完一样"},
  {n:"nar",show:[{id:"npc:krerk"}],t:"格立先生从二楼阳台看着女儿，露出仓库里没有人见过的表情，然后转身先走了出去"},
  {n:"nar",show:[{id:"fah",l:"casual"}],t:"拉达没再说什么，跟着父亲走了出去，仓库的铁门慢慢关上"},
  {n:"fah",f:"sad",l:"casual",t:"喂，珐讲得太重了吗",choice:[
   {t:"“也许这是她这辈子第一次有人问她”",fx:G2=>{add(G2,"fah","bond",2);G2.region.final.fahAsk=1;},then:[{n:"fah",f:"flustered",l:"casual",t:"这辈子第一次……谁能那样活着啊，珐可不是在担心那家伙哦！只是……觉得烦"}]},
   {t:"“下次见面，再问她一次”",fx:G2=>{add(G2,"fah","bond",2);G2.region.final.fahAsk=2;},then:[{n:"fah",f:"happy",l:"casual",t:"一定问，问到她回答为止，就算边打边问也行！"}]}]},
  ...rgIf(rin,[{n:"rin",f:"sad",l:"casual",t:"拉达跟珐一样是现代泰拳，我以前以为珐没有同门……今晚我不确定了"},
   {n:"fah",f:"pout",l:"casual",t:"什么同门！珐才不要！……真的不要哦"}])]),
 ...rgIf(R.c2==="deal",[rin?{n:"rin",f:"happy",l:"casual",t:"第30条，那伽联赛败给签约拳馆，合约立即终止，钱是我们的，数据也是我们的"}:{n:"coach",t:"第30条……那伽联赛输给我们，合约结束，钱还是我们的，哈！"}]),
 {n:"nar",show:[{id:"baibua"},{id:"tabtim"},{id:"alicia"},{id:"chaba"}],t:"擂台边，四地区冠军从第一场就站着看，没有人说话，可是大家想的是同一件事"},
 /* v1.91.124 (Man): the hook — the back seat of the black car */
 {n:"nar",bg:"naka_underground",show:[],t:"那伽的黑色轿车驶离孔提码头，城市的灯光从后座车窗流过"},
 {n:"npc",who:"格立先生",t:"今晚你乱了两次节奏，明天医生会给你加练"},
 {n:"nar",t:"拉达没有回答，也没有笑，她拉下帽子，看着玻璃里自己的倒影，比每个晚上都久，倒影里，蓝色那只眼看起来像还没长大的孩子的眼睛"},
 ...(fah?[{n:"nar",t:"脑海里，那个银发女孩的声音还响个不停：“是珐自己选的！”"}]:[]),
 {n:"coach",bg:"camp",show:[],t:"回家吧，明天早上一样五点"},
 ...(fah?[{n:"nar",bg:"camp_night",t:"那天深夜，珐坐在宿舍门口的灯下，画着第五十几只老虎，纸角有一条小小的绿蛇，一眼粉红，一眼蓝，蜷成一团"},
  {n:"fah",f:"pout",l:"casual",t:"不是谁的蛇！随便画画而已……等下次再见面，珐会画它转过头来的样子"}]:[])];}
function rgFinalLose(G,w,l){return [
 {n:"nar",bg:"naka_underground",t:`五场结束，诗里猜 ${w} – ${l} 那伽联赛`},
 {n:"npc",who:"格立先生",t:"没关系，大门还开着，随时都可以再回来"},
 {n:"lada",f:"happy",l:"casual",t:"就这样吗……都还没痛呢，好可惜"},
 {n:"coach",t:"痛过就记住，然后再来"}];}
/* v1.91.23 (Man): the week after the underground final — Tiger Boss comes without an envelope (once per save) */
function rgTiger(G){const kati=rgIn(G,"kati"),ploy=rgIn(G,"ploy");return [
 {n:"nar",bg:"camp",show:[{id:"npc:tiger_boss"}],t:"金色轿车像每次一样停在拳馆门口，不过这次老虎老板独自下车，没有钱封，没有跟班，衬衫口袋里的雪茄也没有拿出来"},
 {n:"npc",who:"虎老板",t:"不用防备，今天我不是来挖人的"},
 {n:"npc",who:"虎老板",t:"今早那伽寄来公文，黄金虎的资金一毛不剩全断了，格立先生交代我的只有一件事，就是让诗里猜拳馆关门……我没办到"},
 {n:"npc",who:"虎老板",t:"从猜爷爷离开的那个月起，每一毛钱都是他的，这台车也是，我只是站在招牌前面而已"},
 {n:"coach",t:"那你那时候来挖走我们拳馆的孩子呢"},
 {n:"nar",show:[{id:"npc:tiger_boss_cry"}],t:"老虎老板掏出雪茄想点，却从手里掉了下去，他抱着头，在拳馆门口哭了出来"},
 {n:"npc",who:"虎老板",img:"tiger_boss_cry",t:"……他下令，我就做，我以为自己是老虎，原来只是块招牌"},
 ...rgIf(kati,[{n:"kati",f:"sad",l:"casual",t:"老板……那时候搬过去的前辈们，现在还在打吗"},{n:"npc",who:"虎老板",img:"tiger_boss_cry",t:"每一个都还在打，我不太会带孩子没错，可是从来没有抛弃过一个"}]),
 ...rgIf(ploy,[{n:"ploy",l:"casual",t:"那黄金虎以后怎么办"},{n:"npc",who:"虎老板",img:"tiger_boss_cry",t:"以后就用我自己的钱走下去，规模小一点……不过终于真的是我的了"},{n:"ploy",f:"happy",l:"casual",t:"……老板没有逃走，我会自己跟后辈们说"}]),
 {n:"npc",who:"虎老板",img:"tiger_boss_cry",t:"猜爷爷从我年轻时就跟我说，拳头很好，可是要用对地方……我从来没听进去",choice:[
   {t:"伸出手跟他握",then:[{n:"nar",show:[{id:"npc:tiger_boss"}],t:"老虎老板用袖子擦了擦脸，看着那只手好久，久到以为他不会握了，然后他握了，比想像中更紧"}]},
   {t:"“擂台上见”",then:[{n:"npc",who:"虎老板",t:"哈！好，黄金虎的孩子会等着……这次是用我自己的钱"}]},
   {t:"静静点头",then:[{n:"nar",t:"老虎老板从地上捡起雪茄，点头回应，然后转身走向车子"}]}]},
 {n:"nar",t:"金色轿车慢慢倒退出去，这是它第一次没有对着拳馆按喇叭"}];}
/* v1.91.114 (Man): the first time the camp reaches each belt province, that region's champion comes to meet them — a longer scene before the hotel,
   one piece of her story per province so the belts pull you on. Going out with her at the hotel has its own night per province (then her usual nights),
   and the camp girl who sulks about it takes turns. */
const RG_RBG={north:"rg_north",isan:"rg_northeast",central:"rg_central",south:"rg_south"};
const rgLine=id=>(f,t,x)=>Object.assign({n:id,f,l:"casual",t},x||{});
const rgProvWon=(G,dest)=>{const D=ROAD_DEST[dest],R=G.region;return !!(D&&R&&(R.belts[D.r]||{})[dest]);};
const rgProvN=(G,r)=>{const M=(G.region&&G.region.provMet)||{};return RG[r].prov.filter(p=>M[p]).length;};
/* her tip about tonight's local champion: only while the belt is still up for grabs */
function rgProvTip(G,dest,steps,who){if(rgProvWon(G,dest))return [];const me=G.F[(G.region.trip||{}).fid];
  return [...steps,{fx:G2=>{if(me)me.morale=Math.min(100,(me.morale||0)+3);}},{n:"nar",t:me?`${me.name}把建议记在手机里 · 士气 +3`:"大家都把建议记在手机里"}];}
/* the camp girl who sulks takes turns: everyone on the trip who is close to you (bond 40+), round and round */
function rgJealGirl(G){const R=G.region,TP=R&&R.trip&&R.trip.party,L=CANON_IDS.map(id=>G.F[id]).filter(f=>f&&f.camp==="player"&&(f.bond||0)>=40&&(!TP||TP.includes(f.id))).sort((a,b)=>(b.bond||0)-(a.bond||0));
  return L.length?L[((R&&R.jealN)||0)%L.length]:null;}
const RG_JEALP={
  near:{kati:["经理……{c}是不是站得太近了，我只是注意到而已","{c}人好好哦……只对经理一个人"],
   mali:["茉莉也想要经理站近一点嘛～……开玩笑的（不是开玩笑）","{c}好可爱哦～茉莉没有吃醋啦，只是有一点点笑不出来～"],
   rin:["刚才经理跟{c}之间的距离，低于平均值，只是数据而已","{c}……我把这个名字加进笔记本了，标题是“无法控制的变数”"],
   ploy:["笑成那样是怎样……没有，我什么都没说","……我先去车上等，不是在闹别扭，只是很热"],
   fah:["喂！{c}！经理是诗里猜拳馆的！……我是说，拳馆的经理啦！","干嘛笑成那样！……珐才没有在看哦！"]},
  date:{kati:["经理刚才跟{c}去走走了吗……没有，我没有问","我没有闹别扭哦……我只是要先去睡了，而且没有开灯等你"],
   mali:["茉莉看到了哦～是跟{c}去的对吧……茉莉也想去","茉莉帮经理留了点心……不过等太久了，已经吃掉一半了～"],
   rin:["跟{c}出去两小时十二分钟，我没有计时哦，只是刚好看到时钟","我不是坐在大厅等，我是来看报纸的……昨天的"],
   ploy:["跟{c}去了啊，很好啊……干嘛还要问","我没有在等哦，房间灯开着是因为在看书……同一本，同一页，一整晚"],
   fah:["哦，是跟{c}去的对吧！珐没有闹别扭！只是……肚子饿！","珐才不在乎！……不过你还帮{c}拿东西对吧，珐看到了哦！"]}};
/* kind: "near" when she is standing next to the champion, "date" after a night out with her */
/* v1.91.486 (Man): a sworn friend (friendship route) doesn't sulk — she teases like a friend, no morale cost */
/* v1.91.563: one line a girl was heard on every trip (Rin's 16 times in one run) — three each now, in turn */
const RG_FRTEASE={kati:["经理跟{c}去了啊！下次也约我嘛，我想认识{c}","见到{c}了吗？她最近在练什么……我只是问问哦，才没有要偷偷跟着练！","{c}喜欢椰香饼吗！下次我托你带给她，要热腾腾的那种"],
 mali:["是跟{c}去的对吧～跟茉莉说嘛，哪家好吃，茉莉要记下来～","茉莉闻到衣服上有好吃的味道～{c}带你去吃了什么，全部说出来哦","{c}能吃辣吗～茉莉做一罐辣酱，你帮忙带给她"],
 rin:["跟{c}去的吗，很好，从最接近的人取得对手情报，晚点说给我听","今天你比上次出门晚回来十二分钟……我没有计时，只是常常看钟","{c}还好吗……我是以朋友的身份问的，今天不是以分析师的身份"],
 ploy:["跟{c}去了啊，很好，她也需要圈内的朋友","{c}啊，那孩子不错。帮我转告她，我在等着看她下一场","回来了？跟{c}吃过饭了吗……我给你留了一盘，不吃也没关系"],
 fah:["跟{c}去走走了啊！下次也约珐嘛！珐要跟她赛跑","{c}踢得重不重、跑得快不快，全部告诉我！珐才不是想知道，只是必须知道！","又跟{c}出去了！那明天也要跟珐去吃香肠……是以朋友的身份啦，想那么多干嘛！"]};
function rgJealStep(G,champ,mood,kind){const g=rgJealGirl(G);if(!g)return [];if((typeof isFriendz==="function"&&isFriendz(G,g.id))||(typeof platonic==="function"&&platonic(G,g.id))||(typeof isPact==="function"&&isPact(G,g.id))){const T=RG_FRTEASE[g.id]||["跟{c}去了啊，好玩吗"];return [{n:g.id,f:"happy",l:"casual",t:T[(G.region.frN||0)%T.length].replace(/\{c\}/g,champ)},{fx:G2=>{G2.region.frN=(G2.region.frN||0)+1;}}];}const R=G.region,P=(RG_JEALP[kind||"date"]||RG_JEALP.date)[g.id]||["…"],k=Math.floor((R.jealN||0)/2)%P.length;
  return [{n:g.id,f:"pout",l:"casual",t:P[k].replace(/\{c\}/g,champ)},{fx:G2=>{const R2=G2.region;R2.jealN=(R2.jealN||0)+1;if(mood){const f=G2.F[g.id];if(f)f.morale=Math.max(0,(f.morale||0)-mood);}}}];}
const RG_PROV={};
const RG_DATE={};
const RG_DATEP={};
/* ---------- North: Baibua carries her father's ring notebook — one page a province ---------- */
{const B=rgLine("baibua");
 const book=(G,r)=>{const n=rgProvN(G,r);return n>=4?[B("happy","四页都齐了……剩下最后一页，爸爸写了标题，却从来没贴过票：“清迈”，那一页，我会在我家的擂台等经理"),{n:"nar",t:"拜布爸爸的擂台手册，集齐 4/4 页"}]
   :[{n:"nar",t:`拜布爸爸的擂台手册 ${n}/4 页 · 剩下的页，拜布会在抵达该府时打开给你看`}];};
 RG_PROV.chiangrai=(G,D)=>{const opp=REGION.oppName(G,"chiangrai"),kati=rgInT(G,"kati");return {
  meet:[{n:"nar",bg:"hill",t:"拳馆的车转进清莱，天空清朗到看得见最远的山，白庙前的停车场上，只有一个人站着挥舞粉红手帕"},
   B("happy","清莱到了！我从七点就在等……没有等很久啦，才三个小时"),
   ...rgProvTip(G,"chiangrai",[B("happy",`${opp}是这附近寺庙的弟子，绝招叫白庙之肘，像寺庙一样洁白，却像玻璃一样锋利`),B("happy","第一回合她会等我们先进去，先别急哦")],"拜布")],
  body:[{n:"nar",bg:"whitetemple",t:"拜布带大家走过白色的桥进入寺庙，阳光照在玻璃上，整座佛殿闪闪发亮，她在树下的长椅停下，从篮子里拿出一本旧布面手册"},
   B("happy","是爸爸的擂台手册，他年轻时在北部到处打拳，到哪个府就把拳赛票贴在一页"),
   B("happy","这页是清莱，爸爸第三回合击倒获胜，票的下面写着：“清莱的天空最清朗”"),
   B("flustered","我一直很想照着这本手册走一遍，可是没有人陪……今年刚好诗里猜拳馆来了",{choice:[
    {t:"“那这趟旅程，就一起照着爸爸的手册走吧”",fx:G2=>rgMeet(G2,"baibua",2),then:[B("flustered","……一起……好，每个府我都会带着手册来")]},
    {t:"可以看看别的页吗",fx:G2=>rgMeet(G2,"baibua",1),then:[B("happy","别的页要等到那个府才行哦，我会一页一页打开给你看，不准偷看")]},
    {t:"“你保存得这么好，爸爸一定很高兴”",fx:G2=>rgMeet(G2,"baibua",2),then:[B("sad","爸爸已经忘了有这本手册，我是在家里屋子底下的箱子里找到的……"),B("happy","不过我会替爸爸记住")]}]}),
   ...rgIf(kati,[{n:"kati",with:"baibua",f:"happy",l:"casual",t:"拜布，手册里有程逸那页吗"},B("happy","有哦，是最厚的一页，到了再跟卡蒂说")]),
   ...rgJealStep(G,"拜布",0,"near"),
   B("happy","爸爸贴了四个府的票，清莱、难府、程逸、南邦……这四页里，只有一页爸爸没贴赢票，经理猜猜看是哪一页"),
   ...book(G,"north")]};};
 RG_PROV.nan=(G,D)=>{const opp=REGION.oppName(G,"nan");return {
  meet:[{n:"nar",bg:"river",t:"蜿蜒山路下山进入难府城，河边停着一排细长的龙舟，拜布坐在一艘船头上晃着脚"},
   B("happy","经理！这边！小心滑倒哦，码头长青苔"),
   ...rgProvTip(G,"nan",[B("happy",`${opp}从小就是龙舟桨手，腿硬得像船桨，绝招是难府龙舟膝`),B("happy","别让她抓到脖子哦，被锁住再来膝撞，会痛很久的")],"拜布")],
  body:[{n:"nar",bg:"temple",t:"拜布带大家去普名寺，佛殿墙上画着男人在女人耳边低语，观光客挤着拍照"},
   B("happy","这幅画叫“布曼雅曼”，大家叫它爱的耳语……他在低语什么，没有人知道"),
   B("flustered","大家喜欢摆一样的姿势拍照……我……我不是在邀你拍哦，只是介绍而已",{choice:[
    {t:"邀她摆画中的姿势拍照",fx:G2=>rgMeet(G2,"baibua",3),then:[{n:"nar",t:"拜布像雕像一样站了三秒，然后快快地点头"},B("flustered","……说什么悄悄话都行，不过别让我听见哦，不然照片里会脸红"),{n:"nar",t:"照片拍糊了，因为按快门时拜布刚好转头，不过她还是要了那张糊掉的照片"}]},
    {t:"“如果只能说一句悄悄话，你会说什么”",fx:G2=>rgMeet(G2,"baibua",2),then:[B("flustered","……“先别回清迈”……咦，我家也在清迈啊！我都忘了！")]},
    {t:"称赞画师的手艺",fx:G2=>rgMeet(G2,"baibua",1),then:[B("happy","画师是傣仂人，画里筒裙的花纹，跟我奶奶的布一模一样")]}]}),
   ...rgJealStep(G,"拜布",0,"near"),
   {n:"nar",t:"离开寺庙前，拜布打开爸爸的擂台手册，难府那页只有一张票，没有写赢，只有爸爸的字迹：“改天再来”"},
   B("sad","爸爸在这里输了，然后就再也没能回来，膝盖先受了伤"),
   B("happy","要是诗里猜拳馆拿到难府的腰带……我可以在爸爸的话下面接着写“我来了”吗"),
   ...book(G,"north")]};};
 RG_PROV.uttaradit=(G,D)=>{const opp=REGION.oppName(G,"uttaradit"),kati=rgInT(G,"kati");return {
  meet:[{n:"nar",bg:"tasao_shrine",t:"程逸府政厅前，断刀将军披猜的雕像双手持刀站着，其中一把断了一半，拜布在底座前合掌行礼"},
   B("happy","到程逸了，他绍派的故乡……我兴奋到整晚睡不着"),
   ...rgProvTip(G,"uttaradit",[B("happy",`${opp}用的是披猜断刀肘，左肘是骗人的，右肘才是真的`),B("happy","看到左肘来，退半步就够了，退一整步她会跟进来")],"拜布")],
  body:[B("happy","经理知道吗，他一直战斗到断了一把刀，还是没有退"),
   B("sad","昨天金龙度假村的流氓又来对水疗馆的招牌丢石头……有些日子，我觉得自己也已经断了一把刀",{choice:[
    {t:"“刀断了还有另一把，而且还有人站在你身边”",fx:G2=>rgMeet(G2,"baibua",3),then:[B("flustered","……站在身边的人……好，我会记住这句话")]},
    {t:"问金龙度假村的事",fx:G2=>rgMeet(G2,"baibua",2),then:[B("sad","他们想要我家河边的地来扩建度假村，我们不卖，就每星期派人来闹……我们拳馆每次都反击，可是我累了"),B("happy","不过跟经理说完，心就轻了一半")]},
    {t:"邀她先去吃兰撒果，脑袋才会清爽",fx:G2=>rgMeet(G2,"baibua",2),then:[B("happy","拉帕莱的兰撒果是全世界最甜的！我知道好吃的店，走走走")]}]}),
   {n:"nar",t:"拜布打开爸爸的擂台手册，程逸那页果然最厚，拳赛票之间贴着一片干菩提叶"},
   B("happy","这片菩提叶是爸爸在他绍拳师祠堂前捡的，爸爸说到哪里打拳都行，可是要先来这里拜祖师"),
   ...rgIf(kati,[{n:"kati",f:"surprised",l:"casual",with:"baibua",t:"他绍拳师的祠堂……在这座城市吗"},B("happy","在哦，一起去吧，卡蒂，有空我就带你去")]),
   ...rgJealStep(G,"拜布",0,"near"),
   ...book(G,"north")]};};
 RG_PROV.lampang=(G,D)=>{const opp=REGION.oppName(G,"lampang");return {
  meet:[{n:"nar",bg:"lampang_street",t:"南邦市的早晨，色彩鲜艳的马车在路边小跑，一辆停在饭店前等着，坐在车夫旁边的人挥手挥得帽子差点飞走"},
   B("happy","上马车吧！我订了两辆……经理跟我坐前面那辆哦，因为后面那辆……已经满了"),
   ...rgProvTip(G,"lampang",[B("happy",`${opp}用的是南邦铁马蹬，踹得像马踢一样重`),B("happy","不过踹完会有半拍失去重心，那时候就反击")],"拜布")],
  body:[{n:"nar",t:"马车经过旺河边的老木屋，马甩了一下头，拜布吓得紧紧抓住经理的袖子"},
   B("flustered","我……我有点怕马，小时候帽子被马吃掉",{choice:[
    {t:"“抓着就好，不用放开”",fx:G2=>rgMeet(G2,"baibua",3),then:[B("flustered","……好"),{n:"nar",t:"拜布一直抓着袖子直到马车停下，停下后还忘了放手，又过了一分钟"}]},
    {t:"“这匹马很温柔啦，你看”",fx:G2=>rgMeet(G2,"baibua",2),then:[B("happy","……咦，它真的转过来看我了，眼睛好大")]},
    {t:"“北部冠军怕马啊”",fx:G2=>rgMeet(G2,"baibua",1),then:[B("pout","……不可以跟别人说哦，尤其是塔婷")]}]}),
   {n:"nar",bg:"market",t:"马车停在公鸡碗的店前，拜布挑了好久，久到车夫在座位上睡着了"},
   B("happy","爸爸的饭碗上个月破了，他用了二十年，我要买个新的给他"),
   {n:"nar",t:"拜布打开爸爸的擂台手册，南邦那页有赢票和字迹：“赢了，可是腿痛，铁马踹得很重”"},
   B("sad","这是爸爸退休前的最后一张票……之后爸爸就一直待在拳馆，只教我一个人"),
   ...rgJealStep(G,"拜布",0,"near"),
   ...book(G,"north")]};};
 /* her night out, the first time in each province */
 RG_DATE.chiangrai=G=>[{n:"nar",bg:"night_north",t:"晚上八点整，清莱市中心的钟楼随着音乐变换灯光，拜布拉着经理的袖子跑，刚好赶上"},
   B("happy","刚好赶上！这座钟楼跟白庙是同一个人盖的哦，每个整点都会变换灯光"),
   B("flustered","两年前我来这里打拳时一个人来看……周围的人全都成双成对",{choice:[
    {t:"“今年不是一个人来了哦”",fx:G2=>rgMeet(G2,"baibua",2),then:[B("flustered","……嗯，今年不是一个人来了"),{n:"nar",t:"灯光从金色变成粉红色，拜布看着灯，直到歌曲结束都不肯转头看过来"}]},
    {t:"邀她等着看九点那场",fx:G2=>rgMeet(G2,"baibua",3),then:[B("happy","好啊！……等的时候先去吃云南番茄米线吧，我肚子饿了")]},
    {t:"拍灯光的照片给她爸爸看",fx:G2=>rgMeet(G2,"baibua",1),then:[B("happy","好啊，爸爸喜欢漂亮的东西……不过爸爸一定会问是谁拍的")]}]})];
 RG_DATE.nan=G=>[{n:"nar",bg:"night_north",t:"难府广场夜市，人们坐在普名寺前的草席上吃饭，拜布已经先铺好一张小草席，大小刚好坐两个人"},
   B("happy","我买好米饼和香肠了，这张草席……店里只剩小的了，不是故意的哦"),
   {n:"nar",t:"民俗乐团演奏着北部乐器，孩子们在佛殿前跳舞，墙上的爱的耳语打着昏黄的灯光",choice:[
    {t:"在她耳边低语：“谢谢你带我来”",fx:G2=>rgMeet(G2,"baibua",3),then:[{n:"nar",t:"米饼从拜布手里掉了下来"},B("flustered","……经理！就在那幅画正下方哦！大家全看见了……")]},
    {t:"问她奶奶的事",fx:G2=>rgMeet(G2,"baibua",2),then:[B("happy","奶奶教我织布，可是我每一条都织歪，奶奶就说你还是去打拳好了")]},
    {t:"静静坐着听音乐",fx:G2=>rgMeet(G2,"baibua",2),then:[{n:"nar",t:"三首歌结束，到了第四首，拜布把头靠在经理肩上，假装睡着了"}]}]}];
 RG_DATE.uttaradit=G=>[{n:"nar",bg:"khaosoi",t:"难河边的粥店，拜布点了两碗鱼粥，然后把一篮兰撒果推到桌子中央"},
   B("sad","我练习跟爸爸讲话已经三天了，说我会自己照顾拳馆，不用担心……可是一看到爸爸的脸，每次都讲不出口"),
   B("flustered","经理可以当我爸爸吗……让我练习说一次",{choice:[
    {t:"压低声音：“说吧，孩子”",fx:G2=>rgMeet(G2,"baibua",3),then:[B("happy","哈哈，爸爸的声音没有那么低！"),B("happy","……爸爸，我会自己照顾莲花他绍拳馆，爸爸让膝盖好好休息吧……我说出来了！全部都说出来了！")]},
    {t:"“跟我练可以，不过真的那天，我也会站在你旁边”",fx:G2=>rgMeet(G2,"baibua",3),then:[B("flustered","……说好了哦，有人站在旁边，我一定说得出来")]},
    {t:"“先吃兰撒果吧，吃饱了就有勇气”",fx:G2=>rgMeet(G2,"baibua",1),then:[B("happy","好……我已经吃了十颗，还是没有勇气")]}]})];
 RG_DATE.lampang=G=>[{n:"nar",bg:"night_north",t:"旺河边的康塔步行街，老木楼亮着黄色灯光，拜布紧紧抱着装公鸡碗的袋子，好像怕它破掉"},
   B("flustered","经理可以帮我拿一下吗……不是说重，只是我想空出手来……好买点心！",{choice:[
    {t:"接过袋子，伸出另一只手",fx:G2=>rgMeet(G2,"baibua",3),then:[{n:"nar",t:"拜布看着那只伸出的手，久到有人撞到她肩膀，然后慢慢握住两根指尖"},B("flustered","……先两根手指就好哦")]},
    {t:"帮她拿袋子，一起去买点心",fx:G2=>rgMeet(G2,"baibua",2),then:[B("happy","西瓜味炸米饼！南邦名产，我买了两袋，一袋给经理")]},
    {t:"“小心碗别打破了”",fx:G2=>rgMeet(G2,"baibua",1),then:[B("pout","……好，我自己拿就好")]}]})];
 /* her usual nights after that, in turn */
 RG_DATEP.baibua=[
  G=>[{n:"nar",bg:"night_north",t:"今晚步行街人很多，拜布走得很慢，好让经理跟得上"},B("flustered","要是走散的话……可以抓住我的袖子哦"),{n:"nar",t:"手好几次差点碰在一起，可是谁都没说什么"}],
  G=>[{n:"nar",bg:"fair",t:"饭店附近的庙会有射气球摊，拜布十次只中一次，拿到一只小象娃娃"},B("flustered","拿去吧……这只象的脸长得像经理，像想睡觉的时候")],
  G=>[{n:"nar",bg:"rooftop_nan",t:"饭店屋顶上，寒风很大，满天星星，拜布解下提花围巾，替经理围上"},B("happy","我比较不怕冷……我一辈子都在北部"),{n:"nar",t:"五分钟后，拜布打了两个喷嚏，却不肯把围巾要回去"}]];
}

/* ---------- Isan: Tabtim's somtam card — one stamp a province, the prize waits in Korat ---------- */
{const T=rgLine("tabtim");
 const card=(G)=>{const n=rgProvN(G,"isan");return n>=4?[T("happy","四格都集满了！奖品是……第五臼凉拌木瓜，塔婷在呵叻老家亲手舂，等你们来披迈抢奖杯的时候"),T("happy","要是输了，塔婷还是会舂给你，不过放三十根辣椒，哈哈"),{n:"nar",t:"塔婷的凉拌木瓜集点卡，集满 4/4 格"}]
   :[{n:"nar",t:`塔婷的凉拌木瓜集点卡 ${n}/4 格 · 剩下的格子在其他府等着`}];};
 RG_PROV.udon=(G,D)=>{const opp=REGION.oppName(G,"udon"),ploy=rgInT(G,"ploy");return {
  meet:[{n:"nar",bg:"lotuslake",t:"早上五点半，塔婷约大家在农汉湖码头集合，三艘小船等在那里，塔婷戴着宽边帽站在船头，双手挥着船桨"},
   T("happy","经理早安！快上船哦，红莲只在早上开，晚了就全都合起来了"),
   ...rgProvTip(G,"udon",[T("happy",`${opp}用的是红莲盛开踢，踢得又高又美，像莲花绽放，可是开得慢`),T("happy","她踢之前每次都会先抬高膝盖，一看到膝盖抬起来，就踏进去拦住她")],"塔婷")],
  body:[{n:"nar",t:"船划到湖中央，红莲开满整片水面，一望无际，薄雾飘在水上，大家同时安静下来"},
   T("happy","漂亮吧！塔婷每年都跟妈妈来这里"),
   {n:"nar",t:"塔婷从腰包里掏出一张厚纸卡，上面用麦克笔写着“四府凉拌木瓜集点卡，塔婷认证”，有四个空格"},
   T("happy","腰带有四条，凉拌木瓜也有四家！到哪个府，塔婷就带你们去那个府最厉害的店，四格吃满……有奖品哦",{choice:[
    {t:"问奖品是什么",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("flustered","不能说！……等集满四格再说，不准再问")]},
    {t:"问第一格是哪家店",fx:G2=>rgMeet(G2,"tabtim",1),then:[T("happy","湖边努阿姨家的米线凉拌木瓜，米线堆满整盘")]},
    {t:"“我不太能吃辣”",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("happy","没问题！塔婷帮你点微辣的……五根，塔婷的微辣是五根，哈哈")]}]}),
   {n:"nar",bg:"somtam_stall",t:"那天近中午，在农汉湖边的努阿姨店，塔婷在第一格盖上臼形印章，然后写下小小的字：“好吃，四根半辣椒”"},
   T("sad","以前爸爸也带塔婷来这里钓鱼……在塔婷不打拳头、改成踢腿之前"),
   T("happy","咦！干嘛摆那种表情，继续吃凉拌木瓜啊，第一格要吃到盘底朝天！"),
   ...rgIf(ploy,[{n:"ploy",with:"tabtim",f:"happy",l:"casual",t:"塔婷……呵叻重拳家的孩子，怎么改踢腿了"},T("happy","塔婷的腿比手长啊，珀洛伊，哈哈……以后再说给你听")]),
   ...rgJealStep(G,"塔婷",0,"near"),
   ...card(G)]};};
 RG_PROV.khonkaen=(G,D)=>{const opp=REGION.oppName(G,"khonkaen");return {
  meet:[{n:"nar",bg:"dinopark",t:"孔敬市区前站着一只巨大恐龙，塔婷站在恐龙底下，举着纸牌：“欢迎诗里猜拳馆来到恐龙之乡”"},
   T("happy","经理！孔敬真的有恐龙哦，在普旺挖到了骨头，塔婷要踢得跟恐龙尾巴一样重！"),
   ...rgProvTip(G,"khonkaen",[T("happy",`${opp}用的是孔敬织绸膝，膝撞密密麻麻像织布机，一直织到我们没力气为止`),T("happy","别在内围待太久，出来用远距离踢她，在外面她不行")],"塔婷")],
  body:[{n:"nar",bg:"food",t:"塔婷带大家去考宣光的烤鸡店，脆皮烤鸡摆满桌子，螃蟹发酵鱼凉拌木瓜一大盘端上来"},
   T("happy","集点卡第二格！这家的螃蟹发酵鱼凉拌木瓜，塔婷给满分五根辣椒！"),
   {n:"nar",t:"吃饭时塔婷的手机震个不停，是家族LINE群的讯息"},
   T("happy","弟弟传丝绸的照片来，妈妈织了新的一条，要拿去卖，赚最小的弟弟的学费"),
   T("happy","塔婷是大姐，打拳的每一毛奖金都拿去当学费了，哈哈，所以塔婷只有这一件外套",{choice:[
    {t:"“你是很棒的姐姐”",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("flustered","……不要这样夸啦，塔婷都没梗了")]},
    {t:"说想买一条妈妈的丝绸",fx:G2=>rgMeet(G2,"tabtim",3),then:[{n:"nar",t:"塔婷安静了好久，是认识以来最久的一次"},T("flustered","……不用可怜我们啦，经理，不过如果你真的想要，妈妈织得真的很美，塔婷寄给你")]},
    {t:"“那塔婷自己得到什么呢”",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("sad","…"),T("happy","可以打拳啊！每天能打，塔婷就满足了")]}]}),
   ...rgJealStep(G,"塔婷",0,"near"),
   ...card(G)]};};
 RG_PROV.buriram=(G,D)=>{const opp=REGION.oppName(G,"buriram");return {
  meet:[{n:"nar",bg:"khmer",t:"帕侬蓝石宫坐落在死火山顶上，午后阳光穿过一扇扇排成一列的石门，塔婷坐在那伽阶梯上等着"},
   T("happy","到武里南了！石宫之城，足球之城……还有，闪电之城"),
   ...rgProvTip(G,"buriram",[T("happy",`${opp}用的是帕侬蓝闪电拳，又快又重像打雷，可是雷不会打中同一个地方两次`),T("happy","她打出第一拳后，会数一、二才打下一拳，就是那时候，踢进去吧")],"塔婷")],
  body:[T("happy","你知道吗，一年有四次，阳光会刚好穿过全部十五扇门，古人真会算"),
   T("happy","塔婷也一样，在擂台上每一步都算好，下了擂台什么都不算，哈哈"),
   T("sad","塔婷的爸爸以前是呵叻重拳冠军……塔婷十二岁时，因为腿长，选了踢腿没选拳头"),
   T("sad","爸爸什么都没说，可是他也从来没来看过塔婷比赛，一次都没有",{choice:[
    {t:"“总有一天爸爸一定会来看”",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("happy","……要是那天到了，塔婷会踢出这辈子最漂亮的一脚")]},
    {t:"“塔婷的踢腿也是从呵叻来的啊”",fx:G2=>rgMeet(G2,"tabtim",3),then:[T("surprised","…!"),T("flustered","经理讲这种话，塔婷要在那伽阶梯上哭出来了啦")]},
    {t:"“先笑一个吧”",fx:G2=>rgMeet(G2,"tabtim",1),then:[T("happy","哈哈，这个塔婷最拿手！")]}]}),
   {n:"nar",bg:"somtam_stall",t:"足球场旁的凉拌木瓜店，塔婷盖下第三格，然后写：“泰式加螃蟹，三根辣椒，气氛满分十分”"},
   ...rgJealStep(G,"塔婷",0,"near"),
   ...card(G)]};};
 RG_PROV.ubon=(G,D)=>{const opp=REGION.oppName(G,"ubon");return {
  meet:[{n:"nar",bg:"mekong",t:"在空尖，混浊的湄公河与靛蓝的蒙河交汇，成了双色河，塔婷站在水边的筏子上等着"},
   T("happy","乌汶到了！这个府塔婷等最久了"),
   ...rgProvTip(G,"ubon",[T("happy",`${opp}用的是守夏节蜡烛肘，肘的花样美得像游行的蜡烛，可是慢`),T("happy","如果她一直往前走，别跟她换肘，退后踢她的腿，踢到她走不动")],"塔婷")],
  body:[T("happy","这条双色河啊，流到一起了也不会轻易混在一起，并排流了好几公里"),
   T("flustered","塔婷觉得它像两个人……一个很吵，一个很安静，可是往同一个方向走……哎呀，塔婷在讲什么啊，忘掉忘掉",{choice:[
    {t:"“吵的那个是塔婷，那安静的呢”",fx:G2=>rgMeet(G2,"tabtim",3),then:[T("flustered","……不说！这样问很作弊耶！")]},
    {t:"“再说一次好吗，没听清楚”",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("pout","不说了！……一年只能说一次！")]},
    {t:"邀她跟河一起拍照",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("happy","好！站在颜色的分界线上，一人一边……哈哈")]}]}),
   {n:"nar",bg:"somtam_stall",t:"傍晚蒙河边的凉拌木瓜店，塔婷吃了半盘，拿出集点卡来盖章"},
   ...rgJealStep(G,"塔婷",0,"near"),
   ...card(G)]};};
 RG_DATE.udon=G=>[{n:"nar",bg:"night_isan",t:"那天晚上市场后面有现代莫兰演出，塔婷拉着经理的手穿过人群，站到台前"},
   T("happy","这团是乌隆最嗨的！会跳吗，不会也没关系，塔婷教你",{choice:[
    {t:"跟着塔婷跳",fx:G2=>rgMeet(G2,"tabtim",3),then:[{n:"nar",t:"经理每个动作都跳错拍，塔婷笑到坐在地上，却还是握着手不放"},T("happy","你跳得像机器人耶！……不过塔婷喜欢")]},
    {t:"拿着水在台边等",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("happy","经理连在莫兰台前都是经理，哈哈，水拿来，口好渴")]},
    {t:"帮塔婷点一首歌",fx:G2=>rgMeet(G2,"tabtim",2),then:[{n:"nar",t:"莫兰歌手在台上宣布：“这首歌有人点给台前那位红头发的妹妹！”塔婷的脸比头发还红"}]}]})];
 RG_DATE.khonkaen=G=>[{n:"nar",bg:"reservoir",t:"傍晚的肯那空湖畔，跑道上满是出来跑步的人，塔婷指着跑道"},
   T("happy","挑战跑湖一圈！输的人请糯米饭配烤猪肉串！",{choice:[
    {t:"全力冲刺",fx:G2=>rgMeet(G2,"tabtim",2),then:[{n:"nar",t:"经理输得很惨，不过最后一段，塔婷跑回头来陪在旁边一起跑"},T("happy","你输了！……不过是塔婷自己跑回来找你的，不算赢，哈哈")]},
    {t:"改邀她慢慢散步聊天",fx:G2=>rgMeet(G2,"tabtim",3),then:[T("happy","好啊，走路也行……其实塔婷的腿也很酸，只是不想说")]},
    {t:"还没跑就投降",fx:G2=>rgMeet(G2,"tabtim",1),then:[T("pout","太赖皮了！……要买十串烤肉给塔婷")]}]})];
 RG_DATE.buriram=G=>[{n:"nar",bg:"night_isan",t:"塔婷带你坐到一座小足球场的空看台上，球场的灯还亮着一半"},
   T("happy","塔婷喜欢空旷的地方，可以大喊，大嗓门的人也会累啊，要先找地方喊个够才能回家"),
   T("happy","经理要不要也喊喊看",{choice:[
    {t:"大喊“塔婷最厉害！”",fx:G2=>rgMeet(G2,"tabtim",3),then:[T("flustered","……！喊塔婷的名字干嘛啦！管场子的人都听见了！")]},
    {t:"大喊为诗里猜拳馆加油",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("happy","哈哈，真爱拳馆，塔婷也跟着喊：“诗里猜万岁……不过伊善奖杯是塔婷的！”")]},
    {t:"“我还是听塔婷喊好了”",fx:G2=>rgMeet(G2,"tabtim",2),then:[{n:"nar",t:"塔婷喊到声音沙哑，喊弟弟妹妹的学费，喊痛的膝盖，喊爸爸，然后转过来笑着，像什么都没发生过"},T("happy","舒服了！走，去吃凉拌肉末")]}]})];
 RG_DATE.ubon=G=>[{n:"nar",bg:"temple_dusk",t:"夜晚的通西孟广场，精雕细琢的巨大守夏节蜡烛立在公园中央，塔婷已经绕着看第三圈了"},
   T("happy","这支蜡烛，师傅要刻好几个月，只要一点点失手就得重来"),
   T("flustered","塔婷性子急，从来没刻成过一次……可是如果是塔婷想送的人，塔婷觉得自己也能等好几个月",{choice:[
    {t:"“你在等谁吗”",fx:G2=>rgMeet(G2,"tabtim",3),then:[T("flustered","……这么直接问，塔婷要怎么回答啦！")]},
    {t:"买一支小雕花蜡烛给她",fx:G2=>rgMeet(G2,"tabtim",3),then:[{n:"nar",t:"回去的路上，塔婷一直双手捧着那支小蜡烛，不肯放进包包"}]},
    {t:"“性子急也好啊，擂台上踢得快”",fx:G2=>rgMeet(G2,"tabtim",1),then:[T("happy","没错！经理最懂塔婷了，哈哈")]}]})];
 RG_DATEP.tabtim=[
  G=>[{n:"nar",bg:"night_isan",t:"饭店前的凉拌木瓜店还开着，塔婷点了三盘"},T("happy","这家超好吃……哈哈哈，辣到流眼泪了"),{n:"nar",t:"塔婷的笑声响遍整间店，可是经理递上卫生纸时，她安静了一会儿"}],
  G=>[{n:"nar",bg:"night_isan",t:"饭店前的卡拉OK店，塔婷大声唱着乡村歌曲，唱到甜蜜的那段就把麦克风递给经理"},T("flustered","这段你唱啦！……就是说想你的那段，塔婷唱不出来，会害羞")],
  G=>[{n:"nar",bg:"night_isan",t:"通宵市场，塔婷点了两份平底锅煎蛋，吃完自己的，就盯着经理那份"},T("happy","那颗荷包蛋一直在看塔婷耶……它想要塔婷吃掉，哈哈")]];
}

/* ---------- South: Chaba picks one shell a province for her brother's wind chime ---------- */
{const C=rgLine("chaba");
 const chime=(G)=>{const n=rgProvN(G,"south");return n>=4?[C("happy","……四个，齐了"),C("flustered","要在普吉串绳子……经理，来帮忙串，来抢奖杯的时候"),{n:"nar",t:"查芭的贝壳风铃，集满 4/4 个"}]
   :[{n:"nar",t:`查芭的贝壳风铃 ${n}/4 个 · 下一个在其他府等着`}];};
 RG_PROV.chumphon=(G,D)=>{const opp=REGION.oppName(G,"chumphon");return {
  meet:[{n:"nar",bg:"phuket_beach",t:"早晨的通瓦兰海滩，褪色的边车机车停在沙滩上，查芭蹲在水边，直到拳馆的车停好才转过头来"},
   C("happy","……到了，春蓬，南部的门户"),
   ...rgProvTip(G,"chumphon",[C("happy",`${opp}用海鸥俯冲踢……从上面扑下来，很快`),C("happy","……可是扑下来就得再飞起来，她飞起来的时候，进去")],"查芭")],
  body:[{n:"nar",t:"查芭弯腰捡起一枚橘粉色的贝壳，用海水洗干净，举起来对着阳光看"},
   C("happy","……给哥哥"),
   C("happy","哥哥不能离家太久，查芭去哪里，就捡贝壳回去给他，做成风铃，挂在窗边"),
   C("flustered","……四个府，四枚，齐了就串起来……帮忙找，好吗",{choice:[
    {t:"弯下腰认真帮忙找",fx:G2=>rgMeet(G2,"chaba",3),then:[{n:"nar",t:"十分钟后，经理递出一枚歪歪的爱心贝壳，查芭看了好久，然后收进衬衫口袋，而不是贝壳袋"},C("flustered","……这个，不给哥哥")]},
    {t:"“哥哥一定会喜欢”",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","……嗯，哥哥喜欢海的声音")]},
    {t:"“怎么不带哥哥一起来呢”",fx:G2=>rgMeet(G2,"chaba",1),then:[C("sad","……有一天，等哥哥的腿好一点")]}]}),
   {n:"nar",t:"离开海滩前，查芭一句话都没说，发给每人一串小香蕉，只有递给经理时开了口"},
   C("happy","……这串，最甜"),
   ...rgJealStep(G,"查芭",0,"near"),
   ...chime(G)]};};
 RG_PROV.surat=(G,D)=>{const opp=REGION.oppName(G,"surat"),mali=rgInT(G,"mali");return {
  meet:[{n:"nar",bg:"market",t:"近午的塔皮河边市场，查芭站在生蚝摊前，手里提着两袋红毛丹"},
   C("happy","……素叻，猜也离这里不远"),
   ...rgProvTip(G,"surat",[C("happy",`${opp}用敦萨牡蛎壳肘……把身体闭得紧紧的，像牡蛎`),C("happy","……等她自己打开，她出肘的时候，下面是空的")],"查芭")],
  body:[{n:"nar",t:"查芭帮大家撬大颗生蚝，手快到连摊贩都转头来看"},
   C("happy","……哥哥教我撬的，小时候"),
   ...rgIf(mali,[{n:"mali",with:"chaba",f:"happy",l:"casual",t:"查芭姐撬得跟以前一样快……"},C("happy","……吃吧")]),
   C("happy","……会撬吗",{choice:[
    {t:"请查芭帮你撬一颗",fx:G2=>rgMeet(G2,"chaba",3),then:[{n:"nar",t:"查芭撬开盘子里最大的一颗，挤上柠檬，撒上油葱，放在经理面前，整个过程都没看经理一眼"}]},
    {t:"自己撬撬看",fx:G2=>rgMeet(G2,"chaba",2),then:[{n:"nar",t:"刀子一滑，查芭及时抓住经理的手"},C("flustered","……笨手笨脚，不用撬，我来撬")]},
    {t:"问她哥哥的事",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","……哥哥是村里最会撬生蚝的，现在也厉害，坐着就能撬")]}]}),
   {n:"nar",t:"有一片蚝壳内侧泛着彩虹般的珍珠光，查芭用水洗干净，包上卫生纸收起来"},
   ...rgJealStep(G,"查芭",0,"near"),
   ...chime(G)]};};
 RG_PROV.nakhonsi=(G,D)=>{const opp=REGION.oppName(G,"nakhonsi");return {
  meet:[{n:"nar",bg:"phrathat",t:"洛坤的大舍利寺前，金顶白塔高耸入云，查芭站在树下等着，跟每次一样面无表情"},
   C("happy","……洛坤，咖喱饭好吃，先去吃，再说话"),
   ...rgProvTip(G,"nakhonsi",[C("happy",`${opp}用皮影戏拳……动得多，骗得多，像操作皮影一样`),C("happy","……看脚，不看手，脚不会骗人")],"查芭")],
  body:[{n:"nar",bg:"nangtalung",t:"那天下午，查芭带大家去一间老字号皮影戏馆，师傅正在牛皮上敲凿花纹，做出丑角的形状"},
   C("happy","……查芭喜欢阿腾，面无表情，不笑，可是观众会笑",{choice:[
    {t:"“跟查芭很像耶”",fx:G2=>rgMeet(G2,"chaba",3),then:[C("flustered","……不像"),{n:"nar",t:"可是离开店时，查芭买了一个小小的阿腾皮影，递给经理"}]},
    {t:"请查芭操作皮影看看",fx:G2=>rgMeet(G2,"chaba",2),then:[{n:"nar",t:"查芭举起阿腾，压低声音用南部腔说：“诗里猜的经理，没有阿腾好看”，大家笑翻了，查芭依然面无表情"}]},
    {t:"买皮影送给查芭的哥哥",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","……哥哥喜欢阿腾，会跟风铃挂在一起")]}]}),
   {n:"nar",bg:"phuket_beach",t:"回程时，查芭在郊外的海滩停下来，低头找了好久，捡起一枚虎斑贝壳"},
   ...rgJealStep(G,"查芭",0,"near"),
   ...chime(G)]};};
 RG_PROV.songkhla=(G,D)=>{const opp=REGION.oppName(G,"songkhla");return {
  meet:[{n:"nar",bg:"samila",t:"傍晚的萨米拉海滩，金色美人鱼像坐在岩石上梳头，查芭双手抱胸站在雕像旁，表情一样没有变化"},
   C("happy","……宋卡，最远，开车还撑得住吗"),
   ...rgProvTip(G,"songkhla",[C("happy",`${opp}用萨米拉美人鱼踢……踢了就退，退了就踢，像海浪`),C("happy","……别追，站着等，海浪自己会回来")],"查芭")],
  body:[C("happy","……大家喜欢来摸美人鱼的头发，说会变聪明"),
   C("flustered","……查芭高三考试前摸过，考不及格",{choice:[
    {t:"忍不住笑出来",fx:G2=>rgMeet(G2,"chaba",2),then:[C("pout","……好笑吗"),{n:"nar",t:"查芭瞪了一眼，不过嘴角动了一下"}]},
    {t:"“再摸一次，求每场都赢”",fx:G2=>rgMeet(G2,"chaba",3),then:[{n:"nar",t:"查芭伸手碰了碰美人鱼的头发，然后转头看过来"},C("flustered","……许了，也帮经理许了")]},
    {t:"“考试没过，可是当上地区冠军了呢”",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","……嗯，这样比较好")]}]}),
   {n:"nar",t:"查芭走到水边，捡起一枚小小的白色贝壳，先递给经理拿着"},
   ...rgJealStep(G,"查芭",0,"near"),
   ...chime(G)]};};
 RG_DATE.chumphon=G=>[{n:"nar",bg:"andaman",t:"夜晚的春蓬河口，鱿鱼船亮着绿灯排满海面，像一座水上城市，查芭坐在码头上晃着脚"},
   C("happy","……哥哥以前也开那种船出海，查芭坐在这里等，数灯"),
   C("flustered","……今晚，陪我一起数，好吗",{choice:[
    {t:"坐下来一起数灯",fx:G2=>rgMeet(G2,"chaba",3),then:[{n:"nar",t:"数到一百四十二艘，查芭从四十就靠着肩膀睡着了，经理一个人数到最后"}]},
    {t:"“数错了，那里是两艘”",fx:G2=>rgMeet(G2,"chaba",2),then:[C("pout","……重来"),{n:"nar",t:"查芭重数了三次，像是故意数错"}]},
    {t:"买烤鱿鱼来坐着吃",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","……打得好")]}]})];
 RG_DATE.surat=G=>[{n:"nar",bg:"night_south",t:"塔皮河边的步行街，查芭经过娃娃店，在一只圆滚滚的海豹娃娃前停了三秒，然后若无其事地继续走",choice:[
    {t:"折回去买给她",fx:G2=>rgMeet(G2,"chaba",3),then:[C("flustered","……没有想要"),{n:"nar",t:"可是查芭一路紧紧抱着海豹娃娃，直到饭店门口"}]},
    {t:"“喜欢那只啊”",fx:G2=>rgMeet(G2,"chaba",2),then:[C("flustered","……没有"),C("flustered","……一点点")]},
    {t:"假装没注意到",fx:G2=>rgMeet(G2,"chaba",1),then:[{n:"nar",t:"到饭店前，查芭又回头看了娃娃店两次"}]}]}];
 RG_DATE.nakhonsi=G=>[{n:"nar",bg:"night_south",t:"洛坤深夜的茶馆，挤满看足球的人，查芭点了两杯热茶和一盘印度咸煎饼"},
   C("happy","……茶馆，南部人什么都在这里讲，政治、拳赛、狗"),
   C("happy","……要讲什么呢",{choice:[
    {t:"“讲查芭的事”",fx:G2=>rgMeet(G2,"chaba",3),then:[C("flustered","……我的事，没什么"),{n:"nar",t:"可是查芭讲了认识以来最长的一段自己的事，整整五句，家里的猫、哥哥、大海，然后停住，脸红了"}]},
    {t:"“讲拳赛”",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","……可以，讲一整晚都行"),{n:"nar",t:"两个人在餐巾纸上画作战计划，画满整张桌子"}]},
    {t:"“不用说话，静静坐着就好”",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","……喜欢这样")]}]})];
 RG_DATE.songkhla=G=>[{n:"nar",bg:"night_south",t:"夜晚的宋卡老城街道，旧中式楼房亮着橘灯，查芭在一面壁画前停下，画着两个孩子共骑一辆机车"},
   C("happy","……像查芭跟哥哥，小时候"),
   C("flustered","……帮我拍照，我站在画旁边",{choice:[
    {t:"帮她拍，然后邀她合照",fx:G2=>rgMeet(G2,"chaba",3),then:[{n:"nar",t:"合照里，查芭本来站得差半步，可是按快门的那一刻，她靠了过来"}]},
    {t:"帮她从各种角度拍",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","……这个角度，好，传给哥哥")]},
    {t:"“笑一个嘛”",fx:G2=>rgMeet(G2,"chaba",2),then:[{n:"nar",t:"查芭笑到眼睛都眯起来，这是她第一次在照片里笑，然后赶紧要看照片想删掉，可是经理不给"}]}]})];
 RG_DATEP.chaba=[
  G=>[{n:"nar",bg:"andaman",t:"饭店前的海滩，夜晚的大海很安静，只有海浪声"},C("happy","……晚上的海很美"),{n:"nar",t:"查芭没再说什么，不过一直站在旁边，直到海水涨到脚踝"}],
  G=>[{n:"nar",bg:"andaman",t:"查芭骑边车载你去郊外的海岬，看月亮从海上升起"},C("happy","……不用说话，看就好"),{n:"nar",t:"整轮月亮浮出水面，查芭转头看经理有没有在看，然后很快转回去"}],
  G=>[{n:"nar",bg:"night_south",t:"饭店前的煎饼摊，查芭点了两盘香蕉煎饼，然后两盘都放在经理面前"},C("happy","……吃光，太瘦")]];
}
/* ---------- Central: Alicia shoots one vlog episode a province ---------- */
{const A=rgLine("alicia");
 const vlog=(G)=>{const n=rgProvN(G,"central");return n>=4?[A("happy","四集都齐了！特别篇……我会在大城拍，在你来抢奖杯的那天"),A("flustered","到时候我会关掉镜头，那集不上传频道……只有一个观众"),{n:"nar",t:"艾丽西亚的Vlog《四府与诗里猜拳馆》，集齐 4/4 集"}]
   :[{n:"nar",t:`艾丽西亚的Vlog《四府与诗里猜拳馆》 第 ${n}/4 集 · 下一集在下一个府拍摄`}];};
 RG_PROV.lopburi=(G,D)=>{const opp=REGION.oppName(G,"lopburi");return {
  meet:[{n:"nar",bg:"lopburi_monkeys",t:"华富里的帕甘神庙前，艾丽西亚拿着装在稳定器上的相机，戴着墨镜，肩膀上坐着两只猴子"},
   A("happy","Welcome to Lopburi～不准笑！这些猴子自己爬上来的，我没有打算让它们变成内容的一部分！"),
   ...rgProvTip(G,"lopburi",[A("happy",`${opp}很会用猴子骗人拳，左骗右骗，像猴子抢东西一样`),A("happy","不过她骗三次才会真的出拳，在心里数，第三次再闪哦")],"艾丽西亚")],
  body:[A("happy","我有个新企划，Vlog系列《四府与诗里猜拳馆》，去哪个府，我就拍一集"),
   A("flustered","不是因为想常常见到你哦！是赞助商要求的……粉丝要求的……大家都要求"),
   {n:"nar",t:"艾丽西亚肩上的猴子抓走她的墨镜，逃上佛塔",choice:[
    {t:"跑去帮她拿回墨镜",fx:G2=>rgMeet(G2,"alicia",2),then:[{n:"nar",t:"经理用一串香蕉换回墨镜，猴子看起来很满意，艾丽西亚看起来更满意"},A("flustered","……这一幕我要自己留着看，不上传频道")]},
    {t:"拍下艾丽西亚追猴子的影片",fx:G2=>rgMeet(G2,"alicia",2),then:[A("pout","不准上传！……要上传的话，得把我列为主演哦")]},
    {t:"“没戴墨镜比较美哦”",fx:G2=>rgMeet(G2,"alicia",3),then:[A("flustered","……！直播没有开着吧，没有开着对吧！")]}]},
   ...rgJealStep(G,"艾丽西亚",0,"near"),
   ...vlog(G)]};};
 RG_PROV.suphan=(G,D)=>{const opp=REGION.oppName(G,"suphan");return {
  meet:[{n:"nar",bg:"suphantower",t:"素攀市中心高塔的观景层，艾丽西亚紧靠着玻璃，把镜头对准一望无际的稻田"},
   A("happy","Good morning！从这里看得到整个素攀……这一集要开得很壮观才行"),
   ...rgProvTip(G,"suphan",[A("happy",`${opp}用的是素攀古法踢，照着教本踢得分毫不差`),A("happy","不过教本就是教本，她每次都用同样的节奏踢，抓到节奏就每一脚都能反击")],"艾丽西亚")],
  body:[{n:"nar",bg:"market",t:"那天下午在三粥市场，他钦河畔的百年木造老市场，艾丽西亚拍古早咖啡店、点心店、理发店，什么都拍，就是没拍自己"},
   A("sad","你知道吗，我频道里最多的留言是：“漂亮但不会打”，我每天练六小时，还是有人这样打字"),
   A("sad","所以我比较喜欢拍别人",{choice:[
    {t:"“那今天换我来拍你”",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"nar",t:"经理拿着相机跟着艾丽西亚走遍市场，她僵硬得像人偶走了十分钟，咬下热腾腾的点心时，才慢慢自己笑了出来"},A("flustered","……这支影片我要自己留着，不上传频道")]},
    {t:"“真正看过你打拳的人，没有人会那样打字”",fx:G2=>rgMeet(G2,"alicia",2),then:[A("happy","……你讲得好像已经挨过我的拳头了")]},
    {t:"“少看一点留言比较好哦”",fx:G2=>rgMeet(G2,"alicia",1),then:[A("pout","我知道……可是做不到，我的职业就是留言")]}]}),
   ...rgJealStep(G,"艾丽西亚",0,"near"),
   ...vlog(G)]};};
 RG_PROV.phetchaburi=(G,D)=>{const opp=REGION.oppName(G,"phetchaburi");return {
  meet:[{n:"nar",bg:"hill",t:"佛丕皇宫山的缆车站，艾丽西亚站着等，手里叠着五盒椰糖蛋羹"},
   A("happy","佛丕！最有名的椰糖蛋羹店，得一大早就排队……不是我排的哦，是助理排的……好啦，是我自己排的，一个半小时"),
   ...rgProvTip(G,"phetchaburi",[A("happy",`${opp}用的是佛丕皇宫山膝，膝盖抬得像爬山一样高，非常重`),A("happy","她每次都会先拉脖子，手一碰到你的脖子就立刻用手肘推开，不要等")],"艾丽西亚")],
  body:[{n:"nar",t:"皇宫山顶上，风很大，往下看得到整个佛丕，艾丽西亚架好相机，然后又把它放下，没有按录影"},
   A("sad","那伽的人今早打电话来，又在问联赛合约的事，我说我正在拍Vlog，就挂了"),
   A("sad","有时候我想当个普普通通的拳手，没有人认识，练完就来山上吃点心，没有镜头",{choice:[
    {t:"“现在也没有镜头啊”",fx:G2=>rgMeet(G2,"alicia",3),then:[A("flustered","……真的耶"),{n:"nar",t:"艾丽西亚拿起椰糖蛋羹咬了一大口，沾到嘴角，然后笑了，不在乎谁会看见"}]},
    {t:"“大家认识你，是因为你打得好”",fx:G2=>rgMeet(G2,"alicia",2),then:[A("happy","……你真的很会讲我想听的话")]},
    {t:"一起分椰糖蛋羹吃",fx:G2=>rgMeet(G2,"alicia",2),then:[A("happy","那盒是你的，芋头口味，我帮你选好了……不是记得你喜欢芋头哦，是巧合")]}]}),
   ...rgJealStep(G,"艾丽西亚",0,"near"),
   ...vlog(G)]};};
 RG_PROV.chanthaburi=(G,D)=>{const opp=REGION.oppName(G,"chanthaburi");return {
  meet:[{n:"nar",bg:"market",t:"星期六早上的尖竹汶宝石市场，满街商人都在看宝石，艾丽西亚坐在宝石桌前，像行家一样戴着小放大镜"},
   A("happy","今天我要教大家辨别真宝石！……其实我不会看，不过拿着放大镜看起来就很会"),
   ...rgProvTip(G,"chanthaburi",[A("happy",`${opp}用的是山竹壳拳，防守跟山竹壳一样硬，很难打穿`),A("happy","不用砸壳，一直踢她的腿就好，壳再硬，腿还是软的")],"艾丽西亚")],
  body:[{n:"nar",bg:"river",t:"那天下午，艾丽西亚带你逛尖竹汶水岸社区，老木屋沿河排开，对岸有一座大教堂"},
   A("happy","我十五岁时来这里集训，第一次有人说我打得好，而不是说我漂亮"),
   A("flustered","……那个人是卖山竹的阿姨，哈哈，她每天看我练习，然后每天免费送我一袋山竹",{choice:[
    {t:"邀她一起去找那位卖山竹的阿姨",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"nar",t:"山竹摊还在老地方，阿姨立刻认出艾丽西亚，大喊：“重拳小妞！”艾丽西亚像小孩一样跑过去抱住她"}]},
    {t:"“我也觉得你是打得好，不是漂亮”",fx:G2=>rgMeet(G2,"alicia",2),then:[A("pout","……一点都不漂亮吗"),A("flustered","开玩笑的！……谢谢你")]},
    {t:"帮忙继续拍Vlog",fx:G2=>rgMeet(G2,"alicia",1),then:[A("happy","好啊！这里光线很美，你站在那里……也要在画面里")]}]}),
   ...rgJealStep(G,"艾丽西亚",0,"near"),
   ...vlog(G)]};};
 RG_DATE.lopburi=G=>[{n:"nar",bg:"lopburi_night",t:"三峰塔前的深夜咖啡馆，猴子在电线上睡成一排像串珠，艾丽西亚从坐下来就把手机盖在桌上"},
   A("happy","今晚不直播，不拍摄，不发文……我要试试看普通人是怎么约会的"),
   A("flustered","……不是约会！我是说出来喝咖啡！",{choice:[
    {t:"“那普通人就是坐着聊天而已”",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"nar",t:"两个人聊到打烊，艾丽西亚一次都没碰手机"}]},
    {t:"“约会也可以啊”",fx:G2=>rgMeet(G2,"alicia",3),then:[A("flustered","……！是你自己说的哦，我没说，记住了")]},
    {t:"拍电线上的猴子",fx:G2=>rgMeet(G2,"alicia",1),then:[A("pout","是你来代替我拍吗……好吧，要传给我哦")]}]})];
 RG_DATE.suphan=G=>[{n:"nar",bg:"fair",t:"帕乐莱寺的庙会今晚人山人海，摩天轮慢慢转着，艾丽西亚一句话都没问就买了两张票"},
   {n:"nar",t:"车厢刚好停在最高处，凉风吹来，艾丽西亚紧抓着栏杆"},
   A("flustered","我不是怕高哦……是怕它在上面卡太久",{choice:[
    {t:"伸出手跟他握",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"nar",t:"艾丽西亚紧紧握着手直到车厢落地，然后很快放开，假装在整理头发"}]},
    {t:"指给她看全城的灯火",fx:G2=>rgMeet(G2,"alicia",2),then:[A("happy","……好美，不用拍也会记得")]},
    {t:"故意摇车厢",fx:G2=>rgMeet(G2,"alicia",1),then:[A("angry","……！下去之后你要挨一记上勾拳！")]}]})];
 RG_DATE.phetchaburi=G=>[{n:"nar",bg:"sea",t:"傍晚的七岩海滩，海鲜餐厅沿岸亮着灯，艾丽西亚脱下白靴子拿着，赤脚走在沙滩上"},
   A("happy","这双靴子是我鞋柜里最贵的，可是穿起来脚最痛……就跟名气一样",{choice:[
    {t:"“那我帮你拿靴子”",fx:G2=>rgMeet(G2,"alicia",2),then:[A("happy","……在海滩上帮人拿鞋子，观众看到一定全频道尖叫……幸好没有人看到")]},
    {t:"也脱掉鞋子，一起赤脚走",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"nar",t:"海浪冲上来，淹到两人的脚踝，艾丽西亚轻轻叫了一声，然后笑得比任何一次直播都大声"}]},
    {t:"“名气也让大家看到你打得好啊”",fx:G2=>rgMeet(G2,"alicia",1),then:[A("happy","……你真的很乐观耶")]}]})];
 RG_DATE.chanthaburi=G=>[{n:"nar",bg:"night_central",t:"尖竹汶水岸老木屋里的点心店，艾丽西亚点了两袋鸡蛋糕，然后异常安静地坐了好久"},
   A("happy","我可以问你一个问题吗，不准用拳馆经理的身份回答"),
   A("flustered","如果我不是冠军，没有频道，没有观众……你还会来跟我散步吗",{choice:[
    {t:"“会啊”",fx:G2=>rgMeet(G2,"alicia",3),then:[A("flustered","……回答得太快了，根本没想"),A("happy","……不过，我喜欢你没有想")]},
    {t:"“一定会，不过点心钱可能要你自己付了”",fx:G2=>rgMeet(G2,"alicia",2),then:[A("happy","哈哈，你真是的……好，这袋鸡蛋糕我请")]},
    {t:"“问这个干嘛”",fx:G2=>rgMeet(G2,"alicia",1),then:[A("pout","……不问了")]}]})];
 RG_DATEP.alicia=[
  G=>[{n:"nar",bg:"night_central",t:"河边的咖啡店，艾丽西亚坐在对面，打扮得像要去参加晚宴"},A("happy","别误会哦，我只是想有人陪我走走，今晚镜头已经关了……"),{n:"nar",t:"艾丽西亚整晚把手机盖在桌上，一次都没拿起来过"}],
  G=>[{n:"nar",bg:"night_central",t:"市中心的百货公司还没关，艾丽西亚把经理拖进服饰店，一件一件拿衣服在经理身上比"},A("flustered","这件，不是因为我喜欢哦，只是颜色跟我的外套很搭")],
  G=>[{n:"nar",bg:"night_central",t:"河边的冰淇淋店，艾丽西亚拍了二十张冰淇淋的照片，拍到都融化了"},A("pout","不准笑！……帮忙吃一点，免得滴下来")]];
}

/* ---------- v1.91.121 (Man): off-schedule fights — a champion's own trouble spills into a camp trip ----------
   2nd+ trip to her region (not the trip that first met her), first hotel night, once; before she joins the camp.
   Consecutive bouts, the player sends someone from the travelling party for each, no lingering injury; a loss or a retreat = try again on a later trip. */
if(typeof QK!=="undefined")Object.assign(QK,{
  jl1:{fst:"pressure",name:"穿黑皮衣的金龙手下",sprite:"rg_jinlong1",lvl:-1,tilt:{punch:1.5,power:1,iq:-2,guard:-1,comp:-1},color:"#3c6e5a",grp:"gang"},
  jl2:{fst:"inside",name:"龙哥的右手",sprite:"rg_jinlong1",lvl:-.2,tilt:{punch:1,knee:1.5,power:1,iq:-1},color:"#2f5546",grp:"gang"},
  jl3:{fst:"power",name:"龙哥 金龙流氓头头",sprite:"rg_jinlong2",lvl:.6,tilt:{power:2,punch:1.5,dur:1,foot:-1},color:"#c9a227",grp:"gang"}});
const RG_SIDE={
 north:{cid:"baibua",bg:"camp_buatasao",ring:"bg_camp_buatasao.webp",title:"计划外的比赛 · 莲花他绍水疗馆前",
  foes:[{qk:"jl1",t:"管你哪来的拳馆，老子可是踢断过电线杆的"},{qk:"jl2",t:"没力了吗，你们下一个也会睡着的"},{qk:"jl3",t:"前两个太弱了，我可没他们那么弱"}],
  between:["下一个手下卷起袖子，跨过围绳上来","龙哥脱下西装外套丢到一旁，自己走上擂台"],
  intro:G=>[{n:"nar",t:"傍晚，大家刚回到饭店，经理的手机就响了，是拜布的号码"},
   {n:"baibua",f:"sad",l:"casual",t:"经理……金龙的流氓又来水疗馆门口了，来了一整车的人"},
   {n:"baibua",f:"sad",l:"casual",t:"爸爸膝盖还在痛，却要起身出去，我拦不住他"}],
  go:"“在那里等着，我们拳馆马上过去”",no:"“今晚大家都很累，对不起”",
  noT:G=>[{n:"baibua",f:"sad",l:"casual",t:"……没关系，我懂，拳馆本来就要先照顾自己的人"},{n:"nar",t:"拜布先挂了电话，电话那头还听得到叫骂声"}],
  arrive:G=>[{n:"nar",bg:"camp_buatasao",t:"天还红着的时候，拳馆的车转进莲花他绍的巷子，五六个穿黑皮衣的男人围着被喷上红漆的按摩店招牌"},
   {n:"npc",who:"金龙手下",t:"你们哪来的拳馆，这里不关你们的事"},
   {n:"baibua",f:"angry",l:"casual",t:"我家的地不卖！谁想要，就上拳馆后面的擂台自己来拿！"},
   {n:"npc",who:"龙哥",t:"好啊，三场，全赢了我就先退，输一场，我们每天晚上都来，来到你爸签字为止"},
   {n:"coach",t:"拳馆后面的练习擂台还能用，准备好的就上，太累的话别勉强"}],
  win:G=>[{n:"nar",t:"龙哥倒在练习擂台中央，手下架着他匆匆上了厢型车"},
   {n:"npc",who:"龙哥",img:"hialong_angry",t:"给我记住！金龙老板不会就这样算了！"},
   {n:"nar",t:"一支手机掉在擂台边，萤幕还亮着，最新讯息来自“金龙老板”：“闹大一点，闹到她爸肯卖为止，工钱一晚五千”"},
   {n:"baibua",f:"surprised",l:"casual",t:"这是……度假村雇流氓来的证据！",choice:[
    {t:"拍下来留着，明天早上我们一起去报案",fx:G2=>{rgMeet(G2,"baibua",4);G2.region.side.north.how="police";},then:[{n:"baibua",f:"flustered",l:"casual",t:"一起去吗……好，我一大早就在警察局门口等"}]},
    {t:"传给当地记者，让全府的人都知道",fx:G2=>{rgMeet(G2,"baibua",3);G2.region.side.north.how="news";},then:[{n:"baibua",f:"happy",l:"casual",t:"让全清迈知道是谁在捣乱……好，这样他就会丢脸到不敢再来"}]}]},
   {n:"nar",t:"拜布的爸爸一跛一跛从屋里走出来，对拳馆的每一个人逐一合掌行礼"},
   {n:"baibua",f:"happy",l:"casual",t:"谢谢你们，每一位……诗里猜拳馆真的来帮忙了"}],
  lose:G=>[{n:"npc",who:"龙哥",t:"哈！拳馆也不过如此，明天再来！"},
   {n:"baibua",f:"sad",l:"casual",t:"没关系，大家都受伤了，回去休息吧……光是来帮忙我就很高兴了"},
   {n:"coach",t:"下次来北部，我们再讨回来"}],
  /* v1.91.126 (Man): the massage minigame, then Krerk's offer — she turns it down */
  after:(G,T,cb)=>{const ids=[...new Set(T.sideFought||[])];
   playScene([{n:"baibua",f:"sad",l:"casual",t:"大家全身都瘀青了……先进水疗馆来，我帮你们按摩"},
    {n:"baibua",f:"flustered",l:"casual",t:"经理也来帮我哦，我教你抓筋络，受伤的人太多了，我两只手忙不过来"}],()=>RG_MAS.open(ids,q=>playScene([
    {n:"baibua",f:q!=null&&q>=.6?"happy":"flustered",l:"casual",t:q!=null&&q>=.6?"经理的手抓得好准，像以前就按过的人……妈妈一定要录用你":"手有点重，不过大家都睡得很舒服了，合格"},
    {n:"nar",t:"按摩还没做完，一辆长长的黑色轿车停在水疗馆门口，车灯穿过竹帘照进来"},
    {n:"nar",show:[{id:"npc:krerk"}],t:"格立·那伽从后座下车，深色西装没有一丝皱褶"},
    {n:"npc",who:"格立先生",t:"抱歉这么晚打扰，金龙度假村的事，我上个月就听说了"},
    {n:"npc",who:"格立先生",t:"拜布小姐，只要你签给那伽联赛，我打一通电话，明天起就没有人敢再碰这块地，拳馆、水疗馆、你妈妈的莲花池，全都平安"},
    {n:"nar",show:[{id:"baibua",l:"casual"}],t:"拜布紧紧抓着衣角，转头看了经理一眼",choice:[
     {t:"什么都不说，让拜布自己决定",fx:G2=>rgMeet(G2,"baibua",2)},
     {t:"“我们拳馆可以帮忙，不需要你拿任何东西来换”",fx:G2=>rgMeet(G2,"baibua",3)}]},
    {n:"baibua",f:"happy",l:"casual",t:"谢谢您，格立先生，可是我的家，我想自己守……跟今晚站在我身边的人一起"},
    {n:"npc",who:"格立先生",t:"我尊重你的答案"},
    {n:"npc",who:"格立先生",t:"不过请记住，运气不会永远站在好人那边……这件事，我比任何人都清楚"},
    {n:"nar",show:[{id:"baibua",l:"casual"}],t:"黑色轿车慢慢退出巷子，拜布一动不动站着，直到车尾灯消失，手还在抖"},
    {n:"baibua",f:"flustered",l:"casual",t:"我差点就答应了……要不是经理站在这里"}],cb,{bg:"camp_buatasao",look:"casual"})),{bg:"camp_buatasao",look:"casual"});},
  /* the trouble ends: the evidence works, the resort backs off */
  done:(G,how)=>addMail(G,{kind:"letter",from:"拜布",title:"莲花他绍来的消息",body:how==="news"?
   "经理 您好\n\n消息登上清迈报纸头版了，“度假村雇流氓骚扰当地水疗馆”，全府的人都在分享，金龙度假村出来道歉，也撤回买地的提议了\n\n妈妈要我送免费按摩券给全馆，终身有效哦\n\n拜布":
   "经理 您好\n\n警方已经传唤金龙老板去问话了，那支手机里的讯息清楚到他无法辩解，今早度假村寄来公文，撤回买地的提议了\n\n爸爸说，经理陪我站在警察局门口等的那天，他从车窗看到了……爸爸笑了一整天\n\n拜布"})}};
if(typeof QK!=="undefined")Object.assign(QK,{
  wn1:{fst:"pressure",name:"庙会背心男",sprite:"rg_chaytrae1",lvl:-1.1,tilt:{punch:1.5,power:1,iq:-2,guard:-1.5},color:"#c8283c",grp:"gang"},
  wn2:{fst:"power",name:"白酒重拳阿东",sprite:"rg_chaytrae1",lvl:-.3,tilt:{power:2,punch:1,dur:1,speed:-1,iq:-1},color:"#8a1f2a",grp:"gang"},
  wn3:{fst:"inside",name:"斑虎 寺庙擂台三届冠军",sprite:"rg_chaytrae2",lvl:.5,tilt:{punch:1.5,knee:1.5,power:1,iq:-.5},color:"#5a1420",grp:"gang"}});
RG_SIDE.isan={cid:"tabtim",bg:"fair",ring:"bg_fair_fest.webp",title:"计划外的比赛 · 庙会擂台",
  foes:[{qk:"wn1",t:"女人上寺庙擂台？哥哥轻轻打就好啦，小妹"},{qk:"wn2",t:"刚刚只是滑倒，这个可不会滑"},{qk:"wn3",t:"三届以来，没有一个女人能在我面前撑完全场"}],
  between:["斑虎的手下甩掉拖鞋，钻过围绳上来","斑虎把酒杯一丢，自己走上擂台，全庙会的观众都站了起来"],
  intro:(G,D)=>[{n:"nar",t:"傍晚，经理的手机跳出塔婷的讯息，是庙会中央擂台的照片，柱子上缠着五颜六色的灯"},
   {n:"tabtim",f:"happy",l:"casual",t:`经理！今晚${D.name}的庙会，塔婷的哥哥们受邀来打表演赛，来玩嘛，塔婷亲自请吃烤丸子！`}],
  go:"“好啊，我带大家一起去”",no:"“今晚先休息吧”",
  noT:G=>[{n:"tabtim",f:"pout",l:"casual",t:"啊……没关系，下次吧，塔婷会帮你留一串丸子"}],
  arrive:G=>[{n:"nar",bg:"fair",t:"庙会人多到肩膀碰肩膀，那头舞台传来现代莫兰的声音，拳赛擂台边，一群人围着两个大个子要合照"},
   {n:"tabtim",f:"happy",l:"casual",t:"那是碧哥和宁哥，塔婷的哥哥们，比塔婷还红哦，哈哈"},
   {n:"npc",who:"碧哥",t:"……来了啊，塔婷，你跟我们说的清迈拳馆，就是这间吧"},
   {n:"npc",who:"宁哥",t:"带女子拳馆来逛庙会啊，塔婷，这擂台是给真正的拳手打的，不是拿来踢漂亮姿势给人拍照的"},
   {n:"nar",t:"宁哥穿着红霓虹线条的黑外套，袖子上布满细小的鳞片纹"},
   {n:"nar",t:"还没有人来得及回话，五六个背心男就挤了进来，带头的是脸上有斑、手里拿着白酒杯的男人"},
   {n:"npc",who:"斑虎",t:"哇，伊善第一红宝石塔婷，带了一整车女子拳馆来啊，女人打拳只能表演而已，对吧宁哥"},
   {n:"npc",who:"宁哥",img:"nil_smirk",t:"是你自己说的，我没说"},
   {n:"tabtim",f:"angry",l:"casual",t:"……宁哥就这样站着跟他一起笑吗",mk:"nil"},
   {n:"npc",who:"庙会擂台播报员",img:"caster_shout",t:"各位观众！节目之外的特别赛！清迈来的女子拳馆，连战三场挑战庙会好汉！请大家加油！"},
   {n:"coach",t:"不用拿谁的名字来赌，上去打给他们看就够了，准备好的就上"}],
  win:G=>[{n:"nar",t:"斑虎仰躺在寺庙擂台中央，全庙会的欢呼声盖过了莫兰，手下把老大抬上皮卡，整群人飞奔逃走"},
   {n:"tabtim",f:"happy",l:"casual",t:"看到没！女人打拳只能表演吗！哈哈……经理，真的谢谢你"},
   {n:"npc",who:"宁哥",t:"打赢庙会的醉鬼就算厉害了吗"},
   {n:"npc",who:"宁哥",img:"nil_smirk",t:"我已经跟那伽联赛签约了，塔婷，明年我要上国际赛的擂台，你大概还是在这种庙会上踢吧"},
   {n:"tabtim",f:"sad",l:"casual",t:"……那伽联赛，宁哥什么时候签的，爸爸知道了吗"},
   {n:"npc",who:"宁哥",t:"爸爸知道了，也很高兴，他儿子要出国了"},
   {n:"nar",t:"宁哥消失在人群中，塔婷一动不动站着，庙会五颜六色的灯光映在她眼里"}],
  lose:G=>[{n:"npc",who:"斑虎",t:"看吧，女人打拳只能表演！"},{n:"npc",who:"宁哥",img:"nil_smirk",t:"我就说吧"},
   {n:"tabtim",f:"sad",l:"casual",t:"没关系……大家都受伤了，对不起，塔婷带你们来碰上这种事"},{n:"coach",t:"下次来伊善，这座寺庙擂台还在老地方"}],
  after:(G,T,cb)=>playScene([
    {n:"nar",t:"庙会渐渐散去，碧哥走到塔婷面前停下，手里拿着一支竹火箭，上面手绘着那伽纹样"},
    {n:"npc",who:"碧哥",t:"爸爸的火箭，今年爸爸腰不好，没办法自己点，托我带来"},
    {n:"npc",who:"碧哥",t:"每年都是我代替他点，今年……塔婷，你代替爸爸点"},
    {n:"tabtim",f:"surprised",l:"casual",t:"塔婷吗……碧哥让塔婷点……"},
    {n:"tabtim",f:"flustered",l:"casual",t:"经理，来帮塔婷瞄准，塔婷的手抖得不行了"}],
   ()=>RG_RKT.open(best=>{const ok=best>=RG_RKT.MARK,S=G.region.side.isan;S.rkt=best;rgMeet(G,"tabtim",ok?4:2);save();
    playScene([
     {n:"nar",t:ok?`爸爸的火箭冲上去 ${best} 米，比那晚的任何一支都高，欢呼声从寺庙广场的每个角落传来`:`爸爸的火箭飞了 ${best} 米，没赶上碧哥的，不过全场还是为它鼓掌`},
     {n:"npc",who:"碧哥",t:ok?"比我每年放的都高……你的踢腿也一样，我看了一整晚":"火箭掉下来，明年再点就好，打拳也一样……你今晚的踢腿，我有在看"},
     {n:"npc",who:"碧哥",img:"phet_smile",t:"爸爸还不肯承认的，他太顽固，不过我会自己跟爸爸说，今晚看到了什么"},
     {n:"tabtim",f:"sad",l:"casual",t:"……碧哥"},
     {n:"nar",t:"碧哥用厚实的手揉了揉塔婷的头，大概从她小时候之后就没再这样做过了，然后走回皮卡找爸爸"},
     {n:"tabtim",f:"flustered",l:"casual",t:"哈哈，塔婷没有哭哦，是火箭的烟跑进眼睛里",choice:[
      {t:"静静递上手帕",fx:G2=>rgMeet(G2,"tabtim",3),then:[{n:"tabtim",f:"flustered",l:"casual",t:"……真的是烟啦，借我一下就好"}]},
      {t:"“宁哥总有一天也会看到的”",fx:G2=>rgMeet(G2,"tabtim",2),then:[{n:"tabtim",f:"sad",l:"casual",t:"宁哥走得好远了，走到那伽那边去了……不过哪天在擂台上遇到，塔婷会踢给他亲眼看看"}]}]}],cb,{bg:"fair",look:"casual"});}),{bg:"fair",look:"casual"}),
  done:(G)=>addMail(G,{kind:"letter",from:"塔婷",title:"塔婷家来的消息",body:
   "经理\n\n碧哥把火箭的影片传到家族LINE群，弟弟妹妹们狂按爱心\n\n然后爸爸打电话给塔婷，是两年来第一次，只问了一句：“跟你一起瞄准火箭的那个人是谁”\n\n塔婷说是诗里猜拳馆的经理，爸爸安静了好久，然后说：“帮我谢谢他们”\n\n至于宁哥，还是没回塔婷的讯息，塔婷会再试试\n\n塔婷"})};
if(typeof QK!=="undefined")Object.assign(QK,{
  ru1:{fst:"pressure",name:"白熊酒吧保镖",sprite:"rg_russian1",lvl:-.9,tilt:{punch:1.5,power:1.5,iq:-2,foot:-1},color:"#4a6fa5",grp:"gang"},
  ru2:{fst:"inside",name:"季马 白熊酒吧的右手",sprite:"rg_russian1",lvl:-.1,tilt:{clinch:1.5,power:1.5,dur:1,speed:-1},color:"#33507a",grp:"gang"},
  ru3:{fst:"power",name:"鲍里斯 白熊酒吧老板",sprite:"rg_russian2",lvl:.7,tilt:{power:2.5,punch:1.5,dur:1.5,foot:-1.5},color:"#d8d8e0",grp:"gang"}});
RG_SIDE.south={cid:"chaba",bg:"pier_south",ring:"bg_pier_south.webp",title:"计划外的比赛 · 码头",
  foes:[{qk:"ru1",t:"这家店每个月都付，这个月不付，就得用别的东西付"},{qk:"ru2",t:"泰拳吗，码头上可没有围绳让你靠"},{qk:"ru3",t:"这码头五年来都是我的，小拳馆的女人想来拿走？"}],
  between:["另一个保镖摘下金表放在鱼箱上，走进圈子中央","鲍里斯把长大衣披在鱼箱上，卷起袖子露出白熊刺青，自己走了下来"],
  intro:(G,D)=>[{n:"nar",t:"那天傍晚，一个陌生号码打来经理的手机，电话那头安静了三秒"},
   {n:"chaba",f:"sad",l:"casual",t:`……我是查芭，阿姨在${D.name}的海鲜餐厅，白熊酒吧的人又来收保护费了`},
   {n:"chaba",f:"sad",l:"casual",t:"哥哥下来帮忙顾店，今晚一个人，坐着轮椅……不想求人，可是求你"}],
  go:"“把地址传来，我现在就过去”",no:"“今晚大家都没力气了，对不起”",
  noT:G=>[{n:"chaba",f:"sad",l:"casual",t:"……嗯，没关系，查芭自己去"},{n:"nar",t:"还来不及道别，电话就断了"}],
  arrive:G=>[{n:"nar",bg:"pier_south",t:"码头边的海鲜餐厅，桌子东倒西歪，三个大汉围着查芭哥哥的轮椅"},
   {n:"npc",who:"鲍里斯",t:"这个月的保护费加倍，同一挂的店都要，不付的话，你家的渔船就别想再出港"},
   {n:"chaba",f:"angry",l:"casual",t:"……滚出这家店"},
   {n:"npc",who:"查芭的哥哥",img:"chaba_bro_sad",t:"查芭，不要……付了吧，我不想看到你也受伤"},
   {n:"chaba",f:"angry",l:"casual",t:"不付，从今天起，一毛都不付"},
   {n:"npc",who:"鲍里斯",t:"那就照拳手的规矩来谈，外面码头空地，三个人，全赢了我不再踏进这家店，输一个，整年付两倍"},
   {n:"coach",t:"没有围绳，没有裁判，小心地滑，准备好的就上"}],
  win:G=>[{n:"nar",t:"鲍里斯倒在鱼箱旁的渔网堆上，两个手下互相搀扶着跑向码头尽头的黑色快艇"},
   {n:"npc",who:"鲍里斯",t:"还没完！今晚你家的渔船一艘都别想剩！"},
   {n:"nar",t:"快艇引擎轰鸣，船头转向查芭家停渔船的码头"},
   {n:"chaba",f:"angry",l:"casual",t:"……经理，上帆船，快，查芭把他们引进礁石区"}],
  lose:G=>[{n:"npc",who:"鲍里斯",t:"两倍，一整年，记住了"},{n:"npc",who:"查芭的哥哥",img:"chaba_bro_sad",t:"没事，没事的，查芭……"},
   {n:"chaba",f:"sad",l:"casual",t:"……对不起，把大家拖来受伤"},{n:"coach",t:"下次来南部，我们把这座码头抢回来"}],
  after:(G,T,cb)=>RG_SAIL.open(won=>{const S=G.region.side.south;S.sail=won?1:0;rgMeet(G,"chaba",won?4:2);save();
   playScene([
    {n:"nar",bg:"sea",t:won?"鲍里斯的快艇轰然撞上礁石区，螺旋桨碎裂四散，水警船的灯刚好从湾口驶来":"鲍里斯的快艇绕圈逼近，可是在它来得及做什么之前，水警船的灯就从湾口驶来了"},
    {n:"chaba",f:"happy",l:"casual",t:won?"……好风，稳手，经理天生就是开帆船的":"……好险，不过逃过了，查芭的帆船从来没输给大海"},
    {n:"nar",bg:"pier_south",t:"回到岸上，好几家同一挂的店老板站在码头等着，今晚的比赛大家都亲眼看到了"},
    {n:"npc",who:"咖喱饭店阿姨",t:"白熊酒吧跟每家店收了五年钱，没有人敢说……小女生都敢了，阿姨也敢"},
    {n:"chaba",f:"sad",l:"casual",t:"……可是如果一家一家不付，他们就会一家一家去找",choice:[
     {t:"“所有店一起不付，然后全部一起去跟水警报案”",fx:G2=>{rgMeet(G2,"chaba",3);G2.region.side.south.how="all";},then:[{n:"nar",t:"店老板们互相看了看，然后一个一个点头，直到全部点完"},{n:"chaba",f:"flustered",l:"casual",t:"……所有店一起，查芭怎么没想到"}]},
     {t:"“把今晚比赛的影片放上拳馆直播，让全南部都知道”",fx:G2=>{rgMeet(G2,"chaba",2);G2.region.side.south.how="live";},then:[{n:"nar",t:"码头比赛的影片，午夜前就传遍了全南部"},{n:"chaba",f:"happy",l:"casual",t:"……传开了，没有人敢再来"}]}]},
    {n:"npc",who:"查芭的哥哥",t:"查芭从来没带过谁回家哦，经理……谢谢你照顾我妹妹"},
    {n:"chaba",f:"flustered",l:"casual",t:"……哥哥，话太多"}],cb,{bg:"sea",look:"casual"});}),
  done:(G,how)=>addMail(G,{kind:"letter",from:"查芭",title:"……来自码头",body:how==="live"?
   "经理\n\n码头的影片有三百万人看过了\n\n白熊酒吧关了，水警每晚都来巡\n\n哥哥每天打开看留言，笑一整天\n\n……谢谢\n\n查芭":
   "经理\n\n全南部同一挂的店一起不付了，一起跟水警报案\n\n白熊酒吧关了，鲍里斯在码头被抓\n\n妈妈要我说，同一挂的店，经理去哪家都终身免费吃\n\n……谢谢\n\n查芭"})};
if(typeof QK!=="undefined")Object.assign(QK,{
  ss1:{fst:"pressure",name:"拿荧光棒的私生饭",sprite:"rg_sasaeng1",lvl:-1.2,tilt:{speed:1.5,stamina:1,power:-1,iq:-2},color:"#ea5aa0",grp:"gang"},
  ss2:{fst:"footwork",name:"用长镜头偷拍的摄影师",sprite:"rg_sasaeng1",lvl:-.4,tilt:{speed:2,foot:1.5,power:-1,guard:-1},color:"#7a4ab0",grp:"gang"},
  ss3:{fst:"counter",name:"私生饭头头 前业余拳手",sprite:"rg_sasaeng2",lvl:.5,tilt:{counter:1.5,punch:1.5,iq:.5},color:"#3a1f5a",grp:"gang"}});
RG_SIDE.central={cid:"alicia",bg:"tvstudio",ring:"bg_tvstudio.webp",title:"计划外的比赛 · 演唱会后台",
  foes:[{qk:"ss1",t:"艾丽西亚是粉丝的！不是哪间拳馆的！"},{qk:"ss2",t:"一张就好，拍一张就好！让开啦！"},{qk:"ss3",t:"我跟了她三年，每场演唱会，每场比赛……你们拳馆是哪里冒出来的"}],
  between:["另一个粉丝举起长镜头相机，一边狂拍一边冲进来","粉丝头头把粉红连帽衣的拉链拉到顶，推了推眼镜，摆出打过拳的人才有的防守架势"],
  intro:(G,D)=>[{n:"nar",t:"晚上十点，经理的手机跳出艾丽西亚的语音讯息，背景吵成一片"},
   {n:"alicia",f:"sad",l:"casual",t:`经理……今晚 Sportygal 有迷你演唱会，在${D.name}，有一群私生饭从华富里就一路跟着我，昨晚还有人跑到房门口等`},
   {n:"alicia",f:"flustered",l:"casual",t:"活动保全有两个人……不是要你来哦，只是说一声，万一你有空"}],
  go:"“把位置传来，我们拳馆马上过去”",no:"“请他们加派保全吧，今晚我们拳馆真的撑不住了”",
  noT:G=>[{n:"alicia",f:"pout",l:"casual",t:"……It's fine. 我习惯了"}],
  arrive:G=>[{n:"nar",bg:"tvstudio",t:"演唱会后台，走道上排满绿金色的那伽能量饮料看板，后门被一群拿着荧光棒和长镜头的人挤开一条缝"},
   {n:"npc",who:"梅贝尔",t:"是诗里猜拳馆的经理对吧！来得正好，两个保全挡不住了"},
   {n:"npc",who:"米妮",t:"艾丽西亚在化妆室里，门锁着，怎么都不肯出来"},
   {n:"npc",who:"私生饭头头",t:"开门！艾丽西亚在直播里答应过要见粉丝的！"},
   {n:"alicia",f:"angry",l:"casual",t:"我答应过见粉丝，没有答应让人闯进化妆室！……经理？你真的来了吗",mk:"came"},
   {n:"coach",t:"走道很窄，不用打大场面，把这些人从门口挡开就够了，准备好的就上"}],
  win:G=>[{n:"nar",t:"粉丝头头靠墙坐倒，活动保全带着观光警察赶到，私生饭一个一个从后门被带走"},
   {n:"npc",who:"米妮",t:"清场完毕！……哇，诗里猜拳馆是真材实料耶"},
   {n:"nar",show:[{id:"alicia",l:"casual"}],t:"化妆室的门打开了，艾丽西亚坐在镜子前，手在发抖，睫毛膏都晕开了"},
   {n:"npc",who:"吉先生 私人经纪人",t:"再十分钟就直播了，艾丽西亚，赞助商那伽能量饮料想用刚才那场打斗的影片开场，点阅一定会暴涨"},
   {n:"alicia",f:"sad",l:"casual",t:"……我唱不了，经理，声音出不来"},
   {n:"alicia",f:"sad",l:"casual",t:"大家都想要镜头里的公主，没有人想要会打拳的人……有些日子，我都忘了自己为什么打拳"}],
  lose:G=>[{n:"npc",who:"私生饭头头",t:"看吧，拳馆也拦不住我！"},{n:"npc",who:"梅贝尔",t:"保全来了！大家先退开！"},
   {n:"alicia",f:"sad",l:"casual",t:"……谢谢你来，今晚的直播我要取消了"},{n:"coach",t:"下次来中部，我们不会再让任何人靠近那扇门"}],
  after:(G,T,cb)=>playScene([
    {n:"nar",t:"梅贝尔和米妮在艾丽西亚两边坐下，经理靠着门站着",choice:[
     {t:"“你打拳是因为想打，我从第一场就看到了”",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"alicia",f:"flustered",l:"casual",t:"……第一场，你还记得啊"}]},
     {t:"“今晚唱给自己听，不用唱给赞助商”",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"alicia",f:"happy",l:"casual",t:"……唱给自己，我好久没这样做了"}]}]},
    {n:"npc",who:"梅贝尔",t:"Sportygal 永远一起上台，没有人要自己一个人唱"},
    {n:"npc",who:"米妮",img:"minnie_smirk",t:"而且拳馆经理也会抓拍子对吧？"},
    {n:"alicia",f:"flustered",l:"casual",t:"……帮我抓拍子，只要你不掉拍，我就不会掉"}],
   ()=>RG_SING.open(q=>{const S=G.region.side.central;S.sing=+(q||0).toFixed(2);rgMeet(G,"alicia",q>=.6?4:2);save();
    playScene([
     {n:"nar",bg:"tvstudio",t:q>=.6?"歌唱完了，直播留言被粉红爱心刷屏，刷到看不见字":"艾丽西亚的声音抖了两段，可是她唱完了整首歌，梅贝尔和米妮一直搂着她的肩膀"},
     {n:"npc",who:"吉先生 私人经纪人",t:"太棒了！那就照赞助商要求，上传后台打斗的影片吧，那伽一年付我们……"},
     {n:"alicia",f:"happy",l:"casual",t:"不要"},
     {n:"alicia",f:"happy",l:"casual",t:"那支影片是诗里猜拳馆的人为了保护我而受伤，不是内容，从今晚起，什么可以上镜头，由我自己选"},
     {n:"npc",who:"吉先生 私人经纪人",img:"krit_panic",t:"艾丽西亚，那伽的合约不是这样写的……"},
     {n:"alicia",f:"happy",l:"casual",t:"那就重写，不然就不要有合约……I'm a fighter. I choose."},
     {n:"npc",who:"梅贝尔",img:"mabelle_excited",t:"耶！！这才是我朋友！"},
     {n:"alicia",f:"flustered",l:"casual",t:"……别误会哦，我敢这样说，不是因为你站在那里……可能有一点点啦"}],cb,{bg:"tvstudio",look:"casual"});}),{bg:"tvstudio",look:"casual"}),
  done:(G)=>addMail(G,{kind:"letter",from:"艾丽西亚",title:"公主的Update",body:
   "Dear 诗里猜拳馆经理\n\n我已经通知那伽能量饮料了，不是我自己选的内容，我不会做，他们想重新谈……我不会急着回答\n\n那群私生饭已经被所有活动封锁了，梅贝尔做了“诗里猜拳馆”的灯牌挂在后台，米妮要了丹师傅的电话（不准问要做什么）\n\n昨天我练了六小时，完全没开镜头，It felt… mine.\n\nAlicia"})};
function rgSideDue(G,T){const R=G.region,D=ROAD_DEST[T.dest];if(!R||!D||T.fa||T.series)return null; /* v1.91.388: a local (belt-held) trip can bring her act-1 trouble back too, so a lost side fight is never gone for good — the epic waits for it */const X=RG_SIDE[D.r];if(!X)return null;
  const S=(R.side=R.side||{})[D.r]=R.side[D.r]||{};if(S.won)return null;if(R.joined&&R.joined[X.cid])return null;if(!(R.arrived||{})[D.r])return null;
  if(S.triedAbs!=null&&S.triedAbs===T.abs)return null;return X;}
/* ---------- v1.91.122 (Man): the camp's own journey through the Four Regions ----------
   RG_MS: milestone nights back at camp — first province belt, first four-belt ticket, each cup, all four cups (national).
   RG_WARM: quiet hotel-night moments with the five, each once, in place of a hotel gag; lines read the camp's real progress. */
const RG_MSL={
 belt1:{bg:"camp_night",
  head:(G,q)=>`那晚回到拳馆已经很晚了，可是没有人肯去睡，${(ROAD_DEST[q.dest]||{name:""}).name}的府冠军腰带摆在餐桌正中央`,
  me:{kati:"爷爷……这是诗里猜拳馆在清迈以外拿到的第一条腰带，我带来给爷爷看了哦",
   mali:"茉莉把照片传给妈妈了～妈妈只回了一句：“看到了”……那样就够了",
   rin:"那晚的胜率我算的是百分之三十八……很高兴数字错了",
   ploy:"膝盖还行，腰带也到手了……今晚让我在这里静静多坐一会儿",
   fah:"谁想拍珐跟腰带的合照都可以哦！……也传给奶奶，奶奶一定会打电话来问"},
  any:{kati:"外府来的腰带……爷爷说过，总有一天诗里猜拳馆会到比清迈更远的地方打拳，爷爷说对了",
   mali:"让茉莉摸一下嘛～比想像的还重！下一条茉莉也要哦",
   rin:"我在黑色笔记本开了新的一页，标题是“四地区冠军赛”，现在只有一行……我不希望它只有一行太久",
   ploy:"第一条永远最难，后面会比较轻松……不是因为对手弱，是因为我们已经知道自己做得到",
   fah:"珐才没有嫉妒哦！……只是下一条珐要自己拿，记住了！"},
  coach:"我们拳馆在外地的第一条腰带，今晚尽量吃，明天一样五点跑步",
  end:"阿丹姨从厨房端出一锅缅式咖喱，大家同时欢呼"},
 ticket:{bg:"camp_night",
  head:(G,q)=>`协会来的信放在桌上，诗里猜拳馆已集齐${RG[q.r].name}的四条腰带，取得挑战地区冠军的资格`,
  any:{kati:"四条了！接下来是真正的地区冠军……我连大家的份都一起手抖了",
   mali:"都到地区冠军了吗～感觉昨天我们还在为乡镇赛紧张呢",
   rin:"从乡镇赛到这里，花的时间比我预期的少……我喜欢自己这样猜错",
   ploy:"以前在黄金虎的时候，我以为小拳馆到不了这里……我想错了",
   fah:"地区冠军也是人啊！会打就会输，珐才不怕哦……谁要上场跟珐说，珐帮忙当助手"},
  coach:"三场赢两场，不是一场就结束，看录影，拆招，照看到的去练，好了，去休息吧"},
 cup1:{bg:"camp_night",
  head:(G,q)=>`拳馆大厅的架子上，猜爷爷的照片旁边，摆着${RG[q.r].name}冠军奖杯`,
  me:{kati:"爷爷，诗里猜拳馆是地区冠军了哦……我把奖杯放在爷爷旁边，让爷爷每天都看得到",
   mali:"茉莉跟妈妈视讯，妈妈第一次看完全场～……茉莉已经哭了，不要看哦",
   rin:"十九岁那年，我在笔记本写过：“再也没机会站上大擂台”……今天我把那一行划掉了",
   ploy:"我第一座不是为了讨好谁，而是因为自己想打才赢来的奖杯……好奇怪哦",
   fah:"珐是地区冠军了！奶奶一定会讲给全市场的人听……喂，谢谢你，珐只说一次"},
  any:{kati:"我们到地区级了！从爷爷用几个旧沙包盖起来的小拳馆……",
   mali:"地区级了～！茉莉要写信告诉妈妈……这封茉莉会真的寄出去",
   rin:"地区级，我确认过三次了，不是在做梦",
   ploy:"地区级了……大家，明天不用五点起床，我自己去跟丹师傅说",
   fah:"地区级！！珐没有哭哦，是灰尘跑进眼睛里！"},
  coach:"猜爷爷说过，总有一天这间拳馆会有地区级的奖杯……今天到了，不过先别满足，还有三个地区",
  end:"那晚宿舍的灯到两点都没熄，笑声一路传到训练场"},
 cup2:{bg:"camp_night",
  head:(G,q)=>`拳馆大厅的架子上，猜爷爷的照片旁边，摆着${RG[q.r].name}的奖杯放在第一座旁边，大厅的架子开始变窄了`,
  any:{kati:"第二座奖杯了！爷爷照片旁的架子开始挤了，我得请丹师傅加做一层",
   mali:"两个地区了～茉莉开始记得泰国地图上的路了哦",
   rin:"四分之二，百分之五十……后半段总是比前半段累",
   ploy:"两座奖杯了，先别得意，剩下的地区已经知道我们是谁了",
   fah:"两座！珐觉得我们可以拿下全国……珐是说真的，不是开玩笑"}},
 cup3:{bg:"camp_night",
  head:(G,q)=>`拳馆大厅的架子上，猜爷爷的照片旁边，摆着${RG[q.r].name}的奖杯是第三座，架子上只剩一个空位`,
  any:{kati:"只剩一个地区了……再一个地区，诗里猜拳馆就是全国级的拳馆了",
   mali:"只差一点点了～茉莉每天傍晚都要加练，不让谁一个人扛",
   rin:"剩一个地区，我已经拟好三种计画了……第四种是相信彼此",
   ploy:"最后一座最重，因为大家都开始怕失手……别怕，我们能走到这里不是因为运气",
   fah:"再一座！谁累了，珐来扛……不是担心哦，只是不想等"}},
 nat:{bg:"camp_night",
  head:(G,q)=>"第四座奖杯放上架子，四个地区集齐，全国集齐",
  any:{kati:"诗里猜拳馆是全国冠军了哦，爷爷……我不用再在看台上找爷爷了，因为我知道爷爷就在这里",
   mali:"全国耶～从猜也一路到清莱……爸爸一定在笑着",
   rin:"我开始用新的黑色笔记本了，第一页一个数字都没有，只有大家的名字",
   ploy:"我以前打拳是为了不让谁失望……现在是为了你们，这样好多了",
   fah:"重要的人总是会离开……可是你们哪里都没去，珐……珐很高兴哦，只说一次，不准笑！"},
  coach:"全国级……猜爷爷一定比谁都想看到这一天，今年拜师礼的时候我会说给他听",
  end:"那天晚上大家把草席拖到训练场中央睡，数着星星，一个接一个睡着了"}};
function rgCampGirls(G){return CANON_IDS.filter(id=>G.F[id]&&G.F[id].camp==="player"&&!(typeof isAway==="function"&&isAway(G,id)));}
function rgMsSteps(G,q){const M=RG_MSL[q.k];if(!M)return null;const gs=rgCampGirls(G),win=q.id&&gs.includes(q.id)?q.id:null;
  const S=[{n:"nar",t:M.head(G,q)}];
  if(win&&M.me)S.push({n:win,f:"happy",l:"casual",t:M.me[win]});
  const rest=gs.filter(id=>id!==win);const lim=M.me||q.k==="ticket"||q.k==="nat"?5:3;
  for(const id of rest.slice(0,lim))S.push({n:id,f:id==="fah"?"flustered":"happy",l:"casual",t:M.any[id]});
  if(M.coach)S.push({n:"coach",t:M.coach});if(M.end)S.push({n:"nar",t:M.end});
  for(const id of gs)add(G,id,"morale",3);S.push({n:"nar",t:"全馆 士气 +3"});return S;}

const rgB=(G)=>REGION.beltTotal(G),rgC=(G)=>((G.region&&G.region.cups)||[]).length;
const RG_WARM=[
 /* v1.91.422–424 (Man 9 ธ.ค.: "the regional chapter is where each of them grows"): each main girl's growth scene, on the first trip she rides along
    to her partner region (text in story.js). tie = it always plays on that trip's night, ahead of the random moments */
 {id:"kati_mom",g:["kati"],r:"central",tie:1,ok:G=>!(G.seen&&G.seen.kati_grown)&&typeof KATI_MOM==="function",bg:"hotel_room",s:(G,D,T)=>KATI_MOM(G,{place:D.name,won:T&&T.won,fought:!!(T&&T.fid==="kati")})},
 {id:"mali_grow",g:["mali"],r:"south",tie:1,ok:G=>!!(G.seen&&G.seen.mali_split&&!G.seen.mali_grown)&&typeof MALI_GROWN==="function",bg:"hotel_room",s:(G,D,T)=>MALI_GROWN(G,{place:D.name,has:id=>((T&&T.party)||[]).includes(id)})},
 {id:"rin_grow",g:["rin"],r:"central",tie:1,ok:G=>!!(G.seen&&G.seen.rin_kidgame&&!G.seen.rin_grown)&&typeof RIN_GROWN==="function",bg:"hotel_room",s:(G,D,T)=>RIN_GROWN(G,{place:D.name})},
 {id:"ploy_grow",g:["ploy"],r:"isan",tie:1,ok:G=>!!(G.seen&&G.seen.ploy_alone&&!G.seen.ploy_grown)&&typeof PLOY_GROWN==="function",bg:"night",s:(G,D,T)=>PLOY_GROWN(G,{place:D.name})},
 {id:"kati_gloves",g:["kati"],ok:G=>rgB(G)>=1,bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"凌晨一点，卡蒂房间的灯还亮着，门半掩，卡蒂坐在窗边，第一副拳套放在腿上"},
  {n:"kati",f:"sad",l:"casual",t:`爷爷，今晚我住在${D.name}哦，是我到过离家最远的地方`},
  {n:"kati",f:"surprised",l:"casual",t:"经理！你听到了吗，这副拳套我每趟旅程都带着，不然睡不着",choice:[
   {t:"坐到旁边，问爷爷喜欢哪个府",fx:G2=>add(G2,"kati","bond",2),then:[{n:"kati",f:"happy",l:"casual",t:"爷爷最喜欢程逸，爷爷说那里的观众喊得比哪里都大声……我想有一次带大家都去"}]},
   {t:"“孙女带拳馆走到这么远，爷爷一定很高兴”",fx:G2=>add(G2,"kati","bond",2),then:[{n:"kati",f:"flustered",l:"casual",t:"……而且我不是一个人来，有经理和大家一起"}]}]}]},
 {id:"kati_kids",g:["kati"],r:"north",bg:"night_north",s:(G,D)=>[
  {n:"nar",t:"傍晚，饭店停车场有五六个附近的小孩站着打空拳，模仿卡蒂的招式"},
  {n:"kati",f:"happy",l:"casual",t:"防守要再高一点！这样这样，对，好棒！"},
  {n:"nar",t:"卡蒂教了半小时，就像拳馆星期六的儿童班，最小的孩子抓着她的手不肯放"},
  {n:"kati",f:"flustered",l:"casual",t:"我也是从这样的空地开始的……哪天这些孩子说不定会站上四地区冠军赛的擂台哦"}]},
 {id:"kati_letter",g:["kati"],ok:G=>rgC(G)>=1,bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"卡蒂在房间的桌前写信，写了又擦，第一页已经写满了"},
  {n:"kati",f:"happy",l:"casual",t:`平常我写给爷爷的信都在忌日烧掉，不过这封我要先留着……等拳馆集齐四个地区再烧`},
  {n:"kati",f:"flustered",l:"casual",t:"现在有 "+rgC(G)+" 座奖杯了，我把每个人的名字都写进去了……经理的名字我写得最大，不准看哦！",choice:[
   {t:"答应她不看",fx:G2=>add(G2,"kati","bond",2),then:[{n:"kati",f:"happy",l:"casual",t:"说好了哦！……要是真的想知道，等烧的那天，我念给你听"}]},
   {t:"打趣问写最大是什么意思",fx:G2=>add(G2,"kati","bond",3),then:[{n:"kati",f:"flustered",l:"casual",t:"就…就是重要的意思啊！没有别的意思！快去睡啦！"}]}]}]},
 {id:"mali_garland",g:["mali"],bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:`茉莉把饭店门前树上掉下来的花，在${D.name}要来满满一把，从八点就坐在床上串`},
  {n:"mali",f:"happy",l:"casual",t:"茉莉五岁就会串花了～妈妈教的，每逢佛日都在寺庙门口卖"},
  {n:"mali",f:"happy",l:"casual",t:"这串给卡蒂姐，这串给琳姐，珀洛伊姐的，珐姐的……然后这串是经理的，挂在车前哦，保佑平安回家",choice:[
   {t:"马上挂到车子的后视镜上",fx:G2=>add(G2,"mali","bond",2),then:[{n:"mali",f:"flustered",l:"casual",t:"真的挂了～……茉莉每趟旅程都会串新的"}]},
   {t:"请她教你串",fx:G2=>add(G2,"mali","bond",3),then:[{n:"nar",t:"十分钟过去，经理的花环歪向一边"},{n:"mali",f:"happy",l:"casual",t:"歪歪的可是好可爱～这串茉莉自己留着哦"}]}]}]},
 {id:"mali_sea",g:["mali"],r:"south",bg:"sea",s:(G,D)=>[
  {n:"nar",t:"傍晚，茉莉一个人抱着膝盖坐在海边，没有像平常那样笑"},
  {n:"mali",f:"sad",l:"casual",t:"这里的海跟猜也家门口的一样……爸爸喜欢带茉莉坐着看渔船回港"},
  {n:"mali",f:"sad",l:"casual",t:"今天茉莉不想笑，让茉莉休息一天哦……什么都不用说也可以",choice:[
   {t:"静静坐在旁边，直到天黑",fx:G2=>add(G2,"mali","bond",3),then:[{n:"nar",t:"海浪不断拍上来，直到第一盏船灯出现在海平线上"},{n:"mali",f:"happy",l:"casual",t:"谢谢你没有问，明天茉莉会照常对大家笑的～"}]},
   {t:"“爸爸一定在某个地方看到你打拳了”",fx:G2=>add(G2,"mali","bond",2),then:[{n:"mali",f:"sad",l:"casual",t:"……茉莉也想这样相信，可以再说一次吗，一次就好"}]}]}]},
 {id:"mali_cry",g:["mali"],ok:G=>rgB(G)>=2,bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"大家都聚在珀洛伊房间，可是茉莉不见了好久，经理发现她坐在逃生梯上，眼睛红红的"},
  {n:"mali",f:"flustered",l:"casual",t:"啊！没有哭哦～只是……每次拳馆赢了，茉莉都好想让爸爸看到"},
  {n:"mali",f:"sad",l:"casual",t:"爸爸以前说女生打拳没有未来……现在我们拳馆的腰带已经有 "+rgB(G)+" 条了哦，好想让爸爸看到",choice:[
   {t:"“你的未来已经开始了，全馆的人都看到了”",fx:G2=>add(G2,"mali","bond",3),then:[{n:"mali",f:"happy",l:"casual",t:"全馆的人都看到了……真的耶～我们回去庆祝吧"}]},
   {t:"递上手帕，坐着等到她不再抽泣",fx:G2=>add(G2,"mali","bond",2),then:[{n:"mali",f:"flustered",l:"casual",t:"经理的手帕，茉莉先借走哦，洗好再还……也可能不还～"}]}]}]},
 {id:"rin_stars",g:["rin"],bg:"rooftop_nan",s:(G,D)=>[
  {n:"nar",t:"饭店屋顶上，琳仰躺在帆布椅上，黑色笔记本合着放在一旁"},
  {n:"rin",f:"surprised",l:"casual",t:"……经理，我不是在偷懒哦，今天我刻意什么都不记，想试试看会怎么样"},
  {n:"rin",f:"happy",l:"casual",t:`在${D.name}的星星看得比清迈清楚，大概……不对，不算，今晚不算`,choice:[
   {t:"躺到旁边的椅子上，跟她一起什么都不数",fx:G2=>add(G2,"rin","bond",3),then:[{n:"nar",t:"过了二十分钟，琳一个数字都没说"},{n:"rin",f:"flustered",l:"casual",t:"……这是我在这趟旅程里记得最清楚的二十分钟，这个数字请让我算进去哦"}]},
   {t:"问她不做笔记的感觉如何",fx:G2=>add(G2,"rin","bond",2),then:[{n:"rin",f:"happy",l:"casual",t:"怪怪的，像忘了戴眼镜……不过有些东西看得更清楚了"}]}]}]},
 {id:"rin_laugh",g:["rin"],ok:G=>rgB(G)>=3,bg:"hotel_room",s:(G,D)=>[
  {n:"rin",f:"happy",l:"casual",t:"经理，我想给你看一组统计，我从第一趟旅程就开始收集了"},
  {n:"nar",t:"黑色笔记本那页标题写着：“大家在车上笑的次数”，每趟旅程的划记越排越长"},
  {n:"rin",f:"flustered",l:"casual",t:"第一趟十二次，最近一趟四十一次，光珐一个人就十九次……对打拳完全没用，可是我想留着",choice:[
   {t:"“这是整本笔记里最棒的统计”",fx:G2=>add(G2,"rin","bond",3),then:[{n:"rin",f:"flustered",l:"casual",t:"……我也这么想，只是没想到会有人同意"}]},
   {t:"问她自己笑了几次",fx:G2=>add(G2,"rin","bond",2),then:[{n:"rin",f:"pout",l:"casual",t:"我没有算自己……好啦，有算，七次，五次是因为经理，满意了吗"}]}]}]},
 {id:"rin_dad",g:["rin"],ok:G=>rgC(G)>=1,bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"琳一动不动盯着手机好久，萤幕上是爸爸传来的讯息"},
  {n:"rin",f:"surprised",l:"casual",t:"爸爸传来地区冠军奖杯的新闻……爸爸也会看拳赛新闻吗，我完全不知道"},
  {n:"rin",f:"sad",l:"casual",t:"讯息最后写着：“爸爸懂了，为什么你不回来接公司”……经理，我该回什么才好",choice:[
   {t:"“只要回谢谢，然后邀爸爸来看比赛”",fx:G2=>add(G2,"rin","bond",3),then:[{n:"nar",t:"琳打了又删，重打了三次，才按下送出"},{n:"rin",f:"happy",l:"casual",t:"送出去了……爸爸已读了，爸爸正在输入"}]},
   {t:"“不用急着回，先把这份心情留着也可以”",fx:G2=>add(G2,"rin","bond",2),then:[{n:"rin",f:"happy",l:"casual",t:"好，我先留着……再读个十遍"}]}]}]},
 {id:"ploy_knee",g:["ploy"],bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"半夜十二点，经理下楼买水，遇见珀洛伊一个人坐在贩卖机前，用冰敷着膝盖"},
  {n:"ploy",f:"surprised",l:"casual",t:"……别跟后辈们说哦，只是有点紧而已，没事的"},
  {n:"ploy",f:"sad",l:"casual",t:"以前，这膝盖就是我的全部，要是好不了，就什么都不剩了……不过最近我不太这样想了",choice:[
   {t:"帮她拿着冰袋敷",fx:G2=>add(G2,"ploy","bond",3),then:[{n:"ploy",f:"flustered",l:"casual",t:"……不用啦，我自己来就好……好吧，五分钟"}]},
   {t:"“现在你拥有的不只是膝盖了”",fx:G2=>add(G2,"ploy","bond",2),then:[{n:"ploy",f:"happy",l:"casual",t:"有整晚吵吵闹闹的后辈们，有喜欢半夜下来买水的经理……对，不只是膝盖了"}]}]}]},
 {id:"ploy_tea",g:["ploy"],r:"isan",bg:"night_isan",s:(G,D)=>[
  {n:"nar",t:"珀洛伊打开妈妈托人从呵叻带来的保温壶，把乌龙茶倒进桌上排成一列的纸杯"},
  {n:"ploy",f:"happy",l:"casual",t:"是妈妈泡的……妈妈泡给大家的，说睡前喝会睡得好"},
  {n:"ploy",f:"sad",l:"casual",t:"妈妈从第二年起就不来看我比赛了，心脏受不了……可是每次知道我要上伊善，都会泡茶带来",choice:[
   {t:"一口气喝完，再要第二杯",fx:G2=>add(G2,"ploy","bond",2),then:[{n:"ploy",f:"happy",l:"casual",t:"我会跟妈妈说有人要了第二杯，她一定比我赢了还高兴"}]},
   {t:"“哪天带妈妈来看一场不可怕的比赛吧”",fx:G2=>add(G2,"ploy","bond",3),then:[{n:"ploy",f:"flustered",l:"casual",t:"……有不可怕的比赛吗，要是有，我想让妈妈坐在经理旁边"}]}]}]},
 {id:"ploy_carry",g:["ploy","fah"],bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"在公共房看电影看到一半，珐靠着珀洛伊的肩膀睡着了，手里还抓着零食"},
  {n:"ploy",f:"happy",l:"casual",t:"嘘……我抱她回房间好了，现在叫醒她会吵翻整层楼"},
  {n:"nar",t:"珀洛伊抱着珐走过走廊，珐轻声说着梦话"},
  {n:"fah",f:"flustered",l:"casual",t:"……珀洛伊姐……珐没有睡着哦……只是休息一下眼睛……"},
  {n:"ploy",f:"happy",l:"casual",t:"好好好，没有睡着……经理，帮我开一下门，我帮她盖好被子就过来",choice:[
   {t:"开门，再捡起掉下来的零食跟过去",fx:G2=>{add(G2,"ploy","bond",2);add(G2,"fah","bond",2);},then:[{n:"nar",t:"早上，珐坚持跟每个人说，她是自己走回房间的"}]},
   {t:"拍照存证",fx:G2=>{add(G2,"ploy","bond",1);add(G2,"fah","bond",2);},then:[{n:"nar",t:"早上，珐看到照片，追着经理绕停车场跑"},{n:"fah",f:"pout",l:"casual",t:"现在就删掉！！……先传给珐再删！"}]}]}]},
 {id:"fah_storm",g:["fah"],bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:`半夜两点，暴风雨来袭 · ${D.name}，雷声轰隆，震得玻璃都在抖，然后整间饭店停电`},
  {n:"nar",t:"珐的房门一个接一个被敲响，卡蒂、茉莉、琳、珀洛伊，每人抱着一颗枕头"},
  {n:"fah",f:"flustered",l:"casual",t:"大家都来干嘛啦！……怕打雷哦，那好吧，睡珐的房间也可以，珐帮你们守着"},
  {n:"nar",t:"没有人说破，大家都知道珐从小怕打雷，大家只是挤在两张床上睡，直到暴风雨过去"},
  {n:"fah",f:"flustered",l:"casual",t:"……喂，干嘛站在门口，进来啊，不是在邀你哦，只是停电，走廊很暗",choice:[
   {t:"在房间里靠着门坐到天亮",fx:G2=>add(G2,"fah","bond",3),then:[{n:"fah",f:"flustered",l:"casual",t:"……谢谢，只说一次，不准跟别人讲"}]},
   {t:"讲鬼故事给大家听",fx:G2=>add(G2,"fah","bond",1),then:[{n:"fah",f:"angry",l:"casual",t:"喂喂喂！！……继续讲啊，珐才不怕，珐只是抓着你的手臂而已"}]}]}]},
 {id:"fah_laundry",g:["fah"],ok:G=>rgB(G)>=1,bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"早上，每个人的练习服都折得整整齐齐放在房门口，散发着柔软精的香味"},
  {n:"mali",f:"surprised",l:"casual",t:"是谁帮忙洗的呀～不是茉莉哦"},
  {n:"fah",f:"pout",l:"casual",t:"不是珐！珐睡过头，整晚都在睡！"},
  {n:"nar",t:"珐的指尖还泡得皱皱的，老虎外套口袋里露出投币洗衣机的收据",choice:[
   {t:"假装相信，然后对着空气感谢帮忙洗的人",fx:G2=>add(G2,"fah","bond",3),then:[{n:"fah",f:"flustered",l:"casual",t:"……洗的人大概很高兴吧，不知道啦，珐可没有洗哦！"}]},
   {t:"把收据拿起来亮给她看",fx:G2=>add(G2,"fah","bond",1),then:[{n:"fah",f:"angry",l:"casual",t:"还来！！……好啦，是珐洗的，奶奶教的，住在谁家就要帮忙，满意了没！"}]}]}]},
 {id:"fah_style",g:["fah"],ok:G=>rgB(G)>=4,bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"白天在车上，大家聊起家乡的拳法，卡蒂讲他绍，茉莉讲猜也，珀洛伊讲呵叻，琳讲华富里，那晚珐异常安静"},
  {n:"fah",f:"pout",l:"casual",t:"大家都有家乡的拳派，珐没有，珐完全是在真正的擂台上打出来的……不是在难过哦，只是说一下"},
  {n:"fah",f:"sad",l:"casual",t:"珐到底算哪一派啊，喂",choice:[
   {t:"“诗里猜拳馆派，你是这一派的第一人”",fx:G2=>add(G2,"fah","bond",3),then:[{n:"fah",f:"flustered",l:"casual",t:"……这一派的第一人，听起来很帅嘛，珐就用这个名字，不准改"}]},
   {t:"“一个不必像任何人的流派”",fx:G2=>add(G2,"fah","bond",2),then:[{n:"fah",f:"happy",l:"casual",t:"不必像任何人……对，珐本来就跟谁都不像！你难得说对一次"}]}]}]},
 {id:"duo_kati_mali",g:["kati","mali"],bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:`卡蒂和茉莉晚上十一点偷偷跑去便利商店买吃的，提着两大袋回来`},
  {n:"kati",f:"happy",l:"casual",t:"经理！不准跟丹师傅说哦，也有经理的份"},
  {n:"mali",f:"happy",l:"casual",t:`当地限定：${D.name}只有便利商店才买得到的那种哦～茉莉自己挑的`},
  {n:"nar",t:"五分钟后，房间里满是笑声和零食碎屑，隔壁房敲门提醒了两次",choice:[
   {t:"一起坐着吃到袋子见底",fx:G2=>{add(G2,"kati","bond",2);add(G2,"mali","bond",2);},then:[{n:"kati",f:"happy",l:"casual",t:"这就是旅行的味道啊！"}]},
   {t:"在门口假装丹师傅的声音",fx:G2=>{add(G2,"kati","bond",1);add(G2,"mali","bond",1);},then:[{n:"nar",t:"卡蒂和茉莉同时钻进被窝，零食袋一秒钟内消失在床底下"},{n:"mali",f:"pout",l:"casual",t:"经理好坏心～！"}]}]}]},
 {id:"duo_rin_ploy",g:["rin","ploy"],ok:G=>rgB(G)>=2,bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"琳的房间还亮着灯，琳和珀洛伊一起用笔电看今晚比赛的录影"},
  {n:"ploy",f:"happy",l:"casual",t:"在黄金虎的时候，我们也每天晚上这样看录影，还记得吗"},
  {n:"rin",f:"sad",l:"casual",t:"记得……我没跟你道别就离开的那晚，我还没说过那天发生了什么"},
  {n:"ploy",f:"happy",l:"casual",t:"不说也没关系，你离开是对的，我只是比你晚一点出来而已……来，继续放，第二回合这里我的防守掉了对吧",choice:[
   {t:"搬椅子过来一起看录影",fx:G2=>{add(G2,"rin","bond",2);add(G2,"ploy","bond",2);},then:[{n:"rin",f:"happy",l:"casual",t:"统计显示，三个人看比两个人好……这统计是我刚刚才定的"}]},
   {t:"轻轻关上门，让她们俩聊",fx:G2=>{add(G2,"rin","bond",1);add(G2,"ploy","bond",1);},then:[{n:"nar",t:"两个人的笑声不时从门缝传出来，直到深夜"}]}]}]},
 {id:"duo_fah_kati",g:["fah","kati"],bg:"gas_station",s:(G,D)=>[
  {n:"fah",f:"happy",l:"casual",t:"卡蒂！比赛跑到转角的便利商店，谁输谁请冰淇淋！"},
  {n:"kati",f:"happy",l:"casual",t:"接受！经理当裁判哦！"},
  {n:"nar",t:"两个人同时起跑，最后一个弯珐超了过去，卡蒂往前一跳，早半步碰到店门"},
  {n:"fah",f:"pout",l:"casual",t:"不算！卡蒂用跳的！喂，重判！",choice:[
   {t:"判卡蒂赢",fx:G2=>{add(G2,"kati","bond",2);add(G2,"fah","bond",1);},then:[{n:"fah",f:"pout",l:"casual",t:"好啦，珐请，不过口味珐来选！"},{n:"kati",f:"happy",l:"casual",t:"赢来的冰淇淋比哪支都好吃！"}]},
   {t:"判平手，然后两个人都请",fx:G2=>{add(G2,"kati","bond",2);add(G2,"fah","bond",2);},then:[{n:"fah",f:"flustered",l:"casual",t:"……平手也行，下次珐会大胜！你请的冰淇淋也不错吃嘛"}]}]}]}];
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
    /* v1.91.544 (Man): the real award ceremony, the week after the Naka night — the end of the chapter */
    if(this.awardDue&&this.awardDue(G)){this.playAward(G,done);return;}
    if(this.playAgain&&rgEd(G)>=2&&R.edDone&&R.edAward!==rgEd(G)){this.playAgain(G,done);return;}
    if(rgKritDue(G)){playScene(rgKritSteps(G),()=>{save();done();},{bg:"camp_day",look:"casual"});return;}
    if(rgClipDue(G)){playScene(rgClipSteps(G),()=>{save();done();},{bg:"camp_day",look:"casual"});return;}
    if(typeof rgRinOfferDue==="function"&&rgRinOfferDue(G)){playScene(rgRinOfferSteps(G),()=>{save();done();},{bg:"camp_day",look:"casual"});return;} /* v1.91.279 (Man): Krerk wants Rin */ /* v1.91.274: the full interview, if the backstage night never came */
    {const hs=rgRelDue(G);if(hs){playScene(hs.steps,()=>{save();done();},{bg:"camp",look:"casual"});return;}}
    /* v1.91.26 (Man): Kru Daeng reminds you to watch tape and train the counter before each regional title bout — no new buttons */
    for(const r of RG_ORDER){const c=R.champ[r],x=c&&c.next;if(!c||c.state!=="series"||!x||x.warned)continue;const left=x.abs-now;if(left<1||left>2)continue;
      const me=G.F[c.fid],cf=G.F[this.champId[r]];if(!me||!cf)continue;const tape=G.scoutAbs&&G.scoutAbs[cf.id]!=null&&now-G.scoutAbs[cf.id]<=8,ok=tape&&me.plan&&me.plan.preset===counterPreset(cf);x.warned=1;if(ok)continue;
      playScene([{n:"coach",t:`冠军争夺战还有 ${left} 周：${me.name} 对 ${RG[r].champ} 第${x.n||1}场`},
        {n:"coach",t:(x.n||1)>1?`地区冠军不会两场都用同一套打法，${tape?"之前看的录影还能用，不过要照看到的去练":"先去看她最近一场的录影"}，然后针对着练拆招，到比赛那周再换成备战`
          :`地区冠军可不是庙会上的对手，${tape?"录影也看过了":"先看她的录影"}，然后照看到的去练拆招，到比赛那周再换成备战，这样练过来，上台从第一回合就占上风`}],()=>{save();done();},{bg:"camp",look:"casual"});return;}
    /* v1.91.28 round 12: a champion moves in · a camp girl notices a two-timing champion romance · a champion confesses */
    if(R.joinPend&&now>=R.joinPend.abs){const cid=R.joinPend.cid;delete R.joinPend;const S=this.joinSteps(G,cid),k=S.findIndex(x=>x.t==="本周，诗里猜拳馆有新成员加入");this.joinApply(G,cid);
      const B={baibua:"temple",tabtim:"night",alicia:"camp_hanuman",chaba:"sea"};playScene(S.slice(0,k),()=>playScene(S.slice(k),()=>{save();done();},{bg:"camp",look:"casual"}),{bg:B[cid]||"camp",look:"casual"});return;}
    if(R.twoQ&&now>=R.twoQ.abs){const q=R.twoQ;delete R.twoQ;const g=G.F[q.id];if(g&&g.camp==="player"&&!isAway(G,q.id)&&this.isLovC(G,q.cid)&&RG_TWO[q.id]&&(isPartner(G,q.id)||this.isLovC(G,q.id))){add(G,q.id,"bond",-8);
      playScene([{n:q.id,f:"sad",l:"casual",t:RG_TWO[q.id]},{n:"nar",t:`${g.name}知道了你跟${G.F[q.cid].name} `}],()=>{save();done();},{bg:"camp",look:"casual"});return;}}
    {const cid=this.confDue(G);if(cid){playScene(this.confSteps(G,cid),()=>{save();done();},{bg:"camp_night",look:"casual"});return;}}
    /* v1.91.176 (Man): Kru Daeng warns when the camp is short of the five the Naka night needs */
    if(R.final&&!R.final.won&&!R.final.warn5&&this.finalPool(G).length<NL_ORDER.length){R.final.warn5=1;playScene(rgWarn5(G,this.finalPool(G).length,true),()=>{save();done();},{bg:"camp",look:"casual"});return;}
    if(R.endWarn&&!R.final&&!R.warn5e&&roster(G).length<NL_ORDER.length){R.warn5e=1;playScene(rgWarn5(G,roster(G).length,false),()=>{save();done();},{bg:"camp",look:"casual"});return;}
    const r=(R.cups||[])[0],c=r&&R.champ[r];
    if(r&&!R.c1&&c&&now>=(c.wonAbs||0)+1){R.c1="seen";playScene(rgCup1(G,r),()=>{save();done();},{bg:"camp",look:"casual"});return;}
    {const r2=(R.cups||[])[1],c2=r2&&R.champ[r2];if(r2&&!R.c2&&c2&&now>=(c2.wonAbs||0)+1){R.c2="later";playScene(rgCup2(G),()=>{save();done();},{bg:"camp",look:"casual"});return;}}
    {const r3=(R.cups||[])[2],c3=r3&&R.champ[r3];if(r3&&!R.c3&&c3&&now>=(c3.wonAbs||0)+1){R.c3="seen";playScene(rgCup3(G),()=>{save();done();},{bg:"camp",look:"casual"});return;}}
    {const F=R.final;if(F&&F.won&&!G.tigerRev&&now>=(R.award||F.wonAbs||0)+1){G.tigerRev=1;playScene(rgTiger(G),()=>{save();done();},{bg:"camp",look:"casual"});return;}}
    /* v1.91.47 (playtest): a camp that reaches the closing ceremony on the time limit with only one or two cups still gets Krerk's dinner and Pailin's tablet first — the ceremony and the reveal lean on them */
    if(this.closeDue(G)&&!R.c2){R.c2="later";playScene(rgCup2(G),()=>{save();done();},{bg:"camp",look:"casual"});return;}
    if(this.closeDue(G)&&!R.c3){R.c3="seen";playScene(rgCup3(G),()=>{save();done();},{bg:"camp",look:"casual"});return;}
    if(this.closeDue(G)){this.openFinal(G);this.playClose(()=>{this.blackCard(G);save();done();});return;} /* v1.91.20 round 11 */
    done();},
  /* ---------- state helpers ---------- */
  base(G){return ((G.season||1)-1)*52;},
  beltCount(G,r){const b=(G.region.belts||{})[r]||{};return RG[r].prov.filter(p=>b[p]).length;},
/* v1.91.554 (Man 26 Dec): before the first belt, one line from Kru Daeng when her pick is below that champion's level — she only says so, the trip can still go. Not in the try-it camp (its team is tuned to win) */
  lvWarn(G,me){if(!me||G.trial||(me.lvl||1)>=rgBeltLv(G,0)||this.beltTotal(G)||((G.region||{}).edition||1)>1||!roadCoachAvail(G))return "";
    return `<div class="ctip rg-lvwarn"><img src="${faceSrc("coach")}" alt=""><span><b>${esc(coachNm())}：</b>第一位府冠军 Lv.${rgBeltLv(G,0)} · ${esc(me.name)} Lv.${me.lvl||1} · 可以去试试，不过练到 Lv.18 再去更有胜算</span></div>`;},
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
    const f=baseFighter(id,mkNPC(id,this.oppName(G,dest),"X",Math.min(19,Math.round(Math.min(target,rgBeltT(G,n))-1)),rng,RG_ORDER.indexOf(r)+2)),base={...f.a};
    const setT=T=>{f.a={...base};f.vet=0;for(const [k,v] of Object.entries(tilt))f.a[k]=Math.min(20,f.a[k]+v);liftOpponent(f,T,20);
      for(let i=0;i<80&&ovr(f.a)>T+.05;i++)for(const k in f.a)if(!(k in tilt))f.a[k]=Math.max(1,f.a[k]-.15);};
    f.rg=dest;rgDress(f);f.lvl=rgBeltLv(G,n);f.fixLv=1;/* v1.91.290 (Man): fixed levels — province champions Lv.29–37 */f.fatigue=0;f.morale=70;setT(rgBeltT(G,n)+rgEdB(G,"eb")+rgTierT(G));f.rgT=+(rgBeltT(G,n)+rgEdB(G,"eb")+rgTierT(G)).toFixed(2);f.rgTier=rgTierK(G);f.camp="quest";f.div="X";f.rg=dest;f.rgSty=rgBeltSty(r,id);rgDress(f);f.sprite="rgp_"+dest;/* v1.89.14: high-level sheet dyed in the province colour */f.color=RG[r].col;f.lvl=rgBeltLv(G,n);f.fixLv=1;/* v1.91.290 (Man): fixed levels — province champions Lv.29–37 */f.fatigue=0;f.morale=70;
    G.F[id]=f;syncFighterAges(G);return id;},
  purse(G){const n=this.beltTotal(G),w=Math.round((10000+n*800)*(1+Math.min(G.rep,50)/100)*rgTierPay(G)/100)*100;return {win:w,lose:Math.round(w*.4/100)*100};},
  book(G,dest,fid,now){const R=G.region,D=ROAD_DEST[dest],me=G.F[fid];if(!R||!D||!me)return {ok:false,why:"资料不齐全"};
    if(R.trip)return {ok:false,why:"已经安排好行程了"};const local=!!(R.belts[D.r]||{})[dest];
    const wk=this.tripWeek(G);if(!wk)return {ok:false,why:"今年已经没有空档的周可以出发了"};if(now&&wk!==G.week)return {ok:false,why:`本周还不能出发 · 可以出发的是第${wk}周`};
    if(!this.riders(G,wk).some(f=>f.id===fid))return {ok:false,why:`${me.name}无法出行`};
    const abs=this.base(G)+wk,P=roadPlan(G,dest,null,abs);if(G.cash<P.total)return {ok:false,why:"旅费不够"};
    const opp=local?this.localOpp(G,dest,me,abs,1):this.makeOpp(G,dest,me,abs),pay=local?this.localPurse(G,1):this.purse(G),bid=`rg${abs}_${dest}`;
    G.bookings.push({id:bid,a:fid,b:opp,week:wk,tier:"region",rounds:3,win:pay.win,lose:pay.lose,region:local?{r:D.r,dest,local:1,lr:1}:{r:D.r,dest},bg:dest==="chanthaburi"?"bg_region_east.webp":`bg_ring_${dest}.webp`});
    G.cash-=P.total;G.offers=(G.offers||[]).filter(o=>o.week!==wk);
    if(rgEd(G)===1&&!this.regFirst(G))R.first=D.r;R.last=D.r;
    R.trip={abs,season:G.season||1,wk,dest,fid,opp,bid,cost:P.total,car:P.car,fat:P.fat,quick:this.canQuick(G,dest)&&!!R.quickPref,party:this.party(G,fid),noCoach:roadCoachAvail(G)&&!roadCoachIn(G),local:local?1:0};UI.rgNoCoach=false;
    G.log=G.log||[];G.log.push(`安排行程前往${D.name} 第${wk}周 · 旅费 ${fmt(P.total)}`);return {ok:true,wk,cost:P.total};},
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
      if(p.res==="W"){R.belts[r]=R.belts[r]||{};R.belts[r][dest]=1;if(rgTierOn()){const of=G.F[p.b],tk=(of&&of.rgTier)||rgTierK(G),TD=RG_TIER[tk];if(TD.dust){G.dust=(G.dust||0)+TD.dust;G.log=G.log||[];G.log.push(`✦ 难度：${TD.n} · 星屑 +${TD.dust}`);}if(tk==="hard")(R.hardB=R.hardB||{})[dest]=1;}G.log=G.log||[];G.log.push(`${G.F[p.a]?G.F[p.a].name:""}夺得府冠军腰带：${D.name}!`);if(G.F[p.a])recordHonor(G,"rgbelt",p.a,G.F[p.a].div,G.week,dest,G.F[p.b]?G.F[p.b].name:this.oppName(G,dest),p.b);rgMsQ(G,{k:"belt1",id:p.a,dest}); /* v1.91.14 (Man): a province belt gets the same ceremony as the main game */
        if(this.beltCount(G,r)===4&&R.champ[r].state==="locked"){rgMsQ(G,{k:"ticket",r});R.champ[r].state="letter";this.champFighter(G,r);
          rgOrg(G,r,`${RG_TITLE[r]}：四条腰带已集齐`,`诗里猜拳馆经理 您好

贵拳馆已集齐${RG[r].name}的四条腰带，${RG[r].champ}（${RG[r].name}冠军）邀请贵馆挑战地区冠军，三场赢两场者胜，旅费由主办方负担

可在“比赛前 › 四地区冠军赛”选择拳手`+((t=>t?`\n\n(${t})`:"")(this.tipText(G,r))));rgSay(G,r,`${RG_TITLE[r]}：四条腰带已集齐`,RG_CH[r].letter);}}
      R.trip=null;R.nextTripAbs=Math.max(R.nextTripAbs||0,abs+RG_TRIP_GAP);(R.gc=R.gc||[]).push(p.b);}},
  /* weekly: post-cup letters and champion chats */
  letters(G){const R=G.region,now=gameWeek(G);R.postDone=R.postDone||{};
    for(const r of RG_ORDER){if(R.post&&R.post[r]!=null&&now>=R.post[r]&&!R.postDone[r]&&RG_POST[r]){R.postDone[r]=1;rgSay(G,r,`来信 · ${RG[r].champ}`,typeof RG_POST[r]==="function"?RG_POST[r](G):RG_POST[r]);}
      const cid=RG_CID0[r],c=R.champ[r]||{},open=RG_CHAT[cid]&&G.F[cid]&&((R.joined&&R.joined[cid])||c.visit==="done"||c.state==="won"||rgEd(G)>=2);G.chatIn=G.chatIn||{};
      if(open&&!G.chatIn[cid]&&now-((G.chatLastAbs||{})[cid]??-999)>=2&&mulberry32((G.seed||1)+now*31+cid.length)()<.45)G.chatIn[cid]=G.week;}},
  fade(G){const R=G.region,now=gameWeek(G),m=R.meet||{};R.meetT=R.meetT||{};R.miss=R.miss||{};
    for(const r of RG_ORDER){const cid=RG_CID0[r];if(!(m[cid]>0))continue;if(R.meetT[cid]==null){R.meetT[cid]=now;continue;}if(R.joined&&R.joined[cid])continue;
      const gap=now-R.meetT[cid];
      if(gap>=3&&!R.miss[cid]){R.miss[cid]=1;rgSay(G,r,`来信 · ${RG[r].champ}`,RG_MISS[r]);}
      if(gap>=4){const pk=(R.meetPk||{})[cid]||m[cid],fl=RG_FLOOR.find(t=>pk>=t)||0;if(m[cid]>fl)m[cid]=Math.max(fl,Math.round((m[cid]-.25)*100)/100);}}},
  weekly(G){const R=G.region;rgApply(G);this.lbWeek(G);this.flush(G);this.legendMail(G);this.seriesWeekly(G);this.fade(G);this.letters(G);this.finalWeekly(G);this.joinWeekly(G);this.joinPerks(G);this.loopWeekly(G);const T=R.trip;
    /* a trip whose bout vanished (the week went by, the booking was dropped) is let go */
    if(T&&gameWeek(G)>T.abs&&!G.bookings.some(b=>b.id===T.bid)){(R.gc=R.gc||[]).push(T.opp);R.trip=null;R.nextTripAbs=Math.max(R.nextTripAbs||0,T.abs+RG_TRIP_GAP);}
    const keep=new Set(G.bookings.map(b=>b.b));R.gc=(R.gc||[]).filter(id=>{if(keep.has(id))return true;if(G.F[id]&&(G.F[id].rg||G.F[id].rgLocal))delete G.F[id];return false;});},

  /* ---------- the trip week: drive → bout → hotel → home (round 2) ---------- */
  champId:{north:"baibua",isan:"tabtim",central:"alicia",south:"chaba"},
  hotelBg:{north:"night_north",isan:"night_isan",central:"night_central",south:"night_south"},
  /* v1.91.93 (Man): the local ring — a one-night knockout of up to three local fighters (random names, generic sprites), each a little better, purse per win, a small honour for the night's champion */
  localOpp(G,dest,me,abs,k){const id=`rgl_${dest}_${abs}_${k}`;if(G.F[id])return id;const rng=mulberry32((G.seed||1)+stableHash(id)),T=Math.min(21,rgBeltT(G,this.beltTotal(G))-1)+.45*(k-1);/* v1.91.558: never above the belt on offer */
    const nm=rgNm({f:Math.floor(rng()*997),k:Math.floor(rng()*97),p:Math.floor(rng()*3)},dest);
    const f=baseFighter(id,mkNPC(id,nm,"X",Math.min(18,Math.round(T-2)),rng,Math.floor(rng()*9)));liftOpponent(f,T,20);
    f.camp="quest";f.div="X";f.rgLocal=1;f.lvl=rgEarly(G,this.beltTotal(G))?rgBeltLv(G,this.beltTotal(G))-3+k:Math.max(1,(me.lvl||1)-2+k);f.fatigue=0;f.morale=70;G.F[id]=f;syncFighterAges(G);return id;},
  localPurse(G,k){const w=Math.round(2500*k*(1+Math.min(G.rep||0,50)/100)/100)*100;return {win:w,lose:500};},
  localRun(b,T,cb){const D=ROAD_DEST[T.dest],k=(b.region&&b.region.lr)||1,RND=["首轮","半决赛","决赛"];
    openFight(b,()=>{const R=G.region,L=R.lastRes,res=L&&L.bid===b.id?L.res:null,me=G.F[b.a],bg=b.bg?b.bg.replace(/\.webp$/,"").replace(/^bg_/,""):"camp";
      if(res==="W"&&k<3&&me&&!(me.injury>0)){const opp=this.localOpp(G,T.dest,me,T.abs,k+1),pay=this.localPurse(G,k+1),b2={...b,id:`${b.id}_r${k+1}`,b:opp,win:pay.win,lose:pay.lose,region:{...b.region,lr:k+1}};G.bookings.push(b2);save();
        playScene([{n:"nar",t:`胜${RND[k-1]}！播报员在台上宣布 · ${D.name} · ${me.name} 晋级${RND[k]}`},{n:"nar",t:`休息十五分钟，下一个对手是 ${G.F[opp].name} ${k===1?"同样赢了首轮":"今晚的头号热门"} · 本轮奖金 ${fmt(pay.win)}`}],()=>this.localRun(b2,T,cb),{bg,look:"fight"});return;}
      const champ=res==="W"&&k===3;
      if(champ){G.rep=(G.rep||0)+1;R.localWins=R.localWins||{};R.localWins[T.dest]=(R.localWins[T.dest]||0)+1;G.log=G.log||[];G.log.push(`${me?me.name:""}夺得当地擂台赛冠军 · ${D.name} 三连胜 · 名望 +1`);save();}
      playScene([{n:"nar",t:champ?`${me.name}三连胜！夺得当地擂台赛冠军 · ${D.name}，观众把花环丢上擂台 · 名望 +1`:
        res==="W"?`${me.name}胜${RND[k-1]}，不过伤到师傅喊停，领了奖金回饭店`:`${me.name}止步 ${RND[k-1]}，拿到出场费和当地人的掌声`}],cb,{bg,look:"fight"});});},
  trip(b,done){if(b.region&&b.region.series){this.seriesTrip(b,done);return;}
    const R=G.region,T=R&&R.trip&&R.trip.bid===b.id?{...R.trip}:null,dest=b.region&&b.region.dest;rgDress(G.F[b.b]);
    if(!T||!ROAD_DEST[dest]||typeof ROAD==="undefined"){openFight(b,done);return;}
    this.css();const P=roadPlan(G,dest,T.car||null,T.abs);
    /* v1.91.50 (playtest): a quick trip to a region you know — no drive, no hotel menu, no shop; the nights are rest */
    const fight=(cb)=>T.local?this.localRun(b,T,cb):typeof rfBout==="function"?rfBout(b,T,cb):openFight(b,cb); /* v1.91.533: the province champion walks in with her own habit */
    if(T.quick&&this.canQuick(G,dest)){this.arrive(G,T,P,null);fight(()=>{const n=P.nights||0;if(n){for(const f of roadRiders(G))f.fatigue=Math.max(0,(f.fatigue||0)-10*n);}
      G.log=G.log||[];G.log.push(`回到拳馆，行程：${ROAD_DEST[dest].name}${n?` · 住饭店 ${n} 晚 疲劳 −${10*n}`:""}`);save();done();});return;}
    ROAD.open(dest,{paid:true,plan:P,onArrive:(P2,front)=>{this.arrive(G,T,P2||P,front);window.__rgHotelR=ROAD_DEST[dest].r;const go=()=>this.hotel(b,T,()=>fight(()=>this.night(T,P2||P,1,done))),A=this.firstArrive(G,ROAD_DEST[dest].r,dest),Bp=this.provArrive(G,dest,!!A);T.fa=A?1:0;
      const goB=()=>Bp?playScene(Bp,go,{bg:RG_RBG[ROAD_DEST[dest].r],look:"casual"}):go();
      if(A){playScene(A,goB,{bg:"gas_station",look:"casual"});}else goB();}});},
  /* v1.91.121 (Man): off-schedule fight — the call, the choice to go, then bout after bout */
  sideRun(T,X,done){const R=G.region,r=ROAD_DEST[T.dest].r,S=R.side[r];S.triedAbs=T.abs;rgTouch(G,X.cid);
    let go=0;playScene([...X.intro(G,ROAD_DEST[T.dest]),{n:"nar",t:"该怎么办？",choice:[{t:X.go,fx:()=>{go=1;}},{t:X.no,then:X.noT(G)}]}],()=>{
      if(!go){save();done();return;}
      playScene(X.arrive(G),()=>this.sideBout(T,X,0,done),{bg:X.bg,look:"casual"});},{bg:this.hotelBg[r],look:"casual"});},
  sideBout(T,X,i,done){const R=G.region,r=ROAD_DEST[T.dest].r,S=R.side[r],N=X.foes.length,F=X.foes[i],K=QK[F.qk];
    const P=T.party||null,riders=roster(G).filter(f=>(!P||P.includes(f.id))&&!(f.injury>=3)).sort((a,b)=>(a.fatigue||0)-(b.fatigue||0));
    const fin=(won)=>{if(won){S.won=1;R.sideN=(R.sideN||0)+1;G.rep=(G.rep||0)+1;G.log=G.log||[];G.log.push(`${X.title} · 全胜 ${N} 场 · 名望 +1`);}
      const end=()=>{if(won&&X.done)X.done(G,S.how);save();done();};playScene(won?X.win(G):X.lose(G),()=>{if(won&&X.after)X.after(G,T,end);else end();},{bg:X.bg,look:"casual"});};
    if(!riders.length){fin(false);return;}
    let pick=null;
    playScene([{n:"npc",who:K.name,t:F.t},{n:"nar",t:`计划外的比赛 第${i+1}场/${N} · 派谁上场？`,choice:[
      ...riders.slice(0,4).map(f=>({t:`派 ${f.name} （疲劳 ${Math.round(f.fatigue||0)})`,fx:()=>{pick=f.id;}})),
      {t:"先撤退，改天再来",then:[{n:"nar",t:"拳馆的人撤回车上，流氓的笑声从背后传来"}]}]}],()=>{
      if(!pick){fin(false);return;}
      (T.sideFought=T.sideFought||[]).push(pick);const me=G.F[pick],inj=me.injury||0,opp=makeQ(G,F.qk,pick,`side_${r}_${T.abs}_${i}`);
      const b={id:`rgs${T.abs}_${r}_${i}`,a:pick,b:opp,week:G.week,tier:"quest",rounds:3,win:0,lose:0,region:{r,side:1},bg:X.ring,title:X.title};
      openFight(b,()=>{me.injury=inj;const L=R.lastRes,res=L&&L.bid===b.id?L.res:null;save();
        if(res!=="W"){fin(false);return;}
        if(i+1>=N){fin(true);return;}
        playScene([{n:"nar",t:`${me.name}赢了！ ${(X.between||[])[i]||""}`}],()=>this.sideBout(T,X,i+1,done),{bg:X.bg,look:"casual"});});},{bg:X.bg,look:"casual"});},
  /* v1.91.114 (Man): the champion meets the camp the first time it reaches each of her belt provinces (after her first-arrival scene, only the province part) */
  provArrive(G,dest,after){const R=G.region,D=ROAD_DEST[dest];if(!R||!D||!RG_PROV[dest])return null;R.provMet=R.provMet||{};if(R.provMet[dest])return null;
    const cid=RG_CID[D.r];if(R.joined&&R.joined[cid])return null;R.provMet[dest]=1;rgTouch(G,cid);const S=RG_PROV[dest](G,D);return after?S.body:[...S.meet,...S.body];},
  /* v1.91.76 (Man): drive → hotel → "head for the ring" → the bout */
  hotel(b,T,go,again){const D=ROAD_DEST[T.dest],me=G.F[b.a],op=G.F[b.b];if(!me||!op){go();return;}
    const girls=roadRiders(G).filter(f=>CANON_IDS.includes(f.id)).sort((a,b2)=>(b2.bond||0)-(a.bond||0)),menu=this.hotelMenu(T,D,girls,1,true);
    const intro=again?[]:[{n:"nar",t:`入住饭店 · ${D.name}，大家放下行李，${me.name}坐在床尾静静缠着手带`},
      T.local?{n:"nar",t:`这趟是来玩的，不过今晚当地擂台有比赛，地点在${D.name}，当地八人淘汰赛，连赢三场就是当晚冠军，${me.name}已经报名了`}:
      roadCoachIn(G)?{n:"coach",t:`今晚的对手是${op.name}，府冠军，在她家乡的人面前打，别被欢呼声吓到`}:{n:"nar",t:`今晚的对手是${op.name}，府冠军，在她家乡的人面前打，丹师傅打电话来简短地说：别被欢呼声吓到`}];
    playScene([...intro,{n:"nar",show:[],t:"上场前还有时间，做什么好？",choice:menu}],()=>{save();
      if(T.goShop){T.goShop=0;this.shop(T,()=>this.hotel(b,T,go,1),1,1);return;}
      if(T.menuBack){T.menuBack=0;this.hotel(b,T,go,1);return;}
      T.goRing=0;playScene([{n:"nar",t:RG_TO_RING[(G.region.ringN=(G.region.ringN||0)+1)%RG_TO_RING.length]}],()=>go(),{bg:"hotel_room",look:"casual"});},{bg:"hotel_room",look:"casual"});},
  /* the first trip into a region: its champion comes to meet the camp on the way in */
  firstArrive(G,r,dest){const R=G.region;R.arrived=R.arrived||{};if(R.arrived[r]||!RG_ARRIVE[r])return null;R.arrived[r]=1;rgTouch(G,RG_CID[r]);return RG_ARRIVE[r](G,ROAD_DEST[dest]);},
  /* road fatigue for everyone on board (the fighter only half: the corner keeps her off her feet) · the shotgun seat is a small moment */
  arrive(G,T,P,front){window.__rgHotelR=(ROAD_DEST[T.dest]||{}).r||window.__rgHotelR;const fat=P.fat||0;for(const f of roadRiders(G)){const k=f.id===T.fid?.5:1;f.fatigue=Math.min(100,(f.fatigue||0)+Math.round(fat*k));}
    if(front&&G.F[front]){add(G,front,"bond",1);G.F[front].morale=Math.min(100,(G.F[front].morale||0)+2);}
    G.log=G.log||[];G.log.push(`全馆抵达 · ${ROAD_DEST[T.dest].name} · 疲劳 +${fat}`);},
  /* night n of the trip. Far trips stay over (1–2 nights); a day trip may stay one extra night if you pay for the rooms */
  night(T,P,n,done){const D=ROAD_DEST[T.dest],r=D.r,nights=P.nights||0;
    if(T.won==null){const L=G.region&&G.region.lastRes;T.won=L&&L.res==="W"&&(!T.bid||!L.bid||L.bid===T.bid)?1:0;}
    /* after the cup: the champion's private night takes the place of the first hotel night (even on a day trip) */
    if(T.cupNight&&n===1){playScene(RG_CH[r].night(G,T),()=>{T.cupNight=0;this.night(T,P,2,done);},{bg:RG_CH[r].nightBg,look:"casual"});return;}
    /* v1.91.121 (Man): her trouble comes first — the off-schedule fight takes the first night */
    if(n===1&&!T.sideSeen){const X=rgSideDue(G,T);if(X){T.sideSeen=1;this.sideRun(T,X,()=>this.night(T,P,n,done));return;}}
    /* v1.91.533 (Man): one folk bout per region, the first night after two belts there */
    if(n===1&&typeof rfDue==="function"){const Q=rfDue(G,T);if(Q){rfRun(T,Q,()=>this.night(T,P,n,done));return;}}
    {const tx=G.region.tx=G.region.tx||{},dfr=G.region.txDefer=G.region.txDefer||{};
      /* v1.91.78 (Man): a province's pair scene waits until her girl rides along — on this trip or a later one in the same region */
      const ready=d=>RG_TRIPX[d]&&!tx[d]&&(!RG_PAIR[d]||rgInT(G,RG_PAIR[d])||!rgIn(G,RG_PAIR[d]));
      let key=null;if(n===1&&!T.series){if(RG_TRIPX[T.dest]&&!tx[T.dest]){if(ready(T.dest))key=T.dest;else dfr[T.dest]=1;}
        if(!key)key=Object.keys(dfr).find(d=>dfr[d]&&ROAD_DEST[d]&&ROAD_DEST[d].r===r&&ready(d))||null;}
      if(key){const X=RG_TRIPX[key];tx[key]=1;delete dfr[key];rgTouch(G,RG_CID[r]);playScene(X.steps(G,T),()=>this.night(T,P,n,done),{bg:X.bg,look:"casual"});return;}}
    if(n>nights){if(nights===0&&n===1&&!T.extra&&!T.series){const rooms=Math.ceil((P.people||roadRiders(G).length)/2),cost=rooms*ROAD_ROOM;
        playScene([{n:"nar",t:`在${D.name}的比赛结束了，大家站在车旁等着`,choice:[
          {t:"直接回拳馆",then:[{n:"nar",t:"车子驶出城市，还没离开府界，大家就都睡着了"}]},
          {t:`再多玩 1 晚（房费 ${fmt(cost)})`,fx:G2=>{if(G2.cash<cost){T.extraNo=1;return;}G2.cash-=cost;T.extra=1;}}]}],
          ()=>{if(T.extra)this.night(T,{...P,nights:1},1,done);else{if(T.extraNo)toast("钱不够付房费，先回拳馆吧");this.home(T,done);}},{bg:this.hotelBg[r],look:"casual"});return;}
      return this.home(T,done);}
    /* v1.91.122 (Man): a quiet moment with the camp's own girls — at most one a trip, each moment once */
    if(!T.backShop&&!T.warmed&&(rgWarmTied(G,T)||Math.random()<(G.region.warmP!=null?G.region.warmP:.55))){T.warmed=1;const w=rgWarmPick(G,T);if(w){G.region.warm[w.id]=1;save();
      playScene(w.s(G,D,T),()=>this.night(T,P,n,done),{bg:w.bg==="night"?this.hotelBg[r]:w.bg,look:"casual"});return;}}
    const girls=roadRiders(G).filter(f=>CANON_IDS.includes(f.id)).sort((a,b)=>(b.bond||0)-(a.bond||0));
    const choice=this.hotelMenu(T,D,girls,n,false);
    const oddL=RG_ODD[r]||[],oddOn=!T.backShop&&oddL.length&&girls.length&&Math.random()<.4,odd=oddOn?oddL[Math.floor(Math.random()*oddL.length)]:null,og=girls.length?girls[Math.floor(Math.random()*girls.length)]:null,
      oddStep=odd&&og?[{inject:G2=>{const X=RG_ODD_FX[odd.fx]||RG_ODD_FX.none;X[1](G2);return [{n:"nar",t:odd.t.replace(/\{g\}/g,og.name)+(X[0]?` · ${X[0]}`:"")}];}}]:[];
    const back=T.backShop;T.backShop=0;
    playScene([...(back?[]:[{n:"nar",t:nights>1?`第 ${n} 晚 · ${D.name}`:`今晚全馆住在${D.name}`}]),...oddStep,{n:"nar",t:"今晚做什么好？",choice}],()=>{
      /* v1.91.78 (Man): the hotel souvenir shop — buy as many as you like, the night is still yours */
      if(T.goShop){T.goShop=0;this.shop(T,()=>{T.backShop=1;this.night(T,P,n,done);},1,1);return;}
      if(T.menuBack){T.menuBack=0;T.backShop=1;this.night(T,P,n,done);return;}this.night(T,P,n+1,done);},{bg:this.hotelBg[r],look:"casual"});},
  /* v1.91.82 (Man): the hotel menu in layers — go out ▸ pick who · go out with the champion · rest at the hotel · souvenirs · (before the bout) straight to the ring */
  hotelMenu(T,D,girls,n,pre){const r=D.r,cid=this.champId[r],C=RG[r],top=girls[0],back={t:"◂ 返回",fx:()=>{T.menuBack=1;}};
    const outs=[...girls.map(g=>({t:`一起去：${g.name}`,fx:G2=>{add(G2,g.id,"bond",2);g.morale=Math.min(100,(g.morale||0)+4);},then:[{n:g.id,f:"happy",l:"casual",t:this.girlLine(g.id,D.name)}]})),
      ...(RG_OUT[T.dest]&&girls.length?[{t:`全队一起去：${RG_OUT[T.dest].t}`,fx:G2=>{for(const f of roadRiders(G2))f.morale=Math.min(100,(f.morale||0)+3);add(G2,girls[0].id,"bond",1);},then:[{n:"nar",t:RG_OUT[T.dest].l.replace(/\{g\}/g,girls[n%girls.length].name)+" · 士气 +3"}]}]:[]),back];
    /* v1.91.343 (Man): ask the local kru for a wai khru posture — once a trip, only after the camp has won here */
    const ramO=!pre&&!T.ramDone&&typeof ramLocalOffer==="function"?ramLocalOffer(G,T.dest):null;
    const ramOpt=ramO?[T.won?{t:`去学拜师舞：${ramO.kru}`,fx:()=>{T.ramDone=1;},then:ramLocalSteps(G,T.dest,ramO,girls)}
      :{t:`去学拜师舞：${ramO.kru}（要先赢下这里的比赛）`,then:[{n:"npc",who:ramO.kru,t:"哪来的拳馆，都还没见识过你们的本事……先在这座城市的擂台赢一场，再来谈"},{n:"nar",t:"要先赢下"+((ROAD_DEST[T.dest]||{}).name||"这个府")+"的比赛，师傅才肯教"}],fx:()=>{T.menuBack=1;}}]:[];
    return [
      ...ramOpt,
      ...(outs.length>1?[{t:`出去玩：${D.name} ▸`,then:[{n:"nar",t:"邀谁去好？",choice:outs}]}]:[]),
      {t:`一起出去：${C.champ}（冠军：${C.name})`,fx:G2=>{rgMeet(G2,cid,3);this.dateMark(G2,cid,T.dest);},
        then:[...this.dateLines(cid,D,T.dest),...rgJealStep(G,C.champ,3)]},
      {t:"在饭店休息（疲劳 −10）",fx:G2=>{for(const f of roadRiders(G2))f.fatigue=Math.max(0,(f.fatigue||0)-10);},then:[{n:"nar",t:pre?"大家在房间休息到出发去拳场 · 疲劳 −10":"大家早早就睡，早上神清气爽 · 疲劳 −10"}]},
      ...(pre?[]:[{t:"在饭店停车场轻松练习",fx:G2=>{for(const f of roadRiders(G2)){f.exp=(f.exp||0)+6;f.fatigue=Math.min(100,(f.fatigue||0)+2);}},then:[{n:"nar",t:"在停车场的灯光下踢靶，踢到饭店警卫跑来看 · 经验 +6"}]}]),
      {t:`🛍 买伴手礼${D.name}（不花时间）`,fx:()=>{T.goShop=1;}},
      ...(pre?[{t:"直接前往拳场 ▸",fx:()=>{T.goRing=1;}}]:[])];},
  home(T,done){window.__rgHotelR=null;const R=G.region;R.shopSeen=R.shopSeen||{};if(!T.shopDone){T.shopDone=1;if(!R.shopSeen[T.dest]){R.shopSeen[T.dest]=1;this.shop(T,()=>this.home(T,done),1);return;}} /* v1.91.166 (Man): the roadside shop stop only the first time per province — the hotel shop stays open every trip */G.log=G.log||[];G.log.push(`回到拳馆，行程：${ROAD_DEST[T.dest].name}`);save();done();},
  /* v1.89.23: the souvenir shop on the way out of town — the only place regional souvenirs are sold; keep buying until you get back on the bus */
  shopIntro:{north:"回程时车子停在路边的伴手礼店，桑皮纸伞挂成一排，漂亮的织布折好放在木桌上",
    isan:"离开城市前，车子停在府立丝绸中心，三角枕堆得像山，帕瓦丝绸挂在玻璃柜里",
    central:"回去之前，车子停在路边的泰式工艺店，孔剧面具从墙上瞪下来，五彩瓷碗排在架上",
    south:"离开城市前，车子停在海边的伴手礼店，皮影人偶透光挂在店门口，玻璃柜里摆着珍珠"},
  shop(T,next,first,hotel){const r=ROAD_DEST[T.dest].r,L=SOUV_IDS.filter(k=>GIFTS[k].souv===r&&(!GIFTS[k].pv||GIFTS[k].pv===T.dest)).sort((a,b)=>(GIFTS[b].pv?1:0)-(GIFTS[a].pv?1:0));if(!L.length){next();return;}
    G.souv=G.souv||{};const st={};
    const choice=[...L.map(k=>({t:`买${GIFTS[k].name} (${fmt(GIFTS[k].price)}${G.souv[k]?` · 持有 ${G.souv[k]}`:""})`,
        fx:G2=>{if(G2.cash<GIFTS[k].price){st.no=1;return;}G2.cash-=GIFTS[k].price;G2.souv=G2.souv||{};G2.souv[k]=(G2.souv[k]||0)+1;st.got=k;}})),
      {t:hotel?"够了，回房间":first?"不买，上车回拳馆":"够了，上车回拳馆",fx:()=>{st.end=1;}}];
    const pv=L.find(k=>GIFTS[k].pv),head=hotel&&first?[{n:"nar",t:`饭店旁的伴手礼店还亮着灯${pv?` ${GIFTS[pv].name}特产：${ROAD_DEST[T.dest].name}，摆在店门口`:""}`}]:first?[{n:"nar",t:this.shopIntro[r]},{n:"nar",t:"伴手礼贵一点，不过很能讨女孩们欢心 · 可以先买来放着，之后再送（这种店只有旅途中才有）"}]:[];
    playScene([...head,{n:"nar",t:first?"要买什么带回去吗？":"还要再买什么吗？",choice}],()=>{
      if(st.end){next();return;}if(st.no)toast("钱不够");if(st.got)toast(`已购买：${GIFTS[st.got].name} · 可在“拳馆管理 › 礼物”赠送`);this.shop(T,next,0,hotel);},{bg:this.hotelBg[r],look:"casual"});},
  /* v1.91.114 (Man): her own night the first time in each province, then her usual nights in turn */
  dateMark(G,cid,dest){const R=G.region;R.dated=R.dated||{};if(RG_DATE[dest]&&!R.dated[dest]){R.dated[dest]=1;return;}R.dateN=R.dateN||{};R.dateN[cid]=(R.dateN[cid]||0)+1;},
  dateLines(cid,D,dest){const R=G.region;if(dest&&RG_DATE[dest]&&!(R.dated||{})[dest])return RG_DATE[dest](G);const P=RG_DATEP[cid];if(P&&P.length)return P[((R.dateN||{})[cid]||0)%P.length](G);
    const L={
    baibua:[{n:"baibua",f:"flustered",l:"casual",t:`今晚步行街人好多……要是走散了，可以抓住我的袖子哦`},{n:"nar",t:"拜布走得很慢，好让经理跟得上，手好几次差点碰在一起，可是谁都没说什么"}],
    tabtim:[{n:"tabtim",f:"happy",l:"casual",t:"去吃凉拌木瓜嘛！这家超好吃……哈哈哈，辣到流眼泪了啦"},{n:"nar",t:"塔婷的笑声响遍整间店，可是经理递上卫生纸时，她安静了一会儿"}],
    alicia:[{n:"alicia",f:"flustered",l:"casual",t:"别误会哦，我只是想有人陪我走走，今晚镜头已经关了……"},{n:"nar",t:"艾丽西亚整晚把手机盖在桌上，一次都没拿起来过"}],
    chaba:[{n:"chaba",f:"happy",l:"casual",t:"……晚上的海很美"},{n:"nar",t:"查芭没再说什么，不过一直站在旁边，直到海水涨到脚踝"}]};
    return L[cid]||[{n:"nar",t:`夜晚散步 · ${D.name}`}];},
  jealLine(id,champ){const L={kati:`经理刚才去散步，是跟${champ}去的吗……没有，我没有问`,mali:`茉莉看到了哦～是跟${champ}去的对吧……茉莉也想去`,
    rin:`一起去：${champ}去了两小时十二分钟，我没有计时哦，只是刚好看到时钟`,ploy:`一起去：${champ}去了啊，很好啊……干嘛还要问`,fah:`哦，是跟${champ}去的对吧！珐没有闹别扭！只是……肚子饿！`};return L[id]||"…";},
  girlLine(id,city){const L={kati:`今晚${city}的市场有好多点心哦……可以买一个给我吗，真的一个就好`,mali:`${city}的夜晚好漂亮哦～谢谢你带茉莉来，茉莉会一直记得的`,
    rin:`我记下了${city}三家好吃的店，先去第一家吧，时间刚刚好`,ploy:`我又没要你带我来……不过，谢谢`,fah:`${city}有好多奇怪的食物！珐要全部试一遍，你付钱哦！`};return L[id]||`今晚在${city}很好玩`;},

  /* ---------- the championship series: 3 bouts, first to 2 wins (round 3) ---------- */
  /* the champion as a fighter: her own sheet, special move and perk; sized against your fighter before every bout */
  champFighter(G,r,me){this.treeInit();const C=RG[r],H=RG_CH[r],id=this.champId[r];let f=G.F[id];
    if(!f){const rng=mulberry32((G.seed||1)+stableHash(id));f=baseFighter(id,mkNPC(id,C.champ,"X",14,rng,RG_ORDER.indexOf(r)+2));
      Object.assign(f,{name:C.champ,nick:C.nick,color:C.col,canon:true,camp:"region",div:"X",fatigue:0,injury:0,morale:75});G.F[id]=f;syncFighterAges(G);}
    const NC=G.region.nc&&G.region.nc[r];f.pfx=H.perk.fx;f.canon=!NC;f.camp="region";if(NC){f.sprite="rgp_"+NC.home;f.color=C.col;f.name=C.champ;}
    if(me){const cups=(G.region.cups||[]).length,c=G.region.champ[r],ceil=RG_LADDER.champ(cups,c.tries),tilt=C.tilt;
      const ch1=rgCh1(G,r);f.lvl=ch1?RG_CH1.lv:RG_LV.champ(cups);f.fixLv=1/* v1.91.290 (Man): regional champions Lv.39–45 */;f.fatigue=0;f.injury=0;f.morale=75;
      /* re-fit only when your fighter or the stakes changed (this runs before every bout) */
      const key=[cups,c.tries||0,rgEd(G)].join("|")+(ch1?"|first":"");
      if(f.rgKey!==key){const setT=T=>{f.vet=0;for(const k in f.a)f.a[k]=Math.max(1,Math.min(20,T-.6));for(const [k,v] of Object.entries(tilt))f.a[k]=Math.min(20,f.a[k]+v);
          liftOpponent(f,T,20);for(let i=0;i<80&&ovr(f.a)>T+.05;i++)for(const k in f.a)if(!(k in tilt))f.a[k]=Math.max(1,f.a[k]-.12);};
        if(ch1)f.rgLow=1;else delete f.rgLow;const T=RG_FIX.champ(cups,c.tries)+(ch1?RG_CH1.t:0)+rgEdB(G,G.region.nc&&G.region.nc[r]?"nb":"cb")-(RG_SK_ADJ[r]||0)-(RG_SK_CUP[r]||0)*Math.min(3,cups)+rgTierT(G);c.tier=rgTierK(G); /* a lost series makes the rematch a little easier (v1.90.14) */setT(T);f.rgT=+T.toFixed(2);f.rgKey=key;}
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
  startSeries(G,r,fid){const c=G.region.champ[r],me=G.F[fid];if(!c||c.state!=="letter"||!me||me.camp!=="player")return {ok:false,why:"无法选择拳手"};
    if(this.overTime(G))return {ok:false,why:"本届四地区冠军赛已结束 · 下一届可以再次挑战"};
    Object.assign(c,{state:"series",fid,w:0,l:0,n:0,next:null,bo:(c.tries||0)>=1?1:3}); /* v1.91.166 (Man): a rematch after a lost series is one deciding bout */this.champFighter(G,r,me);
    const s=this.schedule(G,r,gameWeek(G)+1);if(!s){c.state="letter";c.fid=null;return {ok:false,why:"今年剩下的周数不够打冠军赛了"};}
    G.log=G.log||[];G.log.push(`${RG_TITLE[r]}: ${me.name} vs ${RG[r].champ} · 第 1 场 第${s.wk}周${s.season!==(G.season||1)?` （明年）`:""}`);
    return {ok:true,s};},
  seriesResult(G,r,p){const R=G.region,c=R.champ[r];if(!c||c.state!=="series")return;rgTouch(G,RG_CID[r]);const abs=c.next?c.next.abs:gameWeek(G),me=G.F[c.fid];
    c.n=(c.n||0)+1;if(p.res==="W")c.w++;else if(p.res==="L")c.l++;c.next=null;R.nextTripAbs=Math.max(R.nextTripAbs||0,abs+RG_TRIP_GAP);G.log=G.log||[];
    const need=c.bo===1?1:2;if(c.w>=need){c.state="won";c.wonAbs=abs;if(rgTierOn()&&c.tier){const TD=RG_TIER[c.tier];if(TD&&TD.dust)G.dust=(G.dust||0)+TD.dust*3;if(c.tier==="hard")(R.hardC=R.hardC||{})[r]=1;}if(me)G.lastBig={a:me.id,b:this.champId[r],win:"A",wk:G.week,absWeek:gameWeek(G),shown:false,cup:r,cupName:RG[r].name}; /* v1.91.166 (Man): a regional title always gets the village news + aunties */(R.post=R.post||{})[r]=abs+1;R.cups=R.cups||[];if(!R.cups.includes(r))R.cups.push(r);G.cash+=RG_CUP_PRIZE;G.rep+=4;
      if(me){G.honors=G.honors||[];const key=`${G.season||1}:rg_${r}:${me.div}::${me.id}`;if(!G.honors.some(h=>h.key===key))G.honors.push({key,season:G.season||1,week:G.week,id:me.id,div:me.div,kind:"rg_"+r,opp:`${RG[r].champ} · 胜 ${c.w}-${c.l}`});}
      /* v1.91.120 (Man): all four regional cups = national level — every fighter who won a cup this edition gets it in the hall */
      if(R.cups.length>=4&&!R.natDone){R.natDone=1;G.honors=G.honors||[];const ws=new Set();for(const h of G.honors)if(/^rg_/.test(h.kind)&&!(h.season&&((h.season-1)*52+(h.week||1))<(R.startAbs||0)))ws.add(h.id);
        for(const id of ws){const k=`${G.season||1}:rgnat:${rgEd(G)}::${id}`;if(!G.honors.some(h=>h.key===k))G.honors.push({key:k,season:G.season||1,week:G.week,id,div:(G.F[id]||{}).div,kind:"rgnat",opp:"4座奖杯 · 四地区冠军赛"});}}
      rgMsQ(G,{k:["cup1","cup2","cup3","nat"][Math.min(3,R.cups.length-1)],id:me?me.id:null,r});rgMeet(G,this.champId[r],4);R.just={r,kind:"cup",res:p.res,w:c.w,l:c.l};
      G.log.push(`${HONOR_LABEL["rg_"+r]}: ${me?me.name:""} ${c.w}-${c.l} ${RG[r].champ} · 奖金 ${fmt(RG_CUP_PRIZE)}`);return;}
    if(c.l>=need){c.state="lost";c.tries=(c.tries||0)+1;c.letterAbs=abs+1;R.just={r,kind:"lost",res:p.res,w:c.w,l:c.l};
      G.log.push(`${RG_TITLE[r]}: ${RG[r].champ}成功卫冕 ${c.l}-${c.w}`);return;}
    R.just={r,kind:"bout",res:p.res,w:c.w,l:c.l,n:c.n};const s=this.schedule(G,r,abs+2); /* v1.90.17 (Man): bouts two weeks apart */
    /* between bout 1 and bout 2 the champion drops by the camp (round 4) — missed if bout 2 comes first */
    if(c.n===1&&!c.visit){c.visit="due";rgSay(G,r,`${RG[r].champ}要来拳馆拜访`,(RG_VISITMSG[RG_CID0[r]]&&!(G.region.nc&&G.region.nc[r])?RG_VISITMSG[RG_CID0[r]]:`${RG[r].champ}传来消息，说第 2 场之前会来拳馆拜访`)+`

（可在“比赛前 › 四地区冠军赛”接待 · 第 2 场之前）`);}
    else if(c.n>=2&&c.visit==="due")c.visit="missed";
    G.log.push(`${RG_TITLE[r]} 第${c.n}场: ${p.res==="W"?"胜":p.res==="L"?"负":"平"} · 比分 ${c.w}-${c.l}${s?` · 下一场 第${s.wk}周`:""}`);},
  /* weekly: a hurt fighter gets the bout moved, a dropped bout is rescheduled, a lost series sends a new letter later */
  seriesWeekly(G){const R=G.region,now=gameWeek(G);
    {const n=(R.cups||[]).length;if(!R.close&&!R.endWarn&&n>=1&&n<4&&now>=(R.startAbs||0)+130){R.endWarn=1; /* v1.91.47: half a year of warning before the time limit */
      addMail(G,{kind:"letter",tone:"naka",from:"那伽能量饮料",title:"四地区冠军赛：剩下约半年",body:"诗里猜拳馆经理 您好\n\n本届四地区冠军赛将在约半年后落幕，之后不会再有新的地区冠军挑战信，尚未打完的场次会打到结束，然后在曼谷举行闭幕式\n\n剩下的奖杯，请在时间截止前拿下\n\n那伽能量饮料 · 喝那伽，打不完！"});}}
    for(const r of RG_ORDER){const c=R.champ[r];if(!c)continue;
      if(c.state==="lost"&&now>=(c.letterAbs||0)&&!this.overTime(G)){c.state="letter";c.fid=null;c.w=0;c.l=0;c.n=0;
        rgOrg(G,r,`${RG_TITLE[r]}：新的挑战书`,`诗里猜拳馆经理 您好

${RG[r].champ}（${RG[r].name}冠军）再次接受地区冠军挑战 · 重赛一场定胜负 · 可在“比赛前 › 四地区冠军赛”选择拳手`+((t=>t?`\n\n(${t})`:"")(this.tipText(G,r))));rgSay(G,r,`${RG_TITLE[r]}：新的挑战书`,RG_CH[r].again);continue;}
      if(c.state!=="series")continue;const me=G.F[c.fid];
      if(!me||me.camp!=="player"){G.bookings=G.bookings.filter(b=>!(c.next&&b.id===c.next.bid));Object.assign(c,{state:"letter",fid:null,w:0,l:0,n:0,next:null});continue;}
      const x=c.next;
      if(!x){this.schedule(G,r,now+1);continue;}
      const booked=G.bookings.find(b=>b.id===x.bid),pend=(R.pend||[]).some(p=>p.bid===x.bid);
      if(x.abs<now&&!booked&&!pend){this.postpone(G,r,now+2,"比赛未按时进行");continue;}
      if(x.abs===now&&me.injury>0){G.bookings=G.bookings.filter(b=>b.id!==x.bid);this.postpone(G,r,now+me.injury+1,`${me.name}伤还没好`);continue;}
      this.ensureBooking(G,r);}},
  postpone(G,r,from,why){const c=G.region.champ[r];c.next=null;const s=this.schedule(G,r,from);
    rgOrg(G,r,`比赛延期：${RG_TITLE[r]}`,`${why} · 主办方延期 第${(c.n||0)+1}场${s?` → 改到第${s.wk}周${s.season!==(G.season||1)?` （明年）`:""}`:""}`);rgSay(G,r,`比赛延期：${RG_TITLE[r]}`,RG_CH[r].wait);},
  /* the championship trip: drive (paid by the sponsor) → the champion before the bell → the bout → cup or hotel → home */
  seriesTrip(b,done){const r=b.region.r,c=G.region.champ[r],dest=RG[r].fin;
    if(!c||!ROAD_DEST[dest]||typeof ROAD==="undefined"){openFight(b,done);return;}
    this.css();const abs=c.next?c.next.abs:gameWeek(G),P=roadPlan(G,dest,null,abs),T={abs,dest,fid:b.a,series:1,bid:b.id};P.help=0;P.total=P.gross;/* the sponsor pays the whole bill here */G.region.just=null;
    ROAD.open(dest,{paid:true,sponsor:true,plan:P,onArrive:(P2,front)=>{const PP=P2||P;this.arrive(G,T,PP,front);
      playScene(this.preBout(r,b),()=>openFight2(b,()=>this.afterBout(T,PP,done)),{bg:"rg_"+RG_CH[r].ring,look:"fight"});}});},
  preBout(r,b){const c=G.region.champ[r],H=RG_CH[r],cid=this.champId[r],me=G.F[b.a],n=b.region.series,sc=`${c.w}-${c.l}`;
    const t=c.tries||0,head={n:"nar",t:`${H.venue} · ${RG_TITLE[r]} 第${n}场${n>1?` · 比分 ${me.name} ${sc} ${RG[r].champ}`:""}${t?` · 第${t}次重赛`:""}`};
    const NC=G.region.nc&&G.region.nc[r],bi=n===1?0:c.w===1&&c.l===1?2:1,P2=t?(NC?RG_PRE2._nc:RG_PRE2[cid]):null,line=P2&&P2[bi]?P2[bi][(t-1)%P2[bi].length]:H.pre[bi];
    const mine=CANON_IDS.includes(me.id)?[{n:me.id,f:"angry",l:"fight",...(NC?{}:{with:cid}),t:t&&n===1&&RG_REPLY2[me.id]?RG_REPLY2[me.id]:me.id===H.pair?H.pairLine:H.reply}]:[{n:"nar",t:`${me.name}点点头，走回红角`}];
    return [head,...(rgEd(G)>=2&&n===1&&!NC?[{n:"nar",t:`${RG[r].champ}又卫冕了一届地区冠军，比三年前更强了`}]:[]),{...this.spk(r,n===1?"happy":"angry","fight"),t:line(me.name)},...mine];},
  afterBout(T,P,done){const R=G.region,J=R.just;R.just=null;if(J&&(J.kind==="cup"||J.res==="W"))T.won=1; /* v1.91.343: a win here opens the local kru's posture lesson at the hotel */const r=ROAD_DEST[T.dest].r,H=RG_CH[r],cid=this.champId[r];
    if(!J){this.home(T,done);return;}
    if(J.kind==="cup"){AU.startMusic&&AU.startMusic("victory");AU.sfx&&AU.sfx("champ");
      {const aw={kind:"rg_"+r,key:"cup"+r};AU.startMusic("victory");AU.sfx("champ");playScene(H.cup(G,J),()=>{AU.startMusic("hub");T.cupNight=rgEd(G)===1?1:0;const go=()=>this.night(T,P,1,done);if(typeof rsPop==="function"&&rsNew(G,r))rsPop(r,go);else go();},{bg:"rg_"+H.ring,look:"fight",award:aw});
        [600,1300,2200,3300,4700,6200].forEach(ms=>setTimeout(()=>{if(UI.scene&&UI.scene.award===aw)AU.sfx("pop");},ms));}return;} /* v1.91.14: the cup gets the ceremony overlay, fireworks and the victory song */
    const t2=(R.champ[r]||{}).tries||0,P2=t2?((R.nc&&R.nc[r])?RG_POST2._nc:RG_POST2[cid]):null,L2=P2&&(J.res==="W"?P2.lose:P2.win);
    const steps=J.kind==="lost"?H.lost(G,J):[{...this.spk(r,J.res==="W"?"sad":"happy","fight"),t:L2&&L2.length?L2[(t2+(J.n||1))%L2.length]:(J.res==="W"?H.lose:H.win)[Math.min(2,(J.n||1)-1)]},
      {n:"nar",t:`目前比分 ${J.w}-${J.l} · 下一场约 2 周后`}];
    playScene(steps,()=>this.night(T,P,1,done),{bg:"rg_"+H.ring,look:"fight"});},
  /* the series fighter picker (modal) */
  /* v1.91.50 (playtest): Daeng watches the champion's tapes and says who fits — a player sending the wrong girl lost a series ten times without knowing why */
  /* v1.91.57 (Man): Daeng names the champion's weak spot, not the girl to send — the player works out who fits (fighter styles show on each fighter's page) */
  tipFor(G,r){const H=RG_CH[r],S=(H&&H.sty)||[];if(!S.length||typeof FSTYLE_BEATS==="undefined")return null;
    const sc=Object.keys(FSTYLE_BEATS).map(x=>[x,S.filter(y=>FSTYLE_BEATS[x].includes(y)).length]).sort((a,b)=>b[1]-a[1]);const top=sc[0][1];return top?{weak:sc.filter(x=>x[1]===top).map(x=>x[0]).slice(0,2)}:null;},
  tipText(G,r){const t=this.tipFor(G,r);if(!t)return "";const D={power:"站定对轰重拳的人",pressure:"不停压上进攻的人",counter:"沉着等反击的人",footwork:"移动快、步法好的人",inside:"贴身打内围的人"};
    return `丹师傅看录影：${RG[r].champ} · 弱点：不喜欢碰上${t.weak.map(x=>D[x]).join("，或是")}`;},
  seriesHTML(r){const C=RG[r],H=RG_CH[r],c=G.region.champ[r],R=roster(G).filter(f=>!f.injury);if(!UI.rgFid||!R.some(f=>f.id===UI.rgFid))UI.rgFid=R[0]?R[0].id:null;
    const pay=this.seriesPurse(G);
    return `<h2>${esc(RG_TITLE[r])}</h2><p class="meta">${esc(C.champ)} · ${esc(C.nick)} · 拳场 ${esc(ROAD_DEST[C.fin].name)}</p>
     <div class="kv-row"><span>赛制</span><b>${(G.region.champ[r].tries||0)?"重赛 · 一场定胜负 · 5 回合":"3 场 2 胜 · 每场 5 回合 · 间隔约 2 周"}</b></div>${(G.region.champ[r].tries||0)?`<div class="kv-row"><span>重赛</span><b class="goldt">已输掉系列赛 ${G.region.champ[r].tries} 次 · 我们更了解这位冠军的路数了</b></div>`:""}
     ${(t=>t?`<p class="goldt rg-tip">${rgPx("tape")}${esc(t)}</p>`:"")(this.tipText(G,r))}
     <div class="kv-row"><span>特长：${esc(C.champ)}</span><b>${esc(H.perk.name)}</b></div><p class="meta">${esc(H.perk.desc)}</p>
     <div class="kv-row"><span>每场出场费</span><b class="num">${fmt(pay.win)} / 输 ${fmt(pay.lose)}</b></div><div class="kv-row"><span>夺得奖杯</span><b class="num">${fmt(RG_CUP_PRIZE)}</b></div>
     <h3>谁来打整个系列赛</h3>${R.length?`<div class="rg-pick">${R.map(f=>`<button class="btn sm" data-act="rgsfid" data-v="${f.id}" aria-pressed="${f.id===UI.rgFid}">${faceImg(f,"sm")}${esc(f.name)} <small>Lv.${f.lvl||1}</small></button>`).join("")}</div>`:`<p class="redt">没有可以出赛的拳手</p>`}
     <p class="meta">选定后系列赛结束前不能换人 · 受伤 = 延期 · 每场旅费由主办方负担${c.tries?` · 第${c.tries+1}次`:""}</p>
     <div class="mfoot"><button class="btn" data-act="closeModal">以后再说</button><button class="btn primary" data-act="rgsgo" data-v="${r}" ${UI.rgFid?"":"disabled"}>接受挑战</button></div>`;},
  finRow(r){const C=RG[r],c=G.region.champ[r]||{},n=this.beltCount(G,r),F=ROAD_DEST[C.fin],me=G.F[c.fid];
    const st=c.state==="won"?`<span class="rg-belt">${rgPx("cup")}已夺得奖杯</span>`:n<4?`<span class="meta">${rgPx("lock")}先集齐 4 条腰带（${n}/4)</span>`
      :c.state==="letter"?`<button class="btn sm gold" data-act="rgser" data-v="${r}">选择出战拳手</button>`
      :c.state==="series"?`<span class="meta">${me?esc(me.name):""} ${c.w}-${c.l}${c.next?` · 场次 ${c.next.n} 第${c.next.wk}周${c.next.season!==(G.season||1)?` （明年）`:""}`:""}</span>${c.visit==="due"?`<button class="btn sm gold" data-act="rgvisit" data-v="${r}">在拳馆接待${esc(C.champ)}</button>`:c.visit==="done"?`<button class="btn sm" data-act="rgduel" data-v="${r}">切磋对决</button>`:""}`
      :c.state==="lost"?`<span class="meta">${esc(C.champ)}成功卫冕 · ${this.overTime(G)?"本届大赛已结束":"等待新的挑战信"}</span>`:`<span class="meta">${rgPx("mail")}等待冠军来信约战</span>`;
    const chat=""; /* v1.91.72 (Man): her chat lives in the Characters tab like everyone else's — no chat button on the region card */
    const R=G.region,cid=RG_CID[r],gap=(R.meet||{})[cid]>0&&(R.meetT||{})[cid]!=null?gameWeek(G)-R.meetT[cid]:0;
    return `<div class="rg-prov rg-fin"><span><b>${esc(F.name)}</b> <small>地区冠军赛拳场</small>${gap>=3?`<small class="rg-miss">${rgPx("think")}${gap} 周没见面了${esc(C.champ)}</small>`:""}</span>${chat}${st}</div>`;},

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
.rg-path{display:grid;gap:.45rem}.rg-path h3{margin:0}.rgp-row{border-left:4px solid var(--rc);background:rgba(0,0,0,.18);padding:.45rem .55rem}.rgp-h{display:flex;align-items:center;gap:.5rem;font-size:.92rem}.rgp-h b{min-width:4.6em}.rgp-h em{display:inline-flex;gap:4px}.rgp-h em i{width:10px;height:10px;border:2px solid var(--rc);box-sizing:border-box}.rgp-h em i.on{background:var(--rc)}.rgp-h span{margin-left:auto;text-align:right;font-size:.85rem}.rgp-row.lock{opacity:.62}.rgp-row .ep-line{margin:.35rem 0 0;font-size:.82rem}.rg-path .mfoot{display:flex;gap:.5rem;margin:0}.rg-path .mfoot .btn{flex:1}.rgt-lock small{opacity:.8}.rgf-list{display:grid;gap:.5rem}.rgf{display:grid;grid-template-columns:64px 1fr;gap:.7rem;align-items:center;text-align:left;width:100%;padding:.5rem .6rem;border:0;border-left:6px solid var(--rc);background:rgba(0,0,0,.24);color:inherit;font:inherit;cursor:pointer;box-shadow:inset 0 0 0 2px rgba(255,255,255,.1)}.rgf:hover,.rgf:focus-visible{box-shadow:inset 0 0 0 2px var(--gold,#ffcf4a);outline:0}.rgf img{width:64px;height:64px;object-fit:cover;box-shadow:0 0 0 2px var(--rc)}.rgf span{display:grid;gap:1px;min-width:0}.rgf b{font-size:1.08rem}.rgf em{font-style:normal;font-size:.9rem}.rgf small{font-size:.82rem;color:var(--muted)}.rgf .rgf-c{color:var(--gold,#ffcf4a)}.rgf u{text-decoration:none;color:#7be0a0;font-weight:700}.rg-more summary{padding:.6rem .3rem;cursor:pointer}@media (prefers-reduced-motion:reduce){.rg-finbtn.hot,.rg-nstrip{animation:none}}.rg-pairtag small{color:#ffd36a}.rgt-dev{margin-top:.6rem;padding:.5rem;border:2px dashed #8fd3ff;display:grid;gap:.4rem}.rgt-dev>div{display:flex;flex-wrap:wrap;gap:5px;align-items:center}.rgt-dev small{opacity:.75;margin-right:4px}.rgt-reg{border-left:6px solid var(--rc);padding:.3rem .5rem;background:rgba(0,0,0,.12)}.rgt-pv{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}.rgt-pv .btn{display:grid;text-align:left}.rgt-pv .btn small{opacity:.75}.rg-load{position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;background:#07040c url(${ASSET}bg_naka_underground.webp) center/cover}.rgl-in{background:rgba(8,4,10,.82);box-shadow:inset 0 0 0 3px #c41d33;padding:1rem 1.2rem;max-width:min(90vw,520px);display:grid;gap:.6rem;color:#f3e9ff}.rgl-in b{color:#ff5a6c;font-size:1.2rem}.rgl-in p{margin:0;line-height:1.5}.rgl-bar{height:10px;background:#2a0d14;box-shadow:inset 0 0 0 2px #5a1520}.rgl-bar i{display:block;height:100%;width:0;background:#e0283c;transition:width .2s}.fprep3{display:grid;gap:6px;margin:.4rem 0}.fprep3 h4{margin:0;color:#ff7a8a}.fprep3 .btn{text-align:left;display:grid;justify-items:start;padding:.5rem .8rem}.fprep3 .btn.gold{box-shadow:inset 0 0 0 3px #ffcf4a}.fprep3 .btn small{opacity:.8}.rg-show{position:fixed;inset:0;z-index:9000;background:#07040c;display:flex;align-items:center;justify-content:center}.rgs-in{position:relative;width:min(100vw,960px)}.rg-show canvas{width:100%;height:auto;display:block;image-rendering:auto}.rgs-cap{min-height:3.2em;padding:.7rem 1rem;color:#f3e9ff;font-size:1.05rem;line-height:1.5;background:linear-gradient(180deg,#1a1028,#0d0815);border-top:3px solid #ff4d6d}.rgs-skip{position:absolute;top:.5rem;right:.5rem}.rg-quick{display:grid;grid-template-columns:auto 1fr;column-gap:.5rem;align-items:center;margin:.6rem 0;cursor:pointer}.rg-quick small{grid-column:2}.rg-pick{display:flex;flex-wrap:wrap;gap:.4rem;margin:.4rem 0}
.rg-pick button{display:flex;align-items:center;gap:.35rem}.rg-pick button[aria-pressed="true"]{outline:3px solid var(--gold,#d9a21b)}
.rg-bill .kv-row{padding:.15rem 0}.rg-fuel.cheap{color:#2f8a50}.rg-fuel.high{color:#c8283c}
#rdcv{width:100%;height:auto;image-rendering:pixelated;background:#1b1530;box-shadow:inset 0 0 0 2px var(--line)}
.rd-play{width:min(560px,100%)}
/* v1.91.534: on a desktop the drive and the region mini-games use the screen instead of a phone-sized box */
@media (min-width:900px) and (min-height:620px){.rd-play{width:min(1120px,94vw,calc((100dvh - 190px)*1.7778))}}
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
    return `<p class="meta">本周油价 <b class="rg-fuel ${b}">฿${p.toFixed(2)}/升 · ${b==="cheap"?"便宜":b==="high"?"贵":"普通"}</b> · ${esc(roadFuelHint(G))}</p>`;},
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
  lbName(G,k){if(k.startsWith("pc:")){const d=k.slice(3);return {n:this.oppName(G,d),c:`府冠军${ROAD_DEST[d]?ROAD_DEST[d].name:""}`,col:RG[ROAD_DEST[d].r].col};}
    if(k.startsWith("rc:")){const r=k.slice(3);return {n:RG[r].champ,c:`冠军：${RG[r].name}`,col:RG[r].col,rc:1};}
    const f=G.F[k];return {n:f?f.name:k,c:"诗里猜拳馆",us:1,f};},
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
    const mv=k=>{const p=L.prev[k],c=S.indexOf(k)+1;return !p?`<i class="lb-mv new">新</i>`:p>c?`<i class="lb-mv up">▲${p-c}</i>`:p<c?`<i class="lb-mv dn">▼${c-p}</i>`:`<i class="lb-mv">–</i>`;};
    const rows=S.map((k,i)=>{const N=this.lbName(G,k),fm=(L.form[k]||[]).map(x=>`<b class="fm ${x}">${x==="W"?"胜":x==="L"?"负":"平"}</b>`).join("");
      return `<div class="lb-row ${N.us?"us":""}" style="--rc:${N.col||"#c8283c"}"><span class="lb-n">${i+1}</span>${mv(k)}<span class="lb-who">${N.f?faceImg(N.f,"sm"):""}<span><b>${esc(N.n)}</b><small>${esc(N.c)}</small></span></span><span class="lb-rec">${L.w[k]||0}-${L.l[k]||0}${L.d[k]?`-${L.d[k]}`:""}<small>${L.ko[k]?`KO ${L.ko[k]}`:""}</small><span class="lb-fm">${fm}</span></span><b class="lb-pts">${L.pts[k]||0}</b></div>`;}),top=rows.filter((x,i)=>i<5||this.lbName(G,S[i]).us).join(""),rest=rows.filter((x,i)=>!(i<5||this.lbName(G,S[i]).us)).join("");
    const nm=k=>esc(this.lbName(G,k).n);
    const log=L.log.length?L.log.slice(0,10).map(x=>`<div class="kv-row"><span><small>第${x.wk}周</small> ${nm(x.a)} <b>${x.r==="W"?"胜":x.r==="L"?"负":"平"}</b> ${nm(x.b)}${x.stop&&x.r!=="D"?" <small>（提前结束）</small>":""}</span><span class="num">+${x.pa} / +${x.pb}</span></div>`).join(""):`<p class="meta">本届还没有比赛</p>`;
    return `<section class="px card rg-head"><div><h3>四地区冠军赛积分榜</h3><span class="meta">第${R.edition||1}届${this.nextEdTxt(G)}</span></div>
      <p class="meta">胜 3 分 · 提前获胜 +1 · 平 1 · 府冠军与地区冠军之间每周打 2 场 · 箭头为与周初相比</p>
      ${this.overTime(G)?`<p class="meta redt">本届大赛已结束</p>`:""}</section>
      <section class="px card"><div class="lb-head"><span>#</span><span></span><span>拳手</span><span>战绩</span><span>积分</span></div>${top}${rest?`<details class="rg-more"><summary>查看完整排名</summary>${rest}</details>`:""}</section>
      <section class="px card"><h4>最近的比赛</h4>${log}</section>`;},
  html(){this.css();
    if(!G.region){
      return `<section class="px card"><h3>四地区冠军赛</h3><p>完成 Arc 3 后，邀请函会寄到拳馆</p>
       ${!REGION_LIVE?`<div class="mfoot"><button class="btn gold" data-act="rgdevstart">立即开启章节（测试模式）</button></div>`:""}</section>`;}
    rgApply(G);const R=G.region,T=R.trip,cups=(R.cups||[]).length,belts=this.beltTotal(G),nx=T?null:this.tripWeek(G);
    const tripCard=T?`<section class="px card rg-trip"><h3>已约好的行程</h3><div class="kv-row"><span>${esc(ROAD_DEST[T.dest].name)} · ${esc(RG[ROAD_DEST[T.dest].r].name)}</span><b>第${T.wk}周</b></div>
       <div class="kv-row"><span>拳手</span><b>${G.F[T.fid]?esc(G.F[T.fid].name):"-"}</b></div><div class="kv-row"><span>对手</span><b>${G.F[T.opp]?esc(G.F[T.opp].name):"-"}</b></div>
       <div class="kv-row"><span>旅费（已付）</span><b class="num">${fmt(T.cost)}</b></div>
       <p class="meta">那一周全馆一起出发，所以不接其他比赛</p><div class="mfoot"><button class="btn" data-act="rgcancel">取消行程（退款）</button></div></section>`:"";
    const regs=RG_ORDER.map(r=>{const C=RG[r],b=R.belts[r]||{},n=this.beltCount(G,r),ch=R.champ[r]||{},F=ROAD_DEST[C.fin];
      const rows=C.prov.map(p=>{const D=ROAD_DEST[p],got=b[p],nights=roadNights(D.km);
        const P=R.pc&&R.pc[p];return `<div class="rg-prov"><span><b>${esc(D.name)}</b> <small>${D.km}公里 · ${nights?`住 ${nights}晚`:"当天来回"}</small>${P?this.histHTML(P,p,`府冠军：${rgNm(P,p)}`):""}</span>${got?`<span class="rg-belt">${rgPx("belt")}已获腰带${R.hardB&&R.hardB[p]?" 👑":""}</span>`:`<button class="btn sm${T||!nx?"":" primary"}" data-act="rgplan" data-v="${p}" ${T||!nx?"disabled":""}>安排行程</button>`}</div>`;}).join("");
      const fin=this.finRow(r);
      return `<section class="px card rg-reg" style="--rc:${C.col}"><h3>${esc(C.name)}</h3><div class="rg-champ">地区冠军：<b>${esc(C.champ)}</b> · ${esc(C.nick)}${R.nc&&R.nc[r]?this.histHTML(R.nc[r],R.nc[r].home,"新任地区冠军的战绩"):""}</div>${rows}${fin}</section>`;}).join("");
    return `${this.pathHTML(G)}${!R.gala?`<p class="meta rg-gala">${rgPx("party")}四地区冠军赛发布会 曼谷 ${R.galaAbs!=null&&gameWeek(G)<R.galaAbs?"下周末举行":"本周末举行"} · 全馆都受邀出席</p>`:""}${this.nagaStrip(G)}${this.boardHTML2(G)}${rgTierHTML(G)}
     ${!REGION_LIVE?`<p class="meta">测试模式：<button class="btn sm" data-act="rggala" data-v="gala">看发布会</button> <button class="btn sm" data-act="rgclosetest">看闭幕式</button> 地下拳赛测试（开放规则）：${NL_ORDER.map(k=>`<button class="btn sm" data-act="nltest" data-v="${k}">${esc(NL[k].name)}</button>`).join(" ")}${(R.cups||[]).length?` <button class="btn sm" data-act="rggala" data-v="c1">看绿色信封的场景</button>`:""}</p>`:""}${!REGION_LIVE?`<details class="rg-dev"><summary>测试模式：原本的卡片</summary>${this.finalCard(G)}${this.legendCard(G)}<div class="rg-grid">${regs}</div></details>`:""}`;},
  /* v1.91.85 (Man): the warehouse 5v5 also sits as a strip on the regional tab (not only in the black letter); after the first win it opens the other levels */
  nagaStrip(G){const R=G.region,F=R&&R.final;if(!F)return "";const now=gameWeek(G);
    if(!F.won){const ready=now>=F.abs;
      return `<div class="px rg-nstrip"><span class="rg-ncard">${rgPx("card")}</span><span><b>地下拳赛 5 对 5 · 那伽联赛</b><small>空堤港旧仓库 · 开放规则 · 5 场 3 胜${F.tries?` · 已挑战 ${F.tries} 次`:""}</small></span>${ready?`<button class="btn red rg-nbtn" data-act="rgfline">前往仓库 ▸</button>`:`<span class="rg-nwait">可前往：第${((F.abs-1)%52)+1}周<small>再 ${F.abs-now} 周</small></span>`}</div>`;}
    return `<div class="px rg-nstrip won"><span class="rg-ncard">${rgPx("card")}</span><span><b>地下拳赛 5 对 5 · 已获胜 ${esc(F.score||"")}</b><small>选择下一个级别</small></span><span class="rg-nlv"><button class="btn gold rg-nbtn" data-act="rglegopen">✦ 传说级 ▸</button></span></div>`;},
  /* quick trips: only once the region's first meeting and this province's own story have been seen */
  /* v1.91.50 (playtest): a champion coming to visit shows on the home screen too — it was easy to miss on the regional tab */
  visitBanner(G){const R=G.region;if(!R||!R.champ)return "";const r=RG_ORDER.find(x=>R.champ[x]&&R.champ[x].visit==="due");if(!r)return "";const cid=this.champId[r];
    return `<button class="px newfighter" data-act="rgvisit" data-v="${r}"><span class="newb">NEW!</span>${G.F[cid]?`<img src="${faceSrc(cid,"happy")}" alt="">`:""}<span><b>${esc(RG[r].champ)}来拳馆拜访</b><small>点击接待 · 只能待到第 2 场之前</small></span><span class="chev">▸</span></button>`;},
  canQuick(G,dest){const R=G.region,D=ROAD_DEST[dest];if(!R||!D)return false;return !!((R.arrived||{})[D.r])&&!(RG_TRIPX[dest]&&!((R.tx||{})[dest]))&&!(RG_PROV[dest]&&!((R.provMet||{})[dest]))&&!(RG_SIDE[D.r]&&!((R.side||{})[D.r]||{}).won&&!(R.joined&&R.joined[RG_SIDE[D.r].cid]));},
  /* v1.91.82 (Man): two popups — first who comes along (seats), then who fights (from those on board) with the bill */
  planHTML(dest){const D=ROAD_DEST[dest],C=RG[D.r],wk=this.tripWeek(G);if(!wk)return `<h2>${esc(D.name)}</h2><p>今年已经没有空档的周可以出发了</p>`;
    const RD=this.riders(G,wk),max=roadSeats(G),cand=roster(G).filter(f=>!f.injury||f.injury<3);
    if(!UI.rgParty){const pr=this.pairDue(G,dest);UI.rgParty=[...cand].sort((a,b)=>(b.id===pr)-(a.id===pr)||(b.bond||0)-(a.bond||0)).map(f=>f.id).slice(0,max);}
    UI.rgParty=UI.rgParty.filter(id=>cand.some(f=>f.id===id)).slice(0,max);
    const head=`<h2>${esc(D.name)} <small class="meta">· ${esc(C.name)}</small></h2>
     <p class="meta">出发 <b>第${wk}周</b> · ${D.km}公里 · ${roadNights(D.km)?`住 ${roadNights(D.km)}晚`:"当天来回"} · ${((G.region.belts||{})[D.r]||{})[dest]?`已获腰带 · 观光 + <b>当地擂台赛</b>（3 场淘汰赛，对手随机，每赢一场都有奖金）`:`对手：<b>${esc(this.oppName(G,dest))}</b> 府冠军`}</p>`;
    if((UI.rgStep||1)===1){const okF=UI.rgParty.some(id=>RD.some(f=>f.id===id));
      return `${head}<p class="rg-step">第 1/2 步 · 谁一起去</p>
       <p class="meta">${roadCarKey(G)==="none"?`拳馆还没有车 · 坐长途巴士，几个人都行，按人头付车票 · 已选 ${UI.rgParty.length} 人`:`${esc(roadCarName(roadCarKey(G)))} · ${(ROAD_CAR[roadCarKey(G)]||{}).seats} 个座位（经理开车${roadCoachIn(G)?" · 丹师傅 1 位":""}） · 可去的拳手 <b>${max}</b> 人 · 已选 ${UI.rgParty.length}/${max}`}</p>
       ${roadCoachAvail(G)?`<div class="rg-pick"><button class="btn sm" data-act="rgcoach" aria-pressed="${roadCoachIn(G)}"><img class="face sm" src="${faceSrc("coach","happy")}" alt="">丹师傅 <small>${roadCoachIn(G)?"同行 · 帮忙看录影、在场边给建议":"留在拳馆 · 这趟没有建议"}</small></button></div>`:`<p class="meta">丹师傅请假中 · 这趟没有建议</p>`}
       <div class="rg-pick">${cand.map(f=>{const on=UI.rgParty.includes(f.id),full=!on&&UI.rgParty.length>=max,pr=this.pairDue(G,dest)===f.id,fit=RD.some(x=>x.id===f.id);
         return `<button class="btn sm${pr?" rg-pairtag":""}" data-act="rgparty" data-v="${f.id}" aria-pressed="${on}" ${full?"disabled":""}>${faceImg(f,"sm")}${esc(f.name)}${fit?"":` <small>${f.injury?`受伤 还要 ${f.injury} 周 · 去加油`:"不能出赛"}</small>`}${pr?` <small>${rgPx("chat")}有渊源：${esc(C.champ)}</small>`:""}</button>`;}).join("")}</div>
       ${okF?"":`<p class="redt">至少要带 1 名可以出赛的拳手</p>`}
       <div class="mfoot"><button class="btn" data-act="${UI.rgNow?"rgtravel":"closeModal"}">${UI.rgNow?"◂ 返回":"下次吧"}</button><button class="btn primary" data-act="rgstep" data-v="2" ${okF?"":"disabled"}>下一步 · 选择出赛拳手 ▸</button></div>`;}
    const R=RD.filter(f=>UI.rgParty.includes(f.id));if(!UI.rgFid||!R.some(f=>f.id===UI.rgFid))UI.rgFid=R[0]?R[0].id:null;
    const abs=this.base(G)+wk,P=roadPlan(G,dest,null,abs),now=!!UI.rgNow;
    /* v1.91.195 (playtest): the bill warns when the trip leaves the camp only a few weeks of running costs */
    const me=UI.rgFid&&G.F[UI.rgFid],poor=G.cash<P.total,line=(k,v)=>v?`<div class="kv-row"><span>${k}</span><b class="num">${fmt(v)}</b></div>`:"";
    return `${head}<p class="rg-step">第 2/2 步 · 谁上场</p>
     ${R.length?`<div class="rg-pick">${R.map(f=>`<button class="btn sm" data-act="rgfid" data-v="${f.id}" aria-pressed="${f.id===UI.rgFid}">${faceImg(f,"sm")}${esc(f.name)} <small>Lv.${f.lvl||1}</small></button>`).join("")}</div>`:`<p class="redt">同行的人里没有可以出赛的拳手</p>`}
     ${this.lvWarn(G,me)}
     <p class="meta">同行：${UI.rgParty.map(id=>esc(G.F[id]?G.F[id].name:"")).join(" · ")}</p>
     <h3>来回旅费</h3><div class="rg-bill"><div class="kv-row"><span>车</span><b>${esc(roadCarName(P.car))}</b></div>
      ${line(`${P.ft==="ev"?"电费":"油费"} ${Math.round(P.litres)} ${P.unit||"升"} × ฿${P.price.toFixed(2)}`,P.fuel)}${line("高速公路",P.toll)}${line(`巴士车票 × ${P.onBus}`,P.bus)}${line(`住宿 ${P.nights}晚`,P.lodge)}${line(`餐费 × ${P.people}`,P.food)}${P.help?`<div class="kv-row"><span>主办方旅费补助</span><b class="num goldt">−${fmt(P.help)}</b></div>`:""}
      <div class="kv-row"><span><b>合计</b></span><b class="num ${poor?"redt":"goldt"}">${fmt(P.total)}</b></div><div class="kv-row"><span>付款后的拳馆资金</span><b class="num ${poor?"redt":""}">${fmt(G.cash-P.total)}</b></div></div>
      ${(()=>{const net=typeof weeklyNet==="function"?weeklyNet(G):0,left=G.cash-P.total;return !poor&&net<0&&left<-net*4?`<p class="redt">旅行后，剩下的钱大约还能撑 ${Math.max(0,Math.floor(left/-net))} 周（净支出 ${fmt(-net)}/周） · 小心赤字</p>`:"";})()}
     <p class="meta">一起去 ${P.people} 人（含经理${roadCoachIn(G)?"和丹师傅":""}） · 留守的人照常训练 · 那一周不接其他比赛 · 路途疲劳约 +${P.fat}/人${P.car==="none"?" · 拳馆还没有车，得坐长途巴士（更贵、更累）":""}</p>
     ${this.canQuick(G,dest)?`<label class="rg-quick"><input type="checkbox" data-act="rgquick" ${G.region.quickPref?"checked":""}> 快速出行 <small class="meta">跳过开车、饭店夜晚和伴手礼店的场景 · 过夜算作休息</small></label>`:""}
     <div class="mfoot"><button class="btn" data-act="rgstep" data-v="1">◂ 谁一起去</button>${now&&wk===G.week?`<button class="btn primary" data-act="rggonow" data-v="${dest}" ${me&&!poor?"":"disabled"}>${poor?"钱不够":"立即出发 ▸"}</button>`:`<button class="btn primary" data-act="rggo" data-v="${dest}" ${me&&!poor?"":"disabled"}>${poor?"钱不够":"确认出发"}</button>`}</div>
     ${now&&wk===G.week?`<p class="meta center">出发后本周会立刻结束（照常训练 → 开车 → 饭店 → 拳场）</p>`:""}`;},
  /* v1.91.76 (Man): the "travel" button at the camp vehicle — pick a province, then go this week */
  travelOk(G){const R=G.region;return !!(R&&R.belts&&regionOn()&&R.gala&&R.galaDone!==0);}, /* v1.91.93 (Man): the van stays on the road after the belts are won — holidays and the local ring */
  /* v1.91.78 (Man): once a region's four belts are in, its title match shows in the travel popup as a big blinking button */
  finBtn(G,r){const c=G.region.champ[r]||{};if(this.beltCount(G,r)<4||c.state==="won"||c.state==="locked")return "";const C=RG[r],hot=c.state==="letter"||(c.state==="series"&&c.visit==="due");
    return `<button class="btn rg-finbtn ${hot?"hot":""}" data-act="rgfinopen" data-v="${r}">${rgPx("vs")}冠军争夺战：${esc(C.name)} · ${esc(C.champ)}<small>${c.state==="letter"?"选择出战拳手":c.state==="series"?`${c.w}-${c.l}${c.next?` · 场次 ${c.next.n} 第${c.next.wk}周`:""}${c.visit==="due"?" · 她要来拳馆拜访":""}`:c.state==="lost"?"等待新的挑战书":"等待约战信"}</small></button>`;},
  finHTML(r){const C=RG[r];return `<h2>${rgPx("vs")}冠军赛${esc(C.name)}</h2><div class="rg-reg" style="--rc:${C.col}">${this.finRow(r)}</div><div class="mfoot"><button class="btn" data-act="rgtravel">◂ 返回</button></div>`;},
  /* v1.91.557 (Man 26 Dec: "I want the order of the regions open-world, not fixed"): the player picks the first region; two belts there open the
     other three at once, in any order (never closes again; later editions are all open). Strength follows belts and cups, never the region. */
  regFirst(G){const R=G.region;if(!R)return null;const been=RG_ORDER.filter(r=>(R.arrived||{})[r]||this.beltCount(G,r)||(R.cups||[]).includes(r));
    if(been.length)return been.includes(R.first)?R.first:been.sort((a,b)=>this.beltCount(G,b)-this.beltCount(G,a))[0];
    if(R.first)return R.first;const D=R.trip&&ROAD_DEST[R.trip.dest];return D?D.r:null;},
  regPick(G){const R=G.region;return !!R&&rgEd(G)===1&&R.close==null&&!this.regFirst(G);},
  regAll(G){const R=G.region;return !!R&&(rgEd(G)>1||R.close!=null||RG_ORDER.some(r=>this.beltCount(G,r)>=2||(R.cups||[]).includes(r)));},
  regOpen(G,r){const R=G.region;if(!R)return false;return this.regAll(G)||!!this.beltCount(G,r)||!!(R.arrived||{})[r]||this.regFirst(G)===r;},
  regNeed(){const f=this.regFirst(G);return f?`先在${RG[f].name}拿下 2 条腰带`:"请先选择第一个地区";},
  /* v1.91.560: what one trip to a region costs with the whole team aboard, nearest to farthest province, rounded to ฿100 */
  regCost(G,r){const keep=UI.rgParty,ids=roster(G).filter(f=>!f.injury||f.injury<3).map(f=>f.id);UI.rgParty=null;UI.rgParty=ids.slice(0,Math.max(1,roadSeats(G)));
    const abs=this.base(G)+(this.tripWeek(G)||G.week),L=RG[r].prov.map(p=>Math.round(roadPlan(G,p,null,abs).total/100)*100),n=UI.rgParty.length;UI.rgParty=keep;return {lo:Math.min(...L),hi:Math.max(...L),n};},
  regPickHTML(G){const near=r=>Math.min(...RG[r].prov.map(p=>(ROAD_DEST[p]||{}).km||9999)),lo=Math.min(...RG_ORDER.map(near)),W={north:"擅长肘击和反击",isan:"擅长远距离踢击",central:"擅长拳法和缠抱",south:"擅长快攻"};
    return `<h2>从哪个地区开始？</h2><p class="meta">在第一个地区赢得2条腰带后，其余3个地区同时开放</p><div class="rgf-list">${RG_ORDER.map(r=>{const C=RG[r],k=near(r),t=this.regCost(G,r);
      return `<button class="rgf" data-act="rgfirst" data-v="${r}" style="--rc:${C.col}"><img src="${ASSET}${RG_CID0[r]}_happy_face.webp" alt=""><span><b>${esc(C.name)}</b><em>${esc(C.champ)} · ${W[r]}</em><small>距拳馆 ${k} 公里${k===lo?` · <u>离拳馆最近</u>`:""}</small><small class="rgf-c">旅费 ${fmt(t.lo)}–${t.hi.toLocaleString("en-US")}／趟</small></span></button>`;}).join("")}</div>
      <p class="meta">旅费按全队出发计算，人少更省 · 每个地区的对手一样强</p><div class="mfoot"><button class="btn" data-act="closeModal">关闭</button></div>`;},
  /* the four regions at a glance on the regional tab: belts, the champion, her story, and the way out of the gate */
  pathHTML(G){const R=G.region;if(!R)return "";const ok=this.travelOk(G);
    const pick=this.regPick(G);
    const rows=RG_ORDER.map(r=>{const C=RG[r],n=this.beltCount(G,r),c=(R.champ||{})[r]||{},open=this.regOpen(G,r);
      if(pick)return `<div class="rgp-row" style="--rc:${C.col}"><div class="rgp-h"><b>${esc(C.name)}</b><span>${esc(C.champ)}</span></div></div>`;
      if(!open)return `<div class="rgp-row lock" style="--rc:${C.col}"><div class="rgp-h"><b>${esc(C.name)}</b><span>${rgPx("lock")}${esc(this.regNeed(r))}</span></div></div>`;
      const st=c.state==="won"?`${typeof rsMini==="function"?rsMini(r):rgPx("cup")}已击败冠军`:c.state==="series"?`${rgPx("vs")}冠军赛 对 ${esc(C.champ)} ${c.w||0}-${c.l||0}`:c.state==="letter"?`${rgPx("mail")}可以挑战${esc(C.champ)}`:c.state==="lost"?"等待新的挑战书":`腰带 ${n}/4`;
      const pips=[0,1,2,3].map(i=>`<i class="${i<n||c.state==="won"?"on":""}"></i>`).join("");
      return `<div class="rgp-row" style="--rc:${C.col}"><div class="rgp-h"><b>${esc(C.name)}</b><em>${pips}</em><span>${st}</span></div>${typeof epLine==="function"?epLine(G,r):""}</div>`;}).join("");
    return `<section class="px card rg-path"><h3>四地区之路</h3>${rows}<div class="mfoot"><button class="btn" data-act="arcmap" data-v="4">剧情地图</button><button class="btn primary" data-act="rgtravel" ${ok?"":"disabled"}>出发 ▸</button></div></section>`;},
  travelHTML(G){const R=G.region,wk=this.tripWeek(G),now=wk===G.week;
    if(R.trip){const T=R.trip,D=ROAD_DEST[T.dest];return `<h2>🚐 出行 · 四地区冠军赛</h2><p>已约好前往<b>${esc(D?D.name:"")}</b> 第${T.wk}周 · 出赛：${esc(G.F[T.fid]?G.F[T.fid].name:"")}</p><p class="meta">到了那一周，结束本周后就会出发</p><div class="mfoot"><button class="btn" data-act="rgcancel">取消行程（退款）</button><button class="btn primary" data-act="closeModal">关闭</button></div>`;}
    if(this.regPick(G))return this.regPickHTML(G);
    const redo=R.first&&rgEd(G)===1&&!this.beltTotal(G)&&!Object.keys(R.arrived||{}).length;
    const rows=RG_ORDER.map(r=>{const C=RG[r],B=(R.belts||{})[r]||{};if(!this.regOpen(G,r))return `<div class="rgt-reg rgt-lock" style="--rc:${C.col}"><b>${esc(C.name)}</b><small>${rgPx("lock")}${esc(this.regNeed(r))}</small></div>`;return `<div class="rgt-reg" style="--rc:${C.col}"><b>${esc(C.name)}</b><div class="rgt-pv">${C.prov.map(p=>{const D=ROAD_DEST[p];if(!D)return "";const got=!!B[p];
      return `<button class="btn sm ${got?"":"gold"}" data-act="rgtravelto" data-v="${p}">${esc(D.name)}<small>${got?`观光 · 当地擂台`:`${D.km} 公里`}</small></button>`;}).join("")}</div>${this.finBtn(G,r)}</div>`;}).join("");
    return `<h2>🚐 出行 · 四地区冠军赛</h2>${roadSignHTML(G)}<p class="meta">${!wk?"今年已经没有空档的周可以出发了":now?"选好府，本周就能出发":`本周还不能出发 · 可以出发的是第${wk}周（可以先预约）`}</p>
      <div class="rgt-list">${rows}</div>${G.devTravel?this.travelDevHTML(G):""}<div class="mfoot">${redo?`<button class="btn" data-act="rgfirst" data-v="">更换第一个地区</button>`:""}<button class="btn" data-act="closeModal">关闭</button></div>`;},
  /* v1.91.77 (Man): the travel test save (#demo=travel_test) gets a small test panel — swap the camp vehicle, send Kru Daeng on leave, reset */
  travelDevHTML(G){const cur=roadCarKey(G),cars=["none","tuktuk","citycar","pickup","songthaew","minibus","vipvan","evsuv","evvan","limo","tourbus"],away=!roadCoachIn(G);
    return `<div class="rgt-dev"><b>🧪 出行测试模式</b>
      <div><small>拳馆的车</small>${cars.map(k=>`<button class="btn sm ${k===cur?"gold":""}" data-act="rgtdev" data-v="car:${k}">${esc(roadCarName(k))} · ${Math.max(1,(k==="none"?4:ROAD_CAR[k].seats)-1-(away?0:1))} 人</button>`).join("")}</div>
      <div><button class="btn sm ${away?"gold":""}" data-act="rgtdev" data-v="coach">${away?"丹师傅请假中（点击让他回来）":"让丹师傅请假"}</button><button class="btn sm" data-act="rgtdev" data-v="reset">重置：取消行程 · 归还腰带 · 资金 ฿200,000</button><button class="btn sm" data-act="rgtdev" data-v="quick">${G.region.quickPref?"关闭":"开启"}快速出行</button></div></div>`;}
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
    const ps=R.closeDare?"\n\n附：那晚您要我派拳手去会会贵馆，我派了五个":R.closeFace?"\n\n附：我女儿从来不问别人的名字，那晚她问了您的":"";
    addMail(G,{kind:"letter",tone:"black",bk:1,from:"格立·那伽",title:"黑色卡片",body:`诗里猜拳馆经理 您好

我主办四地区冠军赛这三年，一直在等那四位冠军，而她们不来的原因，就是您

那么，来验证一下吧，教人敢于拒绝的拳馆，能站多久

五对五 · 旧饮料工厂仓库，空堤港
开始时间：第${wk}周起
开放规则，可摔可锁 · 没有奖金，没有媒体，没有借口

大门每晚都开着，派你的拳手来吧

— 格立·那伽${ps}`});},
  letterAct(m){const R=G.region,F=R&&R.final;if(!F)return "";if(m.lg)return `<button class="btn gold big" data-act="rglegopen">✦ 开启传说级 ▸</button>`;if(F.won)return `<p class="meta center">诗里猜拳馆赢下地下拳赛 ${esc(F.score||"")}</p>`;const now=gameWeek(G);
    return now<F.abs?`<p class="meta center">可前往：第${((F.abs-1)%52)+1}周起 · 还能练习 ${F.abs-now} 周</p>`:`<button class="btn red big" data-act="rgfline">${rgPx("card")}前往空堤港仓库 ▸</button>`;},
  finalWeekly(G){const R=G.region,F=R.final,now=gameWeek(G);if(!F||F.intel||now<F.intelAbs)return;F.intel=1;
    addMail(G,{kind:"letter",tone:"naka",from:"（未署名）",title:"那伽联赛队伍资料",body:"不必问是谁寄来的\n\n"+NL_ORDER.map(k=>`${NL[k].name} · ${NL[k].art}\n${NL[k].tip||""}`).join("\n\n")+"\n\n拉达在找贵馆每个人的旧比赛录影，她没看过的人，她就读不出来\n\n附：平板不用还了"});},
  finalCard(G){const R=G.region,F=R.final;if(!F)return "";const now=gameWeek(G),ready=now>=F.abs,wk=((F.abs-1)%52)+1;
    const team=F.intel?`<div class="rg-nl">${NL_ORDER.map(k=>`<div class="kv-row"><span><b>${esc(NL[k].name)}</b> <small>${esc(NL[k].art)}</small></span><small>${NL[k].nlsk.map(s=>esc(s.name)).join(" · ")}</small></div>`).join("")}</div>`:`<p class="meta">对那伽联赛的队伍还一无所知</p>`;
    if(F.won)return `<section class="px card rg-final won"><h3>地下拳赛 · 那伽联赛</h3><p>诗里猜拳馆获胜 ${F.score||""} · ${F.beatLadda?"连拉达也打倒了":"拉达还没输给任何人"}</p></section>`;
    return `<section class="px card rg-final"><h3>${rgPx("card")}黑色卡片 · 地下拳赛 那伽联赛</h3>
      <p class="meta">五对五 · 先赢三场者胜 · 开放规则，可摔可锁 · 没有奖金${F.tries?` · 已去过 ${F.tries} 次`:""} · 在赛前准备画面逐场选择拳手和对策</p>
      <h4>那伽联赛队伍</h4>${team}
      <div class="mfoot">${ready?`<button class="btn primary" data-act="rgfline">${F.live?"回到仓库，继续打 ▸":"前往地下仓库 ▸"}</button>`:`<span class="meta">可前往：第${wk}周起 · 还能练习 ${F.abs-now} 周</span>`}</div></section>`;},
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
    const el=document.createElement("div");el.className="rg-load";el.innerHTML=`<div class="rgl-in"><b>${rgPx("card")}空堤港</b><p>拳馆的车拐进废弃仓库的巷子，车灯照亮一扇半开着等候的铁门……</p><div class="rgl-bar"><i></i></div></div>`;document.body.appendChild(el);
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
      return `<div class="vsb"><h2>第${NL_ORDER.indexOf(k)+1}场 · 派谁上场？对手是${/^[A-Za-z]/.test(NL[k].name)?" ":""}${esc(NL[k].name)}</h2><p class="meta">${esc(NL[k].art)}</p>
        ${(()=>{const od=pool.map(f=>this.finalOdds(k,f)),best=Math.max(...pool.map((f,i)=>this.finalUses(F,f.id)>=this.finalCap(G)?-1:od[i]));return `<div class="vs-pick">${pool.map((f,i)=>{const u=this.finalUses(F,f.id),cap=this.finalCap(G),done=u>=cap,p=od[i],bd=p>=.45?["up","占优"]:p>=.25?["even","势均力敌"]:["down","吃亏"];return `<button class="vs-pc${!done&&p===best?" best":""}" data-act="rgfset" data-v="${k}|${f.id}" ${done?"disabled":""}>
          <span class="vs-art">${this.vsArt(f,"r")}</span><b>${esc(f.name)}</b><small>Lv.${f.lvl||1}${done?(cap>1?" · 已打满两场":" · 已经打过"):u?" · 今晚第二场":""}</small>${done?"":`<i class="vs-odds ${bd[0]}">${bd[1]}${p===best?" · 最适合":""}</i>`}</button>`;}).join("")}</div>`;})()}
        <p class="meta center">教练团队根据目前状态评估，尚未计入针对对手的训练</p>
        ${this.finalCap(G)>1?`<p class="meta center">拳馆的拳手不足五人 · 今晚有一人可以打两场</p>`:""}
        <div class="mfoot"><button class="btn" data-act="rgfpickx">返回</button></div></div>`;}
    const stamp=(r,sd)=>r?`<i class="vs-st ${sd} ${r==="W"?"w":r==="L"?"l":"d"}">${r==="W"?"WIN":r==="L"?"LOSE":"DRAW"}</i>`:"";
    const rows=NL_ORDER.map((k,i)=>{const o=G.F["nl_"+k],kept=!!(K[k]&&!L[k]),me=kept?G.F[K[k]]:L[k]&&G.F[L[k]],r=C[k],their=r==="W"?"L":r==="L"?"W":r;
      return `<div class="vs-row ${r?"done":""} ${kept?"kept":""} ${k===next?"next":""}">
        <div class="vs-l ${r&&their!=="W"?"lost":""}"><span class="vs-art">${o?this.vsArt(o,"l",their==="W"):""}</span><span class="vs-tx">${(n=>`<b>${esc(n[0])}</b>${n[1]?`<em>${esc(n.slice(1).join(" "))}</em>`:""}`)(NL[k].name.split(/[ ・·]/))}<small>${esc(NL[k].art)}</small></span></div>
        <div class="vs-mid">VS<small>第${i+1}场</small></div>
        <button class="vs-r ${r&&r!=="W"?"lost":""}" data-act="rgfslot" data-v="${k}" ${r||k!==next?"disabled":""}>${me?`<span class="vs-tx"><b>${esc(me.name)}</b><small>${kept?"上次赢过":`Lv.${me.lvl||1}`}</small></span><span class="vs-art">${this.vsArt(me,"r")}</span>`:`<span class="vs-tx vs-empty"><b>${k===next?"+ 选择拳手":"等待"}</b></span>`}</button>${stamp(their,"vsl")}${stamp(r,"vsr")}</div>`;}).join("");
    const nk=next&&NL_ORDER.indexOf(next)+1,cap=this.finalCap(G),left=pool.filter(f=>this.finalUses(F,f.id)<cap).length;
    return `<div class="vsb"><div class="vs-head"><span class="vs-tl">那伽联赛</span><b class="vs-sc">${w>0||l>0?`${l} – ${w}`:"VS"}</b><span class="vs-tr">诗里猜拳馆</span></div>
      <p class="meta vs-sub">五对五 · 先赢三场者胜 · 点下一场的蓝色格子选择拳手，再做赛前准备 · 输了要从第一场重来，下周可以再来 · 赛后不会留下伤${cap>1?" · 拳手不足五人：有一人可以打两场":""}</p>
      <div class="vs-rows">${rows}</div>
      <div class="mfoot">${next?`${F.live?"":`<button class="btn" data-act="closeModal">以后再说</button>`}${left?`<button class="btn primary" data-act="rgfslot" data-v="${next}">选择第${nk}场的拳手 ▸</button>`:`<button class="btn red" data-act="rgfforfeit">没有拳手了 · 放弃第${nk}场</button>`}`:`<button class="btn primary" data-act="rgfend">查看地下拳赛结果 ▸</button>`}</div></div>`;},
  finalNext(){const R=G.region,F=R.final,C=F.cur=F.cur||{},k=NL_ORDER.find(x=>!C[x]);if(!k||!(F.line||{})[k])return;UI.modal=null;UI.rgPick=null;
    F.live=true;this.finalBout(k);},
  finalBout(k){const R=G.region,F=R.final,i=NL_ORDER.indexOf(k),me=G.F[F.line[k]];if(!me)return;
    const keep={injury:me.injury||0,fatigue:me.fatigue||0},o=nlFighter(G,k,me);
    const b={id:`nlf${F.tries||0}_${i}_${gameWeek(G)}`,a:me.id,b:o.id,week:G.week,tier:"exhibition",tierName:"那伽地下拳赛",rounds:5,win:0,lose:0,bg:"bg_naka_underground.webp",gprep:null,region:{nlfinal:k}};
    G.bookings.push(b);save();
    const S=NL_SAY[k],spk=t=>k==="ladda"?{n:"lada",l:"fight",f:"happy",t}:{n:"npc",who:NL[k].name,t},
      after=()=>{const res=F.cur[k],t=S&&(res==="W"?S.lose:res==="L"?S.win:null);const fin=()=>{UI.modal={type:"rgfline"};render();};
        if(t)playScene([spk(t)],fin,{bg:"naka_underground",look:"fight"});else if(k==="ladda"&&res==="L")playScene([{n:"nar",t:"拉达一边走回角落，一边舔掉指节上的血，轻轻哼着歌，然后像刚玩完一局游戏似的，转身朝诗里猜这边挥手"}],fin,{bg:"naka_underground",look:"fight"});else fin();};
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
    return `<section class="px card rg-final rg-leg ${tot>=15?"won":""}"><h3>✦ 传说级 · 那伽联赛 <small class="meta">${tot}/15 星</small></h3>
      <p class="meta">自由参加 · 比地下总决战更强 · 每周 1 场 · 受伤和疲劳照常计算 · ★ 获胜 · ★★ 全程不倒地获胜 · ★★★ 不倒地且提前结束 · 每颗新星可得星屑 ${LEG_DUST}</p>
      <div class="rg-nl">${NL_ORDER.map(k=>`<div class="kv-row"><span><b>${esc(NL[k].name)}</b> <small>${esc(NL[k].art)}</small></span><span>${this.legStars(L[k]||0)} <button class="btn sm" data-act="rglegpick" data-v="${k}" ${used?"disabled":""}>挑战 ▸</button></span></div>`).join("")}</div>
      ${used?`<p class="meta">本周已经打过传说级了</p>`:""}</section>`;},
  /* v1.91.78 (Man): the legend tier opens from a Naka letter (the regional tab is only the ranking board now) */
  legendMail(G){const R=G.region,F=R&&R.final;if(!F||!F.won||R.legMail)return;R.legMail=1;
    addMail(G,{kind:"letter",tone:"naka",lg:1,from:"那伽联赛",title:"传说级 · 那伽联赛",body:"致诗里猜拳馆\n\n那伽联赛的队伍重新开始训练了，而且比那晚更强\n想再会会他们的人，每周可以来打一场，开放规则，五回合\n\n集满十五颗星，我们就承认你们拳馆是真材实料"});},
  legPickHTML(k){const R=G.region,pool=this.finalPool(G),L=R.legend||{};
    return `<h2>传说级 · ${esc(NL[k].name)}</h2><p class="meta">${esc(NL[k].art)} · 现在 ${this.legStars(L[k]||0)} · 5 回合 开放规则</p>
      <div class="vs-pick">${pool.map(f=>`<button class="vs-pc" data-act="rglego" data-v="${k}|${f.id}"><span class="vs-art">${this.vsArt(f,"r")}</span><b>${esc(f.name)}</b><small>Lv.${f.lvl||1}</small></button>`).join("")}</div>
      ${pool.length?"":`<p class="redt">没有可以出赛的拳手</p>`}<div class="mfoot"><button class="btn" data-act="closeModal">以后再说</button></div>`;},
  legGo(k,id){const R=G.region,me=G.F[id];if(!me||R.legWk===gameWeek(G))return;UI.modal=null;R.legWk=gameWeek(G);
    const o=nlFighter(G,k,me,0,0,true),b={id:`nlleg_${k}_${gameWeek(G)}`,a:me.id,b:o.id,week:G.week,tier:"exhibition",tierName:"那伽地下拳赛",rounds:5,win:0,lose:0,bg:"bg_naka_underground.webp",region:{nlleg:k}};
    G.bookings.push(b);save();openFight(b,()=>{G.bookings=G.bookings.filter(x=>x.id!==b.id);this.flush(G);save();render();});},
  legResult(G,k,p){const R=G.region,L=R.legend=R.legend||{},st=p.res==="W"?1+(p.kdA?0:1)+(!p.kdA&&p.stop?1:0):0,was=L[k]||0;
    if(st>was){L[k]=st;G.dust=(G.dust||0)+(st-was)*LEG_DUST;toast&&toast(`传说级 · ${NL[k].name} ${"★".repeat(st)} · 星屑 +${(st-was)*LEG_DUST}`);}
    const tot=NL_ORDER.reduce((a,x)=>a+(L[x]||0),0);if(tot>=15&&!R.legAll){R.legAll=gameWeek(G);G.rep+=2;R.hall=R.hall||[];R.hall.push({k:"legend",season:G.season||1});
      G.log=G.log||[];G.log.push("传说级那伽联赛集满 15 星 · 名望 +2");}},
});
if(typeof ACT!=="undefined")Object.assign(ACT,{
  rgtier:d=>{if(!rgTierOn()||!G.region||!RG_TIER[d.v]||rgTierLock(G))return;G.wdiff=d.v;G.region.tier=d.v;toast(`难度：${RG_TIER[d.v].ic} ${RG_TIER[d.v].n}`);render();},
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
  rgfhome:()=>{const F=G.region.final;F.abs=gameWeek(G)+1;UI.modal=null;addMail(G,{kind:"letter",tone:"black",bk:1,from:"格立·那伽",title:"新的黑色卡片",body:"门还开着，经理\n养好伤，再来吧\n\n— 格立·那伽"});save();render();},
});
if(typeof XMODAL!=="undefined"){XMODAL.rgfline=()=>({body:REGION.boardHTML(),foot:false});XMODAL.rgleg=m=>({body:REGION.legPickHTML(m.k),foot:false});
  XMODAL.rgflost=()=>({body:`<h2>输掉地下拳赛</h2><p>下次五场都要从第一场重新打 · 回去训练，下周起就能重新组队再战，也可以等准备好了再来</p><div class="mfoot"><button class="btn primary" data-act="rgfhome">回去训练</button></div>`,foot:false});}
if(typeof XMODAL!=="undefined"){XMODAL.rgplan=m=>({body:REGION.planHTML(m.dest),foot:false});XMODAL.rgtravel=()=>({body:REGION.travelHTML(G),foot:false});XMODAL.rgfin=m=>({body:REGION.finHTML(m.r),foot:false});XMODAL.rglegend=()=>({body:`${REGION.legendCard(G)}<div class="mfoot"><button class="btn" data-act="closeModal">关闭</button></div>`,foot:false});XMODAL.rgser=m=>({body:REGION.seriesHTML(m.r),foot:false});}
if(typeof ACT!=="undefined")Object.assign(ACT,{
  lbgo:d=>{UI.modal=null;lbStart(G,d.v);},
  nltest:d=>{if(REGION_LIVE)return;nlTest(d.v);},
  rgplan:d=>{UI.rgFid=null;UI.rgParty=null;UI.rgNow=false;UI.rgStep=1;UI.modal={type:"rgplan",dest:d.v};render();},
  rgfinopen:d=>{UI.modal={type:"rgfin",r:d.v};render();},
  rglegopen:()=>{if(!G.region||!G.region.final||!G.region.final.won)return;REGION.css();UI.modal={type:"rglegend"};render();},
  rgtravel:()=>{if(!REGION.travelOk(G)){if(G.region&&(!G.region.gala||G.region.galaDone===0))toast("先去曼谷参加发布会，再出发吧");return;}UI.modal={type:"rgtravel"};render();},
  rgfirst:d=>{const R=G.region;if(!R)return;if(RG_ORDER.includes(d.v)){R.first=d.v;AU.sfx&&AU.sfx("sign");}else R.first=null;save();render();},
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
  rggo:d=>{const r=REGION.book(G,d.v,UI.rgFid);if(!r.ok){toast(r.why);return;}UI.modal=null;UI.rgParty=null;AU.sfx&&AU.sfx("plan");toast(`已约好行程 第${r.wk}周 · 已付旅费 ${fmt(r.cost)}`);save();render();},
  rgvisit:d=>{const r=d.v,c=G.region.champ[r],cid=REGION.champId[r];if(!c||c.visit!=="due")return;
    playScene(RG_VISIT[r](G),()=>DUEL.open(r,false,res=>{if(!res){render();return;}c.visit="done";const T=DUEL_TALK[r];
      playScene([{n:cid,f:res.w>=2?"flustered":"happy",l:"casual",t:res.w>=2?T.win:T.lose},{n:"nar",t:`${RG[r].champ}傍晚回去了 · 第 2 场在地区冠军赛拳场见`}],()=>{const g=typeof cardCheck==="function"?cardCheck(G):[];if(g.length){G.cardPend=(G.cardPend||[]).concat(g);UI.modal={type:"cardnew"};}save();render();},{bg:"camp",look:"casual"});}),{bg:"camp",look:"casual"});},
  rgduel:d=>{DUEL.open(d.v,true,()=>render());},
  rgser:d=>{UI.rgFid=null;UI.modal={type:"rgser",r:d.v};render();},
  rgsfid:d=>{UI.rgFid=d.v;render();},
  rgsgo:d=>{const x=REGION.startSeries(G,d.v,UI.rgFid);if(!x.ok){toast(x.why);return;}UI.modal=null;AU.sfx&&AU.sfx("sign");toast(`已接受挑战 · 第 1 场 第${x.s.wk}周${x.s.season!==(G.season||1)?" 明年":""}`);save();render();},
  rgcancel:()=>{if(REGION.cancel(G)){toast("已取消行程，旅费已退回");save();render();}},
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
const RG_SKN={"baibua":{"ts_fast":["拳带斜踢","先出拳，立刻接斜踢 · 腿命中 +3% 腿得分 +8%"],"ts_low":["扫支撑腿","低头躲过高踢，再扫支撑腿 · 腿威力 +8% 腿命中 +1.5%"],"k_shin":["山里孩子的胫骨","被动 · 走山路长大的胫骨 · 踢击训练的疲劳减少 12%"],"ts_croc":["后旋踢","躲过拳头，转身用脚跟踢 · 腿命中 +3% 腿威力 +10% 腿得分 +8%"],"ts_jab":["道歉拳","像先道歉似的轻轻一拳，但不后退 · 拳命中 +3% 拳得分 +6%"],"ts_elbow":["斜肘反击","侧身躲开，斜肘还击 · 肘威力 +10% 命中 +1%"],"k_blood":["一线一线地织","被动 · 每输一次就多一根线，就像奶奶教的织布 · 输掉的比赛EXP +20%"],"ts_ring":["双拳上勾","蹲身躲开，双拳上击下巴 · 拳命中 +3% 拳威力 +10% 拳得分 +8%"],"ts_step":["后撤半步的架势","只退半步，留下还击的距离 · 闪避 +1.5% 反击 +3%"],"heart":["心不后退","越痛越冷静 · 体力低于45时命中 +4%"],"k_grind":["兰纳草药球","被动 · 家里水疗馆的草药球 · 所有训练疲劳 −7%"],"ts_iron":["挡、拨、还击","先挡住，拨开，再还击 · 闪避 +2% 反击 +3% 内围防守 +0.8"],"ts_thunder":["惊雷踢颈","Lv.14 · 抡圆踢向颈侧，响如惊雷 · 腿命中 +4% 腿威力 +12% 腿得分 +10%"],"ts_wind":["銮山寒风踢","Lv.22 · 宗师级 · 像銮山的寒风，又冷又利的踢击 · 腿威力 +16% 腿命中 +4% 闪避 +1%"],"ts_bolt":["双雷反肘","Lv.14 · 刺拳后，连续两记转身反肘 · 肘威力 +14% 肘命中 +3% 拳威力 +6%"],"ts_trunk":["兰纳象牙肘","Lv.22 · 宗师级 · 接住踢腿，如象牙般的肘砸向大腿根 · 拳威力 +12% 肘威力 +12% 拳命中 +3%"],"ts_heart":["莲花他绍的拳理","Lv.14 · 莲花他绍拳馆的拳理，越痛越准 · 体力低时命中 +5% 闪避 +2% 内围防守 +0.6"],"ts_fort":["塔佩门防守","Lv.22 · 宗师级 · 防守像清迈城门一样严实 · 闪避 +3% 反击 +5% 内围防守 +1 体力恢复 +10%"],"kati_0a1":["全胯中段踢","Lv.26 · 他绍重踢 · 用上整个胯部，踢向躯干正中 · 腿威力 +14% 腿得分 +6%"],"kati_0a2":["柚木胫骨","被动 · Lv.30 · 胫骨硬得像老柚木 · 腿威力 +3% 耗体力 −1%"],"kati_0a3":["同点三连踢","Lv.34 · 他绍重踢 · 同一个地方踢三次 · 腿命中 +4% 腿威力 +12%"],"kati_0a4":["以踢助肘","被动 · 强化拳肘路线 · Lv.38 · 踢击为肘开路 · 肘威力 +3% 拳命中 +1%"],"kati_0b1":["截击踢","Lv.26 · 爸爸手册的踢法 · 在对手出招前先踢断 · 腿命中 +4% 腿得分 +10%"],"kati_0b2":["屏河女儿的眼睛","被动 · Lv.30 · 看得出对手何时要踢的眼睛 · 腿命中 +1.5% 基础命中 +0.4%"],"kati_0b3":["换脚踢","Lv.34 · 爸爸手册的踢法 · 换步后用另一条腿踢 · 腿得分 +12% 闪避 +1.5%"],"kati_0b4":["恰好的踢击距离","被动 · 强化防守与心路线 · Lv.38 · 腿够得着，对手的拳够不着的距离 · 闪避 +1% 内围防守 +0.3"],"kati_1a1":["Sok sap（劈肘）","Lv.26 · 他绍内围肘 · 接住踢腿，转身劈肘 · 肘威力 +14% 肘命中 +2%"],"kati_1a2":["硬肘","被动 · Lv.30 · 每天早上对着沙袋练出来的肘 · 肘威力 +3% 内围防守 +0.2"],"kati_1a3":["斜肘划面","Lv.34 · 他绍内围肘 · 斜肘划过眉上 · 肘威力 +12% 肘得分 +10%"],"kati_1a4":["内围冷静","被动 · 强化防守与心路线 · Lv.38 · 身在内围也不慌不忙 · 内围防守 +0.4 体力低时命中 +1%"],"kati_1b1":["两拍刺拳","Lv.26 · 快速刺拳 · 比眼睛还快的两拍刺拳 · 拳命中 +4% 拳得分 +10%"],"kati_1b2":["按摩的手","被动 · Lv.30 · 从小就会按摩的手，知道哪里有空当 · 拳命中 +1.5% 反击 +1%"],"kati_1b3":["四连组合拳","Lv.34 · 快速刺拳 · 长串组合拳，不让对手站稳 · 拳威力 +10% 拳得分 +10% 耗体力 −2%"],"kati_1b4":["刺拳接踢","被动 · 强化踢击路线 · Lv.38 · 刺拳为踢击开路 · 腿命中 +1.5% 腿得分 +4%"],"kati_2a1":["站定不退","Lv.26 · 莲之根 · 体力所剩无几也不后退 · 体力低时命中 +4% 体力恢复 +10%"],"kati_2a2":["兰纳斗志","被动 · Lv.30 · 在家乡人面前绝不认输的心 · 士气效果 +1% 体力低时命中 +1%"],"kati_2a3":["扎稳接拳","Lv.34 · 莲之根 · 倒下再站起来，比之前更强 · 体力恢复 +15% 体力低时命中 +3% 耗体力 −2%"],"kati_2a4":["静心助踢","被动 · 强化踢击路线 · Lv.38 · 心静了，踢击就重 · 腿威力 +3%"],"kati_2b1":["拨开还击","Lv.26 · 快反防守 · 踏到外侧，还击肋下 · 反击 +4% 闪避 +1.5%"],"kati_2b2":["奶奶的筒裙防守","被动 · Lv.30 · 防守严密得像奶奶织的筒裙花纹 · 闪避 +0.8% 内围防守 +0.2"],"kati_2b3":["拨拳还肘","Lv.34 · 快反防守 · 立肘接踢，再还击 · 反击 +3% 反击拳威力 +12% 内围防守 +0.4"],"kati_2b4":["守转反击拳","被动 · 强化拳肘路线 · Lv.38 · 从防守立刻打出反击拳 · 反击拳威力 +5% 拳命中 +1%"]},"tabtim":{"kr_swing":["短摆拳","短短一记，却有呵叻的重量 · 拳威力 +12% 拳得分 +5%"],"kr_hook":["捣木瓜拳","像捣臼一样，反复砸同一个地方 · 拳威力 +8% 拳命中 +1.5%"],"p_iron":["缠绳的手臂","被动 · 用呵叻缠绳方式练出来的手臂 · 所有训练疲劳 −6%"],"kr_buffalo":["突进双摆拳","冲上去，左右摆拳齐出 · 拳命中 +3% 拳威力 +12% 拳得分 +6%"],"kr_thunder":["夜叉掳娘","Lv.14 · 子招，蹲到拳下，把对手顶起来 · 拳威力 +15% 拳命中 +4%"],"kr_genius":["爸爸没见过的拳","Lv.22 · 宗师级 · 像爸爸一样的重拳，而爸爸从没来看过 · 拳威力 +12% 拳命中 +3% 体力低时命中 +4% 反击 +3%"],"kr_knee":["长腿横扫","用长腿横扫躯干 · 腿命中 +3% 腿得分 +8%"],"kr_sweep":["蹬支撑腿","抬臂挡踢，再蹬对手支撑腿 · 腿命中 +2% 腿威力 +8%"],"p_cold":["一笑抹去败仗","被动 · 输了就笑一笑，明天再练 · 输时士气下降 −20%"],"kr_clinch":["箍颈直膝","箍住脖子，直膝连顶不停 · 膝威力 +10% 命中 +2%"],"kr_neck":["火箭高踢","Lv.14 · 高踢像火箭节的火箭一样冲上去 · 腿威力 +14% 腿命中 +4% 腿得分 +8%"],"kr_tiger":["橘猫甩尾","Lv.22 · 宗师级 · 像猫甩尾一样，踢接膝快速相连 · 腿威力 +16% 膝威力 +10% 腿命中 +3%"],"captain":["抬臂接踢","能挡踢的强壮手臂 · 闪避/防守 +1% 平常心 +1% 内围防守 +0.5"],"p_read":["读对手节奏","台下嘻嘻哈哈，台上每一步都在数 · 反击 +3% 闪避 +1%"],"p_note":["湄公河女儿的眼睛","被动 · 伊善人懂得看人的眼睛 · 每场比赛EXP +6%"],"p_wall":["斜步躲拳","斜步闪开，抬臂接住，再出拳还击 · 闪避 +2% 内围防守 +0.8 反击 +3%"],"p_sister":["碧哥的路","Lv.14 · 从小看着碧哥打出来的招式 · 反击 +5% 回合间指令 +25% 闪避 +1.5%"],"p_crown":["呵叻铁壁","Lv.22 · 宗师级 · 没人打得穿的呵叻式高防守 · 闪避 +3% 内围防守 +1 反击 +5% 体力低时命中 +3%"],"ploy_0a1":["左右轮摆","Lv.26 · 重摆拳 · 左右交替摆三拳 · 拳威力 +14% 拳得分 +6%"],"ploy_0a2":["乡下女孩的肩膀","被动 · Lv.30 · 每天早上扛货去市场的肩膀 · 拳威力 +3%"],"ploy_0a3":["摆拳击颚","Lv.34 · 重摆拳 · 摆拳打向下颚 · 拳威力 +14% 拳命中 +3%"],"ploy_0a4":["以拳开踢","被动 · 强化断颈踢路线 · Lv.38 · 摆拳为踢击开路 · 腿威力 +2.5% 腿命中 +1%"],"ploy_0b1":["测距直拳","Lv.26 · 精算之拳 · 一拳就量出整场的距离 · 拳命中 +4% 拳得分 +10%"],"ploy_0b2":["握紧的拳头","被动 · Lv.30 · 每一拳都握得紧紧的 · 拳命中 +1.2% 基础命中 +0.2%"],"ploy_0b3":["讨价还价式还击","Lv.34 · 精算之拳 · 先让对手开价，再赚回来 · 反击 +3% 反击拳威力 +12%"],"ploy_0b4":["反击回防","被动 · 强化猛虎之墙路线 · Lv.38 · 还击完立刻回到防守 · 反击 +1% 回合间指令 +5%"],"ploy_1a1":["左右踢颈","Lv.26 · 火箭踢 · 左右交替踢颈 · 腿威力 +14% 腿命中 +2%"],"ploy_1a2":["十二岁起的长腿","被动 · Lv.30 · 因为腿长，十二岁时从拳改练踢 · 腿威力 +3%"],"ploy_1a3":["侧蹬转身踢","Lv.34 · 火箭踢 · 侧蹬之后翻身高踢 · 腿威力 +12% 腿得分 +10%"],"ploy_1a4":["以腿围栏","被动 · 强化猛虎之墙路线 · Lv.38 · 用长腿挡住，不让对手进内围 · 内围防守 +0.3 闪避 +0.6%"],"ploy_1b1":["箍颈斜膝","Lv.26 · 伊善箍颈 · 箍颈后斜膝顶肋 · 膝威力 +14% 内围防守 +0.3"],"ploy_1b2":["披迈丝绸手臂","被动 · Lv.30 · 手臂像妈妈织的丝绸一样坚韧 · 内围防守 +0.3 膝命中 +1%"],"ploy_1b3":["弯膝击肋","Lv.34 · 伊善箍颈 · 弯膝撞侧腹 · 膝威力 +14% 膝得分 +8%"],"ploy_1b4":["拉颈接摆拳","被动 · 强化呵叻拳路线 · Lv.38 · 拉下脖子，再放出摆拳 · 拳威力 +3%"],"ploy_2a1":["高防守还击","Lv.26 · 笑着的墙 · 高举防守，再用摆拳还击 · 反击 +4% 反击拳威力 +10%"],"ploy_2a2":["格子布防守","被动 · Lv.30 · 防守像格子布一样缠得紧紧的 · 闪避 +0.8% 内围防守 +0.2"],"ploy_2a3":["抓腿摔","Lv.34 · 笑着的墙 · 抓住踢来的腿，摔倒对手 · 反击拳威力 +18% 反击 +2%"],"ploy_2a4":["爸爸式反击摆拳","被动 · 强化呵叻拳路线 · Lv.38 · 爸爸当年打过的重反击拳 · 拳威力 +2% 反击拳威力 +3%"],"ploy_2b1":["首回合就掌控","Lv.26 · 长姐之心 · 从第一声铃响就压住对手 · 回合间指令 +30% 基础命中 +1%"],"ploy_2b2":["读局之眼","被动 · Lv.30 · 比对手更早看清局势 · 回合间指令 +5% 基础命中 +0.3%"],"ploy_2b3":["为了弟妹的学费","Lv.34 · 长姐之心 · 最后一回合，用尽剩下的力气，为了弟弟妹妹 · 回合间指令 +25% 体力低时命中 +3% 体力恢复 +8%"],"ploy_2b4":["伊善踢法","被动 · 强化断颈踢路线 · Lv.38 · 伊善风格的踢法 · 腿命中 +1.5% 腿得分 +3%"]},"alicia":{"lb_read":["闪身直拳反击","不停移动，躲开后还以直拳 · 反击 +4% 闪避 +1.5%"],"lb_jab":["拨拳上勾","拨开拳头，上勾打下巴 · 反击拳威力 +12% 拳命中 +1%"],"lb_calm":["聚光灯下不动摇","被动 · 灯光再怎么照脸也不动摇 · 每场体力低于45时命中 +2%"],"lb_kris":["反击双直拳","上拨来拳，还以两记直拳 · 反击 +4% 反击拳威力 +15% 拳命中 +2%"],"lb_plan":["偶像微笑引诱","对对手微笑，引她失误 · 回合间指令效果 +25% 基础命中 +1%"],"lb_feint":["压臂还击面部","压下对手手臂，还击脸部 · 闪避 +1.5% 反击 +2%"],"r_note":["一天六小时训练","被动 · 为了证明自己，每天练六小时的偶像 · 每场 基础命中 +0.8%"],"lb_giant":["舞蹈间奏","拨、踢、肘，像舞蹈间奏一样一步到位 · 回合间指令效果 +30% 基础命中 +1.2% 闪避 +1%"],"lb_teep":["蹬胸拦截","抬臂挡拳，再蹬胸口 · 腿命中 +2% 腿得分 +8%"],"lb_range":["外围步法","用蹬腿和步法控制距离 · 腿命中 +2% 腿得分 +8% 闪避 +1%"],"r_pace":["心里数拍子","被动 · 像练舞时一样在心里数节拍 · 每场攻击耗体力 −4%"],"lb_tiger":["后撤引诱再踢","假退真踢 · 腿威力 +10% 腿命中 +3% 反击 +2%"],"lb_shadow":["闪光反击","Lv.14 · 快到闪光灯熄灭前就结束的反击 · 反击 +5% 反击拳威力 +16%"],"lb_proof":["破天直拳","Lv.22 · 宗师级 · 终结比赛的直拳 · 反击 +6% 反击拳威力 +20% 拳命中 +2%"],"lb_three":["读透整盘棋","Lv.14 · 提前读完整场比赛 · 回合间指令 +35% 基础命中 +1.2% 闪避 +1%"],"lb_book":["擂台中央的C位","Lv.22 · 宗师级 · 像团体C位一样站在擂台中央，掌控整场 · 回合间指令 +45% 基础命中 +1.6% 反击 +3%"],"lb_fold":["抢先蹬腿","Lv.14 · 在对手出招前抢先蹬脸 · 腿命中 +3% 腿得分 +10% 闪避 +1.5%"],"lb_circle":["向日葵队形","Lv.22 · 宗师级 · 像向日葵追着太阳，绕着对手转 · 腿命中 +4% 腿威力 +12% 闪避 +2% 反击 +3%"],"rin_0a1":["数到三之前还击","Lv.26 · 融心重拳 · 在对手数完节拍前还击 · 反击 +4% 反击拳威力 +12%"],"rin_0a2":["半拍","被动 · Lv.30 · 比对手快半拍 · 反击 +1.2%"],"rin_0a3":["连环直拳","Lv.34 · 融心重拳 · 连续两记反击直拳 · 反击拳威力 +16% 拳命中 +2%"],"rin_0a4":["记住挨过的每一招","被动 · 强化读局路线 · Lv.38 · 记住挨过的每一招，不再挨第二次 · 回合间指令 +8% 基础命中 +0.3%"],"rin_0b1":["下潜还击","Lv.26 · 闪诱反击 · 踏进内围，下潜躲开再还击 · 闪避 +2% 反击 +3%"],"rin_0b2":["护面防守","被动 · Lv.30 · 把脸护得严严实实 · 闪避 +0.8% 内围防守 +0.2"],"rin_0b3":["引诱反膝","Lv.34 · 闪诱反击 · 引对手进来，用膝还击 · 反击 +3% 膝威力 +10%"],"rin_0b4":["躲蹬还击","被动 · 强化控距路线 · Lv.38 · 躲开蹬腿，立刻还击 · 腿命中 +1.5% 腿得分 +3%"],"rin_1a1":["首回合布局","Lv.26 · 铃响前的布局 · 从第一回合就读对手 · 回合间指令 +30% 基础命中 +1%"],"rin_1a2":["完美镜头角度","被动 · Lv.30 · 永远知道自己站在擂台的哪里 · 基础命中 +0.4% 回合间指令 +5%"],"rin_1a3":["逼到围绳角","Lv.34 · 铃响前的布局 · 把对手逼进角落 · 回合间指令 +25% 闪避 +1.5% 反击 +2%"],"rin_1a4":["每个走位都彩排","被动 · 强化控距路线 · Lv.38 · 每个走位都练到完美 · 腿命中 +1.5% 闪避 +0.6%"],"rin_1b1":["两段假动作","Lv.26 · 虚招引诱 · 假动作里再藏假动作 · 反击 +3% 闪避 +1.5% 回合间指令 +10%"],"rin_1b2":["眼神接触","被动 · Lv.30 · 对上眼神，就知道对手要出什么 · 反击 +0.8% 基础命中 +0.2%"],"rin_1b3":["角落陷阱","Lv.34 · 虚招引诱 · 故意露出空当，再收网 · 反击拳威力 +14% 反击 +3%"],"rin_1b4":["看穿还击","被动 · 强化反击路线 · Lv.38 · 看穿就立刻还击 · 反击 +1.2% 反击拳威力 +3%"],"rin_2a1":["蹬腿封门","Lv.26 · 蹬腿控距 · 用蹬腿切断前进路线 · 腿命中 +4% 腿得分 +10%"],"rin_2a2":["控线之腿","被动 · Lv.30 · 用长腿控制距离线 · 闪避 +0.8% 腿得分 +2%"],"rin_2a3":["飞身蹬腿","Lv.34 · 蹬腿控距 · 全力跃起蹬腿 · 腿威力 +14% 腿命中 +2%"],"rin_2a4":["直拳反击的距离","被动 · 强化反击路线 · Lv.38 · 反击直拳刚好打得到的距离 · 反击 +1% 反击拳威力 +3%"],"rin_2b1":["右绕躲拳","Lv.26 · 外围绕圈 · 绕开重拳 · 闪避 +2.5% 耗体力 −2%"],"rin_2b2":["巡演舞步","被动 · Lv.30 · 跳完整场巡演都不累的轻快步伐 · 耗体力 −1.5%"],"rin_2b3":["转身脚跟踢","Lv.34 · 外围绕圈 · 翻身躲踢，再用脚跟重击 · 腿威力 +10% 闪避 +1.5% 反击 +2%"],"rin_2b4":["不给箍颈的距离","被动 · 强化读局路线 · Lv.38 · 永远待在箍不到颈的距离外 · 回合间指令 +8% 基础命中 +0.2%"]},"chaba":{"cy_kick":["突进肘","以肘领先冲进去 · 肘命中 +2% 肘得分 +10%"],"cy_spin":["上挑肘","拨开拳头，肘上挑下巴 · 肘威力 +10% 肘命中 +1.5%"],"m_heart":["海女儿的心","被动 · 与海一起长大的人的心 · 每场比赛EXP +8%"],"cy_erawan":["拉颈膝肘","抓颈往下拉，由膝转肘 · 肘威力 +12% 肘命中 +3% 内围防守 +0.5"],"cy_tee":["踢开躯干防守","踢躯干撬开防守 · 腿命中 +3% 腿得分 +6%"],"cy_poise":["海民三步法","像站在船上的人那样的三步法 · 回合间恢复 +20% 士气效果 +1%"],"cy_breath":["海女儿的呼吸","被动 · 像玩帆船的人一样悠长的呼吸 · 每场回合间恢复 +8%"],"cy_hanuman":["低潜入内围","低身钻进防守贴入内围 · 闪避 +2.5% 反击 +3% 膝命中 +2%"],"cy_guard":["师傅式拨封","猜也的“挡、拨、封”要诀 · 内围防守 +1 闪避 +1%"],"cy_knee":["中距离飞膝","中距离飞膝 · 膝威力 +10% 命中 +1%"],"m_smile":["家门前的风铃","被动 · 家门前的风铃声，提醒还有人在等 · 输时士气下降 −25%"],"cy_root":["扎稳接招","稳如泰山，几乎不丢分 · 闪避 +2% 内围防守 +1 回合间恢复 +10%"],"cy_flash":["旋风反肘","Lv.14 · 快到看不清的转身反肘 · 肘威力 +14% 肘命中 +3%"],"cy_soar":["台风登陆","Lv.22 · 宗师级 · 肘膝如登陆的风暴般袭来 · 肘威力 +16% 膝威力 +8% 肘命中 +3%"],"cy_bloom":["回风踢","Lv.14 · 像回旋的风一样连绵的踢击 · 腿命中 +4% 腿得分 +10% 体力恢复 +10%"],"cy_gale":["南方烈风","Lv.22 · 宗师级 · 南方风暴的强风 · 闪避 +2.5% 腿命中 +4% 腿威力 +10% 耗体力 −3%"],"cy_gate":["破垒肘","Lv.14 · 拨开拳头，肘撞胸口 · 内围防守 +1 闪避 +2% 反击 +3%"],"cy_meru":["风暴中的孤岛","Lv.22 · 宗师级 · 像风暴中的岛屿一样站定不动 · 内围防守 +1.4 闪避 +3% 体力恢复 +12% 体力低时命中 +3%"],"mali_0a1":["越浪飞肘","Lv.26 · 飞身肘 · 像越过浪头一样，带肘跃入 · 肘威力 +14% 肘命中 +2%"],"mali_0a2":["弹簧腿","被动 · Lv.30 · 随时能弹起的双腿 · 膝威力 +2% 肘威力 +2%"],"mali_0a3":["空中转身肘","Lv.34 · 飞身肘 · 身在半空时转身反肘 · 肘威力 +12% 肘得分 +10%"],"mali_0a4":["弹力送踢","被动 · 强化踢击与速度路线 · Lv.38 · 同样的弹力传到腿上 · 腿命中 +1.5% 腿威力 +2%"],"mali_0b1":["拉网式箍颈","Lv.26 · 猜也内围 · 箍住脖子，像拉渔网一样往下拉，再顶膝 · 膝威力 +14% 内围防守 +0.3"],"mali_0b2":["内围硬颈","被动 · Lv.30 · 脖子够硬，拉不下来 · 内围防守 +0.3 膝命中 +1%"],"mali_0b3":["膝先肘后","Lv.34 · 猜也内围 · 膝开路，肘追击 · 膝威力 +10% 肘威力 +8% 膝得分 +8%"],"mali_0b4":["封锁内围","被动 · 强化防守路线 · Lv.38 · 封住进内围的路 · 内围防守 +0.3 闪避 +0.8%"],"mali_1a1":["连环轻踢","Lv.26 · 连踢不停 · 踢得轻，但不落空 · 腿命中 +4% 腿威力 +10%"],"mali_1a2":["晃船步","被动 · Lv.30 · 船再晃也站得稳 · 闪避 +0.8% 耗体力 −1%"],"mali_1a3":["得分踢","Lv.34 · 连踢不停 · 踢得让裁判看清楚 · 腿得分 +12% 腿命中 +3%"],"mali_1a4":["随节奏闪避","被动 · 强化防守路线 · Lv.38 · 顺着对手的节奏闪避 · 闪避 +1.2%"],"mali_1b1":["双倍速步法","Lv.26 · 师傅步法不泄力 · 三步法快了一倍 · 体力恢复 +15% 闪避 +1.5%"],"mali_1b2":["浪下呼吸","被动 · Lv.30 · 像潜水的人一样悠长的呼吸 · 体力恢复 +5% 耗体力 −1%"],"mali_1b3":["舞诱突进","Lv.34 · 师傅步法不泄力 · 以舞姿迷惑，再攻进去 · 腿得分 +8% 体力恢复 +10% 士气效果 +1%"],"mali_1b4":["松劲送肘","被动 · 强化肘击路线 · Lv.38 · 把省下的力气送进肘里 · 肘威力 +3%"],"mali_2a1":["双层防守","Lv.26 · 海民堡垒 · 把防守叠成两层 · 内围防守 +0.6 闪避 +1.5%"],"mali_2a2":["铁锚","被动 · Lv.30 · 站得像下了锚一样稳 · 内围防守 +0.3 体力恢复 +3%"],"mali_2a3":["拨拳刺肘","Lv.34 · 海民堡垒 · 拨开拳头，肘刺胸口 · 反击 +3% 反击拳威力 +10% 内围防守 +0.4"],"mali_2a4":["守转肘","被动 · 强化肘击路线 · Lv.38 · 从防守送出反击肘 · 肘命中 +1.5% 反击拳威力 +3%"],"mali_2b1":["冷脸还击","Lv.26 · 冷脸心笑 · 冷着脸让对手读不出来，再还击 · 反击 +4% 士气效果 +1%"],"mali_2b2":["哥哥的心","被动 · Lv.30 · 从哥哥那里得来的斗志 · 体力低时命中 +1.5% 士气效果 +0.5%"],"mali_2b3":["末回合反击","Lv.34 · 冷脸心笑 · 到末回合还有力气还击 · 体力低时命中 +4% 体力恢复 +10%"],"mali_2b4":["沙滩轻足","被动 · 强化踢击与速度路线 · Lv.38 · 像在沙滩上跑步的人一样轻的脚步 · 腿命中 +1% 体力恢复 +3%"]}};
const RG_SKR={"baibua":[[{"n":"他绍重踢","m":"沉重的胫骨，速战速决"},{"n":"爸爸手册的踢法","m":"照爸爸的擂台笔记，踢得精准"}],[{"n":"他绍内围肘","m":"近身重肘"},{"n":"快速刺拳","m":"用快拳累积点数"}],[{"n":"莲之根","m":"越痛越不退"},{"n":"快反防守","m":"稳稳挡下，立刻还击"}]],"tabtim":[[{"n":"重摆拳","m":"最重的一记甩拳"},{"n":"精算之拳","m":"想好了才出的精准拳"}],[{"n":"火箭踢","m":"又高又重的踢"},{"n":"伊善箍颈","m":"锁住脖子就不放手"}],[{"n":"笑着的墙","m":"稳稳挡下，重重还击"},{"n":"长姐之心","m":"用心掌控比赛"}]],"alicia":[[{"n":"融心重拳","m":"又快又重的反击"},{"n":"闪诱反击","m":"骗她挥空，趁隙反击"}],[{"n":"铃响前的布局","m":"上台前就布好局"},{"n":"虚招引诱","m":"读懂比赛，马上应对"}],[{"n":"蹬腿控距","m":"用蹬腿守住距离，漂亮拿分"},{"n":"外围绕圈","m":"不停绕圈，不让对手站稳"}]],"chaba":[[{"n":"飞身肘","m":"从远处飞身出肘"},{"n":"猜也内围","m":"锁颈顶膝，以肘收尾"}],[{"n":"连踢不停","m":"踢得快、踢得轻、停不下来"},{"n":"师傅步法不泄力","m":"整场移动也不掉体力"}],[{"n":"海民堡垒","m":"封住所有破绽，绝不丢分"},{"n":"冷脸心笑","m":"板着脸，再还击"}]]};
const RG_CAP={
 baibua:{kati_0a5:["baibua_0a5","擂台中央的莲花","Lv.42 · 传说级 · 像莲花瓣一样绽开的踢击 · 腿威力 +20% 腿命中 +5% 腿得分 +8% · 拜布的个人特色：反击 +1%",r=>({ctr:.01*r})],kati_0b5:["baibua_0b5","莲花他绍踢谱","Lv.42 · 传说级 · 照莲花拳馆世代相传的踢谱踢出 · 腿命中 +5% 腿得分 +12% 反击 +3% · 拜布的个人特色：反击 +1%",r=>({ctr:.01*r})],kati_1a5:["baibua_1a5","翻天莲瓣肘","Lv.42 · 传说级 · 全清迈都认得的反肘 · 肘威力 +20% 拳威力 +8% 肘命中 +4% · 拜布的个人特色：反击 +1%",r=>({ctr:.01*r})],kati_1b5:["baibua_1b5","素贴山雨拳","Lv.42 · 传说级 · 拳头密得像山上的雨 · 拳威力 +18% 拳命中 +4% 拳得分 +8% · 拜布的个人特色：反击 +1%",r=>({ctr:.01*r})],kati_2a5:["baibua_2a5","莲花不沉","Lv.42 · 传说级 · 倒下多少次，都会浮出水面 · 体力低时命中 +6% 体力恢复 +15% 士气效果 +2% · 拜布的个人特色：反击 +1%",r=>({ctr:.01*r})],kati_2b5:["baibua_2b5","兰纳雾幕","Lv.42 · 传说级 · 在雾里接招，再从雾里还击 · 闪避 +3% 反击 +5% 反击拳威力 +15% · 拜布的个人特色：反击 +1%",r=>({ctr:.01*r})]},
 tabtim:{ploy_0a5:["tabtim_0a5","披迈莫兰拳","Lv.42 · 传说级 · 随着品琴节奏打出的重拳 · 拳威力 +22% 拳命中 +3% 拳得分 +6% · 塔婷的个人特色：腿威力 +2%",r=>({dmg:{kick:.02*r}})],ploy_0b5:["tabtim_0b5","先笑先赢","Lv.42 · 传说级 · 先对对手微笑，然后获胜 · 拳命中 +5% 拳威力 +14% 反击 +3% · 塔婷的个人特色：腿威力 +2%",r=>({dmg:{kick:.02*r}})],ploy_1a5:["tabtim_1a5","飞天红宝石","Lv.42 · 传说级 · 从空中跃踢到擂台中央 · 腿威力 +20% 腿命中 +4% 腿得分 +8% · 塔婷的个人特色：腿威力 +2%",r=>({dmg:{kick:.02*r}})],ploy_1b5:["tabtim_1b5","石宫箍颈","Lv.42 · 传说级 · 锁得像披迈的石头一样紧 · 膝威力 +20% 内围防守 +0.6 膝命中 +3% · 塔婷的个人特色：腿威力 +2%",r=>({dmg:{kick:.02*r}})],ploy_2a5:["tabtim_2a5","笑声之墙","Lv.42 · 传说级 · 越挨打越笑，越笑还击越重 · 闪避 +3% 反击 +5% 反击拳威力 +15% · 塔婷的个人特色：腿威力 +2%",r=>({dmg:{kick:.02*r}})],ploy_2b5:["tabtim_2b5","芦笙控场","Lv.42 · 传说级 · 像吹芦笙一样，掌控整场节奏 · 回合间指令 +45% 基础命中 +1.5% 反击 +4% · 塔婷的个人特色：腿威力 +2%",r=>({dmg:{kick:.02*r}})]},
 alicia:{rin_0a5:["alicia_0a5","反击女王","Lv.42 · 传说级 · 在镜头前优雅地还击 · 反击 +6% 反击拳威力 +22% 拳命中 +3% · 艾丽西亚的个人特色：拳命中 +1%",r=>({hit:{punch:.01*r}})],rin_0b5:["alicia_0b5","直播画面里的影子","Lv.42 · 传说级 · 快到镜头只拍得到影子 · 闪避 +3% 反击 +5% 反击拳威力 +12% · 艾丽西亚的个人特色：拳命中 +1%",r=>({hit:{punch:.01*r}})],rin_1a5:["alicia_1a5","赛前宣言","Lv.42 · 传说级 · 上台前的采访就已经赢了 · 回合间指令 +50% 基础命中 +1.8% 反击 +3% · 艾丽西亚的个人特色：拳命中 +1%",r=>({hit:{punch:.01*r}})],rin_1b5:["alicia_1b5","公主的棋盘","Lv.42 · 传说级 · 整座擂台都是她的棋盘 · 回合间指令 +35% 反击 +5% 反击拳威力 +10% · 艾丽西亚的个人特色：拳命中 +1%",r=>({hit:{punch:.01*r}})],rin_2a5:["alicia_2a5","大城宫门","Lv.42 · 传说级 · 没人能闯过这一蹬进宫 · 腿命中 +5% 腿得分 +12% 闪避 +2% · 艾丽西亚的个人特色：拳命中 +1%",r=>({hit:{punch:.01*r}})],rin_2b5:["alicia_2b5","水畔公主之舞","Lv.42 · 传说级 · 步法像跳舞一样绕着对手转 · 闪避 +3.5% 耗体力 −3% 腿命中 +3% · 艾丽西亚的个人特色：拳命中 +1%",r=>({hit:{punch:.01*r}})]},
 chaba:{mali_0a5:["chaba_0a5","安达曼浪肘","Lv.42 · 传说级 · 一波接一波袭来的肘击 · 肘威力 +20% 膝威力 +10% 肘命中 +3% · 查芭的个人特色：闪避 +1%",r=>({evade:.01*r})],mali_0b5:["chaba_0b5","拉颈入海","Lv.42 · 传说级 · 像退潮一样，两拍把脖子拉下来 · 膝威力 +16% 肘威力 +12% 膝命中 +3% · 查芭的个人特色：闪避 +1%",r=>({evade:.01*r})],mali_1a5:["chaba_1a5","红色朱槿风暴","Lv.42 · 传说级 · 连绵攻势，让对手站不稳脚 · 腿威力 +16% 腿命中 +5% 闪避 +2% · 查芭的个人特色：闪避 +1%",r=>({evade:.01*r})],mali_1b5:["chaba_1b5","避浪长尾船","Lv.42 · 传说级 · 顺着浪势流动闪避 · 体力恢复 +20% 闪避 +2.5% 耗体力 −3% · 查芭的个人特色：闪避 +1%",r=>({evade:.01*r})],mali_2a5:["chaba_2a5","攀牙岩壁","Lv.42 · 传说级 · 像海中石山一样站定不动 · 内围防守 +1 闪避 +3% 体力恢复 +10% · 查芭的个人特色：闪避 +1%",r=>({evade:.01*r})],mali_2b5:["chaba_2b5","末回合绽放的朱槿","Lv.42 · 传说级 · 越到比赛后段越盛放 · 体力低时命中 +5% 反击 +4% 士气效果 +2% · 查芭的个人特色：闪避 +1%",r=>({evade:.01*r})]}};
const rgFxAdd=(a,b)=>{const o={...a};for(const k in b){if(b[k]&&typeof b[k]==="object"){o[k]={...(a[k]||{})};for(const w in b[k])o[k][w]=(o[k][w]||0)+b[k][w];}else o[k]=(o[k]||0)+b[k];}return o;};
const RG_TRAIT={
 baibua:{name:"他绍肘法师傅",desc:"他绍式肘击反击为被动（反击 +5% 肘 +12%） · 教全馆肘法：肘/反击未满 17 的拳手每周自动提升"},
 tabtim:{name:"伊善的笑声",desc:"踢得准、躲得快为被动 · 她在哪里哪里就热闹：每周全馆士气 +2"},
 alicia:{name:"直播明星",desc:"重拳和内围防守为被动 · 直播拳馆训练：每周有广告收入（视拳馆名望而定），名望也会慢慢提升"},
 chaba:{name:"安静的修复师",desc:"躲得快、恢复快为被动 · 像照顾哥哥一样照顾伤者：受伤的拳手每周多恢复 1 周"}};
const RG_JOIN={
 baibua:{letter:"经理您好\n\n从拿到奖杯那晚起，我就一直在想，我想在诗里猜拳馆练拳，想在卡蒂身边打，不是跟卡蒂打\n\n爸爸说，他绍的师傅教过，要去找能让自己拳头变好的人，不要一直待在原地\n\n如果拳馆还有空房，请让我加入\n— 拜布",
  leave:[{n:"nar",t:"搬家那天早上，雾还没散，拜布在旧拳馆前的木祠向师傅行礼"},{n:"baibua",f:"sad",l:"casual",t:"师傅，我要去别的拳馆了……我没有丢下他绍，我会带着它一起去"},
   {n:"nar",t:"师傅在她手腕上系了一条白线，轻轻拍了两下她的背"},{n:"baibua",f:"happy",l:"casual",t:"爸爸托我带了北部香肠给全馆，说要是觉得好吃，就好好照顾他女儿"}],
  arrive:[{n:"nar",t:"拜布站在诗里猜拳馆的招牌前，提着两个包，还多抱了一盒香肠"},{n:"baibua",f:"flustered",l:"casual",t:"经理……以后请多关照，我不会让您失望的"}],
  pair:"拜布！你的房间就在我隔壁哦，床我已经帮你铺好了！",pairBack:"……谢谢你，卡蒂，同一间拳馆有两个他绍人，师傅一定在笑",
  hang:[
   [{n:"nar",t:"拜布邀你去早市，她挑菜挑得很认真，像在挑对手一样"},{n:"baibua",f:"happy",l:"casual",t:"北部咖喱猪肉一定要用五花肉……经理能吃辣吗",choice:[
     {t:"“能，多辣都吃”",b:4,then:[{n:"baibua",f:"flustered",l:"casual",t:"那我多放点辣椒哦……不过流眼泪可不能怪我"}]},
     {t:"“就照你家的做法做吧”",b:5,then:[{n:"baibua",f:"happy",l:"casual",t:"……是爸爸喜欢的那种，我好久没做给谁吃了"}]}]}],
   [{n:"nar",t:"晚上，拜布坐在房门口绣提花布，针比想像中还细"},{n:"baibua",f:"flustered",l:"casual",t:"是绣给卡蒂的……不是，是绣给全馆的，这个是经理的，啊，不是，还没绣好",choice:[
     {t:"“我可以等，不急”",b:5,then:[{n:"baibua",f:"happy",l:"casual",t:"……那我就慢慢绣哦"}]},
     {t:"“可以教我绣吗”",b:4,then:[{n:"nar",t:"过了半小时，你的布上多了一朵莲花，长得像颗高丽菜"},{n:"baibua",f:"happy",l:"casual",t:"好看……像高丽菜一样好看"}]}]}],
   [{n:"nar",t:"天还没亮，拜布对着沙袋练反肘，没听见你走过来的声音"},{n:"baibua",f:"surprised",l:"fight",t:"啊！经理……您看很久了吗",choice:[
     {t:"“那是我见过最漂亮的一记肘”",b:5,then:[{n:"baibua",f:"flustered",l:"fight",t:"……我举着肘的时候不可以说这种话，会打歪的"}]},
     {t:"帮她扶着沙袋继续练",b:4,then:[{n:"nar",t:"下一记肘轻了一点点，她说怕您会痛"}]}]}]],
  love:[{n:"nar",t:"这个星期六，拜布带你去步行街，在人群里，她的手自己找到了你的手"},{n:"baibua",f:"flustered",l:"casual",t:"要是走散了……就这样牵着吧"},{n:"baibua",f:"happy",l:"casual",t:"我才不是怕走散呢"}],
  conf:G=>[{n:"nar",t:"夜深了，拜布来敲门，手里拿着素贴山那天的提花披布"},{n:"baibua",f:"flustered",l:"casual",t:"我本来写在合约信里了，可是又擦掉……因为想亲口说"},{n:"baibua",f:"flustered",l:"casual",t:G.player.gender==="f"?"我喜欢您……您什么时候回答都可以":"我喜欢您……您什么时候回答我都可以"}],
  yes:G=>G.player.gender==="f"?"……好，那我以后每天都这样叫，不用再偷偷叫了":"……好，以后我每天都这样叫，不用再偷偷叫了",no:"没关系，我还在这间拳馆，每天都看得到您，这样就够了",bye:"……嗯，我明白，我还是会像以前一样，为这间拳馆全力出赛"},
 tabtim:{letter:"致经理！\n\n我这个伊善冠军可没那么容易输，不过输给诗里猜拳馆，真的太痛快了，好想知道你们拳馆都怎么练\n\n所以，我要搬过去一起练！珀洛伊不用担心哦，我不抢位子，我只抢糯米饭！\n\n有空房就回我一声\n— 塔婷",
  leave:[{n:"nar",t:"在旧拳馆的最后一晚，后辈们围成一圈，吃饭送别塔婷"},{n:"tabtim",f:"happy",l:"casual",t:"大家不要哭啦！我只是去练拳，又不是要去哪里！"},
   {n:"nar",t:"师傅递给她一个大糯米饭篓，塔婷大声笑，眼睛却红了"},{n:"tabtim",f:"sad",l:"casual",t:"……师傅从我连香蕉树都踢不倒的时候就开始教我，经理要好好照顾塔婷哦"}],
  arrive:[{n:"nar",t:"塔婷从厢型车下来，带着三袋烤鸡和一罐发酵鱼酱"},{n:"tabtim",f:"happy",l:"casual",t:"经理！从今天起塔婷就是诗里猜拳馆的人啦……是说拳手，不要想太多！"}],
  pair:"你的房间在我对面，晚上十点后太吵，我会敲墙哦",pairBack:"哈哈，好啊珀洛伊！你什么时候敲，塔婷就用长鼓的节奏敲回去！",
  hang:[
   [{n:"nar",t:"塔婷拉你去凉拌木瓜店，菜单都没翻就点了一整桌"},{n:"tabtim",f:"happy",l:"casual",t:"螃蟹发酵鱼凉拌木瓜，辣椒十根！经理要几根？",choice:[
     {t:"“跟你一样，十根”",b:5,then:[{n:"nar",t:"十分钟后，你已经喝了三杯冰水"},{n:"tabtim",f:"happy",l:"casual",t:"哈哈，有胆量！塔婷喜欢有胆量的人……是说会吃的人啦！"}]},
     {t:"“一根就好”",b:3,then:[{n:"tabtim",f:"pout",l:"casual",t:"一根跟吃白饭一样嘛！来，塔婷的分你一口"}]}]}],
   [{n:"nar",t:"塔婷用手机放莫兰，一个人在拳馆空地中央跳舞"},{n:"tabtim",f:"happy",l:"casual",t:"经理也来一起跳嘛！踢腿用的就是这种脚步",choice:[
     {t:"起来跟她一起跳",b:5,then:[{n:"nar",t:"全馆都跑出来看，塔婷牵着你的手转了三圈，然后笑到坐在地上"}]},
     {t:"坐着拍手打节拍",b:4,then:[{n:"tabtim",f:"flustered",l:"casual",t:"……看好久哦，塔婷也是会害羞的"}]}]}],
   [{n:"nar",t:"练完后，塔婷难得安静，看着手机里弟弟穿大学制服的照片"},{n:"tabtim",f:"sad",l:"casual",t:"这是塔婷的弟弟……考上法律系了，塔婷打拳就是要供他读完",choice:[
     {t:"“他有你这样的姐姐，很幸运”",b:5,then:[{n:"tabtim",f:"flustered",l:"casual",t:"……不要说这种话，塔婷很容易哭的，不是开玩笑"}]},
     {t:"“这间拳馆可以帮你一起供他”",b:4,then:[{n:"tabtim",f:"happy",l:"casual",t:"这间拳馆真的好好……塔婷会打得比以前更重"}]}]}]],
  love:[{n:"nar",t:"黄昏的湄公河畔，塔婷比平常沉默了更久"},{n:"tabtim",f:"flustered",l:"casual",t:"以前塔婷以为幸福就是赢……现在是能跟经理坐在这里"},{n:"tabtim",f:"happy",l:"casual",t:"不可以跟别人说塔婷会讲甜言蜜语哦！"}],
  conf:()=>[{n:"nar",t:"塔婷把你拉到拳馆后面，听不见她房里莫兰声的地方"},{n:"tabtim",f:"flustered",l:"casual",t:"经理！塔婷只说一次，不是平常那种玩笑"},{n:"tabtim",f:"flustered",l:"casual",t:"塔婷很喜欢经理……真的真的好喜欢……回答我吧，塔婷不怕答案"}],
  yes:()=>"……真的！？哈哈，我要去跟全馆讲！……不行不行，好害羞，先不要",no:"没关系啦，我还在这间拳馆，还是跟以前一样每天一起吃糯米饭",bye:"……知道了，我没有生气，我只是要去把沙袋踢得很大声，踢一下下"},
 alicia:{letter:"致经理\n\n哈努曼拳馆跟那伽的赞助合约到期了，我不续约，而且就像我说过的，我不会签任何写着“永远”的东西\n\n琳说诗里猜拳馆的合约只有两页，五分钟就读完，I'm interested. 不代表我是为了你才想去，是因为合约很短，很好\n\n有房间的话，把合约寄来\n— Alicia",
  leave:[{n:"nar",t:"在哈努曼拳馆的最后一天，那伽的赞助团队请艾丽西亚做告别直播"},{n:"alicia",f:"pout",l:"casual",t:"No. 今天不是内容素材"},
   {n:"nar",t:"她把门禁卡放在桌上，拆下赞助商的护腕，只剩下十五岁时自己买的旧手带"},{n:"alicia",f:"happy",l:"casual",t:"好轻松……这种事不准跟别人说哦"}],
  arrive:[{n:"nar",t:"艾丽西亚带着五个行李箱来，四个是衣服，另一个是给全馆的泰式宫廷点心"},{n:"alicia",f:"flustered",l:"casual",t:"不是买来讨好谁的，是手自己拿的"}],
  pair:"洗碗轮值表我已经排好了，艾丽西亚是星期三和星期六",pairBack:"Fine. ……洗碗要用哪一种清洁剂",
  hang:[
   [{n:"nar",t:"艾丽西亚请你帮忙拿镜头，可是镜头一打开，她就把它转向你"},{n:"alicia",f:"happy",l:"casual",t:"今天换拍你，标题叫《不肯笑的经理》",choice:[
     {t:"对镜头笑",b:5,then:[{n:"alicia",f:"flustered",l:"casual",t:"……不用笑成那样也可以，这个档案不会发，留着自己看，我是说，留着检查用"}]},
     {t:"“拍你自己比较好，你比较漂亮”",b:4,then:[{n:"alicia",f:"pout",l:"casual",t:"我早就知道，不用说……不过再说一次也可以"}]}]}],
   [{n:"nar",t:"艾丽西亚坐着看手机留言，手指在某一则上停得特别久"},{n:"alicia",f:"sad",l:"casual",t:"“靠脸红的”……明明都拿到奖杯了，还是有人这样写",choice:[
     {t:"“奖杯不是靠脸拿的”",b:5,then:[{n:"alicia",f:"flustered",l:"casual",t:"……I know. 可是你说出来，听起来比我自己说更真"}]},
     {t:"帮她关掉屏幕",b:4,then:[{n:"alicia",f:"happy",l:"casual",t:"Rude. ……谢谢"}]}]}],
   [{n:"nar",t:"琳和艾丽西亚一起审拳馆的比赛合约，两支红笔"},{n:"alicia",f:"happy",l:"casual",t:"第 6 条，出场费太低了，经理，你会谈价吗",choice:[
     {t:"“教我嘛”",b:5,then:[{n:"alicia",f:"happy",l:"casual",t:"第一课，对方说出数字前不要笑……你现在就在笑，fail"}]},
     {t:"“反正有你和琳在了”",b:4,then:[{n:"alicia",f:"flustered",l:"casual",t:"根本就是占我便宜……好吧，我帮你谈"}]}]}]],
  love:[{n:"nar",t:"艾丽西亚又带你去大城坐船，手机关了机放在包里"},{n:"alicia",f:"flustered",l:"casual",t:"上次我说今晚不是内容素材……这次也一样，下次也是"},{n:"alicia",f:"happy",l:"casual",t:"Don't get used to it. ……开玩笑的，get used to it"}],
  conf:()=>[{n:"nar",t:"艾丽西亚关上训练室的门，熄掉聚光灯，只留下沙袋上方的一盏小灯"},{n:"alicia",f:"flustered",l:"casual",t:"Listen. 我只说一次，不会重拍"},{n:"alicia",f:"flustered",l:"casual",t:"我喜欢你，不是把你当经理那种，老实回答我，我不喜欢看不懂的合约"}],
  yes:()=>"……Deal. 这份合约没有到期日，不过也没有“永远”两个字，要每天续约哦",no:"OK. 我尊重你的回答……没有哭，只是眼睛干",bye:"……明白了，对方不想签的东西，我本来就不会签"},
 chaba:{letter:"经理\n\n哥哥叫我来的\n他说一个人在普吉没问题，会照顾自己\n\n茉莉说她隔壁房还空着\n\n没空也没关系\n— 查芭",
  leave:[{n:"nar",t:"早上的普吉码头，查芭的哥哥推着轮椅，送她到猜也安达曼拳馆门口"},{n:"nar",t:"他递出一枚贝壳：“拿去给茉莉，就说是哥哥送的”"},
   {n:"chaba",f:"sad",l:"casual",t:"……每年拉佛船节都会回来，一次不缺"},{n:"nar",t:"查芭没有回头就上了车，过了第一个弯，才肯看后视镜"}],
  arrive:[{n:"nar",t:"查芭到了，只背一个背包，提一袋丝网煎饼"},{n:"chaba",f:"happy",l:"casual",t:"经理，麻烦了"}],
  pair:"查芭姐！房间在茉莉隔壁哦～茉莉还帮你铺了朱槿花图案的床单！",pairBack:"……不用也行（那天晚上，全馆都看到她抱着同款枕头睡）",
  hang:[
   [{n:"nar",t:"查芭又在修拳馆后面的围栏，明明围栏没有坏"},{n:"chaba",f:"happy",l:"casual",t:"锤子拿来",choice:[
     {t:"递锤子，再帮她扶木头",b:5,then:[{n:"nar",t:"两个小时几乎没人说话，围栏比以前牢固多了"},{n:"chaba",f:"happy",l:"casual",t:"……不错，今天"}]},
     {t:"“围栏没有坏哦”",b:3,then:[{n:"chaba",f:"pout",l:"casual",t:"知道，想敲"}]}]}],
   [{n:"nar",t:"一只流浪猫睡在查芭腿上，她已经四十分钟坐着一动也不动了"},{n:"chaba",f:"flustered",l:"casual",t:"……没有喜欢，它自己来的",choice:[
     {t:"在旁边坐下，什么都不说",b:5,then:[{n:"nar",t:"猫搬到你腿上睡，查芭用被背叛的眼神看着猫，然后轻轻笑了出来"}]},
     {t:"“要帮它取名字吗”",b:4,then:[{n:"chaba",f:"happy",l:"casual",t:"……咸蛋（茉莉听到后高兴了一整天）"}]}]}],
   [{n:"nar",t:"星期天傍晚，查芭跟哥哥视讯，讲到一半把手机递过来"},{n:"chaba",f:"flustered",l:"casual",t:"哥哥想跟经理说话",choice:[
     {t:"“您妹妹就交给我们拳馆吧”",b:5,then:[{n:"nar",t:"哥哥笑了，查芭抢回手机立刻挂断，从耳朵红到脖子"}]},
     {t:"告诉他查芭练得有多认真",b:4,then:[{n:"chaba",f:"happy",l:"casual",t:"……不用什么都讲"}]}]}]],
  love:[{n:"nar",t:"查芭晚上约你去海边，明明你有车，她还是自己骑边车来"},{n:"chaba",f:"flustered",l:"casual",t:"一样让你第一个坐"},{n:"chaba",f:"happy",l:"casual",t:"……可以再待一天吗……怎样，跟上次问的一样"}],
  conf:()=>[{n:"nar",t:"查芭敲了三下门，然后站着不动好久，只好你自己开"},{n:"chaba",f:"flustered",l:"casual",t:"经理"},{n:"nar",t:"一阵风吹过"},{n:"chaba",f:"flustered",l:"casual",t:"……喜欢你，就这样，不会讲长的"}],
  yes:()=>"……嗯（她紧紧握了一下你的手，然后若无其事地走回房间）",no:"……没关系，还是可以一起修围栏",bye:"……知道了，不用再说"}};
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
 MB=(t,img)=>({n:"npc",who:"梅贝尔",img:img||"mabelle",t}),MN=(t,img)=>({n:"npc",who:"米妮",img:img||"minnie",t}),
 MT=(t,img)=>({n:"npc",who:"敏",img:img||"mint",t}),EX=t=>({n:"npc",who:"唱片公司高层",t}),bo=n=>G2=>add(G2,"alicia","bond",n);
RG_ARC.alicia=[
 {gap:0,need:(G,f)=>rgHSeen(G,"alicia",40)&&(f.bond||0)>=45,steps:G=>[
  NR("夜深了，艾丽西亚一个人坐在拳馆前的长椅上，手机盖在腿上",{bg:"night"}),
  AL("sad","唱片公司寄来的邮件，个人专辑，封面上写着大大的 ALICIA"),
  AL("sad","Sportygal 只出现在两首歌的名单里，featuring 的字比制作人的名字还小",{choice:[
   {t:"“那你想要什么”",fx:bo(5),then:[AL("flustered","像小孩一样，什么都想要，想打拳，想唱歌，还想让大家记得梅贝尔和米妮的名字……Too much?")]},
   {t:"“跟她们两个说了吗”",fx:bo(4),then:[AL("sad","还没，要是说了，梅贝尔会笑着说“去吧”……那我就永远不会知道她真正怎么想")]},
   {t:"安静地坐在她旁边",fx:bo(4),then:[NR("过了十分钟，艾丽西亚把头靠在你肩上，手机还是盖着"),AL("happy","谢谢你没有问，今晚我还没有答案")]}]})]},
 {gap:2,need:()=>true,steps:G=>[
  NR("素攀武里的迷你演唱会，经理去帮敏搬东西，台前有三百多个灯牌",{bg:"backstage"}),
  NR("每一个都写着 ALICIA，有的画爱心，有的画拳套，没有任何别的名字"),
  NR("后台，梅贝尔一个人坐在逃生梯吃便当，米妮拿着水瓶经过"),
  MN("我们是长得漂亮的舞者啊，梅贝尔，舞者不需要灯牌，哈","minnie_smirk"),
  MB("哈……对啊"),
  NR("化妆室的门虚掩着，艾丽西亚每个字都听到了",{choice:[
   {t:"去跟梅贝尔一起吃便当",fx:bo(4),then:[MB("拳馆经理怎么来坐逃生梯……我没有难过哦，以前当国家队骑车的时候，也没有人举我的名牌，习惯了"),NR("她笑着说，可是便当几乎没动")]},
   {t:"去找米妮",fx:bo(4),then:[MN("开玩笑的啦……不过要是哪天有一块写着我名字的牌子，我要带回家，挂在国家队球衣旁边")]}]}),
  AL("sad","……三百个灯牌，我数过，只有一个名字")]},
 {gap:2,need:()=>true,steps:G=>[
  NR("经理邀梅贝尔和米妮来拳馆住两天，没有唱片公司，没有赞助商，只有艾丽西亚的手机镜头",{bg:"camp_day"}),
  NR("第一天早上，梅贝尔骑脚踏车带拳手绕着田野跑，第一个坡就没人跟得上"),
  NR("下午，米妮教卡蒂班上的孩子投篮，用钉在拳馆柱子上的篮框，最小的孩子投进第一球，绕着擂台跑"),
  {n:"kati",f:"happy",l:"casual",t:"孩子们说希望米妮姐姐每个星期六都来！"},
  AL("happy","我两天都在镜头后面，一秒都没出现……先发哪一支影片好呢",{choice:[
   {t:"“梅贝尔领跑那支”",fx:bo(4),then:[NR("那天晚上影片上了动态，第一则留言写着：“梅贝尔姐这样骑上坡，国家队亏大了”"),MB("有人记得我进过国家队……明明影片里完全没有艾丽西亚","mabelle_excited")]},
   {t:"“米妮教小孩那支”",fx:bo(4),then:[NR("那天晚上影片上了动态，大家转发时都写着“米妮老师”"),MN("米妮老师！谁取的啦……可以拿来当我的帐号名称吗","minnie_smirk")]}]}),
  AL("flustered","点阅只有我影片的一半，可是留言里完全没有我的名字……Best numbers ever.")]},
 {gap:2,need:()=>true,steps:G=>[
  NR("凌晨两点，拳馆擂台的灯还亮着，三个人在帆布上练新歌的舞",{bg:"gym_night"}),
  MN("这段转身后往左滑，跟艾丽西亚闪拳时一模一样"),
  AL("happy","是拳击步法，步伐小，重心在脚尖，绝对不会跌倒"),
  NR("敏端着一锅粥和四个碗走上来，大家坐在擂台边吃"),
  AL("sad","那年，我们三个同一年离开国家队，梅贝尔膝盖受伤，米妮被除名，是我打电话约她们组团的"),
  AL("sad","我说“大家会像我们穿国家队球衣时那样记得我们”……三年了，大家只记得一个人"),
  MB("真是的，要不是你约我，我现在大概在老家卖二手脚踏车，一次舞台都没上过"),
  MN("我也不是因为想红才来的，是因为你像这样凌晨两点打电话来"),
  NR("艾丽西亚低下头，对着粥碗",{choice:[
   {t:"“可以回复唱片公司了吧”",fx:bo(5),then:[AL("happy","……可以了，明天我跟敏一起去")]},
   {t:"举起粥碗碰一下",fx:bo(4),then:[NR("四个碗在擂台中央碰在一起，敏把粥洒在腿上"),AL("happy","Cheers. ……明天去回复唱片公司吧")]}]})]},
 {gap:1,need:()=>true,steps:G=>[
  NR("唱片公司会议室，艾丽西亚坐在高层对面，敏坐在旁边，紧紧抱着文件夹",{bg:"hall"}),
  EX("个人专辑一定卖得好，三人团体能卖是因为有你在，我只是照数字说话"),
  AL("sad","我不单飞，还有，下一份工作开始，海报上要有三个人的名字，字一样大"),
  EX("那如果没人买票呢"),
  MT("我、我已经订好舞台了，在华富里向日葵田中央的演唱会，花开的时候，三个人的名字一样大，试一场就好","mint_flustered"),
  EX("一场，数字没到，我们就回来谈个人专辑"),
  NR("走出会议室，敏蹲在电梯前，手还在抖"),
  MT("我昨天就把舞台订了，还没问过任何人……","mint_flustered"),
  AL("happy","Mint, you're the best manager. ……经理，演唱会那天要坐第一排哦")]},
 {gap:2,need:()=>true,steps:G=>[
  NR("华富里向日葵田中央的 Sportygal 演唱会，门口海报上三个人的名字一样大",{bg:"sunflower_stage"}),
  NR("座位坐了大约四分之三，后面还空着好几排，唱片公司高层站在台侧看着，没有笑"),
  AL("happy","第一首让我来开场！"),
  NR("最后一首歌，舞台灯光暗下来，艾丽西亚的牌子还是最多，可是整片田里到处都有 MABELLE 和 MINNIE 的牌子，有些是手写的"),
  MN("谁把我名字写错了，MINIE 少一个 N！……先不要放下，我要留着","minnie_smirk"),
  NR("整片田的人跟着唱副歌，唱到艾丽西亚把麦克风放下"),
  MB("艾丽西亚又哭了，今年第二次","mabelle_excited"),
  AL("flustered","不是哭，我在数名字……齐了"),
  NR("后台，高层递来票房表，还没达标"),
  EX("数字没到哦"),
  AL("happy","是，那明年我们自己卖，三个人一起"),
  NR("高层把纸收进包里走了出去，却停下来，看了掉在地上的 MINIE 牌子很久",{choice:[
   {t:"“明年我还要坐第一排”",fx:bo(5),then:[AL("happy","说好了哦，第一排正中间，举着写三个名字的牌子")]},
   {t:"“你最喜欢哪一块牌子”",fx:bo(4),then:[AL("flustered","少一个 N 的 MINIE，写的人很用心……拼错了，但很用心，就像我们一样")]}]})]}];}
/* ---- ใบบัว ---- */
RG_HANG2.baibua=[
 [{n:"nar",t:"星期天下午，拜布跟隔壁大叔借了竹筏，停在屏河码头等着，手里拿着竹篙"},
  {n:"baibua",f:"happy",l:"casual",t:"我家有莲花池，可是没有河……想撑一次竹筏看看，经理坐着就好"},
  {n:"nar",t:"竹筏转了半圈，拜布笑到差点把竹篙掉了",choice:[
   {t:"帮她撑另一边",b:5,then:[{n:"baibua",f:"flustered",l:"casual",t:"节奏对上了……竹筏直直往前走，好像我们一起打靶的时候"}]},
   {t:"坐着看她撑到河湾",b:4,then:[{n:"baibua",f:"happy",l:"casual",t:"到河湾了！我做到了……经理也要帮我拍拍手哦"}]}]}],
 [{n:"nar",t:"凌晨五点，拳馆厨房就飘出香味，拜布和卡蒂用一大堆蕉叶包着椰丝粿"},
  {n:"kati",f:"happy",l:"casual",t:"拜布包的每一个都比我漂亮！经理也来帮忙包嘛！"},
  {n:"baibua",f:"happy",l:"casual",t:"蕉叶这样折，然后在尖端轻轻按一下……破了也不用怕",choice:[
   {t:"故意包得最歪，逗她们俩笑",b:4,then:[{n:"kati",f:"happy",l:"casual",t:"哈哈，这个是经理包的，我要自己留着吃！"},{n:"baibua",f:"flustered",l:"casual",t:"……那个可以给我吗"}]},
   {t:"照她教的，一步一步认真包",b:5,then:[{n:"baibua",f:"happy",l:"casual",t:"这个比卡蒂的还漂亮……不要告诉卡蒂哦"}]}]}]];
RG_AGAIN.baibua=[
 [{n:"nar",t:"傍晚，拜布泡了两杯热茶，坐着看清迈市区的灯一盏一盏亮起"},{n:"baibua",f:"happy",l:"casual",t:"这里好安静……就这样一起坐着就够了"}],
 [{n:"nar",t:"练完后，拜布照妈妈教的，帮你一个穴位一个穴位按肩膀"},{n:"baibua",f:"flustered",l:"casual",t:"经理的肩膀硬得像柚木……又工作过头了吧"}],
 [{n:"nar",t:"拜布给从家里带来的陶缸莲花浇水，今天长出了第一个花苞"},{n:"baibua",f:"happy",l:"casual",t:"它喜欢这里……跟我一样"}]];
RG_HEART.baibua={
 40:G=>[{n:"nar",t:"放假日，拜布的妈妈从水疗馆打视讯来，背后是人造瀑布的水声"},
  {n:"npc",who:"拜布的妈妈",t:((G.region.side||{}).north||{}).won?"水疗馆的客人一天比一天多了，自从金龙那件事上了新闻，大家都想来看看拳馆一起守住的水疗馆":"这边都好，你爸也能走更远了，家里不用担心"},
  {n:"nar",t:"挂断后，拜布安静了很久"},
  {n:"baibua",f:"sad",l:"casual",t:"搬来这里以后……有时候晚上我会怕，怕自己是不是丢下了家，丢下爸爸，丢下妈妈，丢下莲花池",choice:[
   {t:"“你没有丢下，每一场你都带着家的名字上台”",fx:G2=>add(G2,"baibua","bond",4),then:[{n:"baibua",f:"happy",l:"casual",t:"……带着家的名字，嗯，以后每次上台我都这样想"}]},
   {t:"“下次放假，一起回你家看看吧”",fx:G2=>add(G2,"baibua","bond",5),then:[{n:"baibua",f:"flustered",l:"casual",t:"一起去……妈妈一定会煮一大锅北部咖喱猪肉"}]}]}],
 55:G=>[{n:"nar",t:"星期六早上，一位中年男子慢慢走进拳馆大门，没有拿拐杖，拜布手还缠着手带就跑过去"},
  {n:"npc",who:"拜布的爸爸",t:"膝盖好多了，所以想来亲眼看看女儿练拳"},
  {n:"nar",t:"拜布整个上午都跟卡蒂对靶，她爸爸坐在擂台边看，一句话都没说"},
  {n:"npc",who:"拜布的爸爸",t:"这本子从她第一场比赛记到现在，最后一页还空着……我觉得下一页应该由您来写"},
  {n:"baibua",f:"flustered",l:"casual",t:"爸！……经理不收也没关系的",choice:[
   {t:"双手接过本子",fx:G2=>add(G2,"baibua","bond",5),then:[{n:"npc",who:"拜布的爸爸",t:"好，女儿就拜托您了"},{n:"baibua",f:"sad",l:"casual",t:"……爸爸从来没有把我托付给谁过"}]},
   {t:"“我跟拜布两个人一起写”",fx:G2=>add(G2,"baibua","bond",4),then:[{n:"npc",who:"拜布的爸爸",img:"baibua_dad_smile",t:"哈哈，好，那样更好"},{n:"baibua",f:"happy",l:"casual",t:"一起写……下一页，我想把“诗里猜拳馆”写得大大的"}]}]}],
 70:G=>[{n:"nar",t:"夜深了，拜布房里传来小小的织布机声，那是她上个月跟奶奶借来的"},
  {n:"baibua",f:"flustered",l:"casual",t:"奶奶是傣泐人，她说为谁织的布……那个人就一定找得到回家的路"},
  {n:"nar",t:"一小块布，不到一个手肘长，中间是粉红色的莲花，有一条红线从头穿到尾"},
  {n:"baibua",f:"flustered",l:"casual",t:"这条红线就是回拳馆的路……这块是给经理的，我织错了三个地方，可是没有重织，想留下我的痕迹",choice:[
   {t:"立刻把布系在手腕上",fx:G2=>add(G2,"baibua","bond",5),then:[{n:"baibua",f:"happy",l:"casual",t:"……还系得这么紧，我以为您会收进抽屉里"}]},
   {t:"“织错的地方，我最喜欢”",fx:G2=>add(G2,"baibua","bond",5),then:[{n:"baibua",f:"flustered",l:"casual",t:"您这样说……我以后每块都要织错了"}]}]}]};
RG_LOVE2.baibua={
 2:G=>{const A=G.player.gender==="f"?"姐姐":"哥哥";return [{n:"nar",t:"拳馆长桌上的晚餐，拜布第一次在大家面前坐到经理旁边"},
  {n:"baibua",f:"flustered",l:"casual",t:`${A}……帮我盛点汤好吗`},{n:"nar",t:"整桌鸦雀无声，然后卡蒂第一个大笑出来"},
  {n:"kati",f:"happy",l:"casual",t:"拜布叫了！在大家面前叫了！"},
  {n:"baibua",f:"flustered",l:"casual",t:"……我们已经在一起了嘛，要我偷偷叫到什么时候",choice:[
   {t:"把汤盛得满满的",fx:G2=>add(G2,"baibua","bond",4),then:[{n:"baibua",f:"happy",l:"casual",t:"太满了……不过我会喝完的"}]},
   {t:`在大家面前叫她“小莲”`,fx:G2=>add(G2,"baibua","bond",5),then:[{n:"baibua",f:"flustered",l:"casual",t:"……小莲，嗯，以后也要这样叫我哦"}]}]}];},
 8:G=>[{n:"nar",t:"天灯节的夜晚，拳馆后面的屏河边，拜布用微微发抖的手点亮天灯的灯芯"},
  {n:"baibua",f:"happy",l:"casual",t:"每年我都许愿要赢，今年我完全没许跟泰拳有关的愿"},
  {n:"nar",t:"两盏天灯一起升空，风把它们吹往同一个方向，直到看不见"},
  {n:"baibua",f:"flustered",l:"casual",t:"……我许愿每年都能这样一起放天灯，经理许了什么愿",choice:[
   {t:"“一模一样”",fx:G2=>add(G2,"baibua","bond",5),then:[{n:"baibua",f:"happy",l:"casual",t:"那两盏天灯许的是同一个愿……一定会成真的"}]},
   {t:"“秘密，不能说”",fx:G2=>add(G2,"baibua","bond",3),then:[{n:"baibua",f:"pout",l:"casual",t:"耍赖……我都说了耶"}]}]}],
 16:G=>[{n:"nar",bg:"home_baibua",t:"拜布的妈妈请你去家里吃晚饭，莲花池边的长木桌上，摆满了想得到的所有北部菜"},
  {n:"npc",who:"拜布的爸爸",t:"拳的事我不问了，女儿已经比我年轻时还能打……我只问一件事，您会照顾她吗"},
  {n:"baibua",f:"flustered",l:"casual",t:"爸！怎么可以当着客人的面这样问！",choice:[
   {t:"“互相照顾，她也一直在照顾我”",fx:G2=>add(G2,"baibua","bond",5),then:[{n:"npc",who:"拜布的爸爸",img:"baibua_dad_smile",t:"……答得好，继续吃饭吧"},{n:"baibua",f:"happy",l:"casual",t:"爸爸笑了……他很少对人笑的"}]},
   {t:"“只要她愿意让我照顾”",fx:G2=>add(G2,"baibua","bond",4),then:[{n:"npc",who:"拜布的爸爸",img:"baibua_dad_smile",t:"好，不过她一定会想让您照顾很久，我了解我女儿"}]}]},
  {n:"baibua",f:"happy",l:"casual",t:"我家永远有经理的位子……就像拳馆有我的位子一样"}]};
/* ---- ทับทิม ---- */
RG_HANG2.tabtim=[
 [{n:"nar",t:"塔婷抱着一把旧木品琴坐在拳馆前，有一根弦断了，她说剩下两根就够"},
  {n:"tabtim",f:"happy",l:"casual",t:"爸爸教我打拳之前，先教我弹品琴，说好的拳要有节奏，经理要不要弹弹看？"},
  {n:"nar",t:"你弹出来的声音像猫被踩到尾巴，塔婷笑到弯下腰",choice:[
   {t:"请她握着手，一个音一个音教",b:5,then:[{n:"tabtim",f:"flustered",l:"casual",t:"……握手可以，但塔婷脸红的时候不准笑哦"}]},
   {t:"乱弹一通，让她跟着跳",b:4,then:[{n:"tabtim",f:"happy",l:"casual",t:"好好玩！这首歌叫《经理从头弹错到尾》，我要拿去直播放！"}]}]}],
 [{n:"nar",t:"塔婷在房门口架好镜头，桌上堆满妈妈的扎染丝绸"},
  {n:"tabtim",f:"happy",l:"casual",t:"今天直播卖妈妈的丝绸！经理来当模特儿嘛，高的人穿起来布比较好看"},
  {n:"nar",t:"观看人数涨得比她的打拳直播还快，留言全在问“直播里那个人是谁”",choice:[
   {t:"卖力摆姿势",b:4,then:[{n:"tabtim",f:"happy",l:"casual",t:"全卖光了！妈妈打来问，这位模特儿的出场费多少，哈哈"}]},
   {t:"换她来穿给大家看",b:5,then:[{n:"tabtim",f:"flustered",l:"casual",t:"……经理说塔婷穿起来比较美，我听得很清楚哦，观众也听到了"}]}]}]];
RG_AGAIN.tabtim=[
 [{n:"nar",t:"塔婷买了两包烤鸡和糯米饭，坐在训练擂台边吃"},{n:"tabtim",f:"happy",l:"casual",t:"跟喜欢的人吃饭比较好吃哦……我是说拳馆的伙伴啦！"}],
 [{n:"nar",t:"塔婷一支接一支放莫兰影片给你看，笑得比影片里的人还大声"},{n:"tabtim",f:"happy",l:"casual",t:"再一支！真的是最后一支……最后三支"}],
 [{n:"nar",t:"塔婷用视讯教最小的弟妹做数学作业，然后转头向你求救"},{n:"tabtim",f:"flustered",l:"casual",t:"我很会踢，可是不会分数，帮帮我"}]];
RG_HEART.tabtim={
 40:G=>[{n:"nar",t:"塔婷的手机跳出碧哥的讯息，是他自己最近一场的比赛影片"},
  {n:"tabtim",f:"surprised",l:"casual",t:"碧哥问“第二回合我左边哪里有空当，帮我看看”……碧哥请塔婷帮他看比赛！从来没有过"},
  {n:"tabtim",f:"flustered",l:"casual",t:"经理，我该怎么回啊，老实说的话，碧哥会生气吗",choice:[
   {t:"“老实说吧，他问你是因为相信你的本事”",fx:G2=>add(G2,"tabtim","bond",5),then:[{n:"nar",t:"塔婷打了三个屏幕那么长，一个字都没删就送出"},{n:"tabtim",f:"happy",l:"casual",t:"碧哥只回了一句：“嗯，没错”……哈哈，就一句，不过塔婷要截图留一辈子"}]},
   {t:"“一起看吧，我帮你整理”",fx:G2=>add(G2,"tabtim","bond",4),then:[{n:"tabtim",f:"happy",l:"casual",t:"经理讲得比我客气多了，碧哥应该不会生气……不过最后一句让我自己加：“哥，你踢的比打的准哦”"}]}]}],
 55:G=>[{n:"nar",t:"凌晨一点，塔婷的手机响个不停，屏幕上的名字是“宁哥”"},
  {n:"tabtim",f:"sad",l:"casual",t:"宁哥喝醉了……他说在那伽联赛练拳没有人叫名字，都叫号码，训练室冷得像手术室"},
  {n:"tabtim",f:"sad",l:"casual",t:"宁哥说“别告诉爸”……这辈子一直瞧不起我的人，凌晨一点打给我",choice:[
   {t:"“告诉宁哥，这间拳馆永远有空房”",fx:G2=>{add(G2,"tabtim","bond",5);G2.region.nilDoor=1;},then:[{n:"tabtim",f:"flustered",l:"casual",t:"……我传了，宁哥已读没回，可是也没有封锁我，我觉得那就是宁哥的回答"}]},
   {t:"坐在旁边，直到她挂电话",fx:G2=>add(G2,"tabtim","bond",4),then:[{n:"tabtim",f:"sad",l:"casual",t:"谢谢你什么都没问……今晚我不想当冠军，只想当个妹妹"}]}]}],
 70:G=>[{n:"nar",t:"一个从呵叻寄来的包裹到了拳馆，里面是一条丝绸，整条都排着小小的橘猫"},
  {n:"tabtim",f:"flustered",l:"casual",t:"妈妈织了“橘猫”花纹给经理哦！……不是我拜托妈妈的，是妈妈自己要做的！"},
  {n:"tabtim",f:"happy",l:"casual",t:"知道为什么亲近的人都叫我橘猫吗……小时候我养过一只橘猫，小小一只，却追着整条巷子的狗跑，爸爸说我跟它一模一样"},
  {n:"tabtim",f:"flustered",l:"casual",t:"能叫我橘猫的只有家里人……经理想叫的话，也可以哦",choice:[
   {t:"立刻叫她“橘猫”",fx:G2=>add(G2,"tabtim","bond",5),then:[{n:"tabtim",f:"flustered",l:"casual",t:"……从经理嘴里听到，跟爸爸叫的时候完全不一样，心跳得更快"}]},
   {t:"立刻把那条丝绸披上",fx:G2=>add(G2,"tabtim","bond",4),then:[{n:"tabtim",f:"happy",l:"casual",t:"好适合！拍照传给妈妈，妈妈一定会跟全村炫耀"}]}]}]};
RG_LOVE2.tabtim={
 2:G=>[{n:"nar",t:"拳馆每天的训练直播，塔婷把镜头抢过去自己拿"},
  {n:"tabtim",f:"happy",l:"casual",t:"粉丝们！塔婷有事要宣布……塔婷有对象了！就是后面扶着沙袋的那一位！"},
  {n:"nar",t:"留言多到程序卡住，拳馆的女孩们同时转头看过来",choice:[
   {t:"对镜头挥手",fx:G2=>add(G2,"tabtim","bond",5),then:[{n:"tabtim",f:"happy",l:"casual",t:"看到没！我的对象跟我一样有胆量！"}]},
   {t:"用沙袋挡住脸",fx:G2=>add(G2,"tabtim","bond",3),then:[{n:"tabtim",f:"pout",l:"casual",t:"害羞什么啦！……好啦好啦，没先问你，塔婷道歉，不过不后悔哦"}]}]}],
 8:G=>[{n:"nar",bg:"home_tabtim",t:"塔婷村里的火箭节，她凌晨五点就带你搭长途巴士过去"},
  {n:"tabtim",f:"happy",l:"casual",t:"今年我跟经理一起点同一支火箭！爸爸特地为我们两个做的！"},
  {n:"nar",t:"火箭笔直冲上去，消失在云里，整片田野响起欢呼"},
  {n:"tabtim",f:"flustered",l:"casual",t:"火箭升得这么直，听说雨水会好，稻子会丰收……还有，一起点火的人会长长久久在一起哦，不是我自己编的！",choice:[
   {t:"“那明年再来一起点”",fx:G2=>add(G2,"tabtim","bond",5),then:[{n:"tabtim",f:"happy",l:"casual",t:"说好了哦！我叫爸爸做更大支的！"}]},
   {t:"逗她说一定是自己编的",fx:G2=>add(G2,"tabtim","bond",3),then:[{n:"tabtim",f:"pout",l:"casual",t:"……好啦，一半是编的，不过希望成真的那一半是真的"}]}]}],
 16:G=>[{n:"nar",bg:"home_tabtim",t:"泼水节回披迈老家，全家围坐在芒果树下吃饭，塔婷的爸爸坐在主位"},
  {n:"npc",who:"塔婷的爸爸",t:"我女儿踢人很重哦，以前还把她哥踢哭过，你小心点"},
  {n:"tabtim",f:"flustered",l:"casual",t:"爸！那时候我才八岁！",choice:[
   {t:"“一直很小心，不过被踢也心甘情愿”",fx:G2=>add(G2,"tabtim","bond",4),then:[{n:"npc",who:"塔婷的爸爸",img:"tabtim_dad_laugh",t:"哈哈哈！可以，可以，继续吃"}]},
   {t:"“多亏她的踢击，拳馆才拿到奖杯”",fx:G2=>add(G2,"tabtim","bond",5),then:[{n:"npc",who:"塔婷的爸爸",t:"……嗯，每场直播我都看，还是那副踢法，不过踢得真漂亮"},{n:"tabtim",f:"sad",l:"casual",t:"爸爸每场都看……你从来没跟我说过"}]}]},
  {n:"tabtim",f:"happy",l:"casual",t:"谢谢你来我家……我们家一整天都很吵，经理从现在就要习惯哦"}]};
/* ---- อลิเซีย ---- */
RG_HANG2.alicia=[
 [{n:"nar",t:"放假日，梅贝尔和米妮带着一颗篮球和一辆脚踏车出现在拳馆"},
  {n:"npc",who:"米妮",t:"Sportygal 来看朋友的新家啦！经理，要不要二对二斗牛？我和梅贝尔一队，你跟艾丽西亚一队"},
  {n:"alicia",f:"flustered",l:"casual",t:"Don't. 米妮已经在三个人头上灌过篮了……不过你要上场的话，我不会让任何人在你头上灌",choice:[
   {t:"打到没力为止",b:5,then:[{n:"nar",t:"以二十比四落败，那四分全是艾丽西亚拿的，每次进球都回头跟你击掌"},{n:"npc",who:"梅贝尔",t:"从来没看过艾丽西亚跟谁击掌耶～"}]},
   {t:"当裁判，偷偷偏袒艾丽西亚",b:4,then:[{n:"npc",who:"米妮",t:"哪里犯规了！明显偏心！"},{n:"alicia",f:"happy",l:"casual",t:"Referee's call is final. 对吧，经理"}]}]}],
 [{n:"nar",t:"厨房飘出焦味，艾丽西亚拿着平底锅站着，阿丹姨在旁边扶着额头"},
  {n:"alicia",f:"pout",l:"casual",t:"咖喱面比饶舌段落还难……我想亲手做一次给你吃，不是叫外送"},
  {n:"nar",t:"第一碗咖喱面咸到要加半碗水",choice:[
   {t:"整碗吃完",b:5,then:[{n:"alicia",f:"flustered",l:"casual",t:"……你真的吃完了？Liar. 不过是我遇过最可爱的 liar"}]},
   {t:"一起做第二碗",b:4,then:[{n:"alicia",f:"happy",l:"casual",t:"第二碗好吃多了，阿丹姨也点头了！……因为你把盐换成了糖，我看到了哦"}]}]}]];
RG_AGAIN.alicia=[
 [{n:"nar",t:"粉丝见面会前，艾丽西亚递来两件衣服让你选"},{n:"alicia",f:"flustered",l:"casual",t:"不是想听你的意见啦，只是……哪一件"}],
 [{n:"nar",t:"艾丽西亚坐着看留言，最近大家问的几乎都是她的重拳"},{n:"alicia",f:"happy",l:"casual",t:"他们问的是拳，不是脸了……这一天我等了好久"}],
 [{n:"nar",t:"艾丽西亚打了整整一小时沙袋，手机盖着放在远处"},{n:"alicia",f:"happy",l:"casual",t:"这一小时只有你在看。That's enough."}]];
RG_HEART.alicia={
 40:G=>[{n:"nar",t:"艾丽西亚把平板丢在桌上，屏幕上是 Sportygal 巡演行程，十二座城市"},
  {n:"alicia",f:"sad",l:"casual",t:"唱片公司要我去巡演三个月，刚好撞上赛季……去了就错过比赛，不去，梅贝尔和米妮也没得巡演"},
  {n:"alicia",f:"sad",l:"casual",t:"两个都是我的梦想，没有哪个是勉强做的工作……为什么一定要选",choice:[
   {t:"“去谈，把巡演缩短，再把比赛排在巡演之间”",fx:G2=>add(G2,"alicia","bond",5),then:[{n:"alicia",f:"happy",l:"casual",t:"……两个月，六座城市，在沿途的拳场打，我现在就打给唱片公司。You're a genius. 别得意"}]},
   {t:"“自己决定之前，先问问梅贝尔和米妮”",fx:G2=>add(G2,"alicia","bond",4),then:[{n:"nar",t:"十分钟后，Sportygal 群组同时跳出两则讯息：“去打吧，我们等你”"},{n:"alicia",f:"sad",l:"casual",t:"……她们愿意等我，那我就不会让她们等太久"}]}]}],
 55:G=>[{n:"nar",t:"深夜的录影分析室，艾丽西亚和琳各坐一角，已经吵了半小时"},
  {n:"rin",f:"happy",l:"casual",t:"数据说，这个对手后退两步后会出左拳，百分之七十三"},
  {n:"alicia",f:"pout",l:"casual",t:"而眼睛告诉我，她一发现我们看穿了就会改变战术，人不是数字，Rin"},
  {n:"nar",t:"两个人同时转头看经理",choice:[
   {t:"“两个都用，琳读战术，艾丽西亚读人”",fx:G2=>{add(G2,"alicia","bond",4);add(G2,"rin","bond",3);},then:[{n:"rin",f:"happy",l:"casual",t:"……这个答案在统计上非常显著"},{n:"alicia",f:"happy",l:"casual",t:"一间拳馆有两个华富里人，下一个对手惨了。Rin, high five?"}]},
   {t:"“你们俩互相打靶，看谁读得懂谁”",fx:G2=>{add(G2,"alicia","bond",5);add(G2,"rin","bond",2);},then:[{n:"nar",t:"打了三回合，每回合都平手，两个人坐在擂台地板上喘着气大笑"},{n:"alicia",f:"happy",l:"casual",t:"……你比我想的厉害，Rin，我只说一次"}]}]}],
 70:G=>[{n:"nar",t:"晚上十点的拳馆天台，艾丽西亚抱着一把从没见她弹过的木吉他"},
  {n:"alicia",f:"flustered",l:"casual",t:"我唱过的歌全是唱片公司写的……这首是我自己写的，还没写完，也没当面唱给谁听过，没有镜头，没有直播"},
  {n:"nar",t:"一首短短的歌，声音很轻，副歌唱的是一个不透过屏幕看她的人"},
  {n:"alicia",f:"flustered",l:"casual",t:"……唱完了，什么都不说也可以，不，我想听你说，可是要好好说哦",choice:[
   {t:"“再唱一次给我听”",fx:G2=>add(G2,"alicia","bond",5),then:[{n:"alicia",f:"happy",l:"casual",t:"……Encore 吗？就算只有一个观众喊 encore，我也唱，这次声音不会抖了"}]},
   {t:"“这首歌不用发行，留在这里就好”",fx:G2=>add(G2,"alicia","bond",4),then:[{n:"alicia",f:"happy",l:"casual",t:"留在这座天台……Deal. 这是第一首我自己决定不给任何人听的歌"}]}]}]};
RG_LOVE2.alicia={
 2:G=>[{n:"nar",t:"艾丽西亚的新贴文第一个小时就超过一百万个爱心，照片里是两杯咖啡，还有另一个人握着杯把的手"},
  {n:"alicia",f:"flustered",l:"casual",t:"没有放你的脸，只有手……文案只写了 \"I choose.\"，让大家自己猜"},
  {n:"nar",t:"梅贝尔在底下留了三十个爱心，米妮留言说“这只手好眼熟哦”",choice:[
   {t:"“这只手乐意每篇贴文都入镜”",fx:G2=>add(G2,"alicia","bond",5),then:[{n:"alicia",f:"happy",l:"casual",t:"……记住你说的话，因为我每篇都会来收"}]},
   {t:"“那张咖啡的照片，不准删哦”",fx:G2=>add(G2,"alicia","bond",4),then:[{n:"alicia",f:"pout",l:"casual",t:"本来就不会删，还置顶了。Obviously."}]}]}],
 8:G=>[{n:"nar",t:"Sportygal 的曼谷演唱会，最后一首歌之前，艾丽西亚要求一个人在台上说几句"},
  {n:"alicia",f:"flustered",l:"casual",t:"这首歌不在歌单里……是我自己写的，写给在清迈的某个人，今天那个人就站在后台"},
  {n:"npc",who:"米妮",t:"就在这里！就是这一位！"},{n:"npc",who:"梅贝尔",t:"米妮！不要指！"},
  {n:"alicia",f:"happy",l:"casual",t:"……我不会指，没人看得到脸，也不是内容素材，我只是想让你跟上万人一起听见",choice:[
   {t:"一动也不动地听完整首歌",fx:G2=>add(G2,"alicia","bond",5),then:[{n:"alicia",f:"happy",l:"casual",t:"看到你整首歌都站着没动……明明台下上万人，我真的只唱给一个人听"}]},
   {t:"举起米妮塞过来的荧光棒",fx:G2=>add(G2,"alicia","bond",4),then:[{n:"alicia",f:"flustered",l:"casual",t:"还是我的应援色……谁教你跟着节奏挥的，是米妮吧"}]}]}],
 16:G=>[{n:"nar",bg:"home_alicia",t:"艾丽西亚的妈妈请你去曼谷的公寓吃晚饭，房子是赞助商付的，可是今天每道菜都是妈妈亲手做的"},
  {n:"npc",who:"艾丽西亚的妈妈",img:"alicia_mom_soft",t:"我隔着屏幕看女儿看了十年，今天第一次看到她笑的时候没有找镜头"},
  {n:"alicia",f:"flustered",l:"casual",t:"Mum! 怎么可以当着人家的面说这种话",choice:[
   {t:"“她在拳馆每天都这样笑”",fx:G2=>add(G2,"alicia","bond",5),then:[{n:"npc",who:"艾丽西亚的妈妈",img:"alicia_mom_soft",t:"那我就把女儿继续放在你们拳馆了"},{n:"alicia",f:"sad",l:"casual",t:"……Mum 从来没有把我托付给谁过，连唱片公司都没有"}]},
   {t:"“谢谢您让她自己选择道路”",fx:G2=>add(G2,"alicia","bond",4),then:[{n:"npc",who:"艾丽西亚的妈妈",t:"不是我让的，她一直都是自己选，妈妈只是站在旁边看"}]}]},
  {n:"alicia",f:"happy",l:"casual",t:"……今晚不是内容素材，不过我会自己把一切都记住，不用录"}]};
/* ---- ชบา ---- */
RG_HANG2.chaba=[
 [{n:"nar",t:"放假日，查芭在城外水库租了一艘小帆船，下午的风吹得刚好"},
  {n:"chaba",f:"happy",l:"casual",t:"……不是海，不过风是真的，拿着这条绳子，我说拉就拉"},
  {n:"nar",t:"船往一边倾，查芭想都不想就把身体往另一边压",choice:[
   {t:"跟着她的节奏拉绳",b:5,then:[{n:"chaba",f:"happy",l:"casual",t:"……不错，手很稳，风喜欢手稳的人"}]},
   {t:"让她一个人掌舵，坐着看",b:4,then:[{n:"chaba",f:"flustered",l:"casual",t:"看什么……看船，还是看我"}]}]}],
 [{n:"nar",t:"拳馆厨房比平常还热，查芭和茉莉各用一个石臼捣鱼肠咖喱酱"},
  {n:"mali",f:"happy",l:"casual",t:"查芭姐捣得比茉莉大力好多～经理来尝尝嘛，是我们家乡那种辣哦"},
  {n:"chaba",f:"happy",l:"casual",t:"……辣，小心",choice:[
   {t:"尝一大口",b:4,then:[{n:"nar",t:"三秒后，你说不出话来，查芭递来一杯水，嘴角微微动了一下"},{n:"mali",f:"happy",l:"casual",t:"查芭姐笑了！茉莉看到了哦！"}]},
   {t:"尝一点点，用南部话说好吃",b:5,then:[{n:"chaba",f:"flustered",l:"casual",t:"……南部话，谁教的"},{n:"mali",f:"happy",l:"casual",t:"是茉莉哦～"}]}]}]];
RG_AGAIN.chaba=[
 [{n:"nar",t:"查芭静静坐着，帮全馆的拳套一双一双上油"},{n:"chaba",f:"happy",l:"casual",t:"……这双是经理的，靶子，也会上"}],
 [{n:"nar",t:"那只流浪猫坐在查芭房门口等，她倒了饲料，在旁边坐下"},{n:"chaba",f:"happy",l:"casual",t:"……它记得时间，跟经理一样"}],
 [{n:"nar",t:"下了一整个下午的大雨，查芭坐在宿舍阳台看雨，旁边留了一个位子"},{n:"chaba",f:"happy",l:"casual",t:"……坐，这种雨，不用说话"}]];
RG_HEART.chaba={
 40:G=>[{n:"nar",t:"查芭练到一半停下来，盯着手机，一分钟没动"},
  {n:"nar",t:"普吉传来的影片，她哥哥撑着两支拐杖，从轮椅走出了三步"},
  {n:"chaba",f:"sad",l:"casual",t:"……三步，医生说永远不可能的"},
  {n:"nar",t:"眼泪流了下来，查芭的脸却还是跟平常一样没有表情",choice:[
   {t:"站在旁边，什么都不说",fx:G2=>add(G2,"chaba","bond",5),then:[{n:"chaba",f:"sad",l:"casual",t:"……谢谢，没说话"}]},
   {t:"“现在就打给你哥哥”",fx:G2=>add(G2,"chaba","bond",4),then:[{n:"npc",who:"查芭的哥哥",img:"chaba_bro_stand",t:"查芭！看到没，三步！下个月哥要自己走去看你打拳！"},{n:"chaba",f:"happy",l:"casual",t:"……来啊，我赢给你看"}]}]}],
 55:G=>[{n:"nar",t:"查芭坐在宿舍阳台，一寸一寸检查帆绳，一条接一条"},
  {n:"chaba",f:"sad",l:"casual",t:rgHSeen(G,"chaba",30)?"……跟经理讲了帆绳的事之后，我每晚都检查每一条，不让任何一条再断":"……翻船那天，那条帆绳已经旧了，我傍晚看到了，可是没跟任何人说，那天晚上绳子断了，哥哥就掉进海里"},
  {n:"chaba",f:"sad",l:"casual",t:(rgHSeen(G,"chaba",30)?"除了经理，没有人知道 ":"没有人知道 ")+"妈妈不知道，哥哥也不知道……从那天起我就怕海，可是还在开帆船，因为要是不开，就像认输了",choice:[
   {t:"“你每年都出海，是因为你最勇敢，不是因为你有错”",fx:G2=>add(G2,"chaba","bond",5),then:[{n:"chaba",f:"sad",l:"casual",t:"……好长，经理每次都讲很长，不过这次，可以听"}]},
   {t:"请她教怎么看快断的绳子",fx:G2=>add(G2,"chaba","bond",5),then:[{n:"nar",t:"查芭握着你的手，沿着绳子一寸一寸摸过去，每个起毛的地方都指得出来，一个不漏"},{n:"chaba",f:"happy",l:"casual",t:"……对了，每一处都对，这只手，出海时我会记得"}]}]}],
 70:G=>[{n:"nar",t:"天还没亮，经理房门底下塞着一个信封，字又大又歪"},
  {n:"nar",t:"“查芭写过十几封没寄的信，这封寄”……里面只有三行"},
  {n:"nar",t:"“这里，好 / 经理，好 / 想待很久很久”",choice:[
   {t:"也回三行，塞进她的门缝",fx:G2=>add(G2,"chaba","bond",5),then:[{n:"nar",t:"那天上午，查芭红着两只耳朵走过"},{n:"chaba",f:"flustered",l:"casual",t:"……看了，三行，一样，公平"}]},
   {t:"去敲她的门，用嘴回答",fx:G2=>add(G2,"chaba","bond",4),then:[{n:"chaba",f:"flustered",l:"casual",t:"……信是用来看的，不是用来说的，回去写……好吧，听到了"}]}]}]};
RG_LOVE2.chaba={
 2:G=>[{n:"nar",t:"拳馆晚餐，查芭走过来坐在经理旁边，把手放在桌上，盖住你的手"},
  {n:"mali",f:"surprised",l:"casual",t:"查芭姐！在大家面前吗～！"},
  {n:"chaba",f:"happy",l:"casual",t:"……怎样，没有要藏",choice:[
   {t:"回握她的手，直到吃完饭",fx:G2=>add(G2,"chaba","bond",5),then:[{n:"chaba",f:"flustered",l:"casual",t:"……一只手吃饭很难，不过不放"}]},
   {t:"用另一只手帮她夹咸蛋",fx:G2=>add(G2,"chaba","bond",4),then:[{n:"chaba",f:"happy",l:"casual",t:"……猜也咸蛋，你知道啊"},{n:"mali",f:"happy",l:"casual",t:"是茉莉说的哦～"}]}]}],
 8:G=>[{n:"nar",t:"连假，查芭带你回普吉，跟她爸爸一起搭夜间钓小管的船，绿灯把海面照出一大圈"},
  {n:"npc",who:"查芭的爸爸",t:"我女儿从没带人上船过，你是第一个"},
  {n:"chaba",f:"flustered",l:"casual",t:"……爸，话太多",choice:[
   {t:"整晚帮忙拉网",fx:G2=>add(G2,"chaba","bond",5),then:[{n:"npc",who:"查芭的爸爸",t:"手不错，明年再来"},{n:"chaba",f:"happy",l:"casual",t:"……爸邀你了，爸从来不邀人的"}]},
   {t:"跟查芭坐在船尾，看其他船的灯",fx:G2=>add(G2,"chaba","bond",4),then:[{n:"chaba",f:"happy",l:"casual",t:"……小时候我以为那些灯是流星，现在也还这样想"}]}]}],
 16:G=>[{n:"nar",bg:"home_chaba",t:"猜也的拉佛船节，查芭带经理和茉莉一起回老家，她哥哥跟着佛船队伍走了一整个上午"},
  {n:"npc",who:"查芭的哥哥",t:"查芭最近常常笑哦……谢谢你让我妹妹笑得出来"},
  {n:"chaba",f:"flustered",l:"casual",t:"……没有笑，太阳大而已",choice:[
   {t:"“最近每天太阳都很大呢”",fx:G2=>add(G2,"chaba","bond",5),then:[{n:"chaba",f:"happy",l:"casual",t:"……嗯，每天，因为旁边有人站着"}]},
   {t:"邀哥哥一起走到队伍终点",fx:G2=>add(G2,"chaba","bond",4),then:[{n:"npc",who:"查芭的哥哥",img:"chaba_bro_stand",t:"走到终点了！明年哥要用跑的！"},{n:"chaba",f:"sad",l:"casual",t:"……我会看，每年拉佛船节，一次不缺"}]}]}]};

/* v1.91.135 (Man): champions in the camp have birthdays like the heroines (Baibua 12 Nov · Tabtim 14 Apr · Alicia 15 Dec — v1.91.276 (Man): her own day, was 1 Jan with Ploy · Chaba 5 Oct) */
const RG_BDAY={
 baibua:{dm:[12,10],bg:"camp",y1:[{n:"nar",t:"拜布的生日刚好是天灯节，全馆一起在码头折了一大堆天灯"},{n:"baibua",f:"flustered",l:"casual",t:"每年都是我跟爸妈一起放天灯……今年跟全馆一起放，比哪一年都亮"}],
  y2:[{n:"nar",t:"又是一年天灯节，卡蒂偷偷在每一盏天灯上写了拜布的名字"},{n:"baibua",f:"happy",l:"casual",t:"我的名字飘得满天都是……害羞死了"}],
  gift:"……给我的吗，我会收在那块提花布旁边",party:"诗里猜拳馆同时放起二十盏天灯，拜布站在码头中央微笑，直到最后一盏消失在天边",wish:"谢谢……听到经理祝福我就够了"},
 tabtim:{dm:[14,3],bg:"camp",y1:[{n:"nar",t:"塔婷的生日在泼水节，就在卡蒂生日隔天，所以拳馆连湿两天"},{n:"tabtim",f:"happy",l:"casual",t:"我的生日一定要比卡蒂的好玩！放莫兰！谁不跳就泼谁！"}],
  y2:[{n:"nar",t:"又到泼水节，塔婷的弟弟妹妹们搭长途巴士来拳馆，给姐姐生日惊喜"},{n:"tabtim",f:"sad",l:"casual",t:"全都来了……谁叫你们来的！呜，我没有哭，是泼水节的水跑进眼睛"}],
  gift:"真的是给我的！？太开心了！我会每天用的！",party:"莫兰响到凌晨两点，塔婷边跳边把全馆的人一个个拉起来",wish:"这样就够了……经理记得我的生日，我就很开心了"},
 alicia:{dm:[15,11],bg:"camp",y1:[{n:"nar",t:"12 月 15 日，艾丽西亚的生日，正是华富里向日葵田盛开的时候，一早就有粉丝寄来三箱包裹，每一箱都有向日葵"},{n:"alicia",f:"flustered",l:"casual",t:"今年不做生日直播……我想跟拳馆的人庆祝，就这样，不要摆出那种表情"},{n:"npc",who:"敏",img:"mint_flustered",t:"我、我已经在拳馆门口挡住镜头了！今天谁都不准拍"}],
  y2:[{n:"nar",t:"又到了艾丽西亚的生日，她请全馆一起在天亮前坐车去看华富里的向日葵田，一台相机都没带"},{n:"alicia",f:"happy",l:"casual",t:"每年我都为粉丝跟向日葵拍照，今年只想跟你们静静地看"}],
  gift:"……You remembered. 十五号，没有人提醒你",party:"拳馆的训练场摆满向日葵，梅贝尔和米妮打视讯来，用和声唱生日歌",wish:"谢谢……不需要更多了"},
 chaba:{dm:[5,9],bg:"camp",y1:[{n:"nar",t:"10 月 5 日早上，查芭照常训练，没告诉任何人今天是什么日子"},{n:"mali",f:"happy",l:"casual",t:"（小声）今天是查芭姐的生日哦～茉莉从小就记得，姐姐从来没庆祝过"}],
  y2:[{n:"nar",t:"又到了查芭的生日，今年她哥哥从普吉寄来包裹，里面是一串新的贝壳风铃"},{n:"chaba",f:"happy",l:"casual",t:"……哥哥自己做的，花了三个月，挂在房门口"}],
  gift:"……给我的，谢谢，不知道该说什么",party:"全馆唱生日歌，查芭站着不动直到唱完，然后只说了一句“……好吃”，明明蛋糕还没吃",wish:"……嗯，谢谢"}};
if(typeof BDAY_DM!=="undefined"&&typeof EVENTS!=="undefined")for(const id of Object.keys(RG_BDAY)){const B=RG_BDAY[id];BDAY_DM[id]=B.dm;
  if(EVENTS.some(e=>e.id==="bday_"+id))continue;
  EVENTS.push({id:"bday_"+id,annual:true,pri:1,look:"casual",bg:B.bg,when:G=>{const w=bdayWeek(id);return w>0&&G.week>=w&&G.week<=w+1&&!!(G.region&&G.region.joined&&G.region.joined[id])&&inCamp(G,id);},steps:[
    {inject:G=>{const last=G.bday&&G.bday[id],noP=B.alt&&!inCamp(G,"ploy"),Y=last&&last.y<(G.season||1)?(noP?B.alt.y2:B.y2):B.y1.filter(x=>!noP||x.n!=="ploy"),PT=noP?B.alt.party:B.party;return Y.concat([{n:"nar",t:"要为她做什么好？",choice:[
      {t:"用心挑选的礼物（฿800）",fx:G2=>{G2.cash-=800;add(G2,id,"bond",8);(G2.bday=G2.bday||{})[id]={y:G2.season||1,c:0};},then:[{n:id,f:"flustered",l:"casual",t:B.gift}]},
      {t:"全馆一起办派对（฿2,000 · 全员士气 +6）",fx:G2=>{G2.cash-=2000;add(G2,id,"bond",5);R_ALL(G2,f=>{f.morale=Math.min(100,f.morale+6);});(G2.bday=G2.bday||{})[id]={y:G2.season||1,c:1};},then:[{n:"nar",t:PT}]},
      {t:"真心祝福她",fx:G2=>{add(G2,id,"bond",3);(G2.bday=G2.bday||{})[id]={y:G2.season||1,c:2};},then:[{n:id,f:"happy",l:"casual",t:B.wish}]}]}]);}}]});}
/* v1.91.135: the week after she and the manager get together, her partner in the camp says something (only when there is no one else) */
const RG_PAIRSAY={
 baibua:[{n:"kati",f:"happy",l:"casual",t:"拜布和经理……我也替你们高兴！从经理去清迈接拜布那天起，我就知道了"},{n:"baibua",f:"flustered",l:"casual",t:"卡蒂……谢谢你，早上跟你跑步的时候，我不会把经理抢走的"}],
 tabtim:[{n:"ploy",f:"happy",l:"casual",t:"塔婷从上星期起音量又大了两倍，全馆都知道了……你们俩，好好照顾彼此哦"},{n:"tabtim",f:"happy",l:"casual",t:"珀洛伊祝福我了！同样是呵叻人，就是要互相理解嘛！"}],
 alicia:[{n:"rin",f:"happy",l:"casual",t:"我猜错这件事的机率是零，从大城坐船那次我就知道了……恭喜"},{n:"alicia",f:"flustered",l:"casual",t:"……Rin 又猜对了。Annoying. 谢谢"}],
 chaba:[{n:"mali",f:"happy",l:"casual",t:"查芭姐有对象了～！茉莉要打电话跟妈妈说，妈妈一定比谁都高兴"},{n:"chaba",f:"flustered",l:"casual",t:"……不要跟你妈说，她会告诉整个猜也……算了，说也可以"}]};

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
 {n:"nar",bg:"camp_day",show:[{id:"npc:mint_flustered"}],t:"星期二下午，一位薄荷绿头发、穿深蓝西装的女生抓着拳馆围栏站了好久，把厚厚的文件夹抱到纸都皱了"},
 {n:"npc",who:"敏",img:"mint_flustered",t:"不、不好意思！这里是诗里猜拳馆吗，我是敏，Sportygal 的经理……不是艾丽西亚的个人经理哦，我只管团体"},
 {n:"npc",who:"敏",img:"mint_flustered",t:"有件事我没办法一个人告诉艾丽西亚，她信任这间拳馆的经理……所以我来了"},
 {n:"nar",t:"文件夹里的纸掉出来，飘得满空地都是，卡蒂跑去帮忙捡，敏鞠躬道歉了三次"},
 {n:"npc",who:"敏",t:"这是吉先生跟私生饭头头的对话，他把行程、化妆室号码、保全换班时间都传给对方……就是他们闯进后台的那一晚"},
 {n:"npc",who:"敏",t:"还有这张，那伽能量饮料行销部的转帐收据，备注写着“后台爆红影片费”……他出卖了我的朋友"},
 {n:"coach",t:"那晚他要人上传的影片……原来一开始就计划好了"},
 {n:"nar",t:"你打给艾丽西亚，十分钟后她搭计程车到了拳馆，帽子压得低低的，口罩还没拿下来"},
 {n:"alicia",f:"angry",l:"casual",t:"……我自己看"},
 {n:"nar",t:"艾丽西亚把每一页都看完，一句话也没说，拿着纸的手一点都没抖",mk:"read"},
 {n:"nar",t:"一辆银色轿车停在拳馆前，吉先生把手机贴在耳边下了车，跟平常一样笑得很灿烂"},
 {n:"npc",who:"吉先生 私人经纪人",img:"krit",t:"艾丽西亚！找你好久了，那伽有新工作，酬劳两倍，只要在这间拳馆直播练拳一小时——"},
 {n:"nar",show:[{id:"npc:krit"},{id:"npc:mint"}],t:"他的视线停在敏手里的文件夹上"},
 {n:"npc",who:"吉先生 私人经纪人",img:"krit_panic",t:"等等……敏，你怎么拿到我手机里的东西，那是公司资料！"},
 {n:"npc",who:"敏",img:"mint_flustered",t:"是、是你自己传错，传到团体的工作群组的！我只是……没有删"},
 {n:"npc",who:"吉先生 私人经纪人",img:"krit_panic",t:"艾丽西亚，先听我说！那支影片让你多了三十万粉丝，我是为你好——"},
 {n:"alicia",f:"angry",l:"casual",t:"那晚，这间拳馆的人为了帮我挡门流了血，你数的是粉丝，我数的是受伤的人"},
 {n:"nar",t:"全馆的人都转头看经理",choice:[
  {t:"“这间拳馆不欢迎出卖自己人的人”",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"npc",who:"吉先生 私人经纪人",img:"krit_panic",t:"……不过是间乡下拳馆，没资格命令我！"},{n:"coach",t:"就是这间乡下拳馆的孩子替你的歌手受了伤，从哪里进来就从哪里出去"}]},
  {t:"“艾丽西亚，你自己决定”",fx:G2=>rgMeet(G2,"alicia",4),then:[{n:"alicia",f:"happy",l:"casual",t:"……谢谢你让我选，从来没有人让我选过"}]},
  {t:"把手机递给艾丽西亚，让她当着他的面打给唱片公司",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"nar",t:"艾丽西亚打开扩音，拨了唱片公司高层的号码，然后把手机放在吉先生面前的桌上"}]}]},
 {n:"alicia",f:"angry",l:"casual",t:"Mr. Krit, you're fired. 我已经通知唱片公司，个人经理合约今天结束，那伽那笔钱让律师去谈",mk:"fired"},
 {n:"npc",who:"吉先生 私人经纪人",img:"krit_panic",t:"你能走多远，没有我，你不过是个会打拳的漂亮小女生——"},
 {n:"alicia",f:"happy",l:"casual",t:"对，我打拳。Goodbye."},
 {n:"nar",show:[{id:"alicia",l:"casual"},{id:"npc:mint"}],t:"银色轿车倒车离开时，擦到了茉莉花的花盆，茉莉抿紧嘴巴忍着不笑出来"},
 {n:"alicia",f:"flustered",l:"casual",t:"敏……对不起，我一直没注意到你都在照顾我们"},
 {n:"alicia",f:"happy",l:"casual",t:"你可以当我的经理吗，不用帮我接很多工作，只要不出卖我就好"},
 {n:"npc",who:"敏",img:"mint",t:"我、我吗！？我每个星期都把咖啡打翻在行程表上耶……"},
 {n:"npc",who:"敏",img:"mint",t:"……不过我不会再让任何人打开你化妆室的门，我保证"},
 {n:"nar",t:"那天晚上，梅贝尔和米妮在群组打视讯来，传了三十个烟火贴图"},
 {n:"npc",who:"米妮",img:"minnie_smirk",t:"看吧，我早说那个眼镜男有鬼，至于敏……升职要请吃涮涮锅哦"},
 {n:"npc",who:"梅贝尔",img:"mabelle_excited",t:"诗里猜拳馆的经理也要来！Sportygal 庆祝就要全员到齐！"},
 {fx:G2=>{G2.region.kritOut=gameWeek(G2);rgMeet(G2,"alicia",2);}}];}

const RG_PROF={
 baibua:{height:"165 厘米",blood:"A",bday:"11 月 12 日（天灯节）",home:"清迈 · 爸爸小拳馆后面的木屋",heritage:"他绍流（与卡蒂同流派）",
  personality:"害羞、端庄、讲话小声，每次用肘反击前都先道歉，可是在擂台上从不后退",likes:["市场后面的隐藏版咖喱面","凌晨的雾","绣提花布"],
  dislikes:["说话时被盯着看","相机","不辣的菜"],hobby:"为重要的人绣提花布，绣得慢，是因为想晚一点绣完",
  story:"自从爸爸膝盖受伤，练拳、洗碗、记帐全一个人来，独自撑起爸爸的小拳馆，直到看见大家互相帮忙的诗里猜拳馆",secret:"第一封合约信里有一句写了又擦掉的话，擦到纸都薄了"},
 tabtim:{height:"168 厘米",blood:"B",bday:"4 月 14 日",home:"呵叻 · 田野中央，爸爸的披迈重拳拳馆",heritage:"呵叻流（与珀洛伊同流派）",
  personality:"什么都直说，嗓门大，爱笑，更爱哭，台下疯疯癫癫，台上每一步都在算",likes:["十根辣椒的凉拌木瓜","现代莫兰","烤鸡配热腾腾的糯米饭"],
  dislikes:["长长的沉默","一个人吃饭","瞧不起乡下小孩的人"],hobby:"没人看的时候一个人在空地中央跳舞（大家都在看）",
  story:"打拳是为了供弟弟读法律系，爸爸是前呵叻重拳冠军，从没来看过她打拳，直到诗里猜拳馆来披迈挑战奖杯那天",secret:"真正开口前，对着镜子练了三个星期的“喜欢你”"},
 alicia:{height:"170 cm",blood:"AB",bday:"12 月 15 日（华富里向日葵盛开时）",home:"曼谷 · 赞助商租的公寓（已搬出）",heritage:"华富里流（与琳同流派）",
  personality:"天真但真诚，只有在镜头前才嘴硬，比她愿意让人看到的更努力，害羞时会夹英文",likes:["泰式宫廷点心","夜晚坐船","五分钟就能读完的合约"],
  dislikes:["“靠脸红的”这句话","写着“永远”的合约","被命令要笑"],hobby:"凌晨两点剪自己的练习影片，但从来没有发过",
  story:"第一场比赛就因为脸红了，所以比谁都练得更勤，想让人记住她的拳，不是脸",secret:"十五岁时自己买的第一副手带还放在包里，虽然已经断了一半"},
 chaba:{height:"160 厘米",blood:"O",bday:"10 月 5 日",home:"生于猜也，茉莉家隔壁 · 长在普吉",heritage:"猜也流（与茉莉同流派）",
  personality:"安静、话少、难捉摸，会一脸正经地搞笑，对所有可爱的东西没抵抗力，撒娇总是让人措手不及",likes:["南部拌饭","流浪猫","夜晚的海"],
  dislikes:["话多的人","拍哥哥的镜头","被问累不累"],hobby:"修没坏的东西",
  story:"哥哥因翻船坐上轮椅，查芭从那晚起代替他打拳，没跟茉莉道别就从猜也搬到普吉",secret:"有 11 封从没寄出、写给茉莉的信，她到现在每一行都记得"}};
const RG_GPREF={baibua:{love:["malai","tea","n_umbrella"],like:["sketch","wrap","khanom","photo"],dislike:["coffee"]},
 tabtim:{love:["sausage","i_pillow","photo"],like:["khanom","stickers","shorts","doll"],dislike:["book"]},
 alicia:{love:["bracelet","c_khon","spa"],like:["tea","sketch","photo","coffee"],dislike:["sausage"]},
 chaba:{love:["doll","s_talung","s_pearl"],like:["khanom","wrap","photo"],dislike:["stickers"]}};
const RG_GLINES={baibua:{love:"……真的是给我的吗，我会好好收着的",like:"谢谢，好可爱哦",ok:"谢谢",dislike:"……我试试看哦"},
 tabtim:{love:"哇！这个就是塔婷想要的！超喜欢！",like:"谢谢！塔婷会每天用",ok:"谢谢啦",dislike:"……这个塔婷读了会想睡耶，不过谢谢"},
 alicia:{love:"……你怎么知道我喜欢，没有高兴哦，只是…… thank you",like:"品味不差，还可以",ok:"谢谢您 ",dislike:"我不太吃太油的东西……不过谢谢"},
 chaba:{love:"……（紧紧抱着，把脸转开）",like:"……喜欢",ok:"谢谢您 ",dislike:"……放那边就好"}};
for(const cid of Object.keys(RG_PROF)){RG_PROF[cid].age=({baibua:22,tabtim:26,alicia:23,chaba:27})[cid]||18+stableHash(cid+"age")%13; /* v1.91.269 (Man): fixed to match how they talk — Kati 21, Ploy 26, Rin 24, Mali 20; Chaba was 13 when she left Chaiya and Mali was 6 */if(typeof PROFILES!=="undefined"&&!PROFILES[cid])PROFILES[cid]=RG_PROF[cid];if(typeof GIFT_PREF!=="undefined"&&!GIFT_PREF[cid])GIFT_PREF[cid]=RG_GPREF[cid];
  if(typeof GIFT_LINES!=="undefined"&&!GIFT_LINES[cid])GIFT_LINES[cid]=RG_GLINES[cid];if(typeof SOUV_LOVE!=="undefined"&&!SOUV_LOVE[cid])SOUV_LOVE[cid]=RG_GPREF[cid].love.filter(g=>GIFTS[g]&&GIFTS[g].souv);}
/* the girl closest to you who notices a champion lover while you are with her */
const RG_TWO={kati:"经理……我听说了，我可以不问，可是我不是不知道哦",mali:"昨晚谁牵着谁的手，茉莉看到了……茉莉不会哭的，不会哭",
 baibua:"……我看到了，我可以不问，可是心里没办法当作不知道",tabtim:"经理……我不笨，我看在眼里，只是不说",alicia:"I'm not blind. ……我只是还没决定要多生气",chaba:"……看到了",
 rin:"你最近不见人影的时间跟行程表对不上，我都记下来了，不需要解释，只是想让你知道我知道",ploy:"……不用说，我已经看出来了",fah:"喂！以为珐是瞎子吗！……不用回答，珐去练拳了"};
Object.assign(REGION,{
  /* v1.91.30 (Man): champions you know show in the Characters tab — before she moves in, her hearts follow your closeness with her */
  bondSync(G){const R=G.region;if(!R)return;for(const cid of Object.values(RG_CID0)){const f=G.F[cid];if(f&&!Number.isFinite(f.age)){delete f.ageAnchorWeek;delete f.age;if(typeof syncFighterAges==="function")syncFighterAges(G);}}for(const r of RG_ORDER){const cid=RG_CID0[r],f=G.F[cid];if(!f||(R.joined&&R.joined[cid]))continue;f.bond=rgBondOf((R.meet||{})[cid]);f.bondX=0;}},
  peopleIds(G){const R=G.region;if(!R)return [];return RG_ORDER.map(r=>RG_CID0[r]).filter(cid=>{const f=G.F[cid];return f&&((R.joined&&R.joined[cid]&&f.camp==="player")||f.met||((R.meet||{})[cid]>0));});},
  campOf(cid){const r=RG_ORDER.find(x=>RG_CID0[x]===cid);return r?{north:"北部冠军",isan:"伊善冠军",central:"中部冠军",south:"南部冠军"}[r]:"";},
  /* her move from her champion days, shown in the skill tab like a signature */
  perkCard(f){const r=f&&RG_ORDER.find(x=>RG_CID0[x]===f.id),R=G.region;if(!r||!R||!R.joined||!R.joined[f.id])return "";const mech=typeof CH_TRAIT_IDS!=="undefined"&&CH_TRAIT_IDS.includes(f.id);if(!mech&&typeof TRAITS!=="undefined"&&TRAITS[f.id])return ""; /* v1.91.45: shown in the hidden-power box now · v1.91.458: champions with their own hidden powers keep the perk as a fixed signature move */const P=RG_CH0[r].perk;
    return `<div class="sigcard on rg-perk"><b>✦ 招牌招式：${esc(P.name)}</b><p class="meta">${esc(P.desc)} · 从担任${esc(RG0[r].name)}冠军时就有 · 每场都有效，不占技能栏</p>${!mech&&typeof traitLvRow==="function"&&G.F[f.id]&&G.F[f.id].camp==="player"?traitLvRow(f,true):""}</div>`;},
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
      rgSay(G,r,`入馆申请：${RG[r].champ}`,RG_JOIN[cid].letter+`

（合约：签约费 ${fmt(RG_JOIN_FEE)} · 工资 ${fmt(RG_JOIN_WAGE)}/周 · 特质：${RG_TRAIT[cid].name} · 转馆后要重新培养：等级 −5，能力略降 · 合约可在“拳馆管理 › 师傅与拳手”查看）`);}},
  joinOk(G,cid){const R=G.region;if(!R.offers||!R.offers.includes(cid)||(R.joined&&R.joined[cid]))return "没有这份合约";if(R.joinPend)return "请先等上一位答应的拳手搬来";{const r=RG_ORDER.find(x=>RG_CID0[x]===cid);if(rgEd(G)>=2&&!(R.nc&&R.nc[r])&&R.champ[r]&&R.champ[r].state!=="won")return "她正在卫冕地区冠军 · 先赢下这次的奖杯";}
    if(this.joinRooms(G)>=dormRooms(G))return `房间已满（${dormRooms(G)} 间） · 请先升级宿舍`;if(G.cash<RG_JOIN_FEE)return `钱不够 · 签约费 ${fmt(RG_JOIN_FEE)}`;return "";},
  joinAccept(G,cid){const why=this.joinOk(G,cid);if(why){toast(why);return;}const R=G.region;G.cash-=RG_JOIN_FEE;R.offers=R.offers.filter(x=>x!==cid);R.joinPend={cid,abs:gameWeek(G)+1};
    G.log=G.log||[];G.log.push(`签约：${G.F[cid]?G.F[cid].name:cid} · 签约费 ${fmt(RG_JOIN_FEE)} · 下周搬来`);toast(`已签约 · ${G.F[cid]?G.F[cid].name:""}下周搬来`);},
  joinApply(G,cid){if(G.region.joined&&G.region.joined[cid])return; /* v1.91.35: never twice */const R=G.region,r=RG_ORDER.find(x=>RG_CID0[x]===cid),f=G.F[cid]||this.champFighter(G,r),pair=G.F[RG_CH[r].pair],now=gameWeek(G);
    f.camp="player";f.canon=true;f.met=true;f.div=(pair&&(pair.div==="A"||pair.div==="B"))?pair.div:"A";
    f.lvl=Math.max(10,(f.rgSkLv||f.lvl||14)-RG_JOIN_LVDROP);if(f.rgLow){for(const k in f.a)f.a[k]-=RG_CH1.t;delete f.rgLow;} /* v1.91.559: the first champion joins as strong as the others would */for(const k in f.a)f.a[k]=Math.round(Math.min(20,f.a[k])*RG_JOIN_STAT*10)/10;f.vet=0; /* v1.91.45 (Man): she has to be rebuilt — level −5, stats ×0.9, ring craft stays behind */
    f.spv=2;f.xp=0;f.wage=RG_JOIN_WAGE;f.fee=0;f.potential=20;f.fatigue=0;f.injury=0;f.morale=80;f.trust=Math.max(f.trust||0,50);
    f.bond=Math.max(f.bond||0,Math.max(30,rgBondOf(R.meet[cid])));f.joinAbs=now;f.lastTouch=absWeek(G);delete f.rgKey;delete f.rgT;delete f.rgSty;
    G.rank=G.rank||{A:{},B:{}};G.rank[f.div]=G.rank[f.div]||{};if(!G.rank[f.div][f.id])G.rank[f.div][f.id]={pts:0,w:0,l:0,d:0};
    (R.joined=R.joined||{})[cid]=now;this.joinSkills(G);
    /* v1.91.39 (Man): she arrives with her skills already learned along her own line, like a fighter who has been building for years — the player can look and reset */
    this.autoLearn(G,cid);delete f.rgSkLv;if(typeof syncFighterAges==="function")syncFighterAges(G);
    G.log=G.log||[];G.log.push(`${f.name}加入诗里猜拳馆 · Lv.${f.lvl} · 技能点 ${f.sp}`);},
  joinSteps(G,cid){const r=RG_ORDER.find(x=>RG_CID0[x]===cid),J=RG_JOIN[cid],pid=RG_CH[r].pair,pf=G.F[pid],top=typeof rgTopGirl==="function"?rgTopGirl(G):null;
    const S=[...J.leave,{n:"nar",t:"本周，诗里猜拳馆有新成员加入"},...J.arrive];
    if(pf&&pf.camp==="player")S.push({n:pid,f:"happy",l:"casual",t:J.pair},{n:cid,f:"happy",l:"casual",t:J.pairBack});
    else S.push({n:"coach",t:`走廊尽头的房间空着，${RG[r].champ}就住那间，晚饭六点整，迟到就没菜了`});
    if(top&&top.id!==pid)S.push({n:top.id,f:"pout",l:"casual",t:rgJeal(top.id,RG[r].champ)});
    S.push({n:"nar",t:`${RG[r].champ}加入拳馆 · 可在四地区冠军赛画面训练、出赛、相处 · 获得技能点，同流派搭档：${pf?pf.name:"同流派搭档"}`});return S;},
  /* romance: one-love or two-timing, never the harem team */
  isLovC(G,cid){const L=G.region&&G.region.lov;return !!(L&&L[cid]!=null);},
  confDue(G){const R=G.region,J=R.joined||{},now=gameWeek(G);R.confN=R.confN||{};R.confNo=R.confNo||{};
    for(const cid of Object.keys(J)){const f=G.F[cid];if(!f||platonic(G,cid)||leanOf(G,cid)<0||isPact(G,cid)||f.camp!=="player"||this.isLovC(G,cid)||(R.ex&&R.ex[cid]!=null)||isAway(G,cid))continue;
      if((f.bond||0)<75||now-(J[cid]||now)<6||(R.confN[cid]||0)>=3||noCnt(G,cid)>=LOVE_ASK_MAX)continue;if(R.confNo[cid]!=null&&now-R.confNo[cid]<13)continue;return cid;}return null;},
  confSteps(G,cid){const J=RG_JOIN[cid],R=G.region,two=partners(G).length>0||Object.keys(R.lov||{}).some(k=>k!==cid);R.confN[cid]=(R.confN[cid]||0)+1;
    const warn=two?[{n:"nar",t:"你已经有恋人了，答应就会变成脚踏多船……地区冠军不能加入后宫"}]:[];
    return [...J.conf(G),...warn,{n:"nar",t:"她在等你回答",choice:[
      {t:two?"“我也喜欢你”（脚踏多船）":"“我也喜欢你”",fx:G2=>REGION.takeC(G2,cid),then:[{n:cid,f:"happy",l:"casual",t:J.yes(G)}]},
      {t:"“先维持现在这样吧”",fx:G2=>{G2.region.confNo[cid]=gameWeek(G2);add(G2,cid,"trust",3);befriend(G2,cid);},then:[{n:cid,f:"sad",l:"casual",t:J.no}]},...(typeof pactOpt==="function"&&PACT_TURN[cid]?[pactOpt(G,cid)]:[])]}];}, /* v1.91.68: counts toward the one love rule (3 asks → steps back → reaches out once) */
  takeC(G,cid){const R=G.region,now=gameWeek(G);R.lov=R.lov||{};const P=[...partners(G),...Object.keys(R.lov).filter(k=>k!==cid&&G.F[k])];R.lov[cid]=now;if(P.length&&G.mono)delete G.mono;if(R.ex)delete R.ex[cid];const f=G.F[cid];if(f)f.morale=Math.min(100,(f.morale||0)+15);
    if(P.length){const top=P.map(k=>G.F[k]).filter(Boolean).sort((a,b)=>((b.bond||0)+(b.bondX||0))-((a.bond||0)+(a.bondX||0)))[0];if(top)R.twoQ={id:top.id,cid,abs:now+3};}
    G.log=G.log||[];G.log.push(`${f?f.name:cid} 与经理决定交往${P.length?" （脚踏多船）":""}`);},
  breakC(G,cid){const R=G.region,f=G.F[cid];if(!this.isLovC(G,cid))return;delete R.lov[cid];(R.ex=R.ex||{})[cid]=gameWeek(G);if(R.twoQ&&R.twoQ.cid===cid)delete R.twoQ;if(f)add(G,cid,"bond",-35);},
  hangC(G,cid){const f=G.F[cid];if(!f||G.freeUsed||isAway(G,cid))return;if(typeof hospDue==="function"&&hospDue(G,cid)){const st=hospScene(G,cid);save();playScene(st,()=>{save();render();},{bg:"hospital",look:"casual"});return;}const J=RG_JOIN[cid],R=G.region;R.hangI=R.hangI||{};const i=R.hangI[cid]||0,lov=this.isLovC(G,cid);
    R.hangF=R.hangF||{};const H=[...J.hang,...(RG_HANG2[cid]||[])],A=RG_AGAIN[cid]||J.hang;if(R.hangF[cid]==null)R.hangF[cid]=Math.min(Math.ceil(i/(lov?2:1)),J.hang.length);
    let P;if(lov&&i%2===1){const V=typeof RG_LOVE_MORE!=="undefined"&&RG_LOVE_MORE[cid]||[],k=(i-1)/2%(V.length+1);P=k?hangScene(cid,V[k-1],5):J.love;}else if(R.hangF[cid]<H.length)P=H[R.hangF[cid]++];else{R.hangAI=R.hangAI||{};P=A[(R.hangAI[cid]=(R.hangAI[cid]||0)+1)%A.length];}R.hangI[cid]=i+1;G.freeUsed=true;f.hangWk=G.week;
    const S=P.map(x=>x.choice?{...x,choice:x.choice.map(o=>({t:o.t,fx:G2=>{add(G2,cid,"bond",o.b);add(G2,cid,"morale",3);},then:o.then}))}:{...x});
    if(!S.some(x=>x.choice))S.push({fx:G2=>{add(G2,cid,"bond",5);add(G2,cid,"morale",3);}});
    save();playScene(S,()=>{save();render();},{bg:"camp",look:"casual"});},
  /* v1.91.30 (Man): contracts show where every contract shows (camp › trainers & fighters); the champions who moved in live in the Characters tab */
  joinCard(G){const R=G.region;return R&&R.joinPend&&G.F[R.joinPend.cid]?`<section class="px card rg-join"><p class="meta">${rgPx("home")}${esc(G.F[R.joinPend.cid].name)}正在搬来 · 下周到拳馆</p></section>`:"";},
  recruitHTML(G){const R=G.region,offers=(R&&R.offers||[]).filter(cid=>G.F[cid]);if(!offers.length)return "";
    return `<section class="px card recruit rg-recruit"><h3><span class="newb">NEW!</span> 地区冠军想加入拳馆</h3>${offers.map(cid=>{const f=G.F[cid],r=RG_ORDER.find(x=>RG_CID0[x]===cid),T=RG_TRAIT[cid],why=this.joinOk(G,cid);
      return `<div class="rcard"><button class="rface" data-act="fighter" data-id="${cid}" aria-label="查看资料：${esc(f.name)}"><img src="${faceSrc(cid,"happy")}" alt=""></button>
       <div class="rinfo"><b>${esc(f.name)} <small>冠军：${esc(RG[r].name)}</small></b><span class="meta">特质 <b class="goldt">${esc(T.name)}</b> · ${esc(T.desc)}</span><span class="meta">签约费 ${fmt(RG_JOIN_FEE)} · 工资 ${fmt(RG_JOIN_WAGE)}/周 · 房间 ${this.joinRooms(G)}/${dormRooms(G)}</span>${why?`<span class="meta redt">${esc(why)}</span>`:""}</div>
       <div class="rbtns"><button class="btn sm" data-act="fighter" data-id="${cid}">查看资料</button><button class="btn sm gold" data-act="rgjoin" data-v="${cid}" ${why?"disabled":""}>签约</button></div></div>`;}).join("")}
     <p class="meta">刚转馆，身体还没适应 · 抵达时等级 −5，能力略降，要在我们拳馆继续培养（潜能和特质完整保留） · 不回复也可以，合约会一直等着</p></section>`;},
  /* the camp-wide side of each champion's trait, once a week */
  joinPerks(G){const J=(G.region&&G.region.joined)||{},mine=roster(G);
    for(const cid of Object.keys(J)){const f=G.F[cid];if(!f||f.camp!=="player"||isAway(G,cid))continue;
      if(cid==="baibua")for(const x of mine)if(x.id!==cid){const cap=stCap(x);for(const k of ["elbow","counter"])if(x.a[k]<17)x.a[k]=Math.min(cap,Math.round((x.a[k]+.04)*100)/100);} /* she teaches the ones still learning */
      if(cid==="tabtim")for(const x of mine)x.morale=Math.min(100,(x.morale||0)+2);
      if(cid==="alicia"){const v=Math.round((1500+Math.min(G.rep||0,60)*60)/100)*100;G.cash+=v;G.rep=Math.round(((G.rep||0)+.05)*100)/100;G.log=G.log||[];G.log.push(`艾丽西亚直播拳馆训练 · 广告收入 ${fmt(v)}`);}
      if(cid==="chaba")for(const x of mine)if(x.injury>0)x.injury=Math.max(0,x.injury-1);}},

});
if(typeof ACT!=="undefined")Object.assign(ACT,{
  rgjoin:d=>{REGION.joinAccept(G,d.v);save();render();},
  rghang:d=>REGION.hangC(G,d.v),
  rgbreak:d=>{if(!REGION.isLovC(G,d.v))return;UI.modal={type:"rgbreak",cid:d.v};render();},
  rgbreakgo:d=>{const cid=d.v,J=RG_JOIN[cid];UI.modal=null;if(!REGION.isLovC(G,cid))return;REGION.breakC(G,cid);
    playScene([{n:cid,f:"sad",l:"casual",t:J.bye},{n:"nar",t:`${G.F[cid].name}和经理分手了 · 她仍留在拳馆`}],()=>{save();render();},{bg:"camp_night",look:"casual"});},
});
if(typeof XMODAL!=="undefined")XMODAL.rgbreak=m=>({body:`<h2>要跟她分手吗：${esc(G.F[m.cid].name)}</h2><p>亲密度会大幅下降 · 她仍留在拳馆，但不会再告白</p><div class="mfoot"><button class="btn" data-act="closeModal">现在不要</button><button class="btn primary" data-act="rgbreakgo" data-v="${m.cid}">分手</button></div>`,foot:false});
/* ---------- v1.91.34 the Four Regions every 3 years (Man) ----------
   · a new edition opens 3 years after the last one began (the first needs its underground final won), never mid-trip or mid-series
   · province champions are decided by the bots: a 4-woman bracket per province (last edition's holder + 3 challengers), real quick fights — whoever wins holds the belt, each with her own history
   · a regional champion still at her own camp returns stronger; one who moved in to Sirichai is replaced by a new champion (a bracket of the four province runners-up)
   · regional champion data is swapped into the shared tables (RG / RG_CID / champId / RG_CH) per save by rgApply */
const RG_LOOP={wk:156,rest:26,eb:.2,cb:.3,nb:.15,cap:3};
const RG_CH0={...RG_CH};
const RG_FN=["朵伦","珮瓦","宽采","妮鲁蓬","安潘","容娜帕","占彭","布萨芭","兰端","芭凯","木达","通寇","琵昆","嘉珑","丽拉瓦迪","格娇","赛迈","南康","娇达","白黛","玛芭兰","柚子","波攀","占芭","莲雾","帕佳容","蕾莱","巴丽查","本雅","安婵","达拉","拉黛莉","芬法","普颂","怡胡","嘉拉吉","索彤","暖婵"];
const RG_PRE=["索·","席·","鲁·"];
const RG_PL={chiangrai:["清盛","堆东","湄占"],nan:["博县","博格勒","永沙"],uttaradit:["腊黎","他巴","披猜"],lampang:["高卡","节洪","特恩"],
 udon:["衮帕瓦比","班清","农汉"],khonkaen:["普旺","春佩","南蓬"],buriram:["囊隆","巴空猜","南拜玛"],ubon:["披汶","空尖","瓦林"],
 lopburi:["班米","他翁","科桑隆"],suphan:["乌通","双披侬","挽巴玛"],phetchaburi:["七岩","班腊","他扬"],chanthaburi:["他迈","坤隆","廉信"],
 chumphon:["朗双","北南","他赛"],surat:["敦萨","苏梅岛","蓬频"],nakhonsi:["北帕南","童颂","卡侬"],songkhla:["沙廷帕","拉诺","乍那"]};
const RG_FN_EN=["Daoruang", "Praewa", "Khwanjai", "Nilubon", "Amphan", "Rungnapha", "Janpen", "Butsaba", "Lamduan", "Prakai", "Mukda", "Thongkwao", "Phikun", "Kalong", "Leelawadee", "Ketkaew", "Saimai", "Namkhang", "Kaewta", "Baitoey", "Maprang", "Som-o", "Buaphan", "Champa", "Chomphu", "Phakakrong", "Rerai", "Parichat", "Bunga", "Anchan", "Dala", "Ratri", "Fueangfa", "Phutson", "Yihup", "Karaket", "Soithong", "Nuanchan"],RG_PRE_EN=["Sor.","Sit ","Luk "],RG_PL_EN={chiangrai: ["Chiang Saen", "Doi Tung", "Mae Chan"], "nan": ["Pua", "Bo Kluea", "Wiang Sa"], "uttaradit": ["Laplae", "Tha Pla", "Phichai"], "lampang": ["Ko Kha", "Chae Hom", "Thoen"], "udon": ["Kumphawapi", "Ban Chiang", "Nong Han"], "khonkaen": ["Phu Wiang", "Chum Phae", "Nam Phong"], "buriram": ["Nang Rong", "Prakhon Chai", "Lam Plai Mat"], "ubon": ["Phibun", "Khong Chiam", "Warin"], "lopburi": ["Ban Mi", "Tha Wung", "Khok Samrong"], "suphan": ["U Thong", "Song Phi Nong", "Bang Pla Ma"], "phetchaburi": ["Cha-am", "Ban Lat", "Tha Yang"], "chanthaburi": ["Tha Mai", "Khlung", "Laem Sing"], "chumphon": ["Lang Suan", "Pak Nam", "Tha Sae"], "surat": ["Don Sak", "Ko Samui", "Phunphin"], "nakhonsi": ["Pak Phanang", "Thung Song", "Khanom"], "songkhla": ["Sathing Phra", "Ranot", "Chana"]};
const RG_TR=["农家女儿，在谷仓里踢稻谷袋练腿","原本是学校田径队，十六岁转练泰拳","爸爸是庙会拳赛裁判，从懂事起就在看比赛",
 "每晚在拳场前卖丸子，直到拳馆老板邀她上台试试","为了供两个弟妹读书而打拳","前府代表队跆拳道选手，踢得重，但距离还抓不稳",
 "每天早上跑三百级寺庙台阶","白天开车送货，晚上练拳","老一辈拳师的孙女，戴着外公的蒙空上台",
 "首战第一回合就被击倒，之后再也没被击倒过","护理系学生，休学半年来挑战腰带","跟打同量级的双胞胎姐姐一起练",
 "每天直播练拳，固定观众有五十人","被拳馆收留前，靠手机影片学拳","工厂大夜班下班后，早上去练拳","曾是前任地区冠军的陪练"];
const RG_NK={north:["兰纳肘击女王","山中花豹","腊黎双刀"],isan:["伊善踢击风暴","古拉平原女王","重拳金丝"],
 central:["湄南河女王","佛丕之钻","华富里金猴"],south:["安达曼巨浪","南海之鹰","苏梅岛风暴"]};
const RG_NFX={north:{name:"群山之肘",desc:"反击几率提高 4% · 肘威力提高 10%",fx:{ctr:.04,dmg:{elbow:.1}}},isan:{name:"开原之踢",desc:"腿命中 +3% · 腿威力 +8%",fx:{hit:{kick:.03},dmg:{kick:.08}}},
 central:{name:"湄南河之拳",desc:"拳威力 +10% · 内围防守提升",fx:{dmg:{punch:.1},clDef:1}},south:{name:"拍岸之浪",desc:"闪避 +1.5% · 体力恢复快 10%",fx:{evade:.015,regen:.1}}};
/* a returning champion writes again */
const RG_RET={baibua:"经理您好\n\n四地区冠军赛又轮回来了，我还是北部冠军哦\n\n这三年我每天早上练肘，一天都没断过，这次我不会轻易让的\n\n在清迈等您\n— 拜布",
 tabtim:"经理！\n\n塔婷回来啦！伊善的奖杯还在呵叻哦，想要的人自己来拿\n\n这三年我踢倒好多棵香蕉树了，哈哈，来瞧瞧吧\n\n— 塔婷",
 alicia:"致经理\n\n中部的奖杯还是我的，不用惊讶\n\n过去三年我练拳时一次镜头都没开过，这次不是内容素材。Bring your best.\n\n— Alicia",
 chaba:"经理\n\n奖杯还在普吉\n\n练了三年，没停\n\n来吧\n— 查芭"};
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
      letter:`诗里猜拳馆经理 您好

我是${nm}（${RG0[r].name}新冠军），听说贵馆已经集齐四府腰带

前任冠军搬去了贵馆，我想知道她选得对不对

我等着您：${H0.venue}\n— ${nm}`,
      again:`经理

奖杯还在我这里，准备好了就再派拳手来吧

— ${nm}`,wait:`没关系，先把伤养好 — ${nm}`,
      pre:[n=>`${n}……贵馆每一场的录影我都看过，今天没有什么能让我惊讶`,n=>`这一场我换了战术，跟得上就跟吧`,n=>`最后一场，看谁更想要奖杯`],
      win:["谢谢你跟我打，下一场我不会再失误","还没结束","…"],lose:["果然名不虚传","最后一场我不会轻易让的","…"],
      lost:()=>[S("奖杯还在我这里……不过你们拳馆让我得练得更勤了"),{n:"coach",t:"还没结束呢，等下一封挑战信吧"}],
      cup:(G2,J)=>this.genCup(G2,r,J),night:()=>[]};},
  genCup(G2,r,J){const R=G2.region,me=G2.F[R.champ[r].fid],ed=rgEd(G2),n=(R.hall||[]).filter(h=>h.k==="cup"&&h.r===r).length+1,top=typeof rgTopGirl==="function"?rgTopGirl(G2):null;
    const who=this.spk(r,"happy","fight");
    return [{n:"nar",t:`最后一回合铃声响起，裁判举起手来，${me?me.name:""}`},{n:"nar",t:`${RG_TITLE[r]} 第${ed}届 · ${J.w}-${J.l}`},
      {n:"npc",who:"主持人",img:"gala_mc_hype",t:`各位观众！地区之王奖杯，${RG0[r].name} 第${ed}届的得主是…… ${me?me.name:""}，来自诗里猜拳馆！`},
      {...who,t:R.nc&&R.nc[r]?"恭喜，诗里猜拳馆的实力果然名不虚传":"……又输了，不过这次我走得比以前更远，恭喜你们"},
      ...(top?[{n:top.id,f:"happy",l:"fight",t:"太厉害了！我们拳馆又多一座奖杯！"}]:[]),
      {n:"coach",t:`这个地区的奖杯，我们拳馆已经第${n}座了……猜爷爷大概都不敢相信自己的眼睛`}];},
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
  oppName(G,dest){const P=G.region&&G.region.pc&&G.region.pc[dest];return P?rgNm(P,dest):RG_OPP[dest]||"府冠军";},
  mtxt(x){return x.m==="ko"?`提前获胜（回合 ${x.rd})`:"点数胜";},
  histHTML(P,dest,title){const L=[`年龄 ${P.age} 岁 · ${RG_TR[P.tr%RG_TR.length]}`,
      ...P.path.map((x,i)=>`${i?"决赛":"半决赛"}: ${rgNm(x.o,x.o.home||dest)} · ${this.mtxt(x)}`),
      P.reign>1?`成功卫冕 · 第${P.reign}任`:P.prev?`击败前冠军 ${rgNm(P.prev,dest)}`:""].filter(Boolean);
    return `<details class="rg-hist"><summary>${esc(title)}</summary>${L.map(t=>`<p class="meta">${esc(t)}</p>`).join("")}</details>`;},
  /* when the next edition opens (shown once this one is done) */
  nextEdTxt(G){const R=G.region,ed=rgEd(G),done=ed===1?(R.final&&R.final.won?(R.final.wonAbs||gameWeek(G)):null):R.edDone;if(done==null)return "";
    const abs=Math.max((R.startAbs||0)+RG_LOOP.wk,done+RG_LOOP.rest),y=Math.floor((abs-1)/52)+1,w=((abs-1)%52)+1;return ` · 下一届：第${y}年 第${w}周`;},
  loopWeekly(G){const R=G.region,now=gameWeek(G),ed=rgEd(G);
    if(ed===1&&!(R.final&&R.final.won))return;
    const doneAbs=ed===1?(R.final.wonAbs||now):R.edDone;
    if(ed>=2&&(R.cups||[]).length>=4&&!R.edDone){R.edDone=now;G.rep+=2;(R.hall=R.hall||[]).push({k:"ed",ed,season:G.season||1});G.log=G.log||[];G.log.push(`四地区冠军赛 第${ed}届：集齐 4 座奖杯 · 名望 +2`);}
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
    const lines=RG_ORDER.map(r=>{const N=R.nc[r];return N?`${RG0[r].name}: ${rgNm(N,N.home)} "${RG_NK[r][N.nk%3]}" 新冠军（${RG0[r].champ}已转到诗里猜拳馆）`:`${RG0[r].name}: ${RG0[r].champ} 原冠军，变得更强了`;}).join("\n");
    addMail(G,{kind:"letter",tone:"naka",from:"那伽能量饮料",title:`邀请函：四地区冠军赛 第${ed}届`,
      body:`诗里猜拳馆经理 您好

四地区冠军赛 第${ed}届 开幕 · 全部 16 条府腰带都由各府预选赛重新决定，胜者就是等着贵馆的新任府冠军

地区冠军
${lines}

集齐四府腰带，再像以前一样挑战奖杯`});
    G.log=G.log||[];G.log.push(`四地区冠军赛 第${ed}届 开始了`);},
});
if(typeof G!=="undefined"&&G&&G.region)REGION.flush(G);
/* v1.91.60 (Man): the closing ceremony's climax is a real cutscene — the hooded Ladda takes the four regional champions apart one by one on the ring (sprites, specials, effects), then the dialogue picks up */
const RG_SHOW=[
 {cid:"baibua",steps:[[200,"cap","拜布第一个上台，抬肘摆出他绍流架势"],[900,"sp","A","baibua_special","莲开反肘"],[2400,"play","miss","A","elbow"],[2500,"cap","拉达偏头闪开，肘只擦过下巴几毫米"],
   [3100,"sp","B","nl_ladda_sp_superman","毒蛇突袭"],[4500,"play","ko","B","punch"],[4600,"cap","拜布倒在擂台中央，来不及举起防守"]],end:6200},
 {cid:"tabtim",steps:[[200,"cap","塔婷跳过围绳冲进来，不等任何人阻止"],[800,"sp","A","tabtim_special","红宝石飞踢"],[2300,"play","miss","A","kick"],[2400,"cap","拉达在腿完全伸直前就踏进踢击底下"],
   [3000,"sp","B","nl_ladda_sp_headkick","踢后颈"],[4400,"play","ko","B","kick"],[4500,"cap","塔婷在空中翻了一圈，摔倒在擂台角落"]],end:6000},
 {cid:"alicia",steps:[[200,"cap","艾丽西亚举高防守，没有一台相机敢按快门"],[800,"sp","A","alicia_special","公主上勾拳"],[2300,"play","miss","A","punch"],[2700,"play","miss","A","punch"],[3000,"cap","拉达低头躲过每一拳，然后消失在她背后"],
   [3600,"play","takedown","B","punch"],[4500,"play","tap","B","punch"],[4700,"cap","从背后绞住猎物……艾丽西亚五秒内就拍地认输"]],end:6300},
 {cid:"chaba",steps:[[200,"cap","查芭攻了进来，一步都不退"],[700,"play","hit","A","punch"],[1100,"play","hit","A","punch"],[1500,"play","hit","A","elbow"],[1700,"cap","拉达任她打了三拳，退到背贴着围绳……"],
   [2600,"sp","B","nl_ladda_sp_superman","毒蛇突袭"],[3900,"play","takedown","B","punch"],[4400,"play","gnp","B","punch"],[4800,"play","gnp","B","punch"],[5200,"play","ko","B","punch"],[5300,"cap","……然后借着那股力，把查芭拉倒在地"]],end:6800}];
Object.assign(REGION,{
  playClose(done){if(G.region){delete G.region.closeDare;delete G.region.closeFace;}const S=rgClose(G),i=S.findIndex(x=>x&&x.cut==="ladda"),a=i<0?S:S.slice(0,i+1),b=i<0?[]:S.slice(i+1),opt={bg:"closing_ceremony",look:"fight"}; /* v1.91.74 (Man): tense faces — the casual art has no shocked/sad face, the ring gear does */
    playScene(a,()=>{if(i<0){done();return;}this.laddaShow(()=>playScene(b,done,opt));},opt);},
  laddaShow(done){if(typeof document==="undefined"||typeof FS==="undefined"){done();return;}
    const old=document.getElementById("rg-show");if(old)old.remove();
    const el=document.createElement("div");el.id="rg-show";el.className="rg-show";
    el.innerHTML=`<div class="rgs-in"><canvas width="960" height="540"></canvas><div class="rgs-cap"></div><button class="btn sm rgs-skip">跳过场景 ▸</button></div>`;document.body.appendChild(el);
    const cv=el.querySelector("canvas"),cap=el.querySelector(".rgs-cap"),T=[];let fin=false;
    const L={id:"nl_ladda_show",name:"拉达",sprite:"nl_ladda_hood",canon:false,color:"#3ddc84"};
    const end=()=>{if(fin)return;fin=true;T.forEach(clearTimeout);LOOPS.delete&&LOOPS.delete(FS.render);el.remove();FS.cv=null;done();};
    el.querySelector(".rgs-skip").onclick=()=>{AU.sfx&&AU.sfx("ui");end();};
    const champ=cid=>{const f=G.F[cid];return f?{...f,camp:f.camp==="player"?"rival":f.camp}:{id:cid,name:cid,canon:true};};
    ["nl_ladda_sp_superman","nl_ladda_sp_headkick"].forEach(n=>img(n+".webp"));
    let at=300;
    RG_SHOW.forEach((B,bi)=>{const t0=at;
      T.push(setTimeout(()=>{FS.init(cv,"bg_closing_ceremony.webp",champ(B.cid),L);FS.A.x=FS.A.base=330;FS.B.x=FS.B.base=630;if(bi===0){LOOPS.add(FS.render);startLoops();}AU.sfx&&AU.sfx("bell");},t0));
      B.steps.forEach(st=>T.push(setTimeout(()=>{const now=performance.now();
        if(st[1]==="cap")cap.textContent=st[2];
        else if(st[1]==="sp"){FS.special({side:st[2],mv:{img:st[3],noHit:st[2]==="A"}, /* v1.91.63: the champions' specials miss Ladda — no impact burst on her */name:st[4],head:st[2]==="B"?"拉达":RG[RG_ORDER.find(r=>RG_CID0[r]===B.cid)].champ},0,now);AU.sfx&&AU.sfx(st[2]==="B"?"kd":"elbow");}
        else if(st[1]==="play"){FS.play({ev:st[2],side:st[3],w:st[4],crit:true},now);AU.sfx&&AU.sfx(st[2]==="miss"?"miss":st[2]==="ko"?"kd":st[4]||"punch");}},t0+st[0])));
      at+=B.end;});
    T.push(setTimeout(()=>{const now=performance.now();FS.init(cv,"bg_closing_ceremony.webp",champ("chaba"),L);FS.A.ko=true;FS.A.down=now-2000;FS.B.win=true;FS.B.anim="win";FS.B.x=FS.B.base=560;cap.textContent="拉达独自站在擂台中央，黑色帽兜一次都没有滑落";},at));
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
 const AL_BODY1=(G,D)=>[{n:"nar",t:`艾丽西亚跟到了临时训练场，地点在${D.name}，她把镜头架在房间角落，没找任何人聊天`},
  A("pout","影片系列《与诗里猜拳馆走四府》，我要拍给观众看这间拳馆怎么对待女拳手，照实拍，不剪接"),
  {n:"nar",t:"镜头拍了一整个下午，丹师傅一个一个帮忙缠手带，经理坐着记录每位拳手的伤势，没有任何人被要求对镜头笑"},
  A("sad","……没有一个人被要求笑",{choice:[
   {t:"“继续拍吧，什么都不用剪掉”",fx:G2=>rgMeet(G2,"alicia",2),then:[A("flustered","……我说了不剪接，不用再强调")]},
   {t:"递给她一瓶水",fx:G2=>rgMeet(G2,"alicia",1),then:[A("pout","我不是来作客的……不过谢谢")]}]}),
  A("pout","我现在还不下定论，影片的事还没完"),{fx:G2=>{G2.region.alClip=2;}}];
 for(const k of RG.central.prov){const _p=RG_PROV[k];if(!_p)continue;RG_PROV[k]=(G,D)=>{const o=_p(G,D),st=alSt(G);
   if(st===1)o.body=[...AL_BODY1(G,D),o.body[o.body.length-1]];
   else if(st===2)o.body.splice(o.body.length-1,0,A("pout","……别误会，影片的事我还没忘"));return o;};}
 /* the Suphan contract night: she came for Rin, not for you — and isn't ready to watch the full interview yet */
 {const _s=RG_TRIPX.suphan.steps;RG_TRIPX.suphan.steps=G=>{const S=_s(G);if(alSt(G)>=3)return S;
   const at=t=>S.findIndex(x=>x&&x.t===t);let i=at("抱歉这么晚来……可以借一下琳吗，一小时就好");
   if(i>=0){S.splice(i+1,0,A("pout","我不是来找你的，我是来找琳的"));i=at("朋友……已记录");
     if(i>=0)S.splice(i+1,0,{n:"rin",f:"happy",l:"casual",with:"alicia",t:"还有一件事，我有经理访谈的完整档案，十四分钟，如果你想看的话"},A("flustered","……今晚不要，我还没准备好在同一晚错两件事"));}
   else S.push(A("pout","……谢谢，不过影片的事，我还没忘哦"));return S;};}
 /* the backstage night: she won't call a camp she is angry with, so Mabelle does */
 {const X=RG_SIDE.central,_i=X.intro,_a=X.arrive,_n=X.noT;
  X.intro=(G,D)=>alSt(G)>=3?_i(G,D):[{n:"nar",t:"晚上十点，陌生号码传来语音讯息，跳到经理的手机上，背景闹哄哄的"},
   {n:"npc",who:"梅贝尔",t:`是诗里猜拳馆的经理吧！我是 Sportygal 的梅贝尔，今晚有迷你演唱会，地点在${D.name}，有一群私生饭从华富里就一直跟着艾丽西亚`},
   {n:"npc",who:"梅贝尔",t:"艾丽西亚因为那支蠢影片，不肯打给你们拳馆，可是保全只有两个人，所以我自己打了！"}];
  X.noT=G=>alSt(G)>=3?_n(G):[{n:"npc",who:"梅贝尔",t:"……好吧，我自己想办法"}];
  X.arrive=G=>{const S=_a(G);if(alSt(G)<3){const i=S.findIndex(x=>x&&x.n==="alicia"&&x.mk==="came");
    if(i>=0)S[i]={...S[i],t:"我答应过要见粉丝，没答应让人闯进化妆室！……经理？为什么会来，我明明对你们拳馆说过那种话"};}return S;};}
 /* a night out before she knows: not a date, one question */
 {const _d=REGION.dateLines;REGION.dateLines=function(cid,D,dest){if(cid!=="alicia"||alSt(G)>=3)return _d.call(this,cid,D,dest);
   return [{n:"nar",bg:"night_central",t:"艾丽西亚只回了一个字“好”，然后提早十分钟到了店里"},
    A("pout","这不是约会，我只有一个问题"),
    A("sad","如果你真的不是那样想，为什么从来没有出来说过什么",{choice:[
     {t:"“因为我不知道有这支影片，直到你拿给我看”",fx:G2=>rgMeet(G2,"alicia",1),then:[A("flustered","……完全不知道吗"),{n:"nar",t:"艾丽西亚沉默了很久，然后整晚都没再提起影片"}]},
     {t:"“说了你也不会信，所以想让你自己看”",fx:G2=>rgMeet(G2,"alicia",1),then:[A("pout","……我正在看，还没看完")]}]})];};}
 /* the reveal on Krit's day (when the backstage night came first): the same folder holds the editing order */
 {const _k=rgKritSteps;rgKritSteps=function(G){const S=_k(G);
   if(alSt(G)<3){let i=S.findIndex(x=>x&&x.mk==="read");if(i>=0)S.splice(i+1,0,
      {n:"npc",who:"敏",img:"mint_flustered",t:"还有……最后一页，吉先生跟剪接人员的对话，讲的是这间拳馆经理的访谈影片"},
      {n:"nar",t:"“剪到只剩六秒，签那伽联赛之前，艾丽西亚必须先跟那间拳馆疏远”"},
      A("sad","……害我对这间拳馆生气的那支影片，也是他做的"),A("sad","我用六秒就断定了你，明明这间拳馆的人为了帮我挡门流了血"));
     i=S.findIndex(x=>x&&x.fx&&!x.n&&!x.choice&&S.indexOf(x)===S.length-1);
     S.splice(i<0?S.length:i,0,A("flustered","……经理，影片的事对不起，我会在大家面前把它纠正过来"),
      {n:"nar",t:"那天晚上，艾丽西亚从哈努曼拳馆的训练室开直播，没有环形灯，没有脚本"},
      A("happy","各位，我之前凭一支六秒的影片谈过诗里猜拳馆，是我错了，完整影片贴在这场直播下面……就这样，我回去练拳了"),
      {fx:G2=>{G2.region.alClip=3;}});}
   else if(G.region.alClip===3){const i=S.findIndex(x=>x&&x.mk==="fired");if(i>=0)S.splice(i,0,A("angry","剪影片抹黑这间拳馆还不够，还把我的行程卖掉"));}
   return S;};}
}
/* the reveal on its own: two Central provinces in and the backstage night hasn't come — Mint finds the editing order and the full interview */
function rgClipDue(G){const R=G.region;return !!R&&R.alClip===2&&!R.trip&&rgProvN(G,"central")>=2&&!rgKritDue(G);}
function rgClipSteps(G){const A=rgLine("alicia");return [
 {n:"nar",bg:"camp_day",show:[{id:"npc:mint_flustered"}],t:"星期四傍晚，一位薄荷绿头发的女生躲在拳馆围栏的柱子后面，把平板抱在胸前，一点一点探出头来看"},
 {n:"npc",who:"敏",img:"mint_flustered",t:"不、不好意思！我是敏，Sportygal 的经理，我在团体的云端资料夹里发现了一些东西……跟这间拳馆有关"},
 {n:"npc",who:"敏",img:"mint",t:"这是这间拳馆经理的完整访谈影片，十四分钟，还有这个……是吉先生跟那伽行销部的对话"},
 {n:"nar",t:"对话里的讯息很短：“剪到只剩六秒，签那伽联赛之前，艾丽西亚必须先跟那间拳馆疏远”"},
 {n:"coach",t:"……剪影片让孩子们互相讨厌，就为了卖合约"},
 {n:"nar",t:"你传讯息给艾丽西亚，半小时后她到了拳馆，还穿着训练服，手带也没拆"},
 {n:"nar",show:[{id:"alicia",l:"casual"},{id:"npc:mint"}],t:"艾丽西亚用敏的平板看完整影片，十四分钟都站着没坐下，直到那句她以前只听过一半的话"},
 {n:"nar",t:"“大家常说女拳手能卖是靠脸……根本不是，说这种话的人从来没看过她们练拳”"},
 A("sad","……让我生气的那六秒，原来在一句替我们所有人说话的话里"),
 A("sad","我老是说别人用一张照片就断定我……然后我也对你做了同样的事",{choice:[
  {t:"“没关系，你生气是因为你爱女子泰拳”",fx:G2=>rgMeet(G2,"alicia",3),then:[A("flustered","……不要这么快就对我好，我都还没道歉呢")]},
  {t:"“吉先生的事，接下来怎么办”",fx:G2=>rgMeet(G2,"alicia",2),then:[A("angry","我要先把证据收齐，然后在大家面前处理，不是只在对话里")]}]}),
 A("flustered","对不起，诗里猜拳馆的经理……真的很对不起"),
 {n:"nar",t:"那天晚上，艾丽西亚从哈努曼拳馆的训练室开直播，没有环形灯，没有脚本，没有工作人员"},
 A("happy","各位，几个星期前，我凭一支六秒的影片谈了诗里猜拳馆，是我错了，完整影片贴在这场直播下面"),
 A("happy","如果我希望大家别再用一张照片断定女拳手，我自己也得停止……就这样，我回去练拳了"),
 {n:"nar",t:"直播只有四分钟，转发数比所有有脚本的直播加起来还多"},
 {n:"npc",who:"敏",img:"mint",t:"我、我已经转发三次了……"},
 {fx:G2=>{G2.region.alClip=3;rgMeet(G2,"alicia",2);}}];}

/* Baibua: soft voice, no step back — a Naka crew wants a "poor little camp" sob clip from one of ours */
RG_TRIPX.nan={bg:"fair",steps:G=>{const B=rgLine("baibua"),t=rgTopGirl(G),k=rgInT(G,"kati")?"kati":(t&&t.id)||null,who=k?G.F[k].name:"一个小拳馆的孩子";return [
 {n:"nar",t:`回饭店前，难府拳场前的广场上有那伽能量饮料的绿金色摊位，工作人员拿着镜头直直走向${who}`},
 {n:"npc",who:"那伽工作人员",t:"小妹妹，方便做个简短访问吗，讲讲从零打拼的穷拳馆，可以稍微哭一下吗，这类影片点阅很高"},
 ...(k?[{n:k,f:"surprised",l:"casual",t:k==="kati"?"咦……我没有……":"……咦"}]:[]),
 {n:"nar",show:[{id:"baibua",l:"casual"}],t:"还没人来得及回答，拜布就走过来站在中间，个子比工作人员矮半个头"},
 B("flustered","不好意思……真的很不好意思，可是她不愿意，可以先把镜头放下来吗"),
 {n:"npc",who:"那伽工作人员",t:"拜布小姐，那伽是这场大赛的赞助商哦，只要五分钟——"},
 {n:"nar",t:"拜布浅浅一笑，伸手按下镜头侧边的按钮，抽出记忆卡，有礼貌地放在工作人员的手心"},
 B("happy","再说一次不好意思……小拳馆不是穷，只是人少"),
 {n:"nar",t:`工作人员目瞪口呆，拜布双手合十行了个礼，然后牵着${who}若无其事地走回拳馆这边`},
 ...(k==="kati"?[{n:"kati",f:"happy",l:"casual",with:"baibua",t:"拜布……刚刚你超帅的"}]:[]),
 B("flustered","……我的腿到现在还在抖，不要跟别人说哦",{choice:[
  {t:"“个子小小的，却一步也没退呢”",fx:G2=>rgMeet(G2,"baibua",3),then:[B("flustered","……在擂台上我也不退，下来以后才发现自己在怕")]},
  {t:`“谢谢你保护了${who}”`,fx:G2=>{rgMeet(G2,"baibua",2);if(k)add(G2,k,"bond",1);},then:[B("happy","诗里猜拳馆的人都会互相帮忙……今晚就让我当其中一个吧，一晚就好")]}]}),
 {n:"coach",t:"这孩子说话小声，但从来没说错过场合"}];}};

/* Tabtim × Fah: two loud mouths, two kinds of funny — they meet over the hottest dipping sauce in Khon Kaen */
RG_PAIR.khonkaen="fah";
RG_TRIPX.khonkaen={bg:"night_isan",steps:G=>{const T=rgLine("tabtim");return rgInT(G,"fah")?[
 {n:"nar",t:"那晚在孔敬，塔婷拉着全馆去根那空湖边的泰式烤肉锅店，占了店里最长的桌子"},
 T("happy","能吃辣的来这边！塔婷自己捣的沾酱，三十根辣椒！"),
 {n:"fah",f:"happy",l:"casual",t:"三十？珐吃四十根都没问题！拿来！"},
 {n:"nar",t:"十分钟后，两个人眼泪流个不停，可是谁都不肯先放下汤匙"},
 T("happy","哈哈，珐好厉害！跟塔婷比辣比到流眼泪还在顶嘴的人，塔婷就当她是朋友",{with:"fah"}),
 {n:"fah",f:"flustered",l:"casual",with:"tabtim",t:"珐才没有哭！……不过当朋友可以，塔婷姐说话直，珐喜欢直来直往的人"},
 T("happy","我也喜欢嘴硬但心地好的人，哈哈",{choice:[
  {t:"递冰粉红奶给她们俩",fx:G2=>{rgMeet(G2,"tabtim",2);add(G2,"fah","bond",1);},then:[{n:"nar",t:"两个人抢同一杯，然后同时大笑出来，是全店最大声的"}]},
  {t:"“平手啦”",fx:G2=>{rgMeet(G2,"tabtim",1);add(G2,"fah","bond",1);},then:[{n:"fah",f:"pout",l:"casual",t:"怎么可以平手！下次五十根！"},T("happy","来啊！")]}]}),
 {fx:G2=>{G2.flags.ttFah=1;}},{n:"nar",t:"回去前，珐和塔婷交换了电话"}]
 :[{n:"nar",t:"那晚，塔婷带全馆去根那空湖边吃烤肉锅，捣的沾酱辣到没人敢碰"},T("pout","没有人吃辣赢得过塔婷……好寂寞哦"),{fx:G2=>rgMeet(G2,"tabtim",1)}];}};
/* Tabtim's brother Nil sides with the drunk who says women only fight for show — Fah tells him off, Ploy says one line, Tabtim keeps the answer for the ring */
{const X=RG_SIDE.isan,_a=X.arrive;X.arrive=G=>{const S=_a(G),i=S.findIndex(x=>x&&x.n==="tabtim"&&x.mk==="nil");if(i<0)return S;
  const fah=rgInT(G,"fah"),ploy=rgInT(G,"ploy"),ex=[];
  if(fah)ex.push({n:"fah",f:"angry",l:"casual",t:"喂！哪有这种哥哥，站在那里跟着瞧不起自己妹妹的人一起笑！珐最讨厌这种男人了！"},
   {n:"npc",who:"宁哥",img:"nil_smirk",t:"哪来的小鬼在叫"},{n:"fah",f:"angry",l:"casual",t:"现在就能上擂台的小鬼！要不要试试！"});
  if(ploy)ex.push({n:"ploy",f:"pout",l:"casual",t:G.flags.ployKorat?"在武里南，有人问我的呵叻拳还正不正宗，那晚帮我拿靶的就是你妹妹……正宗的长什么样，她比谁都清楚":"上擂台打拳的不是姓氏，是站在台上的那个人"});
  if(ex.length)ex.push({n:"tabtim",f:"flustered",l:"casual",t:"……谢谢，不过宁哥的事，塔婷总有一天会自己在擂台上回答"});
  S.splice(i+1,0,...ex);return S;};}

/* Chaba: hard to read, clingy underneath */
RG_DATEP.chaba.push(
 G=>[{n:"nar",bg:"night_south",t:"海边夜市，人挤到肩膀相碰，查芭安静地走在前面，然后头也不回地伸手抓住经理的衣角"},
  {n:"chaba",f:"flustered",l:"casual",t:"……人多，会走散"},{n:"nar",t:"走到夜市尽头，人几乎都散了，查芭还是没有放手"},{n:"chaba",f:"happy",l:"casual",t:"……人还是很多"}],
 G=>[{n:"nar",bg:"night_south",t:"晚上十一点，查芭传来一句：“有空吗”，过了一分钟：“没事”，再过一分钟：“……下来一下”"},
  {n:"nar",t:"查芭坐在饭店门口等，手里拿着两包南部拌饭"},{n:"chaba",f:"flustered",l:"casual",t:"……一个人吃不好吃"}]);
RG_CHAT.chaba.push({id:"cb_cling",x:[
 ["……有空吗",[["有空啊，怎么了",2,"……没事，只是想知道你有没有空"],["有点忙",1,"……嗯，那就这样"],["怎么了",1,"不告诉你"]]],
 ["今天修好了哥哥的手表，没人可以炫耀",[["来炫耀吧",2,"（传来十张照片，全是同一个角度）"],["好厉害",2,"……我知道，可是想听人说"],["那就好",0,"……哦"]]],
 ["我去睡了……没有想继续聊",[["那再聊五分钟",2,"……十分钟也可以"],["真是好梦",1,"……晚安"],["好",0,"…"]]]]});
/* v1.91.275 (story pass): chats that assume something has happened wait for it — Chaba writes about Mali only after the pier,
   Alicia about Rin only after the Suphan night, and Alicia's chats at all only once she knows the clip was cut */
{const g=(c,id,f)=>{const t=(RG_CHAT[c]||[]).find(x=>x.id===id);if(t){const w=t.when;t.when=G=>(!w||w(G))&&f(G);}};
 g("chaba","cb_mali",G=>!!(G.flags&&G.flags.chabaMali));g("alicia","al_rin",G=>!!(G.flags&&G.flags.rinAlicia));
 for(const t of RG_CHAT.alicia)g("alicia",t.id,G=>alSt(G)>=3);}

/* v1.91.277 (story pass 2): Chaba's after-cup letter mentions the eleven letters only once she and Mali have made up ·
   the Suphan contract night speaks of Mr. Krit in the past once he is fired */
{const P=RG_POST.south,P0="经理\n\n跟那伽说了，把用哥哥的事做的广告拿掉\n\n他们拿掉了\n\n哥哥要我谢谢诗里猜拳馆，他说坐轮椅在台边看比赛那天，是翻船以来最好的一天\n\n奖杯在经理那里了，好好照顾\n\n— 查芭";RG_POST.south=G=>(G.flags&&G.flags.chabaMali)?P:P0;}
{const _s=RG_TRIPX.suphan.steps,M=[["这是那伽联赛的合约草案，我的经纪人说非常好，叫我这星期内签，你很会读合约对吧，帮我看看","这是那伽联赛的合约草稿，那伽行销部亲自送到我房里，说条件非常好，要我这星期内签，你很会看合约对吧，帮我看一下"],["……百分之三十，十年，永远，我的经纪人说这是“业界标准”","……百分之三十，十年，永远，吉先生以前说这是“业界标准”"],["是那伽联赛的合约，经纪人叫我这星期内签……你可以帮我把第14.3条念出来吗，我自己读，手会抖","那伽联赛的合约，那伽行销部叫我这星期内签……你可以把第 14.3 条念给我听吗，我看了手会抖"]];
 RG_TRIPX.suphan.steps=G=>{const S=_s(G);if(!rgKritOut(G))return S;return S.map(x=>{if(!x||typeof x.t!=="string")return x;for(const [a,b] of M)if(x.t===a)return {...x,t:b};return x;});};}
/* v1.91.278 (Man): every champion joins with her knot untied — if the player missed Tabtim's or Chaba's key scene on the road,
   a short version plays the night she moves in (never locks the join, never repeats for players who saw the full scene) */
function rgJoinMend(G,cid){const F=G.flags||(G.flags={}),S=[];
  if(cid==="tabtim"){
    if(F.ttJab&&!F.ployKorat&&!F.ttMend&&rgIn(G,"ploy"))S.push(
      {n:"nar",t:"第一晚，塔婷在珀洛伊房门口站了好久，举起手要敲，又放下，反复三次"},
      {n:"tabtim",f:"flustered",l:"casual",with:"ploy",t:"珀洛伊……那天在车上问你的，呵叻拳还正不正宗，塔婷收回，真的问错人了"},
      {n:"ploy",f:"pout",l:"casual",with:"tabtim",t:"……收不回了，都问了"},
      {n:"ploy",f:"happy",l:"casual",with:"tabtim",t:"明天六点来帮我拿靶，你就会知道答案"},
      {n:"nar",t:"隔天早上，全馆被轰隆的拳声吵醒，接着是塔婷的大喊：“正宗的！真的真的是正宗的！”"},
      {fx:G2=>{G2.flags.ttMend=1;add(G2,"ploy","bond",1);}});
    if(!F.ttFah&&rgIn(G,"fah"))S.push(
      {n:"nar",t:"第一顿晚餐，塔婷把凉拌木瓜的石臼放在桌子中央：“三十根辣椒，谁敢？”"},
      {n:"fah",f:"happy",l:"casual",t:"三十？珐吃四十根都没问题！拿来！"},
      {n:"nar",t:"十分钟后，两个人眼泪流个不停，可是谁都不肯先放下汤匙"},
      {n:"tabtim",f:"happy",l:"casual",with:"fah",t:"哈哈，像这种嘴硬又有斗志的人，塔婷就当她是朋友"},
      {n:"fah",f:"flustered",l:"casual",with:"tabtim",t:"珐才没有哭！……不过当朋友可以，塔婷姐说话直，很好"},
      {fx:G2=>{G2.flags.ttFah=1;add(G2,"fah","bond",1);}});}
  if(cid==="chaba"&&!F.chabaMali&&rgIn(G,"mali")){
    if(!F.cbQuit)S.push({n:"mali",f:"surprised",l:"casual",with:"chaba",t:"等一下……查芭姐？是猜也老家隔壁的查芭姐对吧！"},{n:"chaba",f:"flustered",l:"casual",with:"mali",t:"……你还记得"});
    S.push({n:"nar",t:"帮忙把背包搬上楼时，茉莉看到查芭包包侧袋里有一叠用橡皮筋绑着的信封，每一封都写着给茉莉"},
      {n:"chaba",f:"flustered",l:"casual",with:"mali",t:"……十一封，搬去普吉后写的，从没寄过"});
    if(F.cbQuit)S.push({n:"chaba",f:"sad",l:"casual",with:"mali",t:"叫你不要打拳……是因为每天看着坐轮椅的哥哥，不是因为你不行"});
    S.push({n:"mali",f:"sad",l:"casual",with:"chaba",t:"查芭姐不见的那段时间，茉莉每天傍晚都在家门口等你呢"},
      {n:"chaba",f:"sad",l:"casual",with:"mali",t:"……知道，对不起"},
      {n:"nar",t:"茉莉紧紧抱着那叠信，再连查芭一起抱住，查芭愣了一会儿，才抬手摸了两下茉莉的头"},
      {n:"chaba",f:"happy",l:"casual",with:"mali",t:"……还是一样爱哭"},
      {fx:G2=>{G2.flags.chabaMali=1;add(G2,"mali","bond",2);}});}
  return S;}
{const _j=REGION.joinSteps;REGION.joinSteps=function(G,cid){const S=_j.call(this,G,cid),M=rgJoinMend(G,cid);if(!M.length)return S;
  const i=S.findIndex(x=>x&&x.t==="本周，诗里猜拳馆有新成员加入"),J=RG_JOIN[cid],k=i<0?S.length:i+1+((J&&J.arrive)||[]).length;S.splice(k,0,...M);return S;};}
/* her letter no longer assumes she and Mali are already talking */
{const J=RG_JOIN.chaba,L=J.letter;Object.defineProperty(J,"letter",{configurable:true,get(){const g=typeof G!=="undefined"?G:null;
  if(!g||(g.flags&&g.flags.chabaMali))return L;return L.replace("茉莉说隔壁房还空着",rgIn(g,"mali")?"听说茉莉隔壁的房间还空着":"听说拳馆还有空房");}});}
/* v1.91.279 (Man): Khun Krerk comes to the camp himself to hire Rin as the Naka League's head analyst — two weeks after his dinner, once, if Rin is in the camp */
{const _c2=rgCup2;rgCup2=G=>{if(G.region)G.region.c2Abs=gameWeek(G);return _c2(G);};}
function rgRinOfferDue(G){const R=G.region;if(!R||!R.c2||R.rinOff||R.trip||!rgIn(G,"rin")||isAway(G,"rin"))return false;const now=gameWeek(G);if(R.c2Abs==null)R.c2Abs=now;return now>=R.c2Abs+2;}
function rgRinOfferSteps(G){const R=G.region;return [
 {n:"nar",bg:"camp_day",show:[{id:"npc:krerk"}],t:"星期四下午，一辆长长的黑色轿车停在拳馆前，格立先生亲自下车，没有随从，而且他不是来找经理的"},
 {n:"npc",who:"格立先生",t:"您好，我想跟琳小姐谈十分钟左右，经理也请坐下来一起听，我没有什么好隐瞒的"},
 {n:"npc",who:"格立先生",t:"四地区之战期间，贵馆每一场的训练计划我都读过，我的人怎么都查不出是谁写的，直到看见档案最后有您的名字"},
 {n:"npc",who:"格立先生",t:"那伽有实验室，有医生，有三千名拳手的资料，我想请您担任那伽联赛分析团队的主管，薪水多少，您自己写"},
 {n:"rin",f:"surprised",l:"casual",t:"……三千人"},
 {n:"nar",t:"琳沉默得比平常久，手里的笔停止了转动",choice:[
   {t:"什么都不说，让琳自己决定",fx:G2=>{add(G2,"rin","bond",2);add(G2,"rin","trust",2);},then:[{n:"nar",t:"琳回头看了你一眼，再转回去面对格立先生"}]},
   {t:"“琳留在这里”",fx:G2=>{add(G2,"rin","bond",1);},then:[{n:"rin",f:"flustered",l:"casual",t:"……经理，让我自己回答吧"}]}]},
 {n:"rin",f:"happy",l:"casual",t:"谢谢您，三千人的资料真的非常吸引人"},
 {n:"rin",f:"happy",l:"casual",t:"不过我的数据不是从数字开始的，谁累了就爱踢左腿，谁害怕时会笑，我之所以知道，是因为每天早上都看着她们，不是因为镜头拍到"},
 {n:"rin",f:"sad",l:"casual",t:"还有，第 14.3 条我读过了，我不想成为替任何人写那种条款的人"},
 {n:"npc",who:"格立先生",t:"我早就知道您会这样回答，我的资料是这样说的……不过我想亲耳听到"},
 {n:"nar",t:"他把一张绿金色名片放在桌上：“这份邀请没有期限”，然后走回车上"},
 {n:"nar",t:"琳拿起名片，看了很久，然后夹进笔记本的最后一页"},
 {n:"rin",f:"flustered",l:"casual",t:"……不是留着以防万一，是当作资料留着"},
 {n:"rin",f:"happy",l:"casual",t:"三千人吗……这间拳馆才没几个人，可是我连一个都还没写完"},
 {fx:G2=>{G2.region.rinOff=1;add(G2,"rin","bond",3);const f=G2.F.rin;if(f)f.morale=Math.min(100,(f.morale||0)+5);}},
 {n:"nar",t:"琳 士气 +5"}];}

/* v1.91.279 (Man): a champion who joins the camp, or grows close to the manager, brings her home camp in as an ally —
   kept in the save now (R.ally[cid] = {abs, why}) for the branch-camp system later */
const RG_ALLY_MEET=20; /* meet 20 ≈ closeness 60 */
function rgAllySync(G){const R=G.region;if(!R)return;R.ally=R.ally||{};const now=gameWeek(G);
  for(const r of RG_ORDER){const cid=RG_CID0[r];if(R.ally[cid])continue;const why=R.joined&&R.joined[cid]?"join":(R.champ&&R.champ[r]&&R.champ[r].state==="won"&&((R.meetPk||{})[cid]||(R.meet||{})[cid]||0)>=RG_ALLY_MEET)?"bond":null; /* v1.91.282 (playtest): only once her cup is decided — she was turning ally on the first trip, while still the rival */
    if(why){R.ally[cid]={abs:now,why};(G.log=G.log||[]).push(`合作达成：${RG[r].champ}的拳馆已成为诗里猜拳馆的合作伙伴`);}}}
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
const rgdBond=(G,c,n)=>{add(G,c,"bond",n);return [{n:"nar",t:`亲密度：${G.F[c].name} +${n}`}];};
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
   ["今天卡蒂说，我练习时说了十七次对不起",[["你在数啊？",1,"是卡蒂在数的……然后拿来笑了我一整个傍晚"],["跟对练的人不用道歉的",2,"我知道啊，可是嘴巴总是比心里想的先说出来"],["很有礼貌嘛",0,"……礼貌到被卡蒂笑"]]],
   ["在爸爸的拳馆，如果我做错什么，爸爸就得替我跟客人道歉，所以我每次都抢在爸爸前面先道歉",[["你替爸爸扛了很久",2,"……是啊，经理这样说我才发现"],["你爸爸应该也不想你这样想",2,"爸爸也这样说过，可是已经改不过来了"],["是好习惯啊",0,"……好"]]],
   ["明天我来数数看道歉几次，少于十次的话，经理要请我吃咖喱面哦",[["好，说定了",2,"约好了哦！我要整天咬住嘴巴"],["如果超过十次呢？",1,"……那我请客，反正不管怎样都能一起吃咖喱面"],["自己数哦",0,"好……"]]]]},
  {id:"bbd_camp",x:[
   ["爸爸打电话来说，家里的拳馆只剩三个孩子来练，他想关掉了",[["那你想关掉吗？",2,"……不想，可是我已经不在那里了，没有资格说话"],["三个人也是一间拳馆啊",2,"……以前我是拳馆里唯一的孩子时，爸爸也这样说"],["关掉也没关系吧",0,"……好"]]],
   ["那三个孩子是拳馆前卖凉拌木瓜的阿姨的孙子，他们第一次踢腿就是我教的",[["他们一定很想念小莲老师",2,"……小莲老师，从来没有人这样叫过我"],["你还记得那些孩子呢",1,"每个都记得，最小的那个完全不会踢左脚"],["那附近孩子多吗？",1,"很多，可是都跑去打电动了"]]],
   ["如果我每个月回去教一次，经理会觉得我丢下这间拳馆吗？",[["完全不会，你可以有两个家",2,"……两个家，我会记住这句话"],["不影响练习的话可以去",1,"不会影响的，我保证"],["要先想想",0,"……好，我可以等"]]]]},
  {id:"bbd_tinjok",x:[
   ["新的提花裙边，我绣到第三排了，比平常慢",[["为什么比较慢？",1,"……不告诉你"],["是绣给谁的？",2,"……秘密，不准再问了哦"],["要拿去卖吗？",0,"不卖"]]],
   ["奶奶说，要绣给某个人的布，一定要在想念他的时候绣，花纹才会美",[["那花纹一定很美",2,"……经理这样说，害我绣错一针了"],["奶奶说话好美",1,"奶奶是傣仂人，说什么都像念诗"],["有点迷信耶",0,"……不是迷信，是真的"]]],
   ["如果这条绣好了……没什么，忘了吧",[["什么时候绣好我都等",2,"……真的会等吗？那我就慢慢绣下去咯"],["说来听听嘛",1,"不说，时候还没到"],["好",0,"那只 "]]]]},
  {id:"bbd_camera",x:[
   ["泰拳杂志想拍北部冠军的封面，我完全不想去",[["不想去可以拒绝啊",1,"……可是爸爸想看我上封面"],["你怕镜头吗？",2,"怕被人盯着看，小时候有人拍下我输掉第一场比赛在哭的照片，传遍了整个村子"],["去吧，一定会红",0,"……我不想红"]]],
   ["那张照片还在隔壁叔叔的脸书上，我已经请他删了三次",[["对不起，让你遇到那种事",2,"……又不是经理的错，不过谢谢你替他们道歉"],["小孩哭的照片也很可爱啊",0,"……不可爱"],["要我帮忙跟叔叔谈吗？",1,"不用了，叔叔已经删了……就是今天，我跟经理说完之后，真巧"]]],
   ["如果真的要拍，我想拍练习的样子，可以不看镜头吗？",[["当然可以，我们一起去跟他们说",2,"……要一起去哦，我一个人说不出口"],["看镜头拍一张也行吧",1,"就一张哦"],["就随他们吧",0,"……好"]]]]},
  {id:"bbd_mother",x:[
   ["午休时妈妈打电话来，人工瀑布的水声比妈妈的声音还大",[["妈妈工作好辛苦",2,"已经二十年了，一天按八个人，妈妈的手比我的拳头还硬"],["想妈妈吗？",2,"……想，妈妈太忙，很少能好好聊"],["是哪一间水疗馆？",1,"家里莲花池边的水疗馆，我可以带你去，妈妈会免费帮你按穴道"]]],
   ["我最近才知道，妈妈会开水疗馆，是因为以前爸爸的拳馆欠了债，那时我还很小",[["妈妈大概不想让你觉得内疚",2,"……是啊，妈妈真的就是这样说的"],["现在你可以帮妈妈了",2,"我每个月把一半的出场费寄回去，妈妈每个月又寄回来一半"],["债还清了吗？",1,"早就还清了，现在水疗馆每间都客满"]]],
   ["妈妈问，经理的肩膀会不会僵硬，她要帮你按",[["好想被按",2,"……妈妈说会准备最好的房间，我也要去"],["妈妈认识我吗？",1,"每次打电话我都会说到经理……不告诉你说了什么"],["不客气",0,"妈妈会吃醋的哦"]]]]},
  {id:"bbd_kati",x:[
   ["卡蒂跟我都是他绍流，可是卡蒂踢得比我快，我的肘击比较扎实",[["正好互补呢",2,"……是啊，卡蒂的爷爷和我爸爸以前也这样说"],["谁比较厉害？",0,"……不回答，卡蒂就在旁边看聊天"],["常一起练吗？",1,"每天早上，卡蒂每天都比我早起"]]],
   ["卡蒂每天早上都请我帮她编辫子，我是独生女，从来没有妹妹",[["你是好姐姐呢",2,"……我会努力的，明天要编得更漂亮"],["喜欢吗",1,"喜欢，就像多了一个家"],["卡蒂是大家的妹妹啊",1,"……嗯，不过我会当成是特别的"]]],
   ["如果我和卡蒂在大赛碰上，经理不要为难哦，我们已经说好了",[["说好什么？",1,"全力打，输了不准哭……我大概会先哭"],["每一回合我都会看",2,"……两个人都要看哦"],["希望不要碰上",0,"……好"]]]]},
  {id:"bbd_mist",x:[
   ["清晨五点，雾浓到看不见擂台，我已经绕拳馆跑三圈了",[["小心撞到柱子",1,"已经撞到一棵了，芒果树"],["传张雾的照片来吧",2,"……传了，我也在照片里，可是脸被雾挡住了"],["冷吗？",1,"很冷，可是我喜欢"]]],
   ["我家那边，每天早上雾都从田里升起，爸爸说雾是山的毯子",[["你爸爸是诗人呢",2,"……爸爸自己不知道，我会跟他说"],["想家了吗？",1,"一点点啦，这里也有雾"],["雾是湿气造成的",0,"……经理一点都不浪漫"]]],
   ["明天如果又起雾，可以一起跑步吗？",[["好，五点见",2,"……我在芒果树下等，就是我撞到的那棵"],["五点起不来，五点半",1,"五点半雾也还在"],["还是睡觉好",0,"……好"]]]]},
  {id:"bbd_kammuang",x:[
   ["经理知道“muan jai”是什么意思吗？",[["是开心的意思，对吧？",2,"对！好厉害哦"],["是头昏的意思吗？",0,"哈哈，不是啦，是心里幸福的意思"],["教我",1,"muan jai，就是心里开心、心里幸福"]]],
   ["今天再教你一个词，“kid toeng ha”，是想念的意思",[["kid toeng ha，我也是",2,"……经理说北部话，我脸都发烫了"],["听起来比标准话还可爱",1,"我家乡话很温柔的哦"],["好难记",0,"慢慢记就好"]]],
   ["如果经理跟我爸爸说北部话，爸爸一定会喜欢你",[["那得每天练习了",2,"……我每天教你，一天一个词"],["爸爸应该只会笑吧",1,"他会先笑口音，然后就喜欢了"],["爸爸可怕吗？",1,"爸爸很好，只是脸看起来凶"]]]]},
  {id:"bbd_khaosoi",x:[
   ["市场后面我那间秘密的咖喱面店，老板娘说不做了",[["关门前一起去吃吧",2,"……去吧，我已经订好靠窗的位子了"],["为什么不做了？",1,"阿姨八十岁了，孙子要接她去曼谷住"],["还有很多别的店啊",0,"……不一样的"]]],
   ["我跟阿姨要了咖喱酱的配方，她给了，不过说一定要自己舂，不能用机器",[["你一定舂得来",2,"这是打拳的手臂，舂三小时都不累"],["要我帮忙舂吗？",2,"……来帮忙哦，两个人比较快"],["买现成的比较简单",0,"……不行，阿姨会知道的"]]],
   ["如果我会做阿姨的咖喱面，这间秘密的店就还在，在我们拳馆的厨房里",[["客人是全馆的秘密店呢",2,"……是啊，只在我们拳馆里是秘密"],["要跟阿姨做的一样好吃哦",1,"我会练到一样为止"],["要常常做哦",1,"隔周星期天做"]]]]},
  {id:"bbd_elbow2",x:[
   ["今天我第一次没有道歉就回了一记肘击，对练的人比我还吃惊",[["我为派琳骄傲",2,"……是啊，我也有一点点骄傲"],["肘击打实了吗？",1,"打实了，不过我在心里偷偷道歉了"],["小心别受伤",0,"不痛的，对方戴了头盔"]]],
   ["丹师傅说我的肘击变快了，因为不再犹豫",[["犹豫，就是浪费掉的半秒",2,"……就是我拿来道歉的那半秒"],["丹师傅很难得称赞人",1,"我已经记下来了"],["真的变强了",1,"谢谢你"]]],
   ["“莲花绽放”那记肘击，是爸爸看见莲花盛开时想到的……莲花开的时候，从来不会道歉",[["这句话好美",2,"……是我自己想的，踢沙袋的时候"],["莲花该开就会开",1,"那只 "],["“莲花绽放”是什么意思？",0,"就是莲花开了"]]]]},
  {id:"bbd_rain",x:[
   ["下了一整天雨，我坐在窗边绣花，雨声很像奶奶织布机的声音",[["把雨声传给我听听",2,"……录好传过去了，三分钟，不可以跳着听哦"],["绣到哪里了？",1,"第五排……还是一样慢"],["下雨就在室内练吧",0,"今天是休息日"]]],
   ["小时候下雨，爸爸的拳馆屋顶会漏水，我跟爸爸拿脸盆接水，一共十二个",[["现在屋顶修好了吗？",1,"修好了，用我第一场比赛的出场费"],["听起来好温暖",2,"……很温暖，每次滴水，爸爸都讲故事给我听"],["好辛苦",0,"不辛苦，很好玩"]]],
   ["如果诗里猜拳馆漏水，我有十二个脸盆哦",[["那屋顶就交给你了",2,"……交给我吧，每一滴我都会接住"],["希望不会漏",1,"我也希望"],["带来做什么？",0,"……以防万一"]]]]},
  {id:"bbd_letter",x:[
   ["我还留着第一封合约信，纸一天比一天薄",[["为什么会变薄？",1,"……因为有一行，我擦掉了好多次"],["每天都看吗？",2,"不是每天……想家的时候"],["丢掉吧",0,"不丢"]]],
   ["擦掉的那一行，我凌晨两点写的，三点又擦掉",[["写了什么？",1,"……还不告诉你"],["两点是说真话的时间",2,"……是啊，可是三点是害怕的时间"],["早点睡哦",0,"……好"]]],
   ["总有一天，我会告诉你那一行写了什么，约好了",[["我可以等",2,"……不会等太久的"],["现在就说",0,"不行"],["好想知道",1,"……忍耐一下哦"]]]]},
  {id:"bbd_alms",x:[
   ["今天早上我在拳馆门前布施，那位在我家乡出家的法师，就住在附近的寺庙呢",[["真巧呢",1,"法师还记得我，问我还是很会道歉吗"],["明天一起布施吧",2,"……我会多煮一点糯米饭"],["起得真早",0,"我每天都五点起床"]]],
   ["法师说，常常道歉的人，是害怕自己占了别人的位置",[["你永远有你自己的位置",2,"……我会记住的"],["法师说得好直接",1,"他出家前打过拳"],["好深奥",1,"我想了一整天"]]],
   ["我许愿希望拳馆的人都不要受重伤……还有另一个，不告诉你",[["第二个愿望一定会成真",2,"……如果成真了，我就告诉你"],["说嘛",0,"不说"],["也替自己许个愿吧",2,"……第二个就是我自己的"]]]]},
  {id:"bbd_gloves",x:[
   ["我的第一副拳套是爸爸在市集买的二手货，皮都掉光了，我还留着",[["那副拳套一定有很多故事",2,"十二场，输三场赢九场"],["要买新的给爸爸看吗？",1,"爸爸说旧的比较好"],["可以丢了吧",0,"……不丢"]]],
   ["经理会留着旧东西吗？",[["有意义的东西我都留着",2,"……那我也可以当一个有意义的东西吗？开玩笑的"],["不太留",1,"那我替你留着"],["有留收据",0,"哈哈"]]],
   ["拳馆的新拳套，我可以在手腕上绣小小的名字吗？",[["可以，拳馆的名字也可以绣上去",2,"……两个名字都绣，家里的名字，和这间拳馆的名字"],["为什么要绣？",1,"怕弄丢啊……而且，我想绣"],["不用啦",0,"……好"]]]]},
  /* when she is yours */
  {id:"bbd_l1",need:G=>rgdL(G,c),x:[
   ["我还不习惯“对象”这个词，每次说脸都发烫",[["不用急着习惯",2,"……慢慢习惯吧"],["多说几次就习惯了",1,"对象，对象，对象……不习惯，更烫了"],["那换个叫法吧",1,"……先照旧叫经理吧"]]],
   ["卡蒂问我是从什么时候开始喜欢经理的，我答不出来",[["那到底是什么时候？",2,"……是经理用双手接过爸爸笔记本的时候"],["跟卡蒂说是秘密",1,"我就这样说了，结果卡蒂缠得更紧"],["不回答也可以啊",0,"那只 "]]],
   ["今晚我绣了两排，是开始以来最快的",[["为什么变快了？",2,"……因为现在不怕绣完之后，就没有理由待在你身边了"],["别绣太晚哦",1,"十一点就睡"],["好厉害",0,"谢谢你"]]]]},
  {id:"bbd_l2",need:G=>rgdL(G,c),x:[
   ["爸爸问什么时候再带经理回家吃饭，他已经腌好酸肉等着了",[["这周六就去吧",2,"……我现在就去跟爸爸说"],["爸爸自己做酸肉吗？",1,"是爷爷的配方，非常酸"],["有空再说",0,"……好，爸爸可以等"]]],
   ["我喜欢经理叫我小莲，要常常叫哦",[["小莲",2,"……好"],["盛开的小莲",1,"不准取笑我啦！"],["可以啊",1,"那只 "]]],
   ["我想要有一天，没有人知道我们去哪里，就我们两个",[["去因他暖山吧",2,"……趁起雾的时候哦，我会包饭带去"],["安静地去早市吧",1,"那市场的每家店我都认识，要安静有点难"],["反正大家总会知道的",0,"……好"]]]]},
  {id:"bbd_l3",need:G=>rgdL(G,c),x:[
   ["今天比赛会场有人问我有没有对象，我说有，而且没有道歉",[["很棒，小莲",2,"……我长大了"],["他为什么问？",1,"他想要我的电话，我说不行"],["为什么要道歉？",0,"……习惯了"]]],
   ["如果我做了经理不喜欢的事，直接告诉我就好，我不会生气",[["你也可以直接跟我说",2,"……我试试看，第一条，经理太晚睡了"],["目前没有什么",1,"真奇怪，我还以为会有"],["好",0,"那只 "]]],
   ["那条提花裙边，还剩三排",[["不用急",2,"……不急，不过，也不再为了逃避而慢慢绣了"],["绣好要给谁？",1,"还问！……你明明知道"],["快点绣好哦",0,"那只 "]]]]},
  {id:"bbd_l4",need:G=>rgdL(G,c),x:[
   ["我会用妈妈教的方法帮经理按肩膀了，妈妈传了教学影片来",[["今晚就来按一次吧",2,"……坐在房门口等哦，我洗完澡过去"],["妈妈用影片教你？",1,"妈妈用泰迪熊示范"],["不用啦",0,"……妈妈会失望的"]]],
   ["妈妈说，肩膀僵硬的人，是扛了很多别人的事的人，就像我和爸爸",[["那我们轮流按吧",2,"……轮流扛，轮流按"],["你妈妈好聪明",1,"妈妈看肩膀就能看人"],["肩膀硬是因为坐太久",0,"……经理又不浪漫了"]]],
   ["有一天我想带妈妈来看我在大擂台比赛，妈妈要工作，从来没来看过",[["替妈妈订前排座位吧",2,"……要在经理旁边哦，这样妈妈才有人聊天"],["也要帮妈妈请假",2,"妈妈说那天她会自己把店关起来"],["妈妈看直播也可以吧",0,"……不一样的"]]]]},
  {id:"bbd_l5",need:G=>rgdL(G,c),x:[
   ["卡蒂偷偷问我会不会结婚，我把热水打翻了",[["烫吗？",1,"烫……水和脸都很烫"],["那你怎么回答？",2,"……我回答说时候还没到，可是说的时候在笑"],["卡蒂很会取笑人",1,"卡蒂谁都取笑，可是取笑我最多"]]],
   ["在北部，如果要向人提亲，得先跟女方长辈绑手腕的祝福线哦……我只是说说",[["记下来了",2,"……不准记！我只是说说而已"],["奶奶一定会帮我绑的",1,"奶奶已经准备好棉线了，不知道是给谁的"],["为什么告诉我这个？",0,"……没什么"]]],
   ["算了啦，去练习比较好，我脸红到丹师傅问我是不是发烧",[["走吧，红红的人",2,"……经理也红了，我看到了哦"],["真的发烧吗？",1,"没有，只是热"],["快去练习吧",0,"那只 "]]]]},
  {id:"bbd_l6",need:G=>rgdL(G,c),x:[
   ["今天是我搬来满一年，一整天我都没跟任何人道歉",[["来庆祝吧",2,"……用阿姨配方的咖喱面庆祝，我已经会做了"],["自己数的吗？",1,"卡蒂帮我数的，她已经投降了"],["好厉害",1,"谢谢你……今天这个词我已经说了十二次"]]],
   ["我才发现，以前我常道歉，是因为觉得自己不该轻易得到什么",[["得到了就不用还哦",2,"……好，我不还"],["那现在怎么想？",2,"现在觉得，得到了就要好好照顾"],["谁教你的？",0,"没有人教，是我自己想的"]]],
   ["kid toeng ha",[["kid toeng ha，我也是",2,"……经理的北部话说得更清楚了，我好骄傲"],["就在隔壁房间啊",1,"就算是隔壁也可以想念嘛"],["快睡吧",0,"……好"]]]]},
  /* things that happen */
  {id:"bbd_vs_kati",need:G=>{const L=(G.cal||[]).filter(x=>(x.a==="kati"&&x.b===c)||(x.a===c&&x.b==="kati"));const x=L[L.length-1];return !!x&&gameWeek(G)-(x.absWeek||0)<=2;},rep:12,x:[
   ["跟卡蒂的比赛打完了，我们两个都在休息室哭了",[["为什么哭？",1,"……因为高兴对方变强了，听起来很奇怪吗？"],["一点都不奇怪",2,"……经理总是懂我"],["谁赢了？",0,"不重要啦"]]],
   ["卡蒂说我今天的肘击完全没有犹豫，她为我骄傲，比为自己还骄傲",[["真是好妹妹",2,"……妹妹，对啊"],["卡蒂说得对",1,"我回肘击的时候也没有道歉"],["那你怎么说？",1,"我说，卡蒂踢得太快，我都看不清"]]],
   ["如果卡蒂的爷爷和我爸爸看到这场，一定会笑",[["爸爸一定在看",2,"爸爸看了直播，哭着打电话来……我们家全都是爱哭鬼"],["猜爷爷也是",2,"……好"],["也许吧",0,"那只 "]]]]},
  {id:"bbd_moved",need:G=>rgdIn(G,c)&&!!G.region.joined&&G.region.joined[c]!=null&&gameWeek(G)-(+G.region.joined[c]||gameWeek(G))<=6,x:[
   ["来拳馆的第一晚，我听着隔壁房间的笑声睡着的",[["一定是珐和珀洛伊的房间",1,"……是啊，她们打牌打到凌晨一点"],["会不会太吵？",0,"不吵，很好玩"],["这里从来没有安静过",2,"……我喜欢这样，家里太安静了"]]],
   ["我一早起来，趁大家还没醒就把昨晚的碗洗了，阿丹姨赶我去练习",[["在这里，不用一个人扛了",2,"……我得学，学着让别人帮忙"],["阿丹姨很宝贝厨房",1,"阿丹姨说，洗碗是打牌输的人的责任"],["好勤快",0,"那只 "]]],
   ["我传房间照片给爸爸，他说比在家时还整齐",[["因为东西还不多",1,"……很快就会变多"],["爸爸一定很高兴",2,"爸爸说，很高兴我多了一个可以回来的地方"],["也传给我看看",1,"传了"]]]]}],
 hearts:{
  30:G=>[N("夜里下大雨，拜布冲进雨里去收拳馆后面晾着的衣服，回来时全身湿透，怀里抱满大家的练习服"),{...N("没有一件是她自己的"),bg:"camp_rain"},
   B("flustered","对不起！我把地板弄湿了，对不起，对不起"),
   {n:"nar",t:"要说什么？",choice:[
    C("“先别道歉，去把身体擦干”",3,[B("sad","……我从小就习惯道歉，如果不先道歉，我怕别人会觉得我不该待在这里"),B("flustered","经理叫我别道歉……那我试试停一分钟")]),
    C("拿毛巾盖在她头上",3,[N("拜布整个人僵住了，毛巾底下传来小小的声音"),B("flustered","……对…… 谢谢你，我差点又说对不起了")])]},
   B("happy","大家的衣服都干了……只有我的是湿的，没关系，我习惯了"),
   N("那天晚上，拜布粉红色的练习服被晾在竹竿正中央，在卡蒂的和你的衣服之间")],
  85:G=>[{...N("星期天晚上，拜布递给你一张折成四折的纸，是她决定搬来时写的第一封合约信，纸薄到透光"),bg:"dorm_room"},
   B("sad","擦掉的那一行…… 今天，我要告诉你了"),
   N("她把纸举到灯下，擦过很多次的铅笔痕迹还隐约可读：“我想待在这里，因为这里有一个，我想让那个人看见不道歉的我”"),
   B("flustered","擦掉是因为怕写下来会显得自私……竟然想要属于自己的位置"),
   {n:"nar",t:"要说什么？",choice:[
    C("“写回去吧，写大一点”",4,[N("拜布拿起的不是铅笔，是圆珠笔，在擦痕上重写同一句话，用力到纸差点破掉"),B("happy","……圆珠笔，擦不掉了")]),
    C("“我早就看见了，从你第一次没道歉就回肘击的时候开始”",4,[B("flustered","……经理还记得吗？"),B("happy","那就不用重写了，它已经成真了")])]}]},
 ms:[
  {bg:"camp",steps:G=>[N("星期一早上的对练，拜布全力回了一记肘击，打在卡蒂的防守上，然后赶紧低头"),B("flustered","对不起！痛不痛，对不起，对不起"),
   K("pout","拜布！已经第十八次了！在真正的擂台上也要跟对手道歉吗！"),
   B("sad","……对不起，啊，不是，我不是故意的，嘴巴自己就说出来了"),
   N("丹师傅转头看你，像在等经理怎么说"),
   {n:"nar",t:"要怎么做？",choice:[
    C("“换个词吧，每次想道歉的时候，就改说谢谢”",4,[B("flustered","谢谢…… 谢谢她挨我的肘击吗？"),K("happy","是谢谢她陪你练习啦，拜布！我喜欢这个！"),N("下一回合，拜布每回一记肘击就喃喃说“谢谢”，全馆都笑了，可是她的肘击越来越快，快到卡蒂不得不后退")]),
    C("“可以道歉，不过要等铃响之后，不是回合中”",3,[B("pout","……铃响之后，好，我会留到最后再道歉"),N("回合结束，拜布走到卡蒂面前，张嘴想道歉，却停住了，反而笑了出来"),K("happy","看吧！不道歉也可以的！")])]},
   B("happy",rgdYL(G,c,"今天我只道歉了五次……照约定，经理要请我吃咖喱面哦","今天我只道歉了五次……是卡蒂帮我数的"))]},
  {bg:"camp_buatasao",steps:G=>[N("拜布带你回到家乡爸爸的小拳馆，“莲花他绍拳馆”的木招牌漆都剥落了，擂台有一边的绳子松垮垮的"),
   N("三个孩子坐在擂台边等着，最小的那个怀里抱着大人尺寸的拳套"),
   {n:"npc",who:"拜布的爸爸",t:"这三个孩子每个星期六都来，我教不动了，膝盖不听使唤……女儿啊，这间拳馆该关了"},
   B("sad","……爸爸，我是在这间拳馆长大的，我第一次踢腿，就是在这个角落"),
   N("最小的孩子站起来，只戴一边拳套，对着空气踢左脚，一屁股坐倒在地"),
   {n:"nar",t:"要说什么？",choice:[
    C("“拜布可以每个月回来教一次吗？诗里猜拳馆会送器材过来”",4,[{n:"npc",who:"拜布的爸爸",t:"……我女儿有了新拳馆，却没有丢下旧拳馆，我第一次听人这样说"},B("flustered","每个月第一个星期六，我保证")]),
    C("把拳套递给拜布，然后退开，让她教孩子",4,[N("拜布跪在最小的孩子旁边，一点一点帮他把腿摆好，没有一句道歉，只有“好棒哦”"),{n:"npc",who:"拜布的爸爸",t:"……教法跟她妈妈一模一样，这么有耐心"}])]},
   B("happy","莲花他绍拳馆的招牌会一直在……我还要重新替它上漆")]},
  {bg:"dorm_room",steps:G=>[N("过了好几个月，拜布绣的提花裙边还是只完成一半，折好放在床边的篮子里"),
   K("pout","（小声）拜布是故意慢慢绣的，我还看到她晚上把线拆掉！"),
   N("那天晚上你敲拜布的房门，她真的正在拆刚绣好的那一排线"),
   B("sad","……是卡蒂告状的，对吧"),
   B("sad","奶奶说，替谁绣的布，绣好了就要送出去，我怕送了之后，就再也没有理由待在那个人身边了"),
   {n:"nar",t:"要说什么？",choice:[
    C("“没有理由，也可以待在身边啊”",4,[B("flustered","……不需要理由"),N("拜布放下针，把拆掉的那排线，一针一针重新穿回去，很慢，可是不是因为害怕而慢")]),
    C("坐到旁边，帮忙拿绣框",4,[N("你们两个绣到午夜，她教你绣了一针，那一针是整块布里最歪的"),B("happy","这一针我不拆，它必须留在这条布里")])]},
   B("happy",rgdYL(G,c,"这条会绣完的……然后我要再绣下一条，给同一个人","这条会绣完的……然后，我要送给该拥有它的人"))]},
  {bg:"tvstudio",steps:G=>[N("泰拳杂志封面的摄影棚，闪光灯亮得刺眼，摄影师第十次说“看镜头，笑一个”"),
   B("sad","……我没办法看，每次看到镜头，我就看见十岁时自己在哭的照片"),
   N("拜布僵在白色背景中央，紧握着拳套，指节都发白了"),
   {n:"nar",t:"要怎么做？",choice:[
    C("请摄影师放音乐，改让她跟你打靶",4,[N("你拿起靶，拜布开始跟着节奏打，三分钟内就忘了镜头，摄影师快门按个不停"),N("登上封面的，是她回肘击的那一张，眼睛看着靶，嘴角微微上扬"),B("flustered","……这是我吗？我都不知道自己打拳时会笑")]),
    C("“看我也可以，不用看镜头，我就站在摄影师后面”",4,[N("拜布越过摄影师的肩膀，对上你的眼睛，肩膀慢慢放松下来"),N("登上封面的，是她直视前方的那一张，没有灿烂地笑，可是不再躲避目光"),B("flustered","……每个买杂志的人，都会看见我在看经理呢")])]},
   B("happy","爸爸买了十本杂志，发给全村……包括隔壁那个叔叔")]},
  {bg:"market_morning",steps:G=>[N("拜布家莲花池边的水疗馆，香茅和按摩油的香味，拜布的妈妈刚按完当天第八位客人"),
   {n:"npc",who:"拜布的妈妈",t:"你们来啦……这位就是经理吗？肩膀真的跟你说的一样硬呢"},
   N("妈妈一边替你按肩膀，一边说起拜布从没听过的事"),
   {n:"npc",who:"拜布的妈妈",t:"爸爸的拳馆欠债时，妈妈卖掉结婚时外婆送的金项链，在莲花池边开了这间小小的水疗馆，妈妈从来不说，是怕你一辈子跟妈妈道歉"},
   B("sad","……妈妈，我—"),
   {n:"npc",who:"拜布的妈妈",t:"不准道歉，是妈妈自己选的，妈妈想让你在爸爸盖的地方打拳"},
   {n:"nar",t:"拜布转头看你，眼眶含泪",choice:[
    C("“把想说的话跟妈妈说吧，不是道歉”",4,[B("flustered","……谢谢你，妈妈，谢谢你选择了我"),N("拜布的妈妈停下按你肩膀的手，手上还沾着按摩油，就抱住了女儿")]),
    C("“下一场比赛，妈妈一定要坐最前排”",4,[{n:"npc",who:"拜布的妈妈",t:"……妈妈会提前关店，关三天"},B("happy","那条项链，我要用那场比赛的出场费替妈妈买回来")])]},
   B("happy","经理的肩膀还硬吗……妈妈说，比我的还软一点点")]},
  {bg:"tasao_shrine",steps:G=>[N("程逸的他绍流师傅祠，卡蒂和拜布一起拜师傅，你坐在台阶上等"),
   N("祠堂的管理人拿出一张老黑白照片，两个年轻人勾肩搭背站在木擂台前"),
   K("surprised","这是爷爷！年轻时的猜爷爷！那旁边那个人是……"),B("surprised","……是我爸爸，二十岁的爸爸"),
   {n:"npc",who:"祠堂管理人",t:"这两个人是同一个师傅的徒弟，每天早上一起对练，后来各自去不同的府开拳馆，约好了，子孙总有一天要交手一次"},
   K("happy","那拜布和我，已经实现爷爷他们的约定了！"),
   {n:"nar",t:"两人都转头看你",choice:[
    C("“要不要拍一张跟爷爷和爸爸一样姿势的照片？”",4,[N("卡蒂和拜布在祠堂前勾肩搭背，摆出跟老照片一样的姿势，卡蒂笑得灿烂，拜布笑得害羞，却没有躲开镜头"),B("happy","这张照片我要寄给爸爸……我不再躲镜头了")]),
    C("“两支他绍流，在同一间拳馆里”",4,[K("happy","拜布现在正式是我的同门姐妹了！"),B("flustered","……嗯，正式的同门姐妹")])]},
   B("happy","爸爸和猜爷爷分开后，再也没有见过面……可是今天，他们的子孙在同一间拳馆里")]},
  {bg:"rg_north",steps:G=>[N("清迈擂台的大赛，拜布穿着粉红色泰拳短裤上场，裤边绣着两个小小的名字：“莲花他绍”和“诗里猜”"),
   N("擂台边最前排坐着爸爸、妈妈和傣仂奶奶，妈妈戴着新的金项链"),
   N("第三回合，拜布在对手的防守正中央回以“莲花绽放”肘击，没有犹豫，没有道歉，对手软倒，裁判开始数秒"),
   B("happy","（举手致胜，转向角落）……谢谢你！"),
   N("赛后的选手休息室，拜布把那条提花裙边递给你，每一排都绣完了，是莲花出水的花纹，正中央有一针歪歪的"),
   B("flustered",rgdYL(G,c,"绣好了，我要送给我想待在他身边、不需要理由的那个人","绣好了，我要送给让我不必为自己在这里而道歉的人")),
   {n:"nar",t:"要说什么？",choice:[
    C("“谢谢你，小莲”",5,[B("happy","……经理学会我的话了，用谢谢代替道歉")]),
    C("系在手腕上，跟她之前织的小块布并排",5,[B("flustered","……已经两条了，下一条我会绣得更快")])]},
   B("happy","我不再道歉了，我改说谢谢……谢谢你，让我有了自己的位置"),N("（拜布的故事，七章全部完结）")]}],
 fest:[
  ["sports","sportsday",G=>[N("县运动会，诗里猜拳馆当粉红队的加油团，拜布被卡蒂拉到最前面拿加油牌"),
   B("flustered","我从来没有大声替谁加油过……在爸爸的拳馆只有我和爸爸，没有人可以让我加油"),
   {n:"nar",t:"粉红队的接力快要输了",choice:[
    C("在她旁边喊得最大声加油",4,[N("拜布看着你喊到声音沙哑，然后也跟着用北部话大喊“加油哦！”喊到全场都转头看"),B("happy","……我喊出来了！真的好 muan jai 哦")]),
    C("让她去跑最后一棒",4,[N("拜布跑最后一棒，在最后一个弯道超过绿队，然后转头向被超过的人低头道歉"),K("happy","拜布！赢了就不用道歉啦！"),B("flustered","……习惯了")])]}]],
  ["salak","temple",G=>[N("拳馆附近寺庙的抽签供篮节，拜布用竹子编了小小的篮子，放进米、点心，还有一小块提花布"),
   B("happy","我们北部会替过世的人供奉篮子……这个是给爷爷的，我从来没见过他"),
   B("sad","不过今年，我还想写上另一个人的名字，猜爷爷，卡蒂的爷爷，创办这间拳馆的人"),
   {n:"nar",t:"要怎么做？",choice:[
    C("亲手写上猜爷爷的名字",4,[N("法师抽到拜布的签，慢慢念出篮子上的两个名字，卡蒂站在后面，眼眶含泪"),B("happy","……两位爷爷，都收到同一个孙女的饭了")]),
    C("也找卡蒂来一起供奉",4,[K("sad","……拜布，我不知道北部可以这样做"),B("happy","可以的，妹妹的爷爷，就像姐姐的爷爷")])]}]],
  ["newyear","newyear",G=>[N("跨年夜，拜布抱着两条厚毯子上拳馆屋顶，准备看烟火"),
   B("happy","每年我都跟爸爸坐在家里拳馆的屋顶看烟火，今年我打电话跟爸爸说，我要在这里看"),
   B("flustered","爸爸说“很好，明年也带他来家里看”……爸爸说的是经理哦"),
   {n:"nar",t:"三……二……一……",choice:[
    C("盖同一条毯子",4,[N("拜布一点一点靠过来，第一朵烟火绽开时，两个人的肩膀碰在一起"),B("happy","……这是第一个，我不觉得冷的新年")]),
    C("“明年去你家看吧”",4,[B("flustered","……爸爸会腌一整年的酸肉等着"),B("happy","约好了哦，明年的新年，在莲花他绍拳馆的屋顶上")])]}]],
  ["songkran","songkran",G=>[N("北部泼水节，拜布带你回家，替爸爸妈妈浇水祈福，一瓢香荚水放在木桌上等着"),
   {n:"npc",who:"拜布的爸爸",t:"要替我浇水？……我可不是你爸爸"},B("flustered","爸！"),
   {n:"npc",who:"拜布的妈妈",t:"（笑）就让他们浇吧，反正明年也要浇的"},
   {n:"nar",t:"拜布的爸爸伸出手等着",choice:[
    C("在爸爸手上浇香荚水，再用北部话祈福",4,[N("你说错了两个北部字，爸爸笑到把香荚水洒了出来，然后在你手腕上绑上棉线"),{n:"npc",who:"拜布的爸爸",t:"……继续练吧，我女儿很会教的"}]),
    C("浇水后，谢谢爸爸盖了小莲长大的拳馆",4,[{n:"npc",who:"拜布的爸爸",t:"……我的拳馆很小，可是我女儿比拳馆还大"},N("爸爸在你手腕绑上棉线，打的是每年替女儿绑的同一种结")])]},
   B("happy","那条线不可以剪哦，要让它自己断掉，愿望才会成真")]]],
 anniv:[
  [13,"camp",G=>[N("正好三个月，拜布递给你一个小布袋，里面是一条绣着莲花花苞的手帕"),
   B("flustered","是花苞……三个月还是花苞，我每三个月绣一条，花会慢慢地开"),
   B("happy","这条我绣得非常快，两晚就完成了，因为我不怕它绣好了")]],
  [26,"kitchen",G=>[N("半年，拜布用秘密店阿姨的配方煮咖喱面请全馆，自己花三个小时舂咖喱酱"),
   B("happy","配方的阿姨用视频隔着屏幕试吃，她说有九成像"),
   {n:"nar",t:"咖喱面味道怎么样？",choice:[
    C("“剩下的一成，是小莲自己的味道”",4,[B("flustered","……经理一天比一天会说话，我得小心了")]),
    C("吃光一碗，再要一碗",3,[B("happy","可以再添！我煮了一大锅，够全馆吃，加上经理的两碗")])]}]],
  [52,"river",G=>[N("一年，拜布带你来到拳馆后面的滨河渡口，就是那天她借隔壁叔叔的竹筏来撑的地方"),
   N("她递给你第四条手帕，绣的是盛开的莲花"),
   B("happy","三个月，六个月，九个月，一年……开花了"),
   B("flustered","明年我要开始绣新的花，莲花开了就会有莲蓬，莲蓬里有莲子……我是说花纹啦！"),
   {n:"nar",t:"要说什么？",choice:[C("“就算是花纹也好，每一条我都会留着”",4,[B("happy","……每一条哦，约好了")]),C("“明年去你家放天灯吧”",4,[B("flustered","……明年的水灯天灯节在我家，爸爸会准备两盏天灯")])]}]]],
 cards:{
  rgd_bb_n:{r:"N",t:"用谢谢代替道歉",hint:"阅读拜布第一章",bg:"camp",need:G=>!!G.seen.rgd_baibua_ms_0,steps:[N("拜布的沙袋上贴着一张小纸牌，是卡蒂的字迹：“对不起 = 0次 / 谢谢 = 无限次”"),B("flustered","是卡蒂写的……我不敢撕下来"),B("happy","今天谢谢说了二十三次，对不起一次……那次是我真的踩到阿丹姨的脚")]},
  rgd_bb_r1:{r:"R",t:"莲花他绍拳馆",hint:"回到拜布爸爸的小拳馆",bg:"camp_buatasao",need:G=>!!G.seen.rgd_baibua_ms_1,steps:[N("“莲花他绍拳馆”的木招牌重新漆成粉红色，擂台四边的绳子都绷紧了，七个孩子排队等着每个月第一个星期六"),B("happy","从三个变成七个了……最小的那个，会踢左脚了")]},
  rgd_bb_r2:{r:"R",t:"不躲避目光的封面",hint:"拜布拍泰拳杂志封面",bg:"tvstudio",need:G=>!!G.seen.rgd_baibua_ms_3,steps:[N("市场口的书报摊上，泰拳杂志排成一排，封面是穿粉红色战服的拜布，没有灿烂地笑，却也不躲避任何人的目光"),B("flustered","……每次经过这个摊子，我都低着头，可是封面上那个人，已经不低头了")]},
  rgd_bb_sr:{r:"SR",t:"两支他绍流",hint:"他绍师傅祠的拜布和卡蒂",bg:"tasao_shrine",need:G=>!!G.seen.rgd_baibua_ms_5,steps:[N("拜布房间的架子上并排放着两张照片，旧的那张黑白，两个年轻人勾肩搭背，新的那张彩色，两个女孩摆着同样的姿势"),K("happy","五十年后，姿势一模一样！"),B("happy","……这次我没有躲镜头")]},
  rgd_bb_ssr:{r:"SSR",t:"出水莲花",hint:"拜布最终章",bg:"night_north",need:G=>!!G.seen.rgd_baibua_ms_6,steps:[N("绣满的提花布，莲花出水的花纹，正中央有一针歪歪的，系在手腕上，挨着最初那块小布"),B("happy","莲花出了水就会开，开花，不用跟任何人道歉"),B("flustered","……谢谢你等它开花")]}}});}

/* v1.91.235 (Man): ทับทิม — the loud one who can't stand silence or eating alone. Her arc: why the table matters
   (the year her father stopped eating with her after she chose kicks over his punches), her two big brothers, sitting in silence,
   Ploy and the Korat line, her little brother's law degree, her father's phin, and a mo lam stage at Phimai.
   Isan speech (ข้อย · เด้อ · บ่ · อีหลี · คัก · ม่วน). */
{const c="tabtim",T=rgdS(c),N=rgdN,C=(t,n,then)=>rgdC(c,t,n,then),P=(f,t)=>({n:"ploy",f,l:"casual",t}),D=t=>({n:"npc",who:"塔婷的爸爸",t});
rgdRegister(c,{
 chats:[
  {id:"ttd_alone",x:[
   ["经理吃饭了没！我不想一个人吃啦",[["正要去吃，一起来吧",2,"走！我已经拿着盘子在房门口等了，哈哈"],["已经吃过了",0,"……哎哟，我又慢了一步"],["为什么不喜欢一个人吃饭？",1,"……改天再说啦，今天先吃饭"]]],
   ["在呵叻老家，吃饭一定要围成一圈，十个人以上，谁不来，妈妈就追到房间里去",[["好温馨哦",2,"超温馨！吵到隔壁的狗都在叫"],["我们拳馆也是长桌啊",2,"对！所以我从第一餐就喜欢这间拳馆了"],["好热闹耶",0,"热闹可是好玩！"]]],
   ["哪天我一个人吃饭，经理传个讯息来就好，这样就够了",[["每次都会传",2,"……说好了哦！我已经截图了"],["视频一起吃也可以",2,"哎哟，好主意！手机靠着水杯放就行了"],["都长大了，一个人吃也行吧",0,"……可以，可是我不喜欢"]]]]},
  {id:"ttd_bros",x:[
   ["碧哥传比赛影片来，第一回合就KO，就是来炫耀的啦",[["你哥哥好厉害",1,"厉害！拳头跟爸爸一样重，这我承认"],["你怎么回她？",2,"我把自己高踢KO的影片回敬过去了，哈哈，他到现在还没读"],["你们一直在较量耶",1,"从出生就在较量啦！"]]],
   ["宁哥还说，女生打拳就只是踢漂亮给人拍照的",[["他还没被你结结实实踢过",2,"哈哈！很快就会让他挨一脚！"],["别放在心上",1,"我在意！超级在意！"],["你哥哥说话好重",1,"只有嘴巴重啦，心没有那么重"]]],
   ["小时候两个哥哥拿我当活沙袋，所以我先学会闪，才学会打",[["就是这样，你才这么厉害",2,"……我从来没这样想过耶，他们不是故意的，却教会了我"],["好可怜",0,"不用可怜我！我十二岁就踢回去了"],["爸妈没阻止吗？",1,"妈妈拿电蚊拍追着他们两个打，哈哈"]]]]},
  {id:"ttd_quiet",x:[
   ["今天拳馆好安静，大家都跑去哪了，我心里好冷哦",[["去市场了，等一下就回来",1,"……我已经放莫兰等着了"],["那我们先聊聊吧",2,"耶！要聊很久哦，先别挂"],["安静也不错啊",0,"才不好！"]]],
   ["我为什么会怕安静呢……我不知道，只知道，那好像爸爸不跟我说话的时候",[["爸爸以前不理你吗？",2,"……整整一年，我十二岁的时候，等我准备好了再说给你听"],["安静不一定代表生气",2,"我知道……可是我的身体还不相信"],["放点音乐吧",0,"已经在放了！开到最大声了"]]],
   ["哪天你要对我安静的话，安静之前先告诉我原因，我只要这样就好",[["我保证，每次都会说",2,"……谢谢经理，我记在心里了"],["我绝对不会对你安静",1,"骗人啦，不过我喜欢听"],["好",0,"……知道了"]]]]},
  {id:"ttd_ploy",x:[
   ["珀洛伊跟我一样是呵叻人，可是超安静，我说十句，她回一个字",[["刚好互补",2,"对！我替她说，她替我想"],["珀洛伊会嫌烦吗？",1,"珀洛伊说不会……用嫌烦的表情说的，哈哈"],["你们聊得来吗？",1,"用膝撞沟通啦，每天早上一起练膝撞"]]],
   ["今天我讲丸子摊的笑话，把珀洛伊逗笑了，我好骄傲",[["珀洛伊很难笑的",2,"对啊！我已经记下日期了"],["什么笑话？",1,"不能说，是呵叻的笑话，别人听不懂"],["好厉害",1,"哈哈，谢谢啦"]]],
   ["珀洛伊告诉我膝盖的事了，我替她哭了",[["你真好心",2,"……我很容易哭，不过是真的替她痛才哭的"],["珀洛伊怎么说？",1,"珀洛伊递给我卫生纸，说“说的人没哭，听的人哭了”，哈哈"],["好容易哭哦",0,"……对，容易哭"]]]]},
  {id:"ttd_law",x:[
   ["我弟法律系期中考，全年级第三名！",[["我也替你骄傲",2,"我已经哭了！在沙袋前面哭的"],["因为姐姐供他念书嘛",2,"……不是，是他自己用功，我只是付学费"],["才第三名？",0,"三百人里的第三名耶！"]]],
   ["他说想退学去工作还我钱，我超生气的",[["他只是想报答你",2,"……我知道，可是我供他念书，不是为了让他还钱"],["直接跟他说吧",1,"我已经对着电话吼过了，哈哈"],["让他自己决定吧",1,"……如果他是因为想才选，我答应，如果是因为愧疚才选，我不答应"]]],
   ["弟弟说，他念法律是因为想写不坑拳手的合约，就像我差点签下的那种",[["你弟好厉害",2,"……我今天才知道，又哭了一次"],["以后我们拳馆可以请他",2,"咦！真的吗！我现在就去跟弟弟说！"],["是很好的职业",1,"超好的！"]]]]},
  {id:"ttd_phin",x:[
   ["爸爸的品琴断弦三年了，我还带在身边，明明我不会弹",[["为什么不修？",1,"……我想让爸爸自己修，可是不敢开口"],["品琴对你很有意义呢",2,"妈妈说，我出生的时候，爸爸就用它弹了一首曲子"],["买新的怎么样",0,"不行！只有这一把"]]],
   ["爸爸教过我，好的泰拳要像品琴一样有节奏，所以我用兰普伦的节奏踢",[["听了好想看",2,"来看啊！我踢成一首歌给你听"],["爸爸教得真好",1,"他还跟我说话的时候，教得很好"],["兰普伦是什么？",1,"是慢慢的、很好玩的莫兰节奏"]]],
   ["如果有一天爸爸帮我修好品琴，我会哭得比拿到奖杯时还惨",[["那天我也会在场",2,"……说好了，你要帮我拿卫生纸"],["说不定很快哦",1,"……经理，别让我抱希望啦"],["你好常哭哦",0,"对！我常哭！"]]]]},
  {id:"ttd_molam",x:[
   ["经理听莫兰吗！我传了十首，要全部听完哦",[["都听完了，我喜欢第三首",2,"第三首我也最喜欢！心有灵犀耶"],["好长哦",0,"要听完哦！"],["开车时听",1,"太好了！要跟着唱哦"]]],
   ["小时候，比起当拳手，我更早想当莫兰的伴舞",[["为什么想法变了？",1,"因为腿长，踢得比跳得远，哈哈"],["现在也还可以当啊，在心里",2,"……对！我每晚都自己一个人跳"],["我完全想象得出来",1,"很美哦，我保证"]]],
   ["拳馆如果办派对，我可以放现代莫兰吗？",[["可以，放大声点",2,"耶！我还要自己请莫兰歌手来，开玩笑的……还是不是呢"],["放轻一点的歌吧",1,"莫兰没有轻的歌啦，经理"],["丹师傅会抱怨的",0,"丹师傅跳得比谁都好，我看到了！"]]]]},
  {id:"ttd_somtam",x:[
   ["十根辣椒的凉拌木瓜，经理能吃几根？",[["两根就够了",1,"太弱了！我做三根的给你"],["跟你一样，十根",2,"哇！有胆量！不过不准哭哦"],["我不吃辣",0,"……我做泰式的给你，甜甜的"]]],
   ["阿丹姨不准我在厨房舂了，说辣椒粉飘到大家都在咳嗽",[["在外面舂也行啊",2,"木臼我搬到拳馆门口了，路过的人还会停下来买哦！"],["辣椒少一点吧",1,"不减！只减心意"],["阿丹姨说得对",0,"……对，全馆都在咳"]]],
   ["今天珐跟着我吃了十根辣椒，哭了一整个傍晚，哈哈",[["珐一定不会认输",2,"珐说明天要十一根！我喜欢珐"],["又在捉弄珐了",1,"我没有捉弄她！是珐自己来挑战的"],["珐好可怜",1,"我已经给她冰牛奶了"]]]]},
  {id:"ttd_cry",x:[
   ["今天我哭了三次，看主人回家的狗影片一次，练习完一次，然后就是现在这次",[["这次是为什么哭？",2,"……因为我正好一个人的时候，经理就传讯息来了"],["哭好多哦",0,"哭完就轻松了啊"],["狗的影片也传来",1,"传了！不要跟着哭哦"]]],
   ["两个哥哥说，哭就是软弱，所以我一直都躲在浴室里哭",[["在哪里哭都可以，不是软弱",2,"……以后我要在外面哭，也要在经理面前哭"],["你哥哥想错了",1,"我知道！可是他们不肯承认"],["浴室也挺有隐私的",0,"……那里很冷耶"]]],
   ["我的小学老师说过，容易哭的人，就是感受很多的人",[["老师说得对",2,"……我今天才相信老师"],["感受多也是好事",2,"高兴的时候好，难过的时候累"],["你都记得啊？",1,"每一句让我开心的话，我都记得哦"]]]]},
  {id:"ttd_silk",x:[
   ["妈妈在织一条新的丝绸，双那伽花纹，已经织四个月了",[["一定很漂亮",1,"妈妈传照片来了，超漂亮！"],["妈妈是织给谁的？",2,"……妈妈不说，可是她问了经理的尺寸哦"],["四个月好久",1,"好的丝绸本来就要很久啊"]]],
   ["上次直播卖妈妈的布，问模特儿的人比问布的还多",[["下次你自己穿着展示吧",2,"……我穿的话，没有人会问啦，哈哈，开玩笑的，穿也行"],["模特儿的出场费很贵哦",1,"用凉拌木瓜付可以吗？"],["不直播了",0,"……妈妈会难过的哦"]]],
   ["妈妈说，她织的第一条丝绸，是结婚前织给爸爸的",[["你妈妈真浪漫",2,"……妈妈说，那时候爸爸根本不知道，布就是告白"],["爸爸还留着吗？",1,"爸爸每次去功德会都穿，都旧到变薄了"],["织了多久？",0,"六个月！"]]]]},
  {id:"ttd_kicks",x:[
   ["我们家是重拳拳馆，可是我用踢的，爸爸就在拳馆给我取了绰号，叫“走偏的孩子”",[["听了好心疼",2,"……很痛，我从来没跟人说过"],["爸爸现在还这样叫吗？",1,"不叫了，从我拿到奖杯以后"],["真好笑",0,"……不好笑啦"]]],
   ["十二岁时，我因为腿长选了踢腿，爸爸整整一年没跟我说话",[["整整一年？",2,"……整整一年，爸爸每天都在我练习回来之前先吃完饭，所以我一直都是一个人吃"],["爸爸好冷淡",1,"爸爸对女儿狠心，对斗鸡却心软"],["那是什么时候改变的？",1,"……爸爸站在披迈擂台后面的那天"]]],
   ["现在我知道，为什么我不喜欢一个人吃饭了",[["是因为那一年，对吧",2,"……对，经理猜对了，你总是会好好听我说"],["以后不用再一个人吃了",2,"……说好了哦！我会记住的"],["都过去了",0,"……还没过去"]]]]},
  {id:"ttd_rice",x:[
   ["呵叻下雨了，妈妈传来绿油油的稻田照片，我好想家",[["我们去你家玩吧",2,"走！我带你去插秧，腿会湿到膝盖哦"],["照片好美",1,"我家的稻田是全世界最美的"],["这里也在下雨",1,"可是没有稻田啊"]]],
   ["小时候我在田埂上跑来练平衡，掉进田里一百次",[["就是这样才能踢那么高",2,"……对！经理懂我的拳"],["掉进田里全身都湿了吧",1,"湿答答的，然后被妈妈追着打，哈哈"],["太好笑了",1,"哈哈，对啊！"]]],
   ["如果有一天我不打拳了，我想回去跟妈妈种田，旁边再开一间小拳馆",[["听起来太棒了",2,"……经理会来看我吗？"],["还早得很呢",1,"早得很！我还踢得动"],["种田很累哦",0,"累，可是吃得饱啊"]]]]},
  /* when she is yours */
  {id:"ttd_l1",need:G=>rgdL(G,c),x:[
   ["我跟妈妈说我有对象了！第一个问题竟然是“能吃辣吗”",[["跟妈妈说我能吃三根",1,"妈妈说还要再练习，哈哈"],["跟妈妈说我吃发酵鱼",2,"……妈妈说第一题过关，第二题要来家里考"],["妈妈没问别的吗？",1,"第二题是会不会吃糯米饭"]]],
   ["在真的跟你说喜欢之前，我对着镜子练了三个星期",[["好想再听一次",2,"……喜欢……好了！脸好烫！"],["镜子比我还先听到",1,"镜子不会回答，可是你会啊"],["三个星期？",1,"三个星期又五天！"]]],
   ["我已经三十天没有一个人吃饭了，我都数着",[["第三十一天也不会",2,"……经理这样说，我又要哭了啦"],["你跟琳一样会数耶",1,"琳教我的啦，哈哈"],["那就好",0,"超好的！"]]]]},
  {id:"ttd_l2",need:G=>rgdL(G,c),x:[
   ["今天有粉丝来要跟我握手，我说左手已经被预约了",[["被谁预约的？",2,"……干嘛问，你明明知道"],["让他握右手啊",1,"右边是拿来踢的，哈哈"],["粉丝好多哦",1,"超多，有一半是呵叻市场的阿姨，哈哈"]]],
   ["你太久没消息，我还是会心慌，虽然知道你在忙",[["我每小时传一张橘猫贴图给你",2,"……我每一张都会留着"],["对不起，最近很忙",1,"不用道歉，只要照约定，安静之前先说一声就好"],["不用担心",0,"……我会担心"]]],
   ["今晚我没放音乐，安静了整整十分钟，因为坐在你旁边",[["这样安静也很好",2,"……好得有点奇怪，我第一次在这间拳馆听见蟋蟀叫"],["十分钟耶",1,"对！新纪录！"],["为什么不开？",0,"……不用再放了"]]]]},
  {id:"ttd_l3",need:G=>rgdL(G,c),x:[
   ["碧哥和宁哥知道我有对象了，两个人传讯息来威胁你，我替你删掉了",[["威胁什么？",1,"……如果把妹妹弄哭，他们就来清迈，我回他们说，我本来就每天哭，哈哈"],["不用删也没关系啊",2,"……你胆子好大，那我转传给你咯"],["哥哥们担心你嘛",2,"……是呵叻式的担心，用拳头担心"]]],
   ["宁哥也要了你的号码，说想聊我们拳馆女子泰拳的事",[["给他吧",2,"……宁哥也为说女生打拳那句话道歉了哦，透过我转达的"],["要聊什么？",1,"他想送表妹来练拳！"],["怕被打",0,"……他不会打妹妹的对象啦，应该吧"]]],
   ["我们家吵得要命，你受得了吗？",[["我喜欢这样吵吵闹闹",2,"……那就好，因为你这辈子都会听到咯"],["我已经买好耳塞了",1,"哈哈，没用的啦，妈妈的声音比耳塞还厉害"],["应该受得了吧",0,"不可以“应该”！"]]]]},
  {id:"ttd_l4",need:G=>rgdL(G,c),x:[
   ["我写了一首莫兰给你，还没写完，只有一段",[["唱那段给我听听",2,"……录音传过去了，不准在别人面前放哦！"],["一段就很好了",1,"虽然只有一段，我改了三十次哦"],["你还会写歌？",1,"会一点点，爸爸教的"]]],
   ["那段唱的是“橘猫不再寂寞了，因为有人坐着陪它吃饭”……不准笑哦",[["不会笑",2,"……写的时候我哭了"],["橘猫好可爱",1,"哈哈，橘猫就是我啦！"],["会不会太短？",0,"我很快就会写下去的！"]]],
   ["有一天我要在真的莫兰舞台上唱这首歌，在你面前",[["我会站在舞台前",2,"……要站第一排哦！我会找你的"],["先在拳馆唱吧",1,"在拳馆唱的话，丹师傅一定会跳起来！"],["会害羞吗？",1,"会！可是我要唱！"]]]]},
  {id:"ttd_l5",need:G=>rgdL(G,c),x:[
   ["爸爸问你会不会打拳，我说不会，他沉默了好久",[["你爸爸怎么说？",1,"爸爸说“没关系，不会打拳的人，就不会打我女儿”，哈哈"],["那我跟爸爸学拳也可以",2,"……爸爸会超高兴的，他一直想再有一个重拳的徒弟"],["不一定要会打拳啊",0,"爸爸不这么想哦"]]],
   ["妈妈那条丝绸织好了，双那伽花纹，尺寸刚刚好是你的",[["是妈妈织给我的吗？",2,"……妈妈说，第一条是给爸爸的，这条是给以后的一家人的，啊，我说太多了！"],["好漂亮，替我谢谢妈妈",2,"妈妈说要穿去功德会哦！"],["穿了会热吗？",0,"丝绸很凉的！"]]],
   ["我说太多了，忘掉吧！……不忘也可以啦",[["那就不忘",2,"……你不忘，我也不忘"],["已经忘了",0,"……真的忘了吗？"],["每个字都记得",2,"哎哟，脸好烫！"]]]]},
  {id:"ttd_l6",need:G=>rgdL(G,c),x:[
   ["自从有了你，我哭得少了，可是笑变成两倍了哦",[["常笑很好啊",2,"……我每次笑，你都会跟着笑，我看到了哦"],["你也有数吗？",1,"琳帮我数的！哈哈"],["想哭也可以哦",2,"我知道！就是因为知道可以哭，所以才哭得少了"]]],
   ["今天是我第一次一个人吃饭却不寂寞，因为知道傍晚会跟你一起吃",[["今晚吃什么？",2,"烤鸡和糯米饭！我已经订好了"],["长大了呢",1,"……对，我长大了"],["很好",0,"超好的！"]]],
   ["我喜欢你，没有对着镜子练习了，直接就说得出口",[["我也喜欢你",2,"……你说伊善话了！我又要哭了！"],["真的不用练习了呢",1,"不用了，它自己就会跑出来"],["我知道",0,"……你也要说喜欢啊！"]]]]},
  {id:"ttd_vs_ploy",need:G=>{const L=(G.cal||[]).filter(x=>(x.a==="ploy"&&x.b===c)||(x.a===c&&x.b==="ploy"));const x=L[L.length-1];return !!x&&gameWeek(G)-(x.absWeek||0)<=2;},rep:12,x:[
   ["我跟珀洛伊的比赛打完了，呵叻对呵叻，爸爸看了直播，给我们两个都打了电话",[["爸爸怎么说？",1,"爸爸说“两个呵叻人，一个踢腿，一个膝撞，我为两个都骄傲”……爸爸终于肯说“踢腿”了！"],["开心吗？",2,"超好玩的！第五回合珀洛伊还笑了！"],["谁赢了？",0,"不重要啦，我们已经一起去吃凉拌木瓜了"]]],
   ["珀洛伊说，我的踢腿让她的膝撞得动脑筋，我好骄傲",[["以珀洛伊来说，那是很大的称赞",2,"……对啊！珀洛伊比丹师傅还难称赞人"],["踢得真的好",1,"谢谢啦"],["珀洛伊的膝盖没事吧？",1,"没事，珀洛伊说比以前更强壮了"]]],
   ["今晚我和珀洛伊一起站着吃丸子，她又被我的笑话逗笑了",[["同一个笑话？",1,"同一个！每次她都笑"],["很高兴你们感情这么好",2,"……两个呵叻女孩，同一间拳馆，太棒了"],["丸子好吃吗？",1,"好吃！我也买给你了"]]]]},
  {id:"ttd_moved",need:G=>rgdIn(G,c)&&!!G.region.joined&&G.region.joined[c]!=null&&gameWeek(G)-(+G.region.joined[c]||gameWeek(G))<=6,x:[
   ["来拳馆的第一餐，我坐在珐和卡蒂中间，比我家还吵！",[["欢迎",2,"……谢谢啦，盛饭的时候我有点哭了"],["珐最吵，对吧",1,"珐跟我平手！丹师傅还敲盘子制止我们"],["习惯了吗？",1,"从第一口就习惯了！"]]],
   ["我的房间在珀洛伊隔壁，她已经敲三次墙壁叫我把莫兰关小声了",[["小声一点哦",1,"……调低两格了，还是很吵"],["珀洛伊会习惯的",2,"珀洛伊说第三首很好听！哈哈"],["戴耳机听嘛",0,"那就不好玩了啊"]]],
   ["阿丹姨说我吃的糯米饭比男拳手还多",[["糯米饭就是力量",2,"对！呵叻的力量！"],["吃很多却不胖",1,"踢一踢就全烧掉了！"],["要不要少吃一点？",0,"不减！"]]]]}],
 hearts:{
  30:G=>[{...N("晚上十点多，塔婷从拳场后面路边的粥摊打电话来，周围安静得不寻常"),bg:"night_isan"},
   T("sad","我今天点数输了……大家都回拳馆了，我说会跟上，可是我一个人坐在这里"),
   T("sad","这碗粥都凉了，我一口都没吃……一个人吃不下"),
   {n:"nar",t:"要怎么做？",choice:[
    C("“在那里等着，我过去陪你一起吃”",3,[N("二十分钟后你坐到她对面，再点一碗粥，塔婷把那碗凉掉的吃得干干净净"),T("flustered","……粥都凉透了，可是我吃光了")]),
    C("视频，把手机靠着水杯，隔着屏幕一起吃泡面",3,[N("看到你晚上十点在拳馆厨房煮泡面，塔婷边哭边笑"),T("happy","……我现在不是一个人吃了")])]},
   T("happy","谢谢你……粥钱我付哦")],
  85:G=>[{...N("练习后的小派对，塔婷照例大声放莫兰，然后突然把音乐关掉，站在训练场中央，手里拿着爸爸修好的品琴"),bg:"camp_night"},
   T("flustered","我的歌写完了，就是说只有一段的那首……现在有四段了"),
   N("塔婷拨动三根弦，声音还有点抖，然后慢慢唱起兰普伦，全馆鸦雀无声，没有人敢大声呼吸"),
   N("最后一段她唱道：“橘猫不再寂寞了，不是因为热闹，而是能跟这个人一起安静”"),
   T("sad","……唱完了，大家都安静了，我怕这种安静"),
   {n:"nar",t:"要怎么做？",choice:[
    C("第一个鼓掌，大喊再唱一次",4,[N("全馆跟着鼓掌，珐哭了，卡蒂喊着要再听一遍，珀洛伊慢慢点头"),T("happy","……刚才的安静，是大家都在认真听，对吧，我现在才懂")]),
    C("走过去静静坐在旁边，牵起她的手",4,[N("你什么都没说，在训练场中央坐到塔婷身边，那片安静持续了十秒，然后全馆开始鼓掌"),T("flustered","……十秒钟，我一点都不怕")])]}]},
 ms:[
  {bg:"kitchen",steps:G=>[N("某天晚餐，拳馆的长桌只剩你和塔婷，其他人都去逛庙会了，塔婷异常安静"),
   T("sad","经理…… 我来说之前说改天再讲的那件事，为什么我不喜欢一个人吃饭"),
   T("sad","十二岁时，我因为腿长，选了踢腿不选拳头，爸爸的拳馆是重拳拳馆，他女儿却选了踢腿……爸爸整整一年没跟我说话"),
   T("sad","爸爸每天都在我练习回来之前先吃完，我的饭盖在饭罩底下等着，我一个人在厨房吃了三百六十五天"),
   {n:"nar",t:"要说什么？",choice:[
    C("“明天我等你一起吃，后天也是”",4,[T("flustered","……说好了哦，我会盯着你的"),N("隔天，长桌最前头贴了一张纸，是丹师傅的字迹：“这张桌子的规矩第1条：没有人一个人吃饭”"),T("happy","是丹师傅自己写的哦！我拍照了！")]),
    C("把糯米饭盛到她盘里，陪她一直吃到吃完",4,[N("你尽可能吃得很慢，塔婷也跟着慢慢吃，两个人坐到咖喱都凉了"),T("happy","……那一年，只要有一天，有人这样陪我坐着，我大概就不会这么怕了")])]},
   T("happy",rgdYL(G,c,"这件事，除了妈妈，我没跟任何人说过……你是第二个","这件事，我从来没跟任何人说过……谢谢你听完"))]},
  {bg:"camp_phimai",steps:G=>[N("披迈的重拳拳馆，碧哥和宁哥抱着手站在屋后的擂台等着"),
   {n:"npc",who:"宁哥",t:"听说你在清迈的拳馆很厉害是吧，塔婷，上来一回合，让哥看看你漂亮的踢腿，对哥的拳头有什么用"},
   T("pout","……就一回合哦，哥你就会知道了"),
   N("第一回合，宁哥用重拳步步进逼，塔婷踩着兰普伦的节奏绕圈后退，然后一记左高踢，时机刚刚好，宁哥踉跄靠上围绳"),
   {n:"npc",who:"碧哥",t:"……宁，下来吧，你妹妹三年前就比你强了"},
   {n:"nar",t:"宁哥站着不动，然后转头看你",choice:[
    C("“塔婷的踢腿，是小时候闪两位哥哥的拳头学来的”",4,[{n:"npc",who:"宁哥",t:"……真的吗，塔婷"},T("flustered","真的啊！两位哥哥不是故意的，却教会我闪躲了"),{n:"npc",who:"宁哥",t:"……那这也是我们家的踢腿了，对不起，妹妹，漂亮踢腿那句话"}]),
    C("递冷毛巾给宁哥",3,[{n:"npc",who:"宁哥",t:"……你的拳馆很有礼貌嘛，塔婷"},T("happy","是我的拳馆啊！"),{n:"npc",who:"宁哥",t:"明年也教哥踢腿吧，哥想在四十岁学会踢"}])]},
   T("happy","我等了一辈子，等哥哥看见我……今天他们看见了")]},
  {bg:"khmer",steps:G=>[N("凌晨五点的披迈石宫，塔婷约你来看太阳从门缝升起，没有半个观光客"),
   T("flustered","我要试试安静，十分钟，不说话，不放歌……你不准先说话哦"),
   N("第一分钟，塔婷动了动手，第三分钟，她用脚打着节拍，第五分钟，她静了下来，看着第一道光慢慢穿过石门"),
   N("第八分钟，眼泪静静流下她的脸颊，没有一声啜泣"),
   {n:"nar",t:"十分钟到了",choice:[
    C("还是不说话，让她先开口",4,[T("sad","……我想起爸爸了，他不跟我说话的那年，我以为他讨厌我，可是刚才安静的时候我想到，也许爸爸跟我一样，不知道该怎么开口"),T("happy","安静不一定代表讨厌……我是在这里才知道的")]),
    C("“你安静十分钟了呢”",3,[T("happy","……这十分钟我一点都不怕，因为有人坐在旁边"),T("sad","可是我也不知道自己为什么哭……大概是想起爸爸了吧")])]},
   T("happy","这座石宫安静了一千年……我安静了十分钟，也算厉害了")]},
  {bg:"camp",steps:G=>[N("珀洛伊一个人坐在训练场角落包扎膝盖，塔婷走过去坐到她旁边，拿着两串丸子"),
   T("happy","珀洛伊！新笑话！为什么呵叻人喜欢站着吃丸子……因为坐下来，呵叻的感觉就跑掉了！"),
   P("pout","……这是我听过最烂的笑话"),N("珀洛伊说完，却笑了出来，笑得比拳馆里任何人听过的都大声"),
   P("sad","塔婷……我以前待的呵叻拳馆，没有人像你这样笑，我们练到安静，赢了也安静，痛了也安静"),
   T("sad","……我会吵，是因为怕安静，珀洛伊，我根本没有多厉害"),
   {n:"nar",t:"两个呵叻女孩一起转头看你",choice:[
    C("“你们轮流教对方吧，一个教安静，一个教大笑”",4,[P("happy","……大笑也可以教吗？"),T("happy","那珀洛伊教我安静，我教珀洛伊大笑！说定了！")]),
    C("坐下来一起吃丸子",3,[N("三个人在短短的安静里吃着丸子，塔婷不害怕，珀洛伊也不尴尬"),P("happy","……这样安静也很好，塔婷"),T("happy","可以！有珀洛伊和经理在的安静，我可以！")])]},
   T("happy","两个呵叻女孩，同一间拳馆，我要打电话告诉爸爸")]},
  {bg:"lecture_hall",steps:G=>[N("塔婷带你去曼谷，看弟弟在法律系课堂上报告，题目是“公平的运动员合约”"),
   N("屏幕上是那伽联赛合约第14.3条，画着红色底线，弟弟慢慢解释这一条怎么坑拳手"),
   {n:"npc",who:"塔婷的弟弟",t:"我选法律系，是因为我姐姐差点签了这样的合约……我希望每个拳手，都有人像这样帮他们读合约，那是我姐姐从来没有的"},
   T("sad","……我从来不知道耶，我还以为他是被我逼着念书的"),
   N("下课后，弟弟走过来，递给你一叠文件"),
   {n:"npc",who:"塔婷的弟弟",t:"这是新的拳手合约草案，是我的毕业作品，如果不嫌弃，请拳馆试用看看"},
   {n:"nar",t:"你怎么回答？",choice:[
    C("“诗里猜拳馆会用，等你毕业，我们就请你当法律顾问”",4,[T("happy","……经理！我又要哭了，还是在全系面前！"),{n:"npc",who:"塔婷的弟弟",t:"姐从我上台就开始哭了"}]),
    C("“谢谢你用这种方式照顾姐姐”",4,[{n:"npc",who:"塔婷的弟弟",t:"……姐姐用踢腿照顾我，我用笔照顾姐姐，很公平"},T("happy","太公平了！")])]},
   T("happy","我付的每一毛学费……都变成对大家都好的合约，回来了")]},
  {bg:"home_tabtim",steps:G=>[N("披迈田边的家，塔婷的爸爸坐在芒果树下，粗糙的手抱着塔婷带来的断弦旧品琴"),
   D("……这把琴还在啊，我以为你丢掉了"),T("sad","我没有丢，爸爸，我在等你修"),
   N("爸爸沉默了很久，然后起身从屋里拿出新琴弦，慢慢地自己换弦，手有点抖"),
   D("这首曲子，是你出生那晚我弹的……那时候我还希望，这孩子会像我一样打重拳"),
   D("那一年我不跟你说话，不是生气，是丢脸，丢脸我的孩子，选了一条我不会教的路……结果你用那条路，比我还强了"),
   N("爸爸弹起品琴，是慢慢的兰普伦，塔婷哭得大声到鸡舍里的鸡都醒了"),
   {n:"nar",t:"要怎么做？",choice:[
    C("照约定递上卫生纸",4,[T("flustered","……你真的帮我拿卫生纸了！"),D("哈哈，我家孩子的对象就是贴心"),T("flustered","爸爸！还不是啦！")]),
    C("“叔叔，要不要教塔婷弹这首？”",4,[D("……过来坐，孩子"),N("爸爸握着女儿的手，放到琴弦上，一个音一个音地教，就像十五年前，还没有人选踢腿或拳头的时候")])]},
   T("happy","爸爸叫我孩子了……不再是“走偏的孩子”了")]},
  {bg:"fair_fest",steps:G=>[N("披迈的庆典，石宫旁的大莫兰舞台，塔婷受邀在爸爸的品琴伴奏下，跳开场的拜师舞"),
   N("爸爸坐在舞台边弹琴，碧哥和宁哥打鼓伴奏，妈妈和弟弟妹妹坐在最前排，念法律的弟弟举着写“塔婷姐”的灯牌"),
   N("塔婷慢慢跳起拜师舞，每个动作都是呵叻拳的招式，每一步却都踩在兰普伦的节拍上，全场静静看着，没有人出声"),
   N("塔婷一点都不怕那片安静"),
   T("happy","（舞毕，转向站在舞台前的你，对着麦克风大喊）经理！我跳完了哦！今晚全家一起吃饭！"),
   N("那天晚上，芒果树下的饭圈，是这个家有史以来最长的，塔婷一家人，跟来看的诗里猜拳馆，还有坐在她旁边的你"),
   {n:"nar",t:"塔婷举起水杯",choice:[
    C("“敬明天要洗碗的阿丹姨”",5,[T("happy","……敬阿丹姨！哈哈，阿丹姨自己没有举杯"),N("整圈人跟着举杯，塔婷的爸爸举得最高")]),
    C("请她在大家面前唱橘猫的歌",5,[T("flustered","……在爸爸面前吗！"),N("塔婷在芒果树下唱了那四段歌，爸爸不用问调，就用品琴跟着伴奏")])]},
   T("happy",rgdYL(G,c,"橘猫不再寂寞了，不是因为热闹，而是每一餐都有人坐着陪它吃……以后的每一餐也是哦","橘猫不再寂寞了……谢谢你一直坐着陪我吃饭")),N("（塔婷的故事，七章全部完结）")]}],
 fest:[
  ["sports","sportsday",G=>[N("县运动会，没有人请她，塔婷自己报名当粉红队的啦啦队长，妆化得全套，两手拿着彩球"),
   T("happy","小时候我在学校当了三年啦啦队长哦！舞步全都还记得！"),
   {n:"nar",t:"塔婷递给你一边彩球",choice:[
    C("接过彩球跟着跳",4,[N("你的舞步烂到绿队加油团都笑了，塔婷笑得更大声，然后两队在整个看台上一起跳起来"),T("happy","哪队赢都没关系！已经超好玩的了！")]),
    C("改成举着写她名字的加油牌",4,[T("flustered","……我的名牌吗！谁做的！"),N("牌子上写着“橘猫加油”，是你的字迹，塔婷在看台中央，当着全队的加油团哭了")])]}]],
  ["loy","loy_night",G=>[N("水灯节晚上，塔婷用会场最大的香蕉茎做水灯，线香和蜡烛插得密密麻麻，几乎没有空位"),
   T("happy","做这么大，是为了许好多愿啦！第一让弟弟毕业，第二让爸爸健康，第三让哥哥们冷静一点，第四……"),
   T("flustered","第四不告诉你"),
   {n:"nar",t:"要怎么放水灯？",choice:[
    C("一起放同一个，然后猜第四个愿望",4,[T("flustered","……猜对了！不准说出来！"),N("大大的水灯慢慢漂走，十几支蜡烛的光把水面照得亮亮的")]),
    C("再做一个小水灯，一起漂",4,[T("happy","小的是你的，大的是我的，一起漂哦！"),N("两个水灯漂往同一个方向，小的撞上大的，就一路黏在一起了")])]}]],
  ["newyear","newyear",G=>[N("跨年夜，塔婷在拳馆门前办烤肉锅，请了所有人，连隔壁店家和三只流浪狗也都请了"),
   T("happy","新年就是要好多人一起吃！人多，那一年就不会寂寞！"),
   {n:"nar",t:"三……二……一……",choice:[
    C("替她烤今年的第一片肉",4,[T("flustered","……今年的第一片耶！我要慢慢吃"),N("满天烟火绽放的时候，塔婷用这辈子最慢的速度嚼着")]),
    C("邀大家用伊善话倒数",4,[N("全馆用怪腔怪调的伊善话喊“三、二、一”，塔婷笑到坐在地上"),T("happy","这是我这辈子最好玩的新年！")])]}]],
  ["kathin","temple",G=>[N("披迈老家寺庙的功德衣节，塔婷带你回家加入送僧衣的游行，她妈妈捧着自己织的僧衣走在最前面"),
   T("happy","这件僧衣是妈妈织了三个月的，每年我都要比赛没办法回来，今年终于回来了"),
   {n:"npc",who:"塔婷的妈妈",t:"孩子，来帮忙扛布施树吧，这棵重得跟我女儿小时候一样"},T("flustered","妈！"),
   {n:"nar",t:"要怎么做？",choice:[
    C("跟碧哥、宁哥一起扛布施树",4,[N("三个人扛着布施树绕佛堂三圈，宁哥偷偷跟你说：“我妹爱得很用力，好好照顾她”"),T("happy","……宁哥跟你说了什么，我看到了哦！")]),
    C("走在塔婷妈妈旁边，帮忙捧僧衣",4,[{n:"npc",who:"塔婷的妈妈",t:"我女儿嗓门大，可是心很软，拜托你了"},T("flustered","……妈跟你说什么！我听到“心很软”了！")])]}]]],
 anniv:[
  [13,"food",G=>[N("三个月，塔婷带你去拳场后面路边的粥摊，就是她输掉比赛、一个人坐着的那晚的同一家"),
   T("happy","这家粥真的好吃，那天晚上，我根本没尝到味道"),
   T("flustered","我点了两碗粥，两碗都热腾腾的哦，不会让它凉掉了")]],
  [26,"home_tabtim",G=>[N("半年，塔婷带你回披迈，妈妈双手把那条双那伽花纹的丝绸送给你"),
   {n:"npc",who:"塔婷的妈妈",t:"第一条是妈妈织给她爸爸的，这条，是妈妈织给让我女儿吃得饱的那个人"},
   {n:"nar",t:"要怎么做？",choice:[
    C("马上穿上丝绸，再向妈妈合掌行礼",4,[T("flustered","……穿起来超好看！妈！不要拍照去跟全村炫耀啦！"),N("妈妈已经拍了三十张照片")]),
    C("“谢谢妈妈织给我”",4,[{n:"npc",who:"塔婷的妈妈",t:"……已经叫妈妈了呢"},T("happy","妈妈哭了！我们家全都是爱哭鬼！")])]}]],
  [52,"camp_night",G=>[N("一年，塔婷把全馆的莫兰关掉，搬了两张椅子上屋顶，没有音乐，没有点心，只有天空"),
   T("happy","一年前，我是全世界最怕安静的人"),
   T("flustered","今晚我要试着安静得比在披迈还久，帮我计时哦"),
   {n:"nar",t:"要怎么做？",choice:[C("静静坐着，直到满天星星",4,[N("你们两个静静坐了两个小时，流星划过的时候，塔婷只说了一句：“喜欢你”"),T("happy","……那个不算说话哦")]),C("小声说“喜欢你”，然后继续安静",4,[T("flustered","……犯规啦！这样我都安静不下来了！")])]}]]],
 cards:{
  rgd_tt_n:{r:"N",t:"这张桌子的规矩第1条",hint:"阅读塔婷第一章",bg:"kitchen",need:G=>!!G.seen.rgd_tabtim_ms_0,steps:[N("拳馆长桌最前头贴着一张纸，丹师傅的字迹：“这张桌子的规矩第1条：没有人一个人吃饭”"),T("happy","我已经护贝好了！下雨也不会烂！")]},
  rgd_tt_r1:{r:"R",t:"两个哥哥",hint:"塔婷在披迈跟宁哥上擂台",bg:"camp_phimai",need:G=>!!G.seen.rgd_tabtim_ms_1,steps:[N("碧哥和宁哥站在披迈重拳拳馆的擂台前，把塔婷夹在中间，三兄妹各举一只拳头，塔婷举的却是脚"),T("happy","两个拳头，一个踢腿……我们家的组合齐了！")]},
  rgd_tt_r2:{r:"R",t:"披迈的十分钟",hint:"塔婷在披迈石宫静静坐着",bg:"khmer",need:G=>!!G.seen.rgd_tabtim_ms_2,steps:[N("第一道光穿过石宫的门缝，塔婷静静坐在台阶上，没有音乐，没有声音，只有脸颊上干掉的泪痕"),T("flustered","……不准跟别人说我会安静，会坏了我的名声")]},
  rgd_tt_sr:{r:"SR",t:"两个呵叻女孩",hint:"塔婷和珀洛伊一起吃丸子",bg:"camp",need:G=>!!G.seen.rgd_tabtim_ms_3,steps:[N("训练场角落，珀洛伊和塔婷靠着同一根柱子，一人一串丸子，珀洛伊在笑，塔婷正第五次讲同一个笑话"),P("happy","……已经第五次了，还是一样烂"),T("happy","可是珀洛伊每次都笑！")]},
  rgd_tt_ssr:{r:"SSR",t:"披迈舞台上的莫兰",hint:"塔婷最终章",bg:"fair_fest",need:G=>!!G.seen.rgd_tabtim_ms_6,steps:[N("披迈石宫旁的莫兰舞台，塔婷随着爸爸的琴声跳呵叻拳的拜师舞，两个哥哥打鼓，全场静静看着"),T("happy","全场都安静，可是我一点都不怕……因为我知道，大家都在听"),T("flustered","今晚全家一起吃饭！谁都不准一个人吃！")]}}});}

/* v1.91.235 (Man): ชบา — few words, fixes things that aren't broken. Her arc: why she fixes everything (she couldn't fix her
   brother), saying "tired" for the first time in ten years, a stray cat she keeps instead of fixing, her brother walking to her
   fight, a twelfth letter, the sea she secretly fears, and a fight for herself. Southern speech, terse (ม่าย · หรอย · แหลง · ฉาน). */
{const c="chaba",S=rgdS(c),N=rgdN,C=(t,n,then)=>rgdC(c,t,n,then),M=(f,t)=>({n:"mali",f,l:"casual",t}),BR=t=>({n:"npc",who:"查芭的哥哥",t});
rgdRegister(c,{
 chats:[
  {id:"cbd_fix",x:[
   ["……拳馆后面的围栏，修好了",[["坏了吗？",1,"……没坏，可是快坏了"],["谢谢",2,"……嗯"],["怎么不先说？",0,"……现在说了"]]],
   ["二楼浴室的门，修好了，铰链很吵",[["吵了三年，没有人修过",2,"……现在不吵了"],["你很会修东西",1,"……爸爸教的，修船"],["可以休息一下的",0,"……没有"]]],
   ["……明天修厨房的电扇",[["它还转得好好的啊",2,"……我知道，要在它坏之前修"],["需要帮忙吗？",1,"……拿着螺丝刀就好"],["阿丹姨会高兴",1,"……阿丹姨赶我走"]]]]},
  {id:"cbd_tired",x:[
   ["……不用问",[["问什么？",1,"……问我累不累，每个人都问"],["那我不问",2,"……谢啦"],["累了吗？",0,"……我说不用问"]]],
   ["哥哥翻船的时候，大家都问妈妈累不累，妈妈每次都说不累",[["妈妈在说谎吗？",1,"……妈妈累，可是说出来，哥哥会自责"],["所以你也像妈妈那样回答",2,"……嗯，学来的"],["妈妈很坚强",1,"……坚强到累"]]],
   ["……今天，不累",[["好，不再问了",2,"……谢谢……有一点点累"],["真的吗？",0,"……真的"],["累了可以说哦",2,"……知道了"]]]]},
  {id:"cbd_cat",x:[
   ["那只流浪猫，又来了",[["取名字了吗？",2,"……不取，取了就会爱上"],["你每天都喂它？",1,"……两次"],["这附近流浪猫很多",0,"……这只不一样"]]],
   ["它后腿一跛一跛的，好像被车撞过",[["带它去看兽医吧",2,"……去，明天，我自己付钱"],["它还能跑吗？",1,"……跑得慢，可是会跑"],["流浪猫就是这样",0,"……不应该这样"]]],
   ["……它睡在我腿上，一小时，腿麻了",[["别动哦",2,"……不动"],["好可爱的妈妈",1,"……好可爱，非常"],["放下来啊",0,"……没有"]]]]},
  {id:"cbd_brother",x:[
   ["哥哥可以走五步了",[["恭喜！",2,"……哥哥哭了，我没哭……一点点"],["比医生说的还快",2,"……医生说永远不可能，哥哥不听医生的"],["才五步",0,"……五步，就是五年"]]],
   ["哥哥说，下个月要来看我打拳，自己走来",[["一起来吧，拳馆会安排位子",2,"……谢啦"],["会不会危险？",1,"……怕哥哥跌倒"],["很棒",1,"……好，你也一起怕"]]],
   ["……如果哥哥在大家面前跌倒，我该怎么办",[["让他跌倒，再自己站起来",2,"……最难的，不去帮"],["我会站在他旁边",1,"……谢啦"],["不会跌倒的",0,"……不知道"]]]]},
  {id:"cbd_sea",x:[
   ["妈妈传来大海的照片，今晚，很平静",[["要一起去看水吗？",2,"……昂考湖边，晚上九点，不是海，可是一样平静"],["这里没有海耶",0,"……在照片里看"],["想念普吉吗？",1,"……一点点"]]],
   ["小时候，我是猜亚游泳最厉害的……直到那晚",[["哥哥翻船的那晚",2,"……嗯，从那以后，再也没有下水"],["现在还会游吗？",1,"……不知道，没试过"],["比茉莉厉害吗？",1,"……比她厉害，茉莉一直在沉"]]],
   ["……我会驾帆船，可是不敢下水，奇怪吗？",[["不奇怪，在水面上跟在水里不一样",2,"……对，不一样"],["慢慢就行了",1,"……不知道"],["有一点奇怪",0,"……嗯"]]]]},
  {id:"cbd_mali",x:[
   ["茉莉又从门缝底下塞信进来，四行",[["你回了几行？",1,"……四行，一样，公平"],["你们两个好可爱",2,"……可爱的是茉莉，不是我"],["传LINE也行啊",0,"……不像"]]],
   ["茉莉说，小时候我教她绑鞋带，她还记得",[["你记得吗？",2,"……记得，鞋带松了，茉莉哭了，三次"],["茉莉记性真好",1,"……关于我的事，记性很好"],["非常可爱",1,"……嗯"]]],
   ["……十一封信，还在抽屉里，茉莉想看",[["让她看吧",2,"……一天一封"],["你喜欢就好",1,"……先想想"],["可以丢了吧",0,"……没有"]]]]},
  {id:"cbd_food",x:[
   ["香料拌饭，我自己做，明天早上",[["好想吃",2,"……做两盘"],["香料拌饭是什么？",1,"……饭，菜，鱼酱，好吃"],["我不吃菜哦",0,"……必须吃"]]],
   ["这瓶鱼酱，妈妈从普吉寄来的，她自己腌的",[["妈妈很会腌",1,"……三年，用大瓮"],["分一点给阿丹姨吧",2,"……阿丹姨喜欢，偷走半瓶"],["味道很重吗？",1,"……重，好吃"]]],
   ["……好吃吗？",[["非常好吃",2,"……南部话，谁教的"],["很好吃",1,"……不错"],["有一点咸",0,"……鱼酱本来就咸，正常"]]]]},
  {id:"cbd_words",x:[
   ["经理话很多",[["你话很少",1,"……刚刚好"],["嫌我烦吗？",2,"……不会，听着很舒服"],["真的不会？",1,"……真的"]]],
   ["在家里，爸爸一天说十个字，妈妈替全家说",[["你像爸爸",2,"……嗯，爸爸跟我用修船来聊天"],["妈妈大概很累",1,"……妈妈喜欢说话"],["好安静的家",1,"……海浪声的家"]]],
   ["……今天我说了很多，已经三十句了",[["你在数啊？",1,"……茉莉在数"],["很高兴能听到",2,"……明天三十一"],["好厉害",0,"……嗯"]]]]},
  {id:"cbd_boat",x:[
   ["水库那艘小帆船，帆破了，我缝好了",[["你还会缝帆？",2,"……爸爸教的，七岁的时候"],["要再去驾船吗？",2,"……星期天，风很好"],["船主知道吗？",0,"……知道，他送我了"]]],
   ["在船上我不怕，因为手必须很稳",[["就像打拳时一样稳",2,"……嗯，风跟对手，一样"],["可是在水里会怕？",1,"……水里没有东西可以抓"],["船也有风险啊",0,"……知道"]]],
   ["……有一天，要带哥哥坐船",[["哥哥一定很高兴",2,"……以前，是哥哥带我的"],["安全吗？",1,"……我会看着"],["我可以一起去吗？",2,"……好，三个人"]]]]},
  {id:"cbd_naka",x:[
   ["那伽以前拿哥哥的事去拍广告，一句话都没问",[["还在生气吗？",2,"……生气，静静地"],["太过分了",1,"……嗯"],["都过去了",0,"……没有过去"]]],
   ["广告里哥哥坐轮椅，配悲伤的音乐……哥哥从来没有那样悲伤，哥哥很好笑",[["哥哥怎么好笑？",2,"……每天拿自己的腿开玩笑，我不笑，哥哥自己笑"],["他们不认识真正的哥哥",2,"……不认识"],["广告就是这样",0,"……不应该"]]],
   ["……谢谢你问哥哥的事时，没有可怜他",[["哥哥就是一个好笑的普通人",2,"……对，普通"],["不可怜的啦",1,"……不错"],["不客气",0,"……嗯"]]]]},
  {id:"cbd_gloves",x:[
   ["全馆的拳套都上过油了，二十三副",[["全部吗？",1,"……经理的也有，不打拳也上"],["真的谢谢你",2,"……皮都干裂了，不好"],["手酸吗？",0,"……不用问"]]],
   ["卡蒂那副拳套补丁最多，我又替她多缝了几针",[["卡蒂知道吗？",1,"……不知道，别说"],["你静静地照顾大家呢",2,"……照顾东西，比照顾人简单"],["可以买新的给她啊",0,"……那副是猜爷爷的"]]],
   ["……照顾人，很难，我不擅长",[["你比自己想的还会",2,"……不知道"],["慢慢学",1,"……嗯"],["嗯，也是",0,"……嗯"]]]]},
  {id:"cbd_storm",x:[
   ["暴风雨要来，拳馆屋顶检查过了，多绑了绳子",[["下来吧，危险",2,"……下来了，都绑好了"],["好厉害",1,"……嗯"],["暴风雨的时候上去干嘛？",1,"……是暴风雨前，不是当中"]]],
   ["暴风雨的夜晚，我睡不着，从那晚开始",[["翻船那晚也是暴风雨？",2,"……嗯，就像这样的大风"],["睡前来聊聊吧",2,"……聊到暴风雨停"],["睡吧",0,"……睡不着"]]],
   ["……风停了",[["可以睡了",2,"……我试试看……谢谢你陪我聊"],["没有东西坏掉吧？",1,"……没坏，都绑好了"],["那就好",0,"……嗯"]]]]},
  {id:"cbd_smile",x:[
   ["茉莉说我最近常笑，才没有",[["是真的，我也看到了",2,"……不对……有一点点对"],["茉莉眼睛真尖",1,"……看我的时候眼睛最尖"],["多笑一点也好",1,"……小心"]]],
   ["我笑的时候自己不知道，别人说了才知道",[["那我每次都告诉你",2,"……不用说……说也可以"],["不知不觉笑出来最好",2,"……嗯"],["你常常笑哦",0,"……没有"]]],
   ["……刚才我有笑吗？",[["微笑",2,"……嗯"],["在聊天里看不到",1,"……传照片也可以，不传"],["不知道",0,"……嗯"]]]]},
  {id:"cbd_shop",x:[
   ["哥哥在普吉的修船店，他一个人做",[["你哥哥也会修船",1,"……哥哥比我会修，坐着也能修"],["哥哥大概很想你",2,"……每晚都打电话来，讲很久"],["有帮手吗？",1,"……没有，请不起"]]],
   ["上一场比赛的奖金，我寄去给哥哥买工具",[["哥哥一定很高兴",2,"……哥哥骂我，叫我存起来"],["你真温柔",1,"……不是好心，是哥哥嘛"],["留一些自己用吧",1,"……留一半"]]],
   ["……哥哥说工具很好，修得快两倍",[["你跟哥哥一模一样",2,"……修东西一样"],["恭喜",1,"……嗯"],["接下来要修什么？",1,"……爸爸的船"]]]]},
  /* when she is yours */
  {id:"cbd_l1",need:G=>rgdL(G,c),x:[
   ["……对象",[["对，对象",2,"……嗯"],["就打一个词？",1,"……一个词就够了"],["发生什么事了吗？",0,"……试打看看"]]],
   ["茉莉跟妈妈说了，妈妈说给全猜亚听，还有全普吉",[["变出名了呢",1,"……普吉的拌饭店在问经理的名字"],["妈妈高兴吗？",2,"……妈妈哭了，她从来没有为我哭过"],["茉莉嘴好快",1,"……快，非常快"]]],
   ["……明天修什么好呢",[["什么都不用修",2,"……不修，那要做什么"],["帮我修椅子吧",1,"……椅脚会晃，我知道，昨晚修好了"],["我们就一起坐着",2,"……最难的，不过可以"]]]]},
  {id:"cbd_l2",need:G=>rgdL(G,c),x:[
   ["……今天什么都没修，一整天",[["我很骄傲",2,"……手好痒"],["怎么样？",1,"……坐着看猫，三小时"],["好奇怪",0,"……嗯"]]],
   ["猫叫“小修”，取好了",[["好适合的名字",2,"……是它在修我，不是我在修它"],["为什么叫小修？",1,"……自己猜"],["名字好怪",0,"……不怪"]]],
   ["……小修睡在经理的枕头上，不知道它怎么上去的",[["让它睡吧",2,"……你不介意吗？"],["赶它下来啊",0,"……不下来"],["它知道谁最重要",2,"……聪明的猫"]]]]},
  {id:"cbd_l3",need:G=>rgdL(G,c),x:[
   ["……累了",[["来，靠着我的肩膀",2,"……走"],["休息吧",1,"……在休息"],["累什么？",1,"……没什么，就是累，只是说说"]]],
   ["这句话我只跟经理说，不跟别人说",[["谢谢你告诉我",2,"……嗯"],["也可以跟别人说",1,"……慢慢来"],["以后常说哦",2,"……不常说，刚刚好"]]],
   ["……靠在肩上，睡着了十分钟",[["可以继续睡",2,"……经理的腿麻了"],["腿麻了吗？",1,"……麻了，没关系"],["醒了吗？",0,"……嗯"]]]]},
  {id:"cbd_l4",need:G=>rgdL(G,c),x:[
   ["爸爸又约你出海捕鱼，这次是一整晚",[["要去",2,"……爸爸会准备救生衣，两件，经理的比较大"],["一整晚？",1,"……鱼凌晨三点才出来"],["我会晕船耶",0,"……晕船药，我买好了"]]],
   ["爸爸跟经理说了十二个字，比他一整个月跟我说的还多",[["爸爸说了什么？",1,"……不说，爸爸和你的秘密"],["爸爸真好",2,"……好，话少，像我"],["我没有数",0,"……我有数"]]],
   ["……爸爸说“这个人，手很稳”，是爸爸最高的称赞",[["那我过关了",2,"……过关"],["收网的时候手很稳",1,"……嗯"],["我好高兴",1,"……我也高兴"]]]]},
  {id:"cbd_l5",need:G=>rgdL(G,c),x:[
   ["第十二封信，写好了，给经理的",[["可以传给我吗？",2,"……塞进门缝，今晚"],["写了什么？",1,"……你自己看"],["很长吗？",1,"……三行"]]],
   ["……三行，回三行，一样",[["已经回了",2,"……看了，三遍"],["三行很难耶",1,"……难，我写了三天"],["不回可以吗？",0,"……不行"]]],
   ["经理的最后一行，我要放在铁盒里，防水的",[["还要防水？",1,"……万一到海上"],["每一封都留着哦",2,"……每一封"],["哪一行？",1,"……第三行"]]]]},
  {id:"cbd_l6",need:G=>rgdL(G,c),x:[
   ["……如果有一天我不打拳了，就回去跟哥哥一起修船",[["我去帮忙修",2,"……拿着螺丝刀就好"],["普吉很远呢",1,"……远，可是有海"],["还很久吧？",1,"……很久"]]],
   ["不过如果经理在清迈，我就在清迈开修理店",[["清迈没有船啊",1,"……修轮椅也可以，修脚踏车"],["那哥哥呢？",1,"……哥哥叫我自己选，第一次"],["不用现在就选",2,"……嗯……好"]]],
   ["……海还是山，不重要",[["重要的是跟谁在一起",2,"……嗯"],["山比较好",0,"……没有海"],["南部两样都有",1,"……有"]]]]},
  {id:"cbd_vs_mali",need:G=>{const L=(G.cal||[]).filter(x=>(x.a==="mali"&&x.b===c)||(x.a===c&&x.b==="mali"));const x=L[L.length-1];return !!x&&gameWeek(G)-(x.absWeek||0)<=2;},rep:12,x:[
   ["跟茉莉的比赛打完了，她从第一回合就在哭，可是一直没停手",[["茉莉强了很多",2,"……强，猜亚肘击像我爸爸"],["边哭边打？",1,"……哭着打，打着哭"],["谁赢了？",0,"……不重要"]]],
   ["比赛后，茉莉帮我绑鞋带，说是还小时候那次",[["好感人",2,"……嗯，我哭了，一点点"],["茉莉什么都记得",1,"……什么都记得"],["会不会太紧？",1,"……很紧，松不掉"]]],
   ["……两个猜亚拳手，同一间拳馆",[["你爸爸一定很骄傲",2,"……爸爸说了三个字：“好，好，好”"],["以后常常对打吧",1,"……一年一次，够了"],["很好",0,"……嗯"]]]]},
  {id:"cbd_moved",need:G=>rgdIn(G,c)&&!!G.region.joined&&G.region.joined[c]!=null&&gameWeek(G)-(+G.region.joined[c]||gameWeek(G))<=6,x:[
   ["新房间，修好了",[["全新的房间啊",1,"……抽屉很紧，现在不紧了"],["欢迎",2,"……嗯，谢谢"],["修了什么？",1,"……三样，不说"]]],
   ["茉莉每天早上来敲门叫我去跑步，我早就醒了",[["茉莉很高兴能跟你住在一起",2,"……嗯，我也是"],["每天早上都一起跑吗？",1,"……茉莉慢，我等她"],["不会烦吗？",0,"……没有"]]],
   ["……这里没有海，可是有人的声音",[["能代替吗？",1,"……能，有些晚上"],["想念大海就说哦",2,"……要带我去看海吗……去"],["习惯了吗？",1,"……习惯了"]]]]}],
 hearts:{
  30:G=>[{...N("凌晨一点，经理办公室传来螺丝刀的声音，查芭蹲在那把晃了两个月的椅子旁边"),bg:"camp_night"},
   S("flustered","……我没有偷溜进来，门没锁"),S("sad","每次坐下，椅子就晃，经理动一下，我就听得到……不喜欢东西要坏掉的声音"),
   {n:"nar",t:"要说什么？",choice:[
    C("“为什么每样东西都要在坏之前修好？”",3,[S("sad",rgHSeen(G,c,55)?"……经理已经知道了，那晚帆绳的事":"……那晚，哥哥的船，帆绳很旧，我傍晚看到了，没跟任何人说"),S("sad","……从那以后，看到什么快坏了，就一定要修"),N("查芭把最后一颗螺丝锁得很紧，手都在抖")]),
    C("坐到旁边，替她拿手电筒",3,[N("查芭又静静修了十分钟，手电筒的光一直很稳"),S("happy","……手很稳，很好")])]},
   S("happy","……椅子不会晃了，坐吧")],
  85:G=>[{...N("查芭把一本旧的硬皮本放在桌上，封面写着“修好的东西”，里面是从十三岁开始的长长清单"),bg:"dorm_room"},
   N("“妈妈家的篱笆 · 门的铰链 · 爸爸的船帆 · 哥哥的轮椅（左轮） · ...”最新一页，有一行跟其他的不一样"),
   N("“经理 — 不用修”"),
   S("flustered","……第一个，在这本里，不用修的人"),S("sad","这本里的每样东西，我都怕它坏……经理，不怕"),
   {n:"nar",t:"要说什么？",choice:[
    C("替她写下一行：“查芭 — 也不用修”",4,[N("查芭看着那一行很久，然后慢慢合上本子"),S("flustered","……我没有坏吗？"),S("happy","……嗯，没有坏")]),
    C("“哪天我晃了，你就告诉我”",4,[S("happy","……说，然后一起修"),S("flustered","不是一个人修了")])]}]},
 ms:[
  {bg:"camp_day",steps:G=>[N("全馆休息的下午，查芭第三次修那道围栏，围栏根本没有晃"),M("sad","查芭姐每个星期都来修这道围栏，茉莉问她，她不回答"),
   N("你走到查芭身边站着，她停下了手"),S("sad","……不修，它就会坏"),
   {n:"nar",t:"要怎么做？",choice:[
    C("把手放在围栏上，用力摇给她看",4,[N("围栏一点都没晃，查芭看看围栏，看看你的手，又看看自己手里的螺丝刀"),S("sad","……没坏"),S("flustered","没坏了，我还是怕……怕到去修好好的东西")]),
    C("“今天要不要试试一整天什么都不修？”",4,[S("sad","……不修，那要做什么"),N("你带她坐到芒果树下，螺丝刀放在腿上，整个下午，她都紧紧握着它"),N("下午五点，没有人说，查芭自己把螺丝刀放到了地上")])]},
   S("happy",rgdYL(G,c,"……这道围栏，我不再修了，直到真的坏掉，约好了","……这道围栏，我不再修了，试试看"))]},
  {bg:"backstage",steps:G=>[N("今年最艰难的五回合打完，查芭坐在选手休息室，手带还没拆，头靠着墙"),
   N("技术裁判、主持人、记者，每个人都问同一句话：“累不累？”查芭每次都答“不累”"),
   N("等所有人都出去，只剩你一个，查芭还是没说话"),
   {n:"nar",t:"要怎么做？",choice:[
    C("什么都不问，坐下来替她拆手带",4,[N("你慢慢地、一圈一圈拆开左手的手带，查芭看着自己红肿的手"),S("sad","……累了"),N("一个词，是你听过最小的声音"),S("sad","十几年，从来没说过……妈妈不说，我也不说")]),
    C("“今天已经没有人要答案了”",4,[S("sad","……那，累了"),S("sad","从十三岁就一直累……没有跟任何人说过")])]},
   N("查芭在选手休息室靠着你的肩睡着了，右手的手带还没拆完"),
   S("flustered","（醒来）……睡着了？不准跟别人说")]},
  {bg:"camp",steps:G=>[N("某天早上，那只流浪猫没有来查芭门口等，查芭绕着拳馆找了三圈"),
   N("她在厨房后面的水桶下找到它，躺着微弱地喘气，后腿肿了"),S("sad","……我不知道怎么修"),
   N("市区的动物诊所，兽医说要动腿部手术，之后至少需要人照顾两个月"),
   {n:"npc",who:"兽医",t:"如果没有主人，我们可以转送动物基金会"},
   S("sad","……我从来没养过什么，不知道照不照顾得来，如果它死了……"),
   {n:"nar",t:"要说什么？",choice:[
    C("“养它不是修理，只是一起生活”",4,[S("sad","……一起生活"),N("查芭在“主人”栏签名，字小小的，很工整"),S("flustered","它的名字……“小修”"),S("happy","不是我修它，是它修我")]),
    C("“全馆都会帮忙照顾”",4,[M("happy","茉莉来喂药！卡蒂姐也会陪它玩！"),S("happy","……那，养"),S("flustered","名字叫“小修”……不用问为什么")])]},
   S("happy","……两个月，小修已经能走了，只有一点点跛，像哥哥")]},
  {bg:"phuket_beach",steps:G=>[N("普吉，查芭的哥哥拄着两根拐杖站在修船店门口，笑得跟查芭说过的照片一样灿烂"),
   BR("查芭！下个月哥要走去清迈擂台看你打拳，从门口自己走到座位，三十步，我数过了"),
   S("sad","……不行，不用，坐轮椅来，我推你"),BR("不要！我练了三个月"),
   S("sad","如果哥哥在大家面前跌倒……我就打不了了"),
   {n:"nar",t:"兄妹俩一起转头看你",choice:[
    C("“让哥哥走，跌倒了，他自己会站起来，查芭继续打”",4,[BR("看吧！经理懂"),S("sad","……最难的，不去帮"),BR("你担心哥担心了十几年，也让哥自己担心一下吧")]),
    C("“拳馆会铺好走道，整整三十步都有扶手”",4,[BR("……扶手也行，不过我不会扶哦，只要没跌倒"),S("happy","……扶手我自己修，这个扶手，我会修")])]},
   N("隔月，清迈比赛那晚，哥哥从门口走了三十步到座位，第二十二步踉跄了一下，自己站稳了，全场鼓掌"),
   S("happy","……我从擂台角落看见了，没哭……哭了")]},
  {bg:"mali_home",steps:G=>[N("猜亚，茉莉家隔壁的老房子现在是别人的家了，可是屋前那棵朱槿还在，满树红花"),
   M("happy","就是这棵！查芭姐以前每天都摘花给茉莉，然后有一天就不见了……"),
   N("查芭从包里拿出十一个旧信封，全部交给茉莉，又拿出还没封口的第十二封"),
   S("sad","……第十二封，不是给茉莉的，是给十三岁的我，搬家那晚"),
   {n:"nar",t:"查芭转身把信封递给你，请你念出来",choice:[
    C("慢慢念出来",4,[N("“查芭，你没有错，没能跟茉莉道别，你才十三岁，哥哥刚翻船，你没有错，没说帆绳的事，你看见的只是旧绳子，不是暴风雨”"),M("sad","……查芭姐"),S("sad","……没有错"),N("茉莉在朱槿树下抱住查芭，两个人都哭了，没有人叫她们停")]),
    C("“让茉莉来念比较好”",4,[M("sad","（声音颤抖地念）“查芭，你没有错……”"),N("茉莉没能念完那句话，就紧紧抱住隔壁的姐姐"),S("sad","……没有错，我没有错")])]},
   S("happy","……朱槿花，摘给茉莉一朵，给经理一朵")]},
  {bg:"andaman",steps:G=>[N("满月下的安达曼海，查芭站在水边，海水只到脚踝，她这样站了十分钟"),
   S("sad","……我会驾帆船，会给拳套上油，什么都会修……可是不敢下海，从那晚开始"),
   S("flustered","今晚，试试看，如果经理站在这里"),
   {n:"nar",t:"要怎么做？",choice:[
    C("先走到水深及腰的地方，再伸出手",4,[N("查芭握住你的手，一步一步走下去，水到膝盖，到腰，到胸口，她握得好紧，紧到发疼"),N("然后她放开手，往后躺，浮在水面上，眼睛看着月亮"),S("sad","……浮起来了，还记得"),S("happy","这片海，已经不是那晚了")]),
    C("“不用急，先一起站在这里”",4,[N("两个人站在浅水里，海浪来回了一百次，第一百零一次，查芭自己往前踏了一步"),N("她游出十公尺，然后转身挥手"),S("happy","……还是比茉莉会游")])]},
   S("flustered","不准跟别人说……可以跟哥哥说，他会哭")]},
  {bg:"ring",steps:G=>[N("大赛前夜，查芭的哥哥打电话来，查芭开了扩音让你也听"),
   BR("查芭，哥只求一件事，明天那场，不要替哥打，你替哥打了十几年，哥已经能走了，能修船了"),
   BR("替自己打一次吧，因为喜欢而打，不是因为哥的腿不好"),
   S("sad","……我，不知道怎么替自己打"),
   {n:"nar",t:"查芭转头看你",choice:[
    C("“明天我站你的角落，第一回合，就打来看看，自己喜欢泰拳的什么”",5,[S("sad","……喜欢什么"),S("flustered","喜欢肘击刚好进到节奏里的时候，像浪打上岸……喜欢那个")]),
    C("“问问自己，如果不用再替谁打，为什么还在打”",5,[S("sad","……因为擂台是唯一一个，我不用修任何东西的地方，只要打就好"),S("happy","……因为喜欢，所以打")])]},
   N("比赛那晚，哥哥站在你旁边的角落，拐杖靠着围绳，查芭打满五回合，每一记肘击都像浪打上岸一样进到节奏里"),
   N("最后一声铃响，查芭没有先看哥哥，她举起手，透过擂台的屋顶望向天空，笑了"),
   S("happy","……这次，我替我自己打"),
   S("flustered",rgdYL(G,c,"……还有，也替那个不用修的人，一点点","……谢谢你站在我的角落")),N("（查芭的故事，七章全部完结）")]}],
 fest:[
  ["sports","sportsday",G=>[N("县运动会，查芭被茉莉拉来参加拔河，站在队伍最后，表情像要去打冠军赛"),
   S("flustered","……没玩过"),
   {n:"nar",t:"拔河决赛",choice:[
    C("站到查芭后面，一起拉绳",4,[N("查芭拉绳的节奏就像拉渔网，每两秒一声“嘿”，全队跟着她的节奏拉，粉红队大胜"),S("happy","……像跟爸爸拉网一样，好爽")]),
    C("在旁边加油，喊得比谁都大声",3,[N("绳子绷得最紧的那一刻，查芭回头看了你一眼，然后一拉，对手整排都倒了"),M("happy","查芭姐会赢，是因为经理在加油～！"),S("flustered","……不是……是")])]}]],
  ["loy","loy_night",G=>[N("水灯节晚上，查芭用椰子壳做水灯，跟猜亚的一样，结实到能漂到泰国湾"),
   S("happy","……小时候以为水灯的火光是流星，现在也还这么想"),
   {n:"nar",t:"你要许什么愿？",choice:[
    C("“希望查芭再也不用修任何东西”",4,[S("flustered","……好怪的愿望"),S("happy","……不过很好，我也许了一样的")]),
    C("一起放水灯，然后像数流星一样数漂走的灯火",4,[N("数到一百三十七盏，查芭一盏都没数错"),S("happy","……一百三十七，可以许一百三十七个愿")])]}]],
  ["newyear","newyear",G=>[N("跨年夜，查芭带你爬上拳馆屋顶，就是暴风雨前她爬上来绑绳子的地方"),
   S("happy","……这里看得见全城的烟火，没有人知道"),
   {n:"nar",t:"三……二……一……",choice:[
    C("“新年快乐，查芭”",4,[S("flustered","……新年快乐"),S("happy","今年……我每天要说三十一句话")]),
    C("把毯子递给她，然后互相靠着坐",4,[N("从第一发烟火到最后一发，查芭都靠着你的肩，一句话都没说"),S("happy","……新年，不用说话")])]}]],
  ["songkran","songkran",G=>[N("泼水节，查芭带你飞去普吉，爸爸、妈妈、哥哥在修船店等着，三个水瓢排成一排"),
   S("happy","……先替爸妈浇水，再替哥哥浇，哥哥说头也要浇，他说很凉快"),
   {n:"npc",who:"查芭的爸爸",t:"……手很稳，很好"},BR("爸爸一整年就只会称赞这么一句，经理已经得到两次了"),
   {n:"nar",t:"要怎么做？",choice:[
    C("双手稳稳地替查芭爸爸浇水",4,[{n:"npc",who:"查芭的爸爸",t:"……好，好"},S("happy","……两个字，爸爸称赞了两个字")]),
    C("在店门口跟哥哥打水仗",4,[N("哥哥坐在店门口的椅子上射水，枪枪命中，查芭回射，妈妈笑到得坐下来"),BR("我妹笑了！经理看到没！"),S("flustered","……没有笑")])]}]]],
 anniv:[
  [13,"camp_night",G=>[N("三个月，查芭从你房间门缝塞进一个信封，里面没有信，只有一颗小螺丝"),
   S("flustered","（早上碰面）……椅子的螺丝，那晚修的那颗，留着"),S("happy","……三个月，没松")]],
  [26,"food",G=>[N("半年，查芭做了满桌香料拌饭，用妈妈瓮里的鱼酱，还有她清晨五点就去买的九种蔬菜"),
   S("happy","……妈妈的香料拌饭，妈妈说，结婚满半年那天，她做给爸爸吃"),
   {n:"nar",t:"味道怎么样？",choice:[C("“非常好吃”",4,[S("flustered","……南部话说得很清楚了，妈妈一定会喜欢")]),C("吃到盘底朝天，再问配方",3,[S("happy","……妈妈的配方，不告诉别人……告诉经理")])]}]],
  [52,"andaman",G=>[N("一年，查芭在攀牙湾租了一艘小帆船，风刚好，海很平静"),
   N("在海湾中央，她放下帆让船静静漂着，跳进水里，绕船游了一圈"),
   S("happy","……一年，海已经不可怕了"),S("flustered","要下来吗……我抓着你"),
   {n:"nar",t:"要怎么做？",choice:[C("跳下去一起游",4,[N("两个人躺在船边漂着，看着天空，查芭一直牵着你的手"),S("happy","……不错")]),C("坐在船上，把帆绳拿稳",4,[S("happy","……手很稳，帆很稳，我可以游得很远"),N("查芭绕着船游了三圈，每一圈都回头确认你还在")])]}]]],
 cards:{
  rgd_cb_n:{r:"N",t:"不会晃的围栏",hint:"阅读查芭第一章",bg:"camp_day",need:G=>!!G.seen.rgd_chaba_ms_0,steps:[N("拳馆后面的围栏上贴着一张小纸条，查芭的字迹：“真的坏掉之前，不用修”"),S("flustered","……茉莉已经拍照传给全馆了")]},
  rgd_cb_r1:{r:"R",t:"累了",hint:"查芭第一次说出“累了”",bg:"backstage",need:G=>!!G.seen.rgd_chaba_ms_1,steps:[N("比赛后的选手休息室，查芭靠着你的肩睡着了，右手的手带只拆到一半"),S("flustered","……不用拍照")]},
  rgd_cb_r2:{r:"R",t:"猫叫小修",hint:"查芭收养流浪猫",bg:"camp",need:G=>!!G.seen.rgd_chaba_ms_2,steps:[N("后腿微跛的三花猫，在宿舍阳台上睡在查芭腿上，她已经一个小时没动了"),S("happy","……小修，在睡，不用叫醒")]},
  rgd_cb_sr:{r:"SR",t:"三十步",hint:"查芭的哥哥走来看她打拳",bg:"ring",need:G=>!!G.seen.rgd_chaba_ms_3,steps:[N("从擂台大门到最前排座位的走道，查芭的哥哥拄着拐杖走，走到第三十步，他转头对擂台上的妹妹竖起拇指"),BR("三十步！我自己数的！"),S("happy","……我也数了")]},
  rgd_cb_ssr:{r:"SSR",t:"查芭替自己而打",hint:"查芭最终章",bg:"ring",need:G=>!!G.seen.rgd_chaba_ms_6,steps:[N("最后一声铃响，查芭举起手，抬头看着擂台的屋顶，笑得比谁见过的都灿烂，哥哥拄着拐杖靠在红角的围绳上"),S("happy","……这次，我替我自己打"),BR("看到没！我妹也会笑！")]}}});}

/* v1.91.235 (Man): อลิเซีย — famous for her face, works harder than anyone so people remember her fists. Her arc: four hundred
   unposted 2 a.m. clips, the torn hand wraps from the Lopburi market, firing the manager who told her to smile, Rin and the Lopburi
   line, her mother's own unfinished dream, smiling only when she means it, and a channel of her own: "fists, not face".
   Polite central Thai, slipping into English when flustered. */
{const c="alicia",A=rgdS(c),N=rgdN,C=(t,n,then)=>rgdC(c,t,n,then),R=(f,t)=>({n:"rin",f,t}),MOM=t=>({n:"npc",who:"艾丽西亚的妈妈",t});
rgdRegister(c,{
 chats:[
  {id:"ald_clips",x:[
   ["已经两点了，我还在剪练习影片，不是失眠哦，只是……在工作",[["什么影片？",1,"今早的踢腿练习，剪成能看清楚转胯的样子……没有要发的啦"],["该睡了",1,"Five more minutes. ……十分钟"],["传来给我看看",2,"……传了，只能自己看哦，不准转传"]]],
   ["手机里有四百多支这种影片，一支都没发过",[["为什么不发？",2,"……因为每次发，留言都在讲我的脸，不是讲踢腿"],["四百好多哦",1,"四百一十七支，昨天数的"],["留着自己看也不错",0,"……也是"]]],
   ["传给你的那支……踢得还行吗？我是问教练，不是问粉丝",[["转胯非常漂亮",2,"……我就是想听这个"],["很好",1,"是哪种好？请说详细一点"],["真是好朋友",0,"……我问的是踢腿，不是可不可爱"]]]]},
  {id:"ald_wraps",x:[
   ["这副手带已经破了一半，可是我每场比赛都带着",[["是第一副吗？",2,"……是啊，十五岁自己买的，用在华富里市场唱歌赚的钱"],["要买新的吗？",0,"我有新的，这副不是拿来用的"],["好像有很多故事",1,"很多，改天跟你说"]]],
   ["十五岁时，我在黑天神庙的猴子摊旁边唱歌，一天赚三百",[["猴子会抢钱吗？",1,"会！抢走过两次装钱的盒子，哈哈"],["你从小就唱歌啊",2,"我唱歌是为了买手带，根本没想当歌手"],["好厉害",0,"……谢谢"]]],
   ["很好笑吧，当初我唱歌是为了打拳，现在唱片公司却要我放弃打拳去唱歌",[["你可以两个都选",2,"……我正在学习，原来可以选"],["真是黑色幽默",1,"黑得很"],["唱歌赚得比较多",0,"……我没有问赚多少"]]]]},
  {id:"ald_smile",x:[
   ["今天拍照的团队叫我笑了四十次，我数过",[["你笑了几次？",1,"真的笑零次，假的笑四十次"],["不想笑就不用笑",2,"……在拍摄现场，从来没有人这样跟我说"],["你笑起来很美啊",0,"……是啊，问题就在这里"]]],
   ["大家都说我很少笑，可是我每次在擂台上赢了都会笑",[["赢的时候的笑，才是真的笑",2,"……是啊，那种笑，没有人能命令"],["多笑一点也好啊",0,"……不玩"],["他们没看拳赛",1,"没看，只看照片"]]],
   ["……在你的拳馆，没有人命令我笑，好奇怪",[["因为你自己本来就会笑了",2,"……有吗？什么时候？才没有"],["这里不是拍摄现场",1,"……嗯，这里是练习的地方"],["笑一个嘛",0,"……我讨厌的就是这个"]]]]},
  {id:"ald_manager",x:[
   ["唱片公司传来下个月行程，拍照十二天，练拳三天，敏还附上三个道歉贴图转给我",[["不能反过来吗？",2,"……我正打算这样跟他们说，给我打打气吧"],["工作多是好事",0,"多，不是好事"],["跟他们说不要",1,"我说过了，公司说之后再谈"]]],
   ["吉先生以前说第14.3条是“业界标准”……现在每份合约我都自己读",[["你进步好多",2,"……是琳教我的，学费是宫廷甜点"],["读得完吗",1,"读得来，慢一点，可是没有人能再骗我了"],["让敏读也行啊",0,"敏读到哭了，说字太小"]]],
   ["如果公司不肯减少拍照，我得自己去谈，我做得到吗？",[["做得到，而且琳可以帮忙",2,"……琳收宫廷甜点当看合约的费用，很公平"],["拳馆可以帮忙",2,"……谢谢，不是要你帮忙哦，只是问问"],["很难哦",0,"……我知道"]]]]},
  {id:"ald_rin",x:[
   ["琳说我的左拳比右拳慢0.04秒，她用手机镜头测的",[["琳好仔细",1,"仔细到可怕"],["改好了吗？",2,"改得掉，我左拳多练了三百下……别跟琳说我有听她的"],["0.04才一点点",0,"在擂台上，那就是打中跟打不中的差别"]]],
   ["同一间拳馆有两个华富里人，我靠感觉，琳靠数字",[["加起来就最强了",2,"……琳一定会说“根据统计”，是啊"],["谁比较对？",0,"没有谁对，两个都要用"],["常吵架吗？",1,"每天吵，可是越吵两个人越厉害"]]],
   ["今天琳承认我的低踢她预测不了，讲得像在骂人，可是我知道那是称赞",[["以琳来说，那是最高的称赞",2,"……是啊，我记下来了"],["琳很难得称赞人",1,"比丹师傅还难"],["到底是骂还是夸？",0,"是夸！你听不出来吗？"]]]]},
  {id:"ald_mom",x:[
   ["妈妈打电话来，说每天都看练拳直播，她隔着屏幕看了十年了",[["她从来没到现场看过吗？",2,"……妈妈说怕我分心，我觉得，她是怕看到我受伤"],["妈妈一定很骄傲",1,"……妈妈很少说，她只是看着"],["有人每天看你，真好",1,"很好，可是我希望妈妈能来擂台边坐一次"]]],
   ["妈妈年轻时在演唱会当伴舞，从来没站过最前面",[["你替她站上去了",2,"……我从来没这样想过，妈妈也没说过"],["妈妈很会跳舞吗？",1,"比我还会跳，我听人家说的"],["所以她才推你一把？",1,"……没有，妈妈从来没推过我，她只是静静看着"]]],
   ["如果我邀请妈妈来看比赛，她会来吗？",[["邀请看看吧",2,"……我会试试，如果妈妈来，你要坐在她旁边"],["她会来吧",1,"……希望是这样"],["妈妈看直播就够了",0,"……不够"]]]]},
  {id:"ald_desserts",x:[
   ["噶叻仔老店的宫廷甜点，我买来给全馆的",[["你喜欢泰式甜点？",1,"喜欢，得用心做，没有捷径，就像打拳"],["谢谢",2,"……你那颗果形绿豆糕，颜色是我挑的"],["会不会太甜？",0,"……不甜，刚刚好"]]],
   ["当偶像的时候，团队怕我胖，不准我吃甜点，我就偷偷在厕所吃",[["现在可以尽情吃了",2,"……是啊，我打的是可以吃甜点的量级，哈"],["躲在厕所？",1,"五星级饭店的厕所哦，至少很豪华"],["好可怜",1,"……不用可怜我，偷吃的甜点更好吃"]]],
   ["阿丹姨跟我要绿豆糕的配方，我没有配方，我只是很会买",[["那我们一起去学做吧",2,"……学做甜点？跟你？……好吧，我可没有很期待哦"],["很会买也是一种本事",1,"很重要的本事"],["阿丹姨会失望的",0,"……我再多买一点给阿丹姨"]]]]},
  {id:"ald_boat",x:[
   ["今晚再搭一次绕老城岛的船，没有人拍，没有人直播",[["我可以一起去吗？",2,"……我已经订了两个位子，不是特地替谁订的，只是订了两个"],["很好玩吧",1,"是平静，不是好玩"],["常去吗？",1,"每次想从屏幕上消失的时候"]]],
   ["在船上，我不用当艾丽西亚，当谁都行",[["那今晚你是谁？",2,"……是在猴子摊旁边唱歌的华富里女孩"],["就当你自己啊",2,"……是哪种自己呢，我还在找"],["不用当任何人",1,"……也好"]]],
   ["船夫没认出我，他说我脸很熟，像某个明星",[["那你怎么回答？",1,"我说我是拳手，他说不像，哈"],["没人认出来真好",2,"……很好，非常好"],["直接告诉他嘛",0,"不要"]]]]},
  {id:"ald_song",x:[
   ["那首我自己选的歌，我写了后续，没跟任何人说",[["唱给我听听",2,"……只有第一段哦，录音传过去了，不准开大声"],["歌在讲什么？",1,"讲手，不是讲脸"],["要发行吗？",1,"还没，还没准备好"]]],
   ["公司说这首卖不动，因为没有副歌让人跳舞",[["不卖也没关系",2,"……唱给想听的人听就够了，对吧？"],["加一段副歌嘛",0,"……不玩"],["公司不懂",1,"从第一年就不懂"]]],
   ["最后一段还没有，我写了又删，已经两个月了",[["不用急",2,"……最后一段必须最真实，所以才难"],["要我帮忙想吗？",1,"……不行，这首歌必须是我自己的"],["随便写写看吧",0,"……不行"]]]]},
  {id:"ald_lopburi",x:[
   ["华富里的老拳馆要关了，玛叔已经七十五岁了",[["玛叔是谁？",2,"我的第一个师傅，只有他在我十五岁时说“脸漂亮，挨拳头时一点用都没有”"],["我们去看看他吧",2,"……去，我买甜点带去"],["好多老拳馆都关了呢",0,"……是啊"]]],
   ["就算我红了，玛叔也是唯一从来没跟我拍过照的人",[["因为他把你当拳手看",2,"……是啊，我现在才懂"],["好奇怪",1,"玛叔没有手机"],["好可惜",0,"不可惜"]]],
   ["如果拳馆关了，我要把招牌买下来留着",[["要不要整间都买下来？",2,"……你在开玩笑吧？我可是认真在想"],["招牌也有意义啊",1,"是木招牌，手写的"],["留着做什么？",0,"……因为想留着"]]]]},
  {id:"ald_words",x:[
   ["为什么我害羞时会夹英文，你有注意到吗？",[["一开始就注意到了",2,"……Oh no. 从一开始就？"],["完全没注意到",0,"……那就好"],["真是好朋友",1,"不是故意要可爱的！"]]],
   ["当偶像时，团队要我直播讲英文，看起来比较国际化，现在一害羞就会冒出来",[["当成害羞的信号也不错",2,"……那你不就每次都抓得到，不公平"],["改得掉吗？",1,"我在努力"],["真好笑",0,"…"]]],
   ["今天一整天我都用纯泰语跟你说话，表示我一点都没害羞哦",[["真的吗？",1,"真的……totally."],["刚刚冒出来了",2,"……那个不算！"],["好厉害",1,"Thank—谢谢你"]]]]},
  {id:"ald_fans",x:[
   ["有个粉丝写信来，说不再支持我了，因为我剪短了头发",[["难过吗？",1,"……有一点，他支持了我五年"],["短发很适合打拳",2,"适合，不用绑，也不会被扯"],["为什么剪呢？",0,"……因为想剪"]]],
   ["不过也有人写信来说，看了我的比赛开始学拳，十三岁",[["那才是重要的粉丝",2,"……是啊，我已经回信给那孩子了，写了两页"],["恭喜",1,"好高兴"],["十三岁还很小呢",0,"我十五岁开始的，不小"]]],
   ["比起喜欢长发的人，我更想要很多像那孩子一样的粉丝",[["一定会有的",2,"……谢谢你，我会让它发生"],["两种都有也不错",1,"可以，不过我选前面那种"],["喜欢长发的人也很好啊",0,"…"]]]]},
  {id:"ald_late",x:[
   ["睡不着，不是因为在想谁，是咖啡",[["喝了几杯？",1,"一杯，凌晨三点喝的……大概不是咖啡的错"],["那聊到你想睡为止",2,"……好啊，聊什么都行，只要不是聊我"],["该睡了",0,"就跟你说睡不着嘛"]]],
   ["你也说说你的事，除了拳馆的事，我对你一无所知",[["喜欢深夜吃炒饭",1,"……我记下来了，没有写哦，是记在脑子里"],["小时候想当足球员",2,"踢哪个位置？……我不会笑的"],["没什么好说的",0,"有啊"]]],
   ["……我困了，谢谢你陪我聊，不是因为寂寞才聊的哦",[["我知道，晚安",2,"……晚安"],["寂寞也没关系",2,"……一点点，晚安"],["拜拜",0,"再见"]]]]},
  {id:"ald_stage",x:[
   ["大家常问，演唱会舞台跟擂台有什么不一样",[["你怎么回答？",1,"演唱会的观众希望我漂亮，擂台上的对手希望我倒下，我比较喜欢后面那种"],["擂台比较真",2,"……是啊，擂台上没有人在假装"],["演唱会比较好玩",0,"……对观众来说吧"]]],
   ["不过最后一首歌前，灯会暗一秒，我喜欢那个时候",[["为什么？",2,"因为没有人看得到我的脸……有一秒，我只是一个声音"],["黑暗真好",1,"黑暗真好"],["好奇怪",0,"…"]]],
   ["下次演唱会，我要让灯暗久一点，然后唱我自己写的歌",[["我一定去看",2,"……站在老地方哦，我会找到你"],["公司答应吗？",1,"不答应，可是我还是要做"],["很好",1,"……谢谢"]]]]},
  /* when she is yours */
  {id:"ald_l1",need:G=>rgdL(G,c),x:[
   ["我把LINE头像换成一只手，不是脸，谁问都不说是谁的手",[["是谁的手？",2,"……是替我拿靶的那只手，干嘛问，你明明知道"],["为什么用手的照片？",1,"因为我的脸，网上已经太多了"],["很漂亮的照片",1,"……谢谢"]]],
   ["今天有记者问我有没有对象，我回答“这跟泰拳无关”",[["回答得很好",2,"……可是我回答时笑了，记者就知道了"],["直接说也行啊",1,"还不要，会变成人家的内容"],["不用跟任何人说",1,"不说……可是会笑"]]],
   ["……没什么，只是想传讯息给你，不用回也可以",[["还是要回",2,"…I knew you would."],["我也是同样的心情",2,"……我又没问，不过，也好"],["好",0,"……就回这样？"]]]]},
  {id:"ald_l2",need:G=>rgdL(G,c),x:[
   ["我替唱片公司写好新合约了，里面没有一个“永远”",[["我以你为荣",2,"……琳帮忙读，你帮忙加油，我自己写，很棒的团队"],["公司答应了？",1,"答应了，我威胁说要换公司，哈"],["念来听听",1,"有十二页哦，也可以当睡前故事念给你听"]]],
   ["公司只要求改一条，每个月直播一次，我觉得还算公平",[["练拳时直播也行啊",2,"……直播我缠手带，没有音乐，没有化妆，公司一定很头痛"],["会不会答应得太快？",1,"我想要的条款全拿到了，让一条不吃亏"],["那就好",0,"……好"]]],
   ["琳说我读合约变快了，从三晚变成一晚",[["真的变强了",2,"……还是用原来那支红笔哦"],["琳帮了很多忙",1,"是帮了很多，不过最后一条是我自己发现的"],["就算一晚也是熬夜啊",0,"……两点，跟以前一样"]]]]},
  {id:"ald_l3",need:G=>rgdL(G,c),x:[
   ["妈妈问你能吃什么，她要做菜等你，她从来没替我带回家的人做过菜",[["什么都能吃",1,"……妈妈真的会什么都做哦，小心"],["最想吃妈妈做的菜",2,"……妈妈听到一定会哭，她是会静静掉眼泪的人"],["太麻烦了，不用啦",0,"妈妈想忙这一顿啦"]]],
   ["小时候，每天我去市场唱歌前，妈妈都会做煎蛋饭给我",[["想吃妈妈做的煎蛋",2,"……我会跟妈妈说，她会加很多肉末，就像我小时候一样"],["妈妈把你照顾得真好",1,"很好，是安安静静的那种"],["普通的煎蛋饭嘛",0,"……不普通"]]],
   ["我从来没带任何人回家，你是第一个，我可没有要你紧张哦",[["还是会紧张",2,"……我也是"],["非常荣幸",1,"……太正式了啦"],["你家在哪里？",1,"华富里，黑天神庙附近，小心猴子"]]]]},
  {id:"ald_l4",need:G=>rgdL(G,c),x:[
   ["我写的那首歌，最后一段写出来了",[["可以听吗",2,"……请在演唱会上跟大家一起听，我会在那里第一次唱"],["写了什么？",1,"不说，你要自己听"],["恭喜",1,"……谢谢"]]],
   ["那一段讲的是，先看见我的手，才看见我的脸的人",[["知道是谁了",2,"……不要说出来，我已经害羞了"],["好感人",1,"你都还没听呢！"],["你在说谁？",0,"……你是认真的吗？"]]],
   ["下次演唱会，站在老地方哦，灯暗下来时，我会唱那一段",[["一定站在老地方",2,"……我不会再指你了，就只是唱"],["带你颜色的荧光棒去",1,"……要像之前那样，跟着节拍举哦"],["如果去不了呢？",0,"……一定要来"]]]]},
  {id:"ald_l5",need:G=>rgdL(G,c),x:[
   ["今天没有人叫我笑，我却在照片里笑了，摄影师吓了一大跳",[["为什么会笑？",2,"……因为你在镜头后面做鬼脸，以后不用再做了……做也可以"],["照片好看吗？",1,"好看，不过我喜欢它，是因为它是真的"],["要常常笑哦",0,"……不用命令我"]]],
   ["留言说我在这张照片看起来很幸福，没有一个人说漂亮",[["太棒了",2,"……是啊，从我发文以来最棒的一次"],["也很漂亮啊",1,"……不用说啦，我不需要……一点点"],["大家变了呢",1,"是我变了，大家自己跟上来的"]]],
   ["我会再发这种照片，如果又有理由笑的话",[["那我来帮你拍",2,"……要在我没注意的时候拍哦，不然就不真了"],["随你",1," "],["每天都发吧",0,"不要"]]]]},
  {id:"ald_l6",need:G=>rgdL(G,c),x:[
   ["我的生日正好是华富里向日葵开的时候，每年团队都带我去花田拍照，可是我从来没有真正看过它",[["今年我们就单纯去看吧",2,"……一张照片都不拍哦，说好了"],["一定很美",1,"很美，在照片里"],["拍照也不错啊",0,"……好"]]],
   ["小时候每年生日，妈妈都买一朵向日葵给我，她说它会朝着太阳转，就像我朝着舞台转",[["那现在朝着什么呢？",2,"……不说，你早就知道了"],["妈妈说得对",1,"妈妈永远都对，好讨厌"],["向日葵很美",0," "]]],
   ["今年我想要十五号一整天，没有工作，没有练习，只有你",[["好，我预约了",2,"……是我先预约的，三个月前"],["要不要练一小时？",0,"……不玩"],["去哪里好呢？",1,"向日葵花田，天亮前，趁没有人的时候"]]]]},
  {id:"ald_vs_rin",need:G=>{const L=(G.cal||[]).filter(x=>(x.a==="rin"&&x.b===c)||(x.a===c&&x.b==="rin"));const x=L[L.length-1];return !!x&&gameWeek(G)-(x.absWeek||0)<=2;},rep:12,x:[
   ["跟琳的比赛打完了，琳看穿我八成，剩下两成，我让琳一头雾水",[["那两成就是你的特色",2,"……是啊，琳也这样说，用统计的语言"],["开心吗？",1,"很好玩，脑袋比身体还累"],["谁赢了？",0,"……重要吗？"]]],
   ["比赛后，琳递给我一张纸，是我五回合动作的图表",[["这是琳式的礼物",2,"……是啊，今年最棒的礼物"],["看得懂图表吗？",1,"看得懂，我往左退太多了"],["好特别的要求",0,"……不奇怪啊"]]],
   ["两个华富里人，同一间拳馆，我们的师傅一定很骄傲",[["当然",2,"……我要把图表寄给玛叔看，他应该看不懂，哈"],["常常一起对练吧",1,"每个星期三"],["很好",0,"……好"]]]]},
  {id:"ald_moved",need:G=>rgdIn(G,c)&&!!G.region.joined&&G.region.joined[c]!=null&&gameWeek(G)-(+G.region.joined[c]||gameWeek(G))<=6,x:[
   ["新房间没有大镜子，我喜欢",[["为什么喜欢？",2,"……因为不用一直看着自己的脸"],["要买镜子给你吗？",0,"不用！"],["房间会不会太小？",1,"比我的公寓小十倍，可是比较温暖"]]],
   ["第一晚，珐来要自拍，卡蒂来要签名，琳来要身高资料",[["大家都很兴奋",2,"……我全都给了，除了体重"],["会烦吗？",1,"不会，真奇怪，没有人叫我笑"],["你真的很红耶",0,"……在这里不用红"]]],
   ["阿丹姨盛给我的饭比谁都多，说我太瘦了",[["阿丹姨在担心你",2,"……从来没有人担心我太瘦，大家都担心我太胖"],["要吃完哦",1,"吃完了，还要再添"],["阿丹姨对谁都盛很多",1,"……就让我觉得自己很特别嘛"]]]]}],
 hearts:{
  30:G=>[{...N("凌晨两点十五分，手机震动，艾丽西亚传来一支影片，没有文字，三十秒的踢腿练习，没化妆，没有音乐"),bg:"camp_night"},
   N("五分钟后讯息来了：“传错了”，再过一分钟：“没有传错”"),
   A("flustered","（打电话来）……第四百一十八支，我希望有一个人看，就一个人"),
   A("sad","看我影片的人，都先看我的脸，我想知道，有没有人先看我的踢腿"),
   {n:"nar",t:"要说什么？",choice:[
    C("“第十二秒，转胯比第一脚慢了一点点”",3,[A("flustered","……你真的在看踢腿"),A("happy","第十二秒，我累了，从来没有人看出来，Thank you.")]),
    C("“看了三遍了，还没看脸呢”",3,[A("flustered","……骗人"),A("happy","不过，是我想相信的谎")])]},
   A("happy","……第四百一十九支，明天再传给你")],
  85:G=>[{...N("艾丽西亚把一叠纸放在桌上，纸头印着“合约”，她已经签好名，另一边的栏位空着"),bg:"rooftop"},
   A("flustered","不是真的合约哦，开玩笑的……一半啦"),
   N("第1条：不想笑就没有人必须笑 · 第2条：先看手再看脸 · 第3条：没有“永远”这个词 · 第4条：但是有“每天”这个词，自动续约"),
   A("flustered","第四条……是凌晨两点写的，琳说，从法律上讲，那就是不动声色的永远"),
   {n:"nar",t:"要怎么做？",choice:[
    C("在空栏签名",4,[A("happy","……真的签了"),A("flustered","我要把它跟第一副手带放在同一个包里")]),
    C("“加第5条：每年十二月十五日，是只属于艾丽西亚的日子”",4,[A("flustered","……你每年都记得那一天呢"),A("happy","加上去了，第五条，你的字迹")])]}]},
 ms:[
  {bg:"dorm_room",steps:G=>[N("凌晨两点半，艾丽西亚打开笔记型电脑给你看，资料夹叫“不发布”，四百一十七支影片按日期排好，从三年前开始"),
   A("sad","每一支都是我自己剪的，让人看得到转胯、脚步、防守……可是每次要按发布，我就想起留言"),
   A("sad","“好漂亮”“有对象吗”“打什么拳，可惜了那张脸”……没有一个人提到踢腿"),
   {n:"nar",t:"要怎么做？",choice:[
    C("“先发一支就好，你最骄傲的那支，留言先关掉”",4,[A("flustered","……留言可以关掉吗？I didn't know."),N("艾丽西亚选了三十秒低踢，没有音乐，没有化妆，文案写“低踢，第300次练习”，然后按下发布，手在发抖"),N("早上，分享数比任何一支偶像影片都多，好几间拳馆的教练都转发，附上“看转胯”")]),
    C("“发吧，然后我们一起看留言”",4,[N("影片在三点十五分发出，前十分钟还是有人留言讲脸，然后突然出现一则：“这是华富里的转胯，师傅是谁？”"),A("happy","……第一个问泰拳的人，我只回这个人")])]},
   A("happy",rgdYL(G,c,"……下一支影片，我会先传给你看再发，帮我看看转胯吧","……谢谢你先看我的踢腿，才看我的脸"))]},
  {bg:"lopburi_monkeys",steps:G=>[N("华富里，黑天神庙后面的老拳馆，手写木招牌“玛叔拳馆”，铁皮屋顶上坐着三只猴子"),
   {n:"npc",who:"玛叔",t:"……艾丽西亚，你来做什么，拳馆要关了"},A("sad","给玛叔送东西来了，玛叔最喜欢的宫廷甜点"),
   N("玛叔打开木桌抽屉，拿出一张脆黄的旧收据：“手带1副 280铢 购买人：猴子摊前唱歌的小孩”"),
   {n:"npc",who:"玛叔",t:"那天你用五铢硬币付的，五十六个，我留着收据，因为从来没有人用唱歌的钱买手带"},
   A("sad","……玛叔从来没有跟我合照，我还以为玛叔不以我为荣"),
   {n:"npc",who:"玛叔",t:"大家都拍你，我不用拍，我每天都看着你的拳头"},
   {n:"nar",t:"艾丽西亚转头看你，眼眶含泪",choice:[
    C("“这间拳馆不能关，诗里猜拳馆和艾丽西亚会一起照顾它”",4,[{n:"npc",who:"玛叔",t:"……我老了"},A("happy","玛叔教拳，我付电费，拳馆帮忙找孩子，玛叔不准拒绝哦")]),
    C("请玛叔跟艾丽西亚拍照，第一张",4,[{n:"npc",who:"玛叔",t:"……就一张，拍手就好"},N("拍下的照片是玛叔满是皱纹的手，握着艾丽西亚缠着那副破了一半的旧手带的手"),A("flustered","……这是我拥有过最好的照片")])]},
   A("happy","这副手带280铢，五十六个硬币……以后每次有人问我为什么会红，我就讲这个故事")]},
  {bg:"cafe",steps:G=>[N("曼谷的咖啡店，Sportygal唱片公司的主管把行程表放在桌上，拍照二十天，练拳零天，敏坐在艾丽西亚旁边，紧紧抱着文件夹"),
   {n:"npc",who:"唱片公司高层",t:"打拳先暂停吧，现在你的脸正在风头上，多笑，多发文，明年再说"},
   A("sad","……去年你也这么说"),
   N("艾丽西亚拿出那晚读那伽联赛合约时用的同一支红笔，放到桌上，手很稳"),
   {n:"nar",t:"艾丽西亚转头看你",choice:[
    C("“你自己能说，我就坐在这里”",4,[A("happy","（转向唱片公司主管）谢谢你照顾乐队五年，不过我的行程，从今天起由我和敏自己安排"),{n:"npc",who:"唱片公司高层",t:"你自己怎么可能做得到！"},{n:"npc",who:"敏",img:"mint_flustered",t:"我、我站在艾丽西亚这边！"},A("happy","琳帮我看合约，诗里猜拳馆帮我打拳的事，我的心，我自己读")]),
    C("把行程表移到她面前，再递上笔",4,[N("艾丽西亚用红笔划掉十五个拍照日，一天一天地写上“练拳”"),A("happy","拍照五天，练拳十五天……如果你不答应，我就按琳帮我划线的第9.2条终止合约")])]},
   A("flustered","……我第一次自己跟唱片公司谈判，Oh my god. 我真的做到了"),
   A("happy","我才没有怕……有一点点怕，不过更多的是松了一口气")]},
  {bg:"lopburi_monkeys",steps:G=>[N("星期天，玛叔拳馆的训练场，艾丽西亚和琳对练给十个华富里的孩子看，琳架了三台摄影机，艾丽西亚完全不理会镜头"),
   R("happy","数据显示，你右拳之后，有百分之七十三会接左踢"),A("happy","数据不知道，我下一次会踢右脚"),
   N("艾丽西亚真的踢了右脚，琳惊险地闪过，全场的孩子都尖叫起来"),
   R("pout","……剩下的百分之二十七，我称为“艾丽西亚变数”"),
   {n:"nar",t:"两人都转头看你",choice:[
    C("“你们两个一起想一招吧，我们拳馆的华富里招式”",4,[N("半小时后，新招式完成了，先是琳依数据打出的右拳，接着是艾丽西亚任何数据都预测不了的踢腿"),R("happy","招式名称是……“误差”"),A("happy","No! 叫“华富里的猴子”，孩子们已经投票了")]),
    C("“孩子们一人教一半”",4,[N("琳教五个孩子数脚步节奏，艾丽西亚教另外五个闭上眼感觉距离，两组孩子回来一起对练，笑成一片"),A("happy","……琳跟我教法不同，可是孩子们都懂了")])]},
   R("happy","两个华富里人……根据统计，我们应该能赢每一间拳馆"),A("happy","凭感觉，我们已经赢了")]},
  {bg:"home_alicia",steps:G=>[N("华富里的一栋小联排屋，艾丽西亚的妈妈做好肉末煎蛋饭等着，肉末比蛋还多"),
   MOM("妈妈不知道要做什么，就做了她小时候爱吃的……不是什么高级菜"),
   N("饭后，妈妈打开一个旧鞋盒，里面是一个穿着舞者服的年轻女孩站在演唱会舞台最后一排的照片"),
   MOM("妈妈在舞台后面跳了六年，从来没站到前面，她第一次登上演唱会舞台那晚，妈妈隔着屏幕看，哭了一整晚"),
   MOM("妈妈不敢到现场看，是怕她以为妈妈要她替自己圆梦……妈妈没有那样想，妈妈只是很骄傲"),
   A("sad","……妈妈，我从来不知道你跳过舞"),
   {n:"nar",t:"艾丽西亚转头看你",choice:[
    C("“下次演唱会，请妈妈跟我一起坐最前排”",4,[MOM("……可以坐最前排吗？"),A("happy","最前排，妈妈，坐在这个人旁边，会跟着节拍举荧光棒，妈妈帮忙教一下怎么对准拍子")]),
    C("“可以看妈妈跳一小段吗？”",4,[MOM("……我都老了"),N("妈妈站起来，在客厅中央跳了一段，动作精准到艾丽西亚目瞪口呆，然后也站起来跟着跳，母女俩笑到喘不过气"),A("flustered","……妈妈真的跳得比我好")])]},
   A("happy","妈妈不是只在旁边看着……她在旁边看着，是不想让我为了她而选")]},
  {bg:"tvstudio",steps:G=>[N("运动饮料广告拍摄现场，摄影师第十五次说“艾丽西亚，笑一个”"),
   A("sad","（走出布景）……请给我五分钟"),
   N("布景后面，艾丽西亚坐在器材箱上，面无表情"),
   A("sad","每次有人命令我笑，我就觉得脸不是我自己的"),
   {n:"nar",t:"要怎么做？",choice:[
    C("去跟摄影师说，请他拍她真的打靶的样子，不用叫她笑",4,[N("摄影师同意了，你拿起靶，艾丽西亚全力打了五回合，满身大汗"),N("第五回合，你被电线绊倒一屁股坐下，艾丽西亚的笑声响彻摄影棚，快门同时按下"),A("flustered","……那张不能用，我笑得太开了"),N("那张照片登上了曼谷各地的广告看板")]),
    C("“想笑的时候笑就好，不想笑就不用笑”",4,[A("sad","……那如果一整天都不想笑呢？"),N("你没有回答，只递给她一颗绿豆糕，是一只板着脸的粉红小猪"),A("happy","……跟我一样板着脸的绿豆糕，Oh no."),N("艾丽西亚笑了，自己走回布景里")])]},
   A("happy","摄影师说，希望你每次拍摄都来被电线绊倒……开玩笑的")]},
  {bg:"rooftop",steps:G=>[N("拳馆屋顶，艾丽西亚只架了一台镜头，没有环形灯，没有化妆师，只有脚架上的手机，还有桌上那副破了一半的旧手带"),
   A("happy","（对着镜头）大家好，这个频道叫“拳头，不是脸”，每支影片教一样基本功，给想打拳、身边的人却说可惜了那张脸的女孩"),
   A("happy","第一支，缠手带……这副280铢，我十五岁时用五铢硬币，五十六个，买的"),
   N("影片长十二分钟，没有剪辑，没有音乐，没有一次假笑，真的笑了两次，一次是说到玛叔，一次是越过镜头，看向拿脚架的那个人"),
   N("早上，第一则留言来自那个写过信的十三岁孩子：“我跟着缠了，这样对吗，姐姐”"),
   {n:"nar",t:"艾丽西亚把屏幕转给你看",choice:[
    C("“先回那孩子，比谁都先”",5,[A("happy","……回了，“对，手腕再多缠一圈，这样出拳就不会痛”"),A("flustered","打字的时候我哭了，不准跟别人说")]),
    C("“那孩子真的缠对了”",5,[A("happy","……是啊，手腕缠得很紧，我放大看了三遍")])]},
   A("happy",rgdYL(G,c,"下一支教防守……再帮我拿脚架哦","下一支教防守，脚架我已经自己买了")),N("（艾丽西亚的故事，七章全部完结）")]}],
 fest:[
  ["sports","sportsday",G=>[N("县运动会，大家认出艾丽西亚，要求合照的队伍从操场门口一直排"),
   A("sad","……我是来替拳馆加油的，不是来拍照的"),
   {n:"nar",t:"要怎么做？",choice:[
    C("找她参加套袋赛跑，大家就会改看比赛",4,[N("艾丽西亚套着袋子跳得比谁都快，在终点线摔倒，放声大笑，观众也跟着笑，没有人举起相机"),A("happy","……套袋赛跑，不要传到拳馆的群组哦")]),
    C("站在前面挡住她，带她去粉红队的加油区",4,[N("艾丽西亚戴着鸭舌帽坐在加油区最后面，替跑接力的珐喊到喉咙都哑了"),A("happy","……没有人认出是我，因为我喊叫的时候声音不好听，哈")])]}]],
  ["loy","loy_night",G=>[N("城后池塘的水灯节夜晚，艾丽西亚没有买店里漂亮的水灯，明明不会折，却自己坐着折蕉叶"),
   A("flustered","我不会折，不用帮……帮一下也可以"),
   {n:"nar",t:"一个歪歪的水灯做好了",choice:[
    C("一起放那个歪歪的水灯",4,[N("水灯歪向一边，却没有沉，漂得比好几个漂亮的水灯还远"),A("happy","……不漂亮，可是浮起来了，我喜欢")]),
    C("“许了什么愿？”",3,[A("flustered","……希望明年会折水灯"),A("happy","还有，希望还能跟同一个人一起折，就这样")])]}]],
  ["cny","fair",G=>[N("唐人街的春节，整条街都是红色，艾丽西亚戴着口罩和帽子，免得被认出来"),
   A("happy","妈妈的奶奶是中国人，每年春节妈妈都带我来这里拜神，再买年糕"),
   {n:"nar",t:"艾丽西亚递给你一个红包",choice:[
    C("打开红包",4,[N("里面不是钱，是一张折得小小的纸，她的字迹：“要我笑的票1张，当你想看我真的笑时可以使用”"),A("flustered","……现在不能用！留着！")]),
    C("回送红包，里面是一颗绿豆糕",4,[A("flustered","……板着脸的绿豆糕，是当时那只？"),A("happy","你还留着啊……都硬掉了，我再捏一只给你")])]}]],
  ["songkran","songkran",G=>[N("华富里的泼水节，艾丽西亚带你去替妈妈浇水祈福，再去拳馆替玛叔浇水"),
   {n:"npc",who:"玛叔",t:"浇在手上就好，不用浇头，我没头发了"},
   N("黑天神庙来的一大群猴子抢走两个水瓢，艾丽西亚追到半条巷子"),
   {n:"nar",t:"要怎么做？",choice:[
    C("一起追猴子",4,[N("两个人追猴子追到全身湿透，只抢回一个水瓢，另一个被猴子占为己有"),A("happy","……今年猴子赢了，明年再讨回来")]),
    C("趁艾丽西亚转身泼她水",4,[A("flustered","…! You!"),N("艾丽西亚准得跟低踢一样地泼回来，玛叔笑到得坐在擂台边")])]}]]],
 anniv:[
  [13,"camp_night",G=>[N("三个月，艾丽西亚凌晨两点传来一个文件，名字是“第501支影片”，打开一看，不是练习影片"),
   N("是她三个月来偷拍的短短片段合集，你拿靶的手，你递水的手，你替她拆手带的手，没有一张脸"),
   A("flustered","……不是要让你感动哦，是因为有空才做的，凌晨两点")]],
  [26,"kitchen",G=>[N("半年，艾丽西亚跟阿丹姨学了三周绿豆糕，今天终于完成一盘，做成水果的样子，却没有一颗像水果"),
   A("flustered","这颗是芒果……这颗也是芒果，全都是芒果，我只会捏芒果"),
   {n:"nar",t:"要说什么？",choice:[C("“这是我吃过最好吃的芒果”",4,[A("happy","……不用骗我，不过谢谢你")]),C("捏一颗拳套形状的给她",4,[A("happy","……拳套！你怎么捏得出来，我只会捏芒果")])]}]],
  [52,"rooftop",G=>[N(rgHSeen(G,"alicia",70)?"一年，夕阳下的拳馆屋顶，艾丽西亚拿出那晚的同一把木吉他":"一年，夕阳下的拳馆屋顶，艾丽西亚拿出从未在任何人面前弹过的木吉他"),
   A("flustered",rgLSeen(G,"alicia",8)?"演唱会上，我唱这首歌给上万人听……今天只唱给你一个人，四段全唱，没有麦克风，没有人听得到":rgHSeen(G,"alicia",70)?"那晚在屋顶我只唱了一半……今天四段都完成了，第一个听完整首的人，就是你":"我自己写的歌，有四段，从来没把整首唱给任何人听过"),
   N("她唱着拿靶的手，280铢的手带，还有先看踢腿、才看脸的人，最后一段，声音微微发抖"),
   {n:"nar",t:"歌唱完了",choice:[C("慢慢鼓掌，请她再唱一遍",4,[A("happy","……再一遍，下一遍在演唱会，站在老地方哦")]),C("“第三段最好听”",4,[A("flustered","……第三段我改了十二遍，你也听得出来")])]}]]],
 cards:{
  rgd_al_n:{r:"N",t:"第418支影片",hint:"阅读艾丽西亚第一章",bg:"dorm_room",need:G=>!!G.seen.rgd_alicia_ms_0,steps:[N("凌晨三点的笔记型电脑屏幕，三十秒低踢影片，分享数不断往上升，最上面的留言是“看转胯”"),A("happy","……第一则提到踢腿的留言，我截图了")]},
  rgd_al_r1:{r:"R",t:"五十六个硬币",hint:"艾丽西亚回到华富里玛叔的拳馆",bg:"lopburi_monkeys",need:G=>!!G.seen.rgd_alicia_ms_1,steps:[N("那张脆黄的收据装进小相框，挂在艾丽西亚房里，“手带1副 280铢 购买人：猴子摊前唱歌的小孩”"),A("happy","玛叔给我的，他说已经留得够久了")]},
  rgd_al_r2:{r:"R",t:"红笔",hint:"艾丽西亚自己安排自己的生活",bg:"cafe",need:G=>!!G.seen.rgd_alicia_ms_2,steps:[N("下个月行程表画满红线，拍照日被划掉，上面写着“练拳”，是艾丽西亚往右斜的字迹"),A("flustered","……这支笔快没墨水了，用得太凶")]},
  rgd_al_sr:{r:"SR",t:"艾丽西亚变数",hint:"艾丽西亚和琳在华富里一起想招式",bg:"lopburi_monkeys",need:G=>!!G.seen.rgd_alicia_ms_3,steps:[N("玛叔的拳馆，琳在白板上写数字，艾丽西亚擦掉最后一个数字，改画一只猴子，十个孩子笑成一片"),R("pout","……剩下的百分之二十七"),A("happy","就是华富里的猴子！")]},
  rgd_al_ssr:{r:"SSR",t:"拳头，不是脸",hint:"艾丽西亚最终章",bg:"rooftop",need:G=>!!G.seen.rgd_alicia_ms_6,steps:[N("拳馆屋顶，脚架上只有一台镜头，艾丽西亚正对镜头示范缠手带，破了一半的旧手带放在旁边的桌上，她抬起头，越过镜头笑了，真的笑"),A("happy","这个频道叫“拳头，不是脸”……刚才的笑不算哦，那是给镜头后面那个人的")]}}});}

/* v1.91.263 (Man): each regional champion gets as many cards as Pailin and Baiyok (17). Eleven more for each, all from
   ordinary days at our camp once she trains with us. They are rg cards, so they stay hidden until the regional chapter is open. */
{const N=rgdN,bd=(G,c)=>(rgdF(G,c)&&rgdF(G,c).bond)||0,inB=(c,n)=>G=>rgdIn(G,c)&&bd(G,c)>=n,sn=k=>G=>!!G.seen[k],
 G5=(n,f,t)=>({n,f,l:"casual",t}),CO=t=>({n:"coach",t});
const add2=(c,D)=>{for(const k in D)CARDS[k]=Object.assign({c,rg:1},D[k]);};

/* ---------- ใบบัว ---------- */
{const c="baibua",B=(f,t)=>G5(c,f,t);
add2(c,{
 rgd2_bb_n1:{r:"N",t:"排成一列的鞋",hint:"拜布刚来拳馆的时候",bg:"camp_day",need:inB(c,10),steps:[
  N("拜布来的第一个早上，训练场前每双鞋都被排成笔直的一列，鞋头全部朝向门口"),
  G5("fah","surprised","谁动了珐的鞋！……根本找不到，太整齐了！"),
  B("flustered","对不……啊，是我排的，在水疗馆妈妈教我，客人的鞋要朝外放，回去时才好穿"),
  B("happy","……不过这里不是客人对吧，明天我让它们歪一点")]},
 rgd2_bb_n2:{r:"N",t:"小瓶紫姜油",hint:"跟拜布又熟了一点",bg:"camp",need:inB(c,25),steps:[
  N("练习后，沙包旁边排着五小瓶紫姜油，每瓶都用圆圆的字贴着名字"),
  B("happy","妈妈从水疗馆寄来的，睡前擦一擦，早上肌肉就不紧了"),
  G5("mali","happy","茉莉的瓶子还画了花～"),
  B("flustered","经理的没有画……我想不出要画什么，就只画了爱心，不对，是叶子啦，叶子")]},
 rgd2_bb_n3:{r:"N",t:"五碗咖喱面",hint:"跟拜布更熟了",bg:"food",need:inB(c,40),steps:[
  N("中午在阿丹姨的店，拜布点了鸡肉咖喱面，加点脆面，跟阿丹姨讲北部话讲得行云流水，全桌都听不懂"),
  G5("kati","pout","她们俩在聊什么，我只听得懂一个“jao”"),
  B("happy","阿丹姨说卡蒂从小就很会吃辣，还说经理……"),
  B("flustered","……还是不说好了，阿丹姨叫我不要讲")]},
 rgd2_bb_r1:{r:"R",t:"他绍派按摩",hint:"阅读拜布第五章",bg:"camp_night",need:sn("rgd_baibua_ms_4"),steps:[
  N("丹师傅坐在塑胶椅上，动过手术的那条腿伸到另一张椅子上，拜布跪在旁边，用拇指沿着筋络慢慢按"),
  CO("……这条筋猜爷爷也按过，连痛法都一模一样"),
  B("happy","我爸爸说，他绍派跟猜爷爷交换过功夫，用打法换按法"),
  CO("那你就在这里按，当作还他老人家的债……再一点，就是那里"),
  N("那天晚上，丹师傅不扶扶手就走下楼梯了")]},
 rgd2_bb_r2:{r:"R",t:"给爸爸的信",hint:"跟拜布很亲近",bg:"camp_night",need:inB(c,55),steps:[
  N("拜布坐在交谊厅的桌前写信，写了擦，擦了写，纸都磨薄了好几处"),
  B("sad","我写信跟爸爸说我很好，可是写着写着，就变得像练习报告"),
  B("flustered","……经理教教我，大家写信给爸爸都写些什么"),
  N("最后最底下那行，没擦掉的只剩一句：“这间拳馆有很多人一起吃饭，爸爸不用担心”")]},
 rgd2_bb_r3:{r:"R",t:"一人湿一半",hint:"跟拜布交往",bg:"camp_rain",need:G=>rgdL(G,c),steps:[
  N("练习结束时下雨，拳馆只剩一把伞，拜布把伞往经理这边斜，自己的肩膀全湿了"),
  B("flustered","没关系，我习惯了，在家里我每天都在雨中走去莲花池"),
  N("经理把伞推回中间，拜布又推过来，推来推去一直到房门口，两个人刚好各湿一半"),
  B("happy","……一人湿一半，很公平呢")]},
 rgd2_bb_r4:{r:"R",t:"粉红色头带",hint:"拜布跟拳馆去参加运动会",bg:"sportsday",need:sn("rgd_baibua_fest_sports"),steps:[
  N("社区运动会，全馆只有拜布分到粉红队，其他人全是蓝队"),
  B("sad","……我得跟所有人比赛吗"),
  G5("fah","happy","不想输就来蓝队啊！珐跟你换头带！"),
  B("happy","不要，我要用这个粉红色赢……先说声对不起哦"),
  N("拜布赢了接力赛，然后合掌向整个蓝队道歉")]},
 rgd2_bb_sr1:{r:"SR",t:"拳馆里的莲花池",hint:"阅读拜布第三章",bg:"camp_day",need:sn("rgd_baibua_ms_2"),steps:[
  N("拳馆后面只装过雨水的旧龙瓮，今天有两朵粉红莲花探出水面"),
  B("flustered","我从家里池子要了嫩芽，上个月就放进去了，没想到它们肯开"),
  G5("kati","happy","我们拳馆有莲花池了！有点小，不过也算池子哦"),
  B("happy","莲花只要水好，长在哪里都行……这里的水很好"),
  N("隔天早上，有人在瓮边插了一张小纸牌：“他绍莲花池 诗里猜分店”")]},
 rgd2_bb_sr2:{r:"SR",t:"三个月与一块布",hint:"跟拜布交往满三个月",bg:"camp_night",need:sn("rgd_baibua_ann_13"),steps:[
  N("一小块提花布铺在腿上，莲花图案的花瓣还没织齐，拜布用指尖一针一针地数"),
  B("happy","奶奶说好布要慢慢织，太快的话，布就记不住织它的人"),
  B("flustered","三个月了，布才织一半……我是故意织慢的哦，这样每天晚上都有理由坐在经理旁边")]},
 rgd2_bb_sr3:{r:"SR",t:"换我开口",hint:"跟拜布最要好",bg:"night_north",need:inB(c,80),steps:[
  N("每月第一个星期六，拜布得回爸爸的拳馆教小孩，前一晚她走到经理面前停下来，手紧紧抓着衣角"),
  B("flustered","我……想请……不是对不起哦，我想拜托一件事"),
  B("sad","我这辈子每次都等别人先开口，从来没有直接求过谁什么"),
  B("happy","……明天可以陪我去爸爸的拳馆吗，就这样，我说出口了，我说得出口了"),
  N("隔天早上，去莲花他绍拳馆的一路上，拜布都笑得好灿烂，像刚打赢了一场比赛")]},
 /* v1.91.312 (Man): one more SR each — friends and family, not just the manager */
 rgd2_bb_sr4:{r:"SR",t:"同一盏天灯",hint:"跟拜布非常要好",bg:"night_north",need:inB(c,70),steps:[
  N("水灯节夜晚，寺庙广场满是天灯，拜布带着全馆的女孩一起来放天灯"),
  B("happy","每人抓住天灯的一角，数到三一起放手，不用急"),
  G5("kati","happy","要许什么愿好，可以求每场都赢吗"),
  B("flustered","我希望明年……还能像这样，跟大家一起放天灯"),
  N("天灯在素贴山上缓缓升起，直到它消失在星星之间，都没有人说话")]},
 rgd2_bb_sr5:{r:"SR",t:"轻轻按哦",hint:"跟拜布很亲近",bg:"camp_night",need:inB(c,60),steps:[
  N("练完一百下踢腿，塔婷的小腿硬得像石头，拜布拿着妈妈水疗馆的草药膏，坐到她旁边"),
  B("happy","先说声对不起哦，我会轻轻按"),
  G5("tabtim","flustered","真的要轻哦……哎哟！这就是北部人的轻吗！"),
  B("happy","这里最硬，再忍一下下"),
  N("塔婷拍着草席，边哭边笑，拜布依然笑得很有礼貌，手指一毫米都没退"),
  G5("tabtim","happy","……明天可以再来吗，腿轻得不像我的腿了")]},
 rgd2_bb_ssr:{r:"SSR",t:"不道歉的手肘",hint:"跟拜布交往满一年",bg:"ring",need:sn("rgd_baibua_ann_52"),steps:[
  N("一周年的比赛，第三回合，拜布的反击肘时机正好，砍中对手下巴，对手踉跄着抓住围绳"),
  N("全馆在擂台边紧张地看着，等着看她会不会像每次一样合掌道歉"),
  N("拜布没有合掌，她退回来摆好防守，等对手回来继续打，然后只点了一下头"),
  B("happy","……我比赛完再一次道歉，比赛的时候我会全力打，就像她也全力打我一样"),
  B("flustered","去年我做不到……今年做得到，是因为擂台边坐着一个人，从来没有让我道歉过")]}});}

/* ---------- ทับทิม ---------- */
{const c="tabtim",T=(f,t)=>G5(c,f,t);
add2(c,{
 rgd2_tt_n1:{r:"N",t:"太长的桌子",hint:"塔婷刚来拳馆的时候",bg:"kitchen",need:inB(c,10),steps:[
  N("塔婷来的第一顿晚餐，她拖来两张桌子接在一起，然后把所有人都移到同一边坐"),
  G5("rin","surprised","……为什么要排成一横排坐"),
  T("happy","这样才看得到每个人的脸啊！坐两边的话，桌头跟桌尾的人讲不到话！"),
  N("结果大家整顿饭都得侧着身子吃，可是没有一个人搬回原来的位子")]},
 rgd2_tt_n2:{r:"N",t:"第三臼凉拌木瓜",hint:"跟塔婷又熟了一点",bg:"somtam_stall",need:inB(c,25),steps:[
  N("塔婷一口气舂了三臼凉拌木瓜，第一臼微辣，第二臼中辣，第三臼红到看不见木瓜"),
  T("happy","第一臼卡蒂的，第二臼茉莉的，第三臼是我跟珀洛伊的！"),
  G5("ploy","happy","我没有要这么辣的"),
  T("happy","呵叻人不能吃辣就不是呵叻人了哦，珀洛伊！"),
  N("十分钟后，两个人静静坐着，满头大汗，谁都不肯先放下汤匙")]},
 rgd2_tt_n3:{r:"N",t:"老幺的学费",hint:"跟塔婷更熟了",bg:"camp_night",need:inB(c,40),steps:[
  N("塔婷坐在床上数奖金，分成大堆小堆，每堆都贴上写了弟弟妹妹名字的纸条"),
  T("happy","最大堆是老幺的学费哦，他考上法律系了，比全家的哥哥姐姐都聪明"),
  T("flustered","……最小堆是我的，够买新拳套的一只"),
  T("happy","没关系，我本来就主要用脚打，哈哈")]},
 rgd2_tt_r1:{r:"R",t:"妈妈的丝绸",hint:"阅读塔婷第五章",bg:"home_tabtim",need:sn("rgd_tabtim_ms_4"),steps:[
  N("披迈寄来包裹，里面是六条砖橘色的扎染丝绸，折得整整齐齐，贴着拳馆每个人的名字"),
  T("flustered","妈妈帮每个人都织了，我每天晚上跟她讲拳馆的事，她听着听着把名字全记住了"),
  G5("mali","happy","茉莉的是花朵图案～塔婷的妈妈怎么会知道"),
  T("happy","我说茉莉喜欢花，妈妈就织了花……说卡蒂喜欢椰奶小圆饼，妈妈不知道怎么织，就织了一堆圆圈")]},
 rgd2_tt_r2:{r:"R",t:"安静了十分钟",hint:"跟塔婷很亲近",bg:"rooftop",need:inB(c,55),steps:[
  N("日落时的拳馆屋顶，塔婷抱着膝盖坐着，已经五分钟没说话了"),
  N("经理坐在旁边，也没有说话，唯一听得到的是远处的机车声"),
  T("happy","……十分钟了，我安静了十分钟，新纪录！"),
  T("flustered","以前每次一安静，我就会想起爸爸不跟我说话的时候，可是今天没有……今天就只是安静而已")]},
 rgd2_tt_r3:{r:"R",t:"橘猫与橘猫",hint:"跟塔婷交往",bg:"camp_day",need:G=>rgdL(G,c),steps:[
  N("拳馆隔壁店家的胖橘猫，每天下午都走来睡在塔婷腿上，像约好了一样"),
  T("happy","它知道我也叫橘猫！我们是同一国的！"),
  G5("fah","pout","它从来没有来睡过珐这里……珐才没有嫉妒！"),
  T("flustered","……经理，再叫我一次橘猫好不好，没有别人在的时候，小小声的")]},
 rgd2_tt_r4:{r:"R",t:"两队都加油",hint:"塔婷跟拳馆去参加运动会",bg:"sportsday",need:sn("rgd_tabtim_fest_sports"),steps:[
  N("社区运动会，塔婷昨天扭到脚没办法参加，就站在场边加油"),
  N("蓝队那边喊卡蒂的名字，粉红队那边喊茉莉的名字，塔婷两个名字轮流喊，喊到声音沙哑"),
  T("happy","不用选颜色！我们拳馆的每个人都加油！"),
  CO("这里有人喊得这么大声，以前只有过一次，是卡蒂赢下第一场时的猜爷爷")]},
 rgd2_tt_sr1:{r:"SR",t:"爸爸的品琴",hint:"阅读塔婷第六章",bg:"home_tabtim",need:sn("rgd_tabtim_ms_5"),steps:[
  N("一把三弦旧品琴靠在塔婷房间的墙上，其中一条弦刚换新，比另外两条更银亮"),
  T("happy","爸爸寄来的，没有信，没有电话，只有琴"),
  T("flustered","那条新弦是爸爸自己换的，除了自己，他从来没替任何人换过弦"),
  N("那天晚上，塔婷房间传来断断续续的琴声，一直到半夜，拳馆里没有一个人抱怨")]},
 rgd2_tt_sr2:{r:"SR",t:"三个月与每一顿晚餐",hint:"跟塔婷交往满三个月",bg:"kitchen",need:sn("rgd_tabtim_ann_13"),steps:[
  N("塔婷在餐桌上摊开一本小笔记本，每一页都有日期，还有一条小小的短线"),
  T("happy","三个月，九十顿晚餐，我一个人吃的，零顿！"),
  T("flustered","……有一顿经理卡在会议，可是也开视讯来一起吃，我有算哦，算一起吃")]},
 rgd2_tt_sr3:{r:"SR",t:"我自己的重拳",hint:"跟塔婷最要好",bg:"gymdusk",need:inB(c,80),steps:[
  N("塔婷站在沙包前，不踢也不蹬，一拳一拳打出沉重的直拳，是她家那种呵叻重拳"),
  T("sad","从十二岁起，我就再也没有这样打过了，怕别人说我回头向爸爸认输"),
  T("happy","可是今天我想打，因为我想打，不是因为谁叫我打"),
  N("沙包甩得铁链喀喀响，塔婷流着眼泪大声笑了出来"),
  T("happy","踢腿是我的，拳头也是我的……我两个都要")]},
 rgd2_tt_sr4:{r:"SR",t:"名叫橘猫的火箭",hint:"跟塔婷非常要好，而且宁哥已经认可她",bg:"fair_fest",need:G=>inB(c,70)(G)&&(sn("rgd_tabtim_ms_1")(G)||!!(G.region&&G.region.ep&&G.region.ep.isan&&G.region.ep.isan.fin)),steps:[
  N("火箭节，碧哥和宁哥开皮卡来拳馆接塔婷，说今年家里的火箭上有妹妹的名字"),
  {n:"npc",who:"碧哥",t:"这支叫“橘猫”，要是飞不高，全怪宁一个人"},
  {n:"npc",who:"宁哥",img:"nil_smirk",t:"我只负责混火药，取名字的是主人"},
  T("happy","上去！冲上去！橘猫飞得比隔壁家的还高了！"),
  N("火箭冲破烟雾，飞到看不见为止，三兄妹在田中央勾肩搭背，没有人在意哪家赢")]},
 rgd2_tt_sr5:{r:"SR",t:"套圈圈摊的橘猫",hint:"跟塔婷很亲近",bg:"fair",need:inB(c,55),steps:[
  N("星期五晚上的庙会，塔婷套圈圈花了十次的钱，只得到一个钥匙圈"),
  T("flustered","最后一次了哦，要是没中，我就去车上伤心"),
  N("最后一个圈套中最大瓶子的瓶颈，摊主搬下一只跟人一样大的橘猫娃娃"),
  T("happy","中了！橘猫得到橘猫！太棒了！"),
  T("happy","还剩一个圈，经理你接着丢，钱都付了，要用完")]},
 rgd2_tt_ssr:{r:"SSR",t:"披迈的长桌",hint:"跟塔婷交往满一年",bg:"camp_phimai",need:sn("rgd_tabtim_ann_52"),steps:[
  N("满一年那天，披迈重拳拳馆的空地中央摆着长桌，六张接在一起，一直到空地尽头"),
  N("每个位子都坐满了，碧哥、妈妈、弟弟妹妹、诗里猜拳馆的所有人，桌头坐着塔婷的爸爸，正替每个人盛糯米饭"),
  T("sad","……爸爸亲手把饭盛进我的盘子，从那一年以来第一次"),
  T("happy","什么都不用说，坐在同一张桌子就够了"),
  {inject:G=>G.region&&G.region.ep&&G.region.ep.isan&&G.region.ep.isan.fin?[N("盛饭的时候宁哥的位子还空着，不过在甜点之前，宁哥走进来静静坐下，一句话都没说"),T("happy","塔婷把最大块的烤鸡递过去，从开饭就留着的")]:[N("唯一空着的是宁哥的位子，塔婷在那里放了一盘饭，还有最大块的烤鸡")]}]} /* v1.91.389: Nil comes to the table once the Isan epic is over */});}

/* ---------- ชบา ---------- */
{const c="chaba",S=(f,t)=>G5(c,f,t);
add2(c,{
 rgd2_cb_n1:{r:"N",t:"不响的铰链",hint:"查芭刚来拳馆的时候",bg:"camp_day",need:inB(c,10),steps:[
  N("拳馆那扇吱嘎响了十年的浴室门，今天早上开得无声无息"),
  G5("kati","surprised","门没有声音！……我还以为有鬼"),
  S("happy","……查芭，上了油"),
  CO("那扇门，猜爷爷在卡蒂来之前就说要修，一直让它响，响到变成拳馆的声音了"),
  S("flustered","……要让它像以前那样响吗")]},
 rgd2_cb_n2:{r:"N",t:"家里寄来的鱼",hint:"跟查芭又熟了一点",bg:"kitchen",need:inB(c,25),steps:[
  N("天还没亮，普吉寄来的保丽龙箱送到拳馆，里面塞满冰镇的马鲛鱼和虾"),
  S("happy","家里的店，寄来的……每个月"),
  G5("mali","happy","查芭姐！可以煮小时候那种马鲛鱼酸咖喱吗～"),
  S("happy","……可以，比小时候还好吃"),
  N("那一餐丹师傅吃了三碗酸咖喱，然后辣到说不出话，静静坐着")]},
 rgd2_cb_n3:{r:"N",t:"摇脚椅",hint:"跟查芭更熟了",bg:"camp",need:inB(c,40),steps:[
  N("查芭蹲在一张椅脚摇晃的旧木椅前，举着螺丝起子停了三分钟"),
  S("sad","……这张，是猜爷爷坐的，对吗"),
  CO("对，从他还在的时候就摇了，他说坐着摇才好睡"),
  N("查芭放下螺丝起子，摸了一下椅背，就去修别的东西了"),
  S("happy","……有些东西，不用修")]},
 rgd2_cb_r1:{r:"R",t:"补过的船帆",hint:"阅读查芭第五章",bg:"pier_south",need:sn("rgd_chaba_ms_4"),steps:[
  N("拳馆空地上摊着一张旧帆布船帆，有一道长长的裂口，查芭用缝帆针一针一针地补"),
  S("happy","哥哥的船……第一艘，他十五岁的时候"),
  G5("rin","happy","每一针的间距都一样，刚好三毫米"),
  S("flustered","……哥哥教的，查芭八岁的时候，他说补帆要比风还沉得住气")]},
 rgd2_cb_r2:{r:"R",t:"第二次说累",hint:"跟查芭很亲近",bg:"camp_night",need:inB(c,55),steps:[
  N("深夜练习后，查芭靠着训练场的墙坐着，拆手带拆得比平常慢"),
  S("sad","……累了"),
  N("经理递给她一瓶水，查芭接过去，就只是拿着，没有喝"),
  S("happy","第二次说……比第一次容易")]},
 rgd2_cb_r3:{r:"R",t:"小修睡在谁腿上",hint:"跟查芭交往",bg:"camp_day",need:G=>rgdL(G,c),steps:[
  N("查芭的猫小修选好固定的床位了，就是下午三点，经理记账时的大腿"),
  S("flustered","……小修，过来"),
  N("小修不动，查芭走来坐在旁边，伸手摸猫的头，然后整个下午再也没有离开"),
  S("flustered","……查芭只是来带猫的")]},
 rgd2_cb_r4:{r:"R",t:"最后一棒",hint:"查芭跟拳馆去参加运动会",bg:"sportsday",need:sn("rgd_chaba_fest_sports"),steps:[
  N("运动会接力赛，蓝队落后半圈，最后一棒交到查芭手上"),
  N("查芭不是场上跑最快的，可是没有一步乱了节奏，一个接一个超过去，第一个冲过终点"),
  G5("mali","happy","查芭姐从小就这样跑！在沙滩上追茉莉的时候就是了！"),
  S("flustered","……那时候，是让茉莉赢的")]},
 rgd2_cb_sr1:{r:"SR",t:"水库里的帆船",hint:"阅读查芭第六章",bg:"river",need:sn("rgd_chaba_ms_5"),steps:[
  N("拳馆附近的水库，风很轻，查芭用跟当地社团借来的小帆船，教经理拉帆绳"),
  S("happy","轻轻拉……听风，不是跟风打架"),
  N("船微微倾斜，查芭伸手握住拉绳的手，调到刚好的松紧，然后没有放开"),
  S("sad","海，查芭还是怕……可是这里水很静，有人一起坐着"),
  S("happy","……可以试试")]},
 rgd2_cb_sr2:{r:"SR",t:"三个月与三个字",hint:"跟查芭交往满三个月",bg:"camp_night",need:sn("rgd_chaba_ann_13"),steps:[
  N("查芭递来一张对折的纸，笔迹工整，里面只写着一行"),
  N("“三个月，查芭话变多了，每天多三个字”"),
  S("flustered","……数过了，真的"),
  S("happy","明年……每天五个字")]},
 rgd2_cb_sr3:{r:"SR",t:"上坡的轮椅",hint:"跟查芭最要好",bg:"camp_day",need:inB(c,80),steps:[
  N("查芭的哥哥第一次来拳馆，拳馆入口是一道土坡，加上三级台阶"),
  N("那天早上，出现了一道刚好够轮椅通过的木坡道，漆成白色，两边都有扶手，没有人看见是谁做的"),
  {n:"npc",who:"查芭的哥哥",t:"你弄了一整夜吗"},
  S("happy","……经理拿手电筒，查芭钉钉子"),
  S("flustered","哥哥，修不好……可是可以帮哥哥做一条路")]},
 rgd2_cb_sr4:{r:"SR",t:"再一次，同一艘船",hint:"跟查芭非常要好，而且她又能出海驾帆船了",bg:"pier_south",need:G=>inB(c,70)(G)&&(sn("rgd_chaba_ms_6")(G)||!!(G.region&&G.region.ep&&G.region.ep.south&&G.region.ep.south.fin)),steps:[
  N("普吉的帆船俱乐部有双人船，改装成坐轮椅的人也能掌舵，查芭订了一艘"),
  {n:"npc",who:"查芭的哥哥",t:"……真的让我掌舵吗，我已经好几年没碰船了哦"},
  S("happy","哥哥掌舵，查芭管帆，像查芭八岁的时候"),
  N("小船离开码头，顺着风慢慢航行，哥哥笑得好大声，连岸上的人都转头来看"),
  S("flustered","……听到这个声音，今天，谁都不想赢了")]},
 rgd2_cb_sr5:{r:"SR",t:"不是查芭的猫",hint:"跟查芭很亲近",bg:"camp_day",need:inB(c,55),steps:[
  N("一只不知从哪里来的灰虎斑小猫，从下午三点起就蜷在屋檐下长椅上查芭的腿上睡觉"),
  S("flustered","……不是查芭的猫，它自己来睡的"),
  G5("mali","happy","查芭姐已经这样坐着两个小时了，都不肯起来去练习"),
  S("flustered","起来它会醒……不是担心它哦，查芭只是懒"),
  N("傍晚，拳馆门口放着一个小饭碗，碗边的纸上大大地写着：“它的，不是查芭的”")]},
 rgd2_cb_ssr:{r:"SSR",t:"查芭说了很长的话",hint:"跟查芭交往满一年",bg:"andaman",need:sn("rgd_chaba_ann_52"),steps:[
  N("黄昏的海滩，查芭面向大海坐着，不再像以前那样背对它"),
  S("happy","去年，查芭话很少，因为怕一说就会坏掉，像哥哥，像船，像所有的东西"),
  S("happy","可是在你的拳馆，查芭说错话，什么都没坏，茉莉笑，丹师傅唠叨，大家都还在"),
  S("flustered","……这是查芭说过最长的话，要记住，明年不会再说这么长了"),
  N("然后查芭把头靠在肩上，继续静静看着海浪，直到天黑")]}});}

/* ---------- อลิเซีย ---------- */
{const c="alicia",A=(f,t)=>G5(c,f,t),MB=t=>({n:"npc",who:"梅贝尔",t}),MN=t=>({n:"npc",who:"米妮",t});
add2(c,{
 rgd2_al_n1:{r:"N",t:"拍照用的环形灯",hint:"艾丽西亚刚来拳馆的时候",bg:"camp_day",need:inB(c,10),steps:[
  N("艾丽西亚拖着两个行李箱来，一箱是衣服，另一箱是环形灯、脚架和麦克风"),
  G5("fah","surprised","你是来练拳还是来开摄影棚的！？"),
  A("pout","Both, obviously. ……这环形灯绑手带时也能用来照明哦，这里的训练场好暗"),
  N("过了一周，环形灯永久装在沙包上方了，全馆都承认真的很亮")]},
 rgd2_al_n2:{r:"N",t:"敏打翻了咖啡",hint:"跟艾丽西亚又熟了一点",bg:"camp",need:inB(c,25),steps:[
  N("敏把下个月的行程表送到拳馆，弯腰向丹师傅行礼时，咖啡洒满整张表"),
  {n:"npc",who:"敏",t:"对、对不起！我马上重印！"},
  A("happy","Mint, it's fine. 哪天沾到咖啡，哪天我就放假，就这么说定"),
  N("那个月艾丽西亚多了三天假，没有人问，为什么咖啡刚好都洒在星期六")]},
 rgd2_al_n3:{r:"N",t:"素颜直播",hint:"跟艾丽西亚更熟了",bg:"camp_night",need:inB(c,40),steps:[
  N("晚上十点的直播，艾丽西亚素颜出镜，头发随便绑着，坐在训练场地板上缠手带"),
  A("happy","今晚不唱歌哦，只缠手带给你们看，三十分钟"),
  N("观众只有平常的一半，可是留言比哪次直播都长，有十几个人认真问华富里式手腕的缠法"),
  A("flustered","……这些人不是来看我的脸，是来看我的手，I like them.")]},
 rgd2_al_r1:{r:"R",t:"偷拳套的华富里猴子",hint:"阅读艾丽西亚第六章",bg:"lopburi_monkeys",need:sn("rgd_alicia_ms_5"),steps:[
  N("玛叔的拳馆前，一只大猴子抓了艾丽西亚的粉红拳套，跳上屋顶"),
  A("pout","That's limited edition! 现在就给我下来！"),
  {n:"npc",who:"玛叔",t:"你小时候每个星期都被这样搞，每次都哭"},
  A("happy","……现在不哭了，叔叔，现在我自己爬上去追"),
  N("十分钟后，艾丽西亚拿回了拳套、膝盖擦伤，还有那个月点阅最高的影片")]},
 rgd2_al_r2:{r:"R",t:"四段半的歌",hint:"跟艾丽西亚很亲近",bg:"rooftop",need:inB(c,55),steps:[
  N("拳馆屋顶上，艾丽西亚哼着自己写的歌，还是那四段，从没唱完过"),
  A("flustered","第五段我只写了一半，昨天晚上写的"),
  A("happy","是关于一间小拳馆，环形灯挂在沙包上面……不要露出那种表情，没有在说谁哦"),
  N("然后她把那半段轻轻唱了一次，没有任何镜头录下来")]},
 rgd2_al_r3:{r:"R",t:"关机一天",hint:"跟艾丽西亚交往",bg:"market",need:G=>rgdL(G,c),steps:[
  N("一个月来第一个假日，艾丽西亚把关机的手机交给经理保管"),
  A("happy","今天不拍照、不发文、不看点阅，Deal?"),
  N("整天逛瓦洛洛市场，吃香肠，试戴三顶草帽，艾丽西亚没有手机可拿，就一直指着东西叫人看"),
  A("flustered","……我一张照片都没拍，却什么都记得，好奇怪哦")]},
 rgd2_al_r4:{r:"R",t:"Sportygal来运动会加油",hint:"艾丽西亚跟拳馆去参加运动会",bg:"sportsday",need:sn("rgd_alicia_fest_sports"),steps:[
  N("今年社区运动会来了两位不速之客，一个蓝头发拿着喇叭，另一个粉红头发，比场上所有人都高"),
  MB("Sportygal不抛下自己人！蓝队加油！"),
  MN("艾丽西亚，拔河我们可以帮忙拉吗，吃我一记灌篮！"),
  A("flustered","不行！这是社区运动会，不是国家队！"),
  N("最后米妮当了拔河裁判，梅贝尔当了两队的啦啦队，丹师傅的背心上拿到了米妮的签名")]},
 rgd2_al_sr1:{r:"SR",t:"妈妈包包里的荧光棒",hint:"阅读艾丽西亚第五章",bg:"gym",need:sn("rgd_alicia_ms_4"),steps:[
  N("华富里比赛后，拳手休息室，一位五十多岁、穿着端庄的女士站在门口等着，手提包里露出一支Sportygal荧光棒"),
  {n:"npc",who:"艾丽西亚的妈妈",t:"妈妈第一次来看你，不知道要拿什么，就拿了这个来，可是整场都不敢打开"},
  A("flustered","……妈妈坐在哪里，我都没看见"),
  {n:"npc",who:"艾丽西亚的妈妈",t:"最后一排，玛叔旁边，叔叔叫我坐好别动，不要尖叫"},
  N("妈妈在长椅旁坐下，一圈一圈慢慢替女儿拆手带，手很稳，是那种替练舞的脚缠了六年绷带的手"),
  A("happy","……下次打开吧，妈妈，我想看")]},
 rgd2_al_sr2:{r:"SR",t:"三个月与半夜两点的影片",hint:"跟艾丽西亚交往满三个月",bg:"dorm_room",need:sn("rgd_alicia_ann_13"),steps:[
  N("艾丽西亚的笔电里有个新资料夹，叫“不上传 — 我们的”，里面有九十多支短片"),
  A("flustered","还是半夜两点的影片，不过已经不是练习影片了"),
  N("第一支是经理趴在账桌上睡着，最新一支是两只手在咖喱面店的桌上牵着"),
  A("happy","这不是做给谁看的，Just for us.")]},
 rgd2_al_sr3:{r:"SR",t:"星期六的课",hint:"跟艾丽西亚最要好",bg:"camp_day",need:inB(c,80),steps:[
  N("卡蒂的星期六儿童班，今天来了一位金发助教，穿着旧T恤和运动裤，没化妆"),
  {n:"npc",who:"班上的小孩",t:"金发姐姐真的是拳手吗，怎么从来没在电视上看过"},
  A("happy","……真的哦，不太有名，看好，防守这样，手肘夹紧"),
  G5("kati","happy","小朋友都不认识Sportygal，他们只记得艾丽西亚是踢靶最响的姐姐"),
  A("flustered","Best review ever. ……经理，下星期六我可以再来吗")]},
 rgd2_al_sr4:{r:"SR",t:"Sportygal三人到齐",hint:"跟艾丽西亚非常要好",bg:"gala",need:inB(c,70),steps:[
  N("华富里的公益迷你演唱会，海报写着：Sportygal三人全员登场"),
  MN("只排练了三天哦，跳错的话都怪艾丽西亚，她踢了一整年沙包"),
  MB("副歌的转身动作，艾丽西亚转得比以前快多了"),
  A("happy","就是闪踢腿的那种转法，练了一整年呢"),
  N("最后一段，三人站成一排，艾丽西亚在中间，举起拳头代替飞吻，另外两人没有事先说好，也跟着举起拳头"),
  A("flustered","……这个动作没有排练过，可是大家自然就懂了")]},
 rgd2_al_sr5:{r:"SR",t:"摆出防守的封面",hint:"跟艾丽西亚很亲近",bg:"tvstudio",need:inB(c,55),steps:[
  N("杂志运动专题的封面拍摄，棚灯亮得刺眼，摄影师要的还是老姿势，甜笑、歪头、抛媚眼"),
  A("happy","可以试另一个姿势吗，一个就好"),
  N("艾丽西亚自己缠上手带，举起防守，手肘夹紧，盯着镜头，摄影师放下相机又重新举起，快门按个不停"),
  {n:"npc",who:"摄影师",t:"……这张就是封面，不用再拍了"},
  A("flustered","第一张我完全没笑的封面，可是我最喜欢")]},
 rgd2_al_ssr2:{r:"SSR",t:"三个名字的灯牌",hint:"完成Sportygal灯牌的故事",bg:"sunflower_stage",need:G=>!!(G.region&&G.region.arc&&G.region.arc.alicia&&G.region.arc.alicia.i>=6),steps:[
  N("向日葵田中央的演唱会，第一首歌，艾丽西亚跑到舞台中央，对前排眨眨眼，然后举起拳头代替飞吻"),
  A("happy","第一首让我来开场，最后一首已经不是我一个人的了"),
  N("最后一首歌，梅贝尔的灯牌、米妮的灯牌、艾丽西亚的灯牌，交错布满整片田野，艾丽西亚边擦眼泪边唱到最后"),
  MN("我的灯牌有十七块，我数过了，三块写错字，全都收下来了"),
  MB("我的有十九块……没有在比哦，只是说一下"),
  A("flustered","座位还没坐满，可是灯牌三个名字都齐了，明年我们自己来卖")]},
 rgd2_al_ssr:{r:"SSR",t:"没有剧本的舞台",hint:"跟艾丽西亚交往满一年",bg:"gala",need:sn("rgd_alicia_ann_52"),steps:[
  N("Sportygal的大型演唱会，最后一首歌，艾丽西亚要了麦克风，示意乐团停下"),
  A("happy","这首歌不在流程里，是我那首老歌，不过今天有五段，最后一段昨晚才写完"),
  N("她唱了小拳馆与环形灯的歌，唱完最后一段，举起拳头，代替平常的飞吻"),
  MB("……这家伙在台上哭了，这是第一次耶"),
  A("flustered","I'm not crying. 是汗啦……好啦，哭了一点点，因为舞台旁边的人先哭了")]}});}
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
  ["在家的时候，我十五岁就开始站水疗馆的柜台了，您好，欢迎光临，一天要说一百多次",[["站一整天？",1,"早上九点到晚上六点，周末也是"],["你一定很会笑",2,"……笑到脸颊都抽筋了，晚上还得自己按摩脸颊"],["工作很轻松嘛",0,"……嗯，很轻松"]]],
  ["有个客人因为等太久，把冷毛巾丢到我脸上，我还是笑着跟他道歉",[["你一点错都没有",2,"……妈妈说，水疗馆家的女儿要温柔，妈妈不是坏心，只是希望客人喜欢我"],["那个人好过分",1,"那天我去家后面踢沙袋，踢到沙袋都破了"],["客人本来就有各种各样",0,"……好"]]],
  ["有时候我也会想，在柜台微笑的那个人，跟在擂台上大喊的那个人，哪一个才是我呢",[["慢慢一起找答案吧",2,"……好，我还不知道答案，不过问了经理之后，心里轻了一点点"],["两个都是你",1,"……也许是吧"],["想太多了吧",0,"……对不起"]]]]},
 tabtim:{id:"ttx_enough",need:G=>rdIn(G,"tabtim")&&rdWk(G,"tabtim")>=3&&rdB(G,"tabtim")>=40&&!!(G.seen&&G.seen.ttx_hint),x:[
  ["经理，当上地区冠军了，还是觉得自己很逊，这样正常吗？",[["很正常，厉害的人常常这么想",2,"……是吗？我还以为只有我怪怪的"],["哪里逊了？",1,"左踢慢半拍，刺拳太轻，脚步像水牛犁田，人家有一张清单哦，哈哈"],["你明明很厉害",0,"哈哈，你说话好像我妈"]]],
  ["伊善比我强却没来参赛的，还有好几十个，宁哥说，地区腰带也不过就是地区腰带",[["他说错了",1,"……我知道，可是每次我赢，那句话就会在脑袋里响"],["那你想走到哪里？",2,"全国！我要让全国都知道橘猫踢是什么样子！"],["别听他的",0,"哈哈，已经听进去啦"]]],
  ["不过，不可以跟别人说哦，大家都以为塔婷从来没有烦恼",[["我答应你",2,"……谢谢啦，这间拳馆里，只有经理知道"],["为什么要藏着？",1,"因为我是负责让大家笑的人啊，我一烦恼，长桌就会安静下来"],["有烦恼就说出来",1,"……我不是说了吗，哈哈"]]]]},
 alicia:{id:"alx_choose",need:G=>rdIn(G,"alicia")&&rdWk(G,"alicia")>=3&&rdB(G,"alicia")>=40&&!!(G.seen&&G.seen.alx_hint),x:[
  ["你知道吗？每次访问都会有同一个问题：“如果要在乐队和泰拳之间选一个，你会选什么？”",[["你怎么回？",2,"我说不选，结果标题每次都写“艾丽西亚还没决定”"],["被问过几次？",1,"六十一次，我数过"],["随便选一个就好了",0,"…That's exactly what they say."]]],
  ["没有人会问喜欢做菜的歌手要选哪一个，可是换成打拳的女生，大家就急着要你选",[["因为你两样都做得太好了",2,"……哈，这个回答很新鲜，我记下来，下次访问用"],["真的不公平",1,"Not fair at all. 不过，我会让它变得一点都不奇怪"],["可能是担心你的身体",1,"有些人是，我知道"]]],
  ["有时候唱完已经凌晨一点，早上五点又要起来练拳，我也偷偷想过，如果只有一样，应该会轻松一点",[["想一想，不代表认输",2,"……谢谢你，我还怕光是这么想，就等于放弃了"],["那你想留下哪一个？",0,"……不是，我不是想只留一个，只是累了"],["累了就跟我说",2,"Deal. 不过，凌晨一点你也要接电话哦"]]]]},
 chaba:{id:"cbx_friends",need:G=>rdIn(G,"chaba")&&rdWk(G,"chaba")>=3&&rdB(G,"chaba")>=40&&!!(G.seen&&G.seen.cbx_hint),x:[
  ["……卡拉OK，要怎么唱",[["选好歌，看着屏幕跟着唱",1,"……就这样，不难嘛"],["没去过吗？",2,"……没有"],["为什么问这个？",1,"……没什么"]]],
  ["小时候四点起床，跟爸爸出海，回来练拳，傍晚再练，学校的同学星期五都去逛市集，我从来没去过",[["没有人约你吗？",2,"……只约过一次，我说没空，之后就没有人再约了"],["你的生活好辛苦",1,"……不辛苦，习惯了"],["市集也就是市集而已",0,"……嗯"]]],
  ["今天茉莉在哭，我问她哭什么，她哭得更凶……我又说错话了，对吧？",[["没有错，不过可以试试问“你还好吗？”",2,"……你还好吗？ ……记住了"],["茉莉大概比较想要一个抱抱",2,"……抱抱，我不太会，三秒够吗？"],["算了，别在意",0,"……嗯"]]]]}};

/* ---------- scenes ---------- */
const RD_EV=[
/* ===== Baibua ===== */
 {id:"bbx_hint",look:"fight",bg:"gym",pri:22,when:G=>rdIn(G,"baibua")&&rdWk(G,"baibua")>=2&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"星期四下午的对练，台上是拜布和卡蒂，卡蒂有一脚踢空了"},
  {n:"baibua",f:"angry",t:"来啊！就这样吗！再来一下！"},
  {n:"nar",t:"那声音大到正在打沙袋的孩子们同时转过头来，拜布又踏进一步，肘击差一点就擦过卡蒂的下巴"},
  {n:"nar",t:"回合铃响，拜布钻出围绳，立刻向卡蒂低头"},
  {n:"baibua",f:"flustered",t:"对不起，对不起，痛不痛，要不要冰水，我去拿来"},
  {n:"kati",f:"surprised",t:"等一下，刚才那个是谁啊"},
  {n:"baibua",f:"happy",t:"是我啊……大概吧"},
  {n:"nar",t:"拜布轻轻笑了笑，走去拿水，可是握着杯子的手还在抖"}]},
 {id:"bbx_two",look:"casual",bg:"night",pri:22,when:G=>rdIn(G,"baibua")&&rdWk(G,"baibua")>=6&&rdB(G,"baibua")>=50&&!!(G.seen&&G.seen.bbx_hint)&&rdChatSeenAny(G,"baibua","bbx_smile")&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"拜布最近一场比赛的影片出现在动态上，她对着对手大喊的那一刻，被剪下来反复播放"},
  {n:"nar",t:"最热门的留言是“跟男生一样粗鲁，一点都不可爱”，第二则是“台上台下两个人，装的吧”"},
  {n:"nar",t:"那天晚上，拜布的妈妈打电话来，你经过房间时，听见扩音里的声音"},
  {n:"nar",t:"“水疗馆的客人看到影片，问是不是站在柜台的那个拜布，妈妈说是……下了擂台，就要变回原来的拜布哦”"},
  {n:"baibua",f:"happy",l:"casual",t:"好的，妈妈，我知道"},
  {n:"nar",t:"晚上十点，更衣室的灯还亮着，你看见拜布站在镜子前，先是水疗馆柜台的笑脸，再换成擂台上的表情，来回切换"},
  {n:"baibua",f:"surprised",l:"casual",t:"……经理，我没有在做什么奇怪的事哦"},
  {n:"baibua",f:"pout",l:"casual",t:"我只是……想看看，哪一张脸才是真正的我"},
  {n:"baibua",f:"pout",l:"casual",t:"在擂台上我可以大喊，谁都不怕，下了台我跟每个人道歉，对每个人微笑，大家喜欢微笑的拜布，可是微笑的拜布，好累"},
  {n:"baibua",f:"pout",l:"casual",t:"如果大喊的那个才是真正的我，那我就不是妈妈想要的那种好女孩了，对吧"},
  {n:"nar",t:"拜布看着镜子，没有笑",choice:[
   {t:"不用急着找出哪个才是真的，在这间拳馆，你不必为了讨好谁而笑，不想笑，就不用笑",fx:G=>{add(G,"baibua","bond",4);add(G,"baibua","trust",4);rdSet(G,"bbFree",1);},then:[
    {n:"baibua",f:"surprised",l:"casual",t:"……不笑，也可以吗"},
    {n:"nar",t:"拜布试着对镜子摆出没有表情的脸，不是接待员，也不是拳手，只是一个困了的女孩"},
    {n:"baibua",f:"happy",l:"casual",t:"……我不笑的脸，也没有很可怕嘛"},
    {n:"nar",t:"然后她笑了出来，比你听过的每一次都大声，也没有遮住嘴巴"},
    {n:"baibua",f:"happy",l:"casual",t:"明天，我要试试看不先道歉，如果没有做错事的话……先试一天就好"}]},
   {t:"下了擂台，就做原来那个可爱的拜布吧，大家都喜欢那样",fx:G=>{add(G,"baibua","bond",1);add(G,"baibua","morale",-2);rdSet(G,"bbMaskCold",1);},then:[
    {n:"baibua",f:"happy",l:"casual",t:"好的，经理说的话跟妈妈一样呢，我会那样做的"},
    {n:"nar",t:"拜布对你笑了笑，跟水疗馆柜台的笑容一模一样，然后关掉更衣室的灯"}]}]}]},
 {id:"bbx_two2",look:"casual",bg:"camp",pri:2,when:G=>rdIn(G,"baibua")&&rdFl(G,"bbMaskCold")&&pairAfter(G,"bbx_two",4),steps:[rdMk,
  {n:"nar",t:"送货员把拳套箱子丢在门口，箱子破了，拜布赶紧跑去收拾，明明是对方丢的，她还笑着跟他道歉"},
  {n:"nar",t:"那天深夜，你听见沙袋声响个不停，拜布一个人在踢，踢到沙袋的铁链都在抖，然后停下来，向沙袋低头"},
  {n:"baibua",f:"pout",l:"casual",t:"……对不起"},
  {n:"nar",t:"她在跟沙袋道歉",choice:[
   {t:"那天是我说错了，在这间拳馆，不用对谁笑，没有做错，就不用跟谁道歉",fx:G=>{rdSet(G,"bbMaskCold",0);rdSet(G,"bbFree",1);add(G,"baibua","bond",3);},then:[
    {n:"baibua",f:"surprised",l:"casual",t:"……经理还记得吗？"},
    {n:"baibua",f:"happy",l:"casual",t:"那明天送货员要是再丢箱子，我就跟他说“请好好放下”……不笑"}]},
   {t:"踢得很好，该去睡了",fx:G=>{add(G,"baibua","bond",1);},then:[{n:"baibua",f:"happy",l:"casual",t:"好，晚安"},{n:"nar",t:"她对你笑了笑，又对沙袋笑了笑"}]}]}]},

/* ===== Tabtim ===== */
 {id:"ttx_hint",look:"casual",bg:"night",pri:22,when:G=>rdIn(G,"tabtim")&&rdWk(G,"tabtim")>=2&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"赢了比赛的晚上，长桌吵得是整个月之最，塔婷笑得比谁都大声，举着红色汽水跟每个人碰了两轮杯"},
  {n:"nar",t:"晚上十一点，你经过看带室，灯还亮着，塔婷用四分之一的速度看自己的比赛，停在某一脚踢上"},
  {n:"tabtim",f:"surprised",l:"casual",t:"啊，经理！我没在做什么啦，随便看看"},
  {n:"tabtim",f:"happy",l:"casual",t:"赢了嘛，哈哈……可是这一脚慢了半拍，要是对手再厉害一点，早就被反击打倒了"},
  {n:"nar",t:"她比平常更快关掉屏幕，用笑声盖过去，走回长桌"}]},
 {id:"ttx_enough",look:"casual",bg:"gym_night",pri:22,when:G=>rdIn(G,"tabtim")&&rdWk(G,"tabtim")>=6&&rdB(G,"tabtim")>=50&&!!(G.seen&&G.seen.ttx_hint)&&rdChatSeenAny(G,"tabtim","ttx_enough")&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"知名女子泰拳专页公布了今年全国女拳手排名，塔婷排第九"},
  {n:"tabtim",f:"happy",l:"casual",t:"第九名！哈哈，比想的好耶，我还以为进不了前十！"},
  {n:"nar",t:"整张长桌都在拍手，塔婷大声笑了笑，然后说要早点去睡"},
  {n:"nar",t:"凌晨四点，你被一下一下的踢靶声吵醒，塔婷一个人踢着挂在柱子上的靶，手带的指节处渗着血迹"},
  {n:"tabtim",f:"surprised",l:"casual",t:"……经理，怎么醒了，快去睡啦，我只是多练一下下"},
  {n:"nar",t:"她笑了，可是那笑意没有到眼睛里"},
  {n:"tabtim",f:"sad",l:"casual",t:"……第九名，就表示有八个人比我强，宁哥传讯息来说“才第九名啊”"},
  {n:"tabtim",f:"sad",l:"casual",t:"我每次输都笑，经理，因为不笑的话，我就会哭，大家都以为塔婷从来不烦恼"},
  {n:"tabtim",f:"sad",l:"casual",t:"我还不够，我想走到全国，可是越练，就越看见自己还差那么远"},
  {n:"nar",t:"手带上又渗出一处血",choice:[
   {t:"你已经很强了，而且还能更强，这两件事同时都是真的，我们一起走到全国，不过要用不伤害自己的方式",fx:G=>{add(G,"tabtim","bond",4);add(G,"tabtim","trust",4);rdSet(G,"ttGoal",1);},then:[
    {n:"tabtim",f:"surprised",l:"casual",t:"……已经很强，跟还能更强，可以同时存在吗？"},
    {n:"nar",t:"你帮她拆开手带，塔婷坐在擂台地上，沉默了很久，然后眼泪流了下来，这次没有用笑声盖过去"},
    {n:"tabtim",f:"happy",l:"casual",t:"……哈，还是哭了，在经理面前，好丢脸"},
    {n:"nar",t:"那天早上，训练场前的白板上写着大大的字：“橘猫 → 全国”，下面一行小字：“星期天休息（经理的命令）”"}]},
   {t:"全国第九已经很厉害了，知足吧",fx:G=>{add(G,"tabtim","bond",1);add(G,"tabtim","morale",-2);rdSet(G,"ttEnoughCold",1);},then:[
    {n:"tabtim",f:"happy",l:"casual",t:"哈哈，对啊，很知足啦，去睡吧"},
    {n:"nar",t:"她笑得每个时机都刚刚好，可是那整个星期，训练场的灯每晚凌晨四点都亮着"}]}]}]},
 {id:"ttx_enough2",look:"casual",bg:"camp",pri:2,when:G=>rdIn(G,"tabtim")&&rdFl(G,"ttEnoughCold")&&pairAfter(G,"ttx_enough",4),steps:[rdMk,
  {n:"nar",t:"长桌晚餐，珐讲了那个每次都让塔婷笑到流眼泪的笑话，今天塔婷慢了两秒才笑"},
  {n:"fah",f:"pout",l:"casual",t:"塔婷！这可是珐最好笑的笑话耶！"},
  {n:"tabtim",f:"happy",l:"casual",t:"哈哈，好笑好笑"},
  {n:"nar",t:"晚餐后，你看见她的指节上贴了三片新的创可贴",choice:[
   {t:"那天是我说错了，你已经很强，也还能更强，我们一起去全国，不过星期天要休息",fx:G=>{rdSet(G,"ttEnoughCold",0);rdSet(G,"ttGoal",1);add(G,"tabtim","bond",3);},then:[
    {n:"tabtim",f:"surprised",l:"casual",t:"……你还记得啊"},
    {n:"tabtim",f:"happy",l:"casual",t:"那我可以写在白板上吗？“橘猫 → 全国”，写大大的，让大家都看到，这样就不用再偷偷凌晨四点练了"}]},
   {t:"手怎么了？",fx:G=>{add(G,"tabtim","bond",1);},then:[{n:"tabtim",f:"happy",l:"casual",t:"跑步跌倒啦，哈哈，真是笨手笨脚"}]}]}]},

/* ===== Alicia ===== */
 {id:"alx_hint",look:"casual",bg:"camp",pri:22,when:G=>rdIn(G,"alicia")&&rdWk(G,"alicia")>=2&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"艾丽西亚在拳馆前接受电台电话访问，英语夹着泰语回答，配合节奏漂亮地笑着"},
  {n:"alicia",f:"happy",l:"casual",t:"……我不选，两样都是我的梦想，谢谢你们邀请我"},
  {n:"nar",t:"挂断电话后，她打开手机备忘录，在她把屏幕转开之前，你看见最上面一行：“被要求做选择的次数：60”，她删掉零，改成一"},
  {n:"alicia",f:"flustered",l:"casual",t:"……你没看见，对吧？ Good."}]},
 {id:"alx_both",look:"casual",bg:"gym",pri:22,when:G=>rdIn(G,"alicia")&&rdWk(G,"alicia")>=6&&rdB(G,"alicia")>=50&&!!(G.seen&&G.seen.alx_hint)&&rdChatSeenAny(G,"alicia","alx_choose")&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"清晨五点，唱片公司的面包车停在拳馆门口，艾丽西亚顶着舞台妆下车，脸颊上还沾着亮粉，直接走去缠手带"},
  {n:"alicia",f:"happy",l:"casual",t:"Morning. 演唱会一点结束，在车上睡了三小时，够了，今天练踢腿"},
  {n:"nar",t:"她只缠好一只手，就坐在长椅上睡着了，另一卷手带滚到地上"},
  {n:"nar",t:"早上七点，丹师傅走过来看见，替她盖上毛巾，小声对你说：“身体只有一个啊”，然后去打开训练场的灯"},
  {n:"alicia",f:"surprised",l:"casual",t:"……几点了？七点！？我错过早上的练习了"},
  {n:"alicia",f:"pout",l:"casual",t:"丹师傅说的吧，身体只有一个，大家都这么说，节目导演也说过，妈妈也说过一次"},
  {n:"alicia",f:"pout",l:"casual",t:"我累了，好累……可是如果我停掉哪一个，那些叫我选的人就会说“你看吧”，那我就输给他们了"},
  {n:"alicia",f:"sad",l:"casual",t:"我不想选，乐队跟泰拳我都爱，I love both. 为什么同时爱两样东西，会这么累"},
  {n:"nar",t:"脸颊上的亮粉被眼泪晕开了",choice:[
   {t:"你不用向那些人证明什么，因为喜欢，所以两样都做，这样就够了，累的时候可以休息，休息不代表输给任何人",fx:G=>{add(G,"alicia","bond",4);add(G,"alicia","trust",4);rdSet(G,"alBoth",1);},then:[
    {n:"alicia",f:"surprised",l:"casual",t:"……休息，不代表输"},
    {n:"alicia",f:"happy",l:"casual",t:"你是第一个没有叫我选，而是叫我休息的人……明明这才是最简单的答案呢"},
    {n:"nar",t:"那天上午，艾丽西亚和你一起排行程表，有演唱会的星期，练轻一点但不中断，下一周再加重"},
    {n:"alicia",f:"happy",l:"casual",t:"练一半不是放弃，It's a plan. 第六十二次访问，我就这么回答"}]},
   {t:"既然这么累，要不要试着选一边？",fx:G=>{add(G,"alicia","bond",1);add(G,"alicia","morale",-3);rdSet(G,"alChooseCold",1);},then:[
    {n:"alicia",f:"sad",l:"casual",t:"……你说的话，也跟大家一样"},
    {n:"nar",t:"艾丽西亚把另一只手的手带缠完，没再说一句话，走进训练场，脸上的亮粉沾了一整天"}]}]}]},
 {id:"alx_both2",look:"casual",bg:"night",pri:2,when:G=>rdIn(G,"alicia")&&rdFl(G,"alChooseCold")&&pairAfter(G,"alx_both",4),steps:[rdMk,
  {n:"nar",t:"凌晨一点，你的电话响了，是艾丽西亚从演唱会后台打来的"},
  {n:"alicia",f:"sad",l:"casual",t:"……抱歉这么晚打来，今天唱完歌，我突然想到明天五点要练拳，然后，我不想再问任何人该选哪一个了"},
  {n:"alicia",f:"sad",l:"casual",t:"那天你叫我选，我很生气……可是我还是打给你了，很好笑吧"},
  {n:"nar",t:"她身后传来拆舞台的声音",choice:[
   {t:"那天是我说错了，你不用选，明天五点不用来，先休息，然后我们一起排行程表",fx:G=>{rdSet(G,"alChooseCold",0);rdSet(G,"alBoth",1);add(G,"alicia","bond",3);},then:[
    {n:"alicia",f:"happy",l:"casual",t:"……可以睡到八点吗？"},
    {n:"alicia",f:"happy",l:"casual",t:"Deal. 不过行程表要做漂亮一点哦，我要贴在两边的休息室"}]},
   {t:"先去睡吧，明天再说",fx:G=>{add(G,"alicia","bond",1);},then:[{n:"alicia",f:"happy",l:"casual",t:"……好，Good night."}]}]}]},

/* ===== Chaba ===== */
 {id:"cbx_hint",look:"casual",bg:"camp",pri:22,when:G=>rdIn(G,"chaba")&&rdWk(G,"chaba")>=2&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"星期五傍晚，女孩们约好去市场后面唱卡拉OK，拳馆门口吵吵闹闹的"},
  {n:"nar",t:"查芭坐在附近的长椅上折手带，同一条，已经折第三次了"},
  {n:"nar",t:"没有人约她，不是不想约，而是大家都以为查芭不喜欢这种事"},
  {n:"nar",t:"车子开走了，查芭看着拳馆大门看了很久，然后低头折起同一条手带，第四次"},
  {n:"chaba",f:"happy",l:"casual",t:"……没什么"}]},
 {id:"cbx_alone",look:"casual",bg:"river_night",pri:22,when:G=>rdIn(G,"chaba")&&rdWk(G,"chaba")>=6&&rdB(G,"chaba")>=50&&!!(G.seen&&G.seen.cbx_hint)&&rdChatSeenAny(G,"chaba","cbx_friends")&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"茉莉在庙会比赛点数输了，坐在后台哭，大家围着她安慰"},
  {n:"chaba",f:"happy",l:"casual",t:"会输是因为防守掉了，第三回合掉了十二次"},
  {n:"nar",t:"大家都安静了，茉莉哭得更厉害，查芭环顾四周，不明白为什么，就走开了"},
  {n:"nar",t:"晚上八点，女孩们为了让茉莉打起精神去逛夜市，没有人叫查芭"},
  {n:"nar",t:"你在拳馆后面的水边找到查芭，她一个人坐着修一台没有人再用的旧电扇"},
  {n:"chaba",f:"happy",l:"casual",t:"……我说的是实话，为什么大家都不说话了"},
  {n:"chaba",f:"pout",l:"casual",t:"我不懂别人的感受，每次都是说出口才知道说错……然后就一个人了"},
  {n:"chaba",f:"pout",l:"casual",t:"小时候只有船和泰拳，没有跟朋友逛过夜市，也没有去过卡拉OK"},
  {n:"chaba",f:"pout",l:"casual",t:"……我想去一次，像普通人一样"},
  {n:"nar",t:"她手里的螺丝刀停了下来",choice:[
   {t:"我们去夜市吧，现在就去，路上我会告诉你别人是怎么想的，然后你自己去跟茉莉说对不起",fx:G=>{add(G,"chaba","bond",4);add(G,"chaba","trust",4);rdSet(G,"cbFriend",1);},then:[
    {n:"chaba",f:"surprised",l:"casual",t:"……现在"},
    {n:"nar",bg:"night_north",t:"夜市人挤人，查芭紧紧走在你旁边，一路上你解释，输了哭的人，不想听为什么会输，只是想知道，有人在身边"},
    {n:"chaba",f:"happy",l:"casual",t:"……记住了"},
    {n:"nar",t:"在烤丸子摊遇到女孩们，查芭直直走向茉莉"},
    {n:"chaba",f:"pout",l:"casual",t:"……对不起，我说得太重了，茉莉打得很好，第一回合特别好"},
    {n:"mali",f:"surprised",l:"casual",t:"……查芭姐"},
    {n:"nar",t:"茉莉抱住查芭，查芭僵在原地"},
    {n:"chaba",f:"flustered",l:"casual",t:"……三秒……五秒也可以"},
    {n:"nar",t:"那晚查芭把没试过的摊子全试了一遍，提着五袋点心，回拳馆前就吃光了两袋"}]},
   {t:"你说的没有错啊，是别人太敏感了",fx:G=>{add(G,"chaba","bond",1);add(G,"chaba","morale",-2);rdSet(G,"cbAloneCold",1);},then:[
    {n:"chaba",f:"happy",l:"casual",t:"……嗯"},
    {n:"nar",t:"查芭把电扇修好了，它会转，可是没有人用，隔周，她坐在长桌的末端，又更远了一个位子"}]}]}]},
 {id:"cbx_alone2",look:"casual",bg:"camp",pri:2,when:G=>rdIn(G,"chaba")&&rdFl(G,"cbAloneCold")&&pairAfter(G,"cbx_alone",4),steps:[rdMk,
  {n:"nar",t:"大家从卡拉OK回来，在车上还大声唱个不停，查芭照例站着等着替大家开拳馆大门"},
  {n:"nar",t:"茉莉递给查芭一支卡拉OK的小荧光棒：“买给你的伴手礼～”，查芭接过来，却不知道该说什么"},
  {n:"chaba",f:"pout",l:"casual",t:"……经理，那天你说是别人太敏感，可是茉莉买东西给我，我该说什么"},
  {n:"nar",t:"查芭看着手里的荧光棒",choice:[
   {t:"那天是我说错了，试试看说“谢谢，下次我可以一起去吗”",fx:G=>{rdSet(G,"cbAloneCold",0);rdSet(G,"cbFriend",1);add(G,"chaba","bond",3);},then:[
    {n:"chaba",f:"flustered",l:"casual",t:"……茉莉，谢谢，下次，我可以一起去吗？"},
    {n:"mali",f:"happy",l:"casual",t:"当然可以啊，查芭姐！就下星期五！"},
    {n:"chaba",f:"happy",l:"casual",t:"……下星期五，记下来了"}]},
   {t:"说谢谢就好",fx:G=>{add(G,"chaba","bond",1);},then:[{n:"chaba",f:"happy",l:"casual",t:"……谢啦"},{n:"nar",t:"茉莉笑了笑，走进房间，查芭还拿着荧光棒，在门口站了好一会儿"}]}]}]}];

const rdChatSeenAny=rdChatSeen;

/* ---------- camp talk once resolved ---------- */
const RD_TALK=[
 {need:G=>rdFl(G,"bbFree")&&rdIn(G,"baibua"),sk:[["baibua","请好好放下"],["k","拜布没有笑！"],["baibua","今天不想笑……不过咖喱面很好吃，就笑了一下下"]]},
 {need:G=>rdFl(G,"bbFree")&&rdIn(G,"baibua"),sk:[["k","拜布今天只道歉了三次！我数的！"],["baibua","那三次，我是真的做错了"]]},
 {need:G=>rdFl(G,"ttGoal")&&rdIn(G,"tabtim"),sk:[["tabtim","今天练习输给珀洛伊，我不用笑混过去，再来一次！"],["p","……来吧"]]},
 {need:G=>rdFl(G,"ttGoal")&&rdIn(G,"tabtim"),sk:[["tabtim","（在白板上的“橘猫 → 全国”旁边，又画了一条线）"],["tabtim","星期天休息哦，经理的命令！"]]},
 {need:G=>rdFl(G,"alBoth")&&rdIn(G,"alicia"),sk:[["alicia","这周有演唱会，练轻一点，It's a plan."],["r","她的行程表，比我的还准"]]},
 {need:G=>rdFl(G,"alBoth")&&rdIn(G,"alicia"),sk:[["alicia","（一边哼着Sportygal的歌，一边打靶）"]]},
 {need:G=>rdFl(G,"cbFriend")&&rdIn(G,"chaba"),sk:[["chaba","……茉莉，今天感觉怎么样？"],["m","查芭姐竟然问我了！很好哦～！超级好！"]]},
 {need:G=>rdFl(G,"cbFriend")&&rdIn(G,"chaba"),sk:[["tabtim","查芭三十八分！哈哈"],["chaba","……再来一首"]]}];

/* ---------- Alicia's concert weeks ---------- */
const AL_GIG_PLACE=["华富里","曼谷","孔敬","合艾","清迈","芭提雅"];
const alGigS=G=>(G.alGig=G.alGig||{n:0,next:null,ann:null});
const alGigShare=G=>Math.min(40000,20000+2000*alGigS(G).n);
function alGigOn(G){return rdIn(G,"alicia");}
function alGigBooked(G,abs){return (G.bookings||[]).some(b=>(b.a==="alicia"||b.b==="alicia")&&absWeek(G)+(b.week-G.week)===abs);}
function alGigPlan(G,rng){const S=alGigS(G),now=absWeek(G);S.next=now+4+Math.floor((rng?rng():Math.random())*3);while(alGigBooked(G,S.next))S.next++;}
/* fights can't be booked for her in a concert week (acceptOffer asks) */
function alGigBlock(G,id,week){if(id!=="alicia"||!G.alGig||G.alGig.next==null)return null;return absWeek(G)+(week-G.week)===G.alGig.next?"艾丽西亚那周有Sportygal的演唱会，不能接比赛":null;}
/* runs after the week's training (engine.weekTrain) */
function alGigWeek(G,rng){if(!alGigOn(G))return;const S=alGigS(G),now=absWeek(G),f=G.F.alicia;
  if(S.next==null||S.next<now){alGigPlan(G,rng);return;}
  if(S.next===now){const both=rdFl(G,"alBoth"),mul=both?.6:.5;
    for(const k in (f.gains||{})){const cut=f.gains[k]*(1-mul);f.a[k]=Math.max(0,f.a[k]-cut);f.gains[k]-=cut;}
    f.fatigue=Math.min(100,(f.fatigue||0)+(both?6:12));const sh=alGigShare(G);G.cash+=sh;G.rep=Math.round(((G.rep||0)+.1)*100)/100;S.n++;
    (G.log=G.log||[]).push(`♪ 艾丽西亚在Sportygal演唱会演出：${AL_GIG_PLACE[(S.n-1)%AL_GIG_PLACE.length]} 拳馆分成 ฿${sh.toLocaleString()}${both?" · 按排好的行程轻度练习":" · 只能练一半，疲劳增加"}`);
    alGigPlan(G,rng);return;}
  if(S.next-now===2&&S.ann!==S.next){while(alGigBooked(G,S.next))S.next++;if(S.next-now!==2)return;S.ann=S.next;(G.pops=G.pops||[]).push({id:"al_gig",k:"al_gig",at:S.next});}}
const alGigWkLabel=(G,abs)=>{let w=G.week+(abs-absWeek(G));while(w>52)w-=52;return w;};
if(typeof POP_DYN!=="undefined")POP_DYN.al_gig=(G,q)=>{const f=G.F.alicia;if(!f)return null;const S=alGigS(G),both=rdFl(G,"alBoth");
  return {ic:"♪",t:"艾丽西亚的演唱会行程",d:`艾丽西亚的Sportygal演唱会：${AL_GIG_PLACE[S.n%AL_GIG_PLACE.length]}，第${alGigWkLabel(G,q.at)}周  · 那周不能替她接比赛 ${both?"按排好的行程轻度练习":"只能练一半，疲劳增加"}`,
    res:`拳馆分成 ฿${alGigShare(G).toLocaleString()}`,faces:[f]};};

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
const rlBond=(c,n)=>({inject:G=>{add(G,c,"bond",n);return [rlN(`亲密度：${G.F[c].name} +${n}`)];}});
const rlInC=c=>G=>rlOk(G,c);

const RL_CHATS={
 baibua:[
  {id:"bbl_khaosoi",x:[["阿丹姨的咖喱面还会放水煮蛋，我们家的没有放",[["比较喜欢哪一种？",2,"……跟经理一起吃的那种"],["要不要点你家那种做法？",1,"阿丹姨说可以做，不过要加十铢"],["水煮蛋也不错啊",1,"好"]]],["小时候每逢佛日，妈妈都会把咖喱面装进提盒，送去爸爸的拳馆",[["想家了吗？",2,"……好想念哦，不过在这里，也有人陪我吃饭了"],["你妈妈真好",1,"她很好，那个提盒还在家里呢"],["远吗？",0,"不远啦，都在同一个城市"]]],["下次放假，我照妈妈的做法煮咖喱面给你吃",[["等不及了",2,"……不好吃的话，要老实说哦"],["我帮忙切菜好吗？",2,"好啊，你切红葱头厉害吗？"],["不用特地做啦",0,"……不辛苦的"]]]]},
  {id:"bbl_weave",x:[["我会织布哦，奶奶从七岁就开始教我",[["你还会织布？",1,"是提花裙边的花纹，很慢，一条要三个月"],["你的手又会打拳又会织布",2,"……是同一双手呢，打完拳要先休息再织，不然线会松掉"],["为什么不用买的？",0,"自己织的才有心意呀"]]],["我最喜欢的是那伽花纹，奶奶说，它会保护穿的人",[["可以织一条给我吗？",2,"……已经在织了，不过，还不告诉你是给谁的"],["花纹好美",1,"很美，可是很难"],["那伽？有点可怕耶",0,"不可怕，它很温柔"]]],["织布时手如果会抖，就表示心还没静下来",[["今天手稳吗？",2,"……很稳，从经理坐到旁边开始"],["先休息一下也可以",1,"我休息"],["多练习就会好了",0,"……好"]]]]},
  {id:"bbl_loud",x:[["今天我又在擂台上大喊了，不过下台之后，没有跟任何人道歉",[["好厉害",2,"……感觉怪怪的，可是很轻松"],["有人说什么吗？",1,"卡蒂说我很帅"],["你喊了什么？",0,"“再来一下！”"]]],["我还不知道哪一个才是我，不过现在不急了",[["完全不用急",2,"……好，慢慢陪我一起找哦"],["两种我都喜欢",1,"……连大喊的我，也喜欢吗"],["这很重要吗？",0,"对我来说很重要"]]],["明天如果我板着脸，不要吓到哦，只是想睡而已",[["好，可以板着脸",2,"……谢谢你，从来没有人准许过我"],["快去睡吧",1,"我去睡了"],["还是笑着比较好",0,"……好"]]]]},
  {id:"bbl_dad",x:[["爸爸可以走更远了，今天绕莲花池走了三圈",[["太好了呢",2,"……妈妈传影片来的时候，我哭了"],["你爸爸好很多了",1,"他按时吃药，妈妈盯着呢"],["还要多久才会好？",0,"不知道呢"]]],["爸爸问，这间拳馆有没有好好照顾我",[["你怎么回答？",2,"我说很好，好到都不想回家了……这句没有跟爸爸说"],["我会全力照顾你",2,"……我会跟爸爸说的"],["你爸爸很担心你",1,"他每天都担心"]]],["改天可以跟我一起去看爸爸吗？",[["我当然去",2,"……爸爸会教经理怎么架防守哦，要先有心理准备"],["你爸爸会说什么吗？",1,"他会问很多问题"],["有空的话",0,"……好"]]]]},
  {id:"bbl_kati",x:[["卡蒂在教我大声说话，要我对全馆喊“吃晚饭了！”",[["做到了吗？",1,"第四次才做到，丹师傅吓了一跳"],["卡蒂是个好老师",2,"是啊，不过我也教卡蒂按摩脖子，卡蒂按得有点太用力"],["别喊得太大声哦",0,"……好"]]],["我们是他绍流的同门姐妹，可是一点都不像",[["哪里不一样？",2,"卡蒂用心在打，我是用不肯认输的害怕在打"],["不过你们很要好",1,"很要好，卡蒂常常睡在我房间"],["那就好",0,"好"]]],["卡蒂偷偷问我，是不是喜欢经理",[["你怎么回答？",2,"……我说是秘密，可是话还没说，脸就先红了"],["卡蒂很爱打听耶",1,"拳馆的事，卡蒂全都知道"],["不回答也可以啊",0,"……我没有回答"]]]]},
  {id:"bbl_spa",x:[["妈妈寄了水疗馆特调的按摩油来给全馆",[["替我谢谢你妈妈",1,"妈妈交代说，要让经理先用"],["可以帮我按摩吗？",2,"……好啊，不过不准喊痛"],["好香",1,"是香茅跟泰国姜"]]],["在水疗馆我不能帮客人按摩，因为要站着迎宾，不过在家里，我按得最好哦",[["真可惜",2,"……在这里，我可以帮我想按摩的人按摩了"],["为什么不跟妈妈说？",1,"说过了，妈妈说我的脸比手更值钱"],["接待也很重要",0,"……好"]]],["如果有一天我在拳馆开一间按摩室，会有人来吗？",[["一定有，第一个我来预约",2,"……那就算预约了哦，我记下来"],["所有拳手都得来",1,"丹师傅也要来，他的膝盖好硬"],["试试看啊",1,"试试看嘛"]]]]},
  {id:"bbl_rain",x:[["雨下得好大，我喜欢听雨打在铁皮屋顶上的声音",[["一起听吧",2,"……好，坐这里吧"],["为什么喜欢？",1,"因为很大声，没有人听得到我唱歌"],["每次下雨全馆都湿透",0,"……好"]]],["我唱奶奶教我的北部歌，是摇篮曲",[["可以唱给我听吗？",2,"……等雨再大一点"],["奶奶唱得好听吗？",1,"很好听，我唱得比奶奶还走音"],["我一定听不懂",0,"没关系的"]]],["……雨变大了，我要唱了哦，不准笑",[["不笑，很好听",2,"……真的好听吗？"],["再唱一首",2,"就再一首哦，雨快停了"],["有点小声",0,"是雨太大声了"]]]]},
  {id:"bbl_tough",x:[["今天有人说我看起来很柔弱，不像会打泰拳",[["他不认识你",2,"……是啊，而且我也没有跟他道歉"],["你怎么回？",1,"我说“要不要一起练习？”他就跑掉了"],["别在意啦",1,"我已经不在意了"]]],["池里的莲花看起来纤细，根却很长哦，奶奶说的",[["就跟你一样",2,"……经理说话跟奶奶一模一样呢"],["奶奶真聪明",1,"奶奶是我们家最聪明的"],["莲花就是莲花啊",0,"……好"]]],["如果我倒下，会慢慢站起来，不过每次都会站起来",[["我每次都会等你",2,"……谢谢你"],["最好还是不要倒下",1,"……偶尔倒下也没关系"],["快一点站起来比较好",0,"要慢慢来"]]]]},
  {id:"bbl_star",x:[["山上的星星，比在拳馆看得更清楚哦",[["想上山吗？",2,"……去吧，下次放假"],["这里也很美啊",1,"很美，因为有人陪我坐着看"],["看不太清楚耶",0,"……城市的灯太多了"]]],["小时候我躺在爸爸拳馆的屋顶上，跟爸爸一起数星星",[["数到几颗？",1,"数到一百多颗，每次都睡着"],["想跟我一起数吗？",2,"……一起数吧，如果我睡着了，不可以叫醒我哦"],["屋顶很危险哦",0,"爸爸会抓着我"]]],["那颗最亮，我已经许过愿了",[["许了什么愿？",2,"……不能说，不过，跟坐在旁边的人有关"],["希望会赢吗？",1,"不是啦"],["星星才不会实现愿望呢",0,"……会的"]]]]},
  {id:"bbl_after",need:G=>typeof rgdL==="function"&&rgdL(G,"baibua"),x:[["……小莲，经理可以叫我小莲了哦",[["小莲",2,"……嗯，一听到，心就怦怦跳"],["害羞了？",1,"好害羞，不要取笑我啦"],["叫拜布也可以啊",0,"……小莲比较好"]]],["妈妈问，什么时候带对象回家",[["这个星期六",2,"……妈妈会亲自站着迎接哦，准备好接受水疗馆的笑容吧"],["你跟妈妈说了？",1,"妈妈自己猜到的"],["还没准备好",0,"……好"]]],["跟经理在一起，我不用当任何人",[["当小莲就够了",2,"……嗯，这个小莲，就是我"],["我也一样",2,"……那我们就一起做自己吧"],["那就好",0,"好"]]]]}],
 tabtim:[
  {id:"ttl_somtam",x:[["经理！我舂了螃蟹鱼露木瓜沙拉给全馆吃！",[["有多辣？",1,"十根辣椒，丹师傅吃得满头大汗，哈哈"],["我要最大盘的",2,"最大盘本来就是经理的，我帮你留着呢"],["我不吃发酵鱼",0,"哎哟！不吃发酵鱼哪算人啊！开玩笑的，我做泰式的给你"]]],["我妈妈在早市卖凉拌木瓜三十年了，我五岁就舂了人生第一臼",[["跟打拳很像嘛",2,"对！杵的节奏，就是拳头的节奏，所以我的拳才会重，哈哈"],["你妈妈好厉害",1,"超厉害，每天九点前就卖光"],["五岁就会了？",0,"舂到哭出来，辣到眼睛了"]]],["明天来帮我舂好不好？教你秘密配方",[["我当然去",2,"秘密就是，柠檬要最后才挤，不要跟别人说哦！"],["我不会做啦",1,"我教到你会为止，经理很聪明的"],["用买的比较好",0,"……感觉就不对了嘛"]]]]},
  {id:"ttl_brothers",x:[["碧哥传来他教村里孩子打拳的影片，他对孩子比对我还温柔，哈哈",[["羡慕吗？",1,"一点点！小时候我可是他的沙袋"],["他很以你为荣哦",2,"……他从来没说过，可是我的每场比赛，他都会贴影片"],["那就好",0,"很棒吧"]]],["宁哥传的讯息还是都很短：“好”“不好”“吃饭”",[["至少他还是会联络嘛",2,"对啊！那三句，我都能翻译出来了"],["话好少",1,"真的超少"],["不喜欢吗？",0,"我喜欢啦，只是希望他多打几个字"]]],["如果有一天三兄妹能站上同一个擂台，我大概铃响前就先哭了",[["想哭就哭吧",2,"……我不会用笑盖过去，约好了"],["一定会是很棒的比赛",1,"会是全世界最棒的"],["先别想那么远",0,"哈哈，已经想好了"]]]]},
  {id:"ttl_ranking",x:[["全国排名更新了，我升到第七了！",[["太厉害了！",2,"第七！还有六个人！我已经写在白板上了"],["升了两名呢",1,"三个月升两名，我算过了，再一年半就到第一！"],["排名不重要啦",0,"……对我来说很重要哦"]]],["不过这次我没有偷偷凌晨四点练哦，照经理说的，星期天休息",[["看吧，休息之后反而更进步",2,"……真的耶，我以前一直不相信"],["很好",1,"超好的！"],["偶尔偷偷练一下也可以",0,"不行，经理说过了"]]],["今晚我请全馆吃凉拌木瓜，庆祝第七名！",[["我来付钱",2,"不行！我请！经理等我拿第一再付"],["马上去",1,"走吧！"],["每升一名都请吗？",0,"每一名都请！哈哈"]]]]},
  {id:"ttl_fah",x:[["珐又找我比吃辣椒，这次我输了",[["怎么会输？",1,"珐事先偷喝牛奶！作弊！哈哈"],["你们两个感情真好",2,"真的是好姐妹，珐嘴硬，可是全馆最好心的就是她"],["别吃太多辣的",0,"我的胃是铁做的啦"]]],["珐说，我的笑声大到寺庙的狗都会叫",[["分手，确定吗",1,"真的！寺庙的狗每次都叫"],["我喜欢你的笑声",2,"……经理这样说，我都笑不出来了啦"],["小声一点也不错",0,"我不会小声啦"]]],["今晚珐约我一起去修车，我不会修，不过拿手电筒很厉害",[["去吧",1,"走吧！"],["拿手电筒也是帮忙",2,"对！手电筒最重要，珐自己说的"],["小心手哦",0,"有小心啦"]]]]},
  {id:"ttl_mor",x:[["我在训练场放莫兰，丹师傅叫我小声一点",[["放大声一点！",2,"丹师傅还跟着扭腰！我看到了哦，哈哈"],["什么歌？",1,"是兰推，节奏跟踢腿一样棒"],["小声一点也好",0,"……小声了啦"]]],["我爸爸芦笙吹得很好，小时候，他都会吹给我听哄我睡",[["你爸爸好温暖",2,"……爸爸从来没来看过我比赛，可是每晚都吹芦笙哄我睡"],["芦笙难吹吗？",1,"很难，我试过，吹不出声音"],["真是好朋友",1,"很可爱吧"]]],["如果有一天爸爸来看我比赛，我想请他在我上擂台时吹芦笙",[["我去邀请你爸爸",2,"……真的吗，经理？我要哭了哦"],["爸爸一定会来",1,"……希望是这样"],["用进场音乐放也可以啊",0,"那不一样啦"]]]]},
  {id:"ttl_kids",x:[["最小的弟弟考上大学了！第一学期的学费是我付的哦",[["你们两个都好棒",2,"……转帐的时候我哭了，哈哈，根本没办法用笑带过"],["骄傲吗？",1,"超骄傲的！"],["不会太贵吗？",0,"很贵，可是值得"]]],["弟弟说，长大要当医生，治好爸爸的背",[["你们家真好",2,"……所以我得继续打，打到弟弟毕业"],["医生啊，好厉害",1,"比我厉害多了"],["还要好久呢",0,"要六年哦"]]],["有时候我也想留点钱，买点东西给自己",[["买吧，你值得",2,"……新的跑鞋，我已经看了三个月了"],["一起来规划用钱吧",1,"经理帮我做张表好不好？"],["先省着吧",0,"……说的也是"]]]]},
  {id:"ttl_ploy",x:[["珀洛伊帮我拿靶三十分钟，一句抱怨都没有",[["珀洛伊真好心",1,"是安安静静的那种好"],["我们现在是朋友了",2,"……对啊，一开始我还酸她，现在却请她教我出拳"],["珀洛伊厉害吗？",0,"超厉害！天才！"]]],["珀洛伊说，不用比谁强，只要比昨天的自己强就好",[["珀洛伊说得对",2,"……这句话，我已经写在白板下面了"],["好像老师说的话",1,"珀洛伊没发现自己是老师呢"],["说起来简单",0,"对，做起来很难"]]],["明天我和珀洛伊要在拳馆开一堂踢腿课，教呵叻的孩子",[["好主意",2,"呵叻拳双流派！拳头跟踢腿！哈哈"],["有几个呵叻的孩子？",1,"两个，不过两个也算一堂课"],["别凶孩子哦",0,"不凶，珀洛伊替我凶"]]]]},
  {id:"ttl_night",x:[["十一点了还睡不着，明天的比赛让我好兴奋",[["要聊聊吗？",2,"聊啊！聊到想睡为止"],["睡吧",1,"……我试过了啦"],["试试看数羊",0,"已经数到三百只了"]]],["小时候比赛前一晚，妈妈会帮我按脚，按到我睡着",[["想妈妈吗？",2,"……好想她，打过电话，她已经睡了"],["我可以帮你按",2,"……真的吗？我会害羞啦"],["你妈妈真好",1,"她是最好心的人"]]],["想睡了，谢谢经理陪我聊天",[["晚安，一定会赢",2,"……输了我也不会用笑带过，不过我会赢！"],["该睡了",1,"晚安咯"],["明天爬得起来吗？",0,"爬得起来！"]]]]},
  {id:"ttl_cat",x:[["经理知道为什么大家叫我橘猫吗？",[["因为头发是橘色的吗？",1,"那是一部分！另一部分是因为小时候我爬上芒果树，下不来"],["因为你很可爱",2,"……经理，不要在我吃饭时说这种话，会噎到啦"],["不知道",0,"哈哈，改天再说给你听"]]],["是碧哥取的，后来全村都跟着叫",[["名字好可爱",2,"今年的竹火箭也叫橘猫哦！"],["你喜欢这个名字吗？",1,"一开始不喜欢，现在喜欢"],["不错啊",0,"很棒吧"]]],["经理可以叫我橘猫哦，不过只有我们两个的时候",[["橘猫",2,"……喵，哈哈，我不是故意的！"],["为什么只有两个人的时候？",1,"因为别人叫，我不会害羞啊"],["还是塔婷比较好",0,"……知道了"]]]]},
  {id:"ttl_after",need:G=>typeof rgdL==="function"&&rgdL(G,"tabtim"),x:[["经理，现在我可以直接叫你的名字吗？",[["当然",2,"那个…… 哎哟，好害羞，哈哈"],["为什么？",1,"因为叫经理，好像在上班嘛"],["照以前那样就好",0,"……知道了"]]],["妈妈说，如果带对象回呵叻，她会做凉拌鸭肉等着",[["去吃凉拌鸭肉吧",2,"妈妈会问你十个问题哦，准备好吧！"],["妈妈已经知道了？",1,"我没说啦，是我自己脸红了"],["下次再说",0,"……知道了"]]],["跟你在一起，我什么都不用拿笑来掩饰",[["想哭也可以哦",2,"……我知道，所以我才能真的笑出来"],["那就好",1,"超好的"],["以后也要一直笑哦",1,"是真的在笑哦，不是掩饰"]]]]}],
 chaba:[
  {id:"cbl_boat",x:[["……今天不能出海，这里没有海",[["想念大海吗？",2,"……嗯，这里只有河，河没有浪"],["去河上划船吧？",2,"……长尾船也行，明天去"],["那改去练拳？",0,"……练过了"]]],["在船上不用说话，看风就好",[["你喜欢不用说话？",2,"……嗯，船上的人，不用说话也懂对方"],["风会告诉你什么？",1,"……什么时候下雨，鱼在哪里"],["不说话会寂寞吧",0,"……不寂寞"]]],["……明天去划船，经理划，我看风",[["接下来",2,"……不准原地打转"],["我不会划耶",1,"……我教"],["还是你自己划比较好",0,"……知道了"]]]]},
  {id:"cbl_brother",x:[["哥哥传照片来，他走到码头尽头了",[["太好了呢",2,"……我哭了，不要跟别人说"],["你哥哥好厉害",1,"……哥哥说，我更厉害"],["走了多远？",0,"……三十步"]]],["哥哥受伤的时候，我每个星期都修轮椅",[["你一直都在照顾哥哥",2,"……是哥哥先照顾我的，小时候"],["难怪你这么会修东西",1,"……嗯"],["累了吗？",0,"……没有"]]],["……哥哥问，经理是怎样的人",[["你怎么回答？",2,"……很好，我就说这样，哥哥笑了"],["我想跟你哥哥聊聊",2,"……今晚视频，哥哥讲南部话很快，听不懂不要生气"],["说我很好就行了",0,"……说过了"]]]]},
  {id:"cbl_mali",x:[["……茉莉教我做椰奶小烧饼",[["做到了吗？",1,"……烤焦三格"],["你们又要好了呢",2,"……嗯，像小时候一样，茉莉还是到哪都跟着我"],["好吃吗？",0,"……茉莉说好吃，骗人"]]],["茉莉六岁的时候，我搬家，没有跟她道别",[["现在又见到面了",2,"……嗯，十一封信，都给茉莉了"],["难过吗？",1,"……后悔了十几年"],["茉莉还记得吗？",1,"……记得，茉莉什么都记得"]]],["……茉莉每天早上抱我，五秒",[["五秒够吗？",2,"……茉莉的话，六秒也行"],["不喜欢吗？",1,"……我喜欢，不会跟茉莉说"],["叫她别抱啊",0,"……不要"]]]]},
  {id:"cbl_food",x:[["……这家的鱼内脏咖喱，不好吃",[["那哪家好吃？",2,"……普吉妈妈的店，我自己也会做"],["做给我吃吧",2,"……很辣，不准抱怨"],["能吃就好",0,"……不够"]]],["我们家在南部有二十家餐厅",[["二十家！",1,"……最近是二十三家"],["每家你都会试吃吗？",2,"……每家，每个月，小时候那是我的工作"],["好有钱",0,"……不有钱，是累"]]],["星期天，我煮酸辣咖喱给全馆",[["等不及了",2,"……经理吃大碗的"],["需要帮忙吗？",1,"……洗菜"],["别太辣哦",0,"……会辣"]]]]},
  {id:"cbl_words",x:[["……今天，我在练习说长一点的话",[["说来听听",2,"……今天天气好，练得好，茉莉笑了，经理笑了，我也……就到这"],["为什么要练？",1,"……这样才不会说错"],["不练也可以啊",1,"……我想练"]]],["别人说得很长，我听得懂，可是来不及回",[["我可以等",2,"……谢谢，经理很会等"],["打字回也可以",1,"……打字更慢"],["回短的就好",1,"……嗯"]]],["……今天，我跟经理说了这个月最长的话",[["我感觉得到",2,"……什么感觉"],["再多说一点",2,"……不了，够了，明天再说"],["你在数啊？",0,"……琳教的"]]]]},
  {id:"cbl_cat",x:[["老是来的那只流浪猫，现在有名字了",[["叫什么名字？",2,"……南风"],["取了名字就会爱上哦",2,"……已经爱上了，没办法"],["谁取的？",1,"……查芭"]]],["南风每天下午都睡在踢靶上",[["你让它睡？",1,"……让，我用别的靶练"],["非常可爱",2,"……拍了照片，一百一十二张"],["赶走它啊",0,"……没有"]]],["如果我回南部，南风也会跟我走",[["那我呢？",2,"……经理也一起走"],["那就好",1,"……嗯"],["路途很远呢",0,"……坐船"]]]]},
  {id:"cbl_storm",x:[["……今晚暴风雨会来",[["怕吗？",1,"……不怕，可是不睡"],["要我陪你吗？",2,"……留着，不要问为什么"],["窗户也要关好哦",0,"……关了"]]],["哥哥翻船的那晚，也是这样的暴风雨",[["不用说出来也没关系",2,"……谢谢，不说，就坐着"],["那时候你几岁？",1,"……十三岁"],["现在安全了",1,"……嗯"]]],["……风变小了",[["该睡了",2,"……睡了，经理先别走，五分钟"],["我会待到早上",2,"……不用到早上……到早上也可以"],["真是好梦",1,"……晚安"]]]]},
  {id:"cbl_karaoke",x:[["……我唱卡拉OK，四十五分",[["比三十八分进步了",2,"……嗯，在浴室练的"],["什么歌？",1,"……南部乡村歌，塔婷选的"],["唱给我听听",1,"……不要，害羞"]]],["茉莉说，我没有走音，只是慢",[["茉莉说得对",2,"……慢，是因为在听音乐"],["慢也没关系",1,"……嗯"],["试着快一点",0,"……没有"]]],["下次去卡拉OK，经理跟我合唱",[["接下来",2,"……选慢歌"],["我不会唱啦",1,"……我也不会唱，一样"],["你独唱比较好",0,"……知道了"]]]]},
  {id:"cbl_sail",x:[["……我也是帆船选手",[["厉害吗？",1,"……地区赛银牌"],["为什么不继续比？",2,"……我选了泰拳，因为泰拳不用等风"],["帆船难吗？",1,"……难，要听风"]]],["泰拳跟船一样，等时机",[["所以你才会那样连打",2,"……等很久，然后一次全上"],["真有意思",1,"……嗯"],["泰拳应该要主动进攻吧",0,"……先等"]]],["……哪天，带经理坐帆船",[["我等着那一天",2,"……不准晕船"],["我不会游泳耶",1,"……我会游，不用怕"],["会不会危险？",0,"……不会，只要听我的"]]]]},
  {id:"cbl_after",need:G=>typeof rgdL==="function"&&rgdL(G,"chaba"),x:[["……有空吗",[["空",2,"……没什么……下来一下"],["你找我，我随时有空",2,"……不要这样说，害羞"],["发生什么事了吗？",0,"……没什么"]]],["我不太会说自己的感受",[["不用说也没关系",1,"……可是想说"],["一个字一个字说看看",2,"……喜欢……经理……非常，完了"],["我早就知道了",1,"……怎么知道的"]]],["……今天不准动，我要靠你肩膀",[["靠一整晚都行",2,"……一整晚，肩膀会麻"],["绝对不动",2,"……不错"],["可以动一下下吗？",0,"……不行"]]]]}],
 alicia:[
  {id:"all_vlog",x:[["今天我在拳馆拍Vlog，整支都被茉莉抢镜",[["茉莉好可爱",1,"可爱到点阅比我自己的影片还高"],["可以看吗？",2,"好了，剪完了，你是第一个看的"],["不要拍我哦",0,"……已经拍到了，只有手臂"]]],["有人留言说这间拳馆感觉好温暖，我回他说，是真的很温暖",[["你说的是真心话",2,"……第一次不用写剧本呢"],["有人喜欢就好",1,"已经有三个人想来报名学拳了"],["小心难听的留言哦",0,"习惯了"]]],["下一集我想拍你算帐，配悲伤的音乐",[["不需要",1,"哈哈，那改配紧张的音乐"],["可以拍，不过不露脸",2,"Deal. 只拍手和计算机，观众一定会喜欢"],["我又不有趣",0,"……对我来说很有趣"]]]]},
  {id:"all_band",x:[["梅贝尔和米妮要我问，你什么时候来看演唱会",[["下一场就去",2,"我已经帮你订好前排了，荧光棒不要挥得太用力哦"],["我不喜欢太吵",1,"我有耳塞给你"],["有空的话",0,"……你有空，我已经查过你的行程了"]]],["米妮还一直在跟我要丹师傅的电话",[["给他吧",1,"哈哈，丹师傅会吓得跑去出家"],["你的乐队真好玩",2,"……很好玩，有她们在，我很幸运"],["绝对不行",0,"我也在阻止她"]]],["有时候我想，如果没有乐队，我大概早就不打拳了",[["为什么？",2,"因为有乐队，我才有钱练拳，气馁的时候也有人替我加油"],["泰拳跟乐队互相帮忙呢",2,"……是啊，不是在抢，你懂"],["你想太多了",0,"……也许吧"]]]]},
  {id:"all_mom",x:[["妈妈买了一朵向日葵给我，明明还没到生日",[["你妈妈想你了",2,"……她说，在市场看到就想到我"],["就一朵？",1,"每年一朵，是惯例"],["向日葵好美",1,"它会朝着太阳转，就像我朝着舞台转"]]],["妈妈从来没有叫我选，只会问我吃饭了没",[["你妈妈真聪明",2,"……最聪明的就是她"],["妈妈很担心你",1,"会担心，可是不会勉强"],["那就好",0,"很好"]]],["有一天，我要带妈妈来这间拳馆看我打拳",[["我会准备好座位",2,"……妈妈会带荧光棒来，不是看拳用的那种"],["妈妈会喜欢吗？",1,"会的，妈妈喜欢大家一起吃饭的地方"],["远吗？",0,"在华富里，不远"]]]]},
  {id:"all_english",x:[["茉莉请我教英文，第一句要学的是“Where is the toilet”",[["很有用啊",1,"最有用的就是这句"],["你很会教吗？",2,"茉莉学得很快，现在每小时都会说一次“I'm hungry”"],["也教我吧",1,"好啊，第一句：“You look tired, go to sleep”"]]],["小时候，同学笑我是会说泰语的外国人，外国人笑我是会说英语的泰国人",[["珀洛伊两种都是",2,"……两样都是，就跟乐队和泰拳一样"],["很痛哦",1,"那时候会难过，现在不会了"],["别在意啦",0,"……好"]]],["现在我喜欢自己不用只选一种语言",[["我喜欢你混着说的样子",2,"Really? ……谢谢，有点不好意思"],["好帅",1,"很酷，对吧"],["只说泰语也可以",0,"……好的"]]]]},
  {id:"all_rin",x:[["昨晚我和琳一起看录像，她数数字，我看人的脸",[["你们互补得真好",2,"琳说，我比她会看人，我记下来了"],["谁比较厉害？",1,"我不说，琳会生气"],["会不会太晚了？",0,"两点，琳说是平均值"]]],["在拳馆里，琳是第一个从来不提我长相的人",[["琳只看实力",2,"……嗯，这点我最喜欢"],["琳话很少耶",1,"话少，可是很直接"],["很奇怪吗？",0,"……对我来说很稀奇"]]],["琳教我记录演唱会的数据，二十首歌里，我唱错音三次",[["听起来不错啊",1,"琳说，低于业界平均，哈"],["别让数字给你压力",2,"……好，只是好玩才记的"],["好少哦",0,"三次也算多了"]]]]},
  {id:"all_tired",x:[["今晚练完拳，我又去练舞了",[["偶尔休息一下",2,"……休息过了，十分钟，开玩笑的，我会好好休息"],["还行吗？",1,"没事，只是腿在抖"],["好厉害",0,"……谢谢"]]],["自从那天跟你谈过之后，我试着星期一整天休息",[["什么感觉？",2,"……结果星期二踢得更有力了，真奇怪"],["那就好",1,"很好"],["不会耽误练习吗？",0,"不会耽误，反而进步"]]],["下星期一，一起去做点不是泰拳也不是唱歌的事，好吗？",[["走吧，想去哪里？",2,"去护城河边骑车，而且不拍Vlog"],["不如睡一整天",1,"……好啊，不过各睡各的房间"],["下次再说",0,"……好"]]]]},
  {id:"all_fans",x:[["有粉丝寄信到拳馆，是个十岁的女孩",[["写了什么？",2,"“是艾丽西亚姐姐让我敢学泰拳”……我读了三遍"],["非常可爱",1,"还有画，画里的我戴着蓝色拳套"],["信很多吗？",0,"一个月十几封"]]],["每一封我都要亲手回",[["需要我帮忙贴邮票吗？",2,"……好啊，要贴正哦"],["好辛苦",1,"是很好的累"],["用打字的也可以吧",0,"不行，一定要手写"]]],["如果有一天这孩子来这间拳馆打拳，我要亲自教她",[["我们拳馆等着她",2,"……说好了哦"],["你会是好老师",2,"而且是会唱歌的老师"],["还要很久呢",0,"十年，我等得起"]]]]},
  {id:"all_sunflower",x:[["华富里的向日葵花田开了",[["想去看吗？",2,"……想，不拍照，只是看"],["美吗？",1,"是世界上最美的"],["很远吧",0,"……好"]]],["小时候我在花田里跑到迷路，妈妈找了我两个小时",[["妈妈一定吓坏了",2,"妈妈没有骂我，只是抱得好紧"],["怎么会迷路？",1,"花比我还高"],["好调皮",0,"是很调皮"]]],["如果一起去花田，不可以放手哦，会迷路的",[["绝对不放",2,"……Good. 我记住了"],["你都长大了，不会迷路的",1,"会的，花还是比某些人高"],["用GPS就好了",0,"……好浪漫哦"]]]]},
  {id:"all_stage",x:[["上演唱会舞台前，我会像上拳台前一样缠手带",[["为什么？",2,"这样心就静下来，手知道要战斗了"],["真稀奇",1,"梅贝尔也说很奇怪"],["手不痛吗？",0,"布很薄"]]],["不管哪种舞台，我每次都一样害怕",[["害怕，还是上去了",2,"……是啊，这就是我骄傲的地方"],["怕什么？",1,"怕在一大堆人面前出错"],["一点都不可怕啊",0,"……那是对你来说"]]],["下次你可以站在舞台边吗？两种都要",[["每次都站",2,"……我每次开始前，都会先找你在哪里"],["拳台边可以",1,"演唱会也要，不接受讨价还价"],["不知道有没有空",0,"我查过了，有空"]]]]},
  {id:"all_after",need:G=>typeof rgdL==="function"&&rgdL(G,"alicia"),x:[["唱片公司问我有没有对象",[["你怎么回答？",2,"我说有，然后什么都不多说，乐队经理都晕倒了"],["不回答也可以啊",1,"……我自己想回答的"],["会有麻烦吗？",1,"有一点点，不过可以由我自己选"]]],["梅贝尔说，自从有了你，我唱情歌更好听了",[["真的吗？",2,"……我是想着某个人唱的"],["梅贝尔在笑你呢",1,"她每天都笑我"],["你本来就唱得很好听",1,"谢谢你，不过现在更好听"]]],["你从来没有叫我选，所以我自己选了你",[["我好高兴",2,"……我也是，这个就不用记成数据了"],["可以选好几样哦",2,"乐队、泰拳，还有你，我全都选"],["好认真啊",0,"……我是认真的"]]]]}]};

const RL_EV=[];
/* quarrel 1 / quarrel 2 / care, one set per champion */
const RL_SCN={
 baibua:{q1:{bg:"camp",s:[rlN("拜布把你晾着的衣服折好，由浅到深按颜色排好，默默收进衣柜"),rlN("你找最喜欢的那件衣服找了半小时，因为它被折在最里面"),rlS("baibua","flustered","对不起，我只是想让经理的房间整齐一点……")],
   good:"谢谢你，下次先问一声就好，不用道歉",goodR:[rlS("baibua","happy","……不用道歉，可是要先问，我记住了"),rlN("隔天拜布敲了门：“可以帮你折衣服吗？”然后真的等着你的回答")],
   bad:"你不用什么都替我做",badR:[rlS("baibua","pout","……好"),rlN("那一整天，拜布都没有靠近你的房间，入夜后，你看见她坐着替全馆的人折手带"),rlS("baibua","flustered","我喜欢照顾人，那是我表达担心的方式"),rlN("你递给她一件衣服请她折，拜布轻轻笑了出来")]},
  q2:{bg:"night",s:[rlN("你忘了拜布爸爸的生日，她明明跟你说过，你也答应要打电话祝贺"),rlN("拜布一句话都没说，整天笑得像站在水疗馆柜台一样"),rlS("baibua","happy","没关系的，爸爸不会在意")],
   good:"你这是水疗馆的笑容，不用勉强笑，是我的错",goodR:[rlS("baibua","pout","……我很难过，难过经理忘记了"),rlN("那天晚上，你晚了一天打电话给她爸爸，他笑了笑，还在电话里教你按摩膝盖"),rlS("baibua","happy","……这次是真的笑了")],
   bad:"谢谢你不介意",badR:[rlS("baibua","happy","那只 "),rlN("两天后的深夜，你听见她在踢沙袋，你走过去直接道歉"),rlS("baibua","pout","……我说没关系，可是其实有关系，下次我会直接说")]},
  care:{bg:"night",s:[rlN("搬了一整天沙袋，你腰痛到爬不起来，拜布拿着妈妈的按摩油走进来"),rlS("baibua","happy","趴好，不准喊痛"),rlN("她的手正好按在痛的地方，很有力却不痛，好像知道每一条肌肉的走向"),rlS("baibua","flustered","在水疗馆我没有替谁按摩过，今天我按，是因为想按"),rlN("半小时后你不知不觉睡着了，醒来时，身上盖着提花裙边花纹的毯子")]}},
 tabtim:{q1:{bg:"food",s:[rlN("塔婷把你被铃的电线绊倒的事讲给整桌人听，全桌哈哈大笑"),rlN("你跟着笑了笑，却没有笑出声，她注意到了")],
   good:"很好笑，不过今天我累了，可以说别的吗？",goodR:[rlS("tabtim","flustered","……哎呀，对不起啦，我没看出来"),rlN("那天晚上，塔婷递给你一盒芒果糯米饭：“赔罪，哈哈……真的对不起啦”")],
   bad:"不用把我的每件事都拿出来讲吧",badR:[rlS("tabtim","sad","……我不是故意的啦"),rlN("塔婷整顿饭都没说话，长桌也跟着安静，珐转头看你"),rlN("那天深夜，你去敲她的房门，为话说太重道歉"),rlS("tabtim","happy","我也对不起，明天改讲我自己绊倒的故事，哈哈")]},
  q2:{bg:"gym_night",s:[rlN("因为膝盖开始肿，你让塔婷暂停大赛，她是从赛程表知道的，不是从你这里"),rlS("tabtim","angry","经理没有问我就替我决定了？全国排名……")],
   good:"对不起，没有先跟你谈，可是我不想你还没到第一，膝盖就先坏了",goodR:[rlS("tabtim","sad","……如果一开始就跟我说，我也会答应的"),rlS("tabtim","happy","以后要先跟我说哦，我会听你的")],
   bad:"我是经理，比赛的事由我决定",badR:[rlS("tabtim","sad","……对，你是经理"),rlN("塔婷三天都没笑，直到你坐下来直接跟她说，你担心她的膝盖"),rlS("tabtim","flustered","……担心我的膝盖，就说担心嘛，我不会气担心我的人")]},
  care:{bg:"night",s:[rlN("你感冒到喉咙痛得说不出话，塔婷推开门，端着一锅土鸡酸辣汤和一篓糯米饭进来"),rlS("tabtim","happy","妈妈的配方！吃了出汗，感冒就会好"),rlN("她坐在旁边看着你把整碗吃完，一个接一个讲笑话，声音却比平常小"),rlS("tabtim","flustered","不用笑也可以，喉咙会痛，我替你笑"),rlN("她离开房间前，在枕头旁留了一张纸条：“你生病，不在长桌的时候我都不笑，太安静了”")]}},
 chaba:{q1:{bg:"camp",s:[rlN("查芭把你房间的电扇修到转得最强，账本的纸飞满整间房"),rlN("你捡了半小时的纸，查芭站在门口看着")],
   good:"谢谢你修好它，可以帮我调弱一点吗？",goodR:[rlS("chaba","flustered","……对不起，没想到"),rlN("查芭帮忙捡纸，又从水边找来漂亮的扁石头，压在每一叠文件上"),rlS("chaba","happy","……压着纸，不准再飞")],
   bad:"你不用替我修什么东西",badR:[rlS("chaba","pout","……嗯"),rlN("查芭整整一周没有靠近你的房间，直到电扇真的坏了，你才去请她帮忙"),rlS("chaba","happy","……我修，这次弱一点")]},
  q2:{bg:"river_night",s:[rlN("查芭消失了一整天，没跟任何人说，你打了十通电话，她都没接"),rlN("天黑后她回来了，全身湿透，提着一条大鱼"),rlS("chaba","happy","……去水库钓的，给经理")],
   good:"我很担心你，下次先说一声好吗？一个词也行",goodR:[rlS("chaba","surprised","……担心"),rlS("chaba","flustered","……从来没有人这样担心我，以后我会说，一句话，“去海边”或“去水库”"),rlN("隔天清晨五点，你收到查芭的讯息：“去跑步”，就三个字")],
   bad:"消失一整天，为什么不跟人说？",badR:[rlS("chaba","pout","……对不起"),rlN("那条鱼默默烤好了，查芭一口都没吃，你坐到她旁边，谢谢她的鱼"),rlS("chaba","flustered","……以后先说一声……鱼好吃吗？")]},
  care:{bg:"night",s:[rlN("你为了拳馆的钱焦虑，三晚没睡，凌晨一点，查芭走进来，什么都没说"),rlN("她在桌边的地上坐下，拿起旧电扇，静静地修起来"),rlS("chaba","happy","……不用说话，我只是坐着"),rlN("螺丝刀的声音像海浪一样，慢慢地响着，你不知不觉趴在桌上睡着了"),rlN("早上醒来，肩上披着毯子，旧电扇在身旁以最弱的风转着，还有一张纸：“……睡够一点”")]}},
 alicia:{q1:{bg:"camp",s:[rlN("艾丽西亚发了新的Vlog，你打哈欠的样子入镜三秒，二十万人看了"),rlN("最热门的留言是：“那个打哈欠的是谁”")],
   good:"下次发之前先问我好吗？我不是怪你，只是想先知道",goodR:[rlS("alicia","flustered","……对不起，我忘了你不是活在我的世界里"),rlN("艾丽西亚立刻重新剪辑，只留下你的手和咖啡杯"),rlS("alicia","happy","以后每次我都会先征求同意，It's a rule.")],
   bad:"删掉吧，我不想上新闻",badR:[rlS("alicia","sad","……删掉了"),rlN("艾丽西亚安静了一整天，傍晚，你看见她坐着把有你出现的旧影片一支一支删掉"),rlN("你坐到她旁边，说不用全删，只要先问就好"),rlS("alicia","happy","……Deal. 会先问")]},
  q2:{bg:"backstage",s:[rlN("因为拳馆开会耽搁，你迟了四首歌才到艾丽西亚的演唱会"),rlN("第四首，就是她说要唱给你听的那首"),rlS("alicia","sad","……没关系，重要的人赶不上，我已经习惯了")],
   good:"现在唱给我听好吗？就在这里",goodR:[rlS("alicia","surprised","……在后台吗？"),rlN("在收拾东西的工作人员中间，她轻轻唱起那首歌，没有麦克风，也没有灯光"),rlS("alicia","happy","……这个版本只有一个人听，比台上的版本还好")],
   bad:"那会议真的很重要",badR:[rlS("alicia","sad","……我知道"),rlN("那晚她没有回讯息，隔天你去舞蹈排练室找她，直接道歉"),rlS("alicia","happy","……下次如果赶不上，请在我上台前告诉我，我会把那首歌留到最后")]},
  care:{bg:"night",s:[rlN("你算账算到凌晨三点，艾丽西亚刚从演唱会回来，脸上还带着舞台妆"),rlS("alicia","pout","……你叫我休息，自己却不休息，不公平"),rlN("她合上笔记型电脑，拿毯子盖住你的肩，然后轻轻唱起英文摇篮曲"),rlS("alicia","happy","这首是妈妈小时候唱给我听的，我从来没有唱给别人听过"),rlN("你在歌唱完前就睡着了，她还是唱到了最后")]}}};
for(const c in RL_SCN){const S=RL_SCN[c];
  for(const k of ["q1","q2"]){const Q=S[k];RL_EV.push({id:`rl_${c}_${k}`,look:"casual",bg:Q.bg,pri:27,
    when:G=>rlOk(G,c)&&rlLov(G,c,k==="q1"?3:12)&&(k==="q1"||!!G.seen[`rl_${c}_q1`])&&rlGo(G),
    steps:[rlMk,...Q.s,{n:"nar",t:"要说什么？",choice:[{t:`"${Q.good}"`,fx:G=>add(G,c,"bond",3),then:Q.goodR},{t:`"${Q.bad}"`,fx:G=>add(G,c,"bond",1),then:Q.badR}]}]});}
  RL_EV.push({id:`rl_${c}_care`,look:"casual",bg:S.care.bg,pri:27,when:G=>rlOk(G,c)&&rlLov(G,c,8)&&rlGo(G),steps:[rlMk,...S.care.s,rlBond(c,3)]});}

/* four more date moments each (the trip dates) */
const RL_DATEP={
 baibua:[G=>[rlN("饭店旁的粥店凌晨五点开门，拜布点了加两颗蛋的粥，把一颗分给你"),rlS("baibua","happy","一颗蛋不够经理吃的啦")],
  G=>[rlN("在织布市场，拜布摸一摸每块布，就能说出织了几个月"),rlS("baibua","flustered","这条买给妈妈……这条给经理，不可以拒绝哦")],
  G=>[rlN("下大雨，两人躲在杂货店屋檐下，拜布轻轻唱着北部歌，跟雨声比大小"),rlS("baibua","happy","雨好大声，除了经理，没有人听得到")],
  G=>[rlN("拜布带你走过老寺庙，每经过一间就停下来拜佛，你也跟着合掌"),rlS("baibua","flustered","……我每间庙都许同一个愿，不告诉你是什么")]],
 tabtim:[G=>[rlN("路边的凉拌木瓜店，塔婷想自己舂，老板娘在电视上看过她，就让她进去了"),rlS("tabtim","happy","这一盘是我舂给你的，两根辣椒，已经减量了！")],
  G=>[rlN("庙会有现代莫兰，塔婷把你拉到舞台前跳舞"),rlS("tabtim","happy","不会跳也没关系！手举起来，扭就对了！")],
  G=>[rlN("塔婷骑脚踏车载你去看田野的夕阳"),rlS("tabtim","flustered","你比想的还重耶，哈哈……不是在说你啦")],
  G=>[rlN("开到很晚的烤鸡店，塔婷自己一铢一铢数钱付账，不肯让你付"),rlS("tabtim","happy","我已经第七名了，请得起！哈哈")]],
 chaba:[G=>[rlN("天亮前的渔港，查芭跟渔夫用快到你听不懂的南部话聊天，拿回两串烤鱿鱼"),rlS("chaba","happy","……免费的，他认识我爸")],
  G=>[rlN("查芭带你坐在海边的岩石上，整整半小时没说一句话"),rlS("chaba","flustered","……这就是我的约会")],
  G=>[rlN("路边的煎饼摊，查芭点了香蕉鸡蛋煎饼，加两倍炼乳"),rlS("chaba","happy","……好甜，不要跟别人说")],
  G=>[rlN("星期五的夜市人很多，查芭一路抓着你的衣角"),rlS("chaba","flustered","……才不是怕走丢……有一点点怕")]],
 alicia:[G=>[rlN("在老唱片行，艾丽西亚挑了八十年代乐队的唱片，用同一副耳机一起听"),rlS("alicia","happy","这首妈妈很喜欢，现在我也喜欢了")],
  G=>[rlN("艾丽西亚戴着鸭舌帽和墨镜逛跳蚤市场，被三个人认出来，她跟每个人都拍了照"),rlS("alicia","flustered","……对不起，我们的约会被打断了三次")],
  G=>[rlN("椰奶冰淇淋店，艾丽西亚点了三种口味，一匙一匙地分给你尝"),rlS("alicia","happy","哪一种最好吃？快回答，不准想")],
  G=>[rlN("夕阳下的沙滩，艾丽西亚哼着还没写完的歌"),rlS("alicia","flustered","这首歌还没有名字……也许会用你的名字，开玩笑的，不是开玩笑的")]]};

const RL_TALK=[
 {need:G=>typeof rgdL==="function"&&rgdL(G,"baibua")&&rlOk(G,"baibua"),sk:[["baibua","（把一小块织布轻轻盖在经理的椅子上）"],["k","拜布！为什么我的椅子没有！"]]},
 {need:G=>typeof rgdL==="function"&&rgdL(G,"tabtim")&&rlOk(G,"tabtim"),sk:[["tabtim","经理！大盘的凉拌木瓜，帮你留好了哦"],["f","塔婷！珐的呢！"],["tabtim","中盘，哈哈"]]},
 {need:G=>typeof rgdL==="function"&&rgdL(G,"chaba")&&rlOk(G,"chaba"),sk:[["chaba","……经理"],["chaba","……没什么"],["m","查芭姐说，只是想叫你一下而已～"]]},
 {need:G=>typeof rgdL==="function"&&rgdL(G,"alicia")&&rlOk(G,"alicia"),sk:[["alicia","（一边缠手带，一边小声哼着情歌）"],["r","……这首没听过"],["alicia","还没发行，不可以告诉别人哦"]]}];

(function(){if(typeof CHAT!=="undefined")for(const c in RL_CHATS){CHAT[c]=CHAT[c]||[];for(const x of RL_CHATS[c])if(!CHAT[c].some(y=>y.id===x.id)){if(!x.need)x.need=rlInC(c);CHAT[c].push(x);}}
  if(typeof EVENTS!=="undefined")for(const e of RL_EV)if(!EVENTS.some(x=>x.id===e.id))EVENTS.push(e);
  if(typeof RG_DATEP!=="undefined")for(const c in RL_DATEP)if(RG_DATEP[c]&&RG_DATEP[c].length<6)RG_DATEP[c].push(...RL_DATEP[c]);
  if(typeof CTALK_AFTER!=="undefined")CTALK_AFTER.push(...RL_TALK);})();

// ================= v1.91.523 more to say for the four champions: outings after the first five, couple outings, camp chatter, training replies =================
const RG_MORE={
 baibua:[
  ["kitchen","拜布一颗一颗地包草药球，把布角绑成一样大的兔耳朵","妈妈说，结绑太紧，人会痛，太松，草药会跑掉","帮忙绑一颗","这颗只有一只耳朵耶，好可爱，我要留着自己用","躺着等热敷","躺下吧，太烫要说哦，不可以逞强"],
  ["camp_day","隔壁的母鸡趴在拜布的拳套上，她双手合十拜托它让开，已经五分钟了","对不起，母鸡妈妈，我练习要用……它一动也不动","用玉米引开它","起来了！……我的拳套里还有一颗蛋","先借她拳馆的拳套","那双就先让给母鸡吧，等小鸡孵出来再说"],
  ["gym_night","拜布先向沙袋道歉一次，才一记肘击，打得它晃去撞墙","习惯了嘛，先道歉，肘击就会变重，我也不知道为什么","试一次不道歉","哇，一样重耶，那我以前到底为什么要道歉呀","很可爱，继续吧","沙袋可没有觉得可爱哦"],
  ["night_north","拜布带你逛步行街，跟每一家摊贩打招呼，拿到的赠品多到拿不动","我什么都没买呀，怎么两手都是袋子","帮忙拿一半","分了还是好重，那我们先坐在这里吃掉一点吧","整条街的人都爱你","我从这么小就跟他们打招呼了，他们还记得我，我就很高兴了"],
  ["camp","拜布摊开奶奶的小织布机，粉红色的线绷得紧紧的","奶奶说，织错了不用拆，继续织下去，它就会变成花纹","试着织一行","这行歪得好明显哦，那我下一行也织歪，跟着它","你也织错过吗","我每天拿来擦汗的那条就是啊，整条都是错的"],
  ["kitchen","拜布舀了一小碟青辣椒酱，旁边先摆好了黄瓜","会辣吗？我已经帮经理减辣了哦","辣得刚刚好","脸红成那样，才不是刚刚好，黄瓜拿去吧","下次不用减辣","真有胆量，我会记住这句话哦"],
  ["camp_night","拜布打开爸爸的旧擂台笔记本，有一页是她六岁时的照片，拳套比头还大","爸爸在照片下面写着：“肘击很好，但是害羞”……过了十六年，两样都还是对的呢","补上一句“心很勇敢”","我要拍照传给爸爸看，他一定会很高兴","大大的拳套好可爱","不要放大啦！好害羞"]],
 tabtim:[
  ["kitchen","塔婷同时舂两个木臼的凉拌木瓜，左手右手做不同的配方","这一臼是人家的，这一臼是经理的，不可以换哦，会死人的","尝一口她的那臼","经理！先吞口水啦，脸都变色了，哈哈","哪一臼比较好吃","当然是有人带头吃的那一臼啊，还问"],
  ["camp_day","塔婷一个一个打电话给弟弟妹妹，每个都问吃饭了没","最后一个说谎！肚子叫的声音都传进电话里了，塔婷听见了啦","叫外送给弟弟妹妹","他们传照片来了，吃了两盘耶，真的太谢谢经理了","那你自己吃了吗","……忘了，哈哈，走走走，去吃饭，我才不要一个人吃"],
  ["gym_night","塔婷用粉笔在擂台地上画了七条线，然后歪着头看","人家说我乱踢，我从来没有乱踢过哦，每一脚都有自己的线","站着当靶子给她量距离","刚好第四条线，脚尖离经理鼻子一个手掌……不用憋气啦","也教我数线吧","第一条线用来逃，第四条用来踢，第七条用来对他哈哈笑"],
  ["fair","塔婷在套圈摊赢到老板求她休息","我又赢到两只橘猫，其中一只的脸，像不像塔婷","跟你肚子饿的时候一样","哈哈哈，真的耶！那这只就叫“肚子饿”","这只比较可爱","经理！去买丸子来赔罪，两串！"],
  ["camp","塔婷打开妈妈的信，里面夹着一小块丝绸","妈妈说这个颜色叫“女儿红”，今年新染的，没有在卖哦","跟你打拳的时候一样美","经理这样讲，塔婷差点要感动哭了……差点而已","要拿来做什么好呢","上擂台时绑在腰上，妈妈看直播就会看到"],
  ["night","塔婷骑摩托车载你去送点心给宿舍的孩子，唱歌声跟引擎比大声","抓紧哦经理！下个弯我要在唱到副歌的时候转","一起唱副歌","整条巷子的狗都在叫了，哈哈，那就表示很嗨！","骑慢一点","这已经很慢了啦经理，是时速表坏掉而已"],
  ["somtam_stall","塔婷拿出凉拌木瓜集点卡，盖了九格，只剩最后一格","第十格可以换一盘免费，这格我留好久了哦","今天就用掉吧","阿姨盖章了！这盘我们一人一半，才没有人可以自己吃免费的","留到重要的日子吧","今天不重要吗？……开玩笑的，留到拿冠军那天也可以"]],
 chaba:[
  ["camp_day","查芭在拆拳馆的旧电扇，零件整整齐齐排在布上","……多出一颗螺丝","打开试试看","会转了……这颗先留着，免得它闹脾气","帮忙找它该装的位置","就是那里，你眼睛也挺利的嘛"],
  ["night","查芭站在店门口看架上的娃娃，看到店里的灯都要关了","……没有想要，看针脚而已","买那只给她","针脚很好……拿回房间继续看","针脚很密呢","嗯，看到了吧，我真的在看针脚"],
  ["reservoir","查芭慢慢打一个绳结给你看，然后一拉就全松了","哥哥教的，好的结，用的时候要紧，不用的时候要好解","跟着打打看","那是垃圾结，不过很紧……我也解不开","可以绑什么","吊床、船、篱笆……人绑不住，试过了"],
  ["kitchen","查芭做香料拌饭，把蔬菜在盘边排成一圈，三秒就全拌掉了","排好是给茉莉拍照的，拌好是给人吃的","照你的方式拌","好吃吧，不用说，脸上都写了","可惜了那个图案","图案又不能吃"],
  ["camp_rain","天色转阴，查芭检查完每扇窗，然后坐到你旁边，没说为什么","……风很大","陪在这里，等风停","没有怕……可是你留着","放点轻音乐","比风声大一点点……好，这样就够了"],
  ["gym_night","查芭在打空拳，忽然换成拉帆的动作，又换了回来","打拳跟驾船一样，都用腰，你拉拉看","跟着她的动作拉","别用手臂……对，就是这样，风刚好进帆了","看得好入迷","光看要收钱……冰块水一杯"],
  ["camp_night","查芭传讯息问：有空吗，你下楼，看见她坐着，桌上两杯阿华田","……多泡了一杯","陪她一起喝","明天大概也会多泡一杯……先跟你说一声","是多泡，还是故意的","喝你的，问那么多"]],
 alicia:[
  ["gym_night","艾丽西亚放自己乐队的歌，对着镜子练舞，每到第四拍就加一记直拳","舞蹈老师说动作里没有这个，But it feels right. 你觉得呢？","留着吧，那是只属于你的","Okay. 那下次演唱会，前排的人要小心了","跟着跳一个动作","Stop, stop! 你的腰跟我根本不是同一首歌，哈哈"],
  ["market","艾丽西亚戴着帽子和口罩逛市场，水果摊阿姨一眼就喊出她的名字","我又伪装失败了，How?","你走路像要上擂台","Fair. 那我驼背走怎么样？像这样","阿姨很会认买山竹的人","一公斤，一周两次，所以我在这市场比在排行榜上还红"],
  ["camp","艾丽西亚亲手写信回复粉丝，已经第四十封了，还没停","敏叫我用印章，But they wrote it by hand, too.","帮忙折信装进信封","折歪了哦……不用重折，粉丝就会知道有人帮过我","先让手休息","五分钟，然后这只手还得去打沙袋，Busy hand."],
  ["rooftop","艾丽西亚躺着看天空，举起手机想拍，又自己放下","有些东西，一拍下来就变小了呢","留给我们两个看就好","Deal. 今晚不会出现在任何人的动态里","拍一张也不错啊","那我拍你在屋顶上的影子，Nobody will know."],
  ["kitchen","艾丽西亚打电话问妈妈星期天松饼的配方，写了又划掉，再重新写","妈妈说，牛奶加到你觉得够了为止，What does that even mean?","加到你笑出来为止","够了……笑过头了，面糊都稀掉了","半杯","Thank you. 终于有人用数字跟我说话了"],
  ["camp_day","星期六班的孩子要艾丽西亚在拳套上签名，她签完又补上一句：“护好脸”","我签过上千个名，可是签在孩子的拳套上，手竟然会抖，Weird, right?","因为那对你有意义","是啊，如果他拿到冠军，我要告诉所有人，上面有我的签名","我也要签名","签哪里？……你的手臂？Okay. 写“属于诗里猜拳馆”"],
  ["cafe","咖啡店放着Sportygal的新歌，艾丽西亚一直往下滑，快滑到桌子底下了","这段我录了二十九次，Don't listen to the breathing.","听起来很好听","是第二十九次的，梅贝尔陪我录到凌晨三点","现场唱给我听","只唱一段，小小声，要是有人回头，你要说是收音机"]],
};
/* as a couple, every other outing was the same single scene */
const RG_LOVE_MORE={
 baibua:[
  ["night_north","拜布只拿出一条披肩，把两个人都裹住","这条不大呢……要靠近一点走","走得比需要的更近","我没有意见哦，布真的很窄嘛","给她一个人披","不要，我是故意拿小条的啦"],
  ["camp_night","拜布自己编头发编到一半，转身把背对着你","可以帮我一下吗，后面我看不到","慢慢帮她编","好松呢……可是我不会重编的，就这样去练习","帮她插上发簪","经理的手好暖，冰冰的发簪也跟着暖起来了"],
  ["doisuthep","拜布在金色菩提叶上写下愿望，然后用手遮住","不可以看哦……不过你猜的话，我会告诉你对不对","上面有我的名字","很好猜对吧，我好像写得太大了","每场都赢","错了，再猜一次吧，提示就在我眼前"],
  ["camp_rain","下雨了，拜布靠在你肩上睡着，小声说着北部话的梦话","喜欢你……啊！我刚才说出声了吗","听得很清楚","那就不用再说一次了哦，我已经没有力气害羞了","什么都没听到","骗人，经理的耳朵都红透了"]],
 tabtim:[
  ["river","塔婷约你坐在水边，把手放在你的手旁边，清了三次喉咙","经理……我的手空着哦，只是跟你说一声","把手盖上去","心跳比莫兰还大声，让我先笑一下，哈哈","手空着的话去洗碗吧","经理！我可是鼓起了一整天的勇气耶！"],
  ["camp_night","塔婷明明坐在你旁边，却传来一段语音，是唱着你名字的莫兰","绝对不可以放给珐听哦，想我的时候才拿出来听","设成来电铃声","疯了吗！真的设了？……你打来试试看，哈哈，好丢脸","重复听三遍","听到第三遍，我都想钻进土里了啦"],
  ["kitchen","塔婷捏了一小团糯米饭，沾了辣酱，递到你嘴边","在我们家，喂饭就是喜欢你哦，你知道吗","张嘴吃下去","吃了就表示答应了哦，不能退的","喂回去给她","你喂回来……我嚼不下去，好害羞"],
  ["night","塔婷停在路灯下，转头看你，没有笑","每件事我都用笑带过，你也知道……可是你的事，我不想带过","那就别带过","喜欢你……你看，说出来了，一个字都没笑","笑也没关系，我知道你是认真的","哈哈哈……呜，你也太懂我了"]],
 chaba:[
  ["reservoir","查芭背靠着你的背，两个人朝不同方向，各看各的水面","不准回头……看着脸，我说不出口","不回头，听你说","像这样在一起，最好……说完了","偷偷回头看","就说不准回头了！……看到我脸红了吧"],
  ["camp_night","查芭递给你一个贝壳风铃，用跟哥哥一样的绳子串起来","挂在经理房门口，风一来，就是我在打招呼","现在就挂起来","响了……那是我在说你好","声音跟你一样好听","我的声音不好听，经理的耳朵坏了"],
  ["night","要各自回房时，查芭拉住你的衣角，十秒没说话","……还没","那再走一圈","两圈……第一圈太短了","还有什么","还不想让你回去，非要我全说出来吗"],
  ["camp_rain","下雨了，查芭把猫咪图案的毯子分你一半，裹得紧到动不了","这个结，暴风雨来了也不会松","这样待着也好","嗯……我也不解开了","不能呼吸了","那松一点点……就一点点"]],
 alicia:[
  ["rooftop","艾丽西亚分你一边耳机，是还没有歌词的试听带","这段我还写不出来，因为想到的每个字，里面都有你","那就直接写上去吧","It will be so obvious. ……也好，就让它明显到底","先哼给我听","像这样……别看我啦，我走音了"],
  ["camp_night","艾丽西亚从演唱会回来，妆都还没卸，就先来找你才回房","三千个人喊我的名字，可是我只想听一个人叫","轻轻叫她的名字","Yeah. That one. ……今晚最响亮的就是这一声","你说：回来了啊","我回来了……这句话，比安可还好听"],
  ["market","艾丽西亚在市场中央牵着你的手，就算有人举起手机也不放开","让他们拍吧，这只手，不是秘密","握得更紧","Good answer. 明天要是上了新闻，请给我这个角度的照片","你不怕吗","怕啊，可是更怕放开"],
  ["kitchen","艾丽西亚把一朵向日葵插在你面前的水杯里","妈妈每年都买一朵给我，今年我想换我来送人","它已经转向我了","Of course. 它会朝着太阳转嘛……我也是","我会好好照顾它","每天早上要换水哦，我会来检查……每天早上"]],
};
for(const c in RG_MORE)RG_AGAIN[c].push(...RG_MORE[c].map(x=>hangScene(c,x,5)));
if(typeof TR_SAY!=="undefined")Object.assign(TR_SAY,{
 baibua:{rest:["休息吧……那我去帮别人按摩哦"],prep:["比赛快到了，我准备好了，虽然声音很小"],tired:["我可以的……让我坐一下下哦"],again:["老样子，我喜欢，做了心就静下来"],balanced:["什么都一样多，就像织布"],punch:["打拳吧……先跟沙袋说声对不起"],kick:["踢吧，他绍流的脚要快"],knee:["膝撞……靠这么近，我会害羞呢"],elbow:["肘击！……呃，我是说，肘击，我最喜欢了"],defense:["先等对方过来，再跟他道歉"],cond:["跑步吧，可以跑上山吗"],heavy:["重一点也可以，我没有那么娇弱哦"],light:["轻轻的就好，刺留到比赛那天"]},
 tabtim:{rest:["休息吗！那我来舂凉拌木瓜请全馆！"],prep:["比赛快到了！距离我全量好了"],tired:["好累哦……不过还笑得出来，就表示可以"],again:["老样子，还是一样好玩！"],balanced:["全都来一点，就像在长桌吃饭一样"],punch:["爸爸的呵叻重拳，我也会哦！"],kick:["踢腿！就等这个！"],knee:["膝撞，抱紧紧哦！"],elbow:["肘击，小心漂亮的脸"],defense:["防守……在他失误之前，我都不会笑"],cond:["跑步！谁输谁请烤鸡！"],heavy:["重一点？来啊！"],light:["轻一点也行，今天出点汗就好"]},
 chaba:{rest:["……休息，好，猫也在休息"],prep:["快到了，准备好了"],tired:["可以……水一杯"],again:["又来……很好"],balanced:["全部，慢慢来"],punch:["拳，连打"],kick:["踢，风从左边来"],knee:["膝撞……抱紧，像抱着桅杆"],elbow:["肘击，短，一下结束"],defense:["先闪，再打"],cond:["跑步，不要在海边哦……开玩笑的，可以啦"],heavy:["重的……拿来"],light:["轻的，舒服"]},
 alicia:{rest:["Rest day. 我绝对不碰手机……两小时"],prep:["Fight week. 通知全部关掉了"],tired:["I'm fine. ……麻烦给我一张椅子"],again:["再来一次，好像在排练舞步"],balanced:["要平衡，没有死角，也没有难看的角度"],punch:["拳头，My favorite track."],kick:["踢腿，麻烦帮我放首歌"],knee:["缠抱，这个舞台由我掌控节奏"],elbow:["肘击，小心别伤到我的海报"],defense:["防守，这张脸还要上封面呢……开玩笑的"],cond:["跑步，还能边跑边唱两段"],heavy:["重的，Six hours? Easy."],light:["轻的，声音跟力气都留到正式那晚"]},
});
CTALK_DAY.push(
 [["baibua","对不起哦"],["k","拜布，你在跟谁道歉？"],["baibua","……跟沙袋"]],
 [["baibua","谁肩膀痛，来我这里"],["f","珐！"],["c","师傅先！"]],
 [["baibua","卡蒂，他绍流是这样站的"],["k","我也是这样站的呀！"],["baibua","……这样就对了"]],
 [["m","毛巾全都折成莲花了"],["baibua","我刚好有空嘛……"]],
 [["baibua","我今天有比较大声吗"],["r","一样大声"],["baibua","……好"]],
 [["tabtim","吃饭咯！谁不来我就全吃光！"],["f","来了来了！"]],
 [["tabtim","珀洛伊，来比一回合吗"],["p","拳还是脚"],["tabtim","比笑！谁先停谁输"]],
 [["f","塔婷，要几根辣椒"],["tabtim","十根！"],["f","珐要十一根！"],["c","浴室只有一间啦！"]],
 [["r","八十分贝"],["tabtim","谢谢哦，我唱得很好听对吧！"]],
 [["tabtim","经理笑了！"],["k","哪里哪里！"],["tabtim","又不见了……"]],
 [["m","查芭姐饿了哦"],["chaba","……怎么知道的"]],
 [["k","门不会叽叽叫了！"],["chaba","……上过油了"]],
 [["f","查芭姐，你刚刚是不是说了“喵”？"],["chaba","没说"]],
 [["chaba","要下雨了"],["r","天气预报说是晴天"],["chaba","……收衣服"]],
 [["chaba","…"],["s","查芭姐笑了！"],["chaba","没有"]],
 [["alicia","One more round!"],["c","是什么意思？"],["k","师傅，再来一回合！"]],
 [["alicia","是谁拿我的拳套去拍影片"],["m","是茉莉啦……"],["alicia","……角度好看吗"]],
 [["r","艾丽西亚，今天轮到你洗碗"],["alicia","I know, I know."]],
 [["f","艾丽西亚，唱首歌嘛！"],["alicia","我出场费很贵哦"],["f","两串香肠"],["alicia","Deal."]],
 [["s","艾丽西亚姐，跳给我们看嘛！"],["alicia","先踢一百下，再跳"]]);

/* v1.91.525 result-card lines for the four champions */
Object.assign(BT_WIN,{baibua:["赢了……我已经跟她道歉三次了哦", "拜布自己都吓了一跳，那一肘是自己跑出去的", "回去帮大家按摩哦，我今天心情特别好"],
 tabtim:["太爽了！塔婷赢了！来舂凉拌木瓜庆祝！", "弟弟妹妹的学费来了！哈哈，每一脚都值得", "每一步我都想好了啦，别告诉别人"],
 chaba:["赢了……爽", "今天风很好", "经理，头低一点……没什么，只是想摸摸头"],
 alicia:["Yes! 赢了！……完全没有剧本哦，全是真的", "你听到了吗？他们喊我的名字，是喊拳手，不是喊偶像", "抱一下……quick one! 谁都不准拍"]});
Object.assign(BT_LOSE,{baibua:["没关系，莲花沉下去，也会再浮上来", "对方很强……不过下次，我不会先道歉了", "我还站得住，经理不用担心哦"],
 tabtim:["哈哈，输了！……先笑再说，等一下再想", "跌倒就爬起来，吃饱就去练，简单啦", "下次我一定讨回来，名字已经写在木臼旁边了"],
 chaba:["输了……浪比较高", "没关系，船还浮着", "……过来坐近一点，不准问"],
 alicia:["Ugh…… 输了，不过我不会躲镜头的", "人家会说偶像也不过如此……那下一场，我要让他们闭嘴", "It's okay. 安可，是给还不肯下台的人准备的"]});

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
const RW_U=["曼叔","满叔","闷叔"];

/* ---------- 1) the top rope: on the road ---------- */
const RW_TRIP={
 w1:{need:G=>rwBt(G)>=1,bg:"temple_dusk",s:(G,D,h)=>[
  rwN(`那天傍晚，在${D.name}，寺庙旁边看管擂台的大叔免费借擂台给拳馆练习，条件只有一个，写在红色木牌上`),
  rwN("“女拳手禁止跨越围绳，请从最下面那条钻过去”"),
  ...(h("kati")?[rwS("kati","sad","……又是这种牌子，我第一次在庙会上场的时候，他们也叫我用钻的")]:[]),
  rwP("崔叔","叔叔不是嫌弃你们啦，孩子，这牌子从我爸那一代就有了，颜色一掉我就再涂一次，也从来没问过谁为什么"),
  rwC("这是老一辈的信仰，怕擂台上的灵物失效，有的地方已经取消了，有的还没……我们拳馆从来没有过"),
  rwN("大家都转头看向经理",{choice:[
   {t:"第一个钻过围绳上去",fx:rwPick("w1","duck",rwMor(4)),then:[rwN("你第一个钻过去，全馆跟着一个一个钻，丹师傅最后一个，结果卡在中间"),rwC("别拉我！……我没有卡住，我只是在歇歇腰"),rwN("四个人合力才把丹师傅拉出来，崔叔笑到得扶着柱子 · 全馆士气 +4")]},
   {t:"在擂台下铺草席练习",fx:rwPick("w1","ground",rwRep(.1)),then:[rwN("全馆在擂台前的泥地上练习，附近的小孩坐满来看，没有一个人看后面那座空荡荡的擂台"),rwP("崔叔","……唉，我的擂台看起来好寂寞啊"),rwN("拳馆名望 +0.1")]},
   {t:"“如果有一天这块牌子不见了，叔叔会介意吗”",fx:rwPick("w1","ask",rwB(["kati"],2)),then:[rwP("崔叔","……从来没有人这样问过我"),rwN("崔叔看着牌子好久，拿起布擦了擦灰尘，没有回答")]}]}),
  rwN("擂台边有三位大叔坐在塑胶椅上喝甘蔗汁，穿着同花色、不同颜色的上衣"),
  rwP(RW_U[0],"女子拳赛？……我看拳看了四十年，我敢断言，不好看"),
  rwP(RW_U[1],"我也断言"),
  rwP(RW_U[2],"我已经睡着了"),
  ...(h("fah")?[rwS("fah","angry","谁不好看！叔叔过来，现在就来帮珐拿靶！"),rwN("三十秒后，闷叔完全清醒，坐在地上，靶还套在手上")]
   :[rwN("第一记踢靶声啪地炸响，曼叔手里的甘蔗汁洒在裤子上，闷叔的眼睛睁得老大")]),
  rwP(RW_U[2],"……明天几点练习啊")]},
 w2:{need:G=>rwDone(G,"w1")&&rwBt(G)>=3&&rwGap(G,3),bg:"fair",s:(G,D,h)=>[
  rwN(`擂台前，${D.name}，最前排拉开一大块布条，用喷漆写着“加油 诗里男拳馆”`),
  ...(h("mali")?[rwS("mali","surprised","诗里……男～？茉莉觉得好眼熟，可是不是我们对吧")]:[rwC("诗里男……哪家的拳馆啊")]),
  rwP(RW_U[0],"来了！我们的诗里男拳馆！我们坐了九个小时的巴士来的！"),
  rwN("就是那天的三位大叔，一样的上衣，一样的塑胶椅，从家里自己扛来的"),
  rwP(RW_U[1],"我们还打了赌，谁猜错就请吃面，我断言，今晚你们拳馆会输"),
  ...(h("rin")?[rwS("rin","happy","叔叔猜错过几次了"),rwP(RW_U[2],"每次"),rwS("rin","surprised","……准确率刚好百分之零，是非常有价值的数据，请叔叔继续猜我们输")]
   :[rwP(RW_U[2],"他每次都猜错，我已经吃面吃饱三个月了")]),
  rwN("布条还拉着，全场开始有人转头来念",{choice:[
   {t:"告诉大叔写错字了",fx:rwPick("w2","fix",rwMor(2)),then:[rwP(RW_U[0],"啊！马上改！"),rwN("曼叔划掉重写成“诗丽猜”，退后几步得意地欣赏，没有人敢再说了 · 士气 +2")]},
   {t:"跟“诗里男”的布条合照",fx:rwPick("w2","photo",rwRep(.1)),then:[rwN("那张照片到处被分享，第一则留言写着：“女子拳赛的诗里男拳馆，看不懂但支持” · 名望 +0.1")]},
   {t:"问他们为什么跟来这么远的地方",fx:rwPick("w2","why",rwMor(3)),then:[rwP(RW_U[2],"我老婆不在了，孩子去曼谷工作……那天你们拳馆的孩子踢了一脚，我那一年来第一次笑了"),rwN("曼叔和满叔同时大声吸着甘蔗汁，假装没听到 · 士气 +3")]}]})]},
 w4:{need:G=>rwDone(G,"w2")&&rwBt(G)>=6&&rwGap(G,3),bg:"night",s:(G,D,h)=>[
  rwN(`后台，${D.name}，穿夏威夷衫的推广人递来特别赛出场费的信封，比说好的薄了一半`),
  rwP("蓬老板","别想太多嘛，经理，女生全国都是这个价，男生打得久，更痛，观众也多"),
  ...(h("ploy")?[rwS("ploy","sad","这句话我从十七岁就听到现在……一字不差")]:[rwC("这句话我听了三十年了，一字不差")]),
  rwN("桌上摊着售票簿，今晚的票下午就卖完了，让观众站起来看的，是诗里猜拳馆那一场",{choice:[
   {t:"指着簿子上的票房，要求全额",fx:rwPick("w4","book",G2=>{G2.cash+=12000;}),then:[
     ...(h("rin")?[rwS("rin","happy","今晚的票比上次多卖了两倍，上次没有女子拳赛……要我除给你看吗")]:[rwN("你翻到上次的那页，没有女子拳赛的那次，票只卖出一半")]),
     rwP("蓬老板","……好啦好啦，全额就全额，下次我先把簿子收起来"),rwN("拿到全额出场费 · 金钱 +฿12,000")]},
   {t:"“那问问观众好吗”",fx:rwPick("w4","crowd",rwRep(.3)),then:[rwN("你拉开布帘，三位大叔刚好站在那里，不知道偷听多久了"),rwP(RW_U[0],"那也退我们一半钱啊！我们看的就是女生打拳！"),rwP(RW_U[1],"退钱！退钱！"),rwN("整排人不知道在讲什么就跟着喊，蓬老板赶紧掏出第二个信封 · 名望 +0.3")]},
   {t:"收下那一半，然后送给打开场赛的小女生",fx:rwPick("w4","kid",rwAll(rwMor(5),rwB(["kati","ploy"],2))),then:[rwN("那孩子在观众还没来的时候打第一场，出场费是一个便当，她用双手接过信封，弯腰行礼到拳套碰到地板"),rwP("开场赛的孩子","我要拿去买护胫！……然后一半给妈妈"),rwN("蓬老板站在后面看着，什么都没说 · 全馆士气 +5")]}]})]},
 w6:{need:G=>rwDone(G,"w4")&&rwBt(G)>=10&&rwGap(G,3),bg:"temple",s:(G,D,h)=>{const g=["kati","mali","ploy","rin","fah"].find(h)||null,L=g?G.F[g].name:"丹师傅";return [
  rwN("天还没亮，看管擂台的崔叔打电话来，声音跟那天不一样"),
  rwP("崔叔","经理……我孙女八岁，她在电视上看到你们拳馆，说想打拳，昨天我带她去擂台"),
  rwP("崔叔","她已经看得懂牌子了，她问我：“外公，为什么我要用钻的？”……我答不出来"),
  rwN("回程时，没有人提议，拳馆的车却自己转往寺庙旁的那座擂台，一个绑着双马尾的小女孩站在牌子前，手里抓着比脸还大的拳套",{bg:"temple_dusk"}),
  rwP("米米","姐姐，姐姐也要用钻的吗"),
  rwN(`${L}蹲下来跟她平视，然后回头看经理`,{choice:[
   {t:`${L}牵着小妹妹，跨过最上面的围绳`,fx:rwPick("w6","over",g?rwB([g],4):rwMor(4)),then:[
     ...(g==="kati"?[rwS("kati","sad","也有人这样牵过我的手……他说：“在这里，你永远都可以跨过去”")]:[]),
     rwN(`${L}用一只手臂压下最上面的围绳，另一只手抱着米米跨了过去，没有打雷，也没有什么失灵，只有小孩的笑声`)]},
   {t:"把螺丝起子递给崔叔",fx:rwPick("w6","screw",rwRep(.3)),then:[rwN("崔叔握着螺丝起子好久，然后转开第一颗螺丝，涂了四十年的牌子砰地掉到地上，整个空地尘土飞扬"),rwP("崔叔","……比我想的还轻啊"),rwN("拳馆名望 +0.3")]}]}),
  rwN("米米站在擂台中央，打出这辈子第一记空拳，然后一屁股跌坐在地"),
  rwP("米米","外公！我在上面了！"),
  rwN("崔叔背对着大家，说灰尘跑进眼睛里了，明明灰尘早就散了")];}}};
/* ---------- 1) the top rope: at home, one a month at most ---------- */
const RW_CAMP={
 w3:{need:G=>rwDone(G,"w2")&&rwBt(G)>=4&&rwGap(G,3),bg:"camp_day",s:(G,h)=>[
  rwN("星期天早上，一位矮小的白发阿嬷挑着水煮蛋停在拳馆门口，看着招牌好久"),
  rwP("汶玛奶奶","这是阿猜的拳馆对吧……他还在不在"),
  rwC("……猜爷爷已经走了好几年了，奶奶"),
  rwP("汶玛奶奶","嗯，我也这么想，好人都爱赶路"),
  rwN("奶奶放下担子，从格子布巾里拿出一张泛黄的旧拳赛票，票尾印着小字：“附送赛：汶玛小姐 对 谁都可以”"),
  ...(h("kati")?[rwS("kati","surprised","奶奶……奶奶以前打过拳吗！")]:[rwN("全馆的人都围过来看那张票")]),
  rwP("汶玛奶奶","五十年前，打了三十一场，最贵的出场费是一只鸭……很大只哦"),
  rwP("汶玛奶奶","没有人肯当女生的助手，有一晚我在回合间蹲在地上，阿猜就在对角，他把自己的椅子搬过来给我坐，被全庙的人嘘"),
  rwN("丹师傅脱下帽子，什么都没说"),
  rwP("汶玛奶奶","哎，干嘛都一张办丧事的脸，谁会拿靶"),
  rwN("丹师傅轻手轻脚地帮奶奶拿靶，第一拳，帽子飞了，第二拳，丹师傅跌坐在地上"),
  ...(h("fah")?[rwS("fah","surprised","奶奶奶奶！！现在就教珐那招！！")]:[rwC("……一只鸭也太便宜了，奶奶")]),
  rwN("奶奶坐着休息，剥蛋分给大家",{choice:[
   {t:"“星期天可以来拳馆教我们吗”",fx:rwPick("w3","teach",G2=>{for(const f of roster(G2))f.exp=(f.exp||0)+8;}),then:[rwP("汶玛奶奶","学费一天一只鸭……开玩笑的，买奶奶的蛋就够了"),rwN("全馆吃了两个星期的水煮蛋 · 全员经验 +8")]},
   {t:"“奶奶在擂台上还有什么想做的事吗”",fx:rwPick("w3","wish",rwMor(4)),then:[rwP("汶玛奶奶","三十一场，奶奶每次都从最下面钻……也有点想知道，从上面能看到什么"),rwP("汶玛奶奶","可是膝盖已经退休了，孩子，算了，吃蛋吧"),rwN("全馆没有人忘记那句话 · 士气 +4")]}]}),
  rwP("汶玛奶奶","对了，阿猜跟我说过，总有一天要开一间，每个女生都有椅子坐的拳馆"),
  rwN("奶奶一张一张数完训练场的椅子，才挑着蛋回去，背挺得比来的时候还直")]},
 w5:{need:G=>rwDone(G,"w3")&&rwGap(G,4),bg:"camp",s:(G,h)=>{const g=h("fah")?"fah":h("mali")?"mali":h("kati")?"kati":null;if(!g)return [rwN("丹师傅在练习表旁挂了一块新板子，写着“生理痛直接跟师傅说，不用找借口”，然后飞快地走掉")];const n=G.F[g].name;return [
  rwN(`早上五点半，大家都跑步去了，只剩${n}抱着膝盖坐在训练场前面，脸色苍白`),
  rwC("怎么了，腿痛吗"),
  g==="fah"?rwS("fah","angry","没什么！……只是左脚，不对，右脚，不对，鞋子磨脚！"):g==="mali"?rwS("mali","flustered","是鞋子磨脚啦，师傅～"):rwS("kati","flustered","鞋、鞋子磨脚，师傅"),
  rwC("你穿的是拖鞋"),
  rwN(`${n}低下头，丹师傅看着她，再看着她按着肚子的手，然后耳朵一只一只地红了起来`),
  rwC("……噢"),
  rwN("丹师傅抓起机车钥匙，消失了四十分钟，回来时提着便利商店的大袋子，往桌上一倒，卫生棉，十四种"),
  rwC("我不知道用哪种，就全买了……这个写着有翅膀，拳手要翅膀做什么"),
  g==="fah"?rwS("fah","flustered","师傅！！小声一点！！"):rwS(g,"flustered","师傅！小声一点啦！"),
  rwN("袋子底下有一个热水袋和一条巧克力，丹师傅装作不知道它们是怎么来的",{choice:[
   {t:"“以后痛就直接说，那天练轻一点”",fx:rwPick("w5","tell",rwAll(rwB([g],4),rwMor(3))),then:[rwC("嗯，就跟脚踝扭伤一样，硬撑会坏，休息会好，没什么好害羞的"),rwN("那天下午，练习表旁挂了一块小板子，丹师傅的字迹：“肚子痛跟师傅说，不准怪鞋子” · 士气 +3")]},
   {t:"帮丹师傅把十四种排上架子",fx:rwPick("w5","shelf",rwB(["kati","mali","rin","ploy","fah"],1)),then:[rwN("训练场的药架多了一格，像拳套一样按大小排好，再也没有人需要偷偷问别人"),...(h("rin")?[rwS("rin","happy","我做好补货表了……师傅买的夜用型，够用到明年")]:[])]}]}),
  rwC("以前不让女生跨过围绳，就是因为这件事……我跟泰拳过了五十年，今天是第一次问你们痛不痛"),
  g==="fah"?rwS("fah","flustered","……谢了，师傅……巧克力很好吃，不是在夸你哦"):rwS(g,"happy","……谢谢师傅")];}},
 w7:{need:G=>rwDone(G,"w3")&&(rwDone(G,"w6")||!!(G.region.final&&G.region.final.won))&&rwCt(G)>=3&&rwGap(G,3),bg:"letter",s:(G,h)=>[
  rwN("曼谷寄来一封信，信头是金色的，金链花拳场，七十多年来从不让女性上台的老牌拳场"),
  rwN("“今年金链花拳场将首次举办女子泰拳赛，奖金与男子组一分不差，诚邀诗里猜拳馆担任开幕拳馆”",{bg:"camp_night"}),
  ...(h("kati")?[rwS("kati","surprised","一样……一毛都不差吗")]:[]),
  ...(h("ploy")?[rwS("ploy","happy","再念一次啦，“一分不差”那里……再一次就好")]:[]),
  rwC("我年轻的时候在那里打过，门口的牌子写着“女士禁止触碰擂台”，字比拳场的名字还大"),
  rwN("信的最后问，谁会是第一个踏上擂台的女性，整个房间都安静下来，然后大家都想到同一个人"),
  rwN("星期天下午，汶玛奶奶放下蛋担，听完之后摆了摆手",{bg:"camp_day"}),
  rwP("汶玛奶奶","你疯啦，奶奶是卖蛋的，上台的要是拳手"),
  rwN("剥着蛋的手微微抖了一下",{choice:[
   {t:"拿出那张“附送赛”的票，放在她面前",fx:rwPick("w7","ticket",rwMor(3)),then:[rwP("汶玛奶奶","……这张写着谁都可以"),rwN("你划掉“附送”两个字，只剩“拳赛：汶玛小姐”，奶奶看了好久，然后折好收进衣襟里"),rwP("汶玛奶奶","……去就去，可是奶奶要带蛋去卖哦")]},
   {t:"“大家的椅子都齐了，只剩奶奶那一张”",fx:rwPick("w7","chair",rwMor(3)),then:[rwN("奶奶抬头看训练场那排椅子，有一张用粉笔写着：汶玛"),rwP("汶玛奶奶","……阿猜这家伙"),rwP("汶玛奶奶","去就去，可是奶奶要带蛋去卖哦")]}]}),
  rwN("那天傍晚，三位大叔打来订票，说他们已经断言了，这场一定赔钱，全馆的人都大大松了一口气")]},
 w8:{need:G=>rwDone(G,"w7")&&!!(G.region.final&&G.region.final.won)&&gameWeek(G)-(G.region.final.wonAbs||0)>=3&&rwGap(G,2),bg:"final",s:(G,h)=>{const W=rwSt(G).ch;return [
  rwN("金链花拳场，每一层都坐满了，满到得打开大门让人站在街上看，“女士禁止触碰擂台”的牌子已经拆下来，放进储藏室",{show:[]}),
  rwN("后台，汶玛奶奶坐在写着自己名字的椅子上，穿着新筒裙，两边膝盖都在抖"),
  rwP("汶玛奶奶","围绳好高啊，孩子……奶奶用钻的也可以，习惯了"),
  rwN("查芭静静走进来，把一座三阶木梯放在地上，边缘磨得光滑，还有扶手",{show:[{id:"chaba",l:"casual"}]}),
  rwS("chaba","flustered","……做给奶奶的，买蛋的时候量过膝盖……不高"),
  rwS("tabtim","happy","我测试过了哦，奶奶！跳上去十次都没坏！……坏了一次啦，查芭修好了"),
  rwS("baibua","happy","这条披肩是我自己织的，织错了两排，不过我没有拆掉哦"),
  rwS("alicia","happy","所有镜头都在等奶奶，不用对谁笑哦。Just walk."),
  rwN("全场灯光暗下，只留一盏，播报员慢慢念出名字",{show:[]}),
  rwP("播报员","红角……三十一场，最高出场费一只鸭……汶玛·诗里猜小姐！"),
  rwP("汶玛奶奶","……谁准用拳馆的姓氏的"),
  rwC("是猜爷爷，奶奶，从让椅子给你的那晚就写在名册里了，我也是刚刚才发现"),
  rwN("奶奶踏上第一阶，第二阶，第三阶，四地区的冠军各站一角，一起把最上面的围绳压下来"),
  rwN("然后奶奶跨过去了"),
  rwN("两秒钟，没有任何声音，奶奶站在擂台中央，转着身，一层一层往上看，直到看完一整圈"),
  rwP("汶玛奶奶","……噢，原来从上面看到的，是观众的脸啊"),
  rwN("欢呼声大到连担子里的蛋都滚动起来",{choice:[
   {t:"把椅子搬到角落给奶奶坐",fx:rwAll(rwMor(10),rwRep(1),rwB(["kati","mali","rin","ploy","fah","baibua","tabtim","chaba","alicia"],3)),then:[rwN("你把椅子越过围绳放到红角，奶奶坐下，闭上眼睛，仿佛听见五十年前的嘘声，慢慢变成现在的声音")]},
   {t:"在擂台边向奶奶合掌行礼",fx:rwAll(rwMor(10),rwRep(1),rwB(["kati","mali","rin","ploy","fah","baibua","tabtim","chaba","alicia"],3)),then:[rwN("你合掌行礼，旁边的人跟着行礼，然后没有人开口，全场同时举起双手合十")]}]}),
  rwN("最前排，三位大叔拉开新布条，这次写着“诗里猜拳馆”，每个字都写对了，可是拿倒了"),
  rwP(RW_U[2],"我早就断言会很好看"),
  rwP(RW_U[0],"你才没有断言，你在睡觉！"),
  ...(h("kati")?[rwS("kati","happy","经理……从今以后，不管在哪里，我永远都可以跨过去了对吧")]:[]),
  ...(!rwDone(G,"w6")?[]:[rwN(W.w6==="screw"?"崔叔传来手机照片，那块红牌子已经变成擂台前放盆栽的台子，米米每天早上都来浇水":"崔叔传来手机照片，米米正自己跨过最上面的围绳，腿太短，得用跳的")]),
  rwN("最上面的围绳 · 圆满完结 · 拳馆名望 +1 · 全馆士气 +10")];}}};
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
  rwN("四地区冠军第一次坐齐同一张餐桌的晚上，阿丹姨端来一大锅咖喱放下，站着等人称赞"),
  rwS("baibua","happy","lam khanat（超好吃的意思）！"),
  rwIf("fah",[rwS("fah","surprised","lam？喇叭？多大的喇叭？")]),
  rwS("tabtim","happy","saep ili（有够好吃）！"),rwS("chaba","happy","……打得好"),rwS("alicia","happy","So good!"),
  rwN("阿丹姨举着汤勺愣住，一个一个看大家的脸"),
  rwP("阿丹姨","所以到底是好吃还是不好吃"),
  rwIf("rin",[rwS("rin","happy","四句都是好吃的意思，我做好对照表了，贴在冰箱上")]),
  rwN("那天晚上冰箱上贴了一张纸：“好吃 = lam / saep / roi / So good”，后面有人用鬼画符的字补上：“不好吃 = 禁止说”",{choice:[
   {t:"再加一行“肚子饿”",fx:rwB(["baibua","tabtim","chaba","alicia"],2),then:[rwN("早上那一行已经填满了：khai yak / hiu / hiu raeng / Starving，没有人知道哪个才对，不过大家都吃到饭了")]},
   {t:"四种话一口气全用上，称赞阿丹姨",fx:rwMor(3),then:[rwP("阿丹姨","……再来一勺"),rwN("大家看了有样学样，咖喱六分钟就见底了 · 士气 +3")]}]})]},
 {id:"rw_h_dip",bg:"kitchen",c:["baibua","tabtim"],s:[
  rwN("厨房桌上两个石臼面对面摆着，一边是拜布的青辣椒酱，一边是塔婷的伊善鱼辣酱"),
  rwS("tabtim","happy","我的鱼辣酱是全村第一哦！我们村有三十户人家！"),
  rwS("baibua","happy","我的青辣椒酱没参加过比赛……因为没有人敢跟我比"),
  rwN("整个厨房安静下来，拜布用手捂住嘴巴"),
  rwS("baibua","flustered","对、对不起，嘴巴自己讲出来了"),
  rwS("tabtim","surprised","哇，拜布敢下战帖！我鸡皮疙瘩都起来了！来来来，请评审尝尝！"),
  rwC("评审就是我，讲到吃辣没有人赢得过我"),
  rwN("丹师傅两大口一起送进嘴里，三秒过去，眼泪从一只眼睛流了下来"),
  rwC("……我想起我妈了"),
  rwN("大家都转头等经理开口",{choice:[
   {t:"“青辣椒酱比较香”",fx:rwB(["baibua"],3),then:[rwS("baibua","happy","我赢了！……啊，我是说，谢谢"),rwS("tabtim","happy","我认了！不过明天再战，我要多加一把辣椒！")]},
   {t:"“鱼辣酱一吃就停不下来”",fx:rwB(["tabtim"],3),then:[rwS("tabtim","happy","三十户万岁！！"),rwS("baibua","pout","……明天我自己来烤辣椒")]},
   {t:"把两臼混在一起",fx:rwB(["baibua","tabtim"],2),then:[rwN("味道就像同时挨了一记肘击和一脚，大家都再舀一次，阿丹姨要了配方拿去卖，取名“双冠军辣酱”")]}]})]},
 {id:"rw_h_ghost",bg:"gym_night",c:["chaba"],g:["fah"],s:[
  rwN("半夜两点，训练场传来拖铁链的声音，喀啦……喀啦……珐抱着枕头和扫把来敲你的房门"),
  rwS("fah","flustered","喂！我才不怕，只是来问你怕不怕！"),
  rwN("黑暗中，一个长发遮脸的影子蹲在沙包下面，白光从下往上照着下巴"),
  rwS("fah","surprised","啊啊啊啊啊啊！！"),
  rwS("chaba","surprised","……啊"),
  rwN("那影子嘴里咬着手电筒，手上拿着扳手，沙包的铁链搭在肩上"),
  rwS("chaba","flustered","……铁链很吵，我睡不着，所以来修"),
  rwS("fah","angry","早上再修啦！！还有把灯打开！！"),
  rwS("chaba","pout","……开灯会吵醒大家，不好意思"),
  rwN("拳馆所有房间的灯同时亮起",{choice:[
   {t:"帮查芭拿手电筒，直到修好",fx:rwB(["chaba","fah"],2),then:[rwN("十分钟后，珐坐着一支一支地递扳手，扫把还是不肯放"),rwS("chaba","happy","……珐叫得很响，像船的汽笛"),rwS("fah","flustered","那是在称赞吗！？")]},
   {t:"宣布那只鬼叫查芭，爱吃煎饼",fx:rwB(["chaba"],3),then:[rwN("早上有人在沙包下放了香蕉煎饼和一支香，查芭把煎饼吃光，还对那支香拜了拜")]}]})]},
 {id:"rw_h_queue",bg:"dorm_room",c:["baibua","tabtim","alicia"],s:[
  rwN("早上六点，宿舍浴室前排了八个人，里面的莫兰已经唱了二十五分钟"),
  rwP("浴室里的声音","喔～哦～喔咿喔……我就是橘猫啊～"),
  rwS("alicia","pout","塔婷，我七点有拍摄，Please."),
  rwP("浴室里的声音","快好了！还剩两段！"),
  rwS("baibua","happy","没关系，我可以等"),
  rwN("拜布笑得甜甜的，可是左肘靠在门上，门开始发出嘎吱声"),
  rwIf("rin",[rwS("rin","happy","平均每人十一分钟，扣掉塔婷，剩六分钟")]),
  rwN("所有目光转向经理，还有八支牙刷",{choice:[
   {t:"贴上排队表，再放一个回合计时钟",fx:rwMor(3),then:[rwN("从此满三分钟就响铃，丹师傅大喊“回合结束！”，里面的人头上还有洗发精也得出来 · 士气 +3")]},
   {t:"让塔婷搬到拳馆后面的水龙头去唱",fx:rwB(["tabtim"],3),then:[rwN("邻居每天早上都来听，第三天有人拿二十铢钞票做的花环来给她戴上"),rwS("tabtim","happy","经理！洗澡也能赚钱！")]}]})]},
 {id:"rw_h_wai",bg:"river_dawn",c:["baibua","tabtim","chaba","alicia"],g:["kati"],s:[
  rwN("佛日清晨天未亮，卡蒂邀四位冠军一起上练习擂台，不是为了打，是为了跳拜师舞"),
  rwS("kati","happy","爷爷说过，看一个人跳舞，就知道他爱着谁，所以我想看看大家的"),
  rwN("旧喇叭放了半段爪哇笛曲，然后就没声音了"),
  rwS("alicia","happy","没关系，旋律我记得，我的第一位老师每天早上都放给我听"),
  rwN("艾丽西亚轻轻哼着笛声，查芭敲着擂台边缘打出小钹的拍子，缓慢、安静，像海浪"),
  rwN("拜布先跳，双手像莲花一样慢慢绽开，塔婷跨着大步，踏得地板都在震，查芭几乎不动，大家却跟着屏住呼吸，艾丽西亚跪拜的时间比谁都久"),
  rwS("tabtim","sad","……这段低头的动作是爸爸教我的，那时候他还不肯接受我踢腿，可是他教我行礼"),
  rwS("baibua","sad","我的也是爸爸"),rwS("chaba","sad","……哥哥"),rwS("alicia","sad","我的……是第一位老师"),
  rwS("kati","happy","我的……是爷爷"),
  rwN("第一道光刚好照进来，五个人并排站在擂台中央，一个观众都没有，除了经理",{choice:[
   {t:"跟着合掌行礼",fx:rwAll(rwB(["baibua","tabtim","chaba","alicia","kati"],2),rwMor(4)),then:[rwN("五个人同时转过来回礼，直到太阳升过树梢，都没有人开口 · 士气 +4")]},
   {t:"邀丹师傅也上去跳",fx:rwAll(rwB(["baibua","tabtim","chaba","alicia","kati"],2),rwMor(4)),then:[rwC("我已经二十年没跳了……"),rwN("丹师傅每个动作都跳完了，最后一次跪拜时，他面向猜爷爷的照片 · 士气 +4")]}]})]},
 {id:"rw_h_idol",bg:"fair_fest",c:["tabtim","alicia","chaba"],s:[
  rwN("拳馆旁的庙会临时没了乐团，寺庙委员跑来找艾丽西亚，只剩半小时"),
  rwS("alicia","flustered","我只有手机里的伴唱带，而且观众全都是爷爷奶奶……"),
  rwS("tabtim","happy","那就来个莫兰偶像！你唱甜的，我来辣的！"),
  rwS("alicia","surprised","那谁来演奏乐器"),
  rwN("大家都转头看查芭，她正静静啃着玉米"),
  rwS("chaba","surprised","……没有"),
  rwN("五分钟后，查芭面无表情地站在舞台中央打钹，每次都准准踩在拍子上",{show:[{id:"chaba",l:"casual"}]}),
  rwS("alicia","happy","爱你，爱你 Baby～"),rwS("tabtim","happy","爱我又不请吃饭，那就回家去吧！"),rwS("chaba","happy","……锵"),
  rwN("前排的阿嬷站起来跳舞，拐杖丢在地上，佛堂上的师父跟着用手指打拍子，发现你在看就赶紧停下来",{show:[],choice:[
   {t:"跟阿嬷一起跳",fx:rwAll(rwB(["tabtim","alicia","chaba"],2),rwRep(.2)),then:[rwN("那晚的影片叫《锵》，点阅数超过Sportygal真正的歌，全国的人因为一个字记住了查芭 · 名望 +0.2")]},
   {t:"安可“锵”那一段",fx:rwB(["chaba","tabtim","alicia"],3),then:[rwS("chaba","flustered","……锵"),rwN("全场安静了一秒，然后爆出欢呼，查芭的耳朵一路红到后颈")]}]})]},
 {id:"rw_h_moms",bg:"camp",c:["baibua","tabtim","chaba","alicia"],s:[
  rwN("早上六点，四位冠军的手机同时响起，新群组叫“拳手的妈妈们 🌹”，一张玫瑰图写着：星期一早安"),
  rwS("alicia","surprised","谁教我妈传花的图啊！"),
  rwS("tabtim","happy","我妈啦！一天传八张，每个月不到五号就把流量用完！"),
  rwS("baibua","flustered","我妈妈已经传按摩优惠券给大家了……"),
  rwS("chaba","flustered","……爸爸也在群里"),
  rwN("二十三张花的图下面，只有查芭爸爸的一句话：“好”"),
  rwN("四个人往上滑，读昨晚的讯息，笑声慢慢变小"),
  rwP("塔婷的妈妈","孩子比赛的时候，你们会开电视看吗，我一次都看不下去，我都跑去坐在厕所里","tabtim_mom"),
  rwP("艾丽西亚的妈妈","我还以为只有我这样，我都关静音，只看分数","alicia_mom"),
  rwP("拜布的妈妈","那下次比赛的时候，我们开着电话聊好不好，就不用一个人坐着了","baibua_mom_soft"),
  rwP("查芭的爸爸","不错","chaba_dad"),
  rwN("房间里好一阵子没有人说话",{choice:[
   {t:"邀每家人来拳馆一起看下一场",fx:rwAll(rwB(["baibua","tabtim","chaba","alicia"],3),rwMor(3)),then:[rwN("比赛那晚，三位妈妈和一位爸爸坐同一排，手紧紧握到指节发白，没有一个人去厕所 · 士气 +3")]},
   {t:"“也传张花的图回去吧”",fx:rwB(["baibua","tabtim","chaba","alicia"],3),then:[rwN("查芭拍了拳馆前的鸡蛋花传过去，下面写着“想你”，爸爸已读，没有回，过了十分钟，爸爸的头像换成了那朵鸡蛋花")]}]})]},
 /* her own road as a woman who fights: one that hurts a little, one that is just silly */
 {id:"rw_bb_spa",bg:"home_baibua",c:["baibua"],wk:5,s:[
  rwN("拜布的妈妈打电话来，声音很小，水疗馆的按摩师被客人抓住手不放，这个月已经是第二个了"),
  rwN("那个假日拜布开车回家，叫所有按摩师在莲花池边排成一列，最年长的阿嬷六十一岁"),
  rwS("baibua","happy","我只教一招，全世界最简单的"),
  rwS("baibua","angry","“放开！”"),
  rwN("那一声让整棵树的鸟都飞了起来，所有按摩师都吓一跳，包括你"),
  rwS("baibua","flustered","……这是第一招，多半到这招就结束了，如果没结束，再用手肘"),
  rwP("阿坎婆婆","婆婆四十年来都是笑着跟客人道歉，可以那样讲话吗"),
  rwN("拜布没有马上回答，她看向站在柜台后面的妈妈"),
  rwP("拜布的妈妈","……可以，从今以后，我们的水疗馆只对尊重我们的人温柔","baibua_mom_soft"),
  rwN("拜布紧紧咬住嘴唇",{choice:[
   {t:"第一个大喊“放开！”",fx:rwB(["baibua"],4),then:[rwN("整排人跟着喊，阿坎婆婆最大声，然后笑到得坐下来"),rwS("baibua","happy","经理的口音实在不行……不过够大声")]},
   {t:"静静站在拜布旁边",fx:rwB(["baibua"],4),then:[rwS("baibua","sad","我十五岁的时候，要是有人教我这招就好了……今天，我成为那个人了呢")]}]})]},
 {id:"rw_bb_nail",bg:"fair_fest",c:["baibua"],wk:9,s:[
  rwN("盛大的庙会，拜布答应隔壁阿姨六点去跳长甲舞，又答应寺庙委员六点半去表演拳术"),
  rwN("六点二十九分，她穿着全套筒裙跑来找你，六寸长的金指甲十根手指都还戴着"),
  rwS("baibua","flustered","经理！拳套戴不进去！"),
  rwN("你拔下三根，第四根黏得死死的，播报员已经在喊她的名字了",{choice:[
   {t:"“那就用手肘”",fx:rwAll(rwB(["baibua"],3),rwRep(.1)),then:[rwN("拜布戴着指甲上了擂台，跳一段舞，往靶上砍一记肘击，靶裂开了，全寺鸦雀无声，北部歌手当场就编了一首"),rwP("北部歌手","长甲美人舞姿柔～ 谁来招惹，小心她的肘～"),rwN("名望 +0.1")]},
   {t:"直接把拳套套在指甲上",fx:rwB(["baibua"],3),then:[rwN("第一拳，七根金指甲穿出拳套，像刺猬一样，小孩们尖叫连连，跟“利爪仙女”拍照的队伍一路排到寺门口"),rwS("baibua","flustered","我再也不同一天答应两个地方了……")]}]})]},
 {id:"rw_tt_girl",bg:"home_tabtim",c:["tabtim"],wk:5,s:[
  rwN("一个叫小高的十二岁女孩，自己从披迈搭巴士来找塔婷，拳套装在塑胶袋里",{bg:"camp_day"}),
  rwP("小高","橘猫姐姐……妈妈叫我不要再打拳了，她说手臂粗，以后没有人要"),
  rwN("塔婷没有笑，你这才第二次看到她不笑"),
  rwS("tabtim","happy","走！姐姐送你回家，我刚好想吃你家的饭"),
  rwN("披迈的家门前，小高的妈妈双手抱胸站着，她的手臂也很粗，那是扛了一辈子稻谷的手臂"),
  rwS("tabtim","happy","阿姨，我的手臂比你女儿还粗，你看"),
  rwS("tabtim","sad","这双手臂供我弟弟念法律，这双手臂给我妈买了新屋顶……我才没有坐着等谁来要我，我自己选"),
  rwN("小高的妈妈看看自己的手臂，再看看女儿"),
  rwP("小高的妈妈","我只是怕她痛……不知道该怎么说，才讲成那样"),
  rwN("塔婷转头看你，像在等你帮忙接话",{choice:[
   {t:"“拳馆有医生、有师傅，休息的规定样样都有，可以亲自来看”",fx:rwAll(rwB(["tabtim"],4),rwRep(.1)),then:[rwN("下个星期，小高的妈妈真的来坐在擂台边了，还带着糯米饭，连大家的份都有 · 名望 +0.1")]},
   {t:"“妈妈要不要帮女儿拿靶看看”",fx:rwB(["tabtim"],4),then:[rwN("妈妈拿着靶，女儿啪地一脚，妈妈退了一步，眼睛睁得好大"),rwP("小高的妈妈","……再来一次，刚刚妈妈还没准备好")]}]}),
  rwN("回程时，塔婷安静了三个公车站"),
  rwS("tabtim","flustered","那句话……我妈以前也说过，我今天才终于回答了")]},
 {id:"rw_tt_truck",bg:"camp",c:["tabtim"],wk:9,s:[
  rwN("早上五点，一辆大型游行音响车停在拳馆门口，十二个喇叭同时打开"),
  rwP("游行音响车","哈啰测试，哈啰……转告塔婷小姐，妈妈的橘猫，吃饭了没啊孩子，衣服穿厚一点，昨晚妈妈做了不好的梦"),
  rwN("全村的灯一家一家亮起来，狗一只接一只地嚎叫"),
  rwS("tabtim","flustered","妈！！打电话就好了啦！！"),
  rwP("游行音响车","打了你又不接，妈妈就请了大彪哥来，包了三首歌，还剩两首……来，嗨起来！"),
  rwN("第二首歌响起，阿丹姨穿着睡衣走出来，什么都没问就跳了起来",{choice:[
   {t:"让它放完三首",fx:rwAll(rwB(["tabtim"],3),rwMor(4)),then:[rwN("那天早上谁都不用跑步，全馆不到六点就满身大汗，丹师傅记录为“有氧运动” · 士气 +4")]},
   {t:"借麦克风，用喇叭回妈妈的话",fx:rwB(["tabtim"],4),then:[rwN("你把麦克风递给塔婷，她的声音传了三个村子"),rwS("tabtim","happy","吃了啦，妈！我很好！我也想你！"),rwN("大彪哥把声音录下来送回去给她妈妈，妈妈每天早上不听歌了，改听这个")]}]})]},
 {id:"rw_cb_nora",bg:"pier_south",c:["chaba"],wk:5,s:[
  rwN("查芭带你回南部一天，直到抵达运河边的老木造诺拉戏台，她都没说要去哪里"),
  rwP("诺拉舞的彭师傅","来了啊，雅婆婆的孙女……站姿跟你奶奶一模一样"),
  rwN("查芭愣住了，她只是站着，膝盖微弯，背往后挺，手立起来，跟她在擂台上的站姿一样"),
  rwP("诺拉舞的彭师傅","你奶奶跳诺拉舞，那时候大家说女人不能当班主，她还是照样当班主跳，来看的人比男人的戏班还多"),
  rwS("chaba","surprised","……没有人告诉我"),
  rwP("诺拉舞的彭师傅","你爸爸说你不太会讲话，雅婆婆也不太会讲话，所以她用跳的"),
  rwN("师傅把诺拉舞的长甲和旧珠串羽尾放在腿上，查芭一颗一颗地摸着珠子"),
  rwS("chaba","sad","……我以为只有我一个人奇怪"),
  rwN("鼓和铜锣响了起来",{choice:[
   {t:"点点头，让她站起来过去",fx:rwB(["chaba"],5),then:[rwN("查芭跳了三分钟，不如师傅漂亮，可是戏台里没有人移开视线，这是你第一次看见她动起来，却不是在跟谁打"),rwS("chaba","happy","……刚刚说了好多话，看到了吗")]},
   {t:"问师傅雅婆婆是什么样的人",fx:rwB(["chaba"],4),then:[rwP("诺拉舞的彭师傅","害羞、固执，还有，路过的猫每只都要抱一抱"),rwN("查芭一进门就抱在怀里的那只猫，喵了一声"),rwS("chaba","flustered","……不是证据")]}]}),
  rwN("诺拉舞的一只长甲跟着回到拳馆，查芭把它挂在拳套旁边")]},
 {id:"rw_cb_fish",bg:"market_morning",c:["chaba"],wk:9,s:[
  rwN("市场的鱼贩突然拉肚子，请查芭顾摊半小时，你刚好路过看见"),
  rwN("查芭站在摊子后面，手里拿着杀鱼刀，一个一个盯着路过的客人"),
  rwS("chaba","happy","……鱼"),
  rwN("一位大叔停下脚步，慢慢举起双手"),
  rwP("大叔","我、我买就是了"),
  rwS("chaba","happy","……新鲜"),
  rwP("大叔","来两公斤！"),
  rwN("二十分钟后，整摊鱼卖光，还有人排队问“凶姐姐”的摊子几点开，查芭转头看你，一脸茫然",{choice:[
   {t:"教她卖东西时要微笑",fx:rwB(["chaba"],3),then:[rwN("查芭试着笑了一下，客人同时后退一步，然后每人多买了一公斤")]},
   {t:"“这样就很好了”",fx:rwB(["chaba"],4),then:[rwS("chaba","flustered","……卖了四十条，讲了九个字"),rwN("鱼贩回来看到空空的摊子，眼眶湿了，送查芭一包鱿鱼干，外加一份正职")]}]})]},
 {id:"rw_al_real",bg:"local",c:["alicia"],wk:5,s:[
  rwN("艾丽西亚最新比赛影片下，最多人按赞的留言写着：“一句英文一句泰文的歌手，怎么会懂真正的泰拳”"),
  rwS("alicia","happy","我没有生气哦，我只是……看了六遍"),
  rwN("隔天，华富里一位老拳师请她去开幕跳拜师舞，现场的人都举起手机，等着拍她跳错"),
  rwN("艾丽西亚拿下耳环，绑起头发，把手机交给你，赤脚走上擂台"),
  rwN("她跳的不是影片里受欢迎的动作，而是华富里的古老招式，非常慢，那是她十五岁学的，那时还没有人知道她的名字"),
  rwN("手机一支一支慢慢放了下来"),
  rwP("老拳师","这招我以为跟着我师父一起死了……谁教你的"),
  rwS("alicia","sad","我的第一位老师，她说脸蛋漂亮挨拳头时可帮不上忙……所以我每天早上都跳这招，怕忘记"),
  rwN("老拳师取下自己的蒙空，双手递给她",{choice:[
   {t:"她手抖的时候，帮她一起拿着",fx:rwB(["alicia"],5),then:[rwS("alicia","sad","I'm okay. ……不，一点都不好，可是非常好")]},
   {t:"拍照留念，但不上传",fx:rwB(["alicia"],5),then:[rwS("alicia","happy","谢谢你没有上传……真的东西，没有人按赞也没关系，对吧")]}]}),
  rwN("那天晚上，她简短地回了那则留言：“欢迎来拳场看，我们对所有人开放”，按赞数是原留言的三倍")]},
 {id:"rw_al_moo",bg:"night",c:["alicia"],wk:9,s:[
  rwN("艾丽西亚想像普通人一样去吃烤肉锅，戴着帽子、墨镜、口罩、披肩，坐在热腾腾的炉子前"),
  rwS("alicia","happy","这样绝对没有人认得出来"),
  rwN("全店都在看，因为晚上九点只有她一个人戴墨镜"),
  rwP("隔壁桌的阿姨","小姐，你长得好像艾丽西亚哦"),
  rwS("alicia","flustered","不、不是啦！大家都这么说，我叫……淑芬"),
  rwN("烟熏得墨镜一片白，什么都看不见，她夹起一块木炭要去沾酱",{choice:[
   {t:"及时抓住她的筷子",fx:rwB(["alicia"],3),then:[rwS("alicia","surprised","Oh! ……这不是猪肝吗"),rwN("她把东西全脱下来，热得满脸通红，冒着汗，然后吃了七盘，隔壁桌的阿姨偷偷递纸来要签名，她签了“淑芬”")]},
   {t:"“淑芬，猪肝在右边”",fx:rwB(["alicia"],4),then:[rwN("艾丽西亚笑到墨镜掉进汤里，全店同时认出她来，可是没有人举起手机，老板只是多端了一盘肉来"),rwP("老板","给淑芬小姐的，多吃点，明天有比赛"),rwS("alicia","happy","……我爱这个国家")]}]}),
  rwN("从那以后，你手机里她的名字就是“淑芬 🥓”")]}];
for(const e of RW_EV){const x={id:e.id,look:"casual",bg:e.bg,pri:26,
  when:G=>rwIn(G,...e.c)&&(e.g||[]).every(id=>rwH(G,id))&&e.c.every(c=>rwWk(G,c)>=(e.wk||2))&&(!e.wk||(G.F[e.c[0]].bond||0)>=(e.wk>=9?45:35))&&rgdGap(G),steps:[rwMk,...e.s]};
  if(!EVENTS.some(y=>y.id===x.id))EVENTS.push(x);}

/* ---------- 3) seven more chats each ---------- */
const RW_CHATS={
 baibua:[
  ["rwb_nick",["送货员叫我“丝瓜妹妹”已经两个星期了",["怎么不跟他说",1,"第一天就想说了，可是他笑得好开心"],["丝瓜也很可爱啊",2,"……经理不准跟着叫哦！"],["也差不多嘛",0,"一点都不近，丝瓜是汤里的"]],["今天我鼓起勇气说了，他说：“好的，丝瓜妹妹”",["明天我去收货",2,"不要骂他哦……骂一点点可以"],["投降吧",1,"我已经用丝瓜签收了，呜"],["寄一个写着“拜布”的包裹给他看啊", 1, "试过了，他说是印错，还帮我改好了"]]],
  ["rwb_heels",["水疗馆办宴会，妈妈叫我穿高跟鞋，走了三步，我自己就举起防守了",["干嘛举防守",1,"快跌倒了嘛，身体以为自己被踢腿了"],["穿运动鞋去就好了啊",2,"……可以穿吗，我从来没想过"],["很漂亮啊",1,"漂亮归漂亮，可是比被踢还痛"]],["我已经脱下来拿在手上了，赤脚走在莲花池边，舒服极了",["妈妈有说什么吗",1,"妈妈看了看，然后也把她的脱掉了"],["那才是真正的拜布",2,"……嗯，脚凉凉的好舒服"],["小心踩到碎石", 0, "已经踩到了，好痛"]]],
  ["rwb_first",["经理知道吗，我的第一场比赛，对手没来",["那怎么办",1,"裁判举起我的手，我哭了，爸爸安慰了好久"],["轮空胜也是胜啊",0,"我练了三个月，结果只打到空气"],["一定很失望吧",2,"……嗯，那时候很难找到女生对打，全府只有我跟她两个人"]],["现在已经有七个女孩来爸爸的拳馆报名了，我把那张票裱框给她们看",["她们有对手了呢",2,"嗯，再也没有人要跟空气打了"],["也要告诉她们你哭了哦",1,"才不说！我现在是小莲老师了"],["那没来的那个对手呢", 1, "今年才知道，她也在家里哭，是她爸爸不让她来"]]],
  ["rwb_horse",["经理，塔婷知道我怕马了，今天她戴着橡胶马头来练习",["那你怎么办",1,"我给了一记肘击，不是故意的"],["我去没收马头",2,"谢谢经理……它在冰箱里，不知道为什么"],["哈哈",0,"不好笑啦！"]],["现在马头歪一边了，塔婷拿来道歉，还附上糯米饭",["气消了吗",1,"看到糯米饭就消气了"],["歪掉的马头有比较恐怖吗",2,"……恐怖三倍，它在看我"],["要不要让拜布养一匹真的马", 0, "……我两天不跟经理说话"]]],
  ["rwb_scar",["水疗馆客人提到我眉毛上的疤，说好可惜，脸这么漂亮",["你怎么回？",1,"我说：“不可惜，那场我赢了”"],["我喜欢那道疤",2,"……经理这样讲，我得去洗把脸了，好热"],["擦点药膏嘛",0,"……好"]],["然后客人安静了，走之前她问，你们拳馆收不收四十岁的人",["收啊",2,"我就是这样回答的！她已经来了，踢得好重，重到让人担心她在生谁的气"],["那水疗馆还会有客人吗",1,"有啊，练完就来按摩，妈妈高兴得不得了"],["她是不是踢了谁才来的", 1, "我不敢问，不过沙包已经怕了"]]],
  ["rwb_lie",["经理，我说了这辈子第一个谎",["什么谎",1,"珐问我她的新裤子好不好看，我说好看"],["真不敢相信",1,"我也不敢相信，嘴巴自己讲出去了"],["严重吗",0,"很严重，是荧光绿的裤子"]],["现在珐买了一条送我，一模一样的",["只好穿了",2,"我正穿着……每辆车都停下来让我过马路"],["这就是说谎的后果",1,"嗯，我一辈子都不再说谎了"],["好想看照片", 1, "不行！……已经传了，不准放大"]]],
  ["rwb_rest",["今天我一整天都没有笑，试试看",["怎么样？",1,"脸颊好轻松"],["有人问你吗",1,"丹师傅问我是不是牙痛"],["我有注意到哦",2,"……你也看到了吗"]],["后来经理经过，我自己就笑了，不是故意的，这算失败吗",["一点都不算失败",2,"那我就留着，对想笑的人笑"],["明天重新开始算吧",1,"嗯……不过不要经过哦"],["一直笑也很好啊", 0, "……嗯，不过也让脸颊放个假嘛"]]]],
 tabtim:[
  ["rwt_lotto",["经理！我梦到你穿着鸡装！我妈说这一定是明牌！",["几号",1,"妈妈说二，奶奶说七，爸爸说去睡觉"],["为什么是鸡装",1,"我也在问自己，你还带头啼叫哦，声音超好听"],["别想彩券了，去练习",1,"哇，讲得跟我爸一样"]],["结果没有一个人中，不过妈妈把要买彩券的钱拿去买烤鸡，全家都吃饱了",["那就算中了嘛",2,"对！中了我的胃，哈哈哈"],["你常梦到我吗",2,"……问这什么啦！我要去跑步了！"],["有留鸡给我吗", 1, "留了骨头，哈哈……开玩笑的，一只鸡腿在柜子里"]]],
  ["rwt_brother",["我弟弟进律师事务所实习了！！",["好厉害，供弟弟念书的你也很厉害",2,"……你这样讲，我要哭了啦"],["恭喜",1,"谢啦！全村都放鞭炮，狗全跑光了"],["请吃饭啦",0,"哈哈，来来来，一碗泡面"]],["他打电话说，如果当上律师，第一个案子要做小拳手的合约，不收钱，他说他是靠我的拳头长大的",["你的拳头已经走得比擂台更远了",2,"……我主要是用踢的啦，不过很感动"],["你弟弟是个好人",1,"对啊，帅气是遗传我的"],["拳馆可以请你弟弟当律师吗", 1, "可以！不过他的律师费要付我做的凉拌木瓜"]]],
  ["rwt_diet",["我量体重前还要减两公斤，可是阿丹姨在我窗户底下炸鸡",["关窗户",1,"关了，味道从插座孔跑进来"],["我去拜托阿丹姨移炉子",2,"你是我的英雄！"],["吃下去吧",0,"不要考验我的意志力！"]],["过磅了！只超过一百克，我把气吐光就刚刚好了",["这样也行哦",1,"行啊，裁判还鼓掌"],["下次提早三个星期规划减重吧",2,"……好，我知道急速减重不好，以前我们拳馆有孩子昏倒过"],["现在可以吃了吧", 1, "正在吃！阿丹姨把炉子搬回来了！"]]],
  ["rwt_loud",["村长来警告我，说我的笑声超出村界了",["真的吗？",1,"真的！他还带地图来，圈圈一直画到碾米厂"],["我喜欢你的笑声哦",2,"……我被警告的时候不要讲甜言蜜语啦"],["小声一点也不错",0,"我忍过了，结果从鼻子跑出来"]],["现在碾米厂的人打电话来问，昨天怎么那么安静，他们把我的声音当下班铃",["继续笑吧",2,"哈哈哈哈哈！……各位，五点啰！"],["跟碾米厂收钱啊",1,"你真有生意头脑！"],["笑成一段旋律看看", 1, "哈、哈～哈、哈～……村长又打来了"]]],
  ["rwt_nil",["宁哥传讯息来，写着：“吃饭了没”",["哪里奇怪了",1,"经理！宁哥十六年没问过我吃饭的事了！"],["回了吗",1,"我盯着看一个小时了，怕他传错人"],["这不是很好吗",2,"……嗯，好到我都怕"]],["我回他：“吃了，哥呢”，他传了一张炒饭的照片，荷包蛋焦了",["邀他来拳馆吃啊",2,"……他回：“有空再说”，你知道吗，对宁哥来说，那就是一定会来"],["你们全家煎蛋都会焦耶",1,"哈哈，是血统啦！"],["直接问他是不是想你", 1, "不行！他会关机逃走！"]]],
  ["rwt_ribbon",["村里的小孩全班手臂绑着橘色布条去上学，老师问他们在抗议什么",["抗议什么",1,"不是抗议！他们说是橘猫的臂环！"],["你已经是偶像了",2,"……我以前也那样绑过爸爸的布，偷偷从晒衣绳上拿来的"],["老师有说什么吗",1,"老师也要了一条"]],["还有三个男生也绑了，他们说想踢得像女生一样厉害",["这句话很好",2,"对吧！我小时候大家骂人都说“踢得像女生”，现在变成称赞了"],["全部都教吧",1,"没问题！星期六我收七个人，来了四十个"],["那学费呢", 1, "用笑声付，一人三声"]]],
  ["rwt_quiet",["经理，今天我没有笑话",["没有也没关系",2,"……真的吗，你不会无聊吗"],["怎么了吗",2,"没关系，只是有点累，平常我都会先想好笑话"],["再想想看",0,"好，有一只鸡……没有，真的没有"]],["只是想打个招呼，我一个人坐着看擂台的灯，也蛮有意思的",["我下去陪你坐",2,"来啊，带水来……不用说什么哦"],["好好休息",1,"嗯，好梦，要是梦到鸡，跟我说"],["那晚安啰", 0, "晚安……我再坐一会儿"]]]],
 chaba:[
  ["rwc_word",["……茉莉要我练习每天说十句话",["今天说到第几句了",1,"……这是第二句"],["这句也算吗",2,"……三，谢谢"],["不用勉强",1,"……不勉强，想试试，四"]],["……巷口的狗叫什么名字，五……珐为什么那么大声，六……经理今天吃饭了吗，七",["吃了，你呢",2,"……吃了，八……你问我，很开心，九"],["还剩三句哦",1,"……晚安，八，晚安，九，晚安，十"],["巷口的狗叫米糕", 1, "……米糕，八，好名字，九……谢谢，十"]]],
  ["rwc_cat",["……拳馆旁边的猫，在我鞋子里生小猫了",["几只",1,"……左边四只，右边一只"],["那你穿什么练习",2,"……珐的鞋，她还不知道"],["把小猫移出来啊",0,"……不行，它们在睡"]],["……取好名字了，北、伊善、中、南，右边那只叫经理",["为什么那只叫经理",2,"……它自己睡，可是大家都跑去睡在它身上"],["好好照顾哦",1,"……在看着，从凌晨四点开始"],["那北跟南会打架吗", 1, "……会，南赢，静静地赢"]]],
  ["rwc_boat",["……小时候，有些渔夫不让女生踩船头",["就跟擂台围绳一样",2,"……嗯，一样"],["那你怎么办",1,"……踩了，凌晨四点，没人看见"],["那是他们的信仰嘛",0,"……嗯"]],["……爸爸看见了，爸爸没说什么，他在船头绑上新的彩布，说：“站稳”",["你爸爸好帅",2,"……帅，可是比我还不说话"],["一直稳稳站到今天了呢",2,"……在擂台上也用那个姿势"],["现在他们肯了吗", 1, "……肯了，每艘新船都叫我去踩，说会带来好运"]]],
  ["rwc_gift",["……珐生日，我送她钳子",["钳子？",1,"……好钳子，不锈钢"],["珐怎么说",1,"……尖叫，不知道是高兴还是吓到"],["要不要送点甜美的东西",1,"……粉红色的钳子"]],["……今天珐拿钳子去跟大家炫耀，说：“别人都没有”",["你很懂珐嘛",2,"……她每星期都弄坏置物柜，想说用得到"],["那我生日会收到什么",2,"……准备好了，不说……不是钳子"],["珐拿钳子来做什么", 1, "……夹零食，说很帅"]]],
  ["rwc_song",["……卡拉OK，四十一分",["进步三分了！",2,"……你还记得"],["唱什么歌",1,"……大象歌，机器里没有别的我会的，所以大家都得做动作"],["那机器好狠",1,"……嗯，塔婷一百分，不公平"]],["……别桌的人也做了象鼻，全店都做",["你把全店都变成大象了耶",2,"……老板送了炸香蕉"],["下次我帮你选歌",2,"……要短的，歌词少的"],["我也想去", 2, "……来啊，经理当象鼻"]]],
  ["rwc_hug",["……经理，问题，抱人要几秒",["没有规定啦",2,"……没有规定，好难"],["三秒",1,"……太短"],["问这个干嘛",1,"……茉莉输了，想抱她，可是怕时机不对"]],["……抱了，茉莉哭得更厉害，我做错了吗",["没有错，那代表你做对了",2,"……奇怪，不过我记住了"],["她大概一直在等那个拥抱",2,"……十九秒，有数"],["问问茉莉看看", 1, "……问了，茉莉说：“再一次”"]]],
  ["rwc_sea",["……今晚下雨，可是睡着了，起来跟你说一声",["太好了呢",2,"……嗯，高兴"],["特地醒来跟我说吗",2,"……睡着了，然后想到经理可能会想知道"],["回去睡吧",1,"……嗯"]],["……就这样，继续睡了",["晚安",1,"…zzz"],["下次也要跟我说哦",2,"……每场雨都说"],["明天见", 1, "……嗯，明天见"]]]],
 alicia:[
  ["rwa_thai",["有人问我“懒惰”的英文是什么，我回答“Sunday”",["答对了",2,"对吧！米妮给我零分"],["是 Lazy 啦",0,"我知道啦！只是那时候是星期天"],["你是不是累了",2,"……一点点，不过是好的那种累"]],["那泰文的“kreng jai”呢，我一直没办法翻译给外国粉丝",["就是先顾虑别人，才想到自己",2,"……那这间拳馆所有人就是翻译了"],["没有办法翻译的",1,"那我就直接教他们说 Kreng jai"],["举个例子看看", 1, "比如“没关系”，明明很有关系……对吧"]]],
  ["rwa_muscle",["裁缝说袖子又得放宽了，今年第三次",["代表出拳更重了",2,"我就是这样回他的！"],["穿无袖啊",1,"Good idea. 还省布料"],["你担心吗",2,"以前会担心，有人叫我穿长袖遮起来"]],["今晚演唱会我穿无袖，结果有块灯牌写着：“想要艾丽西亚那样的手臂”",["喜欢那块牌子吗",2,"比所有爱心灯牌都喜欢"],["谁举的",1,"大概十岁的小女生，站在椅子上秀肌肉"],["有跟她合照吗", 1, "有，一起秀肌肉，她赢了"]]],
  ["rwa_durian",["我第一次直播吃榴莲，十万人在看，我不知道该摆什么表情",["不喜欢吗？",1,"超喜欢！可是吃下去才想起来，今晚要拍MV，有一幕要在男主角耳边说悄悄话"],["男主角怎么说",2,"他要求用替身"],["去刷牙",0,"刷五次了，它还在"]],["最后导演把剧本改成“各站在马路两边说话”",["那一幕说不定会红哦",2,"真的红了！大家说那个距离好心痛"],["也买榴莲回来给我",2,"已经放在拳馆门口了，丹师傅戴着口罩走过去"],["那支MV叫什么", 1, "《暂时分开一下》，原本叫《再靠近一点》"]]],
  ["rwa_mint",["敏三年来第一次休假，所以我得自己看行程",["撑得住吗",1,"我已经走错大楼两次了，第二次是婚礼"],["请琳帮忙啊",1,"琳寄来十七页的行程表，还有索引"],["谁的婚礼",2,"不知道，不过我唱了一首歌，新娘哭了"]],["我现在才知道敏帮我做了多少事……她连我喝水的时间都写在行事历里",["给敏加薪吧",2,"加了，我还在敏的行事历上，每两小时写一个“喝水”"],["打电话谢谢她啊",2,"她在休假，不能打扰……我改传了一首歌"],["她回来请她吃饭哦", 1, "已经订好了……写在我自己记的行事历上，希望日期没错"]]],
  ["rwa_ring",["有个小孩问我：“姐姐是歌手，为什么要被打”",["那你怎么回答？",1,"我反问她：“你喜欢画画，为什么还要跑来跑去玩”"],["第六十二次被问了",2,"你还记得数字！……对，不过这一题我不觉得累"],["小孩只是随口问问",0,"也是啦"]],["她想了很久，然后说：“那我要当会踢腿的医生”",["世界需要那种医生",2,"对啊！病人一定会准时吃药"],["你改变了那孩子的人生呢",2,"……也可能是她改变了我的，不知道呢"],["那你呢，还想当什么", 1, "能睡八小时的人"]]],
  ["rwa_bus",["六年来我第一次自己搭公车！",["怎么样",1,"车掌小姐超凶的，我喜欢她"],["有人认出你吗",1,"有一位奶奶，她说：“你长得好像牛奶盒上的那个人”"],["很危险耶",1,"珐坐在后座守着我，她以为我没看见"]],["我看人看到坐过了四站，大家都正要回家",["珀洛伊呢？",2,"我也要回家了……拳馆，我是说拳馆"],["我去接你",2,"不用，我想自己走进大门，听到有人大喊：“回来啦”"],["下次记得看站牌哦", 0, "好，珐也睡过站了，我们装作巧遇，一起走回来"]]],
  ["rwa_unfilter",["那个，我上传了一张完全没修的照片，眼睛肿，眉毛裂，头发湿，已经按出去了，来不及删了",["想删吗",1,"第一分钟想，第二分钟……不想"],["那是你最美的一张照片",2,"……我眉毛还裂着，不要讲这种话啦，笑起来会痛"],["大家有说什么吗",0,"还不敢看"]],["第一则留言来自一位我不认识的女拳手，她贴了自己裂掉的眉毛回我，现在已经有两百多道眉毛了",["全国都裂眉了",2,"对！我的贴文下面像医务室，不过大家都在笑"],["你开启了一件事呢",2,"……我只是忘了修图，不过我收下啰"],["那你的眉毛好了吗", 1, "还没，不过两百位新朋友的眉毛，让我没那么痛了"]]]]};
for(const c in RW_CHATS){CHAT[c]=CHAT[c]||[];RW_CHATS[c].forEach((a,i)=>{if(!CHAT[c].some(x=>x.id===a[0]))CHAT[c].push({id:a[0],need:G=>rgdIn(G,c)&&rwWk(G,c)>=1+i,x:a.slice(1).map(q=>[q[0],q.slice(1)])});});}

/* ---------- 3) four more silly nights a region ---------- */
const RW_ODD={
 north:[{t:"饭店前的咖啡店有只叫“冠军”的猫，坐在{g}的计分簿上，没有人敢移开它，大家坐着等它醒来等了两小时",fx:"morale"},
  {t:"{g}去佛塔求胜利，回程才想起忘了报自己的名字，得再爬三百阶楼梯回去",fx:"exp"},
  {t:"卖北部香肠的阿姨问{g}是不是女拳手，然后多送了三圈，说：“我女儿也想打，我还不敢答应……我回去再跟她谈谈”",fx:"morale"},
  {t:"早上六点，村里广播欢迎拳馆，把{g}的名字念错三次，第四次放弃了，改叫“那个很会打的妹妹”",fx:"none"}],
 isan:[{t:"饭店旁的佛本生节缺人扛长布，全馆都被叫去扛，{g}在正中间，看不到路，不知不觉就走到寺庙了",fx:"exp"},
  {t:"卖凉拌木瓜的问{g}要几根辣椒，{g}回答：“照冠军的标准”，那晚全馆每二十分钟就听见一次开冰箱的声音",fx:"tired"},
  {t:"村里小孩戴着鬼面具跑来敲{g}的房门，{g}吓得举起防守，小孩也举起防守，最后变成教拳教到晚上九点",fx:"exp"},
  {t:"饭店老板爷爷吹芦笙哄全馆睡觉，吹得太好听，没有人睡得着，全都爬起来跳舞",fx:"morale"}],
 central:[{t:"饭店前的土地庙供着一副迷你拳套，{g}拜了拜，借一点好运，早上房门口摆着千层糕，没有人承认是自己放的",fx:"morale"},
  {t:"一个梨伽剧团住在同一间饭店，男主角向{g}借镜子化妆，还回来时免费送贴了一边眉钻",fx:"none"},
  {t:"三轮车大叔一路跟{g}讲城市历史，精彩到超过拳场两公里，得跑回来量体重",fx:"exp"},
  {t:"晚上的水上市场，{g}点了十二碗船面，叠得像大楼，老板娘拍了照贴在船边，写着“冠军（吃）”",fx:"morale"}],
 south:[{t:"饭店旁的皮影戏团想让{g}当今晚的角色，人偶的下巴比本人突很多，不过打赢了巨人",fx:"morale"},
  {t:"{g}没问多辣就点了鱼肠咖喱，老板娘问了三次“确定哦”，{g}回答了三次确定",fx:"tired"},
  {t:"村民邀请去看斑鸠比赛，大家要安静两个小时，{g}在最后一分钟打了喷嚏，快输的那只鸟吓得大叫一声，拿到第一名",fx:"morale"},
  {t:"雨大到路断了，拳馆和对手队整晚困在同一间茶馆，{g}跟明天的对手下棋，连输六盘",fx:"none"}]};
for(const r in RW_ODD)RG_ODD[r].push(...RW_ODD[r]);

/* v1.91.533 (Man 24 Dec: "go, but not so many systems it gets confusing · more variety in the win/lose popups for the province champions · more chats"):
   1) RF_CH: the 16 province champions get a habit each — a short entrance before the bout, her own line on the result card, a short scene after.
   2) RF_FOLK: one folk bout per region — boxing with corded hands, the old boxing of Sakon Nakhon, blindfold boxing on nipa leaves, sea boxing on a greased log.
      All four share ONE timing gauge (one tap a turn, first to three). No new menu, stat or currency. Once won, it is done.
   3) four more chats for each regional champion.
   First edition only for the champions' lines (later editions have other names). Ships with region.js. */
const rfN=(t,x)=>Object.assign({n:"nar",t},x||{}),rfS=(id,f,t)=>({n:id,f,l:"casual",t});
/* e: entrance · r: second try · w: she lost (result card) · l: she won (result card) · aw/al: after the bout. "@" = she speaks, otherwise narrator */
const RF_CH={
 chiangrai:{e:["高甘拿着一块白布上了擂台，跪下来把自己角落的地板擦到发亮，裁判站着等了三分钟","@擂台要先弄干净才行……那边也是，脚抬一下哦","裁判乖乖地抬脚让她擦"],
  r:["@又来啦，上次你们拳馆的鞋印，我刷了两天"],
  w:["输了……不过地板还是亮的","我的肘击白净又干净，你的拳头也一样干净呢"],l:["我帮你擦汗哦……擦的是地板上的","谢谢你上擂台前先脱鞋"],
  aw:["高甘把那块白布递过来，布上留着一个诗里猜拳馆的鞋印","@这个印子我不洗，留着看明年该站在哪里"],al:["@要再来哦，我会擦好擂台等你"]},
 nan:{e:["南蓬带着四十个助手走来，全都是同一艘龙舟的桨手，红角挤到围绳都绷紧了","南蓬说话太小声，裁判得把耳朵贴过去，然后转头说：“她说你的鞋很好看”"],
  r:["南蓬又小声说了什么，裁判翻译：“她说想你了”"],
  w:["（小声）你好厉害哦…… ","（小声）四十个桨手全都哭了"],l:["（小声）对不起，会痛吗","（小声）嘿……哟……嘿"],
  aw:["南蓬在赢家耳边小声说了好久，才走回四十个桨手那里","整车的人都问她说了什么，得到的回答是：“完全没听到，可是点头了”"],al:["四十个桨手为输的一方鼓掌，节奏整齐得像在划船"]},
 uttaradit:{e:["通迪戴着断了镜脚的眼镜走上擂台，拿着断柄的雨伞，角落里还有一支裂屏的手机在拍影片","@坏的东西也还能用，断刀将军披猜大人都打胜仗了","然后她对着镜头笑得好灿烂，牙齿白到反光"],
  r:["通迪带着只剩三只脚的角落椅回来了，她坐得稳如泰山"],
  w:["心还没断！……断的只有椅脚","输了还是笑得出来，牙齿都还在"],l:["断刀断一边就够了","赢了！先让我拍照，屏幕裂了可是拍得到哦"],
  aw:["@你知道吗，将军以前也叫通迪，跟我一样，因为他不像别人嚼槟榔，大家叫他白牙通迪","@所以我一天刷五次牙"],al:["@输了就带回去修，坏掉的东西都能修好"]},
 lampang:{e:["比赛时间到了，铁马还没来，广播说她的马车卡在草料店门口，马不肯走","十分钟后，马走到擂台边，铁马直接从马背跳上擂台","@不好意思，它饿了……“它”是指马哦，不是我"],
  r:["这次铁马准时到了，因为已经先买好了草料"],
  w:["连马都在对你点头了，我认输也可以","我每次踹完都会失去重心，马也是这样"],l:["马太高兴，把花环吃掉了","这种踹法是马教我的"],
  aw:["马走过来闻了闻腰带，然后把赢家的花环吃掉一半","@它喜欢你呢，平常它只吃我的"],al:["马把头靠在输家肩上好久，没有人敢动"]},
 udon:{e:["红莲打着哈欠走上擂台，助手端着两杯咖啡跟在后面","@不好意思啦，红莲早上开，过了十一点就合起来了……现在晚上八点耶","她喝光两杯咖啡，眼睛立刻睁得大大的"],
  r:["红莲带了四杯咖啡来，认真程度是上次的两倍"],
  w:["如果是早上七点打，红莲才不会输呢","已经输了哦……那可以去睡了吧"],l:["赢了吗，红莲还以为在做梦","第二杯咖啡刚好发作了"],
  aw:["早上醒来有人传来照片，是红莲清晨六点坐船在莲花湖中央，笑容满面，眼睛亮晶晶的","“下次早上来，带你去看真的红莲”"],al:["红莲挥手道别，然后撞上柱子，因为她已经睡着一半了"]},
 khonkaen:{e:["迈考走上擂台，直接走到对手面前，拿出皮尺量她泰拳短裤的腰围","@这条裤子剪歪了，打完迈考帮你改","等铃响的时候，她又坐着绑了两排扎染线"],
  r:["@还是上次那条裤子吗？迈考看不下去了啦"],
  w:["输可以，可是裤子不能皱","丝线断了可以再接，等一下迈考重新接"],l:["这样密密的膝撞，就叫做织得紧","来，帮你补裤子，打完了也要互相照顾"],
  aw:["回程那天早上，房门口挂着一条扎染丝绸泰拳短裤，裤腰绣着诗里猜拳馆的名字","太漂亮了，没有人敢穿去打"],al:["迈考替输家把裂开的线缝好，才肯下擂台"]},
 buriram:{e:["全场熄灯，一声雷鸣轰隆，然后赛法就站在擂台中央","灯一亮，看见一位大叔站在柱子后面摇着铁皮","@叔叔！不是叫你躲好吗！"],
  r:["又响起一声雷，这次全场先为大叔鼓掌，才为拳手鼓掌"],
  w:["雷不会打中同一个地方两次的……赛法忘了","叔叔！输的时候就不用打雷了啦！"],l:["轰隆！……叔叔，慢了一秒啦","光有拳头不够，还要有音效"],
  aw:["那天晚上真的打了一声雷，赛法拿布盖着头，蹲在擂台边","@别跟别人说哦……赛法怕打雷"],al:["大叔走过来为铁皮摇得太大声道歉，还给了一包糖果"]},
 ubon:{e:["天通走上擂台走得非常慢，慢到出场曲都放完两遍了","@很……高……兴……认……","“识你！”全场观众帮她接完，天通点头致谢……慢慢地"],
  r:["@又……来……","“啦！”观众熟练地替她回答"],
  w:["输……了……啦……","好……美……（指我们的拳头）"],l:["慢慢……可是……会……到","谢……（观众：谢！）"],
  aw:["天通送了一支小小的雕花蜡烛，花纹细到得拿灯照才看得清","问她刻了很久吗，她从擂台门口开始回答，说完时正好走到车边：“……三……个……月”"],al:["@下次……再……","“来哦！”全场一起挥手"]},
 lopburi:{e:["卓通背上趴着一只猴子走上擂台，没有人知道是谁的猴子，连卓通也不知道","猴子抢走裁判的哨子，自己吹了开始","@它不是跟我来的啦，不过它判得很准"],
  r:["这次裁判把哨子在脖子上绑了两圈，猴子看了看，转头抢走了他的领结"],
  w:["猴子给她十分满分，我说不过它","被骗的是我！那是我的招式耶"],l:["骗左边，骗右边，香蕉都不知道跑哪去了！","连猴子都在拍手，看到没"],
  aw:["上车回去时，经理找不到车钥匙，卓通叹了口气，走去跟屋顶上的猴子谈","钥匙拿回来了，用两包花生换的"],al:["猴子走来把半根香蕉放在输家旁边，然后静静走掉"]},
 suphan:{e:["美迈把一本厚厚的教本摊在角落柱上，向全场观众宣布","@我的第一脚在第四十七页哦，有书的人可以翻开来看","真的有三个观众翻开来看"],
  r:["美迈带着第二本教本来，封面写着“修订版”"],
  w:["那招教本里没有耶！……先让我记下来","最后一页写着“输了要行礼”，我来行礼"],l:["跟第九十二页写的一模一样呢","赢了，让我唱一段伊修民谣哦"],
  aw:["美迈请赢家把刚才那招再示范三遍，边做笔记边画图","@这一页我会写上诗里猜拳馆的名字哦，下次再版寄一本给你们"],al:["美迈撕下一张纸给你，上面把刚才输掉那招的破解法，每个步骤都写齐了"]},
 phetchaburi:{e:["莫耿端着一盘椰糖蛋羹走上擂台，第一个就走去找裁判","@要先吃吗？正宗佛丕的糖哦……我没有贿赂哦，只是大家一起分着吃","裁判盯着盘子看了很久，然后难过地说：“我有糖尿病”"],
  r:["莫耿带着新的一盘回来，贴着“少糖配方”，裁判眼眶都湿了"],
  w:["我没有难过啦……要吃椰糖蛋羹吗？","输了也没关系，点心整盘吃光了，就算我赢"],l:["膝撞是不是跟点心盘一样重？","赢了就发点心！……裁判只能闻哦"],
  aw:["佛丕人说话会把“不”放在后面，全馆整晚都在学着讲：“吃不”“困不”“输不”","回程时，丹师傅问是谁把整盘点心吃光的，大家异口同声回答：“知道不！”"],al:["@输了就要补充糖分，带两盘走吧"]},
 chanthaburi:{e:["曼库走过来轻轻敲对手的拳套，侧耳倾听，像在果园里挑榴莲一样","@嗯……声音很实，还没熟，再两回合应该刚刚好","她角落旁边的水果箱，叠得比擂台柱还高"],
  r:["曼库又敲了敲拳套，吓了一跳：“已经熟了！”"],
  w:["熟透了，是我敲错了","皮已经很厚了，竟然还钻得进来"],l:["果然还没熟呢，回去再放一放吧","山竹的壳要捏对地方，不是用砸的"],
  aw:["曼库送了三箱水果，有一颗榴莲写着：“星期四，中午前吃”","星期四中午十二点半吃了，大家一致认为，应该一开始就听她的"],al:["@水果治不了内伤啦，可是很好吃，拿一箱走吧"]},
 chumphon:{e:["经理刚打开烤丸子，还没送进嘴里，一只手从眼前掠过，只剩下竹签","@谢谢哦，超好吃……咦，还没有给我吗？","南鸥嚼着丸子，若无其事地走上擂台"],
  r:["这次经理买了两串丸子，南鸥两串都叼走了"],
  w:["真的没叼到……可以给我丸子安慰一下吗？","输了就饿嘛"],l:["叼一次，分数和丸子都有","今天风很好，飞得很舒服"],
  aw:["南鸥送到车边，手上提着一大包鱿鱼干，说是还丸子的债","车开走之后，才发现放在车顶上的糯米饭不见了"],al:["@拿走一串哦……就是经理的那串"]},
 surat:{e:["南隆裹着浴巾就走上擂台，只看得见眼睛","播报员问准备好了吗，浴巾点了点头","@……嗯"],
  r:["同一条浴巾走上擂台，这次稍微打开了一点点"],
  w:["……你好厉害","……打开了（指防守）"],l:["……关起来","……对不起"],
  aw:["南隆慢慢把脸从浴巾里探出来，然后开始说话","她讲了蚵田的事、渡船的事、家里猫的事，整整四十分钟都没停，牡蛎一打开，就很难再关上"],al:["浴巾里伸出一只手来握手，然后又缩回去"]},
 nakhonsi:{e:["塔隆自己不说话，举起一个突着下巴的皮影人偶替她说","@“三个人一起上也赢不了啦，老大！”……对不起，它嘴巴很坏，我完全没这样想","人偶又转头骂裁判，塔隆双手合十，一个一个地跟着道歉"],
  r:["@“又来了啊，手下败将！”……对不起，真的对不起"],
  w:["“裁判偏心！”……不是啦，他判得很对","“下次一定报仇！”……意思是会多练习"],l:["“这一拳送你！”……对不起，会痛吗？","“滚回家去！”……开车小心哦"],
  aw:["塔隆在擂台后面张起白布，免费演了一出，讲清迈的拳馆攻进洛坤城","经理的皮影肚子非常大，大家笑到从草席上滚下来，只有经理不觉得好笑"],al:["@“活该！”……才不活该，你很厉害，别听它的"]},
 songkhla:{e:["萨米拉侧坐在擂台中央梳头发，灯光刚好打在她身上，十二个观光客排队拍照","@等一下下哦，再三个人就排完了","裁判也去排队了，排在第十三个"],
  r:["萨米拉换了一把新梳子，拍照的队伍比上次更长了"],
  w:["输了没关系，头发不能乱","这一波浪好强啊"],l:["头发都还没乱呢","领腰带前，请让我先梳头发"],
  aw:["@摸了我的头发，就会再回到宋卡哦……大家都这么说","全馆静静排队摸她的头发，丹师傅也是"],al:["萨米拉把输家的头发梳得服服贴贴，再送她回饭店"]}};
const rfFirst=G=>rgEd(G)<=1;
const rfWho=(G,d)=>REGION.oppName(G,d);
const rfL=(G,d,L)=>(L||[]).map(t=>t[0]==="@"?{n:"npc",who:rfWho(G,d),t:t.slice(1)}:rfN(t));
const rfSt=G=>{const R=G.region;return R.folk=R.folk||{won:{},tried:{},n:{}};};
/* a province belt bout with its entrance and its after-scene */
function rfBout(b,T,cb){const G0=G,dest=b.region&&b.region.dest,C=RF_CH[dest];
  if(!C||!rfFirst(G0)||b.region.local||b.region.side||b.region.series){openFight(b,cb);return;}
  const S=rfSt(G0),n=S.n[dest]||0,bg=BGIMG["rgring_"+dest]?"rgring_"+dest:"ring";S.n[dest]=n+1;try{warm(`${ASSET}rgp_${dest}_sheet.webp`);}catch(e){}
  const after=()=>{const L=G.region&&G.region.lastRes,res=L&&L.bid===b.id?L.res:null;if(!res||res==="D"){cb();return;}
    const A=rfL(G,dest,res==="W"?C.aw:C.al);playScene(A,()=>{save();cb();},{bg,look:"casual",fig:{sheet:`rgp_${dest}_sheet.webp`,win:res!=="W"}});};
  playScene(rfL(G0,dest,n?C.r:C.e),()=>openFight(b,after),{bg,look:"fight",fig:{sheet:`rgp_${dest}_sheet.webp`}});}
/* what she says when the bout is over: in her speech bubble over the ring (v1.91.561; it used to be a row on the result card, which now has to fit one screen) */
if(typeof postBubble==="function"&&!window.__rfRes){window.__rfRes=1;const _p=postBubble;
  const wrap=function(){const t=_p.apply(this,arguments);try{const U=UI.fight,r=U.F.result,d=U.b.region&&U.b.region.dest,C=d&&RF_CH[d];
    if(!C||U.b.region.local||U.b.region.side||U.b.region.series||!rfFirst(G)||r.win==="D")return t;
    if(!U.rfSay)U.rfSay=pickR(r.win==="A"?C.w:C.l,G,(r.win==="A"?"rfw_":"rfl_")+d);return U.rfSay;}catch(e){return t;}};
  postBubble=wrap;try{window.postBubble=wrap;}catch(e){}}

/* ---------- 2) four folk bouts, one gauge ---------- */
const RF_FOLK={
 north:{dest:"uttaradit",cid:"baibua",bg:"bg_fair.webp",sc:"fair",name:"缠绳泰拳",ev:" 泰北庙会",
  ask:["拜布跑来敲房门，手里拿着一大捆棉绳","baibua:happy:今晚有庙会哦！是古式缠绳拳，用绳子缠手，不戴拳套……不过只是表演，轻轻打而已，不会真的打哦"],
  arr:["一位大叔坐着一圈一圈替你缠绳，又慢又紧，他说以前要缠上一个小时，观众可以吃完两盘饭等着","baibua:happy:通迪已经在等了哦，她左手的绳子还是断了半条"],
  tip:"箭头会来回移动，在金色区域点一下，先打中三次就赢",hit:["命中！绳子啪地一声","缠绳的大叔点了点头","拜布替你向通迪道歉"],miss:["落空！绳子松掉一圈","通迪露出白牙笑了","大叔叹了口气，重新替你缠好"],
  prize:"超大包炸猪皮，有腰那么高",
  win:{kati:"爷爷以前在我小时候，也这样缠绳给我看……最后那个结，我还记得哦",mali:"茉莉的手好像木乃伊～！冠军木乃伊！",rin:"缠绳花了二十三分钟，打两分钟，值得",ploy:"没有拳套，每一拳都要先想过再出……这样也不错",fah:"帅不帅！拍照了没！重拍，刚才闭眼了！"},
  lose:{kati:"绳子松了……我自己缠了一边，想试试看",mali:"会输都是因为茉莉一直在看炸猪皮啦～",rin:"我解不开绳子……请给我剪刀",ploy:"通迪一辈子都在做这个，输了也不丢脸",fah:"是绳子太滑！……这不是借口哦！"}},
 isan:{dest:"ubon",cid:"tabtim",bg:"bg_night_isan.webp",sc:"fair",name:"古式拳 “猛虎拖尾”",ev:"功德会",
  ask:["寺庙广场传来芦笙和鼓声，塔婷拿着一支麦克风出现","tabtim:happy:今晚有功德会！有沙功那空的古式拳哦，边跳舞边跟着音乐打，还有猛虎拖尾的招式……塔婷来当播报员！"],
  arr:["两位拳手绕着广场跳舞，随着芦笙慢慢踏着三宫步，老人家也起身排成一列跟着跳","tabtim:happy:哎哟喂～！那一角是湄公河畔的美人天通，跳舞慢得像乌龟，可是出拳从来不轻哦，乡亲们！"],
  tip:"箭头会随着芦笙忽快忽慢，在金色区域点一下",hit:["哎哟喂～！结结实实！前排阿嬷的槟榔都飞出去了！","猛虎拖尾好漂亮！吹芦笙的都吹走音了！","跳得美，打得也准！村长说想娶回家当媳妇！"],miss:["哎哟喂～！打到空气！连空气都喊痛了，乡亲们！","明明是第一拍，却跳到第三拍去了！","天通动了！……在动……还在动……终于被打中了！"],
  prize:"一大瓮发酵鱼，盖子封了两层",
  win:{kati:"边跳边打，比拜师舞还难耶，不过好好玩！",mali:"茉莉会跳了～！是阿嬷刚教的，阿嬷比茉莉厉害多了",rin:"芦笙的拍子我数得出来……我承认脚是自己动的，我没有下令",ploy:"猛虎拖尾，要压低，然后等……膝盖有点抱怨，不过值得",fah:"珐才不会跳舞！……刚刚只是跌得很漂亮！"},
  lose:{kati:"我一直在听塔婷播报……笑到打不出去",mali:"天通太慢了，茉莉等到都睡着了～",rin:"她太慢，慢到我算错了整整两秒",ploy:"输给比我沉得住气的人……应该的",fah:"会输是因为歌太好听了啦！"}},
 central:{dest:"chanthaburi",cid:"alicia",bg:"bg_fair_fest.webp",sc:"fair",name:"水椰叶拳",ev:"庙会",blind:1,
  ask:["艾丽西亚走进房间，额头上还绑着蒙眼布","alicia:happy:庙会有水椰叶拳哦！两个人都蒙住眼睛，地上铺满干椰叶，靠听叶子的声音找对方在哪里，听说在春武里那边超红的"],
  arr:["擂台地上铺满干椰叶，踩一下就喀嚓响，全场观众都帮忙报方向，没有一个报对","alicia:happy:曼库也蒙好眼睛了……她正在敲擂台柱，说这根柱子熟了"],
  tip:"蒙上眼睛后，箭头靠近金色区域会消失，听“喀嚓”声，抓好时机点下去",hit:["打中了！……还真的是打中曼库","喀嚓……啪！观众大声欢呼","耳朵好灵啊！艾丽西亚拍手"],miss:["打到擂台柱，柱子什么错都没有","打到裁判，裁判说已经习惯了","曼库和我们擦肩而过，各自走到不同的角落"],
  prize:"一颗大榴莲，上面写着“明天吃”",
  win:{kati:"闭上眼睛真的听得更清楚，还听到经理在加油",mali:"茉莉抱了裁判两次，还以为是对手～",rin:"椰叶一步大约响半秒……我喜欢这项运动",ploy:"看不见也好，不用担心谁在看我们",fah:"珐第一拳就打中了！……打完柱子之后的第一拳！"},
  lose:{kati:"我直接走出擂台了，还找到一摊丸子",mali:"茉莉整回合都背对着曼库吗～",rin:"我已经跟擂台柱道过歉了",ploy:"谁在擂台边吃零食……整回合的喀嚓声都是从那边来的",fah:"谁叫我往左的！谁的左啦！"}},
 south:{dest:"songkhla",cid:"chaba",bg:"bg_pier_south.webp",sc:"pier",name:"海上拳",ev:"海滩庆典",sea:1,
  ask:["查芭静静站在房门口，手里拿着一瓶植物油","chaba:happy:……海上拳。跨坐在水中央的木杆上，先掉下去的输……这瓶用来涂木杆，让它滑"],
  arr:["一根木杆横在水面上，查芭涂油涂得非常认真，认真过头了","chaba:happy:……萨米拉在对面，她戴了三层浴帽护头发"],
  tip:"木杆摇来摇去，箭头落在木杆中央的金色区域时点一下，区域会越来越窄",hit:["萨米拉歪了！不过她先伸手按住浴帽","木杆下面的鱼都游走了","查芭点了一次头，意思是非常好"],miss:["木杆好滑，谁涂的油啊……查芭把头转向别处","歪了四十五度，还没掉下去！","刚好来了一个浪，不是谁的错"],
  prize:"一串两米长的鱿鱼干",
  win:{kati:"我没掉下去！……可是要怎么从木杆上下来，经理帮帮我",mali:"萨米拉掉进水里头发还是那么美～犯规！",rin:"因为重心低才能保持平衡……矮也是有好处的",ploy:"腿夹木杆夹到麻……明天谁来扶我下一下楼梯",fah:"珐没掉！珐没掉—（扑通）……铃响之后的，不算！"},
  lose:{kati:"水温刚刚好耶……让我在这里再待一下下",mali:"茉莉掉得很漂亮对吧～",rin:"我的笔记本湿了，我忘了它在裤子口袋里",ploy:"掉进水里反而好畅快……好久没这样玩了",fah:"有鱼咬珐的脚！真的啦！为什么没有人信！"}}};
const rfT=(L)=>L.map(t=>{const m=/^([a-z]+):([a-z]+):([\s\S]+)$/.exec(t);return m?rfS(m[1],m[2],m[3]):rfN(t);});
function rfDue(G,T){const D=ROAD_DEST[T.dest],r=D&&D.r,X=RF_FOLK[r];if(!X||!rfFirst(G)||T.local||T.series||T.folkSeen||T.cupNight)return null;const S=rfSt(G);
  if(S.won[r]||S.tried[r]===T.abs)return null;const cid=RG_CID[r],R=G.region;if(R.joined&&R.joined[cid])return null;
  return rfBelts(G,r)>=2?{r,X}:null;}
const rfBelts=(G,r)=>Object.keys((G.region.belts||{})[r]||{}).length;
const rfRide=(G,T)=>{const P=T.party||null;return roadRiders(G).filter(f=>CANON_IDS.includes(f.id)&&(!P||P.includes(f.id))&&!(f.injury>=1));};
function rfRun(T,Q,done){const {r,X}=Q,S=rfSt(G);T.folkSeen=1;S.tried[r]=T.abs;const L=rfRide(G,T);if(!L.length){done();return;}rgTouch(G,X.cid);let pick=null;
  playScene([...rfT(X.ask),rfN(`${X.name} · 趣味表演赛，不受伤，不计战绩 · 派谁上场？`,{choice:[...L.slice(0,4).map(f=>({t:`派 ${f.name}`,fx:()=>{pick=f.id;}})),{t:"今晚先休息",then:[rfN("庆典的歌声隐隐约约传到房间，直到深夜")]}]})],()=>{
    if(!pick){save();done();return;}
    playScene(rfT(X.arr),()=>RF_GAME.open(r,pick,won=>rfAfter(T,r,X,pick,won,done)),{bg:X.sc==="pier"?"pier_south":"fair",look:"casual"});},{bg:REGION.hotelBg[r],look:"casual"});}
function rfAfter(T,r,X,id,won,done){const S=rfSt(G),f=G.F[id];if(won)S.won[r]=1;for(const x of roadRiders(G))x.morale=Math.min(100,(x.morale||0)+(won?5:3));rgMeet(G,X.cid,won?2:1);add(G,id,"bond",won?2:1);save();
  playScene([rfN(won?`${f.name} 赢了！奖品是${X.prize}`:`${f.name} 输了，不过观众给的掌声比赢的那边还响`),rfS(id,won?"happy":"flustered",(won?X.win:X.lose)[id]),rfN(` 全团一路笑回饭店 · 士气 +${won?5:3}`)],()=>done(),{bg:X.sc==="pier"?"pier_south":"fair",look:"casual"});}
/* one gauge for all four: a pointer sweeps the bar, one tap a turn, first to three */
const RF_GAME={st:null,
  css(){if(document.getElementById("rgfolk-css"))return;const s=document.createElement("style");s.id="rgfolk-css";s.textContent=`
#rgfolk{background:#120c22}#rgfolk .mbox{gap:10px}#rgfolk canvas{display:block;width:100%;aspect-ratio:16/10;border:3px solid #6b4a32;background:#120c22;image-rendering:pixelated}
#rgfolk .fhud{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:8px;font-weight:700}#rgfolk .fhud span:last-child{text-align:right}#rgfolk .fpip{display:inline-flex;gap:3px;vertical-align:middle;margin:0 4px}#rgfolk .fpip i{width:12px;height:12px;background:#3a2f55;box-shadow:inset 0 0 0 2px #0c0818}#rgfolk .fpip i.on{background:#ffd34d}#rgfolk .fpip.b i.on{background:#ff6b6b}
#rgfolk .fbar{position:relative;height:34px;background:#2a1d3a;border:3px solid #6b4a32;overflow:hidden}#rgfolk .fbar u{position:absolute;top:0;bottom:0;background:#d99a1c;box-shadow:inset 0 0 0 3px #ffe08a;text-decoration:none}
#rgfolk .fbar b{position:absolute;top:0;bottom:0;width:8px;margin-left:-4px;background:#fff;box-shadow:0 0 0 2px #120c22}#rgfolk .ftxt{min-height:3em;margin:0;text-align:center;display:grid;place-items:center}@media (min-width:900px) and (min-height:620px){#rgfolk .mbox{width:min(980px,94vw,calc((100dvh - 300px)*1.6))}}#rgfolk .fbig{width:100%;min-height:60px;font-size:20px;touch-action:manipulation}`;document.head.appendChild(s);},
  el(){return document.getElementById("rgfolk");},
  open(r,id,done){this.css();let el=this.el();if(!el){el=document.createElement("div");el.id="rgfolk";el.className="mgame";document.body.appendChild(el);}
    this.st={r,id,done,X:RF_FOLK[r],a:0,b:0,n:0,phase:"intro",txt:"",act:null};this.draw();
    el.onclick=e=>{const b=e.target.closest("[data-rf]");if(!b)return;const a=b.dataset.rf;if(a==="go")this.turn();else if(a==="again"){Object.assign(this.st,{a:0,b:0,n:0});this.turn();}else if(a==="end")this.close();};
    el.onpointerdown=e=>{if(e.target.closest("[data-hit]")){e.preventDefault();this.hit();}};},
  pips(n,c){return `<em class="fpip ${c}">${[0,1,2].map(i=>`<i class="${i<n?"on":""}"></i>`).join("")}</em>`;},
  zw(n){const S=this.st;return S.X.sea?Math.max(.17,.27-.025*n):S.X.blind?.25:Math.max(.2,.26-.015*n);},
  draw(){const S=this.st,el=this.el();if(!S||!el)return;const f=G.F[S.id],op=rfWho(G,S.X.dest).split(" ")[0];
    el.innerHTML=`<div class="mbox px"><h2>${esc(S.X.name)}</h2><div class="fhud"><span>${esc(f.name)}${this.pips(S.a,"a")}</span><small>先中 3 次获胜</small><span>${this.pips(S.b,"b")}${esc(op)}</span></div>
      <canvas id="rfcv" width="640" height="400" aria-label="${esc(S.X.name)}"></canvas>
      <div class="fbar" id="rfbar"><u id="rfz"></u><b id="rfm" style="left:0"></b></div>
      <p class="ftxt" id="rftxt" aria-live="polite">${esc(S.phase==="intro"?S.X.tip:S.txt)}</p>
      ${S.phase==="intro"?`<button class="btn primary fbig" data-rf="go">开始 ▸</button>`:S.phase==="end"?(S.a>=3?`<button class="btn primary fbig" data-rf="end">去领奖品 ▸</button>`:`<button class="btn primary fbig" data-rf="again">再来一次</button><button class="btn" data-rf="end">到此为止</button>`):`<button class="btn primary fbig" data-hit="1">出拳！</button>`}</div>`;
    this.zone();this.loop();},
  zone(){const S=this.st,z=document.getElementById("rfz");if(!z)return;const w=this.zw(S.n);if(S.z==null)S.z=.5-w/2;z.style.left=S.z*100+"%";z.style.width=w*100+"%";},
  /* where the pointer is: isan walks unevenly like the khaen, the sea rocks like a swing */
  pos(t){const S=this.st,per=(S.X.blind?2100:S.X.sea?1900:1750)-S.n*70,u=(t/per)%2,v=u<1?u:2-u;
    if(S.r==="isan")return Math.max(0,Math.min(1,v+.09*Math.sin(v*Math.PI*4)));if(S.X.sea)return .5-.5*Math.cos(u*Math.PI);return v;},
  turn(){const S=this.st;if(!S)return;S.phase="play";const w=this.zw(S.n);S.z=S.X.sea?.5-w/2:.18+Math.random()*(.64-w);S.t0=performance.now();S.act=null;S.txt=S.X.blind?"听椰叶的声音……":"等时机……";S.sweep=0;this.draw();},
  loop(){const S=this.st,k=S.lk=(S.lk||0)+1;const tk=()=>{if(this.st!==S||S.lk!==k)return;const now=performance.now();
      if(S.phase==="play"){const t=now-S.t0;S.m=this.pos(t);const m=document.getElementById("rfm");if(m){m.style.left=S.m*100+"%";const w=this.zw(S.n),near=S.X.blind&&S.m>S.z-.1&&S.m<S.z+w+.1;m.style.opacity=near?0:1;if(near!==S.near){S.near=near;const tx=document.getElementById("rftxt");if(tx&&S.X.blind){tx.textContent=near?"喀嚓……喀嚓……":"听椰叶的声音……";if(near&&AU.sfx)AU.sfx("ui");}}}
        if(t>9000){this.grade(false);return;}}
      this.paint(now);requestAnimationFrame(tk);};tk();},
  hit(){const S=this.st;if(!S||S.phase!=="play"||performance.now()-S.t0<180)return;const w=this.zw(S.n);this.grade(S.m>=S.z-.012&&S.m<=S.z+w+.012);},
  grade(ok){const S=this.st;S.n++;if(ok)S.a++;else S.b++;S.phase="show";S.act={ok,t:performance.now()};const L=ok?S.X.hit:S.X.miss;S.txt=L[((ok?S.a:S.b)-1)%L.length];AU.sfx&&AU.sfx(ok?"level":"miss");
    const m=document.getElementById("rfm");if(m)m.style.opacity=1;const t=document.getElementById("rftxt");if(t)t.textContent=S.txt;this.el().querySelectorAll(".fpip").forEach((p,i)=>[...p.children].forEach((c,j)=>c.classList.toggle("on",j<(i?S.b:S.a))));
    const b=this.el().querySelector("[data-hit]");if(b)b.disabled=true;
    S.to=setTimeout(()=>{if(this.st!==S)return;if(S.a>=3||S.b>=3){S.phase="end";S.txt=S.a>=3?(S.X.sea?"扑通！萨米拉掉进水里了！":"赢了！"):(S.X.sea?"扑通！我们先掉下去了！":"这次输了，不过观众要求再来一次");this.draw();}else this.turn();},1350);},
  paint(now){const S=this.st,cv=document.getElementById("rfcv");if(!cv)return;const x=cv.getContext("2d"),W=640,H=400,X=S.X;x.imageSmoothingEnabled=false;const bg=img(X.bg);
    if(bg.complete&&bg.naturalWidth){const r=Math.max(W/bg.naturalWidth,H/bg.naturalHeight),w=bg.naturalWidth*r,h=bg.naturalHeight*r;x.drawImage(bg,(W-w)/2,(H-h)/2,w,h);}else{x.fillStyle="#120c22";x.fillRect(0,0,W,H);}
    const me=sheetFor(G.F[S.id]),op=img(`rgp_${X.dest}_sheet.webp`),A=S.act,e=A?now-A.t:9999,fr=Math.floor(now/260)%4,end=S.phase==="end",win=S.a>=3;
    if(X.blind){for(let i=0;i<46;i++){const a=(i*83)%W,b=318+(i*37)%78;x.fillStyle=["#8a7a3a","#a8944a","#6f6230"][i%3];x.fillRect(a,b,44,6);x.fillStyle="#574d26";x.fillRect(a+6,b+6,30,2);}}
    let foot=372,h=250,ax=W*.36,bx=W*.64;
    if(X.sea){for(let y=300;y<H;y+=6){x.fillStyle=(y/6)%2?"#2f6fa8":"#3a82bd";x.fillRect(0,y,W,6);}for(let i=0;i<14;i++){x.fillStyle="#bfe6ff";x.fillRect((i*97+now/40)%W,312+(i*29)%80,26,3);}foot=338;ax=W*.33;bx=W*.67;}
    const rock=X.sea?Math.sin(now/420)*.03:0;let ra=ROW.guard,ca=fr,rb=ROW.guard,cb=fr,da=0,db=0,ta=0,tb=0,ya=0,yb=0;
    if(A&&e<1100&&!end){if(A.ok){ra=ROW.punch;ca=e<140?1:e<700?2:3;db=e>140?Math.min(26,(e-140)/6):0;tb=X.sea&&e>140?.35*Math.sin(Math.min(1,(e-140)/500)*Math.PI):0;}else{rb=ROW.punch;cb=e<140?1:e<700?2:3;da=e>140?-Math.min(26,(e-140)/6):0;ta=X.sea&&e>140?-.35*Math.sin(Math.min(1,(e-140)/500)*Math.PI):0;}}
    if(end){if(win){ra=ROW.win;rb=ROW.idle;}else{rb=ROW.win;ra=ROW.idle;}if(X.sea){if(win)yb=400;else ya=400;}}
    if(rfDance(S)&&!A){da+=Math.sin(now/500)*10;db-=Math.sin(now/500+1)*10;}
    const who=(sh,row,col,cx,flip,tilt,dy,bob)=>{x.save();x.translate(cx,foot+dy);x.rotate(tilt+rock);drawFrame(x,sh,row,col,0,0,h,flip);if(X.blind&&!end&&row!==ROW.win){const s=h/128,k=flip?-1:1;x.fillStyle="#c8283c";x.fillRect(k>0?-20*s:-24*s,-(120.3-42)*s,44*s,11*s);x.fillStyle="#8a1a2a";x.fillRect(k>0?-20*s:-24*s,-(120.3-51)*s,44*s,2*s);}x.restore();};
    if(X.sea){x.save();x.translate(W/2,foot-30);x.rotate(rock);x.fillStyle="#3a2412";x.fillRect(-W*.46,-13,W*.92,26);x.restore();}
    who(me,ra,ca,ax+da,false,ta,ya);who(op,rb,cb,bx+db,true,tb,yb);
    if(X.sea){x.save();x.translate(W/2,foot-30);x.rotate(rock);x.fillStyle="#8a5a30";x.fillRect(-W*.46,-9,W*.92,18);x.fillStyle="#c48a50";x.fillRect(-W*.46,-9,W*.92,5);x.fillStyle="#5e3a1c";for(let i=0;i<9;i++)x.fillRect(-W*.44+i*66,3,30,3);x.restore();
      if(end){const cx=win?bx:ax,q=Math.min(1,(now-(A?A.t:now)-1350)/500);x.fillStyle="#e8f7ff";for(let i=0;i<14;i++){const a=i/14*Math.PI;x.fillRect(cx+Math.cos(a)*90*Math.max(.3,q)-5,350-Math.sin(a)*70*Math.max(.3,q),10,10);}}}
    if(A&&!end&&e>120)pfxDraw(x,"crit-hit",A.ok?bx+db-40:ax+da+40,foot-h*.5,e-120,1.5,!A.ok);
    if(A&&!end&&e>120&&e<420){const cx=(A.ok?bx+db-40:ax+da+40);x.fillStyle="#fff3b0";for(let i=0;i<8;i++){const a=i/8*Math.PI*2,q=18+(e-120)/7;x.fillRect(cx+Math.cos(a)*q-5,foot-h*.5+Math.sin(a)*q-5,10,10);}}},
  close(){const S=this.st,el=this.el();this.st=null;if(el)el.remove();if(S){clearTimeout(S.to);S.done&&S.done(S.a>=3);}}};
const rfDance=S=>S.r==="isan";

/* ---------- 3) four more chats each: the folk bouts, the province champions' group chat, small things ---------- */
const RF_CHATS={
 baibua:[
  ["rfb_group",["通迪建了一个LINE群，叫“北部府冠军”，里面有五个人",["都聊些什么",1,"通迪每天传三张笑脸照，牙齿一天比一天白"],["南蓬打字也很小声吗",2,"字超级小！要放大才看得到"],["马也在群里吗",2,"在哦，铁马帮马注册了LINE，头像是它在吃草"]],["高甘每天晚上都会删旧消息，说群里要保持干净",["那拜布都传什么",1,"传“对不起”……明明还没做错什么"],["处得不错嘛",2,"对呀，以前大家都互相害怕，现在都在交换辣酱食谱了"],["让我也进群",2,"通迪说要先传笑脸照哦"]]],
  ["rfb_rope",["我留着爸爸的一副缠手绳，硬得跟木头一样",["要不要缠缠看",1,"缠了就解不开了，现在用一根大拇指打字"],["爸爸怎么说",2,"爸爸笑了，说这条绳子，我小时候还拿来绑过摇篮"],["我现在过去帮你解",2,"……快点来哦，我没办法上厕所"]],["解开了，手上留着绳子的花纹，好漂亮",["会痛吗？",1,"不痛，像戴着看不见的手套"],["绳子要好好收着哦",2,"嗯，我挂在床头，就在爸爸的笔记本旁边"],["像什么花纹",1,"像奶奶筒裙的花纹……不然就是像酸肉肠"]]],
  ["rfb_sorry",["今天我试着一整天都不说“对不起”",["做到了吗？",1,"撑到七点十五分，走路撞到沙包了"],["跟沙包道歉了吗",2,"沙包好好地待在那里，是我自己去撞它的"],["不用勉强自己啦",2,"……嗯，可是丹师傅说，如果响铃前就跟对手道歉，对方会搞不清楚状况"]],["所以改成说“谢谢”，效果非常好",["沙包怎么说",1,"沙包晃回来撞我，它收下我的谢谢了"],["很好啊",1,"嗯，今天我说了四十七次谢谢，是茉莉帮我数的"],["我也谢谢你",2,"……嗯……这次我不知道该怎么回了"]]],
  ["rfb_fog",["今天早上雾一直降到训练场，完全看不到擂台",["能练习吗",1,"可以，可是踢了三下靶，才发现那是丹师傅的背"],["想家了吗？",2,"一点点，家里起这种雾的时候，妈妈都会煮好粥等我"],["要不要一起出去看",2,"好！我在阳台上……应该是阳台吧，看不见"]],["雾散了，看见大家都站在空地中央喝粥",["谁煮的",2,"珀洛伊煮的，味道跟我妈妈煮的一模一样，她偷偷打电话去问我妈妈"],["还有剩吗",1,"还剩半锅，我盖好盖子，写上你的名字了"],["丹师傅的背还痛吗",1,"师傅说踢得很重很好，还给我打了分数"]]]],
 tabtim:[
  ["rft_mic",["功德会之后，已经有三场比赛请塔婷去播报了！",["酬劳多少",1,"两瓮发酵鱼，加上全程凉拌木瓜吃到饱！我当场就答应！"],["打拳好还是播报好",1,"可以边打边播吗！“塔婷出腿了，乡亲们！哎哟，塔婷中招了！”"],["声音真的很好听",2,"哈哈，我爸也这么说……是真的说哦，昨天打电话来"]],["不过天通托我说，我播太快了，她来不及动",["她讲了很久吗",2,"那一句话讲了十一分钟，我的糯米饭都硬了"],["试着慢慢播报看看",1,"“天……通……踏……”哎哟，我先睡着了！"],["想念擂台吗",1,"想念观众啊，那个欢呼声还留在耳朵里"]]],
  ["rft_thunder",["赛法半夜两点打来，说在打雷，睡不着",["那你怎么办",2,"我对着电话唱莫兰，唱到她睡着，连邻居也睡着了"],["她真的怕打雷啊",1,"真的啊，不过别跟别人说哦……我已经跟七个人说了"],["你心地真好",2,"武里南冠军拳头那么重，胆子却只有一粒米大，我超爱她"]],["早上那位摇铁皮的叔叔，还送点心来谢谢我",["什么点心",1,"椰糖软糕，黏到珐半天说不出话，好安静！"],["那位叔叔到底是谁啊",2,"是她爸爸啦，摇铁皮是想让女儿看起来很厉害……可爱吧"],["有留一点给我吗",1,"放在柜子里了，写着“经理的”，字比柜子还大"]]],
  ["rft_plara",["功德会拿到的那瓮发酵鱼啊……有人把它搬到拳馆后面去了，是谁呢",["是琳吧",1,"猜对了！琳量过，味道可以飘三十米，还画了地图"],["盖子有盖紧吗",1,"盖紧了！……直到今天早上，艾丽西亚问那是什么香水"],["招了吧",2,"就是你吧！我看到脚印了！哈哈，我没生气啦"]],["今晚我做发酵鱼凉拌木瓜给大家吃，这样大家就会相亲相爱",["艾丽西亚能吃吗",2,"吃了三盘哦！还跟那瓮发酵鱼道了一次歉"],["放几根辣椒",1,"你的两根，珐的九根，她说“不辣”，眼睛都红了"],["我等着吃哦",2,"来坐我旁边哦，位子留好了，离糯米饭最近"]]],
  ["rft_step",["我在拳馆门口教小朋友踢腿，那孩子踢到饭锅了",["饭洒了吗",1,"没洒！踢得太准，锅盖刚好盖上，天才！"],["那孩子难教吗",2,"不难啊，以前爸爸也是这样教宁哥的，我都躲在鸡舍后面偷看"],["你是个好老师呢",2,"……以前没有人教我，所以我想教会每一个人"]],["那孩子问：“塔婷姐姐，女生可以踢得比男生更重吗”",["你怎么回答？",2,"我说，去问问那个沙包……就是破掉的那个"],["当然可以",1,"对嘛！结果她跑去宁哥的影片下面问，宁哥直接把她拉黑！哈哈"],["那孩子真幸运",2,"我也很幸运啊……有训练场可以让我教"]]]],
 alicia:[
  ["rfa_blind",["看过水椰叶拳之后，我试着蒙眼做很多事",["都做了些什么",1,"化妆……敏到现在还在笑"],["小心哦",2,"对，我撞到门，还说了“需要签名吗”"],["听到什么了",2,"听到拳馆里大家走路，珐用跑的，珀洛伊拖着脚，琳每十步停一下……你经过我房间时，脚步很轻"]],["没有人看着我的脸，我觉得打得更好了，好奇怪哦",["不奇怪啊",2,"……嗯，平常我都先数镜头，才数对手"],["那关灯练习吗",1,"试过了，丹师傅从楼梯上摔下去了"],["你的脸也很好看啊",1,"嘴巴真甜，我蒙着眼哦，看不到你脸红"]]],
  ["rfa_fruit",["曼库寄来十二箱水果，每一颗都写着该吃的日期",["还是听她的吧",2,"对啊，茉莉提早三小时吃了红毛丹，现在正坐着后悔"],["有我的吗",1,"有哦，“给经理，最累的那天吃”，没有写日期"],["龙眼也要敲吗",1,"琳已经敲了三百颗，说还没找到规律"]],["小时候我只有在片场才吃得到水果，而且是塑胶的",["真的吗？",1,"真的，我咬过一口，那个镜头还真的用上了"],["今天就尽情吃吧",2,"好！我吃山竹吃到手指全紫了，摄影师会不会吓到"],["要我帮你剥吗",2,"……帮我剥一颗，剩下的我想自己学"]]],
  ["rfa_book",["美迈寄来新版教本，第128页有我的图",["画得好看吗",1,"是我被踢中时的线描，写着“错误示范”"],["骄傲吗？",2,"很骄傲！平常都只印我的脸，这本连我的脚都印了"],["那一页帮我签个名",2,"好啊，我会签“已改正”"]],["她还附上伊修民谣的词，我完全念不来",["要我帮你念吗",1,"敏已经念给我听了，敏变成素攀人整整两天"],["唱唱看",2,"“呃……嗯……诶……”比流行歌还难！"],["放进演唱会吧",1,"我正在考虑，伊修混音版，美迈说想当舞者"]]],
  ["rfa_monkey",["卓通来玩，然后我的墨镜不见了六副",["猴子？",1,"对，现在屋顶上有六只猴子，每只都比我帅"],["卓通怎么说",1,"她说“不是我的猴子”，有一只正在跟她挥手"],["要买新的吗？",2,"不用啦……不过你可以陪我去挑哦"]],["有一只猴子把墨镜还回来，然后换走了手机",["糟了",1,"它在直播，四万人在看，比我昨天的直播还多"],["谁去拿回来的",2,"查芭，递上香蕉，然后静静对看两分钟，猴子认输了"],["你现在用谁的手机聊天",1,"敏的……敏正在看猴子直播"]]]],
 chaba:[
  ["rfc_oil",["……厨房的植物油，用光了",["拿去涂木杆了吧",2,"……没有……有……一整瓶"],["我去买",1,"……两瓶……一瓶留着做菜"],["还涂了什么",1,"……楼梯扶手……很滑……先别下来"]],["……珐下楼很快……比以前都快",["珐没事吧",1,"……没事……已经上去再滑下来六次了"],["查芭！",2,"……擦了……对不起……留了一阶"],["在练平衡吗",2,"……嗯……家里在船上练……这里没有船，只有楼梯"]]],
  ["rfc_puppet",["……塔隆寄皮影人偶来，长得像我",["它说什么",1,"……不说话……真的很像我"],["给我看看",1,"……（面无表情的皮影人偶拿着鱿鱼的照片）……鱿鱼比脸还像"],["操作看看嘛",2,"……操作了，人偶说“经理很温柔”……我没说，是人偶说的"]],["……茉莉借去玩，现在人偶整天都在说话",["都说了些什么",1,"……“查芭爱大家”……我没有授权它说"],["真的是那样吗？",2,"……是人偶说的……可是也没说错"],["要拿回来吗",1,"……先给茉莉玩……它比我会说话"]]],
  ["rfc_oyster",["……南隆打来……两小时了，还没挂",["聊什么",1,"……牡蛎的事……还有另一种牡蛎的事"],["你有说话吗",2,"……说了一百一十次“嗯”……她说跟我聊天很开心"],["可以挂掉的",1,"……挂不下去……她才刚打开"]],["……她问我在新拳馆会不会寂寞",["那你寂寞吗",2,"……我说，这里吵得像海浪……很好睡"],["你怎么回答？",1,"……“嗯”……是不寂寞的那种嗯，她听得出来"],["邀她来玩啊",1,"……邀了……她问要带几袋牡蛎来"]]],
  ["rfc_hair",["……萨米拉寄梳子来，说我的头发很可怜",["梳了吗",1,"……梳子断了……头发赢了"],["你的头发本来就很好看",2,"……嗯……海风会帮我梳"],["要不要茉莉帮忙",1,"……茉莉给我编了十四条辫子……像鱿鱼"]],["……听说想回家的话，就去摸美人鱼的头发，就回得去",["想回去吗",2,"……想去看看……不是想回去……是不同的话"],["要不要一起去看看",2,"……去……开拳馆的车……带你去水最清的地方"],["摸过了吗",1,"……改摸自己的头发了……现在想待在这里"]]]]};
if(typeof CHAT!=="undefined"&&typeof RW_CHATS!=="undefined")for(const c in RF_CHATS){CHAT[c]=CHAT[c]||[];RF_CHATS[c].forEach((a,i)=>{if(!CHAT[c].some(x=>x.id===a[0]))CHAT[c].push({id:a[0],need:G=>rgdIn(G,c)&&rwWk(G,c)>=2+i*2,x:a.slice(1).map(q=>[q[0],q.slice(1)])});});}

/* the drawing kit (RMK) lives in src/mgart.js, shared with the camp's own mini-games */
/* v1.91.536 (Man, 24 Dec: "check every regional mini-game, lift the graphics and the play so they're pretty and more fun").
   The four champion mini-games, rebuilt on one full-height stage with the game's own pixel backgrounds and sprites. One verb each, no button mashing:
   RG_MAS hold and let go · RG_RKT stop the needle, then feed the rocket in the air · RG_SAIL steer through the karsts · RG_SING tap on the beat of a real tune.
   Same doors as before: RG_MAS.open(ids,done(q)) · RG_RKT.open(done(best),{title,who,mark}) · RG_SAIL.open(done(won),{storm}) · RG_SING.open(done(q),{bg}). */
/* ---------- 1) Baibua — traditional massage: a ring closes on the pressure point, tap as they meet (the same tap as v1.91.126; the hold-and-release of v536 was too different) ---------- */
const RG_MAS={st:null,N:6,DUR:1.15,el(){return document.getElementById("rgmas");},
 say:{p:{kati:"我快睡着了…",mali:"身子软得像煎饼一样～",rin:"紧绷度下降百分之十二",ploy:"…还行",fah:"哇，一点都不酸了！"},
  s:{kati:"哎呀！经理！",mali:"茉莉要被压扁啦～！",rin:"力道超标了！",ploy:"…这是按摩还是KO",fah:"喂！轻一点！"},
  w:{kati:"好痒，哈哈",mali:"像有只猫走过去一样～",rin:"还没按到筋上",ploy:"…开始按了吗",fah:"再用点力也可以哦"}},
 line(k){const f=this.f();return this.say[k][f.id]||{p:"好舒服啊",s:"哎呀！太用力了",w:"有点轻了"}[k];},
 f(){const S=this.st;return G.F[S.ids[Math.min(S.i,S.ids.length-1)]];},
 open(ids,done){const L=ids.filter(id=>G.F[id]);if(!L.length){done&&done(null);return;}const el=RMK.shell("rgmas");this.st={ids:L,i:0,k:0,hit:{p:0,g:0,m:0},per:[],done,phase:"intro",combo:0,mood:"happy"};
  el.onclick=e=>{const b=e.target.closest("[data-ms]");if(!b)return;if(b.dataset.ms==="go")this.start();else if(b.dataset.ms==="end")this.close();};
  el.onpointerdown=e=>{if(!e.target.closest(".rmst,[data-mstap]"))return;const S=this.st;if(S&&S.phase==="play"){e.preventDefault();this.tap();}};el.oncontextmenu=e=>e.preventDefault();
  if(!this.kd){this.kd=e=>{const S=this.st;if(S&&S.phase==="play"&&(e.key===" "||e.key==="Enter")){e.preventDefault();if(!e.repeat)this.tap();}};document.addEventListener("keydown",this.kd);}
  RMK.music(this.st,"date");this.draw();RMK.loop(this);},
 draw(){const S=this.st;if(!S)return;const f=this.f();
  RMK.hud(this,S.phase==="end"?`<span class="sp"></span><b>莲花他绍水疗</b><span class="sp"></span>`:`<img id="msface" src="${faceSrc(f.id,S.mood)}" alt=""><span class="sp"><b>${esc(f.name)}</b><small id="mssay">疲劳 ${Math.round(f.fatigue||0)}</small></span><span>客人 <b>${Math.min(S.i+1,S.ids.length)}</b>/${S.ids.length}</span>`);
  if(S.phase==="intro"){RMK.pan(this,`<h3>古法按摩</h3>`+RMK.who("baibua","happy","圆圈会往筋上的点缩小，刚好重叠的时候点下去哦"));RMK.ctl(this,`<button class="btn primary" data-ms="go">开始按摩 ▸</button>`);}
  if(S.phase==="play"){RMK.pan(this,"");RMK.ctl(this,`<button class="btn primary" data-mstap>按准穴位！</button>`);}
  if(S.phase==="end"){const R=S.res;RMK.pan(this,`<h3>${R.q>=.8?"轻重刚刚好！":R.q>=.5?"可以哦，再差一点点":"没关系，慢慢练"}</h3>${RMK.stars(R.q>=.8?3:R.q>=.5?2:1)}<div class="res"><span>按准 ${S.hit.p}</span><span>接近 ${S.hit.g}</span><span>失误 ${S.hit.m}</span></div><p class="center">${R.lines.join("<br>")}</p>`);RMK.ctl(this,`<button class="btn primary" data-ms="end">完成 ▸</button>`);}},
 start(){const S=this.st;S.phase="play";S.k=0;S.wait=0;S.got={p:0,g:0,m:0};S.mood="happy";S.pts=[.9,.82,.74,.66,.58,.5].map(u=>({u,st:""}));S.t0=performance.now()+500;this.draw();},
 dur(){return this.DUR-Math.min(2,this.st.i)*.06;},
 /* 0 when the ring appears, 1 when it sits on the point */
 u(now){const S=this.st;return (now-S.t0)/1000/this.dur();},
 tap(){const S=this.st;if(!S||S.phase!=="play"||S.wait)return;const now=performance.now(),u=this.u(now);if(u<.42)return;/* a stray early tap costs nothing */S.prs=now;const d=(u-1)*this.dur();this.grade(Math.abs(d)<.12?"p":Math.abs(d)<.27?"g":"m",d>0);},
 grade(g,hard){const S=this.st,p=S.pts[S.k];p.st=g;S.got[g]++;S.hit[g]++;S.combo=g==="m"?0:S.combo+1;S.wait=1;S.act={g,t:performance.now(),x:S.kx,y:S.ky};
  RMK.pop(this,S.kx,S.ky-52,g==="p"?(S.combo>2?`按准 ×${S.combo}`:"按准了！"):g==="g"?"接近":hard?"慢了一点":"快了一点",g);RMK.sfx(g==="p"?"whrise"+Math.min(8,S.combo):g==="g"?"ui":"miss");
  if(g!=="m")RMK.burst(S,S.kx,S.ky,g==="p"?22:10,g==="p"?["#ffd34d","#ff8ac0","#fff3b0"]:["#a8e67a","#e8ffd0"],150,180,.8,6);
  S.mood=g==="m"?(hard?"surprised":"flustered"):"happy";const F=document.getElementById("msface"),T=document.getElementById("mssay");if(F)F.src=faceSrc(this.f().id,S.mood);if(T)T.textContent=this.line(g==="m"?(hard?"s":"w"):"p");
  S.to=setTimeout(()=>{if(this.st!==S)return;S.wait=0;S.k++;S.t0=performance.now();if(S.k>=this.N)this.patientDone();},g==="m"?620:480);},
 patientDone(){const S=this.st;if(!S||S.phase!=="play")return;S.per.push({id:S.ids[S.i],q:(S.got.p+.6*S.got.g)/this.N});S.i++;if(S.i<S.ids.length){this.start();return;}this.finish();},
 finish(){const S=this.st,tot=S.per.length*this.N,q=(S.hit.p+.6*S.hit.g)/tot,lines=[];
  for(const P of S.per){const f=G.F[P.id];if(!f)continue;const fa=Math.round(8+16*P.q),mo=Math.round(2+4*P.q);f.fatigue=Math.max(0,(f.fatigue||0)-fa);f.morale=Math.min(100,(f.morale||0)+mo);lines.push(`${esc(f.name)} 疲劳 −${fa} · 士气 +${mo}`);}
  rgMeet(G,"baibua",2+Math.round(3*q));G.region.masBest=Math.max(G.region.masBest||0,q);save();S.res={q,lines};S.phase="end";this.draw();RMK.sfx(q>=.8?"level":"ui");},
 skip(dt){const S=this.st;if(S.t0)S.t0+=dt*1000;},
 step(dt,now){const S=this.st;S.dt=dt;if(S.phase==="play"&&!S.wait&&S.k<this.N&&(now-S.t0)/1000>this.dur()+.27)this.grade("m",true);},
 paint(x,W,H,now){const S=this.st,t=now/1000,fy=Math.round(H*.5),wide=W>620;
  if(!RMK.cover(x,"bg_camp_buatasao.webp",0,0,W,fy+30,.86,.35,wide?1:1.05))RMK.grad(x,0,0,W,H,"#3a2458","#1a1030");RMK.grad(x,0,0,W,fy+30,"rgba(30,14,60,.55)","rgba(60,24,50,.18)");
  /* spa deck: planks, posts, silk, lanterns */
  RMK.grad(x,0,fy,W,H-fy,"#8a5632","#4a2a1c");const rows=Math.ceil((H-fy)/26);for(let i=0;i<rows;i++){const y=fy+i*26;x.fillStyle=i%2?"rgba(40,18,10,.18)":"rgba(255,190,120,.06)";x.fillRect(0,y,W,26);x.fillStyle="#3a1e12";x.fillRect(0,y,W,2);for(let k=0;k<W/150+1;k++)x.fillRect(((i*67)%150)+k*150,y,2,26);}
  x.fillStyle="#c98a4e";x.fillRect(0,fy-6,W,4);x.fillStyle="#6a3a20";x.fillRect(0,fy-2,W,6);
  for(const s of [0,1]){const px=s?W-20:0;x.fillStyle="#5a3018";x.fillRect(px,0,20,fy);x.fillStyle="#8a5230";x.fillRect(px+4,0,5,fy);for(let i=0;i<6;i++){const w=(56-i*7)*(wide?1.6:1),sw=Math.sin(t*.9+i*.5+s*2)*4;x.fillStyle=i%2?"rgba(255,214,232,.72)":"rgba(255,238,246,.72)";x.fillRect(s?W-20-w+sw:20,i*(fy*.62/6),w-(s?sw:-sw),fy*.62/6+1);}}
  const lan=RMK.pix("lan",16,24,c=>{c.fillStyle="#7a4420";c.fillRect(6,1,4,3);c.fillStyle="#ffb347";c.fillRect(2,4,12,14);c.fillStyle="#ffe9a0";c.fillRect(5,6,6,10);c.fillStyle="#c8602a";c.fillRect(2,4,2,14);c.fillRect(12,4,2,14);c.fillRect(2,18,12,2);c.fillRect(7,20,2,3);});
  for(let i=0;i<(wide?5:3);i++){const lx=W*(i+1)/((wide?5:3)+1),ly=26+(i%2)*12,g=x.createRadialGradient(lx,ly+20,4,lx,ly+20,80);g.addColorStop(0,"rgba(255,190,90,.38)");g.addColorStop(1,"rgba(255,190,90,0)");x.fillStyle=g;x.fillRect(lx-80,ly-60,160,160);x.fillStyle="#3a1e12";x.fillRect(lx-1,0,2,ly);RMK.put(x,lan,lx,ly,2,{ay:0,r:Math.sin(t*1.3+i)*.06});}
  /* the mat */
  const L=Math.min(W*.94,560,(H-fy)*(wide?1.5:9)),mx=W/2,my=fy+(H-fy)*(S.phase==="play"?(wide?.38:.46):.2),mh=L*.4;x.fillStyle="rgba(20,8,10,.4)";x.fillRect(mx-L/2+6,my-mh*.3+8,L,mh);x.fillStyle="#7a1f3a";x.fillRect(mx-L/2,my-mh*.3,L,mh);x.fillStyle="#e8b23a";x.fillRect(mx-L/2+6,my-mh*.3+6,L-12,mh-12);x.fillStyle="#d9c08a";x.fillRect(mx-L/2+10,my-mh*.3+10,L-20,mh-20);
  x.fillStyle="#c2a56c";for(let i=0;i<(L-20)/14;i++)x.fillRect(mx-L/2+10+i*14+(i%2?0:3),my-mh*.3+10,3,mh-20);
  const f=G.F[S.ids[Math.min(S.i,S.ids.length-1)]],br=Math.sin(t*2)*.5+.5,pl=L*.9,sh=sheetFor(f),hd=mx-pl*.5,by=my+mh*.3;
  /* Baibua kneels behind the mat, over the spot she is teaching */
  const kp=S.phase==="play"&&S.pts[S.k]||null,ku=kp?kp.u:.7,tx=Math.min(hd+pl*ku,W-L*.33);S.bx=S.bx==null?tx:S.bx+(tx-S.bx)*Math.min(1,S.dt*7||0);const bh=L*.52,pr=now-(S.prs||0)<200?5:0;
  drawFrame(x,img("baibua_sheet.png"),S.phase==="end"?ROW.win:now-(S.prs||0)<260?ROW.punch:ROW.idle,S.phase==="end"?Math.floor(t*3)%4:now-(S.prs||0)<260?1:Math.floor(t*2)%4,S.bx-(S.bx>mx?-1:1)*bh*.24,my-mh*.02+pr,bh,S.bx>mx);
  /* the patient sleeps on her back, pillow and blanket */
  x.fillStyle="#5a1830";x.fillRect(hd-2,by-mh*.5,pl*.38,mh*.62);x.fillStyle="#f2e6ff";x.fillRect(hd,by-mh*.48,pl*.37,mh*.56);x.fillStyle="#cdb6ea";x.fillRect(hd,by,pl*.37,mh*.08);x.fillStyle="#ffb0cc";x.fillRect(hd+6,by-mh*.44,pl*.37-12,3);
  x.save();const sk=S.act&&S.act.g==="m"&&now-S.act.t<260&&!RMK.calm()?Math.sin(now/18)*4:0;x.translate(hd+pl*.98+sk,by-mh*.18);x.rotate(-Math.PI/2);drawFrame(x,sh,ROW.win,0,0,0,pl*1.2,false);x.restore();
  {const a=hd+pl*.45,b=hd+pl*1.01,n=Math.round((b-a)/6),top=by-mh*.36-br*3;for(let i=0;i<n;i++){const u=i/n,lift=Math.sin(Math.min(1,u*1.15)*Math.PI)*mh*.1+(u>.86?mh*.06:0),y=top-lift+(i<2?5-i*2:0);x.fillStyle=["#c8386a","#c8386a","#e25a88","#c8386a","#f0c24a","#a02650"][i%6];x.fillRect(a+i*6,y,6.5,by+mh*.12-y);x.fillStyle="#ffb0cc";x.fillRect(a+i*6,y,6.5,3);}x.fillStyle="#7a1f3a";x.fillRect(a,by+mh*.1,b-a,4);}
  /* bowls and herbal compresses in front */
  const ball=RMK.pix("ball",22,24,c=>{c.fillStyle="#efe3c4";c.beginPath();c.arc(11,15,8,0,7);c.fill();c.fillStyle="#d2bf92";c.fillRect(5,18,12,3);c.fillStyle="#8a5a2a";c.fillRect(8,7,6,2);c.fillStyle="#efe3c4";c.fillRect(9,1,4,6);c.fillStyle="#7ab85a";c.fillRect(8,13,3,3);c.fillRect(13,16,2,2);});
  const lot=RMK.pix("lotus",30,20,c=>{RMK.poly(c,"#5a7a9a",3,11,27,11,23,19,7,19);RMK.poly(c,"#ff8ac0",15,1,20,10,10,10);RMK.poly(c,"#ffb3d6",7,4,14,11,4,11);RMK.poly(c,"#ffb3d6",23,4,26,11,16,11);c.fillStyle="#ffe08a";c.fillRect(13,9,4,2);});
  if(S.phase!=="end"&&H-fy>190){const fyb=H-28;if(S.phase==="play"){RMK.put(x,ball,W*.16,fyb,2.4,{ay:1});RMK.put(x,ball,W*.27,fyb+6,2.2,{ay:1,f:1});RMK.put(x,lot,W*.82,fyb+2,2.6,{ay:1});}}
  if(S.phase==="play"){S.pts.forEach((p,i)=>{const X=hd+pl*p.u,Y=by-mh*(p.u>.44?.3:.12)-br*2;if(i===S.k){S.kx=X;S.ky=Y;}
    if(p.st==="p"||p.st==="g"){RMK.put(x,RMK.pix("flw",15,15,c=>{c.fillStyle="#fff";[[6,1],[11,6],[6,11],[1,6]].forEach(q=>c.fillRect(q[0]-1,q[1]-1,5,5));c.fillStyle="#ffd34d";c.fillRect(5,5,5,5);}),X,Y,2);return;}
    if(p.st==="m"){x.fillStyle="#6a5a7a";x.fillRect(X-6,Y-6,12,12);return;}
    const act=i===S.k,s=(act?10:7)+Math.sin(t*6)*(act?1.5:0);x.fillStyle="#2a0c14";x.fillRect(X-s-2,Y-s-2,s*2+4,s*2+4);x.fillStyle="#e8443a";x.fillRect(X-s,Y-s,s*2,s*2);x.fillStyle="#ff8a70";x.fillRect(X-s,Y-s,s*2,4);});
   const p=S.pts[S.k];if(p&&!S.wait){const u=this.u(now),n=30,r0=26;if(u>0){const R=r0+Math.max(-6,(1-u)*92),ok=Math.abs(u-1)*this.dur()<.12;x.fillStyle="rgba(18,8,28,.35)";x.beginPath();x.arc(S.kx,S.ky,r0+9,0,7);x.fill();for(let i=0;i<n;i++){const a=i/n*6.283;x.fillStyle="#ffd34d";x.fillRect(Math.round(S.kx+Math.cos(a)*r0-3),Math.round(S.ky+Math.sin(a)*r0-3),6,6);x.fillStyle=ok?"#ffffff":"#ff8ac0";x.fillRect(Math.round(S.kx+Math.cos(a)*R-4),Math.round(S.ky+Math.sin(a)*R-4),8,8);}x.fillStyle="#e8443a";x.fillRect(S.kx-9,S.ky-9,18,18);x.fillStyle="#ff8a70";x.fillRect(S.kx-9,S.ky-9,18,4);}}}
  RMK.parts(S,x,S.dt||.016);},
 close(){const S=this.st,el=this.el();this.st=null;if(el)el.remove();if(S){clearTimeout(S.to);RMK.back(S);S.done&&S.done(S.res?S.res.q:null);}}};

/* ---------- 2) Tabtim — her father's bang fai: angle, powder, then two feeds in the air ---------- */
const RG_RKT={st:null,MARK:240,PX:5,mk(){return this.st&&this.st.mark||this.MARK;},el(){return document.getElementById("rgrkt");},
 open(done,opt){const el=RMK.shell("rgrkt");this.st={n:0,best:0,shots:[],done,phase:"intro",title:opt&&opt.title,who:opt&&opt.who,mark:opt&&opt.mark,cat:!!(opt&&opt.mark),ang:0,alt:0,cam:0};
  el.onclick=e=>{const b=e.target.closest("[data-rk]");if(!b)return;const a=b.dataset.rk;if(a==="go"||a==="next")this.next();else if(a==="end")this.close();};
  el.onpointerdown=e=>{if(e.target.closest("[data-rkhit],.rmst")){e.preventDefault();this.hit();}};
  if(!this.kd){this.kd=e=>{if(this.st&&(e.key===" "||e.key==="Enter")&&["aim","pow","fly"].includes(this.st.phase)){e.preventDefault();if(!e.repeat)this.hit();}};document.addEventListener("keydown",this.kd);}
  RMK.music(this.st,"mini");this.draw();RMK.loop(this);},
 who(){return this.st.who||"碧哥";},
 draw(){const S=this.st;if(!S)return;RMK.hud(this,`<span>火箭 <b>${Math.min(3,S.n+(S.phase==="show"||S.phase==="end"?0:1))||1}</b>/3</span><span class="sp center"><span>${S.phase==="fly"?"上升":"最高"} <b id="rkalt">${S.phase==="fly"?0:S.best}</b> 米</span></span><span>目标 <b>${this.mk()}</b> 米</span>`);
  const B=t=>`<button class="btn primary" data-rkhit>${t}</button>`;
  if(S.phase==="intro"){RMK.pan(this,`<h3>${esc(S.title||"点燃爸爸的火箭")}</h3>`+RMK.who("tabtim","happy","火箭竖直的时候点一下，火药到金色格时再点一下！飞上天以后，对准圆环点，还能再多飞一点"));RMK.ctl(this,`<button class="btn primary" data-rk="go">开始 ▸</button>`);}
  else if(S.phase==="aim"){RMK.pan(this,"");RMK.ctl(this,B("锁定角度！"));}else if(S.phase==="pow")RMK.ctl(this,B("点火！"));else if(S.phase==="fly")RMK.ctl(this,B("加火药！"));
  else if(S.phase==="show"){const s=S.shots[S.shots.length-1];RMK.pan(this,`<h3>${s.boom?"火药塞太紧，火箭半路炸开了！":`${s.h} 米`}</h3>`+RMK.who("tabtim",s.boom?"flustered":s.h>=this.mk()?"happy":"surprised",s.line));RMK.ctl(this,`<button class="btn primary" data-rk="next">${S.n>=3?"看结果 ▸":"下一支 ▸"}</button>`);}
  else if(S.phase==="end"){const ok=S.best>=this.mk();RMK.pan(this,`<h3>${ok?(S.who?"达到目标！":"比碧哥的还高！"):(S.who?"还没到目标":"还没到碧哥的高度")}</h3>${RMK.stars(S.best>=this.mk()+50?3:ok?2:S.best>=this.mk()-70?1:0)}<div class="res">${S.shots.map((s,i)=>`<span>火箭 ${i+1}: ${s.boom?"炸开":s.h+" 米"}</span>`).join("")}</div>`);RMK.ctl(this,`<button class="btn primary" data-rk="end">回到庙会 ▸</button>`);}},
 next(){const S=this.st;if(S.n>=3){S.phase="end";S.alt=0;S.fly=null;this.draw();RMK.sfx(S.best>=this.mk()?"level":"ui");return;}this.aim();},
 aim(){const S=this.st;Object.assign(S,{phase:"aim",t0:performance.now(),fly:null,alt:0,dx:0,P:[]});this.draw();},
 hit(){const S=this.st,now=performance.now();if(!S||now-(S.last||0)<140)return;S.last=now;
  if(S.phase==="aim"){S.lockAng=S.ang;S.phase="pow";S.t0=now;RMK.pop(this,S.W/2,S.H*.42,Math.abs(S.ang)<5?"笔直！":Math.abs(S.ang)<13?"差点就直了":"歪了哦",Math.abs(S.ang)<5?"p":Math.abs(S.ang)<13?"g":"m");RMK.sfx("choose");this.draw();}
  else if(S.phase==="pow"){const a=Math.abs(S.lockAng),p=S.pow,boom=p>95,pf=p<78?p/78*.8:p<=92?1:1-(p-92)/20;S.phase="fly";S.fly={t:0,boom,tgt:Math.round(330*Math.cos(a*Math.PI/180)**6*pf),ang:S.lockAng,B:[{t:1.35},{t:2.55}]};RMK.sfx("whlaunch");this.draw();}
  else if(S.phase==="fly"){const F=S.fly,b=F.B.find(b=>!b.g&&F.t>b.t-.55&&F.t<b.t+.3);if(!b||F.boom||F.done)return;const d=Math.abs(F.t-b.t);b.g=d<.12?"p":d<.26?"g":"m";const up=b.g==="p"?15:b.g==="g"?8:0;F.tgt+=up;F.kick=up?F.t:F.kick;RMK.pop(this,S.W/2+70,S.ry,up?`+${up} 米`:"没按到",b.g);RMK.sfx(up?"whflame":"miss");if(up)RMK.burst(S,S.rx,S.ry+40,26,["#ffd34d","#ff8a3a","#fff3b0"],220,120,.7,7);}},
 land(){const S=this.st,F=S.fly,h=F.boom?0:F.tgt,ok=h>=this.mk();const line=F.boom?"风把黑烟吹满整个广场，观众哄堂大笑":ok?"整个庙会的人都仰头看到脖子快断了":h>=180?"飞得漂亮，不过还没冲到天顶":Math.abs(F.ang)>20?"歪向稻田，村民乱成一团四处闪躲":"才飞一点点就没力了";
  S.shots.push({ang:F.ang,h,boom:F.boom,line});S.best=Math.max(S.best,h);S.n++;S.phase="show";this.draw();},
 step(dt,now){const S=this.st;S.dt=dt;const e=(now-(S.t0||now))/1000;
  if(S.phase==="aim")S.ang=Math.sin(e*(1.6+S.n*.35)*Math.PI)*38;
  if(S.phase==="pow")S.pow=(1-Math.cos(e*(1.1+S.n*.25)*Math.PI))/2*100;
  if(S.phase==="fly"){const F=S.fly;F.t+=dt;if(F.t>.45){if(F.boom){S.alt+=60*dt;if(F.t>1.25&&!F.done){F.done=F.t;RMK.sfx("kd");RMK.burst(S,S.rx,S.ry,60,["#ff8a3a","#ffd34d","#5a4a5a","#2a2030"],340,200,1.1,9);RMK.pop(this,S.rx,S.ry,"轰！","p big");}}
     else{S.alt+=(F.tgt-S.alt)*(1-Math.exp(-dt*(F.t>3?1.9:1.05)));for(const b of F.B)if(!b.g&&F.t>b.t+.3)b.g="m";
      if(!F.pass&&S.alt>=this.mk()){F.pass=1;RMK.sfx("win");RMK.pop(this,S.W/2,S.H*.3,this.st.who?"达到目标！":"超过碧哥啦！","p big");}
      if(F.t>4&&!F.done){S.alt=F.tgt;F.done=F.t;RMK.sfx(F.tgt>=this.mk()?"pop":"miss");if(F.tgt<this.mk())RMK.burst(S,S.rx,S.ry,18,["#8a7a9a","#c9bfe6"],90,60,.9,7);}}}
   const A=document.getElementById("rkalt");if(A)A.textContent=F.boom?"–":Math.round(S.alt);if(F.done&&F.t>F.done+(F.boom?1:1.7))this.land();}
  const want=S.phase==="fly"||S.phase==="show"?Math.max(0,S.alt*this.PX-S.H*.12):0;S.cam+=(want-S.cam)*Math.min(1,dt*(want<S.cam?4:9));},
 rocket(){return RMK.pix("rkt",20,74,x=>{RMK.poly(x,"#d83a2e",10,1,15,12,5,12);x.fillStyle="#ff8a70";x.fillRect(9,5,2,6);x.fillStyle="#d9b25c";x.fillRect(5,12,10,34);x.fillStyle="#f0d488";x.fillRect(6,12,3,34);x.fillStyle="#a87c34";x.fillRect(13,12,2,34);[["#e84a8a",14],["#4ec3e0",20],["#7ad06a",26],["#e84a8a",32],["#ffd34d",38]].forEach(q=>{x.fillStyle=q[0];x.fillRect(5,q[1],10,3);});RMK.poly(x,"#b52a4a",5,38,1,48,5,47);RMK.poly(x,"#b52a4a",15,38,19,48,15,47);x.fillStyle="#4a3420";x.fillRect(7,46,6,3);x.fillStyle="#c49a50";x.fillRect(9,49,2,24);});},
 paint(x,W,H,now){const S=this.st,t=now/1000,PX=this.PX,cam=S.cam,wide=W>620,top=cam/PX;
  /* the sky darkens as she climbs */
  const k=Math.min(1,top/260),mix=(a,b)=>a.map((v,i)=>Math.round(v+(b[i]-v)*k)),c=a=>`rgb(${a})`;const sk=[mix([38,20,78],[6,6,28]),mix([92,40,120],[20,16,62]),mix([190,84,130],[48,30,98])],skAt=y=>{const u=Math.max(0,Math.min(1,y/H))*2,i=u<1?0:1;return sk[i].map((v,j)=>Math.round(v+(sk[i+1][j]-v)*(u-i)));};RMK.grad(x,0,0,W,H,...sk.map(c));
  for(let i=0;i<70;i++){const sx=(i*137.5)%W,sy=((i*91.7+cam*.18)%(H+20));x.fillStyle=(i+Math.floor(t*2))%9?"rgba(255,255,255,.75)":"#ffe9a0";const s=i%7?2:3;x.fillRect(Math.round(sx),Math.round(sy),s,s);}
  const Y=m=>H*.8-m*PX+cam,cl=RMK.pix("cloud",64,24,q=>{q.fillStyle="#b79ad0";[[14,15,8],[28,11,10],[42,13,9],[52,17,6]].forEach(a=>{q.beginPath();q.arc(...a,0,7);q.fill();});q.fillRect(8,16,48,6);q.fillStyle="#e2cdf0";[[14,13,6],[28,8,7],[42,10,6]].forEach(a=>{q.beginPath();q.arc(...a,0,7);q.fill();});},false);
  const sky=RMK.pix("klan",12,16,q=>{q.fillStyle="#ff9a3a";RMK.poly(q,"#ff9a3a",2,2,10,2,11,12,1,12);q.fillStyle="#ffe08a";q.fillRect(4,8,4,5);});
  for(let i=0;i<16;i++){const m=70+i*24,y=Y(m);if(y<-60||y>H+60)continue;if(i%3===2){for(let j=0;j<3;j++)RMK.put(x,sky,(W*(.1+.31*j)+i*37+Math.sin(t+i+j)*10)%W,y+j*22,2);}else RMK.put(x,cl,((i*173)%W+Math.sin(t*.3+i)*14),y,wide?3.4:2.4,{a:.62,f:i%2});}
  /* ground: the fair, the crowd, the launch frame */
  const moon=()=>{const mx=W*(wide?.8:.78),my=80+cam*.05,m=RMK.pix("moon",40,40,q=>{q.fillStyle="#fff3cf";q.beginPath();q.arc(20,20,17,0,7);q.fill();q.fillStyle="#e6d3a4";[[12,14,5],[25,24,6],[22,10,3],[13,27,3]].forEach(a=>{q.beginPath();q.arc(a[0],a[1],a[2],0,7);q.fill();});},false);const g=x.createRadialGradient(mx,my,20,mx,my,110);g.addColorStop(0,"rgba(255,240,200,.3)");g.addColorStop(1,"rgba(255,240,200,0)");x.fillStyle=g;x.fillRect(mx-110,my-110,220,220);RMK.put(x,m,mx,my,2);};let md=0;if(wide||cam>H*.5){moon();md=1;}
  const gy=Y(0);if(gy-H*.75<H){const gh=wide?Math.max(W*.5625,H*.86):H*.86,g0=gy+H*.2-gh;const im=img("bg_night_isan.webp");if(im.complete&&im.naturalWidth){x.save();x.imageSmoothingEnabled=true;const sw=Math.min(1280,W/gh*720);x.drawImage(im,(1280-sw)*.62,0,sw,720,0,g0,W,gh);const z=skAt(g0),fh=Math.min(150,gh*.3),q=x.createLinearGradient(0,g0-1,0,g0+fh);q.addColorStop(0,`rgba(${z},1)`);q.addColorStop(.35,`rgba(${z},.8)`);q.addColorStop(1,`rgba(${z},0)`);x.fillStyle=q;x.fillRect(0,g0-1,W,fh);x.restore();}
   if(!md){moon();md=1;}
   const up=S.fly&&S.fly.pass,nc=wide?26:11;for(let i=0;i<nc;i++){const k=(i*7+i%3)%4,c=RMK.pix("crowd"+k,30,40,q=>{q.fillStyle=["#2a1a46","#221338","#311d4e","#1d1030"][k];q.beginPath();q.arc(15,12,8,0,7);q.fill();RMK.poly(q,q.fillStyle,4,40,5,26,10,21,20,21,25,26,26,40);if(k===1){q.fillRect(5,10,4,14);q.fillRect(21,10,4,14);}if(k===2){q.beginPath();q.arc(15,3,4,0,7);q.fill();}if(k===3)q.fillRect(6,5,18,4);q.fillStyle="#6a3f7a";q.fillRect(9,5,4,2);q.fillRect(6,25,3,2);},[14,8,26]);
     const b=Math.abs(Math.sin(t*(up?9:3)+i*1.7))*(up?16:4),X=(i+.5)*W/nc,z=wide?2:1.7;if(up||i%3===0){x.fillStyle="#24153a";x.fillRect(X-15*z,gy+H*.2-46*z-b,4*z,24*z);x.fillRect(X+11*z,gy+H*.2-46*z-b,4*z,24*z);}RMK.put(x,c,X,gy+H*.2+8-b,z,{ay:1});}}
  if(!md)moon();
  {const y=Y(this.mk());if(y>-20&&y<H+20){x.fillStyle="#9bf07a";for(let i=0;i<W/16;i++)x.fillRect(i*16+((t*20)%16)-16,y,9,3);x.font="700 15px 'Chakra Petch','IBM Plex Sans Thai',sans-serif";x.textAlign="right";x.lineWidth=4;x.strokeStyle="#120c22";const tx=`${this.who()} ${this.mk()} 米`;x.strokeText(tx,W-10,y-8);x.fillText(tx,W-10,y-8);}}
  const F=S.fly,flying=F&&(S.phase==="fly"||S.phase==="show"),sc=wide?2.6:2.2,rk=this.rocket(),a=(S.phase==="aim"?S.ang:S.lockAng&&S.phase!=="intro"&&S.phase!=="end"?S.lockAng:0)*Math.PI/180,cx=W/2;
  if(!flying||gy<H+200){/* launch frame and Tabtim */const fr=RMK.pix("frame",60,64,q=>{q.fillStyle="#9c7a3c";for(const p of [[10,2,4,60],[46,2,4,60]])q.fillRect(...p);q.fillStyle="#c9a25c";q.fillRect(11,2,2,60);q.fillRect(47,2,2,60);q.fillStyle="#8a6a30";for(let i=0;i<4;i++)q.fillRect(8,10+i*15,44,3);q.fillStyle="#e84a8a";q.fillRect(8,10,44,1);q.fillRect(8,40,44,1);});RMK.put(x,fr,cx,gy+30,sc*.95,{ay:1});
   const hp=S.phase==="end"&&S.best>=this.mk()||F&&F.pass,th=wide?150:112;drawFrame(x,img("tabtim_sheet.png"),hp?ROW.win:S.phase==="fly"?ROW.guard:ROW.idle,Math.floor(t*4)%4,cx-(wide?170:W*.29),gy+44,th,false);}
  if(flying){const sh=F.t<.45?Math.sin(now/16)*3:0;S.dx=Math.tan(a)*S.alt*PX*.22;S.rx=cx+Math.max(-W*.34,Math.min(W*.34,S.dx))+sh;S.ry=Y(S.alt)-20;const gone=F.done!=null;
   if(!gone){const R=S.ry+34*sc*Math.cos(a),X=S.rx-34*sc*Math.sin(a),big=F.kick&&F.t-F.kick<.5?1.7:1;for(let i=0;i<7;i++){const q=i/7,w=(12-q*8)*big;x.fillStyle=["#fff3b0","#ffd34d","#ffb03a","#ff8a3a","#e85a2a","#8a4a5a","#5a4060"][i];x.fillRect(X-w/2+Math.sin(t*30+i)*2,R+q*56*big,w,10*big);}
     if(Math.random()<.8)(S.P=S.P||[]).push({x:X,y:R+30,vx:(Math.random()-.5)*50,vy:160+Math.random()*120,g:0,l:.7,t:0,c:["#d8c8e8","#b0a0c4","#ffb060"][Math.floor(Math.random()*3)],s:9});
     RMK.put(x,rk,S.rx,S.ry,sc,{r:a});
     const b=!F.boom&&F.B.find(b=>!b.g&&F.t>b.t-.75);if(b){const u=(F.t-(b.t-.75))/.75,R2=34+Math.max(0,1-u)*74,n=28;for(let i=0;i<n;i++){const q=i/n*6.283;x.fillStyle="#ffd34d";x.fillRect(S.rx+Math.cos(q)*34-3,S.ry+Math.sin(q)*34-3,6,6);x.fillStyle=u>.86&&u<1.14?"#fff":"#ff8ac0";x.fillRect(S.rx+Math.cos(q)*R2-4,S.ry+Math.sin(q)*R2-4,8,8);}}}
   else if(!F.boom&&F.tgt>=this.mk()){const e=F.t-F.done+(S.phase==="show"?(S.sw=(S.sw||0)+S.dt):(S.sw=0,0));if(S.cat)this.catBurst(x,S.rx,S.ry,e);else{pfxDraw(x,"firework-burst",S.rx,S.ry,e*1000,wide?1.9:1.45);if(e>.45)pfxDraw(x,"firework-burst",S.rx-W*.26,S.ry+60,(e-.45)*1000,1);if(e>.8)pfxDraw(x,"firework-burst",S.rx+W*.27,S.ry+40,(e-.8)*1000,1,true);}}
   }
  else{const sh=S.phase==="pow"&&!RMK.calm()?Math.sin(now/22)*S.pow/40:0;S.rx=cx+sh;S.ry=gy-40;x.save();x.translate(cx+sh,gy+22);x.rotate(a);x.drawImage(rk,-10*sc,-74*sc,20*sc,74*sc);x.restore();
   if(S.phase==="aim"){const R=Math.min(W*.4,190),oy=gy+22,n=25;for(let i=0;i<n;i++){const g=(i/(n-1)*2-1)*42,q=g*Math.PI/180,z=Math.abs(g)<5?2:Math.abs(g)<13?1:0,s=z===2?13:z?10:7,X=cx+Math.sin(q)*R,Y=oy-Math.cos(q)*R;x.fillStyle="#120c22";x.fillRect(X-s/2-3,Y-s/2-3,s+6,s+6);x.fillStyle=z===2?"#ffd34d":z?"#d99a1c":"#c9bfe6";x.fillRect(X-s/2,Y-s/2,s,s);}const q=a;x.fillStyle="#fff";for(let i=0;i<4;i++)x.fillRect(cx+Math.sin(q)*(R-22-i*9)-3,oy-Math.cos(q)*(R-22-i*9)-3,7,7);}
   if(S.phase==="pow"){const bw=Math.min(W*.86,520),bx=cx-bw/2,by=H*.2,bh=28;x.fillStyle="#120c22";x.fillRect(bx-5,by-5,bw+10,bh+10);x.fillStyle="#3a2a4a";x.fillRect(bx,by,bw,bh);x.fillStyle="#d99a1c";x.fillRect(bx+bw*.7,by,bw*.08,bh);x.fillStyle="#ffd34d";x.fillRect(bx+bw*.78,by,bw*.14,bh);x.fillStyle="#d8302a";x.fillRect(bx+bw*.95,by,bw*.05,bh);x.fillStyle="#ff8a3a";for(let i=0;i<bw*S.pow/100/9;i++)x.fillRect(bx+i*9,by+8,7,bh-16);x.fillStyle="#fff";x.fillRect(bx+bw*S.pow/100-3,by-6,7,bh+12);
     x.font="700 16px 'Chakra Petch','IBM Plex Sans Thai',sans-serif";x.textAlign="left";x.lineWidth=4;x.strokeStyle="#120c22";x.fillStyle="#ffe9b0";x.strokeText("火药",bx,by-14);x.fillText("火药",bx,by-14);if(Math.random()<S.pow/130)(S.P=S.P||[]).push({x:cx+(Math.random()-.5)*20,y:gy+24,vx:(Math.random()-.5)*110,vy:-20,g:-20,l:.8,t:0,c:"#c9bfd8",s:8});}}
  RMK.parts(S,x,S.dt||.016);},
 CAT:["o...........o","oo.........oo","opo.......opo","ooooooooooooo","ooooooooooooo","ookkoooookkoo","ookkoooookkoo","oooooopoooooo","wooowwwwwooow",".ooowwwwwooo.","..ooooooooo.."],
 catBurst(x,cx,cy,e){const q=Math.min(1,e/.5),z=1-Math.pow(1-q,3),fall=Math.max(0,e-1.6),C={o:"#ff9a3a",k:"#3a1a10",w:"#fff3dc",p:"#ff7aa8"};this.CAT.forEach((r,j)=>[...r].forEach((c,i)=>{if(c==="."||e>3)return;if(e>1.7&&(i*7+j*13)%10<(e-1.7)*10)return;const s=9;x.fillStyle=C[c];x.fillRect(Math.round(cx+(i-6)*14*z-s/2),Math.round(cy+(j-5)*14*z+fall*fall*50-s/2),s,s);}));},
 skip(dt){const S=this.st;if(S.t0)S.t0+=dt*1000;},
 close(){const S=this.st,el=this.el();this.st=null;if(el)el.remove();if(S){RMK.back(S);S.done&&S.done(S.best);}}};

/* ---------- 3) Chaba — the sail through the karsts, seen from behind the boat ---------- */
const RG_SAIL={st:null,T:30,tt(){return this.st&&this.st.storm?36:this.T;},el(){return document.getElementById("rgsail");},
 open(done,opt){const el=RMK.shell("rgsail");this.st={phase:"intro",done,storm:!!(opt&&opt.storm),X:0,vx:0,dir:0,scroll:0,rocks:[],shells:[],gap:60,boost:0};
  el.onclick=e=>{const b=e.target.closest("[data-sl]");if(!b)return;const a=b.dataset.sl;if(a==="go"||a==="again")this.start();else if(a==="end")this.close();};
  const drag=e=>{const S=this.st;if(!S||S.phase!=="play")return;const r=RMK.q(this,".rmst").getBoundingClientRect();S.goal=Math.max(-1,Math.min(1,(e.clientX-r.left-r.width/2)/this.hw()));};
  el.onpointerdown=e=>{const S=this.st,k=e.target.closest("[data-sd]");if(!S||S.phase!=="play")return;if(k){e.preventDefault();S.goal=null;S.dir=+k.dataset.sd;}else if(e.target.closest("[data-slsail]")){e.preventDefault();this.sail();}else if(e.target.closest(".rmst")){e.preventDefault();S.drag=1;drag(e);}};
  el.onpointermove=e=>{if(this.st&&this.st.drag)drag(e);};el.onpointerup=el.onpointercancel=e=>{const S=this.st;if(!S)return;if(e.target.closest&&e.target.closest("[data-sd]"))S.dir=0;if(S.drag){S.drag=0;S.goal=null;}};
  el.addEventListener("pointerout",e=>{if(e.target.closest&&e.target.closest("[data-sd]")&&this.st)this.st.dir=0;});
  if(!this.kd){this.kd=e=>{const S=this.st;if(!S||S.phase!=="play")return;const k=e.key.toLowerCase();if(k==="arrowleft"||k==="a")S.dir=-1;else if(k==="arrowright"||k==="d")S.dir=1;else if(k===" "){e.preventDefault();if(!e.repeat)this.sail();}};
   this.ku=e=>{const S=this.st;if(S&&["ArrowLeft","ArrowRight","a","d","A","D"].includes(e.key))S.dir=0;};document.addEventListener("keydown",this.kd);document.addEventListener("keyup",this.ku);}
  RMK.music(this.st,"epic");this.draw();RMK.loop(this);},
 hw(){const S=this.st;return Math.min((S.W||340)*.4,300);},
 draw(){const S=this.st;if(!S)return;
  if(S.phase==="intro"){RMK.hud(this,`<span class="sp center"><b>${S.storm?"穿越拉威风暴":"用帆船引开帮派的船"}</b></span>`);RMK.pan(this,`<h3>${S.storm?"穿越拉威风暴":"用帆船引开帮派的船"}</h3>`+RMK.who("chaba","happy",S.storm?"…雨很大，礁石比上次还密。按左右或拖动来躲。风来了就按张帆。我哥会用对讲机指路":"…按左右或拖动来躲礁石，风来了就按张帆，顺便捡贝壳。他们的船重，追不上我们")+`<p class="center meta">别让帮派的船追上，坚持 ${this.tt()} 秒</p>`);RMK.ctl(this,`<button class="btn primary" data-sl="go">出海 ▸</button>`);}
  else if(S.phase==="play"){RMK.hud(this,`<span>距离</span><div class="rmbar" id="slbar"><b id="slgap"></b></div><span><b id="slt">${this.tt()}</b> 秒</span>`);RMK.pan(this,"");RMK.ctl(this,`<button class="btn" data-sd="-1" aria-label="向左转">◀ 左</button><button class="btn" id="slsail" data-slsail>张帆</button><button class="btn" data-sd="1" aria-label="向右转">右 ▶</button>`);}
  else if(S.phase==="end"){const st=S.win?(S.hits<=1&&S.sh>=18?3:S.hits<=3?2:1):0;RMK.hud(this,`<span class="sp center"><b>${S.win?"逃掉了":"追逐结束"}</b></span>`);
   RMK.pan(this,`<h3>${S.win?(S.storm?"成功引开快艇了！":"帮派的船撞上礁石区了！"):(S.storm?"风暴太强了……":"帮派的船追上来了……")}</h3>${RMK.stars(st)}<p class="center">${S.win?"快艇冲进礁石区，螺旋桨撞坏了。查芭的帆船悠悠地漂了过去":"还没驶出礁石区，帮派的船就贴了上来。正好，水警的船灯出现在海湾口"}</p><div class="res"><span>贝壳 ${S.sh}</span><span>擦过礁石 ${S.near}</span><span>撞礁 ${S.hits}</span></div>`);
   RMK.ctl(this,(S.win?"":`<button class="btn" data-sl="again">再试一次</button>`)+`<button class="btn primary" data-sl="end">继续 ▸</button>`);}},
 start(){const S=this.st;Object.assign(S,{phase:"play",X:0,vx:0,dir:0,goal:null,gap:60,t:0,rocks:[],shells:[],gust:null,nr:.2,ng:3,ns:1.2,path:0,hits:0,near:0,sh:0,gusts:0,boost:0,shake:0,fin:null,P:[]});this.draw();},
 F0:.82,C:2,
 step(dt,now){const S=this.st;S.dt=dt;S.shake=Math.max(0,(S.shake||0)-dt);
  if(S.phase==="out"){S.fin+=dt;S.scroll+=dt*(S.win?9:4);for(const r of S.rocks)r.d-=9*dt;S.rocks=S.rocks.filter(r=>r.d>1.05);/* v1.91.538: rocks that had gone past the camera came back as ghosts in the sky */if(S.win&&S.fin>1.05&&!S.bang){S.bang=1;S.shake=.5;RMK.sfx("kd");RMK.burst(S,S.gx,S.gy,70,["#ffd34d","#ff8a3a","#e8f7ff","#8a7a6a","#3a2a3a"],420,420,1.3,10);RMK.pop(this,S.gx,S.gy-50,"轰隆！","p big");}
   if(S.fin>(S.win?2.6:1.7)){S.phase="end";this.draw();RMK.sfx(S.win?"win":"lose");}return;}
  if(S.phase!=="play"){S.scroll+=dt*4;return;}
  S.t+=dt;const t=S.t,v=(10.5+t*.16)*(S.boost>0?1.3:1);S.scroll+=v*dt;S.boost=Math.max(0,S.boost-dt);
  let w=S.dir;if(S.goal!=null){const q=S.goal-S.X;w=Math.max(-1,Math.min(1,q*7));}S.vx+=(w*1.75-S.vx)*Math.min(1,dt*9);S.X=Math.max(-1.05,Math.min(1.05,S.X+S.vx*dt));
  if(t>=S.nr&&t<this.tt()-2){S.path=Math.max(-.8,Math.min(.8,S.path+(Math.random()-.5)*1.1));const n=S.storm&&Math.random()<.2?2:1;for(let i=0;i<n;i++){let X=0,k=0;do{X=Math.random()*2.3-1.15;}while(Math.abs(X-S.path)<.42&&k++<12);S.rocks.push({X,d:27,r:.15+Math.random()*.1,k:Math.floor(Math.random()*3),in:1});}
   for(const s of [-1,1])if(Math.random()<.8)S.rocks.push({X:s*(1.6+Math.random()*2.6),d:28,r:.3+Math.random()*.25,k:Math.floor(Math.random()*3)});S.nr=t+Math.max(.55,1.05-t*.014)*(S.storm?.9:1);}
  if(t>=S.ns&&t<this.tt()-3){for(let i=0;i<3;i++)S.shells.push({X:S.path,d:27+i*2.4});S.ns=t+2.1;}
  if(t>=S.ng&&!S.gust&&t<this.tt()-3){S.gust={X:0,d:27,L:9};S.ng=t+4.4+Math.random()*1.2;}
  const bd=this.C/this.F0;for(const r of S.rocks){const p=r.d;r.d-=v*dt;if(r.in&&!r.hit&&p>bd-.35&&r.d<=bd+.25){const q=Math.abs(r.X-S.X);if(q<r.r+.13){r.hit=1;r.near=1;S.hits++;S.gap-=11;S.shake=.35;S.vx=(S.X>=r.X?1:-1)*1.6;RMK.sfx("whthud");RMK.pop(this,this.sx(S.X),S.by-90,"撞礁了！","m");RMK.burst(S,this.sx(S.X),S.by,28,["#e8f7ff","#9be0ff","#c9bfa8"],300,520,.8,7);}
     else if(r.d<bd-.2&&!r.near&&q<r.r+.27){r.near=1;S.near++;S.gap=Math.min(100,S.gap+2);RMK.pop(this,this.sx(S.X)+50,S.by-70,"好险！","g");RMK.sfx("tick");}}}
  S.rocks=S.rocks.filter(r=>r.d>1.05);
  for(const s of S.shells){s.d-=v*dt;if(!s.got&&s.d<bd+.4&&s.d>bd-.5&&Math.abs(s.X-S.X)<.24){s.got=1;S.sh++;S.gap=Math.min(100,S.gap+2.5);try{AU.coin&&AU.coin(S.sh%8);}catch(e){}RMK.burst(S,this.sx(s.X),S.by-20,10,["#ffd34d","#ffc2dc","#fff"],170,200,.6,6);}}S.shells=S.shells.filter(s=>s.d>1.1&&!s.got);
  let hot=false;if(S.gust){S.gust.d-=v*dt;if(S.gust.d+S.gust.L<bd)S.gust=null;else hot=S.gust.d<bd+.5;}if(hot!==S.hot){S.hot=hot;const b=document.getElementById("slsail");if(b){b.classList.toggle("hot",hot);b.textContent=hot?"快张帆！":"张帆";}}
  S.gap=Math.min(100,S.gap+(S.boost>0?7:-(S.storm?2.6:2.7))*dt);const g=document.getElementById("slgap"),B=document.getElementById("slbar"),T=document.getElementById("slt");if(g)g.style.width=Math.max(0,S.gap)+"%";if(B)B.classList.toggle("low",S.gap<30);if(T)T.textContent=Math.max(0,Math.ceil(this.tt()-t));
  if(S.storm&&t>(S.nl||4)){S.nl=t+5+Math.random()*4;S.fl=.3;RMK.sfx("whthud");}S.fl=Math.max(0,(S.fl||0)-dt);
  if(S.gap<=0||t>=this.tt())this.finish(S.gap>0);},
 sail(){const S=this.st;if(!S||S.phase!=="play")return;if(!S.hot||!S.gust){RMK.sfx("miss");return;}S.gust=null;S.hot=false;S.boost=1.9;S.gusts++;S.gap=Math.min(100,S.gap+9);const b=document.getElementById("slsail");if(b){b.classList.remove("hot");b.textContent="张帆";}RMK.sfx("whlaunch");RMK.pop(this,this.sx(S.X),S.by-130,"满帆！","p");},
 finish(win){const S=this.st;if(S.phase!=="play")return;S.win=win;S.phase="out";S.fin=0;S.bang=0;S.shells=[];S.gust=null;S.boost=0;S.side=S.X>0?-1:1;RMK.ctl(this,"");if(!win){S.gap=0;RMK.sfx("miss");}},
 sx(X){const S=this.st;return (S.W||340)/2+(X-(S.cam||0))*this.hw();},
 rock(k){return RMK.pix("karst"+k,56,64,x=>{const S=[[6,60,9,30,16,12,24,4,33,8,40,20,47,34,51,60],[4,60,7,40,14,26,20,30,26,8,36,3,44,16,48,44,52,60],[3,60,8,44,18,36,28,24,38,28,46,42,53,60]][k];RMK.poly(x,"#8d86a8",...S);const T=[[24,4,33,8,40,20,47,34,51,60,34,60,30,34,26,18],[36,3,44,16,48,44,52,60,38,60,34,36,32,16],[28,24,38,28,46,42,53,60,34,60,30,42]][k];RMK.poly(x,"#5b5480",...T);
   x.fillStyle="#b8b2cc";for(const q of [[[14,24,4,10],[11,38,5,8],[20,16,3,8]],[[24,14,4,12],[12,34,4,10],[22,34,4,8]],[[16,42,5,6],[24,32,4,7]]][k])x.fillRect(...q);x.fillStyle="#48426a";for(const q of [[[38,34,3,12],[43,46,3,8]],[[42,26,3,12],[45,46,3,8]],[[42,44,3,9],[36,36,3,8]]][k])x.fillRect(...q);
   x.fillStyle="#3f8a4a";for(const q of [[[18,8,16,6],[14,14,7,5],[34,16,6,5]],[[27,4,14,6],[14,25,8,5],[38,14,7,5]],[[22,24,16,6],[14,34,8,4]]][k])x.fillRect(...q);x.fillStyle="#7ac85a";for(const q of [[[19,6,9,3],[15,13,4,2]],[[28,3,8,3],[15,24,5,2]],[[23,23,9,3]]][k])x.fillRect(...q);});},
 boat(){return RMK.pix("sboat",60,30,x=>{RMK.poly(x,"#b5342a",4,6,56,6,48,27,12,27);RMK.poly(x,"#e2574a",4,6,56,6,54,12,6,12);x.fillStyle="#f4e8d0";x.fillRect(4,4,52,4);x.fillStyle="#7a1f1a";x.fillRect(14,22,32,5);x.fillStyle="#ffd34d";x.fillRect(22,14,16,4);x.fillStyle="#5a1814";x.fillRect(28,18,4,11);});},
 sailp(b){return RMK.pix("ssail"+b,64,84,x=>{const q=b?14:5;x.fillStyle="#6a4428";x.fillRect(30,1,4,82);x.beginPath();x.moveTo(35,4);x.quadraticCurveTo(50+q,40,60,72);x.lineTo(35,72);x.closePath();x.fillStyle=b?"#ffe9a8":"#f6efe0";x.fill();x.beginPath();x.moveTo(29,14);x.quadraticCurveTo(18-q,44,8,72);x.lineTo(29,72);x.closePath();x.fillStyle=b?"#ffc24a":"#ff8a5a";x.fill();x.fillStyle="rgba(120,60,90,.28)";x.fillRect(35,40,20+q,3);x.fillRect(35,56,24,3);x.fillStyle="#e23b4e";x.fillRect(38,26,7,7);x.fillStyle="#6a4428";x.fillRect(6,72,54,3);x.fillStyle="#ff5a9a";x.fillRect(34,1,9,4);});},
 gang(){return RMK.pix("gboat",92,56,x=>{RMK.poly(x,"#23202e",4,26,88,26,78,53,14,53);RMK.poly(x,"#3b364c",4,26,88,26,86,34,6,34);x.fillStyle="#d8302a";x.fillRect(7,36,78,3);x.fillStyle="#8fb8d8";RMK.poly(x,"#6a90b4",26,13,66,13,72,26,20,26);x.fillStyle="#15121e";for(const q of [[30,3],[50,1]]){x.fillRect(q[0],q[1]+6,14,18);x.fillRect(q[0]+2,q[1],10,9);}x.fillStyle="#6a5a7a";x.fillRect(34,40,24,14);x.fillStyle="#a8a0b8";x.fillRect(37,42,18,4);x.fillStyle="#ff3a3a";x.fillRect(8,28,5,4);x.fillRect(79,28,5,4);});},
 paint(x,W,H,now){const S=this.st,t=now/1000,h0=Math.round(H*(W>620?.4:.34)),hw=this.hw(),C=this.C,cx=W/2,st=S.storm;S.cam=(S.cam||0)+((S.X||0)*.32-(S.cam||0))*Math.min(1,(S.dt||.016)*5);const cam=S.cam;S.by=h0+(H-h0)*this.F0;
  x.save();if(S.shake>0&&!RMK.calm())x.translate(Math.sin(now/17)*7*S.shake*2,Math.cos(now/13)*5*S.shake*2);
  /* sky and islands: the top of the Andaman background, sliding against the helm */
  const im=img("bg_andaman.webp");if(im.complete&&im.naturalWidth){const wd=W>620,sh=Math.min(300,(wd?1180:1000)*h0/W),sw=sh*W/h0,sx=Math.max(wd?90:270,Math.min(1280-sw,300+(1280-300-sw)*(W>620?.5:.28)+cam*60));x.save();x.imageSmoothingEnabled=true;x.drawImage(im,sx,304-sh,sw,sh,-8,0,W+16,h0);S.mx=(558-sx)/sw*(W+16)-8;x.restore();}else RMK.grad(x,0,0,W,h0,"#141040","#4a3a8a");
  if(st){RMK.grad(x,-8,0,W+16,h0,"rgba(8,8,24,.9)","rgba(30,30,60,.72)");for(let i=0;i<7;i++){const q=((i*173+t*22)%(W+240))-120;x.fillStyle=i%2?"#1c1b34":"#262544";for(let k=0;k<4;k++)x.fillRect(q+k*30-(k%2)*10,8+(i%3)*18-(k%2)*8,64,26);}if(S.fl>0){x.fillStyle=`rgba(200,210,255,${S.fl*.55})`;x.fillRect(-8,0,W+16,h0);x.fillStyle="#fff";let lx=W*.72,ly=0;while(ly<h0){x.fillRect(lx,ly,4,14);lx+=[8,-11,6,9,-14,5,-7][Math.floor(ly/12)%7];ly+=12;}}}
  /* sea in bands that rush toward us */
  const mo=(S.mx||W*.5)/W;for(let y=h0;y<H+8;y+=3){const f=(y-h0+1)/(H-h0),z=C/f,b=Math.floor(z*1.1+S.scroll*1.1),k=Math.min(1,f*1.1),A=st?[16,26,56]:[24,40,104],B=st?[24,58,84]:[18,96,140],m=(b%2+2)%2?1.09:.95;x.fillStyle=`rgb(${A.map((v,i)=>Math.round((v+(B[i]-v)*k)*m))})`;x.fillRect(-8,y,W+16,3);
   if(!st){const n=3+Math.round(f*4);for(let i=0;i<n;i++){const gx=W*mo+Math.sin(y*12.9+i*78.2+Math.floor(t*5+i)*3.1)*(18+f*70);x.fillStyle=`rgba(255,240,200,${.6-f*.35})`;x.fillRect(gx,y,6+f*16,2);}}}
  for(let i=0;i<26;i++){const d=((i*1.9-S.scroll)%26+26)%26+1.2,f=C/d;if(f>1.3)continue;const X=((i*.77)%4.4)-2.2,X1=cx+(X-cam)*hw*f/this.F0,Y=h0+(H-h0)*f,s=f/this.F0;x.fillStyle=`rgba(200,236,255,${Math.min(.75,.2+f*.6)})`;x.fillRect(X1,Y,34*s,Math.max(1,3*s));x.fillRect(X1+10*s,Y-3*s,16*s,Math.max(1,3*s));}
  const pr=(X,d)=>{const f=C/d;return {x:cx+(X-cam)*hw*f/this.F0,y:h0+(H-h0)*f,s:f/this.F0};};
  /* wind lane */
  if(S.gust){const g=S.gust,a=pr(g.X,Math.max(1.5,g.d)),b=pr(g.X,Math.max(1.6,g.d+g.L)),w=1.7*hw;x.fillStyle=S.hot?"rgba(255,226,120,.34)":"rgba(255,226,120,.18)";x.beginPath();x.moveTo(b.x-w*b.s,b.y);x.lineTo(b.x+w*b.s,b.y);x.lineTo(a.x+w*a.s,a.y);x.lineTo(a.x-w*a.s,a.y);x.fill();for(let i=0;i<20;i++){const d=g.d+((i*.8-t*9)%g.L+g.L)%g.L;if(d<1.5)continue;const p=pr(((i*.61)%3.2)-1.6,d);x.fillStyle="#fff3b0";x.fillRect(p.x-3*p.s,p.y,6*p.s,30*p.s);x.fillRect(p.x-8*p.s,p.y+6*p.s,16*p.s,5*p.s);}}
  /* far to near: karsts, shells, then the boat at its place */
  const shell=RMK.pix("shell",16,14,q=>{q.fillStyle="#ff9ac0";q.beginPath();q.arc(8,8,6,Math.PI,0);q.fill();RMK.poly(q,"#ff9ac0",2,8,14,8,9,13,7,13);q.fillStyle="#ffe0ee";for(const i of [4,7,10])q.fillRect(i,4,1,6);});
  const L=[...S.rocks.map(r=>({d:r.d,r})),...S.shells.map(s=>({d:s.d,s}))].sort((a,b)=>b.d-a.d),bd=C/this.F0;let boat=false;const dt=S.dt||.016;
  const drawBoat=()=>{boat=true;const bx=cx+((S.X||0)-cam)*hw,by=S.by+Math.sin(t*3)*(st?6:3),big=W>620?Math.min(1.5,Math.max(1,H/350)):1,til=(S.vx||0)*.12+Math.sin(t*2)*(st?.07:.03),bo=S.boost>0?1:0;S.bx=bx;
   x.fillStyle="rgba(232,247,255,.85)";for(let i=0;i<9;i++){const q=(i/9+t*1.6)%1;x.fillRect(bx-(26+q*44)*big-(S.vx||0)*q*30,by+(12+q*44)*big,(12-q*6)*big,4);x.fillRect(bx+(16+q*44)*big-(S.vx||0)*q*30,by+(12+q*44)*big,(12-q*6)*big,4);}
   x.save();x.translate(bx,by);x.rotate(til);const sl=this.sailp(bo);x.drawImage(sl,-32*1.75*big,(-84*1.75-6)*big,64*1.75*big,84*1.75*big);drawFrame(x,img("chaba_sheet.png"),S.phase==="end"&&S.win?ROW.win:bo?ROW.win:ROW.guard,Math.floor(t*4)%4,(S.vx<-.2?14:-14)*big,2*big,86*big,(S.vx||0)<-.2);const b=this.boat();x.drawImage(b,-54*big,-9*big,108*big,54*big);x.restore();
   if(bo&&Math.random()<.7)(S.P=S.P||[]).push({x:bx+(Math.random()-.5)*W*.8,y:h0+Math.random()*(H-h0)*.7,vx:0,vy:520,g:0,l:.35,t:0,c:"#fff3b0",s:5});};
  for(const o of L){if(!boat&&o.d<bd)drawBoat();const p=pr(o.r?o.r.X:o.s.X,o.d);if(p.x<-200||p.x>W+200)continue;if(o.r){const r=o.r,w=r.r*2.9*hw*p.s,k=w/56,a=Math.min(1,(28-o.d)/3);x.globalAlpha=a*(o.d<bd-.25?Math.max(.25,1-(bd-.25-o.d)*1.3):1);x.drawImage(this.rock(r.k),p.x-w/2,p.y-60*k,w,64*k);x.fillStyle="#e8f7ff";const q=Math.sin(t*5+r.X*9)*3*p.s;x.fillRect(p.x-w*.52-q,p.y-3*p.s,w*1.04+q*2,4*p.s);x.fillRect(p.x-w*.4,p.y+3*p.s,w*.8,3*p.s);x.globalAlpha=1;}
   else RMK.put(x,shell,p.x,p.y-8*p.s+Math.sin(t*6+o.d)*3*p.s,2.5*p.s*(W>620?1.4:1),{});}
  if(!boat)drawBoat();
  /* the gang behind us: beams first, then the bow when they are close */
  if(S.phase==="play"||S.phase==="out"){const n=1-Math.max(0,S.gap)/100,sd=S.phase==="out"?S.side:(S.sd=(S.sd==null?1:S.sd)+((S.X>0?-1:1)-(S.sd==null?1:S.sd))*Math.min(1,dt*1.5));let gx=cx+sd*hw*.95,gy=H+90-Math.max(0,(48-S.gap)/48)*105,gs=(W>620?2:1.35);
   if(S.phase==="out"&&S.win){const u=Math.min(1,S.fin/1.05);gy=H+40-(H-h0)*.62*u;gs*=1-.52*u;gx=cx+S.side*hw*(.95-.1*u);const rk=this.rock(1),w=hw*.95;const ry=h0+(H-h0)*.42;x.drawImage(rk,cx+S.side*hw*.8-w/2,ry-w*1.02,w,w*1.14);x.fillStyle="#e8f7ff";x.fillRect(cx+S.side*hw*.8-w*.52,ry+2,w*1.04,5);x.fillRect(cx+S.side*hw*.8-w*.4,ry+11,w*.8,3);}
   S.gx=gx;S.gy=gy;const al=(S.phase==="out"&&S.win?.3:.1+n*.3);for(const q of [-1,1]){{const g=x.createLinearGradient(0,gy-20*gs,0,h0+(H-h0)*.25),v=al*1.5*(.9+Math.sin(now/70)*.1);g.addColorStop(0,`rgba(255,240,170,${v})`);g.addColorStop(1,"rgba(255,240,170,0)");x.fillStyle=g;}x.beginPath();x.moveTo(gx+q*26*gs-6,gy-20*gs);x.lineTo(gx+q*26*gs+6,gy-20*gs);x.lineTo(gx-sd*hw*.5+q*60+60,h0+(H-h0)*.3);x.lineTo(gx-sd*hw*.5+q*60-60,h0+(H-h0)*.3);x.fill();}
   if(gy<H+80&&!(S.phase==="out"&&S.win&&S.bang))RMK.put(x,this.gang(),gx,gy+Math.sin(t*9)*2,gs,{ay:.6,r:Math.sin(t*4)*.03});
   if(S.phase==="out"&&S.win&&S.bang)pfxDraw(x,"heavy-landing",gx,gy,(S.fin-1.05)*1000,1.6);
   if(S.phase==="play"&&S.gap<30){x.fillStyle=`rgba(255,40,40,${(.12+.1*Math.sin(now/110))*(1-S.gap/30)})`;x.fillRect(-8,H-H*.3,W+16,H*.3);}}
  if(S.phase==="out"&&!S.win||S.phase==="end"&&!S.win){const q=Math.floor(t*5)%2;x.fillStyle=q?"rgba(60,110,255,.4)":"rgba(255,60,60,.35)";x.fillRect(W*.1,h0-14,W*.24,26);x.fillStyle="#fff";x.fillRect(W*.2,h0-6,26,8);x.fillStyle=q?"#4a8aff":"#ff4a4a";x.fillRect(W*.2+9,h0-13,8,7);}
  if(st){x.fillStyle="rgba(190,214,255,.5)";for(let i=0;i<70;i++){const q=(i*97.3+t*(620+i%5*60))%(H+40);x.fillRect((i*53.7+q*-.25+W*2)%W,q-20,2,16);}}
  x.restore();RMK.parts(S,x,dt);},
 close(){const S=this.st,el=this.el();this.st=null;if(el)el.remove();if(S){RMK.back(S);S.done&&S.done(!!S.win);}}};

/* ---------- 4) Alicia — Sportygal live: the notes are the tune. Hit one and she sings it, miss and the line goes quiet ---------- */
const RG_SING={st:null,BPM:112,LEAD:2.2,el(){return document.getElementById("rgsing");},
 /* our own little idol tune, 13 bars of eighths; 0 = rest. Chord per bar below */
 MEL:[76,0,79,0,81,0,79,0, 74,0,0,0,76,0,79,0, 76,0,72,0,74,0,76,0, 72,0,0,0,69,0,72,0, 76,0,79,0,81,0,84,0, 83,0,79,0,0,0,81,0, 81,0,79,0,76,0,74,0, 77,0,76,0,74,0,0,0,
  84,0,84,83,0,0,81,0, 79,0,0,0,79,0,81,0, 81,0,81,79,0,0,76,0, 74,0,76,0,77,0,79,0, 84,0,0,0,0,0,0,0],
 CH:[[48,60,64,67],[43,59,62,67],[45,60,64,69],[41,60,65,69],[48,60,64,67],[43,59,62,67],[45,60,64,69],[43,59,62,65],[48,64,67,72],[43,62,67,71],[45,64,69,72],[41,65,69,72],[48,64,67,72]],
 hate:["漂亮但不会打","偶像干嘛来打拳","去唱你的歌，别来碰拳赛","纯靠脸卖","替赞助商累"],
 cheer:[["梅贝尔","艾丽西亚加油！！一起冲！","m"],["米妮","谁敢酸我朋友，吃我一记灌篮！","m"],["粉丝","声音超好听～～","c"],["粉丝","真正的泰拳公主","c"],["粉丝","谢谢你还愿意唱给我们听","c"],["梅贝尔","Sportygal不抛下自己人！","m"]],
 chart(){const s=60/this.BPM/2,N=[];let l=0,pv=0;this.MEL.forEach((m,i)=>{if(!m||i%2)return;/* off-beat notes sing themselves while she is steady */if(pv)l=m>pv?1:m<pv?0:1-l;pv=m;N.push({t:this.LEAD+i*s,l,m,i});if(i===96)N.push({t:this.LEAD+i*s,l:1-l,m:m-5,i});});return N;},
 open(done,opt){const el=RMK.shell("rgsing");this.st={phase:"intro",done,bg:opt&&opt.bg||"tvstudio",p:0,g:0,m:0,combo:0,best:0,view:1200,feedN:0,fl:[0,0]};["alicia_casual","alicia_casual_pout","npc_mabelle","npc_minnie","npc_mabelle_excited","npc_minnie_smirk"].forEach(k=>img(k+".webp"));
  el.onclick=e=>{const b=e.target.closest("[data-sg]");if(!b)return;const a=b.dataset.sg;if(a==="go"||a==="again")this.start();else if(a==="end")this.close();};
  el.onpointerdown=e=>{const S=this.st;if(!S||S.phase!=="play")return;const b=e.target.closest("[data-ln]");if(b){e.preventDefault();this.tap(+b.dataset.ln);}else if(e.target.closest(".rmst")){e.preventDefault();const r=RMK.q(this,".rmst").getBoundingClientRect();this.tap(e.clientX-r.left<r.width/2?0:1);}};
  if(!this.kd){this.kd=e=>{const S=this.st;if(!S||S.phase!=="play"||e.repeat)return;const k=e.key.toLowerCase();if(k==="f"||k==="arrowleft")this.tap(0);else if(k==="j"||k==="arrowright")this.tap(1);};document.addEventListener("keydown",this.kd);}
  this.st.pm0=1;RMK.music(this.st,null);this.draw();RMK.loop(this);},
 draw(){const S=this.st;if(!S)return;RMK.hud(this,`<span>LIVE <b id="sgv">${S.view.toLocaleString()}</b> 人观看</span><span class="sp"></span><span>连击 <b id="sgc">${S.combo}</b></span>`);
  if(S.phase==="intro"){RMK.pan(this,`<h3>Sportygal 直播 · 与艾丽西亚合唱</h3>`+RMK.who("alicia","sad","…音符到线上时，点左或右。每个音符都是我的声音。你不掉拍，我就不掉拍"));RMK.ctl(this,`<button class="btn primary" data-sg="go">开始直播 ▸</button>`);}
  else if(S.phase==="play"){RMK.pan(this,"");RMK.ctl(this,`<button class="btn" data-ln="0">左</button><button class="btn" data-ln="1">右</button>`);const f=RMK.q(this,".rmfx");f.innerHTML=`<div class="rmfeed" id="sgfeed"></div>`;}
  else if(S.phase==="end"){const q=S.q;RMK.pan(this,`<h3>${q>=.8?"今年最爆的直播！":q>=.5?"唱完一首":"声音在抖，但唱到了最后"}</h3>${RMK.stars(q>=.8?3:q>=.6?2:q>=.35?1:0)}<div class="res"><span>完美 ${S.p}</span><span>不错 ${S.g}</span><span>漏拍 ${S.m}</span><span>最高连击 ${S.best}</span></div><p class="center">最高观看人数 ${S.peak.toLocaleString()} 人</p>`);RMK.ctl(this,(q<.6?`<button class="btn" data-sg="again">再唱一次</button>`:"")+`<button class="btn primary" data-sg="end">结束直播 ▸</button>`);}},
 start(){const S=this.st;try{AU.init&&AU.init();AU.resume&&AU.resume();}catch(e){}Object.assign(S,{phase:"play",notes:this.chart(),t0:performance.now(),p:0,g:0,m:0,combo:0,best:0,view:1200,peak:1200,feedN:0,sq:-4,P:[],hp:[],fl:[0,0],cd:9});try{if(AU.ctx){S.bus&&S.bus.disconnect();S.bus=AU.ctx.createGain();S.bus.gain.value=SETTINGS.music===false?0:.55;S.bus.connect(AU.master);}}catch(e){}this.draw();for(let i=0;i<2;i++)this.feed(this.hate[i],"h","留言");},
 hz:n=>440*Math.pow(2,(n-69)/12),
 /* backing: kick, clap, hats, bass and a sparkling arp; the tune itself is only hinted until the player sings it */
 band(S,now){const c=AU.ctx;if(!c||!S.bus||AU.muted)return;const s=60/this.BPM/2,at=t=>c.currentTime+(t-now);while(this.LEAD+S.sq*s<now+.14){const i=S.sq++,t=Math.max(c.currentTime+.005,at(this.LEAD+i*s)),b=S.bus;if(i<0){if(i%2===0)AU.tone(t,{f:i===-2?1320:990,type:"square",dur:.05,peak:.2,bus:b});continue;}if(i>100)continue;const bar=Math.floor(i/8),k=i%8,ch=this.CH[Math.min(12,bar)],hot=bar>=8;
   if(i<97){if(k===0||k===4||(hot&&k===3))AU.tone(t,{f:130,to:45,dur:.14,peak:.75,bus:b});if(k===2||k===6)AU.noiseHit(t,{f:1900,type:"bandpass",q:.8,dur:.12,peak:.5,bus:b});AU.noiseHit(t,{f:7500,type:"highpass",dur:.035,peak:k%2?.2:.1,bus:b});
    AU.tone(t,{f:this.hz(ch[0]-(k%4===3?-12:0)),type:"triangle",dur:s*.9,peak:.42,bus:b});AU.tone(t,{f:this.hz(ch[1+(k%3)]+(hot?12:0)),type:"square",dur:s*.5,peak:.06,bus:b});AU.tone(t+s/2,{f:this.hz(ch[1+((k+1)%3)]+12),type:"square",dur:s*.4,peak:.04,bus:b});if(k===0)for(const n of ch.slice(1))AU.tone(t,{f:this.hz(n),type:"sawtooth",dur:s*7,peak:.028,bus:b});}
   else if(i===97)for(const n of this.CH[12])AU.tone(t,{f:this.hz(n),type:"triangle",dur:1.6,peak:.14,bus:b});
   const m=this.MEL[i];if(m){AU.tone(t,{f:this.hz(m),type:"sine",dur:s*1.2,peak:.09,bus:b});if(i%2&&S.combo>0){AU.tone(t,{f:this.hz(m),type:"square",dur:.26,peak:.14,bus:b});}}}},
 voice(n,k){try{const c=AU.ctx,S=this.st;if(!c||!S.bus||AU.muted)return;const t=c.currentTime+.004,d=k==="p"?.42:.3,f=this.hz(n.m);AU.tone(t,{f,type:"square",dur:d,peak:.17,bus:S.bus});AU.tone(t,{f:f*1.006,type:"sawtooth",dur:d,peak:.07,bus:S.bus});if(k==="p"){AU.tone(t,{f:f*2,type:"triangle",dur:d*.9,peak:.1,bus:S.bus});if(S.combo>=10)AU.tone(t,{f:this.hz(n.m-4),type:"square",dur:d,peak:.06,bus:S.bus});}}catch(e){}},
 tap(l){const S=this.st;if(!S||S.phase!=="play")return;S.fl[l]=.16;const now=(performance.now()-S.t0)/1000;let b=null;for(const n of S.notes)if(!n.done&&n.l===l&&Math.abs(n.t-now)<.26&&(!b||Math.abs(n.t-now)<Math.abs(b.t-now)))b=n;if(!b)return;b.done=1;this.grade(Math.abs(b.t-now)<.09?"p":"g",b);},
 grade(k,n){const S=this.st;S[k]++;const lx=this.lx(n.l,1),y=S.jy||200;if(k==="m"){S.combo=0;S.view=Math.max(300,S.view-180);this.feed(this.hate[S.m%this.hate.length],"h","留言");RMK.pop(this,lx,y-20,"漏拍","m");S.sad=1.2;}
  else{S.combo++;S.best=Math.max(S.best,S.combo);S.view+=(k==="p"?260:140)*(S.combo>=10?3:1);this.voice(n,k);RMK.pop(this,lx,y-26,k==="p"?"完美！":"不错",k);RMK.burst(S,lx,y,k==="p"?16:8,n.l?["#9be0ff","#fff","#4ea8ff"]:["#ffd34d","#fff","#ff9a3a"],210,320,.6,6);S.hp.push({x:.12+Math.random()*.76,t:0,s:1.2+Math.random()});if(S.combo%4===0){const c=this.cheer[(S.combo/4-1)%this.cheer.length];this.feed(c[1],c[2],c[0]);}if(S.combo===10){RMK.pop(this,S.W/2,S.sy+(S.H-S.sy)*.45,"合拍！观众 ×3","p big");RMK.sfx("whup");}}
  S.peak=Math.max(S.peak,S.view);const v=document.getElementById("sgv"),c=document.getElementById("sgc");if(v)v.textContent=S.view.toLocaleString();if(c)c.textContent=S.combo;},
 feed(t,cls,who){const f=document.getElementById("sgfeed");if(!f)return;const p=document.createElement("p");p.className=cls;p.innerHTML=`<b>${esc(who)}</b> ${esc(t)}`;f.appendChild(p);while(f.children.length>2)f.firstChild.remove();},
 step(dt){const S=this.st;S.dt=dt;S.sad=Math.max(0,(S.sad||0)-dt);S.fl=S.fl.map(v=>Math.max(0,v-dt));if(S.phase!=="play")return;const now=(performance.now()-S.t0)/1000;this.band(S,now);const s=60/this.BPM,k=Math.ceil((this.LEAD-now)/s);if(k!==S.cd&&k>=1&&k<=3){S.cd=k;RMK.pop(this,S.W/2,(S.sy||200)+60,String(k),"p big");}for(const n of S.notes)if(!n.done&&now-n.t>.24){n.done=1;this.grade("m",n);}if(S.notes.every(n=>n.done)&&!S.fe){S.fe=1;setTimeout(()=>{if(this.st===S){S.fe=0;this.finish();}},1100);}},
 lx(l,u){const S=this.st,w=Math.min(S.W*.86,460);return S.W/2+(l?1:-1)*w*(.11+.14*u);},
 paint(x,W,H,now){const S=this.st,t=now/1000,s=60/this.BPM,wide=W>620,pt=S.phase==="play"?(now-S.t0)/1000:t,bt=((pt-this.LEAD)/s%1+1)%1,pul=RMK.calm()?0:Math.pow(1-bt,3),hot=S.combo>=10,sy=S.sy=Math.round(H*(S.phase==="play"?.54:wide?.72:.62));
  /* stage */
  if(!RMK.cover(x,"bg_"+S.bg+".webp",0,0,W,sy,.5,.1))RMK.grad(x,0,0,W,sy,"#2a1448","#5a2a70");RMK.grad(x,0,0,W,sy,hot?"rgba(60,10,90,.28)":"rgba(14,8,34,.5)",hot?"rgba(120,20,90,.35)":"rgba(14,8,34,.55)");
  const bc=hot?["255,120,200","120,220,255","255,220,120"]:["190,150,255","255,160,210","150,190,255"];for(let i=0;i<(wide?6:4);i++){const bx=W*(i+.5)/(wide?6:4),a=Math.sin(t*(hot?1.7:.8)+i*1.4)*.5;x.save();x.globalCompositeOperation="lighter";x.translate(bx,-6);x.rotate(a);const g=x.createLinearGradient(0,0,0,sy);g.addColorStop(0,`rgba(${bc[i%3]},${.34+pul*.16})`);g.addColorStop(1,`rgba(${bc[i%3]},0)`);x.fillStyle=g;x.beginPath();x.moveTo(-5,0);x.lineTo(5,0);x.lineTo(sy*.2,sy);x.lineTo(-sy*.2,sy);x.fill();x.restore();}
  /* the three of them, half-body; Alicia in the middle and in front */
  const P=(k,cx,h,bob,al)=>{const im=img(k+".webp");if(!im.complete||!im.naturalWidth)return;const sh=im.naturalHeight*.52,r=h/sh,w=im.naturalWidth*r;x.save();x.imageSmoothingEnabled=true;x.imageSmoothingQuality="high";x.beginPath();x.rect(0,0,W,sy);x.clip();x.drawImage(im,0,0,im.naturalWidth,sh,Math.round(cx-w/2),Math.round(sy-h+bob),w,h);x.restore();};
  const jump=(o)=>-Math.abs(Math.sin((pt/s+o)*Math.PI))*(hot?12:5)*(RMK.calm()?0:1),sh=sy*.86,off=Math.min(W*.31,sh*.62);P(hot?"npc_mabelle_excited":"npc_mabelle",W/2-off,sh*.86,jump(.15)+6,1);P(hot?"npc_minnie_smirk":"npc_minnie",W/2+off,sh*.86,jump(.3)+6,1);P(S.phase==="intro"||S.sad>0?"alicia_casual_pout":"alicia_casual",W/2,sh*1.02,jump(0)+8,1);
  const he=RMK.heart();S.hp=(S.hp||[]).filter(h=>(h.t+=(S.dt||.016))<1.7);for(const h of S.hp){const y=sy-h.t*sy*.27;RMK.put(x,he,W*h.x+Math.sin(h.t*5+h.x*20)*9,y,h.s+.8,{a:Math.max(0,1-h.t/1.7)});}
  /* the crowd's light sticks along the edge */
  for(let i=0;i<Math.ceil(W/22);i++){const cx=i*22+11,b=Math.sin(pt/s*Math.PI+i*.5)*5,c=["#ff7ac0","#7ad8ff","#ffe07a"][i%3];x.fillStyle="#120a22";x.fillRect(cx-9,sy-12-b*.4,18,20);x.fillRect(cx-5,sy-20-b*.4,10,10);x.save();x.translate(cx+7,sy-14);x.rotate(b*.06);x.fillStyle=c;x.fillRect(-2,-22,5,16);x.fillStyle="rgba(255,255,255,.8)";x.fillRect(-1,-20,2,10);x.restore();}
  /* note road */
  RMK.grad(x,0,sy,W,H-sy,"#1c0f38","#0e0820");x.fillStyle=hot?"#ff5aa8":"#7a4ab8";x.fillRect(0,sy,W,3);if(S.phase!=="play"){RMK.parts(S,x,S.dt||.016);return;}
  const jy=S.jy=H-Math.max(34,(H-sy)*.17),y0=sy+6,YY=u=>y0+(jy-y0)*Math.pow(Math.max(0,u),1.55),LX=(l,u)=>this.lx(l,u),rw=Math.min(W*.86,460);
  x.fillStyle="#2c1a56";x.beginPath();x.moveTo(W/2-rw*.23,y0);x.lineTo(W/2+rw*.23,y0);x.lineTo(W/2+rw*.54,H);x.lineTo(W/2-rw*.54,H);x.fill();
  for(const l of [0,1]){if(S.fl[l]>0||hot){x.fillStyle=l?`rgba(120,200,255,${S.fl[l]*2.4+(hot?.1:0)})`:`rgba(255,200,90,${S.fl[l]*2.4+(hot?.1:0)})`;x.beginPath();const k=l?1:-1;x.moveTo(W/2,y0);x.lineTo(W/2+k*rw*.23,y0);x.lineTo(W/2+k*rw*.54,H);x.lineTo(W/2,H);x.fill();}}
  x.fillStyle="#5a3a9a";for(let i=0;i<6;i++){const u=((i+((pt-this.LEAD)/s)%1+1)%6)/6*1.1,y=YY(u);x.fillRect(W/2-rw*(.23+.27*u),y,rw*(.46+.54*u),2);}x.fillRect(W/2-1,y0,3,H-y0);
  const pad=l=>{const X=LX(l,1),r=Math.min(40,rw*.12)+pul*3+(S.fl[l]>0?5:0);x.fillStyle=l?"#4ea8ff":"#ffb03a";x.fillRect(X-r,jy-9,r*2,18);x.fillStyle="#120a22";x.fillRect(X-r+4,jy-5,r*2-8,10);if(S.fl[l]>0){x.fillStyle="#fff";x.fillRect(X-r+4,jy-5,r*2-8,10);}};pad(0);pad(1);
  const gem=l=>RMK.pix("gem"+l,34,18,q=>{const c=l?["#4ea8ff","#a8dcff","#2a6ac0"]:["#ffb03a","#ffe49a","#c4701a"];RMK.poly(q,c[0],7,1,27,1,33,8,27,16,7,16,1,8);RMK.poly(q,c[1],7,1,27,1,29,5,5,5);RMK.poly(q,c[2],3,11,31,11,27,16,7,16);q.fillStyle="#fff";q.fillRect(9,3,8,2);});
  const AH=1.75;for(let i=S.notes.length-1;i>=0;i--){const n=S.notes[i];if(n.done)continue;const u=1-(n.t-pt)/AH;if(u<0||u>1.16)continue;const X=LX(n.l,u),y=YY(u),z=(.5+.95*u)*(wide?1.7:1.45)*(1+pul*.05);x.fillStyle="rgba(0,0,0,.35)";x.fillRect(X-15*z,y+5*z,30*z,4*z);RMK.put(x,gem(n.l),X,y,z);}
  const f=document.getElementById("sgfeed");if(f&&f._y!==sy){f._y=sy;f.style.top=(sy+8)+"px";}
  RMK.parts(S,x,S.dt||.016);},
 finish(){const S=this.st;if(!S||S.phase!=="play")return;S.q=(S.p+.6*S.g)/S.notes.length;S.phase="end";RMK.sfx(S.q>=.8?"win":S.q>=.5?"level":"ui");const f=RMK.q(this,".rmfx");if(f)f.innerHTML="";this.draw();},
 skip(dt){const S=this.st;if(S.phase==="play")S.t0+=dt*1000;},
 close(){const S=this.st,el=this.el();this.st=null;if(el)el.remove();if(S){try{S.bus&&S.bus.disconnect();}catch(e){}RMK.back(S);S.done&&S.done(S.q||0);}}};

// ================= v1.92 (hidden with the regional chapter) สาขาย่อย — branch camps =================
/* Man (9 Dec 2026): late-game money goes into small branch camps, one per region whose champion we beat.
   The champion shows us around for the land; the branch then runs itself with hired NPCs and standing orders.
   Rules: never blocks the week · few events · about a minute a month · everything leads back to the main girls.
   Spec: claude/branch-camp-spec.md. Ships in region.js (lazy) with the rest of the chapter. */

const BR_BG={north:"doisuthep",isan:"farm",central:"lopburi_monkeys",south:"phuket_beach"};
const BR_IMG={north:"bg_doisuthep.webp",isan:"bg_farm.webp",central:"bg_lopburi_monkeys.webp",south:"bg_phuket_beach.webp"};
/* three plots per region: c = land price · dem = how many want to learn · up = running costs · onl/fly/tour = how well online ads, flyers and courses for foreigners work there · cap = highest level per building */
const BR_LOC={
 north:[{n:"清迈市区，瓦洛洛市场附近",c:1200000,dem:1.5,up:1.4,onl:1.3,fly:.5,tour:1.2,cap:{class:5,ring:3,yard:1,dorm:2},tip:"这里整天都有人经过哦，不过租金很贵，练习场也小"},
  {n:"清迈—南邦高速公路旁",c:600000,dem:1,up:1,onl:1,fly:1,tour:.8,cap:{class:4,ring:3,yard:2,dorm:3},tip:"就在大马路边，来往的车每天都看得到拳馆招牌，不贵也不便宜，刚刚好"},
  {n:"山脚下的村子，湄林",c:250000,dem:.6,up:.7,onl:.6,fly:1.3,tour:.9,cap:{class:3,ring:2,yard:3,dorm:4},tip:"空气好，地方大，每天早上都能跑上山，不过来学的人会少一点"}],
 isan:[{n:"呵叻市区，娅莫纪念碑附近",c:1100000,dem:1.5,up:1.4,onl:1.3,fly:.5,tour:.7,cap:{class:5,ring:3,yard:1,dorm:2},tip:"就在市中心啦！人超多，不过地价也超贵！"},
  {n:"友谊路旁",c:550000,dem:1,up:1,onl:1,fly:1,tour:.6,cap:{class:4,ring:3,yard:2,dorm:3},tip:"一天有上千辆车经过，我们的招牌看得清清楚楚！"},
  {n:"田野中间的村子，披迈",c:220000,dem:.6,up:.7,onl:.6,fly:1.3,tour:.8,cap:{class:3,ring:2,yard:3,dorm:4},tip:"农家的孩子结实得很，练习从来不喊累！不过来学的人会少一点"}],
 central:[{n:"华富里市区，三峰塔附近",c:1000000,dem:1.4,up:1.4,onl:1.2,fly:.6,tour:1.3,cap:{class:5,ring:3,yard:1,dorm:2},tip:"游客非常多，猴子也非常多，拳套请不要随便放着哦"},
  {n:"大城，帕凤裕庭路旁",c:650000,dem:1.1,up:1,onl:1,fly:1,tour:1,cap:{class:4,ring:3,yard:2,dorm:3},tip:"从曼谷过来很方便，上班族下班后也能来学"},
  {n:"河边的村子，邦芭茵",c:260000,dem:.6,up:.7,onl:.6,fly:1.3,tour:.8,cap:{class:3,ring:2,yard:3,dorm:4},tip:"很安静，可以尽情练习，不过雨季时，水可能会淹到练习场哦"}],
 south:[{n:"普吉老城区",c:1400000,dem:1.5,up:1.5,onl:1.3,fly:.5,tour:1.7,cap:{class:5,ring:3,yard:1,dorm:2},tip:"外国人整天走来走去，外国人课程随便卖，不过地价贵到眼前发黑"},
  {n:"帖卡萨里路旁",c:700000,dem:1,up:1,onl:1,fly:1,tour:1.2,cap:{class:4,ring:3,yard:2,dorm:3},tip:"在机场和市区中间，去哪都方便"},
  {n:"渔村，拉威",c:300000,dem:.6,up:.7,onl:.6,fly:1.3,tour:1.3,cap:{class:3,ring:2,yard:3,dorm:4},tip:"每天早上在沙滩上跑，腿会硬得像铁，人是少了点，不过外国人喜欢来找安静的地方"}]};
const BR_FAC={class:{n:"教学场",c:[0,150000,280000,450000,650000],d:"每级可收10名学生"},
 ring:{n:"拳台",c:[150000,300000,500000],d:"分馆选手更容易赢 · 分馆名望升得更快"},
 yard:{n:"训练场",c:[90000,200000,380000],d:"分馆选手进步更快"},
 dorm:{n:"选手宿舍",c:[120000,250000,400000,600000],d:"每级可住2名分馆选手"}};
const BR_ROLE={mgr:{n:"分馆经理",base:4000,d:"管钱和日常事务 · 能力强的话，方针效果更好，麻烦更少"},
 coach:{n:"教练",base:3500,d:"培养分馆选手，寻找新选手入馆"},
 teacher:{n:"课程老师",base:3000,d:"教一般学生 · 没有老师的话，来学的人会很少"}};
const BR_TRAIT={mgr:[{k:"stingy",n:"小气",d:"分馆开支 −10%，但馆里的人常抱怨"},{k:"social",n:"嘴甜",d:"宣传效果 +20%"},{k:"sloppy",n:"健忘",d:"薪水便宜，但常出状况"},{k:"steady",n:"沉稳",d:"拳馆士气降得慢"}],
 coach:[{k:"hot",n:"急性子",d:"选手成长 +20%，但容易受伤"},{k:"kind",n:"好心肠",d:"选手不容易受伤，士气好"},{k:"scout",n:"眼光好",d:"常找来身手好的选手"},{k:"old",n:"老派师傅",d:"教传统招式，选手稍微容易赢"}],
 teacher:[{k:"eng",n:"会说英语",d:"可以卖外国人课程"},{k:"fun",n:"教得有趣",d:"学生留得久，口碑传开"},{k:"kids",n:"擅长带孩子",d:"儿童班效果 +30%"},{k:"strict",n:"严厉",d:"学费可以收高一点，但学生会少一些"}]};
/* standing orders: they stay until changed, and grow into full effect over about six weeks */
const BR_ORD={online:{n:"主打网络宣传",d:"分馆名望和想学的人增加 · 广告费 ฿2,500/周 · 在市区效果好",cost:2500},
 flyer:{n:"在村子四周发传单",d:"想学的人慢慢增加 · ฿500/周 · 在村子效果好",cost:500},
 drill:{n:"主打培养选手",d:"分馆选手进步快 · 来学的人稍微减少",cost:0},
 foreign:{n:"主打外国人课程",d:"学费大幅提高 · 需要会说英语的老师 · 在景点附近效果好",cost:0},
 kids:{n:"开便宜的儿童班",d:"学生多，学费便宜 · 有时会冒出有天分的孩子当选手",cost:0},
 fight:{n:"常派选手出赛",d:"有奖金和名望 · 选手较容易受伤",cost:0},
 save:{n:"节省开支",d:"开支 −20% · 士气和学生慢慢减少",cost:0}};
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
const BR_SKP=[{id:"rk_jab",name:"连环刺拳",k:"atk",w:"punch"},{id:"rk_mid",name:"中段扫踢",k:"atk",w:"kick"},{id:"rk_knee",name:"弧膝",k:"atk",w:"knee"},{id:"rk_elb",name:"反肘",k:"atk",w:"elbow"},{id:"rk_guard",name:"防守严密",k:"def"},{id:"rk_wind",name:"铁肺",k:"rec"}];
const BR_FST=["pressure","power","inside","counter","footwork"];
function brReal(G,B,f){if(f.id&&G.F[f.id])return G.F[f.id];const sd=(G.seed||1)+stableHash(B.r+":"+(f.f||0)+":"+(f.joined||0)+":"+(f.home||""));const rng=mulberry32(sd);
  const id=f.id||("br_"+B.r+"_"+sd.toString(36)),lvl=Math.max(4,Math.min(18,(f.sk||2)*2));
  const x=baseFighter(id,{...mkNPC(id,brName(f,B.r),rng()<.5?"A":"B",lvl,rng,(f.f||0)),camp:"branch"});x.camp="branch";x.fixLv=1;
  x.potBase=Math.round((lvl+6+rng()*7)*2)/2;x.potential=x.potBase;x.gymName=`诗里猜拳馆分馆：${RG[B.r].name}`;x.met=true;x.fatigue=0;x.morale=70;
  x.sprite=ROAD_DEST[f.home]?"rgp_"+f.home:"rgp_"+RG[B.r].prov[0];x.tintHue=Math.floor(rng()*360);x.fstyle=BR_FST[Math.floor(rng()*BR_FST.length)];
  x.nlsk=[{...BR_SKP[Math.floor(rng()*BR_SKP.length)],r:2}];x.rec.w=f.w||0;x.rec.l=f.l||0;x.lvl=powLv(x);G.F[id]=x;f.id=id;return x;}
const brGone=(G,f)=>{const x=f&&f.id&&G.F[f.id];if(x){x.camp="npc";x.gymName=null;}};
const brSk=x=>Math.round(ovr(x.a)/2*10)/10;

/* ---------- opening ---------- */
function brBuy(G,r,i){const L=BR_LOC[r]&&BR_LOC[r][i];if(!L||!brCanOpen(G,r))return false;const lc=brLandC(r,i);if(G.cash<lc)return false;G.cash-=lc;
  brAll(G)[r]={r,loc:i,open:gameWeek(G),fac:{class:1,ring:0,yard:0,dorm:0},staff:{},ord:[],rep:Math.round(brMainRep(G)*.15),mood:60,stu:0,fighters:[],log:[],mon:{inc:0,out:0,w:0,l:0},hist:[],spent:lc,lastEv:gameWeek(G),lastVisit:-99};
  const B=G.branch[r];brLog(B,`买下土地：${L.n}，开设诗里猜拳馆分馆：${RG[r].name}`,"good");G.rep+=1;return true;}
function brFacBuy(G,r,k){const B=brOf(G,r),F=BR_FAC[k];if(!B||!F)return false;const lv=B.fac[k]||0,cap=brLoc(B).cap[k];if(lv>=cap)return false;const c=F.c[lv];if(G.cash<c)return false;
  G.cash-=c;B.fac[k]=lv+1;B.spent=(B.spent||0)+c;brLog(B,`${F.n}升到等级 ${lv+1}`,"good");return true;}
function brHire(G,r,role,i){const B=brOf(G,r);if(!B)return false;const c=brCand(G,B,role)[i];if(!c||G.cash<BR_HIRE)return false;G.cash-=BR_HIRE;B.staff[role]={...c,since:gameWeek(G)};const j=B.cand[role].l.indexOf(c);if(j>=0)B.cand[role].l.splice(j,1);
  brLog(B,`雇用${brName(c,r)}换成了${BR_ROLE[role].n}`,"good");return true;}
function brFire(G,r,role){const B=brOf(G,r),s=B&&brStaff(B,role);if(!s)return false;if(s.nm)(B.gone=B.gone||[]).push(s.nm);brLog(B,`${brName(s,r)}离职${BR_ROLE[role].n}`);delete B.staff[role];B.mood=Math.max(0,B.mood-5);return true;}
function brOrdSet(G,r,slot,k){const B=brOf(G,r);if(!B||slot>=brSlots(B))return false;if(k&&!BR_ORD[k])return false;B.ord=B.ord||[];
  if(k&&B.ord.some((o,j)=>o&&o.k===k&&j!==slot))return false;const cur=B.ord[slot];if(cur&&cur.k===k)return true;B.ord[slot]=k?{k,t:0}:null;
  if(k)brLog(B,`设定新方针：${BR_ORD[k].n}`);return true;}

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
      if(typeof dsRec==="function"){const how=FR&&FR.type||"点数",rd=FR&&FR.round||3;dsRec(G,x,opp,won?"W":"L",how,rd);if(!tmp)dsRec(G,opp,x,won?"L":"W",how,rd);}
      if(tmp)delete G.F[tmp];x.form=[...(x.form||[]),won?"W":"L"].slice(-5);
      if(won){f.w++;x.rec.w++;fw++;purse+=4000+Math.round(f.sk*700);B.rep=Math.min(60,B.rep+.4);if(Math.random()<.25)brLog(B,brLine("win",G,B,f),"good");}
      else{f.l++;x.rec.l++;fl++;purse+=1500;B.rep=Math.max(0,B.rep-.1);}
      if(Math.random()<(.06+eFi*.06)*(coach&&coach.tr==="hot"?1.4:coach&&coach.tr==="kind"?.6:1)){f.inj=2+brRnd(4);brLog(B,`${brName(f,B.r)}受伤，需要休息 ${f.inj} 周`,"bad");}}}
  inc+=purse;
  if(coach&&F.length<brDorm(B)&&Math.random()<.12+(coach.tr==="scout"?.12:0)+eKid*.1){const f=brFighter(G,B,1.5+Math.random()*2+coach.sk*.3+(coach.tr==="scout"?1:0));F.push(f);brReal(G,B,f);brLog(B,`${brName(f,B.r)}来应征分馆选手`,"good");}
  while(F.length>brDorm(B)){const f=F.pop();brGone(G,f);brLog(B,`宿舍不够，${brName(f,B.r)}转去别的拳馆了`,"bad");}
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
 online:["分馆选手踢沙袋的慢动作短片，有上万人观看","分馆的专页整晚都有人来问课程价钱","教缠手带的直播，同时有将近一百人在看"],
 flyer:["这次的传单贴到了阿黛姨的凉拌木瓜店，有三个人打电话来问","馆里的孩子骑着脚踏车，把每条巷子都发遍了传单","传单飞去贴在寺庙屋顶上，住持亲自捡回来"],
 drill:["教练让选手每天早上多跑五公里","全馆一起踢靶，踢到天黑","分馆选手两两对练，拳套声响遍整条巷子"],
 foreign:["外国学生问，跳拜师舞时要念什么","老师每次上课前，都教游客说“萨瓦迪卡”","有位日本学生已经连来学了三个星期"],
 kids:["儿童班太吵，隔壁店家来请大家小声一点","有个小学生踢靶踢得好用力，老师都回头看了","等孩子下课的妈妈们，自己围起来做买卖"],
 fight:["分馆选手连三晚去庙会打比赛","教练载了一整车选手，去外县的擂台"],
 save:["经理关掉一半的电扇来省电费","破掉的沙袋不买新的，自己缝补"],
 any:["教练对偷睡在擂台上的猫过敏，只好搬到停车场练习","新来的孩子整个星期都把拳套左右戴反，没有人敢说","馆里的大电扇上课到一半坏了，大家满身大汗",
  "有人把鸡寄养在拳馆后面，每天凌晨四点就叫","有位学生瘦了八公斤，带点心来请全馆吃","下大雨，拳馆屋顶在擂台角落漏水",
  "家长来道谢，说孩子学了泰拳后，不再沉迷游戏","拳馆前的饭店多了一道“拳手便当”","招牌掉了一个字，大家念错了一整个星期","整条巷子停电，大家用手机灯光练习"],
 north:["早上越来越冷，教练煮姜茶分给全馆","附近的人邀请大家去寺庙帮忙办大庙会","学生带了泰北香肠来请全馆"],
 isan:["隔壁功德会的莫兰唱得好大声，可以跟着节拍打拳","下大雨，拳馆后面的田变成了池塘","村民带了糯米饭和烤鸡来请全馆"],
 central:["塔庙的猴子偷走了一卷手带","游客在拳馆前拍照，还说想踢踢看靶","上课到一半，长尾船轰隆隆地开过去"],
 south:["海风太强，拳馆招牌都歪了","外国学生晒到全身通红，没办法来上课了","渔夫带了烤鱿鱼来请全馆"],
 win:["{f}第二回合KO获胜，市场的人聊了一整个星期","{f}在庙会擂台大比分获胜","{f}赢了在外府的第一场比赛"]};
function brLine(k,G,B,f){for(let i=0;i<6;i++){const t=brLine1(k,G,B,f);if(!(B.log||[]).slice(0,6).some(l=>l.t===t))return t;}return brLine1(k,G,B,f);}
function brLine1(k,G,B,f){const O=(B.ord||[]).filter(o=>o&&brEff(B,o.k)>.3).map(o=>o.k);const pool=k?BR_LINES[k]:Math.random()<.35&&O.length?BR_LINES[O[brRnd(O.length)]]:Math.random()<.35?BR_LINES[B.r]:BR_LINES.any;
  return pool[brRnd(pool.length)].replace("{f}",f?brName(f,B.r):"");}

/* ---------- events (one decision; unanswered → a neutral outcome) ---------- */
function brEvent(G,B){if((G.mail||[]).some(m=>m.ev==="br"&&!m.done&&!m.expired))return;const mgr=brStaff(B,"mgr"),best=(B.fighters||[]).slice().sort((a,b)=>b.sk-a.sk)[0],nm=RG[B.r].name,mn=mgr?brName(mgr,B.r):"馆里的人";
  const L=[];
  L.push(()=>{const amt=(2+brRnd(4))*10000*(brTrait(B,"mgr","sloppy")?1.4:1);return {k:"req",t:"申请拳馆用品维修费",b:`${mn}写信说，好几个沙袋和踢靶都破了，想申请买新的 ${fmt(amt)}。不买的话，选手和学生一定会抱怨`,o:[["ok",`批准 ${fmt(amt)}`,amt],["no","不批准，先用旧的",0]],d:{amt}};});
  if(B.rep<15)L.push(()=>({k:"low",t:"最近知道分馆的人不多",b:`${mn}说，附近的人还不太知道诗里猜拳馆有分馆：${nm}。要是总馆的女选手来直播或出席活动一次，应该会很有帮助`,o:[["live","近期会带大家去（下次拜访时，名望会升得比平常多）",0],["no","现在没空",0]]}));
  if(mgr&&now0(G)-(mgr.since||0)>20)L.push(()=>({k:"raise",t:`${mn}要求加薪`,b:`${mn}在分馆工作半年了，希望加薪20%，说也有别的拳馆来找`,o:[["ok",`加薪（+${fmt(Math.round(mgr.wage*.2/100)*100)}/周）`,0],["no","抱歉，现在还没办法加",0]]}));
  if(best&&best.sk>=5)L.push(()=>({k:"poach",t:`附近的拳馆想要：${brName(best,B.r)}`,b:`大拳馆（${nm}）来挖角，对象：${brName(best,B.r)}，分馆最强的选手，对方愿意付三万铢转会费，也可以给她奖金留住她`,o:[["keep","给奖金留住她 ฿20,000",20000],["let","让她走，收转会费 ฿30,000",0]],d:{fi:B.fighters.indexOf(best)}}));
  if((B.fac.class||0)>=2)L.push(()=>({k:"storm",t:"暴风雨来袭，拳馆屋顶受损",b:`昨晚的暴风雨吹坏了分馆屋顶：${nm}，掀掉了一半，紧急维修 ${fmt(40000)}，也可以先放着，不过学生可能会少一些`,o:[["ok",`马上修 ${fmt(40000)}`,40000],["no","先放着",0]]}));
  const e=L[brRnd(L.length)]();B.lastEv=gameWeek(G);
  addMail(G,{kind:"camp",ev:"br",r:B.r,ek:e.k,d:e.d||{},opts:e.o,from:`诗里猜拳馆分馆：${nm}`,title:e.t,body:e.b,exp:G.week+2});}
const now0=G=>gameWeek(G);
function brAnswer(G,m,k){const B=m.ek==="kid"?(brOf(G,brList(G)[0])||{}):brOf(G,m.r);if(!B||(m.ek!=="kid"&&!B.r)){m.done=true;m.res="这间分馆已经关闭";return true;}const o=(m.opts||[]).find(x=>x[0]===k);if(k!=="def"&&!o)return false;if(o&&o[2]&&G.cash<o[2])return false;if(o&&o[2])G.cash-=o[2];
  const t=m.ek||"",mgr=brStaff(B,"mgr");let res="";
  if(t==="req"){if(k==="ok"){B.mood=Math.min(100,B.mood+12);res="已批准，分馆的大家都很高兴";brLog(B,"收到了新的练习用品，全馆都很兴奋","good");}else{B.mood=Math.max(0,B.mood-(k==="def"?6:10));res="没有买新的，分馆的人有点抱怨";}}
  else if(t==="low"){if(k==="live"){B.wantLive=1;res="分馆等着总馆的女孩们来访";}else{B.rep=Math.max(0,B.rep-1);res="分馆慢慢自己找学生来";}}
  else if(t==="raise"){if(!mgr)res="";else if(k==="ok"){mgr.wage=Math.round(mgr.wage*1.2/100)*100;mgr.since=gameWeek(G);res=`加薪了 ${brName(mgr,B.r)}继续努力工作`;}
    else if(Math.random()<(k==="def"?.5:.4)*(mgr.ally?.3:1)){res=`${brName(mgr,B.r)}辞职去别的拳馆了`;brLog(B,res,"bad");delete B.staff.mgr;}else{mgr.since=gameWeek(G);res=`${brName(mgr,B.r)}抱怨了几句，但还是留下来了`;B.mood=Math.max(0,B.mood-4);}}
  else if(t==="poach"){const f=B.fighters[m.d&&m.d.fi];if(k==="keep"){if(f)f.loyal=1;res="给了奖金，她继续留在分馆";}
    else{if(f){B.fighters.splice(B.fighters.indexOf(f),1);brGone(G,f);G.cash+=30000;}res=`离开了，收到转会费 ${fmt(30000)}`;brLog(B,res,"bad");}}
  else if(t==="kid"){const r=k.startsWith("send_")?k.slice(5):null,B2=r&&brOf(G,r),D=m.d||{};
    if(B2&&(B2.fighters||[]).length<brDorm(B2)){const f={...D.o,sk:Math.round((2.6+Math.random())*10)/10,w:0,l:0,inj:0,joined:gameWeek(G),kid:1,loyal:1};B2.fighters.push(f);brLog(B2,`${D.nm}，诗里猜拳馆培养的孩子，成为分馆选手：`,"good");res=`派 ${D.nm}前往分馆：${RG[r].name} `;m.done=true;m.res=res;return true;}
    if(B2){res="那间分馆的选手宿舍满了，先留在总馆继续学";}else res=`${D.nm||""}继续在总馆学`;}
  else if(t==="storm"){if(k==="ok"){res="屋顶修好了";}else{B.stu=Math.max(0,Math.round(B.stu*.8));B.mood=Math.max(0,B.mood-8);res="还没修，少了一些学生";brLog(B,"暴风雨后屋顶漏水，少了好几个学生","bad");}}
  m.done=true;m.res=res||"收到";return true;}


/* ---------- v1.92 phase 2 (Man): our own students who grew up in the camp ask to become fighters — send them to a branch ---------- */
function brKidOffer(G){const L=brList(G);if(!L.length||typeof students!=="function"||students(G)<15)return;const S=G.season||1;G.brKid=G.brKid||{};
  if((G.brKid[S]||0)>=2||(G.mail||[]).some(m=>m.ev==="br"&&m.ek==="kid"&&!m.done&&!m.expired))return;if(Math.random()>.05)return;
  G.brKid[S]=(G.brKid[S]||0)+1;const o={f:brRnd(400),k:brRnd(3),p:brRnd(3),home:"lampang"},yrs=3+brRnd(4),nm=typeof rgNm==="function"?rgNm(o,"lampang"):"";
  const opts=L.map(r=>{const B=G.branch[r],room=(B.fighters||[]).length<brDorm(B);return ["send_"+r,`派去分馆：${RG[r].name}${room?"":"（宿舍满了）"}`,0];}).concat([["no","先留在总馆继续学",0]]);
  addMail(G,{kind:"camp",ev:"br",ek:"kid",d:{o,nm},opts,from:"丹师傅",title:`${nm}想当选手`,
    body:`${nm}在我们拳馆上课已经 ${yrs}年了，现在已经长大到可以真正出赛，跟老师说想当诗里猜拳馆的选手

身手还比不上外聘的选手，但薪水只要一半，而且非常爱我们拳馆，要派去哪间分馆？`,exp:G.week+3});}
/* ---------- once a year (week 45) the branch's best fighter goes for a provincial title in its region ---------- */
function brTitle(G,B){const F=(B.fighters||[]).filter(f=>!f.inj).sort((a,b)=>b.sk-a.sk)[0];if(!F||F.sk<4)return;const P=RG[B.r].prov,prov=P[brRnd(P.length)],D=ROAD_DEST[prov];
  const opp=5.2+Math.min(3,(G.season||1)*.15)+Math.random()*1.2,p=1/(1+Math.exp(-(F.sk+(B.fac.ring||0)*.3-opp)/.9)),won=Math.random()<p;
  if(won){(B.titles=B.titles||[]).push({season:G.season||1,prov,f:brName(F,B.r)});F.title=(F.title||0)+1;B.rep=Math.min(60,B.rep+8);G.rep=(G.rep||0)+1;
    brLog(B,`🏆 ${brName(F,B.r)}夺得府冠军${D?D.name:""}！总馆名望也提升了`,"good");
    addMail(G,{kind:"letter",from:`诗里猜拳馆分馆：${RG[B.r].name}`,title:`${brName(F,B.r)}成为府冠军${D?D.name:""}`,body:`分馆传来好消息：${RG[B.r].name}! ${brName(F,B.r)}，分馆的选手，赢得府冠军赛：${D?D.name:""}，今年的冠军

全府的人都认识诗里猜拳馆了 · 分馆名望 +8 · 总馆名望 +1`});}
  else brLog(B,`${brName(F,B.r)}挑战府冠军：${D?D.name:""}，决赛落败，明年再来`,"");}
/* ---------- the monthly report (one letter for every branch) ---------- */
/* v1.91.479 (Man: "รายงานของสาขามาทุกเดือน ทางจดหมาย ถึงภาพรวมค่ายสาขา"): one letter a month with the whole picture of every branch —
   money (and against last month), students, fame, fighters and the standout, staff, buildings, orders, the month's notable news,
   and one plain tip — so the player only needs to open a branch when the letter says something is worth doing */
function brTip(G,B){const L=brLoc(B),need=k=>(B.fac[k]||0)<L.cap[k];
  if(!brStaff(B,"mgr"))return "还没有分馆经理 · 雇用后可设定2项方针";
  if(!brStaff(B,"teacher"))return "还没有课程老师 · 雇用后会有更多人来学";
  if(!brStaff(B,"coach"))return "还没有教练 · 雇用后会有选手来应征";
  if(B.dem>brCap(B)&&need("class"))return "想学的人爆满 · 扩建课程场地可增加学费收入";
  if((B.fighters||[]).length>=brDorm(B)&&need("dorm"))return "宿舍满了 · 扩建可增加选手";
  const H=B.hist||[];if(H.length>=2&&H.slice(-2).every(h=>h.inc-h.out<0))return "连续两个月亏损 · 试试“节省开支”或“便宜的儿童班”方针";
  if(!(B.ord||[]).some(Boolean))return "还没设定方针 · 设定后，分馆每周会自己执行";
  return "这个月没有要处理的事 · 让分馆继续运作就好";}
function brMonthly(G){const L=brList(G);if(!L.length)return;const parts=[];let tot=0;const now=gameWeek(G);
  for(const r of L){const B=G.branch[r],M=B.mon,net=M.inc-M.out,prev=(B.hist||[]).slice(-1)[0];tot+=net;
    const repNow=Math.round(B.rep),dRep=prev?repNow-prev.rep:0;
    B.hist=(B.hist||[]).concat([{w:now,inc:M.inc,out:M.out,stu:B.stu,rep:repNow}]).slice(-12);
    const F=(B.fighters||[]).map(f=>({f,x:G.F[f.id]})).filter(o=>o.x),best=F.slice().sort((a,b)=>ovr(b.x.a)-ovr(a.x.a))[0],hurt=F.filter(o=>o.f.inj>0);
    const st=k=>{const s2=brStaff(B,k);return s2?`${brName(s2,r)} ${"★".repeat(s2.sk)}`:"空";},Lc=brLoc(B);
    const news=(B.log||[]).filter(l=>l.w>now-4&&l.tone).slice(0,2).map(l=>`  • ${l.t}`);
    parts.push([`━━ 分馆：${RG[r].name} · ${Lc.n} ━━`,
      `金钱：收入 ${fmt(M.inc)} · 支付 ${fmt(M.out)} · ${net>=0?"盈利":"亏损"} ${fmt(Math.abs(net))}${prev?`（上个月 ${fmt(prev.inc-prev.out)})`:""}`,
      `学员 ${B.stu}/${brCap(B)} · 名望 ${repNow}${dRep?` (${dRep>0?"+":""}${dRep})`:""} · 士气 ${Math.round(B.mood)}`,
      `选手 ${F.length}/${brDorm(B)} · 本月胜场 ${M.w} 负 ${M.l}${best?` · 亮眼：${best.x.name} Lv.${best.x.lvl} (${best.x.rec.w}-${best.x.rec.l})`:""}${hurt.length?` · 受伤：${hurt.map(o=>o.x.name).join(", ")}`:""}`,
      `团队：经理 ${st("mgr")} · 教练 ${st("coach")} · 课程老师 ${st("teacher")}`,
      `建筑：${Object.entries(BR_FAC).map(([k,Fx])=>`${Fx.n} ${B.fac[k]||0}/${Lc.cap[k]}`).join(" · ")}`,
      `方针：${(B.ord||[]).filter(Boolean).map(o=>BR_ORD[o.k].n).join(", ")||"尚未设定"}`,
      ...(news.length?["本月大事：",...news]:[]),
      `建议：${brTip(G,B)}`].join("\n"));
    B.mon={inc:0,out:0,w:0,l:0};}
  addMail(G,{kind:"letter",from:"诗里猜拳馆 · 分馆部",title:`分馆月报 · ${tot>=0?"盈利":"亏损"} ${fmt(Math.abs(tot))}`,body:parts.join("\n\n")+`

本月所有分馆合计 ${tot>=0?"盈利":"亏损"} ${fmt(Math.abs(tot))} · 可在 拳馆 ▸ 业务 ▸ 分馆 查看`,brRep:1});}

/* ---------- scenes: the land tour and the visits ---------- */
const brGuide=r=>RG_CID0[r];
function brTourScene(G,r){const cid=brGuide(r),me=cid?{n:cid,l:"casual"}:{n:"npc",who:RG[r].champ},/* v1.92: the champion's own portrait even before she has a G.F record */L=BR_LOC[r],bg=BR_BG[r];
  return [{n:"nar",bg,t:`${RG[r].champ}答应带大家去看开诗里猜拳馆分馆的土地，地点：${RG[r].name}，开着车看了一整天`},
   {...me,t:r==="north"?"我看好三个地方了，每个地方的好都不一样，请经理来选哦":r==="isan"?"我帮你盯好三个地方啦！每个都有每个的好！":r==="south"?"带你去看三个地方，每个地方的好都不一样":"我帮忙挑了三个地方，各有各的优点"},
   ...L.map(l=>({...me,t:`${l.n}… ${l.tip}`})),
   {n:"nar",bg,t:"傍晚，大家一起吃饭，标着三个点的地图放在桌子中间，可在 拳馆 ▸ 分馆 选择地点"}];}
const BR_VISIT=[
 {k:"live",bg:null,s:(g,B,mn)=>[["nar",`${g}在分馆门前直播，附近的孩子围过来，把巷子挤得满满的`],["g",`大家好！今天来参观诗里猜拳馆${RG[B.r].name}分馆！`],["nar","观看人数一直往上升，分馆经理只好出来，在门口发报名表"]],rep:4},
 {k:"kid",s:(g,B)=>[["nar",`有个小学生来挑战：${g}，比赛踢靶`],["g","来吧！要是踢得比我用力，就请全班吃冰淇淋"],["nar",`${g}故意踢得很轻，让孩子赢，全班一起跑去冰淇淋店`]],mood:6},
 {k:"food",s:(g,B)=>[["nar",B.r==="north"?"分馆经理带大家去门口有名的店吃咖喱面":B.r==="isan"?"村民端来螃蟹鱼露木瓜沙拉和烤鸡欢迎大家":B.r==="south"?"分馆经理带大家去吃南部咖喱米线，辣到耳朵嗡嗡响":"分馆经理带大家去河边吃船面"],["g","好好吃……可是好辣！再给我一杯水"],["nar","整桌人都笑了"]],bond:1},
 {k:"teach",s:(g,B)=>[["nar",`分馆教练请人来示范，由谁示范：${g}，分馆选手都在看`],["g","这招要把重心放在后脚，先慢慢跟着我做"],["nar","分馆选手眼睛眨都不眨地看着，跟着练到天黑"]],fi:.3},
 {k:"rain",s:(g,B)=>[["nar","下大雨，整间拳馆停电"],["g","没关系，用手电筒也能练，就像我们拳馆刚开始的时候一样"],["nar","全馆打开手机灯，继续练到雨停"]],mood:8},
 {k:"walk",s:(g,B)=>[["nar",`傍晚，${g}邀我在分馆附近散步`],["g","真没想到，爷爷的小拳馆，会在这么远的地方有分馆"],["g","……谢谢你带我来"]],bond:2}];
function brVisitScene(G,B,gid){const f=G.F[gid],g=f?f.name:"",mgr=brStaff(B,"mgr"),mn=mgr?brName(mgr,B.r):"",V=B.wantLive?BR_VISIT[0]:BR_VISIT[brRnd(BR_VISIT.length)],bg=BR_BG[B.r];
  const st=[{n:"nar",bg,t:`${g}和经理去拜访诗里猜拳馆分馆：${RG[B.r].name}`},...V.s(g,B,mn).map(([w,t])=>w==="g"?{n:gid,l:"casual",t}:{n:"nar",t})];return {st,V};}
function brVisit(G,r,gid,done){const B=brOf(G,r),f=G.F[gid];if(!B||!f||G.cash<BR_VISIT_COST||gameWeek(G)-(B.lastVisit||-99)<BR_VISIT_GAP)return false;G.cash-=BR_VISIT_COST;B.lastVisit=gameWeek(G);
  const {st,V}=brVisitScene(G,B,gid),live=B.wantLive;B.wantLive=0;
  B.rep=Math.min(60,B.rep+3+(live?6:0)+(V.rep||0));B.mood=Math.min(100,B.mood+10+(V.mood||0));if(V.fi)for(const f of B.fighters||[]){const x=brReal(G,B,f);for(const k in x.a)x.a[k]=Math.min(20,x.a[k]+V.fi);f.sk=brSk(x);}
  if(typeof add==="function"){add(G,gid,"bond",2+(V.bond||0));add(G,gid,"morale",4);}
  brLog(B,`${f.name}和经理来分馆了，馆里的大家都很高兴`,"good");
  playScene(st,()=>{save();done&&done();},{bg:BR_BG[r],look:"casual"});return true;}

/* ---------- the page: ค่าย ▸ สาขา ---------- */
function brTabBtn(cs){return brShow(G)?`<button data-act="csub" data-v="branch" aria-pressed="${cs==="branch"}"><i class="cico">🏘</i>分馆</button>`:"";}
function brHTML(){const L=brList(G),sel=L.includes(UI.brSel)?UI.brSel:L[0],open=RG_ORDER.filter(r=>brCanOpen(G,r)),pick=UI.brPick&&brCanOpen(G,UI.brPick)?UI.brPick:null;
  const tabs=L.length>1?`<div class="seg sm brsel">${L.map(r=>`<button data-act="brsel" data-v="${r}" aria-pressed="${r===sel}">${RG[r].name}</button>`).join("")}</div>`:"";
  return `<section class="px card cpane on brpage"><h3>分馆</h3>
   <p class="meta">各地区的诗里猜拳馆分馆，由你雇的人和设定的方针自行运作 · 不用每周照顾 · 每个月邮箱会收到报告</p>
   ${pick?brPickHTML(pick):""}
   ${open.length&&!pick?`<div class="bropen">${open.map(r=>`<div class="item nw"><div><div class="t">开设分馆：${RG[r].name}</div><div class="meta">${RG[r].champ}会带你去看三块地 · 地价 ${fmt(Math.min(...BR_LOC[r].map((l,i)=>brLandC(r,i))))}–${fmt(Math.max(...BR_LOC[r].map(l=>l.c)))}</div></div><button class="btn sm gold" data-act="brtour" data-v="${r}">去看地</button></div>`).join("")}</div>`:""}
   ${!L.length&&!open.length?`<p class="meta center">完成某地区的故事（📜 在四地区之战页面）后，该地区冠军会邀请你开分馆</p>`:""}
   ${RG_ORDER.filter(r=>!brOf(G,r)&&!brCanOpen(G,r)).length&&L.length+open.length?`<p class="meta">🔒 ${RG_ORDER.filter(r=>!brOf(G,r)&&!brCanOpen(G,r)).map(r=>RG[r].name).join(" · ")} · 要先完成该地区的故事（📜 在四地区之战页面）</p>`:""}
   </section>${sel?tabs+brOneHTML(brOf(G,sel)):""}`;}
function brPickHTML(r){const cid=brGuide(r);return `<div class="brpick"><p class="meta"><b>选择分馆地点：${RG[r].name}</b> · 选定后不能搬</p>${BR_LOC[r].map((l,i)=>`<div class="item nw brloc"><div><div class="t">${l.n}</div>
   <div class="meta">“${l.tip}” <i>— ${RG[r].champ}</i></div>${brLandC(r,i)<l.c?`<div class="meta goldt">特别价 · 这块地来自拳馆帮过的那件事</div>`:""}<div class="meta">想学的人 ${l.dem>=1.3?"多":l.dem>=.9?"中等":"少"} · 维护费 ${l.up>=1.3?"贵":l.up>=.9?"普通":"便宜"} · 教学场最高等级 ${l.cap.class} · 选手宿舍最高等级 ${l.cap.dorm}${l.tour>=1.2?" · 游客多":""}</div></div>
   <button class="btn sm gold" data-act="brbuy" data-v="${r}" data-k="${i}" ${G.cash<brLandC(r,i)?"disabled":""}>购买 ${fmt(brLandC(r,i))}${brLandC(r,i)<l.c?` <s>${fmt(l.c)}</s>`:""}</button></div>`).join("")}<button class="btn sm ghost" data-act="brpickno">先不要</button></div>`;}
function brOneHTML(B){const r=B.r,L=brLoc(B),sub=UI.brSub||"over",now=gameWeek(G),cv=now-(B.lastVisit||-99)>=BR_VISIT_GAP,x=B.last||{};
  const head=`<section class="px card camphead brhead" style="background-image:linear-gradient(90deg,rgba(20,16,32,.95),rgba(20,16,32,.55)),url(${ASSET}${BR_IMG[r]})"><div>
    <span class="pill gold">分馆：${RG[r].name}</span><h3>${L.n}</h3>
    <p class="meta">分馆名望 <b>${Math.round(B.rep)}</b> · 士气 <b>${Math.round(B.mood)}</b> · 学生 <b>${B.stu}/${brCap(B)}</b>${B.dem>brCap(B)?"（想学的人爆满）":""} · 选手 <b>${(B.fighters||[]).length}/${brDorm(B)}</b></p>
    <p class="meta">上周收入 ${fmt(x.inc||0)} · 支付 ${fmt(x.out||0)} · <b class="${(x.inc||0)-(x.out||0)<0?"neg":"pos"}">${fmt((x.inc||0)-(x.out||0))}</b></p>
    <button class="btn sm gold" data-act="brvisitpick" data-v="${r}" ${!cv||G.cash<BR_VISIT_COST?"disabled":""}>${cv?`💖 带女孩们去拜访 ${fmt(BR_VISIT_COST)}`:`距离下次可拜访 ${BR_VISIT_GAP-(now-B.lastVisit)} 周`}</button>${B.wantLive?` <span class="pill">分馆等着直播</span>`:""}</div></section>`;
  const vp=UI.brVisit===r?`<section class="px card"><p class="meta"><b>带谁一起去？</b></p><div class="brgirls">${roster(G).filter(f=>!f.injury&&G.F[f.id]).slice(0,10).map(f=>`<button class="btn sm" data-act="brvisit" data-v="${r}" data-k="${f.id}">${esc(f.name)}</button>`).join("")}</div><button class="btn sm ghost" data-act="brvisitno">取消</button></section>`:"";
  const seg=`<div class="seg subtabs brsubs">${[["over","总览"],["people","人员"],["ord","方针"],["log","保存"]].map(([k,n])=>`<button data-act="brsub" data-v="${k}" aria-pressed="${sub===k}">${n}</button>`).join("")}</div>`;
  let body="";
  if(sub==="over"){const H=(B.hist||[]).slice(-6);
    body=`<section class="px card"><h3>建筑</h3><div class="facs">${Object.entries(BR_FAC).map(([k,F])=>{const l=B.fac[k]||0,m=L.cap[k];
      return `<div class="item fac"><div><div class="t">${F.n} <span class="pips">${Array.from({length:m},(_,i)=>`<i class="${i<l?"on":""}"></i>`).join("")}</span></div><div class="meta">${F.d}</div></div>${l<m?`<button class="btn sm gold" data-act="brfac" data-v="${r}" data-k="${k}" ${G.cash<F.c[l]?"disabled":""}>${fmt(F.c[l])}</button>`:"<span class=\"pill green\">最高</span>"}</div>`;}).join("")}</div>
      <p class="meta">这个地点最高可升到显示的格数 · 已投资合计 ${fmt(B.spent||0)}</p></section>
     <section class="px card" data-brs="money"><h3>上周财务</h3>
      <div class="kv-row"><span>学费 ${B.stu} 人 × ${fmt(x.fee||0)}</span><b class="num pos">+${fmt((x.inc||0)-(x.purse||0))}</b></div>
      <div class="kv-row"><span>分馆选手奖金</span><b class="num pos">+${fmt(x.purse||0)}</b></div>
      <div class="kv-row"><span>老师与选手薪水</span><b class="num neg">−${fmt(x.wages||0)}</b></div>
      <div class="kv-row"><span>分馆维护费${x.ords?" + 方针费用":""}</span><b class="num neg">−${fmt((x.up||0)+(x.ords||0))}</b></div>
      ${(B.titles||[]).length?`<p class="meta">🏆 府冠军：${B.titles.map(t=>`${esc(t.f)} (${esc(ROAD_DEST[t.prov]?ROAD_DEST[t.prov].name:"")} 第 ${t.season})`).join(" · ")}</p>`:""}
      ${H.length?`<p class="meta">每月：${H.map(h=>`<b class="${h.inc-h.out<0?"neg":"pos"}">${fmt(h.inc-h.out)}</b>`).join(" · ")}</p>`:""}</section>`;}
  if(sub==="people"){const hr=UI.brHire;
    body=`<section class="px card" data-brs="staff"><h3>分馆人员</h3>${Object.entries(BR_ROLE).map(([k,R])=>{const s=brStaff(B,k),T=s&&BR_TRAIT[k].find(t=>t.k===s.tr);
      return `<div class="item nw"><div><div class="t">${R.n}${s?` · ${esc(brName(s,r))} ${"★".repeat(s.sk)}${"☆".repeat(5-s.sk)}`:` · <span class="goldt">空缺</span>`}</div><div class="meta">${s?`${T?`<b>${T.n}</b> ${T.d} · `:""}薪水 ${fmt(s.wage)}/周`:R.d}</div></div>
       <div class="brbtns">${s?`<button class="btn sm ghost" data-act="brfire" data-v="${r}" data-k="${k}">让其离开</button>`:""}<button class="btn sm ${s?"":"gold"}" data-act="brhireopen" data-v="${k}">${s?"找新人":"雇人"}</button></div></div>
       ${hr===k?`<div class="brcand">${brCand(G,B,k).map((c,i)=>{const T2=BR_TRAIT[k].find(t=>t.k===c.tr);return `<div class="item nw"><div><div class="t">${esc(brName(c,r))} ${"★".repeat(c.sk)}${"☆".repeat(5-c.sk)}</div><div class="meta"><b>${T2.n}</b> ${T2.d} · 工资 ${fmt(c.wage)}/周</div></div><button class="btn sm gold" data-act="brhire" data-v="${r}" data-k="${k}" data-i="${i}" ${G.cash<BR_HIRE?"disabled":""}>雇用 (${fmt(BR_HIRE)})</button></div>`;}).join("")||`<p class="meta">还没有新的人来应征，再等两三周吧</p>`}<p class="meta">应征者每4周更换 · 总馆名望越高，来应征的人越优秀</p></div>`:""}`;}).join("")}</section>
     <section class="px card" data-brs="fighters"><h3>分馆选手 ${(B.fighters||[]).length}/${brDorm(B)}</h3>${(B.fighters||[]).length?(B.fighters||[]).slice().sort((a,b)=>b.sk-a.sk).map(f=>{const x=brReal(G,B,f);return `<div class="item nw rkrow"><div class="l"><button class="rkface" data-act="fighter" data-id="${x.id}" aria-label="${esc(x.name)}">${faceImg(x)}</button><div><div class="t"><button class="linkbtn" data-act="fighter" data-id="${x.id}">${esc(x.name)}</button> <span class="meta">Lv.${x.lvl}</span>${f.kid?` <span class="pill">自家培养</span>`:""}${f.title?` <span class="pill gold">🏆×${f.title}</span>`:""}${f.inj?` <span class="pill red">受伤 ${f.inj} 周</span>`:""}</div><div class="meta">${styleOf(x.a)} · ${rec(x)} · ${formHTML(x)}</div></div></div></div>`;}).join(""):`<p class="meta">${brStaff(B,"coach")?(brDorm(B)?"教练正在寻找选手":"要先盖选手宿舍，才会有选手入住"):"先雇用教练，教练会找选手来"}</p>`}</section>`;}
  if(sub==="ord"){const n=brSlots(B);
    body=`<section class="px card" data-brs="ord"><h3>拳馆方针</h3><p class="meta">分馆每周照方针执行 · 6周后效果达到最大</p>
      ${Array.from({length:n},(_,i)=>{const o=(B.ord||[])[i];return `<div class="brslot"><div class="t">栏位 ${i+1}: ${o?`<b>${BR_ORD[o.k].n}</b> <small class="meta">效果 ${Math.round(brEff(B,o.k)*100)}%</small>`:"<span class=\"meta\">尚未设定</span>"}</div>
       <div class="seg sm brords">${Object.entries(BR_ORD).map(([k,O])=>{const used=(B.ord||[]).some((x,j)=>x&&x.k===k&&j!==i),lock=k==="foreign"&&!brTrait(B,"teacher","eng");return `<button data-act="brord" data-v="${r}" data-k="${k}" data-i="${i}" aria-pressed="${!!(o&&o.k===k)}" ${used||lock?"disabled":""} title="${O.d}">${O.n}</button>`;}).join("")}${o?`<button data-act="brord" data-v="${r}" data-k="" data-i="${i}">清除</button>`:""}</div></div>`;}).join("")}
      <div class="brordhelp">${Object.values(BR_ORD).map(O=>`<p class="meta"><b>${O.n}</b> ${O.d}</p>`).join("")}</div></section>`;}
  if(sub==="log")body=`<section class="px card" data-brs="log"><h3>分馆记录</h3>${(B.log||[]).map(l=>`<p class="brlog ${l.tone}"><small>第 ${Math.ceil(l.w/52)} 第${((l.w-1)%52)+1}周</small> ${esc(l.t)}</p>`).join("")||`<p class="meta">还没有任何事</p>`}</section>`;
  return head+vp+seg+body;}

if(typeof ACT!=="undefined")Object.assign(ACT,{
  brsel:d=>{UI.brSel=d.v;UI.brHire=null;UI.brVisit=null;render();},
  brsub:d=>{UI.brSub=d.v;UI.brHire=null;render();},
  brtour:d=>{const r=d.v;if(!brCanOpen(G,r))return;playScene(brTourScene(G,r),()=>{UI.tab="camp";UI.csub="branch";UI.brPick=r;render();},{bg:BR_BG[r],look:"casual"});},
  brpickno:()=>{UI.brPick=null;render();},
  brbuy:d=>{if(brBuy(G,d.v,+d.k)){UI.brPick=null;UI.brSel=d.v;UI.brSub="people";AU.sfx("build");save();toast(`诗里猜拳馆分馆开张：${RG[d.v].name} · 可以开始雇人和设定方针了`);}else toast("钱不够");render();},
  brfac:d=>{if(brFacBuy(G,d.v,d.k)){AU.sfx("build");save();}else toast("钱不够");render();},
  brhireopen:d=>{UI.brHire=UI.brHire===d.v?null:d.v;render();},
  brhire:d=>{if(brHire(G,d.v,d.k,+d.i)){UI.brHire=null;save();toast("已雇用");}else toast("钱不够");render();},
  brfire:d=>{if(brFire(G,d.v,d.k))save();render();},
  brord:d=>{if(brOrdSet(G,d.v,+d.i,d.k||null))save();render();},
  brvisitpick:d=>{UI.brVisit=UI.brVisit===d.v?null:d.v;render();},
  brvisitno:()=>{UI.brVisit=null;render();},
  brvisit:d=>{UI.brVisit=null;if(!brVisit(G,d.v,d.k,()=>render()))toast("现在还不能拜访");render();}});

/* the week runs inside the chapter's own weekly step */
if(typeof REGION!=="undefined"&&!REGION.__br){REGION.__br=1;const w0=REGION.weekly;REGION.weekly=function(G){w0.call(this,G);try{brWeekly(G);}catch(e){console.error(e);}};}

/* v1.91.477 (Man): "กดดู แล้วป๊อปอัพสาขานั้นขึ้นมาให้เห็นทั้งภาพ มีแทปย่อย อัพเกรด บุคลากร นักมวย รายรับรายจ่าย"
   The branch page is a short list of cards; tapping one opens the branch in a pop-up: the camp drawn by the same renderer as our
   own camp (it grows with the branch's buildings), the key numbers, and four tabs. The old sections are reused inside the tabs. */
const BR_FX={class:l=>l?`可收学生 ${l*10} 人`:"尚未建造",ring:l=>l?`更容易赢 · 名望升得快（等级 ${l})`:"尚未建造",yard:l=>l?`选手进步更快（等级 ${l})`:"尚未建造",dorm:l=>l?`可住选手 ${l*2} 人`:"尚未建造"};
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
  return `<section class="px card cpane on brpage"><h3>分馆 ${L.length}/4</h3>${pick?brPickHTML(pick):""}
   <div class="brcards">${L.map(r=>{const B=brOf(G,r),n=brNet(B);return `<button class="brcard" data-act="bropen" data-v="${r}" style="background-image:linear-gradient(180deg,rgba(20,16,32,.1),rgba(20,16,32,.92)),url(${ASSET}${BR_IMG[r]})">
     <b>分馆：${RG[r].name}</b><span>${brLoc(B).n}</span><span class="meta">选手 ${(B.fighters||[]).length} · 学员 ${B.stu||0} · <b class="${n<0?"neg":"pos"}">${fmt(n)}/周</b></span></button>`;}).join("")}
    ${open.filter(r=>r!==pick).map(r=>`<button class="brcard new" data-act="brtour" data-v="${r}"><b>+ 开设分馆：${RG[r].name}</b><span class="meta">${RG[r].champ}会带你去看地</span></button>`).join("")}</div>
   ${!L.length&&!open.length?`<p class="meta center">${brFinal(G)?"完成某地区的故事后，该地区冠军会邀请你开分馆":"🔒 赢得那伽联赛后可开设分馆"}</p>`:""}</section>`;}
function brModalHTML(r){const B=brOf(G,r);if(!B)return "";const L=brLoc(B),t=UI.brTab||"fac",now=gameWeek(G),cv=now-(B.lastVisit||-99)>=BR_VISIT_GAP,n=brNet(B);
  const pieces=sub=>{const o=UI.brSub;UI.brSub=sub;const h=brOneHTML(B);UI.brSub=o;return h;};
  const sec=(h,mark)=>{const i=h.indexOf(mark);if(i<0)return "";const s=h.lastIndexOf("<section",i);const e=h.indexOf("</section>",i);return h.slice(s,e+10);};
  let body="";
  if(t==="fac")body=`<div class="fcards">${Object.entries(BR_FAC).map(([k,F])=>{const l=B.fac[k]||0,m=L.cap[k],c=l<m?F.c[l]:null;
     return `<div class="fcard ${l>=m?"max":""}"><div class="fc-top"><i class="fc-ic">${BR_IC[k]}</i><div class="fc-n"><b>${F.n}</b><span class="meta"><span class="pips">${Array.from({length:m},(_,i)=>`<i class="${i<l?"on":""}"></i>`).join("")}</span> 等级 ${l}/${m}</span></div></div>
      <div class="fc-fx"><div><small>现在</small><span>${BR_FX[k](l)}</span></div>${l<m?`<div class="nx"><small>等级 ${l+1}</small><span>${BR_FX[k](l+1)}</span></div>`:""}</div>
      <div class="fc-foot"><span></span>${c!=null?`<button class="btn sm gold" data-act="brfac" data-v="${r}" data-k="${k}" ${G.cash<c?"disabled":""}>${fmt(c)}</button>`:"<span class=\"pill green\">最高</span>"}</div></div>`;}).join("")}</div>`;
  if(t==="staff"){const P=pieces("people");body=sec(P,'data-brs="staff"')+pieces("ord").replace(/^[\s\S]*?(<section class="px card" data-brs="ord">)/,"$1").replace(/<div class="seg subtabs brsubs">[\s\S]*?<\/div>/,"");body=body.slice(0,body.lastIndexOf("</section>")+10);}
  if(t==="fighters")body=sec(pieces("people"),'data-brs="fighters"')||`<p class="meta center">还没有选手</p>`;
  if(t==="money"){const O=pieces("over");body=sec(O,'data-brs="money"')+sec(pieces("log"),'data-brs="log"');}
  return `<div class="brmodal"><div class="brart"><canvas class="brcv" width="640" height="360" data-brcamp="${r}" style="background-image:url(${ASSET}${BR_IMG[r]})" aria-label="分馆图片 ${RG[r].name}"></canvas>
    <div class="brart-t"><span class="pill gold">分馆：${RG[r].name}</span><b>${L.n}</b></div></div>
   <div class="brstats"><div><small>名望</small><b>${Math.round(B.rep)}</b></div><div><small>学生</small><b>${B.stu||0}/${brCap(B)}</b></div><div><small>选手</small><b>${(B.fighters||[]).length}/${brDorm(B)}</b></div><div><small>每周</small><b class="${n<0?"neg":"pos"}">${fmt(n)}</b></div></div>
   <button class="btn sm gold brvisitbtn" data-act="brvisitpick" data-v="${r}" ${!cv||G.cash<BR_VISIT_COST?"disabled":""}>${cv?`💖 带女孩们去拜访 ${fmt(BR_VISIT_COST)}`:`距离下次可拜访 ${BR_VISIT_GAP-(now-B.lastVisit)} 周`}</button>
   ${UI.brVisit===r?`<div class="brgirls">${roster(G).filter(f=>!f.injury).slice(0,10).map(f=>`<button class="btn sm" data-act="brvisit" data-v="${r}" data-k="${f.id}">${esc(f.name)}</button>`).join("")}<button class="btn sm ghost" data-act="brvisitno">取消</button></div>`:""}
   <div class="seg subtabs brtabs">${[["fac","建筑"],["staff","人手"],["fighters","选手"],["money","钱"]].map(([k,nm])=>`<button data-act="brtab" data-v="${k}" aria-pressed="${t===k}">${nm}</button>`).join("")}</div>
   <div class="brbody">${body}</div></div>`;}
if(typeof ACT!=="undefined")Object.assign(ACT,{
  bropen:d=>{UI.brSel=d.v;UI.brTab=UI.brTab||"fac";UI.modal={type:"branch",r:d.v};render();},
  brtab:d=>{UI.brTab=d.v;UI.brHire=null;render();}});
{const b0=brHTML;brHTML=function(){return brListHTML();};}

if(typeof POP_DYN!=="undefined")POP_DYN.br_open=G=>{const L=RG_ORDER.filter(r=>brCanOpen(G,r));if(!L.length)return null;
  return {ic:"🏘",t:"新！分馆",d:`赢得那伽联赛，诗里猜拳馆名扬全国 · 曾经帮助过的冠军家人备好了土地等着你（${L.map(r=>RG[r].name).join(" · ")}） · 分馆由你雇的人自行运作，每个月会寄来报告`,res:"可到 拳馆 ▸ 业务 ▸ 分馆 去看地"};};

// ================= v1.92 (hidden with the regional chapter) มหากาพย์สี่ภาค — the regions' stories beside the cups =================
/* Man (9 Dec 2026): each region's trouble keeps going after the off-schedule fight — the camp goes back to provinces it already
   holds the belt of (local trips) to chase the enemy's network, one province at a time, collects four clues, then a big clash,
   then the champion (or her family) asks us to open a branch there. Not needed for the cups; needed for that region's branch.
   Rules: old story stays · the epic fixes outside trouble (gangs, sasaeng, contracts), hearts stay in the champions' own chapters ·
   never rewrite a past · works whether or not the champion has joined · no new portraits (narration, phones, existing faces).
   Spec: claude/regional-epic-plan.md (v2). */

/* foes: the existing gang sprites under new names */
if(typeof QK!=="undefined")Object.assign(QK,{
  ep_n1:{fst:"pressure",name:"管湄公河赌场的金龙手下",sprite:"rg_jinlong1",lvl:-.8,tilt:{punch:1.5,power:1,iq:-1.5},color:"#3c6e5a",grp:"gang"},
  ep_n2:{fst:"power",name:"金龙的皮衣打手",sprite:"rg_jinlong1",lvl:-.5,tilt:{power:2,punch:1,speed:-1},color:"#2f5546",grp:"gang"},
  ep_n3:{fst:"inside",name:"金龙的亲信",sprite:"rg_jinlong1",lvl:-.3,tilt:{knee:1.5,clinch:1.5,iq:-1},color:"#2f5546",grp:"gang"},
  ep_n4:{fst:"counter",name:"陶瓷厂看守",sprite:"rg_jinlong1",lvl:-.2,tilt:{guard:1.5,counter:1},color:"#3c6e5a",grp:"gang"},
  ep_n5:{fst:"power",name:"大老板雇的拳手",sprite:"rg_jinlong2",lvl:.4,tilt:{power:2,punch:1.5,dur:1},color:"#1f3d33",grp:"gang"},
  ep_n6:{fst:"power",name:"龙哥（回来报仇）",sprite:"rg_jinlong2",lvl:.6,tilt:{power:2,punch:1.5,dur:1.5,foot:-1},color:"#c9a227",grp:"gang"},
  ep_i1:{fst:"pressure",name:"驻县的那伽星探",sprite:"rg_chaytrae1",lvl:-.8,tilt:{punch:1.5,iq:-1},color:"#1f6b3a",grp:"gang"},
  ep_i2:{fst:"power",name:"管孩子的那伽教练",sprite:"rg_chaytrae1",lvl:-.4,tilt:{power:2,dur:1,speed:-1},color:"#14532d",grp:"gang"},
  ep_i3:{fst:"inside",name:"那伽雇的拳手",sprite:"rg_chaytrae2",lvl:.2,tilt:{knee:1.5,punch:1,power:1},color:"#0f3d24",grp:"gang"},
  ep_i4:{fst:"power",name:"那伽伊善地区星探头子",sprite:"rg_chaytrae2",lvl:.55,tilt:{power:2,punch:1.5,dur:1},color:"#0b2e1b",grp:"gang"},
  ep_s1:{fst:"pressure",name:"白熊帮收保护费的人",sprite:"rg_russian1",lvl:-.8,tilt:{punch:1.5,power:1,iq:-1.5},color:"#5a6b7a",grp:"gang"},
  ep_s2:{fst:"inside",name:"白熊帮快艇船员",sprite:"rg_russian1",lvl:-.4,tilt:{clinch:1.5,knee:1,power:1},color:"#44525e",grp:"gang"},
  ep_s3:{fst:"power",name:"季马（回来报仇）",sprite:"rg_russian1",lvl:.1,tilt:{power:1.5,punch:1.5,dur:1},color:"#33404b",grp:"gang"},
  ep_s3b:{fst:"power",name:"鲍里斯新的右手",sprite:"rg_russian1",lvl:.1,tilt:{power:1.5,punch:1.5,dur:1},color:"#4b3333",grp:"gang"}, /* v1.91.387: Songkhla — Dima is in jail by then, so the one who stands in for him has his own name */
  ep_s4:{fst:"power",name:"安达曼白熊 鲍里斯",sprite:"rg_russian2",lvl:.6,tilt:{power:2,punch:1.5,dur:1.5,foot:-1},color:"#e8eef4",grp:"gang"},
  ep_c1:{fst:"footwork",name:"假影片摄影师",sprite:"rg_sasaeng1",lvl:-.9,tilt:{speed:1.5,iq:-1},color:"#b84d8c",grp:"gang"},
  ep_c2:{fst:"pressure",name:"拿荧光棒的私生饭新人",sprite:"rg_sasaeng1",lvl:-.5,tilt:{punch:1.5,iq:-1.5},color:"#9b3d76",grp:"gang"},
  ep_c3:{fst:"counter",name:"私生饭副首领",sprite:"rg_sasaeng1",lvl:-.1,tilt:{counter:1.5,guard:1},color:"#7d2f60",grp:"gang"},
  ep_c4:{fst:"counter",name:"私生饭首领（新账号）",sprite:"rg_sasaeng2",lvl:.6,tilt:{counter:2,guard:1.5,punch:1},color:"#5b1f46",grp:"gang"}});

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
  if(rgIn(G,cid))return epInT(G,T,cid)?{n:"nar",t:`${nm}跟着这趟旅程来了，不用人说就自己走在前面带路`}:{n:"nar",t:`${nm}从诗里猜拳馆打来视频通话，画面跟着车子摇晃`};
  return {n:"nar",t:`${nm}从傍晚就在饭店大厅等着`};}
const epC=(r,f,t)=>({n:epCid(r),f,l:"casual",t});
const epN=(t,mk)=>mk?{n:"nar",t,mk}:{n:"nar",t};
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
  if(!epRiders(G,T).length){playScene([...intro,epN("不过今晚这趟旅程没有人能出赛，一起来的选手在当地擂台受伤了"),epN("这件事还留在这个府，下次旅程多带一位选手来吧")],()=>{save();done();},{bg:e.bg||REGION.hotelBg[r],look:"casual"});return;}
  e.__way=null;const W=(typeof EP_WAYS!=="undefined"&&EP_WAYS[e.id]||[]).filter(w=>!w.need||w.need===epCid(r)||epHas(G,T,w.need)).slice(0,3); /* v1.91.480: the region's champion leads her own chapters, in our camp or not */
  const opts=W.length?W.map(w=>({t:w.t,fx:()=>{go=1;e.__way=w;},then:(w.then||[]).filter(Boolean)})):[{t:e.go||"今晚就去解决",fx:()=>{go=1;}}];
  playScene([...intro,{n:"nar",t:"要怎么进去？",choice:[...opts,{t:"今晚还没准备好，留到下次旅程",then:[epN("大家回到房间，这件事还在这个府等着")]}]}],()=>{
    if(!go){save();done();return;}const wf=(e.__way&&e.__way.fx)||{};if(wf.cost)G.cash-=wf.cost;epBout(G,T,e,r,wf.skip&&e.foes.length>1?1:0,done);},{bg:e.bg||REGION.hotelBg[r],look:"casual"});}
function epBout(G,T,e,r,i,done){const S=epS(G,r),N=e.foes.length,F=e.foes[i],K=QK[F.qk];
  const riders=epRiders(G,T).filter(f=>!(e.__lost||[]).includes(f.id));
  const fin=won=>{if(won){S.done[e.id]=gameWeek(G);G.rep=(G.rep||0)+.5;if(e.ally&&!S.ally.some(a=>a.nm===e.ally.nm))S.ally.push({...e.ally});G.log=G.log||[];G.log.push(`${EPIC[r].title} · ${e.name}${e.clue?` · 获得线索：${e.clue} (${epClues(G,r)}/4)`:""}`);
      const wf=(e.__way&&e.__way.fx)||{};if(wf.rep)G.rep+=wf.rep;if(wf.allySk&&e.ally){const a=S.ally.find(x=>x.nm===e.ally.nm);if(a)a.sk=Math.min(5,(a.sk||4)+wf.allySk);}}
    playScene([...((won&&e.__way&&e.__way.wx)||[]),...(won?e.win(G,T):e.lose(G,T))].filter(Boolean),()=>{save();done();},{bg:e.bg||REGION.hotelBg[r],look:"casual"});};
  if(!riders.length){fin(false);return;}
  let pick=null;
  playScene([{n:"npc",who:K.name,t:F.t},{n:"nar",t:`${EPIC[r].title} 第 ${i+1}/${N} · 派谁上场？`,choice:[
    ...riders.slice(0,4).map(f=>({t:`派 ${f.name} （疲劳 ${Math.round(f.fatigue||0)})`,fx:()=>{pick=f.id;}})),
    {t:"先撤退，改天再来",then:[epN("拳馆先撤退，这件事还没结束")]}]}],()=>{
    if(!pick){fin(false);return;}
    const me=G.F[pick],inj=me.injury||0,opp=makeQ(G,F.qk,pick,`ep_${r}_${e.id}_${i}`);
    const b={id:`rge${gameWeek(G)}_${e.id}_${i}`,a:pick,b:opp,week:G.week,tier:"quest",rounds:3,win:0,lose:0,region:{r,side:1},bg:e.ring||"bg_local.webp",title:EPIC[r].title,...epEdge(e,F)};
    openFight(b,()=>{me.injury=inj;const L=G.region.lastRes,res=L&&L.bid===b.id?L.res:null;save();
      if(res!=="W"){/* v1.91.388: one rematch a night with someone else */if(!e.__rt&&epRiders(G,T).some(f=>f.id!==pick&&!(e.__lost||[]).includes(f.id))){e.__rt=1;(e.__lost=e.__lost||[]).push(pick);playScene([epN(`${me.name}输了一场……不过今晚还可以派别人再上一次扳回来`)],()=>epBout(G,T,e,r,i,done),{bg:e.bg||REGION.hotelBg[r],look:"casual"});return;}fin(false);return;}
      if(i+1>=N){fin(true);return;}
      playScene([epN(`${me.name}赢了！ ${(e.between||[])[i]||""}`)],()=>epBout(G,T,e,r,i+1,done),{bg:e.bg||REGION.hotelBg[r],look:"casual"});});},{bg:e.bg||REGION.hotelBg[r],look:"casual"});}

/* ---------- the big clash (back home at the camp, a week after the last clue) and the invitation ---------- */
function epWeekScene(G,done){const R=G.region,now=gameWeek(G);if(!R||!R.ep)return false;
  for(const r of RG_ORDER){const E=EPIC[r],S=R.ep[r];if(!E||!S)continue;
    if(!S.fin&&epAllDone(G,r)&&!(R.champ&&R.champ[r]&&R.champ[r].state==="won")){if(!S.cupWait&&now>=Math.max(...Object.values(S.done))+1){S.cupWait=now;playScene([{n:epCid(r),l:"casual",f:"happy",t:EP_CUPWAIT[r]},epN(`四样证据已齐 · 先赢得奖杯：${RG[r].name}，之后大战就会到来`)],()=>{save();done();},{bg:E.inviteBg||REGION.hotelBg[r],look:"casual"});return true;}continue;} /* v1.91.480 (Man): the cup comes before the big clash */
    if(!S.fin&&epAllDone(G,r)&&now>=Math.max(...Object.values(S.done))+1&&(S.finTry==null||now>=S.finTry+2)){S.finTry=now;epFinal(G,r,done);return true;}
    if(S.fin&&!S.inv&&now>=S.fin+1){S.inv=now;playScene(E.invite(G).filter(Boolean),()=>{save();if(E.inviteAfter)E.inviteAfter(G,()=>{save();done();});else done();},{bg:E.inviteBg||BR_BG[r],look:"casual"});return true;}}
  return false;}
function epFinal(G,r,done){const E=EPIC[r],F=E.fin,S=epS(G,r),e={...F,id:"fin",__rt:0,__lost:[]};let go=0;
  playScene([...F.intro(G).filter(Boolean),{n:"nar",t:"全馆准备好了吗？",choice:[{t:F.go||"全馆一起去",fx:()=>{go=1;}},{t:"再给两周准备时间",then:[epN("大家各自回去练习，这件事之后还会再来")]}]}],()=>{
    if(!go){save();done();return;}
    const end=won=>{if(won){S.fin=gameWeek(G);G.rep=(G.rep||0)+3;G.log=G.log||[];G.log.push(`${E.title} · 故事完结：${RG[r].name} · 名望 +3`);}
      playScene((won?F.win(G):F.lose(G)).filter(Boolean),()=>{save();done();},{bg:F.bg,look:"casual"});};
    if(F.pre)F.pre(G,()=>epBoutCamp(G,e,r,0,end),e);else epBoutCamp(G,e,r,0,end);},{bg:F.bg,look:"casual"});}
function epBoutCamp(G,e,r,i,end){if(i===e.foes.length-1&&!e.__evAsk&&typeof EP_EVID!=="undefined"&&EP_EVID[r]){e.__evAsk=1;epEvidence(G,e,r,()=>epBoutCamp(G,e,r,i,end));return;}
  const N=e.foes.length,F=e.foes[i],K=QK[F.qk],riders=roster(G).filter(f=>!(f.injury>=3)&&!(e.__lost||[]).includes(f.id)).sort((a,b)=>(a.fatigue||0)-(b.fatigue||0));if(!riders.length){end(false);return;}
  let pick=null;
  playScene([{n:"npc",who:K.name,t:F.t},{n:"nar",t:`${EPIC[r].title} · 大战 第 ${i+1}/${N} · 派谁上场？`,choice:[
    ...riders.slice(0,5).map(f=>({t:`派 ${f.name} （疲劳 ${Math.round(f.fatigue||0)})`,fx:()=>{pick=f.id;}})),
    {t:"先退，要时间准备",then:[epN("拳馆退回去重整，这场大战还在等着")]}]}],()=>{
    if(!pick){end(false);return;}
    const me=G.F[pick],inj=me.injury||0,opp=makeQ(G,F.qk,pick,`epf_${r}_${i}`);
    const b={id:`rgef${gameWeek(G)}_${r}_${i}`,a:pick,b:opp,week:G.week,tier:"quest",rounds:3,win:0,lose:0,region:{r,side:1},bg:e.ring,title:EPIC[r].title,...epEdge(e,F,i===N-1)};
    openFight(b,()=>{me.injury=inj;const L=G.region.lastRes,res=L&&L.bid===b.id?L.res:null;save();
      if(res!=="W"){if(!e.__rt&&roster(G).some(f=>f.id!==pick&&!(f.injury>=3)&&!(e.__lost||[]).includes(f.id))){e.__rt=1;(e.__lost=e.__lost||[]).push(pick);playScene([epN(`${me.name}输了……但全馆都还站着，还可以派别人再上一次扳回来`)],()=>epBoutCamp(G,e,r,i,end),{bg:e.bg,look:"casual"});return;}end(false);return;}if(i+1>=N){end(true);return;}
      playScene([epN(`${me.name}赢了！ ${(e.between||[])[i]||""}`)],()=>epBoutCamp(G,e,r,i+1,end),{bg:e.bg,look:"casual"});});},{bg:e.bg,look:"casual"});}

/* ---------- what the pages show ---------- */
function epLine(G,r){const E=EPIC[r];if(!E||!G.region)return "";
  if(!epStarted(G,r)){const R=G.region,S=(R.side||{})[r]||{};/* v1.91.388: her act-1 trouble is still open — say where to pick it up */
    if(!S.won&&((R.cups||[]).includes(r)||Object.keys(R.belts[r]||{}).length>=4))return `<div class="ep-line">📜 未完的故事：${esc(RG[r].champ)} · 旅程前往：${esc(RG[r].name)}，再去一次，就能继续解决</div>`;
    if(r==="central"&&S.won&&!R.kritOut)return `<div class="ep-line">📜 ${esc(E.title)} · 很快就会有人来拳馆找你</div>`;return "";}const S=epS(G,r),n=epClues(G,r),O=epOpen(G,r),R=G.region;
  if(S.inv)return `<div class="ep-line done">📜 ${esc(E.title)} · 已结束${brOf(G,r)?" · 已有分馆":" · 可在 拳馆 ▸ 分馆 开设分馆"}</div>`;
  if(S.fin)return `<div class="ep-line done">📜 ${esc(E.title)} · 已解决 · 等候消息：${esc(RG[r].champ)}</div>`;
  if(epAllDone(G,r))return `<div class="ep-line hot">📜 ${esc(E.title)} · 线索已齐 ${n}/4 · 大战很快就会来到拳馆</div>`;
  const next=E.eps.find(e=>!S.done[e.id]),wait=next&&!(R.belts[r]||{})[next.dest];
  return `<div class="ep-line">📜 ${esc(E.title)} · 线索 ${n}/4${O.length?` · <b>有故事在等，地点：${O.map(e=>esc(ROAD_DEST[e.dest].name)).join(" · ")}</b>（去那个府的当地擂台）`:wait?` · 先拿到府腰带：${esc(ROAD_DEST[next.dest].name)}，故事才会继续`:""}</div>`;}
const epBadge=(G,dest)=>epDueAt(G,dest)?`<span class="ep-badge">📜 有故事在等</span>`:"";


/* ---------- hooks into the chapter ---------- */
if(typeof REGION!=="undefined"&&!REGION.__ep){REGION.__ep=1;
  /* local trips: the chapter takes the first night (or comes straight after the bout on a quick trip) */
  const n0=REGION.night;REGION.night=function(T,P,n,done){if(n===1&&!T.epSeen){ /* v1.91.481: belt trips run a waiting chapter too — chapters no longer wait for the belt */const e=epDueAt(G,T.dest);if(e){T.epSeen=1;epRun(G,T,e,ROAD_DEST[T.dest].r,()=>n0.call(this,T,P,n,done));return;}}return n0.call(this,T,P,n,done);};
  const t0=REGION.trip;REGION.trip=function(b,done){const R=G.region,T=R&&R.trip&&R.trip.bid===b.id?{...R.trip}:null;
    if(T&&T.local&&T.quick&&this.canQuick(G,T.dest)){const e=epDueAt(G,T.dest);if(e){return t0.call(this,b,()=>epRun(G,T,e,ROAD_DEST[T.dest].r,done));}}
    return t0.call(this,b,done);};
  const w0=REGION.weekScene;REGION.weekScene=function(G,done){if(epWeekScene(G,done))return;return w0.call(this,G,done);};
  const h0=REGION.html;REGION.html=function(){let h=h0.call(this);try{for(const r of RG_ORDER){const L=epLine(G,r);if(!L)continue;const k=`<h3>${esc(RG[r].name)}</h3>`;h=h.replace(k,k+L);}}catch(e){}return h;};
  const v0=REGION.travelHTML;if(v0)REGION.travelHTML=function(G){let h=v0.call(this,G);
    /* the hint says what the scroll means, and who would like to come along. v1.91.543: found by the province's own button — matching the Thai wording left the scroll off the map in Japanese and Chinese */
    try{for(const r of RG_ORDER)for(const p of RG[r].prov){const e=epDueAt(G,p),D=ROAD_DEST[p];if(!e||!D)continue;const got=!!((G.region.belts||{})[r]||{})[p],w=(EP_WAYS[e.id]||[]).find(x=>x.need&&x.need!==epCid(r)&&rgIn(G,x.need)),nm=w?(G.F[w.need]?G.F[w.need].name:EP_HINT[w.need]||""):"";
      h=h.replace(new RegExp(`(data-v="${p}">[^<]*)<small[^>]*>[^<]*</small>`),(m,a)=>`${a}<small class="ep-due">${got?"":`${D.km}公里 · `}📜 有故事在等着${nm?` · ${esc(nm)}应该也想去`:""}</small>`);}}catch(e){}return h;};
  /* the quick-trip box is always offered for a story trip */
  const q0=REGION.canQuick;REGION.canQuick=function(G,dest){return q0.call(this,G,dest)||(!!epDueAt(G,dest)&&!!((G.region.arrived||{})[ROAD_DEST[dest].r]));};}

const EPIC={};

/* ================= ภาคเหนือ · ใบบัว · เงาจินหลง ================= */
EPIC.north={title:"金龙之影",cid:"baibua",land:2,inviteBg:"home_baibua",
 eps:[
  {id:"n1",dest:"chiangrai",name:"湄公河水上赌场",bg:"river_night",ring:"bg_ring_chiangrai.webp",clue:"赌场账本",
   ally:{role:"mgr",nm:"湄公河渡船夫 坎叔",sk:4,tr:"steady"},
   foes:[{qk:"ep_n1",t:"这擂台是老大的，外人不准上，除非你是来当沙袋的"},{qk:"ep_n2",t:"你们上错船了，清迈的拳馆"}],
   between:["船上的观众全都安静下来，另一个打手把皮衣脱下来丢掉"],
   intro:(G,T)=>[epMeet(G,T,"north"),
    epC("north","sad","自从金龙退走，水疗馆一直很平静……可是爸爸听说，清盛新开了一间水上赌场，看场的人穿黑皮衣，跟龙哥的人一模一样"),
    epN("晚上九点的湄公河，一艘大船停在河中央，橘色的灯光从帘子透出来，拳赛的欢呼声一直传到岸边"),
    epN("渡船夫坎叔站在码头抽烟丝，小声说那艘船每晚都办赌拳，欠了债的人，就得把土地卖给他们的人"),
    epGirl(G,T,{kati:"卖地抵债……就跟他们以前想抢拜布的水疗馆一样",mali:"茉莉觉得那艘船好可怕～……可是不管的话，这附近会有更多人受害吧",any:"我们不去，大概就没有人会去了"}),
    epC("north","angry","我想知道那艘船的钱流到哪里去，坎叔说账本在船尾的铁柜里")],
   go:"请坎叔把船靠过去，上船上的擂台",
   win:(G,T)=>[epN("两个打手倒在船板上，观众四散，坎叔五分钟就撬开了船尾的铁柜"),
    epC("north","sad","账本……每一页的钱都转到同一个账户，是我没听过的公司名字"),
    epNpc("坎叔","我在湄公河开船三十年，从没见过谁敢上那艘船……这把船钥匙，你们收着，哪天拳馆晚上需要人看门，叫我，反正我也睡不着"),
    epN("第一条线索：赌场账本，每一分钱都流向“大老板”一个人")],
   lose:()=>[epN("拳馆撤回岸上，那艘船还在湄公河中央亮着橘色的灯")]},
  {id:"n2",dest:"nan",name:"博格尔的盐井土地",bg:"mountain",ring:"bg_ring_nan.webp",clue:"假地契",
   ally:{role:"coach",nm:"博格尔老拳师 邦师傅",sk:4,tr:"old"},
   foes:[{qk:"ep_n2",t:"村民都签字卖了，你来管什么闲事"},{qk:"ep_n3",t:"这地是大老板的，不管是盐还是金子，都是大老板的"}],
   between:["站在远处看的村民，开始往泥地擂台靠近"],
   intro:(G,T)=>[epMeet(G,T,"north"),
    epNpc("拜布的爸爸","博格尔的村民打电话给爸爸，说有人拿着地契来，说全村做盐的地都被卖掉了，煮了几百年的盐井，要被拆掉盖度假村","baibua_dad"),
    epN("在博格尔，村民围着煮盐的灶站着，大铁锅还冒着烟，旁边有两个穿黑皮衣的男人拿着文件夹"),
    epN("村里的老拳师邦师傅，把拖鞋脱在寺庙前的泥地擂台旁，说要跟那些人谈，就得用他们唯一听得懂的语言"),
    epC("north","angry","这些地契一定是假的，这里是寺庙的地，我得把原件拿给爸爸看")],
   win:(G,T)=>[epN("拿文件夹的人丢下文件，跳上车逃走，邦师傅捡起掉在地上的地契，拿到阳光下看"),
    epNpc("邦师傅","神鹰印章歪了，地号跟县里的对不上……整叠都是假的"),
    epC("north","happy","我拿给爸爸，爸爸认识县里的土地官"),
    epNpc("邦师傅","你会在泥地上打拳啊……我还以为现在的年轻人只会在垫子上打，我老了，不过还有好几招可以教你"),
    epN("第二条线索：假地契，盖着跟赌场账本同一家公司的章")],
   lose:()=>[epN("拳馆先撤退，博格尔的村民整夜守着煮盐的灶")]},
  {id:"n3",dest:"uttaradit",name:"拉卜莱的榴莲园",bg:"farm",ring:"bg_ring_uttaradit.webp",clue:"倒填日期的合约",
   ally:{role:"teacher",nm:"拉卜莱园主的女儿 金枕",sk:4,tr:"kids"},
   foes:[{qk:"ep_n3",t:"园主签了合约，整园的榴莲都得照我们的价钱卖"},{qk:"ep_n2",t:"女拳手就回擂台上打，别来管果园的事"}],
   between:["另一个手下放下榴莲篮子，换他走上来"],
   intro:(G,T)=>[epMeet(G,T,"north"),
    epN("拉卜莱山上的榴莲园，榴莲掉满树下却没有人敢捡，因为金龙的人守住了下山的路"),
    epN("园主的女儿金枕说，她爸爸被逼着签约，用半价卖掉整园的榴莲，合约日期还倒填了六个月"),
    epHas(G,T,"kati")?{n:"kati",l:"casual",f:"angry",t:"他绍师傅的祠就在附近而已……绝对不能让人这样对拉卜莱的人"}:null,
    epHas(G,T,"kati")?epC("north","happy","卡蒂……我们一起去吧，两个他绍流，并肩站在一起"):epC("north","angry","他绍师傅的祠，离这里不到十公里……我绝不答应")],
   win:(G,T)=>[epN("两个看园的人认输，自己把公文包还给金枕"),
    epNpc("金枕","合约正本……日期真的倒填了，爸爸是在果园里被团团围住时签的"),
    epHas(G,T,"kati")?{n:"kati",l:"casual",f:"happy",t:"他绍流守住拉卜莱了……历代的他绍师傅，一定都很高兴"}:null,
    epNpc("金枕","明天我要告诉孩子们，有位姐姐为了我们的果园打拳……全班一定都会想学泰拳"),
    epN("第三条线索：倒填日期的合约，上面有跟假地契同一个见证人的签名")],
   lose:()=>[epN("拳馆下山撤退，榴莲还是掉满树下，没有人捡")]},
  {id:"n4",dest:"lampang",name:"南邦的陶瓷厂",bg:"night_north",ring:"bg_ring_lampang.webp",clue:"股东名册",
   foes:[{qk:"ep_n4",t:"工厂关了，不接待客人"},{qk:"ep_n3",t:"公鸡碗一个五铢，可是仓库里的东西值好几百万，你不该看到"},{qk:"ep_n5",t:"大老板雇我来看守这个，不是雇我来输的"}],
   between:["第二个看守把仓库的灯全打开，公鸡碗在擂台四周堆成了山","坐在角落看着的雇佣拳手，慢慢站了起来"],
   intro:(G,T)=>[epMeet(G,T,"north"),
    epC("north","sad","账本上的公司、地契、合约……登记地址全都一样，是南邦一间旧的公鸡碗工厂"),
    epN("旧陶瓷厂只有一层楼亮着灯，仓库前停着三辆黑牌面包车，听不见任何一台拉坯机的声音"),
    epGirl(G,T,{rin:"什么都不生产的工厂，每天却有钱进进出出……摆明就是洗钱",ploy:"里面一定有他们怕人看见的东西",any:"只有一层楼亮灯，却停着三辆车……"}),
    epN("中间那辆面包车里响起电话声，接电话的男人只说了“是，老大……是”，然后正好转头看向我们")],
   win:(G,T)=>[epN("仓库后面的文件柜里，有公司的股东名册，每个名字都是假的，只有最后的签名每一页都一样"),
    epC("north","angry","这个签名……我在寄给爸爸、要买水疗馆的信上看过"),
    epN("中间那辆面包车趁没人看清里面的人就开走了，车窗全是黑的"),
    epN("第四条线索：股东名册，所有的线都指向大老板一个人")],
   lose:()=>[epN("拳馆先撤退，三辆面包车还停在仓库前守着")]},
  {id:"n5",dest:"lampang",after:"n4",name:"龙哥的报复",bg:"night_north",ring:"bg_ring_lampang.webp",
   foes:[{qk:"ep_n5",t:"你们拿走了老大的文件，老大很不高兴"},{qk:"ep_n6",t:"上次是我大意了，这次我连外套都不用脱"}],
   between:["龙哥亲自走上擂台，这次身后没有半个手下"],
   intro:(G,T)=>[epMeet(G,T,"north"),
    epN("回到南邦的第一晚，每个房间的门缝底下都塞了一张纸，全是同样的字迹：“旧工厂停车场，午夜十二点”"),
    epNpc("龙哥","你们害我在老大面前丢脸……今晚我要讨回来，没有证据，没有记者，只有拳头","hialong_angry"),
    epC("north","angry","龙哥，如果你今晚输了，请转告你老大，北部，不卖")],
   go:"接下挑战，午夜去停车场",
   win:(G,T)=>[epNpc("龙哥","……你们根本不知道大老板是谁，你们不知道","hialong"),
    epN("龙哥外套口袋里的手机在震动，他没有接，任由它震到自己安静下来"),
    epNpc("龙哥","两个星期后，老大会在湄林开一间新的度假村，办拳赛给贵宾看……你们想见老大，就去那里","hialong"),
    epN("龙哥独自走出停车场，再也没有回头")],
   lose:()=>[epN("龙哥笑了笑，走回黑暗里，下次旅程还有一次扳回的机会")]}],
 fin:{bg:"gala",ring:"bg_gala_ballroom.webp",
  /* v1.91.389: the special round — the boss cuts the lights before the first bout; the camp chooses how to light the ring */
  pre:(G,go,ee)=>{let pick=0;playScene([epN("第一组上场前，宴会厅的灯突然全灭，只剩二楼贵宾室的光，宾客鸦雀无声"),
    epC("north","angry","大老板想让我们在黑暗里打……让他的客人看着我们倒下"),
    {n:"nar",t:"要怎么做？",choice:[
     {t:"让大家打开手机灯照亮擂台",fx:()=>{pick=1;},then:[epN("全馆同时举起手机，有几桌客人也跟着打开，中央的擂台一盏一盏亮了起来，亮到可以打了")]},
     {t:"请拜布的爸爸去找电箱",fx:()=>{pick=2;},then:[epNpc("拜布的爸爸","我开水疗馆三十年了，不管哪间饭店，电箱都在厨房后面","baibua_dad"),epN("两分钟后，擂台灯只亮回一盏，却正好照在擂台正中央")]}]},
    epC("north","happy","就算在黑暗里，我也听得见拳馆大家的声音……这样就够了")],()=>{if(typeof rgMeet==="function")rgMeet(G,"baibua",pick?2:1);if(ee)ee.__cond=pick===2?"gala_lit":"gala_phone";save();go();},{bg:"gala",look:"casual"});},
  foes:[{qk:"ep_n5",t:"老大的客人花钱来看女人倒下，我不会让他们失望"},{qk:"ep_n4",t:"贵宾室正在看，我不能在老大面前输"},{qk:"ep_n6",t:"我已经决定了，我要为自己打，不是为老大"}],
  between:["二楼贵宾室的窗帘微微动了一下，可是没有人看见后面是谁","宴会厅里的客人，一桌一桌地安静下来"],
  intro:G=>[epN("一张金边的黑色请柬送到诗里猜拳馆：“湄林度假村开幕，特别嘉宾拳赛，邀请诗里猜拳馆出赛三场”，没有寄件人的名字"),
   epC("north","angry","大老板自己来邀请我们……我也要去，爸爸妈妈也会去，四样证据都已经在爸爸的包包里了"),
   epNpc("拜布的爸爸","我约了三家媒体的记者在度假村门口等，等最后一场赢了，我就带着文件走进去","baibua_dad"),
   epN("开幕当晚，宴会厅满是穿晚礼服的宾客，擂台架在正中央，二楼只有一间黑玻璃的贵宾室")],
  win:G=>[epN("龙哥在角落坐下，脱下拳套放在身边，向诗里猜拳馆的经理点了一下头"),
   epN("拜布的爸爸带着三家媒体走进来，闪光灯照亮整个大厅，贵宾一个一个起身逃走"),
   epN("拳馆经理的电话响了，没有显示号码，一个男人慢慢地说：“你那间小拳馆，让我损失了好几亿……恭喜”，然后挂断"),
   epN("贵宾室的窗帘拉开了，里面空无一人，只有一杯还没喝的红酒"),
   epC("north","happy","结束了……村民的土地、博格尔、拉卜莱的果园、爸爸的水疗馆，全都安全了"),
   epN("隔周，湄林度假村被勒令停业的消息，登上北部每一份报纸的头版")],
  lose:G=>[epN("诗里猜拳馆退出宴会厅，拜布的爸爸还紧紧抱着证据文件：“没关系，我们有时间”，大老板两周后会再办一次")]},
 invite:G=>[epN("拜布的爸妈一大早就开车来到诗里猜拳馆，车上有水果篮、两颗拉卜莱榴莲，还有一罐博格尔的盐"),
  epNpc("拜布的妈妈","村民托我们来跟大家说谢谢","baibua_mom_soft"),
  epNpc("拜布的爸爸","金龙以前看上的那块湄林山脚的地，原来的主人不想再卖给任何人了……他希望帮过他的拳馆来用","baibua_dad_smile"),
  epC("north","flustered","爸爸妈妈希望诗里猜拳馆在清迈山脚那边开分馆……我会帮忙看地方"),
  epN("诗里猜拳馆可以开北部分馆了 · 可到 拳馆 ▸ 分馆 去看地 · 湄林山脚的地有特别价","open")]};

/* ================= ภาคอีสาน · ทับทิม · สายเลือดมวยโคราช ================= */
/* her brother Nil signed with the Naka League; the secret (he did it to pay for their father's back) comes out in Ubon.
   He tears up the contract in the big clash but stays gruff — the warmth stays in her chats and cards (sticker, the empty seat). */
EPIC.isan={title:"呵叻泰拳的血脉",cid:"tabtim",land:2,inviteBg:"camp_phimai",
 eps:[
  {id:"i1",dest:"udon",name:"班清的儿童拳馆",bg:"night_isan",ring:"bg_ring_udon.webp",clue:"那伽联赛儿童合约（第14.3条）",
   ally:{role:"teacher",nm:"班清学校校长 颂蓬老师",sk:4,tr:"fun"},
   foes:[{qk:"ep_i1",t:"这些孩子签了，家长也签了，你来挡什么"},{qk:"ep_i2",t:"那伽给孩子奖学金，给孩子饭吃，你能给什么"}],
   between:["另一个星探把合约文件夹藏到后台，然后换他走上来"],
   intro:(G,T)=>[epMeet(G,T,"isan"),
    epC("isan","angry","班清学校的校长打电话给塔婷，说五、六年级有一半的孩子跑去那伽开的儿童拳馆练拳，已经一个月没来上课了"),
    epN("班清遗址旁的儿童拳馆，门口挂着绿金色的布条：“那伽联赛 从小学培养冠军”，小小的孩子们从下午踢靶踢到天黑"),
    epNpc("颂蓬老师","家长会签，是因为他们每个月给两千，可是没有人看过第十四条，我看完之后就睡不着了"),
    (G.seen||{})["rgd_tabtim_ms_4"]?epC("isan","sad","第14.3条……就是我弟弟在法律系课堂上投影的那一条！孩子十八岁前退出的话，家里要赔十倍"):epC("isan","sad","第14.3条……塔婷传给念法律的弟弟看了，他说孩子十八岁前退出的话，家里要赔十倍")],
   win:(G,T)=>[epN("那伽的两个星探坐上皮卡车走了，把合约正本留在塑胶椅上"),
    epNpc("颂蓬老师","孩子们可以回来上课了……我教了三十年书，从没见过孩子像今天这样专心看一件事，我想，泰拳和书本可以一起走"),
    epC("isan","happy","塔婷把合约拍给弟弟看，这一条……跟宁哥签的一模一样"),
    epN("第一条线索：那伽联赛儿童合约，第14.3条跟宁哥签的合约一样")],
   lose:()=>[epN("拳馆先撤退，孩子们踢靶踢到天都黑了")]},
  {id:"i2",dest:"khonkaen",name:"孔敬大学擂台",bg:"hall",ring:"bg_ring_khonkaen.webp",clue:"医疗报告",
   ally:{role:"mgr",nm:"孔敬医学生 佩医生",sk:4,tr:"steady"},
   foes:[{qk:"ep_i2",t:"三天减五公斤，那伽的选手人人都做得到，做不到就不算拳手"},{qk:"ep_i3",t:"那孩子倒下是因为没有斗志，不是因为我"}],
   between:["那伽教练把毛巾摔在地上，大声叫雇佣拳手上台"],
   intro:(G,T)=>[epMeet(G,T,"isan"),
    epN("孔敬大学的慈善拳赛，第二回合，那伽的小选手没有挨到任何一拳，自己倒在擂台中央"),
    epN("一位叫佩的医学生冲上擂台急救，孩子脸色苍白，嘴唇干裂，那伽教练抱着手站在角落"),
    epNpc("佩医生","严重脱水……十三岁的孩子，被逼着三天减五公斤，是谁放任这种事的！"),
    epC("isan","angry","塔婷自己上去也可以！不要拦我！"),
    epGirl(G,T,{rin:"这孩子的医疗报告就是最好的证据，别让他们拿去丢掉",ploy:"这种教练，不该再带孩子了",any:"这里交给我们拳馆来处理，塔婷先照顾那孩子"})],
   win:(G,T)=>[epN("那伽教练收拾行李从后台溜走，那孩子正躺在大学保健室里打点滴"),
    epNpc("佩医生","医疗报告都写好了，也有教授的签名……从今以后，我只跟好好对待孩子体重的拳馆合作，你们拳馆的名字，我已经记下来了"),
    epC("isan","sad","宁哥以前也这样减过重，那时候塔婷还小……爸爸骂到宁哥哭了，塔婷到现在还记得"),
    epN("第二条线索：医疗报告，那伽把孩子当成机器在用")],
   lose:()=>[epN("拳馆先撤退，佩医生整晚守着那孩子")]},
  {id:"i3",dest:"buriram",name:"武里南的那伽星探",bg:"fair",ring:"bg_ring_buriram.webp",clue:"斑虎儿子的合约",
   ally:{role:"coach",nm:"三届寺庙擂台冠军 斑虎",sk:4,tr:"hot"},
   foes:[{qk:"ep_i1",t:"那伽买得起这地区的每一个人，你也一样，开个价吧"},{qk:"ep_i3",t:"斑虎那家伙背叛了，我自己替他上"}],
   between:["斑虎走到诗里猜拳馆的角落，把背心脱下来搭在肩上，加油喊得比谁都大声"],
   intro:(G,T)=>[epMeet(G,T,"isan"),
    epN("武里南大体育场旁的停车场，那伽星探穿着镶霓虹红边的黑夹克，靠在面包车旁，手里拿着厚厚的信封"),
    epNpc("斑虎","……当初在庙会挑战你们拳馆的，就是我，还记得吗","suea"),
    epNpc("斑虎","我儿子十四岁，去年签了那伽，现在不能上学，练到膝盖都坏了，我想把儿子要回来……可是我没有钱付违约金","suea_angry"),
    epNpc("斑虎","这些人今天是来买更多孩子的，我告诉他们，清迈那间女子拳馆会来挡"),
    epC("isan","happy","斑虎跟我们一边了！哈哈，谁想得到啊")],
   win:(G,T)=>[epN("那伽星探把信封丢上车开走了，斑虎从裤子口袋里掏出一张折成四折的纸"),
    epNpc("斑虎","我儿子的合约，我一直留着，条款一模一样，拿去用吧……我半辈子都打错了边，剩下的日子，我要跟你们站在同一个角落","suea"),
    epN("第三条线索：斑虎儿子的合约，伊善各地的孩子都签了同一份合约")],
   lose:()=>[epN("拳馆先撤退，斑虎独自站在停车场，看着那伽的面包车")]},
  {id:"i4",dest:"buriram",after:"i3",name:"对面角落的宁哥",bg:"fair",ring:"bg_ring_buriram.webp",
   foes:[{qk:"ep_i3",t:"那伽叫我让你们拳馆丢脸，还要当着塔婷哥哥的面"},{qk:"ep_i4",t:"伊善的星探头子从没输给任何拳馆，也不会输给女子拳馆"}],
   between:["那伽的角落里，宁哥拿起了毛巾，却没有丢出去"],
   intro:(G,T)=>[epMeet(G,T,"isan"),
    epN("那伽在武里南庙会广场向诗里猜拳馆下战帖，还派宁哥坐在那伽角落当助手"),
    epNpc("宁哥",(G.seen||{})["rgd_tabtim_ms_1"]?"……我已经承认了，你的踢腿比我的拳头强，不过今天那伽叫我坐在这里，你别问":"……那伽叫我坐在这里，你别问","nil"),
    epC("isan","sad","宁哥……你从来没有告诉塔婷，为什么要签那伽"),
    epNpc("宁哥","你不用知道","nil")],
   go:"上擂台，打给宁哥看",
   win:(G,T)=>[epN("最后一回合，那伽选手正要爬起来再打，宁哥却跟他耳语了几句，然后自己把毛巾丢上擂台"),
    epNpc("宁哥","……够了，我不想再有人受伤","nil"),
    epN("那伽星探转头大声骂宁哥，宁哥默默走出广场，再也没有回头"),
    epC("isan","sad","宁哥自己丢了毛巾……塔婷从来没看过哥哥为了别人认输")],
   lose:()=>[epN("拳馆先撤退，宁哥还坐在那伽的角落，一次都没有看过来")]},
  {id:"i5",dest:"ubon",after:"i4",name:"没有寄出的信",bg:"mekong",ring:"bg_ring_ubon.webp",clue:"宁哥的信",
   foes:[{qk:"ep_i2",t:"这间旧拳馆要关了，孩子都转去那伽了"},{qk:"ep_i3",t:"这老头挡了那伽十年，今晚得做个了结"}],
   between:["老师傅挡在储藏室门口，一步都不肯让"],
   intro:(G,T)=>[epMeet(G,T,"isan"),
    epN("孔尖县湄公河畔的老木造拳馆，招牌的漆剥落到看不清字，只剩两个孩子在练拳"),
    epC("isan","happy","爸爸年轻时就是来这间拳馆学拳的，这里的师傅教他呵叻踢法"),
    epN("满头白发的老师傅出来迎接，后面有两个那伽的人正把沙袋搬上车"),
    epN("师傅小声说，有一样东西必须交给塔婷，不过得先把这些人赶走")],
   win:(G,T)=>[epN("那伽的人把沙袋搬回原位，开车离开，老师傅打开木桌抽屉，拿出一个皱巴巴的信封"),
    epN("是宁哥的字迹，收件人写着塔婷，从来没有寄出：“爸的背坏了，开刀要二十万，我签了那伽，拿第一笔钱付给医生，别告诉爸，别学我去签，那合约会吃人，你的踢腿已经够漂亮了，不需要谁来买”"),
    epC("isan","sad","……宁哥……你一直骂塔婷，原来是……"),
    epN("老师傅说，宁哥是在签约前一晚，在这间拳馆写了这封信，因为不敢寄，就托给他保管"),
    epN("第四条线索：宁哥的信，那伽联赛的违约金，是宁哥付不起的")],
   lose:()=>[epN("拳馆先撤退，老师傅还独自守着储藏室的门")]}],
 fin:{bg:"tvstudio",ring:"bg_tvstudio.webp",
  foes:[{qk:"ep_i3",t:"兄妹对决的开场赛，全国直播，准备上新闻吧"},{qk:"ep_i2",t:"星探说，我赢了就签新合约，钱加倍"},{qk:"ep_i4",t:"赢了我，再来谈合约"}],
  between:["摄影棚的灯光转向诗里猜拳馆的角落，碧哥抱着手站在镜头后面","控制室下令切进广告，可是摄影师不肯切"],
  intro:G=>[epN("那伽联赛宣布举办“呵叻兄妹对决”，全国直播，主赛：宁 对 塔婷"),
   epNpc("碧哥","他们安排兄妹在电视上互打……爸爸看了新闻，一整天都没吃饭","phet"),
   epNpc("塔婷的弟弟","宁哥的合约我看完了，第14.3条的违约金不能用在被强迫的人身上，只要有那伽强迫孩子的证据，整份合约都无效"),
   (G.seen||{})["rgd_tabtim_ms_1"]?epC("isan","sad","塔婷和宁哥早就在家后院打过了，一回合就彼此明白了……不需要谁再来直播"):null,
   epC("isan","angry","四样证据都在我们手上……主赛前，那伽让诗里猜拳馆打三场副赛，如果我们全赢，塔婷就要拿麦克风"),
   epN("呵叻的大摄影棚，绿金色的灯光，满墙都是那伽能量饮料的招牌，宁哥低着头坐在休息室角落")],
  win:G=>[epN("塔婷拿着麦克风走上擂台，把四样证据举到镜头前：儿童合约、医疗报告、斑虎儿子的合约、宁哥的信"),
   epC("isan","sad","塔婷不会跟自己的哥哥打给任何人看……宁哥是为了爸爸才签的，不是为了钱"),
   epNpc("宁哥","……你从哪里拿到那封信的","nil"),
   epN("宁哥慢慢站起来，从站在擂台边的星探手中拿过那伽联赛的合约，当着镜头撕成两半"),
   epNpc("碧哥","……我们家，不把孩子卖给任何人","phet_smile"),
   epNpc("宁哥",(G.seen||{})["rgd_tabtim_ms_1"]?"别以为我会抱你……踢腿的事，我在家里已经说过了，不说第二次":"别以为我会抱你……你的踢腿，还算可以看","nil_smirk"),
   epN("隔周，那伽联赛取消伊善所有儿童合约的新闻登上头版，斑虎的儿子回去上学了")],
  lose:G=>[epN("诗里猜拳馆输了副赛，那伽把主赛延后两周，塔婷还紧紧抱着证据文件夹")]},
 invite:G=>[epN("塔婷、碧哥和宁哥开着皮卡来到诗里猜拳馆，车斗上有一支新的竹火箭，手绘着橘猫图案"),
  epNpc("碧哥","爸要我带话，披迈家后面的旧拳场，十年没人用了……爸想让你们拳馆拿去教那附近的孩子，取代那伽","phet_smile"),
  epNpc("宁哥","我只是开车送他们来，不是来道谢的","nil"),
  epC("isan","happy","宁哥开了四百公里的车，就为了送我们来，哈哈"),
  epN("那天晚上，三兄妹在诗里猜拳馆中央点燃橘猫竹火箭，火箭一点都没有歪，笔直冲上天空"),
  epN("诗里猜拳馆可以开伊善分馆了 · 可到 拳馆 ▸ 分馆 去看地 · 披迈的旧拳场有特别价","open")],
 /* the special round: the three siblings light the orange-cat rocket together (RG_RKT with its own title and target) */
 inviteAfter:(G,done)=>{if(typeof RG_RKT==="undefined"){done();return;}
   playScene([epC("isan","happy","经理，再帮忙瞄准一次！这次三兄妹一起点，要比家里放过的每一支都高！")],()=>RG_RKT.open(best=>{const ok=best>=280;if(typeof rgMeet==="function")rgMeet(G,"tabtim",ok?3:1);G.rep=(G.rep||0)+(ok?1:0);save();
     playScene([epN(ok?`橘猫竹火箭冲上去了，${best}米，比塔婷家放过的每一支都高，宁哥抬手遮住脸，可是大家都看见他笑了`:`橘猫竹火箭冲上去了，${best}米，还没到天顶，可是三兄妹笑到坐在地上`),
       {n:"npc",who:"碧哥",img:"phet_smile",t:ok?"……这支是你们三个人的，不再是我一个人的了":"明年再放吧，三个人一起"}],done,{bg:"camp_night",look:"casual"});},{title:"橘猫竹火箭 · 三兄妹",who:"三兄妹的目标",mark:280}),{bg:"camp_night",look:"casual"});}};

/* ================= ภาคใต้ · ชบา · หมีขาวแห่งอันดามัน ================= */
/* never rewrite her past: the boat capsized in a storm, the old rope, her brother's "เธอม่ายผิด" letter live in her own chapters.
   The epic is White Bear chasing the family's boatyard; the clash makes her sail into a storm again, her brother walking at the end. */
EPIC.south={title:"安达曼的白熊",cid:"chaba",land:2,inviteBg:"pier_south",
 eps:[
  {id:"s1",dest:"chumphon",name:"春蓬河口的咖啡店",bg:"night_south",ring:"bg_ring_chumphon.webp",clue:"保护费收据",
   ally:{role:"mgr",nm:"河口咖啡店老板娘 惠姐",sk:4,tr:"stingy"},
   foes:[{qk:"ep_s1",t:"这家店拖了两个月，这个月要付双倍"},{qk:"ep_s2",t:"普吉的酒吧关了，可是白熊还饿着"}],
   between:["惠姐把咖啡壶放在炉子上，对全店大喊：“今天咖啡免费，想看拳赛的就坐下！”"],
   intro:(G,T)=>[epMeet(G,T,"south"),
    epNpc("查芭的哥哥","春蓬河口的惠姐咖啡店打电话来，说又有人来收保护费了，收据抬头跟白熊酒吧的一模一样","chaba_bro"),
    epC("south","angry","……酒吧关了，可是，熊还没死"),
    epNpc("查芭的哥哥","听说鲍里斯已经大摇大摆地在普吉码头走动了，他的手下改分散到其他府的码头收钱","chaba_bro_sad"),
    epN("河口边的老咖啡店，大理石桌，咖啡壶在炭炉上滚着，两个外国男人吃着煎饼却不付钱"),
    epNpc("惠姐","我开店四十年，从没付过保护费……可是这个月，他们的手下已经打破了我店里一片玻璃")],
   win:(G,T)=>[epN("两个外国男人跑出店外，把收据本留在了大理石桌上"),
    epNpc("惠姐","这收据……下面的签名不是鲍里斯，是一个叫季马的人"),
    epC("south","sad","季马……鲍里斯的右手，还在南部"),
    epNpc("惠姐","你们的咖啡，这辈子都不用钱……还有你们拳馆的账本，也送来给我看看，我一看到数字手就痒"),
    epN("第一条线索：保护费收据，白熊帮还在南部各地收钱")],
   lose:()=>[epN("拳馆先撤退，惠姐那天比平常更早关店")]},
  {id:"s2",dest:"surat",name:"猜亚的茉莉老家",bg:"mali_home",ring:"bg_ring_surat.webp",clue:"走私船时刻表",
   foes:[{qk:"ep_s2",t:"这房子挡住了去敦沙码头的路，得搬走"},{qk:"ep_s1",t:"老太婆不肯签，那我们就跟拳馆谈吧"}],
   between:["茉莉妈妈拿着扫把站在家门口，一步都不退"],
   intro:(G,T)=>[epMeet(G,T,"south"),
    epN("猜亚的一间小木屋，屋下的吊床轻轻摇，走廊挂满一盆盆兰花，两辆黑色皮卡横停在家门口"),
    epNpc("茉莉的妈妈","每天都有人来要买房子呢，说要修路到码头……妈妈不卖，这房子，是茉莉的爸爸盖的","mali_mom"),
    epHas(G,T,"mali")?{n:"mali",l:"casual",f:"angry",t:"谁敢动妈妈的家，茉莉绝对不饶他！"}:epN("茉莉从拳馆打电话来，声音在发抖：“妈妈就拜托你们了”"),
    (epHas(G,T,"mali")&&(G.flags||{}).chabaMali)?{n:"chaba",l:"casual",f:"sad",t:"……茉莉，我们好久没有一起回猜亚了",with:"mali"}:epHas(G,T,"mali")?epN("查芭站在屋前的篱笆旁，不肯走进去，茉莉回头看了一眼，又转回去看妈妈"):epC("south","sad","……猜亚，我好久没回来了")],
   win:(G,T)=>[epN("两辆黑色皮卡往码头方向退走，司机掉了一张纸，是凌晨两点进出敦沙码头的船班表"),
    epNpc("茉莉的妈妈","谢谢你们，孩子……谢谢全馆的大家","mali_mom_tear"),
    (epHas(G,T,"mali")&&(G.flags||{}).chabaMali)?{n:"mali",l:"casual",f:"happy",t:"查芭姐……今晚睡茉莉家吧，就像小时候一样",with:"chaba"}:null,
    (epHas(G,T,"mali")&&(G.flags||{}).chabaMali)?{n:"chaba",l:"casual",f:"flustered",t:"……嗯",with:"mali"}:null,
    epN("第二条线索：走私船时刻表，白熊帮每晚都从敦沙码头运货")],
   lose:()=>[epN("拳馆先撤退，茉莉妈妈整晚坐在屋下守着家")]},
  {id:"s3",dest:"surat",after:"s2",name:"敦沙 · 季马的报复",bg:"pier_south",ring:"bg_pier_south.webp",
   foes:[{qk:"ep_s2",t:"老板说了，女子拳馆爱管闲事，得教训教训"},{qk:"ep_s3",t:"我在普吉会输，是因为没准备，今晚我是准备好才来的"}],
   between:["末班渡轮打开灯照亮码头上的擂台，乘客挤满甲板围观"],
   intro:(G,T)=>[epMeet(G,T,"south"),
    epN("凌晨两点的敦沙码头，跟到手的船班表一样，一艘黑色快艇正把木箱搬上卡车"),
    epN("一个短发的高个子从木箱后面走出来，查芭一眼就认出来了，季马，鲍里斯的右手"),
    epC("south","angry","……那艘快艇，我记得它的引擎声")],
   go:"挡住卡车，在码头上打",
   win:(G,T)=>[epN("季马靠着木箱坐下，举手投降，水警正好拉着警笛开进码头"),
    epN("季马用夹着英语的泰语说，鲍里斯已经把所有的货移到普吉，等着暴风雨来的那晚，没有警船敢出海的时候"),
    epC("south","sad","……暴风雨的夜晚")],
   lose:()=>[epN("黑色快艇消失在黑暗里，拳馆得等下次旅程再来")]},
  {id:"s4",dest:"nakhonsi",name:"北帕南的皮影戏",bg:"nangtalung",ring:"bg_ring_nakhonsi.webp",clue:"目击者",
   ally:{role:"coach",nm:"北帕南的船长 马特船长",sk:4,tr:"hot"},
   foes:[{qk:"ep_s1",t:"这些船都欠白熊帮的债，每一艘我们都能扣"},{qk:"ep_s2",t:"皮影戏里爱怎么说都行，可是在海上，就说不得了"}],
   between:["皮影师傅用丑角的声音，在布幕中央嘲笑帮派的人，全场哈哈大笑"],
   intro:(G,T)=>[epMeet(G,T,"south"),
    epN("北帕南的渔村，十几艘长头船被铁链锁在柱子上，渔民静静坐在树荫下，没有人敢说话"),
    epNpc("查芭的爸爸","村民很害怕，没有人肯说什么……不过今晚寺庙有皮影戏，全村都会来看","chaba_dad"),
    epGirl(G,T,{rin:"如果大家不敢直说，那就让皮影戏替他们说吧",mali:"茉莉每次庙会都跟妈妈一起看皮影戏～，丑角说什么，都没有人会生气",any:"用皮影戏把帮派的事演给全村看，大家就敢开口了"}),
    epN("那天晚上，皮影师傅答应演一出新戏：“白熊抢船”，阿腾和努伊在幕中央大骂白熊，站在前面看的帮派分子脸越来越红")],
   win:(G,T)=>[epN("帮派的人逃出寺庙广场，渔民站起来，自己把船链一艘一艘地解开"),
    epNpc("马特船长","我说……他们抢船的那晚，我听见他们说话，说下一个目标，是“拉威的修船厂”，就是查芭家的"),
    epC("south","angry","……爸爸的修船厂"),
    epNpc("马特船长","你们的拳手站得太像在硬地上……哪天让我带上船一个星期，腿就会像红树根一样稳"),
    epN("第三条线索：目击者，白熊帮要抢查芭家的修船厂")],
   lose:()=>[epN("拳馆先撤退，长头船还被铁链锁在柱子上")]},
  {id:"s5",dest:"songkhla",name:"拉诺的连锁店",bg:"sea",ring:"bg_ring_songkhla.webp",clue:"暴风雨夜的运货日",
   ally:{role:"teacher",nm:"宋卡的英语老师 艾米老师",sk:4,tr:"eng"},
   foes:[{qk:"ep_s2",t:"这些店会联合起来都是因为你们拳馆，他们会后悔的"},{qk:"ep_s3b",t:"季马被抓了，换我来，我不会像他那样输"}],
   between:["十几家连锁餐厅的老板在店门口排成一列，没有人肯关店"],
   intro:(G,T)=>[epMeet(G,T,"south"),
    epN("拉诺的南部菜连锁餐厅，是查芭家开的，十几家店都贴着同样的告示：“本店不付保护费”"),
    epN("一位叫艾米的英语老师，从店家录到的帮派语音里翻出一句话：“暴风雨到拉威的那晚，老板会把货搬上修船厂”"),
    epC("south","sad","……暴风雨"),
    epN("查芭看着西边的天空，看得比平常久，海上的云开始聚集了")],
   win:(G,T)=>[epN("帮派的人开车逃走，十几家店同时点亮灯，请来看的每个人吃南部咖喱米线"),
    epNpc("艾米老师","那些语音，我都翻成文字交给警察了哦……以后要是有人对这间拳馆讲话讲太快，我免费帮忙翻译"),
    epNpc("查芭的哥哥","气象局公布了，暴风雨两周内会到拉威……查芭，你不出海也没关系的","chaba_bro_sad"),
    epC("south","sad","……如果我不出海，爸爸的修船厂就没了"),
    epN("第四条线索：暴风雨夜的运货日，暴风雨到拉威的那晚，鲍里斯会来抢查芭家的修船厂")],
   lose:()=>[epN("拳馆先撤退，连锁店还是家家都贴着同样的告示")]}],
 fin:{bg:"pier_south",ring:"bg_pier_south.webp",
  foes:[{qk:"ep_s2",t:"老板说不管暴风雨多大，今晚货都得上岸"},{qk:"ep_s3",t:"我就是为了今晚才从牢里逃出来的，我不会再输了"},{qk:"ep_s4",t:"能在暴风雨里驾船过来的女孩……我很敬佩，不过这个码头，已经是我的了"}],
  between:["雨大到看不见码头尽头，渔民的手电筒全都照向擂台","鲍里斯脱下长大衣丢进海里，自己走上擂台"],
  intro:G=>[epN("暴风雨如预告到了拉威，风大到椰子树弯到碰着沙滩，每艘渔船都锁在码头，没有一艘敢出海"),
   epNpc("查芭的哥哥","鲍里斯的快艇会在午夜从礁石那边进来，如果有人把他引去深水道绕一圈，他就进不了修船厂","chaba_bro"),
   epC("south","sad","……我驾帆船出去"),
   epNpc("查芭的哥哥","查芭……","chaba_bro_sad"),
   epC("south","angry","哥拿着无线电，在岸上替我带路，就像你第一次教我驾船的时候"),
   epN("查芭扬起小船的帆，驶进暴风雨里，无线电每十秒传来哥哥的声音：“左……稳住……再一点”，鲍里斯的快艇追着帆船尾灯，驶向深水道"),
   epN("码头上，在岸边等着的鲍里斯手下一转头，看见诗里猜拳馆挡在修船厂入口")],
  /* the special round: Chaba sails into the storm (RG_SAIL storm mode) while the camp holds the pier */
  pre:(G,go)=>{if(typeof RG_SAIL==="undefined"){go();return;}
   playScene([epN("码头擂台开打前，所有人的目光都盯着暴风雨中那艘小帆船的尾灯……")],()=>RG_SAIL.open(won=>{const S=epS(G,"south");S.storm=won?1:0;if(typeof rgMeet==="function")rgMeet(G,"chaba",won?3:1);save();
     playScene([epN(won?"鲍里斯的快艇追着灯光驶出深水道，在海中央触礁搁浅，岸上的手下只剩三个人":"鲍里斯的快艇急转弯回到岸边，鲍里斯亲自跳上码头，查芭还漂在暴风雨中")],go,{bg:"pier_south",look:"casual"});},{storm:1}),{bg:"sea",look:"casual"});},
  win:G=>[epN("鲍里斯在雨中坐到码头地上，低声笑着，自己把手腕伸给刚赶到的水警"),
   epN("远远的海上，那艘小帆船的尾灯还亮着，正慢慢驶回岸边"),
   epNpc("查芭的哥哥","你回来了……你从暴风雨里回来了","chaba_bro"),
   epC("south","flustered","……嗯，回来了"),
   epN("隔周，白熊帮全数落网的新闻登上南部各地头版，每一家连锁店都打折一整天")],
  lose:G=>[epN("暴风雨太大，全馆只好撤回岸上，鲍里斯还没把货运走，下一场暴风雨两周后会来")]},
 invite:G=>[epN("暴风雨过后的清晨，拉威的天空清澈到看得见远方的岛，渔民一起收拾码头上折断的树枝"),
  epN("查芭的哥哥从轮椅上站起来，扶着码头的栏杆，一步一步走到尽头，没有人搀扶"),
  epNpc("查芭的哥哥","到了……码头尽头，我说过，明年我要用跑的","chaba_bro_stand"),
  epNpc("查芭的爸爸","拉威的渔民开过会了，修船厂旁边的旧码头没有人用，他们希望拳馆来，说“这里能安全，是因为拳馆”","chaba_dad_soft"),
  epC("south","happy","……海边的诗里猜拳馆，我想看"),
  epN("下一次暴风雨来的晚上，查芭睡得很熟"),
  epN("诗里猜拳馆可以开南部分馆了 · 可到 拳馆 ▸ 分馆 去看地 · 拉威渔民码头有特别价","open")]};

/* ================= ภาคกลาง · อลิเซีย · เจ้าหญิงที่เลือกเอง ================= */
/* the villain is the sasaeng leader (back on new accounts after the ban). Sportygal (Alicia, Mabelle, Minnie) is their own group —
   Naka only sponsors Alicia, through her personal manager Krit, who turns out to be selling her schedule. */
EPIC.central={title:"自己选择的公主",cid:"alicia",land:0,inviteBg:"sunflower_stage",
 eps:[
  {id:"c1",dest:"lopburi",name:"华富里的假影片",bg:"lopburi_monkeys",ring:"bg_ring_lopburi.webp",clue:"影片原始文件",
   ally:{role:"mgr",nm:"自由摄影师 阿奥哥",sk:4,tr:"social"},
   foes:[{qk:"ep_c1",t:"这支影片已经上百万点阅了，你怎么删得掉"},{qk:"ep_c2",t:"公主就该输，观众最爱看公主输"}],
   between:["一群猴子跳下来抢走三脚架，跑到塔墙上玩，另一个摄影师追都追不上"],
   intro:(G,T)=>[epMeet(G,T,"central"),
    epC("central","sad","你看过那支影片了吗……“艾丽西亚首回合被KO”，已经被分享上百万次了，可是我从来没打过那场比赛"),
    epNpc("梅贝尔","发影片的是新账号，可是话题标签跟被停权的那群私生饭一模一样","mabelle"),
    epN("三峰塔旁边有个小小的拍摄团队，一个穿着跟艾丽西亚一样的金发女演员，对着镜头一次又一次假装倒下"),
    epN("旁边在拍猴子的自由摄影师阿奥哥说，这个团队每周都来拍这种影片，再用手机把文件传给某个人")],
   win:(G,T)=>[epN("一只猴子抱着剧组的硬碟跑来，放在艾丽西亚面前，又跳着跑走了，大家笑到流眼泪"),
    epNpc("阿奥哥","原始文件都在，还有拍摄时间和定位……你要拿去报案，还是发在专页都行，我帮忙剪"),
    epC("central","happy","华富里的猴子竟然也会帮我……I love this town"),
    epNpc("阿奥哥","这些假影片比我的猴子照还烂……让我替你们拳馆的选手拍一组照片吧，让大家看看真的"),
    epN("第一条线索：影片原始文件，私生饭用新账号回来了")],
   lose:()=>[epN("拳馆先撤退，剧组还在塔旁继续拍假影片")]},
  {id:"c2",dest:"suphan",name:"梅贝尔脚踏车的刹车线",bg:"river_bike",ring:"bg_ring_suphan.webp",clue:"私生饭对她的朋友下手",
   ally:{role:"teacher",nm:"梅贝尔 (Sportygal)",sk:5,tr:"fun"},
   foes:[{qk:"ep_c2",t:"公主的朋友也得受罪，谁靠近公主，谁就要遭殃"},{qk:"ep_c3",t:"首领说了，下次就不只是刹车线了"}],
   between:["梅贝尔膝盖还包着纱布就站了起来，替诗里猜拳馆加油喊得比谁都大声"],
   intro:(G,T)=>[epMeet(G,T,"central"),
    epN("乌通的自行车赛场，起跑前十分钟，梅贝尔试骑下坡时摔车，两边的刹车都失灵"),
    epNpc("梅贝尔","……刹车线不是断的，是被剪断的，美工刀的痕迹很明显","mabelle"),
    epC("central","angry","他们伤害了我的朋友……就因为她在我身边"),
    epN("车队帐篷后面，一群拿粉红色荧光棒的人，正拍着坐着包扎膝盖的梅贝尔，还笑成一团")],
   win:(G,T)=>[epN("私生饭往停车场逃跑，帐篷后面的地上留下一把小美工刀"),
    epNpc("梅贝尔","今年我没办法比了……可是明年我会回来，而且我不会害怕","mabelle_excited"),
    epNpc("梅贝尔","等我的腿好了，我要教孩子们骑脚踏车，谁都不用怕……哪里都行，只要没有人拿着荧光棒","mabelle"),
    epC("central","sad","Sportygal每个人都要平平安安……不只是我"),
    epN("第二条线索：私生饭开始对艾丽西亚的朋友下手")],
   lose:()=>[epN("拳馆先撤退，梅贝尔独自看着刹车坏掉的脚踏车")]},
  {id:"c3",dest:"phetchaburi",name:"七岩的活动",bg:"sea_day",ring:"bg_ring_phetchaburi.webp",clue:"身边人泄漏的消息",
   foes:[{qk:"ep_c2",t:"公主要去哪里我们都知道，每一分钟，每一个房间"},{qk:"ep_c3",t:"首领比你们经理还早拿到她的行程"}],
   between:["艾丽西亚从主持人手中抢过麦克风，请全场的人把手机收进包包"],
   intro:(G,T)=>[epMeet(G,T,"central"),
    epN("七岩海边的泳装品牌活动，艾丽西亚换了三次休息室，可是私生饭每次都比工作人员更早在新房间门口等着"),
    epNpc("敏","我、我只把行程传给乐队共用行事历里的工作人员，自从吉先生离开后，就没有再给过任何人……","mint_flustered"),
    epC("central","sad","这个休息室的安排，我自己也是一小时前才知道……他们怎么会知道呢"),
    epGirl(G,T,{rin:"消息漏得比外人能知道的还快，泄漏的人一定在团队里",ploy:"就是那个共用行事历，现在还有谁进得去？",any:"一定是从里面漏出去的"})],
   win:(G,T)=>[epN("私生饭沿着沙滩四散逃跑，沙上掉了一支手机，屏幕还停在群组聊天"),
    epN("聊天里有艾丽西亚一整周的行程，由一个叫“K.”的账号，每周一早上发出"),
    epC("central","sad","…K."),
    epN("第三条线索：身边人泄漏的消息，叫K.的账号每周把她的行程传给私生饭")],
   lose:()=>[epN("拳馆先撤退，私生饭还守在新休息室门口")]},
  {id:"c4",dest:"phetchaburi",after:"c3",name:"私生饭首领亲自现身",bg:"night_central",ring:"bg_ring_phetchaburi.webp",
   foes:[{qk:"ep_c3",t:"首领会亲自下来，你们准备好吧"},{qk:"ep_c4",t:"我比世界上任何人都爱她，所以她是我的"}],
   between:["私生饭首领拿下布口罩，对着自己的手机镜头笑了笑，才走上擂台"],
   intro:(G,T)=>[epMeet(G,T,"central"),
    epN("在佛丕的第二晚，艾丽西亚的手机收到新账号的讯息：“下来饭店停车场，不来的话，你下一个朋友会伤得更重”"),
    epC("central","angry","我自己下去……不过，不是一个人下去"),
    epN("停车场里，拿荧光棒的人围成一圈，中间是个曾经当过业余拳手的男人，已经被停权的粉丝团首领")],
   go:"全馆一起下去",
   win:(G,T)=>[epN("私生饭首领坐在地上，还在笑：“没关系，我还有十个账号，而且，你的团队里有我的人”"),
    epN("饭店保安赶到之前，他就坐着一辆面包车消失了"),
    epC("central","sad","我团队里的人……我真不愿意相信")],
   lose:()=>[epN("私生饭首领笑着走回面包车，这件事得等下次旅程再解决")]},
  {id:"c5",dest:"chanthaburi",after:"c4",name:"米妮的篮球队",bg:"sportsday",ring:"bg_region_east.webp",clue:"吉先生贩卖行程的证据",
   ally:{role:"coach",nm:"米妮 (Sportygal)",sk:5,tr:"kind"},
   foes:[{qk:"ep_c2",t:"这些孩子是米妮的队员，米妮是公主的朋友，所以他们也得受罪"},{qk:"ep_c3",t:"这些孩子的住址我们已经公开了，想要我们删掉，就上来"}],
   between:["米妮球队的孩子们抓着球场围栏，用同一个节奏替诗里猜拳馆加油"],
   intro:(G,T)=>[epMeet(G,T,"central"),
    epN("尖竹汶他迈的学校篮球场，米妮抱着膝盖坐在场边，她带的儿童篮球队，每个人的住址都被人在粉丝群里公开了"),
    epNpc("米妮","我不当教练了……我不在的话，孩子们就不会被盯上","minnie"),
    epC("central","sad","米妮……不要因为他就放弃"),
    epN("球场边有一群拿粉红色荧光棒的人在拍孩子，其中一个拿着平板，群组聊天还开着")],
   win:(G,T)=>[epN("平板掉在球场边，聊天里有K.的语音讯息，那个声音，大家一听就认出来了"),
    epNpc("吉先生（语音讯息）","“就算我被开除，乐队的共用行事历还是打得开，下周的行程已经传给你了，跟以前一样，对半分”","krit"),
    epNpc("敏","……共用行事历的密码，我忘了改，对不起，真的对不起","mint_flustered"),
    epC("central","sad","……这不是你的错，敏，出卖我的，是我早就开除的人，他还没停手"),
    epNpc("米妮","我不放弃当教练了……孩子们需要一个安全的地方，我要自己把它建起来","minnie_smirk"),
    epN("第四条线索：吉先生把艾丽西亚的行程卖给私生饭的证据")],
   lose:()=>[epN("拳馆先撤退，米妮还抱着膝盖坐在场边")]}],
 fin:{bg:"ayutthaya",ring:"bg_ayutthaya.webp",
  foes:[{qk:"ep_c2",t:"今晚Sportygal的大直播，要变成我们的直播"},{qk:"ep_c3",t:"已经二十万人在看了，大家都等着看公主输"},{qk:"ep_c4",t:"如果我赢了，你就不准再打拳，只能属于我一个人"}],
  between:["直播留言快到看不清，真正的粉丝开始一个接一个打出诗里猜拳馆的名字","梅贝尔和米妮手牵着手站在擂台边，没有人后退"],
  intro:G=>[epN("Sportygal在大城老城岛中央广场举办大型直播，现场观众几千人，线上还有几十万人"),
   epN("直播途中，私生饭首领用新账号留言挑衅：“下来在直播里打一场，不敢的话，你下一个朋友会受伤”，然后他真的带着同伙挤过人群，走到擂台前"),
   epNpc("敏","行事历的密码已经改了，吉先生的语音和私生饭的聊天记录也送给网络警察了……警察半小时后就到","mint"),
   epN("广场后方的人群里，有个帽檐压得低低的男人正用手机拍直播，那张脸太熟悉，梅贝尔立刻指着他：“是吉先生”"),
   epC("central","happy","诗里猜拳馆，请跟我一起上场，今晚的每一场，都是真的")],
  /* v1.91.388: the special round — Alicia, Mabelle and Minnie sing before the main event (RG_SING), the real fans drown out the sasaeng comments */
  pre:(G,go)=>{if(typeof RG_SING==="undefined"){go();return;}
   playScene([epN("主赛前，艾丽西亚要了五分钟，把麦克风递给梅贝尔和米妮：“就一首歌，让真正的粉丝用歌声盖过那些留言”")],()=>RG_SING.open(q=>{const ok=(q||0)>=.6;if(typeof rgMeet==="function")rgMeet(G,"alicia",ok?3:1);save();
     playScene([epN(ok?"全场跟着唱副歌，私生饭的留言被冲出屏幕，直播人数突破三十万":"歌声还不够响，私生饭的留言仍占满屏幕，可是三个人手牵着手，一步都不退")],go,{bg:"ayutthaya",look:"casual"});},{bg:"ayutthaya"}),{bg:"ayutthaya",look:"casual"});},
  win:G=>[epN("私生饭首领坐倒在擂台中央，所有灯光都照在他身上，直播人数突破五十万"),
   epC("central","happy","正在看的各位……我打拳，是因为我爱它，不是因为有人在看"),
   epC("central","happy","如果真的喜欢我，不用跟着我，也不用知道我睡在哪间房……只要来看我在擂台上打拳，这样就够了"),
   epN("真正的粉丝一个晚上就合力检举了所有私生饭账号，米妮队员个资被公开的案子，网络警察也受理了"),
   epN("吉先生因涉嫌贩卖个人资料，和私生饭首领一起被警察带离广场，直播观众在屏幕上刷出一整排敏的名字"),
   epN("艾丽西亚在直播中宣布，不再收那伽能量饮料的钱，Sportygal今后自己打理一切，由敏担任经理"),
   epNpc("格立先生","你那间小拳馆，又让我少了一个赞助对象了呢……我们在国际舞台上见吧","krerk"),
   epN("格立先生笑了笑，静静走出广场")],
  lose:G=>[epN("诗里猜拳馆在直播中落败，私生饭首领大笑着消失在人群里，艾丽西亚宣布两周后会再办一次直播")]},
 invite:G=>[epN("艾丽西亚、梅贝尔和米妮来到诗里猜拳馆，带来三盒甜甜圈，还有一个粉红色文件夹"),
  epNpc("梅贝尔","Sportygal讨论过了，我们想要一个没有任何镜头逼迫我们的地方","mabelle_excited"),
  epNpc("米妮","孩子们可以安心来学，不用怕被人公开住址的地方","minnie_smirk"),
  epC("central","flustered","诗里猜拳馆的中部分馆……我希望在华富里市区，靠近三峰塔，靠近帮过我的猴子"),
  epNpc("艾丽西亚的妈妈","我们家在华富里市区有一块空地，妈妈用女儿付得起的价钱给你们用","alicia_mom_soft"),
  epN("诗里猜拳馆可以开中部分馆了 · 可到 拳馆 ▸ 分馆 去看地 · 华富里市区的地有特别价","open")]};


/* v1.91.468 (Man): "อยากให้แต่ละบทความสนุก 10/10"
   - every chapter: how the camp goes in (2-3 approaches, one needs the right girl on the trip) changes the night
   - every ring is a place: boat, salt-field dirt, storm pier… and every boss has a move of their own
   - the big clash: before the main event, the camp picks which piece of evidence to put in front of the boss
   - the champion calls when her story opens, and calls again if it has been left waiting */

/* ---------- places ---------- */
Object.assign(RING_COND,{
 boat:{n:"摇晃的船上擂台",d:"踢腿容易落空 · 双方都更快没力"},
 dirt:{n:"寺庙前的泥地擂台",d:"双方都难闪避 · 膝撞容易命中"},
 slope:{n:"山坡上的泥地",d:"双方踢腿都容易失衡 · 拳变重"},
 dim:{n:"昏暗的仓库",d:"双方出招都容易落空"},
 lot:{n:"午夜停车场",d:"天气凉 · 双方的肘击都更锐利"},
 kids:{n:"孩子们在擂台边加油",d:"我方士气 +"},
 charity:{n:"严格的慈善赛裁判",d:"缠抱很快被分开 · 双方膝撞都难命中"},
 fairloud:{n:"音乐震耳的庙会广场",d:"听不清角落的声音 · 双方士气 −"},
 wood:{n:"老拳馆的木地板",d:"脚步稳 · 双方踢腿更准"},
 shop:{n:"狭窄的店门口",d:"难闪避 · 双方容易缠抱"},
 yard:{n:"高脚屋下的泥地",d:"双方都难闪避"},
 pier:{n:"凌晨两点的码头",d:"地面湿 · 双方踢腿容易落空"},
 lamp:{n:"油灯下的寺庙空地",d:"双方出招都容易落空"},
 lotsouth:{n:"店门前的停车场",d:"水泥地发烫 · 双方体力恢复慢"},
 monkey:{n:"猴子在擂台边捣乱",d:"容易分心 · 双方出招容易落空"},
 track:{n:"自行车场的橡胶地",d:"脚步轻 · 双方容易闪避"},
 sand:{n:"沙滩上的擂台，沙很深",d:"踢腿容易落空 · 双方体力恢复慢"},
 lights:{n:"刺眼的荧光棒",d:"我方出招容易落空"},
 court:{n:"湿滑的篮球场",d:"双方都容易踢空"},
 gala_phone:{n:"满场的手机灯",d:"光线暗，但全馆都在加油 · 我方士气 +"},
 gala_lit:{n:"宴会厅的灯亮了",d:"可以尽情打"},
 studio:{n:"滚烫的摄影棚灯光",d:"双方体力恢复慢"},
 storm:{n:"暴风雨中的码头",d:"大雨 · 双方所有招式都容易落空"},
 live:{n:"大城广场现场直播",d:"数万人观看 · 双方士气 +"}});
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
 ep_n5:{n:"雇佣肘",d:"肘击异常沉重",fx:(B,ad)=>{ad(B,"dmg","elbow",.08);}},
 ep_n6:{n:"不脱西装的拳头",d:"拳非常重，但体力恢复慢",fx:(B,ad)=>{ad(B,"dmg","punch",.1);B.brk*=.9;}},
 ep_i3:{n:"雇佣缠抱",d:"内围膝撞又准又重",fx:(B,ad)=>{ad(B,"hit","knee",.05);ad(B,"dmg","knee",.04);}},
 ep_i4:{n:"星探的眼光",d:"看透比赛，擅长闪避",fx:(B)=>{B.sk.evade=(B.sk.evade||0)+.05;}},
 ep_s3:{n:"白熊的右手",d:"右拳很重",fx:(B,ad)=>{ad(B,"dmg","punch",.08);}},
 ep_s3b:{n:"新的右手",d:"右拳很重",fx:(B,ad)=>{ad(B,"dmg","punch",.08);}},
 ep_s4:{n:"白熊之抱",d:"缠抱紧到无法呼吸 · 膝撞沉重",fx:(B,ad)=>{ad(B,"hit","knee",.05);ad(B,"dmg","knee",.06);}},
 ep_c3:{n:"照剧本反击",d:"反击准",fx:(B,ad)=>{for(const w of ["punch","elbow"])ad(B,"hit",w,.04);}},
 ep_c4:{n:"对着镜头微笑",d:"士气不掉 · 擅长闪避",fx:(B)=>{B.mor+=.08;B.sk.evade=(B.sk.evade||0)+.03;}}};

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
  const x=b.epx||{};if(x.amor>0||x.bmor>0||x.intel)out.push(`<span class="pill sm gold">★ ${x.intel?"看穿对手":x.bmor>=x.amor?"对手动摇":"我方振奋"}</span>`);
  const d=[b.cond&&RING_COND[b.cond]?RING_COND[b.cond].d:"",b.sig&&EP_SIG[b.sig]?EP_SIG[b.sig].d:""].filter(Boolean).join(" · ");
  return out.length?`<div class="oflav center">${out.join("")}${d?`<small class="meta">${d}</small>`:""}</div>`:"";}

/* ---------- how the camp goes in ----------
   fx: skip (start from the 2nd bout) · cond (change/clear the place) · amor (our heart) · bmor (their nerve) · intel (we know their game)
       allySk (the local ally comes away more impressed) · rep · cost (baht) */
const EP_WAYS={
 n1:[{t:"从正面上船，当着客人的面挑战赌场打手",fx:{amor:.05,rep:1},then:[epN("整艘船的人都转头看，打手笑了笑，把拳套丢过来")]},
  {t:"请坎叔把船靠到船尾，趁没人发现先撬开铁柜",fx:{skip:1,cost:8000},then:[epN("坎叔的船擦到赌船，漆都刮掉了，铁柜打开了……可是最强的看守听见声音，正好挡住出口")],wx:[epNpc("坎叔","我的船掉了一条漆，要花八千修……值得")]},
  {t:"让卡蒂去看庄家桌上的账本",need:"kati",fx:{intel:1,bmor:.05},then:[{n:"kati",l:"casual",f:"sad",t:"爷爷的欠债账本，也长得像这样……每一行，都是某个人的家"},{n:"kati",l:"casual",f:"angry",t:"赌场打手累的时候防守会放低，他把人赶下船的时候我看到的"}]}],
 n2:[{t:"照邦师傅说的，在寺庙前的泥地擂台打",fx:{allySk:1},then:[epNpc("邦师傅","把鞋脱了，该站哪里，泥土会告诉你")]},
  {t:"请全村的人来围着擂台站",fx:{amor:.06,bmor:.06},then:[epN("村民拿着扫把和煮盐的锅子，把泥地擂台围得满满的，穿皮衣的人面面相觑")]},
  {t:"先把地契拿去县公所查，再回来",fx:{skip:1,cost:5000},then:[epN("土地官确认地契号码是假的，一个拿文件夹的人听到消息就先开车跑了，只剩不肯退让的打手")]}],
 n3:[{t:"走正面的路上山，一个一个打过打手",fx:{amor:.04}},
  {t:"让金枕带路走果园后的捷径",fx:{skip:1,cond:"slope"},then:[epN("捷径陡到要抓着榴莲树根爬，一爬上去，就遇到最后一个打手正站在坡上空地等着")]},
  {t:"上山前，和卡蒂先去拜他绍师傅的祠",need:"kati",fx:{amor:.12},then:[{n:"kati",l:"casual",f:"happy",t:"他绍师傅，请借我一点力量，今天，不是为了自己而打"}]}],
 n4:[{t:"直接冲破正门进去",fx:{amor:.05},then:[epN("铁门倒下的巨响传遍工厂，所有看守同时跑了出来")]},
  {t:"切断仓库的电，从后面进去",fx:{skip:1},then:[epN("整间工厂停电，第一个看守跑去看电箱，后面没人……可是仓库里暗到只看得见影子")]},
  {t:"让珐偷偷拔掉三辆面包车的火星塞线",need:"fah",fx:{skip:1,bmor:.08},then:[{n:"fah",l:"casual",f:"angry",t:"挂黑牌的面包车停着监视……小时候来讨爸爸债的人，也是这样把车停在珐的学校门口，给珐五分钟"},{n:"nar",t:"三辆面包车都发不动，第一个看守跑去看车，仓库入口的人变少了"}]}],
 n5:[{t:"接下挑战，准时赴约",fx:{amor:.05}},
  {t:"提早半小时去，先看好退路",fx:{bmor:.08},then:[epN("龙哥到的时候，两个出口都已经站着拳馆的人，他停了半步")]},
  {t:"让拜布在开始前跟龙哥说话",need:"baibua",fx:{bmor:.12},then:[epC("north","angry","龙哥，你的老大，从来没有来看过你打拳，对吧？"),epNpc("龙哥","……闭嘴","hialong_angry")]}],
 i1:[{t:"当着所有家长的面挑战星探",fx:{rep:1,amor:.04}},
  {t:"先请颂蓬老师把第14.3条念给家长听",fx:{bmor:.1,allySk:1},then:[epNpc("颂蓬老师","如果孩子在十八岁前退出，父母必须退还那伽所给金额的十倍……有谁读过这一条了？"),epN("全场的家长都安静下来，星探开始收文件夹")]},
  {t:"让塔婷在比赛前教孩子们踢十分钟",need:"tabtim",fx:{amor:.1},then:[epC("isan","happy","膝盖抬高高，踢！好棒！塔婷像你们这么大的时候，也是这样练的！"),epN("一半的孩子，都跑到诗里猜拳馆的角落边站着")]},
  {t:"让茉莉去跟站在后面的妈妈们聊聊",need:"mali",fx:{bmor:.08,amor:.05},then:[{n:"mali",l:"casual",f:"sad",t:"茉莉的妈妈也是一个人养弟弟妹妹……如果那时候有人拿一大笔钱来，妈妈说不定也会签"},{n:"mali",l:"casual",f:"happy",t:"可是，孩子想打拳，是因为想打，不是因为欠了谁……妈妈们，请先看合约哦"},epN("三位妈妈把报名表折起来收进包包")]}],
 i2:[{t:"立刻代替那孩子上场",fx:{amor:.06}},
  {t:"先让佩医生收集好证据，再打",fx:{allySk:1,bmor:.05},then:[epNpc("佩医生","量体重、验尿、拍下减重表……好了，去吧")]},
  {t:"让琳跟佩医生谈减重表的事",need:"rin",fx:{intel:1,bmor:.05},then:[{n:"rin",l:"casual",f:"sad",t:"我以前的拳馆，也叫受伤的选手上场……我当晚就离开了，没有跟任何人道别"},{n:"rin",l:"casual",f:"angry",t:"这孩子合约里的第14.3条……就是格立先生曾经想叫我写的那一条，雇佣拳手也照同一张表减重，第三回合他就会没力"}]}],
 i3:[{t:"让斑虎站在我们的角落加油",fx:{amor:.08},then:[epNpc("斑虎","以前我就站在这个角落替自己的孩子加油……今天，我替你们拳馆加油","suea")]},
  {t:"假装要把选手卖给那伽，引他打开信封",fx:{skip:1,rep:-1},then:[epN("星探当面打开信封数钱，发现被骗后大怒，立刻派出最强的雇佣拳手"),epN("庙会里有人看见诗里猜拳馆跟那伽的人坐着谈，整个广场都在窃窃私语")]},
  {t:"让珀洛伊用呵叻话跟孩子的父母聊",need:"ploy",fx:{bmor:.08,rep:1},then:[{n:"ploy",l:"casual",t:"我们家的孩子，不用卖给任何人，妈妈，在自己家乡练，也能当冠军"},epN("好几位父母当面把信封退给星探")]}],
 i4:[{t:"上场，让宁哥看个清楚",fx:{amor:.04}},
  {t:"上场前先传讯息给宁哥",fx:{bmor:.08},then:[epN("宁哥看完讯息，把手机盖了起来，没有回，旁边的那伽选手奇怪地看了他一眼")]},
  {t:"让塔婷在开始前去坐在宁哥旁边",need:"tabtim",fx:{amor:.12},then:[epC("isan","sad","哥，你什么都不说也没关系……塔婷只想在这里坐一下下"),epNpc("宁哥","……坐啊","nil")]}],
 i5:[{t:"直接把那伽的人赶走",fx:{amor:.04}},
  {t:"先帮师傅把沙袋从车上搬下来",fx:{amor:.06,bmor:.06},then:[epN("全馆一起把沙袋一个一个搬下来，那伽的人站着看，直到最后一个沙袋挂回原位")]},
  {t:"让塔婷踢靶，给师傅看爸爸的踢法",need:"tabtim",fx:{amor:.12},then:[epN("老师傅看塔婷踢了三下，笑着流下眼泪：“跟你爸一模一样，连左脚会稍微离地都一样”")]}],
 s1:[{t:"坐在店里等他们来收钱",fx:{amor:.04}},
  {t:"让惠姐用一整袋一铢硬币付钱，拖延时间",fx:{bmor:.08,allySk:1},then:[epNpc("惠姐","你要数清楚啊，我可是数了三个晚上"),epN("收保护费的人数硬币数到满头大汗，整间店的客人都笑了")]},
  {t:"让珐挡在店门口",need:"fah",fx:{bmor:.1,amor:.05},then:[{n:"fah",l:"casual",f:"angry",t:"珐十岁的时候，也是这样挡在学校门口……说“明天珐自己拿钱来”"},{n:"fah",l:"casual",t:"今天，已经没有明天了，惠姐，一毛钱都不用付"},epNpc("惠姐","小姑娘……你站在那里，好像老虎啊"),epN("收钱的人停在店门口，盯着珐手臂上的虎纹看了好久，才转头叫自己的打手来")]},
  {t:"让查芭用南部话快速地骂他们",need:"chaba",fx:{bmor:.1},then:[epC("south","angry","……别想在这家店收钱，滚远点"),epN("两个外国男人一个字都听不懂，却每个字都明白")]}],
 s2:[{t:"全馆守在茉莉妈妈家门前",fx:{amor:.05}},
  {t:"跟着皮卡车去码头堵人",fx:{skip:1},then:[epN("拳馆在码头追上了皮卡车，第二个司机还在车上，而茉莉家里，只剩妈妈一个人守着")],wx:[epNpc("茉莉的妈妈","……妈妈抱着咖喱锅，在屋子底下等了一整晚哦")]},
  {t:"让茉莉带查芭走进家里",need:"mali",fx:{amor:.12},then:[{n:"mali",l:"casual",f:"happy",t:"查芭姐……这个家还有你睡觉的地方哦，妈妈从来没有收掉"},epC("south","sad","……嗯")]}],
 s3:[{t:"埋伏在木箱后面，等船靠岸就突击",fx:{bmor:.08}},
  {t:"先通报水警，让季马着急",fx:{skip:1,rep:1},then:[epN("海湾口传来水警的警笛声，船员先搭快艇跑了，季马别无选择，只好自己上场")]},
  {t:"让查芭听船引擎的声音，说谁在哪艘船上",need:"chaba",fx:{intel:1},then:[epC("south","angry","……左边那艘引擎声大，人多，右边安静，季马在右边那艘")]}],
 s4:[{t:"直接上皮影戏幕后的擂台",fx:{amor:.04}},
  {t:"请皮影师傅演一出抢船帮派的戏给村民看",fx:{amor:.06,bmor:.08},then:[epN("白熊的皮影出现在幕上，全场村民一片嘘声，站在后面的帮派分子开始往后退")]},
  {t:"让查芭自己替皮影配音",need:"chaba",fx:{amor:.12},then:[epC("south","happy","……白熊抢了船，可是，大海不答应"),epN("全场大笑，查芭讲得慢，可是每个字都打中了")]}],
 s5:[{t:"照常开店，等他们自己来",fx:{amor:.04}},
  {t:"先请艾米老师翻译帮派的语音讯息",fx:{intel:1,allySk:1},then:[epNpc("艾米老师","他们说左撇子会先上，大个子会踢低腿")]},
  {t:"让查芭先打电话给爸爸",need:"chaba",fx:{amor:.12},then:[epNpc("查芭的爸爸","店能开，就开吧……就算店关了，爸爸还有女儿"),epC("south","sad","……嗯")]}],
 c1:[{t:"直接闯进假影片的拍摄现场",fx:{amor:.04}},
  {t:"请阿奥哥全程直播，让观众全部看见",fx:{bmor:.08,rep:1},then:[epN("阿奥哥的直播五分钟内就破万人，假摄影团队想用手遮镜头")]},
  {t:"让艾丽西亚走去站在扮成她的演员旁边",need:"alicia",fx:{bmor:.12},then:[epC("central","happy","Hi. 你的发型很漂亮呢，不过我从来没有只戴过一边耳环"),epN("假演员脸色发白，整个剧组都停了下来")]}],
 c2:[{t:"马上去追剪断刹车线的人",fx:{amor:.05}},
  {t:"让琳比对帐篷前的监视器和粉丝的影片",need:"rin",fx:{skip:1,intel:1},then:[{n:"rin",l:"casual",t:"第212格，戴绿帽子的人在脚踏车旁弯腰……粉丝从这个角度拍的影片，脸看得很清楚"},epC("central","happy","华富里的聪明，数字版呢"),{n:"rin",l:"casual",t:"……应该是镜头版的聪明"},epN("拳馆直接走向动手的那个人，他的同伴已经先跑了")]},
  {t:"请梅贝尔指出每场都在拍她的人",fx:{bmor:.08},then:[epNpc("梅贝尔","那个人……还有那个人，三个月来，每一场我都看到他们的脸","mabelle")]}],
 c3:[{t:"把私生饭引到沙滩上",fx:{amor:.04}},
  {t:"悄悄换休息室，看谁会知道",fx:{intel:1},then:[epN("不到十分钟，就有人拿着荧光棒站在新休息室门口，这表示行程真的是内部的人泄漏的")]},
  {t:"让艾丽西亚自己走出去面对他们",need:"alicia",fx:{amor:.1,bmor:.05},then:[epC("central","angry","拍吧，拍清楚一点，我一点都不怕")]}],
 c4:[{t:"依约下去停车场",fx:{amor:.04}},
  {t:"先请饭店保安关上出口",fx:{bmor:.1},then:[epN("停车场的门一扇一扇关上，私生饭首领回头看了一眼出口，又用笑容掩饰过去")]},
  {t:"让艾丽西亚边直播边走下去",need:"alicia",fx:{amor:.1,rep:1},then:[epC("central","happy","各位，今晚我要带大家去看，跟踪了我一整年的人"),epN("直播人数一直往上冲，停车场里的荧光棒，一支一支地变少")]}],
 c5:[{t:"把拍小朋友的人赶出球场",fx:{amor:.04}},
  {t:"先请米妮带孩子们进更衣室",fx:{amor:.08},then:[epNpc("米妮","大家进去吧，篮球不用收，等一下我来收")]},
  {t:"让艾丽西亚先抱着膝盖坐在米妮旁边",need:"alicia",fx:{amor:.1,allySk:1},then:[epC("central","sad","米妮……你一点错都没有哦"),epNpc("米妮","……我知道，可是，再让我这样坐一下")]},
  {t:"让珀洛伊带孩子们去球场另一边跑跑道",need:"ploy",fx:{amor:.08,allySk:1},then:[{n:"ploy",l:"casual",t:"这种跑道的线，我爸爸以前替像你们这样的孩子画过……起跑慢的，重跑"},{n:"ploy",l:"casual",f:"angry",t:"不用回头看那些镜头，看着终点就好"},epN("孩子们跑到球场另一边去了，拿相机的人只剩空荡荡的看台可拍")]}]};

/* ---------- the big clash: which piece of evidence goes in front of the boss before the main event ---------- */
const EP_EVID={
 north:{q:"最后一组开始前，拜布的爸爸打开文件夹……要先给龙哥看哪一样证据？",best:3,
  good:[epNpc("龙哥","……这个签名","hialong"),epC("north","angry","每一页都有你老大的签名，可是没有一页有龙哥的名字……他从一开始，就打算丢下你了"),epN("龙哥朝二楼的贵宾室看了很久，才慢慢脱下西装外套，搭在围绳上")],
  meh:[epNpc("龙哥","这些东西我早就看过了，不会因此就输","hialong")]},
 isan:{q:"主赛前，塔婷拿到一分钟的麦克风……要给镜头看哪一样证据？",best:1,
  good:[epN("塔婷把十三岁孩子的医疗报告放上摄影棚的大屏幕，观众的讯息涌进来，系统都当掉了"),epNpc("碧哥","……全国都看到了","phet"),epN("那伽的星探头子转头看向控制室，没有人敢下令切画面")],
  meh:[epN("塔婷把文件夹举上屏幕，有些观众看不懂，控制室赶紧切进广告")],
  note:{3:[epC("isan","sad","……这封信是宁哥的，塔婷要留着给哥哥自己看，不会放上屏幕")]}},
 south:{q:"跟鲍里斯的主赛前，查芭的哥哥握着无线电……要让哪一样证据传遍整个码头？",best:2,
  good:[epN("码头上每一台无线电都传出玛叔的声音：“我亲眼看见，他们抢船的那个晚上，我就在那里”"),epN("码头上的拉威渔民全都在雨中站了起来，鲍里斯环顾四周，第一次，他看起来像个小个子")],
  meh:[epNpc("查芭的哥哥","他根本没在听……雨声都盖过去了")]},
 central:{q:"主赛前，敏在后台拿着平板……要在直播放哪一样证据？",best:3,
  good:[epN("吉先生的声音响遍大城广场：“就算我被开除，乐队的共用行事历还是打得开”"),epN("直播的留言停了一下，然后一口气冲上万条，私生饭首领第一次收起了笑容")],
  meh:[epN("直播放出了证据，观众送上爱心，可是私生饭首领还是对着镜头笑")]}};
function epEvidence(G,e,r,next){const E=EPIC[r],V=EP_EVID[r],C=E.eps.filter(x=>x.clue).map(x=>x.clue);let pick=-1;
  playScene([{n:"nar",t:V.q,choice:[...C.map((c,k)=>({t:c,fx:()=>{pick=k;}})),{t:"什么都不用拿出来，让拳头说话",fx:()=>{pick=-1;}}]}],()=>{
    const good=pick===V.best;e.__ev=good?{amor:.06,bmor:.15}:pick>=0?{amor:.02,bmor:.04}:{amor:.05,bmor:0};
    const L=good?V.good:pick>=0?((V.note&&V.note[pick])||V.meh):[epN("全馆同时点头，没有人再多说一句话")];
    if(good){G.rep=(G.rep||0)+1;if(typeof rgMeet==="function")rgMeet(G,epCid(r),1);}
    playScene(L.filter(Boolean),()=>{save();next();},{bg:E.fin.bg,look:"casual"});},{bg:E.fin.bg,look:"casual"});}
{const f0=epFinal;epFinal=function(G,r,done){/* the big clash knows its region (for its place) */const F=EPIC[r].fin;F.__r=r;return f0.call(this,G,r,done);};}

/* ---------- the champion calls: the moment her story opens, and again if it waits too long ---------- */
const EP_CALL={
 north:"爸爸那边传来消息……金龙的人回来了，不是他自己来，而是躲在某个人的影子里",
 isan:"经理……塔婷有事想请你帮忙，伊善的孩子们和那伽联赛的事，还有……宁哥的事",
 central:"那个……私生饭又回来了，这次他们不只跟踪我，还跟踪我的朋友",
 south:"……酒吧关了，可是，熊还没死，我又听见那艘快艇的声音了"};
function epCallScene(G,done){const R=G.region,now=gameWeek(G);if(!R)return false;
  for(const r of RG_ORDER){if(!EPIC[r]||!epStarted(G,r))continue;const S=epS(G,r);if(S.fin)continue;const o=epOpen(G,r)[0];if(!o)continue;
    const D=ROAD_DEST[o.dest],where=D?D.name:"";const last=Math.max(S.call||0,...Object.values(S.done||{}).map(Number));
    if(!S.call&&Object.keys(S.done||{}).length){S.call=now;continue;} /* an old save already into the story: no 'first chapter' call */
    if(!S.call){S.call=now;playScene([{n:epCid(r),l:"casual",f:"sad",t:EP_CALL[r]},epN(`第一个故事在等着：${where} · 可以计划旅程前往：${where}（计划旅程页面有 📜 标记）`)],()=>{save();done();},{bg:REGION.hotelBg[r]||"camp",look:"casual"});return true;}
    if(now-last>=16&&(!S.nudge||now-S.nudge>=16)){S.nudge=now;playScene([{n:epCid(r),l:"casual",f:"sad",t:EP_NUDGE[r](where)},epN(`${E_TITLE(r)} · 下一段故事地点：${where}`)],()=>{save();done();},{bg:REGION.hotelBg[r]||"camp",look:"casual"});return true;}}
  return false;}
const E_TITLE=r=>EPIC[r].title;
const EP_NUDGE={north:w=>`经理……村民还在等我们，地点：${w}，我担心到睡不着`,isan:w=>`经理！还有人在等我们，地点：${w}！塔婷已经收好行李了`,
 south:w=>`…${w}，还在等`,central:w=>`那个……有件事还没结束，地点：${w}，我每晚都在看新闻`};
{const w0=REGION.weekScene;REGION.weekScene=function(G,done){if(epCallScene(G,done))return;return w0.call(this,G,done);};}

/* v1.91.469 (Man): the big clash's thank-you visit is where the champion asks to come to our camp (the contract letter follows next week);
   not close enough yet → she says so, and asks again once she is */
const EP_ASK={
 north:["还有一件事想问……如果我说，想去诗里猜拳馆练习，在卡蒂旁边打拳，经理会收我吗？","诗里猜拳馆……总有一天，我也想去那里练习，可是，还不敢开口"],
 isan:["经理……塔婷可以搬去诗里猜拳馆吗？爸爸说，帮过我们家的拳馆，塔婷要去替他们打拳","塔婷想去经理的拳馆……不过先再熟一点再说啦！哈哈"],
 south:["……我要去诗里猜拳馆，如果经理肯收的话","……诗里猜拳馆，我想去，可是，时候还没到"],
 central:["那个……我想替保护过我朋友的拳馆打拳，我可以去诗里猜拳馆吗？","总有一天，我想去你的拳馆……现在，请让我们先更熟一点吧"]};
const EP_CUP={north:"可是，北部的奖杯还在我手上哦……先来赢走它，我再考虑诗里猜拳馆的事",isan:"不过伊善的奖杯还是塔婷的！先来抢走再说，哈哈",
 south:"……南部的奖杯还在我这里，先来拿吧",central:"不过中部的奖杯还是我的……先赢过我，我们再谈"};
for(const r of Object.keys(EP_ASK)){const E=EPIC[r];if(!E||!E.invite)continue;const inv=E.invite;
  E.invite=G=>{const L=inv(G),R=G.region||{},cid=epCid(r);if(R.joined&&R.joined[cid])return L;
    const close=((R.meet||{})[cid]||0)>=RG_JOIN_MIN;if(!(R.champ&&R.champ[r]&&R.champ[r].state==="won"))return [...L,{n:cid,l:"casual",f:"happy",t:EP_CUP[r]},epN("先赢得她的奖杯，她就会自己开口想来拳馆")];return [...L,{n:cid,l:"casual",f:close?"flustered":"sad",t:EP_ASK[r][close?0:1]},close?epN("下周她会寄合约信到拳馆"):epN("和她的亲密度还不够 · 常约会、聊天或带她一起旅行，她就会自己开口")];};}

/* v1.91.480 (Man, option A): the chapters can run while she is still our cup rival — she says so on the first one,
   and once the evidence is in she wants the cup settled before the big clash */
const EP_CUPWAIT={north:"证据都齐了……可是北部的奖杯还没分出胜负，先在擂台上赢过我，我们再一起去对付大老板",
 isan:"齐了！不过伊善的奖杯还在塔婷这里，先来抢走，我们再一起去掀了那伽的擂台！",
 south:"……证据齐了，可是南部的奖杯还没分胜负，先跟我打，再一起去找熊",
 central:"证据都齐了……不过中部的奖杯还是我的，先赢过我，我们再一起上直播"};
const EP_RIVAL={n1:["north","奖杯的事以后在擂台上解决……不过这件事，请先帮帮我"],i1:["isan","伊善的奖杯我们还在抢啦，哈哈，可是孩子们的事，比奖杯更重要"],
 s1:["south","……南部的奖杯，以后再打，先处理这件事"],c1:["central","在擂台上，我们还是对手……可是下了擂台，我相信你的拳馆"]};
for(const [id,[r,t]] of Object.entries(EP_RIVAL)){const e=(EPIC[r]&&EPIC[r].eps||[]).find(x=>x.id===id);if(!e)continue;const i0=e.intro;
  e.intro=(G,T)=>{const L=i0(G,T);const R=G.region||{};if(R.champ&&R.champ[r]&&R.champ[r].state==="won")return L;const k=L.findIndex(x=>x&&x.n===epCid(r));const line=epC(r,"sad",t);if(k<0)return [...L,line];L.splice(k+1,0,line);return L;};}

/* v1.91.481 (Man): before the Naka final the thank-you visit keeps the land for later instead of opening the branch */
for(const r of Object.keys(EPIC)){const E=EPIC[r];if(!E||!E.invite)continue;const inv=E.invite;
  E.invite=G=>{const L=inv(G);if(typeof brFinal==="function"&&brFinal(G))return L;const k=L.findIndex(x=>x&&x.mk==="open");if(k>=0)L[k]=epN(`家人：${RG[r].champ}已经替你留好土地 · 赢得那伽联赛后可开分馆`);return L;};}
/* v1.91.481 (Man): the trip planner hints who would like to come along (a girl whose own story ties into the chapter) */
const EP_HINT={kati:"卡蒂",mali:"茉莉",ploy:"珀洛伊",rin:"琳",fah:"珐"};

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
 {id:"rk_jab",name:"连环刺拳",k:"atk",w:"punch"},{id:"rk_cross",name:"沉重直拳",k:"atk",w:"punch"},
 {id:"rk_mid",name:"中段扫踢",k:"atk",w:"kick"},{id:"rk_low",name:"断腿踢",k:"atk",w:"kick"},
 {id:"rk_knee",name:"弧膝",k:"atk",w:"knee"},{id:"rk_elb",name:"反肘",k:"atk",w:"elbow"},
 {id:"rk_guard",name:"防守严密",k:"def"},{id:"rk_slip",name:"后仰闪避",k:"def"},{id:"rk_wind",name:"铁肺",k:"rec"}];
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
const RK_STY={punch:"拳型",kick:"腿型",knee:"膝型",elbow:"肘击流"};
function rkSty(f){if(!f)return null;let b="punch";for(const w of ["kick","knee","elbow"])if((f.a[w]||0)>(f.a[b]||0))b=w;return b;}
const rkLv=f=>powLv(f); /* the game's own level-from-power rule for every NPC */
/* a new rookie: ovr ~ sk*2 (sk on the old 0-9 scale), random tilt, random style, one NPC skill, a re-dyed sprite from her home province */
function rkNew(G,sk,from,base){const S=rkS(G),P=RG_ORDER.flatMap(r=>RG[r].prov),nm={f:rkRnd(400),k:rkRnd(3),p:rkRnd(3),home:P[rkRnd(P.length)],...(base||{})};
  const id="rk"+(++S.seq)+"_"+(G.seed||1),rng=mulberry32((G.seed||1)+S.seq*7919),lvl=Math.max(4,Math.min(16,sk*2));
  const f=baseFighter(id,{...mkNPC(id,typeof rgNm==="function"?rgNm(nm,nm.home):"新人",rng()<.5?"A":"B",lvl,rng,S.seq),camp:"rookie"});
  f.camp="rookie";f.fixLv=1;f.potBase=Math.round((lvl+6+rng()*7)*2)/2;f.potential=f.potBase;f.gymName="诗里猜拳馆 · 后辈";f.met=true;f.fatigue=0;f.morale=70;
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
      G.log=G.log||[];G.log.push(`后辈 ${f.name}学会了新招式：${sk.name}`);}for(const x of f.nlsk)x.r=Math.min(3,2+(o>=13?1:0));}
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
  if(typeof dsRec==="function"){const how=FR&&FR.type||"点数",rd=FR&&FR.round||3;dsRec(G,f,opp,won?"W":"L",how,rd);if(!tmp)dsRec(G,opp,f,won?"L":"W",how,rd);}
  if(tmp)delete G.F[tmp];
  f.form=[...(f.form||[]),won?"W":"L"].slice(-5);f.lastFight=G.week;f.fatigue=Math.min(100,(f.fatigue||0)+20);G.log=G.log||[];
  if(won){f.rec.w++;k.loy=Math.min(100,k.loy+3);const pay=2500+Math.round(ovr(f.a)*300);G.cash+=pay;G.rep=(G.rep||0)+.2;G.log.push(`后辈 ${f.name} 赢 ${opp.name} · 拳馆 +${fmt(pay)}`);}
  else{f.rec.l++;k.loy=Math.max(0,k.loy-2);if(f.form.slice(-3).join("")==="LLL")k.loy=Math.max(0,k.loy-4);G.cash+=800;if(Math.random()<.08)f.injury=2;G.log.push(`后辈 ${f.name} 负 ${opp.name}`);}}
const RK_OPP_CAMP=["碧蒂","湄屏之女","堆坎门徒","猜瓦","蓬泰","瓦北","暹罗荣耀","金光拳馆","巴硕","侬师门徒"];
function rkLeave(G,k,why){const S=rkS(G),nm=rkName(k);S.list=S.list.filter(x=>x!==k);(S.gone=S.gone||[]).push({n:nm,w:gameWeek(G),why});const f=G.F[k.id];if(f){f.camp="npc";f.gymName=null;}
  if(why==="quit")(G.pops=G.pops||[]).push({id:"rk_quit",k:"rk_quit",n:nm,coach:k.mentor&&G.F[k.mentor]?G.F[k.mentor].name:""});}

/* another camp wants one of ours */
function rkOffer(G,k){k.offerAt=gameWeek(G);const f=rkF(G,k),camp=RK_OPP_CAMP[rkRnd(RK_OPP_CAMP.length)],fee=Math.round((12000+Math.max(0,ovr(f.a)-6)*6000)/1000)*1000;
  if(k.loy>=80){G.log=G.log||[];G.log.push(`后辈 ${rkName(k)}拒绝了邀约，对方拳馆：${camp} · ${k.mentor&&G.F[k.mentor]?`想继续待在这里：${G.F[k.mentor].name} `:"想继续待在这间拳馆"}`);k.loy=Math.min(100,k.loy+5);return;}
  (G.pops=G.pops||[]).push({id:"rk_offer",k:"rk_offer",rid:k.id,camp,fee});}

/* a kid walks in (the camp is known now) — about once every two months, if there is a bed */
function rkWalkIn(G){const S=rkS(G),now=gameWeek(G);if(rkList(G).length>=rkCap(G)||now-(S.walk||0)<8||Math.random()>.2)return;
  if((G.pops||[]).some(q=>q.k==="rk_walk"))return;S.walk=now;(G.pops=G.pops||[]).push({id:"rk_walk",k:"rk_walk",sk:1.5+Math.random()*1.5,f:rkRnd(400),kk:rkRnd(3),p:rkRnd(3)});}

/* a branch fighter who just won a provincial title asks to train at the main camp */
{const t0=typeof brTitle==="function"?brTitle:null;if(t0){brTitle=function(G,B){const n=(B.titles||[]).length;t0(G,B);if((B.titles||[]).length>n){const F=(B.fighters||[]).slice().sort((a,b)=>b.sk-a.sk)[0];
  if(F)(G.pops=G.pops||[]).push({id:"rk_up",k:"rk_up",r:B.r,fid:B.fighters.indexOf(F)});}};}}

/* ---------- the cards ---------- */
if(typeof POP_DYN!=="undefined"){
 POP_DYN.rk_intro=()=>({ic:"🌱",t:"新！后辈",d:"拳馆出名了，有孩子来想当后辈 · 后辈会自己练习和出赛 · 让主力选手考取教练执照并担任指导，后辈会进步得更快",res:"可在 拳馆 ▸ 人员 ▸ 后辈 查看"}),
 POP_DYN.rk_offer=(G,q)=>{const k=rkList(G).find(x=>x.id===q.rid);if(!k)return null;const m=k.mentor&&G.F[k.mentor];
  return {ic:"✉",t:`拳馆${q.camp}转会邀约：${rkName(k)}`,d:`拳馆${q.camp}提出转会费 ${fmt(q.fee)} 给我们拳馆 · ${rkName(k)}还在犹豫${m?` · 指导：${m.name}`:" · 还没有指导"}`,
   ch:[[`让她走（+${fmt(q.fee)})`,G=>{G.cash+=q.fee;rkLeave(G,k,"sold");return `${rkName(k)}转去的拳馆：${q.camp} · 拳馆 +${fmt(q.fee)}`;}],
    ["加薪 ฿1,000/周",G=>{k.wage+=1000;k.loy=Math.min(100,k.loy+25);k.offerAt=null;return `${rkName(k)}同意留下 · 新薪水 ${fmt(k.wage)}/周`;}],
    [m?`要送${m.name}由谁来谈：`:"亲自谈",G=>{const ok=Math.random()<(k.loy+(m?25:0))/100;k.offerAt=null;if(ok){k.loy=Math.min(100,k.loy+15);return m?`${m.name}坐下来谈了：${rkName(k)}，谈了半小时，她决定留下来`:`${rkName(k)}决定留下来`;}
      rkLeave(G,k,"left");return `${rkName(k)}选择的拳馆：${q.camp}（没有转会费）`;}]]};};
 POP_DYN.rk_quit=(G,q)=>({ic:"⚠",t:`${q.n}退出了`,d:`${q.n}在天亮前收拾行李离开了拳馆，留下一张纸条：“我在这里，一点都没有变强”${q.coach?` · ${q.coach}沉默了一整天`:""}`,res:"好好照顾剩下的后辈 · 有指导、偶尔能赢，她们就会想留下"});
 POP_DYN.rk_walk=(G,q)=>{if(rkList(G).length>=rkCap(G))return null;const nm=typeof rgNm==="function"?rgNm({f:q.f,k:q.kk,p:q.p},"chiangrai"):"";
  return {ic:"🌱",t:"有孩子想当后辈",d:`${nm}，十七岁，从早上就在拳馆门前等着，说想在诗里猜拳馆练习 · 薪水 ${fmt(RK_WAGE)}/周`,
   ch:[["收下",G=>{const k=rkNew(G,q.sk,"walk",{f:q.f,k:q.kk,p:q.p,home:"chiangrai"});return `${rkName(k)}加入拳馆了 · 可在 拳馆 ▸ 人员 ▸ 后辈 选择指导`;}],["不接受",()=>"那孩子合掌行礼，转身走了"]]};};
 POP_DYN.rk_up=(G,q)=>{const B=brOf(G,q.r),F=B&&B.fighters[q.fid];if(!F)return null;const nm=brName(F,q.r);
  return {ic:"🏆",t:`${nm}想来总馆练习`,d:`分馆出身的新府冠军，${RG[q.r].name}，想和诗里猜拳馆的前辈们一起练习${rkList(G).length>=rkCap(G)?" · 不过总馆的宿舍满了":""}`,
   ch:[[rkList(G).length>=rkCap(G)?"宿舍满了，先留在分馆":"接到总馆",G=>{if(rkList(G).length>=rkCap(G))return `${nm}继续留在分馆`;B.fighters.splice(q.fid,1);const x=typeof brReal==="function"?brReal(G,B,F):null;let k;if(x){x.camp="rookie";x.gymName="诗里猜拳馆 · 后辈";k={id:x.id,f:F.f,k:F.k,p:F.p,home:F.home,mentor:null,loy:70,wage:RK_WAGE,joined:gameWeek(G),from:q.r,last:gameWeek(G)};rkS(G).list.push(k);}else{k=rkNew(G,F.sk,q.r,{f:F.f,k:F.k,p:F.p,home:F.home});k.loy=70;}return `${nm}搬到总馆了 · 可在 拳馆 ▸ 人员 ▸ 后辈 选择指导`;}],
    ["让她留在分馆",()=>`${nm}留在分馆，成为分馆的门面`]]};};}

/* ---------- the coaching exam ---------- */
function rkExamOk(G,f){const L=rkLic(f);if(L>=5)return "执照已是最高级";const R=RK_LIC[L];if(f.lvl<R.lv)return `需要 Lv.${R.lv}`;if(R.title&&!rkTitled(G,f))return "必须拿过冠军";if(G.cash<R.fee)return "钱不够";return "";}
function rkExam(G,fid,done){const f=G.F[fid];if(!f||rkExamOk(G,f))return false;const L=rkLic(f)+1,R=RK_LIC[L-1];G.cash-=R.fee;f.ml=L;
  playScene([{n:"nar",t:`泰拳教练执照考场 等级${L} · 长桌后面坐着三位考官`},{n:"coach",t:L===1?`${f.name}，教别人跟自己打可不一样，你得看得出来，每个孩子怕的是什么`:`等级 ${L} 还有……连我自己，都还没考到这一级`},
    {n:fid,l:"casual",f:"happy",t:RK_EXAMLINE[L-1]},{n:"nar",t:`${f.name}考过了 · 教练执照等级${L} · 可指导后辈 ${L} 人`}],()=>{save();if(done)done();},{bg:"camp",look:"casual"});return true;}
const RK_EXAMLINE=["没想到这么快就当了别人的老师……以后，得把自己当前辈了吧","两个人……谁喜欢被夸，谁喜欢被骂，得好好记住","已经三个人了，后辈们开始不叫前辈，改叫老师了","四个人……教着教着，有时候会看到小时候的自己","已经是最高级了，总有一天，这些后辈会赢过我们吧"];

/* ---------- the card on Camp ▸ Branch ---------- */
function rkHTML(){if(!rkOn(G))return "";const L=rkList(G),cap=rkCap(G),R=roster(G),pick=UI.rkPick;
  const coaches=R.filter(f=>rkLic(f)>0);
  const row=k=>{const f=rkF(G,k);if(!f)return "";const m=k.mentor&&G.F[k.mentor],f5=(f.form||[]).slice(-5),up=f5.filter(x=>x==="W").length>=3,dn=f5.slice(-3).join("")==="LLL",loy=k.loy>=70?"高":k.loy>=35?"普通":"低";
    const top=ATTRS.slice().sort((x,y)=>f.a[y[0]]-f.a[x[0]]).slice(0,2).map(([a,n])=>`${n} ${Math.round(f.a[a]*2)/2}`).join(" · ");
    return `<div class="item nw rkrow"><div class="l"><button class="rkface" data-act="fighter" data-id="${f.id}" aria-label="${esc(f.name)}">${faceImg(f)}</button><div><div class="t"><button class="linkbtn" data-act="fighter" data-id="${f.id}">${esc(f.name)}</button> <span class="meta">Lv.${f.lvl}</span> ${dn?`<span class="pill sm red">⚠ 三连败</span>`:up?`<span class="pill sm gold">状态正好</span>`:""}${f.injury>0?` <span class="pill sm red">受伤</span>`:""}</div>
     <div class="meta">${(FSTYLE[fightStyle(f)]||"")} · 亮眼：${top} · 潜力 ${Math.round(f.potential)}</div>
     <div class="meta">${f.rec.w}-${f.rec.l} · ${f5.map(x=>x==="W"?'<b class="pos">▲</b>':'<b class="neg">▼</b>').join("")||"还没打过比赛"} · 忠诚 ${loy} · 招式：${(f.nlsk||[]).map(x=>x.name).join(", ")}</div>
     <div class="meta">指导：${m?`<b>${esc(m.name)}</b>`:`<span class="goldt">还没有</span>`}</div></div>
     </div><div class="brbtns"><button class="btn sm ${m?"":"gold"}" data-act="rkpick" data-v="${k.id}">${m?"更换指导":"选择指导"}</button></div></div>
     ${pick===k.id?`<div class="brcand">${coaches.length?coaches.map(f=>{const ld=rkLoad(G,f.id),full=ld>=rkLic(f)&&k.mentor!==f.id;return `<button class="btn sm ${k.mentor===f.id?"done":""}" data-act="rkset" data-v="${k.id}" data-k="${f.id}" ${full?"disabled":""}>${esc(f.name)} ${ld}/${rkLic(f)}</button>`;}).join(" "):`<p class="meta">还没有人持有教练执照 · 可在下方报考</p>`}${m?` <button class="btn sm ghost" data-act="rkset" data-v="${k.id}" data-k="">不设指导</button>`:""} <button class="btn sm ghost" data-act="rkrel" data-v="${k.id}">让她离开</button></div>`:""}`;};
  const lic=f=>{const Lv=rkLic(f),why=rkExamOk(G,f),nx=RK_LIC[Lv];return `<div class="kv-row"><span>${esc(f.name)} · ${Lv?`等级 ${Lv} · 指导 ${rkLoad(G,f.id)}/${Lv} · 疲劳 +${RK_FAT[Lv]}/人`:"还没有"}</span>${nx?`<button class="btn sm ${why?"":"gold"}" data-act="rkexam" data-v="${f.id}" ${why?"disabled":""}>${why||`报考 等级${Lv+1} ${fmt(nx.fee)}`}</button>`:""}</div>`;};
  return `<section class="px card cpane on rkpage"><h3>🥊 后辈 ${L.length}/${cap}</h3>
   <p class="meta">会自己练习和出赛 · 有指导就进步得快，也更想留下</p>
   ${L.length?L.map(row).join(""):`<p class="meta center">还没有后辈 · 等孩子来报名，或等分馆的府冠军</p>`}
   <details class="rklic"${UI.rkLicOpen?" open":""}><summary>教练执照（等级＝可指导的人数）</summary>${R.map(lic).join("")}</details></section>`;}
/* v1.91.475: the rookie card has its own place now — Camp ▸ People ▸ Rookies */

if(typeof ACT!=="undefined")Object.assign(ACT,{
 rkpick:d=>{UI.rkPick=UI.rkPick===d.v?null:d.v;render();},
 rkset:d=>{const k=rkList(G).find(x=>x.id===d.v);if(!k)return;if(d.k){const f=G.F[d.k];if(!f||rkLoad(G,f.id)>=rkLic(f)&&k.mentor!==f.id)return;k.mentor=f.id;toast(`${f.name}担任指导，对象：${rkName(k)} `);}else k.mentor=null;UI.rkPick=null;save();render();},
 rkrel:d=>{const k=rkList(G).find(x=>x.id===d.v);if(!k)return;rkLeave(G,k,"released");UI.rkPick=null;toast(`${rkName(k)}离开了拳馆`);save();render();},
 rkexam:d=>{UI.rkLicOpen=1;if(!rkExam(G,d.v,()=>render()))toast(rkExamOk(G,G.F[d.v])||"无法报考");}});

if(typeof REGION!=="undefined"&&!REGION.__rk){REGION.__rk=1;const w0=REGION.weekly;REGION.weekly=function(G){w0.call(this,G);try{rkWeekly(G);}catch(e){console.error(e);}};}

/* v1.91.567 (Man, 28 Dec: "make the journey fun, tricks on the map, mini-games on the way, as pretty as it can be"): the small pictures of the road — drawn in code on an art-pixel grid (RMK.pix outlines them),
   so the map, the pump, the road-side games and the travel book all speak the same way. RTi[name] = [width, height, paint] */
const RTb=(x,c,...L)=>{x.fillStyle=c;for(const q of L)x.fillRect(...q);},RTe=(x,c,a,b,r,s,t)=>{x.fillStyle=c;x.beginPath();x.ellipse(a,b,r,s==null?r:s,t||0,0,7);x.fill();},RTp=(x,c,...p)=>RMK.poly(x,c,...p);
const RTi={
/* what each province is loved for — stamped on the map when its belt is won */
st_chiangrai:[22,20,x=>{RTp(x,"#e9eef8",2,18,2,14,11,5,20,14,20,18);RTp(x,"#ffffff",4,14,11,2,18,14);RTb(x,"#fff",[10,0,2,5]);RTb(x,"#b9c6e2",[6,14,2,4],[14,14,2,4],[4,12,14,1]);RTb(x,"#6d7fae",[10,13,2,5]);}],
st_nan:[22,20,x=>{RTe(x,"#c9824e",7,9,5,6);RTe(x,"#e0a56e",15,10,5,6);RTb(x,"#2b1a2e",[3,2,8,3],[12,3,7,3],[2,4,2,6],[18,5,2,7]);RTb(x,"#fff",[5,8,2,2],[13,9,2,2]);RTb(x,"#a8283c",[8,12,2,1],[13,13,2,1],[1,15,10,4]);RTb(x,"#2f8a4f",[11,16,10,3]);RTb(x,"#ff5a8a",[10,1,2,2],[9,0,1,1],[12,0,1,1]);}],
st_lampang:[22,18,x=>{RTp(x,"#f4f1e6",2,5,20,5,16,15,6,15);RTb(x,"#d8d2c0",[7,15,8,2],[2,5,18,1]);RTb(x,"#e23b3b",[8,8,4,4],[7,7,2,2],[8,6,1,1]);RTb(x,"#1f2430",[11,7,3,3],[13,6,1,3]);RTb(x,"#f2b134",[6,8,1,1]);RTb(x,"#3f9a4a",[4,12,3,1],[14,12,3,1]);}],
st_uttaradit:[20,20,x=>{RTe(x,"#7d9a32",10,11,8,8);for(let i=0;i<6;i++)for(let j=0;j<5;j++)RTb(x,(i+j)%2?"#a7c247":"#5d7a22",[3+i*2.6,5+j*2.8,1,1]);RTe(x,"#f6d95a",11,12,3,5.5);RTb(x,"#ffefa0",[10,8,1,7]);RTb(x,"#6b4a2a",[9,0,2,4]);}],
st_udon:[22,18,x=>{for(const [a,b,r] of [[4,12,-.9],[18,12,.9],[7,9,-.5],[15,9,.5],[11,8,0]])RTe(x,r?"#e8558f":"#ff8fb8",a,b,3,6,r);RTe(x,"#ffd0e2",11,10,2,4);RTb(x,"#ffd34d",[10,12,2,2]);RTb(x,"#3f9a5a",[2,15,18,2]);}],
st_khonkaen:[24,20,x=>{RTe(x,"#5aa84a",11,13,7,4);RTp(x,"#5aa84a",15,12,17,3,20,3,20,12);RTb(x,"#5aa84a",[16,2,7,4],[6,15,3,4],[13,15,3,4]);RTp(x,"#5aa84a",5,11,0,16,6,16);RTb(x,"#8fd06a",[8,10,6,1],[17,2,4,1]);RTb(x,"#1a1026",[20,3,1,1]);RTb(x,"#3b7a34",[7,8,1,2],[10,7,1,2],[13,8,1,2]);}],
st_buriram:[22,20,x=>{RTp(x,"#9a6a4a",7,18,8,6,11,1,14,6,15,18);RTb(x,"#b9855e",[8,8,2,10],[9,5,1,3]);RTb(x,"#7a4e36",[1,13,5,5],[16,13,5,5],[2,11,3,2],[17,11,3,2],[7,9,8,1],[7,13,8,1]);RTb(x,"#3a2230",[10,14,3,4]);RTb(x,"#ffd34d",[10,0,2,1]);}],
st_ubon:[18,20,x=>{RTb(x,"#f0b43c",[6,6,6,12]);RTb(x,"#ffd97a",[7,6,1,12]);RTb(x,"#c8842a",[6,9,6,1],[6,13,6,1],[11,6,1,12]);RTb(x,"#e23b4e",[3,16,12,2]);RTe(x,"#ff8a2a",9,3.5,1.8,2.6);RTb(x,"#fff3b0",[8.6,3,1,2]);RTb(x,"#8ad0ff",[4,11,2,2],[12,11,2,2]);}],
st_lopburi:[20,18,x=>{RTe(x,"#8a6242",10,9,7,7);RTe(x,"#a87c56",3,9,2.4);RTe(x,"#a87c56",17,9,2.4);RTe(x,"#f0cba0",10,11,5,4.6);RTe(x,"#f0cba0",7.6,8,2.4);RTe(x,"#f0cba0",12.4,8,2.4);RTb(x,"#1a1026",[7,8,1,2],[12,8,1,2],[9,11,2,1],[7,13,6,1]);}],
st_suphan:[16,22,x=>{RTb(x,"#e9e2d0",[6,8,4,12]);RTb(x,"#fff8e6",[6,8,1,12]);RTb(x,"#e8892a",[3,5,10,4],[5,3,6,2]);RTb(x,"#8fd3ff",[4,6,8,1]);RTb(x,"#c8283c",[7,0,2,3]);RTb(x,"#b9b09a",[4,19,8,2]);}],
st_phetchaburi:[22,16,x=>{RTb(x,"#b9c3d0",[2,6,18,8]);RTb(x,"#e6edf4",[2,6,18,1]);RTb(x,"#e8a83a",[4,5,14,6]);RTb(x,"#ffd36a",[4,5,14,1]);RTb(x,"#8a4a1c",[6,6,2,1],[10,7,3,1],[15,6,2,1],[8,9,2,1],[13,9,2,1]);RTb(x,"#5aa84a",[9,2,1,3],[10,1,3,1]);}],
st_chanthaburi:[20,18,x=>{RTe(x,"#6a2350",10,11,7,6.5);RTe(x,"#8f3a6e",8,9,3,3);RTb(x,"#5aa84a",[5,3,10,2],[7,2,2,1],[11,2,2,1]);RTb(x,"#3b7a34",[9,0,2,3]);RTe(x,"#fff6f0",12,12,3,3);RTb(x,"#e0c8d4",[12,10,1,5],[10,12,4,1]);}],
st_chumphon:[20,18,x=>{RTb(x,"#f3ead8",[3,7,11,8],[14,9,3,1],[16,9,1,4],[14,12,3,1]);RTb(x,"#d8cbb0",[3,14,11,1],[1,16,15,1]);RTb(x,"#5a3420",[4,7,9,2]);RTb(x,"#cfc6e6",[6,2,1,3],[9,1,1,4],[7,1,1,1],[10,3,1,2]);RTb(x,"#c8283c",[6,11,4,1]);}],
st_surat:[22,16,x=>{RTe(x,"#f6f2ea",7,9,5.5,5.5);RTe(x,"#f6f2ea",15.5,10,5,5);RTe(x,"#f28a1c",7,9.4,3,3);RTe(x,"#f28a1c",15.5,10.4,2.8,2.8);RTb(x,"#ffc05a",[6,8,2,1],[15,9,2,1]);}],
st_nakhonsi:[20,22,x=>{RTe(x,"#f2efe6",10,14,6,5);RTp(x,"#f2efe6",6,11,10,4,14,11);RTb(x,"#cfc8b8",[3,18,14,2],[5,16,10,1]);RTb(x,"#f2b134",[9,0,2,7],[8,6,4,1]);RTb(x,"#fff",[7,11,1,4]);}],
st_songkhla:[22,20,x=>{RTe(x,"#d9a23a",12,4,2.6,3);RTb(x,"#8a5a1c",[13,2,3,7]);RTp(x,"#e6b24a",9,7,14,7,14,13,9,13);RTp(x,"#c98a2a",8,12,15,12,9,17,3,15);RTp(x,"#ffd36a",4,14,0,10,1,17,5,17);RTb(x,"#7f8a96",[6,16,14,3],[9,15,9,1]);}],
st_final:[22,20,x=>{RTb(x,"#f2b134",[5,2,12,8],[7,10,8,2],[9,12,4,3],[6,15,10,3]);RTb(x,"#ffe08a",[6,2,2,7]);RTb(x,"#c8842a",[2,3,3,1],[2,3,1,4],[3,7,2,1],[17,3,3,1],[19,3,1,4],[17,7,2,1]);RTb(x,"#e23b4e",[10,4,2,3]);}],
naga:[24,22,x=>{RTp(x,"#1f6a4a",4,20,4,10,9,3,16,3,20,9,20,20);RTb(x,"#2f9a64",[6,9,12,8],[8,5,8,3]);RTb(x,"#ffd34d",[7,10,3,2],[14,10,3,2],[11,0,2,4],[8,2,2,2],[14,2,2,2]);RTb(x,"#e23b4e",[8,10,1,2],[15,10,1,2],[11,17,1,4]);RTb(x,"#fff",[8,15,1,2],[15,15,1,2]);RTb(x,"#0f3a28",[8,14,8,1]);}],
/* the animals that hide on the map */
cr_elephant:[20,14,x=>{RTe(x,"#8b93a8",10,7,6,4.4);RTe(x,"#8b93a8",16,6,3.2);RTb(x,"#8b93a8",[5,9,2,4],[8,10,2,3],[12,10,2,3],[18,7,1,5]);RTe(x,"#aab2c4",14,6,1.8,2.6);RTb(x,"#1a1026",[17,5,1,1]);RTb(x,"#fff",[17,9,2,1]);}],
cr_catfish:[22,10,x=>{RTe(x,"#7f94ad",11,5,7.5,3);RTp(x,"#66799a",3,5,0,1,0,9);RTb(x,"#d8e2ee",[7,7,8,1]);RTb(x,"#1a1026",[16,4,1,1]);RTb(x,"#66799a",[18,6,3,1],[10,1,4,1]);}],
cr_rooster:[16,16,x=>{RTe(x,"#2a2430",8,9,4.4,3.6);RTp(x,"#fff",2,2,5,8,6,10,1,9);RTb(x,"#e8b23a",[10,3,3,6],[6,6,5,2]);RTb(x,"#e23b3b",[10,1,3,2],[13,5,1,2]);RTb(x,"#f2b134",[13,4,2,1],[7,12,1,3],[9,12,1,3]);RTb(x,"#1a1026",[12,4,1,1]);}],
cr_dino:[20,16,x=>{RTe(x,"#4f9e6a",9,10,5,3.4);RTb(x,"#4f9e6a",[12,3,3,6],[12,2,6,4],[6,12,2,3],[10,12,2,3]);RTp(x,"#4f9e6a",5,9,0,13,6,12);RTb(x,"#8fd6a0",[7,8,4,1]);RTb(x,"#1a1026",[16,3,1,1]);RTb(x,"#fff",[15,5,2,1]);}],
cr_cat:[16,14,x=>{RTe(x,"#7d8aa8",7,9,4.6,3.4);RTe(x,"#7d8aa8",11,5,3.4,3);RTp(x,"#7d8aa8",8,4,8,0,10,2);RTp(x,"#7d8aa8",12,2,14,0,14,4);RTb(x,"#7d8aa8",[1,4,1,5],[2,8,2,1],[5,11,1,2],[9,11,1,2]);RTb(x,"#8fe06a",[9,5,1,1],[12,5,1,1]);RTb(x,"#a9b4cc",[6,7,4,1]);}],
cr_buffalo:[22,14,x=>{RTe(x,"#4a4658",10,8,6.4,4);RTe(x,"#4a4658",17,7,3,2.8);RTb(x,"#4a4658",[5,11,2,2],[8,11,2,2],[12,11,2,2]);RTb(x,"#d8cfc0",[14,2,2,1],[13,3,1,2],[19,2,2,1],[20,3,1,2],[15,3,1,1],[18,3,1,1]);RTb(x,"#1a1026",[17,6,1,1]);RTb(x,"#8a8498",[18,8,2,1],[7,5,5,1]);}],
cr_monkey:[16,16,x=>{RTe(x,"#8a6242",7,10,3.6,4);RTe(x,"#8a6242",9,5,3.6);RTe(x,"#f0cba0",10,6,2.2);RTb(x,"#8a6242",[1,4,1,7],[2,3,2,1],[2,11,3,1],[5,13,2,2],[9,13,2,2]);RTb(x,"#1a1026",[9,5,1,1],[11,5,1,1]);RTb(x,"#ffd34d",[11,10,3,2]);}],
cr_mackerel:[18,10,x=>{RTe(x,"#8fc0d6",9,5,6,3);RTb(x,"#3a7a9a",[4,2,9,1],[5,3,1,1],[8,3,1,1],[11,3,1,1]);RTp(x,"#3a7a9a",3,5,0,1,0,9);RTb(x,"#f2f8fc",[6,6,6,1]);RTb(x,"#1a1026",[13,4,1,1]);RTb(x,"#ffd34d",[9,5,3,1]);}],
cr_whale:[24,16,x=>{RTe(x,"#3f5f86",11,10,9,4.4);RTp(x,"#3f5f86",3,9,0,4,5,6);RTb(x,"#d6e4f0",[11,12,8,2]);RTb(x,"#1a1026",[16,8,1,1]);RTb(x,"#bfe6ff",[13,1,1,4],[11,1,2,1],[14,1,2,1]);RTb(x,"#5f82aa",[8,6,6,1]);}],
cr_dolphin:[22,14,x=>{RTe(x,"#f29ab4",11,7,7,3.2,-.2);RTp(x,"#f29ab4",9,5,11,0,14,4);RTp(x,"#d97a98",4,9,0,6,1,12);RTb(x,"#ffd0dc",[9,9,6,1]);RTb(x,"#f29ab4",[18,5,3,1]);RTb(x,"#1a1026",[16,5,1,1]);}],
cr_dugong:[22,12,x=>{RTe(x,"#a39a8e",11,6,7.4,3.6);RTp(x,"#8b8276",4,6,0,2,0,10);RTb(x,"#c9c1b4",[8,8,7,1]);RTe(x,"#a39a8e",17,7,2.6);RTb(x,"#8b8276",[11,9,3,2]);RTb(x,"#1a1026",[17,5,1,1]);}],
cr_hornbill:[20,16,x=>{RTe(x,"#26222e",8,9,5,3.4);RTb(x,"#26222e",[1,9,4,2]);RTb(x,"#fff",[1,11,4,1],[6,10,3,2]);RTe(x,"#26222e",12,5,2.6);RTb(x,"#f2b134",[13,4,6,2],[12,1,4,2]);RTb(x,"#e8762a",[17,5,2,1]);RTb(x,"#fff",[11,4,1,1]);RTb(x,"#6a5a4a",[7,12,1,2],[9,12,1,2]);}],
/* things on the road */
it_coin:[14,14,x=>{RTe(x,"#c8842a",7,7,5.6);RTe(x,"#ffd34d",6.6,6.6,4.8);RTb(x,"#c8842a",[6,4,2,6]);RTb(x,"#fff3b0",[4,4,1,3]);}],
it_straw:[14,14,x=>{RTp(x,"#e23b3b",2,5,12,5,7,13);RTe(x,"#e23b3b",5,5,3);RTe(x,"#e23b3b",9,5,3);RTb(x,"#ffd9a0",[5,6,1,1],[8,6,1,1],[6,9,1,1],[10,6,1,1]);RTb(x,"#4fa84a",[4,1,6,2],[6,0,2,1]);}],
it_orange:[14,14,x=>{RTe(x,"#f28a1c",7,8,5.4);RTb(x,"#ffbe5a",[4,5,2,2]);RTb(x,"#4fa84a",[7,1,4,2]);RTb(x,"#6b4a2a",[6,2,1,2]);}],
it_chick:[16,14,x=>{RTb(x,"#d9b878",[1,6,14,1]);RTe(x,"#b8622a",8,6,5,4);RTb(x,"#e0893c",[5,3,5,1],[4,5,1,2]);RTb(x,"#8a3f18",[6,8,5,1],[10,4,1,3]);}],
it_rice:[14,16,x=>{RTb(x,"#c89a58",[2,5,10,9]);for(let i=0;i<5;i++)for(let j=0;j<4;j++)if((i+j)%2)RTb(x,"#9a6f38",[2+i*2,6+j*2,2,2]);RTb(x,"#e6c288",[1,3,12,2]);RTb(x,"#e23b4e",[5,0,4,1],[4,1,1,2],[9,1,1,2]);}],
it_banana:[16,14,x=>{RTp(x,"#ffd94d",2,3,5,3,8,8,14,8,13,11,7,12,3,8);RTb(x,"#e0a82a",[7,10,6,1]);RTb(x,"#6b4a2a",[2,1,2,2],[13,8,1,2]);}],
it_palm:[14,12,x=>{RTb(x,"#4fa84a",[1,6,12,5]);RTb(x,"#7cc86a",[1,6,12,1]);RTe(x,"#ffd34d",7,5,4.6,3);RTb(x,"#fff",[5,3,1,1],[8,3,1,1],[6,5,1,1],[9,5,1,1]);}],
it_coco:[14,14,x=>{RTe(x,"#5aa84a",7,8,5.6);RTe(x,"#7cc86a",5,6,2);RTb(x,"#fff",[4,3,6,2]);RTb(x,"#ff8a94",[8,0,1,4],[9,0,2,1]);}],
it_mango:[14,14,x=>{RTe(x,"#6a2350",7,8.4,5.2);RTe(x,"#8f3a6e",5,7,2);RTb(x,"#5aa84a",[4,2,6,2],[6,1,2,1]);}],
hz_rock:[20,14,x=>{RTp(x,"#6f6a7c",1,13,4,5,10,2,16,5,19,13);RTp(x,"#918ca0",5,6,10,3,12,7,7,9);RTb(x,"#55506a",[4,11,12,1]);}],
hz_cone:[14,16,x=>{RTp(x,"#e8622a",4,13,7,1,10,13);RTb(x,"#fff",[5,8,4,2],[6,5,2,1]);RTb(x,"#b8401c",[2,13,10,2]);}],
hz_puddle:[24,10,x=>{RTe(x,"#3f7ab8",12,5.5,10,3.6);RTe(x,"#6fb0e0",11,5,7,2);RTb(x,"#d6f0ff",[7,4,3,1],[14,5,2,1]);}],
hz_hole:[22,10,x=>{RTe(x,"#2a2630",11,5.5,9,3.4);RTe(x,"#141018",11,6,6.4,2.2);RTb(x,"#6a6470",[4,3,3,1],[14,2,4,1]);}],
/* food on the way, sixteen plates */
...(()=>{const O={},bowl=(k,soup,top,dot,rim)=>O["fd_"+k]=[22,16,x=>{RTe(x,rim||"#f4f1e6",11,7,9,4);RTe(x,soup,11,7,7.4,3);RTp(x,rim||"#f4f1e6",2,8,20,8,16,15,6,15);RTb(x,"#d8d2c0",[7,14,8,1]);RTb(x,"#3c6fd0",[4,10,14,1]);RTb(x,top,[6,5,4,2],[12,6,4,2],[9,7,3,1]);RTb(x,dot,[8,4,2,1],[13,4,2,1],[11,5,1,1]);}],
 plate=(k,m,top,dot)=>O["fd_"+k]=[24,14,x=>{RTe(x,"#e6edf4",12,9.5,10.4,3.6);RTe(x,"#fff",12,9,8.4,2.6);RTe(x,m,12,7,6.4,3.8);RTb(x,top,[8,4,4,2],[13,5,3,2]);RTb(x,dot,[10,3,2,1],[15,7,2,1],[7,7,2,1]);}];
 bowl("khaosoi","#e8892a","#ffd97a","#c8283c");bowl("ngiao","#b8301c","#f6f2ea","#4fa84a");bowl("boat","#5a3420","#f3e2c0","#4fa84a");bowl("khaochae","#dff3fb","#ffffff","#f29ab4","#8fb8e0");
 plate("saiua","#b8522a","#e07a3a","#4fa84a");plate("nong","#6fa84a","#8a4a2a","#f3ead8");plate("somtam","#e8d8a0","#e23b3b","#4fa84a");plate("larb","#a8683c","#7cc86a","#e23b3b");plate("padthai","#e8a04a","#f29a6a","#7cc86a");plate("khaoyam","#7fa8e8","#ffd34d","#4fa84a");plate("friedch","#c87a2a","#f0b24a","#8a4a1c");
 O.fd_gaiyang=[24,14,x=>{for(const y of [3,8]){RTb(x,"#d9b878",[1,y+1,22,1]);RTe(x,"#b8622a",12,y+1.5,7,2.4);RTb(x,"#e8953c",[7,y,8,1]);}}];O.fd_sticky=[18,18,x=>RTi.it_rice[2](x)];O.fd_mokaeng=[22,16,x=>RTi.st_phetchaburi[2](x)];
 O.fd_roti=[22,14,x=>{RTe(x,"#e0a24a",11,7.5,9,5);RTe(x,"#ffd58a",10,6.5,7,3.6);RTb(x,"#b8742a",[6,5,2,1],[12,8,3,1],[9,6,2,1]);RTb(x,"#fff8e0",[5,8,10,1],[7,9,6,1]);}];O.fd_chachak=[14,18,x=>{RTb(x,"#e6edf4",[3,4,8,12]);RTb(x,"#e8a05a",[4,6,6,9]);RTb(x,"#fff3dc",[4,4,6,2]);RTb(x,"#fff",[4,7,1,6]);}];return O;})(),
/* souvenirs on the shelf */
sv_n_umbrella:[20,20,x=>{RTp(x,"#e23b4e",1,10,10,2,19,10);RTp(x,"#ff8a94",6,8,10,3,12,9);RTb(x,"#ffd34d",[4,8,2,1],[14,8,2,1],[9,6,2,1]);RTb(x,"#8a5a34",[9,9,2,9]);RTb(x,"#6a3f20",[8,17,4,1]);}],
sv_n_jok:[18,18,x=>{RTb(x,"#7a1a3a",[2,2,14,14]);RTb(x,"#e23b4e",[2,9,14,5]);for(let i=0;i<4;i++)RTb(x,"#ffd34d",[3+i*3.5,10,2,1],[4+i*3.5,12,1,1]);RTb(x,"#a8405e",[2,2,14,2]);}],
sv_i_pillow:[22,18,x=>{RTp(x,"#3f6fb0",2,16,11,2,20,16);RTp(x,"#e23b4e",6,16,11,6,16,16);RTb(x,"#ffd34d",[10,9,2,1],[9,12,4,1]);RTb(x,"#2a4a80",[2,15,18,1]);}],
sv_i_praewa:[18,18,x=>{RTb(x,"#a8283c",[2,3,14,12]);for(let i=0;i<3;i++)for(let j=0;j<3;j++)RTb(x,(i+j)%2?"#ffd34d":"#7cc86a",[4+i*4,5+j*3,2,2]);RTb(x,"#d9546a",[2,3,14,1]);}],
sv_c_khon:[18,20,x=>{RTe(x,"#3f9a5a",9,12,6,6);RTp(x,"#f2b134",5,7,9,0,13,7);RTb(x,"#f2b134",[4,6,10,2]);RTb(x,"#fff",[6,10,2,2],[10,10,2,2],[7,15,4,2]);RTb(x,"#e23b4e",[7,14,4,1]);RTb(x,"#1a1026",[7,11,1,1],[11,11,1,1]);}],
sv_c_bencharong:[18,16,x=>{RTb(x,"#1f6a8a",[4,5,10,9]);RTb(x,"#ffd34d",[4,5,10,1],[4,13,10,1],[7,8,4,3]);RTb(x,"#e23b4e",[8,9,2,1]);RTb(x,"#ffd34d",[7,2,4,2],[8,1,2,1]);}],
sv_s_talung:[18,20,x=>{RTe(x,"#3a2018",9,5,3.4);RTb(x,"#3a2018",[6,8,6,8],[2,9,4,2],[12,7,4,2],[6,15,2,4],[10,15,2,4]);RTb(x,"#ffb04a",[8,4,1,1],[8,10,2,1],[8,12,2,1]);RTb(x,"#8a5a34",[15,3,1,14]);}],
sv_s_pearl:[20,16,x=>{for(const [a,b] of [[3,4],[4,8],[7,11],[10,12],[13,11],[16,8],[17,4]])RTe(x,"#f6f2fa",a,b,1.9);for(const [a,b] of [[3,3],[7,10],[13,10],[17,3]])RTb(x,"#fff",[a,b,1,1]);RTb(x,"#cfc0e0",[10,13,1,1],[4,9,1,1]);}],
sv_p_chiangrai:[16,18,x=>{RTb(x,"#2f6a3a",[3,3,10,13]);RTb(x,"#4f9a5a",[3,3,10,2]);RTb(x,"#f6ecd4",[5,8,6,5]);RTb(x,"#4fa84a",[7,9,2,3]);RTb(x,"#1f4a28",[3,15,10,1]);}],
sv_p_nan:[18,18,x=>{RTb(x,"#3a5aa8",[2,3,14,12]);for(let j=0;j<3;j++)for(let i=0;i<4;i++)RTb(x,j%2?"#fff":"#ffd34d",[3+i*3.4,5+j*3+(i%2),2,1]);}],
sv_p_uttaradit:[18,16,x=>{for(const [a,b] of [[5,8],[9,5],[13,8],[7,12],[11,12]])RTe(x,"#e6c97a",a,b,2.6);RTb(x,"#8a5a34",[8,1,2,3]);RTb(x,"#fff3c8",[4,7,1,1],[12,7,1,1]);}],
sv_p_udon:[18,18,x=>{RTb(x,"#5a2a7a",[2,3,14,12]);for(let i=0;i<5;i++)RTb(x,"#e8a0ff",[3+i*2.6,6+(i%2)*2,2,1],[3+i*2.6,11-(i%2)*2,2,1]);}],
sv_p_khonkaen:[20,14,x=>{for(const [a,b] of [[4,7],[8,6],[12,7],[16,6]])RTe(x,"#c8603a",a,b,2.6,3);RTb(x,"#8a3a1c",[6,6,1,2],[10,6,1,2],[14,6,1,2]);RTb(x,"#ffb08a",[3,5,1,1],[11,5,1,1]);}],
sv_p_buriram:[18,18,x=>{RTb(x,"#8a4a2a",[2,3,14,12]);RTb(x,"#d98a4a",[2,6,14,1],[2,10,14,1]);RTb(x,"#5a2a18",[2,13,14,2]);}],
sv_p_ubon:[18,20,x=>RTi.st_ubon[2](x)],sv_p_lopburi:[20,18,x=>RTi.st_lopburi[2](x)],sv_p_lampang:[22,18,x=>RTi.st_lampang[2](x)],sv_p_phetchaburi:[22,16,x=>RTi.st_phetchaburi[2](x)],sv_p_surat:[22,16,x=>RTi.st_surat[2](x)],sv_p_chumphon:[16,14,x=>RTi.it_banana[2](x)],
sv_p_suphan:[18,16,x=>{RTb(x,"#ffd97a",[3,4,12,8]);RTb(x,"#fff0b8",[3,4,12,2]);RTb(x,"#e23b4e",[6,3,1,1],[10,3,1,1],[8,5,1,1]);RTb(x,"#e6edf4",[2,12,14,2]);}],
sv_p_chanthaburi:[16,14,x=>{RTp(x,"#e23b6a",3,5,6,2,11,2,14,5,8,12);RTp(x,"#ff8ab0",6,5,8,3,10,5,8,9);RTb(x,"#fff",[5,3,1,1]);}],
sv_p_nakhonsi:[18,14,x=>{RTe(x,"#c9d2de",9,8,7,4);RTe(x,"#2a2a3a",9,7,5.4,2.6);RTb(x,"#e6edf4",[6,6,2,1],[10,7,2,1],[8,8,1,1]);}],
sv_p_songkhla:[18,16,x=>{RTe(x,"#f6dcae",6,6,4,3);RTe(x,"#f6dcae",12,8,4,3);RTe(x,"#f6dcae",7,11,4,3);RTb(x,"#e0b878",[5,6,2,1],[11,8,2,1],[6,11,2,1]);}],
ic_pump:[16,18,x=>{RTb(x,"#e23b4e",[2,2,9,14]);RTb(x,"#ff7a84",[2,2,2,14]);RTb(x,"#1a2a24",[4,4,5,4]);RTb(x,"#7dff9a",[5,5,3,1],[5,6,2,1]);RTb(x,"#8a8498",[1,15,11,2]);RTb(x,"#2a2436",[12,5,1,8],[13,4,1,2],[11,12,2,1]);RTb(x,"#f2c14e",[13,2,2,2]);}],
ic_book:[18,16,x=>{RTb(x,"#a8283c",[1,2,16,13]);RTb(x,"#f6ecd4",[2,3,6,10],[10,3,6,10]);RTb(x,"#d8c8a4",[3,5,4,1],[3,7,4,1],[3,9,3,1],[11,5,4,1],[11,7,3,1]);RTb(x,"#7a1a2a",[8,2,2,13]);RTb(x,"#ffd34d",[12,0,2,6]);}],
ic_cam:[18,14,x=>{RTb(x,"#2f2a44",[1,3,16,10],[5,1,5,2]);RTb(x,"#5a527a",[1,3,16,2]);RTe(x,"#c9d6ea",9,8,3.8);RTe(x,"#3a6fb0",9,8,2.6);RTb(x,"#fff",[8,6,1,1]);RTb(x,"#ffd34d",[14,5,2,1]);}],
ic_wheel:[20,20,x=>{RTe(x,"#8a7ad0",10,10,8.4);RTe(x,"#c9bfff",9,8,6.6);x.globalCompositeOperation="destination-out";RTe(x,"#000",10,10,5.8);x.globalCompositeOperation="source-over";RTb(x,"#8a7ad0",[3,9,14,3],[9,10,2,7]);RTe(x,"#e23b4e",10,10.5,2.6);RTb(x,"#ff97a1",[9,9,1,1]);}],
cloud:[34,16,x=>{RTe(x,"#fff",10,10,7,4);RTe(x,"#fff",17,7,7,5);RTe(x,"#fff",24,10,7,4);RTb(x,"#fff",[6,9,22,5]);RTb(x,"#d6e2f4",[6,13,22,1],[12,11,4,1],[21,11,5,1]);},0],
cloudw:[34,28,x=>{RTe(x,"#b6c0d2",10,10,7,4);RTe(x,"#b6c0d2",17,7,7,5);RTe(x,"#b6c0d2",24,10,7,4);RTb(x,"#b6c0d2",[6,9,22,5]);RTb(x,"#8e9ab2",[6,13,22,1],[12,11,4,1]);for(let i=0;i<6;i++)RTb(x,"#bfe0ff",[7+i*4,17+(i%3)*3,1,3]);},0],
ic_food:[18,16,x=>RTi.fd_khaosoi[2](x)],
ic_walk:[16,18,x=>{RTb(x,"#ffd9b5",[6,1,5,5]);RTb(x,"#4a2a20",[5,0,6,2],[5,2,1,3]);RTb(x,"#e23b4e",[5,6,6,6]);RTb(x,"#ffd9b5",[3,7,2,4],[11,7,2,3]);RTb(x,"#2f3a6a",[5,12,2,4],[9,12,2,3],[10,14,2,2]);RTb(x,"#fff",[4,16,3,1],[11,15,2,1]);}],
ic_bed:[20,14,x=>{RTb(x,"#8a5a34",[1,2,2,11],[17,6,2,7]);RTb(x,"#e6edf4",[3,6,5,3]);RTb(x,"#4a7de0",[8,6,9,4]);RTb(x,"#8fc0ff",[8,6,9,1]);RTb(x,"#8a5a34",[3,10,14,2]);RTb(x,"#cfc6e6",[10,1,3,1],[11,2,1,1],[10,3,3,1]);}],
ic_bag:[16,16,x=>{RTb(x,"#e8558f",[2,5,12,10]);RTb(x,"#ff9ac0",[2,5,12,2]);RTb(x,"#7a2450",[5,2,1,3],[10,2,1,3],[6,1,4,1]);RTb(x,"#ffd34d",[7,9,2,3]);}],
ic_ring:[20,16,x=>{RTb(x,"#8a7ad0",[1,11,18,3]);RTb(x,"#e23b4e",[1,3,2,9]);RTb(x,"#4a7de0",[17,3,2,9]);RTb(x,"#fff",[3,4,14,1],[3,7,14,1]);RTb(x,"#e23b4e",[3,9,14,1]);RTb(x,"#cabfff",[3,11,14,1]);}],
ic_heart:[14,12,x=>{RTb(x,"#ff5a8a",[2,1,4,2],[8,1,4,2],[1,2,12,4],[2,6,10,2],[4,8,6,1],[5,9,4,1],[6,10,2,1]);RTb(x,"#ffc2dc",[3,2,2,2]);}],
ic_glove:[16,16,x=>{RTb(x,"#e23b4e",[3,2,9,8],[2,4,11,5],[12,5,2,4]);RTb(x,"#ff8a94",[4,3,4,1],[3,4,1,3]);RTb(x,"#fff",[4,10,8,2]);RTb(x,"#a8283c",[4,12,8,2]);}],
ic_team:[20,16,x=>{for(const [a,c] of [[4,"#e23b4e"],[10,"#4a7de0"],[16,"#3f9a5a"]]){RTb(x,"#ffd9b5",[a-2,3,4,4]);RTb(x,"#4a2a20",[a-2,2,4,2]);RTb(x,c,[a-3,7,6,6]);}}],
ic_wai:[16,18,x=>{RTb(x,"#ffd9b5",[6,1,5,5]);RTb(x,"#2a1a20",[5,0,6,2]);RTb(x,"#f2b134",[5,2,7,1]);RTb(x,"#e23b4e",[4,7,9,6]);RTb(x,"#ffd9b5",[7,6,3,4]);RTb(x,"#c8283c",[3,13,11,3]);}],
ic_leaf:[14,14,x=>{RTb(x,"#8a8498",[1,6,9,2],[3,4,1,6],[2,5,1,4],[4,3,1,8]);}]};
const RTsrc={},rtI=k=>{const q=RTi[k];return q?RMK.pix("rt_"+k,q[0],q[1],q[2],q[3]===0?false:undefined):null;},rtSrc=k=>RTsrc[k]||(RTsrc[k]=(c=>c?c.toDataURL():"")(rtI(k)));
/* s = how many screen pixels one art pixel takes */
const rtImg=(k,s,c)=>{const q=RTi[k];return q?`<img class="rti ${c||""}" src="${rtSrc(k)}" alt="" width="${q[0]*(s||2)}" height="${q[1]*(s||2)}">`:"";};

/* v1.91.567 (Man, 28 Dec: "while the car drives they talk, at random, hardly ever the same"): what is said in the car. One entry = one short exchange; it plays only when everybody in it is on board,
   r = only on the way to that region, tm = time of day, wet = rain, lo = long roads, car = no camp car. The trip remembers what was said (R.rdSaid) and starts again only when the list has run out. */
const RT_TALK=[
{i:"song",L:[["mali","ใครมีเพลงขอไหมคะ~ มะลิคุมวิทยุเอง"],["fah","เพลงร็อก! ดังๆ!"],["mali","งั้นมะลิเปิดเพลงช้านะคะ~"]]},
{i:"nap",L:[["kati","ริน หลับแล้วเหรอ"],["rin","ไม่ได้หลับค่ะ กำลังประมวลผลแบบปิดตา"],["kati","แต่น้ำลายไหลนะ"],["rin","…ข้อมูลรั่วค่ะ"]]},
{i:"bet",L:[["fah","พนันกันไหม ใครเห็นวัวก่อนชนะ"],["ploy","ข้างขวา สามตัว"],["fah","ยังไม่ได้เริ่มเลย!"]]},
{i:"window",L:[["mali","ลมเย็นดีจัง~ มะลิขอยื่นมือออกไปนะคะ"],["coach","เอามือเข้ามา! มือนักมวยแพงนะ"]]},
{i:"snack",L:[["kati","ถุงนี้ใครกินไปครึ่งนึง"],["ploy","ลมพัด"],["kati","พลอย มีเศษติดปากอยู่นะ"],["ploy","…ลมแรง"]]},
{i:"map",L:[["kati","หนูดูแผนที่ให้ค่ะ! ตรงไปอีกหน่อยแล้วเลี้ยว"],["rin","ถือกลับหัวอยู่ค่ะ"]]},
{i:"dream",L:[["fah","เมื่อคืนฟ้าฝันว่าชกกับยักษ์"],["mali","ชนะไหมคะ~"],["fah","ยักษ์ขอลายเซ็น!"]]},
{i:"quiet",L:[["ploy","ชอบเวลาอยู่บนรถนะ"],["ploy","ไม่มีใครถามว่าซ้อมหรือยัง"],["coach","ซ้อมหรือยัง"]]},
{i:"shoe",L:[["mali","ใครถอดรองเท้าคะ…"],["coach","ไม่ใช่ครู"],["mali","มะลิยังไม่ได้บอกเลยค่ะว่าใคร~"]]},
{i:"count",L:[["rin","ผ่านร้านกาแฟมาสิบเอ็ดร้านแล้วค่ะ"],["kati","นับทำไมเหรอ"],["rin","รอผู้จัดการเข้าใจความหมายค่ะ"]]},
{i:"nick",L:[["fah","ตั้งฉายาให้รถคันนี้ดีกว่า ชื่อ พยัคฆ์สายฟ้า"],["mali","มะลิเรียกมันว่าน้องถั่วเขียวมาตลอดเลยค่ะ~"],["fah","…พยัคฆ์ถั่วเขียว"]]},
{i:"phone",L:[["kati","แบตหนูเหลือสองเปอร์เซ็นต์"],["fah","ถ่ายรูปท้องฟ้าไปกี่รูป"],["kati","แค่ร้อยเดียวเอง"]]},
{i:"fear",L:[["mali","ก่อนขึ้นชก ทุกคนกลัวไหมคะ"],["ploy","กลัวทุกครั้ง"],["mali","พลอยเนี่ยนะคะ!"],["ploy","แค่เดินขึ้นไปทั้งที่กลัว"]]},
{i:"tattoo",L:[["kati","ฟ้า สักอันนี้เจ็บไหม"],["fah","ไม่เจ็บสักนิด!"],["fah","…ร้องไปสองรอบ"]]},
{i:"cook",L:[["fah","ถ้าไม่ได้ชกมวย ทุกคนจะทำอะไร"],["rin","นักสืบค่ะ"],["mali","ร้านดอกไม้ค่ะ~"],["fah","ฟ้าจะเป็นลูกค้าประจำทั้งสองร้านเอง"]]},
{i:"sleepy",L:[["rin","ผู้จัดการกะพริบตาช้าลงสี่สิบเปอร์เซ็นต์ค่ะ"],["mali","มะลิเล่าเรื่องตลกให้ฟังนะคะ~"],["mali","…ลืมตอนจบไปแล้วค่ะ"]]},
{i:"hum",L:[["coach","เงียบๆ หน่อย ครูจะงีบ"],["kati","ครูกรนดังกว่าเครื่องยนต์อีกค่ะ"]]},
{i:"rank",L:[["fah","จัดอันดับคนกินเก่งสุดในค่าย"],["kati","ฟ้าที่หนึ่ง"],["ploy","ฟ้าที่หนึ่ง"],["fah","ทำไมไม่มีใครเถียงเลย!"]]},
{i:"glove",L:[["mali","พลอยคะ ถุงมือพลอยหอมจัง"],["ploy","ใส่ใบเตยไว้ข้างใน"],["mali","น่ารักอะ~"],["ploy","…ห้ามบอกใคร"]]},
{i:"plan",L:[["rin","คู่ชกวันนี้ถนัดขวา การ์ดตกหลังเตะค่ะ"],["fah","ก็แค่ต่อยหน้าให้โดน"],["rin","…สรุปได้กระชับดีค่ะ"]]},
{i:"truck",L:[["kati","ท้ายสิบล้อคันหน้าเขียนว่า เบรกแล้วแต่หัวใจไม่หยุด"],["mali","โรแมนติกจัง~"],["rin","แปลว่าเบรกไม่ดีค่ะ เว้นระยะไว้"]]},
{i:"letter",L:[["ploy","เมื่อเช้ามีเด็กมาขอลายเซ็นหน้าค่าย"],["kati","ดีใจไหม"],["ploy","เซ็นผิดชื่อตัวเอง"]]},
{i:"weight",L:[["coach","พรุ่งนี้ชั่งน้ำหนัก ใครซ่อนขนมไว้ส่งมา"],["fah","ไม่มี!"],["kati","ไม่มีค่ะ"],["coach","แล้วเสียงถุงกรอบแกรบเมื่อกี้คืออะไร"]]},
{i:"n_curve",r:"north",L:[["mali","โค้งอีกแล้วเหรอคะ… มะลิขอหลับตานะ"],["fah","โค้งนี้สนุก! เอาอีก!"],["rin","มีอีกสี่สิบสองโค้งค่ะ"]]},
{i:"n_fog",r:"north",L:[["kati","หมอกหนาจังค่ะ เหมือนขับอยู่ในก้อนเมฆเลย"],["ploy","อ้าปากสิ ชิมดู"],["kati","…จืด"]]},
{i:"n_khao",r:"north",L:[["fah","กลิ่นข้าวซอยมาแล้ว!"],["rin","ร้านที่ใกล้ที่สุดอยู่อีกเก้ากิโลค่ะ"],["fah","จมูกฟ้าแม่นกว่าแผนที่!"]]},
{i:"n_cold",r:"north",L:[["ploy","หนาวไหม"],["mali","นิดหน่อยค่ะ"],["ploy","เอาผ้าพันคอไป …ไม่ต้องคืน"]]},
{i:"i_field",r:"isan",L:[["kati","ฟ้ากว้างจัง เห็นเมฆทั้งก้อนเลยค่ะ"],["mali","ก้อนนั้นเหมือนนวมเลยค่ะ~"],["fah","เหมือนไก่ย่างต่างหาก"]]},
{i:"i_som",r:"isan",L:[["fah","คืนนี้ฟ้าจะกินส้มตำเผ็ดสิบเม็ด"],["coach","พรุ่งนี้ชก วันนี้เอาแค่สองเม็ด"],["fah","…สี่"],["coach","สองครึ่ง"]]},
{i:"i_buff",r:"isan",L:[["rin","ควายข้างทางมองเราอยู่ค่ะ"],["kati","มันแข็งแรงจัง อยากชวนมาค่าย"],["rin","รุ่นน้ำหนักเกินไปเก้าร้อยกิโลค่ะ"]]},
{i:"i_mor",r:"isan",L:[["mali","ได้ยินเสียงแคนไหมคะ~"],["kati","ขยับตามอัตโนมัติเลย"],["ploy","อย่าเซิ้งในรถ รถโยก"]]},
{i:"c_mon",r:"central",L:[["kati","ลิงตัวนั้นหยิบแว่นใครไป!"],["rin","ของฉันค่ะ"],["rin","…เข้ากับมันดีนะคะ"]]},
{i:"c_boat",r:"central",L:[["mali","ก๋วยเตี๋ยวเรือชามเล็กนิดเดียว กินได้กี่ชามคะ"],["ploy","สิบสอง"],["fah","ฟ้าสิบสาม!"],["ploy","สิบสี่"]]},
{i:"c_rice",r:"central",L:[["rin","นาข้าวแถวนี้เรียงตรงมาก สบายใจค่ะ"],["fah","มีหุ่นไล่กาใส่นวมด้วย"],["rin","การ์ดเขาแน่นกว่าฟ้าค่ะ"]]},
{i:"s_sea",r:"south",L:[["mali","ทะเลค่ะ! มะลิเห็นทะเลก่อน!"],["ploy","นั่นหลังคาสังกะสี"],["mali","…สวยเหมือนทะเลเลยค่ะ"]]},
{i:"s_roti",r:"south",L:[["fah","ใต้ต้องโรตี! แผ่นเท่าหน้า!"],["kati","แล้วก็ชาชักยืดๆ ค่ะ"],["coach","คนเทชาแขนแข็งแรงดี น่าให้มาล่อเป้า"]]},
{i:"s_rain",r:"south",L:[["rin","ฝนตกสามนาที หยุดหนึ่งนาที แล้วตกอีกค่ะ"],["kati","เหมือนซ้อมยกเลยค่ะ"],["fah","ใครเป็นคนกดระฆังอยู่ข้างบน"]]},
{i:"s_boat",r:"south",L:[["ploy","เรือประมงเปิดไฟเขียวเต็มทะเลเลย"],["mali","เขาล่อหมึกกันค่ะ~"],["ploy","…แล้วทำไมเราเดินตามไฟสีแดงกันทุกคน"]]},
{i:"w_rain",wet:1,L:[["mali","ฝนตกแล้ว~ มะลิชอบเสียงบนหลังคาจัง"],["ploy","ขับช้าๆ ก็ได้นะ ไม่รีบ"]]},
{i:"w_leak",wet:1,L:[["fah","น้ำหยดใส่หัวฟ้า!"],["rin","ย้ายไปทางซ้ายสิบสองเซนติเมตรค่ะ"],["fah","…หายจริงด้วย"]]},
{i:"d_dusk",tm:"dusk",L:[["kati","ฟ้าเป็นสีส้มแล้ว ทุกคนดูสิคะ"],["fah","เรียกฟ้าเหรอ"],["kati","ฟ้าบนฟ้าค่ะ!"]]},
{i:"d_star",tm:"night",L:[["mali","ดาวเยอะจังเลยค่ะ นับไม่หมด"],["rin","สองร้อยสิบเจ็ดดวงค่ะ เฉพาะหน้าต่างฝั่งนี้"],["mali","งั้นมะลินับอีกฝั่งนะคะ~"]]},
{i:"d_ghost",tm:"night",L:[["fah","ริมทางเมื่อกี้มีผู้หญิงยืนโบกรถ"],["kati","อย่าพูด! หนูไม่ฟัง!"],["ploy","ป้ายร้านหมูกระทะ"]]},
{i:"d_late",tm:"night",L:[["coach","ทุกคนหลับกันหมดแล้ว"],["coach","ขับดีๆ นะผู้จัดการ ในรถนี้มีแชมป์ทั้งคัน"]]},
{i:"l_long",lo:1,L:[["kati","ถึงหรือยังคะ"],["rin","ถามมาแปดรอบแล้วค่ะ คำตอบเดิม"],["kati","งั้นอีกสิบนาทีหนูถามใหม่"]]},
{i:"l_game",lo:1,L:[["mali","เล่นต่อคำกันค่ะ~ มวยไทย"],["fah","ไทยแลนด์!"],["ploy","แลนด์…สไลด์"],["fah","ใครสอนให้เล่นแบบนี้!"]]},
{i:"l_sit",lo:1,L:[["coach","จอดยืดขากันหน่อย นั่งนานสะโพกตึง เตะไม่ขึ้น"],["fah","ครูนั่นแหละลุกไม่ขึ้น"]]},
{i:"bus",car:"none",L:[["kati","คนข้างๆ ขอถ่ายรูปกับพลอยค่ะ"],["ploy","บอกว่าหลับอยู่"],["kati","พลอยพูดอยู่นะ"]]},
];

/* v1.91.566 (Man 28 Dec: "tap the truck → a pixel map of Thailand with the places to choose → confirm the fuel → choose who comes, a better layout → go"):
   the way out of the gate in four screens. The map is painted from public-domain province borders (Natural Earth); a/rmap.webp is 195×333 drawn at whole
   pixels, a/rmap_lk_* darkens a region that is still closed, a/rmap_ol_* lights the one being looked at.
   Screens keep the old modal names (rgtravel = map + confirm, rgplan = who comes), so the guide, the stats and the back button still know where they are.
   Nothing about cost, seats, booking or opponents changes here. */
const RM_PIN={ /* x,y on the 195×333 map (nudged apart so a thumb can hit each one) · side the name sits on */
 chiangrai:[64,21,"l"],nan:[85,45,"r"],lampang:[61,62,"r"],uttaradit:[74,83,"r"],
 udon:[126,73,"r"],khonkaen:[122,98,"r"],buriram:[133,131,"b"],ubon:[167,119,"b"],
 lopburi:[86,121,"l"],suphan:[61,138,"l"],phetchaburi:[62,168,"l"],chanthaburi:[112,177,"r"],
 chumphon:[50,221,"r"],surat:[55,246,"r"],nakhonsi:[67,268,"r"],songkhla:[82,294,"r"]};
const RM_CAMP=[44,42],RM_FIN={north:[35,66,"b"],isan:[107,128,"t"],central:[85,146,"b"],south:[29,279,"b"]};
const RM_VAN=[["....kkkkkkkkk...",".kkggggggggggkk.","kggwwgwwgwwgbbk.","kggwwgwwgwwgbbbk","kggggggggggggggk","kyggggggggggggyk","kkkddkkkkkkddkkk","..kdwk....kdwk..","...kk......kk..."],{k:"#1c1230",g:"#2f8a4f",w:"#dff3ff",b:"#8fd3ff",y:"#ffd65a",d:"#3a3550"}];
let RM_VANU=null;const rmVan=()=>RM_VANU=RM_VANU||pxIcon(RM_VAN[0],RM_VAN[1]);
const rmFuelBand={cheap:"便宜",mid:"普通",high:"贵"};
/* before the first belt every region can still be the first one, even when one was picked on the old page */
function rmFree(G){const R=G.region;return REGION.regPick(G)||(!!R.first&&rgEd(G)===1&&!REGION.beltTotal(G)&&!Object.keys(R.arrived||{}).length&&!R.trip);}
/* who comes by default: the girl with a story there first, then the closest, as many as the car seats */
function rmParty(G,dest){const max=roadSeats(G),cand=roster(G).filter(f=>!f.injury||f.injury<3);
  if(!UI.rgParty){const pr=REGION.pairDue(G,dest);UI.rgParty=[...cand].sort((a,b)=>(b.id===pr)-(a.id===pr)||(b.bond||0)-(a.bond||0)).map(f=>f.id).slice(0,max);}
  UI.rgParty=UI.rgParty.filter(id=>cand.some(f=>f.id===id)).slice(0,max);return cand;}
function rmLeg(a,b){const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,k=Math.min(16,L*.16);return `M${a[0]} ${a[1]} Q${(mx+dy/L*k).toFixed(1)} ${(my-dx/L*k).toFixed(1)} ${b[0]} ${b[1]}`;}
let RM_LAST="";
Object.assign(REGION,{
  travelHTML(G){this.css();const R=G.region,T=R.trip,wk=this.tripWeek(G),free=rmFree(G);
    if(UI.rgSel&&!RM_PIN[UI.rgSel])UI.rgSel=null;const sel=T?T.dest:UI.rgSel,sr=sel?ROAD_DEST[sel].r:null,key="m:"+(sel||""),fresh=RM_LAST!==key;RM_LAST=key;
    const open=r=>free||this.regOpen(G,r),at=(x,y)=>`left:${(x/195*100).toFixed(2)}%;top:${(y/333*100).toFixed(2)}%`;
    const pins=RG_ORDER.map(r=>{const C=RG[r],B=(R.belts||{})[r]||{},op=open(r);return C.prov.map(p=>{const D=ROAD_DEST[p],P=RM_PIN[p];if(!D||!P)return "";const got=!!B[p],ep=op&&typeof epDueAt==="function"?epDueAt(G,p):null;
      return `<button class="rm-pin s-${P[2]}${got?" got":""}${op?"":" lock"}${sel===p?" on":""}${ep?" due":""}" style="${at(P[0],P[1])};--rc:${C.col}" data-act="rgmpin" data-v="${p}" data-r="${r}" aria-label="${esc(D.name)}${got?" 已拿腰带":""}"><i>${rgPx(!op?"lock":got?"belt":"vs")}</i><span>${esc(p==="ubon"?"乌汶":D.name)}</span>${ep?`<em>${rgPx("mail")}</em>`:""}</button>`;}).join("")
      +(()=>{const F=RM_FIN[r],c=(R.champ||{})[r]||{},hot=op&&this.beltCount(G,r)>=4&&c.state!=="won"&&c.state!=="locked",blink=c.state==="letter"||(c.state==="series"&&c.visit==="due"),won=c.state==="won",cid=this.champId[r]||RG_CID0[r],im=G.F[cid]&&REGIONAL_IDS.includes(cid)?faceSrc(cid,"happy"):`${ASSET}${RG_CID0[r]}_happy_face.webp`;
        return `<button class="rm-pin fin s-${F[2]}${hot?" ready":""}${hot&&blink?" hot":""}${won?" won":""}${op?"":" lock"}" style="${at(F[0],F[1])};--rc:${C.col}" data-act="rgmfin" data-v="${r}" data-r="${r}" aria-label="冠军 ${esc(C.name)}"><i><img src="${im}" alt=""></i><span>${esc(C.champ)}</span></button>`;})();}).join("");
    const shades=RG_ORDER.filter(r=>!open(r)).map(r=>`<img class="rm-ly" src="${ASSET}rmap_lk_${r}.webp" alt="">`).join("")+(sr?`<img class="rm-ly rm-ol" src="${ASSET}rmap_ol_${sr}.webp" alt="">`:"");
    const sp=sel?RM_PIN[sel]:null,route=sp?`<svg class="rm-rt" viewBox="0 0 195 333" aria-hidden="true"><path class="b" d="${rmLeg(RM_CAMP,sp)}"/><path class="f" d="${rmLeg(RM_CAMP,sp)}"/></svg>`:"";
    const car=roadCarKey(G),ft=roadFuelOf(car),fp=roadFuel(G,gameWeek(G),ft),fb=roadFuelBand(fp,ft),belts=this.beltTotal(G);
    const say=T?"行程已预约":!wk?"今年没有空周了":free?"点第一个想去的府":this.regAll(G)?"点想去的府":`拿到2条腰带后开放其余3个地区`;
    return `<div class="rm${sel?" has":""}"><div class="rm-view"><div class="rm-map" style="--sh:${sp?Math.max(0,(sp[1]-92)/333*100).toFixed(1):0}%"><img class="rm-base" alt="泰国地图" src="${ASSET}rmap.webp">${shades}${route}
        <div class="rm-camp" style="${at(RM_CAMP[0],RM_CAMP[1])}"><i>${rmVan()}</i><span>我们拳馆</span></div>${pins}
        <div class="rm-top"><h2>去哪里？</h2><p>${say}</p><b>${rgPx("belt")}${belts}/16</b></div>
        <div class="rm-info">${car==="none"?`<span>${esc(roadCarName(car))}</span><small>按人头买票</small>`:`<small>${esc(ROAD_FUELS[ft].n)}</small><b class="${fb}">฿${fp.toFixed(2)} <u>${rmFuelBand[fb]}</u></b>`}<small>拳馆资金</small><b>${fmt(G.cash)}</b></div></div></div>
      ${T?this.rmBooked(G,T):sel?this.rmConfirm(G,sel,wk,free,fresh):""}${G.devTravel&&!sel?`<div class="rm-dev">${this.travelDevHTML(G)}</div>`:""}</div>`;},
  rmHead(dest){const D=ROAD_DEST[dest],C=RG[D.r],bg=dest==="chanthaburi"?"bg_region_east":`bg_ring_${dest}`;return `<div class="rm-ph" style="--rc:${C.col};background-image:url(${ASSET}${bg}.webp)"><small>${esc(C.name)}</small><h3>${esc(D.name)}</h3></div>`;},
  rmBooked(G,T){const f=G.F[T.fid],o=G.F[T.opp];return `<section class="rm-sheet" style="--rc:${RG[ROAD_DEST[T.dest].r].col}">${this.rmHead(T.dest)}<div class="rm-bd"><p class="rm-l"><b>第${T.wk}周</b> · ${f?esc(f.name):""} 对 ${o?esc(o.name):""}</p><p class="meta">到那周点结束，车就出发</p></div>
      <div class="rm-ft"><button class="btn" data-act="rgcancel">取消并退款</button><button class="btn primary" data-act="closeModal">关闭</button></div></section>`;},
  /* screen 3: one province, one bill, yes or no */
  rmConfirm(G,dest,wk,free,fresh){const D=ROAD_DEST[dest],C=RG[D.r],R=G.region,got=!!((R.belts||{})[D.r]||{})[dest],ep=typeof epDueAt==="function"?epDueAt(G,dest):null;rmParty(G,dest);
    /* who would like to come along for this chapter (was on the old list, v1.91.543) */
    const way=ep&&typeof EP_WAYS!=="undefined"?(EP_WAYS[ep.id]||[]).find(x=>x.need&&x.need!==epCid(D.r)&&rgIn(G,x.need)):null,nm=way?(G.F[way.need]?G.F[way.need].name:EP_HINT[way.need]||""):"";
    const abs=this.base(G)+(wk||G.week),P=roadPlan(G,dest,null,abs),bus=P.car==="none",W=RG_PSP[dest],n=this.beltTotal(G),poor=G.cash<Math.max(0,P.fuel+P.toll);
    const facts=[[`${D.km}`,"公里"],[P.nights||"1天",P.nights?"晚住宿":"当天往返"],[`+${P.fat}`,"疲劳"]];
    return `<section class="rm-sheet${fresh?" in":""}" style="--rc:${C.col}">${this.rmHead(dest)}<div class="rm-bd">
      <div class="rm-op"><i style="background-image:url(${ASSET}rgp_${dest}_sheet.webp)"></i><span>${got?`<b>当地擂台赛</b><small>腰带已到手 · 来玩一趟，连打3场</small>`:`<b>${esc(this.oppName(G,dest))}</b><small>府冠军 Lv.${rgBeltLv(G,n)}${W?` · 擅长${WNAME[W[1]]}`:""}</small>`}${ep?`<small class="rm-ep">${rgPx("mail")}有${esc(C.champ)}的故事在等你</small>`:""}${nm?`<small>${esc(nm)+"应该也想去"}</small>`:""}</span></div>
      <div class="rm-fa">${facts.map(x=>`<span><b>${x[0]}</b><small>${x[1]}</small></span>`).join("")}</div>
      <div class="rm-oil"><span>${bus?"大巴票（往返）":P.ft==="ev"?"充电费（往返）":"油费（往返）"}<small>${bus?"每人":`${Math.round(P.litres)} ${P.unit||"升"} × ฿${P.price.toFixed(2)}${P.toll?` · 过路费 ${fmt(P.toll)}`:""}`}</small></span><b>${fmt(bus?Math.round(P.bus/Math.max(1,P.onBus)):P.fuel)}</b></div>
      <p class="meta">${free?`从${esc(C.name)}开始 · 拿到2条腰带后开放其余3个地区`:"餐费和住宿在下一页按人数计算"}</p></div>
      <div class="rm-ft"><button class="btn" data-act="rgmback">◂ 重选</button><button class="btn primary" data-act="rgmok" data-v="${dest}" ${wk&&!poor?"":"disabled"}>${!wk?"没有空周":poor?"钱不够":"确定，去这里 ▸"}</button></div></section>`;},
  /* screen 4: everyone on one page — tap a card to bring her along, the glove picks who fights */
  planHTML(dest){this.css();const D=ROAD_DEST[dest],C=RG[D.r],R=G.region,wk=this.tripWeek(G);if(!wk)return `<div class="rm-pl"><h2>${esc(D.name)}</h2><p>今年没有可以出行的空周了</p></div>`;
    const cand=rmParty(G,dest),max=roadSeats(G),RD=this.riders(G,wk),got=!!((R.belts||{})[D.r]||{})[dest],pr=this.pairDue(G,dest),coach=roadCoachAvail(G),cin=roadCoachIn(G),bus=roadCarKey(G)==="none";
    const go=RD.filter(f=>UI.rgParty.includes(f.id));if(!UI.rgFid||!go.some(f=>f.id===UI.rgFid)){const b=[...go].sort((a,b)=>(b.lvl||1)-(a.lvl||1)||(a.fatigue||0)-(b.fatigue||0))[0];UI.rgFid=b?b.id:null;}
    const me=UI.rgFid&&G.F[UI.rgFid],now=wk===G.week,abs=this.base(G)+wk,P=roadPlan(G,dest,null,abs),poor=G.cash<P.total,W=RG_PSP[dest],lv=rgBeltLv(G,this.beltTotal(G));
    const line=(k,v)=>v?`<div class="kv-row"><span>${k}</span><b class="num">${fmt(v)}</b></div>`:"";
    const card=f=>{const on=UI.rgParty.includes(f.id),full=!on&&UI.rgParty.length>=max,fit=RD.some(x=>x.id===f.id),ft=f.id===UI.rgFid,fg=Math.round(f.fatigue||0);
      return `<div class="rmc${on?" on":""}${ft?" ft":""}${full?" full":""}" style="--fc:${f.color||"#d9a21b"}"><button class="rmc-m" data-act="rgparty" data-v="${f.id}" aria-pressed="${on}" ${full?"disabled":""}>${faceImg(f)}<b>${esc(f.name)}</b><small>${fit?`Lv.${f.lvl||1} · <u class="${fg>=60?"bad":fg>=35?"mid":""}">疲劳 ${fg}</u>`:f.injury?`受伤 还要 ${f.injury} 周`:"不能出赛"}</small>${pr===f.id?`<em>${rgPx("chat")}有渊源：${esc(C.champ)}</em>`:""}</button>
        <button class="rmc-f" data-act="rgfid" data-v="${f.id}" aria-pressed="${ft}" ${fit&&(!full||on)?"":"disabled"}>${ft?"登台比赛":fit?"让她上场":"去加油"}</button></div>`;};
    const cc=coach?`<div class="rmc coach${cin?" on":""}" style="--fc:#d98a4a"><button class="rmc-m" data-act="rgcoach" aria-pressed="${cin}"><img class="face" src="${faceSrc("coach","happy")}" alt=""><b>丹师傅</b><small>${cin?"场边指导":"留守拳馆"}</small></button><span class="rmc-f">${cin?"同行":"不去"}</span></div>`:"";
    const net=typeof weeklyNet==="function"?weeklyNet(G):0,left=G.cash-P.total,thin=!poor&&net<0&&left<-net*4;
    return `<div class="rm-pl" style="--rc:${C.col}"><header><button class="btn sm" data-act="rgmmap" aria-label="返回地图">◂</button><h2>谁去${esc(D.name)}</h2><span class="rm-seat">${bus?UI.rgParty.length:`${UI.rgParty.length}/${max}`} 座</span></header>
      <div class="rm-vs" style="background-image:url(${ASSET}${dest==="chanthaburi"?"bg_region_east":`bg_ring_${dest}`}.webp)"><div class="a">${me?`<img src="${stand(me.id,"fight","happy")}" alt="" style="--cx:${((STANDFIT[`${me.id}_fight_happy`]||[0,0,.5])[2]*100).toFixed(1)}%">`:""}<span><b>${me?esc(me.name):"未选择"}</b><small>${me?`Lv.${me.lvl||1}`:"点“让她上场”"}</small></span></div><i class="vs">VS</i>
        <div class="b"><i style="background-image:url(${ASSET}rgp_${dest}_sheet.webp)"></i><span><b>${got?"当地擂台赛":esc(this.oppName(G,dest))}</b><small>${got?"连打3场":`Lv.${lv}${W?` · ${WNAME[W[1]]}`:""}`}</small></span></div></div>
      <div class="rm-grid pxscroll">${cand.map(card).join("")}${cc}</div>
      <footer>${this.lvWarn(G,me)}<details class="rm-bill"${UI.rgBill?" open":""}><summary data-act="rgmbill"><span>旅费合计 <b class="${poor?"redt":"goldt"}">${fmt(P.total)}</b></span><small class="${poor||thin?"redt":""}">剩余 ${fmt(left)}</small></summary>
        <div>${line(`${P.ft==="ev"?"电费":"油费"} ${Math.round(P.litres)} ${P.unit||"升"}`,P.fuel)}${line("高速公路",P.toll)}${line(`巴士车票 × ${P.onBus}`,P.bus)}${line(`住宿 ${P.nights}晚`,P.lodge)}${line(`餐费 × ${P.people} 人（含经理${cin?"和丹师傅":""})`,P.food)}${P.help?`<div class="kv-row"><span>主办方补贴</span><b class="num goldt">−${fmt(P.help)}</b></div>`:""}</div></details>
        ${thin?`<p class="redt">剩下的钱大约还能维持拳馆 ${Math.max(0,Math.floor(left/-net))} 周</p>`:""}
        ${this.canQuick(G,dest)?`<label class="rg-quick"><input type="checkbox" data-act="rgquick" ${R.quickPref?"checked":""}> 精简行程 <small class="meta">跳过开车和旅馆场景</small></label>`:""}
        <button class="btn primary rm-go" data-act="${now?"rggonow":"rggo"}" data-v="${dest}" ${me&&!poor?"":"disabled"}>${poor?"钱不够":!me?"先选谁上场":now?`<b>出发 ▸</b><small>结束本周，马上动身</small>`:`<b>预约第${wk}周 ▸</b><small>到那周点结束，车就出发</small>`}</button></footer></div>`;}
});
if(typeof ACT!=="undefined"){const _tr=ACT.rgtravel,_go=ACT.rggonow,_bk=ACT.rggo,_fid=ACT.rgfid,_pt=ACT.rgparty;Object.assign(ACT,{
  rgtravel:function(d){if(!(UI.modal&&UI.modal.type==="rgtravel")){UI.rgSel=null;RM_LAST="";}return _tr.call(ACT,d);},
  rgmpin:d=>{const D=ROAD_DEST[d.v];if(!D||!G.region||G.region.trip)return;if(!rmFree(G)&&!REGION.regOpen(G,D.r)){toast(REGION.regNeed(D.r));return;}AU.sfx&&AU.sfx("ui");UI.rgParty=null;UI.rgFid=null;UI.rgSel=UI.rgSel===d.v?null:d.v;render();},
  rgmback:()=>{UI.rgSel=null;render();},
  rgmmap:()=>{const k=UI.modal&&UI.modal.dest;UI.rgSel=k||null;RM_LAST="m:"+(k||"");UI.modal={type:"rgtravel"};render();},
  rgmok:d=>{UI.rgFid=null;UI.rgBill=false;AU.sfx&&AU.sfx("sign");UI.modal={type:"rgplan",dest:d.v};render();},
  rgmfin:d=>{const r=d.v,c=(G.region.champ||{})[r]||{},C=RG[r];if(!REGION.regOpen(G,r)&&!rmFree(G)){toast(REGION.regNeed(r));return;}if(c.state==="won"){toast(`已征服${C.champ} `);return;}
    const n=REGION.beltCount(G,r);if(n<4||c.state==="locked"){toast(`${C.champ}（${C.name} · 先集齐4条腰带 (${n}/4)`);return;}UI.modal={type:"rgfin",r};render();},
  rgmbill:()=>{UI.rgBill=!UI.rgBill;render();},
  /* picking who fights brings her along; the last seat makes room for her */
  rgfid:function(d){if(UI.modal&&UI.modal.type==="rgplan"){const P=UI.rgParty=UI.rgParty||[];if(!P.includes(d.v)){if(P.length>=roadSeats(G))P.pop();P.push(d.v);}}return _fid.call(ACT,d);},
  rgparty:function(d){if(UI.rgFid===d.v&&(UI.rgParty||[]).includes(d.v))UI.rgFid=null;return _pt.call(ACT,d);},
  rggonow:function(d){if(rmFree(G))G.region.first=null;UI.rgSel=null;return _go.call(ACT,d);},
  rggo:function(d){if(rmFree(G))G.region.first=null;UI.rgSel=null;return _bk.call(ACT,d);}});}
{const c0=REGION.css;REGION.css=function(){c0.call(this);if(typeof document==="undefined"||document.getElementById("rm-css"))return;const st=document.createElement("style");st.id="rm-css";st.textContent=`
.overlay:has(>.m-rgtravel),.overlay:has(>.m-rgplan){padding:0;overflow:hidden;background:#151026}
.modal.m-rgtravel,.modal.m-rgplan{width:100%;height:100dvh;max-height:none;margin:0;padding:0;border:0;box-shadow:none;clip-path:none;background:none;display:block;overflow:hidden}
.m-rgtravel>.xbtn,.m-rgplan>.xbtn{position:absolute;right:calc(10px + env(safe-area-inset-right,0px));top:calc(10px + env(safe-area-inset-top,0px));z-index:12}
.rm{position:absolute;inset:0;background:linear-gradient(#433f5f 0 12%,#2a4a78 55%,#1a4a78);overflow:hidden}
.rm-view{position:absolute;inset:0;display:flex;justify-content:center;align-items:flex-start}
.rm-map{position:relative;flex:none;width:min(100vw,calc(100dvh*.5856));aspect-ratio:195/333;transition:transform .28s cubic-bezier(.2,.8,.3,1)}
.rm.has .rm-map{transform:translateY(calc(var(--sh)*-1))}
.rm-base,.rm-ly{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;pointer-events:none;display:block}.rm-ol{animation:rmol 1.2s steps(2) infinite}@keyframes rmol{50%{opacity:.55}}
.rm-rt{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;fill:none;overflow:visible}.rm-rt path{stroke-width:2;shape-rendering:crispEdges}.rm-rt .b{stroke:#1c1230;stroke-width:4;stroke-dasharray:4 3}.rm-rt .f{stroke:#ffe27a;stroke-dasharray:4 3}.rm-rt path{animation:rmrt .7s linear infinite}@keyframes rmrt{to{stroke-dashoffset:-7}}
.rm-pin{position:absolute;width:44px;height:44px;margin:-22px 0 0 -22px;padding:0;border:0;background:none;display:grid;place-items:center;cursor:pointer;font:inherit;color:#fff;z-index:3;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.rm-pin i{display:grid;place-items:center;width:28px;height:28px;background:var(--rc);box-shadow:0 0 0 2px #fff3b0,0 0 0 4px #1c1230,0 6px 0 2px rgba(20,10,34,.45);font-style:normal}.rm-pin .rgpx{margin:0;box-shadow:none;background:none;width:auto;height:auto;padding:0}.rm-pin .rgpx svg,.rm-pin .rgpx img{width:20px;height:20px;display:block}
.rm-pin span,.rm-camp span{position:absolute;white-space:nowrap;font:700 13px/1.1 "IBM Plex Sans Thai",system-ui,sans-serif;color:#fff;text-shadow:0 0 3px #150c26,1.5px 0 0 #150c26,-1.5px 0 0 #150c26,0 1.5px 0 #150c26,0 -1.5px 0 #150c26,1px 1px 0 #150c26,-1px -1px 0 #150c26,1px -1px 0 #150c26,-1px 1px 0 #150c26;pointer-events:none}
.s-r span{left:41px;top:15px}.s-l span{right:41px;top:15px}.s-b span{top:42px;left:50%;transform:translateX(-50%)}.s-t span{bottom:42px;left:50%;transform:translateX(-50%)}
.rm-pin:not(.lock):not(.got):not(.fin) i{animation:rmpin 1.4s steps(2) infinite}@keyframes rmpin{50%{transform:translateY(-3px)}}
.rm-pin.got i{background:#3a3350;box-shadow:0 0 0 2px #f7d24a,0 0 0 4px #1c1230}.rm-pin.lock i{background:#3b3754;box-shadow:0 0 0 2px #6d6690,0 0 0 4px #1c1230}.rm-pin.lock span{color:#b9b2d2}
.rm-pin.on{z-index:6}.rm-pin.on i{box-shadow:0 0 0 3px #fff,0 0 0 6px #e23b4e,0 0 18px 6px rgba(255,214,90,.75);animation:none;transform:scale(1.15)}
.rm-pin em{position:absolute;left:28px;top:-3px;font-style:normal;background:#ffd65a;padding:2px;box-shadow:0 0 0 2px #1c1230}.rm-pin em .rgpx svg,.rm-pin em .rgpx img{width:13px;height:13px}
.rm-pin.fin i{border-radius:50%;overflow:hidden;width:30px;height:30px;background:#1c1230;box-shadow:0 0 0 2px var(--rc),0 0 0 4px #1c1230}.rm-pin.fin img{width:100%;height:100%;object-fit:cover;display:block}.rm-pin.fin span{font-size:11px;color:#ffe9b0}.rm-pin.fin:not(.ready):not(.won) img{filter:brightness(.72) saturate(.75)}.rm-pin.fin.won i,.rm-pin.fin.ready i{box-shadow:0 0 0 3px #ffd65a,0 0 0 5px #1c1230}.rm-pin.fin.hot i{animation:rmhot .8s steps(2) infinite}@keyframes rmhot{50%{box-shadow:0 0 0 4px #fff,0 0 0 7px #e23b4e}}
.rm-camp{position:absolute;z-index:4;width:44px;height:26px;margin:-15px 0 0 -22px;pointer-events:none}.rm-camp i{display:block}.rm-camp i svg,.rm-camp i img{width:42px;height:auto;display:block;filter:drop-shadow(0 2px 0 rgba(20,10,34,.5))}.rm-camp span{right:46px;top:4px;left:auto;color:#ffe27a}
.rm-top{position:absolute;right:3%;top:calc(2% + 46px + env(safe-area-inset-top,0px));left:54%;text-align:right;display:grid;justify-items:end;gap:2px;pointer-events:none;z-index:2}.rm-top h2{margin:0;font-size:22px;color:#ffd65a;text-shadow:2px 2px 0 #150c26;position:absolute;right:52px;top:-42px;white-space:nowrap}.rm-top p{margin:0;font-size:13px;line-height:1.35;text-shadow:1px 1px 0 #150c26;color:#fff}.rm-top b{display:flex;gap:4px;align-items:center;font-size:15px;color:#ffe9b0;text-shadow:1px 1px 0 #150c26}
.rm-info{position:absolute;right:3%;bottom:calc(3% + env(safe-area-inset-bottom,0px));display:grid;justify-items:end;gap:0;text-align:right;color:#fff;text-shadow:1px 1px 0 #0c2440;z-index:2;pointer-events:none}.rm-info span{font-weight:700;font-size:14px}.rm-info small{font-size:12px;color:#cfe6f4}.rm-info b{font-size:17px;margin-bottom:4px}.rm-info b u{text-decoration:none;font-size:12px}.rm-info .cheap{color:#9dffb0}.rm-info .high{color:#ffb0a8}
.rm-sheet{position:absolute;left:0;right:0;bottom:0;z-index:10;background:#1b1430;box-shadow:0 -4px 0 var(--rc),0 -8px 0 #0d0818;padding-bottom:env(safe-area-inset-bottom,0px);display:grid}.rm-sheet.in{animation:rmin .24s cubic-bezier(.2,.9,.3,1)}@keyframes rmin{from{transform:translateY(100%)}}
.rm-ph{height:74px;background-size:cover;background-position:center 42%;position:relative;display:flex;flex-direction:column;justify-content:flex-end;padding:8px 12px}.rm-ph::before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(20,12,36,.86),rgba(20,12,36,.25) 70%,transparent)}.rm-ph>*{position:relative}.rm-ph h3{margin:0;font-size:24px;line-height:1.15;color:#fff;text-shadow:2px 2px 0 #150c26}.rm-ph small{align-self:flex-start;background:var(--rc);color:#fff;font-weight:700;font-size:12px;padding:1px 8px}
.rm-bd{display:grid;gap:8px;padding:10px 12px 4px}.rm-bd p{margin:0}.rm-l{font-size:16px}
.rm-op{display:grid;grid-template-columns:52px minmax(0,1fr);gap:10px;align-items:center}.rm-op>i{width:52px;height:52px;background-color:#2b2146;background-size:400% 600%;background-position:33.333% 20.6%;image-rendering:pixelated;box-shadow:inset 0 0 0 2px var(--rc)}.rm-op span{display:grid;gap:1px;min-width:0}.rm-op b{font-size:16px;line-height:1.25}.rm-op small{color:var(--muted);font-size:13px}.rm-op .rm-ep{color:#ffd65a;display:flex;gap:4px;align-items:center}
.rm-fa{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.rm-fa span{display:grid;justify-items:center;background:rgba(0,0,0,.28);padding:5px 4px}.rm-fa b{font-size:16px;line-height:1.2}.rm-fa small{font-size:12px;color:var(--muted)}
.rm-oil{display:flex;justify-content:space-between;align-items:center;gap:10px;background:#0f3d2e;box-shadow:inset 0 0 0 2px #d9a21b;padding:8px 12px}.rm-oil span{display:grid;font-weight:700;font-size:15px}.rm-oil small{font-weight:400;font-size:12px;color:#bfe3cf}.rm-oil>b{font-size:24px;color:#ffd65a;white-space:nowrap}
.rm-ft{display:grid;grid-template-columns:auto minmax(0,1fr);gap:8px;padding:8px 12px 12px}.rm-ft .btn{min-height:48px;justify-content:center}.rm-ft .primary{font-size:17px}
.rm-dev{position:absolute;left:0;right:0;bottom:0;max-height:38%;overflow:auto;background:rgba(20,12,36,.92);z-index:9;padding:6px}
.rm-pl{position:absolute;inset:0;display:grid;grid-template-rows:auto auto minmax(0,1fr) auto;background:#171028;padding-top:env(safe-area-inset-top,0px)}
.rm-pl header{display:flex;align-items:center;gap:8px;padding:8px 58px 8px 10px;min-height:56px}.rm-pl header .btn{min-width:42px;min-height:40px;justify-content:center}.rm-pl header h2{margin:0;font-size:18px;line-height:1.2;flex:1;min-width:0}.rm-seat{font-weight:700;font-size:14px;color:#ffd65a;white-space:nowrap}
.rm-vs{position:relative;height:clamp(104px,18dvh,150px);background-size:cover;background-position:center 46%;display:grid;grid-template-columns:1fr 1fr;overflow:hidden;box-shadow:0 3px 0 var(--rc),0 -3px 0 var(--rc)}.rm-vs::before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(24,12,40,.72),rgba(24,12,40,.2) 50%,rgba(24,12,40,.72))}
.rm-vs::after{content:"";position:absolute;left:0;right:0;bottom:0;height:52px;background:linear-gradient(transparent,rgba(14,8,26,.88));z-index:1}.rm-vs>div{position:relative;overflow:hidden}.rm-vs .a img{position:absolute;height:calc(100%*4.1);left:34%;top:-6%;transform:translateX(calc(var(--cx)*-1));max-width:none;max-height:calc(1448px*var(--dprc,1))}.rm-vs .b i{position:absolute;right:14%;bottom:-20%;height:128%;aspect-ratio:1;background-size:400% 600%;background-position:33.333% 20%;image-rendering:pixelated;transform:scaleX(-1)}
.rm-vs span{position:absolute;bottom:6px;display:grid;line-height:1.2;text-shadow:1px 1px 0 #000,0 0 6px #000;z-index:2}.rm-vs .a span{right:26px;text-align:right}.rm-vs .b span{left:26px;right:4px}.rm-vs .b span b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rm-vs b{font-size:15px}.rm-vs small{font-size:12px;color:#ffe9b0}
.rm-vs .vs{position:absolute;left:50%;top:50%;transform:translate(-50%,-95%) rotate(-6deg);font:700 26px/1 "MTM Num","Pixelify Sans",sans-serif;color:#ffd65a;text-shadow:3px 3px 0 #7a1020,0 0 0 #000;font-style:normal;z-index:3}
.rm-grid{overflow-y:auto;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;padding:10px;align-content:start;-webkit-overflow-scrolling:touch}
.rmc{display:grid;background:#241b3d;box-shadow:inset 0 0 0 2px #4a3f6b;position:relative}.rmc-m{display:grid;justify-items:center;gap:1px;padding:8px 4px 6px;border:0;background:none;color:inherit;font:inherit;cursor:pointer;min-width:0;position:relative}.rmc .face{width:58px;height:58px;object-fit:cover;filter:grayscale(.75) brightness(.6);border:0;box-shadow:0 0 0 2px #4a3f6b}.rmc b{font-size:15px;line-height:1.25}.rmc small{font-size:12px;color:var(--muted);white-space:nowrap}.rmc small u{text-decoration:none}.rmc u.mid{color:#ffd65a}.rmc u.bad{color:#ff8f8f}.rmc em{font-style:normal;font-size:11px;line-height:1.2;color:#ffd65a;display:flex;gap:3px;align-items:center;text-align:center}
.rmc.on{box-shadow:inset 0 0 0 2px var(--fc),0 0 0 1px var(--fc)}.rmc.on .face{filter:none;box-shadow:0 0 0 2px var(--fc)}.rmc.on .rmc-m::after{content:"";position:absolute;right:6px;top:6px;width:18px;height:18px;background:#3fbf6a;clip-path:polygon(12% 48%,28% 32%,42% 48%,74% 14%,90% 30%,42% 82%);filter:drop-shadow(0 0 0 #000)}
.rmc-f{display:grid;place-items:center;border:0;min-height:34px;font-family:inherit;font-weight:700;font-size:14px;line-height:1;color:#cfc6ea;background:#33285a;cursor:pointer}.rmc-f:disabled,span.rmc-f{color:#8f86a8;background:#1e1734;cursor:default}.rmc.ft{box-shadow:inset 0 0 0 3px #ffd65a,0 0 0 2px #e23b4e}.rmc.ft .rmc-f{background:#e23b4e;color:#fff}.rmc.full{opacity:.55}.rmc.coach.on span.rmc-f{color:#ffe9b0}
.rm-pl footer{display:grid;gap:6px;padding:8px 10px calc(10px + env(safe-area-inset-bottom,0px));background:#120c22;box-shadow:0 -3px 0 #2c2248}.rm-pl footer p{margin:0;font-size:13px}.rm-bill{position:relative}.rm-bill>div{position:absolute;left:-10px;right:-10px;bottom:100%;background:#1b1430;box-shadow:0 -3px 0 #d9a21b;padding:8px 12px;z-index:5}.rm-bill summary{display:flex;justify-content:space-between;align-items:center;gap:8px;cursor:pointer;min-height:30px;font-size:15px;list-style:none}.rm-bill summary::-webkit-details-marker{display:none}.rm-bill summary span::after{content:" ▴";color:var(--muted)}.rm-bill[open] summary span::after{content:" ▾"}.rm-bill small{color:var(--muted)}.rm-bill .kv-row{font-size:13px}.rm-bill .num{white-space:nowrap}
.rm-go{min-height:54px;display:grid;justify-items:center;align-content:center;gap:0;width:100%}.rm-go b{font-size:18px;line-height:1.2}.rm-go small{font-size:12px;opacity:.9;font-weight:400}
.tripvan{position:absolute;right:1.5%;bottom:0;width:25%;height:24%;z-index:5;background:none;border:0;padding:0;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}.tripvan:focus-visible{outline:2px dashed #ffcf4a}.tripvan:active{background:rgba(255,226,122,.18)}
@media (min-resolution:1.5dppx){.rm-pl{--dprc:.875}}@media (min-resolution:2.5dppx){.rm-pl{--dprc:.583}}
@media (max-height:600px) and (max-width:760px){.rm-ph{height:58px}.rm-vs{height:92px}.rmc .face{width:48px;height:48px}.rm-bd{gap:6px}}
@media (max-width:379px){.rm-top h2{font-size:18px;top:-38px}}
@media (min-width:761px){.rm-view{right:400px}.rm-map{width:min(100%,calc(100dvh*.5856))}.rm.has .rm-map{transform:none}.rm-sheet{left:auto;right:24px;bottom:auto;top:50%;width:360px;transform:translateY(-50%);box-shadow:0 0 0 4px var(--rc),0 0 0 8px #0d0818}.rm-sheet.in{animation:rmind .2s}@keyframes rmind{from{opacity:0;transform:translateY(-46%)}}.rm-ph{height:130px}.rm-pin span,.rm-camp span{font-size:14px}
 .rm-pl{inset:auto;left:50%;top:50%;width:min(980px,100%);max-height:100dvh;transform:translate(-50%,-50%);grid-template-rows:auto auto minmax(0,auto) auto;box-shadow:0 0 0 4px var(--rc),0 0 0 8px #0d0818}.rm-vs{height:clamp(120px,26dvh,230px)}.rm-grid{grid-template-columns:repeat(auto-fill,minmax(140px,1fr));padding:16px}.rmc .face{width:84px;height:84px}.rm-pl footer{grid-template-columns:minmax(0,1fr) 300px;align-items:center}.rm-pl footer>*{grid-column:1}.rm-pl footer .rm-go{grid-column:2;grid-row:1/span 4}}
@media (min-width:761px) and (max-height:560px){.rm-view{overflow-y:auto;align-items:flex-start}.rm-map{width:min(100%,360px)}.rm-top{top:52px}.rm-sheet{max-height:100dvh;overflow:auto;right:8px}.rm-ph{height:56px}.rm-vs{height:88px}.rm-grid{align-content:start}.rmc .face{width:48px;height:48px}}
@media (prefers-reduced-motion:reduce){.rm-map{transition:none}.rm-pin i,.rm-ol,.rm-rt path,.rm-sheet.in{animation:none!important}}
`;document.head.appendChild(st);};}

/* v1.91.567 (Man, 28 Dec: "travelling should be fun — tricks on the map, a driving scene that pops up with talk that hardly repeats, mini-games that pop up like a board game, money and fuel always in sight"):
   the road from the gate to the province. The camp's own car runs from space to space along a real road on the pixel map; the driving scene opens over it in its own frame while everybody talks;
   a "?" space rolls one of four short games. Costs, seats, opponents and the story after the drive are exactly what they were. */
/* ---------- the roads ---------- */
const RT_WAY={chiangrai:[[52,33]],lampang:[[51,54]],nan:[[53,56],[63,60],[75,54]],uttaradit:[[51,54],[61,63],[68,73]],
 udon:[[51,54],[61,63],[73,82],[92,88],[109,82]],khonkaen:[[51,54],[61,63],[73,82],[88,96],[106,98]],buriram:[[51,54],[61,63],[73,84],[84,102],[101,122],[118,130]],ubon:[[51,54],[61,63],[73,82],[88,96],[121,99],[146,108]],
 lopburi:[[51,54],[61,63],[72,82],[77,104]],suphan:[[51,54],[61,63],[72,82],[74,106],[70,126]],phetchaburi:[[51,54],[61,63],[72,82],[74,106],[68,130],[63,150]],chanthaburi:[[51,54],[61,63],[72,82],[77,104],[86,122],[90,146],[100,166]],
 chumphon:[[51,54],[61,63],[72,82],[74,106],[68,130],[63,152],[62,180],[58,198],[51,212]],surat:[[51,54],[61,63],[72,82],[74,106],[68,130],[63,152],[62,180],[58,198],[49,216],[46,234]],
 nakhonsi:[[51,54],[61,63],[72,82],[74,106],[68,130],[63,152],[62,180],[58,198],[49,216],[46,236],[56,252]],songkhla:[[51,54],[61,63],[72,82],[74,106],[68,130],[63,152],[62,180],[58,198],[49,216],[46,236],[58,258],[70,280]],
 chiangmai:[[40,54]],korat:[[51,54],[61,63],[73,84],[84,104],[97,120]],ayutthaya:[[51,54],[61,63],[72,82],[77,104],[84,124]],phuket:[[51,54],[61,63],[72,82],[74,106],[68,130],[63,152],[62,180],[58,198],[49,216],[44,238],[38,258]]};
const RT_RD={};
function rtRoad(dest){if(RT_RD[dest])return RT_RD[dest];const D=ROAD_DEST[dest],e=RM_PIN[dest]||RM_FIN[D.r],K=[RM_CAMP,...(RT_WAY[dest]||[]),e].map(p=>[p[0],p[1]]),P=[],n=K.length;
  for(let i=0;i<n-1;i++){const a=K[Math.max(0,i-1)],b=K[i],c=K[i+1],d=K[Math.min(n-1,i+2)];for(let j=0;j<12;j++){const t=j/12,q=[0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t));P.push(q);}}P.push(K[n-1]);
  const S=[0];for(let i=1;i<P.length;i++)S.push(S[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const L=S[S.length-1],N=Math.max(5,Math.round(L/8));
  const at=f=>{const d=Math.max(0,Math.min(1,f))*L;let i=1;while(i<S.length-1&&S[i]<d)i++;const k=(d-S[i-1])/Math.max(.001,S[i]-S[i-1]);return [P[i-1][0]+(P[i][0]-P[i-1][0])*k,P[i-1][1]+(P[i][1]-P[i-1][1])*k];};
  return RT_RD[dest]={L,N,at,nodes:Array.from({length:N+1},(_,i)=>at(i/N))};}
/* the same road on the page where a province is picked: small plates that light up one after the other */
const rmRoute=dest=>{const R=rtRoad(dest);return `<svg class="rm-rt" viewBox="0 0 195 333" aria-hidden="true">${R.nodes.slice(1,-1).map((p,i)=>`<g style="--i:${i}"><rect class="b" x="${p[0].toFixed(1)-2.6}" y="${p[1].toFixed(1)-1.8}" width="5.2" height="3.8"/><rect class="f" x="${p[0].toFixed(1)-1.6}" y="${p[1].toFixed(1)-1}" width="3.2" height="1.9"/></g>`).join("")}</svg>`;};
/* ---------- the camp's car as a small picture, any size, either way ---------- */
const RT_VC={},RT_CX={tuktuk:259,tourbus:246,limo:249,citycar:255,pickup:254,evsuv:255};
function rtVan(x,k,cx,fy,s,t,dir){let c=RT_VC[k];if(!c){c=RT_VC[k]=document.createElement("canvas");c.width=176;c.height=88;}const v=c.getContext("2d");v.setTransform(1,0,0,1,0,0);v.clearRect(0,0,176,88);v.imageSmoothingEnabled=false;v.save();
  if(k==="none"){v.translate(88-34*RS,84-166*RS);roadCar(decorPainter(v,RS),{plan:{car:"none"},carX:34,time:"day"},t,q=>q);}else{v.translate(88-(RT_CX[k]||253)*RS,84-178*RS);decorVehicle(null,{decor:{vehicle:k},decorUnlocks:{vehicle:[k]}},t,decorPainter(v,RS));}v.restore();
  x.save();x.imageSmoothingEnabled=false;x.translate(Math.round(cx),Math.round(fy));if(dir<0)x.scale(-1,1);x.drawImage(c,-88*s/RS,-84*s/RS,176*s/RS,88*s/RS);x.restore();}
const rtTxt=(x,t,X,Y,sz,col,al,st)=>MGA.txt(x,t,X,Y,sz,col,st||"#120c22",Math.max(3,sz*.24),al||"center");
/* the scenery of a region, painted once a frame on its own sheet (the same layers as the driving scene) */
let RT_BC=null;function rtBack(r,time,wet,dist,t){const c=RT_BC=RT_BC||document.createElement("canvas");if(c.width!==RW*RS){c.width=RW*RS;c.height=134*RS;}const x=c.getContext("2d"),F=decorPainter(x,RS),dim=ROAD_DIM[wet?"wet":time]+(wet&&time==="night"?.4:0),dk=q=>dim?shadeHex(q,-Math.min(.75,dim)):q,P=(a,b,w,h,q)=>F(a,b,w,h,dk(q));x.imageSmoothingEnabled=false;
  ROAD_SKY[wet?"wet":time].forEach((q,i)=>F(0,i*28,RW,28,q));F(0,84,RW,50,ROAD_SKY[wet?"wet":time][3]);
  if(time==="night"&&!wet){const q=mulberry32(9);for(let i=0;i<40;i++){const a=q()*RW,b=q()*80;if((Math.floor(t/500)+i)%7)F(a,b,.5,.5,"#f4e9ff");}F.disc(232,40,7,"#fff3c4");F.disc(229,38,6,"#16133a");}else if(!wet){F.glow(70,time==="dusk"?74:46,24,time==="dusk"?"rgba(255,170,100,.55)":"rgba(255,250,210,.6)");F.disc(70,time==="dusk"?74:46,8,time==="dusk"?"#ffb26b":"#fff4c8");}
  for(let i=0;i<5;i++){const a=wrapX(i*83-dist*.03,RW+60)-30,b=22+((i*29)%40),q=wet?"#b8bec8":time==="night"?"#3a3566":time==="dusk"?"#f2b8a0":"#ffffff";F(a,b,24,4,q);F(a+5,b-3,14,4,q);F(a+3,b+2,20,2,wet?"#9aa2ae":shadeHex(q,-.08));}
  ROAD_LAYERS[r](F,P,dk,dist,t,{time,wet});return c;}
/* ---------- the driving scene gets company: other people are on the road too ---------- */
const RT_PASS=[
 (F,x,dk)=>{F.shadow(x+27,150,28,2);F.box(x,128,38,18,dk("#c8283c"),"#120c1c",dk("#ff7a84"));F(x+2,131,34,2,dk("#ffd34d"));F(x+2,139,34,2,dk("#4a7de0"));for(let i=0;i<6;i++)F(x+3+i*6,134,3,3,dk(i%2?"#fff":"#ffd34d"));F.box(x+40,131,13,15,dk("#2f8a4f"),"#120c1c",dk("#7cc86a"));F(x+45,133,7,5,dk("#bfe6ff"));for(const w of [6,14,30,46]){F.disc(x+w,147,3.4,"#120c1c");F.disc(x+w,147,1.6,"#9aa0aa");}},
 (F,x,dk)=>{F.shadow(x+12,150,12,1.5);F.disc(x+4,147,3,"#120c1c");F.disc(x+19,147,3,"#120c1c");F.disc(x+4,147,1.2,"#9aa0aa");F.disc(x+19,147,1.2,"#9aa0aa");F(x+4,142,14,3,dk("#e23b4e"));F(x+16,138,1.5,6,dk("#5a527a"));F(x+8,134,6,8,dk("#4a7de0"));F(x+9,130,4,4,dk("#ffd9b5"));F(x+8.5,128.5,5,3,dk("#ffd34d"));},
 (F,x,dk)=>{F.shadow(x+20,150,20,2);F(x+2,138,24,2,dk("#8a5a34"));F(x+4,130,18,8,dk("#e0b41b"));for(let i=0;i<5;i++)F(x+4+i*4,128+i%2,3,3,dk("#f2d25a"));F(x+27,139,10,4,dk("#3f9a5a"));F(x+37,136,2,10,dk("#5a527a"));for(const [w,q] of [[8,4],[33,3]]){F.disc(x+w,146,q,"#120c1c");F.disc(x+w,146,q*.45,"#9aa0aa");}F(x+28,131,5,8,dk("#e8622a"));F(x+29,127,4,4,dk("#ffd9b5"));F(x+27.5,126,7,1.5,dk("#e6c288"));}];
function rtPass(x,S,t){const F=decorPainter(x,RS),dim=ROAD_DIM[S.wet?"wet":S.time]||0,dk=c=>dim?shadeHex(c,-Math.min(.75,dim)):c;if(!S.ps||t>S.ps.end){const r=mulberry32((S.seed||1)+Math.floor(t)),k=Math.floor(r()*3);S.ps={k,t0:t+900+r()*2600,v:-(62+r()*46)};S.ps.end=S.ps.t0+430/Math.abs(S.ps.v)*1000;}const q=S.ps;if(t<q.t0)return;x.save();x.translate((RW+50)*RS,0);x.translate((q.v*(t-q.t0)/1000)*RS,0);x.save();x.scale(-1,1);RT_PASS[q.k](F,0,dk);x.restore();x.restore();}
/* ---------- the map while the car is on it ---------- */
function rtMapPaint(x,W,H,S,now){const M=img("rmap.webp"),z=Math.max(3,Math.round(Math.min(W/80,H/70))),R=S.road,p=R.at(S.f),q=R.at(Math.min(1,S.f+.012));if(Math.abs(q[0]-p[0])>.02)S.dir=q[0]<p[0]?-1:1;
  const vw=W/z,vh=H/z,tx=Math.max(-6,Math.min(201-vw,p[0]-vw/2)),ty=Math.max(-4,Math.min(337-vh,p[1]-vh*.56));if(S.cx==null){S.cx=tx;S.cy=ty;}S.cx+=(tx-S.cx)*.09;S.cy+=(ty-S.cy)*.09;const cx=Math.round(S.cx*z),cy=Math.round(S.cy*z),X=a=>a*z-cx,Y=b=>b*z-cy,G_=G&&G.region;
  x.fillStyle="#1b4a78";x.fillRect(0,0,W,H);x.imageSmoothingEnabled=false;if(M.complete&&M.naturalWidth)x.drawImage(M,-cx,-cy,195*z,333*z);
  /* the road: plates to land on */
  const cur=S.f*R.N;R.nodes.forEach((n,i)=>{if(!i)return;const a=X(n[0]),b=Y(n[1]);if(a<-20||a>W+20||b<-20||b>H+20)return;const ev=S.marks.find(m=>m.i===i),done=i<=cur+.02;x.fillStyle="#1c1230";x.fillRect(Math.round(a-2.9*z),Math.round(b-1.7*z),Math.round(5.8*z),Math.round(3.8*z));x.fillStyle=i===R.N?"#e23b4e":ev?(ev.done?"#8a7ad0":"#4a7de0"):done?"#ffd34d":"#f6ecd4";x.fillRect(Math.round(a-2.1*z),Math.round(b-1.1*z),Math.round(4.2*z),Math.round(2.2*z));x.fillStyle="rgba(255,255,255,.45)";x.fillRect(Math.round(a-2.1*z),Math.round(b-1.1*z),Math.round(4.2*z),Math.max(1,Math.round(.5*z)));
    if(ev&&!ev.done){const u=Math.sin(now/240)*z*.5;rtTxt(x,"?",a,b-2.6*z+u,Math.max(18,5*z),"#ffd34d");}});
  /* what we already won stands on the map, other towns are little flags */
  for(const k in RM_PIN){const n=RM_PIN[k],a=X(n[0]),b=Y(n[1]);if(a<-40||a>W+40||b<-30||b>H+40||k===S.dest)continue;const got=G_&&((G_.belts||{})[ROAD_DEST[k].r]||{})[k];if(got)RMK.put(x,rtI("st_"+k),a,b-1.4*z,Math.max(1,z*.42),{ay:1});else{x.fillStyle="#1c1230";x.fillRect(a-1,b-3.4*z,2,3*z);x.fillStyle="#cfc6e6";x.fillRect(a+1,b-3.4*z,1.9*z,1.3*z);}
    rtTxt(x,ROAD_DEST[k].name,a,b+3.2*z,Math.max(11,2.5*z),got?"#ffe9a0":"#e9e3ff");}
  const e=R.nodes[R.N],ex=X(e[0]),ey=Y(e[1]),wv=Math.sin(now/180);x.fillStyle="#1c1230";x.fillRect(ex-2,ey-7.4*z,3,7*z);x.fillStyle="#e23b4e";x.fillRect(ex+1,ey-7.4*z,4.4*z,2.9*z+wv);x.fillStyle="#ffd34d";x.fillRect(ex+1.2*z,ey-6.6*z,1.6*z,1.2*z);rtTxt(x,S.plan.D.name,ex,ey+3.8*z,Math.max(13,3*z),"#fff");
  /* the car hops from plate to plate */
  const mv=Math.abs(S.fv||0)>1e-5,hop=mv?Math.abs(Math.sin(cur*Math.PI))*1.5*z:0,vx=X(p[0]),vy=Y(p[1])+1.2*z;x.fillStyle="rgba(12,6,26,.35)";x.beginPath();x.ellipse(vx,vy,6*z,1.3*z,0,0,7);x.fill();
  if(mv&&!RMK.calm())for(let i=0;i<4;i++){const a=((now/70)+i*6)%24;x.fillStyle=`rgba(246,236,212,${.6-a/44})`;const s=Math.max(2,z*(1.3-a*.03));x.fillRect(vx-S.dir*(4.6*z+a*z*.25),vy-a*.16*z-s,s,s);}
  rtVan(x,S.plan.car,vx,vy-hop,z*.27,mv?now:0,S.dir);
  if(!RMK.calm())for(let i=0;i<4;i++){const a=X(wrapX(i*61+now*.0016,250)-26),b=Y(18+i*88+Math.sin(i*4)*20),c=rtI("cloud"),s=z*(i%2?.62:.8);x.fillStyle="rgba(20,16,50,.14)";x.fillRect(a-10*s,b+16*s,24*s,4*s);RMK.put(x,c,a,b,s,{a:.62});}
  if(S.wet&&!RMK.calm()){x.fillStyle="rgba(205,225,255,.45)";for(let i=0;i<46;i++)x.fillRect(wrapX(i*47+now*.18,W+20)-10,wrapX(i*61+now*.72,H+20)-10,2,11);}
  const dk=S.time==="night"?.46:S.time==="dusk"?.24:0;if(dk){x.fillStyle=S.time==="dusk"?`rgba(180,60,60,${dk})`:`rgba(14,10,58,${dk})`;x.fillRect(0,0,W,H);
    if(S.time==="night"){x.globalCompositeOperation="lighter";for(const k in RM_PIN){const n=RM_PIN[k],a=X(n[0]),b=Y(n[1]);if(a<-20||a>W+20||b<-20||b>H+20)continue;const g=x.createRadialGradient(a,b,0,a,b,6*z);g.addColorStop(0,"rgba(255,200,110,.5)");g.addColorStop(1,"rgba(255,180,80,0)");x.fillStyle=g;x.fillRect(a-6*z,b-6*z,12*z,12*z);}const g=x.createRadialGradient(vx+S.dir*9*z,vy-2*z,0,vx+S.dir*9*z,vy-2*z,9*z);g.addColorStop(0,"rgba(255,240,180,.55)");g.addColorStop(1,"rgba(255,230,150,0)");x.fillStyle=g;x.fillRect(vx-18*z,vy-12*z,36*z,22*z);x.globalCompositeOperation="source-over";}}}
/* ---------- the talk ---------- */
const RT_NM={kati:"กะทิ",mali:"มะลิ",rin:"ริน",ploy:"พลอย",fah:"ฟ้า",coach:"ครูแดง"},rtNm=id=>G&&G.F&&G.F[id]?G.F[id].name:RT_NM[id]||id;
function rtTalk(S,tm,used){const R=G&&G.region,on=new Set([...S.riders,...(!G||roadCoachIn(G)?["coach"]:[])]),said=R?(R.rdSaid=R.rdSaid||[]):[],D=S.plan.D;
  const ok=RT_TALK.filter(e=>!used.includes(e.i)&&(!e.r||e.r===D.r)&&(!e.tm||e.tm===tm)&&(!e.wet||S.wet)&&(!e.lo||D.km>=700)&&(!e.car||e.car===S.plan.car)&&e.L.every(l=>on.has(l[0])));if(!ok.length)return null;
  let L=ok.filter(e=>!said.includes(e.i));if(!L.length){for(const e of ok){const i=said.indexOf(e.i);if(i>=0)said.splice(i,1);}L=ok;}
  const w=e=>1+(e.r?2.2:0)+(e.tm||e.wet||e.car?1.4:0)+(e.lo?.6:0);let n=Math.random()*L.reduce((a,e)=>a+w(e),0),e=L[0];for(const q of L){n-=w(q);if(n<=0){e=q;break;}}if(R)said.push(e.i);used.push(e.i);return e.L.map(l=>({n:l[0],t:l[1]}));}
/* ---------- the trip itself ---------- */
const RT_GAMES={drive:["ทางข้างหน้าของเพียบ","ขับหลบของบนถนน เก็บของฝากให้ได้มากที่สุด","ic_wheel"],pump:["แวะปั๊มกลางทาง","เติมน้ำมันกับลมยางให้พอดี","ic_pump"],food:["แวะกินข้าวข้างทาง","จำให้ได้ว่าใครสั่งอะไร","ic_food"],photo:["จุดชมวิว","กดถ่ายตอนทุกคนยิ้มพร้อมกัน","ic_cam"]};
Object.assign(ROAD,{
 rtTime(f){const S=this.st;return S.end==="day"?"day":S.end==="dusk"?(f<.55?"day":"dusk"):f<.34?"day":f<.67?"dusk":"night";},
 drive(P,time,wet){const S=this.st,D=P.D,R=G&&G.region,bus=P.car==="none";Object.assign(S,{phase:"drive",plan:P,end:time,time:"day",wet:!!wet,r:D.r,v:64,carX:138,seed:((G&&G.seed)||7)+(G?gameWeek(G):0)*7+D.km,road:rtRoad(P.dest),f:0,dir:1,signAt:null,cash:G?G.cash:0,fuel:1});S.dest=P.dest;
  const nS=D.km<500?1:2,pool=bus?["food","photo"]:["drive","pump","food","photo"],k0=R?(R.rtN=R.rtN||0):Math.floor(Math.random()*4);S.stops=Array.from({length:nS},(_,i)=>pool[(k0+i)%pool.length]);if(R)R.rtN=k0+nS;
  S.marks=S.stops.map((g,i)=>({g,i:Math.round(S.road.N*(i+1)/(nS+1)),done:0}));
  const used=[],rng=mulberry32(S.seed),pick=a=>a[Math.floor(rng()*a.length)],talk=f=>rtTalk(S,this.rtTime(f),used)||[{n:"nar",t:pick(ROAD_SCENERY[D.r])}];S.seg=[];
  for(let i=0;i<=nS;i++){const L=[];if(!i){L.push({n:"nar",t:`${roadCarName(P.car)}ออกจากค่าย มุ่งหน้า${D.name}`});if(S.front&&ROAD_SHOTGUN[S.front]&&R&&!(R.rtSg=R.rtSg||{})[S.front]){R.rtSg[S.front]=1;L.push({n:S.front,t:ROAD_SHOTGUN[S.front]});}}
    else if(i<nS||rng()<.5)L.push({n:"nar",t:pick(ROAD_SCENERY[D.r])});L.push(...talk((i+.5)/(nS+1)));if(i===nS)L.push({n:"nar",t:`ถึง${D.name}แล้ว`,sign:1});S.seg.push(L);}
  S.lines=S.seg.flat();S.s=0;S.i=0;S.hold=0;S.t0=performance.now();S.lineAt=S.t0;try{AU.startMusic&&AU.startMusic("date");}catch(e){}this.rtDraw();RMK.sfx("whlaunch");cancelAnimationFrame(this.raf);
  let last=performance.now();const loop=now=>{const S=this.st;if(!S||S.phase!=="drive")return;const dt=Math.min(.05,(now-last)/1000);last=now;this.rtStep(dt,now);if(this.st===S&&S.phase==="drive")this.raf=requestAnimationFrame(loop);};this.raf=requestAnimationFrame(loop);},
 rtDur:l=>Math.min(4300,1250+l.t.length*46),
 rtStep(dt,now){const S=this.st,L=S.seg[S.s],n=S.seg.length,RMQ=RMK.calm();
  if(!S.hold&&!S.card){if(now-S.lineAt>this.rtDur(L[S.i]))this.next();if(this.st!==S||S.phase!=="drive")return;
    const k=(S.i+Math.min(1,(now-S.lineAt)/this.rtDur(L[S.i])))/L.length,m=S.marks,a=S.s?m[S.s-1].i/S.road.N:0,b=S.s<n-1?m[S.s].i/S.road.N:1,g=a+(b-a)*Math.min(1,k*1.04),f0=S.f;S.f+=(g-S.f)*Math.min(1,dt*5);S.fv=S.f-f0;}else S.fv=0;
  S.time=this.rtTime(S.f);if(S.plan.car!=="none"){S.fuelT=Math.max(.18,(S.top||1)-(S.f-(S.topF||0))*.72);S.fuel+=(S.fuelT-S.fuel)*Math.min(1,dt*4);}
  const cv=document.getElementById("rtcv");if(cv){const W=cv.clientWidth,H=cv.clientHeight,r=Math.min(2,window.devicePixelRatio||1);if(W&&H){if(cv.width!==Math.round(W*r)||cv.height!==Math.round(H*r)){cv.width=Math.round(W*r);cv.height=Math.round(H*r);}const x=cv.getContext("2d");x.setTransform(r,0,0,r,0,0);rtMapPaint(x,W,H,S,now);}}
  if(S.x&&S.x.canvas.isConnected&&!S.hold){const t=RMQ?0:now-S.t0;S.x.setTransform(1,0,0,1,0,0);S.x.clearRect(0,0,RW*RS,RH*RS);roadDraw(S.x,S,t);}
  const q=document.getElementById("rtkm");if(q){const km=Math.round(S.plan.D.km*S.f);if(q._v!==km){q._v=km;q.textContent=km.toLocaleString("en-US")+" / "+S.plan.D.km.toLocaleString("en-US");}const b=document.getElementById("rtbar");if(b)b.style.width=(S.f*100).toFixed(1)+"%";const g=document.getElementById("rtfuel");if(g)g.style.setProperty("--f",(S.fuel*100).toFixed(0)+"%"),g.classList.toggle("lo",S.fuel<.34);}},
 rtDraw(){const S=this.st,el=this.el(),D=S.plan.D,bus=S.plan.car==="none";el.classList.add("rtg");el.innerHTML=`<div class="rtw" style="--rc:${(typeof RG!=="undefined"&&RG[D.r]||{}).col||"#d9a21b"}"><div class="rtmap"><canvas id="rtcv"></canvas>
   <div class="rthud"><div class="rtdest"><b>${esc(D.name)}</b><div class="rtroad"><i id="rtbar"></i>${S.marks.map(m=>`<u style="left:${(m.i/S.road.N*100).toFixed(1)}%"></u>`).join("")}</div><small><span id="rtkm">0</span> ${"กม."}</small></div><button class="btn sm" data-rd="skip">${"ข้าม"} ▸▸</button></div>
   <div class="rtchips"><span class="rtchip" id="rtcash">${PIC("coin")}<b class="num">${fmt(S.cash)}</b></span>${bus?"":`<span class="rtchip rtf" id="rtfuel">${rtImg("ic_pump",1.25)}<i class="rtgau"></i></span>`}</div></div>
   <div class="rtscn"><canvas id="rdcv" width="${RW*RS}" height="${RH*RS}"></canvas></div><div class="rtsay rd-say"></div></div>`;S.x=document.getElementById("rdcv").getContext("2d");
  const sc=el.querySelector(".rtscn");mcAnim(sc,[{transform:"scale(.2)",opacity:0},{transform:"scale(1.05)",opacity:1,offset:.7},{transform:"none"}],{duration:300,delay:260,easing:"steps(8)",fill:"backwards"});this.rtSay();},
 rtSay(){const S=this.st,e=document.querySelector("#roadtrip .rtsay"),l=S.seg[S.s][S.i];if(!e)return;const who=l.n!=="nar",im=l.n==="coach"?faceSrc("coach","happy"):who?faceSrc(l.n,"happy","casual"):"";e.classList.toggle("nar",!who);e.innerHTML=who?`<img src="${im}" alt=""><div><b>${esc(rtNm(l.n))}</b><p>${esc(l.t)}</p></div><i class="rtnx">▸</i>`:`<p>${esc(l.t)}</p><i class="rtnx">▸</i>`;
  mcAnim(e.firstElementChild,[{transform:"translateY(8px)",opacity:0},{transform:"none",opacity:1}],{duration:130,easing:"steps(4)"});if(who)RMK.sfx("tick");},
 next(){const S=this.st;if(!S||S.phase!=="drive"||S.hold||S.card)return;const L=S.seg[S.s];if(S.i<L.length-1){S.i++;S.lineAt=performance.now();if(L[S.i].sign&&S.signAt==null){S.signAt=performance.now()-S.t0;}this.rtSay();return;}
  if(S.s<S.seg.length-1){this.rtStop(S.s);return;}this.rtArrive();},
 /* a "?" space: the wheel turns, one of the four games stops */
 rtStop(i){const S=this.st,m=S.marks[i],w=document.querySelector("#roadtrip .rtw");S.hold=1;S.f=m.i/S.road.N;S.fv=0;RMK.sfx("whstamp");if(!w){this.rtOn(i);return;}
  const K=S.plan.car==="none"?["food","photo"]:["drive","pump","food","photo"],c=document.createElement("div");c.className="rtstop";const show=k=>{const q=RT_GAMES[k];c.innerHTML=`<div class="rtcardb"><h3>${"จุดแวะ"}</h3><div class="rtreel">${rtImg(q[2],4)}</div><b>…</b></div>`;};show(K[0]);w.appendChild(c);mcAnim(c.firstElementChild,[{transform:"scale(.4)",opacity:0},{transform:"scale(1.06)",opacity:1,offset:.7},{transform:"none"}],{duration:220,easing:"steps(6)"});
  const land=()=>{if(this.st!==S||!c.isConnected)return;const q=RT_GAMES[m.g];c.innerHTML=`<div class="rtcardb on"><h3>${esc(q[0])}</h3><div class="rtreel">${rtImg(q[2],5)}</div><p>${esc(q[1])}</p><div class="rtft"><button class="btn" data-rd="pass">${"ขับผ่าน"}</button><button class="btn primary" data-rd="play">${"เล่นเลย"} ▸</button></div></div>`;RMK.sfx("good");mcAnim(c.querySelector(".rtreel"),[{transform:"scale(1.5)"},{transform:"scale(.92)",offset:.6},{transform:"none"}],{duration:240,easing:"steps(6)"});};
  if(RMK.calm()){land();return;}let n=0,k=0;const T=9,tick=()=>{if(this.st!==S||!c.isConnected)return;if(n++>=T){land();return;}k=(k+1)%K.length;const r=c.querySelector(".rtreel");if(r){r.innerHTML=rtImg(RT_GAMES[K[k]][2],4);mcAnim(r.firstElementChild,[{transform:"translateY(-22px)",opacity:.3},{transform:"none",opacity:1}],{duration:60,easing:"steps(3)"});}RMK.sfx("tick");setTimeout(tick,46+n*n*2.1);};setTimeout(tick,160);},
 rtPlay(){const S=this.st,m=S.marks[S.s],M=RT_PLAY[m.g];document.querySelectorAll("#roadtrip .rtstop").forEach(e=>e.remove());const ids=S.riders.slice();trWipe({left:0,top:0,width:innerWidth,height:innerHeight},0,0,"#0f0a1e",240);
  M.open({r:S.r,time:S.time,wet:S.wet,car:S.plan.car,dest:S.dest,ids,coach:!G||roadCoachIn(G)},res=>{if(this.st!==S)return;this.rtPaid(res||{n:0,coin:0},m.g);this.rtOn(S.s);});},
 /* what a stop is worth: a little rest, a little cheer, pocket money */
 rtPaid(res,g){const S=this.st,n=res.n||0,c=Math.round(res.coin||0);if(G&&!S.demo){for(const f of roadRiders(G)){f.fatigue=Math.max(0,(f.fatigue||0)-n);f.morale=Math.min(100,(f.morale||0)+n);}if(c>0){G.cash+=c;S.cash=G.cash;}if(res.ph&&G.region){const P=G.region.photos=G.region.photos||{},o=P[S.dest];if(!o||res.ph.n>=o.n)P[S.dest]=res.ph;}save();}
  if(g==="pump"){S.top=1;S.topF=S.f;}const e=document.getElementById("rtcash");if(e&&c>0){const r=e.getBoundingClientRect();for(let i=0;i<Math.min(9,2+c/30);i++){const k=document.createElement("i");k.className="payc";k.style.width="20px";k.innerHTML=PIC("coin");document.body.appendChild(k);const x0=innerWidth/2+(Math.random()-.5)*120,y0=innerHeight*.55;const A=mcAnim(k,[{transform:`translate(${x0}px,${y0}px) scale(.5)`,opacity:0},{transform:`translate(${x0}px,${y0-50}px) scale(1.2)`,opacity:1,offset:.3},{transform:`translate(${r.left+8}px,${r.top+4}px) scale(.7)`,opacity:1}],{duration:560,delay:i*46,easing:"ease-in",fill:"both"});if(A)A.onfinish=()=>k.remove();else k.remove();}setTimeout(()=>{const b=document.querySelector("#rtcash b");if(b)b.textContent=fmt(S.cash);mcAnim(e,[{transform:"scale(1)"},{transform:"scale(1.18)"},{transform:"none"}],{duration:240,easing:"steps(6)"});RMK.sfx("coin");},600);}
  else if(e){const b=e.querySelector("b");if(b)b.textContent=fmt(S.cash);}if(n)toast(`${"หายล้า"} −${n} · ${"กำลังใจ"} +${n}`);},
 rtOn(i){const S=this.st;document.querySelectorAll("#roadtrip .rtstop").forEach(e=>e.remove());S.marks[i].done=1;S.hold=0;S.s=i+1;S.i=0;S.lineAt=performance.now();this.rtSay();},
 /* the town gate: a name, what is waiting there, and the curtain */
 rtArrive(){const S=this.st;if(S.card)return;S.card=1;S.f=1;const D=S.plan.D,Q=typeof rgQuest==="function"&&G&&G.region?rgQuest(G,S.dest):[],w=document.querySelector("#roadtrip .rtw");if(!w){this.finish();return;}
  const bg=S.dest==="chanthaburi"?"bg_region_east":D.final?`bg_region_${{north:"north",isan:"northeast",central:"central",south:"south"}[D.r]}`:`bg_ring_${S.dest}`,c=document.createElement("button");c.className="rtarr";c.dataset.rd="in";c.style.setProperty("--rc",(RG[D.r]||{}).col||"#d9a21b");
  c.innerHTML=`<i class="rtbg" style="background-image:url(${ASSET}${bg}.webp)"></i><span class="rtgate"><small>${esc((RG[D.r]||{}).name||"")}</small><b>${esc(D.name)}</b>${RTi["st_"+S.dest]?rtImg("st_"+S.dest,3):rtImg("st_final",3)}</span>${Q.length?`<span class="rtqs">${Q.map(q=>`<em class="${q.k}">${q.ic}<span><small>${q.h}</small>${esc(q.t)}</span></em>`).join("")}</span>`:""}`;w.appendChild(c);RMK.sfx("good");
  mcAnim(c.querySelector(".rtbg"),[{clipPath:"inset(50% 0 50% 0)"},{clipPath:"inset(0 0 0 0)"}],{duration:260,easing:"steps(8)"});mcAnim(c.querySelector(".rtgate"),[{transform:"translateY(-120%)"},{transform:"translateY(8%)",offset:.7},{transform:"none"}],{duration:380,delay:160,easing:"steps(10)",fill:"backwards"});[...c.querySelectorAll("em")].forEach((e,i)=>mcAnim(e,[{transform:"translateX(-40px)",opacity:0},{transform:"none",opacity:1}],{duration:200,delay:520+i*140,easing:"steps(6)",fill:"backwards"}));
  S.arrT=setTimeout(()=>this.rtIn(),Q.length?2900:1900);},
 rtIn(){const S=this.st;if(!S||S.phase!=="drive")return;clearTimeout(S.arrT);this.finish();trWipe({left:0,top:0,width:innerWidth,height:innerHeight},0,0,"#0f0a1e",320);}});
{const _a=ROAD.act,_c=ROAD.close,_d=ROAD.draw;ROAD.act=function(a,v){const S=this.st;if(S&&S.phase==="drive"){if(a==="play"){this.rtPlay();return;}if(a==="pass"){RMK.sfx("ui");this.rtOn(S.s);return;}if(a==="in"){this.rtIn();return;}if(a==="skip"){clearTimeout(S.arrT);Object.values(RT_PLAY).forEach(M=>M.st&&M.shut());}}return _a.apply(this,arguments);};
 ROAD.draw=function(){const S=this.st;if(S&&S.phase==="drive"){this.rtDraw();return;}const e=document.getElementById("roadtrip");if(e)e.classList.remove("rtg");return _d.apply(this,arguments);};
 ROAD.close=function(){if(this.st)clearTimeout(this.st.arrT);return _c.apply(this,arguments);};}

/* v1.91.567: the four short games of the road. Each one is a window that pops up over the map (like a board game), under half a minute, one verb, no button mashing, can always be driven past.
   They hand back {n: 0–3 stars, coin, ph}: the trip turns that into a little rest, a little cheer and pocket money — never anything a fight depends on. */
const RT_PLAY={};
const RTM={
 /* the common part of every window */
 make(id,ic,T){return {id,st:null,el(){return document.getElementById(this.id);},
  open(o,done){const el=RMK.shell(this.id);el.classList.add("rtp");el.style.setProperty("--rc",(RG[o.r]||{}).col||"#d9a21b");this.st={...o,done,phase:"intro",t:0};this.init(this.st);
   el.onclick=e=>{const b=e.target.closest("[data-rg]");if(!b)return;const k=b.dataset.rg;if(k==="go")this.start();else if(k==="end")this.close();else this.press&&this.press(k,b.dataset.v);};
   if(!this.kd){this.kd=e=>{if(!this.st)return;if(this.st.phase!=="play"){if((e.key===" "||e.key==="Enter")&&!e.repeat){e.preventDefault();e.stopPropagation();const b=RMK.q(this,".rmctl .btn.primary");b&&b.click();}return;}this.key&&this.key(e);};document.addEventListener("keydown",this.kd,true);}
   el.oncontextmenu=e=>e.preventDefault();RMK.music(this.st,"mini");RMK.hud(this,`${rtImg(ic,1.6)}<b class="sp">${esc(T)}</b><span id="${id}n"></span>`);RMK.pan(this,this.intro(this.st));RMK.ctl(this,`<button class="btn primary" data-rg="go">${"เริ่ม"} ▸</button>`);
   mcAnim(el.querySelector(".rmbox"),[{transform:"scale(.3)",opacity:0},{transform:"scale(1.05)",opacity:1,offset:.7},{transform:"none"}],{duration:260,easing:"steps(8)"});RMK.sfx("pop");RMK.loop(this);},
  start(){const S=this.st;S.phase="play";S.t=0;RMK.pan(this,"");this.begin(S);},
  over(n,head,lines,coin,ph){const S=this.st;if(S.phase==="end")return;S.phase="end";S.res={n,coin:coin||0,ph};RMK.pan(this,`<h3>${esc(head)}</h3>${RMK.stars(n)}<div class="res">${lines.map(l=>`<span>${l}</span>`).join("")}${coin?`<span class="goldt">+${fmt(coin)}</span>`:""}</div>`);RMK.ctl(this,`<button class="btn primary" data-rg="end">${"ไปต่อ"} ▸</button>`);RMK.sfx(n>=3?"level":n>=2?"good":"ui");},
  num(h){const e=document.getElementById(this.id+"n");if(e&&e._h!==h){e._h=h;e.innerHTML=h;}},
  shut(){const S=this.st,el=this.el();if(this.off)this.off();this.st=null;if(el)el.remove();if(S)RMK.back(S);},
  close(){const S=this.st;if(!S)return;const r=S.res,d=S.done;this.shut();d&&d(r);},
  skip(){}};}};
/* ---------- 1) the road ahead: three lanes, pick up what the region is known for, leave the stones where they are ---------- */
const RT_ROADS={north:{it:["it_straw","it_orange"],hz:["hz_rock","hz_cone"]},isan:{it:["it_chick","it_rice"],hz:["cr_buffalo","hz_hole"]},central:{it:["it_banana","it_palm"],hz:["hz_cone","hz_hole"]},south:{it:["it_coco","it_mango"],hz:["hz_puddle","hz_cone"]}};
RT_PLAY.drive=Object.assign(RTM.make("rtdrive","ic_wheel","ทางข้างหน้า"),{T:17,
 init(S){S.car=S.car==="none"?"minibus":S.car;S.lane=1;S.ly=1;S.d=0;S.v=80;S.got=0;S.hit=0;S.cb=0;S.coin=0;S.O=[];S.all=0;const r=mulberry32(Date.now()%1e9),A=RT_ROADS[S.r];let at=150,pl=1;
  while(at<this.T*100-60){const h=r()<.78?Math.floor(r()*3):-1;let l=Math.floor(r()*3);if(l===h)l=(l+1+Math.floor(r()*2))%3;if(Math.abs(l-pl)>1&&r()<.6&&1!==h)l=1;pl=l;const n=2+Math.floor(r()*2);for(let i=0;i<n;i++){const c=r()<.24;S.O.push({at:at+i*15,l,k:c?"it_coin":A.it[Math.floor(r()*2)],g:1,c});S.all++;}
   if(h>=0)S.O.push({at:at+4+r()*20,l:h,k:A.hz[r()<.6?0:1],g:0,wk:0});if(r()<.2){const q=[0,1,2].find(q=>q!==h&&q!==l);if(q!=null)S.O.push({at:at+26,l:q,k:A.hz[1],g:0});}at+=74+r()*22;}},
 intro:S=>RMK.who(S.ids.find(id=>CANON_IDS.includes(id))||"kati","happy","แตะบนหรือล่างของจอเพื่อเปลี่ยนเลน เก็บของฝาก แล้วหลบของบนถนนค่ะ"),
 begin(){RMK.ctl(this,`<button class="btn" data-rg="up" aria-label="ขึ้น">▲</button><button class="btn" data-rg="dn" aria-label="ลง">▼</button>`);const st=RMK.q(this,".rmst");st.onpointerdown=e=>{const S=this.st;if(!S||S.phase!=="play")return;e.preventDefault();S.py=e.clientY;S.pd=1;const r=st.getBoundingClientRect(),y=e.clientY-r.top;S.tapY=y;S.mv=0;};
  st.onpointermove=e=>{const S=this.st;if(!S||!S.pd)return;const d=e.clientY-S.py;if(Math.abs(d)>26){this.go(d>0?1:-1);S.py=e.clientY;S.mv=1;}};st.onpointerup=st.onpointercancel=()=>{const S=this.st;if(!S||!S.pd)return;S.pd=0;if(!S.mv&&S.vy!=null)this.go(S.tapY>S.vy-(S.gap||40)*.35?1:-1);};},
 go(d){const S=this.st;if(!S||S.phase!=="play")return;const l=Math.max(0,Math.min(2,S.lane+d));if(l!==S.lane){S.lane=l;S.tl=d;RMK.sfx("whsweep");}},
 press(k){if(k==="up")this.go(-1);if(k==="dn")this.go(1);},key(e){if(/ArrowUp|^w$/i.test(e.key)){e.preventDefault();e.stopPropagation();this.go(-1);}else if(/ArrowDown|^s$/i.test(e.key)){e.preventDefault();e.stopPropagation();this.go(1);}},
 step(dt,now){const S=this.st;S.dt=dt;const run=S.phase==="play";if(run){S.t+=dt;S.slow=Math.max(0,(S.slow||0)-dt);S.v+=((S.slow?46:88+S.t*1.5)-S.v)*Math.min(1,dt*5);}else S.v+=((S.phase==="end"?0:42)-S.v)*Math.min(1,dt*2);S.d+=S.v*dt;S.ly+=(S.lane-S.ly)*Math.min(1,dt*13);S.shake=Math.max(0,(S.shake||0)-dt);
  if(!run)return;for(const o of S.O){if(o.x||S.gx==null)continue;const X=o.at-(S.d-(S.d0==null?(S.d0=S.d,S.d0):S.d0));if(X<-6||X>19)continue;if(Math.abs(o.l-S.ly)>.46)continue;o.x=now;const px=S.vx+X*S.k*.5,py=S.LY(o.l)-22*S.k*.4;
    if(o.g){S.got++;S.cb++;if(o.c)S.coin+=20;RMK.sfx(o.c?"coin":"whrise"+Math.min(8,S.cb));RMK.burst(S,px,py,o.c?12:8,o.c?["#ffd34d","#fff3b0"]:["#fff","#ffd34d","#a8e67a"],130,220,.5,5);if(S.cb%5===0)RMK.pop(this,px,py-34,`${S.cb} ${"ชิ้นติด!"}`,"p");}
    else{S.hit++;S.cb=0;S.slow=.7;S.shake=.35;RMK.sfx("hit");buzz&&buzz(25);RMK.pop(this,px,py-30,"โอ๊ย!","m");RMK.burst(S,px,py,14,["#cfc6e6","#8a8498","#f6ecd4"],170,260,.6,6);}}
  this.num(`${rtImg(RT_ROADS[S.r].it[0],1.4)} <b>${S.got}</b>/${S.all}`);if(S.t>=this.T){const q=S.got/Math.max(1,S.all),n=q>=.72&&S.hit<=2?3:q>=.45?2:1;this.over(n,n===3?"ของฝากเต็มรถ!":n===2?"ได้ของติดมือเพียบ":"ถึงช้านิดแต่ถึงนะ",[`${"เก็บได้"} ${S.got}/${S.all}`,`${"ชน"} ${S.hit}`],S.coin);}},
 paint(x,W,H,now){const S=this.st,wide=W>H*1.25,rh=Math.round(Math.max(96,Math.min(250,H*(wide?.46:.36)))),vg=Math.round(rh*.12),top=H-rh-vg,k=Math.max(W/(RW-4),Math.min(W/170,top/112)),sh=S.shake?(Math.random()-.5)*9*S.shake/.35:0,run=S.phase!=="intro";S.k=k;x.save();x.translate(0,Math.round(sh));
  const B=rtBack(S.r,S.time,S.wet,S.d*1.15,now),sw=Math.min(RW*RS,W/k*RS),shh=Math.min(134*RS,top/k*RS),dh=shh*k/RS;x.fillStyle=ROAD_SKY[S.wet?"wet":S.time][0];x.fillRect(0,0,W,top);x.imageSmoothingEnabled=false;x.drawImage(B,0,134*RS-shh,sw,shh,0,Math.round(top-dh),W,Math.round(dh)+1);
  const nt=S.time==="night",as=nt?"#2a2738":S.time==="dusk"?"#453d4c":"#4e4a58";x.fillStyle="#1c1230";x.fillRect(0,top-3,W,rh+6);x.fillStyle=as;x.fillRect(0,top,W,rh);x.fillStyle="rgba(255,255,255,.06)";x.fillRect(0,top,W,Math.round(rh*.08));x.fillStyle="#f2c94c";x.fillRect(0,top+3,W,3);x.fillStyle="#f2f2f2";x.fillRect(0,top+rh-6,W,3);
  const sp=k*.92,off=S.d*sp,lh=rh/3;for(const j of [1,2])for(let i=-1;i<W/(46*k*.5)+2;i++){const a=i*46*k*.5-(off%(46*k*.5));x.fillStyle="rgba(255,255,255,.75)";x.fillRect(Math.round(a),Math.round(top+lh*j-1.5),Math.round(20*k*.5),3);}
  x.fillStyle=nt?"#1d3a24":"#4f8a3a";x.fillRect(0,top+rh,W,vg+4);x.fillStyle=nt?"#2a5230":"#6fae4a";for(let i=-1;i<W/14+1;i++){const a=i*14-(off*1.05%14);x.fillRect(Math.round(a),top+rh+((i&1)?3:7),5,4);}
  const LY=S.LY=l=>top+lh*(l+.82),vs=Math.min(lh/24,W/150),vx=S.vx=Math.round(W*.21),vy=LY(S.ly);S.vy=vy-lh*.4;S.gap=lh;S.gx=1;const u=sp;
  if(S.wet){x.fillStyle="rgba(200,225,255,.16)";for(let i=0;i<5;i++)x.fillRect(wrapX(i*131-off,W+80)-40,top+lh*(.4+i%3),60,4);}
  const D0=S.d0==null?S.d:S.d0,draw=[];if(S.phase==="play"||S.phase==="end")for(const o of S.O){const X=vx+(o.at-(S.d-D0))*u;if(X<-60||X>W+60)continue;if(o.x&&o.g)continue;draw.push({y:LY(o.l),f:()=>{const c=rtI(o.k),s=Math.max(1.6,lh/(o.g?25:23)),b=o.g?Math.sin(now/170+o.at)*3-lh*.16:0;x.fillStyle="rgba(10,6,20,.3)";x.beginPath();x.ellipse(X,LY(o.l)+1,c.width*s*.42,4,0,0,7);x.fill();RMK.put(x,c,X,LY(o.l)+b+(o.x?-Math.min(40,(now-o.x)*.12):0),s,{ay:1,f:o.k==="cr_buffalo",r:o.x?(now-o.x)*.006:0});}});}
  draw.push({y:vy+.5,f:()=>{x.fillStyle="rgba(10,6,20,.35)";x.beginPath();x.ellipse(vx,vy,27*vs,3*vs,0,0,7);x.fill();if(!RMK.calm()&&S.v>10)for(let i=0;i<5;i++){const a=((now/60)+i*7)%34;x.fillStyle=`rgba(240,232,214,${.55-a/62})`;const s=Math.max(3,8-a*.14);x.fillRect(vx-27*vs-a*2.2,vy-5-a*.35,s,s);}
    rtVan(x,S.car,vx,vy-(S.v>10&&Math.sin(now/70)>.6?1.5:0),vs,now,1);if(nt||S.wet){x.save();x.globalCompositeOperation="lighter";const g=x.createLinearGradient(vx+22*vs,0,vx+22*vs+W*.4,0);g.addColorStop(0,"rgba(255,240,180,.34)");g.addColorStop(1,"rgba(255,230,150,0)");x.fillStyle=g;x.beginPath();x.moveTo(vx+22*vs,vy-11*vs);x.lineTo(vx+22*vs+W*.4,vy-24*vs);x.lineTo(vx+22*vs+W*.4,vy+3*vs);x.lineTo(vx+22*vs,vy-6*vs);x.fill();x.restore();}}});
  draw.sort((a,b)=>a.y-b.y).forEach(q=>q.f());if(S.wet&&!RMK.calm()){x.fillStyle="rgba(205,222,250,.5)";for(let i=0;i<40;i++)x.fillRect(wrapX(i*47-now*.3,W+20)-10,wrapX(i*61+now*.9,H+20)-10,2,14);}
  if(S.phase==="play"){const p=Math.min(1,S.t/this.T),bw=W-24;x.fillStyle="#120c22";x.fillRect(12,10,bw,10);x.fillStyle="#ffd34d";x.fillRect(14,12,(bw-4)*p,6);rtVan(x,S.car,14+(bw-4)*p,26,.42,0,1);if(S.t<.9)rtTxt(x,"ไปเลย!",W/2,H*.3,34,"#ffd34d");}
  RMK.parts(S,x,S.dt||.016);x.restore();}});
/* ---------- 2) the pump: hold and let go on the exact baht, then two tyres ---------- */
RT_PLAY.pump=Object.assign(RTM.make("rtpump","ic_pump","แวะปั๊ม"),{
 init(S){S.car=S.car==="none"?"minibus":S.car;S.goal=[300,400,500,600,800][Math.floor(Math.random()*5)];S.amt=0;S.pt=[];S.n=0;S.ev=(ROAD_CAR[S.car]||{}).fuel==="ev";},
 intro:S=>RMK.who("coach","happy",S.ev?"กดค้างชาร์จไฟ ปล่อยให้ตรงยอดเป๊ะ แล้วเติมลมยางสองล้อ":"กดค้างเติมน้ำมัน ปล่อยให้ตรงยอดเป๊ะ แล้วเติมลมยางสองล้อ"),
 begin(S){S.m="fuel";this.btn();const el=this.el(),dn=e=>{const S=this.st;if(!S||S.phase!=="play"||!e.target.closest("[data-hold],.rmst"))return;e.preventDefault();if(S.m==="fuel"&&!S.lock){S.on=1;S.on0=performance.now();}else if(S.m==="air")this.air();},up=()=>{const S=this.st;if(S&&S.on){S.on=0;this.fuel();}};el.onpointerdown=dn;el.onpointerup=el.onpointercancel=el.onpointerleave=up;},
 btn(){const S=this.st;RMK.ctl(this,S.m==="fuel"?`<button class="btn primary" data-hold>${"กดค้าง"}</button>`:`<button class="btn primary" data-hold>${"หยุดเข็ม!"}</button>`);},
 key(e){if(e.key!==" "&&e.key!=="Enter")return;e.preventDefault();e.stopPropagation();if(e.repeat)return;const S=this.st;if(S.m==="air")this.air();else if(!S.lock){if(S.on){S.on=0;this.fuel();}else{S.on=1;}}},
 grade(d,a,b){return d<=a?"p":d<=b?"g":"m";},
 fuel(){const S=this.st;if(S.lock)return;if(S.amt<20){S.amt=0;return;}S.lock=1;const d=Math.abs(S.amt-S.goal),g=this.grade(d,8,45);S.pt.push(g);S.nz=0;RMK.sfx(g==="p"?"level":g==="g"?"good":"miss");RMK.pop(this,S.W*.5,S.H*.32,g==="p"?"เป๊ะ!":g==="g"?"เกือบตรง":S.amt>S.goal?"เกินไปนิด":"ขาดไปหน่อย",g);if(g==="p")RMK.burst(S,S.W*.3,S.H*.5,18,["#ffd34d","#fff","#7dff9a"],180,240,.7,6);setTimeout(()=>{if(this.st!==S)return;S.m="air";S.n=0;S.at=performance.now();S.lock=0;this.btn();},900);},
 psi(now){const S=this.st,w=(now-S.at)/1000*(S.n?1.55:1.15);return Math.abs(((w*1.05)%2)-1);},
 air(){const S=this.st;if(S.lock)return;S.lock=1;const v=this.psi(performance.now()),g=this.grade(Math.abs(v-.68),.055,.13);S.stop=v;S.pt.push(g);RMK.sfx(g==="p"?"level":g==="g"?"good":"miss");RMK.pop(this,S.W*.5,S.H*.3,g==="p"?"32 พอดี!":g==="g"?"ใช้ได้":v>.68?"แข็งไป":"อ่อนไป",g);S.jmp=performance.now();
  setTimeout(()=>{if(this.st!==S)return;S.n++;S.lock=0;S.stop=null;S.at=performance.now();if(S.n>=2)this.fin();},850);},
 fin(){const S=this.st,p=S.pt.reduce((a,g)=>a+(g==="p"?2:g==="g"?1:0),0),n=p>=5?3:p>=3?2:1;this.over(n,n===3?"มือเติมระดับโปร!":n===2?"รถพร้อมวิ่งแล้ว":"วิ่งได้เหมือนกันนะ",[`${"เป๊ะ"} ${S.pt.filter(g=>g==="p").length}/3`],S.pt[0]==="p"?100:0);},
 step(dt,now){const S=this.st;S.dt=dt;if(S.phase!=="play")return;S.t+=dt;if(S.on&&S.m==="fuel"){const h=(now-(S.on0||now))/1000;S.amt+=dt*Math.min(330,120+h*190);if(Math.random()<.3)RMK.sfx("tick");if(S.amt>S.goal+90){S.on=0;this.fuel();}}this.num(S.m==="fuel"?`<b>฿${S.goal}</b>`:`${"ล้อ"} <b>${Math.min(2,S.n+1)}</b>/2`);},
 paint(x,W,H,now){const S=this.st,fy=Math.round(H*.86),s=Math.min(W/122,H/92,3.6);if(!RMK.cover(x,"bg_gas_station.webp",0,0,W,H,.62,.7,1))RMK.grad(x,0,0,W,H,"#8fb8e0","#e8a06a");RMK.grad(x,0,H*.4,W,H*.6,"rgba(16,10,30,0)","rgba(16,10,30,.42)");
  const px=W*.2,ph=62*s*.62,pw=30*s*.62,vx=W*.64,jm=S.jmp?Math.max(0,1-(now-S.jmp)/260):0;x.fillStyle="rgba(10,6,20,.4)";x.fillRect(px-pw*.8,fy-3,pw*1.6,7);
  /* the pump */
  const bx=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(Math.round(px+a*s*.62),Math.round(fy+b*s*.62),Math.round(w*s*.62),Math.round(h*s*.62));};bx(-17,-64,34,64,"#120c1c");bx(-15,-62,30,60,"#e23b4e");bx(-15,-62,4,60,"#ff7a84");bx(-15,-8,30,6,"#8a1c30");bx(-12,-57,24,20,"#120c1c");bx(-11,-56,22,18,"#0f2a1c");bx(-9,-33,18,9,"#f6ecd4");bx(15,-46,4,22,"#2a2436");
  const led=Math.max(11,s*4.2);x.font=`700 ${led}px "MTM Num","Pixelify Sans",monospace`;x.textAlign="center";x.fillStyle="#7dff9a";x.fillText(S.phase==="intro"?"0":String(Math.round(S.amt)),px,fy-45*s*.62);x.fillStyle="#7a1a2a";x.font=`700 ${Math.max(9,led*.72)}px "IBM Plex Sans Thai",sans-serif`;x.fillText(S.ev?"ไฟ":"น้ำมัน",px,fy-26.4*s*.62);
  /* hose and car */
  const cxr=vx-20*s,hy=fy-13*s;if(S.m!=="air"&&S.phase==="play"){x.strokeStyle="#120c1c";x.lineWidth=5;x.beginPath();x.moveTo(px+17*s*.62,fy-28*s);x.quadraticCurveTo((px+cxr)/2,fy-4*s+(S.on?Math.sin(now/60)*3:0),cxr,hy);x.stroke();x.strokeStyle="#5a527a";x.lineWidth=2;x.stroke();if(S.on)for(let i=0;i<3;i++){const u=((now/420)+i/3)%1,a=px+17*s*.62+(cxr-px-17*s*.62)*u,b=(1-u)*(1-u)*(fy-28*s)+2*(1-u)*u*(fy-4*s)+u*u*hy;x.fillStyle=S.ev?"#8fe0ff":"#ffd34d";x.fillRect(a-3,b-3,6,6);}}
  const cs=Math.min(H*.42,34*s);drawFrame(x,img("coach_daeng_"+(typeof xmasOn==="function"&&xmasOn()?"xmas_":"")+"sheet.webp"),S.pt.length&&S.pt[S.pt.length-1]==="p"?ROW.win:ROW.idle,S.pt.length&&S.pt[S.pt.length-1]==="p"?2+Math.floor(now/160)%2:Math.floor(now/320)%4,W*.41,fy,cs,false);
  x.fillStyle="rgba(10,6,20,.4)";x.beginPath();x.ellipse(vx,fy,28*s,3*s,0,0,7);x.fill();rtVan(x,S.car,vx,fy-(S.on?Math.abs(Math.sin(now/90))*2:0)-jm*8,s,now,1);
    if(S.phase==="play"&&S.m==="fuel"){const v=S.amt/(S.goal+90),bw=W-32,g=S.goal/(S.goal+90);x.fillStyle="#120c22";x.fillRect(14,14,bw+4,26);x.fillStyle="#2a2146";x.fillRect(16,16,bw,22);x.fillStyle="#2f8a4f";x.fillRect(16+bw*(g-45/(S.goal+90)),16,bw*90/(S.goal+90),22);x.fillStyle="#7dff9a";x.fillRect(16+bw*(g-8/(S.goal+90)),16,Math.max(4,bw*16/(S.goal+90)),22);x.fillStyle="#ffd34d";x.fillRect(16,20,bw*Math.min(1,v),14);x.fillStyle="#fff";x.fillRect(14+bw*Math.min(1,v),14,4,26);rtTxt(x,`฿${Math.round(S.amt)}`,W/2,72,30,"#fff");}
  if(S.phase==="play"&&S.m==="air"){const v=S.stop!=null?S.stop:this.psi(now),R=Math.min(W*.24,H*.2,96),cx=W/2,cy=Math.max(R+34,H*.3),A=q=>Math.PI*(1.12+q*.76*1.02);x.lineCap="butt";for(const [w,c,a,b] of [[24,"#120c22",-.03,1.03],[18,"#5a527a",0,1],[18,"#2f8a4f",.55,.81],[18,"#7dff9a",.625,.735]]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.arc(cx,cy,R,A(a),A(b));x.stroke();}
   const a=A(v);x.strokeStyle="#120c22";x.lineWidth=9;x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(a)*(R-6),cy+Math.sin(a)*(R-6));x.stroke();x.strokeStyle="#ffd34d";x.lineWidth=5;x.stroke();x.fillStyle="#e23b4e";x.beginPath();x.arc(cx,cy,9,0,7);x.fill();rtTxt(x,String(Math.round(12+v*29.4)),cx,cy+34,26,"#fff");
   const wx=vx+(S.n?14.5:-16.5)*s;x.strokeStyle="#ffd34d";x.lineWidth=3;x.strokeRect(Math.round(wx-6*s-3+Math.sin(now/120)*2),Math.round(fy-9*s),12*s+6,10*s);}
  RMK.parts(S,x,S.dt||.016);}});
/* ---------- 3) the food stall: who ordered what ---------- */
const RT_MENU={north:["khaosoi","saiua","ngiao","nong"],isan:["somtam","gaiyang","sticky","larb"],central:["boat","padthai","mokaeng","khaochae"],south:["khaoyam","roti","friedch","chachak"]};
const RT_FN={khaosoi:"ข้าวซอย",saiua:"ไส้อั่ว",ngiao:"ขนมจีนน้ำเงี้ยว",nong:"น้ำพริกหนุ่ม",somtam:"ส้มตำ",gaiyang:"ไก่ย่าง",sticky:"ข้าวเหนียว",larb:"ลาบ",boat:"ก๋วยเตี๋ยวเรือ",padthai:"ผัดไทย",mokaeng:"ขนมหม้อแกง",khaochae:"ข้าวแช่",khaoyam:"ข้าวยำ",roti:"โรตี",friedch:"ไก่ทอดหาดใหญ่",chachak:"ชาชัก"};
RT_PLAY.food=Object.assign(RTM.make("rtfood","ic_food","ร้านข้างทาง"),{
 init(S){const P=S.ids.filter(id=>G&&G.F[id]).slice(0,S.coach?3:4).map(id=>({id,n:rtNm(id),f:faceSrc(id,"happy","casual"),sh:()=>sheetFor(G.F[id])}));if(S.coach)P.push({id:"coach",n:"ครูแดง",f:faceSrc("coach","happy"),sh:()=>img("coach_daeng_"+(typeof xmasOn==="function"&&xmasOn()?"xmas_":"")+"sheet.webp")});
  for(const [k,n] of [["wit","ลุงโต๊ะข้างๆ"],["som","พี่โต๊ะข้างๆ"]])if(P.length<3)P.push({id:k,n,sh:()=>img("staff_"+k+"_sheet.webp")});S.Q=P;S.ok=0;S.bad=0;S.rd=0;S.tot=0;},
 intro:S=>RMK.who("coach","happy","ดูให้ดีว่าใครสั่งอะไร พออาหารมาก็แตะคนให้ถูก"),
 begin(){const st=RMK.q(this,".rmst");st.onpointerdown=e=>{const S=this.st;if(!S||S.phase!=="play"||!S.ask||!S.PX)return;const X=e.clientX-st.getBoundingClientRect().left;let b=0,m=1e9;S.PX.forEach((q,i)=>{const d=Math.abs(q-X);if(d<m){m=d;b=i;}});this.press("p",b);};this.round();},
 round(){const S=this.st,M=RT_MENU[S.r].slice();for(let i=M.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[M[i],M[j]]=[M[j],M[i]];}S.Q.forEach((p,i)=>{p.o=M[i%M.length];p.done=0;p.r=null;});S.ord=S.Q.map((_,i)=>i).sort(()=>Math.random()-.5);S.show=performance.now();S.showT=S.rd?1700:2500;S.ask=null;S.tot+=S.Q.length;RMK.ctl(this,`<button class="btn" disabled>${"จำให้ดี…"}</button>`);RMK.sfx("pop");},
 serve(){const S=this.st,i=S.ord.shift();if(i==null){S.rd++;S.ask=null;if(S.rd>=2)setTimeout(()=>{if(this.st===S)this.fin();},500);else setTimeout(()=>{if(this.st===S)this.round();},650);return;}S.ask={o:S.Q[i].o,t:performance.now()};RMK.ctl(this,S.Q.map((p,j)=>`<button class="btn rtpb" data-rg="p" data-v="${j}" ${p.done?"disabled":""}>${p.f?`<img src="${p.f}" alt="">`:""}<span>${esc(p.n)}</span></button>`).join(""));this.el()._at=0;},
 press(k,v){const S=this.st;if(k!=="p"||!S||S.phase!=="play"||!S.ask)return;const p=S.Q[+v];if(!p||p.done)return;const good=p.o===S.ask.o,X=S.PX?S.PX[+v]:S.W/2;if(good){S.ok++;p.done=1;p.r={g:1,t:performance.now()};RMK.sfx("whrise"+Math.min(8,S.ok));RMK.pop(this,X,S.PY||120,"ใช่เลย!","p");RMK.burst(S,X,(S.PY||120)+30,12,["#ffd34d","#ff8ac0","#fff"],150,220,.6,5);}
  else{S.bad++;p.r={g:0,t:performance.now()};const w=S.Q.find(q=>q.o===S.ask.o&&!q.done);if(w){w.done=1;w.r={g:2,t:performance.now()};}RMK.sfx("miss");RMK.pop(this,X,S.PY||120,"ไม่ใช่ของฉัน","m");}S.ask=null;setTimeout(()=>{if(this.st===S)this.serve();},560);},
 key(e){const n=+e.key;if(n>=1&&n<=4){e.preventDefault();e.stopPropagation();this.press("p",n-1);}},
 fin(){const S=this.st,n=S.bad<=0?3:S.ok/S.tot>=.6?2:1;this.over(n,n===3?"จำแม่นทุกจาน!":n===2?"อิ่มกันทั้งโต๊ะ":"สลับจานกันนิดหน่อย",[`${"เสิร์ฟถูก"} ${S.ok}/${S.tot}`],0);},
 step(dt,now){const S=this.st;S.dt=dt;if(S.phase!=="play")return;if(S.show&&now-S.show>S.showT){S.show=0;this.serve();}this.num(`${"ถูก"} <b>${S.ok}</b>`);},
 skip(dt){const S=this.st;if(S.show)S.show+=dt*1000;},
 paint(x,W,H,now){const S=this.st,bg={north:"bg_night_north",isan:"bg_night_isan",central:"bg_market_morning",south:"bg_night_south"}[S.r]+".webp";if(!RMK.cover(x,bg,0,0,W,H,.5,.55,1.1))RMK.grad(x,0,0,W,H,"#2a1d4a","#5a3a5a");RMK.grad(x,0,0,W,H,"rgba(16,10,30,.12)","rgba(16,10,30,.5)");
  const n=S.Q.length,ty=Math.round(H*.68),gp=Math.min(W/(n+.15),150),x0=W/2-gp*(n-1)/2,ch=Math.min(gp*1.42,H*.4,170);S.PX=S.Q.map((_,i)=>x0+gp*i);S.PY=ty-ch*.95;
  for(let i=0;i<W/34+1;i++){x.fillStyle=i%2?"#f6ede0":"#e23b4e";x.fillRect(i*34-6,0,34,20);x.beginPath();x.arc(i*34+11,20,17,0,Math.PI);x.fill();}
  S.Q.forEach((p,i)=>{const X=S.PX[i],hap=p.r&&p.r.g===1&&now-p.r.t<700,no=p.r&&p.r.g===0&&now-p.r.t<420;try{drawFrame(x,p.sh(),hap?ROW.win:ROW.idle,hap?2+Math.floor(now/130)%2:Math.floor(now/300+i)%4,X+(no?Math.sin(now/28)*5:0),ty+ch*.2-(hap?Math.abs(Math.sin(now/90))*8:0),ch,i>=n/2);}catch(e){}});
  x.fillStyle="#120c1c";x.fillRect(0,ty-2,W,H-ty+2);x.fillStyle="#8a5a34";x.fillRect(0,ty,W,8);x.fillStyle="#b87a48";x.fillRect(0,ty,W,3);for(let i=0;i<W/22+1;i++)for(let j=0;j<Math.ceil((H-ty-8)/22);j++){x.fillStyle=(i+j)%2?"#f2e8d8":"#c8404e";x.fillRect(i*22,ty+8+j*22,22,22);}RMK.grad(x,0,ty+8,W,H-ty,"rgba(20,8,16,0)","rgba(20,8,16,.45)");
  S.Q.forEach((p,i)=>{const X=S.PX[i];rtTxt(x,p.n,X,ty+30,Math.min(16,gp*.17),"#fff");if(p.done){const c=rtI("fd_"+p.o);RMK.put(x,c,X,ty+4,Math.max(2,gp/42),{ay:1});}
   if(S.show){const c=rtI("fd_"+p.o),q=Math.min(1,(now-S.show)/140),bw=Math.min(gp*.92,96)*q,bh=bw*.78,by=Math.max(28,S.PY-bh-6);x.fillStyle="#1c1230";x.fillRect(X-bw/2-3,by-3,bw+6,bh+6);x.fillStyle="#fff8ea";x.fillRect(X-bw/2,by,bw,bh);x.fillStyle="#fff8ea";RMK.poly(x,"#fff8ea",X-6,by+bh,X+6,by+bh,X,by+bh+10);if(q>=1)RMK.put(x,c,X,by+bh/2,bw/30);}});
  if(S.show&&S.phase==="play"){const q=1-(now-S.show)/S.showT;x.fillStyle="#120c22";x.fillRect(W*.2-2,H-20,W*.6+4,12);x.fillStyle="#ffd34d";x.fillRect(W*.2,H-18,W*.6*Math.max(0,q),8);}
  if(S.ask){const c=rtI("fd_"+S.ask.o),q=Math.min(1,(now-S.ask.t)/180),Y=H-(H-ty)*.36,s=Math.min(5,W/90);RMK.put(x,c,W/2+(1-q)*W*.5,Y,s);rtTxt(x,RT_FN[S.ask.o]+" "+"ของใคร?",W/2,H-12,Math.min(22,W*.056),"#ffd34d");}
  RMK.parts(S,x,S.dt||.016);}});
/* ---------- 4) the view point: one picture with everybody smiling ---------- */
const RT_VIEW={north:"bg_mountain.webp",isan:"bg_lotuslake.webp",central:"bg_region_central.webp",south:"bg_samila.webp"},RT_BOMB={north:"cr_elephant",isan:"cr_buffalo",central:"cr_monkey",south:"cr_hornbill"};
/* the same painter for the live view, the print and the page in the travel book: P = [[id, smiling]], b = who walked in */
function rtGroup(x,W,H,o,now){RMK.cover(x,RT_VIEW[o.r]||"bg_mountain.webp",0,0,W,H,.5,.62,1.05)||RMK.grad(x,0,0,W,H,"#8fc8f0","#6aa84a");RMK.grad(x,0,H*.55,W,H*.45,"rgba(16,10,30,0)","rgba(16,10,30,.3)");const n=o.P.length,ch=Math.min(H*.6,W/(n*.44+.6)),gp=Math.min(ch*.56,(W-ch*.52)/Math.max(1,n-1||1)),fy=H*.93;
 o.P.forEach((p,i)=>{const X=W/2+(i-(n-1)/2)*gp,sh=p.id==="coach"?img("coach_daeng_"+(typeof xmasOn==="function"&&xmasOn()?"xmas_":"")+"sheet.webp"):G&&G.F[p.id]?sheetFor(G.F[p.id]):null;if(!sh)return;x.fillStyle="rgba(10,6,20,.3)";x.beginPath();x.ellipse(X,fy,ch*.2,ch*.04,0,0,7);x.fill();const f=Math.floor((now||0)/150+i);
  if(p.ok)drawFrame(x,sh,ROW.win,2+(now?f%2:i%2),X,fy-(now?Math.abs(Math.sin(now/130+i))*ch*.04:0),ch,i>=n/2);else drawFrame(x,sh,p.m===1?ROW.walk:ROW.idle,p.m===1?f%4:0,X,fy,ch,p.m===2?i<n/2:i>=n/2);
  if(!p.ok&&now){rtTxt(x,p.m===0?"z z":p.m===1?"?":"…",X+ch*.16,fy-ch*.86,Math.max(12,ch*.15),"#cfe6ff");}});
 if(o.b!=null){const c=rtI(RT_BOMB[o.r]),s=ch/28;RMK.put(x,c,o.b*W,fy+ch*.07,s,{ay:1});}}
RT_PLAY.photo=Object.assign(RTM.make("rtphoto","ic_cam","จุดชมวิว"),{
 init(S){S.Q=S.ids.filter(id=>G&&G.F[id]).slice(0,S.coach?4:5).map(id=>({id,n:rtNm(id)}));if(S.coach)S.Q.push({id:"coach",n:"ครูแดง"});S.sh=3;S.best=null;S.c0=performance.now();this.cyc(S,0);},
 /* a cycle: somebody blinks, looks away, asks something — and once in it, everybody smiles */
 cyc(S,k){S.k=k;S.len=2.5-Math.min(2,k)*.12;S.win=.75+Math.random()*(S.len-1.7);S.wl=.74-Math.min(3,k)*.05;S.bad=S.Q.map(()=>({m:Math.floor(Math.random()*3)}));S.f0=Math.floor(Math.random()*S.Q.length);S.f1=Math.floor(Math.random()*S.Q.length);S.bomb=k%3===2;},
 intro:S=>RMK.who(S.ids.find(id=>CANON_IDS.includes(id))||"mali","happy","มีฟิล์มสามใบ รอให้ทุกคนยิ้มพร้อมกันแล้วค่อยกดนะคะ"),
 begin(S){S.c0=performance.now();RMK.ctl(this,`<button class="btn primary" data-snap>${"แชะ!"}</button>`);const el=this.el();el.onpointerdown=e=>{if(!e.target.closest("[data-snap],.rmst"))return;const S=this.st;if(S&&S.phase==="play"){e.preventDefault();this.snap();}};},
 key(e){if(e.key===" "||e.key==="Enter"){e.preventDefault();e.stopPropagation();if(!e.repeat)this.snap();}},
 look(now){const S=this.st,t=(now-S.c0)/1000,all=t>=S.win&&t<S.win+S.wl;S.Q.forEach((p,i)=>{p.ok=all||(t<S.win?i!==S.f0&&i!==S.f1:i!==(S.f0+1)%S.Q.length);p.m=S.bad[i].m;});return all;},
 snap(){const S=this.st,now=performance.now();if(S.fz)return;this.look(now);const n=S.Q.filter(p=>p.ok).length,all=n===S.Q.length,b=S.bomb?S.bx:null,sc=n/S.Q.length+(b!=null&&b>.1&&b<.9?.05:0);S.sh--;S.fz=now;S.pic={r:S.r,P:S.Q.map(p=>({id:p.id,ok:p.ok,m:p.m})),b};if(!S.best||sc>S.best.sc)S.best={sc,n,all,pic:S.pic};RMK.sfx("whstamp");if(all)setTimeout(()=>RMK.sfx("level"),90);
  const bad=S.Q.find(p=>!p.ok);RMK.pop(this,S.W/2,S.H*.24,all?"ยิ้มครบทุกคน!":bad?`${bad.n}${["หลับตา","หันไปถาม","มองไปทางอื่น"][bad.m]}`:"",all?"p":"m");setTimeout(()=>{if(this.st!==S)return;S.fz=0;if(S.sh<=0||S.best.all&&S.best.sc>1){this.fin();return;}this.cyc(S,S.k+1);S.c0=performance.now();},950);},
 fin(){const S=this.st,B=S.best,n=B.all?3:B.n/S.Q.length>=.6?2:1;this.over(n,B.all?"ใบนี้ใส่กรอบเลย!":n===2?"เกือบครบ น่ารักไปอีกแบบ":"หลุดแต่ฮา เก็บไว้ดูกัน",[`${"ยิ้ม"} ${B.n}/${S.Q.length}`,"เก็บไว้ในสมุดเดินทางแล้ว"],0,{n,r:S.r,b:B.pic.b==null?null:+B.pic.b.toFixed(2),P:B.pic.P.map(p=>[p.id,p.ok?1:0,p.m||0])});},
 step(dt,now){const S=this.st;S.dt=dt;const t=(now-S.c0)/1000;if(S.phase!=="end"&&!S.fz&&t>S.len){this.cyc(S,(S.k||0)+1);S.c0=now;}if(S.bomb)S.bx=-.12+t/S.len*1.24;this.num(`${"ฟิล์ม"} <b>${S.sh}</b>`);},
 skip(dt){this.st.c0+=dt*1000;},
 paint(x,W,H,now){const S=this.st;if(S.phase==="end"){RMK.grad(x,0,0,W,H,"#2a2146","#171028");const pw=Math.min(W*.84,H*.86),ph=pw*.86,B=S.best;x.save();x.translate(W/2,Math.max(ph*.5+14,H*.34));x.rotate(-.045);x.fillStyle="#120c1c";x.fillRect(-pw/2-4,-ph/2-4,pw+8,ph+8);x.fillStyle="#fbf6ea";x.fillRect(-pw/2,-ph/2,pw,ph);x.beginPath();x.rect(-pw/2+10,-ph/2+10,pw-20,ph*.76);x.clip();x.translate(-pw/2+10,-ph/2+10);rtGroup(x,pw-20,ph*.76,B.pic,0);x.restore();return;}
  if(!S.fz)this.look(now);rtGroup(x,W,H,S.fz?S.pic:{r:S.r,P:S.Q,b:S.bomb?S.bx:null},S.fz?S.fz:now);
  const all=!S.fz&&S.phase==="play"&&S.Q.every(p=>p.ok),m=16,l=30,c=all?"#7dff9a":"#fff";x.fillStyle=c;for(const [a,b,sx,sy] of [[m,m,1,1],[W-m,m,-1,1],[m,H-m,1,-1],[W-m,H-m,-1,-1]]){x.fillRect(sx>0?a:a-l,sy>0?b:b-4,l,4);x.fillRect(sx>0?a:a-4,sy>0?b:b-l,4,l);}x.fillRect(W/2-10,H/2-1,20,2);x.fillRect(W/2-1,H/2-10,2,20);
  if(S.fz){const q=Math.max(0,1-(performance.now()-S.fz)/230);if(q>0&&!RMK.calm()){x.fillStyle=`rgba(255,255,255,${q})`;x.fillRect(0,0,W,H);}}}});

/* v1.91.567 (Man, 28 Dec: "people should enjoy the road and the story of every province — the main quest for the belts, the side quests of the four champions, all the way to the last boss"):
   what is waiting where, on the map, at the pump, at the town gate and in one travel book. Nothing here decides anything; it reads what the chapter already knows. */
const rgFace=(G,r)=>{const cid=(REGION.champId||{})[r]||RG_CID0[r];return G.F[cid]&&REGIONAL_IDS.includes(cid)?faceSrc(cid,"happy"):`${ASSET}${RG_CID0[r]}_happy_face.webp`;};
function rgQuest(G,dest){const D=ROAD_DEST[dest],R=G.region,out=[];if(!D||!R)return out;const C=RG[D.r],got=!!((R.belts||{})[D.r]||{})[dest],face=`<img src="${rgFace(G,D.r)}" alt="">`;
  if(D.final)out.push({k:"main",ic:rtImg("st_final",1.6),h:"เควสหลัก · ชิงแชมป์ภาค",t:C.champ,s:C.nick});
  else if(!got){const W=RG_PSP[dest];out.push({k:"main",ic:rtImg("ic_glove",2),h:"เควสหลัก · ชิงเข็มขัด",t:REGION.oppName(G,dest),s:`Lv.${rgBeltLv(G,REGION.beltTotal(G))}${W?` · ถนัด${WNAME[W[1]]}`:""}`});}
  else out.push({k:"fun",ic:rtImg("ic_ring",1.6),h:"เวทีท้องถิ่น",t:"น็อกเอาต์ 3 ไฟต์รวด",s:"ได้เข็มขัดแล้ว มาเอาเงินรางวัลกับประสบการณ์"});
  const ep=typeof epDueAt==="function"?epDueAt(G,dest):null;if(ep)out.push({k:"side",ic:face,h:`เควสรอง · ${EPIC[D.r].title}`,t:ep.name||C.champ,s:""});
  else if(!D.final){let sd=null;try{sd=typeof rgSideDue==="function"&&!((R.side||{})[D.r]||{}).won?rgSideDue(G,{dest,abs:gameWeek(G)}):null;}catch(e){}
    if(sd)out.push({k:"side",ic:face,h:`เควสรอง · ${C.champ}`,t:sd.title||C.champ,s:""});else if(RG_PROV[dest]&&!(R.provMet||{})[dest]&&!(R.joined||{})[RG_CID[D.r]])out.push({k:"side",ic:face,h:"มีคนรอพบ",t:C.champ+"อยู่ในเมืองนี้",s:""});}
  return out;}
/* ---------- the map is alive ---------- */
const RM_CRIT={elephant:[47,75,"ช้างลำปาง","ลำปางมีศูนย์อนุรักษ์ช้างไทย ช้างที่นี่อาบน้ำทุกเช้า"],catfish:[80,13,"ปลาบึกแม่น้ำโขง","ปลาน้ำจืดยักษ์แห่งแม่น้ำโขง ตัวโตได้เกินสองร้อยกิโล"],rooster:[70,99,"ไก่ชนเหลืองหางขาว","ไก่ของพระนเรศวร ถิ่นเดิมอยู่พิษณุโลก"],
 dino:[105,86,"ไดโนเสาร์ภูเวียง","ฟอสซิลไดโนเสาร์แห่งแรกของไทยเจอที่ภูเวียง ขอนแก่น"],cat:[97,116,"แมวโคราช","แมวสีสวาด แมวมงคลจากพิมาย"],buffalo:[151,95,"ควายไทย","เพื่อนชาวนา ชอบแช่ปลักตอนบ่าย"],monkey:[103,134,"ลิงลพบุรี","เจ้าถิ่นพระปรางค์สามยอด ระวังแว่นตา"],
 mackerel:[78,178,"ปลาทูแม่กลอง","หน้างอ คอหัก ของแท้ต้องแบบนี้"],whale:[101,203,"วาฬบรูด้า","แวะมาอ้าปากกินปลากะตักที่อ่าวไทยตอนบนทุกปี"],dolphin:[89,251,"โลมาสีชมพู","อยู่ที่ขนอม นครศรีธรรมราช"],dugong:[19,262,"พะยูน","หมูน้ำแห่งทะเลตรัง กินหญ้าทะเลทั้งวัน"],hornbill:[97,313,"นกเงือก","รักเดียวใจเดียว อยู่ป่าฮาลา-บาลา"]};
const rmCrN=G=>Object.keys((G.region||{}).crit||{}).length;
function rmLife(G,at){const f=G.region.crit||{},wy=((gameWeek(G)-1)%52)+1,wet=wy>=20&&wy<=42,K=Object.keys(RM_CRIT);return K.map((k,i)=>{const c=RM_CRIT[k],q=RTi["cr_"+k];return `<button class="rm-cr${f[k]?" ok":""}" data-act="rgcr" data-v="${k}" style="${at(c[0],c[1])};--w:${q[0]};--h:${q[1]};--d:${(-(i*4.7)%19).toFixed(1)}s" aria-label="${esc(c[2])}">${rtImg("cr_"+k,1)}</button>`;}).join("")
  +[0,1,2].map(i=>`<i class="rm-cl" style="top:${[16,46,72][i]}%;--t:${[58,74,66][i]}s;--d:${[-10,-44,-28][i]}s">${rtImg(wet&&i<2?"cloudw":"cloud",2)}</i>`).join("");}
function rmCrit(k){const c=RM_CRIT[k],R=G.region,e=document.querySelector(`.rm-cr[data-v="${k}"]`);if(!c)return;const nw=!(R.crit=R.crit||{})[k];if(e){e.classList.add("hit");setTimeout(()=>e.classList.remove("hit"),900);const r=e.getBoundingClientRect();if(nw&&!JUICE_RM())for(let i=0;i<5;i++){const n=document.createElement("i");n.className="payc";n.style.width="18px";n.innerHTML=PIC("coin");document.body.appendChild(n);const q=document.getElementById("rmcash"),b=q?q.getBoundingClientRect():{left:innerWidth-60,top:60};const A=mcAnim(n,[{transform:`translate(${r.left}px,${r.top}px) scale(.5)`,opacity:0},{transform:`translate(${r.left+(i-2)*16}px,${r.top-34}px) scale(1.1)`,opacity:1,offset:.35},{transform:`translate(${b.left+6}px,${b.top+4}px) scale(.7)`,opacity:1}],{duration:620,delay:i*45,easing:"ease-in",fill:"both"});if(A)A.onfinish=()=>n.remove();else n.remove();}}
  AU.sfx&&AU.sfx(nw?"whrise5":"tick");if(nw){R.crit[k]=1;G.cash+=100;save();const n=rmCrN(G),all=n>=Object.keys(RM_CRIT).length;setTimeout(()=>{const q=document.querySelector("#rmcash b");if(q)q.textContent=fmt(G.cash);if(e)e.classList.add("ok");},700);toast(`${c[2]} · ${c[3]} · ${n}/12`);if(all){G.rep=(G.rep||0)+1;save();setTimeout(()=>{AU.sfx&&AU.sfx("level");toast("เจอสัตว์ครบทั้งแผนที่! ชื่อเสียง +1");},1600);}}else toast(`${c[2]} · ${c[3]}`);}
/* the one who waits at the end */
function rmBoss(G,at){const R=G.region,F=R.final,n=(R.cups||[]).length,on=F&&!F.won&&gameWeek(G)>=F.abs;return `<button class="rm-pin rm-boss s-b${on?" hot":""}${F?" seen":""}${F&&F.won?" won":""}" style="${at(84,170)}" data-act="rgboss" aria-label="ทีมนาคา"><i>${rtImg("naga",1.4)}</i><span>${F?"ทีมนาคา":"???"}${F&&F.won?"":F?"":` ${n}/4`}</span></button>`;}
let RM_STN=0;function rmStamp(p){const k=RM_STN++;setTimeout(()=>{try{const R=G.region;R.stSeen=R.stSeen||{};if(!R.stSeen[p]){R.stSeen[p]=1;save();AU.sfx&&AU.sfx("whstamp");const m=document.querySelector(".rm-map");if(m&&!JUICE_RM())mcAnim(m,[{marginTop:"0"},{marginTop:"5px"},{marginTop:"-3px"},{marginTop:"0"}],{duration:180,easing:"steps(6)"});}}catch(e){}RM_STN=0;},760+k*170);}
/* the price board and the book, down in the sea where nothing is in the way */
function rmSide(G,car,ft,fp,fb,belts){const w=gameWeek(G),row=(t,me)=>{const p=roadFuel(G,w,t),d=p-roadFuel(G,w-1,t),b=roadFuelBand(p,t);return `<p class="${me?"me":""}"><small>${esc(ROAD_FUELS[t].n)}</small><b class="${b}">${p.toFixed(2)}</b><u class="${d>0?"up":"dn"}">${d>0?"▲":"▼"}</u></p>`;};
  return `<div class="rm-side"><button class="rm-book" data-act="rgbook">${rtImg("ic_book",2)}<span>${"สมุดเดินทาง"}<b>${belts}/16</b></span></button><div class="rm-tot"><h4>${rtImg("ic_pump",1)}${"ราคาวันนี้"}<em class="${fb}">${rmFuelBand[fb]}</em></h4>${car==="none"?`<p class="me"><small>${"รถทัวร์"}</small><b class="mid">${"ซื้อตั๋วรายหัว"}</b></p>`:row(ft,1)}${["diesel","g95","ev"].filter(t=>car==="none"||t!==ft).slice(0,2).map(t=>row(t)).join("")}</div></div>`;}
/* ---------- the pump on the confirm page: the car stands there, the numbers run ---------- */
function rmPump(){const cv=document.getElementById("rmpump"),P=UI.rgPump;if(!cv||!P||cv._on)return;cv._on=1;const lb=document.getElementById("rmlb"),ll=document.getElementById("rmll"),calm=RMK.calm();let tk=0;if(P.fresh)P.t0=performance.now()+(calm?0:240);
  const step=now=>{if(!cv.isConnected||UI.rgPump!==P)return;const W=cv.clientWidth,H=cv.clientHeight,r=Math.min(2,window.devicePixelRatio||1);if(W&&H){if(cv.width!==Math.round(W*r)||cv.height!==Math.round(H*r)){cv.width=Math.round(W*r);cv.height=Math.round(H*r);}const x=cv.getContext("2d");x.setTransform(r,0,0,r,0,0);
    const e=calm?1:Math.max(0,Math.min(1,(now-P.t0)/1050)),q=1-Math.pow(1-e,2.2),run=e>0&&e<1,out=P.out?(now-P.out)/430:0;if(lb)lb.textContent=Math.round(P.price*q).toLocaleString("en-US");if(ll)ll.textContent=(P.lit*q).toFixed(1);if(run&&now-tk>72){tk=now;AU.sfx&&AU.sfx("tick");}if(e>=1&&!P.dn){P.dn=1;if(P.fresh&&!calm)AU.sfx&&AU.sfx("coin");P.fresh=0;}
    const B=rtBack(P.region,"day",false,now*.004,now),k=Math.max(W/200,H/96),gy=Math.round(H*.8);x.imageSmoothingEnabled=false;x.drawImage(B,60,B.height-gy/k*RS-8,W/k*RS,gy/k*RS,0,0,W,gy);x.fillStyle="#1c1230";x.fillRect(0,gy-2,W,H);x.fillStyle="#6a6478";x.fillRect(0,gy,W,H-gy);x.fillStyle="#837c92";x.fillRect(0,gy,W,4);
    const s=H/64;/* the roof over the pump */x.fillStyle="#1c1230";x.fillRect(W*.02,0,W*.96,H*.17+3);x.fillStyle="#f6ecd4";x.fillRect(W*.02+3,0,W*.96-6,H*.17);x.fillStyle="#e23b4e";x.fillRect(W*.02+3,H*.1,W*.96-6,H*.035);x.fillStyle="#2f8a4f";x.fillRect(W*.02+3,H*.135,W*.96-6,H*.035);for(const a of [.09,.9]){x.fillStyle="#1c1230";x.fillRect(W*a-3,H*.17,9,gy-H*.17);x.fillStyle="#cfc6e6";x.fillRect(W*a-1,H*.17,5,gy-H*.17);}
    const px=W*.24,fy=gy+H*.1,bx=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(Math.round(px+a*s),Math.round(fy+b*s),Math.round(w*s),Math.round(h*s));};if(P.bus){bx(-9,-33,18,33,"#1c1230");bx(-8,-32,16,31,"#4a7de0");bx(-6,-29,12,10,"#f6ecd4");x.fillStyle="#1c1230";x.font=`700 ${Math.max(9,5*s)}px "IBM Plex Sans Thai",sans-serif`;x.textAlign="center";x.fillText("ตั๋ว",px,fy-21.5*s);}else{bx(-9,-36,18,36,"#1c1230");bx(-8,-35,16,34,"#e23b4e");bx(-8,-35,2,34,"#ff7a84");bx(-6,-32,12,9,"#0f2a1c");bx(-5,-30,q*10,2,"#7dff9a");bx(-5,-27,(q*37%10),2,"#7dff9a");bx(-5,-18,10,5,"#f6ecd4");bx(8,-25,2,11,"#2a2436");}
    const vx=W*.63+(out>0?Math.pow(out,2)*W*.7:0),vs=s*.92;if(!P.bus&&!out){const a0=px+9*s,b0=fy-15*s,a1=W*.63-22*vs,b1=fy-10*s;x.strokeStyle="#1c1230";x.lineWidth=5;x.beginPath();x.moveTo(a0,b0);x.quadraticCurveTo((a0+a1)/2,fy-1*s+(run?Math.sin(now/55)*2:0),a1,b1);x.stroke();x.strokeStyle="#5a527a";x.lineWidth=2;x.stroke();if(run)for(let i=0;i<3;i++){const u=((now/300)+i/3)%1,a=(1-u)*(1-u)*a0+2*(1-u)*u*(a0+a1)/2+u*u*a1,b=(1-u)*(1-u)*b0+2*(1-u)*u*(fy-s)+u*u*b1;x.fillStyle=P.ev?"#8fe0ff":"#ffd34d";x.fillRect(a-3,b-3,6,6);}}
    if(out>0&&!calm)for(let i=0;i<8;i++){const a=(now*.2+i*13)%70;x.fillStyle=`rgba(246,236,212,${.7-a/100})`;const z=7+a*.12;x.fillRect(vx-26*vs-a,fy-5-a*.18-z/2,z,z);}
    x.fillStyle="rgba(10,6,20,.35)";x.beginPath();x.ellipse(vx,fy,27*vs,3*vs,0,0,7);x.fill();rtVan(x,P.car,vx,fy-(run?Math.abs(Math.sin(now/80))*2:out?Math.abs(Math.sin(now/40))*2:0),vs,now,1);}
   requestAnimationFrame(step);};requestAnimationFrame(step);}
/* ---------- the travel book ---------- */
function rgBookHTML(){const R=G.region,t=UI.rgBk||"north",tabs=RG_ORDER.map(r=>`<button class="rb-tab" data-act="rgbook" data-v="${r}" aria-pressed="${t===r}" style="--rc:${RG[r].col}"><img src="${rgFace(G,r)}" alt=""><span>${esc(RG[r].name.replace(/^ภาค/,""))}</span></button>`).join("")+`<button class="rb-tab" data-act="rgbook" data-v="naga" aria-pressed="${t==="naga"}" style="--rc:#2f9a64">${rtImg("naga",1.5,R.final?"":"dk")}<span>${R.final?"นาคา":"???"}</span></button>`;
  const head=`<h2>${rtImg("ic_book",1.6)}${"สมุดเดินทาง"}</h2><div class="rb-tabs">${tabs}</div>`;
  if(t==="naga"){const n=(R.cups||[]).length,F=R.final;return head+`<div class="rb-boss">${rtImg("naga",7,F?"":"dk")}<h3>${F?"ทีมนาคา":"ใครบางคนในโกดัง"}</h3><p>${F?F.won?`ชนะแล้ว ${esc(F.score||"")}`:"ไฟต์ใต้ดิน 5 ต่อ 5 ที่โกดังท่าเรือคลองเตย ชนะ 3 ใน 5":"ได้ถ้วยครบสี่ภาคเมื่อไหร่ เขาจะส่งการ์ดสีดำมาเอง"}</p><div class="rb-cups">${RG_ORDER.map(r=>`<span class="${(R.cups||[]).includes(r)?"on":""}">${rtImg("st_final",2)}<small>${esc(RG[r].name.replace(/^ภาค/,""))}</small></span>`).join("")}</div><p class="meta">${"ถ้วยแชมป์ภาค"} ${n}/4</p></div>`+rbAnimals();}
  const C=RG[t],B=(R.belts||{})[t]||{},c=(R.champ||{})[t]||{},cup=(R.cups||[]).includes(t),E=typeof EPIC!=="undefined"?EPIC[t]:null,S=E?epS(G,t):null,on=E&&epStarted(G,t),op=E?epOpen(G,t):[],ph=C.prov.concat(C.fin).filter(p=>(R.photos||{})[p]);
  return head+`<div class="rb-pg" style="--rc:${C.col}"><h3>${"เควสหลัก"} · ${"ชิงเจ้า"}${esc(C.name)}</h3><div class="rb-st">${C.prov.map(p=>`<span class="${B[p]?"on":""}">${rtImg("st_"+p,2)}<small>${esc(p==="ubon"?"อุบลฯ":ROAD_DEST[p].name)}</small></span>`).join("")}<span class="cup${cup?" on":""}">${rtImg("st_final",2)}<small>${esc(C.champ)}</small></span></div>
   ${E?`<h3 class="s">${"เควสรอง"} · ${esc(E.title)}</h3><div class="rb-ep"><img src="${rgFace(G,t)}" alt=""><ol>${E.eps.map(e=>{const dn=S.done[e.id],o=op.includes(e);return `<li class="${dn?"dn":o?"op":""}"><b>${dn||o?esc(e.name||""):"???"}</b><small>${dn?(e.clue?`${"ได้"} ${esc(e.clue)}`:"ผ่านแล้ว"):o?`${"รออยู่ที่"} ${esc(ROAD_DEST[e.dest].name)}`:""}</small></li>`;}).join("")}<li class="${S.fin?"dn":""} big"><b>${S.fin||epAllDone(G,t)?esc((E.fin&&E.fin.name)||"ศึกใหญ่"):"ศึกใหญ่ปิดภาค"}</b></li></ol></div>${on||S.fin?"":`<p class="meta">${esc(C.champ)}${"ยังไม่ได้เล่าให้ฟัง ไปหาเธออีกสักทริป"}</p>`}`:""}
   ${ph.length?`<h3 class="s">${"รูปจากทริป"}</h3><div class="rb-phs">${ph.map(p=>`<figure><canvas class="rb-ph" data-p="${p}" width="280" height="196"></canvas><figcaption>${esc(ROAD_DEST[p].name)}</figcaption></figure>`).join("")}</div>`:""}</div>`+rbAnimals();}
const rbAnimals=()=>{const f=G.region.crit||{};return `<h3 class="s">${"สัตว์บนแผนที่"} ${rmCrN(G)}/12</h3><div class="rb-an">${Object.keys(RM_CRIT).map(k=>`<button data-act="rgcrs" data-v="${k}" class="${f[k]?"on":""}" ${f[k]?"":"disabled"} aria-label="${f[k]?esc(RM_CRIT[k][2]):"???"}">${rtImg("cr_"+k,1.5)}</button>`).join("")}</div>`;};
function rbPaint(){document.querySelectorAll("canvas.rb-ph").forEach(c=>{const q=(G.region.photos||{})[c.dataset.p];if(!q)return;const x=c.getContext("2d");let n=0;const go=()=>{if(!c.isConnected)return;x.setTransform(1,0,0,1,0,0);rtGroup(x,c.width,c.height,{r:q.r,b:q.b,P:q.P.map(p=>({id:p[0],ok:!!p[1],m:p[2]}))},0);if(n++<4)setTimeout(go,280);};go();});}
if(typeof XMODAL!=="undefined"){XMODAL.rgbook=()=>{setTimeout(rbPaint,0);return {body:rgBookHTML()+`<div class="mfoot"><button class="btn primary" data-act="rgtravel">${"กลับไปแผนที่"}</button></div>`,foot:false};};}
if(typeof ACT!=="undefined")ACT.rgcrs=d=>{const c=RM_CRIT[d.v];if(c)toast(`${c[2]} · ${c[3]}`);};

/* v1.91.543 (Man 25 Dec: "after the opening gala, is the travel button open, does anyone teach how to travel and what wins the tournament?
   when do the other systems open, and are they taught?") — Kru Daeng's lessons for the regional chapter, on the same ring-the-button engine as gtour.js.
   One short line a step · each lesson once, when its system opens · "ข้ามการสอน" turns off that lesson only.
   rg = how to win + the first trip · rs = the first title series · re = a champion's own story · rk = rookies · br = branch camps · fc = foreign coaches.
   A camp that already knows a system (belts won, a branch running…) never gets its lesson. Ships with region.js. */
const RH_KEYS={rg:["rg_how","rg_sign","rg_first","rg_prov","rg_who","rg_fid","rg_go"],rs:["rs_sign","rs_fin","rs_ser"],rn:["rn_next"],re:["re_due"],rk:["rk_go","rk_row","rk_lic"],br:["br_go","br_land","br_in","br_staff","br_ord","br_mail"],fc:["fc_hire"]};
const rhOff=g=>!!(G.rhSkip&&G.rhSkip[g]);
const rhNew=k=>!gtDone(k)&&!rhOff(k.slice(0,2));
const rhBeen=R=>!!(R.trip||Object.keys(R.arrived||{}).length||(R.cups||[]).length||REGION.beltTotal(G)||rgEd(G)>1);
const rhIdle=()=>!UI.modal&&!UI.scene&&!UI.fight&&!UI.montage&&!UI.ending&&!UI.creator&&!UI.title&&!(G.pops&&G.pops.length);
const rhTab=(k,key,t)=>({k:key,mode:"tap",sel:[`.tabs [data-act="tab"][data-v="${k}"]`],t});

/* ---------- the rule card: three steps to the title, opened by itself after the gala, then from the regional tab ---------- */
function rhHowHTML(first){const R=G.region,b=REGION.beltTotal(G),c=(R.cups||[]).length;
  const row=(n,ic,t,s)=>`<div class="rh-row"><i class="rh-n">${n}</i><span class="rh-ic">${rgPx(ic)}</span><span class="rh-t"><b>${t}</b><small>${s}</small></span></div>`;
  return `<h2>怎样赢得四地区冠军赛</h2>
   <div class="rh-how">${row(1,"belt","集齐4个府的腰带","出行打败府冠军，每府一条")}
    ${row(2,"vs","挑战地区冠军","集齐4条后打3场，赢2场得奖杯")}
    ${row(3,"cup","4座奖杯，成为四地区冠军","从哪个地区开始都可以")}</div>
   <p class="meta center">${first?"输了还能再来":`目前腰带 <b>${b}</b>/16 · 奖杯 <b>${c}</b>/4`}${rgEd(G)>1?"":" · 赛事为期3年"}</p>
   <div class="mfoot"><button class="btn primary" data-act="closeModal">${first?"出发 ▸":"知道了"}</button></div>`;}
if(typeof XMODAL!=="undefined")XMODAL.rghow=m=>({body:rhHowHTML(m.first),foot:false});
if(typeof ACT!=="undefined")ACT.rghow=()=>{if(!G.region)return;REGION.css();UI.modal={type:"rghow"};render();};
{const p0=REGION.pathHTML;REGION.pathHTML=function(G){return p0.call(this,G).replace(/<h3>([^<]*)<\/h3>/,(m,t)=>`<div class="rh-h"><h3>${t}</h3><button class="btn sm" data-act="rghow">怎么赢</button></div>`);};}
{const c0=REGION.css;REGION.css=function(){c0.call(this);if(typeof document==="undefined"||document.getElementById("rh-css"))return;const st=document.createElement("style");st.id="rh-css";
  st.textContent=`.rh-h{display:flex;align-items:center;justify-content:space-between;gap:.5rem}.rh-how{display:grid;gap:.5rem;margin:.7rem 0 .4rem}
.rh-row{display:grid;grid-template-columns:auto auto 1fr;gap:.65rem;align-items:center;background:rgba(0,0,0,.22);box-shadow:inset 0 0 0 2px #4a3f6b;padding:.6rem .7rem}
.rh-row:last-child{box-shadow:inset 0 0 0 2px var(--gold,#d9a21b)}.rh-n{font-style:normal;font-weight:800;color:#1b1230;background:var(--gold,#ffcf4a);width:1.5rem;height:1.5rem;display:grid;place-items:center;line-height:1}
.rh-ic .rgpx,.rh-ic svg{width:34px;height:34px;display:block}.rh-ic .rgpx{margin:0}.rh-t{display:grid;gap:1px;min-width:0}.rh-t b{font-size:1.02rem;line-height:1.35}.rh-t small{color:var(--muted);font-size:.84rem;line-height:1.4}`;document.head.appendChild(st);};}

/* ---------- the steps ---------- */
function rhStep(){if(typeof G==="undefined"||!G||!G.region||G.casual||!regionOn()||UI.scene||UI.montage||UI.ending||UI.creator||UI.fight||UI.title)return null;
  const R=G.region,M=UI.modal,mt=M&&M.type;return rhTravel(R,M,mt)||rhSeries(R,M,mt)||rhPlanner(R,mt)||rhRookie(M)||rhBranch(M,mt)||rhCoach(M);}
/* the way to the travel map from wherever the player is: the button on the regional tab, or the signpost on the camp picture */
function rhToMap(key,t){if(UI.tab==="fights"&&UI.fsub==="region")return {k:key,mode:"tap",sel:['.rg-path [data-act="rgtravel"]:not([disabled])'],t};
  if(UI.tab!=="home")return rhTab("home",key+"_h",t);return {k:key,mode:"tap",sel:[".tripvan",".tripspot"],t};}
function rhTravel(R,M,mt){if(!REGION.travelOk(G)||!gtDone("rg_how")||rhOff("rg")||gtDone("rg_go"))return null;
  if(rhBeen(R)){RH_KEYS.rg.forEach(gtMark);return null;}
  if(!M)return rhNew("rg_sign")&&REGION.tripWeek(G)?rhToMap("rg_sign","去争腰带吧，点<b>拳馆的车</b>"):null;
  /* v1.91.566: the map and the party page speak for themselves (one question a screen, the button says what happens) — the guide only leads to the truck */
  if(mt==="rgtravel"||mt==="rgplan"){RH_KEYS.rg.forEach(k=>{if(k!=="rg_go"||mt==="rgplan")gtMark(k);});return null;}
  return null;}
/* four belts in: the first time a regional champion can be challenged */
function rhSeries(R,M,mt){if(rhOff("rs")||gtDone("rs_ser"))return null;
  if(RG_ORDER.some(r=>{const c=R.champ[r]||{};return c.state==="series"||c.state==="won"||c.tries;})){RH_KEYS.rs.forEach(gtMark);return null;}
  if(!RG_ORDER.some(r=>(R.champ[r]||{}).state==="letter")||R.trip)return null;
  if(!M)return rhNew("rs_sign")?rhToMap("rs_sign","4条腰带齐了，可以<b>挑战地区冠军</b>了"):null;
  if(mt==="rgtravel"){gtMark("rs_sign");return rhNew("rs_fin")?{k:"rs_fin0",mode:"tap",sel:[".rm-pin.fin.hot"],t:"点闪烁的<b>地区冠军</b>"}:null;}
  if(mt==="rgfin"){gtMark("rs_fin");return {k:"rs_open",mode:"tap",sel:['.modal [data-act="rgser"]'],t:"点<b>选择出战拳手</b>"};}
  if(mt==="rgser")return {k:"rs_ser",mode:"info",sel:[".modal .rg-pick"],t:"<b>3场都是同一个人</b>，中途不能换，选状态最好的"};
  return null;}
/* on the travel map: a champion's own story waiting in a province, then the next region opening */
function rhPlanner(R,mt){if(mt!=="rgtravel"||R.trip)return null;
  if(rhNew("re_due")&&document.querySelector(".rm-pin.due")&&!UI.rgSel)return {k:"re_due",mode:"info",sel:[".rm-pin.due"],t:"信封表示<b>地区冠军的故事</b>，去那个府，故事就会继续"};
  if(rhNew("rn_next")&&rgEd(G)===1&&REGION.regAll(G)){const f=REGION.regFirst(G);if(RG_ORDER.some(r=>r!==f&&(REGION.beltCount(G,r)||(R.arrived||{})[r]))){gtMark("rn_next");return null;}
    return {k:"rn_next",mode:"info",sel:[`.rm-pin[data-r="${f===RG_ORDER[1]?RG_ORDER[0]:RG_ORDER[1]}"]`],t:"<b>其余3个地区已开放</b>，想去哪里都行，也可以先完成这个地区"};}
  return null;}
/* the way to a page inside the camp tab */
function rhCamp(grp,sub,key,t1,t2){if(UI.tab!=="camp")return rhTab("camp",key,t1);const cur=UI.csub||"money",g=CAMP_GROUPS.find(x=>x[0]===grp);
  if(!g||cur===sub)return null;if(!g[3].some(x=>x[0]===cur))return {k:key+"_g",mode:"tap",sel:[`[data-act="cgroup"][data-v="${grp}"]`],t:t2};
  return {k:key+"_s",mode:"tap",sel:[`.csubchips [data-act="csub"][data-v="${sub}"]`],t:t2};}
function rhRookie(M){if(M||rhOff("rk")||gtDone("rk_lic")||typeof rkOn!=="function"||!rkOn(G)||!(G.rk&&G.rk.intro)||(G.pops&&G.pops.length))return null;const L=rkList(G);
  if(L.some(k=>k.mentor)||roster(G).some(f=>rkLic(f)>0)){RH_KEYS.rk.forEach(gtMark);return null;}
  if(!L.length)return null;const on=UI.tab==="camp"&&UI.csub==="rookie";
  if(!on)return rhNew("rk_go")?rhCamp("people","rookie","rk_go0","第一个<b>新人</b>来了，去<b>拳馆</b>页看看","点<b>"+(CAMP_GROUPS.find(x=>x[0]==="people")[3].some(x=>x[0]===(UI.csub||"money"))?"新人":"人手")+"</b>"):null;
  gtMark("rk_go");if(rhNew("rk_row"))return {k:"rk_row",mode:"info",sel:[".rkpage .rkrow"],t:"新人<b>自己训练、自己比赛</b>，有指导会进步更快"};
  return {k:"rk_lic",mode:"info",sel:[".rkpage .rklic"],t:"主力拳手先在这里<b>考执照</b>，才能当指导"};}
function rhBranch(M,mt){if(rhOff("br")||gtDone("br_mail")||typeof brList!=="function"||(G.pops&&G.pops.length))return null;const L=brList(G),open=RG_ORDER.filter(r=>brCanOpen(G,r)),on=UI.tab==="camp"&&UI.csub==="branch";
  if(!L.length){if(!open.length||M||gtDone("br_land"))return null;
    if(!on)return rhNew("br_go")?rhCamp("biz","branch","br_go0","可以开<b>分馆</b>了，去<b>拳馆</b>页看看","点<b>"+(CAMP_GROUPS.find(x=>x[0]==="biz")[3].some(x=>x[0]===(UI.csub||"money"))?"分馆：":"生意")+"</b>"):null;
    gtMark("br_go");if(document.querySelector(".brpick"))return {k:"br_land",mode:"info",sel:[".brpick .brloc"],t:"城里<b>学员多但贵</b>，村里便宜又宽敞。选了就不能搬"};
    return {k:"br_tour",mode:"tap",sel:[".brcard.new"],t:"先点这里去<b>看地</b>，还不用花钱"};}
  if(L.length>1||L.some(r=>gameWeek(G)-(G.branch[r].open||0)>8)){["br_go","br_land","br_in","br_staff","br_ord","br_mail"].forEach(gtMark);return null;}
  if(mt==="branch"){gtMark("br_in");const tab=UI.brTab||"fac";
    if(!gtDone("br_ord")&&tab!=="staff")return {k:"br_tab",mode:"tap",sel:['[data-act="brtab"][data-v="staff"]'],t:"分馆能自己运转，但要先<b>雇人</b>"};
    if(rhNew("br_staff"))return {k:"br_staff",mode:"info",sel:['[data-brs="staff"] .item'],t:"<b>老师</b>招学员，<b>教练</b>练拳手，<b>经理</b>管钱"};
    if(rhNew("br_ord"))return {k:"br_ord",mode:"info",sel:['[data-brs="ord"] .brords'],t:"<b>指示</b>下一次，分馆每周自己执行"};
    return {k:"br_mail",mode:"info",sel:[".brstats"],t:"<b>每月一次报告</b>会寄到信箱，不用每周来看"};}
  if(!M&&on&&rhNew("br_in"))return {k:"br_in0",mode:"tap",sel:[".brcard:not(.new)"],t:"分馆开张了！点进去看看"};
  return null;}
/* foreign coaches open with the chapter: one line, only when the player is on the staff page */
function rhCoach(M){if(M||!rhNew("fc_hire")||UI.tab!=="camp"||UI.csub!=="staff")return null;const K=Object.keys(STAFF).filter(k=>STAFF[k].tier==="intl");
  if(!K.length||K.every(k=>staffLocked(G,k)))return null;if((G.staff||[]).some(k=>K.includes(k))){gtMark("fc_hire");return null;}
  return {k:"fc_hire",mode:"info",sel:[`.staff:has([data-act="hirestaff"][data-v="${K[0]}"])`],t:"可以雇<b>外国教练</b>了。贵，但全馆训练效果更好"};}

{const _s=gtStep;gtStep=function(){let r=_s();if(r)return r;try{r=rhStep();}catch(e){console.error(e);r=null;}return r;};}
{const _k=ACT.gtskip;ACT.gtskip=function(){const g=gtCur&&String(gtCur.k).slice(0,2);if(g&&RH_KEYS[g]&&gtCur.k[2]==="_"){G.rhSkip=G.rhSkip||{};G.rhSkip[g]=1;try{save();}catch(e){}document.querySelectorAll(".gt-ov").forEach(e=>e.remove());gtCur=null;render();return;}return _k.apply(this,arguments);};}
/* the rule card comes up once, the first quiet moment after the gala */
{const _r=render;render=function(){try{const R=typeof G!=="undefined"&&G&&G.region;if(R&&!G.casual&&R.gala&&R.galaDone&&regionOn()&&!gtDone("rg_how")&&rhIdle()){gtMark("rg_how");if(!rhBeen(R)){REGION.css();UI.modal={type:"rghow",first:1};save();}}}catch(e){}return _r.apply(this,arguments);};}

/* v1.91.545 (Man, 25 Dec: "the accent and the way the belt is received must not be the same, they are different provinces — having a ceremony
   there gives a better experience" · "a real award ceremony" · "a stamp that says พิชิตแชมป์"):
   1) RC: sixteen belt ceremonies — the MC's own accent, a local custom for handing the belt over, the winner's own line, the province on the belt.
   2) rcAward: the ceremony the camp never got (Ladda broke up the closing one) — the week after the Naka night. The chapter ends here.
   3) rs*: the "champion beaten" stamps — pressed by the player when a regional cup is won, then kept on her card, the region row and the trophy room.
   Dialect notes: claude/dialect-research-2026-11-19.md. Ships with region.js. */

/* ---------- 1) sixteen belt ceremonies ---------- */
/* m: the MC calls the name · m2: when the camp wins this belt again · g: the handing over (narrator, "!" = the MC, "+" = the belt comes out on this line)
   ch: the province champion's part, first edition only ("@" = she speaks) · s: the winner's line · c: confetti · e: the emblem on the belt */
const RC_F={chiangrai:1};
const RC={
 chiangrai:{c:["#ffffff","#f7ce57","#cfe6f5"],
  m:N=>`清莱的乡亲们！这条腰带现在属于${N}，诗里猜拳馆！掌声大一点哦！`,m2:N=>`乡亲们！${N}又回来拿清莱的腰带咯！`,
  g:N=>["两位老奶奶把长长的白布从台阶一直铺到拳台中央，两旁的金色经幡随风飘动","!先把拳套脱掉哦。清莱的腰带，我们都是在白布上、用双手来接的",`+${N}侧身坐在白布上，老奶奶像给孙女披披肩一样替她系上腰带，再摸了摸她的头`],
  ch:["高甘跪下来把腰带扣又擦了一遍，擦得太久，裁判只好开口要回去"],
  s:{kati:"布好白……我都不敢动，怕汗滴下去！",mali:"奶奶还摸了茉莉的头～比腰带还暖～",rin:"四十二步，一步都没踩脏。……布还是白的吧？",ploy:"腰带我拿过不少，从来没有人让我坐着领……这样也挺好",fah:"珐没有弄脏哦，看到没！……欸，这是谁的脚印，不是珐的！",_:"谢谢奶奶。我会把它保养得像这块布一样干净"}},
 nan:{c:["#4aa8ff","#f7ce57","#e23b4e"],
  m:N=>`来来来！难府的乡亲们！龙舟要赢，泰拳也要赢，这才像话！难府冠军，${N}!`,m2:N=>`来来来！桨手们再站起来一次！${N}又回到难府，冲过终点咯！`,
  g:N=>["四十位桨手从入口一直坐到拳台边，排成长长一列，就像坐在同一条船上","腰带一双手接一双手地传过来，嘿哟嘿哟，从船尾传到船头，八十只手，没有一个人掉",`+船头的人把腰带像那伽头一样高高举起，然后系在${N}的腰上，正好踩在鼓点上`],
  ch:["南蓬小声说了句什么，四十位桨手齐声翻译：“她说恭喜你！”"],
  s:{kati:"四十个人为我一个人传过来……我一定不会掉的！",mali:"嘿哟、嘿哟～茉莉也可以上这条船吗～？",rin:"八十只手，用了十九秒……比快递还快",ploy:"我们拳馆也是这样同坐一条船，只是桨手少一点",fah:"珐要坐船头！……没有船吗？那骑在桨手大叔的肩膀上也行！",_:"谢谢每位桨手。这条腰带，我会一路划回拳馆"}},
 uttaradit:{c:["#c8b28a","#e23b4e","#f7ce57"],
  m:N=>`乡亲们！断剑披耶披猜的故乡，向斗志致敬！程逸冠军，${N}!`,m2:N=>`乡亲们！剑还是断的，可老朋友又赢回来咯！${N}!`,
  g:N=>["两位老剑师走上拳台，拔剑交叉成一道刚过头顶的剑门，右边那把断了一半","!从下面走过去吧！心不定，剑会响；心够坚定，剑就不出声！",`+${N}慢慢从剑门下走过，一点声音都没有。剑术师傅替她系上腰带，全场一起转身向雕像合十`],
  ch:["通迪拍手拍得比谁都响，结果手里那把断柄的伞又断了一截"],
  s:{kati:"塔绍派的拳法回到故乡了……请让我在这里再拜一次",mali:"从剑下走过的时候，茉莉屏住了呼吸～然后就忘了吐气～",rin:"剑断了还能打胜仗……这一个星期，我不会再说“不可能”了",ploy:"断了不等于输了……我也一直这样告诉自己",fah:"可以再走一次吗！刚才珐超帅的，没有人拍下来吗！",_:"我的心可没断！谢谢两位剑术师傅！"}},
 lampang:{c:["#ff9ec4","#f7ce57","#8fdc8a"],
  m:N=>`来来来，乡亲们！南邦的马车准备好游行咯！新冠军，${N}，请上马车咯！`,m2:N=>`来来来！马都认得你啦！${N}又回来坐马车咯！`,
  g:N=>["一辆缀满鲜花的马车嘚嘚地驶到拳台边，腰带像花环一样挂在马脖子上",`${N}伸手去拿，马退了一步。再伸手，马又退一步。车夫小声说，要先帮它挠挠耳朵后面`,`+挠了三下，马就低下头来，腰带自己滑进${N}的手里，马车接着载她绕场一圈`],
  ch:["@它可不会随便给人哦。连我都得每天早上帮它挠"],
  s:{kati:"好大的马！我比上场时还紧张！",mali:"嘚嘚、嘚嘚～像水灯节女王那样挥手，是这样吗～？",rin:"它喜欢的位置在左耳后面三厘米。我记下来给下一位了",ploy:"……马的耳朵后面，挺软的。别那样看我",fah:"珐可以直接骑马吗！坐车好慢！",_:"谢谢你，马儿。下次给你带草来"}},
 udon:{c:["#ff6fae","#ffb3d4","#c8443a"],
  m:N=>`乌隆的乡亲们！新冠军，${N}！红莲湖都开花迎接你啦！今晚太开心啦！`,m2:N=>`乌隆的乡亲们！${N}又回来掏陶罐啦！`,
  g:N=>["两位老奶奶抬来一只班清风格的红色漩涡纹陶罐，放在拳台中央，腰带就盘在罐底","!这是新做的，不是千年古罐！可也别打破啦！",`+${N}把整条手臂伸进去，抓到了腰带，手却卡在罐里。台上的人一起拉，啵的一声，罐里的红莲花瓣跟着飞了出来`],
  ch:["红莲打了个哈欠，接过陶罐，抱着它又睡着了"],
  s:{kati:"我还以为要戴着陶罐回拳馆了！",mali:"满头都是花瓣～好香哦，茉莉不拍掉了～",rin:"一握拳，手就比罐口还粗。……这件事我是卡住之后才想到的",ploy:"……刚才没有人录下来吧",fah:"珐没有卡住！珐只是在跟陶罐握手！",_:"差点连陶罐一起带回家！"}},
 khonkaen:{c:["#ffffff","#e2622e","#b98ae0"],
  m:N=>`孔敬的乡亲们！连普威昂的恐龙都抬头看啦！新冠军，${N}！太厉害啦！`,m2:N=>`孔敬的乡亲们！老朋友回来看我们啦！${N}!`,
  g:N=>["白发老爷爷捧着拜喜花盘走上拳台，叫赢的和输的并肩坐下","!在我们这儿，打完就要结拜！绑了线，就是一辈子的朋友！",`+一条白棉线，把${N}和对手的手腕绑在一起，然后才系上腰带。两个人必须一起走下拳台`],
  ch:["@这条线是迈考自己纺的，解不开哦"],
  s:{kati:"刚刚还在对打，现在就是朋友了……我喜欢泰拳，就是因为这个",mali:"腰带有了，朋友也有了～一起去吃烤鸡吧～",rin:"我看过很多合约……这一份只有一条线，却是最牢的",ploy:"我没什么朋友……这条线，我不会剪掉",fah:"珐的结拜姐妹！第一个！改天珐带你去给奶奶看！",_:"谢谢老爷爷。我多带了一个朋友回家"}},
 buriram:{c:["#ffe14a","#ffffff","#7a5cff"],
  m:N=>`武里南的声音是全东北最大的！乡亲们，为新冠军${N}呐喊吧！`,m2:N=>`武里南！上次还不够响，重来！还是那位冠军，${N}!`,
  g:N=>["全场的灯一下子全灭，鼓声大作。腰带吊着绳子从屋顶降下来，却卡在了半空中","!滑轮卡住啦！大家一起喊，喊到屋顶听见，它就下来啦！",`+全场一起喊${N}的名字三遍。第三遍时滑轮一松，腰带不偏不倚落在她肩上`],
  ch:["柱子后面，拿铁皮的大叔竖起大拇指，又免费送了一声响雷"],
  s:{kati:"全场都在喊我的名字……耳朵嗡嗡响，可是我不想让它停！",mali:"正好落在肩膀上～茉莉不是在耍帅，是吓到动不了～",rin:"一百一十二分贝。请给我一副耳塞。……不过不用停下来哦",ploy:"从来没有人这么大声喊过我的名字。……再来一次也可以哦",fah:"再大声！！还不够！！珐还听得到自己的声音！！",_:"谢谢每一个声音！喉咙干了要记得喝水哦！"}},
 ubon:{c:["#f7a531","#ffe9a8","#d9791a"],
  m:N=>`乌汶的乡亲们！入夏节的烛光，照亮了新冠军的路！${N}！今晚真的好美啊！`,m2:N=>`乌汶的乡亲们！再把蜡烛点起来！${N}回来啦！`,
  g:N=>["场内的灯渐渐暗下，只剩烛光。一支小小的队伍慢慢走上拳台，没有一个人说话",`一个孩子把小蜡烛递给${N}，她得捧着它绕拳台走完一圈，不能让它灭`,"+蜡烛还亮着。全场同时松了一口气，雕花烛台上的腰带被轻轻捧起，安静地系到她身上"],
  ch:["@恭……","“喜！”全场帮她把话说完。烛火晃了一下，没有灭"],
  s:{kati:"我都不敢笑，怕蜡烛灭了……原来安安静静的，也可以庆祝",mali:"茉莉这辈子走路最轻的一次～平常走一步地板都会响～",rin:"风是从第二台风扇吹来的，我用手挡住了……心跳得比比赛时还快",ploy:"这样安安静静的，我喜欢",fah:"（小声）珐赢了哦……（小声）珐好想大叫",_:"这支蜡烛，我要带回拳馆点上"}},
 lopburi:{c:["#f7d24a","#8a5a2a","#ffffff"],
  m:N=>`华富里的各位观众！新冠军，${N}！……等一下，腰带呢？`,m2:N=>`华富里的各位！${N}回来了！这次我们把腰带绑得紧紧的！……咦`,
  g:N=>["所有人抬头看屋顶。一只大猴子系着腰带坐在那里，还拍了一下肚皮炫耀","!谈判，快谈判！我们这儿年年给猴子办酒席，行情它清楚得很！",`+一袋花生，两串香蕉，讨价还价五分钟，猴子才终于把腰带垂下来给${N}，还伸出手来要握一下`],
  ch:["@它可不是跟我一起来的。……不过它说你打得不错"],
  s:{kati:"我都赢了对手，还得讨好猴子吗！",mali:"小猴子戴起来真好看～啊，不行不行，这条是茉莉的～",rin:"一袋花生加两串香蕉……比律师费便宜多了",ploy:"它比经理还会讨价还价",fah:"还来，臭猴子！这是珐打回来的，不是捡来的！",_:"谢谢你，猴子先生。握过手了，不可以再来抢回去哦"}},
 suphan:{c:["#8fdc4a","#f7ce57","#e23b4e"],
  m:N=>`素攀的父老乡亲们！新冠军，${N}！掌声要比乡村歌曲还响亮哦！`,m2:N=>`素攀的父老乡亲们！${N}回来啦！这次歌也练过了吧！`,
  g:N=>["伊绍民谣的歌手们带着小铙钹和响板走上拳台，素攀口音从两个大喇叭里满满地传出来，观众打着拍子等着","!这是我们这儿的规矩。想要腰带，得先回唱一句！",`女歌手即兴把${N}的名字编进歌里，从拳头调侃到发型，然后停下来等着。全场都转头看过来`,`+${N}扯开嗓子唱了一句“呃～欸～”，跑调跑了两个音，却换来全场大笑和一条腰带`],
  ch:["美迈翻开秘籍，在空白页写下：“诗里猜拳馆的唱歌招式，请勿模仿”"],
  s:{kati:"我平常唱得更好的！……骗人的，我就这个水平",mali:"茉莉可以再唱一段吗～？正好玩呢～",rin:"每一招我都准备了对策……唯独没有唱歌的对策",ploy:"……笑得最大声的那个人，我记住你的脸了",fah:"珐唱得是素攀第一好听！大家都笑翻了！……欸，为什么在笑",_:"对不起民谣，我打拳比唱歌好"}},
 phetchaburi:{c:["#e0a94a","#fff0c2","#6ab04a"],
  m:N=>`佛丕的各位！输，这位不会！怕，她也不会！新冠军，${N}!`,m2:N=>`佛丕的各位！${N}又回来了！这次还是输，她可不会！`,
  g:N=>["佛丕的工匠端上三个盘子，每个都盖着雕花的香蕉茎盖子，长得一模一样","!只有一盘是腰带！另外两盘是绿豆糕。开错了，要先吃完才行！",`+${N}打开第一盘，甜点。第二盘，还是甜点。最后一盘才是腰带，扣子上还沾了一点甜甜的东西`],
  ch:["@换盘子？我可没有。……只是想说你可能会想吃"],
  s:{kati:"开错两次……我不是故意的哦！真的、真的！",mali:"茉莉是故意开错的～很好吃～",rin:"连续两次开错的几率是三分之一。……而且我现在饱了",ploy:"体重的事以后再说，今晚我全部吃掉",fah:"饱，珐才没有！再来一盘！……是这样说的吗？",_:"这是我这辈子最甜的腰带"}},
 chanthaburi:{c:["#8a3fd0","#3fb0ff","#e23b6e"],
  m:N=>`尖竹汶的各位，快来看嘛！新冠军，${N}！再多的山竹，也没有今晚甜！`,m2:N=>`尖竹汶的各位，再看一眼嘛！${N}，还是同一个人，还是如假包换！`,
  g:N=>["宝石市场的老板娘在拳台中央铺开尖竹汶草席，把腰带放好，拿出放大镜","!尖竹汶的好东西，都得先过老板娘这双眼！是真是假，她全知道！",`+她盯着腰带看了好久，然后把放大镜往上移，改对着${N}的脸上看。“这个才是真货。”老板娘说完，替她系上了腰带`],
  ch:["曼库敲了敲腰带扣两下，侧耳听了听，点点头。“熟得刚刚好”"],
  s:{kati:"我是真货吗！……那我会小心，不让自己裂开的！",mali:"她看得好近哦～茉莉笑到脸都酸了～",rin:"可以借一下放大镜吗？我想知道她在我脸上看到了什么",ploy:"我的名字就是“宝石”，来到宝石之城，要是被说是假的，就没脸回家了",fah:"珐是真货！听到没！谁快记下来！",_:"谢谢老板娘。这条不卖哦"}},
 chumphon:{c:["#e23b4e","#ffffff","#4aa8ff"],
  m:N=>`春蓬的乡亲们！大声说一句：太赞了！新冠军，${N}！爬上船头，把腰带抓下来吧！`,m2:N=>`春蓬的乡亲们！${N}又回来爬船头啦！`,
  g:N=>["一截长龙舟的船头斜斜地立在拳台中央，最顶端插着一面小红旗，腰带就绑在旗子上","!廊萱的龙舟赛就看这一下！先到还不够，要抓到旗子才算！",`+${N}一路爬到船头顶端。船头左摇右晃，观众都屏住呼吸，然后她一把抓住了旗子和腰带`],
  ch:["南鸥从另一边扑过来，慢了一点点，只抓到旗子的一角"],
  s:{kati:"没有掉下来！我抱船头抱得比抱枕头还紧！",mali:"大家都说南部话～茉莉好像回了趟老家，太赞了～",rin:"风景不错，重心也很稳。……可以帮我下来吗",ploy:"用腿夹住，别用手拉……我先问过划船的大叔了",fah:"从这里能看到海！……其实看不到，可是珐在好高的地方！",_:"抓到了！谁来帮忙扶一下船头！"}},
 surat:{c:["#e8f4ff","#9ad4e8","#f7a0b8"],
  m:N=>`素叻他尼的各位！新冠军，${N}！打得太精彩了！腰带给你拉来啦！`,m2:N=>`素叻他尼的各位！${N}又来啦！大家把绳子抓好！`,
  g:N=>["鼓声响起，前排观众站起来抓住一条长绳，像拉佛节那样，一起把大木车拉了进来","车上是一只漆成珍珠色的巨大木牡蛎，壳闭得紧紧的，大家一起敲了三下也没开","!打不开！跟牡蛎要好好说话才行！",`+${N}弯下腰，小声地好好拜托了一句。贝壳慢慢打开，腰带像珍珠一样躺在里面`],
  ch:["从里面打开壳的是南隆。她只露出一双眼睛，“……恭喜你。”然后又把壳盖上了"],
  s:{kati:"我会跟牡蛎说话了！……还是它可怜我啊",mali:"这里是茉莉的老家～刚才拉绳子的人，茉莉几乎都认识～",rin:"靠礼貌打开，不是靠力气……我记下来了，不过对对手大概没用",ploy:"我在全府的人面前哄一只牡蛎……不用说出去哦",fah:"好好说就会给欸！为什么以前没人告诉珐！",_:"谢谢你，牡蛎先生。我会好好爱护它的"}},
 nakhonsi:{c:["#f3e2b8","#e0703a","#3a2a1a"],
  m:N=>`洛坤直说了！新冠军，${N}！真材实料，不是皮影戏！`,m2:N=>`洛坤再说一遍！${N}，还是原来的主角，换了新戏码！`,
  g:N=>["灯灭了，拳台边的白幕亮起来。一声铜锣，皮影一个接一个走了出来",`其中一个影子的发型跟${N}一模一样。它三秒就打倒了另一个影子，举起影子腰带向观众炫耀`,`+“影子都拿到了，人还在等什么！”皮影抱怨道，接着真的腰带就从幕布后飞了出来。${N}在半空中稳稳接住`],
  ch:["@“手还挺快的嘛！”……它是真的在夸你，我帮忙翻译"],
  s:{kati:"我的影子比本人还帅！可以跟它合照吗！",mali:"茉莉的影子连圆圆的脸颊都一模一样～是谁刻的呀，好厉害～",rin:"光和影的原理我都知道。……可是还是起了鸡皮疙瘩",ploy:"我的影子比我快多了就把对手放倒。……下次不会输给自己的影子",fah:"为什么珐的影子比珐先拿到腰带！作弊！",_:"虽然影子先拿到，不过真的比较重！"}},
 songkhla:{c:["#3fd0c0","#ffffff","#4a8fff"],
  m:N=>`宋卡的各位！新冠军，${N}！沙米拉的美人鱼在向你挥手呢！`,m2:N=>`宋卡的各位！${N}又回来找美人鱼啦！`,
  g:N=>["一块道具岩石被推到拳台中央，蓝色的灯光像海浪一样晃动","!领宋卡的腰带，要先坐成美人鱼的姿势！不然照片拍出来不好看！",`+${N}满身是汗地侧坐在岩石上。有人帮她梳了三下头发，再把腰带放在她腿上，全场闪光灯亮成一片`],
  ch:["@坐得很美哦。……下巴再抬高一点，对，就是这样。这个姿势我坐了好多年"],
  s:{kati:"我从来没有坐得这么优雅过！可是腿麻了！",mali:"茉莉变成美人鱼了～可以连尾巴也给我吗～？",rin:"这张照片不要传到拳馆群里。……传给我一个人就好",ploy:"拍左边。右边挨了一肘",fah:"快点啦！珐只能坐着不动十秒！",_:"哪个角度都好看，除了挨揍的那边"}}};
/* the one who came along and cheers — a line per region, whoever is on the trip takes turns */
const RC_FAN={
 kati:{north:"“好厉害哟！”……这句北部话我早上才学的，说得对吗！",isan:"我用东北话喊了十遍“超厉害！”，旁边的人还对我竖大拇指！",central:"零食袋我准备好了，我们在车上庆祝吧！",south:"我大喊“好赞！”，结果卖吃的阿姨直接递给我一条炸鱼！"},
 mali:{north:"耶～茉莉挥毛巾挥得太用力，裁判还以为我们要认输～",isan:"茉莉从第一回合就在台边跳舞了～有看到吗～？",central:"你最棒了～今晚茉莉请你吃两碗船面～",south:"“太赞啦～”这句南部话，全馆就属茉莉说得最标准哦～"},
 rin:{north:"我的心跳升到一百四，明明没上场。……恭喜你",isan:"欢呼声太大，害我填错了两格数字。……算了，恭喜你",central:"我写了三页计划，结果只用了一页。很厉害",south:"这里比拳馆潮湿，状态却比哪次都好。恭喜你"},
 ploy:{north:"最后那一下节奏很漂亮，借我学一学",isan:"我没有尖叫哦。……只是跟着别人喊而已",central:"背挺直一点，这张照片会在拳馆墙上挂很久",south:"坐了那么远的车，值了。恭喜你"},
 fah:{north:"下一条归珐！珐预定了！",isan:"帅爆了！珐差点也跳上拳台了！",central:"让珐系一下！就走到车那边而已！",south:"赢啦啦啦！去海边玩吧！腰带防水吗！"}};
/* Kru Daeng closes with where the camp stands in this region (1–4 belts) */
const RC_MSG={
 north:["北部第一条。再拿下三个府，地区冠军就会自己写信来","两条了，北部刚好走到一半。先休息到不累了，再出发","再一条就能挑战北部冠军。今晚我就开始找她的录像","北部四条齐了，回拳馆等信就行"],
 isan:["东北第一条。车坐得我腰都疼了，不过值得","两条了，东北走到一半。……回程谁要是吃了辣的青木瓜沙拉，不准坐我旁边","东北还差一条。那位冠军肯定听过我们拳馆的名字了","东北四条齐了，挑战信很快就到。先回去好好睡一觉"],
 central:["中部第一条。这一带的观众嘴巴很毒，今晚全都安静了","两条了，中部走到一半。……谁把车上的零食吃光的，举手","再一条就能挑战中部冠军。那天的观众会是今天的十倍，记得怎么呼吸","中部四条齐了，回拳馆等信吧。这次大概会连摄影师一起来"],
 south:["大老远跑到南部，带着第一条腰带回家，油钱值了","南部两条了，走到一半。海也看过了，剩下的就是训练","南部还差一条。那位冠军大概在看我们的录像，我们也在看她的","南部四条腰带齐了，信会自己寄到拳馆。……只要邮差没有先跑去玩水"]};
const rcBang=t=>/^(ja|zh)$/.test(window.LANG||"")?String(t).replace(/!$/,"！"):t;
function rcSteps(G,h){const d=h.venue,C=RC[d],D=ROAD_DEST[d],f=G.F[h.id];if(!C||!D||!f||!RG[D.r])return null;
  const r=D.r,N=f.name,F=!!RC_F[d],who=F?"当地女主持人":"当地主持人",base=F?"mc_north_f":"mc_"+r,mc=(t,hy)=>({n:"npc",who,img:base+(hy?"_hype":""),t:rcBang(t)}),
    old=(G.honors||[]).filter(x=>x.kind==="rgbelt"&&x.venue===d).length>1,first=typeof rfFirst==="function"?rfFirst(G):rgEd(G)<=1,win=[{id:h.id,l:"fight",f:"happy"}];
  const S=[mc((old?C.m2:C.m)(N),1)];
  for(const t of C.g(N)){if(t[0]==="!")S.push(mc(t.slice(1)));else if(t[0]==="+")S.push({fx:rcOut},{n:"nar",show:win,t:t.slice(1)});else S.push({n:"nar",show:[],t});}
  if(first)for(const t of C.ch)S.push(t[0]==="@"?{n:"npc",who:REGION.oppName(G,d),show:[],t:t.slice(1)}:{n:"nar",show:[],t});
  const L=HON_SAY[h.id];S.push({n:h.id,f:"happy",l:"fight",t:old&&L?L.def[(h.week||0)%L.def.length]:C.s[h.id]||C.s._});
  const T=G.region.trip&&G.region.trip.party,n=REGION.beltCount(G,r),fans=HON_GIRLS.filter(id=>id!==h.id&&G.F[id]&&G.F[id].camp==="player"&&(G.F[id].bond||0)>=40&&(!T||T.includes(id)));
  if(fans.length){const w=fans[(REGION.beltTotal(G)+(h.week||0))%fans.length];S.push({n:w,f:"happy",l:"casual",t:RC_FAN[w][r]});}
  S.push({n:"coach",t:RC_MSG[r][Math.max(0,Math.min(3,n-1))]});return S;}
/* the belt, the fireworks and the fanfare come with the line that hands it over */
function rcOut(){const S=UI.scene;if(!S)return;S.awOn=1;S.awT0=Date.now();try{AU.sfx("champ");buzz([40,60,120]);}catch(e){}[300,900,1700,2700,4000].forEach(ms=>setTimeout(()=>{if(UI.scene===S)AU.sfx("pop");},ms));}
const rcOpts=(G,h)=>RC[h.venue]?{awLate:true,...(rgEd(G)<=1?{fig:{sheet:`rgp_${h.venue}_sheet.webp`}}:{})}:{};
const rcVars=h=>{const C=h&&h.kind==="rgbelt"&&RC[h.venue];return C?` style="--c1:${C.c[0]};--c2:${C.c[1]};--c3:${C.c[2]};--rc:${RG[ROAD_DEST[h.venue].r].col}${h.venue==="nakhonsi"?";--sb:#f3e2b8,#c89a5a":""}"`:"";};
const rcSeal=h=>!h?"":h.kind==="rgbelt"&&RC_PX[h.venue]?pxIcon(RC_PX[h.venue][0],RC_PX[h.venue][1]):/^rg(_|nat)/.test(h.kind)&&typeof trophySVG==="function"?trophySVG("cup",CUP_PAL[h.cup?"rg_"+h.cup:h.kind]||CUP_PAL.rgnat):"";
/* 12 × 12 emblems: white temple · naga prow · broken sword · carriage horse · red lotus · dinosaur · lightning · candle · monkey · krap clappers · dessert tray · gem · flag on the prow · oyster · shadow puppet · mermaid tail */
const RC_K="#3a2412";
const RC_PX={
 chiangrai:[["......w.....","......w.....",".....www....","w....wkw...w","w...wwwww..w","ww..wkwkw.ww","ww.wwwwwwwww","wwwwwkkkwwww",".wwkwkkkwkw.",".wwkwkkkwkw.","wwwwwkkkwwww","bbbbbbbbbbbb"],{w:"#ffffff",k:"#7d93b8",b:"#cfe0f0"}],
 nan:[["..y..y......",".yyyyyy.....",".ygggggy....","ygkggggg....","ygggggrr....",".gggg.......",".ggg........",".gggg.......","..ggggg....r","...gggggggrr","bbbbbbbbbbbb",".b.bb.bb.b.b"],{g:"#2f9a5a",y:"#f7d24a",k:RC_K,r:"#e23b4e",b:"#5ab4ff"}],
 uttaradit:[["ww........s.",".ww......ss.","..ww....ss..","...ww..sk...","....wwk.....","............","....ss......","...ssww.....","y.yss.ww.y..",".yy....wyy..","ddy.....ydd.","dd.......dd."],{w:"#f4f8ff",s:"#c6d2e4",k:RC_K,y:"#f7d24a",d:"#8a3a22"}],
 lampang:[[".....h.h....","....hbbb....","...hbbkbb...","..hbbbbbbb..","..hbbbbbbbb.",".hhbbbb.bb..",".hbbbbb.....","hhbbbbb.....","hbbbbbbb....","rryrryrr....","bbbbbbbb....","bbbbbbbb...."],{b:"#a8673a",h:"#4a2a18",k:"#1a1010",r:"#ff7fb0",y:"#f7d24a"}],
 udon:[["............",".....pp.....","..p..pp..p..","..pp.pp.pp..",".ppppwwpppp.","p.pppwwppp.p","ppppwwwwpppp",".pppwyywppp.","..ppwyywpp..","gg.pppppp.gg",".gggggggggg.","...gggggg..."],{p:"#f0408a",w:"#ffd0e4",y:"#f7d24a",g:"#3f9a5a"}],
 khonkaen:[[".......ggg..","......gkggg.","......ggggg.","......gg....",".....gg.....","....ggg.....","g..ggggg....","gg.gggggg...",".gggggggg...","..ggllggg...","...gg..gg...","...gg..gg..."],{g:"#7a9a4a",l:"#c8d890",k:"#1a1010"}],
 buriram:[["......yyyy..",".....yyyy...","....yyyy....","...yyyy.....","..yyyyyyy...",".....yyy....","....yyy.....","...yyy......","...yy.......","..yy........","..y.........","............"],{y:"#ffe14a"}],
 ubon:[["......o.....",".....oy.....",".....yyo....","......y.....",".....www....",".....wcw....",".....www....",".....wcw....",".....www....","...ddwcwdd..","..dyddddyyd.",".dddddddddd."],{o:"#ff7a2a",y:"#ffe14a",w:"#fff0c2",c:"#e0a030",d:"#b06a1a"}],
 lopburi:[["............","...bbbbbb...","..bbbbbbbb..",".tbffffffbt.","ttbfkffkfbtt","ttbffffffbtt",".tbfffffbbt.","..bfkkkkfb..","...ffffff...","....bbbb....","...bbbbbb...","..bb.bb.bb.."],{b:"#8a5a34",f:"#f0c89a",t:"#d89a6a",k:"#2a1410"}],
 suphan:[["............","..ww....ww..",".wwww..wwww.",".wddw..wddw.",".wddw..wddw.",".wddw..wddw.",".wddw..wddw.",".wddw..wddw.",".wwww..wwww.","..ww....ww..","n..n....n..n",".n........n."],{w:"#d89a4a",d:"#8a4a1a",n:"#8fdc4a"}],
 phetchaburi:[["............","............","..yyyyyyyy..",".ybbybbybby.",".yyyyyyyyyy.",".ooooooooow.",".oyyyyyyyyo.",".oooooooooo.","ssssssssssss",".swwssswwss.","..ssssssss..","............"],{y:"#f7d98a",b:"#b0702a",o:"#e0a040",s:"#c8d0dc",w:"#ffffff"}],
 chanthaburi:[["............","...pppppp...","..pwwpplpp..",".pwppppplpp.","ppppppppppPP",".dPpppppPPd.","..dPpppPPd..","...dPpPPd...","....dPPd....",".....dd.....","............","............"],{p:"#b06ae8",P:"#7a34c0",l:"#d8a8ff",w:"#ffffff",d:"#5a2090"}],
 chumphon:[["..krrrr.....","..krrrrrr...","..krrrrr....","..krrr......","..k.........","..bb........","..bbb.......","...bbb......","...ybbb.....","....ybbbb..b","wwwwwbbbbbbb",".w.ww.ww.ww."],{k:"#3a2412",r:"#e23b4e",b:"#b06a34",y:"#f7d24a",w:"#5ab4ff"}],
 surat:[["............","...gggggg...","..gglglggg..",".glgglgglgg.",".gggggggggg.",".wwwwwwwwww.",".wwwppPwwww.",".gwwppPwwwg.",".glwwwwwwlg.","..gglgglgg..","...gggggg...","............"],{g:"#7f93a0",l:"#b8ccd6",w:"#f4f8ff",p:"#ffd0e4",P:"#f0a0c0"}],
 nakhonsi:[[".....kk.....","....kkkk....","...kkkkk....","..kkkoko....",".kkkkkkkkk..","...kkkkk....","....kkk...k.","..kkkkkkkkk.",".kk.kkk.....","k...kkkk....","...kk..kk...","..kkk..kkk.."],{k:"#2a1810",o:"#f7a531"}],
 songkhla:[["............",".tt......tt.","tttt....tttt","tTttt..tttTt",".tTttttttTt.","..tttTTttt..","....tTTt....","....tttt....",".....TT.....",".w..tttt..w.","www.tTTt.www","wwwwttttwwww"],{t:"#3fd0b0",T:"#1f8a80",w:"#8fd3ff"}]};

/* ---------- 3) the stamps (the ceremony below ends with one) ---------- */
/* 16 × 16 ring with a small emblem: lotus and thorn (Baibua) · ruby (Tabtim) · crown (Alicia) · hibiscus (Chaba) · four petals (the whole tournament) */
const RS_RING=["....oooooooo....","..oowwwwwwwwoo..",".owwccccccccwwo.",".owccccccccccwo.","owccccccccccccwo","owccccccccccccwo","owccccccccccccwo","owccccccccccccwo","owccccccccccccwo","owccccccccccccwo","owccccccccccccwo","owccccccccccccwo",".owccccccccccwo.",".owwccccccccwwo.","..oowwwwwwwwoo..","....oooooooo...."];
const RS_EM={
 north:[".....ll.....","..l..ll..l..",".ll.llll.ll.",".lll.ll.lll.","llllllllllll",".llll..llll.","..lllyylll..","...llllll..."],
 isan:["............","...llllll...","..llwwllll..",".lllwllllll.","..dllllldd..","...dllldd...","....dldd....",".....dd....."],
 central:["............",".l....l....l",".ll..lll..ll",".lll.lyl.lll",".lllllllllll",".llyllyllyll",".lllllllllll",".ddddddddddd"],
 south:["....lll.....","..l.lll.l...",".llllllllll.",".lll.y.llll.","..lllyylll..",".llllyyyll..",".lll.ll.yll.","..l..ll..l.."]};
const RS_C={north:["#7a2048","#e86fa0","#ffe3ef"],isan:["#6a0f1c","#d23246","#ffd9d2"],central:["#122a60","#2f62c8","#dbe8ff"],south:["#0b4636","#1f9a7a","#d8fff0"],nat:["#7a4a08","#f1c232","#fff6cf"]};
function rsSVG(k){const C=RS_C[k];if(rsSVG[k])return rsSVG[k];const rows=RS_RING.map(x=>[...x]);
  if(k==="nat"){const P=(x,y,c)=>{for(const [i,j] of [[1,0],[2,0],[0,1],[1,1],[2,1],[3,1],[0,2],[1,2],[2,2],[3,2],[1,3],[2,3]])rows[y+j][x+i]=c;};P(6,2,"1");P(10,6,"2");P(6,10,"3");P(2,6,"4");for(const [x,y] of [[7,6],[8,6],[6,7],[7,7],[8,7],[9,7],[6,8],[7,8],[8,8],[9,8],[7,9],[8,9]])rows[y][x]="s";}
  else RS_EM[k].forEach((row,y)=>[...row].forEach((c,x)=>{if(c!==".")rows[y+4][x+2]=c;}));
  return rsSVG[k]=pxIcon(rows.map(x=>x.join("")),{o:C[0],w:C[2],c:C[1],l:C[2],d:C[0],y:"#f7ce57",s:"#ffffff",1:RS_C.north[1],2:RS_C.isan[1],3:RS_C.south[1],4:RS_C.central[1]});}
const RS_CID=r=>RG_CID0[r],rsHas=(G,r)=>!!(G&&(r==="nat"?G.rgSt&&G.rgSt.nat:(G.rgSt&&G.rgSt[r])||(G.region&&(G.region.cups||[]).includes(r))||(G.honors||[]).some(h=>h.kind==="rg_"+r)));
const rsNew=(G,r)=>!(G.rgSt&&G.rgSt[r])&&(G.honors||[]).filter(h=>h.kind==="rg_"+r).length<=1;
const rsN=G=>RG_ORDER.filter(r=>rsHas(G,r)).length;
const rsTxt=k=>k==="nat"?["四地区冠军","诗里猜拳馆"]:["击败冠军",RG0[k].name];
/* the stamp itself: the ring and a ribbon with the words */
const rsMark=(k,cl)=>{const t=rsTxt(k);return `<span class="rgst k-${k} ${cl||""}" style="--so:${RS_C[k][0]};--sc:${RS_C[k][1]}">${rsSVG(k)}<b>${esc(t[0])}</b><small>${esc(t[1])}</small></span>`;};
/* on her card in the Characters tab: low on the picture, clear of the face */
const rsBadge=(G,id)=>{const r=RG_ORDER.find(x=>RS_CID(x)===id);return r&&rsHas(G,r)?rsMark(r,"card"):"";};
/* her profile page and her row in the card album */
const rsChip=(G,id)=>{const r=RG_ORDER.find(x=>RS_CID(x)===id);return r&&rsHas(G,r)?`<span class="beltb">${rsMini(r)}${esc(rsTxt(r).join(" · "))}</span>`:"";},rsAlb=(G,id)=>{const r=RG_ORDER.find(x=>RS_CID(x)===id);return r&&rsHas(G,r)?" "+rsMini(r):"";};
const rsMini=r=>`<i class="rgst-i">${rsSVG(r)}</i>`;
/* the trophy room: four places, the gold one in the middle */
function rsShelf(G){if(!G||!G.region||!rsN(G))return "";REGION.css&&REGION.css();rsCss();
  const cell=k=>`<span class="rs-slot${rsHas(G,k)?"":" off"}">${rsHas(G,k)?rsMark(k):`<i></i><small>${esc(rsTxt(k)[k==="nat"?0:1])}</small>`}</span>`;
  return `<div class="tshelf rs-shelf"><span class="tlbl">击败冠军印章 <b>${rsN(G)}/4</b> <small>四地区冠军赛</small></span><div class="rs-row">${["north","isan","nat","central","south"].map(cell).join("")}</div></div>`;}
/* the moment: her picture, an empty place, and the player presses the stamp */
function rsPop(k,next){const G0=G;G0.rgSt=G0.rgSt||{};rsCss();UI.rsNext=next;UI.modal={type:"rgstamp",k,on:0};render();}
function rsPopHTML(m){const k=m.k,nat=k==="nat",cid=nat?null:RS_CID(k),NC=!nat&&G.region.nc&&G.region.nc[k],c=(G.region.champ||{})[k]||{},me=G.F[c.fid],on=m.on;
  const pic=nat?`<div class="rs-four">${RG_ORDER.map(r=>rsHas(G,r)?rsMark(r):`<span class="rs-slot off"><i></i><small>${esc(RG0[r].name)}</small></span>`).join("")}</div>`:`<img class="rs-ch" src="${NC?`${ASSET}logo.webp`:stand(cid,"fight","happy")}" alt="">`;
  return `<div class="rs-pop${on?" on":""}${nat?" nat":""}" style="--bg:url(${ASSET}${BGIMG[nat?"hall":"rg_"+RG_CH[k].ring]});--sc:${RS_C[k][1]}"><div class="rs-pic">${pic}<div class="rs-at">${on?rsMark(k,"big"):'<i class="rs-hole"></i>'}</div></div>
    <h2>${nat?"四地区冠军":esc(RG0[k].nick)}</h2><p>${nat?"诗里猜拳馆，四个地区第一的女子泰拳馆":`${esc(RG[k].champ)} · ${esc(RG[k].name)}${me?` · ${esc(me.name)} ${c.w||2}-${c.l||0}`:""}`}</p>
    ${nat?"":`<div class="rs-pips">${RG_ORDER.map(r=>`<i class="${rsHas(G,r)&&(r!==k||on)?"on":""}" style="--c:${RS_C[r][1]}"></i>`).join("")}</div>`}
    <div class="mfoot">${on?"<button class=\"btn primary\" data-act=\"rsgo\">继续 ▸</button>":"<button class=\"btn gold big\" data-act=\"rspress\">盖章</button>"}</div></div>`;}
if(typeof XMODAL!=="undefined")XMODAL.rgstamp=m=>({body:rsPopHTML(m),foot:false});
if(typeof ACT!=="undefined")Object.assign(ACT,{
  rspress:()=>{const m=UI.modal;if(!m||m.type!=="rgstamp"||m.on)return;m.on=1;G.rgSt=G.rgSt||{};if(!G.rgSt[m.k])G.rgSt[m.k]=gameWeek(G);save();try{AU.sfx("kick");buzz([90]);}catch(e){}render();setTimeout(()=>{try{AU.sfx("champ");}catch(e){}},260);},
  rsgo:()=>{const f=UI.rsNext;UI.rsNext=null;UI.modal=null;render();if(f)f();}});
/* leaving the page by ✕ or Esc still leaves the stamp on, and the trip carries on */
if(typeof ACT!=="undefined"&&!ACT._rsx){ACT._rsx=1;const _c=ACT.closeModal;ACT.closeModal=function(){const m=UI.modal;if(m&&m.type==="rgstamp"){if(!m.on)ACT.rspress();ACT.rsgo();return;}return _c.apply(this,arguments);};}
function rsCss(){if(typeof document==="undefined"||document.getElementById("rscss"))return;const s=document.createElement("style");s.id="rscss";s.textContent=`
.rgst{display:inline-grid;justify-items:center;line-height:1;filter:drop-shadow(0 2px 0 rgba(0,0,0,.45))}
.rgst svg{width:48px;height:48px;display:block;margin:0}
.rgst b,.rgst small{display:block;white-space:nowrap;color:#fff;background:var(--so);font-weight:700}
.rgst b{font-size:12px;padding:3px 7px 2px;margin-top:-12px;border:2px solid var(--sc);border-bottom:0;position:relative}
.rgst small{font-size:11px;padding:1px 7px 3px;border:2px solid var(--sc);border-top:0;position:relative}
.rgst-i{display:inline-block;width:20px;height:20px;vertical-align:-5px;margin-right:4px}.rgst-i svg{width:20px;height:20px;display:block;margin:0}
.pcard .pthumb .rgst.card{position:absolute;left:50%;bottom:5px;transform:translateX(-50%) rotate(-5deg);max-width:96%}
.pcard .pthumb .rgst.card svg{width:32px;height:32px}.pcard .pthumb .rgst.card b{margin-top:-7px;font-size:11px;padding:2px 5px 1px}.pcard .pthumb .rgst.card small{font-size:10px;padding:1px 5px 2px}
.rs-shelf .rs-row{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;align-items:end;padding:8px 2px 10px}
.rs-slot{display:grid;justify-items:center;align-content:end;gap:4px;min-width:0}.rs-slot .rgst{max-width:100%}.rs-shelf .rgst svg{width:40px;height:40px}.rs-shelf .rgst b{white-space:normal;text-align:center;font-size:10px;padding:2px 4px;margin-top:-9px;border-bottom:2px solid var(--sc)}.rs-shelf .rgst:not(.k-nat) b,.rs-shelf .rgst.k-nat small{display:none}.rs-shelf .rgst small{white-space:normal;text-align:center;font-size:10.5px;line-height:1.15;padding:2px 4px;margin-top:-9px;border-top:2px solid var(--sc)}
.rs-slot.off i{width:40px;height:40px;border:3px dashed #6a5a86;border-radius:50%;display:block}.rs-slot.off small{font-size:10.5px;color:#a99cc4;text-align:center}
.rs-pop{display:grid;gap:8px;text-align:center}.rs-pop h2,.rs-pop p{margin:0;padding:0;text-align:center;justify-content:center}
.rs-pic{position:relative;height:min(46dvh,340px);overflow:hidden;background:linear-gradient(rgba(20,16,32,.1),rgba(20,16,32,.55)),var(--bg) center/cover;image-rendering:auto;border:3px solid var(--sc)}
.rs-ch{position:absolute;left:36%;top:4%;height:190%;width:auto;max-width:none;transform:translateX(-50%)}
.rs-at{position:absolute;right:5%;bottom:7%;display:grid;place-items:center;min-width:112px;min-height:112px}
.rs-hole{width:96px;height:96px;border:4px dashed #fff;border-radius:50%;opacity:.75;animation:rsHole 1.2s steps(2) infinite}
.rgst.big svg{width:96px;height:96px}.rgst.big b{font-size:17px;margin-top:-20px;padding:5px 10px 2px}.rgst.big small{font-size:14px;padding:2px 10px 5px}
.rgst.big{animation:rsSlam .34s cubic-bezier(.3,0,.7,1) both;rotate:-6deg}.rs-pop.on .rs-pic{animation:rsShake .3s steps(4) .24s both}
.rs-four{position:absolute;inset:0;display:grid;grid-template-columns:1fr 1fr;justify-items:center;align-content:space-between;padding:8px 6px}.rs-four .rgst svg{width:40px;height:40px}.rs-four .rgst b{font-size:11px;padding:2px 5px 1px;margin-top:-9px}.rs-four .rgst small{font-size:10.5px;padding:1px 5px 2px}.rs-pop.nat .rgst.big svg{width:80px;height:80px}.rs-pop.nat .rgst.big b{font-size:14px;margin-top:-16px;padding:4px 8px 2px}.rs-pop.nat .rgst.big small{font-size:12px;padding:1px 8px 4px}.rs-pop.nat .rs-hole{width:80px;height:80px}
.rs-pop.nat .rs-at{right:auto;left:50%;bottom:50%;transform:translate(-50%,50%)}.rs-pop.nat .rgst.big{rotate:0deg}
.rs-pips{display:flex;gap:6px;justify-content:center}.rs-pips i{width:14px;height:14px;border:2px solid #6a5a86;background:#241a38}.rs-pips i.on{background:var(--c);border-color:#fff}
@keyframes rsSlam{0%{opacity:0;scale:2.6}60%{opacity:1;scale:2.1}100%{scale:1}}@keyframes rsShake{0%,100%{translate:0 0}25%{translate:-4px 3px}50%{translate:4px -2px}75%{translate:-2px -3px}}@keyframes rsHole{50%{opacity:.35}}
.awardfx.pv>i{background:var(--c1)}.awardfx.pv>i:nth-child(3n){background:var(--c2)}.awardfx.pv>i:nth-child(4n){background:var(--c3)}
.awardfx.pv .awardbelt .strap{background:linear-gradient(var(--rc),#1a1024 55%,var(--rc))}.awardfx.pv .awardbelt .seal{background:radial-gradient(circle,var(--sb,#5a3a7a,#2a1a42 70%))}.awardfx.pv .awardbelt .seal svg{width:44px;height:44px;display:block;margin:0}
.awardfx.pv .awardname,.awardfx.cup .awardname{max-width:94vw;overflow:hidden;text-overflow:ellipsis}
@media (max-height:700px){.awardfx.pv .awardbelt{top:1%;height:52px;width:min(190px,48vw)}.awardfx.pv .awardbelt .strap{height:26px}.awardfx.pv .awardbelt .seal{width:68px;height:48px;border-width:4px}.awardfx.pv .awardbelt .seal svg{width:32px;height:32px}.awardfx.pv .awardname,.awardfx.cup .awardname{top:calc(1% + 54px);padding:2px 10px;font-size:12.5px}.awardfx.cup .awardbelt{top:1%;height:52px}.awardfx.cup .awardbelt .seal,.awardfx.cup .awardbelt .seal svg{width:50px!important;height:50px!important}}
.awardfx.cup .awardbelt .strap{display:none}.awardfx.cup .awardbelt .seal{border:0;background:none;box-shadow:none;width:84px;height:84px;filter:drop-shadow(0 0 12px #ffcc53)}.awardfx.cup .awardbelt .seal svg{width:78px;height:78px;display:block}
.rs-pop .mfoot .btn{flex:1 1 100%;width:100%}
@media (min-width:980px){.rs-shelf .rgst b,.rs-shelf .rgst small{font-size:12px}.rs-shelf .rgst svg{width:52px;height:52px}.rs-slot.off i{width:52px;height:52px}}
@media (prefers-reduced-motion:reduce){.rgst.big,.rs-pop.on .rs-pic,.rs-hole{animation:none}}`;document.head.appendChild(s);}
rsCss();

/* ---------- 2) the award ceremony ---------- */
const RC_BACK={baibua:n=>`我自己刻了${n}的名字。有一个字手抖了……可是我最喜欢的就是那个字`,tabtim:n=>`塔婷擦到能照出自己的脸！里面那个输家还在笑呢，哈哈！……来，拿去，${n}!`,
 alicia:n=>`今晚没有人叫我笑。……这个是我自己想笑的。来，拿着，${n}`,chaba:n=>`……这座刻得比其他的深。${n}的名字……这样就不会磨掉`};
const RC_GIRL={kati:["happy","刚开始的时候，拳馆只有几个人和一个旧沙袋……现在台边的人，我都数不过来了"],mali:["happy","茉莉没有哭哦～……好吧在哭，不过是甜甜的眼泪～"],
 rin:["happy","我算过我们能走到这里的几率，是两百分之一。……谢谢你们没有一个人相信我"],ploy:["happy","以前我是为了让别人骄傲才打拳的。……今晚是我自己觉得骄傲，感觉怪怪的，不过不坏"],fah:["happy","四地区冠军就是珐！……好啦，珐和大家！但是珐要站正中间！"]};
/* the cup in her hands is the one shown above */
function rcCup(r){const S=UI.scene;if(!S||!S.award)return;S.award={...S.award,cup:r,lb:r?honorLabel("rg_"+r):"四地区冠军 · 诗里猜拳馆"};if(r)try{AU.sfx("champ");}catch(e){}}
function rcAward(G){const R=G.region,cups=RG_ORDER.filter(r=>(R.cups||[]).includes(r)),miss=RG_ORDER.filter(r=>!cups.includes(r)),all=!miss.length,nm=r=>{const c=R.champ[r],f=c&&G.F[c.fid];return f?f.name:"诗里猜拳馆";},kati=rgIn(G,"kati");
 /* the stage holds three at most: Fah gets the middle, as she asked */
 const photo=["kati","fah","baibua"].filter(id=>id==="baibua"||rgIn(G,id)).map(id=>({id,l:"fight",f:"happy"})),ours=CANON_IDS.filter(id=>rgIn(G,id)).map(id=>({id,l:"fight",f:"happy"}));
 return [
 {n:"nar",bg:"camp_day",show:[],t:"四地区泰拳协会的旧皮卡停在拳馆门口。那晚在场的体育代表下了车，抱着一个空木箱"},
 {n:"npc",who:"体育代表",t:"那晚的闭幕式，直到结束都没有人宣布赢家的名字。这几天我都睡不好"},
 {n:"npc",who:"体育代表",t:all?"请先把四座奖杯借给我刻名字。星期六晚上，请全馆的人到拳台上领回去":"请先把奖杯借给我刻名字。星期六晚上，请全馆的人到拳台上领回去"},
 {n:"npc",who:"体育代表",t:"这次没有赞助商，也没有纳迦的招牌，只有拳台和观众"},
 {n:"nar",bg:"hall",show:[],t:"星期六晚上，塔佩体育馆。人多到只能坐在台阶上，四个地区的老拳师们坐满了第一排"},
 {n:"npc",who:"主持人",img:"gala_mc_hype",t:"各位观众！四地区冠军赛！十六个府，四位冠军，还有一个从没在这拳台上被念出来的名字！"},
 {fx:()=>{const S=UI.scene;if(S){S.awOn=1;S.awT0=Date.now();}try{AU.startMusic("victory");AU.sfx("champ");buzz([40,60,40,60,160]);}catch(e){}[300,900,1500,2300,3300,4600].forEach(ms=>setTimeout(()=>{if(UI.scene===S)AU.sfx("pop");},ms));}},
 {n:"npc",who:"主持人",img:"gala_mc_hype",t:"四地区冠军……诗里猜拳馆！"},
 {n:"nar",show:ours.slice(0,3),t:"全馆的人一起走上拳台。最上面的围绳被压低，让每个人都跨过去"},
 {n:"nar",t:"捧奖杯上来的不是裁判。各地区冠军抱着自己曾经失去的奖杯，一个一个走上台，亲手交出来"},
 ...cups.flatMap(r=>{const cid=RG_CID0[r];return [{fx:()=>rcCup(r)},{n:cid,f:cid==="chaba"?"flustered":"happy",l:"fight",show:[{id:cid,l:"fight",f:"happy"}],t:rcBang(RC_BACK[cid](nm(r)))}];}),{fx:()=>rcCup(null)},
 ...rgIf(miss.length>0,[{n:"nar",show:miss.slice(0,3).map(r=>({id:RG_CID0[r],l:"fight",f:"happy"})),t:`${(x=>x.charAt(0).toUpperCase()+x.slice(1))(miss.map(r=>RG0[r].name).join(" · "))}的奖杯留在了当地。不过冠军还是走上台和大家站在一起，说下次来把它们凑齐`}]),
 ...CANON_IDS.filter(id=>rgIn(G,id)&&RC_GIRL[id]).map(id=>({n:id,f:RC_GIRL[id][0],l:"fight",show:[{id,l:"fight",f:"happy"}],t:RC_GIRL[id][1]})),
 {n:"nar",show:[],t:kati?"红角有一把空椅子。卡蒂把猜师傅的小照片放在上面，转到能看见整个拳台的方向":"红角有一把空椅子。丹师傅把猜师傅的小照片放在上面，转到能看见整个拳台的方向"},
 {n:"npc",who:"主持人",img:"gala_mc",t:"丹师傅，请说几句吧。……短一点也行"},
 {n:"coach",t:"……猜师傅，这位子还行吧"},
 {n:"nar",show:photo,t:"摄影师让大家靠近一点。小拳馆的五个人，四个地区的四位冠军，一位师傅，还有一把椅子。一、二、三"},
 {n:"npc",who:"体育代表",t:"最后还有一样。这是协会的荣誉牌，正中间留了空位，请经理亲手盖章"}];}
/* back at the camp once the gold stamp is on: the last page of the chapter */
function rcHome(G){const fah=rgIn(G,"fah");return [
 {n:"nar",bg:"camp_night",show:[],t:"那天深夜，荣誉牌挂在了猜师傅亲手写的旧木招牌旁边。招牌上的字褪色了，但没有人想过要换"},
 {n:"coach",t:"挂得有点歪"},
 {n:"nar",show:[],t:fah?"珐把它扶正，丹师傅又把它弄歪。“就这样，跟旧招牌一样。”":"有人想把它扶正，丹师傅摆了摆手。“就这样，跟旧招牌一样。”"},
 {n:"nar",t:"四地区冠军赛 完"},
 {n:"coach",t:"都去睡吧。明天一样早上五点"}];}
/* a later edition won with all four cups: one short night, no repeat of the first */
function rcAgain(G,ed){const id=CANON_IDS.filter(x=>rgIn(G,x)&&RC_GIRL[x])[ed%5]||null;return [
 {n:"nar",bg:"hall",show:[],t:`塔佩体育馆的灯再次全部亮起。四地区冠军赛 第${ed}，就此落幕`},
 {n:"npc",who:"主持人",img:"gala_mc_hype",t:"四地区冠军……依然是诗里猜拳馆，各位观众！"},
 {n:"npc",who:"体育代表",t:"那块荣誉牌上还有空位。第一次的时候，我就先留好了"},
 ...(id?[{n:id,f:"happy",l:"fight",t:{kati:"这次我一点都不紧张！……骗人的，手在抖",mali:"这次茉莉带了两条手帕～",rin:"这次我算的是我们会赢……很高兴这次算对了",ploy:"守住比夺下来更难呢……不过我喜欢这样",fah:"珐就说会再站在正中间的！"}[id]}]:[]),
 {n:"coach",t:"好。……明天一样早上五点"}];}
Object.assign(REGION,{
  /* the week after the Naka night; every scene that comes after it waits */
  awardDue(G){const F=G.region&&G.region.final;return !!(F&&F.won&&!G.region.award&&gameWeek(G)>=(F.wonAbs||0)+1);},
  playAward(G,done){const R=G.region,fin=()=>{try{AU.startMusic("hub");}catch(e){}save();done();};
    playScene(rcAward(G),()=>{R.award=gameWeek(G);save();rsPop("nat",()=>{playScene(rcHome(G),fin,{bg:"camp_night",look:"casual"});});},{bg:"camp_day",look:"fight",award:{kind:"rgnat",lb:"四地区冠军 · 诗里猜拳馆"},awLate:true});},
  playAgain(G,done){const R=G.region;R.edAward=rgEd(G);const aw={kind:"rgnat",lb:"四地区冠军 · 诗里猜拳馆"};try{AU.startMusic("victory");AU.sfx("champ");}catch(e){}
    playScene(rcAgain(G,rgEd(G)),()=>{try{AU.startMusic("hub");}catch(e){}save();done();},{bg:"hall",look:"fight",award:aw});}});

/* v1.91.550 (Man, 25 Dec: "keep detailed stats, above all in the regional tier") — anonymous play statistics for the regional chapter.
   Ships last inside region.js, because the chapter's own functions only exist once that file has loaded (stats.js runs long before it, so none of
   the regional buttons were ever counted). Reads the game, never changes it: the only thing kept in the save is G.flags.stRg (a few counters).
   Events: region_step · region_belt · region_cup · region_champ · region_trip · region_tap · region_story · region_final · region_duel · region_folk ·
   region_camp (branches, rookies' licences) · region_state (one full line every 4 game weeks) · date (activity "hang") · champ_offer / champ_join.
   The bouts themselves (region_fight) and the opening are sent from stats.js. */
(function(){
  if(typeof window==="undefined"||!window.MTM_STATS||!MTM_STATS.track||typeof REGION==="undefined")return;
  const S=window.MTM_STATS,track=S.track,E=(f,d)=>{try{return f();}catch(e){return d===undefined?null:d;}};
  const g=()=>typeof G!=="undefined"&&G&&G.region?G:null,wk=()=>E(()=>gameWeek(G)),inWk=()=>E(()=>gameWeek(G)-(G.region.startAbs||0));
  const F=()=>{G.flags=G.flags||{};return G.flags.stRg=G.flags.stRg||{t:0};};
  /* call fn before / after a method or a global function of the chapter; a mistake here must never reach the game */
  const on=(o,k,fn)=>{const f=o&&o[k];if(typeof f!=="function")return;o[k]=function(){let pre=null;try{pre=fn.before?fn.before.apply(this,arguments):null;}catch(e){}const r=f.apply(this,arguments);try{fn.after&&fn.after.call(this,r,pre,arguments);}catch(e){}return r;};};
  const lvl=f=>E(()=>typeof lvOf==="function"?lvOf(f):f.lvl);

  /* ---------- 1. what the chapter looks like now, and what changed since the last look ---------- */
  const snap=()=>{const R=G.region,o={gala:R.galaDone?1:0,ed:R.edition||1,belts:{},champ:{},visit:{},cups:(R.cups||[]).slice(),offers:(R.offers||[]).slice(),sign:R.joinPend?R.joinPend.cid:null,joined:Object.keys(R.joined||{}),ep:{},way:Object.keys((R.way&&R.way.done)||{}),fin:R.final?(R.final.won?"won":"open"):null};
    for(const r of RG_ORDER){for(const p in (R.belts||{})[r]||{})o.belts[p]=r;const c=(R.champ||{})[r]||{};o.champ[r]=c.state||"locked";o.visit[r]=c.visit||null;const s=(R.ep||{})[r];if(s){for(const k in s.done||{})o.ep[r+"."+k]=1;if(s.fin)o.ep[r+".fin"]=1;if(s.inv)o.ep[r+".invite"]=1;}}return o;};
  let ref=null,last=null;
  const look=()=>{const G0=g();if(!G0||!G0.player){ref=null;return;}const n=snap();if(ref!==G0){ref=G0;last=n;return;}const o=last;last=n;const R=G0.region,w={weeks_in:inWk()};
    if(n.ed!==o.ed)track("region_step",{step:"edition",n:n.ed,...w});
    if(n.gala&&!o.gala)track("region_step",{step:"gala",...w});
    for(const p in n.belts)if(!o.belts[p])track("region_belt",{province:p,region:n.belts[p],belts_total:Object.keys(n.belts).length,belts_region:Object.values(n.belts).filter(x=>x===n.belts[p]).length,tries:(F().a||{})[p]||1,trips:F().t,...w});
    for(const r of RG_ORDER){const c=(R.champ||{})[r]||{};if(n.champ[r]!==o.champ[r])track("region_champ",{region:r,girl:RG_CID0[r],from:o.champ[r],to:n.champ[r],wins:c.w||0,losses:c.l||0,series_lost:c.tries||0,fighter:c.fid||null,...w});
      if(n.visit[r]!==o.visit[r])track("region_champ",{region:r,girl:RG_CID0[r],visit:n.visit[r],...w});}
    for(const r of n.cups)if(!o.cups.includes(r))track("region_cup",{region:r,n:n.cups.length,trips:F().t,...w});
    for(const c of n.offers)if(!o.offers.includes(c))track("champ_offer",{girl:c,weeks_in:w.weeks_in,cash:Math.round(G0.cash||0)});
    if(n.sign&&n.sign!==o.sign)track("champ_sign",{girl:n.sign,cash_left:Math.round(G0.cash||0),...w});
    for(const c of n.joined)if(!o.joined.includes(c))track("champ_join",{girl:c,n:n.joined.length,...w});
    for(const k in n.ep)if(!o.ep[k]){const [r,id]=k.split(".");track("region_story",{region:r,ep:id,result:id==="invite"?"invite":"won",...w});}
    for(const k of n.way)if(!o.way.includes(k))track("region_scene",{id:k,...w});
    if(n.fin&&n.fin!==o.fin)track("region_final",{at:n.fin,tries:R.final.tries||0,...w});};
  if(typeof save==="function")on(window,"save",{after:look});
  setInterval(()=>{try{look();}catch(e){}},3000);

  /* ---------- 2. trips: where, who goes, what it costs, how long the drive holds the player ---------- */
  on(REGION,"book",{before:()=>({cash:G.cash}),after:(r,pre,a)=>{if(!r||!r.ok)return;const T=G.region.trip||{},me=G.F[a[2]]||{},D=ROAD_DEST[a[1]]||{},f=F();f.t++;f.last=wk();
    track("region_trip",{at:"book",n:f.t,province:a[1],region:D.r||null,kind:T.local?"local":"belt",try_n:((f.a||{})[a[1]]||0)+1,cost:T.cost,cash_left:Math.round(G.cash||0),car:T.car||null,now:!!a[3],quick:!!T.quick,fighter:a[2],fighter_lv:lvl(me),fatigue:Math.round(me.fatigue||0),
      party:(T.party||[]).join(","),party_n:(T.party||[]).length,coach:!T.noCoach,weeks_in:inWk()});}});
  on(REGION,"cancel",{after:r=>{if(r)track("region_trip",{at:"cancel",weeks_in:inWk()});}});
  if(typeof ROAD!=="undefined"&&typeof ROAD.open==="function"){const o=ROAD.open;ROAD.open=function(dest,opts){const t=Date.now();try{S.ctx("trip:"+dest);if(opts&&typeof opts.onArrive==="function"){const cb=opts.onArrive;opts={...opts,onArrive:function(){try{track("region_trip",{at:"arrive",province:dest,road_s:Math.round((Date.now()-t)/1000),weeks_in:inWk()});}catch(e){}return cb.apply(this,arguments);}};}}catch(e){}return opts===undefined?o.call(this,dest):o.call(this,dest,opts);};}
  let tripT=0;on(REGION,"hotel",{before:()=>{tripT=Date.now();}});
  on(REGION,"home",{before:(G0,T)=>T,after:(r,T)=>{if(!T||!T.shopDone||T.__stH)return;T.__stH=1;track("region_trip",{at:"home",province:T.dest,won:!!T.won,town_s:tripT?Math.round((Date.now()-tripT)/1000):null,weeks_in:inWk()});}});

  /* ---------- 3. the champions' own stories, their games, and time spent with each of them ---------- */
  const story=(name,at)=>{const o=window[name];if(typeof o!=="function")return;window[name]=function(){const a=[...arguments];try{const p=at(a),f=F(),k=p.r+"."+p.id;f.e=f.e||{};const n=f.e[k]=(f.e[k]||0)+1;S.ctx("story:"+k);track("region_story",{region:p.r,ep:p.id,result:"start",try_n:n,weeks_in:inWk()});
      const cb=a[p.cb];a[p.cb]=function(){try{const s=(G.region.ep||{})[p.r]||{};if(!(p.id==="fin"?s.fin:(s.done||{})[p.id]))track("region_story",{region:p.r,ep:p.id,result:"not_yet",lost:((p.e||{}).__lost||[]).length,way:p.e&&p.e.__way?String(p.e.__way.t||"").slice(0,48):null,try_n:n,weeks_in:inWk()});}catch(e){}return cb&&cb.apply(this,arguments);};}catch(e){}return o.apply(this,a);};};
  story("epRun",a=>({e:a[2],id:a[2].id,r:a[3],cb:4}));story("epFinal",a=>({id:"fin",r:a[1],cb:2}));
  if(typeof DUEL!=="undefined"&&typeof DUEL.open==="function"){const o=DUEL.open;DUEL.open=function(r,practice,after){const t=Date.now();return o.call(this,r,practice,function(res){try{track("region_duel",{region:r,girl:RG_CID0[r],practice:!!practice,finished:!!res,wins:res?res.w:null,losses:res?res.l:null,s:Math.round((Date.now()-t)/1000)});}catch(e){}return after&&after.apply(this,arguments);});};}
  on(window,"rfAfter",{after:(r,pre,a)=>track("region_folk",{region:a[1],girl:a[3],won:!!a[4]})});
  on(REGION,"hangC",{before:G0=>!!G0.freeUsed,after:(r,used,a)=>{if(used||!a[0].freeUsed)return;const f=a[0].F[a[1]];S.ctx("hang:"+a[1]);track("date",{girl:a[1],activity:"hang",heart:E(()=>heartLv(f).lv),n:(a[0].region.hangI||{})[a[1]]||1,lover:REGION.isLovC(a[0],a[1])});}});
  on(REGION,"confSteps",{after:(r,pre,a)=>track("confess_ask",{girl:a[1],n:(a[0].region.confN||{})[a[1]]||1,heart:E(()=>heartLv(a[0].F[a[1]]).lv)})});

  /* ---------- 4. the underground final ---------- */
  on(REGION,"finalEnd",{before:()=>{const f=G.region.final,v=Object.values(f.cur||{});return {wins:v.filter(x=>x==="W").length,losses:v.filter(x=>x==="L").length,beat_ladda:(f.cur||{}).ladda==="W",prep:f.prep||null,lineup:Object.entries(f.line||{}).map(([k,x])=>k+":"+x+":"+((f.cur||{})[k]||"-")).join(",").slice(0,160)};},
    after:(r,pre)=>track("region_final",{at:"night_end",...pre,won:!!G.region.final.won,tries:G.region.final.tries||0,weeks_in:inWk()})});

  /* ---------- 5. branch camps and rookies ---------- */
  const camp=(name,what,p)=>on(window,name,{after:(r,pre,a)=>{if(r)track("region_camp",{what,...p(a),cash_left:Math.round(G.cash||0),weeks_in:inWk()});}});
  camp("brBuy","branch_open",a=>({region:a[1],spot:a[2],n:brList(G).length}));camp("brFacBuy","branch_build",a=>({region:a[1],id:a[2]}));camp("brHire","branch_hire",a=>({region:a[1],id:a[2]}));camp("brFire","branch_fire",a=>({region:a[1],id:a[2]}));
  camp("brOrdSet","branch_order",a=>({region:a[1],id:a[3]||"none"}));camp("brVisit","branch_visit",a=>({region:a[1],girl:a[2]}));camp("rkExam","coach_licence",a=>({girl:a[1],lv:(G.F[a[1]]||{}).ml||null}));

  /* ---------- 6. taps: which doors of the chapter players open (and which they never find) ---------- */
  const TAP={rgtravel:"map",rgplan:"province",rgtravelto:"province",rgstep:"plan_step",rghow:"how_to_win",rgser:"champ_page",rgsgo:"champ_accept",rgvisit:"champ_visit",rgduel:"duel_again",rgfinopen:"region_page",rgtier:"difficulty",rgquick:"quick_trip",rgfprep:"final_prep",rgfline:"final_board",rgfgo:"final_go",rgfforfeit:"final_forfeit",rgfagain:"final_again",rglegopen:"legend_page",rglego:"legend_go",
    lbgo:"limit_break",rgjoin:"champ_sign",rgbreak:"break_up",brtour:"branch_tour",bropen:"branch_page",brtab:"branch_tab",rkset:"rookie_mentor",rkrel:"rookie_release"};
  for(const k in TAP)on(ACT,k,{after:(r,pre,a)=>{const d=a[0];track("region_tap",{name:TAP[k],id:d&&(d.v||d.id)||null,k:d&&d.k||null});}});
  on(ACT,"rgchat",{after:(r,pre,a)=>track("feature",{name:"chat",id:a[0]&&a[0].v||null,v:null})});
  if(S.money)S.money(); /* the cash and star-dust log now covers the chapter's buttons too */

  /* ---------- 7. one full line every 4 game weeks: how far, who is in the camp, how long since the last trip ---------- */
  on(REGION,"weekly",{after:(r,pre,a)=>{const G0=a[0];if(!G0||G0!==G||G0.casual)return;const w=gameWeek(G0),f=F();if(w%4||f.sw===w)return;f.sw=w;const R=G0.region,n=snap(),mine=roster(G0),top=mine.slice().sort((x,y)=>(lvl(y)||0)-(lvl(x)||0))[0];
    const P={weeks_in:inWk(),trips:f.t,since_trip:f.last!=null?w-f.last:null,trip_booked:R.trip?R.trip.dest:null,cups:n.cups.join(","),cups_n:n.cups.length,joined:n.joined.join(","),joined_n:n.joined.length,offers:n.offers.join(","),lovers:Object.keys(R.lov||{}).join(","),exes:Object.keys(R.ex||{}).join(","),
      stories:Object.keys(n.ep).length,scenes:n.way.length,final:n.fin,final_tries:R.final?R.final.tries||0:0,tier:R.tier||null,edition:R.edition||1,cash:Math.round(G0.cash||0),rep:+(G0.rep||0).toFixed(1),camp_lv:E(()=>campLevel(G0)),fighters:mine.length,best:top?top.id:null,best_lv:top?lvl(top):null,
      rookies:E(()=>rkList(G0).length),branches:E(()=>brList(G0).length)};
    for(const r of RG_ORDER){P["belts_"+r]=Object.values(n.belts).filter(x=>x===r).length;P["champ_"+r]=n.champ[r];P["bond_"+RG_CID0[r]]=G0.F[RG_CID0[r]]?Math.round(((R.joined||{})[RG_CID0[r]]?G0.F[RG_CID0[r]].bond:(R.meet||{})[RG_CID0[r]])||0):null;}
    track("region_state",P);}});
  look();
})();


/* v1.91.564 (Man, 27 Dec: "new skill lines and new finishing moves for the regional level, some with a condition to unlock; the four champions too; one system for everybody").
   Two things for all eleven fighters, both only once the regional chapter runs:
   1. the regions' moves — two under the trunk of every line, school and open alike (28 Dec; until then a seventh line of four). A region's moves open with the camp's FIRST BELT there
      (not by level: camps reach the regions around Lv.15–25, a Lv.44 gate would never be seen) once the line itself is built down to them; step 3 asks for that region's cup.
   2. ท่าไม้ตาย — a finishing move the player presses in the ring, once a bout, from round 2. Three a fighter, one carried:
      the first by closeness, the second by a win that fits her, the third (hidden) when the knot in her own story is untied.
   Regional champions, belt holders and the Naka League use theirs on us, so the bouts stay as hard as before (numbers: claude/finisher-spec.md).
   A bout has finishers only when BOTH sides have one: they live in the four-region bouts and change nothing anywhere else (stadiums, arenas, raids, ladder).
   Hidden until SK4_LIVE — planned for January, after the 30 Dec opening. Test link: #sk4dev (off again: #sk4off) */
const SK4_LIVE=false;
let SK4_ON=null;
const sk4On=()=>{if(SK4_ON!=null)return SK4_ON;let d=false;try{const h=location.hash||"";if(/sk4off/.test(h))localStorage.removeItem("mtm_sk4dev");else if(/sk4dev/.test(h))localStorage.setItem("mtm_sk4dev","1");d=localStorage.getItem("mtm_sk4dev")==="1";}catch(e){}return SK4_ON=SK4_LIVE||d;};
const sk4Run=G=>sk4On()&&!!G&&!!G.region&&!G.casual;
const SK4_IDS=["kati","mali","rin","ploy","fah","prod_B","pailin","baibua","tabtim","alicia","chaba"];

/* ================= 1. the regions' moves ================= */
/* the old boxers' rhyme gives each region its character: heavy Korat, clever Lopburi, fine-form Chaiya, faster than Tha Sao */
const SK4_SCH={north:{v:"快过他绍",c:"#7fd6ff",belt:"北部腰带",cup:"北部奖杯",w1:"需要先拿到一条北部腰带",w2:"第3级需要先赢得北部奖杯"},
  isan:{v:"呵叻重拳",c:"#ff9a5a",belt:"伊森腰带",cup:"伊森奖杯",w1:"需要先拿到一条伊森腰带",w2:"第3级需要先赢得伊森奖杯"},
  central:{v:"聪慧的华富里",c:"#ffd65a",belt:"中部腰带",cup:"中部奖杯",w1:"需要先拿到一条中部腰带",w2:"第3级需要先赢得中部奖杯"},
  south:{v:"猜也的美形",c:"#6fe3a0",belt:"南部腰带",cup:"南部奖杯",w1:"需要先拿到一条南部腰带",w2:"第3级需要先赢得南部奖杯"}};
const SK4_FXN={hit:{punch:"百发百中",kick:"腿命中",knee:"膝命中",elbow:"肘命中"},dmg:{punch:"拳威力",kick:"腿威力",knee:"膝威力",elbow:"肘威力"},pts:{punch:"拳得分",kick:"腿得分"},clDef:"内围防守",
  evade:"闪避",ctr:"反击",ctrDmg:"反击拳威力",prep:"基础命中",corner:"回合间指令",clutch:"体力低时命中提高"};
const sk4Pc=v=>`${Math.round(v*1000)/10}%`;
function sk4FxText(e){const o=[];for(const k in e){const N=SK4_FXN[k];if(!N)continue;if(typeof e[k]==="object"){for(const w in e[k])o.push(`${N[w]} +${sk4Pc(e[k][w])}`);}else o.push(`${N} +${k==="clDef"?Math.round(e[k]*10)/10:sk4Pc(e[k])}`);}if(typeof window==="undefined"||window.LANG!=="en")return o.join(" ");const t=o.join(", ").toLowerCase();return t.charAt(0).toUpperCase()+t.slice(1);}
/* builders: north = fast and clean · isan = heavy · central = always on · south = take it and answer. h = her own school's region: a little more */
const SK4_FX={
  north:(w,h)=>r=>({hit:{[w]:(h?.05:.035)*r},dmg:{[w]:(h?.16:.11)*r}}),
  isan:(w,h)=>r=>w==="tough"?{clDef:.6*r,clutch:.03*r}:w==="knee"?{dmg:{knee:.3*r},hit:{knee:.06*r}}:{dmg:{[w]:(h?.26:.19)*r},pts:{[w]:(h?.08:.06)*r}}, /* a knee is thrown less often, so it hits harder */
  central:(w,h)=>r=>w==="ctr"?{ctr:(h?.014:.01)*r,ctrDmg:(h?.06:.04)*r}:w==="corner"?{corner:(h?.1:.08)*r,prep:(h?.006:.004)*r}:{prep:(h?.007:.005)*r,clutch:.01*r},
  south:(w,h)=>r=>w==="elbow"?{dmg:{elbow:(h?.23:.17)*r},evade:.01*r}:{evade:.015*r,ctr:.024*r,ctrDmg:.07*r}};
/* (Man, 28 Dec: "I didn't want a line of its own: the new moves should grow down from สายปั้น and สายสำนัก")
   Two moves under the end of every line's trunk, in the middle between its two roots: [region, name, weapon or kind, the stats it trains on, her own school, one line of hers, an id letter of its own].
   A move whose id letter is left out keeps the id it had as a fourth-family move, so a point spent on it stays. */
const SK4={
 kati:[[["north","他绍归乡腿","kick",["kick","speed"],1,"卡蒂踢了一辈子的腿，源头就在这里"],["central","华富里式三思而踢","prep",["iq"],0,"先吸一口气，再踢"]],
  [["isan","借力呵叻拳","punch",["punch","power"],0,"用胯打，不是用手臂打"],["south","猜也开门肘","elbow",["elbow","speed"],0,"学会了关门，接下来学开门","x"]],
  [["south","猜也闭门式","def",["guard","counter"],0,"护、拨、闭、开，猜也师傅让她背的四个字"],["isan","呵叻顶梁柱","tough",["dur","guard"],0,"挨了多少下，还站在原地","x"]]],
 mali:[[["south","猜也归乡肘","elbow",["elbow","foot"],1,"茉莉一直在练的肘，终于回家了"],["isan","呵叻重膝","knee",["knee","power"],0,"像扔米袋一样把膝盖甩出去"]],
  [["north","他绍快腿","kick",["kick","speed"],0,"对手还没眨眼，脚已经落回地面"],["central","华富里读脚","prep",["foot","iq"],0,"先看她的脚，再决定往哪边走","x"]],
  [["central","华富里假笑","ctr",["comp"],0,"笑在左边，反击从右边来"],["south","猜也拂瓣","def",["guard","foot"],0,"轻轻拨开，像摘茉莉不碰伤花瓣","x"]]],
 rin:[[["isan","呵叻负重拳","punch",["punch","counter"],0,"打到之前，先把体重移到拳上"],["south","猜也师傅招式笔记","def",["counter","guard"],0,"记下每个防守动作，再用对手没见过的那个"]],
  [["central","华富里归乡拳谱","corner",["iq"],1,"琳翻到散页的那本书，就是在这座城写的"],["north","他绍采集踢","kick",["kick","iq"],0,"踢一脚，得三行数据","x"]],
  [["north","他绍数拍腿","kick",["kick","foot"],0,"每三拍一腿，不多不少"],["south","猜也退半步","def",["foot","guard"],0,"正好半步，不用留余量","x"]]],
 ploy:[[["isan","呵叻归乡拳","punch",["punch","power"],1,"珀洛伊一直用的摆拳，就诞生在这座城"],["central","华富里看穿","ctr",["iq"],0,"等对手想完了，再反击"]],
  [["north","他绍疾腿","kick",["kick","speed"],0,"腿本来就重，只差变快"],["isan","呵叻打桩腿","kick",["kick","power"],0,"把重量全压上去，一下就见分晓","x"]],
  [["south","猜也之墙","def",["guard","counter"],0,"站低一掌，硬上两倍"],["isan","呵叻寸步不退","tough",["dur","guard"],0,"身后没有退路，所以不退","y"]]],
 fah:[[["south","猜也表演肘","elbow",["elbow","foot"],0,"最后一排都听得见的肘"],["north","他绍超音肘","elbow",["elbow","speed"],0,"观众先看见肘，后听见声","x"]],
  [["isan","呵叻狂摆","punch",["punch","power"],0,"先挥再想"],["north","他绍风步","kick",["kick","foot"],0,"脚步轻得只听得见风声"]],
  [["central","华富里式挑衅","ctr",["comp"],0,"把脸凑过去让她打，人却不在那里"],["south","猜也闪身鞠躬","def",["foot","counter"],0,"闪完还得向观众鞠一躬","x"]]],
 prod_B:[[["north","仿·他绍腿","kick",["kick","foot"],0,"看三遍，踢得就跟本人一样"],["south","仿·猜也肘","elbow",["elbow","foot"],0,"师傅的肘，白钰的节奏"]],
  [["isan","仿·呵叻拳","punch",["punch","power"],0,"记得住分量，就记得住拳"],["north","复刻他绍节奏","punch",["punch","speed"],0,"不只记住招式，连呼吸节奏也记下了","x"]],
  [["central","华富里步步铭记","ctr",["comp"],0,"连对手打空的节奏都不会忘"],["south","猜也师傅的沉静","def",["guard","iq"],0,"不值得动，就不动","x"]]],
 pailin:[[["isan","呵叻冲击力","punch",["punch","power"],0,"力等于质量乘加速度，剩下的就是打中"],["central","华富里交点","ctr",["counter","iq"],0,"她的拳路和我的拳路，正好在这里相交","x"]],
  [["north","他绍测速腿","kick",["kick","speed"],0,"一直踢到屏幕上的数字不再变"],["central","华富里图表","corner",["iq"],0,"从前三回合画一条线，连到下一回合"]],
  [["south","猜也防守角","def",["guard","counter"],0,"护架倾斜四十五度，拳头自己会滑开"],["isan","呵叻重心","tough",["dur","guard"],0,"重心低一点点，就难倒多了","x"]]],
 baibua:[[["north","他绍寒风腿","kick",["kick","speed"],0,"踢得轻如风，却冷到骨头里","x"],["central","华富里专心踢","prep",["iq","kick"],0,"心里合十一次，再踢","x"]],
  [["north","他绍归乡肘","elbow",["elbow","power"],1,"心最静的时候，肘最利"],["isan","呵叻全力挥拳","punch",["punch","power"],0,"不先道歉，把手臂挥到底"]],
  [["central","聆听华富里的擂台","ctr",["iq"],0,"听台板的声音，就知道对手要往哪边走"],["south","猜也柔守","def",["guard","counter"],0,"轻轻接住力道，再放回去"]]],
 tabtim:[[["isan","呵叻笑拳","punch",["punch","power"],0,"笑个痛快，笑声一停就出拳","x"],["central","华富里快算","prep",["iq"],0,"脚落地之前，心里把数算完"]],
  [["isan","披迈归乡腿","kick",["kick","power"],1,"在披迈的泥地上长大的腿"],["north","欢乐他绍腿","kick",["kick","speed"],0,"边踢边笑，对手抓不到节奏"]],
  [["south","猜也接招大笑","def",["guard","counter"],0,"挨了打还在笑，先泄气的是对手"],["isan","坚如披迈石宫","tough",["dur","guard"],0,"石宫屹立千年，塔提姆只要五个回合","y"]]],
 alicia:[[["isan","呵叻重勾拳","punch",["punch","counter"],0,"一记勾拳，让观众从座位上站起来"],["south","猜也师傅的架势","def",["counter","guard"],0,"美到能上封面，稳到能挡拳的架势"]],
  [["central","公主归乡华富里","ctr",["iq"],1,"在还没有任何镜头的时候，就练起的古典招式"],["north","他绍镜头刺拳","punch",["punch","speed"],0,"闪光灯熄灭前出刺拳","x"]],
  [["north","他绍快步","kick",["kick","foot"],0,"脚步快到镜头都跟不上"],["south","猜也距离","def",["foot","guard"],0,"近得能合影，远得打不着","x"]]],
 chaba:[[["south","猜也海边肘","elbow",["elbow","foot"],1,"每天早上伴着浪声练出来的肘"],["isan","呵叻钉钉拳","punch",["punch","power"],0,"敲同一个地方，直到钉进去"]],
  [["north","无声他绍腿","kick",["kick","speed"],0,"打中之前，没有声音"],["south","猜也沙上步","def",["foot","speed"],0,"走在沙上不留痕，对手也找不到你","x"]],
  [["central","华富里对视","prep",["comp"],0,"盯久了，对手自己会移开眼睛"],["isan","呵叻防波堤","tough",["guard","dur"],0,"好堤坝不必高，只要不垮","x"]]]};
/* the open lines: the same two for everybody */
const SK4_SH=[[["isan","呵叻坠重",r=>({dmg:{punch:.13*r,knee:.1*r}}),["power","punch"],"把全身都压进一击里"],["north","他绍快进快出",r=>({dmg:{kick:.12*r},hit:{kick:.02*r,punch:.02*r}}),["speed","power"],"光重还不够，还得来得及撤出来"]],
 [["central","华富里计分法",r=>({prep:.006*r,corner:.06*r}),["iq"],"这回合领先几分，不看牌子也要心里有数"],["north","他绍半拍",r=>({pts:{kick:.1*r,punch:.1*r},hit:{kick:.015*r}}),["speed","kick"],"早半拍出手，裁判每一下都看得清"]],
 [["south","护、拨、关、开",r=>({evade:.015*r,ctr:.02*r,ctrDmg:.05*r}),["guard","counter"],"四个短词，五个回合都用得上"],["isan","呵叻牛劲",r=>({clDef:.7*r,clutch:.035*r}),["dur"],"一步一步走，但谁也拦不住"]]];
const sk4Id=(id,r,x)=>`${id}_r4${r[0]}${x||""}`;
/* the camp's best result in each region: 1 = a belt, 2 = the cup. Kept for good, also when a new edition clears the belts */
function sk4Sync(G){if(!G||!G.region)return {};const R=G.region,K=((G.flags=G.flags||{}).sk4=G.flags.sk4||{});
  for(const r of RG_ORDER){let v=0;try{if((R.cups||[]).includes(r))v=2;else if(REGION.beltCount(G,r)>0)v=1;}catch(e){}if(v>(K[r]||0))K[r]=v;}return K;}
/* fighters whose closeness is already there get their first finisher with the coach's talk, not one scene each */
function finFirsts(G){for(const id of SK4_IDS){const f=G.F[id],X=FINM[id][0];if(f&&f.camp==="player"&&!(G.fins||{})[X.id]&&finOpen(G,id,X)){(G.fins=G.fins||{})[X.id]=gameWeek(G);if(!f.fin)f.fin=X.id;}}}
const finTrial=G=>{if(G.trial&&!G.fins)finFirsts(G);}; /* the try-it camp has them from its first bout */
const sk4Got=(G,r)=>((G&&G.flags&&G.flags.sk4)||{})[r]||0;
function sk4Init(){if(!sk4On()||typeof SKILLS==="undefined")return;try{REGION.treeInit();}catch(e){}
  if(SKILLS.ploy&&(!SKILLS.pailin||SKILLS.pailin===SKILLS.ploy))SKILLS.pailin=SKILLS.ploy.slice(); /* Pailin learns on her sister's tree — her own copy now, so her regional moves stay hers */
  const end=(L,li)=>{const T=L.filter(s=>s.line===li&&s.br==null&&!s.rg4).sort((a,b)=>b.row-a.row)[0];return T||null;};
  for(const id of SK4_IDS){const L=SKILLS[id];if(!L||L.some(s=>s.rg4))continue;const sch=(L.find(s=>s.school&&s.school!=="build")||{}).school;
    SK4[id].forEach((A,li)=>{const t=end(L,li);let pre=t&&t.id;A.forEach(([r,name,w,req,h,fl,x],i)=>{const fx=SK4_FX[r](w,h),k=sk4Id(id,r,x);
      L.push(SKX(k,li,t.row+1+i,pre,req,sch,name,`${fl} · ${sk4FxText(fx(1))}`,fx,{rg4:r,nr:i+1,passive:r==="central"?1:undefined}));pre=k;});});}
  if(!SHARED_SKILLS.some(s=>s.rg4))SK4_SH.forEach((A,i)=>{const li=3+i,t=end(SHARED_SKILLS,li);let pre=t.id;A.forEach(([r,name,fx,req,fl],n)=>{const k=`sh${li}r${n+1}`;
      SHARED_SKILLS.push(SKX(k,li,t.row+1+n,pre,req,"build",name,`${fl} · ${sk4FxText(fx(1))}`,fx,{rg4:r,nr:n+1,shared:1,passive:r==="central"?1:undefined}));pre=k;});});
  if(typeof SK_ICONS!=="undefined")SK_ICONS=null;}
if(typeof skillBlock==="function"){const o=skillBlock;window.skillBlock=skillBlock=function(f,sk){const B=o.apply(this,arguments),d=skillDef(f.id,sk);if(!d||!d.rg4||B.some(b=>b.t==="max"||b.t==="none"))return B;
  const v=typeof G!=="undefined"?sk4Got(G,d.rg4):0,r=(f.skills&&f.skills[sk])||0;if(f.camp!=="player"||!v||!sk4Run(G))return [{t:"rg",r:d.rg4,n:1}].concat(B.filter(b=>b.t==="pre"));if(r>=2&&v<2)return [{t:"rg",r:d.rg4,n:2}];return B;};}
const sk4Why=b=>SK4_SCH[b.r][b.n===2?"w2":"w1"],sk4Tag=b=>SK4_SCH[b.r][b.n===2?"cup":"belt"];
const sk4Kind=s=>SK4_SCH[s.rg4].v;

/* ================= 2. ท่าไม้ตาย ================= */
/* what a finisher does (k) — ten kinds, each one line on the card */
const FIN_TX={blow:{punch:"全力一拳，必定命中",kick:"全力一腿，必定命中",elbow:"全力一肘，必定命中"},
  storm:{punch:"连续三拳，全部命中",kick:"连续三腿，全部命中",elbow:"连续三肘，全部命中"},
  drain:{kick:"必中一腿，对手喘不过气",knee:"必中一膝，对手喘不过气"},wild:{punch:"必中一拳，威力不定，可能很轻，也可能很重"},
  read:"接下来四个来回，闪得准、反击重",stand:"恢复10点体力，本回合内不会倒下",rage:"爆气模式，出招更准，耐力也回来",
  mirror:"用对手最拿手的武器，必中一击",double:"一拳一腿，全部命中",breath:"恢复一半以上耐力，之后五个来回更会闪"};
const finText=X=>{const t=FIN_TX[X.k];return typeof t==="string"?t:t[X.w];};
const finWins=(G,id,from)=>{const S=new Set();for(const c of G.cal||[])if(c.a===id&&c.res==="W"&&(c.absWeek||0)>=from)S.add(c.absWeek+"|"+c.b);return S.size;};
const finRg=(G,id,ok)=>(G.cal||[]).filter(c=>c.a===id&&c.res==="W"&&c.tier==="region"&&(!ok||ok(c)));
const finAt=p=>c=>String(c.b).indexOf("rg_"+p+"_")===0;
const finCh10=(G,id)=>finWins(G,id,G.region.startAbs||0)>=10;
const finHome=(p,ch)=>(G,id)=>finRg(G,id,c=>finAt(p)(c)||c.b===ch).length>0||finCh10(G,id);
const finOurs=(G,id)=>{const f=G.F[id];return finWins(G,id,(f&&f.joinAbs)||0)>=5;};
const FIN_HOW10="或在本章赢下10场";
/* n name · k kind · w weapon · ok(G,id) unlocked · how what to do (second) · hint (third, name hidden) · say her line the day it comes */
const FINM={
 kati:[{n:"诗里猜之魂反肘",k:"blow",w:"elbow",say:"这记肘我每天早上都练。一场只留一下，所以绝对不能打空！"},
  {n:"梅师傅的他绍腿",k:"storm",w:"kick",ok:finHome("uttaradit","baibua"),how:"在他绍拳的故乡程逸取胜",say:"听说梅师傅的腿快到没人来得及反应。我也要那样踢、踢、踢！"},
  {n:"因为开心而打",k:"stand",w:"elbow",ok:G=>!!(G.seen&&G.seen.kati_grown),hint:"卡蒂一天都没停过训练，像是在害怕什么",say:"以前我是因为害怕才打。现在不管被打得多重，我居然都会笑……很奇怪吗？"}],
 mali:[{n:"茉莉绽放踢",k:"blow",w:"kick",say:"这朵花一场只开一次哦～一开，对手就倒啦"},
  {n:"迦楼罗擒那伽",k:"storm",w:"elbow",ok:finHome("surat","chaba"),how:"在猜也拳的故乡素叻他尼取胜",say:"猜也的师傅说，先抓稳再用肘～一肘不够，要连着来！"},
  {n:"让我喘口气",k:"breath",w:"elbow",ok:G=>!!(G.seen&&G.seen.mali_grown),hint:"茉莉每天都在笑，却从没跟谁说过累",say:"敢说累之后，茉莉恢复得快多了～只要让茉莉喘一口气就好"}],
 rin:[{n:"胜利方程式",k:"read",w:"knee",say:"接下来四拍，她会出什么，我已经知道了"},
  {n:"鸯伽陀舞剑",k:"blow",w:"punch",ok:finHome("lopburi","alicia"),how:"在琳自己拳派的故乡华富里取胜",say:"这是华富里猴兵的招式。转身的角度我算好了，剩下的就是力气"},
  {n:"没算过的一击",k:"wild",w:"punch",ok:G=>!!(G.seen&&G.seen.rin_grown),hint:"琳从来没有不先测量就做过什么事",say:"没称过，也没量过。可能很轻，也可能KO……我开始喜欢这种不知道了"}],
 ploy:[{n:"虎之壁",k:"stand",w:"punch",say:"我当了一辈子的墙，一回合而已，轻松"},
  {n:"哈奴曼破关",k:"blow",w:"punch",ok:finHome("buriram","tabtim"),how:"在披迈战胜塔婷，或在武里南取胜",say:"呵叻的拳不用多，一拳就破关"},
  {n:"不背负任何人的拳",k:"storm",w:"punch",ok:G=>!!(G.seen&&G.seen.ploy_grown),hint:"珀洛伊还在一个人扛着所有事",say:"以前每一拳都背着整个拳馆……放下来之后，手轻得吓人"}],
 fah:[{n:"雷鸣天空的风暴",k:"storm",w:"punch",say:"暴风雨来啦！观众不准眨眼，珐要打个不停！"},
  {n:"狮子过溪",k:"drain",w:"kick",ok:(G,id)=>finRg(G,id,c=>/KO/.test(c.type||"")).length>=2||finCh10(G,id),how:"在四地区赛中KO取胜2次",say:"往支撑腿踢一脚，对手就像螃蟹一样走路！帅吧！"},
  {n:"不闭眼的老虎",k:"rage",w:"punch",ok:G=>!!(G.seen&&G.seen.fah_grown),hint:"打雷的夜里，珐会安静得反常",say:"珐以前怕打雷哦……现在声音越大，珐的眼睛就睁得越大！给我记住！"}],
 prod_B:[{n:"白莲月踢",k:"blow",w:"kick",say:"只踢一脚，我数到一就够了"},
  {n:"物归原主",k:"mirror",w:"elbow",ok:(G,id)=>new Set(finRg(G,id).map(c=>{const p=String(c.b).split("_")[1];return RG_ORDER.find(r=>RG[r].provs?RG[r].provs.includes(p):(((G.region.belts||{})[r]||{})[p]))||c.b;})).size>=2||finCh10(G,id),how:"在四地区赛中，赢下两个不同的地区",say:"你的招，我看了整整一回合……还你"},
  {n:"白钰的肘",k:"blow",w:"elbow",ok:G=>!!(G.flags&&(G.flags.ybSeen||G.flags.ybWater)),hint:"大家都说白钰打起来像别人",say:"这一招不是跟谁学的，不用问像谁"}],
 pailin:[{n:"维克特反击",k:"read",w:"punch",say:"四拍。她会从哪个方向出拳，我都已经画好线了"},
  {n:"最短直线",k:"blow",w:"punch",ok:finOurs,how:"以诗里猜拳馆的名义赢下5场",say:"拳头和下巴之间，最短的是直线。这个不需要电脑"},
  {n:"不用想的半秒",k:"storm",w:"punch",ok:G=>!!(G.flags&&G.flags.plJust),hint:"派琳在公交站有一件事，从没跟任何人说过",say:"这次没有图表。我会像那晚在公交站一样做"}],
 baibua:[{n:"莲开反肘",k:"blow",w:"elbow",say:"莲花开得慢，可一旦开了，谁都来不及躲"},
  {n:"兰纳武舞",k:"read",w:"elbow",ok:finOurs,how:"以诗里猜拳馆的名义赢下5场",say:"爸爸先教我跳武舞，才教我打拳。边舞边闪，然后一肘……对不起"},
  {n:"不再道歉",k:"storm",w:"elbow",ok:G=>!!(G.flags&&G.flags.bbFree),hint:"拜布对谁都道歉，连沙袋都不例外",say:"这一下我不道歉。我一点都没做错"}],
 tabtim:[{n:"红宝石飞踢",k:"blow",w:"kick",say:"跳得比火箭还高！一脚搞定！"},
  {n:"巨型火箭膝",k:"drain",w:"knee",ok:finOurs,how:"以诗里猜拳馆的名义赢下5场",say:"这膝盖顶到肚子，可喘不过气哦，哈哈"},
  {n:"全国级橘猫",k:"stand",w:"kick",ok:G=>!!(G.flags&&G.flags.ttGoal),hint:"塔婷笑得最大声的日子，其实一点都不好笑",say:"第九名又怎样？离全国还远着呢，这只橘猫可不能倒！"}],
 alicia:[{n:"公主上勾拳",k:"blow",w:"punch",say:"One shot。镜头准备好没有，我都会出拳"},
  {n:"最后回合的安可",k:"stand",w:"punch",ok:finOurs,how:"以诗里猜拳馆的名义赢下5场",say:"观众还没走，我就不会倒。Encore!"},
  {n:"我不选",k:"double",w:"punch",ok:G=>!!(G.flags&&G.flags.alBoth),hint:"艾丽西亚已经被人要求“选一个”六十一次了",say:"拳还是腿？……I love both. 两个都给你"}],
 chaba:[{n:"平浪风暴拳",k:"blow",w:"punch",say:"……一拳，够了"},
  {n:"第七道浪",k:"storm",w:"elbow",ok:finOurs,how:"以诗里猜拳馆的名义赢下5场",say:"……跑船的人都知道，第七道最猛"},
  {n:"五秒拥抱",k:"drain",w:"knee",ok:G=>!!(G.flags&&G.flags.cbFriend),hint:"星期五晚上，查芭站在门口等着给大家开门",say:"……三秒不够，五秒"}]};
for(const id in FINM)FINM[id].forEach((X,i)=>{X.id=`${id}_f${i+1}`;X.i=i;});
const FIN_HEART=60; /* ♥ Lv.7 */
const finOpen=(G,id,X)=>{if((G.fins||{})[X.id])return true;const f=G.F[id];if(!f||f.camp!=="player")return false;try{return X.i===0?(f.bond||0)>=FIN_HEART||!!G.trial:!!X.ok(G,id);}catch(e){return false;}};
const finList=(G,id)=>(FINM[id]||[]).filter(X=>(G.fins||{})[X.id]);
const finCarried=(G,f)=>{const L=finList(G,f.id);return L.find(X=>X.id===f.fin)||L[0]||null;};
/* the next one that is ready but not yet shown to the player */
function finNext(G){if(!sk4Run(G))return null;for(const id of SK4_IDS){const f=G.F[id];if(!f||f.camp!=="player"||(typeof isAway==="function"&&isAway(G,id)))continue;for(const X of FINM[id])if(!(G.fins||{})[X.id]&&finOpen(G,id,X))return {id,X};}return null;}

/* ---------- in the ring ---------- */
const FIN_BASE=15;
/* (Man, 28 Dec: "the finisher should need a gauge that fills while you fight") s.fg, 0–100 on both sides: blows that land, blows made to miss or stopped, and a little from being hurt, so the one who is behind keeps a chance.
   Usually full in the middle of round 2 (a bout often ends in round 2 or 3); still one a bout. Win rates with and without finishers stay within a point (even bout 65 against 66). */
const FG={land:8.5,save:3,hurt:.85};
const finGain=(s,n)=>{if(s.fin&&!s.finUsed&&(s.fg||0)<100){s.fg=Math.min(100,(s.fg||0)+n);if(s.fg>=100&&!s.fgT)s.fgT=1;}};
/* strength of each kind, tuned so that all ten are worth about the same in an even bout (claude/finisher-spec.md) */
const FIN_N={blow:1,storm:[3,.37],read:[4,3.2],stand:[10,5,1.2],drain:[.6,15],wild:[.45,1.25],double:.54,rage:[5,35],breath:[5,2,4,60]};
const FIN_PW={us:1,champ:1,belt:1,nl:1,ladda:1}; /* measured, see claude/finisher-spec.md */
/* plain data only: corner odds clone the whole fighter side */
function finFor(f){if(typeof G==="undefined"||!sk4Run(G)||!f)return null;
  if(f.camp==="player"){const X=FINM[f.id]&&finCarried(G,f);return X?{id:X.id,n:X.n,k:X.k,w:X.w,pw:FIN_PW.us}:null;}
  if(f.nl){const L=(f.spl||[]).filter(m=>!m.awaken),m=(f.nl==="ladda"?L.find(x=>x.prey):null)||L.find(x=>x.w)||L[0];return m?{id:"nl_"+f.nl,n:m.def,k:"blow",w:m.w||"knee",pw:f.nl==="ladda"?FIN_PW.ladda:FIN_PW.nl}:null;}
  if(f.camp==="region"){const X=FINM[f.id]&&FINM[f.id][0];if(X)return {id:X.id,n:X.n,k:X.k,w:X.w,pw:FIN_PW.champ};
    const r=RG_ORDER.find(r=>REGION.champId[r]===f.id),N=r&&G.region.nc&&G.region.nc[r],P=N&&RG_PSP[N.home];return P?{id:"nc_"+r,n:P[0],k:"blow",w:P[1],pw:FIN_PW.champ}:null;} /* later editions: the new champion brings her home province's move */
  if(f.rg&&RG_PSP[f.rg])return {id:"pv_"+f.rg,n:RG_PSP[f.rg][0],k:"blow",w:RG_PSP[f.rg][1],pw:FIN_PW.belt};
  return null;}
/* one of ours against a belt holder, a regional champion or the Naka League — not our own girls sparring */
const finFoe=f=>!!(f&&(f.nl||f.rg||f.camp==="region")),finBout=(a,b)=>(a.camp==="player"&&finFoe(b))||(b.camp==="player"&&finFoe(a));
if(typeof newFight==="function"){const o=newFight;window.newFight=newFight=function(fa,fb,op){const F=o.apply(this,arguments);try{if(F&&F.A&&!(op&&op.noFin)&&finBout(F.A.f,F.B.f)&&sk4Run(G)){finTrial(G);const a=finFor(F.A.f),b=finFor(F.B.f);if(a&&b){F.A.fin=a;F.B.fin=b;}}}catch(e){}return F;};}
/* about 15 health between two even fighters, more from a strong one, less into a good guard */
function finDmg(s,o,w,q){const a=s.f.a,d=o.f.a;return FIN_BASE*q*((.6+a.power/25)/1.35)*((1-d.guard/70)/.79)*((1.25-d.dur/40)/.875)*(1+(s.sk.dmg[w]||0)*.4)*(o.f.hurt?.8:1);}
const finReady=(F,s)=>!!(s&&s.fin&&!s.finUsed&&!F.over&&(s.fg||0)>=100);
function useFin(F,s){if(!finReady(F,s))return null;const X=s.fin,o=s===F.A?F.B:F.A,sd=s===F.A?"A":"B",pw=X.pw,L=[];s.finUsed=F.round;
  const ev=(t,k,e,x)=>{const q={ha:F.A.hp,hb:F.B.hp,sa:F.A.sta,sb:F.B.sta,s:sd,t,k,ev:e,rid:s.f.id,an:s.name,dn:o.name,...x};L.push(q);return q;};
  const w=X.k==="mirror"?oppTop(o.f):X.w;ev(`${s.name} 使出决胜技“${X.n}"!!`,"big","fin",{skn:X.n,w,fk:X.k,npc:s.f.camp!=="player"});
  const hit=(w,q,soft)=>{if(F.over)return;const dm=finDmg(s,o,w,q)*pw;o.hp-=dm;o.sta=clamp(o.sta-dm*STA.hit,0,100);s.landed++;s.thrown++;s.rlanded++;s.rthrown++;s.wl[w]++;s.rw[w]++;s.dmgDealt+=dm;s.rdmg+=dm;s.pts+=3*q;s.rpts+=3*q;
    if(o.hp<=0&&o.standR===F.round)o.hp=1;
    ev(soft?`${soft===1?"第一下！":"第二下！"}${s.name}还没停！`:`结结实实打中！${o.name}整个人晃了一下！`,"big","hit",{w,crit:!soft,fin:soft?2:1,skn:X.n,fk:X.k});
    if(o.hp<=0){F.over=true;F.result={win:sd,type:"KO",round:F.round,fin:X.n};ev(`${o.name} 倒下站不起来！裁判挥手终止比赛`,"big","ko",{fin:2});}
    else if(!soft&&o.hp<38&&o.standR!==F.round&&F.rng()<.5){o.kd++;s.pts+=3;s.rpts+=3;if(o.kd>=3){F.over=true;F.result={win:sd,type:"TKO（3次击倒）",round:F.round,fin:X.n};}else o.hp+=8;ev(`${o.name} 倒下！裁判开始数……站起来了`,"big","kd",{fin:2});}};
  const k=X.k,V=FIN_N,burst=(b)=>{s.finB=b;s.burst=b;};
  if(k==="blow"||k==="mirror")hit(w,V.blow);
  else if(k==="double"){hit("punch",V.double);hit("kick",V.double);}
  else if(k==="wild")hit(w,V.wild[0]+F.rng()*V.wild[1]);
  else if(k==="drain"){hit(w,V.drain[0]);if(!F.over){staAddPts(o,-V.drain[1]*pw);ev(`${o.name}喘不过气了！耐力一下子掉了`,"warn","wake",{fin:2});}}
  else if(k==="storm"){for(let i=1;i<=V.storm[0];i++)hit(w,V.storm[1],i<V.storm[0]?i:0);}
  else if(k==="read"){burst({k:"def",left:V.read[0],pw:V.read[1]*pw});ev(`${s.name}全看穿了！${o.name}出什么都打不中`,"big","wake",{fin:1,fk:k,skn:X.n});}
  else if(k==="stand"){s.hp=Math.min(Math.max(100,s.hp0||100),s.hp+V.stand[0]*pw);s.standR=F.round;burst({k:"def",left:V.stand[1],pw:V.stand[2]*pw,r:F.round});ev(`${s.name}站稳了！这一回合谁也放不倒她`,"big","wake",{fin:1,fk:k,skn:X.n});}
  else if(k==="rage"){s.sta=clamp(s.sta+V.rage[1],0,100);s.rageUsed=true;s.rage=V.rage[0];ev(`${s.name} 杀红了眼！爆气模式！`,"big","rage",{fin:1,fk:k,skn:X.n});}
  else if(k==="breath"){s.sta=clamp(s.sta+V.breath[3],0,100);burst({k:"def",left:V.breath[0],pw:V.breath[1]*pw});s.hp=Math.min(Math.max(100,s.hp0||100),s.hp+V.breath[2]);ev(`${s.name}深深吸了一口气，力气回来了！`,"big","wake",{fin:1,fk:k,skn:X.n});}
  return L;}
/* rivals, and our own on AUTO: late, when behind or hurt, or when one blow can close it */
function aiFin(F,s){if(!finReady(F,s)||F.ex<2)return null;const o=s===F.A?F.B:F.A,k=s.fin.k,last=F.round>=F.rounds,behind=F.cards.reduce((x,c)=>x+(s===F.A?c[0]-c[1]:c[1]-c[0]),0)<0;
  const heal=k==="stand"||k==="breath"||k==="rage";let p=.04+(last?.12:0)+(behind?.07:0);if(heal)p+=s.hp<45?.3:s.sta<35?.15:-.03;else if(o.hp<40)p+=.22;else if(s.hp<45)p+=.12;
  if(last&&F.ex>=EX_PER_ROUND-3)p=1;return F.rng()<p?useFin(F,s):null;}
if(typeof fightEx==="function"){const o=fightEx;window.fightEx=fightEx=function(F){if(!(F.A.fin||F.B.fin))return o.apply(this,arguments);
  /* a normal skill in the middle of a finisher only pauses it */
  for(const s of [F.A,F.B])if(s.finB){if(s.finB.left<=0||(s.finB.r&&s.finB.r!==F.round))s.finB=null;else if(!s.burst)s.burst=s.finB;}
  const pre=[];for(const s of [F.A,F.B])if(s.fin&&s.autoSkill!==false&&!F.over){const e=aiFin(F,s);if(e)pre.push(...e);}
  if(pre.length){F.rlog.push(...pre);if(F.over){F.ex++;return pre;}}
  const at=[F.A,F.B].map(s=>[s.landed,s.thrown,s.hp]),log=o.apply(this,arguments);
  [F.A,F.B].forEach((s,i)=>{const q=i?F.A:F.B,L=s.landed-at[i][0],ms=(q.thrown-at[1-i][1])-(q.landed-at[1-i][0]);finGain(s,L*FG.land+Math.max(0,ms)*FG.save+Math.max(0,at[i][2]-s.hp)*FG.hurt);});
  for(const e of log)e.fg=[Math.floor(F.A.fg||0),Math.floor(F.B.fg||0)];
  /* "won't fall this round": a knockout or a third knockdown is taken back */
  for(const s of [F.A,F.B])if(s.standR===F.round&&F.over&&F.result&&F.result.win!==(s===F.A?"A":"B")){const i=log.findIndex(q=>q.ev==="ko");if(i<0&&s.kd<3)continue;F.over=false;F.result=null;s.hp=Math.max(1,s.hp);if(s.kd>=3)s.kd=2;
    const q=i>=0?log[i]:null;if(q)Object.assign(q,{ev:"wake",s:s===F.A?"A":"B",an:s.name,t:`${s.name}不肯倒下！还站着！`,ha:F.A.hp,hb:F.B.hp});}
  return pre.length?pre.concat(log):log;};}

/* ---------- the button and the cut-in ---------- */
const FIN_PX=typeof pxIcon==="function"?pxIcon(["....kk....","...kyyk...","...kyyk...","kkkkyykkkk","kyyyywyyyk",".kyywwyyk.","..kyyyyk..",".kyykkyyk.","kyyk..kyyk","kkk....kkk"],{k:"#5a2306",y:"#ffc93a",w:"#fff6c8"}):"";
/* the other side's gauge: a small star by her name that fills from below and blinks when she is ready */
function finFoeMark(){const U=UI.fight,F=U&&U.F;if(!F||!F.B.fin||F.B.finUsed||U.tape||U.brawl||U.stage!=="playing")return "";const g=Math.min(100,Math.floor(F.B.fg||0));return `<i class="fgb${g>=100?" full":""}" style="--fg:${Math.floor(g/10)*10}%" role="img" aria-label="对手决胜技槽 ${g}%"></i>`;}
function finBtn(){const U=UI.fight,F=U&&U.F;if(!F||!F.A.fin||U.tape||U.brawl||(U.b&&U.b.watch))return "";const X=F.A.fin,used=F.A.finUsed,g=Math.min(100,Math.floor(F.A.fg||0)),lock=!used&&g<100;if(g>=100&&!used&&F.A.fgT===1){F.A.fgT=2;try{AU.sfx("skillup");}catch(e){}}
  return `<button class="finbtn${used?" used":lock?" wait":" rdy"}" data-act="ffin" style="--fg:${used?0:Math.floor(g/5)*5}%" ${used||lock||F.over?"disabled":""}>${finArt(F.A.f.id,+String(X.id).slice(-1)-1)}<b>${esc(X.n)}</b><small>${used?"已使用":lock?`槽 ${g}%`:"可以按了！"}</small></button>`;}
if(typeof skillBarHTML==="function"){const o=skillBarHTML;window.skillBarHTML=skillBarHTML=function(){return o.apply(this,arguments)+finBtn();};}
if(typeof ACT!=="undefined"){
  ACT.ffin=()=>{const U=UI.fight;if(!U||U.stage!=="playing"||U.tape||U.brawl)return;const F=U.F,p0=ptNow(F),L=useFin(F,F.A);if(!L)return;ptMark(F,L,p0);F.rlog&&F.rlog.push(...L);U.pending.unshift(...L);clearTimeout(U.timer);tick();};
  ACT.fintog=d=>{UI.finOp=UI.finOp===d.id?null:d.id;AU.sfx("ui");render();};
  ACT.finput=d=>{const f=G.F[d.id];if(!f||!finList(G,f.id).some(X=>X.id===d.v))return;f.fin=d.v;UI.finPv=null;AU.sfx("ui");save();render();};}
/* called from tick(). The press shows the cut-in alone; the blow that follows plays her drawn special together with the damage */
/* v1.91.566: her drawn move starts as the cut-in closes, and the blow (its burst, number and sound) lands on the frame where it touches — they used to come apart by half a second.
   delay = when the move may start; gives back how much longer to wait for the blow */
function finPre(U,F,delay){const e=U.pending[0];if(!e||e.fin!==1||e.ev!=="hit"||HIT_CALM())return 0;const sd=sideOf(e,F),me=F[sd].f,m=spSheet(me.id,e.w,null,me),mv=m&&m.img&&!m.td&&!m.ph&&!m.awaken?m:null;if(!mv)return 0;
  const tr=spTier(me),lead=Math.max(0,(SP_HIT[mv.img]??5)*SP_TIER[tr].fr-170);e.pre=1;
  setTimeout(()=>{if(UI.fight!==U||!FS[sd])return;const n=performance.now();FS.special({side:sd,mv,w:e.w,kind:"atk",name:e.skn},F.round||1,n);FS.banner=null;FS.heat={tier:Math.max(2,tr),t0:n,side:sd,len:FS[sd].sp?FS[sd].sp.len:1300};},Math.max(0,delay));return lead;}
function finShow(U,e,F,now){const sd=sideOf(e,F),k=spdK(),calm=HIT_CALM(),ms=calm?380:Math.max(1500/k,850);
  U.cutin={id:e.rid,name:e.an,side:sd,t:now,skill:e.skn,kind:"fin",w:e.w,fin:1,ms};U.caption={text:e.t,side:sd,heat:4};AU.sfx("kd");AU.cheer(1);if(navigator.vibrate&&SETTINGS.sfx!==false)try{navigator.vibrate(sd==="A"?[30,40,60]:40)}catch(_){}
  setTimeout(()=>{if(UI.fight===U&&U.cutin&&U.cutin.t===now){U.cutin=null;render();}},ms-30);return (ms+finPre(U,F,ms-30))*k;}
/* what the ring plays for a finisher's own events (fin 1 = the big one, 2 = the quick blows and the count after it) */
function finPlay(U,e,sd,F,now){U.caption={text:e.t,side:sd,heat:4};if(e.fin!==1){if(e.ev==="hit")U.finW=520+finPre(U,F,520/spdK())*spdK();return;}
  if(e.pre){const s=FS[sd];if(s&&s.sp)s.anim="special";AU.cheer(1);U.spWait=1300+finPre(U,F,1300/spdK())*spdK();return;}
  const me=F[sd].f,atk=e.ev==="hit",m=atk?spSheet(me.id,e.w,null,me):e.fk==="read"||e.fk==="breath"?spSheet(me.id,null,"def"):null,mv=m&&!m.td&&!m.ph&&!m.awaken?m:null;
  if(!atk&&FS.skill&&!HIT_CALM())FS.skill(sd,5,e.fk==="rage"||e.fk==="breath"?"rec":"def",now); /* guard, reading, breath: the ring's strongest skill burst, in pixels */
  FS.special({side:sd,mv,w:e.w,kind:atk?"atk":e.fk==="rage"||e.fk==="breath"?"rec":"def",name:e.skn},F.round||1,now);FS.banner=null;
  if(!HIT_CALM())FS.heat={tier:Math.max(2,spTier(me)),t0:now,side:sd,len:(FS[sd].sp&&mv?FS[sd].sp.len:1300)};AU.cheer(1);U.spWait=1900;}
/* v1.91.565: the cut-in shows her from head to chest and never larger than the picture's own pixels allow (Man: a portrait must not go soft — it was 4–6 times enlarged on phones).
   [eye line as a share of the picture's height, the picture's height] */
const FIN_EYE={kati:[.155,1536],mali:[.145,1536],rin:[.141,1536],ploy:[.086,1536],fah:[.122,1536],prod_B:[.154,1536],pailin:[.121,1448],baibua:[.153,1536],tabtim:[.135,1536],alicia:[.121,1536],chaba:[.128,1536],nl_nia:[.169,1534],nl_varya:[.201,1530],nl_meili:[.118,1519],nl_rosa:[.104,1535],nl_ladda:[.142,1440]};
function finPic(id){const h=cutPic(id),m=/class="cut-art" src="([^"]+)"[^>]*height:(-?\d+)%;top:(-?\d+)%[^>]*translateX\((-?[\d.]+)%\)/.exec(h);if(!m)return h;
  const k=m[1].split("/").pop().replace(/\.\w+(\?.*)?$/,""),e=FIN_EYE[id]||[(50-m[3])/m[2],((typeof STAND_SCALE!=="undefined"&&STAND_SCALE[k])||[])[2]||960];
  return `<img class="fc-p" src="${m[1]}" alt="" style="--eye:${e[0]};--src:${e[1]};--cx:${m[4]}%">`;}
function finCutHTML(C){const f=G.F[C.id]||{},col=f.color||"#d23246";return (()=>{const lb="决胜技";return `<div class="fincut ${C.side}" aria-live="assertive" style="--c:${col};--d:-${Math.max(0,Math.round(performance.now()-(C.t||0)))}ms;--t:${Math.round(C.ms||1500)}ms"><div class="fc-band"><i></i><div class="fc-face">${finPic(C.id)}</div></div><div class="fc-tx"><small>${lb}</small><b>${esc(C.skill)}</b><span>${esc(C.name)}</span></div></div>`;})();}
/* the result card names it when a finisher ended the bout, or when ours was never pressed */
if(typeof fightInsight==="function"){const o=fightInsight;window.fightInsight=fightInsight=function(F,U){const h=o.apply(this,arguments),r=F&&F.result;if(!r||!r.fin||r.win!=="A")return h;
  const first=String(h).split("</li>")[0];const t=`用决胜技终结比赛：${esc(r.fin)}`;return `<li class="pos">▲ ${t}</li>${first?first+"</li>":""}`;};}
if(typeof lossWhy==="function"){const o=lossWhy;window.lossWhy=lossWhy=function(F){const L=o.apply(this,arguments);try{const r=F.result;if(!F.A.fin)return L;
  if(r&&r.fin&&r.win==="B"){const t=`败给决胜技：${r.fin}`;L.unshift([t,"","她常在我们血少时使出来，提前下令防守",t]);}
  if(!F.A.finUsed&&(F.A.fg||0)>=100)L.splice(Math.min(1,L.length),0,["我们还没用决胜技","","槽满时按技能下面的金色按钮，对方血少时最有效","还没按决胜技"]);
  return L.slice(0,3);}catch(e){return L;}};}
/* the older drawn moves that go off by themselves keep a smaller word while real finishers are in the bout */
const finWord=()=>{const F=typeof UI!=="undefined"&&UI.fight&&UI.fight.F;return F&&(F.A.fin||F.B.fin)?1:0;};

/* ---------- the skill tab ---------- */
/* v1.91.566: in the new skill page (sktree.js) — each finisher has its own picture like every other move, a raised key carries it, the first one also shows what it gives in every bout */
const FIN_ART={kati:["eback.star","mid.echo","heart.fire"],mali:["high.petal","edown.wind","lungs.wind"],rin:["eye.target","hook.ring","over.spark"],ploy:["body.shield","upper.crack","two.sun"],fah:["two.bolt","lowk.dust","eye.fire"],prod_B:["high.moon","cross.echo","elbow.star"],pailin:["lean.lines","jab.lines","two.star"],baibua:["eback.petal","stance.wind","etwo.beat"],tabtim:["jump.fire","knee.fire","heart.sun"],alicia:["upper.star","stance.sun","two.petal"],chaba:["hook.wave","elbow.wave","clinch.mood"]};
const finArt=(id,i)=>{const f=G.F[id]||{},a=(FIN_ART[id]||[])[i];return a&&typeof skaSVG==="function"?skaSVG(...a.split("."),f.color||"#e23b4e",{hair:SKA_HAIR[id]}):FIN_PX;};
function finCard(f,mine){if(!sk4Run(G)||!FINM[f.id]||f.camp!=="player")return "";finTrial(G);const cur=finCarried(G,f),sg=SIGNATURE[f.id],own=sg&&hasSignature(f),same=sg&&sg.name===FINM[f.id][0].n,L=FINM[f.id],at=finPvAt(f),P=L[at],has=X=>!!(G.fins||{})[X.id];
  const row=X=>{const on=has(X),c=cur&&cur.id===X.id,ps=on&&X.i===0&&same?`<small class="${own?"ev":"ev no"}">${esc(sg.desc)}</small>`:"",how=on?finText(X):X.i===0?`亲密度 ♥ Lv.7 · 现在 Lv.${heartLv(f).lv}`:X.i===1?(X.ok===finOurs?X.how:`${X.how} · ${FIN_HOW10}`):X.hint;
    return `<div class="q-fn${c?" on":""}${on?"":" lock"}${at===X.i?" pv":""}"><button class="q-fnb" data-act="finpv" data-id="${f.id}" data-v="${X.i}" aria-pressed="${at===X.i}"><i class="q-ic">${finArt(f.id,X.i)}</i><span><b>${!on&&X.i===2?"???":esc(X.n)}${mine&&c?" <em>携带中</em>":""}</b><small>${esc(how)}</small>${ps}</span></button>${mine&&on&&!c?`<button class="q-eqb" data-act="finput" data-id="${f.id}" data-v="${X.id}">携带</button>`:""}</div>`;};
  const use="用于四地区之战。携带一招，槽满后每场可按一次";
  finPvGo(f,P);
  return `<div class="q-fns"><p class="meta">${use}</p>${L.map(row).join("")}</div><div class="finpv${has(P)?"":P.i===2?" dark":" dim"}"><canvas width="960" height="540" role="img" aria-label="招式预览"></canvas><b>${!has(P)&&P.i===2?"???":esc(P.n)}</b></div>`;}
/* (Man, 28 Dec: "a small screen underneath that shows the move while you choose") the ring itself, small: she does the move on a sparring partner, again and again, without sound.
   It uses the one ring engine, so it stops the moment the sheet closes or a bout opens. A move not found yet is only a dark shape */
const FPV={f:null,X:null,run:0,t:0,n:0,cv:null};
const finPvAt=f=>{const q=UI.finPv;if(q&&q.id===f.id)return q.i;const c=finCarried(G,f);return c?FINM[f.id].findIndex(X=>X.id===c.id):0;};
let FPV_FOE=null;
const finFoeDoll=()=>FPV_FOE||(FPV_FOE=(()=>{const a={};for(const [k] of ATTRS)a[k]=10;return baseFighter("pv_dummy",{name:"对练搭档",full:"对练搭档",div:"X",camp:"quest",color:"#7a86a8",potential:12,a});})());
function finPvGo(f,X){const k=f.id+X.id;if(FPV.key!==k){FPV.key=k;FPV.f=f;FPV.X=X;FPV.t=0;FPV.cv=null;}if(!FPV.run&&typeof requestAnimationFrame!=="undefined"){FPV.run=1;requestAnimationFrame(finPvLoop);}}
function finPvLoop(){const cv=document.querySelector(".finpv canvas");if(!cv||UI.fight||!FPV.f){FPV.run=0;FPV.cv=null;FPV.key=null;return;}
  requestAnimationFrame(finPvLoop);const now=performance.now();if(now-(FPV.last||0)<30)return;FPV.last=now;
  if(FPV.cv!==cv){if(!FPV.cv||FPV.t===0){FS.init(cv,"bg_local.webp",FPV.f,finFoeDoll());FPV.t=now+350;FPV.q=[];}else FS.attach(cv);FPV.cv=cv;}
  if(now>=FPV.t&&!FPV.q.length){finPvPlay(now);}
  while(FPV.q.length&&now>=FPV.q[0][0]){const q=FPV.q.shift();try{q[1](now);}catch(e){}}
  try{FS.render(now);}catch(e){}if(JUICE_RM()&&!FPV.q.length&&now<FPV.t-600)FPV.last=now+400;}
/* one turn of it: the same calls the bout makes, spaced as in the bout */
function finPvPlay(now){const X=FPV.X,f=FPV.f,A=FS.A,B=FS.B,Q=FPV.q=[],k=X.k,at=(ms,fn)=>Q.push([now+ms,fn]);if(!A||!B)return;for(const s of [A,B]){s.anim="guard";s.x=s.base;s.ko=s.win=false;s.sp=null;}
  const w=k==="mirror"?"punch":X.w||"punch",atk=k!=="read"&&k!=="stand"&&k!=="rage"&&k!=="breath",hit=(ms,w,big)=>at(ms,n=>{FS.play({ev:"hit",side:"A",w,crit:big},n);});let end=2600;
  const go=(ms,w)=>{const m=spSheet(f.id,w,null,f),mv=m&&!m.td&&!m.ph&&!m.awaken?m:null,tr=spTier(f),lead=mv&&mv.img?Math.max(0,(SP_HIT[mv.img]??5)*SP_TIER[tr].fr-170):120;at(ms,n=>{FS.special({side:"A",mv,w,kind:"atk",name:""},1,n);FS.banner=null;if(!HIT_CALM())FS.heat={tier:Math.max(2,tr),t0:n,side:"A",len:FS.A.sp?FS.A.sp.len:1300};});return ms+lead;};
  if(atk){if(k==="storm"){let t=go(0,w);hit(t,w,false);hit(t+430,w,false);hit(t+860,w,true);end=t+2300;}
    else if(k==="double"){const t=go(0,"punch");hit(t,"punch",false);const u=go(t+650,"kick");hit(u,"kick",true);end=u+1700;}
    else{const t=go(0,w);hit(t,w,true);end=t+2000;}}
  else{at(0,n=>{const kd=k==="rage"||k==="breath"?"rec":"def",m=k==="read"||k==="breath"?spSheet(f.id,null,"def"):null;if(!HIT_CALM())FS.skill("A",5,kd,n);FS.special({side:"A",mv:m&&!m.td&&!m.ph&&!m.awaken?m:null,kind:kd,name:""},1,n);FS.banner=null;});
    if(k==="read"||k==="breath"){at(1000,n=>FS.play({ev:"miss",side:"B",w:"punch"},n));at(1650,n=>FS.play({ev:"miss",side:"B",w:"kick"},n));}
    else if(k==="stand")at(1200,n=>FS.play({ev:"hit",side:"B",w:"punch"},n));else at(1300,n=>FS.play({ev:"hit",side:"A",w:"punch",crit:true},n));end=2900;}
  FPV.t=now+end+(JUICE_RM()?2500:700);}
if(typeof ACT!=="undefined")ACT.finpv=d=>{UI.finPv={id:d.id,i:+d.v};AU.sfx("ui");render();};

/* ---------- how they arrive: short scenes in the weekly queue ---------- */
const finName=(G,id)=>(G.F[id]||{}).name||"";
function finScene(G){const N=finNext(G);if(!N)return [];const {id,X}=N,f=G.F[id],had=finCarried(G,f);G.finW=gameWeek(G);(G.fins=G.fins||{})[X.id]=gameWeek(G);if(!had)f.fin=X.id;
  const out=[{n:"nar",show:[{id,l:"fight"}],t:`${f.name}学会了新的决胜技：${X.n} · ${finText(X)}`},{n:id,f:X.i===2?"happy":"angry",l:"fight",t:X.say}];
  if(had)out.push({n:"nar",t:"下一场要带哪一招上台？",choice:[{t:`带新招：${X.n}`,fx:G2=>{G2.F[id].fin=X.id;},then:[]},{t:`带原来的：${had.n}`,fx:G2=>{G2.F[id].fin=had.id;},then:[]}]});
  else out.push({n:"nar",t:`已经为她带上这招 · 可在选手页的技能栏更换`});
  return out;}
const SK4_SAY={north:"这条腰带，把他绍的速度也带回来了",isan:"这条腰带，把呵叻拳头的分量也带回来了",central:"这条腰带，把华富里的聪明也带回来了",south:"这条腰带，把猜也的好架势也带回来了"};
function sk4Scene(G,r){const n=RG_ORDER.filter(x=>(G.seen||{})["sk4_"+x]).length,all=RG_ORDER.every(x=>sk4Got(G,x)>0);
  return [...(n<=1?[{n:"coach",t:"老拳手们从古念到今：“呵叻重拳，聪慧的华富里，猜也的美形，快过他绍。”走遍四个地区，四句就都是你的了"}]:[]),
   {n:"coach",t:SK4_SAY[r]},{n:"nar",t:"全馆的人都能学这个地区的招式了 · 接在技能页的门派和自由培养下面"},
   ...(all?[{n:"coach",t:"四句都齐了……第五句，该我们自己来写了"}]:[])];}
if(typeof EVENTS!=="undefined"&&!EVENTS.some(e=>e.id==="fin_new")){EVENTS.push(
  {id:"fin_intro",pri:6,look:"fight",bg:"gym",when:G=>sk4Run(G)&&!!G.region.galaDone,steps:[{fx:G=>finFirsts(G)},{n:"coach",t:"四地区赛里，对手个个更强。是时候让我们的拳手有自己的决胜技了"},
    {n:"coach",t:"打中越多、闪过越多，槽就涨得越快。满了随时能按，一场只有一次，挑好时机"},
    {n:"coach",t:"还有，小心点。各地区的冠军，也都有自己的一招"},
    {n:"nar",t:"每个人的决胜技和解锁方法，都能在选手页的技能栏查看"}]},
  {id:"fin_new",rep:1,pri:5,look:"fight",bg:"gym",when:G=>sk4Run(G)&&!!(G.seen&&G.seen.fin_intro)&&G.finW!==gameWeek(G)&&!!finNext(G),steps:[{inject:G=>finScene(G)}]});
  for(const r of ["north","isan","central","south"])EVENTS.push({id:"sk4_"+r,pri:5,look:"fight",bg:"gym",when:G=>sk4Run(G)&&(sk4Sync(G)[r]||0)>0,steps:[{inject:G=>sk4Scene(G,r)}]});}
sk4Init();

