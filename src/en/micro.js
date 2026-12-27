/* ================= v1.91.561 (Man, 27 Dec 2026): "where else can little animations go, to make it fun?" → "put them in every spot you suggested" =================
   Seven spots. Each one answers a tap or shows something that has just changed, lasts under a second, and is off for people who asked their phone for less motion.
   1 the camp picture: tap somebody and she hops and says a word · 2 hearts fly into the gauge when she likes you more · 3 our row climbs past the others in the ranking ·
   4 the fixture list slides a week, the two in a booked bout stand closer every week · 5 a letter comes out of its envelope · 6 light runs down the skill tree to what has just opened ·
   7 a fighter with a bout this week shadow-boxes, a tired one pants */
const mcRM=()=>JUICE_RM(),mcAnim=(e,k,o)=>{try{return e&&e.animate?e.animate(k,o):null;}catch(x){return null;}};
Object.assign(PIC_G,{
 heart:["..kkk..kkk","..kRRkkrrk",".kRwRrrrrdk",".kRRrrrrrdk",".kRrrrrrrdk","..krrrrrdk","...krrrdk","....krdk",".....kk"].map(r=>r.replace(/^\./,"")),
 env:["","","",".kkkkkkkkkkkkkkkkkk","kwwwwwwwwwwwwwwwwwwk","kWwwwwwwwwwwwwwwwWWk","kwWWwwwwwwwwwwwwWWwk","kwwwWWwwwwwwwwWWwwwk","kwwwwwWWwwwwWWwwwwwk","kwwwwwwwWkkWwwwwwwwk","kwwwwwwwkRrkwwwwwwwk","kwwwwwwwkrdkwwwwwwwk","kwwwwwwwwkkwwwwwwwwk","kwwwwwwwwwwwwwwwwwwk","kWWWWWWWWWWWWWWWWWWk",".kkkkkkkkkkkkkkkkkk","","","",""],
 envo:["........kkkk","......kkWWWWkk","....kkWWWWWWWWkk","..kkWWWWWWWWWWWWkk",".kWWWWWWWWWWWWWWWWk","kWwwwwwwwwwwwwwwwwWk","kwWwwwwwwwwwwwwwwWwk","kwwWWwwwwwwwwwwWWwwk","kwwwwWWwwwwwwWWwwwwk","kwwwwwwWWwwWWwwwwwwk","kwwwwwwwwWWwwwwwwwwk","kwwwwwwwwwwwwwwwwwwk","kwwwwwwwwwwwwwwwwwwk","kwwwwwwwwwwwwwwwwwwk","kWWWWWWWWWWWWWWWWWWk",".kkkkkkkkkkkkkkkkkk","","","",""]});

/* ---------- 1 the camp picture ---------- */
const CT={pos:null,id:null,t0:0,tx:"",n:0};
const CT_SAY={kati:["Let's go!","Coming!","Hup!"],mali:["Yes~?","I'm hungry~","Hehe"],rin:["Yes?","Noted.","Ready."],ploy:["What's up?","I'm here.","Mm"],fah:["What now?!","What are you looking at?!","Bring it!"],c:["Train, train!","No slacking!","Very good!"],d:["Woof!"],cat:["Meow~"],x:["Hup!","Yes!","Training!"]};
function ctWord(id){const f=G.F[id];if(f){if(f.injury)return "Ow…";if((f.fatigue||0)>=60)return "Pant…";if(!CT.n&&(G.bookings||[]).some(b=>b.a===id&&b.week===G.week))return "Ready to fight!";}const L=CT_SAY[id]||CT_SAY.x;return L[CT.n++%L.length];}
const ctOn=t=>CT.id&&t-CT.t0<1300&&t>=CT.t0;
/* how high she is off the ground right now: two hops */
const ctHop=(id,t)=>{if(CT.id!==id||!ctOn(t)||CT.nh)return 0;const k=(t-CT.t0)/620;return k<1?Math.abs(Math.sin(k*Math.PI*2))*(k<.5?9:5):0;};
function ctDraw(ctx,t,S,P,POS){if(!ctOn(t))return false;const at=POS[CT.id];if(!at)return false;const k=t-CT.t0,x0=at[0],y0=at[1]-ctHop(CT.id,t)-(typeof HD!=="undefined"&&HD.mode==="pat"&&HD.id===CT.id?15:0);ctx.save();ctx.font=`700 ${10.5*S}px "Chakra Petch","IBM Plex Sans Thai",sans-serif`;const w=ctx.measureText(CT.tx).width/S+10,z=k<90?.7:k<150?1.12:1,h=16*z,sd=at[2]||0,bx=sd?x0+(sd>0?18:-18-w*z):Math.max(2,Math.min(318-w,x0-w*z/2)),by=sd?Math.max(27,y0):Math.max(2,y0-h-3); /* held up high there is no room over her head, so the words go beside her */
  P(bx,by+1,w*z,h-2,"#1b1230");P(bx+1,by,w*z-2,h,"#1b1230");P(bx+1,by+1,w*z-2,h-2,"#fff6e6");if(sd)P(sd>0?bx-1.5:bx+w*z,by+h/2-1.5,1.5,3,"#1b1230");else P(x0-1.5,by+h,3,1.5,"#1b1230");if(z===1||k>150){ctx.fillStyle="#1b1230";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(CT.tx,(bx+w/2)*S,(by+h/2+.8)*S);}ctx.restore();
  const f=G.F[CT.id];if(f&&typeof heartLv==="function"&&heartLv(f).lv>=3)for(let i=0;i<2;i++){const u=(k-120-i*160)/800;if(u>0&&u<1){const hx=x0+(i?7:-9)+Math.sin(u*6+i)*2,hy=y0-h-8-u*16;for(const [a,b,c] of [[0,0,2],[3,0,2],[0,1,5],[1,2,3],[2,3,1]])P(hx+a,hy+b,c,1,u>.8?"#ff9db0":"#ff4d6d");}}
  return true;}
function ctFind(x,y){let best=null,bd=1e9;
  for(const id in CT.pos){const p=CT.pos[id],sm=["d","cat","rooster","turtle","otter"].includes(id);if(!(G.F[id]||id==="c"||sm)||!Array.isArray(p)||typeof p[0]!=="number")continue;const cy=p[1]+(sm?5:21),dx=Math.abs(x-p[0])/(sm?12:15),dy=Math.abs(y-cy)/(sm?11:25);if(dx<=1&&dy<=1){const q=dx+dy*.5;if(q<bd){bd=q;best=id;}}}return best;}
document.addEventListener("click",e=>{const cv=e.target&&e.target.closest&&e.target.closest('canvas.campcv[data-act="campmenu"]');if(!cv||!CT.pos||typeof G==="undefined"||!G||UI.modal||UI.scene)return;
  if(typeof HD!=="undefined"&&(HD.mode||performance.now()<HD.sup)){e.stopPropagation();e.preventDefault();return;} /* the end of a hold is not a tap */
  const r=cv.getBoundingClientRect(),best=ctFind((e.clientX-r.left)/r.width*320,(e.clientY-r.top)/r.height*180);
  if(!best)return;e.stopPropagation();e.preventDefault();CT.nh=0;if(CT.id!==best)CT.n=0;CT.id=best;CT.tx=ctWord(best);CT.t0=performance.now()+(mcRM()?0:70);if(typeof HD!=="undefined"&&!mcRM()){HD.pk={id:best,t0:performance.now()};if(G.flags&&!G.flags.hdTip&&++HD.tp>1){G.flags.hdTip=1;toast("Press and hold a character to pick her up");}}AU.resume();AU.sfx(best==="d"?"dog":best==="cat"?"cat":"whrise"+(3+CT.n%4));buzz(10);
  if(mcRM()&&typeof startLoops==="function"){startLoops();setTimeout(startLoops,1320);}},true);

/* ---------- 2 hearts ---------- */
function bfBurst(x,y,n){if(mcRM())return;for(let i=0;i<n;i++){const e=document.createElement("i");e.className="bfh";e.innerHTML=PIC("heart");document.body.appendChild(e);const a=(i/(n-1||1)-.5)*2,X=x-11+a*46,Y=y-11;const q=mcAnim(e,[{transform:`translate(${x-11}px,${Y}px) scale(.3)`,opacity:1},{transform:`translate(${X}px,${Y-52-(i%2)*22}px) scale(1.1)`,opacity:1,offset:.55},{transform:`translate(${X+a*10}px,${Y-92-(i%2)*22}px) scale(.7)`,opacity:0}],{duration:760,delay:i*45,easing:"cubic-bezier(.2,.7,.4,1)",fill:"both"});if(q)q.onfinish=()=>e.remove();else e.remove();}}
const BF={G:null,s:{}};
function bfCheck(){if(BF.G!==G){BF.G=G;BF.s={};}const L=[];for(const c of document.querySelectorAll(".pcard")){const b=c.querySelector("[data-id]"),h=c.querySelector(".hearts"),f=b&&G.F[b.dataset.id];if(!h||!f||typeof heartLv!=="function")continue;const v=heartLv(f).total,o=BF.s[f.id];if(o!=null&&v>o+.04)L.push([h,c,v-o,f.id]);BF.s[f.id]=v;}
  if(mcRM())return;L.sort((a,b)=>b[2]-a[2]).slice(0,2).forEach(([h,c,d],k)=>{const i=h.querySelector(".hp")||h,im=c.querySelector(".pthumb")||c,r=im.getBoundingClientRect(),q=i.getBoundingClientRect();if(q.bottom<0||q.top>innerHeight)return;const n=Math.min(6,2+Math.round(d*1.5));
    for(let j=0;j<n;j++){const e=document.createElement("i");e.className="bfh";e.innerHTML=PIC("heart");document.body.appendChild(e);const sx=r.left+r.width*(.3+.4*((j*37%10)/10)),sy=r.top+r.height*.55,tx=q.left+q.width/2-11,ty=q.top+q.height/2-11;
      const A=mcAnim(e,[{transform:`translate(${sx}px,${sy}px) scale(.2)`,opacity:0},{transform:`translate(${sx+(j%2?14:-14)}px,${sy-46}px) scale(1.15)`,opacity:1,offset:.42},{transform:`translate(${tx}px,${ty}px) scale(.55)`,opacity:1}],{duration:620,delay:160+k*260+j*70,easing:"cubic-bezier(.45,0,.6,1)",fill:"both"});if(!A){e.remove();continue;}
      A.onfinish=()=>{e.remove();mcAnim(h.querySelector(".hp"),[{transform:"scale(1.55)"},{transform:"scale(1)"}],{duration:200,easing:"steps(6)"});AU.sfx("whrise"+Math.min(8,3+j));if(j===n-1)mcAnim(h.querySelector(".hgauge"),[{filter:"brightness(2.1)",transform:"scaleY(1.5)"},{filter:"none",transform:"none"}],{duration:340,easing:"steps(8)"});};}});}

/* ---------- 3 the ranking ---------- */
const RK={G:null,s:{}};
function rkCheck(){const T=document.querySelector(".tbl-wrap table");if(!T||UI.rview==="camps"||UI.rview==="career")return;if(RK.G!==G){RK.G=G;RK.s={};}const d=UI.rdiv,w=gameWeek(G);if(RK.s[d]===w)return;RK.s[d]=w;const mv=(G.rankMove&&G.rankMove[d])||{},R=standings(G,d),rows=[...T.querySelectorAll("tbody tr")];if(mcRM()||rows.length!==R.length)return;
  /* where every row stood last week; ties are broken by today's order so no two start on one line */
  const was=R.map((r,i)=>[r.id,i+(mv[r.id]||0),i]).sort((a,b)=>a[1]-b[1]||a[2]-b[2]).map(x=>x[0]),tops=rows.map(r=>r.offsetTop);let up=0;
  rows.forEach((r,i)=>{const id=R[i].id,from=was.indexOf(id),dy=tops[from]-tops[i];if(!dy)return;const me=r.classList.contains("me");if(me&&dy>0)up++;for(const c of r.children){if(me){c.style.position="relative";c.style.zIndex=2;}mcAnim(c,me?[{transform:`translateY(${dy}px)`,backgroundColor:"#4a2750"},{transform:`translateY(${dy}px)`,offset:.22},{transform:`translateY(${-Math.sign(dy)*3}px)`,backgroundColor:"#4a2750",offset:.86},{transform:"none"}]:[{transform:`translateY(${dy}px)`},{transform:`translateY(${dy}px)`,offset:.3},{transform:"none"}],{duration:me?820:700,easing:"cubic-bezier(.3,0,.25,1)",fill:"backwards"});}
    if(me&&dy>0)setTimeout(()=>{if(!r.isConnected)return;for(const c of r.children)mcAnim(c,[{backgroundColor:"rgba(242,193,78,.75)"},{backgroundColor:"rgba(242,193,78,0)"}],{duration:520,easing:"steps(8)"});AU.sfx("whup");buzz(14);},760);});
  if(up)for(let k=0;k<4;k++)setTimeout(()=>AU.sfx("tick"),220+k*110);}

/* ---------- 4 the fixture list ---------- */
const FT={G:null,w:null,b:{}};
function ftCheck(){if(FT.G!==G){FT.G=G;FT.w=null;FT.b={};}const w=gameWeek(G),row=document.querySelector(".ftl-row");
  if(row&&row.offsetParent){if(FT.w!=null&&w>FT.w&&!mcRM()){const c=[...row.children],s=c[1]?c[1].offsetLeft-c[0].offsetLeft:0;c.forEach((x,i)=>mcAnim(x,[{transform:`translateX(${s}px)`,opacity:i===c.length-1?0:1},{transform:"translateX(-4px)",opacity:1,offset:.82},{transform:"none",opacity:1}],{duration:520,delay:120,easing:"cubic-bezier(.3,0,.25,1)",fill:"backwards"}));setTimeout(()=>AU.sfx("tick"),420);}FT.w=w;}
  /* two people who fight each other step closer every week until they stand face to face */
  for(const c of document.querySelectorAll(".bookcard.fc")){const b=c.querySelector('[data-act="consider"]'),B=b&&(G.bookings||[]).find(x=>x.id===b.dataset.v),v=c.querySelectorAll(".vsstage canvas");if(!B||v.length<2)continue;const n=Math.max(0,Math.min(3,B.week-G.week)),o=FT.b[B.id],px=k=>k*5;v[0].style.transform=`translateX(${-px(n)}px)`;v[1].style.transform=`translateX(${px(n)}px)`;FT.b[B.id]=n;
    if(o==null||o<=n||mcRM())continue;[-1,1].forEach((s,i)=>mcAnim(v[i],[{transform:`translateX(${s*px(o)}px)`},{transform:`translateX(${s*(px(o)+px(n))/2}px) translateY(-6px)`,offset:.5},{transform:`translateX(${s*px(n)}px)`}],{duration:420,delay:180,easing:"steps(12)",fill:"backwards"}));
    setTimeout(()=>{AU.sfx("tick");if(!n)mcAnim(c.querySelector(".vsx"),[{transform:"scale(1.7)"},{transform:"scale(1)"}],{duration:260,easing:"steps(7)"});},600);}}

/* ---------- 5 letters ---------- */
/* paper: the flap tears free, the sheet crackles as it unfolds, then one soft pat when it lies flat */
FXN.paper=(D,t)=>{const R=Math.random;SV.n(D,t,"bandpass",2600,.7,.42,.09,5200,.012);for(let i=0;i<15;i++){const u=t+.05+i*.019+R()*.012;SV.n(D,u,i%3?"highpass":"bandpass",2600+R()*3600,.9,.2+R()*.26,.012+R()*.022);}SV.n(D,t+.1,"bandpass",1500,.8,.3,.2,3400,.05);SV.n(D,t+.33,"lowpass",900,.8,.24,.05);};
{const _o=ACT.mopen;ACT.mopen=function(d){const m=(G.mail||[]).find(x=>x.id===d.v),fresh=m&&!m.read,r=_o.apply(this,arguments);if(mcRM())return r;const L=document.querySelector(".m-letter .letter");if(!L)return r;document.querySelectorAll(".envfx").forEach(x=>x.remove());
  const q=L.getBoundingClientRect(),d0=fresh?170:0;mcAnim(L,[{clipPath:"inset(0 0 100% 0)",transform:"translateY(26px)"},{clipPath:"inset(0 0 50% 0)",transform:"translateY(8px)",offset:.45},{clipPath:"inset(0 0 46% 0)",transform:"translateY(6px)",offset:.55},{clipPath:"inset(0 0 0 0)",transform:"none"}],{duration:210,delay:d0,easing:"steps(10)",fill:"backwards"});setTimeout(()=>AU.sfx("paper"),Math.max(0,d0-70));
  const f=document.querySelector(".m-letter .mfoot");mcAnim(f,[{opacity:0},{opacity:1}],{duration:100,delay:d0+170,fill:"backwards"});
  if(fresh){const e=document.createElement("i");e.className="envfx";e.innerHTML=PIC("env");document.body.appendChild(e);const x=q.left+q.width/2-44,y=q.top+Math.min(q.height,220)/2-44;setTimeout(()=>{e.innerHTML=PIC("envo");},90);
    const a=mcAnim(e,[{transform:`translate(${x}px,${y+60}px) scale(.5)`,opacity:0},{transform:`translate(${x}px,${y-8}px) scale(1.15,1.05)`,opacity:1,offset:.28},{transform:`translate(${x}px,${y}px) scale(1.05,.92)`,opacity:1,offset:.42},{transform:`translate(${x}px,${y}px) scale(1)`,opacity:1,offset:.72},{transform:`translate(${x}px,${y+70}px) scale(.9)`,opacity:0}],{duration:290,easing:"steps(14)",fill:"both"});if(a)a.onfinish=()=>e.remove();else e.remove();}
  return r;};}

/* ---------- 6 the skill tree ---------- */
{const _l=ACT.learn;ACT.learn=function(d){const S=()=>new Set([...document.querySelectorAll(".skn2 .skplus")].map(b=>b.dataset.v)),a=S(),r=_l.apply(this,arguments);if(mcRM())return r;const from=[...document.querySelectorAll(".skn2 .skopen")].find(b=>b.dataset.v===d.v);if(!from)return r;
  const T=[...document.querySelectorAll(".skn2")].filter(n=>{const b=n.querySelector(".skplus");return b&&!a.has(b.dataset.v)&&b.dataset.v!==d.v;}).slice(0,3),q=from.getBoundingClientRect();
  T.forEach((n,i)=>{const p=n.getBoundingClientRect();for(let j=0;j<5;j++){const e=document.createElement("i");e.className="skspk";document.body.appendChild(e);const x0=q.left+34,y0=q.top+q.height/2,x1=p.left+34,y1=p.top+p.height/2;const A=mcAnim(e,[{transform:`translate(${x0}px,${y0}px) scale(${1-j*.14})`,opacity:0},{transform:`translate(${x0}px,${y0+8}px) scale(${1-j*.14})`,opacity:1,offset:.12},{transform:`translate(${x1}px,${y1}px) scale(${1-j*.14})`,opacity:1}],{duration:360,delay:160+i*90+j*28,easing:"cubic-bezier(.5,0,.6,1)",fill:"both"});if(!A){e.remove();continue;}A.onfinish=()=>e.remove();}
    setTimeout(()=>{if(!n.isConnected)return;n.classList.add("skflash");setTimeout(()=>n.classList.remove("skflash"),700);mcAnim(n.querySelector(".skplus"),[{transform:"scale(0)"},{transform:"scale(1.4)",offset:.6},{transform:"scale(1)"}],{duration:300,easing:"steps(9)"});AU.sfx("whrise"+(6+i));},540+i*90);});
  return r;};}

/* ---------- 7 how she stands ---------- */
const spMood=f=>!f||f.injury||f.camp!=="player"?"":(f.fatigue||0)>=60?"tired":(G.bookings||[]).some(b=>b.a===f.id&&b.week===G.week)?"ready":"";
/* the row to show and how much she is stretched, for a fighter's picture that has no pose of its own */
function spPose(f,row,t){const m=spMood(f);if(m==="tired"){return {row:"idle",sy:.955+Math.sin(t/210)*.035,dy:0,m};}if(m==="ready"){const k=t%3600;return {row:k>2500&&k<3300?"punch":"guard",sy:1,dy:Math.abs(Math.sin(t/170))*2.2,m};}return {row,sy:1,dy:0,m:""};}
const SP_DROP=["...k","..kBk","..kBk",".kBwbk",".kBbbk",".kbbnk","..kkk"];
function spSweat(x,w,h,t){const u=Math.max(1,Math.round(h/62));for(let i=0;i<3;i++){const k=((t+i*430)%1290)/1290;if(k>.7)continue;const s=i===1?1:-1,X=Math.round(w*.5+s*(h*.2+k*h*.16)+(i===2?-h*.06:0)),Y=Math.round(h*(i===2?.36:.2)-Math.sin(k*3)*h*.07+k*k*h*.3);
    SP_DROP.forEach((r,y)=>{for(let c=0;c<r.length;c++)if(r[c]!=="."){x.fillStyle=PIC_C[r[c]];x.fillRect(X+(c-3)*u,Y+y*u,u,u);}});}
  /* a puff of breath in front of her mouth, in time with her shoulders */
  const k=(t%1320)/1320;if(k<.55){const r=(3+k*5)*u,X=w*.5+h*.2+k*h*.2,Y=h*.42-k*h*.06;x.globalAlpha=(1-k/.55)*.9;x.fillStyle="#fff6e6";x.fillRect(X,Y-r/2,r*1.5,r);x.fillRect(X+r*.35,Y-r*.8,r*.8,r*1.6);x.globalAlpha=1;}}

{const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(typeof G==="undefined"||!G||UI.scene||UI.fight||UI.montage)return r;if(!UI.modal&&UI.tab==="people")bfCheck();if(!UI.modal&&UI.tab==="fights")rkCheck();if(!UI.modal&&(UI.tab==="home"||UI.tab==="fights"))ftCheck();}catch(e){console.warn("micro",e);}return r;};}
