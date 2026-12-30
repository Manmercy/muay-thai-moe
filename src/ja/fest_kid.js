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
const KD_B=[["象",0,0],["恐竜",1,0],["ハート",2,0],["ダーオ",3,0],["グローブ",0,1],["闘鶏",1,1],["はす",2,1]];
const KD_BI=k=>`<i class="kic" style="background:url(${ASSET}kid_balloons.webp) ${KD_B[k][1]/3*100}% ${KD_B[k][2]*100}%/400% 200%"></i>`;
/* who queues: the four children of the show (one sheet, a column each) and the five of the camp */
const KD_Q=[["ch",0],["ch",1],["ch",2],["ch",3],...THAI_IDS.map(id=>["g",id])];
const kdS=(x,k,st,now,X,Y,h,o)=>k[0]==="ch"?fvS(x,"ch_show_sheet.webp",st==="win"?5:0,k[1],X,Y,h,o):fvS(x,k[1]+"_kid_sheet.webp",st==="win"?5:st==="walk"?2:0,Math.floor(now/(st==="walk"?110:260)),X,Y,h*1.02,o);
const kdBal=(x,k,X,Y,w,o)=>{/* o.a: see-through */const im=img("kid_balloons.webp");if(!im.complete||!im.naturalWidth)return;const q=im.naturalWidth/4,c=k<0?3:KD_B[k][1],r=k<0?1:KD_B[k][2];o=o||{};x.save();x.translate(X,Y);if(o.r)x.rotate(o.r);x.scale(o.sx||1,o.sy||1);if(o.a!=null)x.globalAlpha=o.a;x.imageSmoothingEnabled=true;x.drawImage(im,c*q,r*q,q,q,-w/2,-w*(o.ay==null?1:o.ay),w,w);x.restore();};

/* ---------- 1) the balloon pump: hold the button of what the child asks for, let go when the balloon fills its white shadow.
   No clock (Man, 30 Dec: "let it go on, faster and faster"): three hearts; a balloon that bursts or a child who waits too long costs one ---------- */
const kdSil=k=>{const id="kdsil"+k,C=kdSil.C||(kdSil.C={});if(C[id])return C[id];const im=img("kid_balloons.webp");if(!im.complete||!im.naturalWidth)return null;const q=im.naturalWidth/4,c=k<0?3:KD_B[k][1],r=k<0?1:KD_B[k][2],v=document.createElement("canvas");v.width=v.height=256;const x=v.getContext("2d");x.drawImage(im,c*q,r*q,q,q,0,0,256,256);x.globalCompositeOperation="source-in";x.fillStyle="#fff";x.fillRect(0,0,256,256);return C[id]=v;};
const KDB=fxGame("fxkid1",{name:"ふうせんください",song:"rm_kid",go:"ふくらませ！",end:1,need:[30,75,140],win:"村じゅうの子に風船が行きわたった！",ok:"子どもたちはにこにこ",lose:"空気切れ。もう一度！",outT:2.2,fg:[.12,.05,.16],cut:i=>i+"_kid.webp",sheet:i=>i+"_kid_sheet.webp",rv:["テーウおばさん",320],
 tw:[{id:"giant",n:"クルー・デーンもほしい",s:"でっかい恐竜がもっと来る"},{id:"forget",n:"わすれんぼう",s:"すぐ見て！ 何を頼んだか忘れちゃうよ"},{id:"run",n:"いたずら風船",s:"よく手から離れる。つかまえて！"}],
 say:{w:[["fah","でっかい恐竜、飛んでったよ。クルー・デーン、まだつかまってる"],["mali","ぜんぶ配りました～ 残ったひもは、恐竜さんの三つ編みにしました"]],o:[["rin","ひとつにつき空気は二秒分です。リンが書いておきました"],["kati","カティ、口でもふくらませられるよ！ …ちょっとすわるね"]],l:[["ploy","たくさん割れたけど、プロイのせいじゃないわよ"],["kati","ふうせんより、パーンのほうがおもしろい！"]]},img:["kid_balloons.webp","bg_kidday.webp","ch_show_sheet.webp","coach_dino_sheet.webp",...THAI_IDS.map(i=>i+"_kid_sheet.webp")]});
fvAdd(KDB,{
 tip:()=>"ほしがる絵を<b>長押し</b><br>白い形いっぱいになったら<b>離す</b>",
 hud(){const S=this.st;RMK.hud(this,`<span class="sp">${this.hearts()}</span><small><b id="kdN">${S.n||0}</b> 個</small><b class="fxsc" id="kdS">${Math.round(S.sc||0)}</b>`);},
 res(){return `<span>配った数 ${this.st.n}個</span>`;},
 keys(){RMK.ctl(this,this.st.ks.map((k,i)=>`<button class="btn" data-kd="${i}" aria-label="${KD_B[k][0]}">${KD_BI(k)}</button>`).join(""));RMK.q(this,".rmctl").classList.add("fx4");this.show();},
 /* the right button glows for the first three children, and again after a wrong one */
 show(){const S=this.st,el=RMK.q(this,".rmctl");if(!el||!S.cu)return;el.querySelectorAll("[data-kd]").forEach((b,i)=>b.classList.toggle("hot",S.cu.g||(S.n<3||S.help>0)&&S.ks[i]===S.cu.w));},
 start(){const a=[0,1,2,3,4,5,6].sort(()=>Math.random()-.5).slice(0,4);Object.assign(this.st,{ks:a,c:0,n:0,b:null,fly:[],up:[],run:null,last:-1,lw:-1,fell:0,hop:0,tk:0,help:0,sp:0,gn:0});this.next();},
 wait(){const S=this.st;return S.n<38?7-S.n*.13:Math.max(1.05,2.06-(S.n-38)*.012);},
 next(){const S=this.st;let w;do{w=S.ks[Math.floor(Math.random()*4)];}while(w===S.lw&&Math.random()<.75);let q;do{q=Math.floor(Math.random()*KD_Q.length);}while(q===S.last);S.last=q;S.lw=w;S.gn++;const g=S.gn%(this.is("giant")?5:9)===0;S.cu={q:KD_Q[q],w:g?-1:w,g,t:0,no:0,T:g?9:this.wait()+(S.n<2?3:0)};if(g){RMK.pop(this,S.W/2||180,(S.H||500)*.2,"巨大恐竜！ どのボタンでも長押し","p big");RMK.sfx("rgrush");}this.show();},
 add(n,q){const S=this.st;S.sc+=this.pts(n);this.feed(q);S.N[q]=(S.N[q]||0)+1;const e=document.getElementById("kdS");if(e)e.textContent=Math.round(S.sc);const m=document.getElementById("kdN");if(m)m.textContent=S.n;},
 key(k){const S=this.st;if(S.run&&S.ks[+k]===S.run.k&&S.cu&&S.cu.w!==S.run.k){this.grab();return;}if(S.b||!S.cu)return;S.b={k:S.cu.g?-1:S.ks[+k],s:.2,t:0};S.tk=0;RMK.sfx("tick");},
 touch(X,Y){const S=this.st,r=S.run;if(r&&Math.hypot(X-r.x,Y-(r.y-r.w*.5))<r.w*.9+24)this.grab();},
 grab(){const S=this.st,r=S.run;if(!r)return;S.run=null;S.hop=.5;this.add(3,"p");RMK.pop(this,r.x,r.y-r.w,"つかまえた！","p big");RMK.sfx("whrise7");RMK.burst(S,r.x,r.y-r.w*.5,18,["#ffd34d","#fff3b8","#ff9ac0"],220,380,.6,6);S.up.push({k:r.k,x:r.x,y:r.y,w:r.w,q:r.q,t:0});},
 up(){const S=this.st,b=S.b;if(!b||!S.cu)return;S.b=null;const W=S.W,H=S.H,X=S.px,Y=S.py,wb=S.bw*b.s*(S.cu.g?1.5:1),d=b.s-.9;
  if(b.k!==S.cu.w){S.c=0;S.cu.no=.7;S.help=2;this.feed("m");this.show();S.fly.push({k:b.k,x:X,y:Y,w:wb,a:-1.6,t:0});RMK.sfx("fvfft");RMK.pop(this,S.kx,H*.42,"こっちがいい！","m");return;}
  /* far too small: it is not tied off yet, the same balloon can be filled again */
  if(b.s<.55){S.fly.push({k:b.k,x:X,y:Y,w:wb,a:-1.6,t:0});RMK.sfx("fvfft");RMK.pop(this,X,Y-S.bw*.6,"もっと長く押して","m");return;}
  const fw=S.fv>0?2:1,q=Math.abs(d)<.06*fw?"p":Math.abs(d)<.14*fw?"g":"m",G0=S.cu.g;if(fw>1)for(let i=0;i<3;i++)S.up.push({k:Math.floor(Math.random()*7),x:W*(.12+Math.random()*.76),y:H*(.95+i*.06),w:S.bw*(.3+Math.random()*.2),t:-i*.08,solo:1});if(q==="p")S.c++;else S.c=0;S.n++;S.help=Math.max(0,S.help-1);
  if(G0&&q!=="m"){S.up.push({k:-1,x:X,y:Y,w:wb,q:null,t:0,solo:1,big:1});this.add(q==="p"?10:6,"p");if((S.hg=(S.hg||0)+1)<6)this.heal();S.lift=1.4;RMK.sfx("fvgiant");RMK.sfx("whrise8");RMK.pop(this,X,H*.24,S.lf<3||q==="p"?"本人ごと飛んでった！":"浮いた！","p big");RMK.burst(S,X,Y-S.bw*.6,34,["#7dd84a","#ffd34d","#fff"],340,300,.9,8);}
  else{this.add(q==="p"?3+Math.min(3,Math.floor(S.c/3)):q==="g"?2:1,q);RMK.sfx("fvtie");if(q==="p")RMK.sfx("whrise"+Math.min(8,S.c));
   RMK.pop(this,X,Y-S.bw*.75,q==="p"?(S.c>2?`ぴったり ×${S.c}`:"ぴったり！"):q==="g"?"いいね":d<0?"ちょっと小さい":"ぱんぱん",q);RMK.burst(S,X,Y-S.bw*.5,q==="p"?16:6,["#ffd34d","#ff9ac0","#9be0ff","#fff"],200,300,.6,6);
   /* now and then a perfect one slips out of the child's hand */
   if(!G0&&q==="p"&&!S.run&&S.n>(this.is("run")?0:4)&&Math.random()<(this.is("run")?.6:.16)){S.run={k:b.k,x:S.kx,y:H*.62,w:wb*.62,t:0,vx:(Math.random()<.5?-1:1)*W*.12+W*.08,q:S.cu.q};RMK.pop(this,S.kx,H*.34,"飛んでっちゃう。タップでつかまえて！","g");}
   else S.up.push({k:b.k,x:S.kx,y:H*.9,w:wb*.62,q:S.cu.q,t:0});}
  if(S.n%8===0){S.sp++;RMK.pop(this,W/2,H*.3,"もっと速くなるよ！","p big");RMK.sfx("rgrush");}this.next();},
 step(dt,now){const S=this.st;this.frame(dt);const W=S.W,H=S.H;S.px=W*(W>H*1.2?.52:.55);S.py=H*.9-Math.min(54,H*.1);S.bw=Math.min(W*.5,H*.46);S.kx=W*(W>H*1.2?.3:.2);S.fell=Math.max(0,S.fell-dt);S.hop=Math.max(0,(S.hop||0)-dt);S.lift=Math.max(0,(S.lift||0)-dt);
  for(const f of S.fly||[]){f.t+=dt;f.a+=(Math.random()-.5)*26*dt+dt*3;f.x+=Math.cos(f.a)*420*dt;f.y+=Math.sin(f.a)*420*dt;f.w*=1-dt*1.15;f.x=Math.max(20,Math.min(W-20,f.x));f.y=Math.max(40,Math.min(H-10,f.y));if(Math.random()<.5)S.P.push({x:f.x,y:f.y,vx:0,vy:0,g:-20,l:.4,t:0,c:"#fff",s:5});}S.fly=(S.fly||[]).filter(f=>f.t<1.1);
  for(const u of S.up||[]){u.t+=dt;}S.up=(S.up||[]).filter(u=>u.t<1.5);
  if(S.phase!=="play")return;
  if(S.cu){const c=S.cu;if(!S.b)c.t+=dt;else c.t+=dt*.35;c.no=Math.max(0,c.no-dt);if(c.t>c.T&&!S.b){S.c=0;S.fell=.6;RMK.pop(this,S.kx,H*.42,c.g?"浮かばない…":"もう待てないよ","m");RMK.sfx("lose");S.cu=null;if(this.hurt())return;this.next();}}
  if(S.b){S.b.t+=dt;S.b.s+=dt*(S.n<66?.6+S.n*.021:Math.min(3.6,2+(S.n-66)*.02))*(S.fv>0?1.2:1)*(S.cu&&S.cu.g?.62:1);S.tk-=dt;if(S.tk<=0){S.tk=.1;FXG.bs=S.b.s;RMK.sfx("fvblow");}
   if(S.b.s>=(S.fv>0?1.22:1.15)){S.b=null;S.hold=null;S.c=0;S.fell=1.1;RMK.pop(this,S.px,S.py-S.bw*.6,"パンッ!!","m big");RMK.sfx("fvpop");RMK.burst(S,S.px,S.py-S.bw*.5,34,["#ff5a6a","#ffd34d","#6ab8ff","#7dd89a"],420,500,.8,9);RMK.stop(this,70);if(this.hurt())return;}}
  if(S.run){const r=S.run;r.t+=dt;r.y-=H*.22*dt;r.x+=r.vx*dt+Math.sin(r.t*6)*40*dt;if(r.y<-10)S.run=null;}},
 last(){const S=this.st;S.b=null;S.all=Array.from({length:18},(_,i)=>({k:i%7,x:Math.random()*S.W,y:S.H*(1+Math.random()*.7),v:S.H*(.5+Math.random()*.4),w:S.bw*(.3+Math.random()*.25),p:Math.random()*6}));},
 paint(x,W,H,now){const S=this.st,wide=W>H*1.2;if(!RMK.cover(x,"bg_kidday.webp",0,0,W,H,.5,.72))RMK.grad(x,0,0,W,H,"#6ab0e0","#c89a68");const gy=H*.93,ch=Math.min(H*.3,W*.42,190);
  /* Kru Daeng, in rubber: now and then the giant one takes him along for a moment */
  const dx=W*(wide?.78:.86),dh=ch*1.2,li=S.lift>0?Math.sin((1.4-S.lift)/1.4*3.1416)*H*.5:0;fvSh(x,dx,gy,dh*(li?.3:.45));if(S.fell>0)fvS(x,"coach_dino_sheet.webp",4,S.fell>.9?1:S.fell>.3?2:3,dx,gy,dh,{f:1});else fvS(x,"coach_dino_sheet.webp",li?4:S.b?3:0,li?1+Math.floor(now/120)%2:Math.floor(now/(S.b?120:300)),dx,gy-li-Math.abs(Math.sin(now/230))*(S.c>2?14:4),dh,{f:1});
  /* the pump: a wooden box, a plunger that works while the key is down */
  if(S.px){const X=S.px,Y=S.py,g=S.cu&&S.cu.g,big=S.bw*(g?1.5:1),pd=S.b?Math.abs(Math.sin(now/70))*14:0;fvSh(x,X,gy,74);fvR(x,X-32,Y+18,64,gy-Y-18,"#0d0818");fvR(x,X-29,Y+21,58,gy-Y-24,"#c8483a");fvR(x,X-29,Y+21,58,7,"#ff8a6a");fvR(x,X-29,gy-12,58,6,"#7a2418");fvR(x,X-6,Y-4,12,24,"#0d0818");fvR(x,X-3,Y-2,6,22,"#d8d8e8");fvR(x,X+14,Y-6+pd,8,26-pd,"#0d0818");fvR(x,X+4,Y-14+pd,28,10,"#0d0818");fvR(x,X+6,Y-12+pd,24,6,"#ffd34d");
   if(S.phase==="play"&&S.cu&&!(S.cu.no>0)){/* its white shadow: the size it has to reach */const hid=this.is("forget")&&S.cu.t>1.15&&!S.b,v=!hid&&(!S.b||S.b.k===S.cu.w)&&kdSil(S.cu.w),w=big*.9,d=S.b?Math.abs(S.b.s-.9):1,near=d<(S.fv>0?.12:.06);if(v){x.save();x.globalAlpha=near?.95:S.b?.62:.4+.1*Math.sin(now/220);x.imageSmoothingEnabled=true;x.drawImage(v,X-w*1.05/2,Y+S.bw*.02-w*1.02,w*1.05,w*1.05);x.restore();}
    if(S.b&&S.b.k===S.cu.w){const j=S.b.s>1?Math.sin(now/18)*4:0;kdBal(x,S.b.k,X+j,Y+S.bw*.02,big*S.b.s,{sx:1+Math.sin(now/60)*.02,sy:1-Math.sin(now/60)*.02});if(near){const R=w*.62,cy=Y-w*.5;for(let i=0;i<14;i++){const a=i/14*6.283+now/300;fvR(x,X+Math.cos(a)*R-6,cy+Math.sin(a)*R-6,12,12,"#120c22");fvR(x,X+Math.cos(a)*R-4,cy+Math.sin(a)*R-4,8,8,"#ffd34d");}fvT(x,"離して！",X,Math.max(60,Y-w*1.12),30,"#ffd34d");}else if(S.n<3&&S.b.s<.84)fvT(x,"そのまま…",X,Math.max(60,Y-w*1.12),22,"#fff");else if(S.b.s>1)fvT(x,"割れそう！",X,Math.max(60,Y-w*1.12),24,"#ff8a8a");}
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
const KD_PH=[["ワイクルー",1,1,[[0,4],[0,2,4]]],["ワニの尾払い",2,4,[[0,2,4,6],[0,3,6]]],["ハヌマーン、指輪を捧ぐ",3,3,[[0,2,4,6],[0,1,4,6]]],["象の鼻折り",4,4,[[0,2,4,6,7],[0,3,4,6,7]]]];
const KD_ES=[.36,.33,.305,.285];/* an eighth, move by move: it picks up speed */const KD_LD=scP("c5 . e5 . g5 . e5 . | a5 . g5 e5 d5 . . . | c5 . e5 . g5 . a5 . | g5 . e5 d5 c5 . . . | a5 . a5 g5 e5 . g5 . | a5 . c6 a5 g5 . . . | e5 . g5 . a5 . g5 e5 | d5 . e5 . c5 . . ."),KD_CH="C Am F G Am F C G".split(" ").map(c=>FM_CH[c]);
const KDS=fxGame("fxkid2",{name:"ちびっこムエタイショー",song:null,go:"リズムを見て！",ask:"先頭は誰にする？",leads:THAI_IDS,face:k=>k+"_kid_sheet.webp",need:[18,40,62],win:"恐竜、7歳児に敗れる！",ok:"お客さんが総立ち",lose:"全員ころんだ。でもお客さんは大喜び",outT:3.6,nofz:1,fd:9,fg:[.1,.06,.08],cut:i=>i+"_kid.webp",rv:["クルー・デーン",100],
 tw:[{id:"fast",n:"早打ち太鼓",s:"ぜんぶ速くなる"},{id:"dark",n:"ステージの明かりが消えた",s:"後ろ半分は見えない。耳をすまして"},{id:"new",n:"クルー・デーンの新作",s:"どの小節もいつもと違うリズム"}],
 say:{w:[["kati","クルー・デーン、ソムタム屋さんの前までころがってったよ！"],["rin","恐竜が、また絶滅しました"]],o:[["mali","いちばん前のおばあちゃん、拍手しすぎて入れ歯がとれちゃいました～"],["fah","ひとつぶん寝てたけど、それでもリズム合ってたよ"]],l:[["ploy","足をまちがえた子がいたわ。…プロイだけど"],["kati","みんなでいっしょにころんだから、そろってたよ！"]]},img:["bg_kidstage.webp","kid_balloons.webp","ch_show_sheet.webp","coach_dino_sheet.webp",...THAI_IDS.map(i=>i+"_kid_sheet.webp")]});
fvAdd(KDS,{
 tip:()=>"クルー・デーンがミットをたたくと、切り紙が流れてくる<br>金の輪に来たら <b>タップ！</b>",
 hud(){const S=this.st;RMK.hud(this,`<span class="sp"><b id="kdN">${S.phase==="play"?"リズムを見て":"こどもの日ショー"}</b></span><b class="fxsc" id="kdS">${Math.round(S.sc||0)}</b>`);},
 keys(){RMK.ctl(this,`<button class="btn primary" data-kd="0">えいっ！</button>`);},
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
  const q=d<.095?"p":"g";h.r=q;S.c++;S.sc+=this.pts(q==="p"?2:1);this.feed(q);S.N[q]++;S.mv=.26;S.dx=.2;S.mp=h.p;S.fly.push({k:h.k,t:0,x:S.rx,y:S.ly});RMK.sfx("whrise"+Math.min(8,S.c>>1));fvPlay((D,t)=>SV.chap(D,t,.22));RMK.pop(this,S.rx+20,S.ly-46,q==="p"?(S.c>4?`ぴったり ×${S.c}`:"パーフェクト！"):"わかった",q);RMK.burst(S,S.rx,S.ly,q==="p"?14:6,["#ffd34d","#fff3b8","#7dd89a"],220,420,.5,6);if(h.z)S.fin=1;this.hud2();},
 hud2(){const e=document.getElementById("kdS");if(e)e.textContent=Math.round(this.st.sc);},
 step(dt,now){const S=this.st,W=S.W,H=S.H;this.frame(dt);S.ly=H*(W>H*1.2?.3:.33);S.rx=W*(W>H*1.2?.24:.2);S.dxx=W*(W>H*1.2?.72:.84);S.mv=Math.max(0,(S.mv||0)-dt);S.oops=Math.max(0,(S.oops||0)-dt);S.dx=Math.max(0,(S.dx||0)-dt);S.dh=Math.max(0,(S.dh||0)-dt);for(const f of S.fly||[])f.t+=dt;S.fly=(S.fly||[]).filter(f=>f.t<.4);if(S.phase!=="play")return;
  const A=this.at(S.t),e=A.i*8+Math.floor(A.u);if(e!==S.e){S.e=e;const s=e%8,P=A.p>=0?S.ph[A.p]:null,hit=P&&!A.a&&P[3][A.s].includes(s),b=Math.max(0,A.i-1),c=KD_CH[b%8],m=KD_LD[b%8][s],E=A.e;
    fvPlay((D,t)=>{if(A.p<0){if(s%2===0)SV.wood(D,t,.2,s===0);return;}if(s===0||s===4)SV.bas(D,t,c[0]+(s?7:0),.26,E*2);if(s%2)SV.shk(D,t,.05);if(s===2||s===6)c.slice(1).forEach(k=>SV.piz(D,t,k,.05));if(hit){SV.tum(D,t,.6);SV.kick(D,t,.4);SV.chap(D,t,.16);}
     /* the tune grows with the row of hits: bells after four, the pi after ten */
     if(m){SV.mal(D,t,m[0],A.a?.13:.07);if(S.c>4)SV.bell(D,t,m[0]+12,.035);if(S.c>10)SV.reed(D,t,m[0],.07,Math.max(.14,m[1]*E*.9));}});
    if(hit)S.dh=.2;
    if(s===0){const n=document.getElementById("kdN");if(n)n.textContent=A.p<0?"さん、に、いち":A.a?"タップで返して！":P[0];if(P&&!A.a&&A.s===0){RMK.pop(this,W/2,H*.5,P[0]+"!","p big");RMK.sfx("rgcrowd");}RMU.H=0;}}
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
   fvT(x,A.p<0?"切り紙がこっちへ流れてくるよ":A.a?"輪に来たらタップ！":"クルー・デーンの番",W/2,y+bh/2+26,18,A.a?"#ffe9b0":"#e6dcff");
   if(A.p<0){const n=3-Math.min(2,Math.floor(A.u/2.67));fvT(x,String(n),W/2,H*.56,70,"#ffd34d");}
   if(this.is("dark")){x.save();x.fillStyle="rgba(8,4,18,.42)";x.fillRect(0,y+bh/2+36,W,H);x.restore();}}
  if(oh)fvRain(S,x,W,H,S.dt||.016,60,["#ffd34d","#ff9ac0","#9be0ff","#7dd89a","#fff"]);RMK.parts(S,x,S.dt||.016);}});

/* ---------- the story ---------- */
const kdK=(id,t,f)=>({n:id,f:f||"happy",l:"kid",t}),kdA=(id,t,f)=>({n:id,f:f||"happy",l:"train",t}),kdN=(t,o)=>({n:"nar",t,...(o||{})}),kdC=t=>({n:"coach",l:"dino",t}),kdT=t=>({n:"npc",who:"ナーン・ターニー",img:"tani_dino",t}),kdTw=t=>({n:"npc",who:"テーウおばさん",t});
const kdIn=(id,t)=>({n:id,f:"happy",l:"kid",relook:1,t});/* she changes into the child here and stays one */
const kdTani=G=>{try{return !!GHX.gnHas(G);}catch(e){return false;}};/* only for a camp that already knows her */
const kdSh=()=>({fx:()=>{RMK.sfx("fvshut");try{const f=document.createElement("div");f.className="kdfl";document.body.appendChild(f);setTimeout(()=>f.remove(),700);}catch(e){}}});
(()=>{const s=document.createElement("style");s.textContent=".kdfl{position:fixed;inset:0;z-index:9999;background:#fff;pointer-events:none;animation:kdfl .7s steps(7) forwards}@keyframes kdfl{to{opacity:0}}@media (prefers-reduced-motion:reduce){.kdfl{background:rgba(255,255,255,.4)}}";document.head.appendChild(s);})();
FXG.reg("kid",{song:"rm_kid",fit:"dino",fitn:id=>({kati:"シャモティラヌス",mali:"プウィアンゴサウルス",rin:"シャモサウルス",ploy:"キンナリーミムス",fah:"プシッタコサウルス"})[id]||"恐竜",
 band:G=>{const L=fevOf(G,"kid"),k=L&&L.seen.c?"dino":"kid";return [...THAI_IDS.filter(id=>G.F[id]).map(id=>({f:`${id}_${k}_sheet.webp`,h:k==="kid"?.86:1})),{f:"coach_dino_sheet.webp",h:1.2}];},
 track:[{at:3,t:"好きな恐竜衣装1着",pick:1,give:()=>({t:"恐竜衣装を1着えらべる",img:"kati_dino.webp"})},{at:8,t:"✦20 と ฿2,000",give:(G,L)=>{fvCash(G,2000);fvDust(G,20);return {t:"✦ 20 と ฿2,000",nk:1};}},{at:13,t:"恐竜衣装をもう1着",pick:1,give:()=>({t:"恐竜衣装をもう1着えらべる",img:"fah_dino.webp"})},{at:18,t:"✦40",give:G=>fvDust(G,40)},
  {at:24,t:"全員の恐竜衣装とSSRカード",give:(G,L)=>{fvDress(G,L,THAI_IDS);L.pick=0;L.tani=1;L.twk=absWeek(G);return fvCardGive(G,"fev_kid");}}],
 acts:[{id:"bal",n:"ふうせんください",s:"白い形いっぱいに",img:"bg_kidday.webp",pos:"92% 60%",open:cb=>KDB.open(cb)},{id:"show",n:"ちびっこムエタイショー",s:"聞いて、叩き返す",img:"bg_kidstage.webp",pos:"50% 40%",open:cb=>KDS.open(cb)}],
 /* Man, 30 Dec: "too short, too quick into the fantasy, some only say one line; the ending should move people and remind us of the child in all of us".
    So: a morning first, one clear rule (the light beside the lens: five real smiles at once), everybody talks and answers, and the last picture is about the manager. */
 scenes:{
  a:{n:"チャイじいちゃんのカメラ",bg:"kidday",look:"train",steps:G=>[
   kdN("こどもの日の朝。シリチャイジムは門を開けて、村じゅうの子どもを迎え入れた。午後はムエタイのショー、それに風船も全員に無料だ。"),
   {n:"coach",t:"子どもが三十人に、ワシがひとり。…ゆうべは一睡もできんかった。"},
   kdA("kati","楽しいじゃないですか、先生！ もう八回もサンドバッグを蹴って見せたのに、まだおねだりされます！"),
   kdA("ploy","八回？ 午後のショーの体力、残ってるの？ …先に水を飲みなさい。"),
   kdA("mali","マリ、風船を二十個ふくらませました～ 十九個、割れました。"),
   kdA("fah","残りの一個は、ファーが見張ってるから。安心して。"),
   kdN("パンッ。"),
   kdA("fah","…なくなっちゃった。","surprised"),
   kdN("そのとき、リンが物置から出てきた。ほこりをかぶった、古い木箱を抱えている。"),
   kdA("rin","マネージャー、巻き尺をさがしに入ったら、この箱がありました。ふたに、チャイじいちゃんの名前が書いてあります。"),
   kdN("中には、古いフィルムカメラがひとつと、小さな紙切れ。その字は、ひと目でわかった。あなたのじいちゃんの字だ。"),
   kdA("rin","「フィルムは残り二枚。こどもの日にだけ使えます」と書いてあります。"),
   kdA("ploy","ほかの日に使ったら？","pout"),
   kdA("rin","次の行に「忠告はしたぞ」とあります","surprised"),
   {n:"coach",t:"そのカメラ…とっくになくなったと思ってた。チャイさんの宝物でな。なんでその二枚を残してたのか、誰にも言わなかった。"},
   kdA("kati","じゃあ、撮りましょうよ！ ちょうど今日はこどもの日だし、わたしたち、こどもの日の集合写真、一枚もないんです！"),
   kdA("mali","撮りたいです～ 食堂に飾りましょう。"),
   kdA("fah","いいけど、ファーは端っこね。すぐ逃げられるように。"),
   kdA("kati","マネージャーもいっしょに入ってください！"),
   {choice:[{t:"「撮っておいで。ここで見てるから」",then:[kdA("mali","じゃあ、次の一枚はいっしょですよ～ 約束です。")]},{t:"「もう大人だから、こどもの日の写真には似合わないよ」",then:[{n:"coach",t:"…その言葉、昔このジムで、ある子から聞いたことがある。ずいぶん昔の話だ。"}]}]},
   ...(fvIn(G,"prod_B")?[{n:"prod_B",l:"casual",t:"私が撮る。フィルムカメラなら使えるわ。…もう少し寄って。ファー、フレームから出てる。"},kdA("fah","わざとだもん。")]:[{n:"coach",t:"よし、ワシが押そう。もうちょい寄れ、寄れ。"}]),
   kdN("五人がリングの前に並ぶ。朝の光がちょうどいい。リンが数えはじめた。いち…に…"),
   kdSh(),kdN("カシャ",{show:[]}),
   kdN("白い光が庭じゅうを包み、ピンクの煙がもくもくと立ちこめて、誰も見えなくなった。"),
   {n:"coach",t:"げほっ、げほっ… 全員いるか！ 名前を言え！"},
   kdN("名前を言う者はいない。聞こえるのは、せきが五つ。…思ったより、ずっと小さい。",{show:[]}),
   kdN("煙がゆっくり晴れていく。五人が立っていた場所にいたのは、腰の高さくらいの女の子が五人。七歳くらいだろうか。"),
   kdIn("kati","わあ！ サンドバッグ、なんで大きくなったの？ …もしかして、カティがちっちゃくなった？"),
   kdIn("mali","マネージャー…今日はどうしてそんなに背が高いんですか？"),
   kdIn("rin","柱で測りました。全員ちぢんでいます。百二十センチです。"),
   kdIn("ploy","みんな落ちついて。いちばんお姉さんなのは私よ。お水を取ってきてあげる。…誰か、取って。届かない。"),
   kdIn("fah","体、かるーい！ 見てて、この柱のぼれるよ！"),
   {n:"coach",t:"登るな！ マネージャー、まずあの子を捕まえろ！"},
   ...(fvIn(G,"pailin")?[kdN("ちょうどそのとき、ファイルを手にしたパイリンが門をくぐってきた。足を止め、紫の髪の子を、ずいぶん長いこと見つめていた。"),{n:"pailin",l:"casual",f:"sad",t:"…プロイ。"},kdK("ploy","パイリンお姉ちゃん、なんでそんなに大きいの？","surprised"),{n:"pailin",l:"casual",t:"大人になったのよ。…おいで。片方ほどけてる。編み直してあげる。"}]:[]),
   kdN("自分のことは、ちゃんと覚えている。でも心も七歳に戻っていた。その結果、五人は五つの方向へ走っていった。"),
   kdK("rin","カメラの裏に続きがあります！「元に戻りたければ、全員が同時に笑ったときに二枚目を撮ること。心からの笑顔に限る」"),
   kdK("kati","かんたんだよ！ みんな笑って！ いち、に、さん、いーっ！"),
   kdN("レンズの横に、小さなランプが五つ並んでいる。ぜんぶ赤だ。"),
   kdK("rin","だめです。作り笑いだって、カメラにばれてます。"),
   {n:"coach",t:"フィルムはあと一枚。失敗できんぞ。…それに午後のショーはどうする。村じゅうの子が待ってるんだぞ！"},
   kdK("mali","ショーは、わたしたちが出ます。型はぜんぶ覚えてるの。足が短くなっただけ。"),
   kdK("kati","うん！ 風船も自分たちで配る！ 子どもがどれをほしいか、今ならわかるもん！"),
   kdN("クルー・デーンはしばらく黙っていた。それから物置に入っていき、出てきたときには、冷蔵庫くらいある空気の恐竜になっていた。"),
   kdC("…子どもたちを驚かせようと思って借りたんだ。笑ったやつは腕立て二十回。"),
   kdN("五人がいっせいに笑いころげた。レンズの横のランプが三つ、緑にまたたいて、消えた。"),
   kdK("rin","見ましたか！ 今、三つ緑になりました！ 五人いっしょに本当に笑えたら、撮れます！"),
   ...(kdTani(G)?[kdT("わらわも一着もろうた。二着のほうが安いと店の者が言うての。…じろじろ見るでない。"),kdK("fah","あの恐竜、浮いてる！")]:[]),
   {choice:[{t:"「じゃあ、今日は思いっきり遊ぼう」",then:[kdK("kati","やったー！ マネージャーが言ったんだからね！ 取り消しなし！")]},{t:"「今日は、みんな好きなことをして遊んでいいよ」",then:[kdK("ploy","…みんな、ですか","surprised"),kdK("ploy","先に聞いとくの。あとで気が変わるといけないから。")]}]},
   kdN("というわけで、今日の仕事はひとつだけ。最後の一枚を使う前に、七歳の子五人を、同時に心から笑わせること。")]},
  b:{n:"五つめのランプ",at:8,bg:"kidday",look:"kid",steps:G=>[
   kdN("午後二時。テーウおばさんが体育館にゴザを敷いて、お昼寝の時間。誰ひとり寝ていない。"),
   kdK("rin","朝から四回、緑になりました。でも、五つそろったことは一度もありません。"),
   kdK("kati","どれがつかないの？"),
   kdK("rin","書いてあります。一度もついていないのは、マリのランプです。"),
   kdN("みんながマリを見た。朝からずっと、にこにこしている子を。"),
   kdK("mali","えっ？ 笑ってますよ。ずーっと笑ってます。"),
   kdK("ploy","ほんとに笑ってるじゃない。カメラが壊れてるんじゃないの？"),
   kdN("マリはマットを見つめた。口はまだ笑っている。でも指が、スカートのすそをくしゃくしゃにねじっていた。"),
   kdK("mali","マリが笑ってたら、大人が疲れないでしょ。だから先に笑っておくの…ずっと前から。"),
   kdK("kati","でも、マリは疲れてないの？"),
   kdN("マリは黙りこんだ。その質問を、初めて聞いたみたいに。"),
   {choice:[{t:"「今日はこどもの日。笑わなくてもいいよ」",then:[kdN("マリは長いこと考えて、できるかぎりの不機嫌な顔をしてみた。"),kdK("mali","こう…ですか？ 誰も、怒ってませんよね？","pout"),kdK("kati","怒ってないよ！ すっごくかわいい！ カティもやる！","pout"),kdN("五人でふくれっ面を見せ合うこと三秒。最初に吹き出したのは、マリだった。")]},{t:"マリに変な魚の顔をしてみせる",then:[kdN("マリは二回まばたきして、ぷっと吹き出した。赤いソーダが鼻から出た。"),kdK("mali","マネージャー、ハゼそっくり！")]}]},
   kdK("rin","つきました！ マリのランプ、緑です！"),
   kdK("ploy","じゃあ、あとは同時にするだけでしょ。なんでそろわないの？"),
   kdK("fah","だってみんな別々に遊んでるもん。ファーは屋根、カティはサンドバッグ、プロイはお店屋さん。"),
   kdK("ploy","ごっこじゃないわ。本当に売ってるの。扇風機の前、五バーツ。","pout"),
   kdK("kati","じゃあ、みんなでおなじことしようよ！ かくれんぼ！"),
   kdN("マットの上が、一瞬しんとした。"),
   kdK("ploy","…やったことない。かくれんぼって、さがしてくれる人がいるでしょ。"),
   kdK("rin","リンはひとりでやったことがあります。自分で隠れて、自分でさがすんです。毎回見つかりました。"),
   kdK("fah","ファー、一回、夕方ずっと隠れてたことある。…誰もさがしに来なかった。"),
   kdK("kati","じゃあカティが鬼！ ぜったい全員見つけるって約束する。誰も忘れられたりしないよ！"),
   kdN("十まで数えるカティの声が体育館にひびく（七は飛ばした）。サンドバッグの後ろ、リングの下、それから恐竜の中から、くすくす笑いが聞こえる。"),
   kdC("…ワシのしっぽの中にいるのは誰だ。"),
   ...(fvIn(G,"tabtim")?[{n:"tabtim",l:"casual",t:"うち、隠れるのうまいよ！ …笑い声でかすぎて、最初に見つかったけど。"}]:[]),
   ...(fvIn(G,"baibua")?[{n:"baibua",l:"casual",f:"flustered",t:"グローブの棚の中です。ごめんなさい…開かなくなりました。"}]:[]),
   ...(fvIn(G,"chaba")?[{n:"chaba",l:"casual",t:"…最初からこの柱の後ろ。誰も気づかん。"}]:[]),
   ...(fvIn(G,"alicia")?[{n:"alicia",l:"casual",f:"pout",t:"I'm not hiding. 木の後ろに座ってるだけよ。…カティには言わないで。"}]:[]),
   kdN("カティはひとりずつ見つけていく。みんな、隠れているときより、見つかったときのほうが大きな声で笑った。プロイでさえも。"),
   kdK("ploy","なんで見つけたの？ すごく上手に隠れたのに！"),
   kdK("kati","だって、本気でさがしたもん！"),
   kdK("rin","四つつきました！ あとひとつ。…誰のですか？"),
   kdN("リンがノートから顔を上げ、ひとりずつ指を折って数える。最後の指が、自分をさした。"),
   kdK("rin","…リンのです。書くのに夢中でした。"),
   kdK("mali","じゃあ次は書かなくていいですよ、リンお姉ちゃん～ みんなで覚えておくから。"),
   kdK("rin","もし、忘れたら？"),
   kdK("fah","忘れたら、もう一回遊べばいいじゃん。かんたん。"),
   ...(fvIn(G,"prod_B")?[{n:"prod_B",l:"casual",t:"撮っておいたわよ。十二枚。…今日は、書かなくていい。"}]:[]),
   kdN("リンは手の中のノートを長いこと見つめ、クルー・デーンの机まで歩いて、そこに置いた。午後の日が傾きはじめている。残り時間は、あまりない。")]},
  c:{n:"最後の一枚",at:24,bg:"kidday",look:"kid",steps:G=>[
   kdN("夕方六時。村の子どもたちは風船をひとつずつ持って帰っていく。片づけを手伝いに残ったのは三人だけ。庭がゆっくりと静かになる。"),
   kdK("kati","今日、もう終わっちゃう。…もうちょっと遊べないの？","sad"),
   kdK("rin","日が沈むまで、あと十分です。暗くなったら写りません。"),
   kdN("五人がリングの前に並んだ。朝と同じ場所だ。カメラの後ろには、恐竜のクルー・デーン。"),
   kdK("fah","撮ったら、大人に戻っちゃうんだよね？"),
   kdN("誰も答えない。リングのポールに結んだ風船が、風でそっとぶつかり合った。"),
   kdK("kati","カティね、七歳のとき、誰とも話せなかったの。…でも初めてサンドバッグをたたいたら、すっごくいい音がして、自分で笑っちゃった。"),
   kdK("kati","今は毎日たたいてるけど、忘れてた。あの音がするだけで、うれしかったこと。"),
   kdK("ploy","大人はこわいものなんてないと思ってた。大きくなって、やっとわかったの。…大人もこわいのよ。言える相手がいないだけで。"),
   kdK("rin","リンは昔、自分と約束しました。大人になったら、毎日ごはんの前にアイスを食べるって。…まだ一度もやっていません。"),
   kdK("mali","誰かに「疲れてない？」って聞いてほしかったの。…今日、聞いてもらえました。"),
   kdK("fah","ファーは、誰かに見つけてほしかっただけ。今日、見つけてもらえた。"),
   ...(fvIn(G,"pailin")?[kdN("パイリンがしゃがんで、プロイと目の高さを合わせた。"),{n:"pailin",l:"casual",f:"sad",t:"プロイが本当に七歳だったころ、私は練習ばかりだった。覚えているのは、いつも後ろを走ってくる小さな子がいたことだけ。"},kdK("ploy","追いかけてたよ。お姉ちゃんが速かったの。"),{n:"pailin",l:"casual",t:"…今はね、走るのが遅くなったの。となりを歩きましょう。"},kdN("小さな手がのびて、何も言わずにパイリンの小指をにぎった。")]:[]),
   kdK("kati","マネージャーは？ 七歳のとき、何になりたかった？"),
   {choice:[{t:"「選手になりたかった」",then:[kdK("kati","じゃあ、だいたいかなったね！ 今は選手が五人もいるもん！")]},{t:"「恐竜になりたかった」",then:[kdK("fah","えー、クルー・デーンに取られちゃったじゃん。"),kdC("…あとで貸してやる。")]},{t:"「もう覚えてない」",nk:1,then:[kdK("mali","だいじょうぶです～ その子は、まだ覚えてると思うの。誰かに聞いてもらえるのを、待ってるだけ。")]}]},
   kdN("ジムの屋根に、最後のひとすじの日ざしが残っている。"),
   kdK("kati","じゃあ約束ね。大きくなっても、今日のこと忘れちゃだめだよ！"),
   kdN("カティが小指を出した。ほかの四本も加わって、からまってひとつの団子になる。どれが誰の指か、もう誰にもわからない。"),
   kdC("いくぞ… いち… に… おわっ——！"),
   kdN("クルー・デーンが自分のしっぽにつまずき、三回転して子どもたちの目の前で止まった。着ぐるみの空気が長い長い音を立てて抜けていき、最後に「ぷぅ」と鳴った。"),
   kdN("五人が、いっせいに笑った。誰も数えていない。誰も頑張っていない。レンズの横のランプが、五つとも緑になった。"),
   kdSh(),kdN("カシャ",{cg:"ssr_kidday"}),
   kdN("ピンクの煙がゆっくり晴れていく。今度は、グローブがちょうどいい。",{show:[]}),
   {n:"kati",f:"flustered",l:"train",relook:1,t:"…戻りました。元の大きさです。"},
   {n:"rin",f:"happy",l:"train",relook:1,t:"全員います。…不思議ですね。一ページも書いていないのに、ぜんぶ覚えています。"},
   {n:"fah",f:"happy",l:"train",relook:1,t:"ファーも覚えてる！ ねえ、かくれんぼの続き、やりたい人？"},
   {n:"ploy",f:"pout",l:"train",relook:1,t:"ファー、もう大人なんだから——…で、鬼は誰？"},
   {n:"mali",f:"happy",l:"train",relook:1,t:"マリはちょっと休みますね～ 今日は、疲れちゃいました。"},
   kdN("「疲れた」という言葉を、マリがこんなにすんなり口にしたのは初めてだった。みんなが少しずつ詰めて、輪の真ん中に席をつくった。"),
   kdN("その夜、リンが現像した写真を台所に干した。だんだん浮かび上がる絵を、みんなで囲んで見つめる。"),
   {n:"rin",f:"surprised",l:"train",t:"待ってください。…後ろの列に、子どもが四人います。でも夕方まで残っていた村の子は、三人だけでしたよね。"},
   {n:"kati",f:"surprised",l:"train",t:"いちばん大きく笑ってるこの子、誰？ 立ってるのは…ここ、マネージャーが立ってた場所ですよ。"},
   kdN("クルー・デーンは写真を手に取り、ずいぶん長いこと、近くで見ていた。",{cg:"ssr_kidday"}),
   {n:"coach",t:"ある年のこどもの日にな、チャイさんが集合写真を撮ろうとしたら、ひとりだけ入ろうとしない子がいた。腕を組んで「もう大人だから撮らない」って。…七歳だったよ。"},
   {n:"coach",t:"チャイさんは笑って、最後の二枚をしまっておいた。いつかあの子が、自分から写真に入りたくなる日が来るってな。"},
   kdN("木箱の底の下に、もう一枚、紙が入っていた。朝は誰も気づかなかったものだ。"),
   kdN("「孫へ。大人でいることに疲れた日は、この子と遊びに寄っておくれ。どこにも行っちゃいないよ。いつだって、ジムで待っているからね。　じいちゃんより」"),
   kdN("しばらく、台所では誰も口をきかなかった。マリが椅子をひとつ寄せてくれて、そのとなりに座った。"),
   {choice:[{t:"「…写真、もう一回見せて」",then:[{n:"kati",f:"happy",l:"train",t:"どうぞ。好きなだけ見てください。わたし、急いでませんから。"}]},{t:"「さっき、鬼は誰だったっけ。かくれんぼの」",then:[{n:"fah",f:"happy",l:"train",t:"あんたもやるの！？ みんな、マネージャーもやるって！"},{n:"ploy",f:"happy",l:"train",t:"…じゃあ、百まで数えるわ。ちゃんと隠れられるように。"}]}]},
   kdN("写真は食堂の壁に飾られた。写っているのは、七歳の子が五人と、恐竜が一頭。そして、やっと写真に入ってくれた子が、もうひとり。"),
   {n:"mali",f:"playful",l:"train",t:"ところで…先生の恐竜の着ぐるみ、わたしたちのサイズもありますか～？"},
   {n:"coach",t:"…五着借りると、安くしてくれるそうだ。"}]}}});
