/* ================= v1.91.617 (Man, 31 Dec 2026, 01:09): "from New Year's Day to 30 January, fireworks over the camp at night, and everybody excited about them" =================
   Every January, by itself. The first three nights are the big ones, the first week is full, after that three short shows a night with a single one now and then in between.
   The shells are worked out from the clock alone, so both yards and the camp card show the same sky; they go off behind the hills and light the camp up for a moment.
   People leave what they are doing and come out to watch, hop when a big one opens, and talk about it. Fah does not care for a whole sky going off at once: she stands close to somebody and never hops at the finale.
   A tap on the night sky sends one up. pixel.js and campart.js ask nfSky, nfHop, nfTalk and nfKids; nothing runs outside January. */
const NF_TO=30;
const nfDay=()=>{const d=hnTh();return d.getUTCMonth()===0&&d.getUTCDate()<=NF_TO?d.getUTCDate():0;};
let nfD=0,nfDt=-1e9;const nfOn=()=>{const n=performance.now();if(n-nfDt>4000){nfDt=n;nfD=nfDay();}return nfD;};
/* when in the night: [from, to, how thick 0..1]; 1 = a finale */
const NF_SHOW={big:[[.06,.3,.6],[.3,.4,1],[.46,.72,.6],[.72,.94,1]],week:[[.07,.24,.55],[.24,.32,1],[.44,.58,.5],[.7,.8,.6],[.8,.92,1]],rest:[[.08,.2,.5],[.2,.26,1],[.42,.5,.5],[.68,.76,.55],[.76,.83,1]]};
const nfThick=ph=>{const d=nfOn();if(!d)return 0;for(const [a,b,k] of NF_SHOW[d<=3?"big":d<=7?"week":"rest"])if(ph>=a&&ph<b)return k;return ph>.03&&ph<.95?.2:0;}; /* between the shows one goes up every few seconds; nobody stops for those */
let nfNow=0,nfSeen=-1e9; /* what the camp picture is showing at this moment */
const nfLive=()=>nfNow>0&&performance.now()-nfSeen<600;
/* v1.91.618 (Man, 31 Dec 02:21: "ขอพลุสวย ๆ นะ"): the sky is now painted after the night is laid over the camp, so the shells are as bright as real ones; they are cut to the open sky
   (whatever stands in front of it hides them), every spark drags a tail, and the camp takes on the colour of what has just gone off. */
const NF_C=[["#ffc42e","#fff6cf","#ff7a1e"],["#ff4f9a","#ffe0ec","#a62ae0"],["#38c4ff","#e2f8ff","#2f62ff"],["#54ee7c","#eaffe2","#12a08c"],["#b67cff","#f0e4ff","#5c46ff"],["#ff8a34","#ffecc8","#e0352c"],["#ff5148","#ffe2c4","#c0207a"],["#dfe8ff","#ffffff","#7f9cff"]];
const NF_K=["round","willow","double","palm","round","ring","crackle","double","willow","heart","lotus","cross"],NF_UP=900;
const NF_T={round:2100,double:2200,willow:3500,palm:2700,ring:1900,crackle:2600,heart:2300,lotus:2300,cross:2300,text:3600};
const NF_TAP=[],nfCv=(w,h,rf)=>{const c=document.createElement("canvas");c.width=w;c.height=h;c.x=c.getContext("2d",rf?{willReadFrequently:true}:undefined);return c;};
const nfRGB=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),NF_GL={};
const nfGl=c=>{let g=NF_GL[c];if(!g){const [r,q,b]=nfRGB(c);g=NF_GL[c]=nfCv(64,64);const d=g.x.createRadialGradient(32,32,0,32,32,32);d.addColorStop(0,`rgba(${r},${q},${b},.95)`);d.addColorStop(.35,`rgba(${r},${q},${b},.34)`);d.addColorStop(1,`rgba(${r},${q},${b},0)`);g.x.fillStyle=d;g.x.fillRect(0,0,64,64);}return g;};
/* sparks: [x, y] of each one at full size, once per kind. A ball seen from the side: thick at the rim, thinner inside */
const nfBall=(n,k)=>Array.from({length:n},(_,i)=>{const z=(i+.5)/n,r=Math.sqrt(1-z*z)*k,a=i*2.39996;return [Math.cos(a)*r,Math.sin(a)*r];});
const nfLine=(n,f)=>Array.from({length:n},(_,i)=>f(i/n*6.28319,i));
const NF_P={round:nfBall(52,1),double:nfBall(42,1),in:nfBall(20,.5),crackle:nfBall(40,1),willow:nfBall(30,1),
 palm:nfLine(11,(a,i)=>[Math.cos(a+.3)*(i%2?1:.8),Math.sin(a+.3)*(i%2?1:.8)-.12]),ring:nfLine(30,a=>{const x=Math.cos(a)*1.12,y=Math.sin(a)*.4;return [x*.94-y*.34,x*.34+y*.94];}),core:nfBall(18,.52),
 heart:nfLine(34,a=>[Math.pow(Math.sin(a),3),-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16]),
 lotus:nfLine(50,a=>{const r=.52+.48*Math.abs(Math.cos(2.5*a));return [Math.sin(a)*r,-Math.cos(a)*r];}),cross:nfLine(9,a=>[Math.cos(a+.2)*.62,Math.sin(a+.2)*.62])};
const NF_D={0:"111101101101111",1:"010110010010111",2:"111001111100111",3:"111001111001111",4:"101101111001001",5:"111100111001111",6:"111100111101111",7:"111001001001001",8:"111101111101111",9:"111101111001111"};
/* the year, drawn in sparks: dots on the lit cells and halfway to each lit neighbour */
function nfYear(){const y=String(hnTh().getUTCFullYear()+(typeof CUR_LANG!=="undefined"&&CUR_LANG!=="th"?0:543));if(NF_P.text&&NF_P.textY===y)return NF_P.text;const O=[];[...y].forEach((c,d)=>{const M=NF_D[c],on=(x,q)=>x<3&&q<5&&M[q*3+x]==="1",X=(d-1.5)*4.1-1;
  for(let q=0;q<5;q++)for(let x=0;x<3;x++)if(on(x,q)){O.push([X+x,q-2]);if(on(x+1,q))O.push([X+x+.5,q-2]);if(on(x,q+1))O.push([X+x,q-1.5]);}});NF_P.textY=y;return NF_P.text=O.map(([x,q])=>[x/7.5,q/7.5]);}
/* v1.91.620 (Man, 31 Dec 09:47: "could the fireworks sometimes spell Muay Thai Moe, in turn with the others?"): three shells, one word each, one after the other; M is five squares wide, I is one */
const NF_AB={M:["10001","11011","10101","10001","10001"],U:["101","101","101","101","111"],A:["111","101","111","101","101"],Y:["101","101","111","010","010"],T:["111","010","010","010","010"],H:["101","101","111","101","101"],I:["1","1","1","1","1"],O:["111","101","101","101","111"],E:["111","100","110","100","111"]},NF_WP={};
function nfWord(w){if(NF_WP[w])return NF_WP[w];const O=[],W=[...w].reduce((n,c)=>n+NF_AB[c][0].length+1,-1);let X=-(W-1)/2;for(const c of w){const M=NF_AB[c],on=(x,q)=>M[q]&&M[q][x]==="1";M.forEach((l,q)=>[...l].forEach((v,x)=>{if(v!=="1")return;O.push([X+x,q-2]);if(on(x+1,q))O.push([X+x+.5,q-2]);if(on(x,q+1))O.push([X+x,q-1.5]);if(c==="M"&&q<2)for(const d of [-1,1])if(on(x+d,q+1))O.push([X+x+d*.5,q-1.5]);}));X+=M[0].length+1;}
 return NF_WP[w]=O.map(([x,q])=>[x*.0985,q*.0985]);}
const NF_NAME=[["MUAY",122,17,0],["THAI",181,17,1],["MOE",150,38,3]];
let nfSt=1; /* every spark of the tails, or on a slow phone every other one */
/* one shell: e = ms since it left the ground. Small squares on the picture's own grid, light added to light; W collects the colour thrown on the camp */
function nfShell(f,S,s,e,W){const H=S/2,px=(X,Y,z)=>f.fillRect(Math.round(X*2)*H,Math.round(Y*2)*H,z*S,z*S);
 if(e<NF_UP){const at=v=>{const u=Math.max(0,v)/NF_UP;return [s.x+(1-u)*s.d+Math.sin(v/52)*.35*(1-u),88+(s.y-88)*(1-Math.pow(1-u,2.1))];};
  for(let j=11;j>=0;j--){const v=e-j*17;if(v<0)continue;const [x,y]=at(v);f.globalAlpha=Math.pow(1-j/12,1.4)*(j?.8:1);f.fillStyle=j<2?"#fff8e0":j<6?"#ffc04a":"#ff7a2a";px(x+(j>3?((j*7)%3-1)*.5:0),y,j?1:1.5);}
  const [x,y]=at(e);f.globalAlpha=.3;f.drawImage(nfGl("#ffb03a"),(x-5)*S,(y-5)*S,10*S,10*S);return;}
 const b=e-NF_UP,T=NF_T[s.k],u=b/T;if(u>=1)return;const [c0,c1,c2]=s.c,wl=s.k==="willow",pm=s.k==="palm",tx=s.k==="text",sh=tx||s.k==="heart"||s.k==="lotus",R=tx?1:s.r,al=wl?1-Math.pow(u,2.6):1-Math.pow(u,sh?3.4:2.4);
 /* the halo, the flash */
 {const G=R*(tx?0:1.75)*(.7+.3*Math.min(1,u*6)),ga=(1-u)*(1-u)*.62;if(!tx){f.globalAlpha=ga;f.drawImage(nfGl(c0),(s.x-G)*S,(s.y-G)*S,G*2*S,G*2*S);}else{f.globalAlpha=ga*.55;const hw=s.w?34:58;f.drawImage(nfGl(c0),(s.x-hw)*S,(s.y-(s.w?20:26))*S,hw*2*S,(s.w?40:52)*S);}
  if(b<150){const q=1-b/150;f.globalAlpha=q;f.drawImage(nfGl("#ffffff"),(s.x-13)*S,(s.y-13)*S,26*S,26*S);f.fillStyle="#ffffff";px(s.x-1.5,s.y-1.5,3);}
  if(W){const w=Math.max(0,1-b/900);if(w>0){const [r,g,l]=nfRGB(c0),k=w*w*(tx?1.2:s.r/24);W[0]+=r*k;W[1]+=g*k;W[2]+=l*k;W[3]+=k;}}}
 const GR=wl?30:pm?20:sh?5:9,EX=wl?2.6:sh?6:3.8,E1=1-Math.exp(-EX),rad=v=>R*(1-Math.exp(-EX*v))/E1,fall=v=>GR*Math.pow(Math.max(0,v-(sh?.35:0)),2),tk=Math.floor(b/70);
 const draw=(P,N,dt,h,c,o={})=>{const n=P.length,late=u>(o.tw||.58);for(let j=N-1-(N-1)%nfSt;j>=0;j-=nfSt){const v=u-j*dt;if(v<=.004)continue;const r=rad(v),g=fall(v),m=j/N;f.globalAlpha=al*(j?Math.pow(1-m,1.35)*.85:1);
   f.fillStyle=j===0?(u<.16||late&&tk%2?c[1]:c[0]):m<.4?c[0]:c[2];const z=j===0?(u<.4?h:u<.75?Math.max(1,h-.5):1):m<.25?Math.max(1,h-.5):1,h2=z/2;
   for(let i=0;i<n;i++){if(late&&(i*5+tk)%4===0)continue;if(j&&o.th&&(i+j)%2&&m>.5)continue;const p=P[i],q=o.sp?o.sp(i):1;px(s.x+p[0]*r*q-h2,s.y+p[1]*r*q*.97+g-h2,z);}}};
 if(wl)draw(NF_P.willow,15,.021,1.5,["#ffd66a","#fff6d8","#e8801e"],{tw:.7,th:1});
 else if(pm)draw(NF_P.palm,13,.02,2.5,s.c,{tw:.72});
 else if(s.k==="ring"){draw(NF_P.core,7,.03,1.5,[s.c2,"#ffffff",s.c2]);draw(NF_P.ring,4,.02,2,s.c);}
 else if(s.k==="double"){draw(NF_P.double,10,.03,1.5,s.c);draw(NF_P.in,6,.028,2,[s.c2,"#ffffff",s.c2]);}
 else if(s.k==="heart"){draw(NF_P.heart,4,.022,2,s.c,{tw:.72});f.globalAlpha=al*.9;}
 else if(s.k==="lotus"){draw(NF_P.lotus,4,.022,1.5,s.c,{tw:.72});draw(NF_P.in.slice(0,9),3,.022,1.5,["#ffd84a","#ffffff","#ffb02e"],{tw:.72,sp:()=>.55});}
 else if(s.k==="cross"){const v0=.24;if(u<v0)draw(NF_P.cross,9,.018,2.5,s.c);else{const B=rad(v0),w=(u-v0)/(1-v0);for(let j=7;j>=0;j--){const q=w-j*.035;if(q<=0)continue;const k=s.r*.62*(1-Math.exp(-3.4*q)),g=fall(v0)+GR*q*q;f.globalAlpha=al*Math.pow(1-j/8,1.3);f.fillStyle=j?j<3?c0:c2:w>.6&&tk%2?c1:c0;for(let i=0;i<9;i++){const p=NF_P.cross[i];for(let d=0;d<4;d++){if(w>.6&&(i*4+d+tk)%4===0)continue;const a=d*1.5708+i*.7;px(s.x+p[0]*B+Math.cos(a)*k-.5,s.y+p[1]*B+Math.sin(a)*k+g-.5,j?1:1.5);}}}}}
 else if(s.k==="crackle"){draw(NF_P.crackle,11,.03,1.5,["#ffd250","#ffffff","#ff8a2a"],{tw:.5});if(u>.38){const r=rad(u),g=fall(u);f.fillStyle="#ffffff";f.globalAlpha=Math.min(1,(1-u)*2.4);for(let i=0;i<34;i++){const h=((i*127+tk*311)%997)/997,a=((i*53+tk*89)%360)/57.3;if((i+tk)%3)continue;const k=r*(.35+.75*h);px(s.x+Math.cos(a)*k,s.y+Math.sin(a)*k*.95+g,h>.8?1.5:1);}}}
 else if(tx){const P=s.w?nfWord(s.w):nfYear(),k=16.5*(1-Math.exp(-7*u));for(let j=2;j>=0;j--){const q=16.5*(1-Math.exp(-7*Math.max(0,u-j*.02)));f.globalAlpha=al*(j?.4:1);f.fillStyle=j?c2:u<.1||u>.6&&tk%2?c1:c0;for(let i=0;i<P.length;i++){if(u>.66&&(i*5+tk)%4===0)continue;px(s.x+P[i][0]*(j?q:k)*2-.75,s.y+P[i][1]*(j?q:k)*2+fall(u)-1,j?1:u<.8?2:1.5);}}}
 else draw(NF_P.round,10,.03,2,s.c);}
/* which shells are in the air at t; the same answer for every canvas. A finale sends three at once every few seconds, and on the first three nights writes the year */
function nfList(t,k){const GAP=230,L=[],n=Math.floor(t/GAP),big=nfOn()<=3;for(let i=0;i<23;i++){const m=n-i,e=t-m*GAP,r=mulberry32((m*7919+13)>>>0),z=r(),C=()=>NF_C[Math.floor(r()*NF_C.length)];
  if(k>=1&&big&&m%72===40){L.push([{x:146,y:25,d:0,r:26,k:"text",c:NF_C[0],c2:"#ffffff"},e]);continue;}
  if(k>=1&&big&&(m%72+72)%72>40&&(m%72+72)%72<50)continue; /* the year has the sky to itself */
  /* the name of the game: once in every big round, every other round in the smaller shows; it has the sky to itself too */
  const w=((m%144)+144)%144;if(k>.3&&(w===4||k>=1&&w===76)){NF_NAME.forEach(([q,x,y,c],j)=>L.push([{x,y,d:(j-1)*6,r:20,k:"text",w:q,c:NF_C[c],c2:"#ffffff"},e-j*300]));continue;}
  if(k>.3&&(w<18||w>136||k>=1&&w>68&&w<90))continue; /* and a clear sky just before */
  if(k>=1&&m%20===0){const K=["round","willow","double","crackle"][Math.floor(r()*4)],c=C(),c2=C()[0];for(const j of [-1,0,1])L.push([{x:150+j*44,y:j?28:16,d:-j*9,r:j?19:25,k:K,c,c2},e]);continue;}
  if(z>(k>=1?.44:k>.3?k*.36:.045))continue;const h=r()<.66?96+r()*112:206+r()*104,K=NF_K[Math.floor(r()*NF_K.length)];
  L.push([{x:h,y:15+r()*22,d:(r()-.5)*14,r:(K==="willow"||K==="palm"?21:17)+r()*(k>=1?12:9),k:K,c:K==="palm"&&r()<.6?NF_C[0]:C(),c2:C()[0]},e]);}return L;}
/* the camp asks twice a frame: nfSky once the sky is there (what goes off, and now and then a look at the empty sky), nfOver when the night is on (paint) */
function nfSky(ctx,S,t,ok,main){const calm=typeof ffCalm==="function"&&ffCalm(),k=nfThick(campPhase());if(main){nfSeen=performance.now();const big=k>.3?k:0;if(big&&!nfNow){nfNow=big;nfGather();}nfNow=big;}
 const N=ctx.canvas.__nf||(ctx.canvas.__nf={m:[null,null],at:[-1e9,-1e9],w:[0,0,0,0],l:0});N.L=null;if(!k&&!NF_TAP.length&&N.w[3]<.004)return;
 N.L=[];if(k&&calm)nfList(6000,.6).slice(0,3).forEach(([s])=>N.L.push([s,NF_UP+NF_T[s.k]*.34]));else if(k)for(const q of nfList(t,k)){N.L.push(q);if(main&&q[1]>=NF_UP&&q[1]<NF_UP+80)nfBoom(q[0],k);}
 for(let i=NF_TAP.length-1;i>=0;i--){const q=NF_TAP[i],e=performance.now()-q.t;if(e>NF_T[q.k]+500)NF_TAP.splice(i,1);else N.L.push([q,calm?NF_UP+700:e+420]);}
 N.k0=null;if(ok&&Math.min(...N.at)<t-15000){N.k0=nfPeek(ctx,S,N.c0||(N.c0=nfCv(320,NF_H,true)));}}
const NF_H=100,nfPeek=(ctx,S,c)=>{c.x.drawImage(ctx.canvas,0,0,320*S,NF_H*S,0,0,320,NF_H);return c.x.getImageData(0,0,320,NF_H).data;};
/* the open sky: everything that has not changed since the sky alone was there, reached from the top edge */
function nfSnap(ctx,S,t,ar){const N=ctx.canvas.__nf;if(!N||!N.k0||t-N.at[ar]<15000)return;const A=N.k0,B=nfPeek(ctx,S,N.c1||(N.c1=nfCv(320,NF_H,true))),W=320,same=i=>Math.abs(A[i*4]-B[i*4])+Math.abs(A[i*4+1]-B[i*4+1])+Math.abs(A[i*4+2]-B[i*4+2])<14,M=N.m[ar]||(N.m[ar]=nfCv(W,NF_H)),I=M.x.createImageData(W,NF_H),D=I.data,Q=[];
 for(let x=0;x<W;x++)if(same(x)){D[x*4+3]=255;Q.push(x);}while(Q.length){const i=Q.pop(),x=i%W;for(const j of [x?i-1:-1,x<W-1?i+1:-1,i-W,i+W])if(j>=0&&j<W*NF_H&&!D[j*4+3]&&same(j)){D[j*4+3]=255;Q.push(j);}}
 /* a leaf or a bird that was passing is not part of the outline */
 const V=new Uint8Array(W*NF_H);for(let i0=0;i0<W*NF_H;i0++){if(V[i0]||D[i0*4+3])continue;const C=[i0];V[i0]=1;for(let q=0;q<C.length;q++){const i=C[q],x=i%W;for(const j of [x?i-1:-1,x<W-1?i+1:-1,i-W,i+W])if(j>=0&&j<W*NF_H&&!V[j]&&!D[j*4+3]){V[j]=1;C.push(j);}}if(C.length<70)for(const i of C)D[i*4+3]=255;}
 M.x.putImageData(I,0,0);N.at[ar]=t;}
function nfOver(ctx,S,t,cam){const N=ctx.canvas.__nf;if(!N||!N.L)return;const w=Math.round(320*S),h=Math.round(NF_H*S);let F=N.f;if(!F||F.width!==w||F.height!==h){F=N.f=nfCv(w,h);}const f=F.x,W=[0,0,0,0];
 if(N.L.length){f.globalCompositeOperation="source-over";f.globalAlpha=1;f.clearRect(0,0,w,h);f.globalCompositeOperation="lighter";for(const [s,e] of N.L)nfShell(f,S,s,e,W);f.globalAlpha=1;
  /* only where the sky is open; while the two yards slide past each other each brings its own outline */
  const m0=N.m[0],m1=N.m[1];f.globalCompositeOperation="destination-in";f.imageSmoothingEnabled=true;if(cam<=0||cam>=320){const m=N.m[cam>=320?1:0];if(m)f.drawImage(m,0,0,w,h);else f.fillRect(0,0,w,Math.round(56*S));}
  else{const X=N.x||(N.x=nfCv(320,NF_H));X.x.clearRect(0,0,320,NF_H);X.x.fillStyle="#fff";if(m0)X.x.drawImage(m0,-cam,0);else X.x.fillRect(-cam,0,320,56);if(m1)X.x.drawImage(m1,320-cam,0);else X.x.fillRect(320-cam,0,320,56);f.drawImage(X,0,0,w,h);}}
 /* the light on the camp follows slowly, so nothing ever flickers */
 const dt=Math.min(200,Math.max(0,t-N.l));N.l=t;N.av=(N.av||16)*.95+dt*.05;nfSt=N.av>34?2:1;const q=N.w,k=Math.min(1,dt/(W[3]>q[3]?170:420)),A=Math.min(1,W[3]);if(W[3]>0)for(let i=0;i<3;i++)q[i]+=(W[i]/W[3]-q[i])*Math.min(1,k*2);q[3]+=(A-q[3])*k;
 ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=1;if(N.L.length)ctx.drawImage(F,0,0);
 if(q[3]>.01){const g=ctx.createLinearGradient(0,20*S,0,180*S),c=`${q[0]|0},${q[1]|0},${q[2]|0}`;g.addColorStop(0,`rgba(${c},${(q[3]*.2).toFixed(3)})`);g.addColorStop(1,`rgba(${c},${(q[3]*.1).toFixed(3)})`);ctx.fillStyle=g;ctx.fillRect(0,0,320*S,180*S);}ctx.restore();}
/* far-off thumps: never more than one in 1.6 s, only on the home page with nothing open */
FXN.nfboom=(D,t)=>{SV.n(D,t,"lowpass",210,.8,.13,.42);SV.o(D,t,"sine",74,.09,.01,.34,38);SV.n(D,t+.09,"highpass",5200,.5,.012,.5);};
let nfBt=0,nfBig=-1e9;function nfBoom(s,k){const n=performance.now();if(s.r>20)nfBig=Math.max(nfBig,n);if(n-nfBt<1600||UI.modal||UI.scene||UI.fight||UI.tab!=="home")return;nfBt=n;try{AU.sfx("nfboom");}catch(e){}}
/* the first shell: whoever is not in the ring stops and comes */
function nfGather(){if(typeof newsSync==="function")newsSync();/* the news leaves the sky free */for(const S of [CAMP_FB]){const t=performance.now();for(const id in S){const q=S[id];if(q&&q.act&&q.act!=="ring"&&q.act!=="go"&&q.act!=="sky"&&q.end>t+1600)q.end=t+300+hashStr(id)%1300;}}}
{const _c=fbChoose;fbChoose=function(G,p,t,L,POS,PPL,st,mood){if(mood!=="night"||L.shelter||!nfLive()||L.fbKey!=="art"||Math.random()>.85||p.f.injury)return _c.apply(this,arguments);
 const X=L.area?[86,150,128,16]:[122,166,138,24],FB=fbStore(L),mates=PPL.filter(q=>q.f.id!==p.f.id&&FB[q.f.id]&&FB[q.f.id].act==="sky"&&FB[q.f.id].at);
 st.act="sky";st.end=t+12000+Math.random()*9000;st.onTrack=false;st.with=null;st.here=false;
 /* Fah goes and stands next to somebody */
 if(p.f.id==="fah"&&mates.length){const m=FB[mates[Math.floor(Math.random()*mates.length)].f.id].at;st.at=[Math.max(20,m[0]-15),m[1]+1];return;}
 let b=null,bd=-1;for(let i=0;i<6;i++){const c=[X[0]+Math.random()*X[1],X[2]+Math.random()*X[3]],d=mates.reduce((a,q)=>Math.min(a,Math.abs(FB[q.f.id].at[0]-c[0])+Math.abs(FB[q.f.id].at[1]-c[1])),99);if(d>bd){bd=d;b=c;}}st.at=b;};}
/* hop: a second after a big one opens; everybody has her own moment. Ploy only when nobody could notice */
function nfHop(id,t){if(!nfLive()||ffCalm()||id==="fah"&&nfNow>=1)return 0;const q=CAMP_FB[id];if(q&&!(q.act==="sky"&&q.here))return 0;const P=id==="ploy"?9000:nfNow>=1?2100:3600,k=(t+hashStr(id)%5000)%P;return k<720?Math.abs(Math.sin(k/720*Math.PI*2))*(id==="ploy"?2.5:6):0;}
const nfCheer=t=>nfLive()&&(t%9000)<2600;
/* the little ones stay up on these nights: where the j-th child stands, or null */
function nfKids(j,t){if(!nfOn())return null;const x=[38,60,82,104,48,71][j%6]+(j>5?9:0),y=[136,143,138,145,153,155][j%6],h=ffCalm()||!nfLive()?0:Math.abs(Math.sin(t/150+j*1.7))*(((t+j*700)%2600)<1300?5:0);return {x,y:y-h,dy:Math.floor(t/(nfLive()?160:600)+j)%2};}
const NF_SAY=["Fireworks!","Whoa!","More!","So pretty!","Look!","A heart!","Huge!","Boom!"];
const CTALK_NF=[
 [["k","Whoa!! That one's bigger than our ring!"],["c","Don't even think of jumping up to kick it."]],
 [["m","That pink one looks like a steamed cupcake~"],["k","Now I'm hungry!"]],
 [["r","The light came two seconds before the sound. About 700 meters away."],["f","Can't you just watch!?"]],
 [["f","I'm not covering my ears! I'm fixing my hair."],["p","…You can stand next to me."]],
 [["p","…It's pretty."],["k","Ploy smiled! I saw it!"],["p","The light got in my eyes."]],
 [["s","Coach! Fireworks! Fireworks!"],["c","I see them. I'm not blind."]],
 [["c","Fireworks are beautiful because they give it all at once."],["r","With that plan, you're out of gas in round one."]],
 [["m","Can I make a wish?"],["r","Wishes are for shooting stars."],["m","Then I'll wish twice~"]],
 [["k","The next one's red, for sure!"],["f","Gold, obviously!"],["p","…Green."]],
 [["d","(crawls under the ring)"],["m","It's okay. Mali's right here."]],
 [["s","That one was a heart! Did you see?"]],
 [["f","They're all going off at once… Somebody hold my sleeve."],["m","Got you~"]],
 [["f","Give it here! I'll light one. If I know when it goes off, I'm fine."],["c","No! Just stand there and watch."]],
 [["k","Manager, try tapping the sky!"]],
 [["r","I've counted thirty-seven tonight."],["k","Rin, you're allowed to breathe!"]],
 [["p","Sounds just like kicking pads."],["c","Then kick that loud tomorrow."]],
 [["t","In my day we had only lamps. …This is better."]],
 [["b","My camera's in the room. …Never mind. Eyes are enough."]],
 [["B","It's so, so lovely!"],["k","Baibua is jumping higher than the fireworks!"]],
 [["T","Oh wow, so pretty! One more, please!"]],
 [["A","No camera tonight. I want to see it myself."]],
 [["C","By the sea you get two. One is in the water."]]];
const CTALK_NF1=[[["k","Happy New Yeeear!"],["s","Happy New Year!"]],[["m","It's the new year! Who hasn't had a hug from Mali yet~"],["f","The line is THIS long!?"]],[["c","New year. Nobody gets hurt. That's my wish."],["r","I've written that down as goal number one."]]];
const CTALK_NFP=[[["p","A birthday with fireworks… that's new."],["c","No idea who lit them. Not me."]]];
const nfTalk=mood=>mood==="night"&&nfLive()?CTALK_NF.concat(nfOn()<=3?[...CTALK_NF1,...CTALK_NF1]:[],nfOn()===1?[...CTALK_NFP,...CTALK_NFP]:[]):null;
const NF_W={kati:["Whoa, look!","One more!"],mali:["So pretty~","Wow!"],rin:["Number thirty-eight.","Beautiful. …No math needed."],ploy:["…Mm. Pretty."],fah:["I wasn't startled!","Stay right there. Don't move."],c:["Hm. Pretty."],d:["Woof!?"]};
{const _w=ctWord;ctWord=function(id){const W=nfLive()&&NF_W[id];return W&&Math.random()<.65?W[Math.floor(Math.random()*W.length)]:_w.apply(this,arguments);};}
/* a tap on the night sky */
document.addEventListener("click",e=>{const cv=e.target&&e.target.closest&&e.target.closest('canvas.campcv[data-act="campmenu"]');if(!cv||!nfOn()||cv.__caMood!=="night"||UI.modal||UI.scene||UI.campMenu||typeof G==="undefined"||!G)return;
 const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*320,y=(e.clientY-r.top)/r.height*180;if(y>58||x<88)return;e.stopPropagation();e.preventDefault();
 const n=performance.now();if(NF_TAP.length>7)NF_TAP.shift();NF_TAP.push({t:n,x,y:Math.max(10,Math.min(44,y)),d:(Math.random()-.5)*8,r:19+Math.random()*9,k:NF_K[Math.floor(Math.random()*NF_K.length)],c:NF_C[Math.floor(Math.random()*NF_C.length)],c2:"#ffffff"});nfSeen=n;
 AU.resume();AU.sfx("hypop");if(typeof buzz==="function")buzz(8);if(!nfTap1){nfTap1=1;try{MTM_STATS.track("nyfw_tap",{day:nfOn()});}catch(x2){}}if(typeof startLoops==="function"&&ffCalm())startLoops();},true);
let nfTap1=0;
/* v1.91.622 (Man, 31 Dec 12:40: "when the fireworks over the camp spell Muay Thai Moe, everybody wishes each other a happy New Year"): as the three words stand in the sky the whole yard calls it out,
   one after the other from left to right, and hops. Until the middle of January; after that they only cheer, as before */
const NF_HNY={kati:"Happy New Yeeear!",mali:"Happy New Year~",rin:"Happy New Year",ploy:"…Happy New Year.",fah:"Happy New Year! Yay!",c:"Happy New Year, all!",s:"Happy New Year!",me:"Happy New Year!",d:"Woof!"},NF_HMS=4300;
/* how long the name has been up, or -1 */
function nfWishE(t){if(!nfOn()||nfOn()>15||!nfLive()||typeof ffCalm==="function"&&ffCalm())return -1;const k=nfNow;if(k<=.3)return -1;const n=Math.floor(t/230);for(let i=5;i<26;i++){const m=n-i,w=((m%144)+144)%144;if(w===4||k>=1&&w===76){const e=t-m*230-1300;return e>=0&&e<NF_HMS?e:-1;}}return -1;}
function nfWish(ctx,t,S,P,POS){const e=nfWishE(t);if(e<0)return false;const L=[],add=(k,at,tx)=>{if(at&&isFinite(at[0])&&isFinite(at[1])&&at[0]>4&&at[0]<316)L.push({k,x:at[0],y:at[1],tx});};
 for(const k in POS){const v=POS[k];if(k==="s"){(v||[]).slice(0,2).forEach((q,i)=>add("s"+i,q,i?"Happy New Year!":NF_HNY.s));continue;}if(!(k==="c"||k==="me"||k==="d"||G.F[k])||!Array.isArray(v))continue;add(k,v,NF_HNY[k]||"Happy New Year!");}
 if(L.length<2)return false;L.sort((a,b)=>a.x-b.x);ctx.save();ctx.font=`700 ${7*S}px "Chakra Petch","IBM Plex Sans Thai",sans-serif`;ctx.textAlign="center";ctx.textBaseline="middle";
 /* those in front speak from just over their heads; whoever would cover them speaks a line higher */
 const B=[];L.forEach((q,i)=>{q.d=i*190;q.w=Math.min(96,ctx.measureText(typeof val==="function"?val(q.tx):q.tx).width/S+8);});
 [...L].sort((a,b)=>b.y-a.y).forEach(q=>{let x=Math.max(2,Math.min(318-q.w,q.x-q.w/2)),y=q.y-13;for(let n=0;n<9&&B.some(b=>x<b.x+b.w+1&&x+q.w+1>b.x&&y<b.y+12&&y+12>b.y);n++)y-=4;if(y<58)return;B.push({x,y,w:q.w,q});});
 for(const b of B){const u=(e-b.q.d)/130;if(u<=0||e>NF_HMS-260&&e>NF_HMS-260+b.q.d*.1)continue;const k=Math.min(1,u),o=u<1?(1-k)*3:0;ctx.globalAlpha=k;P(b.x-.5,b.y-.5+o,b.w+1,11.5,"#1b1230");P(b.x,b.y+o,b.w,10.5,"#fff7d6");P(Math.max(b.x+3,Math.min(b.x+b.w-5,b.q.x-1)),b.y+10.5+o,2,2,"#fff7d6");ctx.fillStyle="#6b1230";ctx.fillText(b.q.tx,(b.x+b.w/2)*S,(b.y+5.6+o)*S,(b.w-3)*S);}
 ctx.restore();return true;}
{const _t=campTalk;campTalk=function(ctx,G,t,S,P,POS,mood){return mood==="night"&&!(typeof window!=="undefined"&&window.__campTalk===false)&&nfWish(ctx,t,S,P,POS)?true:_t.apply(this,arguments);};}
{const _h=nfHop;nfHop=function(id,t){const e=nfWishE(t);if(e<0)return _h.apply(this,arguments);const q=CAMP_FB[id];if(q&&!(q.act==="sky"&&q.here))return 0;const k=e-hashStr(id)%500;return k>0&&k<2100?Math.abs(Math.sin(k/700*Math.PI*2))*(id==="ploy"?2.5:6):0;};}
