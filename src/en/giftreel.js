/* ================= v1.91.561 (Man, 27 Dec 2026): "is the gift a spinning wheel by relationship, and the player picks one of three?" → "make it" =================
   Once a week, for each girl: three reels stop on three gifts and the player gives one of them. The closer she is, the more often her favourites come up, and at least one of the three
   is always something she likes. Only WHICH gifts turn up is random: price, taste and the bond gained are the old rules. Nothing given in the last six weeks comes up, the three stay the
   same all week (closing and opening again is no re-roll), and the whole shelf is still one small button away. */
const GR_W={love:[.62,.045],like:[1.05,.02],ok:[1.25,-.03],dislike:[.62,-.04]};
const grW=(id,g,lv)=>{const w=GR_W[giftTier(id,g)];return Math.max(.12,w[0]+w[1]*Math.min(20,lv-1));};
const grCool=(f,g,w)=>!!(f.giftL&&f.giftL[g]&&w-f.giftL[g]<6&&(f.giftN||{})[g]);
function grRoll(G,id){const f=G.F[id],w=gameWeek(G),R=f.giftRoll;if(R&&R.w===w&&R.g&&R.g.length&&R.g.every(k=>GIFTS[k]))return R.g;
  const h=[...id].reduce((s,c)=>(s*31+c.charCodeAt(0))>>>0,11),r=mulberry32(((G.seed||1)*17+w*6101+h)>>>0),lv=heartLv(f).lv,open=giftsFor(id).filter(k=>giftBond(id,k)<=(f.bond||0));
  let L=open.filter(k=>!grCool(f,k,w));if(L.length<3)L=open;const af=L.filter(k=>GIFTS[k].price<=G.cash);if(af.length>=3)L=af;
  const take=S=>{let t=S.reduce((n,k)=>n+grW(id,k,lv),0)*r();for(const k of S)if((t-=grW(id,k,lv))<=0)return k;return S[S.length-1];},g=[];
  while(g.length<3&&g.length<L.length)g.push(take(L.filter(k=>!g.includes(k))));
  const good=k=>/love|like/.test(giftTier(id,k).replace("dislike",""));if(g.length&&!g.some(good)){const S=L.filter(good);if(S.length)g[Math.floor(r()*g.length)]=take(S);}
  f.giftRoll={w,g};return g;}
const GR_S=[.85,1.2,1.65],grPic=k=>PIC("g_"+k)||PIC("g_giftbox");
function grStrip(id,k,i){const A=giftsFor(id).filter(x=>x!==k),n=9+i*5,L=[];for(let j=0;j<n;j++)L.push(A[(j*7+i*3+k.length)%A.length]);L.push(k);return `<span class="grst" style="--n:${n};--s:${GR_S[i]}s">${L.map(x=>`<i>${grPic(x)}</i>`).join("")}</span>`;}
/* half of her, looking out over the machine; the picture is the one from her talks */
function grBust(f){const src=stand(f.id,"casual","happy"),k=src.split("/").pop().replace(/\.webp.*$/,""),fit=typeof STANDFIT!=="undefined"&&STANDFIT[k];return `<span class="grp" style="--fc:${f.color||"#f283ae"}"><img src="${src}" alt="" style="--cx:${-(fit?fit[2]:.5)*100}%"></span>`;}
{const _g=giftHTML;giftHTML=function(id){const f=G.F[id],M=UI.modal||{};if(!f||!GIFT_PREF[id]||M.all)return _g(id).replace(/<p class="meta glegend">/,`<p class="grback"><button class="btn sm" data-act="grback">◂ Back to the reels</button></p><p class="meta glegend">`);
  const had=f.giftRoll&&f.giftRoll.w===gameWeek(G),g=grRoll(G,id);if(!g.length)return _g(id);if(!had)save();
  if(M.t0==null){M.t0=performance.now();M.spin=!had&&!JUICE_RM();if(M.spin)grSound(M);}
  const el=M.spin?Math.min(99,(performance.now()-M.t0)/1000):99,lv=heartLv(f).lv;
  return `<div class="grm${M.spin&&el<GR_S[2]+.3?" spin":""}" data-act="grfast" style="--el:${el.toFixed(2)} s"><h2>Gift for ${esc(f.name)}</h2>${grBust(f)}
    <p class="grlv"><b>${PIC("heart")}Lv.${lv}</b><span>The closer you are, the more her favourites come up</span></p>
    <div class="grw">${g.map((k,i)=>{const it=GIFTS[k],no=G.cash<it.price;return `<button class="grc" data-act="grpick" data-id="${id}" data-v="${k}" ${no?"disabled":""} style="--at:${GR_S[i]}s"><span class="grwin">${grStrip(id,k,i)}</span><b>${esc(it.name)}</b><em>${fmt(it.price)}</em>${(f.giftC||{})[k]?"":`<u>New</u>`}</button>`;}).join("")}</div>
    ${souvHTML(id)}<p class="grft"><span>Cash ${fmt(G.cash)}</span><button class="btn sm" data-act="grall">Choose myself</button></p></div>`;};}
function grSound(M){M.T=[];const at=(s,fn)=>M.T.push(setTimeout(()=>{if(UI.modal===M&&M.spin)try{fn();}catch(e){}},s*1000));
  for(let t=.06;t<GR_S[2]-.1;t+=.085+t*.05)at(t,()=>AU.sfx("tick"));GR_S.forEach((s,i)=>at(s,()=>{AU.sfx("whrise"+(3+i*2));buzz(i===2?18:8);}));
  at(GR_S[2]+.3,()=>{M.spin=false;const e=document.querySelector(".grm");if(e)e.classList.remove("spin");});}
/* the first tap stops the reels, the next one gives the gift */
ACT.grfast=()=>{const M=UI.modal;if(!M||!M.spin)return;M.spin=false;(M.T||[]).forEach(clearTimeout);const e=document.querySelector(".grm");if(e){e.classList.remove("spin");e.classList.add("fast");}AU.sfx("whrise7");};
ACT.grall=()=>{if(UI.modal){UI.modal.all=1;UI.modal.spin=false;(UI.modal.T||[]).forEach(clearTimeout);}AU.sfx("ui");render();};
ACT.grback=()=>{if(UI.modal)UI.modal.all=0;AU.sfx("ui");render();};
ACT.grpick=(d,e)=>{const M=UI.modal;if(!M||M.busy)return;if(M.spin){ACT.grfast();return;}const f=G.F[d.id],it=GIFTS[d.v];if(!f||!it||G.cash<it.price)return;
  const b=[...document.querySelectorAll(".grc")].find(x=>x.dataset.v===d.v),p=document.querySelector(".grp");if(JUICE_RM()||!b||!p||!b.animate){ACT.give(d);return;}
  M.busy=1;const m=b.closest(".grm");m.classList.add("done");b.classList.add("got");AU.sfx("whup");buzz(14);
  /* the gift is wrapped, hops into her arms, and she jumps */
  const w=b.querySelector(".grwin"),r=w.getBoundingClientRect(),q=p.getBoundingClientRect(),x=document.createElement("i");x.className="grfly";x.innerHTML=grPic(d.v);document.body.appendChild(x);
  const X=r.left+r.width/2-32,Y=r.top+r.height/2-32,TX=q.left+q.width/2-32,TY=q.bottom-54;
  setTimeout(()=>{x.innerHTML=PIC("g_giftbox");AU.sfx("ui");},170);
  x.animate([{transform:`translate(${X}px,${Y}px) scale(1)`},{transform:`translate(${X}px,${Y-10}px) scale(1.25)`,offset:.2},{transform:`translate(${X}px,${Y}px) scale(1.05,.9)`,offset:.34},{transform:`translate(${(X+TX)/2}px,${Math.min(Y,TY)-46}px) scale(1.1) rotate(${TX>X?14:-14}deg)`,offset:.68},{transform:`translate(${TX}px,${TY}px) scale(.8)`}],{duration:640,easing:"steps(26)",fill:"both"}).onfinish=()=>{x.remove();p.classList.add("hop");AU.sfx("gift");if(typeof bfBurst==="function")bfBurst(q.left+q.width/2,q.bottom-40,5);setTimeout(()=>{if(UI.modal===M)ACT.give(d);},430);};};
