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
const VLI="val_items.webp",VL_K=["นวม","หัวใจ","ช้าง","มงคล"];

/* ---------- 1) the chocolate line: pour at the first tap, sprinkle at the second; a red flag means "no topping, please" ---------- */
const VLC=fxGame("fxval1",{name:"ครัวช็อกโกแลต",song:"rm_choco",go:"เปิดเตา!",need:[45,150,330],ask:"ใครช่วยเข้าครัว",leads:THAI_IDS,face:k=>k+"_val_sheet.webp",win:"หวานกำลังดีทุกชิ้น!",ok:"หน้าตาดีกว่าที่คิด",lose:"ไหม้นิดหน่อย แต่กินได้",outT:2,T0:42,fg:[.045,.022,.12],cut:i=>i+"_val.webp",rv:["โกโก้",620],
 tw:[{id:"fast",n:"สายพานคะนอง",s:"เร็วขึ้นกว่าเดิม มือต้องไว"},{id:"flag",n:"ลูกค้าเรื่องมาก",s:"ธงแดงเพียบ ดูดี ๆ ก่อนโรย"},{id:"twin",n:"สั่งเป็นคู่",s:"พิมพ์มาติดกันทีละสอง"}],
 say:{w:[["mali","ป้าแต๋วชิมไปสามชิ้น บอกว่ายังไม่แน่ใจรสค่ะ~"],["rin","ไม่เหลือเศษช็อกโกแลตเลยค่ะ …มีใครเลียชามหรือเปล่าคะ"]],o:[["kati","อันนี้เบี้ยวนะ แต่เบี้ยวแบบตั้งใจ!"],["ploy","สวยอยู่ อย่าเพิ่งยิ้ม"]],l:[["fah","ไหม้ตรงไหน นี่เรียกรสเข้ม"],["mali","ส่วนที่ไหม้ มะลิกินเองค่ะ~"]]},img:["bg_val_kitchen.webp",VLI,...THAI_IDS.map(i=>i+"_val_sheet.webp")]});
fvAdd(VLC,{T:42,
 fired(){for(const m of this.st.q)if(m.flag&&!m.s)m.flag=false;},
 tip:()=>"พิมพ์เลื่อนมาตรงก๊อก กด<b>เท</b> แล้วกด<b>โรย</b><br>อันที่ปัก<b>ธงแดง</b> ไม่ต้องโรย",
 hud(){const S=this.st;RMK.hud(this,`<span class="sp fxtm"><b id="vcT" style="width:100%"></b></span><b class="fxsc" id="vcS">${Math.round(S.sc||0)}</b>`);},
 keys(){RMK.ctl(this,`<button class="btn" data-kd="0">เท</button><button class="btn primary" data-kd="1">โรย</button>`);},
 start(){Object.assign(this.st,{q:[],nx:0,c:0,dn:[],bx:0,pr:0,sp:0,cheer:0,sad:0,n:0,out2:[]});},
 /* distance in beats: the belt moves one step an eighth, a mould is under the tap at step 8 and under the shaker at step 14 */
 v(){return RMS.choco.bpm*(1+Math.min(.34,this.st.t*.009))*(this.is("fast")?1.22:1)/30;},
 x(d){const S=this.st;return S.x1+(d-8)*S.sp1;},
 add(n,q){const S=this.st;S.sc+=this.pts(n);if(q!=="m")this.feed(q==="b"?"p":q);S.N[q]=(S.N[q]||0)+1;const e=document.getElementById("vcS");if(e)e.textContent=Math.round(S.sc);},
 touch(X){this.key(X<(this.st.x1+this.st.x2)/2?"0":"1");},
 key(k){const S=this.st,a=+k,at=a?14:8,X=a?S.x2:S.x1;let b=null;for(const m of S.q){const d=Math.abs(m.d-at);if(d<1.5&&!(a?m.s:m.p)&&(!b||d<Math.abs(b.d-at)))b=m;}if(a)S.sp=.22;else S.pr=.22;RMK.sfx(a?"vldust":"vlpour");
  if(!b){S.c=0;return;}const d=Math.abs(b.d-at),q=d<(S.fv>0?.7:.42)?"p":d<(S.fv>0?1.3:.95)?"g":"m";if(q==="m")this.feed("m");
  if(a){if(b.flag){this.feed("m");b.s="x";S.c=0;S.sad=.7;RMK.pop(this,X,S.by-S.iw*1.3,"อันนี้ไม่โรย!","m");RMK.sfx("fvfft");return;}if(!b.p){b.s="x";S.c=0;RMK.pop(this,X,S.by-S.iw*1.3,"ยังไม่ได้เท!","m");return;}b.s=q;}else b.p=q;
  if(q==="m"){S.c=0;RMK.pop(this,X,S.by-S.iw*1.3,"หกนิด ๆ","m");this.add(1,"m");return;}
  S.c++;this.add((q==="p"?2:1)+Math.min(2,Math.floor(S.c/8)),q);RMK.pop(this,X,S.by-S.iw*1.3,q==="p"?(S.c>5?`หวาน! ×${S.c}`:"หวาน!"):"ได้",q);RMK.sfx("whrise"+Math.min(8,S.c>>1));RMK.burst(S,X,S.by-S.iw*.4,q==="p"?10:5,a?["#fff","#ffd34d","#ff8a6a"]:["#7a3a1a","#a8562a","#d98a4a"],150,460,.5,5);if(S.c%10===0){S.cheer=1;RMK.sfx("rgcrowd");}},
 step(dt,now){const S=this.st;this.frame(dt);const W=S.W,H=S.H;S.by=H*.86;S.x1=W*.3;S.x2=W*.72;S.sp1=(S.x2-S.x1)/6;S.iw=Math.min(W*.24,H*.2,120);S.pr=Math.max(0,(S.pr||0)-dt);S.sp=Math.max(0,(S.sp||0)-dt);S.cheer=Math.max(0,(S.cheer||0)-dt);S.sad=Math.max(0,(S.sad||0)-dt);if(!S.q){S.q=[];S.out2=[];S.dn=[];S.bx=0;}
  if(S.phase!=="play")return;const v=this.v(),left=this.T-S.t,b=document.getElementById("vcT");if(b){b.style.width=Math.max(0,left/this.T*100)+"%";b.parentNode.classList.toggle("lo",left<8);}if(left<8)RMU.last();
  S.run=(S.run||0)+v*dt;for(const m of S.q)m.d+=v*dt;
  if(left>3.4&&S.run>=S.nx){S.n++;/* the gaps are musical: four steps, then threes, then a pair */const g=this.is("twin")?S.n%2?2.3:5:S.n<4?5:[4,3,4,3,5,2.5][Math.floor(Math.random()*(S.n<14?4:6))];S.nx=S.run+g;S.q.push({d:-1,k:Math.floor(Math.random()*4),p:null,s:null,flag:!(S.fv>0)&&S.n>(this.is("flag")?1:3)&&Math.random()<(this.is("flag")?.56:.24)});}
  for(const m of S.q){if(!m.p&&m.d>9.5&&!m.mi){m.mi=1;S.c=0;this.feed("m");S.N.m++;RMK.pop(this,S.x1,S.by-S.iw*1.3,"ลืมเท!","m");}if(m.p&&!m.flag&&!m.s&&m.d>15.5&&!m.mt){m.mt=1;S.c=0;this.feed("m");S.N.m++;RMK.pop(this,S.x2,S.by-S.iw*1.3,"ลืมโรย!","m");}
   if(m.p&&m.flag&&!m.s&&m.d>15.2&&!m.fk){m.fk=1;m.s="ok";this.add(2,"g");S.c++;RMK.pop(this,S.x2,S.by-S.iw*1.3,"ตามสั่ง!","p");}
   if(m.d>18.2&&!m.gone){m.gone=1;if(m.p&&m.p!=="m"&&(m.flag?m.s==="ok":m.s&&m.s!=="x")){S.dn.push(m.k);if(S.dn.length>=4){S.bx++;S.dn=[];S.cheer=1.2;this.add(6,"b");RMK.sfx("vlbox");RMK.punch(this,1.1);RMK.pop(this,W*.5,H*.24,`ครบกล่องที่ ${S.bx}!`,"p big");S.out2.push({t:0});RMK.burst(S,W*.86,H*.4,24,["#ff5a9a","#ffd34d","#fff"],260,360,.8,7);}}}}
  S.q=S.q.filter(m=>m.d<21);for(const o of S.out2)o.t+=dt;S.out2=S.out2.filter(o=>o.t<1.2);if(left<=0&&!S.q.some(m=>m.d<18.5))this.over();else if(left<-3)this.over();},
 paint(x,W,H,now){const S=this.st,wide=W>H*1.2;if(!RMK.cover(x,"bg_val_kitchen.webp",0,0,W,H,.5,.45))RMK.grad(x,0,0,W,H,"#5a2a1a","#2a1410");if(!S.iw)return;const by=S.by,iw=S.iw;
  /* the girl who helps, behind the counter */
  const gh=Math.min(H*.46,W*.7,330),gx=W*.5,row=S.phase==="out"||S.phase==="end"?5:S.cheer>0?5:S.sp>0||S.pr>0?3:0;fvS(x,(S.lead||"kati")+"_val_sheet.webp",row,row===5?Math.floor(now/160):row===3?2:Math.floor(now/280),gx,by+gh*.07-(S.cheer>0?Math.abs(Math.sin(now/110))*14:0),gh,{f:S.sp<=0&&S.pr>0,r:S.sad>0?Math.sin(now/40)*.06:0});if(S.sad>0)fvT(x,"!",gx+gh*.2,by-gh*.8,30,"#ff8a8a");
  /* the belt */
  fvR(x,0,by-4,W,H-by+4,"#0d0818");fvR(x,0,by,W,14,"#8a7ab0");fvR(x,0,by,W,4,"#c9bfe6");fvR(x,0,by+14,W,H-by-14,"#3a2f55");const st=((S.run||0)*S.sp1)%36;for(let X=-36+st;X<W+36;X+=36){fvR(x,X,by+2,4,10,"#5a4a86");fvR(x,X+8,by+22,14,14,"#0d0818");fvR(x,X+10,by+24,10,10,"#7a68ac");}
  /* two stations: a copper tap and a shaker */
  const sta=(X,on,c,a)=>{const y=by-iw*1.75-(on?-6:0);fvR(x,X-iw*.3-3,y-iw*.5-3,iw*.6+6,iw*.5+6,"#0d0818");fvR(x,X-iw*.3,y-iw*.5,iw*.6,iw*.5,c);fvR(x,X-iw*.3,y-iw*.5,iw*.6,5,"#ffffff66");fvR(x,X-9,y,18,iw*.16+4,"#0d0818");fvR(x,X-6,y,12,iw*.16,a?"#e8e0ff":"#d98a4a");fvT(x,a?"โรย":"เท",X,y-iw*.18,Math.max(15,iw*.19),"#fff");
    fvR(x,X-iw*.42,by-3,iw*.84,3,on?"#ffd34d":"#fff");};
  if(S.pr>0){const u=S.pr/.22;fvR(x,S.x1-7,by-iw*1.6,14,iw*1.3,"#2a120a");fvR(x,S.x1-5,by-iw*1.6,10,iw*1.3*(1.1-u*.1),"#7a3a1a");fvR(x,S.x1-3,by-iw*1.6,3,iw*1.3,"#b8683a");}if(S.sp>0)for(let i=0;i<9;i++)fvR(x,S.x2+(i*37%50-25)*iw/90,by-iw*1.5+((now/3+i*53)%(iw*1.2)),4,5,["#fff","#ffd34d","#ff8a6a"][i%3]);
  if(S.fv>0)for(let i=0;i<14;i++)fvR(x,(i*97+now/7)%W,by+4+(i*31%8),6,4,"#ffd34d");for(const m of S.q){const X=this.x(m.d),r=m.p&&m.p!=="m"||m.p?m.s&&m.s!=="x"&&m.s!=="ok"?2:1:0;if(X<-iw||X>W+iw)continue;const hop=m.d>18?-Math.sin(Math.min(1,(m.d-18)/2.4)*3.1)*iw*.6:0;fvI(x,VLI,m.k,r,X,by+iw*.1+hop,iw,{ay:.98,a:m.p==="m"?.85:1});if(S.fv>0){const g=now/120+m.d;for(let i=0;i<4;i++)fvR(x,X+Math.cos(g+i*1.57)*iw*.5-4,by-iw*.45+hop+Math.sin(g+i*1.57)*iw*.4-4,8,8,i%2?"#fff3b8":"#ffd34d");}if(m.flag){fvR(x,X+iw*.3,by-iw*.95+hop,4,iw*.55,"#0d0818");fvR(x,X+iw*.3+4,by-iw*.95+hop,iw*.24,iw*.17,"#0d0818");fvR(x,X+iw*.3+4,by-iw*.95+2+hop,iw*.24-2,iw*.17-4,"#ff4a4a");}}
  sta(S.x1,S.pr>0,"#a8562a",0);sta(S.x2,S.sp>0,"#6a58a0",1);
  /* the box that fills up, four at a time */
  const bx=W-Math.min(62,W*.15),bw=Math.min(W*.24,104);fvI(x,VLI,S.out2.length?0:1,3,bx,Math.max(62,H*.13),bw*(1+(S.out2.length?.18:0)),{a:1});for(let i=0;i<4;i++){fvR(x,bx-34+i*18,Math.max(62,H*.13)+bw*.5,14,10,"#0d0818");fvR(x,bx-32+i*18,Math.max(62,H*.13)+bw*.5+2,10,6,i<(S.dn||[]).length?"#ffd34d":"#4a3f6b");}fvT(x,"×"+(S.bx||0),bx-bw*.72,Math.max(62,H*.13)+8,24,"#ffe9b0");
  for(const o of S.out2){const u=o.t/1.2;for(let i=0;i<3;i++)RMK.put(x,RMK.heart(),bx-20+i*20+Math.sin(u*8+i)*10,H*.13-u*H*.1-i*8,2.6,{a:1-u});}
  if(S.phase==="out"||S.phase==="end")fvRain(S,x,W,H,S.dt||.016,44,["#ff5a9a","#ffc2dc","#ffd34d","#fff"]);RMK.parts(S,x,S.dt||.016);}});

/* ---------- 2) how many boxes: catch what the crowd throws, carry the pile to the red corner, and mind the durians ---------- */
const vlDur=()=>RMK.pix("vldur",30,30,x=>{x.fillStyle="#6a7a1e";x.beginPath();x.ellipse(15,17,11,11,0,0,7);x.fill();x.fillStyle="#a8b83a";x.beginPath();x.ellipse(13,15,8,8,0,0,7);x.fill();x.fillStyle="#d8dc6a";for(let i=0;i<14;i++){const a=i*2.4,r=3+i%4*2.6;x.fillRect(Math.round(14+Math.cos(a)*r),Math.round(16+Math.sin(a)*r),2,2);}x.fillStyle="#6a7a1e";for(let i=0;i<12;i++){const a=i/12*6.283;x.fillRect(Math.round(14+Math.cos(a)*12),Math.round(16+Math.sin(a)*12),3,3);}x.fillStyle="#7a4a1e";x.fillRect(13,1,4,6);});
const VLB=fxGame("fxval2",{name:"รับกล่องให้ไหว",song:"rm_boxes",go:"โยนมาเลย!",need:[22,60,120],ask:"ใครขึ้นเวที",leads:THAI_IDS,face:k=>k+"_val_sheet.webp",win:"ยกไม่ไหวแล้ว!",ok:"หอบเต็มสองแขน",lose:"ทุเรียนเยอะไปหน่อย",outT:2.4,T0:42,fd:6.5,fg:[.05,.05,.3],cut:i=>i+"_val.webp",rv:["โกโก้",320],
 tw:[{id:"wind",n:"ลมหนาวมาแรง",s:"กล่องปลิวไปตามลม"},{id:"big",n:"กล่องยักษ์",s:"ใบเดียวนับเป็นสาม"},{id:"spot",n:"ไฟดับทั้งเวที",s:"เหลือไฟดวงเดียวส่องเธอ"}],
 say:{w:[["kati","มองไม่เห็นทางแล้ว แต่กล่องเต็มเลย!"],["ploy","ไม่ได้ดีใจสักหน่อย …วางเบา ๆ สิ"]],o:[["mali","มีกล่องนึงเป็นข้าวเหนียวหมูค่ะ~ อันนี้รักจริง"],["rin","นับสองรอบไม่เท่ากันค่ะ มีคนแอบหยิบไปหนึ่งใบ"]],l:[["fah","ใครโยนทุเรียนมา ยืนขึ้นหน่อย"],["kati","ทุเรียนก็ของขวัญนะ แค่มีหนาม!"]]},img:["bg_val_stage.webp",VLI,"koko_sheet.webp",...THAI_IDS.map(i=>i+"_val_sheet.webp")]});
fvAdd(VLB,{T:42,
 /* fire: every durian in the air turns into a heart */
 fired(){for(const o of this.st.it)if(o.k==="d"){o.k="h";RMK.burst(this.st,o.x,o.y,10,["#ff5a9a","#ffd34d"],160,300,.5,6);}},
 tip:()=>"<b>ลากนิ้ว</b>ไปรับกล่อง แล้ว<b>วิ่งเข้ามุมแดง</b>เพื่อเก็บ<br>กองยิ่งสูงยิ่งได้เยอะ แต่ระวังทุเรียน!",
 hud(){const S=this.st;RMK.hud(this,`<span class="sp fxtm"><b id="vbT" style="width:100%"></b></span><small>โกโก้ <b id="vbK">${S.k?S.k.n:0}</b></small><b class="fxsc" id="vbS">${Math.round(S.sc||0)}</b>`);},
 keys(){RMK.ctl(this,`<button class="btn" data-kd="0" aria-label="ซ้าย">◀</button><button class="btn" data-kd="1" aria-label="ขวา">▶</button>`);},
 keyOf:k=>k==="ArrowLeft"||k==="a"?"0":k==="ArrowRight"||k==="d"?"1":null,
 start(){const S=this.st,W=S.W||360;Object.assign(S,{x:W*.5,vx:0,tx:null,st:[],it:[],nx:.5,ln:0,lv:0,k:{x:W*.8,n:0,j:0,t:0},hurt:0,pile:0,pl:[],bank:0,f:0,fs:[],hold:null,drag:0});},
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
  const ac=(S.vx-ov)/Math.max(.001,dt)/W;S.lv+=(-S.ln*46-S.lv*5.2-ac*.42)*dt;S.ln+=S.lv*dt;const lim=.62-Math.min(.3,S.st.length*.022);if(S.st.length>3&&Math.abs(S.ln)>lim&&S.fv>0){S.ln=lim*Math.sign(S.ln);S.lv*=-.4;}else if(S.st.length>3&&Math.abs(S.ln)>lim){const n=Math.ceil(S.st.length*.4);this.drop(n);S.ln*=.4;S.lv=0;this.feed("m",.5);RMK.pop(this,S.x,this.topY(),"ร่วง!","m");RMK.sfx("vlcrash");}
  /* what comes down */
  S.nx-=dt;if(S.nx<=0&&left>1.2){const rain=left<9,p=S.t/this.T;S.nx=(rain?.2:.62-p*.24+Math.random()*.12)*(S.fv>0?.55:1);const r=Math.random(),k=!(S.fv>0)&&r<(rain?.1:.15+p*.05)?"d":this.is("big")&&r<.29?"B":r<.24?"g":r<.4?"h":"b",X=W*(.1+Math.random()*.82);S.it.push({k,x:X,y:-30,v:H*(.42+p*.2+Math.random()*.12)*(k==="d"?1.15:1),r:0,w:(Math.random()-.5)*3,sx:X+(Math.random()-.5)*W*.2});}
  const ty=this.topY();S.wd=this.is("wind")?Math.sin(S.t*.9)*W*.26:0;for(const o of S.it){if(S.wd)o.x=Math.max(W*.05,Math.min(W*.95,o.x+S.wd*dt));o.y+=o.v*dt*(o.k==="B"?.8:1);o.r+=o.w*dt;const px=S.x+S.ln*Math.max(0,S.st.length)*S.bs*.3;
   if(!o.g&&o.y>ty-S.bs*.5&&o.y<S.gy-S.gh*.25&&Math.abs(o.x-px)<S.bs*(o.k==="B"?1.3:.95)){o.g=1;if(o.k==="d"){this.feed("m");S.hurt=.8;S.sh=1;const n=Math.ceil(S.st.length/2);this.drop(n);RMK.pop(this,S.x,ty,n?"ทุเรียน!! กองพัง":"โอ๊ย ทุเรียน!","m");RMK.sfx("vlspike");if(n)RMK.sfx("vlcrash");RMK.burst(S,o.x,o.y,14,["#a8b83a","#d8dc6a","#6a7a1e"],240,500,.6,6);}
     else{this.feed("p",o.k==="B"?2:1);if(o.k==="B"){S.st.push("b","g","b");RMK.pop(this,S.x,ty-10,"ใบยักษ์! +3 ชั้น","p big");RMK.punch(this,1);}else S.st.push(o.k);S.lv+=(o.x-px)/S.bs*.5;RMK.sfx("vlcatch");if(o.k!=="B"&&S.st.length%5===0){RMK.pop(this,S.x,ty-10,`สูง ${S.st.length} ชั้น!`,"p big");RMK.sfx("whrise"+Math.min(8,S.st.length/2|0));}else RMK.punch(this,.25);}}
   /* Koko takes what falls on her side */
   if(!o.g&&o.k!=="d"&&o.y>S.gy-S.gh*1.15&&Math.abs(o.x-S.k.x)<S.bs*.8&&S.k.t<=0){o.g=1;S.k.n++;S.k.j=.35;S.k.t=.75;const e=document.getElementById("vbK");if(e)e.textContent=S.k.n;}
   if(!o.g&&o.y>S.gy){o.g=1;if(o.k!=="d")S.fs.push({k:o.k,x:o.x,y:S.gy-8,vx:(Math.random()-.5)*120,vy:-180,r:o.r,w:4,t:0});else RMK.burst(S,o.x,S.gy,6,["#a8b83a","#6a7a1e"],120,400,.4,5);}}
  S.it=S.it.filter(o=>!o.g);
  /* Koko's own feet: she goes for the nearest one on the right half */
  S.k.t-=dt;let g=null;for(const o of S.it)if(o.k!=="d"&&o.x>W*.52&&o.y>H*.1&&(!g||o.y>g.y))g=o;const kx=g?g.x:W*.82;S.k.v=Math.max(-W*.55,Math.min(W*.55,(kx-S.k.x)*5));S.k.x=Math.max(W*.5,Math.min(W*.94,S.k.x+S.k.v*dt));
  /* the red corner */
  if(S.st.length&&S.x<W*.15){const n=S.st.length,p=n+Math.floor(n*(n-1)/6);this.add(p,"p");S.pile+=n;S.bank=.6;for(let i=0;i<n;i++)S.pl.push({k:S.st[i],t:-i*.04});S.pl=S.pl.slice(-26);S.st=[];S.ln=0;S.lv=0;RMK.pop(this,W*.3,H*.4,`+${p}${n>6?" กองโต!":""}`,"p big");RMK.sfx("vlbox");RMK.sfx("coin");RMK.burst(S,W*.12,S.gy-40,12+n*2,["#ff5a9a","#ffd34d","#fff"],260,400,.7,7);RMK.punch(this,Math.min(1.4,.4+n*.1));}
  for(const p of S.pl)p.t+=dt;if(left<=0){if(S.st.length){this.add(S.st.length,"g");}this.over();}},
 drop(n){const S=this.st;for(let i=0;i<n&&S.st.length;i++){const k=S.st.pop(),y=this.topY();S.fs.push({k,x:S.x+S.ln*S.st.length*S.bs*.3,y,vx:(Math.random()-.5)*340+S.ln*260,vy:-240-Math.random()*160,r:0,w:(Math.random()-.5)*12,t:0});}},
 last(){const S=this.st;RMK.sfx("rgcrowd");},
 res(){const S=this.st;return `<span>${S.sc>S.k.n?"ชนะโกโก้":"โกโก้ยังนำ"} ${S.pile} : ${S.k.n}</span>`;},
 item(x,k,X,Y,w,r){if(k==="d")RMK.put(x,vlDur(),X,Y,w/26,{r});else{const c=k==="b"||k==="B"?3:k==="h"?0:2;fvI(x,VLI,c,3,X,Y,w*(k==="B"?2.2:k==="g"?1.25:1.18),{r});}},
 paint(x,W,H,now){const S=this.st,wide=W>H*1.2;if(!RMK.cover(x,"bg_val_stage.webp",0,0,W,H,.5,.6,wide?1.25:1.5))RMK.grad(x,0,0,W,H,"#1a1440","#4a1a3a");if(!S.gh)return;const gy=S.gy,gh=S.gh,bs=S.bs;
  /* the red corner, and the pile that grows in it */
  fvR(x,0,gy-gh*.95,W*.055+4,gh*.95,"#0d0818");fvR(x,0,gy-gh*.95+4,W*.055,gh*.95-4,"#c8323a");fvR(x,0,gy-gh*.95+4,W*.02,gh*.95-4,"#ff6a6a");if(S.bank>0||(S.st||[]).length>4&&Math.floor(now/200)%2){fvT(x,"◀ เก็บ",W*.17,gy-gh*1.08,18,"#ffd34d");}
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
const vlG=(id,t,f)=>({n:id,f:f||"happy",l:"val",t}),vlN=(t,o)=>({n:"nar",t,...(o||{})}),vlK=(t,s)=>({n:"npc",who:"โกโก้",img:"koko"+(s?"_laugh":""),t}),vlTr=(id,t,f)=>({n:id,f:f||"happy",l:"train",t});
const vlEnd=c=>(G,L)=>{fvCardGive(G,"fev_val_"+c);if(L&&!(L.ev||{})[c]){L.ev=L.ev||{};L.ev[c]=1;if(G.F[c]&&G.F[c].camp==="player")add(G,c,"bond",2);}};
/* an evening of the player's choice */
UPG_MODAL.fevdate=m=>{const L=fevOf(G,"val");return `<h2>คืนนี้ใช้เวลากับใคร</h2><div class="fvp">${THAI_IDS.filter(id=>G.F[id]).map(id=>{const d=(L.ev||{})[id];return `<button data-act="fevdate" data-v="${id}" ${!d&&!L.dt?"disabled":""}><img src="${ASSET}${id}_val${d?"":"_fl"}.webp" alt=""><b>${NM(id)}</b><small>${d?"ดูอีกครั้ง":CARDS["fev_val_"+id].t}</small></button>`;}).join("")}</div>`;};
Object.assign(ACT,{fevdates:()=>{UI.modal={type:"fevdate"};render();},fevdate:d=>{const L=fevOf(G,"val"),n=!(L.ev||{})[d.v];if(n){if(!L.dt)return;L.dt--;}evTrack("fest_evening",{id:d.v,again:n?0:1});FXG.story("val","v_"+d.v,()=>{if(n){UI.modal={type:"fevgot",k:"val",got:[{t:`การ์ด SR “${CARDS["fev_val_"+d.v].t}”`,img:CARD_ART["fev_val_"+d.v].f+".webp"}]};render();}else fevHub("val");});}});
FXG.reg("val",{song:"rm_choco",fit:"val",fitn:id=>({kati:"สเวตเตอร์หัวใจ",mali:"ชุดคาเฟ่ชมพู",rin:"คาร์ดิแกนเขียวอ่อน",ploy:"เดรสไหมพรมม่วง",fah:"ฮู้ดเสือน้อย"})[id]||"วาเลนไทน์",
 band:G=>[...THAI_IDS.filter(id=>G.F[id]).map(id=>({f:`${id}_val_sheet.webp`})),{f:"koko_sheet.webp"}],
 track:[{at:3,t:"ชุดวาเลนไทน์ 1 ชุด เลือกเอง",pick:1,give:()=>({t:""})},{at:8,t:"คืนวาเลนไทน์กับใครสักคน",give:(G,L)=>{L.dt=(L.dt||0)+1;return {t:"เลือกคนไปด้วยได้ 1 คืน",img:"ssr_val_mali.webp"};}},{at:13,t:"ชุดอีก 1 ชุด กับ ✦40",pick:1,also:1,give:G=>fvDust(G,40)},{at:18,t:"อีก 1 คืน กับ ฿3,000",give:(G,L)=>{L.dt=(L.dt||0)+1;fvCash(G,3000);return {t:"อีก 1 คืน กับ ฿3,000",img:"ssr_val_fah.webp"};}},
  {at:24,t:"ชุดครบ และคืนที่เหลือทุกคน",give:(G,L)=>{fvDress(G,L,THAI_IDS);L.pick=0;L.dt=5;return {t:"ชุดครบทุกคน และทุกคืนที่เหลือ",img:"kati_val.webp"};}}],
 acts:[{id:"choco",n:"ครัวช็อกโกแลต",s:"เทให้ตรง โรยให้ทัน",img:"bg_val_kitchen.webp",pos:"40% 60%",open:cb=>VLC.open(cb)},{id:"box",n:"รับกล่องให้ไหว",s:"แข่งกับโกโก้",img:"bg_val_stage.webp",pos:"50% 70%",open:cb=>VLB.open(cb)}],
 extra:(G,L)=>L.dt||Object.keys(L.ev||{}).length?`<button class="btn ${L.dt&&THAI_IDS.some(id=>G.F[id]&&!(L.ev||{})[id])?"gold":""} fvpk" data-act="fevdates">คืนวาเลนไทน์${L.dt&&THAI_IDS.some(id=>G.F[id]&&!(L.ev||{})[id])?" · เลือกได้":""} ▸</button>`:"",
 scenes:{
  a:{n:"แชมป์ของขวัญ",bg:"valstage",look:"train",steps:G=>[
   vlN("สิบสองกุมภา ตลาดนัดหน้าวัดตั้งเวทีใหม่ ร่มกระดาษสีชมพูแขวนเต็มฟ้า ป้ายเขียนว่า \"คะแนนนับเป็นกล่อง\""),
   vlTr("rin","กติกาคือคนดูโยนของขวัญขึ้นเวที ใครรับได้มากสุดชนะค่ะ ไม่มีกรรมการ ไม่มียก ไม่มีหลักการอะไรเลยค่ะ"),
   vlK("สวัสดีจ้า โกโก้เองค่ะ กลางวันทำช็อกโกแลต กลางคืนชกโชว์ แชมป์ของขวัญสามปีซ้อน ปีที่แล้วได้สองร้อยสิบกล่อง ต้องเช่ารถขนกลับ"),
   vlTr("kati","สองร้อยสิบ! แล้วแกะหมดไหมคะ"),
   vlK("…แกะคนเดียวน่ะ ก็นานหน่อย"),
   vlTr("fah","งั้นปีนี้เรียกฟ้าไปช่วยแกะ ถ้าเจอของกินฟ้าก็ช่วยกินด้วย"),
   vlTr("ploy","เธอมาแข่งนะฟ้า ไม่ได้มากิน","pout"),
   {n:"coach",t:"ใครจะโยนของขวัญ ระวังหน้าครูด้วย ปีก่อนโดนทุเรียน"},
   vlTr("mali","ทุเรียนก็นับเป็นของขวัญเหรอคะ~"),
   {n:"coach",t:"คนโยนบอกว่าโยนด้วยรัก"},
   vlN("ป้าแต๋วเข็นหม้อช็อกโกแลตใบเท่าถังแก๊สมาจอดหน้าครัว"),
   {n:"npc",who:"ป้าแต๋ว",t:"ของซื้อใครก็ให้ได้ ของทำเองน่ะ คนรับเขารู้นะลูก มา ๆ ล้างมือก่อน"},
   {choice:[{t:"\"งั้นเราทำเองทุกกล่อง\"",then:[vlTr("rin","คำนวณแล้ว ต้องใช้ช็อกโกแลตสิบสี่กิโลค่ะ"),vlTr("ploy","แล้วใครล้างหม้อ"),vlN("ทุกคนมองครูแดง")]},{t:"\"โกโก้มาทำด้วยกันไหม\"",then:[vlK("ฉัน… เป็นคู่แข่งนะ"),{n:"npc",who:"ป้าแต๋ว",t:"คู่แข่งก็ล้างมือเหมือนกัน เชฟก็ด้วย"},vlK("…ค่ะป้า",1)]}]}]},
  b:{n:"สองร้อยสิบกล่อง",at:13,bg:"valkitchen",look:"train",steps:G=>[
   vlN("สี่ทุ่ม ครัวค่ายยังเปิดไฟ โกโก้นั่งแกะกล่องของตัวเองอยู่มุมห้อง อ่านการ์ดทีละใบ"),
   vlTr("mali","เยอะจังเลยค่ะ~ เขียนว่าอะไรบ้างคะ"),
   vlK("\"ถึงแชมป์\" \"แด่แชมป์คนสวย\" \"รักแชมป์\"… นี่ก็แชมป์"),
   vlTr("kati","ดีจังเลย!"),
   vlK("สองร้อยสิบกล่องเมื่อปีที่แล้ว ไม่มีใบไหนเขียนว่าโกโก้เลยนะ ฉันเช็กแล้ว สองรอบ"),
   vlN("ในครัวเงียบ จนได้ยินเสียงช็อกโกแลตเดือดปุด"),
   vlTr("ploy","…ตอนฉันชกอยู่ค่ายเก่า คนก็ตะโกนเรียกชื่อฉายา ไม่มีใครรู้ว่าฉันชอบกินอะไร"),
   vlTr("fah","แล้วพี่ชอบกินอะไร"),
   vlTr("ploy","ข้าวไข่เจียว","flustered"),
   vlTr("rin","จดไว้แล้วค่ะ"),
   vlTr("kati","แล้วโกโก้ล่ะ ชอบอะไร ไม่ใช่แชมป์นะ โกโก้อะ"),
   vlK("…ช็อกโกแลต ตลกเนอะ เทียนหอมก็ได้ ผ้าพันคอก็ได้ แต่ไม่มีใครเคยทำช็อกโกแลตให้เชฟช็อกโกแลตเลย เขากลัวฉันให้คะแนน"),
   vlN("ป้าแต๋วหยิบพิมพ์รูปช้างขึ้นมาล้าง โดยไม่พูดอะไรสักคำ"),
   vlTr("mali","ถ้าอย่างนั้น ต้องทำใหม่หนึ่งกล่องค่ะ~ เขียนชื่อให้ถูกด้วย")]},
  c:{n:"กล่องที่มีชื่อ",at:24,bg:"valstage",look:"val",steps:G=>[
   vlN("คืนสุดท้าย กล่องกองสูงกว่าเสามุม กรรมการนับจนต้องยืมนิ้วคนดู"),
   vlG("rin","ผลรวมของค่ายเราแซงไปแล้วค่ะ ตั้งแต่เมื่อวาน"),
   vlK("ยินดีด้วยนะ… ปีหน้าฉันไม่ต้องเช่ารถแล้ว",1),
   vlN("เธอยิ้มเก่งมาก เก่งพอ ๆ กับใครบางคนในค่ายเรา มะลิเลยเป็นคนแรกที่เดินออกไป"),
   vlG("mali","ยังไม่หมดค่ะ เหลืออีกหนึ่งกล่อง"),
   vlN("กล่องใบเล็ก ผูกโบเบี้ยว ข้างในเป็นช็อกโกแลตรูปช้างงวงหัก การ์ดเขียนด้วยลายมือห้าแบบว่า \"ถึงโกโก้ ห้ามให้คะแนน\""),
   vlK("…"),
   vlK("โบเบี้ยว ผิวไม่เรียบ งวงหัก …เต็มสิบ"),
   vlG("kati","เขียนไว้แล้วไงว่าห้ามให้คะแนน! …ร้องไห้ทำไมอะ มันขมเหรอ","surprised"),
   vlG("fah","ช้างตัวนั้นฟ้าทำเอง งวงหักเพราะฟ้าชิม"),
   vlG("ploy","ปีหน้ามาซ้อมที่ค่ายก็ได้ …ขาดคนล้างหม้ออยู่พอดี","pout"),
   vlK("ฉันล้างไม่เก่งนะ แต่โยนกล่องแม่น",1),
   {n:"coach",t:"อย่าโยน—"},
   vlN("ใต้กองยังเหลืออีกหนึ่งกล่อง ไม่มีชื่อ ทุกคนมองหน้ากัน แล้วทุกคนก็ทำเป็นไม่ได้มอง"),
   vlG("rin","ห้าคน กล่องเดียว ความน่าจะเป็นยี่สิบเปอร์เซ็นต์ค่ะ …ฉันแค่พูดเฉย ๆ","flustered"),
   vlG("kati","เปิดเลย ๆ!"),
   vlN("ข้างในเหลืออยู่ครึ่งเดียว มีรอยช้อนส้มตำ"),
   {n:"npc",who:"ป้าแต๋ว",t:"อ้าว นั่นของใครล่ะ ป้านึกว่าของเหลือ อร่อยดีนะ"},
   {n:"coach",t:"…ก็ซื้อให้ป้านั่นแหละ ค่าส้มตำยี่สิบสามจานที่ติดไว้"},
   {n:"npc",who:"ป้าแต๋ว",t:"ยี่สิบหก"},
   vlN("โกโก้หัวเราะจนต้องนั่งลงกับพื้นเวที ปีนี้เธอกลับบ้านพร้อมกล่องเดียว ถือเองได้ ไม่ต้องเช่ารถ")]},
  v_kati:{n:"กับกะทิ",bg:"backstage",look:"val",end:vlEnd("kati"),steps:G=>[
   vlN("หลังเวที คนดูกลับหมดแล้ว กล่องยังไม่มีใครขน มือของคุณมีรอยกระดาษบาดจากเชือกผูกโบ"),
   vlG("kati","นั่งค่ะ! เดี๋ยวหนูพันให้ พันมือน่ะงานถนัด"),
   vlN("เธอพันผ้ารอบมือช้ากว่าที่พันให้ตัวเองสามเท่า",{cg:"ssr_val_kati"}),
   vlG("kati","ปกติหนูเป็นคนถูกพันให้ตลอดเลย ไม่เคยรู้ว่าฝั่งนี้มัน… เกร็งขนาดนี้"),
   {choice:[{t:"\"แน่นไปไหม\" ถามเธอกลับ",then:[vlG("kati","อันนี้หนูต้องเป็นคนถามสิคะ! …แน่นไปไหมคะ","flustered")]},{t:"นั่งนิ่ง ๆ ให้เธอทำจนเสร็จ",then:[vlN("เธอพันเลยข้อมือขึ้นมาถึงศอก แล้วเพิ่งรู้ตัว"),vlG("kati","…ผ้ามันเหลือค่ะ","flustered")]}]},
   vlG("kati","วันนี้ได้กล่องตั้งเยอะ แต่หนูจำไม่ได้เลยว่ากล่องไหนของใคร"),
   vlG("kati","แต่มือข้างนี้หนูจำได้แน่ เพราะหนูผูกเงื่อนชื่อหนูไว้"),
   vlN("ตรงข้อมือเป็นเงื่อนรูปตัว ก ไก่ เบี้ยวนิดหน่อย กว่าจะยอมแกะออกก็อีกหลายวัน")]},
  v_mali:{n:"กับมะลิ",bg:"food",look:"val",end:vlEnd("mali"),steps:G=>[
   vlN("ร้านเกี๊ยวท้ายตลาดเหลือที่สองที่สุดท้าย มะลิแจกของขวัญให้ทุกโต๊ะจนกระเป๋าว่าง"),
   vlG("mali","ร้านนี้ผู้จัดการพามาตอนมะลิเข้าค่ายใหม่ ๆ จำได้ไหมคะ~ วันนี้มะลิเลี้ยง คำแรกให้คนอื่นก่อน เป็นกฎของมะลิค่ะ"),
   vlN("ช้อนยื่นมาถึงตรงหน้า ควันลอยขึ้นระหว่างกลางพอดี",{cg:"ssr_val_mali"}),
   {choice:[{t:"รับคำแรก แล้วตักคำที่สองคืนให้เธอ",then:[vlN("มะลิมองช้อนที่ยื่นกลับมา เหมือนไม่เคยเห็นช้อนมาก่อน"),vlG("mali","…อันนี้ไม่มีในกฎเลยค่ะ","flustered")]},{t:"\"แล้วใครป้อนมะลิ\"",then:[vlN("เธออ้าปากจะตอบ แล้วไม่มีคำตอบออกมา"),vlG("mali","…ไม่เคยมีใครถามเลยค่ะ","flustered")]}]},
   vlG("mali","มะลิชอบให้ค่ะ ให้แล้วรู้ว่าต้องทำหน้ายังไง ตอนรับนี่สิ มะลิทำหน้าไม่ถูก"),
   vlN("หน้าที่ทำไม่ถูกนั้น เป็นหน้าที่น่ามองที่สุดของคืนนี้"),
   vlG("mali","เกี๊ยวหมดแล้ว… สั่งอีกชามไหมคะ ยังไม่อยากกลับค่ะ~")]},
  v_rin:{n:"กับริน",bg:"mountain",look:"val",end:vlEnd("rin"),steps:G=>[
   vlN("บันไดไม้ริมเนิน ฟ้าสีส้มกำลังเปลี่ยนเป็นม่วง รินเปิดสมุดหน้าใหม่ แล้วไม่เขียนอะไรเลย"),
   vlG("rin","เล่มนี้ฉันจดทุกครั้งที่คุณชมค่ะ มีสามสิบเจ็ดครั้ง ไม่นับครั้งที่ชมทั้งทีม"),
   vlG("rin","แต่หน้าของวันนี้ ฉันเว้นไว้ค่ะ",),
   vlN("เธอหันสมุดมาให้ดู เป็นหน้าว่างจริง ๆ ไม่มีแม้แต่วันที่",{cg:"ssr_val_rin"}),
   {choice:[{t:"\"เว้นไว้ทำไม\"",then:[vlG("rin","ถ้าจด ฉันจะก้มหน้าค่ะ… วันนี้ไม่อยากก้ม","flustered")]},{t:"ขอปากกา แล้ววาดพระอาทิตย์ลงไป",then:[vlN("พระอาทิตย์ดวงนั้นเบี้ยวมาก รินดูอยู่นานมาก"),vlG("rin","…คลาดเคลื่อนจากของจริงสิบสององศาค่ะ ห้ามแก้นะคะ","flustered")]}]},
   vlG("rin","ฉันคิดมาตลอดว่าจดแล้วจะไม่ลืม แต่วันที่จำได้ชัดที่สุด เป็นวันที่ลืมสมุดค่ะ"),
   vlN("แสงสุดท้ายหายไปหลังดอย รินเพิ่งรู้ตัวว่าไม่ได้จับเวลา")]},
  v_ploy:{n:"กับพลอย",bg:"hall",look:"val",end:vlEnd("ploy"),steps:G=>[
   vlN("สนามว่างแล้ว พลอยยืนหันข้าง ยื่นกล่องมาข้างหน้าโดยไม่มองว่ายื่นไปทางไหน"),
   vlG("ploy","รับไปสิ ของค่ายแจก ไม่ใช่ของพี่","pout"),
   vlN("กล่องใบนั้นผูกโบไว้แน่นกว่าทุกใบในค่าย",{cg:"ssr_val_ploy"}),
   {choice:[{t:"\"ทำเองเหรอ\"",then:[vlG("ploy","เปล่า …ป้าแต๋วทำ พี่แค่เท โรย ใส่กล่อง ผูกโบ แล้วก็ทำใหม่สี่รอบ","flustered")]},{t:"รับมา แล้วยืนรอเงียบ ๆ",then:[vlN("สิบวินาทีผ่านไป มือที่ยื่นอยู่ยังไม่หดกลับ"),vlG("ploy","…เปิดสิ จะให้ยืนทั้งคืนเลยหรือไง","flustered")]}]},
   vlN("ใต้ฝากล่องมีชื่อคุณเขียนอยู่ ตัวเล็กมาก จนต้องยกขึ้นมาใกล้ตา"),
   vlG("ploy","พี่ไม่เก่งเรื่องพูดดี ๆ ถ้าชกแทนพูดได้ พี่คงพูดเก่งที่สุดในค่ายแล้ว"),
   vlG("ploy","…เพราะงั้นอย่าให้พี่ต้องพูดซ้ำ กินซะ"),
   vlN("เธอเดินนำไปสามก้าว แล้วหยุดรอ โดยทำเป็นผูกเชือกรองเท้า รองเท้าคู่นั้นไม่มีเชือก")]},
  v_fah:{n:"กับฟ้า",bg:"gym_night",look:"val",end:vlEnd("fah"),steps:G=>[
   vlN("บนเวทีซ้อมมีกล่องเปิดอยู่สิบสองใบ ว่างทุกใบ ตรงกลางมีเสือตัวหนึ่ง ช็อกโกแลตเลอะแก้ม"),
   vlG("fah","แข่งกินกัน ใครแพ้ต้องพูดความจริงหนึ่งข้อ"),
   vlN("เธอนำอยู่สิบเอ็ดต่อหนึ่ง แล้วอยู่ดี ๆ ก็หยุดตรงลูกสุดท้าย"),
   vlN("เธอยื่นมันมาให้ ทั้งที่ตายังมองตามอยู่",{cg:"ssr_val_fah"}),
   {choice:[{t:"หักครึ่งแล้วคืนให้เธอ",then:[vlN("ครึ่งที่คืนให้ใหญ่กว่านิดหน่อย ฟ้าเห็น"),vlG("fah","…แบ่งไม่เท่ากันนะ แบบนี้ฟ้าติดหนี้เลย","flustered")]},{t:"\"เหลือไว้ทำไม\"",then:[vlG("fah","ก็อันนี้อร่อยสุด ถ้ากินเอง มันก็หมดไปเฉย ๆ","flustered")]}]},
   vlG("fah","งั้นฟ้าแพ้ …ความจริงคือ ฟ้าไม่ค่อยเก็บอะไรไว้หรอก ย้ายที่บ่อย ของเยอะมันหนัก"),
   vlG("fah","แต่กระดาษห่ออันนี้ แบน ๆ ใส่กระเป๋าได้"),
   vlN("เธอพับกระดาษห่อเป็นช้างตัวเล็ก แล้วเก็บใส่กระเป๋าฮู้ด ตรงที่ปกติไม่เคยใส่อะไรเลย")]}}});
