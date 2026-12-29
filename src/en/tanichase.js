/* v1.91.578 (Man, 29 Dec: "when Nang Tani is getting close to us, or was given an offering, and a ghost runs past the camp, she might come out and chase it off;
   at first the kids are scared of her, later they come and say how pretty she is").
   Lives inside the ghost pass of the camp picture (ghostPass in pixel.js). It only changes the picture: no stat, no reward.
   Three stages, by closeness and by how often they have seen her do it (G.gh.ch): 0 the kids run from her too · 1 they peek · 2 they crowd round her. */
const TC_HOME=[296,146],TC_X=132,TC_ME=164,TC_Y=168,TC_END=17200;
const TC_SAY=[[
 [["t","Get out of my camp!"],["s","Eek! That one's even bigger!"],["c","Don't be scared. That's Mae Tani, she's helping us"],["t","…Am I really that scary?"]],
 [["t","Begone!"],["s","Another ghost! Run!!"],["c","Wait! This one's ours!"],["t","…And I even combed my hair"]],
 [["t","How dare you!"],["s","Mummy! The long-hair lady hit a ghost!"],["t","I can hear you"],["s","Waaah!!!"]]],
[[["t","I told you, no running in the camp!"],["s","…Did she just help us?"],["F0","Th-thank you"],["t","Hmph. The noise annoyed me, that's all"]],
 [["t","You again?!"],["s","Tani… you're not mean, right?"],["t","I am …but not to you"],["s","Phew"]],
 [["t","Go home!"],["F0","That swing just now was so cool!"],["t","…You saw that?"],["c","Won't you teach my kids, Mae Tani?"]]],
[[["t","Back again? Off with you!"],["s","Tani, you're so pretty!"],["F0","Your hair is gorgeous! What do you wash it with?"],["t","…Say that again"],["s","So pretty!!!"]],
 [["t","Don't you frighten my kids!"],["s","Tani's the best!"],["s","The sash is pretty too!"],["t","I know …but you may say it again"]],
 [["t","Shoo! Go!"],["F0","You're even prettier than yesterday"],["t","Ghosts' faces don't change, you know"],["s","But you really are!"],["t","…I suppose I could stay and chat a little longer"]]]];
const TC={last:-1};
/* will she come this time? an offering this week makes sure of it */
function tcPlan(G,force){const S=G.gh;if(!S||!S.shrine||S.sulk===1)return null;const tb=S.tb||0,n=S.ch||0,gift=S.giftW!=null&&S.giftW===gameWeek(G),p=gift?1:tb>=70?.9:tb>=40?.7:tb>=15?.45:0,w=typeof window!=="undefined"&&window.__tcStage;
  if(w==null&&(Math.random()>=p||!p))return null;const s=w!=null?w:n>=7||n>=3&&tb>=60?2:n>=4||n>=2&&tb>=35?1:0;S.ch=n+1;let k=Math.floor(Math.random()*3);if(k===TC.last)k=(k+1)%3;TC.last=k;return {s,k,hit:0};}
const tcTalk=(C,kind)=>{const y=kind==="krasue"?["K-krasue!!!","A floating head!!"]:["Phi phong!!!","Mommy!!"];return [["F0",C.s===2?"A ghost! Tani, over here!":y[0],2350],...TC_SAY[C.s][C.k].map(([a,b],i)=>[a,b,[2300,2700,2900,2500,2300][i]])];};
const tcE=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u);};
const tcKey=(K,e)=>{if(e<=K[0][0])return [K[0][1],0];for(let i=1;i<K.length;i++)if(e<K[i][0]){const a=K[i-1],b=K[i],u=(e-a[0])/(b[0]-a[0]);return [a[1]+(b[1]-a[1])*u,Math.abs(b[1]-a[1])>1?Math.sign(b[1]-a[1]):0];}return [K[K.length-1][1],0];};
/* where the two late pupils are: j = 0,1 */
const TC_KID=[[[250,10],[1500,84],[4700,84],[5900,4],[9800,4],[12000,34],[17100,10]],[[250,10],[1500,84],[6400,84],[7800,118],[15300,118],[17100,10]],[[250,10],[1500,84],[4500,84],[5600,126],[15300,126],[17100,10]]];
function tcKid(t,j){const C=GPASS.t0>=0&&GPASS.tc;if(!C)return null;const e=t-GPASS.t0,[x,d]=tcKey(TC_KID[C.s],e-j*140);const s=e>1400&&e<4300||C.s===0&&e<11800?Math.sin(t/24+j*2)*.8:0,hop=C.s===2&&!d&&e>5600&&e<15100?Math.abs(Math.sin(t/140+j*1.7))*6:0;return {x:x+j*(C.s===2?12:13)+s,y:144+j*4-hop,flip:d?d<0:e>9800&&C.s===0?false:e>12500?true:false,mv:!!d};}
/* the pass itself: who is where, e = ms since it began */
function tcFrame(e,t){const C=GPASS.tc,k=GPASS.k,air=k==="krasue",gy=air?112+Math.sin(t/300)*4:178,hit=2750;let vis=null,sc=0;
  if(e<2050)vis={x:-30+(TC_X+30)*tcE(e/2050)};else if(e<hit){vis={x:TC_X+Math.sin(t/22)*1.6};sc=1;}
  else if(e<4500){const u=(e-hit)/1750;vis=air?{x:TC_X-190*Math.pow(u,.8),dy:-Math.sin(Math.min(1,u*1.2)*Math.PI)*26,rot:-u*11}:{x:TC_X-10-190*Math.pow(u,1.25),back:1};}
  if(vis)Object.assign(vis,{k,y:gy+(vis.dy||0),h:air?40:46,sc});
  /* she glides from the shrine, strikes, runs it out of the gate, comes back and stays to talk, then goes home */
  const [x,d]=tcKey([[1150,TC_HOME[0]],[2500,TC_X+36],[2900,TC_X+30],[4100,34],[4500,34],[5700,TC_ME],[15400,TC_ME],[16900,TC_HOME[0]]],e),y=e<2500?TC_HOME[1]+(TC_Y-TC_HOME[1])*tcE((e-1150)/1100):e>15400?TC_Y+(TC_HOME[1]-TC_Y)*tcE((e-15400)/1300):TC_Y;
  const row=e>2560&&e<3050?"punch":d?"walk":"idle",a=e<1150?0:Math.min(1,(e-1150)/250,(TC_END-200-e)/500),flip=e<4300?true:e<5700?false:e<15400?true:false;
  return {vis,dir:1,fz:GPASS.fz,tc:C,e,tani:{x,y:y+Math.sin(t/420)*1.6,row,a:Math.max(0,a)*.94,flip,run:!!d,hit:e-hit},
    down:id=>C.s===0&&GPASS.fz.includes(id)&&e>900&&e<10400,lying:id=>e>2100+GPASS.fz.indexOf(id)*500&&e<9900,near:id=>C.s>0&&GPASS.fz.includes(id)&&e>700&&e<15400};}
/* the two fighters who saw it, from stage 1 on: frightened first, then they walk over to her */
function tcNear(GP,id,st,t){const i=GP.fz.indexOf(id),e=GP.e,s=GP.tc.s,go=e>(s===2?4500:6200)+i*300,tx=TC_ME+26+i*24,ty=TC_Y+2-i*7,dt=Math.min(80,st.lt?t-st.lt:0);st.lt=t;st.act="go";st.end=t+1500;st.at=st.pos.slice();
  if(!go)return {x:st.pos[0]+(e<4300?Math.sin(t/25+i)*1.1:0),y:st.pos[1],flip:st.pos[0]>TC_X,row:"guard",fr:Math.floor(t/(e<4300?60:260))%4};
  const dx=tx-st.pos[0],dy=ty-st.pos[1],d=Math.hypot(dx,dy);if(d>2.5){const k=Math.min(1,.055*dt/d);st.pos[0]+=dx*k;st.pos[1]+=dy*k;return {x:st.pos[0],y:st.pos[1],flip:dx<0,row:"walk",fr:Math.floor(t/130)%4};}
  const jump=s===2&&Math.floor(t/1300+i)%2;return {x:st.pos[0],y:st.pos[1]-(jump?Math.abs(Math.sin(t/140+i))*4:0),flip:true,row:jump?"win":"idle",fr:Math.floor(t/(jump?170:260))%4};}
/* her, the banana leaf, the leaves in the air, the hearts */
const TC_G=["#2f7a3c","#58b04a","#a4e05a"];
function tcDraw(ctx,S,P,t,GP,D,POS,L){const T=GP.tani,tops=[];if(T.a<=0){if(!GP.vis||!GP.vis.sc)return;}POS.t=[T.x,T.y-40];
  D.push({y:TC_Y+1,f:()=>{ctx.save();ctx.globalCompositeOperation="lighter";const g=ctx.createRadialGradient(T.x*S,(T.y-20)*S,0,T.x*S,(T.y-20)*S,34*S);g.addColorStop(0,`rgba(110,230,130,${.26*T.a})`);g.addColorStop(1,"rgba(110,230,130,0)");ctx.fillStyle=g;ctx.fillRect((T.x-34)*S,(T.y-54)*S,68*S,68*S);ctx.restore();
    ctx.imageSmoothingEnabled=true;const sh=sheetFor({id:"tani",sprite:"tani"});if(T.run)for(let i=2;i;i--)drawFrame(ctx,sh,ROW[T.row],Math.floor(t/110)%4,(T.x+(T.flip?7:-7)*i)*S,T.y*S,46*S,T.flip,T.a*.16);drawFrame(ctx,sh,ROW[T.row],T.row==="punch"?T.hit<-60?1:2:Math.floor(t/(T.row==="walk"?110:260))%4,T.x*S,T.y*S,46*S,T.flip,T.a);
    /* leaves follow her while she moves */L.over=()=>{ctx.imageSmoothingEnabled=true;drawFrame(ctx,sh,ROW[T.row],T.row==="punch"?T.hit<-60?1:2:Math.floor(t/(T.row==="walk"?110:260))%4,T.x*S,T.y*S,46*S,T.flip,T.a*.5);for(const f of tops)f();};if(T.run)for(let i=0;i<7;i++){const u=(t/900+i/7)%1,x=T.x+(T.flip?1:-1)*(6+u*34),y=T.y-34+(i*13)%30+u*10+Math.sin(t/160+i)*2;ctx.globalAlpha=T.a*(1-u);P(x,y,3,1,TC_G[i%3]);P(x+1,y-1,2,1,TC_G[(i+1)%3]);ctx.globalAlpha=1;}}});
  const h=T.hit,GX=TC_X,GY=GP.vis&&GP.vis.k==="krasue"?92:156;
  if(h>-110&&h<620)tops.push(()=>{
    if(h<240){const u=Math.max(0,Math.min(1,(h+110)/200)),n=16;for(let i=0;i<n;i++){const q=i/n;if(q>u)break;const a=-2.3+q*2.5,r=30,x=T.x-6-Math.cos(a+1.1)*r*.95,y=T.y-26+Math.sin(a+.7)*r*.9,w=2+Math.sin(q*3.14)*5;ctx.globalAlpha=Math.max(0,1-Math.max(0,h-90)/150);P(x-w/2,y-w/2,w,w,TC_G[1]);P(x-w/2,y-w/2,w,1,TC_G[2]);P(x-w/2+1,y+w/2-1,Math.max(1,w-1),1,TC_G[0]);}ctx.globalAlpha=1;}
    if(h>=0&&h<130){for(const [a,b,w,k] of [[-9,-1,18,2],[-1,-9,2,18],[-5,-5,10,10]])P(GX+a,GY+b,w,k,"#ffffff");P(GX-3,GY-3,6,6,"#fff3a0");}
    if(h>=0)for(let i=0;i<14;i++){const u=h/620,a=i*2.399,v=16+(i*7)%22,x=GX+Math.cos(a)*v*u*1.4,y=GY+Math.sin(a)*v*u+22*u*u;ctx.globalAlpha=1-u;P(x,y,i%3?2:3,i%3?2:1,i%4?TC_G[i%3]:"#ffffff");ctx.globalAlpha=1;}});
  if(h>=0&&!GP.tc.hit){GP.tc.hit=1;if(ctx.canvas.dataset&&ctx.canvas.dataset.act==="campmenu"&&typeof UI!=="undefined"&&!UI.modal&&!UI.scene)try{AU.sfx("whup");}catch(e){}}
  if(GP.vis&&GP.vis.sc)tops.push(()=>{const x=GP.vis.x+9,y=GP.vis.y-GP.vis.h-3;P(x-1,y-1,4,10,"#1b1230");P(x,y,2,5,"#ffd84a");P(x,y+6,2,2,"#ffd84a");});
  if(GP.vis&&GP.vis.back)D.push({y:179,f:()=>{for(let i=0;i<6;i++){const u=(t/420+i/6)%1;ctx.globalAlpha=(1-u)*.7;P(GP.vis.x+8+u*24,176-u*7-(i%2)*2,2+u*3,2+u*2,"#e9dcc4");ctx.globalAlpha=1;}}});
  if(GP.tc.s===2&&GP.e>6400&&GP.e<15300)tops.push(()=>{for(let i=0;i<4;i++){const u=(t/2100+i/4)%1,x=T.x-10+i*6+Math.sin(u*6+i)*3,y=T.y-46-u*20;ctx.globalAlpha=Math.min(1,u*6)*(1-u);const c=i%2?"#ff7fae":"#ff5a7a";P(x,y,2,2,c);P(x+3,y,2,2,c);P(x,y+1,5,2,c);P(x+1,y+3,3,1,c);P(x+2,y+4,1,1,c);ctx.globalAlpha=1;}
    if(GP.e>9000)for(const a of [-5,3])P(T.x+a,T.y-29,2,1,"rgba(255,110,140,.75)");});}
