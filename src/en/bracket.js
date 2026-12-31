/* ================= v1.91.623 (Man, 31 Dec 2026, 12:22): "make the Death Match page look and move like a real event, with a beautiful effect when someone moves up" =================
   One stage for every eight-woman knockout (Death Match, belt tournaments, the quick-mode qualifiers). The two halves of the draw face each other and the champion's place is in the middle:
   four faces, then [semi, final, semi] on one line, the trophy, and the same again mirrored. On a wide screen the stage lies on its side.
   When somebody has just won: the loser goes grey, the line lights up in the winner's colour and her picture rides along it into the next place, lands with sparks; the champion lands in the middle under the lights.
   Only what is new since the page was last open is played, one tap on the stage skips it, and with "reduce motion" nothing moves. No rule, draw or result is touched here. */
const BRK={cur:null};
const brkWide=()=>innerWidth>innerHeight*1.15;
/* places in per cent of the stage: round 0-3, place 0-7 (upright; on its side x and y change over) */
const BRK_P=[[[12.5,13],[37.5,13],[62.5,13],[87.5,13],[12.5,87],[37.5,87],[62.5,87],[87.5,87]],[[25,33],[75,33],[25,67],[75,67]],[[50,33],[50,67]],[[50,50]]];
const BRK_W=[[[17,12.5],[17,37.5],[17,62.5],[17,87.5],[83,12.5],[83,37.5],[83,62.5],[83,87.5]],[[32,25],[32,75],[68,25],[68,75]],[[32,50],[68,50]],[[50,50]]];
const brkAt=(r,i,w)=>(w?BRK_W:BRK_P)[r][i];
/* the way from a place to the next one, corner by corner */
function brkPath(r,i,w,W,H){const a=brkAt(r,i,w),b=brkAt(r+1,i>>1,w),P=p=>[p[0]*W/100,p[1]*H/100],A=P(a),B=P(b);if(r)return [A,B];
  if(w){const m=A[0]+(B[0]-A[0])*.62;return [A,[m,A[1]],[m,B[1]],B];}const m=A[1]+(B[1]-A[1])*.56;return [A,[A[0],m],[B[0],m],B];}
const brkLen=L=>{let s=0;for(let i=1;i<L.length;i++)s+=Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]);return s;};
function brkOn(L,u){let d=brkLen(L)*u;for(let i=1;i<L.length;i++){const k=Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]);if(d<=k||i===L.length-1){const q=k?Math.min(1,d/k):1;return [L[i-1][0]+(L[i][0]-L[i-1][0])*q,L[i-1][1]+(L[i][1]-L[i-1][1])*q];}d-=k;}return L[0];}
const brkE=u=>u<=0?0:u>=1?1:u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;
const brkCol=id=>{const f=G.F[id];return f&&/^#[0-9a-f]{6}$/i.test(f.color||"")?f.color:"#ffd34a";};
const brkPlace=(D,r,id)=>r?D.w[r-1].indexOf(id):D.slots.indexOf(id);
/* a face for everybody: painted portrait for the known girls, the head of her own sprite for the others */
const brkFace=f=>f.canon||f.id==="pailin"?`<img src="${faceSrc(f.id,"happy")}" alt="">`:`<canvas width="112" height="112" data-brkf="${f.id}"></canvas>`;
function brkHTML(D,o){const w=brkWide(),mine=o.mine||dmMine,rm=JUICE_RM(),key=[o.k,D.absWeek!=null?D.absWeek:D.wk,D.slots.join()].join(":");
  const S=UI.brk&&UI.brk.key===key?UI.brk:(UI.brk={key,s:{},first:1}),L=r=>r?D.w[r-1]:D.slots,nx=dmNextMatch()||[];
  /* what is new, in the order it is told */
  const ev=[];let t=S.first&&!D.w[0].length?1150:380;for(let r=1;r<4;r++)(D.w[r-1]||[]).forEach((id,i)=>{if(!G.F[id]||S.s[r+":"+id])return;const me=mine(id),d=r===3?1000:me?720:460;ev.push({r,i,id,me,t0:t,d,from:brkPlace(D,r-1,id)});t+=r===3?d:me?d*.8:260;});
  const last=ev[ev.length-1],end=rm?0:ev.length?last.t0+last.d+(last.r===3?700:250):S.first?1150:0,evOf=(r,id)=>ev.find(e=>e.r===r&&e.id===id);
  const lost=(id,r)=>{const src=L(r),i=src.indexOf(id);return r<3&&i>=0&&(D.w[r]||[]).length*2>i&&!(D.w[r]||[]).includes(id);};
  const node=(r,i)=>{const id=L(r)[i],f=id&&G.F[id],p=brkAt(r,i,w),st=`left:${p[0]}%;top:${p[1]}%;`;
    const pair=r<3&&nx.length&&r===D.r+1&&i===D.w[D.r].length,hole=`<div class="brk-n r${r} tbd${pair?" vs":""}" style="${st}">${pair?"<b>VS</b>":""}</div>`;
    if(!f)return hole;
    const e=evOf(r,id),lo=lost(id,r),le=lo&&evOf(r+1,L(r)[i^1]),me=mine(id),on=!D.done&&nx.includes(id)&&r===D.r;
    return (e&&!rm&&r<3?hole:"")+`<div class="brk-n r${r}${me?" me":""}${lo?le&&!rm?" out":" out was":""}${on?" on":""}${r===3?" champ":""}${e&&!rm?" fly":""}${S.first&&!r?" drop":""}" data-r="${r}" data-i="${i}" style="${st}--c:${brkCol(id)};--ld:${le&&!rm?le.t0:0}ms;--dd:${i*85}ms"><span>${brkFace(f)}</span>${r===0||r===3?`<b>${esc((f.canon?f.name:String(f.name).split(" ")[0])+(id===o.crown?" ♛":""))}</b>`:""}${e&&me&&r<3&&!rm?`<i class="brk-ok" style="--d:${e.t0+e.d} ms">Through!</i>`:""}</div>`;};
  BRK.next={D,S,ev,end,w,mine,key,nx:nx.slice(),rm,first:S.first&&!rm};setTimeout(brkBind,0);
  return `<h2 class="brk-h">${o.title}</h2><p class="meta brk-m">${o.sub}</p><div class="brk${w?" wide":""}${D.done?" done":""}" data-act="brkskip" style="--bg:url(${ASSET}${o.bg})"><canvas class="brk-c"></canvas>${[0,1,2,3].map(r=>Array.from({length:[8,4,2,1][r]},(_,i)=>node(r,i)).join("")).join("")}<canvas class="brk-c top"></canvas></div><div class="brk-f${end?" wait":""}" style="--d:${Math.max(0,end-250)}ms">${o.foot}</div>`;}
/* a trophy, 15×17 cells */
const BRK_CUP=["...ooooooooo...",".oooyywwyyyooo.","oyoyywyyyyyoyoo","oyoyywyyyydoyo.","oyoyywyyyydoyo.",".oyoywyyydoyo..","..oooyyydooo...","....oyyydo.....",".....oydo......","......oyo......","......oyo......",".....oyydo.....","....ooooooo....","...obbbbbbbo...","...obrrrrrbo...","...obbbbbbbo...","...ooooooooo..."];
const BRK_CC={o:"#3a1d06",y:"#ffc936",w:"#fff6cf",d:"#d98a16",b:"#5a2a3a",r:"#e23b4e"};
function brkBind(){const N=BRK.next,box=document.querySelector(".modal .brk");if(!N||!box)return;BRK.next=null;const S=N.S,cvs=box.querySelectorAll(".brk-c"),W=box.clientWidth,H=box.clientHeight,q=2,cw=Math.ceil(W/q),ch=Math.ceil(H/q),X=[...cvs].map(c=>{c.width=cw;c.height=ch;return c.getContext("2d");});
  const T={N,box,W,H,q,X,t0:performance.now(),sp:[],hit:{},over:!N.end,N0:0};BRK.cur=T;S.first=0;N.ev.forEach(e=>S.s[e.r+":"+e.id]=1);
  for(const e of N.ev){e.path=brkPath(e.r-1,e.from,N.w,W,H);e.el=box.querySelector(`.brk-n[data-r="${e.r}"][data-i="${e.i}"]`);
    if(N.rm||!e.el||!e.el.animate)continue;const B=e.path[e.path.length-1],K=[];for(let k=0;k<=16;k++){const u=k/16,p=brkOn(e.path,brkE(u));K.push({transform:`translate(calc(-50% + ${(p[0]-B[0]).toFixed(1)}px),calc(-50% + ${(p[1]-B[1]).toFixed(1)}px)) scale(${(e.r===3?.62+.38*u:1+.16*Math.sin(u*Math.PI)).toFixed(3)})`});}
    e.an=e.el.animate(K,{duration:e.d,delay:e.t0,fill:"backwards"});e.vis=e.el.animate([{opacity:0},{opacity:0}],{duration:e.t0,fill:"none"});}
  if(!N.rm)N.ev.forEach(e=>{const s=e.from!=null&&box.querySelector(`.brk-n[data-r="${e.r-1}"][data-i="${e.from}"]`);if(s&&s.animate)s.animate([{filter:"brightness(1)"},{filter:"brightness(2.1)",offset:.35},{filter:"brightness(1)"}],{duration:420,delay:Math.max(0,e.t0-260)});});
  let lt=0,n=0;const fn=t=>{if(!box.isConnected){LOOPS.delete(fn);if(BRK.cur===T)BRK.cur=null;return;}if(t-lt<30)return;lt=t;brkPaint(T,performance.now()-T.t0,t);if(!(n++%5))brkFaces(box,t);};LOOPS.add(fn);startLoops();brkFaces(box,0);brkPaint(T,0,0);
  if(N.first)for(let i=0;i<8;i+=2)setTimeout(()=>{if(box.isConnected&&!T.over)try{AU.sfx("pop");}catch(e){}},120+i*85);}
function brkFaces(box,t){box.querySelectorAll("canvas[data-brkf]").forEach(c=>{const f=G.F[c.dataset.brkf];if(!f)return;const x=c.getContext("2d"),h=c.width*2.35;x.clearRect(0,0,c.width,c.height);x.imageSmoothingEnabled=false;try{drawFrame(x,sheetFor(f),ROW.idle,Math.floor(t/300)%4,c.width*.5,c.height*.08+h*.86,h,false);}catch(e){}});}
/* everything still running is finished at once */
function brkSkip(){const T=BRK.cur;if(!T||T.over)return false;T.t0-=T.N.end;T.over=1;T.box.querySelectorAll(".brk-n").forEach(n=>{if(n.getAnimations)n.getAnimations({subtree:true}).forEach(a=>{try{a.finish();}catch(e){}});});const f=T.box.nextElementSibling;if(f)f.classList.remove("wait");return true;}
ACT.brkskip=()=>{brkSkip();};
function brkBurst(T,x,y,c,n,k){for(let i=0;i<n;i++){const a=i/n*Math.PI*2+Math.random()*.5,v=(26+Math.random()*52)*k;T.sp.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-14*k,l:.45+Math.random()*.4,m:0,c:i%3?c:"#fff6cf",g:70});}T.ring=(T.ring||[]).concat([{x,y,c,m:0,k}]);}
function brkPaint(T,ms,t){const {N,X,q,W,H}=T,x=X[0],y=X[1],cw=x.canvas.width,ch=x.canvas.height,D=N.D,dt=Math.min(.06,Math.max(0,(ms-(T.pm||0))/1000));T.pm=ms;x.clearRect(0,0,cw,ch);y.clearRect(0,0,cw,ch);if(ms>=N.end)T.over=1;
  const champ=D.w[2][0],ce=N.ev.find(e=>e.r===3),cu=champ?ce&&!N.rm?Math.max(0,Math.min(1,(ms-ce.t0-ce.d*.8)/500)):1:0,cx=cw/2,cy=ch/2,rm=N.rm;
  /* the lights over the middle */
  x.globalCompositeOperation="lighter";const beam=(bx,sw,a,c)=>{const g=x.createLinearGradient(bx,0,cx,cy);g.addColorStop(0,c+Math.round(a*255).toString(16).padStart(2,"0"));g.addColorStop(1,c+"00");x.fillStyle=g;x.beginPath();x.moveTo(bx-3,-2);x.lineTo(bx+3,-2);x.lineTo(cx+sw+22,cy+26);x.lineTo(cx+sw-22,cy+26);x.fill();};
  const sway=rm?0:Math.sin(t/1700)*9;beam(cw*.22,sway,.3+cu*.25,"#7a5cff");beam(cw*.78,-sway,.3+cu*.25,"#ff4f7a");beam(cw*.5,0,.2+cu*.35,"#ffd34a");x.globalCompositeOperation="source-over";
  if(cu>0){const n=14,R=Math.max(cw,ch)*.62*brkE(cu);x.save();x.translate(cx,cy);x.rotate(rm?0:t/5200);for(let i=0;i<n;i++){x.rotate(Math.PI*2/n);const g=x.createLinearGradient(0,0,0,-R);g.addColorStop(0,"rgba(255,211,74,.42)");g.addColorStop(1,"rgba(255,211,74,0)");x.fillStyle=g;x.beginPath();x.moveTo(0,0);x.lineTo(-R*.09,-R);x.lineTo(R*.09,-R);x.fill();}x.restore();}
  /* lines: the draw first, then what has been won */
  const seg=(L,u,c,wd)=>{x.strokeStyle=c;x.lineWidth=wd;x.lineJoin="miter";x.lineCap="square";x.beginPath();let d=brkLen(L)*u;x.moveTo(L[0][0]/q,L[0][1]/q);for(let i=1;i<L.length&&d>0;i++){const k=Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]),z=k?Math.min(1,d/k):1;x.lineTo((L[i-1][0]+(L[i][0]-L[i-1][0])*z)/q,(L[i-1][1]+(L[i][1]-L[i-1][1])*z)/q);d-=k;}x.stroke();};
  const P=T.P||(T.P=[8,4,2].map((n,r)=>Array.from({length:n},(_,i)=>brkPath(r,i,N.w,W,H)))),iu=N.first?brkE(Math.max(0,Math.min(1,(ms-520)/560))):1;
  if(iu>0){P.forEach(R=>R.forEach(L=>seg(L,iu,"#07040f",5)));P.forEach(R=>R.forEach(L=>seg(L,iu,"#54457f",2)));}
  /* the bout that comes next breathes */
  if(!D.done&&N.nx.length&&T.over){const a=rm?.6:.35+.35*Math.sin(t/260);for(const id of N.nx){const i=brkPlace(D,D.r,id);if(i<0)continue;x.globalAlpha=a;seg(P[D.r][i],1,"#ffd34a",2);x.globalAlpha=1;}}
  const won=[];for(let r=0;r<3;r++)(D.w[r]||[]).forEach((id,m)=>{const i=brkPlace(D,r,id);if(i<0||!G.F[id])return;const e=N.ev.find(v=>v.r===r+1&&v.id===id),u=e&&!rm?brkE((ms-e.t0)/e.d):1;if(u<=0)return;won.push({L:P[r][i],u,e,id,me:N.mine(id),out:r<2&&D.w[r+1].length*2>m&&!D.w[r+1].includes(id)});});
  won.sort((a,b)=>(a.me?1:0)-(b.me?1:0));for(const o of won){const c=o.me?"#ffc22e":brkCol(o.id);x.globalAlpha=o.out&&!o.me?.45:1;seg(o.L,o.u,"#07040f",7);seg(o.L,o.u,c,4);seg(o.L,o.u,o.me?"#fff3b8":"#ffffff",1);x.globalAlpha=1;
    if(o.u<1&&!T.over){const p=brkOn(o.L,o.u),k=o.me||o.e.r===3?3:1;for(let i=0;i<k;i++)T.sp.push({x:p[0]/q+(Math.random()-.5)*10,y:p[1]/q+(Math.random()-.5)*10,vx:(Math.random()-.5)*16,vy:(Math.random()-.5)*16,l:.4+Math.random()*.3,m:0,c:Math.random()<.4?"#fff6cf":c,g:14});}
    /* a light keeps running along our own road */
    else if(o.me&&!rm&&!o.out){const u=(t/1500+o.L[0][0]*.01)%1,p=brkOn(o.L,u);x.fillStyle="#fff";x.fillRect(Math.round(p[0]/q)-1,Math.round(p[1]/q)-1,3,3);}}
  /* landings */
  for(const e of N.ev){if(T.hit[e.r+e.id]||ms<e.t0+e.d*.93)continue;T.hit[e.r+e.id]=1;if(rm||ms>e.t0+e.d+400)continue;const p=e.path[e.path.length-1],c=e.me?"#ffc22e":brkCol(e.id);brkBurst(T,p[0]/q,p[1]/q,c,e.r===3?46:e.me?26:12,e.r===3?1.7:e.me?1.15:.7);
    if(e.r===3)for(let i=0;i<(e.me?90:36);i++)T.sp.push({x:Math.random()*cw,y:-Math.random()*50,vx:(Math.random()-.5)*14,vy:28+Math.random()*34,l:2.2+Math.random()*1.4,m:0,c:["#ffd34a","#ff5f7f","#5fd0ff","#7be08a","#fff"][i%5],g:4,cf:1});
    if(!T.over||e.r===3){T.box.classList.remove("hit","hit2");void T.box.offsetWidth;T.box.classList.add(e.me||e.r===3?"hit":"hit2");}
    try{AU.sfx(e.r===3&&e.me?"champ":e.me||e.r===3?"kd":"pop");}catch(z){}if(e.me&&typeof buzz==="function")buzz(e.r===3?[40,60,40]:[25]);}
  if(T.ring)T.ring=T.ring.filter(r=>{r.m+=dt*2.6;if(r.m>=1)return false;y.globalAlpha=1-r.m;y.strokeStyle=r.c;y.lineWidth=3*(1-r.m)+1;y.beginPath();y.arc(r.x,r.y,(12+44*r.m)*r.k*.8,0,7);y.stroke();y.globalAlpha=1;return true;});
  /* the trophy waits in the middle until somebody takes its place */
  if(cu<=0||cu<1&&ce&&ms<ce.t0+ce.d*.7){const s=2,bx=Math.round(cx-15*s/2),by=Math.round(cy-17*s/2+(rm?0:Math.sin(t/520)*1.5));x.fillStyle="rgba(7,4,15,.55)";x.beginPath();x.ellipse(cx,cy+18,20,5,0,0,7);x.fill();BRK_CUP.forEach((l,j)=>{for(let i=0;i<15;i++){const c=BRK_CC[l[i]];if(c){x.fillStyle=c;x.fillRect(bx+i*s,by+j*s,s,s);}}});
    if(!rm){const k=(t%2600)/2600;if(k<.16){const g=k/.16,sx=cx+8,sy=by+6,z=Math.round(6*Math.sin(g*Math.PI));x.fillStyle="#fff";x.fillRect(sx-z,sy,z*2+1,1);x.fillRect(sx,sy-z,1,z*2+1);}}}
  T.sp=T.sp.filter(s=>{s.m+=dt;if(s.m>=s.l)return false;s.vy+=s.g*dt;s.x+=s.vx*dt+(s.cf?Math.sin(s.m*7+s.vx)*.4:0);s.y+=s.vy*dt;const k=1-s.m/s.l,z=s.cf?2:k>.5?2:1;y.globalAlpha=Math.min(1,k*2);y.fillStyle=s.c;y.fillRect(Math.round(s.x),Math.round(s.y),z,s.cf&&Math.sin(s.m*9)>0?1:z);y.globalAlpha=1;return true;});}
if(typeof window!=="undefined")window.addEventListener("resize",()=>{if(UI.modal&&UI.modal.type==="dm"&&document.querySelector(".modal .brk")){clearTimeout(BRK.rz);BRK.rz=setTimeout(()=>{if(UI.modal&&UI.modal.type==="dm"&&!UI.fight)render();},160);}});
