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
/* v1.91.572 (Man, 28 Dec: "at the start there should be no real shop yet, or one that earns very little: a wooden shack selling old shirts from Grandpa Chai's days" — then "go"): until the goods page opens, two old shirts a day at 60 baht, no star shards, and the real stock is not touched */
const OF_OLD={n:2,p:60},ofOld=()=>typeof featOn==="function"&&!featOn("merch");
const OF_OLDSAY=["A customer says shirts from Grandpa Chai's days are better cloth than today's","The buyer will wear it to plant rice, and calls it an honour","This shirt was folded away before Kati was born"];
function ofSale(G){if(ofOld()){const S=flS(G),now=Date.now();if(!S.shopAt)S.shopAt=now-OF_CAP;if(S.shopAt>now)S.shopAt=now;const el=Math.min(OF_CAP,now-S.shopAt),n=Math.floor(OF_OLD.n*el/OF_CAP+1e-6);return {n,rev:n*OF_OLD.p,cut:{},dust:0,full:el>=OF_CAP,h:el/3600e3,lv:0,old:1};}
  const S=flS(G),now=Date.now(),lv=ofLv(G);if(!S.shopAt)S.shopAt=now-OF_CAP;if(S.shopAt>now)S.shopAt=now; /* first time: a full counter; a clock set back starts again */
  const el=Math.min(OF_CAP,now-S.shopAt),K=ofKinds(G),st={...merchOf(G).st},cut={};let n=Math.min(ofStock(G),Math.floor(OF_RATE[lv]*(typeof fanMul==="function"?fanMul(G):1)*el/OF_CAP+1e-6)),got=0,rev=0;
  while(got<n){let any=0;for(const it of K){if(got>=n)break;if(st[it.k]>0){st[it.k]--;cut[it.k]=(cut[it.k]||0)+1;got++;rev+=it.price;any=1;}}if(!any)break;}
  return {n:got,rev,cut,dust:got>=3?Math.min(4,1+Math.floor(got/8)):0,full:el>=OF_CAP,h:el/3600e3,lv};}
/* (Man: "let the shop wriggle a little, cute") a tiny living stall: a ginger cat minds the counter, blinks and beckons, the hem flutters, the shirts hop, a coin jumps out now and then. One svg, css steps only */
const OF_C={r:"#d8343a",R:"#a8222c",w:"#f7efe0",W:"#d8cbb2",k:"#2a1a10",y:"#ffe07a",Y:"#d99a2b",b:"#7ab8ff",B:"#3a6fc0",n:"#a86a35",N:"#7d4a22",d:"#4b2a1e",o:"#f7a850",O:"#cf7426",c:"#fff3e0",p:"#ff8fa0",e:"#2a1a10",g:"#ffd65a",G:"#c98a1a",h:"#fff6c8",v:"#ff5a7a"};
const ofG=(rows,x,y,c)=>`<g class="${c}">${rows.map((r,j)=>r.replace(/([^.])\1*/g,(m,q,i)=>`<path fill="${OF_C[q]}" d="M${x+i} ${y+j}h${m.length}v1h-${m.length}z"/>`).match(/<path[^>]*>/g)||[]).map(q=>q.join("")).join("")}</g>`;
const ofStall=c=>`<svg class="ofst ${c||""}" viewBox="0 0 22 17" shape-rendering="crispEdges" aria-hidden="true">${ofG(["dddddddddddddd","dddddddddddddd","dddddddddddddd","dddddddddddddd","dddddddddddddd","dddddddddddddd"],4,5,"o0")}${ofG([["kk"],["kk"],["kk"],["kk"],["kk"],["kk"]].map(q=>q[0]+"............"+q[0]),3,5,"o0")}<g class="ofcat">${ofG(["o.....o","oo...oo","ooOoOoo","ooooooo","ooooooo","coopooc",".ccccc."],7,5,"o1")}${ofG(["e...e","e...e"],8,8,"ofeye")}${ofG(["O...O"],8,9,"ofwink")}${ofG(["oc","oo","oo","oo"],14,7,"ofpaw")}</g>${ofG(["yy.yy","yyyyy",".YYY."],2,9,"ofi1")}${ofG(["bb.bb","bbbbb",".BBB."],15,9,"ofi2")}${ofG(["kkkkkkkkkkkkkkkkkkkk","knnnnnnnnnnnnnnnnnnk","kNnnNnnNnnNnnNnnNnNk","knnnnnnnnnnnnnnnnnnk","kkkkkkkkkkkkkkkkkkkk"],1,12,"o0")}${ofG(["..rrrwwwrrrwwwrrr..",".rrrrwwwrrrwwwrrrr.","rrrrwwwwrrrwwwwrrrr","RRRRWWWWRRRWWWWRRRR"],1.5,0,"o0")}${ofG(["rrrr.www.rrr.www.rrr"],1,4,"ofhem")}${ofG([".gg.","ghgG","ghgG",".GG."],9,8,"ofpop")}</svg>`;
/* Grandpa's shack: crooked posts, a patched roof, two faded shirts on a line, the same cat, asleep on the plank */
const ofShack=c=>`<svg class="ofst ofold ${c||""}" viewBox="0 0 22 17" shape-rendering="crispEdges" aria-hidden="true">${ofG(["dddddddddddddd","dddddddddddddd","dddddddddddddd","dddddddddddddd","dddddddddddddd","dddddddddddddd","dddddddddddddd"],4,5,"o0")}${ofG(["NN............nn","NN............nn","NN............nn",".NN..........nn.",".NN..........nn.",".NN..........nn.",".NN..........nn.",".NN..........nn."],3,4,"o0")}${ofG(["kkkkkkkkkkkk"],5,6,"o0")}${ofG(["WW.WW","WWWWW",".WWW.",".WRW."],5,7,"ofi1")}${ofG(["BB.BB","BBBBB",".BBB.",".BWB."],12,7,"ofi2")}<g class="ofcat">${ofG(["o.o......","ooo.ooooo","oooooOoOo","coooooooo"],7,9,"o1")}${ofG(["e.e"],7,11,"ofzz")}</g>${ofG(["kkkkkkkkkkkkkkkkkkk","NNNnNNNNNNnNNNNNnNN","kkkkkkkkkkkkkkkkkkk"],1.5,13,"o0")}${ofG(["..nnnnNnnnnnNnnnn...",".nNnnnnnkkknnnnNnnn.","nnnnNnnnkWknnnnnnnnn","NkNNkNNNkkkNNkNNNkNN"],1,1,"o0")}</svg>`;
const OF_COIN=`<svg class="ofcoin" viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true"><path fill="#7a4d08" d="M2 0h4v1h1v1h1v4H7v1H6v1H2V7H1V6H0V2h1V1h1z"/><path fill="#ffd65a" d="M2 1h4v1h1v4H6v1H2V6H1V2h1z"/><path fill="#fff3b8" d="M2 2h1v3H2zM3 1h2v1H3z"/><path fill="#c98a1a" d="M4 3h1v2H4z"/></svg>`;
function ofHTML(){if(!flOk()||typeof merchOf!=="function"||!G.F)return "";let s;try{s=ofSale(G);}catch(e){return "";}
  const need=Math.max(2,Math.ceil(OF_RATE[s.lv]*.25)),show=s.n>=need,left=ofStock(G)-(show?s.n:0),coming=(merchOf(G).inc||[]).length,low=!s.old&&left<Math.max(3,OF_RATE[s.lv]*.6)&&!coming;if(!show&&!low)return "";
  return `<div class="ofbox">${show?`<button class="ofb${s.full?" full":""}" data-act="ofclaim" aria-label="Collect the camp shop money: ${fmt(s.rev)}">${s.old?ofShack():ofStall()}<span><small>${s.old?`Shirts sold at Grandpa's old shack: ${s.n} more`:`The camp shop sold ${s.n} sold<span class="ofk">${Object.entries(s.cut).map(([k,n])=>`${merchImg(k)}${n}`).join("")}</span>`}</small><b>${OF_COIN}${fmt(s.rev)}${s.dust?`<i>✦ ${s.dust}</i>`:""}</b></span><em>Tap to collect</em></button>`:""}${low?`<button class="oflow" data-act="merchopen"><span>${left?`Shop stock left: ${left} sold`:"The shop is sold out"}</span><b>Order more ▸</b></button>`:""}</div>`;}
ACT.ofclaim=()=>{const e=document.querySelector(".ofb"),s=ofSale(G);if(!s.n)return;const r=e?e.getBoundingClientRect():null,M=merchOf(G),d0=G.dust||0;
  for(const k in s.cut)M.st[k]-=s.cut[k];if(!s.old&&typeof merchNote==="function")merchNote(G,s.cut);M.wk=M.wk||{rev:0,cost:0,shop:0};M.wk.rev+=s.rev;M.wk.shop=(M.wk.shop||0)+s.rev;G.cash+=s.rev;G.dust=d0+s.dust;flS(G).shopAt=Date.now();save();
  try{window.MTM_STATS&&MTM_STATS.track("shop_claim",{n:s.n,rev:s.rev,lv:s.lv,h:Math.round(s.h*10)/10});}catch(x){}
  const st=e&&e.querySelector(".ofst");if(st&&!JUICE_RM()){const q=st.getBoundingClientRect(),c=st.cloneNode(true);c.classList.add("ofbye");c.style.left=q.left+"px";c.style.top=q.top+"px";document.body.appendChild(c);setTimeout(()=>c.remove(),900);AU.sfx("ofmew");}
  UI.cashFrom=r?{x:r.left+r.width*.5,y:r.top+r.height*.5,n:Math.min(18,8+Math.round(s.n/2))}:null;AU.sfx("gift");buzz(12);if(s.dust)ofDust(r,d0,s.dust);if(s.old)toast(OF_OLDSAY[gameWeek(G)%OF_OLDSAY.length]);render();};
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
    const st=top.map(([k,v])=>{const b=f.a[k],a=b-v,same=f1(a)===f1(b);return n>6?`<span><em>${ATTR_LABEL[k]}</em> <b>+${v>=.05?f1(v):v.toFixed(2)}</b></span>`:`<span><em>${ATTR_LABEL[k]}</em> ${same?a.toFixed(2):f1(a)}<i>▸</i><b>${same?b.toFixed(2):f1(b)}</b></span>`;}).join("");
    return `<div class="rlc px${t===2?" burst":t===1?" good":""}" style="--at:${at}s;--in:${(i*.08).toFixed(2)}s"><canvas width="160" height="150" data-sprite="${f.id}" data-floor="1"></canvas><div class="rli"><p><b>${esc(f.name)}</b>${g.lv0&&f.lvl>g.lv0?`<u>Lv.${g.lv0}<s>▸</s>${f.lvl}</u>`:""}</p><p class="rlp"><small>${g.injury?"Recovering":PRESETS[g.preset].name}</small>${t===2?`<i class="rlb">${RL_BEST}</i>`:""}</p><div class="rlg">${st||`<span class="dim">${g.injury?"Healing up":g.preset==="rest"?"Rested up":`EXP +${g.xp}`}</span>`}</div></div>${t==null?"":`<span class="rlrt">${rlReels(g.preset,t,i,(G.seed+M.week*3+i*7)%97)}${g.bp?`<em class="rlx${g.hand?" hand":""}">${g.hand?"By hand ":""}+${g.bp}%</em>`:""}</span>`}</div>`;}).join("");
  return `<div class="montage rlm${n>5?" many":""}${n>6?" lots":""}${M.fast?" fast":""}" role="dialog" aria-label="This week's training" data-act="rlfast" style="--el: ${el.toFixed(2)}s"><div class="mt-bg" style="background-image:url(${ASSET}${gymBg()})"></div>
   <h2 class="mt-h">Training · week ${M.week}</h2><div class="rlrow pxscroll">${rows}</div>
   ${pw-p0>=.05?`<p class="rlpw" style="--at:${(rlEnd(n)+.1).toFixed(2)} s"><span>Camp power</span> ${f1(p0)}<i>▸</i><b>${f1(pw)}</b></p>`:""}
   <button class="btn primary mt-go" data-act="montageDone">${M.fights?(M.queue||[]).length&&M.queue.every(b=>b.region&&b.region.dest)?"All aboard ▸":"To the fight ▸":"Continue ▸"}</button></div>`;}
function rlSound(M){if(JUICE_RM())return;M.T=[];const at=(s,fn)=>M.T.push(setTimeout(()=>{if(UI.montage===M&&!M.fast)try{fn();}catch(e){}},s*1000));
  M.items.forEach((g,i)=>{if(g.roll==null)return;for(let r=0;r<3;r++)at(.55+i*.2+r*.2,()=>AU.sfx("tick"));at(.6+i*.2+.4,()=>{if(g.roll===2){AU.sfx("whup");buzz(30);}else if(g.roll===1)AU.sfx("whrise"+Math.min(8,i+2));});});}
{const _m=montageHTML;montageHTML=function(){return G&&!G.casual&&UI.montage&&UI.montage.rl?rlHTML():_m.apply(this,arguments);};
 const _w=weekTrain;weekTrain=function(g){let R=null;try{if(!g.casual)R=rlWeek(g);}catch(e){console.warn("flow",e);}const r=_w.apply(this,arguments);UI.rlNow=R;return r;};
 const _e=endWeek;endWeek=function(){UI.rlNow=null;const r=_e.apply(this,arguments),M=UI.montage;if(M&&UI.rlNow&&!M.rl){M.rl=1;for(const g of M.items){g.roll=UI.rlNow[g.id];g.lv0=UI.rlNow.lv[g.id];g.bp=UI.rlNow.b[g.id];g.hand=UI.rlNow.hand[g.id];}render();}return r;};}
/* a tap anywhere stops every reel at once */
ACT.rlfast=()=>{const M=UI.montage;if(!M||M.fast)return;M.fast=1;(M.T||[]).forEach(clearTimeout);const e=document.querySelector(".rlm");if(e)e.classList.add("fast");if(M.items.some(g=>g.roll===2)&&performance.now()-M.t0<rlEnd(M.items.length)*1000)AU.sfx("whup");else AU.sfx("ui");};

/* ---------- 3 one press for the whole team ---------- */
const TU_PTS=L=>L.reduce((n,f)=>n+f.sp,0),tuAim=f=>{const m=(UI.tuAim||{})[f.id],c=hasTree(f.id)?heroLine(f):-1;if(m==null&&f.skAim!=null&&c>=0)return f.skAim;return m==null||(m!==c&&flStySim(f,m).mode!=="add")?c:m;};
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
 flupgo:d=>{const f=G.F[d.id];if(!f)return;(UI.tuAim=UI.tuAim||{})[f.id]=+d.v;if(+d.v>=0)f.skAim=+d.v;save();UI.modal={type:"flteam"};AU.sfx("ui");render();}});

