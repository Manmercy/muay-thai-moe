/* v1.91.567 (Man 28 Dec: "put the travel button on the truck, or drop it and give the truck a glow or a pin, so it stops covering things"):
   the hanging "travel" tag is gone. The truck itself is the button: when the car can leave it gets a gold pixel rim and a red pin hops over its roof.
   A camp without a vehicle keeps the pin alone, standing where the vehicle would park. */
const TK={t:-1e9,s:0,c:{}};
/* 0 = the map is closed, 1 = the map opens but no trip this week, 2 = ready to go */
function tkState(G){const n=performance.now();if(n-TK.t<400&&TK.g===G)return TK.s;TK.t=n;TK.g=G;let s=0;
  try{if(G&&G.region&&typeof REGION!=="undefined"&&REGION.travelOk&&REGION.travelOk(G)){s=1;if(G.region.trip?REGION.canLeave(G):!REGION.stayWhy(G)||RG_ORDER.some(r=>REGION.finDay(G,r)))s=2;}}catch(e){}return TK.s=s;}
const TK_PIN=["..kkkkk..",".krrrrrk.","krRrrrrrk","krrwwwrrk","krrwwwrrk","krrwwwrrk","krrrrrrdk",".krrrrdk.","..krrdk..","...krk...","....k...."],TK_C={k:"#1b1230",r:"#e23b4e",R:"#ff97a1",d:"#a8222c",w:"#ffffff"};
function tkPin(ctx,S,x,y,t,hop){const u=1.5*S,k=hop&&!JUICE_RM()?[0,-1,-2,-3,-3,-2,-1,0,0,0][Math.floor(t/90)%10]:0,X=Math.round(x*S-4.5*u),Y=Math.round(y*S-11*u+k*S);
  TK_PIN.forEach((r,j)=>{for(let i=0;i<9;i++){const c=TK_C[r[i]];if(c){ctx.fillStyle=c;ctx.fillRect(X+Math.round(i*u),Y+Math.round(j*u),Math.ceil(u),Math.ceil(u));}}});}
/* the rim: the vehicle's own outline in flat gold, drawn behind it a little to every side */
function tkRim(img,w,h){const k=img.src+w;if(TK.c.k===k)return TK.c.v;const c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d");x.drawImage(img,0,0,w,h);x.globalCompositeOperation="source-in";x.fillStyle="#ffd65a";x.fillRect(0,0,w,h);TK.c={k,v:c};return c;}
const tkHome=ctx=>{const d=ctx.canvas.dataset;return !!(d&&d.act==="campmenu");};
function tkBack(ctx,S,G,t,img,x,bot,w,h,dy){if(!tkHome(ctx)||tkState(G)!==2||!img||!img.naturalWidth)return;const W=Math.round(w*S),H=Math.round(h*S),r=tkRim(img,W,H),X=Math.round(x*S),Y=Math.round((bot-h+dy)*S),a=JUICE_RM()?.9:[1,1,.8,.55,.35,.55,.8,1][Math.floor(t/170)%8],D=Math.round(1.6*S),d=Math.round(1.1*S);
  ctx.save();ctx.globalAlpha=a;for(const [i,j] of [[-D,0],[D,0],[0,-D],[0,D],[-d,-d],[d,-d],[-d,d],[d,d]])ctx.drawImage(r,X+i,Y+j);ctx.restore();}
function tkFront(ctx,S,G,t,x,top){if(tkHome(ctx)&&tkState(G)===2)tkPin(ctx,S,x,top-1,t,1);}
function tkBare(ctx,S,G,t){if(!tkHome(ctx))return;const s=tkState(G);if(s)tkPin(ctx,S,268,172,t,s===2);}
/* a girl standing in front of the truck can still be poked and picked up */
if(typeof document!=="undefined")document.addEventListener("click",e=>{const v=e.target&&e.target.closest&&e.target.closest(".tripvan");if(!v||e.detail===0||typeof hdXY!=="function")return;const cv=v.parentElement.querySelector("canvas.campcv");if(!cv)return;
  if(performance.now()<HD.sup){e.stopPropagation();e.preventDefault();return;}
  const q=hdXY(cv,e),id=CT.pos?ctFind(q[0],q[1]):null;if(id&&(id==="c"||G.F[id])){e.stopPropagation();e.preventDefault();cv.dispatchEvent(new MouseEvent("click",{bubbles:true,cancelable:true,clientX:e.clientX,clientY:e.clientY}));}},true);
