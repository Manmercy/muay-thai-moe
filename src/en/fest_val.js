/* ================= Valentine: "how many boxes on this stage" =================
   The crowd votes with presents. Koko (Thai: cocoa), chocolate chef and show boxer, has won it three years running, and nobody has ever made chocolate for her.
   Everybody here is grown up; the evenings are about the girl herself, one small true thing each.
   Games: the chocolate line (two stations, played like a rhythm) and catching the presents the crowd throws (the higher the pile the more it pays, and the more it sways). */
fvSong("choco",{bpm:112,sw:.18,v:1.6,sc:"c",vo:"mal",ch:"C Am F G Em Am Dm G F G Em Am Dm G C C",
 ld:"e5 . g5 . c6 . b5 a5 | g5 . e5 . c5 . . . | a5 . c6 . a5 . g5 f5 | g5 - . d5 g5 . . . | g5 . b5 . e6 . d6 b5 | c6 . a5 . e5 . . . | f5 . a5 . d5 . f5 a5 | g5 - . . b5 . . . | c6 . a5 . f5 . a5 c6 | b5 . g5 . d5 . g5 b5 | b5 . g5 . e5 . g5 . | a5 . c6 . a5 . . . | d5 . f5 . a5 . c6 a5 | b5 . a5 . g5 . d5 . | e5 . g5 . c6 . g5 . | c6 - . . c5 . . .",
 f({e,b,t,h,H,D,c,m}){if(e===0||e===3||e===6)SV.bas(D,t,c[0]+(e===3?7:0),e?.18:.3,h*1.7);if(e===2||e===5)c.slice(1).forEach((k,i)=>SV.ep(D,t+i*.006,k,.05,h*1.5));if(e===0||e===4)SV.kick(D,t,.24);if(e===2||e===6)SV.clap(D,t,.075);if(e%2)SV.shk(D,t,.04);if(H>0){SV.wood(D,t,.045,e%4===2);if(e===0&&b%2===0)SV.ching(D,t,.05);}if(H>1&&e%2===0)SV.piz(D,t,c[1+(e>>1)%3]+12,.07);if(m){SV.mal(D,t,m[0],.19);if(b>7)SV.flu(D,t,m[0],.07,Math.max(.14,m[1]*h*.9));}}});
fvSong("boxes",{bpm:132,sw:0,v:1.62,sc:"a",vo:"bell",ch:"Am F C G Am F C E Dm G C Am F G Am Am",
 ld:"a5 . a5 c6 . b5 a5 . | a5 . g5 f5 . e5 f5 . | g5 . g5 c6 . b5 g5 . | b5 - . a5 g5 . . . | a5 . a5 c6 . d6 e6 . | f6 . e6 c6 . a5 c6 . | e6 . d6 c6 . g5 c6 . | b5 - . g#5 b5 . . . | d6 . d6 c6 a5 . f5 . | d6 . b5 g5 . b5 d6 . | e6 . e6 c6 . g5 e5 . | c6 . a5 e5 . a5 c6 . | f5 a5 c6 a5 f6 . e6 c6 | d6 . b5 g5 b5 . d6 . | e6 . c6 . a5 . c6 . | a5 - . . a5 . . .",
 f({e,b,t,h,H,D,c,m}){if(e%2===0)SV.kick(D,t,e%4?.26:.4);if(e===2||e===6)SV.clap(D,t,.15);SV.shk(D,t,e%2?.055:.025);if([0,3,5,6].includes(e))SV.bas(D,t,c[0]+(e===6?12:0),e?.2:.32,h*1.1);if(e%2)c.slice(1).forEach(k=>SV.o(D,t,"square",scHz(k+12),.012,.008,h*.5));if(H>0&&e===7)SV.ting(D,t,.12,1);if(H>1){SV.ching(D,t,e===0?.14:0.0002);SV.wood(D,t+h/2,.05,1);}if(b%4===3&&e>5)SV.tum(D,t,.24);if(m){SV.o(D,t,"square",scHz(m[0]),.045,.006,Math.max(.09,m[1]*h*.75));SV.bell(D,t,m[0],.04);}}});
Object.assign(FXN,{
 vlpour(D,t){SV.n(D,t,"lowpass",900,.9,.24,.16,320,.01);SV.o(D,t,"sine",300,.1,.01,.14,150);},
 vldust(D,t){for(let i=0;i<5;i++)SV.n(D,t+i*.022,"highpass",4200+i*500,.8,.09,.03);},
 vlbox(D,t){SV.wood(D,t,.2,0);SV.bell(D,t+.05,88,.07);SV.bell(D,t+.13,93,.06);},
 vlcatch(D,t){SV.n(D,t,"lowpass",700,.8,.2,.05);SV.o(D,t,"triangle",520,.12,.002,.09,780);},
 vlcrash(D,t){for(let i=0;i<5;i++){SV.n(D,t+i*.05,"bandpass",500+Math.random()*900,.9,.26,.08);SV.wood(D,t+i*.06,.14,i%2);}},
 vlspike(D,t){SV.o(D,t,"sawtooth",340,.12,.002,.16,120);SV.kick(D,t,.4);}});
const VLI="val_items.webp",VL_K=["Boxing gloves","Heart","Elephants","Mongkhon headband"];

/* ---------- 1) the chocolate line: pour at the first tap, sprinkle at the second; a red flag means "no topping, please" ---------- */
const VLC=fxGame("fxval1",{name:"Chocolate Kitchen",song:"rm_choco",go:"Light the stove!",need:[45,150,330],ask:"Who helps in the kitchen?",leads:THAI_IDS,face:k=>k+"_val_sheet.webp",win:"Every piece just sweet enough!",ok:"Looks better than expected",lose:"A little burnt, still edible",outT:2,T0:42,fg:[.045,.022,.12],cut:i=>i+"_val.webp",rv:["Cocoa",620],
 tw:[{id:"fast",n:"Runaway Belt",s:"Faster than before. Quick hands!"},{id:"flag",n:"Picky Customers",s:"Red flags everywhere. Look before you sprinkle"},{id:"twin",n:"Orders for Two",s:"The moulds come in twos"}],
 say:{w:[["mali","Auntie Taew has tasted three and says she still isn't sure about the flavour~"],["rin","Not a crumb of chocolate left. …Did somebody lick the bowl?"]],o:[["kati","This one's crooked, but crooked on purpose!"],["ploy","It's pretty. Don't smile yet."]],l:[["fah","Burnt? This is called dark."],["mali","I'll eat the burnt ones myself~"]]},img:["bg_val_kitchen.webp",VLI,...THAI_IDS.map(i=>i+"_val_sheet.webp")]});
fvAdd(VLC,{T:42,
 fired(){for(const m of this.st.q)if(m.flag&&!m.s)m.flag=false;},
 tip:()=>"Mould in the <b>left frame</b>: pour · <b>right frame</b>: sprinkle<br>Skip the ones with a <b>red flag</b>",
 hud(){const S=this.st;RMK.hud(this,`<span class="sp fxtm"><b id="vcT" style="width:100%"></b></span><b class="fxsc" id="vcS">${Math.round(S.sc||0)}</b>`);},
 keys(){RMK.ctl(this,`<button class="btn" data-kd="0">Pour</button><button class="btn primary" data-kd="1">Sprinkle</button>`);},
 start(){Object.assign(this.st,{q:[],nx:0,c:0,dn:[],bx:0,pr:0,sp:0,cheer:0,sad:0,n:0,out2:[]});},
 /* distance in beats: the belt moves one step an eighth, a mould is under the tap at step 8 and under the shaker at step 14 */
 v(){return RMS.choco.bpm*(1+Math.min(.34,this.st.t*.009))*(this.is("fast")?1.22:1)/30;},
 x(d){const S=this.st;return S.x1+(d-8)*S.sp1;},
 add(n,q){const S=this.st;S.sc+=this.pts(n);if(q!=="m")this.feed(q==="b"?"p":q);S.N[q]=(S.N[q]||0)+1;const e=document.getElementById("vcS");if(e)e.textContent=Math.round(S.sc);},
 touch(X){this.key(X<(this.st.x1+this.st.x2)/2?"0":"1");},
 key(k){const S=this.st,a=+k,at=a?14:8,X=a?S.x2:S.x1;let b=null;for(const m of S.q){const d=Math.abs(m.d-at);if(d<1.5&&!(a?m.s:m.p)&&(!b||d<Math.abs(b.d-at)))b=m;}if(a)S.sp=.22;else S.pr=.22;RMK.sfx(a?"vldust":"vlpour");
  if(!b){S.c=0;return;}const d=Math.abs(b.d-at),q=d<(S.fv>0?.7:.42)?"p":d<(S.fv>0?1.3:.95)?"g":"m";if(q==="m")this.feed("m");
  if(a){if(b.flag){this.feed("m");b.s="x";S.c=0;S.sad=.7;RMK.pop(this,X,S.by-S.iw*2.1,"No topping on this one!","m");RMK.sfx("fvfft");return;}if(!b.p){b.s="x";S.c=0;RMK.pop(this,X,S.by-S.iw*2.1,"It's still empty!","m");return;}b.s=q;}else b.p=q;
  if(q==="m"){S.c=0;RMK.pop(this,X,S.by-S.iw*2.1,"Spilled a bit","m");this.add(1,"m");return;}
  S.c++;this.add((q==="p"?2:1)+Math.min(2,Math.floor(S.c/8)),q);RMK.pop(this,X,S.by-S.iw*2.1,q==="p"?(S.c>5?`Sweet! ×${S.c}`:"Sweet!"):"Sure",q);RMK.sfx("whrise"+Math.min(8,S.c>>1));RMK.burst(S,X,S.by-S.iw*.4,q==="p"?10:5,a?["#fff","#ffd34d","#ff8a6a"]:["#7a3a1a","#a8562a","#d98a4a"],150,460,.5,5);if(S.c%10===0){S.cheer=1;RMK.sfx("rgcrowd");}},
 step(dt,now){const S=this.st;this.frame(dt);const W=S.W,H=S.H;S.by=H*.86;S.x1=W*.3;S.x2=W*.72;S.sp1=(S.x2-S.x1)/6;S.iw=Math.min(W*.24,H*.2,120);S.pr=Math.max(0,(S.pr||0)-dt);S.sp=Math.max(0,(S.sp||0)-dt);S.cheer=Math.max(0,(S.cheer||0)-dt);S.sad=Math.max(0,(S.sad||0)-dt);if(!S.q){S.q=[];S.out2=[];S.dn=[];S.bx=0;}
  if(S.phase!=="play")return;const v=this.v(),left=this.T-S.t,b=document.getElementById("vcT");if(b){b.style.width=Math.max(0,left/this.T*100)+"%";b.parentNode.classList.toggle("lo",left<8);}if(left<8)RMU.last();
  S.run=(S.run||0)+v*dt;for(const m of S.q)m.d+=v*dt;
  if(left>3.4&&S.run>=S.nx){S.n++;/* the gaps are musical: four steps, then threes, then a pair */const g=this.is("twin")?S.n%2?2.3:5:S.n<4?5:[4,3,4,3,5,2.5][Math.floor(Math.random()*(S.n<14?4:6))];S.nx=S.run+g;S.q.push({d:-1,k:Math.floor(Math.random()*4),p:null,s:null,flag:!(S.fv>0)&&S.n>(this.is("flag")?1:3)&&Math.random()<(this.is("flag")?.56:.24)});}
  for(const m of S.q){if(!m.p&&m.d>9.5&&!m.mi){m.mi=1;S.c=0;this.feed("m");S.N.m++;RMK.pop(this,S.x1,S.by-S.iw*2.1,"Forgot to pour!","m");}if(m.p&&!m.flag&&!m.s&&m.d>15.5&&!m.mt){m.mt=1;S.c=0;this.feed("m");S.N.m++;RMK.pop(this,S.x2,S.by-S.iw*2.1,"Forgot to sprinkle!","m");}
   if(m.p&&m.flag&&!m.s&&m.d>15.2&&!m.fk){m.fk=1;m.s="ok";this.add(2,"g");S.c++;RMK.pop(this,S.x2,S.by-S.iw*2.1,"As ordered!","p");}
   if(m.d>18.2&&!m.gone){m.gone=1;if(m.p&&m.p!=="m"&&(m.flag?m.s==="ok":m.s&&m.s!=="x")){S.dn.push(m.k);if(S.dn.length>=4){S.bx++;S.dn=[];S.cheer=1.2;this.add(6,"b");RMK.sfx("vlbox");RMK.punch(this,1.1);RMK.pop(this,W*.5,H*.24,`Box done: ${S.bx}!`,"p big");S.out2.push({t:0});RMK.burst(S,W*.86,H*.4,24,["#ff5a9a","#ffd34d","#fff"],260,360,.8,7);}}}}
  S.q=S.q.filter(m=>m.d<21);for(const o of S.out2)o.t+=dt;S.out2=S.out2.filter(o=>o.t<1.2);if(left<=0&&!S.q.some(m=>m.d<18.5))this.over();else if(left<-3)this.over();},
 paint(x,W,H,now){const S=this.st,wide=W>H*1.2;if(!RMK.cover(x,"bg_val_kitchen.webp",0,0,W,H,.5,.45))RMK.grad(x,0,0,W,H,"#5a2a1a","#2a1410");if(!S.iw)return;const by=S.by,iw=S.iw;
  /* the girl who helps, behind the counter */
  const gh=Math.min(H*.42,W*.6,300),gx=(S.x1+S.x2)/2,row=S.phase==="out"||S.phase==="end"?5:S.cheer>0?5:0;fvS(x,(S.lead||"kati")+"_val_sheet.webp",row,row===5?Math.floor(now/160):Math.floor(now/280),gx,by+gh*.07-(S.cheer>0?Math.abs(Math.sin(now/110))*14:0),gh,{r:S.sad>0?Math.sin(now/40)*.06:0});if(S.sad>0)fvT(x,"!",gx+gh*.2,by-gh*.8,30,"#ff8a8a");
  /* the belt */
  fvR(x,0,by-4,W,H-by+4,"#0d0818");fvR(x,0,by,W,14,"#8a7ab0");fvR(x,0,by,W,4,"#c9bfe6");fvR(x,0,by+14,W,H-by-14,"#3a2f55");const st=((S.run||0)*S.sp1)%36;for(let X=-36+st;X<W+36;X+=36){fvR(x,X,by+2,4,10,"#5a4a86");fvR(x,X+8,by+22,14,14,"#0d0818");fvR(x,X+10,by+24,10,10,"#7a68ac");}
  /* two stations: a copper tap and a shaker */
  /* a station: the spout hangs right over a frame on the belt. The frame is where it lands: white, green when a mould is coming in, gold when it is dead centre */
  const ny=by-iw*1.28,near=(at,k)=>S.q.reduce((m,q)=>!(k?q.s||q.flag||!q.p:q.p)?Math.min(m,Math.abs(q.d-at)):m,9),fw=S.fv>0;
  const sta=(X,on,c,a)=>{const d=S.phase==="play"?near(a?14:8,a):9,col=d<(fw?.7:.42)?"#ffd34d":d<(fw?1.3:.95)?"#8fe08a":"#ffffffcc",y=ny-iw*.2-(on?-5:0),w=iw*.72;fvR(x,X-w/2-4,y-iw*.52-4,w+8,iw*.52+8,"#0d0818");fvR(x,X-w/2,y-iw*.52,w,iw*.52,c);fvR(x,X-w/2,y-iw*.52,w,6,"#ffffff66");
    /* the funnel */for(let i=0;i<4;i++){const q=iw*(.36-i*.075);fvR(x,X-q-3,y+i*iw*.05,q*2+6,iw*.05+3,"#0d0818");fvR(x,X-q,y+i*iw*.05,q*2,iw*.05,a?"#c9bfe6":"#d98a4a");}
    fvT(x,a?"Sprinkle":"Pour",X,y-iw*.17,Math.max(18,iw*.24),"#fff");
    /* the frame */const fz=iw*.56,t=d<.95?6:4,fy=by-iw*1.02,fh=iw*1.04,L=iw*.2;for(const sx of [-1,1])for(const sy of [0,1]){const cx=X+sx*fz,cy=fy+sy*fh;fvR(x,sx<0?cx-2:cx-L-2,cy-2,L+4,t+4,"#0d0818");fvR(x,cx-(sx<0?0:t)-2,(sy?cy-L:cy)-2,t+4,L+4,"#0d0818");fvR(x,sx<0?cx:cx-L,cy,L,t,col);fvR(x,cx-(sx<0?0:t),sy?cy-L+t:cy,t,L,col);}
    if(d<(fw?.7:.42)&&S.n<9)fvT(x,"Press!",X,fy-iw*.02,24,"#ffd34d");};
  if(S.pr>0){const u=S.pr/.22;fvR(x,S.x1-9,ny,18,by-iw*.45-ny,"#2a120a");fvR(x,S.x1-7,ny,14,(by-iw*.45-ny)*(1.1-u*.1),"#7a3a1a");fvR(x,S.x1-4,ny,4,by-iw*.45-ny,"#b8683a");}if(S.sp>0)for(let i=0;i<9;i++)fvR(x,S.x2+(i*37%50-25)*iw/90,ny+((now/3+i*53)%(iw*.7)),4,5,["#fff","#ffd34d","#ff8a6a"][i%3]);
  if(S.fv>0)for(let i=0;i<14;i++)fvR(x,(i*97+now/7)%W,by+4+(i*31%8),6,4,"#ffd34d");for(const m of S.q){const X=this.x(m.d),r=m.p&&m.p!=="m"||m.p?m.s&&m.s!=="x"&&m.s!=="ok"?2:1:0;if(X<-iw||X>W+iw)continue;const hop=m.d>18?-Math.sin(Math.min(1,(m.d-18)/2.4)*3.1)*iw*.6:0;fvI(x,VLI,m.k,r,X,by+iw*.1+hop,iw,{ay:.98,a:m.p==="m"?.85:1});if(S.fv>0){const g=now/120+m.d;for(let i=0;i<4;i++)fvR(x,X+Math.cos(g+i*1.57)*iw*.5-4,by-iw*.45+hop+Math.sin(g+i*1.57)*iw*.4-4,8,8,i%2?"#fff3b8":"#ffd34d");}if(m.flag){fvR(x,X+iw*.3,by-iw*.95+hop,4,iw*.55,"#0d0818");fvR(x,X+iw*.3+4,by-iw*.95+hop,iw*.24,iw*.17,"#0d0818");fvR(x,X+iw*.3+4,by-iw*.95+2+hop,iw*.24-2,iw*.17-4,"#ff4a4a");}}
  sta(S.x1,S.pr>0,"#a8562a",0);sta(S.x2,S.sp>0,"#6a58a0",1);
  /* the box that fills up, four at a time */
  const bx=W-Math.min(62,W*.15),bw=Math.min(W*.24,104);fvI(x,VLI,S.out2.length?0:1,3,bx,Math.max(62,H*.13),bw*(1+(S.out2.length?.18:0)),{a:1});for(let i=0;i<4;i++){fvR(x,bx-34+i*18,Math.max(62,H*.13)+bw*.5,14,10,"#0d0818");fvR(x,bx-32+i*18,Math.max(62,H*.13)+bw*.5+2,10,6,i<(S.dn||[]).length?"#ffd34d":"#4a3f6b");}fvT(x,"×"+(S.bx||0),bx-bw*.72,Math.max(62,H*.13)+8,24,"#ffe9b0");
  for(const o of S.out2){const u=o.t/1.2;for(let i=0;i<3;i++)RMK.put(x,RMK.heart(),bx-20+i*20+Math.sin(u*8+i)*10,H*.13-u*H*.1-i*8,2.6,{a:1-u});}
  if(S.phase==="out"||S.phase==="end")fvRain(S,x,W,H,S.dt||.016,44,["#ff5a9a","#ffc2dc","#ffd34d","#fff"]);RMK.parts(S,x,S.dt||.016);}});

/* ---------- 2) how many boxes: catch what the crowd throws, carry the pile to the red corner, and mind the durians ---------- */
const vlDur=()=>RMK.pix("vldur",30,30,x=>{x.fillStyle="#6a7a1e";x.beginPath();x.ellipse(15,17,11,11,0,0,7);x.fill();x.fillStyle="#a8b83a";x.beginPath();x.ellipse(13,15,8,8,0,0,7);x.fill();x.fillStyle="#d8dc6a";for(let i=0;i<14;i++){const a=i*2.4,r=3+i%4*2.6;x.fillRect(Math.round(14+Math.cos(a)*r),Math.round(16+Math.sin(a)*r),2,2);}x.fillStyle="#6a7a1e";for(let i=0;i<12;i++){const a=i/12*6.283;x.fillRect(Math.round(14+Math.cos(a)*12),Math.round(16+Math.sin(a)*12),3,3);}x.fillStyle="#7a4a1e";x.fillRect(13,1,4,6);});
const VLB=fxGame("fxval2",{name:"Catch If You Can",song:"rm_boxes",go:"Throw them!",need:[22,60,120],ask:"Who takes the stage?",leads:THAI_IDS,face:k=>k+"_val_sheet.webp",win:"Too many to carry!",ok:"Both arms full",lose:"A few too many durians",outT:2.4,T0:42,fd:6.5,fg:[.05,.05,.3],cut:i=>i+"_val.webp",rv:["Cocoa",320],
 tw:[{id:"wind",n:"Cold Wind",s:"The boxes drift on the wind"},{id:"big",n:"Giant Boxes",s:"One of them counts as three"},{id:"spot",n:"Blackout",s:"One spotlight left, and it follows her"}],
 say:{w:[["kati","I can't see where I'm going, but look at all these boxes!"],["ploy","I'm not happy about it at all. …Put them down gently."]],o:[["mali","One of the boxes was sticky rice and pork~ Now that is true love."],["rin","I counted twice and got two answers. Somebody took one."]],l:[["fah","Whoever threw the durian, stand up."],["kati","A durian is a present too. It just has spikes!"]]},img:["bg_val_stage.webp",VLI,"koko_sheet.webp",...THAI_IDS.map(i=>i+"_val_sheet.webp")]});
fvAdd(VLB,{T:42,
 /* fire: every durian in the air turns into a heart */
 fired(){for(const o of this.st.it)if(o.k==="d"){o.k="h";RMK.burst(this.st,o.x,o.y,10,["#ff5a9a","#ffd34d"],160,300,.5,6);}},
 tip:()=>"<b>Drag</b> to catch boxes, then <b>run to the red sign</b><br>Points count only once delivered. Taller pays more. Mind the durian!",
 hud(){const S=this.st;RMK.hud(this,`<span class="sp fxtm"><b id="vbT" style="width:100%"></b></span><small>Cocoa <b id="vbK">${S.k?S.k.n:0}</b></small><b class="fxsc" id="vbS">${Math.round(S.sc||0)}</b>`);},
 keys(){RMK.ctl(this,`<button class="btn" data-kd="0" aria-label="Left">◀</button><button class="btn" data-kd="1" aria-label="Right">▶</button>`);},
 keyOf:k=>k==="ArrowLeft"||k==="a"?"0":k==="ArrowRight"||k==="d"?"1":null,
 start(){const S=this.st,W=S.W||360;Object.assign(S,{x:W*.5,vx:0,tx:null,st:[],it:[],nx:.5,ln:0,lv:0,k:{x:W*.8,n:0,j:0,t:0},hurt:0,pile:0,pl:[],bank:0,f:0,fs:[],hold:null,drag:0,told:0});},
 key(){this.st.tx=null;},up(){},touch(X){this.st.tx=X;},move(X){this.st.tx=X;},
 add(n,q){const S=this.st;S.sc+=this.pts(n);S.N[q]=(S.N[q]||0)+1;const e=document.getElementById("vbS");if(e)e.textContent=Math.round(S.sc);},
 topY(){const S=this.st;return S.gy-S.gh*.86-S.st.length*S.bs*.52;},
 step(dt,now){const S=this.st;this.frame(dt);const W=S.W,H=S.H,wide=W>H*1.2;S.gy=H*(wide?.86:.88);S.gh=Math.min(H*.3,W*.42,210);S.bs=Math.min(W*.13,H*.1,62);if(!S.it){S.it=[];S.st=[];S.x=W*.5;S.k={x:W*.8,n:0,j:0,t:0};S.fs=[];S.pl=[];return;}
  for(const f of S.fs){f.t+=dt;f.vy+=900*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.r+=f.w*dt;}S.fs=S.fs.filter(f=>f.y<H+80);S.k.j=Math.max(0,S.k.j-dt);S.hurt=Math.max(0,(S.hurt||0)-dt);S.bank=Math.max(0,(S.bank||0)-dt);
  if(S.phase!=="play")return;const left=this.T-S.t,b=document.getElementById("vbT");if(b){b.style.width=Math.max(0,left/this.T*100)+"%";b.parentNode.classList.toggle("lo",left<9);}if(left<9)RMU.last();
  /* she runs after the finger; a tall pile makes her slower */
  const mx=W*(1.75-Math.min(.75,S.st.length*.055))*(S.hurt>0?.25:1);let want=0;if(S.hold==="0")want=-mx;else if(S.hold==="1")want=mx;else if(S.tx!=null&&S.drag){const d=S.tx-S.x;want=Math.abs(d)<5?0:Math.max(-mx,Math.min(mx,d*11));}
  const ov=S.vx;S.vx+=(want-S.vx)*Math.min(1,dt*13);S.x=Math.max(W*.06,Math.min(W*.94,S.x+S.vx*dt));if(Math.abs(S.vx)>20)S.f=S.vx<0?1:0;
  /* the pile leans against her turns; past its limit the top ones go */
  const ac=(S.vx-ov)/Math.max(.001,dt)/W;S.lv+=(-S.ln*46-S.lv*5.2-ac*.42)*dt;S.ln+=S.lv*dt;const lim=.62-Math.min(.3,S.st.length*.022);if(S.st.length>3&&Math.abs(S.ln)>lim&&S.fv>0){S.ln=lim*Math.sign(S.ln);S.lv*=-.4;}else if(S.st.length>3&&Math.abs(S.ln)>lim){const n=Math.ceil(S.st.length*.4);this.drop(n);S.ln*=.4;S.lv=0;this.feed("m",.5);RMK.pop(this,S.x,this.topY(),"Dropped!","m");RMK.sfx("vlcrash");}
  /* what comes down */
  S.nx-=dt;if(S.nx<=0&&left>1.2){const rain=left<9,p=S.t/this.T;S.nx=(rain?.2:.62-p*.24+Math.random()*.12)*(S.fv>0?.55:1);const r=Math.random(),k=!(S.fv>0)&&r<(rain?.1:.15+p*.05)?"d":this.is("big")&&r<.29?"B":r<.24?"g":r<.4?"h":"b",X=W*(.1+Math.random()*.82);S.it.push({k,x:X,y:-30,v:H*(.42+p*.2+Math.random()*.12)*(k==="d"?1.15:1),r:0,w:(Math.random()-.5)*3,sx:X+(Math.random()-.5)*W*.2});}
  const ty=this.topY();S.wd=this.is("wind")?Math.sin(S.t*.9)*W*.26:0;for(const o of S.it){if(S.wd)o.x=Math.max(W*.05,Math.min(W*.95,o.x+S.wd*dt));o.y+=o.v*dt*(o.k==="B"?.8:1);o.r+=o.w*dt;const px=S.x+S.ln*Math.max(0,S.st.length)*S.bs*.3;
   if(!o.g&&o.y>ty-S.bs*.5&&o.y<S.gy-S.gh*.25&&Math.abs(o.x-px)<S.bs*(o.k==="B"?1.3:.95)){o.g=1;if(o.k==="d"){this.feed("m");S.hurt=.8;S.sh=1;const n=Math.ceil(S.st.length/2);this.drop(n);RMK.pop(this,S.x,ty,n?"DURIAN!! There goes the pile":"Ow, durian!","m");RMK.sfx("vlspike");if(n)RMK.sfx("vlcrash");RMK.burst(S,o.x,o.y,14,["#a8b83a","#d8dc6a","#6a7a1e"],240,500,.6,6);}
     else{this.feed("p",o.k==="B"?2:1);if(o.k==="B"){S.st.push("b","g","b");RMK.pop(this,S.x,ty-10,"Giant box! +3 layers","p big");RMK.punch(this,1);}else S.st.push(o.k);S.lv+=(o.x-px)/S.bs*.5;RMK.sfx("vlcatch");if(o.k!=="B"&&S.st.length%5===0){RMK.pop(this,S.x,ty-10,`${S.st.length} high!`,"p big");RMK.sfx("whrise"+Math.min(8,S.st.length/2|0));}else RMK.punch(this,.25);}}
   /* Koko takes what falls on her side */
   if(!o.g&&o.k!=="d"&&o.y>S.gy-S.gh*1.15&&Math.abs(o.x-S.k.x)<S.bs*.8&&S.k.t<=0){o.g=1;S.k.n++;S.k.j=.35;S.k.t=.75;const e=document.getElementById("vbK");if(e)e.textContent=S.k.n;}
   if(!o.g&&o.y>S.gy){o.g=1;if(o.k!=="d")S.fs.push({k:o.k,x:o.x,y:S.gy-8,vx:(Math.random()-.5)*120,vy:-180,r:o.r,w:4,t:0});else RMK.burst(S,o.x,S.gy,6,["#a8b83a","#6a7a1e"],120,400,.4,5);}}
  S.it=S.it.filter(o=>!o.g);
  /* Koko's own feet: she goes for the nearest one on the right half */
  S.k.t-=dt;let g=null;for(const o of S.it)if(o.k!=="d"&&o.x>W*.52&&o.y>H*.1&&(!g||o.y>g.y))g=o;const kx=g?g.x:W*.82;S.k.v=Math.max(-W*.55,Math.min(W*.55,(kx-S.k.x)*5));S.k.x=Math.max(W*.5,Math.min(W*.94,S.k.x+S.k.v*dt));
  /* the red corner */
  if(S.st.length>=3&&!S.told){S.told=1;RMK.pop(this,W*.5,H*.3,"Run to the red sign!","p big");}
  if(S.st.length&&S.x<W*.19){const n=S.st.length,p=n+Math.floor(n*(n-1)/6);this.add(p,"p");S.pile+=n;S.bank=.6;for(let i=0;i<n;i++)S.pl.push({k:S.st[i],t:-i*.04});S.pl=S.pl.slice(-26);S.st=[];S.ln=0;S.lv=0;RMK.pop(this,W*.3,H*.4,`+${p}${n>6?" What a pile!":""}`,"p big");RMK.sfx("vlbox");RMK.sfx("coin");RMK.burst(S,W*.12,S.gy-40,12+n*2,["#ff5a9a","#ffd34d","#fff"],260,400,.7,7);RMK.punch(this,Math.min(1.4,.4+n*.1));}
  for(const p of S.pl)p.t+=dt;if(left<=0){if(S.st.length){this.add(S.st.length,"g");}this.over();}},
 drop(n){const S=this.st;for(let i=0;i<n&&S.st.length;i++){const k=S.st.pop(),y=this.topY();S.fs.push({k,x:S.x+S.ln*S.st.length*S.bs*.3,y,vx:(Math.random()-.5)*340+S.ln*260,vy:-240-Math.random()*160,r:0,w:(Math.random()-.5)*12,t:0});}},
 last(){const S=this.st;RMK.sfx("rgcrowd");},
 res(){const S=this.st;return `<span>${S.sc>S.k.n?"You beat Cocoa":"Cocoa leads"} ${S.pile} : ${S.k.n}</span>`;},
 item(x,k,X,Y,w,r){if(k==="d")RMK.put(x,vlDur(),X,Y,w/26,{r});else{const c=k==="b"||k==="B"?3:k==="h"?0:2;fvI(x,VLI,c,3,X,Y,w*(k==="B"?2.2:k==="g"?1.25:1.18),{r});}},
 paint(x,W,H,now){const S=this.st,wide=W>H*1.2;if(!RMK.cover(x,"bg_val_stage.webp",0,0,W,H,.5,.6,wide?1.25:1.5))RMK.grad(x,0,0,W,H,"#1a1440","#4a1a3a");if(!S.gh)return;const gy=S.gy,gh=S.gh,bs=S.bs;
  /* the drop-off: a red mat, a sign with an arrow over it, and the pile that grows on it */
  {const n=(S.st||[]).length,zw=W*.2,go=S.phase==="play"&&n>=2,bl=Math.floor(now/170)%2,top=gy-gh*1.5;x.save();x.globalAlpha=go?.34+.16*Math.sin(now/120):.16;x.fillStyle="#ffd34d";x.fillRect(0,top+34,zw,gy-top-34);x.restore();fvR(x,0,gy-6,zw+4,18,"#0d0818");fvR(x,0,gy-3,zw,12,go&&bl?"#ff6a6a":"#c8323a");for(let i=0;i<4;i++)fvR(x,4+i*zw/4,gy-3,zw/9,12,"#ffffff55");
   fvR(x,2,top-4,zw+8,42,"#0d0818");fvR(x,6,top,zw,34,go&&bl?"#ff6a6a":"#c8323a");fvR(x,6,top,zw,4,"#ffffff66");fvT(x,"Drop off",6+zw/2,top+24,Math.min(20,zw*.27),"#fff");const ay=top+44+(go?Math.abs(Math.sin(now/150))*12:0);for(let i=0;i<4;i++){fvR(x,6+zw/2-14+i*3.5,ay+i*5,28-i*7,7,"#0d0818");}for(let i=0;i<4;i++)fvR(x,6+zw/2-11+i*3,ay+i*5,22-i*6,5,"#ffd34d");
   if(S.phase==="play"&&n>=3){const p=Math.round(this.pts(n+Math.floor(n*(n-1)/6))),X=S.x,Y=Math.max(70,this.topY()-34);/* what the pile is worth, and the way to go */if(X>W*.24){const q=Math.abs(Math.sin(now/140))*10;for(let k=0;k<3;k++){const ax=X-gh*.36-k*18-q;for(let i=0;i<4;i++){fvR(x,ax-i*4-2,gy-gh*.55-i*4-2,8,8,"#0d0818");fvR(x,ax-i*4-2,gy-gh*.55+i*4-2-0,8,8,"#0d0818");}for(let i=0;i<4;i++){const c=k===Math.floor(now/110)%3?"#fff":"#ffd34d";fvR(x,ax-(3-i)*4,gy-gh*.55-i*4,5,5,c);fvR(x,ax-(3-i)*4,gy-gh*.55+i*4,5,5,c);}}}fvT(x,"Deliver +"+p,Math.max(56,Math.min(W-56,X)),Y,18,"#ffd34d");}}
  (S.pl||[]).forEach((p,i)=>{if(p.t<0)return;const c=i%5,r=Math.floor(i/5);this.item(x,p.k,W*.05+c*bs*.52+r*4,gy-bs*.38-r*bs*.56,bs*.86,0);});
  for(const o of S.it||[]){const k=Math.max(.2,Math.min(1,(o.y+40)/gy));fvR(x,o.x-bs*.34*k,gy+2,bs*.68*k,5,o.k==="d"?"rgba(255,90,90,.6)":"rgba(255,211,77,.5)");}
  /* Koko */
  const K=S.k;if(K){fvSh(x,K.x,gy-10,gh*.36);const w=S.phase==="out"||S.phase==="end";fvS(x,"koko_sheet.webp",w?5:K.j>0?5:Math.abs(K.v||0)>14?2:0,Math.floor(now/(Math.abs(K.v||0)>14?90:260)),K.x,gy-10-(K.j>0?Math.sin(K.j/.35*3.14)*gh*.35:0),gh*.95,{f:(K.v||0)<0||w});}
  /* the girl and the pile over her head */
  const run=Math.abs(S.vx||0)>30,done=S.phase==="out"||S.phase==="end",X=S.x+(S.hurt>.4?Math.sin(now/20)*5:0);fvSh(x,X,gy,gh*.42);fvS(x,(S.lead||"kati")+"_val_sheet.webp",done?5:(S.st||[]).length?(run?2:5):run?2:0,Math.floor(now/(run?80:220))+(!run&&(S.st||[]).length?2:0),X,gy,gh,{f:S.f});
  (S.st||[]).forEach((k,i)=>{const y=gy-gh*.86-i*bs*.52-(run?Math.abs(Math.sin(now/80))*3:0);this.item(x,k,X+S.ln*i*bs*.3+Math.sin(now/260+i*.5)*i*.35,y,bs,S.ln*.35);});
  for(const o of S.it||[])this.item(x,o.k,o.x,o.y,bs*(o.k==="d"?1.05:1),o.r);for(const f of S.fs||[])this.item(x,f.k,f.x,f.y,bs,f.r);
  if(S.phase==="play"&&S.wd)for(let i=0;i<12;i++){const u=((now/1000*S.wd*1.4+i*W/9)%(W+80)+W+80)%(W+80)-40,l=18+i%4*10;fvR(x,u,H*(.1+(i*37%60)/100),l,3,"rgba(210,235,255,.6)");}
  if(S.phase==="play"&&this.is("spot")&&!(S.fv>0)){const w=W*.2,p=S.sx=(S.sx==null?X:S.sx+(X-S.sx)*Math.min(1,(S.dt||.016)*7));x.save();x.fillStyle="rgba(8,4,22,.8)";x.beginPath();x.rect(0,0,W,H);x.moveTo(p-w*.5,0);x.lineTo(p-w*1.15,H);x.lineTo(p+w*1.15,H);x.lineTo(p+w*.5,0);x.closePath();x.fill("evenodd");x.restore();}
  if(done||S.phase==="play"&&(this.T-S.t<9||S.fv>0))fvRain(S,x,W,H,S.dt||.016,done?60:26,["#ff5a9a","#ffc2dc","#ffd34d","#fff"]);RMK.parts(S,x,S.dt||.016);}});

/* ---------- the story ---------- */
const vlG=(id,t,f)=>({n:id,f:f||"happy",l:"val",t}),vlN=(t,o)=>({n:"nar",t,...(o||{})}),vlK=(t,s)=>({n:"npc",who:"Cocoa",img:"koko"+(s?"_laugh":""),t}),vlTr=(id,t,f)=>({n:id,f:f||"happy",l:"train",t});
const vlEnd=c=>(G,L)=>{fvCardGive(G,"fev_val_"+c);if(L&&!(L.ev||{})[c]){L.ev=L.ev||{};L.ev[c]=1;if(G.F[c]&&G.F[c].camp==="player")add(G,c,"bond",2);}};
/* an evening of the player's choice */
UPG_MODAL.fevdate=m=>{const L=fevOf(G,"val");return `<h2>Who will you spend tonight with?</h2><div class="fvp">${THAI_IDS.filter(id=>G.F[id]).map(id=>{const d=(L.ev||{})[id];return `<button data-act="fevdate" data-v="${id}" ${!d&&!L.dt?"disabled":""}><img src="${ASSET}${id}_val${d?"":"_fl"}.webp" alt=""><b>${NM(id)}</b><small>${d?"See it again":CARDS["fev_val_"+id].t}</small></button>`;}).join("")}</div>`;};
Object.assign(ACT,{fevdates:()=>{UI.modal={type:"fevdate"};render();},fevdate:d=>{const L=fevOf(G,"val"),n=!(L.ev||{})[d.v];if(n){if(!L.dt)return;L.dt--;}evTrack("fest_evening",{id:d.v,again:n?0:1});FXG.story("val","v_"+d.v,()=>{if(n){UI.modal={type:"fevgot",k:"val",got:[{t:`SR card “${CARDS["fev_val_"+d.v].t}”`,img:CARD_ART["fev_val_"+d.v].f+".webp"}]};render();}else fevHub("val");});}});
/* rose petals over the whole picture, for as long as the last song lasts */
function vlPetals(){try{if(RMK.calm())return;const d=document.createElement("div");d.className="vlpt";for(let i=0;i<26;i++){const p=document.createElement("i");p.style.cssText=`left:${(i*37+7)%100}%;--d:${(Math.random()*5).toFixed(2)}s;--t:${(5+Math.random()*4).toFixed(2)}s;--x:${Math.round(Math.random()*120-60)}px;background:${["#ff5a8a","#ff9ac0","#ffd0e0","#e83a6a"][i%4]}`;d.appendChild(p);}const sc=UI.scene,n=setInterval(()=>{if(!UI.scene||UI.scene!==sc){d.remove();clearInterval(n);return;}/* never over the words */const b=document.querySelector(".vn .vbox");if(b)d.style.bottom=Math.max(0,innerHeight-b.getBoundingClientRect().top)+"px";},150);document.body.appendChild(d);}catch(e){}}
(()=>{const s=document.createElement("style");s.textContent=".vlpt{position:fixed;inset:0 0 210px;z-index:60;pointer-events:none;overflow:hidden}.vlpt i{position:absolute;top:-20px;width:12px;height:9px;animation:vlpt var(--t) steps(46) var(--d) infinite both}@keyframes vlpt{0%{transform:none;opacity:0}8%{opacity:1}50%{transform:translate(var(--x),52vh) rotate(200deg)}92%{opacity:1}100%{transform:translate(calc(var(--x)*-.4),106vh) rotate(420deg);opacity:0}}";document.head.appendChild(s);})();
/* the last song: whoever is in the camp can be asked; the ones closest to the player first, five at most, and the whole ring as the last choice */
const VL_D={
 kati:["Kati slaps her hand into yours with full force. It feels less like a dance and more like touching gloves.","I can't dance! I only know footwork!","Two steps forward, one step back. She leads, you follow, and you both laugh when you bump into the corner post.","…My heart's going faster than the song. I must have warmed up too much."],
 mali:["Mali looks at the hand held out to her, then looks left and right to see who it's for.","…For me?","She dances so lightly. A petal lands in her hair, and she leaves it there.","I usually like being the one who gives. But tonight… I'll take this one."],
 rin:["Rin takes off her glasses, wipes them, puts them back on, and only then gives you her hand.","In theory this is in three-time. One, two…","By the second round she has stopped counting.","…I've lost count. Oh well."],
 ploy:["Ploy scowls at the hand you're holding out for five whole seconds, then takes it, tighter than she needs to.","One song. For the sake of the event.","She doesn't look at you once during the whole song. She doesn't let go either.","…The song's too short. Who picked it?"],
 fah:["Fah jumps down from the corner post and grabs your hand before you have even held it out.","Too slow! I've been waiting since the first song.","She spins one turn too fast for the music, then stops dead, close enough that you can smell chocolate.","…Don't go anywhere yet. I'm not even dizzy."],
 prod_B:["Baiyok stares at her own feet. Then she stares at yours.","I watched the others for three songs. I've copied all the steps.","Then she steps on your foot with the very first step.","…There's nobody to copy this one from. Nobody has ever held out a hand to me before."],
 pailin:["Pailin stops her watch, then puts her hand in yours.","I'm strong, you know. If I squeeze too hard, tell me.","She holds your hand far more gently than she warned you she would.","…I'm not timing this one. I want it to last as long as it lasts."],
 baibua:["Baibua greets you with a wai first, then lays her hand softly in yours.","I'm sorry in advance, if I step on your feet.","She doesn't step on you once. She moves as softly as a fingernail dance.","…My heart is beating so hard. Can you hear it?"],
 tabtim:["Tabtim laughs out loud and drags you straight to the middle of the ring.","Let's dance!","She dances twice as fast as the song. Then, all of a sudden, she slows down, until she is slower than the music.","…I'm no good at being quiet. But right now I don't know what to say."],
 chaba:["Chaba looks at your hand, then at the people around the ring.","…Can't dance.","She takes your hand anyway, and sways gently, like a boat when the wind has dropped.","…This is nice too."],
 alicia:["Camera flashes light up all around the ring. Alicia turns her back on every one of them.","I'm not here to put on a show for anyone tonight.","She takes one step out of time, and doesn't fix it.","Don't post this. …Let's keep it just for the two of us."]};
const vlDance=G=>{const five=id=>THAI_IDS.includes(id),L=Object.keys(VL_D).filter(id=>fvIn(G,id)||(five(id)&&G.F[id]&&G.F[id].camp==="player")).sort((a,b)=>(G.F[b].bond||0)-(G.F[a].bond||0)).slice(0,5);
 return [...L.map(id=>{const D=VL_D[id],lk=five(id)?"val":"casual";return {t:`Hold out your hand to ${NM(id)}`,fx:()=>evTrack("fest_dance",{id}),then:[vlN(D[0]),{n:id,l:lk,f:id==="ploy"||id==="chaba"?"pout":"happy",t:D[1]},vlN(D[2]),{n:id,l:lk,f:"flustered",t:D[3]}]};}),
  {t:"Hold out your hands to everyone",fx:()=>evTrack("fest_dance",{id:"all"}),then:[vlN("You hold out both hands. Everyone joins hands with everyone else, one big circle around the ring."),vlG("kati","This is the most fun! Nobody has to stand and watch!"),vlN("The circle spins faster and faster until Kru Daeng flies off."),vlG("mali","Grab him, quick~!")]}];};
FXG.reg("val",{song:"rm_choco",fit:"val",fitn:id=>({kati:"Heart Sweater",mali:"Pink Café Dress",rin:"Soft Green Cardigan",ploy:"Violet Knit Dress",fah:"Little Tiger Hoodie"})[id]||"Valentine",
 band:G=>[...THAI_IDS.filter(id=>G.F[id]).map(id=>({f:`${id}_val_sheet.webp`})),{f:"koko_sheet.webp"}],
 track:[{at:3,t:"a Valentine outfit of your choice",pick:1,give:()=>({t:""})},{at:8,t:"a Valentine night with someone",give:(G,L)=>{L.dt=(L.dt||0)+1;return {t:"Choose who to spend an evening with",img:"ssr_val_mali.webp"};}},{at:13,t:"One more outfit, and ✦40",pick:1,also:1,give:G=>fvDust(G,40)},{at:18,t:"One more night, and ฿3,000",give:(G,L)=>{L.dt=(L.dt||0)+1;fvCash(G,3000);return {t:"One more night, and ฿3,000",img:"ssr_val_fah.webp"};}},
  {at:24,t:"Every outfit and every remaining night",give:(G,L)=>{fvDress(G,L,THAI_IDS);L.pick=0;L.dt=5;return {t:"Every outfit, and every night that is left",img:"kati_val.webp"};}}],
 acts:[{id:"choco",n:"Chocolate Kitchen",s:"Pour straight, sprinkle on time",img:"bg_val_kitchen.webp",pos:"40% 60%",open:cb=>VLC.open(cb)},{id:"box",n:"Catch If You Can",s:"Race with Cocoa",img:"bg_val_stage.webp",pos:"50% 70%",open:cb=>VLB.open(cb)}],
 extra:(G,L)=>L.dt||Object.keys(L.ev||{}).length?`<button class="btn ${L.dt&&THAI_IDS.some(id=>G.F[id]&&!(L.ev||{})[id])?"gold":""} fvpk" data-act="fevdates">Valentine nights ${L.dt&&THAI_IDS.some(id=>G.F[id]&&!(L.ev||{})[id])?" · you can choose":""} ▸</button>`:"",
 scenes:{
  a:{n:"The Present Champion",bg:"valstage",look:"train",steps:G=>[
   vlN("Valentine's Day is near. The market in front of the temple has a new stage, with pink paper umbrellas hung all across the sky."),
   vlTr("rin","This year's event is called “How Many Boxes?” Each camp sends someone up for a show bout. If the crowd likes her, they throw her gift boxes."),
   vlTr("kati","So whoever gets the most boxes just wins? There's no judge?"),
   vlTr("rin","There isn't one. No scores, no rounds. …I find these rules hard to accept.","pout"),
   vlN("Somebody stops beside the stage: an apron smeared with chocolate, a pair of gloves hung around her neck."),
   vlK("Hi there! I'm Cocoa. Chocolate by day, show bouts by night. I've won this event three years running.",1),
   vlK("Last year I got two hundred and ten boxes. I had to rent a truck to get them home.",1),
   vlTr("mali","Two hundred and ten! Who helps you unwrap them~?"),
   vlK("…Just me. It took four days."),
   vlN("She answers quickly, then smiles even more quickly."),
   vlTr("fah","Four days, all alone? That's sad. Call me this year. I unwrap fast."),
   vlTr("ploy","You just want to eat her sweets."),
   vlK("Haha. …Beat me, and I'll let you unwrap all of them.",1),
   {n:"coach",t:"Whatever you throw, mind my face. Last year somebody threw a durian."},
   vlTr("mali","Does a durian count as a present~?"),
   {n:"coach",t:"The one who threw it said it was with love."},
   vlN("Auntie Taew comes by pushing a pot of chocolate the size of a gas tank, and stops to listen for a while."),
   {n:"npc",who:"Auntie Taew",t:"All this counting how many boxes you'll get. Has any of you thought about who you'd like to give one to?"},
   vlN("They look at one another. Nobody had thought of that at all."),
   {n:"npc",who:"Auntie Taew",t:"Anyone can give something from a shop. But something you made yourself? They can tell, you know. Come on, to the kitchen. Wash your hands first."},
   vlTr("rin","…If we make it ourselves, can we give it to anyone?","flustered"),
   vlTr("ploy","Why do you ask? …I was just wondering too, that's all.","flustered"),
   vlN("All five glance at you at the same moment, then look away at the same moment."),
   ...(fvIn(G,"pailin")?[{n:"pailin",l:"casual",t:"At the lab we celebrated Valentine's by not having meetings. This year I'd like to try it with chocolate."}]:[]),
   ...(fvIn(G,"prod_B")?[{n:"prod_B",l:"casual",t:"I've only ever counted other people's boxes. …I've never made one for anybody. Where do I start?"},vlTr("mali","You start by washing your hands, Baiyok~")]:[]),
   {choice:[{t:"“Then let's make some for everybody.”",then:[vlTr("rin","That would take fourteen kilos of chocolate."),vlTr("ploy","And who washes the pot?"),vlN("Everyone looked at Kru Daeng.")]},{t:"\"Cocoa, want to make some with us?\"",then:[vlK("I'm… the competition, you know."),{n:"npc",who:"Auntie Taew",t:"Rivals wash their hands too. So do chefs."},vlK("…Yes, Auntie.",1)]}]},
   vlN("Tonight there are two places to go: Auntie Taew's chocolate kitchen, and a stage where the boxes never stop raining down.")]},
  b:{n:"Two Hundred and Ten Boxes",at:13,bg:"valkitchen",look:"train",steps:G=>[
   vlN("Ten at night. The camp kitchen is still lit. Cocoa comes to help with the chocolate every night. Tonight she has brought her own boxes to unwrap."),
   vlTr("mali","There are so many~ What do they say?"),
   vlK("I'll read you some. “To the champion” … “For the beautiful champion” … “I love the champion most of all”"),
   vlTr("kati","So many people love you! That's great!"),
   vlK("Yes. …They love the champion.",1),
   vlN("She turns over the next card, and the next, as if she were looking for something."),
   vlTr("rin","What are you looking for, Cocoa?"),
   vlK("My name. Three years, more than six hundred boxes, and not a single one says “Cocoa”."),
   vlN("The kitchen went so quiet you could hear the chocolate bubble."),
   vlTr("ploy","…I know the feeling. At my old camp they only ever shouted my ring name. Nobody knew what I liked to eat."),
   vlTr("fah","So what do you like to eat?"),
   vlTr("ploy","Omelette on rice.","flustered"),
   vlTr("fah","Got it."),
   vlTr("kati","What about you, Cocoa? What do you like? I'm not asking the champion. I'm asking Cocoa."),
   vlK("…Chocolate. Funny, isn't it? I sell it every day, but nobody has ever made any for me."),
   vlK("People are too scared to give chocolate to a chef. They think I'll score it.",1),
   vlN("Auntie Taew picks up an elephant mould, washes it, and sets it down in front of Mali. She doesn't say a word."),
   vlK("It's late. I should go. See you in the ring tomorrow.",1),
   vlN("As soon as the door closes, the whole kitchen looks at one another.",{show:[]}),
   vlTr("mali","Shall we make one for her~? With her real name on it."),
   vlTr("kati","Yes! I'll do the ears!"),
   vlTr("rin","I'll draw the design. An elephant, four centimetres tall."),
   vlTr("fah","I'll taste it."),
   vlTr("ploy","Somebody get Fah away from that stove.","angry"),
   {choice:[{t:"Help tie the bow",then:[vlTr("ploy","…You're good at bows. Where did you learn that?","flustered")]},{t:"Help wash the pot",then:[{n:"coach",t:"Finally, somebody thought of that."}]}]},
   vlN("The kitchen light goes out at one in the morning. On the table there is one box for Cocoa, and several more that each of them made in secret. Nobody will say who theirs is for.")]},
  c:{n:"The Last Song",at:24,bg:"valstage",look:"val",steps:G=>[
   vlN("The last night. The pile of boxes is taller than the corner posts. The judges have run out of fingers and are borrowing the crowd's."),
   vlG("rin","Our camp's total passed hers. Yesterday, in fact."),
   vlK("Congratulations. No need to rent a truck this year.",1),
   vlN("She is very good at smiling. Mali sees that smile and is the first to walk over, because Mali knows that kind of smile well."),
   vlG("mali","It's not over yet. There's one more box. This one is for Cocoa."),
   vlN("A small box with a crooked bow. Inside is a chocolate elephant with a broken trunk. The card is written in five different hands: “For Cocoa. No scoring.”"),
   vlK("…For Cocoa."),
   vlN("She reads those words over and over."),
   vlK("Crooked bow. Uneven surface. Broken trunk. …A perfect ten."),
   vlG("kati","It says not to score it! …Why are you crying? Is it bitter?","surprised"),
   vlK("It's not bitter at all. It's the sweetest thing I've ever eaten.",1),
   vlG("fah","The trunk broke because I had a taste. I didn't drop it."),
   vlG("ploy","You could train with us next year. …We happen to need someone to wash pots.","pout"),
   vlN("One box is left under the pile. No name. Only half the chocolate is there, and it has marks from a som tam spoon."),
   {n:"npc",who:"Auntie Taew",t:"Oh, whose was that? I thought it was leftovers. Very nice, by the way."},
   {n:"coach",t:"…I bought it for you. For the twenty-three plates of papaya salad I owe."},
   {n:"npc",who:"Auntie Taew",t:"Twenty-six."},
   {fx:vlPetals},
   vlN("The stage lights dim until only one is left. Rose petals drift down from the paper umbrellas. The band announces the last song.",{show:[]}),
   vlK("The last song is a tradition here. If there's someone you want to thank, hold out your hand to them.",1),
   vlN("Nobody moves. Some look at the floor. Some look at the light. …But all of them are standing turned toward you.",{show:[]}),
   {choiceFn:vlDance},
   vlN("The song ends slowly. Nobody hurries to let go."),
   vlN("Around the ring the others start to dance too. Kru Daeng has stepped on Auntie Taew's foot twice. Cocoa spins in the middle of them all, laughing louder than anyone.",{show:[]}),
   vlN("This year Cocoa goes home with a single box. She can carry it herself. No truck needed."),
   vlN("As for the boxes each of them made in secret… the next morning they stand in a row outside your door, every one of them. None says who it is from. You know every single one."),
   ...(kdTani(G)?[vlN("And one more, wrapped in a banana leaf folded into a heart. Nobody in the camp will admit to making this one.")]:[])]},
  v_kati:{n:"With Kati",bg:"backstage",look:"val",end:vlEnd("kati"),steps:G=>[
   vlN("Backstage. The crowd had gone home and nobody had moved the boxes. There was a cut on your hand from a ribbon."),
   vlG("kati","Sit! I'll wrap it for you. Hand wraps are my speciality."),
   vlN("She wrapped it three times slower than she does her own.",{cg:"ssr_val_kati"}),
   vlG("kati","I'm always the one getting wrapped. I never knew this side was so… nerve-racking."),
   {choice:[{t:"Ask her \"Is it too tight?\" instead",then:[vlG("kati","I'm supposed to be the one who asks that! …Is it too tight?","flustered")]},{t:"Sit still until she is done",then:[vlN("She wrapped past the wrist and all the way to the elbow before she noticed."),vlG("kati","…There was some left over.","flustered")]}]},
   vlG("kati","I got so many boxes today, but I can't remember which came from who."),
   vlG("kati","But this hand I'll remember. I tied my own name into the knot."),
   vlN("At the wrist there was a knot shaped like a K, a bit crooked. It stayed there for days.")]},
  v_mali:{n:" and Mali",bg:"food",look:"val",end:vlEnd("mali"),steps:G=>[
   vlN("The dumpling stall at the end of the market had two seats left. Mali had given presents to every table until her bag was empty."),
   vlG("mali","You brought me here when I had just joined the camp. Remember~? Tonight it's on me. The first bite goes to somebody else. That's Mali's rule."),
   vlN("The spoon arrived, with a curl of steam floating exactly in between.",{cg:"ssr_val_mali"}),
   {choice:[{t:"Take the first bite, and give her the second",then:[vlN("Mali looked at the spoon coming back as if she had never seen a spoon before."),vlG("mali","…This isn't in the rules.","flustered")]},{t:"\"And who feeds Mali?\"",then:[vlN("She opened her mouth to answer, and no answer came out."),vlG("mali","…Nobody has ever asked me that.","flustered")]}]},
   vlG("mali","I like giving. When I give, I know what face to make. It's getting that I'm no good at."),
   vlN("The face she did not know how to make was the loveliest one of the night."),
   vlG("mali","The dumplings are gone… shall we order another bowl? I don't want to go home yet~")]},
  v_rin:{n:"With Rin",bg:"mountain",look:"val",end:vlEnd("rin"),steps:G=>[
   vlN("Wooden steps on a hillside, the orange sky turning violet. Rin opened her notebook to a new page and wrote nothing at all."),
   vlG("rin","In this one I write down every time you praise me. Thirty-seven times, not counting the ones for the whole team."),
   vlG("rin","But I'm leaving today's page.",),
   vlN("She turned the notebook round. It really was blank. Not even the date.",{cg:"ssr_val_rin"}),
   {choice:[{t:"\"Why leave it blank?\"",then:[vlG("rin","If I write, I have to look down… I don't want to look down today.","flustered")]},{t:"Ask for the pen and draw a sun on it",then:[vlN("It was a very crooked sun. Rin looked at it for a very long time."),vlG("rin","…It's off by twelve degrees. Don't you dare fix it.","flustered")]}]},
   vlG("rin","I always thought that if I wrote it down I wouldn't forget. But the day I remember best is the day I left my notebook behind."),
   vlN("The last light slipped behind the hills. Only then did Rin realise she had not timed it.")]},
  v_ploy:{n:"With Ploy",bg:"hall",look:"val",end:vlEnd("ploy"),steps:G=>[
   vlN("The arena was empty. Ploy stood sideways and held out a box without looking where she was holding it."),
   vlG("ploy","Take it. It's from the camp. Not from me.","pout"),
   vlN("Its ribbon was tied tighter than any other in the camp.",{cg:"ssr_val_ploy"}),
   {choice:[{t:"\"Did you make it yourself?\"",then:[vlG("ploy","No. …Auntie Taew made it. I just poured it, sprinkled it, boxed it, tied the ribbon. And started over four times.","flustered")]},{t:"Take it, and wait quietly",then:[vlN("Ten seconds went by. The hand holding it out had not moved."),vlG("ploy","…Open it, then. Are you going to make me stand here all night?","flustered")]}]},
   vlN("Under the lid was your name, written so small you had to hold it close to read."),
   vlG("ploy","I'm no good at saying nice things. If punches could talk, I'd be the best speaker in this camp."),
   vlG("ploy","…So don't make me say it twice. Just eat."),
   vlN("She walked three steps ahead, then stopped to wait, pretending to tie her shoelaces. Those shoes have no laces.")]},
  v_fah:{n:"With Fah",bg:"gym_night",look:"val",end:vlEnd("fah"),steps:G=>[
   vlN("Twelve open boxes on the practice ring, every one of them empty. In the middle sat a tiger with chocolate on her cheek."),
   vlG("fah","Eating contest. The loser has to tell one truth."),
   vlN("She was ahead eleven to one. Then, at the very last piece, she stopped."),
   vlN("She held it out, though her eyes were still following it.",{cg:"ssr_val_fah"}),
   {choice:[{t:"Break it in two and give half back",then:[vlN("The half that went back was a little bigger. Fah noticed."),vlG("fah","…That's not an even split. Now I owe you.","flustered")]},{t:"\"Why did you save it?\"",then:[vlG("fah","Because this one's the best. If I eat it, it's just gone.","flustered")]}]},
   vlG("fah","Then I lose. …The truth is, I don't keep things, much. I move a lot, and stuff gets heavy."),
   vlG("fah","But this wrapper's flat. It fits in a pocket."),
   vlN("She folded the wrapper into a tiny elephant and put it in her hoodie pocket, the one she never keeps anything in.")]}}});
