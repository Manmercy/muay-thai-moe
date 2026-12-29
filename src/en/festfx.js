/* ================= v1.91.590 (Man, 29 Dec 2026): "the event outfits should have special effects that match their theme" =================
   One theme per festival outfit, picked from the sheet she is really wearing (sheet._fx = "f_<theme>"), so an outfit, a dye and an event bout all agree.
   Four moments: bits that drift around her wherever she stands (camp, outfit tab, ring) · every blow she lands · her critical · her win. Plus a light mood behind the fighters.
   Squares and small pixel pictures only, drawn on the quarter-size sheet like the other ring effects. Nothing is drawn over the ring between rounds, nothing at all with reduced motion.
   The next festival outfit needs one line in FEST and its sheets. */
Object.assign(OUTFITS,{
 dino:{name:"Dinosaur Suit",sheet:1,art:1,sw:"#7fae3a",hint:"A gift from the camp's Children's Day",need:(G,f)=>festOwn(G,"kid",f)},
 cny:{name:"Lunar New Year Outfit",sheet:1,art:1,sw:"#c8202c",hint:"A gift from the Lunar New Year event",need:(G,f)=>festOwn(G,"cny",f)},
 val:{name:"Valentine Outfit",sheet:1,art:1,sw:"#ff8fb4",hint:"A gift from the Valentine event",need:(G,f)=>festOwn(G,"val",f)}});
/* given one girl at a time: G.ev.<event>.dress[id] */
function festOwn(G,ev,f){const d=G&&G.ev&&G.ev[ev]&&G.ev[ev].dress;return !!d&&(f?!!d[f.id]:Object.keys(d).length>0);}
OUTFITS.sk.fx="f_sk";OUTFITS.kt.fx="f_loy";OUTFITS.ny.fx="f_ny";
LOOK_GROUPS[1][1].push("dino","cny","val");LOOK_FEST.push("dino","cny","val");
/* small pictures, one letter = one square */
const FF_PAL={k:"#1b1020",w:"#ffffff",W:"#ffffff",g:"#5fae3c",G:"#a6dd62",b:"#7a5230",y:"#ffc83a",Y:"#fff0a0",o:"#d8861c",r:"#e0283c",R:"#ff6a6a",p:"#ff8fb4",P:"#ffd3e0",s:"#4fb4ff",S:"#bfe8ff",m:"#f07cc0",M:"#ffc4e6",i:"#fff1cf"};
const FF_IC={
 leaf:["....gg.","..ggGg.",".gGggg.","gGggg..","ggg....","b......"],
 foot:["...W...","W..c..W","c..c..c","cc.c.cc",".ccccc.",".ccccc.","..ccc.."],
 coin:[".yyyy.","yYYyyo","yYkkyo","yYkkyo","yyyyoo",".oooo."],coin2:["yy","Yo","Yo","Yo","yo","oo"],
 paper:["rr","rR","rr"],paper2:["yy","yo"],ingot:["y.......y","yy.yYy.yy","yyyYyyyyy",".ooooooo."],
 heart:[".rr.rr.","rWRrrrr","rRrrrrr",".rrrrr.","..rrr..","...r..."],heart2:[".p.p.","pWppp","ppppp",".ppp.","..p.."],
 petal:[".pp..","pPPp.",".pPPp","..pp."],
 drop:[".s.",".s.","sSs","sSs",".s."],drop2:["S.","sS"],
 flake:["..w..","w.w.w",".wWw.","w.w.w","..w.."],glint:[".w.","wWw",".w."],
 ball:["..y..",".rrr.","rWRrr","rrrrr",".rrr."],ball2:["..y..",".ggg.","gWGgg","ggggg",".ggg."],
 lotus:["..m..",".mMm.","mMMMm","mMMMm",".mmm."],lamp:[".y.","yYy",".y."],
 lantern:["....ooo....","..ooooooo..",".rrRrrrRrr.","rrRrrrrrRrr","rrRryyyrRrr","rrRryyyrRrr","rrRrrrrrRrr",".rrRrrrRrr.","..ooooooo..","....ooo....","....y.y....","....y.y....","....r.r...."],
 egg:["..kkk..",".kiiik.","kiiciik","kiciiik","kiiiick","kiciiik",".kiiik.","..kkk.."],crk:["yry","rRr","rRr","rRr","yry"],
 jawT:[".......C...C...C............","......CcC.CcC.CcC...........",".....kkkkkkkkkkkkk..........","....kccccccCCCCccckk........","...kcccccWWWWccccccckkkkk...","..kccccccWWkkccccccCCCCCCkk.","..kccccccWWkkccccccccccckcck",".kccccccccWWccccccccccccccck",".kccccccccccccccccccccccccck",".kcdcccccccccccccccccccccck.",".kcddkkkkkkkkkkkkkkkkkkkkk..",".kddkwwwkwwwkwwwkwwwkwwwk...",".kdk.kwk.kwk.kwk.kwk.kwk....",".kk...k...k...k...k...k....."],
 jawB:[".k......k...k...k...k.......",".kk....kwk.kwk.kwk.kwk......",".kdkkkkwwwkwwwkwwwkwwwkk....",".kcccccccccccccccccccccck...","..kCCCCCCCCCCCCCCCCCCCCk....","...kkkkkkkkkkkkkkkkkkkk....."]};
/* theme: am = what drifts (picture, how it moves), hit = what flies off a blow, col = main and second colour */
const FEST={
 dino:{am:["leaf"],mv:"fall",hit:["leaf","egg"],c1:"#7fae3a",c2:"#ffe08a"},
 cny:{am:["paper","paper","paper2","coin"],mv:"fall",hit:["paper","crk","coin","crk"],c1:"#ff4a3a",c2:"#ffd34a"},
 val:{am:["petal","heart2","petal"],mv:"sway",hit:["heart2","heart"],c1:"#ff6f9c",c2:"#ffd3e0"},
 sk:{am:["drop","drop2"],mv:"hop",hit:["drop","drop2"],c1:"#4fb4ff",c2:"#e2f6ff"},
 loy:{am:["lamp","lamp","lotus"],mv:"rise",hit:["lotus","lamp"],c1:"#ffc83a",c2:"#ff9ad2"},
 xmas:{am:["flake","glint"],mv:"fall",hit:["flake","glint"],c1:"#bfe8ff",c2:"#ffffff",css:1},
 xfun:{am:["flake","ball","ball2"],mv:"fall",hit:["ball","ball2","glint"],c1:"#5cc46a",c2:"#ffd34a"},
 ny:{am:["glint","lamp"],mv:"rise",hit:["glint","lamp"],c1:"#ffd34a",c2:"#bfe3ff"}};
const FF_SUIT={kati:["#c8202c","#ff6a5a","#7c0f1c"],mali:["#5b86e0","#a7c6ff","#30509c"],rin:["#8a9a34","#c6d46a","#4c5a18"],ploy:["#8a4ac0","#c79bf0","#4e2478"],fah:["#eaa02a","#ffd878","#a0620e"],tani:["#a8c02c","#e2ee7c","#5e7410"]};
const FF_CV={};
function ffIcon(k,S){const key=k+(S?S[0]:"");let c=FF_CV[key];if(c)return c;const R=FF_IC[k];c=FF_CV[key]=document.createElement("canvas");c.width=Math.max(...R.map(r=>r.length));c.height=R.length;const q=c.getContext("2d");
 R.forEach((r,y)=>[...r].forEach((ch,i)=>{if(ch===".")return;q.fillStyle=ch==="c"?(S?S[0]:"#8a6a3c"):ch==="C"?(S?S[1]:"#c9a56a"):ch==="d"?(S?S[2]:"#5c4322"):FF_PAL[ch];q.fillRect(i,y,1,1);}));return c;}
/* X,Y = middle · z = size of one square · g = grid it snaps to */
function ffPic(x,k,X,Y,z,S,fl,g){const c=ffIcon(k,S),w=c.width*z,h=c.height*z,G4=g||4;x.imageSmoothingEnabled=false;const L=Math.round((X-w/2)/G4)*G4,T=Math.round((Y-h/2)/G4)*G4;if(fl){x.save();x.translate(L+w,T);x.scale(-1,1);x.drawImage(c,0,0,w,h);x.restore();}else x.drawImage(c,L,T,w,h);}
const ffCalm=()=>typeof pfxCalm==="function"?pfxCalm():false;
/* which theme she wears right now */
const ffOf=f=>{try{const s=f&&sheetFor(f),k=s&&s._fx;return k&&k.slice(0,2)==="f_"&&FEST[k.slice(2)]?k.slice(2):null;}catch(e){return null;}};
/* Baiyok and Pailin have their own pick (G.xlOut) and, so far, a Chinese New Year sheet */
const ffXl=f=>{const k=typeof xmasKey2==="function"&&xmasKey2(f);if(!k||xmasLookNow())return null;try{const id=k==="pailin"?"pailin":"prod_B",o=["xmas","base","xfun","cny"].includes(f.outfit)?f.outfit:xlOutOf(id);return o==="cny"&&(f.outfit==="cny"||festOwn(G,"cny",{id}))?k+"_cny_sheet.webp":null;}catch(e){return null;}};
{const _s=sheetFor;window.sheetFor=sheetFor=function(f){const xl=ffXl(f),s=xl?img(xl):_s(f);if(s&&s._fx===undefined&&s.src){const m=/_(dino|cny|val|xmas|xfun|loykrathong)_sheet\./.exec(s.src);s._fx=m?"f_"+(m[1]==="loykrathong"?"loy":m[1]):null;}return s;};}
/* ---------- around her, wherever she is drawn ---------- */
{const _o=outfitFx;window.outfitFx=outfitFx=function(x,kind,h,cx,front){if(typeof kind!=="string"||kind.slice(0,2)!=="f_")return _o.apply(this,arguments);const T=FEST[kind.slice(2)];if(!T||!front||ffCalm()||x.canvas.dataset&&x.canvas.dataset.sil)return;
 const t=performance.now(),p=Math.max(1,Math.round(h/84)),n=h<70?3:5,sd=Math.abs(Math.round(cx||0))%97;
 for(let i=0;i<n;i++){const per=2600+i*230,ph=((t+i*per/n+sd*41)%per)/per,sg=i%2?1:-1,k=T.am[i%T.am.length];if(k==="coin"&&h<70)continue;let X=sg*h*(.26+.1*sxR(i+sd)),Y;
  if(T.mv==="rise"){Y=-h*(.02+.8*ph);X+=Math.sin(ph*7+i)*h*.03;}else if(T.mv==="hop"){Y=-h*(.05+.5*Math.sin(ph*Math.PI));X+=sg*ph*h*.12;}else{Y=-h*(.92-.9*ph);X+=Math.sin(ph*(T.mv==="sway"?9:6)+i)*h*.06;}
  x.globalAlpha=ph<.12?ph/.12:ph>.85?(1-ph)/.15:1;ffPic(x,k,X,Y,p,null,i%2,1);}x.globalAlpha=1;};}
/* ---------- in the ring ---------- */
const ffSq=(x,X,Y,z,c)=>{x.fillStyle=c;x.fillRect(Math.round(X/4)*4,Math.round(Y/4)*4,z,z);};
function ffFly(x,T,X,Y,n,e,L,sp,gr,D,S,z,sd,sz){if(e<0)return;for(let i=0;i<n;i++){const l=L*(.6+.4*sxR(i+sd));if(e>l)continue;const q=e/1000,a=-Math.PI/2+D*.45+(sxR(i*7+sd)-.5)*2.6,v=sp*(.5+.7*sxR(i*3+sd));let k=T.hit[i%T.hit.length];if(k==="coin"&&Math.floor(e/70+i)%2)k="coin2";ffPic(x,k,X+Math.cos(a)*v*q,Y+Math.sin(a)*v*q+gr*q*q,(i%4||!sz)?z:sz,S,i%2);}}
const ffPop=(x,X,Y,q,z)=>{if(q<0||q>1)return;if(q<.22){ffSq(x,X-z,Y-z,z*3,"#fff");return;}const d=z*(1.4+q*4.5),c=q<.5?"#fff0a0":q<.75?"#ffb02a":"#e0283c",s=q<.6?z:4;for(let i=0;i<8;i++){const a=i*.785+.3;ffSq(x,X+Math.cos(a)*d*(i%2?1:.65),Y+Math.sin(a)*d*(i%2?1:.65),s,c);}};
const ffRays=(x,X,Y,n,R,q,c,c2,w)=>{for(let i=0;i<n;i++){const a=i/n*6.283;for(let j=0;j<7;j++){const u=(j+1)/7;if(u<q*1.5-.75||u>q*2.2)continue;ffSq(x,X+Math.cos(a)*R*u,Y+Math.sin(a)*R*u*.92,j<3?w:4,j%2?c2:c);}}};
const ffRing=(x,X,Y,rx,ry,c,w)=>{const n=Math.ceil(rx*1.1);for(let i=0;i<n;i++){const a=i/n*6.283;ffSq(x,X+Math.cos(a)*rx,Y+Math.sin(a)*ry,w||4,c);}};
const ffHeart=(x,X,Y,R,c,w)=>{for(let i=0;i<46;i++){const a=i/46*6.283,s=Math.sin(a);ffSq(x,X+R*s*s*s,Y-R*(.81*Math.cos(a)-.31*Math.cos(2*a)-.13*Math.cos(3*a)-.06*Math.cos(4*a)),w||8,c);}};
function ffDraw(x,f,t,W,H){const e=t-f.t0,T=FEST[f.th];if(e<0||!T)return;const h=H*.5,foot=H*.8,{X,Y,D,k,S,th}=f,E=sxE;
 if(k==="hit"){
  if(th==="dino"){const hd=E(e/90),tl=E((e-120)/190),y0=Y-h*.27,LN=h*.54;for(let j=-1;j<2;j++)for(let y=0;y<LN;y+=4){const u=y/LN;if(u<tl||u>hd)continue;const w=Math.round(Math.sin(Math.PI*Math.min(1,u*.96+.02))*h*.05/4)*4,X1=X+j*h*.135+D*h*(u*.32-.16),q=(c,W1)=>{x.fillStyle=c;x.fillRect(Math.round((X1-W1/2)/4)*4,Math.round((y0+y)/4)*4,W1,4);};q(S[2],w+16);q(S[1],w+8);if(w)q("#fff",w);}}
  else if(th==="cny")for(let i=0;i<4;i++)ffPop(x,X+(i-1.5)*h*.12*D,Y-h*.16+(i%2?1:-1)*h*.09,(e-i*55)/230,8);
  else if(th==="val"){if(e<260)ffHeart(x,X,Y,h*(.08+.2*E(e/240)),e<110?"#fff":T.c1,e<170?8:4);}
  else if(th==="sk"){for(let i=0;i<13;i++){const a=-Math.PI/2+D*(.1+i*.12),q=E(e/260),l=h*(.1+.36*q)*(.75+.25*sxR(i));if(e<300)for(let j=0;j<3;j++)ffSq(x,X+Math.cos(a)*(l-j*10),Y+Math.sin(a)*(l-j*10),j?4:8,j?T.c1:"#fff");}}
  else if(th==="loy"){for(let j=0;j<2;j++){const q=(e-j*110)/360;if(q>0&&q<1)ffRing(x,X,foot,h*.42*E(q),h*.08*E(q),j?T.c2:T.c1,q<.5?8:4);}if(e<240)ffRays(x,X,Y,8,h*.24,e/240,T.c1,"#fff",8);}
  else if(th==="xmas"||th==="xfun"){if(e<330){const q=E(e/200),R=h*.26*q,c=th==="xmas"?"#fff":T.c2;for(let i=0;i<6;i++){const a=i*1.0472+.52;for(let j=1;j<6;j++){const u=j/5;if(u<(e-170)/160)continue;ffSq(x,X+Math.cos(a)*R*u,Y+Math.sin(a)*R*u,j<4?8:4,j%2?c:T.c1);if(j===3)for(const b of [-.7,.7])ffSq(x,X+Math.cos(a)*R*u+Math.cos(a+b)*R*.24,Y+Math.sin(a)*R*u+Math.sin(a+b)*R*.24,4,c);}}}}
  else if(e<300)ffRays(x,X,Y,10,h*.32,e/300,"#fff",T.c1,8);
  ffFly(x,T,X,Y,th==="cny"?9:7,e,520,h*1.5,th==="val"?-h*.3:h*3.2,D,S,4,f.sd);return;}
 if(k==="crit"){
  if(th==="dino"){/* a big pixel dinosaur bites and lets go */const z=8,o=e<110?1-E(e/110):e<330?0:E((e-330)/190),j=e>=110&&e<250?((Math.floor(e/36)%2)?6:-6):0,al=e>430&&Math.floor(e/40)%2;if(e<540&&!al){ffPic(x,"jawB",X-D*h*.05+j,Y+h*.12+o*h*.2,z,S,D<0);ffPic(x,"jawT",X-D*h*.05+j,Y-h*.12-o*h*.3,z,S,D<0);}}
  else if(th==="cny"){for(let i=0;i<11;i++){const a=-2.6+i*.52;ffPop(x,X+Math.cos(a)*h*.36,Y+Math.sin(a)*h*.32,(e-i*38)/300,i%3?8:12);}}
  else if(th==="val"){if(e<240)ffPic(x,"heart",X,Y,e<50?24:e<100?14:18);if(e>150&&e<520)ffHeart(x,X,Y,h*(.24+.3*E((e-150)/340)),e<320?"#fff":T.c1,e<380?8:4);}
  else if(th==="sk"){/* a crown of water leaps up round her; half its squares are left out, so she stays in sight */if(e<560)for(let i=-13;i<=13;i++){const u=Math.abs(i)/13,q=E(e/190)*(1-Math.pow(Math.max(0,e-210)/350,1.6)),H1=Math.round(h*(.34+.62*Math.sin(u*2.5+.25)+.16*Math.abs(Math.sin(i*1.9)))*q/8);for(let y=0;y<H1;y++){const top=H1-y;if(top>3&&(i+y&1))continue;ffSq(x,X+i*8+Math.sign(i)*y*y*u*.05*8/4,foot-8-y*8,8,top<3?"#fff":top<6?"#bfe8ff":y<4?"#2f86dc":T.c1);}}if(e<460)ffRing(x,X,foot,h*.72*E(e/420),h*.13*E(e/420),"#e2f6ff",8);}
  else if(th==="loy"){for(let i=0;i<10;i++){const q=E(e/300),a=i*.628;if(e<620)ffPic(x,"lotus",X+Math.cos(a)*h*(.08+.3*q),Y+Math.sin(a)*h*(.07+.26*q),e<440?8:4);}for(let i=0;i<9;i++){const q=(e-i*45)/560;if(q>0&&q<1)ffPic(x,"lamp",X+(i-4)*h*.1,foot-q*h*1.15,i%2?8:4);}}
  else if(th==="xmas"||th==="xfun"){if(e<560){const q=E(e/220),R=h*.5*q,c=th==="xmas"?"#fff":T.c2;for(let i=0;i<6;i++){const a=i*1.0472+.52+e/2600;for(let j=1;j<9;j++){const u=j/8;if(u<(e-300)/250)continue;ffSq(x,X+Math.cos(a)*R*u,Y+Math.sin(a)*R*u,j<6?12:8,j%2?c:T.c1);if(j===4||j===6)for(const b of [-.8,.8])for(let m=1;m<3;m++)ffSq(x,X+Math.cos(a)*R*u+Math.cos(a+b)*R*.11*m,Y+Math.sin(a)*R*u+Math.sin(a+b)*R*.11*m,8,c);}}}}
  else{if(e<420)ffRays(x,X,Y,14,h*.62,e/420,"#fff",T.c1,12);if(e>140)ffRays(x,X+D*h*.24,Y-h*.34,10,h*.34,(e-140)/360,"#ffe9a0",T.c2,8);}
  ffFly(x,T,X,Y,th==="cny"?22:15,e-(th==="dino"?330:40),th==="dino"?660:820,h*2.1,th==="val"?-h*.2:h*3.4,D*.4,S,4,f.sd,8);return;}
 if(k==="sp"){/* her special: the theme spirals up around her */for(let i=0;i<20;i++){const q=(e-i*28)/620;if(q<0||q>1)continue;const a=i*1.9+q*5.2,s=Math.sin(a);if(s>.35&&q>.35&&q<.75)continue;ffPic(x,T.hit[i%T.hit.length],f.s.x+Math.cos(a)*h*(.42-.14*q),foot-q*h*1.12,i%5?4:8,S,i%2);}for(let j=0;j<2;j++){const q=(e-j*130)/420;if(q>0&&q<1)ffRing(x,f.s.x,foot,h*.6*E(q),h*.11*E(q),j?T.c2:T.c1,8);}return;}
 if(k==="win"){/* two bursts from the corners of the ring, over the crowd */for(let i=0;i<34;i++){const r=i%2,q=(e-(i%6)*70)/1000;if(q<0)continue;const a=-Math.PI/2+(r?-1:1)*(.15+.62*sxR(i+3)),v=H*(1.15+.75*sxR(i*5+1)),px=(r?W*.97:W*.03)+Math.cos(a)*v*q,py=H*.82+Math.sin(a)*v*q+H*1.05*q*q;if(py>H*.86)continue;let c=T.hit[(i>>1)%T.hit.length];if(c==="coin"&&Math.floor(e/80+i)%2)c="coin2";ffPic(x,c,px,py,i%3?4:8,S,r);}}}
/* behind the fighters: a few bits of the theme, lanterns for Chinese New Year; more of them once she has won */
{const _m=FS.mid;FS.mid=function(x,t){try{if(!ffCalm())ffMood(x,t);}catch(e){console.warn(e);}return _m&&_m.apply(this,arguments);};}
function ffMood(x,t){const S=FS,W=S.cv.width,H=S.cv.height;let th=null,win=null,s0=null;for(const s of [S.A,S.B]){if(!s||!s.f)continue;const k=ffOf(s.f);if(!k)continue;if(!th){th=k;s0=s;}if(s.win){win=s;if(!s.ffW){s.ffW=t;S.fx.push({ff:1,k:"win",th:k,t0:t+120,len:1900,S:FF_SUIT[ffId(s.f)],sd:7});}}}
 if(!th)return;const T=FEST[th],Su=FF_SUIT[ffId(s0.f)];
 if(th==="cny")[.07,.2,.8,.93].forEach((u,i)=>{const sw=Math.sin(t/900+i*1.7),X=W*u+sw*7,Y=H*(i%3?.2:.13);x.fillStyle="#5a1420";x.fillRect(Math.round(X/4)*4,0,4,Y-20);ffPic(x,"lantern",X+sw*2,Y,4);});
 if(T.css&&!win)return;const n=win?26:11;for(let i=0;i<n;i++){const per=5200+sxR(i)*3600,ph=((t+sxR(i+9)*per)%per)/per,k=T.am[i%T.am.length];const X0=W*((i*.618+.07)%1);let X,Y;
  if(T.mv==="rise"){Y=H*(.8-.86*ph);X=X0+Math.sin(ph*8+i)*18;}else if(T.mv==="hop"){Y=H*(.78-.3*Math.sin(ph*Math.PI)*(.4+sxR(i)));X=X0+ph*40;if(ph>.6)continue;}else{Y=H*(-.05+.83*ph);X=X0+Math.sin(ph*(T.mv==="sway"?12:7)+i)*30;}
  x.globalAlpha=ph>.9?(1-ph)*10:1;ffPic(x,k==="coin"&&Math.floor(t/110+i)%2?"coin2":k,X,Y,4,Su,i%2);}x.globalAlpha=1;
 /* strings of firecrackers go off from the bottom up */
 if(th==="cny"&&win)for(const u of [.13,.87]){const q=(t-win.ffW)/2600;if(q>1)continue;const X=W*u,L=Math.round(H*.56*(1-q)/16);x.fillStyle="#8a1420";x.fillRect(Math.round(X/4)*4,0,4,L*16);for(let i=0;i<L;i++)ffPic(x,"crk",X+(i%2?10:-8),i*16+8,4);for(let i=0;i<4;i++)ffPop(x,X+(sxR(i+Math.floor(t/90))-.5)*50,L*16+8+(sxR(i*3+Math.floor(t/90))-.4)*36,((t+i*57)%230)/230,8);}
 /* a dinosaur leaves footprints across the canvas when she wins */
 if(th==="dino"&&win){const m=Math.min(9,Math.floor((t-win.ffW)/170));for(let i=0;i<m;i++){x.globalAlpha=.8;ffPic(x,"foot",W*.5+(i-4)*66,H*(.855+(i%2?.045:0)),4,["#6a4a9a"],0);}x.globalAlpha=1;}}
const ffId=f=>FF_SUIT[f.id]?f.id:f.sprite==="tani"||/tani/.test(f.id||"")?"tani":"rin";
{const _p=FS.play;FS.play=function(e,now){const raw=now==null?performance.now():now,n0=this.fx?this.fx.length:0,r=_p.apply(this,arguments);if(e.ev!=="hit"&&e.ev!=="counter"||ffCalm()||!this.fx)return r;
  const me=this[e.side==="A"?"A":"B"],op=this[e.side==="A"?"B":"A"];if(!me||!op||op.gnd)return r;const th=ffOf(me.f);if(!th)return r;const T=raw-(FS.lag||0),H=this.cv?this.cv.height:540,D=me.side==="A"?1:-1;
  /* the plain burst makes room for hers */
  this.fx=this.fx.filter((f,i)=>i<n0||!(f.impact||f.pfx==="crit-hit"||f.sx&&f.k==="crit"&&0));
  const big=!!e.crit;this.fx.push({ff:1,k:big?"crit":"hit",th,X:op.x-D*H*.02,Y:H*(e.w==="kick"?.6:e.w==="knee"?.62:.52),D,t0:T+170,len:big?1050:640,S:FF_SUIT[ffId(me.f)],sd:Math.floor(raw)%89});
  if(big)setTimeout(()=>AU.sfx("ff"+th),165);return r;};}
{const _s=FS.special;FS.special=function(sp,round,now){const s=this[sp.side],th=s&&ffOf(s.f),O=s&&s.f&&OUTFITS[s.f.outfit];
  /* no drawn special in this outfit yet: her own frames play it, so the clothes never change in the middle of a bout */
  if(th&&/_(dino|cny|val)_sheet\./.test(sheetFor(s.f).src||"")&&sp.mv&&sp.mv.img)sp={...sp,mv:{...sp.mv,img:null}};const r=_s.call(this,sp,round,now);
  if(s&&s.anim==="special"&&s.sp&&O&&!O.sheet&&s.f.outfit!=="base"&&s.f.canon&&s.f.camp==="player"&&KIT_MASK[s.f.id])try{s.sp.im=outfitSheet(s.f,s.f.outfit,s.sp.im);}catch(e){} /* a dyed outfit keeps its colour in the special too (it used to flip back to her own kit) */
  if(th&&!ffCalm())this.fx.push({ff:1,k:"sp",th,s,t0:now,len:1250,S:FF_SUIT[ffId(s.f)],sd:3});return r;};}
/* one short sound per theme, on criticals only */
Object.assign(FXN,{
 ffdino(D,t){SV.o(D,t,"sawtooth",150,.2,.01,.34,58);SV.n(D,t,"lowpass",900,.9,.3,.3);SV.wood(D,t+.1,.34);SV.wood(D,t+.115,.26,1);},
 ffcny(D,t){for(let i=0;i<9;i++){const q=t+i*.037+(i%3)*.009;SV.n(D,q,"highpass",2600+i*260,.8,.3,.035);SV.n(D,q,"lowpass",700,.9,.24,.03);}SV.ching(D,t+.24,.12);},
 ffval(D,t){[76,81,85,88].forEach((n,i)=>SV.mal(D,t+i*.055,n,.13));},
 ffsk(D,t){SV.n(D,t,"bandpass",900,.7,.42,.3,3000,.01);SV.n(D,t+.07,"highpass",3200,.7,.2,.26);SV.o(D,t+.05,"sine",420,.1,.004,.12,900);},
 ffloy(D,t){[69,74,78].forEach((n,i)=>SV.bell(D,t+i*.09,n,.09));},
 ffxmas(D,t){for(let i=0;i<4;i++)SV.ching(D,t+i*.075,.1);SV.bell(D,t+.02,91,.07);},
 ffxfun(D,t){for(let i=0;i<4;i++)SV.ching(D,t+i*.075,.1);SV.mal(D,t+.05,79,.12);},
 ffny(D,t){SV.o(D,t,"sine",500,.12,.01,.14,1500);SV.n(D,t+.13,"lowpass",1300,.8,.5,.2);SV.n(D,t+.17,"highpass",4800,.8,.18,.3);}});
