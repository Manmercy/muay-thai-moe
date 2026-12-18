/* v1.91.494 hidden upgrade (Man, 16 Dec: "tag-team battles like Genshin — swap girls in to build combos; the boss must be tough, a Raid Boss;
   use the art we have with effects for now"). ศึกแท็กทีมบอส:
   - a party of up to four against one raid boss whose health carries over the whole fight (several bars), within a round limit
   - every round the player picks who goes in; whoever fought leaves a MARK on the boss from her style (like an element in Genshin)
   - the next girl whose style answers that mark sets off a REACTION: a burst of damage and a bonus for her round
   - the girls who sit out get some health back; the same girl twice in a row tires (a reason to swap); below half health the boss goes berserk
   Rounds are simulated with the real fight engine (one round each), off the calendar like the Ladder. Three tries a week; rewards are tower coins. */
const RD_ROUNDS=12,RD_TRIES=3,RD_REST=.12,RD_SAME=15;
const RD_MARK={pressure:{k:"rope",n:"On the ropes",ic:"🪢"},inside:{k:"drain",n:"Spent",ic:"💧"},footwork:{k:"open",n:"Opened up",ic:"💨"},counter:{k:"rhythm",n:"Off rhythm",ic:"🎵"},power:{k:"daze",n:"Dazed",ic:"✨"}};
const RD_REACT={
 "rope>counter":{n:"Bait and counter",burst:0.035,fx:{ctr:.08,ctrDmg:.25}},
 "rope>power":{n:"Pinned on the ropes",burst:0.035,fx:{dmg:{punch:.2,kick:.2}}},
 "drain>pressure":{n:"Grind non-stop",burst:0.025,fx:{prep:.08},sta:20},
 "drain>power":{n:"Hit her while she's spent",burst:0.035,fx:{dmg:{punch:.2,kick:.15}}},
 "open>power":{n:"Open the door for the heavy hand",burst:0.04,fx:{hit:{punch:.08},dmg:{punch:.2}}},
 "open>inside":{n:"Dive inside",burst:0.035,fx:{dmg:{knee:.2,elbow:.2}}},
 "rhythm>footwork":{n:"Rhythm feint",burst:0.025,fx:{evade:.06}},
 "rhythm>power":{n:"Counter, then again",burst:0.035,fx:{hit:{punch:.06,kick:.06}}},
 "daze>inside":{n:"Close it out up close",burst:0.04,fx:{dmg:{knee:.25,elbow:.25}}},
 "daze>pressure":{n:"Corner on fire",burst:0.03,fx:{prep:.06,mor:.06}}};
/* the bosses (Man 16 Dec: "keep the main-story cast out of it — use the thugs and the others"): the market gang's ranks and other side characters,
   with the portraits and fight sprites the game already has. One a week, in turn. */
const RD_BOSS=[
 {id:"gang3",n:"Red-and-Black Cap Lieutenant",img:"npc_gang3.webp",spr:"gang3",sty:"inside",col:"#c8283c",hp:230,k:-0.8,ok:G=>true,line:"A girls' camp? Bring as many as you like!"},
 {id:"gangsilver",n:"Silver Helmet Chief",img:"npc_gang_silver.webp",spr:"gangsilver",sty:"power",col:"#c9ced8",hp:280,k:0,ok:G=>true,line:"This market is mine — knock me down if you want through"},
 {id:"gang4",n:"Gold-Black Helmet Right Hand",img:"npc_gang_goldblack.webp",spr:"gang4",sty:"power",col:"#d9a520",hp:310,k:0.3,ok:G=>true,line:"To reach the boss, you go through his right hand first"},
 {id:"gang5",n:"Boss Gold Cap",img:"npc_gang_boss.webp",spr:"gang5",sty:"inside",col:"#f7d24a",hp:285,k:0.1,ok:G=>true,line:"Money buys everything — even a win!"},
 {id:"morphi",n:"Morphi the Shaman",img:"npc_morphi_confident.webp",spr:"morphi",sty:"pressure",col:"#7a4fd0",hp:290,k:0.2,ok:G=>!!(G.gh&&Object.keys(G.gh).length),line:"The spirits say you lose today!"}];
const rdWeek=()=>{const d=new Date(),y=new Date(d.getFullYear(),0,1);return d.getFullYear()*100+Math.ceil(((d-y)/864e5+y.getDay()+1)/7);};
/* cognitive load (Man 17 Dec): unused tries carry over, up to one extra week's worth — missing a week costs nothing */
function rdS(G){const R=G.raid=G.raid||{best:{},clears:0};if(R.wk!==rdWeek()){const left=R.wk==null?0:Math.max(0,(R.max||RD_TRIES)-(R.tries||0));R.wk=rdWeek();R.max=RD_TRIES+Math.min(RD_TRIES,left);R.tries=0;R.paid={};}return R;}
const rdMax=R=>R.max||RD_TRIES;
/* a boss who has since joined our camp still comes up in her week — as a friendly "big sparring" boss with her own line, and she sits out the party */
const rdAlly=(G,B)=>!!(B.fid&&G.F[B.fid]&&G.F[B.fid].camp==="player");
const rdName=(G,B)=>rdAlly(G,B)?B.ally:B.n,rdLine=(G,B)=>rdAlly(G,B)?B.allyLine:B.line;
function rdBossOf(G){const L=RD_BOSS.filter(b=>b.ok(G));return L[rdWeek()%L.length];}
/* the boss: tougher than our party (stats above our best four), a big health pool and a berserk phase */
function rdParty(G,ids){const bf=rdBossOf(G).fid;const L=(ids&&ids.length?ids.map(id=>G.F[id]):Object.values(G.F).filter(f=>f&&f.camp==="player"&&f.canon&&!(f.injury>0)&&!(typeof isAway==="function"&&isAway(G,f.id))).sort((a,b)=>ovr(b.a)-ovr(a.a))).filter(f=>f&&f.id!==bf).slice(0,4);return L;}
function rdBossFighter(G,B,party){const id="q_lad_raid",pw=party.reduce((n,f)=>n+ovr(f.a),0)/Math.max(1,party.length),t=pw+1.2+(B.k||0)+rdGrow(pw),a={};
  for(const [k] of ATTRS)a[k]=clamp(t+((typeof LAD_TILT!=="undefined"&&LAD_TILT[B.sty]||{})[k]||0),4,24);const d=t-ovr(a);for(const [k] of ATTRS)a[k]=clamp(a[k]+d,4,24);
  const base=Object.values(G.F).find(f=>f&&f.camp!=="player"&&!f.canon&&!/^q_/.test(f.id)&&f.a);
  const f=base?Object.assign(JSON.parse(JSON.stringify(base)),{id,camp:"quest",div:"X"}):baseFighter(id,{camp:"quest",div:"X",color:B.col,a});
  Object.assign(f,{name:rdName(G,B),full:rdName(G,B),a,lvl:Math.max(...party.map(x=>x.lvl||1))+5,fstyle:B.sty,fatigue:0,injury:0,morale:90,rec:{w:0,l:0,d:0},form:[],hpX:rdHP(B)-100,potential:25,cap:25,grp:"raid"});
  G.F[id]=f;return f;}
const RD_HP0=420;const rdHP=b=>(b&&b.hp)||RD_HP0;
/* the boss grows with the camp (Man 16 Dec): past an average of 14 the gang trains harder — a little more stat and HP per point */
/* Man 18 Dec ("the tag-team boss is very easy in my year-2 save"): the gang's stats start growing from an average of 10 (was 14); its health still grows from 14 */
const RD_GROW0=10,RD_HP0G=14,rdGrow=pw=>Math.max(0,pw-RD_GROW0)*.25,rdHPK=pw=>1+Math.max(0,pw-RD_HP0G)*.06;
/* the boss's big move (Man 18 Dec, option 3): every third round the boss winds up — the next round a footwork or counter girl slips it
   (a counter girl also hits back); anyone else eats the blow harder, the boss's guard soaks half her damage that round, and the shockwave knocks health off the bench */
const RD_CHG_DODGE=["footwork","counter"],RD_CHG_DMG=.5,RD_CHG_SPLASH=.15,RD_CHG_BACK=.06,RD_CHG_FOOT=.04,RD_CHG_ARMOR=.5;
const rdPw=(G,ids)=>{const L=ids.map(x=>G.F[x]).filter(Boolean);return L.reduce((n,f)=>n+ovr(f.a),0)/Math.max(1,L.length);};
function rdStart(G,ids){const R=rdS(G);if(R.tries>=rdMax(R))return null;const party=rdParty(G,ids);if(!party.length)return null;R.tries++;
  const B=rdBossOf(G);UI.raid={boss:B.id,party:party.map(f=>f.id),hp:Object.fromEntries(party.map(f=>[f.id,1])),bhp:Math.round(rdHP(B)*rdHPK(rdPw(G,party.map(f=>f.id)))),bmax:Math.round(rdHP(B)*rdHPK(rdPw(G,party.map(f=>f.id)))),dmg:0,round:0,mark:null,last:null,log:[],sel:null,done:null,react:0,seed:(G.seed||1)^(rdWeek()*7919)^R.tries};save();return UI.raid;}
function rdReact(mark,sty){return mark?RD_REACT[mark+">"+sty]||null:null;}
function rdRound(G,id,live){const S=UI.raid;if(!S||S.done||S.busy)return;const f=G.F[id];if(!f||!(S.hp[id]>0))return;const B=RD_BOSS.find(b=>b.id===S.boss);
  ladClean(G);const boss=rdBossFighter(G,B,S.party.map(x=>G.F[x]).filter(Boolean));const sty=fightStyle(f),R=rdReact(S.mark,sty),berserk=S.bhp<S.bmax*.5;
  if(B.spr)boss.sprite=B.spr;boss.hpX=S.bmax-100; /* HP units must match the scaled bar, or the first hit counts the gap as damage */
  f.__ladHp=S.hp[id];boss.__ladHp=S.bhp/S.bmax;f.__ladFx=R?{...R.fx}:null;f.__ladSta=S.last===id?RD_SAME:0;boss.__ladSta=R&&R.sta?R.sta:0;const chg=!!S.chg,dodge=chg&&RD_CHG_DODGE.includes(sty);{const k=(berserk?.15:0)+(chg&&!dodge?RD_CHG_DMG:0);boss.__ladFx=k?{dmg:{punch:k,kick:k,knee:k,elbow:k},prep:berserk?.04:0}:null;}
  const before=S.bhp,prevMine=S.hp[id];S.busy=1;if(live)UI.modal=null;
  const after=F=>{S.busy=0;const hitB=(F?Math.max(0,before-F.B.hp):0)*(chg&&!dodge?RD_CHG_ARMOR:1),burst=(R?Math.round(S.bmax*R.burst):0)+(dodge?Math.round(S.bmax*(sty==="counter"?RD_CHG_BACK:RD_CHG_FOOT)):0);S.bhp=Math.max(0,before-hitB-burst);S.dmg=(S.dmg||0)+Math.min(before,hitB+burst);
    const mine=F?clamp(F.A.hp/(F.A.hp0||100),0,1):prevMine;S.hp[id]=F&&F.A.hp<=0?0:mine;
    for(const x of S.party)if(x!==id&&S.hp[x]>0)S.hp[x]=chg&&!dodge?Math.max(.05,S.hp[x]-RD_CHG_SPLASH):Math.min(1,S.hp[x]+RD_REST);
    S.round++;S.last=id;if(R)S.react++;const M=RD_MARK[sty];S.mark=M?M.k:null;
    S.log.unshift({id,dmg:Math.round(hitB),burst,react:R&&R.n,took:Math.round((1-mine)*100),mark:M&&M.n,ber:berserk&&!S.berLogged,chg:chg?(dodge?"ok":"hit"):null});S.chg=S.round%3===2?1:0;if(berserk)S.berLogged=1;
    ladClean(G);
    if(S.bhp<=0)rdEnd(G,true);else if(S.round>=RD_ROUNDS||!S.party.some(x=>S.hp[x]>0))rdEnd(G,false);
    S.sel=null;UI.modal={type:"raid"};render();};
  try{ladBout(id,boss.id,1,!!live,"raid",after);}catch(e){console.error("raid",e);S.busy=0;ladClean(G);render();}}
TIER.raid={name:"Tag-team Boss Raid",win:0,lose:0,rep:0,off:1};
/* score (Man 16 Dec): damage dealt + reactions + rounds to spare on a win — the same number a server-wide boss will count later */
function rdScore(S){return Math.round((S.dmg||0)*10+(S.react||0)*150+(S.done==="win"?1500+(RD_ROUNDS-S.round)*300:0));}
function rdStars(S){return S.round<=9?3:S.round<=11?2:1;}
function rdEnd(G,win){const S=UI.raid,R=rdS(G),B=S.boss;S.done=win?"win":"lose";let coins=win?40+rdStars(S)*15:10;
  S.score=rdScore(S);R.score=R.score||{};S.pb=S.score>(R.score[B]||0);if(S.pb)R.score[B]=S.score;
  if(win){R.clears=(R.clears||0)+1;R.best[B]=Math.max(R.best[B]||0,rdStars(S));if(!R.paid[B]){R.paid[B]=1;coins+=40;G.dust=(G.dust||0)+20;S.dust=20;}}
  shopGain(G,"tower",coins);S.coins=coins;save();try{AU.sfx&&AU.sfx(win?"level":"ui");}catch(e){}}
/* ---- the window ---- */
const rdImg=f=>(typeof ASSET!=="undefined"?ASSET:"")+f;
function raidHTML(m){const R=rdS(G),B=rdBossOf(G),S=UI.raid&&UI.raid.boss?UI.raid:null;
  if(!S){const P=rdParty(G,UI.raidPick);const left=rdMax(R)-R.tries;
    return `<div class="rdw"><div class="rdboss" style="--bc:${B.col}"><img class="rdbimg" src="${rdImg(B.img)}" alt="" onerror="this.remove()"><div class="rdbtx"><small>This week's boss</small><h2>${esc(rdName(G,B))}</h2><p>“${esc(rdLine(G,B))}”</p><em>⭐ Best ${"★".repeat(R.best[B.id]||0)||"-"}</em></div></div>
      <p class="meta">Pick a team of up to 4 (${P.length} picked) · choose who fights each round · swap styles to leave marks and set off reactions · win within ${RD_ROUNDS} rounds</p>
      <div class="rdpick">${rdParty(G).length?Object.values(G.F).filter(f=>f&&f.camp==="player"&&f.canon&&f.id!==B.fid&&!(f.injury>0)&&!(typeof isAway==="function"&&isAway(G,f.id))).sort((a,b)=>ovr(b.a)-ovr(a.a)).map(f=>{const on=P.some(x=>x.id===f.id);const M=RD_MARK[fightStyle(f)];return `<button class="rdpf${on?" on":""}" data-act="rdpick" data-v="${f.id}" aria-pressed="${on}"><img src="${faceSrc(f.id,"happy")}" alt=""><b>${esc(f.name)}</b><small>${esc((typeof FSTYLE!=="undefined"&&FSTYLE[fightStyle(f)])||"")} · ${M?M.ic:""}</small></button>`;}).join(""):""}</div>
      <details class="ladguide"><summary>All reactions (${Object.keys(RD_REACT).length})</summary><ul>${Object.entries(RD_REACT).map(([k,r])=>{const [mk,st]=k.split(">");const M=Object.values(RD_MARK).find(x=>x.k===mk);return `<li>${M.ic} mark ${M.n} + ${esc((typeof FSTYLE!=="undefined"&&FSTYLE[st])||st)} = <b>${esc(r.n)}</b></li>`;}).join("")}</ul></details></div>
      <div class="mfoot">${!P.length?`<button class="btn gold need" disabled>No fighter is ready</button>`:`<button class="btn gold" data-act="rdgo" ${left?"":"disabled"}>Start the raid (${left} left)</button>`}<button class="btn primary" data-act="closeModal">Close</button></div>`;}
  const BB=RD_BOSS.find(b=>b.id===S.boss),pc=S.bhp/S.bmax,bars=5,ber=S.bhp<S.bmax*.5,MK=S.mark?Object.values(RD_MARK).find(x=>x.k===S.mark):null;
  const party=S.party.map(id=>{const f=G.F[id];if(!f)return "";const sty=fightStyle(f),R=rdReact(S.mark,sty),out=!(S.hp[id]>0),same=S.last===id,dg=S.chg&&RD_CHG_DODGE.includes(sty);
    return `<button class="rdm${S.sel===id?" sel":""}${out?" out":""}${R&&!out?" react":""}${S.chg&&!out&&RD_CHG_DODGE.includes(sty)?" dodge":""}" data-act="rdsel" data-v="${id}" ${out||S.done?"disabled":""}><img src="${faceSrc(id,out?"sad":"happy")}" alt=""><b>${esc(f.name)}</b>
      <i class="rdhp"><u style="width:${Math.round((S.hp[id]||0)*100)}%"></u></i><small>${out?"Spent":dg?(sty==="counter"?"Slip & counter":"Can slip the big move"):R?`⚡ ${esc(R.n)}`:same?"Tired (back to back)":esc((typeof FSTYLE!=="undefined"&&FSTYLE[sty])||"")}</small></button>`;}).join("");
  const log=S.log.slice(0,4).map(l=>`<li>${l.ber?`<b class="rdber">Boss berserk!</b> `:""}${l.chg==="hit"?`<b class="rdber">Big move landed!</b> `:l.chg==="ok"?`<b class="rdok">Slipped the big move!</b> `:""}<b>${esc((G.F[l.id]||{}).name||"")}</b> dealt ${l.dmg}${l.react?` · <em class="rdrx">⚡ ${esc(l.react)} −${l.burst}</em>`:""} · took ${l.took}% · left the mark ${esc(l.mark||"")}</li>`).join("");
  const end=S.done?`<div class="rdend ${S.done}"><h2>${S.done==="win"?` takes down ${esc(rdName(G,BB))}!`:"The boss is still standing"}</h2>${S.done==="win"?`<p class="ladstars">${"★".repeat(rdStars(S))}${"☆".repeat(3-rdStars(S))}</p>`:""}<p class="rdsc">Score <b>${(S.score||0).toLocaleString()}</b>${S.pb?` · <span class="rdpb">New best!</span>`:` · record ${((rdS(G).score||{})[S.boss]||0).toLocaleString()}`}</p><p>🌟 +${S.coins}${S.dust?` · ✦ +${S.dust}`:""} · reactions ${S.react} · ${S.round} rounds</p></div>`:"";
  return `<div class="rdw"><div class="rdboss fight${ber?" ber":""}" style="--bc:${BB.col}"><img class="rdbimg" src="${rdImg(BB.img)}" alt="" onerror="this.remove()"><div class="rdbtx"><small>Round ${S.round}/${RD_ROUNDS}${ber?" · berserk!":""}</small><h2>${esc(rdName(G,BB))}</h2>
      <div class="rdbars" role="img" aria-label="Boss health ${Math.round(pc*100)}%">${Array.from({length:bars},(_,i)=>{const seg=clamp(pc*bars-i,0,1);return `<i><u style="width:${Math.round(seg*100)}%"></u></i>`;}).join("")}</div>
      <p class="rdmark">${MK?`Mark on the boss: ${MK.ic} <b>${esc(MK.n)}</b>`:"No mark yet"}</p>${S.chg&&!S.done?`<p class="rdchg">The boss is charging a big move! This round a ${esc(FSTYLE.footwork)} or ${esc(FSTYLE.counter)} girl can slip it</p>`:""}</div></div>
    ${end}<div class="rdparty">${party}</div>${log?`<ol class="rdlog">${log}</ol>`:""}</div>
    <div class="mfoot">${S.done?`<button class="btn gold" data-act="rdreset">Back to the boss</button>`:`${S.sel&&S.hp[S.sel]>0?`<button class="btn" data-act="rdgo1" data-v="sim">Simulate</button><button class="btn gold" data-act="rdgo1" data-v="live">Send ${esc((G.F[S.sel]||{}).name||"")} — fight!</button>`:`<button class="btn gold need" disabled>Tap a fighter first</button>`}`}<button class="btn primary" data-act="closeModal">Close</button></div>`;}
if(typeof UPG_MODAL!=="undefined")UPG_MODAL.raid=raidHTML;
if(typeof ACT!=="undefined")Object.assign(ACT,{
  raidopen:()=>{if(!upgOn())return;UI.modal={type:"raid"};render();},
  rdpick:d=>{const cur=(UI.raidPick&&UI.raidPick.length?UI.raidPick:rdParty(G).map(f=>f.id)).slice();const i=cur.indexOf(d.v);if(i>=0){if(cur.length>1)cur.splice(i,1);}else{if(cur.length>=4)cur.shift();cur.push(d.v);}UI.raidPick=cur;render();},
  rdgo:()=>{if(!rdStart(G,UI.raidPick)){toast("No tries left this week");return;}render();},
  rdsel:d=>{if(UI.raid&&!UI.raid.done){UI.raid.sel=d.v;render();}},
  rdgo1:d=>{const S=UI.raid;if(S&&S.sel)rdRound(G,S.sel,d&&d.v==="live");},
  rdreset:()=>{UI.raid=null;render();},
});
/* dev (Man 18 Dec, test links jump straight to what changed): "#raiddev" opens the tag-team boss window on the current save with this week's tries refilled */
(function(){if(typeof location==="undefined"||!/raiddev/.test(location.hash||""))return;setTimeout(()=>{try{if(!G||!G.F||!upgOn())return;const R=rdS(G);R.tries=0;UI.raid=null;UI.modal={type:"raid"};render();}catch(e){}},2500);})();
