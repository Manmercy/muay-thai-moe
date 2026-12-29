/* ================= v1.91.584 (Man, 29 Dec 2026: "do the people I hired ever walk around the camp? is the seller selling, does anybody come to buy?" — "go"; then "shouldn't the shop be in the camp, behind it is fine: with too many pictures the buttons hide the camp") =================
   The shop stands on the first lot behind the camp (CB_LOT.shop, campart.js). The seller who was hired works beside it; people of the town come in from the front, choose, pay and leave with a bag.
   Sold out means a plate on the counter and they go home empty-handed. Nothing here earns or costs anything: the takings are still the ones of flow2.js. */
const STF_WHO=["jan","som","oi","wilai","james","marco","kenji","pin","nok","tong","ying","noina","chaloem","wit","bunruean"];
const stfLv=G=>Math.min(3,(G&&G.fac&&G.fac.shop)||0);
const stfOn=G=>!!(stfLv(G)&&!G.noCoach&&!G.casual&&!caFailed&&!(typeof SETTINGS!=="undefined"&&SETTINGS.classicCamp)&&!(typeof ofOld==="function"&&ofOld()));
const STF={pos:[],say:null,n:0,says:[],box:null};
const STF_SAY={lamai:["Come, come, have a look!","Straight from the camp!","Feel the fabric first, dear"],kai:["Last one, sir","Looks great on you","Today only"],fon:["Still open~","Not sleepy at all","Come as late as you like"],chit:["You need an eye for treasure","That's an old coin","Good eye, kid"]};
const STF_ASK=["Got a bigger size?","Any discount~?","This one!","Soft fabric!","It's for my grandchild","A signed one, please"],STF_OUT=["All gone already…","Too late again","I'll come again"],STF_NO=["Nobody at the counter?","I'll just leave the money"];
/* who comes this week: people of the town who don't work for us */
function stfTown(G){const own=new Set([...(G.staff||[]),...(G.kids||[])]),r=mulberry32((G.seed||1)*17+(typeof gameWeek==="function"?gameWeek(G):1)*31);return STF_WHO.filter(k=>!own.has(k)).map(k=>[r(),k]).sort((a,b)=>a[0]-b[0]).slice(0,6).map(x=>x[1]);}
function stfDraw(C){const {ctx,S,t,P,EX,cx,bot,w,h,lv,rest,NIGHT,RAIN,LIGHTS}=C,G=C.G;STF.pos=[];STF.says=[];STF.box=[cx-w/2,bot-h,w,h];if(!rest)return;
  const V=typeof SELLERS!=="undefined"&&G.seller&&SELLERS[G.seller]||null,on=stfOn(G);let sale=null;try{if(on)sale=ofSale(G);}catch(e){}
  const out=on&&sale&&typeof ofStock==="function"&&ofStock(G)-sale.n<=0,top=bot-h;
  if(lv>1){ctx.save();ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle="#6b3414";ctx.font=`700 ${(lv===2?7.4:6.2)*S}px "Pixelify Sans","Chakra Petch",sans-serif`;ctx.fillText("SHOP",(cx+(lv===3?.3:0))*S,(top+h*(lv===2?.272:.354))*S);ctx.restore();}
  if(out){const y=bot-h*.2;P(cx-12,y-4.6,24,9.6,"#1b1230");P(cx-11,y-3.6,22,7.6,"#b32436");P(cx-11,y-3.6,22,.9,"#e2596a");ctx.save();ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle="#fff6e0";ctx.font=`700 ${5.4*S}px "Chakra Petch",sans-serif`;ctx.fillText("Sold out",cx*S,(y+.5)*S);ctx.restore();}
  if(!on||window.__campEmpty)return;
  /* customers: each place in the queue has its own beat, so nobody arrives together */
  const town=stfTown(G),N=out||RAIN?1:NIGHT?(V&&G.seller==="fon"?2:1):Math.min(3,1+lv),SP=.026,door=lv===3,say=STF.says;let serve=0,paid=-1;
  for(let j=0;j<N;j++){const T=17000+j*2900,ph=(t+j*7300)%T,k=Math.floor((t+j*7300)/T),who=town[(j+k*N)%town.length],from=-20,sx=out?cx-20:door?cx-3:cx-20+j*13,sy=door?125:133+(j%2)*5,wy=136+(j%2)*4,a=(sx-from)/SP,look=out?2400:3400,pay=out?0:door?1500:1300,b=a,cs=img("staff_"+who+"_sheet.webp");
    let x,y=sy,row=0,flip=false,bag=false,hide=false,far=0;const u=ph-a;
    if(ph<a){const e=ph/a,q=Math.max(0,(e-.7)/.3);x=from+(sx-from)*e;y=wy+(sy-wy)*q;far=door?q:0;row=2;}
    else if(u<look){x=sx;far=door?1:0;if(door&&!out&&u>200)hide=true;if(!hide&&u>300&&u<2300&&j===k%N)say.push([x,Math.max(y-42,top+h*.42+13),out?STF_OUT[(k+j)%3]:V?STF_ASK[(k*2+j)%6]:STF_NO[(k+j)%2]]);if(!out)serve=1;}
    else if(u<look+pay){x=sx;far=door?1:0;hide=door;row=5;paid=Math.max(paid,u-look);bag=true;if(!out)serve=2;}
    else if(u<look+pay+b){const e=(u-look-pay)/b,q=Math.max(0,1-e/.3);x=sx+(from-sx)*e;y=wy+(sy-wy)*q;far=door?q:0;flip=true;row=2;bag=!out;}
    else continue;
    if(hide||!cs.complete||!cs.naturalWidth)continue;const H=(cs.naturalWidth>=1024?42:39)*(1-.26*far),fr=Math.floor((t+j*90)/(row===2?140:row===5?170:260))%4;STF.pos.push([x,y,"c",j,k]);
    EX.push({y,f:()=>{caShadow(ctx,S,x-9,y+.8,18);ctx.imageSmoothingEnabled=true;drawFrame(ctx,cs,row,fr,x*S,y*S,H*S,flip);if(bag){const s=flip?-1:1,gx=x+s*8-3,gy=y-15+(row===2?fr%2:0);P(gx-.5,gy-.5,7,9,"#3a2414");P(gx,gy,6,8,"#f4dcae");P(gx,gy,6,1.4,"#fff3d6");P(gx,gy+3.4,6,2.2,"#d8343a");P(gx+1.4,gy-2.4,.7,2,"#3a2414");P(gx+3.9,gy-2.4,.7,2,"#3a2414");P(gx+1.4,gy-2.8,3.2,.7,"#3a2414");}}});}
  /* the seller: calls out while it is quiet, shows the goods, counts the money, cheers */
  if(V){const ss=img("staff_"+V.art+"_sheet.webp"),vx=cx+w/2-5,vy=130,cy=Math.floor(t/2600)%4,row=out?0:paid>=0?(paid<800?4:5):serve===1?3:cy===1?1:0,fr=Math.floor(t/(row===1?200:row===5?170:280))%4;STF.pos.push([vx,vy,"v"]);
    EX.push({y:vy,f:()=>{caShadow(ctx,S,vx-10,vy+.8,20);if(ss.complete&&ss.naturalWidth){ctx.imageSmoothingEnabled=true;drawFrame(ctx,ss,row,fr,vx*S,vy*S,41*S,true);}}});
    if(row===1)say.push([vx,vy-43,STF_SAY[G.seller][Math.floor(t/10400)%3],cx+19]);}
  if(paid>=0)EX.push({y:400,f:()=>{for(let k=0;k<3;k++){const u=(paid-k*130)/900;if(u<0||u>1)continue;const x=cx+6+(k-1)*8,y=bot-20-Math.sin(Math.min(1,u*1.25)*Math.PI*.5)*22,s=[1,.7,.25,.7][Math.floor(paid/70+k)%4];ctx.globalAlpha=u>.75?(1-u)*4:1;P(x-3.2*s,y-3.2,6.4*s,6.4,"#7a4d08");P(x-2.5*s,y-2.5,5*s,5,"#ffd65a");P(x-1.8*s,y-2,1.3*s,3.2,"#fff3b8");ctx.globalAlpha=1;}}});}
/* what they say, over everything else in the yard */
function stfSay(ctx,S,P,t){let L=STF.says;STF.says=[];if(STF.say&&t-STF.say.t<1900)L=[[STF.say.x,STF.say.y,STF.say.s,STF.say.m]];else if(window.__campTalk===false)return;
  for(const [x,y,s,m] of L.slice(0,1)){/* m: the bubble starts right of the shop's sign */ctx.save();ctx.font=`700 ${7.4*S}px "Chakra Petch",sans-serif`;const tw=ctx.measureText(s).width/S+8,bx=Math.max(m||3,Math.min(317-tw,x-tw/2));P(bx,y-11,tw,11,"#1b1230");P(bx+1,y-12,tw-2,13,"#1b1230");P(bx+1,y-11,tw-2,11,"#fff6e6");P(x-1.5,y+1,3,1.5,"#1b1230");P(x-.8,y-1,1.6,2,"#fff6e6");ctx.fillStyle="#1b1230";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(s,(bx+tw/2)*S,(y-5.2)*S);ctx.restore();}}
/* tap the seller or a customer and they answer; tap the shop and the stockroom opens */
window.stfTap=(x,y)=>{if(!UI.campBack||UI.modal||CB.cam<320||!stfOn(G))return false;for(const [a,b,k,j] of STF.pos)if(Math.abs(x-a)<10&&y>b-42&&y<b+4){STF.n++;const L=k==="v"?STF_SAY[G.seller]:STF_ASK;STF.say={x:a,y:b-43,m:k==="v"?CB_LOT.shop[0]+19:0,s:L[(STF.n+(j||0))%L.length],t:performance.now()};AU.resume();AU.sfx("whrise"+(3+STF.n%4));buzz(10);return true;}
  const q=STF.box;if(q&&x>q[0]&&x<q[0]+q[2]&&y>q[1]&&y<q[1]+q[3]&&ACT.merchopen){AU.sfx("ui");ACT.merchopen({});return true;}return false;};
