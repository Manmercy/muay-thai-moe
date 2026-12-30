/* v1.91.561 round 5 (Man, 27 Dec): training looks like training. The bag is the one hanging in our own camp (the colour picked in the decor page), drawn sharp;
   guard work gets a speed ball in the same colour, fitness gets the tyres and the ladder. The bag swings on its chain from every blow, harder for a cleaner one.
   Looks only: the gauge, the timing and the bonus are the same. */
const TG_KIT={balanced:"bag",punch:"bag",elbow:"bag",kick:"bag",knee:"bag",prep:"bag",defense:"ball",cond:"tyre"},TG={burst:0,st:new Map()};
const TG_ROW={balanced:["punch","punch","knee","guard"],punch:["punch","punch","punch","guard"],elbow:["punch","guard","punch","punch"],kick:["knee","knee","guard"],knee:["knee","knee","knee","guard"],defense:["guard","guard","punch","guard"],cond:["walk","walk","knee","walk","walk","knee"],prep:["guard","punch","guard","knee"],rest:["idle"]};
const tgCol=()=>{try{const k0=decorChoice(G,"bags"),k={fkid:"yellow",fcny:"red",fval:"pink"}[k0]||k0;return /^(plain|red|blue|team|gold|green|black|pink|white|orange|yellow|xcandy|xever|xsanta|xstar)$/.test(k)?k:"plain";}catch(e){return "plain";}};
const tgImg=k=>k==="tyre"?img("qgym/hill_1.webp"):img("train/"+(k==="ball"?"ball_":"bag_")+tgCol()+".webp");
/* the bag on its chain: a damped swing, pushed by each blow */
/* v1.91.578 (Man, 29 Dec: "the bags don't bounce any more"): every tap redraws the sheet with a new canvas, and the swing was kept on the canvas, so each blow was forgotten before it moved the bag. It is kept by fighter now */
const tgKey=cv=>cv.dataset?(cv.dataset.drill?"d"+cv.dataset.drill:"t"+(cv.dataset.sprite||"")):"x";
function tgSwing(cv,t){const key=tgKey(cv);let s=TG.st.get(key);if(!s){s={a:0,v:0,t,id:-1,sq:0};TG.st.set(key,s);}if(t-s.t>1500){s.a=s.v=s.sq=0;s.sh=0;}let dt=Math.min(60,Math.max(0,t-s.t))/1000;s.t=t;while(dt>0){const h=Math.min(.008,dt);s.v+=(-46*s.a-3.1*s.v)*h;s.a+=s.v*h;dt-=h;}s.sq=Math.max(0,s.sq-.09);return s;}
/* a chain from the rafters down to the ring of the bag */
function tgChain(x,y0,y1,u){const L=5*u;for(let y=y1-L*.4,i=0;y>y0-L;y-=L*.82,i++){x.fillStyle="#14101f";if(i%2)x.fillRect(-1.7*u,y-L*.55,3.4*u,L*1.1);else x.fillRect(-2.9*u,y-L*.55,5.8*u,L*1.1);x.fillStyle=i%2?"#8d93a8":"#b9bfd2";if(i%2)x.fillRect(-.8*u,y-L*.4,1.6*u,L*.8);else{x.fillRect(-2*u,y-L*.38,1.3*u,L*.76);x.fillRect(.7*u,y-L*.38,1.3*u,L*.76);}}}
/* top = where the ring of the bag hangs, len = its height; it turns about the rafters above */
function tgDrawKit(x,k,cx,top,len,s,t,u){const im=tgImg(k);if(!im.complete||!im.naturalWidth)return;x.save();x.imageSmoothingEnabled=true;x.imageSmoothingQuality="high";
  if(k==="tyre"){const w=len,h=w*im.naturalHeight/im.naturalWidth;x.translate(cx,top);x.scale(1,1-s.sq*.08);x.drawImage(im,-w/2,-h,w,h);x.restore();return;}
  const h=len,w=h*im.naturalWidth/im.naturalHeight,up=Math.max(0,top);x.translate(cx,0);x.rotate(-(s.a+Math.sin(t/900)*.012)*(up?.25:.8));if(up){tgChain(x,0,top,u||1);x.translate(0,top);x.rotate(-s.a*.8);x.translate(0,-top);}/* a long chain: the bag itself tips on its ring, so it bounces without leaving the picture */x.transform(1-s.sq*.07,0,0,1,0,0);x.drawImage(im,-w/2,top,w,h);x.restore();}
const tgShade=(x,cx,y,w,h)=>{x.fillStyle="rgba(8,4,18,.34)";x.beginPath();x.ellipse(cx,y,w,h,0,0,7);x.fill();};
/* a landed blow: a star of light, rays and a little dust, drawn in blocks */
function tgHit(x,cx,cy,e,q,u){if(e<0||e>1)return;const big=q==="perfect"?1.35:q==="good"?1:.72,col=q==="perfect"?["#ffffff","#ffe36b","#ff9a3c"]:q==="good"?["#ffffff","#ffe9a0","#f2c14e"]:["#ffffff","#d9d2f5","#a99fd0"];
  x.save();x.globalAlpha=Math.min(1,(1-e)*1.6);const n=q==="perfect"?12:8,R=(16+e*62)*u*big,b=q1=>Math.max(1,Math.round(q1));
  if(e<.34){const z=(1-e/.34)*30*u*big;x.fillStyle=col[1];x.beginPath();for(let i=0;i<16;i++){const a=i*Math.PI/8+.2,r=i%2?z*.42:z*1.25;x.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);}x.fill();x.fillStyle=col[0];x.beginPath();x.arc(cx,cy,z*.45,0,7);x.fill();}
  for(let i=0;i<n;i++){const a=i*Math.PI*2/n+.3,s=b((i%2?5:7)*u*(1-e*.6));x.fillStyle=col[1+i%2];x.fillRect(Math.round(cx+Math.cos(a)*R*(i%2?1:.72)-s/2),Math.round(cy+Math.sin(a)*R*(i%2?1:.72)+e*e*22*u-s/2),s,s);}x.restore();}
/* the timing drill */
function tgDrill(x,f,D,W,H,t){const u=H/200,k=TG_KIT[f.plan.preset]||"bag",s=tgSwing(x.canvas,t),dt=D&&D.hitT?t-D.hitT:9999,hit=dt<430,kn=(DRILL_ROW[f.plan.preset]||"punch")==="knee",pf=f.plan.preset,q=D&&D.q,id=D?D.taps:0;
  const HY=pf==="kick"?.62:pf==="knee"?.56:pf==="defense"?.4:.45,pow=q==="perfect"?1:q==="good"?.72:.42;
  if(s.id<0||id<s.id)s.id=id;if(id!==s.id&&dt>105){s.id=id;s.v+=k==="ball"?5.6*pow:3.9*pow;s.sq=pow;s.sh=t;}
  x.save();if(s.sh&&t-s.sh<170&&!HIT_CALM()){const m=(1-(t-s.sh)/170)*4*u*pow;x.translate(Math.round((Math.random()-.5)*m),Math.round((Math.random()-.5)*m));}
  const row=hit?(kn?"knee":"punch"):"guard",fr=hit?Math.min(3,Math.floor(dt/78)):Math.floor(t/170)%4,step=hit?Math.sin(Math.min(1,dt/430)*Math.PI)*8*u:0,fx=W*.36+step,bx=W*(k==="tyre"?.62:k==="ball"?.565:.585);
  tgShade(x,fx,H*.955,W*.115,H*.028);if(k!=="tyre")tgShade(x,bx+Math.sin(s.a)*H*.6,H*.955,W*.055,H*.018);
  if(k==="tyre")tgDrawKit(x,k,bx,H*.985,W*.34,s,t,u);else tgDrawKit(x,k,bx,k==="ball"?-H*.16:-H*.05,k==="ball"?H*.74:H*.87,s,t,u);
  x.imageSmoothingEnabled=true;drawFrame(x,sheetFor(f),ROW[row],fr,fx,H*.97,H*.92,false);
  const hx=bx-W*.03+Math.sin(s.a)*H*.3,hy=H*HY;if(dt>105&&dt<620)tgHit(x,hx,hy,(dt-105)/515,q,u);
  if(q&&dt>90&&dt<900){const e=(dt-90)/810,z=e<.16?.5+e/.16*.7:1.2-Math.min(.2,(e-.16)*.8),tx=q==="perfect"?"PERFECT!":q==="good"?"GOOD!":"OK";x.save();x.globalAlpha=e>.7?(1-e)/.3:1;x.translate(Math.round(W*.79),Math.round(H*.3-Math.min(1,e*2)*10*u));if(!HIT_CALM())x.rotate(-.07);x.scale(z,z);x.font=`700 ${Math.round((q==="perfect"?27:23)*u)}px "Pixelify Sans",sans-serif`;x.textAlign="center";x.textBaseline="middle";x.lineJoin="round";x.lineWidth=7*u;x.strokeStyle="#1a1026";x.strokeText(tx,0,0);x.fillStyle=q==="perfect"?"#ffd34a":q==="good"?"#7fe39a":"#ffffff";x.fillText(tx,0,0);x.restore();}
  x.restore();}
/* the training sheet: she works at the chosen programme without stopping, in quick combinations; a new choice starts with a burst */
function tgTrain(x,cv,f,t){if(cv.clientWidth){const nh=Math.round(cv.width*cv.clientHeight/cv.clientWidth);if(Math.abs(nh-cv.height)>3&&nh>60&&nh<1400)cv.height=nh;}const W=cv.width,H=cv.height,pf=f.plan.preset,k=TG_KIT[pf],s=tgSwing(cv,t),P=TG_ROW[pf]||["guard"],it=f.plan.intensity,b=t-TG.burst<900,base=pf==="rest"?250:(it==="heavy"?66:it==="light"?92:78)*(b?.8:1);
  if(s.pf!==pf){s.pf=pf;s.c=t;s.id=-1;}if(s.base!==base){/* keep her in step when the speed changes */const n=(t-(s.c||t))/(s.base||base);s.c=t-n*base;s.base=base;}
  const n=Math.floor((t-s.c)/base),st=Math.floor(n/4),fr=n%4,row=P[st%P.length],blow=row==="punch"||row==="knee";
  if(blow&&fr===2&&s.id!==st){s.id=st;s.sh=t;const p=it==="heavy"?1:it==="light"?.5:.75;s.v+=(k==="ball"?2.1:1.9)*p;s.sq=p;}
  const h=Math.min(H*.9,W*.8),u=h/171,fl=H*.955,fx=W*(k?.37:.5),bx=W*(k==="tyre"?.68:k==="ball"?.75:.755),len=h*(k==="ball"?.78:.9),top=fl-h*(k==="ball"?.36:.09)-len,lean=blow?[0,3,7,2][fr]*u:0;
  tgShade(x,fx,fl-h*.015,W*.2,h*.034);if(k&&k!=="tyre")tgShade(x,bx+Math.sin(s.a)*h*.3,fl-h*.015,W*.09,h*.02);
  if(k==="tyre")tgDrawKit(x,k,bx,H*.985,W*.56,s,t,u);else if(k)tgDrawKit(x,k,bx,top,len,s,t,u);
  x.imageSmoothingEnabled=true;drawFrame(x,sheetFor(f),ROW[row],fr,fx+lean,fl,h,false);
  const e=s.sh?(t-s.sh)/260:9;if(e<1&&k&&k!=="tyre"&&!HIT_CALM())tgHit(x,bx-W*.07,fl-h*(pf==="kick"?.34:row==="knee"?.42:k==="ball"?.56:.52),e,it==="heavy"?"perfect":"good",u*.8);}
/* a new programme or a new weight: a short burst */
if(typeof ACT!=="undefined")for(const k of ["preset","intensity"])if(ACT[k]){const _a=ACT[k];ACT[k]=function(){TG.burst=performance.now();return _a.apply(this,arguments);};}
/* the pictures are fetched when the sheet opens, not when the first blow lands */
if(typeof ACT!=="undefined")for(const k of ["tpick","trgo"])if(ACT[k]){const _a=ACT[k];ACT[k]=function(){try{["bag","ball","tyre"].forEach(tgImg);}catch(e){}return _a.apply(this,arguments);};}
/* ---------- light / normal / heavy: a slider with three stops. Tap a stop, drag the weight, or use the arrow keys ---------- */
const TI_K=()=>Object.keys(INTENSITY);
document.addEventListener("pointerdown",e=>{const r=e.target.closest&&e.target.closest(".tsl");if(!r||e.button>0)return;const K=TI_K(),box=r.querySelector(".tsl-t").getBoundingClientRect(),kn=r.querySelector(".tsl-k"),at=x=>clamp((x-box.left)/box.width,0,1),x0=e.clientX;let mv=false,p=0;
  const move=ev=>{if(Math.abs(ev.clientX-x0)>6)mv=true;if(!mv)return;p=at(ev.clientX);kn.style.left=(p*100)+"%";r.classList.add("drag");ev.preventDefault();},up=ev=>{removeEventListener("pointermove",move);removeEventListener("pointerup",up);removeEventListener("pointercancel",up);r.classList.remove("drag");if(!mv)return;
    const i=Math.round(p*(K.length-1));RL.tsl=p*100;TG.slid=performance.now();ACT.intensity({f:r.dataset.f,v:K[i]});};
  addEventListener("pointermove",move,{passive:false});addEventListener("pointerup",up);addEventListener("pointercancel",up);});
document.addEventListener("click",e=>{if(TG.slid&&performance.now()-TG.slid<350&&e.target.closest&&e.target.closest(".tsl")){e.stopPropagation();e.preventDefault();}},true);
document.addEventListener("keydown",e=>{const r=e.target.closest&&e.target.closest(".tsl");if(!r||!/^Arrow(Left|Right)$/.test(e.key))return;const K=TI_K(),f=G.F[r.dataset.f],i=clamp(K.indexOf(f.plan.intensity)+(e.key==="ArrowRight"?1:-1),0,K.length-1);e.preventDefault();ACT.intensity({f:f.id,v:K[i]});requestAnimationFrame(()=>{const b=document.querySelector(".tsl button[aria-checked=true]");b&&b.focus();});});
/* the weight glides from where it was to its new stop */
{let was=null;const _r=render;render=function(){const r=_r.apply(this,arguments);try{const k=document.querySelector(".tsl-k");if(!k){was=null;RL.tsl=null;return r;}const to=parseFloat(k.style.left)||0,from=RL.tsl!=null?RL.tsl:was;RL.tsl=null;was=to;
  if(from!=null&&Math.abs(from-to)>.5&&!JUICE_RM()&&k.animate){k.animate([{left:from+"%"},{left:to+"%"}],{duration:200,easing:"cubic-bezier(.2,.9,.3,1.25)"});const fl=document.querySelector(".tsl-f");fl&&fl.animate([{width:from+"%"},{width:to+"%"}],{duration:200,easing:"ease-out"});}}catch(e){}return r;};}
