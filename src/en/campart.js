/* v1.92 (Man): the camp drawn from Man's sprite pack (a/camp/*.webp) in the same 320x180 frame.
   - the camp house (3 looks, by camp level) and the fighters' dorm (6 looks, by dorm level) stand apart, at the back
   - every decoration the player picks (tree, gate, ring + matching training yard, track, vehicle, bags) has its sprite
   - built facilities show as buildings in the back row, or as small props when there is no room for a building
   - sky follows the player's clock (dawn, day, sunset, night) and the rainy season brings rain; at night and in the rain
     the scene darkens and every lamp, window and floodlight throws a stepped pixel light
   - until the pictures have loaded (or if one fails) the hand-drawn camp is drawn instead, so nothing ever goes blank
   Everything is in camp units (320x180); sprites are stored at CA_PX canvas pixels per unit so they share one pixel size. */
const CA_PX=2.5,CA_DIR="camp/";
const CA_TREE={fkid:[199,255,231],fcny:[191,261,235],fval:[206,259,234],xfir:[148,233,227],xbells:[221,241,235],xholly:[221,241,235],xblossom:[203,241,235],blossom:[191,261,235],champion:[194,257,232],flame:[227,292,246],golden:[200,256,231],lilawadee:[234,292,246],plain:[199,255,231],rachaphruek:[201,271,229],sakura:[206,259,234],sritrang:[200,264,223],thongkwao:[208,267,226]}; // frame w,h, canopy bottom (px)
const CA_BACK=["airgym","hall","clinic","video","kitchen","recovery","classroom"]; // back-row buildings, the grandest first
/* v1.91.578 (Man, 29 Dec: "a level needs buildings too"): the camp grows outside as well — Lv.4 fills the terrace behind the yard, Lv.5 the hilltop at the end of the path.
   a = beside the dorm, b = behind the ring, c = terrace, d = hilltop; the best buildings take the places seen best */
const CA_TOP=[286,81,.62],CA_TER=[2,91,.62];
const CA_SPOT={3:["a","b"],4:["a","c","b"],5:["a","d","c","b"]};
/* v1.91.578 (Man, 29 Dec: "a yard behind the camp — more room for them to walk, one continuous place, nothing hiding anything, a button to go and look"):
   the camp is now two pictures wide. In front: the hall, the dorm, the old hermit's shrine between them and the ring, the lesson yard clear of the gate. Behind: everything else, each on a plot of its own
   that is staked out until it is built, with the trophy corner among them and the one running path up the hill at the far end. Mountains, grass, clouds and the running track carry on across the seam. */
const CB_LOT={hall:[74,79,.95],classroom:[125,79,.95],video:[180,79,.95],recovery:[234,79,.95],sauna:[284,79,.95],shop:[33,121,1],airgym:[83,121,1.15],clinic:[143,121,1.15],kitchen:[226,121,1.15]},CB_K=Object.keys(CB_LOT); /* v1.91.584 (Man, 29 Dec: "the shop could stand behind the camp, too many pictures and the buttons hide the camp"): the shop has the first lot, the sauna moved up to the end of the hill path */
const CB={cam:0,from:0,t0:-1e9,to:0},CB_MS=1350; /* v1.91.578 (Man, 29 Dec: "let it slide over slowly"): the hills go slower than the camp, leaves blow past on the way */
const cbOn=G=>!!(G&&G.fac&&!G.noCoach&&!caFailed&&!(typeof SETTINGS!=="undefined"&&SETTINGS.classicCamp)&&(campLevel(G)>=2||[...CB_K,"hill"].some(k=>(G.fac[k]||0)>0)));
const cbSum=G=>[...CB_K,"hill"].reduce((a,k)=>a+((G.fac&&G.fac[k])||0),0);
function cbCam(ctx,G,t,ready){if(window.__campSide!=null)return window.__campSide&&ready?320:0;/* the camp card asks for one side */const d=ctx.canvas.dataset;if(!d||d.act!=="campmenu")return 0;const to=UI.campBack&&cbOn(G)&&(ready||CB.cam>0)?320:0;if(to!==CB.to){CB.from=CB.cam;CB.to=to;CB.t0=t;}
  const u=typeof JUICE_RM==="function"&&JUICE_RM()?1:Math.max(0,Math.min(1,(t-CB.t0)/CB_MS)),e=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;return CB.cam=u>=1?to:Math.round((CB.from+(to-CB.from)*e)*2)/2;}
function cbFiles(p,mood){const L=["mountains_far","mountains_near","ground_grass","ground_dirt","track_"+p.track,"tree_"+(p.tree==="none"?"plain":p.tree),"leaf_"+(p.tree==="none"?"plain":p.tree),"bag_"+p.bags,"beam"];CB_K.forEach(k=>{if(p.F[k]>0)L.push(caB(k,p.F[k]));});if(p.hill)L.push(p.hill>=2?"trail":"fac_hill");if(p.lights)L.push("pole");return L;}
const CA_RING_YARD={fkid:"fkid",fcny:"fcny",fval:"fval",xsanta:"xsanta",xever:"xever",xcandy:"xcandy",xstar:"xstar",plain:"plain",red:"red",blue:"blue",sponsor:"sponsor",gold:"gold",green:"green",purple:"purple",black:"black",pink:"pink",orange:"orange",yellow:"yellow"};
/* Man (3 Dec 2026): during the Christmas event the camp's buildings wear their Christmas versions (Settings → ค่ายชุดคริสต์มาส turns it off) */
/* v1.91.578 (Man, 29 Dec: "it only gets more golden teak — read it as modern too"): from Lv.4 the camp is Thai-modern — royal blue and gold roofs, cream walls, glass lit in gold, sandstone; teak stays as the accent (a first grey-steel version felt cold to him) */
const CA_MOD=new Set(["dorm_3","dorm_4","dorm_5","fac_hall","fac_recovery","fac_classroom","fac_sauna","fac_brand"]);
/* v1.91.580 (Man, 29 Dec: Codex drew every building again, one picture per level): a building looks different after every upgrade. FU = pictures per building, FU_PX = their pixels per camp unit
   (the picture of each level shares one frame, so it grows in place). The Christmas camp keeps its own drawings. */
const FU={gym:3,recovery:3,classroom:4,brand:4,dorm:6,shop:3,kitchen:2,hill:2,video:2,ring:2,clinic:2,shrine:1,van:2,sauna:2,lights:2,hall:2,airgym:1,floodwall:2,purifier:1,aircon:1,retreat:1},FU_PX={hall:10.1,classroom:8.4,video:8.9,recovery:9.9,sauna:11.4,clinic:11.2,kitchen:8.9,shop:7.7};
["fu_dorm_4","fu_dorm_5","fu_recovery_2","fu_recovery_3","fu_classroom_1","fu_classroom_2","fu_classroom_3","fu_classroom_4","fu_hall_1","fu_hall_2","fu_sauna_1","fu_sauna_2"].forEach(n=>CA_MOD.add(n));
const fuLv=(k,l)=>k==="dorm"?Math.max(1,Math.min(6,l+1)):k==="classroom"?(l>=9?4:l>=6?3:l>=3?2:1):Math.max(1,Math.min(FU[k]||1,l)),fuName=(k,l)=>"fu_"+k+"_"+fuLv(k,l);
const caXmas=()=>typeof xmasOn==="function"&&xmasOn()&&(typeof SETTINGS==="undefined"||SETTINGS.xcamp!==false),caB=(k,l)=>FU_PX[k]&&(k==="shop"||!caXmas())?fuName(k,l||1):"fac_"+k,CA_HD={gym_3:1288/108,gym_4:1288/108,gate_modern:754/62.8,yard_modern:1406/117.2},caPx=n=>n.startsWith("fu_")&&FU_PX[n.split("_")[1]]||(CA_HD[n]&&!caX(n).endsWith("_x")?CA_HD[n]:CA_PX); /* v1.91.590: Codex's Lv.4–5 hall, gate and yard, kept at their full size so they stay sharp (CA_HD = their pixels per camp unit) */
let caMod=false;
const caName=n=>typeof G!=="undefined"&&G&&!G.casual&&CA_MOD.has(n)&&campLevel(G)>=4?n+"_m":n;
const CA_XB=new Set(["gym_0","gym_1","gym_2","gym_3","gym_4","dorm_0","dorm_1","dorm_2","dorm_3","dorm_4","dorm_5","fac_airgym","fac_brand","fac_classroom","fac_clinic","fac_hall","fac_hill","fac_kitchen","fac_recovery","fac_sauna","fac_video","shrine_por_kae","shrine_tanee","pole"]);
const caX=n=>CA_XB.has(n)&&typeof xmasOn==="function"&&xmasOn()&&(typeof SETTINGS==="undefined"||SETTINGS.xcamp!==false)?(caMod&&CA_MOD.has(n)?n+"_m_x":n+"_x"):caMod&&CA_MOD.has(n)?n+"_m":n;
const caImg=n=>img(CA_DIR+caX(n)+".webp");
const caOK=n=>{const i=caImg(n);return i.complete&&i.naturalWidth>0;};
let caFailed=false;
/* which weather/time: the player's own clock, rain on some weeks of the rainy season. window.__campMood overrides (tests). */
function campMood(G){if(typeof window!=="undefined"&&window.__campMood)return window.__campMood;
  const wk=((typeof gameWeek==="function"?gameWeek(G):1)-1)%52+1;
  if(wk>=20&&wk<=42&&!(typeof nfOn==="function"&&nfOn()&&nfOn()<=7)){const h=mulberry32((G.seed||1)*7+(typeof gameWeek==="function"?gameWeek(G):1))();if(h<.4)return "rain";}
  /* v1.91.210 (Man: night-time players only ever saw night) — the camp runs its own day: it opens in daylight and cycles
     day 240 s → sunset 45 s → night 160 s → dawn 40 s (~8 min a lap) instead of following the device clock.
     v1.91.527 (Man, 24 Dec): slower, to go with the music — a night lasts three full rounds of the coded night song */
  const c=((performance.now()-CA_T0)/1000+caShift())%CA_DAY.reduce((a,x)=>a+x[1],0);let acc=0;for(const [m,d] of CA_DAY){acc+=d;if(c<acc)return m;}return "day";}
/* v1.91.617: in the first week of January the game opens at sunset, so the fireworks are up within a minute; until the 30th a little nearer to it than usual */
const caShift=()=>{const d=typeof nfOn==="function"?nfOn():0;return d?d<=7?236:200:0;};
const CA_T0=typeof performance!=="undefined"?performance.now():0,CA_DAY=[["day",240],["sunset",45],["night",160],["dawn",40]];
/* v1.91.380: how far into the current part of the day the camp is (0..1) — students leave through the sunset and come back through the dawn */
function campPhase(){if(typeof window!=="undefined"&&window.__campPhase!=null)return window.__campPhase;
  const c=((performance.now()-CA_T0)/1000+caShift())%CA_DAY.reduce((a,x)=>a+x[1],0);let acc=0;for(const [,d] of CA_DAY){if(c<acc+d)return (c-acc)/d;acc+=d;}return 0;}
/* everything the current camp needs */
const caG4=(top,k)=>k==="plain"&&top>=4?"modern":k==="modern"&&top<4?"plain":k; /* from Lv.4 the gate and yard nobody has picked match the new hall */
function campArtPlan(G){const lv=Math.max(1,Math.min(3,campLevel(G))),dl=Math.max(0,Math.min(5,(G.fac&&G.fac.dorm)||0)),F=G.fac||{};
  const tree=decorChoice(G,"tree"),gate=decorChoice(G,"gate"),ring=decorChoice(G,"ring"),track=decorChoice(G,"track"),car=decorChoice(G,"vehicle"),bags=decorChoice(G,"bags");
  const top=campLevel(G),at=CA_SPOT[Math.max(3,Math.min(5,top))],back=G.noCoach?CA_BACK.filter(k=>(F[k]||0)>0).slice(0,at.length):[];
  return {lv,top,gl:Math.min(5,top),at,dl,F,tree,gate:caG4(top,gate),ring,track,car,bags,back,yard:caG4(top,CA_RING_YARD[ring]||"plain"),hill:F.hill||0,shrine:F.shrine>0,tani:!!(G.gh&&G.gh.shrine),sauna:F.sauna>0,lights:F.lights||0,brand:F.brand||0};}
function campArtFiles(p,mood){const L=["gym_"+(p.gl-1),"dorm_"+p.dl,"beam","bag_"+p.bags,"ring_"+p.ring,"yard_"+p.yard,"track_"+p.track,"mountains_far","mountains_near","ground_grass","ground_dirt"];
  if(mood!=="night")L.push("sky_"+(mood==="day"?"clear_day":mood),mood==="rain"?"clouds_storm":"clouds_white");
  if(p.tree!=="none")L.push("tree_"+p.tree,"leaf_"+p.tree);if(p.gate!=="none")L.push("gate_"+p.gate);if(p.car!=="none")L.push("car_"+p.car);
  p.back.forEach(k=>L.push("fac_"+k));if(p.hill)L.push(p.hill>=2?"trail":"fac_hill");if(p.shrine)L.push("shrine_por_kae");if(p.tani)L.push("shrine_tanee");
  if(p.sauna)L.push("fac_sauna");if(p.lights)L.push("pole");if(p.brand)L.push("fac_brand");return L;}
/* cached layers per canvas: sky, and mountains + ground (tinted for the mood) */
/* the mountains: two strips wider than the picture, each moving at its own pace when the camera goes to the yard behind */
const CA_HILL=[["mountains_far",520,104,.3],["mountains_near",360,114,.55]],CA_TINT={night:"rgba(10,12,40,.55)",rain:"rgba(40,50,70,.3)",sunset:"rgba(120,60,90,.18)",dawn:"rgba(140,90,120,.15)"};
function caHills(ctx,S,mood,cam){const cv=ctx.canvas,C=cv.__ca||(cv.__ca={});for(const [n,wu,bot,k] of CA_HILL){const key="hl_"+n+mood;let o=C[key];if(!o){const i=caImg(n),h=i.naturalHeight*wu/i.naturalWidth,wide=ctx.canvas.dataset&&ctx.canvas.dataset.act==="campmenu"||window.__campSide?320+320*k:320;o=C[key]=document.createElement("canvas");o.width=Math.ceil(wide*S);o.height=Math.ceil(h*S);o._y=Math.round((bot-h)*S);const c=o.getContext("2d");c.imageSmoothingEnabled=true;for(let x=0;x<wide;x+=wu-.5)c.drawImage(i,x*S,(bot-h)*S-o._y,wu*S,h*S);
    if(CA_TINT[mood]){c.globalCompositeOperation="source-atop";c.fillStyle=CA_TINT[mood];c.fillRect(0,0,o.width,o.height);}}
    ctx.drawImage(o,-Math.round(cam*k*S),o._y);}}
/* leaves and petals carried by the camera's wind */
function cbLeaves(ctx,S,t){const u=Math.max(0,Math.min(1,(t-CB.t0)/CB_MS)),a=Math.sin(u*Math.PI),d=CB.to>CB.from?-1:1,r=mulberry32(61);if(a<=.02)return;ctx.save();
  for(let i=0;i<30;i++){const z=.7+r()*1.1,x0=r()*460-70,y0=18+r()*150,sp=r()*6.28,col=[["#7fc241","#4f9434"],["#a9d85a","#6aa83a"],["#fff3e0","#ffd25a"],["#ff9dbb","#e56a92"]][i%7<3?0:i%7<5?1:i%7===5?2:3],x=((x0+d*u*(250+z*190)-d*60)%460+460)%460-70,y=y0+Math.sin(u*7+sp)*7*z+u*10,q=Math.floor(u*14+i)%4,X=Math.round(x*S),Y=Math.round(y*S),k=Math.max(1,Math.round(z*S*.9));ctx.globalAlpha=Math.min(1,a*1.6);
    const P4=[[[0,0,4,1],[1,1,3,1],[1,-1,2,1]],[[0,0,3,1],[1,1,3,1],[2,2,2,1]],[[0,-1,1,4],[1,0,1,3]],[[0,2,2,1],[1,1,3,1],[2,0,2,1]]][q];P4.forEach(([a1,b1,c1,d1],j)=>{ctx.fillStyle=col[j===1?1:0];ctx.fillRect(X+a1*k,Y+b1*k,c1*k,d1*k);});}
  ctx.restore();}
function caLayer(ctx,key,draw){const cv=ctx.canvas,c=cv.__ca||(cv.__ca={});if(c[key])return c[key];const o=document.createElement("canvas");o.width=cv.width;o.height=cv.height;draw(o.getContext("2d"));return c[key]=o;}
let caSkyWarm=0;
function campArt(ctx,G,t){
  if(caFailed||!G||!G.fac||(typeof SETTINGS!=="undefined"&&SETTINGS.classicCamp))return false; /* v1.92 (Man): players can keep the classic hand-drawn camp */
  let p=campArtPlan(G);const cv=ctx.canvas;caMod=p.top>=4;let mood=campMood(G),files=campArtFiles(p,mood);
  /* the day cycle switches moods while the camp is open: warm every mood's sky, and if the next one isn't loaded yet keep the last one */
  if(!caSkyWarm){caSkyWarm=1;for(const n of ["sky_clear_day","sky_sunset","sky_dawn","sky_rain","clouds_white","clouds_storm"])caImg(n);}
  const isReady=L=>{for(const n of L){const i=caImg(n);if(i.complete&&i.naturalWidth===0&&i.src)return -1;if(!(i.complete&&i.naturalWidth))return 0;}return 1;};
  let rd=isReady(files);if(rd<0){caFailed=true;return false;}
  if(!rd&&cv.__caMood&&cv.__caMood!==mood&&isReady(campArtFiles(p,cv.__caMood))===1){mood=cv.__caMood;files=campArtFiles(p,mood);rd=1;}
  if(!rd)return false;
  cv.__caMood=mood;
  /* v1.91.578: moments on the picture and the slow change of the sky (campshow.js) */
  let XF=caXf(ctx,t,mood);if(XF&&isReady(campArtFiles(p,XF.p))!==1)XF=null;
  const SH=csTick(ctx,G,t);let pOld=null;if(SH){const F0={...p.F};for(const i of SH.it)F0[i.k]=csLv(SH,i.k,F0[i.k]||0);const d0=Math.max(0,Math.min(5,F0.dorm||0));if(caOK("dorm_"+d0))p.dl=d0;Object.assign(p,{F:F0,shrine:F0.shrine>0,lights:F0.lights||0,brand:F0.brand||0});
    if(SH.lv&&SH.t<SH.lt+CS_SW){const o=SH.lv[0];pOld={...p,lv:Math.max(1,Math.min(3,o)),top:o,gl:Math.min(5,o),gate:caG4(o,p.gate),yard:caG4(o,p.yard)};caMod=o>=4;if(isReady(campArtFiles(pOld,mood))!==1)pOld=null;caMod=p.top>=4;}}
  const mk=(m,f)=>{if(XF){ctx.drawImage(f(XF.p),0,0);ctx.globalAlpha=XF.e;ctx.drawImage(f(m),0,0);ctx.globalAlpha=1;}else ctx.drawImage(f(m),0,0);};
  const PH=window.__campMood&&window.__campPhase==null?.4:campPhase();
  const S=ctx.canvas.width/320,NIGHT=mood==="night",RAIN=mood==="rain";
  const P=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x*S),Math.round(y*S),Math.max(1,Math.round(w*S)),Math.max(1,Math.round(h*S)));};
  const dimOf=(n,sc)=>{const i=caImg(n);const q=caPx(n);return [i.naturalWidth/q*(sc||1),i.naturalHeight/q*(sc||1)];};
  const spr=(c,n,x,bot,sc,dy)=>{const i=caImg(n),[w,h]=dimOf(n,sc);c.imageSmoothingEnabled=true;c.imageSmoothingQuality="high";c.drawImage(i,Math.round(x*S),Math.round((bot-h+(dy||0))*S),Math.round(w*S),Math.round(h*S));return w;};
  const disc=(c,cx,cy,r,col)=>{c.fillStyle=col;for(let y=-r;y<=r;y+=.5){const hw=Math.round(Math.sqrt(Math.max(0,r*r-y*y))*2)/2;c.fillRect(Math.round((cx-hw)*S),Math.round((cy+y)*S),Math.max(1,Math.round(hw*2*S)),Math.max(1,Math.round(.5*S)));}};
  let LIGHTS=[];const EXL=[]; /* effects asked for while the yard is being drawn: painted right after it */
  // --- sky
  mk(mood,mood=>caLayer(ctx,"sky_"+mood,c=>{
    if(mood==="night"){["#0b0a22","#100e2e","#16133a","#1b1846","#211d50","#28235c","#2e2864"].forEach((col,i)=>{c.fillStyle=col;c.fillRect(0,i*16*S,320*S,16*S);});
      const r=mulberry32(77);c.fillStyle="#f4e9ff";for(let i=0;i<70;i++)c.fillRect(Math.floor(r()*320)*S,Math.floor(r()*80)*S,S,S);
      }
    else{c.imageSmoothingEnabled=true;c.drawImage(caImg("sky_"+(mood==="day"?"clear_day":mood)),0,0,320*S,112*S);
}}));
  /* the sun goes down behind the hills and comes up on the other side; the moon rises into the night */
  {const glow=(x,y,r,c0)=>{const g=ctx.createRadialGradient(x*S,y*S,4*S,x*S,y*S,r*S);g.addColorStop(0,c0);g.addColorStop(1,c0.replace(/[\d.]+\)$/,"0)"));ctx.fillStyle=g;ctx.fillRect((x-r)*S,(y-r)*S,r*2*S,r*2*S);},ez=u=>1-Math.pow(1-Math.max(0,Math.min(1,u)),2);
    const body=(m,a)=>{if(a<=0)return;ctx.save();ctx.globalAlpha=a;
      if(m==="sunset"||m==="dawn"){const u=XF&&XF.p===m?1:PH,x=m==="sunset"?187:182,y=m==="sunset"?34+u*70:104-ez(u)*62; /* in the gap between the dormitory and the tree */glow(x,y,58,m==="sunset"?"rgba(255,170,80,.6)":"rgba(255,196,150,.55)");disc(ctx,x,y,12,"#ffb04e");disc(ctx,x,y,10.5,"#ffd27a");disc(ctx,x,y,8,"#ffeab0");}
      else if(m==="night"){const u=XF&&XF.p===m?1:PH,y=22+(1-ez(u/.12))*74+Math.max(0,u-.9)/.1*60,x=262-(1-ez(u/.12))*72;glow(x,y,22,"rgba(240,236,210,.28)");disc(ctx,x,y,8,"#f4f0d8");disc(ctx,x-3,y-2,1.6,"#d8d2b8");disc(ctx,x+3,y+3,1.2,"#d8d2b8");disc(ctx,x+1,y-4,.9,"#d8d2b8");}ctx.restore();};
    if(XF)body(XF.p,1-XF.e);body(mood,XF?XF.e:1);}
  if(NIGHT){const r=mulberry32(78);ctx.fillStyle="#0b0a22";for(let i=0;i<14;i++){const x=Math.floor(r()*320),y=Math.floor(r()*80);if((Math.floor(t/600)+i)%4===0)ctx.fillRect(x*S,y*S,S,S);}}
  /* Man (3 Dec 2026): on Christmas-event nights Santa's sleigh and three reindeer flit across the sky now and then (off with the Christmas camp setting) */
  if(NIGHT&&typeof xmasOn==="function"&&xmasOn()&&(typeof SETTINGS==="undefined"||SETTINGS.xcamp!==false)){const per=24000,dur=7000,ph=window.__xsl!=null?window.__xsl*dur:t%per;
    if(ph<dur){const u=ph/dur,x=-60+u*440,y=36+Math.sin(u*Math.PI*1.6)*4-u*7,bob=Math.sin(t/140)*.5;
      for(let i=1;i<16;i++){const tx=x-2-i*3.4,ty=y+3.4+Math.sin((x-i*3.4)/10)*1.4,big=i%3===1;ctx.globalAlpha=Math.max(0,(1-i/16))*.9;P(tx,ty,big?1.3:.8,big?1.3:.8,i%2?"#ffe9a0":"#ffffff");}ctx.globalAlpha=1;
      for(let k=0;k<3;k++){const rx=x+13+k*8.5,ry=y-1+Math.sin(t/110+k*1.3)*.7,leg=Math.floor(t/120+k)%2;
        P(rx-6+k*0,ry+1.4,6,.3,"#b08a50"); /* reins */
        P(rx,ry,4.6,2,"#7a4e2a");P(rx+.3,ry+.2,4,.6,"#94643a");P(rx+(leg?.4:.9),ry+2,.6,1.5,"#4a2e18");P(rx+(leg?3.4:2.9),ry+2,.6,1.5,"#4a2e18");
        P(rx+4,ry-1.3,1.2,1.8,"#7a4e2a");P(rx+4.8,ry-1.6,1.4,1.1,"#7a4e2a");P(rx+4.3,ry-2.9,.45,1.4,"#d9b07a");P(rx+4.1,ry-3.1,1.2,.45,"#d9b07a");
        if(k===2){const on=Math.floor(t/260)%2===0;LIGHTS.push([rx+6.5,ry-1,on?9:6,on?1.1:.7]);P(rx+6.1,ry-1.4,.8,.8,on?"#ff3a4a":"#b8202e");if(on){ctx.globalAlpha=.35;P(rx+5.6,ry-1.9,1.8,1.8,"#ff6a70");ctx.globalAlpha=1;}}}
      const sx=x,sy=y+bob;
      LIGHTS.push([sx+5,sy-1,16,1.2],[sx+18,sy,12,.8]); /* a warm glow rides with them so they read against the night tint */
      P(sx+5.5,sy-2.4,3.2,2.8,"#8a5a32");P(sx+6.4,sy-3,1.2,.8,"#8a5a32"); /* sack */
      P(sx+1.6,sy-2.6,3.2,3,"#e03040");P(sx+1.6,sy+.1,3.2,.5,"#ffffff");P(sx+2.6,sy-4.1,1.7,1.5,"#f2c9a0");P(sx+2.5,sy-3,1.9,1.2,"#ffffff");
      P(sx+2.3,sy-5.3,2.2,1.3,"#e03040");P(sx+1.5,sy-5.1,.9,.9,"#ffffff");P(sx+2.3,sy-4.2,2.2,.4,"#ffffff");
      P(sx,sy,10,3,"#c8283c");P(sx-1.2,sy-1.4,2,2.2,"#c8283c");P(sx,sy+.6,10,.4,"#ffd34a");P(sx-.6,sy+3.6,11,.6,"#ffd34a");P(sx+10.2,sy+2.6,.7,1.2,"#ffd34a");P(sx+1.5,sy+3,.5,.7,"#ffd34a");P(sx+8,sy+3,.5,.7,"#ffd34a");}}
  {const cA=m=>m==="night"?0:m==="rain"?.95:m==="sunset"||m==="dawn"?.55:.9,cs=(rn,a)=>{if(a<=.01)return;const ci=caImg(rn?"clouds_storm":"clouds_white"),cw=360,ch=ci.naturalHeight*cw/ci.naturalWidth,ox=(t/(rn?120:400))%cw;if(!ci.naturalWidth)return;
    ctx.save();ctx.globalAlpha=a;ctx.imageSmoothingEnabled=true;for(let x=-ox;x<320;x+=cw-.5)ctx.drawImage(ci,x*S,((rn?70:58)-ch)*S,cw*S,ch*S);ctx.restore();},e=XF?XF.e:1;
    for(const rn of [false,true]){const now=(mood==="rain")===rn?cA(mood):0,was=XF&&(XF.p==="rain")===rn?cA(XF.p):0;cs(rn,now*e+(XF?was*(1-e):0));}}
  if(NIGHT&&typeof nfSky==="function"&&nfOn())nfSky(ctx,S,t,!XF&&!SH,tkHome(ctx)); /* v1.91.617: January fireworks, behind the hills (nyfw.js) */
  const bkOK=cbOn(G)&&isReady(cbFiles(p,mood))===1,cam=cbCam(ctx,G,t,bkOK),SKYL=LIGHTS.slice();let EX=[];
  const put=(n,x,bot,sc,sortY,after)=>{const [w,h]=dimOf(n,sc);const k=SH&&csKey(n),one=()=>{if(k&&csIt(SH,k))csDraw(ctx,S,SH,k,x,bot,w,h,()=>spr(ctx,n,x,bot,sc),EX);else spr(ctx,n,x,bot,sc);if(after)after(w,h);};if(sortY==null)one();else EX.push({y:sortY,f:()=>{caShadow(ctx,S,x,bot,w);one();}});return [w,h];};
  const up=k=>{const i=SH&&csIt(SH,k);return !!i&&SH.t>=i.t;}; /* being built right now */
  const puffs=(px,py,col,big)=>{for(let q=0;q<4;q++){const ph=((t/(big>1?900:1400))+q/4)%1;ctx.globalAlpha=(big>1?.6:.45)*(1-ph);ctx.fillStyle=col;const r=(big>1?1.5:.8)+ph*(big>1?3:1.5);
    ctx.fillRect(Math.round((px+Math.sin(t/400+q*2)*1.5*ph*big)*S),Math.round((py-ph*(big>1?16:12))*S),Math.max(1,Math.round(r*S)),Math.max(1,Math.round(r*S)));}ctx.globalAlpha=1;};
  if(XF){caHills(ctx,S,XF.p,cam);ctx.globalAlpha=XF.e;caHills(ctx,S,mood,cam);ctx.globalAlpha=1;}else caHills(ctx,S,mood,cam);if(typeof dsHaze==="function")dsHaze(ctx,S,G,mood);
  const front=()=>{
  // --- hills + ground (cached; tinted with source-atop so it works on every browser)
  mk(mood,mood=>caLayer(ctx,"land_"+mood+"_"+(p.gl>=4?"m":p.lv),c=>{c.imageSmoothingEnabled=true;
    const tile=(n,x0,y0,x1,y1)=>{const i=caImg(n),w=i.naturalWidth/2,h=i.naturalHeight/2;c.save();c.beginPath();c.rect(x0*S,y0*S,(x1-x0)*S,(y1-y0)*S);c.clip();for(let y=y0;y<y1;y+=h-.5)for(let x=x0;x<x1;x+=w-.5)c.drawImage(i,x*S,y*S,w*S,h*S);c.restore();};
    tile(p.lv>=2?"ground_grass":"ground_dirt",0,108,320,180);
    if(p.gl>=4){ /* v1.91.578: pale pavers with a kerb instead of bare earth */
      const r=mulberry32(41);c.save();c.beginPath();c.rect(0,118*S,186*S,38*S);c.clip();
      for(let y=118,q=0;y<156;y+=5,q++)for(let x=-10+(q%2)*5;x<189;x+=10){const v=r();c.fillStyle=v<.33?"#dcc29a":v<.7?"#e4cca6":"#ebd6b4";c.fillRect(x*S,y*S,10*S,5*S);c.fillStyle="#c2a47a";c.fillRect(x*S,(y+4.6)*S,10*S,.4*S);c.fillRect((x+9.6)*S,y*S,.4*S,5*S);}
      c.restore();c.fillStyle="#fff3d8";c.fillRect(0,117*S,187.5*S,1.4*S);c.fillRect(186*S,117*S,1.6*S,40*S);c.fillRect(0,155.4*S,187.5*S,1.6*S);c.fillStyle="#9a7a52";c.fillRect(0,118.4*S,186*S,.5*S);c.fillRect(0,157*S,187.6*S,.6*S);c.fillRect(187.6*S,117*S,.5*S,40.6*S);}
    else if(p.lv>=2){c.save();c.beginPath();c.moveTo(0,118*S);for(let x=0;x<=188;x+=4)c.lineTo(x*S,(117+((x*7)%5))*S);for(let y=118;y<=156;y+=4)c.lineTo((184+((y*5)%6))*S,y*S);for(let x=188;x>=0;x-=4)c.lineTo(x*S,(154+((x*3)%4))*S);c.closePath();c.clip();tile("ground_dirt",0,112,196,162);c.restore();}
    const tint={night:"rgba(10,12,40,.55)",rain:"rgba(40,50,70,.3)",sunset:"rgba(120,60,90,.18)",dawn:"rgba(140,90,120,.15)"}[mood];
    if(tint){c.globalCompositeOperation="source-atop";c.fillStyle=tint;c.fillRect(0,0,c.canvas.width,c.canvas.height);c.globalCompositeOperation="source-over";}}));
  // --- the camp, back to front
  // tree (8-frame sprite + code sway; harder in the rain)
  if(p.tree!=="none"&&CA_TREE[p.tree]){const [fw,fh,cb]=CA_TREE[p.tree],w=fw/CA_PX,h=fh/CA_PX,x=204,bot=104,fr=Math.floor(t/125)%8,wind=RAIN?2.2:1,sk=Math.sin(t/(RAIN?520:1100))*.035*wind+Math.sin(t/370)*.008*wind,top=bot-cb/CA_PX;
    ctx.save();ctx.imageSmoothingEnabled=true;ctx.translate(0,bot*S);ctx.transform(1,0,-sk,1,0,0);ctx.translate(0,-bot*S);
    for(const n of ["tree_","leaf_"])ctx.drawImage(caImg(n+p.tree),fr*fw,0,fw,fh,x*S,top*S,w*S,h*S);ctx.restore();}
  if(p.hill&&G.noCoach){const n=p.hill>=2?"trail":"fac_hill",sc=p.hill>=2?1:42/36,[w]=dimOf(n,sc);put(n,322-w,116,sc);} /* flush with the right edge so the path runs out of frame */
  put("dorm_"+p.dl,98,112,1,null,(w,h)=>{const fl=p.dl>=3?3:p.dl>=2?2:1;for(let f=0;f<fl;f++)for(const fx of [.25,.75])LIGHTS.push([98+w*fx,112-h*(.22+f*.28),11,.9]);});
  // back row: up to two buildings beside the dorm, clear of the bag beam (v1.92, Man: they were hidden)
  {let bxx=Math.max(150,98+dimOf("dorm_"+p.dl)[0]-10);const at={},one=(k,x,y,sc)=>{const [w,h]=put("fac_"+k,x,y,sc);LIGHTS.push([x+w/2,y-h*.4,14*sc/.72,.7]);if(k==="kitchen"&&(p.F.kitchen||0)>=2)puffs(x+w*.4,y-h*.7,"#f4f4f4",2);return w;};
    if(G.noCoach){p.back.forEach((k,i)=>at[p.at[i]]=k);
    if(at.d)one(at.d,CA_TOP[0],CA_TOP[1],CA_TOP[2]);if(at.c)one(at.c,bxx+CA_TER[0],CA_TER[1],CA_TER[2]);
    if(at.a)bxx+=one(at.a,bxx,114,26/36)-6;if(at.b)one(at.b,bxx,113,26/36);}
    else{if(p.brand||up("brand")){const [bx,bw,by,bh]=CS_BD,lv=Math.max(1,p.brand),go=()=>csSign(ctx,S,G,t,lv,LIGHTS,NIGHT);if(SH&&csIt(SH,"brand"))csDraw(ctx,S,SH,"brand",bx,116,bw,116-by+6,go,EX);else go();}if(p.shrine||up("shrine")){const x=Math.min(bxx+4,166);put("shrine_por_kae",x,117,.88,null,(w,h)=>{puffs(x+w*.5,117-h*.42,"#e8e2d8",1);LIGHTS.push([x+w/2,117-h*.4,14,1]);});}}}
  put("gym_"+(p.gl-1),-4,116,1,null,(w,h)=>LIGHTS.push([-4+w*.5,116-h*.3,30,1],[-4+w*.2,116-h*.2,16,.9],[-4+w*.8,116-h*.2,16,.9],[-4+w*.5,122,22,.7],...(p.gl>=5?[[-4+w*.5,116-h*.66,26,1.1],[-4+w*.5,116-h*.44,20,.9]]:p.gl>=4?[[-4+w*.5,116-h*.6,20,.9],[-4+w*.2,116-h*.46,12,.8],[-4+w*.8,116-h*.46,12,.8]]:[])));
  const PB=101;
  /* Man (3 Dec 2026): the floodlights stand at the back corners of the ring instead of out in the yard */
  if(p.lights||up("lights"))for(const px of [190,272])put("pole",px,PB,.85,null,(w,h)=>{LIGHTS.push([px+w/2,PB-h+4,14,p.lights>=2?1.5:1.3],[px+w/2,PB,16,.8]);
    const on=(Math.floor(t/90)+px)%23===0?.12:.3,g=ctx.createRadialGradient((px+w/2)*S,(PB-h+5)*S,1,(px+w/2)*S,(PB-h+5)*S,12*S);g.addColorStop(0,`rgba(255,240,190,${on})`);g.addColorStop(1,"rgba(255,240,190,0)");ctx.fillStyle=g;ctx.fillRect((px+w/2-12)*S,(PB-h-7)*S,24*S,24*S);});
  if(p.tani)put("shrine_tanee",290,138,32/36,136,(w,h)=>{puffs(290+w*.62,138-h*.35,"#e8e2d8",1);LIGHTS.push([290+w/2,138-h*.4,12,.9]);});
  if(typeof gnAltar==="function"&&typeof G!=="undefined"&&G&&G.gh)gnAltar(ctx,S,t);
  if(p.shrine&&G.noCoach)put("shrine_por_kae",98,124,30/36,122,(w,h)=>{puffs(98+w*.5,124-h*.42,"#e8e2d8",1);LIGHTS.push([98+w/2,124-h*.4,12,.9]);});
  /* v1.91.578 (Man, 29 Dec: "so small nobody could get in"): the herb sauna and the sign stall stood in front of everybody at half a person's height; the sauna is behind the camp now and the stall beside the dorm, where the distance fits (a branch camp has no yard behind and keeps them) */
  if(p.sauna&&G.noCoach)put("fac_sauna",284,164,34/36,152,(w,h)=>{puffs(284+w*.25,164-h*.92,"#f4f4f4",2);LIGHTS.push([284+w/2,164-h*.4,14,.7]);});
  if(p.brand&&G.noCoach)put("fac_brand",138,177,34/36,175);
  put("yard_"+p.yard,64,162,1,121); /* v1.91.578: clear of the gate */
  put("ring_"+p.ring,196,138,1,104);
  // bags on the beam: one per training-gear level; the first swings away from whoever is punching it
  const [bw,bh]=dimOf("beam"),bx0=112,bbot=136,nb=Math.min(3,1+(p.F.gym||0)),bagX=j=>bx0+bw*(.5+(j-(nb-1)/2)*.22),hitL=caBagHit(t,0,0),hitR=nb>1?caBagHit(t,1,0):null; /* v1.91.578: she stands a fist away from the bag (she used to stand right in front of it, hiding it), the second one works the last bag from the other side */
  EX.push({y:133,f:()=>{caShadow(ctx,S,bx0,bbot,bw);if(SH&&csIt(SH,"gym"))csDraw(ctx,S,SH,"gym",bx0,bbot,bw,bh,()=>spr(ctx,"beam",bx0,bbot),EXL);else spr(ctx,"beam",bx0,bbot);}});
  for(let j=0;j<nb;j++){const bx=bagX(j)-4,by=bbot-bh*.8;EX.push({y:133.5,f:()=>{let a=Math.sin(t/350+j)*(RAIN?.05:.024);if(!RAIN){if(hitL!=null)a-=caBagSwing(hitL-j*70)*[1,.45,.25][j];if(hitR!=null)a+=caBagSwing(hitR-(nb-1-j)*70)*[1,.45,.25][nb-1-j];}
    ctx.save();ctx.translate((bx+4)*S,by*S);ctx.rotate(a);ctx.translate(-(bx+4)*S,-by*S);spr(ctx,"bag_"+p.bags,bx,by+24,24/24);ctx.restore();if(!RAIN){if(j===0&&hitL!=null)caBagStar(P,bx-.5,by+13,hitL,1);if(j===nb-1&&hitR!=null)caBagStar(P,bx+8.5,by+13,hitR,-1);}}});}
  // string lights from the camp house to the ring (once the camp looks cared for)
  const look=campLook(G);if(look>=6){EX.push({y:60,f:()=>{for(let i=0;i<30;i++){const u=i/29;P(84+u*186,70+Math.sin(u*Math.PI)*10,1.5,1.5,["#ffd36b","#ff7b8a","#8ad7ff"][(Math.floor(t/400)+i)%3]);}}});for(let i=0;i<30;i+=3){const u=i/29;LIGHTS.push([84+u*186,70+Math.sin(u*Math.PI)*10,7,.6]);}}
  // vehicle: idling (a little shake, exhaust); long ones are kept to the slot
  if(p.car!=="none"){const [w0,h0]=dimOf("car_"+p.car),sc=Math.min(1,96/w0),w=w0*sc,x=300-w;
    EX.push({y:179,f:()=>{caShadow(ctx,S,x,180,w);const dy=(Math.floor(t/70)%3===0)?-.5:0;tkBack(ctx,S,G,t,caImg("car_"+p.car),x,180,w,h0*sc,dy);spr(ctx,"car_"+p.car,x,180,sc,dy);
      for(let q=0;q<3;q++){const ph=((t/700)+q/3)%1;ctx.globalAlpha=.55*(1-ph);ctx.fillStyle="#d8d4cc";const r=1+ph*2.5;ctx.fillRect(Math.round((x+2-ph*12)*S),Math.round((174-ph*5)*S),Math.round(r*S),Math.round(r*S));}ctx.globalAlpha=1;}});
    LIGHTS.push([x+w+6,180-h0*sc*.4,18,1]);EX.push({y:998,f:()=>tkFront(ctx,S,G,t,x+w*.45,180-h0*sc)});}
  else EX.push({y:998,f:()=>tkBare(ctx,S,G,t)}); /* v1.91.567 truck.js */
  if(p.gate!=="none")EX.push({y:999,f:()=>spr(ctx,"gate_"+p.gate,0,178)});
  // track along the front edge
  {const n="track_"+p.track,i=caImg(n),[w,h]=dimOf(n),sx=i.naturalWidth*.12,sw=i.naturalWidth*.76,tw=w*.76;ctx.imageSmoothingEnabled=true;for(let x=-2;x<320;x+=tw-1)ctx.drawImage(i,sx,0,sw,i.naturalHeight,Math.round(x*S),Math.round((180-h)*S),Math.round(tw*S)+1,Math.round(h*S));}
  // --- people (rain: everyone under the camp house roof)
  const YL={drill:[74,18,118],stu:[76,120,160,124],coach:[78,108,156,112],staff:[150,128,180,150],player:[150,132,300,152],dog:[10,162,300,170],hens:[164,126],ring:[178,80],bag:[bagX(0)-19,bbot+1],bags:nb>1?[[bagX(0)-19,bbot+1],[bagX(nb-1)+19,bbot+2,1]]:[[bagX(0)-19,bbot+1]],extra:EX,
    pet:k=>({cat:[60,120,140,128],dog:[150,140,200,150],rooster:[120,140,160,150],turtle:[60,150,130,154],otter:[150,150,250,156]})[k]};
  YL.mood=mood;YL.phase=campPhase();YL.fbKey="art";YL.two=cbOn(G)&&tkHome(ctx);YL.area=0;if(p.tani)YL.taniAt=[296,146]; /* v1.91.380 */
  if(typeof window!=="undefined"&&window.__campLineup)YL.lineup=1;if(window.__campEmpty)YL.empty=1;if(SH){YL.cheer=csCheer(SH,0);const w=csLine(SH);if(w){YL.lineup=1;YL.win=w;}else csLeave(SH);if(YL.cheer)YL.says=w?CS_WIN:CS_SAY;}
  if(NIGHT&&typeof nfLive==="function"&&nfLive())YL.says=NF_SAY;else if(typeof dsOn==="function"&&dsOn(G))YL.says=["Hup!","Coach!",...DS_SAY,"Again!"];
  if(RAIN)Object.assign(YL,{drill:[8,13,93],stu:[6,92,84,96],coach:[14,92,80,95],staff:[10,94,80,98],player:[20,94,84,98],shelter:[10,112,80,119],says:["Rain~","Soaked!","Wait it out"]});
  YL.over=null;YL.post=()=>{for(const e of EXL)e.f();EXL.length=0;if(NIGHT&&cam<=0&&typeof nfSnap==="function")nfSnap(ctx,S,t,0);caLight(ctx,S,t,mood,LIGHTS,p,XF);if(YL.over)YL.over();if(NIGHT)caFireflies(ctx,S,t,G);if(typeof yearFx==="function")yearFx(ctx,(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x)*S,Math.round(y)*S,Math.round(w)*S,Math.round(h)*S);},G,t);};
  campYard(ctx,G,t,S,P,YL);};
  /* --- behind the hill --- */
  function cbDraw(){const X0=-320,own=k=>(p.F[k]||0)>0,rich=p.gl>=4,crest=x=>{const u=Math.max(0,1-x/52);return 71+Math.sin(x/19)*1.3+Math.sin(x/7+1)*.7+u*u*(3-2*u)*36;};
    mk(mood,mood=>caLayer(ctx,"back_"+mood+"_"+(rich?"m":p.lv)+(p.hill?"h":"")+p.tree+CB_K.map(k=>own(k)?1:0).join(""),c=>{c.imageSmoothingEnabled=true;const R=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x*S),Math.round(y*S),Math.max(1,Math.round(w*S)),Math.max(1,Math.round(h*S)));},rr=mulberry32(97);
      const tile=(n,x0,y0,x1,y1,ox)=>{const i=caImg(n),w=i.naturalWidth/2,h=i.naturalHeight/2;for(let y=y0;y<y1;y+=h-.5)for(let x=ox;x<x1;x+=w-.5)c.drawImage(i,x*S,y*S,w*S,h*S);};
      /* the hill: a grass terrace held by a stone wall */
      c.save();c.beginPath();c.moveTo(0,112*S);for(let x=0;x<=320;x+=1)c.lineTo(x*S,Math.round(crest(x)*S));c.lineTo(320*S,112*S);c.closePath();c.clip();tile(p.lv>=2?"ground_grass":"ground_dirt",0,66,320,112,-40);if(p.lv<2){c.fillStyle="rgba(70,120,40,.45)";c.fillRect(0,60*S,320*S,52*S);}c.fillStyle="rgba(20,60,40,.16)";c.fillRect(0,60*S,320*S,52*S);c.restore();
      {const tr=p.tree==="none"?"plain":p.tree,i=caImg("tree_"+tr),[fw,fh,cb]=CA_TREE[tr]||CA_TREE.plain;for(const [x,sc] of [[57,.44],[99,.36],[153,.4],[208,.36],[262,.5]]){const w=fw/CA_PX*sc,h=fh/CA_PX*sc,tw=w*.16,foot=Math.max(crest(x-tw),crest(x),crest(x+tw))+1.6;c.save();c.beginPath();c.moveTo(0,0);for(let q=0;q<=320;q+=.5)c.lineTo(q*S,Math.round((crest(q)+.8)*S));c.lineTo(320*S,0);c.closePath();c.clip();c.drawImage(i,0,0,fw,fh,(x-w/2)*S,(foot-cb/CA_PX*sc)*S,w*S,h*S);c.restore(); /* the roots go into the slope, wherever it is (Man: "careful with floating trees") */
        for(let q=-tw*1.2;q<tw*1.2;q+=.8){const g=.6+rr()*1.8;R(x+q,crest(x+q)+1.2-g,.9,g,rr()<.5?"#8ccf42":"#5ea432");}}}
      for(let x=1;x<318;){const w=5+rr()*9,h=2+rr()*2.6;for(let q=0;q<w;q+=.5){const z=(q+.25-w/2)/(w/2),hh=h*Math.sqrt(Math.max(0,1-z*z)),y=crest(x+q)+1.2;for(let j=0;j<hh;j+=.5)R(x+q,y-j,.5,.5,j>h*.62?"#8ccf42":j>h*.3?"#62a834":"#468a2c");}if(rr()<.3)R(x+w*.4,crest(x+w*.4)+1.2-h*.6,1,1,rr()<.5?"#ffd34d":"#ff8fb0");x+=w*(.75+rr()*1.3);}
      const WT=x=>Math.max(85,crest(x)+13),ST=rich?["#e2c69a","#d3b385","#eed7b0","#c6a274"]:["#a99c8a","#978a79","#bcb09d","#877a6b"],J=rich?"#8d6c46":"#574c42";
      for(let y=107;y>84;y-=4.5){for(let x=-6-((y*2)%7);x<272;){const w=7+rr()*6;const top=WT(x+w/2);if(y>top+1){R(x,y-4.5,w,4.5,J);const k=ST[Math.floor(rr()*4)];R(x+.5,y-4,w-1,3.5,k);R(x+.5,y-4,w-1,.5,rich?"#fbeccb":"#d2c8b8");R(x+.5,y-1,w-1,.5,rich?"#b18e60":"#74685a");}x+=w;}}
      for(let x=0;x<272;x+=4){const y=WT(x+2);if(y<104){R(x,y-2,4.2,2.5,rich?"#fff0cf":"#cdc3b2");R(x,y+.5,4.2,.5,J);if(rr()<.45){const h=2+rr()*6;R(x+rr()*3,y-1.5,1.5,h,"#3f8a34");R(x+rr()*3,y-1,1,h*.6,"#62b545");}}}
      /* the yard */
      tile(p.lv>=2?"ground_grass":"ground_dirt",0,107,320,180,X0);for(let x=0;x<320;x+=2){const q=rr();if(p.lv>=2)R(x,106.5-(q<.5?1:0),1.5,1.5+(q<.5?1:0),q<.4?"#8fd046":"#5ea432");}
      /* steps down from the terrace, and the path along the houses */
      const pv=["#e4cca6","#dcc29a","#ebd6b4"],dt=["#b97a4e","#ad6f45","#c58658"],PV=rich?pv:dt,PE=rich?"#fff3d8":"#d79b6c",PD=rich?"#b8976a":"#8a5433";
      for(let i=0;i<13;i++){const y=79+i*3.1,w=13+i*.35,x=183.5-w/2;R(x-1.4,y,1.4,3.3,rich?"#c6a274":"#6b4a2e");R(x+w,y,1.4,3.3,rich?"#c6a274":"#6b4a2e");R(x,y,w,1.5,rich?"#fff0cf":"#d8b083");R(x,y+1.5,w,1.7,rich?"#cfae7e":"#94643c");}
      R(60,79,244,1,PE);R(60,80,244,2.6,PV[0]);R(60,82.6,244,.6,PD);for(let x=62;x<300;x+=6)R(x+rr()*3,80.4,2,.6,PV[1]);
      if(!rich){c.save();c.beginPath();c.ellipse(30*S,124*S,9*S,4*S,0,0,7);c.rect(30*S,120*S,290*S,8*S);c.clip();tile("ground_dirt",0,120,320,128,X0);c.restore();}else R(20,119.2,1,9.4,PE);R(rich?20:29,119.2,300,.8,PE);if(rich)for(let y=120,q=0;y<128;y+=4,q++)for(let x=21+(q%2?0:-4);x<320;x+=8){const xx=Math.max(21,x);R(xx,y,8-(xx-x),4,PV[Math.floor(rr()*3)]);R(x+7.6,y,.4,4,PD);R(x,y+3.6,8,.4,PD);}R(rich?20:29,128,300,.8,PD);
      /* the round training floor */
      const el=(cx,cy,rx,ry,col)=>{c.fillStyle=col;for(let y=-ry;y<=ry;y+=.5){const hw=rx*Math.sqrt(Math.max(0,1-y*y/ry/ry));c.fillRect(Math.round((cx-hw)*S),Math.round((cy+y)*S),Math.round(hw*2*S),Math.max(1,Math.round(.5*S)));}};
      if(rich)R(138,127,14,9,PV[0]);el(145,151,74,16.5,PD);el(145,150.4,74,16.4,PE);el(145,150.6,72,15.2,PV[0]);
      if(rich){el(145,150.6,54,11,PV[1]);el(145,150.6,52,10.4,PV[2]);el(145,150.6,24,5,"#b5342f");el(145,150.6,22.4,4.5,"#f2c25a");el(145,150.6,21,4.1,"#b5342f");}else{c.save();c.beginPath();c.ellipse(145*S,150.6*S,71.5*S,15*S,0,0,7);c.rect(139*S,127*S,12*S,12*S);c.clip();tile("ground_dirt",0,126,320,168,X0);c.restore();}
      /* plots waiting for a house: turned earth, four stakes and a string */
      for(const k of CB_K)if(!own(k)){const [cx,bot,sc]=CB_LOT[k],w=(k==="sauna"?34:44)*sc,x=cx-w/2,h=8*sc,y=bot-h+1;R(x,y,w,h,"#8d5b38");R(x+1,y+.8,w-2,h-1.8,"#a86f46");for(let i=0;i<9;i++)R(x+3+rr()*(w-8),y+1.5+rr()*(h-3.5),2.5,.7,rr()<.5?"#c58a5c":"#7d4f30");
        for(const [a,b] of [[x-.6,y-4],[x+w-1,y-4],[x-.6,y+h-6],[x+w-1,y+h-6]]){R(a,b,1.6,6.5,"#5a3a20");R(a,b,.6,6.5,"#c89a62");R(a,b,1.6,1,"#e23b4e");}R(x,y+h-4.4,w,.5,"#f4ead2");R(x,y-2.4,w,.5,"#d9ccb0");}
      const tint={night:"rgba(10,12,40,.55)",rain:"rgba(40,50,70,.3)",sunset:"rgba(120,60,90,.18)",dawn:"rgba(140,90,120,.15)"}[mood];
      if(tint){c.globalCompositeOperation="source-atop";c.fillStyle=tint;c.fillRect(0,0,c.canvas.width,c.canvas.height);c.globalCompositeOperation="source-over";}}));
    for(const k of CB_K)if(own(k)||up(k)){const [cx,bot,sc]=CB_LOT[k],n=caB(k,p.F[k]),[w,h]=dimOf(n,sc);caShadow(ctx,S,cx-w/2,bot+.5,w);put(n,cx-w/2,bot,sc);if(k==="shop"&&own(k)&&typeof stfDraw==="function")stfDraw({ctx,S,G,t,P,EX,cx,bot,w,h,lv:p.F.shop,rest:!(SH&&csIt(SH,"shop")),NIGHT,RAIN,LIGHTS});if(k==="clinic"&&n.startsWith("fu_")&&!(SH&&csIt(SH,"clinic"))){ctx.save();ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle="#1d7467";ctx.font=`700 ${5*S}px "Pixelify Sans","Chakra Petch",sans-serif`;ctx.fillText("CLINIC",cx*S,(bot-h*.672)*S);ctx.restore();}if(k==="airgym"&&own(k)&&typeof dsIn==="function")dsGlass(ctx,G,t,S,dsIn(G,campPeople(G),{two:true}),cx-w/2,bot-h,sc,caImg("fac_airgym"),NIGHT);LIGHTS.push([cx,bot-h*.4,26*sc,1],[cx,bot+4,20*sc,.7]);if(k==="kitchen"&&p.F.kitchen>=2)puffs(cx-w*.1,bot-h*.72,"#f4f4f4",2);if(k==="sauna")puffs(cx-w*.25,bot-h*.92,"#f4f4f4",2);}
    /* the running path up the hill leaves the picture at the far end, in front of the sauna */
    if(p.hill||up("hill")){const n=p.hill>=2?"trail":"fac_hill",sc=p.hill>=2?1.1:46/36,[w]=dimOf(n,sc);put(n,323-w,121,sc);}
    LIGHTS.push([183,100,20,.6],[264,132,34,.8],[296,100,22,.5]);
    if(p.lights)for(const px of [own("shop")?107:46])put("pole",px,124,.85,null,(w,h)=>LIGHTS.push([px+w/2,125-h+4,14,1.4],[px+w/2,134,40,1]));
    /* a second beam with two bags */
    const [bw,bh]=dimOf("beam"),bx0=243,bbot=150,bagX=j=>bx0+bw*(.5+(j-.5)*.36),hL=caBagHit(t,0,1),hR=caBagHit(t,1,1);
    EX.push({y:146,f:()=>{caShadow(ctx,S,bx0,bbot,bw);spr(ctx,"beam",bx0,bbot);}});
    for(let j=0;j<2;j++){const bx=bagX(j)-4,by=bbot-bh*.8;EX.push({y:146.5,f:()=>{let a=Math.sin(t/350+j+2)*(RAIN?.05:.024);if(!RAIN){if(hL!=null)a-=caBagSwing(hL-j*70)*[1,.45][j];if(hR!=null)a+=caBagSwing(hR-(1-j)*70)*[1,.45][1-j];}
      ctx.save();ctx.translate((bx+4)*S,by*S);ctx.rotate(a);ctx.translate(-(bx+4)*S,-by*S);spr(ctx,"bag_"+p.bags,bx,by+24,1);ctx.restore();if(!RAIN){if(j===0&&hL!=null)caBagStar(P,bx-.5,by+13,hL,1);if(j===1&&hR!=null)caBagStar(P,bx+8.5,by+13,hR,-1);}}});}
    /* hand wraps drying on a line */
    if(!own("shop"))EX.push({y:146,f:()=>{for(const x of [9,49]){P(x,124,1.8,22,"#3a2414");P(x,124,.7,22,"#a9764a");P(x-.6,123.4,3,1.2,"#3a2414");}for(let i=0;i<20;i++)P(10.5+i*2,126+Math.sin(i/19*Math.PI)*2.2,2.1,.5,"#f0e6d0");
      ["#e23b4e","#f7efe0","#3a78d8","#ffc93d","#e23b4e","#58b868"].forEach((col,i)=>{const x=13.5+i*6,y0=126.5+Math.sin((x-10)/39*Math.PI)*2.2,h=9+(i*5)%4;for(let j=0;j<h;j++){const sw=Math.sin(t/420+i*.9+j*.35)*(j/h)*(RAIN?1.8:1.1);P(x+sw,y0+j,3.2,1.1,col);P(x+sw,y0+j,.6,1.1,"rgba(255,255,255,.35)");if(j===h-1)P(x+sw,y0+j,3.2,.6,"rgba(0,0,0,.25)");}});}});
    {const n="track_"+p.track,i=caImg(n),[w,h]=dimOf(n),sx=i.naturalWidth*.12,sw=i.naturalWidth*.76,tw2=w*.76;ctx.imageSmoothingEnabled=true;for(let x=X0-2;x<320;x+=tw2-1)if(x>-tw2)ctx.drawImage(i,sx,0,sw,i.naturalHeight,Math.round(x*S),Math.round((180-h)*S),Math.round(tw2*S)+1,Math.round(h*S));}
    const low=["airgym","clinic","kitchen"].filter(own),BL={area:1,two:true,drill:[96,16,124],stu:[70,126,232,146],coach:[84,118,214,128],staff:[64,124,240,142],player:[86,128,214,142],dog:[30,156,290,166],hens:[222,164],ring:[-400,80],bag:[bagX(0)-19,bbot+1],bags:[[bagX(0)-19,bbot+1],[bagX(1)+19,bbot+1,1]],doors:low.map(k=>[CB_LOT[k][0],136]),extra:EX,
      pet:k=>({cat:[80,124,200,130],dog:[70,140,220,152],rooster:[190,136,240,150],turtle:[60,150,130,156],otter:[150,146,240,154]})[k],mood,phase:campPhase(),fbKey:"art"};
    if(typeof dsOn==="function"&&dsOn(G))BL.says=["Hup!","Go go!",...DS_SAY,"One more!"];
    if(RAIN){const xs=low.map(k=>CB_LOT[k][0]),a=low.length?[Math.min(...xs)-22,120,Math.max(...xs)+22,125]:[246,146,284,150];Object.assign(BL,{shelter:a,says:["Rain~","Soaked!","Wait it out"],coach:[a[0]-10,94,a[2]-10,97],staff:[a[0]-10,96,a[2]-10,99],player:[a[0]-10,96,a[2]-10,99]});}
    if(SH&&(BL.cheer=csCheer(SH,1)))BL.says=CS_SAY;if(window.__campEmpty)BL.empty=1;cv.__caBk=1;p.bk=1;BL.post=()=>{for(const e of EXL)e.f();EXL.length=0;if(NIGHT&&cam>=320&&typeof nfSnap==="function")nfSnap(ctx,S,t,1);caLight(ctx,S,t,mood,LIGHTS,p,XF);if(NIGHT)caFireflies(ctx,S,t,G);if(typeof yearFx==="function")yearFx(ctx,(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x)*S,Math.round(y)*S,Math.round(w)*S,Math.round(h)*S);},G,t);if(typeof stfSay==="function")stfSay(ctx,S,P,t);p.bk=0;};
    campYard(ctx,G,t,S,P,BL);}
  if(cam<=0&&pOld){/* the new camp left of the light, the old one right of it */const X=SH.t<SH.lt?-60:csEdge(SH),pn=p,side=(a,b,q)=>{p=q;caMod=q.top>=4;ctx.save();ctx.beginPath();ctx.moveTo((a+14.4)*S,0);ctx.lineTo((b+14.4)*S,0);ctx.lineTo((b-14.4)*S,180*S);ctx.lineTo((a-14.4)*S,180*S);ctx.closePath();ctx.clip();LIGHTS=SKYL.slice();EX=[];front();ctx.restore();};
    if(X<340)side(X,400,pOld);if(X>-20)side(-80,X,pn);p=pn;caMod=p.top>=4;csSweep(ctx,S,SH);}
  else if(cam<=0)front();else if(cam>=320)cbDraw();
  else{const v=(dx,f)=>{ctx.save();ctx.translate(Math.round(dx*S),0);ctx.beginPath();ctx.rect(0,0,320*S,180*S);ctx.clip();LIGHTS=SKYL.slice();EX=[];f();ctx.restore();};v(-cam,()=>{const pn=p;if(pOld){p=pOld;caMod=p.top>=4;}front();p=pn;caMod=p.top>=4;});v(320-cam,cbDraw);cbLeaves(ctx,S,t);}
  if(NIGHT&&typeof nfOver==="function"&&nfOn())nfOver(ctx,S,t,cam);
  if(SH&&!SH.hold){if(SH.lv&&cam<=0)csBadge(ctx,S,SH);if(SH.wt)csWinFx(ctx,S,SH,G);}
  return true;}
/* the bags answer the blow that lands: ms since the last fist or knee of whoever works this bag, null when nobody does */
function caBagHit(t,slot,area){if(typeof CAMP_FB==="undefined")return null;for(const id in CAMP_FB){const q=CAMP_FB[id];if(q.act!=="bag"||!q.here||q.slot!==slot||(q.ar||0)!==area||!(G&&G.F[id]))continue;
    const ph=hashStr(id)%997,d=(((t/150-2)%4)+4)%4*150;for(let k=0;k<4;k++){const c=t-d-k*600;if(Math.floor((c+ph)/1200)%4!==3)return d+k*600;}}return null;}
const caBagSwing=d=>d<0?0:.42*Math.exp(-d/330)*Math.sin(d/82);
function caBagStar(P,x,y,d,s){if(d<0||d>150)return;const r=d<60?2.6:3.6,c=d<60?"#ffffff":"#ffe36b";P(x-.6,y-r,1.2,r*2,c);P(x-r,y-.6,r*2,1.2,c);if(d>50){P(x-s*4,y-4,1,1,"#ffb03a");P(x-s*4.6,y+3,1,1,"#ffb03a");}}
function caShadow(ctx,S,x,bot,w){ctx.fillStyle="rgba(20,14,30,.28)";ctx.beginPath();ctx.ellipse((x+w/2)*S,(bot-1)*S,w/2*S*.9,2.2*S,0,0,7);ctx.fill();}
/* fireflies (Man 17 Dec: "มาบางคืนก็ได้ ไม่ต้องทุกคืน"): about one week in three, at night only — a dozen pixel lights drifting over the
   grass and the trees, each blinking on its own slow beat; off when the player has asked for calm effects */
function caFireflies(ctx,S,t,G){try{if(typeof pfxCalm==="function"&&pfxCalm())return;const wk=typeof gameWeek==="function"?gameWeek(G):1;
  if(mulberry32((G.seed||1)*13+wk*31)()>=.34)return;const r=mulberry32((G.seed||1)+wk),n=10+Math.floor(r()*6);ctx.save();
  for(let i=0;i<n;i++){const bx=r()*320,by=96+r()*70,sp=.00012+r()*.00018,ph=r()*6.28,bl=1800+r()*2200,bo=r()*bl;
    const x=bx+Math.sin(t*sp+ph)*14+Math.sin(t*sp*2.3+ph)*5,y=by+Math.sin(t*sp*1.7+ph*2)*7;
    const k=((t+bo)%bl)/bl,a=k<.55?Math.sin(k/.55*Math.PI):0;if(a<.08)continue;
    const X=Math.round(x)*S,Y=Math.round(y)*S;ctx.globalAlpha=.28*a;ctx.fillStyle="#b8ff6a";ctx.fillRect(X-S,Y-S,S*3,S*3);
    ctx.globalAlpha=a;ctx.fillStyle="#f4ffb0";ctx.fillRect(X,Y,S,S);}
  ctx.restore();}catch(e){}}
/* night / rain: a 320x180 light map in hard concentric bands (8 steps), darkness over the unlit parts, a warm wash over the lit ones.
   Rebuilt a few times a second (lamp flicker), reused in between. */
function caLight(ctx,S,t,mood0,LIGHTS,p,XF){let mood=mood0;const RAIN=mood==="rain";
  if(RAIN){ctx.fillStyle="rgba(210,220,240,.55)";const rr=mulberry32(5);for(let i=0;i<170;i++){const x=(rr()*360+t/6)%360-20,y=((rr()*200)+t/3.2)%200-10;ctx.fillRect(Math.round((x-y*.15)*S),Math.round(y*S),S,4*S);}
    const sp=mulberry32(9);for(let i=0;i<26;i++){const x=sp()*320,y=110+sp()*68,ph=((t/300)+sp())%1;if(ph<.35){ctx.fillStyle=`rgba(220,230,250,${.7-ph*2})`;ctx.fillRect(Math.round((x-ph*4)*S),Math.round(y*S),S,S);ctx.fillRect(Math.round((x+ph*4)*S),Math.round(y*S),S,S);}}}
  caWash(ctx,S,mood,XF);
  let amt=1;if(XF){if(caDim(mood)){if(!caDim(XF.p))amt=XF.e;}else if(caDim(XF.p)){mood=XF.p;amt=1-XF.e;}} /* darkness comes and goes with the sky */
  const NIGHT=mood==="night";if(!caDim(mood))return;
  const cv=ctx.canvas,c0=cv.__ca||(cv.__ca={}),c=p.bk?c0.bk||(c0.bk={}):c0,key=mood+"|"+Math.floor(t/(XF?60:120));
  if(c.lightKey!==key){c.lightKey=key;if(p.lights&&!p.bk)LIGHTS.push([242,110,58,1.15]);
    const W=320,H=180,L=new Float32Array(W*H);
    const LN=LIGHTS.length;let li=-1;for(const [lx,ly,r,s0] of LIGHTS){const lk=caLamp(XF,mood0,++li,LN,t),s=s0*lk;if(s<=0)continue;const R=r*(1+.04*Math.sin(t/90+lx*3)),x0=Math.max(0,Math.floor(lx-R)),x1=Math.min(W-1,Math.ceil(lx+R)),y0=Math.max(0,Math.floor(ly-R)),y1=Math.min(H-1,Math.ceil(ly+R));
      for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const d=Math.hypot(x+.5-lx,(y+.5-ly)*1.15);if(d<R)L[y*W+x]+=(1-d/R)*s;}}
    const mk=()=>{const o=document.createElement("canvas");o.width=W;o.height=H;return o;};
    c.dark=c.dark||mk();c.warm=c.warm||mk();const dx=c.dark.getContext("2d"),wx=c.warm.getContext("2d"),di=dx.createImageData(W,H),wi=wx.createImageData(W,H);
    const base=(NIGHT?.62:.34)*amt,tint=NIGHT?[14,16,52]:[34,42,64];
    for(let i=0;i<W*H;i++){const q=Math.min(7,Math.floor(Math.pow(Math.min(1,L[i]),.85)*7+.0001))/7;
      di.data[i*4]=tint[0];di.data[i*4+1]=tint[1];di.data[i*4+2]=tint[2];di.data[i*4+3]=Math.round(255*base*(1-q));
      wi.data[i*4]=255;wi.data[i*4+1]=196;wi.data[i*4+2]=110;wi.data[i*4+3]=Math.round(255*(NIGHT?.16:.08)*q*(XF?Math.min(1,.35+amt):1));}
    dx.putImageData(di,0,0);wx.putImageData(wi,0,0);}
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(c.dark,0,0,320*S,180*S);ctx.globalCompositeOperation="lighter";ctx.drawImage(c.warm,0,0,320*S,180*S);ctx.restore();}

/* the button on the picture, and which yard everybody is in */
function cbBtn(G){if(!cbOn(G))return "";const b=!!UI.campBack,nw=!b&&cbSum(G)>((G.flags&&G.flags.cbSeen)||0),mini=!nw&&((G.flags&&G.flags.cbN)||0)>2;/* the word goes once the way is known, so the button hides less of the camp */return `<button class="cbgo${b?" b":""}${nw?" nw":""}${mini?" mini":""}" data-act="campback" aria-label="${b?"Back to the front yard":"See the back yard"}"><i aria-hidden="true"></i><span>${b?"Camp":"back of the camp"}</span></button>`;}
/* a walker who has no story of her own (the coach, trainers, pets) spends part of the time on each side: [how far in from the edge 0..1, facing left] or null when away */
function cbStay(L,k,t){if(!L.two)return [1,null];const P=104000,s=(t+k*17011)%P,a=P*.6,W=4200;if(!L.area){if(s>=a)return null;return s<W?[Math.max(.001,s/W),true]:a-s<W?[(a-s)/W,false]:[1,null];}if(s<a)return null;return s-a<W?[Math.max(.001,(s-a)/W),false]:P-s<W?[(P-s)/W,true]:[1,null];}
const cbX=(L,x,u)=>{const E=L.area?-22:338;return E+(x-E)*u;};
/* fighters choose for themselves: after a minute or so one walks off the edge of one picture and comes in on the other */
function cbArea(p,t,L,PPL){const FB=fbStore(L),id=p.f.id,st=FB[id]||(FB[id]={}),A=L.area?1:0;
  if(st.ar==null){st.ar=PPL.length>2&&p.pi%5%2===1?1:0;st.arE=t+30000+(hashStr(id)%50)*1000;}
  if(L.shelter||t<st.arE||st.act==="ring"&&t<st.end||typeof HD!=="undefined"&&HD.id===id)return st.ar;
  const to=1-st.ar,n=PPL.filter(q=>FB[q.f.id]&&(FB[q.f.id].ar||0)===to).length;if(st.act!=="go"&&n>=Math.max(1,Math.ceil(PPL.length*(to?.5:.7)))){st.arE=t+15000;return st.ar;}
  if(st.ar!==A){st.ar=A;st.pos=[A?-14:334,146+hashStr(id+Math.floor(t))%24];st.act=null;st.with=null;st.arE=t+45000+Math.random()*50000;return A;}
  if(st.act!=="go")Object.assign(st,{act:"go",end:Infinity,with:null,here:false,onTrack:false,at:[A?-18:338,150+hashStr(id)%22]});return st.ar;}
function cbGone(st,t){st.ar=1-(st.ar||0);st.act=null;st.end=0;st.pos=[st.ar?-14:334,st.pos[1]];st.arE=t+45000+Math.random()*50000;}
function cbGo(b){UI.campBack=!!b;if(b&&G&&G.flags){G.flags.cbSeen=cbSum(G);G.flags.cbN=Math.min(9,(G.flags.cbN||0)+1);}const e=document.querySelector(".cvbox>.cbgo");if(e)e.outerHTML=cbBtn(G);if(typeof startLoops==="function"&&JUICE_RM())startLoops();}
/* a sideways swipe on the picture does the same as the button */
if(typeof document!=="undefined"){let q=null;document.addEventListener("touchstart",e=>{const c=e.target&&e.target.closest&&e.target.closest(".camp-wrap .cvbox");q=c&&e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null;},{passive:true});
  document.addEventListener("touchend",e=>{const t=e.changedTouches[0],o=q;q=null;if(!o||!t||typeof HD!=="undefined"&&(HD.mode||HD.own)||!cbOn(G)||UI.modal||UI.scene)return;const dx=t.clientX-o[0],dy=t.clientY-o[1];if(Math.abs(dx)<48||Math.abs(dx)<Math.abs(dy)*2||(dx<0)===!!UI.campBack)return;cbGo(dx<0);AU.sfx("whup");buzz(8);},{passive:true});}
