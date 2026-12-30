/* v1.91.543 (Man 25 Dec: "after the opening gala, is the travel button open, does anyone teach how to travel and what wins the tournament?
   when do the other systems open, and are they taught?") — Kru Daeng's lessons for the regional chapter, on the same ring-the-button engine as gtour.js.
   One short line a step · each lesson once, when its system opens · "ข้ามการสอน" turns off that lesson only.
   rg = how to win + the first trip · rs = the first title series · re = a champion's own story · rk = rookies · br = branch camps · fc = foreign coaches.
   A camp that already knows a system (belts won, a branch running…) never gets its lesson. Ships with region.js. */
const RH_KEYS={rg:["rg_how","rg_sign","rg_first","rg_prov","rg_who","rg_fid","rg_go"],rs:["rs_sign","rs_fin","rs_ser"],rn:["rn_next"],re:["re_due"],rk:["rk_go","rk_row","rk_lic"],br:["br_go","br_land","br_in","br_staff","br_ord","br_mail"],fc:["fc_hire"]};
const rhOff=g=>!!(G.rhSkip&&G.rhSkip[g]);
const rhNew=k=>!gtDone(k)&&!rhOff(k.slice(0,2));
/* v1.91.582 (Man, 29 Dec: "less teaching from Kru Daeng, not so often, in the week too"): what is left is where to tap, once, when something opens: the truck, the title series, the rookies' page, the branch page.
   Everything that only explained (a waiting story, the next region, rookies, land, staff, orders, reports, foreign coaches) is gone: those pages say it themselves. Two lessons never come within four weeks of each other */
const RH_GAP=4;function rhPace(r){if(!r)return r;const g=String(r.k).slice(0,2),w=gameWeek(G),L=G.rhLast;if(g!=="rs"&&g!=="rg"&&L&&L.g!==g&&w-L.w<RH_GAP)return null;if(!L||L.g!==g)G.rhLast={g,w};return r;}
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
  const R=G.region,M=UI.modal,mt=M&&M.type;return rhPace(rhTravel(R,M,mt)||rhSeries(R,M,mt)||rhRookie(M,mt)||rhBranch(M,mt));}
/* the way to the travel map from wherever the player is: the button on the regional tab, or the signpost on the camp picture */
function rhToMap(key,t){if(UI.tab==="fights"&&UI.fsub==="region")return {k:key,mode:"tap",sel:['.rg-path [data-act="rgtravel"]:not([disabled])'],t};
  if(UI.tab!=="home")return rhTab("home",key+"_h",t);return {k:key,mode:"tap",sel:[UI.campBack?".cbgo":".tripvan"],t};}
function rhTravel(R,M,mt){if(!REGION.travelOk(G)||!gtDone("rg_how")||rhOff("rg")||gtDone("rg_go"))return null;
  if(rhBeen(R)){RH_KEYS.rg.forEach(gtMark);return null;}
  if(!M)return rhNew("rg_sign")&&REGION.tripWeek(G)?rhToMap("rg_sign","Time to win some belts. Tap the <b>camp truck</b>"):null;
  /* v1.91.566: the map and the party page speak for themselves (one question a screen, the button says what happens) — the guide only leads to the truck */
  if(mt==="rgtravel"||mt==="rgplan"){RH_KEYS.rg.forEach(k=>{if(k!=="rg_go"||mt==="rgplan")gtMark(k);});return null;}
  return null;}
/* four belts in: the first time a regional champion can be challenged */
function rhSeries(R,M,mt){if(rhOff("rs")||gtDone("rs_ser"))return null;
  if(RG_ORDER.some(r=>{const c=R.champ[r]||{};return c.state==="series"||c.state==="won"||c.tries;})){RH_KEYS.rs.forEach(gtMark);return null;}
  if(!RG_ORDER.some(r=>(R.champ[r]||{}).state==="letter")||R.trip)return null;
  if(!M)return rhNew("rs_sign")?rhToMap("rs_sign","Four belts! You can now fight for the <b>regional title</b>"):null;
  if(mt==="rgtravel"){gtMark("rs_sign");return rhNew("rs_fin")?{k:"rs_fin0",mode:"tap",sel:[".rm-pin.fin.hot"],t:"Tap the <b>champion</b> that is flashing"}:null;}
  if(mt==="rgfin"){gtMark("rs_fin");return {k:"rs_open",mode:"tap",sel:['.modal [data-act="rgser"]'],t:"Tap <b>pick your title fighter</b>"};}
  if(mt==="rgser")return {k:"rs_ser",mode:"info",sel:[".modal .rg-pick"],t:"<b>The same fighter for all 3 bouts</b>, no changes. Pick whoever is most ready"};
  return null;}
/* the way to a page inside the camp tab */
function rhCamp(grp,sub,key,t1,t2){if(UI.tab!=="camp")return rhTab("camp",key,t1);const cur=UI.csub||"money",g=CAMP_GROUPS.find(x=>x[0]===grp);
  if(!g||cur===sub)return null;if(!g[3].some(x=>x[0]===cur))return {k:key+"_g",mode:"tap",sel:[`[data-act="cgroup"][data-v="${grp}"]`],t:t2};
  return {k:key+"_s",mode:"tap",sel:[`.csubchips [data-act="csub"][data-v="${sub}"]`],t:t2};}
function rhRookie(M,mt){if(M&&mt!=="rkman"||rhOff("rk")||gtDone("rk_lic")||typeof rkOn!=="function"||!rkOn(G)||!(G.rk&&G.rk.intro)||(G.pops&&G.pops.length))return null;const L=rkList(G);
  if(L.some(k=>k.mentor||k.tc)){RH_KEYS.rk.forEach(gtMark);return null;}
  if(!L.length||(G.rk.ap&&G.rk.ap.c))return null;if(M)return rkFreeT(G)?{k:"rk_lic",mode:"info",sel:[".modal .rkx-ps"],t:"Tap a <b>coach</b>. Our own fighters teach better, but they need to pass the exam first"}:null;const on=UI.tab==="camp"&&UI.csub==="rookie";
  if(!on)return rhNew("rk_go")?rhCamp("people","rookie","rk_go0","Your first <b>rookie</b> is here. Look in <b>Camp</b>","Tap <b>"+(CAMP_GROUPS.find(x=>x[0]==="people")[3].some(x=>x[0]===(UI.csub||"money"))?"Rookie":"People")+"</b>"):null;
  return rkFreeT(G)?{k:"rk_row",mode:"tap",sel:['.rkx-t[data-act="rkman"]'],t:"Tap to pick a <b>coach</b> for the rookie"}:null;}
function rhBranch(M,mt){if(rhOff("br")||gtDone("br_mail")||typeof brList!=="function"||(G.pops&&G.pops.length))return null;const L=brList(G),open=RG_ORDER.filter(r=>brCanOpen(G,r)),on=UI.tab==="camp"&&UI.csub==="branch";
  if(!L.length){if(!open.length||M||gtDone("br_land"))return null;
    if(!on)return rhNew("br_go")?rhCamp("biz","branch","br_go0","You can open a <b>branch camp</b> now. Look in <b>Camp</b>","Tap <b>"+(CAMP_GROUPS.find(x=>x[0]==="biz")[3].some(x=>x[0]===(UI.csub||"money"))?"Branch: ":"Business")+"</b>"):null;
    RH_KEYS.br.forEach(gtMark);return null;}
  RH_KEYS.br.forEach(gtMark);return null;}
{const _s=gtStep;gtStep=function(){let r=_s();if(r)return r;if(typeof onStage==="function"&&onStage())return null;/* v1.91.578: her hand came up over the road and the mini-games and shut them */try{r=rhStep();}catch(e){console.error(e);r=null;}return r;};}
{const _k=ACT.gtskip;ACT.gtskip=function(){const g=gtCur&&String(gtCur.k).slice(0,2);if(g&&RH_KEYS[g]&&gtCur.k[2]==="_"){G.rhSkip=G.rhSkip||{};G.rhSkip[g]=1;try{save();}catch(e){}document.querySelectorAll(".gt-ov").forEach(e=>e.remove());gtCur=null;render();return;}return _k.apply(this,arguments);};}
/* the rule card comes up once, the first quiet moment after the gala */
{const _r=render;render=function(){try{const R=typeof G!=="undefined"&&G&&G.region;if(R&&!G.casual&&R.gala&&R.galaDone&&regionOn()&&!gtDone("rg_how")&&rhIdle()){gtMark("rg_how");if(!rhBeen(R)){REGION.css();UI.modal={type:"rghow",first:1};save();}}}catch(e){}return _r.apply(this,arguments);};}
