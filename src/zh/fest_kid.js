/* ================= Children's Day: "the day the whole camp was seven" =================
   Rin finds Grandpa Chai's film camera; the flash turns the five into seven-year-olds, and it only turns them back when all five smile at once — really smile.
   They are children here: nothing of love, courting or closeness anywhere in this event. The child pictures are used in these scenes and these two games and nowhere else; the dinosaur suits are the grown girls'.
   Games: the balloon pump (hold and let go) and the tiny Muay Thai show (listen, then answer the drum). */
fvSong("kid",{bpm:126,sw:.12,v:1.32,sc:"c",vo:"bell",ch:"C F C G C F G C Am F C G F G C C",
 ld:"e5 g5 . e5 g5 . c6 . | a5 . c6 a5 f5 - . . | e5 g5 . e5 g5 . e5 . | d5 . e5 d5 g4 - . . | e5 g5 . e5 g5 . c6 . | a5 c6 . a5 f5 . a5 . | g5 . f5 . e5 . d5 . | c5 - . g4 c5 - . . | a5 . a5 g5 e5 . a5 . | f5 . f5 a5 c6 - . . | g5 . g5 e5 c5 . e5 . | d5 . g5 . d5 - . . | a5 a5 . g5 f5 . e5 . | g5 g5 . f5 d5 . b4 . | c5 . e5 . g5 . e5 . | c6 - . g5 c6 - . .",
 f({e,b,t,h,H,D,c,m}){if(e===0||e===4)SV.piz(D,t,c[0]+(e?7:0),.34);if(e===2||e===6)c.slice(1).forEach(k=>SV.piz(D,t,k,.075));if(e%2)SV.shk(D,t,.04);if(e===0||e===4)SV.kick(D,t,.28);if(e===2||e===6)SV.clap(D,t,.1);
  if(H>0){SV.wood(D,t,.05,e%4===2);if(e===7&&b%2)SV.tum(D,t,.2);}if(H>1){SV.ting(D,t,.09,e%2);SV.wood(D,t+h/2,.03,1);}if(b%4===3&&e===6){SV.o(D,t,"sine",1200,.07,.01,.12,1900);SV.o(D,t+.13,"sine",1900,.06,.01,.12,1200);}
  if(m){SV.bell(D,t,m[0],.05);SV.mal(D,t,m[0],.2);if(b>7)SV.o(D,t,"sine",scHz(m[0]+12),.06,.02,Math.max(.1,m[1]*h*.8));}}});
Object.assign(FXN,{
 fvblow(D,t){SV.n(D,t,"bandpass",900+(FXG.bs||0)*1500,1.6,.13,.11,1300+(FXG.bs||0)*1700,.02);SV.o(D,t,"sine",180+(FXG.bs||0)*420,.05,.01,.1,210+(FXG.bs||0)*520);},
 fvpop(D,t){SV.n(D,t,"highpass",1200,.6,.5,.07);SV.o(D,t,"square",420,.16,.001,.05,90);SV.n(D,t+.05,"bandpass",2600,1,.1,.2,900);},
 fvfft(D,t){for(let i=0;i<9;i++)SV.o(D,t+i*.06,"sawtooth",520-i*34+(i%2)*90,.05,.005,.06,430-i*30);SV.n(D,t,"bandpass",1800,.9,.12,.55,600);},
 fvtie(D,t){SV.o(D,t,"sine",700,.12,.002,.07,1250);SV.o(D,t+.07,"sine",1100,.1,.002,.06,1700);},
 fvgiant(D,t){SV.tum(D,t,.5);SV.kick(D,t,.5);SV.n(D,t,"lowpass",500,.8,.3,.3,160);},
 fvshut(D,t){SV.n(D,t,"highpass",3000,.7,.3,.03);SV.wood(D,t+.03,.2,1);SV.n(D,t+.16,"highpass",2400,.7,.22,.05);SV.bell(D,t+.2,96,.05);}});
const KD_B=[["大象",0,0],["恐龙",1,0],["爱心",2,0],["星",3,0],["拳套",0,1],["斗鸡",1,1],["莲花",2,1]];
const KD_BI=k=>`<i class="kic" style="background:url(${ASSET}kid_balloons.webp) ${KD_B[k][1]/3*100}% ${KD_B[k][2]*100}%/400% 200%"></i>`;
/* who queues: the four children of the show (one sheet, a column each) and the five of the camp */
const KD_Q=[["ch",0],["ch",1],["ch",2],["ch",3],...THAI_IDS.map(id=>["g",id])];
const kdS=(x,k,st,now,X,Y,h,o)=>k[0]==="ch"?fvS(x,"ch_show_sheet.webp",st==="win"?5:0,k[1],X,Y,h,o):fvS(x,k[1]+"_kid_sheet.webp",st==="win"?5:st==="walk"?2:0,Math.floor(now/(st==="walk"?110:260)),X,Y,h*1.02,o);
const kdBal=(x,k,X,Y,w,o)=>{/* o.a: see-through */const im=img("kid_balloons.webp");if(!im.complete||!im.naturalWidth)return;const q=im.naturalWidth/4,c=k<0?3:KD_B[k][1],r=k<0?1:KD_B[k][2];o=o||{};x.save();x.translate(X,Y);if(o.r)x.rotate(o.r);x.scale(o.sx||1,o.sy||1);if(o.a!=null)x.globalAlpha=o.a;x.imageSmoothingEnabled=true;x.drawImage(im,c*q,r*q,q,q,-w/2,-w*(o.ay==null?1:o.ay),w,w);x.restore();};

/* ---------- 1) the balloon pump: hold the button of what the child asks for, let go when the balloon fills its white shadow.
   No clock (Man, 30 Dec: "let it go on, faster and faster"): three hearts; a balloon that bursts or a child who waits too long costs one ---------- */
const kdSil=k=>{const id="kdsil"+k,C=kdSil.C||(kdSil.C={});if(C[id])return C[id];const im=img("kid_balloons.webp");if(!im.complete||!im.naturalWidth)return null;const q=im.naturalWidth/4,c=k<0?3:KD_B[k][1],r=k<0?1:KD_B[k][2],v=document.createElement("canvas");v.width=v.height=256;const x=v.getContext("2d");x.drawImage(im,c*q,r*q,q,q,0,0,256,256);x.globalCompositeOperation="source-in";x.fillStyle="#fff";x.fillRect(0,0,256,256);return C[id]=v;};
const KDB=fxGame("fxkid1",{name:"我要气球",song:"rm_kid",go:"吹！",end:1,need:[30,75,140],win:"全乡的孩子都有气球了！",ok:"孩子们笑开了花",lose:"没气了，再来一次！",outT:2.2,fg:[.12,.05,.16],cut:i=>i+"_kid.webp",sheet:i=>i+"_kid_sheet.webp",rv:["阿黛姨",320],
 tw:[{id:"giant",n:"丹师傅也想要",s:"大恐龙来得更勤"},{id:"forget",n:"健忘的孩子",s:"看快点，孩子一会儿就忘了要什么"},{id:"run",n:"调皮气球",s:"经常脱手，快抓住！"}],
 say:{w:[["fah","大恐龙飘走了，丹师傅还挂在上面呢"],["mali","都发完了～ 只剩绳子，我拿来给恐龙编辫子了"]],o:[["rin","一个气球要两秒的气。琳记下来了"],["kati","卡蒂用嘴也能吹！……让我坐一下"]],l:[["ploy","爆了好几个，可不是珀洛伊弄的"],["kati","“砰”的一声比气球还好玩！"]]},img:["kid_balloons.webp","bg_kidday.webp","ch_show_sheet.webp","coach_dino_sheet.webp",...THAI_IDS.map(i=>i+"_kid_sheet.webp")]});
fvAdd(KDB,{
 tip:()=>"<b>按住</b>孩子要的图案<br>吹满白影就<b>放手</b>",
 hud(){const S=this.st;RMK.hud(this,`<span class="sp">${this.hearts()}</span><small><b id="kdN">${S.n||0}</b> 个</small><b class="fxsc" id="kdS">${Math.round(S.sc||0)}</b>`);},
 res(){return `<span>送出 ${this.st.n} 个</span>`;},
 keys(){RMK.ctl(this,this.st.ks.map((k,i)=>`<button class="btn" data-kd="${i}" aria-label="${KD_B[k][0]}">${KD_BI(k)}</button>`).join(""));RMK.q(this,".rmctl").classList.add("fx4");this.show();},
 /* the right button glows for the first three children, and again after a wrong one */
 show(){const S=this.st,el=RMK.q(this,".rmctl");if(!el||!S.cu)return;el.querySelectorAll("[data-kd]").forEach((b,i)=>b.classList.toggle("hot",S.cu.g||(S.n<3||S.help>0)&&S.ks[i]===S.cu.w));},
 start(){const a=[0,1,2,3,4,5,6].sort(()=>Math.random()-.5).slice(0,4);Object.assign(this.st,{ks:a,c:0,n:0,b:null,fly:[],up:[],run:null,last:-1,lw:-1,fell:0,hop:0,tk:0,help:0,sp:0,gn:0});this.next();},
 wait(){const S=this.st;return S.n<38?7-S.n*.13:Math.max(1.05,2.06-(S.n-38)*.012);},
 next(){const S=this.st;let w;do{w=S.ks[Math.floor(Math.random()*4)];}while(w===S.lw&&Math.random()<.75);let q;do{q=Math.floor(Math.random()*KD_Q.length);}while(q===S.last);S.last=q;S.lw=w;S.gn++;const g=S.gn%(this.is("giant")?5:9)===0;S.cu={q:KD_Q[q],w:g?-1:w,g,t:0,no:0,T:g?9:this.wait()+(S.n<2?3:0)};if(g){RMK.pop(this,S.W/2||180,(S.H||500)*.2,"大恐龙！按住哪个都行","p big");RMK.sfx("rgrush");}this.show();},
 add(n,q){const S=this.st;S.sc+=this.pts(n);this.feed(q);S.N[q]=(S.N[q]||0)+1;const e=document.getElementById("kdS");if(e)e.textContent=Math.round(S.sc);const m=document.getElementById("kdN");if(m)m.textContent=S.n;},
 key(k){const S=this.st;if(S.run&&S.ks[+k]===S.run.k&&S.cu&&S.cu.w!==S.run.k){this.grab();return;}if(S.b||!S.cu)return;S.b={k:S.cu.g?-1:S.ks[+k],s:.2,t:0};S.tk=0;RMK.sfx("tick");},
 touch(X,Y){const S=this.st,r=S.run;if(r&&Math.hypot(X-r.x,Y-(r.y-r.w*.5))<r.w*.9+24)this.grab();},
 grab(){const S=this.st,r=S.run;if(!r)return;S.run=null;S.hop=.5;this.add(3,"p");RMK.pop(this,r.x,r.y-r.w,"抓住了！","p big");RMK.sfx("whrise7");RMK.burst(S,r.x,r.y-r.w*.5,18,["#ffd34d","#fff3b8","#ff9ac0"],220,380,.6,6);S.up.push({k:r.k,x:r.x,y:r.y,w:r.w,q:r.q,t:0});},
 up(){const S=this.st,b=S.b;if(!b||!S.cu)return;S.b=null;const W=S.W,H=S.H,X=S.px,Y=S.py,wb=S.bw*b.s*(S.cu.g?1.5:1),d=b.s-.9;
  if(b.k!==S.cu.w){S.c=0;S.cu.no=.7;S.help=2;this.feed("m");this.show();S.fly.push({k:b.k,x:X,y:Y,w:wb,a:-1.6,t:0});RMK.sfx("fvfft");RMK.pop(this,S.kx,H*.42,"我要的是这个！","m");return;}
  /* far too small: it is not tied off yet, the same balloon can be filled again */
  if(b.s<.55){S.fly.push({k:b.k,x:X,y:Y,w:wb,a:-1.6,t:0});RMK.sfx("fvfft");RMK.pop(this,X,Y-S.bw*.6,"再按久一点","m");return;}
  const fw=S.fv>0?2:1,q=Math.abs(d)<.06*fw?"p":Math.abs(d)<.14*fw?"g":"m",G0=S.cu.g;if(fw>1)for(let i=0;i<3;i++)S.up.push({k:Math.floor(Math.random()*7),x:W*(.12+Math.random()*.76),y:H*(.95+i*.06),w:S.bw*(.3+Math.random()*.2),t:-i*.08,solo:1});if(q==="p")S.c++;else S.c=0;S.n++;S.help=Math.max(0,S.help-1);
  if(G0&&q!=="m"){S.up.push({k:-1,x:X,y:Y,w:wb,q:null,t:0,solo:1,big:1});this.add(q==="p"?10:6,"p");if((S.hg=(S.hg||0)+1)<6)this.heal();S.lift=1.4;RMK.sfx("fvgiant");RMK.sfx("whrise8");RMK.pop(this,X,H*.24,S.lf<3||q==="p"?"整个人都飞上去了！":"飞起来了！","p big");RMK.burst(S,X,Y-S.bw*.6,34,["#7dd84a","#ffd34d","#fff"],340,300,.9,8);}
  else{this.add(q==="p"?3+Math.min(3,Math.floor(S.c/3)):q==="g"?2:1,q);RMK.sfx("fvtie");if(q==="p")RMK.sfx("whrise"+Math.min(8,S.c));
   RMK.pop(this,X,Y-S.bw*.75,q==="p"?(S.c>2?`刚刚好 ×${S.c}`:"刚刚好！"):q==="g"?"不错":d<0?"有点小":"快撑破了",q);RMK.burst(S,X,Y-S.bw*.5,q==="p"?16:6,["#ffd34d","#ff9ac0","#9be0ff","#fff"],200,300,.6,6);
   /* now and then a perfect one slips out of the child's hand */
   if(!G0&&q==="p"&&!S.run&&S.n>(this.is("run")?0:4)&&Math.random()<(this.is("run")?.6:.16)){S.run={k:b.k,x:S.kx,y:H*.62,w:wb*.62,t:0,vx:(Math.random()<.5?-1:1)*W*.12+W*.08,q:S.cu.q};RMK.pop(this,S.kx,H*.34,"飘走了，快点一下抓住！","g");}
   else S.up.push({k:b.k,x:S.kx,y:H*.9,w:wb*.62,q:S.cu.q,t:0});}
  if(S.n%8===0){S.sp++;RMK.pop(this,W/2,H*.3,"又变快了！","p big");RMK.sfx("rgrush");}this.next();},
 step(dt,now){const S=this.st;this.frame(dt);const W=S.W,H=S.H;S.px=W*(W>H*1.2?.52:.55);S.py=H*.9-Math.min(54,H*.1);S.bw=Math.min(W*.5,H*.46);S.kx=W*(W>H*1.2?.3:.2);S.fell=Math.max(0,S.fell-dt);S.hop=Math.max(0,(S.hop||0)-dt);S.lift=Math.max(0,(S.lift||0)-dt);
  for(const f of S.fly||[]){f.t+=dt;f.a+=(Math.random()-.5)*26*dt+dt*3;f.x+=Math.cos(f.a)*420*dt;f.y+=Math.sin(f.a)*420*dt;f.w*=1-dt*1.15;f.x=Math.max(20,Math.min(W-20,f.x));f.y=Math.max(40,Math.min(H-10,f.y));if(Math.random()<.5)S.P.push({x:f.x,y:f.y,vx:0,vy:0,g:-20,l:.4,t:0,c:"#fff",s:5});}S.fly=(S.fly||[]).filter(f=>f.t<1.1);
  for(const u of S.up||[]){u.t+=dt;}S.up=(S.up||[]).filter(u=>u.t<1.5);
  if(S.phase!=="play")return;
  if(S.cu){const c=S.cu;if(!S.b)c.t+=dt;else c.t+=dt*.35;c.no=Math.max(0,c.no-dt);if(c.t>c.T&&!S.b){S.c=0;S.fell=.6;RMK.pop(this,S.kx,H*.42,c.g?"飞不起来……":"我等不下去了","m");RMK.sfx("lose");S.cu=null;if(this.hurt())return;this.next();}}
  if(S.b){S.b.t+=dt;S.b.s+=dt*(S.n<66?.6+S.n*.021:Math.min(3.6,2+(S.n-66)*.02))*(S.fv>0?1.2:1)*(S.cu&&S.cu.g?.62:1);S.tk-=dt;if(S.tk<=0){S.tk=.1;FXG.bs=S.b.s;RMK.sfx("fvblow");}
   if(S.b.s>=(S.fv>0?1.22:1.15)){S.b=null;S.hold=null;S.c=0;S.fell=1.1;RMK.pop(this,S.px,S.py-S.bw*.6,"啪!!","m big");RMK.sfx("fvpop");RMK.burst(S,S.px,S.py-S.bw*.5,34,["#ff5a6a","#ffd34d","#6ab8ff","#7dd89a"],420,500,.8,9);RMK.stop(this,70);if(this.hurt())return;}}
  if(S.run){const r=S.run;r.t+=dt;r.y-=H*.22*dt;r.x+=r.vx*dt+Math.sin(r.t*6)*40*dt;if(r.y<-10)S.run=null;}},
 last(){const S=this.st;S.b=null;S.all=Array.from({length:18},(_,i)=>({k:i%7,x:Math.random()*S.W,y:S.H*(1+Math.random()*.7),v:S.H*(.5+Math.random()*.4),w:S.bw*(.3+Math.random()*.25),p:Math.random()*6}));},
 paint(x,W,H,now){const S=this.st,wide=W>H*1.2;if(!RMK.cover(x,"bg_kidday.webp",0,0,W,H,.5,.72))RMK.grad(x,0,0,W,H,"#6ab0e0","#c89a68");const gy=H*.93,ch=Math.min(H*.3,W*.42,190);
  /* Kru Daeng, in rubber: now and then the giant one takes him along for a moment */
  const dx=W*(wide?.78:.86),dh=ch*1.2,li=S.lift>0?Math.sin((1.4-S.lift)/1.4*3.1416)*H*.5:0;fvSh(x,dx,gy,dh*(li?.3:.45));if(S.fell>0)fvS(x,"coach_dino_sheet.webp",4,S.fell>.9?1:S.fell>.3?2:3,dx,gy,dh,{f:1});else fvS(x,"coach_dino_sheet.webp",li?4:S.b?3:0,li?1+Math.floor(now/120)%2:Math.floor(now/(S.b?120:300)),dx,gy-li-Math.abs(Math.sin(now/230))*(S.c>2?14:4),dh,{f:1});
  /* the pump: a wooden box, a plunger that works while the key is down */
  if(S.px){const X=S.px,Y=S.py,g=S.cu&&S.cu.g,big=S.bw*(g?1.5:1),pd=S.b?Math.abs(Math.sin(now/70))*14:0;fvSh(x,X,gy,74);fvR(x,X-32,Y+18,64,gy-Y-18,"#0d0818");fvR(x,X-29,Y+21,58,gy-Y-24,"#c8483a");fvR(x,X-29,Y+21,58,7,"#ff8a6a");fvR(x,X-29,gy-12,58,6,"#7a2418");fvR(x,X-6,Y-4,12,24,"#0d0818");fvR(x,X-3,Y-2,6,22,"#d8d8e8");fvR(x,X+14,Y-6+pd,8,26-pd,"#0d0818");fvR(x,X+4,Y-14+pd,28,10,"#0d0818");fvR(x,X+6,Y-12+pd,24,6,"#ffd34d");
   if(S.phase==="play"&&S.cu&&!(S.cu.no>0)){/* its white shadow: the size it has to reach */const hid=this.is("forget")&&S.cu.t>1.15&&!S.b,v=!hid&&(!S.b||S.b.k===S.cu.w)&&kdSil(S.cu.w),w=big*.9,d=S.b?Math.abs(S.b.s-.9):1,near=d<(S.fv>0?.12:.06);if(v){x.save();x.globalAlpha=near?.95:S.b?.62:.4+.1*Math.sin(now/220);x.imageSmoothingEnabled=true;x.drawImage(v,X-w*1.05/2,Y+S.bw*.02-w*1.02,w*1.05,w*1.05);x.restore();}
    if(S.b&&S.b.k===S.cu.w){const j=S.b.s>1?Math.sin(now/18)*4:0;kdBal(x,S.b.k,X+j,Y+S.bw*.02,big*S.b.s,{sx:1+Math.sin(now/60)*.02,sy:1-Math.sin(now/60)*.02});if(near){const R=w*.62,cy=Y-w*.5;for(let i=0;i<14;i++){const a=i/14*6.283+now/300;fvR(x,X+Math.cos(a)*R-6,cy+Math.sin(a)*R-6,12,12,"#120c22");fvR(x,X+Math.cos(a)*R-4,cy+Math.sin(a)*R-4,8,8,"#ffd34d");}fvT(x,"放手！",X,Math.max(60,Y-w*1.12),30,"#ffd34d");}else if(S.n<3&&S.b.s<.84)fvT(x,"按住……",X,Math.max(60,Y-w*1.12),22,"#fff");else if(S.b.s>1)fvT(x,"要爆了！",X,Math.max(60,Y-w*1.12),24,"#ff8a8a");}
    else if(S.b)kdBal(x,S.b.k,X,Y+S.bw*.02,big*S.b.s,{});}}
  /* the happy ones are lifted off their feet a little and drift away */
  for(const u of S.up||[]){if(u.t<0)continue;const k=fvE.cl(u.t/1.5),X=u.x+Math.sin(u.t*5)*8-(u.big?0:W*.1*k),Y=(u.y||gy)-H*1.05*k*k-H*.05*k;if(!u.solo)kdS(x,u.q,"win",now,X,Y,ch*.92,{r:Math.sin(now/180)*.08});kdBal(x,u.k,X+(u.solo?0:ch*.14),Y-(u.big?0:ch*.5),u.w,{r:Math.sin(now/240)*.1});}
  /* the child whose turn it is, and how long she will wait: the frame of the bubble runs out */
  const c=S.cu;if(c&&!c.g){const u=fvE.out(fvE.cl(c.t/.28)),X=S.kx-(1-u)*W*.3,lo=c.t/c.T>.66,sh=c.no>0||lo&&S.phase==="play"?Math.sin(now/28)*(c.no>0?6:2):0,hp=S.b&&S.b.k===c.w?Math.abs(Math.sin(now/90))*10:0;fvSh(x,X,gy,ch*.42);kdS(x,c.q,u<1?"walk":"idle",now,X+sh,gy-hp,ch,{});
   if(u>.6){const bw=Math.min(88,W*.235),by=gy-ch*.98-bw*.5,p=S.b&&S.b.k===c.w?1.08:1+Math.sin(now/200)*.03,z=bw*p,lf=Math.max(0,1-c.t/c.T),col=lo?"#ff5a5a":"#ffb02a";fvR(x,X-z/2-8,by-z/2-8,z+16,z+16,"#120c22");/* the frame, burning down clockwise */const P=4*(z+8),L=P*lf;let r=L;const side=(a,b,w,h,len,hz,rev)=>{const n=Math.max(0,Math.min(r,len));r-=len;if(n>0)fvR(x,hz&&rev?a+w-n:a,!hz&&rev?b+h-n:b,hz?n:w,hz?h:n,col);};side(X-z/2-4,by-z/2-6,z+8,6,z+8,true);side(X+z/2,by-z/2-4,6,z+8,z+8,false);side(X-z/2-4,by+z/2,z+8,6,z+8,true,true);side(X-z/2-6,by-z/2-4,6,z+8,z+8,false,true);
    fvR(x,X-z/2,by-z/2,z,z,c.no>0?"#ffc2c2":"#fff");fvR(x,X-8,by+z/2+6,16,9,"#120c22");if(this.is("forget")&&c.t>1.15&&!(c.no>0))fvT(x,"?",X,by+z*.2,z*.62,"#ff7a2a");else kdBal(x,c.w,X,by+z*.46,z*.92);}}
  if(S.run){const r=S.run,bl=Math.floor(now/90)%2;kdBal(x,r.k,r.x,r.y,r.w,{r:Math.sin(now/150)*.16});const R=r.w*.62;for(let i=0;i<4;i++){const sx=i%2?1:-1,sy=i<2?1:-1,cx=r.x+sx*R,cy=r.y-r.w*.55+sy*R;fvR(x,cx-(sx>0?14:0),cy-2,14,5,bl?"#ffd34d":"#fff");fvR(x,cx-2,cy-(sy>0?14:0),5,14,bl?"#ffd34d":"#fff");}}
  for(const f of S.fly||[])kdBal(x,f.k,f.x,f.y,f.w,{r:f.a+1.57,ay:.6});
  if(S.all){for(const a of S.all){a.y-=a.v*(S.dt||.016);kdBal(x,a.k,a.x+Math.sin(now/300+a.p)*12,a.y,a.w,{r:Math.sin(now/260+a.p)*.12});}fvRain(S,x,W,H,S.dt||.016,40,["#ffd34d","#ff9ac0","#9be0ff","#7dd89a","#fff"]);}
  RMK.parts(S,x,S.dt||.016);}});

/* ---------- 2) the tiny Muay Thai show: Kru Daeng hits his pad and every hit sends a paper cut-out down the lane; it reaches the ring exactly one bar later.
   (Man, 30 Dec: "I never make the first beat, the gauge is fast, the squares are small": the beat is seen coming a whole bar ahead, slower, and the ring is wide) ---------- */
/* every round draws its own two bars for each move; the last bar always ends on the last step, for the tail kick */
const KD_PL=[[[0,4],[0,2,4],[0,4,6],[2,4,6]],[[0,3,6],[0,2,4,6],[0,2,3,6],[0,4,5,6]],[[0,2,4,6],[0,1,4,6],[0,3,4,6],[0,2,4,5]],[[0,2,4,6,7],[0,3,4,6,7],[0,2,3,4,7],[0,2,4,5,7]]],
 KD_PN=[[[0,3],[0,3,6]],[[0,3,5],[1,3,5,7]],[[0,1,3,6],[0,3,5,6]],[[0,1,3,5,7],[0,3,4,5,7]]];
const KD_PH=[["拜师舞",1,1,[[0,4],[0,2,4]]],["鳄鱼摆尾",2,4,[[0,2,4,6],[0,3,6]]],["哈奴曼献戒",3,3,[[0,2,4,6],[0,1,4,6]]],["断象鼻",4,4,[[0,2,4,6,7],[0,3,4,6,7]]]];
const KD_ES=[.36,.33,.305,.285];/* an eighth, move by move: it picks up speed */const KD_LD=scP("c5 . e5 . g5 . e5 . | a5 . g5 e5 d5 . . . | c5 . e5 . g5 . a5 . | g5 . e5 d5 c5 . . . | a5 . a5 g5 e5 . g5 . | a5 . c6 a5 g5 . . . | e5 . g5 . a5 . g5 e5 | d5 . e5 . c5 . . ."),KD_CH="C Am F G Am F C G".split(" ").map(c=>FM_CH[c]);
const KDS=fxGame("fxkid2",{name:"迷你泰拳秀",song:null,go:"看节奏！",ask:"让谁带队？",leads:THAI_IDS,face:k=>k+"_kid_sheet.webp",need:[18,40,62],win:"恐龙输给了七岁小孩！",ok:"观众起立鼓掌",lose:"整排都摔倒了，观众却很喜欢",outT:3.6,nofz:1,fd:9,fg:[.1,.06,.08],cut:i=>i+"_kid.webp",rv:["丹师傅",100],
 tw:[{id:"fast",n:"快手鼓",s:"全部加快"},{id:"dark",n:"舞台熄灯",s:"后半段看不见，用耳朵听"},{id:"new",n:"丹师傅的新招",s:"每一段的节奏都更古怪"}],
 say:{w:[["kati","丹师傅一路滚到青木瓜沙拉摊前面去了！"],["rin","恐龙又灭绝了一次"]],o:[["mali","前排的奶奶鼓掌鼓到假牙都掉了～"],["fah","珐睡着了一段，居然还在拍子上"]],l:[["ploy","有人迈错脚了。……好吧，是珀洛伊我"],["kati","一起摔倒，也算整齐呀！"]]},img:["bg_kidstage.webp","kid_balloons.webp","ch_show_sheet.webp","coach_dino_sheet.webp",...THAI_IDS.map(i=>i+"_kid_sheet.webp")]});
fvAdd(KDS,{
 tip:()=>"丹师傅打手靶，剪纸就会飘过来<br>飘到金圈时 <b>点！</b>",
 hud(){const S=this.st;RMK.hud(this,`<span class="sp"><b id="kdN">${S.phase==="play"?"看节奏":"儿童节表演"}</b></span><b class="fxsc" id="kdS">${Math.round(S.sc||0)}</b>`);},
 keys(){RMK.ctl(this,`<button class="btn primary" data-kd="0">嘿！</button>`);},
 start(){const S=this.st,pk=(p,n)=>{const a=Math.floor(Math.random()*p.length);let b=a;while(b===a)b=Math.floor(Math.random()*p.length);return [p[a],p[b]].sort((x,y)=>x.length-y.length);},fr=!S.tw&&!S.nr,f=this.is("fast")?.84:1;
  const ph=KD_PH.map((q,i)=>[q[0],q[1],q[2],fr?q[3]:this.is("new")?KD_PN[i]:pk(KD_PL[i])]);
  /* the timetable: a bar to count in, then listen / answer, listen / answer for each move */
  const B=[{t:0,e:KD_ES[0]*f,p:-1,s:0,a:0}];for(let p=0;p<4;p++)for(let q=0;q<4;q++){const l=B[B.length-1];B.push({t:l.t+l.e*8,e:KD_ES[p]*f,p,s:q>>1,a:q&1});}
  const Q=[];B.forEach((b,i)=>{if(b.p<0||b.a)return;const n=B[i+1];ph[b.p][3][b.s].forEach((s,j,L)=>Q.push({c:b.t+s*b.e,t:n.t+s*n.e,p:b.p,k:(b.p*2+j)%7,r:null,z:b.p===3&&b.s===1&&j===L.length-1}));});
  const l=B[B.length-1];Object.assign(S,{ph,B,Q,end:l.t+l.e*8+.35,e:-1,c:0,mv:0,oops:0,dx:0,dh:0,fly:[],bi:0});},
 touch(){this.key("0");},
 at(t){const B=this.st.B||[];let i=B.length-1;while(i>0&&t<B[i].t)i--;return B[i]?{i,...B[i],u:(t-B[i].t)/B[i].e}:{i:0,p:-1,s:0,a:0,e:.36,t:0,u:0};},
 key(){const S=this.st;S.dh=.12;fvPlay((D,t)=>{SV.tum(D,t,.5);SV.wood(D,t,.12,1);});let h=null,d=9;for(const n of S.Q){if(n.r)continue;const q=Math.abs(S.t-n.t);if(q<.24&&q<d){d=q;h=n;}}
  if(!h){S.mv=.16;return;}
  const q=d<.095?"p":"g";h.r=q;S.c++;S.sc+=this.pts(q==="p"?2:1);this.feed(q);S.N[q]++;S.mv=.26;S.dx=.2;S.mp=h.p;S.fly.push({k:h.k,t:0,x:S.rx,y:S.ly});RMK.sfx("whrise"+Math.min(8,S.c>>1));fvPlay((D,t)=>SV.chap(D,t,.22));RMK.pop(this,S.rx+20,S.ly-46,q==="p"?(S.c>4?`准 ×${S.c}`:"完美！"):"好",q);RMK.burst(S,S.rx,S.ly,q==="p"?14:6,["#ffd34d","#fff3b8","#7dd89a"],220,420,.5,6);if(h.z)S.fin=1;this.hud2();},
 hud2(){const e=document.getElementById("kdS");if(e)e.textContent=Math.round(this.st.sc);},
 step(dt,now){const S=this.st,W=S.W,H=S.H;this.frame(dt);S.ly=H*(W>H*1.2?.3:.33);S.rx=W*(W>H*1.2?.24:.2);S.dxx=W*(W>H*1.2?.72:.84);S.mv=Math.max(0,(S.mv||0)-dt);S.oops=Math.max(0,(S.oops||0)-dt);S.dx=Math.max(0,(S.dx||0)-dt);S.dh=Math.max(0,(S.dh||0)-dt);for(const f of S.fly||[])f.t+=dt;S.fly=(S.fly||[]).filter(f=>f.t<.4);if(S.phase!=="play")return;
  const A=this.at(S.t),e=A.i*8+Math.floor(A.u);if(e!==S.e){S.e=e;const s=e%8,P=A.p>=0?S.ph[A.p]:null,hit=P&&!A.a&&P[3][A.s].includes(s),b=Math.max(0,A.i-1),c=KD_CH[b%8],m=KD_LD[b%8][s],E=A.e;
    fvPlay((D,t)=>{if(A.p<0){if(s%2===0)SV.wood(D,t,.2,s===0);return;}if(s===0||s===4)SV.bas(D,t,c[0]+(s?7:0),.26,E*2);if(s%2)SV.shk(D,t,.05);if(s===2||s===6)c.slice(1).forEach(k=>SV.piz(D,t,k,.05));if(hit){SV.tum(D,t,.6);SV.kick(D,t,.4);SV.chap(D,t,.16);}
     /* the tune grows with the row of hits: bells after four, the pi after ten */
     if(m){SV.mal(D,t,m[0],A.a?.13:.07);if(S.c>4)SV.bell(D,t,m[0]+12,.035);if(S.c>10)SV.reed(D,t,m[0],.07,Math.max(.14,m[1]*E*.9));}});
    if(hit)S.dh=.2;
    if(s===0){const n=document.getElementById("kdN");if(n)n.textContent=A.p<0?"三、二、一":A.a?"点回去！":P[0];if(P&&!A.a&&A.s===0){RMK.pop(this,W/2,H*.5,P[0]+"!","p big");RMK.sfx("rgcrowd");}RMU.H=0;}}
  /* one that went by: somebody stumbles, and it is funny; nothing is taken away */
  for(const n of S.Q)if(!n.r&&S.t-n.t>.24){n.r="m";S.N.m++;S.c=0;S.oops=.5;this.feed("m");}
  if(S.t>S.end)this.over();},
 last(){RMK.sfx("fvfft");RMK.sfx("fvgiant");},
 paint(x,W,H,now){const S=this.st,wide=W>H*1.2;if(!RMK.cover(x,"bg_kidstage.webp",0,0,W,H,wide?.5:.56,.62))RMK.grad(x,0,0,W,H,"#8a5ab0","#3a2050");const gy=H*.9,kh=Math.min(H*.34,W*.44,230),pl=S.phase==="play",A=this.at(pl?S.t:0),P=(S.ph||KD_PH)[Math.max(0,S.mp||0)],o=S.phase==="out"||S.phase==="end"?S.phase==="end"?9:S.out:-1,bt=pl?Math.abs(Math.sin(A.u*1.5708)):0;
  const cx=wide?W*.4:W*.31,sp=wide?kh*.62:W*.15;
  if(!RMK.calm()&&pl)for(let i=0;i<4;i++){x.save();x.globalAlpha=.1+.06*(i===(S.e&3));x.fillStyle=["#ff7ab0","#ffd34d","#7ac0ff","#8fe08a"][i];const X=W*(.2+i*.2),sw=Math.sin(now/500+i)*W*.1;x.beginPath();x.moveTo(X-6,0);x.lineTo(X+6,0);x.lineTo(X+sw+W*.13,gy);x.lineTo(X+sw-W*.13,gy);x.fill();x.restore();}
  /* the big dinosaur */
  const dh=kh*(wide?1.5:1.32);let X=W*(wide?.72:.81)+(S.dx>0?Math.sin(S.dx*50)*6+8:0);
  if(o>=0){const u=fvE.cl(o/2.2);if(o<.25)fvS(x,"coach_dino_sheet.webp",4,0,X,gy,dh,{f:1});else if(o<2.2&&S.star){const q=(o-.25)/1.95,rx=X-Math.sin(q*3.14)*W*.62;fvSh(x,rx,gy,dh*.4);x.save();x.translate(rx,gy-dh*.3);x.rotate(-q*18.85);drawFrame(x,img("coach_dino_sheet.webp"),4,2,0,dh*.3,dh,false,1);x.restore();if(Math.random()<.6)S.P.push({x:rx,y:gy-6,vx:(Math.random()-.5)*60,vy:-40,g:60,l:.5,t:0,c:"#fff",s:7});}
   else{const c=S.star?Math.min(3,Math.floor((o-2.2)*5)):0;fvSh(x,X,gy,dh*.45);fvS(x,"coach_dino_sheet.webp",S.star?5:0,S.star?c:Math.floor(now/300),X,gy,dh,{f:1});}}
  else{fvSh(x,X,gy,dh*.45);fvS(x,"coach_dino_sheet.webp",S.dh>0&&pl&&!A.a?3:S.dx>0?1:0,S.dh>0&&!A.a?(S.dh>.1?2:1):Math.floor(now/260),X,gy-bt*5,dh,{f:1});}
  /* three children of the village behind, the leader in front */
  const act=S.mv>0,jump=act?Math.sin(S.mv/.26*3.14)*kh*.16:0,oh=o>=0&&S.star;
  for(let i=0;i<3;i++){const kx=cx+(i-1)*sp*1.25,bad=S.oops>0&&i===(S.N&&S.N.m||0)%3,r=bad?Math.sin(S.oops*24)*.5:0,row=oh?5:act?P[1]:0;fvSh(x,kx,gy-kh*.1,kh*.32);fvS(x,"ch_show_sheet.webp",row,i+(i>1?1:0),kx,gy-kh*.1-(bad?0:jump)-(oh?Math.abs(Math.sin(now/130+i))*18:bt*4),kh*.78,{r});}
  const ls=(S.lead||"kati")+"_kid_sheet.webp",lr=oh?5:act?P[2]:pl&&A.a?1:0;fvSh(x,cx,gy+4,kh*.4);fvS(x,ls,lr,act?(S.mv>.15?1:2):Math.floor(now/(oh?170:260)),cx,gy+4-jump*1.1-(oh?Math.abs(Math.sin(now/140))*16:0),kh*1.05,{});
  /* the lane: a wide band, a gold ring at the children's end, the notes gliding down to it */
  if(pl&&S.Q){const y=S.ly,rx=S.rx,dx=S.dxx,z=Math.min(58,W*.145),bh=z+22;fvR(x,0,y-bh/2-4,W,bh+8,"#0d0818");fvR(x,0,y-bh/2,W,bh,A.a?"#4a3a78":"#2f2350");fvR(x,0,y-bh/2,W,4,A.a?"#ffd34d":"#7a66b8");fvR(x,0,y+bh/2-4,W,4,A.a?"#ffd34d":"#7a66b8");
   const nr=S.Q.reduce((m,n)=>n.r?m:Math.min(m,Math.abs(n.t-S.t)),9),hot=nr<.095,R=z*.62+(hot?6:0)+bt*2;for(let i=0;i<16;i++){const a=i/16*6.283,s=hot?11:9;fvR(x,rx+Math.cos(a)*R-s/2-2,y+Math.sin(a)*R-s/2-2,s+4,s+4,"#0d0818");fvR(x,rx+Math.cos(a)*R-s/2,y+Math.sin(a)*R-s/2,s,s,hot?"#fff":"#ffd34d");}
   for(const n of S.Q){if(n.r&&n.r!=="m"||S.t<n.c||S.t>n.t+.5)continue;const u=(S.t-n.c)/(n.t-n.c),X2=dx+(rx-dx)*u,al=n.r==="m"?.35:this.is("dark")&&u>.55?Math.max(0,1-(u-.55)*7):1;if(al<=0)continue;const k=u<.06?.5+u*8:1;kdBal(x,n.k,X2,y+z*.5*k+(n.r==="m"?(S.t-n.t)*60:0),z*k,{a:al});}
   for(const f of S.fly){const u=f.t/.4;kdBal(x,f.k,f.x+(X-f.x)*u,f.y+(gy-dh*.6-f.y)*u-Math.sin(u*3.14)*40+z*.5,z*(1-u*.4),{r:u*9,ay:.5});}
   fvT(x,A.p<0?"剪纸会往这边飘来":A.a?"进圈就点！":"丹师傅正在打",W/2,y+bh/2+26,18,A.a?"#ffe9b0":"#e6dcff");
   if(A.p<0){const n=3-Math.min(2,Math.floor(A.u/2.67));fvT(x,String(n),W/2,H*.56,70,"#ffd34d");}
   if(this.is("dark")){x.save();x.fillStyle="rgba(8,4,18,.42)";x.fillRect(0,y+bh/2+36,W,H);x.restore();}}
  if(oh)fvRain(S,x,W,H,S.dt||.016,60,["#ffd34d","#ff9ac0","#9be0ff","#7dd89a","#fff"]);RMK.parts(S,x,S.dt||.016);}});

/* ---------- the story ---------- */
const kdK=(id,t,f)=>({n:id,f:f||"happy",l:"kid",t}),kdA=(id,t,f)=>({n:id,f:f||"happy",l:"train",t}),kdN=(t,o)=>({n:"nar",t,...(o||{})}),kdC=t=>({n:"coach",l:"dino",t}),kdT=t=>({n:"npc",who:"芭蕉娘娘",img:"tani_dino",t}),kdTw=t=>({n:"npc",who:"阿黛姨",t});
const kdIn=(id,t)=>({n:id,f:"happy",l:"kid",relook:1,t});/* she changes into the child here and stays one */
const kdTani=G=>{try{return !!GHX.gnHas(G);}catch(e){return false;}};/* only for a camp that already knows her */
const kdSh=()=>({fx:()=>{RMK.sfx("fvshut");try{const f=document.createElement("div");f.className="kdfl";document.body.appendChild(f);setTimeout(()=>f.remove(),700);}catch(e){}}});
(()=>{const s=document.createElement("style");s.textContent=".kdfl{position:fixed;inset:0;z-index:9999;background:#fff;pointer-events:none;animation:kdfl .7s steps(7) forwards}@keyframes kdfl{to{opacity:0}}@media (prefers-reduced-motion:reduce){.kdfl{background:rgba(255,255,255,.4)}}";document.head.appendChild(s);})();
FXG.reg("kid",{song:"rm_kid",fit:"dino",fitn:id=>({kati:"暹罗暴龙",mali:"布万龙",rin:"暹罗龙",ploy:"金纳里似鸟龙",fah:"鹦鹉嘴龙"})[id]||"恐龙",
 band:G=>{const L=fevOf(G,"kid"),k=L&&L.seen.c?"dino":"kid";return [...THAI_IDS.filter(id=>G.F[id]).map(id=>({f:`${id}_${k}_sheet.webp`,h:k==="kid"?.86:1})),{f:"coach_dino_sheet.webp",h:1.2}];},
 track:[{at:3,t:"自选恐龙服1套",pick:1,give:()=>({t:"可选1套恐龙服",img:"kati_dino.webp"})},{at:8,t:"✦20 和 ฿2,000",give:(G,L)=>{fvCash(G,2000);fvDust(G,20);return {t:"✦ 20 和 ฿2,000",nk:1};}},{at:13,t:"再得1套恐龙服",pick:1,give:()=>({t:"可再选1套恐龙服",img:"fah_dino.webp"})},{at:18,t:"✦40",give:G=>fvDust(G,40)},
  {at:24,t:"全员恐龙服和SSR卡",give:(G,L)=>{fvDress(G,L,THAI_IDS);L.pick=0;L.tani=1;L.twk=absWeek(G);return fvCardGive(G,"fev_kid");}}],
 acts:[{id:"bal",n:"我要气球",s:"吹满白影",img:"bg_kidday.webp",pos:"92% 60%",open:cb=>KDB.open(cb)},{id:"show",n:"迷你泰拳秀",s:"听完再敲回去",img:"bg_kidstage.webp",pos:"50% 40%",open:cb=>KDS.open(cb)}],
 /* Man, 30 Dec: "too short, too quick into the fantasy, some only say one line; the ending should move people and remind us of the child in all of us".
    So: a morning first, one clear rule (the light beside the lens: five real smiles at once), everybody talks and answers, and the last picture is about the manager. */
 scenes:{
  a:{n:"猜爷爷的相机",bg:"kidday",look:"train",steps:G=>[
   kdN("儿童节早上，诗里猜拳馆敞开大门，让全村的孩子进来玩。下午有泰拳表演，每人还能免费领一个气球。"),
   {n:"coach",t:"三十个孩子，一个师傅。……昨晚师傅一夜没睡着。"},
   kdA("kati","多好玩呀师傅！我都表演踢沙袋八遍了，孩子们还要看！"),
   kdA("ploy","八遍？那下午表演还有力气吗？……先喝水。"),
   kdA("mali","茉莉吹了二十个气球～ 爆了十九个。"),
   kdA("fah","剩下的那个，珐帮你看着，放心。"),
   kdN("砰。"),
   kdA("fah","……一个都不剩了。","surprised"),
   kdN("就在这时，琳从储藏室走出来，抱着一个积满灰尘的旧木箱。"),
   kdA("rin","经理，我进去找卷尺，发现了这个箱子。盖子上写着猜爷爷的名字。"),
   kdN("里面是一台旧胶片相机，还有一张小纸条。你一眼就认出了那笔迹，是你爷爷的字。"),
   kdA("rin","上面写着：“还剩两张底片，只能在儿童节用。”"),
   kdA("ploy","那要是别的日子用呢？","pout"),
   kdA("rin","下一行写着“别说我没提醒过你”","surprised"),
   {n:"coach",t:"这台相机……师傅还以为早就丢了。猜师傅宝贝得很，从来没告诉过别人，他为什么留着那两张底片。"},
   kdA("kati","那就来拍照吧！今天正好是儿童节，我们还没有一张儿童节的合照呢！"),
   kdA("mali","茉莉想拍～ 可以挂在食堂里。"),
   kdA("fah","拍就拍，不过珐要站边上，方便逃跑。"),
   kdA("kati","经理也过来一起站嘛！"),
   {choice:[{t:"“你们拍吧，我在这里看着就好。”",then:[kdA("mali","那下一张一起拍哦～ 说好了。")]},{t:"“我都长大了，不适合进儿童节的照片。”",then:[{n:"coach",t:"……这句话，师傅以前在这个拳馆里，听一个孩子说过。很久很久以前了。"}]}]},
   ...(fvIn(G,"prod_B")?[{n:"prod_B",l:"casual",t:"我来拍，我会用胶片相机。……再靠近一点。珐，你出框了。"},kdA("fah","珐是故意的呀。")]:[{n:"coach",t:"来，师傅来按。都挤一挤，挤一挤。"}]),
   kdN("五个人在擂台前排成一排，早晨的阳光正好。琳开始数：一……二……"),
   kdSh(),kdN("咔嚓",{show:[]}),
   kdN("一道白光照亮整个院子，接着粉红色的烟涌了上来，谁也看不见谁。"),
   {n:"coach",t:"咳、咳……人都在吗！报一下名字！"},
   kdN("没有人报名字，只有五声咳嗽……比应有的声音小得多。",{show:[]}),
   kdN("烟慢慢散开。五个姑娘原本站着的地方，变成了五个小女孩，只到腰那么高，大概七岁。"),
   kdIn("kati","哇！沙袋怎么变大了？……还是卡蒂变小了？"),
   kdIn("mali","经理……你今天怎么这么高呀？"),
   kdIn("rin","琳用柱子量过了，我们全都缩水了，只剩一百二十厘米。"),
   kdIn("ploy","大家冷静，我最大，我去给你们拿水。……谁来帮我拿一下，我够不到。"),
   kdIn("fah","身体好轻！看着，珐现在能爬上这根柱子了！"),
   {n:"coach",t:"别爬！经理，先抓住那一个！"},
   ...(fvIn(G,"pailin")?[kdN("这时派琳正好走进拳馆大门，手里拿着一本文件夹。她停下脚步，看着那个紫头发的孩子，看了很久。"),{n:"pailin",l:"casual",f:"sad",t:"……珀洛伊。"},kdK("ploy","派琳姐姐，你怎么变得这么高？","surprised"),{n:"pailin",l:"casual",t:"姐姐长大了。……过来，头发散了一边，姐姐给你重新编。"}]:[]),
   kdN("大家都还记得自己的事，可是心也回到了七岁。结果就是，五个人朝五个方向跑开了。"),
   kdK("rin","相机背面还有字！“想变回来，就在大家同时笑的时候拍第二张。必须是发自内心的笑。”"),
   kdK("kati","太简单了！大家笑！一、二、三，茄——子！"),
   kdN("镜头旁有五盏小灯，每一盏都是红的。"),
   kdK("rin","没过。相机知道我们是装的。"),
   {n:"coach",t:"只剩一张底片，可不能浪费。……那下午的表演怎么办？全村的孩子都等着呢！"},
   kdK("mali","表演可以由我们来呀。动作我全都记得，只是腿变短了。"),
   kdK("kati","对！气球也我们自己发！现在卡蒂知道小朋友喜欢哪种了！"),
   kdN("丹师傅沉默了一会儿，走进储藏室。再出来的时候，变成了一只冰箱那么大的充气恐龙。"),
   kdC("……这是师傅租来给孩子们惊喜的。谁敢笑，俯卧撑二十个。"),
   kdN("五个孩子哄堂大笑。镜头旁有三盏灯闪了闪绿光，又灭了。"),
   kdK("rin","看到了吗！刚才绿了三盏！只要五个人真的一起笑出来，就可以拍了！"),
   ...(kdTani(G)?[kdT("妾身也弄到一套，店家说租两套比较便宜。……别盯着看。"),kdK("fah","那只恐龙会飞！")]:[]),
   {choice:[{t:"“那今天就玩个痛快！”",then:[kdK("kati","耶！经理说的哦！不许反悔！")]},{t:"“今天谁想玩什么，都可以玩。”",then:[kdK("ploy","……每个人，吗","surprised"),kdK("ploy","先问清楚，免得你等下反悔。")]}]},
   kdN("所以今天只有一件事：在用掉最后一张底片之前，让五个七岁的孩子同时发自内心地笑出来。")]},
  b:{n:"第五盏灯",at:8,bg:"kidday",look:"kid",steps:G=>[
   kdN("下午两点，阿黛姨在训练馆里铺好席子，让孩子们午睡。结果一个都没睡。"),
   kdK("rin","从早上到现在，绿灯亮过四次了，可是从来没有五盏一起亮过。"),
   kdK("kati","哪一盏不亮呀？"),
   kdK("rin","琳记下来了。从来没亮过的那盏，是茉莉的。"),
   kdN("大家都转头看向茉莉，那个从早上就一直在笑的人。"),
   kdK("mali","咦？我在笑呀，一直都在笑呢。"),
   kdK("ploy","她真的在笑啊，是相机坏了吧？"),
   kdN("茉莉低头看着垫子。嘴角还笑着，手指却把裙角拧得皱巴巴的。"),
   kdK("mali","我笑着的话，大人就不会那么累。所以我就先笑着……这样已经很久了。"),
   kdK("kati","那茉莉累不累？"),
   kdN("茉莉不说话了，好像第一次听到这个问题。"),
   {choice:[{t:"“今天是儿童节，不笑也可以。”",then:[kdN("茉莉想了很久，然后努力摆出她能做到的最臭的脸。"),kdK("mali","这样……没有人会生气吧？","pout"),kdK("kati","不生气！超可爱的！卡蒂也要做！","pout"),kdN("五个人互相摆了三秒臭脸，结果第一个笑出来的是茉莉。")]},{t:"对茉莉做一个鱼脸",then:[kdN("茉莉眨了两下眼，然后噗地笑出来，红汽水都从鼻子里喷出来了。"),kdK("mali","经理的脸好像虾虎鱼！")]}]},
   kdK("rin","亮了！茉莉那盏绿了！"),
   kdK("ploy","那只要同时就行了。为什么老是对不上？"),
   kdK("fah","因为大家各玩各的呀。珐爬屋顶，卡蒂踢沙袋，珀洛伊玩开店。"),
   kdK("ploy","不是过家家，是真的在卖。电风扇前面的位子，五泰铢。","pout"),
   kdK("kati","那我们一起玩同一个吧！来玩捉迷藏！"),
   kdN("整张垫子安静了一下。"),
   kdK("ploy","……我没玩过。捉迷藏，得有人来找才行。"),
   kdK("rin","琳一个人玩过。自己躲，自己找，每次都找得到。"),
   kdK("fah","珐以前躲过整整一个傍晚。……没有人来找。"),
   kdK("kati","那卡蒂来当鬼！我保证，把每个人都找到，谁都不会被忘记！"),
   kdN("卡蒂从一数到十的声音响彻训练馆（漏了七）。沙袋后面、擂台底下，还有恐龙肚子里，都传来咯咯的笑声。"),
   kdC("……谁在师傅的尾巴里？"),
   ...(fvIn(G,"tabtim")?[{n:"tabtim",l:"casual",t:"我可会躲了！……就是笑得太大声，第一个被找到。"}]:[]),
   ...(fvIn(G,"baibua")?[{n:"baibua",l:"casual",f:"flustered",t:"我在放拳套的柜子里。对不起……打不开了。"}]:[]),
   ...(fvIn(G,"chaba")?[{n:"chaba",l:"casual",t:"……一开始就在这根柱子后面。没人发现。"}]:[]),
   ...(fvIn(G,"alicia")?[{n:"alicia",l:"casual",f:"pout",t:"I'm not hiding. 我只是坐在树后面而已。……别告诉卡蒂。"}]:[]),
   kdN("卡蒂一个一个地找到了她们。每个人被找到时，都笑得比躲着的时候更大声。连珀洛伊也是。"),
   kdK("ploy","你怎么找到的？我藏得可好了！"),
   kdK("kati","因为卡蒂是认真找的呀！"),
   kdK("rin","已经四盏了！还差一盏……是谁的？"),
   kdN("琳从本子里抬起头，扳着手指一个个数。最后一根手指，指向了她自己。"),
   kdK("rin","……是琳的。琳光顾着记了。"),
   kdK("mali","那下一局琳姐姐不用记了～ 我们帮你记着。"),
   kdK("rin","那要是忘了呢？"),
   kdK("fah","忘了就再玩一次嘛，简单得很。"),
   ...(fvIn(G,"prod_B")?[{n:"prod_B",l:"casual",t:"我都替你拍下来了，十二张。……今天你可以不用记。"}]:[]),
   kdN("琳看着手里的本子很久，然后走过去，把它放在丹师傅的桌上。下午的阳光开始西斜，剩下的时间不多了。")]},
  c:{n:"最后一张胶片",at:24,bg:"kidday",look:"kid",steps:G=>[
   kdN("傍晚六点，村里的孩子们各拿着一个气球陆续回家，只剩三个留下来帮忙收拾。院子慢慢安静下来。"),
   kdK("kati","今天过得好快……不能再玩一会儿吗？","sad"),
   kdK("rin","还有十分钟的阳光。天黑了就拍不出来了。"),
   kdN("五个人在擂台前排好，和早上同一个位置。丹师傅穿着恐龙装，站在相机后面。"),
   kdK("fah","拍了以后，我们就变回大人了，对吧？"),
   kdN("没有人回答。风吹着绑在擂台柱上的气球，轻轻碰在一起。"),
   kdK("kati","卡蒂七岁的时候，不敢跟任何人说话。……后来第一次打沙袋，声音特别响、特别好听，自己就笑出来了。"),
   kdK("kati","现在每天都在打，可是我忘了，以前光是听到那声响，就很开心了。"),
   kdK("ploy","我以前以为大人什么都不怕。长大了才知道……大人也怕，只是没有人可以说。"),
   kdK("rin","琳以前跟自己约好，长大后每天都要先吃冰淇淋再吃饭。……到现在，一次都没做过。"),
   kdK("mali","我一直希望有人能问一句：你累不累？……今天，有人问了。"),
   kdK("fah","珐只是想要有人找到我。今天，找到了。"),
   ...(fvIn(G,"pailin")?[kdN("派琳蹲下来，直到视线和珀洛伊一样高。"),{n:"pailin",l:"casual",f:"sad",t:"珀洛伊真正七岁的时候，姐姐只顾着训练。我只记得，总有个小女孩在后面追着我跑。"},kdK("ploy","我是在追呀，是姐姐跑得太快。"),{n:"pailin",l:"casual",t:"……姐姐现在跑得慢了。来，走在我旁边吧。"},kdN("一只小手伸过来，握住了派琳的小指，什么也没说。")]:[]),
   kdK("kati","那经理呢？七岁的时候想当什么？"),
   {choice:[{t:"“想当拳手。”",then:[kdK("kati","那也差不多啦！现在有整整五个拳手呢！")]},{t:"“想当恐龙。”",then:[kdK("fah","哇，已经被丹师傅抢走了。"),kdC("……回头借你穿。")]},{t:"“已经不记得了。”",nk:1,then:[kdK("mali","没关系～ 我觉得那个孩子还记得，只是在等有人来问。")]}]},
   kdN("拳馆屋顶上，只剩最后一线阳光。"),
   kdK("kati","那我们约好，长大以后，不许忘记今天！"),
   kdN("卡蒂伸出小指。另外四根也勾上来，缠成一团，谁也分不清哪根是谁的。"),
   kdC("准备……一……二……哎哟——！"),
   kdN("丹师傅被自己的尾巴绊倒，滚了三圈，正好停在孩子们面前。恐龙装里的气慢慢漏出来，拖了一声好长好长的响，最后“噗”地一下结束了。"),
   kdN("五个人同时笑了出来。没有人数拍子，也没有人刻意去笑。镜头旁的五盏灯，全都亮起了绿色。"),
   kdSh(),kdN("咔嚓",{cg:"ssr_kidday"}),
   kdN("粉红色的烟慢慢散去。这一次，拳套又合手了。",{show:[]}),
   {n:"kati",f:"flustered",l:"train",relook:1,t:"……回来了，又是原来的个子了。"},
   {n:"rin",f:"happy",l:"train",relook:1,t:"人都齐了。……真奇怪，我一页都没记，却全都记得。"},
   {n:"fah",f:"happy",l:"train",relook:1,t:"珐也记得！喂，谁想继续玩捉迷藏？"},
   {n:"ploy",f:"pout",l:"train",relook:1,t:"珐，我们都长大了——……谁当鬼？"},
   {n:"mali",f:"happy",l:"train",relook:1,t:"茉莉先坐一会儿～ 今天累了。"},
   kdN("这是她第一次这么自然地说出“累”这个字。大家都挪了挪，让她坐在正中间。"),
   kdN("那天夜里，琳把底片冲洗出来，晾在厨房里。大家围在一起，看着画面慢慢变清楚。"),
   {n:"rin",f:"surprised",l:"train",t:"等一下。……后排有四个孩子。可是傍晚留下来的村里孩子，只有三个呀。"},
   {n:"kati",f:"surprised",l:"train",t:"笑得最开心的这个是谁？站在这里……这里，不就是经理站的位置吗？"},
   kdN("丹师傅拿起照片，凑近看了很久很久。",{cg:"ssr_kidday"}),
   {n:"coach",t:"有一年儿童节，猜师傅要拍合照，有个孩子死活不肯进镜头，抱着胳膊说：“我长大了，不拍。”……那年才七岁。"},
   {n:"coach",t:"猜师傅笑了，把最后两张底片收了起来。他说，总有一天，那孩子会自己想回来拍这张照。"},
   kdN("木箱底下还压着一张纸，早上谁都没有看见。"),
   kdN("“给我的孙辈：哪天当大人当累了，就回来陪这个孩子玩一会儿吧。那孩子哪儿也没去，一直在拳馆等着呢。——爷爷”"),
   kdN("厨房里好一会儿没有人说话。茉莉给你拉来一把椅子，然后在旁边坐下。"),
   {choice:[{t:"“……再让我看看那张照片。”",then:[{n:"kati",f:"happy",l:"train",t:"看吧，想看多久都行，我不急。"}]},{t:"“刚才是谁当鬼来着？我是说捉迷藏。”",then:[{n:"fah",f:"happy",l:"train",t:"你也要玩！！大家，经理也要玩！"},{n:"ploy",f:"happy",l:"train",t:"……那我数到一百吧，让你好好躲。"}]}]},
   kdN("那张照片挂在食堂的墙上。照片里有五个七岁的孩子、一只恐龙，还有另一个孩子，终于肯站进镜头里了。"),
   {n:"mali",f:"playful",l:"train",t:"话说……师傅的恐龙装，有我们的尺码吗～？"},
   {n:"coach",t:"……那家店说，租五套可以打折。"}]}}});
