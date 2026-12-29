/* v1.91.567 (Man 28 Dec: "one more popup for the four-region chapter: coming soon, a countdown, and what it takes to get in").
   Same family as the update popup (.wn2). Before the chapter opens it counts down and shows both ways in, with this camp's own progress;
   at zero (RG_AT in engine.js) the chapter opens by itself and the same window comes back once, saying "open now":
   a camp past Arc 3 gets its invitation there and then and one tap opens the letter; anyone else is taken to the story map, to the step they are on.
   Shows once per save, after the update popup; the locked Arc 4 card on the story map brings it back any time. */
/* RG_AT is in engine.js — change it together with RG_WHEN */
const RG_WHEN="Opens 30 Dec 2026, 18:00 (Thai time)";
const rsLeft=()=>Math.max(0,RG_AT-Date.now());
const rsCd=()=>{const s=Math.floor(rsLeft()/1000),p=n=>String(n).padStart(2,"0");return [String(Math.floor(s/86400)),p(Math.floor(s/3600)%24),p(Math.floor(s/60)%60),p(s%60)];};
/* chained = straight after the update popup; on its own it waits until a new camp is past its first weeks */
function rgSoonDue(chained){if(!G||G.ended||G.trial||G.region&&(!REGION_LIVE||G.region.gala))return false;if((G.rgTz||0)>=(REGION_LIVE?2:1))return false;
  if(!REGION_LIVE&&!rsLeft())return false;return !!chained||(G.season||1)>1||(G.week||1)>=4;}
function rgSoonCdHTML(){if(!rsLeft())return `<p class="rgs-w">It is time. Opening the arena, just a moment!</p>`;const v=rsCd(),L=["days","hours","min","sec"];
  return `<div class="rgs-cd noroll" data-rgcd role="timer">${v.map((x,i)=>`<span><b>${x}</b><small>${L[i]}</small></span>`).join("")}</div><p class="rgs-w">${RG_WHEN}</p>`;}
/* the camp's road to the letter: three chapters, how far each one is */
function rgSoonRoad(){if(G.casual||typeof upgOn!=="function"||!upgOn())return "";
  return `<span class="rgs-r noroll">${[1,2,3].map(n=>{const d=saArcDone(G,n),p=d?100:saArcOpen(G,n)?Math.round(saArcProg(G,n)*100):0;return `<span class="${d?"ok":""}"><em>Arc ${n}${d?" ✓":""}</em><u style="--p:${p}%"></u></span>`;}).join("")}</span>`;}
/* past Arc 3: nothing left to wait for (a camp that lent Ploy out waits for her to come home) */
const rgInvited=()=>!!(G&&!G.casual&&(G.region||regionReady(G)||G.vec&&!G.vec.legacy&&G.vec.end2));
function rgSoonHTML(m){const live=REGION_LIVE,q=typeof saArcReq==="function"&&!G.casual&&typeof upgOn==="function"&&upgOn(),V=G.vec,done=q&&saArcDone(G,3),loan=done&&V&&!V.legacy&&V.end==="loan"&&!V.end2;
  const li=(ic,t,b,x="")=>`<li><i>${PIC(ic)}</i><span><b>${t}</b><small>${b}</small>${x}</span></li>`;
  return `<div class="wnew wn2 rgs"><div class="rgs-a"><div class="rgs-h"><span>${live?"OPEN TODAY":[..."COMING SOON"].map((c,i)=>c===" "?" ":`<i style="--i:${i}">${c}</i>`).join("")}</span><h2>Four Regions Championship</h2></div>
    <figure><div class="rgs-four" role="img" aria-label="Baibua, Tabtim, Alicia, Chaba">${[0,1,2,3].map(i=>`<i style="--i:${i};background-image:url(${ASSET}rg_four.webp);background-position:${(i*100/3).toFixed(3)}% 0"></i>`).join("")}</div><figcaption>${[["North","Baibua"],["Isan","Tabtim"],["Central","Alicia"],["South","Chaba"]].map(([r,n],i)=>`<span class="c${i}"><b>${n}</b><small>${r}</small></span>`).join("")}</figcaption></figure>
    ${live?"":rgSoonCdHTML()}</div>
    <div class="rgs-b"><h3>${live?"Two ways in":"On opening day, two ways in"}</h3>
    <ul>${li("envo","Finish Arc 3 in your camp",live&&rgInvited()?"You finished it. The invitation is at your camp":loan?"Done. Once Ploy is back at the camp, the invitation comes":done?"You did it. The invitation will come to your camp":"Win or lose, the invitation comes",done||live&&rgInvited()?"":rgSoonRoad())}
    ${li("v_glove","Not there yet? Try the demo","Tap \"Try the Four Regions\" on the title screen: 1 region, apart from your camp")}</ul>
    <p class="wn2f">Kru Daeng says: a Lv.18 fighter is enough to start</p></div></div>
    <div class="mfoot">${live?rgInvited()?`<button class="btn primary rgs-go" data-act="rgsoonmail">${PIC("envo")} Open the invitation ▸</button>`:`<button class="btn" data-act="rgsoontry">Try the demo</button>${G.casual?"":`<button class="btn primary rgs-go" data-act="rgsoonway">Show me the way ▸</button>`}`:`<button class="btn primary" data-act="rgsoonok">${m&&m.back?"Back":"Back to training ▸"}</button>`}</div>`;}
if(typeof UPG_MODAL!=="undefined")UPG_MODAL.rgsoon=rgSoonHTML;
/* the locked Arc 4 card on the story map */
const rgSoonCard=()=>`${rgSoonCdHTML()}<button class="btn gold" data-act="rgsoonopen">See how to get in</button>`;
{const _w=maybeWhatsNew;maybeWhatsNew=function(){_w.apply(this,arguments);if(G&&!UI.modal&&!UI.scene&&rgSoonDue())UI.modal={type:"rgsoon"};};
 const seen=()=>{if(!G)return;G.rgTz=Math.max(G.rgTz||0,REGION_LIVE?2:1);};
 const _n=ACT.newsok;ACT.newsok=function(){const r=_n.apply(this,arguments);if(!UI.modal&&rgSoonDue(1)){UI.modal={type:"rgsoon"};render();}return r;};
 const _c=ACT.closeModal;ACT.closeModal=function(){if(UI.modal&&UI.modal.type==="rgsoon"){ACT.rgsoonok();return;}return _c.apply(this,arguments);};
 const _b=ACT.closeModalBg;ACT.closeModalBg=function(d,e){if(UI.modal&&UI.modal.type==="rgsoon"&&e&&e.target.classList.contains("overlay")){ACT.rgsoonok();return;}return _b.apply(this,arguments);};
 Object.assign(ACT,{rgsoonopen:()=>{UI.modal={type:"rgsoon",back:UI.modal&&UI.modal.type==="arcmap"?UI.modal:null};render();},
  rgsoonok:()=>{const b=UI.modal&&UI.modal.back;seen();UI.modal=b||null;save();render();},
  /* the invitation, now: it is written on the spot if this week's post has not brought it yet */
  rgsoonmail:()=>{seen();if(!G.region)regionStart(G);try{regionLoad().catch(()=>{});}catch(e){}const m=[...(G.mail||[])].filter(x=>x.kind==="letter"&&x.tone==="naka").sort((a,b)=>(b.season||1)*60+b.wk-(a.season||1)*60-a.wk)[0];save();AU.sfx&&AU.sfx("gift");if(m)ACT.mopen({v:m.id});else ACT.mail({});},
  /* the way there: the story map on the step this camp is at, with a line saying where it leads */
  rgsoonway:()=>{seen();save();ACT.arcmap({v:saCurArc(G),src:"rgsoon"});},
  rgsoontry:()=>{seen();save();UI.modal=null;UI.trFrom="letter";if(typeof twGo==="function")twGo("trial");}});}
/* the clock: only the numbers on screen change, nothing is drawn again until it reaches zero */
if(typeof setInterval!=="undefined"&&typeof document!=="undefined"){const calm=()=>{try{return matchMedia("(prefers-reduced-motion:reduce)").matches;}catch(e){return true;}};
  setInterval(()=>{try{const L=document.querySelectorAll("[data-rgcd]");if(!L.length)return;if(!rsLeft()){if(!REGION_LIVE)REGION_LIVE=true;render();return;}const v=rsCd();
    L.forEach(d=>d.querySelectorAll("b").forEach((b,i)=>{if(b.textContent===v[i])return;b.textContent=v[i];if(b.animate&&!calm())b.animate([{transform:"translateY(-5px)"},{transform:"translateY(2px)"},{transform:"none"}],{duration:180,easing:"ease-out"});}));}catch(e){}},1000);}
/* a page that is open when the clock runs out: the chapter opens under the player, and the window comes up at the next quiet moment on the camp page */
if(typeof setInterval!=="undefined"&&typeof document!=="undefined"&&!REGION_LIVE)var RG_FLIP=setInterval(()=>{if(!REGION_LIVE&&rsLeft())return;REGION_LIVE=true;if(typeof G!=="undefined"&&G){if(UI.modal||UI.scene||UI.fight||UI.montage||UI.tab!=="home"||typeof onStage==="function"&&onStage())return;clearInterval(RG_FLIP);if(rgSoonDue()){UI.modal={type:"rgsoon"};try{AU.sfx("level");}catch(e){}}}else clearInterval(RG_FLIP);render();},2000);
if(typeof UPG_MODAL!=="undefined"){const o=UPG_MODAL.arcmap;if(o)UPG_MODAL.arcmap=function(){const h=o.apply(this,arguments);return UI.arcFrom==="rgsoon"&&G&&!G.region?`<div class="rgway"><img src="${faceSrc("coach")}" alt=""><p>${G.vec&&G.vec.end==="loan"&&!G.vec.end2?"The invitation arrives once Ploy is back at the camp":"Keep clearing the pinned stage. Finish Arc 3 and the Four Regions invitation arrives by itself"}</p></div>${h}`:h;};}
