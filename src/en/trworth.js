/* v1.91.535 (Man: "every programme feels the same"): what each training programme is really worth in the ring.
   The power number hardly moves between programmes, but the win rate does — so the training menu now shows it.
   Nothing about training or fights changes: it trains a copy of the fighter for eight weeks on each programme and lets the copy box
   five equal opponents (one per fight style, the same panel hiddenEdge uses). Runs in small slices while the menu is open, kept for four weeks. */
const TW_PRE=["balanced","punch","kick","knee","elbow","defense","cond"],TW_WK=8,TW_N=80,TW={job:null};
const twKey=f=>[Math.floor((gameWeek(G)+f.id.length*3+f.id.charCodeAt(0))/4),f.lvl||1,Object.values(f.skills||{}).reduce((s,v)=>s+v,0),(f.equip||[]).join(),traitOf(f)||""].join("|");
/* kept in the save (seven small numbers a fighter), so it is worked out once every four weeks */
const twCell=f=>{const x=f&&G.tw&&G.tw[f.id];return x&&x.k===twKey(f)?x:null;}; /* up to date */
const twGet=f=>{const x=f&&G.tw&&G.tw[f.id];return x&&gameWeek(G)-x.w<=8&&gameWeek(G)>=x.w?x.v:null;}; /* the last answer still counts while a new one is worked out */
function twPanel(f,off){const o=ovr(f.a),R={};for(const st of Object.keys(EDGE_PANEL)){const T=EDGE_PANEL[st],a={};for(const k of Object.keys(f.a))a[k]=o+(T[k]||0);const d=o-ovr(a);for(const k in a)a[k]+=d;
  R[st]={...f,id:"_tw_"+st,camp:"npc",canon:false,trait:null,fstyle:st,fstyleN:null,rgSty:null,nlsk:null,vet:off,a,skills:{},equip:[],aura:0,grit:0,counterPrep:false,prepBonus:false,ployNotes:false,labPrep:0,morale:65,fatigue:15,injury:0};}return R;}
function twWins(me,op,plan,n,seed){let w=0;for(let i=0;i<n;i++){const F=newFight(me,op,{seed:seed+i*13,rounds:3,planA:plan});while(!F.over){F.A.instr=aiCorner(F,F.A,F.B);F.B.instr=aiCorner(F,F.B,F.A);fightRound(F);}w+=F.result.win==="A"?1:F.result.win==="D"?.5:0;}return w/n;}
/* her stats after eight steady weeks on each programme (average luck, on a copy of the camp); then the same seeds for every programme, 80 bouts a style (the same luck for all, so only the training differs) */
function* twRun(f){const off=yield* edgeRun(f);yield;const C=JSON.parse(JSON.stringify(G));yield;const q=C.F[f.id],a0={...q.a},S={base:{...f.a}};
  for(const pr of TW_PRE){const G0=G;try{G=C;q.a={...a0};for(let w=0;w<TW_WK;w++){q.injury=0;q.fatigue=20;q.morale=65;q.drillBonus=0;q.plan={...q.plan,preset:pr,intensity:"normal"};trainWeek(C,q,()=>.5);}S[pr]={...q.a};}finally{G=G0;}yield;}
  const P=twPanel(f,off),me=a=>({...f,a:{...a},morale:65,fatigue:15,injury:0}),plan={};yield;
  for(const st in P){let b=-1;for(const pl of Object.keys(PLANS)){let w=0;for(let i=0;i<4;i++){w+=twWins(me(f.a),P[st],pl,2,501+i*26);yield;}if(w>b){b=w;plan[st]=pl;}}}
  const T={base:0};for(const pr of TW_PRE)T[pr]=0;const out=n=>{const v={};for(const pr of TW_PRE)v[pr]=Math.round((T[pr]-T.base)/(n/2*5)*100);return v;};
  for(let n=2;n<=TW_N;n+=2){for(const k in T)for(const st in P){T[k]+=twWins(me(S[k]),P[st],plan[st],2,9001+n*13);yield;}}
  return out(TW_N);}
function twAsk(f,bg){if(!f||f.injury||f.camp!=="player"||TW.bad)return;const x=twCell(f);if(x&&x.n>=TW_N)return;if(TW.job){if(TW.job.id===f.id){if(!bg)TW.job.bg=0;return;}if(bg)return;}
  const J=TW.job={id:f.id,k:twKey(f),g:twRun(f),bg:bg?1:0},g0=G,keep=(v,n)=>{if(twKey(f)===J.k){(G.tw=G.tw||{})[J.id]={k:J.k,w:gameWeek(G),v,n};if(UI.modal&&(UI.modal.type==="coachsheet"||(UI.modal.type==="advice"||UI.modal.type==="tpick")&&UI.modal.id===J.id))render();else twPaint();}},
   step=()=>{if(TW.job!==J)return;if(G!==g0||UI.fight||UI.scene||UI.montage){TW.job=null;return;}
    try{const t=performance.now(),B=J.bg?8:16;let r;do r=J.g.next();while(!r.done&&performance.now()-t<B);
      if(r.done){TW.job=null;keep(r.value,TW_N);}else setTimeout(step,J.bg?20:1);}catch(e){TW.job=null;TW.bad=1;console.warn("trworth",e);if(UI.modal&&UI.modal.type==="advice")render();}};setTimeout(step,bg?900:120);}
/* 1–3 marks per tile (three = as good as her best option right now), and one line for the programme that is picked */
const twMenu=()=>G&&G.casual?TW_PRE.filter(k=>k!=="balanced"):TW_PRE; /* Quick Mode has no "balanced" tile */
const twPips=(v,all)=>{const m=Math.max(...twMenu().map(k=>all[k]));return v<4?1:v>=m*.85?3:v>=m*.5?2:1;},TW_UP='<svg class="pxi" viewBox="0 0 5 4" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M2 0h1v1h1v1h1v2H0V2h1V1h1z"/></svg>';
const twPct=v=>Math.round(v/5)*5;
/* v1.91.535 (Man: the coach always patched the weak spot first, and for some fighters that was worse than not training on purpose):
   between fights the coach now picks from the programmes that carry three marks — her own style first, then the weak spot, then whatever helps most */
function twCoach(f){const v=twGet(f);if(!v)return null;const top=twMenu().filter(k=>twPips(v[k],v)===3);if(!top.length)return null;
  const own=mainStyle(f),wk=weakPick(f)[1],p=top.includes(own)?own:top.includes(wk)?wk:top.reduce((a,k)=>v[k]>v[a]?k:a);
  const alt=[own,wk,...twMenu().slice().sort((a,b)=>v[b]-v[a])].find(k=>k!==p);return {p,alt};}
const TW_WHY={balanced:"she improves everywhere at once",punch:"her punches land harder and her counters come faster",kick:"she kicks harder and controls the distance better",knee:"she gains the edge in the clinch and with knees",elbow:"she gets more dangerous up close",defense:"she gets hit less and reads the fight better",cond:"she stops running out of gas mid-fight and takes hits better"};
function twText(v){return twPct(v)<5?"8 normal weeks: win chance hardly moves":`8 normal weeks: win chance about +${twPct(v)}%`;}
function twPaint(){const D=document.querySelectorAll(".rp[data-tw]");if(D.length&&G){const f=G.F[D[0].dataset.f],v=twGet(f);twAsk(f);if(v)D.forEach(e=>{const x=v[e.dataset.tw];if(x==null)return;const nx=e.nextElementSibling;if(nx&&nx.classList.contains("twr"))nx.textContent=twText(x);else e.insertAdjacentHTML("afterend",`<span class="twr">${twText(x)}</span>`);});return;}
  if(typeof G!=="undefined"&&G&&!UI.modal&&UI.tab==="train"&&!UI.scene&&!UI.fight&&!G.casual||typeof G!=="undefined"&&G&&UI.modal&&UI.modal.type==="coachsheet"){const n=roster(G).find(f=>!f.injury&&!((twCell(f)||{}).n>=TW_N));if(n)twAsk(n,1);}
  const T=document.querySelectorAll(".qh-m[data-act=preset],.qh-m[data-act=qtrain]");if(!T.length||typeof G==="undefined"||!G)return;
  const id=T[0].dataset.f||(G.casual&&casPick(G)),f=G.F[id];if(!f||f.injury||f.camp!=="player")return;const v=twGet(f);twAsk(f);
  const seen=T[0].closest(".modal,.qh,main")||document,pre=seen.querySelector(".qh-pre");
  T.forEach(b=>{const k=b.dataset.v;if(!TW_PRE.includes(k)||!v)return;const n=twPips(v[k],v),o=b.querySelector(".twp");if(o){if(o.classList.contains("t"+n))return;o.remove();}b.insertAdjacentHTML("beforeend",`<span class="twp t${n}" role="img" aria-label="${twText(v[k])}">${TW_UP.repeat(n)}</span>`);});
  const cur=f.plan&&f.plan.preset;if(pre&&TW_PRE.includes(cur)){const s=pre.querySelector("small");if(s&&v){s.classList.add("twl");s.textContent=twText(v[cur]);}}}
if(typeof window!=="undefined"){const _r=render;render=function(){const r=_r.apply(this,arguments);try{twPaint();}catch(e){}return r;};}
