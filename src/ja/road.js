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
  const free=lodge&&typeof SPB!=="undefined"&&G&&G.spb&&spbHas(G,"hotel")?lodge:0; /* v1.91.596: the hotel sponsor puts everybody up */
  const gross=fuel+toll+bus+lodge+food-free,help=roadHelp(gross),fame=Math.round((gross-help)*repMore(G,"road"));
  return {dest:destKey,D,car:k,C,ft,unit:(ROAD_FUELS[ft]||ROAD_FUELS.diesel).u,price,band:roadFuelBand(price,ft),people,inCar,onBus,nights,rt,litres,fuel,toll,bus,lodge:lodge-free,food,fat,gross,help,fame,total:gross-help-fame};}

// ---------- driving scene: lines ----------
const ROAD_SCENERY={
 north:["道が山へ向かって曲がりくねり始めた。薄い霧が松の梢をなでていく。寒くて窓を閉めたほどだ","棚田が谷へと段々に下りていく。道の案内板には、もう見慣れたラーンナー文字が添えられている","山の斜面にカフェが九軒。全部「いちばんの絶景」","前を登るキャベツトラックから一玉転がってきた。誰も拾う勇気がない","黄色い花でいっぱいの丘。老犬が一匹、入場券係みたいに座っている","「低速ギアで走行」の看板。下にペンで「あわてないでね」","赤い紙傘のおばあさんが日なたを歩く。雲より遅くて、雲よりきれい"],
 isan:["見渡す限りの田んぼ。サトウヤシがぽつぽつと離れて立ち、空が広くて雲がまるごと見える","道沿いの焼き鳥屋から煙がもうもうと上がり、もち米の匂いが窓から入ってきた","サッカーのユニフォームを着たかかし。ちゃんと十一人いる","頭だけ出して水につかる水牛。暑いのはそっちだろう、という顔","自転車に三人乗りの子どもたちが手を振って、そろって転んだ","モーラムのポスターが道路標識より大きい。公演日はわかるのに、曲がる場所がわからない","もみが一キロも干してある。ニワトリが一粒ずつ検品中"],
 central:["両側に青い稲田。用水路が道と並んで、どこまでも続いている","道沿いの寺を通り過ぎる。橙と緑の屋根が日差しに光り、土産物屋がずらりと並んでいる","道ばたの大がめ屋。いちばん大きいかめの中で猫が寝ている","ひまわり畑は全部同じ向き。一本だけこちらを見ている","運河のロングテールボートが並走。船頭がコーヒーを掲げてくれた","アユタヤ名物の綿あめ屋が三十軒。全部「元祖」と書いてある","田植えの列がまっすぐ。定規もはずかしくなる"],
 south:["石灰岩の山が一列に並び、ゴム園の合間から青緑の海がときどき顔を出す","ヤシ園とゴム園がどこまでも交互に続く。小雨が一分だけ降って、また日が差した","道ばたの茶店でおじさん五人が大声。よく聞くと、ほめ合っている","浜に並ぶコーレ船。模様が細かすぎて、誰も海を撮らなかった","どの家の軒先にも鳥かご。競って鳴くので、ラジオかと思った","前のココナツトラックの山にサルが一匹。二分ごとに振り返ってこちらを確認する","「海まで500メートル」の看板。誰かが線を引いて「もうにおう？」と書き直している"]};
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
  if(S.road&&typeof rtPass==="function"&&!RMK.calm())rtPass(ctx,S,t); // v1.91.567: other people on the road, behind our car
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
    this.st={phase:"sheet",dest:destKey,car:roadCarKey(G),front:riders.find(id=>CANON_IDS.includes(id))||null,riders,opts,demo:false};this.el();
    /* v1.91.566 (Man 28 Dec: "…choose who comes, then go"): the bill was settled on the party page, so a paid trip rolls at once — no second sheet. The seat by the driver goes round: whoever has sat there least */
    if(opts.paid){const N=G.region?(G.region.frontN=G.region.frontN||{}):{},L=riders.filter(id=>ROAD_SHOTGUN[id]).sort((a,b)=>(N[a]||0)-(N[b]||0)||(G.F[b].bond||0)-(G.F[a].bond||0));if(L.length&&this.st.car!=="none"){this.st.front=L[0];N[L[0]]=(N[L[0]]||0)+1;}this.act("go");return;}this.draw();},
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
      ${P.bus?row(`バスの切符 ${P.onBus}人${P.car!=="none"?"（車に乗りきれない）":""}`,fmt(P.bus)):""}${P.lodge?row(`宿泊 ${P.nights}晩`,fmt(P.lodge)):""}${row(`食費 ${P.people}人`,fmt(P.food))}${P.help?row("主催者の旅費補助",`<b class="goldt">−${fmt(P.help)}</b>`):""}${P.fame?row("ジムの名声",`<b class="goldt">−${fmt(P.fame)}</b>`):""}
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
