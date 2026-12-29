/* v1.91.578 (Man, 29 Dec: "in the dust season most fighters train in the glass hall, you can see their shadows moving inside; whoever stays outside wears a mask").
   dsOn = the dust weeks; dsIn = who is inside (needs the filtered indoor hall and the yard behind the camp); dsMask puts a mask on a sprite that was just drawn.
   No mask art per sheet: the face is found once per sheet (24 frames) from its own pixels, so every outfit and every trainer gets one. */
const dsOn=G=>typeof dustSeason==="function"&&dustSeason(G);
const DS_F=new Map();let dsAt=0;
/* glasses, hoods and bare arms hide the face from the search: these are measured by hand [from the middle of the crown, below the crown, width, height] */
const DS_O={staff_chaloem:[11,21,28,26],staff_schit:[11,21,28,26],staff_danny:[5,19,27,26],staff_oi:[8,20,27,26],staff_som:[11.7,21,27,26],staff_yai:[10.4,14,28,27],staff_james:[9.2,24,27,26],staff_skai:[9.2,24,27,26],rin_xmas:[18.3,40,27,27],baiyok_xfun:[18.7,32,26,27],kati_loykrathong:[23.9,28,25,26]};
/* the faces of a 4x6 sheet, in cells of 128: [x,y,w,h] per frame. One sheet at a time, never two in the same tick. */
function dsFaces(sh){const key=sh.src||sh;if(DS_F.has(key))return DS_F.get(key);const W=sh.naturalWidth||sh.width,H=sh.naturalHeight||sh.height;if(sh.complete===false||!W)return null;if(Math.abs(W/H-2/3)>.02){DS_F.set(key,0);return 0;}
  const now=performance.now();if(now-dsAt<60)return null;dsAt=now;let out=0;
  try{const c=document.createElement("canvas");c.width=512;c.height=768;const x=c.getContext("2d",{willReadFrequently:true});x.drawImage(sh,0,0,512,768);const p=x.getImageData(0,0,512,768).data,HH=74;
    const like=i=>{const r=p[i],g=p[i+1],b=p[i+2];return p[i+3]>200&&r>135&&g*100>r*56&&g*100<r*94&&b*100>g*60&&b*100<g*100&&r-b>26;};
    /* the skin tone: the commonest skin-like colour below the neck (hair rarely reaches there) */
    const bin={};for(let r=0;r<2;r++)for(let q=0;q<4;q++)for(let y=62;y<112;y++)for(let X=24;X<104;X++){const i=((r*128+y)*512+q*128+X)*4;if(like(i)){const k=(p[i]>>4)<<8|(p[i+1]>>4)<<4|p[i+2]>>4;bin[k]=(bin[k]||0)+1;}}
    const top=Object.entries(bin).sort((a,b)=>b[1]-a[1]).slice(0,1).map(e=>+e[0])[0],R=top==null?null:[(top>>8)*16+8,(top>>4&15)*16+8,(top&15)*16+8];
    const skin=i=>{if(!like(i))return false;if(!R)return true;const r=p[i]-R[0],g=p[i+1]-R[1],b=p[i+2]-R[2];return Math.abs(r)<46&&Math.abs(g)<46&&Math.abs(b)<46&&Math.abs(r-b)<40;};
    const seen=new Uint8Array(128*HH),st=new Int32Array(128*HH),F=[];
    for(let n=0;n<24;n++){const ox=n%4*128,oy=(n>>2)*128;seen.fill(0);let best=null,ty=HH,tx=0,tn=0;
      for(let y=0;y<HH&&ty===HH;y++)for(let X=20;X<108;X++)if(p[((oy+y)*512+ox+X)*4+3]>200){ty=y;break;}
      for(let y=ty;y<ty+16&&y<HH;y++)for(let X=16;X<112;X++)if(p[((oy+y)*512+ox+X)*4+3]>200){tx+=X;tn++;}
      for(let s=0;s<128*HH;s++){if(seen[s]||!skin(((oy+(s>>7))*512+ox+(s&127))*4))continue;let sp=0,a=0,x0=128,x1=0,y0=HH,y1=0;st[sp++]=s;seen[s]=1;
        while(sp){const v=st[--sp],vx=v&127,vy=v>>7;a++;if(vx<x0)x0=vx;if(vx>x1)x1=vx;if(vy<y0)y0=vy;if(vy>y1)y1=vy;
          for(const u of [vx>0?v-1:-1,vx<127?v+1:-1,vy>0?v-128:-1,vy<HH-1?v+128:-1])if(u>=0&&!seen[u]&&skin(((oy+(u>>7))*512+ox+(u&127))*4)){seen[u]=1;st[sp++]=u;}}
        if(!best||a>best[4])best=[x0,y0,x1-x0+1,y1-y0+1,a];}
      F.push({b:best&&best[4]>40?best:null,ty,tx:tn?tx/tn:64});}
    const med=a=>{a=a.slice().sort((x,y)=>x-y);return a[a.length>>1];},ok=F.filter(f=>f.b);
    const hand=DS_O[(/([a-z_]+)_sheet\./.exec(sh.src||"")||[])[1]];if(hand)out=F.map(f=>[f.tx+hand[0]-hand[2]/2,f.ty+hand[1],hand[2],hand[3]]);
    else if(ok.length>8){const w=med(ok.map(f=>f.b[2])),h=med(ok.map(f=>f.b[3])),dx=med(ok.map(f=>f.b[0]+f.b[2]/2-f.tx)),dy=med(ok.map(f=>f.b[1]-f.ty));
      out=F.map(f=>{const b=f.b;if(b&&Math.abs(b[2]-w)<=w*.28&&Math.abs(b[3]-h)<=h*.28)return [b[0]+b[2]/2-w/2,b[1],w,h];return [f.tx+dx-w/2,f.ty+dy,w,h];});}
  }catch(e){out=0;}
  DS_F.set(key,out);return out;}
/* a pale surgical mask over the lower half of the face, drawn in the sprite's own pixels */
function dsMask(ctx,sh,row,col,cx,footY,h,flip){if(!sh)return;const F=dsFaces(sh);if(!F)return;const f=F[row*4+col];if(!f)return;const k=h/128,[x0,y,w0,H]=f,w=Math.min(w0,28),x=x0+w0-w; /* an ear or a shoulder can widen the patch: the mask keeps to the front of the face */
  ctx.save();ctx.translate(cx,footY);if(flip)ctx.scale(-1,1);ctx.translate(-64*k,-CELL*.94*k);ctx.scale(k,k);dsPaint(ctx,x,y,w,H);ctx.restore();}
function dsPaint(ctx,x,y,w,H){const R=(a,b,c,d,col)=>{ctx.fillStyle=col;ctx.fillRect(x+a*w,y+b*H,c*w,d*H);};
  R(-.1,.55,.3,.07,"#7f93ad");R(.1,.5,.92,.4,"#51637d");R(.2,.86,.74,.14,"#51637d");R(.16,.54,.82,.34,"#e9f6fd");R(.26,.84,.62,.11,"#b7d7ea");R(.16,.7,.82,.05,"#b7d7ea");}
/* the round chibi heads (students, the manager) look straight at us */
const dsChibi=(ctx,x,y,S,sc)=>{const R=(a,b,c,d,col)=>{ctx.fillStyle=col;ctx.fillRect(Math.round((x+a*sc)*S),Math.round((y+b*sc)*S),Math.round(c*sc*S),Math.round(d*sc*S));};R(5,10.6,14,.8,"#7f93ad");R(7,10.4,10,4,"#51637d");R(7.7,11,8.6,2.8,"#e9f6fd");R(7.7,12.6,8.6,.7,"#b7d7ea");};
/* who trains inside this week: about two in three, somebody always stays out */
function dsIn(G,PALL,L){if(!L.two||L.lineup||!dsOn(G)||!((G.fac&&G.fac.airgym)>0)||PALL.length<2)return null;const wk=typeof gameWeek==="function"?gameWeek(G):G.week,held=typeof HD!=="undefined"&&HD.id;
  const S=PALL.filter(p=>p.f.id!==held).sort((a,b)=>hashStr(a.f.id+wk)-hashStr(b.f.id+wk)).slice(0,PALL.length-Math.max(1,Math.round(PALL.length*.34)));return S.length?S:null;}
/* their shadows behind the glass. Sprite pixels: [left, right, top, floor, bars down, bar across] for the plain and the Christmas hall */
const DS_G={90:[19,121,44,82.5,[34.2,50,68.4,87,103.2],[42,44],80.5],81:[10.5,100,40.5,75.5,[22.2,38,54,70,84],[39,40.6],73.5]};let dsC=null;
function dsGlass(ctx,G,t,S,IN,x0,top,sc,im,night){const g=DS_G[im.naturalHeight];if(!g||!IN)return;const u=sc/2.5*S,[gl,gr,gt,gb,bars,bar,ft]=g,W=Math.ceil((gr-gl)*u),H=Math.ceil((gb-gt)*u);if(!dsC)dsC=document.createElement("canvas");if(dsC.width!==W||dsC.height!==H){dsC.width=W;dsC.height=H;}
  const c=dsC.getContext("2d");c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation="source-over";c.clearRect(0,0,W,H);c.imageSmoothingEnabled=true;const mid=(gl+gr)/2,pc=mid-(IN.length===3?10:0),h=38*u,who=(p,x,y,row,fr,fl)=>drawFrame(c,sheetFor(p.f),ROW[row],fr,(x-gl)*u,(y-gt)*u,h,fl);
  IN.forEach((p,i)=>{const k=hashStr(p.f.id)%997,q=t+k*7,hurt=!!p.f.injury,beat=Math.floor(q/2400),fr=Math.floor(q/150)%4;
    if(hurt){who(p,mid+(i%2?26:-26),ft,"idle",Math.floor(q/260)%4,i%2===1);return;}
    if(i<2){const s=i?-1:1,a=["guard","punch","knee","punch"][(Math.floor(t/1800)+i*2)%4];who(p,pc-s*12+Math.sin(t/520+i)*1.8,ft,a,fr,s<0);} /* two spar in front of the ring */
    else if(i<4){const s=i===2?1:-1;who(p,mid+s*30,ft+.5,["punch","punch","knee","guard"][beat%4],fr,s<0);} /* one at each bag */
    else{const w=wander(300+i,q,[gl+18,ft-1,gr-18,ft],4600);who(p,w.x,ft-1.5,w.moving?"walk":"guard",fr,w.flip);}});
  c.globalCompositeOperation="source-atop";c.fillStyle=night?"rgba(46,26,40,.72)":"rgba(40,28,48,.62)";c.fillRect(0,0,W,H);
  const X=q=>(x0+q*sc/2.5)*S,Y=q=>(top+q*sc/2.5)*S;{const g2=ctx.createLinearGradient(0,Y(gt),0,Y(gb));g2.addColorStop(0,"rgba(255,236,180,.62)");g2.addColorStop(1,"rgba(255,214,140,.34)");ctx.fillStyle=g2;ctx.fillRect(X(gl),Y(gt),(gr-gl)*u,(gb-gt)*u);} /* the lamps are on inside, so the shadows stand out */ctx.drawImage(dsC,Math.round(X(gl)),Math.round(Y(gt)));
  ctx.save();ctx.beginPath();ctx.rect(X(gl),Y(gt),(gr-gl)*u,(gb-gt)*u);ctx.clip();const iw=im.naturalWidth;for(const b of [gl-1.5,...bars,gr-1.5])ctx.drawImage(im,b,gt,3,gb-gt,X(b),Y(gt),3*u,(gb-gt)*u); /* the frames stand in front of them */
  const sh=(t/5200)%1;if(sh<.35){const a=X(gl)+(gr-gl)*u*(sh/.35*1.3-.15);ctx.fillStyle="rgba(255,255,255,.16)";for(let j=0;j<H;j+=2){ctx.fillRect(Math.round(a-j*.5),Math.round(Y(gt)+j),5*u/1.2,2);ctx.fillRect(Math.round(a-j*.5+8*u),Math.round(Y(gt)+j),2*u,2);}}ctx.restore();}
/* the hills go pale behind the camp (the PM2.5 year has its own, heavier sky) */
function dsHaze(ctx,S,G,mood){if(!dsOn(G)||typeof ytIn==="function"&&ytIn(G,"pm25"))return;const n=mood==="night",g=ctx.createLinearGradient(0,30*S,0,116*S),c=n?"70,62,86":mood==="sunset"?"226,170,130":"226,208,178";g.addColorStop(0,`rgba(${c},0)`);g.addColorStop(.55,`rgba(${c},${n?.25:.42})`);g.addColorStop(1,`rgba(${c},${n?.4:.66})`);ctx.fillStyle=g;ctx.fillRect(0,30*S,320*S,86*S);}
const DS_SAY=["Cough, cough","So much dust","Wear a mask!"];
