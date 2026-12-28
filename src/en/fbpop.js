/* v1.91.567 (Man 28 Dec: "a popup that takes feedback, so people can send it from inside the game"). Same post box as the one in Settings (ONL.send → our private Discord room);
   here it takes two taps: a face, what it is about, and words only if she feels like it. Asks by itself once per patch and device, a few weeks into the new version, on a quiet camp page.
   Any time else: "ส่งความเห็น" in the camp menu. */
const FB_MOOD=[["heart","Love it"],["s_smile","Good"],["sweat","So-so"],["dizzy","Stuck"]],FB_TAG=["Fights","Training","Story","People","Screens","Bugs"];
const FB_AFTER=3,fbSeen=v=>{try{if(v)localStorage.setItem("mtm_fbpop",v);return localStorage.getItem("mtm_fbpop")||"";}catch(e){return v||"x";}};
const fbNew=()=>({m:-1,t:[],x:"",st:""});
function fbPopHTML(){const f=UI.fbp=UI.fbp||fbNew();
  if(f.st==="ok")return `<div class="wnew wn2 fbp"><div class="wn2h"><img src="${faceSrc("rin","happy")}" alt=""><div><span>${"Sent"}</span><h2>Thank you!</h2></div></div><p class="wn2l">Rin wrote it down. The team reads every message</p></div><div class="mfoot"><button class="btn primary" data-act="fbpclose">Keep playing ▸</button></div>`;
  return `<div class="wnew wn2 fbp"><div class="wn2h"><img src="${faceSrc("rin","happy")}" alt=""><div><span>${"Rin's feedback notebook"}</span><h2>How is it so far?</h2></div></div>
    <div class="fbp-m" role="group" aria-label="Feeling">${FB_MOOD.map(([ic,n],i)=>`<button data-act="fbpm" data-v="${i}" aria-pressed="${f.m===i}">${PIC(ic)}<b>${n}</b></button>`).join("")}</div>
    <h3>About what? (pick any)</h3><div class="fbp-t">${FB_TAG.map((n,i)=>`<button data-act="fbpt" data-v="${i}" aria-pressed="${f.t.includes(i)}">${n}</button>`).join("")}</div>
    <textarea id="fbptext" maxlength="420" rows="3" placeholder="What should we add or fix? (optional)" aria-label="Message to the team">${esc(f.x)}</textarea>
    <p class="wn2f">We only get your words, version, week, language and device type. No name</p></div>
    <div class="mfoot"><button class="btn ghost" data-act="fbpclose">Later</button><button class="btn primary" data-act="fbpsend" ${f.m<0&&!f.x.trim()||f.st==="go"?"disabled":""}>${f.st==="go"?"Sending…":"Send to Rin"}</button></div>`;}
if(typeof UPG_MODAL!=="undefined")UPG_MODAL.fbpop=fbPopHTML;
const fbOpen=()=>{UI.fbp=fbNew();UI.modal={type:"fbpop"};render();};
if(typeof ACT!=="undefined"){Object.assign(ACT,{fbpopen:()=>fbOpen(),
  fbpm:d=>{const f=UI.fbp;if(!f)return;f.m=f.m===+d.v?-1:+d.v;render();},
  fbpt:d=>{const f=UI.fbp,i=+d.v;if(!f)return;f.t=f.t.includes(i)?f.t.filter(x=>x!==i):[...f.t,i];render();},
  fbpclose:()=>{UI.fbp=null;UI.modal=null;render();},
  fbpsend:async()=>{const f=UI.fbp;if(!f||f.st)return;const x=f.x.trim();if(f.m<0&&!x)return;f.st="go";render();
    const r=await ONL.send(`${f.m>=0?`[${FB_MOOD[f.m][1]}] `:""}${f.t.map(i=>"#"+FB_TAG[i]).join(" ")}${x?`\n${x}`:""}`.trim());
    if(UI.fbp!==f)return;f.st=r==="ok"?"ok":"";if(r==="ok"){try{window.MTM_STATS&&MTM_STATS.track("feedback_sent",{mood:f.m,topics:f.t.join(","),text:!!x});AU.sfx&&AU.sfx("level");}catch(e){}}else toast(r==="slow"?"A little too fast. Please wait a moment and send again":"Not sent. Your words are still here, please try again");render();}});}
if(typeof document!=="undefined"){document.addEventListener("input",e=>{const f=UI.fbp;if(!f||!e.target||e.target.id!=="fbptext")return;f.x=e.target.value;const b=document.querySelector('[data-act="fbpsend"]');if(b)b.disabled=f.m<0&&!f.x.trim();});}
/* once per patch: three weeks after this camp first woke up in it */
function fbTick(){if(typeof G==="undefined"||!G||G.ended||UI.modal||UI.scene||UI.fight||UI.montage||UI.creator||UI.chat||UI.title||UI.ending||UI.replay||UI.tab!=="home"||typeof onStage==="function"&&onStage())return;
  if(fbSeen()===PATCH.id)return;const w=gameWeek(G);if(!G.fbw||G.fbw[0]!==PATCH.id){G.fbw=[PATCH.id,w];return;}
  if(w<G.fbw[1]+FB_AFTER||w<6||(G.newsSeen&&G.newsSeen!==PATCH.id))return;fbSeen(PATCH.id);fbOpen();}
if(typeof setInterval!=="undefined"&&typeof document!=="undefined")setInterval(()=>{try{if(document.visibilityState==="visible")fbTick();}catch(e){}},5000);
if(typeof homeHTML==="function"){const _h=homeHTML;window.homeHTML=homeHTML=function(){return _h.apply(this,arguments).replace(/(<div class="cmenu" role="menu">)/,m=>m+`<button class="btn sm" data-act="fbpopen">${PIC("envo")} Send feedback</button>`);};}
