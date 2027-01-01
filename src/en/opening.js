/* ================= v1.91.573 (Man, 28 Dec 2026): "I want the opening to be 10/10 — it was cut so short it lost the game's atmosphere" =================
   Only the first scene of a new camp uses this (UI.scene.op):
   1. the look and sound of the evening: a slow camera move over each picture, drops on the bus window, the letter on paper, rain and crickets under it, the music only once Kati turns round
   2. "ข้ามฉาก" leaves the whole scene in one tap (it used to stop at the name box and again at the choice)
   After it comes the camp page, where Kru Daeng walks the player through the week: train → take the fight → end the week and go up (gtour.js). */
const OP={amb:null,key:null,T:[]};
/* this one scene keeps its own mood: no Santa hat on Kru Daeng, no lights on the camp. From the camp page on he is dressed for the festival as usual */
function opNight(){return !!(typeof UI!=="undefined"&&UI.scene&&UI.scene.op);}
const opOn=()=>!!(typeof UI!=="undefined"&&UI.scene&&UI.scene.op);
/* v1.91.629 (Man, 1 Jan 2027: "better not skippable, not shortened either — I want them to watch it"; Benz 4): the first camp on a device has no skip in the opening
   or in Kru Daeng's first lessons. Whoever has been through it once (this device, or any camp saved on it) gets the buttons back.
   G.opf = this is that first camp · G.opw = its opening has not been watched to the end yet: closing the game half way and pressing Continue comes back to it */
function opSeen(){try{if(localStorage.getItem("mtm_op1")==="1")return true;}catch(e){return true;}try{for(let i=1;i<=SLOTS;i++){const s=loadSlot(i);if(s&&!s.opw&&!s.opf)return true;}}catch(e){}return false;}
const opMust=()=>opOn()&&!!(G&&G.opf);
function opStart(done,from){try{warm(ASSET+"bg_camp_night.webp");}catch(e){}
  try{AU.stopMusic();}catch(e){}
  const end=()=>{opQuiet();delete G.opw;try{localStorage.setItem("mtm_op1","1");}catch(e){}try{G.flags=G.flags||{};if(!G.flags.stPro){G.flags.stPro=1;window.MTM_STATS&&MTM_STATS.track("prologue_done",{skip:OP.skip?1:0,s:OP.t0?Math.round((Date.now()-OP.t0)/1000):null});}}catch(e){}done();};OP.skip=0;
  vidWarm("kati_meet");/* half way already (her name question answered = the first save): carry on from there */const P=EVENTS[0].steps,at=from?P.findIndex(x=>x.ask==="name")+1:0;playScene(P.slice(at),end,{bg:at?"gymdusk":"bus",look:"train"});if(UI.scene){UI.scene.op=1;UI.scene.quiet=1;}opTick();}
const opHome=()=>{save();UI.tab="home";UI.spot=G.gt?null:0;AU.startMusic("hub");render();};
/* Continue / Load on a camp whose opening was left half way */
function opResume(){if(typeof G==="undefined"||!G||!G.opw||G.casual||G.week>1||(G.season||1)>1)return false;G.newsSeen=PATCH.id;opStart(opHome,1);render();return true;}
{const _s=ACT.vskip;ACT.vskip=function(){const S=UI.scene;if(!opOn())return _s.apply(this,arguments);if(opMust())return;try{window.MTM_STATS&&MTM_STATS.track("scene_skip",{id:"prologue",at:S.i+"/"+S.steps.length});}catch(e){}
  const n=document.getElementById("vname");if(n&&n.value.trim())G.player.name=n.value.trim();document.querySelectorAll(".opcard").forEach(e=>e.remove());OP.skip=1;UI.scene=null;save();S.done();};}
/* the chapter card that closes the evening */
function opCard(k,next){if(typeof document==="undefined"||navigator.webdriver&&!window.__opCard)return false;const el=document.createElement("div");el.className="opcard";el.innerHTML=`<div><small>${"Chapter 1"}</small><b>${"First Steps to Province Champion"}</b><i></i></div>`;document.body.appendChild(el);let go=false;
  try{AU.sfx("champ");}catch(e){}const end=()=>{if(go)return;go=true;clearTimeout(t);el.classList.add("out");setTimeout(()=>el.remove(),420);next();};const t=setTimeout(end,JUICE_RM()?1500:2600);el.addEventListener("pointerdown",e=>{e.preventDefault();e.stopPropagation();end();});return true;}
/* sound under the picture: loops made from the engine's own noise, so nothing to download */
function opNoise(f,type,q,g){const c=AU.ctx,s=c.createBufferSource();s.buffer=AU.noise;s.loop=true;const b=c.createBiquadFilter(),v=c.createGain();b.type=type;b.frequency.value=f;b.Q.value=q;v.gain.value=0;v.gain.setTargetAtTime(g,c.currentTime,.6);s.connect(b);b.connect(v);v.connect(AU.sfxBus);s.start(0,Math.random());return {s,v};}
function opQuiet(){OP.T.forEach(clearInterval);OP.T=[];OP.key=null;(OP.amb||[]).forEach(n=>{try{n.v.gain.setTargetAtTime(0,AU.ctx.currentTime,.25);n.s.stop(AU.ctx.currentTime+1.4);}catch(e){}});OP.amb=null;document.body.classList.remove("opn","opn-letter");}
const opEvery=(ms,fn)=>OP.T.push(setInterval(()=>{if(opOn()&&!document.hidden)try{fn();}catch(e){}},ms));
function opSound(bg){(OP.amb||[]).forEach(n=>{try{n.v.gain.setTargetAtTime(0,AU.ctx.currentTime,.4);n.s.stop(AU.ctx.currentTime+2);}catch(e){}});OP.amb=null;OP.T.forEach(clearInterval);OP.T=[];
  if(!SETTINGS.sfx||AU.muted||!AU.init())return;const c=AU.ctx,drip=()=>AU.tone(c.currentTime+.01,{f:1500+Math.random()*900,to:700,dur:.05,peak:.05}),
   cric=()=>{for(let i=0;i<4;i++)AU.tone(c.currentTime+.01+i*.055,{f:4300+Math.random()*120,dur:.03,peak:.035});};
  if(bg==="bus"||bg==="letter"){OP.amb=[opNoise(2600,"bandpass",.4,bg==="bus"?.05:.028),opNoise(95,"lowpass",.8,bg==="bus"?.3:.14)];opEvery(640,()=>{if(Math.random()<.6)drip();});}
  else if(bg==="gymdusk"){OP.amb=[opNoise(5200,"bandpass",2,.008)];opEvery(1500,cric);}
  else if(bg==="camp_night"){OP.amb=[opNoise(5200,"bandpass",2,.012),opNoise(620,"bandpass",1.4,.05)];opEvery(1150,cric);}}
function opTick(){try{if(!opOn()){if(OP.key)opQuiet();return;}const S=UI.scene;if(OP.S!==S){OP.S=S;OP.t0=Date.now();OP.mus=0;}
  document.body.classList.add("opn");document.body.classList.toggle("opn-letter",S.bg==="letter");
  if(S.bg!==OP.key){OP.key=S.bg;opSound(S.bg);
   if(S.bg==="gymdusk")[500,1300,2100,2450].forEach(ms=>setTimeout(()=>{if(opOn()&&UI.scene.bg==="gymdusk"&&!OP.mus)try{AU.sfx("rgpunch");}catch(e){}},ms)); /* the bag, heard before she is seen */
   if(S.bg==="camp_night"){S.quiet=1;try{AU.stopMusic();}catch(e){}}}
  if(!OP.mus&&S.cur&&S.cur.n==="kati"){OP.mus=1;S.quiet=0;try{AU.startMusic("date");}catch(e){}}}catch(e){console.warn("opening",e);}}
{const _r=render;render=function(){const r=_r.apply(this,arguments);opTick();return r;};}
