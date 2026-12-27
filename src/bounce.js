/* ================= v1.91.567 (Man, 28 Dec 2026): "lots of bouncy animation, cute effects, but still smooth" =================
   · every key gives when it is pressed and springs back   · the ones that matter throw a little handful of pixel stars or hearts
   · whoever starts to talk hops, and her mood shows for a moment beside her head   · answers, windows, map pins and cards pop into place one after the other
   Only `scale`, `translate`, `rotate` and opacity move (nothing on the page is laid out again), the handful is one small canvas that sleeps when it is empty,
   nothing takes a tap, and people who asked for less motion get none of it. The ring stays as it was. */
const BN_S="cubic-bezier(.34,1.56,.64,1)",bnCalm=()=>JUICE_RM()||pfxCalm();
/* ---------- the handful ---------- */
const BN_G={star:["...o...","..oyo..","oooyooo",".oywyo.","..yyy..",".oyoyo.",".oo.oo."],heart:[".oo.oo.","oRrorro","orrrrro","orrrrro",".orrro.","..oro..","...o..."],spark:["...w...","...w...","..wyw..","wwywyww","..wyw..","...w...","...w..."],note:["..ooo..","..obbo.","..obob.","..ob.o.",".oob...","obbb...",".oo...."],dot:[".oo.","obbo","obbo",".oo."],leaf:["....oo.","..oggo.",".oggGo.","oggGo..","ogGo...",".oo...."],drop:["...o...","..obo..","..obo..",".obbbo.","obwbbbo",".obbbo.","..ooo.."],puff:["..www..",".wwwww.","wwwwwww","wwwwwww",".wwwww."],mad:["r..r..r",".r.r.r.","..r.r..","rr...rr","..r.r..",".r.r.r.","r..r..r"],bang:["orrro","orrro","orrro",".oro.",".oro.",".....",".oro.",".ooo."]};
const BN_C={o:"#1b1030",y:"#ffd34d",w:"#fff6e0",r:"#ff4d6d",R:"#ffb3c1",b:"#5ad1ff",g:"#4fd07a",G:"#2f9a5a"},BN_SP={};
function bnSp(k){if(BN_SP[k])return BN_SP[k];const g=BN_G[k],c=document.createElement("canvas");c.width=Math.max(...g.map(r=>r.length));c.height=g.length;const x=c.getContext("2d");g.forEach((r,j)=>[...r].forEach((q,i)=>{if(BN_C[q]){x.fillStyle=BN_C[q];x.fillRect(i,j,1,1);}}));return BN_SP[k]=c;}
const BN={L:[],cv:null,on:0,U:3};
function bnPuff(x,y,kinds,n,o={}){if(bnCalm()||document.hidden)return;let c=BN.cv;if(!c||!c.isConnected){c=BN.cv=document.createElement("canvas");c.id="bnfx";document.body.appendChild(c);}const U=BN.U,w=Math.ceil(innerWidth/U),h=Math.ceil(innerHeight/U);if(c.width!==w||c.height!==h){c.width=w;c.height=h;c.style.width=w*U+"px";c.style.height=h*U+"px";}c.style.display="";
  const K=[].concat(kinds||"star");for(let i=0;i<n&&BN.L.length<70;i++){const a=o.up?-Math.PI/2+(i/(n-1||1)-.5)*1.7:-Math.PI/2+(i/n)*Math.PI*2,s=(o.v||78)*(.72+((i*37)%10)/18);BN.L.push({x:x/U,y:y/U,vx:Math.cos(a)*s,vy:Math.sin(a)*s-(o.up?34:26),g:o.g==null?210:o.g,t:-(o.d||0)-i*(o.st||0),T:(o.T||.62)+((i*53)%10)/50,s:bnSp(K[i%K.length]),q:i});}
  if(!BN.on){BN.on=1;BN.last=performance.now();requestAnimationFrame(bnTick);}}
function bnTick(now){const c=BN.cv;if(!c||!c.isConnected||!BN.L.length){BN.on=0;BN.L.length=0;if(c)c.style.display="none";return;}const dt=Math.min(.04,(now-BN.last)/1000);BN.last=now;const x=c.getContext("2d");x.clearRect(0,0,c.width,c.height);
  for(const p of BN.L){p.t+=dt;if(p.t<0)continue;p.vy+=p.g*dt;p.vx*=1-1.6*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const k=p.t/p.T;if(k>=1)continue;if(k>.72&&Math.floor(p.t*30)%2)continue;x.drawImage(p.s,Math.round(p.x-p.s.width/2+(p.g<60?Math.sin(p.t*7+p.q)*2:0)),Math.round(p.y-p.s.height/2));}
  BN.L=BN.L.filter(p=>p.t<p.T);requestAnimationFrame(bnTick);}
/* ---------- keys ---------- */
const bnKey=t=>{const e=t&&t.closest&&t.closest("button,summary,[role=button],.fcard,.pcard [data-id]");if(!e||e.disabled||e.classList.contains("vtap")||e.closest(".rmctl"))return null;const r=e.getBoundingClientRect();return r.width*r.height>innerWidth*innerHeight*.5?null:e;};
const bnSpring=(e,k=1)=>mcAnim(e,[{scale:`${1-.05*k} ${1-.075*k}`},{scale:`${1+.055*k} ${1+.075*k}`,offset:.38},{scale:`${1-.02*k} ${1-.025*k}`,offset:.68},{scale:"1 1"}],{duration:300,easing:"ease-out"});
const bnTwin=e=>{if(e.isConnected)return e;const D=e.dataset;if(!D||!D.act)return null;return [...document.querySelectorAll(`[data-act="${CSS.escape(D.act)}"]`)].find(q=>q.dataset.v===D.v&&q.dataset.id===D.id)||null;};
{let dn=null,A=null;const up=()=>{if(A){try{A.cancel();}catch(x){}}A=null;const e=dn;dn=null;return e;};
 document.addEventListener("pointerdown",e=>{if(bnCalm())return;up();const k=bnKey(e.target);if(!k)return;dn=k;A=mcAnim(k,[{scale:"1 1"},{scale:".95 .925"}],{duration:60,fill:"forwards",easing:"ease-out"});},{capture:true,passive:true});
 document.addEventListener("pointercancel",()=>up(),true);
 document.addEventListener("pointerup",()=>{const e=up();if(!e)return;if(e.isConnected)bnSpring(e);},{capture:true,passive:true});
 /* the page is often drawn again by the tap itself: the key that took its place does the springing */
 document.addEventListener("click",e=>{if(bnCalm())return;const k=bnKey(e.target);if(!k)return;const r=k.getBoundingClientRect(),X=e.clientX||r.left+r.width/2,Y=e.clientY||r.top+r.height/2,big=k.matches(".primary,.gold,.ctile,.cface,.rm-go,.rm-pin,.rm-book,.rmc-m,.choices button"),love=k.matches(".cface")||k.matches(".choices button")&&!k.matches(".hot,.dn");
  if(big&&!UI.fight)bnPuff(X,Y,love?["heart","spark"]:k.matches(".rm-pin,.rm-book")?["spark","star"]:["star","dot","spark"],k.matches(".primary,.rm-go,.hot")?9:6);
  setTimeout(()=>{if(k.isConnected)return;const q=bnTwin(k);if(q)bnSpring(q,.8);},16);},true);}
/* ---------- somebody talks ---------- */
const BN_M={happy:{k:["spark","star"],n:5,hop:1},flustered:{k:["heart"],n:4,up:1,sway:1},surprised:{b:"bang",jump:1},angry:{b:"mad",shake:1},sad:{b:"drop",sink:1},cry:{b:"drop",sink:1},pout:{k:["puff"],n:3,squash:1}};
function bnTalk(S,c){const im=document.querySelector(".vn .cast .stand.on:not(.back)");if(!im)return;const key=c.n+"|"+(c.who||""),f=c.f||"",same=BN.who===key,mood=!same||BN.f!==f;BN.who=key;BN.f=f;if(same&&!mood)return;const M=BN_M[f]||{},T=(k,d,e)=>mcAnim(im,k,{duration:d,easing:e||"ease-out"});
  if(M.sink)T([{translate:"0 0"},{translate:"0 5px",offset:.4},{translate:"0 3px",offset:.8},{translate:"0 0"}],900,"ease-in-out");
  else if(M.shake)T([{translate:"0 0"},{translate:"-6px 0"},{translate:"6px 0"},{translate:"-4px 0"},{translate:"3px 0"},{translate:"0 0"}],340);
  else if(M.jump)T([{translate:"0 0"},{translate:"0 -20px",offset:.32},{translate:"0 3px",offset:.62},{translate:"0 -4px",offset:.8},{translate:"0 0"}],440);
  else if(M.sway)T([{rotate:"0deg"},{rotate:"-1.1deg",offset:.25},{rotate:"1.1deg",offset:.6},{rotate:"0deg"}],720,"ease-in-out");
  else if(M.squash)T([{scale:"1 1"},{scale:"1.02 .975",offset:.35},{scale:"1 1"}],320,BN_S);
  else if(M.hop&&!same)T([{translate:"0 0"},{translate:"0 -12px",offset:.24},{translate:"0 2px",offset:.46},{translate:"0 -6px",offset:.66},{translate:"0 0"}],460);
  else if(!same)T([{translate:"0 0"},{translate:"0 -7px",offset:.35},{translate:"0 1px",offset:.7},{translate:"0 0"}],300);
  /* the little sign beside her head: past her hair, never over her face */
  if(!M.k&&!M.b)return;const r=im.getBoundingClientRect(),cx=r.left+r.width*(parseFloat(im.style.getPropertyValue("--cx"))||.5),q=Math.min(r.height*.15,innerWidth*.24),left=im.classList.contains("r"),X=Math.max(24,Math.min(innerWidth-24,cx+(left?-q:q))),Y=Math.max(64,innerHeight*(innerWidth<=760?.255:.215));
  if(M.k)bnPuff(X,Y,M.k,M.n,M.up?{up:1,g:-30,v:26,T:.95,st:.08}:{v:54,T:.6,st:.02});
  if(M.b){document.querySelectorAll(".bnem").forEach(e=>e.remove());const e=document.createElement("i"),c=bnSp(M.b);e.className="bnem";e.setAttribute("aria-hidden","true");const k=document.createElement("canvas");k.width=c.width;k.height=c.height;k.getContext("2d").drawImage(c,0,0);e.appendChild(k);e.style.cssText=`left:${X}px;top:${Y}px;--w:${c.width*5}px`;document.body.appendChild(e);
    const a=mcAnim(e,M.sink?[{translate:"0 -8px",opacity:0},{translate:"0 0",opacity:1,offset:.25},{translate:"0 26px",opacity:1,offset:.75},{translate:"0 38px",opacity:0}]:[{scale:".2",opacity:0},{scale:"1.35",opacity:1,offset:.22},{scale:"1",offset:.36},{scale:"1.08",offset:.6},{scale:"1",opacity:1,offset:.84},{scale:".7",opacity:0}],{duration:M.sink?1000:820,easing:"ease-out"});if(a)a.onfinish=()=>e.remove();else e.remove();}}
/* ---------- things that arrive one after the other ---------- */
const bnRow=(L,o={})=>[...L].slice(0,24).forEach((e,i)=>mcAnim(e,[{scale:o.s||".8",translate:o.y===0?"0 0":`0 ${o.y||12}px`,opacity:0},{scale:"1",translate:"0 0",opacity:1}],{duration:o.d||300,delay:(o.w||0)+(o.at?o.at(e,i):i*(o.st||38)),easing:BN_S,fill:"backwards"}));
{let P={};const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(bnCalm()||typeof G==="undefined")return r;const S=UI.scene,c=S&&S.cur,M=UI.modal,m=M?M.type:"",sel=UI.rgSel||"";
   if(S&&c&&c!==P.c&&!UI.fight){if(c.choice){const L=document.querySelectorAll(".vn .choices>button");if(L.length){bnRow(L,{st:46,y:14});L.forEach((e,i)=>{const q=e.querySelector(".rti,.cpim,img");mcAnim(q,[{rotate:"0deg",scale:"1"},{rotate:"-9deg",scale:"1.12"},{rotate:"7deg",scale:"1.06"},{rotate:"0deg",scale:"1"}],{duration:300,delay:300+i*46,easing:"ease-out"});});}}else if(!c.cg&&c.t)bnTalk(S,c);}
   if(!S){BN.who=BN.f=null;}
   if(m&&m!==P.m){if(m==="rgtravel"&&!sel){const C=typeof RM_CAMP!=="undefined"?RM_CAMP:[0,0];bnRow(document.querySelectorAll(".rm-pin"),{s:".2",y:0,d:340,w:120,at:e=>Math.hypot((parseFloat(e.style.left)||0)-C[0]/1.95,(parseFloat(e.style.top)||0)-C[1]/3.33)*7});bnRow(document.querySelectorAll(".rm-side>*"),{s:".9",y:30,w:260,st:70});mcAnim(document.querySelector(".rm-camp i"),[{translate:"0 0"},{translate:"0 -9px"},{translate:"0 0"},{translate:"0 -4px"},{translate:"0 0"}],{duration:520,delay:80,easing:"ease-out"});}
     else if(m==="rgplan"){bnRow(document.querySelectorAll(".rmc"),{st:40});}
     else if(m==="rgbook"){bnRow(document.querySelectorAll(".rb-tab"),{st:34,y:-10});bnRow(document.querySelectorAll(".rb-st span,.rb-cups span,.rb-phs figure,.rb-ep li"),{st:26,w:120,s:".7"});}
     else if(!P.m&&!/^(gift|draw|pack|cardopen|album|winpop|report)/.test(m)){const e=document.querySelector(".overlay>.modal");if(e&&!e.classList.contains("m-pop")&&e.offsetHeight<innerHeight-10)mcAnim(e,[{scale:".9",opacity:.2},{scale:"1.02",opacity:1,offset:.6},{scale:"1"}],{duration:240,easing:"ease-out"});}}
   else if(m==="rgbook"&&P.rb!==UI.rgBk)bnRow(document.querySelectorAll(".rb-st span,.rb-cups span,.rb-phs figure,.rb-ep li"),{st:24,s:".7"});
   else if(m==="rgtravel"&&sel&&sel!==P.sel){bnRow(document.querySelectorAll(".rm-qr,.rm-pump,.rm-fa span"),{st:46,w:110,s:".9"});}
   if(UI.tab!==P.tab&&P.tab){const e=document.querySelector(`nav.tabs [data-act="tab"][data-v="${UI.tab}"]`);if(e)mcAnim(e.querySelector("svg,img,canvas,i")||e,[{translate:"0 0",scale:"1"},{translate:"0 -7px",scale:"1.14",offset:.35},{translate:"0 1px",scale:".95",offset:.65},{translate:"0 0",scale:"1"}],{duration:340,easing:"ease-out"});}
   P={c,m,sel,tab:UI.tab,rb:UI.rgBk};}catch(e){console.warn("bounce",e);}return r;};}
