/* ================= v1.91.565 (Man, 28 Dec 2026): the eight-woman knockout has its own ring — a cheerful temple-fair tent, "an ordinary knockout tournament, not a boss fight" =================
   The picture (a/bg_dm.webp, 1680×944) has a bracket board with eight empty boxes and two bays of open sky. This file brings them to life, drawn into the ring's canvas behind the fighters:
   eight cloth flags, one colour per fighter, sway from the tent's edge · the same colours fill the eight boxes on the board, a winner's line takes her colour ·
   a fighter who is out loses her flag: it comes off its hook and flutters down behind the ropes · the bulbs twinkle. Colours only, no words, no icons. */
const DMT={W:1680,H:944,cv:{},key:"",out:{},
  /* [x of the hook, y of the hook]: four in the left bay, four in the right one, in the order of the bracket */
  fl:[[356,268],[430,274],[504,272],[578,262],[1072,262],[1146,272],[1220,274],[1294,268]],
  /* the eight boxes on the board: left four, right four */
  bx:[[710,251],[710,288],[710,325],[710,361],[942,251],[942,288],[942,325],[942,361]],
  bulb:[[40,28],[220,43],[257,66],[348,100],[424,128],[526,143],[598,138],[660,122],[729,92],[787,54],[825,16],[861,16],[898,54],[956,92],[1029,124],[1089,138],[1157,145],[1260,128],[1337,100],[1429,66],[1464,44],[1645,25]],
  pal:["#e0382e","#2f6fe0","#2fa850","#f6c02e","#8a4ad8","#f58a1e","#f27ab8","#22b8b0","#f4efe0","#3a3550","#9ad23a"]};
const dmtMix=(c,k)=>{const n=parseInt(c.slice(1),16),t=k<0?0:255,a=Math.abs(k),m=v=>Math.round(v+(t-v)*a);return `rgb(${m(n>>16&255)},${m(n>>8&255)},${m(n&255)})`;};
/* one colour for each of the eight: the main girls keep their own, nobody shares */
function dmtCols(D){const used=[],p=x=>{const n=parseInt(x.slice(1),16);return [n>>16&255,n>>8&255,n&255];},di=(a,b)=>{const A=p(a),B=p(b);return Math.abs(A[0]-B[0])+Math.abs(A[1]-B[1])+Math.abs(A[2]-B[2]);},near=c=>used.reduce((m,u)=>Math.min(m,di(u,c)),999);
  const C=D.slots.map(id=>{const f=G.F[id],c=f&&f.canon&&/^#[0-9a-f]{6}$/i.test(f.color||"")?f.color:null;if(c&&near(c)>120){used.push(c);return c;}return null;});
  /* the rest take whatever is furthest from the colours already hanging */
  return C.map(c=>{if(c)return c;const q=DMT.pal.reduce((m,x)=>near(x)>near(m)?x:m);used.push(q);return q;});}
/* who is out: everybody who lost a bout that has been decided */
function dmtOut(D){const o={};D.w.forEach((w,r)=>{const L=r?D.w[r-1]:D.slots;w.forEach((id,m)=>{for(const x of [L[m*2],L[m*2+1]])if(x&&x!==id)o[x]=1;});});return o;}
/* a flag, 15×25 cells, swallow tail; k = which moment of the sway (0-5) */
function dmtFlag(c,k,hot){const key=c+k+(hot?"h":"");if(DMT.cv[key])return DMT.cv[key];const cv=document.createElement("canvas");cv.width=19;cv.height=27;const x=cv.getContext("2d"),lo=dmtMix(c,-.28),hi=dmtMix(c,.28),ol=dmtMix(c,-.66),tr=hot?"#ffd65a":dmtMix(c,.55);
  for(let y=0;y<25;y++){const s=Math.round(Math.sin(k*Math.PI/3-y*.26)*Math.min(1.6,y*.09)),cut=y>18?y-18:0;
    for(let i=0;i<15;i++){const d=Math.abs(i-7);if(cut&&d<cut)continue;const e=i===0||i===14||y===0||y===24||(cut&&d===cut)||(!cut&&y===18&&d<1),f=Math.sin(k*Math.PI/3-y*.26+i*.42);
      x.fillStyle=e?ol:y===2||y===3||(y===16&&!cut)?tr:f>.55?hi:f<-.55?lo:c;x.fillRect(2+i+s,1+y,1,1);}}
  DMT.cv[key]=cv;return cv;}
/* once per picture: called by FS.render right after the background */
function dmTent(x,t,W,H,S){const D=typeof G!=="undefined"&&G&&G.dm,U=typeof UI!=="undefined"&&UI.fight;if(!D||D.belt||!D.slots||D.slots.length!==8||!U||!U.b||!U.b.dm)return;
  const k=H/DMT.H,ox=(W-DMT.W*k)/2,rm=JUICE_RM(),X=v=>ox+v*k,Y=v=>v*k,key=U.b.id+D.absWeek;
  if(DMT.key!==key){DMT.key=key;DMT.t0=t;DMT.col=dmtCols(D);DMT.out=dmtOut(D);D.fl=D.fl||{};DMT.fall={};let n=0;for(const id of D.slots)if(DMT.out[id]&&!D.fl[id]){D.fl[id]=1;DMT.fall[id]=rm?-1e9:t+700+n++*260;}}
  /* the bout is over on the screen: her flag goes too */
  const lose=S.A.win&&!S.B.win?U.b.b:S.B.win&&!S.A.win?U.b.a:null;if(lose&&!DMT.out[lose]){DMT.out[lose]=2;DMT.fall[lose]=rm?-1e9:t+500;}
  const sm=x.imageSmoothingEnabled;x.save();x.imageSmoothingEnabled=false;
  /* the board */
  const box=(i,c)=>{const [bx,by]=DMT.bx[i];x.fillStyle=c;x.fillRect(X(bx+3),Y(by+3),30*k,17*k);x.fillStyle="rgba(255,255,255,.35)";x.fillRect(X(bx+3),Y(by+3),30*k,4*k);};
  let lc="#000";const ln=(a,b,w,h)=>{x.fillStyle=lc;x.fillRect(X(a),Y(b),Math.max(2,w*k),Math.max(2,h*k));};
  D.slots.forEach((id,i)=>{const o=DMT.out[id]&&!(DMT.fall[id]>t);box(i,o?"#a5906c":DMT.col[i]);});
  (D.w[0]||[]).forEach((id,m)=>{const i=D.slots.indexOf(id);if(i<0)return;lc=dmtMix(DMT.col[i],-.22);const l=i<4,[bx,by]=DMT.bx[i],y=by+10,mid=(DMT.bx[m*2][1]+DMT.bx[m*2+1][1])/2+10;
    if(l){ln(746,y,20,6);ln(763,Math.min(y,mid),6,Math.abs(mid-y)+6);ln(763,mid,38,6);}else{ln(922,y,20,6);ln(921,Math.min(y,mid),6,Math.abs(mid-y)+6);ln(887,mid,38,6);}});
  (D.w[1]||[]).forEach((id,m)=>{const i=D.slots.indexOf(id);if(i<0)return;lc=dmtMix(DMT.col[i],-.22);const g=Math.floor(i/2)*2,mid=(DMT.bx[g][1]+DMT.bx[g+1][1])/2+10;if(i<4){ln(798,Math.min(mid,316),6,Math.abs(mid-316)+6);ln(798,316,38,6);}else{ln(886,Math.min(mid,316),6,Math.abs(mid-316)+6);ln(851,316,38,6);}});
  /* the line they hang from, then the flags */
  for(const [a,b] of [[0,4],[4,8]]){x.fillStyle="#4a2a1c";const P=DMT.fl.slice(a,b),x0=a?1046:324,x1=a?1368:648;for(let i=x0;i<x1;i+=4){const u=(i-x0)/(x1-x0);x.fillRect(X(i),Y(250+Math.round(Math.sin(u*Math.PI)*5)*4),Math.max(1,4*k+.5),Math.max(1,4*k));}}
  const cw=4*k,step=rm?0:Math.floor(t/170);
  D.slots.forEach((id,i)=>{const [fx,fy]=DMT.fl[i],f=DMT.fall[id],hot=id===U.b.a||id===U.b.b;if(DMT.out[id]&&f==null)return;let dx=0,dy=0,al=1,kf=(step+i*2)%6;
    if(f!=null&&t>f){const e=(t-f)/1500;if(e>=1)return;dy=e*e*190;dx=Math.sin(e*9+i)*22*e;al=e>.72?(1-e)/.28:1;kf=Math.floor(t/70)%6;}
    x.globalAlpha=al;x.drawImage(dmtFlag(DMT.col[i],kf,hot),Math.round(X(fx-38+dx)),Math.round(Y(fy-6+dy)),19*cw,27*cw);x.globalAlpha=1;
    if(!(f!=null&&t>f)){x.fillStyle="#ffe9a8";x.fillRect(X(fx-6),Y(fy-8),8*k,8*k);}});
  /* the bulbs: every other one breathes, three steps, no blur */
  if(!rm){x.globalCompositeOperation="lighter";DMT.bulb.forEach(([bx,by],i)=>{const s=(Math.floor(t/260)+i*3)%8,a=s===0?.42:s===1||s===7?.2:0;if(!a)return;x.fillStyle=`rgba(255,214,120,${a})`;x.fillRect(X(bx-14),Y(by-6),28*k,20*k);x.fillRect(X(bx-8),Y(by-14),16*k,34*k);});x.globalCompositeOperation="source-over";}
  x.restore();x.imageSmoothingEnabled=sm;}
