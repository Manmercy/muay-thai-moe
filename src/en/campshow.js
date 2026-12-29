/* v1.91.578 (Man, 29 Dec: "find places for fun animation, make the effects more wow" → "put them in"): moments on the camp picture itself.
   1 something was built: the camera goes to the lot, the house rises out of the dust and pops, the kids run over and cheer
   2 the camp went up a level: a sweep of light turns the old buildings into the new ones
   3 a belt, a cup, a title came home: everybody lines up in front of the camp, the winner in the middle
   4 the sky changes slowly (the sun sinks behind the hills, the moon comes up) and the lamps come on one by one
   5 the promotion sign is a billboard with the camp's best fighter on it (four stages)
   Nothing hooks into the shop: the picture remembers what it last showed (G.flags.cv) and plays the difference the next time it is on screen. */
const CS_FRONT=["dorm","shrine","lights","brand","gym"],CS_KEYS=()=>[...CS_FRONT,...CB_K,"hill"];
const csSnap=G=>{const k={};for(const n of CS_KEYS())k[n]=(G.fac&&G.fac[n])||0;return {lv:campLevel(G),k,h:(G.honors||[]).length};};
const CSH={on:null,idle:0,cheer:null},CS_H=900,CS_GAP=460,CS_SW=1700;
const csBusy=()=>typeof UI!=="undefined"&&(UI.modal||UI.scene)||typeof HD!=="undefined"&&(HD.mode||HD.own)||typeof document!=="undefined"&&document.hidden;
const csOff=G=>G.noCoach||typeof JUICE_RM==="function"&&JUICE_RM()||typeof SETTINGS!=="undefined"&&SETTINGS.classicCamp;
/* what the picture has not shown yet */
function csDiff(G,cv){const now=csSnap(G),it=[];for(const n of CS_KEYS()){const a=cv.k[n]||0,b=now.k[n];if(b>a&&!(n==="shop"&&!(typeof stfOn==="function"&&stfOn(G)))&&!(n==="gym"&&a>=2)&&(CS_FRONT.includes(n)||cbOn(G)))it.push({k:n,a,b,area:CS_FRONT.includes(n)?0:1});}
  const lv=now.lv>cv.lv?[cv.lv,now.lv]:null,hn=now.h>cv.h?(G.honors||[])[now.h-1]:null,win=hn&&hn.kind!=="defense"&&campPeople(G).some(p=>p.f.id===hn.id)?hn.id:null;return it.length||lv||win?{it,lv,win,now}:null;}
/* once a frame, home picture only: null, or what is going on */
function csTick(ctx,G,t){if(!tkHome(ctx)||typeof G==="undefined"||!G)return null;const f=G.flags||(G.flags={});
  if(!f.cv||!f.cv.k||csOff(G)){f.cv=csSnap(G);CSH.on=null;return null;}
  let o=CSH.on;
  if(!o){const d=csDiff(G,f.cv);if(!d){const n=(G.honors||[]).length;if(f.cv.h!==n||f.cv.lv!==campLevel(G))f.cv=csSnap(G);CSH.idle=t;return null;}
    o={...d,wait:1};if(csBusy()){CSH.idle=t;return csHold(o);}if(t-CSH.idle<(o.win?120:420))return csHold(o);
    o=CSH.on={...d,t0:t,went:0,snd:{},off:0,last:t};f.cv=d.now;let q=t; /* the running order: the winner, the level, the front of the camp, then the yard behind */
    if(UI.campBack&&(o.win||o.lv||o.it.some(i=>!i.area))){cbGo(false);q+=CB_MS+100;}
    if(o.win){o.wt=q;q+=5600;}if(o.lv){o.lt=q+250;q+=CS_SW+1500;}
    for(const area of [0,1]){const L=o.it.filter(i=>i.area===area);if(!L.length)continue;if(area&&!UI.campBack){o.go=q;q+=CB_MS+250;}L.slice(0,5).forEach((i,j)=>{i.t=q+j*CS_GAP;});L.slice(5).forEach(i=>{i.t=q-1e5;});q+=(Math.min(5,L.length)-1)*CS_GAP+CS_H+1900;if(area&&!UI.campBack)o.back=q;}
    o.end=q;}
  if(csBusy())o.off+=Math.max(0,t-o.last);o.last=t;t-=o.off;o.t=t; /* a window over the camp holds the moment still */
  if(o.go&&t>=o.go){if(!UI.campBack){cbGo(true);AU.sfx("whup");o.went=1;}o.go=0;}
  if(o.back&&t>=o.back){if(o.went&&UI.campBack&&!csBusy()){cbGo(false);AU.sfx("whup");}o.back=0;}
  const once=(n,at,fn)=>{if(at&&t>=at&&!o.snd[n]){o.snd[n]=1;if(t-at<400)fn();}};
  once("w",o.wt,()=>{AU.sfx("champ");buzz([20,60,20,60,40]);});once("l",o.lt,()=>AU.sfx("whup"));once("l2",o.lt&&o.lt+CS_SW,()=>{AU.sfx("level");buzz(30);});
  for(const i of o.it){once("h"+i.k,i.t,()=>{AU.sfx("cuham");buzz([8,140,8,140,8]);});once("p"+i.k,i.t+CS_H,()=>{AU.sfx("cupop");buzz(24);});}
  if(t>=o.end&&!o.go&&!o.back){CSH.on=null;return null;}
  return o;}
const csHold=o=>({...o,hold:1,t:0,it:o.it.map(i=>({...i,t:Infinity})),lt:o.lv?Infinity:0,wt:o.win?Infinity:0});
/* the level a part of the picture is drawn at just now */
const csLv=(SH,k,v)=>{const i=SH&&SH.it.find(q=>q.k===k);return i&&SH.t<i.t+CS_H?i.a:v;};
const csIt=(SH,k)=>SH&&SH.it.find(q=>q.k===k)||null;
const csName={shrine:"shrine_por_kae",brand:"sign",lights:"pole",gym:"beam"},csKey=n=>n.startsWith("dorm_")?"dorm":n.startsWith("fu_")?n.split("_")[1]:n.startsWith("fac_")?n==="fac_hill"?"hill":n.slice(4):n==="trail"?"hill":Object.keys(csName).find(k=>csName[k]===n)||null;
/* one sprite, wrapped in its moment. draw() paints it at rest */
function csDraw(ctx,S,SH,k,x,bot,w,h,draw,EX){const i=csIt(SH,k);if(!i){draw();return;}const u=SH.t-i.t;
  if(u<0){if(i.a)draw();return;}
  if(u<CS_H){const j=(Math.floor(u/45)%2?.7:-.7)*(u<CS_H*.92?1:0);ctx.save();
    if(!i.a){const r=1-Math.pow(1-u/CS_H,2.2);ctx.beginPath();ctx.rect((x-8)*S,(bot-h-20)*S,(w+16)*S,(h+20)*S);ctx.clip();ctx.translate(Math.round(j*S),Math.round((1-r)*h*S));}else ctx.translate(Math.round(j*S),0);
    draw();ctx.restore();EX.push({y:500,f:()=>csDust(ctx,S,u,x,bot,w,h)});return;}
  const v=u-CS_H,q=Math.exp(-v/210)*Math.cos(v/66);ctx.save();if(v<1600){ctx.translate((x+w/2)*S,bot*S);ctx.scale(1-.13*q,1+.2*q);ctx.translate(-(x+w/2)*S,-bot*S);}draw();
  if(v<130){ctx.globalCompositeOperation="lighter";ctx.globalAlpha=.75*(1-v/130);draw();draw();}ctx.restore();
  if(v<2000)EX.push({y:500,f:()=>csPop(ctx,S,v,x,bot,w,h,!!i.a,hashStr(k))});}
const csPx=(ctx,S,x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x*S),Math.round(y*S),Math.max(1,Math.round(w*S)),Math.max(1,Math.round(h*S)));};
/* round pixel puffs: a dark rim, a pale middle */
function csPuff(ctx,S,x,y,r,a){if(r<.6||a<=0)return;ctx.globalAlpha=a;for(const [q,c,dy] of [[r,"#b89a78",0],[r*.82,"#e2ccae",-.3],[r*.45,"#fbf0dd",-r*.3]])for(let j=-q;j<=q;j+=1){const hw=Math.sqrt(Math.max(0,q*q-j*j));csPx(ctx,S,x-hw,y+j+dy,hw*2,1,c);}ctx.globalAlpha=1;}
function csDust(ctx,S,u,x,bot,w,h){const r=mulberry32(19);
  for(let i=0;i<12;i++){const ph=((u/520)+r())%1,sx=x+w*r(),d=(sx-(x+w/2))*.35;csPuff(ctx,S,sx+d*ph,bot-1-ph*7,1.4+Math.sin(ph*Math.PI)*3.2,.9*(1-ph));}
  for(let i=0;i<9;i++){const ph=((u/430)+r())%1,vx=(r()-.5)*46;csPx(ctx,S,x+w/2+vx*ph,bot-h*.35-Math.sin(ph*Math.PI)*(12+r()*12)+ph*h*.3,2.4,1.1,i%2?"#c98a4e":"#8a5a30");}
  /* the hammer: swings down three times */
  const b=(u%300)/300,a=b<.45?-1.1+b*.4:b<.6?-.9+(b-.45)/.15*1.35:.45-(b-.6)/.4*1.55,hx=x+w*(Math.floor(u/300)%2?.24:.76),hy=bot-h*.42,fl=Math.floor(u/300)%2?1:-1;
  ctx.save();ctx.translate(hx*S,hy*S);ctx.scale(fl,1);ctx.rotate(a);const R=(X,Y,W,H,c)=>{ctx.fillStyle=c;ctx.fillRect(X*S,Y*S,W*S,H*S);};R(-1.2,-15,2.4,15,"#3a2414");R(-.6,-14.6,1.2,14,"#c98a4e");R(-5,-19.4,10.6,6,"#2a2436");R(-4.3,-18.7,9.2,4.6,"#a9b4c8");R(-4.3,-18.7,9.2,1.4,"#e9f0fa");ctx.restore();
  if(b>.55&&b<.75){const X=hx+fl*9,Y=hy-9;csPx(ctx,S,X-.6,Y-4,1.2,8,"#fff");csPx(ctx,S,X-4,Y-.6,8,1.2,"#fff");csPx(ctx,S,X-2,Y-2,4,4,"#ffe36b");}}
const CS_CONF=["#ff5d6c","#ffd23f","#5ec8ff","#7be07b","#ff9ddb","#ffffff"];
function csConf(ctx,S,v,x,y,n,spread,up,life,seed){const r=mulberry32(seed);for(let i=0;i<n;i++){const a=r(),vx=(r()-.5)*spread,vy=-(up*.45+r()*up),d=r()*160,s=(v-d)/1000;if(s<0||v>life)continue;const X=x+vx*s*(1-.22*s),Y=y+vy*s+72*s*s*.9+Math.sin(v/130+i)*.8;if(Y>178)continue;const w=Math.abs(Math.cos(v/90+i*2))*2+.6;ctx.globalAlpha=Math.min(1,(life-v)/400);csPx(ctx,S,X,Y,w,1.5,CS_CONF[Math.floor(a*6)]);}ctx.globalAlpha=1;}
function csStar(ctx,S,x,y,r,c){csPx(ctx,S,x-r,y-.5,r*2,1,c);csPx(ctx,S,x-.5,y-r,1,r*2,c);csPx(ctx,S,x-r*.42,y-r*.42,r*.84,r*.84,"#fff");}
function csPop(ctx,S,v,x,bot,w,h,up,seed){const cx=x+w/2,r=mulberry32(seed);
  if(v<620){const u=v/620,e=1-Math.pow(1-u,2);for(let i=0;i<14;i++){const s=i%2?1:-1,q=(.3+r()*.7)*e;csPuff(ctx,S,cx+s*(w*.35+q*w*.55),bot-1-Math.sin(u*Math.PI)*4*r(),(1.6+r()*2.4)*(1-u*.55),.95*(1-u));}}
  csConf(ctx,S,v,cx,bot-h*.85,34,w*2.1,58,2000,seed);
  for(let i=0;i<7;i++){const at=120+i*170,q=(v-at)/420;if(q<0||q>1)continue;csStar(ctx,S,x+w*(.05+.9*r()),bot-h*(.15+.85*r()),1+Math.sin(q*Math.PI)*3.4,i%2?"#ffe36b":"#fff6c8");}
  if(up&&v>80&&v<1300)for(let i=0;i<3;i++){const u=(v-80-i*130)/900;if(u<0||u>1)continue;const X=cx+(i-1)*9,Y=bot-h*.5-u*h*.75;ctx.globalAlpha=Math.min(1,(1-u)*2.2);for(const [o,c] of [[1,"#5a2d08"],[0,"#ffd23f"]])for(let j=0;j<4;j++){csPx(ctx,S,X-j-1-o,Y+j-o*.8,2+o*2,1.6+o*1.6,c);csPx(ctx,S,X+j-1-o,Y+j-o*.8,2+o*2,1.6+o*1.6,c);}ctx.globalAlpha=1;}}
/* who is happy, and where to: {x,y,g 0..1} */
function csCheer(SH,area,ctx){if(!SH||SH.hold)return null;const t=SH.t;if(SH.wt&&t>=SH.wt&&t<SH.wt+5200&&!area)return {g:0,x:160,y:150,win:1};
  if(SH.lt&&t>SH.lt+CS_SW-200&&t<SH.lt+CS_SW+1500&&!area)return {g:0,x:160,y:150};
  const L=SH.it.filter(i=>i.area===area&&t>=i.t&&i.t>0);if(!L.length)return null;const i=L[L.length-1],s=t-i.t,e=SH.end-500;if(t>e)return null;const p=csSpot(SH,i.k);return p?{g:Math.min(1,s/700,Math.max(0,(e-t)/600)),x:p[0],y:p[1],hop:t>i.t+CS_H}:null;}
const csSpot=(SH,k)=>k==="dorm"?[122,124]:k==="shrine"?[178,126]:k==="lights"?[236,146]:k==="brand"?[274,130]:k==="gym"?[136,136]:k==="hill"?[288,132]:CB_LOT[k]?[CB_LOT[k][0],CB_LOT[k][1]>100?133:130]:null;
/* a 3x5 letter set for signs and badges */
const CS_F={M:["10001","11011","10101","10001","10001"],U:["101","101","101","101","111"],A:["010","101","111","101","101"],Y:["101","101","010","010","010"],T:["111","010","010","010","010"],H:["101","101","111","101","101"],I:["1","1","1","1","1"],L:["100","100","100","100","111"],V:["10001","10001","01010","01010","00100"],".":["0","0","0","0","1"]," ":["00","00","00","00","00"],0:["111","101","101","101","111"],1:["01","11","01","01","01"],2:["111","001","111","100","111"],3:["111","001","111","001","111"],4:["101","101","111","001","001"],5:["111","100","111","001","111"],6:["111","100","111","101","111"],7:["111","001","001","010","010"],8:["111","101","111","101","111"],9:["111","101","111","001","111"],E:["111","100","110","100","111"],K:["101","110","100","110","101"],O:["111","101","101","101","111"],B:["110","101","110","101","110"],S:["111","100","111","001","111"],C:["111","100","100","100","111"],R:["110","101","110","101","101"],N:["1001","1101","1011","1001","1001"],G:["111","100","101","101","111"],W:["10001","10001","10101","11011","10001"],P:["111","101","111","100","100"],D:["110","101","101","101","110"],F:["111","100","110","100","100"]};
const csTW=(s,k)=>[...s].reduce((a,c)=>a+((CS_F[c]||CS_F[" "])[0].length+1)*k,-k);
const csText=(ctx,s,x,y,k,col)=>{ctx.fillStyle=col;for(const c of s){const g=CS_F[c]||CS_F[" "];g.forEach((r,j)=>[...r].forEach((b,i)=>{if(b==="1")ctx.fillRect(Math.round(x+i*k),Math.round(y+j*k),k,k);}));x+=(g[0].length+1)*k;}};
/* the line of light between the old camp and the new one */
const csEdge=(SH)=>{const u=Math.max(0,Math.min(1,(SH.t-SH.lt)/CS_SW)),e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;return -30+e*380;};
function csSweep(ctx,S,SH){const X=csEdge(SH),r=mulberry32(5);if(X<-28||X>348)return;ctx.save();
  for(let y=0;y<180;y+=2){const sk=(90-y)*.16,f=Math.floor(SH.t/60+y)%3*.6;for(const [dx,w,c] of [[-13,3,"rgba(255,214,90,.35)"],[-8,8,"rgba(255,236,160,.55)"],[-2,4+f,"rgba(255,255,255,.95)"],[3,5,"rgba(255,226,130,.5)"]])csPx(ctx,S,X+sk+dx,y,w,2,c);}
  for(let i=0;i<26;i++){const y=r()*176,back=r()*46,tw=Math.sin(SH.t/70+i*1.7);if(tw<0)continue;csStar(ctx,S,X+(90-y)*.16-6-back,y,.8+tw*2.4*(1-back/52),i%3?"#ffe36b":"#ffffff");}ctx.restore();}
function csBadge(ctx,S,SH){const v=SH.t-SH.lt-CS_SW+120;if(v<0||v>1900)return;const q=v<260?1+.5*Math.exp(-v/90)*Math.cos(v/45):1,al=Math.min(1,v/60,(1900-v)/300),s="LV."+SH.lv[1],k=Math.max(2,Math.round(S*2.6)),W=csTW(s,k),X=160*S,Y=(66-Math.sin(Math.min(1,v/300)*Math.PI/2)*8)*S;ctx.save();ctx.globalAlpha=Math.max(0,al);ctx.translate(X,Y);
  for(let i=0;i<14;i++){const a=i/14*6.283+v/1800,L=(26+4*(i%2))*S;ctx.fillStyle=i%2?"rgba(255,226,120,.5)":"rgba(255,255,255,.42)";for(let d=12*S;d<L;d+=2*S)ctx.fillRect(Math.round(Math.cos(a)*d*1.5),Math.round(Math.sin(a)*d*.8),2*S,2*S);}
  ctx.scale(q,q);for(const [dx,dy,c] of [[-1,0,"#4a1f0a"],[1,0,"#4a1f0a"],[0,-1,"#4a1f0a"],[0,1,"#4a1f0a"],[-1,1,"#4a1f0a"],[1,1,"#4a1f0a"],[0,2,"#4a1f0a"],[1,2,"#4a1f0a"],[-1,2,"#4a1f0a"],[0,1,"#c96a12"]])csText(ctx,s,-W/2+dx*k*.6,-k*2.5+dy*k*.6,k,c);csText(ctx,s,-W/2,-k*2.5,k,"#ffcf3a");ctx.save();ctx.beginPath();ctx.rect(-W,-k*2.5,W*2,k*2);ctx.clip();csText(ctx,s,-W/2,-k*2.5,k,"#fff3b8");ctx.restore();ctx.restore();
  csConf(ctx,S,v,60,120,24,90,64,1900,11);csConf(ctx,S,v,260,120,24,90,64,1900,12);}
/* the line-up after a title */
function csWinFx(ctx,S,SH,G){const v=SH.t-SH.wt;if(v<0||v>5600)return;
  {const q=(CSH.ln||{})[SH.win];if(q&&v<5200){const hop=Math.abs(Math.sin(SH.t/190+(campPeople(G).length>>1)))*9,x=q[0],y=q[1]-46-hop+(1-Math.min(1,v/260))*-14;ctx.save();ctx.globalAlpha=Math.min(1,v/200,(5200-v)/200);
    for(let i=0;i<12;i++){const a=i/12*6.283+v/1500,L=i%2?17:13;for(let d=9;d<L;d+=1.6)csPx(ctx,S,x+Math.cos(a)*d*1.25,y+Math.sin(a)*d*.8,1.4,1.4,i%2?"#ffe36b":"#fff6c8");}
    /* the belt over her head */
    const B=[[-15,-2.6,30,6,"#3a0f12"],[-14,-1.8,28,4.4,"#c02838"],[-14,-1.8,28,1.1,"#ef6070"],[-11.4,-2.8,5,6.4,"#8a5410"],[-10.8,-2.2,3.8,5.2,"#ffcf3a"],[6.4,-2.8,5,6.4,"#8a5410"],[7,-2.2,3.8,5.2,"#ffcf3a"],[-6,-5,12,10.8,"#8a5410"],[-5,-6,10,12.8,"#8a5410"],[-5,-4.2,10,9.2,"#ffcf3a"],[-4.2,-5,8.4,10.8,"#ffcf3a"],[-4,-4.6,5,2,"#fff3b8"],[-2,-2,4,4.6,"#e23b4e"],[-1.2,-1.4,1.4,1.4,"#ffd0d6"]];for(const [a,b,c,d,col] of B)csPx(ctx,S,x+a,y+b,c,d,col);
    const g=(v/700)%1;if(g<.5)csStar(ctx,S,x-3+g*12,y-3,1.4+Math.sin(g*6.28)*2.6,"#fff6c8");ctx.restore();}}
  csConf(ctx,S,v,20,150,34,70,96,2400,21);csConf(ctx,S,v,300,150,34,-70,96,2400,22);const r=mulberry32(33);ctx.globalAlpha=Math.min(1,(5400-v)/600,v/300);if(ctx.globalAlpha>0)for(let i=0;i<54;i++){const x=r()*330,sp=26+r()*26,y=((r()*200+v/1000*sp)%200)-14;csPx(ctx,S,x+Math.sin(v/320+i)*4,y,Math.abs(Math.cos(v/110+i))*2+.6,1.6,CS_CONF[i%6]);}ctx.globalAlpha=1;
  for(let i=0;i<6;i++){const at=250+i*700,q=(v-at)/900;if(q<0||q>1)continue;const cx=50+r()*220,cy=18+r()*34,col=CS_CONF[i%5],R=4+(1-Math.pow(1-q,3))*18;ctx.globalAlpha=1-q*q;for(let j=0;j<18;j++){const a=j/18*6.283,rr=R*(j%2?1:.62);csPx(ctx,S,cx+Math.cos(a)*rr,cy+Math.sin(a)*rr+q*q*7,1.4,1.4,j%2?col:"#fff");}ctx.globalAlpha=1;}}
const csLine=(SH)=>SH&&SH.win&&SH.wt&&(SH.hold||SH.t<SH.wt+5200)?SH.win:null;
/* after the cheering everybody walks off from where she stood */
function csLeave(SH){if(!SH||!SH.win||SH.hold||SH.left||SH.t<SH.wt+5200)return;SH.left=1;for(const id in CSH.ln||{})CAMP_FB[id]=Object.assign(CAMP_FB[id]||{},{pos:CSH.ln[id].slice(),act:null,with:null,end:0,ar:0,arE:SH.t+30000});CSH.ln=null;}
const CS_SAY=["Wow!","Yay!","So pretty!","Awesome!"],CS_WIN=["Yay!","champion!","You win!","Awesome!"];

/* ---------- the sky ---------- */
const CA_XF=5200,CA_M={};
/* the change from one part of the day to the next: {p: the one before, u: 0..1} while it lasts */
function caXf(ctx,t,mood){const M=tkHome(ctx)?CA_M:ctx.canvas,gap=t-(M.__caSeen||-1e9);M.__caSeen=t;if(M.__caMood&&M.__caMood!==mood&&gap<1500&&(!window.__campMood||window.__campXf)){M.__caPrev=M.__caMood;M.__caFade=t;}else if(gap>=1500)M.__caFade=null;M.__caMood=mood;
  if(M.__caFade==null)return null;const u=(t-M.__caFade)/CA_XF;if(u>=1){M.__caFade=null;return null;}return {p:M.__caPrev,u,e:u*u*(3-2*u)};}
const caDim=m=>m==="night"||m==="rain";
/* lamps wait their turn */
function caLamp(XF,mood,i,n,t){if(!XF)return 1;const on=caDim(mood),d=on?.18+.7*i/Math.max(1,n-1):.1+.6*i/Math.max(1,n-1),u=XF.u;if(on&&caDim(XF.p))return 1;if(on)return u<d?0:u<d+.05?(Math.floor(t/55)%2?1.3:.25):1;return u<d?1:0;}
function caWash(ctx,S,mood,XF){const W={day:["255,250,235",.25],sunset:["255,112,40",.5],dawn:["255,150,190",.34]},one=(m,a)=>{if(!W[m]||a<=0)return;ctx.fillStyle=`rgba(${W[m][0]},${(W[m][1]*a).toFixed(3)})`;ctx.fillRect(0,0,320*S,180*S);};ctx.save();ctx.globalCompositeOperation="soft-light";if(XF){one(XF.p,1-XF.e);one(mood,XF.e);}else one(mood,1);ctx.restore();}

/* ---------- the billboard ---------- */
const csBest=G=>{const n=id=>(G.honors||[]).filter(h=>h.id===id).length;return campPeople(G).map(p=>p.f).sort((a,b)=>n(b.id)-n(a.id)||ovr(b.a)-ovr(a.a));};
/* the next bout on the calendar: its poster goes up on the board (Man: "stick the poster of a fight we took on it") */
const csNext=G=>{const wk=G.week||0;let b=null;for(const q of G.bookings||[]){const A=G.F[q.a],B=G.F[q.b];if(!A||!B||(q.week||0)<wk||A.camp!=="player"&&B.camp!=="player")continue;if(!b||q.week<b.q.week)b=A.camp==="player"?{q,me:A,op:B}:{q,me:B,op:A};}return b;};
const CSG={k:null,t:-1e9};
const CS_BD=[287,33,60,44]; /* left, width, top, height of the board */
function csFrame(ctx,S,x,y,w,h,led){const i=img(CA_DIR+"fac_brand.webp");if(!i.complete||!i.naturalWidth)return false;const k=S/2.5,D=(sx,sy,sw,sh,dx,dy,dw,dh)=>ctx.drawImage(i,sx,sy,sw,sh,Math.round(dx),Math.round(dy),Math.round(dw),Math.round(dh)),X=x*S,Y=y*S,W=w*S,H=h*S;ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";
  /* the stall's own board, stretched along its plain parts: corners, then edges */
  D(9,18,6,8,X,Y,6*k,H);D(84,18,7,8,X+W-7*k,Y,7*k,H);D(30,9,40,5,X+4*k,Y-3*k,W-8*k,5*k);D(30,31,40,5,X+4*k,Y+H-3*k,W-8*k,5*k);
  D(9,0,17,13.5,X,Y-12*k,17*k,13.5*k);D(73,0,18,13.5,X+W-18*k,Y-12*k,18*k,13.5*k);D(9,29,6,7,X,Y+H-5*k,6*k,7*k);D(85,29,6,7,X+W-6*k,Y+H-5*k,6*k,7*k);return true;}
/* the fight poster: our girl on top, the other one below, a slash of light between them */
function csVs(ctx,S,t,b,ix,iy,iw,ih,lv){const H=ih-8*S,A=b.me.color||"#e23b4e",B=b.op.color&&b.op.color!==A?b.op.color:"#2f3f78",m=iy+H*.5,k=H*.17,fig=(f,cx,cellTop,fl)=>{const h=44*S;ctx.imageSmoothingEnabled=true;drawFrame(ctx,sheetFor(f),ROW.guard,Math.floor(t/420)%4,cx,cellTop+.94*h,h,fl);};
  const half=(up,col,fn)=>{ctx.save();ctx.beginPath();if(up){ctx.moveTo(ix,iy);ctx.lineTo(ix+iw,iy);ctx.lineTo(ix+iw,m-k);ctx.lineTo(ix,m+k);}else{ctx.moveTo(ix,m+k);ctx.lineTo(ix+iw,m-k);ctx.lineTo(ix+iw,iy+H);ctx.lineTo(ix,iy+H);}ctx.closePath();ctx.clip();ctx.fillStyle=col;ctx.fillRect(ix,iy,iw,H);ctx.fillStyle="rgba(255,255,255,.2)";for(let j=-H;j<iw;j+=6*S)for(let q=0;q<H;q+=S)ctx.fillRect(ix+j+q*.6+(lv>=3?(t/40)%(6*S):0),iy+q,2*S,S);if(!up){ctx.fillStyle="rgba(10,8,30,.28)";ctx.fillRect(ix,iy,iw,H);}fn();ctx.restore();};
  half(true,A,()=>fig(b.me,ix+iw*.4,iy-4.4*S,false));half(false,B,()=>fig(b.op,ix+iw*.6,m-6.2*S,true));
  for(let j=0;j<iw;j+=S){const y=m+k-(j/iw)*2*k;ctx.fillStyle="#5a2d08";ctx.fillRect(ix+j,y-1.5*S,S,3*S);ctx.fillStyle="#ffd24a";ctx.fillRect(ix+j,y-S,S,2*S);ctx.fillStyle="#fff6d0";ctx.fillRect(ix+j,y-S,S,S/2);}
  const q=Math.max(2,Math.round(S*1.05)),W=csTW("VS",q),x=ix+iw/2-W/2,y=m-q*2.5;for(const [a,c] of [[-1,0],[1,0],[0,-1],[0,1],[1,1],[-1,1],[-1,-1],[1,-1]])csText(ctx,"VS",x+a*q*.8,y+c*q*.8,q,"#3a0f12");csText(ctx,"VS",x,y,q,"#fff");}
function csSign(ctx,S,G,t,lv,LIGHTS,night){if(lv<=0)return;const [x,w,y,h]=CS_BD,b=caImg("beam"),k=S/2.5;
  caShadow(ctx,S,x+1,116,w-2);if(b.complete&&b.naturalWidth)for(const px of [x+3,x+w-3-8])ctx.drawImage(b,4,60,20,40,Math.round(px*S),Math.round((y+h-1)*S),Math.round(8*S),Math.round((116-y-h+1)*S));
  const L=csBest(G),nb=csNext(G),vs=nb&&{vs:nb};if(!L.length)return;const ix=(x+2.3)*S,iy=(y+1)*S,iw=(w-4.8)*S,ih=(h-2)*S,led=lv>=4,per=4600,Q=vs?led?[vs,...L]:[vs]:led?L:[L[0]],n=Math.floor(t/per)%Q.length,cur=Q[n],f=cur.vs?cur.vs.me:cur,sl=led&&Q.length>1?Math.min(1,(t%per)/360):1,col=f.color||"#e23b4e",key=led?"led":cur.vs?nb.q.id||nb.me.id+nb.op.id+nb.q.week:f.id;
  if(CSG.k!==key){CSG.t=CSG.k==null||led?-1e9:t;CSG.k=key;}const un=Math.min(1,(t-CSG.t)/620); /* a new sheet is rolled out from the top */
  ctx.save();ctx.beginPath();ctx.rect(ix,iy,iw,ih);ctx.clip();if(un<1){ctx.fillStyle="#caa06a";ctx.fillRect(ix,iy,iw,ih);const y1=ih*(1-Math.pow(1-un,2));ctx.fillStyle="#fffaf0";ctx.fillRect(ix,iy+y1-2*S,iw,3*S);ctx.fillStyle="#b89a78";ctx.fillRect(ix,iy+y1+S,iw,S/2);ctx.beginPath();ctx.rect(ix,iy,iw,y1);ctx.clip();}const cx=ix+iw/2,cy=iy+ih*.42;
  if(led){ctx.fillStyle="#0c0a26";ctx.fillRect(ix,iy,iw,ih);const g=ctx.createRadialGradient(cx,cy,2,cx,cy,ih*.62);g.addColorStop(0,col);g.addColorStop(1,"rgba(12,10,38,0)");ctx.globalAlpha=.8;ctx.fillStyle=g;ctx.fillRect(ix,iy,iw,ih);ctx.globalAlpha=1;}
  else if(lv===1){ctx.fillStyle="#f3d6a4";ctx.fillRect(ix,iy,iw,ih);ctx.fillStyle="#e4bf85";for(let j=0;j<ih;j+=8*S/2)ctx.fillRect(ix,iy+j,iw,1);}
  else{ctx.fillStyle="#fff2cf";ctx.fillRect(ix,iy,iw,ih);const a0=lv>=3?t/5200:0;ctx.fillStyle=col;ctx.globalAlpha=.88;for(let j=0;j<10;j++){const a=a0+j/10*6.283;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(a)*ih,cy+Math.sin(a)*ih);ctx.lineTo(cx+Math.cos(a+.314)*ih,cy+Math.sin(a+.314)*ih);ctx.fill();}ctx.globalAlpha=1;}
  if(cur.vs)csVs(ctx,S,t,cur.vs,ix+(1-sl)*iw,iy,iw,ih,lv);else{
  const row=led?["guard","punch","knee","win"][Math.floor(t%per/1150)%4]:lv===1?"guard":"win",fr=led?Math.floor(t/150)%4:1,fh=lv===1?46:50;ctx.imageSmoothingEnabled=true;const sh=sheetFor(f),fx=cx+(1-sl)*iw,fy=iy+(fh*.94-fh*.1+(row==="win"?3:1))*S;drawFrame(ctx,sh,ROW[row],fr,fx,fy,fh*S,false);if(sl<1){const o=Q[(n+Q.length-1)%Q.length];if(!o.vs)drawFrame(ctx,sheetFor(o),ROW.win,1,cx-sl*iw,fy,fh*S,false);}}
  /* the name strip */
  const bh=8*S,s=cur.vs?"FIGHT NIGHT":"MUAY THAI",q=Math.max(1,Math.round(S/2)),tw=csTW(s,q),by=iy+ih-bh;ctx.fillStyle=led?"#120e34":lv===1?"#7a3b1c":"#b3202e";ctx.fillRect(ix,by,iw,bh);ctx.fillStyle=led?col:"#ffd24a";ctx.fillRect(ix,by,iw,Math.max(1,S/2));if(led){const o=(t/34)%(tw+iw);csText(ctx,s,ix+iw-o,by+(bh-5*q)/2+1,q,"#ffe36b");}else csText(ctx,s,cx-tw/2,by+(bh-5*q)/2+1,q,lv===1?"#ffe9c0":"#fff6d8");
  if(led){ctx.fillStyle="rgba(0,0,0,.2)";for(let j=0;j<ih;j+=S)ctx.fillRect(ix,iy+j,iw,Math.max(1,S/2));const j=(t/9)%(ih*1.6);ctx.fillStyle="rgba(255,255,255,.12)";ctx.fillRect(ix,iy+j,iw,3*S);}
  else if(lv>=2){const u=(t%5200)/900;if(u<1){ctx.fillStyle="rgba(255,255,255,.45)";for(let j=0;j<ih;j+=S)ctx.fillRect(ix+(u*1.5-.3)*iw-j*.3,iy+j,5*S,S);}}
  ctx.restore();csFrame(ctx,S,x,y,w,h);
  if(lv>=3){const B=[];for(let i=0;i<=6;i++){B.push([x+2+i*(w-4)/6,y-.4]);B.push([x+2+i*(w-4)/6,y+h+.4]);}for(let i=1;i<7;i++){B.push([x+1,y+i*h/7]);B.push([x+w-1,y+i*h/7]);}B.forEach(([bx,by],i)=>{const on=(Math.floor(t/190)+Math.round(bx+by))%3!==0;csPx(ctx,S,bx-1.1,by-1.1,2.2,2.2,"#5a2d08");csPx(ctx,S,bx-.7,by-.7,1.4,1.4,on?led?"#8ff3ff":"#ffe98a":"#a5672a");if(on)csPx(ctx,S,bx-.6,by-.6,.7,.7,"#fff");});}
  if(LIGHTS)LIGHTS.push([x+w/2,y+h*.45,lv>=4?36:lv>=3?32:22,lv>=3?1.6:1]);}
/* the same board for the shop tile, so the picture and the page agree */
const CSA={};function csSignArt(lv){try{if(typeof G==="undefined"||!G||G.noCoach)return "";const L=csBest(G),b=caImg("beam"),f=img(CA_DIR+"fac_brand.webp"),nb=csNext(G);if(!L.length)return "";const need=[sheetFor(L[0]),nb&&sheetFor(nb.me),nb&&sheetFor(nb.op),b,f].filter(Boolean),l=Math.max(1,Math.min(4,lv)),key=l+"|"+L[0].id+"|"+(nb?nb.me.id+nb.op.id:"");if(CSA[key])return CSA[key];
  if(need.some(i=>i.complete===false||i.complete&&!i.naturalWidth))return "";const S=2,[x,w,y]=CS_BD,c=document.createElement("canvas");c.width=(w+6)*S;c.height=(116-y+10)*S;const X=c.getContext("2d");X.translate(-(x-3)*S,-(y-7)*S);const k=CSG.k,t=CSG.t;CSG.k=null;csSign(X,S,G,4600*600,l,null,false);CSG.k=k;CSG.t=t;return CSA[key]=c.toDataURL();}catch(e){return "";}}
