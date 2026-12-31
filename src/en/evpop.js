/* ================= v1.91.613 (Man, 30 Dec 2026, 23:10): "spread the content so it comes little by little but keeps coming. A popup for a long event may show every time the game is opened — let them tick 'don't open again'" =================
   One popup at the most each time the game is opened, on a quiet camp page, three quiet seconds after everything has settled. Several running at once take turns: the one shown longest ago goes first.
   Never together with another popup of the same visit, never twice within two hours (a phone reloads the page by itself), not in the first two weeks of a camp. The tick is kept on this device, for that event only.
   A new long event needs one line in EVP. */
const EVP_GAP=2*36e5,evpDate=(a,b)=>{const d=hnTh(),t=(d.getUTCMonth()+1)*100+d.getUTCDate();return a<=b?t>=a&&t<=b:t>=a||t<=b;};
const EVP={
 ny7:{on:G=>hnDay()>=0&&hnGot(G)<7,open:()=>hnOpen("auto")},
 kid:{fest:1},cny:{fest:1},val:{fest:1},
 inv:{on:G=>evpDate(116,128)&&invN(G)<3}};
for(const k in EVP)if(EVP[k].fest)EVP[k].on=G=>typeof fevOn==="function"&&fevOn(k)&&evOpen(G);
const evpGet=()=>{try{return JSON.parse(localStorage.getItem("mtm_evp")||"{}")||{};}catch(e){return null;}},evpPut=o=>{try{localStorage.setItem("mtm_evp",JSON.stringify(o));return true;}catch(e){return false;}};
const evpKey=k=>k+(k==="inv"?"":"_"+hnYr()); /* next year's festival asks again */
const evpList=()=>{const M=evpGet();if(!M)return [];return Object.keys(EVP).filter(k=>EVP[k].on(G)&&!(M[evpKey(k)]||{}).off).sort((a,b)=>((M[evpKey(a)]||{}).at||0)-((M[evpKey(b)]||{}).at||0));};
let evpDone=0,evpT0=0,evpWhat=null;
function evpTick(){if(evpDone||typeof G==="undefined"||!G)return;if(hyDue())return;const m=UI.modal&&UI.modal.type;if(["whatsnew","fbpop","xlast","xname","xdraw","rgsoon","rgfix","feat","sptut","drpop"].includes(m)){evpDone=1;return;}
 if(typeof popQuiet!=="function"||!popQuiet()||G.casual||gameWeek(G)<3||!document.querySelector(".camp-wrap")){evpT0=0;return;}
 if(typeof xlcOn==="function"&&xlcOn()&&thDay(popAt("mtm_xlast"))!==thDay(Date.now())||typeof xnqOn==="function"&&xnqOn())return; /* the prize draw asks first */
 const now=Date.now();if(!evpT0){evpT0=now;return;}if(now-evpT0<3000)return;evpDone=1;
 const M=evpGet();if(!M||now-(M.last||0)<EVP_GAP)return;const k=evpList()[0];if(!k)return;const id=evpKey(k),o=M[id]=M[id]||{};o.n=(o.n||0)+1;o.at=now;M.last=now;if(!evpPut(M))return;
 evpWhat={k,n:o.n,t:now};if(EVP[k].open)EVP[k].open();else UI.modal={type:"evp",k,auto:1};render();popT("event_popup",{id:k,n:o.n});}
setInterval(()=>{try{if(document.visibilityState==="visible")evpTick();}catch(e){}},700);
/* the foot of such a window: the tick and one button. Opened by hand there is nothing to tick */
function evpFoot(k,auto,go){const M=evpGet()||{},off=!!(M[evpKey(k)]||{}).off;return `<div class="evpf${go?" two":""}">${auto?`<button class="evpt" data-act="evpoff" data-v="${k}" role="checkbox" aria-checked="${off}"><i>${off?CHECK_PX:""}</i>Don't show again</button>`:"<span></span>"}<button class="btn${go?" ghost":""}" data-act="evpclose">${auto?"Later":"Close"}</button>${go||""}</div>`;}
function evpHTML(){const k=UI.modal.k,E=typeof FEV!=="undefined"&&FEV[k];
 if(E){const W=fevWin(k),n=Math.max(0,Math.round((new Date(W.to+"T00:00:00")-new Date(todayStr()+"T00:00:00"))/864e5)),L=fevOf(G,k);
  return `<div class="wnew wn2 evp"><div class="evp-p" style="background-image:url(${ASSET+E.img})"><span>${n?`${n} days left`:"last day"}</span></div><h2>${E.n}: ${E.t}</h2></div>${evpFoot(k,1,`<button class="btn primary" data-act="evpgo" data-v="${k}">${L?"Keep playing ▸":"Go to the event ▸"}</button>`)}`;}
 return `<div class="wnew wn2 evp"><div class="evp-p inv" style="background-image:url(${ASSET}bg_camp_night.webp)">${["pal","gang","star"].map((o,i)=>invWear(["mali","kati","rin"][i],o,110)).join("")}</div><h2>Invite a friend, you both get an outfit</h2><p class="wn2l">You still have envelopes left</p></div>${evpFoot(k,1,`<button class="btn primary" data-act="evpgo" data-v="inv">See the envelopes ▸</button>`)}`;}
UPG_MODAL.evp=evpHTML;
const evpEnd=how=>{if(!evpWhat)return;const M=evpGet()||{};popT("event_popup_end",{id:evpWhat.k,n:evpWhat.n,how,off:!!(M[evpKey(evpWhat.k)]||{}).off,s:Math.round((Date.now()-evpWhat.t)/1000)});evpWhat=null;};
Object.assign(ACT,{evpoff:d=>{const M=evpGet();if(!M)return;const o=M[evpKey(d.v)]=M[evpKey(d.v)]||{};o.off=o.off?0:1;evpPut(M);AU.sfx("ui");render();},
 evpclose:()=>{evpEnd("later");UI.modal=null;render();},
 evpgo:d=>{evpEnd("go");if(d.v==="inv")ACT.invopen({v:"popup"});else ACT.fevgo({v:d.v});}});
/* the other ways out of the same window */
{const w=(k,h)=>{const o=ACT[k];if(typeof o==="function")ACT[k]=function(){if(evpWhat)evpEnd(h);return o.apply(this,arguments);};};w("closeModal","x");w("closeModalBg","x");w("ny7use","code");w("ny7dc","discord");}
/* ---------- what else PostHog should know about these parts (Man, 30 Dec: "try to put PostHog at the different spots"): which guide chapter, which settings page, which letter, what is worn ---------- */
{const T=popT,W=(k,f)=>{const o=ACT[k];if(typeof o!=="function")return;ACT[k]=function(d,e){try{f(d||{},e);}catch(x){}return o.apply(this,arguments);};};let gt=0,gc=null;
 const guEnd=()=>{if(gc)T("guide_read",{chapter:gc,s:Math.round((Date.now()-gt)/1000)});gc=null;};
 W("guide",()=>T("guide_open",{from:UI.modal&&UI.modal.type||UI.tab}));
 setInterval(()=>{try{const m=UI.modal,c=m&&m.type==="guide"?String(m.ch||m.v||m.k||UI.guide||UI.gch||"index"):null;if(c!==gc){guEnd();if(c){gc=c;gt=Date.now();}}}catch(e){}},600);
 W("setpage",d=>d.v&&T("settings_page",{page:d.v}));W("settings",()=>T("settings_open",{tab:UI.tab}));
 W("mopen",d=>{const m=(G&&G.mail||[]).find(x=>x.id===d.v);if(m&&!m.read)T("letter_open",{kind:m.kind,ev:m.ev||null});});
 W("outfit",d=>T("outfit_wear",{id:d.v,girl:d.id}));W("outfitall",d=>T("outfit_wear",{id:d.v,girl:"all"}));W("cgift",d=>T("gift_box",{kind:d.v}));
 document.addEventListener("click",e=>{const a=e.target&&e.target.closest&&e.target.closest('a[href*="discord.gg"]');if(a&&!["ny7dc","dcgo"].includes(a.dataset.act))T("discord_open",{from:UI.modal&&UI.modal.type||UI.tab||"title"});},true);}
