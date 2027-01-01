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
function smImg(bg){if(!bg)return "";/* the training hall has no picture of its own name: it is whichever hall the camp has now */const f=bg==="gym"&&typeof gymBg==="function"?gymBg():typeof BGIMG!=="undefined"&&BGIMG[bg]?BGIMG[bg]:/\.webp$/.test(bg)?bg:"bg_"+bg+".webp";return (typeof ASSET!=="undefined"?ASSET:"")+f;}
function smArcBg(A){return smImg(A.bg&&A.bg.replace(/^bg_/,""))||smImg(A.bg);}
/* v1.91.557 (Man 26 Dec): an arc that branches (Arc 4): one road in, four regions side by side, one road out.
   Cells are [row, 0–1 across]; phones climb from the bottom, wider screens run left to right. A lane = belts → her own story (extra) → the title. */
/* a stage on another road that can be done right now: belts in an open region, a title once four belts are in, her story once she has asked */
const smFree=(G,x,d)=>!!x.ln&&!d&&saRgOpen(G,x.ln)&&(x.side?typeof epStarted==="function"&&epStarted(G,x.ln):x.ev?saArcBelts(G,x.ln)>=4:true);
const SM_LANE={north:"#e86fa0",isan:"#d23246",central:"#2f62c8",south:"#1f9a7a"};
function smFork(st,vert,nx){const LN=Object.keys(SM_LANE),A=336,GAP=vert?98:118,pad=60,rows=8,XG=vert?20:74,L=pad*2+XG+GAP*(rows-1),off=r=>r*GAP+(r>1?XG:0),cell=o=>{const x=o.x;if(!x.ln)return x.at||[0,.5];
    return [x.side?3:x.ev?4:2,(LN.indexOf(x.ln)+.5)/4];};
  const C=st.map(cell),pts=C.map(([r,f])=>vert?{x:f*A,y:L-pad-off(r)}:{x:pad+off(r),y:f*A+16}),at=(r,f)=>C.findIndex(c=>c[0]===r&&Math.abs(c[1]-f)<.01),E=[],ln=(a,b,on)=>{if(a<0||b<0)return;const p=pts[a],q=pts[b];
    E.push({on,d:vert?`M ${p.x} ${p.y} C ${p.x} ${(p.y+q.y)/2} ${q.x} ${(p.y+q.y)/2} ${q.x} ${q.y}`:`M ${p.x} ${p.y} C ${(p.x+q.x)/2} ${p.y} ${(p.x+q.x)/2} ${q.y} ${q.x} ${q.y}`});};
  const D=i=>i>=0&&st[i].d,g=at(0,.5),c=at(1,.5),b=at(5,.5),f=at(6,.5),w=at(7,.5);
  ln(g,c,D(g));ln(c,at(1,.16),D(at(1,.16)));ln(c,at(1,.84),D(at(1,.84)));
  LN.forEach((r,k)=>{const u=(k+.5)/4,z=at(2,u),s=at(3,u),h=at(4,u);ln(c,z,D(z)||z===nx||(z>=0&&st[z].f>0));ln(z,s,D(z));ln(s,h,D(z));ln(h,b,D(h));});
  ln(b,f,D(b));ln(b,at(5,.84),D(at(5,.84)));ln(f,w,D(f));ln(w,at(7,.84),D(at(7,.84)));
  const flags=LN.map((r,k)=>{const i=at(2,(k+.5)/4),p=pts[i];return p?`<span class="smflag ln" style="--arc:${SM_LANE[r]};left:${p.x-(vert?38:112)}px;top:${p.y+(vert?42:-10)}px">${esc(String(st[i].x.g).replace(/^the /,"").replace(/（.*）/,""))}</span>`:"";});
  let n=0;const tag=st.map(o=>o.x.ln||o.x.opt?(o.x.prog?o.x.prog(G):"VS"):String(++n));
  return {pts,flags,tag,w:vert?A:L,h:vert?L:A+32,base:E.map(e=>e.d).join(" "),gold:E.filter(e=>e.on).map(e=>e.d).join(" ")};}
function smMapHTML(m){const cur=saCurArc(G),n=m.n||cur,A=STORY_ARCS[n-1],pc=v=>Math.round(v*100);
  const tabs=STORY_ARCS.map(B=>{const open=!B.soon&&B.open(G),done=open&&B.done(G),p=open?pc(saArcProg(G,B.n)):0;
    return `<button class="smtab${B.n===n?" on":""}${open?"":" lock"}${done?" done":""}" data-act="arcmap" data-v="${B.n}" style="--arc:${B.col}" aria-pressed="${B.n===n}"><small>ARC ${B.n}</small><b>${open?(done?"✓":p+"%"):"🔒"}</b></button>`;}).join("");
  const tot=pc(saStoryProg(G));
  let body="";
  if(!A||A.soon||!A.open(G)){const prev=STORY_ARCS[n-2];const q=A&&!A.soon?saArcReq(G,n):null;body=`<div class="smlocked"><span class="smlk">🔒</span><b>ARC ${n} · ${esc(A?A.title:"")}</b>${A&&A.soon?`<p>${esc(A.sub)}</p>`:q&&q.soon?(typeof rgSoonCard==="function"?rgSoonCard():`<p>Coming soon · being prepared</p>`):`<p>Unlocks when</p><ul class="smreq">${q.rows.map(r=>`<li class="${r.ok?"ok":""}">${r.ok?"✓":"○"} ${esc(r.t)}</li>`).join("")}</ul>`}${prev&&prev.next&&!A.soon&&saArcDone(G,n-1)?`<p class="smtz">${esc(prev.next)}</p>`:""}</div>`;}
  else{const FK0=!!A.fork,st=saArcSt(G,n),nx=saArcPinI(st),sel=m.sel!=null?m.sel:(nx>=0?nx:FK0?st.map(o=>!o.x.opt).lastIndexOf(true):st.length-1);
    /* phones: a vertical road climbing from the bottom; wider screens: left to right */
    const vert=typeof window!=="undefined"&&window.innerWidth<700,W=SM_W,pad=60,FK=A.fork?smFork(st,vert,nx):null,len=pad*2+W*(st.length-1),RW=FK?FK.w:300,H=FK?FK.h:vert?len:168;
    const pts=FK?FK.pts:st.map((o,i)=>vert?{x:i%2?RW*.72:RW*.28,y:len-pad-i*W}:{x:pad+i*W,y:i%2?112:40});
    const seg=(a,p,i)=>vert?`Q ${(a.x+p.x)/2+(i%2?18:-18)} ${(a.y+p.y)/2} ${p.x} ${p.y}`:`Q ${(a.x+p.x)/2} ${(a.y+p.y)/2+(i%2?-18:18)} ${p.x} ${p.y}`;
    const mk=L=>L.map((p,i)=>i?seg(L[i-1],p,i):`M ${p.x} ${p.y}`).join(" ");
    const path=FK?FK.base:mk(pts),doneUpTo=Math.max(0,nx<0?st.length-1:nx),pathDone=FK?FK.gold:mk(pts.slice(0,doneUpTo+1)),RWd=FK?FK.w:vert?RW:len;
    let g=null;const flags=FK?FK.flags:[];if(!FK)st.forEach((o,i)=>{if(o.x.g&&o.x.g!==g){g=o.x.g;flags.push(`<span class="smflag" style="left:${vert?(i%2?RW*.72-110:RW*.28+40):pts[i].x-30}px;top:${vert?pts[i].y-10:2}px">${esc(g)}</span>`);}});
    const nodes=st.map((o,i)=>{const x=o.x,d=o.d,me=i===nx,hide=x.sp&&!d&&!me,p=pts[i],go=!me&&smFree(G,x,d);
      const lab=`Stage ${i+1} ${hide?"???":esc(x.t)}${d?" cleared":me?" current stage":""}`; /* kept out of the style string: in English the piles of stages came from "184 px" */
      return `<button class="smnode${d?" ok":me?" now":go?" go":" wait"}${x.ln?" ln":""}${hide?" spoil":""}${i===sel?" sel":""}" data-act="smsel" data-v="${i}" style="left:${p.x}px;top:${p.y}px" aria-label="${lab}">
        <span class="smth"${x.bg?` style="background-image:url('${smImg(x.bg)}')"`:""}></span>${me?`<i class="smpin" aria-hidden="true">📍</i>`:""}<em>${d?"✓":FK?FK.tag[i]:i+1}</em>${o.f>0&&!d&&!FK?`<u style="--f:${pc(o.f)}%"></u>`:""}</button>`;}).join("");
    const o=st[sel],x=o.x,d=o.d,me=sel===nx,hide=x.sp&&!d&&!me,pr=x.prog&&!d?x.prog(G):"",free=!me&&smFree(G,x,d);
    const kind={s:"📘 Story",f:"🥊 Fight",h:"🏠 Camp"}[x.k]||"";
    const card=`<div class="smcard${d?" ok":me?" now":""}" style="--arc:${A.col}">
      <span class="smcth"${x.bg&&!hide?` style="background-image:url('${smImg(x.bg)}')"`:""}>${hide?"❔":""}</span>
      <div class="smcb"><small>ARC ${n}${FK?"":` · stage ${sel+1}/${st.length}`}${x.g?` · ${esc(x.g)}`:""}</small><b>${hide?"???":esc(x.t)}</b>
        <span class="smst">${kind}${x.opt?" · side stage":""} · ${d?"Done":me?"📍 You are here":hide?"Not revealed yet":free?"Open now":"Not yet"}${pr&&!hide?` · ${pr}`:""}</span>
        ${!d&&x.hint&&!hide?`<p>${esc(x.hint)}</p>`:""}${!d&&typeof smReq==="function"?smReq(n,sel):""}${d&&smCanReplay(G,x,d)?`<p class="smnote">You can reread it · choices stay as they were</p>`:""}
        <div class="smcbtn">${d&&smCanReplay(G,x,d)?`<button class="btn gold" data-act="smreplay" data-v="${n}:${sel}">📘 Read again</button>`:""}${(me||free)&&x.go&&!smWait(x)?`<button class="btn gold" data-act="arcgo" data-v="${x.go}">Go</button>`:""}</div></div></div>`;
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
