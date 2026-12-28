/* pixelfx (MIT, patch-gg/pixelfx) sprite sheets baked to a/fx/pfx_*.webp — Man 17 Dec: richer pixel effects for big moments only
   (crit hits, knockdown stars, KO dust, level-up burst, title fireworks). Frames are 8 per row; ax/ay = the point placed on the target. */
const PFX={
 "crit-hit":{w:216,h:136,n:28,fps:30,ax:84,ay:80},
 "heavy-landing":{w:176,h:80,n:25,fps:15,ax:88,ay:60},
 "stunned":{w:60,h:64,n:30,fps:15,ax:30,ay:16,loop:1},
 "confetti":{w:200,h:140,n:52,fps:15,ax:100,ay:126},
 "firework-burst":{w:240,h:248,n:55,fps:15,ax:120,ay:100},
 "collect-burst":{w:112,h:108,n:42,fps:30,ax:56,ay:54},
 "wisp":{w:128,h:104,n:48,fps:15,ax:64,ay:96,loop:1},
 "shadow-flames":{w:104,h:112,n:36,fps:15,ax:52,ay:102,loop:1}};
const PFX_GHOST=["tani","tani_xmas","krasue","phiphong","boss_krasue","boss_phiphong","boss_krahang","boss_mabong"];
const pfxCalm=()=>{try{return (typeof HIT_CALM==="function"&&HIT_CALM())||(typeof G!=="undefined"&&G&&G.opt&&G.opt.calmFx);}catch(e){return false;}};
const pfxImg=k=>typeof img==="function"?img("fx/pfx_"+k+".webp"):null;
/* draw one frame; returns false once a one-shot has finished */
function pfxDraw(ctx,k,x,y,ms,sc,flip,alpha){const P=PFX[k];if(!P||ms<0)return true;const im=pfxImg(k);let i=Math.floor(ms/1000*P.fps);
  if(i>=P.n){if(!P.loop)return false;i%=P.n;}if(!im||!im.complete||!im.naturalWidth)return true;
  ctx.save();ctx.imageSmoothingEnabled=false;if(alpha!=null)ctx.globalAlpha=alpha;ctx.translate(Math.round(x),Math.round(y));if(flip)ctx.scale(-1,1);
  ctx.drawImage(im,(i%8)*P.w,Math.floor(i/8)*P.h,P.w,P.h,Math.round(-P.ax*sc),Math.round(-P.ay*sc),Math.round(P.w*sc),Math.round(P.h*sc));ctx.restore();return true;}
/* a one-shot over a DOM element (modals): its own small canvas, removed when done */
function pfxOver(el,k,o={}){if(!el||pfxCalm()||!PFX[k])return;const P=PFX[k],sc=o.sc||2,cv=document.createElement("canvas");cv.className="pfxover";
  cv.width=Math.round(P.w*sc);cv.height=Math.round(P.h*sc);Object.assign(cv.style,{position:"absolute",left:o.left||"50%",top:o.top||"50%",width:cv.width+"px",height:cv.height+"px",
   transform:`translate(-${P.ax*sc}px,-${P.ay*sc}px)`,pointerEvents:"none",zIndex:o.z||3,imageRendering:"pixelated"});
  if(getComputedStyle(el).position==="static")el.style.position="relative";(o.behind?el.prepend(cv):el.appendChild(cv));const x=cv.getContext("2d"),t0=performance.now()+(o.delay||0);pfxImg(k);
  const step=t=>{if(!cv.isConnected)return;x.clearRect(0,0,cv.width,cv.height);if(!pfxDraw(x,k,P.ax*sc,P.ay*sc,t-t0,sc)){cv.remove();return;}requestAnimationFrame(step);};requestAnimationFrame(step);}
