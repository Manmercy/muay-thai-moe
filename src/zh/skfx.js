/* ================= v1.91.561 (Man, 27 Dec 2026): "can the skill effects be prettier, the animation more fun?" =================
   Pixel effects drawn in code, one function of time, so the same picture plays on the skill page and can be put in the ring.
   Every weapon has its own (crescent, shock, slash, pillar, barrier, breath, chevrons, flames) and a move named after something gets that too:
   thunder, jasmine, the tiger's claws, the naga's tail, wind, falling rock, stars. */
const SX_OF={
 N:"ts_fast ts_croc ploy_2a3",
 R:"ts_iron ts_trunk ts_fort kati_0a2 kati_1a1 kati_1a5 kati_2b5 cy_erawan cy_meru mali_0b5 mali_2a5 mali_2b2 lb_jab kr_swing kr_buffalo kr_thunder kr_sweep ploy_0a1 ploy_0a5 fah_1a3 sh3b3 sh3b5 sh5b5",
 T:"ts_thunder ts_bolt kati_0a1 kati_0a3 kati_1b1 kati_1b5 cy_flash mali_0a1 f_thunder f_heaven fah_0a1 fah_0a5 fah_1b5",
 W:"ts_wind kati_0a5 cy_breath cy_soar cy_gale mali_0a4 mali_1a1 mali_1a2 mali_1a4 mali_1b2 lb_range lb_circle rin_2b5 f_storm fah_rush f_tornado f_hurricane fah_1a5 sh_ir2",
 F:"cy_bloom cy_gate mali_1a3 mali_1a5 mali_2b1 mali_2b3 mali_2b5",
 S:"mali_2a2 lb_book rin_0a5 kr_genius ploy_0b5 f_sky f_show f_star fah_0b2 fah_0b4 fah_2b5 sh4a1 sh4a2 sh4a3 sh4a4 sh4a5",
 C:"lb_tiger kr_tiger p_read p_sister p_crown ploy_1a5 ploy_1b5 ploy_2a5 ploy_2b1 ploy_2b2 ploy_2b3 ploy_2b5 tiger fah_2b3"};
const SX_ID={};for(const k in SX_OF)for(const id of SX_OF[k].split(" "))SX_ID[id]=k;
const SX_BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
const sxR=n=>{const v=Math.sin(n*127.1+11.7)*43758.5453;return v-Math.floor(v);},sxE=k=>1-Math.pow(1-Math.max(0,Math.min(1,k)),3);
/* x canvas · o {k weapon, th theme, t ms since it landed, cx cy the middle of her body, h her height, g size of one pixel, col, dir 1 right −1 left, max} */
function skFxDraw(x,o){const {k,t,cx,cy,h,g,col}=o,D=o.dir||1;if(t<0||t>900)return;const dk=sxShade(col,.52),lt=sxShade(col,1.35),
  P=(X,Y,c,n=1,m=n)=>{x.fillStyle=c;x.fillRect(Math.round((cx+D*X)/g)*g-(D<0?(n-1)*g:0),Math.round((cy+Y)/g)*g,g*n,g*m);},
  /* a on/off pattern instead of see-through: a = how much is left */
  dz=(i,j,a)=>a>=1||SX_BAY[(((j%4)+4)%4)*4+(((i%4)+4)%4)]/16<a,
  cells=(x0,y0,x1,y1,fn)=>{for(let Y=y0,j=0;Y<=y1;Y+=g,j++)for(let X=x0,i=0;X<=x1;X+=g,i++){const c=fn(X,Y,i,j);if(c)P(X,Y,c);}},
  ring=(X0,Y0,rx,ry,w,c,a)=>{const n=Math.ceil(6.3*Math.max(rx,ry)/g*1.1);for(let i=0;i<n;i++){const q=i/n*6.283;for(let j=0;j<w;j++)if(dz(i,j,a))P(X0+Math.cos(q)*(rx-j*g),Y0+Math.sin(q)*(ry-j*g*.8),j?c:"#fff");}},
  slash=(x0,y0,x1,y1,W,q,c)=>{if(q<0||q>300)return;const L=Math.hypot(x1-x0,y1-y0),ux=(x1-x0)/L,uy=(y1-y0)/L,hd=sxE(q/90),tl=sxE((q-70)/230);for(let s=tl*L;s<hd*L;s+=g*.8){const u=s/L,w=W*Math.sin(Math.PI*Math.pow(u,.8))*(1-tl*.7);for(let v=-w;v<=w;v+=g*.8)P(x0+ux*s-uy*v,y0+uy*s+ux*v,Math.abs(v)<w*.42?"#fff":Math.abs(v)<w*.75?lt:c);}},
  bits=(X0,Y0,n,sp,c,gr=260,life=430)=>{for(let i=0;i<n;i++){const L=life*(.55+sxR(i+3)*.6),q=t/1000;if(t>L)continue;const an=sxR(i*7+1)*6.283,v=sp*(.4+sxR(i*3+2)*.8);P(X0+Math.cos(an)*v*q*h,Y0+Math.sin(an)*v*q*h*.8+gr*q*q*h/130,i%3?c:"#fff",t<L*.5&&i%2?2:1);}};
  const st=o.max?1.18:1;
  if(k==="kick"){const A0=-2.75,A1=1.05,hd=A0+(A1-A0)*sxE(t/130),tl=A0+(A1-A0)*sxE((t-90)/330),R=h*.62*st;if(t<420)cells(-R*.7,-R*1.02,R*1.25,R*.8,(X,Y,i,j)=>{const dx=(X-h*.08),dy=(Y+h*.02)/.82,r=Math.hypot(dx,dy);if(r>R||r<R*.45)return 0;let a=Math.atan2(dy,dx);if(a>2.4)a-=6.283;if(a<tl||a>hd)return 0;const u=(a-tl)/Math.max(.01,hd-tl),w=R*.42*Math.pow(Math.sin(Math.PI*Math.min(1,u*.92)),.8);if(r<R-w)return 0;const d=(R-r)/w;if(u<.34&&!dz(i,j,u/.34))return 0;return d<.24?"#fff":d<.55?lt:d<.82?col:dk;});
    bits(h*.55,-h*.08,16,2.1,col);if(t<360){const q=sxE(t/360);for(let i=0;i<8;i++)P(-h*.1-q*h*(.1+i*.045),h*.42-sxR(i)*h*.09*(1-q),i%2?"#e8d6c0":"#b59a86",q<.5?2:1);}}
  else if(k==="punch"){const X0=h*.5,Y0=-h*.05;ring(X0,Y0,h*(.07+.42*sxE(t/300))*st,h*(.1+.52*sxE(t/300))*st,t<120?3:t<220?2:1,col,1-Math.max(0,t-120)/230);
    if(t<230){const q=1-t/230,L=h*.36*st*(.5+.5*q);for(let i=0;i<10;i++){const an=i*.628+.15,l=i%2?L*.55:L;for(let d=0;d<l;d+=g*.9)P(X0+Math.cos(an)*d,Y0+Math.sin(an)*d,d<l*.45?"#fff":d<l*.75?lt:col,d<l*.4?2:1);}}
    if(t<300)for(let i=0;i<9;i++){const s=sxE(t/260),l=h*(.12+sxR(i)*.3)*(1-t/300),X=X0+h*(.1+s*(.5+sxR(i+9)*.5));for(let d=0;d<l;d+=g)P(X+d,Y0+(i-4)*h*.055,i%3?lt:"#fff");}bits(X0,Y0,16,2.4,col);}
  else if(k==="elbow"){const W=h*.055*st;slash(h*.02,-h*.62,h*.78,h*.22,W,t,col);slash(h*.82,-h*.5,h*.1,h*.2,W*.8,t-85,col);if(t>60)bits(h*.42,-h*.14,20,2.3,lt,420);}
  else if(k==="knee"){const q=sxE(t/150),f=Math.max(0,t-140)/300;if(f<1)for(let i=-6;i<=6;i++){const X=h*.3+i*g*1.9,H=h*(1.02-Math.abs(i)*.085+(sxR(i+Math.floor(t/45)*3)-.5)*.16)*q*st;for(let y=0,j=0;y<H;y+=g,j++){if(!dz(i+6,j,(1-f)*1.1-(y/H)*.35))continue;P(X,h*.44-y,Math.abs(i)<2?"#fff":Math.abs(i)<4?lt:y/H>.7?dk:col,2,1);}}
    if(t<420)for(let i=0;i<11;i++){const u=t/1000,v=.7+sxR(i)*.9,X=h*.3+(sxR(i+5)-.5)*h*1.5*u*2.2,Y=h*.42-v*u*h*1.6+u*u*h*3.4;if(Y<h*.46)P(X,Y,i%2?"#b59a86":"#7d6458",i%3?1:2);}
    if(t<260)for(let i=-9;i<=9;i++)if(Math.abs(i)/9<sxE(t/110))P(h*.3+i*h*.05,h*.45+(i%2?0:g),"#fff",2,1);}
  else if(k==="def"){const S=h*.17,fd=1-Math.max(0,t-380)/230;[[0,0],[0,-1],[0,1],[1,-.5],[1,.5],[-.0,-2],[0,2],[1,-1.5],[1,1.5]].forEach((c,i)=>{const q=t-i*24;if(q<0||fd<=0)return;const X=h*.44+c[0]*S*1.55,Y=-h*.04+c[1]*S*1.78,s=S*(q<60?.6+.4*q/60:1);const hot=q<70;for(let a=0;a<6;a++){const p=a*1.0472,n=p+1.0472;for(let d=0;d<=1;d+=g/s*.8)if(dz(a+Math.round(d*9),i,fd))P(X+s*(Math.cos(p)*(1-d)+Math.cos(n)*d),Y+s*(Math.sin(p)*(1-d)+Math.sin(n)*d),hot?"#fff":lt);}
      if(hot||(t%200<100&&fd>.6))for(let yy=-s*.55;yy<s*.55;yy+=g*2)for(let xx=-s*.5;xx<s*.5;xx+=g*2)P(X+xx,Y+yy,hot?"#fff":col);});if(t<340)ring(h*.62,-h*.04,h*.5*sxE(t/300),h*.5*sxE(t/300),1,col,1-t/340);bits(h*.66,-h*.04,14,1.9,lt);}
  else if(k==="rec"){for(let j=0;j<2;j++){const q=(t-j*170)/420;if(q>0&&q<1)ring(0,h*.42,h*.62*sxE(q),h*.13*sxE(q),2,col,1-q);}
    for(let i=0;i<13;i++){const q=(t-i*34)/520;if(q<0||q>1)continue;const an=i*2.2+q*2.4,X=Math.cos(an)*h*(.46-.12*q),Y=h*.4-q*h*1.02,c=i%3?col:"#fff";if(i%2){P(X,Y,c);P(X-g,Y,c);P(X+g,Y,c);P(X,Y-g,c);P(X,Y+g,c);}else P(X,Y,c,2);}
    if(t<560)for(let i=-3;i<=3;i++){const H=h*(.95-Math.abs(i)*.1)*sxE(t/240);for(let y=0,j=0;y<H;y+=g*1,j++)if(dz(i+3,j+Math.floor(t/50),.34*(1-t/560)*(1-y/H)+.05))P(i*h*.12,h*.42-y,lt);}}
  else if(k==="pas"){for(let i=0;i<9;i++){const q=(t-i*48)/430;if(q<0||q>1)continue;const X=(i%3-1)*h*.36,Y=h*.36-q*h*.98-(i%3===1?h*.08:0);for(let a=0;a<4;a++){const c=q<.2?"#fff":a?col:lt;if(dz(a,i,1.2-q*.9)){P(X-a*g,Y+a*g,c,1,2);P(X+a*g,Y+a*g,c,1,2);}}}ring(0,h*.42,h*.56*sxE(t/360),h*.12*sxE(t/360),2,col,1-t/420);bits(0,-h*.1,12,1.5,"#ffe07a",60);}
  else if(k==="pow"){const fd=t<560?1:1-(t-560)/300,T=Math.floor(t/42);for(let i=-11;i<=11;i++){const e=1-Math.pow(Math.abs(i)/12,2),n=.62+.3*Math.sin(i*1.7+t/70)+.25*Math.sin(i*3.1-t/47),H=h*1.12*e*n*sxE(t/160)*fd;for(let y=0,j=0;y<H;y+=g,j++){const u=y/H;if(u>.55&&!dz(i+T,j,(1-u)*2))continue;P(i*h*.052,h*.46-y,u<.22?"#fff6c8":u<.5?"#ffe07a":u<.78?col:dk,2,1);}}
    for(let i=0;i<4;i++)if(sxR(T+i*9)>.35)sxBolt(P,h*(sxR(T+i)-.5)*.9,-h*.62,h*(sxR(T+i+4)-.5)*1.3,h*.3,T+i,g,"#fff",lt);}
  /* what the move is named after */
  const th=o.th;if(!th)return;
  if(th==="T"&&t<380){const T=Math.floor(t/48);for(let i=0;i<3;i++)if(t<120||sxR(T*3+i)>.42)sxBolt(P,h*(.1+i*.34),-h*.95,h*(.36+(sxR(T+i)-.5)*.3),h*.4,T*5+i,g,"#fffbe0","#ffd94a");}
  else if(th==="F"){for(let i=0;i<16;i++){const q=(t-i*12)/760;if(q<0||q>1)continue;const an=i*.95+q*3.4,R=h*(.16+.62*sxE(q)),X=h*.24+Math.cos(an)*R,Y=-h*.06+Math.sin(an)*R*.62+q*q*h*.3,w=Math.floor(t/90+i)%2;if(i%4===0){P(X-g,Y,"#fff");P(X+g,Y,"#fff");P(X,Y-g,"#fff");P(X,Y+g,"#ffe3ef");P(X,Y,"#ffd34a");}else{P(X,Y,"#fff",2,w?2:1);P(X+(w?g:0),Y+(w?2*g:g),"#ffb3cf",w?1:2,1);}}}
  else if(th==="C"&&t>40){for(let i=0;i<3;i++)slash(h*(.12+i*.2),-h*.66,h*(.42+i*.2),h*.3,h*.034,t-40-i*22,"#ff8a2a");}
  else if(th==="N"&&t<640){const hd=sxE(t/340)*1.45,tl=sxE((t-190)/440)*1.45,Yo=u=>h*.17*Math.sin(u*7.5+t/150)-h*.02;for(let u=tl;u<hd;u+=.016){const X=h*(-.5+u),i=Math.round(u/.016),w=Math.max(1,Math.round(Math.min(5,(u-tl)*22)));for(let j=0;j<w;j++)P(X,Yo(u)+(j-w/2)*g,j===0?"#ffe07a":j===w-1?"#c9ffe6":(i+j)%3?"#2fae8f":"#1b7a66");if(i%6===0)P(X,Yo(u)-(w/2+1)*g,"#ffe07a");}
    if(hd-tl>.12){const X=h*(-.5+hd),Y=Yo(hd);P(X-g,Y-3*g,"#2fae8f",4,5);P(X+3*g,Y-g,"#2fae8f",2,3);P(X+g,Y-2*g,"#ffe07a",1,1);P(X+3*g,Y+g,"#ff5a6e",3,1);P(X-g,Y-5*g,"#ffe07a",1,2);P(X+g,Y-4*g,"#ffe07a",1,1);}}
  else if(th==="W"){for(let a=0;a<3;a++)for(let i=0;i<22;i++){const q=(t-a*70)/560;if(q<0||q>1)continue;const an=q*8+a*2.1-i*.09,R=h*(.2+q*.52);if(dz(i,a,(1-q)*1.4-i/26))P(h*.12+Math.cos(an)*R,h*.16-a*h*.22+Math.sin(an)*R*.26-q*h*.12,i<6?"#fff":"#bfe9ff",i<12?2:1,i<5?2:1);}}
  else if(th==="R"){for(let i=0;i<10;i++){const u=(t-i*14)/1000;if(u<0)continue;const X=h*(-.35+i*.14),Y=h*.44-u*h*(1.9+sxR(i))+u*u*h*5.2,s=2+(i%3);if(Y>h*.46)continue;P(X,Y,"#8d7b9c",s);P(X,Y,"#d9cfe6",s,1);P(X,Y+(s-1)*g,"#574866",s,1);}if(t<220)for(let i=-10;i<=10;i++)if(Math.abs(i)/10<sxE(t/120))P(i*h*.075,h*.45,"#d9cfe6",2,1);}
  else if(th==="S"){for(let i=0;i<11;i++){const q=(t-i*30)/620;if(q<0||q>1)continue;const X=h*(-.45+sxR(i+2)*1.45),Y=h*(-.62+sxR(i+8)*.8)+q*h*.16,b=Math.sin(q*3.14)>.55;P(X,Y,"#fff");if(b||q<.8){P(X-g,Y,"#ffe07a");P(X+g,Y,"#ffe07a");P(X,Y-g,"#ffe07a");P(X,Y+g,"#ffe07a");}if(b){P(X-2*g,Y,"#f2c14e");P(X+2*g,Y,"#f2c14e");P(X,Y-2*g,"#f2c14e");P(X,Y+2*g,"#f2c14e");}}}}
function sxBolt(P,x0,y0,x1,y1,sd,g,c,c2){const n=7;let X=x0,Y=y0;for(let i=1;i<=n;i++){const u=i/n,nx=x0+(x1-x0)*u+(i<n?(sxR(sd*13+i)-.5)*g*13:0),ny=y0+(y1-y0)*u,L=Math.hypot(nx-X,ny-Y);for(let d=0;d<L;d+=g*.8){const v=d/L,a=X+(nx-X)*v,b=Y+(ny-Y)*v;P(a+g,b,c2);P(a-g,b,c2);P(a,b,c);}X=nx;Y=ny;}}
const SX_SH={};function sxShade(c,k){const id=c+k;if(SX_SH[id])return SX_SH[id];const n=parseInt(c.slice(1,7),16),f=v=>Math.max(0,Math.min(255,Math.round(k>1?v+(255-v)*(k-1)*1.4:v*k)));return SX_SH[id]="#"+[n>>16&255,n>>8&255,n&255].map(v=>f(v).toString(16).padStart(2,"0")).join("");}
/* turning gold rays behind a move that has reached its last step */
function sxRays(x,cx,cy,R,t,g,a){x.save();x.globalAlpha=a;for(let i=0;i<14;i++){const an=i*.4488+t/900;x.fillStyle=i%2?"#ffd34a":"#fff0b0";x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(an)*R,cy+Math.sin(an)*R);x.lineTo(cx+Math.cos(an+.17)*R,cy+Math.sin(an+.17)*R);x.fill();}x.restore();}
