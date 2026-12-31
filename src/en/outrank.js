/* ================= v1.91.620 (Man, 31 Dec 2026, 01:39): "should outfits have a rarity — rare, epic, legend, event, limited, a small tag on each? Later a wild one could change the win or the ring behind her" → "go ahead" =================
   Two marks on an outfit. How much it is worth looking at: Rare = her own suit in new colours, Epic = a suit drawn for her, Legend = one that also changes the ring when she walks in and when she wins.
   And where it is from: a festival (it comes round every year) or Limited (one time only). No outfit gives any power, and a Legend's ring is only ever painted behind the fighters: at the walk-in and after the win, never while they fight or rest.
   A new Legend needs its line in OUT_LV and its picture in LEG. */
const OUT_LV={sk:"r",kt:"r",ny:"r",drum:"r",live:"r",tiger:"r",heart:"r",champ:"r",pal:"r",gang:"r",star:"r",ladder:"r",tw_out:"r",pv_out:"r",fw:"r",cr:"r",loy:"e",xmas:"e",xfun:"e",dino:"e",cny:"e",val:"e",ladgold:"r"}; /* Man, 31 Dec 08:40: the golden ladder suit "looks only dyed" — Rare it is. A Legend is drawn by Man and won by something really hard; set "l" here once its sheet exists and its ring below wakes up */
const OUT_OR={sk:"f",kt:"f",ny:"f",loy:"f",xmas:"f",xfun:"f",dino:"f",cny:"f",val:"f",fw:"f",cr:"x"};
const OR_NM={r:"RARE",e:"EPIC",l:"LEGEND"};
const OR_IC={f:pxIcon(["..kk..",".kyyk.","krrrrk","krYYrk","krrrrk",".kyyk.","..ry.."],{k:"#2a1020",y:"#ffd34a",r:"#ff5148",Y:"#fff0a0"}),x:pxIcon(["...k...","..kyk..","kkyyykk","kyyYyyk",".kyyyk.","kyykyyk","kkk.kkk"],{k:"#2a1020",y:"#ffd34a",Y:"#ffffff"})};
const orTag=k=>OUT_LV[k]?`<i class="ork ${OUT_LV[k]}" aria-hidden="true">${OUT_OR[k]?OR_IC[OUT_OR[k]]:""}${OR_NM[OUT_LV[k]]}</i>`:"";
const orLine=k=>!OUT_LV[k]?"":`<span class="orn">${orTag(k)}${OUT_LV[k]==="l"?`<small>Changes the ring at your walk-in and win</small>`:OUT_OR[k]==="f"?`<small>Festival · back every year</small>`:OUT_OR[k]==="x"?`<small>Limited · one time only</small>`:""}</span>`;
const orMark=(h,cur)=>h.replace(/(<canvas width="96"[^>]*data-outfit="(\w+)"[^>]*><\/canvas>)/g,(m,c,k)=>c+orTag(k)).replace(/(<div class="olname"><b>[^<]*<\/b>)<small>[^<]*<\/small>/,(m,b)=>orLine(cur)?b+orLine(cur):m);
{const _l=lookTabHTML;lookTabHTML=function(f){return orMark(_l.apply(this,arguments),f.outfit||"base");};}
{const _x=xlLookTabHTML;xlLookTabHTML=function(f){return orMark(_x.apply(this,arguments),xlOutOf(f.id));};}

/* ---------- the first Legend: ชุดราชันบันไดทอง, for climbing all fifty floors ---------- */
if(OUTFITS.ladgold&&OUT_LV.ladgold==="l")OUTFITS.ladgold.fx="f_lad";
Object.assign(FF_IC,{crown:["y....y....y","yy..yYy..yy","yYy.yYy.yYy","yYYyYwYyYYy","yYYYYYYYYYy","yrYYsYYrYYy","ooooooooooo"],gem:[".Y.","Yyy","yyo",".o."]});
FEST.lad={am:["glint","gem","lamp"],mv:"rise",hit:["coin","gem","glint"],c1:"#ffc83a",c2:"#fff0a0"};
FXN.fflad=(D,t)=>{[67,74,79,86].forEach((n,i)=>SV.bell(D,t+i*.06,n,.1));SV.ching(D,t+.1,.12);SV.n(D,t,"lowpass",420,.9,.24,.22);};
FXN.legin=(D,t)=>{[55,62,67,71,74,79].forEach((n,i)=>SV.mal(D,t+i*.09,n,.1));SV.bell(D,t+.62,86,.09);SV.ching(D,t+.7,.1);};
/* her critical: a crown comes down on the blow, and light runs out from it */
{const _d=ffDraw;ffDraw=function(x,f,t,W,H){if(f.th!=="lad"||f.k!=="crit")return _d.apply(this,arguments);const e=t-f.t0,T=FEST.lad;if(e<0)return;const h=H*.5,{X,Y,D}=f,E=sxE;
 if(e<460)ffRays(x,X,Y,16,h*.66,e/460,"#fff",T.c1,12);if(e>120&&e<560)ffRing(x,X,H*.8,h*.66*E((e-120)/420),h*.12*E((e-120)/420),T.c1,8);
 if(e<760){const q=e<130?1-E(e/130):0,b=e>130?Math.abs(Math.sin((e-130)/70))*Math.max(0,1-(e-130)/260)*14:0;if(!(e>620&&Math.floor(e/40)%2))ffPic(x,"crown",X,Y-h*.5-q*h*.5-b,8);}
 ffFly(x,T,X,Y,20,e-60,860,h*2.1,h*3.2,D*.4,f.S,4,f.sd,8);};}
/* the ring of a Legend: k = how much of it is there 0..1, e = ms since it began, win = she has won */
const LEG={lad(x,s,t,W,H,k,e,win){const cx=W/2,N=12,foot=Math.round(H*.735/4)*4,G4=v=>Math.round(v/4)*4,G8=v=>Math.round(v/8)*8;
 /* the hall goes dark, the floor least of all */
 {const g=x.createLinearGradient(0,0,0,H),a=k*(win?.78:.7);g.addColorStop(0,`rgba(12,6,34,${a})`);g.addColorStop(.62,`rgba(16,8,40,${a*.86})`);g.addColorStop(1,`rgba(16,8,40,${a*.4})`);x.fillStyle=g;x.fillRect(-24,-24,W+48,H+48);}
 const st=[];{let y=foot;for(let i=0;i<N;i++){const h=G4(22-i*1.05),w=G8(W*(.56-.029*i));y-=h;st.push([y,h,w]);}}const top=st[N-1][0],on=i=>Math.min(1,Math.max(0,(e-i*55)/170)),sun=Math.min(1,Math.max(0,(e-N*55)/420)),sy=top-46;
 x.globalCompositeOperation="lighter";
 /* the sun at the top of the stairs, its rays turning slowly */
 if(sun>0){for(let r=7;r>0;r--){const q=(win?190:160)*sun*r/7;x.fillStyle=`rgba(255,${176+r*8},${54+r*10},${(k*.052).toFixed(3)})`;for(let y=-q;y<q;y+=8){const w=Math.sqrt(q*q-y*y);x.fillRect(G8(cx-w),G8(sy+y),G8(w*2),8);}}
  for(let i=0;i<16;i++){const a=i*.3927+t/5600;for(let j=0;j<13;j++){const u=58+j*24,al=k*sun*(.5-j*.036)*(i%2?.55:1);if(al<=0)continue;x.fillStyle=`rgba(255,220,120,${al.toFixed(3)})`;const z=j<3?12:j<8?8:4;x.fillRect(G4(cx+Math.cos(a)*u),G4(sy+Math.sin(a)*u),z,z);}}}
 /* light falls from the two corners of the hall */
 for(const d of [-1,1]){const sx=cx+d*W*.42+Math.sin(t/1500+d)*16;for(let i=0;i<22;i++){const u=i/22,X=sx+(cx+d*40-sx)*u,w=20+u*150;x.fillStyle=`rgba(255,210,110,${(k*(.12-.004*i)).toFixed(3)})`;x.fillRect(G8(X-w/2),Math.round(u*foot),G8(w),Math.ceil(foot/22));}}
 x.globalCompositeOperation="source-over";
 /* the stairs, one after the other: a lit edge, a tread, a dark face; a glint runs up them again and again */
 const run=Math.floor(t/75)%(N+16);for(let i=0;i<N;i++){const q=on(i);if(q<=0)continue;const [y0,h,w]=st[i],y=G4(y0+(1-sxE(q))*36),L=G4(cx-w/2);x.globalAlpha=k*q;x.fillStyle="#7a4710";x.fillRect(L,y,w,h);x.fillStyle="#a96a18";x.fillRect(L,y,w,h-8);x.fillStyle=run===i?"#ffffff":"#ffe48a";x.fillRect(L,y,w,4);x.fillStyle="#dfa02a";x.fillRect(L,y+4,w,4);
  /* a red carpet up the middle, posts at the sides */
  const c=G8(w*.34);x.fillStyle="#7c0f1c";x.fillRect(G4(cx-c/2),y,c,h);x.fillStyle="#c8202c";x.fillRect(G4(cx-c/2),y,c,h-8);x.fillStyle=run===i?"#ffd0c0":"#ff6a5a";x.fillRect(G4(cx-c/2),y,c,4);x.fillStyle="#ffd34a";x.fillRect(G4(cx-c/2)-4,y,4,h);x.fillRect(G4(cx+c/2),y,4,h);
  if(!(i%3))for(const X of [L-4,L+w-8]){x.fillStyle="#6a3c0c";x.fillRect(X,y-20,12,20);x.fillStyle="#ffd34a";x.fillRect(X,y-20,8,20);x.fillStyle=Math.floor(t/160+i)%3?"#fff0a0":"#ff9a3a";x.fillRect(X+(Math.floor(t/110+i)%2)*4-2,y-32,8,12);}}
 x.globalAlpha=k*sun;if(sun>0)ffPic(x,"crown",cx,sy+Math.sin(t/420)*5+(1-sun)*-60,win?12:8);x.globalAlpha=1;}};
const LEG_IN=4300; /* the round card covers the first second */
/* painted before anything else that stands behind the fighters */
{const _m=FS.mid;FS.mid=function(x,t){try{if(!ffCalm())legMood(x,t);}catch(e){console.warn("legend",e);}return _m&&_m.apply(this,arguments);};}
function legMood(x,t){const S=FS,W=S.cv.width,H=S.cv.height,L=[S.A,S.B].filter(s=>s&&s.f&&OUT_LV[s.f.outfit]==="l"&&LEG[ffOf(s.f)]);if(!L.length)return;const w=L.find(s=>s.win);
 for(const s of L){const th=ffOf(s.f);if(s.lg0==null){s.lg0=t;if(typeof UI!=="undefined"&&UI.fight)AU.sfx("legin");}
  if(w){if(s!==w)continue;if(s.lg1==null){s.lg1=t;AU.sfx("legin");}const e=t-s.lg1;x.save();LEG[th](x,s,t,W,H,Math.min(1,e/260),e,1);x.restore();continue;}
  const st=typeof UI!=="undefined"&&UI.fight&&UI.fight.stage;if(st&&st!=="playing")s.lg0=-1e9; /* a round skipped at once: nothing may change in the ring at the break */
  const e=t-s.lg0;if(e<LEG_IN&&!S.A.ko&&!S.B.ko){x.save();LEG[th](x,s,t,W,H,Math.min(1,e/260)*Math.min(1,(LEG_IN-e)/600),e,0);x.restore();}}}
