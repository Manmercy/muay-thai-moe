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
const kdBal=(x,k,X,Y,w,o)=>{const im=img("kid_balloons.webp");if(!im.complete||!im.naturalWidth)return;const q=im.naturalWidth/4,c=k<0?3:KD_B[k][1],r=k<0?1:KD_B[k][2];o=o||{};x.save();x.translate(X,Y);if(o.r)x.rotate(o.r);x.scale(o.sx||1,o.sy||1);x.imageSmoothingEnabled=true;x.drawImage(im,c*q,r*q,q,q,-w/2,-w*(o.ay==null?1:o.ay),w,w);x.restore();};

/* ---------- 1) the balloon pump: hold the right shape, let go when it fills the ring ---------- */
const KDB=fxGame("fxkid1",{name:"My Balloon, Please",song:"rm_kid",go:"Blow!",need:[28,65,115],win:"Every kid in the district has a balloon!",ok:"The kids are all smiles",lose:"Out of air. Try again!",outT:2.2,T0:42,fg:[.12,.05,.16],cut:i=>i+"_kid.webp",sheet:i=>i+"_kid_sheet.webp",rv:["Auntie Taew",240],
 tw:[{id:"giant",n:"Kru Daeng Wants One Too",s:"The giant dino comes more often"},{id:"forget",n:"Forgetful Kids",s:"Look quickly, or they forget what they asked for"},{id:"run",n:"Naughty Balloons",s:"They slip away a lot. Grab them!"}],
 say:{w:[["fah","The giant dino floated away. Kru Daeng is still holding on."],["mali","All given away~ Only string is left, so I braided it for the dinosaur."]],o:[["rin","One balloon takes two seconds of air. I wrote it down."],["kati","I can blow them up with my mouth! …I just need to sit down for a bit."]],l:[["ploy","Quite a few popped. That wasn't me."],["kati","The pop is even more fun than the balloon!"]]},img:["kid_balloons.webp","bg_kidday.webp","ch_show_sheet.webp","coach_dino_sheet.webp",...THAI_IDS.map(i=>i+"_kid_sheet.webp")]});
fvAdd(KDB,{T:42,
 tip:()=>"<b>Hold</b> the balloon the child asks for, <b>let go</b> when it fills the ring<br>If one gets away, tap it!",
 hud(){const S=this.st;RMK.hud(this,`<span class="sp fxtm"><b id="kdT" style="width:100%"></b></span><b class="fxsc" id="kdS">${Math.round(S.sc||0)}</b>`);},
 keys(){RMK.ctl(this,this.st.ks.map((k,i)=>`<button class="btn" data-kd="${i}" aria-label="${KD_B[k][0]}">${KD_BI(k)}</button>`).join(""));RMK.q(this,".rmctl").classList.add("fx4");},
 start(){const a=[0,1,2,3,4,5,6].sort(()=>Math.random()-.5).slice(0,4);Object.assign(this.st,{ks:a,c:0,n:0,b:null,fly:[],up:[],run:null,g:null,last:-1,lw:-1,fell:0,hop:0,tk:0});this.next();},
 next(){const S=this.st;let w;do{w=S.ks[Math.floor(Math.random()*4)];}while(w===S.lw&&Math.random()<.75);let q;do{q=Math.floor(Math.random()*KD_Q.length);}while(q===S.last);S.last=q;S.lw=w;S.cu={q:KD_Q[q],w,t:0,no:0};},
 add(n,q){const S=this.st;S.sc+=this.pts(n);this.feed(q);S.N[q]=(S.N[q]||0)+1;const e=document.getElementById("kdS");if(e)e.textContent=Math.round(S.sc);},
 key(k){const S=this.st;if(S.g){this.beat();return;}if(S.run&&S.ks[+k]===S.run.k){this.grab();return;}if(S.b||!S.cu)return;S.b={k:S.ks[+k],s:.2,t:0};S.tk=0;RMK.sfx("tick");},
 touch(X,Y){const S=this.st;if(S.g){this.beat();return;}const r=S.run;if(r&&Math.hypot(X-r.x,Y-(r.y-r.w*.5))<r.w*.85+18)this.grab();},
 grab(){const S=this.st,r=S.run;if(!r)return;S.run=null;S.hop=.5;this.add(3,"p");RMK.pop(this,r.x,r.y-r.w,"Caught it!","p big");RMK.sfx("whrise7");RMK.burst(S,r.x,r.y-r.w*.5,18,["#ffd34d","#fff3b8","#ff9ac0"],220,380,.6,6);S.up.push({k:r.k,x:r.x,y:r.y,w:r.w,q:r.q,t:0});},
 up(){const S=this.st,b=S.b;if(!b||S.g)return;S.b=null;const W=S.W,H=S.H,X=S.px,Y=S.py,wb=S.bw*b.s,d=b.s-.9;
  if(b.k!==S.cu.w){S.c=0;S.cu.no=.6;this.feed("m");S.fly.push({k:b.k,x:X,y:Y,w:wb,a:-1.6,t:0});RMK.sfx("fvfft");RMK.pop(this,S.kx,H*.42,"Not that one!","m");return;}
  const fw=S.fv>0?2:1,q=Math.abs(d)<.055*fw?"p":Math.abs(d)<.13*fw?"g":"m";if(fw>1)for(let i=0;i<3;i++)S.up.push({k:Math.floor(Math.random()*7),x:W*(.12+Math.random()*.76),y:H*(.95+i*.06),w:S.bw*(.3+Math.random()*.2),t:-i*.08,solo:1});if(q==="p")S.c++;else S.c=0;this.add(q==="p"?3+Math.min(3,Math.floor(S.c/3)):q==="g"?2:1,q);RMK.sfx("fvtie");if(q==="p")RMK.sfx("whrise"+Math.min(8,S.c));
  RMK.pop(this,X,Y-S.bw*.75,q==="p"?(S.c>2?`Just right ×${S.c}`:"Just right!"):q==="g"?"Nice":d<0?"A bit tiny":"Too tight",q);RMK.burst(S,X,Y-S.bw*.5,q==="p"?16:6,["#ffd34d","#ff9ac0","#9be0ff","#fff"],200,300,.6,6);S.n++;
  /* now and then a perfect one slips out of the child's hand */
  if(q==="p"&&!S.run&&S.n>(this.is("run")?0:2)&&Math.random()<(this.is("run")?.7:.24)){S.run={k:b.k,x:S.kx,y:H*.62,w:wb*.62,t:0,vx:(Math.random()<.5?-1:1)*W*.12+W*.08,q:S.cu.q};RMK.pop(this,S.kx,H*.34,"It's getting away!","g");}
  else S.up.push({k:b.k,x:S.kx,y:H*.9,w:wb*.62,q:S.cu.q,t:0});
  if(S.n%(this.is("giant")?4:7)===0){S.cu=null;S.g={i:0,t:0,ok:0,w:.36};RMK.pop(this,W/2,H*.24,"Giant dino! Tap on the ring","p big");RMK.sfx("rgrush");}else this.next();},
 beat(){const S=this.st,g=S.g;if(!g||g.cd>0||g.end)return;const u=g.t/.78,d=Math.abs(u-1),q=d<.11?"p":d<.24?"g":"m";g.cd=.22;g.i++;g.t=-.18;if(q!=="m"){g.ok++;g.w+=.21;}RMK.pop(this,S.W/2,S.H*.3,q==="p"?"PFFF!":q==="g"?"Pfff":"Leaking",q==="p"?"p big":q);RMK.sfx(q==="m"?"fvfft":"fvgiant");if(q!=="m")RMK.sfx("whrise"+(3+g.i));
  if(g.i>=3)g.end=.001;},
 step(dt,now){const S=this.st;this.frame(dt);const W=S.W,H=S.H;S.px=W*(W>H*1.2?.52:.55);S.py=H*.9-Math.min(54,H*.1);S.bw=Math.min(W*.5,H*.46);S.kx=W*(W>H*1.2?.3:.2);S.fell=Math.max(0,S.fell-dt);S.hop=Math.max(0,(S.hop||0)-dt);
  for(const f of S.fly||[]){f.t+=dt;f.a+=(Math.random()-.5)*26*dt+dt*3;f.x+=Math.cos(f.a)*420*dt;f.y+=Math.sin(f.a)*420*dt;f.w*=1-dt*1.15;f.x=Math.max(20,Math.min(W-20,f.x));f.y=Math.max(40,Math.min(H-10,f.y));if(Math.random()<.5)S.P.push({x:f.x,y:f.y,vx:0,vy:0,g:-20,l:.4,t:0,c:"#fff",s:5});}S.fly=(S.fly||[]).filter(f=>f.t<1.1);
  for(const u of S.up||[]){u.t+=dt;}S.up=(S.up||[]).filter(u=>u.t<1.5);
  if(S.phase!=="play")return;
  const left=this.T-S.t,b=document.getElementById("kdT");if(b){b.style.width=Math.max(0,left/this.T*100)+"%";b.parentNode.classList.toggle("lo",left<8);}if(left<8)RMU.last();
  if(S.cu){S.cu.t+=dt;S.cu.no=Math.max(0,S.cu.no-dt);}
  if(S.b){S.b.t+=dt;S.b.s+=dt*Math.min(1.12,.66+S.n*.022)*(S.fv>0?1.25:1);S.tk-=dt;if(S.tk<=0){S.tk=.1;FXG.bs=S.b.s;RMK.sfx("fvblow");}
   if(S.b.s>=(S.fv>0?1.2:1.13)){S.b=null;S.hold=null;S.c=0;this.feed("m");S.fell=1.1;RMK.pop(this,S.px,S.py-S.bw*.6,"POP!!","m");RMK.sfx("fvpop");RMK.burst(S,S.px,S.py-S.bw*.5,34,["#ff5a6a","#ffd34d","#6ab8ff","#7dd89a"],420,500,.8,9);RMK.stop(this,70);}}
  if(S.run){const r=S.run;r.t+=dt;r.y-=H*.24*dt;r.x+=r.vx*dt+Math.sin(r.t*6)*40*dt;if(r.y<-10){S.run=null;}}
  if(S.g){const g=S.g;g.cd=Math.max(0,(g.cd||0)-dt);if(g.end){g.end+=dt;if(g.end>1.5){this.add(g.ok*3,"g");S.g=null;this.next();}}else{g.t+=dt;if(g.t>1.15){g.i++;g.t=-.12;RMK.pop(this,W/2,H*.3,"Too late","m");RMK.sfx("fvfft");if(g.i>=3)g.end=.001;}}}
  if(left<=0&&!S.g){S.b=null;this.over();}},
 last(){const S=this.st;S.all=Array.from({length:18},(_,i)=>({k:i%7,x:Math.random()*S.W,y:S.H*(1+Math.random()*.7),v:S.H*(.5+Math.random()*.4),w:S.bw*(.3+Math.random()*.25),p:Math.random()*6}));},
 paint(x,W,H,now){const S=this.st,wide=W>H*1.2;if(!RMK.cover(x,"bg_kidday.webp",0,0,W,H,.5,.72))RMK.grad(x,0,0,W,H,"#6ab0e0","#c89a68");const gy=H*.93,ch=Math.min(H*.3,W*.42,190);
  /* Kru Daeng, in rubber */
  const dx=W*(wide?.78:.86),dh=ch*1.2,gg=S.g&&S.g.end&&S.g.ok>1?Math.min(1,S.g.end/1.4):0;if(!gg){fvSh(x,dx,gy,dh*.45);if(S.fell>0)fvS(x,"coach_dino_sheet.webp",4,S.fell>.9?1:S.fell>.3?2:3,dx,gy,dh,{f:1});else fvS(x,"coach_dino_sheet.webp",S.b?3:0,Math.floor(now/(S.b?120:300)),dx,gy-Math.abs(Math.sin(now/230))*(S.c>2?14:4),dh,{f:1});}
  /* the pump: a wooden box, a plunger that works while the key is down */
  if(S.px){const X=S.px,Y=S.py,pd=S.b?Math.abs(Math.sin(now/70))*14:0;fvSh(x,X,gy,74);fvR(x,X-32,Y+18,64,gy-Y-18,"#0d0818");fvR(x,X-29,Y+21,58,gy-Y-24,"#c8483a");fvR(x,X-29,Y+21,58,7,"#ff8a6a");fvR(x,X-29,gy-12,58,6,"#7a2418");fvR(x,X-6,Y-4,12,24,"#0d0818");fvR(x,X-3,Y-2,6,22,"#d8d8e8");fvR(x,X+14,Y-6+pd,8,26-pd,"#0d0818");fvR(x,X+4,Y-14+pd,28,10,"#0d0818");fvR(x,X+6,Y-12+pd,24,6,"#ffd34d");
   if(!S.g&&S.phase==="play"){/* the ring to fill */const w=S.bw*.9,cy=Y-w*.6,R=w*.42,n=22,sp=S.b?now/500:0,near=S.b&&Math.abs(S.b.s-.9)<(S.fv>0?.11:.055);for(let i=0;i<n;i++){const a=i/n*6.283+sp;const s=near?11:8;fvR(x,X+Math.cos(a)*R-s/2-1,cy+Math.sin(a)*R-s/2-1,s+2,s+2,"#120c22");fvR(x,X+Math.cos(a)*R-s/2,cy+Math.sin(a)*R-s/2,s,s,near?"#ffd34d":"#fff");}}
   if(S.b){const j=S.b.s>1?Math.sin(now/18)*4:0;kdBal(x,S.b.k,X+j,Y+S.bw*.02,S.bw*S.b.s,{sx:1+Math.sin(now/60)*.02,sy:1-Math.sin(now/60)*.02});}
   if(S.g){const g=S.g,w=S.bw*1.5*g.w,ly=g.end&&g.ok>1?-H*1.1*Math.pow(Math.max(0,g.end-.35),2):0;if(gg)fvS(x,"coach_dino_sheet.webp",4,1+Math.floor(now/120)%2,X+Math.sin(now/200)*10,Y+dh*.55+ly,dh,{});kdBal(x,-1,X,Y+ly,w,{r:Math.sin(now/160)*.05});
    if(!g.end){const u=fvE.cl(g.t/.78),R=w*.44,k=R*(2.3-1.3*u),cy=Y-w*.55;for(const [rr,c,s] of [[R,"#ffd34d",7],[k,Math.abs(g.t/.78-1)<.11?"#fff":"#ff9ac0",9]])for(let i=0;i<26;i++){const a=i/26*6.283;fvR(x,X+Math.cos(a)*rr-s/2-1,cy+Math.sin(a)*rr-s/2-1,s+2,s+2,"#120c22");fvR(x,X+Math.cos(a)*rr-s/2,cy+Math.sin(a)*rr-s/2,s,s,c);}}}}
  /* the happy ones are lifted off their feet a little and drift away */
  for(const u of S.up||[]){const k=fvE.cl(u.t/1.5),X=u.x+Math.sin(u.t*5)*8-W*.1*k,Y=(u.y||gy)-H*1.05*k*k-H*.05*k;if(u.t<0)continue;if(!u.solo)kdS(x,u.q,"win",now,X,Y,ch*.92,{r:Math.sin(now/180)*.08});kdBal(x,u.k,X+ch*.14,Y-ch*.5,u.w,{r:Math.sin(now/240)*.1});}
  /* the child whose turn it is */
  const c=S.cu;if(c){const u=fvE.out(fvE.cl(c.t/.28)),X=S.kx-(1-u)*W*.3,sh=c.no>0?Math.sin(now/28)*6:0,hp=S.b&&S.b.k===c.w?Math.abs(Math.sin(now/90))*10:0;fvSh(x,X,gy,ch*.42);kdS(x,c.q,u<1?"walk":"idle",now,X+sh,gy-hp,ch,{});
   if(u>.6){const bw=Math.min(78,W*.21),by=gy-ch*.98-bw*.5,p=S.b&&S.b.k===c.w?1.1:1+Math.sin(now/200)*.03,z=bw*p;fvR(x,X-z/2-4,by-z/2-4,z+8,z+8,"#120c22");fvR(x,X-z/2,by-z/2,z,z,c.no>0?"#ffc2c2":"#fff");fvR(x,X-7,by+z/2,14,8,"#120c22");fvR(x,X-4,by+z/2-1,8,7,c.no>0?"#ffc2c2":"#fff");if(this.is("forget")&&c.t>1.15&&!(c.no>0))fvT(x,"?",X,by+z*.2,z*.62,"#ff7a2a");else kdBal(x,c.w,X,by+z*.46,z*.92);}}
  if(S.run){const r=S.run,bl=Math.floor(now/90)%2;kdBal(x,r.k,r.x,r.y,r.w,{r:Math.sin(now/150)*.16});const R=r.w*.62;for(let i=0;i<4;i++){const sx=i%2?1:-1,sy=i<2?1:-1,cx=r.x+sx*R,cy=r.y-r.w*.55+sy*R;fvR(x,cx-(sx>0?14:0),cy-2,14,5,bl?"#ffd34d":"#fff");fvR(x,cx-2,cy-(sy>0?14:0),5,14,bl?"#ffd34d":"#fff");}}
  for(const f of S.fly||[])kdBal(x,f.k,f.x,f.y,f.w,{r:f.a+1.57,ay:.6});
  if(S.all){for(const a of S.all){a.y-=a.v*(S.dt||.016);kdBal(x,a.k,a.x+Math.sin(now/300+a.p)*12,a.y,a.w,{r:Math.sin(now/260+a.p)*.12});}fvRain(S,x,W,H,S.dt||.016,40,["#ffd34d","#ff9ac0","#9be0ff","#7dd89a","#fff"]);}
  RMK.parts(S,x,S.dt||.016);}});

/* ---------- 2) the tiny Muay Thai show: Kru Daeng drums a bar on his pad, the children answer it on the same beats ---------- */
const KD_PH=[["Wai khru",1,1,[[0,4],[0,2,4]]],["Crocodile Sweeps Its Tail",2,4,[[0,3,6],[0,2,3,6]]],["Hanuman Presents the Ring",3,3,[[0,1,4,6],[0,2,3,4,6]]],["Breaking the Elephant's Trunk",4,4,[[0,3,4,6,7],[0,2,3,4,6,7]]]];
/* every round draws its own two bars for each move; the last bar always ends on the last step, for the tail kick */
const KD_PL=[[[0,4],[0,2,4],[0,4,6],[0,4,5]],[[0,3,6],[0,2,3,6],[0,3,4,6],[0,1,4,6]],[[0,1,4,6],[0,2,3,4,6],[0,3,4,7],[0,1,2,4,6]],[[0,3,4,6,7],[0,2,3,4,6,7],[0,1,3,4,6,7],[0,2,4,5,6,7]]],
 KD_PN=[[[0,3],[0,3,4]],[[0,3,5],[0,3,5,6]],[[0,1,3,4,6],[0,3,4,6,7]],[[0,1,3,5,6,7],[0,1,2,3,5,6,7]]];
const KD_E=.262;/* an eighth */const KD_LD=scP("c5 . e5 . g5 . e5 . | a5 . g5 e5 d5 . . . | c5 . e5 . g5 . a5 . | g5 . e5 d5 c5 . . . | a5 . a5 g5 e5 . g5 . | a5 . c6 a5 g5 . . . | e5 . g5 . a5 . g5 e5 | d5 . e5 . c5 . . ."),KD_CH="C Am F G Am F C G".split(" ").map(c=>FM_CH[c]);
const KDS=fxGame("fxkid2",{name:"Tiny Muay Thai Show",song:null,go:"Hear the drum!",ask:"Who leads the line?",leads:THAI_IDS,face:k=>k+"_kid_sheet.webp",need:[22,42,62],win:"Seven-year-olds beat the dinosaur!",ok:"A standing ovation",lose:"The whole row fell over, and the crowd loved it",outT:3.6,nofz:1,fd:8.4,fg:[.1,.05,.12],cut:i=>i+"_kid.webp",rv:["Kru Daeng",105],
 tw:[{id:"fast",n:"Quick-Handed Drum",s:"Everything is faster"},{id:"dark",n:"Lights Out",s:"No marks to look at when you answer. Ears only"},{id:"new",n:"Kru Daeng's New Moves",s:"Every bar has a stranger rhythm"}],
 say:{w:[["kati","Kru Daeng rolled all the way to the somtam stall!"],["rin","The dinosaurs have gone extinct again."]],o:[["mali","The granny in the front row clapped until her false teeth came out~"],["fah","I slept through one part and was still on the beat."]],l:[["ploy","Somebody stepped the wrong way. …Fine, it was me."],["kati","We all fell at the same time. That still counts as together!"]]},img:["bg_kidstage.webp","ch_show_sheet.webp","coach_dino_sheet.webp",...THAI_IDS.map(i=>i+"_kid_sheet.webp")]});
fvAdd(KDS,{
 tip:()=>"<b>Listen</b> to Kru Daeng's pad for one bar, then <b>tap back</b> in the same places",
 hud(){const S=this.st;RMK.hud(this,`<span class="sp"><b id="kdN">${S.phase==="play"?"Hear the drum":"Children's Day show"}</b></span><b class="fxsc" id="kdS">${Math.round(S.sc||0)}</b>`);},
 keys(){RMK.ctl(this,`<button class="btn primary" data-kd="0">Hup!</button>`);},
 start(){const pk=(p,n)=>{const a=Math.floor(Math.random()*p.length);let b=a;while(b===a)b=Math.floor(Math.random()*p.length);return [p[a],p[b]].sort((x,y)=>x.length-y.length);},fr=!this.st.tw&&!this.st.nr;this.st.E=KD_E*(this.is("fast")?.86:1);this.st.ph=KD_PH.map((q,i)=>[q[0],q[1],q[2],fr?q[3]:this.is("new")?KD_PN[i]:pk(KD_PL[i])]);Object.assign(this.st,{e:-9,bar:-1,no:[],c:0,mv:0,fl:null,oops:0,dx:0,dh:0,end:0,pz2:0});},
 touch(){this.key("0");},
 /* bar 0 counts in; then for every pattern one bar of listening and one of answering */
 at(t){const KD_E=this.st.E||.262,b=Math.floor(t/(KD_E*8)),k=b-1,p=k<0?-1:k>>2;return {b,k,p,s:k<0?0:(k>>1)&1,ans:k>=0&&!!(k&1),u:t/(KD_E*8)-b};},
 key(){const S=this.st,KD_E=S.E,KD_PH=S.ph,A=this.at(S.t+.0),L=KD_E*8;/* a tap a hair before the bar belongs to it */const near=(b,ds)=>{const k=b-1;if(k<0||!(k&1))return null;const P=KD_PH[k>>2];if(!P)return null;let best=null;P[3][(k>>1)&1].forEach((n,i)=>{const d=S.t-(b*L+n*KD_E);if(S.no[b+"_"+i]==null&&Math.abs(d)<.17&&(!best||Math.abs(d)<Math.abs(best.d)))best={b,i,d,n};});return best;};
  const h=near(A.b)||near(A.b+1);S.dh=.12;fvPlay((D,t)=>{SV.tum(D,t,.5);SV.wood(D,t,.12,1);});
  if(!h){if(A.ans||A.p<0){S.c=0;S.oops=.5;if(A.ans){S.sc=Math.max(0,S.sc-1);this.feed("m");RMK.pop(this,S.W*.36,S.H*.42,"Oops!","m");}}this.hud2();return;}
  const q=Math.abs(h.d)<.075?"p":"g";S.no[h.b+"_"+h.i]=q;S.c++;S.sc+=this.pts(q==="p"?2:1);this.feed(q);S.N[q]++;S.mv=.24;S.dx=.18;RMK.sfx("whrise"+Math.min(8,S.c>>1));fvPlay((D,t)=>SV.chap(D,t,.22));RMK.pop(this,S.W*(.24+Math.random()*.3),S.H*.4,q==="p"?(S.c>4?`Spot on ×${S.c}`:"Perfect!"):"Sure",q);RMK.burst(S,S.W*.74,S.H*.68,q==="p"?14:6,["#ffd34d","#fff3b8","#7dd89a"],220,420,.5,6);
  const P=KD_PH[(h.b-1)>>2],pt=P[3][((h.b-1)>>1)&1];if(h.b===16&&h.i===pt.length-1&&h.n===7)S.fin=1;this.hud2();},
 hud2(){const e=document.getElementById("kdS");if(e)e.textContent=Math.round(this.st.sc);},
 step(dt,now){const S=this.st,KD_E=S.E||.262,KD_PH=S.ph||[];this.frame(dt);S.mv=Math.max(0,(S.mv||0)-dt);S.oops=Math.max(0,(S.oops||0)-dt);S.dx=Math.max(0,(S.dx||0)-dt);S.dh=Math.max(0,(S.dh||0)-dt);if(S.phase!=="play")return;
  const e=Math.floor(S.t/KD_E);if(e!==S.e){S.e=e;const A=this.at(e*KD_E+.01),s=((e%8)+8)%8,P=A.p>=0?KD_PH[A.p]:null,hit=P&&!A.ans&&P[3][A.s].includes(s),b=Math.max(0,A.b-1),c=KD_CH[b%8],m=KD_LD[b%8][s];
    if(A.b<=16)fvPlay((D,t)=>{if(A.p<0){if(s%2===0)SV.wood(D,t,.2,s===0);return;}if(s===0||s===4)SV.bas(D,t,c[0]+(s?7:0),.26,KD_E*2);if(s%2)SV.shk(D,t,.05);if(s===2||s===6)c.slice(1).forEach(k=>SV.piz(D,t,k,.05));if(hit){SV.tum(D,t,.6);SV.kick(D,t,.4);SV.chap(D,t,.16);}
     /* the tune grows with the row of hits: bells after four, the pi after ten */
     if(m){SV.mal(D,t,m[0],A.ans?.13:.07);if(S.c>4)SV.bell(D,t,m[0]+12,.035);if(S.c>10)SV.reed(D,t,m[0],.07,Math.max(.14,m[1]*KD_E*.9));}});
    if(hit){S.dh=.2;S.dr=1;}
    if(s===0){const n=document.getElementById("kdN");if(n)n.textContent=A.p<0?"Three, two, one":!P?"":A.ans?"Answer!":`Listen · ${P[0]}`;if(P&&!A.ans&&A.s===0){RMK.pop(this,S.W/2,S.H*.33,P[0]+"!","p big");RMK.sfx("rgcrowd");}S.dr=0;RMU.H=0;}
    /* a beat that went by unanswered: one of them stumbles, and it is funny */
    if(P){}}
  const L=KD_E*8,A=this.at(S.t);if(A.ans&&A.p>=0&&A.p<4)KD_PH[A.p][3][A.s].forEach((n,i)=>{const k=A.b+"_"+i;if(S.no[k]==null&&S.t-(A.b*L+n*KD_E)>.17){S.no[k]="m";S.N.m++;S.c=0;S.oops=.5;this.feed("m");}});
  if(S.t>L*17+.12){this.over();}},
 last(){const S=this.st;S.boom=0;RMK.sfx("fvfft");RMK.sfx("fvgiant");},
 paint(x,W,H,now){const S=this.st,KD_E=S.E||.262,PH=S.ph||KD_PH,wide=W>H*1.2;if(!RMK.cover(x,"bg_kidstage.webp",0,0,W,H,wide?.5:.56,.62))RMK.grad(x,0,0,W,H,"#8a5ab0","#3a2050");const gy=H*.87,kh=Math.min(H*.34,W*.44,230),A=this.at(S.phase==="play"?S.t:0),P=PH[Math.max(0,Math.min(3,A.p))],pl=S.phase==="play",o=S.phase==="out"||S.phase==="end"?S.phase==="end"?9:S.out:-1;
  const cx=wide?W*.4:W*.31,sp=wide?kh*.62:W*.15;
  /* the lights swing with the beat */
  if(!RMK.calm()&&pl)for(let i=0;i<4;i++){x.save();x.globalAlpha=.1+.06*(i===(S.e&3));x.fillStyle=["#ff7ab0","#ffd34d","#7ac0ff","#8fe08a"][i];const X=W*(.2+i*.2),sw=Math.sin(now/500+i)*W*.1;x.beginPath();x.moveTo(X-6,0);x.lineTo(X+6,0);x.lineTo(X+sw+W*.13,gy);x.lineTo(X+sw-W*.13,gy);x.fill();x.restore();}
  /* the big dinosaur */
  const dh=kh*(wide?1.5:1.32);let X=W*(wide?.72:.81)-(o<0?0:0)+(S.dx>0?Math.sin(S.dx*50)*6+8:0);
  if(o>=0){const u=fvE.cl(o/2.2);if(o<.25)fvS(x,"coach_dino_sheet.webp",4,0,X,gy,dh,{f:1});else if(o<2.2&&S.star){const q=(o-.25)/1.95,rx=X-Math.sin(q*3.14)*W*.62;fvSh(x,rx,gy,dh*.4);x.save();x.translate(rx,gy-dh*.3);x.rotate(-q*18.85);drawFrame(x,img("coach_dino_sheet.webp"),4,2,0,dh*.3,dh,false,1);x.restore();if(Math.random()<.6)S.P.push({x:rx,y:gy-6,vx:(Math.random()-.5)*60,vy:-40,g:60,l:.5,t:0,c:"#fff",s:7});}
   else{const c=S.star?Math.min(3,Math.floor((o-2.2)*5)):0;fvSh(x,X,gy,dh*.45);fvS(x,"coach_dino_sheet.webp",S.star?5:0,S.star?c:Math.floor(now/300),X,gy,dh,{f:1});}}
  else{fvSh(x,X,gy,dh*.45);fvS(x,"coach_dino_sheet.webp",S.dh>0&&pl&&!A.ans?3:S.dx>0?1:0,S.dh>0&&!A.ans?(S.dh>.1?2:1):Math.floor(now/260),X,gy-(pl?Math.abs(Math.sin(S.t/KD_E*1.5708))*5:0),dh,{f:1});}
  /* three children of the village behind, the leader in front; while they listen they sway, when they answer they move together */
  const act=S.mv>0,jump=act?Math.sin(S.mv/.24*3.14)*kh*.16:0,oh=o>=0&&S.star;
  for(let i=0;i<3;i++){const kx=cx+(i-1)*sp*1.25,bad=S.oops>0&&i===(S.N&&S.N.m||0)%3,r=bad?Math.sin(S.oops*24)*.5:0,row=oh?5:act?P[1]:pl&&!A.ans?0:pl?0:0;fvSh(x,kx,gy-kh*.1,kh*.32);fvS(x,"ch_show_sheet.webp",row,i+(i>1?1:0),kx,gy-kh*.1-(bad?0:jump)-(oh?Math.abs(Math.sin(now/130+i))*18:pl?Math.abs(Math.sin(S.t/KD_E*1.5708+i))*4:0),kh*.78,{r});}
  const ls=(S.lead||"kati")+"_kid_sheet.webp",lr=oh?5:act?P[2]:pl&&A.ans?1:0;fvSh(x,cx,gy+4,kh*.4);fvS(x,ls,lr,act?(S.mv>.14?1:2):Math.floor(now/(oh?170:260)),cx,gy+4-jump*1.1-(oh?Math.abs(Math.sin(now/140))*16:0),kh*1.05,{});
  /* the row of eight: where the drum fell, and where the children are now */
  if(pl&&this.is("dark")&&A.ans){x.save();x.fillStyle="rgba(8,4,18,.6)";x.fillRect(0,0,W,H);x.restore();fvS(x,ls,lr,act?(S.mv>.14?1:2):Math.floor(now/260),cx,gy+4-jump*1.1,kh*1.05,{});}
  if(pl&&A.p>=-1){const bw=Math.min((W-28)/8,54),x0=W/2-bw*4,y=Math.max(12,H*.05),pt=A.p>=0&&A.p<4?P[3][A.s]:[],cur=A.u*8;fvR(x,x0-6,y-6,bw*8+12,bw+12,"#0d0818");fvR(x,x0-3,y-3,bw*8+6,bw+6,A.ans?"#ffd34d":"#7a66b8");
   for(let i=0;i<8;i++){const X=x0+i*bw,j=pt.indexOf(i),on=j>=0&&(A.ans||cur>=i),st=A.ans&&j>=0?S.no[A.b+"_"+j]:null;fvR(x,X+1,y,bw-2,bw,i%2?"#241a3d":"#2f2350");if(on){const s=bw*.62;if(A.ans&&!st&&this.is("dark"))continue;const k=!A.ans&&cur-i<.6?1.25:1,z=s*k,c=st==="p"?"#ffd34d":st==="g"?"#8fe08a":st==="m"?"#6a5a80":A.ans?"#fff":"#ff8a6a";fvR(x,X+bw/2-z/2,y+bw/2-z/2,z,z,"#0d0818");fvR(x,X+bw/2-z/2+3,y+bw/2-z/2+3,z-6,z-6,c);fvR(x,X+bw/2-z/2+3,y+bw/2-z/2+3,z-6,4,"#ffffff88");}}
   if(A.p>=0||A.p<0){const X=x0+cur*bw;fvR(x,X-4,y-12,9,bw+24,"#0d0818");fvR(x,X-2,y-10,5,bw+20,A.ans?"#fff":"#ff8a6a");}
   fvT(x,A.p<0?"Get ready":A.ans?"Kids answer":"Kru Daeng drums",W/2,y+bw+30,17,A.ans?"#ffe9b0":"#ffc0a8");}
  if(oh)fvRain(S,x,W,H,S.dt||.016,60,["#ffd34d","#ff9ac0","#9be0ff","#7dd89a","#fff"]);RMK.parts(S,x,S.dt||.016);}});

/* ---------- the story ---------- */
const kdK=(id,t,f)=>({n:id,f:f||"happy",l:"kid",t}),kdA=(id,t,f)=>({n:id,f:f||"happy",l:"train",t}),kdN=(t,o)=>({n:"nar",t,...(o||{})}),kdC=t=>({n:"coach",l:"dino",t}),kdT=t=>({n:"npc",who:"Nang Tani",img:"tani_dino",t}),kdTw=t=>({n:"npc",who:"Auntie Taew",t});
const kdIn=(id,t)=>({n:id,f:"happy",l:"kid",relook:1,t});/* she changes into the child here and stays one */
const kdTani=G=>{try{return !!GHX.gnHas(G);}catch(e){return false;}};/* only for a camp that already knows her */
const kdSh=()=>({fx:()=>{RMK.sfx("fvshut");try{const f=document.createElement("div");f.className="kdfl";document.body.appendChild(f);setTimeout(()=>f.remove(),700);}catch(e){}}});
(()=>{const s=document.createElement("style");s.textContent=".kdfl{position:fixed;inset:0;z-index:9999;background:#fff;pointer-events:none;animation:kdfl .7s steps(7) forwards}@keyframes kdfl{to{opacity:0}}@media (prefers-reduced-motion:reduce){.kdfl{background:rgba(255,255,255,.4)}}";document.head.appendChild(s);})();
FXG.reg("kid",{song:"rm_kid",fit:"dino",fitn:id=>({kati:"Siamotyrannus",mali:"Phuwiangosaurus",rin:"Siamosaurus",ploy:"Kinnareemimus",fah:"Psittacosaurus"})[id]||"Dinosaur",
 band:G=>{const L=fevOf(G,"kid"),k=L&&L.seen.c?"dino":"kid";return [...THAI_IDS.filter(id=>G.F[id]).map(id=>({f:`${id}_${k}_sheet.webp`,h:k==="kid"?.86:1})),{f:"coach_dino_sheet.webp",h:1.2}];},
 track:[{at:3,t:"a dinosaur suit of your choice",pick:1,give:()=>({t:"Choose a dinosaur suit",img:"kati_dino.webp"})},{at:8,t:"✦20 and ฿2,000",give:(G,L)=>{fvCash(G,2000);fvDust(G,20);return {t:"✦ 20 and ฿2,000"};}},{at:13,t:"One more dinosaur suit",pick:1,give:()=>({t:"Choose one more dinosaur suit",img:"fah_dino.webp"})},{at:18,t:"✦40",give:G=>fvDust(G,40)},
  {at:24,t:"Dinosaur suits for all, and an SSR card",give:(G,L)=>{fvDress(G,L,THAI_IDS);L.pick=0;L.tani=1;return fvCardGive(G,"fev_kid");}}],
 acts:[{id:"bal",n:"My Balloon, Please",s:"Fill the ring exactly",img:"bg_kidday.webp",pos:"92% 60%",open:cb=>KDB.open(cb)},{id:"show",n:"Tiny Muay Thai Show",s:"Listen, then answer",img:"bg_kidstage.webp",pos:"50% 40%",open:cb=>KDS.open(cb)}],
 scenes:{
  a:{n:"Grandpa Chai's Camera",bg:"kidday",look:"train",steps:G=>[
   kdN("Children's Day. Sirichai Camp has opened its gate to every kid in the district. The sign at the entrance says \"Do not kick the coach\"."),
   {n:"coach",t:"Who added \"too hard\" to my sign?"},
   kdA("mali","That was me~ I thought it sounded warmer."),
   kdA("rin","Manager, there's a film camera in Grandpa Chai's box. Two shots left. A note on it says \"Children's Day only.\""),
   kdA("ploy","And if you use it on another day?","pout"),
   kdA("rin","The next line says \"Don't say I didn't warn you.\"","surprised"),
   kdA("kati","But today IS Children's Day! Come on, squeeze in!"),
   kdA("fah","Natural light is fine, you know. No need for the flash…"),
   kdSh(),kdN("Click.",{show:[]}),
   kdN("The pink smoke slowly thinned. Where five young women had been standing there were five seven-year-olds."),
   kdIn("kati","Why did the punching bag get taller?"),
   kdIn("ploy","Which of you is the grown-up here? ID, please."),
   kdIn("rin","I can write the whole alphabet now. …I've already written everything down, too."),
   kdIn("fah","Can I climb that tree? I'm climbing it."),
   kdIn("mali","Does this grown-up have snacks? If not, I'm going to cry. I'll count to three, okay? One… two…"),
   {choice:[{t:"\"Yes! There's some in the kitchen!\"",then:[kdK("mali","…Two and a half. All right. This grown-up passes.")]},{t:"\"Kru Daeng, help!\"",then:[kdK("mali","Told on us before we could.","pout"),kdK("ploy","Write it down, Rin. This one tells tales.")]}]},
   kdN("Kru Daeng vanished into the storeroom for five minutes. Then an inflatable dinosaur the size of a fridge walked out and hit the door frame."),
   kdC("…Kids like dinosaurs. I read it somewhere. Not a word."),
   ...(kdTani(G)?[kdT("I got one as well. The shop said a pair was cheaper. …Don't stare."),kdK("fah","That dinosaur can float!")]:[kdTw("I told you not to touch that camera, didn't I? One year Grandpa Chai was this size for three days."),kdK("fah","Three whole days? Nice.")]),
   kdK("rin","It says on the back: to change back, take one more photo while everybody is smiling at once. Really smiling. Fake ones don't count."),
   kdK("ploy","I don't smile for free.","pout"),
   kdN("One shot left, and five seven-year-olds who all have to be happy at once. A title fight would be easier.")]},
  b:{n:"Three in the Afternoon",at:8,bg:"kidday",look:"kid",steps:G=>[
   kdN("Three in the afternoon. Nap time, which means that nobody is asleep."),
   kdK("ploy","A spot in front of the fan, five baht. Next to the socket, eight.","happy"),
   kdK("kati","Two places, please! One for practising somersaults!"),
   kdK("ploy","No somersaults. Read rule four."),
   kdN("Ploy has not written rules one to three yet. She wrote rule four first, because she knew exactly what Kati would do."),
   kdK("fah","When I grow up I'm going to be the wind."),
   kdC("Wind? Rub some balm on your tummy."),
   kdK("fah","No! The wind! The one that goes everywhere! Dino Kru doesn't get it.","pout"),
   kdK("rin","I don't like it when the lights go out. So I count the boards on the ceiling. If they're all there, nothing has gone missing."),
   kdN("That ceiling has forty-two boards. The grown-up Rin can still tell you at once, without looking up."),
   kdK("kati","Then I'll count with you tonight! Two people count faster!"),
   kdN("Mali sat on the steps by herself, smiling. She had been smiling the same smile since morning."),
   kdK("mali","If I smile, the grown-ups don't get tired, right? So I smile first."),
   {choice:[{t:"\"It's Children's Day. You don't have to smile.\"",then:[kdN("Mali thought about it for a long time, then pulled the sulkiest face a seven-year-old can pull."),kdK("mali","…Is this really okay?","pout"),kdC("Beautiful. Hold it. I'll do one too.")]},{t:"Show her how a sulky face is done",then:[kdN("Mali stared for three seconds, then laughed so hard the red soda came out of her nose."),kdK("mali","You look like a goby!")]}]},
   kdN("That laugh was nothing like the morning's smile. Rin bent over her notebook and wrote it down, as a dinosaur."),
   kdK("rin","Noted: Mali's real smile. It has a sound.")]},
  c:{n:"The Last Shot",at:24,bg:"kidday",look:"kid",steps:G=>[
   kdN("Evening came. The last balloon was tied to Kru Daeng's wrist. One shot left, and ten minutes of sun."),
   kdN("One of the camp kids said that when she grew up, she wanted to be like Kati."),
   kdK("kati","But today I don't want to grow up at all."),
   kdK("rin","Everyone stand on your marks. All together now. One, two…"),
   kdK("ploy","Wait, my hair isn't right yet."),
   kdK("kati","Where's Fah?"),
   kdK("fah","On the roof! There's a good breeze up here!"),
   kdK("mali","I'll smile when I feel like smiling. I don't feel like it yet.","pout"),
   kdN("Five minutes of light left. The dinosaur walked round to set up the camera and stepped on a balloon."),
   kdC("Whoa—"),
   kdN("Kru Daeng rolled three times down the slope in front of the camp, hit Auntie Taew's tub of red soda and slid to a stop right in front of the children. The air left his suit in one very long note."),
   kdN("Nobody said a word until the sound came to an end. It ended with a \"pffft\"."),
   kdSh(),kdN("All five laughed at once without anybody counting, and the camera went off by itself. Click.",{cg:"ssr_kidday"}),
   kdN("The smoke cleared once more, and this time the gloves fitted again.",{show:[]}),
   {n:"kati",f:"flustered",l:"train",relook:1,t:"…How much does everyone remember?"},
   {n:"ploy",f:"angry",l:"train",relook:1,t:"I remember nothing. And if anyone does, I'm buying it back."},
   {n:"rin",f:"happy",l:"train",relook:1,t:"There are fourteen pages of notes. …Thirteen of them are drawings of dinosaurs."},
   {n:"fah",f:"happy",l:"train",relook:1,t:"The breeze on that roof really is good. Grown-ups can go up there too, right?"},
   {n:"mali",f:"happy",l:"train",relook:1,t:"Today Mali learned how to pull a sulky face~ I'm very proud."},
   kdN("Rin turned the camera over. There was one more shot in it that everybody had missed. Inside, in Grandpa Chai's handwriting: \"Keep this one for Daeng. He never had a Children's Day.\""),
   kdC("…Something in my eye. The suit leaks."),
   {n:"kati",f:"happy",l:"train",t:"Kru, stay right there! And keep the dinosaur head on!"},
   kdSh(),kdN("Kru Daeng did not turn into a child. But in that photo he is smiling like somebody who is seven."),
   {n:"mali",f:"playful",l:"train",t:"About those dinosaur suits, though… do they come in our size?"}]}}});
