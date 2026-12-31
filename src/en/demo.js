/* v1.91.567: the demo of the four-region chapter (Man 28 Dec) — started by trial.js; loads after arcs.js because it registers modals.
   One region, three girls on loan, two belts already won, ฿80,000, no camp building; a goodbye card after the first title series. */
/* ---------- the demo ---------- */
const DEMO_RG={north:{n:"the North",c:"Baibua"},isan:{n:"Isan",c:"Tabtim"},central:{n:"the Central Plains",c:"Alicia"},south:{n:"the South",c:"Chaba"}},DEMO_CASH=80000;
const demoFace=(i,x="")=>`<i class="dm4" style="background-image:url(${ASSET}rg_four.webp);background-position:${(i*100/3).toFixed(3)}% 0${x}"></i>`;
/* v1.91.621: the demo camp's past was written in Thai (the old invitation letter, old result lines, old honours). In another language those lines are dropped instead of shown in Thai */
function demoClean(){if((window.LANG||"th")==="th")return;const TH=/[\u0E00-\u0E7F]/,bad=x=>typeof x==="string"&&TH.test(x);
  G.mail=(G.mail||[]).filter(m=>!(bad(m.body)||bad(m.title)));if(G.lastReport&&Array.isArray(G.lastReport.log))G.lastReport.log=G.lastReport.log.filter(x=>!bad(x));
  for(const k in G.tl||{}){const T=G.tl[k];if(T&&Array.isArray(T.log))T.log=T.log.filter(x=>!bad(x));}for(const h of G.honors||[])if(h&&bad(h.opp))h.opp="";
  if(G.campRk&&G.campRk.pos)for(const g of Object.keys(G.campRk.pos))if(TH.test(g))delete G.campRk.pos[g];}
function demoSet(r){G.demo={r};G.lvNews=[];/* the save was made in Thai */try{demoClean();}catch(e){}G.cash=DEMO_CASH;G.region.first=r;for(const id in G.F){const f=G.F[id];if(f.camp==="player"&&!["kati","mali","rin"].includes(id)){f.camp="demo";G.bookings=(G.bookings||[]).filter(b=>b.a!==id&&b.b!==id);G.offers=(G.offers||[]).filter(o=>o.a!==id&&o.b!==id);}}}
/* two provinces were won before the player arrived; the "first belt" ceremony belongs to a camp's very first one */
/* v1.91.626 (Man 31 Dec, PostHog: nine of eleven set off, five reached the ring; the others left on the road, in the champion's town or at the hotel): the demo's first trip goes straight to the bell —
   three lines on the road and no stops, the champion's advice, the opponent's walk-in. The stops, her town and the hotel are all there from the second trip on. */
const demoFirst=()=>!!(typeof G!=="undefined"&&G&&G.demo&&!G.demo.t1);
function demoBell(dest){if(!demoFirst())return;G.demo.t1=1;try{window.MTM_STATS&&MTM_STATS.track("demo_bell",{region:G.demo.r,dest,sec:UI.demoT0?Math.round((performance.now()-UI.demoT0)/1000):null});}catch(e){}}
function demoBelts(){const R=G.region,r=G.demo.r;R.belts[r]=R.belts[r]||{};for(const p of RG[r].prov.slice(0,2))R.belts[r][p]=1;(R.ms=R.ms||{}).belt1=1;(R.arrived=R.arrived||{})[r]=R.arrived[r]||gameWeek(G);}
if(typeof UPG_MODAL!=="undefined"){
 UPG_MODAL.demopick=()=>`<div class="wnew wn2 rgs dmo"><div class="rgs-h"><span>DEMO</span><h2>Which region?</h2></div><p class="wn2l">Kati, Mali and Rin are ready. Two belts won, two to go, then the cup</p>
  <div class="dmo-r">${Object.entries(DEMO_RG).map(([k,D],i)=>`<button class="c${i}" data-act="demogo" data-v="${k}">${demoFace(i)}<b>${D.c}</b><small>${D.n}</small></button>`).join("")}</div>
  <p class="wn2f">Separate save. Your own camp is safe</p></div>`;
 UPG_MODAL.demoend=()=>{const r=G.demo.r,D=DEMO_RG[r],i=Object.keys(DEMO_RG).indexOf(r),won=G.demo.end==="won",sv=loadSave();
  return `<div class="wnew wn2 rgs dmo"><div class="rgs-h"><span>${won?"End of demo":"End of demo · so close"}</span><h2>${won?"The cup is ours!":`${D.c} is still waiting for you`}</h2></div><div class="dmo-e">${demoFace(i)}<p>${won?"Three more regions await, and a camp you build yourself from day one":"Build your own team from day one, then come back for this cup"}</p></div></div>
   <div class="mfoot dmo-f"><button class="btn primary" data-act="demoout">${sv?"Back to your camp ▸":"Start your own camp ▸"}</button><button class="btn" data-act="demoagain">Try another region</button>${won?"":`<button class="btn" data-act="demoretry">Rematch</button>`}<button class="btn ghost" data-act="fbpopen">Send feedback</button></div>`;};}
/* the drive or a minigame lies over the page: nothing else may open now */
const onStage=()=>!!document.querySelector("#roadtrip,.mgame,#minibag,.vn");
/* the series is over and its scenes have played: say goodbye on the camp page */
function demoTick(){if(typeof G==="undefined"||!G||!G.demo||G.demo.end||UI.modal||UI.scene||UI.fight||UI.montage||UI.chat||UI.title||UI.ending||UI.replay||onStage())return;const R=G.region,c=R&&R.champ&&R.champ[G.demo.r];
  if(!c||!(c.state==="won"||c.state==="lost")||R.just||(R.msQ||[]).length)return;G.demo.end=c.state;save();try{window.MTM_STATS&&MTM_STATS.track("trial_end",{region:G.demo.r,won:c.state==="won"});}catch(e){}UI.modal={type:"demoend"};render();try{AU.sfx&&AU.sfx("level");}catch(e){}}
if(typeof setInterval!=="undefined"&&typeof document!=="undefined")setInterval(()=>{try{demoTick();}catch(e){}},2500);
if(typeof ACT!=="undefined"){const lock=k=>{const o=ACT[k];if(typeof o!=="function")return;ACT[k]=function(){if(typeof G!=="undefined"&&G&&G.demo){toast("No camp upgrades in this demo. Start your own camp from the title screen");return;}return o.apply(this,arguments);};};
 for(const k of ["buyfac","hirestaff","hiredept","hiremaster","crewhire","decorbuy","keephire","brhire"])lock(k);
 Object.assign(ACT,{demoagain:()=>{save();UI.modal={type:"demopick"};render();},demoretry:()=>{G.demo.end=0;const c=G.region.champ[G.demo.r];if(c.state==="lost"){c.letterAbs=gameWeek(G);c.state="letter";c.fid=null;c.w=c.l=c.n=0;}UI.modal=null;save();render();},
  demoout:()=>{save();UI.modal=null;UI.slot=null;ACT.restart();}});}
