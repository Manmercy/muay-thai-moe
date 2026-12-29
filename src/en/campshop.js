/* ================= v1.91.582 (Man, 29 Dec 2026: "do the people I hired ever walk around the camp? is the seller selling, does anybody come to buy?" — then "go") =================
   A third picture beside the camp: walk out of the gate and there is the shop in front of the camp. The shop of its level, the seller who was hired, and people of the town who
   walk in, choose, pay and leave with a bag. Sold out means the counter says so and they go home empty-handed. Nothing here earns or costs anything: the takings are still the ones of flow2.js. */
const STF_X=164,STF_B=140,STF_PX=[0,4.5,4.5,4.4],STF_WHO=["jan","som","oi","wilai","james","marco","kenji","pin","nok","tong","ying","noina","chaloem","wit","bunruean"];
const stfLv=G=>Math.min(3,(G&&G.fac&&G.fac.shop)||0);
const stfOn=G=>!!(stfLv(G)&&!G.noCoach&&!G.casual&&!caFailed&&!(typeof SETTINGS!=="undefined"&&SETTINGS.classicCamp)&&!(typeof ofOld==="function"&&ofOld()));
const stfReady=G=>stfOn(G)&&caOK("fu_shop_"+stfLv(G));
const STF={pos:[],say:null,n:0};
const STF_SAY={lamai:["Come, come, have a look!","Straight from the camp!","Feel the fabric first, dear"],kai:["Last one, sir","Looks great on you","Today only"],fon:["Still open~","Not sleepy at all","Come as late as you like"],chit:["You need an eye for treasure","That's an old coin","Good eye, kid"]};
const STF_ASK=["Got a bigger size?","Any discount~?","This one!","Soft fabric!","It's for my grandchild","A signed one, please"],STF_OUT=["All gone already…","Too late again","I'll come again"],STF_NO=["Nobody at the counter?","I'll just leave the money"];
/* who comes this week: people of the town who don't work for us */
function stfTown(G){const own=new Set([...(G.staff||[]),...(G.kids||[])]),r=mulberry32((G.seed||1)*17+(typeof gameWeek==="function"?gameWeek(G):1)*31);return STF_WHO.filter(k=>!own.has(k)).map(k=>[r(),k]).sort((a,b)=>a[0]-b[0]).slice(0,6).map(x=>x[1]);}
function stfDraw(C){const {ctx,S,G,t,P,spr,dimOf,mk,mood,NIGHT,RAIN,p,XF,LIGHTS}=C,lv=stfLv(G),rich=p.gl>=4,D=[],V=typeof SELLERS!=="undefined"&&G.seller&&SELLERS[G.seller]||null;let sale=null;try{sale=ofSale(G);}catch(e){}
  const left=typeof ofStock==="function"&&sale?Math.max(0,ofStock(G)-sale.n):9,out=left<=0;
  mk(mood,mood=>caLayer(ctx,"stf_"+mood+(rich?"m":p.lv)+p.tree,c=>{c.imageSmoothingEnabled=true;const R=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x*S),Math.round(y*S),Math.max(1,Math.round(w*S)),Math.max(1,Math.round(h*S)));},rr=mulberry32(53);
    const tile=(n,x0,y0,x1,y1)=>{const i=caImg(n),w=i.naturalWidth/2,h=i.naturalHeight/2;c.save();c.beginPath();c.rect(x0*S,y0*S,(x1-x0)*S,(y1-y0)*S);c.clip();for(let y=y0;y<y1;y+=h-.5)for(let x=x0;x<x1;x+=w-.5)c.drawImage(i,x*S,y*S,w*S,h*S);c.restore();};
    tile("ground_grass",0,106,320,132);
    const tr=p.tree==="none"?"plain":p.tree,ti=caImg("tree_"+tr),[fw,fh,cb]=CA_TREE[tr]||CA_TREE.plain,tree=(x,foot,sc)=>c.drawImage(ti,0,0,fw,fh,(x-fw/CA_PX*sc/2)*S,(foot-cb/CA_PX*sc)*S,fw/CA_PX*sc*S,fh/CA_PX*sc*S);
    for(const [x,f,s] of [[88,109,.4],[116,108,.34],[232,109,.42],[262,108,.36],[300,110,.5]])tree(x,f,s);
    /* the camp wall runs back to the gate */
    const W=rich?["#f1e0bd","#e2c69a","#b18e60","#fff6dc"]:["#a86f46","#8d5b38","#5a3a20","#c89a62"];
    for(let x=212;x<322;x+=rich?22:5){if(rich){R(x,98,22,15,W[0]);R(x,98,22,1.6,W[3]);R(x,111,22,2,W[2]);R(x+.8,101.5,20.4,7.5,W[1]);for(let q=0;q<4;q++)R(x+3.2+q*4.6,102.4,2,5.8,W[0]);R(x-1.4,95,3.6,18,W[0]);R(x-2,94,4.8,1.8,"#e0a52c");R(x-1.4,95.8,.8,17,W[3]);}else{const h=13+rr()*2.4;R(x,113-h,4.4,h,W[Math.floor(rr()*2)]);R(x,113-h,1,h,W[3]);R(x+3.6,113-h,.8,h,W[2]);}}
    if(!rich)for(const y of [103,109]){R(212,y,110,1.4,W[2]);R(212,y,110,.5,W[3]);}
    for(let x=0;x<320;x+=2){const q=rr();if(x<210||q<.5)R(x,112-(q<.5?1:0),1.5,1.6,q<.4?"#8fd046":"#5ea432");}
    tree(34,121,.98);for(let q=-7;q<8;q+=.8){const g=.6+rr()*2;R(34+q,122-g,.9,g,rr()<.5?"#8ccf42":"#5ea432");}
    /* the forecourt, a kerb and the road through town */
    const pv=["#dcc29a","#e4cca6","#ebd6b4"];if(rich||p.lv>=2){for(let y=124,q=0;y<158;y+=5,q++)for(let x=-10+(q%2)*5;x<322;x+=10){R(x,y,10,5,pv[Math.floor(rr()*3)]);R(x,y+4.6,10,.4,"#c2a47a");R(x+9.6,y,.4,5,"#c2a47a");}}else tile("ground_dirt",0,124,320,158);
    R(0,123,320,1.4,rich||p.lv>=2?"#fff3d8":"#d79b6c");
    for(let x=0,q=0;x<320;x+=10,q++){R(x,157,10,3.4,q%2?"#f4efe6":"#d8343a");R(x,157,10,.8,q%2?"#ffffff":"#f0656a");R(x,160,10,.9,"#2a2734");}
    R(0,160.6,320,20,"#57545f");for(let i=0;i<260;i++)R(rr()*320,161+rr()*19,1+rr()*1.6,.6,rr()<.5?"#4c4954":"#65626e");for(let x=4;x<320;x+=26)R(x,170,14,1.6,"#f4e3a8");
    const tint=CA_TINT[mood];if(tint){c.globalCompositeOperation="source-atop";c.fillStyle=tint;c.fillRect(0,0,c.canvas.width,c.canvas.height);c.globalCompositeOperation="source-over";}}));
  /* the shop: every level has its own picture, one frame for all three */
  const nm="fu_shop_"+lv,i=caImg(nm),q=STF_PX[lv],w=i.naturalWidth/q,h=i.naturalHeight/q,x0=STF_X-w/2;
  D.push({y:STF_B-4,f:()=>{caShadow(ctx,S,x0,STF_B+.5,w);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";ctx.drawImage(i,Math.round(x0*S),Math.round((STF_B-h)*S),Math.round(w*S),Math.round(h*S));
    if(lv>1){ctx.save();ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle="#6b3414";const sy=STF_B-h+h*(lv===2?.272:.354),z=lv===2?1:.84,sx=(STF_X+(lv===3?.4:0))*S;ctx.font=`700 ${7*z*S}px "Pixelify Sans","Chakra Petch",sans-serif`;ctx.fillText("SIRICHAI",sx,(sy-2.5*z)*S);ctx.font=`700 ${4.3*z*S}px "Pixelify Sans","Chakra Petch",sans-serif`;ctx.fillText("SHOP",sx,(sy+3.6*z)*S);ctx.restore();}}});
  LIGHTS.push([STF_X,STF_B-h*.4,44,1.2],[STF_X-w*.4,STF_B-h*.38,20,.9],[STF_X+w*.4,STF_B-h*.38,20,.9],[STF_X,STF_B+8,50,.9]);
  /* a board that tells the truth: what the shop sold since the takings were last collected, or that the shelves are empty */
  const bx=STF_X-w/2-27;D.push({y:148,f:()=>{caShadow(ctx,S,bx,149,24);P(bx+2,121,1.8,27,"#5a3a20");P(bx+20,121,1.8,27,"#5a3a20");P(bx,118,24,20,"#3a2414");P(bx+1.2,119.2,21.6,17.6,out?"#7a1f2a":"#20483a");P(bx+1.2,119.2,21.6,1,out?"#a43a46":"#2f6a55");
    ctx.save();ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle="#fff6e0";ctx.font=`700 ${(out?5.2:5)*S}px "Chakra Petch",sans-serif`;if(out)ctx.fillText("Sold out",(bx+12)*S,128.4*S);else{ctx.fillText("Sold",(bx+12)*S,124*S);ctx.fillStyle="#ffd34d";ctx.font=`700 ${10*S}px "Pixelify Sans",monospace`;ctx.fillText(String(sale?sale.n:0),(bx+12)*S,131.6*S);}ctx.restore();}});
  /* customers: each place in the queue has its own beat, so nobody arrives together */
  const town=stfTown(G),N=out?2:RAIN?1:NIGHT?(V&&G.seller==="fon"?3:1):Math.min(4,1+lv+(G.seller==="lamai"?1:0)),SP=.034,door=lv===3,say=[];let serve=0,paid=-1;STF.pos=[];
  for(let j=0;j<N;j++){const T=21000+j*2300,ph=(t+j*6100)%T,k=Math.floor((t+j*6100)/T),who=town[(j+k*N)%town.length],rgt=(k+j)%2===1,from=rgt?342:-22,to=(k*3+j)%3?342-from-22:from,sx=door?STF_X+.5:STF_X-30+j*17,sy=door?144:149+(j%2)*6,a=Math.abs(sx-from)/SP,look=out?2400:3400,pay=out?0:door?1500:1300,b=Math.abs(to-sx)/SP,cs=img("staff_"+who+"_sheet.webp");
    let x,y=sy,row=0,flip=false,bag=false,hide=false;const u=ph-a;
    if(ph<a){const e=ph/a;x=from+(sx-from)*e;y=door?152+(sy-152)*Math.max(0,(e-.8)/.2):sy;flip=rgt;row=2;}
    else if(u<look){x=sx;flip=!door&&sx>STF_X+20;if(door&&!out&&u>250)hide=true;else row=0;if(!hide&&u>300&&u<2300&&j===k%N)say.push([x,y-44,out?STF_OUT[(k+j)%3]:V?STF_ASK[(k*2+j)%6]:STF_NO[(k+j)%2]]);if(!out)serve=1;}
    else if(u<look+pay){x=sx;row=5;paid=Math.max(paid,u-look);bag=true;if(!out)serve=2;}
    else if(u<look+pay+b){const e=(u-look-pay)/b;x=sx+(to-sx)*e;y=door?sy+(152-sy)*Math.min(1,e/.2):sy;flip=to<sx;row=2;bag=!out;}
    else continue;
    if(hide||!cs.complete||!cs.naturalWidth)continue;const H=cs.naturalWidth>=1024?42:40,fr=Math.floor((t+j*90)/(row===2?140:row===5?170:260))%4;STF.pos.push([x,y,"c",j,k]);
    D.push({y,f:()=>{caShadow(ctx,S,x-9,y+.8,18);ctx.imageSmoothingEnabled=true;drawFrame(ctx,cs,row,fr,x*S,y*S,H*S,flip);if(bag){const s=flip?-1:1,gx=x+s*8-3,gy=y-15+(row===2?fr%2:0);P(gx-.5,gy-.5,7,9,"#3a2414");P(gx,gy,6,8,"#f4dcae");P(gx,gy,6,1.4,"#fff3d6");P(gx,gy+3.4,6,2.2,"#d8343a");P(gx+1.4,gy-2.4,.7,2,"#3a2414");P(gx+3.9,gy-2.4,.7,2,"#3a2414");P(gx+1.4,gy-2.8,3.2,.7,"#3a2414");}}});}
  /* the seller: calls out while it is quiet, shows the goods, counts the money, cheers */
  if(V){const ss=img("staff_"+V.art+"_sheet.webp"),vx=door?STF_X+31:STF_X+w/2+(lv===1?-1:5),vy=145,cy=Math.floor(t/2600)%4,row=out?0:paid>=0?(paid<800?4:5):serve===1?3:cy===1?1:0,fr=Math.floor(t/(row===1?200:row===5?170:280))%4;STF.pos.push([vx,vy,"v"]);
    D.push({y:vy,f:()=>{caShadow(ctx,S,vx-10,vy+.8,20);if(ss.complete&&ss.naturalWidth){ctx.imageSmoothingEnabled=true;drawFrame(ctx,ss,row,fr,vx*S,vy*S,43*S,true);}}});
    if(row===1)say.push([vx,vy-46,STF_SAY[G.seller][Math.floor(t/10400)%3]]);}
  if(STF.say&&t-STF.say.t<1900)say.splice(0,9,[STF.say.x,STF.say.y,STF.say.s]);
  D.sort((a,b)=>a.y-b.y).forEach(d=>d.f());
  if(paid>=0)for(let k=0;k<3;k++){const u=(paid-k*130)/900;if(u<0||u>1)continue;const cx=STF_X+(door?6:w*.22)+(k-1)*8,cy=STF_B-34-Math.sin(Math.min(1,u*1.25)*Math.PI*.5)*22,s=[1,.7,.25,.7][Math.floor(paid/70+k)%4];ctx.globalAlpha=u>.75?(1-u)*4:1;P(cx-3.6*s,cy-3.6,7.2*s,7.2,"#7a4d08");P(cx-2.8*s,cy-2.8,5.6*s,5.6,"#ffd65a");P(cx-2*s,cy-2.2,1.4*s,3.6,"#fff3b8");ctx.globalAlpha=1;}
  caLight(ctx,S,t,mood,LIGHTS,p,XF);if(NIGHT)caFireflies(ctx,S,t,G);if(typeof yearFx==="function")yearFx(ctx,(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x)*S,Math.round(y)*S,Math.round(w)*S,Math.round(h)*S);},G,t);
  if(!(typeof window!=="undefined"&&window.__campTalk===false&&!STF.say))for(const [x,y,s] of say.slice(0,2)){ctx.save();ctx.font=`700 ${7.4*S}px "Chakra Petch",sans-serif`;const tw=ctx.measureText(s).width/S+8,bx=Math.max(3,Math.min(317-tw,x-tw/2));P(bx,y-11,tw,11,"#1b1230");P(bx+1,y-12,tw-2,13,"#1b1230");P(bx+1,y-11,tw-2,11,"#fff6e6");P(x-1.5,y+1,3,1.5,"#1b1230");P(x-.8,y-1,1.6,2,"#fff6e6");ctx.fillStyle="#1b1230";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(s,(bx+tw/2)*S,(y-5.2)*S);ctx.restore();}}
/* tap the seller or a customer and they answer; tap the shop and the stockroom opens */
window.stfTap=(x,y)=>{if(!UI.campShop||UI.modal||CB.cam>-320)return false;for(const [a,b,k,j,n] of STF.pos)if(Math.abs(x-a)<12&&y>b-44&&y<b+4){STF.n++;const L=k==="v"?STF_SAY[G.seller]:STF_ASK;STF.say={x:a,y:b-46,s:L[(STF.n+(j||0))%L.length],t:performance.now()};AU.resume();AU.sfx("whrise"+(3+STF.n%4));buzz(10);return true;}
  if(Math.abs(x-STF_X)<60&&y>28&&y<142&&ACT.merchopen){AU.sfx("ui");ACT.merchopen({});return true;}return false;};
ACT.campshop=()=>{cbGo(UI.campShop?0:-1);AU.sfx("whup");buzz(8);};
