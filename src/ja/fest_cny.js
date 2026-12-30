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
const CNL=fxGame("fxcny1",{name:"梅花柱の獅子",song:"rm_lion",go:"ドン、チャン！",end:1,need:[40,120,260],win:"福、福、福！",ok:"お尻もついてきてる",lose:"頭は左へ、お尻は右へ",outT:3.4,T0:42,fg:[.125,.05,.2],cuts:["kati","fah"],cut:i=>i+"_cny.webp",sheet:i=>i+"_cny_sheet.webp",rv:["ホン",480],
 tw:[{id:"sway",n:"ゆれる柱",s:"足場が左右に動く。見きわめて跳ぼう"},{id:"fuse",n:"お尻に爆竹",s:"同じ柱に長くいると、爆竹が鳴る！"},{id:"feast",n:"レタスだらけ",s:"柱ふたつごとに、かぶりつける"}],
 say:{w:[["fah","お尻はまちがえない。まちがえるのは頭"],["kati","ぜんぶの柱に乗れた！ まだ息してない"]],o:[["fah","曲がるなら先に言ってよ"],["kati","ファーの文句、太鼓よりうるさい。"]],l:[["kati","カティは三つ数えるのに、ファーは二つなの。"],["fah","この中、暗いし、ソムタムのにおいがする"]]},img:["bg_cny_poles.webp","lion_sheet.webp",LNI]});
/* no clock (Man, 30 Dec): it goes on, faster and faster, until the lion has come down three times. From pole 15 the next pole sways, from pole 30 a fuse burns */
fvAdd(CNL,{
 tip:()=>"弧が次のクッションに届くまで<b>長押し</b>、そこで<b>はなす</b><br>お尻が落ちたら、もう一度タップ！",
 hud(){const S=this.st;RMK.hud(this,`<span class="sp">${this.hearts()}</span><small>柱 <b id="lnN">${S.i||0}</b></small><b class="fxsc" id="lnS">${Math.round(S.sc||0)}</b>`);},
 res(){return `<span>到達 ${this.st.i}本</span>`;},
 ft(){return Math.max(1.35,2.5-this.st.i*.02);},
 sway(){return this.is("sway")||this.st.i>=15;},fuse(){return this.is("fuse")||this.st.i>=30;},
 /* every ten poles a word and more speed; every fifteen a heart back */
 mile(){const S=this.st,e=document.getElementById("lnN");if(e)e.textContent=S.i;const m=Math.floor(S.i/10);if(m>(S.ml||0)){S.ml=m;RMK.pop(this,S.W/2,S.H*.16,S.i>=30&&m===3?"お尻に爆竹！":m===2?"柱がゆれはじめた！":`${m*10}本！ もっと速くなる`,"p big");RMK.sfx("lnroar");RMK.sfx("rgrush");}const h=Math.floor(S.i/15);if(h>(S.hl||0)){S.hl=h;this.heal();}},
 keys(){RMK.ctl(this,`<button class="btn primary" data-kd="0">長押しして、はなす</button>`);},
 geo(){const S=this.st,W=S.W||360,H=S.H||520;S.L=Math.min(W*.42,H*.33,230);S.Z=Math.min(H*.46,300);S.gy=H*.985;S.lx=W*(W>H*1.2?.22:.27);S.mx=Math.min(W*.6,S.L*2.1);S.mn=S.L*1.12;},
 ptop(p){const S=this.st;return S.gy-S.Z*(.965-LN_TOP[p.k]);},
 addP(){const S=this.st,l=S.pl[S.pl.length-1],n=S.pl.length,hard=Math.min(1,n/18);const g=S.mn+(S.mx-S.mn)*(n<3?.35:Math.random()*(.55+.45*hard)),k=n<2?1:[0,1,1,2][Math.floor(Math.random()*4)];const x0=(l?l.x0:0)+(l?g:0);S.pl.push({x:x0,x0,k,it:this.is("feast")?n>1&&n%2===0?1:0:n>2&&n%5===0?1:0,bl:0});},
 start(){this.geo();const S=this.st;Object.assign(S,{pl:[],i:0,x:0,y:0,md:"st",u:0,ch:null,c:0,cam:0,eat:0,glow:0,hang:0,blink:2,cr:[],fin:0,knee:0,tk:0,fu:0,ml:0,hl:0});for(let i=0;i<5;i++)this.addP();S.y=this.ptop(S.pl[0]);},
 dist(p){const S=this.st;return S.mn*.62+(S.mx*1.2-S.mn*.62)*p;},
 touch(){this.key("0");if(this.st)this.st.hold="0";},
 key(){const S=this.st;if(S.fin)return;if(S.md==="hang"){const d=Math.abs(S.u-.62);if(d<.2){S.md="st";S.u=0;this.add(1,"m");RMK.pop(this,S.lx,S.H*.3,"引っぱり上げた！","p");RMK.sfx("whrise4");RMK.sfx("lnland");}else{RMK.sfx("lnslip");S.u=Math.min(S.u+.12,1.2);}return;}
  if(S.md==="st"){S.md="ch";S.u=0;S.tk=0;}},
 up(){const S=this.st;if(S.md!=="ch")return;const a=S.pl[S.i],b=S.pl[S.i+1],d=this.dist(S.p||0),to=a.x+d;S.md="fly";S.u=0;S.fx={x0:a.x,y0:this.ptop(a),x1:to,y1:this.ptop(b),b};RMK.sfx("lnjump");const e=(to-b.x)/(S.L*.36)/(S.fv>0?1.7:1);S.e=e;S.q=Math.abs(e)<.24?"p":Math.abs(e)<.62?"g":Math.abs(e)<1.05?"h":"f";if(S.q!=="f"&&S.q!=="h")S.fx.x1=b.x+(S.q==="p"?0:(to-b.x)*.5);},
 add(n,q){const S=this.st;S.sc+=this.pts(n);this.feed(q==="k"?"p":q==="e"?"g":q==="m"?"g":q,q==="m"?.3:1);S.N[q]=(S.N[q]||0)+1;const e=document.getElementById("lnS");if(e)e.textContent=Math.round(S.sc);},
 land(){const S=this.st,b=S.fx.b,X=S.lx,Y=S.fx.y1;S.x=S.fx.x1;S.y=Y;
  S.fu=0;if(S.q==="f"){this.feed("m");S.md="fall";S.u=0;S.c=0;S.glow=0;RMK.sfx("lnslip");RMK.pop(this,X,S.H*.3,S.e<0?"足りない！":"行きすぎ！","m");return;}
  S.i++;this.addP();this.mile();RMK.sfx("lnland");
  if(S.q==="h"){this.feed("m",.6);S.md="hang";S.u=0;S.c=0;S.glow=0;S.x=b.x;RMK.sfx("lnslip");RMK.pop(this,X,S.H*.3,"お尻が落ちた！","m big");return;}
  if(S.fv>0){S.cr.push({x:S.W*(.15+Math.random()*.7),y:S.H*(.12+Math.random()*.25),t:.02});RMK.burst(S,X,Y-S.L*.6,14,["#ffd34d","#fff3b8","#e8a23a"],260,520,.8,8);}S.md="st";S.u=0;S.x=b.x+(S.q==="p"?0:S.e*S.L*.1);
  if(S.q==="p"){S.c++;b.bl=1;this.add(3+Math.min(3,Math.floor(S.c/2)),"p");RMK.pop(this,X,S.H*.3,S.c>1?`ど真ん中 ×${S.c}`:"ど真ん中！","p");RMK.sfx("whrise"+Math.min(8,S.c));RMK.burst(S,X,Y,18,["#ff9ac0","#ffd3e4","#ffd34d"],230,300,.8,7);
   if(S.c===5){S.glow=1;RMK.pop(this,S.W/2,S.H*.2,"獅子の目が光った！","p big");RMK.sfx("lnroar");}
   else if(S.c%3===0)S.knee=1;}
  else{S.c=0;S.glow=0;this.add(2,"g");RMK.pop(this,X,S.H*.3,"しがみついた！","g");RMK.burst(S,X,Y,6,["#ffd34d","#fff"],150,300,.5,5);}
  if(b.it&&b.it<2){b.it=2;S.eat=.7;this.add(this.is("feast")?2:4,"e");RMK.sfx("lneat");RMK.pop(this,X+S.L*.5,S.H*.42,"レタスをがぶり！","p");RMK.burst(S,X+S.L*.4,Y-S.L*.5,16,["#7dd84a","#bdf08a","#fff"],220,500,.7,6);}
  /* three in the middle in a row: a flying knee that sails over the next one */
  if(S.knee&&S.md==="st"){S.knee=0;const c=S.pl[S.i+2]||(this.addP(),S.pl[S.i+2]);S.md="fly";S.u=0;S.kn=1;S.fx={x0:S.x,y0:Y,x1:c.x,y1:this.ptop(c),b:c};S.q="k";RMK.pop(this,S.W/2,S.H*.22,"飛びヒザで柱を越えた！","p big");RMK.sfx("lnroar");RMK.sfx("lnjump");}},
 step(dt,now){const S=this.st;this.frame(dt);if(!S.pl){this.geo();S.pl=[];for(let i=0;i<5;i++)this.addP();S.i=0;S.x=0;S.y=this.ptop(S.pl[0]);S.md="st";S.cam=0;S.cr=[];S.u=0;}
  S.cam+=(S.x-S.cam)*Math.min(1,dt*7);S.eat=Math.max(0,(S.eat||0)-dt);S.blink-=dt;if(!(S.blink>-.14))S.blink=1.5+Math.random()*2.5;
  for(const c of S.cr){c.t-=dt;if(c.t<=0&&!c.d){c.d=1;RMK.sfx("lncrack");RMK.punch(this,.5);RMK.burst(S,c.x,c.y,26,["#ff5a3a","#ffd34d","#fff","#ff9a4a"],300,420,.7,7);}}
  if(S.phase==="out"){S.y+=(S.fy-S.y)*Math.min(1,dt*6);return;}if(S.phase!=="play")return;
  /* a swaying pole stands still once the lion is in the air: what you saw when you let go is what counts */
  if(this.sway()&&(S.md==="st"||S.md==="ch")){const n=S.pl[S.i+1];if(n)n.x=n.x0+Math.sin(S.t*2.3+S.i*1.7)*S.L*(this.is("sway")?.27:Math.min(.24,.1+(S.i-15)*.01));}
  if(this.fuse()&&S.i>0&&(S.md==="st"||S.md==="ch")){S.fu=(S.fu||0)+dt;if(S.fu>this.ft()){S.fu=0;S.md="fall";S.u=0;S.c=0;S.glow=0;S.hold=null;this.feed("m");RMK.sfx("lncrack");RMK.sfx("lnslip");RMK.pop(this,S.lx,S.H*.3,"ドカン！ お尻がこげた","m big");RMK.burst(S,S.lx-S.L*.3,S.y-S.L*.3,30,["#ff5a3a","#ffd34d","#fff"],340,420,.7,8);}}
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
  if(md==="hang"){const bx=X-L*.42,by=Y-L*.15,u=Math.min(1,S.u/.62),R=L*(.62-.36*u),on=Math.abs(S.u-.62)<.2;for(const [rr,cc,s] of [[L*.26,"#ffd34d",7],[R,on?"#fff":"#ff9ac0",8]])for(let i=0;i<18;i++){const a=i/18*6.283;fvR(x,bx+Math.cos(a)*rr-s/2-1,by+Math.sin(a)*rr-s/2-1,s+2,s+2,"#120c22");fvR(x,bx+Math.cos(a)*rr-s/2,by+Math.sin(a)*rr-s/2,s,s,cc);}fvT(x,on?"タップ！":"お尻…",bx,by+6,on?24:18,on?"#ffd34d":"#fff");}
  if((S.phase==="out"&&S.out>.5||S.phase==="end")&&S.star){const sx=X+L*.232;for(let i=0;i<3;i++)fvT(x,"福",sx,Y-L*(.345-i*.115),L*.105,"#ffd34d");}
  /* a plum branch that opens one stage for every good landing in a row */
  if(S.phase==="play"){const k=Math.min(3,Math.floor((S.c||0)/1.5));fvI(x,LNI,k,3,W-L*.24-6,L*.26,L*.44*(1+(S.c?Math.sin(now/200)*.03:0)));}
  if(S.phase==="out"||S.phase==="end"){if(S.star)fvRain(S,x,W,H,S.dt||.016,60,["#ff5a3a","#ffd34d","#ff9ac0","#fff3b8"]);for(const k of S.cr)if(!k.d)fvI(x,LNI,1,2,k.x,k.y,L*.5,{r:Math.sin(now/60)*.08});}
  RMK.parts(S,x,S.dt||.016);}});

/* ---------- a show bout with Hong: the real ring, two rounds, nothing written into anybody's record ---------- */
TIER.evcny={name:"旧正月エキシビション",win:0,lose:0,rep:0,off:1};TIER_BG.evcny="bg_fair_fest.webp";
const CN_OP="q_cny_hong";
UPG_MODAL.fevhong=()=>{setTimeout(()=>{const e=document.querySelector(".fvp");if(e)fvFaces(e);},20);return `<h2>ホンと戦うのは？</h2><p class="center meta">エキシビション2ラウンド · 戦績にも疲労にも影響なし</p><div class="fvp">${roster(G).filter(f=>THAI_IDS.includes(f.id)||f.id==="prod_B"||f.id==="pailin").map(f=>`<button data-act="fevhong" data-v="${f.id}" ${f.injury?"disabled":""}><img src="${ASSET}${fvPic(f.id,"cny")}" alt=""><b>${esc(f.name)}</b><small>${f.injury?"けがで休み":`パワー ${ovrDisp(f)}`}</small></button>`).join("")}</div>`;};
const ovrDisp=f=>Math.round(typeof power==="function"?power(f):ovr(f.a));
let CN_CB=null;
/* L.hl: how often she has lost; she trains in between */
function cnHong(id,fx){const f=G.F[id];if(!f)return;const lv=Math.min(6,(fevOf(G,"cny")||{}).hl||0),t=clamp(ovr(f.a)-.6+lv*.35,4,22),rng=mulberry32((G.seed||1)^todayStr().length*97+(G.week||1)*31),a={};for(const [k] of ATTRS)a[k]=clamp(t+(({foot:1.4,kick:1.2,comp:.6,power:-1.2,clinch:-1})[k]||0)+(rng()-.5),3,19.5);const d=t-ovr(a);for(const [k] of ATTRS)a[k]=clamp(a[k]+d,3,19.5);
 const o=baseFighter(CN_OP,{name:"ホン",full:"ホン（青鳳獅子舞団）",div:"X",camp:"quest",color:"#e0a02c",potential:t+2,a});Object.assign(o,{sprite:"hong",fstyle:"counter",rgLocal:1,nlsk:[{id:"cn_pole",name:"梅花柱蹴り",k:"atk",w:"kick",r:1}],lvl:f.lvl||3,fatigue:0,morale:80});G.F[CN_OP]=o;syncFighterAges(G);
 const L0=fevOf(G,"cny"),old=f.outfit,ft=f.fatigue;L0.of=[[id,old||null]];f.__ladFx=fx||null;f.outfit="cny";UI.modal=null;evTrack("fest_game",{k:"cny",a:"hong",g:"hong",lead:id});const end=()=>{const w=LASTF&&LASTF.result&&LASTF.result.win;evTrack("fest_game_end",{k:"cny",a:"hong",g:"hong",lead:id,win:w||"?",star:w==="A"?3:w==="D"?2:1});delete G.F[CN_OP];f.outfit=old;f.fatigue=ft;delete L0.of;delete f.__ladFx;if(w==="A")L0.hl=(L0.hl||0)+1;save();const cb=CN_CB;CN_CB=null;if(w==="A")L0.beat=1;cnAfter(w,id,()=>cb&&cb({star:w==="A"?3:w==="D"?2:1,sc:0,win:w}));};
 openFight2({id:"bcny"+Date.now(),a:id,b:CN_OP,week:G.week,tier:"evcny",rounds:2,ev:1,waiDone:true,bg:"bg_fair_fest.webp"},end);beginFight(false);}
function cnAfter(w,id,done){const L=fevOf(G,"cny"),n=(L.runs.hong||0),H=(t,s)=>({n:"npc",who:"ホン",img:"hong"+(s?"_smile":""),t});const W=[["その脚なら、うちの一座で一番高い柱に立たせるわ","ホンがみかんをひとつ放った"],["また負けた…いいわ。来年も来る理由ができた","ホンは太鼓より大きな声で笑った"]],E=[["力はある。でも足がまだ重い。柱に登ってから、また来て","ホンはみかんを渡し、梅花の柱を指さした"],["今回はわたしの勝ち。次はわからない。あなた、わたしの間合いを読みはじめてたでしょう","勝ったのに、ホンは靴ひもを結び直している"]],P=(w==="A"?W:E)[n%2];
 playScene([{n:"nar",t:w==="A"?`${NM(id)}の勝ち！ 獅子の太鼓が通りじゅうに鳴り響く`:w==="D"?"レフェリーが二人の手を同時に上げ、ちょうど爆竹が鳴った":"ホンの勝ち。でもお客さんは両方のコーナーに拍手を送った"},H(P[0],w==="A"),{n:"nar",t:P[1]}],done,{bg:"cnypoles",look:"cny"});}
/* fest_gang.js: the envelope before the bout */

/* ---------- the story ---------- */
const cnG=(id,t,f)=>({n:id,f:f||"happy",l:"cny",t}),cnN=(t,o)=>({n:"nar",t,...(o||{})}),cnH=(t,s)=>({n:"npc",who:"ホン",img:"hong"+(s?"_smile":""),t}),cnC=t=>({n:"coach",l:"cny",t}),cnT=t=>({n:"npc",who:"ナーン・ターニー",img:"tani_cny",t}),cnTr=(id,t,f)=>({n:id,f:f||"happy",l:"train",t});
const cnEnv=G=>{const R=roster(G).filter(f=>f.canon),n=R.length,go=(per,m,say)=>({t:`${say[0]} · 一人 ฿${per.toLocaleString()} (合計 ฿${(per*n).toLocaleString()} · 士気 +${m})`,ok:G.cash>=per*n,fx:G=>{const L=fevOf(G,"cny");if(L&&!L.env){L.env=per;evTrack("fest_envelope",{per,n,sum:per*n});G.cash-=per*n;for(const f of R)f.morale=clamp((f.morale==null?60:f.morale)+m,0,100);}},then:say[1]});
 return [go(200,5,["ふつうの赤い封筒",[cnN("ぺらぺらの封筒。それでもみんな両手で受けとった"),cnG("ploy","200バーツ…額に入れて飾っておくわ","happy"),cnC("ワシのは空じゃ。「ツケで」と書いた紙が入っとる")]]),go(1000,9,["金ふちの封筒",[cnN("五つの封筒が同時に破られ、一秒だけ静かになった"),cnG("kati","一生使いません！ …半分だけなら使ってもいいかな"),cnG("mali","マリはもう、みんなのお菓子を買っちゃいました～")]]),go(3000,14,["龍の封筒",[cnN("封筒が厚くて、テーブルにひとりで立った。プロイは手で重さを量り、そっと置いた"),cnG("ploy","マネージャー…座って。帳簿の話をしましょう","pout"),cnG("rin","でも今夜は、その話はなしです。まず食べましょう")]])].filter(o=>o.ok);};
FXG.reg("cny",{song:"rm_lion",fit:"cny",fitn:id=>({kati:"赤い立ち襟ジャケット",mali:"青花の白磁",rin:"翡翠の竹もよう",ploy:"紫のチャイナドレス",fah:"金獅子カンフー",prod_B:"緑の蓮のチーパオ",pailin:"青い鶴の上着"})[id]||"旧正月",two:["prod_B","pailin"],
 band:G=>[...THAI_IDS.filter(id=>G.F[id]).map(id=>({f:`${id}_cny_sheet.webp`})),...(fvIn(G,"prod_B")?[{f:"baiyok_cny_sheet.webp"}]:[]),...(fvIn(G,"pailin")?[{f:"pailin_cny_sheet.webp"}]:[]),{f:"hong_sheet.webp"}],
 track:[{at:3,t:"好きな旧正月衣装1着",pick:1,give:()=>({t:""})},{at:8,t:"✦20 と ฿5,000",give:(G,L)=>{fvCash(G,5000);fvDust(G,20);return {t:"✦ 20 と ฿5,000",nk:1};}},{at:13,t:"SRカード「獅子」",give:G=>fvCardGive(G,"fev_lion")},{at:18,t:"衣装もう1着と ✦40",pick:1,also:1,give:G=>fvDust(G,40)},
  {at:24,t:"全員の衣装とSSRカード",give:(G,L)=>{fvDress(G,L,THAI_IDS);/* theirs wait in the cabinet if they have not moved in yet; only shown once they have */const T=["prod_B","pailin"].filter(id=>!L.dress[id]);T.forEach(id=>L.dress[id]=1);L.pick=0;L.tani=1;L.twk=absWeek(G);return [fvCardGive(G,"fev_cny"),...T.filter(id=>fvIn(G,id)).map(id=>({t:`${NM(id)} · ${FXG.E.cny.fitn(id)}`,img:fvPic(id,"cny")}))];}}],
 acts:[{id:"lion",n:"柱の上の獅子",s:"何本まで行ける？",img:"bg_cny_poles.webp",pos:"30% 50%",open:cb=>CNL.open(cb)},{id:"hong",n:"ホンとエキシビション",s:"負けるたびに強くなって戻ってくる",img:"npc_hong.webp",pos:"50% 6%",open:cb=>{CN_CB=cb;UI.modal={type:"fevhong"};render();}},{id:"gang",n:"ヘルメット団から太鼓を取り返せ",s:"3人チーム・5関門",img:"npc_gang_group.webp",pos:"50% 4%",lock:(G,L)=>L.seen.b?"":"★8で開放",open:cb=>ggOpen(cb)}],
 scenes:{
  a:{n:"お尻のない獅子",bg:"cnypoles",look:"train",steps:G=>[
   cnN("春節の十日前。川沿いの通りの両側に赤い提灯がずらり。今年は市場から、シリチャイジムに手伝いの声がかかった。"),
   cnTr("rin","予定表によると、当日の夜は梅花樁の上で獅子舞があります。高さ二メートル半、九本です。"),
   cnTr("kati","獅子舞！ 見たいです！ どこの一座が来るんですか？"),
   cnN("通りの向こうから太鼓の音。一頭の獅子がやってきて、みんなの前で止まった。前半分は、とても立派。後ろ半分は、地面を引きずっている。"),
   cnTr("fah","この獅子にはお尻がない","surprised"),
   cnN("獅子の頭を外したのは、きりっとした女の人だった。ぺこりと一度、頭を下げる。"),
   cnH("私はホン。鳳凰獅子舞一座の座長です。みっともないところを見せて、ごめんなさい。"),
   cnH("お尻役は、きのうタピオカ屋をやるって辞めちゃって。今、一座には私ひとり。"),
   cnTr("mali","おひとりで…？ じゃあ、本番の夜は？","sad"),
   cnH("獅子は二人で一頭。頭が目で、お尻が足。お尻がいなければ、中止するしかない。"),
   cnTr("ploy","中止にしたら、一座はどうなるの？"),
   cnH("そしたら、おしまい。…六十年前におじいちゃんが作った一座なの。たぶん、私が最後のひとり。"),
   cnN("誰も何も言わない。提灯がふれ合う、小さな音だけがする。"),
   cnTr("kati","カティが手伝います！ 頭をやらせてください。跳ぶの、得意なんです！"),
   cnH("あなたが頭をやってくれるなら、私は太鼓に回れる。…でも、お尻は誰が？"),
   cnN("みんなが、ゆっくりとファーのほうを向いた。"),
   cnTr("fah","なんで見るの。ファーは誰のお尻にもならないよ。","pout"),
   cnTr("rin","お尻役に必要なのは、強い足、いいバランス、それから前の人を持ち上げる力です。ジムで三つそろっているのは、ひとりだけです。"),
   cnTr("fah","…ほめたって、なんにも出ないよ。","flustered"),
   cnTr("kati","ファー～、お尻やって！ 後ろがほかの人だと、こわくて跳べないよ。"),
   cnN("ファーが三秒だまった。ファーにしては、すごく長い。"),
   cnTr("fah","…今年だけだからね。"),
   cnN("五分後。頭はみかんの屋台へ、お尻はお餅の屋台へ。獅子はどんどん伸びて、布がぴんと張った。",{cg:"ssr_cny_lion"}),
   cnTr("rin","全長が60センチ伸びました","surprised"),
   cnTr("ploy","布代は誰が払うの","angry"),
   cnH("…前の人がタピオカ屋になった理由、わかってきたかも。"),
   {n:"coach",t:"ムエタイとそっくりだな。目が見たら、足もいっしょに動かなきゃならん。"},
   cnH("気を抜いたとたんに倒れるところは、同じね。…わかった。本番まで、毎日夕方に教える。",1),
   ...(fvIn(G,"prod_B")?[{n:"prod_B",l:"casual",t:"九歩歩いて、頭を二回振った。…一回見たから、もう覚えた。カティに動きを描いてあげる。"}]:[]),
   ...(fvIn(G,"pailin")?[{n:"pailin",l:"casual",t:"二メートル半から落ちても、痛いけど死にはしない。計算したわ。…通り全体に敷けるだけのマットを探してくる。"},cnTr("ploy","計算が終わっても、まだ心配なのね、お姉ちゃん。")]:[]),
   cnH("私と手合わせしたい人は、いつでもどうぞ。もうずっと、本気で誰かと打ち合ってないから。"),
   {choice:[{t:"「うちのジムが引き受けよう」",then:[cnH("ありがとう。…報酬はみかん二箱ね。それしかなくて。",1),cnTr("mali","みかん、大好きです～ マリがジムを代表していただきます。")]},{t:"「先に契約書を見せて」",nk:1,then:[cnTr("ploy","よく言ったわ。"),cnH("条項はひとつだけ。誰かが落ちたら、私が責任を取る。",1),cnTr("ploy","…思ったより、ましね")]}]},
   cnN("その夜、梅花樁が九本、ジムの庭の真ん中に立てられた。カティは一本目に登って立ち、ファーは二本目に登って寝た。")]},
  b:{n:"太鼓はどこへ",at:8,bg:"cnypoles",look:"train",steps:G=>[
   cnN("本番の三日前。練習が終わって、カティはいちばん高い柱に座り、足をぶらぶらさせている。ファーはとなりの柱に、猫みたいに寝そべっていた。"),
   cnTr("kati","ファー、誰のお尻にもならないって言ってたのに、練習、毎日来てるよね。"),
   cnTr("fah","中って暗くてさ、なんにも見えないの。聞こえるのは太鼓と、カティの息の音だけ。"),
   cnTr("fah","最初はやだった。どこに行くのかわかんないし、前の人を信じるしかないんだもん。"),
   cnTr("kati","じゃあ今は？"),
   cnTr("fah","カティ、跳ぶ前にちょっとだけ息を止めるんだよ。毎回。だからファーも合わせて跳べるの。"),
   cnTr("kati","ほんと！？ 全然気づかなかった！ …待って、じゃあ試合の相手にもばれてるってこと！？","surprised"),
   cnTr("fah","そりゃそうでしょ。息のしかた、練習し直しな。"),
   cnH("十年、頭をやってきたけど、私の息のことを教えてくれたお尻は、ひとりもいなかったな。",1),
   cnH("あなたたち、もう大丈夫ね。",1),
   cnN("そのとき、市場の前でバイクの音がした。テーウおばさんが息を切らして駆けこんでくる。"),
   {n:"npc",who:"テーウおばさん",t:"たいへんだよ！ ヘルメット団が、ホンちゃんの太鼓をまるごと持っていっちまった！"},
   cnH("太鼓って…おじいちゃんの太鼓ですか？"),
   cnN("ホンは泣かなかった。ただ立ちつくしていた。両手に、ばちを握ったまま。"),
   {n:"npc",who:"金ヘルメットのボス",t:"返してほしいか？ 正月なんだ、騒音代くらい払ってもらわねえとな！ 通りの奥で待ってるぜ！"},
   cnTr("ploy","騒音代？ …いいわ。パンチで払ってあげる。","angry"),
   {n:"coach",t:"通りに五人並べて待ってる。太鼓までたどり着くには、全員倒すしかないぞ。"},
   cnTr("rin","ひとりでは無理です。チームで行って、交代で戦いましょう。"),
   {n:"npc",who:"テーウおばさん",t:"おばちゃんの紅包も持っておいき。どれにもいいものを入れてあるからね。ひとつ勝つごとに、ひとつ開けるんだよ！"},
   cnH("…そこまでしてくれなくていいのに。"),
   cnTr("fah","太鼓のない獅子なんて、ただの布だよ。ファーは布のお尻になったつもりないから。"),
   cnTr("kati","おじいちゃんの太鼓、取り返しに行きましょう！"),
   {choice:[{t:"「ジムのみんなで行こう」",then:[cnN("ホンはうつむいて、いつもより長い時間をかけて、ばちをそろえた。"),cnH("…ありがとう",1)]},{t:"「報酬、みかん三箱に値上げね」",then:[cnN("目はまだ赤いのに、ホンは笑った。"),cnH("四箱でもいいよ！",1)]}]}]},
  g0:{n:"最初の関門",hid:1,bg:"cnypoles",look:"train",steps:G=>[
   {n:"npc",who:"金ヘルメットのボス",t:"本当に来やがった！ おい、誰かお客さんをお出迎えしろ！"},
   {n:"coach",t:"いいか、上がるのはひとりずつ。下がって休めば体力が戻る。スタイルがうまくつながれば、いきなりタッグの一発が入るぞ。"}]},
  g1:{n:"おじいちゃんの太鼓",bg:"cnypoles",look:"train",steps:G=>[
   cnN("金ヘルメットのボスが、太鼓の横にへたりこんでいる。ヘルメットは片方に傾いていた。"),
   {n:"npc",who:"金ヘルメットのボス",t:"持ってけ！ 重いし、たたけもしねえ。二日前から腰が痛えんだよ！"},
   cnN("ホンが太鼓の皮をゆっくりなでて、軽くひとつ、たたいた。その音は通りの端まで届いた。"),
   cnH("おじいちゃんが言ってた。この太鼓は、お客さんに聞かせるためじゃない。獅子の中にいる人に、外にも誰かいるよって知らせるためなんだって。"),
   cnTr("fah","…じゃあ、その夜は大きくたたいてよ。中、暗いんだから。"),
   cnTr("kati","カティもファーも、一歩ごとに聞こえます！"),
   cnH("うん。手が折れるまでたたく。",1),
   cnTr("mali","折れちゃだめです～ 来年は誰がたたくんですか？"),
   cnN("「来年」という言葉で、ホンは少しだけ固まった。それから、笑った。")]},
  c:{n:"家族の食卓",at:24,bg:"cnypoles",look:"cny",steps:G=>[
   cnN("春節の夜。川沿いの通りは、地面が見えないほどの人だかり。何百もの赤い提灯の下に、梅花樁が九本並んでいる。"),
   cnH("何があっても、私の太鼓を聞いて。私はここにいるから。"),
   cnG("kati","ファー、いい？"),
   cnG("fah","聞かなくていいよ。息して。"),
   cnN("一本目、三本目、五本目…二人はもう、一頭の獅子だった。つなぎ目なんて、誰にも見えない。",{show:[]}),
   cnN("最後の柱がいちばん遠い。太鼓が止まった。通りが静まり返る。カティが息を止めた。ファーには、わかった。"),
   cnN("ファーが腕をいっぱいに伸ばし、カティを持ち上げた。獅子は提灯の明かりの中へ伸び上がり、柱のてっぺんの紅包を、がぶりとくわえた。",{cg:"ssr_cny_lion"}),
   {fx:()=>{RMK.sfx("lncrack");setTimeout(()=>RMK.sfx("lncrack"),260);setTimeout(()=>RMK.sfx("lnroar"),420);}},
   cnN("何の音もしない一秒。そして、通りじゅうの爆竹が、いっせいに鳴った。"),
   cnG("kati","ファー！ 今、すっごく長く飛んでた！"),
   cnG("fah","重すぎ。…でも、まあ、よかったよ。"),
   cnN("ホンがばちを置いた。両手がふるえている。二人に向かって頭を下げた。初めて会った日より、もっと深く。"),
   cnH("六十年…こんなに口げんかしながら、それでも最後の柱まで行った獅子は、おじいちゃんも見たことないと思う。",1),
   cnG("fah","来年はファーが頭ね"),
   cnG("kati","いいよ！ カティがお尻やる。ちゃんとファーと同じ方向に行くから。…だいたいは。"),
   cnN("祭りが終わると、ジムは早めに門を閉めた。ありったけの机をくっつけて、長いテーブルをひとつ作る。椅子が足りないぶんは、練習マットを敷いた。",{bg:"cnytable",show:[]}),
   cnC("今夜の決まりはひとつ。体重の話は禁止じゃ"),
   cnG("rin","縁起のいい料理を一覧にしました。魚は「余るほど豊か」、麺は「長生き」です。"),
   cnG("ploy","じゃあ、このカリカリ豚三皿は、どういう意味？"),
   cnG("rin","カティのリクエスト、という意味です"),
   cnH("じゃあ、私はこれで。今夜は家族の夜でしょ。おじゃましたくないから。"),
   cnG("mali","じゃあホンさんは、どこでごはんを食べるんですか？"),
   cnH("車の中でカップ麺。もう六年目だから、慣れてる。",1),
   cnN("誰も何も言わなかった。ファーが練習マットを一枚引きずってきて、自分のとなりに置き、ぽんぽんと二回たたいた。"),
   cnG("fah","誰と食べたらいいかわかんない人は、このへんに座るの。ファーが先に座ってるけど、けっこういいよ。"),
   cnN("ホンは長いこと立っていた。それから靴を脱いで、中に入り、座った。"),
   ...(fvIn(G,"pailin")?[{n:"pailin",l:"cny",t:"さっき父から電話があったわ。今夜は誰と食べるんだって。私は…「家で食べてる」って答えた。"},cnG("ploy","…お姉ちゃん、そう言ったの？","flustered"),{n:"pailin",l:"cny",t:"だって、プロイがここにいるもの。ほかに何て言うの？"}]:[]),
   ...(fvIn(G,"prod_B")?[{n:"prod_B",l:"cny",t:"前のジムでは、毎食、誰かがよそってくれた。今夜はぜんぶ自分で選べる。…どれもおいしそうで、決められない。"},cnG("mali","じゃあ、ぜんぶ少しずつ取りましょう～")]:[]),
   ...(fvIn(G,"baibua")?[{n:"baibua",l:"casual",t:"ナムプリックヌムを持ってきました。お餅に合うかは、わかりませんけど…"}]:[]),
   ...(fvIn(G,"tabtim")?[{n:"tabtim",l:"casual",t:"こういう長いテーブル、うち大好き！ ごはんは大勢で食べるのがいちばんうまいんだって！"}]:[]),
   ...(fvIn(G,"chaba")?[{n:"chaba",l:"casual",t:"…その魚、うちがさばいた。うまいよ。"}]:[]),
   ...(fvIn(G,"alicia")?[{n:"alicia",l:"casual",t:"今夜はカメラなし。ライブもなし、No filter. …そのカリカリ豚、もらっていい？"}]:[]),
   ...(kdTani(G)?[cnT("わらわも座ろう。腹が減ったのではない。線香の匂いに呼ばれただけだ"),cnG("mali","もち菓子はいかがですか～ バナナの葉で包んであるんですよ"),cnT("…バナナの葉。おぬしら、それがわらわの親戚だと知っておるのか")]:[]),
   cnN("お年玉の時間。全員が同じ方向を見た。柱の上より息が合っている",{cg:"ssr_cny_table"}),
   {choiceFn:G=>{const L=fevOf(G,"cny");return L&&L.env?[{t:"同じお年玉をもう一度（気持ちだけ）",then:[cnN("みんな今年の封筒をまだ覚えている")]}]:[...cnEnv(G),{t:"言葉のお年玉にする · 無料",fx:()=>evTrack("fest_envelope",{per:0,n:0,sum:0}),then:[cnN("みんな、わかったようにゆっくりうなずいた。プロイだけは、あまりわかっていない"),cnG("kati","じゃあお返しです！ 来年までにマネージャーがお金持ちになりますように！")]}];}},
   cnH("これは私から、ジムのみんなに。…一座の看板。ゆうべ、少し彫り足したの。",1),
   cnN("おじいさんの古い木の看板に、新しい名前が彫り足してあった。頭、カティ。お尻、ファー。太鼓、ホン。それからジムのみんなの名前で、板がいっぱいになっていた。"),
   cnG("fah","…お尻にも名前がある。頭とおんなじ大きさ。","flustered"),
   cnH("私が最後のひとりだと思ってた。…本当は、残りのみんなをまだ見つけてなかっただけなのね。"),
   cnC("来年も来いよ。柱は持って帰らんでいい。ここに置いていけ。"),
   cnN("川辺で、最後の爆竹が鳴った。獅子は長いテーブルの横で寝そべっている。頭もお尻も、ちゃんとそろって。今夜のみんなと、同じように。")]}}});
