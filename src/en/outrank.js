/* ================= v1.91.620 (Man, 31 Dec 2026, 01:39): "should outfits have a rarity — rare, epic, legend, event, limited, a small tag on each? Later a wild one could change the win or the ring behind her" → "go ahead" =================
   Two marks on an outfit. How much it is worth looking at (Man, 08:43–09:17): Rare = her own suit in new colours, won while playing · Epic = new colours and an effect of its own, won by an activity · Unique = a suit drawn for her · Legend = drawn by Man, won by something really hard, and it changes the ring when she walks in and when she wins.
   And where it is from: a festival (it comes round every year) or Limited (one time only). No outfit gives any power, and a Legend's ring is only ever painted behind the fighters: at the walk-in and after the win, never while they fight or rest.
   A new Legend needs its line in OUT_LV and its picture in LEG. */
const OUT_LV={sk:"r",kt:"r",ny:"r",drum:"r",live:"r",tiger:"r",heart:"r",champ:"r",pal:"e",gang:"e",star:"e",ladder:"e",ladgold:"e",tw_out:"e",pv_out:"e",fw:"e",cr:"e",loy:"u",xmas:"u",xfun:"u",dino:"u",cny:"u",val:"u"}; /* ladgold: "l" once its own sheet exists; its ring below wakes up by itself */
const OUT_OR={sk:"f",kt:"f",ny:"f",loy:"f",xmas:"f",xfun:"f",dino:"f",cny:"f",val:"f",fw:"f",cr:"x"};
const OR_NM={r:"RARE",e:"EPIC",u:"UNIQUE",l:"LEGEND"};
const OR_IC={f:pxIcon(["..kk..",".kyyk.","krrrrk","krYYrk","krrrrk",".kyyk.","..ry.."],{k:"#2a1020",y:"#ffd34a",r:"#ff5148",Y:"#fff0a0"}),x:pxIcon(["...k...","..kyk..","kkyyykk","kyyYyyk",".kyyyk.","kyykyyk","kkk.kkk"],{k:"#2a1020",y:"#ffd34a",Y:"#ffffff"})};
const orTag=k=>OUT_LV[k]?`<i class="ork ${OUT_LV[k]}" aria-hidden="true">${OUT_OR[k]?OR_IC[OUT_OR[k]]:""}${OR_NM[OUT_LV[k]]}</i>`:"";
const orLine=k=>!OUT_LV[k]?"":`<span class="orn">${orTag(k)}${OUT_LV[k]==="l"?`<small>Changes the ring at your walk-in and win</small>`:OUT_OR[k]==="f"?`<small>Festival · back every year</small>`:OUT_OR[k]==="x"?`<small>Limited · one time only</small>`:""}</span>`;
const orMark=(h,cur)=>h.replace(/(<canvas width="96"[^>]*data-outfit="(\w+)"[^>]*><\/canvas>)/g,(m,c,k)=>c+orTag(k)).replace(/(<div class="olname"><b>[^<]*<\/b>)<small>[^<]*<\/small>/,(m,b)=>orLine(cur)?b+orLine(cur):m);
{const _l=lookTabHTML;lookTabHTML=function(f){return orMark(_l.apply(this,arguments),f.outfit||"base");};}
{const _x=xlLookTabHTML;xlLookTabHTML=function(f){return orMark(_x.apply(this,arguments),xlOutOf(f.id));};}

/* ---------- no two outfits in the same colour (Man, 09:17: "fix the ones that look the same"): the Krathong, the ladder climber, the night star and the shadow fighter became three-tone kits — shade, colour, light. 09:44: the golden stairs and the New Year fireworks keep their old colours, the shadow fighter is simply black ---------- */
{const T=(k,o)=>OUTFITS[k]&&Object.assign(OUTFITS[k],o);
 T("kt",{name:"Golden Leaf Krathong Kit",tm:["#17421c","#4f9a2c","#ffe06a"],sw:"linear-gradient(135deg,#3f8a2a 55%,#ffe06a)"});
 T("ladder",{tm:["#5e0a08","#f4460c","#ffe04a"],sw:"linear-gradient(0deg,#ffe45a,#ff6a12 55%,#a01408)",fx:"f_fire"}); /* Man, 09:18: "the ladder climber could be on fire, hot" */
 T("tw_out",{tm:["#1c0a40","#5b24b4","#f2a8ff"],tstar:1,sw:"linear-gradient(135deg,#4a1c9c 60%,#f2a8ff)"});
 T("pv_out",{tm:["#060509","#1c1822","#6e6680"],sw:"linear-gradient(135deg,#0c0a10 55%,#6e6680)"});}
/* the ladder climber burns: a ring of low fire round her feet and sparks in front (Man, 31 Dec 11:47: nothing tall behind her back) */
Object.assign(FF_IC,{flame:["..r..",".rr..",".ror.","rooor","royor","oyYyo",".yYy."],spark:[".y.","yYo",".o."]});
FEST.fire={am:["spark"],mv:"rise",hit:["flame","spark","flame"],c1:"#ff7a1c",c2:"#ffe45a"};
FXN.fffire=(D,t)=>{SV.n(D,t,"bandpass",420,.7,.5,.42,1500,.03);SV.n(D,t+.05,"lowpass",260,.9,.5,.4);for(let i=0;i<6;i++)SV.n(D,t+.08+i*.05+(i%3)*.013,"highpass",2400+i*300,.8,.16,.03);};
{const _o=outfitFx;window.outfitFx=outfitFx=function(x,kind,h,cx,front){if(kind!=="f_fire")return _o.apply(this,arguments);if(x.canvas.dataset&&x.canvas.dataset.sil)return;
 const calm=ffCalm(),t=calm?700:performance.now(),p=Math.max(1,Math.round(h/60)),sd=Math.abs(Math.round(cx||0))%97,N=Math.ceil(h*.45/p),q=(X,Y,w,H,c)=>{x.fillStyle=c;x.fillRect(X,Y,w,H);};x.save();
 /* one column = one tongue: how high it stands follows two slow waves and a quick flicker */
 const tall=(i,k)=>{const u=Math.abs(i)/N,a=i/N*5.2,w=Math.max(0,Math.sin(a+t/210+sd))*.62+Math.max(0,Math.sin(a*1.7-t/150+sd*2+k))*.5,f=sxR(i*7+Math.floor(t/75)*13+k*31);return Math.max(0,(1-Math.pow(u,2.6))*(.3+.62*w)+(f-.5)*.16*(1-u));};
 const foot=i=>Math.round(h*.055*(front?1:-1)*Math.sqrt(Math.max(0,1-i*i/N/N))/p)*p; /* the fire stands on a round patch of floor */
 if(!front){x.globalAlpha=.36+.08*Math.sin(t/200);x.fillStyle="#ff6a1a";x.beginPath();x.ellipse(0,0,h*.42,h*.075,0,0,Math.PI*2);x.fill();x.globalAlpha=.92;
  for(let i=-N;i<=N;i++){const H=Math.round(tall(i,0)*h*.42/p)*p;if(H<p*2)continue;const X=i*p-(p>>1),Z=foot(i);q(X,Z-H,p,H,"#c81e10");q(X,Z-H*.78,p,H*.78,"#ff5a14");q(X,Z-H*.5,p,H*.5,"#ff9c24");q(X,Z-H*.26,p,H*.26,"#ffe45a");}}
 else{x.globalAlpha=.85;for(let i=-N;i<=N;i++){const H=Math.round(tall(i,5)*h*.17/p)*p;if(H<p)continue;const X=i*p-(p>>1),Z=foot(i)+p;q(X,Z-H,p,H,"#ff5a14");q(X,Z-H*.6,p,H*.6,"#ffb02a");}
  if(!calm)for(let i=0;i<8;i++){const per=1150+i*90,ph=((t+i*per/8+sd*31)%per)/per,X=Math.round((i%2?1:-1)*h*(.14+.2*sxR(i+sd))+Math.sin(ph*8+i)*h*.03),Y=Math.round(-h*(.06+.86*ph)),z=ph<.45?p*2:p;x.globalAlpha=1-ph*ph;q(X,Y,z,z,ph<.35?"#fff0a0":ph<.7?"#ffa02a":"#e8321a");}}
 x.restore();};}
/* her critical: a pillar of fire goes up where the blow lands */
{const _d=ffDraw;ffDraw=function(x,f,t,W,H){if(f.th!=="fire"||f.k!=="crit")return _d.apply(this,arguments);const e=t-f.t0,T=FEST.fire;if(e<0)return;const h=H*.5,foot=H*.8,E=sxE,{X}=f;
 if(e<680){const up=E(e/170),dn=e>330?Math.pow((e-330)/350,1.5):0,n=11;for(let i=-n;i<=n;i++){const u=Math.abs(i)/n,L=h*(1.02-.62*u*u)*up*(1-dn)*(.84+.3*sxR(i*5+Math.floor(t/55)*7));if(L<8)continue;const a=Math.round((X+i*8)/4)*4,B=(c,k0,k1)=>{x.fillStyle=c;const y0=Math.round((foot-L*k1)/8)*8;x.fillRect(a-4,y0,8,Math.round((foot-L*k0)/8)*8-y0);};const r=sxR(i*9+Math.floor(t/60)*3)*.14;x.globalAlpha=u>.5?.92:.34+.4*u;/* she stays in sight inside it */B("#c81e10",.7+r*.5,1);B("#ff5a14",.36+r,.72+r*.5);B("#ffa02a",.1+r*.6,.38+r);if(u<.85)B("#fff0a0",0,.1+r*.7);}x.globalAlpha=1;}
 for(let j=0;j<2;j++){const q=(e-j*110)/420;if(q>0&&q<1)ffRing(x,X,foot,h*.62*E(q),h*.11*E(q),j?T.c2:T.c1,q<.5?8:4);}
 ffFly(x,T,X,f.Y,16,e-40,820,h*1.9,h*2.6,f.D*.4,f.S,4,f.sd,8);};}

/* ---------- the first Legend: ชุดราชันบันไดทอง, for climbing all fifty floors ---------- */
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
const LEG_IN=3400; /* the round card covers the first second */
/* painted before anything else that stands behind the fighters */
{const _m=FS.mid;FS.mid=function(x,t){try{if(!ffCalm())legMood(x,t);}catch(e){console.warn("legend",e);}return _m&&_m.apply(this,arguments);};}
function legMood(x,t){const S=FS,W=S.cv.width,H=S.cv.height,L=[S.A,S.B].filter(s=>s&&s.f&&OUT_LV[s.f.outfit]==="l"&&LEG[ffOf(s.f)]);if(!L.length)return;const w=L.find(s=>s.win);
 for(const s of L){const th=ffOf(s.f);if(s.lg0==null)s.lg0=t;
  if(w){if(s!==w)continue;if(s.lg1==null){s.lg1=t;AU.sfx("legin");}const e=t-s.lg1;x.save();LEG[th](x,s,t,W,H,Math.min(1,e/260),e,1);x.restore();continue;}
  const st=typeof UI!=="undefined"&&UI.fight&&UI.fight.stage;if(st&&st!=="playing")s.lg0=-1e9; /* a round skipped at once: nothing may change in the ring at the break */
  const e=t-s.lg0;if(e<LEG_IN&&!S.A.ko&&!S.B.ko){x.save();LEG[th](x,s,t,W,H,Math.min(1,e/260)*Math.min(1,(LEG_IN-e)/600),e,0);x.restore();}}}
