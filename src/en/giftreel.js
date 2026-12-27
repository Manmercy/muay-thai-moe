/* ================= v1.91.561 (Man, 27 Dec 2026): "is the gift a spinning wheel by relationship, and the player picks one of three?" → "make it" → "I thought it would be the wheel of the new UI; this one is not pretty" =================
   Once a week, for each girl: a big wheel with her face in the middle and three pointers round it. It stops, the three gifts under the pointers fly into three cards, and the player gives one of them.
   The closer she is, the more often her favourites come up, and at least one of the three is something she likes. Only WHICH gifts turn up is random: price, taste and the bond gained are the old rules.
   Nothing given in the last six weeks comes up, the three stay the same all week (closing and opening again is no re-roll), and the whole shelf is one small button away. */
const GR_W={love:[.62,.045],like:[1.05,.02],ok:[1.25,-.03],dislike:[.62,-.04]};
const grW=(id,g,lv)=>{const w=GR_W[giftTier(id,g)];return Math.max(.12,w[0]+w[1]*Math.min(20,lv-1));};
const grCool=(f,g,w)=>!!(f.giftL&&f.giftL[g]&&w-f.giftL[g]<6&&(f.giftN||{})[g]);
const grOpen=(f,id)=>giftsFor(id).filter(k=>giftBond(id,k)<=(f.bond||0));
const grSeed=(G,id,n)=>mulberry32(((G.seed||1)*17+gameWeek(G)*6101+(n||0)+[...id].reduce((s,c)=>(s*31+c.charCodeAt(0))>>>0,11))>>>0);
function grRoll(G,id){const f=G.F[id],w=gameWeek(G),R=f.giftRoll;if(R&&R.w===w&&R.g&&R.g.length&&R.g.every(k=>GIFTS[k]))return R.g;
  const r=grSeed(G,id),lv=heartLv(f).lv,open=grOpen(f,id);
  let L=open.filter(k=>!grCool(f,k,w));if(L.length<3)L=open;const af=L.filter(k=>GIFTS[k].price<=G.cash);if(af.length>=3)L=af;
  const take=S=>{let t=S.reduce((n,k)=>n+grW(id,k,lv),0)*r();for(const k of S)if((t-=grW(id,k,lv))<=0)return k;return S[S.length-1];},g=[];
  while(g.length<3&&g.length<L.length)g.push(take(L.filter(k=>!g.includes(k))));
  const good=k=>{const t=giftTier(id,k);return t==="love"||t==="like";};if(g.length&&!g.some(good)){const S=L.filter(good);if(S.length)g[Math.floor(r()*g.length)]=take(S);}
  f.giftRoll={w,g};return g;}
const grPic=k=>PIC("g_"+k)||PIC("g_giftbox");
/* the wheel: twelve places, one colour for each kind of gift; the three that count sit a third of a turn apart (left card = lower left pointer, middle = top, right = lower right) */
const GR_C={food:["#ffcf4d","#ffe59b"],wear:["#ff86ad","#ffc3d6"],keep:["#6cbcff","#b5dfff"],exp:["#7fdc9d","#c3f3d0"]},GR_AT=[8,0,4],GR_P=["#3d8bff","#ee3f58","#23b26d"];
function grSlots(G,id,g){const r=grSeed(G,id,77),f=G.F[id],rest=grOpen(f,id).filter(k=>!g.includes(k)).map(k=>[r(),k]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),W=Array(12).fill(null);g.forEach((k,i)=>{W[GR_AT[i]]=k;});let pool=rest.slice();
  for(let i=0;i<12;i++){if(W[i])continue;if(!pool.length)pool=rest.length?rest.slice():g.slice();const c=x=>x&&giftCat(x),a=c(W[(i+11)%12]),b=c(W[(i+1)%12]);let j=pool.findIndex(k=>c(k)!==a&&c(k)!==b);if(j<0)j=pool.findIndex(k=>c(k)!==a);W[i]=pool.splice(Math.max(0,j),1)[0];}return W;}
const grWedge=i=>{const p=d=>{const a=(i*30+d-90)*Math.PI/180;return `${(100+87.5*Math.cos(a)).toFixed(2)} ${(100+87.5*Math.sin(a)).toFixed(2)}`;};return `M100 100L${p(-15)}A87.5 87.5 0 0 1 ${p(15)}z`;};
function grWheel(f,W,ang){return `<div class="grwh"><svg class="grrim" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="99" fill="#2a1408"/><circle cx="100" cy="100" r="97.500" fill="#f2b632"/><circle cx="100" cy="100" r="97.500" fill="none" stroke="#ffe9a0" stroke-width="1.500"/><circle cx="100" cy="100" r="93" fill="none" stroke="#d98b22" stroke-width="7"/><circle cx="100" cy="100" r="89" fill="#2a1408"/></svg>
   <div class="grd" style="transform:rotate(${ang}deg)"><svg viewBox="0 0 200 200" aria-hidden="true">${W.map((k,i)=>{const c=GR_C[giftCat(k)]||GR_C.keep;return `<path d="${grWedge(i)}" fill="${c[i%2]}"/>`;}).join("")}${W.map((k,i)=>{const a=(i*30-105)*Math.PI/180;return `<path d="M100 100L${(100+87.5*Math.cos(a)).toFixed(2)} ${(100+87.5*Math.sin(a)).toFixed(2)}" stroke="#fff" stroke-width="1.800"/>`;}).join("")}<circle cx="100" cy="100" r="84.500" fill="none" stroke="rgba(120,50,10,.16)" stroke-width="6"/><circle cx="100" cy="100" r="40" fill="none" stroke="rgba(120,50,10,.16)" stroke-width="8"/></svg>${W.map((k,i)=>`<i class="gri" data-n="${i}" style="transform:rotate(${i*30}deg)"><u>${grPic(k)}</u></i>`).join("")}</div>
   <span class="grbs" aria-hidden="true">${Array.from({length:24},(_,i)=>`<i style="transform:rotate(${i*15+7.5}deg)"></i>`).join("")}</span>
   ${[240,0,120].map((a,i)=>`<span class="grpt" style="transform:rotate(${a}deg);--pc:${GR_P[i]}" aria-hidden="true"><b></b></span>`).join("")}
   <span class="grhub" style="--fc:${f.color||"#f283ae"}"><img src="${faceSrc(f.id,"happy","casual")}" alt=""></span></div>`;}
{const _g=giftHTML;giftHTML=function(id){const f=G.F[id],M=UI.modal||{};if(!UI.modal)return _g(id); /* asked for outside its window: the plain list */if(!f||!GIFT_PREF[id]||M.all)return _g(id).replace(/<p class="meta glegend">/,`<p class="grback"><button class="btn sm" data-act="grback">◂ Back to the reels</button></p><p class="meta glegend">`);
  const had=f.giftRoll&&f.giftRoll.w===gameWeek(G),g=grRoll(G,id);if(!g.length)return _g(id);if(!had)save();
  if(!M.W){M.W=grSlots(G,id,g);M.from=Math.round(grSeed(G,id,5)()*300)+30;M.ang=0;M.st="still";if(!had&&!JUICE_RM()){M.st="spin";M.ang=M.from;setTimeout(()=>grSpin(M),260);}}
  const lv=heartLv(f).lv,sv=typeof souvCount==="function"?souvCount():0,wait=M.st==="spin"||M.st==="fly";
  return `<div class="grm ${M.st}" data-act="grfast" style="--fc:${f.color||"#f283ae"}"><i class="grsun" aria-hidden="true"></i><h2>Gift for ${esc(f.name)}</h2>
    <p class="grlv"><b>${PIC("heart")}Lv.${lv}</b><span>The closer you are, the more her favourites come up</span></p>${grWheel(f,M.W,M.ang)}
    <div class="grw n${g.length}">${g.map((k,i)=>{const it=GIFTS[k],no=G.cash<it.price;return `<button class="grc${M.op&&M.op>i||!wait?" up":""}" data-act="grpick" data-id="${id}" data-v="${k}" ${no?"disabled":""} style="--pc:${GR_P[i]}"><span class="grfl"><span class="grbk"><b>?</b></span><span class="grft2"><u>${(f.giftC||{})[k]?"Given":"New!"}</u><i>${grPic(k)}</i><b>${esc(it.name)}</b><em>${fmt(it.price)}</em></span></span></button>`;}).join("")}</div>
    <p class="grft"><span class="num">${PIC("coin")}${fmt(G.cash)}</span><span class="grhint">${wait?"Tap to stop":"Tap the one to give"}</span><button class="btn sm" data-act="grall">${sv?`Choose myself · Souvenirs ${sv}`:"Choose myself"}</button></p></div>`;};}
/* the turn is worked out frame by frame, so every peg that passes a pointer knocks it and ticks */
function grSpin(M){if(UI.modal!==M||M.st!=="spin")return;const T=2700,to=1800;M.s0=performance.now();M.k=null;M.kick=0;const E=x=>1-Math.pow(1-x,3.2);let lastT=0;
  const fr=()=>{if(UI.modal!==M||M.st!=="spin")return;const now=performance.now();let a,x;
    if(M.fast){if(!M.f0){M.f0=now;M.fa=M.ang;M.ft=Math.ceil((M.ang+100)/360)*360;}x=Math.min(1,(now-M.f0)/520);a=M.fa+(M.ft-M.fa)*E(x);}else{x=Math.min(1,(now-M.s0)/T);a=M.from+(to-M.from)*E(x);}
    M.ang=a;const D=document.querySelector(".grd");if(D)D.style.transform=`rotate(${a.toFixed(2)}deg)`;
    const k=Math.floor((a+15)/30);if(M.k!=null&&k!==M.k){M.kick=1;if(now-lastT>45){lastT=now;AU.sfx("tick");}}M.k=k;M.kick*=.8;document.querySelectorAll(".grpt b").forEach(b=>{b.style.transform=M.kick>.03?`rotate(${(-26*M.kick).toFixed(1)}deg)`:"";});
    if(x<1)requestAnimationFrame(fr);else grStop(M);};requestAnimationFrame(fr);}
/* it stops: the three under the pointers light up, hop out of the wheel into their cards, and the cards turn over one by one */
function grStop(M){M.ang=0;M.st="fly";M.op=0;const R=document.querySelector(".grm"),D=document.querySelector(".grd");if(!R||!D){M.st="still";return;}D.style.transform="rotate(0deg)";R.classList.remove("spin");R.classList.add("fly");AU.sfx("whup");buzz(18);
  const C=[...R.querySelectorAll(".grc")];C.forEach((c,i)=>{const u=R.querySelector(`.gri[data-n="${GR_AT[i]}"] u`);if(!u)return;setTimeout(()=>{if(UI.modal!==M||!u.isConnected)return;const a=u.getBoundingClientRect(),b=c.getBoundingClientRect(),e=document.createElement("i");e.className="grfly";e.innerHTML=grPic(c.dataset.v);document.body.appendChild(e);u.style.visibility="hidden";
      const X=a.left+a.width/2-32,Y=a.top+a.height/2-32,x=b.left+b.width/2-32,y=b.top+b.height/2-40,done=()=>{e.remove();if(UI.modal!==M)return;c.classList.add("up");M.op=i+1;AU.sfx("whrise"+(3+i*2));if(typeof bfBurst==="function"&&i===C.length-1)buzz(12);if(i===C.length-1)setTimeout(()=>{if(UI.modal!==M)return;M.st="still";R.classList.remove("fly");R.classList.add("still");R.querySelectorAll(".gri u").forEach(q=>q.style.visibility="");const h=R.querySelector(".grhint");if(h)h.textContent="Tap the one to give";},260);};
      const A=e.animate([{transform:`translate(${X}px,${Y}px) scale(.8)`},{transform:`translate(${X}px,${Y-14}px) scale(1.35)`,offset:.3},{transform:`translate(${x}px,${y}px) scale(1)`}],{duration:330,easing:"cubic-bezier(.4,0,.5,1)",fill:"both"});A.onfinish=done;},120+i*170);});}
/* the first tap stops the wheel, the next one gives the gift */
ACT.grfast=()=>{const M=UI.modal;if(!M||M.st!=="spin"||M.fast)return;M.fast=1;};
ACT.grall=()=>{if(UI.modal){UI.modal.all=1;UI.modal.st="still";UI.modal.ang=0;}AU.sfx("ui");render();};
ACT.grback=()=>{if(UI.modal)UI.modal.all=0;AU.sfx("ui");render();};
ACT.grpick=d=>{const M=UI.modal;if(!M||M.busy)return;if(M.st==="spin"){ACT.grfast();return;}if(M.st==="fly")return;const f=G.F[d.id],it=GIFTS[d.v];if(!f||!it||G.cash<it.price)return;
  const b=[...document.querySelectorAll(".grc")].find(x=>x.dataset.v===d.v),p=document.querySelector(".grhub");if(JUICE_RM()||!b||!p||!b.animate){ACT.give(d);return;}
  M.busy=1;b.closest(".grm").classList.add("done");b.classList.add("got");AU.sfx("whup");buzz(14);
  /* the gift is wrapped, hops up to her, and she jumps */
  const r=b.querySelector(".grft2>i").getBoundingClientRect(),q=p.getBoundingClientRect(),x=document.createElement("i");x.className="grfly";x.innerHTML=grPic(d.v);document.body.appendChild(x);
  const X=r.left+r.width/2-32,Y=r.top+r.height/2-32,TX=q.left+q.width/2-32,TY=q.bottom-34;setTimeout(()=>{x.innerHTML=PIC("g_giftbox");AU.sfx("ui");},150);
  x.animate([{transform:`translate(${X}px,${Y}px) scale(1)`},{transform:`translate(${X}px,${Y-10}px) scale(1.3)`,offset:.2},{transform:`translate(${X}px,${Y}px) scale(1.1,.9)`,offset:.34},{transform:`translate(${(X+TX)/2}px,${Math.min(Y,TY)-20}px) scale(1.15) rotate(${TX>=X?14:-14}deg)`,offset:.68},{transform:`translate(${TX}px,${TY}px) scale(.8)`}],{duration:600,easing:"steps(24)",fill:"both"}).onfinish=()=>{x.remove();p.classList.add("hop");AU.sfx("gift");if(typeof bfBurst==="function")bfBurst(q.left+q.width/2,q.top+q.height*.3,6);setTimeout(()=>{if(UI.modal===M)ACT.give(d);},430);};};
