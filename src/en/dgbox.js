/* ================= v1.91.561 (Man, 27 Dec 2026): "take the daily / time gift out of the top right and let it float on the camp page: take it and it is gone, and when it is time it bounces back" =================
   A box falls into the yard of the camp picture whenever something is waiting (the day's check-in, or a playing-time present). One tap opens it and takes everything at once.
   The seven-day calendar is still there, under Settings. The rewards themselves are daily.js, unchanged. */
const CG={t0:0,fx:null};
const cgOn=()=>!!(typeof G!=="undefined"&&G&&G.F&&!G.casual&&!(typeof casualOn==="function"&&casualOn(G))&&(typeof featOn!=="function"||featOn("dgift")));
const cgReady=()=>cgOn()&&giftBadge()>0;
const cgBusy=()=>!!(UI.modal||UI.scene||UI.fight||UI.montage||UI.title);
FXN.cgland=(D,t)=>{SV.o(D,t,"sine",150,.6,.002,.14,62);SV.n(D,t,"lowpass",700,.7,.3,.06);SV.wood(D,t+.17,.12,0);SV.wood(D,t+.29,.07,1);};
FXN.cgopen=(D,t)=>{for(let i=0;i<3;i++)SV.wood(D,t+i*.085,.1,i%2);SV.n(D,t+.3,"bandpass",1400,.8,.4,.09,4800);[72,76,79,84,88].forEach((m,i)=>SV.mal(D,t+.34+i*.055,m,.15));SV.bell(D,t+.62,96,.05);};
function cgHTML(){if(!cgReady()){CG.t0=0;return "";}if(!CG.t0){if(cgBusy())return "";CG.t0=performance.now();if(document.visibilityState==="visible")setTimeout(()=>{if(document.querySelector(".cgift"))AU.sfx("cgland");},JUICE_RM()?0:330);}
  const el=Math.min(60000,performance.now()-CG.t0);
  return `<div class="cgclip"><button class="cgift" data-act="cgift" aria-label="Open the daily gift box"><span class="cgd" style="animation-delay:-${Math.round(el)}ms"><span class="cgh">${PIC("g_giftbox")}</span></span></button></div>`;}
/* the page is not drawn again just because five minutes went by: the box is let into the picture that is already there */
function cgSync(){if(typeof G==="undefined"||!G||UI.fight||UI.scene||UI.title)return;const box=document.querySelector(".cgclip"),pic=document.querySelector(".camp-wrap .cvbox");
  if(!cgReady()){if(box)box.remove();CG.t0=0;}else if(UI.tab==="home"&&pic&&!box&&!UI.modal){const h=cgHTML();if(h)pic.insertAdjacentHTML("beforeend",h);}
  cgTab();}
function cgTab(){const b=document.querySelector('.tabs [data-act="tab"][data-v="home"]');if(!b)return;const on=UI.tab!=="home"&&cgReady(),m=b.querySelector(".cgt");if(on&&!m)b.insertAdjacentHTML("beforeend",`<i class="cgt" aria-hidden="true">${PIC("g_giftbox")}</i>`);else if(!on&&m)m.remove();}
if(typeof homeHTML==="function"){const o=homeHTML;window.homeHTML=homeHTML=function(){const h=o.apply(this,arguments);try{const b=cgHTML();return b?h.replace('<button class="campcam"',()=>b+'<button class="campcam"'):h;}catch(e){return h;}};}
{const _r=render;render=function(){const x=_r.apply(this,arguments);try{cgTab();}catch(e){}return x;};}
setInterval(()=>{try{if(document.visibilityState==="visible")cgSync();}catch(e){}},5000); /* midnight, or a present that has just come due */
function cgPanel(D,P,dust){const C=[D&&D.card,D&&D.sr].filter(Boolean),row=x=>`<li>${x}</li>`,L=[];if(dust)L.push(row(`✦<b class="num">+${dust}</b>`));
  for(const c of C){const K=CARDS[c.id];L.push(row(`<span class="rch r${K.r}">${K.r}</span><b>${esc(K.t)}</b>${c.isNew?`<em>New</em>`:""}`));}
  if(P.some(T=>T.treat))L.push(row(`${PIC("heart")}<b>A treat from the girls</b>`));
  return `<div class="cgp" role="status"><small>${D?(D.sr?`${RUN_SR} days in a row!`:`Check-in, day ${D.day}`):`Play ${P[P.length-1].min} min`}</small>${D?`<ol class="cg7" aria-hidden="true">${DAY_REW.map((r,i)=>`<li class="${i+1<D.day?"on":i+1===D.day?"on now":""}"></li>`).join("")}</ol>`:""}<ul>${L.join("")}</ul></div>`;}
function cgOpen(el,D,P,dust,done){const rm=JUICE_RM(),q=el&&el.getBoundingClientRect(),pic=document.querySelector(".camp-wrap .cvbox"),big=!!(D&&(D.card||D.sr)),ms=big?3400:2600;if(CG.fx)CG.fx.remove();
  if(!q||!pic){done();return;}const p0=pic.getBoundingClientRect(),dx=q.left-p0.left,dy=q.top-p0.top,b=PIC("g_giftbox");
  const F=CG.fx=document.createElement("div");F.className="cgfx"+(rm?" rm":"");F.style.cssText=`width:${q.width}px;height:${q.height}px`;let sp="";
  if(!rm)for(let i=0;i<14;i++){const a=-Math.PI/2+(i-6.5)*.2+(Math.random()-.5)*.16,r=44+Math.random()*46;sp+=`<i class="cgs c${i%4}" style="--x:${(Math.cos(a)*r).toFixed(0)}px;--y:${(Math.sin(a)*r).toFixed(0)}px;--t:${(300+Math.random()*90).toFixed(0)}ms"></i>`;}
  F.innerHTML=`<span class="cgray"></span><span class="cgo"><span class="cgbody">${b}</span><span class="cglid">${b}</span></span>${sp}${cgPanel(D,P,dust)}`;document.body.appendChild(F);const ph=F.querySelector(".cgp").offsetHeight;if(q.top-ph-4<Math.max(4,(document.querySelector(".hud")||{getBoundingClientRect:()=>({bottom:0})}).getBoundingClientRect().bottom)&&innerWidth>innerHeight)F.classList.add("side");if(el.closest(".cgclip"))el.closest(".cgclip").remove();AU.sfx("cgopen");if(typeof buzz==="function")buzz(12);
  let end=0;const t0=performance.now(),stop=()=>{if(end)return;end=1;F.classList.add("out");setTimeout(()=>{F.remove();if(CG.fx===F)CG.fx=null;done();},rm?0:220);};
  const tick=()=>{if(!F.isConnected)return;const c=document.querySelector(".camp-wrap .cvbox");if(!c||cgBusy()){F.remove();if(CG.fx===F)CG.fx=null;if(!end){end=1;done();}return;}const r=c.getBoundingClientRect();F.style.transform=`translate(${r.left+dx}px,${r.top+dy}px)`;if(performance.now()-t0>ms)stop();requestAnimationFrame(tick);};tick();
  setTimeout(()=>F.addEventListener("pointerdown",stop),500);}
ACT.cgift=()=>{if(!cgReady())return;const el=document.querySelector(".cgift"),D=dgTakeDay(G),P=[];PLAY_TIERS.forEach((T,i)=>{const r=dgTakePlay(G,i);if(r)P.push(r);});if(!D&&!P.length)return;
  const dust=(D?D.dust:0)+P.reduce((n,T)=>n+(T.dust||0),0),tr=P.some(T=>T.treat)?giveTreat(G):null;if(typeof featSeen==="function"&&typeof featNew==="function"&&featNew("dgift"))featSeen("dgift");CG.t0=0;save();
  try{window.MTM_STATS&&MTM_STATS.track("daily_gift",{day:D?D.day:0,dust,cards:D?(D.card?1:0)+(D.sr?1:0):0,play:P.map(T=>T.min).join(",")});}catch(e){}
  cgOpen(el,D,P,dust,()=>{cgTab();if(tr&&!cgBusy())playScene([{n:tr.id,f:"happy",l:"casual",t:tr.t},{n:"nar",t:"🎁 A treat from the girls: whole camp fatigue −8 · morale +3"}],()=>render(),{bg:"camp",look:"casual"});});};
