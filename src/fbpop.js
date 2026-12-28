/* v1.91.567 (Man 28 Dec: "a popup that takes feedback, so people can send it from inside the game"). Same post box as the one in Settings (ONL.send → our private Discord room);
   here it takes two taps: a face, what it is about, and words only if she feels like it. Asks by itself once per patch and device, a few weeks into the new version, on a quiet camp page.
   Any time else: "ส่งความเห็น" in the camp menu. */
const FB_MOOD=[["heart","สนุกมาก"],["s_smile","โอเคเลย"],["sweat","ยังเฉย ๆ"],["dizzy","ติดปัญหา"]],FB_TAG=["ไฟต์","การฝึก","เนื้อเรื่อง","ตัวละคร","หน้าจอ","บั๊ก"];
const FB_AFTER=3,fbSeen=v=>{try{if(v)localStorage.setItem("mtm_fbpop",v);return localStorage.getItem("mtm_fbpop")||"";}catch(e){return v||"x";}};
const fbNew=()=>({m:-1,t:[],x:"",st:""});
function fbPopHTML(){const f=UI.fbp=UI.fbp||fbNew();
  if(f.st==="ok")return `<div class="wnew wn2 fbp"><div class="wn2h"><img src="${faceSrc("rin","happy")}" alt=""><div><span>${"ส่งแล้ว"}</span><h2>ขอบคุณมากค่ะ</h2></div></div><p class="wn2l">รินจดลงสมุดแล้ว ทีมงานอ่านทุกข้อความเลยนะคะ</p></div><div class="mfoot"><button class="btn primary" data-act="fbpclose">เล่นต่อ ▸</button></div>`;
  return `<div class="wnew wn2 fbp"><div class="wn2h"><img src="${faceSrc("rin","happy")}" alt=""><div><span>${"สมุดความเห็นของริน"}</span><h2>เล่นแล้วเป็นไงบ้างคะ</h2></div></div>
    <div class="fbp-m" role="group" aria-label="ความรู้สึก">${FB_MOOD.map(([ic,n],i)=>`<button data-act="fbpm" data-v="${i}" aria-pressed="${f.m===i}">${PIC(ic)}<b>${n}</b></button>`).join("")}</div>
    <h3>เรื่องไหน (เลือกได้หลายอย่าง)</h3><div class="fbp-t">${FB_TAG.map((n,i)=>`<button data-act="fbpt" data-v="${i}" aria-pressed="${f.t.includes(i)}">${n}</button>`).join("")}</div>
    <textarea id="fbptext" maxlength="420" rows="3" placeholder="อยากให้เพิ่มหรือแก้อะไร (ไม่พิมพ์ก็ได้)" aria-label="ความเห็นถึงทีมงาน">${esc(f.x)}</textarea>
    <p class="wn2f">ส่งแค่ข้อความ เวอร์ชัน สัปดาห์ ภาษา และชนิดเครื่อง ไม่มีชื่อผู้เล่น</p></div>
    <div class="mfoot"><button class="btn ghost" data-act="fbpclose">ไว้ก่อน</button><button class="btn primary" data-act="fbpsend" ${f.m<0&&!f.x.trim()||f.st==="go"?"disabled":""}>${f.st==="go"?"กำลังส่ง…":"ส่งให้ริน"}</button></div>`;}
if(typeof UPG_MODAL!=="undefined")UPG_MODAL.fbpop=fbPopHTML;
const fbOpen=()=>{UI.fbp=fbNew();UI.modal={type:"fbpop"};render();};
if(typeof ACT!=="undefined"){Object.assign(ACT,{fbpopen:()=>fbOpen(),
  fbpm:d=>{const f=UI.fbp;if(!f)return;f.m=f.m===+d.v?-1:+d.v;render();},
  fbpt:d=>{const f=UI.fbp,i=+d.v;if(!f)return;f.t=f.t.includes(i)?f.t.filter(x=>x!==i):[...f.t,i];render();},
  fbpclose:()=>{UI.fbp=null;UI.modal=null;render();},
  fbpsend:async()=>{const f=UI.fbp;if(!f||f.st)return;const x=f.x.trim();if(f.m<0&&!x)return;f.st="go";render();
    const r=await ONL.send(`${f.m>=0?`[${FB_MOOD[f.m][1]}] `:""}${f.t.map(i=>"#"+FB_TAG[i]).join(" ")}${x?`\n${x}`:""}`.trim());
    if(UI.fbp!==f)return;f.st=r==="ok"?"ok":"";if(r==="ok"){try{window.MTM_STATS&&MTM_STATS.track("feedback_sent",{mood:f.m,topics:f.t.join(","),text:!!x});AU.sfx&&AU.sfx("level");}catch(e){}}else toast(r==="slow"?"ส่งถี่ไปหน่อย รอสักครู่แล้วค่อยส่งอีกครั้งนะคะ":"ส่งไม่สำเร็จ ข้อความยังอยู่ ลองกดส่งอีกครั้งนะคะ");render();}});}
if(typeof document!=="undefined"){document.addEventListener("input",e=>{const f=UI.fbp;if(!f||!e.target||e.target.id!=="fbptext")return;f.x=e.target.value;const b=document.querySelector('[data-act="fbpsend"]');if(b)b.disabled=f.m<0&&!f.x.trim();});}
/* once per patch: three weeks after this camp first woke up in it */
function fbTick(){if(typeof G==="undefined"||!G||G.ended||UI.modal||UI.scene||UI.fight||UI.montage||UI.creator||UI.chat||UI.title||UI.ending||UI.replay||UI.tab!=="home"||typeof onStage==="function"&&onStage())return;
  if(fbSeen()===PATCH.id)return;const w=gameWeek(G);if(!G.fbw||G.fbw[0]!==PATCH.id){G.fbw=[PATCH.id,w];return;}
  if(w<G.fbw[1]+FB_AFTER||w<6||(G.newsSeen&&G.newsSeen!==PATCH.id))return;fbSeen(PATCH.id);fbOpen();}
if(typeof setInterval!=="undefined"&&typeof document!=="undefined")setInterval(()=>{try{if(document.visibilityState==="visible")fbTick();}catch(e){}},5000);
if(typeof homeHTML==="function"){const _h=homeHTML;window.homeHTML=homeHTML=function(){return _h.apply(this,arguments).replace(/(<div class="cmenu" role="menu">)/,m=>m+`<button class="btn sm" data-act="fbpopen">${PIC("envo")} ส่งความเห็น</button>`);};}
