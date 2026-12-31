/* ================= v1.91.622 (Man, 31 Dec 2026, 12:27): "show the outfits and their effects where they are won, moving, so people see what they get and want to do the activity" =================
   A small ring that plays by itself: the outfit on one of our girls, two blows and a critical with its real effect, then again. It is the ring of the bouts itself (FS) drawn into a small canvas, so what is shown is what they get; no video or GIF to load.
   One canvas at a time, about 30 pictures a second, never while a bout is open, nothing at all when no such canvas is on the page. A still picture with "reduce motion".
   opvCv(keys)  the moving picture · ACT.opv  the big one, with the name, the rank and how to win it · a tap on it puts the outfit on somebody else */
const OPV={cv:null,raf:0,k:0,t0:0,ev:0,lt:0,wait:0,mute:0,box:null};
const OPV_EV=[[650,"punch"],[1450,"kick"],[2250,"punch"],[3250,"kick",1]],OPV_LEN=5100;
const opvGirls=k=>Object.values(typeof G!=="undefined"&&G?G.F:{}).filter(f=>f&&f.canon&&f.camp==="player"&&KIT_MASK[f.id]&&(!OUTFITS[k]||!OUTFITS[k].art||LOY_SP.includes(f.id))).map(f=>f.id);
const opvWho=k=>{const L=opvGirls(k);return L.includes(UI.opw)?UI.opw:L[0]||"kati";};
/* outfits that can really be won now: the ladder is closed until Grandpa's dream opens */
const opvCan=k=>!!(OUTFITS[k]&&OUT_LV[k]&&OUT_LV[k]!=="r");
const opvCv=(keys,cls)=>`<canvas class="opvc${cls?" "+cls:""}" width="960" height="540" data-opv="${[].concat(keys).join()}" aria-hidden="true"></canvas>`;
/* the rest of a picture that opens the big one: a small play mark on its corner */
const opvTap=(h,keys,i,sm)=>`<span class="opvt${sm?" sm":""}" role="button" tabindex="0" aria-label="See it in the ring" data-act="opv" data-v="${[].concat(keys).join()}" data-i="${i||0}">${h}<i class="opvp" aria-hidden="true"></i></span>`;
const opvBtn=(keys,i)=>`<button class="btn sm opvb" data-act="opv" data-v="${[].concat(keys).join()}" data-i="${i||0}"><i class="opvp" aria-hidden="true"></i>In the ring</button>`;
function opvKick(){if(OPV.raf||typeof document==="undefined"||!document.querySelector("canvas[data-opv]"))return;OPV.raf=requestAnimationFrame(opvStep);}
function opvStop(){if(OPV.cv&&FS.cv===OPV.cv){FS.cv=FS.ctx=null;FS.A=FS.B=null;FS.fx=[];FS.banner=null;}OPV.cv=null;OPV.mute=0;}
function opvStart(cv,t){const K=cv.dataset.opv.split(","),k=K[OPV.k%K.length],id=opvWho(k),a=G.F[id]||G.F.kati,fa={...a,outfit:k,camp:"player",injury:0},o=Object.values(G.F).find(f=>f&&f.canon&&f.id!==id&&KIT_MASK[f.id]&&f.id!=="ploy")||G.F.ploy,fb={...o,outfit:null,camp:"player",injury:0};
  const s=sheetFor(fa),s2=sheetFor(fb),bg=img("bg_hall.webp");if(!s||!(s.width||s.naturalWidth)||s.complete===false||!s2||s2.complete===false||!bg||!bg.complete)return false;
  FS.init(cv,"bg_hall.webp",fa,fb);OPV.cv=cv;OPV.key=k;OPV.who=id;OPV.t0=t;OPV.ev=0;OPV.lag=OUT_LV[k]==="l"?1500:0;OPV.mute=cv.closest(".opv")?0:1;
  const n=cv.parentElement&&cv.parentElement.querySelector("[data-opvn]");if(n)n.textContent=OUTFITS[k].name;return true;}
function opvStep(){OPV.raf=0;const L=document.querySelectorAll("canvas[data-opv]"),cv=L[L.length-1],t=performance.now();
  if(!cv||typeof G==="undefined"||!G||UI.fight||FS.cv&&FS.cv.isConnected&&FS.cv!==OPV.cv){opvStop();if(cv&&!UI.fight)setTimeout(opvKick,900);return;}
  OPV.raf=requestAnimationFrame(opvStep);if(document.visibilityState!=="visible"||t-OPV.lt<30)return;OPV.lt=t;
  try{const calm=typeof ffCalm==="function"&&ffCalm();if(OPV.cv!==cv){opvStop();OPV.k=0;if(!opvStart(cv,t)){return;}}
   const e=t-OPV.t0;if(calm){if(!cv.__st){cv.__st=1;FS.render(t);}return;}
   if(e>OPV_LEN+OPV.lag){if(OPV.box)OPV.k=OPV.box.i;else OPV.k++;const c=cv;OPV.cv=null;if(!opvStart(c,t)){OPV.cv=c;OPV.t0=t-OPV_LEN+400;}return;}
   while(OPV.ev<OPV_EV.length&&e>=OPV_EV[OPV.ev][0]+OPV.lag){const [,w,c]=OPV_EV[OPV.ev++];FS.play({ev:"hit",side:"A",w,crit:c?1:0},t);}
   FS.render(t);}catch(x){console.warn("outfit preview",x);cancelAnimationFrame(OPV.raf);OPV.raf=0;opvStop();}}
{const _s=AU.sfx;AU.sfx=function(k){if(OPV.mute&&!UI.fight&&/^(ff|leg|lg)/.test(String(k)))return;return _s.apply(this,arguments);};}
{const _r=render;render=function(){const r=_r.apply(this,arguments);opvKick();return r;};}
/* ---------- the big one ---------- */
function opvPaint(){const B=OPV.box;if(!B)return;const k=B.k[B.i],O=OUTFITS[k],own=outfitOk(G,null,k),n=opvGirls(k).length;
  B.el.innerHTML=`<div class="opv-in"><button class="opv-x" data-act="opvx" aria-label="Close">✕</button><div class="opv-s"${n>1?' data-act="opvwho" role="button"':""}>${opvCv(k)}${n>1?"<em>Tap to change girl</em>":""}</div>
   <div class="opv-t">${orTag(k)}<b>${esc(O.name)}</b><small class="${own?"ok":""}">${own?"Yours · wear it on the character page, Outfits tab":esc(O.hint||"")}</small></div>
   ${B.k.length>1?`<div class="opv-l">${B.k.map((q,i)=>`<button data-act="opvpick" data-v="${i}" aria-pressed="${i===B.i}" aria-label="${esc(OUTFITS[q].name)}">${`<canvas width="112" height="112" data-opt="${q}"></canvas>`}</button>`).join("")}</div>`:""}</div>`;
  opvThumbs(0);OPV.k=B.i;opvStop();opvKick();}
/* the small pictures: one still each, tried again until the dye is ready */
function opvThumbs(n){const B=OPV.box;if(!B)return;let left=0;B.el.querySelectorAll("canvas[data-opt]").forEach(c=>{if(c.__ok)return;const q=c.dataset.opt,f=G.F[opvWho(q)],s=f&&sheetFor({...f,outfit:q,camp:"player"});if(!s||s.complete===false||!(s.width||s.naturalWidth)){left=1;return;}const x=c.getContext("2d");x.clearRect(0,0,112,112);drawFrame(x,s,ROW.guard,0,56,107,106,false);c.__ok=1;});if(left&&n<40)setTimeout(()=>opvThumbs(n+1),150);}
Object.assign(ACT,{
 opv:d=>{const k=String(d.v).split(",").filter(q=>OUTFITS[q]);if(!k.length||OPV.box)return;const el=document.createElement("div");el.className="opv";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.dataset.act="opvbg";document.body.appendChild(el);OPV.box={el,k,i:Math.min(k.length-1,+d.i||0)};opvPaint();try{AU.sfx("ui");}catch(e){}if(typeof popT==="function")popT("outfit_preview",{id:k[OPV.box.i],from:UI.modal&&UI.modal.type||UI.tab});},
 opvx:()=>{const B=OPV.box;if(!B)return;OPV.box=null;opvStop();B.el.remove();OPV.k=0;opvKick();},
 opvbg:()=>ACT.opvx(),opvnone:()=>{},
 opvpick:d=>{const B=OPV.box;if(!B)return;B.i=+d.v;opvPaint();},
 opvwho:()=>{const B=OPV.box;if(!B)return;const L=opvGirls(B.k[B.i]);UI.opw=L[(L.indexOf(opvWho(B.k[B.i]))+1)%L.length];opvPaint();}});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&OPV.box){e.stopPropagation();ACT.opvx();}},true);
/* ---------- the places where they are won ---------- */
/* the two shops: the prize plays in the stage it already had */
{const o=UPG_MODAL.shop;UPG_MODAL.shop=function(){return o.apply(this,arguments).replace(/(<button class="s2st"[^>]*>)<canvas[^>]*data-outfit="(\w+)"[^>]*><\/canvas>/,(m,b,k)=>opvCan(k)?b+opvCv(k):m);};
 const w=ACT.s2who;if(w)ACT.s2who=function(){const r=w.apply(this,arguments);UI.opw=s2Who();opvStop();render();return r;};}
/* friends: the three prizes open the big one; in the popup they play one after the other */
const OPV_INV=["pal","gang","star"];
{const o=inviteHTML;inviteHTML=function(){return o.apply(this,arguments).replace(/<canvas[^>]*data-outfit="(pal|gang|star)"[^>]*><\/canvas>/g,(m,k)=>opvTap(m,OPV_INV,OPV_INV.indexOf(k),/width="88"/.test(m)));};}
{const o=UPG_MODAL.evp;UPG_MODAL.evp=function(){return o.apply(this,arguments).replace(/<div class="evp-p inv"[^>]*>.*?<\/div>/s,`<div class="evp-p opvw" data-act="opv" data-v="${OPV_INV}">${opvCv(OPV_INV)}<b class="opvn" data-opvn></b></div>`).replace(/<\/span><\/div><h2>/,()=>{const k={kid:"dino",cny:"cny",val:"val"}[(UI.modal||{}).k];return `</span>${opvCan(k)?`<button class="opvc2" data-act="opv" data-v="${k}"><i class="opvp" aria-hidden="true"></i>See it in the ring</button>`:""}</div><h2>`;});};}
/* the seventh New Year present, and the crown of the vote */
{const o=UPG_MODAL.ny7;UPG_MODAL.ny7=function(){return o.apply(this,arguments).replace(/<li class="hnb ([^"]*big[^"]*)"><span class="hnp">.*?<\/span>/s,(m,c)=>`<li class="hnb ${c} opvw" data-act="opv" data-v="fw">${opvCv("fw")}<i class="opvp" aria-hidden="true"></i>`);};}
{const o=UPG_MODAL.vote;UPG_MODAL.vote=function(){return o.apply(this,arguments).replace(/<canvas[^>]*data-outfit="cr"[^>]*><\/canvas>/g,m=>opvTap(m,"cr",0,/width="88"/.test(m)));};}
/* the outfit page: the one she wears, and what a locked one looks like when it is something to go and win */
{const o=lookTabHTML;lookTabHTML=function(f){const c=f.outfit||"base",H=UI.olockHint;let h=o.apply(this,arguments);if(opvCan(c))h=h.replace(/(<div class="olname">.*?)(<\/div>)/s,(m,a,b)=>a+opvBtn(c)+b);
  if(H&&H.id===f.id&&opvCan(H.k)&&(!OUTFITS[H.k].art||LOY_SP.includes(f.id)))h=h.replace(/(<div class="olhint px">.*?<\/span>)/s,(m,a)=>a+opvBtn(H.k));return h;};}
/* the ladder itself is closed since the dream took its place in the special arenas: its two outfits say so instead of naming floors nobody can climb */
if(typeof drS==="function")for(const k of ["ladder","ladgold"])if(OUTFITS[k])OUTFITS[k].hint="Comes with a new special arena, soon";
