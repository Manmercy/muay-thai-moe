/* ================= Chinese New Year: the drum — five of the helmet gang in a row =================
   Man, 30 Dec: "a run against the helmet gang, played like the tag-team battle, mixed with a random power from three red envelopes, roguelite style".
   Three of the camp against five helmets. One round of real Muay Thai each time, then another girl can take over: health carries over on both sides,
   whoever sits out gets some back, and a girl whose style answers the last one's opens with a "tag" (the marks of raid.js). After every helmet three envelopes: take one.
   It works for whoever is in the camp: Baiyok, Pailin and the regional champions can be sent too. Nothing goes into anybody's record. */
TIER.evgang={name:"Helmet Gang stop",win:0,lose:0,rep:0,off:1};TIER_BG.evgang="bg_fair_fest.webp";
/* k = the rung of evGang (quest.js), h = extra health, up = stats on top of the team's */
const GG_FOE=[
 {k:2,n:"Black Jacket",img:"npc_gang2.webp",h:-20,up:-0.5,say:"The toll is one punch each!"},
 {k:4,n:"Red-and-Black Cap Lieutenant",img:"npc_gang3.webp",h:0,up:0.7,say:"Three came, three get carried home!"},
 {k:6,n:"Silver Helmet Chief",img:"npc_gang_silver.webp",h:10,up:1.6,say:"This street is mine"},
 {k:7,n:"Gold-Black Helmet Right Hand",img:"npc_gang_goldblack.webp",h:20,up:2.5,say:"The drum's right behind me. Try and get past"},
 {k:8,n:"Boss Gold Cap",img:"npc_gang_boss.webp",h:40,up:3.5,say:"It's one drum! Why are you taking this so seriously?!"}];
/* the envelopes: r 0 red, 1 gold, 2 dragon; ic = a cell of cny_items */
const W4X=(p,k,n,e)=>({dmg:{punch:p||0,kick:k||0,knee:n||0,elbow:e||0}});
const GG_B={
 punch:{r:0,n:"Firecracker Fists",d:"Punches 15% stronger",ic:[1,2],fx:W4X(.15)},
 kick:{r:0,n:"Street Sweeper",d:"Kicks 15% stronger",ic:[1,2],fx:W4X(0,.15)},
 inside:{r:0,n:"Close Around the Table",d:"Knees and elbows 20% stronger",ic:[1,2],fx:W4X(0,0,.2,.2)},
 orange:{r:0,n:"Four Oranges",d:"Everyone recovers 25% health",ic:[0,2],now:S=>S.team.forEach(id=>{if(S.hp[id]>0)S.hp[id]=Math.min(1,S.hp[id]+.25);})},
 feet:{r:0,n:"Lion's Feet",d:"Dodges more",ic:[1,3],fx:{evade:.04}},
 tea:{r:1,n:"A Big Pot of Hot Tea",d:"Resting fighters recover twice as much",ic:[2,3],one:1},
 open:{r:1,n:"Firecrackers First",d:"Every next opponent starts 15% down",ic:[1,2],one:1},
 tag:{r:1,n:"The Lion's Baton",d:"Tags hit twice as hard",ic:[3,3],one:1},
 luck:{r:1,n:"Lucky Charm",d:"All strikes 10% stronger",ic:[3,2],fx:W4X(.1,.1,.1,.1)},
 mask:{r:1,n:"Laughing Mask",d:"Take 15% less damage from everything",ic:[2,3],one:1},
 rise:{r:2,n:"Wake the Dragon",d:"A fallen fighter gets up with half her health",ic:[3,2],need:S=>S.team.some(id=>!(S.hp[id]>0)),now:S=>{const s=S.team.find(id=>!(S.hp[id]>0));if(s)S.hp[s]=.5;}},
 dragon:{r:2,n:"Dragon with the Pearl",d:"All strikes 20% stronger",ic:[3,3],fx:W4X(.2,.2,.2,.2)},
 fire:{r:2,n:"Dragon's Breath",d:"Hits the next opponent for 35% at once",ic:[3,3],now:S=>{S.burn=.35;}}};
let GG_HARD=1;
const ggL=()=>fevOf(G,"cny"),ggS=()=>{const L=ggL();return L&&L.gg||null;};
const ggCan=G=>roster(G).filter(f=>f&&f.canon&&!(f.injury>0)&&!(typeof isAway==="function"&&isAway(G,f.id)));
const ggPic=id=>{const k=typeof festArt==="function"&&festArt(id,"cny");return ASSET+(k?k+".webp":id==="prod_B"?"npc_baiyok_white_happy.webp":`${id}_fight_happy.webp`);};
const ggIc=(q,w)=>`<i class="ggi" style="--w:${w}px;background:url(${ASSET}cny_items.webp) ${q[0]/3*100}% ${q[1]/3*100}%/400% 400%"></i>`;
const ggFx=(S,id)=>{const o={dmg:{},evade:0,prep:0};const add=f=>{if(!f)return;for(const w in f.dmg||{})o.dmg[w]=(o.dmg[w]||0)+f.dmg[w];o.evade+=f.evade||0;o.prep+=f.prep||0;for(const k of ["ctr","ctrDmg","mor"])if(f[k])o[k]=(o[k]||0)+f[k];if(f.hit)o.hit=Object.assign(o.hit||{},f.hit);};S.bo.forEach(k=>add(GG_B[k].fx));const R=ggTag(S,id);if(R)add(R.fx);return o;};
const ggTag=(S,id)=>S.last&&S.last!==id&&G.F[id]?rdReact(S.mark,fightStyle(G.F[id])):null;
let GG_CB=null;
function ggOpen(cb){GG_CB=cb;/* the page was closed in the middle of a bout: that bout starts over */const S=ggS();if(S&&!UI.fight)S.busy=0;UI.modal={type:"fevgang"};render();}
function ggStart(team){const L=ggL();L.gg={team,hp:Object.fromEntries(team.map(id=>[id,1])),k:0,fhp:1,mark:null,last:null,bo:[],pick:null,done:null,n:0,seed:Math.floor(Math.random()*1e9)};evTrack("fest_game",{k:"cny",a:"gang",g:"gang",team:team.join()});ggNext(L.gg);save();render();}
function ggNext(S){S.fhp=1;if(S.bo.includes("open"))S.fhp-=.15;if(S.burn){S.fhp-=S.burn;S.burn=0;}S.fhp=Math.max(.12,S.fhp);}
function ggBout(id,live){const L=ggL(),S=ggS();if(!S||S.done||S.pick||S.busy||!(S.hp[id]>0))return;const f=G.F[id];if(!f)return;const D=GG_FOE[S.k];
 ladClean(G);const avg=S.team.reduce((n,x)=>n+ovr(G.F[x].a),0)/S.team.length,ref={a:{},lvl:f.lvl||1};for(const [x] of ATTRS)ref.a[x]=avg;
 const gid=evGang(G,D.k,ref),o=G.F[gid];delete G.F[gid];o.id="q_lad_gang";G.F[o.id]=o;/* as strong as the team itself plus the rung */const sh=avg+D.up*Math.max(1,Math.pow(avg/15,2.4))-ovr(o.a);for(const [x] of ATTRS)o.a[x]=clamp(o.a[x]+sh,3,36);o.hpX=D.h;
 const R=ggTag(S,id);if(R){const b=.16*(S.bo.includes("tag")?2:1);S.fhp=Math.max(.05,S.fhp-b);S.tg=(S.tg||0)+1;S.note=`⚡ ${R.n}`;}else S.note="";
 f.__ladHp=S.hp[id];o.__ladHp=S.fhp;f.__ladFx=ggFx(S,id);/* a street fight: everything lands harder on both sides, so a helmet lasts two or three rounds */for(const w of ["punch","kick","knee","elbow"])f.__ladFx.dmg[w]=(f.__ladFx.dmg[w]||0)+GG_HARD;f.__ladSta=S.last===id?10:0;{const m=GG_HARD-(S.bo.includes("mask")?.2:0);o.__ladFx={dmg:{punch:m,kick:m,knee:m,elbow:m}};}
 const of=f.outfit,ft=f.fatigue,has=typeof festArt==="function"&&festArt(id,"cny");L.of=[[id,of||null]];if(has)f.outfit="cny";S.busy=1;S.last=id;const M=RD_MARK[fightStyle(f)];S.mark=M?M.k:null;S.n++;
 const after=F=>{S.busy=0;f.outfit=of;f.fatigue=ft;delete L.of;LAD_BG=null;const mine=F?clamp(F.A.hp/(F.A.hp0||100),0,1):S.hp[id],foe=F?clamp(F.B.hp/(F.B.hp0||100),0,1):S.fhp,ko=ladKO(F)&&ladWin(F);
  S.hp[id]=ko==="B"||F&&F.A.hp<=0?0:mine;S.fhp=ko==="A"||F&&F.B.hp<=0?0:foe;const rest=S.bo.includes("tea")?.2:.1;for(const x of S.team)if(x!==id&&S.hp[x]>0)S.hp[x]=Math.min(1,S.hp[x]+rest);
  if(S.fhp<=0){S.k++;S.kills=S.k;if(S.k>=GG_FOE.length)ggEnd("win");else{S.pick=ggDeal(S);AU.sfx&&AU.sfx("gift");}}else if(!S.team.some(x=>S.hp[x]>0))ggEnd("lose");
  ladClean(G);save();UI.modal={type:"fevgang"};render();};
 if(live)UI.modal=null;LAD_BG="bg_fair_fest.webp";
 try{ladBout(id,o.id,1,!!live,"evgang",after);}catch(e){console.error("fest gang",e);S.busy=0;f.outfit=of;delete L.of;LAD_BG=null;ladClean(G);render();}}
function ggDeal(S){const r=mulberry32(S.seed+S.k*977+S.n*31),keys=Object.keys(GG_B).filter(k=>!(GG_B[k].one&&S.bo.includes(k))&&!(GG_B[k].need&&!GG_B[k].need(S))),out=[];
 while(out.length<3){const x=r(),t=S.k>=3?[.45,.85]:[.62,.93],q=x<t[0]?0:x<t[1]?1:2,P=keys.filter(k=>GG_B[k].r===q&&!out.includes(k)),Z=P.length?P:keys.filter(k=>!out.includes(k));out.push(Z[Math.floor(r()*Z.length)]);}
 /* somebody is down: the envelope that wakes her is always one of the three */if(GG_B.rise.need(S)&&!out.includes("rise"))out[Math.floor(r()*3)]="rise";return out;}
function ggEnd(w){const S=ggS();S.done=w;evTrack("fest_game_end",{k:"cny",a:"gang",g:"gang",kills:S.k,star:ggStar(S),rounds:S.n,tags:S.tg||0,powers:S.bo.join(),win:w==="win"?1:0});try{AU.sfx&&AU.sfx(w==="win"?"win":"lose");}catch(e){}}
const ggStar=S=>S.k>=5?3:S.k>=3?2:S.k>=1?1:0;
/* ---------- the window: one decision on it at a time ---------- */
UPG_MODAL.fevgang=()=>{const S=ggS();
 if(!S||S.over){const C=ggCan(G),P=(UI.ggPick||[]).filter(id=>C.some(f=>f.id===id)),sel=P.length?P:C.slice().sort((a,b)=>ovr(b.a)-ovr(a.a)).slice(0,3).map(f=>f.id);UI.ggPick=sel;
  return `<h2>Who gets the drum back?</h2><p class="center meta">Pick 3 to take turns. Beat 5 helmets</p><div class="fvp ggp ${C.length>6?" q":""}">${C.map(f=>`<button class="${sel.includes(f.id)?"on":""}" data-act="ggpick" data-v="${f.id}" aria-pressed="${sel.includes(f.id)}"><i style="background-image:url(${ggPic(f.id)})"></i><b>${esc(f.name)}</b><small>${esc(FSTYLE[fightStyle(f)]||"")}</small></button>`).join("")}</div><div class="mfoot"><button class="btn" data-act="fevback" data-v="cny">Later</button><button class="btn primary" data-act="gggo" ${sel.length?"":"disabled"}>Go! ▸</button></div>`;}
 const D=GG_FOE[Math.min(S.k,4)],pips=`<div class="ggk">${GG_FOE.map((_,i)=>`<i class="${i<S.k?"d":i===S.k&&!S.done?"n":""}"></i>`).join("")}</div>`,bag=S.bo.length?`<div class="ggb">${S.bo.map(k=>`<button data-act="ggtell" data-v="${k}" aria-label="${GG_B[k].n}">${ggIc([GG_B[k].r,1],30)}</button>`).join("")}</div>`:"";
 if(S.done)return `<div class="fvg"><h2>${S.done==="win"?"The drum is back!":`Cleared ${S.k} stops`}</h2>${pips}${RMK.stars(ggStar(S))}<p>${S.done==="win"?`Uses ${S.n} rounds · Tags ${S.tg||0} times`:"Rest, then come back. The envelopes change every run"}</p></div><div class="mfoot"><button class="btn primary" data-act="ggend">Continue ▸</button></div>`;
 if(S.pick)return `<h2>Open an envelope!</h2>${pips}<p class="center meta">Pick 1. It lasts the whole run</p><div class="gge">${S.pick.map((k,i)=>{const B=GG_B[k];return `<button class="r${B.r}" style="--i:${i}" data-act="ggtake" data-v="${k}"><span>${ggIc([B.r,1],92)}</span><b>${B.n}</b><small>${B.d}</small></button>`;}).join("")}</div>${bag}`;
 return `${pips}<div class="ggf"><img src="${ASSET}${D.img}" alt=""><div><small>Stop ${S.k+1}/5</small><h2>${D.n}</h2><p>“${D.say}”</p><div class="gghp f"><u style="width:${Math.round(S.fhp*100)}%"></u></div></div></div>${bag}
  <p class="center"><b>Tap who goes in</b></p><div class="ggt">${S.team.map(id=>{const h=S.hp[id]||0,R=h>0&&ggTag(S,id);return `<button class="${R?"tag":""}" data-act="ggfight" data-v="${id}" ${h>0?"":"disabled"}><img src="${ggPic(id)}" alt=""><b>${NM(id)}</b><div class="gghp"><u style="width:${Math.round(h*100)}%"></u></div><small>${h<=0?"Spent":R?`⚡ ${R.n}`:S.last===id?"Just came off":esc(FSTYLE[fightStyle(G.F[id])]||"")}</small></button>`;}).join("")}</div>
  <div class="mfoot"><button class="btn" data-act="ggquick" aria-pressed="${!!UI.ggSim}">${UI.ggSim?"Instant result":"Watching bouts"}</button><button class="btn" data-act="ggstop">Stop here</button></div>`;};
Object.assign(ACT,{
 ggpick:d=>{const a=(UI.ggPick||[]).slice(),i=a.indexOf(d.v);if(i>=0)a.splice(i,1);else{if(a.length>=3)a.shift();a.push(d.v);}UI.ggPick=a;AU.sfx&&AU.sfx("ui");if(!a.length)UI.ggPick=[d.v];render();},
 gggo:()=>{const P=(UI.ggPick||[]).slice(0,3);if(!P.length)return;const L=ggL();if(!L.seen.g0){FXG.story("cny","g0",()=>ggStart(P));return;}ggStart(P);},
 ggfight:d=>ggBout(d.v,!UI.ggSim),ggquick:()=>{UI.ggSim=!UI.ggSim;render();},
 ggtell:d=>{const B=GG_B[d.v];if(B)toast(`${B.n}: ${B.d}`);},
 ggtake:d=>{const S=ggS();if(!S||!S.pick||!S.pick.includes(d.v))return;const B=GG_B[d.v];evTrack("fest_envelope_pick",{id:d.v,r:B.r,at:S.k,of:S.pick.join()});S.pick=null;if(B.now)B.now(S);S.bo.push(d.v);ggNext(S);AU.sfx&&AU.sfx("level");save();render();},
 ggstop:()=>{const S=ggS();if(!S)return;ggEnd("lose");save();render();},
 ggend:()=>{const L=ggL(),S=ggS(),cb=GG_CB||(r=>{if(r)FXG.gain("cny","gang",r);else fevHub("cny");});if(!S)return;GG_CB=null;const r={star:ggStar(S),sc:S.k,nr:1};S.over=1;delete L.gg;save();if(S.done==="win"&&!L.seen.g1){FXG.story("cny","g1",()=>cb(r));return;}cb(r);}});
(()=>{const s=document.createElement("style");s.textContent=`
.ggp>button>i{display:block;aspect-ratio:1/1.12;background:#584a86 50% 3%/165% auto no-repeat}.ggp.q{grid-template-columns:repeat(4,1fr);gap:10px 8px}.ggp.q b{font-size:14px}.ggp.q small{font-size:12px}
.ggi{display:block;width:var(--w);height:var(--w);margin:0 auto}.ggk{display:flex;gap:8px;justify-content:center;margin:4px 0 10px}.ggk i{width:26px;height:12px;background:#3a2f55;box-shadow:0 0 0 2px #0c0818}.ggk i.d{background:#ffd34d}.ggk i.n{background:#ff5a4a;animation:ggn .6s steps(2) infinite}@keyframes ggn{50%{filter:brightness(1.6)}}
.ggb{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin:8px 0 0}.ggb button{padding:4px;background:none;border:0;cursor:pointer}
.ggf{display:grid;grid-template-columns:minmax(96px,34%) 1fr;gap:14px;align-items:end;padding:10px 14px 0 6px;background:#5a1418;box-shadow:0 0 0 2px #0c0818,0 0 0 4px #ffb02a}.ggf img{width:100%;height:clamp(120px,20dvh,180px);object-fit:cover;object-position:50% 4%}.ggf>div{padding-bottom:14px}.ggf h2{margin:0;font-size:20px;text-align:left}.ggf p{margin:4px 0 10px}.ggf small{color:#ffd9a0}
.gghp{height:12px;background:#1a1230;box-shadow:0 0 0 2px #0c0818}.gghp u{display:block;height:100%;background:#6ad86a;transition:width .5s steps(10);text-decoration:none}.gghp.f u{background:#ff5a4a}
.ggt{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:6px 0 4px}.ggt button{display:grid;gap:5px;padding:0 0 10px;font:inherit;color:#fff;border:0;cursor:pointer;background:#33284f;box-shadow:0 0 0 2px #0c0818,0 0 0 4px #6b5a9a,0 8px 0 2px #0c0818;touch-action:manipulation}.ggt button:active:not(:disabled){translate:0 5px}.ggt button.tag{background:#7a4a12;box-shadow:0 0 0 2px #0c0818,0 0 0 4px #ffd34d,0 8px 0 2px #0c0818;animation:ggn .7s steps(2) infinite}.ggt button:disabled{filter:grayscale(1) brightness(.6)}.ggt img,.ggp img{width:100%;height:clamp(104px,17dvh,150px);object-fit:cover;object-position:50% 4%;background:#5b4a86}.ggt .gghp{margin:0 8px}.ggt small{font-size:13px;line-height:1.2;padding:0 3px}
.ggp button.on{background:#7a1f1f;box-shadow:0 0 0 2px #0c0818,0 0 0 4px #ff5a4a,0 7px 0 2px #0c0818}.ggp button:not(.on){filter:brightness(.72)}
.gge{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:12px 0}.gge button{display:grid;gap:5px;align-content:start;min-height:196px;padding:12px 6px 14px;font:inherit;color:#fff;border:0;cursor:pointer;background:#6a1420;box-shadow:0 0 0 2px #0c0818,0 0 0 4px #c8483a,0 8px 0 2px #0c0818;animation:ggin .5s steps(9) both;animation-delay:calc(var(--i)*.16s)}.gge button:active{translate:0 5px}.gge .r1{background:#6a4210;box-shadow:0 0 0 2px #0c0818,0 0 0 4px #ffd34d,0 8px 0 2px #0c0818}.gge .r2{background:#4a1a6a;box-shadow:0 0 0 2px #0c0818,0 0 0 4px #ff9ac0,0 8px 0 2px #0c0818}.gge b{font-size:16px;line-height:1.25}.gge small{font-size:13px;line-height:1.3;color:#ffe9d0}.gge span{animation:ggsh .5s steps(6) both;animation-delay:calc(var(--i)*.16s + .3s)}@keyframes ggin{0%{transform:translateY(60px) scale(.5);opacity:0}70%{transform:translateY(-8px) scale(1.05);opacity:1}100%{transform:none}}@keyframes ggsh{20%{transform:rotate(-12deg)}40%{transform:rotate(12deg)}60%{transform:rotate(-8deg)}80%{transform:rotate(8deg) scale(1.2)}}
@media (max-height:520px){.ggt img,.ggp img{height:84px}.ggf img{height:96px}.gge button{min-height:150px}}@media (prefers-reduced-motion:reduce){.ggk i,.ggt button,.gge button,.gge span{animation:none!important}}`;document.head.appendChild(s);})();

/* ---------- Hong's show bout: one envelope first, and she comes back stronger every time she loses ---------- */
UPG_MODAL.fevenv=m=>`<h2>A red envelope before the bout</h2><p class="center meta">Pick 1 power for this bout</p><div class="gge">${m.o.map((k,i)=>{const B=GG_B[k];return `<button class="r${B.r}" style="--i:${i}" data-act="hgenv" data-v="${k}"><span>${ggIc([B.r,1],92)}</span><b>${B.n}</b><small>${B.d}</small></button>`;}).join("")}</div>`;
const hgDeal=()=>{const K=Object.keys(GG_B).filter(k=>GG_B[k].fx),o=[];while(o.length<3){const k=K[Math.floor(Math.random()*K.length)];if(!o.includes(k)&&(GG_B[k].r<2||Math.random()<.4))o.push(k);}return o;};
Object.assign(ACT,{fevhong:d=>{UI.modal={type:"fevenv",id:d.v,o:hgDeal()};AU.sfx&&AU.sfx("gift");render();},hgenv:d=>{const m=UI.modal;if(!m||m.type!=="fevenv")return;const f=G.F[m.id];if(!f)return;AU.sfx&&AU.sfx("level");cnHong(m.id,GG_B[d.v].fx);}});
