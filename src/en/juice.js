/* v1.91.531 (Man): small feedback for the management side — money going out, a fight signed, a skill raised.
   Everything here is under 1.5 s, never takes a tap (pointer-events:none) and drops to a plain toast or nothing under "reduce motion". */
/* money out: the number rolls down and a small "-฿" drops off it (money in keeps its flying coins) */
function cashSpent(el,prev){const loss=prev-G.cash;if(loss<50)return;const r=el.getBoundingClientRect();if(!r.width)return;toastLow();
  const tok=UI.cashTok=(UI.cashTok||0)+1,rm=JUICE_RM();setTimeout(()=>{if(Date.now()-(AU.lastFx||0)>1200)AU.sfx("paid");},40);if(rm)return;
  const p=document.createElement("i");p.className="cashout";p.textContent="-"+fmt(loss);p.style.left=Math.round(r.left)+"px";p.style.top=Math.round(r.bottom+2)+"px";document.body.appendChild(p);setTimeout(()=>p.remove(),1000);
  const put=(e,v)=>{if(e.firstChild&&e.firstChild.nodeType===3)e.firstChild.nodeValue=fmt(v);else e.textContent=fmt(v);};
  put(el,prev);const t0=performance.now(),to=G.cash;const step=t=>{const e=document.querySelector(".cashbtn b.num");if(!e||UI.cashTok!==tok)return;const k=Math.max(0,Math.min(1,(t-t0)/550));put(e,Math.round(prev-(prev-to)*(1-Math.pow(1-k,3))));if(k<1)requestAnimationFrame(step);};requestAnimationFrame(step);}
/* the message steps below the header while the cash readout is telling something, so it never covers the number */
function toastLow(){if(!UI.toast)return;UI.toast.low=1;const e=document.querySelector(".toast");if(e)e.classList.add("low");}
/* not enough money: the cash readout shakes red */
function juiceBroke(msg){if(!/^(เงินไม่พอ|Not enough (money|cash)|お金が足りない)/.test(String(msg)))return;AU.sfx("nomoney");buzz(25);if(UI.toast)UI.toast.low=1;cashShake();}
function cashShake(){if(JUICE_RM())return;setTimeout(()=>{const b=document.querySelector(".cashbtn");if(!b)return;b.classList.remove("cbroke");void b.offsetWidth;b.classList.add("cbroke");setTimeout(()=>b.classList.remove("cbroke"),450);},30);}
/* a greyed-out button whose price is above the cash in hand answers the tap too */
if(typeof document!=="undefined"&&document.addEventListener){let dn=null;const at=e=>{const x=document.elementFromPoint(e.clientX,e.clientY);return x&&x.closest?x.closest("button[disabled]"):null;};
  document.addEventListener("pointerdown",e=>{const b=at(e);dn=b?{b,x:e.clientX,y:e.clientY}:null;},true);
  document.addEventListener("pointerup",e=>{const d=dn;dn=null;if(!d||typeof G==="undefined"||!G||UI.fight||Math.hypot(e.clientX-d.x,e.clientY-d.y)>10)return;
    const m=/฿\s?([\d,]+)/.exec(d.b.textContent||"");if(!m||+m[1].replace(/,/g,"")<=G.cash)return;AU.sfx("nomoney");cashShake();},true);}
/* a fight accepted: the contract slides in and the stamp comes down on it */
function signJuice(o){if(JUICE_RM()||typeof document==="undefined"||UI.scene)return false;const a=G.F[o.a],b=G.F[o.b];if(!a||!b)return false;
  document.querySelectorAll(".signfx").forEach(x=>x.remove());const el=document.createElement("div");el.className="signfx";el.setAttribute("aria-hidden","true");
  el.innerHTML=`<div class="sgpaper"><small>Fight contract</small><div class="sgvs">${faceImg(a,"sm")}<b>VS</b>${faceImg(b,"sm")}</div><p>${esc(a.name)} vs ${esc(b.name)}</p><em>Week ${o.week}</em><i class="sgstamp">SIGNED!</i></div>`;
  document.body.appendChild(el);AU.sfx("sign");setTimeout(()=>buzz(20),240);setTimeout(()=>el.remove(),1450);
  const L=document.getElementById("live");if(L)L.textContent=`Fight booked: ${a.name} vs ${b.name} week ${o.week}`;return true;}
/* a skill raised: its box lights up, the new pip pops, and the points counter bumps */
function skillJuice(id,L){if(JUICE_RM())return;const on=(e,c)=>{if(!e)return;e.classList.remove(c);void e.offsetWidth;e.classList.add(c);setTimeout(()=>e.classList.remove(c),700);};
  on(document.querySelector(".sppx b.num"),"spbump");
  if(!L){const T=document.querySelector(".trbar");if(T){on(T.closest(".trbox"),"skflash");const P=T.querySelectorAll("i.on");on(P[P.length-1],"pippop");}return;}
  document.querySelectorAll(".skn2 .skopen,.skrow .skn").forEach(b=>{if(!L.some(v=>b.dataset.v===v||b.dataset.v===id+v))return;on(b.parentElement,"skflash");const P=b.querySelectorAll(".pips i.on");on(P[P.length-1],"pippop");});}
