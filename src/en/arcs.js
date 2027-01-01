/* v1.91.494 (Man, 15 Dec: "the big upgrade — keep it hidden until I release it"): the story told as Arcs, like a new region in Genshin.
   Arc 1 ก้าวแรกสู่แชมป์จังหวัด · Arc 2 ค่ายคู่แข่งที่แข็งแกร่ง (Golden Tiger) · Arc 3 การรุกรานจากพี่สาว (Vector) · Arc 4 ศึกชิงเจ้าสี่ภาค.
   Everything is read from the save (no new progress state), so old saves land in the right arc at once.
   - a full-screen card when an arc opens, and a recap + teaser when one ends
   - the story map (road of arcs and their steps, what to do next, a "go" button)
   - a goal chip on the home page
   - the girls' ages follow the arc, not the calendar (an anime cast does not turn 31 in year 11)
   - "ซีซัน" in the header instead of "ปีที่"
   - a level cap per arc (numbers waiting for Man's approval)
   Hidden behind UPG_LIVE; testers open it with #upgdev. */
const UPG_LIVE=true; /* v1.91.505 (Man, 18 Dec): every upgrade feature is live */
/* v1.91.627 (Man, 31 Dec: "set it to open on the 2nd"): Grandpa's dream stairs, 50 rings (dream.js + stair.js), open by themselves on 2 Jan 2027, 00:00 in Thailand; the popup is drpop.js */
const DREAM_AT=Date.UTC(2027,0,1,17),dreamNow=()=>typeof votNow==="function"?votNow():Date.now();
function dreamOn(){if(!upgOn())return false;if(dreamNow()>=DREAM_AT)return true;try{if(typeof location!=="undefined"&&/upgdev/.test(location.hash||""))localStorage.setItem("mtm_upgdev","1");return localStorage.getItem("mtm_upgdev")==="1";}catch(e){return false;}}
function upgOn(){if(typeof G!=="undefined"&&G&&G.casual)return false;if(typeof window!=="undefined"&&window.__upgOff)return false; /* tests of the classic story order */if(UPG_LIVE)return true;
  try{if(typeof location!=="undefined"&&/upgdev/.test(location.hash||""))localStorage.setItem("mtm_upgdev","1");return localStorage.getItem("mtm_upgdev")==="1";}catch(e){return false;}}
const UPG_MODAL={};
const saArcSeenK=(G,k)=>!!(G.seen&&G.seen[k]);
const saArcIn=(G,id)=>typeof inCamp==="function"?inCamp(G,id):!!(G.F[id]&&G.F[id].camp==="player");
const saArcTg=G=>(G.flags||{});
const saArcWins=G=>Math.max((G.ms&&G.ms.wins)||0,Object.values(G.F||{}).filter(f=>f&&f.camp==="player").reduce((n,f)=>n+((f.rec&&f.rec.w)||0),0));
const saArcPloyW=G=>typeof ployBeaten==="function"?ployBeaten(G):!!(((G.h2h||{}).ploy||{}).w>0);
const saArcLB=G=>{const L=Object.values(G.F||{}).filter(f=>f&&f.camp==="player"&&f.canon);return {n:L.filter(f=>(f.cap||20)>=25).length,all:Math.max(1,L.length)};};
/* Arc 1 is won (Man 16 Dec): beat Ploy and be province champion. Old saves already past it (Fah and Ploy at camp, or a later arc begun) count as won. */
const saArcProvT=G=>(G.honors||[]).some(h=>h.kind==="province"); /* G.titles logs every season's champions, ours or not */
/* v1.91.556 (Man 26 Dec): from year 2 beating Ploy is enough, in her duel or anywhere else — no more waiting for the next provincial final */
const saArc1Won=G=>!G||!G.F||(saArcPloyW(G)&&(saArcProvT(G)||(G.season||1)>=2))||(saArcIn(G,"fah")&&saArcIn(G,"ploy"))||saArcTg(G).tgAbs!=null||!!G.vec||!!G.region;
/* Arc 2 is won (Man 16 Dec): beat Golden Tiger in the showdown and Baiyok has walked out of their camp. Old saves already in Arc 3+ count as won. */
const saArc2Won=G=>!G||!G.F||(saArcTg(G).tgEnd==="won"&&typeof byFree==="function"&&byFree(G))||!!G.vec||!!G.region;
const saArcTgN=G=>{const F=saArcTg(G);return F.tgEnd?4:Math.min(4,(F.tgW||0)+(F.tgL||0));};
const saArcVecEnd=G=>!!(G.vec&&(G.vec.end||G.vec.legacy&&(saArcSeenK(G,"vec_after")||typeof arcDone==="function"&&arcDone(G,"vector")))); /* v1.91.567: the old Vector story never plays vec_after, so its Arc 3 stayed unfinished on the map */
const saArcVecN=G=>saArcVecEnd(G)?2:Math.min(2,((G.vec&&G.vec.done)||[]).length);
const saArcBelts=(G,r)=>{const b=G.region&&G.region.belts&&G.region.belts[r];return b?Object.values(b).filter(Boolean).length:0;};
/* v1.91.532: Arc 4's side roads on the map — each champion's own story, the top rope, the move-ins, the branches */
const saEpN=(G,r)=>{const E=typeof EPIC!=="undefined"&&EPIC[r],S=G.region&&G.region.ep&&G.region.ep[r],all=E?E.eps.length+1:6;return {all,n:S?Math.min(all,Object.keys(S.done||{}).filter(k=>S.done[k]).length+(S.fin?1:0)):0,fin:!!(S&&S.fin)};};
const saWayN=G=>typeof rwCount==="function"?rwCount(G):0,saJoinN=G=>Math.min(4,Object.keys((G.region&&G.region.joined)||{}).length),saBrN=G=>Math.min(4,Object.keys(G.branch||{}).length);
const saArcRg=(G,r)=>!!(G.region&&G.region.champ&&G.region.champ[r]&&G.region.champ[r].state==="won");
/* v1.91.557 (Man 26 Dec): Arc 4 is open-world — the four regions are four roads side by side (ln), not one queue */
const saRgBegun=G=>{const R=G.region;return !!R&&!!(R.first||R.trip||(R.edition||1)>1||Object.keys(R.arrived||{}).length||(R.cups||[]).length||SA_RG.some(r=>saArcBelts(G,r)));};
const SA_RG=["north","isan","central","south"];
const saRgOpen=(G,r)=>{try{return !!G.region&&G.region.galaDone!==0&&!!G.region.gala&&typeof REGION!=="undefined"&&REGION.regOpen(G,r);}catch(e){return false;}};
const saRgHint=r=>{try{return typeof REGION==="undefined"||!G.region||REGION.regOpen(G,r)?"Travel from the Four Regions tab":REGION.regNeed();}catch(e){return "";}};
/* the road the pin stands on: a title series or challenge first, then the booked trip, the last region travelled to, the fullest one, the first pick */
function saRgCur(G){const R=G.region;if(!R)return null;const C=R.champ||{},left=SA_RG.filter(r=>!saArcRg(G,r)),b=r=>saArcBelts(G,r);
  const go=r=>left.includes(r)?r:null,D=R.trip&&typeof ROAD_DEST!=="undefined"&&ROAD_DEST[R.trip.dest];
  return left.find(r=>(C[r]||{}).state==="series")||left.find(r=>(C[r]||{}).state==="letter")||go(D&&D.r)||go(R.last)||[...left].filter(b).sort((x,y)=>b(y)-b(x))[0]||go(R.first)||left[0]||null;}
/* each arc: title, a line, the art for its card, when it opens and ends, and its steps. Step kinds: 📘 story · 🥊 fight · 🏠 camp */
const rgAwOld=G=>typeof rgEd==="function"&&!!G.region&&rgEd(G)>1; /* a camp already past the first tournament */
const STORY_ARCS=[
 {n:1,title:"First Steps to Province Champion",sub:"A small village camp with a dream bigger than itself",bg:"bg_camp_day",art:["kati_fight_happy","fah_fight_angry"],col:"#e0453a",
  open:G=>true,done:G=>saArc1Won(G),
  nodes:[
   {k:"s",t:"Reopen the Sirichai camp",bg:"camp_day",done:G=>true},
   {k:"s",t:"Kati's dream",bg:"gymdusk",ev:"kati_why",done:G=>saArcSeenK(G,"kati_why"),hint:"Spend some time with Kati at camp"},
   {k:"f",t:"Win the first fight",bg:"ring",ev:"first_win",done:G=>saArcWins(G)>=1,hint:"Find a fight in the Fights tab",go:"fights"},
   {k:"s",t:"Meet a rival: Fah",bg:"market_morning",ev:"rival_meet",done:G=>saArcSeenK(G,"rival_meet")||saArcIn(G,"fah"),hint:"It happens on its own during the season"},
   {k:"s",t:"Mali joins the camp",bg:"camp_day",ev:"mali_meet",done:G=>saArcIn(G,"mali")||saArcSeenK(G,"mali_meet")&&!(G.flags||{}).maliSoon,hint:"Mali comes to the camp herself, once she has fought every fair she promised",go:"camp"},
   {k:"s",t:"Rin joins the camp",bg:"cafe",ev:"rin_meet",done:G=>saArcIn(G,"rin")||saArcSeenK(G,"rin_meet"),hint:"Rin comes to look at the camp herself. Then you can sign her",go:"camp"},
   {k:"f",t:"Pass the qualifiers",bg:"local",ev:"qual_result",done:G=>saArcSeenK(G,"qual_result"),hint:"Make the subdistrict ranking before the cut",go:"fights"},
   {k:"s",t:"The girl by the river",bg:"river",ev:"ploy_river",sp:1,done:G=>saArcSeenK(G,"ploy_river")||saArcIn(G,"ploy"),hint:"Happens by itself during the season"},
   {k:"f",t:"District bouts",bg:"district",ev:"district_mid",done:G=>saArcSeenK(G,"district_mid"),hint:"Climb the district ranking",go:"fights"},
   {k:"f",t:"Province semi-final",bg:"hall",ev:"semi_result",done:G=>saArcSeenK(G,"semi_result")||saArcProvT(G),hint:"The province final at year end",go:"fights"},
   {k:"f",t:"Win the provincial championship",w:2,bg:"final",ev:"final_result",done:G=>saArcProvT(G),hint:"Top the subdistrict → district → province final at year's end",go:"fights"},
   {k:"f",t:"Beat Ploy",bg:"final",ev:"night_final",w:2,done:G=>saArcPloyW(G),hint:"Meet Ploy in the province final at year end · lose, and try again next year",go:"fights"}],
  next:"The strongest camp in the region is watching us…"},
 {n:2,title:"The Mighty Rival Camp",sub:"Golden Tiger comes with a contract, money and heavier fists",bg:"bg_camp_night",art:["fah_fight_angry","npc_petchara"],col:"#d4a017",
  open:G=>saArc1Won(G)||saArcOpen(G,3),done:G=>saArc2Won(G),
  nodes:[
   {k:"s",t:"Fah moves to our camp",bg:"rooftop",ev:"fah_join",done:G=>saArcIn(G,"fah")||!!saArcTg(G).tgEnd,hint:"Your bond with Fah and the camp's results"},
   {k:"s",t:"Ploy joins the team",bg:"camp_day",ev:"ploy_join",done:G=>saArcIn(G,"ploy")||!!saArcTg(G).tgEnd,hint:"Ploy's story and her injured knee"},
   {k:"h",t:"Ploy heals and is ready to fight",bg:"gym",done:G=>!!saArcTg(G).tgEnd||saArcIn(G,"ploy")&&!(G.F.ploy&&G.F.ploy.injury>0)&&G.flags&&G.flags.ployJoinedAbs!=null,hint:"Let Ploy rest until she heals"},
   {k:"s",t:"Golden Tiger comes to challenge",bg:"camp_night",ev:"tg_gate",done:G=>saArcSeenK(G,"tg_gate")||!!saArcTg(G).tgEnd,hint:"Golden Tiger comes to you, after Fah moves in with us"},
   {k:"f",t:"Fah's contract fight",bg:"ring",ev:"tg_contract",done:G=>!!saArcTg(G).tgContract||!!saArcTg(G).tgEnd,hint:"Booked for you — see the Fights tab",go:"fights"},
   {k:"f",t:"Challenge bout 1",bg:"ring",done:G=>saArcTgN(G)>=1,hint:"Challenge bouts are booked for you",go:"fights"},
   {k:"f",t:"Challenge bout 2",bg:"district",done:G=>saArcTgN(G)>=2,hint:"Challenge bouts are booked for you",go:"fights"},
   {k:"s",t:"A smear against the camp",bg:"tvstudio",ev:"tg_smear",sp:1,done:G=>saArcSeenK(G,"tg_smear")||!!saArcTg(G).tgSmearDone||!!saArcTg(G).tgEnd,hint:"It will come on its own"},
   {k:"s",t:"Clear the camp's name",bg:"live_corner",ev:"tg_smear_end",done:G=>!!saArcTg(G).tgSmearDone||saArcSeenK(G,"tg_smear_end")||!!saArcTg(G).tgEnd,hint:"Answer the rumour the right way"},
   {k:"f",t:"Challenge bout 3",bg:"hall",done:G=>saArcTgN(G)>=3,hint:"Challenge bouts are booked for you",go:"fights"},
   {k:"f",t:"Challenge bout 4",bg:"gym_night",done:G=>saArcTgN(G)>=4,hint:"Challenge bouts are booked for you",go:"fights"},
   {k:"s",t:"The showdown challenge",bg:"letter",ev:"tg_final",done:G=>saArcSeenK(G,"tg_final")||!!saArcTg(G).tgEnd,hint:"Comes after all four challenge bouts"},
   {k:"f",t:"Beat Golden Tiger · the 3 vs 3 showdown",bg:"final",ev:"tg_after",w:2,done:G=>saArcTg(G).tgEnd==="won"||!!G.vec,hint:"Win two of three · lose, and they challenge again next year",go:"train"},
   {k:"s",t:"Baiyok leaves Golden Tiger",bg:"night",ev:"by_leave",done:G=>(typeof byFree==="function"&&byFree(G))||!!G.vec,hint:"Comes on its own after beating Golden Tiger"}],
  next:"A silver van parks outside the camp… someone's big sister is here"},
 {n:3,title:"The Older Sister's Invasion",sub:"Pailin comes to take Ploy to Vector — meaning well",bg:"bg_vector_lab",art:["pailin_fight_happy","ploy_fight_angry"],col:"#2f62c8",
  open:G=>!!G.vec||saArcOpen(G,4),done:G=>saArcVecEnd(G)||saArcOpen(G,4),
  nodes:[
   {k:"s",opt:1,t:"Baiyok joins the camp (if close enough)",bg:"gym",done:G=>saArcIn(G,"prod_B"),hint:"Visit Baiyok often after she leaves Golden Tiger"},
   {k:"s",t:"Pailin arrives",bg:"camp_day",ev:"vec_arrive",done:G=>saArcSeenK(G,"vec_arrive")||saArcVecEnd(G),hint:"Happens on its own while Ploy is at camp"},
   {k:"f",t:"Vector challenge · bout 1",bg:"ring",done:G=>saArcVecN(G)>=1,hint:"The fights are booked for you — see the Fights tab",go:"fights"},
   {k:"s",t:"The sisters' home",bg:"camp",ev:"vec_home",done:G=>saArcSeenK(G,"vec_home")||saArcVecEnd(G),hint:"Happens on its own while Ploy is at camp"},
   {k:"s",t:"Visit the Vector lab",bg:"vector_lab",ev:"vec_lab",done:G=>saArcSeenK(G,"vec_lab")||saArcVecEnd(G),hint:"Happens on its own while Ploy is at camp"},
   {k:"f",t:"Vector challenge · bout 2",bg:"night",done:G=>saArcVecN(G)>=2,hint:"The fights are booked for you — see the Fights tab",go:"fights"},
   {k:"s",t:"Vector's offer",bg:"camp",ev:"vec_offer",sp:1,done:G=>saArcSeenK(G,"vec_offer")||saArcVecEnd(G),hint:"Happens on its own while Ploy is at camp"},
   {k:"s",t:"The stormy night",bg:"camp_rain",ev:"vec_storm",sp:1,done:G=>saArcSeenK(G,"vec_storm")||saArcVecEnd(G),hint:"Happens on its own while Ploy is at camp"},
   {k:"s",t:"The sisters' mother",bg:"camp_day",ev:"vec_mom",sp:1,done:G=>saArcSeenK(G,"vec_mom")||saArcVecEnd(G),hint:"Happens on its own while Ploy is at camp"},
   {k:"h",t:"Ploy's heart is with our camp",bg:"river_dawn",done:G=>!!(G.vec&&((G.vec.stay||0)>=60||G.vec.end)),prog:G=>G.vec?`${Math.round(G.vec.stay||0)}/60`:"",frac:G=>G.vec?Math.min(1,(G.vec.stay||0)/60):0,hint:"Spend time with Ploy so she can be herself at our camp"},
   {k:"f",t:"Set the sisters' bout",bg:"letter",done:G=>!!(G.vec&&(G.vec.finOn||G.vec.end)),hint:"Can be set once Ploy is ready and free"},
   {k:"s",t:"The night before",bg:"backstage",ev:"vec_eve",done:G=>saArcSeenK(G,"vec_eve")||saArcVecEnd(G),hint:"Comes by itself the night before the bout"},
   {k:"f",t:"Beat Pailin and Vector · Korat stadium",bg:"final",ev:"vec_after",w:2,done:G=>saArcVecEnd(G),hint:"Get Ploy as ready as she can be",go:"train"}],
  next:"A letter from the Four Regions Muay Thai Association… each region's champion is waiting"},
 {n:4,title:"Four Regions Championship",sub:"North, Isan, Central, South — four champions, four rings, one throne",bg:"bg_naka_underground",art:["baibua_fight_happy","tabtim_fight_happy","alicia_fight_happy","chaba_fight_happy"],col:"#7a3fd0",fork:1,
  open:G=>!!G.region,done:G=>!!(G.region&&G.region.final&&G.region.final.won&&(G.region.award||rgAwOld(G))), /* v1.91.544: the chapter ends with the award ceremony */
  nodes:[
   {k:"s",t:"Four Regions opening gala",bg:"hall",ev:"@gala",done:G=>!!(G.region&&G.region.gala&&G.region.galaDone!==0),at:[0,.5],hint:"Held in Bangkok · the whole camp is invited"},
   {k:"h",at:[1,.5],t:"Pick your first region",bg:"river_bike",done:G=>saRgBegun(G),hint:"Pick the first champion you want to meet. Coach Daeng suggests having someone at Lv.18 or above",go:"region"},
   {k:"h",at:[1,.84],opt:1,g:"Limit break",t:"Limit break · training away from camp",bg:"mountain",w:2,done:G=>saArcLB(G).n>=saArcLB(G).all,prog:G=>{const L=saArcLB(G);return `${L.n}/${L.all}`;},frac:G=>{const L=saArcLB(G);return L.n/L.all;},hint:"Once every stat is 20, send her to train away from camp from the Characters tab · her ceiling rises to 25",go:"people"},
   {k:"f",g:"the North",ln:"north",bg:"night_north",t:"Province belts · North",w:4,done:G=>saArcBelts(G,"north")>=4||saArcRg(G,"north"),prog:G=>`${Math.min(4,saArcBelts(G,"north"))}/4`,frac:G=>Math.min(4,saArcBelts(G,"north"))/4,get hint(){return saRgHint("north");},go:"region"},
   {k:"f",g:"the North",ln:"north",bg:"night_north",t:"Northern champion · Baibua",w:2,ev:"@cup:north",done:G=>saArcRg(G,"north"),hint:"Win all four belts and the title challenge arrives",go:"region"},
   {k:"h",opt:1,side:1,g:"the North",ln:"north",bg:"night_north",t:"Jin Long's Shadow",done:G=>saEpN(G,"north").fin,prog:G=>{const E=saEpN(G,"north");return `${E.n}/${E.all}`;},frac:G=>{const E=saEpN(G,"north");return E.n/E.all;},hint:"Baibua's story opens after the trip where she asks for help. Provinces with a story waiting carry a 📜 tag on the travel page",go:"region"},
   {k:"f",g:"Isan",ln:"isan",bg:"temple_dusk",t:"Province belts · Isan",w:4,done:G=>saArcBelts(G,"isan")>=4||saArcRg(G,"isan"),prog:G=>`${Math.min(4,saArcBelts(G,"isan"))}/4`,frac:G=>Math.min(4,saArcBelts(G,"isan"))/4,get hint(){return saRgHint("isan");},go:"region"},
   {k:"f",g:"Isan",ln:"isan",bg:"temple_dusk",t:"Isan champion · Tabtim",w:2,ev:"@cup:isan",done:G=>saArcRg(G,"isan"),hint:"Win all four belts and the title challenge arrives",go:"region"},
   {k:"h",opt:1,side:1,g:"Isan",ln:"isan",bg:"temple_dusk",t:"Korat Blood",done:G=>saEpN(G,"isan").fin,prog:G=>{const E=saEpN(G,"isan");return `${E.n}/${E.all}`;},frac:G=>{const E=saEpN(G,"isan");return E.n/E.all;},hint:"Tabtim's story opens after the trip where she asks for help. Provinces with a story waiting carry a 📜 tag on the travel page",go:"region"},
   {k:"f",g:"the Central Plains",ln:"central",bg:"ayutthaya",t:"Province belts · Central",w:4,done:G=>saArcBelts(G,"central")>=4||saArcRg(G,"central"),prog:G=>`${Math.min(4,saArcBelts(G,"central"))}/4`,frac:G=>Math.min(4,saArcBelts(G,"central"))/4,get hint(){return saRgHint("central");},go:"region"},
   {k:"f",g:"the Central Plains",ln:"central",bg:"ayutthaya",t:"Central champion · Alicia",w:2,ev:"@cup:central",done:G=>saArcRg(G,"central"),hint:"Win all four belts and the title challenge arrives",go:"region"},
   {k:"h",opt:1,side:1,g:"the Central Plains",ln:"central",bg:"ayutthaya",t:"The princess who chooses",done:G=>saEpN(G,"central").fin,prog:G=>{const E=saEpN(G,"central");return `${E.n}/${E.all}`;},frac:G=>{const E=saEpN(G,"central");return E.n/E.all;},hint:"Alicia's story opens after the trip where she asks for help. Provinces with a story waiting carry a 📜 tag on the travel page",go:"region"},
   {k:"f",g:"the South",ln:"south",bg:"phuket_beach",t:"Province belts · South",w:4,done:G=>saArcBelts(G,"south")>=4||saArcRg(G,"south"),prog:G=>`${Math.min(4,saArcBelts(G,"south"))}/4`,frac:G=>Math.min(4,saArcBelts(G,"south"))/4,get hint(){return saRgHint("south");},go:"region"},
   {k:"f",g:"the South",ln:"south",bg:"phuket_beach",t:"Southern champion · Chaba",w:2,ev:"@cup:south",done:G=>saArcRg(G,"south"),hint:"Win all four belts and the title challenge arrives",go:"region"},
   {k:"h",opt:1,side:1,g:"the South",ln:"south",bg:"phuket_beach",t:"The White Bear of the Andaman",done:G=>saEpN(G,"south").fin,prog:G=>{const E=saEpN(G,"south");return `${E.n}/${E.all}`;},frac:G=>{const E=saEpN(G,"south");return E.n/E.all;},hint:"Chaba's story opens after the trip where she asks for help. Provinces with a story waiting carry a 📜 tag on the travel page",go:"region"},
   {k:"h",at:[1,.16],opt:1,side:1,g:"The Way of Her Fists",t:"The Top Rope",bg:"temple_dusk",done:G=>saWayN(G)>=8,prog:G=>`${saWayN(G)}/8`,frac:G=>saWayN(G)/8,hint:"The story of women and the boxing ring. It moves along by itself on trips and at camp; the last part comes after the Naka League night"},
   {k:"h",at:[5,.84],opt:1,side:1,g:"Champions join",t:"Four champions move in",bg:"camp_day",sp:1,done:G=>saJoinN(G)>=4,prog:G=>`${saJoinN(G)}/4`,frac:G=>saJoinN(G)/4,hint:"Win her cup, finish her story and get close enough, and she will ask to join your camp herself"},
   {k:"s",at:[5,.5],g:"Naka League",t:"The black letter from the Naka League",bg:"letter",sp:1,done:G=>!!(G.region&&G.region.final),hint:"Opens once you hold all four regional titles"},
   {k:"f",at:[6,.5],g:"Naka League",t:"Underground 5 vs 5 · face Ladda",bg:"gang_hideout",sp:1,w:3,done:G=>!!(G.region&&G.region.final&&G.region.final.won),frac:G=>{const F=G.region&&G.region.final;if(!F||!F.cur)return 0;return Math.min(.9,Object.values(F.cur).filter(x=>x==="W").length/3);},hint:"Ready a team of 5 · win 3 of 5",go:"fights"},
   {k:"s",at:[7,.5],g:"Naka League",t:"Four Regions award ceremony",bg:"hall",done:G=>!!(G.region&&(G.region.award||rgAwOld(G))),hint:"The Four Regions Muay Thai Association will come to the camp after you beat the Naka League"},
   {k:"h",at:[7,.84],opt:1,side:1,g:"After the Naka League",t:"Sirichai branches in four regions",bg:"camp_buatasao",sp:1,done:G=>saBrN(G)>=4,prog:G=>`${saBrN(G)}/4`,frac:G=>saBrN(G)/4,hint:"Finish a champion's story and you can open a branch in her region at Camp ▸ Branches",go:"camp"}],
  next:"The international stage is waiting… coming soon"},
 {n:5,title:"International",sub:"Endgame · coming soon",soon:1,col:"#5a5a72"}]; /* Man: Arc 5 is the endgame — no Arc 6 tab */
/* what a locked arc still needs (for its locked card and the home chip) */
function saArcReq(G,n){if(n===4){if(typeof regionOn==="function"&&!regionOn())return {soon:1,rows:[]};
    const V=G.vec;return {rows:[{t:"Finish Arc 3",ok:saArcDone(G,3)},...(V&&!V.legacy&&V.end==="loan"&&!V.end2?[{t:"Ploy is back at the camp",ok:false}]:[])]};} /* v1.91.553: one condition, like the letter (regionReady) */
  return {rows:[{t:`Finish Arc ${n-1}`,ok:saArcDone(G,n-1)}]};}
function saArcOpen(G,n){const A=STORY_ARCS[n-1];return !!(A&&!A.soon&&A.open(G));}
function saArcDone(G,n){const A=STORY_ARCS[n-1];return !!(A&&!A.soon&&A.done(G));}
/* the arc the player is in now: the highest one that is open */
function saCurArc(G){let c=1;for(const A of STORY_ARCS)if(!A.soon&&A.open(G))c=A.n;return c;}
/* each step's state: done (own test, or the whole arc is over, or a later story beat already happened), and how far along it is (0–1) */
function saArcSt(G,n){const A=STORY_ARCS[n-1];if(!A||!A.nodes||A.soon)return [];const over=A.done(G),open=A.open(G);
  const st=A.nodes.map(x=>{let d=false,f=0;try{d=(over&&!x.side&&!x.own)||(open&&!!x.done(G));if(!d&&open&&x.frac)f=clamp(+x.frac(G)||0,0,.99);}catch(e){}return {x,d,f};});
  for(let i=st.length-1,later=false;i>=0;i--){if(st[i].x.side)continue;if(st[i].d&&st[i].x.k!=="h")later=true;else if(later&&st[i].x.k==="s"){st[i].d=true;}}return st;}
/* the pin: the first unfinished main step after the furthest finished one (an older step left open — Ploy still hurt — no longer holds it back) */
function saArcPinI(st){if(st.some(o=>o.x.ln)){const k=st.findIndex(o=>o.x.ln),pre=st.findIndex((o,i)=>i<k&&!o.d&&!o.x.opt);if(pre>=0)return pre;
    if(st.some(o=>o.x.ln&&!o.d&&!o.x.opt)){const r=saRgCur(G),i=st.findIndex(o=>o.x.ln===r&&!o.d&&!o.x.opt);if(i>=0)return i;}return st.findIndex(o=>!o.d&&!o.x.opt);}
  let last=-1;st.forEach((o,i)=>{if(o.d&&!o.x.opt)last=i;});let i=st.findIndex((o,j)=>j>last&&!o.d&&!o.x.opt);if(i<0)i=st.findIndex(o=>!o.d&&!o.x.opt);return i;}
function saArcNext(G,n){const st=saArcSt(G,n),i=saArcPinI(st);return i>=0?st[i].x:null;}
function saArcProg(G,n){const st=saArcSt(G,n);if(!st.length)return 0;let w=0,g=0;for(const o of st){if(o.x.side)continue;const k=o.x.w||1;w+=k;g+=o.d?k:o.f*k;}return w?g/w:0;}
/* the whole story so far: every released arc, weighted by its steps */
function saStoryProg(G){let w=0,g=0;for(const A of STORY_ARCS){if(A.soon||!A.nodes)continue;const st=saArcSt(G,A.n);for(const o of st){if(o.x.side||(o.x.own&&!o.d&&A.done(G)))continue;const k=o.x.w||1;w+=k;g+=o.d?k:o.f*k;}}return w?g/w:0;}
const ARC_ICON={s:"📘",f:"🥊",h:"🏠"};
/* ---- ages follow the arc: Arc 1 as written, a year older each arc after (birthdays still happen, the number holds) ---- */
const ARC_AGE_ADD=[0,0,1,2,3,3,3];
const ARC_CAST=["kati","mali","rin","fah","ploy","prod_B","pailin","baibua","tabtim","alicia","chaba"];
function saArcAge(G,f){if(!f||!ARC_CAST.includes(f.id))return null;const base=(typeof PROFILES!=="undefined"&&PROFILES[f.id]&&PROFILES[f.id].age)||(typeof CANON_AGES!=="undefined"&&CANON_AGES[f.id]);
  if(!Number.isFinite(base))return null;return base+ARC_AGE_ADD[saCurArc(G)]||base;}
if(typeof syncFighterAges==="function"){const o=syncFighterAges;window.syncFighterAges=syncFighterAges=function(G){o.apply(this,arguments);try{if(upgOn())for(const f of Object.values(G.F||{})){const a=saArcAge(G,f);if(a!=null)f.age=a;}}catch(e){}};}
/* ---- level cap per arc (numbers pending Man's approval). Players already above it keep their level; XP banks until the next arc ---- */
const ARC_LV_CAP=[0,20,26,32,50,60,99];
const saArcCap=G=>ARC_LV_CAP[saCurArc(G)]||99;
/* stat ceiling follows the arc too (replaces the separate limit-break trip while the upgrade is on). Past 20 a point counts only LB_FIGHT in the ring.
   Only ever raises a fighter's ceiling: a save that already broke through to 25 keeps it. */
const ARC_ST_CAP=[0,20,20,20,25,25,25]; /* Man 16 Dec: Arc 4 → 25 through each girl's own limit-break trip; Arc 5 untouched until its story exists */
const saStatCap=G=>ARC_ST_CAP[saCurArc(G)]||20;
function saApplyStCap(G){if(!upgOn()||!G||!G.F)return;const c=saStatCap(G);if(c<=20)return;let n=0;
  for(const f of Object.values(G.F))if(f&&f.camp==="player"&&(f.cap||20)<c){f.cap=c;f.potential=Math.max(f.potential||14,c);n++;}
  if(n&&!(G.flags&&G.flags["stcap"+c])){(G.flags=G.flags||{})["stcap"+c]=1;try{G.log=G.log||[];G.log.push(`✦ Every fighter's stat ceiling rises to ${c} with the new Arc`);}catch(e){}}}
if(typeof gainXP==="function"){const ox=gainXP;window.gainXP=gainXP=function(G,f,x){if(!upgOn()||!f||f.camp!=="player"||!f.canon)return ox.apply(this,arguments);
  const cap=saArcCap(G);if(f.lvl>=cap){const need=xpNeed(f.lvl);f.xp=Math.min(need-1,(f.xp||0)+Math.max(0,x));f.xpGain=(f.xpGain||0)+x;f.lvCapped=1;return;}
  ox.apply(this,arguments);if(f.lvl>cap){/* one big gain can't jump the cap: give back the levels over it as banked XP */while(f.lvl>cap){f.lvl--;f.sp=Math.max(0,f.sp-SP_PER_LV(f));}f.xp=Math.min(xpNeed(f.lvl)-1,f.xp);f.lvCapped=1;}
  else f.lvCapped=f.lvl>=cap?1:0;};}
/* ---- the arc cards: full screen when an arc opens, a recap + teaser when one ends ---- */
function saArcCardHTML(m){const A=STORY_ARCS[m.n-1];if(!A)return "";const ended=!!m.end,N=STORY_ARCS[m.n];
  const art=(A.art||[]).map((k,i,L)=>`<img class="arcart a${L.length}-${i}" src="${ASSET}${k}.webp" alt="" onerror="this.remove()">`).join("");
  const steps=ended&&A.nodes?`<ul class="arcrecap">${A.nodes.filter(x=>{try{return !x.own||x.done(G);}catch(e){return true;}}).map(x=>`<li>${ARC_ICON[x.k]} ${esc(x.t)}</li>`).join("")}</ul>`:"";
  return `<div class="arccard${ended?" end":""}" style="--arc:${A.col}"><div class="arcbg" style="background-image:url(${ASSET}${A.bg||"bg_camp"}.webp)"></div>${art}
    <div class="arctxt"><span class="arcno">ARC ${A.n}${ended?" · complete":""}</span><h2>${esc(A.title)}</h2><p>${esc(ended?"Look how far you've come":A.sub)}</p>${steps}
    ${ended&&N?(saFreeMode(G)?`<p class="arcteaser">${esc(A.next||"")}</p><span class="arcnext">ARC ${N.n} ${esc(N.title)} · coming soon</span><p class="arcfree">You are now in <b>free mode</b> · keep training, fighting, climbing the Ladder and deepening bonds until the new Arc arrives</p>`:`<p class="arcteaser">${esc(A.next||"")}</p><span class="arcnext">Next · ARC ${N.n} ${esc(N.title)}</span>`):""}
    ${ended?"":`<p class="arcwhere">See where the story is with the map button on the Home camp picture</p>`}<div class="arcbtns"><button class="btn gold" data-act="arcmap" data-v="${ended&&N&&!N.soon?N.n:A.n}">Story map</button><button class="btn primary" data-act="closeModal">${ended?"Continue":"Let's go!"}</button></div></div></div>`;}
UPG_MODAL.arc=saArcCardHTML;
/* ---- the story map: a road of arcs; the current one open, its steps with what to do next ---- */
function saArcMapHTML(m){const cur=saCurArc(G),sel=m.n||cur,pc=v=>Math.round(v*100);
  const arcRow=A=>{const open=!A.soon&&A.open(G),done=!A.soon&&A.done(G),here=A.n===sel;const p=open?pc(saArcProg(G,A.n)):0;
    const lockTxt=A.soon?esc(A.sub):`Unlocks after Arc ${A.n-1}`;
    return `<button class="arcrow${here?" on":""}${open?"":" lock"}${done?" done":""}" data-act="arcmap" data-v="${A.n}" style="--arc:${A.col}" ${open?"":"disabled"} aria-label="ARC ${A.n} ${esc(A.title)} ${open?p+"%":lockTxt}">
      <span class="arcpin">${done?"✓":open?A.n:"🔒"}</span><span class="arcrt"><small>ARC ${A.n}${A.n===cur&&!done?" · now ":""}</small><b>${esc(A.title)}</b>${open?`<i class="arcbar"><u style="width:${done?100:p}%"></u></i>`:`<small class="arclk">${lockTxt}</small>`}</span>${open?`<span class="arcpc">${done?100:p}%</span>`:""}</button>`;};
  const A=STORY_ARCS[sel-1];let steps="",nDone=0,nAll=0;
  if(A&&!A.soon&&A.open(G)){const st=saArcSt(G,sel),nx=st.find(o=>!o.d);let g=null;nAll=st.length;nDone=st.filter(o=>o.d).length;
    steps=st.map(o=>{const x=o.x,d=o.d,me=o===nx,hide=x.sp&&!d&&!me;const pr=x.prog&&!d?x.prog(G):"";let h="";
      if(x.g&&x.g!==g){g=x.g;h=`<li class="arcg">${esc(g)}</li>`;}
      return h+`<li class="${d?"ok":me?"next":"wait"}${hide?" spoil":""}"><span class="arcni">${d?"✓":me?"📍":hide?"❔":ARC_ICON[x.k]}</span><span class="arcnt">${me?`<i class="archere">You are here</i>`:""}<b>${hide?"???":esc(x.t)}</b>${me&&x.hint?`<small>${esc(x.hint)}</small>`:""}${o.f>0&&!d?`<i class="arcmini"><u style="width:${pc(o.f)}%"></u></i>`:""}</span>${pr&&!hide?`<em>${pr}</em>`:""}${me&&x.go?`<button class="btn sm gold" data-act="arcgo" data-v="${x.go}">Go</button>`:""}</li>`;}).join("");}
  const tot=pc(saStoryProg(G)),ap=A&&!A.soon?pc(saArcProg(G,sel)):0;
  return `<div class="arcmap"><h2>📜 Story map</h2>
    <div class="arctot"><span>Whole story</span><i class="arcbar"><u style="width: ${tot}%"></u></i><b>${tot}%</b></div>
    <div class="arcroad">${STORY_ARCS.map(arcRow).join("")}</div>
    ${steps?`<section class="arcsteps" style="--arc:${A.col}"><div class="arcsh"><h3>ARC ${A.n} · ${esc(A.title)}</h3><b class="arcpc">${saArcDone(G,sel)?100:ap}%</b></div><p class="meta">${esc(A.sub)} · cleared ${nDone}/${nAll} steps</p><ol>${steps}</ol>
      ${saArcDone(G,sel)&&A.next?`<p class="arcteaser">${esc(A.next)}</p>`:""}</section>`:""}
    ${upgOn()?`<p class="meta arccap">Cap in the current Arc: Lv.${saArcCap(G)} · stats ${saStatCap(G)}</p>`:""}</div>
    <div class="mfoot"><button class="btn primary" data-act="closeModal">Close</button></div>`;}
UPG_MODAL.arcmap=saArcMapHTML;
/* (Man 18 Dec: "the story map matters — give it its own place; put it in the camp tab, it's half the camp's profile") a pixel scroll-map icon
   (UI icons are pixel art, no emoji) and a "new step" flag: the camp tab gets a dot when a story step was cleared since the map was last opened */
const SA_MAP_PX=typeof pxIcon==="function"?pxIcon(["..kkkkkkkk..",".kwppppppwk.",".kpppprpppk.",".kpprrpppdk.",".kpprpppppk.",".kppprrrppk.",".kpppppprpk.",".kpdpppprpk.",".kppppprrpk.",".kwppppppwk.","..kkkkkkkk.."],{k:"#3a2412",p:"#f1dca2",w:"#c9a25e",r:"#d8453a",d:"#4a8f5a"}).replace('class="pxi"','class="pxi mappx"'):"";
function saStepsDone(G){let n=0;const c=saCurArc(G);for(let i=1;i<=c;i++)n+=saArcSt(G,i).filter(o=>o.d).length;return n;}
function saMapNew(G){try{if(!upgOn()||!G||G.casual)return false;const n=saStepsDone(G);if(G.mapSeenN==null){G.mapSeenN=n;return false;}return n>G.mapSeenN;}catch(e){return false;}}
/* the home chip: the current arc and its next step, opens the map */
function saArcChipHTML(){if(!upgOn()||!G||G.casual)return "";const c=saCurArc(G),A=STORY_ARCS[c-1],nx=saArcNext(G,c);const pr=nx&&nx.prog?nx.prog(G):"",pc=saArcDone(G,c)?100:Math.round(saArcProg(G,c)*100);
  return `<button class="arcchip" data-act="arcmap" data-v="${c}" style="--arc:${A.col}"><span class="arcchip-n">${SA_MAP_PX}ARC ${c}</span><span class="arcchip-t"><b>${esc(A.title)}</b><i class="arcchip-bar" aria-hidden="true"><u style="width:${pc}%"></u></i><small>${nx?`Next: ${esc(nx.t)}${pr?` (${pr})`:""}`:(()=>{const N=STORY_ARCS[c];if(!N||N.soon)return esc(A.next||"Arc complete");const q=saArcReq(G,c+1);if(q.soon)return `Free mode · waiting for Arc ${c+1}`;const need=q.rows.filter(r=>!r.ok).map(r=>r.t);return need.length?`Unlock Arc ${c+1}: ${esc(need.join(" · "))}`:esc(A.next||"Arc complete");})()}</small></span><span class="arcchip-pc">${pc}%<small>Map ›</small></span></button>`;}
/* (UX pass) the story-map bar sits at the very top of the home page, above the camp picture */
/* (Man 16 Dec: "the Arc bar pulls the eye too much — let players open the map themselves") no story bar on the home page any more:
   the map is one tap away from the small map button on the camp picture (next to the camera) and from the camp menu */
if(typeof homeHTML==="function"){const oh=homeHTML;window.homeHTML=homeHTML=function(){const h=oh.apply(this,arguments);if(!upgOn()||!G||G.casual)return h;
  const btn=`<button class="campmap" data-act="arcmap" data-src="home" aria-label="Story map">${SA_MAP_PX}</button>`,item=`<button class="btn sm" data-act="arcmap" data-src="menu">${SA_MAP_PX} Story map</button>`;
  let out=h.replace('<button class="campcam"',btn+'<button class="campcam"');out=out.replace('<div class="cmenu" role="menu">','<div class="cmenu" role="menu">'+item);return out;};}
/* the camp tab: the story card sits right under the camp-level card, the camp's other "how far have we come" line */
if(typeof campHTML==="function"){const oc=campHTML;window.campHTML=campHTML=function(){const h=oc.apply(this,arguments);if(!upgOn()||!G||G.casual)return h;
  /* v1.91.517 (Man): no banner — one quiet line: how far the story is, and a button */
  const c=saCurArc(G),pc=saArcDone(G,c)?100:Math.round(saArcProg(G,c)*100),nw=saMapNew(G);
  const card=`<button class="btn storyln${nw?" new":""}" data-act="arcmap" data-src="camp" data-v="${c}">${SA_MAP_PX}<span>Story path</span><i class="sl-bar" aria-hidden="true"><u style="width: ${pc}%"></u></i><b class="num">${pc}%</b><em aria-hidden="true">▸</em>${nw?'<i class="sl-dot"></i>':""}</button>`;
  const i=h.indexOf("</section>");return i<0?h:h.slice(0,i+10)+card+h.slice(i+10);};}
/* a "📘 ARC n" tag on story bookings and offers — opens the map */
function saStoryTagHTML(b){return "";try{if(!upgOn()||!G||G.casual||!b)return "";const o=G.F[b.b];if(!(b.tg||b.vc||b.region||b.tier==="tigerfin"||(o&&saStoryOpp(G,o))))return "";const c=saCurArc(G);
  return `<button class="bkstory" data-act="arcmap" data-v="${c}" style="--arc:${STORY_ARCS[c-1].col}">📘 ARC ${c} · story fight</button>`;}catch(e){return "";}}
/* show the cards once, when the camp screen is free; an old save is told which arc it is in once, and earlier endings are skipped */
function saArcTick(){if(!upgOn()||typeof G==="undefined"||!G||G.casual||G.ended||UI.scene||UI.modal||UI.fight||UI.montage||UI.creator||UI.chat||UI.title||onStage())return;/* v1.91.620: not under a car trip or a minigame */
  if(typeof obOpen==="function"&&!obOpen("news"))return;const c=saCurArc(G);
  if(G.arcSeen==null){G.arcSeen=0;G.arcEnd={};for(const A of STORY_ARCS)if(!A.soon&&A.n<c&&A.done(G))G.arcEnd[A.n]=1;}
  G.arcEnd=G.arcEnd||{};
  for(const A of STORY_ARCS){if(A.soon||G.arcEnd[A.n])continue;if(A.done(G)){G.arcEnd[A.n]=1;try{save();}catch(e){}UI.modal={type:"arc",n:A.n,end:1};render();return;}}
  if(G.arcSeen<c){G.arcSeen=c;try{save();}catch(e){}UI.modal={type:"arc",n:c};render();try{AU.sfx&&AU.sfx("level");}catch(e){}}}
if(typeof setInterval!=="undefined"&&typeof document!=="undefined")setInterval(()=>{try{saArcTick();}catch(e){}},3000);
if(typeof ACT!=="undefined"){
  ACT.arcmap=d=>{UI.arcFrom=(d&&d.src)||"other";try{G.mapSeenN=saStepsDone(G);save();}catch(e){}UI.modal={type:"arcmap",n:+((d&&d.v)||0)||saCurArc(G)};render();};
  ACT.arcgo=d=>{UI.modal=null;if(d.v==="region"){UI.tab="fights";UI.fsub="region";}else UI.tab=d.v||"home";render();};}
/* ---- "ซีซัน" in the header ---- */
const seasonWord=()=>upgOn()?"Season":"Year";
if(typeof module!=="undefined")module.exports={STORY_ARCS,saCurArc,saArcCap};
/* ---- farming goals between arcs: five more achievement badges (same wall, same stardust per level) ---- */
const SA_GIRLS=["kati","mali","rin","fah","ploy","prod_B","pailin","baibua","tabtim","alicia","chaba"];
if(typeof ACHV!=="undefined"&&upgOn())ACHV.push(
 ["cardlv","⭐","Card crafter","Cards raised to Lv.3",[1,3,5,10,15,20,30,40,50,60],()=>Object.values(G.cards||{}).filter(c=>(c.lv||1)>=3&&!c.ag).length],
 ["heart","💗","Full hearts","Total heart levels of the girls",[10,25,50,75,100,130,160,200,250,300],()=>SA_GIRLS.reduce((n,id)=>n+(G.F[id]&&typeof hAt==="function"?(hAt(G,id)||0):0),0)],
 ["outfit","👗","Camp fashion","Outfits unlocked",[1,2,3,5,7,9,11,13,15,18],()=>typeof OUTFITS==="undefined"?0:Object.values(OUTFITS).filter(o=>{try{return o.need&&o.need(G);}catch(e){return false;}}).length],
 ["belt","🏅","Full belt set","Belts the camp has won",[1,2,3,5,8,12,16,20,25,30],M=>Math.max(M.beltsEver||0,Object.values(G.venueBelts||{}).reduce((n,ds)=>n+Object.values(ds).filter(b=>G.F[b.id]&&G.F[b.id].camp==="player").length,0)+(G.titles||[]).length)],
 ["ladder","🌟","Grandpa's Dream Stairs","Highest floor cleared",[1,5,10,15,20,25,30,35,40,50],()=>Math.max((G.dstair&&G.dstair.best)||0,(G.ladder&&G.ladder.best)||0)]);

/* ---- world difficulty (Man 16 Dec: "one difficulty for the whole world"), like Genshin's World Level ----
   One setting for the save (G.wdiff — not the game difficulty G.diff), changed from Settings or the regional tab. It moves the story opponents only — rival heroines while they are
   rivals (Arc 1), Golden Tiger (Arc 2), Vector and Pailin (Arc 3), and the regional chapter (Arc 4, in region.js: belts, champions, Naka).
   Ordinary league bouts, rankings and weekly purses are left alone so the economy does not move. ท้าทาย = the game as it is today. */
const SA_DIFF={easy:{n:"Normal",ic:"🌱",d:"Softer story opponents · good for following the story"},mid:{n:"Challenge",ic:"🔥",d:"The standard difficulty"},hard:{n:"Master",ic:"👑",d:"Tougher story opponents · regional wins earn a crown"}};
const SA_DIFF_STORY={easy:-.3,mid:0,hard:.3}; /* Arcs 1–3 (Arc 4 uses ±0.5 in region.js) */
/* world difficulty lives in G.wdiff — G.diff is the game's own easy/normal/hard (cozy mode, income, rivals) and must never be overwritten;
   until the player picks one, it follows the game difficulty */
const saWorldD=G=>G?(SA_DIFF[G.wdiff]?G.wdiff:G.diff==="easy"?"easy":G.diff==="hard"?"hard":"mid"):"mid";
const saDiffK=G=>upgOn()&&G?saWorldD(G):"mid";
function saStoryOpp(G,f){if(!f||f.camp==="player"||f.rgT!=null||f.nlT!=null||/^(rg_|nl_|q_lad|rgt_)/.test(f.id||""))return false;
  if(typeof tgIsGT==="function"&&tgIsGT(f))return true;if(f.id==="vector_A"||f.id==="vector_B"||f.id==="pailin")return true;return !!f.canon;}
function saDiffView(f,d){const v=Object.create(f);v.a={};for(const k in f.a)v.a[k]=Math.max(1,f.a[k]+d);v.__base=f.__base||f;return v;}
if(typeof newFight==="function"){const o=newFight;window.newFight=newFight=function(fa,fb,opt){try{if(upgOn()&&typeof G!=="undefined"&&G&&!G.casual){const d=SA_DIFF_STORY[saDiffK(G)];
  if(d){if(fa&&fa.camp==="player"&&saStoryOpp(G,fb))fb=saDiffView(fb,d);else if(fb&&fb.camp==="player"&&saStoryOpp(G,fa))fa=saDiffView(fa,d);}}}catch(e){}return o.call(this,fa,fb,opt);};}
function saDiffHTML(){if(!upgOn()||typeof G==="undefined"||!G||G.casual)return "";const k=saDiffK(G),lock=typeof rgTierLock==="function"&&G.region&&rgTierLock(G);
  return `<details class="pfold setfold" name="set" ${UI.setF==="diff"?"open":""} ontoggle="if(this.open)UI.setF='diff';else if(UI.setF==='diff')UI.setF=null"><summary>World difficulty <small>${SA_DIFF[k].n}</small></summary><div class="sets"><div class="sadiff">${Object.entries(SA_DIFF).map(([t,T])=>`<button class="rg-tb${t===k?" on":""}" data-act="sadiff" data-v="${t}" ${lock&&t!==k?"disabled":""} aria-pressed="${t===k}"><span>${T.ic}</span><b>${T.n}</b><small>${T.d}</small></button>`).join("")}</div>
   <small class="meta">${lock?"🔒 Can change after the booked trip or title series":"Applies to story fights in every Arc · regular league bouts stay the same"}</small></div></details>`;}
if(typeof settingsHTML==="function"){const o=settingsHTML;window.settingsHTML=settingsHTML=function(){const h=o.apply(this,arguments);let x="";try{x=saDiffHTML();}catch(e){}if(!x)return h;return h.replace("<!--diff-->",()=>x);};}
if(typeof ACT!=="undefined")ACT.sadiff=d=>{if(!upgOn()||!G||!SA_DIFF[d.v])return;if(typeof rgTierLock==="function"&&G.region&&rgTierLock(G))return;G.wdiff=d.v;if(G.region)G.region.tier=d.v;save();toast(`Difficulty: ${SA_DIFF[d.v].ic} ${SA_DIFF[d.v].n}`);render();};

/* Fah and Ploy come to our camp only after Arc 1 is won (Man 16 Dec: "otherwise they join and then we fight them — that's odd").
   Their join scenes and the year-2 District Cup (where they are on Golden Tiger's team) wait for it while the upgrade is on.
   A player who loses the province final tries again the next year; the Cup is skipped when Arc 1 is won after year 1. */
const SA_JOIN_GATE=["fah_join","ploy_join","cup_fah_out","ploy_injury"]; /* ploy_injury starts her road to our gate (she is hurt and stops fighting) — before Arc 1 is won it would leave her unbeatable */
if(typeof EVENTS!=="undefined")for(const e of EVENTS){if(!e||!SA_JOIN_GATE.includes(e.id)||e.__saGate)continue;const w=e.when;e.__saGate=1;e.when=G=>{if(upgOn()&&!G.casual&&!saArc1Won(G))return false;return w(G);};}
/* Man 17 Dec: Arc 2 follows straight on — Fah comes to us right after Arc 1, Ploy right after her, and the Golden Tiger story runs at once
   (no waiting for year 2's District Cup, bond 40 or year 3). Upgrade only; the old paths still work as before. */
const saA1At=G=>{if(!saArc1Won(G))return null;G.flags=G.flags||{};if(G.flags.saA1W==null)G.flags.saA1W=typeof absWeek==="function"?absWeek(G):0;return G.flags.saA1W;};
const saFast=G=>upgOn()&&G&&!G.casual&&G.F;
const SA_FAST={
 fah_trainer:G=>{const a=saA1At(G);return a!=null&&fahRival(G)&&G.F.fah.met&&absWeek(G)>=a+1;},
 /* Man 17 Dec: on this path Fah walked out on Golden Tiger herself — no ฿60,000 buyout (she would otherwise land when cash is thin) */
 fah_join:G=>{const a=saA1At(G);const ok=a!=null&&!!G.seen.fah_trainer&&fahRival(G)&&absWeek(G)>=a+3&&absWeek(G)>=((G.flags||{}).fahRetry||0);if(ok){G.flags=G.flags||{};G.flags.fahFree=1;}return ok;},
 ploy_injury:G=>{const F=G.flags||{};return saA1At(G)!=null&&ployRival(G)&&G.F.ploy.met&&inCamp(G,"fah")&&F.fahJoinedAbs!=null&&absWeek(G)>=F.fahJoinedAbs+3&&!F.ployV&&G.week>=2&&G.week<=40;}};
if(typeof EVENTS!=="undefined")for(const e of EVENTS){if(!e||!SA_FAST[e.id]||e.__saFast)continue;const w=e.when,f=SA_FAST[e.id];e.__saFast=1;e.when=G=>{if(saFast(G)){try{if(f(G))return true;}catch(x){}}return w(G);};}
/* the Arc 2 chain jumps the queue of small scenes (pets, memories) — on the retest it waited up to 18 weeks behind them */
const SA_FAST_PRI=["fah_trainer","fah_join","ploy_injury","ploy_visit2","ploy_visit3","ploy_join","tg_gate"];
if(typeof EVENTS!=="undefined"&&upgOn())for(const e of EVENTS)if(e&&SA_FAST_PRI.includes(e.id))e.pri=Math.max(e.pri||0,4);
/* Golden Tiger runs ~2.2× faster (1.7 until v1.91.557) on the upgrade: challenges every ~4 weeks, the showdown ~20 weeks in, and the showdown may land up to week 41
   (still clear of the provincial semis in week 44) so it closes inside the same year */
const SA_TG_PACE=2.2;
if(typeof tgT==="function"){const o=tgT;window.tgT=tgT=function(G){const t=o.apply(this,arguments);return t>0&&saFast(G)?Math.floor(t*SA_TG_PACE):t;};}
if(typeof EVENTS!=="undefined")for(const e of EVENTS){if(!e||e.id!=="tg_final"||e.__saFast)continue;const w=e.when;e.__saFast=1;
  e.when=G=>{if(saFast(G)&&G.week>37&&G.week<=41){const W=G.week;try{G.week=37;return w(G);}finally{G.week=W;}}return w(G);};}
if(typeof cupWeekly==="function"){const o=cupWeekly;window.cupWeekly=cupWeekly=function(G){if(upgOn()&&G&&!G.casual&&!G.cup&&!saArc1Won(G))return;return o.apply(this,arguments);};}

/* Arc 2 gates (Man 16 Dec): Baiyok leaves Golden Tiger only after they are beaten; Pailin (Arc 3) comes only once Arc 2 is won.
   A lost showdown is no longer the end: the next season Golden Tiger challenges again (from week 3), until we win. */
if(typeof EVENTS!=="undefined")for(const e of EVENTS){if(!e||e.id!=="by_leave"||e.__saGate2)continue;const w=e.when;e.__saGate2=1;e.when=G=>{if(upgOn()&&!G.casual&&G.flags&&G.flags.tgAbs!=null&&G.flags.tgEnd!=="won")return false;return w(G);};}
if(typeof vecWeekly==="function"){const o=vecWeekly;window.vecWeekly=vecWeekly=function(G){try{if(upgOn()&&G&&!G.casual&&!G.vec){const F=saArcTg(G);
  if(F.tgEnd==="lost"&&Math.ceil(absWeek(G)/52)>Math.ceil((F.tgEndAbs||1)/52)&&G.week>=3){F.tgEnd=null;F.tgFinalTry=0;F.tgFinalOn=0;F.tgFinalR=[];F.tgFinalNext=absWeek(G);if(G.seen){delete G.seen.tg_final;delete G.seen.tg_final_res;}G.log=G.log||[];G.log.push("🐯 Golden Tiger calls the showdown again · this year we have to win");}
  if(!saArc2Won(G))return;}}catch(e){}return o.apply(this,arguments);};}
/* the old year-5 fallback (Vector comes even if the tiger arc stalls) is off while the upgrade is on: Pailin waits for Arc 2 */
if(typeof arcGate==="function"){const o=arcGate;window.arcGate=arcGate=function(G,id){if(id==="vector"&&upgOn()&&G&&!G.casual&&!saArc2Won(G))return false;return o.apply(this,arguments);};}

/* free mode (Man 16 Dec): the story is "finished for now" when the newest arc the game has opened is done and the next one is not out yet —
   not at a fixed year. Replaces the old year-5 "end of the demo" card while the upgrade is on. */
function saLatestArc(G){let n=3;if(typeof regionOn==="function"&&regionOn())n=4;return n;}
function saFreeMode(G){const n=saLatestArc(G);return !!G&&saArcDone(G,n)&&saCurArc(G)<=n;}
function saYearCardHTML(){if(!upgOn()||!G||G.casual||G.ended==="bankrupt")return null;const c=saCurArc(G),A=STORY_ARCS[c-1];
  if(saFreeMode(G)){const N=STORY_ARCS[saLatestArc(G)];return `<section class="px card teaser"><span class="pill gold">Free mode</span><h3>ARC ${saLatestArc(G)} done · waiting for ARC ${N?N.n:""} ${esc(N?N.title:"")}</h3><p>Keep playing as long as you like · rivals grow stronger every year · climb the Ladder, the Masters League, and deepen your bonds</p><p class="meta">When the new Arc arrives, the story picks up from this save</p><button class="btn gold" data-act="arcmap" data-v="${c}">Open the story map</button></section>`;}
  const nx=saArcNext(G,c),p=Math.round(saArcProg(G,c)*100);
  return `<section class="px card teaser"><span class="pill red">ARC ${c} · ${p}%</span><h3>${esc(A.title)}</h3>${nx?`<p>Next: <b>${esc(nx.t)}</b>${nx.hint?` · ${esc(nx.hint)}`:""}</p>`:""}<button class="btn gold" data-act="arcmap" data-v="${c}">Open the story map</button></section>`;}
if(typeof endTeaserHTML==="function"){const o=endTeaserHTML;window.endTeaserHTML=endTeaserHTML=function(){let h=null;try{h=saYearCardHTML();}catch(e){}return h!=null?h:o.apply(this,arguments);};}

/* (UX pass) passing a step on the map writes a line in the week report */
function saStepLog(G){if(!upgOn()||!G||G.casual||G.ended||UI.title||UI.replay)return;const c=saCurArc(G),st=saArcSt(G,c),n=st.filter(o=>o.d).length,K=G.saStep=G.saStep||{};const key="a"+c;
  if(K[key]==null){K[key]=n;return;}if(n>K[key]){const last=[...st].reverse().find(o=>o.d&&!(o.x.sp&&false));const pc=saArcDone(G,c)?100:Math.round(saArcProg(G,c)*100);
    G.log=G.log||[];G.log.push(`📜 Story step cleared ${last?`: ${last.x.t}`:""} · ARC ${c} ${pc}%`);}K[key]=n;}
if(typeof saArcTick==="function"){const o=saArcTick;window.saArcTick=saArcTick=function(){try{if(typeof G!=="undefined")saStepLog(G);}catch(e){}return o.apply(this,arguments);};}
