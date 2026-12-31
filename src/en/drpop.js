/* ================= v1.91.627 (Man, 31 Dec 2026, 17:30): "let it open on the 2nd, with a popup, light like a GIF, and a button to go and try" =================
   Grandpa's dream stairs open by the clock (DREAM_AT in arcs.js, 2 Jan 2027, 00:00 in Thailand), also on a page that is already open.
   One window, once per camp, on a quiet camp page: a short silent loop filmed in the game, one line, "ลองไปเล่น". It opens the stairs there and then, whatever week the camp is in
   (without it they come in week 16 as before). Only for the first month, and not before a camp's fourth week. #upgdev opens everything early for testers. */
const DRP_END=DREAM_AT+30*864e5;
const drPopDue=()=>!!(typeof G!=="undefined"&&G&&!G.ended&&!G.trial&&!G.demo&&!G.casual&&!G.drPop&&dreamOn()&&dreamNow()<DRP_END&&!(G.dstair&&G.dstair.seen)&&((G.season||1)>1||(G.week||1)>=4));
function drPopHTML(){return `<div class="wnew wn2 drp"><div class="drp-v wnv"><img src="${ASSET}dr_pop.webp" alt="" width="480" height="320"><span>Out today</span></div><h2>Grandpa's Dream Stairs</h2><p class="wn2l">Grandpa Chai takes the whole camp up 50 floors of his memories. Somebody waits at the top</p><p class="wn2f">Bouts outside the calendar. No week spent, nobody tired</p></div>
  <div class="mfoot"><button class="btn" data-act="drpoplater">Later</button><button class="btn primary" data-act="drpopgo">Try it ▸</button></div>`;}
if(typeof UPG_MODAL!=="undefined")UPG_MODAL.drpop=drPopHTML;
/* seen: the stairs are open for this camp from now on, and the older "new arena" card and lesson have nothing left to say */
function drPopSeen(how){if(!G)return;G.drPop=1;const U=spU(G);if(U.lad==null)U.lad=absWeek(G);(G.spAnn=G.spAnn||{}).lad=1;(G.spTut=G.spTut||{}).lad=1;if(typeof popT==="function")popT("dream_popup",{how,week:gameWeek(G)});}
{const _c=ACT.closeModal,_b=ACT.closeModalBg;
 ACT.closeModal=function(){if(UI.modal&&UI.modal.type==="drpop"){ACT.drpoplater();return;}return _c.apply(this,arguments);};
 ACT.closeModalBg=function(d,e){if(UI.modal&&UI.modal.type==="drpop"&&e&&e.target.classList.contains("overlay")){ACT.drpoplater();return;}return _b.apply(this,arguments);};
 Object.assign(ACT,{drpoplater:()=>{drPopSeen("later");UI.modal=null;save();render();},
  drpopgo:()=>{drPopSeen("go");UI.modal=null;save();ACT.dreamopen({});}});}
/* the loop comes over the still picture; reduced motion, data saver or a phone that refuses to play keep the still */
function drPopVid(){const b=document.querySelector(".drp-v");if(!b||b.querySelector("video")||typeof JUICE_RM==="function"&&JUICE_RM()||navigator.connection&&navigator.connection.saveData)return;
  const v=document.createElement("video");v.muted=v.defaultMuted=v.loop=v.playsInline=true;v.setAttribute("muted","");v.setAttribute("playsinline","");v.disablePictureInPicture=true;v.tabIndex=-1;v.setAttribute("aria-hidden","true");v.onplaying=()=>v.classList.add("on");v.onerror=()=>v.remove();v.src=ASSET+"dr_pop.mp4";b.insertBefore(v,b.querySelector("span"));const q=v.play();if(q&&q.catch)q.catch(()=>v.remove());}
let drpT0=0;
if(typeof setInterval!=="undefined"&&typeof document!=="undefined")setInterval(()=>{try{if(UI.modal&&UI.modal.type==="drpop"){drPopVid();return;}
  if(document.visibilityState!=="visible"||!drPopDue()||!popQuiet()||typeof hyDue==="function"&&hyDue()||!document.querySelector(".camp-wrap")){drpT0=0;return;}
  const now=Date.now();if(!drpT0){drpT0=now;const i=new Image();i.src=ASSET+"dr_pop.webp";return;}if(now-drpT0<1400)return;UI.modal={type:"drpop"};try{AU.sfx("level");}catch(e){}render();drPopVid();}catch(e){}},600);
