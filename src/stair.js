/* ================= The winding stair of Grandpa Chai's dream (Man, 31 Dec 2026: "when they climb to the next ring, let them run up a spiral staircase"; "make it fun and pretty") =================
   One canvas behind the whole window. A pillar with steps winding round it: the camp runs to the left, disappears behind the pillar, comes round on the right and arrives on the next ring,
   picking up the stars that lie on the steps. The stair is painted once per time of Grandpa's life on a coarse grid (2 px), so it has the grain of the pictures behind it; after that a frame is a few copies.
   ST keeps everything between two renders of the window: the game rebuilds its HTML, the picture goes on where it was.
   stPlay(events, done) runs the bouts that were just decided · stSync() is called after every render. When Man's own stair pictures come, only stArt() changes. */
const ST={cv:null,t0:0,at:0,cam:null,ev:null,art:{},sz:null,pt:[],star:[],fly:[],foe:null,free:null,big:0,hopId:null,hopT:0};
const ST_PX=2,ST_U0=.1,ST_N=14,ST_TILT=.27;
/* the five looks: step top, its light edge, riser, dark line; landing pattern; pillar; lamp; what stands on the outer posts */
const ST_TH=[
 {a:"#b67a42",b:"#e2ab68",c:"#7b4726",k:"#33190f",dr:["#b8323f","#f3e3c4"],p:["#8a5630","#a66b3c","#5c341c"],lamp:"255,176,84",post:"lan"},
 {a:"#c08659",b:"#e6b98a",c:"#87513a",k:"#34201c",dr:["#2f8a57","#e9c04a"],p:["#a4603f","#bd7a52","#6e3c2b"],lamp:"255,206,120",post:"flag"},
 {a:"#b83246",b:"#ee7a72",c:"#741a33",k:"#2a0c20",dr:["#f0b93e","#7a2ad0"],p:["#a8203a","#cf3d4c","#66102b"],lamp:"255,120,90",post:"red"},
 {a:"#74513c",b:"#b98a5c",c:"#462c24",k:"#1c100f",dr:["#c8303e","#f4eee0"],p:["#5a3a2b","#75503a","#33201a"],lamp:"255,226,150",post:"spot"},
 {a:"#f0dcae",b:"#fffbe6",c:"#cf9a45",k:"#7a4d28",dr:["#f7cf62","#fff3cd"],p:["#f3e2ba","#fff7dc","#c99a52"],lamp:"255,232,160",post:"lotus"}];
const stCalm=()=>typeof ffCalm==="function"?ffCalm():!!(typeof RM!=="undefined"&&RM&&RM.matches);
const stE=k=>k<0?0:k>1?1:k*k*(3-2*k),stOut=k=>1-Math.pow(1-clamp(k,0,1),3);
/* a filled shape on the coarse grid: whole cells only, colour by place */
function stFill(x,P,col){let y0=1e9,y1=-1e9;for(const p of P){y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);}
  for(let y=Math.floor(y0);y<=Math.ceil(y1);y++){const c=y+.5,X=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];if((a[1]<=c)!==(b[1]<=c))X.push(a[0]+(c-a[1])*(b[0]-a[0])/(b[1]-a[1]));}
    X.sort((a,b)=>a-b);for(let i=0;i+1<X.length;i+=2){const l=Math.round(X[i]),r=Math.round(X[i+1]);if(typeof col==="string"){x.fillStyle=col;x.fillRect(l,y,Math.max(1,r-l),1);}else for(let q=l;q<Math.max(l+1,r);q++){x.fillStyle=col(q,y);x.fillRect(q,y,1,1);}}}}
/* where a place on the stair is: u from 0 (this landing) to 1 (the next one), r = distance from the pillar; flat on the landings */
const stRise=u=>Math.pow(clamp((u-ST_U0)/(1-2*ST_U0),0,1),1.32); /* gentle at first, steeper at the end: so the steps on the right are not hidden under the next ring */
const stPos=(S,u,r,h)=>{const a=Math.PI/2+u*Math.PI*2;return [r*Math.cos(a),(h==null?-S.P*stRise(u):-h)+r*S.T*Math.sin(a)];};
function stSizes(W,H,side){const fw=side?W-side:W,ch=clamp(Math.min(fw*.225,H*.135),66,118),P=Math.round(ch*2/2)*2,R=Math.round(Math.min(fw*.335,ch*1.75));return {W,H,side,ch,P,R,r0:Math.round(R*.4),R2:Math.round(R*1.114),R3:Math.round(R*1.229),T:ST_TILT*(P/400)/(R/350)};} /* the painted stairs are 400 high and 350 wide: the tilt follows when they are stretched to a window */
/* paint one look: steps behind the pillar, steps in front, a landing, a piece of the pillar */
/* Man's painted pieces (Codex, 31 Dec): one picture per time with the back steps, the front steps and the landing under one another, and a pillar that repeats upwards. Until they are loaded the drawn ones below stand in */
const ST_CUT={back:[0,0,916,536],front:[0,536,916,536],land:[0,1072,916,198]};
function stPics(k,A,S){const im=img(`dream_stair_${k+1}.webp`),pl=img(`dream_pillar_${k+1}.webp`);if(!(im.complete&&im.naturalWidth&&pl.complete&&pl.naturalWidth))return A;const d=ST.d||1,sx=S.R/350,sy=S.P/400,q=im.naturalWidth/916,mk=(w,h,f)=>{const c=document.createElement("canvas");c.width=Math.round(w*d);c.height=Math.round(h*d);const x=c.getContext("2d");x.imageSmoothingQuality="high";f(x,c.width,c.height);return c;},cut=n=>{const [X,Y,W,H]=ST_CUT[n];return mk(W*sx,H*sy,(x,w,h)=>x.drawImage(im,X*q,Y*q,W*q,H*q,0,0,w,h));};
  return {...A,back:cut("back"),front:cut("front"),land:cut("land"),pil:mk(S.r0*2,S.P+1,(x,w,h)=>x.drawImage(pl,0,0,w,h)),w:916*sx,h:536*sy,cx:458*sx,cy:468*sy,ly:20*sy,lh:198*sy,lamps:ST_LAMP.map(([X,Y,b])=>({x:X*sx,y:Y*sy,b})),pic:1};}
/* the tips of the posts in the painted picture, measured from the middle of the landing below */
const ST_LAMP=(()=>{const L=[],G0={P:400,T:ST_TILT};for(let i=1;i<ST_N;i+=3){const m=ST_U0+(1-2*ST_U0)*(i+.5)/ST_N,z=Math.sin(Math.PI/2+m*Math.PI*2);if(z>=.25)continue;const [a,b]=stPos(G0,m,390,400*stRise(m));L.push([a,b-38,z<0?.8:1]);}return L;})();
const stArt=k=>{const S=ST.sz,key=k+":"+S.P+":"+S.R,a=ST.art[key]||(ST.art[key]=stDraw(k));if(a.pic)return a;const b=stPics(k,a,S);if(b!==a)ST.art[key]=b;return b;};
function stDraw(k){const S=ST.sz;const T=ST_TH[k],q=ST_PX,p=S.P/q,r0=S.r0/q,R2=S.R2/q,R3=S.R3/q,w=Math.ceil(R3+14)*2,pad=34,h=Math.ceil(p)+pad*2,L={P:p,T:S.T},mk=(W,H)=>{const c=document.createElement("canvas");c.width=W;c.height=H;return c;};
  const cx=w/2,cy=h-pad,pt=(u,r,hh)=>{const [a,b]=stPos(L,u,r,hh);return [cx+a,cy+b];},rnd=drRng(97+k*31),lamps=[];
  const back=mk(w,h),front=mk(w,h),bx=back.getContext("2d"),fx=front.getContext("2d");
  const N=ST_N,st=[];for(let i=0;i<N;i++){const u0=ST_U0+(1-2*ST_U0)*i/N,u1=ST_U0+(1-2*ST_U0)*(i+1)/N,m=(u0+u1)/2;st.push({i,u0,u1,m,hh:p*stRise((u0+u1)/2),z:Math.sin(Math.PI/2+m*Math.PI*2)});}
  st.sort((a,b)=>a.z-b.z);
  for(const s of st){const x=s.z<0?bx:fx,j=.94+rnd()*.12,mid=pt(s.m,R2,s.hh),lum=s.z<0?.74:1,top=stMix(T.a,"#120820",1-lum*j),lite=stMix(T.b,"#120820",1-lum),ris=stMix(T.c,"#120820",1-lum);
    const A=pt(s.u0,r0,s.hh),B=pt(s.u1,r0,s.hh),C=pt(s.u1,R2,s.hh),D=pt(s.u0,R2,s.hh),M=pt(s.m,R2+1,s.hh),th=5;
    if(s.z>=-.35){stFill(x,[D,M,C,[C[0],C[1]+th+1],[M[0],M[1]+th+1],[D[0],D[1]+th+1]],T.k);stFill(x,[D,M,C,[C[0],C[1]+th],[M[0],M[1]+th],[D[0],D[1]+th]],ris);}
    else stFill(x,[[A[0],A[1]+3],[B[0],B[1]+3],B,A],T.k);
    stFill(x,[A,B,C,M,D],(X,Y)=>(X*3+Y*7+s.i*5)%23===0?ris:top);
    /* the light edge of the tread, on the side one steps on */
    stLine(x,D,A,T.k);stLine(x,[D[0],D[1]-1],[A[0],A[1]-1],lite);if(s.z>=-.35){stLine(x,D,M,lite);stLine(x,M,C,lite);}
    if(s.z<.25&&s.i%3===1)stPost(x,mid,T,k,lamps,s.z<0?.8:1);}
  /* the landing */
  const land=mk(w,Math.ceil(R3*S.T)+40),lx=land.getContext("2d"),ly=10,lp=(u,r)=>{const a=Math.PI/2+u*Math.PI*2;return [cx+r*Math.cos(a),ly+r*S.T*Math.sin(a)];},edge=[];for(let i=0;i<=16;i++)edge.push(lp(-.115+.23*i/16,R3));const inn=[];for(let i=16;i>=0;i--)inn.push(lp(-.115+.23*i/16,r0*.9));
  const th=8;stFill(lx,[...edge,...edge.slice().reverse().map(a=>[a[0],a[1]+th+1])],T.k);stFill(lx,[...edge,...edge.slice().reverse().map(a=>[a[0],a[1]+th])],(X,Y)=>T.c);
  stFill(lx,[...edge,...inn],(X,Y)=>{const g=Math.floor((X-cx)/5);return ((X-cx)%5+5)%5===0?T.c:k===1&&(Y%4===0)?T.c:(g*13+Y)%17===0?T.b:T.a;});
  for(let i=0;i<16;i++)stLine(lx,edge[i],edge[i+1],T.b);
  /* cloth swags on its front edge */
  for(let i=0;i<edge.length-1;i++){const a=edge[i],b=edge[i+1],n=Math.max(1,Math.round(Math.abs(b[0]-a[0])));for(let q2=0;q2<n;q2++){const X=Math.round(a[0]+(b[0]-a[0])*q2/n),Y=Math.round(a[1]+(b[1]-a[1])*q2/n),v=((X-cx)%14+14)%14/14,d=3+Math.round(4*Math.sin(v*Math.PI));lx.fillStyle=T.dr[0];lx.fillRect(X,Y+2,1,d);lx.fillStyle=T.dr[1];lx.fillRect(X,Y+2+d,1,1);if(v<.08){lx.fillStyle=T.dr[1];lx.fillRect(X,Y+2,1,4);}}}
  /* the pillar, one storey */
  const pil=mk(r0*2|0,p|0),px=pil.getContext("2d"),W2=pil.width,H2=pil.height;
  for(let X=0;X<W2;X++){const v=(X+.5)/W2*2-1,sh=Math.sqrt(1-v*v),l=clamp(.35+sh*.65-(v>0?v*.28:0),.2,1);for(let Y=0;Y<H2;Y++){px.fillStyle=stPil(k,T,X,Y,v,W2,H2,l);px.fillRect(X,Y,1,1);}}
  return {back,front,land,pil,w:w*q,h:h*q,cx:cx*q,cy:cy*q,ly:ly*q,lh:land.height*q,lamps:lamps.map(l=>({x:(l.x-cx)*q,y:(l.y-cy)*q,b:l.b})),T};}
const stHex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const stMix=(a,b,k)=>{const A=stHex(a),B=stHex(b);return "#"+A.map((v,i)=>clamp(Math.round(v+(B[i]-v)*clamp(k,-.2,1)),0,255).toString(16).padStart(2,"0")).join("");};
function stLine(x,a,b,c){x.fillStyle=c;const n=Math.max(1,Math.ceil(Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]))));for(let i=0;i<=n;i++)x.fillRect(Math.round(a[0]+(b[0]-a[0])*i/n),Math.round(a[1]+(b[1]-a[1])*i/n),1,1);}
/* posts on the outer rim: paper lanterns, four-school flags, round red lanterns, ring lamps, lotus lights */
function stPost(x,m,T,k,lamps,b){const X=Math.round(m[0]),Y=Math.round(m[1]),R=(c,a,d,w,h)=>{x.fillStyle=c;x.fillRect(X+a,Y+d,w,h);};
  if(T.post==="lan"){R(T.k,-1,-15,3,15);R(T.b,0,-15,1,15);R(T.k,-4,-24,9,10);R("#ffd68a",-3,-23,7,8);R("#fff2c4",-1,-22,3,6);R("#c43a3a",-3,-23,7,1);R("#c43a3a",-3,-16,7,1);lamps.push({x:X,y:Y-19,b});}
  else if(T.post==="flag"){const C=["#2f8a57","#3a62c8","#e9b93c","#c8303e"][(lamps.length)%4];R(T.k,-1,-26,3,26);R("#e2b98a",0,-26,1,26);R(T.k,1,-27,10,12);R(C,2,-26,8,10);R("#ffe9a0",4,-23,4,1);R("#ffe9a0",5,-24,2,4);lamps.push({x:X,y:Y-20,b:b*.35});}
  else if(T.post==="red"){R("#f0b93e",-1,-13,3,13);R(T.k,-5,-24,11,11);R("#e23b4e",-4,-23,9,9);R("#ff8a72",-2,-22,3,7);R("#f0b93e",-2,-25,5,2);R("#f0b93e",-2,-14,5,2);lamps.push({x:X,y:Y-19,b});}
  else if(T.post==="spot"){R("#1c100f",-1,-20,3,20);R("#8a93a5",0,-20,1,20);R("#1c100f",-4,-25,9,7);R("#aab2c2",-3,-24,7,3);R("#fff3c0",-3,-21,7,2);lamps.push({x:X,y:Y-19,b:b*1.1});}
  else{R("#c99a52",-1,-12,3,12);R("#fffbe6",-5,-17,11,4);R("#ffd98a",-3,-20,7,4);R("#fff",-1,-22,3,3);lamps.push({x:X,y:Y-18,b:b*1.1});}}
function stPil(k,T,X,Y,v,W,H,l){const [m,li,dk]=T.p,s=c=>stMix(c,"#160a26",(1-l)*.86);
  if(k===0){const r=(Y+Math.round(v*v*3))%H;if(r>H*.12&&r<H*.12+11){return ((Y+X)%4<1)?s("#8a6a3a"):s("#e6c88a");}if(r===Math.round(H*.12)||r===Math.round(H*.12)+11)return s(dk);return ((X*7+((Y/9)|0)*3)%11<2)?s(dk):(X*5+((Y/14)|0))%7===0?s(li):s(m);}
  if(k===1){const bh=8,row=(Y/bh)|0,o=row%2?5:0;if(Y%bh===0||(X+o)%10===0)return s(dk);const c=Math.abs(v)<.44&&Y>H*.2&&Y<H*.74;if(c){const e=Y>H*.74-4+Math.abs(v)*6;if(e)return s("#e9c04a");if(Math.abs(v)>.39)return s("#e9c04a");const d=Math.abs(v)*18+Math.abs(Y-H*.46)*.55;return d<7&&d>4.4?s("#ffe9a0"):s("#2f8a57");}return (row*7+X)%13===0?s(li):(row*3+((X+o)/10|0))%5===0?s("#8f7a4a"):s(m);}
  if(k===2){const r=Y%Math.round(H/3);if(r<3)return s(r===1?"#fff0b0":"#f0b93e");const d=Math.abs(v)*16+Math.abs(r-H/6)*.8;if(d<9&&d>6.6)return s("#f0b93e");if(d<3)return s("#ffe08a");return X%9===0?s(dk):s(m);}
  if(k===3){const r=Y%H,a=[["#c8303e",.18],["#f4eee0",.25],["#3a62c8",.32]].find(q=>r>=H*q[1]&&r<H*q[1]+4);if(a)return (X+Y)%6===0?s("#d8d0c0"):s(a[0]);if(r>H*.55&&r<H*.78&&Math.abs(v)<.5){if(r<H*.55+2||r>H*.78-2||Math.abs(v)>.45)return s("#f0b93e");const d=Math.abs(v)*22+Math.abs(r-H*.665)*.9;return d<6&&d>3?s("#ffe08a"):s("#7a1f2c");}return ((X*5+((Y/16)|0)*7)%12<2)?s(dk):(X*3+((Y/11)|0))%9===0?s(li):s(m);}
  const r=Y%H,z=Math.abs(((X/W*4)%1)-.5)*2;if(r>H*.08&&r<H*.08+12){const p=(r-H*.08)/12;return z<1-p?s("#ffd76a"):s("#fff7dc");}if(r>H*.08+12&&r<H*.08+14)return s("#c98a3a");if(r>H*.6&&r<H*.6+3)return s("#f0b93e");return X%8===0?s(dk):s(m);}
/* ---------- pictures used while running ---------- */
let ST_GLOW=null;function stGlow(){if(ST_GLOW)return ST_GLOW;const c=document.createElement("canvas");c.width=c.height=64;const x=c.getContext("2d"),g=x.createRadialGradient(32,32,1,32,32,32);g.addColorStop(0,"rgba(255,255,255,.95)");g.addColorStop(.25,"rgba(255,220,150,.5)");g.addColorStop(1,"rgba(255,190,90,0)");x.fillStyle=g;x.fillRect(0,0,64,64);return ST_GLOW=c;}
/* a pixel star, three looks: lit, waiting, lost */
const ST_STAR=["......k......",".....kGk.....",".....kGk.....","....kGwgk....","kkkkkGwgkkkkk","kGGGGwwggggok",".kGgwwwgggok.","..kGwwwggok..","..kGgwggggk..",".kGggggggook.",".kGgokkkoook.",".kook...kook.",".kkk.....kkk."];
const ST_SC=[{},{k:"#5a2c08",G:"#fff0a0",g:"#ffc93c",w:"#ffffff",o:"#e08a1c"},{k:"rgba(255,240,200,.9)",G:"rgba(20,10,40,.6)",g:"rgba(20,10,40,.6)",w:"rgba(20,10,40,.6)",o:"rgba(20,10,40,.6)"},{k:"rgba(30,16,50,.75)",G:"rgba(120,110,140,.55)",g:"rgba(120,110,140,.55)",w:"rgba(120,110,140,.55)",o:"rgba(120,110,140,.55)"}];
const ST_SI={};function stStarImg(m){if(ST_SI[m])return ST_SI[m];const c=document.createElement("canvas");c.width=c.height=13;const x=c.getContext("2d");ST_STAR.forEach((r,Y)=>[...r].forEach((q,X)=>{if(q!=="."){x.fillStyle=ST_SC[m][q];x.fillRect(X,Y,1,1);}}));return ST_SI[m]=c;}
function stStar(x,m,X,Y,h,sq){const im=stStarImg(m);x.imageSmoothingEnabled=false;const w=h*Math.max(.12,Math.abs(sq==null?1:sq));x.drawImage(im,Math.round(X-w/2),Math.round(Y-h/2),Math.round(w),Math.round(h));x.imageSmoothingEnabled=true;}
/* the dark shape of whoever waits further up */
function stSil(sheet){if(!sheet||sheet.complete===false||!(sheet.naturalWidth||sheet.width))return null;if(sheet._sil)return sheet._sil;const W=sheet.naturalWidth||sheet.width,c=document.createElement("canvas");c.width=W;c.height=sheet.naturalHeight||sheet.height;const x=c.getContext("2d");x.drawImage(sheet,0,0);x.globalCompositeOperation="source-in";x.fillStyle="#1a0c33";x.fillRect(0,0,W,c.height);return sheet._sil=c;}
const stFoe=fl=>({id:"q_lad_dream",sprite:fl.shade?drShade(fl.spr):fl.spr,tintHue:fl.hue!=null?fl.hue:undefined,camp:"quest"}),stSheet=fl=>sheetFor(stFoe(fl));
/* ---------- hooks from the window ---------- */
function stSync(){const cv=document.querySelector("canvas[data-dst]");if(!cv){if(ST.cv){ST.cv=null;ST.ev=null;ST.cam=null;ST.fly=[];}return;}
  const box=cv.parentElement,r=box.getBoundingClientRect(),d=Math.min(2.5,window.devicePixelRatio||1),W=Math.round(r.width),H=Math.round(r.height);if(!W||!H)return;cv.width=Math.round(W*d);cv.height=Math.round(H*d);ST.d=d;
  const side=W>H*1.12&&W>=600,pn=box.querySelector(".dsh"),pr=pn&&pn.getBoundingClientRect(),sz=stSizes(W,H,side?(pr?pr.width+20:360):0);if(!ST.sz||ST.sz.P!==sz.P||ST.sz.R!==sz.R){ST.art={};ST.cam=null;}ST.sz=sz;ST.cv=cv;ST.x=cv.getContext("2d");ST.side=side;ST.pn=pn?(side?pr.width+16:pr.height):0;
  if(!ST.ev)stIdle();const fn=t=>{if(!cv.isConnected||ST.cv!==cv){LOOPS.delete(fn);return;}if(t-(ST.lt||0)<15)return;ST.lt=t;try{stPaint(performance.now());}catch(e){console.warn("stair",e);LOOPS.delete(fn);}};LOOPS.add(fn);startLoops();try{stPaint(performance.now());}catch(e){console.warn("stair",e);}}
/* the resting picture: the camp on its landing, the next opponent on the ring above */
function stIdle(){const D=drS(G),top=D.fl>=DR_N&&!UI.drRe,n=drCur(G);ST.at=top?DR_N:n-1;ST.top=top;ST.foe=top?null:drFloor(G,n);const f=top?drBest(G,D,drFloor(G,DR_N)):drSel(G,D,ST.foe);ST.lead=f?f.id:null;}
/* what was just decided, one after the other */
function stPlay(L,done){ST.ev={L,i:0,t0:performance.now(),done,k:-1};}
const stTeam=()=>{const D=drS(G),all=drTeam(G),up=all.filter(f=>!D.sl[f.id]||ST.ev&&ST.ev.L.some(e=>e.id===f.id)),L=(ST.nap=!up.length)?all.slice(0,8):up.slice(0,12),i=L.findIndex(f=>f.id===(ST.ev?ST.ev.L[Math.min(ST.ev.i,ST.ev.L.length-1)].id:ST.lead));if(i>0)L.unshift(L.splice(i,1)[0]);return L;};
/* times of one event in ms */
const stT=(E,many)=>E.win?E.up?{fall:many?230:620,run:many?820:1750,end:many?60:820}:{fall:620,run:0,end:900}:{fall:0,run:0,end:1500};
function stForm(S,j,n){const wide=S.R3*1.3,fr=n<=5?n:Math.min(6,Math.ceil(n/2)),bk=n-fr,ff=j<fr,i=ff?j:j-fr,m=ff?fr:bk,gap=Math.min(S.ch*.5,wide/Math.max(3,m-1||1)),o=ff?(i===0?0:(i%2?-1:1)*Math.ceil(i/2)):i-(m-1)/2;
  return [o*gap+(ff&&m%2===0?gap*.5*(i===0?0:.4):0),S.R*S.T+(ff?(i===0?S.ch*.08:i%2?-S.ch*.04:0):-S.ch*.24)];}
/* where a runner is: s = 0..1 along the storey that starts at ring "at" */
function stRun(S,at,s,j,n){const f=stForm(S,j,n),q=.13;let u=clamp(s,0,1),p=stPos(S,u,S.R,null),a=Math.PI/2+u*Math.PI*2;if(u<q){const w=stPos(S,q,S.R,null),k=stE(u/q);p=[f[0]+(w[0]-f[0])*k,f[1]+(w[1]-f[1])*k];}else if(u>1-q){const w=stPos(S,1-q,S.R,null),k=stE((u-1+q)/q);p=[w[0]+(f[0]-w[0])*k,w[1]+(f[1]-S.P-w[1])*k];}
  return {x:p[0],y:p[1]-at*S.P,z:u<q||u>1-q?1:Math.sin(a),left:Math.sin(a)>0};}
function stPaint(now){const S=ST.sz,x=ST.x,cv=ST.cv,D=drS(G),W=S.W,H=S.H;if(!x||!S)return;const calm=stCalm(),ev=ST.ev;let E=null,T=null,e=0,at=ST.at,many=false,run=null;
  if(ev){many=ev.L.length>1;E=ev.L[ev.i];T=stT(E,many);e=now-ev.t0;const team0=stTeam(),n0=team0.length,late=Math.min(90,(many?320:620)/Math.max(1,n0-1))*(n0-1);T.all=T.fall+(T.run?T.run*1.12+late:0)+T.end;if(calm&&T.run)T.all=T.fall+260;at=E.n-1;
    if(ev.k!==ev.i){ev.k=ev.i;ev.hit=0;stSnd(E.win?"whthud":"bad");stFoeFall(E);stDom("ev",E);}
    if(e>=T.all||ev.skip){ev.t0=now;ST.at=E.up?E.n:E.n-1;if(E.up)at=E.n;ev.i++;if(ev.i>=ev.L.length||ev.skip&&(ev.i=ev.L.length)){const last=ev.L[ev.L.length-1],dn=ev.done;ST.ev=null;ST.at=last.up?last.n:last.n-1;ST.fly=[];if(dn){dn();return;}}return stPaint(now);}
    run=E.up&&T.run?{t:e-T.fall,late:late/Math.max(1,n0-1),d:T.run}:null;}
  /* the free part of the window: above (or left of) the panel; the whole of it while they run */
  const fr=ev?{r:0,b:Math.min(90,H*.1)}:ST.side?{r:ST.pn,b:26}:{r:0,b:ST.pn+4};if(!ST.free)ST.free=fr;const lk=calm?1:.13;ST.free.r+=(fr.r-ST.free.r)*lk;ST.free.b+=(fr.b-ST.free.b)*lk;
  const cx=(W-ST.free.r)/2,fh=H-ST.free.b,base=H-ST.free.b;
  /* the camera: the camp stands low, the next ring is in sight above it; while they run it follows the first one */
  let want;const lead=run?clamp(run.t/run.d,0,1):0;if(run)want=(at+stRise(stE(lead)))*S.P+S.P*.25;else want=(ev&&E&&E.up&&e>T.fall?E.n:at)*S.P;want-=ST.side||ev?0:0;
  const low=Math.max(S.R*S.T+26,Math.min(fh*.24,fh-S.P-S.ch*1.35));if(ST.cam==null)ST.cam=want;ST.cam+=(want-ST.cam)*(calm?1:run?.2:.12);
  const Y=y=>base-low+ST.cam+y; /* world (up is minus) → window */
  x.setTransform(ST.d,0,0,ST.d,0,0);x.imageSmoothingEnabled=true;
  /* the picture behind: it slides down as they climb through the ten rings, and melts into the next one */
  const pos=clamp(ST.cam/S.P,0,DR_N),part=drPart(Math.max(1,Math.floor(pos-.35)+1)),kf=clamp((pos-part*DR_SEG)/DR_SEG,0,1);stBack(x,W,H,part,kf,now);
  const y0=base-low+ST.cam,i0=Math.max(0,Math.floor((ST.cam-low-S.P*.4)/S.P)-1),i1=Math.min(DR_N-1,Math.ceil((ST.cam+base)/S.P)+1),cp=(im,ix,iy,w,h,pic)=>{x.imageSmoothingEnabled=!!pic;x.drawImage(im,Math.round(ix),Math.round(iy),w,h);x.imageSmoothingEnabled=true;};
  const A=i=>stArt(drPart(i+1)),La=i=>stArt(drPart(Math.max(1,i)));
  for(let i=i0;i<=i1;i++){const a=A(i);cp(a.back,cx-a.cx,Y(-i*S.P)-a.cy,a.w,a.h,a.pic);}
  /* runners */
  const team=stTeam(),n=team.length,L=[];team.forEach((f,j)=>{const hp=drHp(D,f.id),tired=hp<.35;let q;if(run){const s=(run.t-j*run.late)/(run.d*(tired?1.12:1));q=stRun(S,at,stE(clamp(s,0,1))*.5+clamp(s,0,1)*.5,j,n);q.go=s>0&&s<1;q.done=s>=1;}else{q=stRun(S,ev&&E.up&&e>T.fall?E.n:at,0,j,n);q.go=false;}q.f=f;q.j=j;q.tired=tired;L.push(q);});
  L.sort((a,b)=>a.z-b.z||a.y-b.y||b.j-a.j);
  const draw=q=>{const f=q.f,sh=sheetFor(f),k=ringK(f)*(.9+.1*q.z),h=S.ch*k,X=cx+q.x,fy=Y(q.y);let row=ROW.idle,col=Math.floor(now/260+q.j)%4,hop=0,flip=q.j%2===0&&q.j>0?true:false;if(ST.nap&&!ev){x.save();x.translate(X,fy);x.rotate(q.j%2?Math.PI/2:-Math.PI/2);drawFrame(x,sh,ROW.idle,0,q.j%2?-h*.12:h*.12,h*.4,h,false);x.restore();stZ(x,X+(q.j%2?1:-1)*h*.1,fy-h*.42,now+q.j*400);return;}
    if(q.go){row=ROW.walk;col=Math.floor(now/(q.tired?120:84)+q.j)%4;flip=q.left;hop=Math.abs(Math.sin(now/84+q.j))*3;}
    else if(ev&&E.id===f.id&&!E.win){const g=e/500;x.save();x.translate(X,fy);x.rotate(-Math.PI/2*stOut(g));x.translate(-X,-fy);x.globalAlpha=1;drawFrame(x,sh,ROW.guard,0,X+h*.1*stOut(g),fy+h*.12*stOut(g),h,false);x.restore();if(g>1&&!E.held)stZ(x,X-h*.5,fy-h*.35,now);return;}
    else if(ev&&E.win&&(q.done||!run||E.id===f.id&&e<T.fall+200||e<T.fall)){if(E.id===f.id||q.done||!E.up){row=ROW.win;col=Math.floor(now/170)%4;hop=E.id===f.id||q.done?Math.abs(Math.sin(now/130+q.j))*7:0;}}
    else if(!ev&&f.id===ST.lead){row=ROW.guard;col=Math.floor(now/200)%4;flip=false;}
    else if(!ev&&ST.top){row=ROW.win;col=Math.floor(now/200+q.j)%4;hop=Math.abs(Math.sin(now/200+q.j*1.3))*5;}
    if(!ev&&ST.hopId===f.id&&now-ST.hopT<320)hop=Math.sin((now-ST.hopT)/320*Math.PI)*S.ch*.24;
    x.fillStyle="rgba(10,4,24,.34)";x.beginPath();x.ellipse(X,fy-1,h*.23,h*.055,0,0,7);x.fill();if(!ev&&f.id===ST.lead&&!ST.top){x.strokeStyle=`rgba(255,214,102,${.6+.3*Math.sin(now/220)})`;x.lineWidth=2.5;x.beginPath();x.ellipse(X,fy-1,h*.29,h*.075,0,0,7);x.stroke();}
    drawFrame(x,sh,row,col,X,fy-hop,h,flip);if(q.z<0){const s=stSil(sh);if(s)drawFrame(x,s,row,col,X,fy-hop,h,flip,.36);} /* the far side is a little darker */
    if(q.tired&&(q.go||!ev)){const v=(now/620+q.j*.3)%1;x.fillStyle=`rgba(150,214,255,${1-v})`;x.fillRect(Math.round(X+(flip?1:-1)*h*.2),Math.round(fy-h*(.86-v*.2)),4,6);}
    if(q.go&&Math.random()<.16)ST.pt.push({x:X-cx,y:q.y-2,vx:(q.left?1:-1)*12,vy:-10,t:now,l:380,c:"255,240,214",r:3});};
  const bk=L.filter(q=>q.z<0),ft=L.filter(q=>q.z>=0);bk.forEach(draw);
  /* pillar, landings and steps in front */
  for(let i=i0-1;i<=i1;i++){if(i<0)continue;const a=A(i);cp(a.pil,cx-S.r0,Y(-(i+1)*S.P),S.r0*2,S.P+1,a.pic);}
  if(i0===0){const a=A(0);cp(a.pil,cx-S.r0,Y(0),S.r0*2,S.P+1,a.pic);}
  if(i1>=DR_N-1)stTop(x,cx,Y(-DR_N*S.P),S,now);
  for(let i=i0;i<=i1;i++){const a=A(i);cp(a.front,cx-a.cx,Y(-i*S.P)-a.cy,a.w,a.h,a.pic);}
  for(let i=i0;i<=i1+1;i++){if(i>DR_N)break;const a=La(i),ly=Y(-i*S.P)-a.ly;cp(a.land,cx-a.cx,ly,a.w,a.lh,a.pic);stPlate(x,cx,Y(-i*S.P)+S.R3*S.T+12,i,D,S,now);}
  if(i0===0)stSea(x,W,Y(S.R3*S.T+16),now);
  /* lamps breathe */
  x.globalCompositeOperation="lighter";for(let i=i0;i<=i1;i++){const a=A(i);for(let j=0;j<a.lamps.length;j++){const l=a.lamps[j],g=S.ch*(.62+.06*Math.sin(now/310+j*2+i))*l.b;x.globalAlpha=.5*Math.min(1,l.b);x.drawImage(stGlow(),cx+l.x-g/2,Y(-i*S.P)+l.y-g/2,g,g);}}x.globalAlpha=1;x.globalCompositeOperation="source-over";
  /* the stars on the way up */
  stStars(x,cx,Y,S,D,at,ev,E,run,now);
  /* opponents: this ring's, and the shape of the next */
  stFoes(x,cx,Y,S,D,at,ev,E,T,e,now);
  ft.forEach(draw);
  stBits(x,cx,Y,S,now,W,H,part);
  if(run&&!ev.hit&&run.t>run.d*.9){ev.hit=1;if(!many||ev.i===ev.L.length-1)stSnd("whup");else stSnd("tick");stDom("in",E);}
  if(ev&&E.win&&!E.up&&!ev.hit&&e>T.fall){ev.hit=1;stDom("in",E);}
  if(run){const s2=Math.floor(now/170);if(s2!==ST.step){ST.step=s2;if(s2%2)stSnd("tick");}}}
function stBack(x,W,H,k,kf,now){const go=(i,a)=>{const im=img(DR_CH[i].bg);if(!im.complete||!im.naturalWidth)return;const z=Math.max(W/im.naturalWidth,H/im.naturalHeight)*1.16,w=im.naturalWidth*z,h=im.naturalHeight*z,dy=(h-H)*(1-(i===k?kf:0)),dx=(w-W)/2+Math.sin(now/9000)*4;x.globalAlpha=a;x.drawImage(im,-dx,-dy,w,h);x.globalAlpha=1;};
  if(ST.bk==null)ST.bk=k;if(ST.bk!==k&&!ST.bt)ST.bt=now;if(ST.bt){const a=(now-ST.bt)/700;go(ST.bk,1);go(k,clamp(a,0,1));if(a>=1){ST.bk=k;ST.bt=0;}}else go(k,1);
  if(k+1<DR_CH.length&&kf>.7)img(DR_CH[k+1].bg);
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"rgba(18,8,38,.5)");g.addColorStop(.28,"rgba(18,8,38,.16)");g.addColorStop(.7,"rgba(18,8,38,.2)");g.addColorStop(1,"rgba(18,8,38,.62)");x.fillStyle=g;x.fillRect(0,0,W,H);
  /* the stair stands out from the picture */const S=ST.sz,c=(W-(ST.free?ST.free.r:0))/2,q=x.createLinearGradient(c-S.R3*1.5,0,c+S.R3*1.5,0);q.addColorStop(0,"rgba(18,8,38,0)");q.addColorStop(.3,"rgba(18,8,38,.36)");q.addColorStop(.7,"rgba(18,8,38,.36)");q.addColorStop(1,"rgba(18,8,38,0)");x.fillStyle=q;x.fillRect(c-S.R3*1.5,0,S.R3*3,H);}
/* the number of a ring and the stars got there, on the front of the landing */
function stPlate(x,cx,y,i,D,S,now){if(i<1)return;const ev=ST.ev,E=ev&&ev.L[ev.i];let s=D.st[i]||0,up=i<=D.fl;/* a star shows on the plate once it was picked up */if(E&&i>=E.n&&E.win){up=i===E.n;s=Math.max(E.was||0,[0,1,2].filter(j=>ev[E.up?"s"+ev.i+j:"s"+j]).length?[0,1,2].reduce((n,j)=>ev[E.up?"s"+ev.i+j:"s"+j]?j+1:n,0):0);}const w=S.ch*.5,h=S.ch*.24;x.fillStyle="#2a1230";x.fillRect(Math.round(cx-w/2-2),Math.round(y-2),Math.round(w+4),Math.round(h+4));x.fillStyle=i%DR_SEG===0?"#f2c14e":"#fff3d6";x.fillRect(Math.round(cx-w/2),Math.round(y),Math.round(w),Math.round(h));x.fillStyle="#2a1230";x.font=`700 ${Math.round(h*.92)}px "MTM Num","Pixelify Sans",monospace`;x.textAlign="center";x.textBaseline="middle";x.fillText(i,cx,y+h*.54);
  if(up){x.fillStyle="rgba(42,18,48,.72)";x.fillRect(Math.round(cx-S.ch*.32),Math.round(y+h+3),Math.round(S.ch*.64),Math.round(S.ch*.2));}
  if(up)for(let j=0;j<3;j++)stStar(x,j<s?1:3,cx+(j-1)*S.ch*.2,y+h+S.ch*.12,S.ch*.17);}
/* three stars wait on the steps; the ones that were earned light up and are picked up on the way */
const ST_SU=[.2,.32,.84];
function stStars(x,cx,Y,S,D,at,ev,E,run,now){if(at>=DR_N&&!ev)return;const n=at+1,had=E?(E.was||0):(D.st[n]||0),got=E?E.st||0:0;
  for(let j=0;j<3;j++){const p=stPos(S,ST_SU[j],S.R,null),X=cx+p[0],y=Y(p[1]-at*S.P)-S.ch*(j===2?.52:.4)+Math.sin(now/300+j)*3,lit=j<Math.max(had,got),own=j<had;let m=lit?1:2;
    if(run){const lead=stE(clamp(run.t/run.d,0,1))*.5+clamp(run.t/run.d,0,1)*.5;if(lead>ST_SU[j]-.03){if(lit&&!own){if(!ev["s"+ev.i+j]){ev["s"+ev.i+j]=1;stSnd("star"+j);ST.fly.push({x:X,y,t:now,j});for(let q=0;q<10;q++)ST.pt.push({x:p[0],y:p[1]-at*S.P-S.ch*.36,vx:Math.cos(q/10*6.28)*70,vy:Math.sin(q/10*6.28)*70,t:now,l:460,c:"255,214,90",r:4});stDom("star",E,j);}}continue;}if(!lit)m=3;}
    else if(ev&&E.win&&!E.up){if(lit&&!own){const k=clamp((now-ev.t0-500-j*180)/240,0,1);if(k>0&&!ev["s"+j]){ev["s"+j]=1;stSnd("star"+j);stDom("star",E,j);}m=k>0?1:2;}}
    else if(ev&&!E.win)m=own?1:2;
    if(m===1){x.globalCompositeOperation="lighter";x.globalAlpha=.55;const g=S.ch*.62;x.drawImage(stGlow(),X-g/2,y-g/2,g,g);x.globalAlpha=1;x.globalCompositeOperation="source-over";}
    stStar(x,m,X,y,S.ch*.28,m===1&&!stCalm()?Math.cos(now/420+j):1);}
  const box=ST.cv.parentElement.querySelector(".dst-st"),cr=ST.cv.getBoundingClientRect(),br=box&&box.getBoundingClientRect(),tx=br?br.left-cr.left+16:S.W/2,ty=br?br.top-cr.top+br.height/2:30;
  ST.fly=ST.fly.filter(f=>{const k=(now-f.t)/620;if(k>=1)return false;const u=stE(k);stStar(x,1,f.x+(tx-f.x)*u+Math.sin(k*3.1)*30,f.y+(ty-f.y)*u-Math.sin(k*3.1)*40,S.ch*(.32-.12*u),Math.cos(now/90));return true;});}
function stFoeFall(E){ST.fall={E,t:performance.now()};if(!E.win)return;const S=ST.sz;for(let q=0;q<26;q++)ST.pt.push({x:(Math.random()-.5)*S.ch*.6,y:-E.n*S.P+S.R*S.T-Math.random()*S.ch*.9,vx:(Math.random()-.5)*90,vy:-40-Math.random()*90,t:performance.now()+160,l:700,c:["255,214,90","255,255,255","214,160,255"][q%3],r:q%3?4:3});}
function stFoes(x,cx,Y,S,D,at,ev,E,T,e,now){const put=(fl,n,mode)=>{const sh=stSheet(fl);if(!sh)return;const big=fl.boss?1.2:1,h=S.ch*1.02*big*ringK(stFoe(fl)),y=Y(-n*S.P+S.R*S.T),X=cx;let a=1,dy=0;
    if(mode==="dark"){const s=stSil(sh);if(!s)return;x.globalAlpha=.9;x.globalCompositeOperation="lighter";x.globalAlpha=.4;const g=h*1.3;x.drawImage(stGlow(),X-g/2,y-h*.5-g/2,g,g);x.globalCompositeOperation="source-over";x.globalAlpha=1;drawFrame(x,s,ROW.guard,Math.floor(now/300)%4,X,y,h,true,.92);return;}
    if(mode==="fall"){const k=clamp(e/(T.fall||1),0,1);x.save();x.translate(X,y);x.rotate(stOut(k*1.5)*Math.PI/2);drawFrame(x,sh,ROW.guard,0,0,h*.1*k,h,true,1-stE((k-.55)/.45));x.restore();return;}
    if(mode==="win"){dy=Math.abs(Math.sin(now/150))*7;}
    if(mode==="in"){const k=clamp((now-ST.inT)/420,0,1);dy=S.P*.5*(1-stOut(k));a=k;}
    if(fl.boss){x.globalCompositeOperation="lighter";x.globalAlpha=.55+.12*Math.sin(now/260);const g=h*1.75;x.drawImage(stGlow(),X-g/2,y-h*.48-g/2,g,g);x.globalAlpha=1;x.globalCompositeOperation="source-over";}
    if(typeof dmAuraAt==="function"&&!mode)dmAuraAt(x,fl.spr,X,y,h*.94,now);x.fillStyle="rgba(10,4,24,.38)";x.beginPath();x.ellipse(X,y-1,h*.25,h*.06,0,0,7);x.fill();drawFrame(x,sh,mode==="win"?ROW.win:ROW.guard,Math.floor(now/(mode==="win"?170:220))%4,X,y-dy,h,true,a);};
  const nx=n=>n<=DR_N?drFloor(G,n):null;
  if(ev){const fl=drFloor(G,E.n);if(!E.win)put(fl,E.n,"win");else if(e<T.fall)put(fl,E.n,"fall");const a=E.up&&nx(E.n+1);if(a&&!(E.boss&&e<T.fall+T.run*.6))put(a,E.n+1,"dark");}
  else if(ST.top){const h=S.ch*1.1,fl=drFloor(G,DR_N),sh=stSheet(fl);if(sh)drawFrame(x,sh,ROW.win,Math.floor(now/220)%4,cx,Y(-DR_N*S.P+S.R*S.T)-S.ch*.62,h,false);}
  else{const fl=drFloor(G,at+1),b=fl.boss&&ST.cv.parentElement.querySelector(".dsay");if(b){const y=Math.round(Math.max(b.offsetHeight+58,Y(-(at+1)*S.P+S.R*S.T)-S.ch*1.25)-b.offsetHeight-12);if(b.__y!==y){b.__y=y;b.style.top=y+"px";}}put(fl,at+1,ST.inT&&now-ST.inT<430?"in":"");const a=nx(at+2);if(a)put(a,at+2,"dark");}}
/* the sea of dream clouds the stair grows out of */
let ST_CL=null;function stCloud(){const g=img("dream_sea.webp");if(g.complete&&g.naturalWidth)return g;if(ST_CL)return ST_CL;const c=document.createElement("canvas");c.width=300;c.height=70;const x=c.getContext("2d"),r=drRng(5);for(const [y,col,n] of [[14,"#8f7bc4",13],[22,"#b9a5e2",12],[31,"#dccdf4",11],[42,"#f6ecff",10]]){for(let i=0;i<=n;i++){const cx=i/n*300,rr=11+r()*9,cy=y+r()*5;for(let Y=Math.max(0,Math.floor(cy-rr*.8));Y<70;Y++){const d=(Y-cy)/(rr*.8),w=Y>cy?rr:rr*Math.sqrt(Math.max(0,1-d*d));x.fillStyle=col;x.fillRect(Math.round(cx-w),Y,Math.round(w*2),1);}}}return ST_CL=c;}
function stSea(x,W,y,now){const im=stCloud(),pic=!!im.naturalWidth,h=(pic?112:70)*ST_PX,w=pic?im.naturalWidth*h/im.naturalHeight:im.width*ST_PX;x.imageSmoothingEnabled=pic;for(let k=0;k<2;k++){const o=((now/(k?70:110)+k*240)%w);x.globalAlpha=k?1:.6;for(let X=-o;X<W;X+=w)x.drawImage(im,Math.round(X),Math.round(y+k*22),w,h);}x.globalAlpha=1;if(y+h+20<ST.sz.H){x.fillStyle=pic?"#a16bdb":"#f6ecff";x.fillRect(0,Math.round(y+h+20),W,ST.sz.H);}x.imageSmoothingEnabled=true;}
/* the light at the very top */
function stTop(x,cx,y,S,now){x.globalCompositeOperation="lighter";x.globalAlpha=.5+.1*Math.sin(now/500);const g=S.R*4;x.drawImage(stGlow(),cx-g/2,y-S.ch-g/2,g,g);x.globalAlpha=1;x.globalCompositeOperation="source-over";}
function stZ(x,X,y,now){x.fillStyle="#cfe0ff";x.textAlign="center";for(let i=0;i<3;i++){const v=(now/1300+i/3)%1;x.globalAlpha=1-v;x.font=`700 ${12+i*4}px "Pixelify Sans",monospace`;x.fillText("z",X+Math.sin(v*5+i)*7+i*9,y-v*38);}x.globalAlpha=1;}
/* sparks, and what floats in the air of each time: lanterns, petals, confetti, flashes, gold dust */
function stBits(x,cx,Y,S,now,W,H,part){ST.pt=ST.pt.filter(p=>{const k=(now-p.t)/p.l;if(k<0)return true;if(k>=1)return false;const s=(now-p.t)/1000,X=cx+p.x+p.vx*s,y=Y(p.y)+p.vy*s+90*s*s;x.fillStyle=`rgba(${p.c},${1-k})`;x.fillRect(Math.round(X),Math.round(y),p.r,p.r);return true;}).slice(-160);if(stCalm())return;
  const C=[["255,190,110",16],["255,214,226",14],["255,120,130",16],["255,250,220",9],["255,226,140",20]][part];for(let i=0;i<C[1];i++){const v=((now/(9000+i*700))+i*.37)%1,sx=(i*97.3%1*W+i*53+Math.sin(now/1700+i)*18)%W,up=part===0||part===4,sy=up?H*(1-v):H*v;
    if(part===3){const f=((now/900+i*.41)%3);if(f<.12){x.globalCompositeOperation="lighter";x.globalAlpha=.8*(1-f/.12);x.drawImage(stGlow(),(i*173)%W-20,H*.12+(i*61)%(H*.3),40,40);x.globalAlpha=1;x.globalCompositeOperation="source-over";}continue;}
    const a=.75*Math.sin(v*Math.PI),r=part===0?(i%4===0?5:3):part===1?4:3;x.fillStyle=`rgba(${part===2?["255,120,130","255,214,90","150,190,255"][i%3]:C[0]},${a})`;x.fillRect(Math.round(sx),Math.round(sy),r,part===1?3:r);if(part===0&&i%4===0){x.globalCompositeOperation="lighter";x.globalAlpha=a*.5;x.drawImage(stGlow(),sx-12,sy-12,29,29);x.globalAlpha=1;x.globalCompositeOperation="source-over";}}}
function stSnd(k){try{if(/^star/.test(k)){AU.ctx&&!AU.muted&&SETTINGS.sfx&&AU.tone(AU.ctx.currentTime+.01,{f:[784,988,1319][+k[4]]||988,type:"square",dur:.1,peak:.12});return;}AU.sfx(k);}catch(e){}}
/* words over the picture: they live in the window's HTML, so they are translated like everything else */
function stDom(w,E,j){const b=ST.cv&&ST.cv.parentElement;if(!b)return;
  if(w==="star"){const n=b.querySelector(".dst-st b");if(n){n.textContent=+n.textContent+1;n.classList.remove("hit");void n.offsetWidth;n.classList.add("hit");}return;}
  if(w==="in"){const f=b.querySelector(".dst-top h2 b");if(f&&E.up)f.textContent=E.n;const g=b.querySelector(".dst-big");if(g){g.innerHTML=drBig(E);g.classList.remove("on");void g.offsetWidth;g.classList.add("on");}ST.inT=performance.now()+(E.up?500:0);}}
if(typeof window!=="undefined")window.addEventListener("resize",()=>{if(ST.cv&&ST.cv.isConnected){clearTimeout(ST.rz);ST.rz=setTimeout(()=>{LOOPS.clear&&render();},160);}});
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{stSync();}catch(e){console.warn("stair",e);}return r;};}
