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
const CNL=fxGame("fxcny1",{name:"梅花桩上的狮子",song:"rm_lion",go:"咚咚锵！",end:1,need:[40,120,260],win:"旺！旺！旺！",ok:"尾巴还跟得上",lose:"头往左，尾往右",outT:3.4,T0:42,fg:[.125,.05,.2],cuts:["kati","fah"],cut:i=>i+"_cny.webp",sheet:i=>i+"_cny_sheet.webp",rv:["阿凤",480],
 tw:[{id:"sway",n:"摇晃的桩",s:"垫子左右晃，看准了再跳"},{id:"fuse",n:"尾巴着火",s:"在同一根桩上站太久，鞭炮就会炸！"},{id:"feast",n:"满街生菜",s:"每两根桩就有一棵可以咬"}],
 say:{w:[["fah","尾巴从不出错，错的是头"],["kati","每根桩都踩到了！我到现在还没喘气呢"]],o:[["fah","要拐弯先说一声嘛"],["kati","珐抱怨得比鼓还响。"]],l:[["kati","我数到三，珐只数到二。"],["fah","里面好黑，还有青木瓜沙拉味"]]},img:["bg_cny_poles.webp","lion_sheet.webp",LNI]});
/* no clock (Man, 30 Dec): it goes on, faster and faster, until the lion has come down three times. From pole 15 the next pole sways, from pole 30 a fuse burns */
fvAdd(CNL,{
 tip:()=>"<b>按住</b>让弧线到达下一个垫子，再<b>松开</b><br>尾巴滑下去时，再点一下拉上来！",
 hud(){const S=this.st;RMK.hud(this,`<span class="sp">${this.hearts()}</span><small>第 <b id="lnN">${S.i||0}</b></small><b class="fxsc" id="lnS">${Math.round(S.sc||0)}</b>`);},
 res(){return `<span>走了 ${this.st.i} 根</span>`;},
 ft(){return Math.max(1.35,2.5-this.st.i*.02);},
 sway(){return this.is("sway")||this.st.i>=15;},fuse(){return this.is("fuse")||this.st.i>=30;},
 /* every ten poles a word and more speed; every fifteen a heart back */
 mile(){const S=this.st,e=document.getElementById("lnN");if(e)e.textContent=S.i;const m=Math.floor(S.i/10);if(m>(S.ml||0)){S.ml=m;RMK.pop(this,S.W/2,S.H*.16,S.i>=30&&m===3?"鞭炮点着尾巴了！":m===2?"桩子开始晃了！":`${m*10} 根桩！又变快了`,"p big");RMK.sfx("lnroar");RMK.sfx("rgrush");}const h=Math.floor(S.i/15);if(h>(S.hl||0)){S.hl=h;this.heal();}},
 keys(){RMK.ctl(this,`<button class="btn primary" data-kd="0">按住再松开</button>`);},
 geo(){const S=this.st,W=S.W||360,H=S.H||520;S.L=Math.min(W*.42,H*.33,230);S.Z=Math.min(H*.46,300);S.gy=H*.985;S.lx=W*(W>H*1.2?.22:.27);S.mx=Math.min(W*.6,S.L*2.1);S.mn=S.L*1.12;},
 ptop(p){const S=this.st;return S.gy-S.Z*(.965-LN_TOP[p.k]);},
 addP(){const S=this.st,l=S.pl[S.pl.length-1],n=S.pl.length,hard=Math.min(1,n/18);const g=S.mn+(S.mx-S.mn)*(n<3?.35:Math.random()*(.55+.45*hard)),k=n<2?1:[0,1,1,2][Math.floor(Math.random()*4)];const x0=(l?l.x0:0)+(l?g:0);S.pl.push({x:x0,x0,k,it:this.is("feast")?n>1&&n%2===0?1:0:n>2&&n%5===0?1:0,bl:0});},
 start(){this.geo();const S=this.st;Object.assign(S,{pl:[],i:0,x:0,y:0,md:"st",u:0,ch:null,c:0,cam:0,eat:0,glow:0,hang:0,blink:2,cr:[],fin:0,knee:0,tk:0,fu:0,ml:0,hl:0});for(let i=0;i<5;i++)this.addP();S.y=this.ptop(S.pl[0]);},
 dist(p){const S=this.st;return S.mn*.62+(S.mx*1.2-S.mn*.62)*p;},
 touch(){this.key("0");if(this.st)this.st.hold="0";},
 key(){const S=this.st;if(S.fin)return;if(S.md==="hang"){const d=Math.abs(S.u-.62);if(d<.2){S.md="st";S.u=0;this.add(1,"m");RMK.pop(this,S.lx,S.H*.3,"拉上来了！","p");RMK.sfx("whrise4");RMK.sfx("lnland");}else{RMK.sfx("lnslip");S.u=Math.min(S.u+.12,1.2);}return;}
  if(S.md==="st"){S.md="ch";S.u=0;S.tk=0;}},
 up(){const S=this.st;if(S.md!=="ch")return;const a=S.pl[S.i],b=S.pl[S.i+1],d=this.dist(S.p||0),to=a.x+d;S.md="fly";S.u=0;S.fx={x0:a.x,y0:this.ptop(a),x1:to,y1:this.ptop(b),b};RMK.sfx("lnjump");const e=(to-b.x)/(S.L*.36)/(S.fv>0?1.7:1);S.e=e;S.q=Math.abs(e)<.24?"p":Math.abs(e)<.62?"g":Math.abs(e)<1.05?"h":"f";if(S.q!=="f"&&S.q!=="h")S.fx.x1=b.x+(S.q==="p"?0:(to-b.x)*.5);},
 add(n,q){const S=this.st;S.sc+=this.pts(n);this.feed(q==="k"?"p":q==="e"?"g":q==="m"?"g":q,q==="m"?.3:1);S.N[q]=(S.N[q]||0)+1;const e=document.getElementById("lnS");if(e)e.textContent=Math.round(S.sc);},
 land(){const S=this.st,b=S.fx.b,X=S.lx,Y=S.fx.y1;S.x=S.fx.x1;S.y=Y;
  S.fu=0;if(S.q==="f"){this.feed("m");S.md="fall";S.u=0;S.c=0;S.glow=0;RMK.sfx("lnslip");RMK.pop(this,X,S.H*.3,S.e<0?"太近了！":"太远了！","m");return;}
  S.i++;this.addP();this.mile();RMK.sfx("lnland");
  if(S.q==="h"){this.feed("m",.6);S.md="hang";S.u=0;S.c=0;S.glow=0;S.x=b.x;RMK.sfx("lnslip");RMK.pop(this,X,S.H*.3,"尾巴滑了！","m big");return;}
  if(S.fv>0){S.cr.push({x:S.W*(.15+Math.random()*.7),y:S.H*(.12+Math.random()*.25),t:.02});RMK.burst(S,X,Y-S.L*.6,14,["#ffd34d","#fff3b8","#e8a23a"],260,520,.8,8);}S.md="st";S.u=0;S.x=b.x+(S.q==="p"?0:S.e*S.L*.1);
  if(S.q==="p"){S.c++;b.bl=1;this.add(3+Math.min(3,Math.floor(S.c/2)),"p");RMK.pop(this,X,S.H*.3,S.c>1?`正中央 ×${S.c}`:"正中央！","p");RMK.sfx("whrise"+Math.min(8,S.c));RMK.burst(S,X,Y,18,["#ff9ac0","#ffd3e4","#ffd34d"],230,300,.8,7);
   if(S.c===5){S.glow=1;RMK.pop(this,S.W/2,S.H*.2,"狮子亮眼了！","p big");RMK.sfx("lnroar");}
   else if(S.c%3===0)S.knee=1;}
  else{S.c=0;S.glow=0;this.add(2,"g");RMK.pop(this,X,S.H*.3,"抓住了！","g");RMK.burst(S,X,Y,6,["#ffd34d","#fff"],150,300,.5,5);}
  if(b.it&&b.it<2){b.it=2;S.eat=.7;this.add(this.is("feast")?2:4,"e");RMK.sfx("lneat");RMK.pop(this,X+S.L*.5,S.H*.42,"咬到生菜！","p");RMK.burst(S,X+S.L*.4,Y-S.L*.5,16,["#7dd84a","#bdf08a","#fff"],220,500,.7,6);}
  /* three in the middle in a row: a flying knee that sails over the next one */
  if(S.knee&&S.md==="st"){S.knee=0;const c=S.pl[S.i+2]||(this.addP(),S.pl[S.i+2]);S.md="fly";S.u=0;S.kn=1;S.fx={x0:S.x,y0:Y,x1:c.x,y1:this.ptop(c),b:c};S.q="k";RMK.pop(this,S.W/2,S.H*.22,"飞膝越桩！","p big");RMK.sfx("lnroar");RMK.sfx("lnjump");}},
 step(dt,now){const S=this.st;this.frame(dt);if(!S.pl){this.geo();S.pl=[];for(let i=0;i<5;i++)this.addP();S.i=0;S.x=0;S.y=this.ptop(S.pl[0]);S.md="st";S.cam=0;S.cr=[];S.u=0;}
  S.cam+=(S.x-S.cam)*Math.min(1,dt*7);S.eat=Math.max(0,(S.eat||0)-dt);S.blink-=dt;if(!(S.blink>-.14))S.blink=1.5+Math.random()*2.5;
  for(const c of S.cr){c.t-=dt;if(c.t<=0&&!c.d){c.d=1;RMK.sfx("lncrack");RMK.punch(this,.5);RMK.burst(S,c.x,c.y,26,["#ff5a3a","#ffd34d","#fff","#ff9a4a"],300,420,.7,7);}}
  if(S.phase==="out"){S.y+=(S.fy-S.y)*Math.min(1,dt*6);return;}if(S.phase!=="play")return;
  /* a swaying pole stands still once the lion is in the air: what you saw when you let go is what counts */
  if(this.sway()&&(S.md==="st"||S.md==="ch")){const n=S.pl[S.i+1];if(n)n.x=n.x0+Math.sin(S.t*2.3+S.i*1.7)*S.L*(this.is("sway")?.27:Math.min(.24,.1+(S.i-15)*.01));}
  if(this.fuse()&&S.i>0&&(S.md==="st"||S.md==="ch")){S.fu=(S.fu||0)+dt;if(S.fu>this.ft()){S.fu=0;S.md="fall";S.u=0;S.c=0;S.glow=0;S.hold=null;this.feed("m");RMK.sfx("lncrack");RMK.sfx("lnslip");RMK.pop(this,S.lx,S.H*.3,"轰！尾巴焦了","m big");RMK.burst(S,S.lx-S.L*.3,S.y-S.L*.3,30,["#ff5a3a","#ffd34d","#fff"],340,420,.7,8);}}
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
  if(md==="hang"){const bx=X-L*.42,by=Y-L*.15,u=Math.min(1,S.u/.62),R=L*(.62-.36*u),on=Math.abs(S.u-.62)<.2;for(const [rr,cc,s] of [[L*.26,"#ffd34d",7],[R,on?"#fff":"#ff9ac0",8]])for(let i=0;i<18;i++){const a=i/18*6.283;fvR(x,bx+Math.cos(a)*rr-s/2-1,by+Math.sin(a)*rr-s/2-1,s+2,s+2,"#120c22");fvR(x,bx+Math.cos(a)*rr-s/2,by+Math.sin(a)*rr-s/2,s,s,cc);}fvT(x,on?"点！":"尾巴…",bx,by+6,on?24:18,on?"#ffd34d":"#fff");}
  if((S.phase==="out"&&S.out>.5||S.phase==="end")&&S.star){const sx=X+L*.232;for(let i=0;i<3;i++)fvT(x,"旺",sx,Y-L*(.345-i*.115),L*.105,"#ffd34d");}
  /* a plum branch that opens one stage for every good landing in a row */
  if(S.phase==="play"){const k=Math.min(3,Math.floor((S.c||0)/1.5));fvI(x,LNI,k,3,W-L*.24-6,L*.26,L*.44*(1+(S.c?Math.sin(now/200)*.03:0)));}
  if(S.phase==="out"||S.phase==="end"){if(S.star)fvRain(S,x,W,H,S.dt||.016,60,["#ff5a3a","#ffd34d","#ff9ac0","#fff3b8"]);for(const k of S.cr)if(!k.d)fvI(x,LNI,1,2,k.x,k.y,L*.5,{r:Math.sin(now/60)*.08});}
  RMK.parts(S,x,S.dt||.016);}});

/* ---------- a show bout with Hong: the real ring, two rounds, nothing written into anybody's record ---------- */
TIER.evcny={name:"春节表演赛",win:0,lose:0,rep:0,off:1};TIER_BG.evcny="bg_fair_fest.webp";
const CN_OP="q_cny_hong";
UPG_MODAL.fevhong=()=>{setTimeout(()=>{const e=document.querySelector(".fvp");if(e)fvFaces(e);},20);return `<h2>谁来和阿凤打？</h2><p class="center meta">表演赛 2 回合 · 不计战绩，不增加疲劳</p><div class="fvp">${roster(G).filter(f=>THAI_IDS.includes(f.id)||f.id==="prod_B"||f.id==="pailin").map(f=>`<button data-act="fevhong" data-v="${f.id}" ${f.injury?"disabled":""}><img src="${ASSET}${fvPic(f.id,"cny")}" alt=""><b>${esc(f.name)}</b><small>${f.injury?"养伤中":`战力 ${ovrDisp(f)}`}</small></button>`).join("")}</div>`;};
const ovrDisp=f=>Math.round(typeof power==="function"?power(f):ovr(f.a));
let CN_CB=null;
/* L.hl: how often she has lost; she trains in between */
function cnHong(id,fx){const f=G.F[id];if(!f)return;const lv=Math.min(6,(fevOf(G,"cny")||{}).hl||0),t=clamp(ovr(f.a)-.6+lv*.35,4,22),rng=mulberry32((G.seed||1)^todayStr().length*97+(G.week||1)*31),a={};for(const [k] of ATTRS)a[k]=clamp(t+(({foot:1.4,kick:1.2,comp:.6,power:-1.2,clinch:-1})[k]||0)+(rng()-.5),3,19.5);const d=t-ovr(a);for(const [k] of ATTRS)a[k]=clamp(a[k]+d,3,19.5);
 const o=baseFighter(CN_OP,{name:"阿凤",full:"阿凤（青凤舞狮团）",div:"X",camp:"quest",color:"#e0a02c",potential:t+2,a});Object.assign(o,{sprite:"hong",fstyle:"counter",rgLocal:1,nlsk:[{id:"cn_pole",name:"梅花桩踢",k:"atk",w:"kick",r:1}],lvl:f.lvl||3,fatigue:0,morale:80});G.F[CN_OP]=o;syncFighterAges(G);
 const L0=fevOf(G,"cny"),old=f.outfit,ft=f.fatigue;L0.of=[[id,old||null]];f.__ladFx=fx||null;f.outfit="cny";UI.modal=null;evTrack("fest_game",{k:"cny",a:"hong",g:"hong",lead:id});const end=()=>{const w=LASTF&&LASTF.result&&LASTF.result.win;evTrack("fest_game_end",{k:"cny",a:"hong",g:"hong",lead:id,win:w||"?",star:w==="A"?3:w==="D"?2:1});delete G.F[CN_OP];f.outfit=old;f.fatigue=ft;delete L0.of;delete f.__ladFx;if(w==="A")L0.hl=(L0.hl||0)+1;save();const cb=CN_CB;CN_CB=null;if(w==="A")L0.beat=1;cnAfter(w,id,()=>cb&&cb({star:w==="A"?3:w==="D"?2:1,sc:0,win:w}));};
 openFight2({id:"bcny"+Date.now(),a:id,b:CN_OP,week:G.week,tier:"evcny",rounds:2,ev:1,waiDone:true,bg:"bg_fair_fest.webp"},end);beginFight(false);}
function cnAfter(w,id,done){const L=fevOf(G,"cny"),n=(L.runs.hong||0),H=(t,s)=>({n:"npc",who:"阿凤",img:"hong"+(s?"_smile":""),t});const W=[["这样的腿要是来我们团，我让你上最高的桩","阿凤抛来一个橘子"],["又输了……好，明年我又有理由来了","阿凤笑得比鼓还响"]],E=[["你的拳脚有劲，但脚步还沉。上桩练练再来","阿凤递来一个橘子，又指了指梅花桩"],["这次算我赢，下次可不一定。我看得出来，你开始读懂我的节奏了","明明赢了，阿凤还是重新系了鞋带"]],P=(w==="A"?W:E)[n%2];
 playScene([{n:"nar",t:w==="A"?`${NM(id)}赢了！整条街的狮鼓都响了起来`:w==="D"?"裁判同时举起两人的手，鞭炮刚好响起":"阿凤赢了，但观众为两边都鼓了掌"},H(P[0],w==="A"),{n:"nar",t:P[1]}],done,{bg:"cnypoles",look:"cny"});}
/* fest_gang.js: the envelope before the bout */

/* ---------- the story ---------- */
const cnG=(id,t,f)=>({n:id,f:f||"happy",l:"cny",t}),cnN=(t,o)=>({n:"nar",t,...(o||{})}),cnH=(t,s)=>({n:"npc",who:"阿凤",img:"hong"+(s?"_smile":""),t}),cnC=t=>({n:"coach",l:"cny",t}),cnT=t=>({n:"npc",who:"芭蕉娘娘",img:"tani_cny",t}),cnTr=(id,t,f)=>({n:id,f:f||"happy",l:"train",t});
const cnEnv=G=>{const R=roster(G).filter(f=>f.canon),n=R.length,go=(per,m,say)=>({t:`${say[0]} · 每人 ฿${per.toLocaleString()} (共 ฿${(per*n).toLocaleString()} · 士气 +${m})`,ok:G.cash>=per*n,fx:G=>{const L=fevOf(G,"cny");if(L&&!L.env){L.env=per;evTrack("fest_envelope",{per,n,sum:per*n});G.cash-=per*n;for(const f of R)f.morale=clamp((f.morale==null?60:f.morale)+m,0,100);}},then:say[1]});
 return [go(200,5,["普通红包",[cnN("红包薄薄的，但大家都用双手接过"),cnG("ploy","两百……我要裱起来","happy"),cnC("师傅的是空的，里面有张纸条：“先欠着”")]]),go(1000,9,["金边红包",[cnN("五个红包同时撕开，然后安静了一秒"),cnG("kati","我要一直留着不花！……花一半也行吧"),cnG("mali","茉莉已经全拿去买零食分给大家了～")]]),go(3000,14,["金龙红包",[cnN("红包厚得能自己立在桌上。珀洛伊拿起来掂了掂，又慢慢放下"),cnG("ploy","经理……先坐下，我们得谈谈账本","pout"),cnG("rin","不过今晚不谈，今晚先吃饭")]])].filter(o=>o.ok);};
FXG.reg("cny",{song:"rm_lion",fit:"cny",fitn:id=>({kati:"红唐装",mali:"青花瓷",rin:"翠竹青玉",ploy:"紫旗袍",fah:"金狮功夫装",prod_B:"墨绿莲花旗袍",pailin:"宝蓝仙鹤上衣"})[id]||"春节",two:["prod_B","pailin"],
 band:G=>[...THAI_IDS.filter(id=>G.F[id]).map(id=>({f:`${id}_cny_sheet.webp`})),...(fvIn(G,"prod_B")?[{f:"baiyok_cny_sheet.webp"}]:[]),...(fvIn(G,"pailin")?[{f:"pailin_cny_sheet.webp"}]:[]),{f:"hong_sheet.webp"}],
 track:[{at:3,t:"自选春节服装1套",pick:1,give:()=>({t:""})},{at:8,t:"✦20 和 ฿5,000",give:(G,L)=>{fvCash(G,5000);fvDust(G,20);return {t:"✦ 20 和 ฿5,000",nk:1};}},{at:13,t:"SR狮子卡",give:G=>fvCardGive(G,"fev_lion")},{at:18,t:"再得1套服装和 ✦40",pick:1,also:1,give:G=>fvDust(G,40)},
  {at:24,t:"全员服装和SSR卡",give:(G,L)=>{fvDress(G,L,THAI_IDS);/* theirs wait in the cabinet if they have not moved in yet; only shown once they have */const T=["prod_B","pailin"].filter(id=>!L.dress[id]);T.forEach(id=>L.dress[id]=1);L.pick=0;L.tani=1;L.twk=absWeek(G);return [fvCardGive(G,"fev_cny"),...T.filter(id=>fvIn(G,id)).map(id=>({t:`${NM(id)} · ${FXG.E.cny.fitn(id)}`,img:fvPic(id,"cny")}))];}}],
 acts:[{id:"lion",n:"桩上狮子",s:"能走几根桩？",img:"bg_cny_poles.webp",pos:"30% 50%",open:cb=>CNL.open(cb)},{id:"hong",n:"和阿凤打表演赛",s:"输了会变得更强再来",img:"npc_hong.webp",pos:"50% 6%",open:cb=>{CN_CB=cb;UI.modal={type:"fevhong"};render();}},{id:"gang",n:"大战头盔帮，夺回大鼓",s:"3 人小队 · 5 关",img:"npc_gang_group.webp",pos:"50% 4%",lock:(G,L)=>L.seen.b?"":"★ 8 开放",open:cb=>ggOpen(cb)}],
 scenes:{
  a:{n:"没有尾巴的狮子",bg:"cnypoles",look:"train",steps:G=>[
   cnN("春节前十天，河边的街道两旁挂满了红灯笼。今年市场邀请诗里猜拳馆来帮忙。"),
   cnTr("rin","根据行程，那天晚上有梅花桩舞狮。桩高两米半，一共九根。"),
   cnTr("kati","舞狮！我想看！是哪个团来表演呀？"),
   cnN("街头传来鼓声，一只狮子走来，停在大家面前。前半截威风凛凛，后半截拖在地上。"),
   cnTr("fah","这只狮子没有尾巴","surprised"),
   cnN("舞狮头的人摘下狮头，是个神情坚毅的女人。她鞠了一躬。"),
   cnH("我叫阿凤，是凤凰狮团的团长。让你们看到这副样子，不好意思。"),
   cnH("我的狮尾昨天辞职去卖奶茶了。现在整个团，只剩我一个人。"),
   cnTr("mali","就你一个人……那活动那晚怎么办？","sad"),
   cnH("一只狮子要两个人。狮头是眼睛，狮尾是腿。没有狮尾，就只能取消。"),
   cnTr("ploy","取消了的话，你们团怎么办？"),
   cnH("那就关了。……这个团是我阿公创立的，六十年了。我大概就是最后一个了。"),
   cnN("没有人说话，只有灯笼轻轻碰在一起的声音。"),
   cnTr("kati","我来帮忙！让我当狮头吧，我很会跳的！"),
   cnH("你来当狮头，我就能去打鼓了。……可是狮尾呢？谁来当？"),
   cnN("大家慢慢地转过头，看向珐。"),
   cnTr("fah","看什么看，珐才不当任何人的屁股。","pout"),
   cnTr("rin","狮尾要腿力强、平衡好，还要能举起前面的人。拳馆里三样都符合的，只有一个。"),
   cnTr("fah","……夸我也没用。","flustered"),
   cnTr("kati","珐～ 来当我的尾巴嘛！后面要是换成别人，我不敢跳。"),
   cnN("珐沉默了三秒。对珐来说，这已经很久了。"),
   cnTr("fah","……就今年一次哦。"),
   cnN("五分钟后，狮头拐向橘子摊，狮尾拐向年糕摊。狮子越拉越长，布都绷紧了。",{cg:"ssr_cny_lion"}),
   cnTr("rin","长度增加了六十厘米","surprised"),
   cnTr("ploy","布钱谁出？","angry"),
   cnH("……我开始明白前一个人为什么跑去卖奶茶了。"),
   {n:"coach",t:"听起来跟泰拳一样嘛。眼睛看到了，腿也得一起跟上。"},
   cnH("相同的是，一走神就会倒。……好，到活动那天为止，我每天傍晚来教你们。",1),
   ...(fvIn(G,"prod_B")?[{n:"prod_B",l:"casual",t:"你走了九步，然后甩了两次头。……我看一遍就记住了，等下把动作画给卡蒂。"}]:[]),
   ...(fvIn(G,"pailin")?[{n:"pailin",l:"casual",t:"从两米半摔下来，会痛，但不会死。我算过了。……我去找垫子，把整条街都铺满。"},cnTr("ploy","都算完了还在担心啊，姐姐。")]:[]),
   cnH("有谁想跟我过过招，随时欢迎。我已经很久没有真正跟人打过了。"),
   {choice:[{t:"“这活儿我们馆接了。”",then:[cnH("谢谢。……报酬是两箱橘子，我只有这些了。",1),cnTr("mali","橘子好吃～ 茉莉代表拳馆收下了。")]},{t:"“先让我看看合约。”",nk:1,then:[cnTr("ploy","说得对。"),cnH("合同只有一条：谁掉下来，都由我负责。",1),cnTr("ploy","……比想的好")]}]},
   cnN("那天晚上，九根梅花桩立在了拳馆院子中央。卡蒂爬上第一根站着，珐爬上第二根躺着。")]},
  b:{n:"鼓去哪儿了",at:8,bg:"cnypoles",look:"train",steps:G=>[
   cnN("离活动还有三天。练习结束后，卡蒂坐在最高的桩上晃着腿，珐像猫一样趴在旁边那根上。"),
   cnTr("kati","珐，你不是说不当任何人的尾巴吗？结果每天练习都来了嘛。"),
   cnTr("fah","里面很黑，什么都看不见，只听得到鼓声，还有卡蒂的呼吸声。"),
   cnTr("fah","一开始珐不喜欢，不知道要往哪里走，只能相信前面的人。"),
   cnTr("kati","那现在呢？"),
   cnTr("fah","卡蒂要跳之前，会先屏一下气，每次都是。所以珐才跟得上。"),
   cnTr("kati","真的吗！我自己都没发现！……等等，那比赛的时候，对手不也会知道吗！","surprised"),
   cnTr("fah","那当然了，你也去重新练练呼吸吧。"),
   cnH("我当了十年狮头，从来没有哪个狮尾告诉过我，我是怎么呼吸的。",1),
   cnH("你们两个，已经准备好了。",1),
   cnN("就在这时，市场门口传来摩托车的声音。阿黛姨气喘吁吁地跑了进来。"),
   {n:"npc",who:"阿黛姨",t:"糟了糟了！头盔帮把阿凤的鼓整个搬走了！"},
   cnH("鼓……是阿公的那面鼓吗？"),
   cnN("阿凤没有哭，只是站着不动，两只手里还握着鼓槌。"),
   {n:"npc",who:"金盔老大",t:"想要回去？大过年的，总得交点噪音费吧！老子在街尾等着！"},
   cnTr("ploy","噪音费？……行，我用拳头付。","angry"),
   {n:"coach",t:"他们在街上设了五道关。想拿到鼓，就得全部打倒。"},
   cnTr("rin","一个人肯定不行。要组队去，轮流上场。"),
   {n:"npc",who:"阿黛姨",t:"把阿姨的红包带上，每一包都装了好东西。过一关，就拆一包啊，孩子！"},
   cnH("……你们不用为我做到这个地步的。"),
   cnTr("fah","没有鼓的狮子，不过是一块布。珐可不是来给一块布当尾巴的。"),
   cnTr("kati","走，去把阿公的鼓抢回来！"),
   {choice:[{t:"“整个拳馆一起去。”",then:[cnN("阿凤低下头，把鼓槌摆正，花的时间比平时久。"),cnH("……谢谢",1)]},{t:"“报酬涨到三箱橘子了。”",then:[cnN("阿凤眼睛还红着，却笑了出来。"),cnH("四箱也行！",1)]}]}]},
  g0:{n:"第一关",hid:1,bg:"cnypoles",look:"train",steps:G=>[
   {n:"npc",who:"金盔老大",t:"还真来了！喂，谁去招呼一下客人！"},
   {n:"coach",t:"听好了，一个一个上。下来休息的人会恢复体力。风格要是接得上，一上场就能先来一记换手重击。"}]},
  g1:{n:"阿公的鼓",bg:"cnypoles",look:"train",steps:G=>[
   cnN("金盔老大瘫坐在鼓旁边，头盔歪到了一边。"),
   {n:"npc",who:"金盔老大",t:"拿走拿走！重得要命，又不会敲，老子腰疼了两天了！"},
   cnN("阿凤慢慢抚过鼓面，然后轻轻敲了一下。声音传遍了整条街。"),
   cnH("阿公说过，这面鼓不是敲给观众听的，是要让狮子里面的人知道，外面还有人陪着。"),
   cnTr("fah","……那天晚上你可要敲大声点，里面很黑的。"),
   cnTr("kati","我和珐每一步都会听见的！"),
   cnH("嗯，我会一直敲到手断掉为止。",1),
   cnTr("mali","别敲坏了呀～ 明年谁来打呢？"),
   cnN("听到“明年”两个字，阿凤愣了一下，然后笑了。")]},
  c:{n:"团圆饭桌",at:24,bg:"cnypoles",look:"cny",steps:G=>[
   cnN("春节之夜，河边的街上挤得看不见地面。九根梅花桩一字排开，立在上百盏红灯笼下。"),
   cnH("不管发生什么，听我的鼓声。我就在这里。"),
   cnG("kati","珐，准备好了吗？"),
   cnG("fah","不用问，你呼吸就行。"),
   cnN("第一根，第三根，第五根……两个人变成了一只狮子，再也没有人看得出中间的接缝。",{show:[]}),
   cnN("最后一根桩最远。鼓声停了，整条街安静下来。卡蒂屏住呼吸，珐就知道了。"),
   cnN("珐把卡蒂高高举起，狮子在灯笼的光里直起身来，稳稳咬住了桩顶的红包。",{cg:"ssr_cny_lion"}),
   {fx:()=>{RMK.sfx("lncrack");setTimeout(()=>RMK.sfx("lncrack"),260);setTimeout(()=>RMK.sfx("lnroar"),420);}},
   cnN("有那么一秒，什么声音都没有。接着，整条街的鞭炮同时响了起来。"),
   cnG("kati","珐！刚才我在空中飘了好久好久！"),
   cnG("fah","重死了……不过，挺好的。"),
   cnN("阿凤放下鼓槌，两只手都在抖。她向两人鞠了一躬，比第一次见面时鞠得更低。"),
   cnH("六十年了……阿公大概从没见过哪只狮子吵架吵得这么凶，还能走到最后一根桩。",1),
   cnG("fah","明年珐当狮头哦"),
   cnG("kati","好！那我当尾巴，我会跟珐往同一个方向走……大部分时候。"),
   cnN("活动结束后，拳馆早早关了门。大家把所有的桌子拖来，拼成一张长桌。椅子不够，就拿训练垫来坐。",{bg:"cnytable",show:[]}),
   cnC("今晚只有一条规矩：不许提体重"),
   cnG("rin","我列了吉祥菜的清单。鱼代表年年有余，面条代表长寿。"),
   cnG("ploy","那这三盘脆皮猪肉是什么寓意？"),
   cnG("rin","意思是卡蒂点的"),
   cnH("那我先走了。今晚是一家人团圆的日子，不打扰你们。"),
   cnG("mali","那阿凤姐要去哪里吃饭呢？"),
   cnH("在车里吃泡面。都六年了，习惯了。",1),
   cnN("没有人说话。珐拖来一块训练垫，放在自己旁边，轻轻拍了两下。"),
   cnG("fah","不知道该跟谁吃饭的人，就坐这一块。珐早就坐过了，挺不错的。"),
   cnN("阿凤站了很久，然后脱掉鞋子，走进来坐下。"),
   ...(fvIn(G,"pailin")?[{n:"pailin",l:"cny",t:"刚才爸爸打电话来，问我今晚跟谁吃饭。我说……在家里吃。"},cnG("ploy","……姐姐你是这么回答的？","flustered"),{n:"pailin",l:"cny",t:"珀洛伊就在这里啊，不然要我怎么说？"}]:[]),
   ...(fvIn(G,"prod_B")?[{n:"prod_B",l:"cny",t:"以前在老拳馆，每顿饭都有人替我盛。今晚我可以自己选……每样看起来都好吃，我选不出来。"},cnG("mali","那就每样都拿一点点嘛～")]:[]),
   ...(fvIn(G,"baibua")?[{n:"baibua",l:"casual",t:"我带了青辣椒酱来。不知道跟年糕搭不搭……"}]:[]),
   ...(fvIn(G,"tabtim")?[{n:"tabtim",l:"casual",t:"我就喜欢这种长桌！吃饭嘛，人越多越香！"}]:[]),
   ...(fvIn(G,"chaba")?[{n:"chaba",l:"casual",t:"……那条鱼，我片的。香。"}]:[]),
   ...(fvIn(G,"alicia")?[{n:"alicia",l:"casual",t:"今晚关机，不直播，No filter. ……那块脆皮猪肉可以给我吗？"}]:[]),
   ...(kdTani(G)?[cnT("妾身也坐。不是饿了，是香火味把我唤来的"),cnG("mali","要吃年糕吗～ 是用芭蕉叶包的哦"),cnT("……芭蕉叶。你们可知道，那是妾身的亲戚")]:[]),
   cnN("到了发红包的时间，所有人同时看向同一个方向，比跳桩时还整齐",{cg:"ssr_cny_table"}),
   {choiceFn:G=>{const L=fevOf(G,"cny");return L&&L.env?[{t:"再发一次今年的红包（心意）",then:[cnN("大家都还记得今年的红包")]}]:[...cnEnv(G),{t:"改送祝福语 · 免费",fx:()=>evTrack("fest_envelope",{per:0,n:0,sum:0}),then:[cnN("大家都体谅地慢慢点头，珀洛伊体谅得最少"),cnG("kati","那我也回祝一句！祝经理明年之前发大财！")]}];}},
   cnH("这是我的，送给整个拳馆。……是我们团的牌子，昨晚我又刻了几笔。",1),
   cnN("还是阿公那块旧木牌，上面多刻了名字：狮头，卡蒂；狮尾，珐；鼓，阿凤。接着是拳馆里每一个人的名字，刻满了整块板。"),
   cnG("fah","……尾巴也有名字，字跟狮头的一样大。","flustered"),
   cnH("我以为自己是最后一个团员。其实，只是还没找到剩下的人而已。"),
   cnC("明年再来啊。桩子不用搬回去了，就放在这儿。"),
   cnN("河边响起了最后一串鞭炮。狮子躺在长桌旁边，有头也有尾，就像今晚的每一个人。")]}}});
