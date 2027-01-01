/* ================= Chinese New Year: "this lion has no tail" =================
   Hong's troupe has lost the man who was the back half of the lion. Kati takes the head, Fah the tail, and they have never once gone the same way.
   Games: the lion on the plum-blossom poles (hold, watch where the arc ends, let go) and a real show bout with Hong. The table of the last evening is a choice inside the story: how much goes into the red envelopes. */
fvSong("lion",{bpm:138,sw:0,v:1.15,sc:"c",vo:"plk",ch:"C C Am Am F G C G C C Am Am F G C C",
 ld:"g5 g5 a5 g5 e5 . d5 e5 | g5 - . e5 g5 a5 c6 . | a5 a5 c6 a5 g5 . e5 g5 | a5 - . g5 e5 d5 e5 . | c6 . a5 c6 d6 c6 a5 g5 | a5 . g5 e5 d5 . e5 . | g5 g5 e5 d5 c5 . d5 e5 | g5 - - . d5 e5 g5 a5 | c6 c6 d6 c6 a5 . g5 a5 | c6 - . a5 c6 d6 e6 . | d6 c6 a5 c6 a5 . g5 e5 | a5 - . e5 g5 a5 c6 . | c6 . d6 c6 a5 . c6 a5 | g5 . a5 g5 e5 . d5 . | e5 g5 a5 g5 c6 . a5 g5 | c6 - - . c6 - . .",
 f({e,b,t,h,H,D,c,m}){/* the big drum rolls like the dance: slow stamp, quick stamp */if([0,3,4,6].includes(e))SV.tum(D,t,e?.3:.5);if(e===0||e===4)SV.kick(D,t,.42);if(e%2)SV.wood(D,t,.12,0);if(e===2||e===6)SV.ching(D,t,.16);if(H>0){SV.ting(D,t,.1,e%2);if(e===4)SV.ching(D,t,.2);SV.wood(D,t+h/2,.05,1);}if(H>1){SV.clap(D,t,.09);SV.tum(D,t+h/2,.16);}if(b%4===3&&e>4)SV.tum(D,t+h/2,.24);
  if(e===0)SV.bas(D,t,c[0],.3,h*3);if(e===4)SV.bas(D,t,c[0]+7,.2,h*2);if(m){SV.plk(D,t,m[0],.24,.34);if(b>7||H>0)SV.reed(D,t,m[0],.09,Math.max(.12,m[1]*h*.9));if(H>1)SV.plk(D,t+h/2,m[0]+12,.07,.18);}}});
Object.assign(FXN,{
 lnhold(D,t){SV.o(D,t,"sine",120+(FXG.bs||0)*220,.1,.01,.07,150+(FXG.bs||0)*260);SV.wood(D,t,.05,0);},
 lnjump(D,t){SV.n(D,t,"bandpass",600,1,.22,.24,2600,.02);SV.o(D,t,"triangle",240,.12,.004,.22,620);},
 lnland(D,t){SV.kick(D,t,.5);SV.tum(D,t,.5);SV.ching(D,t+.01,.2);},
 lnslip(D,t){SV.o(D,t,"sawtooth",700,.07,.004,.24,240);SV.wood(D,t+.1,.2,1);SV.wood(D,t+.18,.16,1);},
 lnroar(D,t){SV.o(D,t,"sawtooth",130,.16,.03,.4,85);SV.n(D,t,"bandpass",700,.8,.24,.4,300,.04);SV.ching(D,t+.05,.24);},
 lncrack(D,t){for(let i=0;i<7;i++){SV.n(D,t+i*.045+Math.random()*.02,"highpass",1500+Math.random()*2500,.7,.28,.045);}},
 lneat(D,t){SV.n(D,t,"bandpass",2400,1.2,.2,.05);SV.n(D,t+.08,"bandpass",2000,1.2,.18,.05);SV.bell(D,t+.12,91,.05);}});
const LNI="cny_items.webp",LN_TOP=[.56,.355,.165,.165];/* where the cushion of each pole begins in its cell */

/* ---------- the lion on the poles ---------- */
const CNL=fxGame("fxcny1",{name:"Lion on the Plum-Blossom Poles",song:"rm_lion",go:"Boom-chang!",end:1,need:[40,120,260],win:"Luck, luck, luck!",ok:"The tail is keeping up",lose:"Head went left, tail went right",outT:3.4,T0:42,fg:[.125,.05,.2],cuts:["kati","fah"],cut:i=>i+"_cny.webp",sheet:i=>i+"_cny_sheet.webp",rv:["Hong",480],
 tw:[{id:"sway",n:"Swaying Poles",s:"The cushions slide about. Judge it, then jump"},{id:"fuse",n:"Firecracker Tail",s:"Stay on one pole too long and the firecrackers go off!"},{id:"feast",n:"Lettuce Street",s:"Something to bite on every second pole"}],
 say:{w:[["fah","The tail is never wrong. It's the head."],["kati","We landed every pole! I haven't breathed yet"]],o:[["fah","Tell me before you turn, will you?"],["kati","Fah complains louder than the drum."]],l:[["kati","I count to three. Fah counts to two."],["fah","It's dark in here. And it smells of som tam."]]},img:["bg_cny_poles.webp","lion_sheet.webp",LNI]});
/* no clock (Man, 30 Dec): it goes on, faster and faster, until the lion has come down three times. From pole 15 the next pole sways, from pole 30 a fuse burns */
fvAdd(CNL,{
 tip:()=>"<b>Hold</b> until the arc reaches the next cushion, then <b>let go</b><br>If the tail slips, tap again to pull it up!",
 hud(){const S=this.st;RMK.hud(this,`<span class="sp">${this.hearts()}</span><small>Pole <b id="lnN">${S.i||0}</b></small><b class="fxsc" id="lnS">${Math.round(S.sc||0)}</b>`);},
 res(){return `<span>Reached ${this.st.i} poles</span>`;},
 ft(){return Math.max(1.35,2.5-this.st.i*.02);},
 sway(){return this.is("sway")||this.st.i>=15;},fuse(){return this.is("fuse")||this.st.i>=30;},
 /* every ten poles a word and more speed; every fifteen a heart back */
 mile(){const S=this.st,e=document.getElementById("lnN");if(e)e.textContent=S.i;const m=Math.floor(S.i/10);if(m>(S.ml||0)){S.ml=m;RMK.pop(this,S.W/2,S.H*.16,S.i>=30&&m===3?"A lit firecracker on the tail!":m===2?"The poles start to sway!":`${m*10} poles! Faster now`,"p big");RMK.sfx("lnroar");RMK.sfx("rgrush");}const h=Math.floor(S.i/15);if(h>(S.hl||0)){S.hl=h;this.heal();}},
 keys(){RMK.ctl(this,`<button class="btn primary" data-kd="0">Hold, then let go</button>`);},
 geo(){const S=this.st,W=S.W||360,H=S.H||520;S.L=Math.min(W*.42,H*.33,230);S.Z=Math.min(H*.46,300);S.gy=H*.985;S.lx=W*(W>H*1.2?.22:.27);S.mx=Math.min(W*.6,S.L*2.1);S.mn=S.L*1.12;},
 ptop(p){const S=this.st;return S.gy-S.Z*(.965-LN_TOP[p.k]);},
 addP(){const S=this.st,l=S.pl[S.pl.length-1],n=S.pl.length,hard=Math.min(1,n/18);const g=S.mn+(S.mx-S.mn)*(n<3?.35:Math.random()*(.55+.45*hard)),k=n<2?1:[0,1,1,2][Math.floor(Math.random()*4)];const x0=(l?l.x0:0)+(l?g:0);S.pl.push({x:x0,x0,k,it:this.is("feast")?n>1&&n%2===0?1:0:n>2&&n%5===0?1:0,bl:0});},
 start(){this.geo();const S=this.st;Object.assign(S,{pl:[],i:0,x:0,y:0,md:"st",u:0,ch:null,c:0,cam:0,eat:0,glow:0,hang:0,blink:2,cr:[],fin:0,knee:0,tk:0,fu:0,ml:0,hl:0});for(let i=0;i<5;i++)this.addP();S.y=this.ptop(S.pl[0]);},
 dist(p){const S=this.st;return S.mn*.62+(S.mx*1.2-S.mn*.62)*p;},
 touch(){this.key("0");if(this.st)this.st.hold="0";},
 key(){const S=this.st;if(S.fin)return;if(S.md==="hang"){const d=Math.abs(S.u-.62);if(d<.2){S.md="st";S.u=0;this.add(1,"m");RMK.pop(this,S.lx,S.H*.3,"Up you come!","p");RMK.sfx("whrise4");RMK.sfx("lnland");}else{RMK.sfx("lnslip");S.u=Math.min(S.u+.12,1.2);}return;}
  if(S.md==="st"){S.md="ch";S.u=0;S.tk=0;}},
 up(){const S=this.st;if(S.md!=="ch")return;const a=S.pl[S.i],b=S.pl[S.i+1],d=this.dist(S.p||0),to=a.x+d;S.md="fly";S.u=0;S.fx={x0:a.x,y0:this.ptop(a),x1:to,y1:this.ptop(b),b};RMK.sfx("lnjump");const e=(to-b.x)/(S.L*.36)/(S.fv>0?1.7:1);S.e=e;S.q=Math.abs(e)<.24?"p":Math.abs(e)<.62?"g":Math.abs(e)<1.05?"h":"f";if(S.q!=="f"&&S.q!=="h")S.fx.x1=b.x+(S.q==="p"?0:(to-b.x)*.5);},
 add(n,q){const S=this.st;S.sc+=this.pts(n);this.feed(q==="k"?"p":q==="e"?"g":q==="m"?"g":q,q==="m"?.3:1);S.N[q]=(S.N[q]||0)+1;const e=document.getElementById("lnS");if(e)e.textContent=Math.round(S.sc);},
 land(){const S=this.st,b=S.fx.b,X=S.lx,Y=S.fx.y1;S.x=S.fx.x1;S.y=Y;
  S.fu=0;if(S.q==="f"){this.feed("m");S.md="fall";S.u=0;S.c=0;S.glow=0;RMK.sfx("lnslip");RMK.pop(this,X,S.H*.3,S.e<0?"Too short!":"Too far!","m");return;}
  S.i++;this.addP();this.mile();RMK.sfx("lnland");
  if(S.q==="h"){this.feed("m",.6);S.md="hang";S.u=0;S.c=0;S.glow=0;S.x=b.x;RMK.sfx("lnslip");RMK.pop(this,X,S.H*.3,"The tail slipped!","m big");return;}
  if(S.fv>0){S.cr.push({x:S.W*(.15+Math.random()*.7),y:S.H*(.12+Math.random()*.25),t:.02});RMK.burst(S,X,Y-S.L*.6,14,["#ffd34d","#fff3b8","#e8a23a"],260,520,.8,8);}S.md="st";S.u=0;S.x=b.x+(S.q==="p"?0:S.e*S.L*.1);
  if(S.q==="p"){S.c++;b.bl=1;this.add(3+Math.min(3,Math.floor(S.c/2)),"p");RMK.pop(this,X,S.H*.3,S.c>1?`Dead centre ×${S.c}`:"Dead centre!","p");RMK.sfx("whrise"+Math.min(8,S.c));RMK.burst(S,X,Y,18,["#ff9ac0","#ffd3e4","#ffd34d"],230,300,.8,7);
   if(S.c===5){S.glow=1;RMK.pop(this,S.W/2,S.H*.2,"The lion's eyes light up!","p big");RMK.sfx("lnroar");}
   else if(S.c%3===0)S.knee=1;}
  else{S.c=0;S.glow=0;this.add(2,"g");RMK.pop(this,X,S.H*.3,"Holding on!","g");RMK.burst(S,X,Y,6,["#ffd34d","#fff"],150,300,.5,5);}
  if(b.it&&b.it<2){b.it=2;S.eat=.7;this.add(this.is("feast")?2:4,"e");RMK.sfx("lneat");RMK.pop(this,X+S.L*.5,S.H*.42,"Chomp! Lettuce","p");RMK.burst(S,X+S.L*.4,Y-S.L*.5,16,["#7dd84a","#bdf08a","#fff"],220,500,.7,6);}
  /* three in the middle in a row: a flying knee that sails over the next one */
  if(S.knee&&S.md==="st"){S.knee=0;const c=S.pl[S.i+2]||(this.addP(),S.pl[S.i+2]);S.md="fly";S.u=0;S.kn=1;S.fx={x0:S.x,y0:Y,x1:c.x,y1:this.ptop(c),b:c};S.q="k";RMK.pop(this,S.W/2,S.H*.22,"Flying knee over a pole!","p big");RMK.sfx("lnroar");RMK.sfx("lnjump");}},
 step(dt,now){const S=this.st;this.frame(dt);if(!S.pl){this.geo();S.pl=[];for(let i=0;i<5;i++)this.addP();S.i=0;S.x=0;S.y=this.ptop(S.pl[0]);S.md="st";S.cam=0;S.cr=[];S.u=0;}
  S.cam+=(S.x-S.cam)*Math.min(1,dt*7);S.eat=Math.max(0,(S.eat||0)-dt);S.blink-=dt;if(!(S.blink>-.14))S.blink=1.5+Math.random()*2.5;
  for(const c of S.cr){c.t-=dt;if(c.t<=0&&!c.d){c.d=1;RMK.sfx("lncrack");RMK.punch(this,.5);RMK.burst(S,c.x,c.y,26,["#ff5a3a","#ffd34d","#fff","#ff9a4a"],300,420,.7,7);}}
  if(S.phase==="out"){S.y+=(S.fy-S.y)*Math.min(1,dt*6);return;}if(S.phase!=="play")return;
  /* a swaying pole stands still once the lion is in the air: what you saw when you let go is what counts */
  if(this.sway()&&(S.md==="st"||S.md==="ch")){const n=S.pl[S.i+1];if(n)n.x=n.x0+Math.sin(S.t*2.3+S.i*1.7)*S.L*(this.is("sway")?.27:Math.min(.24,.1+(S.i-15)*.01));}
  if(this.fuse()&&S.i>0&&(S.md==="st"||S.md==="ch")){S.fu=(S.fu||0)+dt;if(S.fu>this.ft()){S.fu=0;S.md="fall";S.u=0;S.c=0;S.glow=0;S.hold=null;this.feed("m");RMK.sfx("lncrack");RMK.sfx("lnslip");RMK.pop(this,S.lx,S.H*.3,"Boom! Burnt tail","m big");RMK.burst(S,S.lx-S.L*.3,S.y-S.L*.3,30,["#ff5a3a","#ffd34d","#fff"],340,420,.7,8);}}
  if(S.md==="ch"){S.u+=dt*(1.12+Math.min(1.5,S.i*.024)+Math.max(0,S.i-62)*.012);const v=S.u%2;S.p=v<1?v:2-v;S.tk-=dt;if(S.tk<=0){S.tk=.09;FXG.bs=S.p;RMK.sfx("lnhold");}if(S.hold==null)this.up();}
  else if(S.md==="fly"){S.u+=dt/((S.kn?.62:.4)*Math.max(.62,1-S.i*.008));const u=Math.min(1,S.u),f=S.fx;S.x=f.x0+(f.x1-f.x0)*u;S.y=f.y0+(f.y1-f.y0)*u-Math.sin(u*3.1416)*S.H*(S.kn?.24:.15);if(S.kn&&Math.random()<.8)S.P.push({x:S.lx-S.L*.3,y:S.y-S.L*.3,vx:-60,vy:30,g:0,l:.4,t:0,c:Math.random()<.5?"#ffd34d":"#ff5a3a",s:9});
   if(u>=1){if(S.kn){S.kn=0;S.i+=2;while(S.pl.length<S.i+5)this.addP();this.mile();S.fu=0;S.md="st";S.x=f.x1;S.y=f.y1;S.u=0;f.b.bl=1;this.add(6,"k");RMK.sfx("lnland");RMK.stop(this,60);RMK.burst(S,S.lx,S.y,30,["#ffd34d","#ff5a3a","#fff"],340,420,.8,8);RMK.punch(this,1.2);}else this.land();}}
  else if(S.md==="hang"){S.u+=dt/.95;if(S.u>=1.2){S.md="fall";S.u=0;S.back=1;RMK.sfx("lnslip");}}
  else if(S.md==="fall"){S.u+=dt/.55;S.y+=S.H*1.5*S.u*dt;if(S.u>=1){S.hold=null;if(this.hurt()){S.fin=1;return;}const p=S.pl[S.i];S.md="st";S.u=0;S.x=p.x;S.y=this.ptop(p);S.back=0;RMK.sfx("lnland");RMK.burst(S,S.lx,S.y,8,["#fff","#ffd34d"],140,300,.5,5);}}
  else S.y+=(this.ptop(S.pl[S.i])-S.y)*Math.min(1,dt*18);
  },
 last(){const S=this.st,W=S.W,H=S.H;S.md="st";S.y=this.ptop(S.pl[S.i]);S.x=S.pl[S.i].x;S.u=0;S.fy=S.y-H*.02;RMK.sfx("lnroar");if(S.star)S.cr=Array.from({length:9},(_,i)=>({t:.25+i*.27,x:W*(.1+Math.random()*.8),y:H*(.12+Math.random()*.4)}));},
 paint(x,W,H,now){const S=this.st,im=img("bg_cny_poles.webp");this.geo();/* the street slides by at a third of the lion's pace, and turns round at its end instead of jumping */
  if(im.complete&&im.naturalWidth){const h=H*.96,w=h*im.naturalWidth/im.naturalHeight,rg=Math.max(1,w-W),q=(S.cam*.3)%(rg*2),o=q<rg?q:rg*2-q;x.imageSmoothingEnabled=true;x.drawImage(im,-o,0,w,h);RMK.grad(x,0,H*.7,W,H*.3,"rgba(20,8,20,0)","rgba(20,8,20,.85)");}else RMK.grad(x,0,0,W,H,"#3a1020","#1a0814");
  const ox=S.lx-(S.cam||0),L=S.L,Z=S.Z,pole=(p,s)=>{const X=ox+p.x+s*L*.27;if(X<-Z||X>W+Z)return;fvI(x,LNI,p.k,0,X,S.gy,Z*.82,{ay:.965,sx:1,sy:Z/(Z*.82)});};
  (S.pl||[]).forEach((p,i)=>{if(i<S.i-3)return;pole(p,-1);pole(p,1);const X=ox+p.x,Y=this.ptop(p);if(p.bl){p.bl=Math.min(3.99,p.bl+(S.dt||0)*7);for(const s of [-1,1])fvI(x,LNI,Math.min(3,Math.floor(p.bl)),3,X+s*L*.42,Y+4,L*.34,{f:s>0,ay:.86});}
   if(p.it===1){const s=Math.sin(now/260+i)*.12;fvR(x,X+L*.42,0,3,Y-L*.95,"#7a1418");fvI(x,LNI,0,2,X+L*.42,Y-L*1.0,L*.6,{r:s,ay:.06});}});
  if(!S.pl||!S.pl.length)return;
  /* where the jump would end */
  const nx=S.pl[S.i+1];if(S.phase==="play"&&nx&&(S.md==="ch"||S.md==="st")){const a=S.pl[S.i],y0=this.ptop(a),y1=this.ptop(nx),d=S.md==="ch"?this.dist(S.p):0,X1=ox+a.x+d,er=Math.abs(a.x+d-nx.x)/(L*.36)/(S.fv>0?1.7:1),c=er<.24?"#ffd34d":er<.62?"#8fe08a":"#fff";
   if(S.md==="ch"){for(let i=1;i<13;i++){const u=i/13,px=ox+a.x+d*u,py=y0+(y1-y0)*u-Math.sin(u*3.1416)*H*.15-L*.1;fvR(x,px-5,py-5,10,10,"#120c22");fvR(x,px-3,py-3,6,6,c);}fvR(x,X1-L*.17-2,y1-12,L*.34+4,10,"#120c22");fvR(x,X1-L*.17,y1-10,L*.34,6,c);}
   const b=Math.abs(Math.sin(now/220))*8,X=ox+nx.x;x.fillStyle="#120c22";x.beginPath();x.moveTo(X-13,y1-34-b);x.lineTo(X+13,y1-34-b);x.lineTo(X,y1-16-b);x.fill();x.fillStyle="#ffd34d";x.beginPath();x.moveTo(X-9,y1-32-b);x.lineTo(X+9,y1-32-b);x.lineTo(X,y1-19-b);x.fill();}
  /* the lion */
  let c=0,r=0,rot=0,X=ox+S.x,Y=S.y+L*.06;const md=S.md;if(S.phase==="out"||S.phase==="end"){if(S.star){c=S.out<.5&&S.phase==="out"?2:3;r=3;}else{c=2;r=2;}}else if(md==="ch"){r=1;c=0;Y+=2+S.p*3;X+=Math.sin(now/24)*S.p*2;}else if(md==="fly"){r=1;c=S.u<.25?1:S.u>.85?3:2;rot=S.kn?-.12:(S.u-.5)*.3;}else if(md==="hang"){r=2;c=Math.floor(now/90)%2?0:0;rot=-.1+Math.sin(now/60)*.05;}else if(md==="fall"){r=1;c=2;rot=S.u*.9;}else if(S.eat>0){r=3;c=Math.floor(now/110)%2;}else{r=S.glow||S.fv>0?2:0;c=S.glow||S.fv>0?3:S.blink<0?1:Math.floor(now/500)%2?2:0;}
  const gl=S.glow||S.fv>0;if(S.fu>0&&this.fuse()){const u=1-S.fu/this.ft(),fx=X-L*.46,fy=S.y+4,n=9;for(let i=0;i<n;i++){const on=i/n<u;if(on){fvR(x,fx-6,fy+i*13,12,12,"#0d0818");fvR(x,fx-4,fy+i*13+2,8,8,i%2?"#ff5a3a":"#c8241a");}}const sy=fy+u*n*13;for(let i=0;i<5;i++)fvR(x,fx-4+(Math.random()-.5)*22,sy-4+(Math.random()-.5)*18,7,7,["#fff","#ffd34d","#ff9a4a"][i%3]);if(u<.35)fvT(x,"!",fx,fy-10,30,"#ff5a3a");}
  if(gl){x.save();x.globalAlpha=.22+.08*Math.sin(now/90);x.fillStyle="#ffd34d";for(let i=0;i<10;i++){const a=i/10*6.283+now/700,R=L*.62+Math.sin(now/140+i)*8;x.fillRect(X+Math.cos(a)*R-6,Y-L*.45+Math.sin(a)*R*.8-6,12,12);}x.restore();}
  fvI(x,"lion_sheet.webp",c,r,X,Y,L*1.18,{ay:.955,r:rot});
  if(S.glow){const ex=X+L*.36,ey=Y-L*.78;if(Math.floor(now/140)%2)for(const [dx,dy,w,h] of [[-14,-2,28,4],[-2,-14,4,28]])fvR(x,ex+dx,ey+dy,w,h,"#fff8d0");}
  if(md==="hang"){const bx=X-L*.42,by=Y-L*.15,u=Math.min(1,S.u/.62),R=L*(.62-.36*u),on=Math.abs(S.u-.62)<.2;for(const [rr,cc,s] of [[L*.26,"#ffd34d",7],[R,on?"#fff":"#ff9ac0",8]])for(let i=0;i<18;i++){const a=i/18*6.283;fvR(x,bx+Math.cos(a)*rr-s/2-1,by+Math.sin(a)*rr-s/2-1,s+2,s+2,"#120c22");fvR(x,bx+Math.cos(a)*rr-s/2,by+Math.sin(a)*rr-s/2,s,s,cc);}fvT(x,on?"Tap!":"Tail…",bx,by+6,on?24:18,on?"#ffd34d":"#fff");}
  if((S.phase==="out"&&S.out>.5||S.phase==="end")&&S.star){const sx=X+L*.232;for(let i=0;i<3;i++)fvT(x,"Luck",sx,Y-L*(.345-i*.115),L*.105,"#ffd34d");}
  /* a plum branch that opens one stage for every good landing in a row */
  if(S.phase==="play"){const k=Math.min(3,Math.floor((S.c||0)/1.5));fvI(x,LNI,k,3,W-L*.24-6,L*.26,L*.44*(1+(S.c?Math.sin(now/200)*.03:0)));}
  if(S.phase==="out"||S.phase==="end"){if(S.star)fvRain(S,x,W,H,S.dt||.016,60,["#ff5a3a","#ffd34d","#ff9ac0","#fff3b8"]);for(const k of S.cr)if(!k.d)fvI(x,LNI,1,2,k.x,k.y,L*.5,{r:Math.sin(now/60)*.08});}
  RMK.parts(S,x,S.dt||.016);}});

/* ---------- a show bout with Hong: the real ring, two rounds, nothing written into anybody's record ---------- */
TIER.evcny={name:"New Year show bout",win:0,lose:0,rep:0,off:1};TIER_BG.evcny="bg_fair_fest.webp";
const CN_OP="q_cny_hong";
UPG_MODAL.fevhong=()=>{setTimeout(()=>{const e=document.querySelector(".fvp");if(e)fvFaces(e);},20);return `<h2>Who fights Hong?</h2><p class="center meta">Show bout, 2 rounds · not on the record, no fatigue</p><div class="fvp">${roster(G).filter(f=>THAI_IDS.includes(f.id)||f.id==="prod_B"||f.id==="pailin").map(f=>`<button data-act="fevhong" data-v="${f.id}" ${f.injury?"disabled":""}><img src="${ASSET}${fvPic(f.id,"cny")}" alt=""><b>${esc(f.name)}</b><small>${f.injury?"Injured":`Power ${ovrDisp(f)}`}</small></button>`).join("")}</div>`;};
const ovrDisp=f=>Math.round(typeof power==="function"?power(f):ovr(f.a));
let CN_CB=null;
/* L.hl: how often she has lost; she trains in between */
function cnHong(id,fx){const f=G.F[id];if(!f)return;const lv=Math.min(6,(fevOf(G,"cny")||{}).hl||0),t=clamp(ovr(f.a)-.6+lv*.35,4,22),rng=mulberry32((G.seed||1)^todayStr().length*97+(G.week||1)*31),a={};for(const [k] of ATTRS)a[k]=clamp(t+(({foot:1.4,kick:1.2,comp:.6,power:-1.2,clinch:-1})[k]||0)+(rng()-.5),3,19.5);const d=t-ovr(a);for(const [k] of ATTRS)a[k]=clamp(a[k]+d,3,19.5);
 const o=baseFighter(CN_OP,{name:"Hong",full:"Hong, Blue Swan Lion Troupe",div:"X",camp:"quest",color:"#e0a02c",potential:t+2,a});Object.assign(o,{sprite:"hong",fstyle:"counter",rgLocal:1,nlsk:[{id:"cn_pole",name:"Plum-Blossom Pole Kick",k:"atk",w:"kick",r:1}],lvl:f.lvl||3,fatigue:0,morale:80});G.F[CN_OP]=o;syncFighterAges(G);
 const L0=fevOf(G,"cny"),old=f.outfit,ft=f.fatigue;L0.of=[[id,old||null]];f.__ladFx=fx||null;f.outfit="cny";UI.modal=null;evTrack("fest_game",{k:"cny",a:"hong",g:"hong",lead:id});const end=()=>{const w=LASTF&&LASTF.result&&LASTF.result.win;evTrack("fest_game_end",{k:"cny",a:"hong",g:"hong",lead:id,win:w||"?",star:w==="A"?3:w==="D"?2:1});delete G.F[CN_OP];f.outfit=old;f.fatigue=ft;delete L0.of;delete f.__ladFx;if(w==="A")L0.hl=(L0.hl||0)+1;save();const cb=CN_CB;CN_CB=null;if(w==="A")L0.beat=1;cnAfter(w,id,()=>cb&&cb({star:w==="A"?3:w==="D"?2:1,sc:0,win:w}));};
 openFight2({id:"bcny"+Date.now(),a:id,b:CN_OP,week:G.week,tier:"evcny",rounds:2,ev:1,waiDone:true,bg:"bg_fair_fest.webp"},end);beginFight(false);}
function cnAfter(w,id,done){const L=fevOf(G,"cny"),n=(L.runs.hong||0),H=(t,s)=>({n:"npc",who:"Hong",img:"hong"+(s?"_smile":""),t});const W=[["With legs like that, I'd put you on the tallest pole in my troupe.","Hong tossed over an orange."],["Lost again… good. Now I have a reason to come back next year.","Hong laughed louder than the drum."]],E=[["You hit hard, but your feet are heavy. Try the poles, then come back.","Hong handed over an orange and pointed at the poles."],["This one's mine. Next time, who knows? I saw you starting to read my timing.","Hong won, and still retied her shoelaces."]],P=(w==="A"?W:E)[n%2];
 playScene([{n:"nar",t:w==="A"?`${NM(id)} wins! The lion drums roll all the way down the street.`:w==="D"?"The referee raised both their hands at once, and a string of firecrackers went off.":"Hong won, but the crowd clapped for both corners."},H(P[0],w==="A"),{n:"nar",t:P[1]}],done,{bg:"cnypoles",look:"cny"});}
/* fest_gang.js: the envelope before the bout */

/* ---------- the story ---------- */
const cnG=(id,t,f)=>({n:id,f:f||"happy",l:"cny",t}),cnN=(t,o)=>({n:"nar",t,...(o||{})}),cnH=(t,s)=>({n:"npc",who:"Hong",img:"hong"+(s?"_smile":""),t}),cnC=t=>({n:"coach",l:"cny",t}),cnT=t=>({n:"npc",who:"Nang Tani",img:"tani_cny",t}),cnTr=(id,t,f)=>({n:id,f:f||"happy",l:"train",t});
const cnEnv=G=>{const R=roster(G).filter(f=>f.canon),n=R.length,go=(per,m,say)=>({t:`${say[0]} · ฿${per.toLocaleString()} (total ฿${(per*n).toLocaleString()} · morale +${m})`,ok:G.cash>=per*n,fx:G=>{const L=fevOf(G,"cny");if(L&&!L.env){L.env=per;evTrack("fest_envelope",{per,n,sum:per*n});G.cash-=per*n;for(const f of R)f.morale=clamp((f.morale==null?60:f.morale)+m,0,100);}},then:say[1]});
 return [go(200,5,["Plain red envelopes",[cnN("Very thin envelopes, but everyone took theirs with both hands."),cnG("ploy","Two hundred… I'm going to frame it.","happy"),cnC("Mine was empty. There's a note in it: \"I owe you one.\"")]]),go(1000,9,["Gold-trimmed envelopes",[cnN("Five envelopes were torn open at once. Then one second of silence."),cnG("kati","I'm keeping it forever! …Half of it, maybe."),cnG("mali","I've already bought sweets for everybody with mine~")]]),go(3000,14,["Dragon envelopes",[cnN("The envelopes were so thick they stood up by themselves. Ploy weighed one in her hand and put it down very slowly."),cnG("ploy","Manager… sit down. We need to talk about the books.","pout"),cnG("rin","But not tonight. Tonight we eat first.")]])].filter(o=>o.ok);};
FXG.reg("cny",{song:"rm_lion",fit:"cny",fitn:id=>({kati:"Red Mandarin Jacket",mali:"Blue and White Porcelain",rin:"Bamboo Jade",ploy:"Purple Qipao",fah:"Golden Lion Kung Fu",prod_B:"Green lotus qipao",pailin:"Blue crane jacket"})[id]||"Chinese New Year",two:["prod_B","pailin"],
 band:G=>[...THAI_IDS.filter(id=>G.F[id]).map(id=>({f:`${id}_cny_sheet.webp`})),...(fvIn(G,"prod_B")?[{f:"baiyok_cny_sheet.webp"}]:[]),...(fvIn(G,"pailin")?[{f:"pailin_cny_sheet.webp"}]:[]),{f:"hong_sheet.webp"}],
 track:[{at:3,t:"a New Year outfit of your choice",pick:1,give:()=>({t:""})},{at:8,t:"✦20 and ฿5,000",give:(G,L)=>{fvCash(G,5000);fvDust(G,20);return {t:"✦ 20 and ฿5,000",nk:1};}},{at:13,t:"SR lion card",give:G=>fvCardGive(G,"fev_lion")},{at:18,t:"One more outfit, and ✦40",pick:1,also:1,give:G=>fvDust(G,40)},
  {at:24,t:"Outfits for all, and an SSR card",give:(G,L)=>{fvDress(G,L,THAI_IDS);/* theirs wait in the cabinet if they have not moved in yet; only shown once they have */const T=["prod_B","pailin"].filter(id=>!L.dress[id]);T.forEach(id=>L.dress[id]=1);L.pick=0;L.tani=1;L.twk=absWeek(G);return [fvCardGive(G,"fev_cny"),...T.filter(id=>fvIn(G,id)).map(id=>({t:`${NM(id)} · ${FXG.E.cny.fitn(id)}`,img:fvPic(id,"cny")}))];}}],
 acts:[{id:"lion",n:"Lion on the Poles",s:"How many poles can you go?",img:"bg_cny_poles.webp",pos:"30% 50%",open:cb=>CNL.open(cb)},{id:"hong",n:"Show Bout with Hong",s:"Beat her and she comes back stronger",img:"npc_hong.webp",pos:"50% 6%",open:cb=>{CN_CB=cb;UI.modal={type:"fevhong"};render();}},{id:"gang",n:"Beat the Helmet Gang, Get the Drum Back",s:"Team of 3, 5 stops",img:"npc_gang_group.webp",pos:"50% 4%",lock:(G,L)=>L.seen.b?"":"Opens at ★ 8",open:cb=>ggOpen(cb)}],
 scenes:{
  a:{n:"The Lion with No Tail",bg:"cnypoles",look:"train",steps:G=>[
   cnN("Ten days before Chinese New Year. Red lanterns hang along both sides of the riverside street, and this year the market has asked Sirichai camp to help."),
   cnTr("rin","According to the schedule, there's a lion dance on the plum-blossom poles that night. Two and a half metres high, nine poles."),
   cnTr("kati","A lion! I want to see it! Which troupe is coming?"),
   cnN("Drums sound from the top of the street. A lion comes and stops in front of everyone. The front half is magnificent. The back half drags along the ground."),
   cnTr("fah","This Lion Has No Tail","surprised"),
   cnN("The dancer takes off the lion's head. It is a woman with a determined look. She gives a small bow."),
   cnH("I'm Hong. I lead the Phoenix Lion Troupe. Sorry you had to see it like this."),
   cnH("My tail quit yesterday to sell bubble tea. I'm the only one left in the troupe now."),
   cnTr("mali","All by yourself…? Then what about the big night?","sad"),
   cnH("One lion takes two people. The head is the eyes, the tail is the legs. Without a tail, we'll have to cancel."),
   cnTr("ploy","And if you cancel, what happens to the troupe?"),
   cnH("Then we close. …My grandfather started this troupe sixty years ago. I suppose I'm the last."),
   cnN("Nobody speaks. There is only the soft sound of lanterns bumping together."),
   cnTr("kati","I'll help! Let me be the head. I'm good at jumping!"),
   cnH("If you take the head, I can play the drum. …But who'll be the tail?"),
   cnN("One by one, everyone turns to look at Fah."),
   cnTr("fah","What are you all looking at? I'm nobody's tail.","pout"),
   cnTr("rin","The tail needs strong legs, good balance, and the strength to lift the person in front. Only one person in this camp has all three."),
   cnTr("fah","…Flattery won't work.","flustered"),
   cnTr("kati","Fah~ Be my tail, please! If it's anyone else behind me, I'm too scared to jump."),
   cnN("Fah is silent for three seconds, which for Fah is a very long time."),
   cnTr("fah","…Just this year. Only this once."),
   cnN("Five minutes later the head turns toward the orange stall and the tail turns toward the cake stall. The lion gets longer and longer until the cloth is stretched tight.",{cg:"ssr_cny_lion"}),
   cnTr("rin","It is now sixty centimetres longer.","surprised"),
   cnTr("ploy","Who's paying for the cloth?","angry"),
   cnH("…I'm starting to see why the last one left to sell bubble tea."),
   {n:"coach",t:"Sounds just like Muay Thai. The eyes see it, and the legs have to go with them."},
   cnH("The same in one way: let your mind wander and you fall. …All right. I'll teach you every evening until the day.",1),
   ...(fvIn(G,"prod_B")?[{n:"prod_B",l:"casual",t:"You took nine steps, then shook the head twice. …I saw it once. I've got it. I'll draw the moves for Kati."}]:[]),
   ...(fvIn(G,"pailin")?[{n:"pailin",l:"casual",t:"A fall from two and a half metres hurts but isn't fatal. I've done the maths. …I'll find enough mats to cover the whole street."},cnTr("ploy","You finished the maths and you're still worried.")]:[]),
   cnH("If anyone wants to spar with me, come any time. I haven't had a real bout in a long while."),
   {choice:[{t:"\"Our camp will take the job.\"",then:[cnH("Thank you. …The pay is two crates of oranges. It's all I have.",1),cnTr("mali","I love oranges~ Mali accepts on behalf of the whole camp.")]},{t:"\"Let me see the contract first.\"",nk:1,then:[cnTr("ploy","Good answer."),cnH("There's only one clause: if anyone falls, it's on me.",1),cnTr("ploy","…Better than I expected.")]}]},
   cnN("That night nine poles are set up in the middle of the camp yard. Kati climbs up to stand on the first. Fah climbs up to lie on the second.")]},
  b:{n:"Where Did the Drum Go?",at:8,bg:"cnypoles",look:"train",steps:G=>[
   cnN("Three days before the festival. Practice is over. Kati sits on the tallest pole with her legs dangling. Fah lies draped over the one next to it like a cat."),
   cnTr("kati","Fah, I thought you'd never be anybody's tail. You've come to every single practice."),
   cnTr("fah","It's dark in there. I can't see a thing. All I hear is the drum, and you breathing."),
   cnTr("fah","I hated it at first. I couldn't tell where we were going. All I could do was trust the one in front."),
   cnTr("kati","And now?"),
   cnTr("fah","Right before you jump, you stop breathing for a second. Every time. That's how I know when to jump."),
   cnTr("kati","Really? I never noticed! …Wait. Then my opponents can tell too!","surprised"),
   cnTr("fah","Yeah, they would. So go and practise your breathing."),
   cnH("I've been the head for ten years. No tail has ever told me how I breathe.",1),
   cnH("You two are ready.",1),
   cnN("Just then motorbikes roar outside the market. Auntie Taew comes running in, out of breath."),
   {n:"npc",who:"Auntie Taew",t:"It's terrible! The Helmet Gang has run off with Hong's drum!"},
   cnH("The drum… You mean Grandpa's drum?"),
   cnN("Hong doesn't cry. She just stands there, still holding both drumsticks."),
   {n:"npc",who:"Boss Gold Cap",t:"You want it back? It's New Year. There's a noise fee! I'll be waiting at the end of the street!"},
   cnTr("ploy","A noise fee? …Fine. I'll pay in punches.","angry"),
   {n:"coach",t:"They've put five men along the street. To reach the drum, you have to beat every one."},
   cnTr("rin","One person won't be enough. We go as a team and take turns."),
   {n:"npc",who:"Auntie Taew",t:"Take my red envelopes with you. There's something good in every one. Beat a helmet, open an envelope, dear!"},
   cnH("…You don't have to go this far for me."),
   cnTr("fah","A lion without a drum is just a piece of cloth. I didn't agree to be a tail for a piece of cloth."),
   cnTr("kati","Let's go and get Grandpa's drum back!"),
   {choice:[{t:"“The whole camp is going.”",then:[cnN("Hong looks down and takes longer than she needs to straighten her drumsticks."),cnH("…Thanks.",1)]},{t:"“The price just went up to three crates of oranges.”",then:[cnN("Hong laughs, though her eyes are still red."),cnH("Four, if you like!",1)]}]}]},
  g0:{n:"The First Stop",hid:1,bg:"cnypoles",look:"train",steps:G=>[
   {n:"npc",who:"Boss Gold Cap",t:"They actually came! Hey, somebody go and greet our guests!"},
   {n:"coach",t:"Listen. One at a time. Whoever comes back to rest gets some strength back. If your styles link up, you open with a big tag hit."}]},
  g1:{n:"Grandpa's Drum",bg:"cnypoles",look:"train",steps:G=>[
   cnN("Boss Gold Cap sits slumped beside the drum, his helmet hanging off to one side."),
   {n:"npc",who:"Boss Gold Cap",t:"Take it! It's heavy and I can't even play it. My back's been killing me for two days!"},
   cnN("Hong strokes the drumhead slowly, then taps it once, lightly. The sound carries down the whole street."),
   cnH("Grandpa used to say this drum isn't for the crowd. It's so the ones inside the lion know that somebody is still out here with them."),
   cnTr("fah","…Then play it loud that night. It's dark in there."),
   cnTr("kati","Fah and I will hear every single step!"),
   cnH("Mm. I'll play until my hands fall off.",1),
   cnTr("mali","Please don't~ Who'll play it next year?"),
   cnN("Hong pauses for a moment at the words “next year”. Then she smiles.")]},
  c:{n:"The Family Table",at:24,bg:"cnypoles",look:"cny",steps:G=>[
   cnN("The night of Chinese New Year. The riverside street is so packed you can't see the ground. Nine poles stand in a row under hundreds of red lanterns."),
   cnH("Whatever happens, listen for my drum. I'll be right here."),
   cnG("kati","Fah, ready?"),
   cnG("fah","Don't ask. Just breathe."),
   cnN("The first pole, the third, the fifth… Two people have become one lion. Nobody can see the seam any more.",{show:[]}),
   cnN("The last pole is the farthest. The drum stops. The whole street goes quiet. Kati holds her breath, and Fah knows."),
   cnN("Fah lifts Kati as high as her arms will go. The lion stretches up into the lantern light and catches the red envelope at the top of the pole in its teeth.",{cg:"ssr_cny_lion"}),
   {fx:()=>{RMK.sfx("lncrack");setTimeout(()=>RMK.sfx("lncrack"),260);setTimeout(()=>RMK.sfx("lnroar"),420);}},
   cnN("For one second there is no sound at all. Then every firecracker on the street goes off at once."),
   cnG("kati","Fah! I was in the air for so long just now!"),
   cnG("fah","You weigh a ton. …It was good, though."),
   cnN("Hong puts down the drumsticks. Both her hands are shaking. She bows to the two of them, lower than on the day they met."),
   cnH("Sixty years… Grandpa can't ever have seen a lion that argued this much and still made it to the last pole.",1),
   cnG("fah","Next year I'm the head."),
   cnG("kati","Deal! I'll be the tail. I'll go the same way as you. …Mostly."),
   cnN("When the festival is over the camp closes its gate early. Everyone drags every table they have into one long one. There aren't enough chairs, so the training mats are used too.",{bg:"cnytable",show:[]}),
   cnC("One rule tonight. Nobody mentions weight."),
   cnG("rin","I made a list of the lucky dishes. Fish means having plenty left over. Noodles mean a long life."),
   cnG("ploy","And what do three plates of crispy pork stand for?"),
   cnG("rin","It means Kati asked for it."),
   cnH("I'll head off, then. Tonight is for family. I don't want to intrude."),
   cnG("mali","Then where are you going to eat, Hong?"),
   cnH("Noodles in the car. Six years running. I'm used to it.",1),
   cnN("Nobody says a word. Fah drags over a training mat, sets it down beside her and pats it twice."),
   cnG("fah","Anybody who doesn't know who to eat with sits around here. I got here first. It's a good spot."),
   cnN("Hong stands still for a long time. Then she takes off her shoes, comes in and sits down."),
   ...(fvIn(G,"pailin")?[{n:"pailin",l:"cny",t:"Dad just called. He asked who I was having dinner with tonight. I told him… I'm eating at home."},cnG("ploy","…That's what you told him?","flustered"),{n:"pailin",l:"cny",t:"You live here. What else was I supposed to say?"}]:[]),
   ...(fvIn(G,"prod_B")?[{n:"prod_B",l:"cny",t:"At my old camp someone else filled my plate, every meal. Tonight I can choose. …It all looks good. I can't decide."},cnG("mali","Then take a little bit of everything~")]:[]),
   ...(fvIn(G,"baibua")?[{n:"baibua",l:"casual",t:"I brought some green chilli dip. I'm not sure it goes with New Year cake…"}]:[]),
   ...(fvIn(G,"tabtim")?[{n:"tabtim",l:"casual",t:"Now this is my kind of table! Food tastes better the more people there are!"}]:[]),
   ...(fvIn(G,"chaba")?[{n:"chaba",l:"casual",t:"…That fish. I filleted it. Good."}]:[]),
   ...(fvIn(G,"alicia")?[{n:"alicia",l:"casual",t:"Cameras off tonight. No live, no filter. …Can I have that piece of crispy pork?"}]:[]),
   ...(kdTani(G)?[cnT("I will sit as well. I am not hungry. The incense called me."),cnG("mali","Some nian gao~? It's wrapped in banana leaf, too."),cnT("…Banana leaf. Do you people know that is a relative of mine?")]:[]),
   cnN("Time for the red envelopes. Every head turned the same way, more in step than on the poles.",{cg:"ssr_cny_table"}),
   {choiceFn:G=>{const L=fevOf(G,"cny");return L&&L.env?[{t:"Hand out the same envelopes again (in spirit)",then:[cnN("Everyone still remembers this year's envelopes.")]}]:[...cnEnv(G),{t:"Give good wishes instead · free",fx:()=>evTrack("fest_envelope",{per:0,n:0,sum:0}),then:[cnN("Everyone nodded slowly, with great understanding. Ploy understood the least."),cnG("kati","Then let me wish you something back! May you be rich before next year, Manager!")]}];}},
   cnH("This one's from me, for the whole camp. …Our troupe's sign. I carved a bit more last night.",1),
   cnN("It is her grandfather's old wooden sign, with new names carved into it. Head: Kati. Tail: Fah. Drum: Hong. Then everyone else in the camp, until the board is full."),
   cnG("fah","…The tail gets a name too. The same size as the head.","flustered"),
   cnH("I thought I was the last of the troupe. It turns out I just hadn't found the rest of it yet."),
   cnC("Come back next year. Don't bother hauling the poles home. Leave them here."),
   cnN("The last string of firecrackers goes off by the river. The lion lies beside the long table, head and tail together, like everyone else tonight.")]}}});
