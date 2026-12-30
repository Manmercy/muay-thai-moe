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
const VLI="val_items.webp",VL_K=["グローブ","ハート","象","モンコン"];

/* ---------- 1) the chocolate line: pour at the first tap, sprinkle at the second; a red flag means "no topping, please" ---------- */
const VLC=fxGame("fxval1",{name:"チョコレート工房",song:"rm_choco",go:"火をつけて！",need:[45,150,330],ask:"台所を手伝うのは？",leads:THAI_IDS,face:k=>k+"_val_sheet.webp",win:"全部ちょうどいい甘さ！",ok:"思ったよりきれい",lose:"ちょっと焦げたけど食べられる",outT:2,T0:42,fg:[.045,.022,.12],cut:i=>i+"_val.webp",rv:["ココア",620],
 tw:[{id:"fast",n:"暴走ベルト",s:"いつもより速い。手早く！"},{id:"flag",n:"注文の多いお客さん",s:"赤い旗だらけ。よく見てからふりかけて"},{id:"twin",n:"ペア注文",s:"型がふたつずつ来る"}],
 say:{w:[["mali","テーウおばさん、三つ味見して、まだ味がわからないって～"],["rin","チョコがひとかけらも残っていません。…誰かボウルをなめましたか？"]],o:[["kati","これ曲がってるけど、わざとだよ！"],["ploy","まあ、きれいね。まだ笑わないで"]],l:[["fah","こげてないよ。これはビターって言うの"],["mali","こげたところはマリが食べます～"]]},img:["bg_val_kitchen.webp",VLI,...THAI_IDS.map(i=>i+"_val_sheet.webp")]});
fvAdd(VLC,{T:42,
 fired(){for(const m of this.st.q)if(m.flag&&!m.s)m.flag=false;},
 tip:()=>"型が<b>左の枠</b>に来たら注ぐ · <b>右の枠</b>でふりかけ<br><b>赤い旗</b>にはかけない",
 hud(){const S=this.st;RMK.hud(this,`<span class="sp fxtm"><b id="vcT" style="width:100%"></b></span><b class="fxsc" id="vcS">${Math.round(S.sc||0)}</b>`);},
 keys(){RMK.ctl(this,`<button class="btn" data-kd="0">注ぐ</button><button class="btn primary" data-kd="1">ふる</button>`);},
 start(){Object.assign(this.st,{q:[],nx:0,c:0,dn:[],bx:0,pr:0,sp:0,cheer:0,sad:0,n:0,out2:[]});},
 /* distance in beats: the belt moves one step an eighth, a mould is under the tap at step 8 and under the shaker at step 14 */
 v(){return RMS.choco.bpm*(1+Math.min(.34,this.st.t*.009))*(this.is("fast")?1.22:1)/30;},
 x(d){const S=this.st;return S.x1+(d-8)*S.sp1;},
 add(n,q){const S=this.st;S.sc+=this.pts(n);if(q!=="m")this.feed(q==="b"?"p":q);S.N[q]=(S.N[q]||0)+1;const e=document.getElementById("vcS");if(e)e.textContent=Math.round(S.sc);},
 touch(X){this.key(X<(this.st.x1+this.st.x2)/2?"0":"1");},
 key(k){const S=this.st,a=+k,at=a?14:8,X=a?S.x2:S.x1;let b=null;for(const m of S.q){const d=Math.abs(m.d-at);if(d<1.5&&!(a?m.s:m.p)&&(!b||d<Math.abs(b.d-at)))b=m;}if(a)S.sp=.22;else S.pr=.22;RMK.sfx(a?"vldust":"vlpour");
  if(!b){S.c=0;return;}const d=Math.abs(b.d-at),q=d<(S.fv>0?.7:.42)?"p":d<(S.fv>0?1.3:.95)?"g":"m";if(q==="m")this.feed("m");
  if(a){if(b.flag){this.feed("m");b.s="x";S.c=0;S.sad=.7;RMK.pop(this,X,S.by-S.iw*2.1,"これはふらない！","m");RMK.sfx("fvfft");return;}if(!b.p){b.s="x";S.c=0;RMK.pop(this,X,S.by-S.iw*2.1,"まだ注いでない！","m");return;}b.s=q;}else b.p=q;
  if(q==="m"){S.c=0;RMK.pop(this,X,S.by-S.iw*2.1,"ちょっとこぼれた","m");this.add(1,"m");return;}
  S.c++;this.add((q==="p"?2:1)+Math.min(2,Math.floor(S.c/8)),q);RMK.pop(this,X,S.by-S.iw*2.1,q==="p"?(S.c>5?`あまい！ ×${S.c}`:"あまい！"):"わかった",q);RMK.sfx("whrise"+Math.min(8,S.c>>1));RMK.burst(S,X,S.by-S.iw*.4,q==="p"?10:5,a?["#fff","#ffd34d","#ff8a6a"]:["#7a3a1a","#a8562a","#d98a4a"],150,460,.5,5);if(S.c%10===0){S.cheer=1;RMK.sfx("rgcrowd");}},
 step(dt,now){const S=this.st;this.frame(dt);const W=S.W,H=S.H;S.by=H*.86;S.x1=W*.3;S.x2=W*.72;S.sp1=(S.x2-S.x1)/6;S.iw=Math.min(W*.24,H*.2,120);S.pr=Math.max(0,(S.pr||0)-dt);S.sp=Math.max(0,(S.sp||0)-dt);S.cheer=Math.max(0,(S.cheer||0)-dt);S.sad=Math.max(0,(S.sad||0)-dt);if(!S.q){S.q=[];S.out2=[];S.dn=[];S.bx=0;}
  if(S.phase!=="play")return;const v=this.v(),left=this.T-S.t,b=document.getElementById("vcT");if(b){b.style.width=Math.max(0,left/this.T*100)+"%";b.parentNode.classList.toggle("lo",left<8);}if(left<8)RMU.last();
  S.run=(S.run||0)+v*dt;for(const m of S.q)m.d+=v*dt;
  if(left>3.4&&S.run>=S.nx){S.n++;/* the gaps are musical: four steps, then threes, then a pair */const g=this.is("twin")?S.n%2?2.3:5:S.n<4?5:[4,3,4,3,5,2.5][Math.floor(Math.random()*(S.n<14?4:6))];S.nx=S.run+g;S.q.push({d:-1,k:Math.floor(Math.random()*4),p:null,s:null,flag:!(S.fv>0)&&S.n>(this.is("flag")?1:3)&&Math.random()<(this.is("flag")?.56:.24)});}
  for(const m of S.q){if(!m.p&&m.d>9.5&&!m.mi){m.mi=1;S.c=0;this.feed("m");S.N.m++;RMK.pop(this,S.x1,S.by-S.iw*2.1,"注ぎ忘れ！","m");}if(m.p&&!m.flag&&!m.s&&m.d>15.5&&!m.mt){m.mt=1;S.c=0;this.feed("m");S.N.m++;RMK.pop(this,S.x2,S.by-S.iw*2.1,"ふり忘れ！","m");}
   if(m.p&&m.flag&&!m.s&&m.d>15.2&&!m.fk){m.fk=1;m.s="ok";this.add(2,"g");S.c++;RMK.pop(this,S.x2,S.by-S.iw*2.1,"注文どおり！","p");}
   if(m.d>18.2&&!m.gone){m.gone=1;if(m.p&&m.p!=="m"&&(m.flag?m.s==="ok":m.s&&m.s!=="x")){S.dn.push(m.k);if(S.dn.length>=4){S.bx++;S.dn=[];S.cheer=1.2;this.add(6,"b");RMK.sfx("vlbox");RMK.punch(this,1.1);RMK.pop(this,W*.5,H*.24,`完成した箱：${S.bx}!`,"p big");S.out2.push({t:0});RMK.burst(S,W*.86,H*.4,24,["#ff5a9a","#ffd34d","#fff"],260,360,.8,7);}}}}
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
    fvT(x,a?"ふる":"注ぐ",X,y-iw*.17,Math.max(18,iw*.24),"#fff");
    /* the frame */const fz=iw*.56,t=d<.95?6:4,fy=by-iw*1.02,fh=iw*1.04,L=iw*.2;for(const sx of [-1,1])for(const sy of [0,1]){const cx=X+sx*fz,cy=fy+sy*fh;fvR(x,sx<0?cx-2:cx-L-2,cy-2,L+4,t+4,"#0d0818");fvR(x,cx-(sx<0?0:t)-2,(sy?cy-L:cy)-2,t+4,L+4,"#0d0818");fvR(x,sx<0?cx:cx-L,cy,L,t,col);fvR(x,cx-(sx<0?0:t),sy?cy-L+t:cy,t,L,col);}
    if(d<(fw?.7:.42)&&S.n<9)fvT(x,"押して！",X,fy-iw*.02,24,"#ffd34d");};
  if(S.pr>0){const u=S.pr/.22;fvR(x,S.x1-9,ny,18,by-iw*.45-ny,"#2a120a");fvR(x,S.x1-7,ny,14,(by-iw*.45-ny)*(1.1-u*.1),"#7a3a1a");fvR(x,S.x1-4,ny,4,by-iw*.45-ny,"#b8683a");}if(S.sp>0)for(let i=0;i<9;i++)fvR(x,S.x2+(i*37%50-25)*iw/90,ny+((now/3+i*53)%(iw*.7)),4,5,["#fff","#ffd34d","#ff8a6a"][i%3]);
  if(S.fv>0)for(let i=0;i<14;i++)fvR(x,(i*97+now/7)%W,by+4+(i*31%8),6,4,"#ffd34d");for(const m of S.q){const X=this.x(m.d),r=m.p&&m.p!=="m"||m.p?m.s&&m.s!=="x"&&m.s!=="ok"?2:1:0;if(X<-iw||X>W+iw)continue;const hop=m.d>18?-Math.sin(Math.min(1,(m.d-18)/2.4)*3.1)*iw*.6:0;fvI(x,VLI,m.k,r,X,by+iw*.1+hop,iw,{ay:.98,a:m.p==="m"?.85:1});if(S.fv>0){const g=now/120+m.d;for(let i=0;i<4;i++)fvR(x,X+Math.cos(g+i*1.57)*iw*.5-4,by-iw*.45+hop+Math.sin(g+i*1.57)*iw*.4-4,8,8,i%2?"#fff3b8":"#ffd34d");}if(m.flag){fvR(x,X+iw*.3,by-iw*.95+hop,4,iw*.55,"#0d0818");fvR(x,X+iw*.3+4,by-iw*.95+hop,iw*.24,iw*.17,"#0d0818");fvR(x,X+iw*.3+4,by-iw*.95+2+hop,iw*.24-2,iw*.17-4,"#ff4a4a");}}
  sta(S.x1,S.pr>0,"#a8562a",0);sta(S.x2,S.sp>0,"#6a58a0",1);
  /* the box that fills up, four at a time */
  const bx=W-Math.min(62,W*.15),bw=Math.min(W*.24,104);fvI(x,VLI,S.out2.length?0:1,3,bx,Math.max(62,H*.13),bw*(1+(S.out2.length?.18:0)),{a:1});for(let i=0;i<4;i++){fvR(x,bx-34+i*18,Math.max(62,H*.13)+bw*.5,14,10,"#0d0818");fvR(x,bx-32+i*18,Math.max(62,H*.13)+bw*.5+2,10,6,i<(S.dn||[]).length?"#ffd34d":"#4a3f6b");}fvT(x,"×"+(S.bx||0),bx-bw*.72,Math.max(62,H*.13)+8,24,"#ffe9b0");
  for(const o of S.out2){const u=o.t/1.2;for(let i=0;i<3;i++)RMK.put(x,RMK.heart(),bx-20+i*20+Math.sin(u*8+i)*10,H*.13-u*H*.1-i*8,2.6,{a:1-u});}
  if(S.phase==="out"||S.phase==="end")fvRain(S,x,W,H,S.dt||.016,44,["#ff5a9a","#ffc2dc","#ffd34d","#fff"]);RMK.parts(S,x,S.dt||.016);}});

/* ---------- 2) how many boxes: catch what the crowd throws, carry the pile to the red corner, and mind the durians ---------- */
const vlDur=()=>RMK.pix("vldur",30,30,x=>{x.fillStyle="#6a7a1e";x.beginPath();x.ellipse(15,17,11,11,0,0,7);x.fill();x.fillStyle="#a8b83a";x.beginPath();x.ellipse(13,15,8,8,0,0,7);x.fill();x.fillStyle="#d8dc6a";for(let i=0;i<14;i++){const a=i*2.4,r=3+i%4*2.6;x.fillRect(Math.round(14+Math.cos(a)*r),Math.round(16+Math.sin(a)*r),2,2);}x.fillStyle="#6a7a1e";for(let i=0;i<12;i++){const a=i/12*6.283;x.fillRect(Math.round(14+Math.cos(a)*12),Math.round(16+Math.sin(a)*12),3,3);}x.fillStyle="#7a4a1e";x.fillRect(13,1,4,6);});
const VLB=fxGame("fxval2",{name:"箱をキャッチ",song:"rm_boxes",go:"投げてこい！",need:[22,60,120],ask:"舞台に上がるのは？",leads:THAI_IDS,face:k=>k+"_val_sheet.webp",win:"もう持てない！",ok:"両腕いっぱい",lose:"ドリアンが多すぎた",outT:2.4,T0:42,fd:6.5,fg:[.05,.05,.3],cut:i=>i+"_val.webp",rv:["ココア",320],
 tw:[{id:"wind",n:"冷たい強風",s:"箱が風に流される"},{id:"big",n:"特大の箱",s:"ひとつで三つ分"},{id:"spot",n:"ステージ停電",s:"残った明かりはひとつ、彼女を照らす"}],
 say:{w:[["kati","前が見えない！ でも箱でいっぱい！"],["ploy","べつに喜んでないわよ。…そっと置きなさい"]],o:[["mali","ひとつは、もち米と豚肉でした～ これは本物の愛です"],["rin","二回数えたら合いませんでした。誰かがひとつ取りましたね"]],l:[["fah","ドリアン投げた人、ちょっと立って"],["kati","ドリアンだってプレゼントだよ。トゲがあるだけ！"]]},img:["bg_val_stage.webp",VLI,"koko_sheet.webp",...THAI_IDS.map(i=>i+"_val_sheet.webp")]});
fvAdd(VLB,{T:42,
 /* fire: every durian in the air turns into a heart */
 fired(){for(const o of this.st.it)if(o.k==="d"){o.k="h";RMK.burst(this.st,o.x,o.y,10,["#ff5a9a","#ffd34d"],160,300,.5,6);}},
 tip:()=>"<b>ドラッグ</b>で箱を受けて、<b>赤い看板まで届けよう</b><br>届けて初めて得点。高く積むほどお得。ドリアンに注意！",
 hud(){const S=this.st;RMK.hud(this,`<span class="sp fxtm"><b id="vbT" style="width:100%"></b></span><small>ココア <b id="vbK">${S.k?S.k.n:0}</b></small><b class="fxsc" id="vbS">${Math.round(S.sc||0)}</b>`);},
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
  const ac=(S.vx-ov)/Math.max(.001,dt)/W;S.lv+=(-S.ln*46-S.lv*5.2-ac*.42)*dt;S.ln+=S.lv*dt;const lim=.62-Math.min(.3,S.st.length*.022);if(S.st.length>3&&Math.abs(S.ln)>lim&&S.fv>0){S.ln=lim*Math.sign(S.ln);S.lv*=-.4;}else if(S.st.length>3&&Math.abs(S.ln)>lim){const n=Math.ceil(S.st.length*.4);this.drop(n);S.ln*=.4;S.lv=0;this.feed("m",.5);RMK.pop(this,S.x,this.topY(),"落ちた！","m");RMK.sfx("vlcrash");}
  /* what comes down */
  S.nx-=dt;if(S.nx<=0&&left>1.2){const rain=left<9,p=S.t/this.T;S.nx=(rain?.2:.62-p*.24+Math.random()*.12)*(S.fv>0?.55:1);const r=Math.random(),k=!(S.fv>0)&&r<(rain?.1:.15+p*.05)?"d":this.is("big")&&r<.29?"B":r<.24?"g":r<.4?"h":"b",X=W*(.1+Math.random()*.82);S.it.push({k,x:X,y:-30,v:H*(.42+p*.2+Math.random()*.12)*(k==="d"?1.15:1),r:0,w:(Math.random()-.5)*3,sx:X+(Math.random()-.5)*W*.2});}
  const ty=this.topY();S.wd=this.is("wind")?Math.sin(S.t*.9)*W*.26:0;for(const o of S.it){if(S.wd)o.x=Math.max(W*.05,Math.min(W*.95,o.x+S.wd*dt));o.y+=o.v*dt*(o.k==="B"?.8:1);o.r+=o.w*dt;const px=S.x+S.ln*Math.max(0,S.st.length)*S.bs*.3;
   if(!o.g&&o.y>ty-S.bs*.5&&o.y<S.gy-S.gh*.25&&Math.abs(o.x-px)<S.bs*(o.k==="B"?1.3:.95)){o.g=1;if(o.k==="d"){this.feed("m");S.hurt=.8;S.sh=1;const n=Math.ceil(S.st.length/2);this.drop(n);RMK.pop(this,S.x,ty,n?"ドリアン!! 山がくずれた":"いたっ、ドリアン！","m");RMK.sfx("vlspike");if(n)RMK.sfx("vlcrash");RMK.burst(S,o.x,o.y,14,["#a8b83a","#d8dc6a","#6a7a1e"],240,500,.6,6);}
     else{this.feed("p",o.k==="B"?2:1);if(o.k==="B"){S.st.push("b","g","b");RMK.pop(this,S.x,ty-10,"特大の箱！ +3段","p big");RMK.punch(this,1);}else S.st.push(o.k);S.lv+=(o.x-px)/S.bs*.5;RMK.sfx("vlcatch");if(o.k!=="B"&&S.st.length%5===0){RMK.pop(this,S.x,ty-10,`高さ ${S.st.length} 段！`,"p big");RMK.sfx("whrise"+Math.min(8,S.st.length/2|0));}else RMK.punch(this,.25);}}
   /* Koko takes what falls on her side */
   if(!o.g&&o.k!=="d"&&o.y>S.gy-S.gh*1.15&&Math.abs(o.x-S.k.x)<S.bs*.8&&S.k.t<=0){o.g=1;S.k.n++;S.k.j=.35;S.k.t=.75;const e=document.getElementById("vbK");if(e)e.textContent=S.k.n;}
   if(!o.g&&o.y>S.gy){o.g=1;if(o.k!=="d")S.fs.push({k:o.k,x:o.x,y:S.gy-8,vx:(Math.random()-.5)*120,vy:-180,r:o.r,w:4,t:0});else RMK.burst(S,o.x,S.gy,6,["#a8b83a","#6a7a1e"],120,400,.4,5);}}
  S.it=S.it.filter(o=>!o.g);
  /* Koko's own feet: she goes for the nearest one on the right half */
  S.k.t-=dt;let g=null;for(const o of S.it)if(o.k!=="d"&&o.x>W*.52&&o.y>H*.1&&(!g||o.y>g.y))g=o;const kx=g?g.x:W*.82;S.k.v=Math.max(-W*.55,Math.min(W*.55,(kx-S.k.x)*5));S.k.x=Math.max(W*.5,Math.min(W*.94,S.k.x+S.k.v*dt));
  /* the red corner */
  if(S.st.length>=3&&!S.told){S.told=1;RMK.pop(this,W*.5,H*.3,"赤い看板へ走って！","p big");}
  if(S.st.length&&S.x<W*.19){const n=S.st.length,p=n+Math.floor(n*(n-1)/6);this.add(p,"p");S.pile+=n;S.bank=.6;for(let i=0;i<n;i++)S.pl.push({k:S.st[i],t:-i*.04});S.pl=S.pl.slice(-26);S.st=[];S.ln=0;S.lv=0;RMK.pop(this,W*.3,H*.4,`+${p}${n>6?" 大きな山！":""}`,"p big");RMK.sfx("vlbox");RMK.sfx("coin");RMK.burst(S,W*.12,S.gy-40,12+n*2,["#ff5a9a","#ffd34d","#fff"],260,400,.7,7);RMK.punch(this,Math.min(1.4,.4+n*.1));}
  for(const p of S.pl)p.t+=dt;if(left<=0){if(S.st.length){this.add(S.st.length,"g");}this.over();}},
 drop(n){const S=this.st;for(let i=0;i<n&&S.st.length;i++){const k=S.st.pop(),y=this.topY();S.fs.push({k,x:S.x+S.ln*S.st.length*S.bs*.3,y,vx:(Math.random()-.5)*340+S.ln*260,vy:-240-Math.random()*160,r:0,w:(Math.random()-.5)*12,t:0});}},
 last(){const S=this.st;RMK.sfx("rgcrowd");},
 res(){const S=this.st;return `<span>${S.sc>S.k.n?"ココアに勝った":"ココアがリード"} ${S.pile} : ${S.k.n}</span>`;},
 item(x,k,X,Y,w,r){if(k==="d")RMK.put(x,vlDur(),X,Y,w/26,{r});else{const c=k==="b"||k==="B"?3:k==="h"?0:2;fvI(x,VLI,c,3,X,Y,w*(k==="B"?2.2:k==="g"?1.25:1.18),{r});}},
 paint(x,W,H,now){const S=this.st,wide=W>H*1.2;if(!RMK.cover(x,"bg_val_stage.webp",0,0,W,H,.5,.6,wide?1.25:1.5))RMK.grad(x,0,0,W,H,"#1a1440","#4a1a3a");if(!S.gh)return;const gy=S.gy,gh=S.gh,bs=S.bs;
  /* the drop-off: a red mat, a sign with an arrow over it, and the pile that grows on it */
  {const n=(S.st||[]).length,zw=W*.2,go=S.phase==="play"&&n>=2,bl=Math.floor(now/170)%2,top=gy-gh*1.5;x.save();x.globalAlpha=go?.34+.16*Math.sin(now/120):.16;x.fillStyle="#ffd34d";x.fillRect(0,top+34,zw,gy-top-34);x.restore();fvR(x,0,gy-6,zw+4,18,"#0d0818");fvR(x,0,gy-3,zw,12,go&&bl?"#ff6a6a":"#c8323a");for(let i=0;i<4;i++)fvR(x,4+i*zw/4,gy-3,zw/9,12,"#ffffff55");
   fvR(x,2,top-4,zw+8,42,"#0d0818");fvR(x,6,top,zw,34,go&&bl?"#ff6a6a":"#c8323a");fvR(x,6,top,zw,4,"#ffffff66");fvT(x,"お届け",6+zw/2,top+24,Math.min(20,zw*.27),"#fff");const ay=top+44+(go?Math.abs(Math.sin(now/150))*12:0);for(let i=0;i<4;i++){fvR(x,6+zw/2-14+i*3.5,ay+i*5,28-i*7,7,"#0d0818");}for(let i=0;i<4;i++)fvR(x,6+zw/2-11+i*3,ay+i*5,22-i*6,5,"#ffd34d");
   if(S.phase==="play"&&n>=3){const p=Math.round(this.pts(n+Math.floor(n*(n-1)/6))),X=S.x,Y=Math.max(70,this.topY()-34);/* what the pile is worth, and the way to go */if(X>W*.24){const q=Math.abs(Math.sin(now/140))*10;for(let k=0;k<3;k++){const ax=X-gh*.36-k*18-q;for(let i=0;i<4;i++){fvR(x,ax-i*4-2,gy-gh*.55-i*4-2,8,8,"#0d0818");fvR(x,ax-i*4-2,gy-gh*.55+i*4-2-0,8,8,"#0d0818");}for(let i=0;i<4;i++){const c=k===Math.floor(now/110)%3?"#fff":"#ffd34d";fvR(x,ax-(3-i)*4,gy-gh*.55-i*4,5,5,c);fvR(x,ax-(3-i)*4,gy-gh*.55+i*4,5,5,c);}}}fvT(x,"届けて +"+p,Math.max(56,Math.min(W-56,X)),Y,18,"#ffd34d");}}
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
const vlG=(id,t,f)=>({n:id,f:f||"happy",l:"val",t}),vlN=(t,o)=>({n:"nar",t,...(o||{})}),vlK=(t,s)=>({n:"npc",who:"ココア",img:"koko"+(s?"_laugh":""),t}),vlTr=(id,t,f)=>({n:id,f:f||"happy",l:"train",t});
const vlEnd=c=>(G,L)=>{fvCardGive(G,"fev_val_"+c);if(L&&!(L.ev||{})[c]){L.ev=L.ev||{};L.ev[c]=1;if(G.F[c]&&G.F[c].camp==="player")add(G,c,"bond",2);}};
/* an evening of the player's choice */
UPG_MODAL.fevdate=m=>{const L=fevOf(G,"val");return `<h2>今夜は誰とすごす？</h2><div class="fvp">${THAI_IDS.filter(id=>G.F[id]).map(id=>{const d=(L.ev||{})[id];return `<button data-act="fevdate" data-v="${id}" ${!d&&!L.dt?"disabled":""}><img src="${ASSET}${id}_val${d?"":"_fl"}.webp" alt=""><b>${NM(id)}</b><small>${d?"もう一度見る":CARDS["fev_val_"+id].t}</small></button>`;}).join("")}</div>`;};
Object.assign(ACT,{fevdates:()=>{UI.modal={type:"fevdate"};render();},fevdate:d=>{const L=fevOf(G,"val"),n=!(L.ev||{})[d.v];if(n){if(!L.dt)return;L.dt--;}evTrack("fest_evening",{id:d.v,again:n?0:1});FXG.story("val","v_"+d.v,()=>{if(n){UI.modal={type:"fevgot",k:"val",got:[{t:`SRカード “${CARDS["fev_val_"+d.v].t}”`,img:CARD_ART["fev_val_"+d.v].f+".webp"}]};render();}else fevHub("val");});}});
/* rose petals over the whole picture, for as long as the last song lasts */
function vlPetals(){try{if(RMK.calm())return;const d=document.createElement("div");d.className="vlpt";for(let i=0;i<26;i++){const p=document.createElement("i");p.style.cssText=`left:${(i*37+7)%100}%;--d:${(Math.random()*5).toFixed(2)}s;--t:${(5+Math.random()*4).toFixed(2)}s;--x:${Math.round(Math.random()*120-60)}px;background:${["#ff5a8a","#ff9ac0","#ffd0e0","#e83a6a"][i%4]}`;d.appendChild(p);}const sc=UI.scene,n=setInterval(()=>{if(!UI.scene||UI.scene!==sc){d.remove();clearInterval(n);return;}/* never over the words */const b=document.querySelector(".vn .vbox");if(b)d.style.bottom=Math.max(0,innerHeight-b.getBoundingClientRect().top)+"px";},150);document.body.appendChild(d);}catch(e){}}
(()=>{const s=document.createElement("style");s.textContent=".vlpt{position:fixed;inset:0 0 210px;z-index:60;pointer-events:none;overflow:hidden}.vlpt i{position:absolute;top:-20px;width:12px;height:9px;animation:vlpt var(--t) steps(46) var(--d) infinite both}@keyframes vlpt{0%{transform:none;opacity:0}8%{opacity:1}50%{transform:translate(var(--x),52vh) rotate(200deg)}92%{opacity:1}100%{transform:translate(calc(var(--x)*-.4),106vh) rotate(420deg);opacity:0}}";document.head.appendChild(s);})();
/* the last song: whoever is in the camp can be asked; the ones closest to the player first, five at most, and the whole ring as the last choice */
const VL_D={
 kati:["カティが思いっきり手をたたきつけてきた。踊りというより、試合前のグローブタッチみたいだ。","踊りは無理ですよ！ フットワークしかできません！","二歩前へ、一歩後ろへ。彼女がリードして、あなたがついていく。コーナーポストにぶつかって、いっしょに笑った。","…曲より、心臓のほうが速いです。ウォームアップしすぎたかも。"],
 mali:["マリは差し出された手を見て、それからきょろきょろした。誰に差し出しているのかと。","…マリに、ですか？","とても軽いステップだった。花びらが髪に落ちても、そのままにしていた。","いつものマリは、あげるほうが好きなの。でも今夜は…いただきますね。"],
 rin:["リンは眼鏡を外してふき、かけ直してから、やっと手を重ねた。","理論上、この曲は三拍子です。いち、に…","二周目に入るころには、もう数えるのをやめていた。","…どこまで数えたか、忘れました。まあ、いいです。"],
 ploy:["プロイは差し出された手を五秒もにらみつけて、それから、必要以上にしっかり握った。","一曲だけよ。イベントのためだからね。","曲のあいだ、一度もこちらを見なかった。でも、手も離さなかった。","…曲、短すぎない？ 誰が選んだの。"],
 fah:["ファーがコーナーポストから飛び降りて、差し出すより先に、あなたの手をつかんだ。","おそい！ ファー、一曲目からずっと待ってたんだけど。","曲より一回転ぶん速く回って、ぴたっと止まった。チョコの香りがするくらい、近くで。","…まだ行かないでよ。ファー、ぜんぜん目が回ってないもん。"],
 prod_B:["バイヨックは自分の足をじっと見て、それからあなたの足をじっと見た。","三曲、ほかの人を見てた。ステップはぜんぶ写したわ。","そして、一歩目であなたの足を踏んだ。","…これは、まねできる見本がないの。手を差し出してもらったこと、一度もなかったから。"],
 pailin:["パイリンは腕のストップウォッチを止めてから、手を重ねた。","私、力が強いの。痛かったら言ってくださいね。","おどしたわりに、手を握る力は、ずっとやさしかった。","…この曲は、時間を計らないわ。続くだけ、続いてほしいから。"],
 baibua:["バイブアはまず手を合わせておじぎをして、それから、そっと手を重ねた。","足を踏んじゃったらごめんなさい。先に謝っておきますね。","一歩も踏まなかった。爪の舞いみたいに、しなやかだった。","…胸が、すごくどきどきしています。聞こえますか？"],
 tabtim:["タプティムは大笑いして、あなたをリングの真ん中まで引っぱっていった。","踊るよー！","曲の倍の速さで踊っていたのに、ふいにゆっくりになって、とうとう曲より遅くなった。","…うち、静かにするの苦手なのに。今は、なんて言ったらいいかわかんない。"],
 chaba:["チャバーはあなたの手を見て、それからリングを囲む人たちを見た。","…踊れん。","それでも手を重ねて、そっと揺れた。風のやんだ海の、小舟みたいに。","…こういうのも、いいね。"],
 alicia:["リングのまわりでフラッシュが光る。アリシアは、すべてのカメラに背を向けた。","今夜は、誰かに見せるために来たんじゃないの。","一歩だけリズムを外した。でも、直そうとはしなかった。","Don't post this. …ふたりだけで見ましょうね。"]};
const vlDance=G=>{const five=id=>THAI_IDS.includes(id),L=Object.keys(VL_D).filter(id=>fvIn(G,id)||(five(id)&&G.F[id]&&G.F[id].camp==="player")).sort((a,b)=>(G.F[b].bond||0)-(G.F[a].bond||0)).slice(0,5);
 return [...L.map(id=>{const D=VL_D[id],lk=five(id)?"val":"casual";return {t:`手を差し出す：${NM(id)}`,fx:()=>evTrack("fest_dance",{id}),then:[vlN(D[0]),{n:id,l:lk,f:id==="ploy"||id==="chaba"?"pout":"happy",t:D[1]},vlN(D[2]),{n:id,l:lk,f:"flustered",t:D[3]}]};}),
  {t:"みんなに手を差し出す",fx:()=>evTrack("fest_dance",{id:"all"}),then:[vlN("両手を差し出すと、みんなが次々に手をつないで、リングをぐるりと囲む大きな輪になった。"),vlG("kati","これがいちばん楽しいです！ 見てるだけの人、いないもん！"),vlN("輪はどんどん速く回り、とうとうクルー・デーンがひとり、飛んでいった。"),vlG("mali","先生をつかまえて～！")]}];};
FXG.reg("val",{song:"rm_choco",fit:"val",fitn:id=>({kati:"ハートのセーター",mali:"ピンクのカフェ服",rin:"若草色のカーディガン",ploy:"紫のニットワンピ",fah:"こトラのパーカー"})[id]||"バレンタイン",
 band:G=>[...THAI_IDS.filter(id=>G.F[id]).map(id=>({f:`${id}_val_sheet.webp`})),{f:"koko_sheet.webp"}],
 track:[{at:3,t:"好きなバレンタイン衣装1着",pick:1,give:()=>({t:""})},{at:8,t:"誰かとバレンタインの夜",give:(G,L)=>{L.dt=(L.dt||0)+1;return {t:"一夜をすごす相手をえらべる",img:"ssr_val_mali.webp"};}},{at:13,t:"衣装もう1着と ✦40",pick:1,also:1,give:G=>fvDust(G,40)},{at:18,t:"もう一夜と ฿3,000",give:(G,L)=>{L.dt=(L.dt||0)+1;fvCash(G,3000);return {t:"もう一夜と ฿3,000",img:"ssr_val_fah.webp"};}},
  {at:24,t:"全衣装と残りの夜すべて",give:(G,L)=>{fvDress(G,L,THAI_IDS);L.pick=0;L.dt=5;return {t:"全員の衣装と、残りの夜すべて",img:"kati_val.webp"};}}],
 acts:[{id:"choco",n:"チョコレート工房",s:"注いで、ふりかけて",img:"bg_val_kitchen.webp",pos:"40% 60%",open:cb=>VLC.open(cb)},{id:"box",n:"箱をキャッチ",s:"ココアと勝負",img:"bg_val_stage.webp",pos:"50% 70%",open:cb=>VLB.open(cb)}],
 extra:(G,L)=>L.dt||Object.keys(L.ev||{}).length?`<button class="btn ${L.dt&&THAI_IDS.some(id=>G.F[id]&&!(L.ev||{})[id])?"gold":""} fvpk" data-act="fevdates">バレンタインの夜${L.dt&&THAI_IDS.some(id=>G.F[id]&&!(L.ev||{})[id])?" · えらべる":""} ▸</button>`:"",
 scenes:{
  a:{n:"プレゼントの女王",bg:"valstage",look:"train",steps:G=>[
   vlN("もうすぐバレンタイン。お寺の前の市場に新しいステージができて、空いっぱいにピンクの紙の傘がつるされている。"),
   vlTr("rin","今年のイベントは「このリング、何箱？」です。各ジムがひとりずつエキシビションに出て、気に入った選手にお客さんがプレゼントの箱を投げます。"),
   vlTr("kati","箱がいちばん多い人が勝ちなんですか！ 審判は？"),
   vlTr("rin","いません。点数も、ラウンドもありません。…私には、ちょっと受け入れがたいルールです。","pout"),
   vlN("ステージの横で、誰かが足を止めた。エプロンにはチョコの染み、首にはグローブ。"),
   vlK("こんにちは、ココアです。昼はチョコレート作り、夜はエキシビション。この祭りは三年連続で一位なの。",1),
   vlK("去年は二百十箱。車を借りて持って帰ったんだから。",1),
   vlTr("mali","二百十箱！ 開けるの、誰が手伝ってくれるんですか～？"),
   vlK("…ひとりで。四日かかったよ。"),
   vlN("答えるのが早かった。笑うのは、もっと早かった。"),
   vlTr("fah","四日もひとりで？ さびしいじゃん。今年はファーを呼びなよ。開けるの速いよ。"),
   vlTr("ploy","あなたは、お菓子が食べたいだけでしょ。"),
   vlK("あはは。…私に勝てたら、ぜんぶ開けるの手伝わせてあげる。",1),
   {n:"coach",t:"何を投げるにしても、ワシの顔には気をつけろよ。去年はドリアンが飛んできた。"},
   vlTr("mali","ドリアンもプレゼントに入るんですか～？"),
   {n:"coach",t:"投げた本人は、愛をこめて投げたと言っとった"},
   vlN("テーウおばさんが、ガスボンベくらいあるチョコの鍋を押して通りかかり、しばらく立ち止まって聞いていた。"),
   {n:"npc",who:"テーウおばさん",t:"何箱もらえるかばっかり数えて。今年、誰かにあげようって考えた子は、いるのかい？"},
   vlN("みんな顔を見合わせた。そのことは、誰も考えていなかった。"),
   {n:"npc",who:"テーウおばさん",t:"買ったものなら、誰だってあげられるよ。手作りはね、もらった人にちゃんと伝わるんだ。ほら、台所へおいで。まず手を洗って。"},
   vlTr("rin","…手作りしたら、誰にあげてもいいんですか？","flustered"),
   vlTr("ploy","なんで聞くの。…私だって、ちょっと聞いただけよ。","flustered"),
   vlN("五人が同時にちらっとあなたを見て、同時に目をそらした。"),
   ...(fvIn(G,"pailin")?[{n:"pailin",l:"casual",t:"研究所のバレンタインは「会議をしない日」だったの。今年は、チョコのあるほうを試してみたいわ。"}]:[]),
   ...(fvIn(G,"prod_B")?[{n:"prod_B",l:"casual",t:"人の箱を数えたことしかない。…誰かに作ったことはないの。どこから始めればいい？"},vlTr("mali","まずは手を洗うところからですよ、バイヨックお姉ちゃん～")]:[]),
   {choice:[{t:"「じゃあ、みんなの分を作ろう」",then:[vlTr("rin","チョコレートが十四キロ必要です。"),vlTr("ploy","で、鍋は誰が洗うの"),vlN("みんながクルー・デーンを見た")]},{t:"「ココアも一緒に作らない？」",then:[vlK("わたし… ライバルなんだけど"),{n:"npc",who:"テーウおばさん",t:"ライバルだって手は洗うんだよ。職人さんもね"},vlK("…はい、おばさん",1)]}]},
   vlN("今夜行ける場所はふたつ。テーウおばさんのチョコレートの台所と、箱が降りやまないステージ。")]},
  b:{n:"二百十箱",at:13,bg:"valkitchen",look:"train",steps:G=>[
   vlN("夜の十時。ジムの台所には、まだ明かりがついている。ココアは毎晩チョコ作りを手伝いに来る。今夜は、自分がもらった箱を持ってきて、ここで開けていた。"),
   vlTr("mali","たくさんありますね～ なんて書いてあるんですか？"),
   vlK("読むね。「チャンピオンへ」…「うるわしのチャンピオンへ」…「チャンピオン大好き」"),
   vlTr("kati","こんなに好かれてるんだ！ いいなあ！"),
   vlK("うん。…みんな、チャンピオンが好きなの。",1),
   vlN("次のカード、また次のカードとめくっていく。何かをさがしているみたいに。"),
   vlTr("rin","ココアさん、何をさがしてるんですか？"),
   vlK("私の名前。三年で六百箱以上。なのに「ココア」って書いてあるカードは、一枚もないの。"),
   vlN("台所が静まりかえり、チョコのふつふつという音が聞こえた"),
   vlTr("ploy","…わかるわ。前のジムじゃ、みんなリングネームしか叫ばなかった。私が何を食べるのが好きか、誰も知らなかったもの。"),
   vlTr("fah","で、プロイは何が好きなの？"),
   vlTr("ploy","卵焼きごはん","flustered"),
   vlTr("fah","覚えた。"),
   vlTr("kati","じゃあ、ココアさんは？ 何が好き？ チャンピオンじゃなくて、ココアさんに聞いてるの。"),
   vlK("…チョコレート。おかしいよね。毎日作って売ってるのに、誰かが私に作ってくれたことは、一度もないの。"),
   vlK("シェフにあげるのは、こわいんだって。点数をつけられそうで。",1),
   vlN("テーウおばさんがゾウの型を洗って、マリの前にことりと置いた。何も言わずに。"),
   vlK("もう遅いから、帰るね。また明日、リングで。",1),
   vlN("ドアが閉まると、台所じゅうが顔を見合わせた。",{show:[]}),
   vlTr("mali","あの人に、ひと箱作りませんか～？ お名前も、ちゃんと書いて。"),
   vlTr("kati","やります！ カティ、耳つくる！"),
   vlTr("rin","私が図面を描きます。高さ四センチのゾウです。"),
   vlTr("fah","ファー、味見する。"),
   vlTr("ploy","誰か、ファーをコンロから離して。","angry"),
   {choice:[{t:"リボンを結ぶのを手伝う",then:[vlTr("ploy","…結ぶの、上手じゃない。どこで習ったの？","flustered")]},{t:"鍋を洗うのを手伝う",then:[{n:"coach",t:"やっと、そこに気づいてくれるやつが出たか。"}]}]},
   vlN("台所の明かりが消えたのは、午前一時。テーブルには、ココアの箱がひとつ。それから、みんながこっそり作った箱がいくつも。誰にあげるのかは、誰も言わない。")]},
  c:{n:"最後の曲",at:24,bg:"valstage",look:"val",steps:G=>[
   vlN("最終日の夜。箱の山は、コーナーポストより高い。審判は指が足りなくて、お客さんの指まで借りて数えている。"),
   vlG("rin","うちの合計が追い抜きました。じつは昨日の時点で"),
   vlK("おめでとう。今年は車を借りなくてすむわ。",1),
   vlN("笑うのが、とても上手だった。その笑顔を見て、マリが真っ先に歩み寄る。そういう笑い方を、マリはよく知っているから。"),
   vlG("mali","まだ終わりじゃないですよ。箱がもうひとつ。これは、ココアさんの分です。"),
   vlN("小さな箱に、曲がったリボン。中身は、鼻の折れたゾウのチョコレート。カードには五人分の字で「ココアへ。点数はつけないこと」。"),
   vlK("…ココアへ。"),
   vlN("その言葉を、彼女は何度も何度も読み返した。"),
   vlK("リボンは曲がってる、表面はでこぼこ、鼻は折れてる。…十点満点。"),
   vlG("kati","点数つけちゃだめって書いてあるのに！ …なんで泣いてるんですか？ 苦かった？","surprised"),
   vlK("ぜんぜん苦くない。今まで食べた中で、いちばん甘いよ。",1),
   vlG("fah","鼻が折れてるのは、ファーが味見したから。落としたんじゃないよ。"),
   vlG("ploy","来年、うちに練習に来てもいいわよ。…ちょうど鍋を洗う人が足りないし","pout"),
   vlN("山の下に、もうひとつ箱が残っていた。名前なし。チョコは半分しかなく、ソムタムのスプーンの跡がついている。"),
   {n:"npc",who:"テーウおばさん",t:"あら、誰のだい？ 余りものかと思ったよ。おいしかったけどね"},
   {n:"coach",t:"…おばさんに買ったんじゃ。ツケにしとるソムタム二十三皿ぶんの礼に"},
   {n:"npc",who:"テーウおばさん",t:"二十六皿だよ"},
   {fx:vlPetals},
   vlN("ステージの明かりが落ち、ひとつだけになった。紙の傘から、バラの花びらがゆっくり舞い落ちる。バンドが、最後の曲だと告げた。",{show:[]}),
   vlK("最後の曲は、ここの習わしなの。ありがとうを言いたい人がいたら、その人に手を差し出して。",1),
   vlN("誰も動かない。床を見ている子。ライトを見ている子。…でもみんな、あなたのほうを向いて立っている。",{show:[]}),
   {choiceFn:vlDance},
   vlN("曲がゆっくりと終わる。誰も、急いで手を離そうとはしなかった。"),
   vlN("リングのまわりで、ほかのみんなも踊りはじめた。クルー・デーンはテーウおばさんの足を二回踏んだ。ココアは輪の真ん中でくるくる回り、誰よりも大きな声で笑っている。",{show:[]}),
   vlN("今年、ココアが持って帰った箱は、ひとつだけ。自分の手で持てる。車を借りなくてもいい。"),
   vlN("みんながこっそり作っていた箱は…翌朝、あなたの部屋の前に、ひとつ残らず並んでいた。誰からとは、どれにも書いていない。でも、あなたにはぜんぶわかった。"),
   ...(kdTani(G)?[vlN("それと、もうひとつ。ハートの形に折ったバナナの葉の包み。これだけは、ジムの誰も自分が作ったと認めない。")]:[])]},
  v_kati:{n:"カティと",bg:"backstage",look:"val",end:vlEnd("kati"),steps:G=>[
   vlN("舞台裏。お客さんは帰り、箱はまだそのまま。あなたの手には、リボンで切った傷がある"),
   vlG("kati","座ってください！ わたしが巻きます。バンテージは得意なんです"),
   vlN("自分の手を巻くときの、三倍ゆっくり巻いている",{cg:"ssr_val_kati"}),
   vlG("kati","いつも巻いてもらうほうだったから。こっち側がこんなに…緊張するなんて"),
   {choice:[{t:"「きつくない？」と聞き返す",then:[vlG("kati","それ、わたしが聞くやつです！ …きつくないですか？","flustered")]},{t:"終わるまで、じっと待つ",then:[vlN("手首を過ぎて、ひじまで巻いて、ようやく気づいた"),vlG("kati","…布が余ったので","flustered")]}]},
   vlG("kati","今日はたくさんもらったのに、どの箱が誰のだったか、覚えてないんです"),
   vlG("kati","でもこの手は忘れません。わたしの名前の結び目にしましたから"),
   vlN("手首には「K」の形の結び目。少し歪んでいる。ほどいたのは、何日もあとのことだ")]},
  v_mali:{n:"とマリ",bg:"food",look:"val",end:vlEnd("mali"),steps:G=>[
   vlN("市場の奥のワンタン屋、最後の二席。マリは全部のテーブルにプレゼントを配って、かばんが空っぽだった"),
   vlG("mali","マリがジムに入ったばかりの頃、連れてきてくれたお店ですよ。覚えてますか～？ 今日はマリのおごりです。最初のひとくちは誰かにあげる、マリの決まりです"),
   vlN("目の前にスプーンが届く。湯気がちょうど、二人の間にのぼった",{cg:"ssr_val_mali"}),
   {choice:[{t:"ひとくちもらって、次をマリに返す",then:[vlN("マリは戻ってきたスプーンを、初めて見るもののように見つめた"),vlG("mali","…これは、決まりにないです","flustered")]},{t:"「じゃあ、マリには誰が？」",then:[vlN("答えようと口を開けて、答えが出てこなかった"),vlG("mali","…そんなこと、聞かれたことないです","flustered")]}]},
   vlG("mali","マリ、あげるのは好きなんです。どんな顔をすればいいかわかるから。もらうときは…どんな顔をしたらいいか、わからなくて"),
   vlN("うまくできないその顔が、今夜いちばん素敵な顔だった"),
   vlG("mali","ワンタン、なくなっちゃいました… もう一杯たのみませんか？ まだ帰りたくないです～")]},
  v_rin:{n:"リンと",bg:"mountain",look:"val",end:vlEnd("rin"),steps:G=>[
   vlN("丘の木の階段。オレンジの空が紫に変わっていく。リンは手帳の新しいページを開いて、何も書かなかった"),
   vlG("rin","この手帳には、マネージャーに褒められたことを全部書いてあります。37回です。チーム全体への分は除きます"),
   vlG("rin","でも、今日のページは空けておきます",),
   vlN("手帳をこちらに向ける。本当に真っ白だ。日付すらない",{cg:"ssr_val_rin"}),
   {choice:[{t:"「どうして空けてあるの？」",then:[vlG("rin","書くと、下を向いてしまうので… 今日は、下を向きたくないんです","flustered")]},{t:"ペンを借りて、太陽を描く",then:[vlN("ずいぶん歪んだ太陽だった。リンはそれを、とても長く見ていた"),vlG("rin","…本物から12度ずれています。直さないでくださいね","flustered")]}]},
   vlG("rin","書けば忘れないと、ずっと思っていました。でも一番はっきり覚えているのは、手帳を忘れた日なんです"),
   vlN("最後の光が山に消えた。リンはようやく、時間を計っていなかったことに気づいた")]},
  v_ploy:{n:"プロイと",bg:"hall",look:"val",end:vlEnd("ploy"),steps:G=>[
   vlN("誰もいない会場。プロイは横を向いたまま、どこに向けているかも見ずに箱を差し出した"),
   vlG("ploy","ほら、受け取って。ジムからよ。わたしからじゃないから","pout"),
   vlN("その箱のリボンは、ジムのどの箱よりきつく結ばれていた",{cg:"ssr_val_ploy"}),
   {choice:[{t:"「手作り？」",then:[vlG("ploy","違うわ。…テーウおばさんよ。わたしは流して、ふりかけて、箱に詰めて、リボンを結んで、四回やり直しただけ","flustered")]},{t:"受けとって、黙って待つ",then:[vlN("十秒たった。差し出された手は、まだ引っこまない"),vlG("ploy","…開けなさいよ。一晩中立たせる気？","flustered")]}]},
   vlN("ふたの裏に、あなたの名前が書いてある。目を近づけないと読めないほど、小さな字で"),
   vlG("ploy","やさしいことを言うのは苦手なの。パンチで話せるなら、ジムで一番おしゃべりよ"),
   vlG("ploy","…だから二度も言わせないで。食べなさい"),
   vlN("三歩先に行って、立ち止まった。靴ひもを結ぶふりをして待っている。その靴に、ひもはない")]},
  v_fah:{n:"ファーと",bg:"gym_night",look:"val",end:vlEnd("fah"),steps:G=>[
   vlN("練習リングの上に、開いた箱が十二個。ぜんぶ空っぽ。真ん中に、頬にチョコをつけたトラが一匹"),
   vlG("fah","大食い勝負しよう。負けたほうは、ほんとのことをひとつ言う"),
   vlN("11対1でリードしていたのに、最後の一粒で急に手を止めた"),
   vlN("差し出しながら、目はまだそれを追っている",{cg:"ssr_val_fah"}),
   {choice:[{t:"半分に割って返す",then:[vlN("返したほうが少しだけ大きい。ファーは気づいた"),vlG("fah","…半分こじゃないよ、これ。ファー、借りができちゃった","flustered")]},{t:"「なんで残したの？」",then:[vlG("fah","だってこれが一番おいしいんだもん。自分で食べたら、なくなるだけじゃん","flustered")]}]},
   vlG("fah","じゃあファーの負け。…ほんとのこと言うね。ファー、あんまり物を取っとかないんだ。よく引っ越すし、多いと重いから"),
   vlG("fah","でもこの包み紙は平らだから、ポケットに入る"),
   vlN("包み紙を小さな象に折って、パーカーのポケットにしまった。いつもは何も入れない、あのポケットに")]}}});
