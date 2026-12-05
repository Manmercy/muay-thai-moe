/* v1.91.326 (Man: 3 players were still on 1.91.289 / 1.91.317 — tabs left open for days never reload)
   Ask version.json (no cache) on start, every 10 minutes and whenever the tab comes back into view.
   On the title screen a newer version just loads; in a game a small bar offers "อัปเดตเลย" (the game saves first) — never in the middle of a fight or a scene. */
const UPD={newer:null,last:0,tried:false};
function verNum(v){return String(v||"").split(".").map(x=>parseInt(x,10)||0);}
function verGT(a,b){const A=verNum(a),B=verNum(b);for(let i=0;i<Math.max(A.length,B.length);i++){const x=A[i]||0,y=B[i]||0;if(x!==y)return x>y;}return false;}
function updBusy(){return !!(UI.fight||UI.scene||UI.montage||UI.ending||UI.creator||(typeof gtCur!=="undefined"&&gtCur));}
function updGo(){try{if(typeof G!=="undefined"&&G&&typeof save==="function")save();}catch(e){}
  try{sessionStorage.setItem("mtm_upd_try",UPD.newer||"1");}catch(e){}
  const done=()=>location.reload();
  try{if(navigator.serviceWorker&&navigator.serviceWorker.getRegistrations)navigator.serviceWorker.getRegistrations().then(rs=>Promise.all(rs.map(r=>r.update().catch(()=>{})))).finally(done);else done();}catch(e){done();}}
function updCheck(force){if(location.protocol!=="https:")return;const now=Date.now();if(!force&&now-UPD.last<60000)return;UPD.last=now;
  fetch("version.json?t="+now,{cache:"no-store"}).then(r=>r.ok?r.json():null).then(j=>{if(!j||!j.v||!verGT(j.v,VERSION))return;
    let tried="";try{tried=sessionStorage.getItem("mtm_upd_try")||"";}catch(e){}
    if(tried===j.v)return; /* already reloaded once for this version this session: the server copy is still catching up */
    UPD.newer=j.v;
    if(UI.title&&!(typeof G!=="undefined"&&G)&&!updBusy()){updGo();return;}
    if(typeof render==="function")render();}).catch(()=>{});}
function updBarHTML(){if(!UPD.newer||updBusy()||!(typeof G!=="undefined"&&G))return "";
  return `<div class="updbar px" role="status"><span>มีเวอร์ชันใหม่ ${esc(UPD.newer)}</span><button class="btn sm primary" data-act="updgo">อัปเดตเลย</button><button class="xbtn" data-act="updlater" aria-label="ไว้ทีหลัง">✕</button></div>`;}
Object.assign(ACT,{updgo:()=>updGo(),updlater:()=>{UPD.newer=null;render();}});
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{document.querySelectorAll(".updbar").forEach(e=>e.remove());const h=updBarHTML();if(h)document.body.insertAdjacentHTML("beforeend",h);}catch(e){}return r;};}
if(typeof window!=="undefined"){setTimeout(()=>updCheck(true),4000);setInterval(()=>updCheck(true),600000);
  document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")updCheck(false);});}
/* v1.91.326: the name under the pixel self follows what's typed */
if(typeof document!=="undefined")document.addEventListener("input",e=>{if(e.target&&e.target.id==="pname"){const t=document.querySelector(".crh-tag");if(t)t.textContent=e.target.value.trim()||e.target.placeholder;}});
