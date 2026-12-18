/* v1.91.494 hidden upgrade (Man, 16 Dec): the story map as a game "stage select" — each arc a scene with a winding road of round stage
   thumbnails; tap one for its card; a finished story stage can be read again ("อ่านอีกรอบ") but nothing in it can be decided again.
   Replay runs on a throwaway copy of the save: the real save is put back when the scene ends and nothing is written while it plays.
   From this version on the game remembers which option the player took in each story scene, and a replay is locked to it;
   scenes picked before that can be browsed either way (the copy is thrown away), with a note. */
const SM_W=104; /* px between stages along the road */
/* ---- remember the options picked in story scenes (for replays) ---- */
if(typeof playScene==="function"){const o=playScene;window.playScene=playScene=function(steps,done,opts){const r=o.apply(this,arguments);try{if(UI.scene){UI.scene.evId=(opts&&opts.evId)||null;UI.scene.chN=0;}}catch(e){}return r;};}
if(typeof sceneChoose==="function"){const o=sceneChoose;window.sceneChoose=sceneChoose=function(k){const S=UI.scene;try{if(S&&S.evId){const n=S.chN||0;
  if(UI.replay){const L=UI.replay.real&&UI.replay.real.chLog&&UI.replay.real.chLog[S.evId];if(L&&L[n]!=null&&L[n]!==k&&S.cur&&S.cur.choice&&S.cur.choice[L[n]]){toast("You can reread, but not decide again");return;}}
  else if(G&&!G.casual){G.chLog=G.chLog||{};(G.chLog[S.evId]=G.chLog[S.evId]||[])[n]=k;}S.chN=n+1;}}catch(e){}return o.apply(this,arguments);};}
/* nothing is saved while a replay plays */
if(typeof save==="function"){const o=save;window.save=save=function(){if(UI.replay)return;
  /* repair test saves where the world-difficulty picker wrote "mid" into the game difficulty */
  try{if(typeof G!=="undefined"&&G&&G.diff==="mid"){G.wdiff=G.wdiff||"mid";G.diff="normal";}}catch(e){}
  return o.apply(this,arguments);};}
function smEv(id){return typeof EVENTS!=="undefined"?EVENTS.find(e=>e.id===id):null;}
function smReplaySteps(ev,Gc){if(!ev)return null;if(ev.startsWith("@gala"))return typeof rgGala==="function"&&Gc.region?rgGala(Gc):null;
  if(ev.startsWith("@cup:"))return typeof rgCup1==="function"&&Gc.region?rgCup1(Gc,ev.slice(5)):null;const e=smEv(ev);return e?e.steps:null;}
function smCanReplay(G,x,d){if(!d||!x.ev)return false;if(x.ev[0]==="@")return !!G.region&&(x.ev==="@gala"?typeof rgGala==="function":typeof rgCup1==="function");return !!smEv(x.ev);}
function smReplay(n,i){const A=STORY_ARCS[n-1],x=A&&A.nodes&&A.nodes[i];if(!x||UI.replay)return;const real=G;let copy;
  try{copy=JSON.parse(JSON.stringify(real));}catch(e){toast("Could not open this scene");return;}
  const steps=smReplaySteps(x.ev,copy);if(!steps||!steps.length){toast("This scene cannot be reread yet");return;}
  const back={type:"arcmap",n,sel:i};UI.modal=null;UI.replay={real,ev:x.ev};G=copy;
  const known=!!(real.chLog&&real.chLog[x.ev]);const e=smEv(x.ev);
  const head={n:"nar",t:known?"— Reading again · your original choices are kept —":"— Reading again · choices in this scene do not affect your game —"};
  const finish=()=>{G=real;UI.replay=null;UI.scene=null;UI.fight=null;UI.modal=back;try{render();}catch(e){}};
  try{playScene([head,...steps],finish,{bg:(typeof EV_BG!=="undefined"&&EV_BG[x.ev])||(e&&e.bg)||x.bg||"camp",look:(e&&e.look)||"casual",evId:x.ev});}catch(er){console.error("replay",er);finish();}}
/* ---- the map ---- */
function smImg(bg){if(!bg)return "";const f=typeof BGIMG!=="undefined"&&BGIMG[bg]?BGIMG[bg]:/\.webp$/.test(bg)?bg:"bg_"+bg+".webp";return (typeof ASSET!=="undefined"?ASSET:"")+f;}
function smArcBg(A){return smImg(A.bg&&A.bg.replace(/^bg_/,""))||smImg(A.bg);}
function smMapHTML(m){const cur=saCurArc(G),n=m.n||cur,A=STORY_ARCS[n-1],pc=v=>Math.round(v*100);
  const tabs=STORY_ARCS.map(B=>{const open=!B.soon&&B.open(G),done=open&&B.done(G),p=open?pc(saArcProg(G,B.n)):0;
    return `<button class="smtab${B.n===n?" on":""}${open?"":" lock"}${done?" done":""}" data-act="arcmap" data-v="${B.n}" style="--arc:${B.col}" aria-pressed="${B.n===n}"><small>ARC ${B.n}</small><b>${open?(done?"✓":p+"%"):"🔒"}</b></button>`;}).join("");
  const tot=pc(saStoryProg(G));
  let body="";
  if(!A||A.soon||!A.open(G)){const prev=STORY_ARCS[n-2];const q=A&&!A.soon?saArcReq(G,n):null;body=`<div class="smlocked"><span class="smlk">🔒</span><b>ARC ${n} · ${esc(A?A.title:"")}</b>${A&&A.soon?`<p>${esc(A.sub)}</p>`:q&&q.soon?`<p>Coming soon · being prepared</p>`:`<p>Unlocks when</p><ul class="smreq">${q.rows.map(r=>`<li class="${r.ok?"ok":""}">${r.ok?"✓":"○"} ${esc(r.t)}</li>`).join("")}</ul>`}${prev&&prev.next&&!A.soon&&saArcDone(G,n-1)?`<p class="smtz">${esc(prev.next)}</p>`:""}</div>`;}
  else{const st=saArcSt(G,n),nx=saArcPinI(st),sel=m.sel!=null?m.sel:(nx>=0?nx:st.length-1);
    /* phones: a vertical road climbing from the bottom; wider screens: left to right */
    const vert=typeof window!=="undefined"&&window.innerWidth<700,W=SM_W,pad=60,len=pad*2+W*(st.length-1),RW=300,H=vert?len:168;
    const pts=st.map((o,i)=>vert?{x:i%2?RW*.72:RW*.28,y:len-pad-i*W}:{x:pad+i*W,y:i%2?112:40});
    const seg=(a,p,i)=>vert?`Q ${(a.x+p.x)/2+(i%2?18:-18)} ${(a.y+p.y)/2} ${p.x} ${p.y}`:`Q ${(a.x+p.x)/2} ${(a.y+p.y)/2+(i%2?-18:18)} ${p.x} ${p.y}`;
    const mk=L=>L.map((p,i)=>i?seg(L[i-1],p,i):`M ${p.x} ${p.y}`).join(" ");
    const path=mk(pts),doneUpTo=Math.max(0,nx<0?st.length-1:nx),pathDone=mk(pts.slice(0,doneUpTo+1)),RWd=vert?RW:len;
    let g=null;const flags=[];st.forEach((o,i)=>{if(o.x.g&&o.x.g!==g){g=o.x.g;flags.push(`<span class="smflag" style="left:${vert?(i%2?RW*.72-110:RW*.28+40):pts[i].x-30}px;top:${vert?pts[i].y-10:2}px">${esc(g)}</span>`);}});
    const nodes=st.map((o,i)=>{const x=o.x,d=o.d,me=i===nx,hide=x.sp&&!d&&!me,p=pts[i];
      return `<button class="smnode${d?" ok":me?" now":" wait"}${hide?" spoil":""}${i===sel?" sel":""}" data-act="smsel" data-v="${i}" style="left:${p.x}px;top:${p.y} px" aria-label="Stage ${i+1} ${hide?"???":esc(x.t)}${d?" cleared":me?" current stage":""}">
        <span class="smth"${x.bg?` style="background-image:url('${smImg(x.bg)}')"`:""}></span>${me?`<i class="smpin" aria-hidden="true">📍</i>`:""}<em>${d?"✓":i+1}</em>${o.f>0&&!d?`<u style="--f:${pc(o.f)}%"></u>`:""}</button>`;}).join("");
    const o=st[sel],x=o.x,d=o.d,me=sel===nx,hide=x.sp&&!d&&!me,pr=x.prog&&!d?x.prog(G):"";
    const kind={s:"📘 Story",f:"🥊 Fight",h:"🏠 Camp"}[x.k]||"";
    const card=`<div class="smcard${d?" ok":me?" now":""}" style="--arc:${A.col}">
      <span class="smcth"${x.bg&&!hide?` style="background-image:url('${smImg(x.bg)}')"`:""}>${hide?"❔":""}</span>
      <div class="smcb"><small>ARC ${n} · stage ${sel+1}/${st.length}${x.g?` · ${esc(x.g)}`:""}</small><b>${hide?"???":esc(x.t)}</b>
        <span class="smst">${kind}${x.opt?" · side stage":""} · ${d?"Done":me?"📍 You are here":hide?"Not revealed yet":"Not yet"}${pr&&!hide?` · ${pr}`:""}</span>
        ${!d&&x.hint&&!hide?`<p>${esc(x.hint)}</p>`:""}${d&&smCanReplay(G,x,d)?`<p class="smnote">You can reread it · choices stay as they were</p>`:""}
        <div class="smcbtn">${d&&smCanReplay(G,x,d)?`<button class="btn gold" data-act="smreplay" data-v="${n}:${sel}">📘 Read again</button>`:""}${me&&x.go?`<button class="btn gold" data-act="arcgo" data-v="${x.go}">Go</button>`:""}</div></div></div>`;
    body=`<div class="smwrap${vert?" vert":""}"><div class="smroad" style="width:${RWd}px;height:${H}px">
        <svg class="smsvg" width="${RWd}" height="${H}" viewBox="0 0 ${RWd} ${H}" aria-hidden="true"><path d="${path}" class="smp"/><path d="${pathDone}" class="smpd"/></svg>${flags.join("")}${nodes}</div></div>${card}
      ${saArcDone(G,n)&&A.next?`<p class="arcteaser smteaser">${esc(A.next)}</p>`:""}`;}
  return `<div class="smmap" style="--arc:${A?A.col:"#888"}${A&&!A.soon?`;--smbg:url('${smArcBg(A)}')`:""}">
    <div class="smhead"><div><small>Whole story ${tot}%</small><h2>${A?`ARC ${n} · ${esc(A.title)}`:"Story map"}</h2>${A&&!A.soon&&A.open(G)?`<p>${esc(A.sub)} · <b>${saArcDone(G,n)?100:pc(saArcProg(G,n))}%</b></p>`:""}</div></div>
    <div class="smtabs">${tabs}</div>${body}
    ${upgOn()?`<p class="meta smcap">Cap in the current Arc: Lv.${saArcCap(G)} · stats ${saStatCap(G)}</p>`:""}</div>`;}
if(typeof UPG_MODAL!=="undefined")UPG_MODAL.arcmap=smMapHTML;
if(typeof ACT!=="undefined")Object.assign(ACT,{
  smsel:d=>{const m=UI.modal;if(!m||m.type!=="arcmap")return;m.sel=+d.v;render();},
  smreplay:d=>{const [n,i]=String(d.v).split(":").map(Number);smReplay(n,i);},
});
/* centre the road on the selected stage whenever the map draws */
function smScroll(){const w=document.querySelector(".smwrap"),s=w&&w.querySelector(".smnode.sel");if(!w||!s)return;if(w.classList.contains("vert")){const y=s.offsetTop-w.clientHeight/2;if(Math.abs(w.scrollTop-y)>4)w.scrollTop=Math.max(0,y);return;}const x=s.offsetLeft-w.clientWidth/2;if(Math.abs(w.scrollLeft-x)>4)w.scrollLeft=Math.max(0,x);}
if(typeof render==="function"){const o=render;window.render=render=function(){const r=o.apply(this,arguments);try{if(UI.modal&&UI.modal.type==="arcmap")requestAnimationFrame(smScroll);}catch(e){}return r;};}
