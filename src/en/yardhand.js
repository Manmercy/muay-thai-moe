/* ================= v1.91.561 (Man, 27 Dec 2026): "when I poke somebody on the camp page, a pixel hand should do the poking; press and hold to pick her up, and each one reacts in her own way" =================
   Tap: the glove pokes, she hops and says a word (micro.js). Hold a third of a second: the glove takes her by the hair ribbon, she dangles and swings, and she lands wherever she is let go —
   in the ring she boxes, by the bag she hits it, next to somebody they talk. Kru Daeng is too heavy; the pets are stroked instead.
   A toy and nothing else: no stats, no reward, nothing to do every day. Off for people who asked their phone for less motion. */
const HD={id:null,mode:"",t0:0,x:0,y:0,px:0,py:0,ang:0,w:0,vx:0,vy:0,lt:0,lag:{},pk:null,du:[],hr:[],sup:0,n:0,tp:0,L:null};
const HD_PX={"hp":["........kkkkk",".......kwwwwwkkkk",".kkkkkkkwwwwwwrrgk","kwwwwwwwwwwwwwrrgrk","kwwwwwwwwwwwwwrrgrk",".kkkkkkkwwwwwwrrgrk","......kwwkwwwwrrgrk","......kWWkwwwwrrgrk",".......kwwkwwWrrgrk",".......kWWkwWWrrgk","........kkWWWkkkk","..........kkk"],"ho":[".......krrggrrk",".......krrggrrk","......kkrrggrrkk",".....kwwwwwwwwwwk","....kwwwwwwwwwwwwk",".kkkwwwwwwwwwwwwwWk","kwwwwwwwwwwwwwwwwWk","kwwwwwwwkwwwkwwwkwWk",".kwwkkwwkwwwkwwwkwWk",".kwwkkwwkkwwkkwwkkWk","..kk.kwwk.kwwkkwwkk",".....kWWk.kWWk.kWWk","......kk...kk...kk"],"hc":["......krrggrrk","......krrggrrk",".....kkrrggrrkk","....kwwwwwwwwwwk","...kwwwwwwwwwwwwk","...kwwwwwwwwwwwWk","..kwwkwwkwwkwwkWk","..kwwkwwkwwkwwkWk","..kwWkwWkwWkwWkWk","...kkwkkwkkwkkWk","....kkkkkkkkkkk"]};
const HD_C={k:"#1a1026",w:"#fff6e6",W:"#d9cfe6",r:"#e23b4e",g:"#f2c14e"};
/* how each one hangs: which frames, how fast, how much she swings */
const HD_T={kati:["knee",85,1],mali:["win",170,1.25],rin:["guard",0,.35],ploy:["punch",105,.8],fah:["win",110,1.7],x:["walk",80,1],limp:["idle",420,1.15]};
const HD_UP={kati:["Whoa! I'm in the air!","My feet can't reach!","Let me kick first!"],mali:["Wow~ so high","More, more!","I can see the kitchen~"],rin:["…Please put me down","This is not on the schedule","Two metres up"],ploy:["Hey! I'm heavy, you know","Don't tease me","…People are watching"],fah:["I'm flyyying!","I-I'm not having fun!","Higher! Hurry!"],x:["Eek!","Put me down!","I'm floating!"],limp:["Phew… carry me to bed","Thanks for carrying me"],hurt:["Ow… gently, please"]};
const HD_DN={kati:["Nice landing!","Back to training!"],mali:["Can we go again~?","Thump! Hehe"],rin:["Noted.","Please tell me first next time"],ploy:["My hair is a mess now","Once is enough, okay?"],fah:["Again! Hurry!","Hmph! Easy!"],x:["Hup!","You scared me!"],limp:["Pant…"],hurt:["Ow…"],ring:["In the ring!"],hey:["Oh! Where did you come from?"],rain:["I'm soaked!","Running back!","It's raining, you know!"],c:["I weigh eighty kilos!","Go hug the heavy bag!","You will hurt your back!"]};
const HD_PET={d:"Awoo~",cat:"Purrr",rooster:"Cluck cluck",turtle:"…",otter:"Squeak squeak!"};
Object.assign(CT_SAY,{rooster:["Cock-a-doodle!"],turtle:["…"],otter:["Squeak!"]});
const hdPick=(L,n)=>L[n%L.length],hdMoodOf=f=>f.injury?"hurt":(f.fatigue||0)>=60?"limp":HD_UP[f.id]?f.id:"x",hdLine=(id,s)=>{CT.nh=1;CT.id=id;CT.tx=s;CT.t0=performance.now();};
FXN.hdup=(D,t)=>{SV.o(D,t,"triangle",300,.2,.003,.16,860);SV.wood(D,t,.1,1);};
FXN.hddn=(D,t)=>{SV.o(D,t,"sine",170,.5,.002,.13,64);SV.n(D,t,"lowpass",900,.7,.26,.06);};
FXN.hdslip=(D,t)=>{for(let i=0;i<4;i++)SV.n(D,t+i*.05,"bandpass",2200-i*260,4,.16,.03);SV.o(D,t+.2,"sine",120,.55,.002,.16,50);SV.n(D,t+.2,"lowpass",700,.7,.3,.08);};
FXN.hdpat=(D,t)=>{SV.n(D,t,"lowpass",1400,.6,.12,.05);};
const hdCv=e=>{const q=e.target&&e.target.closest?e.target:null,v=q&&q.closest(".tripvan"),c='canvas.campcv[data-act="campmenu"]';return q&&(v?v.parentElement.querySelector(c):q.closest(c));}, /* v1.91.567: the truck's button lies over the picture */
 hdXY=(cv,e)=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left)/r.width*320,(e.clientY-r.top)/r.height*180];};
document.addEventListener("pointerdown",e=>{const cv=hdCv(e);if(!cv||!e.isPrimary||e.button>0||HD.mode&&HD.mode!=="land"||!CT.pos||typeof G==="undefined"||!G||UI.modal||UI.scene||mcRM())return;
  const q=hdXY(cv,e),id=ctFind(q[0],q[1]);clearTimeout(HD.tm);HD.want=null;if(!id||id==="kh")return;Object.assign(HD,{want:id,cv,mouse:e.pointerType==="mouse",sx:e.clientX,sy:e.clientY,px:q[0],py:q[1]});HD.tm=setTimeout(()=>hdGrab(id),220);},{passive:true,capture:true});
document.addEventListener("pointermove",e=>{if(!e.isPrimary||(!HD.want&&!HD.mode))return;if(HD.want){if(Math.hypot(e.clientX-HD.sx,e.clientY-HD.sy)>9){clearTimeout(HD.tm);const id=HD.want;HD.want=null;if(HD.mouse?hdCv(e):HD.own)hdGrab(id);}}
  if(HD.mode==="hold"){const cv=HD.cv.isConnected?HD.cv:document.querySelector('canvas.campcv[data-act="campmenu"]');if(!cv){hdEnd();return;}HD.cv=cv;[HD.px,HD.py]=hdXY(cv,e);}},{passive:true,capture:true});
for(const ev of ["pointerup","pointercancel"])document.addEventListener(ev,e=>{if(!e.isPrimary)return;clearTimeout(HD.tm);HD.want=null;if(HD.mode==="hold")hdLetGo();else if(HD.mode==="pat"||HD.mode==="heavy"){HD.sup=performance.now()+400;if(HD.mode==="pat")hdEnd();}},{passive:true,capture:true});
/* v1.91.578 (Man's clip from the iPhone: the page slid and the text menu came up instead). The first touch is claimed when a finger lands on somebody, before the phone can scroll or select;
   the page still scrolls from anywhere else on the picture. A claimed tap gives its click back by hand. */
const hdFree=()=>CT.pos&&typeof G!=="undefined"&&G&&!UI.modal&&!UI.scene&&!mcRM()&&UI.tab==="home";
function hdTouch(el){el.addEventListener("touchstart",e=>{HD.own=0;const t=e.touches.length===1&&e.touches[0],cv=t&&hdCv(e);if(!cv||!hdFree()||HD.mode&&HD.mode!=="land")return;const q=hdXY(cv,t);if(!ctFind(q[0],q[1])||!e.cancelable)return;e.preventDefault();HD.own=1;HD.tp0={x:t.clientX,y:t.clientY,t:performance.now()};},{passive:false});
  el.addEventListener("touchmove",e=>{if((HD.own||HD.mode)&&e.cancelable)e.preventDefault();},{passive:false});
  el.addEventListener("touchend",e=>{if(!HD.own)return;HD.own=0;const t=e.changedTouches[0],p=HD.tp0;if(!t||!p||HD.mode||performance.now()<HD.sup||Math.hypot(t.clientX-p.x,t.clientY-p.y)>12)return;const to=el.isConnected?el:document.querySelector('canvas.campcv[data-act="campmenu"]');if(to)to.dispatchEvent(new MouseEvent("click",{bubbles:true,cancelable:true,clientX:t.clientX,clientY:t.clientY,view:window}));},{passive:false});
  el.addEventListener("touchcancel",()=>{HD.own=0;},{passive:true});
  el.addEventListener("contextmenu",e=>{if(HD.own||HD.mode||HD.want||performance.now()<HD.sup)e.preventDefault();});}
function hdEnd(){const t=performance.now();if(HD.mode==="pat"||HD.mode==="heavy")HD.lag[HD.id]=(HD.lag[HD.id]||0)+t-HD.t0;HD.mode="";HD.id=null;}
/* the walkers that follow a fixed path stand still while a hand is on them, and carry on from the same spot */
const hdLag=(k,t)=>(HD.lag[k]||0)+(HD.id===k&&(HD.mode==="pat"||HD.mode==="heavy")?t-HD.t0:0);
function hdGrab(id){HD.want=null;if(HD.mode==="land"){HD.mode="";HD.id=null;}if(HD.mode||UI.modal||UI.scene||UI.tab!=="home"||!HD.L)return;const now=performance.now(),L=HD.L,f=G.F[id];
  if(f){if(!L.shelter&&typeof GPASS!=="undefined"&&GPASS.t0>=0&&GPASS.fz.includes(id))return;const FB=fbStore(L),cp=CT.pos&&CT.pos[id],st=L.shelter?{pos:cp&&[cp[0],cp[1]+40]}:FB[id];if(!st||!st.pos)return;st.with=null;HD.bk=null;Object.assign(HD,{id,mode:"hold",t0:now,lt:now,x:st.pos[0],y:st.pos[1],ang:0,w:0,vx:0,vy:0,n:HD.n+1,m:hdMoodOf(f),say:now+2300});hdLine(id,hdPick(HD_UP[HD.m],HD.n));}
  else if(id==="c")Object.assign(HD,{id,mode:"heavy",t0:now,slip:0,n:HD.n+1});
  else{Object.assign(HD,{id,mode:"pat",t0:now,hn:0});if(HD_PET[id])hdLine(id,HD_PET[id]);}
  HD.sup=now+1e6;AU.resume();AU.sfx(id==="d"?"dog":id==="cat"?"cat":"hdup");buzz(18);if(G.flags)G.flags.hdTip=1;try{if(!HD.tr){HD.tr=1;window.MTM_STATS&&MTM_STATS.track("yard_pick",{who:f?(f.canon?id:"other"):id});}}catch(e){}}
/* where she would come down from here: the ring floor, or the yard */
function hdGround(x,y,L){const [rx,ry]=L.ring;if(x>rx+14&&x<rx+110&&y>ry-46&&y<ry+38)return {y:ry+30,k:"ring"};return {y:clamp(y,138,176),k:"yard"};}
function hdLetGo(){const L=HD.L,g=hdGround(HD.x,HD.y,L);HD.sup=performance.now()+400;const d=Math.max(0,g.y-HD.y);HD.vy=clamp(HD.vy,-190,160);HD.vx=clamp(HD.vx,-210,210);if(g.k==="ring")HD.vx*=.25;
  const T=(-HD.vy+Math.sqrt(HD.vy*HD.vy+2*820*d))/820;Object.assign(HD,{mode:"fall",g,T:Math.max(.06,T),tf:performance.now(),a0:HD.ang,b:0,flip:Math.abs(HD.vx)>105&&T>.24?Math.sign(HD.vx):0});AU.sfx("tick");}
function hdDust(x,y,n){for(let i=0;i<n;i++)HD.du.push({x,y,s:(i%2?1:-1)*(6+Math.random()*16),h:2+Math.random()*5,t:performance.now()});}
function hdLand(f,t,L){const FB=fbStore(L),st=FB[f.id]||(FB[f.id]={}),x=HD.x,y=HD.g.y;let line=hdPick(HD_DN[HD.m],HD.n);/* v1.91.572 (Man, 28 Dec: "I can't pick anybody up on the phone" — he was in the rainy months, where the hand was switched off): she can be lifted out from under the roof too, and runs back when she lands */if(L.shelter){HD.bk={id:f.id,x,y,t:t+720};hdLine(f.id,hdPick(HD_DN.rain,HD.n));HD.mode="land";HD.tl=t;return;}Object.assign(st,{pos:[x,y],at:[x,y],act:"rest",end:t+3400,with:null,here:true,onTrack:false,lt:t});
  if(!f.injury&&HD.m!=="limp"){let near=null;for(const k in FB){const o=FB[k];if(k!==f.id&&o.pos&&CT.pos[k]&&["rest","shadow","chat"].includes(o.act)&&Math.abs(o.pos[0]-x)<24&&Math.abs(o.pos[1]-y)<15){near=[k,o];break;}}
    if(HD.g.k==="ring"){st.act="shadow";st.end=t+9000;line=HD_DN.ring[0];}
    else if(Math.abs(x-L.bag[0])<20&&Math.abs(y-L.bag[1])<22){st.act="bag";st.slot=0;st.end=t+9000;}
    else if(near){const [k,o]=near,s=x<o.pos[0]?-1:1;Object.assign(st,{act:"chat",with:k,end:t+7000,at:[clamp(o.pos[0]+s*26,14,306),o.pos[1]]});Object.assign(o,{act:"chat",with:f.id,end:t+7000,at:[...o.pos],onTrack:false});HD.hey=[k,t+1250];}}
  hdLine(f.id,line);HD.mode="land";HD.tl=t;}
function hdBack(id,t,x,y){const b=HD.bk;if(!b||b.id!==id)return null;const u=(t-b.t)/1100;if(u>=1){HD.bk=null;return null;}const q=Math.max(0,u);return [b.x+(x-b.x)*q,b.y+(y-b.y)*q,x<b.x];}
function hdHand(P,k,x,y,u,fl){const R=HD_PX[k];R.forEach((r,j)=>{for(let i=0;i<r.length;){const c=r[i];let n=1;while(r[i+n]===c)n++;if(c!==".")P(fl?x+(20-i-n)*u:x+i*u,y+j*u,n*u+.12,u+.12,HD_C[c]);i+=n;}});}
/* called for every fighter in the yard: true = she is in our hand (or on her way down) and has been drawn here */
function hdYard(ctx,f,t,S,P,L,POS,D){const cv=ctx.canvas;if(L.lineup||!cv.dataset||cv.dataset.act!=="campmenu")return false;HD.L=L;
  if(!HD.ff){HD.ff=1;setTimeout(()=>{try{document.fonts.load('700 21px "Chakra Petch","IBM Plex Sans Thai",sans-serif',JSON.stringify([CT_SAY,HD_UP,HD_DN,HD_PET]));}catch(e){}},1200);} /* the letters are fetched before the first poke, or the first bubble is blank */
  if(!cv._hd){cv._hd=1;hdTouch(cv);}
  {const v=cv.parentElement&&cv.parentElement.querySelector(".tripvan");if(v&&!v._hd){v._hd=1;hdTouch(v);}}
  if(HD.hey&&t>HD.hey[1]){if(POS[HD.hey[0]]&&!HD.mode)hdLine(HD.hey[0],HD_DN.hey[0]);HD.hey=null;}
  if(HD.id!==f.id||!["hold","fall","land"].includes(HD.mode))return false;if(!G.F[HD.id]){hdEnd();return false;}
  if(L.two&&HD.mode==="hold"&&(CB.cam===0||CB.cam===320)&&(L.area?HD.px<9:HD.px>311)){HD.eg=HD.eg||t;if(t-HD.eg>420){HD.eg=0;const q=fbStore(L)[f.id];if(q){q.ar=L.area?0:1;q.arE=t+60000;}cbGo(!L.area);AU.sfx("whup");}}else HD.eg=0; /* carried to the edge: the picture follows to the other yard */
  const dt=clamp((t-HD.lt)/1000,.001,.05);HD.lt=t;const T=HD_T[HD.m==="hurt"?"limp":HD.m]||HD_T.x;let sx=1,sy=1,row=T[0],fr=T[1]?Math.floor(t/T[1])%4:0;
  if(HD.mode==="hold"){const tx=clamp(HD.px,12,308),ty=clamp(HD.py+(HD.mouse?35:-13),50,176),k=1-Math.exp(-dt*17),ox=HD.x,oy=HD.y;HD.x+=(tx-HD.x)*k;HD.y+=(ty-HD.y)*k;const q=1-Math.exp(-dt*14);HD.vx+=((HD.x-ox)/dt-HD.vx)*q;HD.vy+=((HD.y-oy)/dt-HD.vy)*q;
    const tg=clamp(-HD.vx*.0052*T[2],-1.15,1.15)+Math.sin(t/420)*.05*T[2];HD.w+=((tg-HD.ang)*88-HD.w*6.2)*dt;HD.ang+=HD.w*dt;if(t>HD.say){HD.n++;HD.say=t+2400;hdLine(f.id,hdPick(HD_UP[HD.m],HD.n));AU.sfx("whrise"+(2+HD.n%4));}}
  else if(HD.mode==="fall"){HD.vy+=820*dt;HD.y+=HD.vy*dt;HD.x=clamp(HD.x+HD.vx*dt,14,306);const u=clamp((t-HD.tf)/1000/HD.T,0,1);if(!HD.b)HD.ang=HD.a0+((HD.flip?HD.flip*Math.PI*2:0)-HD.a0)*u;if(HD.y>=HD.g.y&&HD.vy>0){HD.y=HD.g.y;HD.ang=0;hdDust(HD.x,HD.g.y,HD.b?3:7);if(!HD.b)AU.sfx("hddn");if(!HD.b&&HD.vy>130){HD.b=1;HD.vy*=-.36;HD.vx*=.3;HD.q=t;}else hdLand(f,t,L);}if(HD.b&&HD.y<HD.g.y){const z=(t-HD.q)/120;if(z<1){sx=1.16-.16*z;sy=.84+.16*z;}}}
  if(HD.mode==="land"){const z=(t-HD.tl)/130;if(z<1){sx=1.22-.22*z;sy=.76+.24*z;}row=HD.m==="limp"||HD.m==="hurt"?"idle":HD.m==="rin"?"idle":"win";fr=Math.floor(t/150)%4;if(t-HD.tl>720){HD.mode="";HD.id=null;}}
  const x=HD.x,y=HD.y,gr=y-38,held=HD.mode==="hold",g=held?hdGround(x,y,L):HD.g,fl=(HD.vx<-12);POS[f.id]=held?gr<60?[x,gr+2,x>160?-1:1]:[x,gr-13]:[x,y-40];
  if(HD.mode!=="land")D.push({y:g.y-.5,f:()=>{const h=clamp(1-(g.y-y)/130,.35,1);ctx.fillStyle="rgba(20,10,24,.34)";ctx.beginPath();ctx.ellipse(x*S,(g.y-1)*S,11*h*S,3*h*S,0,0,7);ctx.fill();}});
  D.push({y:HD.mode==="land"?y:1200,f:()=>{ctx.save();ctx.imageSmoothingEnabled=true;const mid=HD.mode==="fall"&&HD.flip&&!HD.b;ctx.translate(x*S,(mid?y-20:HD.mode==="hold"?gr:y)*S);ctx.rotate(HD.ang);ctx.scale(sx,sy);const sh=sheetFor(f),fo=(mid?20:HD.mode==="hold"?38:0)*S;drawFrame(ctx,sh,ROW[row],fr,0,fo,46*S*ringK(f),fl);if(typeof dsOn==="function"&&dsOn(G))dsMask(ctx,sh,ROW[row],fr,0,fo,46*S*ringK(f),fl);ctx.restore();if(held)hdHand(P,"hc",x-14.5,gr-10,1.45);}});
  return true;}
/* Kru Daeng: up a hair, shaking, then the glove slips */
function hdCoach(t){if(HD.id!=="c"||HD.mode!=="heavy")return [0,0];const e=t-HD.t0;if(!HD.slip&&e>950){HD.slip=t;AU.sfx("hdslip");buzz(30);hdLine("c",hdPick(HD_DN.c,HD.n));hdDust(CT.pos.c[0],CT.pos.c[1]+40,8);}
  if(HD.slip){if(t-HD.slip>520)hdEnd();return [0,0];}return [Math.sin(t/17)*.7,Math.min(1.6,e/300)+Math.abs(Math.sin(t/60))*.7];}
/* on top of everybody: the poking finger, the hand on the coach or a pet, dust and hearts */
function hdPost(ctx,t,S,P,POS){const cv=ctx.canvas;if(!cv.dataset||cv.dataset.act!=="campmenu")return;
  const k=HD.pk;if(k){const e=t-k.t0,at=POS[k.id];if(e>430||!at||HD.mode)HD.pk=null;else if(e>=0){const sm=!G.F[k.id]&&k.id!=="c",s=at[0]>262?-1:1,o=e<80?15*(1-e/80):e<190?0:(e-190)/240*17;ctx.save();ctx.globalAlpha=e>330?1-(e-330)/100:1;hdHand(P,"hp",s>0?at[0]+(sm?5:8)+o:at[0]-(sm?5:8)-o-30,at[1]+(sm?1:11),1.5,s<0);ctx.restore();}}
  if(HD.mode==="heavy"&&POS.c){const e=t-HD.t0,z=HD.slip?(t-HD.slip)/520:0;ctx.save();if(z)ctx.globalAlpha=Math.max(0,1-z);hdHand(P,"hc",POS.c[0]-14.5+(z?0:Math.sin(t/19)*1.1),POS.c[1]-9-(z?z*34:Math.abs(Math.sin(t/60))),1.45);ctx.restore();}
  if(HD.mode==="pat"&&POS[HD.id]){const at=POS[HD.id],e=t-HD.t0,n=Math.floor(e/330);if(n>HD.hn){HD.hn=n;AU.sfx("hdpat");HD.hr.push({x:at[0]+(n%2?7:-7),y:at[1]-4,t});}hdHand(P,"ho",at[0]-10+Math.sin(e/165)*3,at[1]-14+Math.abs(Math.sin(e/165))*3,1);}
  HD.hr=HD.hr.filter(h=>{const u=(t-h.t)/800;if(u>=1)return false;const x=h.x+Math.sin(u*6)*2,y=h.y-u*18;for(const [a,b,c] of [[0,0,2],[3,0,2],[0,1,5],[1,2,3],[2,3,1]])P(x+a,y+b,c,1,u>.8?"#ff9db0":"#ff4d6d");return true;});
  HD.du=HD.du.filter(d=>{const u=(t-d.t)/420;if(u>=1)return false;const r=2.6*(1-u)+.6;P(d.x+d.s*Math.sqrt(u),d.y-2-d.h*Math.sin(u*Math.PI),r,r,u<.5?"#f0d9b8":"#c79a72");return true;});}
