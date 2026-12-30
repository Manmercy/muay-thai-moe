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
const VLI="val_items.webp",VL_K=["拳套","爱心","大象","蒙空"];

/* ---------- 1) the chocolate line: pour at the first tap, sprinkle at the second; a red flag means "no topping, please" ---------- */
const VLC=fxGame("fxval1",{name:"巧克力厨房",song:"rm_choco",go:"开火！",need:[45,150,330],ask:"谁来厨房帮忙？",leads:THAI_IDS,face:k=>k+"_val_sheet.webp",win:"每一颗都甜得刚刚好！",ok:"比想象中好看",lose:"有点糊，但还能吃",outT:2,T0:42,fg:[.045,.022,.12],cut:i=>i+"_val.webp",rv:["可可",620],
 tw:[{id:"fast",n:"狂飙传送带",s:"比平时更快，手要快"},{id:"flag",n:"挑剔的客人",s:"红旗特别多，看清楚再撒"},{id:"twin",n:"成对订单",s:"模具两个两个来"}],
 say:{w:[["mali","阿黛姨尝了三块，说还不确定味道～"],["rin","一点巧克力都没剩。……是不是有人舔碗了？"]],o:[["kati","这个歪了，不过是故意歪的！"],["ploy","挺好看的，先别笑"]],l:[["fah","哪里焦了，这叫浓郁"],["mali","焦的部分茉莉自己吃～"]]},img:["bg_val_kitchen.webp",VLI,...THAI_IDS.map(i=>i+"_val_sheet.webp")]});
fvAdd(VLC,{T:42,
 fired(){for(const m of this.st.q)if(m.flag&&!m.s)m.flag=false;},
 tip:()=>"模具到<b>左框</b>按倒 · <b>右框</b>按撒<br>插<b>红旗</b>的不用撒",
 hud(){const S=this.st;RMK.hud(this,`<span class="sp fxtm"><b id="vcT" style="width:100%"></b></span><b class="fxsc" id="vcS">${Math.round(S.sc||0)}</b>`);},
 keys(){RMK.ctl(this,`<button class="btn" data-kd="0">倒</button><button class="btn primary" data-kd="1">撒</button>`);},
 start(){Object.assign(this.st,{q:[],nx:0,c:0,dn:[],bx:0,pr:0,sp:0,cheer:0,sad:0,n:0,out2:[]});},
 /* distance in beats: the belt moves one step an eighth, a mould is under the tap at step 8 and under the shaker at step 14 */
 v(){return RMS.choco.bpm*(1+Math.min(.34,this.st.t*.009))*(this.is("fast")?1.22:1)/30;},
 x(d){const S=this.st;return S.x1+(d-8)*S.sp1;},
 add(n,q){const S=this.st;S.sc+=this.pts(n);if(q!=="m")this.feed(q==="b"?"p":q);S.N[q]=(S.N[q]||0)+1;const e=document.getElementById("vcS");if(e)e.textContent=Math.round(S.sc);},
 touch(X){this.key(X<(this.st.x1+this.st.x2)/2?"0":"1");},
 key(k){const S=this.st,a=+k,at=a?14:8,X=a?S.x2:S.x1;let b=null;for(const m of S.q){const d=Math.abs(m.d-at);if(d<1.5&&!(a?m.s:m.p)&&(!b||d<Math.abs(b.d-at)))b=m;}if(a)S.sp=.22;else S.pr=.22;RMK.sfx(a?"vldust":"vlpour");
  if(!b){S.c=0;return;}const d=Math.abs(b.d-at),q=d<(S.fv>0?.7:.42)?"p":d<(S.fv>0?1.3:.95)?"g":"m";if(q==="m")this.feed("m");
  if(a){if(b.flag){this.feed("m");b.s="x";S.c=0;S.sad=.7;RMK.pop(this,X,S.by-S.iw*2.1,"这个不撒！","m");RMK.sfx("fvfft");return;}if(!b.p){b.s="x";S.c=0;RMK.pop(this,X,S.by-S.iw*2.1,"还没倒呢！","m");return;}b.s=q;}else b.p=q;
  if(q==="m"){S.c=0;RMK.pop(this,X,S.by-S.iw*2.1,"洒了一点","m");this.add(1,"m");return;}
  S.c++;this.add((q==="p"?2:1)+Math.min(2,Math.floor(S.c/8)),q);RMK.pop(this,X,S.by-S.iw*2.1,q==="p"?(S.c>5?`甜！ ×${S.c}`:"甜！"):"好",q);RMK.sfx("whrise"+Math.min(8,S.c>>1));RMK.burst(S,X,S.by-S.iw*.4,q==="p"?10:5,a?["#fff","#ffd34d","#ff8a6a"]:["#7a3a1a","#a8562a","#d98a4a"],150,460,.5,5);if(S.c%10===0){S.cheer=1;RMK.sfx("rgcrowd");}},
 step(dt,now){const S=this.st;this.frame(dt);const W=S.W,H=S.H;S.by=H*.86;S.x1=W*.3;S.x2=W*.72;S.sp1=(S.x2-S.x1)/6;S.iw=Math.min(W*.24,H*.2,120);S.pr=Math.max(0,(S.pr||0)-dt);S.sp=Math.max(0,(S.sp||0)-dt);S.cheer=Math.max(0,(S.cheer||0)-dt);S.sad=Math.max(0,(S.sad||0)-dt);if(!S.q){S.q=[];S.out2=[];S.dn=[];S.bx=0;}
  if(S.phase!=="play")return;const v=this.v(),left=this.T-S.t,b=document.getElementById("vcT");if(b){b.style.width=Math.max(0,left/this.T*100)+"%";b.parentNode.classList.toggle("lo",left<8);}if(left<8)RMU.last();
  S.run=(S.run||0)+v*dt;for(const m of S.q)m.d+=v*dt;
  if(left>3.4&&S.run>=S.nx){S.n++;/* the gaps are musical: four steps, then threes, then a pair */const g=this.is("twin")?S.n%2?2.3:5:S.n<4?5:[4,3,4,3,5,2.5][Math.floor(Math.random()*(S.n<14?4:6))];S.nx=S.run+g;S.q.push({d:-1,k:Math.floor(Math.random()*4),p:null,s:null,flag:!(S.fv>0)&&S.n>(this.is("flag")?1:3)&&Math.random()<(this.is("flag")?.56:.24)});}
  for(const m of S.q){if(!m.p&&m.d>9.5&&!m.mi){m.mi=1;S.c=0;this.feed("m");S.N.m++;RMK.pop(this,S.x1,S.by-S.iw*2.1,"忘了倒！","m");}if(m.p&&!m.flag&&!m.s&&m.d>15.5&&!m.mt){m.mt=1;S.c=0;this.feed("m");S.N.m++;RMK.pop(this,S.x2,S.by-S.iw*2.1,"忘了撒！","m");}
   if(m.p&&m.flag&&!m.s&&m.d>15.2&&!m.fk){m.fk=1;m.s="ok";this.add(2,"g");S.c++;RMK.pop(this,S.x2,S.by-S.iw*2.1,"按要求完成！","p");}
   if(m.d>18.2&&!m.gone){m.gone=1;if(m.p&&m.p!=="m"&&(m.flag?m.s==="ok":m.s&&m.s!=="x")){S.dn.push(m.k);if(S.dn.length>=4){S.bx++;S.dn=[];S.cheer=1.2;this.add(6,"b");RMK.sfx("vlbox");RMK.punch(this,1.1);RMK.pop(this,W*.5,H*.24,`装满第几盒：${S.bx}!`,"p big");S.out2.push({t:0});RMK.burst(S,W*.86,H*.4,24,["#ff5a9a","#ffd34d","#fff"],260,360,.8,7);}}}}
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
    fvT(x,a?"撒":"倒",X,y-iw*.17,Math.max(18,iw*.24),"#fff");
    /* the frame */const fz=iw*.56,t=d<.95?6:4,fy=by-iw*1.02,fh=iw*1.04,L=iw*.2;for(const sx of [-1,1])for(const sy of [0,1]){const cx=X+sx*fz,cy=fy+sy*fh;fvR(x,sx<0?cx-2:cx-L-2,cy-2,L+4,t+4,"#0d0818");fvR(x,cx-(sx<0?0:t)-2,(sy?cy-L:cy)-2,t+4,L+4,"#0d0818");fvR(x,sx<0?cx:cx-L,cy,L,t,col);fvR(x,cx-(sx<0?0:t),sy?cy-L+t:cy,t,L,col);}
    if(d<(fw?.7:.42)&&S.n<9)fvT(x,"按！",X,fy-iw*.02,24,"#ffd34d");};
  if(S.pr>0){const u=S.pr/.22;fvR(x,S.x1-9,ny,18,by-iw*.45-ny,"#2a120a");fvR(x,S.x1-7,ny,14,(by-iw*.45-ny)*(1.1-u*.1),"#7a3a1a");fvR(x,S.x1-4,ny,4,by-iw*.45-ny,"#b8683a");}if(S.sp>0)for(let i=0;i<9;i++)fvR(x,S.x2+(i*37%50-25)*iw/90,ny+((now/3+i*53)%(iw*.7)),4,5,["#fff","#ffd34d","#ff8a6a"][i%3]);
  if(S.fv>0)for(let i=0;i<14;i++)fvR(x,(i*97+now/7)%W,by+4+(i*31%8),6,4,"#ffd34d");for(const m of S.q){const X=this.x(m.d),r=m.p&&m.p!=="m"||m.p?m.s&&m.s!=="x"&&m.s!=="ok"?2:1:0;if(X<-iw||X>W+iw)continue;const hop=m.d>18?-Math.sin(Math.min(1,(m.d-18)/2.4)*3.1)*iw*.6:0;fvI(x,VLI,m.k,r,X,by+iw*.1+hop,iw,{ay:.98,a:m.p==="m"?.85:1});if(S.fv>0){const g=now/120+m.d;for(let i=0;i<4;i++)fvR(x,X+Math.cos(g+i*1.57)*iw*.5-4,by-iw*.45+hop+Math.sin(g+i*1.57)*iw*.4-4,8,8,i%2?"#fff3b8":"#ffd34d");}if(m.flag){fvR(x,X+iw*.3,by-iw*.95+hop,4,iw*.55,"#0d0818");fvR(x,X+iw*.3+4,by-iw*.95+hop,iw*.24,iw*.17,"#0d0818");fvR(x,X+iw*.3+4,by-iw*.95+2+hop,iw*.24-2,iw*.17-4,"#ff4a4a");}}
  sta(S.x1,S.pr>0,"#a8562a",0);sta(S.x2,S.sp>0,"#6a58a0",1);
  /* the box that fills up, four at a time */
  const bx=W-Math.min(62,W*.15),bw=Math.min(W*.24,104);fvI(x,VLI,S.out2.length?0:1,3,bx,Math.max(62,H*.13),bw*(1+(S.out2.length?.18:0)),{a:1});for(let i=0;i<4;i++){fvR(x,bx-34+i*18,Math.max(62,H*.13)+bw*.5,14,10,"#0d0818");fvR(x,bx-32+i*18,Math.max(62,H*.13)+bw*.5+2,10,6,i<(S.dn||[]).length?"#ffd34d":"#4a3f6b");}fvT(x,"×"+(S.bx||0),bx-bw*.72,Math.max(62,H*.13)+8,24,"#ffe9b0");
  for(const o of S.out2){const u=o.t/1.2;for(let i=0;i<3;i++)RMK.put(x,RMK.heart(),bx-20+i*20+Math.sin(u*8+i)*10,H*.13-u*H*.1-i*8,2.6,{a:1-u});}
  if(S.phase==="out"||S.phase==="end")fvRain(S,x,W,H,S.dt||.016,44,["#ff5a9a","#ffc2dc","#ffd34d","#fff"]);RMK.parts(S,x,S.dt||.016);}});

/* ---------- 2) how many boxes: catch what the crowd throws, carry the pile to the red corner, and mind the durians ---------- */
const vlDur=()=>RMK.pix("vldur",30,30,x=>{x.fillStyle="#6a7a1e";x.beginPath();x.ellipse(15,17,11,11,0,0,7);x.fill();x.fillStyle="#a8b83a";x.beginPath();x.ellipse(13,15,8,8,0,0,7);x.fill();x.fillStyle="#d8dc6a";for(let i=0;i<14;i++){const a=i*2.4,r=3+i%4*2.6;x.fillRect(Math.round(14+Math.cos(a)*r),Math.round(16+Math.sin(a)*r),2,2);}x.fillStyle="#6a7a1e";for(let i=0;i<12;i++){const a=i/12*6.283;x.fillRect(Math.round(14+Math.cos(a)*12),Math.round(16+Math.sin(a)*12),3,3);}x.fillStyle="#7a4a1e";x.fillRect(13,1,4,6);});
const VLB=fxGame("fxval2",{name:"接得住吗",song:"rm_boxes",go:"扔过来吧！",need:[22,60,120],ask:"谁上台？",leads:THAI_IDS,face:k=>k+"_val_sheet.webp",win:"拿不动啦！",ok:"抱了满怀",lose:"榴莲有点多",outT:2.4,T0:42,fd:6.5,fg:[.05,.05,.3],cut:i=>i+"_val.webp",rv:["可可",320],
 tw:[{id:"wind",n:"冷风来袭",s:"礼盒随风飘"},{id:"big",n:"巨型礼盒",s:"一盒算三盒"},{id:"spot",n:"全场停电",s:"只剩一盏灯照着她"}],
 say:{w:[["kati","看不见路了，可是礼盒满满的！"],["ploy","我才没有高兴呢。……轻点放"]],o:[["mali","有一盒是糯米饭配猪肉～ 这才是真爱"],["rin","数了两遍都不一样。有人偷拿了一盒"]],l:[["fah","谁扔的榴莲，站起来一下"],["kati","榴莲也是礼物嘛，只是带刺！"]]},img:["bg_val_stage.webp",VLI,"koko_sheet.webp",...THAI_IDS.map(i=>i+"_val_sheet.webp")]});
fvAdd(VLB,{T:42,
 /* fire: every durian in the air turns into a heart */
 fired(){for(const o of this.st.it)if(o.k==="d"){o.k="h";RMK.burst(this.st,o.x,o.y,10,["#ff5a9a","#ffd34d"],160,300,.5,6);}},
 tip:()=>"<b>拖动手指</b>接盒子，再<b>跑去红色招牌</b><br>送到才算分，叠得越高越划算，小心榴莲！",
 hud(){const S=this.st;RMK.hud(this,`<span class="sp fxtm"><b id="vbT" style="width:100%"></b></span><small>可可 <b id="vbK">${S.k?S.k.n:0}</b></small><b class="fxsc" id="vbS">${Math.round(S.sc||0)}</b>`);},
 keys(){RMK.ctl(this,`<button class="btn" data-kd="0" aria-label="左">◀</button><button class="btn" data-kd="1" aria-label="右">▶</button>`);},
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
  const ac=(S.vx-ov)/Math.max(.001,dt)/W;S.lv+=(-S.ln*46-S.lv*5.2-ac*.42)*dt;S.ln+=S.lv*dt;const lim=.62-Math.min(.3,S.st.length*.022);if(S.st.length>3&&Math.abs(S.ln)>lim&&S.fv>0){S.ln=lim*Math.sign(S.ln);S.lv*=-.4;}else if(S.st.length>3&&Math.abs(S.ln)>lim){const n=Math.ceil(S.st.length*.4);this.drop(n);S.ln*=.4;S.lv=0;this.feed("m",.5);RMK.pop(this,S.x,this.topY(),"掉了！","m");RMK.sfx("vlcrash");}
  /* what comes down */
  S.nx-=dt;if(S.nx<=0&&left>1.2){const rain=left<9,p=S.t/this.T;S.nx=(rain?.2:.62-p*.24+Math.random()*.12)*(S.fv>0?.55:1);const r=Math.random(),k=!(S.fv>0)&&r<(rain?.1:.15+p*.05)?"d":this.is("big")&&r<.29?"B":r<.24?"g":r<.4?"h":"b",X=W*(.1+Math.random()*.82);S.it.push({k,x:X,y:-30,v:H*(.42+p*.2+Math.random()*.12)*(k==="d"?1.15:1),r:0,w:(Math.random()-.5)*3,sx:X+(Math.random()-.5)*W*.2});}
  const ty=this.topY();S.wd=this.is("wind")?Math.sin(S.t*.9)*W*.26:0;for(const o of S.it){if(S.wd)o.x=Math.max(W*.05,Math.min(W*.95,o.x+S.wd*dt));o.y+=o.v*dt*(o.k==="B"?.8:1);o.r+=o.w*dt;const px=S.x+S.ln*Math.max(0,S.st.length)*S.bs*.3;
   if(!o.g&&o.y>ty-S.bs*.5&&o.y<S.gy-S.gh*.25&&Math.abs(o.x-px)<S.bs*(o.k==="B"?1.3:.95)){o.g=1;if(o.k==="d"){this.feed("m");S.hurt=.8;S.sh=1;const n=Math.ceil(S.st.length/2);this.drop(n);RMK.pop(this,S.x,ty,n?"榴莲!! 全塌了":"哎哟，榴莲！","m");RMK.sfx("vlspike");if(n)RMK.sfx("vlcrash");RMK.burst(S,o.x,o.y,14,["#a8b83a","#d8dc6a","#6a7a1e"],240,500,.6,6);}
     else{this.feed("p",o.k==="B"?2:1);if(o.k==="B"){S.st.push("b","g","b");RMK.pop(this,S.x,ty-10,"巨型礼盒！+3层","p big");RMK.punch(this,1);}else S.st.push(o.k);S.lv+=(o.x-px)/S.bs*.5;RMK.sfx("vlcatch");if(o.k!=="B"&&S.st.length%5===0){RMK.pop(this,S.x,ty-10,`高 ${S.st.length} 层！`,"p big");RMK.sfx("whrise"+Math.min(8,S.st.length/2|0));}else RMK.punch(this,.25);}}
   /* Koko takes what falls on her side */
   if(!o.g&&o.k!=="d"&&o.y>S.gy-S.gh*1.15&&Math.abs(o.x-S.k.x)<S.bs*.8&&S.k.t<=0){o.g=1;S.k.n++;S.k.j=.35;S.k.t=.75;const e=document.getElementById("vbK");if(e)e.textContent=S.k.n;}
   if(!o.g&&o.y>S.gy){o.g=1;if(o.k!=="d")S.fs.push({k:o.k,x:o.x,y:S.gy-8,vx:(Math.random()-.5)*120,vy:-180,r:o.r,w:4,t:0});else RMK.burst(S,o.x,S.gy,6,["#a8b83a","#6a7a1e"],120,400,.4,5);}}
  S.it=S.it.filter(o=>!o.g);
  /* Koko's own feet: she goes for the nearest one on the right half */
  S.k.t-=dt;let g=null;for(const o of S.it)if(o.k!=="d"&&o.x>W*.52&&o.y>H*.1&&(!g||o.y>g.y))g=o;const kx=g?g.x:W*.82;S.k.v=Math.max(-W*.55,Math.min(W*.55,(kx-S.k.x)*5));S.k.x=Math.max(W*.5,Math.min(W*.94,S.k.x+S.k.v*dt));
  /* the red corner */
  if(S.st.length>=3&&!S.told){S.told=1;RMK.pop(this,W*.5,H*.3,"跑去红色招牌！","p big");}
  if(S.st.length&&S.x<W*.19){const n=S.st.length,p=n+Math.floor(n*(n-1)/6);this.add(p,"p");S.pile+=n;S.bank=.6;for(let i=0;i<n;i++)S.pl.push({k:S.st[i],t:-i*.04});S.pl=S.pl.slice(-26);S.st=[];S.ln=0;S.lv=0;RMK.pop(this,W*.3,H*.4,`+${p}${n>6?" 好大一堆！":""}`,"p big");RMK.sfx("vlbox");RMK.sfx("coin");RMK.burst(S,W*.12,S.gy-40,12+n*2,["#ff5a9a","#ffd34d","#fff"],260,400,.7,7);RMK.punch(this,Math.min(1.4,.4+n*.1));}
  for(const p of S.pl)p.t+=dt;if(left<=0){if(S.st.length){this.add(S.st.length,"g");}this.over();}},
 drop(n){const S=this.st;for(let i=0;i<n&&S.st.length;i++){const k=S.st.pop(),y=this.topY();S.fs.push({k,x:S.x+S.ln*S.st.length*S.bs*.3,y,vx:(Math.random()-.5)*340+S.ln*260,vy:-240-Math.random()*160,r:0,w:(Math.random()-.5)*12,t:0});}},
 last(){const S=this.st;RMK.sfx("rgcrowd");},
 res(){const S=this.st;return `<span>${S.sc>S.k.n?"赢了可可":"可可领先"} ${S.pile} : ${S.k.n}</span>`;},
 item(x,k,X,Y,w,r){if(k==="d")RMK.put(x,vlDur(),X,Y,w/26,{r});else{const c=k==="b"||k==="B"?3:k==="h"?0:2;fvI(x,VLI,c,3,X,Y,w*(k==="B"?2.2:k==="g"?1.25:1.18),{r});}},
 paint(x,W,H,now){const S=this.st,wide=W>H*1.2;if(!RMK.cover(x,"bg_val_stage.webp",0,0,W,H,.5,.6,wide?1.25:1.5))RMK.grad(x,0,0,W,H,"#1a1440","#4a1a3a");if(!S.gh)return;const gy=S.gy,gh=S.gh,bs=S.bs;
  /* the drop-off: a red mat, a sign with an arrow over it, and the pile that grows on it */
  {const n=(S.st||[]).length,zw=W*.2,go=S.phase==="play"&&n>=2,bl=Math.floor(now/170)%2,top=gy-gh*1.5;x.save();x.globalAlpha=go?.34+.16*Math.sin(now/120):.16;x.fillStyle="#ffd34d";x.fillRect(0,top+34,zw,gy-top-34);x.restore();fvR(x,0,gy-6,zw+4,18,"#0d0818");fvR(x,0,gy-3,zw,12,go&&bl?"#ff6a6a":"#c8323a");for(let i=0;i<4;i++)fvR(x,4+i*zw/4,gy-3,zw/9,12,"#ffffff55");
   fvR(x,2,top-4,zw+8,42,"#0d0818");fvR(x,6,top,zw,34,go&&bl?"#ff6a6a":"#c8323a");fvR(x,6,top,zw,4,"#ffffff66");fvT(x,"送货",6+zw/2,top+24,Math.min(20,zw*.27),"#fff");const ay=top+44+(go?Math.abs(Math.sin(now/150))*12:0);for(let i=0;i<4;i++){fvR(x,6+zw/2-14+i*3.5,ay+i*5,28-i*7,7,"#0d0818");}for(let i=0;i<4;i++)fvR(x,6+zw/2-11+i*3,ay+i*5,22-i*6,5,"#ffd34d");
   if(S.phase==="play"&&n>=3){const p=Math.round(this.pts(n+Math.floor(n*(n-1)/6))),X=S.x,Y=Math.max(70,this.topY()-34);/* what the pile is worth, and the way to go */if(X>W*.24){const q=Math.abs(Math.sin(now/140))*10;for(let k=0;k<3;k++){const ax=X-gh*.36-k*18-q;for(let i=0;i<4;i++){fvR(x,ax-i*4-2,gy-gh*.55-i*4-2,8,8,"#0d0818");fvR(x,ax-i*4-2,gy-gh*.55+i*4-2-0,8,8,"#0d0818");}for(let i=0;i<4;i++){const c=k===Math.floor(now/110)%3?"#fff":"#ffd34d";fvR(x,ax-(3-i)*4,gy-gh*.55-i*4,5,5,c);fvR(x,ax-(3-i)*4,gy-gh*.55+i*4,5,5,c);}}}fvT(x,"送出可得 +"+p,Math.max(56,Math.min(W-56,X)),Y,18,"#ffd34d");}}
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
const vlG=(id,t,f)=>({n:id,f:f||"happy",l:"val",t}),vlN=(t,o)=>({n:"nar",t,...(o||{})}),vlK=(t,s)=>({n:"npc",who:"可可",img:"koko"+(s?"_laugh":""),t}),vlTr=(id,t,f)=>({n:id,f:f||"happy",l:"train",t});
const vlEnd=c=>(G,L)=>{fvCardGive(G,"fev_val_"+c);if(L&&!(L.ev||{})[c]){L.ev=L.ev||{};L.ev[c]=1;if(G.F[c]&&G.F[c].camp==="player")add(G,c,"bond",2);}};
/* an evening of the player's choice */
UPG_MODAL.fevdate=m=>{const L=fevOf(G,"val");return `<h2>今晚和谁一起过？</h2><div class="fvp">${THAI_IDS.filter(id=>G.F[id]).map(id=>{const d=(L.ev||{})[id];return `<button data-act="fevdate" data-v="${id}" ${!d&&!L.dt?"disabled":""}><img src="${ASSET}${id}_val${d?"":"_fl"}.webp" alt=""><b>${NM(id)}</b><small>${d?"再看一次":CARDS["fev_val_"+id].t}</small></button>`;}).join("")}</div>`;};
Object.assign(ACT,{fevdates:()=>{UI.modal={type:"fevdate"};render();},fevdate:d=>{const L=fevOf(G,"val"),n=!(L.ev||{})[d.v];if(n){if(!L.dt)return;L.dt--;}evTrack("fest_evening",{id:d.v,again:n?0:1});FXG.story("val","v_"+d.v,()=>{if(n){UI.modal={type:"fevgot",k:"val",got:[{t:`SR卡 “${CARDS["fev_val_"+d.v].t}”`,img:CARD_ART["fev_val_"+d.v].f+".webp"}]};render();}else fevHub("val");});}});
/* rose petals over the whole picture, for as long as the last song lasts */
function vlPetals(){try{if(RMK.calm())return;const d=document.createElement("div");d.className="vlpt";for(let i=0;i<26;i++){const p=document.createElement("i");p.style.cssText=`left:${(i*37+7)%100}%;--d:${(Math.random()*5).toFixed(2)}s;--t:${(5+Math.random()*4).toFixed(2)}s;--x:${Math.round(Math.random()*120-60)}px;background:${["#ff5a8a","#ff9ac0","#ffd0e0","#e83a6a"][i%4]}`;d.appendChild(p);}const sc=UI.scene,n=setInterval(()=>{if(!UI.scene||UI.scene!==sc){d.remove();clearInterval(n);return;}/* never over the words */const b=document.querySelector(".vn .vbox");if(b)d.style.bottom=Math.max(0,innerHeight-b.getBoundingClientRect().top)+"px";},150);document.body.appendChild(d);}catch(e){}}
(()=>{const s=document.createElement("style");s.textContent=".vlpt{position:fixed;inset:0 0 210px;z-index:60;pointer-events:none;overflow:hidden}.vlpt i{position:absolute;top:-20px;width:12px;height:9px;animation:vlpt var(--t) steps(46) var(--d) infinite both}@keyframes vlpt{0%{transform:none;opacity:0}8%{opacity:1}50%{transform:translate(var(--x),52vh) rotate(200deg)}92%{opacity:1}100%{transform:translate(calc(var(--x)*-.4),106vh) rotate(420deg);opacity:0}}";document.head.appendChild(s);})();
/* the last song: whoever is in the camp can be asked; the ones closest to the player first, five at most, and the whole ring as the last choice */
const VL_D={
 kati:["卡蒂用力把手拍了上来，与其说是跳舞，更像是比赛前碰拳套。","我不会跳舞的！只会步法！","前进两步，后退一步。她带着你走，撞上角柱的时候，两个人一起笑了出来。","……我的心跳得比歌还快，一定是热身过头了。"],
 mali:["茉莉看着伸过来的手，左看看右看看，找它是要给谁的。","……是给茉莉的吗？","她跳得很轻。花瓣落在头发上，她就让它留在那里。","茉莉平时更喜欢当给的人。可是今晚……我就收下了。"],
 rin:["琳摘下眼镜擦了擦，重新戴上，才把手放上来。","理论上，这个节奏是三拍。一、二……","转到第二圈，她就不再数了。","……我忘记数到哪里了。算了，没关系。"],
 ploy:["珀洛伊瞪着你伸出的手看了五秒，然后握了上来，握得比需要的还紧。","就一首，看在活动的份上。","整首歌她都没有看你一眼，可也没有松开手。","……这首歌太短了，是谁选的？"],
 fah:["珐从角柱上跳下来，你的手还没伸到，她就一把抓住了。","太慢了！珐从第一首歌就在等了。","她比音乐多转了一圈，然后突然停住，近得能闻到巧克力的香味。","……先别走，珐还没转晕呢。"],
 prod_B:["白钰盯着自己的脚，又盯着你的脚。","我看别人跳了三首歌，舞步全都抄下来了。","然后，她第一步就踩到了你的脚。","……这个动作没有地方可以抄。因为以前，从来没有人向我伸出过手。"],
 pailin:["派琳按停了手表，才把手放上来。","我力气很大的，握太紧的话，直接说。","她握得比自己警告的轻多了。","……这首歌我不计时。它能有多长，我就希望它有多长。"],
 baibua:["拜布先双手合十行了个礼，然后才把手轻轻放上来。","要是踩到你的脚，先跟你说声对不起。","她一步也没踩到，柔美得像在跳指甲舞。","……我的心跳得好快。你听得见吗？"],
 tabtim:["塔婷大笑起来，一把将你拉到擂台中央。","跳起来咯！","她跳得比音乐快了一倍，然后忽然慢下来，慢得比音乐还慢。","……我这人安静不下来的。可是现在，不知道该说什么了。"],
 chaba:["查芭看了看你的手，又看了看围在擂台边的人。","……不会跳。","她还是把手放了上来，轻轻摇晃着，像风停时的小船。","……这样，也挺好。"],
 alicia:["擂台周围闪起了闪光灯。艾丽西亚背对着所有的镜头。","今晚，我不是来表演给谁看的。","她踩错了一拍，却没有纠正。","Don't post this. ……留给我们两个人看就好。"]};
const vlDance=G=>{const five=id=>THAI_IDS.includes(id),L=Object.keys(VL_D).filter(id=>fvIn(G,id)||(five(id)&&G.F[id]&&G.F[id].camp==="player")).sort((a,b)=>(G.F[b].bond||0)-(G.F[a].bond||0)).slice(0,5);
 return [...L.map(id=>{const D=VL_D[id],lk=five(id)?"val":"casual";return {t:`向她伸出手：${NM(id)}`,fx:()=>evTrack("fest_dance",{id}),then:[vlN(D[0]),{n:id,l:lk,f:id==="ploy"||id==="chaba"?"pout":"happy",t:D[1]},vlN(D[2]),{n:id,l:lk,f:"flustered",t:D[3]}]};}),
  {t:"向所有人伸出手",fx:()=>evTrack("fest_dance",{id:"all"}),then:[vlN("你伸出双手，大家一个接一个牵起手来，在擂台上围成了一个大圆圈。"),vlG("kati","这样最好玩了！没有人需要站在旁边看！"),vlN("圆圈越转越快，最后把丹师傅甩了出去。"),vlG("mali","快抓住师傅～！")]}];};
FXG.reg("val",{song:"rm_choco",fit:"val",fitn:id=>({kati:"爱心毛衣",mali:"粉色咖啡馆装",rin:"浅绿开衫",ploy:"紫色针织裙",fah:"小老虎帽衫"})[id]||"情人节",
 band:G=>[...THAI_IDS.filter(id=>G.F[id]).map(id=>({f:`${id}_val_sheet.webp`})),{f:"koko_sheet.webp"}],
 track:[{at:3,t:"自选情人节服装1套",pick:1,give:()=>({t:""})},{at:8,t:"和某人的情人节之夜",give:(G,L)=>{L.dt=(L.dt||0)+1;return {t:"可选择共度一晚的人",img:"ssr_val_mali.webp"};}},{at:13,t:"再得1套服装和 ✦40",pick:1,also:1,give:G=>fvDust(G,40)},{at:18,t:"再一夜和 ฿3,000",give:(G,L)=>{L.dt=(L.dt||0)+1;fvCash(G,3000);return {t:"再一夜和 ฿3,000",img:"ssr_val_fah.webp"};}},
  {at:24,t:"全部服装和剩余的夜晚",give:(G,L)=>{fvDress(G,L,THAI_IDS);L.pick=0;L.dt=5;return {t:"全员服装，以及剩下的每个夜晚",img:"kati_val.webp"};}}],
 acts:[{id:"choco",n:"巧克力厨房",s:"对准倒，及时撒",img:"bg_val_kitchen.webp",pos:"40% 60%",open:cb=>VLC.open(cb)},{id:"box",n:"接得住吗",s:"和可可比赛",img:"bg_val_stage.webp",pos:"50% 70%",open:cb=>VLB.open(cb)}],
 extra:(G,L)=>L.dt||Object.keys(L.ev||{}).length?`<button class="btn ${L.dt&&THAI_IDS.some(id=>G.F[id]&&!(L.ev||{})[id])?"gold":""} fvpk" data-act="fevdates">情人节之夜${L.dt&&THAI_IDS.some(id=>G.F[id]&&!(L.ev||{})[id])?" · 可选择":""} ▸</button>`:"",
 scenes:{
  a:{n:"礼物冠军",bg:"valstage",look:"train",steps:G=>[
   vlN("情人节快到了。寺庙前的集市搭起了新舞台，粉红色的纸伞挂满了天空。"),
   vlTr("rin","今年的活动叫“这个擂台有几盒”。每个拳馆派人上台打表演赛，观众喜欢谁，就把礼物盒扔上去给她。"),
   vlTr("kati","收到最多盒子的人就赢吗！没有裁判吗？"),
   vlTr("rin","没有。没有分数，也没有回合。……这种规则，我有点难以接受。","pout"),
   vlN("有人在舞台边停下脚步，围裙上沾着巧克力，脖子上挂着拳套。"),
   vlK("你们好，我是可可。白天做巧克力，晚上打表演赛。这个活动，我连拿三年第一了。",1),
   vlK("去年收了两百一十盒，还得租车运回家呢。",1),
   vlTr("mali","两百一十盒！谁帮你拆呀～？"),
   vlK("……我一个人拆，花了四天。"),
   vlN("她答得很快，笑得更快。"),
   vlTr("fah","一个人拆四天？多孤单啊。今年叫上珐，珐拆得可快了。"),
   vlTr("ploy","你是想去吃人家的点心吧。"),
   vlK("哈哈……要是能赢我，就全部让你帮忙拆。",1),
   {n:"coach",t:"扔什么上来都行，小心师傅的脸啊。去年有人扔了个榴莲。"},
   vlTr("mali","榴莲也算礼物吗～？"),
   {n:"coach",t:"扔的人说，是带着爱扔的"},
   vlN("阿黛姨推着一锅跟煤气罐一样大的巧克力经过，停下来听了一会儿。"),
   {n:"npc",who:"阿黛姨",t:"光顾着数能收几盒，今年有没有谁想过，要送给谁呀？"},
   vlN("大家面面相觑，谁都没想过这一点。"),
   {n:"npc",who:"阿黛姨",t:"买来的东西谁都能送。亲手做的，收的人会知道的。来来来，去厨房，先洗手。"},
   vlTr("rin","……自己做的，送给谁都可以吗？","flustered"),
   vlTr("ploy","干嘛问这个？……我也只是随便问问而已。","flustered"),
   vlN("五个人同时偷看了你一眼，又同时移开了视线。"),
   ...(fvIn(G,"pailin")?[{n:"pailin",l:"casual",t:"在实验室，我们过情人节的方式是不开会。今年我想试试有巧克力的那种。"}]:[]),
   ...(fvIn(G,"prod_B")?[{n:"prod_B",l:"casual",t:"我以前只会数别人的盒子。……从来没有给谁做过。要从哪里开始？"},vlTr("mali","从洗手开始呀，白钰姐姐～")]:[]),
   {choice:[{t:"“那就给每个人都做吧。”",then:[vlTr("rin","需要十四公斤巧克力。"),vlTr("ploy","那谁来洗锅？"),vlN("所有人都看向丹师傅")]},{t:"“可可要不要一起做？”",then:[vlK("我……是对手耶"),{n:"npc",who:"阿黛姨",t:"对手也一样要洗手，师傅也是"},vlK("……好的，阿姨",1)]}]},
   vlN("今晚有两个地方可以去：阿黛姨的巧克力厨房，还有礼物盒不停落下的舞台。")]},
  b:{n:"两百一十盒",at:13,bg:"valkitchen",look:"train",steps:G=>[
   vlN("晚上十点，拳馆的厨房还亮着灯。可可每晚都来帮忙做巧克力，今晚她把自己收到的盒子也带来拆了。"),
   vlTr("mali","好多呀～ 上面都写了什么？"),
   vlK("我念给你们听。“给冠军”……“献给美丽的冠军”……“最爱冠军”"),
   vlTr("kati","好多人喜欢你呀！真好！"),
   vlK("是啊。……他们喜欢的是冠军。",1),
   vlN("她翻过一张卡片，又翻过一张，好像在找什么。"),
   vlTr("rin","可可，你在找什么？"),
   vlK("我的名字。三年，六百多盒，没有一张写着“可可”。"),
   vlN("厨房安静得能听见巧克力咕嘟冒泡"),
   vlTr("ploy","……我懂。在以前的拳馆，大家喊的都是我的外号，没有人知道我喜欢吃什么。"),
   vlTr("fah","那你喜欢吃什么？"),
   vlTr("ploy","蛋饼盖饭","flustered"),
   vlTr("fah","记住了。"),
   vlTr("kati","那可可呢？喜欢什么？我不是问冠军，是问可可。"),
   vlK("……巧克力。好笑吧？我每天都在做、在卖，却从来没有人做给我吃过。"),
   vlK("大家不敢送给大厨嘛，怕我打分。",1),
   vlN("阿黛姨拿起大象模具洗了洗，放在茉莉面前，一个字也没说。"),
   vlK("很晚了，我先回去啦。明天擂台上见。",1),
   vlN("门一关上，厨房里所有人互相看了看。",{show:[]}),
   vlTr("mali","我们给她做一盒好不好～？名字也要写对。"),
   vlTr("kati","做！我来捏耳朵！"),
   vlTr("rin","我来画设计图。大象，高四厘米。"),
   vlTr("fah","珐负责试吃。"),
   vlTr("ploy","谁来把珐从炉子边拉开。","angry"),
   {choice:[{t:"帮忙打蝴蝶结",then:[vlTr("ploy","……蝴蝶结打得不错嘛，跟谁学的？","flustered")]},{t:"帮忙洗锅",then:[{n:"coach",t:"总算有人想到这件事了。"}]}]},
   vlN("厨房的灯凌晨一点才熄。桌上有一盒是给可可的，还有好几盒，是每个人偷偷做的。没有人肯说要送给谁。")]},
  c:{n:"最后一首歌",at:24,bg:"valstage",look:"val",steps:G=>[
   vlN("最后一晚，盒子堆得比角柱还高。裁判数得手指都不够用，还得借观众的。"),
   vlG("rin","我们馆的总数超过了，其实昨天就超过了"),
   vlK("恭喜你们。今年我不用租车了。",1),
   vlN("她笑得很好看。茉莉看着那个笑容，第一个走了过去，因为这种笑，茉莉再熟悉不过了。"),
   vlG("mali","还没完呢，还有一盒。这一盒，是给可可的。"),
   vlN("一个小盒子，蝴蝶结歪歪的。里面是一只鼻子断掉的大象巧克力。卡片上是五种不同的字迹：“给可可。不许打分。”"),
   vlK("……给可可。"),
   vlN("她把那几个字反复读了好几遍。"),
   vlK("蝴蝶结歪了，表面不平，鼻子断了……满分十分。"),
   vlG("kati","不是写了不许打分嘛！……你怎么哭了？很苦吗？","surprised"),
   vlK("一点也不苦，是我吃过最甜的。",1),
   vlG("fah","象鼻断了是因为珐试吃了，不是摔的哦。"),
   vlG("ploy","明年来我们馆训练也行。……刚好缺个洗锅的","pout"),
   vlN("礼物堆底下还剩一个盒子，没有名字，巧克力只剩一半，上面有吃青木瓜沙拉的勺子印。"),
   {n:"npc",who:"阿黛姨",t:"哎呀，那是谁的？阿姨还以为是剩下的呢，挺好吃的"},
   {n:"coach",t:"……本来就是买给你的，算是抵那赊着的二十三盘青木瓜沙拉"},
   {n:"npc",who:"阿黛姨",t:"二十六盘"},
   {fx:vlPetals},
   vlN("舞台的灯暗下来，只剩一盏。玫瑰花瓣从纸伞上缓缓飘落。乐队宣布，只剩最后一首歌了。",{show:[]}),
   vlK("最后一首歌是这里的传统。如果有想感谢的人，就向那个人伸出手。",1),
   vlN("没有人动。有人看着地板，有人看着灯光……可是每个人，都朝着你的方向站着。",{show:[]}),
   {choiceFn:vlDance},
   vlN("歌曲慢慢结束了。没有人急着松开手。"),
   vlN("擂台周围，其他人也开始跳舞了。丹师傅踩了阿黛姨两次脚。可可在人群中央转着圈，笑得比谁都大声。",{show:[]}),
   vlN("今年，可可只带着一个盒子回家。自己就拿得动，不用租车了。"),
   vlN("至于每个人偷偷做的那些盒子……第二天早上，它们一个不少地排在你的房门口。没有一盒写着是谁送的，可是你每一盒都知道。"),
   ...(kdTani(G)?[vlN("还有另外一盒，用芭蕉叶折成爱心包着。这一盒，拳馆里没有人肯承认是自己做的。")]:[])]},
  v_kati:{n:"和卡蒂",bg:"backstage",look:"val",end:vlEnd("kati"),steps:G=>[
   vlN("后台。观众都走了，盒子还没人搬。你的手被丝带划了一道口子"),
   vlG("kati","坐下！我来帮你缠，缠手可是我的强项"),
   vlN("她缠得比缠自己的手慢三倍",{cg:"ssr_val_kati"}),
   vlG("kati","平常都是别人帮我缠，不知道这一边会这么……紧张"),
   {choice:[{t:"反过来问她“会太紧吗”",then:[vlG("kati","这句应该我来问才对！……会太紧吗？","flustered")]},{t:"静静坐着等她缠完",then:[vlN("她一路缠过手腕到了手肘，才发现"),vlG("kati","……布有多嘛","flustered")]}]},
   vlG("kati","今天收到好多盒子，可我完全不记得哪个是谁送的"),
   vlG("kati","但这只手我一定记得，因为我打了自己名字的结"),
   vlN("手腕上打了一个K字形的结，有点歪。过了好些天才舍得解开")]},
  v_mali:{n:"和茉莉",bg:"food",look:"val",end:vlEnd("mali"),steps:G=>[
   vlN("市场尽头的馄饨摊只剩最后两个位子。茉莉给每一桌都送了礼物，包都空了"),
   vlG("mali","这家是茉莉刚进馆时经理带我来的，还记得吗～ 今天茉莉请客。第一口要给别人，这是茉莉的规矩"),
   vlN("勺子递到面前，热气正好飘在两人中间",{cg:"ssr_val_mali"}),
   {choice:[{t:"吃下第一口，把第二口喂回给她",then:[vlN("茉莉看着递回来的勺子，好像从没见过勺子一样"),vlG("mali","……规则里没有这个","flustered")]},{t:"“那谁来喂茉莉？”",then:[vlN("她张嘴想回答，却什么也没说出来"),vlG("mali","……从来没有人问过","flustered")]}]},
   vlG("mali","茉莉喜欢送东西，送的时候知道该摆什么表情。收的时候嘛……就不知道该怎么摆了"),
   vlN("那张不知该怎么摆的脸，是今晚最好看的脸"),
   vlG("mali","馄饨吃完了……再点一碗好吗？还不想回去～")]},
  v_rin:{n:"和琳",bg:"mountain",look:"val",end:vlEnd("rin"),steps:G=>[
   vlN("山坡边的木台阶，橙色的天空正变成紫色。琳翻开新的一页，却什么也没写"),
   vlG("rin","这本里我记着您每一次夸我。一共三十七次，不算夸全队的那些"),
   vlG("rin","不过今天这一页，我留着",),
   vlN("她把本子转过来，真的是空白，连日期都没有",{cg:"ssr_val_rin"}),
   {choice:[{t:"“为什么空着？”",then:[vlG("rin","要写就得低头……今天我不想低头","flustered")]},{t:"借来笔，画一个太阳",then:[vlN("那个太阳画得很歪，琳看了很久很久"),vlG("rin","……和实际差了十二度。不许改哦","flustered")]}]},
   vlG("rin","我一直以为写下来就不会忘。可是记得最清楚的，是忘了带本子的那天"),
   vlN("最后一缕光落到山后，琳才发现自己没有计时")]},
  v_ploy:{n:"和珀洛伊",bg:"hall",look:"val",end:vlEnd("ploy"),steps:G=>[
   vlN("场馆已经空了。珀洛伊侧身站着，把盒子往前一递，也不看递到了哪里"),
   vlG("ploy","拿着啦，是馆里发的，不是我送的","pout"),
   vlN("那盒子的丝带，绑得比馆里任何一盒都紧",{cg:"ssr_val_ploy"}),
   {choice:[{t:"“你自己做的？”",then:[vlG("ploy","没有……是阿黛姨做的。我只是倒模、撒料、装盒、打结，然后重做了四次","flustered")]},{t:"接过来，静静等着",then:[vlN("十秒过去了，伸着的手还没有收回去"),vlG("ploy","……打开啊，要让我站一整晚吗","flustered")]}]},
   vlN("盒盖底下写着你的名字，字小得要凑近才看得清"),
   vlG("ploy","我不会说好听的话。要是能用拳头代替说话，我大概是全馆最会说的"),
   vlG("ploy","……所以别让我说第二遍，吃吧"),
   vlN("她往前走了三步，又停下来等，假装在系鞋带。那双鞋没有鞋带")]},
  v_fah:{n:"和珐",bg:"gym_night",look:"val",end:vlEnd("fah"),steps:G=>[
   vlN("练习台上摆着十二个打开的盒子，全空了。中间坐着一只老虎，脸上沾着巧克力"),
   vlG("fah","来比赛吃，输的人要说一句真心话"),
   vlN("她以十一比一领先，却在最后一颗前突然停了下来"),
   vlN("她把它递过来，眼睛却还盯着看",{cg:"ssr_val_fah"}),
   {choice:[{t:"掰成两半，还她一半",then:[vlN("还给她的那一半大一点点，珐看见了"),vlG("fah","……分得不均哦，这样珐就欠你的了","flustered")]},{t:"“为什么留着？”",then:[vlG("fah","因为这颗最好吃呀。自己吃掉，就只是没了而已","flustered")]}]},
   vlG("fah","那算珐输了。……真心话是，珐不太留东西的，常常换地方，东西多了重"),
   vlG("fah","不过这张包装纸平平的，放得进口袋"),
   vlN("她把包装纸折成一只小象，放进帽衫口袋，那个平常什么都不放的口袋")]}}});
