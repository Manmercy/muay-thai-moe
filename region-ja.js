// ================= v1.90 (hidden) ROAD TRIPS — trip cost by camp vehicle + driving scene =================
/* Regional chapter (loaded with region.js only once the chapter opens). The driving scene is wired in round 2:
   ROAD.open(destKey,{onArrive,charge}) shows the trip sheet, charges the cost, plays the drive, then calls onArrive(plan).
   ROAD.demo() opens a free preview (any region × time × vehicle) — also opens from the URL hash #roaddemo.
   The car is the camp's own vehicle slot (CAMP_DECOR.vehicle), drawn with decorVehicle() from pixel.js.
   Rule from Man: the pricier the car, the more economical the trip. */

const ROAD_FUEL_BASE=35; // ฿ per litre at an average week
/* kmL = km per litre (rises with price) · seats = riders who fit (the rest ride the public bus) · fat = fatigue multiplier on the road */
const ROAD_CAR={
 none:{name:"路線バス",kmL:0,seats:0,fat:1.25},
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
const ROAD_FUELS={diesel:{n:"ディーゼルB7",base:32.9,u:"リットル"},g95:{n:"ガソホール95",base:37.3,u:"リットル"},g91:{n:"ガソホール91",base:36.9,u:"リットル"},e20:{n:"E20",base:34.6,u:"リットル"},lpg:{n:"LPガス",base:21.2,u:"リットル"},ev:{n:"電気（急速充電）",base:7.5,u:"kWh",calm:1}};
const ROAD_SIGN=["diesel","g95","g91","e20","lpg","ev"];
const roadFuelOf=k=>(ROAD_CAR[k]&&ROAD_CAR[k].fuel)||"diesel";
const ROAD_BUS_PER_KM=1.1,ROAD_TOLL_PER_KM=.35,ROAD_ROOM=650,ROAD_FOOD=180; // per person per km / per km / per room per night / per person per day

const ROAD_REGION={north:{name:"北部",tag:"北部"},isan:{name:"イサーン",tag:"イサーン"},central:{name:"中部",tag:"中部"},south:{name:"南部",tag:"南部"}};
/* v1.91.16 (Man): the camp is in Chiang Mai, so these are rough road distances from Chiang Mai. final:1 = the regional title ring.
   Real distances are longer overall, so ROAD_KM_K scales the per-km costs and road fatigue to keep a full regional run about as dear as before
   (the north is now the cheap starter region and the south the long haul). Fuel stays honest: litres = km ÷ km/L, with km/L raised to match. */
const ROAD_DEST={
 chiangrai:{name:"チェンライ",r:"north",km:190},nan:{name:"ナーン",r:"north",km:320},uttaradit:{name:"ウッタラディット",r:"north",km:290},lampang:{name:"ランパーン",r:"north",km:100},chiangmai:{name:"チェンマイ",r:"north",km:15,final:1},
 udon:{name:"ウドーンターニー",r:"isan",km:700},khonkaen:{name:"コーンケン",r:"isan",km:680},buriram:{name:"ブリーラム",r:"isan",km:880},ubon:{name:"ウボンラーチャターニー",r:"isan",km:1030},korat:{name:"ナコーンラーチャシーマー",r:"isan",km:750,final:1},
 lopburi:{name:"ロッブリー",r:"central",km:590},suphan:{name:"スパンブリー",r:"central",km:600},phetchaburi:{name:"ペッチャブリー",r:"central",km:800},chanthaburi:{name:"チャンタブリー",r:"central",km:920},ayutthaya:{name:"アユタヤ",r:"central",km:620,final:1},
 chumphon:{name:"チュムポーン",r:"south",km:1150},surat:{name:"スラーターニー",r:"south",km:1330},nakhonsi:{name:"ナコーンシータンマラート",r:"south",km:1450},songkhla:{name:"ソンクラー",r:"south",km:1650},phuket:{name:"プーケット",r:"south",km:1550,final:1}};
const ROAD_KM_K=.65;
const roadNights=km=>km<600?0:km<1200?1:2;

// ---------- fuel: changes every week, cheap and dear weeks come in turns, holidays push it up ----------
function roadFuelK(G,wk){const w=wk!=null?wk:(G?gameWeek(G):1),s=((G&&G.seed)||1)%997,r=mulberry32(s*131+w*7919)();
  let p=1+.14*Math.sin(w*1.1+s)+.06*Math.sin(w*.37+s*2)+(r-.5)*.08;const wy=((w-1)%52)+1;if((wy>=14&&wy<=16)||wy>=51||wy<=1)p+=.1;return p;}
function roadFuel(G,wk,type){const t=ROAD_FUELS[type||"diesel"]||ROAD_FUELS.diesel,k=roadFuelK(G,wk),m=t.calm?1+(k-1)*.3:k+(type==="lpg"?(k-1)*-.4:0);return Math.round(t.base*m*100)/100;}
const roadFuelBand=(p,type)=>{const b=(ROAD_FUELS[type||"diesel"]||ROAD_FUELS.diesel).base;return p<b*.94?"cheap":p>b*1.07?"high":"mid";};
/* the news ticker guesses next week right about three times in four */
function roadFuelHint(G){const w=G?gameWeek(G):1,now=roadFuelK(G,w),nx=roadFuelK(G,w+1);let up=nx>now;if(mulberry32((((G&&G.seed)||1)%997)*17+w*31)()<.25)up=!up;
  return up?"エネルギーニュース：来週の燃料は 値上がりの見込み ▲":"エネルギーニュース：来週の燃料は 値下がりの見込み ▼";}

function roadSignHTML(G){const w=G?gameWeek(G):1,mine=roadFuelOf(roadCarKey(G)),car=roadCarKey(G);
  return `<div class="pump-sign" role="img" aria-label="今週の燃料価格の看板"><div class="ps-top">⛽ 今日の燃料価格 <small>第${((w-1)%52)+1}週</small></div>${ROAD_SIGN.map(t=>{const p=roadFuel(G,w,t),b=roadFuelBand(p,t),d=p-roadFuel(G,w-1,t);
    return `<div class="ps-row ${car!=="none"&&t===mine?"mine":""}"><span>${esc(ROAD_FUELS[t].n)}</span><b class="ps-led ${b}">${p.toFixed(2)}</b><i class="${d>0.004?"up":d<-0.004?"dn":""}">${d>0.004?"▲":d<-0.004?"▼":"–"}</i></div>`;}).join("")}
    <div class="ps-foot">${car==="none"?"ジムにはまだ車がない · バスで移動":`ジムの車の燃料：${esc(ROAD_FUELS[mine].n)}`} · ${esc(roadFuelHint(G).replace(/^[^:]*:\s*/,""))}</div></div>`;}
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
 north:["道が山へ向かって曲がりくねり始めた。薄い霧が松の梢をなでていく。寒くて窓を閉めたほどだ","棚田が谷へと段々に下りていく。道の案内板には、もう見慣れたラーンナー文字が添えられている"],
 isan:["見渡す限りの田んぼ。サトウヤシがぽつぽつと離れて立ち、空が広くて雲がまるごと見える","道沿いの焼き鳥屋から煙がもうもうと上がり、もち米の匂いが窓から入ってきた"],
 central:["両側に青い稲田。用水路が道と並んで、どこまでも続いている","道沿いの寺を通り過ぎる。橙と緑の屋根が日差しに光り、土産物屋がずらりと並んでいる"],
 south:["石灰岩の山が一列に並び、ゴム園の合間から青緑の海がときどき顔を出す","ヤシ園とゴム園がどこまでも交互に続く。小雨が一分だけ降って、また日が差した"]};
const ROAD_CAR_GAG={
 none:"ジムにはまだ車がないので、みんなで路線バス。座席はほんの少ししか倒れず、冷房は北極みたいに寒い",
 songthaew:"風が顔に当たって、みんなの髪がぐちゃぐちゃ。屋根の幌が道中ずっとばたばた鳴っていた",yellowthaew:"風が顔に当たって、みんなの髪がぐちゃぐちゃ。屋根の幌が道中ずっとばたばた鳴っていた",rotdaeng:"赤い乗り合いトラックは、どこを走っても客車と間違えられて手を上げられる",
 tuktuk:"トゥクトゥクに乗れるのは三人だけ。残りは路線バスで追いかけ、ときどきLINEで文句を送ってくる",
 minibus:"バンは静かに走り、冷房も快適。県を出る前に、もう二人眠ってしまった",bluevan:"バンは静かに走り、冷房も快適。県を出る前に、もう二人眠ってしまった",pinkvan:"ピンクのバンがどこを通っても、道端の子どもたちがずっと手を振ってくれる",
 tourbus:"ジムのバスは足を伸ばして寝られる広さ。前にはカラオケの画面があり、誰もマイクを手放さない",
 limo:"リムジンは走っているのがわからないほどなめらか。隣の車が速度を落としてずっと見てくる",
 goldvan:"金色のバンが日差しを反射して、後ろの車が距離を取るほど。道端の人がときどきスマホで写真を撮る"};
/* {km} is filled with the distance. Voices follow the heroines' chats: Kati หนู/ค่ะ, Mali มะลิ~, Rin ฉัน/ค่ะ + numbers, Ploy ฉัน/เธอ, Fah ฟ้า/นาย */
const ROAD_TALK={
 kati:{any:["マネージャー、眠くないですか？飴の包み、むきますね。運転する人は目を覚ましてないと！","トイレがいちばんきれいなガソリンスタンド、メモしてあります。次のスタンドに寄ってくださいね"],
  isan:"焼き鳥の匂い…マネージャー、ちょっとだけ止まれませんか？本当にちょっとだけです",south:"海！！マネージャー、海です！…すみません、こっちのほうは初めてで"},
 mali:{any:["みんなの分も、もち米と豚の揚げ物を包んできました～。取り合いはだめですよ","みんなで歌いませんか～？マリがルークトゥンをかけますね"],
  south:"このへん、もうマリのおうちの近くです～。海の匂いがすると、お母さんに会いたくなっちゃう",north:"寒い～。誰でもいいので、マリに上着を貸してください"},
 rin:{any:["距離は{km}キロ。この速度を保てば、予定より十七分早く着きます","行き先の会場のデータはまとめてあります。車の中で読めますよ。私は車酔いしません…たぶん"],
  north:"この区間のカーブは三十二か所です。数えておきました…今、残り十九です"},
 ploy:{any:["前のジムにいた頃は、移動のたびに一人で黙って座ってた。こうやって大勢で乗るのも…悪くない","運転、落ち着いてるね。安心して眠れる"],
  isan:"みんな、コラートといえば重いパンチって言うけど…本家は自分の目で見に行ったほうがいいよ"},
 fah:{any:["あんた！ファーの曲かけてよ！この曲は車が速い時に歌うものなの！","ファーのお菓子食べたの誰！！袋にくずしか残ってない！"],
  central:"田んぼ、おばあちゃんちみたい…そんな目で見ないでよ。ファー、ホームシックじゃないから！"}};
const ROAD_SHOTGUN={
 kati:"本当に前に座っていいんですか…じゃあ、わたしが地図を見ますね！…マネージャー、さっきのところ左でした",
 mali:"マネージャーと一緒に前に座れるなんて～。お菓子、食べさせてあげましょうか？あーん～",
 rin:"前に座るのは車酔いしないからです、それだけですよ…ほかの理由はありません。本当にありません",
 ploy:"こうやって静かなのもいいね…眠くなったら言って。代わりに運転できるから",
 fah:"前の席はファーのもの！文句ある！？…安全運転しなさいよね。怖いんじゃないからね、言っただけ"};

const ROAD_STOP=["途中でガソリンスタンドに寄り、みんな降りて足を伸ばした。クルー・デーンが全員に缶コーヒーを買ってくれた","道沿いのカオマンガイ屋に寄った。マネージャーはテーブルで五分間、座ったまま眠ってしまった","展望台で休憩。みんなで集合写真を撮った。クルー・デーンはどうしても笑わない","ガソリンスタンドのトイレに寄った。列が長すぎて、選手たちは交代でタイムを計っていた"];
function roadLines(S){const P=S.plan,D=P.D,r=D.r,rng=mulberry32(S.seed),pick=a=>a[Math.floor(rng()*a.length)],L=[];
  L.push({n:"nar",t:`${roadCarName(P.car)}はシリチャイジムの車。出発は${S.time==="night"?"昼過ぎ":"夜明け前"}、行き先は${D.name}、距離 ${D.km}キロ`});
  if(P.car!=="none"&&P.band!=="mid")L.push({n:"nar",t:`${P.ft==="ev"?`充電に寄る。1kWhあたり ${fmt(P.price)}`:`給油に寄る：${(ROAD_FUELS[P.ft]||ROAD_FUELS.diesel).n}、1リットル ${fmt(P.price)}`} ${P.band==="high"?" 今週は高くて、マネージャーが長いため息をついた":P.band==="cheap"?" 先週より安くて、みんな歓声を上げた":" いつもの値段。文句を言う人はいない"}`});
  L.push({n:"nar",t:ROAD_CAR_GAG[P.car]||ROAD_CAR_GAG.minibus});
  L.push({n:"nar",t:pick(ROAD_SCENERY[r])});
  const ids=S.riders.filter(id=>ROAD_TALK[id]);
  if(S.front&&ROAD_SHOTGUN[S.front])L.push({n:S.front,t:ROAD_SHOTGUN[S.front]});
  const others=ids.filter(id=>id!==S.front);for(let i=others.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[others[i],others[j]]=[others[j],others[i]];}
  /* v1.91.82 (Man): the talk in the car runs as long as the road — a short hop gets one chat, the far south up to four, with a rest stop on the long hauls */
  const nTalk=D.km<250?1:D.km<700?2:D.km<1200?3:4,hrs=Math.max(1,Math.round(D.km/75));
  L.push({n:"nar",t:`距離 ${D.km}km · 運転 約${hrs}時間`});
  others.slice(0,nTalk).forEach((id,i)=>{const T=ROAD_TALK[id],own=T[r],used=L.map(x=>x.t);let t=(own&&i===0&&rng()<.6?own:pick(T.any));if(used.includes(t.replace("{km}",D.km)))t=pick(T.any);L.push({n:id,t:t.replace("{km}",D.km)});
    if(i===1&&D.km>=700)L.push({n:"nar",t:pick(ROAD_STOP)});if(i===2&&D.km>=1200)L.push({n:"nar",t:pick(ROAD_SCENERY[r])});});
  if(S.wet)L.push({n:"nar",t:"雨が激しく、ワイパーが追いつかない。車内の全員が息をひそめた"});
  L.push({n:"nar",t:S.time==="night"?`街の灯り：${D.name} が前に見えてきた。宿まであと数キロだ`:`「ようこそ ${D.name}」の看板が右を通り過ぎた。会場まであと数キロだ`,sign:1});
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
    F.text("ようこそ",sx+50,82.5,6,dk("#ffffff"));F.text(S.plan.D.name,sx+50,93,S.plan.D.name.length>9?6:7.5,dk("#ffe9a0"));}}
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
    F.text("バス",x+30,y+19.5,3.4,dk("#2c5fb3"));for(const wx of [x+9,x+54]){F.disc(wx,y+22,4,ol);F.disc(wx,y+22,2.2,"#9aa0aa");}if(S.time==="night")F.glow(x+74,y+16,18,"rgba(255,240,180,.35)");return;}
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
      const P=S.opts.plan||roadPlan(G,S.dest,S.car);if(S.opts.charge!==false&&!S.opts.paid){if(G.cash<P.total){toast("移動費が足りない");return;}G.cash-=P.total;}
      const w=G?gameWeek(G):1,rr=mulberry32((G.seed||1)+w*13)(),D=P.D,wetW=((w-1)%52)+1>=20&&((w-1)%52)+1<=40;
      return this.drive(P,D.km>=1100?"night":D.km>=600?"dusk":"day",wetW&&rr<(D.r==="south"?.5:.3));}},
  sheetHTML(P,S){const band={cheap:["安い","cheap"],mid:["ふつう","mid"],high:["高い","high"]}[P.band],pos=Math.max(4,Math.min(96,50+(P.price/(ROAD_FUELS[P.ft]||ROAD_FUELS.diesel).base-1)*250)),U=P.unit||"リットル";
    const row=(a,b)=>`<div class="kv-row"><span>${a}</span><span>${b}</span></div>`;
    return `<div class="rd-car"><b>${esc(roadCarName(P.car))}</b><small>${P.car==="none"?"ジムにはまだ車がない · みんなでバスの切符を買う":`${esc((ROAD_FUELS[P.ft]||ROAD_FUELS.diesel).n)} · ${P.C.kmL} km/${U} · 定員 ${P.C.seats}人${P.C.fast?" · 馬力があり、早く着く":""}`}</small></div>
     <div class="rd-fuel ${band[1]}"><span class="rd-pump">⛽</span><div class="rd-gauge"><i style="left:${pos}%"></i></div><b>${fmt(P.price)}/${U} · ${band[0]}</b></div>
     ${G?`<p class="meta center">${roadFuelHint(G)}</p>`:""}
     <div class="px rd-bill">${P.fuel?row(`${P.ft==="ev"?"電気代":"燃料代"}（往復 ${P.rt.toLocaleString("en-US")}km · ${Math.round(P.litres)} ${U})`,fmt(P.fuel)):""}${P.toll?row("高速料金",fmt(P.toll)):""}
      ${P.bus?row(`バスの切符 ${P.onBus}人${P.car!=="none"?"（車に乗りきれない）":""}`,fmt(P.bus)):""}${P.lodge?row(`宿泊 ${P.nights}晩`,fmt(P.lodge)):""}${row(`食費 ${P.people}人`,fmt(P.food))}${P.help?row("主催者の旅費補助",`<b class="goldt">−${fmt(P.help)}</b>`):""}
      <div class="kv-row rd-total"><span>合計</span><b class="goldt">${fmt(P.total)}</b></div></div>
     <p class="meta center">移動の疲労 +${P.fat}/人${P.nights?` · 泊数 ${P.nights}晩`:" · 日帰り"}</p>`;},
  frontHTML(S){const ids=S.riders.filter(id=>ROAD_SHOTGUN[id]);if(!ids.length||(S.car==="none"))return "";
    return `<p class="meta center">助手席に座るのは？</p><div class="mbpick">${ids.map(id=>`<button class="mbf ${S.front===id?"on":""}" data-rd="front" data-v="${id}"><img src="${faceSrc(id,"happy","casual")}" alt=""><small>${esc(G&&G.F[id]?G.F[id].name:id)}</small></button>`).join("")}</div>`;},
  draw(){const S=this.st,el=this.el();if(!S)return;
    if(S.phase==="sheet"){const P=S.opts.plan||roadPlan(G,S.dest,S.car),D=P.D,poor=!S.opts.paid&&S.opts.charge!==false&&G.cash<P.total;
      el.innerHTML=`<div class="mbox px"><h2>🚐 出発 ▸ ${esc(D.name)}</h2><p class="meta center">${ROAD_REGION[D.r].name} · ${D.km} km${D.final?" · 地方王座戦の会場":""}</p>
       ${this.sheetHTML(P,S)}${this.frontHTML(S)}
       ${S.opts.paid?`<p class="meta center">${S.opts.sponsor?"地方王座に挑むジムの移動費は、ナーガ・エナジードリンクが負担":"移動費は計画の時に支払い済み"}</p><div class="mfoot roadbtns"><button class="btn primary" data-rd="go">出発 ▸</button></div></div>`
        :`<div class="mfoot roadbtns"><button class="btn" data-rd="close">あとで</button><button class="btn primary" data-rd="go" ${poor?"disabled":""}>${poor?"お金が足りない":`出発 · ${fmt(P.total)}`}</button></div></div>`}`;return;}
    if(S.phase==="demo"){const cars=["none",...Object.keys(CAMP_DECOR.vehicle.items).filter(k=>k!=="none"&&ROAD_CAR[k])];
      const dk=Object.keys(ROAD_DEST).find(k=>ROAD_DEST[k].r===S.region&&ROAD_DEST[k].final),P=roadPlan(G,dk,S.car);
      const seg=(a,list,cur)=>`<div class="rd-seg">${list.map(([k,n])=>`<button class="btn sm ${k===cur?"primary":""}" data-rd="${a}" data-v="${k}">${n}</button>`).join("")}</div>`;
      el.innerHTML=`<div class="mbox px"><h2>🚐 運転シーンの試し見</h2><p class="meta center">お金はかからない · 場面の確認と、車ごとの移動費の比較用</p>
       ${seg("region",Object.entries(ROAD_REGION).map(([k,R])=>[k,R.tag]),S.region)}
       ${seg("time",[["day","昼"],["dusk","夕方"],["night","夜"]],S.time)}
       <div class="rd-seg"><button class="btn sm ${S.wet?"primary":""}" data-rd="wet">🌧 雨</button></div>
       ${seg("car",cars.map(k=>[k,roadCarName(k)]),S.car)}
       <p class="meta center">移動費の例 ▸ ${esc(ROAD_DEST[dk].name)} (${ROAD_DEST[dk].km}km）</p>${this.sheetHTML(P,S)}${this.frontHTML(S)}
       <div class="mfoot roadbtns"><button class="btn" data-rd="close">閉じる</button><button class="btn primary" data-rd="go">出発 ▸</button></div></div>`;return;}
    if(S.phase==="drive"){const L=S.lines[S.i],who=L.n!=="nar"&&(G&&G.F[L.n]?G.F[L.n].name:({kati:"カティ",mali:"マリ",rin:"リン",ploy:"プロイ",fah:"ファー"})[L.n]||L.n);
      el.innerHTML=`<div class="mplay rd-play"><div class="mhud"><b>🚐 ${esc(S.plan.D.name)}</b><span>${ROAD_REGION[S.plan.D.r].name}</span><button class="btn sm" data-rd="skip">スキップ ▸▸</button></div>
       <canvas id="rdcv" width="${RW*RS}" height="${RH*RS}"></canvas>
       <div class="rd-say px ${L.n==="nar"?"nar":""}">${who?`<img src="${faceSrc(L.n,"happy","casual")}" alt=""><div><b>${esc(who)}</b><p>${esc(L.t)}</p></div>`:`<p>${esc(L.t)}</p>`}<small>${S.i+1}/${S.lines.length} · タップして進む</small></div></div>`;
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
const RG_TO_RING=["会場の笛の音が、ホテルの前まで聞こえてくる。みんなかばんをつかみ、会場へ出発した",
  "三輪タクシーが二台、ホテルの前で待っている。運転手が叫んだ。「ムエタイジムの人だろ？会場まで乗りな」",
  "クルー・デーンが部屋を一つずつノックした。「時間だ」。ジムのみんなが列になってホテルの階段を下り、車へ向かう",
  "会場のスピーカーの実況が風に乗って聞こえてくる。みんな静かになり、それから一緒に出発した"];
const RG={
 north:{name:"北部",champ:"バイブア",nick:"棘を隠したラーンナーの蓮",col:"#e86fa0",prov:["chiangrai","nan","uttaradit","lampang"],fin:"chiangmai",tilt:{elbow:2.5,counter:2}},
 isan:{name:"イサーン",champ:"タプティム",nick:"イサーンの一の紅玉",col:"#d23246",prov:["udon","khonkaen","buriram","ubon"],fin:"korat",tilt:{kick:2.5,foot:1.5}},
 central:{name:"中部",champ:"アリシア",nick:"ムエタイのお姫様",col:"#2f62c8",prov:["lopburi","suphan","phetchaburi","chanthaburi"],fin:"ayutthaya",tilt:{punch:2.5,clinch:1.5}},
 south:{name:"南部",champ:"チャバー",nick:"塵舞う南のパンチ",col:"#1f9a7a",prov:["chumphon","surat","nakhonsi","songkhla"],fin:"phuket",tilt:{speed:2,foot:1.5,punch:1}}};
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
const RG_PSP={chiangrai:["ワット・ロンクンのヒジ","elbow",{dmg:{elbow:.10}}],nan:["ナーンの競漕ヒザ","knee",{dmg:{knee:.10}}],uttaradit:["折れ刀ピチャイ将軍のヒジ","elbow",{dmg:{elbow:.08},ctr:.02}],lampang:["ランパーンの鉄馬前蹴り","kick",{dmg:{kick:.08},hit:{kick:.02}}],
 udon:["咲き誇る紅蓮の蹴り","kick",{dmg:{kick:.10}}],khonkaen:["コンケーンの絹織りヒザ","knee",{dmg:{knee:.08},regen:.06}],buriram:["パノムルンの稲妻パンチ","punch",{dmg:{punch:.10}}],ubon:["入安居ろうそくのヒジ","elbow",{dmg:{elbow:.08},hit:{elbow:.02}}],
 lopburi:["猿だましのパンチ","punch",{dmg:{punch:.08},evade:.01}],suphan:["スパンブリーの母技キック","kick",{dmg:{kick:.10}}],phetchaburi:["ペッチャブリー宮殿山のヒザ","knee",{dmg:{knee:.10}}],chanthaburi:["マンゴスチンの皮パンチ","punch",{dmg:{punch:.08},clDef:1}],
 chumphon:["かもめの急降下キック","kick",{dmg:{kick:.08},evade:.01}],surat:["ドンサックの牡蠣殻ヒジ","elbow",{dmg:{elbow:.10}}],nakhonsi:["影絵芝居のパンチ","punch",{dmg:{punch:.10}}],songkhla:["サミラーの人魚キック","kick",{dmg:{kick:.08},regen:.06}]};
const RG_JOIN_LVDROP=5,RG_JOIN_STAT=.9;
const RG_SK_ADJ={north:.62,isan:.55,central:.03,south:.38}/* v1.91.291: was 1.75/.75/.72/.85 */,RG_SK_CUP={north:.015,isan:.03,central:.08,south:.065},RG_CH_SKLV=35; /* her tree grows with each cup (Lv.35→37), so the raw strength gives a little back per cup */ /* v1.91.45: champions now fight with a learned tree — their raw strength comes down by this much so the win rates stay where Man set them */
const RG_TRAIT2={baibua:{name:"蓮池のように静かな心",desc:"ラウンド間のスタミナ回復 +10% · 体力45%未満で命中 +4%",fx:{regen:.1,clutch:.04}},
  tabtim:{name:"笑って戦う",desc:"攻撃のスタミナ消費 -6% · 試合での士気の効果 +2%",fx:{staSave:.06,mor:.02}},
  alicia:{name:"カメラの前で",desc:"基本命中 +1.5% · パンチの得点 +10%",fx:{prep:.015,pts:{punch:.1}}},
  chaba:{name:"水面下のうねり",desc:"カウンター率 +4% · カウンター威力 +12%",fx:{ctr:.04,ctrDmg:.12}}};
/* v1.91.247 (Man): a province champion is a cut above the ordinary rival camps — hotter special effects (faster, hit-stop, heat glow)
   and two light skills of her own: a home-ground combo with her signature weapon and a champion's guard (skill rank 1, so the v1.90 difficulty barely moves) */
const RG_PSK={punch:"地元のパンチ連打",kick:"地元のキック連打",knee:"地元のヒザ連打",elbow:"地元のヒジ連打"};
function rgDress(f){const P=f&&f.rg&&RG_PSP[f.rg];if(!P)return f;f.spl=[{w:P[1],def:P[0],npc:1,p:.45}];f.pfx=P[2];f.rgHot=1;
  f.nlsk=[{id:"pv_combo",name:RG_PSK[P[1]]||"地元のコンビネーション",k:"atk",w:P[1],r:1},{id:"pv_guard",name:"県王者のガード",k:"def",r:1}];return f;}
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
const RG_TIER={easy:{n:"ふつう",ic:"🌱",t:-.5,pay:1,dust:0,d:"相手が弱くなる。物語を進めたい人向け"},mid:{n:"チャレンジ",ic:"🔥",t:0,pay:1.25,dust:5,d:"四地方王座戦の標準の難しさ"},hard:{n:"マスター",ic:"👑",t:.5,pay:1.5,dust:12,d:"相手が強くなる。取ったベルトに達人の星がつく"}};
const rgTierOn=()=>typeof upgOn==="function"&&upgOn();
const rgTierK=G=>{if(!rgTierOn()||!G)return "mid";const t=G.wdiff||(G.region&&G.region.tier)||(typeof saWorldD==="function"?saWorldD(G):"mid");return RG_TIER[t]?t:"mid";};
const rgTierT=G=>rgTierOn()?RG_TIER[rgTierK(G)].t:0;
const rgTierPay=G=>rgTierOn()?RG_TIER[rgTierK(G)].pay:1;
const rgTierLock=G=>!!(G.region&&((G.region.champ&&Object.values(G.region.champ).some(c=>c&&c.state==="series"))||G.region.trip));
function rgTierHTML(G){if(!rgTierOn()||!G.region)return "";const k=rgTierK(G),lock=rgTierLock(G),nh=Object.keys(G.region.hardB||{}).length+Object.keys(G.region.hardC||{}).length;
  return `<section class="px card rg-tier"><div class="rg-tierh"><b>難易度</b><small>${lock?"🔒 進行中の遠征やチャンピオン戦が終わってから変更できる":"ゲーム全体に適用（設定でも変更可） · 次の相手から反映"}</small></div>
   <div class="rg-tiers">${Object.entries(RG_TIER).map(([t,T])=>`<button class="rg-tb${t===k?" on":""}" data-act="rgtier" data-v="${t}" ${lock&&t!==k?"disabled":""} aria-pressed="${t===k}"><span>${T.ic}</span><b>${T.n}</b><small>${T.d}</small><em>お金 ×${T.pay}${T.dust?` · ✦ +${T.dust}`:""}</em></button>`).join("")}</div>
   ${nh?`<p class="meta">👑 達人レベルで勝利 ${nh} 大会</p>`:""}</section>`;}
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
const RG_OPP={chiangrai:"ケーオカーン・ソー・メーサーイ",nan:"ナムプン・ルークムアンナーン",uttaradit:"トーンディー・シットダープハック",lampang:"マーレック・ルークロットマー",
 udon:"ブアデーン・ノーンハーン",khonkaen:"マイケーオ・ルークチョンナボット",buriram:"サーイファー・パノムルン",ubon:"ティエントーン・リムコーン",
 lopburi:"ジョートーン・ソー・プラプラーン",suphan:"メーマイ・バーンプラーマー",phetchaburi:"モーケーン・ムアンペット",chanthaburi:"マンクット・ルークチャン",
 chumphon:"ナーンヌアン・パークナーム",surat:"ナーンロム・ドンサック",nakhonsi:"タルン・ソー・ムアンコーン",songkhla:"サミラー・ルークソンクラー"};
/* v1.91.9: province champions lean to their region's style (Tha Sao elbows and speed · Korat heavy hands · Lopburi craft · Chaiya stance) — a lean, not a rule */
const RG_BSTY={north:{inside:3,footwork:3,counter:1,power:1,pressure:1},isan:{power:4,footwork:2,inside:1,pressure:1,counter:1},
 central:{counter:3,footwork:2,inside:2,power:1,pressure:1},south:{pressure:3,footwork:3,counter:1,power:1,inside:1}};
function rgBeltSty(r,id){const W=RG_BSTY[r],K=Object.keys(W),tot=K.reduce((a,k)=>a+W[k],0);let x=((stableHash(id+"|sty")>>>0)%1000)/1000*tot;for(const k of K){x-=W[k];if(x<0)return k;}return K[0];}
const RG_TRIP_GAP=2; /* v1.91.38 (Man): one trip every 2 weeks (was every week since v1.90.17) */
const RG_LAST_WK=50; /* trips run until week 50; the last two weeks of the year are the holidays */
const RG_CUP_PRIZE=50000;
const RG_TITLE={north:"北部王座決定戦",isan:"イサーン王座決定戦",central:"中部王座決定戦",south:"南部王座決定戦"};
/* v1.90 round 3: each champion's series — perk, letters, lines before/after each bout, the cup ceremony and the private cup night.
   Draft dialogue (dialects to be checked: คำเมือง by Man, อีสาน/ใต้ by native speakers) — the full regional scripts come in rounds 6–9. */
const RG_CH={
 north:{ring:"north",venue:"ワット・ラーンナー会場 チェンマイ",pair:"kati",nightBg:"doisuthep",
  perk:{name:"棘を隠した蓮",desc:"カウンター率 +5% · ヒジ威力 +12%",fx:{ctr:.05,dmg:{elbow:.12}}},
  letter:"シリチャイジムのマネージャー様\n\nバイブアと申します。マネージャーさんのジムが、北部の四つの県のベルトを全部そろえたと聞きました。おめでとうございます。\n\nチェンマイのワット・ラーンナー会場でお待ちしています。王座決定戦は三試合、先に二勝したほうがトロフィーです。選手を一人だけ選んで、三試合とも私と戦ってください。\n\n「試合前 › 四地方王座戦」から選べます\n\nバイブア · ブア・ターサオジム",
  again:"マネージャー様\n\n私はまだチェンマイで待っています。シリチャイジムの準備ができたら、いつでもまた選手を送ってください。同じ人でも、新しい人でも大丈夫です。\n\n私も練習して待っていますね。\n\nバイブア",
  wait:"大丈夫です、待てますから。先に選手を大事にしてあげてくださいね ― バイブア",
 pre:[n=>`${n} …試合できてうれしいです。手加減はしませんよ。ターサオのヒジは、誰にも手加減したことがありませんから`,n=>`この試合は、前より強くカウンターします。後ろからのヒジに気をつけてくださいね`,n=>`最後の試合ですね… 「ターサオの風より速い」。その言葉に恥じない試合をします。ブア・ターサオジムの名前を背負ってるんです。負けられません`],
  sty:["inside","counter","footwork"], /* v1.91.9 (Man): each bout has its own style, hinted in the line before it */
  reply:"来い。準備はしてきた",pairLine:"同じターサオですね… でも今日は、私が勝たせてもらいます",
 win:["一緒に戦ってくれて、ありがとうございます。次の試合も待ってますね","まだ終わってません。どこを直せばいいか、もうわかりましたから","…"],
 lose:["本当に強いですね。ちょっと油断しました。次の試合で会いましょう","私のヒジ、完全に読まれてますね… 最後の試合は、簡単には譲りません","…"],
  lost:(G,J)=>[{n:"baibua",f:"happy",l:"fight",t:"トロフィーは、まだうちのジムですね… でも、シリチャイジムと戦えて、すごく楽しかったです"},{n:"baibua",f:"flustered",l:"fight",t:"準備ができたら、いつでも手紙で教えてください。待ってますから"},{n:"nar",t:"バイブアはリングを下りる前にみんなに手を合わせ、もう一度マネージャーを振り返った"}],
  cup:(G,J)=>{const me=G.F[G.region.champ.north.fid],top=rgTopGirl(G);return [
   {n:"nar",t:`最終ラウンドのゴングが鳴り、審判が手を上げた。${me.name} 北部王座決定戦は ${J.w}-${J.l}`},
   {n:"npc",who:"地元の司会者",img:"mc_north_hype",t:`さあさあ、皆さんよ！今年の北部王者杯は、お引っ越しだよ！${me.name}、シリチャイジム！`},
   {n:"nar",t:"クルーク氏がリングの真ん中で金のトロフィーを渡した。イーペンの天灯が、何百も一斉に空へ昇っていく"},
   {n:"baibua",f:"happy",l:"fight",t:"おめでとうございます… マネージャーさん。今夜、連れていきたい場所があるんです… よかったら、ですけど"},
   {n:"baibua",f:"flustered",l:"fight",t:"言いたいことが一つあったんです… えっと、何でもないです。また今度で"},
   ...(top?[{n:top.id,f:"pout",l:"fight",t:rgJeal(top.id,"バイブア")}]:[]),
   {n:"coach",t:(G.region.cups||[]).length<=1&&rgEd(G)<2?"ジムで初めての、地方のトロフィーです… チャイおじいちゃん、きっと笑ってますね":"また地方のトロフィーか …チャイじいさんの棚が狭くなってきたな。上で笑いながらぼやいてるだろうよ"}];},
  night:(G,T)=>[
   {n:"nar",t:"朝五時。バイブアが古いバイクで、ホテルの前に待っていた。まだ暗いうちにドイ・ステープへ上っていく"},
   {n:"baibua",f:"happy",l:"casual",t:"ここが、私のいつもの場所なんです。父がまだムエタイを教えられた頃は、毎年お正月に霧を見に連れてきてくれました"},
   {n:"nar",t:"冷たい風が谷から吹き上げてくる。バイブアは小さなティーンチョックの巻きスカートを広げ、半分をマネージャーの肩に掛けてくれた"},
   {n:"baibua",f:"sad",l:"casual",t:"父が膝を痛めて教えるのをやめて、もう二年です。最近は、隣のジンロンのリゾートが、土地を丸ごと買いたいって人をよこすんです。ジムも、母のスパも全部"},
   {n:"baibua",f:"sad",l:"casual",t:"売らないって言ったら、毎週ならず者を雇って、マッサージ店の前で騒がせるようになって… 父には言えません。膝が治ってないのに、戦おうとしそうで"},
   {n:"nar",t:"バイブアは黙った。谷の下では、チェンマイの街の灯りが一つずつ消えていく",choice:[
     {t:"「ムエタイジム同士、一緒に立てるよ。うちのジムはもちろん手伝う」",fx:G2=>{rgMeet(G2,"baibua",3);},then:[{n:"baibua",f:"happy",l:"casual",t:"…シリチャイジムは、本当にみんなで助け合うんですね。うらやましいです"}]},
     {t:"「一人で背負わなくてもいいんだよ」",fx:G2=>{rgMeet(G2,"baibua",4);},then:[{n:"baibua",f:"flustered",l:"casual",t:"…そんなふうに言われたら、どんな顔をしたらいいか、わからなくなります"}]}]},
   {n:"nar",t:"雲海の上に太陽が顔を出した。バイブアが、とても小さな声で何かつぶやいた"},
   {n:"baibua",f:"flustered",l:"casual",t:G.player.gender==="f"?"…お姉さん":"…お兄さん"},
   {n:"baibua",f:"flustered",l:"casual",t:"えっ！違います、何も言ってません！山を下りましょう。みんなが起きて探しちゃいますから"},
   {n:"nar",t:"下り道のバイブアの運転は、上りより二倍近くゆっくりだった"}]},
 isan:{ring:"northeast",venue:"ピマーイ石造神殿会場 ナコーンラーチャシーマー",pair:"ploy",nightBg:"mekong",
  perk:{name:"間合いを支配するキック",desc:"キック命中 +4% · 回避 +1%",fx:{hit:{kick:.04},evade:.01}},
  letter:"シリチャイジムのマネージャーさんへ\n\nすごいよ！イサーンの四つの県のベルト、全部そろえたんだね。あたし、一つ目の県からずっと見てたよ！\n\nトロフィーをかけて、コラートのピマーイ石造神殿会場で戦おう。三試合で、先に二勝したほうがトロフィーね。選手は一人だけ送って、最後まで戦わせてね。途中で替えるのはなし！\n\n「試合前 › 四地方王座戦」から選べるよ\n\nタプティム · 重いパンチのジム・ピマーイ（でも蹴りだよ、あはは）",
  again:"マネージャーさん！\n\nトロフィーはまだコラートだよ。あたし、どこにも行ってないからね。準備ができたら、また選手を送って。同じ子でも、新しい子でもいいよ。\n\n遠慮しないで、どんどん来て！\n\nタプティム",
  wait:"平気平気、待てるよ。けがした子は、先に休ませてあげてね ― タプティム",
 pre:[n=>`${n}！来たね。ずっと待ってたんだよ。コラートの蹴り、見たことないでしょ、あはは`,n=>`この試合は、本気でいくよ。跳び蹴りに気をつけてね`,n=>`最後の試合だね… 父ちゃんは一度も、あたしの試合を見に来たことがない。今日は、昔のコラートの回し蹴りをやるよ。腰の回し方は、父ちゃんの水牛みたいなフックとそっくり。あたしの蹴りも、うちの重いパンチから生まれたんだって、父ちゃんに見せるんだ`],
  sty:["footwork","footwork","power"],
  reply:"こっちだって、譲らないよ",pairLine:"家を離れて長いコラートの人間のパンチが、まだ本物かどうか。自分で確かめてみて",
 win:["あはは、すごい！でも一試合目はあたしの勝ちだね！","あと一試合。トロフィーは、コラートに置いとくよ","…"],
 lose:["いたた、すっごく痛い！ほんとに強いね。次の試合でお返しするから","あはは… 笑えなくなってきた。最後の試合で会おう","…"],
  lost:(G,J)=>[{n:"tabtim",f:"happy",l:"fight",t:"あはは、トロフィーはまだコラートだね！でもシリチャイジム、ほんとに強かった。あたし、体じゅう痛いよ"},{n:"tabtim",f:"flustered",l:"fight",t:"また来てね！待ってるよ。絶対会いたくなるって、先に言っとくから、あはは"},{n:"nar",t:"タプティムの別れの声が大きすぎて、司会者がマイクを遠ざけた"}],
  cup:(G,J)=>{const me=G.F[G.region.champ.isan.fid],top=rgTopGirl(G);return [
   {n:"nar",t:`最終ラウンドのゴングが鳴り、審判が手を上げた。${me.name} イサーン王座決定戦は ${J.w}-${J.l}`},
   {n:"npc",who:"地元の司会者",img:"mc_isan_hype",t:`イサーンの皆さんよ！イサーン王者杯に新しい持ち主が決まったよ！${me.name}、シリチャイジム！すごいよ！`},
   {n:"nar",t:"タプティムが走ってきて、会場じゅうの前でマネージャーに抱きついた。あまりに強く抱くので、クルーク氏はトロフィーを持ったまま待つことになった"},
   {n:"tabtim",f:"happy",l:"fight",t:"負けは負け！でも、抱きついてお返しさせてね、あはは… もうちょっとだけ"},
   {n:"nar",t:"客席の後ろに、日焼けした中年の男が黙って立っていた。タプティムに一度だけうなずき、そして出ていった"},
   {n:"tabtim",f:"flustered",l:"fight",t:"…父ちゃん？父ちゃん、見に来てくれたの…"},
   ...(top?[{n:top.id,f:"pout",l:"fight",t:rgJeal(top.id,"タプティム")}]:[])]},
  night:(G,T)=>[
   {n:"nar",t:"その夜、ムーン川のほとりのロケット祭りはまだ終わらない。タプティムが人混みを抜けて、マネージャーを船着き場へ連れてきた"},
   {n:"tabtim",f:"happy",l:"casual",t:"ここ、小さい頃からよく座ってたんだ。ロケットが上がるのを見て、いつかあのくらい高く蹴るんだって思ってた"},
   {n:"nar",t:"最後のロケットが空へ飛び出した。タプティムが、出会ってから初めて黙った"},
   {n:"tabtim",f:"sad",l:"casual",t:"あたし、弟妹三人を学校に行かせてるんだ… でも父ちゃんは、蹴りもコラートのムエタイだって、一度も認めてくれなかった"},
   {n:"tabtim",f:"sad",l:"casual",t:"今日、父ちゃんが見に来てくれた… 目の前で負けちゃったけど、うなずいてくれたのは、初めてだった",choice:[
     {t:"「君の蹴りが本物のコラートムエタイだって、お父さんも見てくれたよ」",fx:G2=>{rgMeet(G2,"tabtim",4);},then:[{n:"tabtim",f:"flustered",l:"casual",t:"…そんな優しいこと言わないでよ。泣いちゃうじゃん"}]},
     {t:"「君の蹴りは、もうロケットより高いよ」",fx:G2=>{rgMeet(G2,"tabtim",3);},then:[{n:"tabtim",f:"happy",l:"casual",t:"あはは、ばか言って！ …でも、ありがとね"}]}]},
   {n:"nar",t:"タプティムはマネージャーの肩に頭を預け、ロケットの煙が空から消えるまで黙っていた"},
   {n:"tabtim",f:"flustered",l:"casual",t:"…あたしが静かにできるって、誰にも言わないでよ。イメージが台無しだから"}]},
 central:{ring:"central",venue:"水辺の会場 アユタヤ",pair:"rin",nightBg:"boat",
  perk:{name:"お姫様のパンチ",desc:"パンチ威力 +12% · 接近戦の防御アップ",fx:{dmg:{punch:.12},clDef:1}},
  letter:"Dear シリチャイジムのマネージャーさん\n\n中部の四つのベルト、そろいましたね。おめでとうございます。配信、全試合見ました …わざわざ見たんじゃありません。勝手にフィードに出てきたんです\n\n王座決定戦はアユタヤの水辺の会場で。三試合、二勝したほうの勝ちです。シリーズを通して選手は一人だけにしてくださいね。途中で相手が変わるのは好きじゃないので\n\n「試合前 › 四地方王座戦」から選べます\n\nアリシア · ハヌマーン・ロッブリージム",
  again:"マネージャーさん\n\nトロフィーはまだ私のところです。でも、私たちの試合の動画、再生数がまだ伸びてるんです。みんなrematchが見たいみたいですよ\n\n準備ができたら、いつでも選手を送ってください。待てますから …あなたのために待ってるわけじゃありませんよ\n\nアリシア",
  wait:"大丈夫です。選手の健康のほうが、コンテンツより大事ですから ― アリシア",
 pre:[n=>`${n}さんですね。はじめまして。カメラが回ってますよ。みんなが見てるのにふさわしい試合をしてくださいね`,n=>`この試合は、もうショーじゃありません。先に来るのを待って、あなたのためだけに練習したパンチで返します`,n=>`決着の試合… 私のほうから、懐に入っていきます。先に言っておきますね。私、顔で有名になったんじゃありません`],
  sty:["footwork","counter","inside"],
  reply:"試合をしに来たんだ。カメラに映りに来たんじゃない",pairLine:"あなたのパンチの記録は、全部読んできました。一パーセント残らず",
 win:["ありがとうございます。この動画、すごく再生されそうですね… でも、次の試合であきらめないでくださいね","あと一試合。トロフィーは、これからもロッブリーに残ります","…"],
 lose:["…オーケー、認めます。あなた、本当に強い。でも誤解しないで。私、まだ終わってませんから","この動画は消しません。どこで間違えたか、見返すために取っておきます。最後の試合で会いましょう","…"],
  lost:(G,J)=>[{n:"alicia",f:"happy",l:"fight",t:"トロフィーは、まだ私のものですね。今夜のコンテンツを今年いちばんにしてくれて、ありがとうございます"},{n:"alicia",f:"flustered",l:"fight",t:"…違う。コンテンツの話じゃないんです。本当に、またあなたのジムと戦いたいんです"},{n:"nar",t:"アリシアは、リングを下りる前にカメラを止めた。その夜、初めて"}],
  cup:(G,J)=>{const me=G.F[G.region.champ.central.fid],top=rgTopGirl(G);return [
   {n:"nar",t:`最終ラウンドのゴングが鳴り、審判が手を上げた。${me.name} 中部王座決定戦は ${J.w}-${J.l}`},
   {n:"npc",who:"地元の司会者",img:"mc_central_hype",t:`ご来場の皆さん！中部王者のトロフィーは… ${me.name}、シリチャイジム！`},
   {n:"nar",t:"フラッシュが一斉に光る。クルーク氏がカメラに笑いながらトロフィーを渡した。アリシアはカメラマンをかき分け、マネージャーの前で止まった"},
   {n:"alicia",f:"happy",l:"fight",t:"おめでとうございます… それと、私、まだどことも契約してませんから"},
   {n:"alicia",f:"flustered",l:"fight",t:"…わかりますよね。今すぐ答えなくていいです"},
   ...(top?[{n:top.id,f:"pout",l:"fight",t:rgJeal(top.id,"アリシア")}]:[])]},
  night:(G,T)=>[
   {n:"nar",t:"その夜、アリシアは小さな舟を一艘借りていた。スタッフも、カメラマンもいない"},
   {n:"alicia",f:"happy",l:"casual",t:"島の町を一周。誰も撮らないし、誰も配信しない …一試合目から予約してました。負けたときに、泣く場所があるように"},
   {n:"nar",t:"金色に照らされたワット・チャイワッタナーラームの前を、舟が通る。アリシアはスマホを取り出し、マネージャーの目の前で配信アプリを消した"},
   {n:"alicia",f:"sad",l:"casual",t:"今夜はコンテンツじゃありません …みんな、私が顔で有名になったと思ってるんです。スポンサーもそう。ナーガリーグが最初に契約書を送ってきたのは、私でした"},
   {n:"alicia",f:"sad",l:"casual",t:"もう少しでサインするところでした。カメラなしで私に勝つジムに、出会わなかったら",choice:[
     {t:"「君が勝ってきたのは、顔じゃなくてパンチのおかげだよ」",fx:G2=>{rgMeet(G2,"alicia",3);},then:[{n:"alicia",f:"happy",l:"casual",t:"…もう一回言ってもらえますか。録音してませんでした"}]},
     {t:"「今夜はカメラがない。だから、ただのアリシアでいればいいよ」",fx:G2=>{rgMeet(G2,"alicia",4);},then:[{n:"alicia",f:"flustered",l:"casual",t:"…それが、いちばん怖いんです。でも、今夜だけなら、いいですよ"}]}]},
   {n:"nar",t:"蛍が舳先のまわりを舞っている。舟が岸に着くまで、アリシアはもう何も言わなかった"},
   {n:"alicia",f:"flustered",l:"casual",t:"誤解しないでくださいね。アプリは明日の朝、入れ直しますから …ちょっと遅めの朝になるかもしれません"}]},
 south:{ring:"south",venue:"旧市街の会場 プーケット",pair:"mali",nightBg:"andaman",
  perk:{name:"波を鎮める嵐",desc:"回避 +2% · ラウンド間のスタミナ回復 +12%",fx:{evade:.02,regen:.12}},
  letter:"シリチャイジムのマネージャーさんへ\n\n南部のベルト、四つそろった\n\nプーケットに来て。三試合。二勝でトロフィー。一人だけ\n\n「試合前 › 四地方王座戦」で選ぶ\n\nチャバー\n\n追伸 マリに伝えて …なんでもない",
  again:"マネージャーさん\n\nトロフィー、まだプーケット\n\n準備できたら、来て\n\nチャバー",
  wait:"待てる ― チャバー",
 pre:[n=>`…${n} 先に、来て`,n=>`この試合、もう、よけない`,n=>`最後の試合。「ディー・チャイヤー流」見せる。誰も、下がらない`],
  sty:["counter","pressure","footwork"],
  reply:"…こっちも、下がらない",pairLine:"チャバーお姉ちゃん… 今度は、マリ、泣きませんからね",
 win:["…いい試合","もう一試合","…"],
 lose:["…うん、いい","…最後の試合","…"],
  lost:(G,J)=>[{n:"chaba",f:"happy",l:"fight",t:"…トロフィー、ここ"},{n:"chaba",f:"flustered",l:"fight",t:"また来ていい …来てほしい"},{n:"nar",t:"チャバーはそれだけ言って、リングを下りた。ジムのみんなは顔を見合わせた"}],
  cup:(G,J)=>{const me=G.F[G.region.champ.south.fid],top=rgTopGirl(G);return [
   {n:"nar",t:`最終ラウンドのゴングが鳴り、審判が手を上げた。${me.name} 南部王座決定戦は ${J.w}-${J.l}`},
   {n:"npc",who:"地元の司会者",img:"mc_south_hype",t:`南部のみんな！南部王者杯の持ち主が決まったよ！${me.name}、シリチャイジム！最高だよ！`},
   {n:"nar",t:"リングの横で、車椅子の青年がゆっくりと拍手していた。チャバーはまず彼のところへ行き、それからマネージャーのところへ戻ってきた"},
   {n:"nar",t:"チャバーはマネージャーの手をぎゅっと握り、何も言わずに歩き出した。手を離さないので、三歩ついていくことになった"},
   {n:"chaba",f:"flustered",l:"fight",t:"…兄さん。会いたいって"},
   ...(top?[{n:top.id,f:"pout",l:"fight",t:rgJeal(top.id,"チャバー")}]:[])]},
  night:(G,T)=>[
   {n:"nar",t:"その夜、チャバーはサイドカーつきのバイクで、マネージャーを観光客のいない浜辺へ連れていった。ちょうど満月だった"},
   {n:"chaba",f:"happy",l:"casual",t:"…ここ。子どもの頃、兄さんと砂の上で走る練習した"},
   {n:"chaba",f:"sad",l:"casual",t:"舟が転覆した。兄さん、脚を痛めて、もう戦えない。だから、私が戦う。ナーガは、兄さんのこと広告にした。一言も、聞かないで"},
   {n:"nar",t:"チャバーは貝殻を海へ、とても遠くまで投げた。波がそれを、二人の足元に戻してきた",choice:[
     {t:"「お兄さん、チャバーのこと、すごく誇りに思ってるよ」",fx:G2=>{rgMeet(G2,"chaba",3);},then:[{n:"chaba",f:"happy",l:"casual",t:"…兄さんも、そう言った"}]},
     {t:"黙って隣に座る",fx:G2=>{rgMeet(G2,"chaba",4);},then:[{n:"nar",t:"チャバーも座った。肩が少しぶつかって、どちらも離れなかった"}]}]},
   {n:"chaba",f:"flustered",l:"casual",t:"…あと一日、いられる？ …ねえ"},
   {n:"nar",t:"言い終わるとすぐ、チャバーは海のほうを向いた。でも、月明かりの下でもわかるほど、耳が赤かった"}]}};
/* the camp girl closest to you (bond 40+) — she reacts when a champion gets near */
function rgTopGirl(G){const TP=G.region&&G.region.trip&&G.region.trip.party,L=CANON_IDS.map(id=>G.F[id]).filter(f=>f&&f.camp==="player"&&(f.bond||0)>=40&&(!TP||TP.includes(f.id))).sort((a,b)=>(b.bond||0)-(a.bond||0));return L[0]||null;}
function rgJeal(id,champ){const L={kati:`マネージャーさん… ${champ}さん、立ってるところが近すぎませんか。気になっただけです`,mali:`マリも、マネージャーさんに近くに立ってほしいです～ …冗談です（冗談じゃない）`,
  rin:`さっき、マネージャーさんと${champ}さんの距離、今夜の平均より短かったです。ただのデータです`,ploy:`なに、そんなにニヤニヤして …別に。何も言ってないよ`,fah:`ちょっと！ ${champ}！マネージャーはシリチャイジムのものだからね！ …ジムのマネージャーって意味よ！`};return L[id]||"…";}
function rgMeet(G,cid,v){const R=G.region,m=R.meet;m[cid]=(m[cid]||0)+v;if(v>0&&R.joined&&R.joined[cid]&&G.F[cid])add(G,cid,"bond",v);rgTouch(G,cid);(R.meetPk=R.meetPk||{})[cid]=Math.max(R.meetPk[cid]||0,m[cid]);}
/* v1.90: any real contact with a champion (a trip to her region, a bout, a visit, a duel, a night out) resets her "haven't seen you" clock */
function rgTouch(G,cid){const R=G.region;if(!R)return;(R.meetT=R.meetT||{})[cid]=gameWeek(G);if(R.miss)delete R.miss[cid];}
/* three weeks apart: she writes · four or more: the bond fades a little each week (outside-camp rate), never below the level she reached */
const RG_MISS={
 north:"マネージャーさんへ\n\nチェンマイはもう寒くなりました。毎朝、霧が下りてきます… 特にお話しすることはないんです。ちょっとシリチャイジムが恋しくなっただけで\n\n同じ街に住んでるんですから、お暇なときは、うちのジムにも寄ってくださいね\n― バイブア",
 isan:"マネージャーさん！\n\nどこ行っちゃったの。毎日ジムの配信見てるのに、マネージャーさん全然映らないんだもん\n\n会いたいなあ（ジムにだよ。マネージャーさんにじゃないよ、あはは）\n― タプティム",
 central:"Hi,\n\nそちらのジムの動画、再生数が少し落ちてますね。調べておきました。わざわざ見たんじゃなくて、目に入っただけです\n\n何か進展があったら… 少しは教えてくれてもいいんですよ\n― アリシア",
 south:"…最近、波が強い\n\nなんでもない\n\n― チャバー"};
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
  baibua:[{img:"baibua_special",w:"elbow",def:"蓮咲きのバックヒジ",when:(e,hp)=>(e.ev==="hit"||e.ev==="counter")&&e.w==="elbow"&&(e.crit||e.ev==="counter"||hp<45),npc:1,p:.7}],
  tabtim:[{img:"tabtim_special",w:"kick",def:"紅玉の跳び蹴り",when:(e,hp)=>e.ev==="hit"&&e.w==="kick"&&(e.crit||hp<45),npc:1,p:.7}],
  alicia:[{img:"alicia_special",w:"punch",def:"お姫様アッパーカット",when:(e,hp)=>(e.ev==="hit"||e.ev==="counter")&&e.w==="punch"&&(e.crit||hp<45),npc:1,p:.7}],
  chaba:[{img:"chaba_special",w:"punch",def:"波を鎮める嵐のパンチ",when:(e,hp)=>e.ev==="hit"&&e.w==="punch"&&(e.crit||hp<50),npc:1,p:.6}]});
/* v1.91.43 (Man): every champion has her own hot-form title once she fights for Sirichai */
if(typeof HOT_TITLES!=="undefined")Object.assign(HOT_TITLES,{
  baibua:{name:"嵐の中の大蓮",desc:"カウンターが増え、回避が少し上がる",ctr:.06,ev:.012},
  tabtim:{name:"イサーンの炎の紅玉",desc:"攻撃が重くなり、開始時の体力が増える",dmg:.07,hp:8},
  alicia:{name:"玉座のお姫様",desc:"命中が上がり、攻撃が少し重くなる",prep:.02,dmg:.05},
  chaba:{name:"やまない嵐",desc:"回避が上がり、カウンターが少し増える",ev:.025,ctr:.03}});


/* ---------- round 4: the champion visits the camp between bout 1 and bout 2 — a minigame duel, best of 3 ---------- */
const DUEL_CFG={
 north:{game:"bag",dk:"hard",bars:5,partner:"kati",label:"太鼓に合わせてサンドバッグ蹴り（難しい）",target:[.74,.78,.82],unit:"正確さ"},
 isan:{game:"somtam",dk:"normal",bars:5,partner:"ploy",label:"ソムタム作り",target:[.76,.8,.84],unit:"正確さ"},
 central:{game:"live",partner:"rin",label:"30秒の販売配信",target:[9.7,11.75,13.8],unit:"売り上げ"},
 south:{game:"run",partner:"mali",label:"100メートル走",pace:[6.5,6.9,7.3],unit:"タイム"}};
const DUEL_TALK={
 north:{intro:"太鼓をお願いしますね… 私、一音残らずリズムに合わせて蹴れますから",rw:"すごく上手です… マネージャーさん、本当に強い選手を選びましたね",rl:"ごめんなさい、つい本気になっちゃいました",
  win:"負けちゃいました… でも、試合に出るようになってから、いちばん楽しかったです",lose:"私の勝ちです… またリベンジに来てくださいね。待ってますから"},
 isan:{intro:"イサーンの人間とソムタム勝負？いい度胸だね！あたし、これだけは負けないよ",rw:"ええっ！なんであたしよりおいしく作れるの！",rl:"あはは、ソムタムはあたしの庭だからね",
  win:"あはははは、シリチャイジムにソムタムで負けた！母ちゃんには言わないでね… 残念賞もらってもいい？",lose:"あたしの勝ち！今夜はジムのみんなに、あたしがソムタムごちそうするね"},
 central:{intro:"配信で勝負しませんか。三十秒ずつで、多く売れたほうの勝ち …手加減はしませんよ",rw:"…小さなジムに売り上げで負けるなんて、どういうことですか",rl:"プロなら、これくらい当然です",
  win:"オーケー、認めます。あなたのジム、本当にお客さんのことをわかってますね …誤解しないで。褒めてませんから",lose:"私の勝ち。でも、あなたたちの配信、思ったよりおもしろかったです"},
 south:{intro:"…走る。百メートル",rw:"…速い",rl:"…",
  win:"…負けた …いい勝負",lose:"…まだまだ。マリ"}};
const RG_VISIT={
 north:G=>[{n:"nar",t:"バイブアは朝早くジムに来た。みんなへのお土産に、カオトムマットのかごを提げている"},{n:"baibua",f:"happy",l:"casual",t:"一試合目で私に勝ったジムがどんなところか、見に来ました… ここは、みんなで助け合ってるんですね"},
  ...(G.F.kati&&G.F.kati.camp==="player"?[{n:"kati",f:"happy",l:"train",with:"baibua",t:"同じターサオ流ですね。一緒に練習しませんか"},{n:"nar",t:"朝のあいだずっと、カティとバイブアは二人でヒジの練習をした。片方が返せば、もう片方がよける。とうとうクルー・デーンが休めと叫んだ"}]:[]),
  {n:"nar",t:"昼、バイブアは座って、ジムのみんなが手分けして鍋を運び、グローブを洗い、バンテージを干すのを見ていた。それから長いこと黙っていた"},
  {n:"baibua",f:"sad",l:"casual",t:"…私のジムでは、こういう仕事、全部一人でやってるんです"},{n:"baibua",f:"flustered",l:"casual",t:DUEL_TALK.north.intro}],
 isan:G=>[{n:"nar",t:"路地の入口からバイクの音が聞こえてくる。タプティムは止まる前から手を振っていた"},{n:"tabtim",f:"happy",l:"casual",t:"遊びに来たよ！このジムだよね、一試合目であたしをふらふらになるまで蹴ったの、あはは"},
  ...(G.F.ploy&&G.F.ploy.camp==="player"?[{n:"ploy",f:"pout",l:"casual",with:"tabtim",t:"なんでこんな朝早くに …追い返してるんじゃないからね"},
   {n:"nar",t:"タプティムがプロイに、サンドバッグ百発勝負を挑んだ。十七発差で負けて、ジムじゅうに響く声で笑った"}]:[]),
  {n:"nar",t:"昼休みのあいだ、タプティムはずっとおもしろい話をしていた。そのうち、考えるより先に、一言がぽろりとこぼれた"},
  {n:"tabtim",f:"sad",l:"casual",t:"…うちの家族、あたしの試合を見に来たこと、一度もないんだ。一回も、あはは… あれ、なんでみんな黙っちゃったの"},{n:"tabtim",f:"happy",l:"casual",t:DUEL_TALK.isan.intro}],
 central:G=>[{n:"nar",t:"白いワゴン車がジムの前に止まった。アリシアが一人で降りてくる。サングラスにキャップ"},{n:"alicia",f:"happy",l:"casual",t:"スポンサーのスタッフが、一週間ずっと私を撮ってるんです。今日だけ、ここに隠れさせてください …誰かに会いに来たんじゃありませんよ"},
  ...(G.F.rin&&G.F.rin.camp==="player"?[{n:"rin",f:"happy",l:"casual",with:"alicia",t:"一試合目の動画、再生数が340%増えました。グラフもあります"}]:[]),
  {n:"nar",t:"アリシアは「小さなジムの一日」を撮りに来たと言った。でも、一日中一度もカメラを回さず、夕方までみんなとバンテージをたたんでいた"},
  {n:"alicia",f:"sad",l:"casual",t:"…ここには、私に笑ってって頼む人がいませんね。不思議です"},{n:"alicia",f:"flustered",l:"casual",t:DUEL_TALK.central.intro}],
 south:G=>[{n:"nar",t:"チャバーは誰にも言わずにジムへ来た。気づかれたときには、裏の塀を半分直し終えていた"},{n:"chaba",f:"happy",l:"casual",t:"…塀、ぐらぐら"},
  ...(G.F.mali&&G.F.mali.camp==="player"?[{n:"mali",f:"happy",l:"casual",with:"chaba",t:"チャバーお姉ちゃん！来るなら言ってくださいよ～マリ、お菓子を用意したのに"}]:[]),
  {n:"nar",t:(G.pets||[]).length?"昼休み、チャバーが黙ってジムのペットをなでているのを、みんなが見ていた。膝の上で寝てしまい、チャバーは三十分、脚を動かさなかった":"昼休み、チャバーがジムの前のすずめにこっそりご飯を分けているのを、みんなが見ていた。見られたと気づくと、急に平気な顔をした"},
  {n:"chaba",f:"flustered",l:"casual",t:"…好きなんじゃない。勝手に来ただけ"},{n:"chaba",f:"flustered",l:"casual",t:DUEL_TALK.south.intro}]};
const DUEL={st:null,
  el(){return document.getElementById("minibag");},
  open(r,practice,after){const C=DUEL_CFG[r],F=bagFighters(G).filter(f=>C.game!=="live"||f.canon);if(!F.length){toast("対決できる選手がいない");after&&after(null);return;}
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
      const f=G.F[S.id];if(f){f.morale=Math.min(100,(f.morale||0)+(won?5:2));out.push(`${esc(f.name)}ラウンド 士気 +${won?5:2}`);}
      if(won){G.region.duelWon=G.region.duelWon||{};G.region.duelWon[cid]=(G.region.duelWon[cid]||0)+1;}}
    S.out=out;save();this.draw();AU.sfx&&AU.sfx(won?"level":"ui");},
  dots(){const S=this.st;return `<div class="duel-dots">${[0,1,2].map(i=>{const L=S.log[i];return `<i class="dd${L?(L.win?" w":" l"):""}"></i>`;}).join("")}</div>`;},
  fmt(v){const C=DUEL_CFG[this.st.r];return C.game==="live"?Math.floor(v)+" 個":C.game==="run"?v.toFixed(2)+" 秒":Math.round(v*100)+"%";},
  draw(){const S=this.st,el=this.el();if(!S||!el)return;const C=DUEL_CFG[S.r],T=DUEL_TALK[S.r],champ=RG[S.r].champ,me=G.F[S.id];
    const vs=`<div class="duel-vs"><div><img src="${faceSrc(S.id,"happy")}" alt=""><br><b>${esc(me.name)}</b></div><b class="goldt">${S.w} : ${S.l}</b><div><img src="${faceSrc(S.cid,"happy")}" alt=""><br><b>${esc(champ)}</b></div></div>`;
    if(S.phase==="intro"){const F=bagFighters(G).filter(f=>C.game!=="live"||f.canon),tg=this.target();
      el.innerHTML=`<div class="mbox px"><h2>対決：${esc(champ)} · ${esc(C.label)}</h2>${this.dots()}${vs}
       <p class="meta center">第${S.round}／3ラウンド · 先に2回勝てば対決に勝利${tg!=null?` · ${esc(champ)}記録 ${this.fmt(tg)} (${C.unit})`:""}</p>
       ${S.round===1?`<b class="meta">誰が対決する？</b><div class="mbpick">${F.map(x=>`<button class="mbf ${x.id===S.id?"on":""}" data-du="pick" data-v="${x.id}"><img src="${faceSrc(x.id,"happy")}" alt=""><small>${esc(x.name)}</small></button>`).join("")}</div>`:""}
       ${S.practice?`<p class="meta center">練習の対決 · 賞品なし</p>`:""}
       <div class="mfoot roadbtns"><button class="btn" data-mb="close">降参する</button><button class="btn primary" data-du="go">開始 ラウンド ${S.round} ▸</button></div></div>`;return;}
    if(S.phase==="round"){const L=S.log[S.log.length-1];
      el.innerHTML=`<div class="mbox px"><h2>${L.win?"このラウンドは勝ち！":"このラウンドは負け"}</h2>${this.dots()}${vs}
       <p class="center">${esc(me.name)} <b>${this.fmt(L.score)}</b> · ${esc(champ)} <b>${this.fmt(L.tg)}</b></p>
       <p class="center"><i>${esc(champ)}: "${esc(L.win?T.rw:T.rl)}」</i></p>
       <div class="mfoot roadbtns"><button class="btn primary" data-du="next">次へ ▸</button></div></div>`;return;}
    if(S.phase==="end"){const won=S.w>=2;
      el.innerHTML=`<div class="mbox px"><h2>${won?`対決に勝利 ${S.w}-${S.l}!`:`${esc(champ)}先に ${S.l}-${S.w}`}</h2>${this.dots()}${vs}
       <p class="center"><i>${esc(champ)}: "${esc(won?T.win:T.lose)}"</i></p>${S.out&&S.out.length?`<p class="center"><span class="rwl">${S.out.map(x=>`<span class="rwi">${x}</span>`).join("")}</span></p>`:""}
       <div class="mfoot roadbtns"><button class="btn primary" data-du="end">ジムへ戻る</button></div></div>`;}}};

/* v1.90 round 5: the opening gala (the week after the invitation) and the story beat after the first cup — the green-gold contract */
/* v1.91.56 (Man): a rematch series gets its own lines — the champion remembers the last time, and each bout still hints at her style (bout 1 / bout 2 / the decider) */
const RG_PRE2={
 baibua:[[n=>`また来てくれたんですね… あきらめないでいてくれて、うれしいです。私も毎朝、ヒジの練習を増やしました。もっと近くに来てください`,n=>`${n}… 前回のパンチ、全部覚えてますよ。今日も、いつものヒジの間合いで待ってます`,
 n=>`父と一晩中、前回の映像を見てました。ヒジを待つなら、もう少し近くに立ちなさいって`,n=>`このカオトムマット、試合のあとに食べてくださいね… 今は先にヒジを。近くに来てください`],
 [n=>`二試合目ですね… 前回はカウンターできました。今回もします。後ろからのヒジに気をつけて`,n=>`前回はカウンターが半拍遅れました。今回は遅れません`,n=>`強く来てくれるほど、私のカウンターも強くなりますよ`],
 [n=>`また決着の試合ですね… 速くなったのは運じゃないんです。前回から毎朝、山を走ってました`,n=>`またシリチャイジムと決着の試合ですね… 全然飽きません。でも、私の足は前より速いですよ`,n=>`ターサオの風は、前より強く吹いてますよ。ついてきてくださいね`]],
 tabtim:[[n=>`また来たね！あたし、ずっと数えてるんだから、あはは。あたしの足、相変わらず軽いよ。まずは捕まえてみて`,n=>`${n}！すっごく会いたかった… 違う違う、試合がだよ、あはは。今日は目が回るまでリングを走り回るよ`,
 n=>`村の人に、シリチャイジムは次いつ来るのって聞かれてたんだ。今日だよって言っといた、あはは。軽い足、準備オーケー`,n=>`弟が作戦メモを書いてくれたんだ。一言だけ「走れ」って、あはは`],
 [n=>`今度のジャンプは、前よりもうちょっと高いよ。頭に気をつけてね`,n=>`足に気をつけて。また頭の上を跳び越えるから`,n=>`新しい紅玉の跳び蹴り。今日のために練習してきたんだよ`],
 [n=>`また最後の試合だね… 今度は走らないよ。腰をいっぱいに使ったコラートの回し蹴り、もう一回父ちゃんに見せるんだ`,n=>`父ちゃんが、また最前列にいる… 前と同じ、足を止めて回し蹴りするよ。父ちゃんに見せるために`,n=>`この試合は走らない。回し蹴りだけ。父ちゃんがパンチを教えるときの、腰の回し方で`]],
 alicia:[[n=>`また来たんですか。配信のみんな、もうあなたの顔を覚え始めてますよ… 前みたいに、あなたのまわりで踊ります。ついてきてくださいね`,n=>`${n}、また来ましたね… 誤解しないで。顔を見てうれしいんじゃありません。うれしいのはカメラのほうです。今日も、ちゃんとついてきてくださいね`,
 n=>`スタッフがもう動画の題を「雪辱戦」に決めちゃったんです …動画の中で勝つのが私だといいんですけど。私の足のリズムに、ついてきてくださいね`,n=>`前回から、フットワークを全部練習し直しました。あなたのせいだなんて、誤解しないでくださいね`],
 [n=>`今回も同じですよ。私は待って、あなたが来て、私が返す… でも、カウンターは前より速いです`,n=>`データだと、あなたは二発目のあとに踏み込むことが多いんです。そこで待ってます`,n=>`前みたいに、立って待ちます。来たら、すぐ返しますよ`],
 [n=>`また決着の試合ですね。前みたいに、私のほうから懐に入ります。どのカメラも追いつけませんよ`,n=>`決着の試合に、ショーはいりません。私のほうから行きます`,n=>`カメラ、止めていいですよ。この試合は最後まで接近戦です`]],
 chaba:[[n=>`…また来た。いい。先に、来て`,n=>`…まだ、ここで待ってる。${n}、来て`,n=>`…来て。今度は、前より長く待てる`,n=>`…兄さんから。がんばれって …二人とも`],
 [n=>`…よけない。前と同じ。前より、強い`,n=>`…前に出る。それだけ`,n=>`…下がらない`],
 [n=>`…ディー・チャイヤー流。もう一回。誰も、下がらない`,n=>`…チャイヤー。足、速い`,n=>`…この試合で、終わり`]],
 _nc:[[n=>`${n}、またか。前の試合の映像を何度も見て、流れは全部覚えた`,n=>`また来たね… いいよ。あきらめない相手に、勝ちたい`,n=>`地方じゅうがシリチャイジムの話をしてる。その人たちの前で、もう一度勝ちたい`],
 [n=>`また二試合目だ。今度は作戦を変えた`,n=>`こっちの作戦、覚えてるでしょ。もう変えたよ`],
 [n=>`また決着の試合だね。どっちが多く練習したか、今日わかる`,n=>`また最後の試合だ。トロフィーは、簡単には渡さない`]]};
/* after a rematch bout: the champion's line when she wins / loses it */
const RG_POST2={baibua:{win:["もう一回ですね… また会えてうれしいです。でも、トロフィーはまだあげません","私のヒジ、まだ道を忘れてません… でも、惜しかったですよ"],lose:["…シリチャイジム、前よりもっと私のこと読めてますね","会うたびに強くなってます。帰ってもっと練習しないと"]},
 tabtim:{win:["あはは、またあたしの勝ち！でも、前よりずっと疲れたよ","まだまだだね！また来て。このジムと戦うの、好きなんだ"],lose:["いたた、前より痛い！誰に教わったの、その蹴り！","あはは… もう笑えない。絶対お返しするから"]},
 alicia:{win:["この動画、前より再生されますね …私が勝ったからですよ。あなたのせいじゃありません","まだあなたの日じゃありませんね。でも、もうすぐです… 褒めてませんよ"],lose:["…カメラを止めて。五分だけください","本当に強くなりましたね …今の言葉、投稿しちゃだめですよ"]},
 chaba:{win:["…まだ","…また、来ていい"],lose:["…強くなった","…痛い。いい"]},
 _nc:{win:["まだ守れた。でも、今回は前より大変だった"],lose:["前より、ずっと強くなったね"]}};
/* your fighter, walking out for a rematch */
const RG_REPLY2={kati:"今度は、映像を見て全部覚えてきました。同じ負け方はしません",mali:"前回、マリは泣いちゃいました。今度は、笑いますからね",rin:"前回のデータはそろいました。今回、数字は私たちの味方です",ploy:"同じ相手に、二回は負けられない",fah:"今度はファーが絶対お返しするから。見てなさい！"};
/* v1.91.59 (Man): the hotel night changes with the province — a local outing in the menu, and now and then something silly happens first */
const RG_OUT={
 chiangrai:{t:"夜にライトアップされたワット・ロンクンを見に行く",l:"みんなで白いお寺と写真を撮り、電池がなくなった。{g}は自撮りを四十枚撮って、使えたのは一枚だけだった"},
 nan:{t:"城壁のそばで「愛のささやき」の壁画を見る",l:"{g}が「愛のささやき」のポーズをして「明日何食べる？」とささやいた。みんなで大笑いし、守衛さんが見に来た"},
 uttaradit:{t:"折れ刀ピチャイ将軍の像にお参りする",l:"みんなで手を合わせた。{g}は刀みたいに硬いヒジをくださいと祈り、慌てて「でも、折れないで」と付け足した"},
 lampang:{t:"馬車で町をめぐる",l:"馬は道の真ん中で三回も草を食べ始めた。御者さんいわく{g}が好きらしい。{g}は最後まで降りて草をあげることになった"},
 udon:{t:"ノーンプラチャックのほとりの夜市を歩く",l:"{g}は分けるからと言って、イサーンソーセージを十本買った。結局、ホテルに着いたときは一本だけだった"},
 khonkaen:{t:"カオスワンクワーンの名物、焼き鳥を食べに行く",l:"焼き鳥が三羽消えた。{g}はもも一本しか食べていないと言い張る。でも骨は、{g}の前にだけ山積みだ"},
 buriram:{t:"夜、ライトアップされたパノムルン遺跡を見に行く",l:"灯りがついた瞬間、みんな黙った。{g}がささやいた。「いつか、ここのリングで戦えたらなあ…」"},
 ubon:{t:"トゥンシームアンへ入安居のろうそくを見に行く",l:"{g}はろうそくと同じ高さに写りたくて、地面に寝転んで撮り、服を泥だらけにした"},
 lopburi:{t:"猿が寝ているあいだに、プラプラーンサームヨートを歩く",l:"猿は寝ていなかった。群れごと起きていた。{g}のサングラスは盗まれ、祠の屋根の上で猿がかけている"},
 suphan:{t:"スパンブリー川のほとりでご飯を食べる",l:"店は一晩中ルークトゥンを流していた。{g}が全曲歌えたので、隣の席の人がアンコールを頼んできた"},
 phetchaburi:{t:"名物のカスタード菓子を買いに行く",l:"十箱買って、ホテルに着く前になくなった。{g}は、半分は蟻が食べたと言い張っている"},
 chanthaburi:{t:"夜の宝石市場を歩く",l:"{g}は小さな宝石を値切りに値切り、店の人を降参させた。でも買わなかった。財布をホテルに忘れたからだ"},
 chumphon:{t:"トゥンウアレーン海岸でコーヒーを飲む",l:"チュムポーンのコーヒーは濃すぎて、全員が夜中の三時まで目が冴えていた。{g}は星を二百個数えて、また最初から数え始めた"},
 surat:{t:"港で新鮮な牡蠣を食べる",l:"{g}は一つ目の牡蠣で、ヒジをもらったような顔をした。二つ目のあとは、もう一皿頼んだ"},
 nakhonsi:{t:"お寺の横で影絵芝居を見る",l:"ムエタイジムが来ていると気づいた座長が、話の途中で人形同士に試合をさせた。{g}の応援は、お寺の誰よりも大きかった"},
 songkhla:{t:"夜のサミラー海岸を歩く",l:"{g}は人魚像と握手して、像が笑ってくれたと誓った。誰も信じなかった"}};
const RG_ODD={
 north:[{t:"夜中の二時、隣の部屋が北の言葉の歌のカラオケをやめない。{g}が扉をノックしに行くと、誘われて朝まで一緒に歌った",fx:"tired"},
   {t:"雨上がりに羽蟻の群れが部屋に入ってきた。{g}は夜中の一時まで叩いて追い、朝になるとなぜか腕が強くなっていた",fx:"exp"},
   {t:"ホテルの掃除のおばさんが、ジムの配信で見たと{g}に気づき、みんなにマンゴーもち米を差し入れてくれた",fx:"morale"},
   {t:"ホテルのお湯は夜九時から出なくなった。{g}が山の冷たい水を浴びて悲鳴を上げると、主人が駆け上がってきた",fx:"none"},
   {t:"霧が濃すぎて{g}は迷い、よその部屋を二つノックしてから、やっと自分の部屋を見つけた",fx:"none"},
   {t:"ホテルの前のカオソーイ屋が、全員の器に卵をおまけしてくれた。主人がムエタイ好きだからだ",fx:"morale"}],
 isan:[{t:"夜中の一時、ホテルの隣でモーラムの生演奏が始まった。{g}がこっそり舞台の前で踊っていると、舞台に呼ばれて一緒に舞うことになった",fx:"tired"},
   {t:"ホテルの冷房が壊れ、全員が布団を並べて一台の扇風機の前で寝た。{g}は一晩中、ソムタムの寝言を言っていた",fx:"tired"},
   {t:"ホテルのおかみさんがパラーのペーストを一瓶くれた。「食べたら、パンチが強くなるよ」",fx:"morale"},
   {t:"ヤモリが天井から{g}のもち米の器に落ちてきた。{g}はびっくりして机を蹴り倒したが、もち米はこぼれなかった",fx:"exp"},
   {t:"ホテルの隣で出家のお祝いがあり、全員がごちそうに誘われて、お腹がはち切れそうになった",fx:"morale"},
   {t:"{g}がロビーのカラオケで百点満点を取った。店の人がビールをおごると言うので… {g}は赤いシロップ水にしてもらった",fx:"none"}],
 central:[{t:"夜中に猿が{g}の部屋の窓から入り、バナナを一房盗んで、皮を枕の上に置いていった",fx:"none"},
   {t:"ココナッツアイスの車が一晩中、ホテルの前で曲を流していた。{g}は通るたびに買いに出た",fx:"tired"},
   {t:"大雨のあと、ホテルの前の路地が水浸しになり、全員がじゃぶじゃぶ歩いて部屋に戻った。{g}は水中ランニングみたいだと言った",fx:"exp"},
   {t:"ホテルの主人は昔ムエタイ選手で、ラーチャダムヌンで戦った頃の話を夜遅くまでしてくれた",fx:"exp"},
   {t:"ホテルの前の夜通しやっているお粥屋が、シリチャイジムに気づいて半額にしてくれた",fx:"morale"},
   {t:"{g}が部屋の中に鍵を忘れ、ベランダをよじ登ることになった。みんなは下で応援した",fx:"none"}],
 south:[{t:"一晩中の大雨で、ホテルの屋根がちょうど{g}のベッドの上で雨漏りした。{g}は朝まで傘をさして寝た",fx:"tired"},
   {t:"ホテルの前のロティ屋は夜中の二時まで開いている。{g}はバナナロティを六皿頼み、選手の食事だと言った",fx:"morale"},
   {t:"浜辺からカニが部屋に走り込んできた。{g}はへとへとになるまで追いかけたが、逃げられた",fx:"exp"},
   {t:"車のムエタイジムの看板を見た漁師のおじさんが、焼きイカをみんなにただでくれた",fx:"morale"},
   {t:"町じゅうが停電した。みんな懐中電灯を持って縁側で怪談をした。{g}は怖がって、一人でトイレに行けなくなった",fx:"none"},
   {t:"{g}が南の言葉でご飯を頼んでみた。店の人の返事が長すぎて、ご飯が三皿来た",fx:"none"}]};
const RG_ODD_FX={tired:["全員寝不足 · 疲労 +4",G=>{for(const f of roadRiders(G))f.fatigue=Math.min(100,(f.fatigue||0)+4);}],exp:["思いがけず練習になった · 経験 +3",G=>{for(const f of roadRiders(G))f.exp=(f.exp||0)+3;}],
  morale:["ジムのみんなが上機嫌 · 士気 +3",G=>{for(const f of roadRiders(G))f.morale=Math.min(100,(f.morale||0)+3);}],none:[null,()=>{}]};
const RG_CID={north:"baibua",isan:"tabtim",central:"alicia",south:"chaba"};
const RG_CID0={...RG_CID}; /* v1.91.30: the four first champions — fixed, even when a later edition crowns someone new */
const rgIn=(G,id)=>!!(G.F[id]&&G.F[id].camp==="player");
/* v1.91.78 (Man): on a trip, only the girls who actually rode along can be in the scene */
const rgInT=(G,id)=>rgIn(G,id)&&(()=>{const P=G.region&&G.region.trip&&G.region.trip.party;return !P||P.includes(id);})();
const RG_PAIR={uttaradit:"kati",buriram:"ploy",surat:"mali",suphan:"rin"};
const rgIf=(ok,steps)=>ok?steps:[];
function rgWarn5(G,n,now){const me=G.player&&G.player.name||"マネージャー";return now?[
  {n:"coach",t:`${me} ちょっと来い。ナーガの地下試合は五対五だ。うちで出られる選手は、たったの${n}人`},
  {n:"coach",t:"クルーク氏に電話で聞いた。五人そろわないジムは、一人が一晩に二試合出てもいい決まりだそうだ"},
  {n:"coach",t:"だが、一晩に続けて二試合はきつい。誰が二回出るか、よく選べよ"},
  {n:"coach",t:"まだ時間があるなら、先に選手を増やしてもいい …やっぱり五人いるほうがいいからな"}]:[
  {n:"coach",t:`${me} 今度の四地方の戦いは、最後にナーガの五対五の試合があると聞いた`},
  {n:"coach",t:`今、うちのジムの選手は${n}人だけだ。そこまで行くなら、先に選手を増やしておいたほうがいい`},
  {n:"coach",t:"昔のライバルや、うちと仲のいい地方王者。気持ちが通じれば、移ってきたいと思ってくれるかもしれんぞ"}];}
/* tr:1 = kept in the short gala of the try-it camp (trial.js) */
function rgGala(G){if(typeof vidWarm==="function")vidWarm("regional_open");const top=rgTopGirl(G),fah=rgIn(G,"fah"),ploy=rgIn(G,"ploy"),R=G.region,meet=(id,v)=>G2=>rgMeet(G2,id,v);return [
 {tr:1,n:"nar",bg:"gala",t:"ジムの車が、バンコクの真ん中のホテルの前に止まった。ナーガ・エナジードリンクの看板は三階建ての高さ。中央で緑と金のナーガがとぐろを巻き、首をもたげている"},
 {n:"nar",t:"等身大のナーガの着ぐるみが入口で手を振っている。客が通るたびに、シャドーを二発見せてくれる"},
 {n:"coach",t:"前にスーツを着たのは、孫の出家のときだ… 襟が苦しくてかなわん"},
 ...rgIf(fah,[{n:"fah",f:"flustered",l:"casual",t:"ただのパーティーって言ったじゃない！なんでみんな結婚式みたいな格好なの。ファー、ジャージで来たんだけど！"}]),
 ...rgIf(fah&&rgIn(G,"kati"),[{n:"kati",f:"happy",l:"casual",t:"招待状に「正装でお越しください」って書いてあるって言いましたよ… そしたら「ジャージだって正装よ」って"}]),
 {n:"nar",show:[],t:"宴会場の明かりが落ち、太鼓の音が大きくなった。司会者が舞台の真ん中に出てくる"},
 {tr:1,n:"npc",who:"司会者",t:"皆さま、四地方王座戦へようこそ。タイで初めての大会です！ナーガ・エナジードリンク会長、かつて国のオリンピックメダル候補だった… クルークさん、お願いします！"},
 {n:"nar",show:[{id:"npc:krerk"}],t:"金のナーガを刺しゅうした深緑のスーツの男が舞台に上がった。にっこり笑い、片手をそっと上げて拍手を止める"},
 {n:"npc",who:"クルーク氏",t:"オリンピックは、もう遠い昔の話ですよ。今日は若い選手たちの日です。もう戦えない年寄りの日じゃありません"},
 {tr:1,n:"npc",who:"クルーク氏",t:"ルールは簡単です。各地方に四つの県。県王者のベルトを四本そろえると、地方王者に挑戦できます。三試合で、二勝すればトロフィーです"},
 {tr:1,n:"npc",who:"クルーク氏",t:"四つのトロフィーをそろえたジムが、四地方の王者です"},
 {n:"npc",who:"クルーク氏",t:"ベルト集めの旅費は、各ジムでお願いしますね。高くつく遠征は、主催者が一部を補助します。トロフィー戦の費用は、ナーガ・エナジーが全部持ちます… ナーガを飲めば、いくらでも戦える！"},
 {n:"nar",show:[],t:"会場じゅうに笑い声が響いた。四つのスポットライトが舞台を照らし、司会者が地方王者の名前を一人ずつ読み上げる"},
 {tr:1,vid:"regional_open"}, /* v1.91.429 (Man): 10-second anime opening of the four champions, like Kati's first-meeting clip */
 {tr:1,n:"npc",who:"司会者",show:[{id:"baibua",l:"casual"}],t:"北部王者、棘を隠したラーンナーの蓮… バイブア！"},
 {n:"baibua",f:"happy",l:"casual",t:"こんにちは… チェンマイのブア・ターサオジムから来ました、バイブアです"},
 {n:"nar",t:"声が小さすぎて、司会者がマイクを近づけた。バイブアはにっこり笑った"},
 {tr:1,n:"baibua",f:"happy",l:"casual",t:"私のヒジ、そんなに強くないんです… ただ、相手がよく立てなくなるだけで"},
 {tr:1,n:"npc",who:"司会者",show:[{id:"tabtim",l:"casual"}],t:"イサーン王者、イサーンの一の紅玉… タプティム！"},
 {tr:1,n:"tabtim",f:"happy",l:"casual",t:"みんな、こんにちはー！冷房すっごく効いてるね。冬のコラートより寒いよ、あはははは"},
 {n:"nar",t:"タプティムの大笑いに、会場じゅうがつられて笑った。でもそのあいだ、彼女は大股で歩いて、舞台の広さをこっそり測っていた"},
 {tr:1,n:"npc",who:"司会者",show:[{id:"alicia",l:"casual"}],t:"中部王者、ムエタイのお姫様… アリシア！"},
 {n:"nar",t:"会場が真っ白に光るほどフラッシュが続いた。アリシアはカメラ一台ずつに、一台も逃さず笑いかけた"},
 {tr:1,n:"alicia",f:"happy",l:"casual",t:"ありがとうございます。Thank you, everyone. 今年は写真を撮りに来たんじゃありません。勝ちに来たんです"},
 {tr:1,n:"npc",who:"司会者",show:[{id:"chaba",l:"casual"}],t:"そして南部王者、塵舞う南のパンチ… チャバー！"},
 {tr:1,n:"chaba",f:"happy",l:"casual",t:"…戦いに来た。しゃべりに来たんじゃない"},
 {n:"nar",t:"会場は三秒静まり、司会者が慌ててみんなに拍手を促した"},
 {tr:1,n:"nar",t:"開会式が終わると、四人の王者は舞台を下り、まっすぐシリチャイジムのテーブルへやって来た",choice:[
   {t:"先にバイブアに声をかける",fx:meet("baibua",1),then:[{n:"baibua",f:"flustered",l:"casual",t:"本物のシリチャイジムのマネージャーさんですね… 父のジムみたいに小さいのに、ここまで来られて。どうやったのか、ずっと知りたかったんです"}]},
   {t:"先にタプティムに声をかける",fx:meet("tabtim",1),then:[{n:"tabtim",f:"happy",l:"casual",t:"マネージャーさん！顔、覚えてるよ。ジムの配信、すっごくおもしろいんだもん"}]},
   {t:"先にアリシアに声をかける",fx:meet("alicia",1),then:[{n:"alicia",f:"happy",l:"casual",t:"Oh、みんなが話してるジムですね。実物は動画より普通です …褒めてるんですよ"}]},
   {t:"先にチャバーに声をかける",fx:meet("chaba",1),then:[{n:"chaba",f:"happy",l:"casual",t:"…チャバー"},{n:"nar",t:"チャバーは一度だけうなずいた。でも、必要以上に長くそこに立っていた"}]}]},
 ...rgIf(rgIn(G,"kati"),[{n:"baibua",with:"kati",f:"happy",l:"casual",t:"カティさんですよね。同じターサオ流の… お名前、ずっと前から聞いてました"},{n:"kati",f:"flustered",l:"casual",t:"わ、私もバイブアさんのお名前、聞いてます！噂の、あの蓮咲きのバックヒジ…"}]),
 ...rgIf(ploy,[{n:"tabtim",with:"ploy",f:"happy",l:"casual",t:"あ！あなたがコラートパンチのプロイだね。うちの地元の子で、チェンマイのジムで有名になった。あたし、一発もらってみたいな"},{n:"ploy",f:"happy",l:"casual",t:"…もらいたいなら、リングに上がっておいで"}]),
 ...rgIf(rgIn(G,"rin"),[{n:"alicia",with:"rin",f:"happy",l:"casual",t:"契約書を十四ページ読んでからサインした人、あなたですよね？あの動画、私の試合の動画より再生されてましたよ"},{n:"rin",f:"happy",l:"casual",t:"読むのは当然です。契約書の最後の小さい字は、たいてい、いちばん高くつくところですから"}]),
 ...rgIf(rgIn(G,"mali"),[{n:"mali",with:"chaba",f:"surprised",l:"casual",t:"チャバーお姉ちゃん！！チャバーお姉ちゃんですよね！マリです、チャイヤーのちっちゃいマリです！"},{n:"chaba",f:"happy",l:"casual",t:"…人違い"},
   {n:"nar",t:"チャバーは背を向けて歩き出した。でもマリは、彼女の耳が首まで赤くなっているのを見た"},{n:"mali",f:"sad",l:"casual",t:"…人違いじゃない。マリ、覚えてますもん"}]),
 {n:"nar",show:[{id:"alicia",l:"casual"},{id:"npc:krit"}],t:"四人の王者が席に戻る前、ベージュのスーツの男がアリシアに近づいて耳打ちし、スマホの画面を見せた"},
 {n:"alicia",f:"pout",l:"casual",t:"…失礼しますね"},
 {n:"nar",show:[],t:"アリシアは一瞬だけマネージャーを見た。さっきより冷たい目だった。それから、その男と一緒に会場を出ていった"},
 ...rgIf(fah,[{n:"fah",f:"pout",l:"casual",t:"ちょっと待って！バイブアにはカティ、タプティムにはプロイ、アリシアにはリン、チャバーにはマリ… じゃあファーは！？なんでファーだけ、同じ流派の人が一人もいないの！"},
   {n:"coach",t:"おまえの流派には、まだ名前がない。自分でつければいいだろう"}]),
 ...(top?[{n:top.id,f:"pout",l:"casual",t:rgJeal(top.id,"四人の王者")}]:[]),
 {n:"npc",who:"司会者",img:"gala_mc_hype",show:[],t:"そしてもう一つ、大きなお知らせです！ナーガ・エナジーが、すべての地方で戦う特別招待ジムをご紹介します… バンコクのベクタージム！"},
 {n:"nar",t:ploy?"パイリンが黒紫のスーツで舞台に上がった。会場を見渡し、プロイのところで誰よりも長く目を止めた":"パイリンが黒紫のスーツで舞台に上がった。会場を見渡し、シリチャイジムのテーブルで目を止めた"},
 {n:"pailin",f:"happy",t:"この会場のすべてのジムのデータは、もう私のタブレットに入っています …楽しい旅になりますように"},
 {n:"nar",show:[{id:"pailin"},{id:"npc:krerk"}],t:"クルーク氏がパイリンに歩み寄って握手し、肩を軽く二回叩いた。会場の誰が知るよりも、ずっと長い付き合いのように見えた"},
 {n:"nar",show:[],t:"カメラマンが全ジムを呼び、ナーガの看板の前で集合写真を撮った"},
 {tr:1,fx:G2=>{for(const r of RG_ORDER)rgTouch(G2,RG_CID[r]);}},{tr:1,n:"coach",t:"さあ、帰って練習だ。ベルト十六本は、いいスーツを着たからって手に入らんぞ"}];}
/* the week after the first cup: the green-gold contract */
const RG_C1_CALL={
 north:["マネージャーさんも、緑の封筒が届きましたよね… 14.3条。私も、あそこで引っかかりました","年の初めに、ベクターからバンコクで練習しないかって契約書が来たんです。そこにも同じ条項がありました。文字までそっくりで"],
 isan:["マネージャーさんにも緑の封筒、来た！？あたしは最後まで読めなかったけど、もうすぐ法学部を受ける弟が、14条が変だって言うんだ","それでね、ベクターも年の初めに契約書を送ってきたんだけど、まったく同じ条項なの"],
 central:["緑と金の封筒、もう届きましたか？クリットさんには、こういうのは読まずにサインしろって言われたことがあります。でも、14.3条を読んでしまって…","あの文章、見覚えがあるんです。ツアーの前にベクターから来た話と、一字一句同じでした"],
 south:["…緑の封筒、来た？","ツアーの前、ベクターの契約書が来た。同じ条項。同じ言葉 …偶然じゃない"]};
function rgCup1(G,r){const cid=RG_CID[r],rin=rgIn(G,"rin"),R=G.region,L=RG_C1_CALL[r];return [
 {n:"nar",bg:"camp",t:"緑と金の封をした手紙がジムに届いた。真ん中に、ナーガの紋の封ろうが押してある"},
 {n:"nar",t:"「四地方王座戦 トロフィー保持者契約」。トロフィーを取ったジムは、宣伝に参加する権利を受け取る契約にサインしてほしいという。先に、出演料の小切手の写しがついていた。฿30,000"},
 {n:"coach",t:"広告を撮るだけで三万？サインしちゃいなよ… それにしても、字が小さすぎない？"},
 ...(rin?[{n:"rin",f:"happy",l:"casual",t:"待ってください。十五分ください"},
   {n:"nar",t:"十五分は一時間になった。リンは二十二ページを全部読み、七か所に赤線を引いた"},
   {n:"rin",f:"sad",l:"casual",t:"19ページ、14.3条です。「所属選手の試合データ、映像および音声は、期限の定めなく、当社および関連会社の権利に帰属する」"},
   {n:"rin",f:"sad",l:"casual",t:"期限の定めなく、というのは、永遠にという意味です。それに「関連会社」がどこなのか、どこにも書いてありません"},
   {n:"rin",f:"happy",l:"casual",t:"三万バーツと引き換えに、ジム全員の全試合のデータを一生ぶん… 一試合あたりにすると、コーヒー代より安いです"}]
  :[{n:"coach",t:"…待て。19ページの14.3条。「所属選手の試合データ、映像および音声は、期限の定めなく、当社および関連会社の権利に帰属する」"},
   {n:"coach",t:"期限の定めなく… ワシは読むのは苦手だが、この言葉が「永遠に」という意味なのはわかる"}]),
 {n:"nar",t:`その夜、ジムの電話が鳴った。相手は${RG[r].champ}`},
 {n:cid,f:"sad",l:"casual",t:L[0]},{n:cid,f:"sad",l:"casual",t:L[1]},
 rin?{n:"rin",f:"sad",l:"casual",t:"ベクターの契約書と主催者の契約書は、同じ人が書いています"}:{n:"coach",t:"ベクターの契約書と主催者の契約書が、そっくり同じとはな… どうも臭うぞ"},
 {n:"nar",t:"緑と金の封筒が、机の上に置いてある。どうしよう",choice:[
   {t:"14.3条を線で消して、送り返す",fx:()=>{R.c1="edit";},then:[
     rin?{n:"rin",f:"happy",l:"casual",t:"添え書きは私が書きます。丁寧に、でもはっきりと"}:{n:"coach",t:"赤ペンをよこせ。ワシが消す"},
     {n:"nar",t:"三日後、ナーガ・エナジーからお礼の電話が来た。声は相変わらずにこやかだった。でも小切手の話は、もう誰もしなかった"}]},
   {t:"しまっておく。まだ何にもサインしない",fx:()=>{R.c1="hold";},then:[
     {n:"coach",t:"それがいい。世の中にタダのものはない。ずっと笑いかけてくるやつの物は、なおさらタダじゃない"}]}]},
 {n:"nar",t:"緑と金の封筒は、事務室の引き出しにしまわれた。金の帽子の社長の、古い借用書の隣に"}];}
/* v1.90 round 6: the North in full — the first arrival, the Tha Sao shrine at Uttaradit (Kati's story), a richer visit, the letter after the cup and Baibua's chats.
   คำเมือง lines are drafts for Man to check. The other regions follow in rounds 7–9 (same hooks). */
const RG_ARRIVE={
 north:(G,D)=>{const top=rgTopGirl(G),kati=rgInT(G,"kati"),me=G.F[(G.region.trip||{}).fid];return [
  {n:"nar",bg:"gas_station",t:`ジムの車は、${D.name}に入る手前の最後のスタンドで給油した。霧がまだ、山の上に低く漂っている`},
  {n:"nar",t:"喫茶店の前に古いバイクが止まっていた。ピンクの髪の女の子が、大きな籐のかごをぎゅっと抱えて立っている"},
  {n:"baibua",f:"happy",l:"casual",t:"着きましたね！シリチャイジムが北部のベルトを集めに来るって聞いて、バイクで待ち伏せしてました"},
  {n:"baibua",f:"happy",l:"casual",t:"カオトムマットです。朝四時から自分で包みました。みんなの分、ありますよ"},
  {n:"nar",t:"全員が一つずつもらった。竹ひごの結び方は、どれもきっちり同じ。マネージャーの分だけ、小さなリボン結びになっていた",choice:[
    {t:"どうしてこれだけリボンなのか聞く",fx:G2=>rgMeet(G2,"baibua",2),then:[{n:"baibua",f:"flustered",l:"casual",t:"な、なんでもないです！手が勝手に結んだんです… 食べてください。すごくおいしいですから"}]},
    {t:"これがいちばんきれいだと褒める",fx:G2=>rgMeet(G2,"baibua",2),then:[{n:"baibua",f:"flustered",l:"casual",t:"マネージャーさん、目ざといですね… それ、いちばん気持ちを込めました"}]},
    {t:"お礼を言って、黙って食べる",fx:G2=>rgMeet(G2,"baibua",1),then:[{n:"baibua",f:"happy",l:"casual",t:"おいしいですか？ …おいしいなら、よかったです"}]}]},
  {n:"baibua",f:"sad",l:"casual",t:"それから… 開会式の日はすみませんでした。私の声が小さくて、司会者さんがマイクを口元まで持ってきてくれて"},
  ...rgIf(kati,[{n:"kati",with:"baibua",f:"happy",l:"casual",t:"全然いいんですよ、バイブアさん！ヒジの話は、会場じゅうにはっきり聞こえてました"},{n:"baibua",f:"flustered",l:"casual",t:"…あれは、大きな声で言ったつもりだったんです"}]),
  {n:"baibua",f:"happy",l:"casual",t:`今の${D.name}の王者とは、私も試合したことがあります。立ち上がりが速いので、第一ラウンドは気をつけてください。第三ラウンドになると、疲れてきますよ`},
  {fx:G2=>{if(me)me.morale=Math.min(100,(me.morale||0)+3);}},
  {n:"nar",t:me?`${me.name}はバイブアの助言をスマホにメモした · 士気 +3`:"みんながバイブアの助言をメモした"},
  ...(top&&top.id!=="kati"?[{n:top.id,f:"pout",l:"casual",t:rgJeal(top.id,"バイブア")}]:[]),
  {n:"coach",t:"ジムの前の店よりおいしい… デーンおばさんには内緒だよ"},
  {n:"nar",t:"バイブアはスタンドを出る車に手を振り、会場まで少し離れてバイクでついてきた"}];}};
/* a scene on the first night of a particular trip */
const RG_TRIPX={
 uttaradit:{bg:"tasao_shrine",steps:G=>{const kati=rgInT(G,"kati");return [
  {n:"nar",t:"宿へ戻る前に、バイブアはみんなをターサオ師範の祠へ連れていった。菩提樹の下の古い木の祠。棚の横に、古いグローブが一組掛かっている"},
  {n:"baibua",f:"happy",l:"casual",t:"ここはターサオ流の生まれた場所です。膝を痛める前は、毎年父が師範に手を合わせに連れてきてくれました"},
  ...(kati?[
   {n:"nar",t:"カティは誰よりも長く祠の前に立っていた。それから少しずつ下がって、石段に座った"},
   {n:"kati",f:"sad",l:"casual",t:"…私、ここで手を合わせる資格があるのか、わからないんです"},
   {n:"kati",f:"sad",l:"casual",t:"私のターサオ流は、見よう見まねなんです。おじいちゃんがお寺の縁日でターサオの先生の試合をこっそり見て、覚えて、私に教えてくれました。おじいちゃんは一度も、正式に弟子入りさせてもらったことがないんです"},
   {n:"kati",f:"sad",l:"casual",t:"バイブアさんは、お父さんからの直系です… 私は、型をまねしただけなんです",choice:[
     {t:"「チャイじいさんは、全部の型を覚えるまで見たんだよ。それはもう、ターサオ流を愛してたってことだよ」",fx:G2=>add(G2,"kati","bond",2),then:[{n:"kati",f:"sad",l:"casual",t:"…小さい頃、毎日夕方に、ジムの裏でこっそりまねして舞ってました。間違えたり、合ってたり。でも、一日もやめませんでした"}]},
     {t:"「バイブアに聞いてみたら」",fx:G2=>rgMeet(G2,"baibua",1),then:[{n:"baibua",with:"kati",f:"happy",l:"casual",t:"何でも聞いてください"}]}]},
   {n:"baibua",with:"kati",f:"sad",l:"casual",t:"カティさん… 知ってますか。私、カティさんがうらやましいんです"},
   {n:"kati",f:"surprised",l:"casual",t:"私がうらやましいんですか！？"},
   {n:"baibua",f:"sad",l:"casual",t:"型は父から教わりました。でも今は、一人でジムを背負って、一人で練習して、父と二人でご飯を食べて… 誰も手伝ってくれないんです"},
   {n:"baibua",f:"happy",l:"casual",t:"カティさんにはクルー・デーンがいて、マネージャーさんがいて、見ててくれる仲間がジムじゅうにいる。カティさんのターサオは、一人の先生からじゃなくて、ジムのみんなからもらったものなんです"},
   {n:"baibua",f:"happy",l:"casual",t:"ムエタイは、血筋の中にあるんじゃありません。今も戦ってる人の中にあるんです… 一緒に手を合わせましょう"},
   {n:"nar",t:"カティとバイブアは並んで祠の前にひざまずき、三回礼をした。風が、棚の横の古いグローブをそっと揺らす"},
   {n:"kati",with:"baibua",f:"happy",l:"casual",t:"…バイブアさん、来年も一緒に、師範に手を合わせに来ましょうね"},
   {n:"baibua",f:"happy",l:"casual",t:"約束する"},
   {fx:G2=>{add(G2,"kati","bond",2);const k=G2.F.kati;if(k)k.morale=Math.min(100,(k.morale||0)+5);rgMeet(G2,"baibua",2);G2.flags.tasaoShrine=1;}},
   {n:"nar",t:"カティ 士気 +5 · カティとバイブアが仲良くなった"}]
  :[{n:"baibua",f:"sad",l:"casual",t:"今年は、一人で来るつもりでした… 一緒に来てくれて、ありがとうございます"},
   {n:"nar",t:"マネージャーはバイブアにならって祠に手を合わせた。風が、棚の横の古いグローブをそっと揺らす",fx:G2=>rgMeet(G2,"baibua",1)},
   {fx:G2=>rgMeet(G2,"baibua",1)}])];}}};
/* the week after the cup: her answer (v1.91.119: to the Jin Long resort, was Vector), in a letter */
const RG_POST={
 north:"シリチャイジムのマネージャー様\n\nジンロンのリゾートに、返事をしました。ブア・ターサオの土地は売りませんって。ジムも、スパも、母の蓮池も、全部です。\n\nその勇気はどこから来たんだと父に聞かれて、「誰に脅されても怖がらなくていい。シリチャイジムを見て」って答えました。父が、二年ぶりに笑ってくれました。\n\nトロフィーは、もうシリチャイジムのものです。でもターサオ流の心は、まだうちのジムにありますよ。同じ街なんですから、お暇なときは、私と父に会いに寄ってくださいね。\n\n― バイブア"};
/* champion chats: open after her first visit to the camp (or the cup); a reply moves her bond a little and counts as contact */
const RG_CHAT={
 baibua:[
  {id:"bb_mist",x:[
   ["今朝は霧がすごく濃いです。マネージャーさん、もう起きてますか",[["起きてるよ。みんなの練習を見に行くところ",1,"早起きですね。私もこれから練習です"],["まだ。目をつぶったまま打ってる",2,"ふふ、目をつぶっても全部合ってますよ。すごいです"],["この霧だから、運転に気をつけてね",2,"…気をつけます。心配してくれて、ありがとうございます"]]],
   ["父が、シリチャイジムは何年やってるのか聞いてって",[["チャイじいさんの代から、四十年ちょっと",1,"わあ、ブア・ターサオジムより古いって、父が言ってます"],["今度、ジムの古い写真を見せてあげるよ",2,"本当ですか！待ってますね"],["どうして聞くの？",0,"なんでもないです。父が知りたかっただけで"]]],
   ["そろそろ練習に行かないと… 今日はここまでにしますね",[["行っておいで。終わったらまた話そう",2,"はい！終わったら、すぐ連絡しますね"],["無理しないでね",1,"はい。毎回、先にストレッチします"],["わかった",0,"またしても、うちの"]]]]},
  {id:"bb_dad",x:[
   ["今日、父がジムのまわりを二周も歩けたんです！膝がよくなってきたって、お医者さんが",[["よかったね！",1,"ありがとうございます。うれしくて、涙が出ちゃいました"],["シリチャイジムのみんなが応援してるって、お父さんに伝えて",2,"伝えました。父が笑って、あのジムは本当に優しいなって"],["お父さんに無理させないでね",1,"はい。いつも隣を歩いてます"]]],
   ["父は、私に学校へ戻ってほしいみたいです。もうムエタイはしなくていいって… マネージャーさんは、どう思いますか",[["まず、自分が何をしたいか、心に聞いてみて",2,"…心は、試合がしたいって言ってます。わかってたんです。ただ、誰かに言ってほしくて"],["勉強しながら試合することもできるよ",1,"本当にできますか… 考えてみますね"],["お父さんの言うとおりだよ",0,"…はい。考えてみます"]]],
   ["聞いてくれて、ありがとうございます。こういう話ができる人、あまりいなくて",[["何でも話していいよ",2,"…しょっちゅう話しますからね。うるさがらないでくださいね"],["いつでもどうぞ",1,"はい。ありがとうございます"],["どういたしまして",0,"またしても、うちの"]]]]},
  {id:"bb_food",x:[
   ["ゲーンハンレーを大鍋で作ったんです。父と二人じゃ食べきれません",[["ジムにも少し送ってよ",2,"いいですよ！郵便で送りますね… カレーって、郵便で送れるんでしょうか"],["おいしそう",1,"すごくおいしいですよ。母のレシピなんです"],["冷蔵庫に入れておきなよ",0,"はい。私もそうしようと思ってました"]]],
   ["マネージャーさんは、何がいちばん好きですか",[["バイブアのカオトムマット",2,"…そんなこと言われたら、毎週包んじゃいますよ"],["市場の前のカオマンガイ",1,"カティさんが好きなお店ですね。私も行ってみます"],["何でもいいよ",0,"何でも食べられるのは、いいことですね"]]],
   ["同じチェンマイにいるのに、マネージャーさん、まだ私の秘密のカオソーイ屋さんに行ってないですよね。今度、お連れしますね",[["約束だよ",2,"約束です！そのお店、まだ誰も連れていったことないんですよ"],["ジムのみんなも連れていこう",1,"いいですよ。でもお店、テーブルが二つしかないんです、ふふ"],["空いてたらね",0,"はい。お暇なときに"]]]]},
  {id:"bb_elbow",x:[
   ["今日は蓮咲きのバックヒジを百回練習しました。腕が取れそうです",[["えらいね。でも少し休んで",2,"はい… 休んでって言ってくれる人がいるなら、休みます"],["カティにも教えてあげてくれる？",1,"いいですよ！その代わり、カティさんの技も私に教えてくださいね"],["百回じゃ少ないよ",0,"…マネージャーさん、私の先生より厳しいです"]]],
   ["知ってますか。このヒジ、お寺の池に咲く蓮を見て、父が思いついたんです",[["ターサオ流らしい美しさだね",2,"はい… 父のムエタイは、本当にきれいなんです。全国の人に見てほしい"],["蓮に棘なんてあったっけ？",1,"ありません！みんなが勝手に呼んでるだけで、私がつけたんじゃないんです、ふふ"],["蓮、いいね",0,"またしても、うちの"]]],
   ["もしいつか、リングでカティさんと当たったら、マネージャーさんはどっちを応援しますか",[["こっそりバイブアを応援するよ",2,"…カティさんには内緒ですよ。私も、こっそりマネージャーさんを応援します"],["両方応援するよ",1,"うまい答えですね… 私も、カティさんを応援しますね"],["カティだよ",0,"ふふ、それが正しいです"]]]]},
  {id:"bb_vector",x:[
   ["ジンロンのリゾートの人が、また来ました。土地の値段を二百万上げるって",[["一人で決めちゃだめだよ",2,"…はい。これからは毎回、先にマネージャーさんに相談しますね"],["ブア・ターサオジムは売り物じゃないよ",2,"父と同じこと言ってます… もう一人から聞けて、うれしいです"],["二百万は大きいね",0,"…はい。わかってます"]]],
   ["ときどき思うんです。土地を売れば、ならず者が、母やマッサージのお姉さんたちに嫌がらせするのをやめてくれるかなって",[["ほかにも方法はいっぱいある。一緒に探そう",2,"…本当に一緒に考えてくれるんですね。ありがとうございます"],["大変なの、よくわかるよ",1,"はい… わかってくれて、ありがとうございます"],["それも一つの方法だね",0,"またしても、うちの"]]],
   ["マネージャーさんと話すと、心が軽くなります… どうしてでしょう",[["もう一人で背負ってないからだよ",2,"…はい。私、もう一人で背負ってないんですね"],["いつでも連絡して",1,"はい！しょっちゅう連絡しますね"],["ならいいわ",0,"またしても、うちの"]]]]}]};
if(typeof CHAT!=="undefined")for(const k in RG_CHAT)CHAT[k]=RG_CHAT[k];
/* v1.90 round 7: Isan in full — Tabtim hitches a ride on the first trip, Buriram brings Vector (Vega + Pailin) and Ploy's answer, a richer visit, the letter after the cup and Tabtim's chats. Isan lines are drafts for a native speaker to check. */
RG_ARRIVE.isan=(G,D)=>{const top=rgTopGirl(G),ploy=rgInT(G,"ploy"),me=G.F[(G.region.trip||{}).fid];return [
  {n:"nar",bg:"gas_station",t:"田んぼの中を、まっすぐな道がどこまでも続く。前方の廃業したスタンドの前に、煙を上げたバイクが止まっていた。赤い髪の女の子が、道の真ん中で両手を振っている"},
  {n:"tabtim",f:"happy",l:"casual",t:"止まって止まって！シリチャイジムだよね？あたし、タプティム！ちょうどバイク壊れちゃってさ。会場まで乗せて！"},
  {n:"nar",t:"誰かが答える前に、タプティムは前のドアを開け、平気な顔で運転手の隣に座った"},
  {n:"tabtim",f:"happy",l:"casual",t:"あたし、前に座るね。酔うから… うそ、酔わないよ。マネージャーさんの近くに座りたいだけ、あはは。冗談冗談！恋人にしちゃうぞ。それも冗談！",choice:[
    {t:"「二回も冗談って言うなら、冗談じゃないんだよ」",fx:G2=>rgMeet(G2,"tabtim",2),then:[{n:"tabtim",f:"flustered",l:"casual",t:"…ええっ！真面目に返されちゃった。あたし、もうネタがないよ"}]},
    {t:"笑って、そのまま運転する",fx:G2=>rgMeet(G2,"tabtim",1),then:[{n:"tabtim",f:"happy",l:"casual",t:"あはは、落ち着いてるなあ。あたし、落ち着いた人、好きだよ"}]},
    {t:"「シートベルトも締めてね」",fx:G2=>rgMeet(G2,"tabtim",1),then:[{n:"tabtim",f:"pout",l:"casual",t:"締めた締めた… もう、マネージャーさんって真面目だなあ"}]}]},
  ...(top?[{n:top.id,f:"pout",l:"casual",t:rgJeal(top.id,"タプティム")}]:[]),
  ...rgIf(ploy,[{n:"tabtim",f:"happy",l:"casual",t:"プロイ！また会ったね！開会式からずっと考えてたんだけどさ… チェンマイに長くいるコラートの人のパンチって、まだコラートパンチって呼べるの？"},
    {n:"ploy",f:"flustered",l:"casual",t:"…前を向いて座って。首ひねるよ"},
    {n:"tabtim",f:"happy",l:"casual",t:"まっすぐ聞いてるだけ。けなしてるんじゃないよ …ほんとに知りたいんだ"},{fx:G2=>{G2.flags.ttJab=1;}}]),
  {n:"nar",bg:"somtam_stall",t:"タプティムは道中ずっとしゃべり続け、道ばたのソムタム屋に寄らせた。「ここ、地方でいちばんおいしいんだよ。あたしのおごり！」"},
  {n:"tabtim",f:"happy",l:"casual",t:`今の${D.name}の王者は、あたしの家の近くの人なんだ。蹴りは重いけど、左のガードが低いの。左の蹴りを合わせてみて`},
  {fx:G2=>{if(me)me.morale=Math.min(100,(me.morale||0)+3);}},
  {n:"nar",t:me?`${me.name}はタプティムの助言を覚えた · 士気 +3`:"みんながタプティムの助言を覚えた"},
  {n:"coach",t:"ここのソムタム、辛くて涙が出た… だが、本当にうまい"},
  {n:"tabtim",f:"happy",l:"casual",t:"じゃあね、みんな！あたし、リングの横で応援してる… どっちを応援するかは、教えないけどね、あはは"}];};
RG_TRIPX.buriram={bg:"rgring_buriram",steps:G=>{const ploy=rgInT(G,"ploy");return [
  {n:"nar",t:"同じ夜、同じリング。うちの試合の前のセミファイナルで、ベクタージムの選手が第二ラウンドでKO勝ちした"},
  {n:"npc",who:"ヴェガ",t:"第二ラウンド、相手のガードが遅れると、データが言っていました …データは嘘をつきません"},
  ...(ploy?[
   {n:"npc",who:"リングサイドの賭け師",t:"あのコラートの女はさ、チェンマイのジムにずいぶんいるだろ。コラートパンチはまだ本物なのかい。それとも名前だけか"},
   {n:"nar",t:"周りの人が笑った。プロイには全部聞こえていた。でも、振り向かなかった"},
   (G.vec&&!G.vec.legacy&&G.vec.end)?{n:"pailin",f:"happy",t:"（ささやき声）振り向かないで、プロイ。私はもう、あなたの代わりに言い返せない。コラートで、そう約束したでしょう"}:{n:"pailin",f:"happy",t:"プロイ、ベクターにいらっしゃい。ここでは、誰もあなたをコラートムエタイとして見ない。ベクターでは、あなたは私の持っている最高のデータよ"},
   {n:"npc",who:"ヴェガ",t:"プロイさん… 練習場、まだ空いてますよ。誰も使えなくて"},
   {n:"ploy",f:"angry",l:"casual",with:"pailin",t:"パイリン姉さん。言葉では答えないよ"},
   {n:"nar",t:"プロイはリングの横のウォームアップ場所へ行き、ミットを取って、見ていたタプティムに差し出した"},
   {n:"ploy",f:"happy",l:"casual",t:"持ってて。しっかりね"},
   {n:"nar",t:"水牛みたいなフックを一発。そこにいた全員が振り向くほどの音がして、タプティムは三歩後ろへ吹き飛んだ"},
   {n:"tabtim",f:"surprised",l:"casual",with:"ploy",t:"いったあ！手がヒジまでしびれた… みんな、これ本物だよ！ほんとのほんとに本物！"},
   ...(G.flags.ttJab?[{n:"tabtim",f:"flustered",l:"casual",with:"ploy",t:"プロイ… あの日の質問、取り消すね。聞く相手をまちがえてた"},{n:"ploy",f:"happy",l:"casual",with:"tabtim",t:"…聞いていいよ。自分でも、毎日聞いてるから"}]:[]),
   {n:"npc",who:"リングサイドの賭け師",t:"…本物"},
   {n:"pailin",f:"sad",t:"…私のデータは、このパンチの重さを一度も測れませんでした"},
   {n:"nar",show:[{id:"pailin"},{id:"ploy",l:"casual",f:"sad"}],t:"パイリンはヴェガと一緒に背を向けて歩き出した。でも扉を出る前に、もう一度だけプロイを見た",choice:[
     {t:"「あのパンチは、プロイ自身のものだよ。ほかの誰のでもない」",fx:G2=>add(G2,"ploy","bond",2),then:[{n:"ploy",f:"flustered",l:"casual",t:"…言わなくてもわかってるよ。でも、言ってもらえると… ありがとう"}]},
     {t:"「お姉さん、まだ心配してくれてるよ」",fx:G2=>add(G2,"ploy","bond",1),then:[(G.vec&&!G.vec.legacy&&G.vec.end)?{n:"ploy",f:"happy",l:"casual",t:"わかってる。コラートのときから、姉さんは妹として心配してくれてる …相変わらず、こっそりタイムを計ってるけどね"}:{n:"ploy",f:"sad",l:"casual",t:"わかってるよ… パイリン姉さんの心配は、データを心配してるだけ。妹として心配してくれるようになったら、そのときに話しに行く"}]}]},
   {fx:G2=>{const p=G2.F.ploy;if(p)p.morale=Math.min(100,(p.morale||0)+5);rgMeet(G2,"tabtim",1);G2.flags.ployKorat=1;}},
   {n:"nar",t:"プロイ 士気 +5"}]
  :[{n:"pailin",f:"happy",t:"シリチャイジムは、私のデータよりも遠くまで来ましたね …興味深いです"},
   {n:"tabtim",f:"happy",l:"casual",t:"データデータって、バンコクの人はほんとにデータが好きだなあ。あたしはソムタムのほうがいいよ、あはは"},
   {fx:G2=>rgMeet(G2,"tabtim",1)}])];}};
RG_POST.isan="マネージャーさんへ\n\n父ちゃん、家に帰ってから三日間、一言もしゃべらなかったんだ。\n\n四日目に、父ちゃんの古い腰布を、あたしの枕元に置いてくれた。若い頃、試合で使ってたやつ。そのとき一言だけ「蹴るなら蹴れ。その代わり、とことん蹴れ」って。\n\n一晩中泣いちゃったよ。誰にも言わないでね。\n\nトロフィーはシリチャイジムのものだね。大事にしてね。いつか取り返しに行くから、あはは。\n\n― タプティム";
RG_CHAT.tabtim=[
 {id:"tt_fee",x:[
  ["マネージャーさん！うちの末っ子が大学に受かったよ！！",[["おめでとう！ここまで学校に行かせたタプティムがすごいよ",2,"…ええっ、弟じゃなくてあたしを褒めるの。泣いちゃうじゃん"],["お祝いする？",1,"村じゅうに焼き鍋をごちそうだ！マネージャーさん、半分出してね、あはは"],["何学部？",1,"法学部！緑の封筒の契約書を読んでくれた、あの子だよ"]]],
  ["でも学費がすっごく高いんだ… あと何試合も勝たないと",[["一人で背負わないで。何でも言ってね",2,"…優しいなあ。あたし、慣れてないよ"],["勝てるよ。タプティムの蹴り、すごく重いんだから",1,"あはは、そうだね！あたしの蹴りは、学費も払えるんだ"],["奨学金っていう手もあるよ",1,"そっか！弟に聞いてみるね"]]],
  ["先に練習してくるね！十回蹴ったら、一回で教科書一冊ぶん、あはは",[["がんばって",1,"がんばる！"],["こっちの分も蹴ってきて",2,"まかせて！十一回目は、マネージャーさんの分ね"],["休むのも忘れないで",1,"わかってるって。ほんと心配性だなあ"]]]]},
 {id:"tt_somtam",x:[
  ["ジムの子にソムタムの作り方を教えたんだ。唐辛子二十本入れたら、泣いちゃった、あはは",[["二十本はやりすぎ！",1,"どこが！イサーンの人は三十本なんて普通だよ"],["そのレシピ、うちのジムにも送ってよ",2,"いいよ！でもテーウおばさんには内緒ね。うちの家の秘伝なんだ"],["その子、大丈夫？",1,"大丈夫大丈夫。水を三本飲んで、もうあたしのことからかってる"]]],
  ["マネージャーさんは、辛いの食べられる？",[["余裕だよ",1,"ほんと！？じゃあ今度、十本入りを作ってあげる"],["少しなら",1,"大丈夫。辛さ控えめで作るね。一人だけの特別だよ"],["タプティムが作るなら食べられるよ",2,"…もう、マネージャーさん！そんなこと言われたら、手元が狂っちゃう"]]],
  ["朝市でソムタム売ってくるね。弟の学費を稼がなきゃ！",[["いっぱい売れますように",1,"臼が空っぽになるまで売るよ！"],["一皿取っておいて",2,"もう取ってあるよ。パラー増量でね！"],["わかった",0,"うん！"]]]]},
 {id:"tt_live",x:[
  ["ジムの配信、毎日見てるんだ。すっごくおもしろい。クルー・デーンって、ほんとに怖いの？",[["顔は怖いけど、優しいよ",1,"やっぱり！怖い顔して、こっそり子どもたちにお菓子あげてるの、配信で見たもん"],["配信、毎日見てるの？",2,"…もう、そう聞かれたら、なんて答えればいいの。そうだよ、毎日見てるよ。満足した？"],["ほんとに怖いよ。ジムの周りを走らされるから気をつけて",1,"あはは、いつかあたしも、そっちのジムの周りを走りに行くよ"]]],
  ["配信のコメントに、タプティムの蹴りはイサーンでいちばんきれいだって書いてあった",[["ほんとのことだよ",2,"…あはは、マネージャーさんが書いたんじゃないの。あのアカウント名、あやしいんだよなあ"],["その人、見る目があるね",1,"ほんと、見る目あるよ！「いいね」押してくる"],["コメントはあんまり読まないほうがいいよ",1,"あはは、わかってる。でも、いいコメントなら読んでもいいでしょ"]]],
  ["次は、マネージャーさんも配信に映ってね。待ってるから",[["手を振るよ",2,"振って振って。あたしも振り返すから… 見えないだろうけど"],["カメラは恥ずかしいな",1,"恥ずかしがらなくていいよ。マネージャーさんの顔、けっこういい線いってるから、あはは"],["約束はできないな",0,"もう！"]]]]},
 {id:"tt_dad",x:[
  ["今日、父ちゃんから電話が来て、ご飯食べたかって聞かれた… 父ちゃんから電話なんて、初めてだよ",[["お父さん、心を開き始めてくれたんだね",2,"…あたしもそう思う。食べたって答えちゃった。まだ食べてないのに、あはは"],["それで、食べたの？",1,"まだ！父ちゃんと同じこと聞くんだから"],["よかったね",1,"ありがとね。今日は一日中にこにこしてる"]]],
  ["いつか、父ちゃん、あたしの試合を見に来てくれると思う？",[["絶対来るよ。タプティムがこのまま蹴り続ければ",2,"…じゃあ、父ちゃんが来るまで、ずっと蹴り続けるね"],["お父さんを誘ってみなよ",1,"そうだね、誘ってみる… 父ちゃんが来なかったら、代わりに来てね"],["どうかなあ",0,"…そっか"]]],
  ["聞いてくれてありがとね。こんな話できるの、マネージャーさんだけなんだ",[["いつでも話してね",2,"…あはは、笑いごとじゃない。照れるよ"],["いつでもどうぞ",1,"ありがと！"],["どういたしまして",0,"うん"]]]]},
 {id:"tt_kick",x:[
  ["跳び蹴り、前よりもうちょっと高くなったよ！あと少しで電球に届きそう",[["電球を割らないでね",1,"もう一個割っちゃった、あはは。父ちゃんには内緒ね"],["もうロケットより高い？",2,"…ロケットの話、まだ覚えててくれたの？うれしいな"],["すごいね",1,"すごいでしょ。もっと褒めて"]]],
  ["もしリングであたしとプロイが当たったら、どっちが勝つと思う？",[["蹴りならタプティム、パンチならプロイ",2,"誰も傷つかない答えだね。頭いいなあ"],["プロイだよ。うちのジムの子だから",1,"もう！自分のジムのひいきじゃん。プロイに言いつけてやる"],["さあね",0,"そんなどっちつかずの答え、つまんないよ"]]],
  ["練習の続きしてくるね。あと百回蹴る！",[["こっちの分も蹴ってきて",2,"百回目は、マネージャーさんの分ね！"],["無理しないでね",1,"わかってる、わかってる"],["わかった",0,"うん！"]]]]}];
CHAT.tabtim=RG_CHAT.tabtim;
/* v1.90 round 8: the South in full — Chaba's sidecar at the bus terminal, Mali's home at Chaiya and the pier at Don Sak (Mali's story), a richer visit, the letter after the cup and Chaba's chats. Southern lines are drafts for a native speaker to check. */
RG_ARRIVE.south=(G,D)=>{const top=rgTopGirl(G),mali=rgInT(G,"mali"),me=G.F[(G.region.trip||{}).fid];return [
  {n:"nar",bg:"bus_terminal",t:"一晩中走って、ジムの車は夜明けにバスターミナルへ着いた。出口の横に、色あせたサイドカーつきのバイクが一台だけ止まっている"},
  {n:"chaba",f:"happy",l:"casual",t:"…宿は、路地の中。大きい車は入れない。サイドカーに乗って。一人ずつ"},
  {n:"nar",t:"チャバーはサイドカーの席を指さし、マネージャーだけを見た。説明は何もなかった",choice:[
    {t:"チャバーが指したとおりに座る",fx:G2=>rgMeet(G2,"chaba",2),then:[{n:"nar",t:"チャバーは必要以上にゆっくり走った。道中、一言もしゃべらない。でも、道の穴は一つ残らずよけてくれた"}]},
    {t:"どうして最初に選んでくれたのか聞く",fx:G2=>rgMeet(G2,"chaba",2),then:[{n:"chaba",f:"flustered",l:"casual",t:"…聞かなくていい。早く乗って"}]},
    {t:"先にほかの人を乗せてもらう",fx:G2=>rgMeet(G2,"chaba",1),then:[{n:"chaba",f:"happy",l:"casual",t:"…わかった。次に"},{n:"nar",t:"最後の一回。全員もう着いているのに、チャバーはマネージャー一人だけを迎えに戻ってきた"}]}]},
  ...(top&&top.id!=="mali"?[{n:top.id,f:"pout",l:"casual",t:rgJeal(top.id,"チャバー")}]:[]),
  ...rgIf(mali,[{n:"mali",f:"happy",l:"casual",with:"chaba",t:"チャバーお姉ちゃん！二回目はマリがサイドカーに乗りますね！子どもの頃も、こうやって乗せてくれましたよね！"},
    {n:"chaba",f:"happy",l:"casual",t:"…まだ人違いしてる"},{n:"nar",t:"でも二回目にサイドカーに乗ったのは、マリだった。チャバーは誰にも頼まれていないのに、浜辺を一周遠回りした"},
    {n:"chaba",f:"sad",l:"casual",with:"mali",t:"…マリ。ムエタイ、やめなよ"},{n:"mali",f:"surprised",l:"casual",t:"えっ？チャバーお姉ちゃん、今なんて言いました？"},{n:"chaba",f:"happy",l:"casual",t:"…なんでもない"},{fx:G2=>{G2.flags.cbQuit=1;}}]),
  {n:"chaba",f:"happy",l:"casual",t:`${D.name}… 王者、パンチ重い。でも足が遅い …第三ラウンドから、入って`},
  {fx:G2=>{if(me)me.morale=Math.min(100,(me.morale||0)+3);}},
  {n:"nar",t:me?`${me.name}はチャバーの助言を覚えた · 士気 +3`:"みんながチャバーの助言を覚えた"},
  {n:"coach",t:"本当に口数の少ない子だ… だが、一言残らず役に立つ"}];};
RG_TRIPX.surat={bg:"mali_home",steps:G=>{const mali=rgInT(G,"mali");return mali?[
  {n:"nar",t:"試合の翌朝、マリが車をチャイヤーに寄らせた。「マリの家、ちょうど通り道なんです！」。本当は四十キロの遠回りだ"},
  {n:"nar",t:"マリの母の家に着くと、弟妹が三人走ってきてマリに抱きついた。母が縁台いっぱいにカオヤムを並べる"},
  {n:"npc",who:"マリのお母さん",t:"おかえり！まずご飯だよ、みんなも食べて… あら、あの子はどうして家の前に立ってるの"},
  {n:"nar",show:[{id:"chaba",l:"casual"}],t:"チャバーは門の前でバイクにもたれて立ち、マリの母に二回呼ばれても入ってこなかった"},
  {n:"mali",f:"sad",l:"casual",with:"chaba",t:"チャバーお姉ちゃん… マリが六つのとき、さよならも言わずにいなくなっちゃいましたよね。マリ、毎日夕方、家の前で待ってたんですよ"},
  {n:"chaba",f:"sad",l:"casual",t:"…"},
  {n:"nar",bg:"pier_south",t:"その午後、ドンサックの港。船を待つあいだに、チャバーが桟橋の端のマリの隣に来て座った"},
  {n:"chaba",f:"sad",l:"casual",t:"あの年、兄さんの舟がひっくり返った。兄さんの脚、動かなくなって、母さんがその夜のうちにプーケットへ引っ越した。医者と、仕事を探しに"},
  {n:"chaba",f:"sad",l:"casual",t:"マリのこと、忘れてない …どう言えばいいか、わからなかった。時間がたつほど、言えなくなった"},
  ...(G.flags.cbQuit?[{n:"chaba",f:"sad",l:"casual",with:"mali",t:"やめなって言ったのは… 毎日、車椅子の兄さんを見てるから。マリに、ああなってほしくない"},
   {n:"mali",f:"sad",l:"casual",with:"chaba",t:"マリは、戦いたいから戦ってるんです。チャバーお姉ちゃんが、今も戦ってるのと同じです"},{n:"chaba",f:"flustered",l:"casual",t:"…わかった。じゃあ、けがしちゃだめ"}]:[]),
  {n:"mali",f:"sad",l:"casual",with:"chaba",t:"…どうして、お手紙一通くれなかったんですか。あのとき、マリ、もう字が読めたんですよ",choice:[
    {t:"「今からでも遅くないよ。二人とも」",fx:G2=>{add(G2,"mali","bond",2);rgMeet(G2,"chaba",1);},then:[{n:"chaba",f:"flustered",l:"casual",t:"…遅くない"}]},
    {t:"黙って、二人だけで話してもらう",fx:G2=>{add(G2,"mali","bond",1);rgMeet(G2,"chaba",2);},then:[{n:"nar",t:"マネージャーは離れたところに立った。長いあいだ、言葉の代わりに、波が桟橋の柱に当たる音だけがしていた"}]}]},
  {n:"chaba",f:"flustered",l:"casual",t:"…書いた。十一通。一通も、出してない。まだ引き出しの中"},
  {n:"mali",f:"surprised",l:"casual",t:"十一通！？ …チャバーお姉ちゃん、全部マリに送ってください！もう、しまっておいちゃだめですよ！"},
  {n:"nar",t:"マリは泣きながら笑った。チャバーは手を伸ばし、マリの頭を二回なでた。マリがまだ小さかった頃みたいに"},
  {n:"chaba",f:"happy",l:"casual",t:"…大きくなった。マリ。泣き虫は、同じ"},
  {n:"mali",f:"happy",l:"casual",t:"もう泣き虫じゃありません！ …ちょっとだけです"},
  {fx:G2=>{add(G2,"mali","bond",2);const m=G2.F.mali;if(m)m.morale=Math.min(100,(m.morale||0)+5);rgMeet(G2,"chaba",2);G2.flags.chabaMali=1;}},
  {n:"nar",t:"マリ 士気 +5 · マリとチャバーが仲直りした"}]
 :[{n:"nar",bg:"pier_south",t:"帰る前、チャバーがマネージャーをドンサック港の桟橋の端へ連れていった。最後の渡し船を待っている"},
  {n:"chaba",f:"sad",l:"casual",t:"…子どもの頃、チャイヤーの隣の家に、小さい子がいた。よく泣く子。引っ越すとき、さよなら言えなかった"},
  {n:"chaba",f:"happy",l:"casual",t:"もう大きくなってる …きっとどこかで、ムエタイしてる"},
  {fx:G2=>rgMeet(G2,"chaba",2)}];}};
RG_POST.south="マネージャーさん\n\nナーガに言った。兄さんの話を使った広告、消してって\n\n消えた\n\n兄さんが、シリチャイジムにありがとうって。リングの横で車椅子から見た日が、舟がひっくり返ってから、いちばんいい日だったって\n\nトロフィーは、もうマネージャーさんのところ。大事にして\n\n― チャバー\n\n追伸 手紙十一通、マリに送った";
RG_CHAT.chaba=[
 {id:"cb_sea",x:[
  ["…今日、波が高い",[["海に出るなら気をつけてね",2,"…出ない。家にいる。考えてた…なんでもない"],["砂の上を走る練習してるの？",1,"走った。十周"],["うむ",0,"…"]]],
  ["兄さんが、連絡しろって",[["お兄さん、優しいね",1,"…自分で言った。私じゃない"],["連絡くれてうれしいよ",2,"…わかった"],["どうしたの？",0,"なんでもない"]]],
  ["練習行く",[["行っておいで。また連絡してね",2,"…うん"],["がんばれ！",1,"うん"],["わかった",0,"…"]]]]},
 {id:"cb_bro",x:[
  ["兄さん、十秒立てた。今日",[["すごい！おめでとうって伝えて",2,"言った。兄さん、泣いた …私も。ちょっとだけ"],["少しずつよくなってるね",1,"…うん。医者もそう言った"],["たった十秒か",0,"…十秒は、長い"]]],
  ["兄さんが、シリチャイジム見たいって",[["いつでも来て。スロープを作って待ってるよ",2,"…スロープ。兄さんに言う。絶対、喜ぶ"],["大歓迎だよ",1,"うん、ありがと"],["遠いよ",0,"…知ってる"]]],
  ["ありがと。マネージャーさん",[["お礼なんていいよ",1,"…でも、ありがと"],["チャバーも、もっと連絡してよ",2,"…やってみる"],["どういたしまして",0,"うん"]]]]},
 {id:"cb_food",x:[
  ["ゲーン・タイプラー、食べた？",[["まだ食べたことない",1,"…一回も？プーケット来たら、連れてく"],["自分には辛すぎるよ",1,"弱い"],["ジムにも送ってよ",2,"…送った。二瓶。明日着く"]]],
  ["家の前のコーピー屋。熱いお茶、いちばんおいしい",[["一緒に座りたいな",2,"…空いてる席、一つある。私の隣"],["朝の熱いお茶はいいね",1,"うん。毎朝"],["コーヒーのほうが好きだな",0,"…わかりました"]]],
  ["お腹すいた。食べてくる",[["いっぱい食べてね",1,"うん"],["写真も撮って見せてね",2,"…（カオマンガイの写真が一枚届いた。文字はなし）"],["わかった",0,"…"]]]]},
 {id:"cb_mali",x:[
  ["マリ、一日二十通メッセージ送ってくる",[["返事してる？",1,"してる …一日、一通"],["マリは十年以上も待ってたんだよ",2,"…知ってる。増やす。二通に"],["多すぎない？",0,"…多くない"]]],
  ["マリ、すごく上手になった。マネージャーさんの教え方がいい",[["マリ本人ががんばったんだよ",2,"…同じこと言う。マリも、マネージャーさんのこと、そう言ってた"],["教えてるのはクルー・デーンだよ",1,"クルー・デーンも"],["褒めてくれてありがとう",0,"うん"]]],
  ["マリのこと、お願い",[["ちゃんと見てるよ",2,"…信じる"],["チャバーも自分で見においでよ",1,"…行く"],["マリはもう大人だよ",0,"…まだ、子ども"]]]]},
 {id:"cb_naka",x:[
  ["ナーガが、また契約書送ってきた",[["まだサインしないで。リンに見てもらおう",2,"…リンに送った。赤線、十二か所"],["お金は高い？",0,"…お金、どうでもいい"],["サインしたくないなら、しなくていいんだよ",1,"しない"]]],
  ["クルークさん、ずっと笑ってる …嫌い",[["ずっと笑ってる人がいちばん怖いよ",2,"…マネージャーさんも、同じこと思ってる"],["あの人、優しいと思うけど",0,"…違う"],["気をつけてね",1,"気をつけてる"]]],
  ["…マネージャーさんと話すと、眠れる",[["じゃあ毎晩連絡してよ",2,"…わかった"],["いい夢だね",1,"うん。おやすみ"],["もう寝なよ",0,"…"]]]]}];
CHAT.chaba=RG_CHAT.chaba;
/* v1.90 round 9: the Central Plains in full — Alicia's live stream on the first trip, Lopburi's monkeys, the draft Naka League contract (Rin's story) at Suphan, a richer visit, her post after the cup and Alicia's chats. */
RG_ARRIVE.central=(G,D)=>{const rin=rgInT(G,"rin"),me=G.F[(G.region.trip||{}).fid];G.region.alClip=1; /* v1.91.274 (Man): Mr. Krit's cut clip — she starts out set against Sirichai */
 const A=rgLine("alicia");return [
  {n:"nar",bg:"camp_hanuman",t:`いよいよ、${D.name}へ向かう途中、ジムの車はハヌマーン・ロッブリージムの前で止められた。リングライトと、自撮り棒のカメラが待っている。でも、配信はしていなかった`},
  A("pout","シリチャイジムですよね。ハヌマーンジムのアリシアです。降りなくていいですよ。長くは話しませんから"),
  {n:"npc",who:"クリット氏 個人マネージャー",img:"krit",t:"アリシアは、全国の女子ムエタイの顔なんですよ。あちらのマネージャーさんの発言は、聞き流せませんね"},
  A("pout","インタビューの動画、見ました。「女子選手が売れるのは顔のおかげだ」っていう言葉も"),
  A("angry","ずっとそう言われてきました。まさか、女子ムエタイのジムのマネージャーから聞くなんて",{choice:[
    {t:"「あの言葉には、続きがあるんだ」",fx:G2=>rgMeet(G2,"alicia",1),then:[A("pout","動画は嘘をつきません。口が動いてるのを見ましたから")]},
    {t:"「動画を見せてもらえる？」",fx:G2=>rgMeet(G2,"alicia",1),then:[{n:"nar",t:"動画は六秒。文の途中から始まり、言い終わる前に切れていた"},A("pout","六秒で十分です")]},
    {t:"反論せずに、最後まで聞く",fx:G2=>rgMeet(G2,"alicia",2),then:[A("pout","…少なくとも、最後まで聞いてくれましたね")]}]}),
  ...rgIf(rin,[{n:"rin",f:"pout",l:"casual",with:"alicia",t:"この動画は六秒です。インタビューは十四分ありました。私も同じ部屋にいたので、覚えています"},
    A("pout","…あなたはこのジムの人だから、そう言うに決まってます")]),
  A("angry","中部のすべての会場で、あなたのジムに勝ちます。女子ムエタイは売り物じゃないって、みんなに見せますから"),
  A("pout","…この県の王者は、前にうちのジムで練習してました。ストレートは得意ですけど、ローキックが苦手です。助けてるんじゃありませんよ。知らないせいで誰かが負けるのが、嫌なだけです"),
  {fx:G2=>{if(me)me.morale=Math.min(100,(me.morale||0)+3);}},
  {n:"nar",t:me?`${me.name}はアリシアの助言を覚えた · 士気 +3`:"みんながアリシアの助言を覚えた"},
  {n:"coach",t:"怒ってるのに、ちゃんと教えてくれる子だ …根は悪い子じゃない。誰かが間違ったことを吹き込んだんだろうな"}];};
RG_TRIPX.lopburi={bg:"lopburi_monkeys",steps:G=>{const top=rgTopGirl(G),fah=rgInT(G,"fah");return [
  {n:"nar",t:"その夕方、みんなでプラプラーンサームヨートに寄ってお土産を買った。車を降りる前に、猿の群れが十匹以上、屋根に飛び乗ってきた"},
  {n:"nar",t:"いちばん大きな猿がお土産のお菓子を袋ごとひったくり、電柱の上に座って、みんなの前で開けて食べ始めた"},
  fah?{n:"fah",f:"angry",l:"casual",t:"こらっ！それファーのお菓子！今すぐ下りてきなさい、柱から蹴り落とすから！"}:{n:"coach",t:"取り返そうとするな。仲間を五十匹呼ばれるぞ"},
  {n:"nar",t:"別の猿が、車の後ろに干してあったバンテージを取って、選手みたいに頭に巻き、みんなに向かってガードを構えた"},
  ...(fah?[{n:"fah",f:"surprised",l:"casual",t:"うちの新人より、いいガードだな"}]:[]),
  ...(top?[{n:top.id,f:"happy",l:"casual",t:"先に写真撮りましょう！この動画、絶対ジムのページに載せないと！"}]:[]),
  {n:"coach",t:"もういい… 来年、バンテージを返してもらいに来よう。あいつ、もうロッブリー王者になってるかもしれんな"},
  {fx:G2=>{for(const f of roadRiders(G2))f.morale=Math.min(100,(f.morale||0)+2);}},
  {n:"nar",t:"みんなお腹が痛くなるほど笑った · 全員の士気 +2 · バンテージが一組なくなった"}];}};
RG_TRIPX.suphan={bg:"hotel_room",steps:G=>{const rin=rgInT(G,"rin");return rin?[
  {n:"nar",t:"夜十時、部屋の扉がノックされた。アリシアが立っている。パーカーのフードをかぶり、手には分厚いファイル"},
  {n:"alicia",f:"sad",l:"casual",t:"夜遅くにすみません… リンを貸してもらえますか。一時間だけ"},
  {n:"alicia",f:"sad",l:"casual",with:"rin",t:"ナーガリーグの契約書の草案です。個人マネージャーはすごくいい話だから、今週中にサインしろって。契約書を読むの、得意ですよね？見てもらえませんか"},
  {n:"rin",f:"happy",l:"casual",t:"いいですよ。赤ペンと、コーヒーを一杯お願いします"},
  {n:"nar",t:"一時間は三時間になった。四十ページの紙がベッドいっぱいに広がり、リンは二十三か所に赤線を引いた"},
  {n:"rin",f:"sad",l:"casual",t:"第9条です。選手の映像とコンテンツの収入は、会社が七十パーセント、選手が三十パーセント。契約期間中ずっと、です"},
  {n:"rin",f:"sad",l:"casual",t:"第21条です。契約期間は十年、自動更新。解約するなら、過去三年分の収入と同じ額の違約金がかかります"},
  {n:"rin",f:"sad",l:"casual",t:"それから、14.3条… 緑の封筒と一字一句同じです。試合データ、映像、音声は、永遠に関連会社のものになります"},
  {n:"alicia",f:"sad",l:"casual",t:"…三十パーセント。十年。永遠に。私のマネージャーは「業界の標準」だって言ってました"},
  {n:"rin",f:"happy",l:"casual",t:"数字は読めます。でも、業界で本当にこんな契約をするのかどうかは、わかりません。あなたのほうが詳しいはずです"},
  {n:"alicia",f:"happy",l:"casual",t:"…こんな契約、誰もしませんよ。いいジムなら、選手に最低でも半分は渡します。それに、スポーツ選手の契約に「永遠に」なんて書く勇気のある人はいません"},
  {n:"nar",t:"アリシアはリンの手から赤ペンを取り、9条と21条と14.3条に、自分の手でもう一度丸をつけた",choice:[
    {t:"「二人が組めば、契約書を読ませたら国でいちばんだね」",fx:G2=>{add(G2,"rin","bond",2);rgMeet(G2,"alicia",1);},then:[{n:"rin",f:"flustered",l:"casual",t:"…そう結論するには、データが足りません。でも、反論はしないでおきます"}]},
    {t:"「アリシア、これからどうする？」",fx:G2=>{rgMeet(G2,"alicia",2);add(G2,"rin","bond",1);},then:[{n:"alicia",f:"happy",l:"casual",t:"この赤線がついたまま送り返します。それから… 新しい個人マネージャーを探さないといけないかもしれません"}]}]},
  {n:"alicia",f:"flustered",l:"casual",with:"rin",t:"リン… ありがとう。私、こんなに頭のいい友だち、初めてです。まわりの人が頭を使うのは、再生数のことだけでしたから"},
  {n:"rin",f:"flustered",l:"casual",t:"友だち… 記録しました"},
  {fx:G2=>{add(G2,"rin","bond",2);const r=G2.F.rin;if(r)r.morale=Math.min(100,(r.morale||0)+5);rgMeet(G2,"alicia",2);G2.flags.rinAlicia=1;}},
  {n:"nar",t:"リン 士気 +5 · リンとアリシアが友だちになった"}]
 :[{n:"nar",t:"夜十時、アリシアが部屋の扉をノックした。手には分厚い契約書のファイル"},
  {n:"alicia",f:"sad",l:"casual",t:"ナーガリーグの契約書です。個人マネージャーに、今週中にサインしろって言われて …14.3条を読み上げてもらえませんか。自分で読んだら、手が震えてしまって"},
  {n:"nar",t:"マネージャーはゆっくりと声に出して読んだ。緑の封筒と、一字一句同じ文章だった。アリシアは静かにファイルを閉じた"},
  {n:"alicia",f:"happy",l:"casual",t:"…ありがとうございます。どうすればいいか、わかりました"},
  {fx:G2=>rgMeet(G2,"alicia",2)}];}};
RG_POST.central="通知：アリシア（@alicia.hanuman）の新しい投稿\n\n「中部王座決定戦を応援してくれて、ありがとうございます。トロフィーはシリチャイジムへ行きました。パンチの一発一発まで、受け取るのにふさわしい人たちです。\n\n私が新しいリーグと契約したという噂がありますが、ここではっきりお答えします。まだ誰とも契約していません。\n\nそして『永遠に』と書いてあるものには、サインしません」\n\n― 一時間で「いいね」48,000件\n\nそのあとに個人メッセージが一通：「投稿、見ましたよね …返事はしなくていいです。ほかの人より先に、見てほしかっただけ」";
RG_CHAT.alicia=[
 {id:"al_live",x:[
  ["昨日の配信、二万人が見てたのに、コメントの半分が「シリチャイのマネージャーはどこ」でした",[["仕事中だって伝えて",1,"…伝えました。がっかりのスタンプが止まりませんでした"],["じゃあ、次の配信に呼んでよ",2,"だめです！ …見てる人に、私たちが… だめだめ"],["コメントなんてほっときなよ",0,"ほっとけません。それが私の仕事なので"]]],
  ["スポンサーに、一日三時間カメラに笑ってくれって言われてます",[["疲れるよね。少し休んで",2,"…もっと笑ってじゃなくて、休んでって言ってくれたの、あなたが初めてです"],["笑顔、きれいだからね",1,"知ってます …でも、ありがとうございます"],["仕事は仕事だからね",0,"…そうですね。仕事は仕事です"]]],
  ["先に練習してきます。撮影の練習じゃなくて、本当の練習",[["しっかりね",1,"もちろんです"],["本当の練習の動画も見せてよ",2,"…誰も見たことない動画です。あなただけに送りますね"],["わかった",0,"じゃあね"]]]]},
 {id:"al_rin",x:[
  ["リンが私のパンチの分析表を送ってくれました。十七ページあります",[["リンはアリシアのことが好きなんだよ。じゃなきゃ、そこまでしない",2,"…本当ですか。じゃあ、十七ページ全部読みます"],["読めそう？",1,"二ページ読んで、残りはリンに電話で聞きました"],["多すぎない？",0,"リンは、それが短縮版だって言ってたよ"]]],
  ["リンを食べ放題に誘いました。お皿ごとにカロリーを数えてました",[["リンらしいね",1,"はい。それなのに、私よりたくさん食べてました"],["二人、気が合うんだね",2,"…再生数を気にしない友だちなんて、初めてです。気が楽ですね"],["それで、おいしかった？",0,"おいしかったです"]]],
  ["私が話したって、リンには言わないでくださいね",[["絶対言わないよ",1,"約束だよ"],["もう遅いよ。リンは何でも知ってる",2,"…そうですね。最初から計算してたんでしょうね"],["もう言っちゃった",0,"マネージャー！！"]]]]},
 {id:"al_hanuman",x:[
  ["ハヌマーンジムには、毎日猿がグローブを盗みに来ます。今日は両方持っていかれました",[["うちもロッブリーの猿にバンテージを盗まれたよ",2,"あはは、じゃあ今ごろ、あの猿たちでムエタイジムが開けますね"],["ジムの名前がハヌマーンだもんね",1,"…おもしろいです。声を出して笑っちゃいました"],["追い払わないの？",0,"追い払えません。ここの猿は、町の主ですから"]]],
  ["うちのジムの「ハヌマーン指輪の献上」、先生が、この十年で私がいちばんきれいだって",[["きれいだし、重いよね",2,"…「きれい」だけじゃなくて「重い」って言ってくれましたね。覚えておきます"],["先生、見る目があるね",1,"見る目がありますよね"],["きれいなだけじゃ勝てないよ",0,"…わかってます。念を押さなくていいです"]]],
  ["暇なとき、ハヌマーンジムにも来てください。案内しますから …ただの地元の人としてですよ",[["もちろん行く",2,"…スタッフには内緒にします。カメラが来ないように"],["ジムのみんなも連れていっていい？",1,"いいですよ。でも、猿は絶対、私よりあなたのほうを気に入りますね"],["空いてたらね",0,"…わかりました"]]]]},
 {id:"al_mgr",x:[
  ["個人マネージャーをクビにしました。ナーガリーグの契約にサインしろって言った人です",[["正しい決断だよ",2,"…すごく怖かったんです。でも、そう言ってもらえて楽になりました"],["じゃあ、これからの仕事は誰が見るの？",1,"今は自分でやってます。契約書はリンが見てくれます"],["勇気があるね",1,"ほらね！"]]],
  ["…シリチャイジムのマネージャーさんは、よそのジムの選手も見てくれるんですか。ただの冗談ですけど",[["アリシアなら、いつでも大歓迎だよ",2,"…冗談ですよ！誤解しないでください！ …でも、覚えておきます"],["うちは小さいジムだよ",1,"私に勝てる、小さなジムですよ"],["受けない",0,"…冗談で聞いただけです"]]],
  ["私が聞いたこと、忘れてくださいね！",[["もう忘れられないよ",2,"…じゃあ、覚えててもいいです"],["オーケー、忘れた",0,"…忘れるの、早いですね"],["忘れたけど、メモはした",1,"マネージャーさん！"]]]]},
 {id:"al_night",x:[
  ["今夜は配信しないで、一人で水辺の蛍を見てます",[["舟に乗った夜みたいだね",2,"…覚えててくれたんですね。覚えてるの、私だけかと思ってました"],["配信しない日もいいね",1,"はい。静かでいいです"],["蚊に気をつけて",1,"虫よけ、塗ってきました、あはは"]]],
  ["いつか誰も配信を見てくれなくなっても、あなたは見てくれますか",[["見るよ。たった一人の視聴者になっても",2,"…一人いてくれれば、十分です"],["見る人はいなくならないよ",1,"答えをよけましたね。でも、ありがとうございます"],["さあね",0,"…はっきり言いすぎでは"]]],
  ["もう寝ます。スタンプで返事しないでくださいね。返さなくてすみますから",[["（スタンプを送る）",1,"…返しましたよ。満足ですか（ハートのスタンプ）"],["いい夢だね",2,"…おやすみなさい、マネージャーさん"],["わかった",0,"おやすみ"]]]]}];
CHAT.alicia=RG_CHAT.alicia;
/* v1.91.135 (Man): chats that only open once she has moved into the camp; the old problem chats close once that problem is behind her */
{const J=G=>!!(G.region&&G.region.joined),inJ=c=>G=>!!(J(G)&&G.region.joined[c]),notJ=c=>G=>!inJ(c)(G),L=c=>G=>!!(inJ(c)(G)&&G.region.lov&&G.region.lov[c]!=null);
for(const [c,id] of [["baibua","bb_vector"],["chaba","cb_naka"],["alicia","al_mgr"]]){const t=(RG_CHAT[c]||[]).find(x=>x.id===id);if(t)t.when=notJ(c);}
{const t=RG_CHAT.alicia.find(x=>x.id==="al_mgr");if(t){const w=t.when;t.when=G=>w(G)&&rgKritOut(G);}} /* v1.91.275: "I fired my manager" only once she has */
const ADD={
 baibua:[
  {id:"bb_j_room",when:inJ("baibua"),x:[
   ["ジムの私の部屋、ドイ・ステープのほうを向いてます。毎朝起きると、山の上のお寺が見えるんです",[["あの部屋、わざわざ選んだんだよ",2,"…本当ですか。偶然かと思ってました"],["気に入った？",1,"はい。もう一つの家みたいです"],["カーテンをつけてあげるね",1,"いいんです。朝の光が好きなので"]]],
   ["カティさんが、朝五時に部屋をノックして、走りに行こうって",[["一緒に走っておいで。仲良くなれるよ",2,"はい。カティさんと走るの、楽しいです。でも、すごく速くて"],["五時は早すぎない？",1,"実家では毎日、四時半起きでした、ふふ"],["カティに手加減するように言っておくよ",0,"大丈夫です。嫌じゃないですから"]]],
   ["ありがとうございます。ターサオまで迎えに来てくれて",[["何度でも迎えに行くよ",2,"…そんなことばかり言ってると、私、照れて練習できなくなりますよ"],["シリチャイジムへようこそ",1,"はい！ジムの自慢になれるように、がんばります"],["お礼なんていいよ",1,"お礼を言うのはこっちだよ"]]]]},
  {id:"bb_j_spa",when:inJ("baibua"),x:[
   ["母がスパの写真を送ってくれました。どの部屋もお客さんでいっぱいです",[["バイブアが守ったからだよ",2,"マネージャーさんとジムのみんなが、助けてくれたからです。一人じゃできませんでした"],["お母さん、よかったね",1,"母が、マネージャーさんにお礼を伝えてって"],["休みの日に、マッサージしてもらいに行こうかな",2,"いつでも来てください。私が揉みますね。お代はいりません"]]],
   ["もう誰も嫌がらせに来ません。この一年で初めて、ぐっすり眠れました",[["もう休んでいい頃だよ",2,"…はい。ありがとうございます"],["また誰か来たら、教えてね",2,"いちばんにマネージャーさんに言いますね"],["ならいいわ",1,"またしても、うちの"]]],
   ["今夜は、私がみんなにカオソーイを作りますね",[["あの秘密のお店のカオソーイ？",2,"同じレシピです！お店のおばさんに教えてもらいました"],["玉ねぎ切るの手伝うよ",2,"はい！六時に台所へ来てくださいね"],["楽しみにしてる",1,"はい！"]]]]},
  {id:"bb_j_miss",when:L("baibua"),x:[
   ["マネージャーさんは隣の部屋なのに、ついメッセージを打っちゃいます",[["いつでも送って",2,"…はい。話すより、打つほうが好きなんです。赤い顔を見られなくてすむので"],["部屋の前で話してもいいよ",2,"嫌です！カティさんがそこに座ってるんです"],["同じ気持ちだよ",2,"…会いたいなんて言ってません。でも、当たりです"]]],
   ["明日、試合です。応援の言葉をください",[["蓮が咲いたら、勝つしかない",2,"ふふ、私の技の名前で応援してくれるんですか。効きますね"],["楽しんできて。けがしないようにね",2,"はい。五体満足で帰ってきますね"],["がんばれ！",1,"はい！"]]],
   ["おやすみなさい… ブアは、もう寝ます",[["おやすみ、ブア",2,"…寝る前にそう呼ばれたら、眠れなくなります"],["明日の朝、また会おう",1,"はい。練習場で"],["夢にも出てきてね",2,"だから、眠れなくなるって言ってるんです！"]]]]}],
 tabtim:[
  {id:"tt_j_camp",when:inJ("tabtim"),x:[
   ["マネージャーさん！母ちゃんの絹を、部屋いっぱいに貼ったよ。ジムでいちばんきれいな部屋！",[["見に行っていい？",2,"おいで！片づけたから …ほとんどね"],["プロイの部屋よりきれい？",2,"もちろん！プロイには内緒ね、あはは"],["貼りすぎないで。火事になるよ",0,"絹はそんなに燃えないよ！ …たぶん"]]],
   ["プロイがフックを教えてくれたよ。蹴りだけじゃだめだって",[["コラートの二人がジムを制覇したね",2,"そう！チーム・コラートだよ！"],["プロイの言うことは聞いたほうがいいよ",1,"聞いてるよ。ちょっと怖いけど"],["でも、タプティムは蹴りだけでも強いよ",1,"だよね！あたしもそう思う、あはは"]]],
   ["このジム、思ってたよりずっと楽しいよ。ありがとね",[["タプティムが来てくれてうれしいよ",2,"あたしも、来てよかった！ほんとに楽しい"],["ジムがすごくにぎやかになったよ",1,"あはは、あたしが来たんだもん！"],["まだ何にもしてないよ",1,"いっぱいしてくれてるよ。自分で気づいてないだけ"]]]]},
  {id:"tt_j_nil",when:inJ("tabtim"),x:[
   ["ニン兄ちゃんがスタンプ一個くれた！一個だよ、マネージャーさん！",[["最初の一歩だね",2,"うん！茶トラ猫のスタンプ… あたしの名前が茶トラ猫だって、覚えててくれたんだ"],["返事しなよ",2,"返した！スタンプ十個、あはは"],["ただのスタンプでしょ",0,"わかってないなあ！ニン兄ちゃんにしては、ものすごく多いんだよ"]]],
   ["ペット兄ちゃんが、休みの日にジムへ遊びに来ていいかって",[["おいでおいで、大歓迎だよ",2,"やった！伝えとくね。ジムの前のソムタム屋に連れてくんだ"],["一緒に練習もしようって伝えて",2,"うわあ、ペット兄ちゃん、絶対喜ぶよ"],["先にカティに聞いて",0,"なんでカティに聞くの、あはは。いいけど"]]],
   ["いつか、三人の兄妹で、また同じリングに立ちたいな",[["その日は、きっと来るよ",2,"…ありがとね。マネージャーさんを信じる"],["リングの横で絶対応援するよ",2,"最前列に座ってね！"],["まず、ニン兄ちゃんがナーガリーグを抜けないとね",1,"うん… わかってる。でも、待てるよ"]]]]},
  {id:"tt_j_love",when:L("tabtim"),x:[
   ["マネージャーさん！昨日の配信で、恋人はいるのかって聞かれてたから、あたしが答えといた！",[["何て答えたの？",2,"いますって！恋人は蹴りがすっごく上手って、あはは。あたしのことだけど"],["変なこと答えないでよ",1,"いるって答えただけ！ …あと、満面の笑みで"],["タプティムらしいね",2,"あたしだもん！"]]],
   ["今夜は満月だよ。ジムの前で一緒に見ない？",[["今すぐ行くよ",2,"早く！マンゴーもち米も持ってきたよ"],["仕事が終わってからね",1,"いいよ、待ってる。でも、早くしてね"],["もう眠い",0,"だめ！お月さまは待ってくれないよ！"]]],
   ["おやすみ… ほかの人の夢なんて見ないでよ",[["茶トラ猫の夢だけ見るよ",2,"あはは、よろしい！おやすみ"],["おどさないでよ",1,"おどしてないよ！注意してるだけ、あはは"],["おやすみ",1,"おやすみ！"]]]]}],
 alicia:[
  {id:"al_j_camp",when:inJ("alicia"),x:[
   ["Morning. 私の部屋、エアコンはないけど窓があります… 大丈夫。I'll live.",[["エアコンをつけるよ",1,"No no. 一度、本物の選手みたいに暮らしてみたいんです"],["その窓からの日の出、きれいだよ",2,"…本当でした。今朝、起きて見ました。こんなの、久しぶりです"],["平気？",1,"I'm tougher than I look."]]],
   ["Rinが練習表を作ってくれました。グラフつきで。Who does that?",[["リンだからね",2,"Ha. Fair. でも、いい表ですよ。前のジムのよりいいです"],["リンの言うとおりにすればいいよ",1,"Already am. 韓国のトレーナーより厳しいです"],["文句言ってたって、リンには内緒にしておくよ",1,"My lips are sealed."]]],
   ["ここでは、誰も私に笑えって言いません。It's… weird. In a good way.",[["笑いたいときに笑えばいいよ",2,"…Thank you. ずっと、それが欲しかったんです"],["でも、笑うときれいだよ",1,"Don't push it. …ありがとうございます"],["ここは事務所じゃないからね",2,"Yeah. ここはムエタイジム。I love it."]]]]},
  {id:"al_j_song",when:inJ("alicia"),x:[
   ["歌が半節できました。誰かに書いてもらったんじゃなくて、自分で書いたんです",[["聴いてもいい？",2,"Not yet. できたら、最初に聴くのはあなたです。Promise."],["何の歌？",1,"逃げてきて、ムエタイ選手になった人の歌 …Too obvious?"],["すごいね",1,"Thanks. まだ聴いてないのに、はは"]]],
   ["レコード会社から電話が来ました。戻りたいなら、コンサートの仕事があるって",[["戻りたいの？",2,"…今じゃないです。今は、このシーズンを最後まで戦いたい"],["両方できるよ",2,"Boxing and music. Why not both? メイベルと同じこと言いますね、はは"],["ジムにいてよ",1,"I'm staying. Don't worry."]]],
   ["ファンが、モンコンをつけた私の写真を送ってくれるようになりました。もうコンサートの写真じゃないんです",[["本物のファンは、どこへでもついてくるよ",2,"…Yeah. あの人たちは、ずっとそばにいてくれます。私、恵まれてますね"],["モンコン、よく似合ってるよ",2,"I know, right? あはは"],["ならいいわ",1,"Mm."]]]]},
  {id:"al_j_love",when:L("alicia"),x:[
   ["夜遅くにすみません。眠れなくて。あなたと話したかっただけです",[["いつでも話せるよ",2,"…That's dangerous. 毎晩連絡しちゃいますよ"],["何かあったの？",2,"Nothing's wrong. That's the weird part. 何もかも、よすぎるんです"],["明日は朝練だよ",0,"Fine, fine. Good night, coach."]]],
   ["歌ができました。題は、このジムの名前です。Don't laugh.",[["笑わないよ。じーんときてる",2,"…Okay. 今夜、一人だけに歌いますね"],["ジムのみんなに歌ってよ",1,"Maybe later. 最初は、あなたじゃないとだめです"],["ジムの名前って、歌の題になるんだ",1,"I can do anything. 知ってるでしょう"]]],
   ["Good night. …知ってますか。誰も見てないときにそばにいてくれる人が、いちばん大事な人なんですよ",[["ずっとここにいるよ",2,"I know. That's why it's you."],["おやすみ、アリシア",1,"Good night."],["配信を見てる三十万人も数に入れてよ",0,"Ha. 入りません"]]]]}],
 chaba:[
  {id:"cb_j_camp",when:inJ("chaba"),x:[
   ["部屋、マリの隣。マリ、一晩中しゃべる",[["すごく仲良しだね",2,"…うん。子どもの頃から。嫌じゃない。眠いだけ"],["部屋を替える？",0,"いい。替えない"],["少なくとも、寂しくないね",2,"…ほんと。寂しくない"]]],
   ["海はない。でも、ピン川で、がまんできる",[["休みの日に、川を見に連れていくよ",2,"…行く"],["海が恋しい？",2,"毎日。でも、大丈夫"],["チェンマイは寒いでしょ",1,"寒い。三枚着てる"]]],
   ["ありがと。来させてくれて",[["ようこそ、チャバー",2,"…うん"],["ジムのみんなが喜んでるよ",2,"私が着いたとき、マリ、泣いた …私も、もう少しで"],["お礼なんていいよ",1,"お礼、言う"]]]]},
  {id:"cb_j_bro",when:inJ("chaba"),x:[
   ["兄さんから写真。舟に乗れるようになった。脚、震えてない",[["お兄さん、よかったね",2,"…私も、うれしい。ちょっと泣いた。誰にも言わないで"],["お兄さんもジムに呼んでよ",2,"潮が引いたら来るって …うれしい"],["チャバーがすごく助けになったんだよ",1,"私じゃない。兄さんが、自分でやった"]]],
   ["もう、うちの舟を追ってくる人、いない。港、静か",[["チャバーが戦ったからだよ",2,"…一人で戦わなかったから"],["また誰か来たら、教えてね",2,"言う"],["ならいいわ",1,"うん"]]],
   ["新しい結び方、できるようになった。教える？",[["教えて",2,"練習場に来て。縄も持って"],["何の結び方？",1,"ほどけない結び方。嵐が来ても、ほどけない"],["また今度ね",0,"…うん"]]]]},
  {id:"cb_j_love",when:L("chaba"),x:[
   ["もう寝た？",[["まだ。チャバーの連絡を待ってた",2,"…待ってなくていいのに …待ってたの？"],["もう寝るところ",1,"うん。寝て"],["どうして？",1,"なんでもない。聞いただけ"]]],
   ["今日、練習、疲れた。でも、顔見たら、なおった",[["そんなことも言うんだね",2,"…もう消せない。忘れて"],["毎日会えるよ",2,"毎日、なおる"],["休んでおいで",1,"うん"]]],
   ["おやすみ。私の人",[["おやすみ、チャバー",2,"…いい試合"],["「私の人」なんだ？",2,"うん。もう結んだ。ほどけない"],["おやすみ",1,"うん"]]]]}]};
for(const c in ADD){RG_CHAT[c]=RG_CHAT[c]||[];for(const t of ADD[c])if(!RG_CHAT[c].some(x=>x.id===t.id))RG_CHAT[c].push(t);if(typeof CHAT!=="undefined")CHAT[c]=RG_CHAT[c];}}

/* ---------- v1.90 limit break: a fighter with every stat at 20 (Lv.20+) leaves camp for two weeks of training and comes back with a ceiling of 25 ---------- */
const LB_CAP=25;
const lbFull=f=>!!f&&ATTRS.every(([k])=>f.a[k]>=19.95);
const LB_COST=150000; /* v1.91.26 (Man): limit-break training should cost a lot */
function lbBlock(G,f){if(!G.region)return "四地方王座戦の物語は、まだ公開されていません";if(stCap(f)>=LB_CAP)return "もう限界突破ずみ";if(!lbFull(f))return "能力値がすべて20必要";
  if((f.lvl||1)<20)return "Lv.20以上が必要";if(isAway(G,f.id))return "まだジムにいない";if(f.injury)return "先にけがを治そう";
  if(G.bookings.some(b=>(b.a===f.id||b.b===f.id)&&b.week>=G.week&&b.week<=G.week+2))return "2週間以内に試合あり。先に取り消すか、戦い終えて";
  const T=G.region.trip;if(T&&T.abs!=null&&T.abs-absWeek(G)<=2)return "2週間以内にジム全員の遠征あり";if(G.cash<LB_COST)return `お金が足りない · 必要：${fmt(LB_COST)}`;return "";}
function lbCardHTML(f){if(!G.region||f.camp!=="player")return "";
  if(isAway(G,f.id)&&f.lbTrip)return `<div class="lbcard"><h4>✦ 修行中</h4><p class="meta">${esc(f.name)}が戻るまで、あと${awayLeft(G,f.id)}週 · 練習も試合もなし</p></div>`;
  if(stCap(f)>=LB_CAP||!lbFull(f))return "";const why=lbBlock(G,f);
  return `<div class="lbcard"><h4>✦ 限界突破</h4><p class="meta">能力値がすべて20になりました · ジムの外で2週間修行すると（練習も試合もなし）、能力値の上限が上がります：${LB_CAP}</p>
    <p class="meta">先生への謝礼、宿、食事、交通費、合計 <b class="goldt">${fmt(LB_COST)}</b></p>
    <p class="meta">20を超えた分は、いつもよりゆっくり伸びます。長い練習が必要です</p>${why?`<p class="meta redt">${why}</p>`:""}<button class="btn primary" data-act="lbgo" data-v="${f.id}" ${why?"disabled":""}>修行に出す ▸</button></div>`;}
const LB_GO={
 kati:[{n:"coach",t:"カティ、能力は全部いっぱいになった。このままジムで練習しても、保つだけだ"},{n:"coach",t:"オムコイの山のお寺に、知り合いのルアンターがおる。若い頃、チャイじいさんと試合をした人だ。そこで二週間、世話になってこい"},
  {n:"kati",f:"sad",t:"二週間… そんなに長くジムを離れたこと、一度もありません"}],
 mali:[{n:"coach",t:"マリ、能力は全部いっぱいになった。チャイヤーに、今も昔ながらの三歩足さばきを教えとる老師範がおる"},{n:"mali",f:"happy",t:"チャイヤーに帰るんですか～おばあちゃん、絶対喜びます。でも、みんなに会えなくて寂しくなりますね！"}],
 rin:[{n:"coach",t:"リン、おまえの数字はもう天井だ。同じ練習をしても、これ以上は上がらん"},{n:"rin",f:"happy",t:"わかっています。もう計画してあります。バンコクで二週間。十九歳のとき、KOされたジムです"},
  {n:"rin",f:"sad",t:"もう一度、同じリングに上がります …まだ解いていない、たった一つの変数ですから"}],
 ploy:[{n:"coach",t:"プロイ、能力は全部いっぱいになった。二週間、コラートに帰るか。お父さんには電話で話しておいた"},{n:"ploy",f:"sad",t:"帰りたいわけじゃないよ …でも、お父さんが毎週電話してきて、まだ山を走って登れるのかって聞くから"}],
 fah:[{n:"coach",t:"ファー、能力は全部いっぱいになった。二週間、どこか修行に行きたいところはあるか"},{n:"fah",f:"happy",t:"ドイ・インタノン！ファー、毎朝頂上まで走るから。絶対、誰も追いつけない！"}]};
const LB_BACK={
 kati:[{n:"nar",t:"二週間後の夜明け前、カティがジムへ歩いて帰ってきた。日に焼けて、手には古びた白い布を巻いている"},{n:"kati",f:"happy",t:"ルアンターに、一日百回、山の上まで水を運ばされました。サンドバッグは一日も打たなかったです"},
  {n:"kati",f:"sad",t:"最後の日に言われました。チャイじいさんは、教え残したんじゃない。最後の技は、私が自分で見つけるように取っておいたんだって"},{n:"coach",t:"それで、見つかったか"},{n:"kati",f:"happy",t:"まだです。でも、それが二十のところにはないってことは、わかりました"}],
 mali:[{n:"nar",t:"マリが大きな発泡スチロールの箱と帰ってきた。おばあちゃんが、みんなの分のカノムジーンとゲーン・タイプラーを作ってくれたのだ"},{n:"mali",f:"happy",t:"老師範に、毎日田んぼのあぜ道で三歩足さばきをさせられました。最後の日は、一回も泥に落ちなかったんですよ～"},
  {n:"mali",f:"happy",t:"今はもう、考えなくても相手に近づけます。足が勝手に行くんです！"}],
 rin:[{n:"nar",t:"リンは新しいノートを持って帰ってきた。どのページも真っ白だ"},{n:"rin",f:"happy",t:"同じリングに上がりました。今回は何も数えませんでした。ただ、戦いました"},
  {n:"rin",f:"flustered",t:"実験結果：恐怖は約九十パーセント減少 …残りの十パーセントは、自分への戒めに取っておきます"}],
 ploy:[{n:"nar",t:"プロイは新しいランニングシューズで帰ってきた。前のは、山で履きつぶした"},{n:"ploy",f:"happy",t:"お父さんが毎日、山登りのタイムを計ってた。最後の日、お父さんが若い頃に作った記録を破ったよ"},
  {n:"ploy",f:"flustered",t:"褒めてはくれなかったけどね …ただ、板から自分の名前を消して、私の名前を書いてくれた"}],
 fah:[{n:"nar",t:"ファーは山のコーヒーを十袋持って帰ってきた"},{n:"fah",f:"happy",t:"頂上まで十四回も走った！最後の一回は、一人で日の出を見たの"},
  {n:"fah",f:"flustered",t:"…それで、ジムがすごく恋しくなった。誰にも言わないでよ"},{n:"fah",f:"happy",t:"このコーヒー、みんなへのお土産！あんた、代金払ってよね！"}]};
const lbGo=(f)=>LB_GO[f.id]||[{n:"coach",t:`${f.name}、能力は全部いっぱいになった。ワシの知り合いの老師範のところへ、二週間修行に出そう`}];
const lbBack=(f)=>LB_BACK[f.id]||[{n:"nar",t:`${f.name}が二週間の修行から帰ってきた。目つきが前より落ち着いている`},{n:"coach",t:"話さんでいい。歩き方を見ればわかる"}];
function lbStart(G,id){const f=G.F[id];if(!f||lbBlock(G,f))return;const who=LB_GO[id]?id:"coach";
  playScene([...lbGo(f).map(x=>({l:"casual",...x})),{n:"nar",t:`修行へ：${f.name}を2週間の修行に出しますか？`,choice:[
    {t:`行っておいで。ジムは待ってるよ (${fmt(LB_COST)})`,fx:G2=>{if(G2.cash<LB_COST)return;G2.cash-=LB_COST;sendAway(G2,id,2,"train");G2.F[id].lbTrip=1;G2.log.push(`${f.name}がジムの外へ2週間の修行に出発 · 支払い ${fmt(LB_COST)}`);},then:[{n:who==="coach"?"coach":id,f:"happy",l:"casual",t:"じゃあ、二週間後にまた！"}]},
    {t:"まだいい",then:[{n:"coach",t:"わかった。急がんでいい。準備ができたら言え"}]}]}],()=>{save();render();},{bg:"camp",look:"casual"});}
/* weekly: the homecoming, else the first time someone hits the ceiling Kru Daeng points it out */
function lbWeek(G,done){const R=roster(G).concat(Object.values(G.F).filter(f=>f.lbTrip&&f.camp==="player"&&!roster(G).includes(f)));
  const back=R.find(f=>f.lbTrip&&!isAway(G,f.id));
  if(back){playScene([...lbBack(back).map(x=>({l:"casual",...x})),{fx:G2=>{const f=G2.F[back.id];f.cap=LB_CAP;f.potential=Math.max(f.potential||14,LB_CAP);f.lbTrip=0;f.awayBack=true;
      for(const [k] of ATTRS)f.a[k]=Math.min(LB_CAP,f.a[k]+.2);f.morale=Math.min(100,(f.morale||0)+10);G2.log.push(`${f.name} 限界突破 · 能力値の上限 20 → ${LB_CAP}`);}},
    {n:"nar",t:`${back.name}が限界突破 · 能力値の上限 20 → ${LB_CAP} · すべての能力 +0.2 · 士気 +10`}],()=>{save();done();},{bg:"camp",look:"casual"});return true;}
  const ready=roster(G).find(f=>!f.lbNote&&stCap(f)<LB_CAP&&lbFull(f)&&(f.lvl||1)>=20);
  if(ready){ready.lbNote=1;playScene([{n:"coach",t:`マネージャー ${ready.name}は、もうどんなに練習しても能力が上がらん。全部20でいっぱいだ`},{n:"coach",t:"一つ、手がある。能力のページを見てみろ"},
    {n:"nar",t:"解放：限界突破 · 選手のページ › 能力 で見られます"}],()=>{save();done();},{bg:"camp",look:"casual"});return true;}
  return false;}
/* ---------- v1.90 round 10: the Naka League team (names locked 18 Nov 2026 — see project doc claude/naka-league-team.md) ----------
   "Naka" is the family name of Krerk and Ladda only; the four team members are hired fighters from other disciplines.
   shape = stat offsets from the fitted level · grap/sub = takedown / submission game (0–20) · nlsk = the three skills the AI fires
   spl = special sheets (code effects if none) · td:1 = the throw sheet that plays on a takedown */
const NL={
 nia:{name:"ナイア・オカフォー",nick:"黒い太鼓のリズム",art:"ボクシング",col:"#3a7bd5",sprite:"nl_nia",sty:"pressure",
  shape:{punch:3,kick:-6,knee:-5,elbow:-5,clinch:-4,guard:2,foot:3,counter:3,speed:2,iq:1},grap:0,sub:0,pfx:{dmg:{punch:.12},ctr:.04,evade:.02},
  nlsk:[{id:"nl_peek",name:"ピーカブー",k:"def"},{id:"nl_liver",name:"レバーショット",k:"atk",w:"punch"},{id:"nl_dempsey",name:"デンプシー・ロール",k:"atk",w:"punch"}],
  spl:[{img:"nl_nia_special",w:"punch",def:"デンプシー・ロール",npc:1,p:.5}],tip:"パンチが速く、カウンターも得意。でも、蹴りやヒザを受けたことがない"},
 varya:{name:"ワーリャ・ソコロワ",nick:"赤い熊",art:"サンボ + MMA",col:"#d43a3a",sprite:"nl_varya",sty:"inside",
  shape:{clinch:3,power:3,dur:2,stamina:1,kick:-3,foot:-2,speed:-1},grap:18,sub:15,tdName:["ダブルレッグ","腰投げ","スープレックス"],tdSty:["leg","hip","suplex"],subName:["ヒールフック","膝十字固め"],pfx:{gnp:.25},
  nlsk:[{id:"nl_double",name:"ダブルレッグ",k:"td"},{id:"nl_suplex",name:"スープレックス",k:"td"},{id:"nl_heelhook",name:"ヒールフック",k:"sub"}],
  spl:[{code:"suplex",def:"スープレックス",td:1}] /* v1.91.67 (Man): her signature throw is the suplex — code-animated from her own frames until a drawn suplex sheet arrives (the double-leg sheet nl_varya_special stays in the files) */,tip:"投げと足関節が強い · 地面に引き込まれると、止まらず殴ってくる"},
 meili:{name:"メイリー・セータン",nick:"ヤワラートの龍",art:"カンフー",col:"#e0662a",sprite:"nl_meili",sty:"footwork",
  shape:{kick:4,speed:3,foot:2,punch:1,clinch:-4,knee:-3,dur:-2},grap:0,sub:0,pfx:{dmg:{kick:.12},evade:.02},
  nlsk:[{id:"nl_shadowless",name:"無影脚",k:"atk",w:"kick"},{id:"nl_inch",name:"寸勁",k:"atk",w:"punch"},{id:"nl_crane",name:"鶴の型",k:"def"}],
  spl:[{img:"nl_meili_kick",w:"kick",def:"無影脚",npc:1,p:.5},{img:"nl_meili_special",w:"punch",def:"寸勁",npc:1,p:.5}],tip:"蹴りが速くて遠い · 懐に入られると、力が半分になる"},
 rosa:{name:"Corazón Rosa",nick:"ピンクの心",art:"ルチャリブレ",col:"#ea5aa0",sprite:"nl_rosa",sty:"power",
  shape:{clinch:3,stamina:3,dur:3,power:1,guard:-2,counter:-2,iq:-1},grap:15,sub:10,tdName:["ウラカン・ラナ","DDT"],tdSty:["rana","ddt"],subName:["ラ・ミスティカ"],pfx:{regen:.05,dmg:{elbow:.08}},
  nlsk:[{id:"nl_hurricanrana",name:"ウラカン・ラナ",k:"td"},{id:"nl_mistica",name:"ラ・ミスティカ",k:"sub"},{id:"nl_moonsault",name:"ムーンサルト",k:"atk",w:"elbow"}],
  spl:[{img:"nl_rosa_special",def:"ウラカン・ラナ",td:1}],tip:"とても頑丈でタフ。客に見せる投げ技が好き · ガードがよく開く"},
 /* boss: three forms, one per round (Man 18 Nov 2026) — 1 hood: heavy · 2 hood off: fast and sharp · 3 blood mode: the Naka family's sports medicine,
    she punches herself to boil the blood — red skin, red eyes, furious, very fast */
 ladda:{name:"ラダ",nick:"緑の毒蛇",art:"MMA + 現代ムエタイ",col:"#3ddc84",sprite:"nl_ladda_hood",phR:[1,1,2,2,3]/* v1.91.9 (Man): 5 rounds — hood 1–2 · no hood 3–4 · blood mode 5 */,hpX:45,hurt:{def:.4,ev:.1,sta:.5,rec:1.1,rnd:14},venom:{max:4,hp:.22,sta:.5,prey:.06}/* v1.91.284 (Man): plays with her prey — dodges more while the venom does the work */ /* v1.91.279 (Man): repeats the weak spot — poison-like drain */,
  shape:{elbow:2,knee:1,clinch:2,iq:2,comp:2},grap:16,sub:16,tdName:["足刈り","足刈りで倒す"],tdSty:["leg","leg"],subName:["獲物締め","正面からの獲物締め"],pfx:{dmg:{elbow:.1},gnp:.15},
  nlsk:[{id:"nl_ld_double",name:"足刈り (Snake Dive)",k:"td"},{id:"nl_ld_superman",name:"毒蛇の一噛み (Viper Strike)",k:"atk",w:"punch"},{id:"nl_ld_rnc",name:"獲物締め (Constrictor)",k:"sub"}],
  phases:[{n:1,fst:"power",sprite:"nl_ladda_hood",dmg:1.18,hit:-.01,ini:-1,say:"とぐろの構え ― ラダがフードを顔の半分まで下ろし、じっと動かない… 出るパンチが全部、ハンマーのように重い"},
   {n:2,fst:"read",fall:"footwork",sprite:"nl_ladda",dmg:1,hit:.05,ini:3,ev:.04,say:"フード全開 ― ラダがフードを脱ぎ捨てた。長い緑の髪が広がり、左右で色の違う目が光る。一瞬で速さが変わった！"},
   {n:3,fst:"pressure",lvUp:1,sprite:"nl_ladda_blood",dmg:1.3,hit:.08,ini:4,ev:.03,self:5,blood:1,say:"ラダが自分の顔を二発殴った ― ナーガの医術が血を呼び覚ます！緑とピンクの湯気が体から噴き出し、ピンクの片目だけが光る。彼女は笑い出した… Blood Venom！"}],
  spl:[{img:"nl_ladda_sp_superman",w:"punch",def:"毒蛇の一噛み",npc:1,p:.55,ph:1},{img:"nl_ladda_sp_headkick",w:"kick",def:"毒牙",npc:1,p:.55,ph:1},
   {img:"nl_ladda_sp_hoodnagapunch",w:"punch",def:"ナーガの牙 (Naga Fang)",npc:1,p:.9,ph:1,prey:1},{img:"nl_ladda_sp_hoodnagakick",w:"kick",def:"Naga Slash · ナーガの尾打ち",npc:1,p:.9,ph:1,prey:1},
   {img:"nl_ladda_sp_nagapunch",w:"punch",def:"ナーガの牙 (Naga Fang)",npc:1,p:.9,ph:2,prey:1},{img:"nl_ladda_sp_nagakick",w:"kick",def:"Naga Slash · ナーガの尾打ち",npc:1,p:.9,ph:2,prey:1}, /* v1.91.286 (Man's Phaya Naga art): once the venom is full she finishes the play with a naga strike */
   {img:"nl_ladda_sp_spinkick",w:"kick",def:"蛇の尾の一振り",npc:1,p:.55,ph:2},{img:"nl_ladda_sp_backfist",w:"punch",def:"蛇の尾の一払い",npc:1,p:.55,ph:2},
   {img:"nl_ladda_sp_bloodfist",w:"punch",def:"毒のパンチ (Toxin Fist)",npc:1,p:.6,ph:3},{img:"nl_ladda_sp_bloodkick",w:"kick",def:"噴き上がる毒 (Venom Rise)",npc:1,p:.6,ph:3},{img:"nl_ladda_sp_bloodslam",def:"ナーガの骨締め (Naga Coil)",td:1,ph:3},{img:"nl_ladda_sp_awaken",def:"ナーガの道",awaken:1,ph:3}],
  tip:"試合中に姿を変える · 第1〜2R とぐろの構え（フードをかぶり、重い） · 第3〜4R フード全開（フードを脱ぎ、とても速い） · 第5R Blood Venom · 同じところを何度も打って相手に毒を回し、離れて効くのを待つ"}};
const NL_ORDER=["nia","varya","meili","rosa","ladda"];
/* build (or refresh) a team member sized against `me`: she wins about `p` of 5-round bouts, never above the ceiling `ceil` */
/* v1.91.78 (Man): the Naka team and the regional champions talk in their own voice after a bout, not the generic NPC lines */
if(typeof POST_BUBBLE!=="undefined")Object.assign(POST_BUBBLE,{
 nl_nia:{win:["太鼓の曲、まだ終わってないんだけど","リズムが私より半拍遅かったね、{foe}","リズムの聴き方、練習しておいで"],lose:["…私の太鼓がずれた。一回ずれれば、負けるには十分","私のリズム、読まれた… やるね","次は曲を変えるよ"]},
 nl_varya:{win:["地面の上に、ムエタイはない","思ったより早くタップしたね、{foe}","熊は、一度つかんだものを放さない"],lose:["…地面に来なかった。賢い","足、データより強かった","次は第一ラウンドから捕まえる"]},
 nl_meili:{win:["私の足、見えた？… 見えなかったみたいだね","一寸あれば、十分","ヤワラートに帰って、ご飯食べない？おごるよ"],lose:["…速いだけじゃだめか","師匠に長々と小言を言われそう","私の足を受けきるなんて、いい度胸だね"]},
 nl_rosa:{win:["¡Olé! この倉庫でいちばんきれいな倒れ方だったよ","ピンクの心は、鳴りやまない！","悲しまないで。自分に拍手してあげて！"],lose:["¡Ay! …負けても、お辞儀はきれいにね","マスクはまだあるけど、心は降参だよ","私の代わりに、お客さんを叫ばせたね。¡Bravo!"]},
 nl_ladda:{win:["はは… もう終わり？","血の色、きれいだね","ダニに噛まれたほうが、まだ痛いよぉ","次。ほかに誰がいる？","これが、四地方の王者にパパの誘いを断らせたジム？… かわいいね","まだ遊んでもいないのに","データより、ちょっと弱いね"],lose:["はは… 痛いなあ。楽しい","データが…足りなかった。あはは、いいね","次は、もっと長く遊んであげるね"]} /* v1.91.293: her cheerful-psycho voice */,
 baibua:{win:["下がらないでくれて、ありがとうございます、{foe}","ターサオのヒジは、まだ切れますよ","また来てくださいね"],lose:["…帰って、また練習し直さないと","本当に強くなりましたね","大丈夫です。父も、わかってくれます"]},
 tabtim:{win:["すごいね！でも、まだあなたの番じゃないよ","負けたからって泣かないで。あたしも負けたことあるよ","ソムタム食べに行かない？おごるよ"],lose:["いたた！痛いけど、楽しかった","負けは負け。ほんとに強いね","次は絶対お返しするからね"]},
 alicia:{win:["カメラ、もう止めていいですよ。終わりました","顔で勝ったんじゃありませんからね","本気で戦ってくれて、ありがとうございます"],lose:["…カメラを止めて。五分だけください","カメラのこと、全然気にしてないんですね。いいと思います","次は、もう負けません"]},
 chaba:{win:["…あと少しだったのに","立てるなら、立って","もっと練習"],lose:["…痛い。いい","止まらないね。波みたい","…次"]}});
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
 {n:"nar",bg:"camp",t:"金色の招待状がジムに届いた。クルーク氏が、マネージャーと二人きりで食事をしたいという。場所はナーガ・エナジービルの最上階のレストラン"},
 {n:"nar",bg:"krerk_dinner",show:[{id:"npc:krerk"}],t:"二十人が座れる長いテーブルに、皿は二組だけ。まわりのガラス窓から、バンコクの街が一望できる"},
 {n:"npc",who:"クルーク氏",t:(R.cups||[]).length>=2?"一つの大会でトロフィーを二つ。こんなに小さなジムを見るのは、久しぶりですよ":"チェンマイの小さなジムが、地方の頂点まで勝ち上がる。久しぶりに見ましたよ"},
 {n:"npc",who:"クルーク氏",t:"私も昔は戦っていました。代表チームでね。あの年、オリンピックの切符はもう手の中にあった"},
 {n:"npc",who:"クルーク氏",t:"出発の三週間前、チームのワゴン車が道の真ん中でスリップしました。膝は三つに割れ、医者には歩けるだけで幸運だと言われましたよ"},
 {n:"npc",who:"クルーク氏",t:"あの夜、私が失ったのは膝だけじゃない… でも、食卓でする話ではありませんね"},
 {n:"npc",who:"クルーク氏",t:"誰も悪くないんです。雨が降って、道が滑った… 運です。それだけのこと"},
 {n:"npc",who:"クルーク氏",t:"あの日から、自分に誓いました。もう二度と、運に選手の人生を決めさせない。金も、データも、科学も、全部この手で操るとね"},
 {n:"nar",t:"彼は緑と金のファイルを目の前に滑らせた。表紙には「提携契約」とある"},
 {n:"npc",who:"クルーク氏",t:`シリチャイジムと手を組みたいんです。${fmt(RG_DEAL_CASH)}を今日お渡しします。その代わり、おたくの選手の代理人として、すべてを任せてください。毎日の食事から、パンチ一発ごとのデータまで`},
 {n:"nar",t:"緑と金のファイルが、目の前に置かれている",choice:[
   {t:"受け取る",fx:G2=>{G2.region.c2="deal";G2.cash+=RG_DEAL_CASH;},then:[
     {n:"npc",who:"クルーク氏",t:"よいご決断です。シリチャイジムを、最高の形で面倒見ますよ"},
     rin?{n:"rin",f:"sad",l:"casual",t:"…サインの前に契約書を読ませてください。せめて、私たちが何を売ったのかは知っておきたいので"}:{n:"coach",t:"こんな大金をただでくれるやつなんぞ、見たことがないぞ"}]},
   {t:"少し考えさせて",fx:G2=>{G2.region.c2="later";},then:[
     {n:"npc",who:"クルーク氏",t:"もちろんです。扉は、いつでも開けておきますよ"}]},
   {t:"断る",fx:G2=>{G2.region.c2="no";},then:[
     {n:"npc",who:"クルーク氏",t:"残念です… ですが、尊重しますよ"},
     {n:"nar",t:"彼は相変わらず笑っていた。でも、ファイルを引き戻す手は、指の節が白くなるほど固く握られていた"}]}]},
 {n:"nar",t:"下りのエレベーターを待つあいだに、向かいのエレベーターの扉が閉まりかけていた。中には、緑の髪の女の子が一人。顔がはっきり見える前に扉は閉まった"},
 {fx:()=>{R.c2=R.c2||"later";}}];}
/* the week after the third cup: Pailin "forgets" a tablet */
function rgCup3(G){const R=G.region,rin=rgIn(G,"rin"),ploy=rgIn(G,"ploy"),kati=rgIn(G,"kati");return [
 {n:"nar",bg:"camp_rain",t:"雨の夜。パイリンが傘もささずに、ジムの門の前に立っていた"},
 {n:"pailin",f:"sad",t:"誰かに会いに来たんじゃないの。通りかかっただけ"},
 {n:"nar",t:"彼女はベクターのタブレットを差し出した。画面には、ファイルが三つ開いたままになっている"},
 {n:"nar",t:"一つ目は、ナーガリーグの契約書の全文の草案。二つ目は、去年から毎月ナーガ・エナジーがベクターの口座に振り込んでいる明細。三つ目は動画だった"},
 {n:"nar",bg:"naka_lab",t:"動画の中では、違う格闘技の女性四人がマットの上で練習していた。ボクシング、サンボ、カンフー、ルチャ。そして五人目は、緑の縁取りの黒いフードの人。一人ずつ組んでは、投げ倒していく"},
 {n:"pailin",f:"sad",t:"研究費も、ラボ代も、機材も… 私と同じようにスポーツ科学を信じているから、出してくれていると思ってた"},
 {n:"pailin",f:"sad",t:"でもあの人は、私が集めた全試合のデータで、あの子を作っていたの"},
 ...rgIf(ploy,[{n:"ploy",f:"sad",l:"casual",t:"姉さん…"},{n:"pailin",f:"sad",t:"何も言わないで、プロイ。自分が馬鹿だったのは、わかってる"},{n:"ploy",l:"casual",t:"馬鹿じゃないよ。信じる人を間違えただけ…一回だけ"}]),
 rin?{n:"rin",f:"sad",l:"casual",t:"ナーガリーグの契約の14.3条は、ベクターから得たデータも対象です。つまり、ベクターが対戦したすべてのジムのデータです"}:{n:"coach",t:"ベクターが対戦したすべてのジムのデータが… もう全部、ナーガの手にあるわけか"},
 {n:"coach",bg:"camp",t:"うちのジムのもね"},
 /* v1.91.23 (Man): the money behind Phayak Thong is Krerk's — revealed on the same tablet */
 {n:"nar",t:"契約書の草案の最後に、別紙が一枚ついていた。見出しは「ナーガ・エナジー系列ジム」。一つ目はベクター、二つ目はチェンマイの黄金虎ジムだった"},
 {n:"nar",t:"黄金虎の株を持ち始めた日付は、チャイじいさんが亡くなった月と同じだった"},
 {n:"pailin",f:"sad",t:"このページ、一度も開かなかった… ベクターの名前のあるページだけ見て、サインしたの"},
 ...rgIf(ploy,[{n:"ploy",f:"sad",l:"casual",t:"ジムに使わされてたスポンサーのバンテージ… 手首の模様、あれはナーガの尾だったんだ"}]),
 ...rgIf(rin,[{n:"rin",f:"sad",l:"casual",t:"タオケーがけがした子を試合に出させた年… みんなを追い詰めた成績目標は、誰かがタオケーに送ってきたものなんです"}]),
 {n:"coach",t:"チャイじいさんがいなくなって、うちの子たちは一年で全員、黄金虎へ移った… ワシはずっと、ただの金の話だと思っとった"},
 ...rgIf(kati,[{n:"kati",f:"sad",l:"casual",t:"みんな、さびれたジムにいたくなかっただけだと思ってました… 本当は、最初からうちのジムをさびれさせたい人がいたんですね"}]),
 {n:"nar",t:"マネージャーは、ナーガのビルの最上階の食卓で聞いた言葉を思い出した。「こんなに小さなジムを見るのは、久しぶりですよ」 …あの人は、ずっと見ていたのだ"},
 R.c2==="deal"?{n:"coach",t:"じゃあ、うちがサインしたあの緑と金のファイルは… 今は、うちのジムの名前もあのページにあるんだ"}:{n:"coach",t:"マネージャーさんに差し出された、緑と金のファイルは… 同じ話の、二回目だったんだ"},
 {n:"pailin",t:"忠告しに来たんじゃないから。タブレットをここに忘れただけ。明日返してくれればいいわ"},
 {n:"nar",t:"パイリンは雨の中を歩いて帰っていった。一度も振り返らなかった"},
 {fx:()=>{R.c3="seen";}}];}
/* who in the camp the regional champion likes best: the one who says the camp's name at the ceremony */
const RG_CLOSE_SAY={baibua:"ムエタイジムは、自分の足で立てます。この目で見ました。シリチャイジムが、そうでしたから",tabtim:"シリチャイジムは、お金は多くないけど、心の底から仲間のために戦うんだ。あたし、見てきたもん",
 alicia:"シリチャイジムみたいに戦いたいんです。誰も、カメラに笑ってって頼まない場所で",chaba:"…みんなで塀を直す、ジムがいい"};
/* after the fourth cup (or once the tournament has run its course): Naka League, the refusals, Ladda */
function rgClose(G){const R=G.region,fah=rgIn(G,"fah"),rin=rgIn(G,"rin"),kati=rgIn(G,"kati");
 const fav=["baibua","tabtim","alicia","chaba"].sort((a,b)=>((R.meet||{})[b]||0)-((R.meet||{})[a]||0))[0];
 const four=["baibua","tabtim","alicia","chaba"].map(id=>({id,l:"fight",f:"happy"})),tense=["baibua","tabtim","alicia","chaba"].map((id,i)=>({id,l:"fight",f:"angry"})); /* v1.91.90 (Man): the scheme is out in the open — they refuse with their heads up, not in tears */
 /* v1.91.74 (Man): a real closing ceremony first (many guests, ceremony talk), Krerk as the host who backs the provincial and regional rings —
    no signing on stage; the four champions walk over afterwards to say no, and Krerk hands it to Ladda. Tense, no smiling faces; the beatings are text only. */
 return [
 {n:"nar",bg:"closing_ceremony",show:[],t:"四地方王座戦の閉会式。バンコクの真ん中の大広間は、どのテーブルも客でいっぱいだ。県のスポーツ協会の代表、四地方の会場主、昔ながらの師範たち、そして参加したすべてのジム"},
 {n:"npc",who:"司会者",img:"gala_mc_hype",t:"四地方の王者に拍手をお願いします！北部、バイブア · イサーン、タプティム · 中部、アリシア · 南部、チャバー"},
 {n:"nar",show:four,t:"四人が一緒に舞台に上がり、栄誉の盾を受け取った。会場じゅうにフラッシュが光り、昔ながらの師範たちが、テーブルごとに立ち上がって拍手した"},
 {n:"npc",who:"スポーツ協会の代表",t:"県と地方のムエタイは、ムエタイの根っこです。大小すべてのジムに感謝します。そして三年間、地方の会場を支えてくださった主催者にも感謝します"},
 {n:"npc",who:"クルーク氏",t:"私は、会場の電気代を払っているだけです。この大会に意味をくれたのは、この会場にいる選手と先生方ですよ"},
 {n:"npc",who:"クルーク氏",t:"県と地方の会場は、なくなりません。ナーガが毎年支え続けます。約束しましょう"},
 {n:"npc",who:"クルーク氏",t:"ですが、私には私の夢もあるんです… ナーガリーグ。すべての格闘技の最強の戦士を、一つのリングに集めるリーグです"},
 {n:"npc",who:"クルーク氏",t:"四人の王者には、もう招待を出しました。舞台の上で答えなくて結構です。今夜は、彼女たちの夜ですから"},
 {n:"nar",show:[],t:"宴は続き、やがて会場の人はまばらになった"},
 {n:"nar",show:tense,t:"そして四人の王者が、そろってクルーク氏のテーブルの前で足を止めた。まだ残っていた人たちが、テーブルごとに静かになっていく"},
 {n:"baibua",f:"angry",l:"fight",t:"地方の会場をずっと支えてくださって、ありがとうございます。でも、リーグには入りません。ブア・ターサオジムには、まだ私がいます。あそこは売りません"},
 {n:"tabtim",f:"happy",l:"fight",t:"あたしも入らない！弟に契約書の14条を読んでもらったんだ。そう簡単にはだまされないよ"},
 {n:"alicia",f:"angry",l:"fight",t:"「永遠に」と書いてあるものには、サインしません。誰のものでも"},
 {n:"chaba",f:"angry",l:"fight",t:"…入らない"},
 {n:fav,f:"angry",l:"fight",t:RG_CLOSE_SAY[fav]},
 {n:"nar",show:[{id:"npc:krerk"}],t:"クルーク氏は口を挟まずに最後まで聞き、グラスをそっとテーブルに置いた"},
 {n:"npc",who:"クルーク氏",t:"ご決断を尊重します。ですが、私のリーグは最強でなければならない。そして人は、自分の目で見なければ信じないんですよ"},
 {n:"npc",who:"クルーク氏",t:"ラダ・ナーガ"},
 {n:"nar",show:[{id:"lada",l:"casual",f:"glow"}],t:"ピンクの裏地の黒いフードの女が、隅のテーブルから立ち上がった。フードが顔の半分を隠し、緑の髪が頬の横にのぞいている。鼻歌を歌いながら歩き、通りかかるテーブルごとに、縁日に遊びに来たみたいに大きく笑いかけた。父のほうは、一度も見なかった"},
 /* v1.91.285 (Man): someone has to know who she is — Rin, the camp's data girl, recognises her from the international circuit */
 ...(rin?[{n:"rin",f:"surprised",l:"fight",t:"緑の髪に、左右で色の違う目… 間違いありません。緑の毒蛇です"},
  {n:"rin",f:"surprised",l:"fight",t:"国際級の女子MMA選手。階級では世界トップクラスです。海外のリングで三年戦って、最後のラウンドまで立っていた相手は一人もいません… 業界では「殺戮マシン」と呼ばれています"},
  {n:"rin",f:"sad",l:"fight",t:"どこから来たのか、誰も知りませんでした… まさか、クルークさんの娘さんだったなんて"}]
  :[{n:"coach",t:"緑の毒蛇… どこから来たのか誰も知らない、世界級のMMA選手。その正体は、クルーク氏の娘だった"}]),
 {n:"npc",who:"クルーク氏",t:"片づけなさい"},
 {n:"lada",f:"happy",l:"casual",t:"四人いっぺんに上がっておいでよ。一人ずつじゃ、すぐ終わっちゃってつまんない… 誰の血の色が、いちばんきれいかなあ"},
 fah?{n:"fah",f:"surprised",l:"fight",t:"ちょっと待ってよ！これ、パーティーでしょ！"}:{n:"coach",t:"待ってください！ここはパーティーですよ"},
 rin?{n:"rin",f:"surprised",l:"fight",t:"マネージャーさん、行かせちゃだめです… 審判もいない、お医者さんもいないんです"}:{n:"coach",t:"上がっちゃだめだ！審判もいない、医者もいない"},
 {n:"nar",show:[],t:"遅かった。四人の王者は顔を見合わせた。一人を囲んで戦おうとする者はいない。バイブアが靴を脱ぎ、誰よりも先にロープをくぐった",cut:"ladda"},
 {n:"nar",show:[],t:"会場は静まり返った。四地方の王者が、それぞれのコーナーに倒れている。バイブアは体を折って咳き込み、タプティムは膝を抱え、アリシアは息ができない。チャバーは三度目に立とうとして、また崩れ落ちた"},
 {n:"nar",show:[],t:"バイブアのヒジがかすめたラダの口の端に、血がにじんでいる。ラダは指先でそれに触れ、笑い出した。会場じゅうの人が、半歩後ずさるような笑い声だった",
  choice:[{t:"リングに駆け上がり、王者たちを支えて下ろす",fx:G2=>{for(const c of ["baibua","tabtim","alicia","chaba"])rgMeet(G2,c,2);},then:[
    {n:"nar",show:[],t:"君はロープをくぐり、バイブアを助け起こして腕を肩に回した。ジムの女の子たちも続いて、あとの三人をリングから下ろした"},
    {n:"baibua",f:"sad",l:"fight",t:"…まだ立てます… まだ大丈夫です"}]},
   {t:"ラダの前に立ちはだかる",fx:G2=>{rgMeet(G2,"chaba",3);for(const c of ["baibua","tabtim","alicia"])rgMeet(G2,c,1);R.closeFace=1;},then:[
    {n:"nar",show:[{id:"lada",l:"casual",f:"angry"}],t:"君はラダとチャバーのあいだに立った。ラダが振り向く。ピンクの目と青い目は、まったく動かない。でも、口の端だけは笑っていた"},
    {n:"lada",f:"happy",l:"casual",t:"あれ、選手じゃないんだね… こんなに細いんだもん。一発で折れちゃいそう"},
    {n:"lada",f:"happy",l:"casual",t:"でも、下がらないんだ… かわいい。名前、なんていうの？覚えておくね"},
    {n:"chaba",f:"sad",l:"fight",t:"…いい。私、自分で立てる"}]},
   ...(fah?[{t:"ファーの腕をつかんで、リングに上がらせない",fx:G2=>{add(G2,"fah","trust",3);for(const c of ["baibua","tabtim","alicia","chaba"])rgMeet(G2,c,1);},then:[
    {n:"fah",f:"angry",l:"fight",t:"放して！ファーが上がって、あいつを殴って—"},
    {n:"nar",show:[],t:"君は放さなかった。ファーは三回、力いっぱい引っぱって、止まった。固く握った手が、少しずつほどけていく"},
    {n:"fah",f:"sad",l:"fight",t:"…今日じゃないんでしょ。わかってる。もう、わかってるから"}]}]:[])]},
 {n:"npc",who:"クルーク氏",t:"地方のリングを馬鹿にしているんじゃありません。一バーツ残らず、私が払ってきました。愛していますよ… ですが今夜、みなさんは見ましたね。戦いの頂点が、どんな姿をしているか"},
 {n:"nar",show:[{id:"npc:krerk"}],t:"会場じゅうが君を見た",choice:[
   {t:"「これは試合じゃない。準備もしていない人を、傷つけただけだ」",then:[{n:"npc",who:"クルーク氏",t:"現実の世界は、誰の準備も待ってくれません。あのワゴン車が、私に教えてくれたことです"}]},
   {t:"「誰が最強か知りたいなら、あなたの選手をうちのジムと戦わせればいい」",fx:G2=>{R.closeDare=1;},then:[{n:"npc",who:"クルーク氏",t:"…私も、それを望んでいるんですよ。マネージャーさん"}]},
   {t:"（何も答えず、背を向けて王者たちをリングから下ろす）",then:[{n:"nar",show:[],t:"君はクルーク氏に背を向けた。会場はまだ静まり返っている。シリチャイジムの人たちが階段を下りる足音だけが響いた"}]}]},
 rin?{n:"rin",f:"angry",l:"fight",t:"もしサインしていたら、14.3条で、これまでの技はすべてナーガのものになっていました… ラダは、一発も予想しなくてよかったんです"}:{n:"coach",t:"もしサインしていたら、これまでの技は全部ナーガのものになってた。ラダは、一発も予想しなくてよかったんだ"},
 {n:"alicia",f:"sad",l:"fight",t:rin?"リンとあなたのジムが契約書を読んでくれなかったら… 今ごろ私、あの人の隣に立ってましたね":"あなたのジムがいなかったら… 今ごろ私、あの人の隣に立ってましたね"},
 {n:"nar",show:[{id:"lada",l:"casual",f:"sad"}],t:"ラダはフードをかぶった。スイッチを切ったみたいに、顔から笑みが消える。すれ違うとき、青い目を伏せ、聞こえないほど小さな声で言った"},
 {n:"lada",f:"sad",l:"casual",t:"…興味があるわけじゃないけど。あなたのジムに何があるから、あの子たちはサインしなかったのか、知りたいだけ"},
 fah?{n:"fah",f:"surprised",l:"fight",t:"あれ… 現代ムエタイだ。ファーと同じ。でもあいつ、血が出たら笑ってた… 中身、何が残ってるのよ"}:{n:"coach",t:"あれはムエタイだけじゃない… 全部を合わせたものだ"},
 {n:"pailin",f:"sad",t:"マネージャーさん… 私、クルークさんのことは二十年前から知ってるんです。少し話してもいいですか"},
 {n:"pailin",f:"sad",t:"代表チームのワゴン車が横転した夜、クルークさんの奥さんも乗っていたんです。奥さんは、帰ってきませんでした。膝も、オリンピックも、奥さんも、一晩で全部失ったんです"},
 {n:"pailin",f:"sad",t:"ラダはそのとき四歳でした。あの日から、ナーガの持つすべてが… 医者も、コーチも、ラボも、データも、一人の子どもに注ぎ込まれたんです"},
 {n:"pailin",f:"sad",t:"ナーガの医者は、どんな傷も治せます。だからあの子は、痛みを怖がったことがないんです。みんな、それであの子を怖がります… でも私は、誰もあの子に教えてあげなかったんだと思うんです。痛かったら、やめていいんだよって"},
 {n:"pailin",f:"sad",t:"あの人は、娘を育てたんじゃありません。すべてを奪った運への、答えを作ったんです… ラダは、一度も選ばせてもらえませんでした"},
 kati?{n:"kati",f:"sad",l:"fight",t:"…私は、戦いたいから戦ってるんです。誰にも、無理やり戦わされたことなんてありません"}:{n:"coach",t:"…いい先生はな、選手を復讐の道具にしたりせん"},
 {n:"nar",bg:"camp",show:[],t:"三日後、赤い縁の黒い封筒がジムに届いた。印はない。みんなが覚えている署名が一つだけ · クルーク・ナーガ"},
 ...rgIf(R.c2==="deal",[rin?{n:"rin",f:"flustered",l:"fight",t:"マネージャーさん、お金を受け取った提携契約の第30条です。「ナーガリーグが契約ジムに敗れた場合、本契約は直ちに終了する」"}:{n:"coach",t:"お金を受け取った提携契約の第30条。ナーガリーグがうちに負けたら、契約はすぐに終わる…"},
   {n:"coach",t:"こんな条項を書くとはな。よっぽど自信があるんだろう"}]),
 {n:"coach",t:"投げもあり、関節技もあり… そんなの、一日も練習したことないぞ"},
 {n:"coach",t:"時間は三週間。どんな攻め方にも対応できるように練習しよう。当日の夜、一試合ずつどう戦うか選べばいい。カードは郵便箱に入ってる"}];}
/* v1.91.75 (Man): the original champions have phones — personal words go to her chat; a new champion of a later edition still writes letters */
/* v1.91.78 (Man): the very first personal message is a handwritten letter (with her number on it) — after that she texts */
const RG_PHONE={baibua:"追伸 封筒の後ろに番号を書いておきました。これからは、チャットで連絡しますね",tabtim:"追伸 あたしの番号は封筒の後ろね。これからはチャットしよう。切手代の節約！",alicia:"追伸 個人の番号は裏にあります。マネージャーの番号じゃありません。誰にも教えないでくださいね",chaba:"追伸 番号、封筒の後ろ"};
function rgSay(G,r,title,body){const R=G.region,cid=RG_CID0[r];if(G.F[cid]&&!(R.nc&&R.nc[r])&&typeof chatNote==="function"){R.wrote=R.wrote||{};
  if(!R.wrote[cid]&&!(G.chatLastAbs||{})[cid]){R.wrote[cid]=1;addMail(G,{kind:"letter",tone:"region",from:`${RG[r].champ} · 王者 ${RG[r].name}`,title,body:body+"\n\n"+(RG_PHONE[cid]||"")});G.F[cid].met=true;return;}
  R.wrote[cid]=1;chatNote(G,cid,body);return;}
  addMail(G,{kind:"letter",tone:"region",from:`${RG[r].champ} · 王者 ${RG[r].name}`,title,body});}
const RG_VISITMSG={baibua:"次の試合の前に、シリチャイジムに寄ってもいいですか。カオトムマットも持っていきますね",tabtim:"次の試合はまだだけど、先にジムを見に寄らせてね！",alicia:"二試合目の前に、そちらのジムに寄りますね。撮影じゃありません。通りかかるだけです",chaba:"…ジムに寄る。二試合目の前に"};
function rgOrg(G,r,title,body){addMail(G,{kind:"letter",tone:"region",from:"大会運営部 四地方王座戦",title,body});}
const RG_FPREP={sprawl:{n:"投げ対策",d:"タックルされたら足を引いて逃げ、首相撲からのヒザで返せることが増える"},escape:{n:"関節技対策",d:"地面から立ち上がり、関節技から抜けやすくなる"},strike:{n:"立って打ち合う",d:"投げは気にしない。攻撃の命中を上げて、地面に引き込まれる前に決める"}};
/* v1.91.57 (Man): the Naka League talk a little before and after their bouts — an introduction the first night, a jab after; Ladda barely speaks */
const NL_SAY={
 nia:{first:"ナイア・オカフォー、ボクシング、プロ十二戦。顔まで蹴りの届かない相手に負けたことはない… あんたの蹴りが届くか、試してみようか",again:"また戻ってきたの？あんたのリズム、前回から数えられるよ。一、二… ダウン",
   win:"あんたのリズム、私の太鼓より半拍遅いね",lose:"…私のパンチが遅いんじゃない。あんたの足が長すぎるの"},
 varya:{first:"ワーリャ、サンボ。打ち合いに来たんじゃない。地面に引き倒して、上に座る",again:"マットはまだ、おまえの背中を覚えてる。もう一回寝ていけ",
   win:"地面の上に、ムエタイはない。あるのは私だけ",lose:"…あのヒジは痛かった。次は先に腕をつかむ"},
 meili:{first:"メイリー、ヤワラートの龍の弟子。私の足は、あなたの目より速いよ。まばたきしてごらん",again:"あれ、また来たの。おばあちゃんが、しつこい子はたいてい出世するって言ってた… でも、今日じゃないね",
   win:"私の足、見えた？見えなかったでしょ",lose:"…誰に教わったの、そんなに近くまで来るなんて。ずるいよ"},
 rosa:{first:"¡Hola, cariño! Corazón Rosa、参上！今夜は、生まれて初めて空を飛ばせてあげる",again:"¡Otra vez! お客さん、あなたのこと大好きだよ。倒れ方がすごくきれいだから",
   win:"¡Olé! この倉庫でいちばんきれいな倒れ方だったよ",lose:"…わあ、マスクが曲がっちゃった。こんなの、誰にもできなかったのに"},
 ladda:{first:"来たね！ずっと待ってたんだ… 同じところを何回も打つからね。ゆっくり、動けなくなるまで。急がなくていいよ。五ラウンドもあるんだもん",again:"また来てくれたんだ。うれしい！前は第三ラウンドで息が乱れてたよね。覚えてるよ… 今度は、前より長く遊んであげる",win:null,lose:null}};
function rgFinalIntro(G){const R=G.region,F=R.final;return [
 {n:"nar",bg:"naka_underground",t:F.tries?"クローントゥーイ港の、あの倉庫。前と同じ薄暗い灯り。同じ観客たちが、暗がりの中に黙って立っている":"クローントゥーイ港のほとりの古い倉庫。灯りは薄暗く、古いタンクから腐ったシロップの匂いが漂う。真ん中に黒いロープのリング。床には、MMAのケージみたいな柔らかいマットが敷いてある"},
 {n:"npc",who:"クルーク氏",t:F.tries?"また来ましたね。そういう頑固さは、好きですよ":"ようこそ。カメラも、マスコミも、賞金もありません。あるのは、質問が一つだけです"},
 {n:"npc",who:"クルーク氏",t:"五試合。三勝したほうの勝ちです。娘は最後の試合に出ます"},
 {n:"nar",t:"ラダはロープに座って脚をぶらぶらさせていた。フードで顔の半分を隠し、この倉庫に誰もいないみたいに、小さく鼻歌を歌っている"},
 {n:"coach",t:"一試合ずつ、相手に合った戦い方を選んでね。投げには投げ対策、関節技には関節技対策。立って打ち合うなら、早く決めないと"}];}
function rgFinalBetween(G,i,me,o,res,w,l){return [
 {n:"nar",t:`${res==="W"?`${me.name}勝ち${o.name}`:res==="D"?`${me.name}引き分け：対 ${o.name}`:`${o.name}勝ち${me.name}`} · シリチャイ ${w} – ${l} ナーガリーグ`}];}
function rgFinalWin(G,w,l,beatLadda,ladFid){const R=G.region,fah=rgIn(G,"fah"),rin=rgIn(G,"rin"),looked=ladFid==="fah"&&fah?"ファー":"マネージャー";return [
 {n:"nar",bg:"naka_underground",t:`五試合終了。シリチャイ ${w} – ${l} ナーガリーグ`},
 {n:"nar",show:[{id:"npc:krerk"}],t:"二階のバルコニーで、クルーク氏がゆっくりと拍手した。拍手の音が倉庫じゅうに響く"},
 {n:"npc",who:"クルーク氏",t:"おめでとうございます、シリチャイジム… 今日は、運があなた方の味方でしたね"},
 /* v1.91.124 (Man): the Naka League were not fighting for real yet — each one says so on the way out */
 {n:"nar",t:"ナーガリーグの選手たちが、一人ずつシリチャイジムの前を通っていく。うつむく者はいなかった"},
 {n:"npc",who:NL.nia.name,t:"たった三ラウンドじゃね。私のプロの試合は十二ラウンドあるの …もっと長い試合で、また会おう"},
 {n:"npc",who:NL.varya.name,t:"今夜は誰の腕も折るなって、クルークに言われてた。だから、つかんだだけ。次は、止める人はいない"},
 {n:"npc",who:NL.meili.name,t:"三つ目の型は外で使うなって、おばあちゃんに言われてるの …残念。見せたかったのに"},
 {n:"npc",who:NL.rosa.name,t:"¡Hasta luego! 今夜はお客さんが少なすぎ。本物のマスクは、まだかばんの中だよ"},
 {n:"npc",who:"クルーク氏",t:"うちの選手は、私の引いた線の中で戦いました。今夜は、あなたのジムに何があるのか知りたかっただけです …もうわかりました"},
 {n:"npc",who:"クルーク氏",t:"次は、私のルールはありません。国際大会のリングで会いましょう"},
 ...(beatLadda?[{n:"nar",show:[{id:"lada",l:"casual"}],t:"ラダはゆっくりマットから立ち上がり、口の端の血をなめた"},{n:"lada",f:"happy",l:"casual",t:"はは… 痛いなあ。いちばん楽しかった！次は、もっと強く殴ってね。約束だよ"}]
  :[{n:"lada",f:"happy",l:"casual",t:"チームには勝ったの？すごいね… でも、私にはまだ勝ってないよ。また来てね"}]),
 {n:"nar",show:[{id:"lada",l:"casual"}],t:`父についていく前に、ラダは足を止めて${looked}を一拍だけ長く見つめ、それからフードをかぶった`},
 /* v1.91.124 (Man): Fah calls her out — the first time anyone asks Ladda what she chose */
 ...rgIf(fah,[
  {n:"fah",f:"angry",l:"casual",with:"lada",t:"待って！あんた、ラダ"},
  {n:"nar",show:[{id:"fah",l:"casual"},{id:"lada",l:"casual"}],t:"ラダは足を止めた。でも、振り返らない"},
  {n:"fah",f:"angry",l:"casual",with:"lada",t:"あんなに強いのに、あんた、今夜一度もお父さんの顔を見なかった… あんた、ただの機械なの？なんでそこまで言いなりになるのよ"},
  {n:"npc",who:"クルーク氏",t:"ラダ、もう行きなさい"},
  {n:"lada",f:"happy",l:"casual",with:"fah",t:"機械？あはは、いいよそれで。かわいい名前… 機械は、質問に答えなくていいもんね"},
  {n:"fah",f:"angry",l:"casual",with:"lada",t:"ファーには、言いなりになる親もいない。お父さんは死んだし、お母さんは、ファーが小さい頃に出ていった …でも少なくとも、ファーの試合は全部、ファーが自分で選んだの！"},
  {n:"nar",show:[{id:"fah",l:"casual"},{id:"lada",l:"casual"}],t:"ラダの足が半歩で止まった。笑い声が消え、フードの縁を握った手が、少しずつほどけていく。青い目が一瞬揺れた。別の誰かが、中からのぞいたみたいに"},
  {n:"lada",f:"sad",l:"casual",with:"fah",t:"…何を選びたいかなんて、誰にも聞かれたことない"},
  {n:"nar",show:[{id:"lada",l:"casual"}],t:"そして、ピンクの目がまた光った。ラダはいつもの笑顔に戻り、遊び終わったばかりみたいにファーへ手を振った"},
  {n:"nar",show:[{id:"npc:krerk"}],t:"クルーク氏が二階のバルコニーから娘を見ていた。倉庫の誰も見たことのない顔で。それから背を向けて、先に出ていった"},
  {n:"nar",show:[{id:"fah",l:"casual"}],t:"ラダはそれ以上何も言わず、父について出ていった。倉庫の鉄の扉が、ゆっくりと閉まる"},
  {n:"fah",f:"sad",l:"casual",t:"ねえ、ファー、言いすぎた？",choice:[
   {t:"「誰かに聞かれたの、生まれて初めてだったのかもね」",fx:G2=>{add(G2,"fah","bond",2);G2.region.final.fahAsk=1;},then:[{n:"fah",f:"flustered",l:"casual",t:"生まれて初めて… そんなふうに生きられる人がいるわけないでしょ。あいつのこと、心配してるんじゃないからね！ただ… むかつくだけ"}]},
   {t:"「次に会ったら、もう一度聞いてみよう」",fx:G2=>{add(G2,"fah","bond",2);G2.region.final.fahAsk=2;},then:[{n:"fah",f:"happy",l:"casual",t:"聞くわよ。あいつが答えるまで聞く。戦いながらでも聞いてやる！"}]}]},
  ...rgIf(rin,[{n:"rin",f:"sad",l:"casual",t:"ラダは、ファーと同じ現代ムエタイですね。前は、ファーには同じ流派の人がいないと思っていました …今夜からは、自信がありません"},
   {n:"fah",f:"pout",l:"casual",t:"同じ流派って何よ！ファー、いらない！ …ほんとに、いらないからね"}])]),
 ...rgIf(R.c2==="deal",[rin?{n:"rin",f:"happy",l:"casual",t:"第30条です。ナーガリーグが契約ジムに敗れたら、契約は直ちに終了。お金は私たちのもの、データも私たちのものです"}:{n:"coach",t:"第30条… ナーガリーグがうちに負けたら契約は終わり。金はうちのものだ。はは！"}]),
 {n:"nar",show:[{id:"baibua"},{id:"tabtim"},{id:"alicia"},{id:"chaba"}],t:"リングの横では、四地方の王者が一試合目からずっと見ていた。誰も何も言わない。でも、全員が同じことを考えていた"},
 /* v1.91.124 (Man): the hook — the back seat of the black car */
 {n:"nar",bg:"naka_underground",show:[],t:"ナーガの黒い車が、クローントゥーイ港を出ていく。街の灯りが、後ろの窓を流れていった"},
 {n:"npc",who:"クルーク氏",t:"今夜は、二回リズムを崩したな。明日から、医者が練習時間を増やす"},
 {n:"nar",t:"ラダは答えない。笑いもしない。フードを下ろし、ガラスに映る自分を、いつもの夜より長く見つめていた。映った青い目は、まだ大人になっていない子どもの目みたいだった"},
 ...(fah?[{n:"nar",t:"頭の中で、あの銀色の髪の子の声が鳴りやまない。「ファーが自分で選んだの！」"}]:[]),
 {n:"coach",bg:"camp",show:[],t:"帰ろう。明日も、朝五時だ"},
 ...(fah?[{n:"nar",bg:"camp_night",t:"その夜遅く。ファーは寮の前の灯りの下で、五十何枚目かの虎を描いていた。紙の隅に、小さな緑の蛇。片目はピンク、片目は青。とぐろを巻いている"},
  {n:"fah",f:"pout",l:"casual",t:"誰の蛇でもないからね！適当に描いただけ …次は、こっちを向いてるところを描いてあげる"}]:[])];}
function rgFinalLose(G,w,l){return [
 {n:"nar",bg:"naka_underground",t:`五試合終了。シリチャイ ${w} – ${l} ナーガリーグ`},
 {n:"npc",who:"クルーク氏",t:"大丈夫ですよ。扉は開けたままにしておきます。いつでも戻ってきてください"},
 {n:"lada",f:"happy",l:"casual",t:"もうおしまい？… まだ痛くもないのに。残念"},
 {n:"coach",t:"痛みを覚えて、また来ればいい"}];}
/* v1.91.23 (Man): the week after the underground final — Tiger Boss comes without an envelope (once per save) */
function rgTiger(G){const kati=rgIn(G,"kati"),ploy=rgIn(G,"ploy");return [
 {n:"nar",bg:"camp",show:[{id:"npc:tiger_boss"}],t:"いつもの金色のセダンがジムの前に止まった。でも今回、タオケー・スアは一人で降りてきた。金の封筒も、後ろにつく手下もいない。胸ポケットの葉巻も取り出さなかった"},
 {n:"npc",who:"タオケー・スア",t:"身構えなくていい。今日は、誰かを買いに来たんじゃない"},
 {n:"npc",who:"タオケー・スア",t:"今朝、ナーガから書類が来た。黄金虎への金は、一バーツ残らず打ち切りだ。クルークさんに命じられた仕事はたった一つ。シリチャイジムをつぶすこと… 俺は失敗した"},
 {n:"npc",who:"タオケー・スア",t:"チャイじいさんが逝った月から、金は全部あの人のものだった。この車もだ。俺は、看板の前に立ってただけなんだよ"},
 {n:"coach",t:"じゃあ、うちの子たちを引き抜いたのも、そうだったのか"},
 {n:"nar",show:[{id:"npc:tiger_boss_cry"}],t:"タオケー・スアは葉巻に火をつけようとして、手から落とした。両手で頭を抱え、ジムの門の前で泣き出した"},
 {n:"npc",who:"タオケー・スア",img:"tiger_boss_cry",t:"…言われたから、やった。自分は虎だと思ってた。本当は、ただの名札だったんだ"},
 ...rgIf(kati,[{n:"kati",f:"sad",l:"casual",t:"タオケーさん… あのとき移っていった先輩たち、まだ試合に出てますか"},{n:"npc",who:"タオケー・スア",img:"tiger_boss_cry",t:"全員、まだ出てるよ。育てるのは下手だが、子どもを捨てたことは一度もない"}]),
 ...rgIf(ploy,[{n:"ploy",l:"casual",t:"それで、黄金虎はこれからどうなるの"},{n:"npc",who:"タオケー・スア",img:"tiger_boss_cry",t:"これからは俺の金でやっていく。少し小さくなるがな… やっと、本当に俺のものだ"},{n:"ploy",f:"happy",l:"casual",t:"…タオケーは逃げてないって、後輩たちには私から言っておくよ"}]),
 {n:"npc",who:"タオケー・スア",img:"tiger_boss_cry",t:"若い頃から、チャイじいさんに言われてた。パンチはいいが、使うところを間違えるなって …一度も聞かなかった",choice:[
   {t:"握手の手を差し出す",then:[{n:"nar",show:[{id:"npc:tiger_boss"}],t:"タオケー・スアは袖で顔を拭き、その手を長いこと見つめた。握らないのかと思ったとき、思ったよりも強く握った"}]},
   {t:"「リングで会いましょう」",then:[{n:"npc",who:"タオケー・スア",t:"はは！いいだろう。黄金虎の子が待ってるぞ… 今度は俺の金でな"}]},
   {t:"黙ってうなずく",then:[{n:"nar",t:"タオケー・スアは地面の葉巻を拾い、うなずき返して、車へ戻っていった"}]}]},
 {n:"nar",t:"金色のセダンがゆっくりと下がっていく。ジムの前でクラクションを鳴らさなかったのは、これが初めてだった"}];}
/* v1.91.114 (Man): the first time the camp reaches each belt province, that region's champion comes to meet them — a longer scene before the hotel,
   one piece of her story per province so the belts pull you on. Going out with her at the hotel has its own night per province (then her usual nights),
   and the camp girl who sulks about it takes turns. */
const RG_RBG={north:"rg_north",isan:"rg_northeast",central:"rg_central",south:"rg_south"};
const rgLine=id=>(f,t,x)=>Object.assign({n:id,f,l:"casual",t},x||{});
const rgProvWon=(G,dest)=>{const D=ROAD_DEST[dest],R=G.region;return !!(D&&R&&(R.belts[D.r]||{})[dest]);};
const rgProvN=(G,r)=>{const M=(G.region&&G.region.provMet)||{};return RG[r].prov.filter(p=>M[p]).length;};
/* her tip about tonight's local champion: only while the belt is still up for grabs */
function rgProvTip(G,dest,steps,who){if(rgProvWon(G,dest))return [];const me=G.F[(G.region.trip||{}).fid];
  return [...steps,{fx:G2=>{if(me)me.morale=Math.min(100,(me.morale||0)+3);}},{n:"nar",t:me?`${me.name}は助言をスマホにメモした · 士気 +3`:"みんなが助言をスマホにメモした"}];}
/* the camp girl who sulks takes turns: everyone on the trip who is close to you (bond 40+), round and round */
function rgJealGirl(G){const R=G.region,TP=R&&R.trip&&R.trip.party,L=CANON_IDS.map(id=>G.F[id]).filter(f=>f&&f.camp==="player"&&(f.bond||0)>=40&&(!TP||TP.includes(f.id))).sort((a,b)=>(b.bond||0)-(a.bond||0));
  return L.length?L[((R&&R.jealN)||0)%L.length]:null;}
const RG_JEALP={
  near:{kati:["マネージャーさん… {c}さん、立ってるところが近すぎませんか。気になっただけです","{c}さん、優しいですね… マネージャーさんにだけ"],
   mali:["マリも、マネージャーさんに近くに立ってほしいです～ …冗談です（冗談じゃない）","{c}さん、かわいいです～マリ、やきもちじゃないですよ。ちょっとだけ、笑えないだけです～"],
   rin:["さっき、マネージャーさんと{c}さんの距離、平均より短かったです。ただのデータです","{c}さん… この名前、ノートに追加しました。項目は「制御できない変数」です"],
   ploy:["なに、そんなにニヤニヤして …別に。何も言ってないよ","…先に車で待ってるね。すねてるんじゃない。暑いだけ"],
   fah:["ちょっと！{c}！マネージャーはシリチャイジムのものだからね！ …ジムのマネージャーって意味よ！","なんでそんなに笑ってるのよ！ …ファー、見てたわけじゃないからね！"]},
  date:{kati:["マネージャーさん、{c}さんと歩いてきたんですか… いえ、私、聞いてません","すねてませんよ… 先に寝るだけです。それと、電気をつけて待ってもいませんから"],
   mali:["マリ、見ましたよ～{c}さんと一緒でしたよね… マリも行きたかったです","マネージャーさんに、お菓子取っておいたんですよ… でも、待ちすぎて半分食べちゃいました～"],
   rin:["{c}さんと二時間十二分。計っていたわけじゃありません。たまたま時計を見ただけです","ロビーで待っていたんじゃありません。新聞を読みに来ただけです… 昨日の"],
   ploy:["{c}さんと行ってきたんだ。いいじゃない …なんでこっちに聞くの","待ってたんじゃないよ。部屋の電気がついてたのは、本を読んでたから …同じ本の、同じページを、一晩中ね"],
   fah:["ふーん、{c}と行ってきたんだ！ファー、すねてないから！ただ…お腹すいただけ！","どうでもいいけど！ …でもあんた、{c}の荷物持ってあげてたでしょ。ファー、見たんだから！"]}};
/* kind: "near" when she is standing next to the champion, "date" after a night out with her */
/* v1.91.486 (Man): a sworn friend (friendship route) doesn't sulk — she teases like a friend, no morale cost */
/* v1.91.563: one line a girl was heard on every trip (Rin's 16 times in one run) — three each now, in turn */
const RG_FRTEASE={kati:["マネージャーさん、{c}さんと行ってきたんですか！次は私も誘ってくださいね。{c}さんと仲良くなりたいです","{c}さんに会ってきたんですか？どんな練習してました？…聞いただけですよ！こっそり真似しようなんて思ってませんから！","{c}さんって、カノムクロック好きですか！次はわたしが持たせますね。あつあつのを！"],
 mali:["{c}さんと行ってきたんですよね～マリに聞かせてください。どのお店がおいしかったか、メモしておきます～","服からおいしそうなにおいがします～{c}さんに何を食べに連れていってもらったんですか？全部教えてくださいね","{c}さんって辛いもの大丈夫ですか～？マリがナムプリックを瓶に詰めるので、持っていってあげてください"],
 rin:["{c}さんと？いいですね。いちばん近い人から、ライバルの情報が取れます。あとで聞かせてください","今日は前回より12分遅いお帰りですね …計っていたわけではありません。時計をよく見るだけです","{c}さんは元気でしたか …友人として聞いています。今日は分析担当としてではありません"],
 ploy:["{c}と行ってきたの？よかったね。あの子にも、同じ世界の友だちが必要だよ","{c}か。あの子はいいね。次の試合を楽しみにしてるって伝えておいて","おかえり。{c}とご飯は食べてきた？…一皿取っておいたけど、食べなくても大丈夫だから"],
 fah:["{c}と歩いてきたの！？次はファーも誘いなさいよ！かけっこ勝負するんだから","{c}のキック、強い？足は速い？全部話して！べ、別に知りたいわけじゃないけど、知っとかなきゃいけないの！","また{c}と行ってきたの！じゃあ明日はファーとソーセージ食べに行くからね …友達としてだよ、考えすぎないで！"]};
function rgJealStep(G,champ,mood,kind){const g=rgJealGirl(G);if(!g)return [];if((typeof isFriendz==="function"&&isFriendz(G,g.id))||(typeof platonic==="function"&&platonic(G,g.id))||(typeof isPact==="function"&&isPact(G,g.id))){const T=RG_FRTEASE[g.id]||["{c}さんと行ってきたんだ。楽しかった？"];return [{n:g.id,f:"happy",l:"casual",t:T[(G.region.frN||0)%T.length].replace(/\{c\}/g,champ)},{fx:G2=>{G2.region.frN=(G2.region.frN||0)+1;}}];}const R=G.region,P=(RG_JEALP[kind||"date"]||RG_JEALP.date)[g.id]||["…"],k=Math.floor((R.jealN||0)/2)%P.length;
  return [{n:g.id,f:"pout",l:"casual",t:P[k].replace(/\{c\}/g,champ)},{fx:G2=>{const R2=G2.region;R2.jealN=(R2.jealN||0)+1;if(mood){const f=G2.F[g.id];if(f)f.morale=Math.max(0,(f.morale||0)-mood);}}}];}
const RG_PROV={};
const RG_DATE={};
const RG_DATEP={};
/* ---------- North: Baibua carries her father's ring notebook — one page a province ---------- */
{const B=rgLine("baibua");
 const book=(G,r)=>{const n=rgProvN(G,r);return n>=4?[B("happy","四ページそろいました… 最後の一ページは、父が見出しだけ書いて、一度もチケットを貼れなかったんです。「チェンマイ」。そのページは、私の家の会場で、マネージャーさんを待ってますね"),{n:"nar",t:"バイブアの父のリング手帳、4/4ページそろう"}]
   :[{n:"nar",t:`バイブアの父のリング手帳 ${n}/4ページ · 残りは、その県に着いたらバイブアが見せてくれる`}];};
 RG_PROV.chiangrai=(G,D)=>{const opp=REGION.oppName(G,"chiangrai"),kati=rgInT(G,"kati");return {
  meet:[{n:"nar",bg:"hill",t:"ジムの車がチェンライに入った。空が澄んで、遠くの山までよく見える。ワット・ロンクンの駐車場で、ピンクのハンカチを振っている人が一人だけいた"},
   B("happy","チェンライに着きましたね！私、七時から待ってました… そんなに長くないですよ。三時間だけです"),
   ...rgProvTip(G,"chiangrai",[B("happy",`${opp}は、この辺りのお寺で修行した人です。得意技はワット・ロンクンのヒジ。お寺みたいに真っ白で、ガラスみたいに鋭いんですよ`),B("happy","第一ラウンドは、こっちが入ってくるのを待ってます。焦らないでくださいね")],"バイブア")],
  body:[{n:"nar",bg:"whitetemple",t:"バイブアはみんなを連れて白い橋を渡り、お寺に入った。日差しがガラスに反射して、お堂じゅうがきらめいている。彼女は木の下のベンチで立ち止まり、かごから古い布表紙の手帳を取り出した"},
   B("happy","父のリング手帳です。若い頃、北部じゅうを試合して回って、行った県ごとに、一ページずつチケットを貼ってたんです"),
   B("happy","これがチェンライのページ。父は第三ラウンドでKO勝ちでした。チケットの下に「チェンライの空がいちばん澄んでいる」って書いてあります"),
   B("flustered","ずっとこの手帳のとおりに回ってみたかったんです。でも、一緒に来てくれる人がいなくて… 今年は、ちょうどシリチャイジムが来てくれました",{choice:[
    {t:"「じゃあ、この旅はお父さんの手帳のとおりに、一緒に回ろう」",fx:G2=>rgMeet(G2,"baibua",2),then:[B("flustered","…一緒に… はい。どの県にも、手帳を持ってきますね")]},
    {t:"ほかのページも見ていい？",fx:G2=>rgMeet(G2,"baibua",1),then:[B("happy","ほかのページは、その県に着くまで待ってください。一ページずつお見せしますから。のぞいちゃだめですよ")]},
    {t:"「こんなに大事にしてくれて、お父さん、うれしいだろうね」",fx:G2=>rgMeet(G2,"baibua",2),then:[B("sad","父は、この手帳があったことも忘れてました。家の床下の箱の中で、見つけたんです…"),B("happy","でも、父の代わりに私が覚えておきますね")]}]}),
   ...rgIf(kati,[{n:"kati",with:"baibua",f:"happy",l:"casual",t:"バイブアさん、手帳にウッタラディットのページはありますか"},B("happy","ありますよ。いちばん分厚いページです。着いたら話しますね、カティさん")]),
   ...rgJealStep(G,"バイブア",0,"near"),
   B("happy","父がチケットを貼ったのは四つの県。チェンライ、ナーン、ウッタラディット、ランパーン… この四ページの中で、父が勝てなかったのは一つだけなんです。どのページか、当ててみてください"),
   ...book(G,"north")]};};
 RG_PROV.nan=(G,D)=>{const opp=REGION.oppName(G,"nan");return {
  meet:[{n:"nar",bg:"river",t:"くねくねの山道を下って、ナーンの町へ。川岸に細長い競漕舟が並んでいる。バイブアは一艘の舳先に座って、脚をぶらぶらさせていた"},
   B("happy","マネージャーさん！こっちです！滑りますから気をつけて。船着き場、苔だらけなので"),
   ...rgProvTip(G,"nan",[B("happy",`${opp}は、子どもの頃から競漕舟の漕ぎ手なんです。脚が櫂みたいに硬くて。得意技はナーンの競漕ヒザ`),B("happy","首をつかまれないようにしてくださいね。つかまれてヒザが来たら、ずっと痛いですよ")],"バイブア")],
  body:[{n:"nar",bg:"temple",t:"バイブアがみんなをワット・プーミンへ連れていった。お堂の壁に、男の人が女の人の耳元でささやいている絵がある。観光客がぎっしり集まって写真を撮っていた"},
   B("happy","この絵は「プーマーン・ヤーマーン」。みんな「愛のささやき」って呼んでます… 何をささやいてるのか、誰も知らないんです"),
   B("flustered","みんな、絵と同じポーズで写真を撮るんですよ… 私は… 撮りませんかって誘ってるんじゃないですからね。ただの説明です",{choice:[
    {t:"絵と同じポーズで撮ろうと誘う",fx:G2=>rgMeet(G2,"baibua",3),then:[{n:"nar",t:"バイブアは三秒間、像みたいに固まって、それから何度も早くうなずいた"},B("flustered","…何をささやいてもいいですよ。でも、私に聞こえないようにしてくださいね。写真で顔が赤くなっちゃうので"),{n:"nar",t:"写真はぶれていた。シャッターの瞬間に、バイブアが顔をそむけたからだ。でも彼女は、そのぶれた写真をほしいと言った"}]},
    {t:"「一言だけささやけるなら、何てささやく？」",fx:G2=>rgMeet(G2,"baibua",2),then:[B("flustered","…「まだチェンマイに帰らないで」 …あれっ、私の家もチェンマイでした！忘れてました！")]},
    {t:"絵師の腕を褒める",fx:G2=>rgMeet(G2,"baibua",1),then:[B("happy","描いたのは、タイルー族の絵師さんなんです。絵の巻きスカートの柄、おばあちゃんの布とそっくりなんですよ")]}]}),
   ...rgJealStep(G,"バイブア",0,"near"),
   {n:"nar",t:"お寺を出る前、バイブアは父のリング手帳を開いた。ナーンのページにはチケットが一枚だけ。「勝ち」とは書いていない。父の字で、ただ「また来る」とある"},
   B("sad","父はここで負けたんです。それから一度も戻ってこられませんでした。膝が先にだめになっちゃって"),
   B("happy","もしシリチャイジムがナーンのベルトを取ったら… 父の言葉の下に「また来たよ」って書いてもいいですか"),
   ...book(G,"north")]};};
 RG_PROV.uttaradit=(G,D)=>{const opp=REGION.oppName(G,"uttaradit"),kati=rgInT(G,"kati");return {
  meet:[{n:"nar",bg:"tasao_shrine",t:"ウッタラディットの県庁前。折れ刀のピチャイ将軍の像が、両手に刀を持って立っている。片方の刀は半分に折れている。バイブアは台座の前で手を合わせていた"},
   B("happy","ウッタラディットに着きました。ターサオ流のふるさとです… わくわくして、全然眠れませんでした"),
   ...rgProvTip(G,"uttaradit",[B("happy",`${opp}が使うのは、折れ刀ピチャイ将軍のヒジです。左ヒジがおとり、右ヒジが本物`),B("happy","左ヒジが見えたら、半歩だけ下がってください。一歩下がると、ついてきますから")],"バイブア")],
  body:[B("happy","知ってますか。将軍は、刀が片方折れるまで戦って、それでも下がらなかったんです"),
   B("sad","昨日もまた、ジンロンのリゾートのならず者が、スパの看板に石を投げに来ました… 日によっては、もう刀が片方折れちゃった気がします",{choice:[
    {t:"「刀が折れても、もう一本ある。それに、隣に立ってる人もいるよ」",fx:G2=>rgMeet(G2,"baibua",3),then:[B("flustered","…隣に立ってる人… はい。その言葉、覚えておきますね")]},
    {t:"ジンロンのリゾートのことを聞く",fx:G2=>rgMeet(G2,"baibua",2),then:[B("sad","リゾートを広げるのに、うちの川沿いの土地がほしいんです。売らないって言ったら、毎週人をよこして騒がせて… 毎回やり返してますけど、疲れちゃいました"),B("happy","でも、マネージャーさんに話したら、心が半分軽くなりました")]},
    {t:"先にランサートを食べに行こうと誘う。頭がすっきりするよ",fx:G2=>rgMeet(G2,"baibua",2),then:[B("happy","ラップレーのランサートは、世界でいちばん甘いんですよ！おいしいお店を知ってます。行きましょう")]}]}),
   {n:"nar",t:"バイブアが父のリング手帳を開いた。ウッタラディットのページは、本当にいちばん分厚い。チケットのあいだに、乾いた菩提樹の葉が一枚貼ってある"},
   B("happy","この葉は、父がターサオ師範の祠の前で拾ったものです。どこで試合してもいいけど、先にここで師範に手を合わせなさいって"),
   ...rgIf(kati,[{n:"kati",f:"surprised",l:"casual",with:"baibua",t:"ターサオ師範の祠… この町にあるんですか"},B("happy","ありますよ。一緒に行きましょうね、カティさん。時間ができたら案内します")]),
   ...rgJealStep(G,"バイブア",0,"near"),
   ...book(G,"north")]};};
 RG_PROV.lampang=(G,D)=>{const opp=REGION.oppName(G,"lampang");return {
  meet:[{n:"nar",bg:"lampang_street",t:"朝のランパーンの町。色あざやかな馬車が道をとことこ走っている。一台がホテルの前に止まっていた。御者の隣に座った人が、帽子が飛びそうなほど手を振っている"},
   B("happy","馬車に乗ってください！二台予約しました …マネージャーさんは私と一緒に前の馬車ですよ。後ろの馬車は… もういっぱいなので"),
   ...rgProvTip(G,"lampang",[B("happy",`${opp}が使うのは、ランパーンの鉄馬前蹴りです。馬に蹴られたみたいに重いですよ`),B("happy","でも、蹴ったあとは半拍だけよろけます。そこに合わせてください")],"バイブア")],
  body:[{n:"nar",t:"馬車はワン川沿いの古い木の家の前を走っていく。馬が一度首を振ると、バイブアはびくっとして、マネージャーの袖をぎゅっとつかんだ"},
   B("flustered","わ、私… 馬がちょっと怖いんです。子どもの頃、帽子を食べられて",{choice:[
    {t:"「つかんでていいよ。離さなくていい」",fx:G2=>rgMeet(G2,"baibua",3),then:[B("flustered","…はい"),{n:"nar",t:"バイブアは馬車が止まるまで袖をつかんでいた。止まってからも、一分ほど離すのを忘れていた"}]},
    {t:"「この馬、優しいよ。ほら」",fx:G2=>rgMeet(G2,"baibua",2),then:[B("happy","…あっ、本当だ。こっちを見てます。目、大きいですね")]},
    {t:"「北部の王者が、馬が怖いの？」",fx:G2=>rgMeet(G2,"baibua",1),then:[B("pout","…誰にも言わないでくださいね。特にタプティムさんには")]}]}),
   {n:"nar",bg:"market",t:"馬車は鶏の柄の茶碗の店に寄った。バイブアが長いこと選んでいるので、御者は座席で寝てしまった"},
   B("happy","先月、父のご飯茶碗が割れちゃったんです。二十年使ってました。新しいのを買っていってあげようと思って"),
   {n:"nar",t:"バイブアが父のリング手帳を開いた。ランパーンのページには勝ったチケットと、父の字。「勝ち。でも脚が痛い。鉄馬の前蹴りは強い」"},
   B("sad","父が引退する前の、最後のチケットです… それからはずっとジムにいて、私一人に教えてくれました"),
   ...rgJealStep(G,"バイブア",0,"near"),
   ...book(G,"north")]};};
 /* her night out, the first time in each province */
 RG_DATE.chiangrai=G=>[{n:"nar",bg:"night_north",t:"夜八時ちょうど。チェンライの町の真ん中の時計台が、音楽と一緒に色を変えて光り出した。バイブアがマネージャーの袖を引いて走り、ぎりぎり間に合った"},
   B("happy","間に合いました！この時計台、ワット・ロンクンと同じ人が作ったんですよ。一時間ごとに光が変わるんです"),
   B("flustered","二年前、ここで試合したとき、一人で見に来ました… まわりはみんな二人連れで",{choice:[
    {t:"「今年は、一人じゃないよ」",fx:G2=>rgMeet(G2,"baibua",2),then:[B("flustered","…はい。今年は、一人じゃないです"),{n:"nar",t:"光が金色からピンクに変わる。バイブアは光を見つめたまま、曲が終わるまで一度もこっちを見なかった"}]},
    {t:"九時の回も待って見ようと誘う",fx:G2=>rgMeet(G2,"baibua",3),then:[B("happy","いいですよ！ …待ってるあいだに、カノムジーン・ナムニャオを食べに行きませんか。お腹すいちゃいました")]},
    {t:"お父さんに見せる光の写真を撮る",fx:G2=>rgMeet(G2,"baibua",1),then:[B("happy","いいですね。父はきれいなものが好きなんです …でも、誰が撮ったのって絶対聞かれます")]}]})];
 RG_DATE.nan=G=>[{n:"nar",bg:"night_north",t:"ナーンの広場の夜市。ワット・プーミンの前で、みんなござに座ってご飯を食べている。バイブアが先に小さなござを敷いて待っていた。ちょうど二人分の大きさだ"},
   B("happy","カオケープとサイウアを買っておきました。このござ… お店に小さいのしか残ってなかったんです。わざとじゃないですからね"),
   {n:"nar",t:"民族音楽の楽団がサロー・ソー・スンを奏で、子どもたちがお堂の前で踊っている。壁の「愛のささやき」が、ほのかに照らされていた",choice:[
    {t:"耳元で「連れてきてくれて、ありがとう」とささやく",fx:G2=>rgMeet(G2,"baibua",3),then:[{n:"nar",t:"カオケープが、バイブアの手から落ちた"},B("flustered","…マネージャーさん！あの絵の真下ですよ！みんなに見られちゃいました…")]},
    {t:"おばあちゃんのことを聞く",fx:G2=>rgMeet(G2,"baibua",2),then:[B("happy","おばあちゃんに機織りを教わったんです。でも、織る布が全部曲がっちゃって。ムエタイのほうがいいって言われました")]},
    {t:"黙って音楽を聴く",fx:G2=>rgMeet(G2,"baibua",2),then:[{n:"nar",t:"三曲が終わり、四曲目になると、バイブアはマネージャーの肩に頭を預けて、寝たふりをした"}]}]}];
 RG_DATE.uttaradit=G=>[{n:"nar",bg:"khaosoi",t:"ナーン川のほとりのお粥屋。バイブアは魚のお粥を二つ頼み、ランサートのかごをテーブルの真ん中に置いた"},
   B("sad","父に話す練習を、三日もしてるんです。私がジムを守るから、心配しないでって… でも、父の顔を見ると、いつも言えなくなって"),
   B("flustered","マネージャーさん、父のふりをしてくれませんか… 一回だけ、練習させてください",{choice:[
    {t:"低い声で「言ってごらん、娘よ」",fx:G2=>rgMeet(G2,"baibua",3),then:[B("happy","あはは、父の声、そんなに低くないです！"),B("happy","…お父さん。私がブア・ターサオジムを守るから、お父さんは膝を休めて… 言えました！全部言えました！")]},
    {t:"「練習はいくらでも付き合うよ。でも本番は、隣に立ってるから」",fx:G2=>rgMeet(G2,"baibua",3),then:[B("flustered","…約束ですよ。隣に誰かいてくれたら、絶対言えます")]},
    {t:"「先にランサートを食べよう。お腹いっぱいになれば、勇気が出るよ」",fx:G2=>rgMeet(G2,"baibua",1),then:[B("happy","はい… もう十個食べたのに、まだ勇気が出ません")]}]})];
 RG_DATE.lampang=G=>[{n:"nar",bg:"night_north",t:"ワン川のほとりの歩行者天国、カートコーンター。古い木造の建物に黄色い灯りがともる。バイブアは鶏の柄の茶碗の袋を、割れるのが怖いみたいにぎゅっと持っていた"},
   B("flustered","持ってもらってもいいですか… 重いんじゃないんです。ただ、手を空けておきたくて… お菓子を買うために、ですよ！",{choice:[
    {t:"袋を持って、もう片方の手を差し出す",fx:G2=>rgMeet(G2,"baibua",3),then:[{n:"nar",t:"バイブアは、人の肩がぶつかるほど長くその手を見つめ、それからそっと、指先を二本だけ握った"},B("flustered","…まずは、二本だけですよ")]},
    {t:"袋を持って、一緒にお菓子を買いに行く",fx:G2=>rgMeet(G2,"baibua",2),then:[B("happy","スイカのカオテーンです！ランパーンの名物なんですよ。二袋買いました。一つはマネージャーさんのです")]},
    {t:"「割れないように気をつけてね」",fx:G2=>rgMeet(G2,"baibua",1),then:[B("pout","…はい。自分で持ちますね")]}]})];
 /* her usual nights after that, in turn */
 RG_DATEP.baibua=[
  G=>[{n:"nar",bg:"night_north",t:"今夜の歩行者天国は人が多い。バイブアは、マネージャーが追いつけるようにゆっくり歩いた"},B("flustered","もしはぐれそうになったら… 私の袖、つかんでもいいですよ"),{n:"nar",t:"手が何度もぶつかりそうになった。でも、どちらも何も言わなかった"}],
  G=>[{n:"nar",bg:"fair",t:"ホテルの近くの縁日に、風船割りの屋台があった。バイブアは十本投げて一本だけ当て、小さなゾウのぬいぐるみをもらった"},B("flustered","もらってください… このゾウ、マネージャーさんに似てます。眠そうなときの")],
  G=>[{n:"nar",bg:"rooftop_nan",t:"ホテルの屋上。冷たい風が強く、星がいっぱいだ。バイブアがティーンチョック柄のマフラーをほどいて、マネージャーに巻いてくれた"},B("happy","私のほうが寒さに強いんです… 生まれたときからずっと北にいるので"),{n:"nar",t:"五分後、バイブアは二回くしゃみをした。それでも、マフラーを返してとは言わなかった"}]];
}

/* ---------- Isan: Tabtim's somtam card — one stamp a province, the prize waits in Korat ---------- */
{const T=rgLine("tabtim");
 const card=(G)=>{const n=rgProvN(G,"isan");return n>=4?[T("happy","四つそろったね！賞品は… 五つ目のソムタム。コラートの家で、あたしが作るよ。ピマーイへトロフィーを取りに来たときにね"),T("happy","負けても、ちゃんと作ってあげる。ただし、唐辛子三十本入りね、あはは"),{n:"nar",t:"タプティムのソムタムスタンプカード、4/4そろう"}]
   :[{n:"nar",t:`タプティムのソムタムスタンプカード ${n}/4 · 残りは、ほかの県で待っている`}];};
 RG_PROV.udon=(G,D)=>{const opp=REGION.oppName(G,"udon"),ploy=rgInT(G,"ploy");return {
  meet:[{n:"nar",bg:"lotuslake",t:"朝五時半。タプティムがみんなをノーンハーンの船着き場に呼び出した。小さな舟が三艘待っている。タプティムは舳先に立ち、つばの広い帽子をかぶって、両手で櫂を振っていた"},
   T("happy","おはよう、マネージャーさん！早く乗って！赤い蓮の湖は、朝だけ咲くんだ。遅くなると全部閉じちゃうよ"),
   ...rgProvTip(G,"udon",[T("happy",`${opp}が使うのは、咲き誇る紅蓮の蹴り。蓮が咲くみたいに高くてきれいだけど、咲くのが遅いんだ`),T("happy","蹴る前に、必ずヒザを高く上げるの。ヒザが上がったら、一歩入って止めちゃって")],"タプティム")],
  body:[{n:"nar",t:"舟は湖の真ん中へ進んでいく。赤い蓮が、水面いっぱいに見渡すかぎり咲いていた。薄い霧が水の上に漂い、みんなが一緒に黙った"},
   T("happy","きれいでしょ！あたし、毎年母ちゃんと来てるんだ"),
   {n:"nar",t:"タプティムがウエストポーチから厚紙のカードを取り出した。上にマジックで「四県ソムタムスタンプカード タプティム公認」と書いてあり、空欄が四つある"},
   T("happy","ベルトが四本なら、ソムタムも四軒！どの県でも、いちばんのお店に連れてくね。四つ全部食べたら… 賞品があるよ",{choice:[
    {t:"賞品は何か聞く",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("flustered","教えない！ …四つそろってからね。もう聞いちゃだめ")]},
    {t:"一つ目はどのお店か聞く",fx:G2=>rgMeet(G2,"tabtim",1),then:[T("happy","湖のそばのヌーおばさんのタムスアだよ。カノムジーンが山盛り")]},
    {t:"「辛いの、あんまり得意じゃないんだ」",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("happy","平気平気！辛さ控えめで頼んであげる …五本ね。あたしの控えめは五本だから、あはは")]}]}),
   {n:"nar",bg:"somtam_stall",t:"昼近く、ノーンハーンのほとりのヌーおばさんの店。タプティムは一つ目の欄に臼の形のスタンプを押し、小さく「うまい 唐辛子四本半」と書いた"},
   T("sad","昔は父ちゃんも、ここへ釣りに連れてきてくれたんだ… あたしがパンチをやめて、蹴りにする前はね"),
   T("happy","あれ！なんでそんな顔するの。ソムタム食べて食べて。一つ目は、お皿が空になるまで食べなきゃ！"),
   ...rgIf(ploy,[{n:"ploy",with:"tabtim",f:"happy",l:"casual",t:"タプティム… コラートの重いパンチの家の子が、なんで蹴りにしたの"},T("happy","あたし、腕より足が長いんだよ、プロイ、あはは …あとで話してあげるね")]),
   ...rgJealStep(G,"タプティム",0,"near"),
   ...card(G)]};};
 RG_PROV.khonkaen=(G,D)=>{const opp=REGION.oppName(G,"khonkaen");return {
  meet:[{n:"nar",bg:"dinopark",t:"コンケーンの町の前に、巨大な恐竜が立っていた。その下でタプティムが紙の札を掲げている。「シリチャイジムのみなさん、恐竜の町へようこそ」"},
   T("happy","マネージャーさん！コンケーンには、ほんとに恐竜がいたんだよ。プーウィアンで骨が出てきたんだ。あたし、恐竜の尾みたいに強く蹴るからね！"),
   ...rgProvTip(G,"khonkaen",[T("happy",`${opp}が使うのは、コンケーンの絹織りヒザ。機織りみたいに細かいヒザを、こっちの力がなくなるまで織り続けてくるよ`),T("happy","懐に長くいちゃだめ。離れたところから蹴って。外だと弱いから")],"タプティム")],
  body:[{n:"nar",bg:"food",t:"タプティムがカオスワンクワーンの焼き鳥屋へ連れていった。皮のぱりぱりの焼き鳥がテーブルいっぱいに並び、カニとパラーのソムタムが大皿で出てくる"},
   T("happy","カードの二つ目だよ！ここのカニとパラーのソムタムは、唐辛子五本満点！"),
   {n:"nar",t:"食べているあいだ、タプティムのスマホがずっと震えていた。家族のLINEグループからだ"},
   T("happy","弟が絹の写真を送ってきたんだ。母ちゃんが新しいのを織ったって。末っ子の学費にするのに売るんだよ"),
   T("happy","あたし、いちばん上の姉ちゃんでさ。試合の賞金は、一バーツ残らず学費なんだ、あはは。だからジャケットも一着しか持ってないの",{choice:[
    {t:"「すごくいいお姉さんだね」",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("flustered","…そんなふうに褒めないでよ。もうネタが出てこないじゃん")]},
    {t:"お母さんの絹を一枚買いたいと言う",fx:G2=>rgMeet(G2,"tabtim",3),then:[{n:"nar",t:"タプティムは、出会ってからいちばん長く黙っていた"},T("flustered","…同情しなくていいんだよ、マネージャーさん。でも、ほんとにほしいなら。母ちゃんの織る布、すごくきれいだから、送ってあげるね")]},
    {t:"「タプティムは、自分のものは何かもらってるの？」",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("sad","…"),T("happy","試合ができるじゃん！毎日戦えれば、それで十分だよ")]}]}),
   ...rgJealStep(G,"タプティム",0,"near"),
   ...card(G)]};};
 RG_PROV.buriram=(G,D)=>{const opp=REGION.oppName(G,"buriram");return {
  meet:[{n:"nar",bg:"khmer",t:"古い火山の頂に立つパノムルン遺跡。午後の光が、一直線に並んだ石の門を通り抜けている。タプティムはナーガの階段に座って待っていた"},
   T("happy","ブリーラムに着いたよ！遺跡の町、サッカーの町… それから、稲妻の町！"),
   ...rgProvTip(G,"buriram",[T("happy",`${opp}が使うのは、パノムルンの稲妻パンチ。雷みたいに速くて強いけど、雷は同じところに二度落ちないんだ`),T("happy","一発目のあと、次のパンチまで二つ数えるの。そこだよ。蹴り込んじゃって！")],"タプティム")],
  body:[T("happy","知ってる？年に四回、お日さまの光が十五の門をぴったり通り抜けるんだって。昔の人は計算が得意だったんだね"),
   T("happy","あたしも同じ。リングの上では一歩ずつ計算してる。リングの外じゃ、何にも計算してないけどね、あはは"),
   T("sad","父ちゃんはコラートの重いパンチの王者だったんだ… あたしが十二のとき、足が長いから、パンチじゃなくて蹴りを選んだの"),
   T("sad","父ちゃんは何も言わなかった。でも、あたしの試合を見に来たことは、一度もないんだ",{choice:[
    {t:"「いつか絶対、見に来てくれるよ」",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("happy","…もしその日が来たら、あたし、人生でいちばんきれいに蹴るよ")]},
    {t:"「タプティムの蹴りだって、コラートから生まれたんだよ」",fx:G2=>rgMeet(G2,"tabtim",3),then:[T("surprised","…!"),T("flustered","そんなこと言われたら、ナーガの階段で泣いちゃうじゃん")]},
    {t:"「とりあえず笑っておこう」",fx:G2=>rgMeet(G2,"tabtim",1),then:[T("happy","あはは、それは得意！")]}]}),
   {n:"nar",bg:"somtam_stall",t:"サッカー場の横のソムタム屋。タプティムは三つ目のスタンプを押して「カニ入りタムタイ うまさ唐辛子三本 雰囲気は十点満点」と書いた"},
   ...rgJealStep(G,"タプティム",0,"near"),
   ...card(G)]};};
 RG_PROV.ubon=(G,D)=>{const opp=REGION.oppName(G,"ubon");return {
  meet:[{n:"nar",bg:"mekong",t:"コーンジアム。濁ったメコン川と藍色のムーン川が合流し、二色の水が並んで流れている。タプティムは水辺のいかだの上で待っていた"},
   T("happy","ウボンだよ！あたし、この県をいちばん楽しみにしてたんだ"),
   ...rgProvTip(G,"ubon",[T("happy",`${opp}が使うのは、入安居ろうそくのヒジ。祭りのろうそくみたいに模様はきれいだけど、遅いんだ`),T("happy","ずっと前に出てくるなら、ヒジの打ち合いはだめ。下がって、足を蹴って歩けなくしちゃって")],"タプティム")],
  body:[T("happy","この二色の川はね、合流しても簡単には混ざらないの。並んで一キロも流れていくんだよ"),
   T("flustered","あたし、なんか二人の人みたいだなって… 一人はうるさくて、一人は静か。でも、同じほうへ行くの… あっ、あたし何言ってるんだろ。忘れて忘れて",{choice:[
    {t:"「うるさいほうはタプティムで、静かなほうは？」",fx:G2=>rgMeet(G2,"tabtim",3),then:[T("flustered","…教えない！その聞き方、ずるい！")]},
    {t:"「もう一回言って。聞き逃した」",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("pout","もう言わない！ …年に一回しか言えないの！")]},
    {t:"川と一緒に写真を撮ろうと誘う",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("happy","いいよ！色の境目に立って。片側ずつね… あはは")]}]}),
   {n:"nar",bg:"somtam_stall",t:"夕方、ムーン川のほとりのソムタム屋。タプティムは半皿食べてから、カードを出してスタンプを押した"},
   ...rgJealStep(G,"タプティム",0,"near"),
   ...card(G)]};};
 RG_DATE.udon=G=>[{n:"nar",bg:"night_isan",t:"その夜、市場の裏でモーラムシンの公演があった。タプティムがマネージャーの手を引き、人をかき分けて舞台の前に立った"},
   T("happy","この一座、ウドーンでいちばん盛り上がるんだよ！踊れる？踊れなくても平気。あたしが教える",{choice:[
    {t:"タプティムのまねをして踊る",fx:G2=>rgMeet(G2,"tabtim",3),then:[{n:"nar",t:"マネージャーは全部の振りでリズムをはずした。タプティムは座り込むほど笑った。でも、握った手は離さなかった"},T("happy","ロボットみたいな踊り！ …でも、好きだよ")]},
    {t:"舞台の横で、水を持って待つ",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("happy","マネージャーさんって、モーラムの舞台の前でもマネージャーなんだね、あはは。お水ちょうだい、喉からから")]},
    {t:"タプティムのために一曲リクエストする",fx:G2=>rgMeet(G2,"tabtim",2),then:[{n:"nar",t:"モーラムの歌手が舞台の真ん中で言った。「この曲は、前にいる赤い髪のお嬢さんへのリクエストだよ！」。タプティムの顔は、髪よりも赤くなった"}]}]})];
 RG_DATE.khonkaen=G=>[{n:"nar",bg:"reservoir",t:"夕暮れのブンケーンナコーンの湖畔。走る人で道がいっぱいだ。タプティムがコースを指さした"},
   T("happy","湖一周、勝負！負けたほうが、もち米と豚の串焼きおごりね！",{choice:[
    {t:"全力で走る",fx:G2=>rgMeet(G2,"tabtim",2),then:[{n:"nar",t:"マネージャーは大差で負けた。でも最後のところで、タプティムは走って戻り、隣に並んで走ってくれた"},T("happy","負けだよ！ …でも、あたしが自分で戻ってきたから、勝ちには数えないであげる、あはは")]},
    {t:"代わりに、ゆっくり歩きながら話そうと誘う",fx:G2=>rgMeet(G2,"tabtim",3),then:[T("happy","いいよ、歩こう …ほんとは、あたしも足が疲れてたんだ。言いたくなかっただけ")]},
    {t:"走る前から降参する",fx:G2=>rgMeet(G2,"tabtim",1),then:[T("pout","ずるい！ …豚の串焼き、十本買ってもらうからね")]}]})];
 RG_DATE.buriram=G=>[{n:"nar",bg:"night_isan",t:"タプティムに連れられて、小さなサッカー場の誰もいない観客席に座った。グラウンドの照明は、半分だけついている"},
   T("happy","あたし、広いところが好きなんだ。叫べるから。声の大きい人もね、疲れるんだよ。家に帰る前に、全部叫んじゃえる場所がいるの"),
   T("happy","叫んでみない？",{choice:[
    {t:"「タプティムがいちばん強い！」と叫ぶ",fx:G2=>rgMeet(G2,"tabtim",3),then:[T("flustered","…！なんであたしの名前を叫ぶの！管理人さんに聞こえちゃったよ！")]},
    {t:"シリチャイジムの応援を叫ぶ",fx:G2=>rgMeet(G2,"tabtim",2),then:[T("happy","あはは、ほんとにジムが好きなんだね。あたしも叫ぶ。「シリチャイ、ばんざーい… でもイサーンのトロフィーはあたしのもの！」")]},
    {t:"「タプティムが叫ぶのを聞いてるほうがいい」",fx:G2=>rgMeet(G2,"tabtim",2),then:[{n:"nar",t:"タプティムは声がかれるまで叫んだ。弟妹の学費のこと、痛い膝のこと、父のこと。それから、何もなかったみたいに笑って振り向いた"},T("happy","すっきりした！ラープ食べに行こ")]}]})];
 RG_DATE.ubon=G=>[{n:"nar",bg:"temple_dusk",t:"夜のトゥンシームアン。細かい彫刻の巨大な入安居のろうそくが、公園の真ん中に立っている。タプティムはもう三周目だった"},
   T("happy","このろうそく、彫るのに何か月もかかるんだって。ちょっとでも失敗したら、最初からやり直しなんだよ"),
   T("flustered","あたし、せっかちだから、ろうそくなんて一回も彫れたことないんだ… でも、あげたい人のためなら、あたしだって何か月でも待てると思う",{choice:[
    {t:"「誰を待ってるの？」",fx:G2=>rgMeet(G2,"tabtim",3),then:[T("flustered","…そんなにまっすぐ聞かれたら、なんて答えればいいの！")]},
    {t:"小さな彫刻ろうそくを買ってあげる",fx:G2=>rgMeet(G2,"tabtim",3),then:[{n:"nar",t:"帰り道、タプティムは小さなろうそくを両手でずっと持っていた。かばんには、入れようとしなかった"}]},
    {t:"「せっかちもいいよ。リングで蹴りが速いから」",fx:G2=>rgMeet(G2,"tabtim",1),then:[T("happy","そうだよ！マネージャーさんって、あたしのこといちばんわかってる、あはは")]}]})];
 RG_DATEP.tabtim=[
  G=>[{n:"nar",bg:"night_isan",t:"ホテルの前のソムタム屋がまだ開いていた。タプティムは三皿頼んだ"},T("happy","ここ、すっごくおいしい… あはははは、辛くて涙出てきた"),{n:"nar",t:"タプティムの笑い声が店じゅうに響く。でも、マネージャーがティッシュを差し出すと、少しのあいだ黙り込んだ"}],
  G=>[{n:"nar",bg:"night_isan",t:"ホテルの前のカラオケ屋。タプティムはルークトゥンを大声で歌い、甘いところになるとマネージャーにマイクを渡した"},T("flustered","ここ、マネージャーさんが歌って！ …会いたいってところ。あたし、照れて歌えないよ")],
  G=>[{n:"nar",bg:"night_isan",t:"夜通しの市場。タプティムは卵のフライパン焼きを二つ頼み、自分の分を食べ終わると、マネージャーの分をじっと見た"},T("happy","その目玉焼きが、あたしを見てるんだよ… あたしに食べてほしいんだって、あはは")]];
}

/* ---------- South: Chaba picks one shell a province for her brother's wind chime ---------- */
{const C=rgLine("chaba");
 const chime=(G)=>{const n=rgProvN(G,"south");return n>=4?[C("happy","…四つ、そろった"),C("flustered","プーケットで、ひもに通す …マネージャーさん、手伝って。トロフィー取りに来たとき"),{n:"nar",t:"チャバーの貝殻の風鈴、4/4そろう"}]
   :[{n:"nar",t:`チャバーの貝殻の風鈴 ${n}/4 · 次の貝殻は、ほかの県で待っている`}];};
 RG_PROV.chumphon=(G,D)=>{const opp=REGION.oppName(G,"chumphon");return {
  meet:[{n:"nar",bg:"phuket_beach",t:"朝のトゥンウアレーン海岸。色あせたサイドカーつきのバイクが砂の上に止まっている。チャバーは水辺にしゃがみ、ジムの車が止まるまで振り向かなかった"},
   C("happy","…着いた。チュムポーン。南部の入口"),
   ...rgProvTip(G,"chumphon",[C("happy",`${opp}は、かもめの急降下キック …上から来る。速い`),C("happy","…でも、降りたら、また飛ばないと。飛び上がるとき、入る")],"チャバー")],
  body:[{n:"nar",t:"チャバーはかがんで、オレンジがかったピンクの貝殻を一つ拾い、海水で洗って、太陽にかざした"},
   C("happy","…兄さんに"),
   C("happy","兄さん、長く家を出られない。だから、私が行くとこで、貝拾って持ってく。風鈴にする。窓に掛ける"),
   C("flustered","…四つの県で、四つ。そろったら、ひもに通す …探すの、手伝って。いい？",{choice:[
    {t:"かがんで、真剣に探すのを手伝う",fx:G2=>rgMeet(G2,"chaba",3),then:[{n:"nar",t:"十分後、マネージャーは少しゆがんだハート形の貝殻を差し出した。チャバーは長いこと見つめ、貝の袋ではなく、胸ポケットにしまった"},C("flustered","…これは、兄さんにはあげない")]},
    {t:"「お兄さん、きっと気に入るよ」",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","…うん。兄さん、海の音が好き")]},
    {t:"「どうしてお兄さんも連れてこないの？」",fx:G2=>rgMeet(G2,"chaba",1),then:[C("sad","…いつか。兄さんの脚が、よくなったら")]}]}),
   {n:"nar",t:"海岸を出る前、チャバーは何も言わずに小さなバナナを一房ずつ配った。マネージャーに渡すときだけ、口を開いた"},
   C("happy","…この房、いちばん甘い"),
   ...rgJealStep(G,"チャバー",0,"near"),
   ...chime(G)]};};
 RG_PROV.surat=(G,D)=>{const opp=REGION.oppName(G,"surat"),mali=rgInT(G,"mali");return {
  meet:[{n:"nar",bg:"market",t:"昼近く、ターピー川のほとりの市場。チャバーは牡蠣の屋台の前に立ち、ランブータンの袋を二つ持っていた"},
   C("happy","…スラート。チャイヤー、近い"),
   ...rgProvTip(G,"surat",[C("happy",`${opp}は、ドンサックの牡蠣殻ヒジ …ぴったり閉じる。貝みたいに`),C("happy","…自分で開くまで、待つ。ヒジを出したとき、下が空く")],"チャバー")],
  body:[{n:"nar",t:"チャバーがみんなに大きな牡蠣をむいてくれた。店の人が振り返るほど手が速い"},
   C("happy","…兄さんに教わった。子どもの頃"),
   ...rgIf(mali,[{n:"mali",with:"chaba",f:"happy",l:"casual",t:"チャバーお姉ちゃん、昔みたいに貝をむくの速いですね…"},C("happy","…食べて")]),
   C("happy","…むける？",{choice:[
    {t:"チャバーに一つむいてほしいと頼む",fx:G2=>rgMeet(G2,"chaba",3),then:[{n:"nar",t:"チャバーは皿でいちばん大きいのを選んでむき、ライムを搾り、揚げ玉ねぎをのせて、マネージャーの前に置いた。そのあいだ、一度も目を合わせなかった"}]},
    {t:"自分でむいてみる",fx:G2=>rgMeet(G2,"chaba",2),then:[{n:"nar",t:"ナイフが滑った。チャバーがマネージャーの手をつかんで止めた"},C("flustered","…不器用。むかなくていい。私がむく")]},
    {t:"お兄さんのことを聞く",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","…兄さん、貝むくの、村でいちばん。今でもうまい。座ってむける")]}]}),
   {n:"nar",t:"牡蠣殻の一枚が、内側に虹色の真珠の光を帯びていた。チャバーは水で洗い、ティッシュに包んでしまった"},
   ...rgJealStep(G,"チャバー",0,"near"),
   ...chime(G)]};};
 RG_PROV.nakhonsi=(G,D)=>{const opp=REGION.oppName(G,"nakhonsi");return {
  meet:[{n:"nar",bg:"phrathat",t:"ナコーンシータンマラートの大仏塔寺の前。金の先端の白い仏塔が、空高くそびえている。チャバーは木の下で待っていた。いつもの無表情で"},
   C("happy","…ナコーン。カレーご飯、おいしい。先に食べる。それから、しゃべる"),
   ...rgProvTip(G,"nakhonsi",[C("happy",`${opp}は、影絵芝居のパンチ …いっぱい動く。いっぱいだます。人形みたいに`),C("happy","…足を見る。手は見ない。足は、だまさない")],"チャバー")],
  body:[{n:"nar",bg:"nangtalung",t:"その午後、チャバーがみんなを古い影絵芝居の家へ連れていった。職人が牛の皮に模様を打ち抜き、道化の形を作っている"},
   C("happy","…私は、テーンが好き。無表情。笑わない。でも、お客さんは笑う",{choice:[
    {t:"「チャバーみたいだね」",fx:G2=>rgMeet(G2,"chaba",3),then:[C("flustered","…似てない"),{n:"nar",t:"でも店を出るとき、チャバーは小さなテーンの影絵人形を一つ買い、マネージャーに差し出した"}]},
    {t:"チャバーに影絵を動かしてもらう",fx:G2=>rgMeet(G2,"chaba",2),then:[{n:"nar",t:"チャバーはテーンの人形を動かし、低い南の声で言った。「シリチャイのマネージャー、テーンほどかっこよくない」。みんな大笑い。チャバーだけが、相変わらず無表情だった"}]},
    {t:"チャバーのお兄さんに影絵を買う",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","…兄さん、テーン好き。風鈴の隣に掛ける")]}]}),
   {n:"nar",bg:"phuket_beach",t:"帰り道、チャバーは町はずれの浜辺に寄った。長いことうつむいて探し、豹柄の貝殻を一つ拾い上げた"},
   ...rgJealStep(G,"チャバー",0,"near"),
   ...chime(G)]};};
 RG_PROV.songkhla=(G,D)=>{const opp=REGION.oppName(G,"songkhla");return {
  meet:[{n:"nar",bg:"samila",t:"夕方のサミラー海岸。金の人魚像が岩に座って髪をとかしている。チャバーは像の横で腕を組んで立っていた。同じくらい無表情で"},
   C("happy","…ソンクラー。いちばん遠い。運転、大丈夫？"),
   ...rgProvTip(G,"songkhla",[C("happy",`${opp}は、サミラーの人魚キック …蹴って下がる。下がって蹴る。波みたいに`),C("happy","…追わない。待つ。波は、自分で戻ってくる")],"チャバー")],
  body:[C("happy","…人魚の髪、触ると勉強できるようになるって。みんな触る"),
   C("flustered","…私も触った。高校三年の試験の前。落ちた",{choice:[
    {t:"思わず吹き出す",fx:G2=>rgMeet(G2,"chaba",2),then:[C("pout","…おかしい？"),{n:"nar",t:"チャバーはじろりとにらんだ。でも、口の端が少し動いた"}]},
    {t:"「もう一回触ってみなよ。全部の試合に勝てるように」",fx:G2=>rgMeet(G2,"chaba",3),then:[{n:"nar",t:"チャバーは手を伸ばして人魚の髪に触れ、それから振り返った"},C("flustered","…お願いした。マネージャーさんの分も")]},
    {t:"「試験は落ちたけど、地方王者になれたね」",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","…うん。そっちのほうがいい")]}]}),
   {n:"nar",t:"チャバーは波打ち際に下りて、小さな白い貝殻を一つ拾い、先にマネージャーに持たせた"},
   ...rgJealStep(G,"チャバー",0,"near"),
   ...chime(G)]};};
 RG_DATE.chumphon=G=>[{n:"nar",bg:"andaman",t:"夜のチュムポーンの河口。イカ釣り舟が緑の灯りをともし、海に浮かぶ町みたいに並んでいる。チャバーは桟橋に座って脚をぶらぶらさせていた"},
   C("happy","…兄さん、昔ああいう舟に乗ってた。私はここで待って、灯りを数えてた"),
   C("flustered","…今夜。一緒に数えて。いい？",{choice:[
    {t:"一緒に座って灯りを数える",fx:G2=>rgMeet(G2,"chaba",3),then:[{n:"nar",t:"数えたのは百四十二艘。チャバーは四十のところで、もう肩にもたれて眠っていた。マネージャーは一人で最後まで数えた"}]},
    {t:"「数え間違えてるよ。あそこは二艘」",fx:G2=>rgMeet(G2,"chaba",2),then:[C("pout","…最初から"),{n:"nar",t:"チャバーは三回数え直した。わざと間違えているみたいに"}]},
    {t:"焼きイカを買ってきて、座って食べる",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","…いい試合")]}]})];
 RG_DATE.surat=G=>[{n:"nar",bg:"night_south",t:"ターピー川沿いの歩行者天国。チャバーはぬいぐるみ屋の前を通り、丸いアザラシの前で三秒立ち止まって、何もなかったみたいにまた歩き出した",choice:[
    {t:"戻って買ってあげる",fx:G2=>rgMeet(G2,"chaba",3),then:[C("flustered","…ほしくなんか、なかった"),{n:"nar",t:"でもチャバーは、ホテルの前まで、アザラシのぬいぐるみをぎゅっと抱いていた"}]},
    {t:"「あれ、好きなの？」",fx:G2=>rgMeet(G2,"chaba",2),then:[C("flustered","…別に"),C("flustered","…ちょっとだけ")]},
    {t:"気づかないふりをする",fx:G2=>rgMeet(G2,"chaba",1),then:[{n:"nar",t:"ホテルに着くまでに、チャバーはあと二回、ぬいぐるみ屋を振り返った"}]}]}];
 RG_DATE.nakhonsi=G=>[{n:"nar",bg:"night_south",t:"ナコーンの夜更けのお茶屋。サッカーを見る客で店はいっぱいだ。チャバーは熱いお茶を二杯と、マタバを一皿頼んだ"},
   C("happy","…お茶屋。南の人は、何でもここでしゃべる。政治。ムエタイ。犬"),
   C("happy","…何の話、する？",{choice:[
    {t:"「チャバーの話」",fx:G2=>rgMeet(G2,"chaba",3),then:[C("flustered","…私の話。何もない"),{n:"nar",t:"でもチャバーは、出会ってからいちばん長く自分の話をした。まるまる五文。家の猫のこと、兄のこと、海のこと。それから止まって、赤くなった"}]},
    {t:"「ムエタイの話」",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","…いいよ。一晩中しゃべれる"),{n:"nar",t:"二人は紙ナプキンに作戦を描いて、テーブルを埋めつくした"}]},
    {t:"「しゃべらなくていいよ。座ってるだけで」",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","…そういうの、好き")]}]})];
 RG_DATE.songkhla=G=>[{n:"nar",bg:"night_south",t:"夜のソンクラー旧市街。古い中華風の建物にオレンジの灯り。チャバーは壁の絵の前で足を止めた。二人の子どもがバイクに二人乗りしている"},
   C("happy","…私と兄さんみたい。子どもの頃の"),
   C("flustered","…写真、撮って。絵の横に立つから",{choice:[
    {t:"撮ってあげて、それから一緒に撮ってもいいか聞く",fx:G2=>rgMeet(G2,"chaba",3),then:[{n:"nar",t:"二人の写真。チャバーは半歩離れて立っていた。でもシャッターの瞬間、ぴったりくっついてきた"}]},
    {t:"いろんな角度で撮ってあげる",fx:G2=>rgMeet(G2,"chaba",2),then:[C("happy","…この角度、いい。兄さんに送る")]},
    {t:"「笑ってよ」",fx:G2=>rgMeet(G2,"chaba",2),then:[{n:"nar",t:"チャバーは目が細くなるほど大きく笑った。写真で笑うのは初めてだ。消そうとして慌てて見せてと言ったが、マネージャーは渡さなかった"}]}]})];
 RG_DATEP.chaba=[
  G=>[{n:"nar",bg:"andaman",t:"ホテルの前の浜辺。夜の海は静かで、波の音だけがする"},C("happy","…夜の海、きれい"),{n:"nar",t:"チャバーはもう何も言わなかった。でも、水が足首に届くまで、隣に立っていた"}],
  G=>[{n:"nar",bg:"andaman",t:"チャバーがサイドカーで、町はずれの岬へ連れていってくれた。海から月が昇るのを見るために"},C("happy","…しゃべらなくていい。見るだけ"),{n:"nar",t:"月が水から全部顔を出した。チャバーは、マネージャーが見ているかどうか確かめ、すぐ前に向き直った"}],
  G=>[{n:"nar",bg:"night_south",t:"ホテルの前のロティ屋。チャバーはバナナロティを二皿頼み、二皿ともマネージャーの前に置いた"},C("happy","…全部食べて。細い")]];
}
/* ---------- Central: Alicia shoots one vlog episode a province ---------- */
{const A=rgLine("alicia");
 const vlog=(G)=>{const n=rgProvN(G,"central");return n>=4?[A("happy","四回そろいましたね！特別編は… アユタヤで撮ります。あなたがトロフィーを取りに来る日に"),A("flustered","そのときは、カメラを切ります。チャンネルには載せない回です… 見る人は、一人だけ"),{n:"nar",t:"アリシアのVlog「シリチャイジムと四つの県」、4/4話そろう"}]
   :[{n:"nar",t:`アリシアのVlog「シリチャイジムと四つの県」 ${n}/4 · 次の回は、次の県で撮影`}];};
 RG_PROV.lopburi=(G,D)=>{const opp=REGION.oppName(G,"lopburi");return {
  meet:[{n:"nar",bg:"lopburi_monkeys",t:"ロッブリーのプラカーン祠の前。アリシアはサングラスをかけ、手ぶれ防止の棒につけたカメラを持って立っている。猿が二匹、肩に座っていた"},
   A("happy","Welcome to Lopburi～笑わないでくださいね！この猿、勝手に乗ってきたんです。コンテンツの一部にするつもりなんて、ありませんでした！"),
   ...rgProvTip(G,"lopburi",[A("happy",`${opp}は、猿だましのパンチが得意です。物を奪い合う猿みたいに、左へ右へフェイントをかけてきます`),A("happy","でも、本当に打つのは三回だましたあとです。心の中で数えて、三回目でよけてくださいね")],"アリシア")],
  body:[A("happy","新しい企画があるんです。Vlogシリーズ「シリチャイジムと四つの県」。県に行くたびに、一回ずつ撮ります"),
   A("flustered","あなたにしょっちゅう会いたいからじゃありませんよ！スポンサーに頼まれて… ファンに頼まれて… みんなに頼まれたんです"),
   {n:"nar",t:"肩の猿がアリシアのサングラスをつかんで、仏塔の上へ逃げていった",choice:[
    {t:"走ってサングラスを取り返す",fx:G2=>rgMeet(G2,"alicia",2),then:[{n:"nar",t:"マネージャーはバナナ一房とサングラスを交換した。猿は満足そうだった。アリシアはもっと満足そうだった"},A("flustered","…このシーンは、私だけで見ます。チャンネルには載せません")]},
    {t:"猿を追いかけるアリシアを撮る",fx:G2=>rgMeet(G2,"alicia",2),then:[A("pout","投稿禁止です！ …投稿するなら、主演は私だってクレジットを入れてくださいね")]},
    {t:"「サングラスがないほうが、きれいだよ」",fx:G2=>rgMeet(G2,"alicia",3),then:[A("flustered","…！配信、ついてないですよね？ついてませんよね！？")]}]},
   ...rgJealStep(G,"アリシア",0,"near"),
   ...vlog(G)]};};
 RG_PROV.suphan=(G,D)=>{const opp=REGION.oppName(G,"suphan");return {
  meet:[{n:"nar",bg:"suphantower",t:"スパンブリーの真ん中の高い塔、その展望階。アリシアはガラスに寄り、果てしない田んぼへカメラを向けていた"},
   A("happy","Good morning！ここから、スパンブリー全体が見えるんです… この回は、壮大に始めないと"),
   ...rgProvTip(G,"suphan",[A("happy",`${opp}は、スパンブリーの母技キックを使います。教科書どおりの蹴りで、失敗がありません`),A("happy","でも、教科書は教科書です。毎回同じタイミングで蹴るので、つかめれば全部返せますよ")],"アリシア")],
  body:[{n:"nar",bg:"market",t:"その午後のサームチュック市場。ターチーン川沿いの百年続く木造の市場だ。アリシアは昔ながらの喫茶店を撮り、お菓子屋を撮り、床屋を撮った。自分以外の全部を"},
   A("sad","知ってますか。私のチャンネルでいちばん多いコメント、「きれいだけど、戦えない」なんです。毎日六時間練習してるのに、まだそう書く人がいます"),
   A("sad","だから、ほかの人を撮るほうが好きなんです",{choice:[
    {t:"「じゃあ、今日はこっちがアリシアを撮るよ」",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"nar",t:"マネージャーはカメラを持って、市場じゅうアリシアについて回った。彼女は十分間、人形みたいにぎこちなく歩き、熱いお菓子をかじったとき、やっと自然に笑い出した"},A("flustered","…この動画、私が持っておきますね。チャンネルには載せません")]},
    {t:"「本当に戦うところを見た人は、誰もそんなこと書かないよ」",fx:G2=>rgMeet(G2,"alicia",2),then:[A("happy","…もう私に殴られたことがあるみたいな言い方ですね")]},
    {t:"「コメントを読むの、少し減らしたほうがいいよ」",fx:G2=>rgMeet(G2,"alicia",1),then:[A("pout","わかってます… でも、できません。私の仕事は、コメントなので")]}]}),
   ...rgJealStep(G,"アリシア",0,"near"),
   ...vlog(G)]};};
 RG_PROV.phetchaburi=(G,D)=>{const opp=REGION.oppName(G,"phetchaburi");return {
  meet:[{n:"nar",bg:"hill",t:"ペッチャブリーの宮殿山、ケーブルカーの駅。アリシアはカスタード菓子の箱を五つ重ねて持ち、立って待っていた"},
   A("happy","ペッチャブリーです！いちばん有名なカスタード菓子、朝から並ばないと買えないんですよ… 私が並んだんじゃありません。アシスタントが …わかりました、私が並びました。一時間半"),
   ...rgProvTip(G,"phetchaburi",[A("happy",`${opp}は、ペッチャブリー宮殿山のヒザです。山を登るみたいに高く上がって、すごく重いですよ`),A("happy","毎回、先に首を引っぱってきます。手が首に触れたら、すぐヒジで押しのけて。待っちゃだめです")],"アリシア")],
  body:[{n:"nar",t:"宮殿山の頂上。風が強く、ペッチャブリーの町が全部見下ろせる。アリシアはカメラを立て、それからそっと置いた。録画は押さなかった"},
   A("sad","今朝、ナーガの人から電話がありました。またリーグの契約のことで。Vlogを撮ってるって言って、切りました"),
   A("sad","ときどき、普通の選手になりたいなって思うんです。誰にも知られてなくて、練習が終わったら山の上でお菓子を食べて。カメラなしで",{choice:[
    {t:"「今もカメラはないよ」",fx:G2=>rgMeet(G2,"alicia",3),then:[A("flustered","…本当ですね"),{n:"nar",t:"アリシアはカスタード菓子を取って大きくかじり、口の端につけたまま笑った。誰に見られても、気にしなかった"}]},
    {t:"「みんながアリシアを知ってるのは、強いからだよ」",fx:G2=>rgMeet(G2,"alicia",2),then:[A("happy","…あなたって、私の聞きたいことを言うのが好きですね")]},
    {t:"カスタード菓子を分けて食べる",fx:G2=>rgMeet(G2,"alicia",2),then:[A("happy","その箱、あなたのです。タロイモ味を選んでおきました… タロイモが好きだって覚えてたわけじゃありませんよ。偶然です")]}]}),
   ...rgJealStep(G,"アリシア",0,"near"),
   ...vlog(G)]};};
 RG_PROV.chanthaburi=(G,D)=>{const opp=REGION.oppName(G,"chanthaburi");return {
  meet:[{n:"nar",bg:"market",t:"土曜の朝、チャンタブリーの宝石市場。商人たちが通りいっぱいに宝石をのぞいている。アリシアは机の前に座り、目利きみたいに小さなルーペをつけていた"},
   A("happy","今日は皆さんに、本物の宝石の見分け方を教えます！ …本当はわからないんですけど、ルーペを持つとわかる人に見えますよね"),
   ...rgProvTip(G,"chanthaburi",[A("happy",`${opp}は、マンゴスチンの皮パンチです。ガードがマンゴスチンの皮みたいに固くて、破りにくいんです`),A("happy","皮は叩かなくていいです。足を蹴り続けて。皮がどんなに固くても、足は柔らかいままですから")],"アリシア")],
  body:[{n:"nar",bg:"river",t:"その午後、アリシアがチャンタブーン川辺の集落を案内してくれた。古い木の家が川沿いに続き、向こう岸には大きな教会がある"},
   A("happy","十五のとき、ここで練習合宿をしたんです。きれいじゃなくて、強いって言ってもらえたのは、そのときが初めてでした"),
   A("flustered","…言ってくれたのは、マンゴスチン売りのおばさんです、あはは。毎日練習を見に来て、ただで一日一袋くれました",{choice:[
    {t:"そのマンゴスチン売りのおばさんを、一緒に探しに行こうと誘う",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"nar",t:"マンゴスチンの屋台は、今も同じ場所にあった。おばさんはすぐアリシアに気づいて「重いパンチのお嬢ちゃん！」と叫んだ。アリシアは子どもみたいに駆け寄って抱きついた"}]},
    {t:"「きれいじゃなくて、強いと思うよ」",fx:G2=>rgMeet(G2,"alicia",2),then:[A("pout","…全然きれいじゃないんですか"),A("flustered","冗談です！ …ありがとうございます")]},
    {t:"Vlogの撮影を手伝う",fx:G2=>rgMeet(G2,"alicia",1),then:[A("happy","いいですよ！ここ、光がきれいです。あなたはあそこに立ってください… フレームの中に")]}]}),
   ...rgJealStep(G,"アリシア",0,"near"),
   ...vlog(G)]};};
 RG_DATE.lopburi=G=>[{n:"nar",bg:"lopburi_night",t:"プラプラーンサームヨートの前の深夜カフェ。猿が電線の上に、ビーズみたいに並んで寝ている。アリシアは座ったときから、スマホを伏せて置いていた"},
   A("happy","今夜は配信も、撮影も、投稿もなし… 普通の人のデートがどんなものか、試してみます"),
   A("flustered","…デートじゃありません！コーヒーを飲みに来たって意味です！",{choice:[
    {t:"「普通の人は、ただ座って話すだけだよ」",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"nar",t:"二人は店が閉まるまで話した。アリシアは一度もスマホに触らなかった"}]},
    {t:"「デートでもいいよ」",fx:G2=>rgMeet(G2,"alicia",3),then:[A("flustered","…！あなたが言ったんですからね。私は言ってません。覚えておいてください")]},
    {t:"電線の上の猿を撮る",fx:G2=>rgMeet(G2,"alicia",1),then:[A("pout","私の代わりにあなたが撮るんですか… いいですけど、送ってくださいね")]}]})];
 RG_DATE.suphan=G=>[{n:"nar",bg:"fair",t:"今夜のワット・パーレーライの縁日は大混雑。観覧車がゆっくり回っている。アリシアは何も聞かずにチケットを二枚買ってきた"},
   {n:"nar",t:"ゴンドラがちょうどいちばん上で止まった。冷たい風が吹き、アリシアは手すりをぎゅっとつかんだ"},
   A("flustered","高いところが怖いんじゃありませんよ… ここで長く止まってるのが怖いだけです",{choice:[
    {t:"握手の手を差し出す",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"nar",t:"アリシアは下に着くまで手をぎゅっと握っていた。それからとても速く離して、髪を直すふりをした"}]},
    {t:"町じゅうの灯りを指さして見せる",fx:G2=>rgMeet(G2,"alicia",2),then:[A("happy","…きれい。撮らなくても覚えていられますね")]},
    {t:"ふざけてゴンドラを揺らす",fx:G2=>rgMeet(G2,"alicia",1),then:[A("angry","…！下りたらアッパーカット一発ですからね！")]}]})];
 RG_DATE.phetchaburi=G=>[{n:"nar",bg:"sea",t:"夜のチャアム海岸。海鮮の店の灯りが浜辺に並んでいる。アリシアは白いブーツを脱いで手に持ち、砂の上を裸足で歩いた"},
   A("happy","このブーツ、棚の中でいちばん高いんです。でも、履くといちばん足が痛い… 有名になるのと同じですね",{choice:[
    {t:"「じゃあ、ブーツを持つよ」",fx:G2=>rgMeet(G2,"alicia",2),then:[A("happy","…浜辺で靴を持ってもらうなんて。視聴者が見たら、チャンネルじゅう悲鳴ですよ… 誰も見てなくてよかった")]},
    {t:"自分も靴を脱いで、一緒に裸足で歩く",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"nar",t:"波が二人の足首まで上がってきた。アリシアは小さく悲鳴を上げ、それから、どの配信のときよりも大きな声で笑った"}]},
    {t:"「有名だから、強いってこともみんなに見てもらえるんだよ」",fx:G2=>rgMeet(G2,"alicia",1),then:[A("happy","…前向きな人ですね")]}]})];
 RG_DATE.chanthaburi=G=>[{n:"nar",bg:"night_central",t:"チャンタブーン川辺の古い木の家の菓子屋。アリシアは卵菓子を二袋頼み、いつになく長く黙っていた"},
   A("happy","一つ聞いてもいいですか。ジムのマネージャーとして答えるのは禁止です"),
   A("flustered","もし私が王者じゃなくて、チャンネルもなくて、見てくれる人もいなかったら… それでも、一緒に歩いてくれますか",{choice:[
    {t:"「歩くよ」",fx:G2=>rgMeet(G2,"alicia",3),then:[A("flustered","…答えるのが速すぎます。全然考えてないでしょう"),A("happy","…でも、考えなかったのがうれしいです")]},
    {t:"「絶対来るよ。でも、お菓子代は自分で払ってもらうかな」",fx:G2=>rgMeet(G2,"alicia",2),then:[A("happy","あはは、もう… いいですよ。この卵菓子は、私のおごりです")]},
    {t:"「どうしてそんなこと聞くの？」",fx:G2=>rgMeet(G2,"alicia",1),then:[A("pout","…もう聞きません")]}]})];
 RG_DATEP.alicia=[
  G=>[{n:"nar",bg:"night_central",t:"川辺の喫茶店。アリシアはパーティーに出るみたいにおしゃれをして、向かいに座っていた"},A("happy","誤解しないでくださいね。一緒に歩いてくれる人がほしかっただけです。今夜は、カメラも切ってあります…"),{n:"nar",t:"アリシアは一晩中スマホを伏せて置き、一度も手に取らなかった"}],
  G=>[{n:"nar",bg:"night_central",t:"町の真ん中の商業ビルは、まだ開いていた。アリシアはマネージャーを服屋に引っぱり込み、一着ずつ体に当てていく"},A("flustered","これですね。私の好みだからじゃありませんよ。私のジャケットと色が合うだけです")],
  G=>[{n:"nar",bg:"night_central",t:"川辺のアイスクリーム屋。アリシアが写真を二十枚撮るあいだに、アイスはどろどろに溶けた"},A("pout","笑わないでください！ …垂れる前に、食べるの手伝って")]];
}

/* ---------- v1.91.121 (Man): off-schedule fights — a champion's own trouble spills into a camp trip ----------
   2nd+ trip to her region (not the trip that first met her), first hotel night, once; before she joins the camp.
   Consecutive bouts, the player sends someone from the travelling party for each, no lingering injury; a loss or a retreat = try again on a later trip. */
if(typeof QK!=="undefined")Object.assign(QK,{
  jl1:{fst:"pressure",name:"黒い革ジャンのジンロンの手下",sprite:"rg_jinlong1",lvl:-1,tilt:{punch:1.5,power:1,iq:-2,guard:-1,comp:-1},color:"#3c6e5a",grp:"gang"},
  jl2:{fst:"inside",name:"ロン兄貴の右腕",sprite:"rg_jinlong1",lvl:-.2,tilt:{punch:1,knee:1.5,power:1,iq:-1},color:"#2f5546",grp:"gang"},
  jl3:{fst:"power",name:"ロン兄貴 ジンロンのならず者の頭",sprite:"rg_jinlong2",lvl:.6,tilt:{power:2,punch:1.5,dur:1,foot:-1},color:"#c9a227",grp:"gang"}});
const RG_SIDE={
 north:{cid:"baibua",bg:"camp_buatasao",ring:"bg_camp_buatasao.webp",title:"予定外の試合 · ブア・ターサオのスパの前",
  foes:[{qk:"jl1",t:"どこのジムだか知らねえが、こっちは電柱を蹴り折ったことがあるんだぜ"},{qk:"jl2",t:"もうへとへとか？おまえらの次のやつも、眠らせてやるよ"},{qk:"jl3",t:"最初の二人は弱かった。俺はあいつらみたいに弱くねえ"}],
  between:["次の手下が袖をまくって、ロープをまたいで上がってきた","ロン兄貴がスーツの上着を脱ぎ捨て、自分でリングに上がってきた"],
  intro:G=>[{n:"nar",t:"夕暮れ。みんながホテルに戻ったとたん、マネージャーのスマホが鳴った。バイブアからだ"},
   {n:"baibua",f:"sad",l:"casual",t:"マネージャーさん… ジンロンのならず者が、またスパの前に来たんです。ワゴン車いっぱいの人数で"},
   {n:"baibua",f:"sad",l:"casual",t:"父が、膝が痛いのに出ていこうとしてるんです。私じゃ止められません"}],
  go:"「そこで待ってて。今、みんなで行くから」",no:"「今夜はみんな疲れ切ってて。ごめんね」",
  noT:G=>[{n:"baibua",f:"sad",l:"casual",t:"…大丈夫です、わかります。ジムは、まず自分たちの選手を大事にしないと"},{n:"nar",t:"先に電話を切ったのはバイブアだった。切れる直前まで、怒鳴り声が聞こえていた"}],
  arrive:G=>[{n:"nar",bg:"camp_buatasao",t:"空がまだ赤いうちに、ジムの車がブア・ターサオの路地に入った。黒い革ジャンの男が五、六人、赤いスプレーをかけられたマッサージ店の看板を囲んでいる"},
   {n:"npc",who:"ジンロンの手下",t:"どこのジムだ、おまえら。関係ないやつは引っ込んでろ"},
   {n:"baibua",f:"angry",l:"casual",t:"うちの土地は売りません！ほしいなら、ジムの裏のリングに上がって、自分で取りに来なさい！"},
   {n:"npc",who:"ロン兄貴",t:"いいだろう。三試合だ。全部勝ったら、ひとまず引いてやる。一つでも負けたら、おまえの親父がサインするまで毎晩来るぜ"},
   {n:"coach",t:"ジムの裏の練習リングなら使える。準備のできたやつから上がれ。疲れすぎとるなら無理するな"}],
  win:G=>[{n:"nar",t:"ロン兄貴が練習リングの真ん中に倒れた。手下たちが両脇を抱え、慌ててワゴン車に押し込んだ"},
   {n:"npc",who:"ロン兄貴",img:"hialong_angry",t:"覚えてろ！ジンロンの社長が、これで済ますと思うなよ！"},
   {n:"nar",t:"リングの横に、スマホが一台落ちていた。画面はまだついている。最後のメッセージは「ジンロンの社長」から。「親父が売る気になるまで、もっと騒がせろ。報酬は一晩五千」"},
   {n:"baibua",f:"surprised",l:"casual",t:"これ… リゾートがならず者を雇った証拠です！",choice:[
    {t:"写真を撮っておこう。明日の朝、一緒に警察へ届けに行こう",fx:G2=>{rgMeet(G2,"baibua",4);G2.region.side.north.how="police";},then:[{n:"baibua",f:"flustered",l:"casual",t:"一緒に、ですか… はい。朝早くから、警察署の前で待ってますね"}]},
    {t:"地元の記者に送ろう。県じゅうに知らせるんだ",fx:G2=>{rgMeet(G2,"baibua",3);G2.region.side.north.how="news";},then:[{n:"baibua",f:"happy",l:"casual",t:"誰が騒がせてたのか、チェンマイじゅうに知ってもらう… いいですね。恥ずかしくて、もう来られなくなります"}]}]},
   {n:"nar",t:"バイブアの父が足を引きずりながら家から出てきて、ジムのみんなに一人ずつ手を合わせた"},
   {n:"baibua",f:"happy",l:"casual",t:"ありがとうございます、皆さん… シリチャイジムが、本当に助けに来てくれました"}],
  lose:G=>[{n:"npc",who:"ロン兄貴",t:"はは！ムエタイジムもこんなもんか。明日また来るぜ！"},
   {n:"baibua",f:"sad",l:"casual",t:"大丈夫です。みんな、もうけがしてます。帰って休んでください… 来てくれただけで、うれしかったです"},
   {n:"coach",t:"次に北部へ来たとき、お返ししようね"}],
  /* v1.91.126 (Man): the massage minigame, then Krerk's offer — she turns it down */
  after:(G,T,cb)=>{const ids=[...new Set(T.sideFought||[])];
   playScene([{n:"baibua",f:"sad",l:"casual",t:"みんな、あざだらけです… 先にスパへ入ってください。私が揉みますから"},
    {n:"baibua",f:"flustered",l:"casual",t:"マネージャーさんも手伝ってくださいね。筋の押さえ方を教えますから。けがした人が多くて、私の手だけじゃ足りないんです"}],()=>RG_MAS.open(ids,q=>playScene([
    {n:"baibua",f:q!=null&&q>=.6?"happy":"flustered",l:"casual",t:q!=null&&q>=.6?"マネージャーさんの手、前からやってた人みたいに正確です… 母が絶対雇いたがりますよ":"ちょっと力が強いですけど、みんな気持ちよく寝ちゃいました。合格です"},
    {n:"nar",t:"マッサージが終わらないうちに、長い黒塗りの車がスパの前に止まった。ヘッドライトが竹のすだれを通して差し込んでくる"},
    {n:"nar",show:[{id:"npc:krerk"}],t:"クルーク・ナーガが後部座席から降りてきた。濃い色のスーツには、しわ一つない"},
    {n:"npc",who:"クルーク氏",t:"夜分に失礼します。ジンロンのリゾートの件は、先月から耳にしていました"},
    {n:"npc",who:"クルーク氏",t:"バイブアさん。ナーガリーグに署名してくだされば、私が電話を一本かけます。明日から、この土地に手を出す者は誰もいなくなる。ジムも、スパも、お母さんの蓮池も、すべて安全です"},
    {n:"nar",show:[{id:"baibua",l:"casual"}],t:"バイブアは服の裾をぎゅっと握り、一瞬マネージャーを見た",choice:[
     {t:"何も言わず、バイブア自身に決めさせる",fx:G2=>rgMeet(G2,"baibua",2)},
     {t:"「うちのジムなら助けられるよ。バイブアが何かと引き換えにしなくても」",fx:G2=>rgMeet(G2,"baibua",3)}]},
    {n:"baibua",f:"happy",l:"casual",t:"ありがとうございます、クルークさん。でも、うちの家は、自分で守りたいんです… 今夜、隣に立ってくれた人たちと一緒に"},
    {n:"npc",who:"クルーク氏",t:"お答えを尊重しますよ"},
    {n:"npc",who:"クルーク氏",t:"ですが、覚えておいてください。運は、いつもいい人の味方をするとは限りません …それは、私が誰よりも知っています"},
    {n:"nar",show:[{id:"baibua",l:"casual"}],t:"黒塗りの車は、ゆっくりと路地を下がっていった。バイブアは、テールランプが見えなくなるまでじっと立っていた。手はまだ震えている"},
    {n:"baibua",f:"flustered",l:"casual",t:"もう少しで、はいって言っちゃうところでした… マネージャーさんが、ここに立っててくれなかったら"}],cb,{bg:"camp_buatasao",look:"casual"})),{bg:"camp_buatasao",look:"casual"});},
  /* the trouble ends: the evidence works, the resort backs off */
  done:(G,how)=>addMail(G,{kind:"letter",from:"バイブア",title:"ブア・ターサオからの知らせ",body:how==="news"?
   "マネージャー様\n\nチェンマイの新聞の一面に載りました。「リゾート、ならず者を雇って地元のスパに嫌がらせ」。県じゅうの人が広めてくれて、ジンロンのリゾートは謝罪して、土地を買う話も取り下げました。\n\n母が、ジムのみんなに無料のマッサージ券を送りなさいって。一生使えますよ。\n\nバイブア":
   "マネージャー様\n\n警察がジンロンの社長を取り調べに呼びました。あのスマホのメッセージがはっきりしていて、言い逃れできなかったそうです。今朝、リゾートから、土地を買う話を取り下げるって書類が来ました。\n\nマネージャーさんが、私と警察署の前で待ってくれた日、父が車の窓から見てたんです… 父は一日中、にこにこしてました。\n\nバイブア"})}};
if(typeof QK!=="undefined")Object.assign(QK,{
  wn1:{fst:"pressure",name:"お祭りのタンクトップ男",sprite:"rg_chaytrae1",lvl:-1.1,tilt:{punch:1.5,power:1,iq:-2,guard:-1.5},color:"#c8283c",grp:"gang"},
  wn2:{fst:"power",name:"焼酎パンチのトーン",sprite:"rg_chaytrae1",lvl:-.3,tilt:{power:2,punch:1,dur:1,speed:-1,iq:-1},color:"#8a1f2a",grp:"gang"},
  wn3:{fst:"inside",name:"スアダーン お寺のリングの三期王者",sprite:"rg_chaytrae2",lvl:.5,tilt:{punch:1.5,knee:1.5,power:1,iq:-.5},color:"#5a1420",grp:"gang"}});
RG_SIDE.isan={cid:"tabtim",bg:"fair",ring:"bg_fair_fest.webp",title:"予定外の試合 · お祭りのリング",
  foes:[{qk:"wn1",t:"女がお寺のリングに上がるのか？優しく打ってやるよ、お嬢ちゃん"},{qk:"wn2",t:"さっきのは足が滑っただけだ。こいつは滑らねえぞ"},{qk:"wn3",t:"三期のあいだ、俺の前で最後まで立ってた女は一人もいねえ"}],
  between:["スアダーンの子分が草履を脱ぎ捨て、ロープをくぐって上がってきた","スアダーンが酒のコップを投げ捨て、自分でリングに上がった。お祭りの見物人が全員立ち上がる"],
  intro:(G,D)=>[{n:"nar",t:"日が暮れた頃、マネージャーのスマホにタプティムからメッセージが来た。お祭りの真ん中のリングの写真で、柱に色とりどりの電球が巻いてある"},
   {n:"tabtim",f:"happy",l:"casual",t:`マネージャーさん！今夜の${D.name}のお祭りで、うちの兄ちゃんたちが見せ試合に呼ばれてるんだ。遊びにおいでよ。焼きつくね団子、あたしがおごる！`}],
  go:"「行くよ。みんなも連れていくね」",no:"「今夜は休ませて」",
  noT:G=>[{n:"tabtim",f:"pout",l:"casual",t:"そっか… 平気平気、また今度ね。つくね団子、一本取っとくから"}],
  arrive:G=>[{n:"nar",bg:"fair",t:"お祭りは肩がぶつかるほどの大混雑。向こうの舞台からモーラムシンが聞こえる。リングの横で、大柄な男二人が人だかりに囲まれ、写真を頼まれていた"},
   {n:"tabtim",f:"happy",l:"casual",t:"あれがペット兄ちゃんとニン兄ちゃん。あたしの兄ちゃんたちだよ。あたしより有名なの、あはは"},
   {n:"npc",who:"ペット兄ちゃん",t:"…来たか、タプティム。話してたチェンマイのジムってのは、これだな"},
   {n:"npc",who:"ニン兄ちゃん",t:"女のジムを連れてお祭り見物か？このリングは本物の試合をするところだぞ、タプティム。写真を撮ってもらうために、きれいに蹴るところじゃない"},
   {n:"nar",t:"ニン兄ちゃんは、赤いネオンの線が入った黒いジャケットを着ていた。袖には細かい鱗の模様が続いている"},
   {n:"nar",t:"誰かが言い返す前に、タンクトップの男が五、六人、割り込んできた。先頭は、焼酎のコップを持った顔にしみのある男だ"},
   {n:"npc",who:"スアダーン",t:"おおっ、イサーンの一の紅玉のタプティムが、女のジムを車いっぱい連れてきたぞ。女のムエタイなんて見世物だろ。なあ、ニン兄貴"},
   {n:"npc",who:"ニン兄ちゃん",img:"nil_smirk",t:"おまえが言ったんだ。俺は言ってない"},
   {n:"tabtim",f:"angry",l:"casual",t:"…ニン兄ちゃん、一緒になって笑ってるの？",mk:"nil"},
   {n:"npc",who:"お祭りのリングアナウンサー",img:"caster_shout",t:"ご来場の皆さん！番外の特別試合だ！チェンマイから来た女子ジムが、お祭りの男たちに三連戦を挑むぞ！応援してやってくれ！"},
   {n:"coach",t:"誰の名前も賭けんでいい。上がって、見せてやれば十分だ。準備のできたやつから上がれ"}],
  win:G=>[{n:"nar",t:"スアダーンがお寺のリングの真ん中で、仰向けに倒れた。モーラムをかき消すほどの大歓声が上がる。子分たちは頭をピックアップに担ぎ込み、全員で逃げていった"},
   {n:"tabtim",f:"happy",l:"casual",t:"見た！？女のムエタイが見世物だって！？あはは …マネージャーさん、ほんとにありがとね"},
   {n:"npc",who:"ニン兄ちゃん",t:"お祭りの酔っぱらいに勝ったくらいで、強いつもりか"},
   {n:"npc",who:"ニン兄ちゃん",img:"nil_smirk",t:"俺はもうナーガリーグと契約した、タプティム。来年は国際大会のリングに上がる。おまえはどうせ、こうやってお祭りで蹴ってるんだろうがな"},
   {n:"tabtim",f:"sad",l:"casual",t:"…ナーガリーグ。いつ契約したの。父ちゃんは知ってるの"},
   {n:"npc",who:"ニン兄ちゃん",t:"知ってる。喜んでるよ。息子が海外に行くんだからな"},
   {n:"nar",t:"ニン兄ちゃんは人混みの中へ消えていった。タプティムはじっと立っていた。お祭りの色とりどりの灯りが、その目に映っている"}],
  lose:G=>[{n:"npc",who:"スアダーン",t:"ほらな。女のムエタイなんて、見世物だ！"},{n:"npc",who:"ニン兄ちゃん",img:"nil_smirk",t:"言っただろ"},
   {n:"tabtim",f:"sad",l:"casual",t:"平気だよ… みんなけがしちゃったね。こんな目にあわせて、ごめんね"},{n:"coach",t:"次にイサーンへ来たときも、このリングはここにあるよ"}],
  after:(G,T,cb)=>playScene([
    {n:"nar",t:"お祭りが静まり始めた頃、ペット兄ちゃんがタプティムの前で足を止めた。手には竹のロケット。ナーガの絵が手描きしてある"},
    {n:"npc",who:"ペット兄ちゃん",t:"父ちゃんのロケットだ。今年は腰が悪くて、自分じゃ上げられない。預かってきた"},
    {n:"npc",who:"ペット兄ちゃん",t:"毎年、俺が代わりに上げてる。今年は… タプティム、おまえが父ちゃんの代わりに上げろ"},
    {n:"tabtim",f:"surprised",l:"casual",t:"あたしが？… ペット兄ちゃんが、あたしに上げさせてくれる…"},
    {n:"tabtim",f:"flustered",l:"casual",t:"マネージャーさん、狙うの手伝って。手が震えちゃって"}],
   ()=>RG_RKT.open(best=>{const ok=best>=RG_RKT.MARK,S=G.region.side.isan;S.rkt=best;rgMeet(G,"tabtim",ok?4:2);save();
    playScene([
     {n:"nar",t:ok?`父のロケットは空へ飛び出した。${best}メートル。その夜のどのロケットよりも高い。お寺の広場じゅうから歓声が上がった`:`父のロケットは${best}メートル上がった。ペット兄ちゃんには届かない。それでも、広場じゅうが拍手してくれた`},
     {n:"npc",who:"ペット兄ちゃん",t:ok?"俺が上げた、どの年よりも高い …おまえの蹴りも同じだ。一晩中見てたよ":"落ちたら、来年また上げればいい。ムエタイも同じだ …今夜のおまえの蹴り、見てたぞ"},
     {n:"npc",who:"ペット兄ちゃん",img:"phet_smile",t:"父ちゃんはまだ認めないだろうな。頑固だから。でも、今夜見たことは、俺から話しておく"},
     {n:"tabtim",f:"sad",l:"casual",t:"…ペット兄ちゃん"},
     {n:"nar",t:"ペット兄ちゃんは大きな手で、タプティムの頭を一回くしゃっとなでた。きっと、彼女が小さかった頃以来だ。それから、父のいるピックアップへ戻っていった"},
     {n:"tabtim",f:"flustered",l:"casual",t:"あはは、泣いてないよ。ロケットの煙が目に入っただけ",choice:[
      {t:"黙ってハンカチを差し出す",fx:G2=>rgMeet(G2,"tabtim",3),then:[{n:"tabtim",f:"flustered",l:"casual",t:"…ほんとに煙だからね。ちょっとだけ貸して"}]},
      {t:"「ニン兄ちゃんにも、いつか見えるよ」",fx:G2=>rgMeet(G2,"tabtim",2),then:[{n:"tabtim",f:"sad",l:"casual",t:"ニン兄ちゃん、遠くに行っちゃった。ナーガまで… でも、いつかリングで会ったら、目の前で蹴りを見せてやるんだ"}]}]}],cb,{bg:"fair",look:"casual"});}),{bg:"fair",look:"casual"}),
  done:(G)=>addMail(G,{kind:"letter",from:"タプティム",title:"タプティムの家からの知らせ",body:
   "マネージャーさん\n\nペット兄ちゃんがロケットの動画を家族のLINEに送ってくれて、弟妹みんなハート連打だったよ。\n\nそしたら、父ちゃんから二年ぶりに電話が来たんだ。聞かれたのは一言だけ。「おまえとロケットを狙ってた人は、誰だ」\n\nシリチャイジムのマネージャーさんだよって言ったら、すごく長く黙ってから「礼を言っといてくれ」って。\n\nニン兄ちゃんは、まだ返事くれない。また送ってみるね。\n\nタプティム"})};
if(typeof QK!=="undefined")Object.assign(QK,{
  ru1:{fst:"pressure",name:"ホワイトベアの用心棒",sprite:"rg_russian1",lvl:-.9,tilt:{punch:1.5,power:1.5,iq:-2,foot:-1},color:"#4a6fa5",grp:"gang"},
  ru2:{fst:"inside",name:"ディーマ ホワイトベアの右腕",sprite:"rg_russian1",lvl:-.1,tilt:{clinch:1.5,power:1.5,dur:1,speed:-1},color:"#33507a",grp:"gang"},
  ru3:{fst:"power",name:"ボリス ホワイトベアのオーナー",sprite:"rg_russian2",lvl:.7,tilt:{power:2.5,punch:1.5,dur:1.5,foot:-1.5},color:"#d8d8e0",grp:"gang"}});
RG_SIDE.south={cid:"chaba",bg:"pier_south",ring:"bg_pier_south.webp",title:"予定外の試合 · 港",
  foes:[{qk:"ru1",t:"この店は毎月払ってる。今月払わないなら、別のもので払ってもらう"},{qk:"ru2",t:"ムエタイか。港には、寄りかかるロープはないぞ"},{qk:"ru3",t:"この港は五年前から俺のものだ。小さいジムの女が、取りに来たって？"}],
  between:["もう一人の用心棒が、金の時計をはずして魚の箱の上に置き、輪の真ん中へ出てきた","ボリスは長いコートを魚の箱に掛け、白熊の刺青が見えるまで袖をまくって、自分で下りてきた"],
  intro:(G,D)=>[{n:"nar",t:"その晩、知らない番号からマネージャーのスマホに電話が来た。相手は三秒黙っていた"},
   {n:"chaba",f:"sad",l:"casual",t:`…チャバー。${D.name}の叔母さんの海鮮の店に、ホワイトベアのやつらが、またみかじめ料を取りに来た`},
   {n:"chaba",f:"sad",l:"casual",t:"兄さんが、店の番に来てる。今夜、一人。車椅子 …頼みたくない。でも、頼む"}],
  go:"「住所を送って。今すぐ行く」",no:"「今夜はみんなもう動けないんだ。ごめんね」",
  noT:G=>[{n:"chaba",f:"sad",l:"casual",t:"…うん。大丈夫。自分で行く"},{n:"nar",t:"別れの言葉もなく、電話は切れた"}],
  arrive:G=>[{n:"nar",bg:"pier_south",t:"港のそばの海鮮の店。テーブルが倒れて散らばり、大柄な男が三人、チャバーの兄の車椅子を囲んでいた"},
   {n:"npc",who:"ボリス",t:"今月のみかじめ料は倍だ。系列の店は全部。払わないなら、おまえの家の漁船は二度と港を出られない"},
   {n:"chaba",f:"angry",l:"casual",t:"…店から、出てって"},
   {n:"npc",who:"チャバーの兄",img:"chaba_bro_sad",t:"チャバー、やめろ… 払っておこう。おまえまでけがするのは、見たくない"},
   {n:"chaba",f:"angry",l:"casual",t:"払わない。今日から、一バーツも払わない"},
   {n:"npc",who:"ボリス",t:"じゃあ選手らしく決めようじゃないか。外の港の広場で、三人だ。全部勝てば、俺はこの店に二度と来ない。一人でも負けたら、一年間、倍払え"},
   {n:"coach",t:"ロープも審判もない。床が滑るから気をつけろ。準備のできたやつから行け"}],
  win:G=>[{n:"nar",t:"ボリスが魚の箱の横の網の山に倒れ込んだ。手下が二人、肩を貸し合って、桟橋の端の黒いスピードボートへ走っていく"},
   {n:"npc",who:"ボリス",t:"まだ終わってねえ！今夜、おまえの家の漁船は一艘残らず沈めてやる！"},
   {n:"nar",t:"スピードボートのエンジンがうなり、舳先がチャバーの家の漁船の泊まる港へ向いた"},
   {n:"chaba",f:"angry",l:"casual",t:"…マネージャーさん、ヨットに乗って。早く。私が、岩場に誘い込む"}],
  lose:G=>[{n:"npc",who:"ボリス",t:"倍だ。一年間な。忘れるなよ"},{n:"npc",who:"チャバーの兄",img:"chaba_bro_sad",t:"大丈夫、大丈夫だからな、チャバー…"},
   {n:"chaba",f:"sad",l:"casual",t:"…ごめん。みんなを巻き込んで、けがさせた"},{n:"coach",t:"次に南部へ来たとき、この港を取り返そう"}],
  after:(G,T,cb)=>RG_SAIL.open(won=>{const S=G.region.side.south;S.sail=won?1:0;rgMeet(G,"chaba",won?4:2);save();
   playScene([
    {n:"nar",bg:"sea",t:won?"ボリスのスピードボートが、轟音とともに岩場にぶつかり、スクリューが砕け散った。ちょうど湾の入口から、水上警察の灯りが走ってくる":"ボリスのスピードボートが回り込んで迫ってきた。でも何かする前に、湾の入口から水上警察の灯りが走ってきた"},
    {n:"chaba",f:"happy",l:"casual",t:won?"…いい風。いい手。マネージャーさん、ヨットに乗るために生まれてきた":"…危なかった。でも、助かった。私のヨット、海に負けたことない"},
    {n:"nar",bg:"pier_south",t:"岸へ戻ると、系列の店の主人たちが何人も港で待っていた。みんな、今夜の試合をその目で見ていたのだ"},
    {n:"npc",who:"カレーご飯屋のおばさん",t:"ホワイトベアは五年も全部の店から金を取ってるのに、誰も言い出せなかったんだよ …女の子たちに勇気があるなら、私だって出すよ"},
    {n:"chaba",f:"sad",l:"casual",t:"…でも、一軒ずつ払わないなら、あいつら、一軒ずつ行く",choice:[
     {t:"「系列の店が全部、一斉に払わなければいい。それから、みんなで一緒に水上警察に届けよう」",fx:G2=>{rgMeet(G2,"chaba",3);G2.region.side.south.how="all";},then:[{n:"nar",t:"店の主人たちは顔を見合わせ、一人ずつ、最後の一人までうなずいた"},{n:"chaba",f:"flustered",l:"casual",t:"…全部の店で、一斉に。どうして、思いつかなかったんだろ"}]},
     {t:"「今夜の試合の動画をジムの配信に載せよう。南部じゅうに知らせるんだ」",fx:G2=>{rgMeet(G2,"chaba",2);G2.region.side.south.how="live";},then:[{n:"nar",t:"港の試合の動画は、日付が変わる前に南部じゅうへ広まった"},{n:"chaba",f:"happy",l:"casual",t:"…広まった。もう、誰も来ない"}]}]},
    {n:"npc",who:"チャバーの兄",t:"チャバーが家に誰かを連れてきたのは初めてなんですよ、マネージャーさん …妹のこと、ありがとう"},
    {n:"chaba",f:"flustered",l:"casual",t:"…兄さん、しゃべりすぎ"}],cb,{bg:"sea",look:"casual"});}),
  done:(G,how)=>addMail(G,{kind:"letter",from:"チャバー",title:"…港から",body:how==="live"?
   "マネージャーさん\n\n港の動画、三百万回見られた\n\nホワイトベア、閉まった。水上警察が、毎晩見に来る\n\n兄さん、毎日コメント読んでる。一日中、笑ってる\n\n…ありがと\n\nチャバー":
   "マネージャーさん\n\n南部の系列の店、全部一斉に払うのやめた。一斉に水上警察に言った\n\nホワイトベア、閉まった。ボリス、港で捕まった\n\nお母さんから。系列のどの店でも、マネージャーさんは一生ただ\n\n…ありがと\n\nチャバー"})};
if(typeof QK!=="undefined")Object.assign(QK,{
  ss1:{fst:"pressure",name:"ペンライトを持ったサセン",sprite:"rg_sasaeng1",lvl:-1.2,tilt:{speed:1.5,stamina:1,power:-1,iq:-2},color:"#ea5aa0",grp:"gang"},
  ss2:{fst:"footwork",name:"長いレンズの盗撮カメラマン",sprite:"rg_sasaeng1",lvl:-.4,tilt:{speed:2,foot:1.5,power:-1,guard:-1},color:"#7a4ab0",grp:"gang"},
  ss3:{fst:"counter",name:"サセンの頭 元アマチュア選手",sprite:"rg_sasaeng2",lvl:.5,tilt:{counter:1.5,punch:1.5,iq:.5},color:"#3a1f5a",grp:"gang"}});
RG_SIDE.central={cid:"alicia",bg:"tvstudio",ring:"bg_tvstudio.webp",title:"予定外の試合 · コンサートの舞台裏",
  foes:[{qk:"ss1",t:"アリシアはファンのものよ！どこかのムエタイジムのものじゃない！"},{qk:"ss2",t:"一枚だけ、一枚だけ撮らせて！どいてよ！"},{qk:"ss3",t:"私は三年も追いかけてきたの。全部のコンサート、全部の試合 …あんたたちのジムは、どこから来たのよ"}],
  between:["別のファンが長いレンズのカメラを構え、撮りまくりながら割り込んできた","サセンの頭はピンクのパーカーのファスナーを上まで閉め、眼鏡を押し上げて、試合経験者らしいガードを構えた"],
  intro:(G,D)=>[{n:"nar",t:"夜十時、マネージャーのスマホに、アリシアから音声メッセージが来た。後ろがひどく騒がしい"},
   {n:"alicia",f:"sad",l:"casual",t:`マネージャーさん… 今夜、Sportygalのミニコンサートがあるんです。会場は${D.name}。ロッブリーからずっと、サセンの集団につけられてるんです。昨日は、部屋の前で待ってる人もいて`},
   {n:"alicia",f:"flustered",l:"casual",t:"イベントの警備員は二人です …来てくださいって頼んでるんじゃありませんよ。暇だったらと思って、言ってみただけです"}],
  go:"「場所を送って。今、みんなで行くから」",no:"「警備員を増やしてもらって。今夜はうちも本当に限界なんだ」",
  noT:G=>[{n:"alicia",f:"pout",l:"casual",t:"…It's fine. 慣れてますから"}],
  arrive:G=>[{n:"nar",bg:"tvstudio",t:"コンサートの舞台裏。緑と金のナーガ・エナジードリンクの看板が、通路にずらりと並んでいる。ペンライトと長いレンズのカメラを持った集団に押されて、裏口の扉が開きかけていた"},
   {n:"npc",who:"メイベル",t:"シリチャイジムのマネージャーさんですよね！ちょうどよかった。警備員二人じゃ、もう抑えられないの"},
   {n:"npc",who:"ミニー",t:"アリシアは楽屋にいるよ。鍵をかけて、全然出てこないの"},
   {n:"npc",who:"サセンの頭",t:"開けなさい！アリシアは配信で、ファンに会うって約束したでしょ！"},
   {n:"alicia",f:"angry",l:"casual",t:"会うとは約束しました。楽屋に押しかけていいなんて、約束してません！ …マネージャーさん？本当に来てくれたんですか",mk:"came"},
   {n:"coach",t:"通路が狭い。派手にやらんでいい。こいつらを扉から離せば十分だ。準備のできたやつから行け"}],
  win:G=>[{n:"nar",t:"サセンの頭は壁にもたれて座り込んだ。警備員と観光警察が到着し、集団は一人ずつ裏口から連れ出された"},
   {n:"npc",who:"ミニー",t:"片づいた！ …わあ、シリチャイジムって本物だね"},
   {n:"nar",show:[{id:"alicia",l:"casual"}],t:"楽屋の扉が開いた。アリシアは鏡の前に座っていた。手は震え、マスカラがにじんでいる"},
   {n:"npc",who:"クリット氏 個人マネージャー",t:"あと十分で配信だよ、アリシア。スポンサーのナーガ・エナジードリンクが、さっきの戦いの動画で配信を始めたいって。再生数が絶対伸びるからって"},
   {n:"alicia",f:"sad",l:"casual",t:"…私、歌えません、マネージャーさん。声が出ないんです"},
   {n:"alicia",f:"sad",l:"casual",t:"みんな、カメラの中のお姫様がほしいだけ。ムエタイをする人なんて、誰もほしくないんです …自分がなんで戦ってるのか、忘れちゃう日もあります"}],
  lose:G=>[{n:"npc",who:"サセンの頭",t:"ほらね。ムエタイジムだって、私を止められないんだから！"},{n:"npc",who:"メイベル",t:"警備員が来た！みんな、いったん下がって！"},
   {n:"alicia",f:"sad",l:"casual",t:"…来てくれて、ありがとうございます。今夜の配信は、中止にします"},{n:"coach",t:"次に中部へ来たときは、もう誰もあの扉に近づけないからね"}],
  after:(G,T,cb)=>playScene([
    {n:"nar",t:"メイベルとミニーがアリシアの両側に座った。マネージャーは扉にもたれて立っている",choice:[
     {t:"「戦いたいから戦ってるんだよ。最初の試合からずっと見てきた」",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"alicia",f:"flustered",l:"casual",t:"…最初の試合、覚えててくれたんですか"}]},
     {t:"「今夜は、自分のために歌いなよ。スポンサーのためじゃなくて」",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"alicia",f:"happy",l:"casual",t:"…自分のために。もうずっと、そうしてませんでした"}]}]},
    {n:"npc",who:"メイベル",t:"Sportygalは、いつも一緒に舞台に上がるの。一人で歌う子はいないよ"},
    {n:"npc",who:"ミニー",img:"minnie_smirk",t:"それに、ジムのマネージャーさんもリズムが取れるんでしょ？ね？"},
    {n:"alicia",f:"flustered",l:"casual",t:"…リズム、取ってもらえますか。あなたがはずさなければ、私もはずしません"}],
   ()=>RG_SING.open(q=>{const S=G.region.side.central;S.sing=+(q||0).toFixed(2);rgMeet(G,"alicia",q>=.6?4:2);save();
    playScene([
     {n:"nar",bg:"tvstudio",t:q>=.6?"歌が終わった。配信のコメントはピンクのハートで埋めつくされ、文字が見えなくなった":"二節ぶん、アリシアの声は震えていた。でも、最後まで歌いきった。メイベルとミニーが、ずっと肩を抱いていた"},
     {n:"npc",who:"クリット氏 個人マネージャー",t:"最高！じゃあ、スポンサーの言うとおり、舞台裏の戦いの動画を上げようよ。ナーガは年に…"},
     {n:"alicia",f:"happy",l:"casual",t:"いやです"},
     {n:"alicia",f:"happy",l:"casual",t:"あの動画は、シリチャイジムの人たちが私を守ってけがをした映像です。コンテンツじゃありません。カメラに何を映すかは、私が自分で選びます。今夜から"},
     {n:"npc",who:"クリット氏 個人マネージャー",img:"krit_panic",t:"アリシア、ナーガの契約には、そんなふうに書いてないよ…"},
     {n:"alicia",f:"happy",l:"casual",t:"じゃあ書き直して。それが嫌なら、契約なんていらない …I'm a fighter. I choose."},
     {n:"npc",who:"メイベル",img:"mabelle_excited",t:"やった！！これでこそ私の友だち！"},
     {n:"alicia",f:"flustered",l:"casual",t:"…誤解しないでくださいね。言えたのは、あなたがそこに立っててくれたからじゃありません …ちょっとだけ、そうかも"}],cb,{bg:"tvstudio",look:"casual"});}),{bg:"tvstudio",look:"casual"}),
  done:(G)=>addMail(G,{kind:"letter",from:"アリシア",title:"お姫様からのUpdate",body:
   "Dear シリチャイジムのマネージャーさん\n\n自分で選んでいないコンテンツはもう作りませんって、ナーガ・エナジードリンクに伝えました。話し合いたいそうです …急いで返事はしません。\n\nあのサセンの集団は、全部のイベントで出入り禁止になりました。メイベルが「シリチャイジム」のボードを作って、舞台裏に飾ってます。ミニーがクルー・デーンの電話番号をほしいって（理由は聞かないでください）\n\n昨日、カメラなしで六時間練習しました。It felt… mine.\n\nAlicia"})};
function rgSideDue(G,T){const R=G.region,D=ROAD_DEST[T.dest];if(!R||!D||T.fa||T.series)return null; /* v1.91.388: a local (belt-held) trip can bring her act-1 trouble back too, so a lost side fight is never gone for good — the epic waits for it */const X=RG_SIDE[D.r];if(!X)return null;
  const S=(R.side=R.side||{})[D.r]=R.side[D.r]||{};if(S.won)return null;if(R.joined&&R.joined[X.cid])return null;if(!(R.arrived||{})[D.r])return null;
  if(S.triedAbs!=null&&S.triedAbs===T.abs)return null;return X;}
/* ---------- v1.91.122 (Man): the camp's own journey through the Four Regions ----------
   RG_MS: milestone nights back at camp — first province belt, first four-belt ticket, each cup, all four cups (national).
   RG_WARM: quiet hotel-night moments with the five, each once, in place of a hotel gag; lines read the camp's real progress. */
const RG_MSL={
 belt1:{bg:"camp_night",
  head:(G,q)=>`その夜、ジムに帰ったのは遅かった。でも、誰も寝ようとしない。${(ROAD_DEST[q.dest]||{name:""}).name}の県王者のベルトが、食卓の真ん中に置かれている`,
  me:{kati:"おじいちゃん… シリチャイジムがチェンマイの外で取った、初めてのベルトです。見せに持ってきましたよ",
   mali:"マリ、写真をお母さんに送りました～返事は一言だけ。「見たよ」 …それだけで十分です",
   rin:"あの夜の勝率は、三十八パーセントと計算していました …数字が間違っていて、うれしいです",
   ploy:"膝は大丈夫だし、ベルトも取れた …今夜はここに、のんびり座らせてね",
   fah:"ファーとベルトの写真、撮っていいわよ！ …おばあちゃんにも送ってね。絶対、電話で聞いてくるから"},
  any:{kati:"よその県のベルト… おじいちゃん、言ってました。いつかシリチャイジムは、チェンマイより遠くへ戦いに行くって。言ったとおりになりました",
   mali:"ちょっと触らせてください～思ったより重い！次のは、マリがもらいますね",
   rin:"黒いノートに、新しいページを開きました。見出しは「四地方王座戦」。今は一行だけです …一行だけのままには、したくありません",
   ploy:"一本目がいつもいちばん難しい。あとはだんだん楽になるよ …相手が弱いからじゃない。自分たちにできるって、もう知ってるから",
   fah:"ファー、うらやましくなんかないから！ …次のはファーが自分で取るからね。覚えておきなさい！"},
  coach:"よその土地で取った、うちの初めてのベルトだ。今夜は腹いっぱい食え。明日はいつもどおり、五時から走るぞ",
  end:"デーンおばさんが台所からゲーンハンレーの鍋を運んでくると、みんなが一斉に歓声を上げた"},
 ticket:{bg:"camp_night",
  head:(G,q)=>`協会からの手紙が机の上にある。シリチャイジムは、${RG[q.r].name}の四つのベルトを全部そろえ、地方王者への挑戦権を手に入れた`,
  any:{kati:"四本そろいました！次は、本物の地方王者… 私、みんなの分まで手が震えてます",
   mali:"もう地方王者ですか～昨日まで、町の大会でどきどきしてたみたいなのに",
   rin:"町の大会からここまで、予想より短い時間で来ました …こういう予想の外れ方は、好きです",
   ploy:"黄金虎にいた頃は、小さいジムはここまで来られないと思ってた …間違ってたね",
   fah:"地方王者だって、同じ人間でしょ！戦えるなら、負けることもある。ファーは怖くないから …誰が出るかファーに言いなさい。セコンドについてあげる"},
  coach:"三試合で二勝だ。一試合では終わらん。映像を見て、対策を立てて、見たとおりに練習しろ。ほら、もう休め"},
 cup1:{bg:"camp_night",
  head:(G,q)=>`広間の棚、チャイじいさんの写真の隣に、${RG[q.r].name}の王者のトロフィーが置かれた`,
  me:{kati:"おじいちゃん、シリチャイジムは地方王者になりましたよ… トロフィー、隣に置きますね。毎日見えるように",
   mali:"マリ、お母さんにビデオ電話したんです。初めて、最後まで見てくれました～ …もう泣いちゃいました。見ないでください",
   rin:"十九歳のとき、ノートに「もう二度と大きなリングには上がれない」と書きました …今日、その行を線で消しました",
   ploy:"誰かに満足してもらうためじゃなくて、自分が戦いたくて戦って取った、初めてのトロフィー …変な感じだね",
   fah:"ファー、地方王者！おばあちゃん、絶対市場じゅうに言いふらすわ …ねえ、ありがと。一回しか言わないからね"},
  any:{kati:"地方の頂点まで来ましたよ！おじいちゃんが、古いサンドバッグ何本かで始めた、小さなジムから…",
   mali:"地方の頂点です～！マリ、お母さんに手紙を書きますね …今度のは、本当に送ります",
   rin:"地方の頂点です。三回確認しました。夢じゃありません",
   ploy:"地方の頂点だね …みんな、明日は五時に起きなくていいよ。クルー・デーンには、こっちから話しておくから",
   fah:"地方の頂点！！ファー、泣いてないから。埃が目に入っただけ！"},
  coach:"チャイじいさんが言っとった。いつかこのジムに、地方のトロフィーが来るって …今日来たぞ。だが、まだ満足するな。あと三つある",
  end:"その夜、寮の灯りは二時まで消えなかった。笑い声が、練習場まで聞こえてきた"},
 cup2:{bg:"camp_night",
  head:(G,q)=>`広間の棚、チャイじいさんの写真の隣に、${RG[q.r].name}のトロフィーが、一つ目の隣に置かれた。広間の棚が、狭くなってきた`,
  any:{kati:"二つ目のトロフィーです！おじいちゃんの写真の隣の棚が、狭くなってきました。クルー・デーンに、棚を増やしてもらわないと",
   mali:"二つの地方です～マリ、タイの地図の道、覚えてきましたよ",
   rin:"四分の二。五十パーセントです …後半は、いつも前半より大変ですよ",
   ploy:"二つ取った。うぬぼれるなよ。残りの地方は、もうワシらが誰か知っとる",
   fah:"二つ目！ファーたち、全国制覇できると思う …本気で言ってるの。冗談じゃないから"}},
 cup3:{bg:"camp_night",
  head:(G,q)=>`広間の棚、チャイじいさんの写真の隣に、${RG[q.r].name}のトロフィーは三つ目。棚の空きは、あと一つだけだ`,
  any:{kati:"あと一つの地方です… あと一つで、シリチャイジムは全国のジムになります",
   mali:"あと少しです～マリ、毎日夕方の練習を増やしますね。誰か一人に背負わせたりしません",
   rin:"残り一つ。計画は三通り立てました …四つ目の計画は、みんなを信じることです",
   ploy:"最後の一つがいちばん重いよ。みんな、失敗が怖くなり始めるから …怖がらないで。ここまで来られたのは、運じゃない",
   fah:"あと一つ！疲れた人がいたら、ファーが背負うから …心配してるんじゃないわよ。待つのが嫌なだけ"}},
 nat:{bg:"camp_night",
  head:(G,q)=>"四つ目のトロフィーが棚に置かれた。四地方がそろった。全国がそろった",
  any:{kati:"シリチャイジムは、全国王者になりましたよ、おじいちゃん… もう客席におじいちゃんを探さなくていいんです。ここにいるって、わかってるから",
   mali:"全国ですよ～チャイヤーから、チェンライまで …お父さん、きっと笑ってます",
   rin:"黒いノート、新しい一冊にしました。最初のページには、数字が一つもありません。みんなの名前だけです",
   ploy:"前は、誰もがっかりさせないように戦ってた… 今はみんなのために戦ってる。そのほうが、ずっといいね",
   fah:"大事な人って、みんないなくなっちゃうのに… あんたたちは、どこにも行かない。ファー… ファー、うれしいよ。一回しか言わない。からかうの禁止！"},
  coach:"全国王者か… チャイじいさんが、誰よりこの日を見たかったろうな。今年のワイクルーのとき、話して聞かせてやる",
  end:"その夜はみんなで練習場の真ん中にござを敷き、星を数えながら、一人ずつ眠っていった"}};
function rgCampGirls(G){return CANON_IDS.filter(id=>G.F[id]&&G.F[id].camp==="player"&&!(typeof isAway==="function"&&isAway(G,id)));}
function rgMsSteps(G,q){const M=RG_MSL[q.k];if(!M)return null;const gs=rgCampGirls(G),win=q.id&&gs.includes(q.id)?q.id:null;
  const S=[{n:"nar",t:M.head(G,q)}];
  if(win&&M.me)S.push({n:win,f:"happy",l:"casual",t:M.me[win]});
  const rest=gs.filter(id=>id!==win);const lim=M.me||q.k==="ticket"||q.k==="nat"?5:3;
  for(const id of rest.slice(0,lim))S.push({n:id,f:id==="fah"?"flustered":"happy",l:"casual",t:M.any[id]});
  if(M.coach)S.push({n:"coach",t:M.coach});if(M.end)S.push({n:"nar",t:M.end});
  for(const id of gs)add(G,id,"morale",3);S.push({n:"nar",t:"ジム全員 士気 +3"});return S;}

const rgB=(G)=>REGION.beltTotal(G),rgC=(G)=>((G.region&&G.region.cups)||[]).length;
const RG_WARM=[
 /* v1.91.422–424 (Man 9 ธ.ค.: "the regional chapter is where each of them grows"): each main girl's growth scene, on the first trip she rides along
    to her partner region (text in story.js). tie = it always plays on that trip's night, ahead of the random moments */
 {id:"kati_mom",g:["kati"],r:"central",tie:1,ok:G=>!(G.seen&&G.seen.kati_grown)&&typeof KATI_MOM==="function",bg:"hotel_room",s:(G,D,T)=>KATI_MOM(G,{place:D.name,won:T&&T.won,fought:!!(T&&T.fid==="kati")})},
 {id:"mali_grow",g:["mali"],r:"south",tie:1,ok:G=>!!(G.seen&&G.seen.mali_split&&!G.seen.mali_grown)&&typeof MALI_GROWN==="function",bg:"hotel_room",s:(G,D,T)=>MALI_GROWN(G,{place:D.name,has:id=>((T&&T.party)||[]).includes(id)})},
 {id:"rin_grow",g:["rin"],r:"central",tie:1,ok:G=>!!(G.seen&&G.seen.rin_kidgame&&!G.seen.rin_grown)&&typeof RIN_GROWN==="function",bg:"hotel_room",s:(G,D,T)=>RIN_GROWN(G,{place:D.name})},
 {id:"ploy_grow",g:["ploy"],r:"isan",tie:1,ok:G=>!!(G.seen&&G.seen.ploy_alone&&!G.seen.ploy_grown)&&typeof PLOY_GROWN==="function",bg:"night",s:(G,D,T)=>PLOY_GROWN(G,{place:D.name})},
 {id:"kati_gloves",g:["kati"],ok:G=>rgB(G)>=1,bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"夜中の一時。カティの部屋の灯りがまだついていて、扉が半分開いている。カティは窓辺に座り、初めてのグローブを膝にのせていた"},
  {n:"kati",f:"sad",l:"casual",t:`おじいちゃん、今夜は${D.name}に泊まってます。今までで、家からいちばん遠いところですよ`},
  {n:"kati",f:"surprised",l:"casual",t:"マネージャーさん！聞こえてました？このグローブ、どの旅にも持ってきてるんです。ないと眠れなくて",choice:[
   {t:"隣に座って、おじいちゃんはどの県が好きだったのか聞く",fx:G2=>add(G2,"kati","bond",2),then:[{n:"kati",f:"happy",l:"casual",t:"ウッタラディットがいちばん好きでした。お客さんの声が、どこよりも大きいんだって… 一回、みんなで行きたいんです"}]},
   {t:"「孫がジムをこんな遠くまで連れてきて、おじいさん、うれしいだろうね」",fx:G2=>add(G2,"kati","bond",2),then:[{n:"kati",f:"flustered",l:"casual",t:"…しかも、一人じゃないんです。マネージャーさんも、みんなも一緒ですから"}]}]}]},
 {id:"kati_kids",g:["kati"],r:"north",bg:"night_north",s:(G,D)=>[
  {n:"nar",t:"夕方、ホテルの駐車場で、近所の子どもが五、六人、カティの技をまねてパンチの練習をしていた"},
  {n:"kati",f:"happy",l:"casual",t:"ガードはもっと高くね！こうやって。そうそう、上手！"},
  {n:"nar",t:"カティは三十分教えた。ジムの土曜の子どもクラスみたいに。いちばん小さい子は、彼女の手を離そうとしなかった"},
  {n:"kati",f:"flustered",l:"casual",t:"私も、こういう広場から始まったんです… いつかこの子たちも、四地方王座戦のリングに上がるかもしれませんね"}]},
 {id:"kati_letter",g:["kati"],ok:G=>rgC(G)>=1,bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"カティは部屋の机で手紙を書いている。書いては消して、一枚目はもういっぱいだ"},
  {n:"kati",f:"happy",l:"casual",t:`いつもは、おじいちゃんに手紙を書いて、命日に燃やすんです。でも、この手紙は取っておきます… 四地方がそろったら、燃やしますね`},
  {n:"kati",f:"flustered",l:"casual",t:"今、トロフィーは"+rgC(G)+"つ。みんなの名前を全部書きました …マネージャーさんの名前がいちばん大きいです。見ちゃだめですよ！",choice:[
   {t:"見ないって約束する",fx:G2=>add(G2,"kati","bond",2),then:[{n:"kati",f:"happy",l:"casual",t:"約束ですよ！ …どうしても知りたかったら、燃やす日に読んであげますね"}]},
   {t:"いちばん大きいってどういう意味、とからかう",fx:G2=>add(G2,"kati","bond",3),then:[{n:"kati",f:"flustered",l:"casual",t:"い…いちばん大事って意味ですよ！ほかの意味はありません！もう寝てください！"}]}]}]},
 {id:"mali_garland",g:["mali"],bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:`マリは、ホテルの前の木から落ちた花を${D.name}で両手いっぱいもらってきた。夜八時からずっと、ベッドの上で編んでいる`},
  {n:"mali",f:"happy",l:"casual",t:"マリ、五歳のときから編めるんですよ～お母さんに教わって、仏日のたびにお寺の前で売ってました"},
  {n:"mali",f:"happy",l:"casual",t:"これはカティさんの、これはリンさんの、プロイさんの、ファーさんの… それで、これがマネージャーさんのです。車の前に掛けてくださいね。無事に帰れますように",choice:[
   {t:"すぐに車のミラーに掛ける",fx:G2=>add(G2,"mali","bond",2),then:[{n:"mali",f:"flustered",l:"casual",t:"本当に掛けてくれた～ …マリ、どの旅でも新しいのを編みますね"}]},
   {t:"編み方を教えてもらう",fx:G2=>add(G2,"mali","bond",3),then:[{n:"nar",t:"十分たった。マネージャーの花輪は片方へ曲がっている"},{n:"mali",f:"happy",l:"casual",t:"曲がってるけど、かわいいです～これはマリがもらっておきますね"}]}]}]},
 {id:"mali_sea",g:["mali"],r:"south",bg:"sea",s:(G,D)=>[
  {n:"nar",t:"夕方、マリが浜辺で一人、膝を抱えて座っていた。いつもの笑顔がない"},
  {n:"mali",f:"sad",l:"casual",t:"ここの海、チャイヤーの家の前と同じなんです… お父さんがよく、漁船が帰ってくるのを一緒に見せてくれました"},
  {n:"mali",f:"sad",l:"casual",t:"今日は、マリ、笑いたくないんです。一日だけ、許してくださいね… 何も言わなくていいですから",choice:[
   {t:"空が暗くなるまで、黙って隣に座る",fx:G2=>add(G2,"mali","bond",3),then:[{n:"nar",t:"波が寄せては返し、やがて最初の舟の灯りが水平線に現れた"},{n:"mali",f:"happy",l:"casual",t:"聞かないでくれて、ありがとうございます。明日は、いつもみたいにみんなに笑いますね～"}]},
   {t:"「お父さん、きっとどこかでマリの試合を見てるよ」",fx:G2=>add(G2,"mali","bond",2),then:[{n:"mali",f:"sad",l:"casual",t:"…マリも、そう信じたいです。もう一回、言ってもらえますか。一回だけ"}]}]}]},
 {id:"mali_cry",g:["mali"],ok:G=>rgB(G)>=2,bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"みんなプロイの部屋に集まっているのに、マリだけなかなか戻ってこない。非常階段に座っているのを見つけた。目が赤い"},
  {n:"mali",f:"flustered",l:"casual",t:"あっ！泣いてませんよ～ただ… ジムが勝つたびに、お父さんに見せたかったなって"},
  {n:"mali",f:"sad",l:"casual",t:"お父さん、女の子がムエタイしても未来はないって言ってたんです… でも今、うちのジムのベルトは"+rgB(G)+"本もあるんですよ。見せたかったなあ",choice:[
   {t:"「マリの未来はもう始まってる。ジムのみんなが見てるよ」",fx:G2=>add(G2,"mali","bond",3),then:[{n:"mali",f:"happy",l:"casual",t:"ジムのみんなが見てる… 本当ですね～戻って、お祝いしましょう"}]},
   {t:"ハンカチを渡して、泣きやむまで隣で待つ",fx:G2=>add(G2,"mali","bond",2),then:[{n:"mali",f:"flustered",l:"casual",t:"マネージャーさんのハンカチ、借りますね。洗って返します… 返さないかもしれませんけど～"}]}]}]},
 {id:"rin_stars",g:["rin"],bg:"rooftop_nan",s:(G,D)=>[
  {n:"nar",t:"ホテルの屋上。リンがデッキチェアに仰向けに寝ていた。黒いノートは閉じて、横に置いてある"},
  {n:"rin",f:"surprised",l:"casual",t:"…マネージャーさん。さぼっているんじゃありません。今日は何も書かないと決めたんです。どうなるか試したくて"},
  {n:"rin",f:"happy",l:"casual",t:`星は、${D.name}のほうがチェンマイよりよく見えます。だいたい… いえ、数えません。今夜は数えません`,choice:[
   {t:"隣のチェアに寝て、一緒に何も数えない",fx:G2=>add(G2,"rin","bond",3),then:[{n:"nar",t:"二十分たっても、リンは一度も数字を口にしなかった"},{n:"rin",f:"flustered",l:"casual",t:"…この二十分が、この旅でいちばんよく覚えている二十分です。この数字だけは、数えさせてください"}]},
   {t:"書かないとどんな感じか聞く",fx:G2=>add(G2,"rin","bond",2),then:[{n:"rin",f:"happy",l:"casual",t:"変な感じです。眼鏡を忘れたみたいで …でも、何かがよく見えるようになりました"}]}]}]},
 {id:"rin_laugh",g:["rin"],ok:G=>rgB(G)>=3,bg:"hotel_room",s:(G,D)=>[
  {n:"rin",f:"happy",l:"casual",t:"マネージャーさん、見てほしい記録があります。最初の旅から集めていました"},
  {n:"nar",t:"黒いノートの見出しは「車の中でみんなが笑った回数」。旅ごとの線が、だんだん長く並んでいく"},
  {n:"rin",f:"flustered",l:"casual",t:"最初の旅は十二回。いちばん新しい旅は四十一回。ファー一人で十九回です …ムエタイの役には立ちませんけど、残しておきたいんです",choice:[
   {t:"「このノートで、いちばんいい記録だね」",fx:G2=>add(G2,"rin","bond",3),then:[{n:"rin",f:"flustered",l:"casual",t:"…私もそう思います。でも、同じ意見の人がいるとは思いませんでした"}]},
   {t:"自分は何回笑ったのか聞く",fx:G2=>add(G2,"rin","bond",2),then:[{n:"rin",f:"pout",l:"casual",t:"自分は数えていません …わかりました、数えました。七回です。五回はマネージャーさんのせい。満足ですか"}]}]}]},
 {id:"rin_dad",g:["rin"],ok:G=>rgC(G)>=1,bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"リンはスマホを長いこと見つめていた。画面には、お父さんからのメッセージ"},
  {n:"rin",f:"surprised",l:"casual",t:"父が、地方王者のトロフィーの記事を送ってきました… ムエタイのニュースを見てるなんて、全然知りませんでした"},
  {n:"rin",f:"sad",l:"casual",t:"最後に「どうして会社を継ぎに戻ってこないのか、やっとわかった」とある …マネージャーさん、何て返せばいいですか",choice:[
   {t:"「ありがとう、だけ返して、試合を見に来てって誘いなよ」",fx:G2=>add(G2,"rin","bond",3),then:[{n:"nar",t:"リンは打っては消し、三回打ち直してから送信した"},{n:"rin",f:"happy",l:"casual",t:"送りました …既読です。父が、今、打っています"}]},
   {t:"「急いで返さなくていいよ。その気持ち、しばらく取っておきなよ」",fx:G2=>add(G2,"rin","bond",2),then:[{n:"rin",f:"happy",l:"casual",t:"はい。取っておきます …あと十回くらい読み返します"}]}]}]},
 {id:"ploy_knee",g:["ploy"],bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"真夜中。水を買いに下りたマネージャーは、自動販売機の前で一人、膝を氷で冷やしているプロイを見つけた"},
  {n:"ploy",f:"surprised",l:"casual",t:"…あの子たちには言わないでね。ちょっと張ってるだけ。なんともないから"},
  {n:"ploy",f:"sad",l:"casual",t:"前は、この膝が全部だったんだ。治らなかったら、何も残らないって …でも最近は、あんまりそう思わなくなったよ",choice:[
   {t:"氷の袋を持って、代わりに冷やしてあげる",fx:G2=>add(G2,"ploy","bond",3),then:[{n:"ploy",f:"flustered",l:"casual",t:"…いいよ、自分でできるから …じゃあ、五分だけ"}]},
   {t:"「今のプロイには、膝のほかにもいっぱいあるよ」",fx:G2=>add(G2,"ploy","bond",2),then:[{n:"ploy",f:"happy",l:"casual",t:"一晩中うるさい後輩がいて、真夜中に水を買いに来るマネージャーがいて …うん。膝だけじゃないね"}]}]}]},
 {id:"ploy_tea",g:["ploy"],r:"isan",bg:"night_isan",s:(G,D)=>[
  {n:"nar",t:"プロイが、お母さんがコラートから持たせてくれた水筒を開け、机に並べた紙コップにウーロン茶を注いだ"},
  {n:"ploy",f:"happy",l:"casual",t:"母さんが淹れてくれたの… みんなの分だって。寝る前に飲むと、よく眠れるって"},
  {n:"ploy",f:"sad",l:"casual",t:"母さん、二年目から試合を見に来なくなったの。心臓がもたないって …でも、イサーンに行くって知ると、毎回お茶を淹れてくれるんだ",choice:[
   {t:"飲み干して、もう一杯お願いする",fx:G2=>add(G2,"ploy","bond",2),then:[{n:"ploy",f:"happy",l:"casual",t:"おかわりした人がいるって、母さんに言っとくね。試合に勝つより喜ぶよ"}]},
   {t:"「いつかお母さんに、怖くない試合を見せてあげようよ」",fx:G2=>add(G2,"ploy","bond",3),then:[{n:"ploy",f:"flustered",l:"casual",t:"…怖くない試合なんてあるの？あるなら、母さんには、マネージャーさんの隣に座ってほしいな"}]}]}]},
 {id:"ploy_carry",g:["ploy","fah"],bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"広間で映画を見ていたら、半分くらいのところで、ファーがプロイの肩にもたれて眠ってしまった。手にはまだお菓子を握っている"},
  {n:"ploy",f:"happy",l:"casual",t:"しーっ… 部屋まで抱っこしていくよ。今起こしたら、この階じゅう大騒ぎになるから"},
  {n:"nar",t:"プロイがファーを抱えて廊下を歩く。ファーが小さく寝言を言った"},
  {n:"fah",f:"flustered",l:"casual",t:"…プロイ… ファー、寝てないからね… 目を休めてるだけ…"},
  {n:"ploy",f:"happy",l:"casual",t:"はいはい、寝てないね …マネージャーさん、扉を開けてくれる？布団をかけたら、すぐ戻るから",choice:[
   {t:"扉を開けて、落ちたお菓子を持ってついていく",fx:G2=>{add(G2,"ploy","bond",2);add(G2,"fah","bond",2);},then:[{n:"nar",t:"朝になると、ファーは自分で歩いて部屋に戻ったと、みんなに言い張った"}]},
   {t:"証拠に写真を撮る",fx:G2=>{add(G2,"ploy","bond",1);add(G2,"fah","bond",2);},then:[{n:"nar",t:"朝、写真を見たファーは、駐車場じゅうマネージャーを追いかけ回した"},{n:"fah",f:"pout",l:"casual",t:"今すぐ消しなさいよ！！ …先にファーに送ってから消して！"}]}]}]},
 {id:"fah_storm",g:["fah"],bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:`夜中の二時、嵐が来た · ${D.name}。窓ガラスが震えるほどの雷が落ち、ホテルじゅうが停電した`},
  {n:"nar",t:"ファーの部屋を、一人ずつノックする。カティ、マリ、リン、プロイ。みんな枕を一つずつ抱えて"},
  {n:"fah",f:"flustered",l:"casual",t:"みんなして何しに来たのよ！ …雷が怖いの？じゃあいいわ。ファーの部屋で寝なさい。ファーが番してあげる"},
  {n:"nar",t:"ファーが小さい頃から雷が怖いことを、知っているとは誰も言わなかった。みんなは二つのベッドに押し合って寝て、嵐が過ぎるのを待った"},
  {n:"fah",f:"flustered",l:"casual",t:"…ねえ、なんで扉の前に立ってるのよ。入りなさいよ。誘ってるんじゃないわよ。停電で、廊下が暗いだけ",choice:[
   {t:"朝まで部屋の中で、扉にもたれて座っている",fx:G2=>add(G2,"fah","bond",3),then:[{n:"fah",f:"flustered",l:"casual",t:"…ありがと。一回だけよ。誰にも言わないで"}]},
   {t:"みんなに怖い話をする",fx:G2=>add(G2,"fah","bond",1),then:[{n:"fah",f:"angry",l:"casual",t:"ちょっとおおお！！ …続けなさいよ。ファー、怖くないから。腕をつかんでるだけ"}]}]}]},
 {id:"fah_laundry",g:["fah"],ok:G=>rgB(G)>=1,bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"朝になると、全員の練習着がきれいにたたまれて、部屋の前に置いてあった。柔軟剤のいい匂いがする"},
  {n:"mali",f:"surprised",l:"casual",t:"誰が洗ってくれたんですか～マリじゃないですよ"},
  {n:"fah",f:"pout",l:"casual",t:"ファーじゃないから！ファー、寝坊したの。一晩中寝てたんだから！"},
  {n:"nar",t:"ファーの指先は、まだ水でふやけている。虎のジャケットのポケットから、コインランドリーのレシートがのぞいていた",choice:[
   {t:"信じたふりをして、洗ってくれた人にお礼を言う",fx:G2=>add(G2,"fah","bond",3),then:[{n:"fah",f:"flustered",l:"casual",t:"…洗った人、喜んでるんじゃない？知らないけど。ファーは洗ってないからね！"}]},
   {t:"レシートを取り出して見せる",fx:G2=>add(G2,"fah","bond",1),then:[{n:"fah",f:"angry",l:"casual",t:"返しなさいよ！！ …わかったわよ、ファーが洗ったの。誰かの家にいるなら手伝いなさいって、おばあちゃんに教わったの。これで満足！？"}]}]}]},
 {id:"fah_style",g:["fah"],ok:G=>rgB(G)>=4,bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"昼間の車の中で、みんなはふるさとのムエタイの話をした。カティはターサオ、マリはチャイヤー、プロイはコラート、リンはロッブリー。その夜、ファーはいつになく静かだった"},
  {n:"fah",f:"pout",l:"casual",t:"みんな、ふるさとの流派があるのに、ファーにはない。ファーは、本物のリングで覚えただけ …すねてるんじゃないわよ。言っただけ"},
  {n:"fah",f:"sad",l:"casual",t:"ファーって、いったい何流なの。ねえ",choice:[
   {t:"「シリチャイジム流だよ。ファーが、この流派の一人目」",fx:G2=>add(G2,"fah","bond",3),then:[{n:"fah",f:"flustered",l:"casual",t:"…流派の一人目。いい響きじゃない。ファー、それにする。もう変えちゃだめだからね"}]},
   {t:"「誰にも似てない流派だよ」",fx:G2=>add(G2,"fah","bond",2),then:[{n:"fah",f:"happy",l:"casual",t:"誰にも似てない… そうよ、ファーは誰にも似てないもん！あんたも、たまにはいいこと言うじゃない"}]}]}]},
 {id:"duo_kati_mali",g:["kati","mali"],bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:`カティとマリが、夜十一時にこっそりコンビニへお菓子を買いに行き、大きな袋を二つ提げて帰ってきた`},
  {n:"kati",f:"happy",l:"casual",t:"マネージャーさん！クルー・デーンには内緒ですよ。マネージャーさんの分もありますから"},
  {n:"mali",f:"happy",l:"casual",t:`ご当地限定：${D.name}の、コンビニでしか買えないやつですよ～マリが選びました`},
  {n:"nar",t:"五分後、部屋は笑い声とお菓子のくずでいっぱいになった。隣の部屋から、二回ノックで注意された",choice:[
   {t:"袋が空になるまで一緒に食べる",fx:G2=>{add(G2,"kati","bond",2);add(G2,"mali","bond",2);},then:[{n:"kati",f:"happy",l:"casual",t:"これぞ旅の味ですね！"}]},
   {t:"扉の前でクルー・デーンの声をまねする",fx:G2=>{add(G2,"kati","bond",1);add(G2,"mali","bond",1);},then:[{n:"nar",t:"カティとマリが同時に布団にもぐり込んだ。お菓子の袋は、一秒でベッドの下に消えた"},{n:"mali",f:"pout",l:"casual",t:"マネージャーさん、ひどいです～！"}]}]}]},
 {id:"duo_rin_ploy",g:["rin","ploy"],ok:G=>rgB(G)>=2,bg:"hotel_room",s:(G,D)=>[
  {n:"nar",t:"リンの部屋の灯りがまだついている。リンとプロイが、ノートパソコンで今夜の試合の映像を一緒に見ていた"},
  {n:"ploy",f:"happy",l:"casual",t:"黄金虎にいた頃も、毎晩こうやって映像を見てたね。覚えてる？"},
  {n:"rin",f:"sad",l:"casual",t:"覚えています …あなたに何も言わずに辞めた夜のこと、まだ話していませんでしたね。あの夜、何があったのか"},
  {n:"ploy",f:"happy",l:"casual",t:"話さなくていいよ。出ていったのは、リンが正しかった。こっちは少し遅れて出てきただけ …ほら、再生して。第二ラウンドのここ、ガードが下がってるよね？",choice:[
   {t:"椅子を持ってきて、一緒に映像を見る",fx:G2=>{add(G2,"rin","bond",2);add(G2,"ploy","bond",2);},then:[{n:"rin",f:"happy",l:"casual",t:"統計によると、二人より三人で見るほうがいいそうです …今、私が作った統計ですけど"}]},
   {t:"そっと扉を閉めて、二人だけで話してもらう",fx:G2=>{add(G2,"rin","bond",1);add(G2,"ploy","bond",1);},then:[{n:"nar",t:"夜遅くまで、扉の向こうからときどき二人の笑い声が漏れてきた"}]}]}]},
 {id:"duo_fah_kati",g:["fah","kati"],bg:"gas_station",s:(G,D)=>[
  {n:"fah",f:"happy",l:"casual",t:"カティ！角のコンビニまでかけっこ！負けたほうがアイスおごりね！"},
  {n:"kati",f:"happy",l:"casual",t:"受けて立ちます！マネージャーさんが審判ですよ！"},
  {n:"nar",t:"二人は同時に飛び出した。最後の曲がり角でファーが抜き、カティが跳んで、半歩先に店の扉に触れた"},
  {n:"fah",f:"pout",l:"casual",t:"無効！カティ、跳んだもん！ねえ、判定やり直し！",choice:[
   {t:"カティの勝ちにする",fx:G2=>{add(G2,"kati","bond",2);add(G2,"fah","bond",1);},then:[{n:"fah",f:"pout",l:"casual",t:"わかったわよ、ファーがおごる。でも味はファーが選ぶからね！"},{n:"kati",f:"happy",l:"casual",t:"勝って食べるアイスは、どのアイスよりおいしいです！"}]},
   {t:"引き分けにして、二人におごる",fx:G2=>{add(G2,"kati","bond",2);add(G2,"fah","bond",2);},then:[{n:"fah",f:"flustered",l:"casual",t:"…引き分けでもいいわ。次はファーの圧勝だからね！あんたのアイスも、おいしいわよ"}]}]}]}];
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
      playScene([{n:"coach",t:`王座決定戦まで、あと${left}週：${me.name} 対 ${RG[r].champ} 第${x.n||1}試合`},
        {n:"coach",t:(x.n||1)>1?`地方王者は、二試合続けて同じ戦い方はせん。${tape?"見た映像はまだ使える。だが、見たとおりに練習しておけ":"先に、相手の最新の試合の映像を見てこい"}。それから対策をしっかり練習しろ。試合の週になったら、試合の準備に切り替えればいい`
          :`地方王者は、お祭りの相手とは違う。${tape?"映像はもう見たな":"先に相手の映像を見ろ"}。それから、見たとおりに対策を練習しろ。試合の週になったら、試合の準備に切り替えればいい。そこまで練習しておけば、第一ラウンドから有利だ`}],()=>{save();done();},{bg:"camp",look:"casual"});return;}
    /* v1.91.28 round 12: a champion moves in · a camp girl notices a two-timing champion romance · a champion confesses */
    if(R.joinPend&&now>=R.joinPend.abs){const cid=R.joinPend.cid;delete R.joinPend;const S=this.joinSteps(G,cid),k=S.findIndex(x=>x.t==="今週、シリチャイジムに新しい仲間が増えました");this.joinApply(G,cid);
      const B={baibua:"temple",tabtim:"night",alicia:"camp_hanuman",chaba:"sea"};playScene(S.slice(0,k),()=>playScene(S.slice(k),()=>{save();done();},{bg:"camp",look:"casual"}),{bg:B[cid]||"camp",look:"casual"});return;}
    if(R.twoQ&&now>=R.twoQ.abs){const q=R.twoQ;delete R.twoQ;const g=G.F[q.id];if(g&&g.camp==="player"&&!isAway(G,q.id)&&this.isLovC(G,q.cid)&&RG_TWO[q.id]&&(isPartner(G,q.id)||this.isLovC(G,q.id))){add(G,q.id,"bond",-8);
      playScene([{n:q.id,f:"sad",l:"casual",t:RG_TWO[q.id]},{n:"nar",t:`${g.name}が気づいた。相手は${G.F[q.cid].name}`}],()=>{save();done();},{bg:"camp",look:"casual"});return;}}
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
    return `<div class="ctip rg-lvwarn"><img src="${faceSrc("coach")}" alt=""><span><b>${esc(coachNm())}：</b>最初の県チャンピオンは Lv.${rgBeltLv(G,0)} · ${esc(me.name)} Lv.${me.lvl||1} · 挑戦してもいいが、Lv.18まで鍛えてからのほうが戦える</span></div>`;},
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
  book(G,dest,fid,now){const R=G.region,D=ROAD_DEST[dest],me=G.F[fid];if(!R||!D||!me)return {ok:false,why:"データが足りない"};
    if(R.trip)return {ok:false,why:"もう予定の旅がある"};const local=!!(R.belts[D.r]||{})[dest];
    const wk=this.tripWeek(G);if(!wk)return {ok:false,why:"今年は、もう旅に出られる週がない"};if(now&&wk!==G.week)return {ok:false,why:`今週はまだ出発できない · 出発できるのは第${wk}週`};
    if(!this.riders(G,wk).some(f=>f.id===fid))return {ok:false,why:`${me.name}は旅に出られない`};
    const abs=this.base(G)+wk,P=roadPlan(G,dest,null,abs);if(G.cash<P.total)return {ok:false,why:"移動費が足りない"};
    const opp=local?this.localOpp(G,dest,me,abs,1):this.makeOpp(G,dest,me,abs),pay=local?this.localPurse(G,1):this.purse(G),bid=`rg${abs}_${dest}`;
    G.bookings.push({id:bid,a:fid,b:opp,week:wk,tier:"region",rounds:3,win:pay.win,lose:pay.lose,region:local?{r:D.r,dest,local:1,lr:1}:{r:D.r,dest},bg:dest==="chanthaburi"?"bg_region_east.webp":`bg_ring_${dest}.webp`});
    G.cash-=P.total;G.offers=(G.offers||[]).filter(o=>o.week!==wk);
    if(rgEd(G)===1&&!this.regFirst(G))R.first=D.r;R.last=D.r;
    R.trip={abs,season:G.season||1,wk,dest,fid,opp,bid,cost:P.total,car:P.car,fat:P.fat,quick:this.canQuick(G,dest)&&!!R.quickPref,party:this.party(G,fid),noCoach:roadCoachAvail(G)&&!roadCoachIn(G),local:local?1:0};UI.rgNoCoach=false;
    G.log=G.log||[];G.log.push(`遠征を予定：${D.name} 第${wk}週 · 旅費 ${fmt(P.total)}`);return {ok:true,wk,cost:P.total};},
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
      if(p.res==="W"){R.belts[r]=R.belts[r]||{};R.belts[r][dest]=1;if(rgTierOn()){const of=G.F[p.b],tk=(of&&of.rgTier)||rgTierK(G),TD=RG_TIER[tk];if(TD.dust){G.dust=(G.dust||0)+TD.dust;G.log=G.log||[];G.log.push(`✦ 難易度：${TD.n} · 星のかけら +${TD.dust}`);}if(tk==="hard")(R.hardB=R.hardB||{})[dest]=1;}G.log=G.log||[];G.log.push(`${G.F[p.a]?G.F[p.a].name:""}が県王者ベルトを獲得：${D.name}!`);if(G.F[p.a])recordHonor(G,"rgbelt",p.a,G.F[p.a].div,G.week,dest,G.F[p.b]?G.F[p.b].name:this.oppName(G,dest),p.b);rgMsQ(G,{k:"belt1",id:p.a,dest}); /* v1.91.14 (Man): a province belt gets the same ceremony as the main game */
        if(this.beltCount(G,r)===4&&R.champ[r].state==="locked"){rgMsQ(G,{k:"ticket",r});R.champ[r].state="letter";this.champFighter(G,r);
          rgOrg(G,r,`${RG_TITLE[r]}：四つのベルトがそろった`,`シリチャイジムのマネージャー様

貴ジムは${RG[r].name}の四つのベルトをすべてそろえました。${RG[r].champ}（${RG[r].name}王者）との地方王座戦をご案内します。三試合で二勝したほうの勝ち。旅費は主催者が負担します

選手は「試合前 › 四地方王座戦」で選べます`+((t=>t?`\n\n(${t})`:"")(this.tipText(G,r))));rgSay(G,r,`${RG_TITLE[r]}：四つのベルトがそろった`,RG_CH[r].letter);}}
      R.trip=null;R.nextTripAbs=Math.max(R.nextTripAbs||0,abs+RG_TRIP_GAP);(R.gc=R.gc||[]).push(p.b);}},
  /* weekly: post-cup letters and champion chats */
  letters(G){const R=G.region,now=gameWeek(G);R.postDone=R.postDone||{};
    for(const r of RG_ORDER){if(R.post&&R.post[r]!=null&&now>=R.post[r]&&!R.postDone[r]&&RG_POST[r]){R.postDone[r]=1;rgSay(G,r,`手紙 · ${RG[r].champ}`,typeof RG_POST[r]==="function"?RG_POST[r](G):RG_POST[r]);}
      const cid=RG_CID0[r],c=R.champ[r]||{},open=RG_CHAT[cid]&&G.F[cid]&&((R.joined&&R.joined[cid])||c.visit==="done"||c.state==="won"||rgEd(G)>=2);G.chatIn=G.chatIn||{};
      if(open&&!G.chatIn[cid]&&now-((G.chatLastAbs||{})[cid]??-999)>=2&&mulberry32((G.seed||1)+now*31+cid.length)()<.45)G.chatIn[cid]=G.week;}},
  fade(G){const R=G.region,now=gameWeek(G),m=R.meet||{};R.meetT=R.meetT||{};R.miss=R.miss||{};
    for(const r of RG_ORDER){const cid=RG_CID0[r];if(!(m[cid]>0))continue;if(R.meetT[cid]==null){R.meetT[cid]=now;continue;}if(R.joined&&R.joined[cid])continue;
      const gap=now-R.meetT[cid];
      if(gap>=3&&!R.miss[cid]){R.miss[cid]=1;rgSay(G,r,`手紙 · ${RG[r].champ}`,RG_MISS[r]);}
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
  localRun(b,T,cb){const D=ROAD_DEST[T.dest],k=(b.region&&b.region.lr)||1,RND=["一回戦","準決勝","決勝"];
    openFight(b,()=>{const R=G.region,L=R.lastRes,res=L&&L.bid===b.id?L.res:null,me=G.F[b.a],bg=b.bg?b.bg.replace(/\.webp$/,"").replace(/^bg_/,""):"camp";
      if(res==="W"&&k<3&&me&&!(me.injury>0)){const opp=this.localOpp(G,T.dest,me,T.abs,k+1),pay=this.localPurse(G,k+1),b2={...b,id:`${b.id}_r${k+1}`,b:opp,win:pay.win,lose:pay.lose,region:{...b.region,lr:k+1}};G.bookings.push(b2);save();
        playScene([{n:"nar",t:`勝ち${RND[k-1]}！リングアナウンサーが発表した · ${D.name} · ${me.name}、進出：${RND[k]}`},{n:"nar",t:`十五分の休憩。次の相手は ${G.F[opp].name} ${k===1?"同じく一回戦の勝者":"今夜の優勝候補の筆頭"} · この試合の賞金 ${fmt(pay.win)}`}],()=>this.localRun(b2,T,cb),{bg,look:"fight"});return;}
      const champ=res==="W"&&k===3;
      if(champ){G.rep=(G.rep||0)+1;R.localWins=R.localWins||{};R.localWins[T.dest]=(R.localWins[T.dest]||0)+1;G.log=G.log||[];G.log.push(`${me?me.name:""}が地元リングの大会で優勝 · ${D.name} 三連勝 · 名声 +1`);save();}
      playScene([{n:"nar",t:champ?`${me.name}が三連勝！地元リングの大会で優勝 · ${D.name}。観客がリングに花輪を投げ入れた · 名声 +1`:
        res==="W"?`${me.name}勝ち${RND[k-1]}。でも痛みがひどく、先生がここまでと決めた。賞金をもらってホテルへ戻る`:`${me.name}は敗退 · ${RND[k-1]}。出場料と、地元の人たちの拍手をもらった`}],cb,{bg,look:"fight"});});},
  trip(b,done){if(b.region&&b.region.series){this.seriesTrip(b,done);return;}
    const R=G.region,T=R&&R.trip&&R.trip.bid===b.id?{...R.trip}:null,dest=b.region&&b.region.dest;rgDress(G.F[b.b]);
    if(!T||!ROAD_DEST[dest]||typeof ROAD==="undefined"){openFight(b,done);return;}
    this.css();const P=roadPlan(G,dest,T.car||null,T.abs);
    /* v1.91.50 (playtest): a quick trip to a region you know — no drive, no hotel menu, no shop; the nights are rest */
    const fight=(cb)=>T.local?this.localRun(b,T,cb):typeof rfBout==="function"?rfBout(b,T,cb):openFight(b,cb); /* v1.91.533: the province champion walks in with her own habit */
    if(T.quick&&this.canQuick(G,dest)){this.arrive(G,T,P,null);fight(()=>{const n=P.nights||0;if(n){for(const f of roadRiders(G))f.fatigue=Math.max(0,(f.fatigue||0)-10*n);}
      G.log=G.log||[];G.log.push(`ジムに帰着。旅先：${ROAD_DEST[dest].name}${n?` · ホテル泊 ${n}泊 疲労 −${10*n}`:""}`);save();done();});return;}
    ROAD.open(dest,{paid:true,plan:P,onArrive:(P2,front)=>{this.arrive(G,T,P2||P,front);window.__rgHotelR=ROAD_DEST[dest].r;const go=()=>this.hotel(b,T,()=>fight(()=>this.night(T,P2||P,1,done))),A=this.firstArrive(G,ROAD_DEST[dest].r,dest),Bp=this.provArrive(G,dest,!!A);T.fa=A?1:0;
      const goB=()=>Bp?playScene(Bp,go,{bg:RG_RBG[ROAD_DEST[dest].r],look:"casual"}):go();
      if(A){playScene(A,goB,{bg:"gas_station",look:"casual"});}else goB();}});},
  /* v1.91.121 (Man): off-schedule fight — the call, the choice to go, then bout after bout */
  sideRun(T,X,done){const R=G.region,r=ROAD_DEST[T.dest].r,S=R.side[r];S.triedAbs=T.abs;rgTouch(G,X.cid);
    let go=0;playScene([...X.intro(G,ROAD_DEST[T.dest]),{n:"nar",t:"どうする？",choice:[{t:X.go,fx:()=>{go=1;}},{t:X.no,then:X.noT(G)}]}],()=>{
      if(!go){save();done();return;}
      playScene(X.arrive(G),()=>this.sideBout(T,X,0,done),{bg:X.bg,look:"casual"});},{bg:this.hotelBg[r],look:"casual"});},
  sideBout(T,X,i,done){const R=G.region,r=ROAD_DEST[T.dest].r,S=R.side[r],N=X.foes.length,F=X.foes[i],K=QK[F.qk];
    const P=T.party||null,riders=roster(G).filter(f=>(!P||P.includes(f.id))&&!(f.injury>=3)).sort((a,b)=>(a.fatigue||0)-(b.fatigue||0));
    const fin=(won)=>{if(won){S.won=1;R.sideN=(R.sideN||0)+1;G.rep=(G.rep||0)+1;G.log=G.log||[];G.log.push(`${X.title} · 勝ち抜き ${N}試合 · 名声 +1`);}
      const end=()=>{if(won&&X.done)X.done(G,S.how);save();done();};playScene(won?X.win(G):X.lose(G),()=>{if(won&&X.after)X.after(G,T,end);else end();},{bg:X.bg,look:"casual"});};
    if(!riders.length){fin(false);return;}
    let pick=null;
    playScene([{n:"npc",who:K.name,t:F.t},{n:"nar",t:`予定外の試合 第${i+1}試合/${N} · 誰を出す？`,choice:[
      ...riders.slice(0,4).map(f=>({t:`派遣：${f.name} （疲労 ${Math.round(f.fatigue||0)})`,fx:()=>{pick=f.id;}})),
      {t:"いったん引いて、また来る",then:[{n:"nar",t:"ジムのみんなは車へ引き上げた。ならず者たちの笑い声が、後ろから追いかけてくる"}]}]}],()=>{
      if(!pick){fin(false);return;}
      (T.sideFought=T.sideFought||[]).push(pick);const me=G.F[pick],inj=me.injury||0,opp=makeQ(G,F.qk,pick,`side_${r}_${T.abs}_${i}`);
      const b={id:`rgs${T.abs}_${r}_${i}`,a:pick,b:opp,week:G.week,tier:"quest",rounds:3,win:0,lose:0,region:{r,side:1},bg:X.ring,title:X.title};
      openFight(b,()=>{me.injury=inj;const L=R.lastRes,res=L&&L.bid===b.id?L.res:null;save();
        if(res!=="W"){fin(false);return;}
        if(i+1>=N){fin(true);return;}
        playScene([{n:"nar",t:`${me.name}の勝ち！ ${(X.between||[])[i]||""}`}],()=>this.sideBout(T,X,i+1,done),{bg:X.bg,look:"casual"});});},{bg:X.bg,look:"casual"});},
  /* v1.91.114 (Man): the champion meets the camp the first time it reaches each of her belt provinces (after her first-arrival scene, only the province part) */
  provArrive(G,dest,after){const R=G.region,D=ROAD_DEST[dest];if(!R||!D||!RG_PROV[dest])return null;R.provMet=R.provMet||{};if(R.provMet[dest])return null;
    const cid=RG_CID[D.r];if(R.joined&&R.joined[cid])return null;R.provMet[dest]=1;rgTouch(G,cid);const S=RG_PROV[dest](G,D);return after?S.body:[...S.meet,...S.body];},
  /* v1.91.76 (Man): drive → hotel → "head for the ring" → the bout */
  hotel(b,T,go,again){const D=ROAD_DEST[T.dest],me=G.F[b.a],op=G.F[b.b];if(!me||!op){go();return;}
    const girls=roadRiders(G).filter(f=>CANON_IDS.includes(f.id)).sort((a,b2)=>(b2.bond||0)-(a.bond||0)),menu=this.hotelMenu(T,D,girls,1,true);
    const intro=again?[]:[{n:"nar",t:`ホテルにチェックイン · ${D.name}。みんなが荷物を置いた。${me.name}は、ベッドの端で黙ってバンテージを巻いている`},
      T.local?{n:"nar",t:`この旅は遊びに来た。でも今夜は、地元のリングで大会がある。場所は${D.name}。地元の選手八人の勝ち抜き戦で、三連勝した人が今夜の王者。${me.name}は、もう申し込んである`}:
      roadCoachIn(G)?{n:"coach",t:`今夜の相手は${op.name}、県王者だ。地元の客の前で戦う。歓声に浮き足立つなよ`}:{n:"nar",t:`今夜の相手は${op.name}、県王者だ。地元の客の前で戦う。クルー・デーンから電話で一言。「歓声に浮き足立つなよ」`}];
    playScene([...intro,{n:"nar",t:"試合までまだ時間がある。何をする？",choice:menu}],()=>{save();
      if(T.goShop){T.goShop=0;this.shop(T,()=>this.hotel(b,T,go,1),1,1);return;}
      if(T.menuBack){T.menuBack=0;this.hotel(b,T,go,1);return;}
      T.goRing=0;playScene([{n:"nar",t:RG_TO_RING[(G.region.ringN=(G.region.ringN||0)+1)%RG_TO_RING.length]}],()=>go(),{bg:"hotel_room",look:"casual"});},{bg:"hotel_room",look:"casual"});},
  /* the first trip into a region: its champion comes to meet the camp on the way in */
  firstArrive(G,r,dest){const R=G.region;R.arrived=R.arrived||{};if(R.arrived[r]||!RG_ARRIVE[r])return null;R.arrived[r]=1;rgTouch(G,RG_CID[r]);return RG_ARRIVE[r](G,ROAD_DEST[dest]);},
  /* road fatigue for everyone on board (the fighter only half: the corner keeps her off her feet) · the shotgun seat is a small moment */
  arrive(G,T,P,front){window.__rgHotelR=(ROAD_DEST[T.dest]||{}).r||window.__rgHotelR;const fat=P.fat||0;for(const f of roadRiders(G)){const k=f.id===T.fid?.5:1;f.fatigue=Math.min(100,(f.fatigue||0)+Math.round(fat*k));}
    if(front&&G.F[front]){add(G,front,"bond",1);G.F[front].morale=Math.min(100,(G.F[front].morale||0)+2);}
    G.log=G.log||[];G.log.push(`ジムのみんなが到着 · ${ROAD_DEST[T.dest].name} · 疲労 +${fat}`);},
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
        playScene([{n:"nar",t:`ここ、${D.name}での試合が終わった。みんな車の横に立って待っている`,choice:[
          {t:"そのままジムへ帰る",then:[{n:"nar",t:"車は町を出た。県境を越える前に、もう全員眠っていた"}]},
          {t:`もう一泊遊んでいく（宿泊費 ${fmt(cost)})`,fx:G2=>{if(G2.cash<cost){T.extraNo=1;return;}G2.cash-=cost;T.extra=1;}}]}],
          ()=>{if(T.extra)this.night(T,{...P,nights:1},1,done);else{if(T.extraNo)toast("宿泊費が足りない。先にジムへ帰ろう");this.home(T,done);}},{bg:this.hotelBg[r],look:"casual"});return;}
      return this.home(T,done);}
    /* v1.91.122 (Man): a quiet moment with the camp's own girls — at most one a trip, each moment once */
    if(!T.backShop&&!T.warmed&&(rgWarmTied(G,T)||Math.random()<(G.region.warmP!=null?G.region.warmP:.55))){T.warmed=1;const w=rgWarmPick(G,T);if(w){G.region.warm[w.id]=1;save();
      playScene(w.s(G,D,T),()=>this.night(T,P,n,done),{bg:w.bg==="night"?this.hotelBg[r]:w.bg,look:"casual"});return;}}
    const girls=roadRiders(G).filter(f=>CANON_IDS.includes(f.id)).sort((a,b)=>(b.bond||0)-(a.bond||0));
    const choice=this.hotelMenu(T,D,girls,n,false);
    const oddL=RG_ODD[r]||[],oddOn=!T.backShop&&oddL.length&&girls.length&&Math.random()<.4,odd=oddOn?oddL[Math.floor(Math.random()*oddL.length)]:null,og=girls.length?girls[Math.floor(Math.random()*girls.length)]:null,
      oddStep=odd&&og?[{inject:G2=>{const X=RG_ODD_FX[odd.fx]||RG_ODD_FX.none;X[1](G2);return [{n:"nar",t:odd.t.replace(/\{g\}/g,og.name)+(X[0]?` · ${X[0]}`:"")}];}}]:[];
    const back=T.backShop;T.backShop=0;
    playScene([...(back?[]:[{n:"nar",t:nights>1?`第${n}夜 · ${D.name}`:`今夜の宿泊地：${D.name}`}]),...oddStep,{n:"nar",t:"今夜は何をする？",choice}],()=>{
      /* v1.91.78 (Man): the hotel souvenir shop — buy as many as you like, the night is still yours */
      if(T.goShop){T.goShop=0;this.shop(T,()=>{T.backShop=1;this.night(T,P,n,done);},1,1);return;}
      if(T.menuBack){T.menuBack=0;T.backShop=1;this.night(T,P,n,done);return;}this.night(T,P,n+1,done);},{bg:this.hotelBg[r],look:"casual"});},
  /* v1.91.82 (Man): the hotel menu in layers — go out ▸ pick who · go out with the champion · rest at the hotel · souvenirs · (before the bout) straight to the ring */
  hotelMenu(T,D,girls,n,pre){const r=D.r,cid=this.champId[r],C=RG[r],top=girls[0],back={t:"◂ 戻る",fx:()=>{T.menuBack=1;}};
    const outs=[...girls.map(g=>({t:`一緒に行く：${g.name}`,fx:G2=>{add(G2,g.id,"bond",2);g.morale=Math.min(100,(g.morale||0)+4);},then:[{n:g.id,f:"happy",l:"casual",t:this.girlLine(g.id,D.name)}]})),
      ...(RG_OUT[T.dest]&&girls.length?[{t:`みんなで行く：${RG_OUT[T.dest].t}`,fx:G2=>{for(const f of roadRiders(G2))f.morale=Math.min(100,(f.morale||0)+3);add(G2,girls[0].id,"bond",1);},then:[{n:"nar",t:RG_OUT[T.dest].l.replace(/\{g\}/g,girls[n%girls.length].name)+" · 士気 +3"}]}]:[]),back];
    /* v1.91.343 (Man): ask the local kru for a wai khru posture — once a trip, only after the camp has won here */
    const ramO=!pre&&!T.ramDone&&typeof ramLocalOffer==="function"?ramLocalOffer(G,T.dest):null;
    const ramOpt=ramO?[T.won?{t:`ワイクルーの型を習いに行く：${ramO.kru}`,fx:()=>{T.ramDone=1;},then:ramLocalSteps(G,T.dest,ramO,girls)}
      :{t:`ワイクルーの型を習いに行く：${ramO.kru}（先にここの試合に勝つこと）`,then:[{n:"npc",who:ramO.kru,t:"どこのジムだか知らんが、まだ腕前も見とらん… この町のリングで勝ってから、話しに来い"},{n:"nar",t:"先に"+((ROAD_DEST[T.dest]||{}).name||"この県")+"の試合に勝たないと、先生は教えてくれない"}],fx:()=>{T.menuBack=1;}}]:[];
    return [
      ...ramOpt,
      ...(outs.length>1?[{t:`遊びに行く：${D.name} ▸`,then:[{n:"nar",t:"誰を誘う？",choice:outs}]}]:[]),
      {t:`一緒に出かける：${C.champ}（王者：${C.name})`,fx:G2=>{rgMeet(G2,cid,3);this.dateMark(G2,cid,T.dest);},
        then:[...this.dateLines(cid,D,T.dest),...rgJealStep(G,C.champ,3)]},
      {t:"ホテルで休む（疲労 −10）",fx:G2=>{for(const f of roadRiders(G2))f.fatigue=Math.max(0,(f.fatigue||0)-10);},then:[{n:"nar",t:pre?"会場へ行く時間まで、みんな部屋で休んだ · 疲労 −10":"みんな早くに寝て、朝にはすっきりした · 疲労 −10"}]},
      ...(pre?[]:[{t:"ホテルの駐車場で軽く練習する",fx:G2=>{for(const f of roadRiders(G2)){f.exp=(f.exp||0)+6;f.fatigue=Math.min(100,(f.fatigue||0)+2);}},then:[{n:"nar",t:"駐車場の灯りの下でミットを蹴っていたら、ホテルの守衛さんが見に来た · 経験 +6"}]}]),
      {t:`🛍 お土産を買う${D.name}（時間はかからない）`,fx:()=>{T.goShop=1;}},
      ...(pre?[{t:"そのまま会場へ ▸",fx:()=>{T.goRing=1;}}]:[])];},
  home(T,done){window.__rgHotelR=null;const R=G.region;R.shopSeen=R.shopSeen||{};if(!T.shopDone){T.shopDone=1;if(!R.shopSeen[T.dest]){R.shopSeen[T.dest]=1;this.shop(T,()=>this.home(T,done),1);return;}} /* v1.91.166 (Man): the roadside shop stop only the first time per province — the hotel shop stays open every trip */G.log=G.log||[];G.log.push(`ジムに帰着。旅先：${ROAD_DEST[T.dest].name}`);save();done();},
  /* v1.89.23: the souvenir shop on the way out of town — the only place regional souvenirs are sold; keep buying until you get back on the bus */
  shopIntro:{north:"帰り道、車は道ばたのお土産屋に寄った。サー紙の傘が列になって吊られ、美しい織物が木の机にたたんで置いてある",
    isan:"町を出る前、車は県の絹織物センターに寄った。三角枕が山のように積まれ、プレーワーの絹がガラスの棚に掛かっている",
    central:"帰る前、車は道ばたの工芸店に寄った。壁からコーンの仮面がにらみ、棚にはベンジャロンの器が並んでいる",
    south:"町を出る前、車は海辺のお土産屋に寄った。店先に影絵人形が透けて吊られ、ガラスの棚には真珠が置いてある"},
  shop(T,next,first,hotel){const r=ROAD_DEST[T.dest].r,L=SOUV_IDS.filter(k=>GIFTS[k].souv===r&&(!GIFTS[k].pv||GIFTS[k].pv===T.dest)).sort((a,b)=>(GIFTS[b].pv?1:0)-(GIFTS[a].pv?1:0));if(!L.length){next();return;}
    G.souv=G.souv||{};const st={};
    const choice=[...L.map(k=>({t:`買う：${GIFTS[k].name} (${fmt(GIFTS[k].price)}${G.souv[k]?` · 所持 ${G.souv[k]}`:""})`,
        fx:G2=>{if(G2.cash<GIFTS[k].price){st.no=1;return;}G2.cash-=GIFTS[k].price;G2.souv=G2.souv||{};G2.souv[k]=(G2.souv[k]||0)+1;st.got=k;}})),
      {t:hotel?"もういい、部屋に戻る":first?"買わずに、車でジムへ帰る":"もういい、車でジムへ帰る",fx:()=>{st.end=1;}}];
    const pv=L.find(k=>GIFTS[k].pv),head=hotel&&first?[{n:"nar",t:`ホテルの隣のお土産屋は、まだ灯りがついている${pv?` ${GIFTS[pv].name}の名物${ROAD_DEST[T.dest].name}が、店先に並んでいる`:""}`}]:first?[{n:"nar",t:this.shopIntro[r]},{n:"nar",t:"お土産は少し高いが、女の子たちの心をぐっとつかめる · 買っておいて、あとで渡してもいい（こういう店は旅先だけ）"}]:[];
    playScene([...head,{n:"nar",t:first?"何か買って帰る？":"ほかに買う？",choice}],()=>{
      if(st.end){next();return;}if(st.no)toast("お金が足りない");if(st.got)toast(`購入：${GIFTS[st.got].name} · 「ジム › お土産」で渡せる`);this.shop(T,next,0,hotel);},{bg:this.hotelBg[r],look:"casual"});},
  /* v1.91.114 (Man): her own night the first time in each province, then her usual nights in turn */
  dateMark(G,cid,dest){const R=G.region;R.dated=R.dated||{};if(RG_DATE[dest]&&!R.dated[dest]){R.dated[dest]=1;return;}R.dateN=R.dateN||{};R.dateN[cid]=(R.dateN[cid]||0)+1;},
  dateLines(cid,D,dest){const R=G.region;if(dest&&RG_DATE[dest]&&!(R.dated||{})[dest])return RG_DATE[dest](G);const P=RG_DATEP[cid];if(P&&P.length)return P[((R.dateN||{})[cid]||0)%P.length](G);
    const L={
    baibua:[{n:"baibua",f:"flustered",l:"casual",t:`今夜の歩行者天国は、人が多いですね… はぐれそうになったら、私の袖、つかんでもいいですよ`},{n:"nar",t:"バイブアは、マネージャーが追いつけるようにゆっくり歩いた。手が何度もぶつかりそうになった。でも、どちらも何も言わなかった"}],
    tabtim:[{n:"tabtim",f:"happy",l:"casual",t:"ソムタム食べに行こうよ！ここ、すっごくおいしいんだ… あはははは、辛くて涙が出てきた"},{n:"nar",t:"タプティムの笑い声が店じゅうに響く。でも、マネージャーがティッシュを差し出すと、少しのあいだ黙り込んだ"}],
    alicia:[{n:"alicia",f:"flustered",l:"casual",t:"誤解しないでくださいね。一緒に歩いてくれる人がほしかっただけです。今夜は、カメラも切ってあります…"},{n:"nar",t:"アリシアは一晩中スマホを伏せて置き、一度も手に取らなかった"}],
    chaba:[{n:"chaba",f:"happy",l:"casual",t:"…夜の海、きれい"},{n:"nar",t:"チャバーはもう何も言わなかった。でも、水が足首に届くまで、隣に立っていた"}]};
    return L[cid]||[{n:"nar",t:`夜の散歩 · ${D.name}`}];},
  jealLine(id,champ){const L={kati:`マネージャーさん、一緒に歩いてきたの、${champ}さんですか… いえ、私、聞いてません`,mali:`マリ、見ましたよ～一緒だったの、${champ}さんですよね… マリも行きたかったです`,
    rin:`一緒に行く：${champ}さんと二時間十二分。計っていたわけじゃありません。たまたま時計を見ただけです`,ploy:`一緒に行く：${champ}さんと行ってきたんだ。いいじゃない …なんでこっちに聞くの`,fah:`ふーん、${champ}と行ってきたんだ！ファー、すねてないから！ただ…お腹すいただけ！`};return L[id]||"…";},
  girlLine(id,city){const L={kati:`今夜の市場、${city}はお菓子がいっぱいですね… 私に一つ買ってもらえませんか。本当に一つだけです`,mali:`${city}の夜、すごくきれいです～マリを連れてきてくれて、ありがとうございます。ずっと覚えてますね`,
    rin:`おいしいお店をメモしておきました。${city}で三軒です。まず一軒目に行きましょう。時間はちょうど足ります`,ploy:`連れてきてなんて頼んでないよ …でも、ありがとう`,fah:`${city}って、変わった食べ物だらけ！ファー、全部試すから。あんたのおごりね！`};return L[id]||`今夜の${city}、楽しいね`;},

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
  startSeries(G,r,fid){const c=G.region.champ[r],me=G.F[fid];if(!c||c.state!=="letter"||!me||me.camp!=="player")return {ok:false,why:"選手を選べない"};
    if(this.overTime(G))return {ok:false,why:"今回の四地方王座戦は時間切れ · 次の大会でまた挑戦できます"};
    Object.assign(c,{state:"series",fid,w:0,l:0,n:0,next:null,bo:(c.tries||0)>=1?1:3}); /* v1.91.166 (Man): a rematch after a lost series is one deciding bout */this.champFighter(G,r,me);
    const s=this.schedule(G,r,gameWeek(G)+1);if(!s){c.state="letter";c.fid=null;return {ok:false,why:"今年は、王座戦に足りる週が残っていない"};}
    G.log=G.log||[];G.log.push(`${RG_TITLE[r]}: ${me.name} vs ${RG[r].champ} · 第1試合 第${s.wk}週${s.season!==(G.season||1)?` （来年）`:""}`);
    return {ok:true,s};},
  seriesResult(G,r,p){const R=G.region,c=R.champ[r];if(!c||c.state!=="series")return;rgTouch(G,RG_CID[r]);const abs=c.next?c.next.abs:gameWeek(G),me=G.F[c.fid];
    c.n=(c.n||0)+1;if(p.res==="W")c.w++;else if(p.res==="L")c.l++;c.next=null;R.nextTripAbs=Math.max(R.nextTripAbs||0,abs+RG_TRIP_GAP);G.log=G.log||[];
    const need=c.bo===1?1:2;if(c.w>=need){c.state="won";c.wonAbs=abs;if(rgTierOn()&&c.tier){const TD=RG_TIER[c.tier];if(TD&&TD.dust)G.dust=(G.dust||0)+TD.dust*3;if(c.tier==="hard")(R.hardC=R.hardC||{})[r]=1;}if(me)G.lastBig={a:me.id,b:this.champId[r],win:"A",wk:G.week,absWeek:gameWeek(G),shown:false,cup:r,cupName:RG[r].name}; /* v1.91.166 (Man): a regional title always gets the village news + aunties */(R.post=R.post||{})[r]=abs+1;R.cups=R.cups||[];if(!R.cups.includes(r))R.cups.push(r);G.cash+=RG_CUP_PRIZE;G.rep+=4;
      if(me){G.honors=G.honors||[];const key=`${G.season||1}:rg_${r}:${me.div}::${me.id}`;if(!G.honors.some(h=>h.key===key))G.honors.push({key,season:G.season||1,week:G.week,id:me.id,div:me.div,kind:"rg_"+r,opp:`${RG[r].champ} · 勝利 ${c.w}-${c.l}`});}
      /* v1.91.120 (Man): all four regional cups = national level — every fighter who won a cup this edition gets it in the hall */
      if(R.cups.length>=4&&!R.natDone){R.natDone=1;G.honors=G.honors||[];const ws=new Set();for(const h of G.honors)if(/^rg_/.test(h.kind)&&!(h.season&&((h.season-1)*52+(h.week||1))<(R.startAbs||0)))ws.add(h.id);
        for(const id of ws){const k=`${G.season||1}:rgnat:${rgEd(G)}::${id}`;if(!G.honors.some(h=>h.key===k))G.honors.push({key:k,season:G.season||1,week:G.week,id,div:(G.F[id]||{}).div,kind:"rgnat",opp:"4つのトロフィー · 四地方王座戦"});}}
      rgMsQ(G,{k:["cup1","cup2","cup3","nat"][Math.min(3,R.cups.length-1)],id:me?me.id:null,r});rgMeet(G,this.champId[r],4);R.just={r,kind:"cup",res:p.res,w:c.w,l:c.l};
      G.log.push(`${HONOR_LABEL["rg_"+r]}: ${me?me.name:""} ${c.w}-${c.l} ${RG[r].champ} · 賞金 ${fmt(RG_CUP_PRIZE)}`);return;}
    if(c.l>=need){c.state="lost";c.tries=(c.tries||0)+1;c.letterAbs=abs+1;R.just={r,kind:"lost",res:p.res,w:c.w,l:c.l};
      G.log.push(`${RG_TITLE[r]}: ${RG[r].champ}が王座を防衛 ${c.l}-${c.w}`);return;}
    R.just={r,kind:"bout",res:p.res,w:c.w,l:c.l,n:c.n};const s=this.schedule(G,r,abs+2); /* v1.90.17 (Man): bouts two weeks apart */
    /* between bout 1 and bout 2 the champion drops by the camp (round 4) — missed if bout 2 comes first */
    if(c.n===1&&!c.visit){c.visit="due";rgSay(G,r,`${RG[r].champ}がジムに遊びに来る`,(RG_VISITMSG[RG_CID0[r]]&&!(G.region.nc&&G.region.nc[r])?RG_VISITMSG[RG_CID0[r]]:`${RG[r].champ}から知らせが来た。第2試合の前に、ジムへ遊びに来るそうだ`)+`

（「試合前 › 四地方王座戦」で迎えられる · 第2試合の前まで）`);}
    else if(c.n>=2&&c.visit==="due")c.visit="missed";
    G.log.push(`${RG_TITLE[r]} 第${c.n}試合: ${p.res==="W"?"勝ち":p.res==="L"?"負け":"引き分け"} · スコア ${c.w}-${c.l}${s?` · 次の試合 第${s.wk}週`:""}`);},
  /* weekly: a hurt fighter gets the bout moved, a dropped bout is rescheduled, a lost series sends a new letter later */
  seriesWeekly(G){const R=G.region,now=gameWeek(G);
    {const n=(R.cups||[]).length;if(!R.close&&!R.endWarn&&n>=1&&n<4&&now>=(R.startAbs||0)+130){R.endWarn=1; /* v1.91.47: half a year of warning before the time limit */
      addMail(G,{kind:"letter",tone:"naka",from:"ナーガ・エナジードリンク",title:"四地方王座戦：残り約半年",body:"シリチャイジムのマネージャー様\n\n今回の四地方王座戦は、あと半年ほどで幕を閉じます。それ以降、地方王座への新しい挑戦状は届きません。途中の対戦は最後まで行い、その後バンコクで閉会式を開きます\n\n残りのトロフィーは、時間切れの前にどうぞ\n\nナーガ・エナジードリンク · ナーガを飲めば、いくらでも戦える！"});}}
    for(const r of RG_ORDER){const c=R.champ[r];if(!c)continue;
      if(c.state==="lost"&&now>=(c.letterAbs||0)&&!this.overTime(G)){c.state="letter";c.fid=null;c.w=0;c.l=0;c.n=0;
        rgOrg(G,r,`${RG_TITLE[r]}：新たな挑戦状`,`シリチャイジムのマネージャー様

${RG[r].champ}（${RG[r].name}王者）が地方王座への挑戦を再び受け付けます · 再戦は一試合で決着 · 選手は「試合前 › 四地方王座戦」で選べます`+((t=>t?`\n\n(${t})`:"")(this.tipText(G,r))));rgSay(G,r,`${RG_TITLE[r]}：新たな挑戦状`,RG_CH[r].again);continue;}
      if(c.state!=="series")continue;const me=G.F[c.fid];
      if(!me||me.camp!=="player"){G.bookings=G.bookings.filter(b=>!(c.next&&b.id===c.next.bid));Object.assign(c,{state:"letter",fid:null,w:0,l:0,n:0,next:null});continue;}
      const x=c.next;
      if(!x){this.schedule(G,r,now+1);continue;}
      const booked=G.bookings.find(b=>b.id===x.bid),pend=(R.pend||[]).some(p=>p.bid===x.bid);
      if(x.abs<now&&!booked&&!pend){this.postpone(G,r,now+2,"試合が予定どおり行われなかった");continue;}
      if(x.abs===now&&me.injury>0){G.bookings=G.bookings.filter(b=>b.id!==x.bid);this.postpone(G,r,now+me.injury+1,`${me.name}はまだケガが治っていない`);continue;}
      this.ensureBooking(G,r);}},
  postpone(G,r,from,why){const c=G.region.champ[r];c.next=null;const s=this.schedule(G,r,from);
    rgOrg(G,r,`試合延期：${RG_TITLE[r]}`,`${why} · 主催者が延期 第${(c.n||0)+1}試合${s?` → 第${s.wk}週に変更${s.season!==(G.season||1)?` （来年）`:""}`:""}`);rgSay(G,r,`試合延期：${RG_TITLE[r]}`,RG_CH[r].wait);},
  /* the championship trip: drive (paid by the sponsor) → the champion before the bell → the bout → cup or hotel → home */
  seriesTrip(b,done){const r=b.region.r,c=G.region.champ[r],dest=RG[r].fin;
    if(!c||!ROAD_DEST[dest]||typeof ROAD==="undefined"){openFight(b,done);return;}
    this.css();const abs=c.next?c.next.abs:gameWeek(G),P=roadPlan(G,dest,null,abs),T={abs,dest,fid:b.a,series:1,bid:b.id};P.help=0;P.total=P.gross;/* the sponsor pays the whole bill here */G.region.just=null;
    ROAD.open(dest,{paid:true,sponsor:true,plan:P,onArrive:(P2,front)=>{const PP=P2||P;this.arrive(G,T,PP,front);
      playScene(this.preBout(r,b),()=>openFight2(b,()=>this.afterBout(T,PP,done)),{bg:"rg_"+RG_CH[r].ring,look:"fight"});}});},
  preBout(r,b){const c=G.region.champ[r],H=RG_CH[r],cid=this.champId[r],me=G.F[b.a],n=b.region.series,sc=`${c.w}-${c.l}`;
    const t=c.tries||0,head={n:"nar",t:`${H.venue} · ${RG_TITLE[r]} 第${n}試合${n>1?` · スコア ${me.name} ${sc} ${RG[r].champ}`:""}${t?` · 再戦 第${t}回`:""}`};
    const NC=G.region.nc&&G.region.nc[r],bi=n===1?0:c.w===1&&c.l===1?2:1,P2=t?(NC?RG_PRE2._nc:RG_PRE2[cid]):null,line=P2&&P2[bi]?P2[bi][(t-1)%P2[bi].length]:H.pre[bi];
    const mine=CANON_IDS.includes(me.id)?[{n:me.id,f:"angry",l:"fight",...(NC?{}:{with:cid}),t:t&&n===1&&RG_REPLY2[me.id]?RG_REPLY2[me.id]:me.id===H.pair?H.pairLine:H.reply}]:[{n:"nar",t:`${me.name}はうなずいて、赤コーナーへ戻っていく`}];
    return [head,...(rgEd(G)>=2&&n===1&&!NC?[{n:"nar",t:`${RG[r].champ}は地方王座をまた一期守り抜いた。三年前よりも強くなっている`}]:[]),{...this.spk(r,n===1?"happy":"angry","fight"),t:line(me.name)},...mine];},
  afterBout(T,P,done){const R=G.region,J=R.just;R.just=null;if(J&&(J.kind==="cup"||J.res==="W"))T.won=1; /* v1.91.343: a win here opens the local kru's posture lesson at the hotel */const r=ROAD_DEST[T.dest].r,H=RG_CH[r],cid=this.champId[r];
    if(!J){this.home(T,done);return;}
    if(J.kind==="cup"){AU.startMusic&&AU.startMusic("victory");AU.sfx&&AU.sfx("champ");
      {const aw={kind:"rg_"+r,key:"cup"+r};AU.startMusic("victory");AU.sfx("champ");playScene(H.cup(G,J),()=>{AU.startMusic("hub");T.cupNight=rgEd(G)===1?1:0;const go=()=>this.night(T,P,1,done);if(typeof rsPop==="function"&&rsNew(G,r))rsPop(r,go);else go();},{bg:"rg_"+H.ring,look:"fight",award:aw});
        [600,1300,2200,3300,4700,6200].forEach(ms=>setTimeout(()=>{if(UI.scene&&UI.scene.award===aw)AU.sfx("pop");},ms));}return;} /* v1.91.14: the cup gets the ceremony overlay, fireworks and the victory song */
    const t2=(R.champ[r]||{}).tries||0,P2=t2?((R.nc&&R.nc[r])?RG_POST2._nc:RG_POST2[cid]):null,L2=P2&&(J.res==="W"?P2.lose:P2.win);
    const steps=J.kind==="lost"?H.lost(G,J):[{...this.spk(r,J.res==="W"?"sad":"happy","fight"),t:L2&&L2.length?L2[(t2+(J.n||1))%L2.length]:(J.res==="W"?H.lose:H.win)[Math.min(2,(J.n||1)-1)]},
      {n:"nar",t:`現在のスコア ${J.w}-${J.l} · 次の試合は約2週間後`}];
    playScene(steps,()=>this.night(T,P,1,done),{bg:"rg_"+H.ring,look:"fight"});},
  /* the series fighter picker (modal) */
  /* v1.91.50 (playtest): Daeng watches the champion's tapes and says who fits — a player sending the wrong girl lost a series ten times without knowing why */
  /* v1.91.57 (Man): Daeng names the champion's weak spot, not the girl to send — the player works out who fits (fighter styles show on each fighter's page) */
  tipFor(G,r){const H=RG_CH[r],S=(H&&H.sty)||[];if(!S.length||typeof FSTYLE_BEATS==="undefined")return null;
    const sc=Object.keys(FSTYLE_BEATS).map(x=>[x,S.filter(y=>FSTYLE_BEATS[x].includes(y)).length]).sort((a,b)=>b[1]-a[1]);const top=sc[0][1];return top?{weak:sc.filter(x=>x[1]===top).map(x=>x[0]).slice(0,2)}:null;},
  tipText(G,r){const t=this.tipFor(G,r);if(!t)return "";const D={power:"足を止めて重いパンチを打ち合う相手",pressure:"休まず前に出て圧をかける相手",counter:"落ち着いてカウンターを待つ相手",footwork:"動きが速くフットワークのいい相手",inside:"中に入って密着してくる相手"};
    return `クルー・デーンの映像分析：${RG[r].champ} · 弱点：苦手なのは、${t.weak.map(x=>D[x]).join("、または")}`;},
  seriesHTML(r){const C=RG[r],H=RG_CH[r],c=G.region.champ[r],R=roster(G).filter(f=>!f.injury);if(!UI.rgFid||!R.some(f=>f.id===UI.rgFid))UI.rgFid=R[0]?R[0].id:null;
    const pay=this.seriesPurse(G);
    return `<h2>${esc(RG_TITLE[r])}</h2><p class="meta">${esc(C.champ)} · ${esc(C.nick)} · 会場 ${esc(ROAD_DEST[C.fin].name)}</p>
     <div class="kv-row"><span>形式</span><b>${(G.region.champ[r].tries||0)?"再戦 · 一試合で決着 · 5ラウンド":"3試合で2勝 · 各5ラウンド · 約2週間おき"}</b></div>${(G.region.champ[r].tries||0)?`<div class="kv-row"><span>再戦</span><b class="goldt">これまでの敗退 ${G.region.champ[r].tries} 回 · この王者の癖がだんだん分かってきた</b></div>`:""}
     ${(t=>t?`<p class="goldt rg-tip">${rgPx("tape")}${esc(t)}</p>`:"")(this.tipText(G,r))}
     <div class="kv-row"><span>持ち味：${esc(C.champ)}</span><b>${esc(H.perk.name)}</b></div><p class="meta">${esc(H.perk.desc)}</p>
     <div class="kv-row"><span>1試合の報酬</span><b class="num">${fmt(pay.win)} / 敗北 ${fmt(pay.lose)}</b></div><div class="kv-row"><span>トロフィー獲得</span><b class="num">${fmt(RG_CUP_PRIZE)}</b></div>
     <h3>シリーズを通して戦う選手</h3>${R.length?`<div class="rg-pick">${R.map(f=>`<button class="btn sm" data-act="rgsfid" data-v="${f.id}" aria-pressed="${f.id===UI.rgFid}">${faceImg(f,"sm")}${esc(f.name)} <small>Lv.${f.lvl||1}</small></button>`).join("")}</div>`:`<p class="redt">試合に出られる選手がいない</p>`}
     <p class="meta">決めたらシリーズが終わるまで交代できない · ケガ = 延期 · 旅費は毎試合主催者の負担${c.tries?` · 第${c.tries+1}回`:""}</p>
     <div class="mfoot"><button class="btn" data-act="closeModal">あとで</button><button class="btn primary" data-act="rgsgo" data-v="${r}" ${UI.rgFid?"":"disabled"}>挑戦を受ける</button></div>`;},
  finRow(r){const C=RG[r],c=G.region.champ[r]||{},n=this.beltCount(G,r),F=ROAD_DEST[C.fin],me=G.F[c.fid];
    const st=c.state==="won"?`<span class="rg-belt">${rgPx("cup")}トロフィー獲得</span>`:n<4?`<span class="meta">${rgPx("lock")}まずベルト4本（${n}/4)</span>`
      :c.state==="letter"?`<button class="btn sm gold" data-act="rgser" data-v="${r}">王座戦の選手を選ぶ</button>`
      :c.state==="series"?`<span class="meta">${me?esc(me.name):""} ${c.w}-${c.l}${c.next?` · 試合 ${c.next.n} 第${c.next.wk}週${c.next.season!==(G.season||1)?` （来年）`:""}`:""}</span>${c.visit==="due"?`<button class="btn sm gold" data-act="rgvisit" data-v="${r}">ジムに迎える：${esc(C.champ)}</button>`:c.visit==="done"?`<button class="btn sm" data-act="rgduel" data-v="${r}">練習で対戦</button>`:""}`
      :c.state==="lost"?`<span class="meta">${esc(C.champ)}が王座を防衛 · ${this.overTime(G)?"今回の大会は時間切れ":"新しい挑戦状を待つ"}</span>`:`<span class="meta">${rgPx("mail")}王者からの手紙を待つ</span>`;
    const chat=""; /* v1.91.72 (Man): her chat lives in the Characters tab like everyone else's — no chat button on the region card */
    const R=G.region,cid=RG_CID[r],gap=(R.meet||{})[cid]>0&&(R.meetT||{})[cid]!=null?gameWeek(G)-R.meetT[cid]:0;
    return `<div class="rg-prov rg-fin"><span><b>${esc(F.name)}</b> <small>地方王座戦の会場</small>${gap>=3?`<small class="rg-miss">${rgPx("think")}${gap} 週間、会っていない${esc(C.champ)}</small>`:""}</span>${chat}${st}</div>`;},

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
    return `<p class="meta">今週のガソリン価格 <b class="rg-fuel ${b}">฿${p.toFixed(2)}/リットル · ${b==="cheap"?"安い":b==="high"?"高い":"ふつう"}</b> · ${esc(roadFuelHint(G))}</p>`;},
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
  lbName(G,k){if(k.startsWith("pc:")){const d=k.slice(3);return {n:this.oppName(G,d),c:`県チャンピオン${ROAD_DEST[d]?ROAD_DEST[d].name:""}`,col:RG[ROAD_DEST[d].r].col};}
    if(k.startsWith("rc:")){const r=k.slice(3);return {n:RG[r].champ,c:`チャンピオン${RG[r].name}`,col:RG[r].col,rc:1};}
    const f=G.F[k];return {n:f?f.name:k,c:"シリチャイジム",us:1,f};},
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
    const rows=S.map((k,i)=>{const N=this.lbName(G,k),fm=(L.form[k]||[]).map(x=>`<b class="fm ${x}">${x==="W"?"勝":x==="L"?"敗":"分"}</b>`).join("");
      return `<div class="lb-row ${N.us?"us":""}" style="--rc:${N.col||"#c8283c"}"><span class="lb-n">${i+1}</span>${mv(k)}<span class="lb-who">${N.f?faceImg(N.f,"sm"):""}<span><b>${esc(N.n)}</b><small>${esc(N.c)}</small></span></span><span class="lb-rec">${L.w[k]||0}-${L.l[k]||0}${L.d[k]?`-${L.d[k]}`:""}<small>${L.ko[k]?`KO ${L.ko[k]}`:""}</small><span class="lb-fm">${fm}</span></span><b class="lb-pts">${L.pts[k]||0}</b></div>`;}),top=rows.filter((x,i)=>i<5||this.lbName(G,S[i]).us).join(""),rest=rows.filter((x,i)=>!(i<5||this.lbName(G,S[i]).us)).join("");
    const nm=k=>esc(this.lbName(G,k).n);
    const log=L.log.length?L.log.slice(0,10).map(x=>`<div class="kv-row"><span><small>第${x.wk}週</small> ${nm(x.a)} <b>${x.r==="W"?"勝ち":x.r==="L"?"負け":"引き分け"}</b> ${nm(x.b)}${x.stop&&x.r!=="D"?" <small>（途中決着）</small>":""}</span><span class="num">+${x.pa} / +${x.pb}</span></div>`).join(""):`<p class="meta">今回はまだ試合がない</p>`;
    return `<section class="px card rg-head"><div><h3>四地方王座戦 順位表</h3><span class="meta">第${R.edition||1}回${this.nextEdTxt(G)}</span></div>
      <p class="meta">勝ち 3点 · 途中決着の勝ち +1 · 引き分け 1 · 県王者と地方王者どうしは週2試合 · 矢印は週の始めとの比較</p>
      ${this.overTime(G)?`<p class="meta redt">今回の大会は時間切れ</p>`:""}</section>
      <section class="px card"><div class="lb-head"><span>#</span><span></span><span>選手</span><span>戦績</span><span>点</span></div>${top}${rest?`<details class="rg-more"><summary>全順位を見る</summary>${rest}</details>`:""}</section>
      <section class="px card"><h4>最近の試合</h4>${log}</section>`;},
  html(){this.css();
    if(!G.region){
      return `<section class="px card"><h3>四地方王座戦</h3><p>Arc 3を終えると、招待状がジムに届く</p>
       ${!REGION_LIVE?`<div class="mfoot"><button class="btn gold" data-act="rgdevstart">章を今すぐ開く（テストモード）</button></div>`:""}</section>`;}
    rgApply(G);const R=G.region,T=R.trip,cups=(R.cups||[]).length,belts=this.beltTotal(G),nx=T?null:this.tripWeek(G);
    const tripCard=T?`<section class="px card rg-trip"><h3>予定の遠征</h3><div class="kv-row"><span>${esc(ROAD_DEST[T.dest].name)} · ${esc(RG[ROAD_DEST[T.dest].r].name)}</span><b>第${T.wk}週</b></div>
       <div class="kv-row"><span>選手</span><b>${G.F[T.fid]?esc(G.F[T.fid].name):"-"}</b></div><div class="kv-row"><span>対戦相手</span><b>${G.F[T.opp]?esc(G.F[T.opp].name):"-"}</b></div>
       <div class="kv-row"><span>旅費（支払い済み）</span><b class="num">${fmt(T.cost)}</b></div>
       <p class="meta">その週はジム全員で出かけるので、ほかの試合は受けない</p><div class="mfoot"><button class="btn" data-act="rgcancel">遠征をやめる（返金）</button></div></section>`:"";
    const regs=RG_ORDER.map(r=>{const C=RG[r],b=R.belts[r]||{},n=this.beltCount(G,r),ch=R.champ[r]||{},F=ROAD_DEST[C.fin];
      const rows=C.prov.map(p=>{const D=ROAD_DEST[p],got=b[p],nights=roadNights(D.km);
        const P=R.pc&&R.pc[p];return `<div class="rg-prov"><span><b>${esc(D.name)}</b> <small>${D.km}km · ${nights?`宿泊 ${nights}晩`:"日帰り"}</small>${P?this.histHTML(P,p,`県王者：${rgNm(P,p)}`):""}</span>${got?`<span class="rg-belt">${rgPx("belt")}ベルト獲得${R.hardB&&R.hardB[p]?" 👑":""}</span>`:`<button class="btn sm${T||!nx?"":" primary"}" data-act="rgplan" data-v="${p}" ${T||!nx?"disabled":""}>計画する</button>`}</div>`;}).join("");
      const fin=this.finRow(r);
      return `<section class="px card rg-reg" style="--rc:${C.col}"><h3>${esc(C.name)}</h3><div class="rg-champ">地方王者：<b>${esc(C.champ)}</b> · ${esc(C.nick)}${R.nc&&R.nc[r]?this.histHTML(R.nc[r],R.nc[r].home,"新しい地方王者の戦歴"):""}</div>${rows}${fin}</section>`;}).join("");
    return `${this.pathHTML(G)}${!R.gala?`<p class="meta rg-gala">${rgPx("party")}四地方王座戦の発表会 バンコク ${R.galaAbs!=null&&gameWeek(G)<R.galaAbs?"来週末に開催":"今週末に開催"} · ジム全員が招待されている</p>`:""}${this.nagaStrip(G)}${this.boardHTML2(G)}${rgTierHTML(G)}
     ${!REGION_LIVE?`<p class="meta">テストモード：<button class="btn sm" data-act="rggala" data-v="gala">発表会を見る</button> <button class="btn sm" data-act="rgclosetest">閉会式を見る</button> 地下試合のテスト（オープンルール）：${NL_ORDER.map(k=>`<button class="btn sm" data-act="nltest" data-v="${k}">${esc(NL[k].name)}</button>`).join(" ")}${(R.cups||[]).length?` <button class="btn sm" data-act="rggala" data-v="c1">緑の封筒の場面を見る</button>`:""}</p>`:""}${!REGION_LIVE?`<details class="rg-dev"><summary>テストモード：元のカード</summary>${this.finalCard(G)}${this.legendCard(G)}<div class="rg-grid">${regs}</div></details>`:""}`;},
  /* v1.91.85 (Man): the warehouse 5v5 also sits as a strip on the regional tab (not only in the black letter); after the first win it opens the other levels */
  nagaStrip(G){const R=G.region,F=R&&R.final;if(!F)return "";const now=gameWeek(G);
    if(!F.won){const ready=now>=F.abs;
      return `<div class="px rg-nstrip"><span class="rg-ncard">${rgPx("card")}</span><span><b>地下試合 5対5 · ナーガリーグ</b><small>クロントイ港の古い倉庫 · オープンルール · 5試合で3勝${F.tries?` · これまでの挑戦 ${F.tries}回`:""}</small></span>${ready?`<button class="btn red rg-nbtn" data-act="rgfline">倉庫へ行く ▸</button>`:`<span class="rg-nwait">行けるのは第${((F.abs-1)%52)+1}週<small>あと${F.abs-now} 週</small></span>`}</div>`;}
    return `<div class="px rg-nstrip won"><span class="rg-ncard">${rgPx("card")}</span><span><b>地下試合 5対5 · 勝利 ${esc(F.score||"")}</b><small>次のレベルを選ぶ</small></span><span class="rg-nlv"><button class="btn gold rg-nbtn" data-act="rglegopen">✦ 伝説級 ▸</button></span></div>`;},
  /* quick trips: only once the region's first meeting and this province's own story have been seen */
  /* v1.91.50 (playtest): a champion coming to visit shows on the home screen too — it was easy to miss on the regional tab */
  visitBanner(G){const R=G.region;if(!R||!R.champ)return "";const r=RG_ORDER.find(x=>R.champ[x]&&R.champ[x].visit==="due");if(!r)return "";const cid=this.champId[r];
    return `<button class="px newfighter" data-act="rgvisit" data-v="${r}"><span class="newb">NEW!</span>${G.F[cid]?`<img src="${faceSrc(cid,"happy")}" alt="">`:""}<span><b>${esc(RG[r].champ)}がジムに来ている</b><small>タップして迎える · 第2試合の前までしかいない</small></span><span class="chev">▸</span></button>`;},
  canQuick(G,dest){const R=G.region,D=ROAD_DEST[dest];if(!R||!D)return false;return !!((R.arrived||{})[D.r])&&!(RG_TRIPX[dest]&&!((R.tx||{})[dest]))&&!(RG_PROV[dest]&&!((R.provMet||{})[dest]))&&!(RG_SIDE[D.r]&&!((R.side||{})[D.r]||{}).won&&!(R.joined&&R.joined[RG_SIDE[D.r].cid]));},
  /* v1.91.82 (Man): two popups — first who comes along (seats), then who fights (from those on board) with the bill */
  planHTML(dest){const D=ROAD_DEST[dest],C=RG[D.r],wk=this.tripWeek(G);if(!wk)return `<h2>${esc(D.name)}</h2><p>今年はもう旅に出られる週がない</p>`;
    const RD=this.riders(G,wk),max=roadSeats(G),cand=roster(G).filter(f=>!f.injury||f.injury<3);
    if(!UI.rgParty){const pr=this.pairDue(G,dest);UI.rgParty=[...cand].sort((a,b)=>(b.id===pr)-(a.id===pr)||(b.bond||0)-(a.bond||0)).map(f=>f.id).slice(0,max);}
    UI.rgParty=UI.rgParty.filter(id=>cand.some(f=>f.id===id)).slice(0,max);
    const head=`<h2>${esc(D.name)} <small class="meta">· ${esc(C.name)}</small></h2>
     <p class="meta">出発 <b>第${wk}週</b> · ${D.km}km · ${roadNights(D.km)?`宿泊 ${roadNights(D.km)}晩`:"日帰り"} · ${((G.region.belts||{})[D.r]||{})[dest]?`ベルト獲得済み · 観光 + <b>地元リングの大会</b>（3試合の勝ち抜き戦、相手はランダム、勝つたびに賞金）`:`対戦相手：<b>${esc(this.oppName(G,dest))}</b> 県王者`}</p>`;
    if((UI.rgStep||1)===1){const okF=UI.rgParty.some(id=>RD.some(f=>f.id===id));
      return `${head}<p class="rg-step">ステップ 1/2 · 誰が行く？</p>
       <p class="meta">${roadCarKey(G)==="none"?`ジムの車がまだない · 長距離バスなら何人でも行ける。切符代は人数分 · 選択中 ${UI.rgParty.length}人`:`${esc(roadCarName(roadCarKey(G)))} · ${(ROAD_CAR[roadCarKey(G)]||{}).seats} 席（運転はマネージャー${roadCoachIn(G)?" · クルー・デーン 1席":""}） · 行ける選手 <b>${max}</b> 人 · 選択中 ${UI.rgParty.length}/${max}`}</p>
       ${roadCoachAvail(G)?`<div class="rg-pick"><button class="btn sm" data-act="rgcoach" aria-pressed="${roadCoachIn(G)}"><img class="face sm" src="${faceSrc("coach","happy")}" alt="">クルー・デーン <small>${roadCoachIn(G)?"同行 · 映像分析とセコンドの助言あり":"ジムに残る · この旅は助言なし"}</small></button></div>`:`<p class="meta">クルー・デーンは休み · この旅は助言なし</p>`}
       <div class="rg-pick">${cand.map(f=>{const on=UI.rgParty.includes(f.id),full=!on&&UI.rgParty.length>=max,pr=this.pairDue(G,dest)===f.id,fit=RD.some(x=>x.id===f.id);
         return `<button class="btn sm${pr?" rg-pairtag":""}" data-act="rgparty" data-v="${f.id}" aria-pressed="${on}" ${full?"disabled":""}>${faceImg(f,"sm")}${esc(f.name)}${fit?"":` <small>${f.injury?`ケガ あと ${f.injury} 週 · 応援に行く`:"試合に出られない"}</small>`}${pr?` <small>${rgPx("chat")}因縁の相手：${esc(C.champ)}</small>`:""}</button>`;}).join("")}</div>
       ${okF?"":`<p class="redt">試合に出られる選手が最低1人必要</p>`}
       <div class="mfoot"><button class="btn" data-act="${UI.rgNow?"rgtravel":"closeModal"}">${UI.rgNow?"◂ 戻る":"また今度ね"}</button><button class="btn primary" data-act="rgstep" data-v="2" ${okF?"":"disabled"}>次へ · 出場選手を選ぶ ▸</button></div>`;}
    const R=RD.filter(f=>UI.rgParty.includes(f.id));if(!UI.rgFid||!R.some(f=>f.id===UI.rgFid))UI.rgFid=R[0]?R[0].id:null;
    const abs=this.base(G)+wk,P=roadPlan(G,dest,null,abs),now=!!UI.rgNow;
    /* v1.91.195 (playtest): the bill warns when the trip leaves the camp only a few weeks of running costs */
    const me=UI.rgFid&&G.F[UI.rgFid],poor=G.cash<P.total,line=(k,v)=>v?`<div class="kv-row"><span>${k}</span><b class="num">${fmt(v)}</b></div>`:"";
    return `${head}<p class="rg-step">ステップ 2/2 · 誰が試合に出る？</p>
     ${R.length?`<div class="rg-pick">${R.map(f=>`<button class="btn sm" data-act="rgfid" data-v="${f.id}" aria-pressed="${f.id===UI.rgFid}">${faceImg(f,"sm")}${esc(f.name)} <small>Lv.${f.lvl||1}</small></button>`).join("")}</div>`:`<p class="redt">同行者の中に試合に出られる選手がいない</p>`}
     ${this.lvWarn(G,me)}
     <p class="meta">同行：${UI.rgParty.map(id=>esc(G.F[id]?G.F[id].name:"")).join(" · ")}</p>
     <h3>往復の旅費</h3><div class="rg-bill"><div class="kv-row"><span>車</span><b>${esc(roadCarName(P.car))}</b></div>
      ${line(`${P.ft==="ev"?"電気":"ガソリン"} ${Math.round(P.litres)} ${P.unit||"リットル"} × ฿${P.price.toFixed(2)}`,P.fuel)}${line("高速道路",P.toll)}${line(`バスの切符 × ${P.onBus}`,P.bus)}${line(`宿泊 ${P.nights}晩`,P.lodge)}${line(`食費 × ${P.people}`,P.food)}${P.help?`<div class="kv-row"><span>主催者の旅費補助</span><b class="num goldt">−${fmt(P.help)}</b></div>`:""}
      <div class="kv-row"><span><b>合計</b></span><b class="num ${poor?"redt":"goldt"}">${fmt(P.total)}</b></div><div class="kv-row"><span>支払い後のジム資金</span><b class="num ${poor?"redt":""}">${fmt(G.cash-P.total)}</b></div></div>
      ${(()=>{const net=typeof weeklyNet==="function"?weeklyNet(G):0,left=G.cash-P.total;return !poor&&net<0&&left<-net*4?`<p class="redt">旅のあと、残りの資金でジムを回せるのは約 ${Math.max(0,Math.floor(left/-net))} 週（純支出 ${fmt(-net)}/週） · 赤字に注意</p>`:"";})()}
     <p class="meta">同行者 ${P.people} 人（マネージャー${roadCoachIn(G)?"とクルー・デーン":""}を含む） · 残る人はいつもの練習 · その週はほかの試合を受けない · 移動の疲労は約 +${P.fat}/人${P.car==="none"?" · ジムの車がまだないので長距離バスで行く（高くて、より疲れる）":""}</p>
     ${this.canQuick(G,dest)?`<label class="rg-quick"><input type="checkbox" data-act="rgquick" ${G.region.quickPref?"checked":""}> さくっと行く <small class="meta">運転・ホテルの夜・お土産屋の場面を飛ばす · 泊まった夜は休息扱い</small></label>`:""}
     <div class="mfoot"><button class="btn" data-act="rgstep" data-v="1">◂ 誰が行く？</button>${now&&wk===G.week?`<button class="btn primary" data-act="rggonow" data-v="${dest}" ${me&&!poor?"":"disabled"}>${poor?"お金が足りない":"今すぐ出発 ▸"}</button>`:`<button class="btn primary" data-act="rggo" data-v="${dest}" ${me&&!poor?"":"disabled"}>${poor?"お金が足りない":"出発を確定"}</button>`}</div>
     ${now&&wk===G.week?`<p class="meta center">出発すると今週はすぐに終わる（いつもの練習 → 運転 → ホテル → 会場）</p>`:""}`;},
  /* v1.91.76 (Man): the "travel" button at the camp vehicle — pick a province, then go this week */
  travelOk(G){const R=G.region;return !!(R&&R.belts&&regionOn()&&R.gala&&R.galaDone!==0);}, /* v1.91.93 (Man): the van stays on the road after the belts are won — holidays and the local ring */
  /* v1.91.78 (Man): once a region's four belts are in, its title match shows in the travel popup as a big blinking button */
  finBtn(G,r){const c=G.region.champ[r]||{};if(this.beltCount(G,r)<4||c.state==="won"||c.state==="locked")return "";const C=RG[r],hot=c.state==="letter"||(c.state==="series"&&c.visit==="due");
    return `<button class="btn rg-finbtn ${hot?"hot":""}" data-act="rgfinopen" data-v="${r}">${rgPx("vs")}王座戦：${esc(C.name)} · ${esc(C.champ)}<small>${c.state==="letter"?"王座戦の選手を選ぶ":c.state==="series"?`${c.w}-${c.l}${c.next?` · 試合 ${c.next.n} 第${c.next.wk}週`:""}${c.visit==="due"?" · 彼女がジムに遊びに来る":""}`:c.state==="lost"?"新たな挑戦状を待つ":"手紙を待つ"}</small></button>`;},
  finHTML(r){const C=RG[r];return `<h2>${rgPx("vs")}王座決定戦${esc(C.name)}</h2><div class="rg-reg" style="--rc:${C.col}">${this.finRow(r)}</div><div class="mfoot"><button class="btn" data-act="rgtravel">◂ 戻る</button></div>`;},
  /* v1.91.557 (Man 26 Dec: "I want the order of the regions open-world, not fixed"): the player picks the first region; two belts there open the
     other three at once, in any order (never closes again; later editions are all open). Strength follows belts and cups, never the region. */
  regFirst(G){const R=G.region;if(!R)return null;const been=RG_ORDER.filter(r=>(R.arrived||{})[r]||this.beltCount(G,r)||(R.cups||[]).includes(r));
    if(been.length)return been.includes(R.first)?R.first:been.sort((a,b)=>this.beltCount(G,b)-this.beltCount(G,a))[0];
    if(R.first)return R.first;const D=R.trip&&ROAD_DEST[R.trip.dest];return D?D.r:null;},
  regPick(G){const R=G.region;return !!R&&rgEd(G)===1&&R.close==null&&!this.regFirst(G);},
  regAll(G){const R=G.region;return !!R&&(rgEd(G)>1||R.close!=null||RG_ORDER.some(r=>this.beltCount(G,r)>=2||(R.cups||[]).includes(r)));},
  regOpen(G,r){const R=G.region;if(!R)return false;return this.regAll(G)||!!this.beltCount(G,r)||!!(R.arrived||{})[r]||this.regFirst(G)===r;},
  regNeed(){const f=this.regFirst(G);return f?`まず${RG[f].name}でベルトを2本獲得`:"先に最初の地方を選ぼう";},
  /* v1.91.560: what one trip to a region costs with the whole team aboard, nearest to farthest province, rounded to ฿100 */
  regCost(G,r){const keep=UI.rgParty,ids=roster(G).filter(f=>!f.injury||f.injury<3).map(f=>f.id);UI.rgParty=null;UI.rgParty=ids.slice(0,Math.max(1,roadSeats(G)));
    const abs=this.base(G)+(this.tripWeek(G)||G.week),L=RG[r].prov.map(p=>Math.round(roadPlan(G,p,null,abs).total/100)*100),n=UI.rgParty.length;UI.rgParty=keep;return {lo:Math.min(...L),hi:Math.max(...L),n};},
  regPickHTML(G){const near=r=>Math.min(...RG[r].prov.map(p=>(ROAD_DEST[p]||{}).km||9999)),lo=Math.min(...RG_ORDER.map(near)),W={north:"肘とカウンター",isan:"遠い間合いの蹴り",central:"パンチと首相撲",south:"速い攻め"};
    return `<h2>どの地方から始める？</h2><p class="meta">最初の地方でベルトを2本取ると、残り3つの地方がまとめて開く</p><div class="rgf-list">${RG_ORDER.map(r=>{const C=RG[r],k=near(r),t=this.regCost(G,r);
      return `<button class="rgf" data-act="rgfirst" data-v="${r}" style="--rc:${C.col}"><img src="${ASSET}${RG_CID0[r]}_happy_face.webp" alt=""><span><b>${esc(C.name)}</b><em>${esc(C.champ)} · ${W[r]}</em><small>ジムから ${k} km${k===lo?` · <u>ジムから一番近い</u>`:""}</small><small class="rgf-c">旅費 ${fmt(t.lo)}–${t.hi.toLocaleString("en-US")} ／1回</small></span></button>`;}).join("")}</div>
      <p class="meta">旅費は全員で行く場合、人数を減らせば安くなる · 相手の強さはどの地方も同じ</p><div class="mfoot"><button class="btn" data-act="closeModal">閉じる</button></div>`;},
  /* the four regions at a glance on the regional tab: belts, the champion, her story, and the way out of the gate */
  pathHTML(G){const R=G.region;if(!R)return "";const ok=this.travelOk(G);
    const pick=this.regPick(G);
    const rows=RG_ORDER.map(r=>{const C=RG[r],n=this.beltCount(G,r),c=(R.champ||{})[r]||{},open=this.regOpen(G,r);
      if(pick)return `<div class="rgp-row" style="--rc:${C.col}"><div class="rgp-h"><b>${esc(C.name)}</b><span>${esc(C.champ)}</span></div></div>`;
      if(!open)return `<div class="rgp-row lock" style="--rc:${C.col}"><div class="rgp-h"><b>${esc(C.name)}</b><span>${rgPx("lock")}${esc(this.regNeed(r))}</span></div></div>`;
      const st=c.state==="won"?`${typeof rsMini==="function"?rsMini(r):rgPx("cup")}王者撃破`:c.state==="series"?`${rgPx("vs")}王座戦 対 ${esc(C.champ)} ${c.w||0}-${c.l||0}`:c.state==="letter"?`${rgPx("mail")}挑戦できる：${esc(C.champ)}`:c.state==="lost"?"新たな挑戦状を待つ":`ベルト ${n}/4`;
      const pips=[0,1,2,3].map(i=>`<i class="${i<n||c.state==="won"?"on":""}"></i>`).join("");
      return `<div class="rgp-row" style="--rc:${C.col}"><div class="rgp-h"><b>${esc(C.name)}</b><em>${pips}</em><span>${st}</span></div>${typeof epLine==="function"?epLine(G,r):""}</div>`;}).join("");
    return `<section class="px card rg-path"><h3>四地方の道</h3>${rows}<div class="mfoot"><button class="btn" data-act="arcmap" data-v="4">物語マップ</button><button class="btn primary" data-act="rgtravel" ${ok?"":"disabled"}>${pick?"最初の地方を選ぶ ▸":"出発 ▸"}</button></div></section>`;},
  travelHTML(G){const R=G.region,wk=this.tripWeek(G),now=wk===G.week;
    if(R.trip){const T=R.trip,D=ROAD_DEST[T.dest];return `<h2>🚐 遠征 · 四地方王座戦</h2><p>予定の行き先：<b>${esc(D?D.name:"")}</b> 第${T.wk}週 · 出場：${esc(G.F[T.fid]?G.F[T.fid].name:"")}</p><p class="meta">その週になったら、週を終えて出発する</p><div class="mfoot"><button class="btn" data-act="rgcancel">遠征をやめる（返金）</button><button class="btn primary" data-act="closeModal">閉じる</button></div>`;}
    if(this.regPick(G))return this.regPickHTML(G);
    const redo=R.first&&rgEd(G)===1&&!this.beltTotal(G)&&!Object.keys(R.arrived||{}).length;
    const rows=RG_ORDER.map(r=>{const C=RG[r],B=(R.belts||{})[r]||{};if(!this.regOpen(G,r))return `<div class="rgt-reg rgt-lock" style="--rc:${C.col}"><b>${esc(C.name)}</b><small>${rgPx("lock")}${esc(this.regNeed(r))}</small></div>`;return `<div class="rgt-reg" style="--rc:${C.col}"><b>${esc(C.name)}</b><div class="rgt-pv">${C.prov.map(p=>{const D=ROAD_DEST[p];if(!D)return "";const got=!!B[p];
      return `<button class="btn sm ${got?"":"gold"}" data-act="rgtravelto" data-v="${p}">${esc(D.name)}<small>${got?`観光 · 地元リング`:`${D.km} km`}</small></button>`;}).join("")}</div>${this.finBtn(G,r)}</div>`;}).join("");
    return `<h2>🚐 遠征 · 四地方王座戦</h2>${roadSignHTML(G)}<p class="meta">${!wk?"今年は、もう旅に出られる週がない":now?"県を選べば、今週すぐに出発できる":`今週はまだ出発できない · 出発できるのは第${wk}週（予約はできる）`}</p>
      <div class="rgt-list">${rows}</div>${G.devTravel?this.travelDevHTML(G):""}<div class="mfoot">${redo?`<button class="btn" data-act="rgfirst" data-v="">最初の地方を変える</button>`:""}<button class="btn" data-act="closeModal">閉じる</button></div>`;},
  /* v1.91.77 (Man): the travel test save (#demo=travel_test) gets a small test panel — swap the camp vehicle, send Kru Daeng on leave, reset */
  travelDevHTML(G){const cur=roadCarKey(G),cars=["none","tuktuk","citycar","pickup","songthaew","minibus","vipvan","evsuv","evvan","limo","tourbus"],away=!roadCoachIn(G);
    return `<div class="rgt-dev"><b>🧪 遠征テストモード</b>
      <div><small>ジムの車</small>${cars.map(k=>`<button class="btn sm ${k===cur?"gold":""}" data-act="rgtdev" data-v="car:${k}">${esc(roadCarName(k))} · ${Math.max(1,(k==="none"?4:ROAD_CAR[k].seats)-1-(away?0:1))}人</button>`).join("")}</div>
      <div><button class="btn sm ${away?"gold":""}" data-act="rgtdev" data-v="coach">${away?"クルー・デーンは休み（押すと戻る）":"クルー・デーンを休ませる"}</button><button class="btn sm" data-act="rgtdev" data-v="reset">リセット：遠征中止 · ベルト返却 · 資金 ฿200,000</button><button class="btn sm" data-act="rgtdev" data-v="quick">${G.region.quickPref?"閉じる":"オン"}さくっと行く</button></div></div>`;}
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
    const ps=R.closeDare?"\n\n追伸 あの夜、あなたは「うちのジムに選手をよこせ」と言いましたね。五人送ります":R.closeFace?"\n\n追伸 うちの娘は、人の名前を尋ねたことがありません。あの夜、あなたの名前を尋ねました":"";
    addMail(G,{kind:"letter",tone:"black",bk:1,from:"クルーク・ナーガ",title:"黒いカード",body:`シリチャイジムのマネージャー様

四地方王座戦を主催して三年、私はずっとあの四人の王者を待っていました。彼女たちが来ない理由は、あなたです

では、確かめましょう。断る勇気を教えるジムが、いつまで立っていられるか

五対五 · 旧飲料工場の倉庫、クロントイ港
開始は第${wk}週以降
オープンルール、投げあり、関節技あり · 賞金なし、取材なし、言い訳なし

扉は毎晩開けてあります。選手をよこしてください

— クルーク・ナーガ${ps}`});},
  letterAct(m){const R=G.region,F=R&&R.final;if(!F)return "";if(m.lg)return `<button class="btn gold big" data-act="rglegopen">✦ 伝説級を開く ▸</button>`;if(F.won)return `<p class="meta center">シリチャイジムが地下試合に勝利 ${esc(F.score||"")}</p>`;const now=gameWeek(G);
    return now<F.abs?`<p class="meta center">行けるのは第${((F.abs-1)%52)+1}週から · 残りの練習期間 ${F.abs-now} 週</p>`:`<button class="btn red big" data-act="rgfline">${rgPx("card")}クロントイ港の倉庫へ行く ▸</button>`;},
  finalWeekly(G){const R=G.region,F=R.final,now=gameWeek(G);if(!F||F.intel||now<F.intelAbs)return;F.intel=1;
    addMail(G,{kind:"letter",tone:"naka",from:"（署名なし）",title:"ナーガリーグのチーム情報",body:"誰が送ったのかは聞かないでください\n\n"+NL_ORDER.map(k=>`${NL[k].name} · ${NL[k].art}\n${NL[k].tip||""}`).join("\n\n")+"\n\nラダは、そちらのジム全員の過去の試合映像を探しています。見たことのない相手は、彼女にも読めません\n\n追伸 タブレットは、もう返さなくていいです"});},
  finalCard(G){const R=G.region,F=R.final;if(!F)return "";const now=gameWeek(G),ready=now>=F.abs,wk=((F.abs-1)%52)+1;
    const team=F.intel?`<div class="rg-nl">${NL_ORDER.map(k=>`<div class="kv-row"><span><b>${esc(NL[k].name)}</b> <small>${esc(NL[k].art)}</small></span><small>${NL[k].nlsk.map(s=>esc(s.name)).join(" · ")}</small></div>`).join("")}</div>`:`<p class="meta">ナーガリーグのチームのことは、まだ何も分かっていない</p>`;
    if(F.won)return `<section class="px card rg-final won"><h3>地下試合 · ナーガリーグ</h3><p>シリチャイジムの勝利 ${F.score||""} · ${F.beatLadda?"ラダも倒した":"ラダはまだ誰にも負けていない"}</p></section>`;
    return `<section class="px card rg-final"><h3>${rgPx("card")}黒いカード · 地下試合 ナーガリーグ</h3>
      <p class="meta">五対五 · 三勝したほうの勝ち · オープンルール、投げあり、関節技あり · 賞金なし${F.tries?` · 挑戦 ${F.tries}回`:""} · 選手と対策は、試合前の画面で一試合ずつ選ぶ</p>
      <h4>ナーガリーグのチーム</h4>${team}
      <div class="mfoot">${ready?`<button class="btn primary" data-act="rgfline">${F.live?"倉庫に戻って続きを戦う ▸":"地下の倉庫へ行く ▸"}</button>`:`<span class="meta">行けるのは第${wk}週から · 残りの練習期間 ${F.abs-now}週</span>`}</div></section>`;},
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
    const el=document.createElement("div");el.className="rg-load";el.innerHTML=`<div class="rgl-in"><b>${rgPx("card")}クロントイ港</b><p>ジムの車が廃倉庫の並ぶ路地へ入っていく。ヘッドライトが、少し開いたまま待っている鉄の扉を照らす…</p><div class="rgl-bar"><i></i></div></div>`;document.body.appendChild(el);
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
      return `<div class="vsb"><h2>第${NL_ORDER.indexOf(k)+1}試合 · 誰を出す？ 相手は${/^[A-Za-z]/.test(NL[k].name)?" ":""}${esc(NL[k].name)}</h2><p class="meta">${esc(NL[k].art)}</p>
        ${(()=>{const od=pool.map(f=>this.finalOdds(k,f)),best=Math.max(...pool.map((f,i)=>this.finalUses(F,f.id)>=this.finalCap(G)?-1:od[i]));return `<div class="vs-pick">${pool.map((f,i)=>{const u=this.finalUses(F,f.id),cap=this.finalCap(G),done=u>=cap,p=od[i],bd=p>=.45?["up","有利"]:p>=.25?["even","互角"]:["down","不利"];return `<button class="vs-pc${!done&&p===best?" best":""}" data-act="rgfset" data-v="${k}|${f.id}" ${done?"disabled":""}>
          <span class="vs-art">${this.vsArt(f,"r")}</span><b>${esc(f.name)}</b><small>Lv.${f.lvl||1}${done?(cap>1?" · もう二試合出た":" · もう出た"):u?" · 今夜二試合目":""}</small>${done?"":`<i class="vs-odds ${bd[0]}">${bd[1]}${p===best?" · いちばん向いている":""}</i>`}</button>`;}).join("")}</div>`;})()}
        <p class="meta center">今の状態をもとにセコンド陣が予想。相手対策の練習はまだ含まない</p>
        ${this.finalCap(G)>1?`<p class="meta center">ジムの選手が五人に足りない · 今夜は一人だけ二試合出られる</p>`:""}
        <div class="mfoot"><button class="btn" data-act="rgfpickx">戻る</button></div></div>`;}
    const stamp=(r,sd)=>r?`<i class="vs-st ${sd} ${r==="W"?"w":r==="L"?"l":"d"}">${r==="W"?"WIN":r==="L"?"LOSE":"DRAW"}</i>`:"";
    const rows=NL_ORDER.map((k,i)=>{const o=G.F["nl_"+k],kept=!!(K[k]&&!L[k]),me=kept?G.F[K[k]]:L[k]&&G.F[L[k]],r=C[k],their=r==="W"?"L":r==="L"?"W":r;
      return `<div class="vs-row ${r?"done":""} ${kept?"kept":""} ${k===next?"next":""}">
        <div class="vs-l ${r&&their!=="W"?"lost":""}"><span class="vs-art">${o?this.vsArt(o,"l",their==="W"):""}</span><span class="vs-tx">${(n=>`<b>${esc(n[0])}</b>${n[1]?`<em>${esc(n.slice(1).join(" "))}</em>`:""}`)(NL[k].name.split(/[ ・·]/))}<small>${esc(NL[k].art)}</small></span></div>
        <div class="vs-mid">VS<small>第${i+1}試合</small></div>
        <button class="vs-r ${r&&r!=="W"?"lost":""}" data-act="rgfslot" data-v="${k}" ${r||k!==next?"disabled":""}>${me?`<span class="vs-tx"><b>${esc(me.name)}</b><small>${kept?"前回勝利":`Lv.${me.lvl||1}`}</small></span><span class="vs-art">${this.vsArt(me,"r")}</span>`:`<span class="vs-tx vs-empty"><b>${k===next?"＋ 選手を選ぶ":"待機中"}</b></span>`}</button>${stamp(their,"vsl")}${stamp(r,"vsr")}</div>`;}).join("");
    const nk=next&&NL_ORDER.indexOf(next)+1,cap=this.finalCap(G),left=pool.filter(f=>this.finalUses(F,f.id)<cap).length;
    return `<div class="vsb"><div class="vs-head"><span class="vs-tl">ナーガリーグ</span><b class="vs-sc">${w>0||l>0?`${l} – ${w}`:"VS"}</b><span class="vs-tr">シリチャイジム</span></div>
      <p class="meta vs-sub">五対五 · 三勝したほうの勝ち · 次の試合の青い枠をタップして選手を選び、試合の準備をする · 負けたら第一試合からやり直し、挑戦は来週から · 試合後にケガは残らない${cap>1?" · 選手が五人に足りない：一人だけ二試合出られる":""}</p>
      <div class="vs-rows">${rows}</div>
      <div class="mfoot">${next?`${F.live?"":`<button class="btn" data-act="closeModal">あとで</button>`}${left?`<button class="btn primary" data-act="rgfslot" data-v="${next}">第${nk}試合の選手を選ぶ ▸</button>`:`<button class="btn red" data-act="rgfforfeit">出せる選手がいない · 第${nk}試合を棄権</button>`}`:`<button class="btn primary" data-act="rgfend">地下試合の結果を見る ▸</button>`}</div></div>`;},
  finalNext(){const R=G.region,F=R.final,C=F.cur=F.cur||{},k=NL_ORDER.find(x=>!C[x]);if(!k||!(F.line||{})[k])return;UI.modal=null;UI.rgPick=null;
    F.live=true;this.finalBout(k);},
  finalBout(k){const R=G.region,F=R.final,i=NL_ORDER.indexOf(k),me=G.F[F.line[k]];if(!me)return;
    const keep={injury:me.injury||0,fatigue:me.fatigue||0},o=nlFighter(G,k,me);
    const b={id:`nlf${F.tries||0}_${i}_${gameWeek(G)}`,a:me.id,b:o.id,week:G.week,tier:"exhibition",tierName:"ナーガ地下試合",rounds:5,win:0,lose:0,bg:"bg_naka_underground.webp",gprep:null,region:{nlfinal:k}};
    G.bookings.push(b);save();
    const S=NL_SAY[k],spk=t=>k==="ladda"?{n:"lada",l:"fight",f:"happy",t}:{n:"npc",who:NL[k].name,t},
      after=()=>{const res=F.cur[k],t=S&&(res==="W"?S.lose:res==="L"?S.win:null);const fin=()=>{UI.modal={type:"rgfline"};render();};
        if(t)playScene([spk(t)],fin,{bg:"naka_underground",look:"fight"});else if(k==="ladda"&&res==="L")playScene([{n:"nar",t:"ラダは指の節についた血をなめ、小さく鼻歌を歌いながらコーナーへ戻る。そして、ゲームを一つ終えたみたいに、シリチャイ側へ手を振った"}],fin,{bg:"naka_underground",look:"fight"});else fin();};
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
    return `<section class="px card rg-final rg-leg ${tot>=15?"won":""}"><h3>✦ 伝説級 · ナーガリーグ <small class="meta">${tot}/15 星</small></h3>
      <p class="meta">自由参加 · 地下試合の決勝より強い · 週1試合 · ケガと疲労は通常どおり · ★ 勝利 · ★★ 一度もダウンせず勝利 · ★★★ ダウンなしで途中決着 · 新しい星1つにつき星のかけら ${LEG_DUST}</p>
      <div class="rg-nl">${NL_ORDER.map(k=>`<div class="kv-row"><span><b>${esc(NL[k].name)}</b> <small>${esc(NL[k].art)}</small></span><span>${this.legStars(L[k]||0)} <button class="btn sm" data-act="rglegpick" data-v="${k}" ${used?"disabled":""}>挑戦 ▸</button></span></div>`).join("")}</div>
      ${used?`<p class="meta">今週の伝説級はもう戦った</p>`:""}</section>`;},
  /* v1.91.78 (Man): the legend tier opens from a Naka letter (the regional tab is only the ranking board now) */
  legendMail(G){const R=G.region,F=R&&R.final;if(!F||!F.won||R.legMail)return;R.legMail=1;
    addMail(G,{kind:"letter",tone:"naka",lg:1,from:"ナーガリーグ",title:"伝説級 · ナーガリーグ",body:"シリチャイジムへ\n\nナーガリーグのチームが練習を再開した。あの夜よりも強くなっている\nまた会いたい者は、週に一試合だけ受けて立つ。オープンルール、五ラウンド\n\n星を十五個集めれば、そのジムが本物だと認めよう"});},
  legPickHTML(k){const R=G.region,pool=this.finalPool(G),L=R.legend||{};
    return `<h2>伝説級 · ${esc(NL[k].name)}</h2><p class="meta">${esc(NL[k].art)} · 現在 ${this.legStars(L[k]||0)} · 5ラウンド オープンルール</p>
      <div class="vs-pick">${pool.map(f=>`<button class="vs-pc" data-act="rglego" data-v="${k}|${f.id}"><span class="vs-art">${this.vsArt(f,"r")}</span><b>${esc(f.name)}</b><small>Lv.${f.lvl||1}</small></button>`).join("")}</div>
      ${pool.length?"":`<p class="redt">試合に出られる選手がいない</p>`}<div class="mfoot"><button class="btn" data-act="closeModal">あとで</button></div>`;},
  legGo(k,id){const R=G.region,me=G.F[id];if(!me||R.legWk===gameWeek(G))return;UI.modal=null;R.legWk=gameWeek(G);
    const o=nlFighter(G,k,me,0,0,true),b={id:`nlleg_${k}_${gameWeek(G)}`,a:me.id,b:o.id,week:G.week,tier:"exhibition",tierName:"ナーガ地下試合",rounds:5,win:0,lose:0,bg:"bg_naka_underground.webp",region:{nlleg:k}};
    G.bookings.push(b);save();openFight(b,()=>{G.bookings=G.bookings.filter(x=>x.id!==b.id);this.flush(G);save();render();});},
  legResult(G,k,p){const R=G.region,L=R.legend=R.legend||{},st=p.res==="W"?1+(p.kdA?0:1)+(!p.kdA&&p.stop?1:0):0,was=L[k]||0;
    if(st>was){L[k]=st;G.dust=(G.dust||0)+(st-was)*LEG_DUST;toast&&toast(`伝説級 · ${NL[k].name} ${"★".repeat(st)} · 星のかけら +${(st-was)*LEG_DUST}`);}
    const tot=NL_ORDER.reduce((a,x)=>a+(L[x]||0),0);if(tot>=15&&!R.legAll){R.legAll=gameWeek(G);G.rep+=2;R.hall=R.hall||[];R.hall.push({k:"legend",season:G.season||1});
      G.log=G.log||[];G.log.push("伝説級ナーガリーグ 15星達成 · 名声 +2");}},
});
if(typeof ACT!=="undefined")Object.assign(ACT,{
  rgtier:d=>{if(!rgTierOn()||!G.region||!RG_TIER[d.v]||rgTierLock(G))return;G.wdiff=d.v;G.region.tier=d.v;toast(`難易度：${RG_TIER[d.v].ic} ${RG_TIER[d.v].n}`);render();},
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
  rgfhome:()=>{const F=G.region.final;F.abs=gameWeek(G)+1;UI.modal=null;addMail(G,{kind:"letter",tone:"black",bk:1,from:"クルーク・ナーガ",title:"新しい黒いカード",body:"扉はまだ開いていますよ、マネージャー\n傷を治して、またどうぞ\n\n— クルーク・ナーガ"});save();render();},
});
if(typeof XMODAL!=="undefined"){XMODAL.rgfline=()=>({body:REGION.boardHTML(),foot:false});XMODAL.rgleg=m=>({body:REGION.legPickHTML(m.k),foot:false});
  XMODAL.rgflost=()=>({body:`<h2>地下試合に敗北</h2><p>次は第一試合から五試合すべてやり直し · 練習に戻ろう。来週から、または準備ができてから、チームを組み直して挑める</p><div class="mfoot"><button class="btn primary" data-act="rgfhome">練習に戻る</button></div>`,foot:false});}
if(typeof XMODAL!=="undefined"){XMODAL.rgplan=m=>({body:REGION.planHTML(m.dest),foot:false});XMODAL.rgtravel=()=>({body:REGION.travelHTML(G),foot:false});XMODAL.rgfin=m=>({body:REGION.finHTML(m.r),foot:false});XMODAL.rglegend=()=>({body:`${REGION.legendCard(G)}<div class="mfoot"><button class="btn" data-act="closeModal">閉じる</button></div>`,foot:false});XMODAL.rgser=m=>({body:REGION.seriesHTML(m.r),foot:false});}
if(typeof ACT!=="undefined")Object.assign(ACT,{
  lbgo:d=>{UI.modal=null;lbStart(G,d.v);},
  nltest:d=>{if(REGION_LIVE)return;nlTest(d.v);},
  rgplan:d=>{UI.rgFid=null;UI.rgParty=null;UI.rgNow=false;UI.rgStep=1;UI.modal={type:"rgplan",dest:d.v};render();},
  rgfinopen:d=>{UI.modal={type:"rgfin",r:d.v};render();},
  rglegopen:()=>{if(!G.region||!G.region.final||!G.region.final.won)return;REGION.css();UI.modal={type:"rglegend"};render();},
  rgtravel:()=>{if(!REGION.travelOk(G)){if(G.region&&(!G.region.gala||G.region.galaDone===0))toast("先にバンコクの発表会へ行ってから出発しよう");return;}UI.modal={type:"rgtravel"};render();},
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
  rggo:d=>{const r=REGION.book(G,d.v,UI.rgFid);if(!r.ok){toast(r.why);return;}UI.modal=null;UI.rgParty=null;AU.sfx&&AU.sfx("plan");toast(`遠征を予約 第${r.wk}週 · 旅費を支払った ${fmt(r.cost)}`);save();render();},
  rgvisit:d=>{const r=d.v,c=G.region.champ[r],cid=REGION.champId[r];if(!c||c.visit!=="due")return;
    playScene(RG_VISIT[r](G),()=>DUEL.open(r,false,res=>{if(!res){render();return;}c.visit="done";const T=DUEL_TALK[r];
      playScene([{n:cid,f:res.w>=2?"flustered":"happy",l:"casual",t:res.w>=2?T.win:T.lose},{n:"nar",t:`${RG[r].champ}は夕方に帰っていった · 第2試合は地方王座の会場で会おう`}],()=>{const g=typeof cardCheck==="function"?cardCheck(G):[];if(g.length){G.cardPend=(G.cardPend||[]).concat(g);UI.modal={type:"cardnew"};}save();render();},{bg:"camp",look:"casual"});}),{bg:"camp",look:"casual"});},
  rgduel:d=>{DUEL.open(d.v,true,()=>render());},
  rgser:d=>{UI.rgFid=null;UI.modal={type:"rgser",r:d.v};render();},
  rgsfid:d=>{UI.rgFid=d.v;render();},
  rgsgo:d=>{const x=REGION.startSeries(G,d.v,UI.rgFid);if(!x.ok){toast(x.why);return;}UI.modal=null;AU.sfx&&AU.sfx("sign");toast(`挑戦を受けた · 第1試合 第${x.s.wk}週${x.s.season!==(G.season||1)?" 来年":""}`);save();render();},
  rgcancel:()=>{if(REGION.cancel(G)){toast("遠征をやめた。旅費は返金された");save();render();}},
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
const RG_SKN={"baibua":{"ts_fast":["パンチからのミドル","パンチを当てて、すぐにミドルキックへつなぐ · キック精度 +3% キックの採点 +8%"],"ts_low":["軸足刈り","ハイキックをかがんでかわし、軸足を払う · キック威力 +8% キック精度 +1.5%"],"k_shin":["山の子のスネ","パッシブ · 山道で育ったスネ · キック練習の疲労が12%減る"],"ts_croc":["後ろ回し蹴り","パンチをかわし、回転してかかとで蹴る · キック精度 +3% キック威力 +10% キックの採点 +8%"],"ts_jab":["ごめんなさいパンチ","先に謝るみたいな軽いパンチ。でも、下がらない · パンチ精度 +3% パンチの採点 +6%"],"ts_elbow":["斜めヒジのカウンター","体を傾けてかわし、斜めのヒジを返す · ヒジ威力 +10% 精度 +1%"],"k_blood":["糸を一本ずつ織る","パッシブ · 一度負けるたびに糸が一本ふえる。おばあちゃんに教わった機織りのように · 負けた試合で得るEXP +20%"],"ts_ring":["両拳アッパー","しゃがんでかわし、両拳でアゴを突き上げる · パンチ精度 +3% パンチ威力 +10% パンチの採点 +8%"],"ts_step":["半歩引いた構え","下がるのは半歩だけ。返せる距離を残す · 回避 +1.5% カウンター +3%"],"heart":["心は下がらない","痛むほど静かになる · 体力45未満で精度 +4%"],"k_grind":["ラーンナーのハーブボール","パッシブ · 実家のスパのハーブボール · すべての練習の疲労 −7%"],"ts_iron":["防ぐ・払う・返す","まず防いで、払って、返す · 回避 +2% カウンター +3% 接近戦の防御 +0.8"],"ts_thunder":["雷鳴の首筋蹴り","Lv.14 · 首筋へ大きく回す蹴り。雷のような音がする · キック精度 +4% キック威力 +12% キックの採点 +10%"],"ts_wind":["ドイルアンの寒風キック","Lv.22 · 達人級 · ドイルアンの寒風のように、冷たく鋭い蹴り · キック威力 +16% キック精度 +4% 回避 +1%"],"ts_bolt":["双雷のバックヒジ","Lv.14 · ジャブから、回転バックヒジを二連続 · ヒジ威力 +14% ヒジ精度 +3% パンチ威力 +6%"],"ts_trunk":["ラーンナーの象牙ヒジ","Lv.22 · 達人級 · 蹴りを受け、象牙のようなヒジを太ももの付け根へ · パンチ威力 +12% ヒジ威力 +12% パンチ精度 +3%"],"ts_heart":["ブア・ターサオの駆け引き","Lv.14 · ブア・ターサオジムの駆け引き。痛むほど正確に · 体力が低いと精度 +5% 回避 +2% 接近戦の防御 +0.6"],"ts_fort":["ターペー門のガード","Lv.22 · 達人級 · チェンマイの城門のように堅いガード · 回避 +3% カウンター +5% 接近戦の防御 +1 スタミナ回復 +10%"],"kati_0a1":["腰を入れたミドルキック","Lv.26 · ターサオの重い蹴り · 腰を全部乗せて、胴の真ん中を蹴る · キック威力 +14% キックの採点 +6%"],"kati_0a2":["チークのスネ","パッシブ · Lv.30 · 古いチーク材のように硬いスネ · キック威力 +3% スタミナ消費 −1%"],"kati_0a3":["同じ場所へ三連蹴り","Lv.34 · ターサオの重い蹴り · 同じ場所を三回蹴る · キック精度 +4% キック威力 +12%"],"kati_0a4":["ヒジを支える蹴り","パッシブ · パンチ・ヒジ系統を補強 · Lv.38 · 蹴りがヒジの道を開く · ヒジ威力 +3% パンチ精度 +1%"],"kati_0b1":["出鼻をくじく蹴り","Lv.26 · 父の手帳の蹴り · 相手が攻める前に蹴って止める · キック精度 +4% キックの採点 +10%"],"kati_0b2":["ピン川の子の目","パッシブ · Lv.30 · 相手がいつ蹴るかを見抜く目 · キック精度 +1.5% 基本精度 +0.4%"],"kati_0b3":["足を替えて蹴る","Lv.34 · 父の手帳の蹴り · 足を入れ替えて、逆の足で蹴る · キックの採点 +12% 回避 +1.5%"],"kati_0b4":["ちょうどいい蹴りの間合い","パッシブ · ガードと心系統を補強 · Lv.38 · 蹴りは届き、相手のパンチは届かない距離 · 回避 +1% 接近戦の防御 +0.3"],"kati_1a1":["ソーク・サップ（打ち下ろし）","Lv.26 · ターサオの接近ヒジ · 蹴りを受け、回転してヒジを振り下ろす · ヒジ威力 +14% ヒジ精度 +2%"],"kati_1a2":["硬いヒジ","パッシブ · Lv.30 · 毎朝サンドバッグで鍛えたヒジ · ヒジ威力 +3% 接近戦の防御 +0.2"],"kati_1a3":["顔を切る斜めヒジ","Lv.34 · ターサオの接近ヒジ · 眉の上を切る斜めのヒジ · ヒジ威力 +12% ヒジの採点 +10%"],"kati_1a4":["接近戦でも冷静","パッシブ · ガードと心系統を補強 · Lv.38 · 接近戦でも、あわてずにいられる · 接近戦の防御 +0.4 体力が低いと精度 +1%"],"kati_1b1":["二拍ジャブ","Lv.26 · 速いジャブ · 目より速い二拍のジャブ · パンチ精度 +4% パンチの採点 +10%"],"kati_1b2":["ツボを知る手","パッシブ · Lv.30 · 小さい頃からマッサージができる手。どこが空いているか分かる · パンチ精度 +1.5% カウンター +1%"],"kati_1b3":["四連コンビネーション","Lv.34 · 速いジャブ · 長いコンビネーションで立て直す隙を与えない · パンチ威力 +10% パンチの採点 +10% スタミナ消費 −2%"],"kati_1b4":["蹴りへつなぐジャブ","パッシブ · キック系統を補強 · Lv.38 · ジャブが蹴りの道を開く · キック精度 +1.5% キックの採点 +4%"],"kati_2a1":["下がらない足腰","Lv.26 · 蓮の根 · 残りの体力が少なくても下がらない · 体力が低いと精度 +4% スタミナ回復 +10%"],"kati_2a2":["ラーンナーの闘志","パッシブ · Lv.30 · ふるさとの人の前では、あきらめない心 · 士気の効果 +1% 体力が低いと精度 +1%"],"kati_2a3":["踏ん張って受ける","Lv.34 · 蓮の根 · 倒れても、前より強く立ち上がる · スタミナ回復 +15% 体力が低いと精度 +3% スタミナ消費 −2%"],"kati_2a4":["静かな心が蹴りを重くする","パッシブ · キック系統を補強 · Lv.38 · 心が静かになると、蹴りは重くなる · キック威力 +3%"],"kati_2b1":["払って返す","Lv.26 · 速攻カウンターガード · 外へ踏み出し、あばらへ返す · カウンター +4% 回避 +1.5%"],"kati_2b2":["おばあちゃんの織り布ガード","パッシブ · Lv.30 · おばあちゃんが織る巻きスカートの柄のように、目の詰まったガード · 回避 +0.8% 接近戦の防御 +0.2"],"kati_2b3":["パンチを払ってヒジ","Lv.34 · 速攻カウンターガード · ヒジを立てて蹴りを受け、返す · カウンター +3% カウンターのパンチ威力 +12% 接近戦の防御 +0.4"],"kati_2b4":["ガードから返すパンチ","パッシブ · パンチ・ヒジ系統を補強 · Lv.38 · ガードから、すぐにパンチを返す · カウンターのパンチ威力 +5% パンチ精度 +1%"]},"tabtim":{"kr_swing":["短いフック","短いけれど、コラートらしく重いフック · パンチ威力 +12% パンチの採点 +5%"],"kr_hook":["ソムタムの杵パンチ","臼をつく杵のように、同じ場所へ何度も振る · パンチ威力 +8% パンチ精度 +1.5%"],"p_iron":["縄を巻いた腕","パッシブ · コラートの縄巻きスタイルで鍛えた腕 · すべての練習の疲労 −6%"],"kr_buffalo":["突進ダブルフック","突っ込みながら、左右のフックを同時に · パンチ精度 +3% パンチ威力 +12% パンチの採点 +6%"],"kr_thunder":["夜叉、姫をさらう","Lv.14 · ルークマイ。パンチの下にもぐって、相手を押し上げる · パンチ威力 +15% パンチ精度 +4%"],"kr_genius":["父の知らないパンチ","Lv.22 · 達人級 · 父ゆずりの重いパンチ。その父は、見に来たことがない · パンチ威力 +12% パンチ精度 +3% 体力が低いと精度 +4% カウンター +3%"],"kr_knee":["長い足の薙ぎ払い","長い足で、胴の真ん中を薙ぐ · キック精度 +3% キックの採点 +8%"],"kr_sweep":["軸足へ突き刺す前蹴り","腕で蹴りを防ぎ、軸足に前蹴りを突き刺す · キック精度 +2% キック威力 +8%"],"p_cold":["笑って負けを吹き飛ばす","パッシブ · 負けたら笑う。明日また練習すればいい · 負けたときの士気低下 −20%"],"kr_clinch":["首を抱えて膝蹴り","首を抱えて、まっすぐな膝を休まず打つ · ヒザ威力 +10% 精度 +2%"],"kr_neck":["ロケット祭りのハイキック","Lv.14 · ロケット祭りのロケットのように、高く飛ぶ蹴り · キック威力 +14% キック精度 +4% キックの採点 +8%"],"kr_tiger":["茶トラの尻尾打ち","Lv.22 · 達人級 · 猫が尻尾を振るみたいに、蹴りから膝へ素早くつなぐ · キック威力 +16% ヒザ威力 +10% キック精度 +3%"],"captain":["腕で蹴りを受ける","蹴りを受ける強い腕 · 回避/防御 +1% 平常心 +1% 接近戦の防御 +0.5"],"p_read":["相手のリズムを読む","リングの外ではにぎやか、リングの上では一歩ずつ数える · カウンター +3% 回避 +1%"],"p_note":["メコンの子の目","パッシブ · 人を見るのがうまい、イサーン育ちの目 · 毎試合のEXP +6%"],"p_wall":["斜めに踏んでかわす","斜めに踏んでかわし、腕で受けて、パンチを返す · 回避 +2% 接近戦の防御 +0.8 カウンター +3%"],"p_sister":["ペット兄ちゃんの道","Lv.14 · 小さい頃から見てきた、ペット兄ちゃんの戦い方 · カウンター +5% インターバル指示 +25% 回避 +1.5%"],"p_crown":["コラートの鉄ガード","Lv.22 · 達人級 · 誰にも破れない、コラート式の高いガード · 回避 +3% 接近戦の防御 +1 カウンター +5% 体力が低いと精度 +3%"],"ploy_0a1":["左右の振り回し","Lv.26 · 重いフック · 左右交互に三発振る · パンチ威力 +14% パンチの採点 +6%"],"ploy_0a2":["田舎娘の肩","パッシブ · Lv.30 · 毎朝、市場へ荷物を運んだ肩 · パンチ威力 +3%"],"ploy_0a3":["アゴへのフック","Lv.34 · 重いフック · フックをアゴへ · パンチ威力 +14% パンチ精度 +3%"],"ploy_0a4":["蹴りの道を開くパンチ","パッシブ · 首刈り蹴り系統を補強 · Lv.38 · フックが蹴りの道を開く · キック威力 +2.5% キック精度 +1%"],"ploy_0b1":["距離を測るストレート","Lv.26 · 計算ずくのパンチ · 一発のパンチで、試合全体の距離を測る · パンチ精度 +4% パンチの採点 +10%"],"ploy_0b2":["固く握った拳","パッシブ · Lv.30 · 一発ごとに、拳を固く握る · パンチ精度 +1.2% 基本精度 +0.2%"],"ploy_0b3":["値切るみたいに返す","Lv.34 · 計算ずくのパンチ · 先に言い値を出させて、お得に返す · カウンター +3% カウンターのパンチ威力 +12%"],"ploy_0b4":["ガードへ戻る反撃","パッシブ · 猛虎の壁系統を補強 · Lv.38 · 返したら、すぐにガードへ戻る · カウンター +1% インターバル指示 +5%"],"ploy_1a1":["左右のハイキック","Lv.26 · ロケット祭りの蹴り · 首筋へ、左右の蹴り · キック威力 +14% キック精度 +2%"],"ploy_1a2":["十二歳からの長い足","パッシブ · Lv.30 · 十二歳でパンチから蹴りに変えた、長い足 · キック威力 +3%"],"ploy_1a3":["横蹴りから回し蹴り","Lv.34 · ロケット祭りの蹴り · 横に蹴り押し、体を返してハイキック · キック威力 +12% キックの採点 +10%"],"ploy_1a4":["蹴りの柵","パッシブ · 猛虎の壁系統を補強 · Lv.38 · 長い足で、中に入らせない · 接近戦の防御 +0.3 回避 +0.6%"],"ploy_1b1":["首を抱えて斜め膝","Lv.26 · イサーンの首相撲 · 首を抱えて、あばらへ斜めの膝 · ヒザ威力 +14% 接近戦の防御 +0.3"],"ploy_1b2":["ピマーイの絹の腕","パッシブ · Lv.30 · お母さんが織る絹のように、粘り強い腕 · 接近戦の防御 +0.3 ヒザ精度 +1%"],"ploy_1b3":["あばらへ曲がる膝","Lv.34 · イサーンの首相撲 · 脇腹へ曲がる膝 · ヒザ威力 +14% ヒザの採点 +8%"],"ploy_1b4":["首を引いてフック","パッシブ · コラートの拳系統を補強 · Lv.38 · 首を引き下げて、フックを放つ · パンチ威力 +3%"],"ploy_2a1":["高いガードから反撃","Lv.26 · 笑う壁 · ガードを高く閉じて、フックで返す · カウンター +4% カウンターのパンチ威力 +10%"],"ploy_2a2":["パーカーマーのガード","パッシブ · Lv.30 · 万能布パーカーマーのように、しっかり巻いたガード · 回避 +0.8% 接近戦の防御 +0.2"],"ploy_2a3":["足をつかんで投げる","Lv.34 · 笑う壁 · 蹴ってきた足をつかんで投げ落とす · カウンターのパンチ威力 +18% カウンター +2%"],"ploy_2a4":["父ゆずりの反撃フック","パッシブ · コラートの拳系統を補強 · Lv.38 · 父がかつて打っていた、重い反撃のパンチ · パンチ威力 +2% カウンターのパンチ威力 +3%"],"ploy_2b1":["第一ラウンドから支配","Lv.26 · 長女の心 · 最初のゴングから、相手を圧倒する · インターバル指示 +30% 基本精度 +1%"],"ploy_2b2":["試合を読む目","パッシブ · Lv.30 · 相手より先に、試合の流れが見える · インターバル指示 +5% 基本精度 +0.3%"],"ploy_2b3":["きょうだいの学費のために","Lv.34 · 長女の心 · 最終ラウンド、残りの力を全部出す。きょうだいのために · インターバル指示 +25% 体力が低いと精度 +3% スタミナ回復 +8%"],"ploy_2b4":["イサーンの蹴りさばき","パッシブ · 首刈り蹴り系統を補強 · Lv.38 · イサーン流の蹴りさばき · キック精度 +1.5% キックの採点 +3%"]},"alicia":{"lb_read":["かわしてストレート","常に動き、かわしてストレートを返す · カウンター +4% 回避 +1.5%"],"lb_jab":["払ってアッパー","パンチを払って、アゴへアッパー · カウンターのパンチ威力 +12% パンチ精度 +1%"],"lb_calm":["スポットライトに動じない","パッシブ · どんなに照明を浴びても動じない · 毎試合、体力45未満で精度 +2%"],"lb_kris":["反撃のダブルストレート","パンチを上に払い、ストレートを二発返す · カウンター +4% カウンターのパンチ威力 +15% パンチ精度 +2%"],"lb_plan":["アイドルスマイルの誘い","相手に微笑んで、ミスを誘う · インターバル指示の効果 +25% 基本精度 +1%"],"lb_feint":["腕を押さえて顔へ反撃","相手の腕を押し下げて、顔へパンチを返す · 回避 +1.5% カウンター +2%"],"r_note":["1日6時間の練習","パッシブ · 自分を証明するため、一日六時間練習するアイドル · 毎試合 基本精度 +0.8%"],"lb_giant":["ダンスブレイク","払い、蹴り、ヒジ。ダンスブレイクみたいに一歩で決める · インターバル指示の効果 +30% 基本精度 +1.2% 回避 +1%"],"lb_teep":["胸を止める前蹴り","腕でパンチを防ぎ、胸へ前蹴り · キック精度 +2% キックの採点 +8%"],"lb_range":["アウトサイドのフットワーク","前蹴りとフットワークで間合いを支配 · キック精度 +2% キックの採点 +8% 回避 +1%"],"r_pace":["心の中でビートを数える","パッシブ · ダンスの練習みたいに、心の中でリズムを数える · 毎試合、攻撃のスタミナ消費 −4%"],"lb_tiger":["引いて誘って蹴る","下がると見せて蹴り返す · キック威力 +10% キック精度 +3% カウンター +2%"],"lb_shadow":["フラッシュカウンター","Lv.14 · カメラのフラッシュが消える前に終わる、速い反撃 · カウンター +5% カウンターのパンチ威力 +16%"],"lb_proof":["天を貫くストレート","Lv.22 · 達人級 · 試合を終わらせるストレート · カウンター +6% カウンターのパンチ威力 +20% パンチ精度 +2%"],"lb_three":["盤面すべてを読む","Lv.14 · 試合全体を先読みする · インターバル指示 +35% 基本精度 +1.2% 回避 +1%"],"lb_book":["リング中央のセンター","Lv.22 · 達人級 · グループのセンターのように、リング中央に立って試合を仕切る · インターバル指示 +45% 基本精度 +1.6% カウンター +3%"],"lb_fold":["先手の前蹴り","Lv.14 · 相手が攻撃する前に、顔へ前蹴り · キック精度 +3% キックの採点 +10% 回避 +1.5%"],"lb_circle":["ひまわりのフォーメーション","Lv.22 · 達人級 · ひまわりが太陽を追うように、相手のまわりを回る · キック精度 +4% キック威力 +12% 回避 +2% カウンター +3%"],"rin_0a1":["三つ数える前に返す","Lv.26 · 心とろける重パンチ · 相手がリズムを数え終わる前に返す · カウンター +4% カウンターのパンチ威力 +12%"],"rin_0a2":["半拍","パッシブ · Lv.30 · 相手より半拍速い · カウンター +1.2%"],"rin_0a3":["ストレート二連発","Lv.34 · 心とろける重パンチ · カウンターのストレートを二発続けて · カウンターのパンチ威力 +16% パンチ精度 +2%"],"rin_0a4":["受けた技はすべて覚える","パッシブ · 読み合い系統を補強 · Lv.38 · 受けた技はすべて覚えて、二度は食らわない · インターバル指示 +8% 基本精度 +0.3%"],"rin_0b1":["くぐって返す","Lv.26 · 誘ってかわして返す · 中へ踏み込み、くぐってかわして返す · 回避 +2% カウンター +3%"],"rin_0b2":["顔を隠すガード","パッシブ · Lv.30 · 顔をしっかり隠すガード · 回避 +0.8% 接近戦の防御 +0.2"],"rin_0b3":["誘い込んで膝","Lv.34 · 誘ってかわして返す · 誘い込んで、膝で返す · カウンター +3% ヒザ威力 +10%"],"rin_0b4":["前蹴りをかわして反撃","パッシブ · 間合い支配系統を補強 · Lv.38 · 前蹴りをかわして、すぐに返す · キック精度 +1.5% キックの採点 +3%"],"rin_1a1":["第一ラウンドの布石","Lv.26 · ゴング前の作戦 · 第一ラウンドから相手を読む · インターバル指示 +30% 基本精度 +1%"],"rin_1a2":["完璧なカメラアングル","パッシブ · Lv.30 · 自分が今リングのどこに立っているか、いつも分かっている · 基本精度 +0.4% インターバル指示 +5%"],"rin_1a3":["コーナーへ追い込む","Lv.34 · ゴング前の作戦 · 相手をコーナーへ追い込む · インターバル指示 +25% 回避 +1.5% カウンター +2%"],"rin_1a4":["全部のキューをリハーサル","パッシブ · 間合い支配系統を補強 · Lv.38 · すべてのキューを完璧になるまで練習 · キック精度 +1.5% 回避 +0.6%"],"rin_1b1":["二段フェイント","Lv.26 · 誘いの駆け引き · フェイントにフェイントを重ねる · カウンター +3% 回避 +1.5% インターバル指示 +10%"],"rin_1b2":["アイコンタクト","パッシブ · Lv.30 · 目を合わせれば、次に何が来るか分かる · カウンター +0.8% 基本精度 +0.2%"],"rin_1b3":["コーナーの罠","Lv.34 · 誘いの駆け引き · わざと隙を見せて、罠を閉じる · カウンターのパンチ威力 +14% カウンター +3%"],"rin_1b4":["読んで返す","パッシブ · カウンター系統を補強 · Lv.38 · 読んだら、すぐに返す · カウンター +1.2% カウンターのパンチ威力 +3%"],"rin_2a1":["入口を止める前蹴り","Lv.26 · 前蹴りの間合い · 前進を前蹴りで断つ · キック精度 +4% キックの採点 +10%"],"rin_2a2":["ラインを支配する足","パッシブ · Lv.30 · 長い足で間合いのラインを支配 · 回避 +0.8% キックの採点 +2%"],"rin_2a3":["飛び前蹴り","Lv.34 · 前蹴りの間合い · 全力の飛び前蹴り · キック威力 +14% キック精度 +2%"],"rin_2a4":["ストレート反撃の間合い","パッシブ · カウンター系統を補強 · Lv.38 · カウンターのストレートがちょうど届く距離 · カウンター +1% カウンターのパンチ威力 +3%"],"rin_2b1":["右へ回ってかわす","Lv.26 · 外を回る · 重いパンチから回って離れる · 回避 +2.5% スタミナ消費 −2%"],"rin_2b2":["コンサートツアーのステップ","パッシブ · Lv.30 · ツアー全公演でも疲れない軽い足取り · スタミナ消費 −1.5%"],"rin_2b3":["回転かかと蹴り","Lv.34 · 外を回る · 蹴りをかわして体を返し、かかとを叩き込む · キック威力 +10% 回避 +1.5% カウンター +2%"],"rin_2b4":["首をつかませない距離","パッシブ · 読み合い系統を補強 · Lv.38 · いつも首をつかまれない距離にいる · インターバル指示 +8% 基本精度 +0.2%"]},"chaba":{"cy_kick":["飛び込みヒジ","ヒジを先にして飛び込む · ヒジ精度 +2% ヒジの採点 +10%"],"cy_spin":["アゴへのヒジアッパー","パンチを払ってアゴへヒジを突き上げる · ヒジ威力 +10% ヒジ精度 +1.5%"],"m_heart":["海の子の心","パッシブ · 海とともに育った人の心 · 毎試合のEXP +8%"],"cy_erawan":["首を引いて膝とヒジ","首をつかんで引き下げ、膝からヒジへ · ヒジ威力 +12% ヒジ精度 +3% 接近戦の防御 +0.5"],"cy_tee":["ガードを開くボディ蹴り","ボディへの蹴りでガードをこじ開ける · キック精度 +3% キックの採点 +6%"],"cy_poise":["海の民の三歩の歩み","船の上に立つ人のような三歩の歩み · インターバル回復 +20% 士気の効果 +1%"],"cy_breath":["海の子の呼吸","パッシブ · 帆船乗りのような長い呼吸 · 毎試合インターバル回復 +8%"],"cy_hanuman":["低くもぐって中へ","低くもぐってガードを割り接近戦へ · 回避 +2.5% カウンター +3% ヒザ精度 +2%"],"cy_guard":["師の型で払って閉じる","チャイヤーの教え「防ぐ・払う・閉じる」 · 接近戦の防御 +1 回避 +1%"],"cy_knee":["中間距離の跳び膝","中間距離から跳びヒザ · ヒザ威力 +10% 精度 +1%"],"m_smile":["家の前の風鈴","パッシブ · 家の前の風鈴の音。まだ待っている人がいる · 負けたときの士気低下 −25%"],"cy_root":["踏ん張って受け止める","どっしり構え、ほとんどポイントを失わない · 回避 +2% 接近戦の防御 +1 インターバル回復 +10%"],"cy_flash":["旋風バックヒジ","Lv.14 · 目で追えないほど速い回転バックヒジ · ヒジ威力 +14% ヒジ精度 +3%"],"cy_soar":["台風上陸","Lv.22 · 達人級 · 上陸する嵐のように、ヒジと膝が押し寄せる · ヒジ威力 +16% ヒザ威力 +8% ヒジ精度 +3%"],"cy_bloom":["吹き返しの風蹴り","Lv.14 · 吹き返す風のように続く蹴り · キック精度 +4% キックの採点 +10% スタミナ回復 +10%"],"cy_gale":["南の烈風","Lv.22 · 達人級 · 南から来る嵐の強い風 · 回避 +2.5% キック精度 +4% キック威力 +10% スタミナ消費 −3%"],"cy_gate":["砦を砕くヒジ","Lv.14 · パンチを払い、胸へヒジを叩き込む · 接近戦の防御 +1 回避 +2% カウンター +3%"],"cy_meru":["嵐の中の島","Lv.22 · 達人級 · 嵐の中の島のように、動かず立つ · 接近戦の防御 +1.4 回避 +3% スタミナ回復 +12% 体力が低いと精度 +3%"],"mali_0a1":["波を越える跳びヒジ","Lv.26 · 跳びヒジ · 波を越えるように、ヒジとともに跳び込む · ヒジ威力 +14% ヒジ精度 +2%"],"mali_0a2":["バネの足","パッシブ · Lv.30 · すぐに跳び上がれる足 · ヒザ威力 +2% ヒジ威力 +2%"],"mali_0a3":["空中回転ヒジ","Lv.34 · 跳びヒジ · 宙に浮いたまま、バックヒジを回す · ヒジ威力 +12% ヒジの採点 +10%"],"mali_0a4":["バネを蹴りへ","パッシブ · 蹴りと速さ系統を補強 · Lv.38 · 同じバネの力を蹴りに伝える · キック精度 +1.5% キック威力 +2%"],"mali_0b1":["網を引くような首相撲","Lv.26 · チャイヤーの接近戦 · 首を抱え、網を引くように引き下げて膝 · ヒザ威力 +14% 接近戦の防御 +0.3"],"mali_0b2":["接近戦の強い首","パッシブ · Lv.30 · 引き下げられない強い首 · 接近戦の防御 +0.3 ヒザ精度 +1%"],"mali_0b3":["膝からヒジへ","Lv.34 · チャイヤーの接近戦 · 膝で開いてヒジで追う · ヒザ威力 +10% ヒジ威力 +8% ヒザの採点 +8%"],"mali_0b4":["中を閉ざす","パッシブ · 防御系統を補強 · Lv.38 · 接近戦の道をふさぐ · 接近戦の防御 +0.3 回避 +0.8%"],"mali_1a1":["軽い連続蹴り","Lv.26 · 止まらない蹴り · 軽いけれど外さない蹴り · キック精度 +4% キック威力 +10%"],"mali_1a2":["揺れる船の足取り","パッシブ · Lv.30 · 船が揺れてもバランスを保つ · 回避 +0.8% スタミナ消費 −1%"],"mali_1a3":["ポイントを取る蹴り","Lv.34 · 止まらない蹴り · 審判にはっきり見せる蹴り · キックの採点 +12% キック精度 +3%"],"mali_1a4":["リズムに乗ってかわす","パッシブ · 防御系統を補強 · Lv.38 · 相手のリズムに合わせてかわす · 回避 +1.2%"],"mali_1b1":["二倍速の歩み","Lv.26 · 師の歩み・息切れ知らず · 三歩の歩みが二倍速くなる · スタミナ回復 +15% 回避 +1.5%"],"mali_1b2":["波の下の呼吸","パッシブ · Lv.30 · 海に潜る人のような長い呼吸 · スタミナ回復 +5% スタミナ消費 −1%"],"mali_1b3":["舞で惑わせて攻める","Lv.34 · 師の歩み・息切れ知らず · 舞うように惑わせ、踏み込む · キックの採点 +8% スタミナ回復 +10% 士気の効果 +1%"],"mali_1b4":["力を抜いてヒジへ","パッシブ · ヒジ系統を補強 · Lv.38 · 抜いた力をヒジに送る · ヒジ威力 +3%"],"mali_2a1":["二重のガード","Lv.26 · 海の民の砦 · ガードを二重に重ねる · 接近戦の防御 +0.6 回避 +1.5%"],"mali_2a2":["鉄の錨","パッシブ · Lv.30 · 錨を下ろしたように、どっしり立つ · 接近戦の防御 +0.3 スタミナ回復 +3%"],"mali_2a3":["払って胸へヒジ","Lv.34 · 海の民の砦 · パンチを払い、胸へヒジを突き刺す · カウンター +3% カウンターのパンチ威力 +10% 接近戦の防御 +0.4"],"mali_2a4":["ガードからヒジ","パッシブ · ヒジ系統を補強 · Lv.38 · ガードからヒジの反撃を出す · ヒジ精度 +1.5% カウンターのパンチ威力 +3%"],"mali_2b1":["無表情で返す","Lv.26 · 無表情の内なる笑み · 相手に読ませない無表情から返す · カウンター +4% 士気の効果 +1%"],"mali_2b2":["お兄ちゃんの心","パッシブ · Lv.30 · お兄ちゃんからもらった闘志 · 体力が低いと精度 +1.5% 士気の効果 +0.5%"],"mali_2b3":["終盤の反撃","Lv.34 · 無表情の内なる笑み · 終盤のラウンドにも、返す力が残っている · 体力が低いと精度 +4% スタミナ回復 +10%"],"mali_2b4":["砂浜の軽い足","パッシブ · 蹴りと速さ系統を補強 · Lv.38 · 砂浜を走る人のような軽い足 · キック精度 +1% スタミナ回復 +3%"]}};
const RG_SKR={"baibua":[[{"n":"ターサオの重い蹴り","m":"重いスネ、早い決着"},{"n":"父の手帳の蹴り","m":"父のリング手帳どおりの正確な蹴り"}],[{"n":"ターサオの接近ヒジ","m":"至近距離の重いヒジ"},{"n":"速いジャブ","m":"速い拳でポイントを重ねる"}],[{"n":"蓮の根","m":"痛むほど下がらない"},{"n":"速攻カウンターガード","m":"しっかり受けて、すぐ返す"}]],"tabtim":[[{"n":"重いフック","m":"最も重い大振りのパンチ"},{"n":"計算ずくのパンチ","m":"よく考えた正確なパンチ"}],[{"n":"ロケット祭りの蹴り","m":"高く、重い蹴り"},{"n":"イサーンの首相撲","m":"首を捕らえたら離さない"}],[{"n":"笑う壁","m":"しっかり受けて、重く返す"},{"n":"長女の心","m":"心で試合を支配する"}]],"alicia":[[{"n":"心とろける重パンチ","m":"速く重いカウンター"},{"n":"誘ってかわして返す","m":"空振りさせて、隙にカウンター"}],[{"n":"ゴング前の作戦","m":"リングに上がる前に作戦を立てる"},{"n":"誘いの駆け引き","m":"試合を読んですぐ応じる"}],[{"n":"前蹴りの間合い","m":"前蹴りで間合いを守り、きれいにポイント"},{"n":"外を回る","m":"回り続けて相手に構えさせない"}]],"chaba":[[{"n":"跳びヒジ","m":"遠い間合いから跳びヒジ"},{"n":"チャイヤーの接近戦","m":"首を取ってヒザ、ヒジで締める"}],[{"n":"止まらない蹴り","m":"速く軽く、止まらず蹴る"},{"n":"師の歩み・息切れ知らず","m":"試合中ずっと動いても力が落ちない"}],[{"n":"海の民の砦","m":"すべての隙を閉じ、ポイントを失わない"},{"n":"無表情の内なる笑み","m":"無表情で、返す"}]]};
const RG_CAP={
 baibua:{kati_0a5:["baibua_0a5","リングに咲く蓮","Lv.42 · 伝説級 · 蓮の花びらのように開く蹴り · キック威力 +20% キック精度 +5% キックの採点 +8% · バイブアの持ち味：カウンター +1%",r=>({ctr:.01*r})],kati_0b5:["baibua_0b5","ブア・ターサオ蹴りの書","Lv.42 · 伝説級 · ブアのジムに代々伝わる書のとおりの蹴り · キック精度 +5% キックの採点 +12% カウンター +3% · バイブアの持ち味：カウンター +1%",r=>({ctr:.01*r})],kati_1a5:["baibua_1a5","空を返す蓮のヒジ","Lv.42 · 伝説級 · チェンマイじゅうが知っているバックヒジ · ヒジ威力 +20% パンチ威力 +8% ヒジ精度 +4% · バイブアの持ち味：カウンター +1%",r=>({ctr:.01*r})],kati_1b5:["baibua_1b5","ドイステープの雨のパンチ","Lv.42 · 伝説級 · 山に降る雨のように細かいパンチ · パンチ威力 +18% パンチ精度 +4% パンチの採点 +8% · バイブアの持ち味：カウンター +1%",r=>({ctr:.01*r})],kati_2a5:["baibua_2a5","蓮は沈まない","Lv.42 · 伝説級 · 何度倒れても、水の上に顔を出す · 体力が低いと精度 +6% スタミナ回復 +15% 士気の効果 +2% · バイブアの持ち味：カウンター +1%",r=>({ctr:.01*r})],kati_2b5:["baibua_2b5","ラーンナーの霧の幕","Lv.42 · 伝説級 · 霧の中で受けて、霧の中から返す · 回避 +3% カウンター +5% カウンターのパンチ威力 +15% · バイブアの持ち味：カウンター +1%",r=>({ctr:.01*r})]},
 tabtim:{ploy_0a5:["tabtim_0a5","ピマーイのラムシン・パンチ","Lv.42 · 伝説級 · ピンのリズムに乗った重いパンチ · パンチ威力 +22% パンチ精度 +3% パンチの採点 +6% · タプティムの持ち味：キック威力 +2%",r=>({dmg:{kick:.02*r}})],ploy_0b5:["tabtim_0b5","先に笑って、先に勝つ","Lv.42 · 伝説級 · まず相手に微笑んで、それから勝つ · パンチ精度 +5% パンチ威力 +14% カウンター +3% · タプティムの持ち味：キック威力 +2%",r=>({dmg:{kick:.02*r}})],ploy_1a5:["tabtim_1a5","空舞う赤いルビー","Lv.42 · 伝説級 · 空からリングの真ん中へ跳び蹴り · キック威力 +20% キック精度 +4% キックの採点 +8% · タプティムの持ち味：キック威力 +2%",r=>({dmg:{kick:.02*r}})],ploy_1b5:["tabtim_1b5","石の神殿の首相撲","Lv.42 · 伝説級 · ピマーイの石のように、がっちり組む · ヒザ威力 +20% 接近戦の防御 +0.6 ヒザ精度 +3% · タプティムの持ち味：キック威力 +2%",r=>({dmg:{kick:.02*r}})],ploy_2a5:["tabtim_2a5","笑い声の壁","Lv.42 · 伝説級 · 打たれるほど笑い、笑うほど強く返す · 回避 +3% カウンター +5% カウンターのパンチ威力 +15% · タプティムの持ち味：キック威力 +2%",r=>({dmg:{kick:.02*r}})],ploy_2b5:["tabtim_2b5","ケーンの音で支配する","Lv.42 · 伝説級 · ケーンを吹くように、試合全体のリズムを操る · インターバル指示 +45% 基本精度 +1.5% カウンター +4% · タプティムの持ち味：キック威力 +2%",r=>({dmg:{kick:.02*r}})]},
 alicia:{rin_0a5:["alicia_0a5","カウンターの女王","Lv.42 · 伝説級 · カメラの前で、優雅に返す · カウンター +6% カウンターのパンチ威力 +22% パンチ精度 +3% · アリシアの持ち味：パンチ精度 +1%",r=>({hit:{punch:.01*r}})],rin_0b5:["alicia_0b5","配信画面の影","Lv.42 · 伝説級 · カメラに影しか映らない速さ · 回避 +3% カウンター +5% カウンターのパンチ威力 +12% · アリシアの持ち味：パンチ精度 +1%",r=>({hit:{punch:.01*r}})],rin_1a5:["alicia_1a5","試合前のスピーチ","Lv.42 · 伝説級 · リングに上がる前のインタビューで、もう勝っている · インターバル指示 +50% 基本精度 +1.8% カウンター +3% · アリシアの持ち味：パンチ精度 +1%",r=>({hit:{punch:.01*r}})],rin_1b5:["alicia_1b5","プリンセスの盤面","Lv.42 · 伝説級 · リングのすべてが彼女の盤面 · インターバル指示 +35% カウンター +5% カウンターのパンチ威力 +10% · アリシアの持ち味：パンチ精度 +1%",r=>({hit:{punch:.01*r}})],rin_2a5:["alicia_2a5","アユタヤ宮殿の門","Lv.42 · 伝説級 · 誰も宮殿に入れない前蹴り · キック精度 +5% キックの採点 +12% 回避 +2% · アリシアの持ち味：パンチ精度 +1%",r=>({hit:{punch:.01*r}})],rin_2b5:["alicia_2b5","川辺のプリンセスの舞","Lv.42 · 伝説級 · 踊るように相手のまわりを回るフットワーク · 回避 +3.5% スタミナ消費 −3% キック精度 +3% · アリシアの持ち味：パンチ精度 +1%",r=>({hit:{punch:.01*r}})]},
 chaba:{mali_0a5:["chaba_0a5","アンダマンの波ヒジ","Lv.42 · 伝説級 · 波のように次々と押し寄せるヒジ · ヒジ威力 +20% ヒザ威力 +10% ヒジ精度 +3% · チャバーの持ち味：回避 +1%",r=>({evade:.01*r})],mali_0b5:["chaba_0b5","海へ引き込む首相撲","Lv.42 · 伝説級 · 引き波のように、二拍で首を引き下げる · ヒザ威力 +16% ヒジ威力 +12% ヒザ精度 +3% · チャバーの持ち味：回避 +1%",r=>({evade:.01*r})],mali_1a5:["chaba_1a5","赤いハイビスカスの嵐","Lv.42 · 伝説級 · 相手が立て直せない連続攻撃 · キック威力 +16% キック精度 +5% 回避 +2% · チャバーの持ち味：回避 +1%",r=>({evade:.01*r})],mali_1b5:["chaba_1b5","波をかわすロングテールボート","Lv.42 · 伝説級 · 波に乗って流れるようにかわす · スタミナ回復 +20% 回避 +2.5% スタミナ消費 −3% · チャバーの持ち味：回避 +1%",r=>({evade:.01*r})],mali_2a5:["chaba_2a5","パンガーの岩壁","Lv.42 · 伝説級 · 海の岩山のように、動かず立つ · 接近戦の防御 +1 回避 +3% スタミナ回復 +10% · チャバーの持ち味：回避 +1%",r=>({evade:.01*r})],mali_2b5:["chaba_2b5","最終ラウンドに咲くハイビスカス","Lv.42 · 伝説級 · 試合の終盤ほど大きく咲く · 体力が低いと精度 +5% カウンター +4% 士気の効果 +2% · チャバーの持ち味：回避 +1%",r=>({evade:.01*r})]}};
const rgFxAdd=(a,b)=>{const o={...a};for(const k in b){if(b[k]&&typeof b[k]==="object"){o[k]={...(a[k]||{})};for(const w in b[k])o[k][w]=(o[k][w]||0)+b[k][w];}else o[k]=(o[k]||0)+b[k];}return o;};
const RG_TRAIT={
 baibua:{name:"ターサオのヒジの先生",desc:"ターサオ流のヒジの反撃がパッシブ（カウンター +5% ヒジ +12%） · ジム全員にヒジを教える：ヒジ/カウンターが17未満の選手は毎週自然に上がる"},
 tabtim:{name:"イサーンの笑い声",desc:"キックの精度と素早い回避がパッシブ · いるだけでにぎやか：毎週、ジム全員の士気 +2"},
 alicia:{name:"配信スター",desc:"重いパンチと接近戦の防御がパッシブ · ジムの練習を配信：毎週広告収入（ジムの名声しだい）、名声も少しずつ上がる"},
 chaba:{name:"静かな治し手",desc:"素早い回避と速い回復がパッシブ · ケガ人を兄のように看る：ケガした選手の回復が毎週1週間分早くなる"}};
const RG_JOIN={
 baibua:{letter:"マネージャーさん\n\nトロフィーをいただいた夜から、ずっと考えていました。シリチャイジムで練習したいです。カティと戦うんじゃなくて、カティの隣で戦いたいです\n\n父が言うには、ターサオの先生は「自分の拳をよくしてくれる人を探しに行け」と教えたそうです。ずっと同じ場所にいるんじゃなくて\n\nもしお部屋が空いていたら、入れてください\n— バイブア",
  leave:[{n:"nar",t:"引っ越しの朝。霧はまだ晴れていない。バイブアは、元のジムの前にある木のほこらで先生に手を合わせた"},{n:"baibua",f:"sad",l:"casual",t:"先生、私、別のジムに行きます… ターサオを捨てるんじゃありません。一緒に持っていきます"},
   {n:"nar",t:"先生は白い糸を一本、彼女の手首に結び、背中を二度、軽くたたいた"},{n:"baibua",f:"happy",l:"casual",t:"父が、ジムのみんなにってサイウアを持たせてくれました。おいしかったら、娘をよろしくって"}],
  arrive:[{n:"nar",t:"バイブアがシリチャイジムの看板の前に立っている。鞄を二つと、サイウアの箱をもう一つ抱えて"},{n:"baibua",f:"flustered",l:"casual",t:"マネージャーさん… よろしくお願いします。がっかりさせません"}],
  pair:"バイブア！部屋、私の隣ですよ。お布団、もう敷いておきました！",pairBack:"…ありがとう、カティ。同じジムにターサオが二人。先生、きっと笑ってます",
  hang:[
   [{n:"nar",t:"バイブアに誘われて朝市へ。対戦相手を選ぶみたいに、真剣に野菜を選んでいる"},{n:"baibua",f:"happy",l:"casual",t:"ゲーンハンレーは、豚バラじゃないと… マネージャーさん、辛いのは平気ですか",choice:[
     {t:"「平気。どんなに辛くても食べる」",b:4,then:[{n:"baibua",f:"flustered",l:"casual",t:"じゃあ、唐辛子を足しますね… でも、涙が出ても私のせいにしないでください"}]},
     {t:"「家で食べてたとおりに作って」",b:5,then:[{n:"baibua",f:"happy",l:"casual",t:"…父の好きな味です。誰かに作るの、久しぶりです"}]}]}],
   [{n:"nar",t:"夜、バイブアは部屋の前に座って、ティーンチョックの模様を刺していた。針は思ったより小さい"},{n:"baibua",f:"flustered",l:"casual",t:"カティに縫ってるんです… いえ、ジムのみんなに。これはマネージャーさんの、あっ、違います、まだ途中です",choice:[
     {t:"「待つよ。急がないから」",b:5,then:[{n:"baibua",f:"happy",l:"casual",t:"…じゃあ、ゆっくり縫いますね"}]},
     {t:"「縫い方、教えてくれる？」",b:4,then:[{n:"nar",t:"三十分後、あなたの布には蓮の花が一輪。どう見てもキャベツだ"},{n:"baibua",f:"happy",l:"casual",t:"きれいです… キャベツみたいにきれい"}]}]}],
   [{n:"nar",t:"夜明け前、バイブアはサンドバッグにバックヒジを打っていた。あなたの足音には気づいていない"},{n:"baibua",f:"surprised",l:"fight",t:"あっ！マネージャーさん… いつから見てたんですか",choice:[
     {t:"「今まで見た中で、いちばんきれいなヒジだった」",b:5,then:[{n:"baibua",f:"flustered",l:"fight",t:"…ヒジを構えてるときに、そういうこと言わないでください。外しますから"}]},
     {t:"サンドバッグを押さえて続けさせる",b:4,then:[{n:"nar",t:"次のヒジは少しだけ軽かった。あなたが痛いといけないから、だそうだ"}]}]}]],
  love:[{n:"nar",t:"今週の土曜、バイブアが歩行者天国へ連れていってくれた。人混みの中で、彼女の手がひとりでにあなたの手を見つけた"},{n:"baibua",f:"flustered",l:"casual",t:"はぐれたら… こうやって、つないでてください"},{n:"baibua",f:"happy",l:"casual",t:"私、はぐれるのが怖いわけじゃないです"}],
  conf:G=>[{n:"nar",t:"夜遅く、バイブアが部屋の扉をノックした。手には、ドイステープの日のティーンチョックの肩掛け"},{n:"baibua",f:"flustered",l:"casual",t:"契約の手紙に書いたんです。でも、消しました… 自分の口で言いたくて"},{n:"baibua",f:"flustered",l:"casual",t:G.player.gender==="f"?"私、あなたが好きです… 返事は、いつでもいいですから":"私、あなたのことが好きです… 返事は、いつでもいいですから"}],
  yes:G=>G.player.gender==="f"?"…はい。これから毎日、こう呼びます。もう、こっそり呼ばなくていいんですね":"…はい。これからは毎日、こう呼びますね。もう、こっそり呼ばなくていいんですね",no:"大丈夫です。私、まだこのジムにいますから。毎日顔が見られるだけで、十分です",bye:"…はい、分かりました。これまでどおり、このジムのために全力で戦います"},
 tabtim:{letter:"マネージャーさんへ！\n\nイサーン王者のあたしは、そう簡単に負けたことないんだよ。でもシリチャイジムに負けたら、すっごくおもしろくて。どんな練習してるのか知りたくなっちゃった\n\nだから、引っ越してそっちで練習する！プロイ、心配しなくていいよ。場所は取らないから。取るのはもち米だけ！\n\nお部屋が空いてたら、返事ちょうだいね\n— タプティム",
  leave:[{n:"nar",t:"元のジムでの最後の夜。後輩たちがみんなで輪になって、タプティムの送別のご飯を食べた"},{n:"tabtim",f:"happy",l:"casual",t:"泣かないでよ、みんな！練習しに行くだけ。どこにも行かないから！"},
   {n:"nar",t:"先生が大きなもち米のかごを渡した。タプティムは大声で笑ったけど、目は赤かった"},{n:"tabtim",f:"sad",l:"casual",t:"…先生はね、あたしがバナナの木も蹴り倒せなかった頃から教えてくれたの。マネージャーさん、タプティムを大事にしてよね"}],
  arrive:[{n:"nar",t:"タプティムがワゴン車から降りてきた。焼き鳥を三袋と、パラーのディップを一瓶抱えて"},{n:"tabtim",f:"happy",l:"casual",t:"マネージャーさん！今日からタプティムはシリチャイジムの人だからね …選手って意味だよ。変なこと考えないで！"}],
  pair:"部屋、こっちの向かいだからね。夜十時過ぎてうるさかったら、壁叩くよ",pairBack:"あはは、いいよプロイ！叩いてきたら、太鼓のリズムで叩き返すから！",
  hang:[
   [{n:"nar",t:"タプティムにソムタムの店へ引っぱっていかれた。メニューも開かず、テーブルいっぱい注文した"},{n:"tabtim",f:"happy",l:"casual",t:"カニとパラーのソムタム、唐辛子十本！マネージャーさんは何本？",choice:[
     {t:"「タプティムと同じ、十本」",b:5,then:[{n:"nar",t:"十分後、あなたは氷水を三杯飲み干していた"},{n:"tabtim",f:"happy",l:"casual",t:"あはは、度胸ある！あたし、度胸のある人好きだな …よく食べる人って意味ね！"}]},
     {t:"「一本でいい」",b:3,then:[{n:"tabtim",f:"pout",l:"casual",t:"一本じゃ、白ご飯と同じだよ！ほら、あたしのを一口あげる"}]}]}],
   [{n:"nar",t:"タプティムがスマホでモーラムを流し、ジムの広場で一人で踊っている"},{n:"tabtim",f:"happy",l:"casual",t:"マネージャーさんも一緒に踊ろうよ！蹴りに使うのは、この足運びなんだから",choice:[
     {t:"立ち上がって一緒に踊る",b:5,then:[{n:"nar",t:"ジムのみんなが見に出てきた。タプティムはあなたの手を取って三回まわり、笑いすぎて地面に座り込んだ"}]},
     {t:"座って手拍子でリズムを取る",b:4,then:[{n:"tabtim",f:"flustered",l:"casual",t:"…ずっと見てるね。あたしだって、照れるんだよ"}]}]}],
   [{n:"nar",t:"練習のあと、タプティムが珍しく静かだった。スマホで、大学の制服を着た弟の写真を見ている"},{n:"tabtim",f:"sad",l:"casual",t:"これ、あたしの弟… 法学部に受かったの。卒業させるために、あたしは戦ってるんだ",choice:[
     {t:"「こんなお姉さんがいて、弟さんは幸せだね」",b:5,then:[{n:"tabtim",f:"flustered",l:"casual",t:"…そういうこと言わないで。あたし、すぐ泣くんだから。冗談じゃなくて"}]},
     {t:"「弟さんの学費、このジムも力になるよ」",b:4,then:[{n:"tabtim",f:"happy",l:"casual",t:"このジム、ほんとに優しいね… あたし、前よりもっと強く打つよ"}]}]}]],
  love:[{n:"nar",t:"夕暮れのメコン川のほとり。タプティムは、いつもより長く黙っていた"},{n:"tabtim",f:"flustered",l:"casual",t:"前はね、勝つことが幸せだと思ってた… 今は、ここでマネージャーさんと座ってること"},{n:"tabtim",f:"happy",l:"casual",t:"あたしが甘いこと言えるって、誰にも言っちゃだめだからね！"}],
  conf:()=>[{n:"nar",t:"タプティムに、ジムの裏へ引っぱり出された。部屋のモーラムの音も届かない場所"},{n:"tabtim",f:"flustered",l:"casual",t:"マネージャーさん！一回しか言わないよ。いつもの冗談じゃないからね"},{n:"tabtim",f:"flustered",l:"casual",t:"あたし、マネージャーさんが大好き… ほんとに、ほんとに好き …返事して。どんな答えでも、怖くないから"}],
  yes:()=>"…ほんと！？あはは、ジムのみんなに言っちゃおうっと！ …やっぱだめ、恥ずかしい。また今度",no:"大丈夫だよ。あたしはまだこのジムにいるし、毎日いっしょにもち米食べるのも、今までどおり",bye:"…分かった。怒ってないよ。ちょっとだけ、大きな音でサンドバッグ蹴ってくるね"},
 alicia:{letter:"マネージャーへ\n\nハヌマーンジムとナーガのスポンサー契約が切れました。更新はしません。それに、前にも言ったとおり「ずっと」という言葉が入ったものには、二度とサインしません\n\nリンから聞きました。シリチャイジムの契約書は二ページだけで、五分で読み終わるそうですね。I'm interested. あなたがいるから行きたい、という意味ではないです。契約書が短くていいからです\n\n部屋があるなら、契約書を送ってください\n— Alicia",
  leave:[{n:"nar",t:"ハヌマーンジムでの最後の日。ナーガのスポンサー担当が、アリシアにお別れの配信を頼んだ"},{n:"alicia",f:"pout",l:"casual",t:"No. 今日はコンテンツじゃありません"},
   {n:"nar",t:"彼女は入館証を机に置き、スポンサーのリストバンドを外した。残ったのは、十五歳のとき自分で買った古いバンテージだけ"},{n:"alicia",f:"happy",l:"casual",t:"すごく身軽… こういうことは、誰にも言わないでくださいね"}],
  arrive:[{n:"nar",t:"アリシアはスーツケースを五つ持って来た。四つは服、残りの一つは、ジムみんなへの宮廷菓子"},{n:"alicia",f:"flustered",l:"casual",t:"機嫌を取ろうとして買ったんじゃありません。手が勝手に取ったんです"}],
  pair:"お皿洗いの当番表はもう作ってあります。アリシアさんは水曜と土曜です",pairBack:"Fine. …お皿洗いって、どの洗剤を使うんですか",
  hang:[
   [{n:"nar",t:"アリシアにカメラを持ってと頼まれた。でも録画が始まると、彼女はレンズをあなたに向けた"},{n:"alicia",f:"happy",l:"casual",t:"今日はあなたを撮ります。タイトルは『笑わないマネージャー』",choice:[
     {t:"カメラに向かって笑う",b:5,then:[{n:"alicia",f:"flustered",l:"casual",t:"…そこまで笑わなくていいです。このファイルは投稿しません。自分で見る用です。その、確認用という意味です"}]},
     {t:"「自分を撮ったほうがいいよ。きれいだから」",b:4,then:[{n:"alicia",f:"pout",l:"casual",t:"知ってます。言わなくていいです …でも、もう一回言ってもいいですよ"}]}]}],
   [{n:"nar",t:"アリシアがスマホでコメントを読んでいる。ある一言で、指がずいぶん長く止まった"},{n:"alicia",f:"sad",l:"casual",t:"『顔だけで売れた』 …トロフィーを取っても、まだ書く人がいるんですね",choice:[
     {t:"「トロフィーは、顔じゃ取れないよ」",b:5,then:[{n:"alicia",f:"flustered",l:"casual",t:"…I know. でも、自分で言うより、あなたが言うほうが本当っぽく聞こえます"}]},
     {t:"画面を消してあげる",b:4,then:[{n:"alicia",f:"happy",l:"casual",t:"Rude. …ありがとうございます"}]}]}],
   [{n:"nar",t:"リンとアリシアが一緒にジムの試合契約を確かめている。赤ペンが二本"},{n:"alicia",f:"happy",l:"casual",t:"第6条、報酬が低すぎます。マネージャー、交渉できますか",choice:[
     {t:"「教えてよ」",b:5,then:[{n:"alicia",f:"happy",l:"casual",t:"レッスン1。相手が数字を言うまで笑わないこと …今、笑ってますね。fail"}]},
     {t:"「アリシアとリンがいるから大丈夫」",b:4,then:[{n:"alicia",f:"flustered",l:"casual",t:"完全に甘えてますね …いいです、やってあげます"}]}]}]],
  love:[{n:"nar",t:"アリシアがまたアユタヤの船遊びに連れていってくれた。スマホは電源を切って、鞄の中"},{n:"alicia",f:"flustered",l:"casual",t:"前は、今夜はコンテンツじゃないって言いましたね… 今回も同じです。次も"},{n:"alicia",f:"happy",l:"casual",t:"Don't get used to it. …冗談です。get used to it"}],
  conf:()=>[{n:"nar",t:"アリシアは練習場の扉を閉め、スポットライトを消した。残ったのは、サンドバッグの上の小さな灯りだけ"},{n:"alicia",f:"flustered",l:"casual",t:"Listen. 一回しか言いません。リテイクもなし"},{n:"alicia",f:"flustered",l:"casual",t:"あなたが好きです。マネージャーとしてじゃなくて。正直に答えてください。読めない契約は嫌いなので"}],
  yes:()=>"…Deal. この契約に期限はありません。でも「ずっと」という言葉もなし。毎日更新ですからね",no:"OK. 答えは尊重します …泣いてません。目が乾いただけです",bye:"…分かりました。相手がサインしたくないものに、私もサインしませんから"},
 chaba:{letter:"マネージャー\n\nお兄ちゃんが、行ってこいって\nプーケットで一人でも平気、自分でやれるって\n\nマリが、隣の部屋まだ空いてるって\n\n空いてなくても、別にいい\n— チャバー",
  leave:[{n:"nar",t:"朝のプーケットの港。チャバーのお兄さんが車いすで、チャイヤー・アンダマンジムの前まで見送りに来た"},{n:"nar",t:"お兄さんが貝殻を一つ差し出した。「マリに渡してくれ。兄貴からだって」"},
   {n:"chaba",f:"sad",l:"casual",t:"…船引き祭りには、毎年帰る。欠かさない"},{n:"nar",t:"チャバーは振り向かずに車に乗った。最初のカーブを過ぎてから、やっとミラーを見た"}],
  arrive:[{n:"nar",t:"チャバーが着いた。荷物はリュック一つと、カノムラーの袋だけ"},{n:"chaba",f:"happy",l:"casual",t:"マネージャー。よろしく"}],
  pair:"チャバーさん！マリの隣の部屋ですよ～ハイビスカス柄のシーツも敷いておきました！",pairBack:"…別にいいのに（その夜、同じ柄の枕を抱いて寝ているところを、ジムのみんなが見た）",
  hang:[
   [{n:"nar",t:"チャバーがまたジムの裏の柵を直している。壊れてもいないのに"},{n:"chaba",f:"happy",l:"casual",t:"金づち、取って",choice:[
     {t:"金づちを渡して、板を押さえる",b:5,then:[{n:"nar",t:"二時間、ほとんど誰もしゃべらなかった。柵は前よりずっと丈夫になった"},{n:"chaba",f:"happy",l:"casual",t:"…よかった、今日"}]},
     {t:"「柵、壊れてないよ」",b:3,then:[{n:"chaba",f:"pout",l:"casual",t:"知ってる。打ちたかった"}]}]}],
   [{n:"nar",t:"野良猫が一匹、チャバーの膝で寝ている。もう四十分、身じろぎもせず座っている"},{n:"chaba",f:"flustered",l:"casual",t:"…好きじゃない。勝手に来た",choice:[
     {t:"隣に座って、何も言わない",b:5,then:[{n:"nar",t:"猫があなたの膝へ引っ越してきた。チャバーは裏切られた目で猫を見て、それから小さく笑った"}]},
     {t:"「名前、つけてあげる？」",b:4,then:[{n:"chaba",f:"happy",l:"casual",t:"…塩たまご（それを聞いたマリは、一日中ごきげんだった）"}]}]}],
   [{n:"nar",t:"日曜の夕方、チャバーはお兄さんとビデオ通話をしていた。途中で、スマホをこっちに差し出した"},{n:"chaba",f:"flustered",l:"casual",t:"お兄ちゃんが、話したいって",choice:[
     {t:"「妹さんは、うちのジムに任せてください」",b:5,then:[{n:"nar",t:"お兄さんが笑った。チャバーはスマホを奪い返して、すぐに切った。耳から首まで真っ赤だ"}]},
     {t:"チャバーがどれだけ頑張っているか話す",b:4,then:[{n:"chaba",f:"happy",l:"casual",t:"…全部言わなくていい"}]}]}]],
  love:[{n:"nar",t:"チャバーに夜の海へ誘われた。車があるのに、わざわざサイドカーで迎えに来た"},{n:"chaba",f:"flustered",l:"casual",t:"最初に乗せるのは、いつもどおり"},{n:"chaba",f:"happy",l:"casual",t:"…もう一日、いられる？ …なに。前と同じこと聞いただけ"}],
  conf:()=>[{n:"nar",t:"チャバーが扉を三回ノックした。そのままずっと立っているので、あなたから開けた"},{n:"chaba",f:"flustered",l:"casual",t:"マネージャー"},{n:"nar",t:"風がひとつ、通り過ぎた"},{n:"chaba",f:"flustered",l:"casual",t:"…好き。それだけ。長く話せない"}],
  yes:()=>"…うん（あなたの手をぎゅっと握って、それから普通に部屋へ帰っていった）",no:"…いい。柵はまだ一緒に直せる",bye:"…分かった。もう言わなくていい"}};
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
 MB=(t,img)=>({n:"npc",who:"メイベル",img:img||"mabelle",t}),MN=(t,img)=>({n:"npc",who:"ミニー",img:img||"minnie",t}),
 MT=(t,img)=>({n:"npc",who:"ミント",img:img||"mint",t}),EX=t=>({n:"npc",who:"音楽事務所の役員",t}),bo=n=>G2=>add(G2,"alicia","bond",n);
RG_ARC.alicia=[
 {gap:0,need:(G,f)=>rgHSeen(G,"alicia",40)&&(f.bond||0)>=45,steps:G=>[
  NR("夜遅く、アリシアがジムの前のベンチに一人で座っていた。膝の上のスマホは伏せたまま",{bg:"night"}),
  AL("sad","音楽事務所からメールです。ソロアルバム。ジャケットに大きく ALICIA って"),
  AL("sad","Sportygal のクレジットは二曲だけ。featuring の文字は、プロデューサーの名前より小さいです",{choice:[
   {t:"「アリシアは、どうしたいの？」",fx:bo(5),then:[AL("flustered","子どもみたいに、全部欲しいです。戦いたい、歌いたい、それにメイベルとミニーの名前も覚えてもらいたい …Too much?")]},
   {t:"「二人にはもう話した？」",fx:bo(4),then:[AL("sad","まだです。話したら、メイベルは笑って『行きなよ』って言います …そしたら、本当の気持ちは一生分かりません")]},
   {t:"黙って隣に座っている",fx:bo(4),then:[NR("十分後、アリシアの頭があなたの肩にもたれてきた。スマホは伏せたまま"),AL("happy","聞かないでくれて、ありがとう。今夜はまだ、答えがありません")]}]})]},
 {gap:2,need:()=>true,steps:G=>[
  NR("スパンブリーのミニコンサート。マネージャーはミントの荷物運びを手伝った。ステージ前には、ボードが三百枚以上",{bg:"backstage"}),
  NR("全部に ALICIA と書いてある。ハートの絵、グローブの絵。ほかの名前は一枚もない"),
  NR("舞台裏では、メイベルが非常階段で一人、お弁当を食べていた。ミニーが水のボトルを持って通りかかる"),
  MN("うちらは顔のいいダンサーなんだよ、メイベル。ダンサーにボードはいらないでしょ。はは","minnie_smirk"),
  MB("はは… そうだね"),
  NR("楽屋の扉が少し開いていた。アリシアは全部聞いていた",{choice:[
   {t:"メイベルの隣でお弁当を食べる",fx:bo(4),then:[MB("ジムのマネージャーさんが、どうして非常階段に？ …すねてないですよ。代表で走ってた頃も、私の名前を持ってる人なんていなかったし。慣れてます"),NR("笑って言ったけれど、お弁当はほとんど残っていた")]},
   {t:"ミニーに会いに行く",fx:bo(4),then:[MN("冗談だってば …でも、いつか私の名前のボードが一枚でもあったら、もらって帰る。代表ユニフォームの横に飾るんだ")]}]}),
  AL("sad","…ボードが三百枚。数えたら、名前は一つでした")]},
 {gap:2,need:()=>true,steps:G=>[
  NR("マネージャーはメイベルとミニーをジムに二日間招いた。事務所もスポンサーもなし。あるのはアリシアのスマホのカメラだけ",{bg:"camp_day"}),
  NR("一日目の朝。メイベルが自転車で先頭に立ち、選手たちと田んぼを一周。最初の坂で、誰もついていけなくなった"),
  NR("午後は、ミニーがカティの教室の子どもたちにバスケのシュートを教えた。ジムの柱に打ちつけたゴールで。いちばん小さい子が初めて決めて、リングのまわりを走り回った"),
  {n:"kati",f:"happy",l:"casual",t:"子どもたちが、ミニーさんに毎週土曜来てほしいって言ってます！"},
  AL("happy","私は二日ともカメラの後ろ。一秒も映ってません …どっちの動画から載せましょう",{choice:[
   {t:"「メイベルが先頭を走る動画」",fx:bo(4),then:[NR("その夜、動画が流れた。最初のコメントは『この坂の上り方…代表は惜しい人を逃したね』"),MB("私が代表だったこと、覚えてる人がいた… アリシアは全然映ってないのに","mabelle_excited")]},
   {t:"「ミニーが子どもに教える動画」",fx:bo(4),then:[NR("その夜、動画が流れた。『ミニー先生』という言葉つきで、どんどん広まった"),MN("ミニー先生！誰がつけたの …これ、SNSの名前にしていい？","minnie_smirk")]}]}),
  AL("flustered","再生数は私の動画の半分。でもコメントに、私の名前は一つもありません …Best numbers ever.")]},
 {gap:2,need:()=>true,steps:G=>[
  NR("夜中の二時。ジムのリングには、まだ灯りがついていた。三人がマットの上で新曲のダンスを練習している",{bg:"gym_night"}),
  MN("ここ、くるっと回って左にスライド。アリシアがパンチよけるときと同じだね"),
  AL("happy","ムエタイのフットワークです。歩幅は短く、体重はつま先。絶対転びません"),
  NR("ミントが、おかゆの鍋とお椀を四つ持って上がってきた。みんなでリングの端に座って食べた"),
  AL("sad","あの年、私たち三人は同じ年に代表から外れました。メイベルは膝のケガ、ミニーは名簿から落とされて。二人に電話して、グループをやろうって誘ったのは私です"),
  AL("sad","『代表ユニフォームの頃みたいに、また名前を覚えてもらえるよ』って言いました …三年たって、覚えてもらえたのは一人だけ"),
  MB("もう、誘ってくれなかったら、今ごろ私、実家で中古の自転車売ってるよ。ステージなんて一度も立ってない"),
  MN("私だって、有名になりたくて来たんじゃないよ。アリシアが、こんな夜中の二時に電話してきたから来たの"),
  NR("アリシアは、おかゆのお椀に顔を伏せた",{choice:[
   {t:"「もう事務所に返事できるね」",fx:bo(5),then:[AL("happy","…はい、できます。明日、ミントと一緒に行ってきます")]},
   {t:"おかゆのお椀で乾杯する",fx:bo(4),then:[NR("四つのお椀がリングの真ん中でぶつかった。ミントは膝におかゆをこぼした"),AL("happy","Cheers. …明日、事務所に返事をしに行きましょう")]}]})]},
 {gap:1,need:()=>true,steps:G=>[
  NR("音楽事務所の会議室。アリシアは役員の向かいに座り、隣ではミントがファイルをぎゅっと抱えている",{bg:"hall"}),
  EX("ソロアルバムなら、確実に売れます。三人組が売れるのは、あなたがいるからです。数字の話をしているだけですよ"),
  AL("sad","ソロはやりません。それに次の仕事からは、ポスターに三人の名前を同じ大きさで載せてください"),
  EX("それで、チケットが売れなかったら？"),
  MT("わ、私が、会場を押さえてあります。ロッブリーのひまわり畑でのコンサートです。花が満開の時期に、三人の名前は同じ大きさで。一回だけ、試させてください","mint_flustered"),
  EX("一回です。数字が届かなければ、ソロアルバムの話に戻りますよ"),
  NR("部屋を出ると、ミントはエレベーターの前でしゃがみ込んだ。手がまだ震えている"),
  MT("会場、昨日のうちに押さえちゃったんです。まだ誰にも聞いてないのに…","mint_flustered"),
  AL("happy","Mint, you're the best manager. …マネージャー、コンサートの日は最前列に来てくださいね")]},
 {gap:2,need:()=>true,steps:G=>[
  NR("ロッブリーのひまわり畑で、Sportygalのコンサート。入口のポスターには、三人の名前が同じ大きさで並んでいる",{bg:"sunflower_stage"}),
  NR("席は四分の三ほど埋まった。後ろのほうはまだ何列も空いている。事務所の役員がステージの横に立って見ている。笑っていない"),
  AL("happy","一曲目は、私から行かせてください！"),
  NR("最後の曲。照明が落ちた。いちばん多いのは、やっぱりアリシアのボード。でも、MABELLE と MINNIE のボードも畑じゅうに散らばっている。手書きのものもある"),
  MN("誰、私の名前間違えたの。MINIE って、N が一個足りない！ …まだ下ろさないで。もらって帰るから","minnie_smirk"),
  NR("サビを畑じゅうが一緒に歌って、アリシアはマイクを下ろした"),
  MB("アリシア、また泣いてる。今年二回目","mabelle_excited"),
  AL("flustered","泣いてません。名前を数えてるんです …そろいました"),
  NR("舞台裏で、役員がチケットの売り上げ表を渡した。目標には届いていない"),
  EX("数字、届きませんでしたね"),
  AL("happy","はい。じゃあ来年は、自分たちで売ります。三人で"),
  NR("役員は紙を鞄にしまって出ていった。でも、床に落ちた MINIE のボードの前で、しばらく足を止めていた",{choice:[
   {t:"「来年も最前列に座るよ」",fx:bo(5),then:[AL("happy","約束ですよ。最前列の真ん中で、三人の名前のボードを持ってください")]},
   {t:"「どのボードがいちばん好き？」",fx:bo(4),then:[AL("flustered","MINIE です。書いた人、すごく一生懸命で …間違ってるけど一生懸命。私たちみたいです")]}]})]}];}
/* ---- ใบบัว ---- */
RG_HANG2.baibua=[
 [{n:"nar",t:"日曜の午後。バイブアは近所のおじさんの竹いかだを借りて、ピン川の船着き場で待っていた。手には竿"},
  {n:"baibua",f:"happy",l:"casual",t:"うちには蓮池はあるけど、川はないんです… 一度、いかだをこいでみたくて。マネージャーさんは座ってるだけでいいですよ"},
  {n:"nar",t:"いかだが半回転した。バイブアは笑いすぎて、竿を落としそうになった",choice:[
   {t:"反対側からこぐのを手伝う",b:5,then:[{n:"baibua",f:"flustered",l:"casual",t:"リズムが合いました… まっすぐ進んでます。二人でミット打ちしてるときみたい"}]},
   {t:"川の曲がり角まで、座って見ている",b:4,then:[{n:"baibua",f:"happy",l:"casual",t:"曲がり角まで来ました！私、できた… マネージャーさんも、拍手してください"}]}]}],
 [{n:"nar",t:"朝五時から、台所がいい匂いだ。バイブアとカティが、山ほどのバナナの葉でカノムジョークを包んでいる"},
  {n:"kati",f:"happy",l:"casual",t:"バイブアが包むと、どれも私のよりきれいなんです！マネージャーさんも手伝ってください！"},
  {n:"baibua",f:"happy",l:"casual",t:"葉をこうやって折って、上をそっと押さえます… 破れても平気ですよ",choice:[
   {t:"二人を笑わせるため、いちばん曲がったのを包む",b:4,then:[{n:"kati",f:"happy",l:"casual",t:"あはは、これはマネージャーさんの。私が自分で食べます！"},{n:"baibua",f:"flustered",l:"casual",t:"…それ、私がもらってもいいですか"}]},
   {t:"教わったとおり、一つずつ丁寧に包む",b:5,then:[{n:"baibua",f:"happy",l:"casual",t:"カティのよりきれいです… カティには内緒ですよ"}]}]}]];
RG_AGAIN.baibua=[
 [{n:"nar",t:"夕方、バイブアが熱いお茶を二杯いれた。座って、チェンマイの街に灯りが一つずつともるのを眺める"},{n:"baibua",f:"happy",l:"casual",t:"ここ、静かでいいですね… 一緒に座ってるだけで、十分です"}],
 [{n:"nar",t:"練習のあと、バイブアが肩のツボを一つずつ押してくれた。お母さんに教わったとおりに"},{n:"baibua",f:"flustered",l:"casual",t:"マネージャーさんの肩、チーク材みたいに硬いです… また働きすぎですね"}],
 [{n:"nar",t:"バイブアが、家から持ってきた土のかめの蓮に水をやっている。今日、最初のつぼみがついた"},{n:"baibua",f:"happy",l:"casual",t:"ここが気に入ったみたいです… 私と同じで"}]];
RG_HEART.baibua={
 40:G=>[{n:"nar",t:"休みの日。バイブアのお母さんがスパからビデオ通話をかけてきた。うしろで人工の滝の音がしている"},
  {n:"npc",who:"バイブアの母",t:((G.region.side||{}).north||{}).won?"スパはね、毎日お客さんが増えてるのよ。ジンロンのニュースから、ジムのみんなで守ったスパを見たいって、みんな来てくれるの":"こっちは大丈夫。お父さんも、もっと遠くまで歩けるようになったの。家の心配はしなくていいのよ"},
  {n:"nar",t:"通話が終わって、バイブアはしばらく黙っていた"},
  {n:"baibua",f:"sad",l:"casual",t:"ここに引っ越してきて… ときどき夜に、怖くなるんです。私、家を捨ててきたんじゃないかって。父も、母も、蓮池も",choice:[
   {t:"「捨ててないよ。毎試合、家の名前と一緒に戦ってる」",fx:G2=>add(G2,"baibua","bond",4),then:[{n:"baibua",f:"happy",l:"casual",t:"…家の名前と一緒に。はい。リングに上がるたび、そう思うことにします"}]},
   {t:"「次の休み、一緒に家へ帰ろう」",fx:G2=>add(G2,"baibua","bond",5),then:[{n:"baibua",f:"flustered",l:"casual",t:"一緒に… 母、きっと大鍋でゲーンハンレーを作りますよ"}]}]}],
 55:G=>[{n:"nar",t:"土曜の朝。中年の男性が、ゆっくりとジムの門を入ってきた。杖はない。バイブアは、手にバンテージを巻いたまま駆け寄った"},
  {n:"npc",who:"バイブアの父",t:"膝がよくなったから、一度この目で娘の練習を見たくてね"},
  {n:"nar",t:"バイブアは午前中ずっと、カティとミット打ちをしていた。お父さんはリングの横に座り、何も言わずに見ていた"},
  {n:"npc",who:"バイブアの父",t:"娘の試合は、最初の一戦からこの手帳に書いてきました。最後のページが、まだ白いんです… 次は、あなたが書くべきだと思いましてね"},
  {n:"baibua",f:"flustered",l:"casual",t:"お父さん！ …マネージャーさん、断ってもいいですからね",choice:[
   {t:"両手で手帳を受け取る",fx:G2=>add(G2,"baibua","bond",5),then:[{n:"npc",who:"バイブアの父",t:"よかった。娘をよろしくお願いします"},{n:"baibua",f:"sad",l:"casual",t:"…父が、私を誰かに頼むなんて、初めてです"}]},
   {t:"「バイブアと二人で書きます」",fx:G2=>add(G2,"baibua","bond",4),then:[{n:"npc",who:"バイブアの父",img:"baibua_dad_smile",t:"はは、いいね。そのほうがいい"},{n:"baibua",f:"happy",l:"casual",t:"一緒に… 次のページには、シリチャイジムって、大きく書きたいです"}]}]}],
 70:G=>[{n:"nar",t:"夜遅く、バイブアの部屋から小さな機織りの音がする。先月、おばあちゃんから機を借りてきたのだ"},
  {n:"baibua",f:"flustered",l:"casual",t:"おばあちゃんはタイ・ルー族なんです。誰かのために織った布は… その人を必ず家まで連れて帰るって、言ってました"},
  {n:"nar",t:"ひじまでもない小さな布。真ん中に桃色の蓮。赤い糸が一本だけ、端から端まで通っている"},
  {n:"baibua",f:"flustered",l:"casual",t:"この赤い糸は、ジムへ帰る道です… これは、マネージャーさんの。三か所間違えたけど、織り直しませんでした。私の跡を残したくて",choice:[
   {t:"その場で手首に結ぶ",fx:G2=>add(G2,"baibua","bond",5),then:[{n:"baibua",f:"happy",l:"casual",t:"…しっかり結んでる。引き出しにしまわれるかと思ってました"}]},
   {t:"「間違えたところが、いちばん好きだよ」",fx:G2=>add(G2,"baibua","bond",5),then:[{n:"baibua",f:"flustered",l:"casual",t:"そんなこと言われたら… 私、毎回間違えて織りますよ"}]}]}]};
RG_LOVE2.baibua={
 2:G=>{const A=G.player.gender==="f"?"お姉さん":"お兄さん";return [{n:"nar",t:"ジムの長い食卓で夕ご飯。バイブアが初めて、みんなの前でマネージャーの隣に座った"},
  {n:"baibua",f:"flustered",l:"casual",t:`${A}、スープをよそってもらえますか`},{n:"nar",t:"食卓が静まり返った。それから、カティが最初に大笑いした"},
  {n:"kati",f:"happy",l:"casual",t:"バイブアが呼んだ！みんなの前で呼びましたよ！"},
  {n:"baibua",f:"flustered",l:"casual",t:"…だって、もう恋人なんですから。いつまでこっそり呼べばいいんですか",choice:[
   {t:"お椀いっぱいにスープをよそう",fx:G2=>add(G2,"baibua","bond",4),then:[{n:"baibua",f:"happy",l:"casual",t:"多すぎです… でも、全部食べます"}]},
   {t:`みんなの前で「ブア」と呼び返す`,fx:G2=>add(G2,"baibua","bond",5),then:[{n:"baibua",f:"flustered",l:"casual",t:"…ブア。はい。これからも、そう呼んでくださいね"}]}]}];},
 8:G=>[{n:"nar",t:"イーペンの夜。ジムの裏のピン川のほとりで、バイブアは少し震える手で灯籠に火をつけた"},
  {n:"baibua",f:"happy",l:"casual",t:"毎年、勝てますようにってお願いしてました。今年は、ムエタイのことは何もお願いしません"},
  {n:"nar",t:"二つの灯籠が一緒に昇っていく。風が同じほうへ運んで、やがて見えなくなった"},
  {n:"baibua",f:"flustered",l:"casual",t:"…毎年こうやって、一緒に灯籠を上げられますようにって。マネージャーさんは、何をお願いしましたか",choice:[
   {t:"「まったく同じこと」",fx:G2=>add(G2,"baibua","bond",5),then:[{n:"baibua",f:"happy",l:"casual",t:"じゃあ、二つの灯籠が同じことをお願いしてるんですね… きっと叶います"}]},
   {t:"「秘密。言えない」",fx:G2=>add(G2,"baibua","bond",3),then:[{n:"baibua",f:"pout",l:"casual",t:"ずるい… 私は言ったのに"}]}]}],
 16:G=>[{n:"nar",bg:"home_baibua",t:"バイブアのお母さんに、家の夕ご飯へ招かれた。蓮池のそばの長い木の食卓に、思いつく限りの北部料理が並んでいる"},
  {n:"npc",who:"バイブアの父",t:"ムエタイのことは、もう聞きません。娘はもう、若い頃の私より強いですから …一つだけ聞かせてください。娘を、大事にしてくれますか"},
  {n:"baibua",f:"flustered",l:"casual",t:"お父さん！お客さんの前で、なんてこと聞くの！",choice:[
   {t:"「お互いに、です。ずっと支えてもらってます」",fx:G2=>add(G2,"baibua","bond",5),then:[{n:"npc",who:"バイブアの父",img:"baibua_dad_smile",t:"…いい答えだ。さあ、ご飯の続きにしましょう"},{n:"baibua",f:"happy",l:"casual",t:"父が笑いました… めったに人に笑わないのに"}]},
   {t:"「本人がそう望む限り」",fx:G2=>add(G2,"baibua","bond",4),then:[{n:"npc",who:"バイブアの父",img:"baibua_dad_smile",t:"それでいい。だが、きっと長くなりますよ。うちの娘のことは、よく知ってますから"}]}]},
  {n:"baibua",f:"happy",l:"casual",t:"うちには、いつでもマネージャーさんの席がありますからね… ジムに私の席があるのと同じで"}]};
/* ---- ทับทิม ---- */
RG_HANG2.tabtim=[
 [{n:"nar",t:"タプティムが、古い木のピンを抱えてジムの前に座った。弦が一本切れているけど、残りの二本で十分だという"},
  {n:"tabtim",f:"happy",l:"casual",t:"お父さんはね、ムエタイより先にピンを教えてくれたの。いい戦い方にはリズムがいるんだって。マネージャーさんも弾いてみる？"},
  {n:"nar",t:"あなたのピンは、しっぽを踏まれた猫みたいな音がした。タプティムは体を折って笑った",choice:[
   {t:"手を取って、一音ずつ教えてもらう",b:5,then:[{n:"tabtim",f:"flustered",l:"casual",t:"…手を取るのはいいけど、あたしの顔が赤くなっても笑わないでよ"}]},
   {t:"でたらめに弾いて、彼女に踊ってもらう",b:4,then:[{n:"tabtim",f:"happy",l:"casual",t:"すっごく楽しい！この曲の名前は「マネージャーさん、最初から最後まで間違い」。配信で流すからね！"}]}]}],
 [{n:"nar",t:"タプティムが部屋の前にカメラを立てた。机には、お母さんの絣の絹が山積みだ"},
  {n:"tabtim",f:"happy",l:"casual",t:"今日は、お母さんの絹を売る配信だよ！マネージャーさん、モデルやって。背が高い人が着ると、布がきれいに見えるの"},
  {n:"nar",t:"視聴者は、彼女のムエタイ配信より速く増えた。コメントは「配信のあの人は誰？」ばかり",choice:[
   {t:"全力でポーズを決める",b:4,then:[{n:"tabtim",f:"happy",l:"casual",t:"完売！お母さんから電話だよ。あのモデルさん、いくらで来てくれるのって。あはは"}]},
   {t:"代わりに彼女に着てもらう",b:5,then:[{n:"tabtim",f:"flustered",l:"casual",t:"…タプティムが着たほうがきれいだって、マネージャーさんが言った。あたし、はっきり聞いたからね。見てる人も"}]}]}]];
RG_AGAIN.tabtim=[
 [{n:"nar",t:"タプティムが焼き鳥ともち米を二包み買ってきた。練習リングの端に座って食べる"},{n:"tabtim",f:"happy",l:"casual",t:"好きな人と食べるご飯は、もっとおいしいね …ジムの仲間って意味だよ！"}],
 [{n:"nar",t:"タプティムがモーラムの動画を次々に見せてくれる。動画の中の人より大きな声で笑いながら"},{n:"tabtim",f:"happy",l:"casual",t:"もう一本！ほんとに最後の一本だから …最後の三本"}],
 [{n:"nar",t:"タプティムが、末っ子の算数の宿題をビデオ通話で見てあげている。それから、こっちを向いて助けを求めた"},{n:"tabtim",f:"flustered",l:"casual",t:"蹴りは得意だけど、分数は苦手なの。助けて"}]];
RG_HEART.tabtim={
 40:G=>[{n:"nar",t:"タプティムのスマホに、ペット兄ちゃんからメッセージ。自分の最新の試合の動画だった"},
  {n:"tabtim",f:"surprised",l:"casual",t:"ペット兄ちゃんが「第二ラウンド、俺の左、どこが空いてる？見てくれ」って …ペット兄ちゃんが、あたしに見てって頼んだ！こんなの初めて"},
  {n:"tabtim",f:"flustered",l:"casual",t:"マネージャーさん、何て返そう。正直に言ったら、ペット兄ちゃん怒るかな",choice:[
   {t:"「正直に言いなよ。腕を信じてるから聞いたんだよ」",fx:G2=>add(G2,"tabtim","bond",5),then:[{n:"nar",t:"タプティムは画面三つ分も打って、一文字も消さずに送信した"},{n:"tabtim",f:"happy",l:"casual",t:"ペット兄ちゃんの返事、一言だけ。「ああ、確かに」 …あはは、一言だけど、スクショして一生取っとく"}]},
   {t:"「一緒に見よう。文章まとめるの手伝うよ」",fx:G2=>add(G2,"tabtim","bond",4),then:[{n:"tabtim",f:"happy",l:"casual",t:"マネージャーさん、あたしよりずっと丁寧だね。これならペット兄ちゃんも怒らないよ …でも、最後の一言はあたしが入れる。「お兄ちゃん、パンチより蹴りのほうが正確だよ」"}]}]}],
 55:G=>[{n:"nar",t:"夜中の一時。タプティムの電話が鳴りやまない。画面の名前は「ニン兄ちゃん」"},
  {n:"tabtim",f:"sad",l:"casual",t:"ニン兄ちゃん、酔っぱらってる… ナーガリーグの練習では、誰も名前で呼ばないんだって。番号で呼ばれるの。練習場は手術室みたいに寒いって"},
  {n:"tabtim",f:"sad",l:"casual",t:"ニン兄ちゃんが「親父には言うな」って …ずっとあたしをばかにしてきた人が、夜中の一時に、あたしに電話してきた",choice:[
   {t:"「うちのジムはいつでも部屋が空いてるって伝えて」",fx:G2=>{add(G2,"tabtim","bond",5);G2.region.nilDoor=1;},then:[{n:"tabtim",f:"flustered",l:"casual",t:"…送ったよ。ニン兄ちゃん、読んだけど返事なし。でもブロックもされてない。それがニン兄ちゃんの返事だと思う"}]},
   {t:"電話が終わるまで隣に座っている",fx:G2=>add(G2,"tabtim","bond",4),then:[{n:"tabtim",f:"sad",l:"casual",t:"何も聞かないでくれて、ありがとう… 今夜はチャンピオンじゃなくていい。ただの妹でいたい"}]}]}],
 70:G=>[{n:"nar",t:"コラートからジムに小包が届いた。中には絹の布が一枚。小さな茶トラの猫が、端から端まで並んでいる"},
  {n:"tabtim",f:"flustered",l:"casual",t:"お母さんがマネージャーさんに「茶トラ」の柄を織ってくれた！ …あたしが頼んだんじゃないよ。お母さんが勝手に！"},
  {n:"tabtim",f:"happy",l:"casual",t:"仲のいい人があたしを茶トラって呼ぶ理由、知ってる？ …小さい頃、茶トラの猫を飼っててね。ちっちゃいのに、路地じゅうの犬を追い回してた。お父さんが、おまえにそっくりだって"},
  {n:"tabtim",f:"flustered",l:"casual",t:"あたしを茶トラって呼んでいいのは、家族だけ… でも、マネージャーさんが呼びたいなら、いいよ",choice:[
   {t:"すぐに「茶トラ」と呼ぶ",fx:G2=>add(G2,"tabtim","bond",5),then:[{n:"tabtim",f:"flustered",l:"casual",t:"…マネージャーさんの口から聞くと、お父さんに呼ばれるのと全然違うね。もっとドキドキする"}]},
   {t:"その絹をすぐに羽織る",fx:G2=>add(G2,"tabtim","bond",4),then:[{n:"tabtim",f:"happy",l:"casual",t:"すっごく似合う！写真撮ってお母さんに送るね。絶対、村じゅうに自慢するよ"}]}]}]};
RG_LOVE2.tabtim={
 2:G=>[{n:"nar",t:"ジムの毎日の練習配信。タプティムがカメラを奪って、自分で持った"},
  {n:"tabtim",f:"happy",l:"casual",t:"ファンのみんな！タプティムからお知らせがあります… 恋人ができました！うしろでサンドバッグ押さえてる、あの人だよ！"},
  {n:"nar",t:"コメントが流れすぎてアプリが固まった。ジムの女の子たちが一斉にこっちを見た",choice:[
   {t:"カメラに手を振る",fx:G2=>add(G2,"tabtim","bond",5),then:[{n:"tabtim",f:"happy",l:"casual",t:"見た！？あたしの恋人、あたしと同じで度胸あるでしょ！"}]},
   {t:"サンドバッグで顔を隠す",fx:G2=>add(G2,"tabtim","bond",3),then:[{n:"tabtim",f:"pout",l:"casual",t:"何照れてるの！ …分かった分かった、先に聞かなくてごめん。でも後悔はしてないよ"}]}]}],
 8:G=>[{n:"nar",bg:"home_tabtim",t:"タプティムの村のロケット祭り。朝五時から、長距離バスに乗せられて来た"},
  {n:"tabtim",f:"happy",l:"casual",t:"今年は、あたしとマネージャーさんで同じロケットに火をつけるよ！お父さんが、二人のために作ってくれたの！"},
  {n:"nar",t:"ロケットはまっすぐ昇って、雲の中へ消えた。田んぼじゅうに歓声が響く"},
  {n:"tabtim",f:"flustered",l:"casual",t:"こんなにまっすぐ昇ると、いい雨が降って、お米がよく実るんだって …それから、一緒に火をつけた二人は、ずっと一緒にいられるの。あたしが作った話じゃないからね！",choice:[
   {t:"「じゃあ、来年もまた一緒にやろう」",fx:G2=>add(G2,"tabtim","bond",5),then:[{n:"tabtim",f:"happy",l:"casual",t:"約束だよ！お父さんに、もっと大きいの作ってもらうから！"}]},
   {t:"「絶対、自分で作った話だ」とからかう",fx:G2=>add(G2,"tabtim","bond",3),then:[{n:"tabtim",f:"pout",l:"casual",t:"…分かったよ、半分は作った。でも、本当になってほしいほうの半分は、本物だから"}]}]}],
 16:G=>[{n:"nar",bg:"home_tabtim",t:"ソンクラーンに、ピマーイの実家へ。マンゴーの木の下で、家族みんなが車座でご飯を食べている。上座にはタプティムのお父さん"},
  {n:"npc",who:"タプティムの父",t:"うちの娘は蹴りが強いぞ。昔、兄貴を蹴って泣かせたこともある。気をつけなよ"},
  {n:"tabtim",f:"flustered",l:"casual",t:"お父さん！あのとき、あたし八歳だよ！",choice:[
   {t:"「ずっと気をつけてます。でも、喜んで蹴られます」",fx:G2=>add(G2,"tabtim","bond",4),then:[{n:"npc",who:"タプティムの父",img:"tabtim_dad_laugh",t:"はっはっは！いいね、いいね。さあ、食べよう"}]},
   {t:"「あの蹴りのおかげで、ジムはトロフィーを取れました」",fx:G2=>add(G2,"tabtim","bond",5),then:[{n:"npc",who:"タプティムの父",t:"…ああ。配信、全部見てるよ。パンチは届かんが、蹴りは大したもんだ"},{n:"tabtim",f:"sad",l:"casual",t:"お父さん、全部見てたの… 一回も言ってくれなかったじゃん"}]}]},
  {n:"tabtim",f:"happy",l:"casual",t:"うちに来てくれて、ありがとね… この家、一日中うるさいから。マネージャーさんも、今のうちに慣れてね"}]};
/* ---- อลิเซีย ---- */
RG_HANG2.alicia=[
 [{n:"nar",t:"休みの日。メイベルとミニーが、バスケットボール一つと自転車一台でジムに現れた"},
  {n:"npc",who:"ミニー",t:"Sportygal が友だちの新しい家に遊びに来ました！マネージャーさん、二対二でバスケしませんか。私とメイベル組、対、マネージャーさんとアリシア組！"},
  {n:"alicia",f:"flustered",l:"casual",t:"Don't. ミニーはもう三人、頭の上からダンクしてます …でも、あなたが出るなら、誰にもダンクさせません",choice:[
   {t:"力尽きるまでプレーする",b:5,then:[{n:"nar",t:"二十対四で負けた。その四点は全部アリシア。決めるたびに、振り返ってハイタッチしてきた"},{n:"npc",who:"メイベル",t:"アリシアが誰かとハイタッチするの、初めて見た～"}]},
   {t:"審判になって、こっそりアリシアに味方する",b:4,then:[{n:"npc",who:"ミニー",t:"どこがファウル！？えこひいきじゃん！"},{n:"alicia",f:"happy",l:"casual",t:"Referee's call is final. ですよね、マネージャー"}]}]}],
 [{n:"nar",t:"台所から焦げた匂いがする。フライパンを持つアリシアと、頭を抱えるデーンおばさん"},
  {n:"alicia",f:"pout",l:"casual",t:"カオソーイって、ラップより難しい… 一度、自分で作って食べさせたかったんです。デリバリーじゃなくて"},
  {n:"nar",t:"一杯目のカオソーイは、水を半分足すほどしょっぱかった",choice:[
   {t:"最後まで食べきる",b:5,then:[{n:"alicia",f:"flustered",l:"casual",t:"…本当に全部食べたんですか。Liar. でも、今まで会った中で、いちばんかわいい liar です"}]},
   {t:"二杯目を一緒に作る",b:4,then:[{n:"alicia",f:"happy",l:"casual",t:"二杯目、すごくおいしくなった。デーンおばさんもうなずいてる！ …塩の代わりに砂糖を入れましたよね。見てましたよ"}]}]}]];
RG_AGAIN.alicia=[
 [{n:"nar",t:"ファンミーティングの前、アリシアが服を二着差し出して、選んでと言った"},{n:"alicia",f:"flustered",l:"casual",t:"意見が聞きたいわけじゃありません。ただ… どっちですか"}],
 [{n:"nar",t:"アリシアが座ってコメントを読んでいる。最近は、重いパンチについての質問ばかりだ"},{n:"alicia",f:"happy",l:"casual",t:"顔じゃなくて、ムエタイのことを聞いてくれてます …この日を、ずっと待ってました"}],
 [{n:"nar",t:"アリシアは一時間ずっとサンドバッグを打っていた。スマホは遠くに伏せてある"},{n:"alicia",f:"happy",l:"casual",t:"この一時間、見てたのはあなただけ。That's enough."}]];
RG_HEART.alicia={
 40:G=>[{n:"nar",t:"アリシアがタブレットを机に放った。画面には、Sportygalのコンサートツアーの日程。十二都市だ"},
  {n:"alicia",f:"sad",l:"casual",t:"事務所が、三か月のツアーに出てほしいって。ちょうど試合のシーズンです …行ったら試合に出られない。行かなかったら、メイベルとミニーもツアーできない"},
  {n:"alicia",f:"sad",l:"casual",t:"どっちも私の夢なんです。嫌々やる仕事じゃない… なんで選ばなきゃいけないんですか",choice:[
   {t:"「ツアーを短くしてもらって、合間に試合を組もう」",fx:G2=>add(G2,"alicia","bond",5),then:[{n:"alicia",f:"happy",l:"casual",t:"…二か月、六都市。途中の会場で試合。今すぐ事務所に電話します。You're a genius. 調子に乗らないで"}]},
   {t:"「一人で決める前に、メイベルとミニーに聞いてみなよ」",fx:G2=>add(G2,"alicia","bond",4),then:[{n:"nar",t:"十分後、Sportygalのグループに、同時に二つのメッセージが届いた。「試合に行きなよ。待ってる」"},{n:"alicia",f:"sad",l:"casual",t:"…二人は待っててくれる。だから、あんまり長くは待たせません"}]}]}],
 55:G=>[{n:"nar",t:"夜遅くの映像分析室。アリシアとリンは部屋の端と端に座って、もう三十分も言い合っている"},
  {n:"rin",f:"happy",l:"casual",t:"データでは、この相手は二歩下がったあと左を出します。七十三パーセントです"},
  {n:"alicia",f:"pout",l:"casual",t:"目で見れば、読まれたと気づいた瞬間に作戦を変える人だって分かります。人は数字じゃないですよ、Rin"},
  {n:"nar",t:"二人が同時にマネージャーを見た",choice:[
   {t:"「両方使おう。リンが作戦を読んで、アリシアが人を読む」",fx:G2=>{add(G2,"alicia","bond",4);add(G2,"rin","bond",3);},then:[{n:"rin",f:"happy",l:"casual",t:"…この答えは、統計的にきわめて有意です"},{n:"alicia",f:"happy",l:"casual",t:"一つのジムにロッブリー出身が二人。次の相手は気の毒ですね。Rin, high five?"}]},
   {t:"「二人でミット打ちして、どっちが相手を読めるか見よう」",fx:G2=>{add(G2,"alicia","bond",5);add(G2,"rin","bond",2);},then:[{n:"nar",t:"三ラウンド後、全部引き分け。二人ともリングの床に座り込んで、息を切らして笑っていた"},{n:"alicia",f:"happy",l:"casual",t:"…思ったより強いですね、Rin。一回しか言いませんよ"}]}]}],
 70:G=>[{n:"nar",t:"夜十時のジムの屋上。アリシアが、弾くところを見たことのないアコースティックギターを抱えていた"},
  {n:"alicia",f:"flustered",l:"casual",t:"今まで歌った曲は、全部事務所が書いたもの… この曲は、自分で書きました。まだ途中です。誰かの前で歌うのも初めて。カメラも配信もなしで"},
  {n:"nar",t:"短い曲だった。声は小さい。サビは、画面を通さずに彼女を見てくれる人のことを歌っていた"},
  {n:"alicia",f:"flustered",l:"casual",t:"…終わりです。何も言わなくていいです。いえ、言ってほしいです。でも、優しくお願いします",choice:[
   {t:"「もう一回聴かせて」",fx:G2=>add(G2,"alicia","bond",5),then:[{n:"alicia",f:"happy",l:"casual",t:"…アンコール？お客さん一人のアンコールでも、歌いますよ。今度は、声、震えませんから"}]},
   {t:"「この曲は出さなくていい。ここにしまっておこう」",fx:G2=>add(G2,"alicia","bond",4),then:[{n:"alicia",f:"happy",l:"casual",t:"この屋上にしまっておく… Deal. 誰にも聴かせないって、初めて自分で決めた曲です"}]}]}]};
RG_LOVE2.alicia={
 2:G=>[{n:"nar",t:"アリシアの新しい投稿に、最初の一時間で百万以上のハートがついた。コーヒーカップが二つ。片方の取っ手を、誰かの手が持っている"},
  {n:"alicia",f:"flustered",l:"casual",t:"顔は載せてませんよ。手だけです …キャプションは \"I choose.\" だけ。あとは勝手に想像してもらいます"},
  {n:"nar",t:"メイベルはハートの絵文字を三十個。ミニーのコメントは「その手、見覚えがあるなあ」",choice:[
   {t:"「この手なら、毎回喜んで出演するよ」",fx:G2=>add(G2,"alicia","bond",5),then:[{n:"alicia",f:"happy",l:"casual",t:"…その言葉、覚えておいてくださいね。毎回請求しますから"}]},
   {t:"「そのコーヒー、消しちゃだめだよ」",fx:G2=>add(G2,"alicia","bond",4),then:[{n:"alicia",f:"pout",l:"casual",t:"消すわけないです。固定もしました。Obviously."}]}]}],
 8:G=>[{n:"nar",t:"バンコクでの Sportygal のコンサート。最後の曲の前に、アリシアが一人で話す時間をもらった"},
  {n:"alicia",f:"flustered",l:"casual",t:"この曲は、セットリストにありません… 私が書きました。チェンマイにいる、ある人に。今日は、舞台裏に立っています"},
  {n:"npc",who:"ミニー",t:"ここにいるよ！この人！"},{n:"npc",who:"メイベル",t:"ミニー！指さなくていい！"},
  {n:"alicia",f:"happy",l:"casual",t:"…指しません。顔も誰にも見えません。コンテンツでもありません。ただ、一万人と一緒に、あなたにも聴いてほしかったんです",choice:[
   {t:"曲が終わるまで、動かずに聴いている",fx:G2=>add(G2,"alicia","bond",5),then:[{n:"alicia",f:"happy",l:"casual",t:"ずっと動かずに聴いてましたね… 一万人いても、本当に一人のために歌いました"}]},
   {t:"ミニーに押しつけられたペンライトを振る",fx:G2=>add(G2,"alicia","bond",4),then:[{n:"alicia",f:"flustered",l:"casual",t:"私の色のペンライトまで …リズムに合わせて振るの、誰が教えたんですか。ミニーですね"}]}]}],
 16:G=>[{n:"nar",bg:"home_alicia",t:"アリシアのお母さんに、バンコクの部屋での夕食へ招かれた。スポンサーが払っている部屋だが、今日の料理は全部お母さんの手作りだ"},
  {n:"npc",who:"アリシアの母",img:"alicia_mom_soft",t:"十年間、画面越しに娘を見てきました。レンズを探さずに笑う顔、今日初めて見ました"},
  {n:"alicia",f:"flustered",l:"casual",t:"Mum! この人の前で、なんでそんなこと言うの",choice:[
   {t:"「ジムでは毎日、こうやって笑ってますよ」",fx:G2=>add(G2,"alicia","bond",5),then:[{n:"npc",who:"アリシアの母",img:"alicia_mom_soft",t:"じゃあ、これからもそのジムに娘を預けますね"},{n:"alicia",f:"sad",l:"casual",t:"…Mum が私を誰かに預けたことなんて、ないのに。事務所にも"}]},
   {t:"「自分で道を選ばせてくれて、ありがとうございます」",fx:G2=>add(G2,"alicia","bond",4),then:[{n:"npc",who:"アリシアの母",t:"私が選ばせたんじゃないの。あの子はずっと自分で選んできた。私は、見ていただけ"}]}]},
  {n:"alicia",f:"happy",l:"casual",t:"…今夜はコンテンツじゃありません。でも、全部覚えておきます。録画しなくても"}]};
/* ---- ชบา ---- */
RG_HANG2.chaba=[
 [{n:"nar",t:"休みの日。チャバーが郊外のダムで小さなヨットを借りた。午後の風が、ちょうどよく吹いている"},
  {n:"chaba",f:"happy",l:"casual",t:"…海じゃない。でも、風は本物。これ持って。言ったら引いて"},
  {n:"nar",t:"船が片側に傾く。チャバーは考えもせず、反対側に体を倒してバランスを取った",choice:[
   {t:"彼女の合図に合わせてロープを引く",b:5,then:[{n:"chaba",f:"happy",l:"casual",t:"…いい。手が落ち着いてる。風は、落ち着いた手が好き"}]},
   {t:"操縦を全部まかせて、座って見ている",b:4,then:[{n:"chaba",f:"flustered",l:"casual",t:"何見てる …船？それとも私"}]}]}],
 [{n:"nar",t:"ジムの台所が、いつもより熱い。チャバーとマリが、ゲーン・タイプラーのペーストを二つの臼でついている"},
  {n:"mali",f:"happy",l:"casual",t:"チャバーさん、マリよりずっと力強いです～ マネージャーさん、味見してくださいね。うちのほうの辛さですよ"},
  {n:"chaba",f:"happy",l:"casual",t:"…辛い。気をつけて",choice:[
   {t:"大きく一口食べる",b:4,then:[{n:"nar",t:"三秒後、声が出なくなった。水を渡すチャバーの口元が、少しだけ動いた"},{n:"mali",f:"happy",l:"casual",t:"チャバーさんが笑った！マリ、見ましたからね！"}]},
   {t:"少しだけ味見して、南部の言葉で「おいしい」と言う",b:5,then:[{n:"chaba",f:"flustered",l:"casual",t:"…南の言葉。誰に教わった"},{n:"mali",f:"happy",l:"casual",t:"マリです～"}]}]}]];
RG_AGAIN.chaba=[
 [{n:"nar",t:"チャバーが黙って座り、ジムじゅうのグローブに一組ずつオイルを塗っている"},{n:"chaba",f:"happy",l:"casual",t:"…これ、マネージャーの。ミットも、塗っとく"}],
 [{n:"nar",t:"いつもの野良猫が、チャバーの部屋の前で待っている。彼女は餌をあげて、隣に座った"},{n:"chaba",f:"happy",l:"casual",t:"…時間、覚えてる。マネージャーと同じ"}],
 [{n:"nar",t:"午後ずっと大雨。チャバーは寮のベランダで雨を見ていた。隣を一人分、空けて"},{n:"chaba",f:"happy",l:"casual",t:"…座って。こういう雨の日は、しゃべらなくていい"}]];
RG_HEART.chaba={
 40:G=>[{n:"nar",t:"チャバーが練習の途中で止まった。スマホを見つめたまま、一分ほど動かない"},
  {n:"nar",t:"プーケットからの動画。お兄さんが両手で松葉づえをつき、車いすから三歩、歩いた"},
  {n:"chaba",f:"sad",l:"casual",t:"…三歩。医者は、一生無理って言ったのに"},
  {n:"nar",t:"涙がこぼれている。でも、チャバーの顔はいつもどおり動かない",choice:[
   {t:"隣に立って、何も言わない",fx:G2=>add(G2,"chaba","bond",5),then:[{n:"chaba",f:"sad",l:"casual",t:"…ありがと。黙ってて"}]},
   {t:"「今すぐお兄さんに電話しなよ」",fx:G2=>add(G2,"chaba","bond",4),then:[{n:"npc",who:"チャバーの兄",img:"chaba_bro_stand",t:"チャバー！見たか、三歩だぞ！来月は、自分で歩いておまえの試合を見に行くからな！"},{n:"chaba",f:"happy",l:"casual",t:"…来て。勝つところ、見せる"}]}]}],
 55:G=>[{n:"nar",t:"チャバーが寮のベランダで、帆のロープを指で少しずつ確かめている。一本、また一本"},
  {n:"chaba",f:"sad",l:"casual",t:rgHSeen(G,"chaba",30)?"…ロープの話をしてから、毎晩、全部見てる。もう一本も、切れないように":"…船が転覆した日。あのロープ、もう古かった。夕方に気づいたけど、誰にも言わなかった。夜に切れて、お兄ちゃんが海に落ちた"},
  {n:"chaba",f:"sad",l:"casual",t:(rgHSeen(G,"chaba",30)?"マネージャーのほかは、誰も知らない ":"誰も知らない ")+"お母さんも、お兄ちゃんも …あの日から、海が怖い。でも、まだヨットに乗ってる。やめたら、負けたみたいだから",choice:[
   {t:"「毎年乗ってるのは、罪があるからじゃない。誰より勇気があるからだよ」",fx:G2=>add(G2,"chaba","bond",5),then:[{n:"chaba",f:"sad",l:"casual",t:"…長い。マネージャーは、いつも長い。でも今日のは、聞ける"}]},
   {t:"切れそうなロープの見分け方を教えてもらう",fx:G2=>add(G2,"chaba","bond",5),then:[{n:"nar",t:"チャバーがあなたの手を取り、ロープを少しずつたどらせた。毛羽立った場所を、一つ残らず指していく"},{n:"chaba",f:"happy",l:"casual",t:"…合ってる。全部。この手、海に出るとき、覚えとく"}]}]}],
 70:G=>[{n:"nar",t:"夜明け前、マネージャーの部屋の扉の下に封筒が差し込まれていた。大きくて、少し傾いた字"},
  {n:"nar",t:"「出さない手紙は十通以上書いた。これは、出す」 …中身は、たった三行"},
  {n:"nar",t:"「ここ、いい / マネージャー、いい / 長く、いたい」",choice:[
   {t:"三行で返事を書いて、扉の下に差し込む",fx:G2=>add(G2,"chaba","bond",5),then:[{n:"nar",t:"その日の昼前、チャバーが両耳を真っ赤にして通りかかった"},{n:"chaba",f:"flustered",l:"casual",t:"…読んだ。三行。同じ。公平"}]},
   {t:"扉をノックして、口で返事する",fx:G2=>add(G2,"chaba","bond",4),then:[{n:"chaba",f:"flustered",l:"casual",t:"…手紙は読むもの。しゃべるものじゃない。戻って書いて …いい。聞いた"}]}]}]};
RG_LOVE2.chaba={
 2:G=>[{n:"nar",t:"ジムの夕ご飯。チャバーがマネージャーの隣に来て座り、食卓の上で、あなたの手に自分の手を重ねた"},
  {n:"mali",f:"surprised",l:"casual",t:"チャバーさん！みんなの前でですか～！"},
  {n:"chaba",f:"happy",l:"casual",t:"…なに。隠してない",choice:[
   {t:"食べ終わるまで、ずっと手を握り返している",fx:G2=>add(G2,"chaba","bond",5),then:[{n:"chaba",f:"flustered",l:"casual",t:"…片手で食べるの、大変。でも、離さない"}]},
   {t:"もう片方の手で、塩たまごを取ってあげる",fx:G2=>add(G2,"chaba","bond",4),then:[{n:"chaba",f:"happy",l:"casual",t:"…チャイヤーの塩卵。知ってるんだ"},{n:"mali",f:"happy",l:"casual",t:"マリが教えました～"}]}]}],
 8:G=>[{n:"nar",t:"連休。チャバーに連れられてプーケットへ。お父さんと一緒に夜のイカ釣り船に乗る。緑の灯りが、海を丸く照らしている"},
  {n:"npc",who:"チャバーの父",t:"娘が誰かを船に乗せたのは初めてだ。あんたが一人目だよ"},
  {n:"chaba",f:"flustered",l:"casual",t:"…お父さん、しゃべりすぎ",choice:[
   {t:"一晩中、網を引くのを手伝う",fx:G2=>add(G2,"chaba","bond",5),then:[{n:"npc",who:"チャバーの父",t:"いい手してるな。来年も来い"},{n:"chaba",f:"happy",l:"casual",t:"…お父さんが誘った。誰も誘わないのに"}]},
   {t:"船尾でチャバーと並んで、ほかの船の灯りを見る",fx:G2=>add(G2,"chaba","bond",4),then:[{n:"chaba",f:"happy",l:"casual",t:"…小さい頃、あの灯りは流れ星だと思ってた。今も、思ってる"}]}]}],
 16:G=>[{n:"nar",bg:"home_chaba",t:"チャイヤーの船引き祭り。チャバーは、マネージャーとマリを連れて故郷へ帰った。お兄さんは午前中ずっと、行列について歩き通した"},
  {n:"npc",who:"チャバーの兄",t:"チャバー、最近よく笑うんだ …妹を笑顔にしてくれて、ありがとう"},
  {n:"chaba",f:"flustered",l:"casual",t:"…笑ってない。日差しが強いだけ",choice:[
   {t:"「最近、毎日日差しが強いね」",fx:G2=>add(G2,"chaba","bond",5),then:[{n:"chaba",f:"happy",l:"casual",t:"…うん、毎日。隣に、立ってる人がいるから"}]},
   {t:"お兄さんを誘って、行列の最後まで一緒に歩く",fx:G2=>add(G2,"chaba","bond",4),then:[{n:"npc",who:"チャバーの兄",img:"chaba_bro_stand",t:"最後まで来たぞ！来年は走るからな！"},{n:"chaba",f:"sad",l:"casual",t:"…見てる。船引き祭りは、毎年。欠かさない"}]}]}]};

/* v1.91.135 (Man): champions in the camp have birthdays like the heroines (Baibua 12 Nov · Tabtim 14 Apr · Alicia 15 Dec — v1.91.276 (Man): her own day, was 1 Jan with Ploy · Chaba 5 Oct) */
const RG_BDAY={
 baibua:{dm:[12,10],bg:"camp",y1:[{n:"nar",t:"バイブアの誕生日は、イーペンの夜と同じ日。ジムのみんなで、船着き場に山ほどの灯籠を用意した"},{n:"baibua",f:"flustered",l:"casual",t:"毎年、父と母と三人で灯籠を上げてたんです… 今年はジムのみんなと。今までで、いちばん明るいです"}],
  y2:[{n:"nar",t:"またイーペンの季節。カティが、灯籠全部にこっそりバイブアの名前を書いていた"},{n:"baibua",f:"happy",l:"casual",t:"私の名前が、空いっぱいに飛んでいきます… 恥ずかしくて倒れそう"}],
  gift:"…私にですか。あのティーンチョックの布の隣に、大事に置いておきます",party:"シリチャイジムが、二十の灯籠を一斉に上げた。バイブアは船着き場の真ん中で、最後の一つが見えなくなるまで笑っていた",wish:"ありがとうございます… マネージャーさんにおめでとうって言ってもらえただけで、十分です"},
 tabtim:{dm:[14,3],bg:"camp",y1:[{n:"nar",t:"タプティムの誕生日はソンクラーンで、カティの誕生日の次の日。だからジムは二日続けてずぶぬれだ"},{n:"tabtim",f:"happy",l:"casual",t:"あたしの誕生日は、カティのより楽しくしなきゃ！モーラムかけて！踊らない人には水かけるよ！"}],
  y2:[{n:"nar",t:"またソンクラーンの季節。タプティムのきょうだいたちが、長距離バスでお姉ちゃんの誕生日を驚かせに来た"},{n:"tabtim",f:"sad",l:"casual",t:"みんな来たの… 誰が来ていいって言ったの！うう、泣いてないから。ソンクラーンの水が目に入っただけ"}],
  gift:"ほんとにあたしの！？すっごくうれしい！毎日使うからね！",party:"モーラムは夜中の二時まで鳴り響いた。タプティムは踊りながら、ジムのみんなを一人ずつ引っぱり出した",wish:"これで十分だよ… マネージャーさんがあたしの誕生日を覚えててくれて、うれしい"},
 alicia:{dm:[15,11],bg:"camp",y1:[{n:"nar",t:"12月15日、アリシアの誕生日。ロッブリーのひまわり畑が満開の頃だ。朝から、ファンの荷物が三箱届いた。どの箱にも、ひまわりが入っている"},{n:"alicia",f:"flustered",l:"casual",t:"今年は誕生日配信はしません …ジムのみんなとお祝いしたいんです。それだけです。そんな顔しないでください"},{n:"npc",who:"ミント",img:"mint_flustered",t:"わ、私がジムの前でカメラを止めてます！今日は誰にも撮らせません"}],
  y2:[{n:"nar",t:"またアリシアの誕生日。彼女の希望で、ジムのみんなは夜明け前からロッブリーのひまわり畑を見に行った。カメラは一台もなし"},{n:"alicia",f:"happy",l:"casual",t:"毎年、ファンのためにひまわりと写真を撮ってきました。今年は、みなさんとただ眺めたいんです"}],
  gift:"…You remembered. 十五日。誰にも言われなくても、覚えててくれたんですね",party:"練習場がひまわりでいっぱいになった。メイベルとミニーがビデオ通話で、誕生日の歌をハモってくれた",wish:"ありがとう …もう、これ以上何もいりません"},
 chaba:{dm:[5,9],bg:"camp",y1:[{n:"nar",t:"10月5日の朝。チャバーはいつもどおり練習していた。今日が何の日か、誰にも言わない"},{n:"mali",f:"happy",l:"casual",t:"（小声で）今日、チャバーさんの誕生日ですよ～ マリ、小さい頃から覚えてます。お祝いしたことないんです"}],
  y2:[{n:"nar",t:"またチャバーの誕生日。今年は、お兄さんがプーケットから荷物を送ってきた。中には、新しい貝殻の風鈴"},{n:"chaba",f:"happy",l:"casual",t:"…お兄ちゃんが作った。三か月かけて。部屋の前に、かける"}],
  gift:"…私の。ありがと。何て言えばいいか、分からない",party:"みんなで誕生日の歌を歌った。チャバーは歌が終わるまで黙って立っていて、一言だけ「…おいしい」と言った。まだケーキを食べていないのに",wish:"…うん。ありがと"}};
if(typeof BDAY_DM!=="undefined"&&typeof EVENTS!=="undefined")for(const id of Object.keys(RG_BDAY)){const B=RG_BDAY[id];BDAY_DM[id]=B.dm;
  if(EVENTS.some(e=>e.id==="bday_"+id))continue;
  EVENTS.push({id:"bday_"+id,annual:true,pri:1,look:"casual",bg:B.bg,when:G=>{const w=bdayWeek(id);return w>0&&G.week>=w&&G.week<=w+1&&!!(G.region&&G.region.joined&&G.region.joined[id])&&inCamp(G,id);},steps:[
    {inject:G=>{const last=G.bday&&G.bday[id],noP=B.alt&&!inCamp(G,"ploy"),Y=last&&last.y<(G.season||1)?(noP?B.alt.y2:B.y2):B.y1.filter(x=>!noP||x.n!=="ploy"),PT=noP?B.alt.party:B.party;return Y.concat([{n:"nar",t:"何をしてあげようか？",choice:[
      {t:"心をこめて選んだプレゼント（฿800）",fx:G2=>{G2.cash-=800;add(G2,id,"bond",8);(G2.bday=G2.bday||{})[id]={y:G2.season||1,c:0};},then:[{n:id,f:"flustered",l:"casual",t:B.gift}]},
      {t:"ジム全員でパーティーを開く（฿2,000・全員の士気 +6）",fx:G2=>{G2.cash-=2000;add(G2,id,"bond",5);R_ALL(G2,f=>{f.morale=Math.min(100,f.morale+6);});(G2.bday=G2.bday||{})[id]={y:G2.season||1,c:1};},then:[{n:"nar",t:PT}]},
      {t:"心からお祝いする",fx:G2=>{add(G2,id,"bond",3);(G2.bday=G2.bday||{})[id]={y:G2.season||1,c:2};},then:[{n:id,f:"happy",l:"casual",t:B.wish}]}]}]);}}]});}
/* v1.91.135: the week after she and the manager get together, her partner in the camp says something (only when there is no one else) */
const RG_PAIRSAY={
 baibua:[{n:"kati",f:"happy",l:"casual",t:"バイブアとマネージャーさん… 私もうれしいです！マネージャーさんがチェンマイまでバイブアを迎えに行った日から、分かってました"},{n:"baibua",f:"flustered",l:"casual",t:"カティ… ありがとう。朝のランニングのときは、マネージャーさんをカティに返すからね"}],
 tabtim:[{n:"ploy",f:"happy",l:"casual",t:"タプティム、先週から声が二倍になったよ。ジムのみんな、もう知ってる …二人とも、仲よくね"},{n:"tabtim",f:"happy",l:"casual",t:"プロイがお祝いしてくれた！コラート同士、分かり合わないとね！"}],
 alicia:[{n:"rin",f:"happy",l:"casual",t:"私がこの件の予想を外す確率はゼロです。アユタヤの船遊びのときから分かっていました …おめでとうございます"},{n:"alicia",f:"flustered",l:"casual",t:"…Rin、また当てた。Annoying. ありがとう"}],
 chaba:[{n:"mali",f:"happy",l:"casual",t:"チャバーさんに恋人ができました～！マリ、お母さんに電話しますね。お母さん、きっと誰より喜びます"},{n:"chaba",f:"flustered",l:"casual",t:"…お母さんに言わないで。チャイヤーじゅうに広まる …やっぱり、いい"}]};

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
 {n:"nar",bg:"camp_day",show:[{id:"npc:mint_flustered"}],t:"火曜の午後。ミント色の髪で紺のスーツを着た女の人が、ジムの柵につかまって長いこと立っていた。分厚いファイルを、紙がしわになるほど抱きしめている"},
 {n:"npc",who:"ミント",img:"mint_flustered",t:"す、すみません！シリチャイジムですか。私はミント、Sportygal のマネージャーです …アリシアのマネージャーじゃないです。グループだけの担当で"},
 {n:"npc",who:"ミント",img:"mint_flustered",t:"アリシアに一人では言えないことがあるんです。彼女は、このジムのマネージャーさんを信頼してます …だから、来ました"},
 {n:"nar",t:"ファイルから紙が落ちて、広場じゅうに舞った。カティが走って拾い集める。ミントは三回も頭を下げた"},
 {n:"npc",who:"ミント",t:"これは、クリットさんとサセンのリーダーのチャットです。スケジュール、楽屋の番号、警備の交代時間まで送ってます… あの人たちが舞台裏に押し入った、あの夜です"},
 {n:"npc",who:"ミント",t:"それからこれ、ナーガ・エナジードリンクの広報からの振込の控えです。メモに『舞台裏バズ動画代』って …あの人は、私の友だちを売ったんです"},
 {n:"coach",t:"あの夜、アップしろと言っていた動画… 最初から仕組んでおったのか"},
 {n:"nar",t:"アリシアに電話した。十分後、タクシーでジムに着いた。帽子を深くかぶり、マスクもまだ外していない"},
 {n:"alicia",f:"angry",l:"casual",t:"…自分で見ます"},
 {n:"nar",t:"アリシアは全部のページを読んだ。何も言わない。紙を持つ手は、少しも震えていなかった",mk:"read"},
 {n:"nar",t:"銀色のセダンがジムの前に停まった。クリット氏が、スマホを耳に当てて降りてくる。いつもの満面の笑みで"},
 {n:"npc",who:"クリット氏 個人マネージャー",img:"krit",t:"アリシア！ずいぶん探しましたよ。ナーガから新しい仕事です。ギャラは二倍。このジムの練習を一時間ほど配信するだけで—"},
 {n:"nar",show:[{id:"npc:krit"},{id:"npc:mint"}],t:"彼の目が、ミントの持つファイルで止まった"},
 {n:"npc",who:"クリット氏 個人マネージャー",img:"krit_panic",t:"待て… ミント、私の端末の中身をどうやって持ち出した。それは会社の情報だぞ！"},
 {n:"npc",who:"ミント",img:"mint_flustered",t:"あ、あなたが間違えて、グループの業務チャットに送ったんです！私は、ただ… 消さなかっただけです"},
 {n:"npc",who:"クリット氏 個人マネージャー",img:"krit_panic",t:"アリシア、先に聞いてくれ！あの動画でフォロワーが三十万増えたんだ。君のためにやったんだよ—"},
 {n:"alicia",f:"angry",l:"casual",t:"あの夜、このジムの人が、私のために扉を守って血を流しました。あなたが数えるのはフォロワー。私が数えるのはケガした人です"},
 {n:"nar",t:"ジムのみんながマネージャーを見た",choice:[
  {t:"「このジムは、身内を売る人を歓迎しない」",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"npc",who:"クリット氏 個人マネージャー",img:"krit_panic",t:"…田舎のムエタイジムが、私に指図するな！"},{n:"coach",t:"その田舎のジムの子が、おまえの歌手の代わりにケガをしたんじゃ。来た道を帰れ"}]},
  {t:"「アリシア、自分で決めて」",fx:G2=>rgMeet(G2,"alicia",4),then:[{n:"alicia",f:"happy",l:"casual",t:"…選ばせてくれて、ありがとう。そんな人、今までいませんでした"}]},
  {t:"アリシアに電話を渡し、彼の前で事務所にかけてもらう",fx:G2=>rgMeet(G2,"alicia",3),then:[{n:"nar",t:"アリシアはスピーカーにして、事務所の役員の番号を押した。そして電話を、クリット氏の目の前の机に置いた"}]}]},
 {n:"alicia",f:"angry",l:"casual",t:"Mr. Krit, you're fired. 事務所には伝えました。個人マネージャー契約は今日で終わり。ナーガのお金の話は弁護士にどうぞ",mk:"fired"},
 {n:"npc",who:"クリット氏 個人マネージャー",img:"krit_panic",t:"どこまでやれるかな。私がいなければ、君なんて顔がいいだけの、ムエタイをやる小娘—"},
 {n:"alicia",f:"happy",l:"casual",t:"ええ、ムエタイをやってます。Goodbye."},
 {n:"nar",show:[{id:"alicia",l:"casual"},{id:"npc:mint"}],t:"銀色のセダンはバックで出ていくとき、ジャスミンの鉢をこすった。マリは、笑わないように口をぎゅっと結んだ"},
 {n:"alicia",f:"flustered",l:"casual",t:"ミント… ずっと私たちを守ってくれてたこと、気づかなくてごめんなさい"},
 {n:"alicia",f:"happy",l:"casual",t:"私のマネージャーになってくれませんか。仕事をたくさん取らなくていいです。私を売らないでくれたら、それだけで"},
 {n:"npc",who:"ミント",img:"mint",t:"わ、私がですか！？毎週、スケジュール表にコーヒーをこぼしてるんですよ…"},
 {n:"npc",who:"ミント",img:"mint",t:"…でも、あなたの楽屋の扉は、もう誰にも開けさせません。約束します"},
 {n:"nar",t:"その夜、メイベルとミニーがグループにビデオ通話をかけてきて、花火のスタンプを三十個送ってきた"},
 {n:"npc",who:"ミニー",img:"minnie_smirk",t:"ほらね、あの眼鏡は怪しいって言ったでしょ。それでミントは… 昇進したらしゃぶしゃぶおごりだよ"},
 {n:"npc",who:"メイベル",img:"mabelle_excited",t:"シリチャイジムのマネージャーさんも来てね！Sportygal のお祝いは、全員そろわないと！"},
 {fx:G2=>{G2.region.kritOut=gameWeek(G2);rgMeet(G2,"alicia",2);}}];}

const RG_PROF={
 baibua:{height:"165 cm",blood:"A",bday:"11月12日（イーペン）",home:"チェンマイ · 父の小さなジムの裏にある木の家",heritage:"ターサオ流（カティと同じ流派）",
  personality:"恥ずかしがりで控えめ。声が小さく、ヒジを返す前に毎回謝る。でもリングでは一度も下がらない",likes:["市場の裏にある隠れ家カオソーイ","夜明け前の霧","ティーンチョックの刺しゅう"],
  dislikes:["話すときにじっと見られること","カメラ","辛くない料理"],hobby:"大切な人にティーンチョックを刺す。ゆっくり刺すのは、終わりを先に延ばしたいから",
  story:"父が膝を痛めてから、練習も皿洗いも帳簿も一人でこなし、小さなジムを背負ってきた。みんなで支え合うシリチャイジムを見るまでは",secret:"最初の契約の手紙に、書いて消した一文がある。紙が薄くなるまで消した"},
 tabtim:{height:"168 cm",blood:"B",bday:"4月14日",home:"コラート · 田んぼの真ん中にある父の「ピマーイ重拳ジム」",heritage:"コラート流（プロイと同じ流派）",
  personality:"何でもはっきり言う。声が大きく、よく笑い、もっとよく泣く。リングの外ではお調子者、リングの上では一歩ずつ計算する",likes:["唐辛子十本のソムタム","モーラムシン","焼き鳥と熱々のもち米"],
  dislikes:["長い沈黙","一人でご飯を食べること","田舎の子をばかにする人"],hobby:"誰も見ていないとき、広場の真ん中で一人で踊る（みんな見ている）",
  story:"弟を法学部で卒業させるために戦う。父は元コラートの重拳王者で、娘の試合を見に来たことがなかった。シリチャイジムがピマーイでトロフィーに挑んだ、あの日までは",secret:"本当に言う前に、三週間、鏡の前で「好き」と言う練習をした"},
 alicia:{height:"170 cm",blood:"AB",bday:"12月15日（ロッブリーのひまわりが咲く頃）",home:"バンコク · スポンサーが借りている部屋（もう引っ越した）",heritage:"ロッブリー流（リンと同じ流派）",
  personality:"世間知らずだけど誠実。素直じゃないのはカメラの前だけ。人に見せるよりずっと努力している。照れると英語が混ざる",likes:["タイの宮廷菓子","夜の船遊び","五分で読める契約書"],
  dislikes:["『顔だけで売れた』という言葉","「ずっと」と書いてある契約書","笑えと命令されること"],hobby:"夜中の二時に自分の練習動画を編集する。でも一度も投稿していない",
  story:"最初の試合から顔で有名になった。だから、顔ではなくパンチを覚えてもらうため、誰より練習している",secret:"十五歳のとき自分で買った初めてのバンテージを、今も鞄に入れている。もう半分ちぎれているのに"},
 chaba:{height:"160 cm",blood:"O",bday:"10月5日",home:"チャイヤー生まれ、マリの家の隣 · プーケット育ち",heritage:"チャイヤー流（マリと同じ流派）",
  personality:"物静かで口数が少なく、心が読めない。真顔で冗談を言う。かわいいものに弱い。甘えるときは不意打ち",likes:["カオヤム","野良猫","夜の海"],
  dislikes:["話の長い人","お兄ちゃんを撮るカメラ","疲れたかと聞かれること"],hobby:"壊れていないものを直す",
  story:"船の転覆で兄が車いすになった。チャバーはその夜から兄の代わりに戦い、マリに別れも言わずにチャイヤーからプーケットへ移った",secret:"出さなかったマリへの手紙が11通。今も全部の行を覚えている"}};
const RG_GPREF={baibua:{love:["malai","tea","n_umbrella"],like:["sketch","wrap","khanom","photo"],dislike:["coffee"]},
 tabtim:{love:["sausage","i_pillow","photo"],like:["khanom","stickers","shorts","doll"],dislike:["book"]},
 alicia:{love:["bracelet","c_khon","spa"],like:["tea","sketch","photo","coffee"],dislike:["sausage"]},
 chaba:{love:["doll","s_talung","s_pearl"],like:["khanom","wrap","photo"],dislike:["stickers"]}};
const RG_GLINES={baibua:{love:"…本当に私のですか。大切にしますね",like:"ありがとうございます。すごくかわいい",ok:"ありがとうございます",dislike:"…試してみますね"},
 tabtim:{love:"わあ！これ、欲しかったやつ！大好き！",like:"ありがと！毎日使うね",ok:"ありがとね",dislike:"…これ、読んでたら眠くなった。でも、ありがとね"},
 alicia:{love:"…どうして好きって分かったんですか。喜んでませんよ。ただ… thank you",like:"センス、悪くないです。合格",ok:"ありがとう",dislike:"脂っこいものは、あまり食べないんです …でも、ありがとう"},
 chaba:{love:"……（ぎゅっと抱きしめて、顔をそむけた）",like:"…好き",ok:"ありがとう",dislike:"…そこ、置いといて"}};
for(const cid of Object.keys(RG_PROF)){RG_PROF[cid].age=({baibua:22,tabtim:26,alicia:23,chaba:27})[cid]||18+stableHash(cid+"age")%13; /* v1.91.269 (Man): fixed to match how they talk — Kati 21, Ploy 26, Rin 24, Mali 20; Chaba was 13 when she left Chaiya and Mali was 6 */if(typeof PROFILES!=="undefined"&&!PROFILES[cid])PROFILES[cid]=RG_PROF[cid];if(typeof GIFT_PREF!=="undefined"&&!GIFT_PREF[cid])GIFT_PREF[cid]=RG_GPREF[cid];
  if(typeof GIFT_LINES!=="undefined"&&!GIFT_LINES[cid])GIFT_LINES[cid]=RG_GLINES[cid];if(typeof SOUV_LOVE!=="undefined"&&!SOUV_LOVE[cid])SOUV_LOVE[cid]=RG_GPREF[cid].love.filter(g=>GIFTS[g]&&GIFTS[g].souv);}
/* the girl closest to you who notices a champion lover while you are with her */
const RG_TWO={kati:"マネージャーさん… 話は聞きました。聞かないでおきます。でも、知らないわけじゃないですからね",mali:"昨日の夜、誰と誰が手をつないで歩いてたか、マリ、見ましたよ… マリは泣きません。泣きませんから",
 baibua:"…見ました。聞かないでおきます。でも、心は、知らないふりができません",tabtim:"マネージャーさん… あたし、ばかじゃないよ。見えてる。言わないだけ",alicia:"I'm not blind. …どれくらい怒るか、まだ決めてないだけです",chaba:"…見た",
 rin:"最近、あなたがいない時間が予定表と合いません。記録してあります。説明はいりません。私が知っていると、知っておいてほしいだけです",ploy:"…言わなくていい。もう見えてるから",fah:"ちょっと！ファーの目が節穴だと思ってるの！ …答えなくていい。ファー、練習してくる"};
Object.assign(REGION,{
  /* v1.91.30 (Man): champions you know show in the Characters tab — before she moves in, her hearts follow your closeness with her */
  bondSync(G){const R=G.region;if(!R)return;for(const cid of Object.values(RG_CID0)){const f=G.F[cid];if(f&&!Number.isFinite(f.age)){delete f.ageAnchorWeek;delete f.age;if(typeof syncFighterAges==="function")syncFighterAges(G);}}for(const r of RG_ORDER){const cid=RG_CID0[r],f=G.F[cid];if(!f||(R.joined&&R.joined[cid]))continue;f.bond=rgBondOf((R.meet||{})[cid]);f.bondX=0;}},
  peopleIds(G){const R=G.region;if(!R)return [];return RG_ORDER.map(r=>RG_CID0[r]).filter(cid=>{const f=G.F[cid];return f&&((R.joined&&R.joined[cid]&&f.camp==="player")||f.met||((R.meet||{})[cid]>0));});},
  campOf(cid){const r=RG_ORDER.find(x=>RG_CID0[x]===cid);return r?{north:"北部王者",isan:"イサーン王者",central:"中部王者",south:"南部王者"}[r]:"";},
  /* her move from her champion days, shown in the skill tab like a signature */
  perkCard(f){const r=f&&RG_ORDER.find(x=>RG_CID0[x]===f.id),R=G.region;if(!r||!R||!R.joined||!R.joined[f.id])return "";const mech=typeof CH_TRAIT_IDS!=="undefined"&&CH_TRAIT_IDS.includes(f.id);if(!mech&&typeof TRAITS!=="undefined"&&TRAITS[f.id])return ""; /* v1.91.45: shown in the hidden-power box now · v1.91.458: champions with their own hidden powers keep the perk as a fixed signature move */const P=RG_CH0[r].perk;
    return `<div class="sigcard on rg-perk"><b>✦ 得意技：${esc(P.name)}</b><p class="meta">${esc(P.desc)} · 身につけたのは${esc(RG0[r].name)}王者の頃 · 毎試合効果あり、スキル枠は不要</p>${!mech&&typeof traitLvRow==="function"&&G.F[f.id]&&G.F[f.id].camp==="player"?traitLvRow(f,true):""}</div>`;},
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
      rgSay(G,r,`入門願い：${RG[r].champ}`,RG_JOIN[cid].letter+`

（契約：契約金 ${fmt(RG_JOIN_FEE)} · 給料 ${fmt(RG_JOIN_WAGE)}/週 · 特性：${RG_TRAIT[cid].name} · 移籍後は育て直し：レベル −5、能力が少し下がる · 契約は「ジム › 先生と選手」で確認）`);}},
  joinOk(G,cid){const R=G.region;if(!R.offers||!R.offers.includes(cid)||(R.joined&&R.joined[cid]))return "この契約はない";if(R.joinPend)return "先に返事をした選手の引っ越しを待とう";{const r=RG_ORDER.find(x=>RG_CID0[x]===cid);if(rgEd(G)>=2&&!(R.nc&&R.nc[r])&&R.champ[r]&&R.champ[r].state!=="won")return "今は地方王座の防衛中 · 先に今回のトロフィーを取ろう";}
    if(this.joinRooms(G)>=dormRooms(G))return `部屋が満室（${dormRooms(G)} 部屋） · 先に寮をアップグレードしよう`;if(G.cash<RG_JOIN_FEE)return `資金が足りない · 契約金 ${fmt(RG_JOIN_FEE)}`;return "";},
  joinAccept(G,cid){const why=this.joinOk(G,cid);if(why){toast(why);return;}const R=G.region;G.cash-=RG_JOIN_FEE;R.offers=R.offers.filter(x=>x!==cid);R.joinPend={cid,abs:gameWeek(G)+1};
    G.log=G.log||[];G.log.push(`契約：${G.F[cid]?G.F[cid].name:cid} · 契約金 ${fmt(RG_JOIN_FEE)} · 引っ越しは来週`);toast(`契約した · ${G.F[cid]?G.F[cid].name:""}は来週引っ越してくる`);},
  joinApply(G,cid){if(G.region.joined&&G.region.joined[cid])return; /* v1.91.35: never twice */const R=G.region,r=RG_ORDER.find(x=>RG_CID0[x]===cid),f=G.F[cid]||this.champFighter(G,r),pair=G.F[RG_CH[r].pair],now=gameWeek(G);
    f.camp="player";f.canon=true;f.met=true;f.div=(pair&&(pair.div==="A"||pair.div==="B"))?pair.div:"A";
    f.lvl=Math.max(10,(f.rgSkLv||f.lvl||14)-RG_JOIN_LVDROP);if(f.rgLow){for(const k in f.a)f.a[k]-=RG_CH1.t;delete f.rgLow;} /* v1.91.559: the first champion joins as strong as the others would */for(const k in f.a)f.a[k]=Math.round(Math.min(20,f.a[k])*RG_JOIN_STAT*10)/10;f.vet=0; /* v1.91.45 (Man): she has to be rebuilt — level −5, stats ×0.9, ring craft stays behind */
    f.spv=2;f.xp=0;f.wage=RG_JOIN_WAGE;f.fee=0;f.potential=20;f.fatigue=0;f.injury=0;f.morale=80;f.trust=Math.max(f.trust||0,50);
    f.bond=Math.max(f.bond||0,Math.max(30,rgBondOf(R.meet[cid])));f.joinAbs=now;f.lastTouch=absWeek(G);delete f.rgKey;delete f.rgT;delete f.rgSty;
    G.rank=G.rank||{A:{},B:{}};G.rank[f.div]=G.rank[f.div]||{};if(!G.rank[f.div][f.id])G.rank[f.div][f.id]={pts:0,w:0,l:0,d:0};
    (R.joined=R.joined||{})[cid]=now;this.joinSkills(G);
    /* v1.91.39 (Man): she arrives with her skills already learned along her own line, like a fighter who has been building for years — the player can look and reset */
    this.autoLearn(G,cid);delete f.rgSkLv;if(typeof syncFighterAges==="function")syncFighterAges(G);
    G.log=G.log||[];G.log.push(`${f.name}がシリチャイジムに入門 · Lv.${f.lvl} · スキルポイント ${f.sp}`);},
  joinSteps(G,cid){const r=RG_ORDER.find(x=>RG_CID0[x]===cid),J=RG_JOIN[cid],pid=RG_CH[r].pair,pf=G.F[pid],top=typeof rgTopGirl==="function"?rgTopGirl(G):null;
    const S=[...J.leave,{n:"nar",t:"今週、シリチャイジムに新しい仲間が増えました"},...J.arrive];
    if(pf&&pf.camp==="player")S.push({n:pid,f:"happy",l:"casual",t:J.pair},{n:cid,f:"happy",l:"casual",t:J.pairBack});
    else S.push({n:"coach",t:`廊下の突き当たりの部屋が空いとる。${RG[r].champ}、あの部屋を使え。夕飯は六時ちょうど。遅れたらおかずはないぞ`});
    if(top&&top.id!==pid)S.push({n:top.id,f:"pout",l:"casual",t:rgJeal(top.id,RG[r].champ)});
    S.push({n:"nar",t:`${RG[r].champ}がジムに入った · 練習、試合、一緒に過ごす時間は四地方王座戦の画面から · スキルポイントを獲得、同じ流派の相手：${pf?pf.name:"同じ流派の相棒"}`});return S;},
  /* romance: one-love or two-timing, never the harem team */
  isLovC(G,cid){const L=G.region&&G.region.lov;return !!(L&&L[cid]!=null);},
  confDue(G){const R=G.region,J=R.joined||{},now=gameWeek(G);R.confN=R.confN||{};R.confNo=R.confNo||{};
    for(const cid of Object.keys(J)){const f=G.F[cid];if(!f||platonic(G,cid)||leanOf(G,cid)<0||isPact(G,cid)||f.camp!=="player"||this.isLovC(G,cid)||(R.ex&&R.ex[cid]!=null)||isAway(G,cid))continue;
      if((f.bond||0)<75||now-(J[cid]||now)<6||(R.confN[cid]||0)>=3||noCnt(G,cid)>=LOVE_ASK_MAX)continue;if(R.confNo[cid]!=null&&now-R.confNo[cid]<13)continue;return cid;}return null;},
  confSteps(G,cid){const J=RG_JOIN[cid],R=G.region,two=partners(G).length>0||Object.keys(R.lov||{}).some(k=>k!==cid);R.confN[cid]=(R.confN[cid]||0)+1;
    const warn=two?[{n:"nar",t:"もう恋人がいる。応えたら二股になる… 地方王者はハーレムには入れない"}]:[];
    return [...J.conf(G),...warn,{n:"nar",t:"彼女は返事を待っている",choice:[
      {t:two?"「好きだよ」（二股）":"「こっちも、好きだよ」",fx:G2=>REGION.takeC(G2,cid),then:[{n:cid,f:"happy",l:"casual",t:J.yes(G)}]},
      {t:"「しばらくは、このままでいさせて」",fx:G2=>{G2.region.confNo[cid]=gameWeek(G2);add(G2,cid,"trust",3);befriend(G2,cid);},then:[{n:cid,f:"sad",l:"casual",t:J.no}]},...(typeof pactOpt==="function"&&PACT_TURN[cid]?[pactOpt(G,cid)]:[])]}];}, /* v1.91.68: counts toward the one love rule (3 asks → steps back → reaches out once) */
  takeC(G,cid){const R=G.region,now=gameWeek(G);R.lov=R.lov||{};const P=[...partners(G),...Object.keys(R.lov).filter(k=>k!==cid&&G.F[k])];R.lov[cid]=now;if(P.length&&G.mono)delete G.mono;if(R.ex)delete R.ex[cid];const f=G.F[cid];if(f)f.morale=Math.min(100,(f.morale||0)+15);
    if(P.length){const top=P.map(k=>G.F[k]).filter(Boolean).sort((a,b)=>((b.bond||0)+(b.bondX||0))-((a.bond||0)+(a.bondX||0)))[0];if(top)R.twoQ={id:top.id,cid,abs:now+3};}
    G.log=G.log||[];G.log.push(`${f?f.name:cid}とマネージャーが付き合い始めた${P.length?"（二股）":""}`);},
  breakC(G,cid){const R=G.region,f=G.F[cid];if(!this.isLovC(G,cid))return;delete R.lov[cid];(R.ex=R.ex||{})[cid]=gameWeek(G);if(R.twoQ&&R.twoQ.cid===cid)delete R.twoQ;if(f)add(G,cid,"bond",-35);},
  hangC(G,cid){const f=G.F[cid];if(!f||G.freeUsed||isAway(G,cid))return;if(typeof hospDue==="function"&&hospDue(G,cid)){const st=hospScene(G,cid);save();playScene(st,()=>{save();render();},{bg:"hospital",look:"casual"});return;}const J=RG_JOIN[cid],R=G.region;R.hangI=R.hangI||{};const i=R.hangI[cid]||0,lov=this.isLovC(G,cid);
    R.hangF=R.hangF||{};const H=[...J.hang,...(RG_HANG2[cid]||[])],A=RG_AGAIN[cid]||J.hang;if(R.hangF[cid]==null)R.hangF[cid]=Math.min(Math.ceil(i/(lov?2:1)),J.hang.length);
    let P;if(lov&&i%2===1){const V=typeof RG_LOVE_MORE!=="undefined"&&RG_LOVE_MORE[cid]||[],k=(i-1)/2%(V.length+1);P=k?hangScene(cid,V[k-1],5):J.love;}else if(R.hangF[cid]<H.length)P=H[R.hangF[cid]++];else{R.hangAI=R.hangAI||{};P=A[(R.hangAI[cid]=(R.hangAI[cid]||0)+1)%A.length];}R.hangI[cid]=i+1;G.freeUsed=true;f.hangWk=G.week;
    const S=P.map(x=>x.choice?{...x,choice:x.choice.map(o=>({t:o.t,fx:G2=>{add(G2,cid,"bond",o.b);add(G2,cid,"morale",3);},then:o.then}))}:{...x});
    if(!S.some(x=>x.choice))S.push({fx:G2=>{add(G2,cid,"bond",5);add(G2,cid,"morale",3);}});
    save();playScene(S,()=>{save();render();},{bg:"camp",look:"casual"});},
  /* v1.91.30 (Man): contracts show where every contract shows (camp › trainers & fighters); the champions who moved in live in the Characters tab */
  joinCard(G){const R=G.region;return R&&R.joinPend&&G.F[R.joinPend.cid]?`<section class="px card rg-join"><p class="meta">${rgPx("home")}${esc(G.F[R.joinPend.cid].name)}は引っ越しの途中 · 来週ジムに到着</p></section>`:"";},
  recruitHTML(G){const R=G.region,offers=(R&&R.offers||[]).filter(cid=>G.F[cid]);if(!offers.length)return "";
    return `<section class="px card recruit rg-recruit"><h3><span class="newb">NEW!</span> 地方王者が入門を希望</h3>${offers.map(cid=>{const f=G.F[cid],r=RG_ORDER.find(x=>RG_CID0[x]===cid),T=RG_TRAIT[cid],why=this.joinOk(G,cid);
      return `<div class="rcard"><button class="rface" data-act="fighter" data-id="${cid}" aria-label="データを見る：${esc(f.name)}"><img src="${faceSrc(cid,"happy")}" alt=""></button>
       <div class="rinfo"><b>${esc(f.name)} <small>王者：${esc(RG[r].name)}</small></b><span class="meta">特性 <b class="goldt">${esc(T.name)}</b> · ${esc(T.desc)}</span><span class="meta">契約金 ${fmt(RG_JOIN_FEE)} · 給料 ${fmt(RG_JOIN_WAGE)}/週 · 部屋 ${this.joinRooms(G)}/${dormRooms(G)}</span>${why?`<span class="meta redt">${esc(why)}</span>`:""}</div>
       <div class="rbtns"><button class="btn sm" data-act="fighter" data-id="${cid}">詳細を見る</button><button class="btn sm gold" data-act="rgjoin" data-v="${cid}" ${why?"disabled":""}>契約する</button></div></div>`;}).join("")}
     <p class="meta">移籍したばかりで体が慣れていない · 到着時にレベル −5、能力が少し下がる。うちのジムで育て直そう（潜在能力と特性はそのまま） · 返事はしなくてもいい。契約は待っていてくれる</p></section>`;},
  /* the camp-wide side of each champion's trait, once a week */
  joinPerks(G){const J=(G.region&&G.region.joined)||{},mine=roster(G);
    for(const cid of Object.keys(J)){const f=G.F[cid];if(!f||f.camp!=="player"||isAway(G,cid))continue;
      if(cid==="baibua")for(const x of mine)if(x.id!==cid){const cap=stCap(x);for(const k of ["elbow","counter"])if(x.a[k]<17)x.a[k]=Math.min(cap,Math.round((x.a[k]+.04)*100)/100);} /* she teaches the ones still learning */
      if(cid==="tabtim")for(const x of mine)x.morale=Math.min(100,(x.morale||0)+2);
      if(cid==="alicia"){const v=Math.round((1500+Math.min(G.rep||0,60)*60)/100)*100;G.cash+=v;G.rep=Math.round(((G.rep||0)+.05)*100)/100;G.log=G.log||[];G.log.push(`アリシアがジムの練習を配信 · 広告収入 ${fmt(v)}`);}
      if(cid==="chaba")for(const x of mine)if(x.injury>0)x.injury=Math.max(0,x.injury-1);}},

});
if(typeof ACT!=="undefined")Object.assign(ACT,{
  rgjoin:d=>{REGION.joinAccept(G,d.v);save();render();},
  rghang:d=>REGION.hangC(G,d.v),
  rgbreak:d=>{if(!REGION.isLovC(G,d.v))return;UI.modal={type:"rgbreak",cid:d.v};render();},
  rgbreakgo:d=>{const cid=d.v,J=RG_JOIN[cid];UI.modal=null;if(!REGION.isLovC(G,cid))return;REGION.breakC(G,cid);
    playScene([{n:cid,f:"sad",l:"casual",t:J.bye},{n:"nar",t:`${G.F[cid].name}とマネージャーは別れた · 彼女はこれからもジムにいる`}],()=>{save();render();},{bg:"camp_night",look:"casual"});},
});
if(typeof XMODAL!=="undefined")XMODAL.rgbreak=m=>({body:`<h2>別れ話をする相手：${esc(G.F[m.cid].name)}</h2><p>親密度が大きく下がる · 彼女はジムに残るが、もう告白はしない</p><div class="mfoot"><button class="btn" data-act="closeModal">今はやめておく</button><button class="btn primary" data-act="rgbreakgo" data-v="${m.cid}">別れる</button></div>`,foot:false});
/* ---------- v1.91.34 the Four Regions every 3 years (Man) ----------
   · a new edition opens 3 years after the last one began (the first needs its underground final won), never mid-trip or mid-series
   · province champions are decided by the bots: a 4-woman bracket per province (last edition's holder + 3 challengers), real quick fights — whoever wins holds the belt, each with her own history
   · a regional champion still at her own camp returns stronger; one who moved in to Sirichai is replaced by a new champion (a bracket of the four province runners-up)
   · regional champion data is swapped into the shared tables (RG / RG_CID / champId / RG_CH) per save by rgApply */
const RG_LOOP={wk:156,rest:26,eb:.2,cb:.3,nb:.15,cap:3};
const RG_CH0={...RG_CH};
const RG_FN=["ダーオルアン","プレーワー","クワンジャイ","ニルボン","アムパン","ルンナパー","チャンペン","ブッサバー","ラムドゥアン","プラカーイ","ムクダー","トーンクワーオ","ピクン","カーロン","リーラーワディー","ケートケーオ","サーイマイ","ナムカーン","ケーオター","バイトゥーイ","マプラーン","ソムオー","ブアパン","チャンパー","チョムプー","パカークローン","レーライ","パーリチャート","ブンガー","アンチャン","ダーラー","ラートリー","フアンファー","プットソーン","イーフップ","カーラケート","ソイトーン","ヌアンチャン"];
const RG_PRE=["ソー.","シット","ルーク"];
const RG_PL={chiangrai:["チェンセーン","ドイトゥン","メーチャン"],nan:["プア","ボークルア","ウィアンサー"],uttaradit:["ラップレー","ターパー","ピチャイ"],lampang:["コカー","チェーホム","トゥーン"],
 udon:["クムパワーピー","バーンチアン","ノーンハーン"],khonkaen:["プーウィアン","チュムペー","ナムポーン"],buriram:["ナーンローン","プラコーンチャイ","ラムプラーイマート"],ubon:["ピブーン","コーンチアム","ワーリン"],
 lopburi:["バーンミー","タートウン","コークサムローン"],suphan:["ウートーン","ソンピーノーン","バーンプラーマー"],phetchaburi:["チャアム","バーンラート","ターヤーン"],chanthaburi:["ターマイ","クルン","レームシン"],
 chumphon:["ランスアン","パークナーム","ターセ"],surat:["ドーンサック","サムイ島","プンピン"],nakhonsi:["パークパナン","トゥンソン","カノーム"],songkhla:["サティンプラ","ラノート","チャナ"]};
const RG_FN_EN=["Daoruang", "Praewa", "Khwanjai", "Nilubon", "Amphan", "Rungnapha", "Janpen", "Butsaba", "Lamduan", "Prakai", "Mukda", "Thongkwao", "Phikun", "Kalong", "Leelawadee", "Ketkaew", "Saimai", "Namkhang", "Kaewta", "Baitoey", "Maprang", "Som-o", "Buaphan", "Champa", "Chomphu", "Phakakrong", "Rerai", "Parichat", "Bunga", "Anchan", "Dala", "Ratri", "Fueangfa", "Phutson", "Yihup", "Karaket", "Soithong", "Nuanchan"],RG_PRE_EN=["Sor.","Sit ","Luk "],RG_PL_EN={chiangrai: ["Chiang Saen", "Doi Tung", "Mae Chan"], "nan": ["Pua", "Bo Kluea", "Wiang Sa"], "uttaradit": ["Laplae", "Tha Pla", "Phichai"], "lampang": ["Ko Kha", "Chae Hom", "Thoen"], "udon": ["Kumphawapi", "Ban Chiang", "Nong Han"], "khonkaen": ["Phu Wiang", "Chum Phae", "Nam Phong"], "buriram": ["Nang Rong", "Prakhon Chai", "Lam Plai Mat"], "ubon": ["Phibun", "Khong Chiam", "Warin"], "lopburi": ["Ban Mi", "Tha Wung", "Khok Samrong"], "suphan": ["U Thong", "Song Phi Nong", "Bang Pla Ma"], "phetchaburi": ["Cha-am", "Ban Lat", "Tha Yang"], "chanthaburi": ["Tha Mai", "Khlung", "Laem Sing"], "chumphon": ["Lang Suan", "Pak Nam", "Tha Sae"], "surat": ["Don Sak", "Ko Samui", "Phunphin"], "nakhonsi": ["Pak Phanang", "Thung Song", "Khanom"], "songkhla": ["Sathing Phra", "Ranot", "Chana"]};
const RG_TR=["農家の娘。米蔵のもみ袋で蹴りを練習した","元は学校の陸上選手。十六歳でムエタイに転向","父はお祭り試合の審判。物心ついた頃から試合を見てきた",
 "毎晩リングの前でつくね団子を売っていて、ジムの会長に誘われてリングへ","きょうだい二人の学費のために戦う","元は県代表のテコンドー選手。蹴りは重いが、間合いはまだ不安定",
 "毎朝、お寺の階段三百段を駆け上がる","昼は配達の運転、夜は練習","昔の名師範の孫。おじいさんのモンコンをつけてリングに上がる",
 "デビュー戦は一ラウンドKO負け。それ以来、一度もKO負けがない","看護学生。ベルトに挑むため半年休学中","同じ階級で戦う双子の姉と練習している",
 "毎日練習を配信。常連の視聴者は五十人","ジムに入る前は、スマホの動画でムエタイを覚えた","夜勤で工場、朝から練習","前の地方王者の練習相手だった"];
const RG_NK={north:["ラーンナーのヒジの女王","山のヒョウ","ラップレーの双剣"],isan:["イサーンの蹴りの嵐","クラー平原の女王","重拳の金の絹"],
 central:["チャオプラヤーの女帝","ペッチャブリーのダイヤ","ロッブリーの金の猿"],south:["アンダマンの大波","南海のハヤブサ","サムイ島の嵐"]};
const RG_NFX={north:{name:"山々のヒジ",desc:"カウンターが4%増える · ヒジの威力 +10%",fx:{ctr:.04,dmg:{elbow:.1}}},isan:{name:"平原を開く蹴り",desc:"キック精度 +3% · キック威力 +8%",fx:{hit:{kick:.03},dmg:{kick:.08}}},
 central:{name:"チャオプラヤーのパンチ",desc:"パンチ威力 +10% · 接近戦の防御が上がる",fx:{dmg:{punch:.1},clDef:1}},south:{name:"岸を打つ波",desc:"回避 +1.5% · スタミナ回復が10%速くなる",fx:{evade:.015,regen:.1}}};
/* a returning champion writes again */
const RG_RET={baibua:"マネージャーさん\n\n四地方王座戦が、また巡ってきました。私、まだ北部王者です\n\nこの三年、毎朝ヒジを練習しました。一日も休んでいません。今度は、簡単には譲りませんよ\n\nチェンマイで待っています\n— バイブア",
 tabtim:"マネージャーさん！\n\nタプティムが帰ってきたよ！イサーンのトロフィーは、まだコラートにあるからね。欲しい人は、自分で取りにおいで\n\nこの三年で、バナナの木をいっぱい蹴り倒したんだ。あはは、見せてあげる\n\n— タプティム",
 alicia:"マネージャーへ\n\n中部のトロフィーは、まだ私のものです。驚くことじゃありません\n\nこの三年、一度もカメラをつけずに練習しました。今回はコンテンツじゃありません。Bring your best.\n\n— Alicia",
 chaba:"マネージャー\n\nトロフィー、まだプーケットにある\n\n三年練習した。休んでない\n\n来て\n— チャバー"};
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
      letter:`シリチャイジムのマネージャー様

初めまして、${nm}（${RG0[r].name}の新王者）です。そちらのジムが四つの県のベルトをそろえたと聞きました

前の王者は、そちらのジムへ移りましたね。その選択が正しかったのか、確かめたいんです

待っている場所は、${H0.venue}\n— ${nm}`,
      again:`マネージャーへ

トロフィーはまだ私の手元にあります。準備ができたら、また選手をよこしてください

— ${nm}`,wait:`大丈夫。まずはケガを治して — ${nm}`,
      pre:[n=>`${n}… そちらのジムの試合映像は全部見ました。今日、私を驚かせるものは何もありません`,n=>`この試合、作戦を変えました。ついてこられるなら、どうぞ`,n=>`最後の試合。トロフィーを欲しい気持ちは、どっちが強いかな`],
      win:["戦ってくれてありがとう。次の試合は、もうミスしません","まだ終わってない","…"],lose:["うわさどおり、強いですね","最後の試合は、簡単には譲りません","…"],
      lost:()=>[S("トロフィーはまだ私の手元… でも、そちらのおかげで、もっともっと練習しないといけなくなりました"),{n:"coach",t:"まだ終わりじゃありません。次の挑戦状を待っててください"}],
      cup:(G2,J)=>this.genCup(G2,r,J),night:()=>[]};},
  genCup(G2,r,J){const R=G2.region,me=G2.F[R.champ[r].fid],ed=rgEd(G2),n=(R.hall||[]).filter(h=>h.k==="cup"&&h.r===r).length+1,top=typeof rgTopGirl==="function"?rgTopGirl(G2):null;
    const who=this.spk(r,"happy","fight");
    return [{n:"nar",t:`最終ラウンドのゴングが鳴り、審判が手を上げた。${me?me.name:""}`},{n:"nar",t:`${RG_TITLE[r]} 第${ed}回 · ${J.w}-${J.l}`},
      {n:"npc",who:"司会者",img:"gala_mc_hype",t:`会場の皆さま！王者のトロフィー、${RG0[r].name} 第${ed}回を手にしたのは… ${me?me.name:""}、シリチャイジム！`},
      {...who,t:R.nc&&R.nc[r]?"おめでとうございます。シリチャイジムの強さは、本当にうわさどおりですね":"…また負けちゃいました。でも、今回は前より遠くまで行けました。おめでとうございます"},
      ...(top?[{n:top.id,f:"happy",l:"fight",t:"すごすぎる！うちのジムに、またトロフィーが増えた！"}]:[]),
      {n:"coach",t:`この地方のトロフィー、うちのジムではこれで${n}つ目… チャイじいさんも、自分の目を疑うじゃろうな`}];},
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
  oppName(G,dest){const P=G.region&&G.region.pc&&G.region.pc[dest];return P?rgNm(P,dest):RG_OPP[dest]||"県王者";},
  mtxt(x){return x.m==="ko"?`途中決着の勝ち（ラウンド ${x.rd})`:"判定勝ち";},
  histHTML(P,dest,title){const L=[`年齢 ${P.age}歳 · ${RG_TR[P.tr%RG_TR.length]}`,
      ...P.path.map((x,i)=>`${i?"決勝":"準決勝"}: ${rgNm(x.o,x.o.home||dest)} · ${this.mtxt(x)}`),
      P.reign>1?`王座を防衛 · 第${P.reign}期`:P.prev?`前王者を倒した：${rgNm(P.prev,dest)}`:""].filter(Boolean);
    return `<details class="rg-hist"><summary>${esc(title)}</summary>${L.map(t=>`<p class="meta">${esc(t)}</p>`).join("")}</details>`;},
  /* when the next edition opens (shown once this one is done) */
  nextEdTxt(G){const R=G.region,ed=rgEd(G),done=ed===1?(R.final&&R.final.won?(R.final.wonAbs||gameWeek(G)):null):R.edDone;if(done==null)return "";
    const abs=Math.max((R.startAbs||0)+RG_LOOP.wk,done+RG_LOOP.rest),y=Math.floor((abs-1)/52)+1,w=((abs-1)%52)+1;return ` · 次回：年 ${y} 第${w}週`;},
  loopWeekly(G){const R=G.region,now=gameWeek(G),ed=rgEd(G);
    if(ed===1&&!(R.final&&R.final.won))return;
    const doneAbs=ed===1?(R.final.wonAbs||now):R.edDone;
    if(ed>=2&&(R.cups||[]).length>=4&&!R.edDone){R.edDone=now;G.rep+=2;(R.hall=R.hall||[]).push({k:"ed",ed,season:G.season||1});G.log=G.log||[];G.log.push(`四地方王座戦 第${ed}回：4つのトロフィー達成 · 名声 +2`);}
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
    const lines=RG_ORDER.map(r=>{const N=R.nc[r];return N?`${RG0[r].name}: ${rgNm(N,N.home)} "${RG_NK[r][N.nk%3]}" 新王者（${RG0[r].champ}はシリチャイジムへ移籍）`:`${RG0[r].name}: ${RG0[r].champ} 前回の王者。さらに強くなって帰ってきた`;}).join("\n");
    addMail(G,{kind:"letter",tone:"naka",from:"ナーガ・エナジードリンク",title:`招待状：四地方王座戦 第${ed}回`,
      body:`シリチャイジムのマネージャー様

四地方王座戦 第${ed}回 開幕 · 16本の県ベルトは、各県の予選で新しく決まります。勝者が新しい県王者となり、貴ジムを待っています

地方王者
${lines}

四つの県のベルトをそろえて、これまでどおりトロフィーに挑んでください`});
    G.log=G.log||[];G.log.push(`四地方王座戦 第${ed}回 開幕`);},
});
if(typeof G!=="undefined"&&G&&G.region)REGION.flush(G);
/* v1.91.60 (Man): the closing ceremony's climax is a real cutscene — the hooded Ladda takes the four regional champions apart one by one on the ring (sprites, specials, effects), then the dialogue picks up */
const RG_SHOW=[
 {cid:"baibua",steps:[[200,"cap","バイブアが最初にリングへ上がり、ターサオ流にヒジを構えた"],[900,"sp","A","baibua_special","蓮咲きのバックヒジ"],[2400,"play","miss","A","elbow"],[2500,"cap","ラダが顔を傾けてよける。ヒジは、あごをほんの数ミリかすめただけ"],
   [3100,"sp","B","nl_ladda_sp_superman","毒蛇の一噛み"],[4500,"play","ko","B","punch"],[4600,"cap","バイブアがリングの真ん中に倒れた。ガードを上げる間もなかった"]],end:6200},
 {cid:"tabtim",steps:[[200,"cap","タプティムがロープを跳び越えて入ってくる。誰かが止めるのも待たずに"],[800,"sp","A","tabtim_special","紅玉の跳び蹴り"],[2300,"play","miss","A","kick"],[2400,"cap","ラダは、足が伸びきる前に蹴りの下へ踏み込んだ"],
   [3000,"sp","B","nl_ladda_sp_headkick","首筋への蹴り"],[4400,"play","ko","B","kick"],[4500,"cap","タプティムは空中で回り、コーナーの端に崩れ落ちた"]],end:6000},
 {cid:"alicia",steps:[[200,"cap","アリシアがガードを高く上げる。シャッターを切れるカメラは一台もない"],[800,"sp","A","alicia_special","お姫様アッパーカット"],[2300,"play","miss","A","punch"],[2700,"play","miss","A","punch"],[3000,"cap","ラダは全部のパンチをかがんでかわし、背後へ消えた"],
   [3600,"play","takedown","B","punch"],[4500,"play","tap","B","punch"],[4700,"cap","獲物を後ろから締め上げる… アリシアは五秒で床を叩いた"]],end:6300},
 {cid:"chaba",steps:[[200,"cap","チャバーが攻め込む。一歩も下がらない"],[700,"play","hit","A","punch"],[1100,"play","hit","A","punch"],[1500,"play","hit","A","elbow"],[1700,"cap","ラダは三発もらいながら下がり、背中がロープについた…"],
   [2600,"sp","B","nl_ladda_sp_superman","毒蛇の一噛み"],[3900,"play","takedown","B","punch"],[4400,"play","gnp","B","punch"],[4800,"play","gnp","B","punch"],[5200,"play","ko","B","punch"],[5300,"cap","…そして、その力を使ってチャバーを床へ引き倒した"]],end:6800}];
Object.assign(REGION,{
  playClose(done){if(G.region){delete G.region.closeDare;delete G.region.closeFace;}const S=rgClose(G),i=S.findIndex(x=>x&&x.cut==="ladda"),a=i<0?S:S.slice(0,i+1),b=i<0?[]:S.slice(i+1),opt={bg:"closing_ceremony",look:"fight"}; /* v1.91.74 (Man): tense faces — the casual art has no shocked/sad face, the ring gear does */
    playScene(a,()=>{if(i<0){done();return;}this.laddaShow(()=>playScene(b,done,opt));},opt);},
  laddaShow(done){if(typeof document==="undefined"||typeof FS==="undefined"){done();return;}
    const old=document.getElementById("rg-show");if(old)old.remove();
    const el=document.createElement("div");el.id="rg-show";el.className="rg-show";
    el.innerHTML=`<div class="rgs-in"><canvas width="960" height="540"></canvas><div class="rgs-cap"></div><button class="btn sm rgs-skip">場面を飛ばす ▸</button></div>`;document.body.appendChild(el);
    const cv=el.querySelector("canvas"),cap=el.querySelector(".rgs-cap"),T=[];let fin=false;
    const L={id:"nl_ladda_show",name:"ラダ",sprite:"nl_ladda_hood",canon:false,color:"#3ddc84"};
    const end=()=>{if(fin)return;fin=true;T.forEach(clearTimeout);LOOPS.delete&&LOOPS.delete(FS.render);el.remove();FS.cv=null;done();};
    el.querySelector(".rgs-skip").onclick=()=>{AU.sfx&&AU.sfx("ui");end();};
    const champ=cid=>{const f=G.F[cid];return f?{...f,camp:f.camp==="player"?"rival":f.camp}:{id:cid,name:cid,canon:true};};
    ["nl_ladda_sp_superman","nl_ladda_sp_headkick"].forEach(n=>img(n+".webp"));
    let at=300;
    RG_SHOW.forEach((B,bi)=>{const t0=at;
      T.push(setTimeout(()=>{FS.init(cv,"bg_closing_ceremony.webp",champ(B.cid),L);FS.A.x=FS.A.base=330;FS.B.x=FS.B.base=630;if(bi===0){LOOPS.add(FS.render);startLoops();}AU.sfx&&AU.sfx("bell");},t0));
      B.steps.forEach(st=>T.push(setTimeout(()=>{const now=performance.now();
        if(st[1]==="cap")cap.textContent=st[2];
        else if(st[1]==="sp"){FS.special({side:st[2],mv:{img:st[3],noHit:st[2]==="A"}, /* v1.91.63: the champions' specials miss Ladda — no impact burst on her */name:st[4],head:st[2]==="B"?"ラダ":RG[RG_ORDER.find(r=>RG_CID0[r]===B.cid)].champ},0,now);AU.sfx&&AU.sfx(st[2]==="B"?"kd":"elbow");}
        else if(st[1]==="play"){FS.play({ev:st[2],side:st[3],w:st[4],crit:true},now);AU.sfx&&AU.sfx(st[2]==="miss"?"miss":st[2]==="ko"?"kd":st[4]||"punch");}},t0+st[0])));
      at+=B.end;});
    T.push(setTimeout(()=>{const now=performance.now();FS.init(cv,"bg_closing_ceremony.webp",champ("chaba"),L);FS.A.ko=true;FS.A.down=now-2000;FS.B.win=true;FS.B.anim="win";FS.B.x=FS.B.base=560;cap.textContent="リングの真ん中に、ラダが一人で立っている。黒いフードは、一度もずれなかった";},at));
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
 const AL_BODY1=(G,D)=>[{n:"nar",t:`アリシアが臨時の練習場までついてきた。場所は${D.name}。部屋の隅にカメラを置いて、誰にも話しかけない`},
  A("pout","動画シリーズ『シリチャイジムと四つの県』です。このジムが女子選手をどう扱っているのか、ありのままを見せます。編集なしで"),
  {n:"nar",t:"カメラは午後じゅう回っていた。クルー・デーンが一人ずつバンテージを巻き、マネージャーは全員のケガを表に書いている。カメラに笑えと言われた人は、一人もいなかった"},
  A("sad","…笑えって言われた人、一人もいませんでした",{choice:[
   {t:"「続けて撮っていいよ。どこも切らなくていい」",fx:G2=>rgMeet(G2,"alicia",2),then:[A("flustered","…編集なしって言いました。念を押さなくて大丈夫です")]},
   {t:"水を一本渡す",fx:G2=>rgMeet(G2,"alicia",1),then:[A("pout","お客さんとして来たんじゃありません …でも、ありがとうございます")]}]}),
  A("pout","まだ判断はしません。動画のことは、終わってませんから"),{fx:G2=>{G2.region.alClip=2;}}];
 for(const k of RG.central.prov){const _p=RG_PROV[k];if(!_p)continue;RG_PROV[k]=(G,D)=>{const o=_p(G,D),st=alSt(G);
   if(st===1)o.body=[...AL_BODY1(G,D),o.body[o.body.length-1]];
   else if(st===2)o.body.splice(o.body.length-1,0,A("pout","…勘違いしないでください。動画のこと、忘れてませんから"));return o;};}
 /* the Suphan contract night: she came for Rin, not for you — and isn't ready to watch the full interview yet */
 {const _s=RG_TRIPX.suphan.steps;RG_TRIPX.suphan.steps=G=>{const S=_s(G);if(alSt(G)>=3)return S;
   const at=t=>S.findIndex(x=>x&&x.t===t);let i=at("夜遅くにすみません… リンを貸してもらえますか。一時間だけ");
   if(i>=0){S.splice(i+1,0,A("pout","あなたに会いに来たんじゃありません。リンに会いに来たんです"));i=at("友だち… 記録しました");
     if(i>=0)S.splice(i+1,0,{n:"rin",f:"happy",l:"casual",with:"alicia",t:"もう一つ。マネージャーのインタビューの完全版があります。十四分です。見たければどうぞ"},A("flustered","…今夜はやめておきます。一晩で二つも間違いを認める準備は、できてません"));}
   else S.push(A("pout","…ありがとうございます。でも、動画のことは忘れてませんからね"));return S;};}
 /* the backstage night: she won't call a camp she is angry with, so Mabelle does */
 {const X=RG_SIDE.central,_i=X.intro,_a=X.arrive,_n=X.noT;
  X.intro=(G,D)=>alSt(G)>=3?_i(G,D):[{n:"nar",t:"夜十時。知らない番号から、マネージャーのスマホに音声メッセージが届いた。うしろがひどく騒がしい"},
   {n:"npc",who:"メイベル",t:`シリチャイジムのマネージャーさんですよね！Sportygal のメイベルです。今夜ミニコンサートがあって、場所は${D.name}なんですけど、サセンのグループがロッブリーからずっとアリシアをつけてきてて`},
   {n:"npc",who:"メイベル",t:"アリシアはあのばかげた動画のせいで、そっちに電話しようとしないんです。でも警備は二人だけ。だから、私がかけました！"}];
  X.noT=G=>alSt(G)>=3?_n(G):[{n:"npc",who:"メイベル",t:"…分かりました。自分でなんとかします"}];
  X.arrive=G=>{const S=_a(G);if(alSt(G)<3){const i=S.findIndex(x=>x&&x.n==="alicia"&&x.mk==="came");
    if(i>=0)S[i]={...S[i],t:"ファンに会うとは約束しました。でも楽屋に押し入っていいなんて言ってません！ …マネージャー？どうして来たんですか。あんなこと言ったのに"};}return S;};}
 /* a night out before she knows: not a date, one question */
 {const _d=REGION.dateLines;REGION.dateLines=function(cid,D,dest){if(cid!=="alicia"||alSt(G)>=3)return _d.call(this,cid,D,dest);
   return [{n:"nar",bg:"night_central",t:"アリシアは誘いに『はい』とだけ返信して、十分前に店に着いていた"},
    A("pout","これはデートじゃありません。質問が一つあるだけです"),
    A("sad","本当にそんなふうに思ってないなら、どうして一度も何も言わなかったんですか",{choice:[
     {t:"「あの動画のことを知らなかったんだ。見せてもらうまで」",fx:G2=>rgMeet(G2,"alicia",1),then:[A("flustered","…本当に知らなかったんですか"),{n:"nar",t:"アリシアは長いこと黙っていた。その夜はもう、動画の話をしなかった"}]},
     {t:"「言っても信じないと思った。だから、自分の目で見てほしかった」",fx:G2=>rgMeet(G2,"alicia",1),then:[A("pout","…今、見ているところです。まだ途中です")]}]})];};}
 /* the reveal on Krit's day (when the backstage night came first): the same folder holds the editing order */
 {const _k=rgKritSteps;rgKritSteps=function(G){const S=_k(G);
   if(alSt(G)<3){let i=S.findIndex(x=>x&&x.mk==="read");if(i>=0)S.splice(i+1,0,
      {n:"npc",who:"ミント",img:"mint_flustered",t:"それから… 最後のページです。クリットさんと編集担当のチャット。このジムのマネージャーさんの、インタビュー動画の話です"},
      {n:"nar",t:"『六秒だけ残して切れ。ナーガリーグと契約する前に、アリシアとあのジムを引き離せ』"},
      A("sad","…私がこのジムに怒ったあの動画も、あの人の仕業だったんですね"),A("sad","六秒で、あなたを決めつけました。このジムの人は、私のために扉を守って血を流したのに"));
     i=S.findIndex(x=>x&&x.fx&&!x.n&&!x.choice&&S.indexOf(x)===S.length-1);
     S.splice(i<0?S.length:i,0,A("flustered","…マネージャー、動画のこと、ごめんなさい。みんなの前で、ちゃんと正します"),
      {n:"nar",t:"その夜、アリシアはハヌマーンジムの練習場から配信した。リングライトも、台本もなし"},
      A("happy","みなさん、私は前に、六秒の動画だけでシリチャイジムのことを話しました。私が間違ってました。完全版はこの配信の下に貼ってあります …以上です。練習に戻ります"),
      {fx:G2=>{G2.region.alClip=3;}});}
   else if(G.region.alClip===3){const i=S.findIndex(x=>x&&x.mk==="fired");if(i>=0)S.splice(i,0,A("angry","動画を切ってこのジムを悪者にして、それでも足りなくて、私のスケジュールまで売ったんですね"));}
   return S;};}
}
/* the reveal on its own: two Central provinces in and the backstage night hasn't come — Mint finds the editing order and the full interview */
function rgClipDue(G){const R=G.region;return !!R&&R.alClip===2&&!R.trip&&rgProvN(G,"central")>=2&&!rgKritDue(G);}
function rgClipSteps(G){const A=rgLine("alicia");return [
 {n:"nar",bg:"camp_day",show:[{id:"npc:mint_flustered"}],t:"木曜の夕方。ミント色の髪の女の人が、ジムの柵の柱に隠れて立っていた。タブレットを胸に抱いて、少しずつ顔を出してのぞいている"},
 {n:"npc",who:"ミント",img:"mint_flustered",t:"す、すみません！私はミント、Sportygal のマネージャーです。グループの共有フォルダで、見つけたものがあって …このジムのことです"},
 {n:"npc",who:"ミント",img:"mint",t:"これは、このジムのマネージャーさんのインタビューの完全版です。十四分あります。それからこれは… クリットさんとナーガの広報のチャットです"},
 {n:"nar",t:"チャットの文は、とても短かった。『六秒だけ残して切れ。ナーガリーグと契約する前に、アリシアとあのジムを引き離せ』"},
 {n:"coach",t:"…子どもらを憎み合わせるために動画を切ったか。契約を売るために"},
 {n:"nar",t:"アリシアにメッセージを送った。三十分後、彼女はジムに着いた。練習着のまま、バンテージもまだ巻いたままで"},
 {n:"nar",show:[{id:"alicia",l:"casual"},{id:"npc:mint"}],t:"アリシアはミントのタブレットで完全版を見た。十四分間ずっと、座らずに立ったまま。やがて、半分しか聞いたことのなかった一言が流れた"},
 {n:"nar",t:"『女子選手は顔で売れるって、よく言われます …全然違います。そう言う人は、彼女たちの練習を見たことがないんです』"},
 A("sad","…私が怒ってた六秒は、私たちみんなをかばう言葉の中にあったんですね"),
 A("sad","私、いつも言ってました。みんな一枚の写真だけで私を決めつけるって …それなのに、あなたに同じことをしました",{choice:[
  {t:"「いいよ。女子ムエタイを大事に思ってるから、怒ったんでしょ」",fx:G2=>rgMeet(G2,"alicia",3),then:[A("flustered","…そんなにすぐ優しくしないでください。まだ謝ってもいないのに")]},
  {t:"「クリットさんのこと、これからどうする？」",fx:G2=>rgMeet(G2,"alicia",2),then:[A("angry","まず証拠を全部そろえます。それから、みんなの前で片をつけます。チャットの中だけじゃなくて")]}]}),
 A("flustered","ごめんなさい、シリチャイジムのマネージャー …本当に、ごめんなさい"),
 {n:"nar",t:"その夜、アリシアはハヌマーンジムの練習場から配信した。リングライトも、台本も、スタッフもなし"},
 A("happy","みなさん、何週間か前、私は六秒の動画だけでシリチャイジムのことを話しました。私が間違ってました。完全版はこの配信の下に貼ってあります"),
 A("happy","女子選手を一枚の写真で決めつけないでほしいなら、私もやめなきゃいけません …以上です。練習に戻ります"),
 {n:"nar",t:"配信は四分。シェアの数は、台本のある配信を全部足したより多かった"},
 {n:"npc",who:"ミント",img:"mint",t:"わ、私、もう三回シェアしました…"},
 {fx:G2=>{G2.region.alClip=3;rgMeet(G2,"alicia",2);}}];}

/* Baibua: soft voice, no step back — a Naka crew wants a "poor little camp" sob clip from one of ours */
RG_TRIPX.nan={bg:"fair",steps:G=>{const B=rgLine("baibua"),t=rgTopGirl(G),k=rgInT(G,"kati")?"kati":(t&&t.id)||null,who=k?G.F[k].name:"小さなジムの子";return [
 {n:"nar",t:`ホテルへ戻る前。ナーンの会場前の広場に、ナーガ・エナジードリンクの緑と金のブースがあった。カメラを持ったスタッフが、まっすぐ近づいていく。その先にいるのは、${who}`},
 {n:"npc",who:"ナーガのスタッフ",t:"ちょっとインタビューいいですか。ゼロからはい上がった貧しいジムの話です。少し泣いてもらえます？そういう動画、再生が伸びるんで"},
 ...(k?[{n:k,f:"surprised",l:"casual",t:k==="kati"?"えっ… 私、そんなつもりじゃ…":"…え？"}]:[]),
 {n:"nar",show:[{id:"baibua",l:"casual"}],t:"誰かが答えるより先に、バイブアが間に入って立った。スタッフより頭半分も小さい"},
 B("flustered","すみません… 本当にすみません。でも、その子は嫌がってます。先にカメラを下ろしてもらえますか"),
 {n:"npc",who:"ナーガのスタッフ",t:"バイブアさん、ナーガはこの大会のスポンサーなんですよ。五分だけ—"},
 {n:"nar",t:"バイブアは小さく微笑んで、カメラの横のボタンを押した。メモリーカードを抜き、丁寧にスタッフの手のひらに載せる"},
 B("happy","もう一度、すみません …小さいジムは、貧しいんじゃありません。人が少ないだけです"),
 {n:"nar",t:`スタッフは口を開けたまま固まった。バイブアは一度手を合わせ、そのまま手を引いていく。連れていったのは、${who}。何もなかったように、ジムのみんなのところへ戻ってきた`},
 ...(k==="kati"?[{n:"kati",f:"happy",l:"casual",with:"baibua",t:"バイブア… さっきの、すごくかっこよかったです"}]:[]),
 B("flustered","…足、まだ震えてるんです。誰にも言わないでくださいね",{choice:[
  {t:"「小さいのに、全然下がらなかったね」",fx:G2=>rgMeet(G2,"baibua",3),then:[B("flustered","…リングの上でも下がりません。降りてから、怖かったって気づくんです")]},
  {t:`「守ってくれてありがとう。${who}のこと」`,fx:G2=>{rgMeet(G2,"baibua",2);if(k)add(G2,k,"bond",1);},then:[B("happy","シリチャイジムの人は、みんなで助け合うんですね… 今夜だけ、私もその一人にしてください")]}]}),
 {n:"coach",t:"あの子は声が小さい。だが、言うべき場所を間違えたことはない"}];}};

/* Tabtim × Fah: two loud mouths, two kinds of funny — they meet over the hottest dipping sauce in Khon Kaen */
RG_PAIR.khonkaen="fah";
RG_TRIPX.khonkaen={bg:"night_isan",steps:G=>{const T=rgLine("tabtim");return rgInT(G,"fah")?[
 {n:"nar",t:"その夜のコーンケン。タプティムはジムのみんなを、ケーンナコーン湖のほとりの焼肉鍋の店へ引っぱっていった。店でいちばん長いテーブルを確保"},
 T("happy","辛いの平気な人はこっちおいで！タプティム特製のたれ、唐辛子三十本！"),
 {n:"fah",f:"happy",l:"casual",t:"三十？ファーは四十でもいけるわよ！よこしなさい！"},
 {n:"nar",t:"十分後、二人とも涙をぼろぼろ流していた。でも、どちらも先に箸を置こうとしない"},
 T("happy","あはは、ファーすごい！涙流しながらまだ言い返す人、あたしは友だちって呼ぶことにしてるの",{with:"fah"}),
 {n:"fah",f:"flustered",l:"casual",with:"tabtim",t:"ファー、泣いてないから！ …でも、友だちならなってあげる。タプティムさん、はっきり言うから好き。ファー、はっきり言う人が好きなの"},
 T("happy","あたしも、素直じゃないけど優しい人、好きだよ。あはは",{choice:[
  {t:"二人に冷たいピンクミルクを渡す",fx:G2=>{rgMeet(G2,"tabtim",2);add(G2,"fah","bond",1);},then:[{n:"nar",t:"二人は同じコップを取り合って、同時に吹き出した。店でいちばん大きな笑い声だった"}]},
  {t:"「引き分けだね」",fx:G2=>{rgMeet(G2,"tabtim",1);add(G2,"fah","bond",1);},then:[{n:"fah",f:"pout",l:"casual",t:"なんで引き分けなのよ！次は五十本！"},T("happy","いいよ！")]}]}),
 {fx:G2=>{G2.flags.ttFah=1;}},{n:"nar",t:"帰る前に、ファーとタプティムは連絡先を交換した"}]
 :[{n:"nar",t:"その夜、タプティムはジムのみんなをケーンナコーン湖のほとりの焼肉鍋へ連れていった。作ったたれが辛すぎて、誰も手を出せなかった"},T("pout","辛さであたしに勝てる人、誰もいないの… さみしいなあ"),{fx:G2=>rgMeet(G2,"tabtim",1)}];}};
/* Tabtim's brother Nil sides with the drunk who says women only fight for show — Fah tells him off, Ploy says one line, Tabtim keeps the answer for the ring */
{const X=RG_SIDE.isan,_a=X.arrive;X.arrive=G=>{const S=_a(G),i=S.findIndex(x=>x&&x.n==="tabtim"&&x.mk==="nil");if(i<0)return S;
  const fah=rgInT(G,"fah"),ploy=rgInT(G,"ploy"),ex=[];
  if(fah)ex.push({n:"fah",f:"angry",l:"casual",t:"ちょっと！それでも兄貴なの！自分の妹をばかにする人と一緒になって笑うなんて！ファー、そういう男がいちばん嫌い！"},
   {n:"npc",who:"ニン兄ちゃん",img:"nil_smirk",t:"どこのガキが吠えてんだ"},{n:"fah",f:"angry",l:"casual",t:"今すぐリングに上がれるガキよ！試してみる！？"});
  if(ploy)ex.push({n:"ploy",f:"pout",l:"casual",t:G.flags.ployKorat?"ブリーラムで、こっちのコラートのパンチはまだ本物かって聞かれた。あの夜、ミットを持ってくれたのは、あんたの妹だよ …本物がどんなものか、あの子がいちばんよく知ってる":"名字がリングに上がるわけじゃありません。上がるのは、本人です"});
  if(ex.length)ex.push({n:"tabtim",f:"flustered",l:"casual",t:"…ありがと。でもニン兄ちゃんのことは、いつかあたしがリングの上で答えるから"});
  S.splice(i+1,0,...ex);return S;};}

/* Chaba: hard to read, clingy underneath */
RG_DATEP.chaba.push(
 G=>[{n:"nar",bg:"night_south",t:"海辺の夜市。肩がぶつかるほどの人混み。チャバーは黙って前を歩き、それから振り向きもせずに手を伸ばして、マネージャーの服のすそをつかんだ"},
  {n:"chaba",f:"flustered",l:"casual",t:"…人、多い。はぐれる"},{n:"nar",t:"市場の端まで来た。もう人はほとんどいない。それでも、チャバーは離さなかった"},{n:"chaba",f:"happy",l:"casual",t:"…まだ、多い"}],
 G=>[{n:"nar",bg:"night_south",t:"夜十一時。チャバーから一言だけ届いた。「ひま？」。一分後、「なんでもない」。さらに一分後、「…ちょっと下りてきて」"},
  {n:"nar",t:"チャバーがホテルの前に座って待っていた。カオヤムを二包み持って"},{n:"chaba",f:"flustered",l:"casual",t:"…一人で食べても、おいしくない"}]);
RG_CHAT.chaba.push({id:"cb_cling",x:[
 ["…ひま？",[["ひまだよ。どうしたの",2,"…なんでもない。ひまか、知りたかっただけ"],["ちょっと忙しい",1,"…うん。じゃあ、それだけ"],["どうして？",1,"言わない"]]],
 ["今日、お兄ちゃんの時計、直った。自慢する人、いない",[["自慢してよ",2,"（写真が十枚届いた。全部同じ角度）"],["すごいね",2,"…知ってる。でも、言ってほしかった"],["ならいいわ",0,"…ふうん"]]],
 ["もう寝る …もっと話したいわけじゃない",[["じゃあ、あと五分話そう",2,"…十分でもいい"],["いい夢だね",1,"…おやすみ"],["わかった",0,"…"]]]]});
/* v1.91.275 (story pass): chats that assume something has happened wait for it — Chaba writes about Mali only after the pier,
   Alicia about Rin only after the Suphan night, and Alicia's chats at all only once she knows the clip was cut */
{const g=(c,id,f)=>{const t=(RG_CHAT[c]||[]).find(x=>x.id===id);if(t){const w=t.when;t.when=G=>(!w||w(G))&&f(G);}};
 g("chaba","cb_mali",G=>!!(G.flags&&G.flags.chabaMali));g("alicia","al_rin",G=>!!(G.flags&&G.flags.rinAlicia));
 for(const t of RG_CHAT.alicia)g("alicia",t.id,G=>alSt(G)>=3);}

/* v1.91.277 (story pass 2): Chaba's after-cup letter mentions the eleven letters only once she and Mali have made up ·
   the Suphan contract night speaks of Mr. Krit in the past once he is fired */
{const P=RG_POST.south,P0="マネージャー\n\nナーガに言った。お兄ちゃんを使った広告、外してって\n\n外してくれた\n\nお兄ちゃんが、シリチャイジムにありがとうって。車いすでリングの横から見た日が、船が転覆してから、いちばんいい日だったって\n\nトロフィーは、もうマネージャーのところ。大事にして\n\n— チャバー";RG_POST.south=G=>(G.flags&&G.flags.chabaMali)?P:P0;}
{const _s=RG_TRIPX.suphan.steps,M=[["ナーガリーグの契約書の草案です。個人マネージャーはすごくいい話だから、今週中にサインしろって。契約書を読むの、得意ですよね？見てもらえませんか","これ、ナーガリーグの契約書の下書きです。ナーガの広報が部屋まで持ってきました。すごくいい話だから、今週中にサインしてって。契約書を読むの、得意ですよね。見てもらえませんか"],["…三十パーセント。十年。永遠に。私のマネージャーは「業界の標準」だって言ってました","…三十パーセント。十年。ずっと。クリットさんは「業界の標準」だって言ってました"],["ナーガリーグの契約書です。個人マネージャーに、今週中にサインしろって言われて …14.3条を読み上げてもらえませんか。自分で読んだら、手が震えてしまって","ナーガリーグの契約書です。広報が、今週中にサインしてって …14.3条を、読み上げてもらえませんか。読んだら、手が震えてしまって"]];
 RG_TRIPX.suphan.steps=G=>{const S=_s(G);if(!rgKritOut(G))return S;return S.map(x=>{if(!x||typeof x.t!=="string")return x;for(const [a,b] of M)if(x.t===a)return {...x,t:b};return x;});};}
/* v1.91.278 (Man): every champion joins with her knot untied — if the player missed Tabtim's or Chaba's key scene on the road,
   a short version plays the night she moves in (never locks the join, never repeats for players who saw the full scene) */
function rgJoinMend(G,cid){const F=G.flags||(G.flags={}),S=[];
  if(cid==="tabtim"){
    if(F.ttJab&&!F.ployKorat&&!F.ttMend&&rgIn(G,"ploy"))S.push(
      {n:"nar",t:"最初の夜。タプティムはプロイの部屋の前に長いこと立っていた。ノックしようとして手を上げ、下ろす。それを三回"},
      {n:"tabtim",f:"flustered",l:"casual",with:"ploy",t:"プロイ… あの日、車の中で聞いたこと。コラートのパンチはまだ本物かって。あれ、取り消すね。ほんとに、聞く相手を間違えた"},
      {n:"ploy",f:"pout",l:"casual",with:"tabtim",t:"…取り消せないよ。もう聞いちゃったんだから"},
      {n:"ploy",f:"happy",l:"casual",with:"tabtim",t:"明日の六時、ミット持ちに来て。そしたら答えは自分で分かるよ"},
      {n:"nar",t:"次の朝、すさまじいパンチの音でジムじゅうが目を覚ました。続いてタプティムの叫び声。「本物だ！ほんとのほんとに本物だ！」"},
      {fx:G2=>{G2.flags.ttMend=1;add(G2,"ploy","bond",1);}});
    if(!F.ttFah&&rgIn(G,"fah"))S.push(
      {n:"nar",t:"最初の夕ご飯。タプティムがソムタムの臼を食卓の真ん中に置いた。「唐辛子三十本。挑戦する人は？」"},
      {n:"fah",f:"happy",l:"casual",t:"三十？ファーは四十でもいけるわよ！よこしなさい！"},
      {n:"nar",t:"十分後、二人は涙をぼろぼろ流していた。でも、どちらも先にスプーンを置こうとしない"},
      {n:"tabtim",f:"happy",l:"casual",with:"fah",t:"あはは、素直じゃないけど根性ある人、あたしは友だちって呼ぶことにしてるの"},
      {n:"fah",f:"flustered",l:"casual",with:"tabtim",t:"ファー、泣いてないから！ …でも、友だちならなってあげる。タプティムさん、はっきり言うから好き"},
      {fx:G2=>{G2.flags.ttFah=1;add(G2,"fah","bond",1);}});}
  if(cid==="chaba"&&!F.chabaMali&&rgIn(G,"mali")){
    if(!F.cbQuit)S.push({n:"mali",f:"surprised",l:"casual",with:"chaba",t:"ちょっと待ってください… チャバーさん？チャイヤーでお隣だった、チャバーさんですよね！"},{n:"chaba",f:"flustered",l:"casual",with:"mali",t:"…覚えてたんだ"});
    S.push({n:"nar",t:"リュックを部屋へ運ぶとき、マリはチャバーの鞄の横のポケットに、輪ゴムでとめた封筒の束を見つけた。全部、マリ宛てだった"},
      {n:"chaba",f:"flustered",l:"casual",with:"mali",t:"…十一通。プーケットに引っ越してから書いた。一度も出してない"});
    if(F.cbQuit)S.push({n:"chaba",f:"sad",l:"casual",with:"mali",t:"ムエタイやめてって言ったのは… 毎日、車いすのお兄ちゃんを見てたから。マリが弱いからじゃない"});
    S.push({n:"mali",f:"sad",l:"casual",with:"chaba",t:"チャバーさんがいなくなってから、マリ、毎日夕方、家の前で待ってたんですよ"},
      {n:"chaba",f:"sad",l:"casual",with:"mali",t:"…知ってる。ごめん"},
      {n:"nar",t:"マリは手紙の束をぎゅっと抱きしめ、それからチャバーごと抱きしめた。チャバーはしばらく動かなかった。やがて手を上げて、マリの頭を二度なでた"},
      {n:"chaba",f:"happy",l:"casual",with:"mali",t:"…泣き虫。変わってない"},
      {fx:G2=>{G2.flags.chabaMali=1;add(G2,"mali","bond",2);}});}
  return S;}
{const _j=REGION.joinSteps;REGION.joinSteps=function(G,cid){const S=_j.call(this,G,cid),M=rgJoinMend(G,cid);if(!M.length)return S;
  const i=S.findIndex(x=>x&&x.t==="今週、シリチャイジムに新しい仲間が増えました"),J=RG_JOIN[cid],k=i<0?S.length:i+1+((J&&J.arrive)||[]).length;S.splice(k,0,...M);return S;};}
/* her letter no longer assumes she and Mali are already talking */
{const J=RG_JOIN.chaba,L=J.letter;Object.defineProperty(J,"letter",{configurable:true,get(){const g=typeof G!=="undefined"?G:null;
  if(!g||(g.flags&&g.flags.chabaMali))return L;return L.replace("マリが、隣の部屋まだ空いてるって",rgIn(g,"mali")?"マリの隣の部屋、まだ空いてるって聞いた":"ジムにまだ空き部屋があるって聞いた");}});}
/* v1.91.279 (Man): Khun Krerk comes to the camp himself to hire Rin as the Naka League's head analyst — two weeks after his dinner, once, if Rin is in the camp */
{const _c2=rgCup2;rgCup2=G=>{if(G.region)G.region.c2Abs=gameWeek(G);return _c2(G);};}
function rgRinOfferDue(G){const R=G.region;if(!R||!R.c2||R.rinOff||R.trip||!rgIn(G,"rin")||isAway(G,"rin"))return false;const now=gameWeek(G);if(R.c2Abs==null)R.c2Abs=now;return now>=R.c2Abs+2;}
function rgRinOfferSteps(G){const R=G.region;return [
 {n:"nar",bg:"camp_day",show:[{id:"npc:krerk"}],t:"木曜の午後、長い黒塗りの車がジムの前に停まった。クルーク氏が自分で降りてきた。お供はいない。会いに来た相手は、マネージャーではなかった"},
 {n:"npc",who:"クルーク氏",t:"こんにちは。リンさんと十分ほどお話しさせてください。マネージャーも、どうぞ一緒に聞いてください。隠すことは何もありません"},
 {n:"npc",who:"クルーク氏",t:"四地方の戦いで、このジムの練習計画を全試合分読みました。誰が書いたのか、うちの者には分からなかった。ファイルの最後に、あなたの名前を見つけるまでは"},
 {n:"npc",who:"クルーク氏",t:"ナーガには研究室も、医師も、選手三千人分のデータもあります。あなたに、ナーガリーグの分析チームを率いてほしい。給料は、好きな額を書いてください"},
 {n:"rin",f:"surprised",l:"casual",t:"…三千人"},
 {n:"nar",t:"リンはいつもより長く黙っていた。手の中のペンが、回るのをやめている",choice:[
   {t:"何も言わず、リンに自分で決めてもらう",fx:G2=>{add(G2,"rin","bond",2);add(G2,"rin","trust",2);},then:[{n:"nar",t:"リンは一度だけこっちを振り返り、それからクルーク氏に向き直った"}]},
   {t:"「リンはここにいる」",fx:G2=>{add(G2,"rin","bond",1);},then:[{n:"rin",f:"flustered",l:"casual",t:"…マネージャー、自分で答えさせてください"}]}]},
 {n:"rin",f:"happy",l:"casual",t:"ありがとうございます。三千人分のデータは、本当にとても興味深いです"},
 {n:"rin",f:"happy",l:"casual",t:"でも、私のデータは数字から始まったものではありません。疲れると左を蹴りたがる人。怖いときに笑う人。それが分かるのは、カメラに映ったからではなく、毎朝みんなを見ているからです"},
 {n:"rin",f:"sad",l:"casual",t:"それに、14.3条を読みました。誰かのためにあんな条文を書く人には、なりたくありません"},
 {n:"npc",who:"クルーク氏",t:"そうお答えになると、分かっていました。うちのデータにも出ていましたから …ただ、ご本人の口から聞きたかったんです"},
 {n:"nar",t:"彼は緑と金の名刺を机に置いた。「この話に期限はありません」。そして歩いて車に戻っていった"},
 {n:"nar",t:"リンは名刺を手に取り、長いこと眺めてから、手帳の最後のページに挟んだ"},
 {n:"rin",f:"flustered",l:"casual",t:"…もしものために取っておくわけではありません。データとして取っておくんです"},
 {n:"rin",f:"happy",l:"casual",t:"三千人ですか… このジムには、ほんの数人しかいません。でも、まだ誰一人、書き終わっていないんです"},
 {fx:G2=>{G2.region.rinOff=1;add(G2,"rin","bond",3);const f=G2.F.rin;if(f)f.morale=Math.min(100,(f.morale||0)+5);}},
 {n:"nar",t:"リン 士気 +5"}];}

/* v1.91.279 (Man): a champion who joins the camp, or grows close to the manager, brings her home camp in as an ally —
   kept in the save now (R.ally[cid] = {abs, why}) for the branch-camp system later */
const RG_ALLY_MEET=20; /* meet 20 ≈ closeness 60 */
function rgAllySync(G){const R=G.region;if(!R)return;R.ally=R.ally||{};const now=gameWeek(G);
  for(const r of RG_ORDER){const cid=RG_CID0[r];if(R.ally[cid])continue;const why=R.joined&&R.joined[cid]?"join":(R.champ&&R.champ[r]&&R.champ[r].state==="won"&&((R.meetPk||{})[cid]||(R.meet||{})[cid]||0)>=RG_ALLY_MEET)?"bond":null; /* v1.91.282 (playtest): only once her cup is decided — she was turning ally on the first trip, while still the rival */
    if(why){R.ally[cid]={abs:now,why};(G.log=G.log||[]).push(`提携成立：${RG[r].champ}のジムがシリチャイジムのパートナーになった`);}}}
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
const rgdBond=(G,c,n)=>{add(G,c,"bond",n);return [{n:"nar",t:`親密度：${G.F[c].name} +${n}`}];};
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
   ["今日カティに、練習中に「すみません」って十七回言ったって言われました",[["数えてたの？",1,"カティが数えてたんです …それで、夕方じゅうからかわれました"],["練習相手に謝らなくてもいいんだよ",2,"わかってるんですけど、考えるより先に、口が言っちゃうんです"],["礼儀正しいのはいいことだよ",0,"…礼儀正しすぎて、カティに笑われました"]]],
   ["父のジムで私が何か失敗すると、父がお客さんに謝らなきゃいけなくて。だから私、いつも父より先に謝ってたんです",[["ずっと、お父さんの代わりに背負ってきたんだね",2,"…はい。今、言われて初めて気づきました"],["お父さんは、そんなふうに思ってほしくなかったと思うよ",2,"父にもそう言われました。でも、癖になっちゃって"],["いい癖だよ",0,"…はい"]]],
   ["明日は、謝った回数を数えてみます。十回より少なかったら、カオソーイをおごってくださいね",[["いいよ、決まり",2,"約束ですよ！明日は一日じゅう、口をつぐんでます"],["十回を超えたら？",1,"…そのときは私がおごります。どっちにしても、一緒にカオソーイですね"],["自分で数えてよ",0,"はい…"]]]]},
  {id:"bbd_camp",x:[
   ["父から電話がありました。家のジムに練習に来る子が三人だけになって、父、閉めようかって",[["君は閉めてほしい？",2,"…閉めてほしくないです。でも、私はもうそこにいないから、言う権利がなくて"],["三人でも、立派なジムだよ",2,"…父も、ジムに子どもが私だけだった頃、同じことを言ってました"],["閉めてもいいんじゃない？",0,"…はい"]]],
   ["あの三人、ジムの前のソムタム売りのおばさんの孫なんです。最初のキックは、私が教えました",[["きっとブア先生に会いたがってるよ",2,"…ブア先生。そんなふうに呼ばれたこと、一度もなかったです"],["子どもたちのこと、覚えてるんだね",1,"全員覚えてます。いちばん小さい子は、左のキックが全然できなくて"],["あの辺、子どもは多いの？",1,"多いです。でもみんなゲームに行っちゃって"]]],
   ["月に一度、教えに帰ったら、このジムを捨てたって思いますか？",[["全然。家が二つあってもいいんだよ",2,"…二つの家。その言葉、覚えておきますね"],["練習に響かなければ、行っていいよ",1,"響かせません。約束します"],["考えさせて",0,"…はい。待ってます"]]]]},
  {id:"bbd_tinjok",x:[
   ["新しいティーンチョックの布、三列まで刺しました。いつもより遅いんです",[["どうして遅いの？",1,"…言いません"],["誰のために刺してるの？",2,"…秘密です。もう聞かないでくださいね"],["売り物にするの？",0,"売りません"]]],
   ["祖母が言ってました。誰かに贈る布は、その人を想ってるときだけ刺しなさいって。そうしないと、きれいな柄にならないって",[["じゃあ、きっとすごくきれいな柄だね",2,"…そんなこと言われたら、一針まちがえちゃったじゃないですか"],["おばあちゃん、きれいなこと言うね",1,"祖母はタイルー族で、何でも詩みたいに話すんです"],["ちょっと迷信っぽいね",0,"…迷信じゃないです。本当なんです"]]],
   ["この布ができたら… 何でもないです。忘れてください",[["いつまででも待つよ",2,"…本当に待っててくれますか？じゃあ、ゆっくり続けますね"],["話してよ",1,"話しません。まだ、そのときじゃないです"],["わかった",0,"またしても、うちの"]]]]},
  {id:"bbd_camera",x:[
   ["ムエタイの雑誌が、北部王者で表紙を撮りたいって。私、全然行きたくなくて",[["嫌なら断っていいんだよ",1,"…でも、父が表紙の私を見たがってるんです"],["カメラが怖い？",2,"じろじろ見られるのが怖いんです。子どもの頃、初めての試合に負けて泣いてる写真を撮られて、村じゅうに広められたことがあって"],["行きなよ。有名になれるよ",0,"…有名になりたくないです"]]],
   ["あの写真、まだ隣のおじさんのフェイスブックにあるんです。消してって、もう三回お願いしました",[["そんなつらい目にあって、ごめんね",2,"…マネージャーさんのせいじゃないです。でも、代わりに謝ってくれて、ありがとうございます"],["泣いてる子どもの写真もかわいいけどね",0,"…かわいくないです"],["おじさんに話してみようか？",1,"大丈夫です。もう消してくれました …今日、マネージャーさんに話したあとに。偶然ですね"]]],
   ["どうしても撮るなら、練習中を撮ってほしいです。カメラを見なくていいやつ",[["もちろん。一緒に頼みに行こう",2,"…一緒に来てくださいね。一人じゃ、言えないから"],["一枚くらいカメラを見てもいいんじゃない？",1,"一枚だけですよ"],["向こうの好きにさせなよ",0,"…はい"]]]]},
  {id:"bbd_mother",x:[
   ["お昼休みに母から電話が来ました。人工の滝の音が、母の声より大きいんです",[["お母さん、よく働くね",2,"もう二十年です。一日に八人揉んで、母の手、私のパンチより硬いんですよ"],["お母さんに会いたい？",2,"…会いたいです。母は忙しくて、なかなか長く話せなくて"],["どこのスパ？",1,"家の蓮の池のそばのスパです。ご案内しますよ。母がただで指圧してくれます"]]],
   ["最近知ったんです。母がスパを始めたのは、父のジムに借金があったからだって。私がまだ小さい頃",[["お母さん、君に責任を感じてほしくなかったんだね",2,"…はい。母、本当にそう言ってました"],["今は君がお母さんを助けてるよ",2,"毎月、出場料の半分を母に送るんです。そうしたら毎月、半分送り返してきます"],["借金は返し終わった？",1,"ずっと前に返しました。今はスパのお部屋、いつも満員です"]]],
   ["母が、マネージャーさんは肩がこってないかって。揉んであげるって",[["すごく揉んでほしい",2,"…母、いちばんいい部屋を用意するって。私も行きます"],["お母さん、こっちのこと知ってるの？",1,"電話するたびに、マネージャーさんのこと話してるんです …何を話してるかは、言いません"],["どういたしまして",0,"母、すねちゃいますよ"]]]]},
  {id:"bbd_kati",x:[
   ["カティと私、同じターサオ流なのに、カティはキックが速くて、私はヒジが堅いんです",[["ちょうど補い合ってるね",2,"…はい。カティのおじいちゃんと父も、同じことを言ってました"],["どっちが強いの？",0,"…答えません。カティが隣でチャットを読んでるので"],["よく一緒に練習する？",1,"毎朝です。カティ、毎日私より早起きなんですよ"]]],
   ["カティが、毎朝三つ編みを手伝ってって。私、一人っ子だから、妹がいたことなくて",[["いいお姉さんだね",2,"…頑張ります。明日は、もっときれいに編みますね"],["気に入った？",1,"うれしいです。もう一つの家みたいで"],["カティはみんなの妹だよ",1,"…はい。でも、私には特別って思うことにします"]]],
   ["私とカティが大きな試合で当たっても、マネージャーさんは悩まないでくださいね。私たち、もう話し合ってるので",[["何を話し合ったの？",1,"全力で戦って、負けても泣かないこと …先に泣くのは、たぶん私です"],["全部のラウンドを見るよ",2,"…二人とも、見てくださいね"],["当たらないといいけど",0,"…はい"]]]]},
  {id:"bbd_mist",x:[
   ["朝五時、霧が濃くてリングも見えません。もうジムのまわりを三周走りました",[["柱にぶつからないでね",1,"もう一本ぶつかりました。マンゴーの木に"],["霧の写真を送ってよ",2,"…送りました。私も写ってますけど、霧で顔が隠れてます"],["寒い？",1,"寒いけど、好きです"]]],
   ["家では毎朝、田んぼから霧が上がるんです。父が、霧は山の毛布だって",[["お父さん、詩人だね",2,"…父は気づいてませんよ。伝えておきますね"],["家が恋しいの？",1,"少しだけです。ここにも霧があります"],["霧は湿気でできるんだよ",0,"…マネージャーさん、ロマンがないですね"]]],
   ["明日もまた霧が出たら、一緒に走ってくれますか？",[["いいよ、五時に会おう",2,"…マンゴーの木で待ってますね。私がぶつかった木です"],["五時は無理。五時半で",1,"五時半でも、霧はまだありますよ"],["寝てるほうがいいな",0,"…はい"]]]]},
  {id:"bbd_kammuang",x:[
   ["マネージャーさん、「ムアンチャイ」って、どういう意味か知ってますか？",[["楽しいって意味だよね？",2,"そうです！すごいですね"],["ふらふらするって意味？",0,"ふふ、違いますよ。心が幸せって意味です"],["教えて",1,"ムアンチャイは、心が楽しくて、幸せってことなんです"]]],
   ["今日はもうひとつ。「キットゥーンハー」は、会いたいって意味です",[["キットゥーンハー、こっちもだよ",2,"…マネージャーさんに北の言葉で言われると、顔が熱くなります"],["標準語よりかわいく聞こえるね",1,"私のふるさとの言葉、やわらかいんですよ"],["覚えるのが難しいね",0,"少しずつ覚えましょうね"]]],
   ["マネージャーさんが父に北の言葉で話したら、父、絶対大好きになりますよ",[["じゃあ、毎日練習しないと",2,"…毎日教えますね。一日に一語"],["笑われるだけだと思うよ",1,"先に発音を笑って、それから気に入りますよ"],["お父さん、怖い？",1,"父は優しいですよ。顔が怖いだけです"]]]]},
  {id:"bbd_khaosoi",x:[
   ["市場の裏の、私の秘密のカオソーイ屋さん、おばさんがもうお店をやめるそうです",[["閉まる前に一緒に食べに行こう",2,"…行きましょうね。窓際の席、取っておきました"],["どうしてやめるの？",1,"おばさん、もう八十歳なんです。お孫さんがバンコクに連れていくって"],["ほかにもお店はたくさんあるよ",0,"…同じじゃないです"]]],
   ["おばさんに、カレーペーストの作り方を教えてもらいました。でも機械は使わないで、自分でつくようにって",[["君なら自分でつけるよ",2,"ムエタイの腕ですから。三時間ついても疲れません"],["つくの、手伝おうか？",2,"…手伝ってくださいね。二人のほうが早いです"],["できあいを買うほうが楽だよ",0,"…だめです。おばさんにばれます"]]],
   ["おばさんのカオソーイが作れるようになったら、秘密のお店はまだ続くんです。うちのジムの台所で",[["ジムのみんながお客さんの、秘密のお店だね",2,"…はい。秘密は、うちのジムの中だけです"],["おばさんと同じくらいおいしくないとね",1,"同じになるまで練習します"],["たくさん作ってね",1,"一週おきの日曜に作ります"]]]]},
  {id:"bbd_elbow2",x:[
   ["今日、初めて謝らないでヒジを返しました。相手のほうが、私よりびっくりしてました",[["パイリンが誇らしいよ",2,"…はい。私も、少しだけ誇らしいです"],["ヒジ、ちゃんと当たった？",1,"当たりました。でも、心の中でこっそり謝りました"],["けがに気をつけてね",0,"痛くないです。ヘッドガードをつけてましたから"]]],
   ["クルー・デーンが、迷わなくなったからヒジが速くなったって",[["迷いは、失った半秒なんだよ",2,"…私が謝ってた半秒ですね"],["クルー・デーンはめったにほめないよ",1,"もう書いておきました"],["本当に強くなったね",1,"ありがとうございます"]]],
   ["「蓮の開花」のヒジは、父が蓮の花が開くのを見て考えたんです …蓮は、咲くときに謝ったりしませんよね",[["きれいな言葉だね",2,"…自分で考えたんです。サンドバッグを蹴りながら"],["蓮は、咲くときに咲くものだよ",1,"またしても、うちの"],["「蓮の開花」ってどういう意味？",0,"蓮が咲く、って意味です"]]]]},
  {id:"bbd_rain",x:[
   ["一日じゅう雨で、窓のそばで刺してました。雨の音、祖母の機織りの音に似てます",[["雨の音、送ってよ",2,"…録音、送りました。三分です。飛ばさないで聴いてくださいね"],["どこまで刺した？",1,"五列目です …相変わらず、ゆっくり"],["雨なら屋内で練習しなよ",0,"今日はお休みの日です"]]],
   ["子どもの頃、雨が降ると父のジムは雨漏りして。父と二人で、洗面器を十二個並べて水を受けたんです",[["もう屋根は直したの？",1,"直しました。私の初試合の出場料で"],["あったかい話だね",2,"…あったかかったです。水が垂れるたびに、父がお話を聞かせてくれました"],["大変だったね",0,"大変じゃないです。楽しかった"]]],
   ["シリチャイジムの屋根が雨漏りしたら、洗面器、十二個ありますよ",[["じゃあ、屋根は任せたよ",2,"…任せてください。一滴も逃しません"],["漏れないといいね",1,"私もそう思います"],["どうして持ってきたの？",0,"…念のためです"]]]]},
  {id:"bbd_letter",x:[
   ["最初の契約の手紙、まだ持ってます。紙がどんどん薄くなって",[["どうして薄くなるの？",1,"…一行、何度も消してるから"],["毎日読んでるの？",2,"毎日じゃないです …家が恋しい日に"],["捨てちゃいなよ",0,"捨てません"]]],
   ["消した行は、夜中の二時に書いて、三時に消しました",[["何て書いたの？",1,"…まだ言いません"],["二時は、本音の時間だね",2,"…はい。でも三時は、怖くなる時間です"],["早く寝てね",0,"…はい"]]],
   ["いつか、その行に何て書いたか言いますね。約束です",[["待てるよ",2,"…長くは待たせませんから"],["今、教えてよ",0,"だめです"],["すごく知りたい",1,"…我慢してくださいね"]]]]},
  {id:"bbd_alms",x:[
   ["今朝、ジムの前で托鉢のお坊さんにご飯を差し上げました。私の村で出家したお坊さんが、この近くのお寺にいるんです",[["偶然だね",1,"お坊さん、私のことを覚えてて。まだよく謝ってるかって聞かれました"],["明日、一緒に差し上げよう",2,"…もち米を多めに炊いておきますね"],["早起きだね",0,"毎日五時に起きてます"]]],
   ["お坊さんが、よく謝る人は、人の場所を取ってしまうのが怖い人なんだって",[["君にはいつだって、君の場所があるよ",2,"…覚えておきます"],["お坊さん、はっきり言うね",1,"出家する前、ムエタイをしてたんですよ"],["深い言葉だね",1,"一日じゅう考えてました"]]],
   ["ジムのみんなが大けがをしませんようにって、お願いしたんです …あと、もう一つ。言いません",[["二つ目、きっと叶うよ",2,"…叶ったら、言いますね"],["教えてよ",0,"言いません"],["自分のためのお願いもしなよ",2,"…二つ目が、私のお願いなんです"]]]]},
  {id:"bbd_gloves",x:[
   ["私の最初のグローブ、父が市場で中古を買ってくれたんです。革が全部はげちゃったけど、まだ取ってあります",[["そのグローブ、いろんな話が詰まってそうだね",2,"十二試合です。三敗九勝"],["新しいのを買って、お父さんに見せる？",1,"父は、古いほうがいいって言うんです"],["もう捨てていいんじゃない？",0,"…捨てません"]]],
   ["マネージャーさんは、古い物を取っておきますか？",[["意味のある物は、全部取っておくよ",2,"…私も、意味のあるものになれますか？冗談ですよ"],["あんまり取っておかないかな",1,"じゃあ、代わりに私が取っておきますね"],["領収書なら取ってあるよ",0,"ふふ"]]],
   ["このジムの新しいグローブ、手首に小さく名前を刺しゅうしてもいいですか？",[["いいよ。ジムの名前も入れていいよ",2,"…両方刺しますね。家の名前と、このジムの名前と"],["どうして刺しゅうするの？",1,"なくさないためです …それと、刺したいからです"],["いらないよ",0,"…はい"]]]]},
  /* when she is yours */
  {id:"bbd_l1",need:G=>rgdL(G,c),x:[
   ["私、まだ恋人って言葉に慣れなくて。言うたびに顔が熱くなるんです",[["急いで慣れなくていいよ",2,"…少しずつ慣れますね"],["何度も言えば慣れるよ",1,"恋人、恋人、恋人 …慣れません。もっと熱くなりました"],["じゃあ、ほかの呼び方にしよう",1,"…まずは、今までどおりマネージャーさんで"]]],
   ["カティに、いつからマネージャーさんを好きなのって聞かれて、答えられませんでした",[["じゃあ、いつからなの？",2,"…父のノートを、両手で受け取ってくれたときです"],["カティには秘密って言っておいて",1,"言ったんです。そしたらカティ、もっとしつこくなって"],["答えなくてもいいよ",0,"またしても、うちの"]]],
   ["今夜、二列も刺せました。始めてからいちばん速いです",[["どうして速くなったの？",2,"…できあがったら、そばにいる理由がなくなるのが怖かったんです。今は、もう怖くないから"],["遅くまで刺さないでね",1,"十一時に寝ますね"],["すごいね",0,"ありがとうございます"]]]]},
  {id:"bbd_l2",need:G=>rgdL(G,c),x:[
   ["父が、いつまたマネージャーさんを連れてご飯に来るのって。ネームを漬けて待ってます",[["今週の土曜に行こう",2,"…今すぐ父に伝えますね"],["お父さん、ネームを自分で作るの？",1,"祖父のレシピです。すごく酸っぱいんです"],["時間ができたらね",0,"…はい。父は待ってくれますよ"]]],
   ["マネージャーさんにブアって呼ばれるの、好きです。たくさん呼んでくださいね",[["ブア",2,"…はい"],["咲いたブア",1,"からかっちゃだめです！"],["いいよ",1,"またしても、うちの"]]],
   ["誰にも行き先を知られない日が、一日ほしいです。二人だけの",[["ドイ・インタノンに行こう",2,"…霧が出る頃にしましょうね。お弁当を作っていきます"],["静かに朝市へ行こう",1,"あの市場、全部のお店に知り合いがいるんです。静かには難しいかも"],["どうせみんなにばれるよ",0,"…はい"]]]]},
  {id:"bbd_l3",need:G=>rgdL(G,c),x:[
   ["今日、大会で恋人はいるのって聞かれて、いますって答えました。しかも、謝りませんでした",[["えらい、ブア",2,"…私、成長しましたね"],["どうして聞かれたの？",1,"電話番号を聞きたかったみたいです。だめですって言いました"],["どうして謝るの？",0,"…癖なんです"]]],
   ["私がマネージャーさんの嫌なことをしたら、はっきり言ってくださいね。怒りませんから",[["君も、はっきり言ってくれていいよ",2,"…やってみます。一つ目。マネージャーさんは夜更かししすぎです"],["まだ何もないよ",1,"変ですね。あると思ってました"],["わかった",0,"またしても、うちの"]]],
   ["あのティーンチョックの布、あと三列です",[["急がなくていいよ",2,"…急いでません。でも、逃げるためにゆっくりするのも、やめました"],["できたら誰にあげるの？",1,"まだ聞くんですか！ …もう知ってるくせに"],["早く仕上げてね",0,"またしても、うちの"]]]]},
  {id:"bbd_l4",need:G=>rgdL(G,c),x:[
   ["母に教わったやり方で、マネージャーさんの肩を揉めるようになりました。母が動画を送ってくれたんです",[["今夜、一回お願い",2,"…部屋の前に座って待っててくださいね。お風呂のあとに行きます"],["お母さん、動画で教えてくれたの？",1,"母、クマのぬいぐるみで実演してました"],["いらないよ",0,"…母ががっかりしますよ"]]],
   ["母が、肩がこってる人は、人のことをたくさん背負ってる人だって。私と父みたいに",[["じゃあ、交代で揉もう",2,"…交代で背負って、交代で揉みましょう"],["お母さん、すごく賢いね",1,"母は肩で人がわかるんです"],["座りすぎでこってるだけだよ",0,"…マネージャーさん、またロマンがないですね"]]],
   ["いつか母を、大きな会場の試合に連れていきたいんです。仕事があるから、一度も見に来たことがなくて",[["お母さんのために最前列を取ろう",2,"…マネージャーさんの隣にしてくださいね。母も話し相手がいるので"],["お母さんのお休みもお願いしないと",2,"その日は、母が自分でお店を閉めるそうです"],["お母さんは配信で見てもいいんじゃない？",0,"…同じじゃないです"]]]]},
  {id:"bbd_l5",need:G=>rgdL(G,c),x:[
   ["カティにこっそり、結婚するのって聞かれて、お湯をこぼしちゃいました",[["熱かった？",1,"熱かったです …お湯も、顔も"],["それで何て答えたの？",2,"…まだそのときじゃないですって答えました。でも、答えながら笑っちゃって"],["カティはからかうのがうまいね",1,"カティは誰でもからかいますけど、私にいちばん容赦ないんです"]]],
   ["北部では、誰かに結婚を申し込むなら、先に女性の家の年長者に手首に糸を結んでもらうんです …言ってみただけですよ",[["書いておくね",2,"…書かないでください！言ってみただけです"],["おばあちゃんは絶対結んでくれるよ",1,"祖母、もう木綿の糸を用意してるんです。誰のためかは、知りませんけど"],["どうして教えてくれたの？",0,"…何でもないです"]]],
   ["もういいです。練習に行きましょう。顔が真っ赤で、クルー・デーンに熱があるのかって聞かれちゃいました",[["行こうか、真っ赤な人",2,"…マネージャーさんも赤いですよ。見えてます"],["本当に熱あるの？",1,"ないです。ただ熱いだけです"],["もう練習に行って",0,"またしても、うちの"]]]]},
  {id:"bbd_l6",need:G=>rgdL(G,c),x:[
   ["ここに来て、今日で一年です。今日は一日じゅう、誰にも謝りませんでした",[["お祝いしよう",2,"…おばさんのレシピのカオソーイでお祝いしましょう。もう作れるようになりました"],["自分で数えたの？",1,"カティが数えてくれました。カティ、もう降参してました"],["すごいね",1,"ありがとうございます …今日、この言葉をもう十二回言いました"]]],
   ["よく謝ってたのは、簡単に何かをもらっちゃいけないって思ってたからなんだって、今わかりました",[["もらったものは、返さなくていいんだよ",2,"…はい。返しません"],["今はどう思う？",2,"今は、もらったものは大事にしようって思ってます"],["誰に教わったの？",0,"誰にも教わってません。自分で考えました"]]],
   ["キットゥーンハー、です",[["キットゥーンハー、こっちもだよ",2,"…マネージャーさん、北の言葉の発音が上手になりました。誇らしいです"],["隣の部屋にいるのに",1,"隣の部屋でも、会いたくなるんです"],["もう寝なよ",0,"…はい"]]]]},
  /* things that happen */
  {id:"bbd_vs_kati",need:G=>{const L=(G.cal||[]).filter(x=>(x.a==="kati"&&x.b===c)||(x.a===c&&x.b==="kati"));const x=L[L.length-1];return !!x&&gameWeek(G)-(x.absWeek||0)<=2;},rep:12,x:[
   ["カティとの試合、終わりました。二人とも控室で泣いちゃいました",[["どうして泣いたの？",1,"…お互いが強くなったのが、うれしくて。変ですか？"],["全然変じゃないよ",2,"…マネージャーさんは、いつもわかってくれますね"],["どっちが勝った？",0,"大事なことじゃないですよ"]]],
   ["カティが、今日のヒジは一度も迷ってなかったって。自分のことより、私のほうが誇らしいって",[["いい妹だね",2,"…妹、ですね"],["カティの言うとおりだよ",1,"ヒジを返すときも、謝りませんでした"],["君は何て言ったの？",1,"カティのキックが速すぎて、見えなかったって言いました"]]],
   ["カティのおじいちゃんと私の父が見てたら、きっと笑ってたと思います",[["お父さん、きっと見てるぞ",2,"父、配信を見て泣きながら電話してきました …うちの家族、みんな泣き虫なんです"],["チャイじいちゃんもだよ",2,"…はい"],["そうかもね",0,"またしても、うちの"]]]]},
  {id:"bbd_moved",need:G=>rgdIn(G,c)&&!!G.region.joined&&G.region.joined[c]!=null&&gameWeek(G)-(+G.region.joined[c]||gameWeek(G))<=6,x:[
   ["このジムに来た最初の夜、隣の部屋の笑い声が、眠るまで聞こえてました",[["きっとファーとプロイの部屋だね",1,"…はい。一時までトランプしてました"],["うるさすぎない？",0,"うるさくないです。楽しかった"],["ここは静かなときなんてないんだ",2,"…私、こういうの好きです。家は静かすぎて"]]],
   ["昨日の夜のお皿を、誰よりも早く起きて洗ったら、デーンおばさんに練習しなさいって追い出されました",[["ここではもう、一人で背負わなくていいんだよ",2,"…練習しないと。人に手伝ってもらう練習です"],["デーンおばさん、台所を譲らないんだ",1,"おばさん、お皿洗いはトランプで負けた人の仕事だって"],["働き者だね",0,"またしても、うちの"]]],
   ["父に部屋の写真を送りました。家の部屋よりきれいだって",[["まだ物が少ないからね",1,"…そのうち増えますよ"],["お父さん、喜んでるね",2,"父、もう一つ帰る場所ができてうれしいって"],["写真、見せてよ",1,"送りました"]]]]}],
 hearts:{
  30:G=>[N("夜、激しい雨が降った。バイブアが雨の中を走って、ジムの裏の洗濯物を取り込みに行った。全身ずぶぬれで戻ってきた彼女の腕には、みんなの練習着がいっぱい"),{...N("自分の服は、一枚もなかった"),bg:"camp_rain"},
   B("flustered","すみません！床をぬらしちゃって、すみません、すみません"),
   {n:"nar",t:"何て言う？",choice:[
    C("「ちょっと謝るのをやめて。先に体を拭いてきて」",3,[B("sad","…謝るのが癖なんです。子どもの頃から。先に謝らないと、ここにいちゃいけないって思われそうで、怖くて"),B("flustered","やめてって言われたから …一分だけ、やめてみますね")]),
    C("タオルを頭にかけてあげる",3,[N("バイブアは全身固まった。タオルの下から、小さな声がした"),B("flustered","…す… ありがとうございます。また謝りそうになりました")])]},
   B("happy","みんなの服は乾いてます …ぬれてるのは私のだけ。大丈夫です、慣れてますから"),
   N("その夜、バイブアのピンクの練習着は、物干しの真ん中に干された。カティの服と、君の服の間に")],
  85:G=>[{...N("日曜の夜、バイブアが四つ折りの紙を差し出した。ここに来ると決めたときに書いた、最初の契約の手紙だ。光が透けるほど、紙が薄くなっている"),bg:"dorm_room"},
   B("sad","消した行のこと… 今日、言いますね"),
   N("彼女は紙を明かりにかざした。何度も消された鉛筆の跡が、まだ読める。「ここにいたい。ここには、謝らない私を見てほしい人がいるから」"),
   B("flustered","消したのは、書いたらわがままに見えそうで怖かったから …自分の場所がほしい、なんて"),
   {n:"nar",t:"何て言う？",choice:[
    C("「書き直そう。大きな字で」",4,[N("バイブアは鉛筆ではなく、ボールペンを手に取った。消した跡の上に同じ文を書く。紙が破れそうなほど、強く"),B("happy","…ボールペンだから、もう消せませんね")]),
    C("「もう見てるよ。君が初めて謝らずにヒジを返したときから」",4,[B("flustered","…覚えててくれたんですか"),B("happy","じゃあ、書き直さなくていいですね。もう、本当になってました")])]}]},
 ms:[
  {bg:"camp",steps:G=>[N("月曜の朝のスパーリング。バイブアはカティのガードに全力でヒジを返し、それからすぐに頭を下げた"),B("flustered","すみません！痛くないですか、すみません、すみません"),
   K("pout","バイブア！もう十八回目ですよ！本番のリングでも相手に謝るんですか！"),
   B("sad","…すみません、あっ、違います。わざとじゃないんです、口が勝手に"),
   N("クルー・デーンが君を振り返った。マネージャーが何と言うか待っているようだった"),
   {n:"nar",t:"どうする？",choice:[
    C("「言葉を変えよう。謝りたくなるたびに、代わりに『ありがとう』って言うんだ」",4,[B("flustered","ありがとう… ヒジを受けてくれて、ですか？"),K("happy","練習してくれてありがとう、ですよ、バイブア！わたし、それ好きです！"),N("次のラウンド、バイブアはヒジを返すたびに「ありがとうございます」とつぶやいた。ジムじゅうが笑ったけれど、ヒジはどんどん速くなり、カティは下がるしかなかった")]),
    C("「謝ってもいいけど、ゴングのあとにしよう。ラウンド中じゃなくて」",3,[B("pout","…ゴングのあと。はい。最後に謝るために、取っておきます"),N("ラウンドが終わり、バイブアはカティのところへ行った。謝ろうと口を開けて、止まり、代わりに笑い出した"),K("happy","ほら！謝らなくていいんですよ！")])]},
   B("happy",rgdYL(G,c,"今日は五回しか謝りませんでした …約束どおり、カオソーイをおごってくださいね","今日は五回しか謝りませんでした …カティが数えてくれました"))]},
  {bg:"camp_buatasao",steps:G=>[N("バイブアに連れられて、家にある父の小さなジムへ戻った。「ブア・ターサオジム」の木の看板は塗装がはげ、リングのロープは一方がたるんでいる"),
   N("三人の子どもがリングの端に座って待っていた。いちばん小さい子は、大人用のグローブを腕に抱えている"),
   {n:"npc",who:"バイブアの父",t:"この三人は毎週土曜に来る。だが、もう教えられない。ヒザが言うことを聞かなくてね …このジムも、もう閉める時だよ、バイブア"},
   B("sad","…お父さん。私、このジムで育ったんだよ。最初に蹴ったのは、この角だった"),
   N("いちばん小さい子が立ち上がり、片方だけグローブをつけて、左足で空を蹴り、尻もちをついた"),
   {n:"nar",t:"何て言う？",choice:[
    C("「バイブア、月に一度、教えに帰ってこないか。シリチャイジムから道具を送るよ」",4,[{n:"npc",who:"バイブアの父",t:"…娘は新しいジムを見つけた。それでも、古いジムを捨てなかった。そんな話を聞くのは、初めてだよ"},B("flustered","毎月、最初の土曜日に来ますね。約束します")]),
    C("バイブアにグローブを渡し、下がって、子どもたちに教えさせる",4,[N("バイブアは小さい子の横に膝をつき、足をつかんで少しずつ構えを直した。謝る言葉は一つもない。あるのは「すごく上手ですよ」だけだった"),{n:"npc",who:"バイブアの父",t:"…教え方が母親そっくりだ。あの気の長さ"}])]},
   B("happy","ブア・ターサオジムの看板、これからもなくなりませんね …ペンキも、私が塗り直します")]},
  {bg:"dorm_room",steps:G=>[N("何か月たっても、バイブアのティーンチョックの布はまだ半分しかできていない。ベッドの横のかごに、たたんで置かれていた"),
   K("pout","（ひそひそ）バイブア、あの布、わざとゆっくり刺してるんですよ。夜に糸をほどいてるところ、わたし見ちゃいました！"),
   N("その夜バイブアの部屋のドアをノックすると、彼女は本当に、刺したばかりの列の糸をほどいていた"),
   B("sad","…カティが告げ口したんですね"),
   B("sad","祖母が言ってました。誰かのために刺した布は、できあがったら渡さないといけないって。渡したら、その人のそばにいる理由がなくなりそうで、怖いんです"),
   {n:"nar",t:"何て言う？",choice:[
    C("「理由がなくても、そばにいていいんだよ」",4,[B("flustered","…理由が、なくても"),N("バイブアは針を置き、ほどいた列の糸を、一針ずつ通し直した。ゆっくりだった。でも、怖いからではなかった")]),
    C("隣に座って、刺しゅう枠を持つのを手伝う",4,[N("二人は夜中まで布を刺した。彼女に教わって、君も一針刺した。その一針が、布の中でいちばん曲がっていた"),B("happy","この一針は、ほどきません。この布にないといけない一針ですから")])]},
   B("happy",rgdYL(G,c,"この布、完成させますね …そしたら次の布も、同じ人のために刺します","この布、完成させますね …そして、もらうべき人に渡します"))]},
  {bg:"tvstudio",steps:G=>[N("雑誌の表紙の撮影スタジオ。フラッシュがまぶしく光り、カメラマンの「カメラを見て、笑って」は十回目になった"),
   B("sad","…見られません。レンズを見るたびに、十歳の、泣いてる私の写真が見えるんです"),
   N("バイブアは白い背景の真ん中で固まり、グローブを握る指の関節が白くなっていた"),
   {n:"nar",t:"どうする？",choice:[
    C("カメラマンに音楽をかけてもらい、代わりに君とミット打ちをさせる",4,[N("君がミットを構え、バイブアがリズムに合わせて打ち始めた。三分もしないうちにカメラを忘れ、カメラマンのシャッターが止まらなくなった"),N("表紙になったのは、彼女がヒジを返す瞬間の写真だった。目はミットを見て、口元が少し笑っている"),B("flustered","…これ、私ですか。戦ってるとき、笑ってるなんて知りませんでした")]),
    C("「カメラじゃなくて、こっちを見ていいよ。カメラマンの後ろに立ってるから」",4,[N("バイブアはカメラマンの肩越しに君と目を合わせた。肩の力が、少しずつ抜けていく"),N("表紙になったのは、まっすぐこちらを見る写真だった。大きな笑顔ではない。でも、もう目をそらしていなかった"),B("flustered","…雑誌を買った人はみんな、私がマネージャーさんを見てるところを見るんですね")])]},
   B("happy","父が雑誌を十冊買って、村じゅうに配ったんです …あの隣のおじさんにも")]},
  {bg:"market_morning",steps:G=>[N("バイブアの家の、蓮の池のそばのスパ。レモングラスとマッサージオイルの香り。バイブアの母は、その日八人目のお客さんを終えたところだった"),
   {n:"npc",who:"バイブアの母",t:"来たのね …こちらがマネージャーさん？あなたの話どおり、本当に肩がこってるわ"},
   N("君の肩を揉みながら、母はバイブアが一度も聞いたことのない話をした"),
   {n:"npc",who:"バイブアの母",t:"お父さんのジムに借金があったころ、結婚のとき祖母からもらった金の首飾りを売って、蓮の池のそばに小さなスパを開いたの。言わなかったのは、あなたが一生、私に謝りつづけそうだったから"},
   B("sad","…お母さん、私—"),
   {n:"npc",who:"バイブアの母",t:"謝らないで。お母さんが自分で選んだの。お父さんが建てた場所で、あなたに戦ってほしかったから"},
   {n:"nar",t:"バイブアが君を振り返った。目が涙でいっぱいだった",choice:[
    C("「謝る代わりに、お母さんに言いたいことを言ってごらん」",4,[B("flustered","…ありがとう、お母さん。私を選んでくれて、ありがとう"),N("バイブアの母は君の肩から手を止め、マッサージオイルのついた手のまま、娘を抱きしめた")]),
    C("「次の試合は、お母さんに最前列に座ってもらおう」",4,[{n:"npc",who:"バイブアの母",t:"…前もってスパを閉めるわ。三日ね"},B("happy","その首飾り、次の試合の出場料で、お母さんに買い戻します")])]},
   B("happy","マネージャーさんの肩、もうほぐれましたか？ …私の肩より、少しだけましだったって、母が")]},
  {bg:"tasao_shrine",steps:G=>[N("ウッタラディットのターサオ流の祠。カティとバイブアが一緒に手を合わせ、君は石段に座って待った"),
   N("祠の番人が、古い白黒写真を見せてくれた。若い男が二人、木のリングの前で肩を組んでいる"),
   K("surprised","おじいちゃんだ！若いころのチャイじいちゃん！じゃあ、隣の人は…"),B("surprised","…父です。二十歳のころの父"),
   {n:"npc",who:"祠の番人",t:"この二人は同じ師匠の弟子でな。毎朝一緒に練習して、それから別々の県にジムを開いた。いつか子や孫が戦う日が来ると、約束したんだよ"},
   K("happy","じゃあバイブアとわたし、おじいちゃんたちの約束を守ったんですね！"),
   {n:"nar",t:"二人が君を振り返った",choice:[
    C("「おじいちゃんとお父さんと同じポーズで、写真を撮ろうか」",4,[N("カティとバイブアは祠の前で肩を組み、昔の写真と同じ姿勢で立った。カティは大きな笑顔、バイブアは照れ笑い。でも、カメラから逃げなかった"),B("happy","この写真、父に送りますね …もう、カメラから逃げません")]),
    C("「ターサオの二つの流れが、一つのジムに」",4,[K("happy","バイブア、これで正式に、わたしの同門の姉妹です！"),B("flustered","…はい。正式に、同門の姉妹です")])]},
   B("happy","父とチャイじいちゃん、ジムが分かれてから一度も会ってないんです …でも今日、孫と娘が、同じジムにいます")]},
  {bg:"rg_north",steps:G=>[N("チェンマイでの大一番。バイブアはピンクのムエタイパンツでリングに上がった。縁に小さく、二つの名前が刺しゅうしてある。「ブア・ターサオ」と「シリチャイ」"),
   N("リングサイドの最前列に、父と母とタイルー族の祖母が並んで座っていた。母は、新しい金の首飾りをつけている"),
   N("三ラウンド、バイブアは相手のガードの真ん中に「蓮の開花」のヒジを返した。迷いも、謝罪もなかった。相手が崩れ落ち、審判がカウントを始める"),
   B("happy","（勝利の手を上げ、コーナーを振り返って）…ありがとうございます！"),
   N("試合後の控室で、バイブアがあのティーンチョックの布を差し出した。最後の列まで刺してある。水面から顔を出した蓮の柄。真ん中に、曲がった一針"),
   B("flustered",rgdYL(G,c,"できました。理由がなくても、そばにいたい人に、あげます","できました。私がここにいることを、謝らなくていいって思わせてくれた人に、あげます")),
   {n:"nar",t:"何て言う？",choice:[
    C("「ありがとう、ブア」",5,[B("happy","…マネージャーさん、私の言葉を使ってくれましたね。謝る代わりに、ありがとうって")]),
    C("前に織ってくれた小さな布の隣に、手首へ結ぶ",5,[B("flustered","…もう二枚ですね。次はもっと早く刺します")])]},
   B("happy","もう謝りません。代わりにありがとうって言います …自分の場所をくれて、ありがとうございます"),N("（バイブアの物語、全七章完結）")]}],
 fest:[
  ["sports","sportsday",G=>[N("郡の運動会。シリチャイジムはピンク組の応援席。バイブアはカティに引っ張られて、いちばん前で応援の看板を持たされている"),
   B("flustered","私、大声で応援したこと、一度もないんです …父のジムには私と父だけで、応援する人がいなかったから"),
   {n:"nar",t:"ピンク組のリレーが負けそうだ",choice:[
    C("彼女の隣で、誰よりも大声で応援する",4,[N("バイブアは声がかれるまで叫ぶ君を見て、続いて北部の言葉で叫んだ。「がんばって！」グラウンドじゅうが振り返るほどの声で"),B("happy","…叫びました！すごく、ムアンチャイです")]),
    C("代わりに彼女に最後の走者をさせる",4,[N("バイブアは最終走者で走り、最後のカーブで緑組を抜いた。それから、抜かれた人に頭を下げて謝った"),K("happy","バイブア！勝ったのに謝らないでください！"),B("flustered","…癖なんです")])]}]],
  ["salak","temple",G=>[N("ジムの近くのお寺の、供え物のかごのお祭り。バイブアは竹で小さなかごを編み、お米とお菓子と、小さなティーンチョックの布を一枚入れた"),
   B("happy","北部では、亡くなった人のためにかごを供えるんです …これは祖父の分。祖父には一度も会ったことがないんです"),
   B("sad","でも今年は、もう一人の名前も書きたいんです。チャイじいちゃん。カティのおじいちゃんで、このジムを作ってくれた人"),
   {n:"nar",t:"どうする？",choice:[
    C("チャイじいちゃんの名前を、自分の字で書いてあげる",4,[N("お坊さんがバイブアのかごのくじを引き、かごに書かれた二つの名前を、ゆっくり読み上げた。後ろでカティが、目に涙をためて立っている"),B("happy","…おじいちゃん二人が、同じ孫からご飯をもらいましたね")]),
    C("カティも誘って、一緒に供える",4,[K("sad","…バイブア、北部ではこんなふうにできるなんて、わたし、知らなかったです"),B("happy","できますよ。カティのおじいちゃんは、私のおじいちゃんでもありますから")])]}]],
  ["newyear","newyear",G=>[N("大みそかの夜、バイブアが厚い毛布を二枚抱えて、ジムの屋上に花火を見る準備をした"),
   B("happy","毎年、父と家のジムの屋根で花火を見てたんです。今年はここで見るって、もう父に電話しました"),
   B("flustered","父が「いいことだ。来年はうちにも連れておいで」って …父が言ってるのは、マネージャーさんのことですよ"),
   {n:"nar",t:"三…二…一…",choice:[
    C("同じ毛布にくるまる",4,[N("バイブアは少しずつ近づいてきて、最初の花火が開いたとき、二人の肩が触れた"),B("happy","…寒くない年越しは、初めてです")]),
    C("「来年は、君の家で見よう」",4,[B("flustered","…父、一年じゅうネームを漬けて待ちますよ"),B("happy","約束ですよ。来年のお正月は、ブア・ターサオジムの屋根の上で")])]}]],
  ["songkran","songkran",G=>[N("北部のソンクラーン。バイブアに連れられて家へ帰り、お父さんとお母さんの手に水をかけに行った。ソムポイ水の鉢が、木の机に置いてある"),
   {n:"npc",who:"バイブアの父",t:"俺にも水をかけるのか …俺はお前の父親じゃないぞ"},B("flustered","父さん！"),
   {n:"npc",who:"バイブアの母",t:"（笑いながら）かけさせてあげなさいよ。どうせ来年もかけるんだから"},
   {n:"nar",t:"バイブアの父が手を差し出して待っている",choice:[
    C("父の手にソムポイ水をかけ、北の言葉でお願いする",4,[N("君は北の言葉を二つ間違えた。父は笑いすぎて水をこぼし、それから君の手首に木綿の糸を結んだ"),{n:"npc",who:"バイブアの父",t:"…練習を続けな。うちの娘は教えるのがうまいぞ"}]),
    C("水をかけて、バイブアが育ったジムを作ってくれたことに、お礼を言う",4,[{n:"npc",who:"バイブアの父",t:"…俺のジムは小さい。だが娘は、ジムより大きくなった"},N("父は君の手首に木綿の糸を結んだ。毎年、娘に結んでやるのと同じ結び方だった")])]},
   B("happy","その糸、切っちゃだめですよ。自然に切れるまで待つと、願いが叶うんです")]]],
 anniv:[
  [13,"camp",G=>[N("ちょうど三か月。バイブアが小さな布袋をくれた。中には、蓮のつぼみを一つ刺しゅうしたハンカチが入っていた"),
   B("flustered","つぼみです …三か月は、まだつぼみ。三か月ごとに刺しますね。花が、少しずつ開いていきます"),
   B("happy","これ、すごく早く刺せたんです。二晩でできました。もう、できあがるのが怖くないから")]],
  [26,"kitchen",G=>[N("半年。バイブアは秘密の店のおばさんのレシピで、ジムのみんなにカオソーイを作った。カレーペーストは三時間かけて自分でついた"),
   B("happy","レシピのおばさんが、ビデオ通話で味見してくれました。九割は同じだって"),
   {n:"nar",t:"カオソーイ、どんな味？",choice:[
    C("「残りの一割は、ブアの味だよ」",4,[B("flustered","…マネージャーさん、日に日に口がうまくなってますね。気をつけないと")]),
    C("きれいに平らげて、おかわりする",3,[B("happy","おかわりどうぞ！大きな鍋に作りました。みんなの分と、マネージャーさんの二杯分")])]}]],
  [52,"river",G=>[N("一年。バイブアに連れられて、ジムの裏のピン川の船着き場へ来た。前に彼女が、隣のおじさんの筏を借りてこいだ場所だ"),
   N("彼女は四枚目のハンカチを差し出した。いっぱいに咲いた蓮の柄だった"),
   B("happy","三か月、六か月、九か月、一年 …咲きました"),
   B("flustered","来年は、新しい花を刺し始めますね。蓮は咲いたら実ができて、実には種があって …布の柄の話ですからね！"),
   {n:"nar",t:"何て言う？",choice:[C("「布の柄の話でいいよ。全部取っておくから」",4,[B("happy","…全部ですよ。約束です")]),C("「来年は、君の家で灯籠を空に放とう」",4,[B("flustered","…来年のイーペンは、うちで。父が灯籠を二つ用意してくれます")])]}]]],
 cards:{
  rgd_bb_n:{r:"N",t:"謝る代わりに、ありがとう",hint:"バイブアの第一章を読む",bg:"camp",need:G=>!!G.seen.rgd_baibua_ms_0,steps:[N("バイブアのサンドバッグに、小さな紙の札が貼ってある。カティの字で「すみません ＝ 0回 / ありがとう ＝ 無制限」"),B("flustered","カティが書いたんです …怖くて、はがせません"),B("happy","今日はありがとうを二十三回、すみませんを一回 …その一回は、本当にデーンおばさんの足を踏んじゃったので")]},
  rgd_bb_r1:{r:"R",t:"ブア・ターサオジム",hint:"バイブアの父の小さなジムへ帰る",bg:"camp_buatasao",need:G=>!!G.seen.rgd_baibua_ms_1,steps:[N("「ブア・ターサオジム」の木の看板が、ピンク色に塗り直された。リングのロープは四方ともぴんと張り、毎月最初の土曜を待つ子どもが七人、列に並んでいる"),B("happy","三人が七人になりました …いちばん小さい子、左で蹴れるようになったんですよ")]},
  rgd_bb_r2:{r:"R",t:"目をそらさない表紙",hint:"バイブアがムエタイ雑誌の表紙を撮る",bg:"tvstudio",need:G=>!!G.seen.rgd_baibua_ms_3,steps:[N("市場の売店に、ムエタイの雑誌がずらりと並んでいる。表紙はピンクのパンツのバイブア。大きな笑顔ではないけれど、誰からも目をそらしていない"),B("flustered","…この売店の前を通るたびに、私、うつむいちゃうんです。でも、表紙の人はもう、うつむいてません")]},
  rgd_bb_sr:{r:"SR",t:"ターサオの二つの流れ",hint:"ターサオ師範の祠での、バイブアとカティ",bg:"tasao_shrine",need:G=>!!G.seen.rgd_baibua_ms_5,steps:[N("バイブアの部屋の棚に、写真が二枚並んでいる。古いほうは白黒。若い男二人が肩を組んでいる。新しいほうはカラー。同じ姿勢で肩を組む、二人の女の子"),K("happy","五十年たって、同じポーズです！"),B("happy","…今回は、カメラから逃げませんでした")]},
  rgd_bb_ssr:{r:"SSR",t:"水面に咲く蓮",hint:"バイブアの最終章",bg:"night_north",need:G=>!!G.seen.rgd_baibua_ms_6,steps:[N("端まで刺したティーンチョックの布。水面から顔を出した蓮の柄に、真ん中の曲がった一針。手首で、最初の小さな布の隣に結ばれている"),B("happy","蓮は水から出て、咲くんです。咲くことを、誰にも謝らなくていい"),B("flustered","…咲くまで待っててくれて、ありがとうございます")]}}});}

/* v1.91.235 (Man): ทับทิม — the loud one who can't stand silence or eating alone. Her arc: why the table matters
   (the year her father stopped eating with her after she chose kicks over his punches), her two big brothers, sitting in silence,
   Ploy and the Korat line, her little brother's law degree, her father's phin, and a mo lam stage at Phimai.
   Isan speech (ข้อย · เด้อ · บ่ · อีหลี · คัก · ม่วน). */
{const c="tabtim",T=rgdS(c),N=rgdN,C=(t,n,then)=>rgdC(c,t,n,then),P=(f,t)=>({n:"ploy",f,l:"casual",t}),D=t=>({n:"npc",who:"タプティムの父",t});
rgdRegister(c,{
 chats:[
  {id:"ttd_alone",x:[
   ["マネージャーさん、ご飯食べた？あたし、一人で食べたくないんだ",[["今から行くとこ。一緒に行こう",2,"行く行く！もうお皿持って部屋の前で待ってるよ、あはは"],["もう食べちゃった",0,"…あー、また遅かったかあ"],["どうして一人で食べるのが嫌なの？",1,"…また今度話すね。今日はまず食べよ"]]],
   ["コラートの家じゃ、ご飯は輪になって食べるんだ。十人以上でね。来ない子は、母ちゃんが寝室まで連れに来る",[["あったかいね",2,"そうなんだよ！うるさすぎて隣の犬が吠えるんだ"],["うちのジムも長いテーブルだよ",2,"そう！だから最初のご飯から、このジムが好きになったんだ"],["にぎやかすぎない？",0,"ごちゃごちゃだけど楽しいんだよ！"]]],
   ["あたしが一人で食べてる日があったら、メッセージちょうだい。それだけでいいから",[["毎回送るよ",2,"…約束だよ！スクショしといたからね"],["ビデオ通話で一緒に食べてもいいよ",2,"それ、すっごくいい考え！コップに立てかければいいんだ"],["もう大人なんだから、一人でも食べられるでしょ",0,"…食べられるけど、好きじゃない"]]]]},
  {id:"ttd_bros",x:[
   ["ペット兄ちゃんが試合の動画を送ってきた。一ラウンドKO。自慢したいだけだよ",[["お兄さん、強いね",1,"強いよ！パンチが父ちゃんみたいに重い。それは認める"],["何て返したの？",2,"あたしのハイキックKOの動画を送り返してやった。あはは、まだ既読がつかない"],["ずっと張り合ってるんだね",1,"生まれた時からだよ！"]]],
   ["ニン兄ちゃんは、まだ女のムエタイなんて写真映えするキックを見せるだけだって言うんだ",[["君のキックをまともに食らったことがないんだね",2,"あはは！そのうち食らわせてやる！"],["気にしなくていいよ",1,"気にする！すっごく気にする！"],["お兄さん、きついこと言うね",1,"きついのは口だけ。心はそこまでじゃないよ"]]],
   ["子どもの頃、兄ちゃん二人はあたしを生きたサンドバッグにしてた。だからあたしは、パンチより先に避け方を覚えたんだ",[["それが君を強くしたんだね",2,"…そんなふうに考えたことなかった。兄ちゃんたち、教えるつもりなしで教えてたんだ"],["かわいそうに",0,"かわいそうじゃないよ！十二歳で蹴り返したんだから"],["お父さんとお母さんは止めなかったの？",1,"母ちゃんが、蚊取りラケットで二人を追いかけ回してた、あはは"]]]]},
  {id:"ttd_quiet",x:[
   ["今日はジムが静かすぎる。みんなどこ行ったの？心が寒いんだけど",[["市場に行ったんだよ。すぐ帰ってくるよ",1,"…モーラムかけて待ってる"],["じゃあ、話してようか",2,"やった！いっぱい話そう。まだ切らないでね"],["静かなのもいいもんだよ",0,"よくないよ！"]]],
   ["なんであたし、静かなのが怖いんだろ …わかんない。父ちゃんが口をきいてくれなかった頃みたいだ、ってことだけわかる",[["お父さん、口をきいてくれなかったの？",2,"…まる一年。あたしが十二のとき。話せるようになったら話すね"],["黙ってるからって、怒ってるとは限らないよ",2,"わかってる… でも、体がまだ信じてくれないんだ"],["音楽でもかけときなよ",0,"もうかけてる！最大音量で"]]],
   ["もし黙っちゃう日があったら、黙る前に理由を言ってね。あたし、それだけでいいから",[["約束する。毎回言うよ",2,"…ありがと。心に入れといたからね"],["絶対、黙り込んだりしないよ",1,"うそだあ。でも、聞けてうれしい"],["わかった",0,"…わかった"]]]]},
  {id:"ttd_ploy",x:[
   ["プロイもあたしと同じコラート出身なのに、すっごく無口なんだ。あたしが十言うと、一語で返ってくる",[["ちょうど補い合ってるね",2,"そう！あたしが代わりにしゃべって、プロイが代わりに考える"],["プロイ、うるさがってない？",1,"うるさくないって言ってた …うるさそうな顔で。あはは"],["話が通じるの？",1,"ヒザで通じるんだよ。毎朝一緒にヒザの練習してるから"]]],
   ["今日、屋台のつくね団子のネタでプロイを笑わせたんだ！すっごく誇らしい",[["プロイはめったに笑わないからね",2,"そう！日付、書いといたよ"],["どんなネタ？",1,"言えない。コラートのネタだから、ほかの人にはわかんないよ"],["すごいね",1,"あはは、ありがと"]]],
   ["プロイがヒザのこと、話してくれた。あたし、代わりに泣いちゃったよ",[["君は本当に優しいね",2,"…すぐ泣いちゃうんだ。でも、本当に痛そうで泣いたんだよ"],["プロイは何て？",1,"ティッシュ渡して、「話した人が泣かないで、聞いた人が泣くんだ」って。あはは"],["泣くの、早いね",0,"…うん。すぐ泣く"]]]]},
  {id:"ttd_law",x:[
   ["弟が法学部の中間試験で、学年三位を取ったんだ！",[["誇らしいね",2,"もう泣いちゃった！サンドバッグの前で"],["お姉ちゃんが学費を出してくれたからだね",2,"…違うよ。あの子が頑張ったからだ。あたしは学費を払っただけ"],["三位だけ？",0,"三百人中の三位だよ！"]]],
   ["学校やめて働いて、お金を返すって言い出したんだ。あたし、本気で怒ったよ",[["お返しがしたいだけだよ",2,"…わかってる。でもあたし、返してほしくて学費を出してるんじゃない"],["はっきり言ってあげなよ",1,"もう電話で怒鳴っちゃった、あはは"],["弟くんに決めさせてあげなよ",1,"…やりたいから選ぶなら許す。悪いからって選ぶなら許さない"]]],
   ["弟が法律をやってるのは、選手をだまさない契約書を書きたいからなんだって。あたしがだまされかけたみたいなやつじゃなくて",[["弟くん、すごいね",2,"…今日初めて知ったんだ。また泣いちゃった"],["将来、うちのジムで雇うよ",2,"えっ！ほんと！？今すぐ弟に言う！"],["いい仕事だね",1,"すっごくいい！"]]]]},
  {id:"ttd_phin",x:[
   ["父ちゃんのピン、弦が切れて三年になる。弾けないのに、まだ持ち歩いてるんだ",[["どうして直さないの？",1,"…父ちゃんに直してほしいんだ。でも、言い出せない"],["ピン、君には大事なんだね",2,"あたしが生まれたとき、父ちゃんがこれで曲を弾いてくれたんだって。母ちゃんが言ってた"],["新しいのを買えば",0,"だめ！これじゃなきゃだめ"]]],
   ["父ちゃんがね、いいムエタイにはピンみたいなリズムがいるって。だからあたし、ラムプルーンのリズムで蹴るんだ",[["見てみたいな",2,"見に来て！曲に合わせて蹴ってあげる"],["お父さん、いい先生だね",1,"まだ口をきいてくれてた頃は、いい先生だった"],["ラムプルーンって何？",1,"ゆっくりで、楽しいモーラムのリズムだよ"]]],
   ["いつか父ちゃんがピンを直してくれたら、あたし、カップを取ったときより泣くと思う",[["その日は、そばにいるよ",2,"…約束だよ。ティッシュ、持っててね"],["意外と近いうちかもよ",1,"…期待させないでよ"],["よく泣くね",0,"そう！あたし、よく泣くんだ！"]]]]},
  {id:"ttd_molam",x:[
   ["モーラム聴いてる？十曲送ったから、全部聴いてね",[["全部聴いたよ。三曲目が好き",2,"三曲目、あたしもいちばん好き！気が合うね"],["長いね",0,"最後まで聴くんだよ！"],["運転しながら聴くよ",1,"最高！歌いながらね"]]],
   ["子どもの頃は、ムエタイ選手より先に、モーラムのダンサーになりたかったんだ",[["どうして考えが変わったの？",1,"足が長くて、踊りより蹴りのほうが遠くまで届くから、あはは"],["今からでもなれるよ、心の中で",2,"…そうだね！あたし、毎晩一人で踊ってるもん"],["目に浮かぶよ",1,"きれいなんだからね。保証する"]]],
   ["ジムでパーティーするとき、モーラムシンをかけてもいい？",[["いいよ、大音量でかけて",2,"やった！モーラムの歌手も自分で雇っちゃう。冗談だよ… 冗談じゃないかも"],["静かな曲にしてほしいな",1,"モーラムに静かな曲なんてないよ"],["クルー・デーンが文句言うよ",0,"クルー・デーンがいちばん踊りがうまいんだよ。あたし見たもん！"]]]]},
  {id:"ttd_somtam",x:[
   ["唐辛子十本のソムタム、マネージャーさんは何本までいける？",[["二本で十分",1,"弱すぎ！三本で作るね"],["君と同じ十本で",2,"おっ！度胸ある！でも泣かないでよ"],["辛いのは食べない",0,"…普通のソムタム作ってあげる。甘いやつ"]]],
   ["デーンおばさんに、もう台所でつくなって言われた。唐辛子が舞って、みんな咳き込むからって",[["外でつけばいいよ",2,"臼、ジムの前に移したよ。通りかかった人が買ってくれるんだ！"],["唐辛子、ちょっと減らして",1,"減らさない！減らすのは心だけ"],["デーンおばさんの言うとおりだよ",0,"…うん。ジムじゅう咳き込んでた"]]],
   ["今日ファーが、あたしにつられて唐辛子十本食べて、夕方じゅう泣いてた、あはは",[["ファーは絶対あきらめないね",2,"明日は十一本だって！あたし、ファーが好き"],["またファーをいじめてる",1,"いじめてないよ！ファーが自分で挑戦してきたの"],["ファー、かわいそう",1,"冷たい牛乳、もうあげたよ"]]]]},
  {id:"ttd_cry",x:[
   ["今日は三回泣いた。飼い主が帰ってきた犬の動画で一回、練習のあとに一回、それから今",[["今のは、どうして泣いたの？",2,"…ちょうど一人でいるときに、メッセージくれたから"],["よく泣くねえ",0,"泣くとすっきりするんだよ"],["犬の動画も送って",1,"送った！つられて泣かないでよ"]]],
   ["兄ちゃんたちに、泣くのは弱いからだって言われてさ。ずっとお風呂場で泣いてたんだ",[["どこで泣いてもいい。弱くなんかないよ",2,"…これからは、外で泣くね。マネージャーさんの前でも"],["お兄さんたちが間違ってるよ",1,"わかってる！でも兄ちゃんたち、認めないんだ"],["お風呂場も落ち着くんじゃない？",0,"…寒いんだよね"]]],
   ["すぐ泣く人は、たくさん感じる人なんだって。小学校の先生が言ってた",[["先生の言うとおりだよ",2,"…今日やっと、先生を信じられた"],["たくさん感じるの、いいことだよ",2,"うれしいときはいい。悲しいときは疲れる"],["覚えててくれたの？",1,"うれしくしてくれた言葉は、全部覚えてるんだ"]]]]},
  {id:"ttd_silk",x:[
   ["母ちゃんがマットミーの絹を織ってる。ナーガが絡み合う柄で、もう四か月目",[["絶対きれいだね",1,"母ちゃんが写真を送ってきたんだ。すっごくきれい！"],["誰のために織ってるの？",2,"…教えてくれない。でも、マネージャーさんの服のサイズを聞かれた"],["四か月って長いね",1,"いい絹は時間がかかるんだよ"]]],
   ["前に母ちゃんの布の配信をしたとき、みんな布よりモデルのこと聞いてきたんだよ",[["次は自分で着て見せてよ",2,"…あたしが着ても、誰も聞いてくれないよ。あはは、冗談。着てもいいよ"],["モデル代、高いよ",1,"ソムタムで払ってもいい？"],["もう配信には出ないよ",0,"…母ちゃんが悲しむよ"]]],
   ["母ちゃんが最初に織った絹は、結婚する前、父ちゃんのために織ったんだって",[["お母さん、ロマンチックだね",2,"…その頃、父ちゃんは、布が告白だって気づいてなかったらしいよ"],["お父さん、まだ持ってる？",1,"父ちゃん、お寺の行事のたびに着てるよ。もう薄くなっちゃった"],["どのくらいで織ったの？",0,"六か月！"]]]]},
  {id:"ttd_kicks",x:[
   ["うちは重いパンチのジムなんだ。でも、あたしは蹴り。だから父ちゃんがジムで、あたしに「はぐれっ子」ってあだ名をつけたんだ",[["聞くと胸が痛いね",2,"…痛かったよ。誰にも言ったことない"],["お父さん、今もそう呼ぶの？",1,"もう呼ばない。カップを取ってからは"],["面白いね",0,"…笑えないよ"]]],
   ["十二のとき、足が長いから蹴りを選んだ。父ちゃん、一年、口をきいてくれなかった",[["まる一年？",2,"…まる一年。毎日、あたしが練習から帰る前に、父ちゃんは先にご飯を済ませてた。だからあたし、ずっと一人で食べてたんだ"],["お父さん、冷たいね",1,"父ちゃん、娘には厳しいのに、闘鶏には甘いんだよ"],["いつ変わったの？",1,"…ピマーイの会場の後ろに、父ちゃんが立ってた日"]]],
   ["今はわかるんだ。なんであたし、一人でご飯を食べるのが嫌なのか",[["あの一年のせいだね",2,"…うん。当たり。マネージャーさんは、いつもちゃんと聞いてくれるね"],["これからはもう、一人で食べなくていいよ",2,"…約束だよ！あたし、覚えとくからね"],["もう過ぎたことだよ",0,"…まだ過ぎてないよ"]]]]},
  {id:"ttd_rice",x:[
   ["コラートに雨が降ったって。母ちゃんが青い田んぼの写真を送ってくれた。すっごく帰りたい",[["家に遊びに行こうか",2,"行く！田植えに連れてってあげる。ひざまでびしょぬれだよ"],["写真、すごくきれいだね",1,"うちの田んぼは世界一きれいなんだよ"],["こっちも雨だよ",1,"でも、田んぼがないんだよねえ"]]],
   ["子どもの頃、バランスの練習で田んぼのあぜを走ってた。百回は落ちたよ",[["だからあんなに高く蹴れるんだ",2,"…そうなんだよ！あたしのムエタイ、わかってくれるんだね"],["田んぼに落ちてびしょぬれだね",1,"びしょぬれで、母ちゃんに追いかけられてた、あはは"],["おかしいね",1,"あはは、そう！"]]],
   ["いつかムエタイをやめたら、母ちゃんと田んぼをやりたいな。隣に小さいジムを作って",[["すごくいいね",2,"…遊びに来てくれる？"],["やめるのは、まだまだ先だよ",1,"まだまだ先！あたし、まだ蹴れるもん"],["田んぼ仕事は大変だよ",0,"大変だけど、お腹いっぱいになるよ"]]]]},
  /* when she is yours */
  {id:"ttd_l1",need:G=>rgdL(G,c),x:[
   ["母ちゃんに恋人ができたって言ったよ！最初の質問が、辛いのは食べられるの、だった",[["三本まで食べられるって言って",1,"母ちゃんが、もっと練習しなさいって。あはは"],["パラーも食べられるって言って",2,"…一問目は合格だって。二問目は、うちに来てから試験だよ"],["ほかには聞かれなかったの？",1,"二問目は、もち米は食べられるの、だって"]]],
   ["好きって言う前に、鏡の前で三週間も練習したんだよ",[["もう一回聞きたいな",2,"…好き …もうおしまい！顔が熱い！"],["鏡のほうが先に聞いたんだね",1,"鏡は返事しないけど、マネージャーさんは返事してくれるもん"],["三週間も？",1,"三週間と五日！"]]],
   ["もう三十日、一人でご飯食べてないんだ。数えてる",[["三十一日目も、一人にしないよ",2,"…そういうこと言うから、また泣いちゃうじゃん"],["リンみたいに数えるのがうまいね",1,"リンに教わったんだ、あはは"],["ならいいわ",0,"すっごくいい！"]]]]},
  {id:"ttd_l2",need:G=>rgdL(G,c),x:[
   ["今日、ファンの人に握手してって言われて、左手はもう予約済みだよって答えた",[["誰が予約したの？",2,"…なんで聞くの、知ってるくせに"],["右手で握手すればいいじゃん",1,"右は蹴り用だから、あはは"],["ファン、多いんだね",1,"すっごく多いよ。半分はコラートの市場のおばちゃんだけど、あはは"]]],
   ["長いこと返事がないと、まだ胸がざわっとする。忙しいってわかってるのに",[["一時間ごとに茶トラ猫のスタンプ送るよ",2,"…全部、大事に取っとくね"],["ごめん、最近忙しくて",1,"謝らなくていいよ。黙る前に言ってくれればいいの。約束でしょ"],["心配しなくていいよ",0,"…心配だよ"]]],
   ["今夜は、曲をかけないで十分も静かにしてたよ。隣に座ってるから",[["こういう静けさ、いいね",2,"…なんか不思議にいいね。このジムで虫の声が聞こえたの、初めてだ"],["十分も！",1,"そう！新記録！"],["どうして開けないの？",0,"…もうかけなくていいや"]]]]},
  {id:"ttd_l3",need:G=>rgdL(G,c),x:[
   ["恋人ができたって、ペット兄ちゃんとニン兄ちゃんにばれた。二人から脅しのメッセージが来たけど、消しといたよ",[["なんて書いてあったの？",1,"…妹を泣かせたらチェンマイまで行くって。あたし、毎日泣いてるって返しといた、あはは"],["消さなくてもいいのに",2,"…度胸あるね。じゃあ、転送するね"],["お兄さんたち、君が心配なんだよ",2,"…コラート流の心配だよ。拳で心配するの"]]],
   ["ニン兄ちゃんが、番号も教えろって。うちのジムの女子ムエタイの話がしたいんだって",[["教えてあげて",2,"…ニン兄ちゃんが、女のムエタイって言ったこと謝ってたよ。あたし経由で"],["何の話をしたいの？",1,"いとこの妹を練習に来させたいんだって！"],["殴られそうで怖い",0,"…妹の恋人は殴らないよ。たぶん"]]],
   ["うちの家族、ほんとにうるさいよ。耐えられる？",[["そういうにぎやかなの、好きだよ",2,"…よかった。だって、これから一生聞くんだからね"],["耳栓、買っといたよ",1,"あはは、無駄だよ。母ちゃんの声は耳栓よりでかいんだ"],["大丈夫、たぶん",0,"たぶんじゃだめ！"]]]]},
  {id:"ttd_l4",need:G=>rgdL(G,c),x:[
   ["モーラムの曲、書いてるんだ。マネージャーさんに。まだ途中で、一番しかないけど",[["その一番、歌ってみてよ",2,"…音声送ったよ。人前で流さないでよ！"],["一番だけでも十分だよ",1,"一番だけだけど、三十回も直したんだよ"],["曲も作れるの？",1,"ちょっとだけ。父ちゃんに教わったんだ"]]],
   ["その一番はね、「茶トラ猫はもう寂しくない、一緒にご飯を食べる人がいるから」…笑わないでよ",[["笑わないよ",2,"…書きながら、泣いちゃった"],["茶トラ猫、かわいいね",1,"あはは、茶トラ猫って、あたしのことだよ！"],["短くない？",0,"そのうち続きを書くってば！"]]],
   ["いつか、モーラムの舞台で本当に歌いたいな。目の前で",[["舞台の前に立ってるよ",2,"…いちばん前だよ！あたし、探すからね"],["先にジムで歌いなよ",1,"ジムで歌ったら、クルー・デーンが絶対踊るよ！"],["恥ずかしくない？",1,"恥ずかしい！でも歌う！"]]]]},
  {id:"ttd_l5",need:G=>rgdL(G,c),x:[
   ["父ちゃんが、マネージャーさんはムエタイできるのって。できないって言ったら、長いこと黙ってた",[["お父さんは何て？",1,"「かまわん。殴らない人なら、うちの娘も殴らんだろう」って。あはは"],["お父さんに習おうかな",2,"…父ちゃん、大喜びするよ。重いパンチの弟子が、もう一人ほしかったから"],["ムエタイができなくてもいいよね",0,"父ちゃんはそう思ってないけどね"]]],
   ["母ちゃんの絹、できたんだよ。絡み合うナーガの柄。サイズ、ぴったりだよ",[["織ってくれたの？",2,"…母ちゃんがね、最初のは父ちゃんのため、これは家族になる人のためだって。あっ、言いすぎた！"],["すごくきれい。お母さんにありがとうって伝えて",2,"母ちゃんが、お寺の行事に着ていきなさいって！"],["暑くない？",0,"絹は涼しいんだよ！"]]],
   ["言いすぎた。忘れて！ …忘れなくても、いいけど",[["忘れなくていいんだね",2,"…忘れないよ。あたしも忘れない"],["もう忘れた",0,"…ほんとに忘れたの？"],["一言一句、覚えてる",2,"うわあ、顔が熱い！"]]]]},
  {id:"ttd_l6",need:G=>rgdL(G,c),x:[
   ["一緒にいるようになってから、泣くのは減ったけど、笑うのは二倍になったよ",[["よく笑うのはいいことだね",2,"…あたしが笑うと、必ず一緒に笑ってくれるよね。見てるよ"],["それも数えてるの？",1,"リンが数えてくれてる！あはは"],["泣いてもいいからね",2,"知ってる！泣いていいってわかったから、泣かなくなったんだ"]]],
   ["今日、初めて一人でご飯食べて寂しくなかった。夕方には一緒に食べられるって、わかってたから",[["夕方は何食べる？",2,"焼き鳥ともち米！もう注文しといたよ"],["大人になったね",1,"…うん。大人になったよ"],["いいね",0,"すっごくいい！"]]],
   ["好きだよ。もう鏡の前で練習してない。ちゃんと言えるから",[["こっちも好きだよ",2,"…今、イサーンの言葉で言ってくれた！また泣いちゃう！"],["本当に練習しなくてよくなったんだね",1,"もういらない。勝手に出てくるんだ"],["知ってるよ",0,"…好きって返してよ！"]]]]},
  {id:"ttd_vs_ploy",need:G=>{const L=(G.cal||[]).filter(x=>(x.a==="ploy"&&x.b===c)||(x.a===c&&x.b==="ploy"));const x=L[L.length-1];return !!x&&gameWeek(G)-(x.absWeek||0)<=2;},rep:12,x:[
   ["プロイとの試合、終わった。コラート対コラート。父ちゃんが配信を見て、二人ともに電話くれたんだ",[["お父さん、何て？",1,"「コラートの二人だ。一人は蹴り、一人はヒザ。俺はどっちも誇らしい」って …父ちゃんが「蹴り」って言った！"],["楽しかった？",2,"最高だった！五ラウンド目、プロイも笑ってた！"],["どっちが勝った？",0,"大事なことじゃないよ。もうソムタム食べに行ったし"]]],
   ["プロイが、あたしの蹴りはヒザを迷わせるって。すっごく誇らしい",[["プロイにとっては最高のほめ言葉だね",2,"…そう！プロイはクルー・デーンよりほめないんだから"],["本当にいい蹴りだよ",1,"ありがとね"],["プロイのヒザ、大丈夫だった？",1,"大丈夫。前より丈夫になったって言ってた"]]],
   ["今夜はプロイと一緒に、屋台でつくね団子を食べた。またあたしのネタで笑ってくれたよ",[["同じネタ？",1,"同じネタ！毎回笑ってくれるんだ"],["二人が仲いいの、うれしいよ",2,"…コラートの女が二人、同じジム。最高だよ"],["つくね、おいしい？",1,"おいしい！おみやげも買ってきたよ"]]]]},
  {id:"ttd_moved",need:G=>rgdIn(G,c)&&!!G.region.joined&&G.region.joined[c]!=null&&gameWeek(G)-(+G.region.joined[c]||gameWeek(G))<=6,x:[
   ["このジムでの最初のご飯、ファーとカティの間に座ってたんだ。うちより声がでかかったよ！",[["ようこそ",2,"…ありがと。ご飯よそいながら、ちょっと泣いちゃった"],["ファーがいちばんうるさかったでしょ",1,"ファーとあたし、互角！クルー・デーンがお皿を叩いて止めてた"],["もう慣れた？",1,"最初の一口から慣れてたよ！"]]],
   ["あたしの部屋、プロイの隣なんだ。モーラムの音を下げろって、もう三回も壁を叩かれた",[["ちょっと下げてね",1,"…二つ下げた。まだうるさいけど"],["プロイもそのうち慣れるよ",2,"プロイが、三曲目はいい曲だって！あはは"],["イヤホンで聴きなよ",0,"それじゃ楽しくないよ"]]],
   ["デーンおばさんに、男の選手よりもち米を食べるって言われた",[["もち米は力になるからね",2,"そう！コラートの力！"],["たくさん食べても太らないね",1,"蹴りで全部燃やすんだ！"],["ちょっと減らしたら？",0,"減らさない！"]]]]}],
 hearts:{
  30:G=>[{...N("夜十時すぎ、タプティムから電話が来た。会場の裏の道ばたのお粥屋だ。まわりの音が、いつもと違って静かだった"),bg:"night_isan"},
   T("sad","今日、判定負けした …みんなもう帰った。あとで行くって言ったけど、一人でここに座ってる"),
   T("sad","お粥、もう冷めた。まだ一口も食べてない …一人じゃ、食べられないんだ"),
   {n:"nar",t:"どうする？",choice:[
    C("「そこで待ってて。今から行って、隣で食べるから」",3,[N("二十分後、君は向かいに座って、お粥をもう一杯頼んだ。タプティムは冷めたお粥を全部食べきった"),T("flustered","…お粥、すっかり冷めてたけど、全部食べたよ")]),
    C("ビデオ通話でスマホをコップに立てかけ、画面越しに一緒にインスタント麺を食べる",3,[N("夜十時にジムの台所でインスタント麺をゆでる君を見て、タプティムは泣きながら笑った"),T("happy","…今はもう、一人で食べてないね")])]},
   T("happy","ありがとね …お粥代はあたしが払うから")],
  85:G=>[{...N("練習のあとの小さなパーティー。タプティムがいつものように大音量でモーラムをかけ、急に音楽を止めた。練習場の真ん中に立ち、直してもらった父のピンを手に持って"),bg:"camp_night"},
   T("flustered","曲、完成したよ。一番だけって言ってたやつ …今は四番まである"),
   N("タプティムは三本の弦を弾いた。まだ少し震える音で、ゆっくりとラムプルーンを歌い出す。ジムじゅうが静まり返り、大きく息をする人もいなかった"),
   N("最後の一節で、彼女は歌った。「茶トラ猫はもう寂しくない。にぎやかだからじゃなくて、この人と静かにいられるから」"),
   T("sad","…終わったよ。みんな黙っちゃった。あたし、こういう静けさが怖いんだ"),
   {n:"nar",t:"どうする？",choice:[
    C("いちばん最初に拍手して、もう一回と叫ぶ",4,[N("ジムのみんなが続いて拍手した。ファーが泣き、カティがアンコールを叫び、プロイがゆっくりうなずいた"),T("happy","…さっき静かだったの、みんなちゃんと聴いてくれてたからなんだ。やっとわかった")]),
    C("隣に行って黙って座り、手を握る",4,[N("君は何も言わずに、練習場の真ん中のタプティムの隣に座った。静けさは十秒続き、それからジムのみんなが拍手し始めた"),T("flustered","…全然怖くない十秒だった")])]}]},
 ms:[
  {bg:"kitchen",steps:G=>[N("ある日の夕食。ジムの長いテーブルには君とタプティムだけ。ほかのみんなは縁日を見に行った。タプティムがいつになく静かだった"),
   T("sad","ねえ… また今度話すって言ってた話、するね。なんであたし、一人でご飯を食べるのが嫌なのか"),
   T("sad","十二のとき、足が長いから、パンチじゃなくて蹴りを選んだ。父ちゃんのジムは重いパンチのジムなのに、娘が蹴りを選んだ …父ちゃん、まる一年、口をきいてくれなかった"),
   T("sad","毎日、あたしが練習から帰る前に、父ちゃんは先に食べ終わってた。あたしのご飯は、おおいの下に置いてあって。三百六十五日、台所で一人で食べた"),
   {n:"nar",t:"何て言う？",choice:[
    C("「明日は一緒に食べるのを待ってる。あさっても」",4,[T("flustered","…約束だよ。あたし、見張ってるからね"),N("翌日、テーブルの端に紙が一枚貼ってあった。クルー・デーンの字で「このテーブルの掟 第1条：一人で食べる者はいない」"),T("happy","クルー・デーンが自分で書いたんだよ！写真撮っといた！")]),
    C("彼女の皿にもち米をよそい、食べ終わるまで一緒に座って食べる",4,[N("君はできるだけゆっくり食べた。タプティムもゆっくり合わせた。カレーがすっかり冷めるまで、二人はそこに座っていた"),T("happy","…あの年、一日でもこうやって座ってくれる人がいたら、こんなに怖くなかったと思う")])]},
   T("happy",rgdYL(G,c,"この話、母ちゃん以外、誰にもしたことなかったんだ …二人目だよ","この話、誰にもしたことなかったんだ …最後まで聞いてくれて、ありがと"))]},
  {bg:"camp_phimai",steps:G=>[N("ピマーイの重いパンチのジム。ペット兄ちゃんとニン兄ちゃんが、家の裏のリングで腕を組んで待っていた"),
   {n:"npc",who:"ニン兄ちゃん",t:"お前、チェンマイのジムですごく強いんだってな。タプティム、一ラウンド上がれ。お前のきれいな蹴りが、俺のパンチに何ができるか見せてみろ"},
   T("pout","…一ラウンドだけだよ。わからせてあげる"),
   N("一ラウンド目、ニン兄ちゃんが重いパンチで追い込んだ。タプティムはラムプルーンのリズムで回りながら下がり、左のハイキックを一つ、間合いどおりに決めた。ニン兄ちゃんはよろけてロープにもたれた"),
   {n:"npc",who:"ペット兄ちゃん",t:"…ニン、下りろ。妹は三年前から、お前より強いんだ"},
   {n:"nar",t:"ニン兄ちゃんは動かなかった。それから、君を振り返った",choice:[
    C("「タプティムの蹴りは、子どもの頃、お兄さん二人のパンチを避けるうちに覚えたものです」",4,[{n:"npc",who:"ニン兄ちゃん",t:"…本当か、タプティム"},T("flustered","ほんとだよ！兄ちゃんたち、教えるつもりなしで、あたしに避け方を教えてたんだ"),{n:"npc",who:"ニン兄ちゃん",t:"…じゃあ、うちの蹴りでもあるんだな。悪かったな、きれいな蹴りなんて言って"}]),
    C("ニン兄ちゃんに冷たいタオルを渡す",3,[{n:"npc",who:"ニン兄ちゃん",t:"…礼儀のいいジムだな、タプティム"},T("happy","あたしのジムだもん！"),{n:"npc",who:"ニン兄ちゃん",t:"来年、俺にも蹴りを教えてくれ。四十で蹴れるようになりたい"}])]},
   T("happy","兄ちゃんたちに見てもらえるのを、ずっと待ってたんだ …今日、見てくれた")]},
  {bg:"khmer",steps:G=>[N("午前五時のピマーイ遺跡。タプティムに誘われて、門の隙間から昇る朝日を見に来た。観光客は一人もいない"),
   T("flustered","静かにしてみるね。十分。話さない。曲もかけない …先に話しちゃだめだよ"),
   N("一分目、タプティムの手が動いた。三分目、足でリズムを取った。五分目、彼女はじっとして、石の門からゆっくり差してくる最初の光を見ていた"),
   N("八分目、涙が静かに頬を流れた。すすり泣きの声もなく"),
   {n:"nar",t:"十分たった",choice:[
    C("まだ何も言わずに、彼女が先に話すのを待つ",4,[T("sad","…父ちゃんのこと考えてた。口をきいてくれなかった年、あたし、嫌われたんだと思ってた。でも、さっき静かにしてたら、父ちゃんも、なんて言えばいいかわからなかったのかなって思えたんだ"),T("happy","黙ってるからって、嫌いとは限らない …ここで初めてわかった")]),
    C("「十分も静かにできたね」",3,[T("happy","…全然怖くない十分だった。隣に座ってる人がいたから"),T("sad","でも、なんで泣いてるのか、わかんない …父ちゃんのこと考えてたからかな")])]},
   T("happy","この遺跡は、千年も静かなんだよね …あたしは十分静かにできた。それだけでも、えらいよね")]},
  {bg:"camp",steps:G=>[N("プロイが練習場の隅で、一人でヒザにテープを巻いていた。タプティムがつくね団子を二本持って隣に座る"),
   T("happy","プロイ！新ネタ！コラートの人はなんでつくね団子を立って食べると思う？ …座ったら、コラートの気分が抜けちゃうから！"),
   P("pout","…今まで聞いた中で、いちばんつまらない"),N("プロイはそう言ってから、笑い出した。ジムの誰も聞いたことのないほど、大きな声で"),
   P("sad","タプティム …昔いたコラートのジムには、タプティムみたいに笑う人はいなかった。黙るまで練習して、勝っても黙って、痛くても黙ってた"),
   T("sad","…あたしがうるさいのは、静かなのが怖いからだよ、プロイ。すごくなんかないんだ"),
   {n:"nar",t:"コラートの二人が君を振り返った",choice:[
    C("「二人で交代に教え合いなよ。一人は静かにするのを、もう一人は笑うのを」",4,[P("happy","…笑い方って、教えられるの？"),T("happy","じゃあプロイがあたしに静かにするのを教えて、あたしがプロイに笑い方を教える！決まり！")]),
    C("座って、一緒につくね団子を食べる",3,[N("三人は短い静けさの中でつくね団子を食べた。タプティムは怖がらず、プロイは気まずそうにしなかった"),P("happy","…こういう静けさなら、いいね、タプティム"),T("happy","いいよ！プロイとマネージャーさんがいる静けさなら、平気！")])]},
   T("happy","コラートの二人、同じジム。父ちゃんに電話しよっと")]},
  {bg:"lecture_hall",steps:G=>[N("タプティムに連れられてバンコクへ行き、弟が法学部の教室で発表するのを見た。題は「公正な選手契約」"),
   N("スクリーンにはナーガリーグの契約書14.3条が映り、赤い下線が引いてある。弟は、この条項がどう選手をだますのか、ゆっくり説明した"),
   {n:"npc",who:"タプティムの弟",t:"法学部を選んだのは、姉がこんな契約にサインしかけたからです …すべての選手に、契約書を読んでくれる人がいてほしい。姉には、いなかったので"},
   T("sad","…知らなかった。あたし、無理やり勉強させてるんだと思ってた"),
   N("授業のあと、弟がやって来て、君に書類の束を差し出した"),
   {n:"npc",who:"タプティムの弟",t:"新しい選手契約書の草案です。卒業制作で書きました。もしよければ、ジムで使ってみてください"},
   {n:"nar",t:"何と答える？",choice:[
    C("「シリチャイジムで使うよ。それから卒業したら、君を法律の相談役に雇う」",4,[T("happy","…マネージャーさん！また泣いちゃうよ、学部のみんなの前で！"),{n:"npc",who:"タプティムの弟",t:"姉ちゃん、スクリーンが映ったときから泣いてましたよ"}]),
    C("「こういう形で、お姉さんの力になってくれてありがとう」",4,[{n:"npc",who:"タプティムの弟",t:"…姉は蹴りで僕を守ってくれた。僕はペンで姉を守ります。公平でしょう"},T("happy","公平すぎるよ！")])]},
   T("happy","あたしが払った学費は、一バーツ残らず …みんなのための、いい契約書になって返ってきたんだね")]},
  {bg:"home_tabtim",steps:G=>[N("ピマーイの田んぼの家。タプティムの父はマンゴーの木の下に座り、ごつごつした手で、タプティムが持ってきた弦の切れた古いピンを抱えていた"),
   D("…このピン、まだあったのか。捨てたと思っとった"),T("sad","捨てないよ、父ちゃん。父ちゃんが直してくれるの、待ってたんだ"),
   N("父は長いこと黙り、やがて立ち上がって家から新しい弦を持ってくると、ゆっくりと自分で張り替えた。手が少し震えていた"),
   D("この曲は、お前が生まれた夜に弾いた …あのときは、この子も俺みたいに重いパンチを打つんだろうと思っとった"),
   D("口をきかなかった年、怒ってたんじゃない。恥ずかしかったんだ。自分の娘が、俺の教えられない道を選んだのが …そしてお前は、その道で俺より強くなった"),
   N("父はピンを弾いた。ゆっくりとしたラムプルーン。タプティムは、小屋の鶏が起きるほど大声で泣いた"),
   {n:"nar",t:"どうする？",choice:[
    C("約束どおり、ティッシュを差し出す",4,[T("flustered","…ほんとにティッシュ、持っててくれた！"),D("ははは、うちの婿は気が利くなあ"),T("flustered","父ちゃん！まだそんなんじゃないってば！")]),
    C("「この曲、タプティムに教えてみませんか」",4,[D("…ここに座れ、娘よ"),N("父は娘の手をピンの弦にのせ、一音ずつ教えた。蹴りを選ぶ人もパンチを選ぶ人もいなかった、十五年前と同じように")])]},
   T("happy","父ちゃんが、あたしを娘って呼んだ …もう「はぐれっ子」じゃないよ")]},
  {bg:"fair_fest",steps:G=>[N("ピマーイのお祭り。遺跡のそばの大きなモーラムの舞台で、タプティムが父のピンに合わせ、開幕のワイクルーを舞うよう招かれた"),
   N("父は舞台の脇でピンを弾き、ペット兄ちゃんとニン兄ちゃんが太鼓でリズムを刻む。母と弟妹は最前列に座り、法学部の弟は「タプティム姉」と書いた電光板を掲げている"),
   N("タプティムはゆっくりとワイクルーを舞った。どの動きもコラートムエタイの型。それでいて、一歩一歩がラムプルーンのリズムに合っている。会場じゅうが静かに見守り、誰も声を出さなかった"),
   N("タプティムは、その静けさをまったく怖がっていなかった"),
   T("happy","（舞を終え、舞台の前に立つ君に向かって、マイクで叫ぶ）マネージャーさん！舞い終わったよ！今夜は家族みんなで一緒にご飯だ！"),
   N("その夜、マンゴーの木の下の食事の輪は、この家で今までいちばん長かった。タプティムの家族、見に来たシリチャイジムのみんな、そして彼女の隣に座る君"),
   {n:"nar",t:"タプティムが水のコップを掲げた",choice:[
    C("「明日、お皿を洗うデーンおばさんに」",5,[T("happy","…デーンおばさんに！あはは、デーンおばさんだけコップを上げてない"),N("みんながコップを掲げた。タプティムの父が、誰よりも高く掲げていた")]),
    C("みんなの前で、茶トラ猫の歌を歌ってとお願いする",5,[T("flustered","…父ちゃんの前で！？"),N("タプティムはマンゴーの木の下で、四番までの歌を歌った。父は、キーを聞かずにピンで合わせた")])]},
   T("happy",rgdYL(G,c,"茶トラ猫は、もう寂しくないよ。にぎやかだからじゃなくて、毎回一緒にご飯を食べる人がいるから …これからの毎回も、ね","茶トラ猫は、もう寂しくないよ …ずっと一緒にご飯を食べてくれて、ありがとね")),N("（タプティムの物語、全七章完結）")]}],
 fest:[
  ["sports","sportsday",G=>[N("郡の運動会。タプティムは誰にも頼まれていないのに、ピンク組のチアリーダーに名乗り出た。化粧もばっちり、両手にポンポン"),
   T("happy","子どもの頃、学校でチアを三年もやってたんだ！振り付け、まだ全部覚えてるよ！"),
   {n:"nar",t:"タプティムがポンポンを片方差し出した",choice:[
    C("ポンポンを受け取って、一緒に踊る",4,[N("君の踊りがひどすぎて、緑組の応援席が笑った。タプティムはもっと大声で笑い、それから両方の組が観客席じゅうで一緒に踊り出した"),T("happy","どっちが勝っても関係ない！もう最高に楽しいもん！")]),
    C("代わりに、彼女の名前の応援板を掲げる",4,[T("flustered","…あたしの名前の板！？誰が作ったの！"),N("板には君の字で「茶トラ猫、がんばれ」と書いてあった。タプティムは組のみんなの前で、観客席の真ん中で泣いた")])]}]],
  ["loy","loy_night",G=>[N("ロイクラトンの夜。タプティムは、会場でいちばん大きなバナナの幹で灯籠を作り、線香とろうそくを隙間なく立てた"),
   T("happy","大きいのは、お願いがいっぱいあるからだよ！一つ目は弟の卒業、二つ目は父ちゃんの健康、三つ目は兄ちゃんたちが落ち着くこと、四つ目は…"),
   T("flustered","四つ目は、教えない"),
   {n:"nar",t:"どうやって流す？",choice:[
    C("一つの灯籠を一緒に流して、四つ目を当てる",4,[T("flustered","…当たり！口に出しちゃだめ！"),N("大きな灯籠はゆっくりと流れ、十本以上のろうそくの光が、水面を明るく照らした")]),
    C("小さな灯籠をもう一つ作って、並べて流す",4,[T("happy","小さいのがマネージャーさん、大きいのがあたし。並んで流れるんだよ！"),N("二つの灯籠は同じほうへ流れていった。小さいほうが大きいほうにぶつかって、そのままくっついて進んだ")])]}]],
  ["newyear","newyear",G=>[N("大みそかの夜、タプティムがジムの前で豚の焼き鍋をして、全員を招いた。隣の店の人も、野良犬三匹も"),
   T("happy","お正月は、大勢で食べなきゃ！人が多ければ、その年は寂しくないんだから！"),
   {n:"nar",t:"三…二…一…",choice:[
    C("今年最初の肉を、彼女に焼いてあげる",4,[T("flustered","…今年最初の一枚だよ！ゆっくり食べるね"),N("花火が空いっぱいに開くあいだ、タプティムは人生でいちばんゆっくり噛んだ")]),
    C("みんなで、イサーンの言葉で数えようと誘う",4,[N("ジムじゅうが、あやしいイサーンなまりで「三、二、一」と数えた。タプティムは笑いすぎて、地面に座り込んだ"),T("happy","人生でいちばん楽しいお正月だ！")])]}]],
  ["kathin","temple",G=>[N("ピマーイのお寺の、僧衣を納めるお祭り。タプティムに連れられて、僧衣の行列に加わった。母が自分で織った僧衣を持って、先頭を歩いている"),
   T("happy","この僧衣、母ちゃんが三か月かけて織ったんだ。毎年、試合があって帰れなかったけど、今年は帰れたよ"),
   {n:"npc",who:"タプティムの母",t:"うちの子の大事な人、ちょっと寄付の木を担ぐのを手伝っておくれ。うちの娘が小さい頃くらい重いよ"},T("flustered","母ちゃん！"),
   {n:"nar",t:"どうする？",choice:[
    C("ペット兄ちゃん、ニン兄ちゃんと一緒に、寄付の木を担ぐ",4,[N("三人で寄付の木を担いで、お堂を三周した。ニン兄ちゃんが小声で言った。「妹は、愛し方が激しいぞ。大事にしてやってくれ」"),T("happy","…ニン兄ちゃん、何か言ったでしょ！見てたんだからね！")]),
    C("タプティムの母の隣を歩いて、僧衣を持つのを手伝う",4,[{n:"npc",who:"タプティムの母",t:"あの子は声は大きいけど、心はやわらかいからね。よろしく頼むよ"},T("flustered","…母ちゃん、何話してるの！「心はやわらかい」って聞こえたよ！")])]}]]],
 anniv:[
  [13,"food",G=>[N("三か月。タプティムに連れられて、会場の裏の道ばたのお粥屋へ来た。彼女が負けて、一人で座っていたあの夜と同じ店だ"),
   T("happy","この店のお粥、ほんとにおいしいんだよ。あの夜は、味わえなかったんだ"),
   T("flustered","熱いお粥を二杯頼んだよ。もう冷ましたりしないからね")]],
  [26,"home_tabtim",G=>[N("半年。タプティムに連れられてピマーイへ帰ると、母があの絡み合うナーガの柄の絹を、両手で差し出してくれた"),
   {n:"npc",who:"タプティムの母",t:"最初の一枚は、父ちゃんのために織った。これは、うちの娘をお腹いっぱいにしてくれる人のために織ったんだよ"},
   {n:"nar",t:"どうする？",choice:[
    C("すぐに絹を身につけて、お母さんに手を合わせる",4,[T("flustered","…着ると、すっごくすてき！母ちゃん！写真撮って村じゅうに自慢しないで！"),N("母はもう写真を三十枚も撮っていた")]),
    C("「織ってくれてありがとう、お母さん」",4,[{n:"npc",who:"タプティムの母",t:"…もうお母さんって呼んでくれた"},T("happy","母ちゃんが泣いた！うちは全員泣き虫だよ！")])]}]],
  [52,"camp_night",G=>[N("一年。タプティムはジムじゅうのモーラムを止め、椅子を二つ屋上へ引っ張り上げた。音楽も、お菓子もない。あるのは空だけ"),
   T("happy","一年前は、静かなのが世界でいちばん怖かったんだよ"),
   T("flustered","今夜は、ピマーイより長く静かにしてみるね。時間、測ってて"),
   {n:"nar",t:"どうする？",choice:[C("星が空いっぱいになるまで、静かに座っている",4,[N("二人は二時間、静かに座っていた。流れ星が通ったとき、タプティムは一言だけ言った。「好き」"),T("happy","…今のは、しゃべったうちに入らないからね")]),C("「好き」とささやいて、また黙る",4,[T("flustered","…ずるい！もう静かになんてできないよ！")])]}]]],
 cards:{
  rgd_tt_n:{r:"N",t:"このテーブルの掟 第1条",hint:"タプティムの第一章を読む",bg:"kitchen",need:G=>!!G.seen.rgd_tabtim_ms_0,steps:[N("ジムの長いテーブルの端に貼られた一枚の紙。クルー・デーンの字で「このテーブルの掟 第1条：一人で食べる者はいない」"),T("happy","ラミネートしといたよ！雨が降ってもふやけない！")]},
  rgd_tt_r1:{r:"R",t:"二人の兄",hint:"タプティムが、ピマーイでニン兄ちゃんとリングに上がる",bg:"camp_phimai",need:G=>!!G.seen.rgd_tabtim_ms_1,steps:[N("ペット兄ちゃんとニン兄ちゃんが、ピマーイの重いパンチのジムのリングの前で、タプティムを挟んで立っている。三人とも片手ずつ拳を突き上げ、タプティムだけは足を上げた"),T("happy","パンチが二人、蹴りが一人 …これでうちの家は完璧だよ！")]},
  rgd_tt_r2:{r:"R",t:"ピマーイの十分間",hint:"タプティムがピマーイ遺跡で静かに座る",bg:"khmer",need:G=>!!G.seen.rgd_tabtim_ms_2,steps:[N("最初の光が、遺跡の門の隙間から差し込む。タプティムは石段にじっと座っている。音楽も、声もない。頬に乾いた涙の跡だけ"),T("flustered","…あたしが静かにできるって、誰にも言わないでよ。評判が落ちちゃうから")]},
  rgd_tt_sr:{r:"SR",t:"コラートの女、二人",hint:"タプティムとプロイが一緒につくね団子を食べる",bg:"camp",need:G=>!!G.seen.rgd_tabtim_ms_3,steps:[N("練習場の隅。プロイとタプティムが同じ柱にもたれ、一本ずつつくね団子を持っている。プロイは笑い、タプティムは同じネタを五回目に話している"),P("happy","…もう五回目。相変わらず、つまらない"),T("happy","でもプロイ、毎回笑ってるよ！")]},
  rgd_tt_ssr:{r:"SSR",t:"ピマーイの舞台のモーラム",hint:"タプティムの最終章",bg:"fair_fest",need:G=>!!G.seen.rgd_tabtim_ms_6,steps:[N("ピマーイ遺跡のそばのモーラムの舞台。タプティムが父のピンに合わせ、コラートムエタイのワイクルーを舞う。二人の兄が太鼓を叩き、会場じゅうが静かに見守っている"),T("happy","会場じゅうが静か。でも、あたし、全然怖くないよ …みんなが、ちゃんと聴いてくれてるってわかるから"),T("flustered","今夜は家族みんなで一緒にご飯だよ！一人で食べるのは禁止！")]}}});}

/* v1.91.235 (Man): ชบา — few words, fixes things that aren't broken. Her arc: why she fixes everything (she couldn't fix her
   brother), saying "tired" for the first time in ten years, a stray cat she keeps instead of fixing, her brother walking to her
   fight, a twelfth letter, the sea she secretly fears, and a fight for herself. Southern speech, terse (ม่าย · หรอย · แหลง · ฉาน). */
{const c="chaba",S=rgdS(c),N=rgdN,C=(t,n,then)=>rgdC(c,t,n,then),M=(f,t)=>({n:"mali",f,l:"casual",t}),BR=t=>({n:"npc",who:"チャバーの兄",t});
rgdRegister(c,{
 chats:[
  {id:"cbd_fix",x:[
   ["…ジムの裏の柵、直した",[["壊れてたの？",1,"…壊れてない。でも壊れそうだった"],["ありがとう",2,"…うん"],["どうして先に言わなかったの？",0,"…今、言った"]]],
   ["二階のお風呂場のドア、直した。ちょうつがいがうるさかった",[["三年も鳴ってたのに、誰も直さなかったよ",2,"…もう鳴らない"],["直すの、うまいね",1,"…お父さんに教わった。船の修理"],["少しは休んでいいんだよ",0,"…別に"]]],
   ["…明日は台所の扇風機を直す",[["まだよく動いてるよ",2,"…知ってる。壊れる前に直す"],["手伝おうか？",1,"…ドライバー、持っててくれればいい"],["デーンおばさん、喜ぶね",1,"…追い出された"]]]]},
  {id:"cbd_tired",x:[
   ["…聞かなくていい",[["何を？",1,"…疲れてるかって。みんな聞く"],["じゃあ聞かないよ",2,"…ありがと"],["疲れた？",0,"…聞かなくていいって言った"]]],
   ["兄ちゃんの船がひっくり返ったとき、みんながお母さんに、疲れてるかって聞いた。お母さんは毎回、ううんって",[["お母さん、うそついてたの？",1,"…疲れてた。でも言ったら、兄ちゃんが自分を責めるから"],["だから君も、お母さんと同じ答え方をするんだね",2,"…ん。うつった"],["お母さん、強いね",1,"…強すぎて、疲れてた"]]],
   ["…今日は、疲れてない",[["わかった、もう聞かない",2,"…ありがとう …ちょっとだけ疲れてる"],["本当に？",0,"…本当"],["疲れたら言ってね",2,"…わかった"]]]]},
  {id:"cbd_cat",x:[
   ["いつもの野良猫、また来た",[["もう名前つけた？",2,"…つけない。つけたら好きになる"],["毎日ごはんあげてるの？",1,"…一日二回"],["この辺、野良猫が多いね",0,"…この子は違う"]]],
   ["後ろ足を引きずってる。車にひかれたみたい",[["病院に連れていこう",2,"…行く。明日。お金は私が払う"],["まだ走れる？",1,"…遅い。でも走る"],["野良猫って、そういうものだよ",0,"…そうじゃだめ"]]],
   ["…膝の上で寝てる。一時間。足がしびれた",[["動かないで",2,"…動かない"],["かわいいお母さんだね",1,"…かわいい。すごく"],["下ろせばいいのに",0,"…別に"]]]]},
  {id:"cbd_brother",x:[
   ["兄ちゃん、五歩歩けた",[["おめでとう！",2,"…兄ちゃん、泣いてた。私は泣いてない …ちょっとだけ"],["お医者さんの話より早いね",2,"…医者は、一生無理って。兄ちゃんは聞かなかった"],["まだ五歩だよ",0,"…五歩は、五年ぶん"]]],
   ["兄ちゃん、来月私の試合を見に来るって。自分で歩いて",[["一緒に来てもらおう。席を用意するよ",2,"…ありがと"],["危なくない？",1,"…転びそうで怖い"],["とてもいいね",1,"…うん。一緒に怖がって"]]],
   ["…みんなの前で兄ちゃんが転んだら、どうすればいい",[["転ばせて、自分で立たせてあげて",2,"…いちばん難しい。手伝わないの"],["そばに立ってるよ",1,"…ありがと"],["転ばないよ",0,"…わからない"]]]]},
  {id:"cbd_sea",x:[
   ["お母さんが海の写真をくれた。今夜は、静か",[["一緒に水を見に行く？",2,"…アーンケーウ湖。夜八時。海じゃない。でも、同じくらい静か"],["ここには海がないね",0,"…写真で見る"],["プーケットが恋しい？",1,"…ちょっとだけ"]]],
   ["子どもの頃、チャイヤーでいちばん泳ぎがうまかった …あの夜までは",[["お兄さんの船がひっくり返った夜だね",2,"…ん。あれから、水に入ってない"],["今も泳げる？",1,"…わからない。試してない"],["マリよりうまい？",1,"…うまい。マリはずっと沈んでた"]]],
   ["…ヨットには乗れる。でも水には入れない。変？",[["変じゃないよ。水の上と水の中は違うから",2,"…そう。違う"],["そのうち入れるよ",1,"…わからない"],["ちょっと変かな",0,"…うん"]]]]},
  {id:"cbd_mali",x:[
   ["マリがまたドアの下に手紙を差し込んだ。四行",[["何行返したの？",1,"…四行。同じ。公平"],["二人ともかわいいね",2,"…かわいいのはマリ。私じゃない"],["LINEでもいいのに",0,"…似てない"]]],
   ["マリが言ってた。子どもの頃、私が靴ひもの結び方を教えたって。マリは覚えてた",[["君は覚えてる？",2,"…覚えてる。ひもがほどけて、マリが泣いた。三回"],["マリは記憶力がいいね",1,"…私のことだけ"],["すごくかわいい",1,"…うん"]]],
   ["…手紙十一通、まだ引き出しの中。マリが読みたがってる",[["読ませてあげなよ",2,"…一日一通"],["好きにすればいいよ",1,"…先に考える"],["もう捨てていいんじゃない？",0,"…別に"]]]]},
  {id:"cbd_food",x:[
   ["カオヤム。私が作る。明日の朝",[["すごく食べたい",2,"…二皿作る"],["カオヤムって何？",1,"…ご飯。野菜。ナムブードゥー。おいしい"],["野菜は食べないんだけど",0,"…食べなきゃだめ"]]],
   ["このナムブードゥー、お母さんがプーケットから送ってくれた。お母さんが自分で漬けた",[["お母さん、漬けるのがうまいね",1,"…三年。大きなかめで"],["デーンおばさんにも分けてあげてよ",2,"…デーンおばさん、気に入った。半分盗まれた"],["匂い、きつい？",1,"…きつい。おいしい"]]],
   ["…おいしい？",[["すごくおいしい",2,"…南の言葉。誰に教わった"],["すごくうまいよ",1,"…うん、いい"],["ちょっとしょっぱいかな",0,"…ブードゥーはしょっぱい。普通"]]]]},
  {id:"cbd_words",x:[
   ["マネージャーは、よくしゃべる",[["君はあんまりしゃべらない",1,"…ちょうどいい"],["うるさい？",2,"…うるさくない。聞いてると楽しい"],["「うるさくない」って、本当？",1,"…本当"]]],
   ["家では、お父さんは一日に十語。お母さんが家族みんなのぶん話す",[["君はお父さん似だね",2,"…ん。お父さんと私は、船を直しながら話す"],["お母さん、疲れるだろうね",1,"…お母さんは、話すのが好き"],["静かな家だね",1,"…波の音の家"]]],
   ["…今日はたくさん話した。もう三十語",[["数えてたの？",1,"…マリが数えてる"],["聞けてうれしいよ",2,"…明日は三十一"],["すごいね",0,"…うん"]]]]},
  {id:"cbd_boat",x:[
   ["ダムの小さいヨット。帆が破れてた。縫った",[["帆まで縫えるの？",2,"…お父さんに教わった。七つのとき"],["また乗りに行く？",2,"…日曜。風がいい"],["持ち主は知ってるの？",0,"…知ってる。もうただでくれた"]]],
   ["船の上では怖くない。手を落ち着かせないといけないから",[["試合のときみたいに、手が落ち着くんだね",2,"…ん。風と相手は、同じ"],["でも水の中は怖い？",1,"…水の中には、つかまるものがない"],["船だって危ないよ",0,"…知ってる"]]],
   ["…いつか、兄ちゃんを船に乗せる",[["お兄さん、すごく喜ぶよ",2,"…前は、兄ちゃんが私を乗せてくれた"],["安全かな？",1,"…私が見てる"],["一緒に行ってもいい？",2,"…いいよ。三人で"]]]]},
  {id:"cbd_naka",x:[
   ["ナーガは前に、兄ちゃんのことを広告に使った。一言も聞かずに",[["まだ怒ってる？",2,"…怒ってる。静かに"],["ひどいね",1,"…うん"],["もう終わったことだよ",0,"…終わってない"]]],
   ["広告では、兄ちゃんが車椅子で、悲しい音楽 …兄ちゃんはあんなふうに悲しんだことない。兄ちゃんは面白い人",[["お兄さん、どんなふうに面白いの？",2,"…自分の足で、毎日冗談を言う。私は笑わない。兄ちゃんが自分で笑う"],["本当のお兄さんを知らないんだね",2,"…知らない"],["広告って、そういうものだよ",0,"…そうじゃだめ"]]],
   ["…兄ちゃんのこと、かわいそうって聞かないでくれて、ありがとう",[["お兄さんは、面白い普通の人だよ",2,"…そう。普通"],["かわいそうなんかじゃないよ",1,"…うん、いい"],["どういたしまして",0,"…うん"]]]]},
  {id:"cbd_gloves",x:[
   ["ジムのグローブ全部に油を塗った。二十三組",[["全部？",1,"…マネージャーのも。試合しなくても塗る"],["本当にありがとう",2,"…革が乾いて割れてた。よくない"],["手、疲れない？",0,"…聞かなくていい"]]],
   ["カティのグローブがいちばん継ぎはぎだらけ。縫い足しておいた",[["カティは知ってるの？",1,"…知らない。言わないで"],["静かに、みんなの面倒を見てるんだね",2,"…物の面倒。人よりずっと簡単"],["新しいの、買ってあげるのに",0,"…あれは、チャイじいちゃんの"]]],
   ["…人の面倒は、難しい。苦手",[["思ってるより、うまいよ",2,"…わからない"],["少しずつ慣れればいいよ",1,"…うん"],["まあ、そうだね",0,"…うん"]]]]},
  {id:"cbd_storm",x:[
   ["嵐が来る。ジムの屋根、確かめた。ロープも増やした",[["もう下りてきて。危ないよ",2,"…下りた。全部結んだ"],["すごいね",1,"…うん"],["嵐の中で、どうして上ったの？",1,"…嵐の前。中じゃない"]]],
   ["嵐の夜は、眠れない。あの夜から",[["船がひっくり返った夜も、嵐だった？",2,"…ん。こういう強い風"],["寝る前に話そうか",2,"…嵐がやむまで話す"],["もう寝なよ",0,"…眠れない"]]],
   ["…風、やんだ",[["もう眠れるよ",2,"…やってみる …話してくれて、ありがとう"],["何も壊れてないよね？",1,"…壊れてない。結んである"],["ならいいわ",0,"…うん"]]]]},
  {id:"cbd_smile",x:[
   ["マリが、最近よく笑うねって。うそ",[["本当だよ。見てて思った",2,"…うそ …ちょっとだけ本当"],["マリは目ざといね",1,"…私のことだけ、目ざとい"],["笑うのはいいことだよ",1,"…気をつける"]]],
   ["笑ってるとき、自分じゃ気づかない。言われてわかる",[["じゃあ、毎回教えるよ",2,"…言わなくていい …言ってもいい"],["気づかずに笑うのが、いちばんいい",2,"…うん"],["よく笑うね",0,"…別に"]]],
   ["…今、笑ってた？",[["笑顔",2,"…うん"],["チャットだから見えなかった",1,"…写真、送ってもいい。やっぱり送らない"],["さあね",0,"…うん"]]]]},
  {id:"cbd_shop",x:[
   ["プーケットの兄ちゃんの船の修理屋。兄ちゃん一人でやってる",[["お兄さんも船を直せるんだ",1,"…私よりうまい。座って直せる"],["お兄さん、会いたがってるよ",2,"…毎晩電話が来る。長くしゃべる"],["手伝いの人はいるの？",1,"…いない。雇えない"]]],
   ["この前の試合の賞金、兄ちゃんの道具に送った",[["お兄さん、喜ぶね",2,"…怒られた。貯めておけって"],["優しいね",1,"…優しくない。普通。兄ちゃんだから"],["自分のために取っておきなよ",1,"…半分は貯めてる"]]],
   ["…いい道具だって。二倍速く直せるって",[["兄妹そっくりだね",2,"…直すところは同じ"],["おめでとう",1,"…うん"],["次は何を直すの？",1,"…お父さんの船"]]]]},
  /* when she is yours */
  {id:"cbd_l1",need:G=>rgdL(G,c),x:[
   ["…恋人",[["うん、恋人だよ",2,"…うん"],["一言だけ？",1,"…一言でいい"],["何かあった？",0,"…打ってみただけ"]]],
   ["マリがお母さんに言った。お母さんがチャイヤーじゅうに言った。プーケットにも",[["有名になっちゃったね",1,"…プーケットのカオヤムの店で、マネージャーの名前を聞かれた"],["お母さん、喜んでた？",2,"…泣いてた。私のことで泣いたの、初めて"],["マリは口が軽いね",1,"…軽い。すごく"]]],
   ["…明日、何を直そう",[["何も直さなくていいよ",2,"…直さない。じゃあ、何する"],["じゃあ、椅子を直して",1,"…脚が揺れてた。知ってる。昨日の夜、直した"],["ただ一緒に座ってよう",2,"…いちばん難しい。でも、できる"]]]]},
  {id:"cbd_l2",need:G=>rgdL(G,c),x:[
   ["…今日は何も直さなかった。一日中",[["誇らしいよ",2,"…手がうずうずする"],["どうだった？",1,"…猫を見てた。三時間"],["変わってるね",0,"…うん"]]],
   ["猫の名前は「ナオ」。つけた",[["ぴったりの名前だね",2,"…この子が私を直してる。私がこの子を直したんじゃない"],["どうしてナオなの？",1,"…自分で考えて"],["変わった名前だね",0,"…変じゃない"]]],
   ["…ナオ、マネージャーの枕で寝てる。どうやって上がったのか、わからない",[["寝かせてあげて",2,"…嫌じゃないの？"],["下ろしなよ",0,"…下りない"],["この子、誰が大事か知ってるんだ",2,"…賢い猫"]]]]},
  {id:"cbd_l3",need:G=>rgdL(G,c),x:[
   ["…疲れた",[["おいで、肩にもたれて",2,"…行く"],["休みなよ",1,"…休んでる"],["何に疲れたの？",1,"…何もない。ただ疲れた。言ってるだけ"]]],
   ["この言葉、マネージャーにしか言わない。ほかの人には言わない",[["言ってくれてありがとう",2,"…うん"],["ほかの人にも言っていいんだよ",1,"…少しずつ"],["もっと言ってね",2,"…あんまり言わない。ちょうどいい"]]],
   ["…肩にもたれて、寝てた。十分",[["まだ寝てていいよ",2,"…マネージャーの足、しびれてる"],["足、しびれてない？",1,"…しびれてる。大丈夫"],["起きた？",0,"…うん"]]]]},
  {id:"cbd_l4",need:G=>rgdL(G,c),x:[
   ["お父さんが、また船で魚を獲りに行こうって。今度は一晩中",[["行く",2,"…お父さん、救命胴衣を用意する。二着。マネージャーのは大きいの"],["一晩中？",1,"…魚が出るのは三時"],["船酔いするんだけど",0,"…酔い止め、もう買った"]]],
   ["お父さん、マネージャーに十二語も話した。私には一か月でもそんなに話さない",[["何て言ってた？",1,"…言わない。お父さんとの秘密"],["お父さん、優しいね",2,"…優しい。口数が少ない。私みたい"],["数えてなかったよ",0,"…私が数えてた"]]],
   ["…お父さん、「この人は、手が落ち着いてる」って。最高のほめ言葉",[["じゃあ、合格したんだ",2,"…合格"],["網を引くとき、手が落ち着いてた",1,"…うん"],["うれしいよ",1,"…私もうれしい"]]]]},
  {id:"cbd_l5",need:G=>rgdL(G,c),x:[
   ["十二通目の手紙、書いた。マネージャーに",[["くれる？",2,"…ドアの下に差し込む。今夜"],["何て書いたの？",1,"…自分で読んで"],["長い？",1,"…三行"]]],
   ["…三行には、三行で返事。同じ",[["もう返事したよ",2,"…読んだ。三回"],["三行って難しいね",1,"…難しい。三日かけて書いた"],["返事しなくてもいい？",0,"…だめ"]]],
   ["マネージャーの最後の行、鉄の箱にしまう。水が入らない箱",[["水が入らない箱に？",1,"…海に備えて"],["全部取っておいてね",2,"…全部"],["どの行？",1,"…三行目"]]]]},
  {id:"cbd_l6",need:G=>rgdL(G,c),x:[
   ["…いつかムエタイをやめたら、兄ちゃんと船を直す",[["直すのを手伝いに行くよ",2,"…ドライバー、持ってて"],["プーケットは遠いよ",1,"…遠い。でも海がある"],["まだ先の話だよね？",1,"…先"]]],
   ["でも、マネージャーがチェンマイにいるなら、チェンマイで修理屋を開く",[["チェンマイに船はないよ",1,"…車椅子でもいい。自転車でも直す"],["お兄さんは？",1,"…兄ちゃんが、自分で選べって。初めて"],["今、決めなくてもいいよ",2,"…ん …うん"]]],
   ["…海か山か。どっちでもいい",[["大事なのは、誰といるか",2,"…うん"],["山のほうがいいよ",0,"…海がない"],["南部なら両方あるよ",1,"…ある"]]]]},
  {id:"cbd_vs_mali",need:G=>{const L=(G.cal||[]).filter(x=>(x.a==="mali"&&x.b===c)||(x.a===c&&x.b==="mali"));const x=L[L.length-1];return !!x&&gameWeek(G)-(x.absWeek||0)<=2;},rep:12,x:[
   ["マリとの試合、終わった。マリ、最初のラウンドから泣いてた。でも打つのをやめなかった",[["マリ、ずいぶん強くなったね",2,"…強い。チャイヤーのヒジ、お父さんみたい"],["泣きながら戦ってたの？",1,"…泣いて打つ。打って泣く"],["どっちが勝った？",0,"…泣いてても関係ない"]]],
   ["試合のあと、マリが私の靴ひもを結んでくれた。子どもの頃のお返しだって",[["じんとくるね",2,"…ん。私、泣いた。ちょっとだけ"],["マリは何でも覚えてるね",1,"…何でも"],["きつくない？",1,"…きつい。ほどけない"]]],
   ["…チャイヤー流が二人。同じジム",[["お父さん、誇りに思ってるよ",2,"…お父さん、三語言った。「いい、いい、いい」"],["これからも、よく二人で戦いなよ",1,"…年に一度でいい"],["いいね",0,"…うん"]]]]},
  {id:"cbd_moved",need:G=>rgdIn(G,c)&&!!G.region.joined&&G.region.joined[c]!=null&&gameWeek(G)-(+G.region.joined[c]||gameWeek(G))<=6,x:[
   ["新しい部屋、直した",[["新品の部屋なのに？",1,"…引き出しが固かった。もう固くない"],["ようこそ",2,"…うん。ありがと"],["何を直したの？",1,"…三つ。言わない"]]],
   ["マリが毎朝ドアをノックして、走りに行こうって。私はもう起きてる",[["マリ、一緒に住めてうれしいんだね",2,"…ん。私も"],["毎朝一緒に走ってるの？",1,"…マリは遅い。待つ"],["迷惑じゃない？",0,"…別に"]]],
   ["…ここには海がない。でも、人の声がある",[["代わりになる？",1,"…なる。夜によって"],["海が恋しくなったら言ってね",2,"…海に連れてってくれるの？ …行く"],["もう慣れた？",1,"…慣れた"]]]]}],
 hearts:{
  30:G=>[{...N("午前一時、マネージャーの仕事部屋からドライバーの音がした。二か月前からがたつく椅子の横に、チャバーがしゃがんでいる"),bg:"camp_night"},
   S("flustered","…忍び込んでない。鍵、開いてた"),S("sad","座るたびに、椅子が鳴る。マネージャーが動くと、聞こえる …壊れそうな音、好きじゃない"),
   {n:"nar",t:"何て言う？",choice:[
    C("「どうして、壊れる前に何でも直すの？」",3,[S("sad",rgHSeen(G,c,55)?"…マネージャーは、もう知ってる。あの夜の、帆のロープのこと":"…あの夜。兄ちゃんの船。帆のロープ、古かった。夕方に気づいた。誰にも言わなかった"),S("sad","…それから、壊れそうな物を見ると、直さないと"),N("チャバーは最後のネジを、手が震えるほど強く締めた")]),
    C("隣に座って、懐中電灯を持つ",3,[N("チャバーはあと十分、黙って直し続けた。懐中電灯の光は、ずっと動かなかった"),S("happy","…手が落ち着いてる。いい")])]},
   S("happy","…椅子、もう揺れない。座って")],
  85:G=>[{...N("チャバーが、古い表紙の固いノートを机に置いた。表紙に「直した物」。十三歳のときから、長い一覧が続いている"),bg:"dorm_room"},
   N("「お母さんの家の柵 · ドアのちょうつがい · お父さんの帆 · 兄ちゃんの車椅子（左の車輪） · ...」いちばん新しいページに、ほかと違う一行があった"),
   N("「マネージャー — 直さなくていい」"),
   S("flustered","…最初の人。このノートの中で、直さなくていい人"),S("sad","このノートの物は、全部、壊れるのが怖かった …マネージャーは、怖くない"),
   {n:"nar",t:"何て言う？",choice:[
    C("次の行を書いてあげる。「チャバー — 直さなくていいのも同じ」",4,[N("チャバーはその行を長いこと見つめ、ゆっくりノートを閉じた"),S("flustered","…私、壊れてないの？"),S("happy","…ん。壊れてない")]),
    C("「もし揺れる日があったら、言うから」",4,[S("happy","…言って。一緒に直す"),S("flustered","もう、一人で直すんじゃない")])]}]},
 ms:[
  {bg:"camp_day",steps:G=>[N("ジムが休みの午後。チャバーはいつもの柵を、もう三回も直している。柵はまったくぐらついていなかった"),M("sad","チャバー先輩、この柵を週に一回直してるんです。マリが聞いても、答えてくれなくて"),
   N("君はチャバーの隣に立った。彼女の手が止まる"),S("sad","…直さないと、壊れる"),
   {n:"nar",t:"どうする？",choice:[
    C("柵に手を置いて、強く揺すって見せる",4,[N("柵はぴくりとも動かない。チャバーは柵を見て、君の手を見て、それから自分の手のドライバーを見た"),S("sad","…壊れない"),S("flustered","もう壊れない。なのに、まだ怖い …怖くて、壊れてない物まで直してる")]),
    C("「今日は一日、何も直さないでみない？」",4,[S("sad","…直さない。じゃあ、何する"),N("マンゴーの木の下に連れていって座らせた。ドライバーは膝の上に。午後のあいだずっと、彼女の手はそれをきつく握っていた"),N("夕方五時、チャバーは誰にも言われずに、自分でドライバーを地面に置いた")])]},
   S("happy",rgdYL(G,c,"…この柵、もう直さない。本当に壊れるまで。約束","…この柵、もう直さない。やってみる"))]},
  {bg:"backstage",steps:G=>[N("今年いちばんきつい五ラウンドのあと。チャバーは控室に座り、バンテージも外さず、頭を壁にもたせていた"),
   N("審判も、司会も、記者も、みんな同じことを聞いた。「疲れた？」チャバーは毎回「ううん」と答えた"),
   N("全員が出ていって、君だけが残った。チャバーはまだ何も言わない"),
   {n:"nar",t:"どうする？",choice:[
    C("何も聞かずに、座ってバンテージをほどいてあげる",4,[N("左のバンテージを、ゆっくり、一周ずつほどいた。チャバーは、赤く腫れた自分の手を見つめている"),S("sad","…疲れた"),N("たった一言。今まで聞いた中で、いちばん小さな声だった"),S("sad","十年以上、言ったことなかった …お母さんも言わない。私も言わなかった")]),
    C("「今日はもう、誰も答えを待ってないよ」",4,[S("sad","…じゃあ。疲れた"),S("sad","十三から、ずっと疲れてる …誰にも言わなかった")])]},
   N("チャバーは控室で、君の肩にもたれて眠った。右のバンテージは、まだほどき終わっていない"),
   S("flustered","（目を覚まして）…寝てた？誰にも言わないで")]},
  {bg:"camp",steps:G=>[N("ある朝、いつもの野良猫がチャバーの部屋の前に来なかった。チャバーはジムのまわりを三周探した"),
   N("台所の裏の水桶の下で、浅い息をして横たわっているのを見つけた。後ろ足が腫れている"),S("sad","…直し方が、わからない"),
   N("町の動物病院。足の手術が必要で、そのあと少なくとも二か月は世話をする人がいる、と獣医は言った"),
   {n:"npc",who:"獣医",t:"飼い主がいないなら、保護団体に引き渡せますよ"},
   S("sad","…私、何も飼ったことない。世話できるか、わからない。もし死んだら…"),
   {n:"nar",t:"何て言う？",choice:[
    C("「飼うのは直すことじゃない。ただ一緒にいるだけだよ」",4,[S("sad","…一緒にいる"),N("チャバーは「飼い主」の欄に署名した。小さく、きれいな字だった"),S("flustered","この子の名前 …「ナオ」"),S("happy","私がこの子を直すんじゃない。この子が私を直す")]),
    C("「ジムのみんなで世話を手伝うよ」",4,[M("happy","お薬はマリがあげます！カティ先輩も遊んであげるって！"),S("happy","…じゃあ、飼う"),S("flustered","名前は「ナオ」 …理由は聞かないで")])]},
   S("happy","…二か月。ナオ、もう歩ける。ちょっとだけ足を引きずる。兄ちゃんみたい")]},
  {bg:"phuket_beach",steps:G=>[N("プーケット。チャバーの兄が、船の修理屋の前に松葉杖で立ち、チャバーが前に話していた写真と同じ、大きな笑顔を見せた"),
   BR("チャバー！来月、チェンマイまで歩いてお前の試合を見に行くぞ。扉から席まで、三十歩。数えたんだ"),
   S("sad","…だめ。だめ。車椅子で来て。私が押す"),BR("いやだ！三か月も練習したんだ"),
   S("sad","兄ちゃんがみんなの前で転んだら …試合できない"),
   {n:"nar",t:"兄妹が、二人とも君を振り返った",choice:[
    C("「歩いてもらおう。転んだら、自分で立つ。チャバーは試合を続ける」",4,[BR("ほら見ろ！マネージャーはわかってる"),S("sad","…いちばん難しい。手伝わないの"),BR("お前は十年以上も兄ちゃんを心配してきたんだ。少しは兄ちゃんに、自分の心配をさせろ")]),
    C("「ジムで道を作るよ。三十歩ずっと、手すりつきの」",4,[BR("…手すりか。いいけど、つかまらないぞ。転ばない限りはな"),S("happy","…手すりは私が直す。この手すりなら、直せる")])]},
   N("翌月、チェンマイの試合の夜。兄は扉から席まで三十歩歩いた。二十二歩目で一度よろけ、自分で立て直した。会場じゅうが拍手した"),
   S("happy","…コーナーから見てた。泣いてない …泣いた")]},
  {bg:"mali_home",steps:G=>[N("チャイヤー。マリの家の隣の古い家は、もう別の人の家。でも家の前のハイビスカスの木はまだあって、真っ赤な花がいっぱい咲いていた"),
   M("happy","この木です！チャバー先輩が毎日、花を摘んでくれたんです。それが、ある日急にいなくなって…"),
   N("チャバーはかばんから古い封筒を十一通取り出し、全部マリに渡した。それから、まだ封をしていない十二通目を取り出した"),
   S("sad","…十二通目。マリ宛てじゃない。十三の私宛て。引っ越した夜の"),
   {n:"nar",t:"チャバーが君に封筒を差し出し、声に出して読んでほしいと頼んだ",choice:[
    C("声に出して、ゆっくり読む",4,[N("「チャバー、あなたは悪くない。マリにさよならを言えなかったこと。あなたは十三で、兄ちゃんの船がひっくり返ったばかりだった。ロープのことを言わなかったのも、悪くない。あなたが見たのは古いロープ。嵐じゃない」"),M("sad","…チャバー先輩"),S("sad","…悪くない"),N("マリはハイビスカスの木の下で、チャバーを抱きしめた。二人とも泣いていた。やめてと言う人は、誰もいなかった")]),
    C("「マリに読んでもらおう」",4,[M("sad","（震える声で読む）「チャバー、あなたは悪くない…」"),N("マリは最後まで読めず、昔の隣のお姉さんを、ぎゅっと抱きしめた"),S("sad","…悪くない。私は悪くない")])]},
   S("happy","…ハイビスカス。マリに一輪。マネージャーに一輪")]},
  {bg:"andaman",steps:G=>[N("満月のアンダマン海。チャバーが波打ち際に立っている。水は足首まで。もう十分間、そうして立っていた"),
   S("sad","…ヨットには乗れる。グローブに油も塗れる。何でも直せる …でも海に入れない。あの夜から"),
   S("flustered","今夜、やってみる。マネージャーがここにいるなら"),
   {n:"nar",t:"どうする？",choice:[
    C("先に腰まで水に入って、手を差し出す",4,[N("チャバーは君の手を握り、一歩ずつ入ってきた。膝まで、腰まで、胸まで。痛いほど、強く握ってくる"),N("それから彼女は手を離し、体を倒して仰向けに浮かんだ。目は月を見ている"),S("sad","…浮いてる。まだ覚えてた"),S("happy","海は、もうあの夜じゃない")]),
    C("「急がなくていい。まずは、ここに一緒に立ってよう」",4,[N("浅瀬に二人で立ち、波が百回、寄せては返した。百一回目、チャバーは自分から足を踏み出した"),N("彼女は十メートル泳いで、振り返って手を振った"),S("happy","…まだマリより泳げる")])]},
   S("flustered","誰にも言わないで …兄ちゃんには言っていい。兄ちゃん、泣くから")]},
  {bg:"ring",steps:G=>[N("大きな試合の前の夜、チャバーの兄から電話が来た。チャバーはスピーカーにして、君にも聞かせた"),
   BR("チャバー、一つだけ頼みがある。明日の試合、俺の代わりに戦うな。十年以上、お前は俺の代わりに戦ってきた。俺はもう歩ける。船も直せる"),
   BR("一度くらい、自分のために戦え。好きだから戦え。俺の足が悪いからじゃなくて"),
   S("sad","…自分のための戦い方、わからない"),
   {n:"nar",t:"チャバーが君を振り返った",choice:[
    C("「明日はコーナーに立つよ。一ラウンド目は、ムエタイの何が好きか確かめながら戦って」",5,[S("sad","…何が好き"),S("flustered","ヒジが、間合いにはまるとき。波が浜に寄せるみたいに …あれが好き")]),
    C("「もう誰かの代わりに戦わなくていいなら、どうしてまだ戦うのか、自分に聞いてみて」",5,[S("sad","…リングだけは、何も直さなくていい場所だから。ただ戦うだけ"),S("happy","…好きだから、戦う")])]},
   N("試合の夜。兄は松葉杖をロープに立てかけ、君と並んでコーナーに立った。チャバーは五ラウンドを戦い抜いた。どのヒジも、浜に寄せる波のように間合いにはまった"),
   N("最後のゴング。チャバーが最初に見たのは、兄ではなかった。両手を上げ、会場の屋根の隙間の空を見上げて、笑った"),
   S("happy","…今回は、私のために戦った"),
   S("flustered",rgdYL(G,c,"…それと、直さなくていい人のために。ちょっとだけ","…コーナーにいてくれて、ありがとう")),N("（チャバーの物語、全七章完結）")]}],
 fest:[
  ["sports","sportsday",G=>[N("郡の運動会。チャバーはマリに引っ張られて綱引きに出た。列のいちばん後ろで、王座戦に行くような顔をしている"),
   S("flustered","…やったことない"),
   {n:"nar",t:"綱引きの決勝",choice:[
    C("チャバーの後ろについて、一緒に綱を引く",4,[N("チャバーは網を引くようなリズムで綱を引いた。二秒ごとに「ふんっ」。列の全員がそのリズムに合わせ、ピンク組の圧勝だった"),S("happy","…お父さんと網を引くみたい。気持ちいい")]),
    C("誰よりも大声で横から応援する",3,[N("綱がいちばん張りつめたとき、チャバーは一度だけ君を振り返った。それから引いて、相手の列をまるごと転ばせた"),M("happy","チャバー先輩が勝ったの、マネージャーの応援のおかげです～！"),S("flustered","…違う …違わない")])]}]],
  ["loy","loy_night",G=>[N("ロイクラトンの夜。チャバーはチャイヤー流に、ココヤシの殻で灯籠を組んだ。タイ湾まで流れていけそうなほど頑丈だった"),
   S("happy","…子どもの頃、灯籠の明かりは流れ星だと思ってた。今も、そう思ってる"),
   {n:"nar",t:"何をお願いしたの？",choice:[
    C("「チャバーが、もう何も直さなくて済みますように」",4,[S("flustered","…変なお願い"),S("happy","…でも、いい。私も同じお願いをした")]),
    C("一緒に灯籠を流して、流れ星を数えるみたいに明かりを数える",4,[N("百三十七個。チャバーは一つも数えまちがえなかった"),S("happy","…百三十七。お願いも百三十七個")])]}]],
  ["newyear","newyear",G=>[N("大みそかの夜、チャバーに連れられてジムの屋根に上がった。嵐のときに彼女がロープを結びに登った場所だ"),
   S("happy","…ここ、町じゅうの花火が見える。誰も知らない"),
   {n:"nar",t:"三…二…一…",choice:[
    C("「あけましておめでとう、チャバー」",4,[S("flustered","…あけましておめでとう"),S("happy","今年は …一日に三十一語話す")]),
    C("毛布を渡して、寄りかかって座る",4,[N("最初の花火から最後の花火まで、チャバーは君の肩にもたれ、一言も話さなかった"),S("happy","…お正月は、話さなくていい")])]}]],
  ["songkran","songkran",G=>[N("ソンクラーン。チャバーと飛行機でプーケットへ飛んだ。お父さんとお母さんとお兄さんが船の修理屋で待っていて、水の鉢が三つ並んでいた"),
   S("happy","…お父さんとお母さんに水をかける。それから兄ちゃん。兄ちゃんは頭からもかけてって。冷たくて気持ちいいって"),
   {n:"npc",who:"チャバーの父",t:"…手が落ち着いてる。いい"},BR("お父さんがほめるの、一年でそれだけ。マネージャーはもう二回もほめられた"),
   {n:"nar",t:"どうする？",choice:[
    C("両手を動かさずに、チャバーのお父さんに水をかける",4,[{n:"npc",who:"チャバーの父",t:"…いい、いい"},S("happy","…二語。お父さん、二語もほめた")]),
    C("店の前で、お兄さんと水を掛け合う",4,[N("兄は店の前の椅子から、一発も外さずに水を飛ばした。チャバーがかけ返し、母は笑いすぎて座り込んだ"),BR("妹が笑ってる！マネージャー、見たか！"),S("flustered","…笑ってない")])]}]]],
 anniv:[
  [13,"camp_night",G=>[N("三か月。チャバーが君の部屋のドアの下に封筒を差し込んだ。手紙はなく、小さなネジが一つ入っていた"),
   S("flustered","（翌朝会って）…椅子のネジ。あの夜直したやつ。取っておいた"),S("happy","…三か月、ゆるんでない")]],
  [26,"food",G=>[N("半年。チャバーがカオヤムを食卓いっぱいに作った。お母さんの瓶のナムブードゥーと、朝五時から自分で買いに行った九種類の野菜"),
   S("happy","…お母さんのカオヤム。結婚して半年の日に、お父さんに作ったんだって。お母さんが言ってた"),
   {n:"nar",t:"カオヤム、どう？",choice:[C("「すごくおいしい」",4,[S("flustered","…もう南部の言葉、上手。お母さん、気に入る")]),C("きれいに平らげて、レシピを聞く",3,[S("happy","…お母さんのレシピ、誰にも教えない …マネージャーには教える")])]}]],
  [52,"andaman",G=>[N("一年。チャバーがパンガー湾で小さなヨットを借りた。風はちょうどよく、海は静か"),
   N("湾の真ん中で帆を下ろし、船を漂わせると、彼女は水に飛び込んで、船のまわりを一周泳いだ"),
   S("happy","…一年。海、もう怖くない"),S("flustered","下りてくる？ …つかまえててあげる"),
   {n:"nar",t:"どうする？",choice:[C("飛び込んで、一緒に泳ぐ",4,[N("二人で船のそばに仰向けに浮かび、空を見た。チャバーはずっと君の手を握っていた"),S("happy","…うん、いい")]),C("船に座って、帆のロープを静かに持つ",4,[S("happy","…手が落ち着いてる。帆も落ち着いてる。私は遠くまで泳げる"),N("チャバーは船のまわりを三周泳いだ。一周ごとに、君がまだそこにいるか振り返って確かめた")])]}]]],
 cards:{
  rgd_cb_n:{r:"N",t:"ぐらつかない柵",hint:"チャバーの第一章を読む",bg:"camp_day",need:G=>!!G.seen.rgd_chaba_ms_0,steps:[N("ジムの裏の柵に、小さな紙がテープで貼ってある。チャバーの字で「本当に壊れるまで直さない」"),S("flustered","…マリがもう写真を撮った。ジムじゅうに送った")]},
  rgd_cb_r1:{r:"R",t:"疲れた",hint:"チャバーが初めて「疲れた」と言う",bg:"backstage",need:G=>!!G.seen.rgd_chaba_ms_1,steps:[N("試合のあとの控室。チャバーは君の肩にもたれて眠っている。右のバンテージは半分だけほどけていた"),S("flustered","…写真は撮らなくていい")]},
  rgd_cb_r2:{r:"R",t:"猫の名前はナオ",hint:"チャバーが野良猫を引き取る",bg:"camp",need:G=>!!G.seen.rgd_chaba_ms_2,steps:[N("後ろ足を少し引きずる三毛猫が、寮のベランダでチャバーの膝の上に寝ている。彼女はもう一時間も動いていない"),S("happy","…ナオ、寝てる。起こさないで")]},
  rgd_cb_sr:{r:"SR",t:"三十歩",hint:"チャバーの兄が、彼女の試合を歩いて見に来た",bg:"ring",need:G=>!!G.seen.rgd_chaba_ms_3,steps:[N("会場の扉から最前列の席までの道。チャバーの兄が松葉杖で歩き、三十歩目で振り返って、リングの妹に親指を立てた"),BR("三十歩！自分で数えたぞ！"),S("happy","…私も数えてた")]},
  rgd_cb_ssr:{r:"SSR",t:"チャバーは、自分のために戦う",hint:"チャバーの最終章",bg:"ring",need:G=>!!G.seen.rgd_chaba_ms_6,steps:[N("最後のゴング。チャバーが両手を上げ、会場の屋根を見上げている。誰も見たことのないほどの、大きな笑顔で。兄は赤コーナーのロープに、松葉杖で寄りかかっている"),S("happy","…今回は、私のために戦った"),BR("見ろよ！妹が笑えるんだ！")]}}});}

/* v1.91.235 (Man): อลิเซีย — famous for her face, works harder than anyone so people remember her fists. Her arc: four hundred
   unposted 2 a.m. clips, the torn hand wraps from the Lopburi market, firing the manager who told her to smile, Rin and the Lopburi
   line, her mother's own unfinished dream, smiling only when she means it, and a channel of her own: "fists, not face".
   Polite central Thai, slipping into English when flustered. */
{const c="alicia",A=rgdS(c),N=rgdN,C=(t,n,then)=>rgdC(c,t,n,then),R=(f,t)=>({n:"rin",f,t}),MOM=t=>({n:"npc",who:"アリシアの母",t});
rgdRegister(c,{
 chats:[
  {id:"ald_clips",x:[
   ["もう二時なのに、まだ練習動画を編集してます。眠れないんじゃないですよ。ただ…仕事です",[["何の動画？",1,"今朝のキックの練習です。腰の回転がよく見えるように …別に、上げるつもりはありません"],["もう寝なよ",1,"Five more minutes. …十分"],["見せてよ",2,"…送りました。一人で見てくださいね。転送は禁止です"]]],
   ["スマホにこういう動画が四百本以上あります。一本も上げたことはありません",[["どうして上げないの？",2,"…上げるたびに、コメントが顔の話ばかりで、キックの話じゃないからです"],["四百って、すごい数だね",1,"四百十七本です。昨日数えました"],["自分用に取っておくのもいいね",0,"…それもそうですね"]]],
   ["送った動画…キック、大丈夫でしたか？ファンじゃなくて、コーチとして聞いてます",[["腰の回転がすごくきれいだった",2,"…それが聞きたかったんです"],["いいね",1,"どういいんですか？もっと詳しくお願いします"],["いい友だちだね",0,"…キックの話ですよ。かわいいかどうかじゃなくて"]]]]},
  {id:"ald_wraps",x:[
   ["このバンテージ、もう半分ちぎれてるけど、毎試合持っていくんです",[["最初の一組？",2,"…はい。十五歳のとき自分で買いました。ロッブリーの市場で歌ったお金で"],["新しいのを買おうか？",0,"新しいのもあります。これは、使うためのものじゃないんです"],["いろいろありそうだね",1,"たくさんあります。いつか話しますね"]]],
   ["十五歳のとき、カーラ神の祠の猿の売店の横で歌ってました。一日三百バーツ",[["猿に取られなかった？",1,"取られました！お金の箱ごと二回も。あはは"],["子どもの頃から歌ってたんだ",2,"バンテージを買いたくて歌ってたんです。歌手になりたかったわけじゃないんですよ"],["すごいね",0,"…ありがとうございます"]]],
   ["おかしいですよね。ムエタイをするために歌ってたのに、今は会社が、歌うためにムエタイをやめろって",[["両方選んでいいんだよ",2,"…選んでいいんだって、今、学んでるところです"],["笑えない冗談だね",1,"本当に、笑えません"],["歌のほうが稼げるよ",0,"…お金の話はしてません"]]]]},
  {id:"ald_smile",x:[
   ["今日の撮影で、四十回笑ってって言われました。数えてたんです",[["何回笑ったの？",1,"本物がゼロ、作り笑いが四十"],["笑いたくなければ、笑わなくていいよ",2,"…撮影現場で、そんなこと言ってくれた人いませんでした"],["笑顔、きれいなのに",0,"…ええ。問題は、そこなんですよ"]]],
   ["私は笑わないって、よく言われます。でもリングで勝つたび、笑ってるんですよ",[["勝ったときの笑顔が、本物の笑顔だね",2,"…はい。あの笑顔は、誰にも命令できません"],["よく笑うのはいいことだよ",0,"…やりません"],["その人たち、ムエタイを見てないんだよ",1,"見てません。写真だけです"]]],
   ["…あなたのジムでは、誰にも笑えって言われませんね。変な感じです",[["君はもう、自分で笑ってるからね",2,"…そうですか？いつ？うそですよ"],["ここは撮影現場じゃないよ",1,"…はい。ここは練習場です"],["笑ってみせてよ",0,"…それが嫌いなんです"]]]]},
  {id:"ald_manager",x:[
   ["会社から来月の予定表が来ました。撮影が十二日、練習が三日。ミントが、ごめんねスタンプを三つつけて転送してきました",[["逆にはできないの？",2,"…ちょうど、そう言おうと思ってたところです。背中、押してくれますか"],["仕事が多いのはいいことだね",0,"多いです。よくはありません"],["断ればいい",1,"断りました。会社は、また話しましょうって"]]],
   ["前にクリットさんに、14.3条は「業界の標準」だって言われました …今は、契約書は全部自分で読みます",[["ずいぶん成長したね",2,"…リンに教わりました。授業料は宮廷菓子です"],["読めそう？",1,"読めます。ちょっと遅いけど、もう誰にもだまされません"],["ミントに読んでもらえばいいよ",0,"ミントは読んで泣いちゃいました。字が小さすぎるって"]]],
   ["会社が撮影を減らしてくれないなら、自分で交渉しないと。できるでしょうか",[["できるよ。それにリンが手伝ってくれる",2,"…リンは一回読むごとに宮廷菓子なんです。公平でいいですね"],["ジムも手伝うよ",2,"…ありがとうございます。手伝ってって言ったんじゃなくて、聞いただけですよ"],["難しいよ",0,"…知ってます"]]]]},
  {id:"ald_rin",x:[
   ["リンが、私の左のパンチは右より0.04秒遅いって。スマホのカメラで測ったそうです",[["リンは細かいね",1,"怖いくらい細かいです"],["直せた？",2,"直せます。左を三百回、増やしました …リンには、言うこと聞いたって言わないでくださいね"],["0.04なんて、ちょっとだけだよ",0,"リングでは、当たるか当たらないかの差です"]]],
   ["同じジムにロッブリーが二人。私は感覚、リンは数字",[["合わせたら最強だね",2,"…リンなら「統計上」って言いますよ。はい"],["どっちが正しいの？",0,"どちらも正しくありません。両方いるんです"],["よくケンカする？",1,"毎日します。でも、ケンカするたび二人とも強くなるんです"]]],
   ["今日リンが、私のローキックは予測できないって認めたんです。悪口みたいに言ってましたけど、ほめ言葉だってわかりました",[["リンにとっては最高のほめ言葉だね",2,"…はい。もうメモしました"],["リンはめったにほめないよね",1,"クルー・デーンより難しいです"],["悪口？ほめ言葉？",0,"ほめ言葉です！聞いてわかりませんか？"]]]]},
  {id:"ald_mom",x:[
   ["母から電話がありました。毎日、練習の配信を見てるって。画面越しに、もう十年も",[["一度も生で見に来たことないの？",2,"…私の気が散るのが心配だって。私は、母は私がけがするのを見るのが怖いんだと思います"],["お母さん、きっと誇りに思ってるよ",1,"…母はあまり言いません。見てるだけ"],["毎日見てくれる人がいるなんて、いいね",1,"うれしいです。でも、一度でいいから、リングのそばに座ってほしい"]]],
   ["母は若い頃、コンサートのバックダンサーだったんです。最前列に立ったことは一度もなくて",[["お母さんの代わりに、君が立ってるんだね",2,"…そんなふうに考えたこと、ありませんでした。母も言いません"],["お母さん、ダンス上手だった？",1,"私より上手ですよ。人から聞きました"],["だから君の背中を押したの？",1,"…いいえ。母は一度も押しませんでした。見てただけです"]]],
   ["試合に誘ったら、母、来てくれるでしょうか",[["誘ってみなよ",2,"…誘ってみます。母が来たら、隣に座ってくださいね"],["来てくれると思うよ",1,"…そうだといいです"],["配信で見てもらえば十分だよ",0,"…十分じゃないです"]]]]},
  {id:"ald_desserts",x:[
   ["タラートノイの老舗の宮廷菓子です。ジムのみんなに買ってきました",[["タイのお菓子が好きなの？",1,"好きです。丁寧に作らないとできなくて、近道がない。ムエタイみたいに"],["ありがとう",2,"…あなたのルークチュップは、色を私が選びました"],["甘すぎない？",0,"…甘くないです。ちょうどいい"]]],
   ["アイドルの頃、太るからって、お菓子を止められてたんです。だからトイレでこっそり食べてました",[["今は好きなだけ食べられるね",2,"…はい。お菓子を食べても大丈夫な階級で戦ってます。ふふ"],["トイレでこっそり？",1,"五つ星ホテルのトイレですよ。せめて豪華に"],["かわいそうに",1,"…かわいそうじゃないです。こっそり食べると、いつもよりおいしいんですよ"]]],
   ["デーンおばさんにルークチュップのレシピを聞かれました。レシピはないんです。買うのがうまいだけで",[["じゃあ、一緒に習いに行こう",2,"…お菓子作りを習う？あなたと？ …いいですよ。別に、楽しみにしてるわけじゃないですから"],["買うのがうまいのも技術だよ",1,"大事な技術です"],["デーンおばさん、がっかりするね",0,"…おばさんの分、もっと買います"]]]]},
  {id:"ald_boat",x:[
   ["今夜はもう一度、島を一周する船に乗ります。誰も撮らないし、配信もなし",[["一緒に行ってもいい？",2,"…もう二席取ってあります。誰かのためじゃなくて、ただ二席取っただけです"],["楽しみだね",1,"静かなんです。楽しいのとは違います"],["よく乗るの？",1,"画面から消えたくなるたびに"]]],
   ["船の上では、アリシアでいなくていいんです。誰になってもいい",[["じゃあ今夜は誰になる？",2,"…猿の売店の横で歌ってた、ロッブリーの女の子です"],["自分自身でいればいいよ",2,"…自分って、どの自分でしょう。今、探してるところなんです"],["誰にもならなくていいよ",1,"…それもいいですね"]]],
   ["船頭さん、私に気づきませんでした。どこかの芸能人に似てるって",[["何て答えたの？",1,"ムエタイ選手ですって言ったら、見えないねえって。ふふ"],["誰にも気づかれないの、いいね",2,"…いいです。すごくいい"],["教えてあげればよかったのに",0,"いやです"]]]]},
  {id:"ald_song",x:[
   ["前に自分で選んだあの曲、続きを書きました。誰にも言ってません",[["歌ってみてよ",2,"…最初のところだけですよ。音声、送りました。大きい音で流さないでくださいね"],["何の曲なの？",1,"手の曲です。顔の曲じゃなくて"],["発表する？",1,"まだです。まだ準備ができてません"]]],
   ["会社が、この曲は売れないって。踊れるサビがないからって",[["売れなくてもいいよ",2,"…聴きたい人に歌えば、それで十分、ですよね"],["サビを足せば？",0,"…やりません"],["会社は何もわかってないね",1,"最初の年から、わかってません"]]],
   ["最後のところがまだないんです。書いては消して、もう二か月",[["急がなくていいよ",2,"…最後のところは、いちばん本当のことじゃないと。だから難しくて"],["一緒に考えようか？",1,"…だめです。この曲は私のものじゃないと"],["何でも書いてみたら？",0,"…それはできません"]]]]},
  {id:"ald_lopburi",x:[
   ["ロッブリーの古いジム、閉まるんです。マットおじさん、もう七十五歳で",[["マットおじさんって？",2,"最初の先生です。十五歳の私に「きれいな顔はパンチを止めてくれんぞ」って言ったのは、あの人だけ"],["会いに行こうか",2,"…行きます。お菓子を買っていきますね"],["古いジム、たくさん閉まってるね",0,"…はい、そうです"]]],
   ["私が有名になっても、一緒に写真を撮ろうって言わなかったの、マットおじさんだけです",[["君を選手として見てるからだよ",2,"…はい。今やっと、わかりました"],["変わってるね",1,"おじさん、携帯を持ってないんです"],["もったいないね",0,"もったいなくないです"]]],
   ["ジムが閉まったら、看板を買い取って取っておきます",[["ジムごと買っちゃう？",2,"…冗談ですよね？私は真剣に考えてるんですけど"],["看板にも意味があるよ",1,"木の看板なんです。手書きの"],["どうして取っておくの？",0,"…取っておきたいからです"]]]]},
  {id:"ald_words",x:[
   ["どうして私、照れると英語が混ざるんでしょう。気づいてました？",[["最初から気づいてたよ",2,"…Oh no. 最初から？"],["全然気づかなかった",0,"…よかった"],["いい友だちだね",1,"かわいく見せようとしてるんじゃないです！"]]],
   ["アイドルの頃、配信では英語で話せって言われて。国際的に見えるからって。今は照れると出ちゃいます",[["照れてる合図になっていいね",2,"…それじゃ、毎回ばれちゃうじゃないですか。不公平です"],["やめられる？",1,"努力してます"],["面白いね",0,"…"]]],
   ["今日はあなたと一日じゅう、タイ語だけで話せました。つまり、全然照れてないってことです",[["本当に？",1,"本当です …totally."],["今、混ざったよ",2,"…今のは数えません！"],["すごいね",1,"Thank— ありがとうございます"]]]]},
  {id:"ald_fans",x:[
   ["ファンの人から、もう応援をやめるって手紙が来ました。髪を短くしたから、だそうです",[["悲しい？",1,"…ちょっとだけ。五年も応援してくれた人なので"],["短い髪、ムエタイ向きだよ",2,"向いてます。束ねなくていいし、引っ張られないし"],["どうして切ったの？",0,"…切りたかったからです"]]],
   ["でもほかに、私の試合を見てムエタイを始めたって手紙も来ました。十三歳の子",[["それが大事なファンだね",2,"…はい。その子にはもう返事を書きました。二枚"],["おめでとう",1,"すごくうれしかったです"],["十三歳ってまだ小さいね",0,"私は十五で始めました。小さくなんかないですよ"]]],
   ["長い髪が好きな人より、あの子みたいなファンがたくさんほしいです",[["きっと増えるよ",2,"…ありがとうございます。増やしてみせます"],["両方いてもいいんじゃない？",1,"いいですけど、選ぶなら前のほうです"],["長い髪が好きな人もいいと思うよ",0,"…"]]]]},
  {id:"ald_late",x:[
   ["眠れません。誰かのことを考えてるからじゃなくて、コーヒーのせいです",[["コーヒー、何杯？",1,"一杯です。朝の三時に …たぶん、コーヒーのせいじゃないですね"],["じゃあ、眠くなるまで話そう",2,"…いいですよ。私のこと以外なら、何でも"],["もう寝なよ",0,"眠れないって言ったじゃないですか"]]],
   ["あなたのことも話してください。ジムのこと以外、何も知らないんですから",[["夜中に焼き飯を食べるのが好き",1,"…書いておきました。書いてません、覚えました"],["子どもの頃、サッカー選手になりたかった",2,"どのポジション？ …笑いませんから"],["話すことなんてないよ",0,"ありますよ"]]],
   ["…眠くなりました。話してくれて、ありがとうございます。寂しいから話したんじゃないですよ",[["わかってる。おやすみ",2,"…おやすみなさい"],["寂しくてもいいんだよ",2,"…少しだけ、です。おやすみなさい"],["じゃあね",0,"じゃあ、また"]]]]},
  {id:"ald_stage",x:[
   ["コンサートのステージと、リング。どこが違うかって、よく聞かれます",[["何て答えるの？",1,"コンサートでは、みんな私にきれいでいてほしい。リングでは、相手は私に倒れてほしい。私は、後のほうが好きです"],["リングのほうが本物だね",2,"…はい。リングの上では、誰も演技しませんから"],["コンサートのほうが楽しいよ",0,"…見てる人にとっては、ですね"]]],
   ["でも、最後の曲の前に、一秒だけ明かりが消えるんです。あの瞬間は好き",[["どうして？",2,"誰にも私の顔が見えないから …私がただの声になる、一秒間"],["暗いのもいいね",1,"暗いのはいいです"],["変わってるね",0,"…"]]],
   ["次のコンサートでは、もっと長く暗くします。それから、自分で作った曲を歌います",[["絶対見に行くよ",2,"…いつもの場所に立っててくださいね。見つけますから"],["会社は許してくれるの？",1,"許してくれません。でも、やります"],["いいね",1,"…ありがとうございます"]]]]},
  /* when she is yours */
  {id:"ald_l1",need:G=>rgdL(G,c),x:[
   ["LINEのプロフィール写真、顔じゃなくて手にしました。誰の手か聞かれても、教えません",[["誰の手なの？",2,"…ミットを持ってくれてる手です。どうして聞くんですか、知ってるくせに"],["どうして手の写真なの？",1,"顔の写真なら、ネットにもう山ほどありますから"],["きれいな写真だね",1,"…ありがとうございます"]]],
   ["今日、恋人はいるのかって記者に聞かれました。「ムエタイと関係ない話です」って答えました",[["いい答えだね",2,"…でも、答えながら笑っちゃって。記者にばれました"],["言っちゃえばいいのに",1,"まだです。コンテンツにされちゃいますから"],["誰にも言わなくていいよ",1,"言いません …笑いますけど"]]],
   ["…何でもないです。ただ、メッセージを送りたかっただけ。返事はいりません",[["それでも返すよ",2,"…I knew you would."],["同じ気持ちだよ",2,"…聞いてないんですけど。まあ、うれしいです"],["わかった",0,"…それだけ？"]]]]},
  {id:"ald_l2",need:G=>rgdL(G,c),x:[
   ["会社に出す新しい契約書、書きました。「永久に」って言葉は、一つも入ってません",[["君が誇らしいよ",2,"…リンが読むのを手伝って、あなたが応援して、書いたのは私。いいチームですね"],["会社は納得した？",1,"しました。ほかの会社に行くって脅したので。ふふ"],["読んでみてよ",1,"十二枚ありますよ。寝る前に読み聞かせしましょうか"]]],
   ["会社が一つだけ直してほしいって。月に一回の配信。それくらいなら公平ですよね",[["練習中に配信すればいいよ",2,"…バンテージを巻くところを配信。曲なし、化粧なし。会社、頭を抱えそうですね"],["譲りすぎじゃない？",1,"ほしかった条項は全部もらいました。一つくらい譲っても、痛くありません"],["ならいいわ",0,"…はい"]]],
   ["リンが、契約書を読むのが速くなったって。三晩かかってたのが、一晩に",[["本当に強くなったね",2,"…赤ペンは、ずっと同じのを使ってます"],["リン、ずいぶん手伝ってくれたね",1,"手伝ってくれました。でも、最後の条項は自分で見つけたんですよ"],["一晩でも、夜更かしには違いないよ",0,"…二時です。いつもどおり"]]]]},
  {id:"ald_l3",need:G=>rgdL(G,c),x:[
   ["母が、あなたは何が食べられるのって。料理して待ってるそうです。私が連れてくる人に、一度も料理なんてしたことないのに",[["何でも食べられるよ",1,"…母、本当に何でも作っちゃいますよ。気をつけて"],["お母さんの手料理がいちばん食べたい",2,"…母が聞いたら泣いちゃいます。静かに泣く人なんです"],["お手数だからいいよ",0,"母は手間をかけたいんですよ"]]],
   ["子どもの頃、市場へ歌いに行く前に、母が毎日オムレツご飯を作ってくれました",[["お母さんのオムレツが食べたい",2,"…母に言いますね。ひき肉をたっぷり入れてくれますよ。私が子どもの頃みたいに"],["お母さん、よく面倒見てくれたんだね",1,"いい母です。静かに、ですけど"],["普通のオムレツご飯だね",0,"…普通じゃないです"]]],
   ["今まで誰も家に連れてきたこと、ないんですよ。あなたが初めて。緊張してって言ってるんじゃないです",[["それでも緊張するよ",2,"…私もです"],["光栄です",1,"…かしこまりすぎです"],["家はどこ？",1,"ロッブリーです。カーラ神の祠の近く。猿に気をつけて"]]]]},
  {id:"ald_l4",need:G=>rgdL(G,c),x:[
   ["私が作ってる曲の最後のところ、書けました",[["聴いてもいい？",2,"…コンサートで、みんなと一緒に聴いてください。初めて歌うのは、そこですから"],["何て書いたの？",1,"言いません。自分で聴いてください"],["おめでとう",1,"…ありがとうございます"]]],
   ["そこは、私の顔より先に手を見てくれた人のことです",[["誰のことかわかった",2,"…言わないでください。もう照れてるので"],["じんとくるね",1,"まだ聴いてもいないのに！"],["誰のこと？",0,"…本気ですか"]]],
   ["次のコンサート、いつもの場所に立っててくださいね。明かりが消えたら、そこを歌います",[["絶対いつもの場所にいるよ",2,"…もう指ささずに、歌うだけにしますね"],["君の色のペンライトを持っていく",1,"…前みたいに、リズムに合わせて振ってくださいね"],["行けなかったら？",0,"…絶対来てください"]]]]},
  {id:"ald_l5",need:G=>rgdL(G,c),x:[
   ["今日、誰にも言われないのに、写真で笑ってました。カメラマンさんがびっくりしてて",[["どうして笑ったの？",2,"…あなたがカメラの後ろで変な顔してたから。もうしなくていいです …してもいいです"],["写真、きれいに撮れた？",1,"きれいです。でも、本物だから好きなんです"],["よく笑ってね",0,"…命令はいりません"]]],
   ["コメントで、この写真の私、幸せそうだって。きれいって言った人、一人もいませんでした",[["最高だね",2,"…はい。今まで上げた中で、いちばんです"],["きれいでもあるよ",1,"…言わなくていいです。いりません …ちょっとだけ、ほしいです"],["君も変わったね",1,"変わったのは私です。みんな、あとからついてきたんです"]]],
   ["こういう写真、また上げますね。また笑う理由があったら",[["じゃあ、撮ってあげる",2,"…気づかないうちに撮ってくださいね。じゃないと、本物になりませんから"],["お好きにどうぞ",1,"です"],["毎日上げなよ",0,"いやです"]]]]},
  {id:"ald_l6",need:G=>rgdL(G,c),x:[
   ["私の誕生日、ロッブリーのひまわりが咲く頃なんです。毎年、チームに連れられてひまわり畑で撮影するんですけど、ちゃんと見たことは一度もなくて",[["今年は、ただ見に行こう",2,"…写真は一枚も撮らないでくださいね。約束ですよ"],["きっときれいだろうね",1,"きれいですよ。写真の中では"],["写真を撮るのもいいと思うけど",0,"…はい"]]],
   ["子どもの頃、母が誕生日のたびに、ひまわりを一輪だけ買ってくれました。太陽のほうを向く花だって。私がステージのほうを向くみたいに",[["今はどっちを向いてるの？",2,"…言いません。もう知ってるくせに"],["お母さんの言うとおりだね",1,"母はいつも正しいんです。悔しいことに"],["ひまわり、きれいだよね",0,"です"]]],
   ["今年は十五日を丸一日ください。仕事も練習もなし。あなただけで",[["いいよ。予約した",2,"…先に予約したのは私です。三か月前に"],["一時間だけ練習する？",0,"…やりません"],["どこに行こうか？",1,"ひまわり畑です。人が来る前の、夜明け前に"]]]]},
  {id:"ald_vs_rin",need:G=>{const L=(G.cal||[]).filter(x=>(x.a==="rin"&&x.b===c)||(x.a===c&&x.b==="rin"));const x=L[L.length-1];return !!x&&gameWeek(G)-(x.absWeek||0)<=2;},rep:12,x:[
   ["リンとの試合、終わりました。リンは私の八割を読んでました。残りの二割で、リンを混乱させました",[["その二割が、君らしさだね",2,"…はい。リンにもそう言われました。統計の言葉で"],["楽しかった？",1,"楽しかったです。体より頭が疲れました"],["どっちが勝った？",0,"…それ、大事なことですか"]]],
   ["試合のあと、リンが紙をくれました。五ラウンドぶんの、私の動きのグラフ",[["リンらしい贈り物だね",2,"…はい。今年いちばんの贈り物です"],["グラフ、読める？",1,"読めます。私、左に下がりすぎです"],["変わったお願いだね",0,"…変じゃないですよ"]]],
   ["ロッブリーの二人が、同じジムに。先生たち、きっと誇りに思ってます",[["もちろん",2,"…グラフ、マットおじさんに送りますね。おじさん、読めないと思うけど。ふふ"],["二人でよく練習しなよ",1,"毎週水曜です"],["いいね",0,"…はい"]]]]},
  {id:"ald_moved",need:G=>rgdIn(G,c)&&!!G.region.joined&&G.region.joined[c]!=null&&gameWeek(G)-(+G.region.joined[c]||gameWeek(G))<=6,x:[
   ["新しい部屋、大きな鏡がないんです。気に入りました",[["どうして？",2,"…自分の顔を、ずっと見なくて済むから"],["鏡、買ってあげようか？",0,"いりません！"],["部屋、狭くない？",1,"前のマンションの十分の一です。でも、こっちのほうがあったかい"]]],
   ["最初の夜、ファーが自撮りを頼みに来て、カティがサインを頼みに来て、リンが身長のデータを聞きに来ました",[["みんな大騒ぎだね",2,"…全部あげました。体重以外は"],["迷惑だった？",1,"いいえ。不思議ですね。誰も笑ってって言わないんです"],["本当に有名なんだね",0,"…ここでは、有名じゃなくていいんです"]]],
   ["デーンおばさんが、誰よりもご飯を多くよそってくれました。やせすぎだって",[["おばさん、心配してるんだよ",2,"…やせすぎだって心配してくれた人、初めてです。いつも、太るって心配されてたので"],["全部食べてね",1,"食べました。おかわりももらいます"],["デーンおばさんはみんなに多くよそうよ",1,"…特別だって思わせてくださいよ"]]]]}],
 hearts:{
  30:G=>[{...N("午前二時十五分、スマホが震えた。アリシアから動画が一本。メッセージはない。化粧なし、曲なしのキック練習、三十秒"),bg:"camp_night"},
   N("五分後にメッセージが来た。「まちがえて送りました」さらに一分後。「まちがえてません」"),
   A("flustered","（電話が来る）…四百十八本目です。誰か一人でいいから、見てほしくて"),
   A("sad","私の動画を見る人は、みんな最初に顔を見ます。先にキックを見てくれる人がいるのか、知りたかったんです"),
   {n:"nar",t:"何て言う？",choice:[
    C("「十二秒目、最初のキックより腰の回転が少し遅い」",3,[A("flustered","…本当に、キックを見てくれたんですね"),A("happy","十二秒目は、疲れてたんです。誰も気づいたことなかったのに。Thank you.")]),
    C("「三回見たけど、まだ顔は見てないよ」",3,[A("flustered","…うそです"),A("happy","でも、信じたくなるうそですね")])]},
   A("happy","…四百十九本目。明日も送ります")],
  85:G=>[{...N("アリシアが、紙の束をテーブルに置いた。一枚目に「契約書」とある。彼女の署名はもう入っていて、反対側の欄が空いている"),bg:"rooftop"},
   A("flustered","本物の契約じゃないですよ。冗談です …半分は"),
   N("第1条：笑いたくない時は、誰も笑わなくていい · 第2条：顔より先に手を見る · 第3条：「永久に」という言葉は使わない · 第4条：でも「毎日」はある。自動更新"),
   A("flustered","第4条… 夜中の二時に書きました。リンいわく、法律的には、こっそり永久にって意味だそうです"),
   {n:"nar",t:"どうする？",choice:[
    C("空いた欄に署名する",4,[A("happy","…本当に署名した"),A("flustered","最初のバンテージと同じかばんに、しまっておきますね")]),
    C("「第5条を足そう。毎年十二月十五日は、アリシアだけの日」",4,[A("flustered","…あの日を、毎年覚えててくれるんですね"),A("happy","足しました。第5条。あなたの字で")])]}]},
 ms:[
  {bg:"dorm_room",steps:G=>[N("午前二時半、アリシアがノートパソコンを開いて見せた。「上げない」というフォルダーに、四百十七本の動画が日付順に並んでいる。三年前からだ"),
   A("sad","全部、自分で編集したんです。腰も、足も、ガードも見えるように …でも、上げようとするたびに、コメントを思い出しちゃって"),
   A("sad","「きれい」「彼氏いるの」「殴り合いなんて、顔がもったいない」…キックの話をした人は、一人もいませんでした"),
   {n:"nar",t:"どうする？",choice:[
    C("「一本だけ上げてみよう。いちばん誇れるやつを。コメントは、まず閉じておいて」",4,[A("flustered","…コメントって、閉じられるんですか。I didn't know."),N("アリシアは、曲も化粧もないローキックの三十秒を選んだ。キャプションは「ローキック、練習300回目」。投稿ボタンを押す手が震えていた"),N("朝になると、シェアの数がアイドルのどの動画よりも多かった。いくつものジムのコーチが「腰を見ろ」とつけてシェアしていた")]),
    C("「上げよう。それから、コメントは一緒に読もう」",4,[N("動画は三時十五分に上がった。最初の十分は、いつもどおり顔のコメント。それから、急に一つ。「ロッブリーの腰の回し方だ。先生はどなたですか？」"),A("happy","…ムエタイのことを聞いてくれた、最初の人です。この人だけに返事しますね")])]},
   A("happy",rgdYL(G,c,"…次の動画は、上げる前にあなたに送りますね。腰、見てください","…顔より先にキックを見てくれて、ありがとうございます"))]},
  {bg:"lopburi_monkeys",steps:G=>[N("ロッブリー、カーラ神の祠の裏の古いジム。手書きの木の看板に「マットおじさんのジム」。トタン屋根に猿が三匹座っている"),
   {n:"npc",who:"マットおじさん",t:"…アリシアか。何しに来た。このジムはもう閉まるぞ"},A("sad","届け物です、おじさん。おじさんの好きな宮廷菓子"),
   N("マットおじさんは木の机の引き出しを開け、ぱりぱりになった古い領収書を一枚取り出した。「バンテージ1組 280バーツ 購入者：猿の売店の前で歌う子」"),
   {n:"npc",who:"マットおじさん",t:"あの日お前さんは、五バーツ玉五十六枚で払った。領収書を取っておいたのはな、歌って稼いだ金でバンテージを買った子なんて、お前さんだけだからだ"},
   A("sad","…おじさん、一度も私と写真を撮ってくれなかったから。私のこと、誇りに思ってないんだって思ってました"),
   {n:"npc",who:"マットおじさん",t:"みんなお前さんの写真を撮る。わしは撮らんでいい。お前さんのパンチを、毎日見とったからな"},
   {n:"nar",t:"アリシアが君を振り返った。目が涙でいっぱいだった",choice:[
    C("「このジムは閉めさせません。シリチャイジムとアリシアで、一緒に守ります」",4,[{n:"npc",who:"マットおじさん",t:"…わしはもう年だ"},A("happy","教えるのはおじさん。電気代は私。子どもを集めるのはジム。断らないでくださいね")]),
    C("マットおじさんとアリシアの写真を撮らせてもらう。最初の一枚",4,[{n:"npc",who:"マットおじさん",t:"…一枚だけだぞ。手だけ撮りゃいい"},N("撮れたのは、マットおじさんのしわだらけの手が、アリシアの手を握った写真だった。半分ちぎれた、あの古いバンテージを巻いた手を"),A("flustered","…今までの中で、いちばんいい写真です")])]},
   A("happy","このバンテージは280バーツ、五十六枚の硬貨 …どうして有名になったのって聞かれるたびに、この話をしますね")]},
  {bg:"cafe",steps:G=>[N("バンコクの喫茶店。Sportygalのレコード会社の役員が、予定表をテーブルに置いた。撮影二十日、練習ゼロ日。ミントはアリシアの隣で、ファイルをぎゅっと抱きしめている"),
   {n:"npc",who:"音楽事務所の役員",t:"ムエタイはしばらく休みね。今は顔の話題が来てるから、たくさん笑って、たくさん投稿して。来年また考えよう"},
   A("sad","…去年も、同じことおっしゃいましたよ"),
   N("アリシアは、ナーガリーグの契約書を読んだ夜と同じ赤ペンを取り出して、テーブルに置いた。手は震えていなかった"),
   {n:"nar",t:"アリシアが君を振り返った",choice:[
    C("「自分で話せるよ。ここに座ってるから」",4,[A("happy","（役員のほうを向いて）五年間、バンドを見てくださってありがとうございました。でも私の予定は、今日から私とミントで決めます"),{n:"npc",who:"音楽事務所の役員",t:"自分でできるわけないだろう！"},{n:"npc",who:"ミント",img:"mint_flustered",t:"わ、私は、アリシアさんの味方です！"},A("happy","契約書はリンが読んでくれます。ムエタイはシリチャイジムが助けてくれます。自分の心は、私が読みます")]),
    C("予定表を彼女の前にずらし、ペンを渡す",4,[N("アリシアは撮影日の十五日ぶんに赤い線を引き、その上に「練習」と一日ずつ書いていった"),A("happy","撮影は五日、練習は十五日 …認めていただけないなら、リンが線を引いてくれた9.2条で、契約を終わりにします")])]},
   A("flustered","…会社と自分で交渉したの、生まれて初めてです。Oh my god. 本当に、やっちゃいました"),
   A("happy","怖くなんかなかったですよ …ちょっとだけ怖かった。でも、ほっとしたほうが大きいです")]},
  {bg:"lopburi_monkeys",steps:G=>[N("日曜、マットおじさんのジムの練習場。アリシアとリンが、ロッブリーの子ども十人の前でスパーリングを見せた。リンはカメラを三台セットし、アリシアは一台も気にしない"),
   R("happy","データによると、あなたは右のパンチのあと、七十三パーセントの確率で左のキックが来ます"),A("happy","次は右のキックだって、データは知らないんですね"),
   N("アリシアが本当に右で蹴った。リンはぎりぎりで避けた。子どもたちが練習場じゅうで歓声を上げる"),
   R("pout","…残りの二十七パーセントは、「アリシア変数」と呼びます"),
   {n:"nar",t:"二人が君を振り返った",choice:[
    C("「二人で技を一つ考えてよ。うちのジムの、ロッブリー流の技を」",4,[N("三十分後、新しい技ができた。リンのデータに従った右のパンチから、どのデータにも予測できないアリシアのキックへ"),R("happy","技の名前は… 「誤差」です"),A("happy","No! 「ロッブリーの猿」です。もう子どもたちが投票しました")]),
    C("「子どもたちを半分ずつ教えて」",4,[N("リンは五人に足のリズムの数え方を教え、アリシアは残りの五人に、目を閉じて間合いを感じることを教えた。二組の子どもは一緒に練習して、笑い合った"),A("happy","…リンと私、教え方は全然違うのに、どっちも子どもたちに伝わりました")])]},
   R("happy","ロッブリーの二人組 …統計上、どのジムにも勝てるはずです"),A("happy","感覚で言えば、もう勝ってます")]},
  {bg:"home_alicia",steps:G=>[N("ロッブリーの小さなテラスハウス。アリシアの母が、ひき肉入りのオムレツご飯を作って待っていた。卵より、ひき肉のほうが多い"),
   MOM("何を作ればいいかわからなくて、この子が子どもの頃に好きだったものにしたの …ごちそうじゃなくて、ごめんなさいね"),
   N("食事のあと、母は古い靴箱を開けた。中には、ダンサーの衣装を着た若い娘が、コンサートのステージのいちばん後ろに立っている写真があった"),
   MOM("お母さんは六年間、ステージの後ろで踊ってたの。前に立ったことは一度もない。この子が初めてコンサートに出た夜は、画面で見て、一晩中泣いたわ"),
   MOM("生で見に行けなかったのは、代わりに夢を叶えてほしいって、この子に思われたくなかったから …そうじゃないの。お母さんは、ただ誇らしいだけ"),
   A("sad","…お母さんが踊ってたこと、知らなかった"),
   {n:"nar",t:"アリシアが君を振り返った",choice:[
    C("「次のコンサートは、お母さんも一緒に最前列に座りましょう」",4,[MOM("…最前列に、いいの？"),A("happy","最前列だよ、お母さん。この人の隣。ペンライトをリズムに合わせて振ってくれるから、合ってるかどうか見てあげて")]),
    C("「お母さんのダンス、ちょっとだけ見せてもらえませんか」",4,[MOM("…もう年よ"),N("母は立ち上がり、居間の真ん中で一節踊った。動きが完璧で、アリシアは口をぽかんと開け、それから立って一緒に踊り出した。母と娘は息が切れるまで笑った"),A("flustered","…お母さん、本当に私よりうまい")])]},
   A("happy","お母さんは、ただ見てたんじゃなかったんですね …お母さんのために選ぶようなことを、私にさせたくなかったから、見てたんだ")]},
  {bg:"tvstudio",steps:G=>[N("スポーツドリンクの広告撮影。カメラマンの「アリシアさん、笑って」が十五回目になった"),
   A("sad","（セットから出て）…五分ください"),
   N("セットの裏で、アリシアは機材の箱に座っていた。無表情だった"),
   A("sad","笑ってって言われるたびに、自分の顔が自分のものじゃない気がするんです"),
   {n:"nar",t:"どうする？",choice:[
    C("カメラマンに話して、笑顔を頼まずに、本当にミットを打つところを撮ってもらう",4,[N("カメラマンは承知した。君がミットを持ち、アリシアが全力で五ラウンド打ち込んだ。汗だくだ"),N("五ラウンド目、君が電線につまずいて尻もちをついた。アリシアの笑い声がスタジオじゅうに響き、その瞬間シャッターが切られた"),A("flustered","…あの写真、使えません。笑いすぎです"),N("その写真は、バンコクじゅうの広告看板になった")]),
    C("「笑いたいときに笑えばいい。笑いたくなければ、笑わなくていい」",4,[A("sad","…じゃあ、一日じゅう笑いたくなかったら？"),N("君は答えず、ルークチュップを一つ差し出した。むすっとした顔の、ピンクの子豚の形だ"),A("happy","…私みたいに、むすっとしたルークチュップ。Oh no."),N("アリシアは笑って、自分からセットへ戻っていった")])]},
   A("happy","カメラマンさんが、毎回あなたに電線でつまずいてほしいって …冗談です")]},
  {bg:"rooftop",steps:G=>[N("ジムの屋上。アリシアがカメラを一台だけ立てた。リングライトも、メイクさんもない。三脚のスマホと、机の上に、半分ちぎれた古いバンテージだけ"),
   A("happy","（カメラに向かって）こんにちは。このチャンネルは「拳、顔じゃなくて」です。毎回ひとつ、基本を教えます。ムエタイをしたいのに、顔がもったいないって言われる女の子のために"),
   A("happy","最初の動画は、バンテージの巻き方 …これは280バーツ。十五歳のとき、五バーツ玉五十六枚で買いました"),
   N("動画は十二分。編集なし、曲なし、作り笑い一度もなし。本物の笑顔は二回。マットおじさんの話をしたときと、カメラの向こうで三脚を持つ人を見たとき"),
   N("朝、最初のコメントは、前に手紙をくれた十三歳の子だった。「私も巻いてみました。合ってますか、お姉さん」"),
   {n:"nar",t:"アリシアが画面を君に向けた",choice:[
    C("「誰よりも先に、あの子に返事して」",5,[A("happy","…返事しました。「合ってますよ。手首にもう一周巻いて。これでパンチを打っても痛くないから」"),A("flustered","打ちながら泣いちゃいました。誰にも言わないでください")]),
    C("「あの子、本当にちゃんと巻けてる」",5,[A("happy","…はい。手首がしっかりしてます。三回も拡大して見ました")])]},
   A("happy",rgdYL(G,c,"次はガードの動画です …また三脚、持っててくださいね","次はガードの動画です。三脚は、もう自分で買いました")),N("（アリシアの物語、全七章完結）")]}],
 fest:[
  ["sports","sportsday",G=>[N("郡の運動会。みんながアリシアに気づいて、写真をお願いする列がグラウンドの入口から伸びている"),
   A("sad","…ジムの応援に来たんです。写真を撮りに来たんじゃありません"),
   {n:"nar",t:"どうする？",choice:[
    C("袋跳び競争に誘う。みんな、競争のほうを見てくれるはず",4,[N("アリシアは袋の中で誰よりも速く跳び、ゴールで転んで大笑いした。見ていた人もつられて笑い、カメラを構える人はいなかった"),A("happy","…袋跳び、ジムのグループLINEに上げないでくださいね")]),
    C("前に立って隠して、ピンクの応援席に連れていく",4,[N("アリシアは帽子をかぶって応援席のいちばん後ろに座り、リレーを走るファーを声がかれるまで応援した"),A("happy","…私だって、誰も気づきませんでした。叫ぶと声がきれいじゃないから。ふふ")])]}]],
  ["loy","loy_night",G=>[N("町の裏の池でロイクラトンの夜。アリシアは店のきれいな灯籠を買わずに、折れもしないのに、自分でバナナの葉を折っている"),
   A("flustered","折れないんです。手伝わなくていいです …手伝ってもいいです"),
   {n:"nar",t:"曲がった灯籠が、一つできあがった",choice:[
    C("曲がった灯籠を、二人で一緒に流す",4,[N("灯籠は片側に傾いたけれど、沈まなかった。きれいな灯籠のいくつよりも、遠くまで流れていった"),A("happy","…きれいじゃないけど、浮きました。好きです")]),
    C("「何をお願いしたの？」",3,[A("flustered","…来年は灯籠を折れるようになりますように"),A("happy","それと、また同じ人と折れますように。それだけです")])]}]],
  ["cny","fair",G=>[N("ヤワラートの旧正月。通りじゅうが赤い。アリシアは気づかれないように、マスクと帽子をつけている"),
   A("happy","母のおばあちゃんは中国の人なんです。旧正月は毎年、母がここへお参りに連れてきてくれて、お餅を買ってくれました"),
   {n:"nar",t:"アリシアがお年玉袋を一つくれた",choice:[
    C("開けてみる",4,[N("中はお金ではなく、小さくたたんだ紙だった。彼女の字で「笑顔をお願いする券 1枚。私が本当に笑うところを見たいときに使えます」"),A("flustered","…今使わないでください！取っておいて！")]),
    C("お返しのお年玉。中身はルークチュップが一つ",4,[A("flustered","…むすっとしたルークチュップ、あのときの子？"),A("happy","まだ取ってあったんですか …もう固くなってますよ。新しく作りますね")])]}]],
  ["songkran","songkran",G=>[N("ロッブリーのソンクラーン。アリシアに連れられて、母の手に水をかけ、それからジムのマットおじさんのところへ行った"),
   {n:"npc",who:"マットおじさん",t:"手にかけてくれ。頭はいらん。もう髪がないからな"},
   N("カーラ神の祠の猿の大群が、水の鉢を二つ奪っていった。アリシアが路地の途中まで追いかける"),
   {n:"nar",t:"どうする？",choice:[
    C("一緒に猿を追いかける",4,[N("二人でびしょぬれになるまで猿を追いかけ、取り返せたのは鉢一つ。もう一つは猿のものになった"),A("happy","…今年は猿の勝ちです。来年は取り返します")]),
    C("アリシアが背中を向けたすきに、水をかける",4,[A("flustered","…! You!"),N("アリシアはローキックのように正確にかけ返した。マットおじさんは笑いすぎて、リングの端に座り込んだ")])]}]]],
 anniv:[
  [13,"camp_night",G=>[N("三か月。午前二時、アリシアから「501本目の動画」というファイルが届いた。開くと、練習の動画ではなかった"),
   N("三か月のあいだ、こっそり撮っていた短い場面を集めた動画だった。ミットを持つ君の手、水を渡す君の手、バンテージをほどいてくれる君の手。誰の顔も映っていない"),
   A("flustered","…感動させようとしたんじゃないですよ。暇だったから作ったんです。夜中の二時に")]],
  [26,"kitchen",G=>[N("半年。アリシアはデーンおばさんに三週間ルークチュップを習い、今日やっと一皿できた。果物の形なのに、どれも果物に見えない"),
   A("flustered","これはマンゴー …これもマンゴー。全部マンゴーです。マンゴーしか作れません"),
   {n:"nar",t:"何て言う？",choice:[C("「今まで食べた中で、いちばんおいしいマンゴー」",4,[A("happy","…うそはいいです。でも、ありがとうございます")]),C("グローブの形のルークチュップを一つ作ってあげる",4,[A("happy","…グローブ！どうやって作ったんですか。私、マンゴーしかできないのに")])]}]],
  [52,"rooftop",G=>[N(rgHSeen(G,"alicia",70)?"一年。夕暮れのジムの屋上で、アリシアが、あの夜と同じアコースティックギターを取り出した":"一年。夕暮れのジムの屋上で、アリシアが、誰の前でも弾いたことのないギターを取り出した"),
   A("flustered",rgLSeen(G,"alicia",8)?"コンサートでは、この曲を一万人に歌いました… 今日はあなた一人に、四番まで全部歌います。マイクなし。誰にも聞こえません":rgHSeen(G,"alicia",70)?"あの夜は屋上で半分しか歌えませんでした… 今日は四番まで全部できました。最後まで歌うの、あなたが最初です":"自分で作った曲、四番まであります。全部を誰かに歌うの、初めてなんですよ"),
   N("彼女は歌った。ミットを持つ手のこと、280バーツのバンテージのこと、顔より先にキックを見てくれた人のこと。最後のところで、声が少しだけ震えた"),
   {n:"nar",t:"歌が終わった",choice:[C("ゆっくり拍手して、もう一回とお願いする",4,[A("happy","…もう一回ですね。その次はコンサートで。いつもの場所に立っててください")]),C("「三番がいちばんよかった」",4,[A("flustered","…三番は、十二回も直したんです。聴いてわかるんですね")])]}]]],
 cards:{
  rgd_al_n:{r:"N",t:"418本目の動画",hint:"アリシアの第一章を読む",bg:"dorm_room",need:G=>!!G.seen.rgd_alicia_ms_0,steps:[N("午前三時、ノートパソコンの画面。三十秒のローキックの動画、シェア数が止まらない。いちばん上のコメントは「腰を見ろ」"),A("happy","…キックの話をしてくれた、最初のコメント。スクショしました")]},
  rgd_al_r1:{r:"R",t:"五十六枚の硬貨",hint:"アリシアが、ロッブリーのマットおじさんのジムに帰る",bg:"lopburi_monkeys",need:G=>!!G.seen.rgd_alicia_ms_1,steps:[N("ぱりぱりになった領収書が小さな額に入って、アリシアの部屋に掛かっている。「バンテージ1組 280バーツ 購入者：猿の売店の前で歌う子」"),A("happy","マットおじさんがくれました。もう十分長く取っておいたからって")]},
  rgd_al_r2:{r:"R",t:"赤ペン",hint:"アリシアが自分の人生の予定を決める",bg:"cafe",need:G=>!!G.seen.rgd_alicia_ms_2,steps:[N("来月の予定表は赤い線だらけ。撮影の日が消されて、その上に「練習」と書いてある。右に傾いたアリシアの字だ"),A("flustered","…このペン、もうインクがなくなりそうです。いっぱい使ったので")]},
  rgd_al_sr:{r:"SR",t:"アリシア変数",hint:"アリシアとリンが、ロッブリーで一緒に技を考える",bg:"lopburi_monkeys",need:G=>!!G.seen.rgd_alicia_ms_3,steps:[N("マットおじさんのジム。リンがホワイトボードに数字を書き、アリシアが最後の数字を消して、代わりに猿の絵を描いた。十人の子どもが笑う"),R("pout","…残りの二十七パーセント"),A("happy","は、ロッブリーの猿です！")]},
  rgd_al_ssr:{r:"SSR",t:"拳、顔じゃなくて",hint:"アリシアの最終章",bg:"rooftop",need:G=>!!G.seen.rgd_alicia_ms_6,steps:[N("ジムの屋上、三脚のカメラが一台。アリシアが、カメラにバンテージの巻き方を見せている。隣の机には、半分ちぎれた古いバンテージ。彼女は顔を上げ、カメラの向こうを見て笑った。本物の笑顔で"),A("happy","このチャンネルは「拳、顔じゃなくて」です …今の笑顔は数えませんよ。カメラの向こうの人のですから")]}}});}

/* v1.91.263 (Man): each regional champion gets as many cards as Pailin and Baiyok (17). Eleven more for each, all from
   ordinary days at our camp once she trains with us. They are rg cards, so they stay hidden until the regional chapter is open. */
{const N=rgdN,bd=(G,c)=>(rgdF(G,c)&&rgdF(G,c).bond)||0,inB=(c,n)=>G=>rgdIn(G,c)&&bd(G,c)>=n,sn=k=>G=>!!G.seen[k],
 G5=(n,f,t)=>({n,f,l:"casual",t}),CO=t=>({n:"coach",t});
const add2=(c,D)=>{for(const k in D)CARDS[k]=Object.assign({c,rg:1},D[k]);};

/* ---------- ใบบัว ---------- */
{const c="baibua",B=(f,t)=>G5(c,f,t);
add2(c,{
 rgd2_bb_n1:{r:"N",t:"きれいに並んだ靴",hint:"バイブアがジムに来たばかりの頃",bg:"camp_day",need:inB(c,10),steps:[
  N("バイブアが来て最初の朝。練習場の前の靴が全部、まっすぐ一列に並べられ、つま先は揃って出口を向いていた"),
  G5("fah","surprised","誰よ、ファーの靴を片づけたの！？ …全然見つからない。きれいすぎて！"),
  B("flustered","ごめ… あ、私が並べました。スパの母に、お客様の靴は外向きにって教わったんです。帰りに履きやすいように"),
  B("happy","…でも、ここはお客様じゃないですよね。明日は、少し曲げておきます")]},
 rgd2_bb_n2:{r:"N",t:"小さなプライ油の瓶",hint:"バイブアと少し仲良くなった",bg:"camp",need:inB(c,25),steps:[
  N("練習のあと、サンドバッグの横に、プライ油の小瓶が五本並んでいた。一本ずつ、丸い字で名前が貼ってある"),
  B("happy","母がスパから送ってくれました。寝る前に塗ると、朝、筋肉が張りませんよ"),
  G5("mali","happy","マリの瓶にはお花の絵もついてます～"),
  B("flustered","マネージャーさんのには絵がないんです …何を描けばいいか思いつかなくて、ハートだけ、じゃなくて、葉っぱです。葉っぱ")]},
 rgd2_bb_n3:{r:"N",t:"カオソーイ五杯",hint:"バイブアとさらに仲良くなった",bg:"food",need:inB(c,40),steps:[
  N("昼のデーンおばさんの店。バイブアは鶏のカオソーイを頼み、揚げ麺を追加した。北の言葉でデーンおばさんとすらすら話すので、テーブルの誰もついていけない"),
  G5("kati","pout","二人で何を話してるんですか。私、「ジャーオ」しか聞き取れません"),
  B("happy","デーンおばさんが、カティちゃんは小さい頃から辛いものが得意だったって。それから、マネージャーさんは…"),
  B("flustered","…やっぱり言わないでおきます。デーンおばさんに止められてるので")]},
 rgd2_bb_r1:{r:"R",t:"ターサオ流のマッサージ",hint:"バイブアの第五章を読む",bg:"camp_night",need:sn("rgd_baibua_ms_4"),steps:[
  N("クルー・デーンがプラスチックの椅子に座り、手術した脚をもう一つの椅子に伸ばしている。バイブアは横に膝をつき、筋に沿って親指でゆっくり押していく"),
  CO("…ここの筋、チャイじいさんも押してくれた。痛さまでそっくりだ"),
  B("happy","父が言ってました。ターサオ流とチャイじいさんは、技を教え合ってたって。打ち方と、揉み方を"),
  CO("じゃあ、おまえはそこで押して、じいさんに借りを返しとるわけだ …もうちょい、そこだ"),
  N("その夜、クルー・デーンは手すりにつかまらずに階段を下りた")]},
 rgd2_bb_r2:{r:"R",t:"お父さんへの手紙",hint:"バイブアととても仲良くなった",bg:"camp_night",need:inB(c,55),steps:[
  N("バイブアは広間の机で手紙を書いている。書いては消し、書いては消して、紙のところどころが薄くなっていた"),
  B("sad","お父さんに元気ですって書いてるんです。でも、書いてるうちに練習の報告書みたいになって"),
  B("flustered","…マネージャーさん、教えてください。みんな、お父さんへの手紙に何を書くんですか"),
  N("結局、いちばん下の行に消されずに残ったのは一文だけだった。「このジムには、一緒にご飯を食べる人がたくさんいます。お父さん、心配しないでね」")]},
 rgd2_bb_r3:{r:"R",t:"濡れるのは半分ずつ",hint:"バイブアと恋人になった",bg:"camp_rain",need:G=>rgdL(G,c),steps:[
  N("練習が終わる頃、雨が降ってきた。ジムの傘は一本だけ。バイブアがマネージャーのほうへ傘を傾けるので、自分の肩はびしょ濡れだ"),
  B("flustered","大丈夫です、慣れてますから。家では毎日、雨の中を蓮池まで歩いてました"),
  N("マネージャーが傘を真ん中へ押し戻すと、バイブアがまた押し返す。押し合いっこは部屋の前まで続き、二人はちょうど半分ずつ濡れた"),
  B("happy","…半分ずつなら、公平ですね")]},
 rgd2_bb_r4:{r:"R",t:"ピンクのはちまき",hint:"バイブアがジムのみんなと運動会へ行く",bg:"sportsday",need:sn("rgd_baibua_fest_sports"),steps:[
  N("地区の運動会。ジムでピンク組になったのはバイブアだけ。ほかは全員、青組だった"),
  B("sad","…私、みんなと戦わなきゃいけないんですか"),
  G5("fah","happy","負けたくないなら、青組に来なさいよ！ファーのはちまきと替えてあげる！"),
  B("happy","いえ、私はこのピンクで勝ちます …先に謝っておきますね"),
  N("バイブアはリレーで勝ち、それから青組の全員に手を合わせて謝った")]},
 rgd2_bb_sr1:{r:"SR",t:"ジムの蓮池",hint:"バイブアの第三章を読む",bg:"camp_day",need:sn("rgd_baibua_ms_2"),steps:[
  N("ジムの裏の、雨水しか入っていなかった古い龍の水がめ。今日はピンクの蓮が二輪、水の上に顔を出していた"),
  B("flustered","家の池から芽を分けてもらって、先月から入れてたんです。咲いてくれるなんて、思ってませんでした"),
  G5("kati","happy","うちのジムにも蓮池ができました！ちょっと小さいですけど、池は池です"),
  B("happy","蓮は、水がよければどこでも育つんです …ここの水は、いいですね"),
  N("翌朝、誰かが小さな紙の札を水がめの横に立てていた。「ターサオの蓮池 シリチャイ支店」")]},
 rgd2_bb_sr2:{r:"SR",t:"三か月と一枚の布",hint:"バイブアと付き合って三か月",bg:"camp_night",need:sn("rgd_baibua_ann_13"),steps:[
  N("小さなティーンチョックの布が膝に広げてある。蓮の柄は、まだ花びらがそろっていない。バイブアは指先で一針ずつ数えた"),
  B("happy","おばあちゃんが言ってました。いい布はゆっくり織るものだって。急ぐと、織った人のことを覚えてくれないから"),
  B("flustered","三か月で、まだ半分です …わざとゆっくり織ってるんですよ。毎晩、マネージャーさんの隣に座る口実になりますから")]},
 rgd2_bb_sr3:{r:"SR",t:"私からお願いする",hint:"バイブアといちばんの仲になった",bg:"night_north",need:inB(c,80),steps:[
  N("毎月最初の土曜は、父のジムで子どもたちに教える日。その前の夜、バイブアがマネージャーの前で足を止めた。服の裾をぎゅっと握っている"),
  B("flustered","私… お願い… ごめんなさいじゃないですよ。お願いしたいことがあるんです"),
  B("sad","今までずっと、誰かが先に言ってくれるのを待ってました。自分からまっすぐお願いしたこと、一度もないんです"),
  B("happy","…明日、父のジムに、一緒に行ってくれませんか。それだけです。言えました。私、言えました"),
  N("翌朝、ブア・ターサオジムへ向かう道のあいだずっと、バイブアは満面の笑みだった。試合に勝ったばかりみたいに")]},
 /* v1.91.312 (Man): one more SR each — friends and family, not just the manager */
 rgd2_bb_sr4:{r:"SR",t:"一つの天灯",hint:"バイブアととてもとても仲良くなった",bg:"night_north",need:inB(c,70),steps:[
  N("イーペンの夜。お寺の境内は天灯でいっぱいだ。バイブアがジムの女の子たちを連れて、一緒に灯を上げに来た"),
  B("happy","みんなで端を一か所ずつ持って、三つ数えたら同時に離しましょう。急がなくていいですよ"),
  G5("kati","happy","何をお願いしましょう。全部の試合に勝てますように、でもいいですか"),
  B("flustered","私は、来年も… みんなと、またこうやって灯を上げられますようにって"),
  N("天灯はドイ・ステープの上へゆっくり昇っていった。星にまぎれて見えなくなるまで、誰も何も言わなかった")]},
 rgd2_bb_sr5:{r:"SR",t:"軽く揉みますね",hint:"バイブアととても仲良くなった",bg:"camp_night",need:inB(c,60),steps:[
  N("百回の蹴りの練習のあと、タプティムのふくらはぎは石みたいに固くなっていた。バイブアが母のスパの薬草軟膏を持って、隣に座った"),
  B("happy","先に謝っておきますね。軽く押しますから"),
  G5("tabtim","flustered","ほんとに軽くね… いたっ！これが北の人の「軽く」！？"),
  B("happy","ここがいちばん固いですね。もう少しだけ我慢してください"),
  N("タプティムはござを叩き、泣きながら笑った。バイブアは礼儀正しくにっこりしたまま、指は一ミリも引かなかった"),
  G5("tabtim","happy","…明日もお願いしていい？足が軽くて、自分の足じゃないみたい")]},
 rgd2_bb_ssr:{r:"SSR",t:"謝らないヒジ",hint:"バイブアと付き合って一年",bg:"ring",need:sn("rgd_baibua_ann_52"),steps:[
  N("一周年の試合、第三ラウンド。バイブアのカウンターのヒジが、ぴったりのタイミングで相手のあごに入った。相手はよろけてロープにつかまる"),
  N("ジムのみんながリングの横で見守った。いつもみたいに、手を合わせて謝るだろうか"),
  N("バイブアは手を合わせなかった。下がってガードを構え、相手が戻ってくるのを待ち、一度だけうなずいた"),
  B("happy","…試合が終わってから、一回だけ謝ります。試合のあいだは全力で打ちます。向こうも全力で打ってくれてるんですから"),
  B("flustered","去年はできませんでした …今年できたのは、一度も私に謝らせなかった人が、リングの横に座ってるからです")]}});}

/* ---------- ทับทิม ---------- */
{const c="tabtim",T=(f,t)=>G5(c,f,t);
add2(c,{
 rgd2_tt_n1:{r:"N",t:"長すぎるテーブル",hint:"タプティムがジムに来たばかりの頃",bg:"kitchen",need:inB(c,10),steps:[
  N("タプティムが来て最初の夕食。彼女はテーブルを二つ引きずってきてつなげ、全員を同じ側に座らせた"),
  G5("rin","surprised","…どうして横一列に座るんですか"),
  T("happy","みんなの顔が見えるでしょ！両側に座ったら、端の人と反対の端の人がしゃべれないもん！"),
  N("結局、全員が横を向いたまま夕食を食べた。でも、元の席に戻る人は一人もいなかった")]},
 rgd2_tt_n2:{r:"N",t:"三つ目のソムタム",hint:"タプティムと少し仲良くなった",bg:"somtam_stall",need:inB(c,25),steps:[
  N("タプティムがソムタムを三つ並べて作った。一つ目は少し辛い、二つ目は中辛、三つ目は真っ赤でパパイヤが見えない"),
  T("happy","一つ目はカティ、二つ目はマリ、三つ目はあたしとプロイの！"),
  G5("ploy","happy","こんなに辛いの、頼んでないよ"),
  T("happy","コラートの人が辛いの食べられなかったら、コラートの人じゃないよ、プロイ！"),
  N("十分後、二人は黙って汗だくで座っていた。どちらも先にスプーンを置こうとしない")]},
 rgd2_tt_n3:{r:"N",t:"末っ子の学費",hint:"タプティムとさらに仲良くなった",bg:"camp_night",need:inB(c,40),steps:[
  N("タプティムはベッドの上で賞金を数えていた。大小の山に分け、弟妹の名前を書いた紙を一枚ずつ貼っていく"),
  T("happy","大きい山が、末っ子の学費だよ。法学部に受かったんだ。家じゅうの誰よりも頭がいいの"),
  T("flustered","…いちばん小さいのが、あたしの。新しいグローブが片方買えるくらい"),
  T("happy","いいの。あたしは足で戦うのがメインだから、あはは")]},
 rgd2_tt_r1:{r:"R",t:"お母さんの絹",hint:"タプティムの第五章を読む",bg:"home_tabtim",need:sn("rgd_tabtim_ms_4"),steps:[
  N("ピマーイからジムに荷物が届いた。中には、れんが色の絣の絹が六枚。きちんとたたまれ、ジムのみんなの名前の紙が貼ってある"),
  T("flustered","母ちゃんが、みんなの分を織ってくれたんだ。毎晩ジムの話をしてたら、名前を全部覚えちゃって"),
  G5("mali","happy","マリのはお花の柄です～タプティムのお母さん、どうしてわかったんですか"),
  T("happy","マリはお花が好きって言ったから、お花を織ったの …カティはカノムクロックが好きって言ったら、どう織ればいいかわからなくて、丸を織ってた")]},
 rgd2_tt_r2:{r:"R",t:"十分間、静かにできた",hint:"タプティムととても仲良くなった",bg:"rooftop",need:inB(c,55),steps:[
  N("夕暮れのジムの屋上。タプティムが膝を抱えて座っている。もう五分、何もしゃべっていない"),
  N("マネージャーも隣に座り、同じように黙っていた。聞こえるのは、遠くのバイクの音だけ"),
  T("happy","…十分たったよ。あたし、十分も静かにできた。新記録！"),
  T("flustered","前は静かになると、父ちゃんが口をきいてくれなかった頃を思い出してた。でも今日は思い出さなかった …今日は、ただ静かなだけ")]},
 rgd2_tt_r3:{r:"R",t:"茶トラ猫と茶トラ猫",hint:"タプティムと恋人になった",bg:"camp_day",need:G=>rgdL(G,c),steps:[
  N("ジムの隣の店の太った茶トラ猫が、毎日昼過ぎになるとタプティムの膝の上に寝に来る。まるで約束しているみたいに"),
  T("happy","この子、わかってるんだよ。あたしも茶トラ猫って名前だって！仲間だもん！"),
  G5("fah","pout","ファーのとこには一回も来たことない …うらやましくなんかないからね！"),
  T("flustered","…ねえ、もう一回、茶トラ猫って呼んでくれる？ほかの人がいないときに。小さい声でね")]},
 rgd2_tt_r4:{r:"R",t:"両方の組を応援",hint:"タプティムがジムのみんなと運動会へ行く",bg:"sportsday",need:sn("rgd_tabtim_fest_sports"),steps:[
  N("地区の運動会。タプティムは昨日足をひねって出られないので、グラウンドの端で応援している"),
  N("青組の側はカティの名前を、ピンク組の側はマリの名前を叫ぶ。タプティムは両方の名前を代わりばんこに、声がかれるまで叫んだ"),
  T("happy","色なんて選ばなくていいの！うちのジムの子は全員応援！"),
  CO("ここでこんなに大きな応援を聞いたのは、一度だけだ。カティが初めて勝ったときの、チャイじいさんだ")]},
 rgd2_tt_sr1:{r:"SR",t:"お父さんのピン",hint:"タプティムの第六章を読む",bg:"home_tabtim",need:sn("rgd_tabtim_ms_5"),steps:[
  N("三弦の古いピンが、タプティムの部屋の壁に立てかけてある。一本だけ張り替えたばかりで、ほかの二本より銀色に光っている"),
  T("happy","父ちゃんが送ってきたの。手紙も電話もなし。ピンだけ"),
  T("flustered","その新しい弦、父ちゃんが自分で張ったんだよ。自分以外の人に弦を張ってあげたことなんて、一度もないのに"),
  N("その夜、タプティムの部屋から、たどたどしいピンの音が真夜中まで聞こえていた。文句を言う人は、ジムに一人もいなかった")]},
 rgd2_tt_sr2:{r:"SR",t:"三か月と、全部の夕ご飯",hint:"タプティムと付き合って三か月",bg:"kitchen",need:sn("rgd_tabtim_ann_13"),steps:[
  N("タプティムが食卓で小さなノートを開いた。どのページにも日付と、小さな線が一本ずつ引いてある"),
  T("happy","三か月、夕ご飯九十回。あたしが一人で食べたのは、ゼロ回！"),
  T("flustered","…一回だけ、マネージャーさんが会議だったけど、ビデオ通話で一緒に食べてくれたでしょ。あれも数えてる。一緒に食べたってことで")]},
 rgd2_tt_sr3:{r:"SR",t:"あたし自身の、重いパンチ",hint:"タプティムといちばんの仲になった",bg:"gymdusk",need:inB(c,80),steps:[
  N("タプティムがサンドバッグの前に立っている。蹴りも前蹴りも出さない。重いストレートを一発ずつ打っていく。実家のコラート流の重いパンチだ"),
  T("sad","十二のときから、こんなふうに打ったこと一度もなかったんだ。父ちゃんに降参したって言われるのが怖くて"),
  T("happy","でも今日は打ちたい。打ちたいから打つんだ。誰かに言われたからじゃない"),
  N("サンドバッグが揺れて鎖が鳴る。タプティムは涙を流しながら、大きな声で笑っていた"),
  T("happy","蹴りもあたしの。パンチもあたしの …あたし、両方もらうよ")]},
 rgd2_tt_sr4:{r:"SR",t:"「茶トラ猫」という名のロケット",hint:"タプティムととてもとても仲良くなり、ニン兄ちゃんにも認められた",bg:"fair_fest",need:G=>inB(c,70)(G)&&(sn("rgd_tabtim_ms_1")(G)||!!(G.region&&G.region.ep&&G.region.ep.isan&&G.region.ep.isan.fin)),steps:[
  N("ロケット祭り。ペット兄ちゃんとニン兄ちゃんがピックアップでジムまで迎えに来た。今年の家のロケットには、妹の名前がついているという"),
  {n:"npc",who:"ペット兄ちゃん",t:"こいつの名前は「茶トラ猫」。高く上がらなかったら、全部ニンのせいだ"},
  {n:"npc",who:"ニン兄ちゃん",img:"nil_smirk",t:"俺は火薬を混ぜただけだ。名前をつけたのは持ち主だ"},
  T("happy","上がれ！もっと上がれ！茶トラ猫、隣の家のより高いよ！"),
  N("ロケットは煙を突き抜け、見えなくなるまで昇っていった。三人の兄妹は田んぼの真ん中で肩を組んだ。どの家が勝ったかなんて、誰も気にしていなかった")]},
 rgd2_tt_sr5:{r:"SR",t:"輪投げの茶トラ猫",hint:"タプティムととても仲良くなった",bg:"fair",need:inB(c,55),steps:[
  N("金曜の夜の縁日。タプティムは輪投げに十回もお金を使い、手に入れたのはキーホルダー一つだけ"),
  T("flustered","これで最後。取れなかったら、車の中で悲しむからね"),
  N("最後の輪が、いちばん大きな瓶の首にかかった。店の人は、人と同じ大きさの茶トラ猫のぬいぐるみを下ろしてくれた"),
  T("happy","取れた！茶トラ猫が、茶トラ猫をゲット！最高！"),
  T("happy","輪があと一つ残ってる。マネージャーさん、投げて。お金払ったんだから、全部使わなきゃ")]},
 rgd2_tt_ssr:{r:"SSR",t:"ピマーイの長いテーブル",hint:"タプティムと付き合って一年",bg:"camp_phimai",need:sn("rgd_tabtim_ann_52"),steps:[
  N("一周年の日。ピマーイの重いパンチのジムの庭に、長いテーブルが置かれた。六つつなげて、庭の端まで続いている"),
  N("席は全部埋まっていた。ペット兄ちゃん、母、弟妹、シリチャイジムのみんな。そしてテーブルの端では、タプティムの父が一人ずつの皿にもち米をよそっている"),
  T("sad","…父ちゃんが、自分であたしのお皿によそってくれた。あの年から、初めてだよ"),
  T("happy","何も言わなくていいの。同じテーブルに座ってるだけで、もう十分"),
  {inject:G=>G.region&&G.region.ep&&G.region.ep.isan&&G.region.ep.isan.fin?[N("よそうあいだ、ニン兄ちゃんの席は空いていた。でもデザートの前に、ニン兄ちゃんが静かに来て座った。一言もしゃべらずに"),T("happy","タプティムが、いちばん大きな焼き鳥を差し出した。最初からずっと取っておいたのだ")]:[N("空いているのは、ニン兄ちゃんの席だけ。タプティムはそこにお皿を置いた。いちばん大きな焼き鳥をのせて")]}]} /* v1.91.389: Nil comes to the table once the Isan epic is over */});}

/* ---------- ชบา ---------- */
{const c="chaba",S=(f,t)=>G5(c,f,t);
add2(c,{
 rgd2_cb_n1:{r:"N",t:"鳴らない蝶番",hint:"チャバーがジムに来たばかりの頃",bg:"camp_day",need:inB(c,10),steps:[
  N("十年間ぎいぎい鳴っていたジムの洗面所の扉が、今朝は音もなく開いた"),
  G5("kati","surprised","扉が静か！ …おばけかと思いました"),
  S("happy","…私。油、さした"),
  CO("あの扉はな、カティが来る前からチャイじいさんが直すと言っとったんだ。鳴りっぱなしで、ジムの音になっとった"),
  S("flustered","…前みたいに、鳴るようにする？")]},
 rgd2_cb_n2:{r:"N",t:"家から来た魚",hint:"チャバーと少し仲良くなった",bg:"kitchen",need:inB(c,25),steps:[
  N("夜明け前、プーケットから発泡スチロールの箱が届いた。中には、氷詰めのサワラとエビがぎっしり"),
  S("happy","家の店が、くれた …毎月"),
  G5("mali","happy","チャバーお姉ちゃん！子どもの頃みたいな、サワラのゲーンソム作ってくれますか～"),
  S("happy","…作る。子どもの頃より、おいしい"),
  N("その食事で、クルー・デーンはゲーンソムを三杯食べた。それから、辛さで口がきけずに黙って座っていた")]},
 rgd2_cb_n3:{r:"N",t:"脚のがたつく椅子",hint:"チャバーとさらに仲良くなった",bg:"camp",need:inB(c,40),steps:[
  N("チャバーは脚のがたつく古い木の椅子の前にしゃがみ、三分間ドライバーを持ったまま止まっていた"),
  S("sad","…これ、チャイじいさんが座ってた椅子？"),
  CO("そうだ。じいさんがいた頃から、がたついとる。揺れてよく眠れるんだとさ"),
  N("チャバーはドライバーを置き、背もたれを一回なでて、別の物を直しに行った"),
  S("happy","…直さなくて、いいものもある")]},
 rgd2_cb_r1:{r:"R",t:"つぎを当てた帆",hint:"チャバーの第五章を読む",bg:"pier_south",need:sn("rgd_chaba_ms_4"),steps:[
  N("ジムの広場に、古い布の帆が広げてある。長く裂けたところを、チャバーが帆用の針で一針ずつ縫っていた"),
  S("happy","兄さんの舟 …最初の。十五のとき"),
  G5("rin","happy","針目が全部、同じ間隔ですね。ちょうど三ミリです"),
  S("flustered","…兄さんが、教えてくれた。八歳のとき。帆を直すなら、風より落ち着けって")]},
 rgd2_cb_r2:{r:"R",t:"二度目の「疲れた」",hint:"チャバーととても仲良くなった",bg:"camp_night",need:inB(c,55),steps:[
  N("夜の練習のあと、チャバーは練習場の壁にもたれ、いつもよりゆっくりバンテージをほどいていた"),
  S("sad","…疲れた"),
  N("マネージャーが水を差し出す。チャバーは受け取って、飲まずにただ持っていた"),
  S("happy","二回目。言ったの …最初より、簡単だった")]},
 rgd2_cb_r3:{r:"R",t:"ナオは誰の膝で寝る？",hint:"チャバーと恋人になった",bg:"camp_day",need:G=>rgdL(G,c),steps:[
  N("チャバーの猫ナオが、いつもの寝床を決めた。午後三時、帳簿をつけるマネージャーの膝の上だ"),
  S("flustered","…ナオ、おいで"),
  N("ナオは動かない。チャバーは隣に来て座り、手を伸ばして猫の頭をなでた。それから午後じゅう、どこへも行かなかった"),
  S("flustered","…私、猫を迎えに来ただけ")]},
 rgd2_cb_r4:{r:"R",t:"最後の走者",hint:"チャバーがジムのみんなと運動会へ行く",bg:"sportsday",need:sn("rgd_chaba_fest_sports"),steps:[
  N("運動会のリレー。青組は半周遅れていた。最後のバトンがチャバーの手に渡る"),
  N("チャバーはグラウンドでいちばん速いわけじゃない。でも、一歩もリズムを崩さなかった。一人ずつ抜いて、一位でゴールした"),
  G5("mali","happy","チャバーお姉ちゃん、子どもの頃からこの走り方なんです！浜辺でマリを追いかけっこしてたときから！"),
  S("flustered","…あのとき、マリに勝たせてあげた")]},
 rgd2_cb_sr1:{r:"SR",t:"貯水池のヨット",hint:"チャバーの第六章を読む",bg:"river",need:sn("rgd_chaba_ms_5"),steps:[
  N("ジムの近くの貯水池。風は弱い。近くのクラブで借りた小さなヨットで、チャバーがマネージャーに帆の綱の持ち方を教えている"),
  S("happy","そっと引いて …風を、聴いて。風と戦わない"),
  N("舟が少し傾いた。チャバーが綱を持つ手に手を重ね、ちょうどいい張りに直す。その手は、離れなかった"),
  S("sad","海は、まだ怖い …でも、ここは水が静か。一緒に乗ってる人もいる"),
  S("happy","…やってみて、いい")]},
 rgd2_cb_sr2:{r:"SR",t:"三か月と、三つの言葉",hint:"チャバーと付き合って三か月",bg:"camp_night",need:sn("rgd_chaba_ann_13"),steps:[
  N("チャバーが二つ折りの紙を差し出した。まっすぐな字で、中には一行だけ書いてある"),
  N("「三か月で、私、前よりしゃべるようになった。一日三語ぶん」"),
  S("flustered","…数えた。ほんと"),
  S("happy","来年は …一日、五語ぶん")]},
 rgd2_cb_sr3:{r:"SR",t:"坂をのぼる車椅子",hint:"チャバーといちばんの仲になった",bg:"camp_day",need:inB(c,80),steps:[
  N("チャバーの兄が、初めてジムを訪ねてくる。ジムの入口は土の坂で、階段が三段ある"),
  N("その朝、車椅子がちょうど通れる幅の、木のスロープができていた。白く塗られ、両側に手すりもある。誰が作ったのか、見た人はいない"),
  {n:"npc",who:"チャバーの兄",t:"一晩中やっとったのか"},
  S("happy","…マネージャーさんが、懐中電灯。私が、釘"),
  S("flustered","兄さんは、直せない …でも、兄さんの道は作れる")]},
 rgd2_cb_sr4:{r:"SR",t:"もう一度、同じ舟に",hint:"チャバーととてもとても仲良くなり、海でまた舟に乗れるようになった",bg:"pier_south",need:G=>inB(c,70)(G)&&(sn("rgd_chaba_ms_6")(G)||!!(G.region&&G.region.ep&&G.region.ep.south&&G.region.ep.south.fin)),steps:[
  N("プーケットのヨットクラブに、車椅子の人が舵を取れるように改造した二人乗りの舟がある。チャバーが一艘予約した"),
  {n:"npc",who:"チャバーの兄",t:"…本当に俺が舵を取っていいのか。もう何年も舟に触ってないんだぞ"},
  S("happy","兄さんが舵。私が帆。八歳のときみたいに"),
  N("小さな舟は港を出て、風に乗ってゆっくり進んだ。兄の笑い声が大きくて、岸の人たちが振り返った"),
  S("flustered","…この声、聞けた。今日は、誰にも勝たなくていい")]},
 rgd2_cb_sr5:{r:"SR",t:"私の猫じゃない",hint:"チャバーととても仲良くなった",bg:"camp_day",need:inB(c,55),steps:[
  N("どこから来たのか、灰色のしま模様の子猫が、ジムの軒下のベンチにいるチャバーの膝で丸くなって寝ている。午後三時からずっと"),
  S("flustered","…私の猫じゃない。勝手に来て、寝てる"),
  G5("mali","happy","チャバーお姉ちゃん、もう二時間もこのままなんです。全然練習に行ってくれません"),
  S("flustered","立ったら、起きる …心配してるんじゃない。めんどくさいだけ"),
  N("夕方、ジムの前に小さなご飯の器が置いてあった。横の紙に大きな字で「この子の。私のじゃない」")]},
 rgd2_cb_ssr:{r:"SSR",t:"チャバーの長い話",hint:"チャバーと付き合って一年",bg:"andaman",need:sn("rgd_chaba_ann_52"),steps:[
  N("夕暮れの浜辺。チャバーは海のほうを向いて座っている。前みたいに、背中を向けたりしない"),
  S("happy","去年は、あんまりしゃべらなかった。しゃべったら、壊れる気がして。兄さんみたいに。舟みたいに。全部みたいに"),
  S("happy","でも、ここでは、まちがえても何も壊れない。マリが笑って、クルー・デーンがぼやいて、みんな、まだいる"),
  S("flustered","…これ、今までで、いちばん長い話。覚えといて。来年はもう、こんなに長くしゃべらない"),
  N("そしてチャバーは肩に頭を預け、空が暗くなるまで静かに波を見ていた")]}});}

/* ---------- อลิเซีย ---------- */
{const c="alicia",A=(f,t)=>G5(c,f,t),MB=t=>({n:"npc",who:"メイベル",t}),MN=t=>({n:"npc",who:"ミニー",t});
add2(c,{
 rgd2_al_n1:{r:"N",t:"撮影用のリングライト",hint:"アリシアがジムに来たばかりの頃",bg:"camp_day",need:inB(c,10),steps:[
  N("アリシアはスーツケースを二つ引いてきた。一つは服。もう一つはリングライトと三脚とマイク"),
  G5("fah","surprised","ムエタイの練習に来たの、それともスタジオを開きに来たの！？"),
  A("pout","Both, obviously. …このライト、バンテージを巻くときにも使えますよ。ここの練習場、すごく暗いので"),
  N("翌週、リングライトはサンドバッグの上にずっと取りつけられていた。本当によく見えると、ジムの全員が認めた")]},
 rgd2_al_n2:{r:"N",t:"ミントがコーヒーをこぼした",hint:"アリシアと少し仲良くなった",bg:"camp",need:inB(c,25),steps:[
  N("ミントが来月の予定表をジムへ届けに来て、クルー・デーンにお辞儀した拍子に、予定表全体にコーヒーをこぼした"),
  {n:"npc",who:"ミント",t:"も、申し訳ございません！すぐに印刷し直します！"},
  A("happy","Mint, it's fine. コーヒーのついた日は、私のお休み。それで決まりです"),
  N("その月、アリシアの休みは三日増えた。どうしてコーヒーがちょうど土曜にこぼれたのか、誰も聞かなかった")]},
 rgd2_al_n3:{r:"N",t:"すっぴん配信",hint:"アリシアとさらに仲良くなった",bg:"camp_night",need:inB(c,40),steps:[
  N("夜十時の配信。アリシアはすっぴんで、髪を無造作に結び、練習場の床に座ってバンテージを巻いている"),
  A("happy","今夜は歌いませんよ。バンテージを巻くところだけ、三十分お見せします"),
  N("見ている人はいつもの半分。でもコメントはどの配信よりも長かった。ロッブリー式の手首の巻き方を真剣に聞く人が、十人以上もいた"),
  A("flustered","…この人たちは、私の顔じゃなくて、手を見に来てくれたんですね。I like them.")]},
 rgd2_al_r1:{r:"R",t:"グローブを盗んだロッブリーの猿",hint:"アリシアの第六章を読む",bg:"lopburi_monkeys",need:sn("rgd_alicia_ms_5"),steps:[
  N("マットおじさんのジムの前。大きな猿がアリシアのピンクのグローブをつかんで、屋根へ飛び上がった"),
  A("pout","That's limited edition! 今すぐ下りてきなさい！"),
  {n:"npc",who:"マットおじさん",t:"子どもの頃も毎週やられて、そのたびに泣いとったなあ"},
  A("happy","…もう泣きませんよ、おじさん。今は、自分で登って追いかけます"),
  N("十分後。アリシアは取り返したグローブと、すりむいた膝と、その月いちばん再生された動画を手に入れた")]},
 rgd2_al_r2:{r:"R",t:"四番と半分の歌",hint:"アリシアととても仲良くなった",bg:"rooftop",need:inB(c,55),steps:[
  N("ジムの屋上。アリシアが自分で作った歌を口ずさんでいる。いつもの四節、まだ最後まで歌ったことがない"),
  A("flustered","五節目は、半分だけ書けたんです。昨日の夜に"),
  A("happy","サンドバッグの上にリングライトが掛かってる、小さなジムの歌なんです …そんな顔しないでください。誰のことでもありませんから"),
  N("そして彼女は、その半節を一度だけ小さく歌った。どのカメラも、録っていなかった")]},
 rgd2_al_r3:{r:"R",t:"一日だけスマホを切る",hint:"アリシアと恋人になった",bg:"market",need:G=>rgdL(G,c),steps:[
  N("一か月ぶりの休み。アリシアが電源を切ったスマホを、マネージャーに預けた"),
  A("happy","今日は撮らない、投稿しない、再生数も見ない。Deal?"),
  N("一日中ワローロット市場を歩き、サイウアを食べ、編み笠を三つかぶってみた。スマホを出せないアリシアは、ずっとあれこれ指さしていた"),
  A("flustered","…写真を一枚も撮らなかったのに、全部覚えてます。不思議ですね")]},
 rgd2_al_r4:{r:"R",t:"Sportygal、運動会で応援",hint:"アリシアがジムのみんなと運動会へ行く",bg:"sportsday",need:sn("rgd_alicia_fest_sports"),steps:[
  N("今年の地区の運動会に、招いていないお客が二人いた。一人は青い髪でラッパを持ち、もう一人はピンクの髪で、グラウンドの誰よりも背が高い"),
  MB("Sportygalは仲間を見捨てない！青組、がんばれー！"),
  MN("アリシア、綱引き手伝っていい？ダンク決めちゃうよ！"),
  A("flustered","だめ！地区の運動会なの、代表チームじゃないんだから！"),
  N("結局、ミニーは綱引きの審判に、メイベルは両方の組の応援団になった。クルー・デーンは、タンクトップにミニーのサインをもらった")]},
 rgd2_al_sr1:{r:"SR",t:"お母さんのかばんのペンライト",hint:"アリシアの第五章を読む",bg:"gym",need:sn("rgd_alicia_ms_4"),steps:[
  N("ロッブリーの試合のあと、選手控室。きちんとした服の五十代の女性が扉の前で待っていた。ハンドバッグから、Sportygalのペンライトがのぞいている"),
  {n:"npc",who:"アリシアの母",t:"母さん、初めて見に来たの。何を持てばいいかわからなくて、これを持ってきたんだけど、試合のあいだ一度もつけられなくて"},
  A("flustered","…お母さん、どこに座ってたんですか。全然気づきませんでした"),
  {n:"npc",who:"アリシアの母",t:"いちばん後ろの列、マットおじさんの隣。じっと座って叫ぶなって言われたわ"},
  N("母はベンチの横に座り、娘のバンテージを一周ずつゆっくりほどいた。踊りの練習で六年間、娘の足を巻いてきた人の、落ち着いた手つきで"),
  A("happy","…次は、つけてくださいね、お母さん。見たいです")]},
 rgd2_al_sr2:{r:"SR",t:"三か月と、午前二時の動画",hint:"アリシアと付き合って三か月",bg:"dorm_room",need:sn("rgd_alicia_ann_13"),steps:[
  N("アリシアのノートパソコンに、新しいフォルダができた。名前は「投稿しない ― 二人の」。短い動画が九十本以上入っている"),
  A("flustered","前と同じ、午前二時の動画です。でも、もう練習の動画じゃありません"),
  N("最初の動画は、帳簿の机で寝てしまったマネージャー。最新の動画は、カオソーイ屋のテーブルの上でつないだ二つの手"),
  A("happy","これは誰かに見せるためじゃないんです。Just for us.")]},
 rgd2_al_sr3:{r:"SR",t:"土曜日のクラス",hint:"アリシアといちばんの仲になった",bg:"camp_day",need:inB(c,80),steps:[
  N("カティの土曜の子どもクラス。今日は金髪の助手の先生がいる。着古したTシャツにジャージ、すっぴんで"),
  {n:"npc",who:"クラスの子",t:"金髪のお姉ちゃん、ほんとに選手なの？テレビで見たことないよ"},
  A("happy","…本当ですよ。そんなに有名じゃないんです。見てて、ガードはこう。ヒジを閉めて"),
  G5("kati","happy","子どもたち、Sportygalを知らないんです。アリシアさんのこと、ミットの音がいちばん大きいお姉さんって覚えてました"),
  A("flustered","Best review ever. …マネージャーさん、来週の土曜も来ていいですか")]},
 rgd2_al_sr4:{r:"SR",t:"Sportygal、三人そろう",hint:"アリシアととてもとても仲良くなった",bg:"gala",need:inB(c,70),steps:[
  N("ロッブリーのチャリティーミニコンサート。ポスターには「Sportygal 三人そろって出演」とある"),
  MN("練習は三日だけだからね。振りを間違えたら、一年ずっとサンドバッグを蹴ってたアリシアのせい"),
  MB("サビのターン、アリシアは前よりずっと速く回った"),
  A("happy","蹴りをよける回り方なんです。一年ずっと練習してましたから"),
  N("最後の一節。三人が並び、真ん中のアリシアが投げキスの代わりに拳を上げた。あとの二人も、打ち合わせなしに拳を上げた"),
  A("flustered","…この動き、練習してないんです。でも、みんなわかってました")]},
 rgd2_al_sr5:{r:"SR",t:"ガードを構えた表紙",hint:"アリシアととても仲良くなった",bg:"tvstudio",need:inB(c,55),steps:[
  N("雑誌のスポーツ特集、表紙の撮影。スタジオの照明がまぶしい。カメラマンはいつものポーズを頼む。にっこり、首をかしげて、目線をください"),
  A("happy","別のポーズも試していいですか。一つだけ"),
  N("アリシアは自分でバンテージを巻き、ガードを構え、ヒジを閉めてレンズを見すえた。カメラマンは一度下ろしたカメラを構え直し、立て続けにシャッターを切った"),
  {n:"npc",who:"カメラマン",t:"…これが表紙だ。もう撮らなくていい"},
  A("flustered","一度も笑わなかった、初めての表紙です。でも、いちばん好き")]},
 rgd2_al_ssr2:{r:"SSR",t:"三人の名前のボード",hint:"Sportygalのボードの物語が完結",bg:"sunflower_stage",need:G=>!!(G.region&&G.region.arc&&G.region.arc.alicia&&G.region.arc.alicia.i>=6),steps:[
  N("ひまわり畑の真ん中のコンサート。一曲目、アリシアが舞台の真ん中に走り出て、最前列にウインクし、投げキスの代わりに拳を上げた"),
  A("happy","一曲目は、私に始めさせてください。最後の曲は、もう私だけのものじゃないので"),
  N("最後の曲。メイベルのボード、ミニーのボード、アリシアのボードが、畑いっぱいに入りまじった。アリシアは涙を拭きながら最後まで歌った"),
  MN("私のボード、十七枚あったよ。数えたもん。三枚は字が間違ってたけど、全部もらった"),
  MB("私は十九枚 …張り合ってるんじゃないよ。言っただけ"),
  A("flustered","席はまだ埋まりませんでした。でも、ボードは三人分そろいました。来年は、自分たちで売りましょう")]},
 rgd2_al_ssr:{r:"SSR",t:"台本のない舞台",hint:"アリシアと付き合って一年",bg:"gala",need:sn("rgd_alicia_ann_52"),steps:[
  N("Sportygalの大きなコンサート、最後の曲。アリシアがマイクを求め、バンドに止まるよう合図した"),
  A("happy","この曲は台本にないんです。私のいつもの歌。でも今日は五節あります。最後の一節は、昨日の夜に書き終わりました"),
  N("彼女は小さなジムとリングライトの歌を歌った。そして最後は、いつもの投げキスの代わりに拳を上げて終わった"),
  MB("…この子、舞台で泣いてる。初めてだよ"),
  A("flustered","I'm not crying. 汗です …わかりました、ちょっとだけ泣きました。舞台の横の人が先に泣いたからですよ")]}});}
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
  ["家にいた頃は、十五歳からスパの受付に立っていました。いらっしゃいませ、ようこそ。一日に百回以上",[["一日じゅう立ってたの？",1,"朝九時から夕方六時までです。土日も"],["きっと笑顔が上手なんだね",2,"…笑いすぎて頬がつりました。夜は自分で頬をもんでました"],["楽な仕事だね",0,"…はい。楽です"]]],
  ["待たされたからって、おしぼりを顔に投げつけたお客さんがいて。それでも私、笑って謝ったんですよ",[["君は何も悪くないよ",2,"…母が、スパの家の娘はやさしくしていなさいって。意地悪じゃないんです。お客さんに私を好きになってほしかっただけで"],["ひどい人だ",1,"その日は、家の裏でサンドバッグを破れるまで蹴りました"],["いろんなお客さんがいるからね",0,"…はい"]]],
  ["ときどき、わからなくなるんです。受付で笑っている私と、リングで叫んでいる私。どっちが私なのかなって",[["ゆっくり、一緒に答えを探そう",2,"…はい。まだわからないけど、マネージャーさんに聞いてもらったら、少し軽くなりました"],["どっちもだよ",1,"…そうかもしれませんね"],["考えすぎじゃない？",0,"…すみません"]]]]},
 tabtim:{id:"ttx_enough",need:G=>rdIn(G,"tabtim")&&rdWk(G,"tabtim")>=3&&rdB(G,"tabtim")>=40&&!!(G.seen&&G.seen.ttx_hint),x:[
  ["マネージャーさん。地方王者になっても、自分がへっぽこだって思うの、これって普通？",[["普通だよ。強い人ほどそう思うんだ",2,"…そうなの？あたしだけ変なのかと思ってた"],["どこがへっぽこなの？",1,"左の蹴りは半拍遅いし、ジャブは軽いし、足さばきは田んぼを耕す水牛。リストがあるんだよ、あはは"],["すごく強いのに",0,"あはは、母ちゃんみたいなこと言うね"]]],
  ["イサーンには、あたしより強いのに大会に出てない人が、まだ何十人もいるんだ。ニン兄ちゃんが、地方のベルトなんてただの地方のベルトだって",[["それは違うよ",1,"…わかってる。でも勝つたびに、その言葉が頭の中で鳴るんだ"],["どこまで行きたい？",2,"全国！茶トラ猫キックがどんなものか、国じゅうに見せてやるんだ！"],["気にしなくていいよ",0,"あはは、もう聞いちゃったよ"]]],
  ["でも、誰にも言わないでね。みんな、タプティムは悩まないって思ってるから",[["約束する",2,"…ありがと。このジムで知ってるの、マネージャーさんだけだよ"],["どうして隠すの？",1,"だって、みんなを笑わせるのがあたしの役だから。あたしが落ち込んだら、長いテーブルが静かになっちゃう"],["つらいときは言ってね",1,"…今、言ったじゃん。あはは"]]]]},
 alicia:{id:"alx_choose",need:G=>rdIn(G,"alicia")&&rdWk(G,"alicia")>=3&&rdB(G,"alicia")>=40&&!!(G.seen&&G.seen.alx_hint),x:[
  ["知ってますか？インタビューでは毎回、同じことを聞かれるんです。「バンドとムエタイ、どちらかを選ぶなら？」って",[["何て返したの？",2,"選びません、って答えると、見出しはいつも「アリシア、まだ決められず」になるんです"],["どのくらい聞かれるの？",1,"六十一回です。数えてます"],["さっと選べば終わりだよ",0,"…That's exactly what they say."]]],
  ["料理好きの歌手には、誰も選べなんて言わない。でもムエタイをする女の子には、みんなすぐ選ばせたがるんです",[["二つとも、うますぎるからだよ",2,"…ふふ、その答え、新しいですね。次のインタビュー用にメモしておきます"],["それは不公平だね",1,"Not fair at all. でも、おかしくないって思わせてみせます"],["体を心配してるんだよ",1,"そういう人もいます。わかってます"]]],
  ["歌い終わるのが夜中の一時で、朝五時から練習っていう日もあって。私もこっそり思うんです、一つだけなら楽だったのにって",[["思うだけなら、負けじゃない",2,"…ありがとうございます。思っただけで、もう負けなんじゃないかって怖かったんです"],["どっちを残したい？",0,"…いいえ。一つにしたいんじゃないんです。ただ、疲れただけ"],["疲れたら、話してよ",2,"Deal. でも、夜中の一時でも電話に出てくださいね"]]]]},
 chaba:{id:"cbx_friends",need:G=>rdIn(G,"chaba")&&rdWk(G,"chaba")>=3&&rdB(G,"chaba")>=40&&!!(G.seen&&G.seen.cbx_hint),x:[
  ["…カラオケって、どうやって歌うの",[["曲を選んで、画面を見ながら歌うんだよ",1,"…それだけ。簡単だね"],["行ったことないの？",2,"…ない"],["どうして聞くの？",1,"…なんでもない"]]],
  ["子どもの頃は四時に起きて、お父さんと船に乗って、帰ったら練習、夕方もまた練習。学校の友達は金曜に市場へ行ってた。私は行ったことない",[["誰も誘ってくれなかった？",2,"…一度だけ。時間がないって言ったら、もう誰も誘わなくなった"],["大変だったね",1,"…大変じゃない。慣れてる"],["市場なんて、ただの市場だよ",0,"…うん"]]],
  ["今日、マリが泣いてた。なんで泣いてるのって聞いたら、もっと泣いた。…私、また言い方まちがえた？",[["まちがってないよ。でも「大丈夫？」って聞いてみて",2,"…大丈夫？ …覚えた"],["抱きしめてほしかったんじゃないかな",2,"…抱きしめる。私、苦手。三秒でいい？"],["気にしなくていいよ",0,"…うん"]]]]}};

/* ---------- scenes ---------- */
const RD_EV=[
/* ===== Baibua ===== */
 {id:"bbx_hint",look:"fight",bg:"gym",pri:22,when:G=>rdIn(G,"baibua")&&rdWk(G,"baibua")>=2&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"木曜の午後のスパーリング。リングの上はバイブアとカティ。カティの蹴りが一度、空を切った"},
  {n:"baibua",f:"angry",t:"来なさいよ！その程度！？もう一発！"},
  {n:"nar",t:"その声が大きくて、サンドバッグを叩いていた子たちが一斉に振り向いた。バイブアが踏み込み、ヒジがカティのあごをかすめる"},
  {n:"nar",t:"終わりのゴング。バイブアはロープをくぐって出てくると、すぐカティに頭を下げた"},
  {n:"baibua",f:"flustered",t:"すみません、すみません。痛くないですか、お水いりますか、私、取ってきます"},
  {n:"kati",f:"surprised",t:"待って、さっきの、誰？"},
  {n:"baibua",f:"happy",t:"私です …たぶん"},
  {n:"nar",t:"バイブアは小さく笑って、水を取りに行った。でも、コップを持つ手はまだ震えていた"}]},
 {id:"bbx_two",look:"casual",bg:"night",pri:22,when:G=>rdIn(G,"baibua")&&rdWk(G,"baibua")>=6&&rdB(G,"baibua")>=50&&!!(G.seen&&G.seen.bbx_hint)&&rdChatSeenAny(G,"baibua","bbx_smile")&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"バイブアの最新の試合動画がフィードに上がった。相手に叫んだ場面だけが切り取られ、何度も繰り返されている"},
  {n:"nar",t:"いちばん上のコメントは「男みたいに荒っぽい。かわいくない」。二番目は「リングの上と外で別人。猫かぶり？」"},
  {n:"nar",t:"その夜、バイブアの母から電話が来た。部屋の前を通りかかると、スピーカーから声が聞こえた"},
  {n:"nar",t:"「スパのお客さんが動画を見てね、受付の子よねって聞くから、そうですって言ったの。…リングを下りたら、いつものバイブアに戻るのよ」"},
  {n:"baibua",f:"happy",l:"casual",t:"はい、お母さん。わかってます"},
  {n:"nar",t:"夜十時、更衣室の明かりがまだついていた。鏡の前にバイブアがいる。スパの受付の笑顔、それからリングの上の顔。交互に作っている"},
  {n:"baibua",f:"surprised",l:"casual",t:"…マネージャーさん。私、変なことなんてしてませんよ"},
  {n:"baibua",f:"pout",l:"casual",t:"ただ…見てただけです。どの顔が本当の私なのかなって"},
  {n:"baibua",f:"pout",l:"casual",t:"リングの上なら叫べます。誰も怖くない。下りたら、みんなに謝って、みんなに笑う。みんな、笑ってる私が好きなんです。でも、笑ってる私は疲れます"},
  {n:"baibua",f:"pout",l:"casual",t:"叫んでるほうが本当の私だったら、私、母が望むようないい娘じゃないってことですよね"},
  {n:"nar",t:"バイブアは鏡を見た。笑っていなかった",choice:[
   {t:"どれが本物か、急いで答えを出さなくていい。このジムでは、誰かのために笑わなくていいんだ。笑いたくなければ、笑わなくていい",fx:G=>{add(G,"baibua","bond",4);add(G,"baibua","trust",4);rdSet(G,"bbFree",1);},then:[
    {n:"baibua",f:"surprised",l:"casual",t:"…笑わなくても、いいんですか"},
    {n:"nar",t:"バイブアは鏡に向かって、何もない顔をしてみた。受付でも選手でもない。ただの、眠そうな女の子の顔"},
    {n:"baibua",f:"happy",l:"casual",t:"…笑ってない私の顔、別に怖くないですね"},
    {n:"nar",t:"そして彼女は笑い出した。今まで聞いたどの笑い声より大きく、口も隠さずに"},
    {n:"baibua",f:"happy",l:"casual",t:"明日は、先に謝るのをやめてみます。何も悪いことをしてないなら。…まずは、一日だけ"}]},
   {t:"リングを下りたら、いつものかわいいバイブアでいればいいよ。みんな、それが好きなんだから",fx:G=>{add(G,"baibua","bond",1);add(G,"baibua","morale",-2);rdSet(G,"bbMaskCold",1);},then:[
    {n:"baibua",f:"happy",l:"casual",t:"はい。マネージャーさん、母と同じことを言いますね。そうします"},
    {n:"nar",t:"バイブアは君に笑いかけた。スパの受付と寸分違わない笑顔だった。それから、更衣室の明かりを消した"}]}]}]},
 {id:"bbx_two2",look:"casual",bg:"camp",pri:2,when:G=>rdIn(G,"baibua")&&rdFl(G,"bbMaskCold")&&pairAfter(G,"bbx_two",4),steps:[rdMk,
  {n:"nar",t:"配達の人がグローブの箱を入口に放り投げ、箱が割れた。バイブアが急いで拾いに走る。投げたのは相手なのに、笑って謝っていた"},
  {n:"nar",t:"その深夜、サンドバッグの音がやまなかった。バイブアが一人で蹴っている。鎖が震えるほど蹴って、止まり、サンドバッグに頭を下げた"},
  {n:"baibua",f:"pout",l:"casual",t:"…すみません"},
  {n:"nar",t:"彼女は、サンドバッグに謝っていた",choice:[
   {t:"あの日の言葉はまちがいだった。このジムでは、誰にも笑わなくていいし、悪くないなら謝らなくていい",fx:G=>{rdSet(G,"bbMaskCold",0);rdSet(G,"bbFree",1);add(G,"baibua","bond",3);},then:[
    {n:"baibua",f:"surprised",l:"casual",t:"…覚えててくれたんですか"},
    {n:"baibua",f:"happy",l:"casual",t:"じゃあ明日また配達の人が箱を投げたら、「丁寧に置いてください」って言います …笑わないで"}]},
   {t:"いい蹴りだね。もう寝なさい",fx:G=>{add(G,"baibua","bond",1);},then:[{n:"baibua",f:"happy",l:"casual",t:"はい、おやすみなさい"},{n:"nar",t:"彼女は君に笑いかけ、それからサンドバッグにも笑いかけた"}]}]}]},

/* ===== Tabtim ===== */
 {id:"ttx_hint",look:"casual",bg:"night",pri:22,when:G=>rdIn(G,"tabtim")&&rdWk(G,"tabtim")>=2&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"試合に勝った夜。長いテーブルは今月いちばんのにぎやかさだった。タプティムは誰よりも大きく笑い、赤いジュースで全員と二回ずつ乾杯した"},
  {n:"nar",t:"夜十一時、ビデオ室の前を通ると、まだ明かりがついていた。タプティムが自分の試合を四分の一の速さで見て、ひとつの蹴りで止めている"},
  {n:"tabtim",f:"surprised",l:"casual",t:"あ、マネージャーさん！何もしてないよ。ただ見てただけ"},
  {n:"tabtim",f:"happy",l:"casual",t:"勝ったんだけどね、あはは …でもこの蹴り、半拍遅い。もっと強い相手だったら、カウンターでやられてた"},
  {n:"nar",t:"いつもより早く画面を消し、笑ってごまかすと、長いテーブルへ戻っていった"}]},
 {id:"ttx_enough",look:"casual",bg:"gym_night",pri:22,when:G=>rdIn(G,"tabtim")&&rdWk(G,"tabtim")>=6&&rdB(G,"tabtim")>=50&&!!(G.seen&&G.seen.ttx_hint)&&rdChatSeenAny(G,"tabtim","ttx_enough")&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"有名な女子ムエタイのページが、今年の全国女子選手ランキングを発表した。タプティムは九位だった"},
  {n:"tabtim",f:"happy",l:"casual",t:"九位！あはは、思ったよりいいじゃん。十位にも入らないかと思ってた！"},
  {n:"nar",t:"長いテーブルのみんなが拍手した。タプティムは大声で笑って、早めに寝ると席を立った"},
  {n:"nar",t:"午前四時。ミットの音が一定のリズムで響き、君は目を覚ました。タプティムが柱に吊ったミットを一人で蹴っている。バンテージの指の関節に、血がにじんでいた"},
  {n:"tabtim",f:"surprised",l:"casual",t:"…マネージャーさん、なんで起きてるの。寝てよ。ちょっと多めに練習してるだけだから"},
  {n:"nar",t:"彼女は笑った。でもその笑顔は、目まで届いていなかった"},
  {n:"tabtim",f:"sad",l:"casual",t:"…九位ってことはさ、あたしより強い人が八人いるってことだよね。ニン兄ちゃんから「たった九位か」ってメッセージが来た"},
  {n:"tabtim",f:"sad",l:"casual",t:"負けるたびに笑うのはね、笑わなかったら泣いちゃうからだよ。みんな、タプティムは悩まないって思ってる"},
  {n:"tabtim",f:"sad",l:"casual",t:"まだ足りないんだ。全国まで行きたい。でも練習するほど、自分がまだ遠いってわかるの"},
  {n:"nar",t:"バンテージの別のところにも、血がにじんできた",choice:[
   {t:"もう十分強いよ。そして、まだまだ強くなれる。二つとも本当だ。全国へ一緒に行こう。でも、自分を傷つけないやり方で",fx:G=>{add(G,"tabtim","bond",4);add(G,"tabtim","trust",4);rdSet(G,"ttGoal",1);},then:[
    {n:"tabtim",f:"surprised",l:"casual",t:"…もう強い、と、まだ強くなれる。両方いっしょでもいいの？"},
    {n:"nar",t:"バンテージをほどくのを手伝った。タプティムはリングの床に座り込み、長いこと黙っていた。やがて涙がこぼれた。笑い声でごまかさずに"},
    {n:"tabtim",f:"happy",l:"casual",t:"…はは、泣いちゃった。マネージャーさんの前で、恥ずかしいな"},
    {n:"nar",t:"その朝、練習場の前のホワイトボードに大きな字があった。「茶トラ猫 → 全国」。その下に小さく「日曜は休み（マネージャー命令）」"}]},
   {t:"全国九位だって、もう十分すごいよ。満足していいんじゃない？",fx:G=>{add(G,"tabtim","bond",1);add(G,"tabtim","morale",-2);rdSet(G,"ttEnoughCold",1);},then:[
    {n:"tabtim",f:"happy",l:"casual",t:"あはは、そうだよね。満足してるよ。さ、寝よ寝よ"},
    {n:"nar",t:"彼女はいつもどおりのところで笑った。でもその週、練習場の明かりは毎晩午前四時についていた"}]}]}]},
 {id:"ttx_enough2",look:"casual",bg:"camp",pri:2,when:G=>rdIn(G,"tabtim")&&rdFl(G,"ttEnoughCold")&&pairAfter(G,"ttx_enough",4),steps:[rdMk,
  {n:"nar",t:"長いテーブルの夕食。ファーが、いつもならタプティムが涙を流して笑うネタを話した。今日は、笑うのが二秒遅かった"},
  {n:"fah",f:"pout",l:"casual",t:"タプティム！これ、ファーのいちばん面白いネタなんだからね！"},
  {n:"tabtim",f:"happy",l:"casual",t:"あはは、面白い面白い"},
  {n:"nar",t:"夕食のあと、彼女の指の関節に新しい絆創膏が三枚貼ってあるのが見えた",choice:[
   {t:"あの日の言葉はまちがいだった。もう十分強いし、まだ強くなれる。一緒に全国へ行こう。でも日曜は休むこと",fx:G=>{rdSet(G,"ttEnoughCold",0);rdSet(G,"ttGoal",1);add(G,"tabtim","bond",3);},then:[
    {n:"tabtim",f:"surprised",l:"casual",t:"…覚えててくれたんだ"},
    {n:"tabtim",f:"happy",l:"casual",t:"じゃあ、ボードに書いていい？「茶トラ猫 → 全国」って、大きな字で。みんなに見えたら、もう四時にこっそり練習しなくていいし"}]},
   {t:"手、どうしたの？",fx:G=>{add(G,"tabtim","bond",1);},then:[{n:"tabtim",f:"happy",l:"casual",t:"走ってて転んだんだ、あはは。ほんとドジだよね"}]}]}]},

/* ===== Alicia ===== */
 {id:"alx_hint",look:"casual",bg:"camp",pri:22,when:G=>rdIn(G,"alicia")&&rdWk(G,"alicia")>=2&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"アリシアがジムの前で、ラジオの電話インタビューに答えていた。英語とタイ語を混ぜながら、合いの手のようにきれいに笑う"},
  {n:"alicia",f:"happy",l:"casual",t:"…選びません。どちらも私の夢ですから。呼んでいただいて、ありがとうございました"},
  {n:"nar",t:"電話を切ると、スマホのメモを開いた。画面をそらされる前に、いちばん上の行が見えた。「選べと言われた回数：60」。彼女はゼロを消して、一を打った"},
  {n:"alicia",f:"flustered",l:"casual",t:"…見てませんよね？ Good."}]},
 {id:"alx_both",look:"casual",bg:"gym",pri:22,when:G=>rdIn(G,"alicia")&&rdWk(G,"alicia")>=6&&rdB(G,"alicia")>=50&&!!(G.seen&&G.seen.alx_hint)&&rdChatSeenAny(G,"alicia","alx_choose")&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"午前五時、レコード会社のバンがジムの前に止まった。アリシアはステージの化粧のまま、頬にラメをつけて降りてきて、まっすぐバンテージを巻きに行った"},
  {n:"alicia",f:"happy",l:"casual",t:"Morning. コンサートが終わったのが一時。車で三時間寝ました。十分です。今日はキックの練習ですね"},
  {n:"nar",t:"片手だけバンテージを巻いたところで、ベンチに座ったまま眠ってしまった。もう一巻きが床に転がっていく"},
  {n:"nar",t:"朝七時、クルー・デーンが見つけてタオルをかけてやり、「体は一つしかないんだぞ」と小声で言ってから、練習場の明かりをつけに行った"},
  {n:"alicia",f:"surprised",l:"casual",t:"…何時ですか。七時！？朝の練習、逃しちゃった"},
  {n:"alicia",f:"pout",l:"casual",t:"クルー・デーンが言ってたんですね。体は一つしかないって。みんなそう言います。ショーの監督も、母も一度だけ"},
  {n:"alicia",f:"pout",l:"casual",t:"疲れました。すごく疲れた …でも、どっちかをやめたら、選べって言った人たちに「ほらね」って言われる。そしたら、私の負けです"},
  {n:"alicia",f:"sad",l:"casual",t:"選びたくないんです。バンドもムエタイも好き。I love both. 二つ好きなだけで、どうしてこんなに疲れるの"},
  {n:"nar",t:"頬のラメが、涙でにじんでいた",choice:[
   {t:"あの人たちに証明しなくていい。好きだから二つやる、それで十分だ。疲れた日は休んでいい。休んでも、誰にも負けたことにならないよ",fx:G=>{add(G,"alicia","bond",4);add(G,"alicia","trust",4);rdSet(G,"alBoth",1);},then:[
    {n:"alicia",f:"surprised",l:"casual",t:"…休んでも、負けじゃない"},
    {n:"alicia",f:"happy",l:"casual",t:"選べじゃなくて、休めって言ってくれたの、あなたが初めてです …考えてみたら、いちばん簡単な答えなのに"},
    {n:"nar",t:"その日の昼前、アリシアと二人で予定表を作った。コンサートのある週は、軽めでも練習は続ける。次の週にしっかりやる"},
    {n:"alicia",f:"happy",l:"casual",t:"半分の練習は、あきらめじゃない。It's a plan. 六十二回目のインタビューで、そう答えます"}]},
   {t:"そんなに疲れるなら、どちらか選んでみたら？",fx:G=>{add(G,"alicia","bond",1);add(G,"alicia","morale",-3);rdSet(G,"alChooseCold",1);},then:[
    {n:"alicia",f:"sad",l:"casual",t:"…あなたも、みんなと同じこと言うんですね"},
    {n:"nar",t:"アリシアはもう片方の手にもバンテージを巻き終え、何も言わずに練習場へ入っていった。頬のラメは、一日中ついたままだった"}]}]}]},
 {id:"alx_both2",look:"casual",bg:"night",pri:2,when:G=>rdIn(G,"alicia")&&rdFl(G,"alChooseCold")&&pairAfter(G,"alx_both",4),steps:[rdMk,
  {n:"nar",t:"午前一時、電話が鳴った。コンサートの舞台裏にいるアリシアからだった"},
  {n:"alicia",f:"sad",l:"casual",t:"…夜遅くにすみません。今日、歌い終わって思い出したんです。明日は五時から練習だって。そしたら、どっちを選べばいいのって、もう誰にも聞きたくなくなって"},
  {n:"alicia",f:"sad",l:"casual",t:"あの日、選べって言われて、私、怒ってました …なのに、まだあなたに電話してる。変ですよね"},
  {n:"nar",t:"彼女の後ろで、舞台を片づける音がしていた",choice:[
   {t:"あの日の言葉はまちがいだった。選ばなくていい。明日の五時は来なくていいから、まず休んで。それから一緒に予定表を作ろう",fx:G=>{rdSet(G,"alChooseCold",0);rdSet(G,"alBoth",1);add(G,"alicia","bond",3);},then:[
    {n:"alicia",f:"happy",l:"casual",t:"…八時まで寝てても、いいんですか？"},
    {n:"alicia",f:"happy",l:"casual",t:"Deal. でも、予定表はきれいに作ってくださいね。両方の楽屋に貼りますから"}]},
   {t:"もう寝なさい。明日また話そう",fx:G=>{add(G,"alicia","bond",1);},then:[{n:"alicia",f:"happy",l:"casual",t:"…はい。Good night."}]}]}]},

/* ===== Chaba ===== */
 {id:"cbx_hint",look:"casual",bg:"camp",pri:22,when:G=>rdIn(G,"chaba")&&rdWk(G,"chaba")>=2&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"金曜の夕方、女の子たちが市場の裏のカラオケに行く約束をして、ジムの前はにぎやかだった"},
  {n:"nar",t:"チャバーは近くのベンチで、バンテージをたたんでいた。同じ一本を、三回目"},
  {n:"nar",t:"誰も彼女を誘わなかった。誘いたくないからではなく、チャバーはこういうのが好きじゃないと、みんな思っていたから"},
  {n:"nar",t:"車が出ていった。チャバーは長いことジムの門を見つめ、それから同じバンテージを、四回目にたたみ始めた"},
  {n:"chaba",f:"happy",l:"casual",t:"…なんでもない"}]},
 {id:"cbx_alone",look:"casual",bg:"river_night",pri:22,when:G=>rdIn(G,"chaba")&&rdWk(G,"chaba")>=6&&rdB(G,"chaba")>=50&&!!(G.seen&&G.seen.cbx_hint)&&rdChatSeenAny(G,"chaba","cbx_friends")&&rdGo(G),steps:[rdMk,
  {n:"nar",t:"マリが縁日の試合に判定負けして、舞台裏で泣いていた。みんなが囲んで慰めている"},
  {n:"chaba",f:"happy",l:"casual",t:"負けたのは、ガードが下がったから。三ラウンドで十二回"},
  {n:"nar",t:"みんなが黙った。マリの泣き声が大きくなる。チャバーはまわりを見回し、わけがわからないまま、その場を離れた"},
  {n:"nar",t:"夜八時、女の子たちはマリを元気づけようと夜市へ出かけた。チャバーに声をかけた人はいなかった"},
  {n:"nar",t:"君は、ジムの裏の水辺で一人座っているチャバーを見つけた。もう誰も使っていない古い扇風機を直している"},
  {n:"chaba",f:"happy",l:"casual",t:"…本当のことを言った。なんでみんな黙るの"},
  {n:"chaba",f:"pout",l:"casual",t:"人の気持ちが、わからない。いつも、言ってからまちがいだって気づく …それで、一人になる"},
  {n:"chaba",f:"pout",l:"casual",t:"子どもの頃は、船とムエタイしかなかった。友達と夜市に行ったことない。カラオケも行ったことない"},
  {n:"chaba",f:"pout",l:"casual",t:"…一度だけ、行ってみたい。普通の人みたいに"},
  {n:"nar",t:"手の中のドライバーが止まった",choice:[
   {t:"夜市に行こう。今から。道々、みんながどう思ってるか教えるから、マリに自分でごめんって言ってみて",fx:G=>{add(G,"chaba","bond",4);add(G,"chaba","trust",4);rdSet(G,"cbFriend",1);},then:[
    {n:"chaba",f:"surprised",l:"casual",t:"…今から"},
    {n:"nar",bg:"night_north",t:"夜市は人でいっぱい。チャバーはぴったり横を歩いた。負けて泣いている人は、負けた理由を聞きたいわけじゃない。ただ、そばに誰かがいるって知りたいだけだと、歩きながら話した"},
    {n:"chaba",f:"happy",l:"casual",t:"…覚えた"},
    {n:"nar",t:"焼き団子の屋台で女の子たちに会った。チャバーはまっすぐマリのところへ歩いていく"},
    {n:"chaba",f:"pout",l:"casual",t:"…ごめん。言い方、きつかった。マリ、いい試合だった。一ラウンド目、すごくよかった"},
    {n:"mali",f:"surprised",l:"casual",t:"…チャバー先輩"},
    {n:"nar",t:"マリがチャバーを抱きしめた。チャバーは棒立ちになった"},
    {n:"chaba",f:"flustered",l:"casual",t:"…三秒 …五秒でもいい"},
    {n:"nar",t:"その夜、チャバーはまだ試したことのない屋台を全部回った。お菓子の袋が五つ。ジムに着く前に二つ食べきった"}]},
   {t:"言ったことは正しいよ。みんなが気にしすぎなんだ",fx:G=>{add(G,"chaba","bond",1);add(G,"chaba","morale",-2);rdSet(G,"cbAloneCold",1);},then:[
    {n:"chaba",f:"happy",l:"casual",t:"…うん"},
    {n:"nar",t:"チャバーは扇風機を直しきった。羽根は回る。でも使う人はいない。翌週、長いテーブルの彼女の席は、もうひとつ端へずれていた"}]}]}]},
 {id:"cbx_alone2",look:"casual",bg:"camp",pri:2,when:G=>rdIn(G,"chaba")&&rdFl(G,"cbAloneCold")&&pairAfter(G,"cbx_alone",4),steps:[rdMk,
  {n:"nar",t:"みんながカラオケから帰ってきた。車の中でもまだ大声で歌っている。チャバーはいつものように、ジムの門を開けて待っていた"},
  {n:"nar",t:"マリがチャバーに、カラオケの小さなペンライトを渡した。「おみやげです～」チャバーは受け取り、何と言えばいいかわからなかった"},
  {n:"chaba",f:"pout",l:"casual",t:"…マネージャー。あの日、みんなが気にしすぎだって言ってた。でも、マリがおみやげをくれた。何て言えばいい"},
  {n:"nar",t:"チャバーは手の中のペンライトを見つめた",choice:[
   {t:"あの日の言葉はまちがいだった。「ありがとう。次は一緒に行ってもいい？」って言ってみて",fx:G=>{rdSet(G,"cbAloneCold",0);rdSet(G,"cbFriend",1);add(G,"chaba","bond",3);},then:[
    {n:"chaba",f:"flustered",l:"casual",t:"…マリ、ありがとう。次、一緒に行ってもいい？"},
    {n:"mali",f:"happy",l:"casual",t:"もちろんです、チャバー先輩！次の金曜にもう行きましょう！"},
    {n:"chaba",f:"happy",l:"casual",t:"…次の金曜。書いた"}]},
   {t:"ありがとうって言えばいいよ",fx:G=>{add(G,"chaba","bond",1);},then:[{n:"chaba",f:"happy",l:"casual",t:"…ありがと"},{n:"nar",t:"マリは笑って、部屋へ入っていった。チャバーはペンライトを持ったまま、しばらく扉の前に立っていた"}]}]}]}];

const rdChatSeenAny=rdChatSeen;

/* ---------- camp talk once resolved ---------- */
const RD_TALK=[
 {need:G=>rdFl(G,"bbFree")&&rdIn(G,"baibua"),sk:[["baibua","丁寧に置いてください"],["k","バイブアが笑ってない！"],["baibua","今日は笑いたくないんです …でもカオソーイがおいしかったので、ちょっとだけ笑いました"]]},
 {need:G=>rdFl(G,"bbFree")&&rdIn(G,"baibua"),sk:[["k","バイブア先輩、今日謝ったのたったの三回です！数えました！"],["baibua","その三回は、本当に私が悪かったんです"]]},
 {need:G=>rdFl(G,"ttGoal")&&rdIn(G,"tabtim"),sk:[["tabtim","今日はプロイに練習で負けた。笑ってごまかさないよ。もう一回！"],["p","…来な"]]},
 {need:G=>rdFl(G,"ttGoal")&&rdIn(G,"tabtim"),sk:[["tabtim","（ボードの「茶トラ猫 → 全国」の横に、もう一本線を引く）"],["tabtim","日曜は休みだよ、マネージャー命令！"]]},
 {need:G=>rdFl(G,"alBoth")&&rdIn(G,"alicia"),sk:[["alicia","今週はコンサートなので、軽めの練習です。It's a plan."],["r","彼女の予定表、私のより正確です"]]},
 {need:G=>rdFl(G,"alBoth")&&rdIn(G,"alicia"),sk:[["alicia","（Sportygalの曲を口ずさみながら、ミットを叩く）"]]},
 {need:G=>rdFl(G,"cbFriend")&&rdIn(G,"chaba"),sk:[["chaba","…マリ、今日はどんな気持ち？"],["m","チャバー先輩が聞いてくれた！元気です～！すっごく元気！"]]},
 {need:G=>rdFl(G,"cbFriend")&&rdIn(G,"chaba"),sk:[["tabtim","チャバー、三十八点！あはは"],["chaba","…もう一曲"]]}];

/* ---------- Alicia's concert weeks ---------- */
const AL_GIG_PLACE=["ロッブリー","バンコク","コーンケン","ハートヤイ","チェンマイ","パタヤ"];
const alGigS=G=>(G.alGig=G.alGig||{n:0,next:null,ann:null});
const alGigShare=G=>Math.min(40000,20000+2000*alGigS(G).n);
function alGigOn(G){return rdIn(G,"alicia");}
function alGigBooked(G,abs){return (G.bookings||[]).some(b=>(b.a==="alicia"||b.b==="alicia")&&absWeek(G)+(b.week-G.week)===abs);}
function alGigPlan(G,rng){const S=alGigS(G),now=absWeek(G);S.next=now+4+Math.floor((rng?rng():Math.random())*3);while(alGigBooked(G,S.next))S.next++;}
/* fights can't be booked for her in a concert week (acceptOffer asks) */
function alGigBlock(G,id,week){if(id!=="alicia"||!G.alGig||G.alGig.next==null)return null;return absWeek(G)+(week-G.week)===G.alGig.next?"アリシアはその週Sportygalのコンサートがあって、試合に出られない":null;}
/* runs after the week's training (engine.weekTrain) */
function alGigWeek(G,rng){if(!alGigOn(G))return;const S=alGigS(G),now=absWeek(G),f=G.F.alicia;
  if(S.next==null||S.next<now){alGigPlan(G,rng);return;}
  if(S.next===now){const both=rdFl(G,"alBoth"),mul=both?.6:.5;
    for(const k in (f.gains||{})){const cut=f.gains[k]*(1-mul);f.a[k]=Math.max(0,f.a[k]-cut);f.gains[k]-=cut;}
    f.fatigue=Math.min(100,(f.fatigue||0)+(both?6:12));const sh=alGigShare(G);G.cash+=sh;G.rep=Math.round(((G.rep||0)+.1)*100)/100;S.n++;
    (G.log=G.log||[]).push(`♪ アリシアがSportygalのコンサートで歌った：${AL_GIG_PLACE[(S.n-1)%AL_GIG_PLACE.length]} ジムの取り分 ฿${sh.toLocaleString()}${both?" · 決めた予定表どおり軽めの練習":" · 練習は半分、疲労が増える"}`);
    alGigPlan(G,rng);return;}
  if(S.next-now===2&&S.ann!==S.next){while(alGigBooked(G,S.next))S.next++;if(S.next-now!==2)return;S.ann=S.next;(G.pops=G.pops||[]).push({id:"al_gig",k:"al_gig",at:S.next});}}
const alGigWkLabel=(G,abs)=>{let w=G.week+(abs-absWeek(G));while(w>52)w-=52;return w;};
if(typeof POP_DYN!=="undefined")POP_DYN.al_gig=(G,q)=>{const f=G.F.alicia;if(!f)return null;const S=alGigS(G),both=rdFl(G,"alBoth");
  return {ic:"♪",t:"アリシアのコンサートの予定",d:`アリシアのSportygalコンサート：${AL_GIG_PLACE[S.n%AL_GIG_PLACE.length]}年目 第${alGigWkLabel(G,q.at)}週 · その週は試合を入れられない ${both?"決めた予定表どおり軽めの練習":"練習は半分、疲労も増える"}`,
    res:`ジムの取り分 ฿${alGigShare(G).toLocaleString()}`,faces:[f]};};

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
const rlBond=(c,n)=>({inject:G=>{add(G,c,"bond",n);return [rlN(`親密度：${G.F[c].name} +${n}`)];}});
const rlInC=c=>G=>rlOk(G,c);

const RL_CHATS={
 baibua:[
  {id:"bbl_khaosoi",x:[["デーンおばさんのカオソーイ、ゆで卵も入ってるんです。うちのには入ってません",[["どっちが好き？",2,"…マネージャーさんと食べるほうです"],["家の味で頼んでみる？",1,"デーンおばさん、できるけど十バーツ追加だって"],["ゆで卵もいいよね",1,"はい"]]],["子どもの頃、仏日になると、母がカオソーイをお弁当箱に入れて父のジムへ届けてくれたんです",[["家が恋しい？",2,"…恋しいです。でも、ここにも一緒に食べてくれる人がいますから"],["お母さん、優しいね",1,"優しいです。お弁当箱、まだ家にあるんですよ"],["遠い？",0,"遠くないですよ。同じ町ですから"]]],["次のお休みに、母のレシピでカオソーイを作りますね",[["楽しみにしてる",2,"…おいしくなかったら、正直に言ってくださいね"],["野菜を切るの、手伝おうか？",2,"お願いします。赤玉ねぎを切るのは得意ですか？"],["わざわざいいよ",0,"…大変じゃないですよ"]]]]},
  {id:"bbl_weave",x:[["私、機織りができるんです。七歳のとき、祖母が教えてくれました",[["機織りもできるの？",1,"ティーンチョックの柄です。すごく時間がかかって、一枚で三か月"],["殴るのも織るのも得意な手だね",2,"…同じ手なんです。打ったあとは、休んでから織らないと、糸がゆるんじゃうんですよ"],["どうして買わないの？",0,"自分で織ると、心がこもるんです"]]],["いちばん好きなのはナーガの柄です。着る人を守ってくれるって、祖母が言ってました",[["一枚織ってくれる？",2,"…もう織ってます。でも、誰のかはまだ言いません"],["きれいな柄だね",1,"きれいですけど、難しいんです"],["ナーガ？ちょっと怖いね",0,"怖くないです。優しいんですよ"]]],["織ってて手が震えるときは、心がまだ落ち着いてないってことなんです",[["今日は、手、落ち着いてる？",2,"…落ち着いてます。マネージャーさんが隣に座ってから、ずっと"],["少し休んでもいいよ",1,"休みます"],["たくさん練習すれば直るよ",0,"…はい"]]]]},
  {id:"bbl_loud",x:[["今日もリングで叫んじゃいました。でも下りてから、誰にも謝りませんでした",[["すごいね",2,"…変な感じ。でも、軽いです"],["誰かに何か言われた？",1,"カティが、かっこいいって言ってくれました"],["何て叫んだの？",0,"「もう一発！」です"]]],["どっちが私なのか、まだわかりません。でも、もう急がなくていいかなって",[["急がなくていいよ",2,"…はい。ゆっくり、一緒に探してくださいね"],["どっちも好きだよ",1,"…叫ぶほうの私も、好きなんですか"],["そんなに大事なこと？",0,"私には大事なんです"]]],["明日、私がむすっとしてても驚かないでくださいね。眠いだけですから",[["了解。むすっとしてていいよ",2,"…ありがとうございます。そんなこと、誰も許してくれたことなかったから"],["早く寝なよ",1,"寝ますね"],["笑ってたほうがいいよ",0,"…はい"]]]]},
  {id:"bbl_dad",x:[["父、もっと遠くまで歩けるようになりました。今日は蓮の池を三周したんです",[["よかったね",2,"…母が動画を送ってくれて、私、泣いちゃいました"],["お父さん、ずいぶん元気になったね",1,"薬も時間どおり飲んでます。母が見張ってるので"],["治るまで、まだかかりそう？",0,"わかりません"]]],["父が、このジムはちゃんと面倒を見てくれてるかって",[["何て答えたの？",2,"よくしてもらってる、って。家に帰りたくないくらい …これは、父には言ってません"],["全力で面倒を見るよ",2,"…父に伝えますね"],["お父さん、心配なんだね",1,"毎日心配してます"]]],["いつか、一緒に父に会いに行ってくれませんか",[["もちろん行く",2,"…父、マネージャーさんにガードの構え方を教えますよ。覚悟しておいてくださいね"],["お父さんに何か言われるかな？",1,"いっぱい質問されると思います"],["空いてたらね",0,"…はい"]]]]},
  {id:"bbl_kati",x:[["カティに大きな声の出し方を習ってます。ジムじゅうに「夕ごはん！」って叫ぶんです",[["できた？",1,"四回目でできました。クルー・デーンがびくってしてました"],["カティはいい先生だね",2,"はい。お返しに、カティに首のもみ方を教えてます。カティ、ちょっと力が強すぎて"],["あんまり大声を出しすぎないようにね",0,"…はい"]]],["私たち、同じターサオ流の姉妹なんです。でも、全然似てなくて",[["どう違うの？",2,"カティは心で戦う。私は、負けたがらない怖さで戦うんです"],["でも仲よしだね",1,"仲よしです。カティ、よく私の部屋で寝てますよ"],["それはよかった",0,"はい"]]],["カティにこっそり聞かれました。マネージャーさんのこと好きなの、って",[["何て答えたの？",2,"…秘密って答えました。でも、言う前に顔が赤くなっちゃって"],["カティは知りたがりだね",1,"カティはジムのことを何でも知ってるんです"],["答えなくてもいいよ",0,"…答えてません"]]]]},
  {id:"bbl_spa",x:[["母が、スパ特製のマッサージオイルをジムのみんなに送ってくれました",[["お母さんにありがとうって伝えて",1,"母が、マネージャーさんに最初に使ってほしいって"],["揉んでくれる？",2,"…いいですよ。でも、痛いって文句は禁止です"],["いい香りだね",1,"レモングラスとプライです"]]],["スパでは、お客さんを揉んであげられませんでした。受付に立ってなきゃいけなくて。でも家では、私がいちばん上手なんですよ",[["残念だね",2,"…ここなら、揉みたい人を揉んであげられます"],["お母さんに言えばよかったのに",1,"言いましたよ。私の手より顔のほうが売れるって言われました"],["受付も大事な仕事だよ",0,"…はい"]]],["いつかこのジムにマッサージ室を開いたら、来てくれる人、いるでしょうか",[["絶対いるよ。最初の予約は任せて",2,"…予約、入れましたからね。書いておきます"],["選手は全員来なきゃね",1,"クルー・デーンもです。クルーのヒザ、すごく硬いんですよ"],["やってみなよ",1,"試してください"]]]]},
  {id:"bbl_rain",x:[["すごい雨ですね。私、トタン屋根の雨音を聞くのが好きなんです",[["一緒に聞こうか",2,"…はい。ここに座ってください"],["どうして好きなの？",1,"雨がうるさくて、私が歌ってるのが誰にも聞こえないから"],["雨のたびにジムじゅう濡れるよね",0,"…はい"]]],["祖母が教えてくれた北の言葉の歌を歌うんです。子守唄ですよ",[["聞かせてくれる？",2,"…もっと雨が強くなったら"],["おばあちゃんの歌、きれいだった？",1,"きれいでした。私は祖母より音が外れます"],["きっと言葉がわからないな",0,"大丈夫ですよ"]]],["…雨、強くなりましたね。歌いますよ。笑わないでくださいね",[["笑わないよ。すごくきれい",2,"…本当に、きれいですか"],["もう一曲お願い",2,"もう一曲だけですよ。雨がやんじゃうので"],["ちょっと声が小さいかな",0,"雨がうるさいんです"]]]]},
  {id:"bbl_tough",x:[["今日、か弱そうだからムエタイなんて無理だって言われました",[["君のことを知らないんだね",2,"…はい。それに、私、謝りませんでした"],["何て返したの？",1,"「一緒に練習しませんか？」って言ったら、逃げていきました"],["気にしなくていいよ",1,"もう気にしてません"]]],["池の蓮は細く見えるけど、根はすごく長いんですよ。祖母が言ってました",[["君みたいだね",2,"…マネージャーさん、祖母と同じこと言いますね"],["おばあちゃん、賢いね",1,"家でいちばん賢いんです"],["蓮は蓮だよ",0,"…はい"]]],["倒れても、私はゆっくり起き上がります。でも、毎回ちゃんと起き上がりますから",[["毎回待ってるよ",2,"…ありがとうございます"],["倒れないのがいちばんだよ",1,"…たまには倒れてもいいんです"],["早く起き上がったほうがいいよ",0,"ゆっくりです"]]]]},
  {id:"bbl_star",x:[["山の上の星は、ジムで見るよりはっきり見えるんですよ",[["山に行きたい？",2,"…行きます。次のお休みに"],["ここもきれいだよ",1,"きれいです。一緒に見てくれる人がいるから"],["あんまり見えないね",0,"…町の明かりが多いので"]]],["子どもの頃、父のジムの屋根に寝転んで、一緒に星を数えたんです",[["いくつ数えた？",1,"百ちょっと数えると、いつも寝ちゃうんです"],["一緒に数えたい？",2,"…一緒に数えてください。寝ちゃっても、起こさないでくださいね"],["屋根の上は危ないよ",0,"父がつかまえててくれました"]]],["あの星がいちばん明るいです。もうお願いごとしました",[["何をお願いしたの？",2,"…言えません。でも、隣に座ってる人のことです"],["勝てますように？",1,"違いますよ"],["星はお願いなんて叶えてくれないよ",0,"…叶えてくれます"]]]]},
  {id:"bbl_after",need:G=>typeof rgdL==="function"&&rgdL(G,"baibua"),x:[["…ブア、って。マネージャーさん、もうブアって呼んでいいですよ",[["ブア",2,"…はい。聞いたら、胸がどきどきします"],["照れてる？",1,"恥ずかしいです。からかわないでください"],["バイブアでもいいけど",0,"…ブアのほうがいいです"]]],["母が、いつ恋人を家に連れてくるのって",[["今週の土曜に",2,"…母が自分でお出迎えしますよ。スパの笑顔に、覚悟しておいてくださいね"],["お母さんに話したの？",1,"母が自分で当てたんです"],["まだ準備ができていない",0,"…はい"]]],["マネージャーさんといると、私、誰にもならなくていいんです",[["ブアでいれば十分だよ",2,"…はい。このブアが、私です"],["こっちも同じだよ",2,"…じゃあ、一緒に自分らしくいましょうね"],["ならいいわ",0,"はい"]]]]}],
 tabtim:[
  {id:"ttl_somtam",x:[["マネージャーさん！カニとパラー入りのソムタム、ジムのみんなの分ついたよ！",[["どのくらい辛い？",1,"唐辛子十本。クルー・デーンが食べて汗だくになってた、あはは"],["いちばん大きい皿がいい",2,"いちばん大きいのはもともとマネージャーさんの分だよ。取っといたんだ"],["パラーは食べない",0,"えーっ！パラーを食べないなんて人間じゃないよ！…冗談、普通のも作るって"]]],["母ちゃんはソムタムを朝市で三十年売ってるんだ。あたしが最初の一臼をついたのは五歳のとき",[["ムエタイみたいだね",2,"そう！杵のリズムがパンチのリズム。だからあたしのパンチは重いんだ、あはは"],["お母さん、すごいね",1,"すごいよ。毎日九時前に売り切れるんだから"],["五歳で？",0,"ついたら泣いちゃった。目に辛くて"]]],["明日、つくの手伝ってくれる？秘密のレシピ教えるよ",[["もちろん行く",2,"秘密はね、ライムは最後に絞ること。誰にも言っちゃだめだよ！"],["作れないよ",1,"できるまで教えるって。マネージャーさんなら大丈夫！"],["買ったほうがいいよ",0,"…ノリが違うんだよなあ"]]]]},
  {id:"ttl_brothers",x:[["ペット兄ちゃんが、村の子に教えてる動画を送ってきた。あたしより子どもに優しいんだよ、あはは",[["うらやましい？",1,"ちょっとだけ！子どもの頃、あたしは兄ちゃんのサンドバッグだったから"],["君のこと、誇りに思ってるよ",2,"…口では言わないけどね。でも、あたしの試合は毎回動画を上げてくれるんだ"],["それはよかった",0,"いいでしょ"]]],["ニン兄ちゃんのメッセージ、まだ全部短いんだ。「いい」「だめ」「飯食え」",[["それでも連絡はくれるんだね",2,"そう！その三つの言葉、あたし、もう全部翻訳できるんだ"],["言葉が少ないんだね",1,"ほんっとに少ない"],["嫌だった？",0,"好きだけど、もうちょっと長く打ってほしいな"]]],["いつか三人で同じリングに上がれたら、あたし、ゴングの前に泣いちゃうかも",[["泣いていいよ",2,"…笑ってごまかさないよ。約束"],["きっといい試合になるね",1,"世界一いい試合になるよ"],["先のことを考えすぎないで",0,"あはは、もう考えちゃった"]]]]},
  {id:"ttl_ranking",x:[["全国ランキングが更新された。七位に上がったよ！",[["すごいじゃん！",2,"七位！あと六人！ボードにも書いたんだ"],["二つも上がったね",1,"三か月で二つ。計算すると、あと一年半で一位だ！"],["順位なんて関係ないよ",0,"…あたしには大事なんだよ"]]],["でも今回は、四時にこっそり練習してないよ。マネージャーさんに言われたとおり、日曜は休んだ",[["ほら、休んだほうが伸びるでしょ",2,"…ほんとだね。ずっと信じてなかったけど"],["いいね",1,"すっごくいい！"],["たまにはこっそり練習してもいいよ",0,"だめだよ。マネージャーさんに言われたもん"]]],["今夜はあたしがジムのみんなにソムタムをごちそうするよ。七位のお祝い！",[["お代は払うよ",2,"だめ！あたしのおごり！マネージャーさんは、あたしが一位になったときね"],["今行く",1,"行こ！"],["順位が上がるたびに？",0,"毎回！あはは"]]]]},
  {id:"ttl_fah",x:[["またファーに唐辛子の食べ比べを挑まれてさ。今回はあたしの負け",[["どうして負けたの？",1,"ファー、先にこっそり牛乳飲んでたんだよ！ずるい！あはは"],["二人、本当に仲いいね",2,"ほんとの仲よしだよ。ファーは口は悪いけど、ジムでいちばん優しいんだ"],["辛いの食べすぎないでね",0,"あたしの胃は鉄だから"]]],["ファーがね、あたしの笑い声がでかすぎて寺の犬が吠えるって",[["、本当にいい？",1,"本当だよ！毎回吠えるんだ"],["君の笑い声、好きだよ",2,"…そんなこと言われたら、笑えなくなっちゃうじゃん"],["もうちょっと小さくてもいいかも",0,"小さくできないんだって"]]],["今夜、ファーに車の修理に誘われたんだ。あたしは直せないけど、懐中電灯を持つのは得意だよ",[["行っておいで",1,"行こ！"],["懐中電灯を持つだけでも助かるよ",2,"そう！懐中電灯がいちばん大事だって、ファーが言ってた"],["手に気をつけて",0,"気をつけてるよ"]]]]},
  {id:"ttl_mor",x:[["練習場でモーラムをかけたら、クルー・デーンに音を下げろって言われた",[["大きい音でかけよう！",2,"クルー・デーン、腰振ってたよ！あたし見たもん、あはは"],["何の曲？",1,"ラムトゥーイだよ。リズムがいいんだ、キックみたいで"],["ちょっと下げようか",0,"…下げたよ"]]],["父ちゃんはケーンを吹くのがすごくうまいんだ。小さい頃、あたしが寝るときに吹いてくれた",[["お父さん、あったかいね",2,"…父ちゃん、あたしの試合は一度も見に来たことない。でもケーンは毎晩、寝るときに吹いてくれた"],["ケーンって難しい？",1,"難しいよ。やってみたけど音が出ないんだ"],["いい友だちだね",1,"かわいいでしょ"]]],["いつか父ちゃんが試合を見に来てくれたら、あたしがリングに上がるとき、ケーンを吹いてほしいな",[["お父さんを誘ってみるよ",2,"…ほんと？マネージャーさん、あたし泣いちゃうよ"],["お父さん、きっと来てくれるよ",1,"…そうだといいな"],["入場曲で流してもいいんじゃない？",0,"それじゃ違うんだよ"]]]]},
  {id:"ttl_kids",x:[["末っ子が大学に受かったんだ！最初の学費、あたしが払ったよ",[["二人ともすごいね",2,"…振り込むとき泣いちゃった。あはは。今回はごまかせなかったよ"],["誇らしい？",1,"ほんっとに誇らしい！"],["高くない？",0,"高いけど、その価値あるんだ"]]],["弟が、大きくなったら医者になって父ちゃんの背中を治すんだって",[["いい家族だね",2,"…だからあたし、弟が卒業するまで戦い続けなきゃね"],["お医者さん？すごいね",1,"あたしよりずっとすごいよ"],["まだまだ先だね",0,"六年だよ"]]],["たまには、自分の物を買うお金も残しときたいなって思うんだ",[["買いなよ。それだけ頑張ってるんだから",2,"…新しいランニングシューズ。もう三か月も見てるんだ"],["一緒に計画を立てよう",1,"予定表、作ってくれる？"],["今は節約しておこう",0,"…それもそうだね"]]]]},
  {id:"ttl_ploy",x:[["プロイがあたしのミットを三十分も持ってくれたんだ。文句ひとつ言わずに",[["プロイは優しいね",1,"静かに優しいんだよ"],["もう友達だよ",2,"…うん。最初はからかってたのに、今じゃパンチを教えてもらってる"],["プロイ、うまい？",0,"うまいよ！天才だね"]]],["プロイが言ってた。誰かより強くならなくていい、昨日の自分より強ければいいって",[["プロイの言うとおりだよ",2,"…この言葉、ボードの下に書いといたんだ"],["先生みたいなこと言うね",1,"プロイは自分が先生だって気づいてないんだよ"],["言うのは簡単だけどね",0,"そう、やるのは難しい"]]],["明日、プロイと二人で、ジムでコラートの子のキック教室を開くんだ",[["すごくいい考えだね",2,"コラートムエタイ二本立て！パンチとキック！あはは"],["コラートの子は何人？",1,"二人。でも二人いれば、もう教室だよ"],["子どもに怒鳴らないでね",0,"怒鳴らないよ。代わりにプロイが怒鳴る"]]]]},
  {id:"ttl_night",x:[["もう十一時なのに、まだ眠れない。明日の試合が楽しみすぎて",[["話そうか？",2,"話そ！眠くなるまで話そう"],["もう寝なよ",1,"…やってみてるんだけどなあ"],["羊を数えてみたら？",0,"三百匹まで数えたよ"]]],["小さい頃、試合の前の夜は、母ちゃんがあたしの足をもんで寝かせてくれたんだ",[["お母さんに会いたい？",2,"…会いたいな。電話したけど、もう寝てた"],["足、もんであげようか？",2,"…ほんと？照れるんだけど"],["お母さん、優しいね",1,"世界一優しいんだから"]]],["眠くなってきた。話してくれてありがと",[["おやすみ。絶対勝つよ",2,"…負けても笑ってごまかさないよ。でも、勝つからね！"],["もう寝なよ",1,"おやすみ"],["明日、起きられる？",0,"起きられるって！"]]]]},
  {id:"ttl_cat",x:[["なんであたしが茶トラ猫って呼ばれるか、知ってる？",[["髪がオレンジだから？",1,"それもある！もう一つは、子どもの頃マンゴーの木に登って、下りられなくなったから"],["かわいいから？",2,"…ご飯食べてるときにそういうこと言わないで。むせちゃうって"],["さあね",0,"あはは、また今度話すね"]]],["ペット兄ちゃんがつけて、村じゅうがそう呼ぶようになったんだ",[["かわいい名前だね",2,"今年のロケット花火も、名前は茶トラ猫だよ！"],["その名前、好き？",1,"最初は嫌だった。今は好き"],["いいと思うよ",0,"いいでしょ"]]],["茶トラ猫って呼んでいいよ。でも、二人のときだけね",[["茶トラ猫",2,"…にゃあ。あはは、わざとじゃないよ！"],["どうして二人のときだけ？",1,"ほかの人に呼ばれても、照れないから"],["タプティムのほうがいいな",0,"…わかりました"]]]]},
  {id:"ttl_after",need:G=>typeof rgdL==="function"&&rgdL(G,"tabtim"),x:[["ねえ、もう「さん」抜きで、マネージャーって呼んでもいい？",[["もちろん",2,"マネージャー… うわっ、照れる。あはは"],["どうして？",1,"マネージャーさんって長いんだもん。急いでるときに"],["今まで通りでいいよ",0,"…わかりました"]]],["母ちゃんがね、恋人をコラートに連れてくるなら、アヒルのラープを作って待ってるって",[["ラープを食べに行こう",2,"母ちゃんに十個は質問されるからね、覚悟しといて！"],["お母さん、もう知ってるの？",1,"言ってないよ。顔が赤くなっちゃっただけ"],["また今度",0,"…わかった"]]],["一緒にいると、笑ってごまかさなくていいんだ",[["泣いてもいいからね",2,"…知ってる。だから、ほんとに笑えるんだよ"],["ならいいわ",1,"すっごくいい"],["これからも笑っててね",1,"ほんとに笑ってるよ。ごまかしじゃなくて"]]]]}],
 chaba:[
  {id:"cbl_boat",x:[["…今日は船に乗れない。海がない",[["海が恋しい？",2,"…ん。ここは川だけ。川には波がない"],["川で船に乗る？",2,"…長い尾の船でもいい。明日行こう"],["代わりに練習したら？",0,"…もうした"]]],["船の上は話さなくていい。風を見てるだけ",[["話さなくていいのが好き？",2,"…ん。船の人たちは、話さなくてもわかり合える"],["風は何を教えてくれるの？",1,"…いつ雨が来るか。魚がどこにいるか"],["話さないと寂しいよ",0,"…寂しくない"]]],["…明日、船に行こう。マネージャーが漕ぐ。私が風を見る",[["引き受ける",2,"…ぐるぐる回っちゃだめ"],["漕げないんだけど",1,"…教える"],["チャバーが漕いだほうがいいよ",0,"…わかりました"]]]]},
  {id:"cbl_brother",x:[["兄ちゃんから写真が来た。桟橋の端まで歩いた",[["よかったね",2,"…泣いた。誰にも言わないで"],["お兄さん、すごいね",1,"…兄ちゃんは、私のほうがすごいって"],["どのくらい歩いたの？",0,"…三十歩"]]],["兄ちゃんがけがしてたとき、毎週、車椅子を直してた",[["ずっとお兄さんの世話をしてきたんだね",2,"…先に世話してくれたのは兄ちゃん。小さい頃"],["それで直すのがうまいんだ",1,"…うん"],["疲れた？",0,"…別に"]]],["…兄ちゃんに聞かれた。マネージャーって、どんな人かって",[["何て答えたの？",2,"…優しい。そう言ったら、兄ちゃん笑った"],["お兄さんと話してみたいな",2,"…今夜、ビデオ通話。兄ちゃん、南部の言葉が速い。聞き取れなくても怒らないで"],["いい人だって言えば十分だよ",0,"…もう言った"]]]]},
  {id:"cbl_mali",x:[["…マリに、カノムクロックの作り方、教わった",[["できた？",1,"…三つ焦がした"],["仲直りしたんだね",2,"…ん。子どもの頃みたい。マリは今も、どこでもついてくる"],["おいしい？",0,"…マリはおいしいって。うそつき"]]],["マリが六歳のとき、引っ越した。さよなら言えなかった",[["今はまた会えたよ",2,"…ん。手紙、十一通。マリに渡した"],["悲しい？",1,"…十年以上、後悔してた"],["マリは覚えてた？",1,"…覚えてた。マリは全部覚えてる"]]],["…マリが毎朝、抱きついてくる。五秒",[["五秒で足りる？",2,"…マリなら、六秒でもいい"],["嫌だった？",1,"…好き。マリには言わない"],["やめてって言えば？",0,"…言わない"]]]]},
  {id:"cbl_food",x:[["…この店のケーンタイプラー、おいしくない",[["じゃあ、どの店がおいしいの？",2,"…プーケットのお母さんの店。私も作れる"],["作って食べさせてよ",2,"…辛いよ。文句は禁止"],["食べられれば十分だよ",0,"…十分じゃない"]]],["うちの家族、南部じゅうに店が二十軒ある",[["二十も！？",1,"…最近、二十三になった"],["全部の店で味見してるの？",2,"…毎月、全部。子どもの頃は、それが私の仕事"],["お金持ちだね",0,"…お金持ちじゃない。忙しいだけ"]]],["日曜、ジムのみんなに酸っぱいカレーを作る",[["楽しみにしてる",2,"…マネージャーは大きいお椀"],["手伝おうか？",1,"…野菜を洗って"],["辛くしないでね",0,"…辛いよ"]]]]},
  {id:"cbl_words",x:[["…今日、長く話す練習をしてる",[["聞かせてよ",2,"…今日はいい天気。いい練習。マリが笑った。マネージャーも笑った。私も…もういい"],["どうして練習してるの？",1,"…まちがえないように"],["練習しなくてもいいよ",1,"…練習したい"]]],["みんなは長く話す。聞き取れる。でも、返事が間に合わない",[["待ってるよ",2,"…ありがとう。待つの、うまいね"],["文字で返事してもいいよ",1,"…文字のほうが遅い"],["短くていいよ",1,"…うん"]]],["…今日、今月でいちばん長く話した。マネージャーと",[["伝わってきたよ",2,"…どんなふうに"],["もうちょっと話して",2,"…もういい。続きは明日"],["数えてたの？",0,"…リンに教わった"]]]]},
  {id:"cbl_cat",x:[["いつもの野良猫。もう名前がある",[["何ていう名前？",2,"…南風"],["名前をつけたら、好きになっちゃうよ",2,"…もう好き。しょうがない"],["誰がつけたの？",1,"…チャバー"]]],["南風、毎日午後、ミットの上で寝てる",[["許してるんだ？",1,"…許す。ほかのミットで練習する"],["すごくかわいい",2,"…写真は撮ってある。百十二枚"],["追い払えば？",0,"…別に"]]],["私が南部に帰るなら、南風も一緒",[["じゃあ、置いてけぼり？",2,"…マネージャーも一緒"],["ならいいわ",1,"…うん"],["遠い旅だね",0,"…船で行く"]]]]},
  {id:"cbl_storm",x:[["…今夜、嵐が来る",[["怖かった？",1,"…怖くない。でも、寝ない"],["一緒にいようか？",2,"…いて。理由は聞かないで"],["窓も閉めておいてね",0,"…もう閉めた"]]],["兄ちゃんの船がひっくり返った夜も、こんな嵐だった",[["話さなくていいよ",2,"…ありがとう。話さない。座ってるだけ"],["その頃、いくつだった？",1,"…十三"],["今はもう安全だよ",1,"…うん"]]],["…風、弱くなった",[["もう寝なよ",2,"…寝る。マネージャー、まだ行かないで。五分"],["朝までいるよ",2,"…朝まではいい …朝まででもいい"],["いい夢だね",1,"…おやすみ"]]]]},
  {id:"cbl_karaoke",x:[["…カラオケで四十五点取った",[["三十八点から上がったね",2,"…ん。お風呂場で練習した"],["何の曲？",1,"…南部のルークトゥン。タプティムが選んだ"],["歌ってみてよ",1,"…やだ。恥ずかしい"]]],["マリが、音は外れてない、遅いだけだって",[["マリの言うとおりだよ",2,"…遅いのは、音楽を聴いてるから"],["ゆっくりでいいよ",1,"…うん"],["もっと速くしてみて",0,"…別に"]]],["次のカラオケ、マネージャーも一緒に歌って",[["引き受ける",2,"…遅い曲にする"],["歌えないよ",1,"…私も歌えない。同じ"],["一人で歌ったほうがいいよ",0,"…わかりました"]]]]},
  {id:"cbl_sail",x:[["…私、ヨットの選手でもある",[["うまいの？",1,"…地方大会で銀メダル"],["どうして続けなかったの？",2,"…ムエタイを選んだ。ムエタイは風を待たなくていい"],["ヨットって難しい？",1,"…難しい。風の声を聞く"]]],["ムエタイと船は同じ。間合いを待つ",[["だからあんなに一気に打つんだ",2,"…長く待って、一度に行く"],["面白いね",1,"…うん"],["ムエタイは攻めなきゃ",0,"…先に待つ"]]],["…いつか、マネージャーをヨットに乗せる",[["その日を待ってるよ",2,"…船酔いは禁止"],["泳げないんだけど",1,"…私は泳げる。怖がらなくていい"],["危なくない？",0,"…大丈夫。私の言うこと聞けば"]]]]},
  {id:"cbl_after",need:G=>typeof rgdL==="function"&&rgdL(G,"chaba"),x:[["…ひま？",[["空き",2,"…なんでもない …ちょっと下りてきて"],["君のためなら、いつでも空いてるよ",2,"…そういうこと言わないで。照れる"],["何かあった？",0,"…なんでもない"]]],["気持ちを言うの、苦手",[["言わなくてもいいよ",1,"…言いたいのに"],["一語ずつ言ってみて",2,"…好き …マネージャー …すごく。終わり"],["もう知ってたよ",1,"…なんでわかるの"]]],["…今日は動かないで。肩、借りる",[["一晩中でもいいよ",2,"…一晩中だと、肩がしびれる"],["絶対に動かない",2,"…うん、いい"],["ちょっとだけ動いてもいい？",0,"…だめ"]]]]}],
 alicia:[
  {id:"all_vlog",x:[["今日、ジムでVlogを撮ったんです。マリに全部持っていかれました",[["マリはかわいいね",1,"かわいすぎて、再生数が私の動画を超えました"],["見てもいい？",2,"どうぞ。編集できました。最初に見るのはあなたです"],["撮らないでね",0,"…もう撮っちゃいました。腕だけです"]]],["このジム、あったかそうってコメントが来て。本当にあったかいって返しました",[["本心だね",2,"…台本を書かなくてよかったの、初めてです"],["気に入ってもらえてよかった",1,"入門したいって人が、もう三人いますよ"],["ひどいコメントには気をつけてね",0,"慣れてます"]]],["次は、帳簿をつけてるあなたを撮りたいです。悲しい曲をつけて",[["いらない",1,"あはは、じゃあハラハラする曲にします"],["いいけど、顔は映さないで",2,"Deal. 手と電卓だけ。絶対みんな気に入ります"],["撮っても面白くないよ",0,"…私には面白いです"]]]]},
  {id:"all_band",x:[["メイベルとミニーが、いつコンサートに来るのって",[["次は行くよ",2,"最前列、もう取ってあります。ペンライト、あんまり激しく振らないでくださいね"],["うるさいのは苦手なんだ",1,"耳栓、ありますよ"],["空いてたらね",0,"…空いてます。予定はもう調べました"]]],["ミニーがまだ、クルー・デーンの番号を聞いてきます",[["教えてあげて",1,"あはは、クルー・デーン、出家して逃げちゃいますよ"],["楽しいバンドだね",2,"…楽しいです。あの子たちがいて、私は恵まれてます"],["絶対だめだよ",0,"私も止めてます"]]],["ときどき思うんです。バンドがなかったら、とっくにムエタイをやめてたかもって",[["どうして？",2,"バンドのおかげで練習するお金があって、くじけそうなとき応援してくれる人がいますから"],["ムエタイとバンド、助け合ってるんだね",2,"…はい。奪い合ってるんじゃないんです。わかってくれるんですね"],["考えすぎだよ",0,"…そうかもしれません"]]]]},
  {id:"all_mom",x:[["母がひまわりを一輪買ってくれました。まだ誕生日でもないのに",[["お母さん、君に会いたいんだよ",2,"…市場で見かけて、私を思い出したんですって"],["一輪だけ？",1,"毎年、一輪だけ。恒例なんです"],["ひまわり、きれいだね",1,"太陽のほうを向くんです。私がステージのほうを向くみたいに"]]],["母は、選びなさいって一度も言いません。ご飯食べたの、って聞くだけ",[["お母さん、賢いね",2,"…いちばん賢いです"],["お母さん、心配してるんだよ",1,"心配はするけど、無理強いはしないんです"],["それはよかった",0,"よろしい"]]],["いつか、母をこのジムに呼んで、私の試合を見せたいです",[["席を用意しておくよ",2,"…母、ペンライトを持ってきますよ。ムエタイの応援グッズじゃなくて"],["お母さん、気に入ってくれるかな？",1,"気に入りますよ。母は、みんなで一緒にご飯を食べる場所が好きなんです"],["遠い？",0,"ロッブリーです。遠くないですよ"]]]]},
  {id:"all_english",x:[["マリに英語を教えてって頼まれました。最初に聞いたのが「Where is the toilet」",[["役に立つね",1,"いちばん役に立ちます"],["教えるの、上手？",2,"マリ、覚えるのがすごく早いんです。今じゃ一時間ごとに「I'm hungry」って言えます"],["教えてよ",1,"いいですよ。最初は「You look tired, go to sleep」"]]],["子どもの頃、友達にはタイ語を話す外国人だって、外国人には英語を話すタイ人だって、からかわれました",[["プロイはどっちもだよ",2,"…どっちもです。バンドとムエタイみたいに"],["痛いよ",1,"あのときは傷つきました。今はもう平気です"],["気にしなくていいよ",0,"…はい"]]],["今は、ひとつの言葉だけを選ばなくていい自分が好きなんです",[["混ぜて話すところ、好きだよ",2,"Really? …ありがとうございます。ちょっと恥ずかしいです"],["かっこいいね",1,"かっこいい、ですよね。はい"],["タイ語だけでもいいよ",0,"…わかりました"]]]]},
  {id:"all_rin",x:[["昨日の夜、リンと一緒に映像を見ました。リンは数えて、私は人の顔を見て",[["二人で補い合ってるね",2,"人を読むのは私のほうがうまいって、リンに言われました。もうメモしました"],["どっちが強いの？",1,"言いません。リンが怒りますから"],["遅くなりすぎてない？",0,"二時です。リンは平均値だって"]]],["このジムで、私の見た目の話を一度もしないの、リンが初めてなんです",[["リンは実力しか見ないからね",2,"…はい。そこがいちばん好きです"],["リンは言葉が少ないね",1,"少ないけど、まっすぐです"],["変かな？",0,"…私にとっては、珍しいです"]]],["リンに教わって、コンサートの記録をつけてます。二十曲で、音を外したのが三回",[["いい数字じゃない？",1,"業界の平均より低いそうです。ふふ"],["数字に追い詰められないようにね",2,"…はい。楽しいからつけてるだけです"],["すごく少ないね",0,"三回でも多いですよ"]]]]},
  {id:"all_tired",x:[["今夜は練習が終わってから、ダンスの練習もしました",[["たまには休んで",2,"…休みました。十分。冗談です、ちゃんと休みます"],["平気？",1,"平気です。足が震えてるだけ"],["すごいね",0,"…ありがとうございます"]]],["あの日お話ししてから、月曜を丸一日休みにしてみたんです",[["どんな気持ち？",2,"…火曜のキックが、強くなってました。不思議ですね"],["ならいいわ",1,"よろしい"],["練習、遅れなかった？",0,"遅れるどころか、伸びました"]]],["次の月曜、ムエタイでも歌でもないことを一緒にしませんか",[["行こう。どこがいい？",2,"お堀のそばでサイクリングです。Vlogも撮りません"],["一日寝てたほうがいいな",1,"…いいですよ。部屋は別ですけど"],["また今度",0,"…はい"]]]]},
  {id:"all_fans",x:[["ファンの子から、ジムに手紙が届いたんです。十歳の女の子",[["何て書いたの？",2,"「アリシアお姉さんのおかげで、ムエタイを習う勇気が出ました」…三回読みました"],["すごくかわいい",1,"絵も入ってました。青いグローブの私です"],["たくさん来るの？",0,"月に十通以上"]]],["全部、自分の手で返事を書くんです",[["切手を貼るの、手伝いましょうか？",2,"…お願いします。まっすぐ貼ってくださいね"],["大変だね",1,"いい疲れです"],["打ったほうが早くない？",0,"だめです。手書きじゃないと"]]],["いつかその子がこのジムに来たら、私が教えます",[["うちのジムで待ってるよ",2,"…約束ですよ"],["いい先生になるね",2,"歌も歌える先生です"],["まだまだ先だけど",0,"十年でも待てます"]]]]},
  {id:"all_sunflower",x:[["ロッブリーのひまわり畑、咲きましたよ",[["見に行きたい？",2,"…行きたいです。写真は撮りません。見るだけで"],["きれい？",1,"世界でいちばんきれいです"],["遠いよ",0,"…はい"]]],["子どもの頃、畑を走り回って迷子になって。母が二時間も探してくれました",[["お母さん、びっくりしただろうね",2,"怒られませんでした。ぎゅっと抱きしめられただけ"],["どうして迷子に？",1,"花が私より高かったんです"],["やんちゃだね",0,"やんちゃでした"]]],["一緒に畑に行ったら、手を離さないでくださいね。迷子になりますから",[["絶対離さないよ",2,"…Good. 覚えておきます"],["もう大人だから迷わないよ",1,"迷いますよ。花は今でも、誰かさんより高いです"],["GPSを使えばいいよ",0,"…ロマンチックですね"]]]]},
  {id:"all_stage",x:[["コンサートの前、ムエタイの試合前みたいに手にバンテージを巻くんです",[["どうして？",2,"落ち着くんです。手が、戦うんだってわかるから"],["不思議だね",1,"メイベルにも変だって言われます"],["手、痛くない？",0,"薄い布なので"]]],["どちらの舞台でも、毎回同じくらい怖いです",[["怖くても、上がるんだね",2,"…はい。それが、私の誇りです"],["何が怖いの？",1,"大勢の前で失敗することです"],["全然怖くないよ",0,"…あなたにとっては、ですね"]]],["次は、そばに立っててもらえませんか？どちらの舞台でも",[["毎回立ってるよ",2,"…始まる前、毎回あなたを探しますね"],["リングのそばならいいよ",1,"コンサートもです。交渉は受けつけません"],["空いてるかわからないな",0,"調べました。空いてます"]]]]},
  {id:"all_after",need:G=>typeof rgdL==="function"&&rgdL(G,"alicia"),x:[["レコード会社に、恋人はいるのかって聞かれました",[["何て答えたの？",2,"います、って答えて、それ以上は黙ってました。バンドのマネージャーが気絶してました"],["答えなくてもいいよ",1,"…答えたかったんです"],["問題にならない？",1,"少しは。でも、選ぶのは私ですから"]]],["メイベルが言うんです。あなたが来てから、ラブソングがうまくなったって",[["本当に？",2,"…ある人のことを考えながら歌ってるんです"],["メイベル、からかってるね",1,"毎日からかわれてます"],["もともと、きれいな声だよ",1,"ありがとうございます。でも、今のほうがもっと、です"]]],["あなたは一度も選べって言わなかった。だから、私があなたを選びました",[["すごくうれしいよ",2,"…私もです。これは、数字にしなくていいですね"],["いくつ選んでもいいんだよ",2,"バンドも、ムエタイも、あなたも。全部、選びます"],["真剣なんだね",0,"…真剣です"]]]]}]};

const RL_EV=[];
/* quarrel 1 / quarrel 2 / care, one set per champion */
const RL_SCN={
 baibua:{q1:{bg:"camp",s:[rlN("バイブアが、干してあった君の服をたたんでくれた。薄い色から濃い色の順に並べて、何も言わずにたんすにしまってある"),rlN("お気に入りの服が、三十分も見つからなかった。いちばん奥にたたんであったからだ"),rlS("baibua","flustered","すみません。お部屋をきれいにしてあげたくて…")],
   good:"ありがとう。次は先に聞いてくれればいいよ。謝らなくていい",goodR:[rlS("baibua","happy","…謝らなくていい。でも、先に聞く。覚えました"),rlN("翌日、バイブアがドアをノックした。「服、たたんでもいいですか？」そして、本当に返事を待っていた")],
   bad:"何でもやってくれなくていいんだよ",badR:[rlS("baibua","pout","…はい"),rlN("その日、バイブアは一日じゅう君の部屋に近づかなかった。夜になると、代わりにジムのみんなのバンテージをたたんでいるのが見えた"),rlS("baibua","flustered","私、人のお世話をするのが好きなんです。心配してるって、伝える方法だから"),rlN("服を一枚渡して、たたんでもらった。バイブアはそっと笑った")]},
  q2:{bg:"night",s:[rlN("バイブアの父の誕生日を忘れていた。前に教えてもらって、お祝いの電話をすると約束したのに"),rlN("バイブアは何も言わなかった。一日じゅう、スパの受付のように笑っていた"),rlS("baibua","happy","大丈夫です。父は気にしませんから")],
   good:"それ、スパの笑顔だよね。無理に笑わなくていい。忘れたのが悪いんだから",goodR:[rlS("baibua","pout","…悲しかったです。マネージャーさんが忘れちゃったこと"),rlN("その夜、一日遅れで彼女の父に電話した。父は笑って、電話越しにひざのマッサージを教えてくれた"),rlS("baibua","happy","…今度は、本当の笑顔です")],
   bad:"気にしないでくれてありがとう",badR:[rlS("baibua","happy","またしても、うちの"),rlN("二日後の深夜、サンドバッグを蹴る音が聞こえた。君はまっすぐ謝りに行った"),rlS("baibua","pout","…大丈夫って言ったけど、大丈夫じゃなかったんです。次は、ちゃんと言いますね")]},
  care:{bg:"night",s:[rlN("一日じゅうサンドバッグを運んで、腰が痛くて起き上がれなくなった。バイブアが、母のマッサージオイルの瓶を持って入ってきた"),rlS("baibua","happy","うつぶせになってください。痛いって文句は禁止です"),rlN("彼女の手が、痛いところをぴったり押した。強いのに痛くない。筋肉の一本一本の道を知っているみたいだった"),rlS("baibua","flustered","スパでは、誰も揉んであげられませんでした。今日は、揉みたいから揉んでるんです"),rlN("三十分後、いつの間にか眠っていた。目が覚めると、ティーンチョック柄の毛布がかけてあった")]}},
 tabtim:{q1:{bg:"food",s:[rlN("タプティムが、君がゴングのコードにつまずいた話を長いテーブルのみんなに聞かせた。みんな大笑いした"),rlN("君も笑顔は作ったけれど、声は出さなかった。彼女は気づいた")],
   good:"面白いけど、今日は疲れてるんだ。別の話にしてもらえる？",goodR:[rlS("tabtim","flustered","…うわ、ごめんね。あたし、全然気づかなかった"),rlN("その夜、タプティムがマンゴーもち米を一箱くれた。「おわびだよ、あはは …ほんとにごめん」")],
   bad:"何でもかんでも話のネタにしないでくれるかな",badR:[rlS("tabtim","sad","…わざとじゃないんだ"),rlN("タプティムは食事のあいだずっと黙っていた。長いテーブルも静かになった。ファーが君のほうを見た"),rlN("その深夜、君は彼女の部屋をノックして、きつく言ったことを謝った"),rlS("tabtim","happy","あたしもごめん。明日は代わりに、自分がつまずいた話をするね、あはは")]},
  q2:{bg:"gym_night",s:[rlN("ヒザが腫れてきたので、タプティムを大きな試合から外した。彼女はそれを、君からではなく試合の予定表で知った"),rlS("tabtim","angry","あたしに聞かないで勝手に決めたの？全国ランキングが…")],
   good:"先に相談しなくてごめん。でも、一位になる前にヒザを壊してほしくないんだ",goodR:[rlS("tabtim","sad","…最初から言ってくれたら、あたしだって納得したのに"),rlS("tabtim","happy","次からは、先に言ってね。ちゃんと聞くからさ")],
   bad:"マネージャーなんだから、試合のことはこっちで決めるよ",badR:[rlS("tabtim","sad","…そうだね。マネージャーさんだもんね"),rlN("三日間、タプティムはまったく笑わなかった。君は彼女と向き合い、ヒザが心配なんだとまっすぐ伝えた"),rlS("tabtim","flustered","…ヒザが心配なら、心配だって言ってよ。あたし、心配してくれる人に怒ったりしないから")]},
  care:{bg:"night",s:[rlN("風邪をこじらせて声が出なくなった。タプティムがドアを開け、地鶏のトムヤムの鍋と、もち米のかごを持って入ってきた"),rlS("tabtim","happy","母ちゃんのレシピだよ！食べて汗かいたら、風邪なんか治るって"),rlN("彼女は、君が食べ終わるまで隣に座っていた。面白い話を一つずつしてくれたけれど、いつもより声が小さかった"),rlS("tabtim","flustered","笑わなくていいからね、のど痛いでしょ。代わりにあたしが笑うよ"),rlN("部屋を出る前に、枕元にメモを置いていった。「マネージャーさんが長いテーブルにいないと、あたし笑えないよ。静かすぎる」")]}},
 chaba:{q1:{bg:"camp",s:[rlN("チャバーが部屋の扇風機を直してくれた。最強の風で、帳簿の紙が部屋じゅうに飛び散った"),rlN("君は三十分かけて紙を拾った。チャバーは戸口に立って見ていた")],
   good:"直してくれてありがとう。もう少し弱くできる？",goodR:[rlS("chaba","flustered","…ごめん。考えてなかった"),rlN("チャバーは紙を拾うのを手伝い、水辺から平たくてきれいな石を拾ってきて、書類の山のひとつひとつに載せてくれた"),rlS("chaba","happy","…紙の重し。もう飛ばない")],
   bad:"何も直してくれなくていいよ",badR:[rlS("chaba","pout","…うん"),rlN("チャバーは一週間、部屋に近づかなかった。やがて扇風機が本当に壊れ、君は彼女に直してくれるよう頼みに行った"),rlS("chaba","happy","…直す。今度は、弱い風で")]},
  q2:{bg:"river_night",s:[rlN("チャバーが誰にも言わずに一日じゅう姿を消した。十回電話しても出なかった"),rlN("日が暮れると、ずぶぬれで帰ってきた。大きな魚を一匹ぶら下げて"),rlS("chaba","happy","…貯水池で釣った。マネージャーに")],
   good:"心配したんだよ。次は先に教えて。一言でいいから",goodR:[rlS("chaba","surprised","…心配"),rlS("chaba","flustered","…そんなふうに心配されたの、初めて。次は言う。一言。「海」か「貯水池」"),rlN("翌日の朝五時、チャバーからメッセージが来た。「走る」たった一言")],
   bad:"一日じゅう、どうして誰にも言わなかったの？",badR:[rlS("chaba","pout","…ごめん"),rlN("魚は静かに焼かれた。チャバーは一口も食べなかった。君は隣に座って、魚のお礼を言った"),rlS("chaba","flustered","…次は、先に言う。…魚、おいしい？")]},
  care:{bg:"night",s:[rlN("ジムのお金の心配で、三晩眠れずにいた。午前一時、チャバーが何も言わずに入ってきた"),rlN("彼女は机のそばの床に座り、古い扇風機を手に取って、静かに直し始めた"),rlS("chaba","happy","…話さなくていい。座ってるだけ"),rlN("ドライバーの音が、波のようにゆっくり響く。君は机でいつの間にか眠っていた"),rlN("朝起きると、肩に毛布がかかっていた。隣で古い扇風機がいちばん弱い風で回っている。紙が一枚。「…ちゃんと寝て」")]}},
 alicia:{q1:{bg:"camp",s:[rlN("アリシアの新しいVlogに、あくびをしている君が三秒映っていた。視聴者は二十万人"),rlN("いちばん上のコメントは「あくびの人、誰？」だった")],
   good:"次は上げる前に聞いてくれる？怒ってるんじゃなくて、先に知りたいだけなんだ",goodR:[rlS("alicia","flustered","…ごめんなさい。あなたが私の世界の人じゃないこと、忘れてました"),rlN("アリシアはすぐに動画を編集し直した。残ったのは、君の手とコーヒーカップだけ"),rlS("alicia","happy","これからは毎回、先に許可をもらいます。It's a rule.")],
   bad:"消してよ。話題になりたくないんだ",badR:[rlS("alicia","sad","…消しました"),rlN("アリシアは一日じゅう静かだった。夕方、君が映っている古い動画を一本ずつ消しているのが見えた"),rlN("君は隣に座って、全部消さなくていい、先に聞いてくれればいいと伝えた"),rlS("alicia","happy","…Deal. 先に聞きますね")]},
  q2:{bg:"backstage",s:[rlN("ジムの会議が長引いて、アリシアのコンサートに四曲ぶん遅れた"),rlN("四曲目は、君のために歌うと彼女が言っていた曲だった"),rlS("alicia","sad","…大丈夫です。大切な人が間に合わないの、慣れてますから")],
   good:"今、ここで歌ってくれる？",goodR:[rlS("alicia","surprised","…舞台裏で、ですか？"),rlN("片づけをするスタッフの真ん中で、彼女はその曲を小さく歌った。マイクも、照明もなしで"),rlS("alicia","happy","…このバージョンを聞いたのは一人だけ。ステージより、いい出来です")],
   bad:"本当に大事な会議だったんだ",badR:[rlS("alicia","sad","…知ってます"),rlN("その夜、彼女は返事をくれなかった。翌日、ダンスの練習場へ行って、まっすぐ謝った"),rlS("alicia","happy","…次は、間に合わないなら、ステージに上がる前に教えてください。その曲、最後に取っておきますから")]},
  care:{bg:"night",s:[rlN("午前三時まで帳簿をつけていた。コンサートから帰ったばかりのアリシアは、まだステージの化粧のままだった"),rlS("alicia","pout","…私には休めって言うのに、自分は休まないんですね。不公平です"),rlN("彼女はノートパソコンを閉じて、君の肩に毛布をかけ、小さな声で英語の子守唄を歌い始めた"),rlS("alicia","happy","母が、子どもの頃に歌ってくれた曲です。誰にも歌ったことがないんですよ"),rlN("君は歌が終わる前に眠ってしまった。それでも彼女は、最後まで歌った")]}}};
for(const c in RL_SCN){const S=RL_SCN[c];
  for(const k of ["q1","q2"]){const Q=S[k];RL_EV.push({id:`rl_${c}_${k}`,look:"casual",bg:Q.bg,pri:27,
    when:G=>rlOk(G,c)&&rlLov(G,c,k==="q1"?3:12)&&(k==="q1"||!!G.seen[`rl_${c}_q1`])&&rlGo(G),
    steps:[rlMk,...Q.s,{n:"nar",t:"何て言う？",choice:[{t:`"${Q.good}"`,fx:G=>add(G,c,"bond",3),then:Q.goodR},{t:`"${Q.bad}"`,fx:G=>add(G,c,"bond",1),then:Q.badR}]}]});}
  RL_EV.push({id:`rl_${c}_care`,look:"casual",bg:S.care.bg,pri:27,when:G=>rlOk(G,c)&&rlLov(G,c,8)&&rlGo(G),steps:[rlMk,...S.care.s,rlBond(c,3)]});}

/* four more date moments each (the trip dates) */
const RL_DATEP={
 baibua:[G=>[rlN("ホテルの隣のお粥屋は朝五時に開く。バイブアは卵を二つ入れたお粥を頼んで、一つを君に分けてくれた"),rlS("baibua","happy","卵一つじゃ、マネージャーさんには足りませんよ")],
  G=>[rlN("織物の市場。バイブアは布に触れただけで、何か月かけて織ったか言い当てた"),rlS("baibua","flustered","これは母に …これは、マネージャーさんに。断らないでくださいね")],
  G=>[rlN("大雨で、二人で雑貨屋の軒下に逃げ込んだ。バイブアは雨音に負けないように、北部の歌を小さく口ずさんだ"),rlS("baibua","happy","雨がうるさいから、マネージャーさんにしか聞こえませんよ")],
  G=>[rlN("バイブアと古いお寺を歩いた。通りかかるお寺すべてで手を合わせる彼女に、君もならった"),rlS("baibua","flustered","…どのお寺でも、同じお願いをしてるんです。何かは、言いません")]],
 tabtim:[G=>[rlN("道ばたのソムタム屋で、タプティムが自分でつきたいと言った。お店の人はテレビで彼女を覚えていて、つかせてくれた"),rlS("tabtim","happy","これは、あたしがついた一皿だよ。唐辛子二本。減らしといたからね！")],
  G=>[rlN("縁日にモーラムシンが来ていた。タプティムが君を舞台の前まで引っ張っていって、踊らせた"),rlS("tabtim","happy","踊れなくていいんだって！手を上げて、腰を振るだけ！")],
  G=>[rlN("タプティムが自転車の後ろに君を乗せて、田んぼに沈む夕日を見に行った"),rlS("tabtim","flustered","思ったより重いなあ、あはは …悪口じゃないよ")],
  G=>[rlN("夜遅くまでやっている焼き鳥屋。タプティムはお金を一バーツずつ数えて、自分で払った。君には払わせてくれなかった"),rlS("tabtim","happy","もう七位だからね、おごれるよ！あはは")]],
 chaba:[G=>[rlN("夜明け前の漁港。チャバーは漁師たちと、君が聞き取れないほど速い南部の言葉で話し、焼きイカを二本もらってきた"),rlS("chaba","happy","…ただ。お父さんを知ってる人")],
  G=>[rlN("チャバーに連れられて海辺の岩に座った。三十分、彼女は一言も話さなかった"),rlS("chaba","flustered","…これが、私のデート")],
  G=>[rlN("道ばたのロティ屋。チャバーは卵バナナのロティに練乳を二倍で頼んだ"),rlS("chaba","happy","…甘い。誰にも言わないで")],
  G=>[rlN("金曜の夜市は人が多くて、チャバーはずっと君の服の裾をつかんで歩いた"),rlS("chaba","flustered","…迷子が怖いんじゃない …ちょっとだけ怖い")]],
 alicia:[G=>[rlN("古いレコード店で、アリシアが八十年代のバンドのレコードを選び、一つのヘッドホンで一緒に聴いた"),rlS("alicia","happy","この曲、母が好きなんです。今は私も好き")],
  G=>[rlN("帽子とサングラスのアリシアと、フリーマーケットを歩いた。三人に気づかれて、彼女は全員と写真を撮ってあげた"),rlS("alicia","flustered","…すみません。デート、三回も中断しちゃいましたね")],
  G=>[rlN("ココナッツアイスの店で、アリシアは三種類頼んで、スプーン一杯ずつ味見させてくれた"),rlS("alicia","happy","どれがいちばんおいしいですか？すぐ答えて、考えちゃだめですよ")],
  G=>[rlN("夕暮れの浜辺で、アリシアがまだ作りかけの曲を口ずさんだ"),rlS("alicia","flustered","この曲、まだ名前がないんです …あなたの名前にしようかな。冗談です。冗談じゃないです")]]};

const RL_TALK=[
 {need:G=>typeof rgdL==="function"&&rgdL(G,"baibua")&&rlOk(G,"baibua"),sk:[["baibua","（小さな手織りの布を、マネージャーの椅子にそっと掛ける）"],["k","バイブア！どうしてわたしの椅子にはないんですか！"]]},
 {need:G=>typeof rgdL==="function"&&rgdL(G,"tabtim")&&rlOk(G,"tabtim"),sk:[["tabtim","マネージャーさん！ソムタムの大皿、取っといたよ"],["f","タプティム！ファーの分は！"],["tabtim","中皿だよ、あはは"]]},
 {need:G=>typeof rgdL==="function"&&rgdL(G,"chaba")&&rlOk(G,"chaba"),sk:[["chaba","…マネージャー"],["chaba","…なんでもない"],["m","チャバー先輩、呼びたいから呼んだだけなんですって～"]]},
 {need:G=>typeof rgdL==="function"&&rgdL(G,"alicia")&&rlOk(G,"alicia"),sk:[["alicia","（バンテージを巻きながら、小さくラブソングを口ずさむ）"],["r","…その曲、聞いたことない"],["alicia","まだ発表してません。誰にも言わないでくださいね"]]}];

(function(){if(typeof CHAT!=="undefined")for(const c in RL_CHATS){CHAT[c]=CHAT[c]||[];for(const x of RL_CHATS[c])if(!CHAT[c].some(y=>y.id===x.id)){if(!x.need)x.need=rlInC(c);CHAT[c].push(x);}}
  if(typeof EVENTS!=="undefined")for(const e of RL_EV)if(!EVENTS.some(x=>x.id===e.id))EVENTS.push(e);
  if(typeof RG_DATEP!=="undefined")for(const c in RL_DATEP)if(RG_DATEP[c]&&RG_DATEP[c].length<6)RG_DATEP[c].push(...RL_DATEP[c]);
  if(typeof CTALK_AFTER!=="undefined")CTALK_AFTER.push(...RL_TALK);})();

// ================= v1.91.523 more to say for the four champions: outings after the first five, couple outings, camp chatter, training replies =================
const RG_MORE={
 baibua:[
  ["kitchen","バイブアがハーブボールをひとつずつ包み、結び目を全部同じうさぎの耳にしていく","きつすぎると痛くて、ゆるすぎるとハーブが逃げるって、母が言うんです","ひとつ結んでみる","この子、耳が片方だけですね。かわいいので、わたしが自分で使います","寝転んで順番を待つ","どうぞ寝てください。熱かったら言ってくださいね、強がらずに"],
  ["camp_day","隣の家のめんどりがバイブアのグローブの上で座っている。五分も手を合わせて頼んでいる","すみません、めんどりさん。練習で使うんです…動いてくれません","とうもろこしで誘う","どいてくれました！…グローブの中に卵があります","ジムのグローブを借りる","じゃあ、ひよこがかえるまで貸してあげますね"],
  ["gym_night","バイブアはサンドバッグに一度謝ってから肘を打ちこんだ。壁にぶつかるほど揺れる","癖なんです。先に謝ると肘が重くなって。どうしてでしょう","謝らずに打ってみる","あっ、同じくらい重いです。じゃあ、今まで何を謝ってたんでしょう","かわいいから続けて","サンドバッグはかわいいと思ってませんよ"],
  ["night_north","バイブアは歩行者天国で店ごとにあいさつし、おまけで両手がいっぱいになった","何も買ってないのに、どうしてこんなに袋があるんでしょう","半分持つ","まだ重いですね。じゃあ、軽くなるまでここで食べていきましょう","通りじゅうに好かれてるね","こんなに小さいころからあいさつしてるんです。覚えててもらえるだけでうれしいです"],
  ["camp","バイブアがおばあさんの小さな機を広げた。桃色の糸がぴんと張っている","織り間違えてもほどかなくていいって、おばあちゃんが。続ければ模様になるからって","一段織ってみる","この段、はっきり斜めですね。次の段も、同じ向きに傾けて織ります","織り間違えたことある？","毎日汗を拭いてるあの布がそうです。全部間違いなんです"],
  ["kitchen","バイブアが青唐辛子のナムプリックを小皿に盛り、きゅうりを先に添えてくれた","辛くないですか？マネージャーの分は唐辛子を減らしました","ちょうどいい","そんなに真っ赤なのは「ちょうどいい」じゃありません。はい、きゅうり","次は減らさなくていいよ","勇気がありますね。その言葉、覚えておきます"],
  ["camp_night","バイブアが父親の古い試合帳を開く。頭より大きなグローブをはめた、六歳の写真があった","写真の下に「肘はいいが、恥ずかしがり屋」って。…十六年たっても、両方当たってます","「心は強い」と書き足す","父に写真を送りますね。きっと喜びます","大きなグローブがかわいい","拡大しないでください！恥ずかしいです"]],
 tabtim:[
  ["kitchen","タプティムが臼を二つ同時につく。右手と左手で味が違う","こっちがあたしの、そっちがマネージャーさんの。取り替えちゃだめだよ、死んじゃうから","タプティムの方を味見する","ちょっと！まず飲みこんで！顔の色が変わってるよ、あはは","どっちがおいしい？","一緒に食べる人がいる方に決まってるじゃん"],
  ["camp_day","タプティムが弟や妹に順番に電話をかけ、全員にご飯を食べたか聞いている","最後の子、うそついた！おなかの鳴る音が電話まで聞こえたよ！","その子にご飯を届けてもらう","写真が来た、二皿食べたって！ほんとにありがとね、マネージャーさん","タプティムは食べた？","…忘れてた、あはは。ほら、食べに行こう。一人では食べないんだから"],
  ["gym_night","タプティムがリングの床にチョークで七本の線を引き、首をかしげて眺めている","あたしの蹴りは適当だって言われるけど、一度も適当に蹴ったことないよ。どの蹴りにも線があるの","的になって立つ","四本目、ぴったり。つま先が鼻から手のひら一つ分。…息していいよ","線の数え方を教えて","一本目は逃げる線、四本目は蹴る線、七本目は笑ってやる線！"],
  ["fair","タプティムが輪投げで勝ちすぎて、店の人に休んでくれと頼まれた","茶トラの猫、また二匹！片方あたしに似てない？","おなかすいたときの顔だ","あははは、ほんとだ！じゃあこの子の名前は「はらぺこ」","こっちの方がかわいい","ちょっと！おわびに肉団子おごってよ、二本！"],
  ["camp","タプティムが母親の手紙を広げた。小さな絹の切れ端が入っている","母ちゃんが、この色の名前は「娘の赤」だって。今年染めたばかりで、売り物じゃないの","リングの上のタプティムみたいできれい","そんなこと言われたら、うるっとしそうだよ。…しそうなだけね","何に使うの？","試合のとき腰に巻くの。母ちゃんが配信で見られるように"],
  ["night","タプティムのバイクで寮の子たちにお菓子を届けに行く。歌声がエンジンより大きい","しっかりつかまって、マネージャーさん！次のカーブがちょうどサビだからね！","サビを一緒に歌う","通りじゅうの犬がほえてる、あはは！いい歌ってことだよ！","もう少しゆっくり","これでもゆっくりだよ。メーターが壊れてるだけ"],
  ["somtam_stall","タプティムがソムタムのスタンプカードを見せてくれた。九個たまって、残りはひとつ","十個目は一皿無料。この最後のひとつ、ずっと取っておいたんだ","今日使おう","おばちゃんが押してくれた！この一皿は半分こね。一人だけただで食べるのはなし","大事な日に取っておけば？","今日は大事じゃないっての？…冗談。チャンピオンになった日でもいいよ"]],
 chaba:[
  ["camp_day","チャバーがジムの古い扇風機を分解し、部品を布の上にきちんと並べている","…ネジが一本余った","つけてみる","回った。…このネジは取っておく。すねたとき用","場所を一緒に探す","そこだ。いい目してる"],
  ["night","チャバーが店先のぬいぐるみの棚を見つめている。店の明かりが消え始めるまで","…ほしいんじゃない。縫い目を見てる","それを買ってあげる","いい縫い目。…続きは部屋で見る","しっかりした縫い目だね","ん。ほら、本当に縫い目を見てたでしょ"],
  ["reservoir","チャバーがゆっくり縄を結んで見せ、一度引いて全部ほどいた","兄ちゃんに教わった。いい結び目は、使うとき固くて、終わればすぐほどける","まねして結ぶ","ひどい結び目。でも固い。…私にもほどけない","何が結べるの？","ハンモック、船、柵。…人は無理。試した"],
  ["kitchen","チャバーがカオヤムの野菜をお皿にぐるりと並べ、三秒で全部混ぜた","並べるのはマリの写真用。混ぜるのは食べる用","同じように混ぜる","おいしいでしょ。言わなくていい。顔に書いてある","模様がもったいない","模様は食べられない"],
  ["camp_rain","空が暗くなった。チャバーは窓を全部確かめ、理由も言わずあなたの隣に座った","…風が強い","風がやむまでここにいる","怖くない。…でも、いて","静かに音楽をかける","風よりちょっと大きい。…いい。それくらいで"],
  ["gym_night","シャドーの途中で、チャバーの動きが帆を引く形に変わり、また戻った","ムエタイも船も、腰の使い方は同じ。引いて","まねして引く","腕で引かない。…そう。風をつかんだ","見てるだけで楽しい","見るだけなら料金をとる。…氷水一杯"],
  ["camp_night","チャバーから「ひま？」と届いた。下りていくと、オバルチンを二つ前にして座っている","…作りすぎた","一緒に飲む","明日も作りすぎると思う。…先に言っておく","作りすぎ？それともわざと？","飲んで。質問が多い"]],
 alicia:[
  ["gym_night","アリシアが鏡の前で自分のグループの曲を踊り、四拍目ごとに右ストレートを入れている","振付の先生には、振りにないって言われるの。But it feels right. どう思う？","残そう、アリシアだけのものだよ","Okay. 次のコンサート、最前列は気をつけてね","少し一緒に踊る","Stop, stop! 腰だけ別の曲になってるよ、あはは"],
  ["market","アリシアは帽子とマスクで市場を歩いている。果物屋のおばさんが、すぐ名前で声をかけた","また変装がばれた。How?","歩き方がステージだから","Fair. じゃあ猫背にする？こんな感じ？","マンゴスチンの一番のお得意さんだからね","週に二回、一キロずつ。チャートよりこの市場で有名なの"],
  ["camp","アリシアがファンレターに手書きで返事を書いている。四十通目でもまだ止まらない","ミントはスタンプでいいって言うの。But they wrote it by hand, too.","折って封筒に入れる","曲がってる。…直さなくていいよ。誰かが手伝ってくれたって、伝わるから","手を休めて","五分だけ。そのあとこの手はサンドバッグを打つの。Busy hand."],
  ["rooftop","アリシアが寝転んで空を見ている。撮ろうとスマホを上げ、自分で下ろした","写真にすると、小さくなっちゃうものってあるよね","二人だけで見ておこう","Deal. 今夜は誰のタイムラインにも載らない","一枚くらい撮れば？","じゃあ、屋根に映ったあなたの影を。Nobody will know."],
  ["kitchen","アリシアが母親に電話して、日曜のパンケーキのレシピを聞いている。書いては消し、また書く","牛乳は「もういいと思うまで」だって。What does that even mean?","アリシアが笑うまで","もういい！…笑うのが遅かった。生地がゆるゆる","カップ半分","Thank you. やっと数字で話す人がいた"],
  ["camp_day","土曜クラスの子がグローブにサインを頼んだ。アリシアは書いたあと「ガードを上げて」と足した","何千人にもサインしてきたのに、この子のグローブだと手が震える。Weird, right?","大事なものだからだよ","うん。あの子がチャンピオンになったら、私のサインが入ってるってみんなに言うんだ","こっちにもサインして","どこに？…腕？Okay. 「シリチャイジムの所有物」って書くね"],
  ["cafe","カフェでSportygalの新曲が流れた。アリシアはテーブルの下に隠れそうなほど沈んでいく","あそこ、二十九テイクかかったの。Don't listen to the breathing.","すごくきれいだった","それが二十九テイク目。メイベルが朝三時まで付き合ってくれたの","生で歌ってみて","一フレーズだけ、小さくね。誰かに見られたら、ラジオの音だって言って"]],
};
/* as a couple, every other outing was the same single scene */
const RG_LOVE_MORE={
 baibua:[
  ["night_north","バイブアが肩掛けを一枚だけ出して、二人の肩にかけた","あまり大きくないので…少しくっついて歩かないと","必要以上にくっつく","わたしは構いませんよ。本当に幅が狭いので","バイブアだけにかける","だめです。わざわざ小さい方を持ってきたんですから"],
  ["camp_night","バイブアが髪を途中まで編んで、あなたに背を向けた","手伝ってもらえますか？後ろが見えなくて","ゆっくり編んであげる","すごくゆるいです…でも直しません。このまま練習に行きます","かんざしを挿してあげる","手、あったかいですね。冷たいかんざしまで温かくなりました"],
  ["doisuthep","バイブアが金色の菩提樹の葉に願い事を書き、手で隠した","見ちゃだめです…でも当ててくれたら、合ってるかどうか教えます","こっちの名前が書いてある","簡単すぎましたね。ちょっと大きく書きすぎました","全試合勝てますように","はずれです。もう一回。ヒントは、わたしの目の前にいます"],
  ["camp_rain","雨の日、バイブアがあなたの肩で眠り、北部の言葉でそっと寝言を言った","大好き…あっ！今、声に出てました？","はっきり聞こえた","じゃあ、もう一度言わなくていいですね。照れる力も残ってません","何も聞こえなかった","うそです。耳が真っ赤ですよ"]],
 tabtim:[
  ["river","タプティムに誘われて水辺に座った。あなたの手の近くに手を置いて、三回せき払いをする","マネージャーさん…この手、空いてるんだけど。言ってみただけ","手を重ねる","心臓がモーラムよりうるさい。先に笑わせて、あはは","空いてるなら皿洗いして","もう！一日かけて勇気を集めたのに！"],
  ["camp_night","隣に座っているのに、タプティムから音声が届いた。あなたの名前が入ったモーラムだった","ファーには絶対聞かせないで！あたしに会いたくなったとき用だから","着信音にする","ばか！本当に？…ちょっとかけてみて。あはは、恥ずかしい","三回聞く","三回目で穴に入りたくなったよ、マネージャーさん"],
  ["kitchen","タプティムがもち米を小さく丸め、たれをつけて、あなたの口元に差し出した","うちの方じゃ、食べさせるのは「好き」って意味なの。知ってた？","口を開ける","食べたね。返事はもらったから。返品はなし！","お返しに食べさせる","お返しされちゃった…かめないよ、照れて"],
  ["night","タプティムが街灯の下で立ち止まり、笑わずにあなたを見た","あたし、何でも笑ってごまかすでしょ。知ってるよね。…でもマネージャーさんのことは、ごまかしたくない","じゃあ、ごまかさないで","好きだよ。…ほら、一度も笑わずに言えた","笑ってもいいよ、本気なのはわかる","あははは…ぐすっ。あたしのこと、わかりすぎだよ"]],
 chaba:[
  ["reservoir","チャバーが背中合わせに寄りかかる。別々の方を向き、別々の岸を見ている","振り向かないで。…顔を見ると話しにくい","振り向かない。聞いてるよ","こうして一緒にいるのが、一番いい。…言ったから","こっそり振り向く","だめって言った！…赤い顔、見たでしょ"],
  ["camp_night","チャバーが貝がらの風鈴をくれた。お兄さんのと同じひもでつないである","部屋の前につるして。風が吹いたら、私があいさつしてる","今すぐつるす","鳴った。…今のは「こんにちは」","チャバーみたいにきれいな音","私の声はきれいじゃない。耳が壊れてる"],
  ["night","部屋に戻る別れ際、チャバーが服のすそをつかみ、十秒黙っていた","…まだ","じゃあもう一周歩こう","二周。…一周目は短すぎた","何がまだ？","まだ帰ってほしくない。全部言わないとだめなの"],
  ["camp_rain","雨の日、チャバーが猫柄の毛布を半分くれた。きつく巻かれて動けない","この結び目は嵐でもほどけない","このままがいい","ん。…じゃあ、ほどかない","息ができない","少しゆるめる。…少しだけ"]],
 alicia:[
  ["rooftop","アリシアがイヤホンを片方くれた。まだ歌詞のないデモ曲だ","ここだけ書けないの。思いつく言葉に、全部あなたがいるから","それをそのまま書こう","It will be so obvious. …いいよね。はっきりさせちゃおう","まず口ずさんで","こんな感じ…見ないで、音が外れた"],
  ["camp_night","コンサートから帰ったアリシアが、メイクも落とさず、自分の部屋より先にあなたのところへ来た","三千人が名前を叫んでくれたけど、一人の声が聞きたかったの","そっと名前を呼ぶ","Yeah. That one. …今夜一番大きく聞こえた","おかえり","ただいま。…アンコールよりいい言葉だね"],
  ["market","市場の真ん中で、アリシアが手をつないだ。スマホを向けられても離さない","撮らせておけばいいの。この手は秘密じゃないから","強く握り返す","Good answer. 明日ニュースになるなら、この角度でお願いね","怖くないの？","怖いよ。でも、離す方がもっと怖い"],
  ["kitchen","アリシアがひまわりを一本、水のグラスに挿してあなたの前に置いた","毎年、母が一本だけ買ってくれるの。今年は、あげる方になってみたかった","こっちを向いてる","Of course. 太陽の方を向くんだもん。…私もね","大事にするよ","毎朝水を替えてね。見に来るから。…毎朝"]],
};
for(const c in RG_MORE)RG_AGAIN[c].push(...RG_MORE[c].map(x=>hangScene(c,x,5)));
if(typeof TR_SAY!=="undefined")Object.assign(TR_SAY,{
 baibua:{rest:["お休みですね…じゃあ、みんなをマッサージしますね"],prep:["試合が近いですね。準備はできてます、声は小さいですけど"],tired:["大丈夫です…ちょっとだけ座らせてください"],again:["同じメニューですね。好きです、心が落ち着くので"],balanced:["全部を均等に、布を織るみたいですね"],punch:["パンチですね…先にサンドバッグに謝っておきます"],kick:["キックですね。ターサオの足は速くないと"],knee:["膝ですね…こんなに近いと照れます"],elbow:["肘！…あ、肘ですね。大好きです"],defense:["相手に先に来てもらって、それから謝ります"],cond:["走りますね。山の上まで行ってもいいですか"],heavy:["強めでも平気です。そんなにか弱くないですよ"],light:["軽めですね。とげは試合の日に取っておきます"]},
 tabtim:{rest:["休み？じゃあジムのみんなにソムタム作るね！"],prep:["試合が近い！距離はもう全部測ってあるよ"],tired:["くたくた…でも笑えるから、まだ平気！"],again:["同じやつ、何回やっても楽しい！"],balanced:["全部ちょっとずつ、長いテーブルのごちそうみたい！"],punch:["父ちゃんゆずりのコラートパンチ、あたしにもあるんだから！"],kick:["キック！これを待ってたの！"],knee:["膝。ぎゅっとつかまえるよ！"],elbow:["肘。きれいな顔に気をつけてね！"],defense:["防御。…相手がミスするまで笑わない"],cond:["走るよ！負けた人が焼き鳥おごりね！"],heavy:["強め？かかってこい！"],light:["軽めもいいね。今日は汗がにじむくらいで"]},
 chaba:{rest:["…休む。いいよ。猫も休む"],prep:["もうすぐ。準備できた"],tired:["平気。…水、一杯"],again:["また同じ。…いい"],balanced:["全部。ゆっくり"],punch:["パンチ。連打"],kick:["キック。風は左から"],knee:["膝。…しっかりつかまる。帆柱みたいに"],elbow:["肘。短く。終わり"],defense:["よけて、打つ"],cond:["走る。海沿いはなし。…冗談。いいよ"],heavy:["強め。…来て"],light:["軽め。力がよくつく"]},
 alicia:{rest:["Rest day. スマホには絶対触らない。…二時間は"],prep:["Fight week. 通知は全部切った"],tired:["I'm fine. …椅子もらっていい？"],again:["もう一回。ダンスの練習みたいね"],balanced:["バランス型。死角なし、写りの悪い角度もなし"],punch:["パンチね。My favorite track."],kick:["キックね。音楽かけてくれる？"],knee:["首相撲ね。このリングのリズムは私が決める"],elbow:["肘ね。私の顔のポスターに気をつけて"],defense:["防御ね。この顔、まだ表紙の撮影があるの。…冗談"],cond:["走るね。歌いながら二番までいける"],heavy:["強めね。Six hours? Easy."],light:["軽めね。声と力は本番の夜に取っておく"]},
});
CTALK_DAY.push(
 [["baibua","ごめんなさいね"],["k","誰に謝ってるの？"],["baibua","…サンドバッグです"]],
 [["baibua","肩が痛い人はこちらへどうぞ"],["f","ファー！"],["c","ワシが先だ！"]],
 [["baibua","カティ、ターサオはこう立つんですよ"],["k","わたしもこの立ち方です！"],["baibua","…正解です"]],
 [["m","タオルが全部、蓮の形になってる"],["baibua","時間があったので…"]],
 [["baibua","今日のわたし、声が大きくなりました？"],["r","同じです"],["baibua","…はい"]],
 [["tabtim","ご飯だよ！来ない人の分はあたしが食べる！"],["f","今行く！"]],
 [["tabtim","プロイ、何ラウンドか勝負しない？"],["p","パンチ？キック？"],["tabtim","笑うやつ！先にやめた方が負け"]],
 [["f","タプティム、唐辛子何本？"],["tabtim","十本！"],["f","ファーは十一本！"],["c","便所はひとつしかないぞ！"]],
 [["r","八十デシベルです"],["tabtim","ありがとう！あたし歌うまいでしょ！"]],
 [["tabtim","マネージャーさんが笑った！"],["k","どこどこ！"],["tabtim","もう消えた…"]],
 [["m","チャバー姉、おなかすいてますね"],["chaba","…なんでわかるの"]],
 [["k","ドアがきしまなくなった！"],["chaba","…油さした"]],
 [["f","今チャバー姉、にゃーって言った？"],["chaba","言ってない"]],
 [["chaba","雨が来る"],["r","予報は晴れです"],["chaba","…洗濯物、入れて"]],
 [["chaba","…"],["s","チャバー姉が笑ってる！"],["chaba","違う"]],
 [["alicia","One more round!"],["c","どういう意味だ"],["k","もう一ラウンドです！"]],
 [["alicia","私のグローブで動画撮ったの誰？"],["m","マリです…"],["alicia","…いい角度だった？"]],
 [["r","アリシア、今日は皿洗い当番ですよ"],["alicia","I know, I know."]],
 [["f","アリシア、何か歌って！"],["alicia","私、高いよ"],["f","ソーセージ二本"],["alicia","Deal."]],
 [["s","アリシア姉、踊って見せて！"],["alicia","先に百回蹴ってから"]]);

/* v1.91.525 result-card lines for the four champions */
Object.assign(BT_WIN,{baibua:["勝ちました…相手の方には三回も謝っておきました", "まだびっくりしてます。あのヒジ、勝手に出ちゃいました", "帰ったらみんなをマッサージしますね。今日はとってもご機嫌です"],
 tabtim:["最高に楽しい！ あたしの勝ちだよ！ ソムタムでお祝いだ！", "弟妹の学費ができた！ ハハハ、一発一発がお得だったよ", "一歩一歩、全部計算してたんだよ。内緒ね"],
 chaba:["勝った…うまい", "今日は、いい風", "マネージャー、頭下げて…何でもない。なでたかっただけ"],
 alicia:["Yes! 勝ったわ！ …台本なし、全部本物よ", "聞いた？ アイドルじゃなくて、選手として名前を呼んでくれたの", "ハグを一回…quick one! 誰も撮っちゃだめよ"]});
Object.assign(BT_LOSE,{baibua:["大丈夫です。蓮は沈んでも、また浮かんできますから", "お強い方でした…でも次は、先に謝りませんよ", "まだちゃんと立てます。心配しないでくださいね"],
 tabtim:["ハハハ、負けちゃった！ …まず笑って、考えるのはあとだよ", "転んだら起きる、食べたら練習。簡単でしょ", "次は絶対やり返すよ。名前を臼の横に書いといたから"],
 chaba:["負けた…波の方が高かった", "平気。船はまだ浮いてる", "…近くに座って。何も聞くな"],
 alicia:["Ugh… 負けたわ。でも、カメラからは逃げない", "アイドルなんてこんなものって言われるわね…次の試合で黙らせてみせる", "It's okay. アンコールは、まだステージを降りない人のためにあるの"]});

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
const RW_U=["メンおじさん","メーンおじさん","ムアンおじさん"];

/* ---------- 1) the top rope: on the road ---------- */
const RW_TRIP={
 w1:{need:G=>rwBt(G)>=1,bg:"temple_dusk",s:(G,D,h)=>[
  rwN(`その日の夕方、${D.name}で、お寺の隣のリングを見ているおじさんが、練習用にただでリングを貸してくれた。条件は一つだけ。赤い木の看板に書いてある`),
  rwN("「女子選手はロープをまたがないこと。いちばん下をくぐってください」"),
  ...(h("kati")?[rwS("kati","sad","…またこの看板。初めてお寺の縁日で試合したときも、くぐらされました")]:[]),
  rwP("チュアイおじさん","嫌ってるわけじゃないんだよ。この看板は父の代からあってね。色がはげるたびに塗り直してきただけで、なぜなのか、誰にも聞いたことがないんだ"),
  rwC("昔からの言い伝えだ。リングのお守りの力が落ちるのを怖がったんだな。もうやめたところもあれば、まだのところもある… うちのジムには、一度もなかった"),
  rwN("みんながマネージャーを振り返った",{choice:[
   {t:"最初にロープをくぐって上がる",fx:rwPick("w1","duck",rwMor(4)),then:[rwN("君が最初にくぐると、ジムのみんなも一人ずつ続いた。最後にくぐったクルー・デーンが、真ん中で引っかかった"),rwC("引っぱるな！ …引っかかったんじゃない。腰を休めとるだけだ"),rwN("四人がかりでクルー・デーンを引っぱり出した。チュアイおじさんは、柱につかまるほど笑った · ジム全員の士気 +4")]},
   {t:"リングの下に、ござを敷いて練習する",fx:rwPick("w1","ground",rwRep(.1)),then:[rwN("ジムのみんなは、リングの前の土の広場で練習した。近所の子どもたちが座っていっぱい見に来た。後ろの空っぽのリングは、誰も見ていなかった"),rwP("チュアイおじさん","…うーん、うちのリングが寂しそうだなあ"),rwN("ジムの名声 +0.1")]},
   {t:"「いつかこの看板がなくなったら、おじさんは嫌ですか」",fx:rwPick("w1","ask",rwB(["kati"],2)),then:[rwP("チュアイおじさん","…そんなこと、聞かれたのは初めてだ"),rwN("おじさんは長いこと看板を見つめ、布を取って埃を拭いた。答えはなかった")]}]}),
  rwN("リングの横で、三人のおじさんがプラスチックの椅子に座り、サトウキビジュースを飲んでいる。同じ柄で色違いのシャツ"),
  rwP(RW_U[0],"女のムエタイ？… 俺は四十年ムエタイを見てきた。断言する。つまらん"),
  rwP(RW_U[1],"俺も断言する"),
  rwP(RW_U[2],"俺はもう寝た"),
  ...(h("fah")?[rwS("fah","angry","誰がつまらないって！？おじさん、来なさいよ！今すぐファーのミット持って！"),rwN("三十秒後、ムアンおじさんはぱっちり目を覚まし、床に座っていた。手にはまだミットがはまっている")]
   :[rwN("一発目のミットの音が、ばしんと響いた。メンおじさんのサトウキビジュースがズボンにこぼれ、ムアンおじさんの目がぱっちり開いた")]),
  rwP(RW_U[2],"…明日の練習、何時からだ？")]},
 w2:{need:G=>rwDone(G,"w1")&&rwBt(G)>=3&&rwGap(G,3),bg:"fair",s:(G,D,h)=>[
  rwN(`リングの前、${D.name}の最前列に、大きな横断幕が広がっている。スプレーで「がんばれ シリチャーイ（男）ジム」と書いてある`),
  ...(h("mali")?[rwS("mali","surprised","シリ… チャーイ（男）～？マリ、聞いたことあるような気がしますけど、うちじゃないですよね")]:[rwC("シリチャーイ… どこのジムだ？")]),
  rwP(RW_U[0],"来たぞ！俺たちのシリチャーイジムだ！バスで九時間かけて来たんだ！"),
  rwN("あの日の三人のおじさんだ。シャツも同じ、プラスチックの椅子も同じ。家から担いできたのだ"),
  rwP(RW_U[1],"俺たち、賭けもしてるんだ。はずれたやつが麺をおごる。俺は断言する。今夜はおまえらのジムが負ける"),
  ...(h("rin")?[rwS("rin","happy","おじさん、今まで何回はずれましたか"),rwP(RW_U[2],"毎回だ"),rwS("rin","surprised","…的中率、ちょうど〇パーセント。とても価値のあるデータです。これからもずっと、うちが負けると予想してください")]
   :[rwP(RW_U[2],"毎回はずすから、俺は三か月、麺に困ってない")]),
  rwN("横断幕はまだ広がったまま。会場じゅうが振り向いて読み始めた",{choice:[
   {t:"つづりが違うと、おじさんに教える",fx:rwPick("w2","fix",rwMor(2)),then:[rwP(RW_U[0],"おっと！すぐ直す！"),rwN("メンおじさんは線で消して「スリチャイ」と書き直し、少し下がって満足げに眺めた。もう誰も教えられなかった · 士気 +2")]},
   {t:"「シリチャーイ」の横断幕と一緒に写真を撮る",fx:rwPick("w2","photo",rwRep(.1)),then:[rwN("その写真はあちこちに広まった。最初のコメントは「女子ムエタイの“男”ジム。わからないけど応援する」 · 名声 +0.1")]},
   {t:"どうしてこんな遠くまで来てくれたのか聞く",fx:rwPick("w2","why",rwMor(3)),then:[rwP(RW_U[2],"女房はもういない。子どもはバンコクで働いとる… あの日、おまえんとこの子が一発蹴ったろう。俺は一年ぶりに笑ったんだ"),rwN("メンおじさんとメーンおじさんは、聞こえないふりをして、同時に大きな音でサトウキビジュースを吸った · 士気 +3")]}]})]},
 w4:{need:G=>rwDone(G,"w2")&&rwBt(G)>=6&&rwGap(G,3),bg:"night",s:(G,D,h)=>[
  rwN(`舞台裏、${D.name}で、アロハシャツのプロモーターが特別試合のファイトマネーの封筒を差し出した。約束より半分も薄い`),
  rwP("ポーン社長","難しく考えないでよ、マネージャー。女子は全国どこでもこの相場だ。男のほうが試合は長い、痛い、客も多い"),
  ...(h("ploy")?[rwS("ploy","sad","その言葉、十七のときから聞いてるよ …一字一句、同じ")]:[rwC("その台詞は三十年聞いてきた。一字一句、同じだ")]),
  rwN("机の上に、チケットの帳簿が開いてある。今夜の分は昼のうちに売り切れ。観客が立ち上がって見たのは、シリチャイジムの試合だ",{choice:[
   {t:"帳簿の売り上げを指して、全額を求める",fx:rwPick("w4","book",G2=>{G2.cash+=12000;}),then:[
     ...(h("rin")?[rwS("rin","happy","今夜のチケットは、前回の二倍売れています。前回は女子の試合がありませんでした …割り算してお見せしましょうか")]:[rwN("君は前回のページをめくった。女子の試合がなかった回だ。売れたのは半分だけ")]),
     rwP("ポーン社長","…わかったわかった、全額だ。次は先に帳簿をしまっておくよ"),rwN("全額もらった · お金 +฿12,000")]},
   {t:"「じゃあ、お客さんに聞いてみる？」",fx:rwPick("w4","crowd",rwRep(.3)),then:[rwN("君が幕を開けると、ちょうど三人のおじさんが立っていた。いつから盗み聞きしていたのやら"),rwP(RW_U[0],"それなら、俺たちにも半分返せ！女の試合を見に来たんだから！"),rwP(RW_U[1],"金返せ！金返せ！"),rwN("何の話かも知らないまま、列の全員が叫び出した。ポーン社長は慌てて二つ目の封筒を出した · 名声 +0.3")]},
   {t:"その半分を受け取って、第一試合に出た女の子にあげる",fx:rwPick("w4","kid",rwAll(rwMor(5),rwB(["kati","ploy"],2))),then:[rwN("その子は、まだ客のいない第一試合に出て、もらったのは弁当一つだった。両手で封筒を受け取り、グローブが床につくほど深く礼をした"),rwP("第一試合の子","すね当てを買います！ …それから、半分はお母さんに"),rwN("ポーン社長は後ろに立って見ていた。何も言わなかった · ジム全員の士気 +5")]}]})]},
 w6:{need:G=>rwDone(G,"w4")&&rwBt(G)>=10&&rwGap(G,3),bg:"temple",s:(G,D,h)=>{const g=["kati","mali","ploy","rin","fah"].find(h)||null,L=g?G.F[g].name:"クルー・デーン";return [
  rwN("夜明け前、リングを見ているチュアイおじさんから電話が来た。あの日とは声が違う"),
  rwP("チュアイおじさん","マネージャーさん… うちの孫は八つでね。テレビであんたのジムを見て、試合をやりたいと言うんだ。昨日、リングに連れていった"),
  rwP("チュアイおじさん","あの子はもう看板が読めるんだ。「おじいちゃん、なんで私はくぐるの？」って聞かれた …答えられなかった"),
  rwN("帰り道、誰が言い出したわけでもなく、ジムの車はお寺の隣のリングへ曲がった。二つ結びの小さな女の子が看板の前に立ち、顔より大きなグローブを握りしめていた",{bg:"temple_dusk"}),
  rwP("カーオちゃん","お姉ちゃん、お姉ちゃんもくぐるの？"),
  rwN(`${L}がしゃがんで目の高さを合わせ、マネージャーを振り返った`,{choice:[
   {t:`${L}が、女の子の手を引いて、いちばん上のロープを越える`,fx:rwPick("w6","over",g?rwB([g],4):rwMor(4)),then:[
     ...(g==="kati"?[rwS("kati","sad","私も、こうやって手を引いてもらったことがあるの… その人は言ったよ。「ここでは、いつでもまたいでいい」って")]:[]),
     rwN(`${L}は片腕でいちばん上のロープを押し下げ、もう片方の腕でカーオちゃんを抱いて越えた。雷も落ちない。何の力も落ちない。聞こえるのは、子どもの笑い声だけ`)]},
   {t:"チュアイおじさんにドライバーを渡す",fx:rwPick("w6","screw",rwRep(.3)),then:[rwN("おじさんは長いことドライバーを握っていた。それから最初のねじを回した。四十年塗り重ねた看板が、どすんと地面に落ち、広場じゅうに埃が舞った"),rwP("チュアイおじさん","…思ってたより、軽かったなあ"),rwN("ジムの名声 +0.3")]}]}),
  rwN("カーオちゃんはリングの真ん中に立ち、生まれて初めてパンチを打って、すてんと尻もちをついた"),
  rwP("カーオちゃん","おじいちゃん！私、上にいるよ！"),
  rwN("チュアイおじさんはみんなに背を向けて、埃が目に入ったと言った。埃なんて、とっくに消えていたのに")];}}};
/* ---------- 1) the top rope: at home, one a month at most ---------- */
const RW_CAMP={
 w3:{need:G=>rwDone(G,"w2")&&rwBt(G)>=4&&rwGap(G,3),bg:"camp_day",s:(G,h)=>[
  rwN("日曜の朝、白髪の小さなおばあさんが、天びん棒でゆで卵を担いで、ジムの門の前で足を止めた。看板を長いこと見つめている"),
  rwP("ブンマーばあちゃん","チャイのやつのジムだろう… あいつは、まだいるかい"),
  rwC("…チャイじいさんは、何年も前に亡くなりました"),
  rwP("ブンマーばあちゃん","ああ、そうだと思ったよ。いい人は、急ぎたがるからねえ"),
  rwN("おばあさんは荷を下ろし、布の中から黄ばんだ古いムエタイのチケットを出した。裏に小さく「おまけ試合：ブンマー嬢 対 誰でも」と印刷してある"),
  ...(h("kati")?[rwS("kati","surprised","おばあちゃん… 試合してたんですか！")]:[rwN("ジムのみんながチケットを囲んだ")]),
  rwP("ブンマーばあちゃん","五十年前だ。三十一戦した。いちばん高いギャラは、アヒル一羽 …大きいやつだよ"),
  rwP("ブンマーばあちゃん","女のセコンドにつく人なんて、いなかった。ある晩、休憩のあいだに床にしゃがんでたらね、向かいのコーナーにいたチャイのやつが、自分の椅子を持ってきて私を座らせたんだ。お寺じゅうからやじられてたよ"),
  rwN("クルー・デーンは帽子を取り、何も言わなかった"),
  rwP("ブンマーばあちゃん","ほら、なんでみんな葬式みたいな顔してるんだい。ミットを持てるのは誰だい"),
  rwN("クルー・デーンが軽く受けるつもりでミットを持った。一発目で帽子が飛び、二発目でクルー・デーンは床に座り込んだ"),
  ...(h("fah")?[rwS("fah","surprised","おばあちゃあああん！！今すぐファーにその技教えて！！")]:[rwC("…アヒル一羽じゃ安すぎるよ、おばあちゃん")]),
  rwN("おばあさんは座って休みながら、卵をむいてみんなに配った",{choice:[
   {t:"「日曜日に、ジムに教えに来てもらえませんか」",fx:rwPick("w3","teach",G2=>{for(const f of roster(G2))f.exp=(f.exp||0)+8;}),then:[rwP("ブンマーばあちゃん","授業料は一日アヒル一羽 …冗談だよ。卵を買ってくれれば十分だ"),rwN("ジムのみんなは二週間、ゆで卵を食べ続けた · 全員の経験 +8")]},
   {t:"「リングで、まだやってみたいことはありますか」",fx:rwPick("w3","wish",rwMor(4)),then:[rwP("ブンマーばあちゃん","三十一戦、毎回いちばん下をくぐったからね… 上からは何が見えるのか、知りたい気もするよ"),rwP("ブンマーばあちゃん","でも膝がもう引退しちまった。いいんだよ。卵をお食べ"),rwN("ジムの誰も、その言葉を忘れなかった · 士気 +4")]}]}),
  rwP("ブンマーばあちゃん","そうだ、チャイのやつが言ってたよ。いつか、女の子全員に座る椅子があるジムを作るって"),
  rwN("おばあさんは練習場の椅子を一つずつ数え、また卵を担いで帰っていった。来たときより、背筋が伸びていた")]},
 w5:{need:G=>rwDone(G,"w3")&&rwGap(G,4),bg:"camp",s:(G,h)=>{const g=h("fah")?"fah":h("mali")?"mali":h("kati")?"kati":null;if(!g)return [rwN("クルー・デーンが練習表の横に新しい板を掛けた。「生理痛はワシに言え。言い訳は考えなくていい」。そして素早く逃げていった")];const n=G.F[g].name;return [
  rwN(`朝五時半。みんなランニングに出たのに、${n}だけが練習場の前で膝を抱えて座っていた。顔が青い`),
  rwC("どうした、足が痛いのか"),
  g==="fah"?rwS("fah","angry","なんでもない！ …ただ左足が、じゃなくて右足が、じゃなくて、靴ずれ！"):g==="mali"?rwS("mali","flustered","靴ずれなんです、先生～"):rwS("kati","flustered","く、靴ずれです、先生"),
  rwC("おまえ、草履だろう"),
  rwN(`${n}はうつむいた。クルー・デーンは彼女を見て、お腹を押さえる手を見て、それから耳が片方ずつ赤くなった`),
  rwC("…ああ"),
  rwN("クルー・デーンはバイクの鍵をつかんで、四十分姿を消した。コンビニの大きな袋を持って戻り、机の上にどさっと空けた。生理用ナプキンが十四種類"),
  rwC("どれを使うのかわからんから、全部買ってきた …これは「羽つき」と書いてある。選手が羽をつけて、どうするんだ"),
  g==="fah"?rwS("fah","flustered","先生！！声が大きい！！"):rwS(g,"flustered","先生！小さい声でお願いします！"),
  rwN("袋の底に、湯たんぽとチョコレートが一つ入っていた。クルー・デーンは、どうして入っていたのか知らないふりをした",{choice:[
   {t:"「これからは、痛いときはそのまま言えばいいよ。その日は軽い練習にしよう」",fx:rwPick("w5","tell",rwAll(rwB([g],4),rwMor(3))),then:[rwC("うむ、足首のねんざと同じだ。無理すれば壊れる。休めば治る。恥ずかしがることは何もない"),rwN("その日の午後、練習表の横に小さな板が掛かった。クルー・デーンの字で「腹が痛いときは言え。靴のせいにするな」 · 士気 +3")]},
   {t:"クルー・デーンと一緒に、十四種類を棚に並べる",fx:rwPick("w5","shelf",rwB(["kati","mali","rin","ploy","fah"],1)),then:[rwN("練習場の薬棚に、新しい段ができた。グローブみたいに大きさ順に並んでいる。もう誰も、こっそり誰かに聞かなくていい"),...(h("rin")?[rwS("rin","happy","補充の表を作っておきました …先生が買った夜用は、来年まで足ります")]:[])]}]}),
  rwC("昔、女がロープをまたいじゃいけなかったのは、これのせいなんだ …ワシは五十年ムエタイと生きてきて、おまえたちに痛くないかと聞いたのは、今日が初めてだ"),
  g==="fah"?rwS("fah","flustered","…ありがと、先生 …チョコはおいしかった。褒めてるんじゃないんだからね"):rwS(g,"happy","…ありがとうございます、先生")];}},
 w7:{need:G=>rwDone(G,"w3")&&(rwDone(G,"w6")||!!(G.region.final&&G.region.final.won))&&rwCt(G)>=3&&rwGap(G,3),bg:"letter",s:(G,h)=>[
  rwN("バンコクから、金色のレターヘッドの手紙が届いた。ラーチャプルック・スタジアム。七十年以上、女性を一度もリングに上げなかった、由緒ある会場だ"),
  rwN("「今年、ラーチャプルック・スタジアムは初の女子ムエタイ大会を開催します。賞金は一バーツに至るまで男子と同額。開幕を飾るジムとして、シリチャイジムをご招待いたします」",{bg:"camp_night"}),
  ...(h("kati")?[rwS("kati","surprised","同じ… 一バーツ残らず、ですか")]:[]),
  ...(h("ploy")?[rwS("ploy","happy","もう一回読んでよ、「同額」のとこ …もう一回だけ")]:[]),
  rwC("若い頃、ワシもあそこで試合をした。入口の札に「ご婦人はリングに触れないこと」とあってな、会場の名前より大きな字だった"),
  rwN("手紙の最後に、最初にリングへ上がる女性は誰か、と書いてある。部屋が静まり返った。そして、全員が同じ人を思い浮かべた"),
  rwN("日曜の午後。ブンマーばあちゃんは卵の荷を下ろし、最後まで聞いてから手を振った",{bg:"camp_day"}),
  rwP("ブンマーばあちゃん","ばか言うんじゃないよ。私は卵売りだ。上がるのは選手だろう"),
  rwN("卵をむく手が、少し震えた",{choice:[
   {t:"あの「おまけ試合」のチケットを、目の前に置く",fx:rwPick("w7","ticket",rwMor(3)),then:[rwP("ブンマーばあちゃん","…これには「誰でも」って書いてあるよ"),rwN("君は「おまけ」の字を線で消した。残ったのは「試合：ブンマー嬢」。おばあさんは長いこと見つめ、折りたたんで胸元にしまった"),rwP("ブンマーばあちゃん","…行ってもいいよ。でも、卵も売りに持っていくからね")]},
   {t:"「みんなの椅子はそろいました。残っているのは、おばあちゃんの分だけです」",fx:rwPick("w7","chair",rwMor(3)),then:[rwN("おばあさんは練習場の椅子の列を見上げた。一つに、チョークで「ブンマー」と書いてある"),rwP("ブンマーばあちゃん","…チャイのやつめ"),rwP("ブンマーばあちゃん","行くよ、行けばいいんだろう。でも、卵も売りに持っていくからね")]}]}),
  rwN("その夕方、三人のおじさんがチケットの予約の電話をくれた。この大会は絶対に失敗すると断言した、という。ジムのみんなは、心からほっとした")]},
 w8:{need:G=>rwDone(G,"w7")&&!!(G.region.final&&G.region.final.won)&&gameWeek(G)-(G.region.final.wonAbs||0)>=3&&rwGap(G,2),bg:"final",s:(G,h)=>{const W=rwSt(G).ch;return [
  rwN("ラーチャプルック・スタジアム。どの階も満員で、扉を開けて道から立ち見させるほどだった。「ご婦人はリングに触れないこと」の札は外されて、物置に入っている",{show:[]}),
  rwN("舞台裏。ブンマーばあちゃんは、自分の名前が書かれた椅子に座っていた。新しい腰巻き。両膝が震えている"),
  rwP("ブンマーばあちゃん","ロープが高いねえ… くぐるのでもいいよ。慣れてるから"),
  rwN("チャバーが黙って入ってきて、三段の木の階段を床に置いた。角はなめらかに磨いてあり、手すりもついている",{show:[{id:"chaba",l:"casual"}]}),
  rwS("chaba","flustered","…作った。卵買うとき、膝の高さ、測った …高くない"),
  rwS("tabtim","happy","あたしが試したよ、おばあちゃん！十回跳び乗っても壊れなかった！ …一回だけ壊れたけど、チャバーが直した"),
  rwS("baibua","happy","この肩掛け、私が織ったんです。二列、織り間違えましたけど、ほどきませんでした"),
  rwS("alicia","happy","カメラは全部、おばあさまを待っています。誰にも笑いかけなくていいんですよ。Just walk."),
  rwN("会場の明かりが消え、一つだけが残った。アナウンサーがゆっくりと名前を読み上げる",{show:[]}),
  rwP("アナウンサー","赤コーナー… 三十一戦、最高ギャラはアヒル一羽… ブンマー・シリチャイ！"),
  rwP("ブンマーばあちゃん","…誰が、ジムの名字を使わせたんだい"),
  rwC("チャイじいさんですよ。椅子を譲ったあの夜から、名簿に書いてありました。ワシも見つけたばかりで"),
  rwN("おばあさんは一段目を上がった。二段目、三段目。四地方の王者たちが、それぞれのコーナーからいちばん上のロープを押し下げる"),
  rwN("そして、おばあさんは越えた"),
  rwN("二秒間、何の音もしなかった。おばあさんはリングの真ん中に立ち、ぐるりと回って、すべての階を順に見上げた"),
  rwP("ブンマーばあちゃん","…ああ、上からは、お客さんの顔が見えるんだねえ"),
  rwN("歓声が、荷の中の卵が転がるほど響いた",{choice:[
   {t:"コーナーに、おばあさんの椅子を置く",fx:rwAll(rwMor(10),rwRep(1),rwB(["kati","mali","rin","ploy","fah","baibua","tabtim","chaba","alicia"],3)),then:[rwN("君は椅子をロープ越しに運び、赤コーナーに置いた。おばあさんは座って目を閉じた。五十年前のやじが、少しずつこの声に変わっていくのを聴いているみたいに")]},
   {t:"リングの横から、おばあさんに手を合わせる",fx:rwAll(rwMor(10),rwRep(1),rwB(["kati","mali","rin","ploy","fah","baibua","tabtim","chaba","alicia"],3)),then:[rwN("君が手を合わせると、隣の人も続いた。やがて誰が言うでもなく、会場じゅうが一斉に手を合わせた")]}]}),
  rwN("最前列で、三人のおじさんが新しい横断幕を広げた。今度は「シリチャイジム」。つづりは完璧だが、上下が逆さまだ"),
  rwP(RW_U[2],"俺は、おもしろいって断言してたんだ"),
  rwP(RW_U[0],"断言なんかしてない。おまえは寝てた！"),
  ...(h("kati")?[rwS("kati","happy","マネージャーさん… これからはどこでも、いつでもまたいでいいんですよね")]:[]),
  ...(!rwDone(G,"w6")?[]:[rwN(W.w6==="screw"?"チュアイおじさんからスマホに写真が届いた。あの赤い看板は、リングの前の植木鉢の台になっている。カーオちゃんが毎朝、水をやっているそうだ":"チュアイおじさんからスマホに写真が届いた。カーオちゃんが、自分でいちばん上のロープを越えている。脚が短いから、跳ばないといけない")]),
  rwN("いちばん上のロープ · 完結 · ジムの名声 +1 · ジム全員の士気 +10")];}}};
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
  rwN("四地方の王者が初めてそろって食卓についた夜。デーンおばさんが大鍋のカレーを置き、立ったまま褒め言葉を待っている"),
  rwS("baibua","happy","ラムカナート（すごくおいしいです）！"),
  rwIf("fah",[rwS("fah","surprised","ラム？ラム肉？カナートって、何のサイズ？")]),
  rwS("tabtim","happy","セープイーリー（めっちゃうまい）！"),rwS("chaba","happy","…いい試合"),rwS("alicia","happy","So good!"),
  rwN("デーンおばさんはお玉を持ったまま、一人ずつ顔を見た"),
  rwP("デーンおばさん","結局、おいしいの、おいしくないの"),
  rwIf("rin",[rwS("rin","happy","四つとも「おいしい」という意味です。対応表を作って、冷蔵庫に貼っておきました")]),
  rwN("その夜、冷蔵庫に紙が貼られた。「おいしい＝ラム / セープ / ローイ / So good」。その下に、ミミズの這ったような字で「おいしくない＝言うの禁止」",{choice:[
   {t:"もう一行「お腹すいた」を書き足す",fx:rwB(["baibua","tabtim","chaba","alicia"],2),then:[rwN("朝になると、その行は埋まっていた。カイヤーク / ヒウ / ヒウヘーン / Starving。どれが正しいのか誰も知らない。でも、全員ご飯にありつけた")]},
   {t:"四つの言葉ぜんぶで、デーンおばさんを褒める",fx:rwMor(3),then:[rwP("デーンおばさん","…もう一杯どうぞ"),rwN("それを見て全員がまねをした。カレーは六分で鍋から消えた · 士気 +3")]}]})]},
 {id:"rw_h_dip",bg:"kitchen",c:["baibua","tabtim"],s:[
  rwN("台所の机で、二つの石臼が向かい合っている。片方はバイブアの青唐辛子のナムプリック、もう片方はタプティムのジェーオボーン"),
  rwS("tabtim","happy","あたしのジェーオボーンは村で一番なんだよ！うちの村、三十軒あるんだから！"),
  rwS("baibua","happy","私のナムプリックは、コンテストに出たことないんです …誰も挑戦してこなかったので"),
  rwN("台所じゅうが静まった。バイブアは口を手で押さえた"),
  rwS("baibua","flustered","ご、ごめんなさい。口が勝手に"),
  rwS("tabtim","surprised","うわあ、バイブアが挑発した！鳥肌立った！ほら、審査員に食べてもらおう！"),
  rwC("審査員はワシだ。辛さでワシに勝てるやつはおらん"),
  rwN("クルー・デーンは大きく二すくい、同時に口に入れた。三秒後、片目だけから涙が流れた"),
  rwC("…おふくろを思い出した"),
  rwN("みんながマネージャーを見て待っている",{choice:[
   {t:"「青唐辛子のナムプリックのほうが香りがいい」",fx:rwB(["baibua"],3),then:[rwS("baibua","happy","勝ちました！ …じゃなくて、ありがとうございます"),rwS("tabtim","happy","負けた！でも明日リベンジ！唐辛子、もう一つかみ入れる！")]},
   {t:"「ジェーオボーンは、食べだしたら止まらない」",fx:rwB(["tabtim"],3),then:[rwS("tabtim","happy","三十軒、ばんざーい！！"),rwS("baibua","pout","…明日は、唐辛子を自分で焼きます")]},
   {t:"二つの臼を混ぜる",fx:rwB(["baibua","tabtim"],2),then:[rwN("ヒジと蹴りを同時にもらったような味になった。全員がおかわりし、デーンおばさんは売り物にするからとレシピを欲しがった。名前は「二人の王者ナムプリック」")]}]})]},
 {id:"rw_h_ghost",bg:"gym_night",c:["chaba"],g:["fah"],s:[
  rwN("夜中の二時。練習場から鎖を引きずる音がする。ずるっ… ずるっ… ファーが枕とほうきを持って、君の部屋をノックした"),
  rwS("fah","flustered","あんた！怖いんじゃないからね！あんたが怖がってないか、聞きに来ただけ！"),
  rwN("暗闇の中、長い髪で顔を隠した影がサンドバッグの下にしゃがんでいた。白い光があごを下から照らしている"),
  rwS("fah","surprised","きゃあああああああ！！"),
  rwS("chaba","surprised","…きゃあ"),
  rwN("影は懐中電灯をくわえ、手にスパナを持ち、サンドバッグの鎖を肩にかけていた"),
  rwS("chaba","flustered","…鎖、うるさい。眠れない。だから直しに来た"),
  rwS("fah","angry","朝に直しなさいよ！！電気もつけて！！"),
  rwS("chaba","pout","…電気つけたら、みんな起きる。悪いから"),
  rwN("ジムの全部の部屋に、一斉に明かりがついた",{choice:[
   {t:"チャバーが直し終わるまで、懐中電灯を持つ",fx:rwB(["chaba","fah"],2),then:[rwN("十分後、ファーは座って一つずつスパナを渡していた。ほうきはまだ離していない"),rwS("chaba","happy","…ファーの悲鳴、いい声。船の汽笛みたい"),rwS("fah","flustered","それ褒めてるの！？")]},
   {t:"おばけの名前はチャバー、好物はロティ、と発表する",fx:rwB(["chaba"],3),then:[rwN("朝になると、サンドバッグの下に誰かがバナナロティと線香を一本供えていた。チャバーはロティを平らげ、線香にも手を合わせた")]}]})]},
 {id:"rw_h_queue",bg:"dorm_room",c:["baibua","tabtim","alicia"],s:[
  rwN("朝六時。寮の洗面所の前に八人の長い列。中からは、もう二十五分もモーラムが聞こえている"),
  rwP("洗面所の声","おー、おっ、おおおー… これぞ茶トラ猫ぉ～"),
  rwS("alicia","pout","タプティム、七時から撮影があるんです。Please."),
  rwP("洗面所の声","もうすぐだよ！あと二番だけ！"),
  rwS("baibua","happy","大丈夫です、私、待てますから"),
  rwN("バイブアはにっこり笑った。でも左のヒジは扉に寄りかかっている。扉がみしみし鳴り始めた"),
  rwIf("rin",[rwS("rin","happy","平均は一人十一分です。タプティムを除くと、六分")]),
  rwN("全員の目がマネージャーに向いた。歯ブラシ八本と一緒に",{choice:[
   {t:"順番表を貼って、試合用の時計を置く",fx:rwMor(3),then:[rwN("それ以来、三分たつとゴングが鳴る。クルー・デーンが「ラウンド終了！」と叫べば、中の人はシャンプーがついたままでも出なければいけない · 士気 +3")]},
   {t:"タプティムに、裏の水道で歌ってもらう",fx:rwB(["tabtim"],3),then:[rwN("近所の人が毎朝聴きに来た。三日目には、二十バーツ札の花輪をかけてくれる人まで現れた"),rwS("tabtim","happy","マネージャーさん！水浴びしたらお金がもらえた！")]}]})]},
 {id:"rw_h_wai",bg:"river_dawn",c:["baibua","tabtim","chaba","alicia"],g:["kati"],s:[
  rwN("仏日の夜明け前。カティが四人の王者を練習リングに誘った。戦うためじゃない。ワイクルーを舞うためだ"),
  rwS("kati","happy","おじいちゃんが言ってました。舞を見れば、その人が誰を大切にしているかわかるって。だから、みんなのを見たくて"),
  rwN("古いスピーカーから笛の曲が半分流れて、止まってしまった"),
  rwS("alicia","happy","大丈夫です。旋律は覚えています。最初の先生が、毎朝聴かせてくれたので"),
  rwN("アリシアが笛の旋律をそっと口ずさみ、チャバーがリングの縁を叩いてチンの拍子を刻む。ゆっくり、静かに、波のように"),
  rwN("バイブアが先に舞った。手が蓮の花のようにゆっくり開く。タプティムは大きく踏み出し、床が震えるほど足を鳴らす。チャバーはほとんど動かない。なのに、みんな息を止めて見ていた。アリシアの礼は、誰よりも長かった"),
  rwS("tabtim","sad","…ここのお辞儀は、父ちゃんに教わったんだ。あの頃、あたしが蹴るのをまだ認めてくれなかったけど、礼の仕方は教えてくれた"),
  rwS("baibua","sad","私のも、お父さんです"),rwS("chaba","sad","…お兄ちゃん"),rwS("alicia","sad","私は… 最初の先生です"),
  rwS("kati","happy","私は… おじいちゃんです"),
  rwN("ちょうど最初の光が差し込んだ。五人がリングの真ん中に並んで立っている。観客は一人もいない。マネージャーのほかには",{choice:[
   {t:"一緒に手を合わせる",fx:rwAll(rwB(["baibua","tabtim","chaba","alicia","kati"],2),rwMor(4)),then:[rwN("五人が一斉に振り向いて手を合わせた。太陽が木の上に昇るまで、誰も口をきかなかった · 士気 +4")]},
   {t:"クルー・デーンも舞おうと誘う",fx:rwAll(rwB(["baibua","tabtim","chaba","alicia","kati"],2),rwMor(4)),then:[rwC("ワシはもう二十年舞っとらん…"),rwN("クルー・デーンは最後まですべての型を舞い切った。最後の礼のとき、顔はチャイじいさんの写真のほうを向いていた · 士気 +4")]}]})]},
 {id:"rw_h_idol",bg:"fair_fest",c:["tabtim","alicia","chaba"],s:[
  rwN("ジムの隣の縁日で、急にバンドが来られなくなった。お寺の委員がアリシアのところへ走ってきた。残り三十分"),
  rwS("alicia","flustered","スマホのカラオケしかありません。それにお客さんは、おじいさんとおばあさんばかりで…"),
  rwS("tabtim","happy","じゃあ、モーラム・アイドルでいこう！アリシアは甘いとこ、あたしは辛いとこ！"),
  rwS("alicia","surprised","楽器は誰がやるんですか"),
  rwN("みんながチャバーを見た。黙ってとうもろこしをかじっている"),
  rwS("chaba","surprised","…別に"),
  rwN("五分後、チャバーは完全な無表情で舞台の真ん中に立ち、シンバルを鳴らしていた。毎回、拍子ぴったりに",{show:[{id:"chaba",l:"casual"}]}),
  rwS("alicia","happy","好きよ、好きよ Baby～"),rwS("tabtim","happy","好きならご飯おごらんかい、おごらんなら帰れぇぇ！"),rwS("chaba","happy","…シャーン"),
  rwN("最前列のおばあさんが立ち上がって踊り出し、杖は床に放り出された。お堂の和尚さんは指で拍子を取っていたが、君が見ていることに気づいて慌ててやめた",{show:[],choice:[
   {t:"おばあさんと一緒に踊る",fx:rwAll(rwB(["tabtim","alicia","chaba"],2),rwRep(.2)),then:[rwN("その夜の動画の題は「シャーン」。再生数はSportygalの本当の曲を超えた。全国の人が、一言でチャバーを覚えた · 名声 +0.2")]},
   {t:"「シャーン」のところをアンコールする",fx:rwB(["chaba","tabtim","alicia"],3),then:[rwS("chaba","flustered","…シャーン"),rwN("会場は一秒静まり、どっと沸いた。チャバーの耳は、首の後ろまで赤くなった")]}]})]},
 {id:"rw_h_moms",bg:"camp",c:["baibua","tabtim","chaba","alicia"],s:[
  rwN("朝六時。四人の王者のスマホが一斉に鳴った。新しいグループの名前は「選手の母たち 🌹」。バラの写真に「おはよう、月曜日」と書いてある"),
  rwS("alicia","surprised","誰ですか、うちの母にお花の写真を教えたのは！"),
  rwS("tabtim","happy","うちの母ちゃん！一日八枚送ってきて、毎月五日までに通信量なくなるの！"),
  rwS("baibua","flustered","うちの母、みんなにマッサージ券を送っちゃいました…"),
  rwS("chaba","flustered","…お父さんも、入ってる"),
  rwN("お花の写真二十三枚の下に、チャバーの父からの返事が一つだけ。「はい」"),
  rwN("四人は昨夜のメッセージまでさかのぼって読んだ。笑い声がだんだん小さくなっていく"),
  rwP("タプティムの母","娘の試合のとき、テレビつけて見てる？あたしゃ一度も見られたことがないよ。いつもトイレに座ってる","tabtim_mom"),
  rwP("アリシアの母","私だけかと思っていました。音を消して、点数だけ見ています","alicia_mom"),
  rwP("バイブアの母","じゃあ次は、試合中に電話をつないでおきませんか。一人で座っていなくていいように","baibua_mom_soft"),
  rwP("チャバーの父","グッド","chaba_dad"),
  rwN("部屋の誰もが、しばらく何も言わなかった",{choice:[
   {t:"次の試合をジムで一緒に見ようと、全部の家を誘う",fx:rwAll(rwB(["baibua","tabtim","chaba","alicia"],3),rwMor(3)),then:[rwN("試合の夜、三人の母と一人の父が同じ列に座った。指の節が白くなるほど手を握り合って、トイレに行く人は一人もいなかった · 士気 +3")]},
   {t:"「お花の写真、送り返してあげなよ」",fx:rwB(["baibua","tabtim","chaba","alicia"],3),then:[rwN("チャバーはジムの前のプルメリアを撮って送った。写真の下に「会いたい」と打って。父は既読、返事なし。十分後、父のアイコンがそのプルメリアになっていた")]}]})]},
 /* her own road as a woman who fights: one that hurts a little, one that is just silly */
 {id:"rw_bb_spa",bg:"home_baibua",c:["baibua"],wk:5,s:[
  rwN("バイブアの母から、小さな声で電話が来た。スパの施術師が、お客に手を握られて離してもらえなかった。今月で二人目だという"),
  rwN("その休みの日、バイブアは車で家に帰り、施術師全員を蓮池のほとりに並ばせた。最年長のおばあさんは六十一歳だ"),
  rwS("baibua","happy","教えるのは一つだけです。世界でいちばん簡単な技"),
  rwS("baibua","angry","「離してください！」"),
  rwN("その声で、木の鳥が一斉に飛び立った。施術師たちは全員びくっとした。君も"),
  rwS("baibua","flustered","…これが一つ目の技です。だいたい、これで終わります。終わらなかったら、ヒジを使ってください"),
  rwP("カムばあちゃん","私は四十年、笑って謝ってきたんだよ。そんな言い方、していいのかい"),
  rwN("バイブアはすぐには答えなかった。受付の向こうに立つ母を見た"),
  rwP("バイブアの母","…いいんだよ。これからうちのスパは、敬意を払ってくれる人にだけ優しくする","baibua_mom_soft"),
  rwN("バイブアは唇をぎゅっと噛んだ",{choice:[
   {t:"最初に「離してください！」と叫ぶ",fx:rwB(["baibua"],4),then:[rwN("列の全員が続いて叫んだ。カムばあちゃんの声がいちばん大きく、それから座り込むほど笑った"),rwS("baibua","happy","マネージャーさんの発音、全然だめでした …でも、大きな声でしたね")]},
   {t:"黙ってバイブアの隣に立つ",fx:rwB(["baibua"],4),then:[rwS("baibua","sad","十五のとき、誰かがこの技を教えてくれてたらよかったのに… 今日は、私がその人になれましたね")]}]})]},
 {id:"rw_bb_nail",bg:"fair_fest",c:["baibua"],wk:9,s:[
  rwN("ポーイルアンの大祭。バイブアは、近所のおばさんに六時から爪の舞を頼まれて引き受け、お寺の委員に六時半からムエタイの演武を頼まれて引き受けた"),
  rwN("六時二十九分。正装の腰巻き姿で、彼女が君のところへ走ってきた。長さ十五センチの金の爪が、十本全部ついたまま"),
  rwS("baibua","flustered","マネージャーさん！グローブが入りません！"),
  rwN("君が三本はずしたところで、四本目は接着剤でびくともしない。アナウンサーはもう名前を呼んでいる",{choice:[
   {t:"「じゃあ、ヒジで」",fx:rwAll(rwB(["baibua"],3),rwRep(.1)),then:[rwN("バイブアは爪をつけたままリングに上がった。舞を一節、ミットにヒジを一発。ミットが裂けた。お寺じゅうが静まり、民謡の歌い手がその場で歌を作った"),rwP("民謡の歌い手","爪の舞の美しい娘はおしとやか～ ちょっかい出すならヒジにご用心～"),rwN("名声 +0.1")]},
   {t:"爪の上からグローブをはめる",fx:rwB(["baibua"],3),then:[rwN("一発目で、金の爪が七本、ハリネズミみたいにグローブから突き出した。子どもたちは大騒ぎ。「爪の天女」と写真を撮る列が、お寺の門まで続いた"),rwS("baibua","flustered","もう、同じ日に二つ引き受けたりしません…")]}]})]},
 {id:"rw_tt_girl",bg:"home_tabtim",c:["tabtim"],wk:5,s:[
  rwN("十二歳の女の子ケーオちゃんが、ピマーイから一人でバスに乗ってタプティムに会いに来た。グローブはレジ袋に入っている",{bg:"camp_day"}),
  rwP("ケーオちゃん","茶トラのお姉ちゃん… お母さんが、ムエタイをやめなさいって。腕が太くなって、もらい手がなくなるって"),
  rwN("タプティムは笑わなかった。彼女が笑わないところを見るのは、これで二度目だ"),
  rwS("tabtim","happy","行こう！お姉ちゃんが家まで送ってあげる。ちょうどあんたんちのご飯が食べたかったんだ"),
  rwN("ピマーイの家の前の庭。ケーオちゃんの母は腕を組んで立っていた。その腕も太い。一生、米を担いできたから"),
  rwS("tabtim","happy","お母さん、あたしの腕、娘さんより太いよ。ほら"),
  rwS("tabtim","sad","この腕で弟を法学部に行かせたし、この腕で母ちゃんに新しい屋根を買った …もらってくれる人を待ってなんかいないよ。あたしが自分で選ぶんだ"),
  rwN("ケーオちゃんの母は自分の腕を見て、それから娘を見た"),
  rwP("ケーオちゃんの母","私はただ、この子が痛い思いをするのが怖くて… どう言ったらいいかわからなくて、あんな言い方をしたの"),
  rwN("タプティムが君を振り返った。続きを言ってほしそうに",{choice:[
   {t:"「ジムには医者も先生もいて、休む決まりも全部あります。見に来てください」",fx:rwAll(rwB(["tabtim"],4),rwRep(.1)),then:[rwN("翌週、ケーオちゃんの母は本当にリングの横に座っていた。もち米を持って。みんなの分まで · 名声 +0.1")]},
   {t:"「お母さんも、娘さんのミットを持ってみませんか」",fx:rwB(["tabtim"],4),then:[rwN("母がミットを持ち、娘がばしんと蹴った。母は一歩下がり、目を丸くした"),rwP("ケーオちゃんの母","…もう一回。今のは、身構えてなかったから")]}]}),
  rwN("帰り道、タプティムはバス停三つ分、黙っていた"),
  rwS("tabtim","flustered","あの言葉… うちの母ちゃんも言ってたんだ。今日やっと、言い返せたよ")]},
 {id:"rw_tt_truck",bg:"camp",c:["tabtim"],wk:9,s:[
  rwN("朝五時。大きな宣伝カーがジムの前に止まり、十二個のスピーカーが一斉に鳴った"),
  rwP("宣伝カー","ハローテス、ハロー… タプティムさんへの伝言です。お母さんの茶トラちゃん、ご飯食べた？厚着しなさいよ。昨日、お母さん嫌な夢を見たんだよ"),
  rwN("村じゅうの家に、一軒ずつ明かりがついた。犬が次々に遠吠えする"),
  rwS("tabtim","flustered","母ちゃん！！電話すればいいでしょ！！"),
  rwP("宣伝カー","電話したのに出なかったじゃない。だからブーム兄さんに頼んだの。三曲分、払ったからね。あと二曲… それじゃ、ノリノリで！"),
  rwN("二曲目が流れた。デーンおばさんが寝間着のまま出てきて、何も聞かずに踊り出した",{choice:[
   {t:"三曲全部、流してもらう",fx:rwAll(rwB(["tabtim"],3),rwMor(4)),then:[rwN("その朝は誰も走らずにすんだ。六時前に、ジムじゅうが汗だくになったからだ。クルー・デーンは「有酸素運動」と記録した · 士気 +4")]},
   {t:"マイクを借りて、スピーカーでお母さんに返事をする",fx:rwB(["tabtim"],4),then:[rwN("君がマイクを渡すと、タプティムの声は三つ先の村まで響いた"),rwS("tabtim","happy","食べたよ、母ちゃん！元気だよ！あたしも会いたいよ！"),rwN("ブーム兄さんはその声を録音して、お母さんに届けた。お母さんは毎朝、歌の代わりにそれを聴いている")]}]})]},
 {id:"rw_cb_nora",bg:"pier_south",c:["chaba"],wk:5,s:[
  rwN("チャバーに連れられて、一日だけ南へ帰った。運河のほとりの古い木造のノーラー小屋に着くまで、どこへ行くのか教えてくれなかった"),
  rwP("ノーラーのペン先生","来たかい、イアットさんの孫 …立ち姿が、おばあさんにそっくりだ"),
  rwN("チャバーが固まった。ただ立っていただけだ。膝を軽く曲げ、背を反らし、手を立てて。リングでの構えと、同じ立ち方"),
  rwP("ノーラーのペン先生","おばあさんはノーラーを舞っていたんだ。あの頃、女は座長になれないと言われていた。それでもおばあさんは座長として舞った。男の一座より客が多かったよ"),
  rwS("chaba","surprised","…誰も、教えてくれなかった"),
  rwP("ノーラーのペン先生","おまえは口下手だと、お父さんが言っていた。イアットさんも口下手だった。だから、舞ったんだ"),
  rwN("先生は、ノーラーの爪と古いビーズの羽飾りを膝に置いた。チャバーはビーズに一粒ずつ触れていく"),
  rwS("chaba","sad","…変なのは、私だけだと思ってた"),
  rwN("太鼓と銅鑼が鳴り始める",{choice:[
   {t:"立って行っておいで、とうなずく",fx:rwB(["chaba"],5),then:[rwN("チャバーは三分間舞った。先生のように美しくはない。でも、小屋の誰も目を離さなかった。誰とも戦わずに体を動かす彼女を見るのは、これが初めてだ"),rwS("chaba","happy","…今、いっぱいしゃべった。見えた？")]},
   {t:"イアットさんはどんな人だったのか、先生に聞く",fx:rwB(["chaba"],4),then:[rwP("ノーラーのペン先生","恥ずかしがりで、頑固で、通りかかる猫はみんな抱っこする人だったよ"),rwN("門を入ったときからチャバーが抱いている猫が、にゃあと一声鳴いた"),rwS("chaba","flustered","…証拠じゃない")]}]}),
  rwN("ノーラーの爪の片方が、一緒にジムへ帰ってきた。チャバーはグローブの隣に掛けている")]},
 {id:"rw_cb_fish",bg:"market_morning",c:["chaba"],wk:9,s:[
  rwN("市場の魚屋さんが急にお腹を壊して、チャバーに三十分だけ店番を頼んだ。ちょうど君が通りかかった"),
  rwN("チャバーは店の奥に立ち、魚をさばく包丁を持ったまま、通るお客を一人ずつじっと見つめている"),
  rwS("chaba","happy","…魚"),
  rwN("一人のおじさんが足を止め、ゆっくりと両手を上げた"),
  rwP("おじさん","か、買います、買いますから"),
  rwS("chaba","happy","…新鮮"),
  rwP("おじさん","二キロください！"),
  rwN("二十分後、魚は売り切れた。「こわいお姉さん」の店は何時からかと、列ができている。チャバーは君を振り返った。とても困った顔で",{choice:[
   {t:"売るときの笑い方を教える",fx:rwB(["chaba"],3),then:[rwN("チャバーが笑ってみた。お客が一斉に一歩下がり、それから全員もう一キロずつ買った")]},
   {t:"「このままでいいよ」",fx:rwB(["chaba"],4),then:[rwS("chaba","flustered","…四十匹売れた。しゃべったの、九つ"),rwN("戻ってきた魚屋さんは空っぽの台を見て涙ぐみ、チャバーにするめを一袋と、正社員の席をくれた")]}]})]},
 {id:"rw_al_real",bg:"local",c:["alicia"],wk:5,s:[
  rwN("アリシアの最新の試合の動画。いちばん「いいね」の多いコメントには「英語まじりの歌手に、本物のムエタイがわかるわけない」と書いてある"),
  rwS("alicia","happy","怒ってはいないんです。ただ… 六回も読んじゃって"),
  rwN("翌日、ロッブリーの老師範が、大会の開幕でワイクルーを舞ってほしいと彼女を招いた。会場の人たちは、彼女が間違えるところを撮ろうとスマホを構えている"),
  rwN("アリシアはイヤリングを外し、髪を束ね、スマホを君に預けると、裸足でリングに上がった"),
  rwN("舞ったのは、動画で人気の型ではない。ロッブリーに伝わる古い型だ。とてもゆっくりと。十五のとき、まだ誰も彼女の名を知らなかった頃に習った型"),
  rwN("スマホが一台ずつ、静かに下りていった"),
  rwP("老師範","その型は、わしの師匠と一緒に死んだと思っとった… 誰に教わった"),
  rwS("alicia","sad","最初の先生です。きれいな顔はパンチの助けにはならないって …だから、毎朝この型を舞ってきました。忘れるのが怖くて"),
  rwN("老師範は自分のモンコンを外し、両手で彼女に差し出した",{choice:[
   {t:"彼女の手が震えるあいだ、一緒に持ってあげる",fx:rwB(["alicia"],5),then:[rwS("alicia","sad","I'm okay. …いいえ、全然大丈夫じゃないです。でも、とてもうれしい")]},
   {t:"写真を撮っておく。でも投稿はしない",fx:rwB(["alicia"],5),then:[rwS("alicia","happy","投稿しないでくれて、ありがとうございます …本物には「いいね」がなくてもいいですよね")]}]}),
  rwN("その夜、彼女はあのコメントに短く返事をした。「会場に見に来てください。誰でも歓迎です」。「いいね」は、もとのコメントの三倍ついた")]},
 {id:"rw_al_moo",bg:"night",c:["alicia"],wk:9,s:[
  rwN("アリシアが普通の人みたいに焼き鍋を食べたいと言い出した。帽子にサングラス、マスクにスカーフ。その格好で、熱い鍋の前に座っている"),
  rwS("alicia","happy","これなら、絶対に誰も気づきません"),
  rwN("店じゅうが見ている。夜の九時にサングラスをかけているのは、彼女だけだからだ"),
  rwP("隣の席のおばさん","あんた、アリシアにそっくりだねえ"),
  rwS("alicia","flustered","ち、違います！よく言われるんです。私の名前は… ソムインです"),
  rwN("煙でサングラスが曇って、何も見えない。彼女は炭をつまみ上げて、たれにつけようとした",{choice:[
   {t:"箸をつかんで止める",fx:rwB(["alicia"],3),then:[rwS("alicia","surprised","Oh! …これ、レバーじゃないんですか"),rwN("彼女は全部脱いだ。暑さで顔は真っ赤、汗もにじんでいる。それから七皿食べた。隣のおばさんがこっそり紙を差し出し、彼女は「ソムイン」とサインした")]},
   {t:"「ソムインさん、レバーは右ですよ」",fx:rwB(["alicia"],4),then:[rwN("アリシアは笑いすぎて、サングラスをスープに落とした。店じゅうが同時に気づいた。でも、誰もスマホを上げなかった。店主がただ、肉をもう一皿運んできた"),rwP("店主","ソムインさんにサービスです。たくさん食べて、明日試合でしょう"),rwS("alicia","happy","…私、この国が大好きです")]}]}),
  rwN("それ以来、君のスマホの中で、彼女の名前は「ソムイン 🥓」になっている")]}];
for(const e of RW_EV){const x={id:e.id,look:"casual",bg:e.bg,pri:26,
  when:G=>rwIn(G,...e.c)&&(e.g||[]).every(id=>rwH(G,id))&&e.c.every(c=>rwWk(G,c)>=(e.wk||2))&&(!e.wk||(G.F[e.c[0]].bond||0)>=(e.wk>=9?45:35))&&rgdGap(G),steps:[rwMk,...e.s]};
  if(!EVENTS.some(y=>y.id===x.id))EVENTS.push(x);}

/* ---------- 3) seven more chats each ---------- */
const RW_CHATS={
 baibua:[
  ["rwb_nick",["配達の人に、もう二週間も「バイブアップちゃん（ヘチマの葉）」って呼ばれてるんです",["どうして言わないの",1,"初日から言おうと思ってたんです。でも、すごくうれしそうに笑うので"],["ヘチマもかわいいよ",2,"…マネージャーさんまで呼んだらだめですよ！"],["けっこう近いし",0,"近くないです。ヘチマはカレーの具です"]],["今日は勇気を出して言ったんです。そしたら「はい、バイブアップちゃん」って",["明日はこっちが受け取るよ",2,"怒っちゃだめですよ …ちょっとだけなら、いいです"],["もう降参しなよ",1,"もう、バイブアップって受け取りのサインしちゃいました。うう"],["「バイブア」宛ての荷物を送って、見せてみたら", 1, "試しました。書き間違いですねって、直してくれました"]]],
  ["rwb_heels",["スパのパーティーで、母にハイヒールを履かされました。三歩歩いたら、勝手にガードを上げてました",["なんでガードを？",1,"倒れそうだったので。体が、足を蹴られたと思ったみたいです"],["スニーカーを履けばいいのに",2,"…履いてもいいんですか。考えたこともなかったです"],["似合ってるよ",1,"きれいですけど、蹴られるより痛いです"]],["もう脱いで手に持ってます。蓮池のそばを裸足で歩いてます。すごく気持ちいい",["お母さん、何か言った？",1,"母は私を見て、それから自分のも脱ぎました"],["それが本当のバイブアだよ",2,"…はい。足がひんやりして、いいです"],["砂利に気をつけて", 0, "もう踏みました。いたっ"]]],
  ["rwb_first",["マネージャーさん、知ってますか。私の初めての試合、相手が来なかったんです",["それでどうしたの",1,"審判さんが私の手を上げて、私は泣きました。お父さんが長いことなぐさめてくれて"],["不戦勝も勝ちだよ",0,"三か月も練習したんですよ。打てたのは空気だけでした"],["がっかりしただろうね",2,"…はい。あの頃は、試合してくれる女の子がなかなかいなくて。県じゅうで、私とその子の二人だけでした"]],["今は、父のジムに女の子が七人も入ってるんです。あのチケット、額に入れて見せてます",["その子たちには、もう相手がいるね",2,"はい。もう誰も、空気と戦わなくていいんです"],["泣いたことも話してあげてね",1,"話しません！もうブア先生なんですから"],["それで、来なかったあの子は？", 1, "今年になって知ったんです。その子も家で泣いてたって。お父さんが行かせてくれなかったそうで"]]],
  ["rwb_horse",["マネージャーさん、私が馬が怖いこと、タプティム先輩に知られちゃいました。今日、ゴムの馬の頭をかぶって練習に来たんです",["それで、どうしたの",1,"ヒジを一発、入れちゃいました。わざとじゃないです"],["馬の頭、没収してくるよ",2,"ありがとうございます …冷蔵庫に入ってます。なぜかは知りません"],["あはは",0,"笑いごとじゃないです！"]],["馬の頭、片方へ曲がっちゃいました。タプティム先輩が、謝りに持ってきたんです。もち米と一緒に",["もう怒ってない？",1,"もち米の時点で、もう怒ってません"],["曲がった馬のほうが、もっと怖い？",2,"…三倍怖いです。こっちを見てます"],["バイブアに、本物の馬を一頭飼ってあげようか", 0, "…マネージャーさんとは、二日間口をききません"]]],
  ["rwb_scar",["スパのお客さんに、眉の傷のことを言われたんです。きれいな顔なのにもったいないって",["何て返したの？",1,"「もったいなくないです。その試合、勝ちましたから」って言いました"],["その傷、好きだよ",2,"…マネージャーさんがそう言うから、顔を洗ってこないと。熱いです"],["クリーム塗ったら",0,"…はい"]],["お客さん、黙っちゃって。帰る前に聞かれたんです。あなたのジムは四十歳でも入れますかって",["入れるよ",2,"私もそう答えました！もう来てます。蹴りがすごく重くて、誰に怒ってるのか心配なくらい"],["スパのお客さん、残るかな",1,"残りますよ。練習が終わるとマッサージに来てくれて、母が大喜びです"],["誰かを蹴ってきたのかな", 1, "怖くて聞けません。でも、サンドバッグはもう怖がってます"]]],
  ["rwb_lie",["マネージャーさん、私、生まれて初めて嘘をつきました",["どんな嘘？",1,"ファー先輩に新しいズボンが似合うか聞かれて、似合うって言っちゃいました"],["信じられないな",1,"私も信じられません。口が勝手に"],["大ごと？",0,"大ごとです。蛍光の緑なんです"]],["そしたらファー先輩が、私にも一本買ってくれました。おそろいです",["もう履くしかないね",2,"今、履いてます …道を渡ると、車が全部止まってくれます"],["これが嘘の報いだよ",1,"はい。一生、もう嘘はつきません"],["写真が見たいな", 1, "だめです！ …送りました。拡大しないでください"]]],
  ["rwb_rest",["今日は一日中、笑わないで過ごしてみました。試しに",["どうだった？",1,"ほっぺが楽です"],["誰かに何か言われた？",1,"クルー・デーンに、歯が痛いのかって聞かれました"],["気づいてたよ",2,"…気づいてたんですか"]],["でも、マネージャーさんが通ったら、勝手に笑っちゃいました。わざとじゃないです。これって失敗ですか",["全然失敗じゃないよ",2,"じゃあ、笑いかけたい人のために取っておきます"],["明日また最初から数えよう",1,"はい …でも、通りかからないでくださいね"],["ずっと笑ってるのもいいと思うよ", 0, "…はい。でも、ほっぺにもお休みをください"]]]],
 tabtim:[
  ["rwt_lotto",["マネージャーさん！にわとりの着ぐるみ着てる夢見たよ！母ちゃんが、絶対これは宝くじの番号だって！",["何番？",1,"母ちゃんは二、ばあちゃんは七、父ちゃんは「寝ろ」"],["なんでにわとりなの",1,"あたしも自分に聞いてるとこ。しかも鳴いてたよ。いい声だった"],["宝くじはいいから、練習しな",1,"うわあ、父ちゃんと同じこと言う"]],["結局、誰も当たらなかった。でも母ちゃん、宝くじのお金で焼き鳥を買ったの。家じゅうお腹いっぱい",["じゃあ、当たりだったんだね",2,"当たり！大当たりだよ、あはははは"],["夢によく出てくるの？",2,"…何聞いてんの、もう！走ってくる！"],["こっちの分の鶏は？", 1, "骨なら残ってるよ、あはは …冗談。もも一本、棚に入ってる"]]],
  ["rwt_brother",["弟が弁護士事務所の研修に受かったよ！！",["すごいね。学校に行かせた君もすごい",2,"…そんなこと言われたら、泣いちゃうじゃん"],["おめでとう",1,"ありがと！村じゅうで爆竹鳴らしたら、犬がみんな逃げた"],["ごちそうしてよ",0,"あはは、おいでおいで。カップ麺一個ね"]],["弟が電話で言ってた。弁護士になったら、最初の仕事は子どもの選手の契約をやるって。お金は取らないで。自分は姉ちゃんの拳で育ったからって",["君の拳は、もうリングより遠くまで届いてるよ",2,"…あたし、蹴りがメインなんだけどね。でも、じーんときた"],["弟さん、いい子だね",1,"うん。かっこいいとこは、あたしに似たんだ"],["弟さんに、ジムの弁護士を頼めるかな", 1, "いいよ！でもギャラは、あたしのソムタムね"]]],
  ["rwt_diet",["計量まであと二キロ落とさなきゃいけないのに、デーンおばさんがあたしの窓の下で鶏を揚げてる",["窓を閉めて",1,"閉めた。匂いがコンセントの穴から来る"],["デーンおばさんに、鍋を移してもらうよう頼んでくる",2,"マネージャーさんはあたしのヒーロー！"],["食べちゃいなよ",0,"あたしの心を試さないで！"]],["計量、通ったよ！百グラムだけ多かったけど、息を吐いたらぴったりになった",["そんなのありなの",1,"ありだよ。審判も拍手してた"],["次は三週間前から計画して落とそうね",2,"…うん。急に落とすのがよくないのは、わかってる。うちのジムの子が、前に倒れたことあるから"],["もう食べていいね", 1, "食べてる！デーンおばさんが鍋を戻してくれた！"]]],
  ["rwt_loud",["村長さんに注意された。あたしの笑い声、村の外まで聞こえてるって",["本当に？",1,"ほんとだよ！地図まで持ってきたもん。丸が精米所まで届いてた"],["君の笑い声、好きだよ",2,"…注意されてるときに、甘いこと言わないでよ"],["もうちょっと小さくてもいいかも",0,"我慢してみた。そしたら鼻から出た"]],["今度は精米所の人から電話。昨日はなんで静かだったのかって。あたしの声を、終業の合図にしてたんだって",["そのまま笑ってて",2,"あははははは！ …みんな、五時だよ！"],["精米所からお金もらいなよ",1,"さすが、商売上手！"],["歌みたいに笑ってみて", 1, "あは、はー、あは、はー～ …また村長さんから電話だ"]]],
  ["rwt_nil",["ニン兄ちゃんからメッセージ来た。「飯食ったか」って",["それの何が変なの",1,"マネージャーさん！ニン兄ちゃんにご飯のこと聞かれるなんて、十六年ぶりだよ！"],["返事した？",1,"一時間ずっと見つめてる。送る相手、間違えたんじゃないかって"],["よかったじゃない",2,"…うん。よすぎて、怖い"]],["「食べたよ。兄ちゃんは？」って返したら、炒飯の写真が来た。目玉焼き、焦げてた",["ジムに食べにおいでって誘ったら",2,"…「暇なときにな」だって。知ってる？ニン兄ちゃんのそれは、絶対来るって意味"],["家族みんな、卵を焦がすんだね",1,"あはは、血筋だよ！"],["会いたいのって、そのまま聞きなよ", 1, "だめ！兄ちゃん、電源切って逃げちゃう！"]]],
  ["rwt_ribbon",["村の子たちが、クラス全員オレンジの布を腕に巻いて学校に行ったの。先生に、何の抗議だって聞かれたって",["何の抗議？",1,"抗議じゃないよ！茶トラ猫のプラチアットなんだって！"],["もうアイドルだね",2,"…あたしも父ちゃんの布、ああやって巻いてたんだ。物干しからこっそり取って"],["先生は怒った？",1,"先生も一枚くださいって"]],["男の子も三人巻いてたよ。女の人みたいに上手に蹴りたいんだって",["その言葉、すごくいいね",2,"でしょ！あたしが子どもの頃は「女みたいな蹴り」って悪口だったんだよ。今は褒め言葉になった"],["全員に教えてあげなよ",1,"まかせて！土曜は七人募集したら、四十人来た"],["授業料は？", 1, "笑い声で払ってもらう。一人三回ね"]]],
  ["rwt_quiet",["マネージャーさん、今日はネタがないんだ",["なくてもいいよ",2,"…ほんと？飽きない？"],["何かあったの？",2,"平気。ちょっと疲れただけ。いつもは先にネタを仕込んでおくんだけどね"],["もう一回考えてみて",0,"オーケー。あるところに、にわとりが一羽… だめだ、ほんとにない"]],["ただ声かけたかっただけ。一人でリングの灯りを見てるんだ。これはこれで楽しいよ",["今から下りて一緒に座るよ",2,"おいで。お水持ってきてね …何もしゃべらなくていいよ"],["ゆっくり休んでね",1,"うん、おやすみ。にわとりの夢見たら、教えてね"],["じゃあ、おやすみ", 0, "おやすみ …あたし、もうちょっとだけ座ってるね"]]]],
 chaba:[
  ["rwc_word",["…マリが、一日十個しゃべる練習しろって",["今日はどこまで行った？",1,"…これが、二個目"],["この会話も数に入る？",2,"…三。ありがと"],["無理しなくていいよ",1,"…無理じゃない。やってみたい。四"]],["…路地の入口の犬、名前なに。五 …ファー、なんで声大きい。六 …マネージャーさん、今日ご飯食べた？七",["食べたよ。チャバーは？",2,"…食べた。八 …聞いてくれて、うれしい。九"],["あと三個だね",1,"…おやすみ。八。おやすみ。九。おやすみ。十"],["路地の入口の犬は、カオトゥーって名前だよ", 1, "…カオトゥー。八。いい名前。九 …ありがと。十"]]],
  ["rwc_cat",["…ジムの横の猫、私の靴の中で産んだ",["何匹？",1,"…左に四匹。右に一匹"],["じゃあ、練習は何を履いてるの",2,"…ファーの靴。ファーは、まだ知らない"],["移してあげたら",0,"…だめ。寝てる"]],["…名前つけた。北、イサーン、中央、南。右の子は、マネージャー",["なんでその子だけマネージャーなの",2,"…一匹だけ別に寝てる。でも、みんなその子の上に来て寝る"],["大事にしてあげてね",1,"…見てる。朝四時から"],["それで、北と南はけんかする？", 1, "…する。南が勝つ。静かに"]]],
  ["rwc_boat",["…子どもの頃、女が舟の頭を踏むの、嫌がる漁師がいた",["リングのロープと同じだね",2,"…うん。同じ"],["それで、どうしたの",1,"…踏んだ。朝四時。誰も見てない"],["その人たちの信心だからね",0,"…うん"]],["…お父さんは、見てた。何も言わなかった。舟の頭に新しい布を結んで「しっかり立て」って言った",["お父さん、かっこいいね",2,"…かっこいい。でも、私よりしゃべらない"],["今日まで、ずっとしっかり立ってきたんだね",2,"…リングでも、その立ち方"],["今はもう、認めてくれた？", 1, "…うん。新しい舟は全部、踏みに来いって言う。縁起がいいって"]]],
  ["rwc_gift",["…ファーの誕生日。ペンチあげた",["ペンチ？",1,"…いいペンチ。ステンレス"],["ファーは何て？",1,"…叫んだ。うれしいのか、びっくりか、わからない"],["何か甘いものをあげてみたら",1,"…ピンクのペンチ"]],["…今日、ファーがペンチをみんなに自慢してた。「ほかの人は持ってないでしょ」って",["ファーのこと、よくわかってるね",2,"…毎週ロッカー壊すから、使うと思った"],["こっちの誕生日には何をくれるの",2,"…用意した。教えない …ペンチじゃない"],["ファーはペンチを何に使ってるの", 1, "…お菓子つまむ。かっこいいって"]]],
  ["rwc_song",["…カラオケ。四十一点",["三点も上がったね！",2,"…覚えてたんだ"],["何を歌ったの",1,"…ゾウの歌。機械に、ほかに知ってる歌がなかった。だから、みんなも振り付け"],["機械が厳しいね",1,"…うん。タプティム、百点。ずるい"]],["…ほかのテーブルの人も、鼻やってた。お店じゅう",["お店じゅうをゾウにしたんだね",2,"…店の人が、揚げバナナくれた"],["次は歌を選ぶの、手伝うよ",2,"…短い歌がいい。言葉が少ないの"],["一緒に行きたいな", 2, "…いいよ。マネージャーさんは、鼻"]]],
  ["rwc_hug",["…マネージャーさん。質問。人を抱きしめるの、何秒",["決まりはないよ",2,"…決まりない。難しい"],["三秒",1,"…短い"],["どうして聞くの",1,"…マリが負けた。抱きしめたい。でも、いつがいいか、怖い"]],["…抱きしめた。マリ、もっと泣いた。私、まちがえた？",["まちがってない。それは、正しかったってことだよ",2,"…変なの。でも、覚えとく"],["きっと、それを待ってたんだよ",2,"…十九秒。数えてた"],["マリに聞いてみたら", 1, "…聞いた。マリが「もう一回」って"]]],
  ["rwc_sea",["…今夜、雨。でも、眠れた。言いに起きただけ",["よかったね",2,"…うん。うれしい"],["言うために起きたの？",2,"…寝てて、マネージャーさんが知りたいかなって思った"],["もう寝なよ",1,"…うん"]],["…それだけ。寝る",["おやすみ",1,"…zzz"],["次も教えてね",2,"…雨のたびに"],["また明日ね", 1, "…うん。また明日"]]]],
 alicia:[
  ["rwa_thai",["「怠ける」は英語で何ですかって聞かれて、「Sunday」って答えちゃいました",["正解",2,"ですよね！ミニーは零点をくれました"],["Lazyでしょ",0,"知ってます！ただ、そのとき日曜日だったので"],["疲れてるんじゃない？",2,"…少しだけ。でも、いい疲れです"]],["じゃあ、タイ語の「クレンジャイ」は？海外のファンに、いつもうまく訳せないんです",["自分より先に、相手のことを気にかけることだよ",2,"…じゃあ、このジムのみんなが、その訳ですね"],["訳せる言葉はないよ",1,"じゃあ、Kreng jaiのまま覚えてもらいます"],["例を挙げてみて", 1, "たとえば、全然大丈夫じゃないのに「大丈夫です」 …ですよね"]]],
  ["rwa_muscle",["衣装さんに、また袖を広げないとって言われました。今年三回目です",["パンチが重くなったってことだね",2,"まさに、そう答えました！"],["ノースリーブにしたら",1,"Good idea. 布も節約できますね"],["気にしてる？",2,"前は気にしてました。長袖で隠しなさいって言われたこともあります"]],["今夜のコンサートはノースリーブで出ました。そしたら「アリシアみたいな腕になりたい」っていうボードがあって",["そのボード、気に入った？",2,"どのハートのボードより、好きです"],["誰が持ってたの",1,"十歳くらいの女の子です。椅子の上に立って、力こぶを作ってました"],["その子と写真を撮った？", 1, "撮りました。一緒に力こぶを作って、あの子の勝ちでした"]]],
  ["rwa_durian",["初めてドリアンを食べる配信をしました。十万人が見てて、どんな顔をすればいいか",["嫌だった？",1,"大好きです！でも、食べてから思い出したんです。今夜、相手役の耳元でささやくMVの撮影があるって"],["相手役は何て？",2,"代役をお願いしますって"],["歯を磨いて",0,"もう五回磨きました。まだいます"]],["結局、監督が「道の向こう側とこっち側で話す」場面に変えました",["その場面、人気が出るかもよ",2,"本当に人気が出たんです！この距離が切ないって"],["ドリアン、お土産に買ってきて",2,"もうジムの門の前に置いてあります。クルー・デーンがマスクをして通っていきました"],["そのMV、なんてタイトル？", 1, "「しばらく離れよう」です。元の題は「もっと近くに」でした"]]],
  ["rwa_mint",["ミントが三年ぶりの休暇なんです。だから、自分で予定を見ないと",["大丈夫？",1,"二回も違うビルに行きました。二回目は結婚式でした"],["リンに手伝ってもらいなよ",1,"リンが十七ページの予定表をくれました。索引つきです"],["誰の結婚式？",2,"わかりません。でも一曲歌ったら、花嫁さんが泣いてくれました"]],["ミントが何をしてくれてたか、やっとわかりました… 水を飲む時間まで、カレンダーに書いてくれてたんです",["ミントのお給料、上げてあげなよ",2,"上げました。それから、ミントのカレンダーにも、二時間ごとに「水を飲む」って書いておきました"],["電話でお礼を言いなよ",2,"休暇中なので、邪魔はだめです …代わりに歌を送りました"],["帰ってきたら、ご飯をごちそうしてあげてね", 1, "もう予約しました …自分で書いたカレンダーなので、日にちが合ってるといいんですけど"]]],
  ["rwa_ring",["子どもに聞かれました。「お姉さんは歌手なのに、なんで殴られるの？」って",["何て答えたの？",1,"「絵を描くのが好きなのに、なんで走り回って遊ぶの？」って聞き返しました"],["六十二回目の質問だね",2,"数を覚えてるんですか！ …はい。でも、今回は疲れませんでした"],["子どもは何となく聞いただけだよ",0,"それもそうですね"]],["その子は長いこと考えて、「じゃあ、蹴れるお医者さんになる」って言いました",["世界には、そういうお医者さんが必要だよ",2,"そうですね！患者さん、絶対に時間どおり薬を飲みますよ"],["その子の人生を変えたね",2,"…それとも、あの子が私の人生を変えたのかもしれません"],["じゃあ、アリシアは？ほかに何になりたい？", 1, "八時間眠れる人、です"]]],
  ["rwa_bus",["六年ぶりに、一人でバスに乗りました！",["どうだった？",1,"車掌さんがすごく厳しくて。好きになりました"],["誰かに気づかれた？",1,"おばあさんが一人。「あんた、牛乳パックの人に似てるねえ」って"],["危ないよ",1,"後ろの席でファーが見張ってました。私に気づかれてないと思ってます"]],["人を眺めてたら、四つも乗り過ごしちゃいました。みんな、家に帰るところだったので",["プロイは？",2,"私も家に帰ります …ジムのことです。ジムって意味ですよ"],["迎えに行くよ",2,"大丈夫です。自分で門を入って、誰かが「おかえり」って叫ぶのを聞きたいんです"],["次は停留所もちゃんと見てね", 0, "はい。ファーも寝過ごしてました。偶然会ったふりをして、一緒に歩いて帰りました"]]],
  ["rwa_unfilter",["あの、まったく加工してない写真を投稿しました。まぶたは腫れてて、眉は切れてて、髪は濡れてて。もう押しちゃいました。消すの、間に合いません",["消したい？",1,"一分目は消したかったです。二分目は… いいえ"],["アリシアの写真で、いちばんきれいだよ",2,"…眉がまだ切れてるときに、そんなこと言わないでください。笑うと痛いんです"],["何か言われてる？",0,"まだ怖くて読めません"]],["最初のコメントは、知らない女子選手からでした。自分の切れた眉の写真を返してくれて。今、二百を超える眉が集まってます",["全国の切れた眉だね",2,"はい！投稿の下が保健室みたいです。でも、みんな笑ってます"],["アリシアが、何かを始めたんだね",2,"…加工を忘れただけです。でも、ありがたく受け取っておきますね"],["それで、眉はもう治った？", 1, "まだです。でも、新しい友だち二百人の眉のおかげで、痛みが減りました"]]]]};
for(const c in RW_CHATS){CHAT[c]=CHAT[c]||[];RW_CHATS[c].forEach((a,i)=>{if(!CHAT[c].some(x=>x.id===a[0]))CHAT[c].push({id:a[0],need:G=>rgdIn(G,c)&&rwWk(G,c)>=1+i,x:a.slice(1).map(q=>[q[0],q.slice(1)])});});}

/* ---------- 3) four more silly nights a region ---------- */
const RW_ODD={
 north:[{t:"ホテルの前の喫茶店に「チャンプ」という猫がいて、{g}の得点帳の上に座っている。誰もどかせず、みんな二時間、目を覚ますのを待った",fx:"morale"},
  {t:"{g}は仏塔へ必勝祈願に行った。帰り道で自分の名前を言い忘れたことに気づき、三百段の階段をもう一度上った",fx:"exp"},
  {t:"サイウア売りのおばさんに、女子ムエタイの人かと{g}が聞かれた。三巻きおまけしてくれて「うちの娘もやりたいって言うんだけど、まだ許す勇気がなくてね… 帰ったらもう一度話してみるよ」",fx:"morale"},
  {t:"朝六時、村の放送がムエタイジムの歓迎を告げた。{g}の名前を三回読み間違え、四回目であきらめて「パンチの上手なあの子」と呼んだ",fx:"none"}],
 isan:[{t:"ホテルの隣のお寺の祭りで長い布を担ぐ人が足りず、ジム全員が呼ばれた。{g}は真ん中で前が見えず、いつの間にかお寺に着いていた",fx:"exp"},
  {t:"ソムタム売りに唐辛子は何本かと聞かれ、{g}は「王者の辛さで」と答えた。その夜、二十分おきに冷蔵庫の開く音がジムじゅうに聞こえた",fx:"tired"},
  {t:"村の子がピーターコーンのお面をかぶって{g}の部屋をノックした。{g}が驚いてガードを上げると、子どももガードを上げた。結局、夜九時までムエタイ教室になった",fx:"exp"},
  {t:"ホテルの主人のおじいさんが、ケーンでジムのみんなを寝かしつけてくれた。きれいすぎて誰も眠れず、全員起き出して踊った",fx:"morale"}],
 central:[{t:"ホテルの前の祠に、小さなグローブが一組供えてあった。{g}は手を合わせて運を借りた。朝、部屋の前に層のお菓子が置いてあった。誰も自分だと言わない",fx:"morale"},
  {t:"リケーの一座が同じホテルに泊まっていた。主役が{g}の鏡を借りて化粧をし、返すときにお礼に眉へ宝石を片方つけてくれた",fx:"none"},
  {t:"三輪タクシーのおじさんが、{g}に町の歴史を道中ずっと語ってくれた。おもしろすぎて会場を二キロ通り過ぎ、計量に走って戻るはめになった",fx:"exp"},
  {t:"夜の水上市場。{g}は舟そばを十二杯頼み、塔みたいに積み上げた。店の人が写真を撮って舟の横に貼り、「チャンピオン（大食い）」と書いた",fx:"morale"}],
 south:[{t:"ホテルの隣の影絵芝居の一座が、今夜の登場人物に{g}を使いたいと言った。人形のあごは本人よりずっと突き出ていたが、鬼に勝った",fx:"morale"},
  {t:"{g}は辛さを聞かずにゲーン・タイプラーを頼んだ。店の人は「本当に？」と三回聞き、{g}は「本当です」と三回答えた",fx:"tired"},
  {t:"村の人に鳴き鳩の大会へ誘われた。全員、二時間しんと静かにする決まりだ。{g}は最後の一分でくしゃみをし、負けかけていた鳩がびっくりして鳴き、一位になった",fx:"morale"},
  {t:"雨で道が崩れ、ジムと対戦相手のチームは一晩じゅう同じお茶屋に閉じ込められた。{g}は明日の相手に、将棋で六回負けた",fx:"none"}]};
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
 chiangrai:{e:["ケーオカーンが白い布を持ってリングに上がり、自分のコーナーの床にひざまずいて、ぴかぴかになるまで磨いた。審判は三分も待たされた","@まずはリングをきれいにしないと… そこも、ちょっと足を上げてください","審判は素直に足を上げて、拭かせてあげた"],
  r:["@また来たんですね。前の靴跡、消すのに二日もかかりましたよ"],
  w:["負けちゃいました… でも、床はまだぴかぴかです","私のヒジは清潔ですけど、あなたのパンチもきれいでしたね"],l:["汗、拭いてあげますね… 床の、ですけど","リングに上がる前に、靴を脱いでくれてありがとうございます"],
  aw:["ケーオカーンは、あの白い布を差し出した。シリチャイジムの靴跡が、ひとつ残っている","@この跡は洗いません。来年、どこに立てばいいかの目印にします"],al:["@また来てくださいね。リングを磨いて待ってます"]},
 nan:{e:["ナムプンが、セコンドを四十人連れてきた。全員、同じ舟の漕ぎ手だ。赤コーナーは、ロープが張りつめるほどぎゅうぎゅう詰めだった","ナムプンの声が小さすぎて、審判は耳を近づけないと聞こえない。それから振り返って言った。「靴がすてき、だそうです」"],
  r:["ナムプンがまた何かささやいた。審判が訳す。「会いたかった、だそうです」"],
  w:["（ひそひそ）すごく強いですね… ","（ひそひそ）漕ぎ手四十人、みんな泣いちゃいました"],l:["（ひそひそ）ごめんなさい、痛くないですか","（ひそひそ）えい… さ… えい"],
  aw:["ナムプンは勝者の耳元に長いことささやいてから、四十人の漕ぎ手のところへ戻っていった","帰りの車でみんなが何を言われたのか尋ねた。答えは「何も聞こえなかった。でも、うなずいておいた」"],al:["四十人の漕ぎ手が、敗者に拍手を送った。舟を漕ぐときのように、ぴったり同じリズムで"]},
 uttaradit:{e:["トーンディーが、つるの折れた眼鏡をかけ、柄の折れた傘を持ってリングに上がった。コーナーでは、画面の割れたスマホが動画を撮っている","@折れた物でも、まだ使えます。折れ刀のピチャイ将軍だって、勝ったんですから","そして彼女はカメラに向かって大きく笑った。光を反射するほど白い歯で"],
  r:["トーンディーが、脚の三本しかないコーナー椅子を持って戻ってきた。彼女は、びくともせずに座ってみせた"],
  w:["心はまだ折れてません！ …折れたのは椅子の脚だけです","負けても笑えます。歯は全部残ってますから"],l:["折れた刀は、片方だけで十分です","勝ちました！先に写真を撮らせてください。画面は割れてますけど、写りますよ"],
  aw:["@知ってます？将軍も昔、私と同じトーンディーって名前だったんですよ。ほかの人みたいにキンマを噛まなかったから、白い歯のトーンディーって呼ばれてたんです","@だから私、歯を一日五回磨いてます"],al:["@負けは持ち帰って直します。壊れた物は、何だって直せますから"]},
 lampang:{e:["試合の時間なのに、マーレックが来ない。アナウンサーが言った。馬車が草売りの店の前で止まり、馬が動こうとしないらしい","十分後、馬がリングのそばまで入ってきた。マーレックは馬の背から、そのままリングに飛び乗った","@すみません、お腹がすいてたみたいで …馬がですよ。私じゃなくて"],
  r:["今回、マーレックは時間どおりに来た。草を多めに買っておいたからだ"],
  w:["馬まであなたにうなずいてますから、負けてもいいです","蹴ったあと、いつもよろけちゃうんです。馬もそうなんですよ"],l:["馬がうれしくて、花輪を食べちゃいました","この蹴り方、馬に教わったんです"],
  aw:["馬が寄ってきてベルトの匂いを嗅ぎ、勝者の花輪を半分食べてしまった","@この子、あなたのこと好きみたいです。いつもは私の花輪しか食べないのに"],al:["馬は敗者の肩に、長いこと頭を預けていた。誰も動けなかった"]},
 udon:{e:["ブアデーンがあくびをしながらリングに上がる。セコンドがコーヒーを二杯持ってついてきた","@ごめんね、赤い蓮は朝に咲いて、十一時を過ぎたら閉じちゃうんだ… もう夜の八時だよ","コーヒーを二杯飲み干すと、目がぱっちり開いた"],
  r:["ブアデーンはコーヒーを四杯持ってきた。前回の倍、やる気がある"],
  w:["朝七時の試合だったら、負けなかったのになあ","もう負けたの… じゃあ、寝に行っていいよね"],l:["勝ったの？まだ夢だと思ってた","二杯目のコーヒーが、ちょうど効いてきたんだ"],
  aw:["朝起きると写真が届いていた。朝六時、赤い蓮の湖の真ん中で、舟に乗ったブアデーン。満面の笑みで、目がきらきらしている","「今度は朝に来てね、本物の赤い蓮を見せてあげる」"],al:["ブアデーンは手を振って、柱にぶつかった。もう体の半分は寝ていたからだ"]},
 khonkaen:{e:["マイケーオはリングに上がると、まっすぐ相手のところへ来て、巻き尺でムエタイパンツの腰まわりを測った","@このパンツ、裁断が曲がってるよ。試合が終わったら直してあげる","ゴングを待つあいだに、彼女は座って絣をあと二列くくった"],
  r:["@まだ前のパンツなの？マイケーオ、もう見てられないよ"],
  w:["負けてもいいけど、パンツのしわは許せない","絹糸は切れてもつなげるの。あとでまたつなぐから"],l:["こういう細かいヒザはね、目の詰まった織りって言うんだよ","ほら、パンツ直してあげる。戦ったら、面倒も見なきゃね"],
  aw:["帰る日の朝、部屋の扉の前に絣の絹のムエタイパンツが掛かっていた。腰にシリチャイジムの名前が刺しゅうしてある","きれいすぎて、誰も試合で履けなかった"],al:["マイケーオは、破れた縫い目を敗者のために縫い終えてから、ようやくリングを下りた"]},
 buriram:{e:["会場じゅうの明かりが消えた。大きな雷の音がして、気づくとサーイファーがリングの真ん中に立っていた","明かりがつくと、柱の後ろでおじさんが一人、トタン板を揺らしていた","@おじさん！ちゃんと隠れてって言ったでしょ！"],
  r:["また雷の音がした。今回は会場じゅうが、選手より先におじさんに拍手した"],
  w:["雷は同じところに二度落ちないんだよ… サーイファー、忘れてた","おじさん！負けたときの雷の音はいらないって！"],l:["ドーン！ …おじさん、一秒遅いよ","パンチだけじゃだめ。効果音もないと"],
  aw:["その夜、本当に雷が一つ鳴った。サーイファーは布を頭からかぶって、リングの横にしゃがみ込んでいた","@誰にも言わないでね… サーイファー、雷が怖いの"],al:["おじさんがトタンをうるさく鳴らしたことを謝りに来て、飴を一袋くれた"]},
 ubon:{e:["ティエントーンはとてもゆっくりリングに上がった。入場曲が二回終わるほどゆっくりと","@はじめ… まして… お会い… できて…","「うれしいです！」会場じゅうが続きを言ってあげた。ティエントーンはお礼にうなずいた …ゆっくりと"],
  r:["@また… 来…","「たんですね！」観客がすらすらと代わりに答えた"],
  w:["負け… ちゃい… ました…","きれい… です… （こちらのパンチのこと）"],l:["ゆっくり… でも… 届き… ます","ありが… （観客：とう！）"],
  aw:["ティエントーンが、小さな彫刻ろうそくを一本くれた。ライトで照らさないと見えないほど細かい模様だ","彫るのに長くかかったかと聞くと、会場の前で答え始めて、車に着くころ言い終わった。「…三… か月」"],al:["@また… 来て…","「ください！」会場じゅうが一斉に手を振った"]},
 lopburi:{e:["ジョートーンが、背中に猿を一匹くっつけてリングに上がった。誰の猿なのか、誰も知らない。ジョートーンも知らない","猿が審判の笛をひったくり、自分でラウンド開始を吹いた","@私の猿じゃないんだけど、判定は正確だよ"],
  r:["今回、審判は笛を首に二重に結んできた。猿はそれを見て、代わりに蝶ネクタイを取った"],
  w:["猿がそっちに満点の十点をつけてたよ。言い返せないね","こっちがだまされた！それ、私の技なのに"],l:["左のフェイント、右のフェイント、バナナがどこ行ったかもわかんない！","猿も拍手してるよ、ほら"],
  aw:["帰りの車で、マネージャーが車の鍵をなくした。ジョートーンはため息をついて、屋根の上の猿と話しに行った","鍵が返ってきた。ピーナッツ二袋と引き換えに"],al:["猿がバナナを半分、敗者のそばに置いて、静かに去っていった"]},
 suphan:{e:["メーマイが分厚い指南書をコーナーの柱に広げて、会場じゅうの観客に告げた","@私の最初のキックは、四十七ページにのってるの。本を持ってる人は、開いて見てね","本当に開いて見た観客が、三人いた"],
  r:["メーマイが指南書の二冊目を持ってきた。表紙には「改訂版」と書いてある"],
  w:["その技は、本にのってないの！ …先にメモさせて","最後のページに「負けたら礼をする」って書いてあるの。礼をしますね"],l:["九十二ページのとおりですね","勝ったから、イーセーオを一節歌わせてくださいね"],
  aw:["メーマイは勝者に、さっきの技をあと三回見せてほしいとお願いした。メモを取りながら、絵も描いている","@このページに、シリチャイジムの名前を書いておくわね。次の版が出たら、一冊送るから"],al:["メーマイは紙を一枚ちぎってくれた。負けた技の直し方が、最初から最後まで全部書いてある"]},
 phetchaburi:{e:["モーケーンが、カスタード菓子の皿を持ってリングに上がり、真っ先に審判のところへ行った","@先に食べませんか？本物のペッチャブリーの砂糖ですよ …わいろじゃないですよ。みんなで分けるだけです","審判は皿を長いこと見つめ、悲しそうに答えた。「糖尿病なんです」"],
  r:["モーケーンが新しい皿を持って戻ってきた。「甘さ控えめ」の札がついている。審判は涙ぐんだ"],
  w:["悲しくなんか、ないですよ… カスタード、食べます？","負けてもいいです。お菓子が全部なくなったから、勝ちってことで"],l:["ヒザ、お菓子の皿くらい重いでしょう？","勝ったからお菓子を配ります！ …審判さんは匂いだけですよ"],
  aw:["ペッチャブリーの人は、「ない」を最後につけて話す。ジムのみんなは一晩中まねをした。「食べる、ない」「眠い、ない」「負け、ない」","帰り道、クルー・デーンが、誰がお菓子を全部食べたのかと聞いた。全員が同時に答えた。「知ら、ない！」"],al:["@負けたら、糖分を足さないと。二皿持っていって"]},
 chanthaburi:{e:["マンクットがやって来て、相手のグローブを軽く叩き、耳を傾けた。果樹園でドリアンを選ぶみたいに","@うーん… 詰まった音ですね。まだ熟してません。あと二ラウンドくらいで食べごろです","彼女のコーナーには、リングの柱より高く果物の箱が積んであった"],
  r:["マンクットがもう一度グローブを叩き、驚いた顔をした。「もう熟してます！」"],
  w:["完熟ですね。私の叩き方が悪かったんです","皮は厚いはずなのに、中まで通っちゃうんですね"],l:["やっぱり、まだ熟してませんね。帰って追熟させてください","マンゴスチンの皮は、正しいところを押さえて割るんです。叩いちゃだめですよ"],
  aw:["マンクットは果物を三箱もくれた。ドリアンの一つに「木曜日、正午より前に食べること」と書いてある","木曜日の十二時半に食べた。最初から言うとおりにすればよかったと、全員が思った"],al:["@果物で打ち身は治りませんけど、おいしいですよ。一箱どうぞ"]},
 chumphon:{e:["マネージャーが焼きつくね団子を開けたとたん、口に入れる前に、手が一つさっと横切った。残ったのは串だけ","@ありがとうございます。すごくおいしい …あれ、まだもらってなかった？","ナーンヌアンは、つくねをもぐもぐしながら平気な顔でリングに上がっていった"],
  r:["今度はマネージャーがつくね団子を二本買った。ナーンヌアンは二本ともさらっていった"],
  w:["本当にさらいそこねちゃった… なぐさめに、つくねもらってもいい？","負けたら、お腹がすくんだよね"],l:["一回さらえば、判定も、つくねも、両方もらえるんだ","今日はいい風。気持ちよく飛べた"],
  aw:["ナーンヌアンが車まで見送りに来た。手には大きなするめの袋。つくね代のお返しだという","車が出てから、屋根に置いておいたもち米の袋がなくなっていることに気づいた"],al:["@一本もらっていくね …マネージャーさんのつくねだけど"]},
 surat:{e:["ナーンロムはバスタオルにくるまったままリングに上がった。見えるのは目だけ","アナウンサーが準備はいいですかと聞くと、バスタオルがうなずいた","@…はい"],
  r:["同じバスタオルがリングに上がってきた。今回は、少しだけ広く開いている"],
  w:["…お強いですね","…開いちゃいました（ガードのこと）"],l:["…閉じます","…ごめんなさい"],
  aw:["ナーンロムがバスタオルから少しずつ顔を出し、それから話し始めた","牡蠣の養殖場のこと、渡し船のこと、家の猫のこと。四十分間、止まらなかった。貝は一度開くと、なかなか閉じない"],al:["バスタオルから手が伸びて握手し、また引っ込んだ"]},
 nakhonsi:{e:["タルンは自分ではしゃべらない。あごの突き出た影絵人形を持ち上げて、代わりに話させる","@「三人がかりでも勝てやしねえよ、親分！」 …ごめんなさい。この子、口が悪くて。私はそんなこと思ってません","人形は審判まで罵り始めた。タルンは手を合わせて、一人ずつ謝って回った"],
  r:["@「また来たのか、負け犬ムエタイ！」 …ごめんなさい。本当に、ごめんなさい"],
  w:["「審判のえこひいきだ！」 …違います。判定は合ってます","「次は絶対仕返ししてやる！」 …もっと練習するってことです"],l:["「このパンチはおまけだ！」 …ごめんなさい。痛いですか？","「とっとと帰れ！」 …運転、気をつけてくださいね"],
  aw:["タルンが会場の裏に白い幕を張り、ただで影絵芝居を一幕見せてくれた。チェンマイのムエタイジムが、ナコーンの町に攻めてくる話だ","マネージャーの人形は、お腹がとても大きかった。みんなござから転げ落ちるほど笑い、マネージャーだけが笑わなかった"],al:["@「ざまあみろ！」 …ざまあみろじゃないです。すごく強かったです。この子の言うこと、聞かないでくださいね"]},
 songkhla:{e:["サミラーはリングの真ん中に横座りして、髪をとかしていた。照明がちょうど当たっている。観光客が十二人、写真を撮るために列を作った","@少し待ってくださいね。あと三人で列が終わりますから","審判も列に並んでいた。十三番目に"],
  r:["サミラーは新しいくしに替えた。写真の列は前より長くなっている"],
  w:["負けてもいいんです。でも、髪は乱れちゃだめ","今度の波は、強かったですね"],l:["髪、まだ乱れてません","ベルトを受け取る前に、髪をとかさせてくださいね"],
  aw:["@私の髪をなでると、またソンクラーに来られるんですよ …って、言われてます","ジムのみんなが黙って列に並び、髪をなでた。クルー・デーンまで"],al:["サミラーは敗者の髪を、つやが出るまでとかして、ホテルまで送ってくれた"]}};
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
 north:{dest:"uttaradit",cid:"baibua",bg:"bg_fair.webp",sc:"fair",name:"カートチュアック（縄巻きムエタイ）",ev:"ポーイのお祭り",
  ask:["バイブアが部屋の扉をノックした。手には大きな木綿の縄の束","baibua:happy:今夜、ポーイのお祭りがあるんです！昔の手縄ムエタイですよ。グローブの代わりに、手に縄を巻くんです …でも見世物なので、軽く打つだけ。本気じゃありませんから"],
  arr:["おじさんが座って、一周ずつゆっくりきつく縄を巻いてくれた。昔は一時間もかけて巻いたそうだ。見物人はご飯を二皿食べながら待てたという","baibua:happy:トーンディーさんが待ってますよ。左手の縄、相変わらず半分切れてます"],
  tip:"矢印が左右に動く。金色のところで押そう。先に三回当てたほうが勝ち",hit:["当たり！縄がぱちんと鳴った","縄巻きのおじさんがうなずいた","バイブアが代わりに、トーンディーに謝っている"],miss:["空振り！縄が一周ほどけた","トーンディーが白い歯で笑った","おじさんがため息をついて、巻き直してくれた"],
  prize:"特大の豚皮スナック。腰の高さまである",
  win:{kati:"おじいちゃんが子どもの頃、こういう縄の巻き方を見せてくれたんです …最後の結び目、まだ覚えてますよ",mali:"マリの手、ミイラみたいです～！王者のミイラ！",rin:"縄を巻くのに二十三分、試合は二分。割に合います",ploy:"グローブがないと、一発ごとに考えてから打つことになる …こういうのもいいね",fah:"かっこいい！？写真撮った！？もう一回撮って！さっき目つぶってた！"},
  lose:{kati:"縄がほどけちゃいました… 片方、自分で巻いてみたんです。やってみたくて",mali:"負けちゃったのは、マリが豚皮スナックばっかり見てたからです～",rin:"縄がほどけません …はさみをください",ploy:"トーンディーは一生これをやってきたんだから。負けても恥ずかしくないよ",fah:"縄が滑ったの！ …言い訳じゃないんだからね！"}},
 isan:{dest:"ubon",cid:"tabtim",bg:"bg_night_isan.webp",sc:"fair",name:"昔のムエタイ「虎の尾引き」",ev:"お寺の祭り",
  ask:["お寺の境内から、ケーンと太鼓の音がする。タプティムがマイクを持って現れた","tabtim:happy:今夜はお寺の祭りだよ！サコンナコーンの昔のムエタイがあるんだ。踊りながら、曲に合わせて打つの。虎の尾引きの技もあるよ …実況はあたし！"],
  arr:["選手二人が境内を回りながら踊った。ケーンに合わせて、三歩ずつゆっくりと。お年寄りたちも立ち上がり、列になって踊り出す","tabtim:happy:おおっと～！あちらのコーナーは、メコンの美女ティエントーン！踊りは亀みたいにゆっくりだけど、パンチは軽くないよ、みんな！"],
  tip:"矢印がケーンに合わせて、速くなったり遅くなったりする。金色のところで押そう",hit:["おおっと～！まともに入った！最前列のおばあちゃんのキンマが飛んだ！","虎の尾引き、きれいすぎ！ケーンの人が音を外した！","踊りもきれい、パンチも当たる！村長がお嫁に来てくれって！"],miss:["おおっと～！空振り！空気が痛がってるよ、みんな！","一拍目のはずが、三拍目を踊ってる！","ティエントーンが動いた！ …動いてる …まだ動いてる …当たっちゃった！"],
  prize:"大きなかめのパラー。ふたは二重にぴったり",
  win:{kati:"踊りながら戦うの、ワイクルーより難しいです。でも楽しい！",mali:"マリ、踊れるようになりました～！さっきおばあちゃんに教わったんです。おばあちゃんのほうが、マリよりずっと上手でした",rin:"ケーンの拍は数えられました …足が勝手に動いたのは認めます。命令してません",ploy:"虎の尾引きは、低くして待つ …ヒザが少し文句を言ってたけど、やってよかった",fah:"ファー、踊れないから！ …さっきのは、きれいによろけただけ！"},
  lose:{kati:"タプティム先輩の実況ばっかり聞いてて… おかしくて、打てませんでした",mali:"ティエントーンさん、遅すぎて、マリ、待ってるうちに寝ちゃいました～",rin:"遅すぎて、計算が丸二秒ずれました",ploy:"落ち着いてるほうに負けた …当然だね",fah:"負けたのは、曲がよかったからだもん！"}},
 central:{dest:"chanthaburi",cid:"alicia",bg:"bg_fair_fest.webp",sc:"fair",name:"ニッパヤシのムエタイ",ev:"縁日",blind:1,
  ask:["アリシアが、目隠しをおでこに巻いたまま部屋に入ってきた","alicia:happy:縁日にニッパヤシのムエタイがあるんです！二人とも目隠しをして、床に乾いたヤシの葉を敷きつめて、葉っぱの音で相手の場所を当てるんですって。チョンブリーのほうで大人気らしいですよ"],
  arr:["リングの床は乾いたヤシの葉だらけ。踏むたびにぱりっと鳴る。見物人がみんなで方向を教えてくれた。全員まちがっていた","alicia:happy:マンクットさんも目隠ししました …今、リングの柱を叩いてます。この柱は熟してるって"],
  tip:"目隠しをすると、金色に近づくと矢印が消える。「ぱりっ」という音を聞いて、タイミングを計って押そう",hit:["当たった！ …本当にマンクットさんに当たった","ぱりっ… ぱんっ！見物人が大歓声","すごく耳がいいですね！とアリシアが拍手した"],miss:["リングの柱を打った。柱は何も悪くない","審判に当たった。審判いわく、もう慣れたそうだ","マンクットとすれ違って、別々のコーナーへ行ってしまった"],
  prize:"大きなドリアン。「明日食べて」と書いてある",
  win:{kati:"目を閉じると、本当によく聞こえます。マネージャーの応援も聞こえました",mali:"マリ、審判さんに二回も抱きついちゃいました。相手だと思って～",rin:"ヤシの葉の一歩は、だいたい〇・五秒鳴ります …この競技、好きです",ploy:"見えないのもいいね。誰に見られてるか、気にしなくていいから",fah:"ファー、一発目から当てたもん！ …柱を打ったあとの一発目！"},
  lose:{kati:"リングの外まで歩いて行っちゃいました。つくね団子の屋台がありました",mali:"マリ、一ラウンドずっとマンクットさんに背中向けてたんですか～",rin:"リングの柱には、謝っておきました",ploy:"誰？リングのそばでお菓子食べてたの …ぱりぱりって、ずっとそこから聞こえてたよ",fah:"誰よ、左って言ったの！誰の左よ！"}},
 south:{dest:"songkhla",cid:"chaba",bg:"bg_pier_south.webp",sc:"pier",name:"海のムエタイ",ev:"浜辺の祭り",sea:1,
  ask:["チャバーが部屋の前に黙って立っていた。手にはサラダ油の瓶","chaba:happy:…海のムエタイ。水の上の丸太に、またがる。先に落ちたら負け …この瓶、丸太に塗る。すべるように"],
  arr:["水の上に渡した丸太が一本。チャバーはとても丁寧に油を塗った。丁寧すぎるほどに","chaba:happy:…サミラーが向こう側。髪を守る帽子、三枚重ね"],
  tip:"丸太がゆらゆら揺れる。矢印が丸太の真ん中の金色に来たら押そう。金色はだんだん狭くなる",hit:["サミラーが傾いた！でも、先に帽子を押さえた","丸太の下の魚が逃げていった","チャバーが一回うなずいた。とてもいい、という意味だ"],miss:["丸太がつるつるだ。誰が油を塗ったんだ …チャバーはよそを向いた","四十五度傾いた。まだ落ちない！","ちょうど波が来た。誰のせいでもない"],
  prize:"長さ二メートルのするめの束",
  win:{kati:"落ちませんでした！ …でも、丸太からどうやって降りるんですか。マネージャーさん、助けてください",mali:"サミラーさん、水に落ちても髪がきれいなままです～ずるい！",rin:"重心が低いので、バランスが取れました …小さいのにも利点がありますね",ploy:"脚で丸太を挟みすぎて、しびれちゃった …明日、誰か階段で支えてね",fah:"ファーは落ちない！ファーは落ち— （ざぶん）…ゴングのあとだから、数えない！"},
  lose:{kati:"お水、ちょうどいい温かさです …もう少しここにいてもいいですか",mali:"マリ、きれいに落ちましたよね～",rin:"ノートが濡れました。ポケットに入れたままだったのを忘れていました",ploy:"水に落ちたら、すっきりした …こういう遊び、久しぶりだな",fah:"魚がファーの足を噛んだ！ほんとだって！なんで誰も信じないの！"}}};
const rfT=(L)=>L.map(t=>{const m=/^([a-z]+):([a-z]+):([\s\S]+)$/.exec(t);return m?rfS(m[1],m[2],m[3]):rfN(t);});
function rfDue(G,T){const D=ROAD_DEST[T.dest],r=D&&D.r,X=RF_FOLK[r];if(!X||!rfFirst(G)||T.local||T.series||T.folkSeen||T.cupNight)return null;const S=rfSt(G);
  if(S.won[r]||S.tried[r]===T.abs)return null;const cid=RG_CID[r],R=G.region;if(R.joined&&R.joined[cid])return null;
  return rfBelts(G,r)>=2?{r,X}:null;}
const rfBelts=(G,r)=>Object.keys((G.region.belts||{})[r]||{}).length;
const rfRide=(G,T)=>{const P=T.party||null;return roadRiders(G).filter(f=>CANON_IDS.includes(f.id)&&(!P||P.includes(f.id))&&!(f.injury>=1));};
function rfRun(T,Q,done){const {r,X}=Q,S=rfSt(G);T.folkSeen=1;S.tried[r]=T.abs;const L=rfRide(G,T);if(!L.length){done();return;}rgTouch(G,X.cid);let pick=null;
  playScene([...rfT(X.ask),rfN(`${X.name} · 楽しい見世物試合。けがなし、戦績にも入らない · 誰を出す？`,{choice:[...L.slice(0,4).map(f=>({t:`派遣：${f.name}`,fx:()=>{pick=f.id;}})),{t:"今夜は休ませて",then:[rfN("祭りの音楽が、夜遅くまで部屋にかすかに聞こえていた")]}]})],()=>{
    if(!pick){save();done();return;}
    playScene(rfT(X.arr),()=>RF_GAME.open(r,pick,won=>rfAfter(T,r,X,pick,won,done)),{bg:X.sc==="pier"?"pier_south":"fair",look:"casual"});},{bg:REGION.hotelBg[r],look:"casual"});}
function rfAfter(T,r,X,id,won,done){const S=rfSt(G),f=G.F[id];if(won)S.won[r]=1;for(const x of roadRiders(G))x.morale=Math.min(100,(x.morale||0)+(won?5:3));rgMeet(G,X.cid,won?2:1);add(G,id,"bond",won?2:1);save();
  playScene([rfN(won?`${f.name} 勝ち！賞品は${X.prize}`:`${f.name} 負け。でも、勝ったほうより大きな拍手をもらった`),rfS(id,won?"happy":"flustered",(won?X.win:X.lose)[id]),rfN(` ホテルまでみんなで笑いっぱなし · 士気 +${won?5:3}`)],()=>done(),{bg:X.sc==="pier"?"pier_south":"fair",look:"casual"});}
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
    el.innerHTML=`<div class="mbox px"><h2>${esc(S.X.name)}</h2><div class="fhud"><span>${esc(f.name)}${this.pips(S.a,"a")}</span><small>先に3回当てたら勝ち</small><span>${this.pips(S.b,"b")}${esc(op)}</span></div>
      <canvas id="rfcv" width="640" height="400" aria-label="${esc(S.X.name)}"></canvas>
      <div class="fbar" id="rfbar"><u id="rfz"></u><b id="rfm" style="left:0"></b></div>
      <p class="ftxt" id="rftxt" aria-live="polite">${esc(S.phase==="intro"?S.X.tip:S.txt)}</p>
      ${S.phase==="intro"?`<button class="btn primary fbig" data-rf="go">はじめる ▸</button>`:S.phase==="end"?(S.a>=3?`<button class="btn primary fbig" data-rf="end">賞品を受け取る ▸</button>`:`<button class="btn primary fbig" data-rf="again">もう一回</button><button class="btn" data-rf="end">ここまでにする</button>`):`<button class="btn primary fbig" data-hit="1">パンチ！</button>`}</div>`;
    this.zone();this.loop();},
  zone(){const S=this.st,z=document.getElementById("rfz");if(!z)return;const w=this.zw(S.n);if(S.z==null)S.z=.5-w/2;z.style.left=S.z*100+"%";z.style.width=w*100+"%";},
  /* where the pointer is: isan walks unevenly like the khaen, the sea rocks like a swing */
  pos(t){const S=this.st,per=(S.X.blind?2100:S.X.sea?1900:1750)-S.n*70,u=(t/per)%2,v=u<1?u:2-u;
    if(S.r==="isan")return Math.max(0,Math.min(1,v+.09*Math.sin(v*Math.PI*4)));if(S.X.sea)return .5-.5*Math.cos(u*Math.PI);return v;},
  turn(){const S=this.st;if(!S)return;S.phase="play";const w=this.zw(S.n);S.z=S.X.sea?.5-w/2:.18+Math.random()*(.64-w);S.t0=performance.now();S.act=null;S.txt=S.X.blind?"ヤシの葉の音を聞いて…":"タイミングを待って…";S.sweep=0;this.draw();},
  loop(){const S=this.st,k=S.lk=(S.lk||0)+1;const tk=()=>{if(this.st!==S||S.lk!==k)return;const now=performance.now();
      if(S.phase==="play"){const t=now-S.t0;S.m=this.pos(t);const m=document.getElementById("rfm");if(m){m.style.left=S.m*100+"%";const w=this.zw(S.n),near=S.X.blind&&S.m>S.z-.1&&S.m<S.z+w+.1;m.style.opacity=near?0:1;if(near!==S.near){S.near=near;const tx=document.getElementById("rftxt");if(tx&&S.X.blind){tx.textContent=near?"ぱりっ… ぱりっ…":"ヤシの葉の音を聞いて…";if(near&&AU.sfx)AU.sfx("ui");}}}
        if(t>9000){this.grade(false);return;}}
      this.paint(now);requestAnimationFrame(tk);};tk();},
  hit(){const S=this.st;if(!S||S.phase!=="play"||performance.now()-S.t0<180)return;const w=this.zw(S.n);this.grade(S.m>=S.z-.012&&S.m<=S.z+w+.012);},
  grade(ok){const S=this.st;S.n++;if(ok)S.a++;else S.b++;S.phase="show";S.act={ok,t:performance.now()};const L=ok?S.X.hit:S.X.miss;S.txt=L[((ok?S.a:S.b)-1)%L.length];AU.sfx&&AU.sfx(ok?"level":"miss");
    const m=document.getElementById("rfm");if(m)m.style.opacity=1;const t=document.getElementById("rftxt");if(t)t.textContent=S.txt;this.el().querySelectorAll(".fpip").forEach((p,i)=>[...p.children].forEach((c,j)=>c.classList.toggle("on",j<(i?S.b:S.a))));
    const b=this.el().querySelector("[data-hit]");if(b)b.disabled=true;
    S.to=setTimeout(()=>{if(this.st!==S)return;if(S.a>=3||S.b>=3){S.phase="end";S.txt=S.a>=3?(S.X.sea?"ざぶん！サミラーが水に落ちた！":"勝った！"):(S.X.sea?"ざぶん！こっちが先に落ちた！":"今回は負け。でも、観客がもう一回と言っている");this.draw();}else this.turn();},1350);},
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
  ["rfb_group",["トーンディーさんが「北部県王者」ってLINEグループを作ったんです。五人います",["どんな話をしてるの",1,"トーンディーさん、毎日笑顔の写真を三枚送ってきます。歯が毎日白くなってて"],["ナムプンは文字も小さいの？",2,"すごく小さい字なんです！拡大しないと読めません"],["馬もグループにいるの",2,"いますよ。マーレックさんが馬のアカウントを作ったんです。アイコンは草を食べてる写真で"]],["ケーオカーンさんは毎晩、古いメッセージを消すんです。グループは清潔じゃないとって",["それで、バイブアは何を送るの",1,"ごめんなさいって送ってます …まだ何も悪いことしてないんですけど"],["仲良くやってるね",2,"はい。前はみんな怖がり合ってたのに、今はナムプリックの作り方を教え合ってます"],["そのグループに入れて",2,"トーンディーさんが、先に笑顔の写真を送ってくださいって"]]],
  ["rfb_rope",["お父さんの手縄、一組取ってあるんです。もう木みたいに硬くて",["巻いてみたら？",1,"巻いたら、ほどけなくなりました。今、親指一本で打ってます"],["お父さんは何て",2,"笑ってました。この縄、小さい頃の私のハンモックも吊ってたんですって"],["今、ほどきに行くよ",2,"…早く来てくださいね。お手洗いに行けないんです"]],["ほどけました。手に縄の跡が模様みたいに残ってて、きれいです",["痛い？",1,"痛くないです。見えない手袋をしてるみたい"],["その縄、大事にしてね",2,"はい。枕元に掛けました。お父さんのノートの隣です"],["何の模様みたい？",1,"おばあちゃんの腰巻きの模様みたい …じゃなかったら、ネーム"]]],
  ["rfb_sorry",["今日は一日「ごめんなさい」を言わないようにしてみました",["できた？",1,"七時十五分まで、もちました。サンドバッグにぶつかっちゃって"],["サンドバッグに謝ったの？",2,"サンドバッグさんは何もしてないのに、私がぶつかったんです"],["無理しなくていいよ",2,"…はい。でも、クルー・デーンが、ゴングの前に相手に謝ると、相手が困るって"]],["だから、代わりに「ありがとう」って言うことにしました。すごくいい感じです",["サンドバッグは何て？",1,"揺れて戻ってきて、私にぶつかりました。お礼を受け取ってくれたんです"],["いいね",1,"はい、今日は四十七回お礼を言いました。マリちゃんが数えてくれて"],["こちらこそ、ありがとう",2,"…はい …これは、何て返したらいいか、わかりません"]]],
  ["rfb_fog",["今朝、練習場まで霧が下りてきました。リングが全然見えません",["練習できた？",1,"できました。でも、ミットを三回蹴ってから、クルー・デーンの背中だって気づいて"],["家が恋しいの？",2,"少しだけ。実家でこんな霧の日は、お母さんがお粥を作って待っててくれるんです"],["一緒に見に行かない？",2,"はい！今、縁側にいます …たぶん縁側です。見えなくて"]],["霧が晴れました。みんな、広場の真ん中でお粥を食べてました",["誰が作ったの",2,"プロイ先輩です。お母さんの味とそっくりで。こっそり母に電話して聞いてくれたんです"],["まだある？",1,"鍋に半分あります。ふたをして、マネージャーさんの名前を書いておきました"],["クルー・デーンの背中、もう痛くない？",1,"いい蹴りだったって。点数もくれました"]]]],
 tabtim:[
  ["rft_mic",["お寺の祭りのあと、実況の仕事、もう三つも頼まれたよ！",["ギャラはいくら？",1,"パラー二かめと、ソムタム食べ放題！すぐ引き受けた！"],["試合と実況、どっちがいい？",1,"戦いながら実況しちゃだめ！？「タプティムの蹴りだよ、みんな！おおっ、タプティムくらった！」"],["ほんとにいい声だね",2,"あはは、父ちゃんも同じこと言ってた …ほんとだよ。昨日電話くれたんだ"]],["でも、ティエントーンさんからの伝言。実況が速すぎて、動きが間に合わないって",["長く話してた？",2,"その一言が十一分だよ。もち米、固くなっちゃった"],["ゆっくり実況してみたら",1,"「ティエン… トーンが… 歩いて…」だめ、あたしが先に寝ちゃう！"],["リングが恋しい？",1,"お客さんが恋しいよ。あの歓声が、耳に残ってるんだ"]]],
  ["rft_thunder",["サーイファーが夜中の二時に電話してきた。雷が鳴って眠れないって",["それで、どうしたの",2,"寝るまで、電話でモーラム歌ってあげたよ。隣の家の人も寝ちゃった"],["ほんとに雷が怖いんだ？",1,"ほんとだよ。でも誰にも言わないでね …あたし、もう七人に言っちゃったけど"],["優しいんだね",2,"ブリーラムの王者、パンチはすごいのに、心臓は米粒くらい。大好き"]],["朝になったら、トタンのおじさんが、お礼にお菓子を送ってくれたんだ",["どんなお菓子？",1,"ガラメーだよ。すごくねばねばで、ファーが半日しゃべれなかった。静かでいい！"],["あのおじさんって、結局誰なの",2,"お父さんだよ。娘を強そうに見せたくて、トタンを揺らしてるの …かわいいでしょ"],["少し取っておいてくれた？",1,"棚に取ってあるよ。「マネージャーさんの」って、棚より大きい字で書いといた"]]],
  ["rft_plara",["お寺の祭りでもらったパラーさあ… 誰かがジムの裏に動かしたんだよ。誰かなあ",["リンじゃない？",1,"当たり！リン、匂いが三十メートル届くって測ってた。地図まで作って"],["ふたはちゃんと閉めた？",1,"閉めたよ！ …今朝、アリシアが「何の香水ですか」って聞くまではね"],["白状しなよ",2,"マネージャーさんでしょ！足跡見たもん！あはは、怒ってないよ"]],["今夜は、みんなにパラー入りのソムタムを作るよ。仲良くなれるように",["アリシア、食べられる？",2,"三皿も食べたよ！そのあと、かめに一回謝ってた"],["唐辛子は何本？",1,"マネージャーさんのは二本。ファーは九本。「辛くない」って言ってたけど、目が真っ赤だった"],["楽しみに待ってるね",2,"あたしの隣に座ってね。席取ってあるから。もち米にいちばん近いとこ"]]],
  ["rft_step",["ジムの前で子どもに蹴りを教えてたら、その子がご飯の鍋を蹴っちゃった",["ご飯、こぼれた？",1,"こぼれてない！蹴りが正確すぎて、ふたがぴったり閉まったんだよ。天才！"],["教えるの、大変？",2,"大変じゃないよ。昔、父ちゃんがニン兄ちゃんにこうやって教えてた。あたし、鶏小屋の裏からこっそり見てたんだ"],["いい先生だね",2,"…昔は、あたしに教えてくれる人がいなかったから。だから、みんなに教えたいんだ"]],["その子に聞かれたんだ。「タプティムお姉ちゃん、女の人のほうが、男の人より強く蹴れる？」って",["何て答えるの？",2,"あのサンドバッグに聞いてごらんって言っといた …破れてるやつ"],["もちろんだよ",1,"でしょ！そしたらその子、動画でニン兄ちゃんに聞いたの。兄ちゃん、その子をブロックした！あはは"],["その子は運がいいね",2,"あたしも運がいいよ …教えられる練習場があるんだもん"]]]],
 alicia:[
  ["rfa_blind",["ニッパヤシのムエタイを見てから、目を閉じていろいろ試してるんです",["何をしたの",1,"お化粧です …ミントがまだ笑ってます"],["気をつけてね",2,"はい、ドアにぶつかって「サイン、いかがですか」って言っちゃいました"],["何が聞こえた？",2,"みんなの足音です。ファーは走る、プロイは足を引きずる、リンは十歩ごとに止まる …あなたは、私の部屋の前だと静かに歩くんですね"]],["誰にも顔を見られていないと、いつもよりよく動ける気がします。不思議ですね",["変じゃないよ",2,"…はい。いつもは相手より先に、カメラの数を数えてるんです"],["じゃあ、電気を消して練習する？",1,"試しました。クルー・デーンが階段から落ちました"],["顔も素敵だと思うよ",1,"お上手ですね。目隠ししてますから、あなたが赤くなってるのは見えませんよ"]]],
  ["rfa_fruit",["マンクットさんから果物が十二箱届きました。一つ一つに食べる日が書いてあります",["言うとおりにしたほうがいいよ",2,"はい。マリはランブータンを三時間早く食べて、今、後悔してます"],["こっちの分もある？",1,"ありますよ。「マネージャーさんへ。いちばん疲れた日に食べてください」。日付は書いてありません"],["リュウガンも叩くの？",1,"リンがもう三百粒叩きました。まだ規則性が見つからないそうです"]],["子どもの頃、果物を食べるのは撮影現場だけでした。プラスチックの",["本当に？",1,"本当です。一回かじりました。そのテイク、本当に使われたんですよ"],["今日は思いっきり食べて",2,"はい！マンゴスチンを食べすぎて、指が全部紫です。カメラマンさん、びっくりしますかね"],["むいてあげようか？",2,"…一つだけ、お願いします。残りは自分で練習したいんです"]]],
  ["rfa_book",["メーマイさんの新しい指南書が届きました。128ページに私の絵があります",["きれいに描けてる？",1,"蹴られたときの線画です。「やってはいけない例」って書いてあります"],["誇らしい？",2,"うれしいです！いつもは顔だけ載るのに、この本には足も載りました"],["そのページにサインして",2,"いいですよ。「直しました」って書きますね"]],["イーセーオの詩もおまけについてきました。全然読めません",["読むの、手伝おうか？",1,"ミントが読んでくれました。それからミント、二日間スパンブリーの人になってます"],["歌ってみて",2,"「あー… うぃん… おーい…」ポップスより難しいです！"],["コンサートで歌いなよ",1,"考えてるところです。イーセーオのリミックス。メーマイさんがダンサーをやりたいそうです"]]],
  ["rfa_monkey",["ジョートーンさんが遊びに来ました。そしたら、サングラスが六つ消えました",["猿？",1,"はい。今、屋根に猿が六匹います。全員、私より決まってます"],["ジョートーンは何て？",1,"「私の猿じゃない」って。猿の一匹が、彼女に手を振ってました"],["新しいのを買おうか？",2,"いいんです …でも、一緒に選びに行ってくれるなら、うれしいです"]],["猿が一匹、サングラスを返しに来ました。代わりにスマホを持って行きました",["まずいね",1,"配信してます。視聴者四万人。昨日の私の配信より多いんです"],["誰が取り返しに行ったの",2,"チャバーです。バナナを出して、二分間黙って見つめ合って、猿が降参しました"],["今、誰のスマホで話してるの",1,"ミントのです …ミントは猿の配信を見てます"]]]],
 chaba:[
  ["rfc_oil",["…台所の油、全部なくなった",["丸太に塗ったんでしょ？",2,"…ちがう …ちがわない …一本ぜんぶ"],["買ってくるよ",1,"…二本 …一本は、料理用"],["ほかに何に塗ったの",1,"…階段の手すり …すべる …まだ下りてこないで"]],["…ファー、下りるの速かった …今までで、いちばん",["ファーは大丈夫？",1,"…大丈夫 …また上って、六回すべってる"],["チャバー！",2,"…拭いた …ごめん …一段だけ、残した"],["バランスの練習？",2,"…うん …家では、舟の上でやる …ここは、舟がない。階段だけ"]]],
  ["rfc_puppet",["…タルンが、影絵の人形くれた。私に似てる",["何てしゃべるの",1,"…しゃべらない …ほんとに、私みたい"],["見せて",1,"…（無表情の人形がイカを持っている写真） …イカのほうが、顔より似てる"],["動かしてみて",2,"…動かした。人形が「マネージャーさん、やさしい」って …私じゃない。人形が言った"]],["…マリが借りてった。人形、一日中しゃべってる",["何てしゃべってるの",1,"…「チャバーはみんなが大好き」 …言っていいって、言ってない"],["本当にそうなの？",2,"…人形が言った …でも、間違ってない"],["返してもらう？",1,"…まだ、マリが遊んでていい …人形のほうが、私より話すの上手"]]],
  ["rfc_oyster",["…ナーンロムから電話 …二時間。まだ切れない",["何の話？",1,"…貝の話 …それと、別の貝の話"],["チャバーもしゃべってる？",2,"…「うん」って、百十回言った …私と話すの、楽しいって"],["切ってもいいんだよ",1,"…切れない …やっと、ふたが開いたところ"]],["…新しいジムで寂しくないかって、聞かれた",["それで、寂しい？",2,"…ここは、波みたいにうるさいって答えた …よく眠れる"],["何て答えたの？",1,"…「うん」 …寂しくないほうの、うん。あの子、聞き分けた"],["遊びにおいでって誘ったら",1,"…誘った …貝、何袋持ってくか、聞かれた"]]],
  ["rfc_hair",["…サミラーが、くしをくれた。髪がかわいそうだって",["もうとかした？",1,"…くし、折れた …髪の勝ち"],["そのままの髪でいいよ",2,"…うん …海風が、とかしてくれる"],["マリに手伝ってもらう？",1,"…マリが十四本に編んだ …イカみたい"]],["…家に帰りたかったら、人魚の髪をなでるといいって。帰れるから",["帰りたいの？",2,"…遊びに行きたい …帰りたい、じゃない …ちがう言葉"],["一緒に遊びに行く？",2,"…行く …ジムの車で …いちばん水がきれいなとこ、連れてく"],["もうなでた？",1,"…自分の髪を、なでた …今は、ここにいたい"]]]]};
if(typeof CHAT!=="undefined"&&typeof RW_CHATS!=="undefined")for(const c in RF_CHATS){CHAT[c]=CHAT[c]||[];RF_CHATS[c].forEach((a,i)=>{if(!CHAT[c].some(x=>x.id===a[0]))CHAT[c].push({id:a[0],need:G=>rgdIn(G,c)&&rwWk(G,c)>=2+i*2,x:a.slice(1).map(q=>[q[0],q.slice(1)])});});}

/* the drawing kit (RMK) lives in src/mgart.js, shared with the camp's own mini-games */
/* v1.91.536 (Man, 24 Dec: "check every regional mini-game, lift the graphics and the play so they're pretty and more fun").
   The four champion mini-games, rebuilt on one full-height stage with the game's own pixel backgrounds and sprites. One verb each, no button mashing:
   RG_MAS hold and let go · RG_RKT stop the needle, then feed the rocket in the air · RG_SAIL steer through the karsts · RG_SING tap on the beat of a real tune.
   Same doors as before: RG_MAS.open(ids,done(q)) · RG_RKT.open(done(best),{title,who,mark}) · RG_SAIL.open(done(won),{storm}) · RG_SING.open(done(q),{bg}). */
/* ---------- 1) Baibua — traditional massage: a ring closes on the pressure point, tap as they meet (the same tap as v1.91.126; the hold-and-release of v536 was too different) ---------- */
const RG_MAS={st:null,N:6,DUR:1.15,el(){return document.getElementById("rgmas");},
 say:{p:{kati:"眠っちゃいそうです…",mali:"体がロティみたいにふわふわです～",rin:"張りが12パーセント下がりました",ploy:"…悪くない",fah:"わあ、疲れが飛んだ！"},
  s:{kati:"いたっ！ マネージャー！",mali:"マリ、ぺしゃんこになります～！",rin:"基準値を超える力です！",ploy:"…マッサージ？ それともKO？",fah:"ちょっと！ 優しくしてよ！"},
  w:{kati:"くすぐったいです、あはは",mali:"猫が歩いてるみたいです～",rin:"まだ筋に届いていません",ploy:"…もう押してる？",fah:"もう少し強くてもいいよ"}},
 line(k){const f=this.f();return this.say[k][f.id]||{p:"気持ちいいです",s:"いたっ！ 強すぎます",w:"ちょっと弱いです"}[k];},
 f(){const S=this.st;return G.F[S.ids[Math.min(S.i,S.ids.length-1)]];},
 open(ids,done){const L=ids.filter(id=>G.F[id]);if(!L.length){done&&done(null);return;}const el=RMK.shell("rgmas");this.st={ids:L,i:0,k:0,hit:{p:0,g:0,m:0},per:[],done,phase:"intro",combo:0,mood:"happy"};
  el.onclick=e=>{const b=e.target.closest("[data-ms]");if(!b)return;if(b.dataset.ms==="go")this.start();else if(b.dataset.ms==="end")this.close();};
  el.onpointerdown=e=>{if(!e.target.closest(".rmst,[data-mstap]"))return;const S=this.st;if(S&&S.phase==="play"){e.preventDefault();this.tap();}};el.oncontextmenu=e=>e.preventDefault();
  if(!this.kd){this.kd=e=>{const S=this.st;if(S&&S.phase==="play"&&(e.key===" "||e.key==="Enter")){e.preventDefault();if(!e.repeat)this.tap();}};document.addEventListener("keydown",this.kd);}
  RMK.music(this.st,"date");this.draw();RMK.loop(this);},
 draw(){const S=this.st;if(!S)return;const f=this.f();
  RMK.hud(this,S.phase==="end"?`<span class="sp"></span><b>ブア・ターサオ・スパ</b><span class="sp"></span>`:`<img id="msface" src="${faceSrc(f.id,S.mood)}" alt=""><span class="sp"><b>${esc(f.name)}</b><small id="mssay">疲労 ${Math.round(f.fatigue||0)}</small></span><span>お客さん <b>${Math.min(S.i+1,S.ids.length)}</b>/${S.ids.length}</span>`);
  if(S.phase==="intro"){RMK.pan(this,`<h3>タイ古式マッサージ</h3>`+RMK.who("baibua","happy","輪が筋の上の点に向かって縮んでいきます。ぴったり重なったら押してくださいね"));RMK.ctl(this,`<button class="btn primary" data-ms="go">始める ▸</button>`);}
  if(S.phase==="play"){RMK.pan(this,"");RMK.ctl(this,`<button class="btn primary" data-mstap>ツボを押す！</button>`);}
  if(S.phase==="end"){const R=S.res;RMK.pan(this,`<h3>${R.q>=.8?"力加減、ぴったりです！":R.q>=.5?"いいですよ。あと少し":"大丈夫です。ゆっくり覚えましょう"}</h3>${RMK.stars(R.q>=.8?3:R.q>=.5?2:1)}<div class="res"><span>ぴったり ${S.hit.p}</span><span>おしい ${S.hit.g}</span><span>ミス ${S.hit.m}</span></div><p class="center">${R.lines.join("<br>")}</p>`);RMK.ctl(this,`<button class="btn primary" data-ms="end">終わり ▸</button>`);}},
 start(){const S=this.st;S.phase="play";S.k=0;S.wait=0;S.got={p:0,g:0,m:0};S.mood="happy";S.pts=[.9,.82,.74,.66,.58,.5].map(u=>({u,st:""}));S.t0=performance.now()+500;this.draw();},
 dur(){return this.DUR-Math.min(2,this.st.i)*.06;},
 /* 0 when the ring appears, 1 when it sits on the point */
 u(now){const S=this.st;return (now-S.t0)/1000/this.dur();},
 tap(){const S=this.st;if(!S||S.phase!=="play"||S.wait)return;const now=performance.now(),u=this.u(now);if(u<.42)return;/* a stray early tap costs nothing */S.prs=now;const d=(u-1)*this.dur();this.grade(Math.abs(d)<.12?"p":Math.abs(d)<.27?"g":"m",d>0);},
 grade(g,hard){const S=this.st,p=S.pts[S.k];p.st=g;S.got[g]++;S.hit[g]++;S.combo=g==="m"?0:S.combo+1;S.wait=1;S.act={g,t:performance.now(),x:S.kx,y:S.ky};
  RMK.pop(this,S.kx,S.ky-52,g==="p"?(S.combo>2?`ぴったり ×${S.combo}`:"ぴったり！"):g==="g"?"惜しい":hard?"少し遅い":"少し早い",g);RMK.sfx(g==="p"?"whrise"+Math.min(8,S.combo):g==="g"?"ui":"miss");
  if(g!=="m")RMK.burst(S,S.kx,S.ky,g==="p"?22:10,g==="p"?["#ffd34d","#ff8ac0","#fff3b0"]:["#a8e67a","#e8ffd0"],150,180,.8,6);
  S.mood=g==="m"?(hard?"surprised":"flustered"):"happy";const F=document.getElementById("msface"),T=document.getElementById("mssay");if(F)F.src=faceSrc(this.f().id,S.mood);if(T)T.textContent=this.line(g==="m"?(hard?"s":"w"):"p");
  S.to=setTimeout(()=>{if(this.st!==S)return;S.wait=0;S.k++;S.t0=performance.now();if(S.k>=this.N)this.patientDone();},g==="m"?620:480);},
 patientDone(){const S=this.st;if(!S||S.phase!=="play")return;S.per.push({id:S.ids[S.i],q:(S.got.p+.6*S.got.g)/this.N});S.i++;if(S.i<S.ids.length){this.start();return;}this.finish();},
 finish(){const S=this.st,tot=S.per.length*this.N,q=(S.hit.p+.6*S.hit.g)/tot,lines=[];
  for(const P of S.per){const f=G.F[P.id];if(!f)continue;const fa=Math.round(8+16*P.q),mo=Math.round(2+4*P.q);f.fatigue=Math.max(0,(f.fatigue||0)-fa);f.morale=Math.min(100,(f.morale||0)+mo);lines.push(`${esc(f.name)} 疲労 −${fa} · 士気 +${mo}`);}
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
 who(){return this.st.who||"ペット兄ちゃん";},
 draw(){const S=this.st;if(!S)return;RMK.hud(this,`<span>ロケット <b>${Math.min(3,S.n+(S.phase==="show"||S.phase==="end"?0:1))||1}</b>/3</span><span class="sp center"><span>${S.phase==="fly"?"上昇中":"最高"} <b id="rkalt">${S.phase==="fly"?0:S.best}</b> m</span></span><span>目標 <b>${this.mk()}</b> m</span>`);
  const B=t=>`<button class="btn primary" data-rkhit>${t}</button>`;
  if(S.phase==="intro"){RMK.pan(this,`<h3>${esc(S.title||"父のロケットに点火")}</h3>`+RMK.who("tabtim","happy","ロケットがまっすぐ立ったらタップ、火薬が金の枠に届いたらもう一回だよ！ 空に上がったら、輪が重なるところでタップするともう少し伸びるよ"));RMK.ctl(this,`<button class="btn primary" data-rk="go">始める ▸</button>`);}
  else if(S.phase==="aim"){RMK.pan(this,"");RMK.ctl(this,B("角度を決める！"));}else if(S.phase==="pow")RMK.ctl(this,B("点火！"));else if(S.phase==="fly")RMK.ctl(this,B("火薬を足す！"));
  else if(S.phase==="show"){const s=S.shots[S.shots.length-1];RMK.pan(this,`<h3>${s.boom?"火薬の詰めすぎ。ロケットが途中で破裂した！":`${s.h} m走`}</h3>`+RMK.who("tabtim",s.boom?"flustered":s.h>=this.mk()?"happy":"surprised",s.line));RMK.ctl(this,`<button class="btn primary" data-rk="next">${S.n>=3?"結果を見る ▸":"次のロケット ▸"}</button>`);}
  else if(S.phase==="end"){const ok=S.best>=this.mk();RMK.pan(this,`<h3>${ok?(S.who?"目標達成！":"ペット兄ちゃんより高い！"):(S.who?"目標には届かず":"ペット兄ちゃんには届かず")}</h3>${RMK.stars(S.best>=this.mk()+50?3:ok?2:S.best>=this.mk()-70?1:0)}<div class="res">${S.shots.map((s,i)=>`<span>ロケット ${i+1}: ${s.boom?"破裂":s.h+" m"}</span>`).join("")}</div>`);RMK.ctl(this,`<button class="btn primary" data-rk="end">お祭りに戻る ▸</button>`);}},
 next(){const S=this.st;if(S.n>=3){S.phase="end";S.alt=0;S.fly=null;this.draw();RMK.sfx(S.best>=this.mk()?"level":"ui");return;}this.aim();},
 aim(){const S=this.st;Object.assign(S,{phase:"aim",t0:performance.now(),fly:null,alt:0,dx:0,P:[]});this.draw();},
 hit(){const S=this.st,now=performance.now();if(!S||now-(S.last||0)<140)return;S.last=now;
  if(S.phase==="aim"){S.lockAng=S.ang;S.phase="pow";S.t0=now;RMK.pop(this,S.W/2,S.H*.42,Math.abs(S.ang)<5?"まっすぐ！":Math.abs(S.ang)<13?"ほぼまっすぐ":"傾いてるよ",Math.abs(S.ang)<5?"p":Math.abs(S.ang)<13?"g":"m");RMK.sfx("choose");this.draw();}
  else if(S.phase==="pow"){const a=Math.abs(S.lockAng),p=S.pow,boom=p>95,pf=p<78?p/78*.8:p<=92?1:1-(p-92)/20;S.phase="fly";S.fly={t:0,boom,tgt:Math.round(330*Math.cos(a*Math.PI/180)**6*pf),ang:S.lockAng,B:[{t:1.35},{t:2.55}]};RMK.sfx("whlaunch");this.draw();}
  else if(S.phase==="fly"){const F=S.fly,b=F.B.find(b=>!b.g&&F.t>b.t-.55&&F.t<b.t+.3);if(!b||F.boom||F.done)return;const d=Math.abs(F.t-b.t);b.g=d<.12?"p":d<.26?"g":"m";const up=b.g==="p"?15:b.g==="g"?8:0;F.tgt+=up;F.kick=up?F.t:F.kick;RMK.pop(this,S.W/2+70,S.ry,up?`+${up} m`:"はずれ",b.g);RMK.sfx(up?"whflame":"miss");if(up)RMK.burst(S,S.rx,S.ry+40,26,["#ffd34d","#ff8a3a","#fff3b0"],220,120,.7,7);}},
 land(){const S=this.st,F=S.fly,h=F.boom?0:F.tgt,ok=h>=this.mk();const line=F.boom?"風が黒い煙を広場じゅうに運び、見物人は大笑いした":ok?"祭りの人たちみんなが、首が痛くなるほど見上げた":h>=180?"きれいに上がった。でも、空のてっぺんには届かない":Math.abs(F.ang)>20?"田んぼのほうへ傾いた。村の人たちが大慌てで逃げる":"少し上がっただけで力尽きた";
  S.shots.push({ang:F.ang,h,boom:F.boom,line});S.best=Math.max(S.best,h);S.n++;S.phase="show";this.draw();},
 step(dt,now){const S=this.st;S.dt=dt;const e=(now-(S.t0||now))/1000;
  if(S.phase==="aim")S.ang=Math.sin(e*(1.6+S.n*.35)*Math.PI)*38;
  if(S.phase==="pow")S.pow=(1-Math.cos(e*(1.1+S.n*.25)*Math.PI))/2*100;
  if(S.phase==="fly"){const F=S.fly;F.t+=dt;if(F.t>.45){if(F.boom){S.alt+=60*dt;if(F.t>1.25&&!F.done){F.done=F.t;RMK.sfx("kd");RMK.burst(S,S.rx,S.ry,60,["#ff8a3a","#ffd34d","#5a4a5a","#2a2030"],340,200,1.1,9);RMK.pop(this,S.rx,S.ry,"ドカーン！","p big");}}
     else{S.alt+=(F.tgt-S.alt)*(1-Math.exp(-dt*(F.t>3?1.9:1.05)));for(const b of F.B)if(!b.g&&F.t>b.t+.3)b.g="m";
      if(!F.pass&&S.alt>=this.mk()){F.pass=1;RMK.sfx("win");RMK.pop(this,S.W/2,S.H*.3,this.st.who?"目標達成！":"ペット兄ちゃんを超えた！","p big");}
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
  {const y=Y(this.mk());if(y>-20&&y<H+20){x.fillStyle="#9bf07a";for(let i=0;i<W/16;i++)x.fillRect(i*16+((t*20)%16)-16,y,9,3);x.font="700 15px 'Chakra Petch','IBM Plex Sans Thai',sans-serif";x.textAlign="right";x.lineWidth=4;x.strokeStyle="#120c22";const tx=`${this.who()} ${this.mk()} m`;x.strokeText(tx,W-10,y-8);x.fillText(tx,W-10,y-8);}}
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
     x.font="700 16px 'Chakra Petch','IBM Plex Sans Thai',sans-serif";x.textAlign="left";x.lineWidth=4;x.strokeStyle="#120c22";x.fillStyle="#ffe9b0";x.strokeText("火薬",bx,by-14);x.fillText("火薬",bx,by-14);if(Math.random()<S.pow/130)(S.P=S.P||[]).push({x:cx+(Math.random()-.5)*20,y:gy+24,vx:(Math.random()-.5)*110,vy:-20,g:-20,l:.8,t:0,c:"#c9bfd8",s:8});}}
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
  if(S.phase==="intro"){RMK.hud(this,`<span class="sp center"><b>${S.storm?"ラーワイの嵐を越えて":"ヨットでギャングの船を誘い出す"}</b></span>`);RMK.pan(this,`<h3>${S.storm?"ラーワイの嵐を越えて":"ヨットでギャングの船を誘い出す"}</h3>`+RMK.who("chaba","happy",S.storm?"…雨がひどい。岩も前より多い。左右のボタンか、指でなぞってよけて。風が来たら「帆を張る」。兄さんが無線で道を教えてくれる":"…左右のボタンか、指でなぞって岩をよけて。風が来たら「帆を張る」。貝がらも拾って。向こうの船は重い。追いつけない")+`<p class="center meta">ギャングの船に追いつかれるな！ 残り ${this.tt()} 秒</p>`);RMK.ctl(this,`<button class="btn primary" data-sl="go">船を出す ▸</button>`);}
  else if(S.phase==="play"){RMK.hud(this,`<span>距離</span><div class="rmbar" id="slbar"><b id="slgap"></b></div><span><b id="slt">${this.tt()}</b> 秒</span>`);RMK.pan(this,"");RMK.ctl(this,`<button class="btn" data-sd="-1" aria-label="左に曲がる">◀ 左</button><button class="btn" id="slsail" data-slsail>帆を張る</button><button class="btn" data-sd="1" aria-label="右に曲がる">右 ▶</button>`);}
  else if(S.phase==="end"){const st=S.win?(S.hits<=1&&S.sh>=18?3:S.hits<=3?2:1):0;RMK.hud(this,`<span class="sp center"><b>${S.win?"逃げ切った":"追跡終了"}</b></span>`);
   RMK.pan(this,`<h3>${S.win?(S.storm?"スピードボートを誘い出した！":"ギャングの船が岩場にぶつかった！"):(S.storm?"嵐が強すぎる…":"ギャングの船に追いつかれた…")}</h3>${RMK.stars(st)}<p class="center">${S.win?"スピードボートは岩場に突っ込み、スクリューが壊れた。チャバーの帆船は、のんびりと通り過ぎていった":"岩場を抜ける前にギャングの船が迫ってきた。そのとき、湾の端に水上警察の灯りが見えた"}</p><div class="res"><span>貝がら ${S.sh}</span><span>ニアミス ${S.near}</span><span>岩に衝突 ${S.hits}</span></div>`);
   RMK.ctl(this,(S.win?"":`<button class="btn" data-sl="again">もう一度</button>`)+`<button class="btn primary" data-sl="end">次へ ▸</button>`);}},
 start(){const S=this.st;Object.assign(S,{phase:"play",X:0,vx:0,dir:0,goal:null,gap:60,t:0,rocks:[],shells:[],gust:null,nr:.2,ng:3,ns:1.2,path:0,hits:0,near:0,sh:0,gusts:0,boost:0,shake:0,fin:null,P:[]});this.draw();},
 F0:.82,C:2,
 step(dt,now){const S=this.st;S.dt=dt;S.shake=Math.max(0,(S.shake||0)-dt);
  if(S.phase==="out"){S.fin+=dt;S.scroll+=dt*(S.win?9:4);for(const r of S.rocks)r.d-=9*dt;S.rocks=S.rocks.filter(r=>r.d>1.05);/* v1.91.538: rocks that had gone past the camera came back as ghosts in the sky */if(S.win&&S.fin>1.05&&!S.bang){S.bang=1;S.shake=.5;RMK.sfx("kd");RMK.burst(S,S.gx,S.gy,70,["#ffd34d","#ff8a3a","#e8f7ff","#8a7a6a","#3a2a3a"],420,420,1.3,10);RMK.pop(this,S.gx,S.gy-50,"ドシーン！","p big");}
   if(S.fin>(S.win?2.6:1.7)){S.phase="end";this.draw();RMK.sfx(S.win?"win":"lose");}return;}
  if(S.phase!=="play"){S.scroll+=dt*4;return;}
  S.t+=dt;const t=S.t,v=(10.5+t*.16)*(S.boost>0?1.3:1);S.scroll+=v*dt;S.boost=Math.max(0,S.boost-dt);
  let w=S.dir;if(S.goal!=null){const q=S.goal-S.X;w=Math.max(-1,Math.min(1,q*7));}S.vx+=(w*1.75-S.vx)*Math.min(1,dt*9);S.X=Math.max(-1.05,Math.min(1.05,S.X+S.vx*dt));
  if(t>=S.nr&&t<this.tt()-2){S.path=Math.max(-.8,Math.min(.8,S.path+(Math.random()-.5)*1.1));const n=S.storm&&Math.random()<.2?2:1;for(let i=0;i<n;i++){let X=0,k=0;do{X=Math.random()*2.3-1.15;}while(Math.abs(X-S.path)<.42&&k++<12);S.rocks.push({X,d:27,r:.15+Math.random()*.1,k:Math.floor(Math.random()*3),in:1});}
   for(const s of [-1,1])if(Math.random()<.8)S.rocks.push({X:s*(1.6+Math.random()*2.6),d:28,r:.3+Math.random()*.25,k:Math.floor(Math.random()*3)});S.nr=t+Math.max(.55,1.05-t*.014)*(S.storm?.9:1);}
  if(t>=S.ns&&t<this.tt()-3){for(let i=0;i<3;i++)S.shells.push({X:S.path,d:27+i*2.4});S.ns=t+2.1;}
  if(t>=S.ng&&!S.gust&&t<this.tt()-3){S.gust={X:0,d:27,L:9};S.ng=t+4.4+Math.random()*1.2;}
  const bd=this.C/this.F0;for(const r of S.rocks){const p=r.d;r.d-=v*dt;if(r.in&&!r.hit&&p>bd-.35&&r.d<=bd+.25){const q=Math.abs(r.X-S.X);if(q<r.r+.13){r.hit=1;r.near=1;S.hits++;S.gap-=11;S.shake=.35;S.vx=(S.X>=r.X?1:-1)*1.6;RMK.sfx("whthud");RMK.pop(this,this.sx(S.X),S.by-90,"岩に当たった！","m");RMK.burst(S,this.sx(S.X),S.by,28,["#e8f7ff","#9be0ff","#c9bfa8"],300,520,.8,7);}
     else if(r.d<bd-.2&&!r.near&&q<r.r+.27){r.near=1;S.near++;S.gap=Math.min(100,S.gap+2);RMK.pop(this,this.sx(S.X)+50,S.by-70,"あぶない！","g");RMK.sfx("tick");}}}
  S.rocks=S.rocks.filter(r=>r.d>1.05);
  for(const s of S.shells){s.d-=v*dt;if(!s.got&&s.d<bd+.4&&s.d>bd-.5&&Math.abs(s.X-S.X)<.24){s.got=1;S.sh++;S.gap=Math.min(100,S.gap+2.5);try{AU.coin&&AU.coin(S.sh%8);}catch(e){}RMK.burst(S,this.sx(s.X),S.by-20,10,["#ffd34d","#ffc2dc","#fff"],170,200,.6,6);}}S.shells=S.shells.filter(s=>s.d>1.1&&!s.got);
  let hot=false;if(S.gust){S.gust.d-=v*dt;if(S.gust.d+S.gust.L<bd)S.gust=null;else hot=S.gust.d<bd+.5;}if(hot!==S.hot){S.hot=hot;const b=document.getElementById("slsail");if(b){b.classList.toggle("hot",hot);b.textContent=hot?"帆を張れ！":"帆を張る";}}
  S.gap=Math.min(100,S.gap+(S.boost>0?7:-(S.storm?2.6:2.7))*dt);const g=document.getElementById("slgap"),B=document.getElementById("slbar"),T=document.getElementById("slt");if(g)g.style.width=Math.max(0,S.gap)+"%";if(B)B.classList.toggle("low",S.gap<30);if(T)T.textContent=Math.max(0,Math.ceil(this.tt()-t));
  if(S.storm&&t>(S.nl||4)){S.nl=t+5+Math.random()*4;S.fl=.3;RMK.sfx("whthud");}S.fl=Math.max(0,(S.fl||0)-dt);
  if(S.gap<=0||t>=this.tt())this.finish(S.gap>0);},
 sail(){const S=this.st;if(!S||S.phase!=="play")return;if(!S.hot||!S.gust){RMK.sfx("miss");return;}S.gust=null;S.hot=false;S.boost=1.9;S.gusts++;S.gap=Math.min(100,S.gap+9);const b=document.getElementById("slsail");if(b){b.classList.remove("hot");b.textContent="帆を張る";}RMK.sfx("whlaunch");RMK.pop(this,this.sx(S.X),S.by-130,"風をつかんだ！","p");},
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
 hate:["きれいだけど戦えない","アイドルがなんでムエタイ？","歌だけ歌ってろ。ムエタイに来るな","顔だけで売ってる","スポンサーに同情する"],
 cheer:[["メイベル","アリシアがんばれ！！一緒に盛り上げよう！","m"],["ミニー","私の友だちに絡むやつ、ダンク決めるよ！","m"],["ファン","声が最高ーー","c"],["ファン","本物のムエタイのお姫様","c"],["ファン","まだ歌ってくれてありがとう","c"],["メイベル","Sportygalは仲間を見捨てない！","m"]],
 chart(){const s=60/this.BPM/2,N=[];let l=0,pv=0;this.MEL.forEach((m,i)=>{if(!m||i%2)return;/* off-beat notes sing themselves while she is steady */if(pv)l=m>pv?1:m<pv?0:1-l;pv=m;N.push({t:this.LEAD+i*s,l,m,i});if(i===96)N.push({t:this.LEAD+i*s,l:1-l,m:m-5,i});});return N;},
 open(done,opt){const el=RMK.shell("rgsing");this.st={phase:"intro",done,bg:opt&&opt.bg||"tvstudio",p:0,g:0,m:0,combo:0,best:0,view:1200,feedN:0,fl:[0,0]};["alicia_casual","alicia_casual_pout","npc_mabelle","npc_minnie","npc_mabelle_excited","npc_minnie_smirk"].forEach(k=>img(k+".webp"));
  el.onclick=e=>{const b=e.target.closest("[data-sg]");if(!b)return;const a=b.dataset.sg;if(a==="go"||a==="again")this.start();else if(a==="end")this.close();};
  el.onpointerdown=e=>{const S=this.st;if(!S||S.phase!=="play")return;const b=e.target.closest("[data-ln]");if(b){e.preventDefault();this.tap(+b.dataset.ln);}else if(e.target.closest(".rmst")){e.preventDefault();const r=RMK.q(this,".rmst").getBoundingClientRect();this.tap(e.clientX-r.left<r.width/2?0:1);}};
  if(!this.kd){this.kd=e=>{const S=this.st;if(!S||S.phase!=="play"||e.repeat)return;const k=e.key.toLowerCase();if(k==="f"||k==="arrowleft")this.tap(0);else if(k==="j"||k==="arrowright")this.tap(1);};document.addEventListener("keydown",this.kd);}
  this.st.pm0=1;RMK.music(this.st,null);this.draw();RMK.loop(this);},
 draw(){const S=this.st;if(!S)return;RMK.hud(this,`<span>LIVE <b id="sgv">${S.view.toLocaleString()}</b> 人が視聴中</span><span class="sp"></span><span>コンボ <b id="sgc">${S.combo}</b></span>`);
  if(S.phase==="intro"){RMK.pan(this,`<h3>Sportygalライブ · アリシアとデュエット</h3>`+RMK.who("alicia","sad","…音符が線に届いたら、左か右をタップして。音符は全部、私の声。あなたが外さなければ、私も外さない"));RMK.ctl(this,`<button class="btn primary" data-sg="go">ライブ開始 ▸</button>`);}
  else if(S.phase==="play"){RMK.pan(this,"");RMK.ctl(this,`<button class="btn" data-ln="0">左</button><button class="btn" data-ln="1">右</button>`);const f=RMK.q(this,".rmfx");f.innerHTML=`<div class="rmfeed" id="sgfeed"></div>`;}
  else if(S.phase==="end"){const q=S.q;RMK.pan(this,`<h3>${q>=.8?"今年いちばんの配信！":q>=.5?"歌いきった":"声は震えた。でも最後まで歌った"}</h3>${RMK.stars(q>=.8?3:q>=.6?2:q>=.35?1:0)}<div class="res"><span>完璧 ${S.p}</span><span>いいね ${S.g}</span><span>ミス ${S.m}</span><span>最大コンボ ${S.best}</span></div><p class="center">最高視聴者数 ${S.peak.toLocaleString()}人</p>`);RMK.ctl(this,(q<.6?`<button class="btn" data-sg="again">もう一回歌う</button>`:"")+`<button class="btn primary" data-sg="end">ライブ終了 ▸</button>`);}},
 start(){const S=this.st;try{AU.init&&AU.init();AU.resume&&AU.resume();}catch(e){}Object.assign(S,{phase:"play",notes:this.chart(),t0:performance.now(),p:0,g:0,m:0,combo:0,best:0,view:1200,peak:1200,feedN:0,sq:-4,P:[],hp:[],fl:[0,0],cd:9});try{if(AU.ctx){S.bus&&S.bus.disconnect();S.bus=AU.ctx.createGain();S.bus.gain.value=SETTINGS.music===false?0:.55;S.bus.connect(AU.master);}}catch(e){}this.draw();for(let i=0;i<2;i++)this.feed(this.hate[i],"h","コメント");},
 hz:n=>440*Math.pow(2,(n-69)/12),
 /* backing: kick, clap, hats, bass and a sparkling arp; the tune itself is only hinted until the player sings it */
 band(S,now){const c=AU.ctx;if(!c||!S.bus||AU.muted)return;const s=60/this.BPM/2,at=t=>c.currentTime+(t-now);while(this.LEAD+S.sq*s<now+.14){const i=S.sq++,t=Math.max(c.currentTime+.005,at(this.LEAD+i*s)),b=S.bus;if(i<0){if(i%2===0)AU.tone(t,{f:i===-2?1320:990,type:"square",dur:.05,peak:.2,bus:b});continue;}if(i>100)continue;const bar=Math.floor(i/8),k=i%8,ch=this.CH[Math.min(12,bar)],hot=bar>=8;
   if(i<97){if(k===0||k===4||(hot&&k===3))AU.tone(t,{f:130,to:45,dur:.14,peak:.75,bus:b});if(k===2||k===6)AU.noiseHit(t,{f:1900,type:"bandpass",q:.8,dur:.12,peak:.5,bus:b});AU.noiseHit(t,{f:7500,type:"highpass",dur:.035,peak:k%2?.2:.1,bus:b});
    AU.tone(t,{f:this.hz(ch[0]-(k%4===3?-12:0)),type:"triangle",dur:s*.9,peak:.42,bus:b});AU.tone(t,{f:this.hz(ch[1+(k%3)]+(hot?12:0)),type:"square",dur:s*.5,peak:.06,bus:b});AU.tone(t+s/2,{f:this.hz(ch[1+((k+1)%3)]+12),type:"square",dur:s*.4,peak:.04,bus:b});if(k===0)for(const n of ch.slice(1))AU.tone(t,{f:this.hz(n),type:"sawtooth",dur:s*7,peak:.028,bus:b});}
   else if(i===97)for(const n of this.CH[12])AU.tone(t,{f:this.hz(n),type:"triangle",dur:1.6,peak:.14,bus:b});
   const m=this.MEL[i];if(m){AU.tone(t,{f:this.hz(m),type:"sine",dur:s*1.2,peak:.09,bus:b});if(i%2&&S.combo>0){AU.tone(t,{f:this.hz(m),type:"square",dur:.26,peak:.14,bus:b});}}}},
 voice(n,k){try{const c=AU.ctx,S=this.st;if(!c||!S.bus||AU.muted)return;const t=c.currentTime+.004,d=k==="p"?.42:.3,f=this.hz(n.m);AU.tone(t,{f,type:"square",dur:d,peak:.17,bus:S.bus});AU.tone(t,{f:f*1.006,type:"sawtooth",dur:d,peak:.07,bus:S.bus});if(k==="p"){AU.tone(t,{f:f*2,type:"triangle",dur:d*.9,peak:.1,bus:S.bus});if(S.combo>=10)AU.tone(t,{f:this.hz(n.m-4),type:"square",dur:d,peak:.06,bus:S.bus});}}catch(e){}},
 tap(l){const S=this.st;if(!S||S.phase!=="play")return;S.fl[l]=.16;const now=(performance.now()-S.t0)/1000;let b=null;for(const n of S.notes)if(!n.done&&n.l===l&&Math.abs(n.t-now)<.26&&(!b||Math.abs(n.t-now)<Math.abs(b.t-now)))b=n;if(!b)return;b.done=1;this.grade(Math.abs(b.t-now)<.09?"p":"g",b);},
 grade(k,n){const S=this.st;S[k]++;const lx=this.lx(n.l,1),y=S.jy||200;if(k==="m"){S.combo=0;S.view=Math.max(300,S.view-180);this.feed(this.hate[S.m%this.hate.length],"h","コメント");RMK.pop(this,lx,y-20,"ミス","m");S.sad=1.2;}
  else{S.combo++;S.best=Math.max(S.best,S.combo);S.view+=(k==="p"?260:140)*(S.combo>=10?3:1);this.voice(n,k);RMK.pop(this,lx,y-26,k==="p"?"パーフェクト！":"グッド",k);RMK.burst(S,lx,y,k==="p"?16:8,n.l?["#9be0ff","#fff","#4ea8ff"]:["#ffd34d","#fff","#ff9a3a"],210,320,.6,6);S.hp.push({x:.12+Math.random()*.76,t:0,s:1.2+Math.random()});if(S.combo%4===0){const c=this.cheer[(S.combo/4-1)%this.cheer.length];this.feed(c[1],c[2],c[0]);}if(S.combo===10){RMK.pop(this,S.W/2,S.sy+(S.H-S.sy)*.45,"息ぴったり！ 視聴者 ×3","p big");RMK.sfx("whup");}}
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
 north:[{n:"チェンマイ市内、ワローロット市場の近く",c:1200000,dem:1.5,up:1.4,onl:1.3,fly:.5,tour:1.2,cap:{class:5,ring:3,yard:1,dorm:2},tip:"ここは一日中人が通りますよ。でも家賃が高くて、練習場も狭いんです"},
  {n:"チェンマイ–ランパーン スーパーハイウェイ沿い",c:600000,dem:1,up:1,onl:1,fly:1,tour:.8,cap:{class:4,ring:3,yard:2,dorm:3},tip:"大きな道沿いだから、毎日ジムの看板を見てもらえますよ。高くも安くもない、ちょうどいいところです"},
  {n:"山のふもとの村、メーリム",c:250000,dem:.6,up:.7,onl:.6,fly:1.3,tour:.9,cap:{class:3,ring:2,yard:3,dorm:4},tip:"空気がよくて広くて、毎朝山まで走れますよ。でも習いに来る人は少なめですね"}],
 isan:[{n:"コラート市内、ヤーモー像の近く",c:1100000,dem:1.5,up:1.4,onl:1.3,fly:.5,tour:.7,cap:{class:5,ring:3,yard:1,dorm:2},tip:"町のど真ん中だよ！人はいっぱい、でも土地代もいっぱい！"},
  {n:"ミットラパープ通り沿い",c:550000,dem:1,up:1,onl:1,fly:1,tour:.6,cap:{class:4,ring:3,yard:2,dorm:3},tip:"一日に千台は車が通るからね、うちの看板、ばっちり見えるよ！"},
  {n:"田んぼの真ん中の村、ピマーイ",c:220000,dem:.6,up:.7,onl:.6,fly:1.3,tour:.8,cap:{class:3,ring:2,yard:3,dorm:4},tip:"農家の子は丈夫だよ、練習で文句なんか言わない！でも習いに来る人はちょっと少ないかな"}],
 central:[{n:"ロッブリー市内、プラ・プラーン・サームヨートの近く",c:1000000,dem:1.4,up:1.4,onl:1.2,fly:.6,tour:1.3,cap:{class:5,ring:3,yard:1,dorm:2},tip:"観光客がとても多いです。猿もとても多いです。グローブを置きっぱなしにしないでくださいね"},
  {n:"アユタヤ、パホンヨーティン通り沿い",c:650000,dem:1.1,up:1,onl:1,fly:1,tour:1,cap:{class:4,ring:3,yard:2,dorm:3},tip:"バンコクから来やすい場所です。働いている人も、仕事帰りに寄れますよ"},
  {n:"川沿いの村、バーンパイン",c:260000,dem:.6,up:.7,onl:.6,fly:1.3,tour:.8,cap:{class:3,ring:2,yard:3,dorm:4},tip:"静かで、思いきり練習できます。ただ、雨季は練習場まで水が来るかもしれません"}],
 south:[{n:"プーケット旧市街",c:1400000,dem:1.5,up:1.5,onl:1.3,fly:.5,tour:1.7,cap:{class:5,ring:3,yard:1,dorm:2},tip:"外国人が一日中歩いてるさ。外国人向けコースはいくらでも売れる。けど土地代は目が回るほど高い"},
  {n:"テープカサットリー通り沿い",c:700000,dem:1,up:1,onl:1,fly:1,tour:1.2,cap:{class:4,ring:3,yard:2,dorm:3},tip:"空港と町のちょうど間さ。どこへ行くのも楽だよ"},
  {n:"漁師の村、ラワイ",c:300000,dem:.6,up:.7,onl:.6,fly:1.3,tour:1.3,cap:{class:3,ring:2,yard:3,dorm:4},tip:"毎朝砂浜を走れば、足が鉄みたいになるさ。人は少なめだけど、静かな場所を探してる外国人には人気だよ"}]};
const BR_FAC={class:{n:"講習場",c:[0,150000,280000,450000,650000],d:"レベルごとに生徒を10人受け入れられる"},
 ring:{n:"リング",c:[150000,300000,500000],d:"支部の選手が勝ちやすくなる · 支部の名声が早く上がる"},
 yard:{n:"練習場",c:[90000,200000,380000],d:"支部の選手が早く強くなる"},
 dorm:{n:"選手寮",c:[120000,250000,400000,600000],d:"レベルごとに支部の選手が2人住める"}};
const BR_ROLE={mgr:{n:"支部マネージャー",base:4000,d:"お金と全体のことを見る · 優秀だと方針の効果が上がり、もめ事が減る"},
 coach:{n:"トレーナー",base:3500,d:"支部の選手を育て、新しい選手を探してくる"},
 teacher:{n:"コース講師",base:3000,d:"一般の生徒に教える · 講師がいないと生徒はほとんど来ない"}};
const BR_TRAIT={mgr:[{k:"stingy",n:"けち",d:"支部の費用 −10%、でもジムの人がよく文句を言う"},{k:"social",n:"口がうまい",d:"宣伝の効果 +20%"},{k:"sloppy",n:"忘れっぽい",d:"給料は安いが、もめ事が多い"},{k:"steady",n:"穏やか",d:"ジムの士気が下がりにくい"}],
 coach:[{k:"hot",n:"短気",d:"選手の成長 +20%、でもけがをしやすい"},{k:"kind",n:"優しい",d:"選手がけがをしにくく、士気も高い"},{k:"scout",n:"目利き",d:"腕のいい選手をよく見つけてくる"},{k:"old",n:"昔ながらの先生",d:"伝統の技を教える。選手が少し勝ちやすくなる"}],
 teacher:[{k:"eng",n:"英語が話せる",d:"外国人向けコースを売れる"},{k:"fun",n:"教え方が楽しい",d:"生徒が長く続き、口コミが広がる"},{k:"kids",n:"子どもの扱いが上手",d:"子どもクラスの効果 +30%"},{k:"strict",n:"厳しい",d:"受講料を上げられるが、生徒は少し減る"}]};
/* standing orders: they stay until changed, and grow into full effect over about six weeks */
const BR_ORD={online:{n:"ネット宣伝に力を入れる",d:"支部の名声と入会希望者が増える · 広告費 ฿2,500/週 · 町なかで効果大",cost:2500},
 flyer:{n:"村じゅうにチラシを配る",d:"入会希望者が少しずつ増える · ฿500/週 · 村で効果大",cost:500},
 drill:{n:"選手の育成に力を入れる",d:"支部の選手が早く強くなる · 生徒は少し減る",cost:0},
 foreign:{n:"外国人向けコースに力を入れる",d:"受講料が大きく上がる · 英語が話せる講師が必要 · 観光地の近くで効果大",cost:0},
 kids:{n:"安い子どもクラスを開く",d:"生徒は多く、受講料は安い · ときどき才能のある子が選手になる",cost:0},
 fight:{n:"選手を頻繁に試合へ出す",d:"賞金と名声が入る · 選手がけがをしやすくなる",cost:0},
 save:{n:"節約する",d:"費用 −20% · 士気と生徒が少しずつ減る",cost:0}};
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
const BR_SKP=[{id:"rk_jab",name:"ジャブ連打",k:"atk",w:"punch"},{id:"rk_mid",name:"ミドルキック",k:"atk",w:"kick"},{id:"rk_knee",name:"弧のヒザ",k:"atk",w:"knee"},{id:"rk_elb",name:"バックヒジ",k:"atk",w:"elbow"},{id:"rk_guard",name:"堅いガード",k:"def"},{id:"rk_wind",name:"鉄の肺",k:"rec"}];
const BR_FST=["pressure","power","inside","counter","footwork"];
function brReal(G,B,f){if(f.id&&G.F[f.id])return G.F[f.id];const sd=(G.seed||1)+stableHash(B.r+":"+(f.f||0)+":"+(f.joined||0)+":"+(f.home||""));const rng=mulberry32(sd);
  const id=f.id||("br_"+B.r+"_"+sd.toString(36)),lvl=Math.max(4,Math.min(18,(f.sk||2)*2));
  const x=baseFighter(id,{...mkNPC(id,brName(f,B.r),rng()<.5?"A":"B",lvl,rng,(f.f||0)),camp:"branch"});x.camp="branch";x.fixLv=1;
  x.potBase=Math.round((lvl+6+rng()*7)*2)/2;x.potential=x.potBase;x.gymName=`シリチャイジム支部：${RG[B.r].name}`;x.met=true;x.fatigue=0;x.morale=70;
  x.sprite=ROAD_DEST[f.home]?"rgp_"+f.home:"rgp_"+RG[B.r].prov[0];x.tintHue=Math.floor(rng()*360);x.fstyle=BR_FST[Math.floor(rng()*BR_FST.length)];
  x.nlsk=[{...BR_SKP[Math.floor(rng()*BR_SKP.length)],r:2}];x.rec.w=f.w||0;x.rec.l=f.l||0;x.lvl=powLv(x);G.F[id]=x;f.id=id;return x;}
const brGone=(G,f)=>{const x=f&&f.id&&G.F[f.id];if(x){x.camp="npc";x.gymName=null;}};
const brSk=x=>Math.round(ovr(x.a)/2*10)/10;

/* ---------- opening ---------- */
function brBuy(G,r,i){const L=BR_LOC[r]&&BR_LOC[r][i];if(!L||!brCanOpen(G,r))return false;const lc=brLandC(r,i);if(G.cash<lc)return false;G.cash-=lc;
  brAll(G)[r]={r,loc:i,open:gameWeek(G),fac:{class:1,ring:0,yard:0,dorm:0},staff:{},ord:[],rep:Math.round(brMainRep(G)*.15),mood:60,stu:0,fighters:[],log:[],mon:{inc:0,out:0,w:0,l:0},hist:[],spent:lc,lastEv:gameWeek(G),lastVisit:-99};
  const B=G.branch[r];brLog(B,`土地を購入：${L.n}、シリチャイジム支部を開設：${RG[r].name}`,"good");G.rep+=1;return true;}
function brFacBuy(G,r,k){const B=brOf(G,r),F=BR_FAC[k];if(!B||!F)return false;const lv=B.fac[k]||0,cap=brLoc(B).cap[k];if(lv>=cap)return false;const c=F.c[lv];if(G.cash<c)return false;
  G.cash-=c;B.fac[k]=lv+1;B.spent=(B.spent||0)+c;brLog(B,`${F.n}が次のレベルに ${lv+1}`,"good");return true;}
function brHire(G,r,role,i){const B=brOf(G,r);if(!B)return false;const c=brCand(G,B,role)[i];if(!c||G.cash<BR_HIRE)return false;G.cash-=BR_HIRE;B.staff[role]={...c,since:gameWeek(G)};const j=B.cand[role].l.indexOf(c);if(j>=0)B.cand[role].l.splice(j,1);
  brLog(B,`雇う${brName(c,r)}→${BR_ROLE[role].n}`,"good");return true;}
function brFire(G,r,role){const B=brOf(G,r),s=B&&brStaff(B,role);if(!s)return false;if(s.nm)(B.gone=B.gone||[]).push(s.nm);brLog(B,`${brName(s,r)}が退任${BR_ROLE[role].n}`);delete B.staff[role];B.mood=Math.max(0,B.mood-5);return true;}
function brOrdSet(G,r,slot,k){const B=brOf(G,r);if(!B||slot>=brSlots(B))return false;if(k&&!BR_ORD[k])return false;B.ord=B.ord||[];
  if(k&&B.ord.some((o,j)=>o&&o.k===k&&j!==slot))return false;const cur=B.ord[slot];if(cur&&cur.k===k)return true;B.ord[slot]=k?{k,t:0}:null;
  if(k)brLog(B,`の新しい方針：${BR_ORD[k].n}`);return true;}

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
      if(typeof dsRec==="function"){const how=FR&&FR.type||"判定",rd=FR&&FR.round||3;dsRec(G,x,opp,won?"W":"L",how,rd);if(!tmp)dsRec(G,opp,x,won?"L":"W",how,rd);}
      if(tmp)delete G.F[tmp];x.form=[...(x.form||[]),won?"W":"L"].slice(-5);
      if(won){f.w++;x.rec.w++;fw++;purse+=4000+Math.round(f.sk*700);B.rep=Math.min(60,B.rep+.4);if(Math.random()<.25)brLog(B,brLine("win",G,B,f),"good");}
      else{f.l++;x.rec.l++;fl++;purse+=1500;B.rep=Math.max(0,B.rep-.1);}
      if(Math.random()<(.06+eFi*.06)*(coach&&coach.tr==="hot"?1.4:coach&&coach.tr==="kind"?.6:1)){f.inj=2+brRnd(4);brLog(B,`${brName(f,B.r)}がけが。休養 ${f.inj}週`,"bad");}}}
  inc+=purse;
  if(coach&&F.length<brDorm(B)&&Math.random()<.12+(coach.tr==="scout"?.12:0)+eKid*.1){const f=brFighter(G,B,1.5+Math.random()*2+coach.sk*.3+(coach.tr==="scout"?1:0));F.push(f);brReal(G,B,f);brLog(B,`${brName(f,B.r)}が支部の選手に応募してきた`,"good");}
  while(F.length>brDorm(B)){const f=F.pop();brGone(G,f);brLog(B,`の寮が足りず、${brName(f,B.r)}がほかのジムへ移った`,"bad");}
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
 online:["支部の選手がサンドバッグを蹴るスロー動画が、数万回再生された","支部のページに、一晩中コースの値段の問い合わせが来た","バンテージの巻き方の生配信を、百人近くが同時に見ていた"],
 flyer:["今回のチラシはテーウおばさんのソムタム屋に貼られて、三人から電話が来た","ジムの子が自転車で、路地という路地にチラシを配りきった","チラシが飛んで寺の屋根に張りついた。和尚さんが拾って届けてくれた"],
 drill:["トレーナーが、毎朝の走り込みを五キロ増やした","ジムのみんなで、暗くなるまでミット蹴り","支部の選手がペアで練習し、グローブの音が路地じゅうに響いた"],
 foreign:["外国人の生徒が、ワイクルーでは何を唱えるのかと聞いてきた","講師が、クラスの前に必ず観光客に「サワディークラップ」を言わせている","日本人の生徒が、三週間続けて習いに来ている"],
 kids:["子どもクラスがにぎやかすぎて、隣の店に少し静かにと頼まれた","小学生の一人がミットを強く蹴って、先生が思わず振り返った","子どもを待つお母さんたちが、自分たちで物の売り買いを始めた"],
 fight:["支部の選手が、三晩続けて縁日の試合に出た","トレーナーが選手を車いっぱいに乗せて、よその郡の会場へ行った"],
 save:["マネージャーが、電気代の節約で扇風機を半分止めた","破れたサンドバッグは買わずに、自分たちで縫って直した"],
 any:["トレーナーが、リングで寝ている猫のせいでアレルギーに。練習は駐車場でやることに","新入りが一週間、グローブを左右逆につけていた。誰も言えなかった","ジムの大きな扇風機がクラスの途中で壊れ、全員汗だく",
  "誰かがジムの裏に鶏を預けていった。毎朝四時に鳴く","八キロやせた生徒が、お菓子を持ってきてジムのみんなにごちそうした","大雨で、リングの角の上が雨漏りした",
  "親御さんがお礼に来た。ムエタイを始めて、子どものゲーム漬けが直ったという","ジムの前の食堂に「選手弁当」が加わった","看板の文字が一つ落ちて、一週間ずっと読み間違えられた","路地じゅうが停電。スマホの明かりで練習した"],
 north:["朝がだんだん寒くなり、トレーナーがみんなに生姜湯を作ってくれた","近所の人に誘われて、寺の大きなお祭りを手伝いに行った","生徒がサイウアを、ジムのみんなに持ってきてくれた"],
 isan:["隣の法事のモーラムが大きすぎて、そのリズムでパンチが打てる","大雨で、ジムの裏の田んぼが池になった","村の人たちが、もち米と焼き鳥をジムのみんなにごちそうしてくれた"],
 central:["プラーンの猿に、バンテージを一巻き盗まれた","観光客がジムの前で写真を撮り、ミットを蹴らせてほしいと言った","クラスの途中で、長い尾の船が大きな音で通っていった"],
 south:["海風が強くて、ジムの看板が傾いた","外国人の生徒が日焼けで全身真っ赤になり、練習に来られなくなった","漁師さんが、焼きイカをジムのみんなに持ってきてくれた"],
 win:["{f}が二ラウンドでKO勝ち。市場は一週間その話で持ちきり","{f}が縁日の会場で大差の判定勝ち","{f}がよその県での初試合に勝った"]};
function brLine(k,G,B,f){for(let i=0;i<6;i++){const t=brLine1(k,G,B,f);if(!(B.log||[]).slice(0,6).some(l=>l.t===t))return t;}return brLine1(k,G,B,f);}
function brLine1(k,G,B,f){const O=(B.ord||[]).filter(o=>o&&brEff(B,o.k)>.3).map(o=>o.k);const pool=k?BR_LINES[k]:Math.random()<.35&&O.length?BR_LINES[O[brRnd(O.length)]]:Math.random()<.35?BR_LINES[B.r]:BR_LINES.any;
  return pool[brRnd(pool.length)].replace("{f}",f?brName(f,B.r):"");}

/* ---------- events (one decision; unanswered → a neutral outcome) ---------- */
function brEvent(G,B){if((G.mail||[]).some(m=>m.ev==="br"&&!m.done&&!m.expired))return;const mgr=brStaff(B,"mgr"),best=(B.fighters||[]).slice().sort((a,b)=>b.sk-a.sk)[0],nm=RG[B.r].name,mn=mgr?brName(mgr,B.r):"ジムの人";
  const L=[];
  L.push(()=>{const amt=(2+brRnd(4))*10000*(brTrait(B,"mgr","sloppy")?1.4:1);return {k:"req",t:"ジムの備品の修理費の申請",b:`${mn}から手紙。サンドバッグとキックミットがいくつも破れたので、買い替えたいとのこと ${fmt(amt)}。買わないと、選手も生徒もきっと文句を言います`,o:[["ok",`承認する ${fmt(amt)}`,amt],["no","承認しない。今あるものを使う",0]],d:{amt}};});
  if(B.rep<15)L.push(()=>({k:"low",t:"支部の知名度が低い",b:`${mn}によると、近所の人は支部のことをまだあまり知らないそうだ：${nm}。本部の女子選手が一度、生配信かイベントに来てくれれば、だいぶ違うはずだという`,o:[["live","近いうちにみんなで行く（次の訪問で、名声がいつもより多く上がる）",0],["no","今は都合がつかない",0]]}));
  if(mgr&&now0(G)-(mgr.since||0)>20)L.push(()=>({k:"raise",t:`${mn}が昇給を希望`,b:`${mn}は支部で半年働いた。20%の昇給を希望している。ほかのジムからも誘われているらしい`,o:[["ok",`上げる (+${fmt(Math.round(mgr.wage*.2/100)*100)}/週）`,0],["no","ごめん、今は上げられない",0]]}));
  if(best&&best.sk>=5)L.push(()=>({k:"poach",t:`近くのジムが欲しがる選手：${brName(best,B.r)}`,b:`大きなジム（${nm}）が声をかけてきた。相手は${brName(best,B.r)}、支部でいちばん強い選手だ。移籍金は三万バーツ。ボーナスを出して引き止めることもできる`,o:[["keep","ボーナスで引き止める ฿20,000",20000],["let","送り出して移籍金をもらう ฿30,000",0]],d:{fi:B.fighters.indexOf(best)}}));
  if((B.fac.class||0)>=2)L.push(()=>({k:"storm",t:"嵐でジムの屋根が壊れた",b:`昨夜の嵐で、支部の屋根が飛んだ：${nm}、半分なくなった。急ぎの修理費 ${fmt(40000)}。あとにしてもいいが、生徒は少し減りそうだ`,o:[["ok",`すぐ直す ${fmt(40000)}`,40000],["no","今はそのままにする",0]]}));
  const e=L[brRnd(L.length)]();B.lastEv=gameWeek(G);
  addMail(G,{kind:"camp",ev:"br",r:B.r,ek:e.k,d:e.d||{},opts:e.o,from:`シリチャイジム支部：${nm}`,title:e.t,body:e.b,exp:G.week+2});}
const now0=G=>gameWeek(G);
function brAnswer(G,m,k){const B=m.ek==="kid"?(brOf(G,brList(G)[0])||{}):brOf(G,m.r);if(!B||(m.ek!=="kid"&&!B.r)){m.done=true;m.res="この支部はもう閉まった";return true;}const o=(m.opts||[]).find(x=>x[0]===k);if(k!=="def"&&!o)return false;if(o&&o[2]&&G.cash<o[2])return false;if(o&&o[2])G.cash-=o[2];
  const t=m.ek||"",mgr=brStaff(B,"mgr");let res="";
  if(t==="req"){if(k==="ok"){B.mood=Math.min(100,B.mood+12);res="承認した。支部のみんなが喜んでいる";brLog(B,"新しい練習道具が届き、ジムじゅうが大はしゃぎ","good");}else{B.mood=Math.max(0,B.mood-(k==="def"?6:10));res="新しいものは買えず、支部の人が少し文句を言っている";}}
  else if(t==="low"){if(k==="live"){B.wantLive=1;res="支部は本部の女の子たちの訪問を待っている";}else{B.rep=Math.max(0,B.rep-1);res="支部は少しずつ、自分たちで生徒を集めている";}}
  else if(t==="raise"){if(!mgr)res="";else if(k==="ok"){mgr.wage=Math.round(mgr.wage*1.2/100)*100;mgr.since=gameWeek(G);res=`の給料を上げた ${brName(mgr,B.r)}はまた頑張って働いている`;}
    else if(Math.random()<(k==="def"?.5:.4)*(mgr.ally?.3:1)){res=`${brName(mgr,B.r)}は辞めて、ほかのジムへ行った`;brLog(B,res,"bad");delete B.staff.mgr;}else{mgr.since=gameWeek(G);res=`${brName(mgr,B.r)}は少し文句を言ったが、残ってくれた`;B.mood=Math.max(0,B.mood-4);}}
  else if(t==="poach"){const f=B.fighters[m.d&&m.d.fi];if(k==="keep"){if(f)f.loyal=1;res="ボーナスを渡した。彼女は支部に残ってくれた";}
    else{if(f){B.fighters.splice(B.fighters.indexOf(f),1);brGone(G,f);G.cash+=30000;}res=`を送り出した。移籍金 ${fmt(30000)}`;brLog(B,res,"bad");}}
  else if(t==="kid"){const r=k.startsWith("send_")?k.slice(5):null,B2=r&&brOf(G,r),D=m.d||{};
    if(B2&&(B2.fighters||[]).length<brDorm(B2)){const f={...D.o,sk:Math.round((2.6+Math.random())*10)/10,w:0,l:0,inj:0,joined:gameWeek(G),kid:1,loyal:1};B2.fighters.push(f);brLog(B2,`${D.nm}（シリチャイジムの育成選手）が支部の選手になった：`,"good");res=`派遣：${D.nm}の行き先は支部：${RG[r].name}`;m.done=true;m.res=res;return true;}
    if(B2){res="その支部の選手寮は満室。しばらく本部で続けてもらう";}else res=`${D.nm||""}は本部で続ける`;}
  else if(t==="storm"){if(k==="ok"){res="屋根の修理が終わった";}else{B.stu=Math.max(0,Math.round(B.stu*.8));B.mood=Math.max(0,B.mood-8);res="まだ直していない。生徒が少し減った";brLog(B,"嵐のあとの雨漏りで、生徒が何人もやめた","bad");}}
  m.done=true;m.res=res||"了解";return true;}


/* ---------- v1.92 phase 2 (Man): our own students who grew up in the camp ask to become fighters — send them to a branch ---------- */
function brKidOffer(G){const L=brList(G);if(!L.length||typeof students!=="function"||students(G)<15)return;const S=G.season||1;G.brKid=G.brKid||{};
  if((G.brKid[S]||0)>=2||(G.mail||[]).some(m=>m.ev==="br"&&m.ek==="kid"&&!m.done&&!m.expired))return;if(Math.random()>.05)return;
  G.brKid[S]=(G.brKid[S]||0)+1;const o={f:brRnd(400),k:brRnd(3),p:brRnd(3),home:"lampang"},yrs=3+brRnd(4),nm=typeof rgNm==="function"?rgNm(o,"lampang"):"";
  const opts=L.map(r=>{const B=G.branch[r],room=(B.fighters||[]).length<brDorm(B);return ["send_"+r,`支部に送る：${RG[r].name}${room?"":"（寮が満室）"}`,0];}).concat([["no","しばらく本部で続けてもらう",0]]);
  addMail(G,{kind:"camp",ev:"br",ek:"kid",d:{o,nm},opts,from:"クルー・デーン",title:`${nm}は選手になりたい`,
    body:`${nm}はうちのジムのコースに通って ${yrs}年。もう本当の試合に出られる年になった。シリチャイジムの選手になりたいと、先生に話したそうだ

腕は雇った選手にまだ及ばない。でも給料は半分で、このジムが大好きだ。どの支部へ行ってもらう？`,exp:G.week+3});}
/* ---------- once a year (week 45) the branch's best fighter goes for a provincial title in its region ---------- */
function brTitle(G,B){const F=(B.fighters||[]).filter(f=>!f.inj).sort((a,b)=>b.sk-a.sk)[0];if(!F||F.sk<4)return;const P=RG[B.r].prov,prov=P[brRnd(P.length)],D=ROAD_DEST[prov];
  const opp=5.2+Math.min(3,(G.season||1)*.15)+Math.random()*1.2,p=1/(1+Math.exp(-(F.sk+(B.fac.ring||0)*.3-opp)/.9)),won=Math.random()<p;
  if(won){(B.titles=B.titles||[]).push({season:G.season||1,prov,f:brName(F,B.r)});F.title=(F.title||0)+1;B.rep=Math.min(60,B.rep+8);G.rep=(G.rep||0)+1;
    brLog(B,`🏆 ${brName(F,B.r)}県王座を獲得${D?D.name:""}！本部の名声も上がった`,"good");
    addMail(G,{kind:"letter",from:`シリチャイジム支部：${RG[B.r].name}`,title:`${brName(F,B.r)}が県王者に${D?D.name:""}`,body:`支部からうれしい知らせ：${RG[B.r].name}! ${brName(F,B.r)}（支部の選手）が王座決定戦に勝った。県王者：${D?D.name:""}、今年の王者だ

県じゅうの人がシリチャイジムの名前を知った · 支部の名声 +8 · 本部の名声 +1`});}
  else brLog(B,`${brName(F,B.r)}が県王座に挑戦：${D?D.name:""}、決勝で敗れた。来年また挑もう`,"");}
/* ---------- the monthly report (one letter for every branch) ---------- */
/* v1.91.479 (Man: "รายงานของสาขามาทุกเดือน ทางจดหมาย ถึงภาพรวมค่ายสาขา"): one letter a month with the whole picture of every branch —
   money (and against last month), students, fame, fighters and the standout, staff, buildings, orders, the month's notable news,
   and one plain tip — so the player only needs to open a branch when the letter says something is worth doing */
function brTip(G,B){const L=brLoc(B),need=k=>(B.fac[k]||0)<L.cap[k];
  if(!brStaff(B,"mgr"))return "支部マネージャーがいない · 雇うと方針を2つ決められる";
  if(!brStaff(B,"teacher"))return "コース講師がいない · 雇うと生徒が増える";
  if(!brStaff(B,"coach"))return "トレーナーがいない · 雇うと選手が応募してくる";
  if(B.dem>brCap(B)&&need("class"))return "入会希望者があふれている · 教室を広げると受講料が増える";
  if((B.fighters||[]).length>=brDorm(B)&&need("dorm"))return "寮が満室 · 増築すると選手が増える";
  const H=B.hist||[];if(H.length>=2&&H.slice(-2).every(h=>h.inc-h.out<0))return "二か月連続の赤字 · 「節約する」か「安い子どもクラス」の方針を試そう";
  if(!(B.ord||[]).some(Boolean))return "方針がまだない · 決めておくと、毎週支部が自分で進める";
  return "今月はすることなし · このまま支部に任せて大丈夫";}
function brMonthly(G){const L=brList(G);if(!L.length)return;const parts=[];let tot=0;const now=gameWeek(G);
  for(const r of L){const B=G.branch[r],M=B.mon,net=M.inc-M.out,prev=(B.hist||[]).slice(-1)[0];tot+=net;
    const repNow=Math.round(B.rep),dRep=prev?repNow-prev.rep:0;
    B.hist=(B.hist||[]).concat([{w:now,inc:M.inc,out:M.out,stu:B.stu,rep:repNow}]).slice(-12);
    const F=(B.fighters||[]).map(f=>({f,x:G.F[f.id]})).filter(o=>o.x),best=F.slice().sort((a,b)=>ovr(b.x.a)-ovr(a.x.a))[0],hurt=F.filter(o=>o.f.inj>0);
    const st=k=>{const s2=brStaff(B,k);return s2?`${brName(s2,r)} ${"★".repeat(s2.sk)}`:"空き";},Lc=brLoc(B);
    const news=(B.log||[]).filter(l=>l.w>now-4&&l.tone).slice(0,2).map(l=>`  • ${l.t}`);
    parts.push([`━━ 支部：${RG[r].name} · ${Lc.n} ━━`,
      `お金：収入 ${fmt(M.inc)} · 支払い ${fmt(M.out)} · ${net>=0?"黒字":"赤字"} ${fmt(Math.abs(net))}${prev?`（先月 ${fmt(prev.inc-prev.out)})`:""}`,
      `生徒 ${B.stu}/${brCap(B)} · 名声 ${repNow}${dRep?` (${dRep>0?"+":""}${dRep})`:""} · 士気 ${Math.round(B.mood)}`,
      `選手 ${F.length}/${brDorm(B)} · 今月の勝ち ${M.w} 負け ${M.l}${best?` · 注目：${best.x.name} Lv.${best.x.lvl} (${best.x.rec.w}-${best.x.rec.l})`:""}${hurt.length?` · けが：${hurt.map(o=>o.x.name).join(", ")}`:""}`,
      `スタッフ：マネージャー ${st("mgr")} · トレーナー ${st("coach")} · コース講師 ${st("teacher")}`,
      `建物：${Object.entries(BR_FAC).map(([k,Fx])=>`${Fx.n} ${B.fac[k]||0}/${Lc.cap[k]}`).join(" · ")}`,
      `方針：${(B.ord||[]).filter(Boolean).map(o=>BR_ORD[o.k].n).join(", ")||"未設定"}`,
      ...(news.length?["今月の出来事：",...news]:[]),
      `おすすめ：${brTip(G,B)}`].join("\n"));
    B.mon={inc:0,out:0,w:0,l:0};}
  addMail(G,{kind:"letter",from:"シリチャイジム · 支部担当",title:`支部の月間報告 · ${tot>=0?"黒字":"赤字"} ${fmt(Math.abs(tot))}`,body:parts.join("\n\n")+`

今月の全支部合計 ${tot>=0?"黒字":"赤字"} ${fmt(Math.abs(tot))} · 支部は ジム ▸ 事業 ▸ 支部 で見られる`,brRep:1});}

/* ---------- scenes: the land tour and the visits ---------- */
const brGuide=r=>RG_CID0[r];
function brTourScene(G,r){const cid=brGuide(r),me=cid?{n:cid,l:"casual"}:{n:"npc",who:RG[r].champ},/* v1.92: the champion's own portrait even before she has a G.F record */L=BR_LOC[r],bg=BR_BG[r];
  return [{n:"nar",bg,t:`${RG[r].champ}が約束してくれた。シリチャイジムの支部を開く土地を見に行こう。場所は${RG[r].name}。車で一日じゅう見て回った`},
   {...me,t:r==="north"?"三か所見つけておきましたよ。それぞれに良さがありますから、マネージャーさんが選んでくださいね":r==="isan"?"三か所、目をつけといたよ！どこもそれぞれいいとこがあるからね":r==="south"?"三か所連れてってあげる。どこも良さが違うさ":"三か所選んでおきました。それぞれ良さが違います"},
   ...L.map(l=>({...me,t:`${l.n}… ${l.tip}`})),
   {n:"nar",bg,t:"夕方、みんなで食卓を囲んだ。三つの印がついた地図が、テーブルの真ん中にある。場所は ジム ▸ 支部 で選べる"}];}
const BR_VISIT=[
 {k:"live",bg:null,s:(g,B,mn)=>[["nar",`${g}が支部の前から生配信。近所の子どもたちが集まって、路地がいっぱいになった`],["g",`みなさん、こんにちは！今日は遊びに来ました、シリチャイジム支部 ${RG[B.r].name}！`],["nar","視聴者がどんどん増えて、支部マネージャーがジムの前で入会用紙を配りに出てきた"]],rep:4},
 {k:"kid",s:(g,B)=>[["nar",`小学生が勝負を挑んできた。相手は${g}、ミット蹴り対決だ`],["g","おいで！こっちより強く蹴れたら、クラス全員にアイスをごちそうするよ"],["nar",`${g}はわざと弱く蹴って、その子を勝たせた。クラス全員がアイス屋へ走っていった`]],mood:6},
 {k:"food",s:(g,B)=>[["nar",B.r==="north"?"支部マネージャーが、ジムの前の人気店でカオソーイをごちそうしてくれた":B.r==="isan"?"村の人たちが、カニとパラー入りのソムタムと焼き鳥で歓迎してくれた":B.r==="south"?"支部マネージャーが、耳がキーンとするほど辛い南部カレーのカノムジーンを食べさせてくれた":"支部マネージャーが、川沿いの店でボートヌードルを食べさせてくれた"],["g","おいしい…でも、辛い！お水をもう一杯ください"],["nar","テーブルのみんなが笑った"]],bond:1},
 {k:"teach",s:(g,B)=>[["nar",`支部のトレーナーに頼まれて、お手本を見せるのは${g}。支部の選手たちが見守っている`],["g","この技は、後ろ足に体重を乗せるんだよ。まずゆっくり、ついてきて"],["nar","支部の選手たちは、まばたきもせずに見つめ、日が暮れるまで真似て練習した"]],fi:.3},
 {k:"rain",s:(g,B)=>[["nar","大雨で、ジムじゅうが停電した"],["g","大丈夫、懐中電灯の明かりでも練習できるよ。うちのジムが始まった頃みたいだね"],["nar","みんなでスマホのライトをつけて、雨がやむまで練習を続けた"]],mood:8},
 {k:"walk",s:(g,B)=>[["nar",`夕方、${g}に誘われて、支部のまわりを散歩した`],["g","思ってもみなかったな。じいちゃんの小さなジムが、こんな遠くに支部を持つなんて"],["g","…連れてきてくれて、ありがとう"]],bond:2}];
function brVisitScene(G,B,gid){const f=G.F[gid],g=f?f.name:"",mgr=brStaff(B,"mgr"),mn=mgr?brName(mgr,B.r):"",V=B.wantLive?BR_VISIT[0]:BR_VISIT[brRnd(BR_VISIT.length)],bg=BR_BG[B.r];
  const st=[{n:"nar",bg,t:`${g}とマネージャーが支部を訪ねた。シリチャイジム支部：${RG[B.r].name}`},...V.s(g,B,mn).map(([w,t])=>w==="g"?{n:gid,l:"casual",t}:{n:"nar",t})];return {st,V};}
function brVisit(G,r,gid,done){const B=brOf(G,r),f=G.F[gid];if(!B||!f||G.cash<BR_VISIT_COST||gameWeek(G)-(B.lastVisit||-99)<BR_VISIT_GAP)return false;G.cash-=BR_VISIT_COST;B.lastVisit=gameWeek(G);
  const {st,V}=brVisitScene(G,B,gid),live=B.wantLive;B.wantLive=0;
  B.rep=Math.min(60,B.rep+3+(live?6:0)+(V.rep||0));B.mood=Math.min(100,B.mood+10+(V.mood||0));if(V.fi)for(const f of B.fighters||[]){const x=brReal(G,B,f);for(const k in x.a)x.a[k]=Math.min(20,x.a[k]+V.fi);f.sk=brSk(x);}
  if(typeof add==="function"){add(G,gid,"bond",2+(V.bond||0));add(G,gid,"morale",4);}
  brLog(B,`${f.name}とマネージャーが支部に来た。ジムのみんなが大喜びした`,"good");
  playScene(st,()=>{save();done&&done();},{bg:BR_BG[r],look:"casual"});return true;}

/* ---------- the page: ค่าย ▸ สาขา ---------- */
function brTabBtn(cs){return brShow(G)?`<button data-act="csub" data-v="branch" aria-pressed="${cs==="branch"}"><i class="cico">🏘</i>支部</button>`:"";}
function brHTML(){const L=brList(G),sel=L.includes(UI.brSel)?UI.brSel:L[0],open=RG_ORDER.filter(r=>brCanOpen(G,r)),pick=UI.brPick&&brCanOpen(G,UI.brPick)?UI.brPick:null;
  const tabs=L.length>1?`<div class="seg sm brsel">${L.map(r=>`<button data-act="brsel" data-v="${r}" aria-pressed="${r===sel}">${RG[r].name}</button>`).join("")}</div>`:"";
  return `<section class="px card cpane on brpage"><h3>支部</h3>
   <p class="meta">各地方のシリチャイジム支部。雇った人と決めた方針で、自分で動く · 毎週の世話はいらない · 毎月、郵便受けに報告が届く</p>
   ${pick?brPickHTML(pick):""}
   ${open.length&&!pick?`<div class="bropen">${open.map(r=>`<div class="item nw"><div><div class="t">支部を開く：${RG[r].name}</div><div class="meta">${RG[r].champ}が三か所の土地を案内してくれる · 土地代 ${fmt(Math.min(...BR_LOC[r].map((l,i)=>brLandC(r,i))))}–${fmt(Math.max(...BR_LOC[r].map(l=>l.c)))}</div></div><button class="btn sm gold" data-act="brtour" data-v="${r}">土地を見に行く</button></div>`).join("")}</div>`:""}
   ${!L.length&&!open.length?`<p class="meta center">その地方の物語（📜 四地方の戦いの画面）を終えると、地方王者が支部の開設に誘ってくれる</p>`:""}
   ${RG_ORDER.filter(r=>!brOf(G,r)&&!brCanOpen(G,r)).length&&L.length+open.length?`<p class="meta">🔒 ${RG_ORDER.filter(r=>!brOf(G,r)&&!brCanOpen(G,r)).map(r=>RG[r].name).join(" · ")} · その地方の物語（📜 四地方の戦いの画面）を先に終えよう</p>`:""}
   </section>${sel?tabs+brOneHTML(brOf(G,sel)):""}`;}
function brPickHTML(r){const cid=brGuide(r);return `<div class="brpick"><p class="meta"><b>支部の場所を選ぶ：${RG[r].name}</b> · 選んだら移せない</p>${BR_LOC[r].map((l,i)=>`<div class="item nw brloc"><div><div class="t">${l.n}</div>
   <div class="meta">“${l.tip}” <i>— ${RG[r].champ}</i></div>${brLandC(r,i)<l.c?`<div class="meta goldt">特別価格 · この土地は、ジムが助けた人たちとの縁によるもの</div>`:""}<div class="meta">入会希望者 ${l.dem>=1.3?"多い":l.dem>=.9?"ふつう":"少ない"} · 維持費 ${l.up>=1.3?"高い":l.up>=.9?"ふつう":"安い"} · 教室の最大レベル ${l.cap.class} · 選手寮の最大レベル ${l.cap.dorm}${l.tour>=1.2?" · 観光客が多い":""}</div></div>
   <button class="btn sm gold" data-act="brbuy" data-v="${r}" data-k="${i}" ${G.cash<brLandC(r,i)?"disabled":""}>購入 ${fmt(brLandC(r,i))}${brLandC(r,i)<l.c?` <s>${fmt(l.c)}</s>`:""}</button></div>`).join("")}<button class="btn sm ghost" data-act="brpickno">あとで</button></div>`;}
function brOneHTML(B){const r=B.r,L=brLoc(B),sub=UI.brSub||"over",now=gameWeek(G),cv=now-(B.lastVisit||-99)>=BR_VISIT_GAP,x=B.last||{};
  const head=`<section class="px card camphead brhead" style="background-image:linear-gradient(90deg,rgba(20,16,32,.95),rgba(20,16,32,.55)),url(${ASSET}${BR_IMG[r]})"><div>
    <span class="pill gold">支部：${RG[r].name}</span><h3>${L.n}</h3>
    <p class="meta">支部の名声 <b>${Math.round(B.rep)}</b> · 士気 <b>${Math.round(B.mood)}</b> · 生徒 <b>${B.stu}/${brCap(B)}</b>${B.dem>brCap(B)?"（入会希望者があふれている）":""} · 選手 <b>${(B.fighters||[]).length}/${brDorm(B)}</b></p>
    <p class="meta">先週の収入 ${fmt(x.inc||0)} · 支払い ${fmt(x.out||0)} · <b class="${(x.inc||0)-(x.out||0)<0?"neg":"pos"}">${fmt((x.inc||0)-(x.out||0))}</b></p>
    <button class="btn sm gold" data-act="brvisitpick" data-v="${r}" ${!cv||G.cash<BR_VISIT_COST?"disabled":""}>${cv?`💖 女の子たちと訪ねる ${fmt(BR_VISIT_COST)}`:`次に訪問できるまで ${BR_VISIT_GAP-(now-B.lastVisit)}週`}</button>${B.wantLive?` <span class="pill">支部が生配信を待っている</span>`:""}</div></section>`;
  const vp=UI.brVisit===r?`<section class="px card"><p class="meta"><b>誰と行く？</b></p><div class="brgirls">${roster(G).filter(f=>!f.injury&&G.F[f.id]).slice(0,10).map(f=>`<button class="btn sm" data-act="brvisit" data-v="${r}" data-k="${f.id}">${esc(f.name)}</button>`).join("")}</div><button class="btn sm ghost" data-act="brvisitno">やめる</button></section>`:"";
  const seg=`<div class="seg subtabs brsubs">${[["over","概要"],["people","人"],["ord","方針"],["log","保存"]].map(([k,n])=>`<button data-act="brsub" data-v="${k}" aria-pressed="${sub===k}">${n}</button>`).join("")}</div>`;
  let body="";
  if(sub==="over"){const H=(B.hist||[]).slice(-6);
    body=`<section class="px card"><h3>施設</h3><div class="facs">${Object.entries(BR_FAC).map(([k,F])=>{const l=B.fac[k]||0,m=L.cap[k];
      return `<div class="item fac"><div><div class="t">${F.n} <span class="pips">${Array.from({length:m},(_,i)=>`<i class="${i<l?"on":""}"></i>`).join("")}</span></div><div class="meta">${F.d}</div></div>${l<m?`<button class="btn sm gold" data-act="brfac" data-v="${r}" data-k="${k}" ${G.cash<F.c[l]?"disabled":""}>${fmt(F.c[l])}</button>`:"<span class=\"pill green\">最高</span>"}</div>`;}).join("")}</div>
      <p class="meta">この場所で上げられる最大は、見えている点の数まで · これまでの投資合計 ${fmt(B.spent||0)}</p></section>
     <section class="px card" data-brs="money"><h3>先週のお金</h3>
      <div class="kv-row"><span>受講料 ${B.stu}人 × ${fmt(x.fee||0)}</span><b class="num pos">+${fmt((x.inc||0)-(x.purse||0))}</b></div>
      <div class="kv-row"><span>支部の選手の賞金</span><b class="num pos">+${fmt(x.purse||0)}</b></div>
      <div class="kv-row"><span>スタッフと選手の給料</span><b class="num neg">−${fmt(x.wages||0)}</b></div>
      <div class="kv-row"><span>支部の維持費${x.ords?" + 方針の費用":""}</span><b class="num neg">−${fmt((x.up||0)+(x.ords||0))}</b></div>
      ${(B.titles||[]).length?`<p class="meta">🏆 県王者：${B.titles.map(t=>`${esc(t.f)} (${esc(ROAD_DEST[t.prov]?ROAD_DEST[t.prov].name:"")} 年 ${t.season})`).join(" · ")}</p>`:""}
      ${H.length?`<p class="meta">月ごと：${H.map(h=>`<b class="${h.inc-h.out<0?"neg":"pos"}">${fmt(h.inc-h.out)}</b>`).join(" · ")}</p>`:""}</section>`;}
  if(sub==="people"){const hr=UI.brHire;
    body=`<section class="px card" data-brs="staff"><h3>支部の人</h3>${Object.entries(BR_ROLE).map(([k,R])=>{const s=brStaff(B,k),T=s&&BR_TRAIT[k].find(t=>t.k===s.tr);
      return `<div class="item nw"><div><div class="t">${R.n}${s?` · ${esc(brName(s,r))} ${"★".repeat(s.sk)}${"☆".repeat(5-s.sk)}`:` · <span class="goldt">空き</span>`}</div><div class="meta">${s?`${T?`<b>${T.n}</b> ${T.d} · `:""}給料 ${fmt(s.wage)}/週`:R.d}</div></div>
       <div class="brbtns">${s?`<button class="btn sm ghost" data-act="brfire" data-v="${r}" data-k="${k}">辞めてもらう</button>`:""}<button class="btn sm ${s?"":"gold"}" data-act="brhireopen" data-v="${k}">${s?"ほかの人を探す":"雇う"}</button></div></div>
       ${hr===k?`<div class="brcand">${brCand(G,B,k).map((c,i)=>{const T2=BR_TRAIT[k].find(t=>t.k===c.tr);return `<div class="item nw"><div><div class="t">${esc(brName(c,r))} ${"★".repeat(c.sk)}${"☆".repeat(5-c.sk)}</div><div class="meta"><b>${T2.n}</b> ${T2.d} · 給料 ${fmt(c.wage)}/週</div></div><button class="btn sm gold" data-act="brhire" data-v="${r}" data-k="${k}" data-i="${i}" ${G.cash<BR_HIRE?"disabled":""}>雇う (${fmt(BR_HIRE)})</button></div>`;}).join("")||`<p class="meta">新しい応募者はまだいない。あと二、三週間待とう</p>`}<p class="meta">応募者は4週ごとに入れ替わる · 本部の名声が高いほど、優秀な人が来る</p></div>`:""}`;}).join("")}</section>
     <section class="px card" data-brs="fighters"><h3>支部の選手 ${(B.fighters||[]).length}/${brDorm(B)}</h3>${(B.fighters||[]).length?(B.fighters||[]).slice().sort((a,b)=>b.sk-a.sk).map(f=>{const x=brReal(G,B,f);return `<div class="item nw rkrow"><div class="l"><button class="rkface" data-act="fighter" data-id="${x.id}" aria-label="${esc(x.name)}">${faceImg(x)}</button><div><div class="t"><button class="linkbtn" data-act="fighter" data-id="${x.id}">${esc(x.name)}</button> <span class="meta">Lv.${x.lvl}</span>${f.kid?` <span class="pill">育成</span>`:""}${f.title?` <span class="pill gold">🏆×${f.title}</span>`:""}${f.inj?` <span class="pill red">けが ${f.inj}週</span>`:""}</div><div class="meta">${styleOf(x.a)} · ${rec(x)} · ${formHTML(x)}</div></div></div></div>`;}).join(""):`<p class="meta">${brStaff(B,"coach")?(brDorm(B)?"トレーナーが選手を探している":"先に選手寮を建てると、選手が住めるようになる"):"先にトレーナーを雇おう。選手を探してきてくれる"}</p>`}</section>`;}
  if(sub==="ord"){const n=brSlots(B);
    body=`<section class="px card" data-brs="ord"><h3>ジムの方針</h3><p class="meta">支部が毎週この方針で動く · 6週で効果が最大に</p>
      ${Array.from({length:n},(_,i)=>{const o=(B.ord||[])[i];return `<div class="brslot"><div class="t">枠 ${i+1}: ${o?`<b>${BR_ORD[o.k].n}</b> <small class="meta">効果 ${Math.round(brEff(B,o.k)*100)}%</small>`:"<span class=\"meta\">未設定</span>"}</div>
       <div class="seg sm brords">${Object.entries(BR_ORD).map(([k,O])=>{const used=(B.ord||[]).some((x,j)=>x&&x.k===k&&j!==i),lock=k==="foreign"&&!brTrait(B,"teacher","eng");return `<button data-act="brord" data-v="${r}" data-k="${k}" data-i="${i}" aria-pressed="${!!(o&&o.k===k)}" ${used||lock?"disabled":""} title="${O.d}">${O.n}</button>`;}).join("")}${o?`<button data-act="brord" data-v="${r}" data-k="" data-i="${i}">外す</button>`:""}</div></div>`;}).join("")}
      <div class="brordhelp">${Object.values(BR_ORD).map(O=>`<p class="meta"><b>${O.n}</b> ${O.d}</p>`).join("")}</div></section>`;}
  if(sub==="log")body=`<section class="px card" data-brs="log"><h3>支部の記録</h3>${(B.log||[]).map(l=>`<p class="brlog ${l.tone}"><small>年 ${Math.ceil(l.w/52)} 第${((l.w-1)%52)+1}週</small> ${esc(l.t)}</p>`).join("")||`<p class="meta">まだ何もない</p>`}</section>`;
  return head+vp+seg+body;}

if(typeof ACT!=="undefined")Object.assign(ACT,{
  brsel:d=>{UI.brSel=d.v;UI.brHire=null;UI.brVisit=null;render();},
  brsub:d=>{UI.brSub=d.v;UI.brHire=null;render();},
  brtour:d=>{const r=d.v;if(!brCanOpen(G,r))return;playScene(brTourScene(G,r),()=>{UI.tab="camp";UI.csub="branch";UI.brPick=r;render();},{bg:BR_BG[r],look:"casual"});},
  brpickno:()=>{UI.brPick=null;render();},
  brbuy:d=>{if(brBuy(G,d.v,+d.k)){UI.brPick=null;UI.brSel=d.v;UI.brSub="people";AU.sfx("build");save();toast(`シリチャイジム支部を開設：${RG[d.v].name} · 人を雇って方針を決めよう`);}else toast("お金が足りない");render();},
  brfac:d=>{if(brFacBuy(G,d.v,d.k)){AU.sfx("build");save();}else toast("お金が足りない");render();},
  brhireopen:d=>{UI.brHire=UI.brHire===d.v?null:d.v;render();},
  brhire:d=>{if(brHire(G,d.v,d.k,+d.i)){UI.brHire=null;save();toast("雇いました");}else toast("お金が足りない");render();},
  brfire:d=>{if(brFire(G,d.v,d.k))save();render();},
  brord:d=>{if(brOrdSet(G,d.v,+d.i,d.k||null))save();render();},
  brvisitpick:d=>{UI.brVisit=UI.brVisit===d.v?null:d.v;render();},
  brvisitno:()=>{UI.brVisit=null;render();},
  brvisit:d=>{UI.brVisit=null;if(!brVisit(G,d.v,d.k,()=>render()))toast("まだ訪問できない");render();}});

/* the week runs inside the chapter's own weekly step */
if(typeof REGION!=="undefined"&&!REGION.__br){REGION.__br=1;const w0=REGION.weekly;REGION.weekly=function(G){w0.call(this,G);try{brWeekly(G);}catch(e){console.error(e);}};}

/* v1.91.477 (Man): "กดดู แล้วป๊อปอัพสาขานั้นขึ้นมาให้เห็นทั้งภาพ มีแทปย่อย อัพเกรด บุคลากร นักมวย รายรับรายจ่าย"
   The branch page is a short list of cards; tapping one opens the branch in a pop-up: the camp drawn by the same renderer as our
   own camp (it grows with the branch's buildings), the key numbers, and four tabs. The old sections are reused inside the tabs. */
const BR_FX={class:l=>l?`受け入れられる生徒 ${l*10}人`:"未建設",ring:l=>l?`勝ちやすくなる · 名声が早く上がる（レベル ${l})`:"未建設",yard:l=>l?`選手が早く強くなる（レベル ${l})`:"未建設",dorm:l=>l?`住める選手 ${l*2}人`:"未建設"};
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
  return `<section class="px card cpane on brpage"><h3>支部 ${L.length}/4</h3>${pick?brPickHTML(pick):""}
   <div class="brcards">${L.map(r=>{const B=brOf(G,r),n=brNet(B);return `<button class="brcard" data-act="bropen" data-v="${r}" style="background-image:linear-gradient(180deg,rgba(20,16,32,.1),rgba(20,16,32,.92)),url(${ASSET}${BR_IMG[r]})">
     <b>支部：${RG[r].name}</b><span>${brLoc(B).n}</span><span class="meta">選手 ${(B.fighters||[]).length} · 生徒 ${B.stu||0} · <b class="${n<0?"neg":"pos"}">${fmt(n)}/週</b></span></button>`;}).join("")}
    ${open.filter(r=>r!==pick).map(r=>`<button class="brcard new" data-act="brtour" data-v="${r}"><b>+ 支部を開く：${RG[r].name}</b><span class="meta">${RG[r].champ}が土地を案内してくれる</span></button>`).join("")}</div>
   ${!L.length&&!open.length?`<p class="meta center">${brFinal(G)?"その地方の物語を終えると、地方王者が支部の開設に誘ってくれる":"🔒 ナーガリーグ優勝後に支部を開ける"}</p>`:""}</section>`;}
function brModalHTML(r){const B=brOf(G,r);if(!B)return "";const L=brLoc(B),t=UI.brTab||"fac",now=gameWeek(G),cv=now-(B.lastVisit||-99)>=BR_VISIT_GAP,n=brNet(B);
  const pieces=sub=>{const o=UI.brSub;UI.brSub=sub;const h=brOneHTML(B);UI.brSub=o;return h;};
  const sec=(h,mark)=>{const i=h.indexOf(mark);if(i<0)return "";const s=h.lastIndexOf("<section",i);const e=h.indexOf("</section>",i);return h.slice(s,e+10);};
  let body="";
  if(t==="fac")body=`<div class="fcards">${Object.entries(BR_FAC).map(([k,F])=>{const l=B.fac[k]||0,m=L.cap[k],c=l<m?F.c[l]:null;
     return `<div class="fcard ${l>=m?"max":""}"><div class="fc-top"><i class="fc-ic">${BR_IC[k]}</i><div class="fc-n"><b>${F.n}</b><span class="meta"><span class="pips">${Array.from({length:m},(_,i)=>`<i class="${i<l?"on":""}"></i>`).join("")}</span> レベル ${l}/${m}</span></div></div>
      <div class="fc-fx"><div><small>今</small><span>${BR_FX[k](l)}</span></div>${l<m?`<div class="nx"><small>レベル ${l+1}</small><span>${BR_FX[k](l+1)}</span></div>`:""}</div>
      <div class="fc-foot"><span></span>${c!=null?`<button class="btn sm gold" data-act="brfac" data-v="${r}" data-k="${k}" ${G.cash<c?"disabled":""}>${fmt(c)}</button>`:"<span class=\"pill green\">最高</span>"}</div></div>`;}).join("")}</div>`;
  if(t==="staff"){const P=pieces("people");body=sec(P,'data-brs="staff"')+pieces("ord").replace(/^[\s\S]*?(<section class="px card" data-brs="ord">)/,"$1").replace(/<div class="seg subtabs brsubs">[\s\S]*?<\/div>/,"");body=body.slice(0,body.lastIndexOf("</section>")+10);}
  if(t==="fighters")body=sec(pieces("people"),'data-brs="fighters"')||`<p class="meta center">選手はまだいない</p>`;
  if(t==="money"){const O=pieces("over");body=sec(O,'data-brs="money"')+sec(pieces("log"),'data-brs="log"');}
  return `<div class="brmodal"><div class="brart"><canvas class="brcv" width="640" height="360" data-brcamp="${r}" style="background-image:url(${ASSET}${BR_IMG[r]})" aria-label="支部の絵 ${RG[r].name}"></canvas>
    <div class="brart-t"><span class="pill gold">支部：${RG[r].name}</span><b>${L.n}</b></div></div>
   <div class="brstats"><div><small>名声</small><b>${Math.round(B.rep)}</b></div><div><small>生徒</small><b>${B.stu||0}/${brCap(B)}</b></div><div><small>選手</small><b>${(B.fighters||[]).length}/${brDorm(B)}</b></div><div><small>週あたり</small><b class="${n<0?"neg":"pos"}">${fmt(n)}</b></div></div>
   <button class="btn sm gold brvisitbtn" data-act="brvisitpick" data-v="${r}" ${!cv||G.cash<BR_VISIT_COST?"disabled":""}>${cv?`💖 女の子たちと訪ねる ${fmt(BR_VISIT_COST)}`:`次に訪問できるまで ${BR_VISIT_GAP-(now-B.lastVisit)}週`}</button>
   ${UI.brVisit===r?`<div class="brgirls">${roster(G).filter(f=>!f.injury).slice(0,10).map(f=>`<button class="btn sm" data-act="brvisit" data-v="${r}" data-k="${f.id}">${esc(f.name)}</button>`).join("")}<button class="btn sm ghost" data-act="brvisitno">やめる</button></div>`:""}
   <div class="seg subtabs brtabs">${[["fac","建物"],["staff","人材"],["fighters","選手"],["money","お金"]].map(([k,nm])=>`<button data-act="brtab" data-v="${k}" aria-pressed="${t===k}">${nm}</button>`).join("")}</div>
   <div class="brbody">${body}</div></div>`;}
if(typeof ACT!=="undefined")Object.assign(ACT,{
  bropen:d=>{UI.brSel=d.v;UI.brTab=UI.brTab||"fac";UI.modal={type:"branch",r:d.v};render();},
  brtab:d=>{UI.brTab=d.v;UI.brHire=null;render();}});
{const b0=brHTML;brHTML=function(){return brListHTML();};}

if(typeof POP_DYN!=="undefined")POP_DYN.br_open=G=>{const L=RG_ORDER.filter(r=>brCanOpen(G,r));if(!L.length)return null;
  return {ic:"🏘",t:"新しい！支部",d:`ナーガリーグに勝って、シリチャイジムの名は全国に響いた · 助けた王者の家族が土地を用意して待っている（${L.map(r=>RG[r].name).join(" · ")}） · 支部は雇った人が動かしてくれる。毎月、手紙で報告が届く`,res:"土地は ジム ▸ 事業 ▸ 支部 で見に行ける"};};

// ================= v1.92 (hidden with the regional chapter) มหากาพย์สี่ภาค — the regions' stories beside the cups =================
/* Man (9 Dec 2026): each region's trouble keeps going after the off-schedule fight — the camp goes back to provinces it already
   holds the belt of (local trips) to chase the enemy's network, one province at a time, collects four clues, then a big clash,
   then the champion (or her family) asks us to open a branch there. Not needed for the cups; needed for that region's branch.
   Rules: old story stays · the epic fixes outside trouble (gangs, sasaeng, contracts), hearts stay in the champions' own chapters ·
   never rewrite a past · works whether or not the champion has joined · no new portraits (narration, phones, existing faces).
   Spec: claude/regional-epic-plan.md (v2). */

/* foes: the existing gang sprites under new names */
if(typeof QK!=="undefined")Object.assign(QK,{
  ep_n1:{fst:"pressure",name:"メコン川の賭場を仕切るジンロンの手下",sprite:"rg_jinlong1",lvl:-.8,tilt:{punch:1.5,power:1,iq:-1.5},color:"#3c6e5a",grp:"gang"},
  ep_n2:{fst:"power",name:"ジンロンの革ジャンの用心棒",sprite:"rg_jinlong1",lvl:-.5,tilt:{power:2,punch:1,speed:-1},color:"#2f5546",grp:"gang"},
  ep_n3:{fst:"inside",name:"ジンロンの側近",sprite:"rg_jinlong1",lvl:-.3,tilt:{knee:1.5,clinch:1.5,iq:-1},color:"#2f5546",grp:"gang"},
  ep_n4:{fst:"counter",name:"陶器工場の見張り",sprite:"rg_jinlong1",lvl:-.2,tilt:{guard:1.5,counter:1},color:"#3c6e5a",grp:"gang"},
  ep_n5:{fst:"power",name:"黒幕に雇われた選手",sprite:"rg_jinlong2",lvl:.4,tilt:{power:2,punch:1.5,dur:1},color:"#1f3d33",grp:"gang"},
  ep_n6:{fst:"power",name:"ロン兄貴（復讐に来た）",sprite:"rg_jinlong2",lvl:.6,tilt:{power:2,punch:1.5,dur:1.5,foot:-1},color:"#c9a227",grp:"gang"},
  ep_i1:{fst:"pressure",name:"郡担当のナーガのスカウト",sprite:"rg_chaytrae1",lvl:-.8,tilt:{punch:1.5,iq:-1},color:"#1f6b3a",grp:"gang"},
  ep_i2:{fst:"power",name:"子どもを仕切るナーガのコーチ",sprite:"rg_chaytrae1",lvl:-.4,tilt:{power:2,dur:1,speed:-1},color:"#14532d",grp:"gang"},
  ep_i3:{fst:"inside",name:"ナーガに雇われた選手",sprite:"rg_chaytrae2",lvl:.2,tilt:{knee:1.5,punch:1,power:1},color:"#0f3d24",grp:"gang"},
  ep_i4:{fst:"power",name:"ナーガのイサーン地方スカウト長",sprite:"rg_chaytrae2",lvl:.55,tilt:{power:2,punch:1.5,dur:1},color:"#0b2e1b",grp:"gang"},
  ep_s1:{fst:"pressure",name:"ホワイトベアのみかじめ料集金係",sprite:"rg_russian1",lvl:-.8,tilt:{punch:1.5,power:1,iq:-1.5},color:"#5a6b7a",grp:"gang"},
  ep_s2:{fst:"inside",name:"ホワイトベアの高速艇の船員",sprite:"rg_russian1",lvl:-.4,tilt:{clinch:1.5,knee:1,power:1},color:"#44525e",grp:"gang"},
  ep_s3:{fst:"power",name:"ディーマ（復讐に来た）",sprite:"rg_russian1",lvl:.1,tilt:{power:1.5,punch:1.5,dur:1},color:"#33404b",grp:"gang"},
  ep_s3b:{fst:"power",name:"ボリスの新しい右腕",sprite:"rg_russian1",lvl:.1,tilt:{power:1.5,punch:1.5,dur:1},color:"#4b3333",grp:"gang"}, /* v1.91.387: Songkhla — Dima is in jail by then, so the one who stands in for him has his own name */
  ep_s4:{fst:"power",name:"アンダマンの白熊 ボリス",sprite:"rg_russian2",lvl:.6,tilt:{power:2,punch:1.5,dur:1.5,foot:-1},color:"#e8eef4",grp:"gang"},
  ep_c1:{fst:"footwork",name:"偽動画のカメラマン",sprite:"rg_sasaeng1",lvl:-.9,tilt:{speed:1.5,iq:-1},color:"#b84d8c",grp:"gang"},
  ep_c2:{fst:"pressure",name:"ペンライトを持つサセンの新顔",sprite:"rg_sasaeng1",lvl:-.5,tilt:{punch:1.5,iq:-1.5},color:"#9b3d76",grp:"gang"},
  ep_c3:{fst:"counter",name:"サセンの副リーダー",sprite:"rg_sasaeng1",lvl:-.1,tilt:{counter:1.5,guard:1},color:"#7d2f60",grp:"gang"},
  ep_c4:{fst:"counter",name:"サセンのリーダー（新アカウント）",sprite:"rg_sasaeng2",lvl:.6,tilt:{counter:2,guard:1.5,punch:1},color:"#5b1f46",grp:"gang"}});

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
  if(rgIn(G,cid))return epInT(G,T,cid)?{n:"nar",t:`${nm}がこの旅に来ていて、誰に言われるでもなく先頭を歩いていく`}:{n:"nar",t:`${nm}からシリチャイジム経由でビデオ通話が来た。画面が車の揺れに合わせて揺れている`};
  return {n:"nar",t:`${nm}が、夕方からホテルのロビーで待っていた`};}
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
  if(!epRiders(G,T).length){playScene([...intro,epN("でも今夜は、この旅に戦える選手がいない。一緒に来た選手は、地元のリングでけがをしてしまった"),epN("この件はこの県に残っている。次の旅では、選手をもう一人連れてこよう")],()=>{save();done();},{bg:e.bg||REGION.hotelBg[r],look:"casual"});return;}
  e.__way=null;const W=(typeof EP_WAYS!=="undefined"&&EP_WAYS[e.id]||[]).filter(w=>!w.need||w.need===epCid(r)||epHas(G,T,w.need)).slice(0,3); /* v1.91.480: the region's champion leads her own chapters, in our camp or not */
  const opts=W.length?W.map(w=>({t:w.t,fx:()=>{go=1;e.__way=w;},then:(w.then||[]).filter(Boolean)})):[{t:e.go||"今夜、片をつけに行く",fx:()=>{go=1;}}];
  playScene([...intro,{n:"nar",t:"どうやって乗り込む？",choice:[...opts,{t:"今夜はまだ準備不足。次の旅にする",then:[epN("みんな部屋へ戻った。この件は、まだこの県で待っている")]}]}],()=>{
    if(!go){save();done();return;}const wf=(e.__way&&e.__way.fx)||{};if(wf.cost)G.cash-=wf.cost;epBout(G,T,e,r,wf.skip&&e.foes.length>1?1:0,done);},{bg:e.bg||REGION.hotelBg[r],look:"casual"});}
function epBout(G,T,e,r,i,done){const S=epS(G,r),N=e.foes.length,F=e.foes[i],K=QK[F.qk];
  const riders=epRiders(G,T).filter(f=>!(e.__lost||[]).includes(f.id));
  const fin=won=>{if(won){S.done[e.id]=gameWeek(G);G.rep=(G.rep||0)+.5;if(e.ally&&!S.ally.some(a=>a.nm===e.ally.nm))S.ally.push({...e.ally});G.log=G.log||[];G.log.push(`${EPIC[r].title} · ${e.name}${e.clue?` · 手がかりを入手：${e.clue} (${epClues(G,r)}/4)`:""}`);
      const wf=(e.__way&&e.__way.fx)||{};if(wf.rep)G.rep+=wf.rep;if(wf.allySk&&e.ally){const a=S.ally.find(x=>x.nm===e.ally.nm);if(a)a.sk=Math.min(5,(a.sk||4)+wf.allySk);}}
    playScene([...((won&&e.__way&&e.__way.wx)||[]),...(won?e.win(G,T):e.lose(G,T))].filter(Boolean),()=>{save();done();},{bg:e.bg||REGION.hotelBg[r],look:"casual"});};
  if(!riders.length){fin(false);return;}
  let pick=null;
  playScene([{n:"npc",who:K.name,t:F.t},{n:"nar",t:`${EPIC[r].title} 第${i+1}/${N} · 誰を出す？`,choice:[
    ...riders.slice(0,4).map(f=>({t:`派遣：${f.name} （疲労 ${Math.round(f.fatigue||0)})`,fx:()=>{pick=f.id;}})),
    {t:"いったん引いて、また来る",then:[epN("ジムはいったん引き上げた。この話はまだ終わっていない")]}]}],()=>{
    if(!pick){fin(false);return;}
    const me=G.F[pick],inj=me.injury||0,opp=makeQ(G,F.qk,pick,`ep_${r}_${e.id}_${i}`);
    const b={id:`rge${gameWeek(G)}_${e.id}_${i}`,a:pick,b:opp,week:G.week,tier:"quest",rounds:3,win:0,lose:0,region:{r,side:1},bg:e.ring||"bg_local.webp",title:EPIC[r].title,...epEdge(e,F)};
    openFight(b,()=>{me.injury=inj;const L=G.region.lastRes,res=L&&L.bid===b.id?L.res:null;save();
      if(res!=="W"){/* v1.91.388: one rematch a night with someone else */if(!e.__rt&&epRiders(G,T).some(f=>f.id!==pick&&!(e.__lost||[]).includes(f.id))){e.__rt=1;(e.__lost=e.__lost||[]).push(pick);playScene([epN(`${me.name}は一戦落とした…でも今夜はもう一度だけ、ほかの選手で雪辱できる`)],()=>epBout(G,T,e,r,i,done),{bg:e.bg||REGION.hotelBg[r],look:"casual"});return;}fin(false);return;}
      if(i+1>=N){fin(true);return;}
      playScene([epN(`${me.name}の勝ち！ ${(e.between||[])[i]||""}`)],()=>epBout(G,T,e,r,i+1,done),{bg:e.bg||REGION.hotelBg[r],look:"casual"});});},{bg:e.bg||REGION.hotelBg[r],look:"casual"});}

/* ---------- the big clash (back home at the camp, a week after the last clue) and the invitation ---------- */
function epWeekScene(G,done){const R=G.region,now=gameWeek(G);if(!R||!R.ep)return false;
  for(const r of RG_ORDER){const E=EPIC[r],S=R.ep[r];if(!E||!S)continue;
    if(!S.fin&&epAllDone(G,r)&&!(R.champ&&R.champ[r]&&R.champ[r].state==="won")){if(!S.cupWait&&now>=Math.max(...Object.values(S.done))+1){S.cupWait=now;playScene([{n:epCid(r),l:"casual",f:"happy",t:EP_CUPWAIT[r]},epN(`証拠が四つそろった · まずカップに勝とう：${RG[r].name}、そのあとに大きな戦いが来る`)],()=>{save();done();},{bg:E.inviteBg||REGION.hotelBg[r],look:"casual"});return true;}continue;} /* v1.91.480 (Man): the cup comes before the big clash */
    if(!S.fin&&epAllDone(G,r)&&now>=Math.max(...Object.values(S.done))+1&&(S.finTry==null||now>=S.finTry+2)){S.finTry=now;epFinal(G,r,done);return true;}
    if(S.fin&&!S.inv&&now>=S.fin+1){S.inv=now;playScene(E.invite(G).filter(Boolean),()=>{save();if(E.inviteAfter)E.inviteAfter(G,()=>{save();done();});else done();},{bg:E.inviteBg||BR_BG[r],look:"casual"});return true;}}
  return false;}
function epFinal(G,r,done){const E=EPIC[r],F=E.fin,S=epS(G,r),e={...F,id:"fin",__rt:0,__lost:[]};let go=0;
  playScene([...F.intro(G).filter(Boolean),{n:"nar",t:"ジムのみんな、準備はいい？",choice:[{t:F.go||"ジム総出で行く",fx:()=>{go=1;}},{t:"あと二週間、準備の時間がほしい",then:[epN("みんなは練習に戻った。この話は、また戻ってくる")]}]}],()=>{
    if(!go){save();done();return;}
    const end=won=>{if(won){S.fin=gameWeek(G);G.rep=(G.rep||0)+3;G.log=G.log||[];G.log.push(`${E.title} · 物語が完結：${RG[r].name} · 名声 +3`);}
      playScene((won?F.win(G):F.lose(G)).filter(Boolean),()=>{save();done();},{bg:F.bg,look:"casual"});};
    if(F.pre)F.pre(G,()=>epBoutCamp(G,e,r,0,end),e);else epBoutCamp(G,e,r,0,end);},{bg:F.bg,look:"casual"});}
function epBoutCamp(G,e,r,i,end){if(i===e.foes.length-1&&!e.__evAsk&&typeof EP_EVID!=="undefined"&&EP_EVID[r]){e.__evAsk=1;epEvidence(G,e,r,()=>epBoutCamp(G,e,r,i,end));return;}
  const N=e.foes.length,F=e.foes[i],K=QK[F.qk],riders=roster(G).filter(f=>!(f.injury>=3)&&!(e.__lost||[]).includes(f.id)).sort((a,b)=>(a.fatigue||0)-(b.fatigue||0));if(!riders.length){end(false);return;}
  let pick=null;
  playScene([{n:"npc",who:K.name,t:F.t},{n:"nar",t:`${EPIC[r].title} · 大一番 第${i+1}/${N} · 誰を出す？`,choice:[
    ...riders.slice(0,5).map(f=>({t:`派遣：${f.name} （疲労 ${Math.round(f.fatigue||0)})`,fx:()=>{pick=f.id;}})),
    {t:"いったん引く。準備の時間がほしい",then:[epN("ジムは立て直しのため引き上げた。この戦いはまだ待っている")]}]}],()=>{
    if(!pick){end(false);return;}
    const me=G.F[pick],inj=me.injury||0,opp=makeQ(G,F.qk,pick,`epf_${r}_${i}`);
    const b={id:`rgef${gameWeek(G)}_${r}_${i}`,a:pick,b:opp,week:G.week,tier:"quest",rounds:3,win:0,lose:0,region:{r,side:1},bg:e.ring,title:EPIC[r].title,...epEdge(e,F,i===N-1)};
    openFight(b,()=>{me.injury=inj;const L=G.region.lastRes,res=L&&L.bid===b.id?L.res:null;save();
      if(res!=="W"){if(!e.__rt&&roster(G).some(f=>f.id!==pick&&!(f.injury>=3)&&!(e.__lost||[]).includes(f.id))){e.__rt=1;(e.__lost=e.__lost||[]).push(pick);playScene([epN(`${me.name}が負けた…それでもジムのみんなは立っている。もう一度、ほかの選手で雪辱できる`)],()=>epBoutCamp(G,e,r,i,end),{bg:e.bg,look:"casual"});return;}end(false);return;}if(i+1>=N){end(true);return;}
      playScene([epN(`${me.name}の勝ち！ ${(e.between||[])[i]||""}`)],()=>epBoutCamp(G,e,r,i+1,end),{bg:e.bg,look:"casual"});});},{bg:e.bg,look:"casual"});}

/* ---------- what the pages show ---------- */
function epLine(G,r){const E=EPIC[r];if(!E||!G.region)return "";
  if(!epStarted(G,r)){const R=G.region,S=(R.side||{})[r]||{};/* v1.91.388: her act-1 trouble is still open — say where to pick it up */
    if(!S.won&&((R.cups||[]).includes(r)||Object.keys(R.belts[r]||{}).length>=4))return `<div class="ep-line">📜 やり残した話：${esc(RG[r].champ)} · 旅先：${esc(RG[r].name)}にもう一度行くと、続きに挑める</div>`;
    if(r==="central"&&S.won&&!R.kritOut)return `<div class="ep-line">📜 ${esc(E.title)} · もうすぐジムに訪ねてくる人がいる</div>`;return "";}const S=epS(G,r),n=epClues(G,r),O=epOpen(G,r),R=G.region;
  if(S.inv)return `<div class="ep-line done">📜 ${esc(E.title)} · 終了${brOf(G,r)?" · 支部あり":" · ジム ▸ 支部 で支部を開ける"}</div>`;
  if(S.fin)return `<div class="ep-line done">📜 ${esc(E.title)} · 解決済み · 次の知らせを待とう：${esc(RG[r].champ)}</div>`;
  if(epAllDone(G,r))return `<div class="ep-line hot">📜 ${esc(E.title)} · 手がかりがそろった ${n}/4 · 大きな戦いがもうすぐジムに来る</div>`;
  const next=E.eps.find(e=>!S.done[e.id]),wait=next&&!(R.belts[r]||{})[next.dest];
  return `<div class="ep-line">📜 ${esc(E.title)} · 手がかり ${n}/4${O.length?` · <b>待っている話の場所：${O.map(e=>esc(ROAD_DEST[e.dest].name)).join(" · ")}</b>（その県の地元のリングへ出かけよう）`:wait?` · 先に県のベルトを取ろう：${esc(ROAD_DEST[next.dest].name)}、そうすれば話が先へ進む`:""}</div>`;}
const epBadge=(G,dest)=>epDueAt(G,dest)?`<span class="ep-badge">📜 待っている話がある</span>`:"";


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
      h=h.replace(new RegExp(`(data-v="${p}">[^<]*)<small[^>]*>[^<]*</small>`),(m,a)=>`${a}<small class="ep-due">${got?"":`${D.km}km · `}📜 物語が待っている${nm?` · ${esc(nm)}も行きたいはず`:""}</small>`);}}catch(e){}return h;};
  /* the quick-trip box is always offered for a story trip */
  const q0=REGION.canQuick;REGION.canQuick=function(G,dest){return q0.call(this,G,dest)||(!!epDueAt(G,dest)&&!!((G.region.arrived||{})[ROAD_DEST[dest].r]));};}

const EPIC={};

/* ================= ภาคเหนือ · ใบบัว · เงาจินหลง ================= */
EPIC.north={title:"金龍の影",cid:"baibua",land:2,inviteBg:"home_baibua",
 eps:[
  {id:"n1",dest:"chiangrai",name:"メコン川の水上賭場",bg:"river_night",ring:"bg_ring_chiangrai.webp",clue:"賭場の帳簿",
   ally:{role:"mgr",nm:"メコン川の渡し船の船頭 カムおじさん",sk:4,tr:"steady"},
   foes:[{qk:"ep_n1",t:"ここは親分のリングだ。よそ者は上がれない。サンドバッグになりに来たなら別だがな"},{qk:"ep_n2",t:"乗る船を間違えたな、チェンマイのジム"}],
   between:["船の客が一斉に静まった。もう一人の番人が革ジャンを脱ぎ捨てる"],
   intro:(G,T)=>[epMeet(G,T,"north"),
    epC("north","sad","ジンロンが引いてから、スパは穏やかです…でも父が、チェンセーンに新しい水上賭場ができたと聞いてきました。番人は黒い革ジャンで、ロン兄貴の手下にそっくりだそうです"),
    epN("夜九時のメコン川。大きな船が川の真ん中に止まり、幕の隙間からオレンジの明かりが漏れている。ムエタイの歓声が岸まで響いてきた"),
    epN("渡し船の船頭のカムおじさんが、桟橋で煙草を吸いながら小声で言った。あの船では毎晩賭け試合があって、借金を作った者は土地を奴らに売らされるのだと"),
    epGirl(G,T,{kati:"借金のかたに土地を売らせる…前に、バイブアさんのスパを取ろうとした時と同じです",mali:"マリ、あの船ちょっと怖いです～…でも、放っておいたら、このへんの人がもっと困っちゃいますよね",any:"私たちが行かなきゃ、もう誰も行かないと思う"}),
    epC("north","angry","あの船のお金がどこへ流れているのか知りたいです。カムおじさんの話では、帳簿は船尾の金庫にあるそうです")],
   go:"カムおじさんに船をつけてもらい、船の上のリングに上がる",
   win:(G,T)=>[epN("番人二人が船の床に転がった。客が一斉に逃げ出し、カムおじさんは五分で船尾の金庫をこじ開けた"),
    epC("north","sad","帳簿です…どのページも、送金先は同じ口座。聞いたことのない会社の名前です"),
    epNpc("カムおじさん","メコンで三十年船を漕いできたが、あの船に乗り込む度胸のある奴は初めて見た…わしの船の鍵だ、持っていきな。夜の見張りがほしい時は呼べ。どうせわしは眠れん"),
    epN("一つ目の手がかり：賭場の帳簿。お金はすべて「黒幕」一人に流れている")],
   lose:()=>[epN("ジムは岸へ引き上げた。あの船はまだ、メコンの真ん中でオレンジに光っている")]},
  {id:"n2",dest:"nan",name:"ボークルアの塩の土地",bg:"mountain",ring:"bg_ring_nan.webp",clue:"偽の権利書",
   ally:{role:"coach",nm:"ボークルアの老師範 ペーン先生",sk:4,tr:"old"},
   foes:[{qk:"ep_n2",t:"村の連中はもう売る契約をした。お前が何の用だ"},{qk:"ep_n3",t:"この土地は黒幕のものだ。塩だろうが金だろうが、全部な"}],
   between:["遠くから見ていた村の人たちが、土のリングへ近づき始めた"],
   intro:(G,T)=>[epMeet(G,T,"north"),
    epNpc("バイブアの父","ボークルアの村の人から、父に電話がありました。塩を作る村の土地が全部売られたと、権利書を持った人が来たそうです。何百年も続く塩の井戸を壊して、リゾートにするって","baibua_dad"),
    epN("ボークルアでは、村の人たちが塩炊きのかまどを囲んで立っていた。大きな鉄鍋からまだ湯気が上がり、その横に、書類を持った黒い革ジャンの男が二人いる"),
    epN("村の老師範ペーン先生は、寺の前の土のリングのそばにサンダルを脱いで置いた。あの連中と話すなら、連中にわかる言葉で話すしかないと言う"),
    epC("north","angry","この権利書は絶対に偽物です。ここはお寺の土地ですから。実物を父に見せないと")],
   win:(G,T)=>[epN("書類を持った男たちは、書類を捨てて車で逃げた。ペーン先生は地面に落ちた権利書を拾い、日にかざした"),
    epNpc("ペーン先生","ガルーダの印が曲がってる。地番も郡の台帳と合わん…束ごと偽物だ"),
    epC("north","happy","父に渡します。父は郡の土地課に知り合いがいるんです"),
    epNpc("ペーン先生","お前さん、土の上でも戦えるんだな…今どきの若いのは、マットの上だけかと思っとったよ。わしはもう年だが、まだ教えられる技はいくつもあるぞ"),
    epN("二つ目の手がかり：偽の権利書。賭場の帳簿と同じ会社の印が押してある")],
   lose:()=>[epN("ジムはいったん引き上げた。ボークルアの村の人たちは、一晩中かまどの番をしていた")]},
  {id:"n3",dest:"uttaradit",name:"ラップレーのドリアン園",bg:"farm",ring:"bg_ring_uttaradit.webp",clue:"日付をさかのぼった契約書",
   ally:{role:"teacher",nm:"ラップレーの農園主の娘 モーントーン",sk:4,tr:"kids"},
   foes:[{qk:"ep_n3",t:"農園主は契約にサインした。ドリアンは全部、こっちの値段で売ってもらう"},{qk:"ep_n2",t:"ムエタイの女はリングへ帰りな。農園のことに口を出すな"}],
   between:["もう一人の手下が、ドリアンのかごを置いて代わりに上がってきた"],
   intro:(G,T)=>[epMeet(G,T,"north"),
    epN("ラップレーの山のドリアン園。木の根元に実がごろごろ落ちているのに、誰も拾おうとしない。ジンロンの手下が山を下りる道を見張っているからだ"),
    epN("農園主の娘モーントーンの話では、父親は半値で全部のドリアンを売る契約に、無理やりサインさせられた。しかも契約の日付は、六か月前にさかのぼっている"),
    epHas(G,T,"kati")?{n:"kati",l:"casual",f:"angry",t:"ターサオ師範の祠はすぐそこなのに…ラップレーの人にこんなことするなんて、許せません"}:null,
    epHas(G,T,"kati")?epC("north","happy","カティ…一緒に行きましょう。ターサオの二人が並んで"):epC("north","angry","ターサオ師範の祠は、ここから十キロもないんです…これは、黙っていられません")],
   win:(G,T)=>[epN("農園の見張り二人は降参し、書類かばんを自分からモーントーンに返した"),
    epNpc("モーントーン","本物の契約書…本当に日付がさかのぼってる。父さん、農園の真ん中で囲まれてサインしたんだ"),
    epHas(G,T,"kati")?{n:"kati",l:"casual",f:"happy",t:"ターサオが、ラップレーを守れましたね…歴代の師範も、きっと喜んでます"}:null,
    epNpc("モーントーン","明日、子どもたちに話すね。うちの農園のために戦ってくれたお姉さんがいたって…きっとクラス全員、ムエタイを習いたがるよ"),
    epN("三つ目の手がかり：日付をさかのぼった契約書。偽の権利書と同じ立会人のサインがある")],
   lose:()=>[epN("ジムは山を下りた。ドリアンは、まだ誰にも拾われずに転がっている")]},
  {id:"n4",dest:"lampang",name:"ランパーンの陶器工場",bg:"night_north",ring:"bg_ring_lampang.webp",clue:"株主名簿",
   foes:[{qk:"ep_n4",t:"工場は閉まってる。客はお断りだ"},{qk:"ep_n3",t:"鶏の絵の茶碗は一つ五バーツ。だが倉庫の中身は百万もする。お前は見ちゃいけなかったな"},{qk:"ep_n5",t:"黒幕に雇われたのは、これを守るためだ。負けるためじゃない"}],
   between:["二人目の見張りが倉庫の明かりをつけた。リングのまわりに、鶏の茶碗が山のように積まれている","隅で見ていた雇われ選手が、ゆっくり立ち上がった"],
   intro:(G,T)=>[epMeet(G,T,"north"),
    epC("north","sad","帳簿の会社も、権利書も、契約書も…登記の住所が全部同じでした。ランパーンの古い鶏茶碗の工場です"),
    epN("古い陶器工場は、一つの階だけ明かりがついていた。倉庫の前に黒いナンバーのバンが三台。ろくろの音は一つも聞こえない"),
    epGirl(G,T,{rin:"何も作っていない工場に、毎日お金が出入りする…どう見ても資金洗浄です",ploy:"中に、見られたら困るものがあるはず",any:"明かりは一つの階だけ。なのに車は三台…"}),
    epN("真ん中のバンの中で電話が鳴った。出た男は「はい、親分…はい」とだけ言って、ちょうどこちらを振り返った")],
   win:(G,T)=>[epN("倉庫の奥の書類棚に、会社の株主名簿があった。名前は全部偽名。ただ、最後のサインだけは、どのページも同じだ"),
    epC("north","angry","このサイン…父に届いた、スパの買収の手紙で見たことがあります"),
    epN("真ん中のバンが、中の人を見られる前に走り去った。窓は全部真っ黒だった"),
    epN("四つ目の手がかり：株主名簿。すべての道が、黒幕一人につながっている")],
   lose:()=>[epN("ジムはいったん引き上げた。三台のバンは、まだ倉庫を見張っている")]},
  {id:"n5",dest:"lampang",after:"n4",name:"ロン兄貴の復讐",bg:"night_north",ring:"bg_ring_lampang.webp",
   foes:[{qk:"ep_n5",t:"親分の書類を持ち出したな。親分はご機嫌斜めだ"},{qk:"ep_n6",t:"前は油断した。今回は、上着も脱がずに片づけてやる"}],
   between:["ロン兄貴が自分でリングに上がった。今回は、後ろに手下が一人もいない"],
   intro:(G,T)=>[epMeet(G,T,"north"),
    epN("ランパーンに戻った最初の夜、全員の部屋のドアの下に紙が差し込まれていた。どれも同じ字だ。「古い工場の駐車場、午前零時」"),
    epNpc("ロン兄貴","お前らのせいで、親分の前で恥をかいた…今夜、返してもらう。証拠も記者もいらない。あるのは拳だけだ","hialong_angry"),
    epC("north","angry","ロン兄貴、今夜負けたら、親分に伝えてください。北部は、売り物じゃありませんって")],
   go:"挑戦を受け、午前零時の駐車場へ行く",
   win:(G,T)=>[epNpc("ロン兄貴","…お前らは、黒幕が誰か知らない。何もわかっちゃいないんだ","hialong"),
    epN("ロン兄貴の上着の中で電話が震えた。彼は出ない。鳴りやむまで、ただ震わせておいた"),
    epNpc("ロン兄貴","二週間後、親分がメーリムに新しいリゾートを開く。VIP客にムエタイの見世物を出す…親分に会いたいなら、そこへ行け","hialong"),
    epN("ロン兄貴は一人で駐車場を出ていき、二度と振り返らなかった")],
   lose:()=>[epN("ロン兄貴は笑って、闇の中へ戻っていった。次の旅で、もう一度雪辱の機会がある")]}],
 fin:{bg:"gala",ring:"bg_gala_ballroom.webp",
  /* v1.91.389: the special round — the boss cuts the lights before the first bout; the camp chooses how to light the ring */
  pre:(G,go,ee)=>{let pick=0;playScene([epN("最初の一組がリングに上がる前、宴会場の明かりが一斉に消えた。残ったのは、二階のVIPルームの光だけ。客は息をのんだ"),
    epC("north","angry","黒幕は、暗闇で戦わせたいんです…お客さんに、私たちが倒れるところを見せるために"),
    {n:"nar",t:"どうする？",choice:[
     {t:"みんなのスマホのライトでリングを照らす",fx:()=>{pick=1;},then:[epN("ジムのみんなが同時にスマホを掲げた。客のテーブルにも、一つ二つと光がともる。真ん中のリングが少しずつ明るくなり、戦えるようになった")]},
     {t:"バイブアの父に配電盤を探してもらう",fx:()=>{pick=2;},then:[epNpc("バイブアの父","スパを三十年やってきたからね。どこのホテルも、配電盤は厨房の裏と決まってるんだ","baibua_dad"),epN("二分後、リングの明かりが一つだけ戻った。ちょうどリングの真ん中を照らしている")]}]},
    epC("north","happy","暗くても、ジムのみんなの声は聞こえます…それで十分です")],()=>{if(typeof rgMeet==="function")rgMeet(G,"baibua",pick?2:1);if(ee)ee.__cond=pick===2?"gala_lit":"gala_phone";save();go();},{bg:"gala",look:"casual"});},
  foes:[{qk:"ep_n5",t:"お客は、女が倒れるのを見に金を払ってる。がっかりはさせないさ"},{qk:"ep_n4",t:"VIPルームが見てる。親分の前では負けられない"},{qk:"ep_n6",t:"もう決めた。俺は自分のために戦う。親分のためじゃない"}],
  between:["二階のVIPルームのカーテンがかすかに動いた。でも、後ろにいる人は誰にも見えない","宴会場の客の声が、テーブルごとに静まっていく"],
  intro:G=>[epN("金の縁取りの黒い招待状が、シリチャイジムに届いた。「メーリムのリゾート開業式、特別なお客様へのムエタイの宴。シリチャイジムを三試合にご招待」差出人の名前はない"),
   epC("north","angry","黒幕が、自分から招いてきました…私も行きます。父と母も行きます。四つの証拠は、もう父のかばんに入っています"),
   epNpc("バイブアの父","記者を三社呼んで、リゾートの前で待ってもらう。最後の一戦に勝ったら、書類を持って中へ入るよ","baibua_dad"),
   epN("開業の夜、宴会場は夜会服の客でいっぱいだった。真ん中にリングがあり、二階には黒いガラスのVIPルームが一つだけある")],
  win:G=>[epN("ロン兄貴はコーナーに座り込み、グローブを外して横に置くと、シリチャイジムのマネージャーに一度だけうなずいた"),
   epN("バイブアの父が三社の記者と入ってきた。フラッシュが部屋じゅうを照らし、VIP客が一人また一人と逃げ出す"),
   epN("ジムのマネージャーの電話が鳴った。番号は非通知。男の声がゆっくりと言った。「あなたの小さなジムのおかげで、何億も消えましたよ…おめでとう」そして切れた"),
   epN("VIPルームのカーテンが開いた。中は空っぽ。口をつけていないワイングラスが一つあるだけだ"),
   epC("north","happy","終わりました…村の人の土地も、ボークルアも、ラップレーの農園も、父のスパも、もう全部安全です"),
   epN("翌週、メーリムのリゾートが営業停止になったニュースが、北部のすべての新聞の一面に載った")],
  lose:G=>[epN("シリチャイジムは宴会場から引き上げた。バイブアの父は、まだ証拠の書類を抱きしめている。「大丈夫、時間はある」黒幕は二週間後に、また宴を開く")]},
 invite:G=>[epN("バイブアの両親が、朝早く車でシリチャイジムに来た。車には果物のかごと、ラップレーのドリアン二つ、ボークルアの塩が一壺"),
  epNpc("バイブアの母","村の人たちが、みなさんにお礼をって","baibua_mom_soft"),
  epNpc("バイブアの父","ジンロンが目をつけていたメーリムの山すその土地です。持ち主は、もう誰にも売りたくない…助けてくれたジムに使ってほしいそうです","baibua_dad_smile"),
  epC("north","flustered","父も母も、シリチャイジムがチェンマイの山側に支部を開いてくれたらって…場所は、私がご案内します"),
  epN("シリチャイジムの北部支部を開けるようになった · 土地は ジム ▸ 支部 で見に行ける · メーリムの山すその土地は特別価格","open")]};

/* ================= ภาคอีสาน · ทับทิม · สายเลือดมวยโคราช ================= */
/* her brother Nil signed with the Naka League; the secret (he did it to pay for their father's back) comes out in Ubon.
   He tears up the contract in the big clash but stays gruff — the warmth stays in her chats and cards (sticker, the empty seat). */
EPIC.isan={title:"コラートムエタイの血筋",cid:"tabtim",land:2,inviteBg:"camp_phimai",
 eps:[
  {id:"i1",dest:"udon",name:"バーンチエンの子どもジム",bg:"night_isan",ring:"bg_ring_udon.webp",clue:"ナーガリーグの子ども用契約書（14.3条）",
   ally:{role:"teacher",nm:"バーンチエンの学校の校長 ソムポーン先生",sk:4,tr:"fun"},
   foes:[{qk:"ep_i1",t:"この子たちも、保護者も、もうサインした。何を邪魔しに来た"},{qk:"ep_i2",t:"ナーガは子どもに奨学金も飯もやってる。お前に何ができる"}],
   between:["もう一人のスカウトが、契約書のファイルを舞台裏に隠してから、代わりに上がってきた"],
   intro:(G,T)=>[epMeet(G,T,"isan"),
    epC("isan","angry","バーンチエンの学校の校長先生から、タプティムに電話が来たんだ。五、六年生の半分が、ナーガの開いた子どもジムに行っちゃって、もう一か月も学校に来てないって"),
    epN("バーンチエン遺跡の隣の子どもジム。入口に緑と金の横断幕が下がっている。「ナーガリーグ 小学生から王者を育てる」。小さな子どもたちが、昼から暗くなるまでミットを蹴っていた"),
    epNpc("ソムポーン先生","月に二千バーツもらえるから、保護者はサインしたんです。でも、十四条を読んだ人はいません。私は読んで、眠れなくなりました"),
    (G.seen||{})["rgd_tabtim_ms_4"]?epC("isan","sad","14.3条…弟が、法学部の教室でスクリーンに出してたのと同じ条項だ。十八歳になる前にやめたら、家族が十倍にして返さなきゃいけない"):epC("isan","sad","14.3条…法学部の弟に送って読んでもらったよ。十八歳になる前にやめたら、家族が十倍にして返さなきゃいけないって")],
   win:(G,T)=>[epN("ナーガのスカウト二人がピックアップで逃げていった。プラスチックの椅子の上に、契約書の原本を置いたままで"),
    epNpc("ソムポーン先生","子どもたち、これで学校に戻れます…三十年教えてきて、今日ほど真剣に何かを見つめる子どもたちは初めてでした。ムエタイと勉強は、両立できますね"),
    epC("isan","happy","弟に契約書の写真を送るね。この条項…ニン兄ちゃんがサインしたのと、そっくりだ"),
    epN("一つ目の手がかり：ナーガリーグの子ども用契約書。14.3条は、ニン兄ちゃんがサインした契約と同じだった")],
   lose:()=>[epN("ジムはいったん引き上げた。子どもたちは、日が暮れてもまだミットを蹴っている")]},
  {id:"i2",dest:"khonkaen",name:"コーンケン大学のリング",bg:"hall",ring:"bg_ring_khonkaen.webp",clue:"診断書",
   ally:{role:"mgr",nm:"コーンケンの医学生 プレーオ先生",sk:4,tr:"steady"},
   foes:[{qk:"ep_i2",t:"三日で五キロ減量。ナーガの選手なら誰でもできる。できない奴は選手じゃない"},{qk:"ep_i3",t:"あの子が倒れたのは根性がないからだ。俺のせいじゃない"}],
   between:["ナーガのコーチがタオルを床に叩きつけ、大声で雇われ選手をリングに呼んだ"],
   intro:(G,T)=>[epMeet(G,T,"isan"),
    epN("コーンケン大学のチャリティー試合。第二ラウンド、ナーガの子ども選手が、パンチも受けていないのにリングの真ん中で倒れた"),
    epN("プレーオという医学生がリングに駆け上がって手当てをした。子どもは青ざめ、唇が乾いている。ナーガのコーチは、コーナーで腕を組んだままだ"),
    epNpc("プレーオ先生","ひどい脱水です…十三歳の子に、三日で五キロも落とさせるなんて。誰がこんなことを許したんですか！"),
    epC("isan","angry","タプティムが自分で上がってもいいよ！止めないで！"),
    epGirl(G,T,{rin:"この子の診断書は、いちばんいい証拠です。捨てさせないでください",ploy:"こんなコーチに、二度と子どもを任せちゃいけない",any:"ここはうちのジムにやらせてください。タプティムさんは、先にその子をお願いします"})],
   win:(G,T)=>[epN("ナーガのコーチは荷物をまとめ、舞台裏から逃げた。あの子は大学の医務室で点滴を受けている"),
    epNpc("プレーオ先生","診断書は全部書きました。教授のサインもあります…これからは、子どもの体重をまともに管理するジムとしか働きません。このジムの名前、メモしておきました"),
    epC("isan","sad","ニン兄ちゃんも、昔こうやって減量してた。タプティムがまだ小さい頃…父ちゃんに叱られて、兄ちゃん、泣いてた。今でも覚えてる"),
    epN("二つ目の手がかり：診断書。ナーガは子どもを機械のように扱っている")],
   lose:()=>[epN("ジムはいったん引き上げた。プレーオ先生は、一晩中その子に付き添っていた")]},
  {id:"i3",dest:"buriram",name:"ブリーラムのナーガのスカウト",bg:"fair",ring:"bg_ring_buriram.webp",clue:"スアダーンの息子の契約書",
   ally:{role:"coach",nm:"寺のリングで三度の王者 スアダーン",sk:4,tr:"hot"},
   foes:[{qk:"ep_i1",t:"ナーガはこの地方の誰でも買える。お前もだ。値段を言え"},{qk:"ep_i3",t:"スアダーンの奴が裏切った。俺が代わりに上がる"}],
   between:["スアダーンがシリチャイジムのコーナーに立ち、タンクトップを脱いで肩に掛け、誰よりも大声で応援した"],
   intro:(G,T)=>[epMeet(G,T,"isan"),
    epN("ブリーラムの大きなスタジアムの脇の駐車場。ネオンレッドの入った黒いジャケットのスカウトが、バンにもたれて分厚い封筒を持っている"),
    epNpc("スアダーン","…縁日でお前らに勝負を挑んだのは、このわしだ。覚えてるか？","suea"),
    epNpc("スアダーン","せがれは十四だ。去年ナーガと契約した。今は学校にも行かず、ヒザが壊れるまで練習させられてる。取り戻したい…だが、違約金を払う金がない","suea_angry"),
    epNpc("スアダーン","あいつら、今日はもっと子どもを買いに来たんだ。わしは言ってやった。チェンマイの女のジムが止めに来るぞってな"),
    epC("isan","happy","スアダーンがこっちの味方だよ！あはは、誰が想像した？")],
   win:(G,T)=>[epN("ナーガのスカウトは封筒を車に放り込んで走り去った。スアダーンが、ズボンのポケットから四つ折りの紙を取り出した"),
    epNpc("スアダーン","せがれの契約書だ。取っておいた。条項は寸分違わん。使ってくれ…わしは人生の半分、間違った側で戦ってきた。残りは、お前らと同じコーナーに立つ","suea"),
    epN("三つ目の手がかり：スアダーンの息子の契約書。イサーンじゅうの子どもが、同じ契約書を結ばされていた")],
   lose:()=>[epN("ジムはいったん引き上げた。スアダーンは駐車場で一人、ナーガのバンを見つめていた")]},
  {id:"i4",dest:"buriram",after:"i3",name:"向こうのコーナーのニン兄ちゃん",bg:"fair",ring:"bg_ring_buriram.webp",
   foes:[{qk:"ep_i3",t:"お前らのジムに恥をかかせろと言われてる。タプティムの兄貴の目の前でな"},{qk:"ep_i4",t:"イサーンのスカウト長は、どのジムにも負けたことがない。女のジムにも負けん"}],
   between:["ナーガのコーナーで、ニン兄ちゃんがタオルを手に取った。でも、投げなかった"],
   intro:(G,T)=>[epMeet(G,T,"isan"),
    epN("ナーガがブリーラムの縁日の広場でシリチャイジムに挑戦状を出し、ニン兄ちゃんをナーガ側のセコンドに座らせた"),
    epNpc("ニン兄ちゃん",(G.seen||{})["rgd_tabtim_ms_1"]?"…お前の蹴りは俺のパンチより上だ。もう認めてる。でも今日は、ナーガにここへ座れって言われた。何も聞くな":"…ナーガにここへ座れって言われた。何も聞くな","nil"),
    epC("isan","sad","ニン兄ちゃん…なんでナーガにサインしたのか、タプティムに一度も話してくれなかったよね"),
    epNpc("ニン兄ちゃん","知らなくていい","nil")],
   go:"リングに上がって、ニン兄ちゃんに見せる",
   win:(G,T)=>[epN("最終ラウンド。ナーガの選手がまた立ち上がろうとした。ニン兄ちゃんが何かをささやき、自分でリングにタオルを投げた"),
    epNpc("ニン兄ちゃん","…もういい。これ以上、誰もけがさせたくない","nil"),
    epN("ナーガのスカウトがニン兄ちゃんを大声でなじった。彼は黙って広場を出ていき、一度も振り返らなかった"),
    epC("isan","sad","兄ちゃん、自分でタオル投げた…人のために負けを認めるところ、タプティム、初めて見たよ")],
   lose:()=>[epN("ジムはいったん引き上げた。ニン兄ちゃんはまだナーガのコーナーに座り、一度もこちらを見なかった")]},
  {id:"i5",dest:"ubon",after:"i4",name:"出されなかった手紙",bg:"mekong",ring:"bg_ring_ubon.webp",clue:"ニン兄ちゃんの手紙",
   foes:[{qk:"ep_i2",t:"この古いジムはもう閉まる。子どもはみんなナーガに移った"},{qk:"ep_i3",t:"この爺さんは十年もナーガの邪魔をしてきた。今夜で終わりだ"}],
   between:["老先生が物置の戸の前に立ちふさがり、一歩も動こうとしない"],
   intro:(G,T)=>[epMeet(G,T,"isan"),
    epN("コーンチアムのメコン川沿いにある、木造の古いジム。看板の塗装ははげて、もう読めない。練習している子どもは二人だけだ"),
    epC("isan","happy","父ちゃんが若い頃に習いに来たの、このジムなんだ。ここの先生が、父ちゃんにコラート流の蹴りを教えたんだよ"),
    epN("髪の真っ白な老先生が迎えに出てきた。その後ろで、ナーガの男が二人、サンドバッグを車に積み込んでいる"),
    epN("先生は小声で、タプティムに渡さなければならない物があると言った。でもその前に、この連中を追い払わなければ")],
   win:(G,T)=>[epN("ナーガの男たちはサンドバッグを元の場所に戻し、車で去った。老先生が木の机の引き出しを開け、しわくちゃの封筒を取り出した"),
    epN("ニン兄ちゃんの字だ。宛名はタプティム、出されないままだった。「父ちゃんの背中が壊れた。手術に二十万いる。ナーガと契約して、最初の金で医者に払った。父ちゃんには言うな。俺のあとを追ってサインするな。あの契約は人を食う。お前の蹴りはもう十分きれいだ。誰かに買ってもらう必要なんかない」"),
    epC("isan","sad","…ニン兄ちゃん…ずっとタプティムのこと、ひどく言ってたのは…"),
    epN("老先生の話では、ニン兄ちゃんはサインする前の晩、このジムで手紙を書いた。でも出す勇気がなくて、預けていったのだという"),
    epN("四つ目の手がかり：ニン兄ちゃんの手紙。ナーガリーグの違約金は、彼にはとても払えない額だった")],
   lose:()=>[epN("ジムはいったん引き上げた。老先生はまだ一人で、物置の戸を守っている")]}],
 fin:{bg:"tvstudio",ring:"bg_tvstudio.webp",
  foes:[{qk:"ep_i3",t:"兄妹対決の前座だ。全国生中継。ニュースになる覚悟をしておけ"},{qk:"ep_i2",t:"スカウトが言ってた。勝てば新しい契約、金は二倍だとな"},{qk:"ep_i4",t:"俺に勝ってから、契約の話をしろ"}],
  between:["スタジオの照明がシリチャイジムのコーナーを向いた。ペット兄ちゃんが、カメラの後ろで腕を組んで立っている","調整室がCMに切り替えろと指示した。でもカメラマンは切り替えない"],
  intro:G=>[epN("ナーガリーグが「コラート兄妹対決」の開催を発表した。全国生中継。メインはニン対タプティムだ"),
   epNpc("ペット兄ちゃん","兄妹をテレビで殴り合わせるなんて…父ちゃん、ニュースを見てから一日中ご飯を食べてない","phet"),
   epNpc("タプティムの弟","ニン兄ちゃんの契約書、最後まで読みました。14.3条の違約金は、強制された人には使えません。ナーガが子どもに強制した証拠があれば、契約は全部無効になります"),
   (G.seen||{})["rgd_tabtim_ms_1"]?epC("isan","sad","タプティムと兄ちゃんは、もう家の裏で勝負したことあるよ。一ラウンドで、お互いわかった…もう誰かに中継してもらわなくていい"):null,
   epC("isan","angry","四つの証拠はこっちにある…メインの前に、ナーガはシリチャイジムに前座の三試合をやらせるんだって。全部勝ったら、タプティム、マイクをもらう"),
   epN("コラートの大きなスタジオ。緑と金の照明に、壁いっぱいのナーガ・エナジードリンクの看板。ニン兄ちゃんは、控室の隅でうつむいて座っていた")],
  win:G=>[epN("タプティムがマイクを手にリングへ上がり、四つの証拠をカメラに突きつけた。子どもの契約書、診断書、スアダーンの息子の契約書、ニン兄ちゃんの手紙"),
   epC("isan","sad","タプティムは、自分の兄ちゃんとの殴り合いを誰にも見せない…兄ちゃんがサインしたのは、父ちゃんのため。お金のためじゃない"),
   epNpc("ニン兄ちゃん","…その手紙、どこで手に入れた","nil"),
   epN("ニン兄ちゃんがゆっくり立ち上がった。リングサイドのスカウトの手からナーガリーグの契約書を取り、カメラの前で真っ二つに破った"),
   epNpc("ペット兄ちゃん","…うちは、子どもを誰にも売らない","phet_smile"),
   epNpc("ニン兄ちゃん",(G.seen||{})["rgd_tabtim_ms_1"]?"抱きしめてもらえるなんて思うなよ…蹴りのことは、家で言った。二度は言わない":"抱きしめてもらえるなんて思うなよ…お前の蹴り、まあ、見られる程度にはなった","nil_smirk"),
   epN("翌週、ナーガリーグがイサーンの子どもの契約をすべて取り消したという記事が一面に載った。スアダーンの息子は学校へ戻った")],
  lose:G=>[epN("シリチャイジムは前座に敗れ、ナーガはメインを二週間延期した。タプティムは、まだ証拠のファイルを抱きしめている")]},
 invite:G=>[epN("タプティム、ペット兄ちゃん、ニン兄ちゃんがピックアップでシリチャイジムに来た。荷台には新しいロケット花火が一本。手描きの茶トラ猫の模様入りだ"),
  epNpc("ペット兄ちゃん","父ちゃんから伝言だ。ピマーイの家の裏の古い練習場、もう十年誰も使ってない…お前らのジムに使ってほしいって。ナーガの代わりに、近所の子に教えてやってくれ","phet_smile"),
  epNpc("ニン兄ちゃん","俺は送ってきただけだ。礼を言いに来たんじゃない","nil"),
  epC("isan","happy","兄ちゃん、送るためだけに四百キロも運転してきたんだよ。あはは"),
  epN("その夜、三人はシリチャイジムの真ん中で、茶トラ猫のロケット花火に火をつけた。ロケットは少しも傾かずに、まっすぐ空へ昇っていった"),
  epN("シリチャイジムのイサーン支部を開けるようになった · 土地は ジム ▸ 支部 で見に行ける · ピマーイの古い練習場は特別価格","open")],
 /* the special round: the three siblings light the orange-cat rocket together (RG_RKT with its own title and target) */
 inviteAfter:(G,done)=>{if(typeof RG_RKT==="undefined"){done();return;}
   playScene([epC("isan","happy","マネージャーさん、もう一回狙いをつけて！今度は三人いっしょに火をつけるよ。うちで上げた中で、いちばん高いやつにするんだ！")],()=>RG_RKT.open(best=>{const ok=best>=280;if(typeof rgMeet==="function")rgMeet(G,"tabtim",ok?3:1);G.rep=(G.rep||0)+(ok?1:0);save();
     playScene([epN(ok?`茶トラ猫のロケットは高く昇った。${best}メートル。タプティムの家で上げたどのロケットより高い。ニン兄ちゃんは手で顔を隠したけれど、笑っているのがみんなに見えた`:`茶トラ猫のロケットは昇っていった。${best}メートル。空のてっぺんには届かなかったけれど、三人は笑いすぎて地面に座り込んだ`),
       {n:"npc",who:"ペット兄ちゃん",img:"phet_smile",t:ok?"…これはお前ら三人のもんだ。もう俺一人のじゃない":"来年また上げよう。三人で"}],done,{bg:"camp_night",look:"casual"});},{title:"茶トラ猫のロケット · 三兄妹",who:"三兄妹の目標",mark:280}),{bg:"camp_night",look:"casual"});}};

/* ================= ภาคใต้ · ชบา · หมีขาวแห่งอันดามัน ================= */
/* never rewrite her past: the boat capsized in a storm, the old rope, her brother's "เธอม่ายผิด" letter live in her own chapters.
   The epic is White Bear chasing the family's boatyard; the clash makes her sail into a storm again, her brother walking at the end. */
EPIC.south={title:"アンダマンの白熊",cid:"chaba",land:2,inviteBg:"pier_south",
 eps:[
  {id:"s1",dest:"chumphon",name:"チュムポーン河口の喫茶店",bg:"night_south",ring:"bg_ring_chumphon.webp",clue:"みかじめ料の領収書",
   ally:{role:"mgr",nm:"河口の喫茶店の主 フアイ姐さん",sk:4,tr:"stingy"},
   foes:[{qk:"ep_s1",t:"この店は二か月遅れだ。今月は倍払ってもらう"},{qk:"ep_s2",t:"プーケットのバーは閉まったが、白熊はまだ腹を空かせてるんだ"}],
   between:["フアイ姐さんがポットをコンロに置き、店じゅうに叫んだ。「今日はコーヒーただだよ、ムエタイが見たけりゃ座りな！」"],
   intro:(G,T)=>[epMeet(G,T,"south"),
    epNpc("チャバーの兄","チュムポーン河口のフアイ姐さんの喫茶店から電話が来た。またみかじめ料を取りに来たという。領収書の頭書きは、ホワイトベアのバーとまったく同じだ","chaba_bro"),
    epC("south","angry","…バーは閉まった。でも、熊はまだ死んでない"),
    epNpc("チャバーの兄","ボリスはもう、プーケットの港を堂々と歩いているらしい。手下は、よその県の港に散って金を集めている","chaba_bro_sad"),
    epN("河口の古い喫茶店。大理石の丸テーブルに、炭火の上で沸くコーヒーポット。外国人の男が二人、ロティを食べて、お金を払わない"),
    epNpc("フアイ姐さん","あたしゃ店を四十年やってるけどね、みかじめ料なんて一度も払ったことないよ…でも今月は、手下にガラスを一枚割られちまった")],
   win:(G,T)=>[epN("外国人の男二人は店から逃げ出し、大理石のテーブルに領収書の帳面を忘れていった"),
    epNpc("フアイ姐さん","この領収書…下のサインはボリスじゃない。ディーマって人だ"),
    epC("south","sad","ディーマ…ボリスの右腕。まだ南部にいる"),
    epNpc("フアイ姐さん","あんたたちのコーヒーは、一生ただだよ…それと、ジムの帳簿、あたしにも見せな。数字を見ると手がうずうずするんだ"),
    epN("一つ目の手がかり：みかじめ料の領収書。ホワイトベアはまだ、南部じゅうで金を集めている")],
   lose:()=>[epN("ジムはいったん引き上げた。フアイ姐さんは、いつもより早く店を閉めた")]},
  {id:"s2",dest:"surat",name:"チャイヤーのマリの実家",bg:"mali_home",ring:"bg_ring_surat.webp",clue:"密輸船の時刻表",
   foes:[{qk:"ep_s2",t:"この家はドンサック港へ行く車の邪魔だ。どいてもらう"},{qk:"ep_s1",t:"婆さんがサインしないなら、代わりにムエタイジムと話をつけよう"}],
   between:["マリのお母さんが、ほうきを持って家の前に立ち、一歩も引かない"],
   intro:(G,T)=>[epMeet(G,T,"south"),
    epN("チャイヤーの小さな木の家。縁の下でハンモックが揺れ、縁側いっぱいに鉢の蘭が下がっている。黒いピックアップが二台、家の前をふさいでいた"),
    epNpc("マリのお母さん","毎日、家を売ってくれって人が来るのよ。港までの道を作るって…でも売らないわ。この家は、マリのお父さんが建てたんだもの","mali_mom"),
    epHas(G,T,"mali")?{n:"mali",l:"casual",f:"angry",t:"お母さんのおうちに手を出したら、マリ、許しませんからね！"}:epN("ジムにいるマリから電話が来た。声が震えている。「お母さんのこと、お願いします」"),
    (epHas(G,T,"mali")&&(G.flags||{}).chabaMali)?{n:"chaba",l:"casual",f:"sad",t:"…マリ。チャイヤー、二人で帰ってくるの、久しぶりだね",with:"mali"}:epHas(G,T,"mali")?epN("チャバーは家の前の垣根のところで立ったまま、中へ入ろうとしない。マリはちらっと振り返り、またお母さんのほうを向いた"):epC("south","sad","…チャイヤー。もうずっと帰ってなかった")],
   win:(G,T)=>[epN("黒いピックアップ二台が港のほうへ引いていった。運転手が紙を一枚落とした。午前二時にドンサック港を出入りする船の時刻表だ"),
    epNpc("マリのお母さん","ありがとうね…ジムのみんなも、本当にありがとう","mali_mom_tear"),
    (epHas(G,T,"mali")&&(G.flags||{}).chabaMali)?{n:"mali",l:"casual",f:"happy",t:"チャバーさん…今夜はマリのおうちに泊まっていってください。子どもの頃みたいに",with:"chaba"}:null,
    (epHas(G,T,"mali")&&(G.flags||{}).chabaMali)?{n:"chaba",l:"casual",f:"flustered",t:"…うん",with:"mali"}:null,
    epN("二つ目の手がかり：密輸船の時刻表。ホワイトベアは毎晩、ドンサック港から荷を運んでいる")],
   lose:()=>[epN("ジムはいったん引き上げた。マリのお母さんは、一晩中縁の下で家の番をしていた")]},
  {id:"s3",dest:"surat",after:"s2",name:"ドンサックで ディーマの復讐",bg:"pier_south",ring:"bg_pier_south.webp",
   foes:[{qk:"ep_s2",t:"ボスが言ってた。女のジムは首を突っ込みすぎる、思い知らせてやれってな"},{qk:"ep_s3",t:"プーケットで負けたのは、準備してなかったからだ。今夜は準備してきた"}],
   between:["最終のフェリーが港のリングをライトで照らし、乗客が甲板いっぱいに集まって見ている"],
   intro:(G,T)=>[epMeet(G,T,"south"),
    epN("午前二時のドンサック港。手に入れた時刻表のとおり、黒い高速艇が木箱をトラックへ積み込んでいる"),
    epN("背の高い、髪の短い男が木箱の陰から出てきた。チャバーはすぐに気づいた。ボリスの右腕、ディーマだ"),
    epC("south","angry","…あの高速艇。エンジンの音、覚えてる")],
   go:"トラックの前に立ちふさがり、港で戦う",
   win:(G,T)=>[epN("ディーマが木箱にもたれて座り込み、両手を上げた。ちょうど水上警察のサイレンが港に入ってくる"),
    epN("ディーマは英語混じりのタイ語で言った。ボリスは荷を全部プーケットに移した、警察の船が出られない嵐の夜を待っている、と"),
    epC("south","sad","…嵐の夜")],
   lose:()=>[epN("黒い高速艇は闇の中へ消えた。ジムは次の旅でまた来なければならない")]},
  {id:"s4",dest:"nakhonsi",name:"パークパナンの影絵芝居",bg:"nangtalung",ring:"bg_ring_nakhonsi.webp",clue:"目撃者",
   ally:{role:"coach",nm:"パークパナンの船長 マート船長",sk:4,tr:"hot"},
   foes:[{qk:"ep_s1",t:"この船はみんなホワイトベアに借金がある。どれでも差し押さえられる"},{qk:"ep_s2",t:"影絵芝居なら何でも言える。だが、海の上じゃ言えないぞ"}],
   between:["人形遣いが道化の声色で、幕の真ん中から一味をからかった。広場じゅうが笑う"],
   intro:(G,T)=>[epMeet(G,T,"south"),
    epN("パークパナンの漁村。十数隻の長い舳先の船が、鎖で柱につながれている。漁師たちは木陰で黙って座り、誰も口を開こうとしない"),
    epNpc("チャバーの父","村の人が怖がって、誰も何も話してくれない…でも今夜は、寺で影絵芝居がある。村じゅうが見に来るよ","chaba_dad"),
    epGirl(G,T,{rin:"面と向かって話せないなら、影絵に話してもらえばいいんです",mali:"マリ、縁日のたびにお母さんと影絵芝居を見てました～。道化が何を言っても、誰も怒らないんですよ",any:"影絵芝居で一味のことを村じゅうに見せれば、みんな話す勇気が出るはず"}),
    epN("その夜、人形遣いは新しい演目を引き受けてくれた。「白熊、船を奪う」。テンとヌイが幕の真ん中で白熊を罵り、前で見ていた一味の男たちの顔が赤くなっていく")],
   win:(G,T)=>[epN("一味の男たちは寺の広場から逃げ出した。漁師たちは立ち上がり、自分たちで船の鎖を一隻ずつ外していった"),
    epNpc("マート船長","話すよ…あいつらが船を奪った夜、話し声を聞いたんだ。次は「ラワイの船の修理場」だってな。チャバーの家のだ"),
    epC("south","angry","…お父さんの修理場"),
    epNpc("マート船長","お前さんのとこの選手は、立ち方が硬い地面向きだな…そのうち一週間、わしの船に乗せな。足がマングローブの根みたいにどっしりするぞ"),
    epN("三つ目の手がかり：目撃者。ホワイトベアは、チャバーの家の船の修理場を奪おうとしている")],
   lose:()=>[epN("ジムはいったん引き上げた。船はまだ、鎖で柱につながれている")]},
  {id:"s5",dest:"songkhla",name:"ラノートの系列店",bg:"sea",ring:"bg_ring_songkhla.webp",clue:"嵐の夜に荷を運ぶ日",
   ally:{role:"teacher",nm:"ソンクラーの英語の先生 エイミー先生",sk:4,tr:"eng"},
   foes:[{qk:"ep_s2",t:"この店どもが手を組んだのは、お前らのジムのせいだ。後悔させてやる"},{qk:"ep_s3b",t:"ディーマが捕まったから俺が来た。俺はあいつみたいに負けない"}],
   between:["系列の店の店主が十人以上、店の前に並んで立った。誰も店を閉めようとしない"],
   intro:(G,T)=>[epMeet(G,T,"south"),
    epN("ラノートにある、チャバーの家の南部料理の系列店。十数軒すべてが同じ張り紙を出している。「みかじめ料は払いません」"),
    epN("エイミーという英語の先生が、店が録音した一味の音声メッセージから一文を訳してくれた。「嵐がラワイに来る夜、ボスは修理場に荷を揚げる」"),
    epC("south","sad","…嵐"),
    epN("チャバーが、いつもより長く西の空を見ていた。海の上に雲が湧き始めている")],
   win:(G,T)=>[epN("一味の男たちは車で逃げた。十数軒の店が一斉に明かりをつけ、見に来たみんなに南部カレーのカノムジーンをふるまった"),
    epNpc("エイミー先生","あの音声、全部文字に起こして警察に送りましたよ…これから誰かがこのジムに早口で何か言ってきたら、ただで訳してあげます"),
    epNpc("チャバーの兄","気象局が発表した。二週間以内にラワイに嵐が来る…チャバー、海に出なくてもいいんだぞ","chaba_bro_sad"),
    epC("south","sad","…私が出なかったら、お父さんの修理場は残らない"),
    epN("四つ目の手がかり：嵐の夜に荷を運ぶ日。嵐がラワイに来る夜、ボリスはチャバーの家の修理場を奪いに来る")],
   lose:()=>[epN("ジムはいったん引き上げた。系列の店は、まだどこも同じ張り紙を出している")]}],
 fin:{bg:"pier_south",ring:"bg_pier_south.webp",
  foes:[{qk:"ep_s2",t:"どんなに嵐がひどくても、今夜荷を揚げろってボスの命令だ"},{qk:"ep_s3",t:"この夜のために牢屋を抜け出してきたんだ。もう負けない"},{qk:"ep_s4",t:"嵐の中、船を操ってきた娘…敬意は払う。だが、この港はもう俺のものだ"}],
  between:["雨が激しく、桟橋の先が見えない。漁師たちの懐中電灯が、全部リングに向けられた","ボリスが長いコートを脱いで海へ放り投げ、自分でリングに上がった"],
  intro:G=>[epN("予報どおり、嵐がラワイに来た。風でココヤシが砂に触れるほど曲がる。漁船はみな桟橋に鎖でつながれ、出ようとする船は一隻もない"),
   epNpc("チャバーの兄","ボリスの高速艇は、午前零時に岩場の筋から入ってくる。誰かが深い水路のほうへ誘い出せば、修理場には入れない","chaba_bro"),
   epC("south","sad","…私が帆船で出る"),
   epNpc("チャバーの兄","チャバー…","chaba_bro_sad"),
   epC("south","angry","兄ちゃんは無線を持って、岸から道案内して。初めて船の乗り方を教えてくれた時みたいに"),
   epN("チャバーは小さな船に帆を張り、嵐の中へ出ていった。無線から十秒ごとに兄の声がする。「左…そのまま…もうちょい」ボリスの高速艇が、帆船の尾灯を追って深い水路へ出ていく"),
   epN("港では、岸で待っていたボリスの手下が振り返った。シリチャイジムが、修理場の入口に立ちふさがっている")],
  /* the special round: Chaba sails into the storm (RG_SAIL storm mode) while the camp holds the pier */
  pre:(G,go)=>{if(typeof RG_SAIL==="undefined"){go();return;}
   playScene([epN("港のリングが始まる前、みんなの目が、嵐の中の小さな帆船の尾灯に注がれていた…")],()=>RG_SAIL.open(won=>{const S=epS(G,"south");S.storm=won?1:0;if(typeof rgMeet==="function")rgMeet(G,"chaba",won?3:1);save();
     playScene([epN(won?"ボリスの高速艇は明かりを追って深い水路へ出て、海の真ん中で岩に乗り上げた。岸の手下は、三人だけになった":"ボリスの高速艇は急に向きを変え、岸へ戻ってきた。ボリスが自分で桟橋に飛び上がる。チャバーはまだ、嵐の真ん中に浮かんでいる")],go,{bg:"pier_south",look:"casual"});},{storm:1}),{bg:"sea",look:"casual"});},
  win:G=>[epN("雨の中、ボリスは桟橋に座り込み、低い声で笑って、着いたばかりの水上警察に自分から手首を差し出した"),
   epN("遠い海の真ん中で、小さな帆船の尾灯がまだ揺れている。ゆっくりと、岸へ戻ってくるところだ"),
   epNpc("チャバーの兄","帰ってきた…お前、嵐の中から帰ってきたんだな","chaba_bro"),
   epC("south","flustered","…うん。帰ってきた"),
   epN("翌週、ホワイトベア一味の一斉逮捕が南部じゅうの新聞の一面に載った。系列の店はみんな、まる一日お客さんに値引きをした")],
  lose:G=>[epN("嵐が強すぎて、ジムは岸へ引き上げるしかなかった。ボリスはまだ荷を運べていない。次の嵐は二週間後に来る")]},
 invite:G=>[epN("嵐の翌朝、ラワイの空は遠くの島が見えるほど澄んでいた。漁師たちが、桟橋に散らばった枝を片づけている"),
  epN("チャバーの兄が車椅子から立ち上がり、桟橋の手すりにつかまって、誰の支えもなく、一歩ずつ端まで歩いた"),
  epNpc("チャバーの兄","着いた…桟橋の端だ。言っただろ、来年は走るって","chaba_bro_stand"),
  epNpc("チャバーの父","ラワイの漁師たちが話し合ったんだ。修理場の隣の古い桟橋は誰も使ってない。ムエタイジムに来てほしいって。「ここが安全になったのは、ムエタイジムのおかげだ」とさ","chaba_dad_soft"),
  epC("south","happy","…海辺のシリチャイジム。見てみたい"),
  epN("次に嵐が来た夜、チャバーはぐっすり眠っていた"),
  epN("シリチャイジムの南部支部を開けるようになった · 土地は ジム ▸ 支部 で見に行ける · ラワイの漁師の桟橋は特別価格","open")]};

/* ================= ภาคกลาง · อลิเซีย · เจ้าหญิงที่เลือกเอง ================= */
/* the villain is the sasaeng leader (back on new accounts after the ban). Sportygal (Alicia, Mabelle, Minnie) is their own group —
   Naka only sponsors Alicia, through her personal manager Krit, who turns out to be selling her schedule. */
EPIC.central={title:"自分で選んだ姫",cid:"alicia",land:0,inviteBg:"sunflower_stage",
 eps:[
  {id:"c1",dest:"lopburi",name:"ロッブリーの偽動画",bg:"lopburi_monkeys",ring:"bg_ring_lopburi.webp",clue:"元の動画ファイル",
   ally:{role:"mgr",nm:"フリーカメラマン オートさん",sk:4,tr:"social"},
   foes:[{qk:"ep_c1",t:"この動画はもう百万回再生だ。消せるわけがないだろ"},{qk:"ep_c2",t:"お姫様は負けなきゃ。みんな、お姫様が負けるのを見たいんだ"}],
   between:["猿の群れが飛び降りてきて三脚を奪い、塔の壁の上で遊び始めた。もう一人のカメラマンは追いつけない"],
   intro:(G,T)=>[epMeet(G,T,"central"),
    epC("central","sad","あの動画、もう見ましたか…「アリシア、一ラウンドKO」。もう百万回もシェアされています。私、そんな試合、一度もしたことないのに"),
    epNpc("メイベル","動画を上げたのは新しいアカウントです。でもハッシュタグが、凍結されたサセンのグループとまったく同じ","mabelle"),
    epN("プラ・プラーン・サームヨートの横に、小さな撮影班がいた。アリシアと同じ服の金髪の役者が、カメラの前で何度も倒れるふりをしている"),
    epN("近くで猿を撮っていたフリーカメラマンのオートさんが教えてくれた。あの班は毎週こういう動画を撮って、スマホで誰かにファイルを送っているという")],
   win:(G,T)=>[epN("猿が一匹、撮影班のハードディスクを抱えて走ってきて、アリシアの前に置いて逃げていった。みんな、涙が出るほど笑った"),
    epNpc("オートさん","元のファイルが全部あるよ。撮影時間も位置情報も残ってる…警察に出しても、ページに載せてもいい。編集は手伝うよ"),
    epC("central","happy","ロッブリーの猿が助けてくれるなんて…I love this town"),
    epNpc("オートさん","この偽動画、俺の猿の写真より出来が悪いね…このジムの選手を一組撮らせてよ。みんなに本物を見せたいんだ"),
    epN("一つ目の手がかり：元の動画ファイル。サセンが新しいアカウントで戻ってきた")],
   lose:()=>[epN("ジムはいったん引き上げた。撮影班は、塔のそばでまだ偽動画を撮り続けている")]},
  {id:"c2",dest:"suphan",name:"メイベルの自転車のブレーキワイヤー",bg:"river_bike",ring:"bg_ring_suphan.webp",clue:"サセンが彼女の友達を狙った",
   ally:{role:"teacher",nm:"メイベル (Sportygal)",sk:5,tr:"fun"},
   foes:[{qk:"ep_c2",t:"お姫様の友達も痛い目を見なきゃ。お姫様のそばにいる奴は、みんなね"},{qk:"ep_c3",t:"リーダーが言ってた。次はブレーキのワイヤーだけじゃ済まないって"}],
   between:["メイベルは膝に包帯を巻いたまま立ち上がり、誰よりも大きな声でシリチャイジムを応援した"],
   intro:(G,T)=>[epMeet(G,T,"central"),
    epN("ウートーンの自転車レース場。スタートの十分前、試走で坂を下ったメイベルが転んだ。両方のブレーキが効かなかったのだ"),
    epNpc("メイベル","…ブレーキのワイヤー、切れたんじゃなくて、切られてます。カッターの跡がはっきり残っています","mabelle"),
    epC("central","angry","友達が傷つけられました…私のそばにいたから"),
    epN("自転車のテントの裏で、ピンクのペンライトを持った集団が、膝に包帯を巻くメイベルを撮って笑っていた")],
   win:(G,T)=>[epN("サセンたちは駐車場のほうへ逃げた。テントの裏の地面に、小さなカッターが落ちている"),
    epNpc("メイベル","今年は出られない…でも来年は戻ってくる。もう怖がらない","mabelle_excited"),
    epNpc("メイベル","足が治ったら、子どもたちに自転車を教えるんだ。誰も怖がらなくていいように…ペンライトの人がいない場所なら、どこでもいい","mabelle"),
    epC("central","sad","Sportygalは、みんな無事じゃないとだめなんです…私だけじゃなくて"),
    epN("二つ目の手がかり：サセンが、アリシアの友達を狙い始めた")],
   lose:()=>[epN("ジムはいったん引き上げた。メイベルは一人で、ブレーキの壊れた自転車を見つめていた")]},
  {id:"c3",dest:"phetchaburi",name:"チャアムのイベント",bg:"sea_day",ring:"bg_ring_phetchaburi.webp",clue:"身近な人から漏れた情報",
   foes:[{qk:"ep_c2",t:"お姫様の行き先は全部知ってる。何分にどこにいるか、どの部屋かまで"},{qk:"ep_c3",t:"リーダーは、お前らのマネージャーより先に彼女の予定を手に入れてるんだ"}],
   between:["アリシアが司会者からマイクを取り、会場のみんなにスマホをしまうようお願いした"],
   intro:(G,T)=>[epMeet(G,T,"central"),
    epN("チャアムの浜辺で開かれた水着ブランドのイベント。アリシアは三回も楽屋を変えた。それでもサセンは毎回、スタッフが知るより早く新しい部屋の前で待っていた"),
    epNpc("ミント","わ、私は、バンドの共有カレンダーにいるスタッフにしか予定を送っていません。クリットさんがいなくなってからは、ほかの誰にも…","mint_flustered"),
    epC("central","sad","この楽屋の割り振り、私も一時間前に知ったばかりです…どうしてあの人たちが知っているんでしょう"),
    epGirl(G,T,{rin:"外の人が知るには早すぎます。漏らしたのは、チームの中の人です",ploy:"その共有カレンダーだよ。まだ入れるのは誰？",any:"絶対、中から漏れてる"})],
   win:(G,T)=>[epN("サセンたちは浜辺を散り散りに逃げていった。砂の上にスマホが一台、グループチャットを開いたまま落ちている"),
    epN("チャットには、アリシアの一週間の予定が全部載っていた。送り主は「K.」というアカウント。毎週月曜の朝だ"),
    epC("central","sad","…K."),
    epN("三つ目の手がかり：身近な人から漏れた情報。「K.」というアカウントが、毎週彼女の予定をサセンに送っていた")],
   lose:()=>[epN("ジムはいったん引き上げた。サセンたちは、まだ新しい楽屋の前で待っている")]},
  {id:"c4",dest:"phetchaburi",after:"c3",name:"サセンのリーダー、自ら登場",bg:"night_central",ring:"bg_ring_phetchaburi.webp",
   foes:[{qk:"ep_c3",t:"リーダーが自分で下りてくる。覚悟しときな"},{qk:"ep_c4",t:"世界中の誰より彼女を愛してる。だから彼女は俺のものだ"}],
   between:["サセンのリーダーが布マスクを外し、自分のスマホのカメラに笑いかけてからリングに上がった"],
   intro:(G,T)=>[epMeet(G,T,"central"),
    epN("ペッチャブリー二日目の夜。アリシアのスマホに、新しいアカウントからメッセージが届いた。「ホテルの駐車場に下りてこい。来なければ、次の友達はもっとひどい目に遭う」"),
    epC("central","angry","私が下ります…でも、一人じゃありません"),
    epN("駐車場では、ペンライトを持った人たちが輪になっていた。真ん中にいるのは元アマチュア選手の男。凍結されたはずの、ファンクラブのリーダーだ")],
   go:"ジムのみんなで一緒に下りる",
   win:(G,T)=>[epN("サセンのリーダーは床に座り込み、まだ笑っていた。「大丈夫、アカウントはあと十個ある。それに、お前のチームの中にも仲間がいる」"),
    epN("ホテルの警備員が来る前に、彼はバンで姿を消した"),
    epC("central","sad","私のチームの中に…信じたくありません")],
   lose:()=>[epN("サセンのリーダーは笑いながらバンに戻っていった。決着は、次の旅に持ち越しだ")]},
  {id:"c5",dest:"chanthaburi",after:"c4",name:"ミニーのバスケチーム",bg:"sportsday",ring:"bg_region_east.webp",clue:"クリット氏が予定を売っていた証拠",
   ally:{role:"coach",nm:"ミニー (Sportygal)",sk:5,tr:"kind"},
   foes:[{qk:"ep_c2",t:"この子たちはミニーのチームだ。ミニーはお姫様の友達。だから痛い目を見なきゃ"},{qk:"ep_c3",t:"この子たちの住所はもうさらしたよ。消してほしけりゃ、上がってきな"}],
   between:["ミニーのチームの子どもたちが、コートの柵につかまって、声をそろえてシリチャイジムを応援している"],
   intro:(G,T)=>[epMeet(G,T,"central"),
    epN("チャンタブリーのターマイにある学校のバスケットコート。ミニーがコートの脇で膝を抱えて座っていた。彼女が教える子どもチーム全員の住所が、ファンのグループにさらされたのだ"),
    epNpc("ミニー","コーチ、やめる…私がいなければ、子どもたちは狙われないから","minnie"),
    epC("central","sad","ミニー…あの人のためにやめたりしないで"),
    epN("コートの脇で、ピンクのペンライトを持った集団が子どもたちを撮っていた。一人が、グループチャットを開いたままのタブレットを持っている")],
   win:(G,T)=>[epN("コートの脇にタブレットが落ちていた。チャットには「K.」からの音声メッセージ。誰の声か、みんなすぐにわかった"),
    epNpc("クリット氏（音声メッセージ）","「クビになっても、バンドの共有カレンダーはまだ開けるんだよ。来週の予定は送っておいた。いつもどおり、山分けだ」","krit"),
    epNpc("ミント","…共有カレンダーのパスワード、変えるのを忘れていました。申し訳ありません。本当に、申し訳ありません","mint_flustered"),
    epC("central","sad","…あなたのせいじゃないです、ミント。私を売ったのは、私がクビにした人。まだやめてなかったんですね"),
    epNpc("ミニー","コーチ、やめないことにした…子どもたちには安全な場所がいる。それは、私が自分で作る","minnie_smirk"),
    epN("四つ目の手がかり：クリット氏がアリシアの予定をサセンに売っていた証拠")],
   lose:()=>[epN("ジムはいったん引き上げた。ミニーはまだ、コートの脇で膝を抱えている")]}],
 fin:{bg:"ayutthaya",ring:"bg_ayutthaya.webp",
  foes:[{qk:"ep_c2",t:"今夜のSportygalの大配信は、俺たちの配信にする"},{qk:"ep_c3",t:"視聴者はもう二十万人。みんな、お姫様が負けるのを待ってる"},{qk:"ep_c4",t:"俺が勝ったら、ムエタイをやめて、俺だけのものになれ"}],
  between:["配信のコメントは速すぎて読めない。本物のファンたちが、次々にシリチャイジムの名前を打ち込み始めた","メイベルとミニーが手をつないで、リングサイドに立っている。誰も引かない"],
  intro:G=>[epN("Sportygalが、アユタヤの島の真ん中の広場で大配信を開いた。リング前の観客は数千人、オンラインの視聴者はさらに数十万人"),
   epN("配信の途中、サセンのリーダーが新しいアカウントで挑発してきた。「配信中に戦え。逃げたら、次の友達が痛い目を見る」そして本当に、仲間を連れて観客をかき分け、リング前まで来た"),
   epNpc("ミント","カレンダーのパスワードは変えました。クリットさんの音声とサセンのチャットは、もうサイバー警察に送ってあります…警察は三十分で着きます","mint"),
   epN("広場の後ろの人混みで、帽子を深くかぶった男がスマホで配信を撮っていた。見覚えのある顔に、メイベルがすぐ指をさす。「クリットさんだ」"),
   epC("central","happy","シリチャイジムのみなさん、私と一緒に上がってください。今夜は、どの試合も本物です")],
  /* v1.91.388: the special round — Alicia, Mabelle and Minnie sing before the main event (RG_SING), the real fans drown out the sasaeng comments */
  pre:(G,go)=>{if(typeof RG_SING==="undefined"){go();return;}
   playScene([epN("メインの前に、アリシアが五分もらい、メイベルとミニーにマイクを渡した。「一曲だけ。本物のファンの声で、あのコメントを消しちゃいましょう」")],()=>RG_SING.open(q=>{const ok=(q||0)>=.6;if(typeof rgMeet==="function")rgMeet(G,"alicia",ok?3:1);save();
     playScene([epN(ok?"広場じゅうがサビを歌い、サセンのコメントは画面から流れて消えた。視聴者は三十万人を突破":"歌声はまだ足りない。サセンのコメントが画面を埋めている。それでも三人は、手をつないだまま引かなかった")],go,{bg:"ayutthaya",look:"casual"});},{bg:"ayutthaya"}),{bg:"ayutthaya",look:"casual"});},
  win:G=>[epN("サセンのリーダーがリングの真ん中に座り込んだ。すべての照明が彼を照らす。視聴者は五十万人を超えた"),
   epC("central","happy","見てくれているみなさん…私が戦うのは、好きだからです。誰かに見られているからじゃありません"),
   epC("central","happy","本当に私を好きでいてくれるなら、つけ回さなくていいし、どの部屋で寝ているか知らなくてもいい…ただ、リングの上の私を見に来てください。それで十分です"),
   epN("本物のファンたちが力を合わせ、一晩でサセンのアカウントをすべて通報した。ミニーのチームの子どもの情報がさらされた件は、サイバー警察が捜査を始めた"),
   epN("クリット氏は個人情報を売った容疑で、サセンのリーダーと一緒に連行された。配信の画面には、ミントの名前がずらりと並んだ"),
   epN("アリシアは配信で発表した。ナーガ・エナジードリンクからはもうお金を受け取らない。これからSportygalは、自分たちのことをすべて自分たちでやる。マネージャーはミントだ"),
   epNpc("クルーク氏","あなたの小さなジムのせいで、うちのスポンサー契約がまた一人消えましたよ…では、国際の舞台でお会いしましょう","krerk"),
   epN("クルーク氏は笑って、静かに広場を出ていった")],
  lose:G=>[epN("シリチャイジムは配信中に敗れた。サセンのリーダーは笑って人混みに消えた。アリシアは、二週間後にもう一度配信すると発表した")]},
 invite:G=>[epN("アリシアとメイベルとミニーがシリチャイジムに来た。ドーナツの箱が三つと、ピンクのファイルが一冊"),
  epNpc("メイベル","Sportygalで話し合ったんです。どのカメラにも縛られない場所がほしいって","mabelle_excited"),
  epNpc("ミニー","子どもたちが、住所をさらされる心配をしないで習いに来られる場所","minnie_smirk"),
  epC("central","flustered","シリチャイジムの中部支部…ロッブリーの町にあったらうれしいです。プラーンの近く、私を助けてくれた猿の近くに"),
  epNpc("アリシアの母","うちの家族の土地が、ロッブリーの町に一つ空いてるの。お母さんが、娘に出せる値段で使わせてあげる","alicia_mom_soft"),
  epN("シリチャイジムの中部支部を開けるようになった · 土地は ジム ▸ 支部 で見に行ける · ロッブリーの町の土地は特別価格","open")]};


/* v1.91.468 (Man): "อยากให้แต่ละบทความสนุก 10/10"
   - every chapter: how the camp goes in (2-3 approaches, one needs the right girl on the trip) changes the night
   - every ring is a place: boat, salt-field dirt, storm pier… and every boss has a move of their own
   - the big clash: before the main event, the camp picks which piece of evidence to put in front of the boss
   - the champion calls when her story opens, and calls again if it has been left waiting */

/* ---------- places ---------- */
Object.assign(RING_COND,{
 boat:{n:"揺れる船の上のリング",d:"キックを外しやすい · 二人とも早く疲れる"},
 dirt:{n:"寺の前の土のリング",d:"二人とも避けにくい · ヒザが入りやすい"},
 slope:{n:"山の斜面の土の広場",d:"二人ともキックで体勢を崩しやすい · パンチが重くなる"},
 dim:{n:"薄暗い倉庫",d:"二人とも攻撃を外しやすい"},
 lot:{n:"真夜中の駐車場",d:"空気が冷たい · 二人ともヒジが鋭くなる"},
 kids:{n:"子どもたちがリングサイドで応援",d:"こちらの士気 +"},
 charity:{n:"慈善試合の厳しい審判",d:"組み合いをすぐ離す · 二人ともヒザが入りにくい"},
 fairloud:{n:"音楽が鳴り響く縁日の広場",d:"コーナーの声が聞こえにくい · 二人の士気 −"},
 wood:{n:"古いジムの板の床",d:"足元がしっかり · 二人ともキックが当たりやすい"},
 shop:{n:"狭い店先",d:"避けにくい · 二人とも組み合いになりやすい"},
 yard:{n:"高床の家の下の土間",d:"二人とも避けにくい"},
 pier:{n:"午前二時の港",d:"床が濡れている · 二人ともキックを外しやすい"},
 lamp:{n:"灯りに照らされた寺の広場",d:"二人とも攻撃を外しやすい"},
 lotsouth:{n:"店の前の駐車場",d:"熱いコンクリートの床 · 二人とも体力の戻りが遅い"},
 monkey:{n:"リングサイドで猿が大暴れ",d:"集中が切れやすい · 二人とも攻撃を外しやすい"},
 track:{n:"自転車競技場のゴムの床",d:"足が軽い · 二人とも避けやすい"},
 sand:{n:"砂の深い浜辺のリング",d:"キックを外しやすい · 二人とも体力の戻りが遅い"},
 lights:{n:"目に刺さるペンライト",d:"こちらの攻撃が外れやすい"},
 court:{n:"滑るバスケットコート",d:"両者ともキックを外しやすい"},
 gala_phone:{n:"会場いっぱいのスマホの明かり",d:"暗いけれど、ジムのみんなが応援している · こちらの士気 +"},
 gala_lit:{n:"宴会場の明かりが戻った",d:"思いきり戦える"},
 studio:{n:"熱すぎるスタジオの照明",d:"二人とも体力の戻りが遅い"},
 storm:{n:"嵐の中の港",d:"大雨 · 二人ともすべての攻撃を外しやすい"},
 live:{n:"アユタヤの広場から生中継",d:"視聴者は数万人 · 二人の士気 +"}});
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
 ep_n5:{n:"雇われのヒジ",d:"ヒジが異常に重い",fx:(B,ad)=>{ad(B,"dmg","elbow",.08);}},
 ep_n6:{n:"スーツを脱がないパンチ",d:"パンチは重いが、体力の戻りが遅い",fx:(B,ad)=>{ad(B,"dmg","punch",.1);B.brk*=.9;}},
 ep_i3:{n:"雇われのクリンチ",d:"内側のヒザが正確で重い",fx:(B,ad)=>{ad(B,"hit","knee",.05);ad(B,"dmg","knee",.04);}},
 ep_i4:{n:"スカウトの目",d:"試合を完全に読む。避けるのがうまい",fx:(B)=>{B.sk.evade=(B.sk.evade||0)+.05;}},
 ep_s3:{n:"白熊の右腕",d:"右のパンチが重い",fx:(B,ad)=>{ad(B,"dmg","punch",.08);}},
 ep_s3b:{n:"新しい右腕",d:"右のパンチが重い",fx:(B,ad)=>{ad(B,"dmg","punch",.08);}},
 ep_s4:{n:"白熊の抱擁",d:"息ができないほどのクリンチ · ヒザが重い",fx:(B,ad)=>{ad(B,"hit","knee",.05);ad(B,"dmg","knee",.06);}},
 ep_c3:{n:"台本どおりのカウンター",d:"カウンターが正確",fx:(B,ad)=>{for(const w of ["punch","elbow"])ad(B,"hit",w,.04);}},
 ep_c4:{n:"カメラに向かって笑う",d:"士気が下がらない · 避けるのがうまい",fx:(B)=>{B.mor+=.08;B.sk.evade=(B.sk.evade||0)+.03;}}};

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
  const x=b.epx||{};if(x.amor>0||x.bmor>0||x.intel)out.push(`<span class="pill sm gold">★ ${x.intel?"相手の手を読んだ":x.bmor>=x.amor?"相手の心が揺らいだ":"こちらが奮い立った"}</span>`);
  const d=[b.cond&&RING_COND[b.cond]?RING_COND[b.cond].d:"",b.sig&&EP_SIG[b.sig]?EP_SIG[b.sig].d:""].filter(Boolean).join(" · ");
  return out.length?`<div class="oflav center">${out.join("")}${d?`<small class="meta">${d}</small>`:""}</div>`:"";}

/* ---------- how the camp goes in ----------
   fx: skip (start from the 2nd bout) · cond (change/clear the place) · amor (our heart) · bmor (their nerve) · intel (we know their game)
       allySk (the local ally comes away more impressed) · rep · cost (baht) */
const EP_WAYS={
 n1:[{t:"正面から船に乗り込み、客の前で賭場の番人に勝負を挑む",fx:{amor:.05,rep:1},then:[epN("船じゅうが振り向いた。番人は笑って、グローブを投げてよこした")]},
  {t:"カムおじさんに船尾へつけてもらい、気づかれる前に金庫をこじ開ける",fx:{skip:1,cost:8000},then:[epN("カムおじさんの船が賭場の船にこすれて、塗装がはげた。金庫は開いた…でも、いちばん強い番人が音を聞きつけて、出口をふさいだ")],wx:[epNpc("カムおじさん","わしの船の塗装が一筋はげた。直すのに八千…だが、その価値はあった")]},
  {t:"カティに胴元の机の帳簿を見に行ってもらう",need:"kati",fx:{intel:1,bmor:.05},then:[{n:"kati",l:"casual",f:"sad",t:"じいちゃんの借金帳も、こんな感じでした…一行一行が、誰かの家なんです"},{n:"kati",l:"casual",f:"angry",t:"賭場の番人は、疲れるとガードが下がります。船から人を追い出すときに見ました"}]}],
 n2:[{t:"ペーン先生の言うとおり、寺の前の土のリングで戦う",fx:{allySk:1},then:[epNpc("ペーン先生","靴を脱ぎな。どこに立てばいいかは、土が教えてくれる")]},
  {t:"村じゅうの人に、リングを囲んで立ってもらう",fx:{amor:.06,bmor:.06},then:[epN("村の人たちが、ほうきや塩炊きの鍋を手に、土のリングをぎっしり囲んだ。革ジャンの男たちは顔を見合わせた")]},
  {t:"先に郡役所で権利書を調べてから、戻ってくる",fx:{skip:1,cost:5000},then:[epN("土地課が、権利書の番号は偽物だと確かめた。知らせを聞いて、書類を持った男の一人は車で逃げた。残ったのは、引き下がらない番人だけだ")]}],
 n3:[{t:"正面の道から山を登り、番人を一人ずつ越えていく",fx:{amor:.04}},
  {t:"モーントーンの案内で、果樹園の裏の近道を行く",fx:{skip:1,cond:"slope"},then:[epN("近道は、ドリアンの根につかまらないと登れないほど急だった。登りきると、ちょうど斜面の広場で最後の番人が待っていた")]},
  {t:"山に登る前に、カティとターサオ師範の祠にお参りする",need:"kati",fx:{amor:.12},then:[{n:"kati",l:"casual",f:"happy",t:"ターサオ師範、少しだけ力を貸してください。今日は、自分のために戦うんじゃないんです"}]}],
 n4:[{t:"正面の門を破って入る",fx:{amor:.05},then:[epN("鉄の門が、工場じゅうに響く音を立てて倒れた。見張りが一斉に走り出てくる")]},
  {t:"倉庫の電気を切り、裏から入る",fx:{skip:1},then:[epN("工場じゅうが真っ暗になった。最初の見張りは配電盤を見に走り、裏はがら空き…でも倉庫の中は暗くて、影しか見えない")]},
  {t:"ファーがバン三台のプラグコードをこっそり抜く",need:"fah",fx:{skip:1,bmor:.08},then:[{n:"fah",l:"casual",f:"angry",t:"黒いナンバーのバンが見張ってる…子どもの頃、パパの借金取りも学校の前にこうやって停めてた。五分ちょうだい"},{n:"nar",t:"バンは三台ともエンジンがかからない。最初の見張りが車を見に走り、倉庫の入口の守りが薄くなった"}]}],
 n5:[{t:"挑戦を受け、時間どおりに行く",fx:{amor:.05}},
  {t:"三十分早く行き、逃げ道を確かめておく",fx:{bmor:.08},then:[epN("ロン兄貴が来た時には、出口の二か所にもうジムの人が立っていた。彼の足が半歩止まった")]},
  {t:"始まる前に、バイブアがロン兄貴に話しかける",need:"baibua",fx:{bmor:.12},then:[epC("north","angry","ロン兄貴、あなたの親分は、一度も試合を見に来てくれたことがないんでしょう？"),epNpc("ロン兄貴","…黙れ","hialong_angry")]}],
 i1:[{t:"保護者みんなの前で、スカウトに勝負を挑む",fx:{rep:1,amor:.04}},
  {t:"先にソムポーン先生に、14.3条を保護者へ読み聞かせてもらう",fx:{bmor:.1,allySk:1},then:[epNpc("ソムポーン先生","十八歳になる前にやめたら、ナーガからもらったお金の十倍を返すこと…この条項、読んだ方はいますか？"),epN("広場の保護者が静まり返った。スカウトは書類を片づけ始めた")]},
  {t:"試合の前に、タプティムが子どもたちに十分間キックを教える",need:"tabtim",fx:{amor:.1},then:[epC("isan","happy","ヒザを高く上げて、蹴る！いいよ、すごい！タプティムもみんなくらいの頃、こうやって練習したんだよ"),epN("子どもの半分が、シリチャイジムのコーナーのそばに移ってきた")]},
  {t:"マリが、広場の後ろに立っているお母さんたちと話す",need:"mali",fx:{bmor:.08,amor:.05},then:[{n:"mali",l:"casual",f:"sad",t:"マリのお母さんも、一人で弟や妹を育ててくれました…あの頃、誰かに大金を差し出されていたら、お母さんもサインしたかもしれません"},{n:"mali",l:"casual",f:"happy",t:"でも、子どもたちは戦いたいから戦うんです。誰かに借りがあるからじゃありません…契約書、読んでくださいね、お母さん"},epN("三人のお母さんが、申込書をたたんでかばんにしまった")]}],
 i2:[{t:"その子の代わりに、すぐリングに上がる",fx:{amor:.06}},
  {t:"先にプレーオ先生に証拠をそろえてもらってから戦う",fx:{allySk:1,bmor:.05},then:[epNpc("プレーオ先生","体重を量って、尿検査をして、減量表の写真も撮って…終わりました。行ってください")]},
  {t:"リンがプレーオ先生と減量表について話す",need:"rin",fx:{intel:1,bmor:.05},then:[{n:"rin",l:"casual",f:"sad",t:"前のジムも、けがをした選手を試合に出してた…私はその夜に辞めた。誰にも挨拶しないで"},{n:"rin",l:"casual",f:"angry",t:"この子の契約の14.3条は…クルークさんが前に、私に書かせようとした条項です。雇われ選手も同じ表で減量しています。三ラウンドで力尽きます"}]}],
 i3:[{t:"スアダーンにこちらのコーナーで応援してもらう",fx:{amor:.08},then:[epNpc("スアダーン","このコーナーで、昔わしは自分の子を応援した…今日はお前さんのジムを応援する","suea")]},
  {t:"選手をナーガに売るふりをして、封筒を開けさせる",fx:{skip:1,rep:-1},then:[epN("スカウトは目の前で封筒を開けて金を数えた。だまされたと知ると怒り、いちばん強い雇われ選手をすぐに上げてきた"),epN("シリチャイジムがナーガと話しているのを見た客もいて、広場じゅうでひそひそ話が広がった")]},
  {t:"プロイが、子どもの親たちにコラートの言葉で話しかける",need:"ploy",fx:{bmor:.08,rep:1},then:[{n:"ploy",l:"casual",t:"うちの子たちは、誰にも売らなくていいんだよ、お母さん。地元で練習しても、王者になれる"},epN("何人もの親が、スカウトの目の前で封筒を返した")]}],
 i4:[{t:"ニン兄ちゃんによく見えるように、リングに上がる",fx:{amor:.04}},
  {t:"リングに上がる前に、ニン兄ちゃんにメッセージを送る",fx:{bmor:.08},then:[epN("ニン兄ちゃんはメッセージを読んで、スマホを伏せた。返事はない。隣のナーガの選手が、変な目で彼を見た")]},
  {t:"始まる前に、タプティムがニン兄ちゃんの隣に座りに行く",need:"tabtim",fx:{amor:.12},then:[epC("isan","sad","兄ちゃん、何も言わなくていいよ…タプティム、一分だけここに座りたいんだ"),epNpc("ニン兄ちゃん","…座ってろ","nil")]}],
 i5:[{t:"ナーガの人たちを、正面から追い返す",fx:{amor:.04}},
  {t:"先に、先生のサンドバッグを車から下ろすのを手伝う",fx:{amor:.06,bmor:.06},then:[epN("ジムのみんなで、サンドバッグを一つずつ下ろした。ナーガの人たちは、最後の一つが元の場所に吊られるまで、黙って見ていた")]},
  {t:"タプティムがミットを蹴って、父のキックを先生に見せる",need:"tabtim",fx:{amor:.12},then:[epN("老先生はタプティムのキックを三回見て、泣きながら笑った。「親父さんにそっくりだ。左足が少し浮くところまでな」")]}],
 s1:[{t:"店の中で座って、集金に来るのを待つ",fx:{amor:.04}},
  {t:"フアイ姐さんに、一袋ぶんの一バーツ硬貨で払ってもらい、時間を稼ぐ",fx:{bmor:.08,allySk:1},then:[epNpc("フアイ姐さん","ちゃんと全部数えておくれよ。あたしは三晩かけて数えたんだからね"),epN("集金係は汗だくで硬貨を数えた。店じゅうのお客が笑った")]},
  {t:"ファーが店の入口に立ちふさがる",need:"fah",fx:{bmor:.1,amor:.05},then:[{n:"fah",l:"casual",f:"angry",t:"ファー、十歳の時も、こうやって学校の門の前に立ったの…「明日、ファーが自分でお金持ってくる」って"},{n:"fah",l:"casual",t:"今日はもう、明日なんてない。姐さん、一バーツも払わなくていいから"},epNpc("フアイ姐さん","お嬢ちゃん…あんた、虎みたいな立ち方だね"),epN("集金係は店の前で足を止め、ファーの腕の虎の模様をしばらく見つめてから、代わりに自分たちの選手を呼んだ")]},
  {t:"チャバーが南部の言葉で、早口でまくしたてる",need:"chaba",fx:{bmor:.1},then:[epC("south","angry","…この店からは一バーツも取らせない。とっとと失せな"),epN("外国人の男二人は一言もわからなかった。でも、全部伝わった")]}],
 s2:[{t:"ジムのみんなで、マリのお母さんの家の前を守る",fx:{amor:.05}},
  {t:"ピックアップを追って、港で待ち伏せる",fx:{skip:1},then:[epN("ジムは港でピックアップに追いついた。二人目の運転手はまだ車の中だ。一方、マリの家では、お母さんが一人で番をしている")],wx:[epNpc("マリのお母さん","…お母さん、カレーの鍋を抱えて、一晩中縁の下で待ってたのよ")]},
  {t:"マリがチャバーを連れて家に入る",need:"mali",fx:{amor:.12},then:[{n:"mali",l:"casual",f:"happy",t:"チャバーさん…この家には、まだチャバーさんの寝る場所があるんですよ。お母さん、一度も片づけてないんです"},epC("south","sad","…うん")]}],
 s3:[{t:"木箱の陰に隠れて待ち、船が着いたところを襲う",fx:{bmor:.08}},
  {t:"先に水上警察へ通報して、ディーマを焦らせる",fx:{skip:1,rep:1},then:[epN("湾の入口から水上警察のサイレンが響いた。船員は高速艇で逃げ出す。ディーマは自分で戦うしかなくなった")]},
  {t:"チャバーが船のエンジン音を聞いて、誰がどの船にいるか当てる",need:"chaba",fx:{intel:1},then:[epC("south","angry","…左の船は音が大きい、人が多い。右は静か。ディーマは右の船だ")]}],
 s4:[{t:"影絵芝居の幕の裏のリングへ、正面から上がる",fx:{amor:.04}},
  {t:"人形遣いに頼んで、船を奪うならず者の話を演じてもらう",fx:{amor:.06,bmor:.08},then:[epN("白熊の影絵が幕に現れると、広場じゅうが野次を飛ばした。後ろにいた一味の男たちが後ずさりする")]},
  {t:"チャバーが自分で影絵の語りをする",need:"chaba",fx:{amor:.12},then:[epC("south","happy","…白熊は船を奪った。でも、海が許さない"),epN("広場じゅうが笑った。チャバーの語りはゆっくりだけど、一言一言が効いた")]}],
 s5:[{t:"いつもどおり店を開けて、向こうから来るのを待つ",fx:{amor:.04}},
  {t:"先にエイミー先生に、一味の音声メッセージを訳してもらう",fx:{intel:1,allySk:1},then:[epNpc("エイミー先生","左利きの人が先に出て、大きい人はローキックを狙うって言ってるわ")]},
  {t:"先にチャバーがお父さんに電話する",need:"chaba",fx:{amor:.12},then:[epNpc("チャバーの父","店が開けられるなら、開けなさい…店が閉まっても、お父さんにはまだ娘がいる"),epC("south","sad","…うん")]}],
 c1:[{t:"偽動画の撮影現場に、正面から乗り込む",fx:{amor:.04}},
  {t:"オートさんにずっと生配信してもらい、視聴者に全部見せる",fx:{bmor:.08,rep:1},then:[epN("オートさんの配信は五分で視聴者が一万人を超えた。偽の撮影班が、手でカメラを隠そうとしている")]},
  {t:"アリシアが、自分に扮した役者の隣に立ちに行く",need:"alicia",fx:{bmor:.12},then:[epC("central","happy","Hi. その髪型、すてきですね。でも私、片方だけのピアスはしたことないんです"),epN("偽物の役者が青ざめ、撮影班全員の動きが止まった")]}],
 c2:[{t:"ブレーキのワイヤーを切った犯人を、すぐ追いかける",fx:{amor:.05}},
  {t:"リンに、テント前のカメラとファンの動画を照らし合わせてもらう",need:"rin",fx:{skip:1,intel:1},then:[{n:"rin",l:"casual",t:"212コマ目。緑の帽子の人が自転車のそばにかがんでいます…このファンの動画なら、顔がはっきり見えます"},epC("central","happy","ロッブリー流の賢さ、数字版ですね"),{n:"rin",l:"casual",t:"…カメラ版の間違いですよ"},epN("ジムは手を下した本人のところへ、まっすぐ向かった。仲間の一人は先に逃げていた")]},
  {t:"どの会場でも自分を撮っていた人を、メイベルに指さしてもらう",fx:{bmor:.08},then:[epNpc("メイベル","あの人…と、あの人。三か月間、どの会場でも見てる顔","mabelle")]}],
 c3:[{t:"サセンたちを浜辺におびき出す",fx:{amor:.04}},
  {t:"こっそり楽屋を移して、誰が気づくか見る",fx:{intel:1},then:[epN("十分もしないうちに、ペンライトを持った人が新しい部屋の前に現れた。予定は本当に、内部の人間から漏れていた")]},
  {t:"アリシアが、自分から相手の前へ出ていく",need:"alicia",fx:{amor:.1,bmor:.05},then:[epC("central","angry","どうぞ、撮ってください。私が怖がっていないって、はっきり写して")]}],
 c4:[{t:"約束どおり、駐車場へ下りる",fx:{amor:.04}},
  {t:"先に、ホテルの警備員に出口を閉めてもらう",fx:{bmor:.1},then:[epN("駐車場の扉が一枚ずつ閉まっていく。サセンのリーダーは一度だけ出口を振り返り、笑ってごまかした")]},
  {t:"アリシアが生配信をしながら下りていく",need:"alicia",fx:{amor:.1,rep:1},then:[epC("central","happy","みなさん、今夜は一年間ずっと私をつけてきた人たちを、お見せします"),epN("視聴者は増える一方。駐車場のペンライトが、一本また一本と消えていった")]}],
 c5:[{t:"子どもを撮っている人を、コートから追い出す",fx:{amor:.04}},
  {t:"先に、ミニーに子どもたちを更衣室へ連れていってもらう",fx:{amor:.08},then:[epNpc("ミニー","みんな、部屋に入って。ボールは片づけなくていいよ、あとでやっておくから")]},
  {t:"先に、アリシアがミニーの隣で膝を抱えて座る",need:"alicia",fx:{amor:.1,allySk:1},then:[epC("central","sad","ミニー…あなたは、何も悪くないからね"),epNpc("ミニー","…わかってる。でも、もうちょっとだけ、こうしていさせて")]},
  {t:"プロイが子どもたちを連れて、コートの反対側のレーンへ走りに行く",need:"ploy",fx:{amor:.08,allySk:1},then:[{n:"ploy",l:"casual",t:"このレーンの線はね、父さんがみんなみたいな子のために引いたことがあるんだ…出遅れた人は、走り直しだよ"},{n:"ploy",l:"casual",f:"angry",t:"あのカメラは見なくていい。ゴールだけ見て"},epN("子どもたちは反対側へ走っていった。カメラを持った人に残ったのは、空っぽの観客席だけ")]}]};

/* ---------- the big clash: which piece of evidence goes in front of the boss before the main event ---------- */
const EP_EVID={
 north:{q:"最後の一組の前に、バイブアの父がファイルを開いた…どの証拠を先にロン兄貴に見せる？",best:3,
  good:[epNpc("ロン兄貴","…このサイン","hialong"),epC("north","angry","どのページにも親分のサインがあります。でも、ロン兄貴の名前は一枚もない…最初から、あなたを切り捨てるつもりだったんですよ"),epN("ロン兄貴は二階のVIPルームを長いこと見つめ、それからゆっくり上着を脱いで、ロープに掛けた")],
  meh:[epNpc("ロン兄貴","そんなものは、もう見た。それで俺が負けるわけじゃない","hialong")]},
 isan:{q:"メインの前に、タプティムが一分だけマイクをもらった…どの証拠をカメラに見せる？",best:1,
  good:[epN("タプティムが、十三歳の子の診断書をスタジオの大画面に映した。視聴者のメッセージが殺到し、システムが落ちた"),epNpc("ペット兄ちゃん","…国じゅうが見たよ","phet"),epN("ナーガのスカウト長が調整室を振り返った。映像を切れと言える人は、誰もいない")],
  meh:[epN("タプティムがファイルを画面に映した。戸惑う視聴者もいて、調整室は急いでCMに切り替えた")],
  note:{3:[epC("isan","sad","…この手紙はニン兄ちゃんのだ。タプティム、兄ちゃんに自分で読んでもらうまで取っとく。画面には出さないよ")]}},
 south:{q:"ボリスとのメインの前に、チャバーの兄が無線を握った…どの証拠を港じゅうに流す？",best:2,
  good:[epN("港じゅうの無線から、マットさんの声が響いた。「この目で見た。奴らが船を奪った夜、わしはあそこにいた」"),epN("ラワイの漁師たちが、雨の中で一斉に立ち上がった。ボリスはあたりを見回した。初めて、彼が小さく見えた")],
  meh:[epNpc("チャバーの兄","聞いちゃいねえ…雨の音で全部消えちまう")]},
 central:{q:"メインの前、舞台裏でミントがタブレットを持っている…どの証拠を配信に流す？",best:3,
  good:[epN("アユタヤの広場にクリット氏の声が響いた。「クビになっても、バンドの共有カレンダーはまだ開けるんだよ」"),epN("配信のコメントが一瞬止まり、それから一気に一万件を超えた。サセンのリーダーの笑顔が、初めて消えた")],
  meh:[epN("証拠が配信の画面に映り、視聴者がハートを送った。でもサセンのリーダーは、まだカメラに笑っている")]}};
function epEvidence(G,e,r,next){const E=EPIC[r],V=EP_EVID[r],C=E.eps.filter(x=>x.clue).map(x=>x.clue);let pick=-1;
  playScene([{n:"nar",t:V.q,choice:[...C.map((c,k)=>({t:c,fx:()=>{pick=k;}})),{t:"何も見せなくていい。拳で語ろう",fx:()=>{pick=-1;}}]}],()=>{
    const good=pick===V.best;e.__ev=good?{amor:.06,bmor:.15}:pick>=0?{amor:.02,bmor:.04}:{amor:.05,bmor:0};
    const L=good?V.good:pick>=0?((V.note&&V.note[pick])||V.meh):[epN("ジムのみんなが同時にうなずいた。もう誰も、何も言わなかった")];
    if(good){G.rep=(G.rep||0)+1;if(typeof rgMeet==="function")rgMeet(G,epCid(r),1);}
    playScene(L.filter(Boolean),()=>{save();next();},{bg:E.fin.bg,look:"casual"});},{bg:E.fin.bg,look:"casual"});}
{const f0=epFinal;epFinal=function(G,r,done){/* the big clash knows its region (for its place) */const F=EPIC[r].fin;F.__r=r;return f0.call(this,G,r,done);};}

/* ---------- the champion calls: the moment her story opens, and again if it waits too long ---------- */
const EP_CALL={
 north:"お父さんから知らせがありました…ジンロンの手下が戻ってきたそうです。本人じゃなくて、誰かの影に隠れて",
 isan:"マネージャーさん…タプティム、手伝ってほしいことがあるんだ。イサーンの子どもたちとナーガリーグのこと。それと…ニン兄ちゃんのこと",
 central:"あの…サセンが戻ってきました。今度は私だけじゃなくて、友達までつけ回してるんです",
 south:"…バーは閉まった。でも、熊はまだ死んでない。あの高速艇の音、また聞こえるんだ"};
function epCallScene(G,done){const R=G.region,now=gameWeek(G);if(!R)return false;
  for(const r of RG_ORDER){if(!EPIC[r]||!epStarted(G,r))continue;const S=epS(G,r);if(S.fin)continue;const o=epOpen(G,r)[0];if(!o)continue;
    const D=ROAD_DEST[o.dest],where=D?D.name:"";const last=Math.max(S.call||0,...Object.values(S.done||{}).map(Number));
    if(!S.call&&Object.keys(S.done||{}).length){S.call=now;continue;} /* an old save already into the story: no 'first chapter' call */
    if(!S.call){S.call=now;playScene([{n:epCid(r),l:"casual",f:"sad",t:EP_CALL[r]},epN(`最初の話が待つ場所：${where} · 旅の計画で行き先に選べる：${where}（旅の計画画面に 📜 の印がある）`)],()=>{save();done();},{bg:REGION.hotelBg[r]||"camp",look:"casual"});return true;}
    if(now-last>=16&&(!S.nudge||now-S.nudge>=16)){S.nudge=now;playScene([{n:epCid(r),l:"casual",f:"sad",t:EP_NUDGE[r](where)},epN(`${E_TITLE(r)} · 次の話の場所：${where}`)],()=>{save();done();},{bg:REGION.hotelBg[r]||"camp",look:"casual"});return true;}}
  return false;}
const E_TITLE=r=>EPIC[r].title;
const EP_NUDGE={north:w=>`マネージャーさん…村の人たちが待っています。場所は${w}。心配で、眠れません`,isan:w=>`マネージャーさん！まだ待ってる人たちがいるよ。場所は${w}。タプティム、もう荷物まとめたよ`,
 south:w=>`…${w}が、まだ待ってる`,central:w=>`あの…まだ終わっていない件があります。場所は${w}。毎晩ニュースを確認しています`};
{const w0=REGION.weekScene;REGION.weekScene=function(G,done){if(epCallScene(G,done))return;return w0.call(this,G,done);};}

/* v1.91.469 (Man): the big clash's thank-you visit is where the champion asks to come to our camp (the contract letter follows next week);
   not close enough yet → she says so, and asks again once she is */
const EP_ASK={
 north:["もうひとつ、聞きたいことがあって…もしシリチャイジムで練習したい、カティの隣で戦いたいって言ったら、受け入れてくれますか？","シリチャイジムで…いつか、一緒に練習したいです。でも、まだお願いする勇気がなくて"],
 isan:["マネージャーさん…タプティム、シリチャイジムに移ってもいい？父ちゃんがね、うちを助けてくれたジムのために戦ってこいって","タプティム、マネージャーさんのジムに行きたいんだ…でも、もうちょっと仲よくなってからね！あはは"],
 south:["…シリチャイジムに行く。マネージャーが受け入れてくれるなら","…シリチャイジム、行きたい。でも、まだその時じゃない"],
 central:["あの…友達を守ってくれたジムのために戦いたいんです。シリチャイジムに行ってもいいですか？","いつか、あなたのジムに行きたいです…今は、もっと仲よくなってからにさせてください"]};
const EP_CUP={north:"でも、北部のカップはまだ私のものですよ…先に勝ち取ってください。そしたらシリチャイジムのこと、考えます",isan:"でもイサーンのカップは、まだタプティムのものだよ！先に取りに来なよ、あはは",
 south:"…南部のカップはまだここにある。先に取りに来な",central:"でも中部のカップは、まだ私のものです…先に勝ってから、お話ししましょう"};
for(const r of Object.keys(EP_ASK)){const E=EPIC[r];if(!E||!E.invite)continue;const inv=E.invite;
  E.invite=G=>{const L=inv(G),R=G.region||{},cid=epCid(r);if(R.joined&&R.joined[cid])return L;
    const close=((R.meet||{})[cid]||0)>=RG_JOIN_MIN;if(!(R.champ&&R.champ[r]&&R.champ[r].state==="won"))return [...L,{n:cid,l:"casual",f:"happy",t:EP_CUP[r]},epN("先に彼女のカップを勝ち取ろう。そうすれば、向こうからジムに来たいと言ってくる")];return [...L,{n:cid,l:"casual",f:close?"flustered":"sad",t:EP_ASK[r][close?0:1]},close?epN("来週、彼女から契約の手紙がジムに届く"):epN("まだ親密度が足りない · 出かける、チャットする、旅に連れていくを重ねると、向こうから言ってくる")];};}

/* v1.91.480 (Man, option A): the chapters can run while she is still our cup rival — she says so on the first one,
   and once the evidence is in she wants the cup settled before the big clash */
const EP_CUPWAIT={north:"証拠はそろいました…でも、北部のカップはまだ決着がついていません。先にリングで勝ってください。それから、一緒に黒幕を片づけましょう",
 isan:"そろったよ！でもイサーンのカップは、まだタプティムのところだ。先に取りに来て、それからナーガのリングをぶっ壊しに行こう！",
 south:"…証拠はそろった。でも、南部のカップはまだ決まってない。先に戦おう。熊のところへは、それから一緒に行く",
 central:"証拠はそろいました…でも、中部のカップはまだ私のものです。先に勝ってください。それから、一緒に配信に出ましょう"};
const EP_RIVAL={n1:["north","カップの決着は、いずれリングで…でも、今はこのことを先に手伝ってください"],i1:["isan","イサーンのカップは、まだ取り合いの最中だけどさ、あはは。でも、子どもたちのことはカップより大事なんだ"],
 s1:["south","…南部のカップは、あとで戦えばいい。こっちが先"],c1:["central","リングの上では、まだライバルです…でもリングの外では、あなたのジムを信じています"]};
for(const [id,[r,t]] of Object.entries(EP_RIVAL)){const e=(EPIC[r]&&EPIC[r].eps||[]).find(x=>x.id===id);if(!e)continue;const i0=e.intro;
  e.intro=(G,T)=>{const L=i0(G,T);const R=G.region||{};if(R.champ&&R.champ[r]&&R.champ[r].state==="won")return L;const k=L.findIndex(x=>x&&x.n===epCid(r));const line=epC(r,"sad",t);if(k<0)return [...L,line];L.splice(k+1,0,line);return L;};}

/* v1.91.481 (Man): before the Naka final the thank-you visit keeps the land for later instead of opening the branch */
for(const r of Object.keys(EPIC)){const E=EPIC[r];if(!E||!E.invite)continue;const inv=E.invite;
  E.invite=G=>{const L=inv(G);if(typeof brFinal==="function"&&brFinal(G))return L;const k=L.findIndex(x=>x&&x.mk==="open");if(k>=0)L[k]=epN(`家族から：${RG[r].champ}が土地を取っておいてくれた · 支部はナーガリーグ優勝後に開ける`);return L;};}
/* v1.91.481 (Man): the trip planner hints who would like to come along (a girl whose own story ties into the chapter) */
const EP_HINT={kati:"カティ",mali:"マリ",ploy:"プロイ",rin:"リン",fah:"ファー"};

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
 {id:"rk_jab",name:"ジャブ連打",k:"atk",w:"punch"},{id:"rk_cross",name:"重いストレート",k:"atk",w:"punch"},
 {id:"rk_mid",name:"ミドルキック",k:"atk",w:"kick"},{id:"rk_low",name:"脚を刈るキック",k:"atk",w:"kick"},
 {id:"rk_knee",name:"弧のヒザ",k:"atk",w:"knee"},{id:"rk_elb",name:"バックヒジ",k:"atk",w:"elbow"},
 {id:"rk_guard",name:"堅いガード",k:"def"},{id:"rk_slip",name:"スウェーでかわす",k:"def"},{id:"rk_wind",name:"鉄の肺",k:"rec"}];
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
const RK_STY={punch:"パンチ型",kick:"キック型",knee:"ヒザ型",elbow:"ヒジの系統"};
function rkSty(f){if(!f)return null;let b="punch";for(const w of ["kick","knee","elbow"])if((f.a[w]||0)>(f.a[b]||0))b=w;return b;}
const rkLv=f=>powLv(f); /* the game's own level-from-power rule for every NPC */
/* a new rookie: ovr ~ sk*2 (sk on the old 0-9 scale), random tilt, random style, one NPC skill, a re-dyed sprite from her home province */
function rkNew(G,sk,from,base){const S=rkS(G),P=RG_ORDER.flatMap(r=>RG[r].prov),nm={f:rkRnd(400),k:rkRnd(3),p:rkRnd(3),home:P[rkRnd(P.length)],...(base||{})};
  const id="rk"+(++S.seq)+"_"+(G.seed||1),rng=mulberry32((G.seed||1)+S.seq*7919),lvl=Math.max(4,Math.min(16,sk*2));
  const f=baseFighter(id,{...mkNPC(id,typeof rgNm==="function"?rgNm(nm,nm.home):"若手",rng()<.5?"A":"B",lvl,rng,S.seq),camp:"rookie"});
  f.camp="rookie";f.fixLv=1;f.potBase=Math.round((lvl+6+rng()*7)*2)/2;f.potential=f.potBase;f.gymName="シリチャイジム · 後輩";f.met=true;f.fatigue=0;f.morale=70;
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
      G.log=G.log||[];G.log.push(`後輩 ${f.name}が新しい技を覚えた：${sk.name}`);}for(const x of f.nlsk)x.r=Math.min(3,2+(o>=13?1:0));}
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
  if(typeof dsRec==="function"){const how=FR&&FR.type||"判定",rd=FR&&FR.round||3;dsRec(G,f,opp,won?"W":"L",how,rd);if(!tmp)dsRec(G,opp,f,won?"L":"W",how,rd);}
  if(tmp)delete G.F[tmp];
  f.form=[...(f.form||[]),won?"W":"L"].slice(-5);f.lastFight=G.week;f.fatigue=Math.min(100,(f.fatigue||0)+20);G.log=G.log||[];
  if(won){f.rec.w++;k.loy=Math.min(100,k.loy+3);const pay=2500+Math.round(ovr(f.a)*300);G.cash+=pay;G.rep=(G.rep||0)+.2;G.log.push(`後輩 ${f.name} の勝ち · ${opp.name} · ジム +${fmt(pay)}`);}
  else{f.rec.l++;k.loy=Math.max(0,k.loy-2);if(f.form.slice(-3).join("")==="LLL")k.loy=Math.max(0,k.loy-4);G.cash+=800;if(Math.random()<.08)f.injury=2;G.log.push(`後輩 ${f.name} 負け ${opp.name}`);}}
const RK_OPP_CAMP=["ソー.ペットディー","ルークメーピン","シットドイカム","チョー.チャイワット","ポー.ポンタイ","ウォー.ワットヌア","キアットサヤーム","セーントーンジム","トー.プラスート","シットクルーノン"];
function rkLeave(G,k,why){const S=rkS(G),nm=rkName(k);S.list=S.list.filter(x=>x!==k);(S.gone=S.gone||[]).push({n:nm,w:gameWeek(G),why});const f=G.F[k.id];if(f){f.camp="npc";f.gymName=null;}
  if(why==="quit")(G.pops=G.pops||[]).push({id:"rk_quit",k:"rk_quit",n:nm,coach:k.mentor&&G.F[k.mentor]?G.F[k.mentor].name:""});}

/* another camp wants one of ours */
function rkOffer(G,k){k.offerAt=gameWeek(G);const f=rkF(G,k),camp=RK_OPP_CAMP[rkRnd(RK_OPP_CAMP.length)],fee=Math.round((12000+Math.max(0,ovr(f.a)-6)*6000)/1000)*1000;
  if(k.loy>=80){G.log=G.log||[];G.log.push(`後輩 ${rkName(k)}は次のジムからの誘いを断った：${camp} · ${k.mentor&&G.F[k.mentor]?`これからも一緒にいたい：${G.F[k.mentor].name} `:"このジムに残りたい"}`);k.loy=Math.min(100,k.loy+5);return;}
  (G.pops=G.pops||[]).push({id:"rk_offer",k:"rk_offer",rid:k.id,camp,fee});}

/* a kid walks in (the camp is known now) — about once every two months, if there is a bed */
function rkWalkIn(G){const S=rkS(G),now=gameWeek(G);if(rkList(G).length>=rkCap(G)||now-(S.walk||0)<8||Math.random()>.2)return;
  if((G.pops||[]).some(q=>q.k==="rk_walk"))return;S.walk=now;(G.pops=G.pops||[]).push({id:"rk_walk",k:"rk_walk",sk:1.5+Math.random()*1.5,f:rkRnd(400),kk:rkRnd(3),p:rkRnd(3)});}

/* a branch fighter who just won a provincial title asks to train at the main camp */
{const t0=typeof brTitle==="function"?brTitle:null;if(t0){brTitle=function(G,B){const n=(B.titles||[]).length;t0(G,B);if((B.titles||[]).length>n){const F=(B.fighters||[]).slice().sort((a,b)=>b.sk-a.sk)[0];
  if(F)(G.pops=G.pops||[]).push({id:"rk_up",k:"rk_up",r:B.r,fid:B.fighters.indexOf(F)});}};}}

/* ---------- the cards ---------- */
if(typeof POP_DYN!=="undefined"){
 POP_DYN.rk_intro=()=>({ic:"🌱",t:"新しい！後輩",d:"ジムが有名になり、後輩になりたい子がやって来た · 後輩は自分で練習して試合に出る · 主力選手がトレーナー免許を取り、指導役になると、後輩は早く強くなる",res:"ジム ▸ スタッフ ▸ 後輩 で見られる"}),
 POP_DYN.rk_offer=(G,q)=>{const k=rkList(G).find(x=>x.id===q.rid);if(!k)return null;const m=k.mentor&&G.F[k.mentor];
  return {ic:"✉",t:`ジム${q.camp}移籍の申し込み：${rkName(k)}`,d:`ジム${q.camp}が移籍金を提示 ${fmt(q.fee)} をうちのジムに · ${rkName(k)}はまだ迷っている${m?` · 指導役：${m.name}`:" · 指導役はまだいない"}`,
   ch:[[`送り出す (+${fmt(q.fee)})`,G=>{G.cash+=q.fee;rkLeave(G,k,"sold");return `${rkName(k)}が移籍した先のジム：${q.camp} · ジム +${fmt(q.fee)}`;}],
    ["給料を上げる ฿1,000/週",G=>{k.wage+=1000;k.loy=Math.min(100,k.loy+25);k.offerAt=null;return `${rkName(k)}は残ることに同意 · 新しい給料 ${fmt(k.wage)}/週`;}],
    [m?`修行へ：${m.name}話をする人：`:"自分で話す",G=>{const ok=Math.random()<(k.loy+(m?25:0))/100;k.offerAt=null;if(ok){k.loy=Math.min(100,k.loy+15);return m?`${m.name}と向き合って話した：${rkName(k)}と三十分。彼女は残ることに決めた`:`${rkName(k)}は残ることに決めた`;}
      rkLeave(G,k,"left");return `${rkName(k)}が選んだジム：${q.camp}（移籍金なし）`;}]]};};
 POP_DYN.rk_quit=(G,q)=>({ic:"⚠",t:`${q.n}が辞めた`,d:`${q.n}は夜明け前に荷物をまとめてジムを出ていった。「ここにいても、全然強くなれませんでした」と書き置きを残して${q.coach?` · ${q.coach}は一日中黙っていた`:""}`,res:"残った後輩を大事にしよう · 指導役がいて、ときどき勝てれば、残りたくなる"});
 POP_DYN.rk_walk=(G,q)=>{if(rkList(G).length>=rkCap(G))return null;const nm=typeof rgNm==="function"?rgNm({f:q.f,k:q.kk,p:q.p},"chiangrai"):"";
  return {ic:"🌱",t:"後輩になりたい子が来た",d:`${nm}（十七歳）が朝からジムの前で待っていた。シリチャイジムで練習したいと言う · 給料 ${fmt(RK_WAGE)}/週`,
   ch:[["受け取る",G=>{const k=rkNew(G,q.sk,"walk",{f:q.f,k:q.kk,p:q.p,home:"chiangrai"});return `${rkName(k)}がジムに入った · ジム ▸ スタッフ ▸ 後輩 で指導役を選べる`;}],["受けない",()=>"その子は手を合わせてお辞儀し、帰っていった"]]};};
 POP_DYN.rk_up=(G,q)=>{const B=brOf(G,q.r),F=B&&B.fighters[q.fid];if(!F)return null;const nm=brName(F,q.r);
  return {ic:"🏆",t:`${nm}が本部のジムで練習したいと言っている`,d:`支部から出た新しい県王者、${RG[q.r].name}。シリチャイジムの先輩たちと練習したいそうだ${rkList(G).length>=rkCap(G)?" · でも本部の寮は満室":""}`,
   ch:[[rkList(G).length>=rkCap(G)?"寮が満室。今は支部にいてもらう":"本部に迎える",G=>{if(rkList(G).length>=rkCap(G))return `${nm}は支部に残る`;B.fighters.splice(q.fid,1);const x=typeof brReal==="function"?brReal(G,B,F):null;let k;if(x){x.camp="rookie";x.gymName="シリチャイジム · 後輩";k={id:x.id,f:F.f,k:F.k,p:F.p,home:F.home,mentor:null,loy:70,wage:RK_WAGE,joined:gameWeek(G),from:q.r,last:gameWeek(G)};rkS(G).list.push(k);}else{k=rkNew(G,F.sk,q.r,{f:F.f,k:F.k,p:F.p,home:F.home});k.loy=70;}return `${nm}が本部に移ってきた · ジム ▸ スタッフ ▸ 後輩 で指導役を選べる`;}],
    ["支部に残ってもらう",()=>`${nm}は支部に残り、支部の顔になる`]]};};}

/* ---------- the coaching exam ---------- */
function rkExamOk(G,f){const L=rkLic(f);if(L>=5)return "免許はもう最高レベル";const R=RK_LIC[L];if(f.lvl<R.lv)return `必要 Lv.${R.lv}`;if(R.title&&!rkTitled(G,f))return "王者になった経験が必要";if(G.cash<R.fee)return "お金が足りない";return "";}
function rkExam(G,fid,done){const f=G.F[fid];if(!f||rkExamOk(G,f))return false;const L=rkLic(f)+1,R=RK_LIC[L-1];G.cash-=R.fee;f.ml=L;
  playScene([{n:"nar",t:`ムエタイトレーナー免許の試験会場 レベル${L} · 長い机の向こうに試験官が三人座っている`},{n:"coach",t:L===1?`${f.name}、人に教えるのは自分で戦うのとは違うぞ。子どもそれぞれが何を怖がってるのか、見抜かなきゃならん`:`レベル ${L} それにな…ワシだって、ここまでは受かってないんだ`},
    {n:fid,l:"casual",f:"happy",t:RK_EXAMLINE[L-1]},{n:"nar",t:`${f.name}が合格 · トレーナー免許レベル${L} · 担当できる後輩 ${L}人`}],()=>{save();if(done)done();},{bg:"camp",look:"casual"});return true;}
const RK_EXAMLINE=["こんなに早く、誰かの先生になるなんて…もう、自分のことを先輩って呼ばなきゃいけないのかな","二人か…褒められたい子と、叱られたい子。覚えておかないと","もう三人。後輩たちが、先輩じゃなくて先生って呼び始めたよ","四人…教えてると、ときどき子どもの頃の自分が見えるんだ","これで最高レベル。いつかこの後輩たちが、こっちを負かす日が来るんだろうな"];

/* ---------- the card on Camp ▸ Branch ---------- */
function rkHTML(){if(!rkOn(G))return "";const L=rkList(G),cap=rkCap(G),R=roster(G),pick=UI.rkPick;
  const coaches=R.filter(f=>rkLic(f)>0);
  const row=k=>{const f=rkF(G,k);if(!f)return "";const m=k.mentor&&G.F[k.mentor],f5=(f.form||[]).slice(-5),up=f5.filter(x=>x==="W").length>=3,dn=f5.slice(-3).join("")==="LLL",loy=k.loy>=70?"高い":k.loy>=35?"ふつう":"低い";
    const top=ATTRS.slice().sort((x,y)=>f.a[y[0]]-f.a[x[0]]).slice(0,2).map(([a,n])=>`${n} ${Math.round(f.a[a]*2)/2}`).join(" · ");
    return `<div class="item nw rkrow"><div class="l"><button class="rkface" data-act="fighter" data-id="${f.id}" aria-label="${esc(f.name)}">${faceImg(f)}</button><div><div class="t"><button class="linkbtn" data-act="fighter" data-id="${f.id}">${esc(f.name)}</button> <span class="meta">Lv.${f.lvl}</span> ${dn?`<span class="pill sm red">⚠ 3連敗</span>`:up?`<span class="pill sm gold">好調</span>`:""}${f.injury>0?` <span class="pill sm red">けが</span>`:""}</div>
     <div class="meta">${(FSTYLE[fightStyle(f)]||"")} · 注目：${top} · 素質 ${Math.round(f.potential)}</div>
     <div class="meta">${f.rec.w}-${f.rec.l} · ${f5.map(x=>x==="W"?'<b class="pos">▲</b>':'<b class="neg">▼</b>').join("")||"まだ試合なし"} · 忠誠 ${loy} · 技：${(f.nlsk||[]).map(x=>x.name).join(", ")}</div>
     <div class="meta">指導役：${m?`<b>${esc(m.name)}</b>`:`<span class="goldt">まだいない</span>`}</div></div>
     </div><div class="brbtns"><button class="btn sm ${m?"":"gold"}" data-act="rkpick" data-v="${k.id}">${m?"指導役を変える":"指導役を選ぶ"}</button></div></div>
     ${pick===k.id?`<div class="brcand">${coaches.length?coaches.map(f=>{const ld=rkLoad(G,f.id),full=ld>=rkLic(f)&&k.mentor!==f.id;return `<button class="btn sm ${k.mentor===f.id?"done":""}" data-act="rkset" data-v="${k.id}" data-k="${f.id}" ${full?"disabled":""}>${esc(f.name)} ${ld}/${rkLic(f)}</button>`;}).join(" "):`<p class="meta">トレーナー免許を持つ選手はまだいない · 下で受験できる</p>`}${m?` <button class="btn sm ghost" data-act="rkset" data-v="${k.id}" data-k="">指導役なし</button>`:""} <button class="btn sm ghost" data-act="rkrel" data-v="${k.id}">辞めてもらう</button></div>`:""}`;};
  const lic=f=>{const Lv=rkLic(f),why=rkExamOk(G,f),nx=RK_LIC[Lv];return `<div class="kv-row"><span>${esc(f.name)} · ${Lv?`レベル ${Lv} · 担当 ${rkLoad(G,f.id)}/${Lv} · 疲労 +${RK_FAT[Lv]}/人`:"未所持"}</span>${nx?`<button class="btn sm ${why?"":"gold"}" data-act="rkexam" data-v="${f.id}" ${why?"disabled":""}>${why||`受験 レベル${Lv+1} ${fmt(nx.fee)}`}</button>`:""}</div>`;};
  return `<section class="px card cpane on rkpage"><h3>🥊 後輩 ${L.length}/${cap}</h3>
   <p class="meta">自分で練習して試合に出る · 指導役がいると早く強くなり、ジムに残りたくなる</p>
   ${L.length?L.map(row).join(""):`<p class="meta center">後輩はまだいない · 入門希望の子か、支部の県王者を待とう</p>`}
   <details class="rklic"${UI.rkLicOpen?" open":""}><summary>トレーナー免許（レベル＝担当できる人数）</summary>${R.map(lic).join("")}</details></section>`;}
/* v1.91.475: the rookie card has its own place now — Camp ▸ People ▸ Rookies */

if(typeof ACT!=="undefined")Object.assign(ACT,{
 rkpick:d=>{UI.rkPick=UI.rkPick===d.v?null:d.v;render();},
 rkset:d=>{const k=rkList(G).find(x=>x.id===d.v);if(!k)return;if(d.k){const f=G.F[d.k];if(!f||rkLoad(G,f.id)>=rkLic(f)&&k.mentor!==f.id)return;k.mentor=f.id;toast(`${f.name}が指導役になった。相手：${rkName(k)}`);}else k.mentor=null;UI.rkPick=null;save();render();},
 rkrel:d=>{const k=rkList(G).find(x=>x.id===d.v);if(!k)return;rkLeave(G,k,"released");UI.rkPick=null;toast(`${rkName(k)}はジムを去った`);save();render();},
 rkexam:d=>{UI.rkLicOpen=1;if(!rkExam(G,d.v,()=>render()))toast(rkExamOk(G,G.F[d.v])||"受験できない");}});

if(typeof REGION!=="undefined"&&!REGION.__rk){REGION.__rk=1;const w0=REGION.weekly;REGION.weekly=function(G){w0.call(this,G);try{rkWeekly(G);}catch(e){console.error(e);}};}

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
  return `<h2>四地方王座戦の勝ち方</h2>
   <div class="rh-how">${row(1,"belt","4つの県のベルトを集める","遠征して県王者に勝つ。1県につき1本")}
    ${row(2,"vs","地方王者に挑む","4本そろえば3戦勝負。2勝でトロフィー")}
    ${row(3,"cup","トロフィー4つで四地方の王者","どの地方から始めてもいい")}</div>
   <p class="meta center">${first?"負けても再挑戦できる":`今のベルト <b>${b}</b>/16 · トロフィー <b>${c}</b>/4`}${rgEd(G)>1?"":" · 大会は3年間"}</p>
   <div class="mfoot"><button class="btn primary" data-act="closeModal">${first?"行こう ▸":"わかった"}</button></div>`;}
if(typeof XMODAL!=="undefined")XMODAL.rghow=m=>({body:rhHowHTML(m.first),foot:false});
if(typeof ACT!=="undefined")ACT.rghow=()=>{if(!G.region)return;REGION.css();UI.modal={type:"rghow"};render();};
{const p0=REGION.pathHTML;REGION.pathHTML=function(G){return p0.call(this,G).replace(/<h3>([^<]*)<\/h3>/,(m,t)=>`<div class="rh-h"><h3>${t}</h3><button class="btn sm" data-act="rghow">勝ち方</button></div>`);};}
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
  if(UI.tab!=="home")return rhTab("home",key+"_h",t);return {k:key,mode:"tap",sel:[".tripspot"],t};}
function rhTravel(R,M,mt){if(!REGION.travelOk(G)||!gtDone("rg_how")||rhOff("rg")||gtDone("rg_go"))return null;
  if(rhBeen(R)){RH_KEYS.rg.forEach(gtMark);return null;}
  if(!M)return rhNew("rg_sign")&&REGION.tripWeek(G)?rhToMap("rg_sign","ベルトを取りに行くぞ。<b>遠征</b>をタップ"):null;
  if(mt==="rgtravel"){gtMark("rg_sign");if(REGION.regPick(G))return rhNew("rg_first")?{k:"rg_first",mode:"area",sel:[".rgf-list"],t:"会いたいチャンピオンで<b>最初の地方</b>を選ぼう"}:null;gtMark("rg_first");return rhNew("rg_prov")?{k:"rg_prov",mode:"area",sel:[".rgt-reg:not(.rgt-lock) .rgt-pv"],t:"<b>県</b>を選べ。遠いほど金がかかって疲れる"}:null;}
  if(mt==="rgplan"){gtMark("rg_sign");gtMark("rg_prov");
    if((UI.rgStep||1)===1)return rhNew("rg_who")?{k:"rg_who",mode:"info",sel:['.modal .rg-pick:has([data-act="rgparty"])'],t:"顔をタップして<b>同行する選手</b>を選べ。残りはジムで練習だ"}:null;
    if(rhNew("rg_fid"))return {k:"rg_fid",mode:"info",sel:[".modal .rg-pick"],t:"<b>試合に出る選手</b>を1人選べ。旅費は下にある"};
    return {k:"rg_go",mode:"info",sel:[".modal .mfoot"],t:document.querySelector('[data-act="rggonow"]')?"出発すると<b>この週はすぐ終わる</b>。先に全員の練習を決めておけ":"先に予約できる。その週に<b>週を終える</b>を押せば出発だ"};}
  return null;}
/* four belts in: the first time a regional champion can be challenged */
function rhSeries(R,M,mt){if(rhOff("rs")||gtDone("rs_ser"))return null;
  if(RG_ORDER.some(r=>{const c=R.champ[r]||{};return c.state==="series"||c.state==="won"||c.tries;})){RH_KEYS.rs.forEach(gtMark);return null;}
  if(!RG_ORDER.some(r=>(R.champ[r]||{}).state==="letter")||R.trip)return null;
  if(!M)return rhNew("rs_sign")?rhToMap("rs_sign","ベルトが4本そろった。<b>地方王者に挑める</b>ぞ"):null;
  if(mt==="rgtravel"){gtMark("rs_sign");return rhNew("rs_fin")?{k:"rs_fin0",mode:"tap",sel:[".rg-finbtn.hot"],t:"<b>王座戦</b>をタップ"}:null;}
  if(mt==="rgfin"){gtMark("rs_fin");return {k:"rs_open",mode:"tap",sel:['.modal [data-act="rgser"]'],t:"<b>王座戦の選手を選ぶ</b>をタップ"};}
  if(mt==="rgser")return {k:"rs_ser",mode:"info",sel:[".modal .rg-pick"],t:"<b>3戦とも同じ選手</b>だ。途中で替えられん。一番仕上がっている子を選べ"};
  return null;}
/* on the travel map: a champion's own story waiting in a province, then the next region opening */
function rhPlanner(R,mt){if(mt!=="rgtravel"||R.trip)return null;
  if(rhNew("re_due")&&document.querySelector(".rgt-pv .ep-due"))return {k:"re_due",mode:"info",sel:[".rgt-pv button:has(.ep-due)",".rgt-pv .ep-due"],t:"📜 は<b>地方王者の物語</b>だ。この県へ行けば続きが進む"};
  if(rhNew("rn_next")&&rgEd(G)===1&&REGION.regAll(G)){const f=REGION.regFirst(G);if(RG_ORDER.some(r=>r!==f&&(REGION.beltCount(G,r)||(R.arrived||{})[r]))){gtMark("rn_next");return null;}
    return {k:"rn_next",mode:"info",sel:[`.rgt-reg:nth-child(${f===RG_ORDER[1]?1:2})`],t:"<b>残り3つの地方が開いた</b>。どこへ行ってもいいし、この地方を先に終わらせてもいい"};}
  return null;}
/* the way to a page inside the camp tab */
function rhCamp(grp,sub,key,t1,t2){if(UI.tab!=="camp")return rhTab("camp",key,t1);const cur=UI.csub||"money",g=CAMP_GROUPS.find(x=>x[0]===grp);
  if(!g||cur===sub)return null;if(!g[3].some(x=>x[0]===cur))return {k:key+"_g",mode:"tap",sel:[`[data-act="cgroup"][data-v="${grp}"]`],t:t2};
  return {k:key+"_s",mode:"tap",sel:[`.csubchips [data-act="csub"][data-v="${sub}"]`],t:t2};}
function rhRookie(M){if(M||rhOff("rk")||gtDone("rk_lic")||typeof rkOn!=="function"||!rkOn(G)||!(G.rk&&G.rk.intro)||(G.pops&&G.pops.length))return null;const L=rkList(G);
  if(L.some(k=>k.mentor)||roster(G).some(f=>rkLic(f)>0)){RH_KEYS.rk.forEach(gtMark);return null;}
  if(!L.length)return null;const on=UI.tab==="camp"&&UI.csub==="rookie";
  if(!on)return rhNew("rk_go")?rhCamp("people","rookie","rk_go0","最初の<b>若手</b>が来たぞ。<b>ジム</b>を見に行こう","タップ：<b>"+(CAMP_GROUPS.find(x=>x[0]==="people")[3].some(x=>x[0]===(UI.csub||"money"))?"若手":"人材")+"</b>"):null;
  gtMark("rk_go");if(rhNew("rk_row"))return {k:"rk_row",mode:"info",sel:[".rkpage .rkrow"],t:"若手は<b>自分で練習して試合に出る</b>。指導役がつくと早く伸びる"};
  return {k:"rk_lic",mode:"info",sel:[".rkpage .rklic"],t:"主力選手がここで<b>免許試験</b>に受かれば、指導役になれる"};}
function rhBranch(M,mt){if(rhOff("br")||gtDone("br_mail")||typeof brList!=="function"||(G.pops&&G.pops.length))return null;const L=brList(G),open=RG_ORDER.filter(r=>brCanOpen(G,r)),on=UI.tab==="camp"&&UI.csub==="branch";
  if(!L.length){if(!open.length||M||gtDone("br_land"))return null;
    if(!on)return rhNew("br_go")?rhCamp("biz","branch","br_go0","<b>支部</b>を開けるようになった。<b>ジム</b>を見に行こう","タップ：<b>"+(CAMP_GROUPS.find(x=>x[0]==="biz")[3].some(x=>x[0]===(UI.csub||"money"))?"支部：":"ビジネス")+"</b>"):null;
    gtMark("br_go");if(document.querySelector(".brpick"))return {k:"br_land",mode:"info",sel:[".brpick .brloc"],t:"街中は<b>生徒が多いが高い</b>。村は安くて広い。選んだら移せない"};
    return {k:"br_tour",mode:"tap",sel:[".brcard.new"],t:"まずタップして<b>土地を見に行け</b>。まだ金はかからん"};}
  if(L.length>1||L.some(r=>gameWeek(G)-(G.branch[r].open||0)>8)){["br_go","br_land","br_in","br_staff","br_ord","br_mail"].forEach(gtMark);return null;}
  if(mt==="branch"){gtMark("br_in");const tab=UI.brTab||"fac";
    if(!gtDone("br_ord")&&tab!=="staff")return {k:"br_tab",mode:"tap",sel:['[data-act="brtab"][data-v="staff"]'],t:"支部は勝手に回るが、先に<b>人を雇え</b>"};
    if(rhNew("br_staff"))return {k:"br_staff",mode:"info",sel:['[data-brs="staff"] .item'],t:"<b>講師</b>は生徒を集め、<b>トレーナー</b>は選手を育て、<b>マネージャー</b>は金を見る"};
    if(rhNew("br_ord"))return {k:"br_ord",mode:"info",sel:['[data-brs="ord"] .brords'],t:"<b>指示</b>は一度出せば、支部が毎週やってくれる"};
    return {k:"br_mail",mode:"info",sel:[".brstats"],t:"<b>月に一度の報告</b>が郵便受けに届く。毎週見に来なくていい"};}
  if(!M&&on&&rhNew("br_in"))return {k:"br_in0",mode:"tap",sel:[".brcard:not(.new)"],t:"支部ができたぞ！タップして見てみろ"};
  return null;}
/* foreign coaches open with the chapter: one line, only when the player is on the staff page */
function rhCoach(M){if(M||!rhNew("fc_hire")||UI.tab!=="camp"||UI.csub!=="staff")return null;const K=Object.keys(STAFF).filter(k=>STAFF[k].tier==="intl");
  if(!K.length||K.every(k=>staffLocked(G,k)))return null;if((G.staff||[]).some(k=>K.includes(k))){gtMark("fc_hire");return null;}
  return {k:"fc_hire",mode:"info",sel:[`.staff:has([data-act="hirestaff"][data-v="${K[0]}"])`],t:"<b>外国人コーチ</b>を雇えるようになった。高いが、ジム全体の練習効果が上がる"};}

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
  m:N=>`チェンライの皆さん！このベルトは${N}、シリチャイジムのものになりましたよ～。大きな拍手をお願いします！`,m2:N=>`皆さん！${N}が、またチェンライのベルトを取りに来ましたよ！`,
  g:N=>["おばあさんが二人、階段からリングの真ん中まで長い白い布を敷いた。両脇では金色ののぼりが風に揺れている","!先にグローブを外してね。チェンライのベルトは、白い布の上で、素手で受け取るものなんですよ",`+${N}が布の上に横座りする。おばあさんは孫に肩掛けをかけるようにベルトを巻き、頭をひとなでした`],
  ch:["ケーオカーンがひざをつき、バックルをもう一度磨く。あまりに長く磨くので、審判が返してくださいと頼んだ"],
  s:{kati:"布が真っ白で…汗が落ちそうで、動けません！",mali:"おばあちゃんがマリの頭もなでてくれました～。ベルトよりあったかいです～",rin:"四十二歩、一度も汚していません。…布、まだ白いですよね？",ploy:"ベルトは何本ももらったけど、座ってもらうのは初めてだよ…こういうのも悪くないね",fah:"ファー、汚してないよ、ほら！…あれ、これ誰の足あと？ファーのじゃないからね！",_:"おばあちゃん、ありがとうございます。この布みたいに、きれいに大事にします"}},
 nan:{c:["#4aa8ff","#f7ce57","#e23b4e"],
  m:N=>`さあさあ！ナーンの皆さんよ！ボートレースも勝つ、ムエタイも勝つ、そういうもんだよ！ナーンのチャンピオン、${N}!`,m2:N=>`さあさあ！漕ぎ手の衆、もう一度立っておくれ！${N}が、またナーンで一着だよ！`,
  g:N=>["四十人の漕ぎ手が、会場の入口からリングの縁まで一列に座った。まるで一艘の舟に乗っているようだ","ベルトが手から手へ渡ってくる。えいさ、ほいさ、艫から舳先まで。八十の手の誰ひとり、落とさない",`+舳先の男がベルトを竜神ナーガの頭のように掲げ、${N}の腰に、太鼓の一打ちに合わせて巻きつけた`],
  ch:["ナムプンが何かをそっとささやいた。四十人の漕ぎ手が声をそろえて通訳する。「おめでとうだって！」"],
  s:{kati:"四十人がわたしひとりのために渡してくれた…絶対に落としません！",mali:"えいさ、ほいさ～。マリもこの舟に乗せてもらえますか～？",rin:"八十の手で、十九秒…宅配便より速いです",ploy:"うちのジムも、こんなふうにひとつの舟に乗ってるんだよ。漕ぎ手が少ないだけでね",fah:"ファー、舳先に座る！…舟ないの？じゃあ漕ぎ手のおじさんの肩車でいい！",_:"漕ぎ手の皆さん、ありがとうございます。このベルト、ジムまで漕いで帰ります"}},
 uttaradit:{c:["#c8b28a","#e23b4e","#f7ce57"],
  m:N=>`皆さんよ！折れ刀のプラヤー・ピチャイの町から、闘う心に敬礼だよ！ウッタラディットのチャンピオン、${N}!`,m2:N=>`皆さんよ！刀は折れたままだけど、あの人がまた勝ちに来たよ！${N}!`,
  g:N=>["老いた剣の師匠が二人リングに上がり、頭ほどの高さで刀を交えてアーチを作った。右の刀は、半分に折れている","!さあ、くぐっておくれ！心が揺れれば刀が鳴る。心が据わっていれば、刀は黙ってるよ！",`+${N}が刀のアーチをゆっくりくぐる。音ひとつしない。師匠がベルトを巻くと、会場じゅうがいっせいに像の方へ手を合わせた`],
  ch:["トーンディーが誰よりも大きく拍手した。手にしていた折れた傘の柄が、もう一か所折れるほどに"],
  s:{kati:"ターサオの技が、生まれた町に帰ってきました…ここでもう一度、手を合わせさせてください",mali:"刀の下をくぐる時、マリ、息を止めてました～。それで、吐くのを忘れてました～",rin:"刀が折れても勝ったんですね…これから一週間、「不可能」とは言いません",ploy:"折れたからって、負けたわけじゃない…私も自分にそう言い聞かせてるんだ",fah:"もう一回くぐっていい！？今のファー、すっごくかっこよかった！誰も撮ってないの！？",_:"心は折れてません！お二人の剣の師匠、ありがとうございました！"}},
 lampang:{c:["#ff9ec4","#f7ce57","#8fdc8a"],
  m:N=>`さあさあ、皆さんよ！ランパーンの馬車がお待ちかねだよ！新チャンピオン、${N}、どうぞ馬車にお乗りくださいな！`,m2:N=>`さあさあ！馬も顔を覚えてるよ！${N}が、また馬車に乗りに来たよ！`,
  g:N=>["花で飾られた馬車がぱかぱかと入ってきて、リングの横に止まった。ベルトは花輪のように馬の首にかかっている",`${N}が手を伸ばすと、馬が一歩下がる。もう一度伸ばすと、また一歩。先に耳の後ろをかいてやるんだよ、と御者がささやいた`,`+三度かくと、馬が首を下げた。ベルトはするりと${N}の手の中へ。それから馬車が、会場をぐるりと一周してくれた`],
  ch:["@この子、誰にでも渡すわけじゃないんですよ。私だって毎朝かいてあげてるんですから"],
  s:{kati:"すっごく大きい馬です！試合の時よりドキドキしてます！",mali:"ぱっか、ぱっか～。お祭りの女王みたいに手を振るの、こうで合ってますか～？",rin:"好きな場所は、左耳の後ろ三センチです。次の人のためにメモしておきました",ploy:"…柔らかいんだね、馬の耳の後ろって。そんな目で見ないでよ",fah:"ファー、馬の背中に乗っていい！？馬車だと遅いんだもん！",_:"ありがとうね、お馬さん。今度、草を買ってきます"}},
 udon:{c:["#ff6fae","#ffb3d4","#c8443a"],
  m:N=>`ウドーンの皆さんよ！新チャンピオン、${N}！赤い蓮の湖も満開でお出迎えだよ！今夜は最高だね！`,m2:N=>`ウドーンの皆さんよ！${N}が、また壺に手を突っ込みに来たよ！`,
  g:N=>["おばあさんが二人がかりで、バーンチアン風の赤い渦巻き模様の壺を運び、リングの真ん中に置いた。ベルトは壺の底でとぐろを巻いている","!新しく作った壺だよ、千年前のじゃないからね！でも割っちゃだめだよ！",`+${N}が肩まで腕を突っ込む。ベルトはつかんだのに、手が抜けない。みんなで引っぱると、ぽん！と音がして、赤い蓮の花びらがひとつかみ舞い上がった`],
  ch:["ブアデーンがあくびをひとつして、壺を受け取り、抱えたまままた眠ってしまった"],
  s:{kati:"壺をつけたままジムに帰るのかと思いました！",mali:"髪が花びらだらけです～。いい匂いだから、払わないでおきますね～",rin:"こぶしを握ると、手が壺の口より太くなります。…はまってから気づきました",ploy:"…今の、誰も撮ってないよね",fah:"はまってないもん！壺と握手してただけ！",_:"もう少しで壺ごと帰るところでした！"}},
 khonkaen:{c:["#ffffff","#e2622e","#b98ae0"],
  m:N=>`コーンケンの皆さんよ！プーウィアンの恐竜も見上げてるよ！新チャンピオン、${N}！すごいよ！`,m2:N=>`コーンケンの皆さんよ！昔なじみの友達が会いに来てくれたよ！${N}!`,
  g:N=>["白髪の長老がバーイシーの飾りをのせた盆を抱えてリングに上がり、勝った方も負けた方も隣り合って座らせた","!この町じゃ、戦ったあとは義兄弟の糸を結ぶんだよ！結んだら、一生の友達だからね！",`+一本の白い木綿糸で、${N}と対戦相手の手首が一緒に結ばれる。その上からようやくベルトが巻かれ、二人は並んでリングを降りなければならない`],
  ch:["@この糸はマイケーオが紡いだんだよ。ほどけないからね"],
  s:{kati:"さっきまで殴り合ってたのに、もう友達なんですね…ムエタイのこういうところ、好きです",mali:"ベルトもお友達も、いっぺんにもらっちゃいました～。一緒にガイヤーン食べに行きましょうね～",rin:"契約書はたくさん読んできました…これは糸一本だけなのに、いちばん固い契約です",ploy:"友達は多くないんだ…この糸は切らずにおくよ",fah:"ファーの義兄弟！初めての！今度おばあちゃんに自慢しに連れてくね！",_:"ありがとうございます。友達がひとり増えて帰れます"}},
 buriram:{c:["#ffe14a","#ffffff","#7a5cff"],
  m:N=>`ブリーラムはイーサーンでいちばん声がでかいよ！みんな、新チャンピオン、${N}に声援を送っておくれ！`,m2:N=>`ブリーラムだよ！前回はまだ声が小さかったから、やり直しだ！おなじみのチャンピオン、${N}!`,
  g:N=>["明かりがいっせいに消え、太鼓が鳴り響く。ロープにつるされたベルトが屋根から下りてきて、宙で止まってしまった","!滑車が引っかかったよ！みんなで叫んでおくれ！屋根まで届いたら下りてくるからね！",`+会場じゅうが${N}の名前を三度叫ぶ。三度目で滑車が外れ、ベルトが肩にぴたりと落ちてきた`],
  ch:["柱の陰で、トタン板のおじさんが親指を立て、おまけにもう一発、雷を鳴らしてくれた"],
  s:{kati:"会場みんながわたしの名前を…耳がキーンとしてます。でも、終わってほしくないです！",mali:"肩にぴったり落ちてきました～。かっこつけたんじゃなくて、びっくりして動けなかったんです～",rin:"百十二デシベルです。耳栓を一組ください。…でも、やめないでくださいね",ploy:"あんなに大きな声で名前を呼ばれたの、初めてだよ。…もう一回でもいいけどね",fah:"もっと！！まだ足りない！！自分の声が聞こえちゃってるよ！！",_:"みんなの声、ありがとうございます！喉が渇いたら、お水を飲んでくださいね！"}},
 ubon:{c:["#f7a531","#ffe9a8","#d9791a"],
  m:N=>`ウボンの皆さんよ！入安居のロウソクが、新チャンピオンの道を照らしたよ！${N}！今夜は本当に美しいね！`,m2:N=>`ウボンの皆さんよ！もう一度ロウソクを灯しておくれ！${N}が帰ってきたよ！`,
  g:N=>["会場の明かりが落ち、ロウソクの灯だけが残った。小さな行列がゆっくりとリングに上がってくる。誰も口をきかない",`子どもが小さなロウソクを${N}に手渡した。消さずにリングを一周しなければならない`,"+ロウソクはまだ灯っている。会場じゅうが同時に息をついた。彫刻のロウソク台からベルトが静かに持ち上げられ、そっと巻かれた"],
  ch:["@お… め… で…","「とう！」会場じゅうが続きを言ってあげた。炎がゆらりと揺れたが、消えなかった"],
  s:{kati:"笑ったらロウソクが消えそうで…静かにお祝いすることもできるんですね。初めて知りました",mali:"マリ、人生でいちばん静かに歩きました～。いつもは床がギシギシ鳴るんです～",rin:"風は二台目の扇風機からでした。手でかばうのが間に合って…試合中より心臓が速く打っています",ploy:"こういう静けさ、好きだな",fah:"（小声で）ファー、勝ったよ…（小声で）すっごく叫びたい",_:"このロウソク、ジムに持って帰って灯します"}},
 lopburi:{c:["#f7d24a","#8a5a2a","#ffffff"],
  m:N=>`ロッブリーの皆さん！新チャンピオン、${N}！…ちょっと待ってください、ベルトはどこです？`,m2:N=>`ロッブリーの皆さん！${N}が帰ってきました！今回はベルトをしっかり縛ってありますよ！…あれ`,
  g:N=>["全員が屋根を見上げた。大きな猿がベルトを巻いて座っている。猿は腹をぽんとたたいてみせた","!交渉です、交渉！うちの町は毎年、猿に宴会を開いてますからね。相場をよく知ってるんですよ！",`+ピーナッツ一袋、バナナ二房、交渉五分。猿はやっとベルトを${N}に下ろし、握手を求めて手を差し出した`],
  ch:["@あの子、私の連れじゃないよ。…でも、いい試合だったって言ってる"],
  s:{kati:"相手に勝ったのに、猿にも気に入られなきゃいけないんですか！",mali:"お猿さん、よく似合ってます～。あっ、だめだめ、それはマリのです～",rin:"ピーナッツ一袋とバナナ二房…弁護士よりずっと安いです",ploy:"マネージャーより値切るのがうまいね",fah:"返して、この猿！それはファーが殴って取ったの！拾ったんじゃないんだから！",_:"ありがとう、お猿さん。握手したんだから、取り返しに来ちゃだめですよ"}},
 suphan:{c:["#8fdc4a","#f7ce57","#e23b4e"],
  m:N=>`スパンブリーの皆さーん！新チャンピオン、${N}！ルークトゥンの歌より大きな声、聞かせてちょうだいよ！`,m2:N=>`スパンブリーの皆さーん！${N}が帰ってきたよ！今度は歌も練習してきたんだろうねえ！`,
  g:N=>["民謡イーセオの歌い手たちが、小さなシンバルと拍子木を持ってリングに上がった。スパン訛りがスピーカーいっぱいに響き、観客は手拍子で待つ","!うちの習わしでねえ。ベルトが欲しけりゃ、まずひと声、歌で返してちょうだいよ！",`歌い手が即興で${N}の名前を織り込み、パンチから髪型までからかう。それから、ぴたりと止まって待った。会場じゅうがこちらを見ている`,`+${N}が「ウーア、ウーイ！」と声を張り上げた。音は二つも外れていたが、会場じゅうの大笑いとベルトを一本もらった`],
  ch:["メーマイが教本の白いページに書き込んだ。「シリチャイジムの歌唱技。まねしないこと」"],
  s:{kati:"いつもはもっと上手なんですよ！…うそです。これが精一杯です",mali:"マリ、もう一節いいですか～？楽しくなってきたところなんです～",rin:"どの技にも対策を用意してありました…歌の対策だけ、ありません",ploy:"…一番大きい声で笑った人、顔は覚えたからね",fah:"ファー、スパンブリーで一番歌うまい！みんな大笑いしてる！…あれ、なんで笑ってるの",_:"民謡の皆さん、ごめんなさい。歌より殴るほうが得意なんです"}},
 phetchaburi:{c:["#e0a94a","#fff0c2","#6ab04a"],
  m:N=>`ペッブリーの皆さん！この人、負けは知りません！怖いもの、ありません！新チャンピオン、${N}!`,m2:N=>`ペッブリーの皆さん！${N}が帰ってきた！今回も負け、知りません！`,
  g:N=>["ペッブリーの職人たちが皿を三つ運んできた。どれにも、寸分たがわぬ彫り模様のバナナの茎の蓋がかぶせてある","!ベルトは一皿だけ！残りの二皿はカノムモーケーンですよ。外したら、全部食べてからね！",`+${N}が最初の蓋を開ける。お菓子。二つ目も、お菓子。最後の皿がようやくベルトで、バックルに甘いものが少しついていた`],
  ch:["@お皿を入れ替えたり、してないよ。…食べたいかなって思っただけ"],
  s:{kati:"二回も外した…わざとじゃないですよ！本当に、本当です！",mali:"マリ、わざと外しました～。とってもおいしかったです～",rin:"二回続けて外す確率は三分の一です。…そして今、おなかがいっぱいです",ploy:"計量のことは、また今度。今夜は全部食べるよ",fah:"おなかいっぱい、じゃないもん！もう一皿！…この言い方で合ってる？",_:"人生でいちばん甘いベルトです"}},
 chanthaburi:{c:["#8a3fd0","#3fb0ff","#e23b6e"],
  m:N=>`チャンタブリーの皆さん、見に来てよ！新チャンピオン、${N}！マンゴスチンが何個あっても、今夜の甘さにはかないません！`,m2:N=>`チャンタブリーの皆さん、もう一度よーく見てよ！${N}、前と同じ人で、今回も本物です！`,
  g:N=>["宝石市場の女将がリングの真ん中にチャンタブリーのゴザを敷き、ベルトを置いて、ルーペを取り出した","!チャンタブリーのいい物は、まずこの人の目を通さないとね！本物か偽物か、全部お見通しですよ！",`+長いことベルトを調べたあと、ルーペを上げて、今度は${N}の顔をのぞき込んだ。「こっちが本物だよ」そう言って、ベルトを巻いてくれた`],
  ch:["マンクットがバックルを二度たたき、耳をすませて、うなずいた。「ちょうど食べ頃です」"],
  s:{kati:"わたし、本物なんですか！…じゃあ、ひびが入らないように気をつけます！",mali:"すっごく近くで見られました～。マリ、笑いすぎてほっぺが痛いです～",rin:"そのルーペ、少しお借りできますか。私の顔に何が見えたのか知りたいです",ploy:"プロイって名前で宝石の町に来たんだから、偽物なんて言われたら家に帰れないところだったよ",fah:"ファーは本物！聞いた？誰かメモしといて！",_:"ありがとうございます。これは売りませんからね"}},
 chumphon:{c:["#e23b4e","#ffffff","#4aa8ff"],
  m:N=>`チュムポーンの皆さん！大きな声で言うよ、最高だ！新チャンピオン、${N}！さあ舳先に登って、ベルトをつかみ取っておくれ！`,m2:N=>`チュムポーンの皆さん！${N}が、また舳先を登りに来たよ！`,
  g:N=>["細長い舟の舳先が、リングの真ん中に斜めに立っている。いちばん先に小さな赤い旗、そこにベルトが結んである","!ランスワンのボートレースは、ここで決まるんだよ！先に着くだけじゃだめ、旗をつかまなきゃ！",`+${N}が舳先をてっぺんまで登る。左へ右へ揺れるたび、観客が息をのむ。そして手が、旗もベルトも一緒につかんだ`],
  ch:["ナーンヌアンが反対側から飛びかかったが、ほんの一瞬遅かった。取れたのは旗の端だけ"],
  s:{kati:"落ちませんでした！枕を抱くより強く舳先にしがみついてました！",mali:"みんな南の言葉です～。マリ、里帰りしたみたい。最高です～",rin:"眺めは良好、重心も安定しています。…すみません、下ろしてもらえますか",ploy:"脚で挟むの。腕で引っぱらないで…先に漕ぎ手のおじさんに聞いておいたんだ",fah:"ここから海が見える！…見えないけど、ファー、すっごく高いところにいる！",_:"取りました！誰か、舳先を押さえてください！"}},
 surat:{c:["#e8f4ff","#9ad4e8","#f7a0b8"],
  m:N=>`スラーターニーのみんな！新チャンピオン、${N}！最高の試合だったよ！ベルトを引っぱってきたからね！`,m2:N=>`スラーターニーのみんな！${N}が、また来たよ！綱の準備はいいかい！`,
  g:N=>["太鼓が鳴り始めた。前列の客が立ち上がって長い綱をつかみ、チャックプラ祭りのように、大きな木の台車をみんなで引いてくる","台車の上には、真珠色に塗られた木の大牡蠣。蓋はぴったり閉じていて、みんなで三度たたいても開かない","!開かないよ！牡蠣にはやさしく頼まなきゃ！",`+${N}がかがんで、そっと丁寧にお願いした。貝がゆっくり開くと、ベルトが真珠のように入っていた`],
  ch:["中から蓋を開けたのはナーンロムだった。目だけのぞかせて「…おめでとうございます」と言い、また蓋を閉めた"],
  s:{kati:"牡蠣と話が通じました！…それとも、かわいそうに思われたのかな",mali:"ここ、マリの地元なんです～。綱を引いてた人、ほとんど知り合いですよ～",rin:"力ではなく、礼儀で開く…メモしておきます。対戦相手には使えないと思いますが",ploy:"県じゅうの人の前で牡蠣のご機嫌を取っちゃったよ…人に話さなくていいからね",fah:"ちゃんとお願いしたらくれるんだ！なんで今まで誰も教えてくれなかったの！",_:"ありがとうございます、牡蠣さん。大事にします"}},
 nakhonsi:{c:["#f3e2b8","#e0703a","#3a2a1a"],
  m:N=>`ナコーンシータンマラートからはっきり言うよ！新チャンピオン、${N}！本物だよ、影絵芝居じゃないよ！`,m2:N=>`ナコーンシータンマラートから、もう一度言うよ！${N}、同じ主役で、新しい演目だよ！`,
  g:N=>["明かりが消え、リングの横で白い幕が光った。銅鑼がひとつ鳴り、影絵の人形が一体ずつ歩いて出てくる",`影のひとつは、髪型が${N}そっくり。もうひとつの影を三秒で倒し、影のベルトを観客に見せびらかした`,`+「影はもうもらったぞ。人間のほうは何を待ってんだ！」と人形がぼやくと、本物のベルトがスクリーンを越えて飛んできた。${N}は空中でぴたりと受け止めた`],
  ch:["@「手が早いじゃねえか！」…本当に褒めてるんです。私が通訳します"],
  s:{kati:"影のほうがわたしよりかっこいいです！一緒に写真を撮ってもいいですか！",mali:"マリの影、ほっぺまで本物そっくりです～。彫った人、上手ですね～",rin:"光と影の仕組みは知っています。…それでも鳥肌が立ちます",ploy:"私の影のほうが、ずっと早く倒してたね。…次は自分の影に負けないよ",fah:"なんでファーの影のほうが先にベルトもらってるの！ずるい！",_:"影に先を越されましたけど、本物のほうが重いです！"}},
 songkhla:{c:["#3fd0c0","#ffffff","#4a8fff"],
  m:N=>`ソンクラーのみんな！新チャンピオン、${N}！サミラの人魚も手を振ってるよ！`,m2:N=>`ソンクラーのみんな！${N}が、また人魚に会いに来たよ！`,
  g:N=>["作りものの岩がリングの真ん中に運び込まれた。青い光が波のように揺れている","!ソンクラーのベルトは、人魚のポーズで受け取るもんだよ！でないと写真がきれいに撮れないからね！",`+${N}は汗だくのまま岩の上に横座りした。髪を三度とかしてもらい、膝にベルトがそっと置かれると、会場じゅうのフラッシュが光った`],
  ch:["@きれいに座れてますよ。…あごをもう少し上げて。そう、それです。私、このポーズ何年もやってるんです"],
  s:{kati:"こんなにきれいに座ったの、初めてです！でも足がしびれました！",mali:"マリ、人魚になっちゃいました～。しっぽもいただけますか～？",rin:"この写真はジムのグループに送らないでください。…私にだけ送ってください",ploy:"左から撮ってね。右は肘をもらったから",fah:"早く！ファー、じっとしてられるのは十秒だけなんだから！",_:"どこから撮ってもきれいですよ。殴られたところ以外は"}}};
/* the one who came along and cheers — a line per region, whoever is on the trip takes turns */
const RC_FAN={
 kati:{north:"「ケン・カナート！」…今朝覚えたばかりなんだけど、合ってる？",isan:"「カック・イーリー！」って十回叫んだら、隣の人が親指を立ててくれたよ！",central:"お菓子の袋、準備してあるよ。車の中でお祝いしよう！",south:"「ローイレーン！」って叫んだら、屋台のおばさんが揚げ魚をくれたよ！"},
 mali:{north:"わーい～。マリ、タオルを振りすぎて、審判に降参だと思われちゃいました～",isan:"マリ、1ラウンドからずっとリングの横で踊ってました～。見えましたか～？",central:"最高です～。今夜はマリがボートヌードルを二杯おごります～",south:"「ローイ・チャンフー」～。この南の言葉は、ジムでマリがいちばん上手なんですよ～"},
 rin:{north:"私の脈拍が百四十まで上がりました。戦ってもいないのに。…おめでとうございます",isan:"歓声が大きすぎて、数字を二つ書き間違えました。…まあ、いいです。おめでとうございます",central:"三ページ分の作戦を用意しましたが、使ったのは一ページだけでした。お見事です",south:"ジムより湿度が高いのに、これまでで一番いい動きでした。おめでとうございます"},
 ploy:{north:"最後のタイミング、きれいだったね。私も借りて使おうかな",isan:"叫んでたわけじゃないよ。…周りに合わせて声を出しただけ",central:"背筋を伸ばして。その写真、長いことジムの壁に飾られるんだから",south:"遠くまで乗ってきた甲斐があったね。おめでとう"},
 fah:{north:"次の一本はファーがもらう！もう予約したからね！",isan:"かっこよすぎ！ファーまでリングに飛び込むところだったよ！",central:"ファーにも巻かせて！車まで歩くだけだから！",south:"勝ったーー！海で遊ぼう！ベルトって防水？"}};
/* Kru Daeng closes with where the camp stands in this region (1–4 belts) */
const RC_MSG={
 north:["北部の最初の一本だ。あと三県取れば、王者のほうから手紙が来る","二本だ。北部はちょうど半分。疲れが抜けるまで休んでから、また出発だ","あと一本で北部の王者に挑める。ワシは今夜から映像を探し始めるぞ","北部のベルトは四本そろった。ジムに帰って、手紙を待て"],
 isan:["イサーンの最初の一本だ。長旅でワシの腰が痛いが、来た甲斐はあった","二本だ。イサーンも半分まで来た。…帰りに辛いソムタムを食うやつは、ワシの隣に座るなよ","イサーンはあと一本。向こうの王者も、うちの名前はもう耳にしてるはずだ","イサーンは四本そろった。じきに挑戦状が来る。まずは帰ってたっぷり寝ろ"],
 central:["中部の最初の一本だ。この辺の客は口が悪いんだが、今夜は全員黙ったな","二本だ。中部も半分まで来た。…車の菓子を全部食ったやつ、手を挙げろ","あと一本で中部の王者に挑める。その日の客は今日の十倍だ。息の仕方を忘れるなよ","中部のベルトは四本そろった。手紙はジムで待て。今度のは、カメラマンも一緒に来そうだな"],
 south:["はるばる南まで来て、最初の一本を持って帰れる。ガソリン代の元は取ったな","南部は二本。これで半分だ。海も見たし、あとは練習だけだな","南部はあと一本だ。向こうの王者もうちの映像を見てるだろう。こっちも見てるがな","南部のベルトは四本そろった。手紙はジムに届く。…郵便屋が先に海で遊ばなければな"]};
const rcBang=t=>/^(ja|zh)$/.test(window.LANG||"")?String(t).replace(/!$/,"！"):t;
function rcSteps(G,h){const d=h.venue,C=RC[d],D=ROAD_DEST[d],f=G.F[h.id];if(!C||!D||!f||!RG[D.r])return null;
  const r=D.r,N=f.name,F=!!RC_F[d],who=F?"地元の女性司会者":"地元の司会者",base=F?"mc_north_f":"mc_"+r,mc=(t,hy)=>({n:"npc",who,img:base+(hy?"_hype":""),t:rcBang(t)}),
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
const rsTxt=k=>k==="nat"?["四地方王者","シリチャイジム"]:["王者撃破",RG0[k].name];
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
  return `<div class="tshelf rs-shelf"><span class="tlbl">王者撃破の印 <b>${rsN(G)}/4</b> <small>四地方王座戦</small></span><div class="rs-row">${["north","isan","nat","central","south"].map(cell).join("")}</div></div>`;}
/* the moment: her picture, an empty place, and the player presses the stamp */
function rsPop(k,next){const G0=G;G0.rgSt=G0.rgSt||{};rsCss();UI.rsNext=next;UI.modal={type:"rgstamp",k,on:0};render();}
function rsPopHTML(m){const k=m.k,nat=k==="nat",cid=nat?null:RS_CID(k),NC=!nat&&G.region.nc&&G.region.nc[k],c=(G.region.champ||{})[k]||{},me=G.F[c.fid],on=m.on;
  const pic=nat?`<div class="rs-four">${RG_ORDER.map(r=>rsHas(G,r)?rsMark(r):`<span class="rs-slot off"><i></i><small>${esc(RG0[r].name)}</small></span>`).join("")}</div>`:`<img class="rs-ch" src="${NC?`${ASSET}logo.webp`:stand(cid,"fight","happy")}" alt="">`;
  return `<div class="rs-pop${on?" on":""}${nat?" nat":""}" style="--bg:url(${ASSET}${BGIMG[nat?"hall":"rg_"+RG_CH[k].ring]});--sc:${RS_C[k][1]}"><div class="rs-pic">${pic}<div class="rs-at">${on?rsMark(k,"big"):'<i class="rs-hole"></i>'}</div></div>
    <h2>${nat?"四地方王者":esc(RG0[k].nick)}</h2><p>${nat?"シリチャイジム、四地方で一番の女子ムエタイジム":`${esc(RG[k].champ)} · ${esc(RG[k].name)}${me?` · ${esc(me.name)} ${c.w||2}-${c.l||0}`:""}`}</p>
    ${nat?"":`<div class="rs-pips">${RG_ORDER.map(r=>`<i class="${rsHas(G,r)&&(r!==k||on)?"on":""}" style="--c:${RS_C[r][1]}"></i>`).join("")}</div>`}
    <div class="mfoot">${on?"<button class=\"btn primary\" data-act=\"rsgo\">次へ ▸</button>":"<button class=\"btn gold big\" data-act=\"rspress\">印を押す</button>"}</div></div>`;}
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
const RC_BACK={baibua:n=>`わたしが自分で、${n}の名前を彫らせてもらいました。一文字だけ手が震えて…でも、その字がいちばん好きなんです`,tabtim:n=>`タプティム、自分の顔が映るまで磨いたよ！負けた人も笑って映ってた、ははは！…ほら受け取って、${n}!`,
 alicia:n=>`今夜は、誰にも笑えって言われてないの。…これは自分で笑ってるのよ。さあ受け取って、${n}`,chaba:n=>`…他のより深く彫った。${n}の名前、消えないように`};
const RC_GIRL={kati:["happy","始めた頃、うちのジムは数えるほどの人と、古いサンドバッグひとつでした…今はリングサイドの人を数えきれません"],mali:["happy","マリ、泣いてませんよ～。…泣いてますけど、甘い涙です～"],
 rin:["happy","ここまで来られる確率は二百分の一だと、計算したことがあります。…誰も信じないでくれて、ありがとうございます"],ploy:["happy","前は、誰かに誇ってもらうために戦ってた。…今夜は自分で誇らしい。変な感じだね、悪くないけど"],fah:["happy","四地方王者はファー！…わかった、ファーとみんな！でも真ん中はファーだからね！"]};
/* the cup in her hands is the one shown above */
function rcCup(r){const S=UI.scene;if(!S||!S.award)return;S.award={...S.award,cup:r,lb:r?honorLabel("rg_"+r):"四地方王者 · シリチャイジム"};if(r)try{AU.sfx("champ");}catch(e){}}
function rcAward(G){const R=G.region,cups=RG_ORDER.filter(r=>(R.cups||[]).includes(r)),miss=RG_ORDER.filter(r=>!cups.includes(r)),all=!miss.length,nm=r=>{const c=R.champ[r],f=c&&G.F[c.fid];return f?f.name:"シリチャイジム";},kati=rgIn(G,"kati");
 /* the stage holds three at most: Fah gets the middle, as she asked */
 const photo=["kati","fah","baibua"].filter(id=>id==="baibua"||rgIn(G,id)).map(id=>({id,l:"fight",f:"happy"})),ours=CANON_IDS.filter(id=>rgIn(G,id)).map(id=>({id,l:"fight",f:"happy"}));
 return [
 {n:"nar",bg:"camp_day",show:[],t:"四地方ムエタイ協会の古いピックアップがジムの前に止まった。あの夜の会場にいたスポーツ協会の代表が、空の木箱をひとつ抱えて降りてくる"},
 {n:"npc",who:"スポーツ協会の代表",t:"あの閉会式は、勝者の名前を誰も発表しないまま終わってしまいました。あれから、よく眠れないんです"},
 {n:"npc",who:"スポーツ協会の代表",t:all?"まず名前を彫るために、四つのトロフィーをお借りします。土曜の夜、ジムの皆さんで、リングの上へ受け取りに来てください":"まず名前を彫るために、トロフィーをお借りします。土曜の夜、ジムの皆さんで、リングの上へ受け取りに来てください"},
 {n:"npc",who:"スポーツ協会の代表",t:"今回はスポンサーなし、ナーカーの看板もなし。あるのはリングとお客さんだけです"},
 {n:"nar",bg:"hall",show:[],t:"土曜の夜、ターペー・スタジアム。満員で階段にまで人が座っている。最前列には、四つの地方の老師匠たちが並んでいた"},
 {n:"npc",who:"司会者",img:"gala_mc_hype",t:"皆さん！四地方王座戦！十六の県、四人の王者、そしてまだこのリングで呼ばれていない、ひとつの名前！"},
 {fx:()=>{const S=UI.scene;if(S){S.awOn=1;S.awT0=Date.now();}try{AU.startMusic("victory");AU.sfx("champ");buzz([40,60,40,60,160]);}catch(e){}[300,900,1500,2300,3300,4600].forEach(ms=>setTimeout(()=>{if(UI.scene===S)AU.sfx("pop");},ms));}},
 {n:"npc",who:"司会者",img:"gala_mc_hype",t:"四地方王者は…シリチャイジム！"},
 {n:"nar",show:ours.slice(0,3),t:"ジムの全員がそろってリングに上がる。一番上のロープが押し下げられ、みんながそれをまたいでいく"},
 {n:"nar",t:"トロフィーを運んできたのは審判ではない。地方王者たちが、自分が失った杯を抱え、一人ずつ自分の手で渡しにリングへ上がってくる"},
 ...cups.flatMap(r=>{const cid=RG_CID0[r];return [{fx:()=>rcCup(r)},{n:cid,f:cid==="chaba"?"flustered":"happy",l:"fight",show:[{id:cid,l:"fight",f:"happy"}],t:rcBang(RC_BACK[cid](nm(r)))}];}),{fx:()=>rcCup(null)},
 ...rgIf(miss.length>0,[{n:"nar",show:miss.slice(0,3).map(r=>({id:RG_CID0[r],l:"fight",f:"happy"})),t:`${(x=>x.charAt(0).toUpperCase()+x.slice(1))(miss.map(r=>RG0[r].name).join(" · "))}の杯は地元に残った。それでも王者はリングに上がって一緒に並び、次は全部そろえに来てね、と言った`}]),
 ...CANON_IDS.filter(id=>rgIn(G,id)&&RC_GIRL[id]).map(id=>({n:id,f:RC_GIRL[id][0],l:"fight",show:[{id,l:"fight",f:"happy"}],t:RC_GIRL[id][1]})),
 {n:"nar",show:[],t:kati?"赤コーナーに空いた椅子がひとつ。カティはそこにチャイじいさんの小さな写真を置き、リング全体が見えるように向きを直した":"赤コーナーに空いた椅子がひとつ。クルー・デーンはそこにチャイじいさんの小さな写真を置き、リング全体が見えるように向きを直した"},
 {n:"npc",who:"司会者",img:"gala_mc",t:"クルー・デーン、ひと言お願いします。…短くてもいいですよ"},
 {n:"coach",t:"…チャイじいさん、席の座り心地はどうだ"},
 {n:"nar",show:photo,t:"カメラマンが皆を手招きする。小さなジムの五人、四つの地方の四人の王者、師匠が一人、椅子がひとつ。一、二、三"},
 {n:"npc",who:"スポーツ協会の代表",t:"最後にもうひとつ。協会の栄誉の盾です。真ん中は空けてあります。印は、マネージャーさんが押してください"}];}
/* back at the camp once the gold stamp is on: the last page of the chapter */
function rcHome(G){const fah=rgIn(G,"fah");return [
 {n:"nar",bg:"camp_night",show:[],t:"その夜遅く、盾はチャイじいさんが自分で書いた古い木の看板の横に掛けられた。看板の字は色あせているが、替えようと言う者は誰もいない"},
 {n:"coach",t:"少し傾いてるぞ"},
 {n:"nar",show:[],t:fah?"ファーがまっすぐに直すと、クルー・デーンがまた少し傾けた。「そのままでいい。古い看板と同じだ」":"誰かがまっすぐに直そうとすると、クルー・デーンが手を振った。「そのままでいい。古い看板と同じだ」"},
 {n:"nar",t:"四地方王座戦 完"},
 {n:"coach",t:"もう寝ろ。明日も朝五時だ"}];}
/* a later edition won with all four cups: one short night, no repeat of the first */
function rcAgain(G,ed){const id=CANON_IDS.filter(x=>rgIn(G,x)&&RC_GIRL[x])[ed%5]||null;return [
 {n:"nar",bg:"hall",show:[],t:`ターペー・スタジアムに、再びすべての明かりがともった。四地方王座戦 第${ed}回の1年が終わった`},
 {n:"npc",who:"司会者",img:"gala_mc_hype",t:"四地方王者は…今回もシリチャイジムです、皆さん！"},
 {n:"npc",who:"スポーツ協会の代表",t:"あの盾には、まだ場所が残っています。最初の時から、こっそり空けておきました"},
 ...(id?[{n:id,f:"happy",l:"fight",t:{kati:"今回はぜんぜん緊張してません！…うそです。手が震えてます",mali:"マリ、今回はハンカチを二枚持ってきました～",rin:"今回は勝つと計算していました…当たって、うれしいです",ploy:"守るほうが、取りにいくより難しいね…でも、こういうのは好きだよ",fah:"ファー、また真ん中に立つって言ったでしょ！"}[id]}]:[]),
 {n:"coach",t:"よし。…明日も朝五時だ"}];}
Object.assign(REGION,{
  /* the week after the Naka night; every scene that comes after it waits */
  awardDue(G){const F=G.region&&G.region.final;return !!(F&&F.won&&!G.region.award&&gameWeek(G)>=(F.wonAbs||0)+1);},
  playAward(G,done){const R=G.region,fin=()=>{try{AU.startMusic("hub");}catch(e){}save();done();};
    playScene(rcAward(G),()=>{R.award=gameWeek(G);save();rsPop("nat",()=>{playScene(rcHome(G),fin,{bg:"camp_night",look:"casual"});});},{bg:"camp_day",look:"fight",award:{kind:"rgnat",lb:"四地方王者 · シリチャイジム"},awLate:true});},
  playAgain(G,done){const R=G.region;R.edAward=rgEd(G);const aw={kind:"rgnat",lb:"四地方王者 · シリチャイジム"};try{AU.startMusic("victory");AU.sfx("champ");}catch(e){}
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
const SK4_SCH={north:{v:"ターサオより速く",c:"#7fd6ff",belt:"北部ベルト",cup:"北部トロフィー",w1:"先に北部のベルトが1本必要",w2:"3段階目には北部のトロフィーが必要"},
  isan:{v:"コラートの重い拳",c:"#ff9a5a",belt:"イサーンベルト",cup:"イサーントロフィー",w1:"先にイサーンのベルトが1本必要",w2:"3段階目にはイサーンのトロフィーが必要"},
  central:{v:"賢きロッブリー",c:"#ffd65a",belt:"中部ベルト",cup:"中部トロフィー",w1:"先に中部のベルトが1本必要",w2:"3段階目には中部のトロフィーが必要"},
  south:{v:"チャイヤーの美しい型",c:"#6fe3a0",belt:"南部ベルト",cup:"南部トロフィー",w1:"先に南部のベルトが1本必要",w2:"3段階目には南部のトロフィーが必要"}};
const SK4_FXN={hit:{punch:"百発百中",kick:"キック精度",knee:"ヒザ精度",elbow:"ヒジ精度"},dmg:{punch:"パンチ威力",kick:"キック威力",knee:"ヒザ威力",elbow:"ヒジ威力"},pts:{punch:"パンチの採点",kick:"キックの採点"},clDef:"接近戦の守り",
  evade:"回避",ctr:"カウンター",ctrDmg:"カウンターのパンチ威力",prep:"基本精度",corner:"インターバル指示",clutch:"体力が低いと精度アップ"};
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
 kati:[[["north","ターサオ里帰りの脛","kick",["kick","speed"],1,"カティがずっと蹴ってきたキックは、ここから始まった"],["central","ロッブリー流・考えてから蹴る","prep",["iq"],0,"一つ息をして、それから蹴る"]],
  [["isan","コラート借り力の拳","punch",["punch","power"],0,"腕ではなく、腰で打つ"],["south","チャイヤーの門開け肘","elbow",["elbow","speed"],0,"門の閉め方は覚えた。次は開け方だ","x"]],
  [["south","チャイヤー流・門を閉ざす","def",["guard","counter"],0,"守る、払う、閉じる、開く。チャイヤーの先生に覚えさせられた四つの言葉"],["isan","コラートの大黒柱","tough",["dur","guard"],0,"何発もらっても、同じ場所に立っている","x"]]],
 mali:[[["south","チャイヤー里帰りのヒジ","elbow",["elbow","foot"],1,"マリがずっと磨いてきたヒジが、やっと家に帰ってきた"],["isan","コラートの重いヒザ","knee",["knee","power"],0,"米袋を放るように、ヒザを放つ"]],
  [["north","ターサオ速蹴り","kick",["kick","speed"],0,"相手がまばたきする前に、足はもう床に戻っている"],["central","ロッブリー流・足読み","prep",["foot","iq"],0,"まず相手の足を見て、それから行く方向を決める","x"]],
  [["central","ロッブリーのだまし笑い","ctr",["comp"],0,"左に笑って、右から返す"],["south","チャイヤーの花びら払い","def",["guard","foot"],0,"ジャスミンを傷めず摘むように、そっと払う","x"]]],
 rin:[[["isan","コラートの重り拳","punch",["punch","counter"],0,"届く前に、体重を拳に移しておく"],["south","チャイヤー師範の型ノート","def",["counter","guard"],0,"受けをすべて書き留め、相手が見たことのない型を使う"]],
  [["central","ロッブリー里帰りの教本","corner",["iq"],1,"リンがぼろぼろになるまで読んだ本は、この町で書かれた"],["north","ターサオのデータ収集蹴り","kick",["kick","iq"],0,"一蹴りで、データが三行","x"]],
  [["north","ターサオ拍数の蹴り","kick",["kick","foot"],0,"三拍ごとに一回。多くも少なくもなく"],["south","チャイヤー流・半歩下がり","def",["foot","guard"],0,"ちょうど半歩。余裕はいらない","x"]]],
 ploy:[[["isan","コラート里帰りの拳","punch",["punch","power"],1,"プロイがずっと振ってきたパンチは、この町で生まれた"],["central","ロッブリーの見切り","ctr",["iq"],0,"相手が考え終わるのを待って、返す"]],
  [["north","ターサオの速い脛","kick",["kick","speed"],0,"脚はもともと重い。あとは速くするだけ"],["isan","コラートの杭打ち蹴り","kick",["kick","power"],0,"体重を全部乗せる。一発でわからせる","x"]],
  [["south","チャイヤーの壁","def",["guard","counter"],0,"手のひら一つ分低く立てば、二倍堅い"],["isan","コラート流・一歩も退かず","tough",["dur","guard"],0,"後ろに下がる場所がない。だから下がらない","y"]]],
 fah:[[["south","チャイヤーの見せヒジ","elbow",["elbow","foot"],0,"一番後ろの席まで響くヒジ"],["north","ターサオ音より速い肘","elbow",["elbow","speed"],0,"観客はまず肘を見て、後から音を聞く","x"]],
  [["isan","コラートの大振り","punch",["punch","power"],0,"先に振る、考えるのはあと"],["north","ターサオの風ステップ","kick",["kick","foot"],0,"足音は消えて、風の音だけ"]],
  [["central","ロッブリー流の挑発","ctr",["comp"],0,"顔を出して誘って、もうそこにはいない"],["south","チャイヤーの回避と一礼","def",["foot","counter"],0,"かわしたら、観客に一礼","x"]]],
 prod_B:[[["north","写し・ターサオの脛","kick",["kick","foot"],0,"三回見れば、持ち主と同じように蹴れる"],["south","写し・チャイヤーのヒジ","elbow",["elbow","foot"],0,"先生のヒジを、バイヨックの間合いで"]],
  [["isan","写し・コラートの拳","punch",["punch","power"],0,"重さを覚えれば、拳も覚えられる"],["north","ターサオのリズム写し","punch",["punch","speed"],0,"技だけでなく、呼吸の間まで覚えてきた","x"]],
  [["central","ロッブリーの一手も忘れない","ctr",["comp"],0,"相手が外した間合いさえ、忘れない"],["south","チャイヤー師範の静けさ","def",["guard","iq"],0,"動く価値が出るまで動かない","x"]]],
 pailin:[[["isan","コラートの衝撃力","punch",["punch","power"],0,"力は質量かける加速度。あとは当てるだけ"],["central","ロッブリーの交点","ctr",["counter","iq"],0,"相手の拳の線と自分の線は、ちょうどここで交わる","x"]],
  [["north","ターサオ計測キック","kick",["kick","speed"],0,"画面の数字が動かなくなるまで蹴る"],["central","ロッブリーのグラフ","corner",["iq"],0,"これまでの三ラウンドから、次のラウンドへ線を引く"]],
  [["south","チャイヤーの防御角","def",["guard","counter"],0,"ガードを四十五度傾ければ、パンチは勝手に滑っていく"],["isan","コラートの重心","tough",["dur","guard"],0,"重心を少し下げるだけで、ずっと倒れにくくなる","x"]]],
 baibua:[[["north","ターサオの寒風蹴り","kick",["kick","speed"],0,"風のように軽く、骨まで冷える蹴り","x"],["central","ロッブリー流・心を込めて蹴る","prep",["iq","kick"],0,"心の中で一度手を合わせ、それから蹴る","x"]],
  [["north","ターサオ里帰りのヒジ","elbow",["elbow","power"],1,"心が一番静かなとき、ヒジは一番鋭い"],["isan","コラートのフルスイング","punch",["punch","power"],0,"先に謝らず、腕いっぱいに振る"]],
  [["central","ロッブリーのリングの音を聴く","ctr",["iq"],0,"床の音を聴けば、相手が次にどこへ踏むかわかる"],["south","チャイヤーのやわらかい受け","def",["guard","counter"],0,"力をそっと受けて、そっと返す"]]],
 tabtim:[[["isan","コラートの笑い拳","punch",["punch","power"],0,"思いきり笑い、声が切れた瞬間に打つ","x"],["central","ロッブリーの早算","prep",["iq"],0,"足が床につく前に、頭の中で計算を終える"]],
  [["isan","ピマーイ里帰りの脛","kick",["kick","power"],1,"ピマーイの土の庭で育った脛"],["north","ターサオのごきげん脛蹴り","kick",["kick","speed"],0,"笑いながら蹴るから、相手はリズムをつかめない"]],
  [["south","チャイヤー流・受けて笑う","def",["guard","counter"],0,"打たれても笑っていれば、先に心が折れるのは相手"],["isan","ピマーイ遺跡の堅さ","tough",["dur","guard"],0,"遺跡は千年立っている。タプティムは5ラウンドでいい","y"]]],
 alicia:[[["isan","コラートの重いフック","punch",["punch","counter"],0,"フック一発で、観客が席を立つ"],["south","チャイヤー師範のポーズ","def",["counter","guard"],0,"表紙を飾れるほど美しく、パンチを止めるほど堅い構え"]],
  [["central","お姫様、ロッブリーへ帰る","ctr",["iq"],1,"カメラが一台もなかった頃から習ってきたメーマイ"],["north","ターサオのカメラ前ジャブ","punch",["punch","speed"],0,"フラッシュが消える前にジャブ","x"]],
  [["north","ターサオの速いステップ","kick",["kick","foot"],0,"足が速くなって、カメラが追いつかない"],["south","チャイヤーの間合い","def",["foot","guard"],0,"写真に入る近さ、拳の届かない遠さ","x"]]],
 chaba:[[["south","チャイヤーの海辺のヒジ","elbow",["elbow","foot"],1,"毎朝、波の音と一緒に磨いたヒジ"],["isan","コラートの釘打ち拳","punch",["punch","power"],0,"沈むまで、同じ場所を打つ"]],
  [["north","ターサオの無音の脛","kick",["kick","speed"],0,"当たるまで、音はしない"],["south","チャイヤーの砂歩き","def",["foot","speed"],0,"砂に足跡を残さず歩けば、相手も見つけられない","x"]],
  [["central","ロッブリーのまなざし","prep",["comp"],0,"じっと見ていると、先に目をそらすのは相手"],["isan","コラートの防波堤","tough",["guard","dur"],0,"よい堤は高くなくていい。壊れなければいい","x"]]]};
/* the open lines: the same two for everybody */
const SK4_SH=[[["isan","コラート流・体重落とし",r=>({dmg:{punch:.13*r,knee:.1*r}}),["power","punch"],"一発に全身を落とし込む"],["north","ターサオ流・速攻速退",r=>({dmg:{kick:.12*r},hit:{kick:.02*r,punch:.02*r}}),["speed","power"],"重いだけでは足りない。離れるのも間に合うこと"]],
 [["central","ロッブリー流・点の数え方",r=>({prep:.006*r,corner:.06*r}),["iq"],"何点リードか、掲示を見ずにわかること"],["north","ターサオの半拍",r=>({pts:{kick:.1*r,punch:.1*r},hit:{kick:.015*r}}),["speed","kick"],"半拍早く入れば、審判に一発ごとに見える"]],
 [["south","守る・払う・閉じる・開く",r=>({evade:.015*r,ctr:.02*r,ctrDmg:.05*r}),["guard","counter"],"短い四つの言葉が、5ラウンドずっと効く"],["isan","コラート牛の粘り",r=>({clDef:.7*r,clutch:.035*r}),["dur"],"一歩ずつ。だが誰にも止められない"]]];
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
const FIN_TX={blow:{punch:"全力のパンチ一発、必ず当たる",kick:"全力のキック一発、必ず当たる",elbow:"全力のヒジ一発、必ず当たる"},
  storm:{punch:"パンチ三連発、すべて当たる",kick:"キック三連発、すべて当たる",elbow:"ヒジ三連発、すべて当たる"},
  drain:{kick:"必ず当たるキック一発、相手は息切れ",knee:"必ず当たるヒザ一発、相手は息切れ"},wild:{punch:"必ず当たるパンチ一発。威力は運しだい"},
  read:"次の四回のやりとりで、よくよけて強くカウンターする",stand:"体力が10戻り、このラウンドの間は倒れない",rage:"闘魂モード。攻撃が鋭くなり、スタミナも戻る",
  mirror:"相手が一番得意な武器で、必ず当たる一発を返す",double:"パンチ一発、キック一発、どちらも必ず当たる",breath:"スタミナが半分以上戻り、五回のやりとりの間よけやすくなる"};
const finText=X=>{const t=FIN_TX[X.k];return typeof t==="string"?t:t[X.w];};
const finWins=(G,id,from)=>{const S=new Set();for(const c of G.cal||[])if(c.a===id&&c.res==="W"&&(c.absWeek||0)>=from)S.add(c.absWeek+"|"+c.b);return S.size;};
const finRg=(G,id,ok)=>(G.cal||[]).filter(c=>c.a===id&&c.res==="W"&&c.tier==="region"&&(!ok||ok(c)));
const finAt=p=>c=>String(c.b).indexOf("rg_"+p+"_")===0;
const finCh10=(G,id)=>finWins(G,id,G.region.startAbs||0)>=10;
const finHome=(p,ch)=>(G,id)=>finRg(G,id,c=>finAt(p)(c)||c.b===ch).length>0||finCh10(G,id);
const finOurs=(G,id)=>{const f=G.F[id];return finWins(G,id,(f&&f.joinAbs)||0)>=5;};
const FIN_HOW10="またはこの章で10勝";
/* n name · k kind · w weapon · ok(G,id) unlocked · how what to do (second) · hint (third, name hidden) · say her line the day it comes */
const FINM={
 kati:[{n:"シリチャイの魂のバックヒジ",k:"blow",w:"elbow",say:"このヒジ、毎朝練習してるんです。一試合に一発だけ取っておくから、外せません！"},
  {n:"メーク師のターサオ脛蹴り",k:"storm",w:"kick",ok:finHome("uttaradit","baibua"),how:"ターサオ流のふるさと、ウッタラディットで勝つ",say:"メーク師のキックは速すぎて、誰も構えが間に合わなかったそうです。わたしも蹴って、蹴って、蹴りまくります！"},
  {n:"楽しいから戦う",k:"stand",w:"elbow",ok:G=>!!(G.seen&&G.seen.kati_grown),hint:"カティは一日も練習を休まない。何かを怖がっているみたいに",say:"前は怖いから戦ってました。今はどんなに打たれても、なぜか笑っちゃうんです…変ですか？"}],
 mali:[{n:"ジャスミンの開花キック",k:"blow",w:"kick",say:"このお花、一試合に一回しか咲かないんです～ 咲いたら相手はばたん、です"},
  {n:"ガルーダ、ナーガを捕らえる",k:"storm",w:"elbow",ok:finHome("surat","chaba"),how:"チャイヤー流のふるさと、スラーターニーで勝つ",say:"チャイヤーの先生が、まずしっかり捕まえてからヒジだって～ 一発じゃ足りないから、連打です！"},
  {n:"一息だけ",k:"breath",w:"elbow",ok:G=>!!(G.seen&&G.seen.mali_grown),hint:"マリは毎日笑っている。でも疲れたとは誰にも言わない",say:"疲れたって言えるようになったら、マリ、元気になるのがすっごく早くなったんです～ 一息だけ、くださいね"}],
 rin:[{n:"勝利の方程式",k:"read",w:"knee",say:"これから四拍、相手が何を出すか、もうわかっています"},
  {n:"オンコットの剣舞",k:"blow",w:"punch",ok:finHome("lopburi","alicia"),how:"リンの流派のふるさと、ロッブリーで勝つ",say:"ロッブリーの猿の兵士の技です。回転の角度は計算済み。あとは力だけ"},
  {n:"計算していない一発",k:"wild",w:"punch",ok:G=>!!(G.seen&&G.seen.rin_grown),hint:"リンは、測らずに何かをしたことがまだない",say:"量ってません、測ってません。軽いかもしれないし、KOかもしれない…わからないのが、好きになってきました"}],
 ploy:[{n:"虎の壁",k:"stand",w:"punch",say:"ずっと壁をやってきたの。一ラウンドくらい、楽勝"},
  {n:"ハヌマーンの関所破り",k:"blow",w:"punch",ok:finHome("buriram","tabtim"),how:"ピマーイでタプティムに勝つ、またはブリーラムで勝つ",say:"コラートの拳に数はいらない。一発で関所を破る"},
  {n:"誰も背負わない拳",k:"storm",w:"punch",ok:G=>!!(G.seen&&G.seen.ploy_grown),hint:"プロイはまだ、何もかも一人で背負っている",say:"前は、どのパンチにもジム全部を背負ってた…下ろしてみたら、手がびっくりするほど軽い"}],
 fah:[{n:"雷鳴の空の嵐",k:"storm",w:"punch",say:"嵐が来たよ！ まばたき禁止！ ファー、止まらないからね！"},
  {n:"獅子、谷を越える",k:"drain",w:"kick",ok:(G,id)=>finRg(G,id,c=>/KO/.test(c.type||"")).length>=2||finCh10(G,id),how:"四地方王座戦でKO勝ち2回",say:"軸足に一発で、相手はカニ歩き！ かっこいいでしょ！"},
  {n:"目をつぶらない虎",k:"rage",w:"punch",ok:G=>!!(G.seen&&G.seen.fah_grown),hint:"雷の鳴る夜、ファーは妙に静かになる",say:"ファー、前は雷が怖かったの…今は音が大きいほど、目がぱっちり開くんだから！ 覚えときなさい！"}],
 prod_B:[{n:"白蓮月のキック",k:"blow",w:"kick",say:"キックは一回。一まで数えれば足りる"},
  {n:"技を持ち主に返す",k:"mirror",w:"elbow",ok:(G,id)=>new Set(finRg(G,id).map(c=>{const p=String(c.b).split("_")[1];return RG_ORDER.find(r=>RG[r].provs?RG[r].provs.includes(p):(((G.region.belts||{})[r]||{})[p]))||c.b;})).size>=2||finCh10(G,id),how:"四地方王座戦で、二つの地方で勝つ",say:"あなたの技、丸一ラウンド見た…返すね"},
  {n:"バイヨックのヒジ",k:"blow",w:"elbow",ok:G=>!!(G.flags&&(G.flags.ybSeen||G.flags.ybWater)),hint:"みんな、バイヨックの戦い方は誰かに似ていると言う",say:"この技は誰の真似でもない。誰に似てるかなんて、聞かないで"}],
 pailin:[{n:"ベクターカウンター",k:"read",w:"punch",say:"四拍です。相手がどの方向から打ってきても、線はもう引いてあります"},
  {n:"最短の直線",k:"blow",w:"punch",ok:finOurs,how:"シリチャイジムの選手として5勝する",say:"拳とあごの最短距離は直線です。これはコンピューターがなくてもわかります"},
  {n:"考えない半秒",k:"storm",w:"punch",ok:G=>!!(G.flags&&G.flags.plJust),hint:"パイリンには、誰にも話していないバス停の出来事がある",say:"今回はグラフなしです。あの夜、バス停でしたのと同じことをします"}],
 baibua:[{n:"蓮咲きのバックヒジ",k:"blow",w:"elbow",say:"蓮はゆっくり咲きます。でも咲くときは、誰もよけられません"},
  {n:"ラーンナーの武の舞",k:"read",w:"elbow",ok:finOurs,how:"シリチャイジムの選手として5勝する",say:"父は、拳より先に武の舞を教えてくれました。舞って、よけて、それからヒジ…ごめんなさい"},
  {n:"もう謝りません",k:"storm",w:"elbow",ok:G=>!!(G.flags&&G.flags.bbFree),hint:"バイブアは誰にでも謝る。サンドバッグにまで",say:"この一発は謝りません。私、何も悪いことしてませんから"}],
 tabtim:[{n:"紅玉の跳び蹴り",k:"blow",w:"kick",say:"ロケットより高く跳ぶよ！ 一発で終わり！"},
  {n:"大ロケットのヒザ",k:"drain",w:"knee",ok:finOurs,how:"シリチャイジムの選手として5勝する",say:"このヒザがおなかに入ったら、息できないよ、あはは"},
  {n:"全国クラスの茶トラ猫",k:"stand",w:"kick",ok:G=>!!(G.flags&&G.flags.ttGoal),hint:"タプティムが一番大きく笑うのは、おかしくもない日",say:"九位だから何？ 全国まではまだ遠いんだよ。この茶トラ猫、倒れてるひまなんてないからね！"}],
 alicia:[{n:"お姫様アッパーカット",k:"blow",w:"punch",say:"One shot です。カメラの準備ができていなくても、打ちます"},
  {n:"最終ラウンドのアンコール",k:"stand",w:"punch",ok:finOurs,how:"シリチャイジムの選手として5勝する",say:"お客さんがまだ帰ってないのに、倒れるわけにはいきません。Encore!"},
  {n:"選びません",k:"double",w:"punch",ok:G=>!!(G.flags&&G.flags.alBoth),hint:"アリシアは「どちらか選んで」と六十一回言われてきた",say:"パンチかキックか、ですか…I love both. 両方どうぞ"}],
 chaba:[{n:"波を鎮める嵐のパンチ",k:"blow",w:"punch",say:"…一発。十分"},
  {n:"七つ目の波",k:"storm",w:"elbow",ok:finOurs,how:"シリチャイジムの選手として5勝する",say:"…船乗りは知ってる。七つ目が一番強い"},
  {n:"五秒のハグ",k:"drain",w:"knee",ok:G=>!!(G.flags&&G.flags.cbFriend),hint:"金曜の夜、チャバーはみんなのために門の前で待っている",say:"…三秒じゃ足りない。五秒"}]};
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
  const w=X.k==="mirror"?oppTop(o.f):X.w;ev(`${s.name}が必殺技を放つ「${X.n}"!!`,"big","fin",{skn:X.n,w,fk:X.k,npc:s.f.camp!=="player"});
  const hit=(w,q,soft)=>{if(F.over)return;const dm=finDmg(s,o,w,q)*pw;o.hp-=dm;o.sta=clamp(o.sta-dm*STA.hit,0,100);s.landed++;s.thrown++;s.rlanded++;s.rthrown++;s.wl[w]++;s.rw[w]++;s.dmgDealt+=dm;s.rdmg+=dm;s.pts+=3*q;s.rpts+=3*q;
    if(o.hp<=0&&o.standR===F.round)o.hp=1;
    ev(soft?`${soft===1?"一発目！ ":"二発目！ "}${s.name}はまだ止まらない！`:`クリーンヒット！ ${o.name}が大きくよろめく！`,"big","hit",{w,crit:!soft,fin:soft?2:1,skn:X.n,fk:X.k});
    if(o.hp<=0){F.over=true;F.result={win:sd,type:"KO",round:F.round,fin:X.n};ev(`${o.name} は倒れて立てない！ レフェリーが手を振って試合を止めた`,"big","ko",{fin:2});}
    else if(!soft&&o.hp<38&&o.standR!==F.round&&F.rng()<.5){o.kd++;s.pts+=3;s.rpts+=3;if(o.kd>=3){F.over=true;F.result={win:sd,type:"TKO（3ノックダウン）",round:F.round,fin:X.n};}else o.hp+=8;ev(`${o.name} がダウン！ レフェリーがカウント開始… 立ち上がった`,"big","kd",{fin:2});}};
  const k=X.k,V=FIN_N,burst=(b)=>{s.finB=b;s.burst=b;};
  if(k==="blow"||k==="mirror")hit(w,V.blow);
  else if(k==="double"){hit("punch",V.double);hit("kick",V.double);}
  else if(k==="wild")hit(w,V.wild[0]+F.rng()*V.wild[1]);
  else if(k==="drain"){hit(w,V.drain[0]);if(!F.over){staAddPts(o,-V.drain[1]*pw);ev(`${o.name}が息を切らした！ スタミナが一気に落ちる`,"warn","wake",{fin:2});}}
  else if(k==="storm"){for(let i=1;i<=V.storm[0];i++)hit(w,V.storm[1],i<V.storm[0]?i:0);}
  else if(k==="read"){burst({k:"def",left:V.read[0],pw:V.read[1]*pw});ev(`${s.name}が完全に見切った！ ${o.name}の攻撃は何も当たらない`,"big","wake",{fin:1,fk:k,skn:X.n});}
  else if(k==="stand"){s.hp=Math.min(Math.max(100,s.hp0||100),s.hp+V.stand[0]*pw);s.standR=F.round;burst({k:"def",left:V.stand[1],pw:V.stand[2]*pw,r:F.round});ev(`${s.name}がどっしり構えた！ このラウンド、誰にも倒せない`,"big","wake",{fin:1,fk:k,skn:X.n});}
  else if(k==="rage"){s.sta=clamp(s.sta+V.rage[1],0,100);s.rageUsed=true;s.rage=V.rage[0];ev(`${s.name} の目つきが変わった！ 闘魂モード！`,"big","rage",{fin:1,fk:k,skn:X.n});}
  else if(k==="breath"){s.sta=clamp(s.sta+V.breath[3],0,100);burst({k:"def",left:V.breath[0],pw:V.breath[1]*pw});s.hp=Math.min(Math.max(100,s.hp0||100),s.hp+V.breath[2]);ev(`${s.name}が大きく息を吸った。力が戻ってきた！`,"big","wake",{fin:1,fk:k,skn:X.n});}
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
    const q=i>=0?log[i]:null;if(q)Object.assign(q,{ev:"wake",s:s===F.A?"A":"B",an:s.name,t:`${s.name}は倒れない！ まだ立っている！`,ha:F.A.hp,hb:F.B.hp});}
  return pre.length?pre.concat(log):log;};}

/* ---------- the button and the cut-in ---------- */
const FIN_PX=typeof pxIcon==="function"?pxIcon(["....kk....","...kyyk...","...kyyk...","kkkkyykkkk","kyyyywyyyk",".kyywwyyk.","..kyyyyk..",".kyykkyyk.","kyyk..kyyk","kkk....kkk"],{k:"#5a2306",y:"#ffc93a",w:"#fff6c8"}):"";
/* the other side's gauge: a small star by her name that fills from below and blinks when she is ready */
function finFoeMark(){const U=UI.fight,F=U&&U.F;if(!F||!F.B.fin||F.B.finUsed||U.tape||U.brawl||U.stage!=="playing")return "";const g=Math.min(100,Math.floor(F.B.fg||0));return `<i class="fgb${g>=100?" full":""}" style="--fg:${Math.floor(g/10)*10}%" role="img" aria-label="相手の必殺技ゲージ ${g}%"></i>`;}
function finBtn(){const U=UI.fight,F=U&&U.F;if(!F||!F.A.fin||U.tape||U.brawl||(U.b&&U.b.watch))return "";const X=F.A.fin,used=F.A.finUsed,g=Math.min(100,Math.floor(F.A.fg||0)),lock=!used&&g<100;if(g>=100&&!used&&F.A.fgT===1){F.A.fgT=2;try{AU.sfx("skillup");}catch(e){}}
  return `<button class="finbtn${used?" used":lock?" wait":" rdy"}" data-act="ffin" style="--fg:${used?0:Math.floor(g/5)*5}%" ${used||lock||F.over?"disabled":""}>${finArt(F.A.f.id,+String(X.id).slice(-1)-1)}<b>${esc(X.n)}</b><small>${used?"使用済み":lock?`ゲージ ${g}%`:"発動できる！"}</small></button>`;}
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
function finCutHTML(C){const f=G.F[C.id]||{},col=f.color||"#d23246";return (()=>{const lb="必殺技";return `<div class="fincut ${C.side}" aria-live="assertive" style="--c:${col};--d:-${Math.max(0,Math.round(performance.now()-(C.t||0)))}ms;--t:${Math.round(C.ms||1500)}ms"><div class="fc-band"><i></i><div class="fc-face">${finPic(C.id)}</div></div><div class="fc-tx"><small>${lb}</small><b>${esc(C.skill)}</b><span>${esc(C.name)}</span></div></div>`;})();}
/* the result card names it when a finisher ended the bout, or when ours was never pressed */
if(typeof fightInsight==="function"){const o=fightInsight;window.fightInsight=fightInsight=function(F,U){const h=o.apply(this,arguments),r=F&&F.result;if(!r||!r.fin||r.win!=="A")return h;
  const first=String(h).split("</li>")[0];const t=`必殺技で決めた：${esc(r.fin)}`;return `<li class="pos">▲ ${t}</li>${first?first+"</li>":""}`;};}
if(typeof lossWhy==="function"){const o=lossWhy;window.lossWhy=lossWhy=function(F){const L=o.apply(this,arguments);try{const r=F.result;if(!F.A.fin)return L;
  if(r&&r.fin&&r.win==="B"){const t=`必殺技に敗れた：${r.fin}`;L.unshift([t,"","こちらの体力が減ると出してくる。その前に守りを指示しておこう",t]);}
  if(!F.A.finUsed&&(F.A.fg||0)>=100)L.splice(Math.min(1,L.length),0,["こちらの必殺技を使わなかった","","ゲージが満タンになったら、スキルの下の金色ボタンを押そう。相手の体力が少ないときが一番効く","必殺技を押していない"]);
  return L.slice(0,3);}catch(e){return L;}};}
/* the older drawn moves that go off by themselves keep a smaller word while real finishers are in the bout */
const finWord=()=>{const F=typeof UI!=="undefined"&&UI.fight&&UI.fight.F;return F&&(F.A.fin||F.B.fin)?1:0;};

/* ---------- the skill tab ---------- */
/* v1.91.566: in the new skill page (sktree.js) — each finisher has its own picture like every other move, a raised key carries it, the first one also shows what it gives in every bout */
const FIN_ART={kati:["eback.star","mid.echo","heart.fire"],mali:["high.petal","edown.wind","lungs.wind"],rin:["eye.target","hook.ring","over.spark"],ploy:["body.shield","upper.crack","two.sun"],fah:["two.bolt","lowk.dust","eye.fire"],prod_B:["high.moon","cross.echo","elbow.star"],pailin:["lean.lines","jab.lines","two.star"],baibua:["eback.petal","stance.wind","etwo.beat"],tabtim:["jump.fire","knee.fire","heart.sun"],alicia:["upper.star","stance.sun","two.petal"],chaba:["hook.wave","elbow.wave","clinch.mood"]};
const finArt=(id,i)=>{const f=G.F[id]||{},a=(FIN_ART[id]||[])[i];return a&&typeof skaSVG==="function"?skaSVG(...a.split("."),f.color||"#e23b4e",{hair:SKA_HAIR[id]}):FIN_PX;};
function finCard(f,mine){if(!sk4Run(G)||!FINM[f.id]||f.camp!=="player")return "";finTrial(G);const cur=finCarried(G,f),sg=SIGNATURE[f.id],own=sg&&hasSignature(f),same=sg&&sg.name===FINM[f.id][0].n,L=FINM[f.id],at=finPvAt(f),P=L[at],has=X=>!!(G.fins||{})[X.id];
  const row=X=>{const on=has(X),c=cur&&cur.id===X.id,ps=on&&X.i===0&&same?`<small class="${own?"ev":"ev no"}">${esc(sg.desc)}</small>`:"",how=on?finText(X):X.i===0?`親密度 ♥ Lv.7 · 今は Lv.${heartLv(f).lv}`:X.i===1?(X.ok===finOurs?X.how:`${X.how} · ${FIN_HOW10}`):X.hint;
    return `<div class="q-fn${c?" on":""}${on?"":" lock"}${at===X.i?" pv":""}"><button class="q-fnb" data-act="finpv" data-id="${f.id}" data-v="${X.i}" aria-pressed="${at===X.i}"><i class="q-ic">${finArt(f.id,X.i)}</i><span><b>${!on&&X.i===2?"???":esc(X.n)}${mine&&c?" <em>装備中</em>":""}</b><small>${esc(how)}</small>${ps}</span></button>${mine&&on&&!c?`<button class="q-eqb" data-act="finput" data-id="${f.id}" data-v="${X.id}">持つ</button>`:""}</div>`;};
  const use="四地方の戦いで使用。1つ装備し、ゲージが満タンになれば一試合に一度使える";
  finPvGo(f,P);
  return `<div class="q-fns"><p class="meta">${use}</p>${L.map(row).join("")}</div><div class="finpv${has(P)?"":P.i===2?" dark":" dim"}"><canvas width="960" height="540" role="img" aria-label="技のプレビュー"></canvas><b>${!has(P)&&P.i===2?"???":esc(P.n)}</b></div>`;}
/* (Man, 28 Dec: "a small screen underneath that shows the move while you choose") the ring itself, small: she does the move on a sparring partner, again and again, without sound.
   It uses the one ring engine, so it stops the moment the sheet closes or a bout opens. A move not found yet is only a dark shape */
const FPV={f:null,X:null,run:0,t:0,n:0,cv:null};
const finPvAt=f=>{const q=UI.finPv;if(q&&q.id===f.id)return q.i;const c=finCarried(G,f);return c?FINM[f.id].findIndex(X=>X.id===c.id):0;};
let FPV_FOE=null;
const finFoeDoll=()=>FPV_FOE||(FPV_FOE=(()=>{const a={};for(const [k] of ATTRS)a[k]=10;return baseFighter("pv_dummy",{name:"スパー相手",full:"スパー相手",div:"X",camp:"quest",color:"#7a86a8",potential:12,a});})());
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
  const out=[{n:"nar",show:[{id,l:"fight"}],t:`${f.name}が新しい必殺技を覚えた：${X.n} · ${finText(X)}`},{n:id,f:X.i===2?"happy":"angry",l:"fight",t:X.say}];
  if(had)out.push({n:"nar",t:"次の試合、どの技をリングに持っていく？",choice:[{t:`新しい技を持つ：${X.n}`,fx:G2=>{G2.F[id].fin=X.id;},then:[]},{t:`今のまま：${had.n}`,fx:G2=>{G2.F[id].fin=had.id;},then:[]}]});
  else out.push({n:"nar",t:`この技を持たせました · 選手画面のスキルタブで変えられます`});
  return out;}
const SK4_SAY={north:"このベルトには、ターサオの速さがついてきたな",isan:"このベルトには、コラートの拳の重さがついてきたな",central:"このベルトには、ロッブリーの賢さがついてきたな",south:"このベルトには、チャイヤーの美しい型がついてきたな"};
function sk4Scene(G,r){const n=RG_ORDER.filter(x=>(G.seen||{})["sk4_"+x]).length,all=RG_ORDER.every(x=>sk4Got(G,x)>0);
  return [...(n<=1?[{n:"coach",t:"昔から拳士が唱えてきた句がある。「コラートの重い拳、賢きロッブリー、チャイヤーの美しい型、ターサオより速く」。四つの地方を回れば、四句ぜんぶ自分のものだ"}]:[]),
   {n:"coach",t:SK4_SAY[r]},{n:"nar",t:"ジムの全員がこの地方の技を覚えられる · スキルタブの流派と自由育成の下に続いている"},
   ...(all?[{n:"coach",t:"四句ぜんぶそろったな。…五句目は、ワシらが作る番だ"}]:[])];}
if(typeof EVENTS!=="undefined"&&!EVENTS.some(e=>e.id==="fin_new")){EVENTS.push(
  {id:"fin_intro",pri:6,look:"fight",bg:"gym",when:G=>sk4Run(G)&&!!G.region.galaDone,steps:[{fx:G=>finFirsts(G)},{n:"coach",t:"四地方王座戦の相手は、どいつも一段上だ。うちの選手にも、自分だけの必殺技が要るころだな"},
    {n:"coach",t:"当てるほど、かわすほどゲージがたまる。満タンになればすぐ押せる。一試合に一度きり、タイミングを選べ"},
    {n:"coach",t:"それと、気をつけろ。各地方の王者も、自分の技を持っとるぞ"},
    {n:"nar",t:"それぞれの必殺技と新しい技の覚え方は、選手画面のスキルタブで見られます"}]},
  {id:"fin_new",rep:1,pri:5,look:"fight",bg:"gym",when:G=>sk4Run(G)&&!!(G.seen&&G.seen.fin_intro)&&G.finW!==gameWeek(G)&&!!finNext(G),steps:[{inject:G=>finScene(G)}]});
  for(const r of ["north","isan","central","south"])EVENTS.push({id:"sk4_"+r,pri:5,look:"fight",bg:"gym",when:G=>sk4Run(G)&&(sk4Sync(G)[r]||0)>0,steps:[{inject:G=>sk4Scene(G,r)}]});}
sk4Init();

