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
  playScene([...intro,{n:"nar",t:"どうやって乗り込む？",choice:[...opts,{t:"今夜はまだ準備不足。次の旅にする",nk:1,then:[epN("みんな部屋へ戻った。この件は、まだこの県で待っている")]}]}],()=>{
    if(!go){save();done();return;}const wf=(e.__way&&e.__way.fx)||{};if(wf.cost)G.cash-=wf.cost;epBout(G,T,e,r,wf.skip&&e.foes.length>1?1:0,done);},{bg:e.bg||REGION.hotelBg[r],look:"casual"});}
function epBout(G,T,e,r,i,done){const S=epS(G,r),N=e.foes.length,F=e.foes[i],K=QK[F.qk];
  const riders=epRiders(G,T).filter(f=>!(e.__lost||[]).includes(f.id));
  const fin=won=>{if(won){S.done[e.id]=gameWeek(G);G.rep=(G.rep||0)+.5;if(e.ally&&!S.ally.some(a=>a.nm===e.ally.nm))S.ally.push({...e.ally});G.log=G.log||[];G.log.push(`${EPIC[r].title} · ${e.name}${e.clue?` · 手がかりを入手：${e.clue} (${epClues(G,r)}/4)`:""}`);
      const wf=(e.__way&&e.__way.fx)||{};if(wf.rep)G.rep+=wf.rep;if(wf.allySk&&e.ally){const a=S.ally.find(x=>x.nm===e.ally.nm);if(a)a.sk=Math.min(5,(a.sk||4)+wf.allySk);}}
    playScene([...((won&&e.__way&&e.__way.wx)||[]),...(won?e.win(G,T):e.lose(G,T))].filter(Boolean),()=>{save();done();},{bg:e.bg||REGION.hotelBg[r],look:"casual"});};
  if(!riders.length){fin(false);return;}
  let pick=null;
  playScene([{n:"npc",who:K.name,t:F.t},{n:"nar",t:`${EPIC[r].title} 第${i+1}/${N} · 誰を出す？`,choice:[
    ...riders.slice(0,4).map(f=>({t:`派遣：${f.name} （疲労 ${Math.round(f.fatigue||0)})`,fc:f.id,fx:()=>{pick=f.id;}})),
    {t:"いったん引いて、また来る",nk:1,then:[epN("ジムはいったん引き上げた。この話はまだ終わっていない")]}]}],()=>{
    if(!pick){fin(false);return;}
    const me=G.F[pick],inj=me.injury||0,opp=makeQ(G,F.qk,pick,`ep_${r}_${e.id}_${i}`);
    const b={id:`rge${gameWeek(G)}_${e.id}_${i}`,a:pick,b:opp,week:G.week,tier:"quest",rounds:3,win:0,lose:0,region:{r,side:1},bg:e.ring||"bg_local.webp",title:EPIC[r].title,...epEdge(e,F)};
    openFight(b,()=>{me.injury=inj;const L=G.region.lastRes,res=L&&L.bid===b.id?L.res:null;save();
      if(res!=="W"){/* v1.91.388: one rematch a night with someone else */if(!e.__rt&&epRiders(G,T).some(f=>f.id!==pick&&!(e.__lost||[]).includes(f.id))){e.__rt=1;(e.__lost=e.__lost||[]).push(pick);playScene([epN(`${me.name}は一戦落とした…でも今夜はもう一度だけ、ほかの選手で雪辱できる`)],()=>epBout(G,T,e,r,i,done),{bg:e.bg||REGION.hotelBg[r],look:"casual"});return;}fin(false);return;}
      if(i+1>=N){fin(true);return;}
      playScene([{...epN(`${me.name}の勝ち！ ${(e.between||[])[i]||""}`),...(typeof foeLost==="function"?foeLost(F.qk):{})}],()=>epBout(G,T,e,r,i+1,done),{bg:e.bg||REGION.hotelBg[r],look:"casual"});});},{bg:e.bg||REGION.hotelBg[r],look:"casual"});}

/* ---------- the big clash (back home at the camp, a week after the last clue) and the invitation ---------- */
function epWeekScene(G,done){const R=G.region,now=gameWeek(G);if(!R||!R.ep)return false;
  for(const r of RG_ORDER){const E=EPIC[r],S=R.ep[r];if(!E||!S)continue;
    if(!S.fin&&epAllDone(G,r)&&!(R.champ&&R.champ[r]&&R.champ[r].state==="won")){if(!S.cupWait&&now>=Math.max(...Object.values(S.done))+1){S.cupWait=now;playScene([{n:epCid(r),l:"casual",f:"happy",t:EP_CUPWAIT[r]},epN(`証拠が四つそろった · まずカップに勝とう：${RG[r].name}、そのあとに大きな戦いが来る`)],()=>{save();done();},{bg:E.inviteBg||REGION.hotelBg[r],look:"casual"});return true;}continue;} /* v1.91.480 (Man): the cup comes before the big clash */
    if(!S.fin&&epAllDone(G,r)&&now>=Math.max(...Object.values(S.done))+1&&(S.finTry==null||now>=S.finTry+2)){S.finTry=now;epFinal(G,r,done);return true;}
    if(S.fin&&!S.inv&&now>=S.fin+1){S.inv=now;playScene(E.invite(G).filter(Boolean),()=>{save();if(E.inviteAfter)E.inviteAfter(G,()=>{save();done();});else done();},{bg:E.inviteBg||BR_BG[r],look:"casual"});return true;}}
  return false;}
function epFinal(G,r,done){const E=EPIC[r],F=E.fin,S=epS(G,r),e={...F,id:"fin",__rt:0,__lost:[]};let go=0;
  playScene([...F.intro(G).filter(Boolean),{n:"nar",t:"ジムのみんな、準備はいい？",choice:[{t:F.go||"ジム総出で行く",fx:()=>{go=1;}},{t:"あと二週間、準備の時間がほしい",nk:1,then:[epN("みんなは練習に戻った。この話は、また戻ってくる")]}]}],()=>{
    if(!go){save();done();return;}
    const end=won=>{if(won){S.fin=gameWeek(G);G.rep=(G.rep||0)+3;G.log=G.log||[];G.log.push(`${E.title} · 物語が完結：${RG[r].name} · 名声 +3`);}
      playScene((won?F.win(G):F.lose(G)).filter(Boolean),()=>{save();done();},{bg:F.bg,look:"casual"});};
    if(F.pre)F.pre(G,()=>epBoutCamp(G,e,r,0,end),e);else epBoutCamp(G,e,r,0,end);},{bg:F.bg,look:"casual"});}
function epBoutCamp(G,e,r,i,end){if(i===e.foes.length-1&&!e.__evAsk&&typeof EP_EVID!=="undefined"&&EP_EVID[r]){e.__evAsk=1;epEvidence(G,e,r,()=>epBoutCamp(G,e,r,i,end));return;}
  const N=e.foes.length,F=e.foes[i],K=QK[F.qk],riders=roster(G).filter(f=>!(f.injury>=3)&&!(e.__lost||[]).includes(f.id)).sort((a,b)=>(a.fatigue||0)-(b.fatigue||0));if(!riders.length){end(false);return;}
  let pick=null;
  playScene([{n:"npc",who:K.name,t:F.t},{n:"nar",t:`${EPIC[r].title} · 大一番 第${i+1}/${N} · 誰を出す？`,choice:[
    ...riders.slice(0,5).map(f=>({t:`派遣：${f.name} （疲労 ${Math.round(f.fatigue||0)})`,fc:f.id,fx:()=>{pick=f.id;}})),
    {t:"いったん引く。準備の時間がほしい",nk:1,then:[epN("ジムは立て直しのため引き上げた。この戦いはまだ待っている")]}]}],()=>{
    if(!pick){end(false);return;}
    const me=G.F[pick],inj=me.injury||0,opp=makeQ(G,F.qk,pick,`epf_${r}_${i}`);
    const b={id:`rgef${gameWeek(G)}_${r}_${i}`,a:pick,b:opp,week:G.week,tier:"quest",rounds:3,win:0,lose:0,region:{r,side:1},bg:e.ring,title:EPIC[r].title,...epEdge(e,F,i===N-1)};
    openFight(b,()=>{me.injury=inj;const L=G.region.lastRes,res=L&&L.bid===b.id?L.res:null;save();
      if(res!=="W"){if(!e.__rt&&roster(G).some(f=>f.id!==pick&&!(f.injury>=3)&&!(e.__lost||[]).includes(f.id))){e.__rt=1;(e.__lost=e.__lost||[]).push(pick);playScene([epN(`${me.name}が負けた…それでもジムのみんなは立っている。もう一度、ほかの選手で雪辱できる`)],()=>epBoutCamp(G,e,r,i,end),{bg:e.bg,look:"casual"});return;}end(false);return;}if(i+1>=N){end(true);return;}
      playScene([{...epN(`${me.name}の勝ち！ ${(e.between||[])[i]||""}`),...(typeof foeLost==="function"?foeLost(F.qk):{})}],()=>epBoutCamp(G,e,r,i+1,end),{bg:e.bg,look:"casual"});});},{bg:e.bg,look:"casual"});}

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
    {n:"nar",t:"娘を送りに来たバイブアのお父さんが、ちょうどリングのそばにいる。明かりをどうする？",choice:[
     {t:"みんなのスマホのライトでリングを照らす",fx:()=>{pick=1;},then:[epN("ジムのみんなが同時にスマホを掲げた。客のテーブルにも、一つ二つと光がともる。真ん中のリングが少しずつ明るくなり、戦えるようになった")]},
     {t:"バイブアのお父さんに分電盤を探してもらい、明かりを戻す",fx:()=>{pick=2;},then:[epNpc("バイブアの父","スパを三十年やってきたからね。どこのホテルも、配電盤は厨房の裏と決まってるんだ","baibua_dad"),epN("二分後、リングの明かりが一つだけ戻った。ちょうどリングの真ん中を照らしている")]}]},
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

if(typeof module!=="undefined")module.exports={EPIC,epOpen,epDueAt};
