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
const KD_B=[["Elephants",0,0],["Dinosaur",1,0],["Heart",2,0],["Dao",3,0],["Boxing gloves",0,1],["Fighting rooster",1,1],["Lotus",2,1]];
const KD_BI=k=>`<i class="kic" style="background:url(${ASSET}kid_balloons.webp) ${KD_B[k][1]/3*100}% ${KD_B[k][2]*100}%/400% 200%"></i>`;
/* who queues: the four children of the show (one sheet, a column each) and the five of the camp */
const KD_Q=[["ch",0],["ch",1],["ch",2],["ch",3],...THAI_IDS.map(id=>["g",id])];
const kdS=(x,k,st,now,X,Y,h,o)=>k[0]==="ch"?fvS(x,"ch_show_sheet.webp",st==="win"?5:0,k[1],X,Y,h,o):fvS(x,k[1]+"_kid_sheet.webp",st==="win"?5:st==="walk"?2:0,Math.floor(now/(st==="walk"?110:260)),X,Y,h*1.02,o);
const kdBal=(x,k,X,Y,w,o)=>{/* o.a: see-through */const im=img("kid_balloons.webp");if(!im.complete||!im.naturalWidth)return;const q=im.naturalWidth/4,c=k<0?3:KD_B[k][1],r=k<0?1:KD_B[k][2];o=o||{};x.save();x.translate(X,Y);if(o.r)x.rotate(o.r);x.scale(o.sx||1,o.sy||1);if(o.a!=null)x.globalAlpha=o.a;x.imageSmoothingEnabled=true;x.drawImage(im,c*q,r*q,q,q,-w/2,-w*(o.ay==null?1:o.ay),w,w);x.restore();};

/* ---------- 1) the balloon pump: hold the button of what the child asks for, let go when the balloon fills its white shadow.
   No clock (Man, 30 Dec: "let it go on, faster and faster"): three hearts; a balloon that bursts or a child who waits too long costs one ---------- */
const kdSil=k=>{const id="kdsil"+k,C=kdSil.C||(kdSil.C={});if(C[id])return C[id];const im=img("kid_balloons.webp");if(!im.complete||!im.naturalWidth)return null;const q=im.naturalWidth/4,c=k<0?3:KD_B[k][1],r=k<0?1:KD_B[k][2],v=document.createElement("canvas");v.width=v.height=256;const x=v.getContext("2d");x.drawImage(im,c*q,r*q,q,q,0,0,256,256);x.globalCompositeOperation="source-in";x.fillStyle="#fff";x.fillRect(0,0,256,256);return C[id]=v;};
const KDB=fxGame("fxkid1",{name:"My Balloon, Please",song:"rm_kid",go:"Blow!",end:1,need:[30,75,140],win:"Every kid in the district has a balloon!",ok:"The kids are all smiles",lose:"Out of air. Try again!",outT:2.2,fg:[.12,.05,.16],cut:i=>i+"_kid.webp",sheet:i=>i+"_kid_sheet.webp",rv:["Auntie Taew",320],
 tw:[{id:"giant",n:"Kru Daeng Wants One Too",s:"The giant dino comes more often"},{id:"forget",n:"Forgetful Kids",s:"Look quickly, or they forget what they asked for"},{id:"run",n:"Naughty Balloons",s:"They slip away a lot. Grab them!"}],
 say:{w:[["fah","The giant dino floated away. Kru Daeng is still holding on."],["mali","All given away~ Only string is left, so I braided it for the dinosaur."]],o:[["rin","One balloon takes two seconds of air. I wrote it down."],["kati","I can blow them up with my mouth! …I just need to sit down for a bit."]],l:[["ploy","Quite a few popped. That wasn't me."],["kati","The pop is even more fun than the balloon!"]]},img:["kid_balloons.webp","bg_kidday.webp","ch_show_sheet.webp","coach_dino_sheet.webp",...THAI_IDS.map(i=>i+"_kid_sheet.webp")]});
fvAdd(KDB,{
 tip:()=>"<b>Hold</b> the picture the child asks for<br>Fill the white shape, then <b>let go</b>",
 hud(){const S=this.st;RMK.hud(this,`<span class="sp">${this.hearts()}</span><small><b id="kdN">${S.n||0}</b> given</small><b class="fxsc" id="kdS">${Math.round(S.sc||0)}</b>`);},
 res(){return `<span>Gave away ${this.st.n} balloons</span>`;},
 keys(){RMK.ctl(this,this.st.ks.map((k,i)=>`<button class="btn" data-kd="${i}" aria-label="${KD_B[k][0]}">${KD_BI(k)}</button>`).join(""));RMK.q(this,".rmctl").classList.add("fx4");this.show();},
 /* the right button glows for the first three children, and again after a wrong one */
 show(){const S=this.st,el=RMK.q(this,".rmctl");if(!el||!S.cu)return;el.querySelectorAll("[data-kd]").forEach((b,i)=>b.classList.toggle("hot",S.cu.g||(S.n<3||S.help>0)&&S.ks[i]===S.cu.w));},
 start(){const a=[0,1,2,3,4,5,6].sort(()=>Math.random()-.5).slice(0,4);Object.assign(this.st,{ks:a,c:0,n:0,b:null,fly:[],up:[],run:null,last:-1,lw:-1,fell:0,hop:0,tk:0,help:0,sp:0,gn:0});this.next();},
 wait(){const S=this.st;return S.n<38?7-S.n*.13:Math.max(1.05,2.06-(S.n-38)*.012);},
 next(){const S=this.st;let w;do{w=S.ks[Math.floor(Math.random()*4)];}while(w===S.lw&&Math.random()<.75);let q;do{q=Math.floor(Math.random()*KD_Q.length);}while(q===S.last);S.last=q;S.lw=w;S.gn++;const g=S.gn%(this.is("giant")?5:9)===0;S.cu={q:KD_Q[q],w:g?-1:w,g,t:0,no:0,T:g?9:this.wait()+(S.n<2?3:0)};if(g){RMK.pop(this,S.W/2||180,(S.H||500)*.2,"Giant dino! Hold any button","p big");RMK.sfx("rgrush");}this.show();},
 add(n,q){const S=this.st;S.sc+=this.pts(n);this.feed(q);S.N[q]=(S.N[q]||0)+1;const e=document.getElementById("kdS");if(e)e.textContent=Math.round(S.sc);const m=document.getElementById("kdN");if(m)m.textContent=S.n;},
 key(k){const S=this.st;if(S.run&&S.ks[+k]===S.run.k&&S.cu&&S.cu.w!==S.run.k){this.grab();return;}if(S.b||!S.cu)return;S.b={k:S.cu.g?-1:S.ks[+k],s:.2,t:0};S.tk=0;RMK.sfx("tick");},
 touch(X,Y){const S=this.st,r=S.run;if(r&&Math.hypot(X-r.x,Y-(r.y-r.w*.5))<r.w*.9+24)this.grab();},
 grab(){const S=this.st,r=S.run;if(!r)return;S.run=null;S.hop=.5;this.add(3,"p");RMK.pop(this,r.x,r.y-r.w,"Caught it!","p big");RMK.sfx("whrise7");RMK.burst(S,r.x,r.y-r.w*.5,18,["#ffd34d","#fff3b8","#ff9ac0"],220,380,.6,6);S.up.push({k:r.k,x:r.x,y:r.y,w:r.w,q:r.q,t:0});},
 up(){const S=this.st,b=S.b;if(!b||!S.cu)return;S.b=null;const W=S.W,H=S.H,X=S.px,Y=S.py,wb=S.bw*b.s*(S.cu.g?1.5:1),d=b.s-.9;
  if(b.k!==S.cu.w){S.c=0;S.cu.no=.7;S.help=2;this.feed("m");this.show();S.fly.push({k:b.k,x:X,y:Y,w:wb,a:-1.6,t:0});RMK.sfx("fvfft");RMK.pop(this,S.kx,H*.42,"I asked for this one!","m");return;}
  /* far too small: it is not tied off yet, the same balloon can be filled again */
  if(b.s<.55){S.fly.push({k:b.k,x:X,y:Y,w:wb,a:-1.6,t:0});RMK.sfx("fvfft");RMK.pop(this,X,Y-S.bw*.6,"Hold it longer","m");return;}
  const fw=S.fv>0?2:1,q=Math.abs(d)<.06*fw?"p":Math.abs(d)<.14*fw?"g":"m",G0=S.cu.g;if(fw>1)for(let i=0;i<3;i++)S.up.push({k:Math.floor(Math.random()*7),x:W*(.12+Math.random()*.76),y:H*(.95+i*.06),w:S.bw*(.3+Math.random()*.2),t:-i*.08,solo:1});if(q==="p")S.c++;else S.c=0;S.n++;S.help=Math.max(0,S.help-1);
  if(G0&&q!=="m"){S.up.push({k:-1,x:X,y:Y,w:wb,q:null,t:0,solo:1,big:1});this.add(q==="p"?10:6,"p");if((S.hg=(S.hg||0)+1)<6)this.heal();S.lift=1.4;RMK.sfx("fvgiant");RMK.sfx("whrise8");RMK.pop(this,X,H*.24,S.lf<3||q==="p"?"He's gone up with it!":"Up it goes!","p big");RMK.burst(S,X,Y-S.bw*.6,34,["#7dd84a","#ffd34d","#fff"],340,300,.9,8);}
  else{this.add(q==="p"?3+Math.min(3,Math.floor(S.c/3)):q==="g"?2:1,q);RMK.sfx("fvtie");if(q==="p")RMK.sfx("whrise"+Math.min(8,S.c));
   RMK.pop(this,X,Y-S.bw*.75,q==="p"?(S.c>2?`Just right ×${S.c}`:"Just right!"):q==="g"?"Nice":d<0?"A bit tiny":"Too tight",q);RMK.burst(S,X,Y-S.bw*.5,q==="p"?16:6,["#ffd34d","#ff9ac0","#9be0ff","#fff"],200,300,.6,6);
   /* now and then a perfect one slips out of the child's hand */
   if(!G0&&q==="p"&&!S.run&&S.n>(this.is("run")?0:4)&&Math.random()<(this.is("run")?.6:.16)){S.run={k:b.k,x:S.kx,y:H*.62,w:wb*.62,t:0,vx:(Math.random()<.5?-1:1)*W*.12+W*.08,q:S.cu.q};RMK.pop(this,S.kx,H*.34,"It's floating away. Tap to grab it!","g");}
   else S.up.push({k:b.k,x:S.kx,y:H*.9,w:wb*.62,q:S.cu.q,t:0});}
  if(S.n%8===0){S.sp++;RMK.pop(this,W/2,H*.3,"Faster now!","p big");RMK.sfx("rgrush");}this.next();},
 step(dt,now){const S=this.st;this.frame(dt);const W=S.W,H=S.H;S.px=W*(W>H*1.2?.52:.55);S.py=H*.9-Math.min(54,H*.1);S.bw=Math.min(W*.5,H*.46);S.kx=W*(W>H*1.2?.3:.2);S.fell=Math.max(0,S.fell-dt);S.hop=Math.max(0,(S.hop||0)-dt);S.lift=Math.max(0,(S.lift||0)-dt);
  for(const f of S.fly||[]){f.t+=dt;f.a+=(Math.random()-.5)*26*dt+dt*3;f.x+=Math.cos(f.a)*420*dt;f.y+=Math.sin(f.a)*420*dt;f.w*=1-dt*1.15;f.x=Math.max(20,Math.min(W-20,f.x));f.y=Math.max(40,Math.min(H-10,f.y));if(Math.random()<.5)S.P.push({x:f.x,y:f.y,vx:0,vy:0,g:-20,l:.4,t:0,c:"#fff",s:5});}S.fly=(S.fly||[]).filter(f=>f.t<1.1);
  for(const u of S.up||[]){u.t+=dt;}S.up=(S.up||[]).filter(u=>u.t<1.5);
  if(S.phase!=="play")return;
  if(S.cu){const c=S.cu;if(!S.b)c.t+=dt;else c.t+=dt*.35;c.no=Math.max(0,c.no-dt);if(c.t>c.T&&!S.b){S.c=0;S.fell=.6;RMK.pop(this,S.kx,H*.42,c.g?"It won't lift off…":"I can't wait any more","m");RMK.sfx("lose");S.cu=null;if(this.hurt())return;this.next();}}
  if(S.b){S.b.t+=dt;S.b.s+=dt*(S.n<66?.6+S.n*.021:Math.min(3.6,2+(S.n-66)*.02))*(S.fv>0?1.2:1)*(S.cu&&S.cu.g?.62:1);S.tk-=dt;if(S.tk<=0){S.tk=.1;FXG.bs=S.b.s;RMK.sfx("fvblow");}
   if(S.b.s>=(S.fv>0?1.22:1.15)){S.b=null;S.hold=null;S.c=0;S.fell=1.1;RMK.pop(this,S.px,S.py-S.bw*.6,"POP!!","m big");RMK.sfx("fvpop");RMK.burst(S,S.px,S.py-S.bw*.5,34,["#ff5a6a","#ffd34d","#6ab8ff","#7dd89a"],420,500,.8,9);RMK.stop(this,70);if(this.hurt())return;}}
  if(S.run){const r=S.run;r.t+=dt;r.y-=H*.22*dt;r.x+=r.vx*dt+Math.sin(r.t*6)*40*dt;if(r.y<-10)S.run=null;}},
 last(){const S=this.st;S.b=null;S.all=Array.from({length:18},(_,i)=>({k:i%7,x:Math.random()*S.W,y:S.H*(1+Math.random()*.7),v:S.H*(.5+Math.random()*.4),w:S.bw*(.3+Math.random()*.25),p:Math.random()*6}));},
 paint(x,W,H,now){const S=this.st,wide=W>H*1.2;if(!RMK.cover(x,"bg_kidday.webp",0,0,W,H,.5,.72))RMK.grad(x,0,0,W,H,"#6ab0e0","#c89a68");const gy=H*.93,ch=Math.min(H*.3,W*.42,190);
  /* Kru Daeng, in rubber: now and then the giant one takes him along for a moment */
  const dx=W*(wide?.78:.86),dh=ch*1.2,li=S.lift>0?Math.sin((1.4-S.lift)/1.4*3.1416)*H*.5:0;fvSh(x,dx,gy,dh*(li?.3:.45));if(S.fell>0)fvS(x,"coach_dino_sheet.webp",4,S.fell>.9?1:S.fell>.3?2:3,dx,gy,dh,{f:1});else fvS(x,"coach_dino_sheet.webp",li?4:S.b?3:0,li?1+Math.floor(now/120)%2:Math.floor(now/(S.b?120:300)),dx,gy-li-Math.abs(Math.sin(now/230))*(S.c>2?14:4),dh,{f:1});
  /* the pump: a wooden box, a plunger that works while the key is down */
  if(S.px){const X=S.px,Y=S.py,g=S.cu&&S.cu.g,big=S.bw*(g?1.5:1),pd=S.b?Math.abs(Math.sin(now/70))*14:0;fvSh(x,X,gy,74);fvR(x,X-32,Y+18,64,gy-Y-18,"#0d0818");fvR(x,X-29,Y+21,58,gy-Y-24,"#c8483a");fvR(x,X-29,Y+21,58,7,"#ff8a6a");fvR(x,X-29,gy-12,58,6,"#7a2418");fvR(x,X-6,Y-4,12,24,"#0d0818");fvR(x,X-3,Y-2,6,22,"#d8d8e8");fvR(x,X+14,Y-6+pd,8,26-pd,"#0d0818");fvR(x,X+4,Y-14+pd,28,10,"#0d0818");fvR(x,X+6,Y-12+pd,24,6,"#ffd34d");
   if(S.phase==="play"&&S.cu&&!(S.cu.no>0)){/* its white shadow: the size it has to reach */const hid=this.is("forget")&&S.cu.t>1.15&&!S.b,v=!hid&&(!S.b||S.b.k===S.cu.w)&&kdSil(S.cu.w),w=big*.9,d=S.b?Math.abs(S.b.s-.9):1,near=d<(S.fv>0?.12:.06);if(v){x.save();x.globalAlpha=near?.95:S.b?.62:.4+.1*Math.sin(now/220);x.imageSmoothingEnabled=true;x.drawImage(v,X-w*1.05/2,Y+S.bw*.02-w*1.02,w*1.05,w*1.05);x.restore();}
    if(S.b&&S.b.k===S.cu.w){const j=S.b.s>1?Math.sin(now/18)*4:0;kdBal(x,S.b.k,X+j,Y+S.bw*.02,big*S.b.s,{sx:1+Math.sin(now/60)*.02,sy:1-Math.sin(now/60)*.02});if(near){const R=w*.62,cy=Y-w*.5;for(let i=0;i<14;i++){const a=i/14*6.283+now/300;fvR(x,X+Math.cos(a)*R-6,cy+Math.sin(a)*R-6,12,12,"#120c22");fvR(x,X+Math.cos(a)*R-4,cy+Math.sin(a)*R-4,8,8,"#ffd34d");}fvT(x,"Let go!",X,Math.max(60,Y-w*1.12),30,"#ffd34d");}else if(S.n<3&&S.b.s<.84)fvT(x,"Keep holding…",X,Math.max(60,Y-w*1.12),22,"#fff");else if(S.b.s>1)fvT(x,"It's about to pop!",X,Math.max(60,Y-w*1.12),24,"#ff8a8a");}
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
const KD_PH=[["Wai khru",1,1,[[0,4],[0,2,4]]],["Crocodile Sweeps Its Tail",2,4,[[0,2,4,6],[0,3,6]]],["Hanuman Presents the Ring",3,3,[[0,2,4,6],[0,1,4,6]]],["Breaking the Elephant's Trunk",4,4,[[0,2,4,6,7],[0,3,4,6,7]]]];
const KD_ES=[.36,.33,.305,.285];/* an eighth, move by move: it picks up speed */const KD_LD=scP("c5 . e5 . g5 . e5 . | a5 . g5 e5 d5 . . . | c5 . e5 . g5 . a5 . | g5 . e5 d5 c5 . . . | a5 . a5 g5 e5 . g5 . | a5 . c6 a5 g5 . . . | e5 . g5 . a5 . g5 e5 | d5 . e5 . c5 . . ."),KD_CH="C Am F G Am F C G".split(" ").map(c=>FM_CH[c]);
const KDS=fxGame("fxkid2",{name:"Tiny Muay Thai Show",song:null,go:"Watch the beat!",ask:"Who leads the line?",leads:THAI_IDS,face:k=>k+"_kid_sheet.webp",need:[18,40,62],win:"Seven-year-olds beat the dinosaur!",ok:"A standing ovation",lose:"The whole row fell over, and the crowd loved it",outT:3.6,nofz:1,fd:9,fg:[.1,.06,.08],cut:i=>i+"_kid.webp",rv:["Kru Daeng",100],
 tw:[{id:"fast",n:"Quick-Handed Drum",s:"Everything is faster"},{id:"dark",n:"Lights Out",s:"You can't see the second half. Use your ears"},{id:"new",n:"Kru Daeng's New Moves",s:"Every bar has a stranger rhythm"}],
 say:{w:[["kati","Kru Daeng rolled all the way to the som tam stall!"],["rin","The dinosaurs have gone extinct again."]],o:[["mali","The granny in the front row clapped until her false teeth came out~"],["fah","I slept through one part and was still on the beat."]],l:[["ploy","Somebody stepped the wrong way. …Fine, it was me."],["kati","We all fell at the same time. That still counts as together!"]]},img:["bg_kidstage.webp","kid_balloons.webp","ch_show_sheet.webp","coach_dino_sheet.webp",...THAI_IDS.map(i=>i+"_kid_sheet.webp")]});
fvAdd(KDS,{
 tip:()=>"Kru Daeng hits his pad and cut-outs float over<br>When they reach the gold ring, <b>tap!</b>",
 hud(){const S=this.st;RMK.hud(this,`<span class="sp"><b id="kdN">${S.phase==="play"?"Watch the beat":"Children's Day show"}</b></span><b class="fxsc" id="kdS">${Math.round(S.sc||0)}</b>`);},
 keys(){RMK.ctl(this,`<button class="btn primary" data-kd="0">Hup!</button>`);},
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
  const q=d<.095?"p":"g";h.r=q;S.c++;S.sc+=this.pts(q==="p"?2:1);this.feed(q);S.N[q]++;S.mv=.26;S.dx=.2;S.mp=h.p;S.fly.push({k:h.k,t:0,x:S.rx,y:S.ly});RMK.sfx("whrise"+Math.min(8,S.c>>1));fvPlay((D,t)=>SV.chap(D,t,.22));RMK.pop(this,S.rx+20,S.ly-46,q==="p"?(S.c>4?`Spot on ×${S.c}`:"Perfect!"):"Sure",q);RMK.burst(S,S.rx,S.ly,q==="p"?14:6,["#ffd34d","#fff3b8","#7dd89a"],220,420,.5,6);if(h.z)S.fin=1;this.hud2();},
 hud2(){const e=document.getElementById("kdS");if(e)e.textContent=Math.round(this.st.sc);},
 step(dt,now){const S=this.st,W=S.W,H=S.H;this.frame(dt);S.ly=H*(W>H*1.2?.3:.33);S.rx=W*(W>H*1.2?.24:.2);S.dxx=W*(W>H*1.2?.72:.84);S.mv=Math.max(0,(S.mv||0)-dt);S.oops=Math.max(0,(S.oops||0)-dt);S.dx=Math.max(0,(S.dx||0)-dt);S.dh=Math.max(0,(S.dh||0)-dt);for(const f of S.fly||[])f.t+=dt;S.fly=(S.fly||[]).filter(f=>f.t<.4);if(S.phase!=="play")return;
  const A=this.at(S.t),e=A.i*8+Math.floor(A.u);if(e!==S.e){S.e=e;const s=e%8,P=A.p>=0?S.ph[A.p]:null,hit=P&&!A.a&&P[3][A.s].includes(s),b=Math.max(0,A.i-1),c=KD_CH[b%8],m=KD_LD[b%8][s],E=A.e;
    fvPlay((D,t)=>{if(A.p<0){if(s%2===0)SV.wood(D,t,.2,s===0);return;}if(s===0||s===4)SV.bas(D,t,c[0]+(s?7:0),.26,E*2);if(s%2)SV.shk(D,t,.05);if(s===2||s===6)c.slice(1).forEach(k=>SV.piz(D,t,k,.05));if(hit){SV.tum(D,t,.6);SV.kick(D,t,.4);SV.chap(D,t,.16);}
     /* the tune grows with the row of hits: bells after four, the pi after ten */
     if(m){SV.mal(D,t,m[0],A.a?.13:.07);if(S.c>4)SV.bell(D,t,m[0]+12,.035);if(S.c>10)SV.reed(D,t,m[0],.07,Math.max(.14,m[1]*E*.9));}});
    if(hit)S.dh=.2;
    if(s===0){const n=document.getElementById("kdN");if(n)n.textContent=A.p<0?"Three, two, one":A.a?"Tap back!":P[0];if(P&&!A.a&&A.s===0){RMK.pop(this,W/2,H*.5,P[0]+"!","p big");RMK.sfx("rgcrowd");}RMU.H=0;}}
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
   fvT(x,A.p<0?"The cut-outs will float this way":A.a?"Tap in the ring!":"Kru Daeng is drumming",W/2,y+bh/2+26,18,A.a?"#ffe9b0":"#e6dcff");
   if(A.p<0){const n=3-Math.min(2,Math.floor(A.u/2.67));fvT(x,String(n),W/2,H*.56,70,"#ffd34d");}
   if(this.is("dark")){x.save();x.fillStyle="rgba(8,4,18,.42)";x.fillRect(0,y+bh/2+36,W,H);x.restore();}}
  if(oh)fvRain(S,x,W,H,S.dt||.016,60,["#ffd34d","#ff9ac0","#9be0ff","#7dd89a","#fff"]);RMK.parts(S,x,S.dt||.016);}});

/* ---------- the story ---------- */
const kdK=(id,t,f)=>({n:id,f:f||"happy",l:"kid",t}),kdA=(id,t,f)=>({n:id,f:f||"happy",l:"train",t}),kdN=(t,o)=>({n:"nar",t,...(o||{})}),kdC=t=>({n:"coach",l:"dino",t}),kdT=t=>({n:"npc",who:"Nang Tani",img:"tani_dino",t}),kdTw=t=>({n:"npc",who:"Auntie Taew",t});
const kdIn=(id,t)=>({n:id,f:"happy",l:"kid",relook:1,t});/* she changes into the child here and stays one */
const kdTani=G=>{try{return !!GHX.gnHas(G);}catch(e){return false;}};/* only for a camp that already knows her */
const kdSh=()=>({fx:()=>{RMK.sfx("fvshut");try{const f=document.createElement("div");f.className="kdfl";document.body.appendChild(f);setTimeout(()=>f.remove(),700);}catch(e){}}});
(()=>{const s=document.createElement("style");s.textContent=".kdfl{position:fixed;inset:0;z-index:9999;background:#fff;pointer-events:none;animation:kdfl .7s steps(7) forwards}@keyframes kdfl{to{opacity:0}}@media (prefers-reduced-motion:reduce){.kdfl{background:rgba(255,255,255,.4)}}";document.head.appendChild(s);})();
FXG.reg("kid",{song:"rm_kid",fit:"dino",fitn:id=>({kati:"Siamotyrannus",mali:"Phuwiangosaurus",rin:"Siamosaurus",ploy:"Kinnareemimus",fah:"Psittacosaurus"})[id]||"Dinosaur",
 band:G=>{const L=fevOf(G,"kid"),k=L&&L.seen.c?"dino":"kid";return [...THAI_IDS.filter(id=>G.F[id]).map(id=>({f:`${id}_${k}_sheet.webp`,h:k==="kid"?.86:1})),{f:"coach_dino_sheet.webp",h:1.2}];},
 track:[{at:3,t:"a dinosaur suit of your choice",pick:1,give:()=>({t:"Choose a dinosaur suit",img:"kati_dino.webp"})},{at:8,t:"✦20 and ฿2,000",give:(G,L)=>{fvCash(G,2000);fvDust(G,20);return {t:"✦ 20 and ฿2,000",nk:1};}},{at:13,t:"One more dinosaur suit",pick:1,give:()=>({t:"Choose one more dinosaur suit",img:"fah_dino.webp"})},{at:18,t:"✦40",give:G=>fvDust(G,40)},
  {at:24,t:"Dinosaur suits for all, and an SSR card",give:(G,L)=>{fvDress(G,L,THAI_IDS);L.pick=0;L.tani=1;L.twk=absWeek(G);return fvCardGive(G,"fev_kid");}}],
 acts:[{id:"bal",n:"My Balloon, Please",s:"Fill the white shape",img:"bg_kidday.webp",pos:"92% 60%",open:cb=>KDB.open(cb)},{id:"show",n:"Tiny Muay Thai Show",s:"Listen, then answer",img:"bg_kidstage.webp",pos:"50% 40%",open:cb=>KDS.open(cb)}],
 /* Man, 30 Dec: "too short, too quick into the fantasy, some only say one line; the ending should move people and remind us of the child in all of us".
    So: a morning first, one clear rule (the light beside the lens: five real smiles at once), everybody talks and answers, and the last picture is about the manager. */
 scenes:{
  a:{n:"Grandpa Chai's Camera",bg:"kidday",look:"train",steps:G=>[
   kdN("Children's Day morning. Sirichai camp opens its gate to every child in the village. This afternoon there will be a Muay Thai show and a free balloon for everyone."),
   {n:"coach",t:"Thirty children, one of me. …I didn't sleep a wink last night."},
   kdA("kati","But it's fun, Kru! I've kicked the bag for them eight times already, and they still want more!"),
   kdA("ploy","Eight? Will you have anything left for the show this afternoon? …Drink some water first."),
   kdA("mali","I blew up twenty balloons~ Nineteen popped."),
   kdA("fah","I'm guarding the one that's left. Don't worry."),
   kdN("Pop."),
   kdA("fah","…Now there's none left.","surprised"),
   kdN("Just then Rin comes out of the storeroom, carrying an old wooden box thick with dust."),
   kdA("rin","Manager, I went in to look for a tape measure and found this box. Grandpa Chai's name is on the lid."),
   kdN("Inside are an old film camera and a small slip of paper. You know the handwriting at once. It is your own grandfather's."),
   kdA("rin","It says, “Two frames left. Use only on Children's Day.”"),
   kdA("ploy","And if you use it on another day?","pout"),
   kdA("rin","The next line says \"Don't say I didn't warn you.\"","surprised"),
   {n:"coach",t:"That camera… I thought it was lost long ago. Chai treasured it. He never told anyone why he kept those two frames."},
   kdA("kati","Then let's take a photo! It's Children's Day today, and we don't have a single group photo of it!"),
   kdA("mali","I want to~ We can hang it in the dining hall."),
   kdA("fah","Fine, let's do it. But I want the edge, so I can run."),
   kdA("kati","Come and stand with us, Manager!"),
   {choice:[{t:"“Go ahead and take it. I'll watch from here.”",then:[kdA("mali","Then the next one, okay~? It's a promise.")]},{t:"“I'm grown up. I don't belong in a Children's Day photo.”",then:[{n:"coach",t:"…That sentence. I heard it from a child at this camp once. A very long time ago."}]}]},
   ...(fvIn(G,"prod_B")?[{n:"prod_B",l:"casual",t:"I'll take it. I know how to use a film camera. …A bit closer together. Fah, you're out of the frame."},kdA("fah","That was the idea.")]:[{n:"coach",t:"Here, I'll press it. Squeeze in a bit, all of you."}]),
   kdN("The five line up in front of the ring. The morning light is just right. Rin starts to count: one… two…"),
   kdSh(),kdN("Click.",{show:[]}),
   kdN("White light floods the yard, then pink smoke billows up until nobody can see anyone."),
   {n:"coach",t:"Cough, cough… Is everyone still here? Call out your names!"},
   kdN("Nobody calls out her name. There are only five coughs… smaller than they should be.",{show:[]}),
   kdN("The smoke slowly clears. Where the five girls stood, there are now five little girls, waist-high, about seven years old."),
   kdIn("kati","Whoa! Why did the punching bag get bigger? …Or did I get smaller?"),
   kdIn("mali","Manager… why are you so tall today?"),
   kdIn("rin","I measured us against the post. We've all shrunk. A hundred and twenty centimetres."),
   kdIn("ploy","Calm down, everyone. I'm the oldest. I'll get you some water. …Somebody get it for me. I can't reach."),
   kdIn("fah","I'm so light! Watch, I can climb this post now!"),
   {n:"coach",t:"Don't climb that! Manager, grab that one first!"},
   ...(fvIn(G,"pailin")?[kdN("Just then Pailin walks in through the gate with a folder in her hand. She stops and looks at the purple-haired child for a very long time."),{n:"pailin",l:"casual",f:"sad",t:"…Ploy."},kdK("ploy","Big sister, why are you so big?","surprised"),{n:"pailin",l:"casual",t:"I grew up. …Come here. One side of your hair has come loose. Let me braid it again."}]:[]),
   kdN("They all still remember who they are, but their hearts are seven again too. As a result, five children run off in five directions."),
   kdK("rin","There's more written on the back of the camera! “To turn back, take the second photo when everyone smiles at the same time. Real smiles only.”"),
   kdK("kati","Easy! Everybody smile! One, two, three, cheeeese—!"),
   kdN("Beside the lens are five tiny lights. Every one of them is red."),
   kdK("rin","It didn't work. The camera knows we were faking."),
   {n:"coach",t:"One frame left. We can't waste it. …And what about this afternoon's show? The whole village is waiting!"},
   kdK("mali","We could do the show ourselves. I remember every move. My legs are just shorter."),
   kdK("kati","Yeah! And we'll hand out the balloons ourselves too! Now I know exactly which ones kids want!"),
   kdN("Kru Daeng is silent for a while. Then he walks into the storeroom, and what comes back out is an inflatable dinosaur the size of a fridge."),
   kdC("…I rented this to surprise the kids. Anyone who laughs does twenty push-ups."),
   kdN("All five children burst out laughing. Beside the lens three lights blink green, then go out."),
   kdK("rin","See? Three just turned green! If all five of us really laugh together, we can take the photo."),
   ...(kdTani(G)?[kdT("I got one as well. The shop said a pair was cheaper. …Do not stare."),kdK("fah","That dinosaur can fly!")]:[]),
   {choice:[{t:"“Then let's play as hard as we can today.”",then:[kdK("kati","Yay! You said it, Manager! No taking it back!")]},{t:"“Today, everyone gets to play whatever they want.”",then:[kdK("ploy","…All of us?","surprised"),kdK("ploy","I asked first. In case you change your mind.")]}]},
   kdN("So today there is only one job: make five seven-year-olds smile from the heart at the same time, before the last frame is used.")]},
  b:{n:"The Fifth Light",at:8,bg:"kidday",look:"kid",steps:G=>[
   kdN("Two in the afternoon. Auntie Taew lays out mats in the gym so the children can nap. Not one of them sleeps."),
   kdK("rin","The lights have turned green four times since this morning. But never all five at once."),
   kdK("kati","Which one won't light up?"),
   kdK("rin","I wrote it down. The one that has never come on is Mali's."),
   kdN("Everyone turns to look at Mali, who has been smiling since morning."),
   kdK("mali","Huh? But I am smiling. I've been smiling the whole time."),
   kdK("ploy","She really is smiling. Is the camera broken?"),
   kdN("Mali looks down at the mat. Her mouth is still smiling, but her fingers have twisted the hem of her skirt into creases."),
   kdK("mali","If I smile, the grown-ups won't get so tired. So I just keep smiling… I've done it for a long time."),
   kdK("kati","But aren't you tired, Mali?"),
   kdN("Mali goes quiet, as if she has never heard that question before."),
   {choice:[{t:"\"It's Children's Day. You don't have to smile.\"",then:[kdN("Mali thinks for a long time, then tries to make the grumpiest face she can."),kdK("mali","Like this… Nobody's angry with me, right?","pout"),kdK("kati","Nobody's mad! You look so cute! I want to do it too!","pout"),kdN("The five sulk at each other for three seconds. Mali is the first to burst out laughing.")]},{t:"Make a fish face at Mali",then:[kdN("Mali blinks twice, then laughs so hard that her red soda comes out of her nose."),kdK("mali","Manager, you look exactly like a goby!")]}]},
   kdK("rin","It's on! Mali's light is green!"),
   kdK("ploy","Then we just have to do it at the same time. Why can't we ever?"),
   kdK("fah","Because we're all playing different things. I climb the roof, Kati kicks the bag, Ploy plays shop."),
   kdK("ploy","It's not pretend. I'm really selling. Five baht for the spot in front of the fan.","pout"),
   kdK("kati","Then let's all play the same thing! Let's play hide-and-seek!"),
   kdN("For a moment the whole mat goes quiet."),
   kdK("ploy","…I've never played. You need somebody to come looking for you."),
   kdK("rin","I've played it alone. I hid, and then I looked for myself. I found me every time."),
   kdK("fah","I hid once, a whole evening. …Nobody came looking."),
   kdK("kati","Then I'll be the seeker! I promise I'll find every single one. Nobody gets forgotten!"),
   kdN("Kati's voice counting to ten rings through the gym (she skips seven). Giggles come from behind the bags, from under the ring, and from inside the dinosaur."),
   kdC("…Who is in my tail?"),
   ...(fvIn(G,"tabtim")?[{n:"tabtim",l:"casual",t:"I'm great at hiding! …Laughed too loud, though. Got found first."}]:[]),
   ...(fvIn(G,"baibua")?[{n:"baibua",l:"casual",f:"flustered",t:"I'm in the glove cupboard. I'm so sorry… I can't get it open."}]:[]),
   ...(fvIn(G,"chaba")?[{n:"chaba",l:"casual",t:"…Been behind this post from the start. Nobody noticed."}]:[]),
   ...(fvIn(G,"alicia")?[{n:"alicia",l:"casual",f:"pout",t:"I'm not hiding. I'm just sitting behind a tree. …Don't tell Kati."}]:[]),
   kdN("Kati finds them one by one. Everyone laughs louder when she's found than when she was hiding. Even Ploy."),
   kdK("ploy","How did you find me? I hid really well!"),
   kdK("kati","Because I was really looking!"),
   kdK("rin","Four lights! Only one left. …Whose is it?"),
   kdN("Rin looks up from her notebook and counts on her fingers, one by one. The last finger ends up pointing at herself."),
   kdK("rin","…Mine. I was busy taking notes."),
   kdK("mali","Then you don't have to write next time, Rin~ We'll remember it for you."),
   kdK("rin","What if I forget?"),
   kdK("fah","Then we play again. Easy."),
   ...(fvIn(G,"prod_B")?[{n:"prod_B",l:"casual",t:"I took pictures for you. Twelve of them. …You don't have to write anything down today."}]:[]),
   kdN("Rin looks at the notebook in her hands for a long time. Then she walks over and leaves it on Kru Daeng's desk. The afternoon light is starting to slant. There isn't much time left.")]},
  c:{n:"The Last Shot",at:24,bg:"kidday",look:"kid",steps:G=>[
   kdN("Six in the evening. The village children go home one by one, each with a balloon. Only three stay to help tidy up. The yard slowly grows quiet."),
   kdK("kati","Today went by so fast. …Can't we play a little longer?","sad"),
   kdK("rin","Ten more minutes of light. After dark the photo won't come out."),
   kdN("The five line up in front of the ring, in the same spot as this morning. Kru Daeng stands behind the camera in his dinosaur suit."),
   kdK("fah","Once we take it, we turn back into grown-ups, right?"),
   kdN("Nobody answers. The wind bumps the balloons tied to the ring post gently together."),
   kdK("kati","When I was seven I was too shy to talk to anybody. …Then I punched a bag for the first time, and it made such a good loud sound that I laughed out loud."),
   kdK("kati","I punch it every day now, but I forgot that just hearing that sound used to be enough to make me happy."),
   kdK("ploy","I used to think grown-ups weren't scared of anything. Then I grew up… and found out they are. They just have nobody to tell."),
   kdK("rin","I once promised myself that when I grew up I'd eat ice cream before dinner every day. …I haven't done it even once."),
   kdK("mali","I always wished somebody would ask me if I was tired. …Today somebody did."),
   kdK("fah","I just wanted somebody to find me. And today somebody did."),
   ...(fvIn(G,"pailin")?[kdN("Pailin sits down until her eyes are level with Ploy's."),{n:"pailin",l:"casual",f:"sad",t:"When you were really seven, all I did was train. I only remember that there was a little girl who kept running after me."},kdK("ploy","I did chase you. You were just too fast."),{n:"pailin",l:"casual",t:"…I run slower now. Come and walk beside me."},kdN("A small hand reaches out and takes hold of Pailin's little finger, without a word.")]:[]),
   kdK("kati","What about you, Manager? What did you want to be when you were seven?"),
   {choice:[{t:"“A fighter.”",then:[kdK("kati","Then you almost made it! You've got five fighters now!")]},{t:"“A dinosaur.”",then:[kdK("fah","Aw, Kru Daeng already took that one."),kdC("…I'll lend it to you.")]},{t:"“I don't remember.”",nk:1,then:[kdK("mali","That's all right~ I think that child still remembers. They're just waiting for somebody to ask.")]}]},
   kdN("The last line of sunlight rests on the camp's roof."),
   kdK("kati","Then let's promise. When we grow up, we're not allowed to forget today!"),
   kdN("Kati holds out her little finger. Four more hook on until they are one big knot, and nobody can tell whose finger is whose."),
   kdC("Ready… one… two… whoa—!"),
   kdN("Kru Daeng trips over his own tail, rolls over three times and stops right in front of the children. The air leaks out of the suit in one very long note and ends with a “prrt”."),
   kdN("All five laugh at once. Nobody counted. Nobody tried. Beside the lens, all five lights turn green."),
   kdSh(),kdN("Click.",{cg:"ssr_kidday"}),
   kdN("The pink smoke slowly clears. This time the gloves fit again.",{show:[]}),
   {n:"kati",f:"flustered",l:"train",relook:1,t:"…We're back. I'm the right size again."},
   {n:"rin",f:"happy",l:"train",relook:1,t:"Everyone's here. …How strange. I didn't write down a single page, and I remember all of it."},
   {n:"fah",f:"happy",l:"train",relook:1,t:"I remember too! Hey, who wants to keep playing hide-and-seek?"},
   {n:"ploy",f:"pout",l:"train",relook:1,t:"Fah, we're grown up now— …Who's the seeker?"},
   {n:"mali",f:"happy",l:"train",relook:1,t:"I'll sit down for a bit first~ I'm tired today."},
   kdN("It is the first time she has said the word “tired” so easily. Everyone shuffles over to make room for her in the middle."),
   kdN("That night Rin develops the film and hangs it in the kitchen. Everyone crowds around to watch the picture slowly come clear."),
   {n:"rin",f:"surprised",l:"train",t:"Wait a moment. …There are four children in the back row. But only three of the village children were still here this evening."},
   {n:"kati",f:"surprised",l:"train",t:"Who's this one, with the biggest smile? Standing right here… Wait, that's where you were standing."},
   kdN("Kru Daeng picks up the photo and looks at it closely for a very long time.",{cg:"ssr_kidday"}),
   {n:"coach",t:"One Children's Day, Chai was taking the group photo. One child refused to get in the picture, stood there with folded arms and said, “I'm grown up. No photos.” …Seven years old, at the time."},
   {n:"coach",t:"Chai laughed, and put the last two frames away. He said that one day that child would want to come back and be in the picture."},
   kdN("Under the bottom of the wooden box is one more slip of paper that nobody noticed this morning."),
   kdN("“To my grandchild: on days when being grown up wears you out, stop by and play with this child for a while. They never went anywhere. They're always waiting at the camp. — Grandpa”"),
   kdN("For a while nobody in the kitchen speaks. Mali slides a chair over for you, then sits down beside it."),
   {choice:[{t:"“…Let me see the photo again.”",then:[{n:"kati",f:"happy",l:"train",t:"Of course. Look as long as you like. I'm in no hurry."}]},{t:"“So who was the seeker again? In hide-and-seek, I mean.”",then:[{n:"fah",f:"happy",l:"train",t:"You're playing!! Everybody, the manager's playing!"},{n:"ploy",f:"happy",l:"train",t:"…Then I'll count all the way to a hundred. So you can hide properly."}]}]},
   kdN("The photo hangs on the dining-hall wall: five seven-year-olds, one dinosaur, and one more child who finally agreed to be in the picture."),
   {n:"mali",f:"playful",l:"train",t:"By the way… does that dinosaur suit come in our size, Kru~?"},
   {n:"coach",t:"…The shop gives a discount if you rent five."}]}}});
