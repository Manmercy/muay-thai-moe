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
  return `<h2>How to win the Four Regions Championship</h2>
   <div class="rh-how">${row(1,"belt","Win 4 province belts","Travel and beat each province's champion")}
    ${row(2,"vs","Fight the regional champion","With 4 belts: 3 bouts, win 2 for the cup")}
    ${row(3,"cup","4 cups = Four Regions champion","Start with any region")}</div>
   <p class="meta center">${first?"Lose and you can try again":`So far: belts <b>${b}</b>/16 · Cups <b>${c}</b>/4`}${rgEd(G)>1?"":" · It runs for 3 years"}</p>
   <div class="mfoot"><button class="btn primary" data-act="closeModal">${first?"Let's go ▸":"I see."}</button></div>`;}
if(typeof XMODAL!=="undefined")XMODAL.rghow=m=>({body:rhHowHTML(m.first),foot:false});
if(typeof ACT!=="undefined")ACT.rghow=()=>{if(!G.region)return;REGION.css();UI.modal={type:"rghow"};render();};
{const p0=REGION.pathHTML;REGION.pathHTML=function(G){return p0.call(this,G).replace(/<h3>([^<]*)<\/h3>/,(m,t)=>`<div class="rh-h"><h3>${t}</h3><button class="btn sm" data-act="rghow">How to win</button></div>`);};}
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
  if(!M)return rhNew("rg_sign")&&REGION.tripWeek(G)?rhToMap("rg_sign","Let's go win belts. Tap <b>Travel</b>"):null;
  if(mt==="rgtravel"){gtMark("rg_sign");if(REGION.regPick(G))return rhNew("rg_first")?{k:"rg_first",mode:"area",sel:[".rgf-list"],t:"Pick your <b>first region</b> by the champion you want to meet"}:null;gtMark("rg_first");return rhNew("rg_prov")?{k:"rg_prov",mode:"area",sel:[".rgt-reg:not(.rgt-lock) .rgt-pv"],t:"Pick a <b>province</b>. Farther means pricier and more tiring"}:null;}
  if(mt==="rgplan"){gtMark("rg_sign");gtMark("rg_prov");
    if((UI.rgStep||1)===1)return rhNew("rg_who")?{k:"rg_who",mode:"info",sel:['.modal .rg-pick:has([data-act="rgparty"])'],t:"Tap a face to choose <b>who comes along</b>. The rest train at camp"}:null;
    if(rhNew("rg_fid"))return {k:"rg_fid",mode:"info",sel:[".modal .rg-pick"],t:"Pick <b>one fighter</b>. The travel cost is below"};
    return {k:"rg_go",mode:"info",sel:[".modal .mfoot"],t:document.querySelector('[data-act="rggonow"]')?"Leaving <b>ends this week at once</b>. Set everyone's training first":"You can book ahead. When that week comes, press <b>End week</b> to set off"};}
  return null;}
/* four belts in: the first time a regional champion can be challenged */
function rhSeries(R,M,mt){if(rhOff("rs")||gtDone("rs_ser"))return null;
  if(RG_ORDER.some(r=>{const c=R.champ[r]||{};return c.state==="series"||c.state==="won"||c.tries;})){RH_KEYS.rs.forEach(gtMark);return null;}
  if(!RG_ORDER.some(r=>(R.champ[r]||{}).state==="letter")||R.trip)return null;
  if(!M)return rhNew("rs_sign")?rhToMap("rs_sign","Four belts! You can now fight for the <b>regional title</b>"):null;
  if(mt==="rgtravel"){gtMark("rs_sign");return rhNew("rs_fin")?{k:"rs_fin0",mode:"tap",sel:[".rg-finbtn.hot"],t:"Tap <b>Title match</b>"}:null;}
  if(mt==="rgfin"){gtMark("rs_fin");return {k:"rs_open",mode:"tap",sel:['.modal [data-act="rgser"]'],t:"Tap <b>pick your title fighter</b>"};}
  if(mt==="rgser")return {k:"rs_ser",mode:"info",sel:[".modal .rg-pick"],t:"<b>The same fighter for all 3 bouts</b>, no changes. Pick whoever is most ready"};
  return null;}
/* on the travel map: a champion's own story waiting in a province, then the next region opening */
function rhPlanner(R,mt){if(mt!=="rgtravel"||R.trip)return null;
  if(rhNew("re_due")&&document.querySelector(".rgt-pv .ep-due"))return {k:"re_due",mode:"info",sel:[".rgt-pv button:has(.ep-due)",".rgt-pv .ep-due"],t:"📜 marks a <b>regional champion's story</b>. Go to this province to continue it"};
  if(rhNew("rn_next")&&rgEd(G)===1&&REGION.regAll(G)){const f=REGION.regFirst(G);if(RG_ORDER.some(r=>r!==f&&(REGION.beltCount(G,r)||(R.arrived||{})[r]))){gtMark("rn_next");return null;}
    return {k:"rn_next",mode:"info",sel:[`.rgt-reg:nth-child(${f===RG_ORDER[1]?1:2})`],t:"<b>The other 3 regions are open</b>. Go anywhere, or finish this one first"};}
  return null;}
/* the way to a page inside the camp tab */
function rhCamp(grp,sub,key,t1,t2){if(UI.tab!=="camp")return rhTab("camp",key,t1);const cur=UI.csub||"money",g=CAMP_GROUPS.find(x=>x[0]===grp);
  if(!g||cur===sub)return null;if(!g[3].some(x=>x[0]===cur))return {k:key+"_g",mode:"tap",sel:[`[data-act="cgroup"][data-v="${grp}"]`],t:t2};
  return {k:key+"_s",mode:"tap",sel:[`.csubchips [data-act="csub"][data-v="${sub}"]`],t:t2};}
function rhRookie(M){if(M||rhOff("rk")||gtDone("rk_lic")||typeof rkOn!=="function"||!rkOn(G)||!(G.rk&&G.rk.intro)||(G.pops&&G.pops.length))return null;const L=rkList(G);
  if(L.some(k=>k.mentor)||roster(G).some(f=>rkLic(f)>0)){RH_KEYS.rk.forEach(gtMark);return null;}
  if(!L.length)return null;const on=UI.tab==="camp"&&UI.csub==="rookie";
  if(!on)return rhNew("rk_go")?rhCamp("people","rookie","rk_go0","Your first <b>rookie</b> is here. Look in <b>Camp</b>","Tap <b>"+(CAMP_GROUPS.find(x=>x[0]==="people")[3].some(x=>x[0]===(UI.csub||"money"))?"Rookie":"People")+"</b>"):null;
  gtMark("rk_go");if(rhNew("rk_row"))return {k:"rk_row",mode:"info",sel:[".rkpage .rkrow"],t:"Rookies <b>train and fight on their own</b>. With a mentor they grow faster"};
  return {k:"rk_lic",mode:"info",sel:[".rkpage .rklic"],t:"A main fighter must <b>pass the licence exam</b> here before she can mentor"};}
function rhBranch(M,mt){if(rhOff("br")||gtDone("br_mail")||typeof brList!=="function"||(G.pops&&G.pops.length))return null;const L=brList(G),open=RG_ORDER.filter(r=>brCanOpen(G,r)),on=UI.tab==="camp"&&UI.csub==="branch";
  if(!L.length){if(!open.length||M||gtDone("br_land"))return null;
    if(!on)return rhNew("br_go")?rhCamp("biz","branch","br_go0","You can open a <b>branch camp</b> now. Look in <b>Camp</b>","Tap <b>"+(CAMP_GROUPS.find(x=>x[0]==="biz")[3].some(x=>x[0]===(UI.csub||"money"))?"Branch: ":"Business")+"</b>"):null;
    gtMark("br_go");if(document.querySelector(".brpick"))return {k:"br_land",mode:"info",sel:[".brpick .brloc"],t:"In town: <b>more students, but expensive</b>. A village is cheap and roomy. You can't move later"};
    return {k:"br_tour",mode:"tap",sel:[".brcard.new"],t:"Tap to <b>see the land</b>. It costs nothing yet"};}
  if(L.length>1||L.some(r=>gameWeek(G)-(G.branch[r].open||0)>8)){["br_go","br_land","br_in","br_staff","br_ord","br_mail"].forEach(gtMark);return null;}
  if(mt==="branch"){gtMark("br_in");const tab=UI.brTab||"fac";
    if(!gtDone("br_ord")&&tab!=="staff")return {k:"br_tab",mode:"tap",sel:['[data-act="brtab"][data-v="staff"]'],t:"A branch runs itself, but <b>hire people</b> first"};
    if(rhNew("br_staff"))return {k:"br_staff",mode:"info",sel:['[data-brs="staff"] .item'],t:"<b>Teachers</b> bring students, <b>trainers</b> build fighters, the <b>manager</b> watches the money"};
    if(rhNew("br_ord"))return {k:"br_ord",mode:"info",sel:['[data-brs="ord"] .brords'],t:"Set <b>orders</b> once and the branch follows them every week"};
    return {k:"br_mail",mode:"info",sel:[".brstats"],t:"A <b>monthly report</b> comes to your mailbox. No need to check every week"};}
  if(!M&&on&&rhNew("br_in"))return {k:"br_in0",mode:"tap",sel:[".brcard:not(.new)"],t:"The branch is open! Tap to look inside"};
  return null;}
/* foreign coaches open with the chapter: one line, only when the player is on the staff page */
function rhCoach(M){if(M||!rhNew("fc_hire")||UI.tab!=="camp"||UI.csub!=="staff")return null;const K=Object.keys(STAFF).filter(k=>STAFF[k].tier==="intl");
  if(!K.length||K.every(k=>staffLocked(G,k)))return null;if((G.staff||[]).some(k=>K.includes(k))){gtMark("fc_hire");return null;}
  return {k:"fc_hire",mode:"info",sel:[`.staff:has([data-act="hirestaff"][data-v="${K[0]}"])`],t:"You can hire <b>foreign coaches</b> now. Pricey, but the whole camp trains better"};}

{const _s=gtStep;gtStep=function(){let r=_s();if(r)return r;try{r=rhStep();}catch(e){console.error(e);r=null;}return r;};}
{const _k=ACT.gtskip;ACT.gtskip=function(){const g=gtCur&&String(gtCur.k).slice(0,2);if(g&&RH_KEYS[g]&&gtCur.k[2]==="_"){G.rhSkip=G.rhSkip||{};G.rhSkip[g]=1;try{save();}catch(e){}document.querySelectorAll(".gt-ov").forEach(e=>e.remove());gtCur=null;render();return;}return _k.apply(this,arguments);};}
/* the rule card comes up once, the first quiet moment after the gala */
{const _r=render;render=function(){try{const R=typeof G!=="undefined"&&G&&G.region;if(R&&!G.casual&&R.gala&&R.galaDone&&regionOn()&&!gtDone("rg_how")&&rhIdle()){gtMark("rg_how");if(!rhBeen(R)){REGION.css();UI.modal={type:"rghow",first:1};save();}}}catch(e){}return _r.apply(this,arguments);};}
