/* ================= v1.91.561 (Man, 27 Dec 2026): "take the daily / time gift out of the top right and let it float on the camp page: take it and it is gone, and when it is time it bounces back" =================
   A box falls into the yard of the camp picture whenever something is waiting (the day's check-in, or a playing-time present). One tap opens it and takes everything at once.
   The seven-day calendar is still there, under Settings. The rewards themselves are daily.js, unchanged. */
const CG={t:{},fx:null};
/* (Man, 27 Dec, evening): "the daily box and the time box could be different colours, fall down, and blink by how good the reward is"
   red with gold = the day's check-in · blue with white and a clock = playing time. One step for stardust, two for a card or a treat, three for a rare card or the last hour */
PIC_G.g_giftbox2=PIC_G.g_giftbox.map(r=>r.replace(/[RrdGgo]/g,c=>({R:"B",r:"b",d:"n",G:"w",g:"W",o:"p"})[c]));
PIC_G.s_clock=["...kkkkk","..kwwwwwk",".kwwwkwwwk","kwwwwkwwwwk","kwwwwkwwwwk","kwwwwkkkwwk","kwwwwwwwwwk","kwwwwwwwwwk",".kwwwwwwwk","..kwwwwwk","...kkkkk"];
const CG_PIC={day:"g_giftbox",play:"g_giftbox2"},CG_NM={day:"Open today's gift box",play:"Open the play-time gift box"};
const cgKinds=()=>cgReady()?["day","play"].filter(k=>k==="day"?!dailyState(G).claimed:playReady(G)>0):[];
function cgTier(k){if(k==="day"){const r=DAY_REW[dailyState(G).day-1]||{};return (dailyRun(G).run+1)%RUN_SR===0||r.card==="R"||r.card==="SR"?3:r.card||r.dust>=30?2:1;}
  const got=playGot(G),sec=playGet().sec,L=PLAY_TIERS.filter((T,i)=>!got.includes(i)&&sec>=T.min*60);return L.some(T=>T.min>=60)?3:L.some(T=>T.treat||T.min>=40)?2:1;}
const cgOn=()=>!!(typeof G!=="undefined"&&G&&G.F&&!G.casual&&!(typeof casualOn==="function"&&casualOn(G))&&(typeof featOn!=="function"||featOn("dgift")));
const cgReady=()=>cgOn()&&giftBadge()>0;
const cgBusy=()=>!!(UI.modal||UI.scene||UI.fight||UI.montage||UI.title);
FXN.cgland=(D,t)=>{SV.o(D,t,"sine",150,.6,.002,.14,62);SV.n(D,t,"lowpass",700,.7,.3,.06);SV.wood(D,t+.17,.12,0);SV.wood(D,t+.29,.07,1);};
FXN.cgland3=(D,t)=>{FXN.cgland(D,t);[79,84,88,91].forEach((m,i)=>SV.bell(D,t+.2+i*.07,m,.045));SV.ching(D,t+.22,.08);};
FXN.cgopen3=(D,t)=>{FXN.cgopen(D,t);SV.ching(D,t+.34,.18);SV.tum(D,t+.34,.36);SV.tum(D,t+.46,.22);[84,88,91,96].forEach((m,i)=>SV.mal(D,t+.62+i*.07,m,.15));SV.bell(D,t+.9,100,.05);SC.duck(.4,1.1);};
FXN.cgopen=(D,t)=>{for(let i=0;i<3;i++)SV.wood(D,t+i*.085,.1,i%2);SV.n(D,t+.3,"bandpass",1400,.8,.4,.09,4800);[72,76,79,84,88].forEach((m,i)=>SV.mal(D,t+.34+i*.055,m,.15));SV.bell(D,t+.62,96,.05);};
function cgHTML(){const K=cgKinds();for(const k of ["day","play"])if(!K.includes(k))delete CG.t[k];if(!K.length)return "";let n=0;
  for(const k of K)if(!CG.t[k]){if(cgBusy())continue;const d=n++*230;CG.t[k]=performance.now()+d;if(document.visibilityState==="visible")setTimeout(()=>{if(document.querySelector(".cgift."+k))AU.sfx(cgTier(k)>2?"cgland3":"cgland");},(JUICE_RM()?0:330)+d);}
  const S=K.filter(k=>CG.t[k]);if(!S.length)return "";
  return `<div class="cgclip">${S.map(k=>{const el=Math.min(60000,performance.now()-CG.t[k]),t=cgTier(k);return `<button class="cgift ${k} t${t}" data-act="cgift" data-v="${k}" aria-label="${CG_NM[k]}">${t>2?'<i class="cgrays" aria-hidden="true"></i>':""}<span class="cgd" style="animation-delay:${-Math.round(el)}ms"><span class="cgh">${PIC(CG_PIC[k])}${k==="play"?`<i class="cgck">${PIC("s_clock")}</i>`:""}</span></span>${t>1?'<i class="cgtw a" aria-hidden="true"></i><i class="cgtw b" aria-hidden="true"></i>':""}${t>2?'<i class="cgtw c" aria-hidden="true"></i><i class="cgtw d" aria-hidden="true"></i>':""}</button>`;}).join("")}</div>`;}
/* the page is not drawn again just because five minutes went by: the box is let into the picture that is already there */
function cgSync(){if(typeof G==="undefined"||!G||UI.fight||UI.scene||UI.title)return;const box=document.querySelector(".cgclip"),pic=document.querySelector(".camp-wrap .cvbox");
  const K=cgKinds();if(!K.length){if(box)box.remove();CG.t={};}else if(UI.tab==="home"&&pic&&!UI.modal&&(!box||K.join()!==[...box.querySelectorAll(".cgift")].map(e=>e.dataset.v).join())){const h=cgHTML();if(h){if(box)box.remove();pic.insertAdjacentHTML("beforeend",h);}}
  cgTab();}
function cgTab(){const b=document.querySelector('.tabs [data-act="tab"][data-v="home"]');if(!b)return;const on=UI.tab!=="home"&&cgReady(),m=b.querySelector(".cgt");if(on&&!m)b.insertAdjacentHTML("beforeend",`<i class="cgt" aria-hidden="true">${PIC("g_giftbox")}</i>`);else if(!on&&m)m.remove();}
if(typeof homeHTML==="function"){const o=homeHTML;window.homeHTML=homeHTML=function(){const h=o.apply(this,arguments);try{const b=cgHTML();return b?h.replace('<button class="campcam"',()=>b+'<button class="campcam"'):h;}catch(e){return h;}};}
{const _r=render;render=function(){const x=_r.apply(this,arguments);try{cgTab();}catch(e){}return x;};}
setInterval(()=>{try{if(document.visibilityState==="visible")cgSync();}catch(e){}},5000); /* midnight, or a present that has just come due */
function cgPanel(D,P,dust){const C=[D&&D.card,D&&D.sr].filter(Boolean),row=x=>`<li>${x}</li>`,L=[];if(dust)L.push(row(`✦<b class="num">+${dust}</b>`));
  for(const c of C){const K=CARDS[c.id];L.push(row(`<span class="rch r${K.r}">${K.r}</span><b>${esc(K.t)}</b>${c.isNew?`<em>New</em>`:""}`));}
  if(P.some(T=>T.treat))L.push(row(`${PIC("heart")}<b>A treat from the girls</b>`));
  return `<div class="cgp" role="status"><small>${D?(D.sr?`${RUN_SR} days in a row!`:`Check-in, day ${D.day}`):`Play ${P[P.length-1].min} min`}</small>${D?`<ol class="cg7" aria-hidden="true">${DAY_REW.map((r,i)=>`<li class="${i+1<D.day?"on":i+1===D.day?"on now":""}"></li>`).join("")}</ol>`:""}<ul>${L.join("")}</ul></div>`;}
function cgOpen(el,D,P,dust,done,kind,tier){const rm=JUICE_RM(),q=el&&el.getBoundingClientRect(),pic=document.querySelector(".camp-wrap .cvbox"),big=!!(D&&(D.card||D.sr)),ms=big?3400:2600;if(CG.fx)CG.fx.remove();
  if(!q||!pic){done();return;}const p0=pic.getBoundingClientRect(),dx=q.left-p0.left,dy=q.top-p0.top,b=PIC(CG_PIC[kind]||"g_giftbox");
  const F=CG.fx=document.createElement("div");F.className="cgfx t"+(tier||1)+(rm?" rm":"");F.style.cssText=`width:${q.width}px;height:${q.height}px`;let sp="";
  if(!rm)for(let i=0,N=tier>2?30:tier>1?20:14;i<N;i++){const a=-Math.PI/2+(i-(N-1)/2)*(2.8/N)+(Math.random()-.5)*.16,r=(44+Math.random()*46)*(tier>2?1.5:1);sp+=`<i class="cgs c${i%4}" style="--x:${(Math.cos(a)*r).toFixed(0)}px;--y:${(Math.sin(a)*r).toFixed(0)}px;--t:${(300+Math.random()*90).toFixed(0)}ms"></i>`;}
  F.innerHTML=`<span class="cgray"></span><span class="cgo"><span class="cgbody">${b}</span><span class="cglid">${b}</span></span>${sp}${cgPanel(D,P,dust)}`;document.body.appendChild(F);const ph=F.querySelector(".cgp").offsetHeight;if(q.top-ph-4<Math.max(4,(document.querySelector(".hud")||{getBoundingClientRect:()=>({bottom:0})}).getBoundingClientRect().bottom)&&innerWidth>innerHeight)F.classList.add("side");el.remove();AU.sfx(tier>2?"cgopen3":"cgopen");if(typeof buzz==="function")buzz(12);
  let end=0;const t0=performance.now(),stop=()=>{if(end)return;end=1;F.classList.add("out");setTimeout(()=>{F.remove();if(CG.fx===F)CG.fx=null;done();},rm?0:220);};
  const tick=()=>{if(!F.isConnected)return;const c=document.querySelector(".camp-wrap .cvbox");if(!c||cgBusy()){F.remove();if(CG.fx===F)CG.fx=null;if(!end){end=1;done();}return;}const r=c.getBoundingClientRect();F.style.transform=`translate(${r.left+dx}px,${r.top+dy}px)`;if(performance.now()-t0>ms)stop();requestAnimationFrame(tick);};tick();
  setTimeout(()=>F.addEventListener("pointerdown",stop),500);}
ACT.cgift=d=>{const K=cgKinds();if(!K.length)return;const k=d&&K.includes(d.v)?d.v:K[0],el=document.querySelector(".cgift."+k),tier=cgTier(k),D=k==="day"?dgTakeDay(G):null,P=[];if(k==="play")PLAY_TIERS.forEach((T,i)=>{const r=dgTakePlay(G,i);if(r)P.push(r);});if(!D&&!P.length)return;
  const dust=(D?D.dust:0)+P.reduce((n,T)=>n+(T.dust||0),0),tr=P.some(T=>T.treat)?giveTreat(G):null;if(typeof featSeen==="function"&&typeof featNew==="function"&&featNew("dgift"))featSeen("dgift");delete CG.t[k];save();
  try{window.MTM_STATS&&MTM_STATS.track("daily_gift",{day:D?D.day:0,dust,cards:D?(D.card?1:0)+(D.sr?1:0):0,play:P.map(T=>T.min).join(",")});}catch(e){}
  cgOpen(el,D,P,dust,()=>{cgTab();if(tr&&!cgBusy())playScene([{n:tr.id,f:"happy",l:"casual",t:tr.t},{n:"nar",t:"🎁 A treat from the girls: whole camp fatigue −8 · morale +3"}],()=>render(),{bg:"camp",look:"casual"});},k,tier);};
