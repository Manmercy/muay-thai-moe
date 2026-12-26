/* ================= v1.91.561 (Man, 27 Dec 2026): rewards you can feel =================
   1 the shop in front of the camp sells while you are away: one quiet green strip, the whole strip is the button; the coins fly into the cash
   2 at the end of the week every fighter's reels spin, and the real numbers land — 14.2 ▸ 14.6. Trained automatically = luck; trained by hand = what the gauge earned
   3 one press raises the whole team's skills, then the camp shows it off
   4 a loss says one thing: why, and what to do about it
   The gauge pays what it always did (up to 6 / 12 / 15 %, real players average 4.5 / 8.7 / 9.8); automatic training averages under half of that, and its best luck
   stays under a perfect gauge (Man: "reward the ones who put the work in"). No bout, price or stat rule is touched. */

/* ---------- 1 the shop while away ---------- */
/* eight real hours sell what the camp shop sells in one week, then it is full. Pieces really leave the stockroom, at the usual price */
const OF_CAP=8*3600e3,OF_RATE=[3,6,14,26];
const ofLv=G=>Math.min(3,(G.fac&&G.fac.shop)||0);
const ofKinds=G=>{const M=merchOf(G);return LIVE_ITEMS.filter(it=>it.open(G)&&(M.st[it.k]||0)>0).sort((a,b)=>(M.st[b.k]||0)-(M.st[a.k]||0)).slice(0,Math.max(2,SHOP_KINDS[ofLv(G)]||0));};
const ofStock=G=>ofKinds(G).reduce((n,it)=>n+(merchOf(G).st[it.k]||0),0);
function ofSale(G){const S=flS(G),now=Date.now(),lv=ofLv(G);if(!S.shopAt)S.shopAt=now-OF_CAP;if(S.shopAt>now)S.shopAt=now; /* first time: a full counter; a clock set back starts again */
  const el=Math.min(OF_CAP,now-S.shopAt),K=ofKinds(G),st={...merchOf(G).st},cut={};let n=Math.min(ofStock(G),Math.floor(OF_RATE[lv]*el/OF_CAP+1e-6)),got=0,rev=0;
  while(got<n){let any=0;for(const it of K){if(got>=n)break;if(st[it.k]>0){st[it.k]--;cut[it.k]=(cut[it.k]||0)+1;got++;rev+=it.price;any=1;}}if(!any)break;}
  return {n:got,rev,cut,dust:got>=3?Math.min(4,1+Math.floor(got/8)):0,full:el>=OF_CAP,h:el/3600e3,lv};}
const OF_PX=pxIcon(["...rrwwrrwwrr...","..rrrwwrrwwrrr..",".rrrrwwrrwwrrrr.",".rrr.www.rr.www.","..k..........k..","..k.yy..bb...k..","..kyYYybBBb..k..","kkkkkkkkkkkkkkkk","knnnnnnnnnnnnnnk","kNnNnNnNnNnNnNnk","knnnnnnnnnnnnnnk","kkkkkkkkkkkkkkkk"],{r:"#d8343a",w:"#f7efe0",k:"#2a1a10",y:"#ffe07a",Y:"#d99a2b",b:"#7ab8ff",B:"#3a6fc0",n:"#a86a35",N:"#7d4a22"}).replace('class="pxi"','class="pxi ofpx"');
const OF_COIN=`<svg class="ofcoin" viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true"><path fill="#7a4d08" d="M2 0h4v1h1v1h1v4H7v1H6v1H2V7H1V6H0V2h1V1h1z"/><path fill="#ffd65a" d="M2 1h4v1h1v4H6v1H2V6H1V2h1z"/><path fill="#fff3b8" d="M2 2h1v3H2zM3 1h2v1H3z"/><path fill="#c98a1a" d="M4 3h1v2H4z"/></svg>`;
function ofHTML(){if(!flOk()||typeof merchOf!=="function"||!G.F)return "";let s;try{s=ofSale(G);}catch(e){return "";}
  const need=Math.max(2,Math.ceil(OF_RATE[s.lv]*.25)),show=s.n>=need,left=ofStock(G)-(show?s.n:0),coming=(merchOf(G).inc||[]).length,low=left<Math.max(3,OF_RATE[s.lv]*.6)&&!coming;if(!show&&!low)return "";
  return `<div class="ofbox">${show?`<button class="ofb${s.full?" full":""}" data-act="ofclaim" aria-label="Collect the camp shop money: ${fmt(s.rev)}">${OF_PX}<span><small>Camp shop: ${s.n} sold</small><b>${OF_COIN}${fmt(s.rev)}${s.dust?`<i>✦ ${s.dust}</i>`:""}</b></span><em>Tap to collect</em></button>`:""}${low?`<button class="oflow" data-act="merchopen"><span>${left?`Shop stock left: ${left} sold`:"The shop is sold out"}</span><b>Order more ▸</b></button>`:""}</div>`;}
ACT.ofclaim=()=>{const e=document.querySelector(".ofb"),s=ofSale(G);if(!s.n)return;const r=e?e.getBoundingClientRect():null,M=merchOf(G),d0=G.dust||0;
  for(const k in s.cut)M.st[k]-=s.cut[k];M.wk=M.wk||{rev:0,cost:0,shop:0};M.wk.rev+=s.rev;M.wk.shop=(M.wk.shop||0)+s.rev;G.cash+=s.rev;G.dust=d0+s.dust;flS(G).shopAt=Date.now();save();
  try{window.MTM_STATS&&MTM_STATS.track("shop_claim",{n:s.n,rev:s.rev,lv:s.lv,h:Math.round(s.h*10)/10});}catch(x){}
  UI.cashFrom=r?{x:r.left+r.width*.5,y:r.top+r.height*.5,n:Math.min(18,8+Math.round(s.n/2))}:null;AU.sfx("gift");buzz(12);if(s.dust)ofDust(r,d0,s.dust);render();};
/* star shards have no counter on this page, so one drops in under the cash, counts up and leaves */
function ofDust(r,from,n){if(typeof document==="undefined"||JUICE_RM())return;document.querySelectorAll(".ofdust").forEach(x=>x.remove());const c=document.querySelector(".cashbtn");if(!c)return;const q=c.getBoundingClientRect(),el=document.createElement("div");el.className="ofdust";el.innerHTML=`<i>✦</i><b>${from}</b>`;el.style.left=Math.round(q.left)+"px";el.style.top=Math.round(q.bottom+4)+"px";document.body.appendChild(el);
  for(let i=0;i<n;i++){const p=document.createElement("i");p.className="ofstar";p.textContent="✦";document.body.appendChild(p);const sx=(r?r.left+90:innerWidth/2)+i*14,sy=r?r.top+30:innerHeight/2;const a=p.animate([{transform:`translate(${sx}px,${sy}px) scale(.5)`,opacity:0},{transform:`translate(${sx+(i-n/2)*30}px,${sy-70}px) scale(1.3)`,opacity:1,offset:.4},{transform:`translate(${q.left+14}px,${q.bottom+14}px) scale(.7)`,opacity:1}],{duration:820,delay:320+i*110,easing:"cubic-bezier(.45,0,.7,.3)",fill:"both"});
    a.onfinish=()=>{p.remove();const b=el.querySelector("b");if(b)b.textContent=from+i+1;el.classList.remove("bump");void el.offsetWidth;el.classList.add("bump");AU.coin&&AU.coin(4+i);};}
  setTimeout(()=>el.classList.add("out"),2300);setTimeout(()=>el.remove(),2700);}

/* ---------- 2 the weekly reels ---------- */
/* three ways an automatic week can go. Morale moves the odds between the first and the last */
const RL_BASE={light:2.2,normal:4.4,heavy:5.2},RL_MUL=[.35,1.15,2],rlPct=(i,t)=>Math.max(1,Math.round((RL_BASE[i]||4.4)*RL_MUL[t])),RL_BEST="Breakthrough!";
const rlBurst=f=>clamp(.14+((f.morale||0)-70)*.0025,.05,.22);
const rlOn=(G,f)=>!!(G&&!G.casual&&f&&f.camp==="player"&&!f.injury&&!isAway(G,f.id)&&f.plan&&f.plan.preset!=="rest"&&f.plan.preset!=="prep"&&!(f.id==="rin"&&G.rinSpyAbs===gameWeek(G)));
function rlRoll(G,f){const h=[...f.id].reduce((s,c)=>(s*31+c.charCodeAt(0))>>>0,7),r=mulberry32((G.seed*13+gameWeek(G)*7919+h)>>>0)(),pb=rlBurst(f),t=r<pb?2:r<pb+.36?1:0;return {t,b:rlPct(f.plan.intensity,t)/100};}
/* before the week is worked out: her own gauge result if she trained by hand (never worse than luck), otherwise the roll */
function rlWeek(G){const R={lv:{},b:{},hand:{}};for(const f of roster(G)){R.lv[f.id]=f.lvl;if(!rlOn(G,f))continue;const q=rlRoll(G,f),h=f.drillBonus||0,I=drillInt(f),mx=I.need*I.pf/100;
    if(h>=q.b&&h>0){R[f.id]=h>=mx-1e-6?2:h>=mx*.5?1:0;R.hand[f.id]=1;}else{f.drillBonus=q.b;R[f.id]=q.t;}R.b[f.id]=Math.round(f.drillBonus*100);}return R;}
const RL_SYM={punch:"👊",kick:"🦶",knee:"🦵",elbow:"🦾",defense:"🛡",cond:"🏃",balanced:"⚖"},RL_ALL=["👊","🦶","🦵","🦾","🛡","🏃"];
function rlReels(p,t,i,seed){const own=RL_SYM[p]||"👊",o=RL_ALL.filter(x=>x!==own),end=t===2?["⭐","⭐","⭐"]:t===1?[own,own,own]:[own,own,o[seed%o.length]];
  return `<span class="rls" aria-hidden="true">${end.map((s,r)=>{const L=[];for(let k=0;k<8+r*2;k++)L.push(k%5===3?"⭐":RL_ALL[(k*2+r+seed)%6]);L.push(s);return `<span class="rl"><span class="rlt" style="--n:${L.length-1};--s:${(.55+i*.2+r*.2).toFixed(2)}s">${L.map(x=>`<b>${x}</b>`).join("")}</span></span>`;}).join("")}</span>`;}
const rlEnd=n=>.75+Math.max(0,n-1)*.2+.4;
function rlHTML(){const M=UI.montage,now=performance.now();if(!M.t0){M.t0=now;rlSound(M);}const el=M.fast?99:Math.min(99,(now-M.t0)/1000),n=M.items.length,f1=v=>v.toFixed(1),pw=campPower(G),p0=pw-M.items.reduce((s,g)=>{const f=G.F[g.id],a={...f.a};for(const k in g.gains)a[k]-=g.gains[k]||0;return s+(ovr(f.a)-ovr(a));},0);
  const rows=M.items.map((g,i)=>{const f=G.F[g.id],t=g.roll,top=Object.entries(g.gains).sort((a,b)=>b[1]-a[1]).slice(0,2).filter(x=>x[1]>=.03),at=(t==null?.25+i*.1:.6+i*.2+.4).toFixed(2);
    const st=top.map(([k,v])=>{const b=f.a[k],a=b-v,same=f1(a)===f1(b);return `<span><em>${ATTR_LABEL[k]}</em> ${same?a.toFixed(2):f1(a)}<i>▸</i><b>${same?b.toFixed(2):f1(b)}</b></span>`;}).join("");
    return `<div class="rlc px${t===2?" burst":t===1?" good":""}" style="--at:${at}s;--in:${(i*.08).toFixed(2)}s"><canvas width="160" height="150" data-sprite="${f.id}" data-floor="1"></canvas><div class="rli"><p><b>${esc(f.name)}</b>${g.lv0&&f.lvl>g.lv0?`<u>Lv.${g.lv0}<s>▸</s>${f.lvl}</u>`:""}</p><p class="rlp"><small>${g.injury?"Recovering":PRESETS[g.preset].name}</small>${t===2?`<i class="rlb">${RL_BEST}</i>`:""}</p><div class="rlg">${st||`<span class="dim">${g.injury?"Healing up":g.preset==="rest"?"Rested up":`EXP +${g.xp}`}</span>`}</div></div>${t==null?"":`<span class="rlrt">${rlReels(g.preset,t,i,(G.seed+M.week*3+i*7)%97)}${g.bp?`<em class="rlx${g.hand?" hand":""}">${g.hand?"By hand ":""}+${g.bp}%</em>`:""}</span>`}</div>`;}).join("");
  return `<div class="montage rlm${n>5?" many":""}${n>6?" lots":""}${M.fast?" fast":""}" role="dialog" aria-label="This week's training" data-act="rlfast" style="--el: ${el.toFixed(2)}s"><div class="mt-bg" style="background-image:url(${ASSET}${gymBg()})"></div>
   <h2 class="mt-h">Training · week ${M.week}</h2><div class="rlrow pxscroll">${rows}</div>
   ${pw-p0>=.05?`<p class="rlpw" style="--at:${(rlEnd(n)+.1).toFixed(2)} s"><span>Camp power</span> ${f1(p0)}<i>▸</i><b>${f1(pw)}</b></p>`:""}
   <button class="btn primary mt-go" data-act="montageDone">${M.fights?"To the fight ▸":"Continue ▸"}</button></div>`;}
function rlSound(M){if(JUICE_RM())return;M.T=[];const at=(s,fn)=>M.T.push(setTimeout(()=>{if(UI.montage===M&&!M.fast)try{fn();}catch(e){}},s*1000));
  M.items.forEach((g,i)=>{if(g.roll==null)return;for(let r=0;r<3;r++)at(.55+i*.2+r*.2,()=>AU.sfx("tick"));at(.6+i*.2+.4,()=>{if(g.roll===2){AU.sfx("whup");buzz(30);}else if(g.roll===1)AU.sfx("whrise"+Math.min(8,i+2));});});}
{const _m=montageHTML;montageHTML=function(){return G&&!G.casual&&UI.montage&&UI.montage.rl?rlHTML():_m.apply(this,arguments);};
 const _w=weekTrain;weekTrain=function(g){let R=null;try{if(!g.casual)R=rlWeek(g);}catch(e){console.warn("flow",e);}const r=_w.apply(this,arguments);UI.rlNow=R;return r;};
 const _e=endWeek;endWeek=function(){UI.rlNow=null;const r=_e.apply(this,arguments),M=UI.montage;if(M&&UI.rlNow&&!M.rl){M.rl=1;for(const g of M.items){g.roll=UI.rlNow[g.id];g.lv0=UI.rlNow.lv[g.id];g.bp=UI.rlNow.b[g.id];g.hand=UI.rlNow.hand[g.id];}render();}return r;};}
/* a tap anywhere stops every reel at once */
ACT.rlfast=()=>{const M=UI.montage;if(!M||M.fast)return;M.fast=1;(M.T||[]).forEach(clearTimeout);const e=document.querySelector(".rlm");if(e)e.classList.add("fast");if(M.items.some(g=>g.roll===2)&&performance.now()-M.t0<rlEnd(M.items.length)*1000)AU.sfx("whup");else AU.sfx("ui");};

/* ---------- 3 one press for the whole team ---------- */
const TU_PTS=L=>L.reduce((n,f)=>n+f.sp,0),tuAim=f=>{const m=(UI.tuAim||{})[f.id],c=hasTree(f.id)?heroLine(f):-1;return m==null||(m!==c&&flStySim(f,m).mode!=="add")?c:m;};
XMODAL.flteam=()=>{const L=flPts();if(!L.length)return {body:"",foot:true};
  return {foot:false,body:`<h2>Level up the team</h2><p class="flsp">You have <b class="goldt">${TU_PTS(L)}</b> points · tap a name to change her style</p><div class="tul pxscroll">${L.map(f=>{const S=hasTree(f.id)&&styleLines(f),li=tuAim(f),x=S&&S.find(q=>q.i===li);
    return `<button class="tur" data-act="${S?"flskill":"fighter"}" data-id="${f.id}" ${S?"":'data-v="skill"'}>${faceImg(f)}<span><b>${esc(f.name)}</b><small>${f.sp} points</small></span>${x?flBd(x.st):""}<i aria-hidden="true">▸</i></button>`;}).join("")}</div>
   <div class="mfoot"><button class="btn primary big" data-act="tugo">Level up all</button></div>`};};
/* what each one had and has now, read off the fighter herself, so the show can never say more than what happened */
const tuSnap=f=>({...(f.skills||{})}),tuRank=f=>Object.values(f.skills||{}).reduce((n,v)=>n+v,0);
function tuRun(L){const T0=roster(G).reduce((n,f)=>n+tuRank(f),0),out=[];for(const f of L){const a=tuSnap(f),li=tuAim(f);flUp(G,f,li);const got=skillList(f.id).map(k=>({n:k.name,a:a[k.id]||0,b:(f.skills||{})[k.id]||0})).filter(x=>x.b>x.a).sort((x,y)=>(y.b-y.a)-(x.b-x.a));if(got.length)out.push({f,got,up:got.reduce((n,x)=>n+x.b-x.a,0)});}
  UI.tuAim={};save();try{window.MTM_STATS&&MTM_STATS.track("team_up",{who:out.length,n:out.reduce((n,x)=>n+x.up,0)});}catch(e){}return {out,from:T0,to:roster(G).reduce((n,f)=>n+tuRank(f),0)};}
function tuShow(R){if(!R.out.length)return;if(typeof document==="undefined")return;const rm=JUICE_RM();document.querySelectorAll(".pwu").forEach(e=>e.remove());const d=document.createElement("div");d.className="pwu"+(rm?" still":"");d.setAttribute("role","dialog");d.setAttribute("aria-label","Team skills went up");
  const art=f=>{const src=f.canon&&typeof STANDFIT!=="undefined"?stand(f.id,"fight","happy"):"",fit=src&&STANDFIT[src.split("/").pop().replace(/\.webp.*$/,"")];return fit?`<span class="pwf bust"><img src="${src}" alt="" style="--cx:${-fit[2]*100}%"></span>`:`<span class="pwf">${faceImg(f)}</span>`;};
  const n=R.out.length;d.innerHTML=`<i class="pwr" aria-hidden="true"></i><div class="pwi"><h2>Stronger!</h2><div class="pwc n${Math.min(n,6)}">${R.out.slice(0,6).map((x,i)=>`<div class="pwk" style="--d:${(.18+i*.13).toFixed(2)}s;--fc:${x.f.color||"#f2c14e"}">${art(x.f)}<b>${esc(x.f.name)}</b><em>+${x.up} ranks</em><small>${esc(x.got[0].n)}${x.got.length>1?` and ${x.got.length-1} more`:""}</small></div>`).join("")}</div>
   <p class="pwn" style="--d:${(.3+n*.13).toFixed(2)} s"><small>Total skill ranks in camp</small><b>${rm?R.to:R.from}</b><em>+${R.to-R.from}</em></p><p class="pwx">Tap to close</p></div>`;document.body.appendChild(d);try{mountCanvases();startLoops();}catch(e){}
  const T=[],at=(s,fn)=>T.push(setTimeout(()=>{try{fn();}catch(e){}},s*1000));if(!rm){AU.sfx("whsweep");R.out.slice(0,6).forEach((x,i)=>at(.24+i*.13,()=>AU.sfx("whrise"+i)));
    const t1=.36+n*.13;at(t1,()=>{const b=d.querySelector(".pwn b"),t0=performance.now(),D=620;const step=t=>{const k=clamp((t-t0)/D,0,1);b.textContent=Math.round(R.from+(R.to-R.from)*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(step);else{d.classList.add("done");AU.sfx("whup");buzz(25);}};requestAnimationFrame(step);});}
  let gone=0;const close=()=>{if(gone)return;gone=1;T.forEach(clearTimeout);d.classList.add("out");setTimeout(()=>d.remove(),220);};const ok=performance.now()+(rm?0:450);
  d.addEventListener("click",e=>{e.stopPropagation();if(performance.now()>ok)close();});}
Object.assign(ACT,{flteam:()=>{UI.modal={type:"flteam"};AU.sfx("ui");render();},
 tugo:()=>{const L=flPts();if(!L.length)return;const R=tuRun(L);UI.modal=null;render();tuShow(R);},
 /* a style picked for one fighter goes back to the team list; a paid change still asks first */
 flupgo:d=>{const f=G.F[d.id];if(!f)return;(UI.tuAim=UI.tuAim||{})[f.id]=+d.v;UI.modal={type:"flteam"};AU.sfx("ui");render();}});

/* ---------- 4 a loss: the score, what made the difference, three things to do ---------- */
/* v1.91.561 (Man, 27 Dec: "I like it with about three tips, the score as well, and the differences that counted"): read from top to bottom —
   who beat whom and by how much, up to three gaps that decided it (largest first), then three short things to try. Everything else is behind "see why" */
function lossDiff(F){const A=F.A,B=F.B,me=A.f,op=B.f,r1=x=>Math.round(x*10)/10,ea=r1(effOvr(G,me)),eb=r1(effOvr(G,op)),g=f=>ATTR_GROUPS.map(([n,ks])=>[n,r1(ks.reduce((t,k)=>t+(f.a[k]||0),0)/ks.length)]),gm=g(me),go=g(op),W=[];
  if(A.kd>B.kd)W.push([2.4+A.kd-B.kd,"Knocked down",A.kd,B.kd,"",1]); /* a count is worth three points of a round to the judges */
  if(B.landed>A.landed)W.push([(B.landed-A.landed)/B.landed*3,"Landed",A.landed,B.landed,""]);
  if(B.sta-A.sta>=10)W.push([(B.sta-A.sta)/100*2.6,"Energy left",Math.round(A.sta),Math.round(B.sta),"%"]);
  if(eb-ea>=.4)W.push([(eb-ea)/2.5,"Overall",ea,eb,""]);
  const w=go.map(([n,x],i)=>[n,gm[i][1],x,x-gm[i][1]]).filter(x=>x[3]>=.8).sort((a,b)=>b[3]-a[3])[0];if(w)W.push([w[3]/3,w[0],w[1],w[2],""]);
  if(!W.length)W.push([0,"Landed",A.landed,B.landed,""]);
  return W.sort((a,b)=>b[0]-a[0]).slice(0,3);}
function lossTips(F){const me=F.A.f,op=F.B.f,A=F.A.fst,B=F.B.fst,out=[],used={},L=lossWhy(F),add=(k,h)=>{if(h&&!used[k]&&out.length<3){used[k]=1;out.push(h);}};
  for(const x of L){const D=x[4]||{};if(D.k==="style")add("style",`Try ${Object.keys(FSTYLE_BEATS).filter(s=>FSTYLE_BEATS[s].includes(B)).map(flBd).join(" or ")}`);else add(D.s||D.k,esc(x[2]||""));}
  if((me.sp||0)>0)add("sp",`${me.sp} skill points left. Spend them before the next fight`);
  if(op.camp!=="quest"&&typeof scouted==="function"&&!scouted(op.id))add("tape","Watch the tape before the fight, then train to counter");
  if(!G.casual)add("hand","Train by hand and hit the gold zone for more bonus");
  add("peak","Train light in fight week for peak form");add("again","You can meet again. Ask for a rematch");
  return out;}
function lossCard(F,U){const me=F.A.f,op=F.B.f,A=F.A.fst,B=F.B.fst,sty=A&&B&&styleEdge(B,A)>0,r=F.result,nm=f=>esc(typeof fShort==="function"?fShort(f):f.name),C=F.cards||[],pts=!!r.score,ko=/KO/.exec(r.type)&&(/TKO/.test(r.type)?"TKO":"KO"),sum=i=>C.reduce((n,c)=>n+c[i],0);
  const face=f=>f.canon?`<img class="lsf" src="${faceSrc(f.id,f===me?"sad":"happy")}" alt="">`:faceImg(f,"lsf"),side=(f,s)=>`<div>${face(f)}<small>${nm(f)}</small>${s?`<b class="stybadge st-${s}">${FSTYLE[s]}</b>`:""}</div>`;
  const ty=String(r.type).replace(/^ชนะ/,"").replace("\u52dd\u3061","").replace("Decision win","Decision"),big=pts?`<b class="lsn2"><i>${sum(0)}</i>–<i>${sum(1)}</i></b>`:`<b class="lsn2 ko">${ko||`R${r.round}`}</b>`;
  const rd=C.length&&!r.street?`<p class="lsrd">${C.map((c,i)=>`<span class="${c[0]>c[1]?"w":c[0]<c[1]?"l":""}"><small>R${i+1}</small>${c[0]}–${c[1]}</span>`).join("")}${ko&&C.length<r.round?`<span class="l"><small>R${r.round}</small>${ko}</span>`:""}</p>`:"";
  const D=lossDiff(F),f1=v=>Math.round(v*10)/10,row=([,n,a,b,u,bad])=>{const m=Math.max(a,b,1),d=f1(a-b);return `<div class="lsd"><span>${n}</span><b>${a}${u}</b><i class="a"><u style="width:${Math.max(3,Math.round(a/m*100))}%"></u></i><i class="b"><u style="width:${Math.max(3,Math.round(b/m*100))}%"></u></i><b>${b}${u}</b><em>${d>0?"+":d<0?"−":""}${Math.abs(d)}</em></div>`;};
  return `<div class="result px lsx"><div class="lsh"><b>LOSS</b><span>${esc(ty)} · R${r.round}</span>${U.res&&U.res.pay?`<em>+${fmt(U.res.pay)}</em>`:""}</div>
   <div class="lsv">${side(me,A)}<div class="lsm">${big}${sty?"<p>loses to</p>":""}</div>${side(op,B)}</div>${rd}
   <div class="lsds"><h4>What made the difference</h4>${D.map(row).join("")}</div>
   <div class="lsn"><h4><img src="${faceSrc("coach")}" alt="">Next time</h4><ol>${lossTips(F).map(t=>`<li>${t}</li>`).join("")}</ol></div>
   ${U.b.region?'<div class="rs3" hidden></div>':""}<div class="ctrl frgo">${G.losses&&G.losses.length?`<button class="btn" data-act="frev">See why</button>`:""}<button class="btn primary" data-act="fdone">Continue ▸</button></div></div>`;}
