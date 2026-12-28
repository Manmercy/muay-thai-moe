/* ================= v1.91.571 (Man, 28 Dec 2026): "I want the opening to be 10/10 — it was cut so short it lost the game's atmosphere" =================
   Only the first scene of a new camp uses this (UI.scene.op). Three jobs:
   1. the look and sound of the evening: a slow camera move over each picture, drops on the bus window, the letter on paper, rain / crickets / the fair's crowd under it, the music only once Kati turns round
   2. from the last line the evening walks straight to the temple fair: the show bout is accepted and the bell rings, no menu page in between
   3. "ข้ามฉาก" goes to that same ring in one tap (it used to stop at the name box and the choice, then drop the player on the camp page — most of those players left there) */
const OP={amb:null,key:null,T:[]};
/* the first night of a camp keeps its own mood: no Santa hat on Kru Daeng, no lights on the camp — the festival look starts in week 2 */
function opNight(){return !!(typeof G!=="undefined"&&G&&G.player&&G.gt&&G.week===1&&(G.season||1)===1);}
const opOn=()=>!!(typeof UI!=="undefined"&&UI.scene&&UI.scene.op);
function opStart(done){["bg_fair_fest.webp","bg_camp_night.webp","bg_fair.webp"].forEach(f=>{try{warm(ASSET+f);}catch(e){}});
  try{AU.stopMusic();}catch(e){}
  vidWarm("kati_meet");playScene(EVENTS[0].steps,()=>opGo(done,0),{bg:"bus",look:"train"});if(UI.scene){UI.scene.op=1;UI.scene.opDone=done;}opTick();}
/* 2 — to the ring */
function opGo(done,skip){opQuiet();save();
  try{G.flags=G.flags||{};if(!G.flags.stPro){G.flags.stPro=1;window.MTM_STATS&&MTM_STATS.track("prologue_done",{skip:skip?1:0,s:OP.t0?Math.round((Date.now()-OP.t0)/1000):null});}}catch(e){}
  const o=(G.offers||[]).find(x=>x.first);let ok=false;
  try{if(o&&G.week===1&&(G.season||1)===1&&typeof acceptOffer==="function"){if(typeof gtW1Auto==="function")gtW1Auto();ok=!!acceptOffer(G,o.id).ok;}}catch(e){console.warn("opening",e);}
  if(!ok){done();return;}
  UI.tab="home";const q=SETTINGS.quick;SETTINGS.quick=true;try{endWeek();}finally{SETTINGS.quick=q;} /* the week's training is counted as usual, its summary page is not shown this once */
  const U=UI.fight;if(U&&U.stage==="pre"&&U.b){if(skip)U.b.waiDone=true;beginFight(false);}else if(!U){done();}}
/* 3 — skip */
{const _s=ACT.vskip;ACT.vskip=function(){const S=UI.scene;if(!opOn())return _s.apply(this,arguments);const d=S.opDone;try{window.MTM_STATS&&MTM_STATS.track("scene_skip",{id:"prologue",at:S.i+"/"+S.steps.length});}catch(e){}S.skp=1;const n=document.getElementById("vname");if(n&&n.value.trim())G.player.name=n.value.trim();document.querySelectorAll(".svid,.opcard").forEach(e=>{const v=e.querySelector("video");if(v)try{v.pause();}catch(x){}e.remove();});UI.scene=null;opGo(d,1);};}
/* the chapter card between the fair and the ring */
function opCard(k,next){if(typeof document==="undefined"||navigator.webdriver&&!window.__opCard)return false;const el=document.createElement("div");el.className="opcard";el.innerHTML=`<div><small>${"Chapter 1"}</small><b>${"First Steps to Province Champion"}</b><i></i></div>`;document.body.appendChild(el);let go=false;
  try{AU.sfx("champ");}catch(e){}const end=()=>{if(go)return;go=true;clearTimeout(t);el.classList.add("out");setTimeout(()=>el.remove(),420);next();};const t=setTimeout(end,JUICE_RM()?1500:2600);el.addEventListener("pointerdown",e=>{e.preventDefault();e.stopPropagation();end();});return true;}
/* 1 — sound under the picture: loops made from the engine's own noise, so nothing to download */
function opNoise(f,type,q,g){const c=AU.ctx,s=c.createBufferSource();s.buffer=AU.noise;s.loop=true;const b=c.createBiquadFilter(),v=c.createGain();b.type=type;b.frequency.value=f;b.Q.value=q;v.gain.value=0;v.gain.setTargetAtTime(g,c.currentTime,.6);s.connect(b);b.connect(v);v.connect(AU.sfxBus);s.start(0,Math.random());return {s,v};}
function opQuiet(){OP.T.forEach(clearInterval);OP.T=[];OP.key=null;(OP.amb||[]).forEach(n=>{try{n.v.gain.setTargetAtTime(0,AU.ctx.currentTime,.25);n.s.stop(AU.ctx.currentTime+1.4);}catch(e){}});OP.amb=null;document.body.classList.remove("opn","opn-letter");}
const opEvery=(ms,fn)=>OP.T.push(setInterval(()=>{if(opOn()&&!document.hidden)try{fn();}catch(e){}},ms));
function opSound(bg){(OP.amb||[]).forEach(n=>{try{n.v.gain.setTargetAtTime(0,AU.ctx.currentTime,.4);n.s.stop(AU.ctx.currentTime+2);}catch(e){}});OP.amb=null;OP.T.forEach(clearInterval);OP.T=[];
  if(!SETTINGS.sfx||AU.muted||!AU.init())return;const c=AU.ctx,drip=()=>AU.tone(c.currentTime+.01,{f:1500+Math.random()*900,to:700,dur:.05,peak:.05}),
   cric=()=>{for(let i=0;i<4;i++)AU.tone(c.currentTime+.01+i*.055,{f:4300+Math.random()*120,dur:.03,peak:.035});};
  if(bg==="bus"||bg==="letter"){OP.amb=[opNoise(2600,"bandpass",.4,bg==="bus"?.05:.028),opNoise(95,"lowpass",.8,bg==="bus"?.3:.14)];opEvery(640,()=>{if(Math.random()<.6)drip();});}
  else if(bg==="gymdusk"){OP.amb=[opNoise(5200,"bandpass",2,.008)];opEvery(1500,cric);}
  else if(bg==="camp_night"){OP.amb=[opNoise(5200,"bandpass",2,.012),opNoise(620,"bandpass",1.4,.05)];opEvery(1150,cric);}
  else if(bg==="fair"){OP.amb=[opNoise(900,"bandpass",.6,.16),opNoise(240,"lowpass",.7,.1)];}}
function opTick(){try{if(!opOn()){if(OP.key)opQuiet();return;}const S=UI.scene;if(!OP.t0||OP.S!==S){OP.S=S;OP.t0=Date.now();OP.mus=0;}
  document.body.classList.add("opn");document.body.classList.toggle("opn-letter",S.bg==="letter");
  if(S.bg!==OP.key){OP.key=S.bg;opSound(S.bg);
   if(S.bg==="gymdusk")[500,1300,2100,2450].forEach(ms=>setTimeout(()=>{if(opOn()&&UI.scene.bg==="gymdusk"&&!OP.mus)try{AU.sfx("rgpunch");}catch(e){}},ms)); /* the bag, heard before she is seen */
   if(S.bg==="camp_night"){try{AU.stopMusic();}catch(e){}}}
  if(!OP.mus&&S.cur&&S.cur.n==="kati"){OP.mus=1;try{AU.startMusic("date");}catch(e){}}}catch(e){console.warn("opening",e);}}
{const _r=render;render=function(){const r=_r.apply(this,arguments);opTick();return r;};}
