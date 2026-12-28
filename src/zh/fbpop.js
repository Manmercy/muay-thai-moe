/* v1.91.567 (Man 28 Dec: "a popup that takes feedback, so people can send it from inside the game"). Same post box as the one in Settings (ONL.send → our private Discord room);
   here it takes two taps: a face, what it is about, and words only if she feels like it. Asks by itself once per patch and device, a few weeks into the new version, on a quiet camp page.
   Any time else: "ส่งความเห็น" in the camp menu. */
const FB_MOOD=[["heart","超好玩"],["s_smile","不错"],["sweat","一般"],["dizzy","有问题"]],FB_TAG=["比赛","训练","剧情","人物","界面","漏洞"];
const FB_AFTER=3,fbSeen=v=>{try{if(v)localStorage.setItem("mtm_fbpop",v);return localStorage.getItem("mtm_fbpop")||"";}catch(e){return v||"x";}};
const fbNew=()=>({m:-1,t:[],x:"",st:""});
function fbPopHTML(){const f=UI.fbp=UI.fbp||fbNew();
  if(f.st==="ok")return `<div class="wnew wn2 fbp"><div class="wn2h"><img src="${faceSrc("rin","happy")}" alt=""><div><span>${"已发送"}</span><h2>非常感谢</h2></div></div><p class="wn2l">琳已经记下来了，团队会看每一条</p></div><div class="mfoot"><button class="btn primary" data-act="fbpclose">继续玩 ▸</button></div>`;
  return `<div class="wnew wn2 fbp"><div class="wn2h"><img src="${faceSrc("rin","happy")}" alt=""><div><span>${"琳的反馈本"}</span><h2>玩得怎么样？</h2></div></div>
    <div class="fbp-m" role="group" aria-label="感受">${FB_MOOD.map(([ic,n],i)=>`<button data-act="fbpm" data-v="${i}" aria-pressed="${f.m===i}">${PIC(ic)}<b>${n}</b></button>`).join("")}</div>
    <h3>关于什么？（可多选）</h3><div class="fbp-t">${FB_TAG.map((n,i)=>`<button data-act="fbpt" data-v="${i}" aria-pressed="${f.t.includes(i)}">${n}</button>`).join("")}</div>
    <textarea id="fbptext" maxlength="420" rows="3" placeholder="想增加或修改什么？（可不填）" aria-label="给团队的留言">${esc(f.x)}</textarea>
    <p class="wn2f">只发送内容、版本、周数、语言和设备类型，不含名字</p></div>
    <div class="mfoot"><button class="btn ghost" data-act="fbpclose">以后再说</button><button class="btn primary" data-act="fbpsend" ${f.m<0&&!f.x.trim()||f.st==="go"?"disabled":""}>${f.st==="go"?"寄送中……":"发给琳"}</button></div>`;}
if(typeof UPG_MODAL!=="undefined")UPG_MODAL.fbpop=fbPopHTML;
const fbOpen=()=>{UI.fbp=fbNew();UI.modal={type:"fbpop"};render();};
if(typeof ACT!=="undefined"){Object.assign(ACT,{fbpopen:()=>fbOpen(),
  fbpm:d=>{const f=UI.fbp;if(!f)return;f.m=f.m===+d.v?-1:+d.v;render();},
  fbpt:d=>{const f=UI.fbp,i=+d.v;if(!f)return;f.t=f.t.includes(i)?f.t.filter(x=>x!==i):[...f.t,i];render();},
  fbpclose:()=>{UI.fbp=null;UI.modal=null;render();},
  fbpsend:async()=>{const f=UI.fbp;if(!f||f.st)return;const x=f.x.trim();if(f.m<0&&!x)return;f.st="go";render();
    const r=await ONL.send(`${f.m>=0?`[${FB_MOOD[f.m][1]}] `:""}${f.t.map(i=>"#"+FB_TAG[i]).join(" ")}${x?`\n${x}`:""}`.trim());
    if(UI.fbp!==f)return;f.st=r==="ok"?"ok":"";if(r==="ok"){try{window.MTM_STATS&&MTM_STATS.track("feedback_sent",{mood:f.m,topics:f.t.join(","),text:!!x});AU.sfx&&AU.sfx("level");}catch(e){}}else toast(r==="slow"?"发送太频繁，请稍等再试":"发送失败，内容还在，请再试一次");render();}});}
if(typeof document!=="undefined"){document.addEventListener("input",e=>{const f=UI.fbp;if(!f||!e.target||e.target.id!=="fbptext")return;f.x=e.target.value;const b=document.querySelector('[data-act="fbpsend"]');if(b)b.disabled=f.m<0&&!f.x.trim();});}
/* once per patch: three weeks after this camp first woke up in it */
function fbTick(){if(typeof G==="undefined"||!G||G.ended||UI.modal||UI.scene||UI.fight||UI.montage||UI.creator||UI.chat||UI.title||UI.ending||UI.replay||UI.tab!=="home"||typeof onStage==="function"&&onStage())return;
  if(fbSeen()===PATCH.id)return;const w=gameWeek(G);if(!G.fbw||G.fbw[0]!==PATCH.id){G.fbw=[PATCH.id,w];return;}
  if(w<G.fbw[1]+FB_AFTER||w<6||(G.newsSeen&&G.newsSeen!==PATCH.id))return;fbSeen(PATCH.id);fbOpen();}
if(typeof setInterval!=="undefined"&&typeof document!=="undefined")setInterval(()=>{try{if(document.visibilityState==="visible")fbTick();}catch(e){}},5000);
if(typeof homeHTML==="function"){const _h=homeHTML;window.homeHTML=homeHTML=function(){return _h.apply(this,arguments).replace(/(<div class="cmenu" role="menu">)/,m=>m+`<button class="btn sm" data-act="fbpopen">${PIC("envo")} 发送反馈</button>`);};}
