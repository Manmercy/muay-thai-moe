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
  playScene([...intro,{n:"nar",t:"要怎么进去？",choice:[...opts,{t:"今晚还没准备好，留到下次旅程",nk:1,then:[epN("大家回到房间，这件事还在这个府等着")]}]}],()=>{
    if(!go){save();done();return;}const wf=(e.__way&&e.__way.fx)||{};if(wf.cost)G.cash-=wf.cost;epBout(G,T,e,r,wf.skip&&e.foes.length>1?1:0,done);},{bg:e.bg||REGION.hotelBg[r],look:"casual"});}
function epBout(G,T,e,r,i,done){const S=epS(G,r),N=e.foes.length,F=e.foes[i],K=QK[F.qk];
  const riders=epRiders(G,T).filter(f=>!(e.__lost||[]).includes(f.id));
  const fin=won=>{if(won){S.done[e.id]=gameWeek(G);G.rep=(G.rep||0)+.5;if(e.ally&&!S.ally.some(a=>a.nm===e.ally.nm))S.ally.push({...e.ally});G.log=G.log||[];G.log.push(`${EPIC[r].title} · ${e.name}${e.clue?` · 获得线索：${e.clue} (${epClues(G,r)}/4)`:""}`);
      const wf=(e.__way&&e.__way.fx)||{};if(wf.rep)G.rep+=wf.rep;if(wf.allySk&&e.ally){const a=S.ally.find(x=>x.nm===e.ally.nm);if(a)a.sk=Math.min(5,(a.sk||4)+wf.allySk);}}
    playScene([...((won&&e.__way&&e.__way.wx)||[]),...(won?e.win(G,T):e.lose(G,T))].filter(Boolean),()=>{save();done();},{bg:e.bg||REGION.hotelBg[r],look:"casual"});};
  if(!riders.length){fin(false);return;}
  let pick=null;
  playScene([{n:"npc",who:K.name,t:F.t},{n:"nar",t:`${EPIC[r].title} 第 ${i+1}/${N} · 派谁上场？`,choice:[
    ...riders.slice(0,4).map(f=>({t:`派 ${f.name} （疲劳 ${Math.round(f.fatigue||0)})`,fc:f.id,fx:()=>{pick=f.id;}})),
    {t:"先撤退，改天再来",nk:1,then:[epN("拳馆先撤退，这件事还没结束")]}]}],()=>{
    if(!pick){fin(false);return;}
    const me=G.F[pick],inj=me.injury||0,opp=makeQ(G,F.qk,pick,`ep_${r}_${e.id}_${i}`);
    const b={id:`rge${gameWeek(G)}_${e.id}_${i}`,a:pick,b:opp,week:G.week,tier:"quest",rounds:3,win:0,lose:0,region:{r,side:1},bg:e.ring||"bg_local.webp",title:EPIC[r].title,...epEdge(e,F)};
    openFight(b,()=>{me.injury=inj;const L=G.region.lastRes,res=L&&L.bid===b.id?L.res:null;save();
      if(res!=="W"){/* v1.91.388: one rematch a night with someone else */if(!e.__rt&&epRiders(G,T).some(f=>f.id!==pick&&!(e.__lost||[]).includes(f.id))){e.__rt=1;(e.__lost=e.__lost||[]).push(pick);playScene([epN(`${me.name}输了一场……不过今晚还可以派别人再上一次扳回来`)],()=>epBout(G,T,e,r,i,done),{bg:e.bg||REGION.hotelBg[r],look:"casual"});return;}fin(false);return;}
      if(i+1>=N){fin(true);return;}
      playScene([{...epN(`${me.name}赢了！ ${(e.between||[])[i]||""}`),...(typeof foeLost==="function"?foeLost(F.qk):{})}],()=>epBout(G,T,e,r,i+1,done),{bg:e.bg||REGION.hotelBg[r],look:"casual"});});},{bg:e.bg||REGION.hotelBg[r],look:"casual"});}

/* ---------- the big clash (back home at the camp, a week after the last clue) and the invitation ---------- */
function epWeekScene(G,done){const R=G.region,now=gameWeek(G);if(!R||!R.ep)return false;
  for(const r of RG_ORDER){const E=EPIC[r],S=R.ep[r];if(!E||!S)continue;
    if(!S.fin&&epAllDone(G,r)&&!(R.champ&&R.champ[r]&&R.champ[r].state==="won")){if(!S.cupWait&&now>=Math.max(...Object.values(S.done))+1){S.cupWait=now;playScene([{n:epCid(r),l:"casual",f:"happy",t:EP_CUPWAIT[r]},epN(`四样证据已齐 · 先赢得奖杯：${RG[r].name}，之后大战就会到来`)],()=>{save();done();},{bg:E.inviteBg||REGION.hotelBg[r],look:"casual"});return true;}continue;} /* v1.91.480 (Man): the cup comes before the big clash */
    if(!S.fin&&epAllDone(G,r)&&now>=Math.max(...Object.values(S.done))+1&&(S.finTry==null||now>=S.finTry+2)){S.finTry=now;epFinal(G,r,done);return true;}
    if(S.fin&&!S.inv&&now>=S.fin+1){S.inv=now;playScene(E.invite(G).filter(Boolean),()=>{save();if(E.inviteAfter)E.inviteAfter(G,()=>{save();done();});else done();},{bg:E.inviteBg||BR_BG[r],look:"casual"});return true;}}
  return false;}
function epFinal(G,r,done){const E=EPIC[r],F=E.fin,S=epS(G,r),e={...F,id:"fin",__rt:0,__lost:[]};let go=0;
  playScene([...F.intro(G).filter(Boolean),{n:"nar",t:"全馆准备好了吗？",choice:[{t:F.go||"全馆一起去",fx:()=>{go=1;}},{t:"再给两周准备时间",nk:1,then:[epN("大家各自回去练习，这件事之后还会再来")]}]}],()=>{
    if(!go){save();done();return;}
    const end=won=>{if(won){S.fin=gameWeek(G);G.rep=(G.rep||0)+3;G.log=G.log||[];G.log.push(`${E.title} · 故事完结：${RG[r].name} · 名望 +3`);}
      playScene((won?F.win(G):F.lose(G)).filter(Boolean),()=>{save();done();},{bg:F.bg,look:"casual"});};
    if(F.pre)F.pre(G,()=>epBoutCamp(G,e,r,0,end),e);else epBoutCamp(G,e,r,0,end);},{bg:F.bg,look:"casual"});}
function epBoutCamp(G,e,r,i,end){if(i===e.foes.length-1&&!e.__evAsk&&typeof EP_EVID!=="undefined"&&EP_EVID[r]){e.__evAsk=1;epEvidence(G,e,r,()=>epBoutCamp(G,e,r,i,end));return;}
  const N=e.foes.length,F=e.foes[i],K=QK[F.qk],riders=roster(G).filter(f=>!(f.injury>=3)&&!(e.__lost||[]).includes(f.id)).sort((a,b)=>(a.fatigue||0)-(b.fatigue||0));if(!riders.length){end(false);return;}
  let pick=null;
  playScene([{n:"npc",who:K.name,t:F.t},{n:"nar",t:`${EPIC[r].title} · 大战 第 ${i+1}/${N} · 派谁上场？`,choice:[
    ...riders.slice(0,5).map(f=>({t:`派 ${f.name} （疲劳 ${Math.round(f.fatigue||0)})`,fc:f.id,fx:()=>{pick=f.id;}})),
    {t:"先退，要时间准备",nk:1,then:[epN("拳馆退回去重整，这场大战还在等着")]}]}],()=>{
    if(!pick){end(false);return;}
    const me=G.F[pick],inj=me.injury||0,opp=makeQ(G,F.qk,pick,`epf_${r}_${i}`);
    const b={id:`rgef${gameWeek(G)}_${r}_${i}`,a:pick,b:opp,week:G.week,tier:"quest",rounds:3,win:0,lose:0,region:{r,side:1},bg:e.ring,title:EPIC[r].title,...epEdge(e,F,i===N-1)};
    openFight(b,()=>{me.injury=inj;const L=G.region.lastRes,res=L&&L.bid===b.id?L.res:null;save();
      if(res!=="W"){if(!e.__rt&&roster(G).some(f=>f.id!==pick&&!(f.injury>=3)&&!(e.__lost||[]).includes(f.id))){e.__rt=1;(e.__lost=e.__lost||[]).push(pick);playScene([epN(`${me.name}输了……但全馆都还站着，还可以派别人再上一次扳回来`)],()=>epBoutCamp(G,e,r,i,end),{bg:e.bg,look:"casual"});return;}end(false);return;}if(i+1>=N){end(true);return;}
      playScene([{...epN(`${me.name}赢了！ ${(e.between||[])[i]||""}`),...(typeof foeLost==="function"?foeLost(F.qk):{})}],()=>epBoutCamp(G,e,r,i+1,end),{bg:e.bg,look:"casual"});});},{bg:e.bg,look:"casual"});}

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
    {n:"nar",t:"来送女儿的拜布爸爸正好站在擂台边。灯的事怎么办？",choice:[
     {t:"让大家打开手机灯照亮擂台",fx:()=>{pick=1;},then:[epN("全馆同时举起手机，有几桌客人也跟着打开，中央的擂台一盏一盏亮了起来，亮到可以打了")]},
     {t:"让拜布的爸爸去找配电箱，把灯恢复",fx:()=>{pick=2;},then:[epNpc("拜布的爸爸","我开水疗馆三十年了，不管哪间饭店，电箱都在厨房后面","baibua_dad"),epN("两分钟后，擂台灯只亮回一盏，却正好照在擂台正中央")]}]},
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

if(typeof module!=="undefined")module.exports={EPIC,epOpen,epDueAt};
