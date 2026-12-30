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
  return out;} /* v1.91.468 (Man): a chapter no longer waits for that province's belt */
function epDueAt(G,dest){const D=ROAD_DEST[dest];if(!D||!G.region)return null;return epOpen(G,D.r).find(e=>e.dest===dest)||null;}
const epInT=(G,T,id)=>rgIn(G,id)&&(!T||!T.party||T.party.includes(id));
/* how the champion shows up: on the trip with us, at home in her region, or on a video call from our camp */
function epMeet(G,T,r){const cid=epCid(r),f=G.F[cid],nm=f?f.name:RG[r].champ;
  if(rgIn(G,cid))return epInT(G,T,cid)?{n:"nar",t:`${nm}, on this trip with us, leads the way herself. No one needs to show her`}:{n:"nar",t:`${nm} video-calls from the Sirichai camp, the screen shaking with the moving car`};
  return {n:"nar",t:`${nm} has been waiting in the hotel lobby since early evening`};}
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
  if(!epRiders(G,T).length){playScene([...intro,epN("But nobody on this trip can fight tonight. The fighter who came got hurt at the local ring."),epN("The story will still be waiting in this province. Bring one more fighter next trip.")],()=>{save();done();},{bg:e.bg||REGION.hotelBg[r],look:"casual"});return;}
  e.__way=null;const W=(typeof EP_WAYS!=="undefined"&&EP_WAYS[e.id]||[]).filter(w=>!w.need||w.need===epCid(r)||epHas(G,T,w.need)).slice(0,3); /* v1.91.480: the region's champion leads her own chapters, in our camp or not */
  const opts=W.length?W.map(w=>({t:w.t,fx:()=>{go=1;e.__way=w;},then:(w.then||[]).filter(Boolean)})):[{t:e.go||"Go and deal with it tonight",fx:()=>{go=1;}}];
  playScene([...intro,{n:"nar",t:"How do we go in?",choice:[...opts,{t:"Not ready tonight. Next trip",nk:1,then:[epN("Everyone goes back to their rooms. This is still waiting in the same province")]}]}],()=>{
    if(!go){save();done();return;}const wf=(e.__way&&e.__way.fx)||{};if(wf.cost)G.cash-=wf.cost;epBout(G,T,e,r,wf.skip&&e.foes.length>1?1:0,done);},{bg:e.bg||REGION.hotelBg[r],look:"casual"});}
function epBout(G,T,e,r,i,done){const S=epS(G,r),N=e.foes.length,F=e.foes[i],K=QK[F.qk];
  const riders=epRiders(G,T).filter(f=>!(e.__lost||[]).includes(f.id));
  const fin=won=>{if(won){S.done[e.id]=gameWeek(G);G.rep=(G.rep||0)+.5;if(e.ally&&!S.ally.some(a=>a.nm===e.ally.nm))S.ally.push({...e.ally});G.log=G.log||[];G.log.push(`${EPIC[r].title} · ${e.name}${e.clue?` · clue found: ${e.clue} (${epClues(G,r)}/4)`:""}`);
      const wf=(e.__way&&e.__way.fx)||{};if(wf.rep)G.rep+=wf.rep;if(wf.allySk&&e.ally){const a=S.ally.find(x=>x.nm===e.ally.nm);if(a)a.sk=Math.min(5,(a.sk||4)+wf.allySk);}}
    playScene([...((won&&e.__way&&e.__way.wx)||[]),...(won?e.win(G,T):e.lose(G,T))].filter(Boolean),()=>{save();done();},{bg:e.bg||REGION.hotelBg[r],look:"casual"});};
  if(!riders.length){fin(false);return;}
  let pick=null;
  playScene([{n:"npc",who:K.name,t:F.t},{n:"nar",t:`${EPIC[r].title} bout ${i+1}/${N} · who steps in?`,choice:[
    ...riders.slice(0,4).map(f=>({t:`Send ${f.name} (fatigue ${Math.round(f.fatigue||0)})`,fc:f.id,fx:()=>{pick=f.id;}})),
    {t:"Back off for now, come back another time",nk:1,then:[epN("The camp pulls back for now. This isn't over")]}]}],()=>{
    if(!pick){fin(false);return;}
    const me=G.F[pick],inj=me.injury||0,opp=makeQ(G,F.qk,pick,`ep_${r}_${e.id}_${i}`);
    const b={id:`rge${gameWeek(G)}_${e.id}_${i}`,a:pick,b:opp,week:G.week,tier:"quest",rounds:3,win:0,lose:0,region:{r,side:1},bg:e.ring||"bg_local.webp",title:EPIC[r].title,...epEdge(e,F)};
    openFight(b,()=>{me.injury=inj;const L=G.region.lastRes,res=L&&L.bid===b.id?L.res:null;save();
      if(res!=="W"){/* v1.91.388: one rematch a night with someone else */if(!e.__rt&&epRiders(G,T).some(f=>f.id!==pick&&!(e.__lost||[]).includes(f.id))){e.__rt=1;(e.__lost=e.__lost||[]).push(pick);playScene([epN(`${me.name} lost a round... but tonight someone else can still step up for a rematch.`)],()=>epBout(G,T,e,r,i,done),{bg:e.bg||REGION.hotelBg[r],look:"casual"});return;}fin(false);return;}
      if(i+1>=N){fin(true);return;}
      playScene([{...epN(`${me.name} wins! ${(e.between||[])[i]||""}`),...(typeof foeLost==="function"?foeLost(F.qk):{})}],()=>epBout(G,T,e,r,i+1,done),{bg:e.bg||REGION.hotelBg[r],look:"casual"});});},{bg:e.bg||REGION.hotelBg[r],look:"casual"});}

/* ---------- the big clash (back home at the camp, a week after the last clue) and the invitation ---------- */
function epWeekScene(G,done){const R=G.region,now=gameWeek(G);if(!R||!R.ep)return false;
  for(const r of RG_ORDER){const E=EPIC[r],S=R.ep[r];if(!E||!S)continue;
    if(!S.fin&&epAllDone(G,r)&&!(R.champ&&R.champ[r]&&R.champ[r].state==="won")){if(!S.cupWait&&now>=Math.max(...Object.values(S.done))+1){S.cupWait=now;playScene([{n:epCid(r),l:"casual",f:"happy",t:EP_CUPWAIT[r]},epN(`All four pieces of evidence are in · win the ${RG[r].name} cup first, and the big clash will follow`)],()=>{save();done();},{bg:E.inviteBg||REGION.hotelBg[r],look:"casual"});return true;}continue;} /* v1.91.480 (Man): the cup comes before the big clash */
    if(!S.fin&&epAllDone(G,r)&&now>=Math.max(...Object.values(S.done))+1&&(S.finTry==null||now>=S.finTry+2)){S.finTry=now;epFinal(G,r,done);return true;}
    if(S.fin&&!S.inv&&now>=S.fin+1){S.inv=now;playScene(E.invite(G).filter(Boolean),()=>{save();if(E.inviteAfter)E.inviteAfter(G,()=>{save();done();});else done();},{bg:E.inviteBg||BR_BG[r],look:"casual"});return true;}}
  return false;}
function epFinal(G,r,done){const E=EPIC[r],F=E.fin,S=epS(G,r),e={...F,id:"fin",__rt:0,__lost:[]};let go=0;
  playScene([...F.intro(G).filter(Boolean),{n:"nar",t:"Is the whole camp ready?",choice:[{t:F.go||"The whole camp goes",fx:()=>{go=1;}},{t:"Ask for two more weeks to prepare",nk:1,then:[epN("Everyone goes back to training. This will come back")]}]}],()=>{
    if(!go){save();done();return;}
    const end=won=>{if(won){S.fin=gameWeek(G);G.rep=(G.rep||0)+3;G.log=G.log||[];G.log.push(`${E.title} · finished the story of ${RG[r].name} · reputation +3`);}
      playScene((won?F.win(G):F.lose(G)).filter(Boolean),()=>{save();done();},{bg:F.bg,look:"casual"});};
    if(F.pre)F.pre(G,()=>epBoutCamp(G,e,r,0,end),e);else epBoutCamp(G,e,r,0,end);},{bg:F.bg,look:"casual"});}
function epBoutCamp(G,e,r,i,end){if(i===e.foes.length-1&&!e.__evAsk&&typeof EP_EVID!=="undefined"&&EP_EVID[r]){e.__evAsk=1;epEvidence(G,e,r,()=>epBoutCamp(G,e,r,i,end));return;}
  const N=e.foes.length,F=e.foes[i],K=QK[F.qk],riders=roster(G).filter(f=>!(f.injury>=3)&&!(e.__lost||[]).includes(f.id)).sort((a,b)=>(a.fatigue||0)-(b.fatigue||0));if(!riders.length){end(false);return;}
  let pick=null;
  playScene([{n:"npc",who:K.name,t:F.t},{n:"nar",t:`${EPIC[r].title} · big clash, bout ${i+1}/${N} · who steps in?`,choice:[
    ...riders.slice(0,5).map(f=>({t:`Send ${f.name} (fatigue ${Math.round(f.fatigue||0)})`,fc:f.id,fx:()=>{pick=f.id;}})),
    {t:"Pull back, we need time to prepare",nk:1,then:[epN("The camp pulls back to regroup. This clash is still waiting")]}]}],()=>{
    if(!pick){end(false);return;}
    const me=G.F[pick],inj=me.injury||0,opp=makeQ(G,F.qk,pick,`epf_${r}_${i}`);
    const b={id:`rgef${gameWeek(G)}_${r}_${i}`,a:pick,b:opp,week:G.week,tier:"quest",rounds:3,win:0,lose:0,region:{r,side:1},bg:e.ring,title:EPIC[r].title,...epEdge(e,F,i===N-1)};
    openFight(b,()=>{me.injury=inj;const L=G.region.lastRes,res=L&&L.bid===b.id?L.res:null;save();
      if(res!=="W"){if(!e.__rt&&roster(G).some(f=>f.id!==pick&&!(f.injury>=3)&&!(e.__lost||[]).includes(f.id))){e.__rt=1;(e.__lost=e.__lost||[]).push(pick);playScene([epN(`${me.name} lost... the whole camp is still standing. Someone else can step up for a rematch.`)],()=>epBoutCamp(G,e,r,i,end),{bg:e.bg,look:"casual"});return;}end(false);return;}if(i+1>=N){end(true);return;}
      playScene([{...epN(`${me.name} wins! ${(e.between||[])[i]||""}`),...(typeof foeLost==="function"?foeLost(F.qk):{})}],()=>epBoutCamp(G,e,r,i+1,end),{bg:e.bg,look:"casual"});});},{bg:e.bg,look:"casual"});}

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
  const n0=REGION.night;REGION.night=function(T,P,n,done){if(n===1&&!T.epSeen){ /* v1.91.481: belt trips run a waiting chapter too — chapters no longer wait for the belt */const e=epDueAt(G,T.dest);if(e){T.epSeen=1;epRun(G,T,e,ROAD_DEST[T.dest].r,()=>n0.call(this,T,P,n,done));return;}}return n0.call(this,T,P,n,done);};
  const t0=REGION.trip;REGION.trip=function(b,done){const R=G.region,T=R&&R.trip&&R.trip.bid===b.id?{...R.trip}:null;
    if(T&&T.local&&T.quick&&this.canQuick(G,T.dest)){const e=epDueAt(G,T.dest);if(e){return t0.call(this,b,()=>epRun(G,T,e,ROAD_DEST[T.dest].r,done));}}
    return t0.call(this,b,done);};
  const w0=REGION.weekScene;REGION.weekScene=function(G,done){if(epWeekScene(G,done))return;return w0.call(this,G,done);};
  const h0=REGION.html;REGION.html=function(){let h=h0.call(this);try{for(const r of RG_ORDER){const L=epLine(G,r);if(!L)continue;const k=`<h3>${esc(RG[r].name)}</h3>`;h=h.replace(k,k+L);}}catch(e){}return h;};
  const v0=REGION.travelHTML;if(v0)REGION.travelHTML=function(G){let h=v0.call(this,G);
    /* the hint says what the scroll means, and who would like to come along. v1.91.543: found by the province's own button — matching the Thai wording left the scroll off the map in Japanese and Chinese */
    try{for(const r of RG_ORDER)for(const p of RG[r].prov){const e=epDueAt(G,p),D=ROAD_DEST[p];if(!e||!D)continue;const got=!!((G.region.belts||{})[r]||{})[p],w=(EP_WAYS[e.id]||[]).find(x=>x.need&&x.need!==epCid(r)&&rgIn(G,x.need)),nm=w?(G.F[w.need]?G.F[w.need].name:EP_HINT[w.need]||""):"";
      h=h.replace(new RegExp(`(data-v="${p}">[^<]*)<small[^>]*>[^<]*</small>`),(m,a)=>`${a}<small class="ep-due">${got?"":`${D.km} km · `}📜 A story is waiting ${nm?` · ${esc(nm)} would like to come`:""}</small>`);}}catch(e){}return h;};
  /* the quick-trip box is always offered for a story trip */
  const q0=REGION.canQuick;REGION.canQuick=function(G,dest){return q0.call(this,G,dest)||(!!epDueAt(G,dest)&&!!((G.region.arrived||{})[ROAD_DEST[dest].r]));};}

const EPIC={};

/* ================= ภาคเหนือ · ใบบัว · เงาจินหลง ================= */
EPIC.north={title:"Jin Long's Shadow",cid:"baibua",land:2,inviteBg:"home_baibua",
 eps:[
  {id:"n1",dest:"chiangrai",name:"The floating gambling den on the Mekong",bg:"river_night",ring:"bg_ring_chiangrai.webp",clue:"The gambling boat's ledger",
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
    epNpc("Uncle Kham","Thirty years driving the boat across the Mekong, I've never seen anyone dare board that one… keep this, my boat key. Any night your camp needs someone at the gate, I don't sleep anyway."),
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
    epNpc("Teacher Paeng","You can fight on dirt… I thought your generation only knew canvas. I'm old, but I've still got plenty of moves left to teach."),
    epN("Second clue: the fake deeds, stamped with the same company as in the gambling boat's ledger")],
   lose:()=>[epN("The camp pulls back for now. The Bo Kluea villagers stand guard over the salt pans all night")]},
  {id:"n3",dest:"uttaradit",name:"The Laplae durian orchard",bg:"farm",ring:"bg_ring_uttaradit.webp",clue:"The backdated contract",
   ally:{role:"teacher",nm:"Monthong, the Laplae orchard owner's daughter",sk:4,tr:"kids"},
   foes:[{qk:"ep_n3",t:"The owner signed. The whole orchard's durians sell at our price"},{qk:"ep_n2",t:"Women who box should go back to the ring. Stay out of orchard business"}],
   between:["Another of the men puts down a basket of durians and steps up instead"],
   intro:(G,T)=>[epMeet(G,T,"north"),
    epN("A hillside durian orchard in Laplae. Durians lie fallen under the trees but no one dares pick them up, because Jin Long's men are guarding the path down the hill"),
    epN("The orchard owner's daughter, Monthong, says her father was forced to sign a contract selling the whole orchard's durians at half price, and the contract was backdated six months"),
    epHas(G,T,"kati")?{n:"kati",l:"casual",f:"angry",t:"This place is so close to the Tha Sao teachers' shrine… nobody gets to do this to the people of Laplae"}:null,
    epHas(G,T,"kati")?epC("north","happy","Kati… let's go together. Two Tha Sao fighters side by side"):epC("north","angry","I remember the Tha Sao teachers' shrine is less than ten kilometres from here… I won't allow this")],
   win:(G,T)=>[epN("The two orchard guards give up and hand the document bag back to Monthong themselves"),
    epNpc("Monthong","The real contract… it really is backdated. Dad signed while they had him surrounded in the orchard"),
    epHas(G,T,"kati")?{n:"kati",l:"casual",f:"happy",t:"Tha Sao protected Laplae… Every Tha Sao master must be glad."}:null,
    epNpc("Monthong","Tomorrow I'll tell the kids a woman came to fight for our orchard… the whole class will want to learn boxing."),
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
  pre:(G,go,ee)=>{let pick=0;playScene([epN("Before the first bout, every light in the ballroom goes out. Only the VIP room on the second floor still glows. The guests fall silent."),
    epC("north","angry","The big boss wants us to fight in the dark... so his guests can watch us fall."),
    {n:"nar",t:"Baibua's dad, who came to see her off, is standing right by the ring. What will you do about the lights?",choice:[
     {t:"Everyone turn on their phone lights",fx:()=>{pick=1;},then:[epN("The whole camp raises their phones at once. Some tables join in, and the ring lights up one phone at a time until it's bright enough to fight.")]},
     {t:"Send Baibua's dad to find the fuse box and get the lights back",fx:()=>{pick=2;},then:[epNpc("Baibua's father","I've run a spa for thirty years. Every hotel keeps its fuse box behind the kitchen.","baibua_dad"),epN("Two minutes later a single ring light comes back on, right over the centre of the ring.")]}]},
    epC("north","happy","In the dark I can still hear our camp... that's enough.")],()=>{if(typeof rgMeet==="function")rgMeet(G,"baibua",pick?2:1);if(ee)ee.__cond=pick===2?"gala_lit":"gala_phone";save();go();},{bg:"gala",look:"casual"});},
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
  epN("Sirichai camp can now open a Northern branch · see the land in Camp ▸ Branches · the hillside plot in Mae Rim comes at a special price","open")]};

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
    epNpc("Teacher Somporn","The kids can go back to school now… thirty years I've taught, and I've never seen them watch anything so closely. I think boxing and books can go together."),
    epC("isan","happy","Tabtim will send a photo of the contract to her little brother. This clause… it's exactly what Nil signed"),
    epN("First clue: the Naka League kids' contract. Clause 14.3 is the same as the contract Nil signed")],
   lose:()=>[epN("The camp pulls back for now. The kids keep kicking pads until dark")]},
  {id:"i2",dest:"khonkaen",name:"The university ring in Khon Kaen",bg:"hall",ring:"bg_ring_khonkaen.webp",clue:"The medical report",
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
    epNpc("Dr. Praew","The medical report is done, signed by my professor too… from now on I'll only work with camps that weigh kids like normal people. I've written your camp's name down."),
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
    epNpc("Seua Dang","My son's contract — I kept it, same clause exactly. Take it… I fought on the wrong side half my life. The rest of it I'll stand in your corner.","suea"),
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
  epN("Sirichai camp can now open an Isan branch · see the land in Camp ▸ Branches · the old boxing yard in Phimai comes at a special price","open")],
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
    epNpc("Je Huay","Your coffee's free for life… and send me your camp's account book sometime. Numbers make my hands itch."),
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
    epNpc("Tai Mad","Your fighters stand on ground that's too hard… put them on my boat for a week and their legs will be firm as mangrove roots."),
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
    epNpc("Teacher Amy","I've transcribed those voice messages and sent them to the police… from now on, if anyone talks fast at this camp, I'll translate for free."),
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
  epN("Sirichai camp can now open a Southern branch · see the land in Camp ▸ Branches · the Rawai fishermen's pier comes at a special price","open")]};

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
    epNpc("Oat","These fake clips are worse than my monkey photos… let me shoot a set of this camp's fighters so people see the real thing."),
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
    epNpc("Mabelle","Once my leg heals I'll teach kids to ride without being scared of anyone… anywhere there are no light sticks.","mabelle"),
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
    epNpc("Minnie","I'm not quitting coaching… the kids need a safe place, and I'll be the one to build it.","minnie_smirk"),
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
     playScene([epN(ok?"The whole square sings the hook until the sasaeng comments scroll away. The live passes three hundred thousand viewers.":"The singing isn't loud enough yet. Sasaeng comments still fill the screen, but the three stand holding hands and don't back down.")],go,{bg:"ayutthaya",look:"casual"});},{bg:"ayutthaya"}),{bg:"ayutthaya",look:"casual"});},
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
  epN("Sirichai camp can now open a Central branch · see the land in Camp ▸ Branches · the plot in Lopburi town comes at a special price","open")]};

if(typeof module!=="undefined")module.exports={EPIC,epOpen,epDueAt};
