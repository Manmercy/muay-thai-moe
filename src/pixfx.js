/* ================= v1.91.561 (Man, 27 Dec 2026): "this is a pixel art game — numbers and effects should not have outlines or gradients" =================
   One rule for everything that flashes on screen: real pixels, one flat colour, a hard shadow one pixel below, in and out fast.
   Letters are cut from the game's own display font at a tiny size, so Thai and every other language get true pixel letters. */
const PXT=new Map(),PXC=new Map();
function pxMask(s){let m=PXT.get(s);if(m)return m;if(PXT.size>260)PXT.clear();const c=document.createElement("canvas"),q=c.getContext("2d",{willReadFrequently:true}),F='700 20px "Chakra Petch","IBM Plex Sans Thai","Noto Sans JP","Noto Sans SC",sans-serif';q.font=F;c.width=Math.max(4,Math.ceil(q.measureText(s).width)+4);c.height=34;q.font=F;q.textBaseline="alphabetic";q.fillStyle="#fff";q.fillText(s,2,24);
  try{const im=q.getImageData(0,0,c.width,34),d=im.data;for(let i=3;i<d.length;i+=4)d[i]=d[i]>118?255:0;q.putImageData(im,0,0);}catch(e){}PXT.set(s,c);return c;}
function pxInk(s,col,b){const k=(b?"b":"")+col+s;let c=PXC.get(k);if(c)return c;if(PXC.size>320)PXC.clear();const m=pxMask(s);c=document.createElement("canvas");c.width=m.width;c.height=m.height;const q=c.getContext("2d");q.drawImage(m,0,0);if(b)q.drawImage(m,1,0);q.globalCompositeOperation="source-in";q.fillStyle=col;q.fillRect(0,0,c.width,c.height);PXC.set(k,c);return c;}
/* centred on X, letters standing about Y; g = how many canvas pixels one letter-pixel takes */
function pxT(x,s,X,Y,g,col,o){o=o||{};s=String(s);const c=pxInk(s,col,o.b),z=o.z||1,w=c.width*g*z,h=c.height*g*z,a=Math.round((X-w/2)/g)*g,b=Math.round((Y-h*.5)/g)*g;x.save();x.imageSmoothingEnabled=false;if(o.a!=null)x.globalAlpha*=o.a;const n=o.dp||1;for(let i=n;i>0;i--)x.drawImage(pxInk(s,o.sh||"#1a0a2a",o.b),a,b+i*g*z,w,h);x.drawImage(c,a,b,w,h);x.restore();return w;}
/* the same letters as an element, for the pages */
function pxEl(s,g,col,sh,dp){const c=pxInk(String(s),col),n=dp||1,e=document.createElement("canvas");e.width=c.width;e.height=c.height+n;const q=e.getContext("2d");for(let i=n;i>0;i--)q.drawImage(pxInk(String(s),sh||"#1a0a2a"),0,i);q.drawImage(c,0,0);e.className="pxel";e.style.width=e.width*g+"px";e.style.height=e.height*g+"px";return e;}
/* how a word moves: too big, a touch too small, right — then straight off */
const pxPop=e=>e<35?1.7:e<70?.86:e<105?1.14:1;
/* everything that is not a word is painted on a quarter-size sheet, cut to hard edges and few tones, and laid over the ring */
let PXL=null;
function pxlOn(W,H){const w=Math.round(W/4),h=Math.round(H/4);if(!PXL||PXL.width!==w||PXL.height!==h){PXL=document.createElement("canvas");PXL.width=w;PXL.height=h;PXL._x=PXL.getContext("2d",{willReadFrequently:true});}const x=PXL._x;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation="source-over";x.clearRect(0,0,w,h);x.setTransform(w/W,0,0,h/H,0,0);PXL._n=0;return x;}
function pxlOff(x,W,H){const c=PXL;if(!c||!c._n)return;const w=c.width,h=c.height;try{const im=c._x.getImageData(0,0,w,h),d=im.data;for(let i=0;i<d.length;i+=4){const a=d[i+3];if(!a)continue;d[i+3]=a<66?0:a<150?130:255;d[i]=Math.round(d[i]/51)*51;d[i+1]=Math.round(d[i+1]/51)*51;d[i+2]=Math.round(d[i+2]/51)*51;}c._x.putImageData(im,0,0);}catch(e){}x.save();x.imageSmoothingEnabled=false;x.globalAlpha=1;x.drawImage(c,0,0,w,h,0,0,W,H);x.restore();}
/* darkness round the edge, dithered */
const PXV={};
function pxVig(col){let c=PXV[col];if(c)return c;c=PXV[col]=document.createElement("canvas");c.width=240;c.height=135;const q=c.getContext("2d"),B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];q.fillStyle=col;for(let y=0;y<135;y++)for(let x=0;x<240;x++){const d=Math.hypot((x-120)/120,(y-80)/78),v=Math.max(0,Math.min(1,(d-.52)/.72));if(v*16>B[(y&3)*4+(x&3)]+.5)q.fillRect(x,y,1,1);}return c;}

/* ---------- shadows: the ones painted into the sprites turned with the body when she fell. They are taken out, and one is drawn on the floor instead ---------- */
const SHN=new WeakMap();
function shNo(s){if(!s||s._fx)return s;const o=SHN.get(s);if(o)return o;const W=s.naturalWidth||s.width,H=s.naturalHeight||s.height;if(!W||s.complete===false)return s;SHN.set(s,s);if(W>1600)return s;
  try{const c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d",{willReadFrequently:true});x.drawImage(s,0,0);const im=x.getImageData(0,0,W,H),d=im.data,wide=s._cw?s._cw>CELL:(W===1536||W===3072),k=sheetK(s,wide),cw=(wide?384:CELL)*k,ch=(wide?192:CELL)*k,band=Math.round(13*k);let hit=0;
    /* grey, neither line-dark nor white, in the last rows above the floor: eaten from the outside in, so the grey of a shoe behind its own outline is safe */
    const grey=i=>{const a=d[i+3];if(a<8)return 2;const r=d[i],g=d[i+1],b=d[i+2],M=Math.max(r,g,b),m=Math.min(r,g,b),l=(r+g+b)/3;return M-m<34&&l>(a<150?22:58)&&l<176?1:0;};
    for(let cy=0;cy<H;cy+=ch)for(let cx=0;cx<W;cx+=cw){let bot=-1;for(let y=cy+ch-1;y>cy+ch*.6&&bot<0;y--)for(let q=cx;q<cx+cw;q++)if(d[(y*W+q)*4+3]>60){bot=y;break;}if(bot<0)continue;const top=bot-band,st=[],seen=new Uint8Array(cw*(band+4));const push=(q,y)=>{if(q<cx||q>=cx+cw||y<top||y>=Math.min(cy+ch,bot+3))return;const n=(y-top)*cw+q-cx;if(seen[n])return;seen[n]=1;const g=grey((y*W+q)*4);if(g)st.push([q,y,g]);};
      for(let q=cx;q<cx+cw;q++)push(q,top);for(let y=top;y<=bot+2;y++){push(cx,y);push(cx+cw-1,y);}while(st.length){const [q,y,g]=st.pop();if(g===1){d[(y*W+q)*4+3]=0;hit++;}push(q+1,y);push(q-1,y);push(q,y+1);push(q,y-1);}}
    if(!hit)return s;x.putImageData(im,0,0);c._cw=s._cw;c._k=s._k;SHN.set(s,c);return c;}catch(e){return s;}}
/* a flat pixel shadow: wide under someone lying down, small under someone in the air */
function pxShadow(x,cx,cy,rw,rh,a){const g=4;x.fillStyle=`rgba(12,5,24,${a==null?.42:a})`;for(let y=-rh;y<=rh;y+=g){const w=Math.round(rw*Math.sqrt(Math.max(0,1-(y/rh)*(y/rh)))/g)*g;if(w>0)x.fillRect(Math.round((cx-w)/g)*g,Math.round((cy+y)/g)*g,w*2,g);}}
function fsShadow(x,s,t,foot,h,flip){const out=flip?1:-1;let cx=s.x,rw=h*.23,rh=h*.032,a=.42;
  if(s.ko||(s.down&&t-s.down<1300)){const k=s.ko?1:Math.max(0,1-Math.max(0,t-s.down-700)/600),q=Math.min(1,Math.max(0,(t-s.down)/220))*k;cx+=out*h*.4*q;rw+=h*.24*q;rh+=h*.012*q;}
  else if(s.gnd&&s.throwT){const T=s.th||{grab:0,imp:380},e=t-s.throwT;if(e>=T.imp){cx+=out*h*.4;rw=h*.46;rh=h*.044;}else if(e>=T.grab){const p=Math.sin(Math.min(1,(e-T.grab)/Math.max(60,T.imp-T.grab))*Math.PI);rw*=1-.45*p;rh*=1-.35*p;a=.42-.16*p;}}
  pxShadow(x,cx,foot+h*.012,rw,rh,a);}
