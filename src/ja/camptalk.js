/* ================= v1.91.629 (Man, 1 Jan 2027): "somebody in front of the camp has something to say: a bubble pops up, she blinks, tap her to talk" · "make the bubble prettier, and let the line around her blink, not a glow" =================
   Whoever wants to talk (the same list as the chat on the People page) gets a pixel speech bubble and a hard outline that blinks on and off.
   pxBub is the one bubble for the whole yard: stepped round corners, a stepped tail, a flat shadow. */
const PB_IN=[4,2,1,1];
function pxBub(ctx,S,x,y,w,h,tx,o={}){const ink=o.ink||"#1b1230",bg=o.bg||"#ffffff",lo=o.lo||"#dcd3ea",n=o.round||4,I=PB_IN.slice(PB_IN.length-n),ins=j=>I[Math.min(j,h-1-j)]||0;
  const R=(a,b,c,d,col)=>{const X=Math.round(a*S),Y=Math.round(b*S);ctx.fillStyle=col;ctx.fillRect(X,Y,Math.round((a+c)*S)-X,Math.round((b+d)*S)-Y);};
  h=Math.round(h);x=Math.round(x);y=Math.round(y);w=Math.round(w);
  const tl=o.tail===0?0:o.tail||4,tcx=Math.round(Math.max(x+6,Math.min(x+w-7,tx))),lean=tx<x+w/2?1:-1; /* the tail: one straight side, one in steps */
  const body=(dx,dy,col)=>{for(let j=0;j<h;j++){const i=ins(j);R(x+i+dx,y+j+dy,w-i*2,1,col);}for(let k=0;k<tl;k++){const q=tl+1-k;R((lean>0?tcx-1:tcx+1-q)+dx,y+h+k+dy,q+1,1,col);}};
  body(1.5,1.5,"rgba(16,8,28,.38)");body(0,0,ink);
  for(let j=1;j<h-1;j++){const i=Math.max(ins(j)+1,ins(j-1),ins(j+1));R(x+i,y+j,w-i*2,1,j>=h-2?lo:bg);}
  for(let k=-1;k<tl-1;k++){const q=tl-1-k;if(q>0)R(lean>0?tcx:tcx+1-q,y+h+k,q,1,bg);}
  return [x,y,w,h+tl];}
const TB={r:[],a:0,ids:[],G:null};
/* who has something to say right now: news first, then whoever has waited longest */
function tbWho(t){if(TB.G===G&&t-TB.a<500)return TB.ids;TB.a=t;TB.G=G;let L=[];try{if(G&&!(typeof lean3==="function"&&lean3()&&gameWeek(G)<4&&!gtDone("r_chat")))L=Object.keys(G.chatIn||{}).filter(id=>canChat(G.F[id])).sort((a,b)=>(chatHot(G,b)?1:0)-(chatHot(G,a)?1:0)||G.chatIn[a]-G.chatIn[b]);}catch(e){}return TB.ids=L;}
const tbHome=ctx=>{const d=ctx.canvas.dataset;return !!(d&&d.act==="campmenu");};
/* the outline: this very frame of her sprite in flat colour, a step to every side, behind her. Each frame is cut once and kept: faint edges and shadows in the sheet do not count as her */
const TBR=new Map(),TB_M=10;
function tbCut(sh,row,col){const k=sheetK(sh,false),q=CELL*k,key=(sh.src||sh._key||"")+"|"+row+"|"+col;if(TBR.has(key))return TBR.get(key);
  const mk=(w,h)=>{const c=document.createElement("canvas");c.width=w;c.height=h;return c;},a=mk(q,q),x=a.getContext("2d",{willReadFrequently:true});x.drawImage(sh,col*q,row*q,q,q,0,0,q,q);
  let d;try{d=x.getImageData(0,0,q,q);}catch(e){return null;}const p=d.data;for(let i=0;i<p.length;i+=4){const on=p[i+3]>130;p[i]=p[i+1]=p[i+2]=255;p[i+3]=on?255:0;}x.putImageData(d,0,0);
  const M=TB_M*k,o=mk(q+M*2,q+M*2),y=o.getContext("2d"),ring=D=>{const e=Math.round(D*.72);for(const [i,j] of [[-D,0],[D,0],[0,-D],[0,D],[-e,-e],[e,-e],[-e,e],[e,e]])y.drawImage(a,M+i,M+j);};
  ring(Math.round(6.2*k));y.globalCompositeOperation="source-in";y.fillStyle="#1b1230";y.fillRect(0,0,o.width,o.height);y.globalCompositeOperation="source-over";ring(Math.round(3.9*k));
  if(TBR.size>60)TBR.delete(TBR.keys().next().value);TBR.set(key,o);return o;}
function tbRim(ctx,f,sh,row,col,cx,footY,h,flip,t,S){if(!sh||!tbHome(ctx)||UI.modal||UI.scene||!tbWho(t).includes(f.id)||sh.complete===false||!(sh.naturalWidth||sh.width))return;if(!mcRM()&&t%760>440)return;
  if(typeof FS!=="undefined"&&FS.clean)sh=shNo(sh);const W=sh.naturalWidth||sh.width;if(sh._cw?sh._cw>CELL:(W===1536||W===3072))return;const c=tbCut(sh,row,col);if(!c)return;const sc=h/CELL,w=(CELL+TB_M*2)*sc;
  ctx.save();ctx.translate(cx,footY);if(flip)ctx.scale(-1,1);ctx.drawImage(c,-w/2,-(CELL*.94+TB_M)*sc,w,w);ctx.restore();}
/* v1.91.629 (Man, 1 Jan: "no word in it, only the … wriggling"): three dots that jump one after another, squashing as they land */
const TB_J=[0,-2,-3,-2,0,1,0,0,0,0];
const tbDots=(ctx,S,x,y,t)=>{for(let i=0;i<3;i++){const j=mcRM()?0:TB_J[(Math.floor(t/85)-i*2+40)%10],sq=j>0;ctx.fillStyle="#1b1230";const a=Math.round((x+i*5-(sq?.5:0))*S),b=Math.round((y+(sq?1:j))*S);ctx.fillRect(a,b,Math.round((sq?4:3)*S),Math.round((sq?2:3)*S));}};
const tbHit=(a,b)=>a&&b&&a[0]<b[0]+b[2]+2&&b[0]<a[0]+a[2]+2&&a[1]<b[1]+b[3]&&b[1]<a[1]+a[3];
function tbDraw(ctx,t,S,POS){if(!tbHome(ctx))return;TB.r=[];if(UI.modal||UI.scene||typeof HD!=="undefined"&&HD.mode)return;
  tbWho(t).forEach((id,i)=>{const at=POS[id];if(!at||typeof at[0]!=="number"||typeof ctOn==="function"&&ctOn(t)&&CT.id===id)return;
    const w=25,h=15,bob=mcRM()?0:Math.floor(t/380)%2,x=Math.max(2,Math.min(318-w,at[0]-w/2+(at[0]<160?4:-4))),y=Math.max(2,at[1]-h-5-bob),box=[x,y,w,h+4];
    if(CTALK.box&&t-CTALK.box[4]<60&&tbHit(box,CTALK.box)||TB.r.some(r=>tbHit(box,r)))return; /* never on top of somebody else's words: her outline keeps blinking */
    ctx.save();pxBub(ctx,S,x,y,w,h,at[0]);tbDots(ctx,S,Math.round(x)+6,Math.round(y)+6,t);ctx.restore();TB.r.push([...box,id]);});}
/* a tap on her or on her bubble */
function tbTap(px,py,best){const r=TB.r.find(r=>px>=r[0]-3&&px<=r[0]+r[2]+3&&py>=r[1]-3&&py<=r[1]+r[3]),id=r?r[4]:best;if(!id||!tbWho(performance.now()).includes(id))return false;AU.resume();AU.sfx("whrise5");buzz(12);if(G.flags)G.flags.campTalk=1;TB.a=0;chatOpen(id);try{window.MTM_STATS&&MTM_STATS.track("camp_talk",{who:id});}catch(e){}return true;}
