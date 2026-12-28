/* the drawing kit (RMK) lives in src/mgart.js, shared with the camp's own mini-games */
/* v1.91.536 (Man, 24 Dec: "check every regional mini-game, lift the graphics and the play so they're pretty and more fun").
   The four champion mini-games, rebuilt on one full-height stage with the game's own pixel backgrounds and sprites. One verb each, no button mashing:
   RG_MAS crack the joints on time · RG_RKT stop the needle, then feed the rocket in the air · RG_SAIL steer through the karsts · RG_SING tap on the beat of a real tune.
   Same doors as before: RG_MAS.open(ids,done(q)) · RG_RKT.open(done(best),{title,who,mark}) · RG_SAIL.open(done(won),{storm}) · RG_SING.open(done(q),{bg}). */
/* ---------- 1) Baibua — traditional massage: a ring closes on the pressure point, tap as they meet (the same tap as v1.91.126; the hold-and-release of v536 was too different) ---------- */
/* 28 Dec (Man: "the massage may be a little erotic, the spots are parts of the character's body"): nobody lies down any more. She sits upright at the spa counter with a towel round her neck,
   and Baibua cracks her joints with the elbow she is famous for: nape, shoulders, upper arms and nothing else. The manager only calls the moment and touches nobody. Same ring, same timing, same rewards. */
const RG_MAS={st:null,N:6,get DUR(){return .88*(1-.07*mgK());},el(){return document.getElementById("rgmas");},
 /* where the elbow lands, in the sprite's own 128 units, and from which side */
 AT:[[63,64,0],[55,70,0],[88,69,1],[53,79,0],[92,77,1],[63,64,0]],
 say:{p:{kati:"哇！整个人都轻了！",mali:"像虾片一样脆～！",rin:"角度恢复正常了",ploy:"…营地门口都听见了",fah:"一声就清醒了！"},
  s:{kati:"哎哟！这是手肘还是锤子啊！",mali:"茉莉看见星星了～！",rin:"力道超标了！",ploy:"…这是正骨还是KO",fah:"喂！轻一点！"},
  w:{kati:"咦，还没响呢",mali:"茉莉的骨头还没睡醒～",rin:"偏了两厘米",ploy:"…打了吗",fah:"用力来啊！"}},
 line(k){const f=this.f();return this.say[k][f.id]||{p:"好舒坦！",s:"哎呀！太用力了",w:"还没响呢"}[k];},
 f(){const S=this.st;return G.F[S.ids[Math.min(S.i,S.ids.length-1)]];},
 open(ids,done){const L=ids.filter(id=>G.F[id]);if(!L.length){done&&done(null);return;}const el=RMK.shell("rgmas");this.st={ids:L,i:0,k:0,hit:{p:0,g:0,m:0},per:[],done,phase:"intro",combo:0,mood:"happy",autoH:1};
  el.onclick=e=>{const b=e.target.closest("[data-ms]");if(!b)return;if(b.dataset.ms==="go")this.start();else if(b.dataset.ms==="end")this.close();};
  el.onpointerdown=e=>{if(!e.target.closest(".rmst,[data-mstap]"))return;const S=this.st;if(S&&S.phase==="play"){e.preventDefault();this.tap();}};el.oncontextmenu=e=>e.preventDefault();
  if(!this.kd){this.kd=e=>{const S=this.st;if(S&&S.phase==="play"&&(e.key===" "||e.key==="Enter")){e.preventDefault();if(!e.repeat)this.tap();}};document.addEventListener("keydown",this.kd);}
  RMU.H=0;RMK.music(this.st,"rm_spa");this.draw();RMK.loop(this);},
 draw(){const S=this.st;if(!S)return;const f=this.f();
  RMK.hud(this,S.phase==="end"?`<span class="sp"></span><b>莲花他绍水疗</b><span class="sp"></span>`:`<img id="msface" src="${faceSrc(f.id,S.mood)}" alt=""><span class="sp"><b>${esc(f.name)}</b><small id="mssay">疲劳 ${Math.round(f.fatigue||0)}</small></span><span>客人 <b>${Math.min(S.i+1,S.ids.length)}</b>/${S.ids.length}</span>`);
  if(S.phase==="intro"){RMK.pan(this,`<h3>正骨，咔嚓！</h3>`+RMK.who("baibua","happy","圆环缩到点上时就点一下哦～我一肘下去，保证咔嚓一声"));RMK.ctl(this,`<button class="btn primary" data-ms="go">开始 ▸</button>`);}
  if(S.phase==="play"){RMK.pan(this,"");RMK.ctl(this,`<button class="btn primary" data-mstap>落肘！</button>`);}
  if(S.phase==="end"){const R=S.res;RMK.pan(this,`<h3>${R.q>=.8?"节奏太准了哦～！":R.q>=.5?"可以哦，再差一点点":"没关系，慢慢练"}</h3>${RMK.stars(R.q>=.8?3:R.q>=.5?2:1)}<div class="res"><span>咔嚓 ${S.hit.p}</span><span>咯噔 ${S.hit.g}</span><span>失误 ${S.hit.m}</span></div><p class="center">${R.lines.join("<br>")}</p>`);RMK.ctl(this,`<button class="btn primary" data-ms="end">完成 ▸</button>`);}},
 start(){const S=this.st;S.phase="play";S.k=0;S.wait=0;S.got={p:0,g:0,m:0};S.mood="happy";S.act=null;S.pts=this.AT.map(a=>({a,st:""}));S.t0=performance.now()+380;this.draw();if(!S.i)RMK.go(this);},
 dur(){return this.DUR-Math.min(2,this.st.i)*.05-this.st.k*.03;}/* every point comes a little sooner than the last */,
 /* 0 when the ring appears, 1 when it sits on the point */
 u(now){const S=this.st;return (now-S.t0)/1000/this.dur();},
 tap(){const S=this.st;if(!S||S.phase!=="play"||S.wait)return;const now=performance.now(),u=this.u(now);if(u<.42)return;/* a stray early tap costs nothing */const d=(u-1)*this.dur();this.grade(Math.abs(d)<.12?"p":Math.abs(d)<.27?"g":"m",d>0);},
 grade(g,hard){const S=this.st,p=S.pts[S.k],last=S.k===this.N-1;p.st=g;S.got[g]++;S.hit[g]++;S.combo=g==="m"?0:S.combo+1;S.sc=(S.sc||0)+(g==="p"?100+Math.min(5,S.combo-1)*20:g==="g"?50:0);S.wait=1;S.act={g,t:performance.now(),x:S.kx,y:S.ky,f:p.a[2],last};if(g==="p")RMK.stop(this,last?80:46);
  RMK.pop(this,(S.W||380)*.52,Math.max(70,(S.hy||S.ky)-18),g==="p"?(last?"咔嚓嚓！":S.combo>2?`咔嚓！×${S.combo}`:"咔嚓！"):g==="g"?"咯噔":hard?"慢了一点":"快了一点",g==="p"?"p big":g);RMK.sfx(g==="p"?"rgcrack":g==="g"?"rgknock":"rgbump");if(g==="p")RMK.sfx("whrise"+Math.min(8,S.combo));
  if(g!=="m")RMK.burst(S,S.kx,S.ky,g==="p"?24:10,g==="p"?["#ffd34d","#fff","#fff3b0"]:["#a8e67a","#e8ffd0"],g==="p"?260:150,300,.7,7);
  S.mood=g==="m"?(hard?"surprised":"flustered"):"happy";const F=document.getElementById("msface"),T=document.getElementById("mssay");if(F)F.src=faceSrc(this.f().id,S.mood);if(T)T.textContent=this.line(g==="m"?(hard?"s":"w"):"p");
  S.to=setTimeout(()=>{if(this.st!==S)return;S.wait=0;S.k++;S.t0=performance.now();if(S.k>=this.N)this.patientDone();},g==="m"?340:last?420:210);},
 patientDone(){const S=this.st;if(!S||S.phase!=="play")return;S.per.push({id:S.ids[S.i],q:(S.got.p+.6*S.got.g)/this.N});S.i++;if(S.i<S.ids.length){this.start();return;}this.finish();},
 finish(){const S=this.st,tot=S.per.length*this.N,q=(S.hit.p+.6*S.hit.g)/tot,lines=[];
  for(const P of S.per){const f=G.F[P.id];if(!f)continue;if(MGR.on)continue;const fa=Math.round(8+16*P.q),mo=Math.round(2+4*P.q);f.fatigue=Math.max(0,(f.fatigue||0)-fa);f.morale=Math.min(100,(f.morale||0)+mo);lines.push(`${esc(f.name)} 疲劳 −${fa} · 士气 +${mo}`);}
  rgMeet(G,"baibua",2+Math.round(3*q));G.region.masBest=Math.max(G.region.masBest||0,q);save();S.res={q,lines};S.phase="end";this.draw();RMK.sfx(q>=.8?"level":"ui");},
 skip(dt){const S=this.st;if(S.t0)S.t0+=dt*1000;if(S.act)S.act.t+=dt*1000;},
 step(dt,now){const S=this.st;S.dt=dt;if(S.phase==="play"&&!S.wait&&S.k<this.N&&(now-S.t0)/1000>this.dur()+.27)this.grade("m",true);},
 paint(x,W,H,now){const S=this.st,t=now/1000,calm=RMK.calm(),wide=W>620,end=S.phase==="end",R=(X,Y,w,h,c)=>{x.fillStyle=c;x.fillRect(Math.round(X),Math.round(Y),Math.ceil(w),Math.ceil(h));};
  /* one unit = one pixel of the sprites; ty = the counter top, high enough for the text box below it before and after */
  const pan=S.phase!=="play",ty=Math.round(H*(pan?.56:.74)),z=Math.min(W/160,(ty-H*.13)/78,4.4),cx=Math.round(W*.52),foot=ty+30*z;
  if(!RMK.cover(x,"bg_camp_buatasao.webp",0,0,W,ty+20,.86,.45,1.05))RMK.grad(x,0,0,W,H,"#3a2458","#1a1030");RMK.grad(x,0,0,W,ty+20,"rgba(30,14,60,.5)","rgba(60,24,50,.12)");
  for(const s of [0,1]){const px=s?W-20:0;R(px,0,20,ty,"#5a3018");R(px+4,0,5,ty,"#8a5230");for(let i=0;i<6;i++){const w=(56-i*7)*(wide?1.6:1),sw=Math.sin(t*.9+i*.5+s*2)*4,h=ty*.5/6;R(s?W-20-w+sw:20,i*h,w-(s?sw:-sw),h+1,i%2?"rgba(255,214,232,.72)":"rgba(255,238,246,.72)");}}
  const lan=RMK.pix("lan",16,24,c=>{c.fillStyle="#7a4420";c.fillRect(6,1,4,3);c.fillStyle="#ffb347";c.fillRect(2,4,12,14);c.fillStyle="#ffe9a0";c.fillRect(5,6,6,10);c.fillStyle="#c8602a";c.fillRect(2,4,2,14);c.fillRect(12,4,2,14);c.fillRect(2,18,12,2);c.fillRect(7,20,2,3);});
  for(let i=0;i<(wide?5:3);i++){const lx=W*(i+1)/((wide?5:3)+1),ly=26+(i%2)*12,g=x.createRadialGradient(lx,ly+20,4,lx,ly+20,80);g.addColorStop(0,"rgba(255,190,90,.38)");g.addColorStop(1,"rgba(255,190,90,0)");x.fillStyle=g;x.fillRect(lx-80,ly-60,160,160);R(lx-1,0,2,ly,"#3a1e12");RMK.put(x,lan,lx,ly,2,{ay:0,r:Math.sin(t*1.3+i)*.06});}
  S.hy=foot-108*z;const f=G.F[S.ids[Math.min(S.i,S.ids.length-1)]],A=S.act,e=A?(now-A.t)/1000:9,hot=e<.34,good=A&&A.g!=="m",p=S.phase==="play"&&S.pts[S.k]||null;
  /* the chair: a high wooden back, so she plainly sits */
  R(cx-29*z,foot-62*z,58*z,64*z,"#3a1e12");R(cx-27*z,foot-60*z,54*z,60*z,"#8a5230");for(let i=0;i<5;i++)R(cx-(24-i*11)*z,foot-56*z,2*z,56*z,"#6a3a20");R(cx-27*z,foot-60*z,54*z,3*z,"#c98a4e");
  /* Baibua waits behind her, on the side of the next point, and jumps in with the elbow */
  const side=hot?A.f:p?p.a[2]:0,dir=side?-1:1,sp=img("baibua_special.png"),tip=[37,-61.300]/* the point of the elbow in frame 5, from her feet */,home=cx-dir*(p||hot?50:54)*z;
  let bx=home,by=foot-6*z,strike=0;if(hot){const u=e<.05?e/.05:e<.2?1:Math.max(0,1-(e-.2)/.14);strike=e<.24;bx=home+(A.x-dir*tip[0]*z-home)*u;by=foot-6*z+(A.y-tip[1]*z-(foot-6*z))*u;}
  S.bx=S.bx==null?bx:hot?bx:S.bx+(bx-S.bx)*Math.min(1,(S.dt||0)*16);const bh=128*z,wind=p&&!S.wait&&this.u(now)>.55;
  const baibua=()=>{if(strike)drawFrame(x,sp,1,1,S.bx,by,bh,side===1);else if(end)drawFrame(x,img("baibua_sheet.png"),ROW.win,Math.floor(t*4)%4,S.bx,by,bh,false);else drawFrame(x,wind?sp:img("baibua_sheet.png"),wind?0:ROW.idle,wind?1:Math.floor(t*3)%4,S.bx,by-(wind?3*z:0),bh,side===1);};
  if(!strike)baibua();
  /* the patient: upright, hands on the counter; every crack goes through her like a spring */
  const kick=A&&e<.4?(1-e/.4)*(A.f?-1:1):0,sq=A&&e<.16&&good?(1-e/.16)*.07:0,br=Math.sin(t*2)*.5,sh=sheetFor(f);x.save();x.translate(cx+(A&&!good&&hot&&!calm?Math.sin(now/16)*4:0),foot);x.rotate(kick*(good?.09:.05));x.scale(1+sq,1-sq);
  drawFrame(x,sh,end||A&&good&&e<.6?ROW.win:A&&!good&&e<.5?ROW.guard:ROW.idle,A&&!good&&e<.5?1:0,0,br,bh,false);
  /* a small towel round her neck, its two ends hanging */
  for(const d of [0,1]){const T=(q,c)=>{x.fillStyle=c;x.beginPath();q.forEach((v,i)=>x[i?"lineTo":"moveTo"](Math.round(v[0]*z),Math.round(v[1]*z+br)));x.fill();},X=d?13:-9,k=d?1.6:-1.6;T([[X-1,-61],[X+8,-60],[X+8+k,-41],[X-1+k,-41]],"#4a2436");T([[X,-60],[X+7,-59],[X+7+k,-42],[X+k,-42]],"#ffeef4");T([[X+5,-59],[X+7,-59],[X+7+k,-42],[X+5+k,-42]],"#e9c6d4");for(const Y of [-49,-46])T([[X+k*.7,Y],[X+7+k*.7,Y],[X+7+k*.75,Y+1.500],[X+k*.75,Y+1.500]],"#ff7ab0");}
  x.restore();if(strike)baibua();
  /* the counter hides everything below the ribs */
  R(0,ty-3,W,H-ty+3,"#3a1e12");R(0,ty,W,9*z,"#c98a4e");R(0,ty,W,2*z,"#e8b478");R(0,ty+9*z,W,3*z,"#6a3a20");RMK.grad(x,0,ty+12*z,W,H-ty,"#8a5632","#3e2216");
  const cw=Math.min(W*.8,150*z),c0=W/2-cw/2;R(c0,ty,cw,H-ty,"#a02650");for(let i=0;i<cw/(10*z);i++)R(c0+i*10*z,ty,Math.min(5*z,cw-i*10*z),H-ty,i%2?"#c8386a":"#e25a88");R(c0,ty,cw,2*z,"#ffb0cc");R(c0,ty+14*z,cw,3*z,"#f0c24a");R(c0-2,ty,3,H-ty,"#5a1830");R(c0+cw-1,ty,3,H-ty,"#5a1830");
  const ball=RMK.pix("ball",22,24,c=>{c.fillStyle="#efe3c4";c.beginPath();c.arc(11,15,8,0,7);c.fill();c.fillStyle="#d2bf92";c.fillRect(5,18,12,3);c.fillStyle="#8a5a2a";c.fillRect(8,7,6,2);c.fillStyle="#efe3c4";c.fillRect(9,1,4,6);c.fillStyle="#7ab85a";c.fillRect(8,13,3,3);c.fillRect(13,16,2,2);});
  const lot=RMK.pix("lotus",30,20,c=>{RMK.poly(c,"#5a7a9a",3,11,27,11,23,19,7,19);RMK.poly(c,"#ff8ac0",15,1,20,10,10,10);RMK.poly(c,"#ffb3d6",7,4,14,11,4,11);RMK.poly(c,"#ffb3d6",23,4,26,11,16,11);c.fillStyle="#ffe08a";c.fillRect(13,9,4,2);});
  const hop=hot&&!calm?Math.sin(Math.min(1,e/.3)*Math.PI)*6*z*(good?1:.5):0;RMK.put(x,ball,W*.1,ty+5*z-hop,z*.95,{ay:1});RMK.put(x,lot,W*.89,ty+6*z-hop*.8,z*.95,{ay:1});
  if(S.phase!=="play"){RMK.parts(S,x,S.dt||.016);return;}
  S.pts.forEach((q,i)=>{const X=cx+(q.a[0]-64)*z,Y=foot+(q.a[1]-120.3)*z+br;if(i===S.k){S.kx=X;S.ky=Y;}});
  /* the crack: white bolts from the joint, square and gone in a fifth of a second */
  if(A&&good&&e<.24){const n=A.g==="p"?7:4,L=(A.g==="p"?A.last?44:32:18)*z,g0=e/.24;for(let i=0;i<n;i++){let a=i/n*6.283+.4,X=A.x,Y=A.y;for(let k=0;k<6;k++){const l=L/6*(.6+g0*.7);a+=k%2?.7:-.7;X+=Math.cos(a)*l;Y+=Math.sin(a)*l;const w=(6-k)*z*.62*(1-g0*.5);R(X-w/2-2,Y-w/2-2,w+4,w+4,"#2a0c14");}a=i/n*6.283+.4;X=A.x;Y=A.y;for(let k=0;k<6;k++){const l=L/6*(.6+g0*.7);a+=k%2?.7:-.7;X+=Math.cos(a)*l;Y+=Math.sin(a)*l;const w=(6-k)*z*.62*(1-g0*.5);R(X-w/2,Y-w/2,w,w,k<3?"#fff":"#ffd34d");}}}
  if(p&&!S.wait){const u=this.u(now),n=30,r0=24;if(u>0){const Q=r0+Math.max(-6,(1-u)*92),ok=Math.abs(u-1)*this.dur()<.12;for(let i=0;i<n;i++){const a=i/n*6.283,X=Math.cos(a),Y=Math.sin(a);R(S.kx+X*r0-4,S.ky+Y*r0-4,8,8,"#2a0c14");}for(let i=0;i<n;i++){const a=i/n*6.283,X=Math.cos(a),Y=Math.sin(a);R(S.kx+X*r0-3,S.ky+Y*r0-3,6,6,"#ffd34d");R(S.kx+X*Q-5,S.ky+Y*Q-5,10,10,"#2a0c14");R(S.kx+X*Q-4,S.ky+Y*Q-4,8,8,ok?"#fff":"#ff8ac0");}R(S.kx-8,S.ky-8,16,16,"#2a0c14");R(S.kx-6,S.ky-6,12,12,ok?"#fff":"#ffd34d");}}
  RMK.parts(S,x,S.dt||.016);},
 close(){const S=this.st,el=this.el();this.st=null;if(el)el.remove();if(S){clearTimeout(S.to);RMK.back(S);S.done&&S.done(S.res?S.res.q:null,{sc:S.sc||0});}}};

/* ---------- 2) Tabtim — her father's bang fai: angle, powder, then two feeds in the air ---------- */
const RG_RKT={st:null,MARK:240,NS(){return 3+Math.floor(mgK()/2);},PX:5,mk(){return this.st&&this.st.mark||this.MARK+22*mgK();},el(){return document.getElementById("rgrkt");},
 open(done,opt){const el=RMK.shell("rgrkt");this.st={n:0,best:0,shots:[],done,phase:"intro",title:opt&&opt.title,who:opt&&opt.who,mark:opt&&opt.mark,cat:!!(opt&&opt.mark),ang:0,alt:0,cam:0};
  el.onclick=e=>{const b=e.target.closest("[data-rk]");if(!b)return;const a=b.dataset.rk;if(a==="go"||a==="next")this.next();else if(a==="end")this.close();};
  el.onpointerdown=e=>{if(e.target.closest("[data-rkhit],.rmst")){e.preventDefault();this.hit();}};
  if(!this.kd){this.kd=e=>{if(this.st&&(e.key===" "||e.key==="Enter")&&["aim","pow","fly"].includes(this.st.phase)){e.preventDefault();if(!e.repeat)this.hit();}};document.addEventListener("keydown",this.kd);}
  RMU.H=0;RMK.music(this.st,"rm_rocket");this.draw();RMK.loop(this);},
 who(){return this.st.who||"碧哥";},
 draw(){const S=this.st;if(!S)return;RMK.hud(this,`<span>火箭 <b>${Math.min(this.NS(),S.n+(S.phase==="show"||S.phase==="end"?0:1))||1}</b>/${this.NS()}</span><span class="sp center"><span>${S.phase==="fly"?"上升":"最高"} <b id="rkalt">${S.phase==="fly"?0:S.best}</b> 米</span></span><span>目标 <b>${this.mk()}</b> 米</span>`);
  const B=t=>`<button class="btn primary" data-rkhit>${t}</button>`;
  if(S.phase==="intro"){RMK.pan(this,`<h3>${esc(S.title||"点燃爸爸的火箭")}</h3>`+RMK.who("tabtim","happy","火箭竖直的时候点一下，火药到金色格时再点一下！飞上天以后，对准圆环点，还能再多飞一点"));RMK.ctl(this,`<button class="btn primary" data-rk="go">开始 ▸</button>`);}
  else if(S.phase==="aim"){RMK.pan(this,"");RMK.ctl(this,B("锁定角度！"));}else if(S.phase==="pow")RMK.ctl(this,B("点火！"));else if(S.phase==="fly")RMK.ctl(this,B("加火药！"));
  else if(S.phase==="show"){const s=S.shots[S.shots.length-1];RMK.pan(this,`<h3>${s.boom?"火药塞太紧，火箭半路炸开了！":`${s.h} 米`}</h3>`+RMK.who("tabtim",s.boom?"flustered":s.h>=this.mk()?"happy":"surprised",s.line));RMK.ctl(this,`<button class="btn primary" data-rk="next">${S.n>=this.NS()?"看结果 ▸":"下一支 ▸"}</button>`);}
  else if(S.phase==="end"){const ok=S.best>=this.mk();RMK.pan(this,`<h3>${ok?(S.who?"达到目标！":"比碧哥的还高！"):(S.who?"还没到目标":"还没到碧哥的高度")}</h3>${RMK.stars(S.best>=this.mk()+50?3:ok?2:S.best>=this.mk()-70?1:0)}<div class="res">${S.shots.map((s,i)=>`<span>火箭 ${i+1}: ${s.boom?"炸开":s.h+" 米"}</span>`).join("")}</div>`);RMK.ctl(this,`<button class="btn primary" data-rk="end">回到庙会 ▸</button>`);}},
 next(){const S=this.st;if(S.n>=this.NS()){S.phase="end";S.alt=0;S.fly=null;this.draw();RMK.sfx(S.best>=this.mk()?"level":"ui");return;}this.aim();},
 aim(){const S=this.st;Object.assign(S,{phase:"aim",t0:performance.now(),fly:null,alt:0,dx:0,P:[]});this.draw();},
 hit(){const S=this.st,now=performance.now();if(!S||now-(S.last||0)<140)return;S.last=now;
  if(S.phase==="aim"){S.lockAng=S.ang;S.phase="pow";S.t0=now;RMK.pop(this,S.W/2,S.H*.42,Math.abs(S.ang)<5?"笔直！":Math.abs(S.ang)<13?"差点就直了":"歪了哦",Math.abs(S.ang)<5?"p":Math.abs(S.ang)<13?"g":"m");RMK.sfx("choose");this.draw();}
  else if(S.phase==="pow"){const a=Math.abs(S.lockAng),p=S.pow,boom=p>95,pf=p<78?p/78*.8:p<=92?1:1-(p-92)/20;S.phase="fly";S.fly={t:0,boom,tgt:Math.round(330*Math.cos(a*Math.PI/180)**6*pf),ang:S.lockAng,B:[{t:.95},{t:1.6},{t:2.25}]};RMU.H=2;RMK.sfx("rgwhee");this.draw();}
  else if(S.phase==="fly"){const F=S.fly,b=F.B.find(b=>!b.g&&F.t>b.t-.4&&F.t<b.t+.28);if(!b||F.boom||F.done)return;const d=Math.abs(F.t-b.t);b.g=d<.12?"p":d<.26?"g":"m";const up=b.g==="p"?12:b.g==="g"?6:0;F.tgt+=up;F.kick=up?F.t:F.kick;RMK.pop(this,S.W/2+70,S.ry,up?`+${up} 米`:"没按到",b.g);RMK.sfx(up?"whflame":"miss");if(up)RMK.burst(S,S.rx,S.ry+40,26,["#ffd34d","#ff8a3a","#fff3b0"],220,120,.7,7);}},
 land(){const S=this.st,F=S.fly,h=F.boom?0:F.tgt,ok=h>=this.mk();const line=F.boom?"风把黑烟吹满整个广场，观众哄堂大笑":ok?"整个庙会的人都仰头看到脖子快断了":h>=180?"飞得漂亮，不过还没冲到天顶":Math.abs(F.ang)>20?"歪向稻田，村民乱成一团四处闪躲":"才飞一点点就没力了";
  S.shots.push({ang:F.ang,h,boom:F.boom,line});S.best=Math.max(S.best,h);S.n++;S.phase="show";RMU.H=0;if(ok)RMK.sfx("rgcrowd");this.draw();const n=S.n;if(n<this.NS())S.to=setTimeout(()=>{if(this.st===S&&S.phase==="show"&&S.n===n)this.next();},2100);}/* the next one goes on the frame by itself; the button is only for the impatient */,
 step(dt,now){const S=this.st;S.dt=dt;const e=(now-(S.t0||now))/1000;
  if(S.phase==="aim")S.ang=Math.sin(e*(1.75+S.n*.3+mgK()*.16)*Math.PI)*38;
  if(S.phase==="pow")S.pow=(1-Math.cos(e*(1.2+S.n*.2+mgK()*.1)*Math.PI))/2*100;
  if(S.phase==="fly"){const F=S.fly;F.t+=dt;if(!F.lift&&F.t>.28){F.lift=1;RMK.punch(this,1.3,"#ff9a3a");RMK.sfx("whthud");}if(F.t>.28){if(F.boom){S.alt+=75*dt;if(F.t>.9&&!F.done){F.done=F.t;RMK.sfx("kd");RMK.burst(S,S.rx,S.ry,60,["#ff8a3a","#ffd34d","#5a4a5a","#2a2030"],340,200,1.1,9);RMK.pop(this,S.rx,S.ry,"轰！","p big");}}
     else{S.alt+=(F.tgt-S.alt)*(1-Math.exp(-dt*(F.t>2.3?3.4:1.7)));for(const b of F.B)if(!b.g&&F.t>b.t+.28)b.g="m";
      if(!F.pass&&S.alt>=this.mk()){F.pass=1;RMK.sfx("win");RMK.pop(this,S.W/2,S.H*.3,this.st.who?"达到目标！":"超过碧哥啦！","p big");}
      if(F.t>2.9&&!F.done){S.alt=F.tgt;F.done=F.t;RMK.sfx(F.tgt>=this.mk()?"pop":"miss");if(F.tgt<this.mk())RMK.burst(S,S.rx,S.ry,18,["#8a7a9a","#c9bfe6"],90,60,.9,7);}}}
   const A=document.getElementById("rkalt");if(A)A.textContent=F.boom?"–":Math.round(S.alt);if(F.done&&F.t>F.done+(F.boom?.8:1.15))this.land();}
  const want=S.phase==="fly"||S.phase==="show"?Math.max(0,S.alt*this.PX-S.H*.12):0;S.cam+=(want-S.cam)*Math.min(1,dt*(want<S.cam?4:9));},
 rocket(){return RMK.pix("rkt",20,74,x=>{RMK.poly(x,"#d83a2e",10,1,15,12,5,12);x.fillStyle="#ff8a70";x.fillRect(9,5,2,6);x.fillStyle="#d9b25c";x.fillRect(5,12,10,34);x.fillStyle="#f0d488";x.fillRect(6,12,3,34);x.fillStyle="#a87c34";x.fillRect(13,12,2,34);[["#e84a8a",14],["#4ec3e0",20],["#7ad06a",26],["#e84a8a",32],["#ffd34d",38]].forEach(q=>{x.fillStyle=q[0];x.fillRect(5,q[1],10,3);});RMK.poly(x,"#b52a4a",5,38,1,48,5,47);RMK.poly(x,"#b52a4a",15,38,19,48,15,47);x.fillStyle="#4a3420";x.fillRect(7,46,6,3);x.fillStyle="#c49a50";x.fillRect(9,49,2,24);});},
 paint(x,W,H,now){const S=this.st,t=now/1000,PX=this.PX,cam=S.cam,wide=W>620,top=cam/PX;
  /* the sky darkens as she climbs */
  const k=Math.min(1,top/260),mix=(a,b)=>a.map((v,i)=>Math.round(v+(b[i]-v)*k)),c=a=>`rgb(${a})`;const sk=[mix([38,20,78],[6,6,28]),mix([92,40,120],[20,16,62]),mix([190,84,130],[48,30,98])],skAt=y=>{const u=Math.max(0,Math.min(1,y/H))*2,i=u<1?0:1;return sk[i].map((v,j)=>Math.round(v+(sk[i+1][j]-v)*(u-i)));};RMK.grad(x,0,0,W,H,...sk.map(c));
  for(let i=0;i<70;i++){const sx=(i*137.5)%W,sy=((i*91.7+cam*.18)%(H+20));x.fillStyle=(i+Math.floor(t*2))%9?"rgba(255,255,255,.75)":"#ffe9a0";const s=i%7?2:3;x.fillRect(Math.round(sx),Math.round(sy),s,s);}
  const Y=m=>H*.8-m*PX+cam,cl=RMK.pix("cloud",64,24,q=>{q.fillStyle="#b79ad0";[[14,15,8],[28,11,10],[42,13,9],[52,17,6]].forEach(a=>{q.beginPath();q.arc(...a,0,7);q.fill();});q.fillRect(8,16,48,6);q.fillStyle="#e2cdf0";[[14,13,6],[28,8,7],[42,10,6]].forEach(a=>{q.beginPath();q.arc(...a,0,7);q.fill();});},false);
  const sky=RMK.pix("klan",12,16,q=>{q.fillStyle="#ff9a3a";RMK.poly(q,"#ff9a3a",2,2,10,2,11,12,1,12);q.fillStyle="#ffe08a";q.fillRect(4,8,4,5);});
  for(let i=0;i<16;i++){const m=70+i*24,y=Y(m);if(y<-60||y>H+60)continue;if(i%3===2){for(let j=0;j<3;j++)RMK.put(x,sky,(W*(.1+.31*j)+i*37+Math.sin(t+i+j)*10)%W,y+j*22,2);}else RMK.put(x,cl,((i*173)%W+Math.sin(t*.3+i)*14),y,wide?3.4:2.4,{a:.62,f:i%2});}
  /* ground: the fair, the crowd, the launch frame */
  const moon=()=>{const mx=W*(wide?.8:.78),my=80+cam*.05,m=RMK.pix("moon",40,40,q=>{q.fillStyle="#fff3cf";q.beginPath();q.arc(20,20,17,0,7);q.fill();q.fillStyle="#e6d3a4";[[12,14,5],[25,24,6],[22,10,3],[13,27,3]].forEach(a=>{q.beginPath();q.arc(a[0],a[1],a[2],0,7);q.fill();});},false);const g=x.createRadialGradient(mx,my,20,mx,my,110);g.addColorStop(0,"rgba(255,240,200,.3)");g.addColorStop(1,"rgba(255,240,200,0)");x.fillStyle=g;x.fillRect(mx-110,my-110,220,220);RMK.put(x,m,mx,my,2);};let md=0;if(wide||cam>H*.5){moon();md=1;}
  const gy=Y(0);if(gy-H*.75<H){const gh=wide?Math.max(W*.5625,H*.86):H*.86,g0=gy+H*.2-gh;const im=img("bg_night_isan.webp");if(im.complete&&im.naturalWidth){x.save();x.imageSmoothingEnabled=true;const sw=Math.min(1280,W/gh*720);x.drawImage(im,(1280-sw)*.62,0,sw,720,0,g0,W,gh);const z=skAt(g0),fh=Math.min(150,gh*.3),q=x.createLinearGradient(0,g0-1,0,g0+fh);q.addColorStop(0,`rgba(${z},1)`);q.addColorStop(.35,`rgba(${z},.8)`);q.addColorStop(1,`rgba(${z},0)`);x.fillStyle=q;x.fillRect(0,g0-1,W,fh);x.restore();}
   if(!md){moon();md=1;}
   const up=S.fly&&S.fly.pass,nc=wide?26:11;for(let i=0;i<nc;i++){const k=(i*7+i%3)%4,c=RMK.pix("crowd"+k,30,40,q=>{q.fillStyle=["#2a1a46","#221338","#311d4e","#1d1030"][k];q.beginPath();q.arc(15,12,8,0,7);q.fill();RMK.poly(q,q.fillStyle,4,40,5,26,10,21,20,21,25,26,26,40);if(k===1){q.fillRect(5,10,4,14);q.fillRect(21,10,4,14);}if(k===2){q.beginPath();q.arc(15,3,4,0,7);q.fill();}if(k===3)q.fillRect(6,5,18,4);q.fillStyle="#6a3f7a";q.fillRect(9,5,4,2);q.fillRect(6,25,3,2);},[14,8,26]);
     const b=Math.abs(Math.sin(t*(up?9:3)+i*1.7))*(up?16:4),X=(i+.5)*W/nc,z=wide?2:1.7;if(up||i%3===0){x.fillStyle="#24153a";x.fillRect(X-15*z,gy+H*.2-46*z-b,4*z,24*z);x.fillRect(X+11*z,gy+H*.2-46*z-b,4*z,24*z);}RMK.put(x,c,X,gy+H*.2+8-b,z,{ay:1});}}
  if(!md)moon();
  {const y=Y(this.mk());if(y>-20&&y<H+20){x.fillStyle="#9bf07a";for(let i=0;i<W/16;i++)x.fillRect(i*16+((t*20)%16)-16,y,9,3);x.font="700 15px 'Chakra Petch','IBM Plex Sans Thai',sans-serif";x.textAlign="right";x.lineWidth=4;x.strokeStyle="#120c22";const tx=`${this.who()} ${this.mk()} 米`;x.strokeText(tx,W-10,y-8);x.fillText(tx,W-10,y-8);}}
  const F=S.fly,flying=F&&(S.phase==="fly"||S.phase==="show"),sc=wide?2.6:2.2,rk=this.rocket(),a=(S.phase==="aim"?S.ang:S.lockAng&&S.phase!=="intro"&&S.phase!=="end"?S.lockAng:0)*Math.PI/180,cx=W/2;
  if(!flying||gy<H+200){/* launch frame and Tabtim */const fr=RMK.pix("frame",60,64,q=>{q.fillStyle="#9c7a3c";for(const p of [[10,2,4,60],[46,2,4,60]])q.fillRect(...p);q.fillStyle="#c9a25c";q.fillRect(11,2,2,60);q.fillRect(47,2,2,60);q.fillStyle="#8a6a30";for(let i=0;i<4;i++)q.fillRect(8,10+i*15,44,3);q.fillStyle="#e84a8a";q.fillRect(8,10,44,1);q.fillRect(8,40,44,1);});RMK.put(x,fr,cx,gy+30,sc*.95,{ay:1});
   const hp=S.phase==="end"&&S.best>=this.mk()||F&&F.pass,th=wide?150:112;drawFrame(x,img("tabtim_sheet.png"),hp?ROW.win:S.phase==="fly"?ROW.guard:ROW.idle,Math.floor(t*4)%4,cx-(wide?170:W*.29),gy+44,th,false);}
  if(flying){const sh=F.t<.45?Math.sin(now/16)*3:0;S.dx=Math.tan(a)*S.alt*PX*.22;S.rx=cx+Math.max(-W*.34,Math.min(W*.34,S.dx))+sh;S.ry=Y(S.alt)-20;const gone=F.done!=null;
   if(!gone){const R=S.ry+34*sc*Math.cos(a),X=S.rx-34*sc*Math.sin(a),big=F.kick&&F.t-F.kick<.5?1.7:1;for(let i=0;i<7;i++){const q=i/7,w=(12-q*8)*big;x.fillStyle=["#fff3b0","#ffd34d","#ffb03a","#ff8a3a","#e85a2a","#8a4a5a","#5a4060"][i];x.fillRect(X-w/2+Math.sin(t*30+i)*2,R+q*56*big,w,10*big);}
     if(Math.random()<.8)(S.P=S.P||[]).push({x:X,y:R+30,vx:(Math.random()-.5)*50,vy:160+Math.random()*120,g:0,l:.7,t:0,c:["#d8c8e8","#b0a0c4","#ffb060"][Math.floor(Math.random()*3)],s:9});
     RMK.put(x,rk,S.rx,S.ry,sc,{r:a});
     const b=!F.boom&&F.B.find(b=>!b.g&&F.t>b.t-.6);if(b){const u=(F.t-(b.t-.6))/.6,R2=34+Math.max(0,1-u)*74,n=28;for(let i=0;i<n;i++){const q=i/n*6.283;x.fillStyle="#ffd34d";x.fillRect(S.rx+Math.cos(q)*34-3,S.ry+Math.sin(q)*34-3,6,6);x.fillStyle=u>.86&&u<1.14?"#fff":"#ff8ac0";x.fillRect(S.rx+Math.cos(q)*R2-4,S.ry+Math.sin(q)*R2-4,8,8);}}}
   else if(!F.boom&&F.tgt>=this.mk()){const e=F.t-F.done+(S.phase==="show"?(S.sw=(S.sw||0)+S.dt):(S.sw=0,0));if(S.cat)this.catBurst(x,S.rx,S.ry,e);else{pfxDraw(x,"firework-burst",S.rx,S.ry,e*1000,wide?1.9:1.45);if(e>.45)pfxDraw(x,"firework-burst",S.rx-W*.26,S.ry+60,(e-.45)*1000,1);if(e>.8)pfxDraw(x,"firework-burst",S.rx+W*.27,S.ry+40,(e-.8)*1000,1,true);}}
   }
  else{const sh=S.phase==="pow"&&!RMK.calm()?Math.sin(now/22)*S.pow/40:0;S.rx=cx+sh;S.ry=gy-40;x.save();x.translate(cx+sh,gy+22);x.rotate(a);x.drawImage(rk,-10*sc,-74*sc,20*sc,74*sc);x.restore();
   if(S.phase==="aim"){const R=Math.min(W*.4,190),oy=gy+22,n=25;for(let i=0;i<n;i++){const g=(i/(n-1)*2-1)*42,q=g*Math.PI/180,z=Math.abs(g)<5?2:Math.abs(g)<13?1:0,s=z===2?13:z?10:7,X=cx+Math.sin(q)*R,Y=oy-Math.cos(q)*R;x.fillStyle="#120c22";x.fillRect(X-s/2-3,Y-s/2-3,s+6,s+6);x.fillStyle=z===2?"#ffd34d":z?"#d99a1c":"#c9bfe6";x.fillRect(X-s/2,Y-s/2,s,s);}const q=a;x.fillStyle="#fff";for(let i=0;i<4;i++)x.fillRect(cx+Math.sin(q)*(R-22-i*9)-3,oy-Math.cos(q)*(R-22-i*9)-3,7,7);}
   if(S.phase==="pow"){const bw=Math.min(W*.86,520),bx=cx-bw/2,by=H*.2,bh=28;x.fillStyle="#120c22";x.fillRect(bx-5,by-5,bw+10,bh+10);x.fillStyle="#3a2a4a";x.fillRect(bx,by,bw,bh);x.fillStyle="#d99a1c";x.fillRect(bx+bw*.7,by,bw*.08,bh);x.fillStyle="#ffd34d";x.fillRect(bx+bw*.78,by,bw*.14,bh);x.fillStyle="#d8302a";x.fillRect(bx+bw*.95,by,bw*.05,bh);x.fillStyle="#ff8a3a";for(let i=0;i<bw*S.pow/100/9;i++)x.fillRect(bx+i*9,by+8,7,bh-16);x.fillStyle="#fff";x.fillRect(bx+bw*S.pow/100-3,by-6,7,bh+12);
     x.font="700 16px 'Chakra Petch','IBM Plex Sans Thai',sans-serif";x.textAlign="left";x.lineWidth=4;x.strokeStyle="#120c22";x.fillStyle="#ffe9b0";x.strokeText("火药",bx,by-14);x.fillText("火药",bx,by-14);if(Math.random()<S.pow/130)(S.P=S.P||[]).push({x:cx+(Math.random()-.5)*20,y:gy+24,vx:(Math.random()-.5)*110,vy:-20,g:-20,l:.8,t:0,c:"#c9bfd8",s:8});}}
  RMK.parts(S,x,S.dt||.016);},
 CAT:["o...........o","oo.........oo","opo.......opo","ooooooooooooo","ooooooooooooo","ookkoooookkoo","ookkoooookkoo","oooooopoooooo","wooowwwwwooow",".ooowwwwwooo.","..ooooooooo.."],
 catBurst(x,cx,cy,e){const q=Math.min(1,e/.5),z=1-Math.pow(1-q,3),fall=Math.max(0,e-1.6),C={o:"#ff9a3a",k:"#3a1a10",w:"#fff3dc",p:"#ff7aa8"};this.CAT.forEach((r,j)=>[...r].forEach((c,i)=>{if(c==="."||e>3)return;if(e>1.7&&(i*7+j*13)%10<(e-1.7)*10)return;const s=9;x.fillStyle=C[c];x.fillRect(Math.round(cx+(i-6)*14*z-s/2),Math.round(cy+(j-5)*14*z+fall*fall*50-s/2),s,s);}));},
 skip(dt){const S=this.st;if(S.t0)S.t0+=dt*1000;},
 close(){const S=this.st,el=this.el();this.st=null;if(el)el.remove();if(S){RMK.back(S);S.done&&S.done(S.best,{sc:S.shots.reduce((a,s)=>a+s.h,0),star:S.best>=this.MARK+22*mgK()+30?3:S.best>=this.MARK+22*mgK()?2:S.best>=this.MARK+22*mgK()-50?1:0});}}};

/* ---------- 3) Chaba — the sail through the karsts, seen from behind the boat ---------- */
const RG_SAIL={st:null,T:22,tt(){return (this.st&&this.st.storm?27:this.T)+mgK()*5;},el(){return document.getElementById("rgsail");},
 open(done,opt){const el=RMK.shell("rgsail");this.st={phase:"intro",done,storm:!!(opt&&opt.storm),X:0,vx:0,dir:0,scroll:0,rocks:[],shells:[],gap:60,boost:0};
  el.onclick=e=>{const b=e.target.closest("[data-sl]");if(!b)return;const a=b.dataset.sl;if(a==="go"||a==="again")this.start();else if(a==="end")this.close();};
  const drag=e=>{const S=this.st;if(!S||S.phase!=="play")return;const r=RMK.q(this,".rmst").getBoundingClientRect();S.goal=Math.max(-1,Math.min(1,(e.clientX-r.left-r.width/2)/this.hw()));};
  el.onpointerdown=e=>{const S=this.st,k=e.target.closest("[data-sd]");if(!S||S.phase!=="play")return;if(k){e.preventDefault();S.goal=null;S.dir=+k.dataset.sd;}else if(e.target.closest("[data-slsail]")){e.preventDefault();this.sail();}else if(e.target.closest(".rmst")){e.preventDefault();S.drag=1;drag(e);}};
  el.onpointermove=e=>{if(this.st&&this.st.drag)drag(e);};el.onpointerup=el.onpointercancel=e=>{const S=this.st;if(!S)return;if(e.target.closest&&e.target.closest("[data-sd]"))S.dir=0;if(S.drag){S.drag=0;S.goal=null;}};
  el.addEventListener("pointerout",e=>{if(e.target.closest&&e.target.closest("[data-sd]")&&this.st)this.st.dir=0;});
  if(!this.kd){this.kd=e=>{const S=this.st;if(!S||S.phase!=="play")return;const k=e.key.toLowerCase();if(k==="arrowleft"||k==="a")S.dir=-1;else if(k==="arrowright"||k==="d")S.dir=1;else if(k===" "){e.preventDefault();if(!e.repeat)this.sail();}};
   this.ku=e=>{const S=this.st;if(S&&["ArrowLeft","ArrowRight","a","d","A","D"].includes(e.key))S.dir=0;};document.addEventListener("keydown",this.kd);document.addEventListener("keyup",this.ku);}
  RMK.music(this.st,"epic");this.draw();RMK.loop(this);},
 hw(){const S=this.st;return Math.min((S.W||340)*.4,300);},
 draw(){const S=this.st;if(!S)return;
  if(S.phase==="intro"){RMK.hud(this,`<span class="sp center"><b>${S.storm?"穿越拉威风暴":"用帆船引开帮派的船"}</b></span>`);RMK.pan(this,`<h3>${S.storm?"穿越拉威风暴":"用帆船引开帮派的船"}</h3>`+RMK.who("chaba","happy",S.storm?"…雨很大，礁石比上次还密。按左右或拖动来躲。风来了就按张帆。我哥会用对讲机指路":"…按左右或拖动来躲礁石，风来了就按张帆，顺便捡贝壳。他们的船重，追不上我们")+`<p class="center meta">别让帮派的船追上，坚持 ${this.tt()} 秒</p>`);RMK.ctl(this,`<button class="btn primary" data-sl="go">出海 ▸</button>`);}
  else if(S.phase==="play"){RMK.hud(this,`<span>距离</span><div class="rmbar" id="slbar"><b id="slgap"></b></div><span><b id="slt">${this.tt()}</b> 秒</span>`);RMK.pan(this,"");RMK.ctl(this,`<button class="btn" data-sd="-1" aria-label="向左转">◀ 左</button><button class="btn" id="slsail" data-slsail>张帆</button><button class="btn" data-sd="1" aria-label="向右转">右 ▶</button>`);}
  else if(S.phase==="end"){const st=S.win?(S.hits<=1&&S.sh>=18?3:S.hits<=3?2:1):0;RMK.hud(this,`<span class="sp center"><b>${S.win?"逃掉了":"追逐结束"}</b></span>`);
   RMK.pan(this,`<h3>${S.win?(S.storm?"成功引开快艇了！":"帮派的船撞上礁石区了！"):(S.storm?"风暴太强了……":"帮派的船追上来了……")}</h3>${RMK.stars(st)}<p class="center">${S.win?"快艇冲进礁石区，螺旋桨撞坏了。查芭的帆船悠悠地漂了过去":"还没驶出礁石区，帮派的船就贴了上来。正好，水警的船灯出现在海湾口"}</p><div class="res"><span>贝壳 ${S.sh}</span><span>擦过礁石 ${S.near}</span><span>撞礁 ${S.hits}</span></div>`);
   RMK.ctl(this,(S.win?"":`<button class="btn" data-sl="again">再试一次</button>`)+`<button class="btn primary" data-sl="end">继续 ▸</button>`);}},
 start(){const S=this.st;Object.assign(S,{phase:"play",X:0,vx:0,dir:0,goal:null,gap:60,t:0,rocks:[],shells:[],gust:null,nr:.1,ng:2.2,ns:.8,path:0,hits:0,near:0,sh:0,gusts:0,boost:0,shake:0,fin:null,P:[]});this.draw();RMK.go(this);},
 F0:.82,C:2,
 step(dt,now){const S=this.st;S.dt=dt;S.shake=Math.max(0,(S.shake||0)-dt);
  if(S.phase==="out"){S.fin+=dt;S.scroll+=dt*(S.win?9:4);for(const r of S.rocks)r.d-=9*dt;S.rocks=S.rocks.filter(r=>r.d>1.05);/* v1.91.538: rocks that had gone past the camera came back as ghosts in the sky */if(S.win&&S.fin>1.05&&!S.bang){S.bang=1;S.shake=.5;RMK.sfx("kd");RMK.burst(S,S.gx,S.gy,70,["#ffd34d","#ff8a3a","#e8f7ff","#8a7a6a","#3a2a3a"],420,420,1.3,10);RMK.pop(this,S.gx,S.gy-50,"轰隆！","p big");}
   if(S.fin>(S.win?2.1:1.3)){S.phase="end";this.draw();RMK.sfx(S.win?"win":"lose");}return;}
  if(S.phase!=="play"){S.scroll+=dt*4;return;}
  S.t+=dt;const t=S.t,v=(14+mgK()*1.3+t*.27)*(S.boost>0?1.35:1);S.scroll+=v*dt;S.boost=Math.max(0,S.boost-dt);
  let w=S.dir;if(S.goal!=null){const q=S.goal-S.X;w=Math.max(-1,Math.min(1,q*7));}S.vx+=(w*2.1-S.vx)*Math.min(1,dt*11);S.X=Math.max(-1.05,Math.min(1.05,S.X+S.vx*dt));
  if(t>=S.nr&&t<this.tt()-2){S.path=Math.max(-.8,Math.min(.8,S.path+(Math.random()-.5)*1.1));const n=S.storm&&Math.random()<.2?2:1;for(let i=0;i<n;i++){let X=0,k=0;do{X=Math.random()*2.3-1.15;}while(Math.abs(X-S.path)<.42&&k++<12);S.rocks.push({X,d:27,r:.15+Math.random()*.1,k:Math.floor(Math.random()*3),in:1});}
   for(const s of [-1,1])if(Math.random()<.8)S.rocks.push({X:s*(1.6+Math.random()*2.6),d:28,r:.3+Math.random()*.25,k:Math.floor(Math.random()*3)});S.nr=t+Math.max(.42,.79-t*.014)*(S.storm?.9:1);}
  if(t>=S.ns&&t<this.tt()-3){for(let i=0;i<3;i++)S.shells.push({X:S.path,d:27+i*2.4});S.ns=t+1.55;}
  if(t>=S.ng&&!S.gust&&t<this.tt()-3){S.gust={X:0,d:27,L:12};S.ng=t+3.2+Math.random()*.9;}
  const bd=this.C/this.F0;for(const r of S.rocks){const p=r.d;r.d-=v*dt;if(r.in&&!r.hit&&p>bd-.35&&r.d<=bd+.25){const q=Math.abs(r.X-S.X);if(q<r.r+.13){r.hit=1;r.near=1;S.hits++;S.gap-=11;S.shake=.35;S.vx=(S.X>=r.X?1:-1)*1.6;RMK.sfx("rgbump");RMK.sfx("rgsplash");RMK.pop(this,this.sx(S.X),S.by-90,"撞礁了！","m");RMK.burst(S,this.sx(S.X),S.by,28,["#e8f7ff","#9be0ff","#c9bfa8"],300,520,.8,7);}
     else if(r.d<bd-.2&&!r.near&&q<r.r+.27){r.near=1;S.near++;S.gap=Math.min(100,S.gap+2);RMK.pop(this,this.sx(S.X)+50,S.by-70,"好险！","g");RMK.sfx("tick");}}}
  S.rocks=S.rocks.filter(r=>r.d>1.05);
  for(const s of S.shells){s.d-=v*dt;if(!s.got&&s.d<bd+.4&&s.d>bd-.5&&Math.abs(s.X-S.X)<.24){s.got=1;S.sh++;S.gap=Math.min(100,S.gap+2.5);try{AU.coin&&AU.coin(S.sh%8);}catch(e){}RMK.burst(S,this.sx(s.X),S.by-20,10,["#ffd34d","#ffc2dc","#fff"],170,200,.6,6);}}S.shells=S.shells.filter(s=>s.d>1.1&&!s.got);
  let hot=false;if(S.gust){S.gust.d-=v*dt;if(S.gust.d+S.gust.L<bd)S.gust=null;else hot=S.gust.d<bd+.5;}if(hot!==S.hot){S.hot=hot;const b=document.getElementById("slsail");if(b){b.classList.toggle("hot",hot);b.textContent=hot?"快张帆！":"张帆";}}
  S.gap=Math.min(100,S.gap+(S.boost>0?9:-(S.storm?3.5:3.7))*dt);const g=document.getElementById("slgap"),B=document.getElementById("slbar"),T=document.getElementById("slt");if(g)g.style.width=Math.max(0,S.gap)+"%";if(B)B.classList.toggle("low",S.gap<30);if(T)T.textContent=Math.max(0,Math.ceil(this.tt()-t));
  if(S.storm&&t>(S.nl||4)){S.nl=t+5+Math.random()*4;S.fl=.3;RMK.sfx("whthud");}S.fl=Math.max(0,(S.fl||0)-dt);
  if(S.gap<=0||t>=this.tt())this.finish(S.gap>0);},
 sail(){const S=this.st;if(!S||S.phase!=="play")return;if(!S.hot||!S.gust){RMK.sfx("miss");return;}S.gust=null;S.hot=false;S.boost=1.9;S.gusts++;S.gap=Math.min(100,S.gap+9);const b=document.getElementById("slsail");if(b){b.classList.remove("hot");b.textContent="张帆";}RMK.sfx("rgwind2");RMK.pop(this,this.sx(S.X),S.by-130,"满帆！","p");},
 finish(win){const S=this.st;if(S.phase!=="play")return;S.win=win;S.phase="out";S.fin=0;S.bang=0;S.shells=[];S.gust=null;S.boost=0;S.side=S.X>0?-1:1;RMK.ctl(this,"");if(!win){S.gap=0;RMK.sfx("miss");}},
 sx(X){const S=this.st;return (S.W||340)/2+(X-(S.cam||0))*this.hw();},
 rock(k){return RMK.pix("karst"+k,56,64,x=>{const S=[[6,60,9,30,16,12,24,4,33,8,40,20,47,34,51,60],[4,60,7,40,14,26,20,30,26,8,36,3,44,16,48,44,52,60],[3,60,8,44,18,36,28,24,38,28,46,42,53,60]][k];RMK.poly(x,"#8d86a8",...S);const T=[[24,4,33,8,40,20,47,34,51,60,34,60,30,34,26,18],[36,3,44,16,48,44,52,60,38,60,34,36,32,16],[28,24,38,28,46,42,53,60,34,60,30,42]][k];RMK.poly(x,"#5b5480",...T);
   x.fillStyle="#b8b2cc";for(const q of [[[14,24,4,10],[11,38,5,8],[20,16,3,8]],[[24,14,4,12],[12,34,4,10],[22,34,4,8]],[[16,42,5,6],[24,32,4,7]]][k])x.fillRect(...q);x.fillStyle="#48426a";for(const q of [[[38,34,3,12],[43,46,3,8]],[[42,26,3,12],[45,46,3,8]],[[42,44,3,9],[36,36,3,8]]][k])x.fillRect(...q);
   x.fillStyle="#3f8a4a";for(const q of [[[18,8,16,6],[14,14,7,5],[34,16,6,5]],[[27,4,14,6],[14,25,8,5],[38,14,7,5]],[[22,24,16,6],[14,34,8,4]]][k])x.fillRect(...q);x.fillStyle="#7ac85a";for(const q of [[[19,6,9,3],[15,13,4,2]],[[28,3,8,3],[15,24,5,2]],[[23,23,9,3]]][k])x.fillRect(...q);});},
 boat(){return RMK.pix("sboat",60,30,x=>{RMK.poly(x,"#b5342a",4,6,56,6,48,27,12,27);RMK.poly(x,"#e2574a",4,6,56,6,54,12,6,12);x.fillStyle="#f4e8d0";x.fillRect(4,4,52,4);x.fillStyle="#7a1f1a";x.fillRect(14,22,32,5);x.fillStyle="#ffd34d";x.fillRect(22,14,16,4);x.fillStyle="#5a1814";x.fillRect(28,18,4,11);});},
 sailp(b){return RMK.pix("ssail"+b,64,84,x=>{const q=b?14:5;x.fillStyle="#6a4428";x.fillRect(30,1,4,82);x.beginPath();x.moveTo(35,4);x.quadraticCurveTo(50+q,40,60,72);x.lineTo(35,72);x.closePath();x.fillStyle=b?"#ffe9a8":"#f6efe0";x.fill();x.beginPath();x.moveTo(29,14);x.quadraticCurveTo(18-q,44,8,72);x.lineTo(29,72);x.closePath();x.fillStyle=b?"#ffc24a":"#ff8a5a";x.fill();x.fillStyle="rgba(120,60,90,.28)";x.fillRect(35,40,20+q,3);x.fillRect(35,56,24,3);x.fillStyle="#e23b4e";x.fillRect(38,26,7,7);x.fillStyle="#6a4428";x.fillRect(6,72,54,3);x.fillStyle="#ff5a9a";x.fillRect(34,1,9,4);});},
 gang(){return RMK.pix("gboat",92,56,x=>{RMK.poly(x,"#23202e",4,26,88,26,78,53,14,53);RMK.poly(x,"#3b364c",4,26,88,26,86,34,6,34);x.fillStyle="#d8302a";x.fillRect(7,36,78,3);x.fillStyle="#8fb8d8";RMK.poly(x,"#6a90b4",26,13,66,13,72,26,20,26);x.fillStyle="#15121e";for(const q of [[30,3],[50,1]]){x.fillRect(q[0],q[1]+6,14,18);x.fillRect(q[0]+2,q[1],10,9);}x.fillStyle="#6a5a7a";x.fillRect(34,40,24,14);x.fillStyle="#a8a0b8";x.fillRect(37,42,18,4);x.fillStyle="#ff3a3a";x.fillRect(8,28,5,4);x.fillRect(79,28,5,4);});},
 paint(x,W,H,now){const S=this.st,t=now/1000,h0=Math.round(H*(W>620?.4:.34)),hw=this.hw(),C=this.C,cx=W/2,st=S.storm;S.cam=(S.cam||0)+((S.X||0)*.32-(S.cam||0))*Math.min(1,(S.dt||.016)*5);const cam=S.cam;S.by=h0+(H-h0)*this.F0;
  x.save();if(S.shake>0&&!RMK.calm())x.translate(Math.sin(now/17)*7*S.shake*2,Math.cos(now/13)*5*S.shake*2);
  /* sky and islands: the top of the Andaman background, sliding against the helm */
  const im=img("bg_andaman.webp");if(im.complete&&im.naturalWidth){const wd=W>620,sh=Math.min(300,(wd?1180:1000)*h0/W),sw=sh*W/h0,sx=Math.max(wd?90:270,Math.min(1280-sw,300+(1280-300-sw)*(W>620?.5:.28)+cam*60));x.save();x.imageSmoothingEnabled=true;x.drawImage(im,sx,304-sh,sw,sh,-8,0,W+16,h0);S.mx=(558-sx)/sw*(W+16)-8;x.restore();}else RMK.grad(x,0,0,W,h0,"#141040","#4a3a8a");
  if(st){RMK.grad(x,-8,0,W+16,h0,"rgba(8,8,24,.9)","rgba(30,30,60,.72)");for(let i=0;i<7;i++){const q=((i*173+t*22)%(W+240))-120;x.fillStyle=i%2?"#1c1b34":"#262544";for(let k=0;k<4;k++)x.fillRect(q+k*30-(k%2)*10,8+(i%3)*18-(k%2)*8,64,26);}if(S.fl>0){x.fillStyle=`rgba(200,210,255,${S.fl*.55})`;x.fillRect(-8,0,W+16,h0);x.fillStyle="#fff";let lx=W*.72,ly=0;while(ly<h0){x.fillRect(lx,ly,4,14);lx+=[8,-11,6,9,-14,5,-7][Math.floor(ly/12)%7];ly+=12;}}}
  /* sea in bands that rush toward us */
  const mo=(S.mx||W*.5)/W;for(let y=h0;y<H+8;y+=3){const f=(y-h0+1)/(H-h0),z=C/f,b=Math.floor(z*1.1+S.scroll*1.1),k=Math.min(1,f*1.1),A=st?[16,26,56]:[24,40,104],B=st?[24,58,84]:[18,96,140],m=(b%2+2)%2?1.09:.95;x.fillStyle=`rgb(${A.map((v,i)=>Math.round((v+(B[i]-v)*k)*m))})`;x.fillRect(-8,y,W+16,3);
   if(!st){const n=3+Math.round(f*4);for(let i=0;i<n;i++){const gx=W*mo+Math.sin(y*12.9+i*78.2+Math.floor(t*5+i)*3.1)*(18+f*70);x.fillStyle=`rgba(255,240,200,${.6-f*.35})`;x.fillRect(gx,y,6+f*16,2);}}}
  for(let i=0;i<26;i++){const d=((i*1.9-S.scroll)%26+26)%26+1.2,f=C/d;if(f>1.3)continue;const X=((i*.77)%4.4)-2.2,X1=cx+(X-cam)*hw*f/this.F0,Y=h0+(H-h0)*f,s=f/this.F0;x.fillStyle=`rgba(200,236,255,${Math.min(.75,.2+f*.6)})`;x.fillRect(X1,Y,34*s,Math.max(1,3*s));x.fillRect(X1+10*s,Y-3*s,16*s,Math.max(1,3*s));}
  const pr=(X,d)=>{const f=C/d;return {x:cx+(X-cam)*hw*f/this.F0,y:h0+(H-h0)*f,s:f/this.F0};};
  /* wind lane */
  if(S.gust){const g=S.gust,a=pr(g.X,Math.max(1.5,g.d)),b=pr(g.X,Math.max(1.6,g.d+g.L)),w=1.7*hw;x.fillStyle=S.hot?"rgba(255,226,120,.34)":"rgba(255,226,120,.18)";x.beginPath();x.moveTo(b.x-w*b.s,b.y);x.lineTo(b.x+w*b.s,b.y);x.lineTo(a.x+w*a.s,a.y);x.lineTo(a.x-w*a.s,a.y);x.fill();for(let i=0;i<20;i++){const d=g.d+((i*.8-t*9)%g.L+g.L)%g.L;if(d<1.5)continue;const p=pr(((i*.61)%3.2)-1.6,d);x.fillStyle="#fff3b0";x.fillRect(p.x-3*p.s,p.y,6*p.s,30*p.s);x.fillRect(p.x-8*p.s,p.y+6*p.s,16*p.s,5*p.s);}}
  /* far to near: karsts, shells, then the boat at its place */
  const shell=RMK.pix("shell",16,14,q=>{q.fillStyle="#ff9ac0";q.beginPath();q.arc(8,8,6,Math.PI,0);q.fill();RMK.poly(q,"#ff9ac0",2,8,14,8,9,13,7,13);q.fillStyle="#ffe0ee";for(const i of [4,7,10])q.fillRect(i,4,1,6);});
  const L=[...S.rocks.map(r=>({d:r.d,r})),...S.shells.map(s=>({d:s.d,s}))].sort((a,b)=>b.d-a.d),bd=C/this.F0;let boat=false;const dt=S.dt||.016;
  const drawBoat=()=>{boat=true;const bx=cx+((S.X||0)-cam)*hw,by=S.by+Math.sin(t*3)*(st?6:3),big=W>620?Math.min(1.5,Math.max(1,H/350)):1,til=(S.vx||0)*.12+Math.sin(t*2)*(st?.07:.03),bo=S.boost>0?1:0;S.bx=bx;
   x.fillStyle="rgba(232,247,255,.85)";for(let i=0;i<9;i++){const q=(i/9+t*1.6)%1;x.fillRect(bx-(26+q*44)*big-(S.vx||0)*q*30,by+(12+q*44)*big,(12-q*6)*big,4);x.fillRect(bx+(16+q*44)*big-(S.vx||0)*q*30,by+(12+q*44)*big,(12-q*6)*big,4);}
   x.save();x.translate(bx,by);x.rotate(til);const sl=this.sailp(bo);x.drawImage(sl,-32*1.75*big,(-84*1.75-6)*big,64*1.75*big,84*1.75*big);drawFrame(x,img("chaba_sheet.png"),S.phase==="end"&&S.win?ROW.win:bo?ROW.win:ROW.guard,Math.floor(t*4)%4,(S.vx<-.2?14:-14)*big,2*big,86*big,(S.vx||0)<-.2);const b=this.boat();x.drawImage(b,-54*big,-9*big,108*big,54*big);x.restore();
   if(bo&&Math.random()<.7)(S.P=S.P||[]).push({x:bx+(Math.random()-.5)*W*.8,y:h0+Math.random()*(H-h0)*.7,vx:0,vy:520,g:0,l:.35,t:0,c:"#fff3b0",s:5});};
  for(const o of L){if(!boat&&o.d<bd)drawBoat();const p=pr(o.r?o.r.X:o.s.X,o.d);if(p.x<-200||p.x>W+200)continue;if(o.r){const r=o.r,w=r.r*2.9*hw*p.s,k=w/56,a=Math.min(1,(28-o.d)/3);x.globalAlpha=a*(o.d<bd-.25?Math.max(.25,1-(bd-.25-o.d)*1.3):1);x.drawImage(this.rock(r.k),p.x-w/2,p.y-60*k,w,64*k);x.fillStyle="#e8f7ff";const q=Math.sin(t*5+r.X*9)*3*p.s;x.fillRect(p.x-w*.52-q,p.y-3*p.s,w*1.04+q*2,4*p.s);x.fillRect(p.x-w*.4,p.y+3*p.s,w*.8,3*p.s);x.globalAlpha=1;}
   else RMK.put(x,shell,p.x,p.y-8*p.s+Math.sin(t*6+o.d)*3*p.s,2.5*p.s*(W>620?1.4:1),{});}
  if(!boat)drawBoat();
  /* the gang behind us: beams first, then the bow when they are close */
  if(S.phase==="play"||S.phase==="out"){const n=1-Math.max(0,S.gap)/100,sd=S.phase==="out"?S.side:(S.sd=(S.sd==null?1:S.sd)+((S.X>0?-1:1)-(S.sd==null?1:S.sd))*Math.min(1,dt*1.5));let gx=cx+sd*hw*.95,gy=H+90-Math.max(0,(48-S.gap)/48)*105,gs=(W>620?2:1.35);
   if(S.phase==="out"&&S.win){const u=Math.min(1,S.fin/1.05);gy=H+40-(H-h0)*.62*u;gs*=1-.52*u;gx=cx+S.side*hw*(.95-.1*u);const rk=this.rock(1),w=hw*.95;const ry=h0+(H-h0)*.42;x.drawImage(rk,cx+S.side*hw*.8-w/2,ry-w*1.02,w,w*1.14);x.fillStyle="#e8f7ff";x.fillRect(cx+S.side*hw*.8-w*.52,ry+2,w*1.04,5);x.fillRect(cx+S.side*hw*.8-w*.4,ry+11,w*.8,3);}
   S.gx=gx;S.gy=gy;const al=(S.phase==="out"&&S.win?.3:.1+n*.3);for(const q of [-1,1]){{const g=x.createLinearGradient(0,gy-20*gs,0,h0+(H-h0)*.25),v=al*1.5*(.9+Math.sin(now/70)*.1);g.addColorStop(0,`rgba(255,240,170,${v})`);g.addColorStop(1,"rgba(255,240,170,0)");x.fillStyle=g;}x.beginPath();x.moveTo(gx+q*26*gs-6,gy-20*gs);x.lineTo(gx+q*26*gs+6,gy-20*gs);x.lineTo(gx-sd*hw*.5+q*60+60,h0+(H-h0)*.3);x.lineTo(gx-sd*hw*.5+q*60-60,h0+(H-h0)*.3);x.fill();}
   if(gy<H+80&&!(S.phase==="out"&&S.win&&S.bang))RMK.put(x,this.gang(),gx,gy+Math.sin(t*9)*2,gs,{ay:.6,r:Math.sin(t*4)*.03});
   if(S.phase==="out"&&S.win&&S.bang)pfxDraw(x,"heavy-landing",gx,gy,(S.fin-1.05)*1000,1.6);
   if(S.phase==="play"&&S.gap<30){x.fillStyle=`rgba(255,40,40,${(.12+.1*Math.sin(now/110))*(1-S.gap/30)})`;x.fillRect(-8,H-H*.3,W+16,H*.3);}}
  if(S.phase==="out"&&!S.win||S.phase==="end"&&!S.win){const q=Math.floor(t*5)%2;x.fillStyle=q?"rgba(60,110,255,.4)":"rgba(255,60,60,.35)";x.fillRect(W*.1,h0-14,W*.24,26);x.fillStyle="#fff";x.fillRect(W*.2,h0-6,26,8);x.fillStyle=q?"#4a8aff":"#ff4a4a";x.fillRect(W*.2+9,h0-13,8,7);}
  if(st){x.fillStyle="rgba(190,214,255,.5)";for(let i=0;i<70;i++){const q=(i*97.3+t*(620+i%5*60))%(H+40);x.fillRect((i*53.7+q*-.25+W*2)%W,q-20,2,16);}}
  x.restore();RMK.parts(S,x,dt);},
 close(){const S=this.st,el=this.el();this.st=null;if(el)el.remove();if(S){RMK.back(S);S.done&&S.done(!!S.win,{sc:S.t?Math.max(0,Math.round((S.win?500:0)+(S.t||0)*10+(S.sh||0)*20+(S.near||0)*25-(S.hits||0)*20)):0,star:S.win?(S.hits<=1&&S.sh>=18?3:S.hits<=3?2:1):0});}}};

/* ---------- 4) Alicia — Sportygal live: the notes are the tune. Hit one and she sings it, miss and the line goes quiet ---------- */
const RG_SING={st:null,get BPM(){return 128+mgK()*9;},LEAD:1.95,el(){return document.getElementById("rgsing");},
 /* our own little idol tune, 13 bars of eighths; 0 = rest. Chord per bar below */
 MEL:[76,0,79,0,81,0,79,0, 74,0,0,0,76,0,79,0, 76,0,72,0,74,0,76,0, 72,0,0,0,69,0,72,0, 76,0,79,0,81,0,84,0, 83,0,79,0,0,0,81,0, 81,0,79,0,76,0,74,0, 77,0,76,0,74,0,0,0,
  84,0,84,83,0,0,81,0, 79,0,0,0,79,0,81,0, 81,0,81,79,0,0,76,0, 74,0,76,0,77,0,79,0, 84,0,0,0,0,0,0,0],
 CH:[[48,60,64,67],[43,59,62,67],[45,60,64,69],[41,60,65,69],[48,60,64,67],[43,59,62,67],[45,60,64,69],[43,59,62,65],[48,64,67,72],[43,62,67,71],[45,64,69,72],[41,65,69,72],[48,64,67,72]],
 hate:["漂亮但不会打","偶像干嘛来打拳","去唱你的歌，别来碰拳赛","纯靠脸卖","替赞助商累"],
 cheer:[["梅贝尔","艾丽西亚加油！！一起冲！","m"],["米妮","谁敢酸我朋友，吃我一记灌篮！","m"],["粉丝","声音超好听～～","c"],["粉丝","真正的泰拳公主","c"],["粉丝","谢谢你还愿意唱给我们听","c"],["梅贝尔","Sportygal不抛下自己人！","m"]],
 chart(){const s=60/this.BPM/2,N=[];let l=0,pv=0;this.MEL.forEach((m,i)=>{if(!m||i%2)return;/* off-beat notes sing themselves while she is steady */if(pv)l=m>pv?1:m<pv?0:1-l;pv=m;N.push({t:this.LEAD+i*s,l,m,i});if(i===96)N.push({t:this.LEAD+i*s,l:1-l,m:m-5,i});});return N;},
 open(done,opt){const el=RMK.shell("rgsing");this.st={phase:"intro",done,bg:opt&&opt.bg||"tvstudio",p:0,g:0,m:0,combo:0,best:0,view:1200,feedN:0,fl:[0,0]};["alicia_casual","alicia_casual_pout","npc_mabelle","npc_minnie","npc_mabelle_excited","npc_minnie_smirk"].forEach(k=>img(k+".webp"));
  el.onclick=e=>{const b=e.target.closest("[data-sg]");if(!b)return;const a=b.dataset.sg;if(a==="go"||a==="again")this.start();else if(a==="end")this.close();};
  el.onpointerdown=e=>{const S=this.st;if(!S||S.phase!=="play")return;const b=e.target.closest("[data-ln]");if(b){e.preventDefault();this.tap(+b.dataset.ln);}else if(e.target.closest(".rmst")){e.preventDefault();const r=RMK.q(this,".rmst").getBoundingClientRect();this.tap(e.clientX-r.left<r.width/2?0:1);}};
  if(!this.kd){this.kd=e=>{const S=this.st;if(!S||S.phase!=="play"||e.repeat)return;const k=e.key.toLowerCase();if(k==="f"||k==="arrowleft")this.tap(0);else if(k==="j"||k==="arrowright")this.tap(1);};document.addEventListener("keydown",this.kd);}
  this.st.pm0=1;RMK.music(this.st,null);this.draw();RMK.loop(this);},
 draw(){const S=this.st;if(!S)return;RMK.hud(this,`<span>LIVE <b id="sgv">${S.view.toLocaleString()}</b> 人观看</span><span class="sp"></span><span>连击 <b id="sgc">${S.combo}</b></span>`);
  if(S.phase==="intro"){RMK.pan(this,`<h3>Sportygal 直播 · 与艾丽西亚合唱</h3>`+RMK.who("alicia","sad","…音符到线上时，点左或右。每个音符都是我的声音。你不掉拍，我就不掉拍"));RMK.ctl(this,`<button class="btn primary" data-sg="go">开始直播 ▸</button>`);}
  else if(S.phase==="play"){RMK.pan(this,"");RMK.ctl(this,`<button class="btn" data-ln="0">左</button><button class="btn" data-ln="1">右</button>`);const f=RMK.q(this,".rmfx");f.innerHTML=`<div class="rmfeed" id="sgfeed"></div>`;}
  else if(S.phase==="end"){const q=S.q;RMK.pan(this,`<h3>${q>=.8?"今年最爆的直播！":q>=.5?"唱完一首":"声音在抖，但唱到了最后"}</h3>${RMK.stars(q>=.8?3:q>=.6?2:q>=.35?1:0)}<div class="res"><span>完美 ${S.p}</span><span>不错 ${S.g}</span><span>漏拍 ${S.m}</span><span>最高连击 ${S.best}</span></div><p class="center">最高观看人数 ${S.peak.toLocaleString()} 人</p>`);RMK.ctl(this,(q<.6?`<button class="btn" data-sg="again">再唱一次</button>`:"")+`<button class="btn primary" data-sg="end">结束直播 ▸</button>`);}},
 start(){const S=this.st;try{AU.init&&AU.init();AU.resume&&AU.resume();}catch(e){}Object.assign(S,{phase:"play",notes:this.chart(),t0:performance.now(),p:0,g:0,m:0,combo:0,best:0,view:1200,peak:1200,feedN:0,sq:-4,P:[],hp:[],fl:[0,0],cd:9});try{if(AU.ctx){S.bus&&S.bus.disconnect();S.bus=AU.ctx.createGain();S.bus.gain.value=SETTINGS.music===false?0:.55;S.bus.connect(AU.master);}}catch(e){}this.draw();for(let i=0;i<2;i++)this.feed(this.hate[i],"h","留言");},
 hz:n=>440*Math.pow(2,(n-69)/12),
 /* backing: kick, clap, hats, bass and a sparkling arp; the tune itself is only hinted until the player sings it */
 band(S,now){const c=AU.ctx;if(!c||!S.bus||AU.muted)return;const s=60/this.BPM/2,at=t=>c.currentTime+(t-now);while(this.LEAD+S.sq*s<now+.14){const i=S.sq++,t=Math.max(c.currentTime+.005,at(this.LEAD+i*s)),b=S.bus;if(i<0){if(i%2===0)AU.tone(t,{f:i===-2?1320:990,type:"square",dur:.05,peak:.2,bus:b});continue;}if(i>100)continue;const bar=Math.floor(i/8),k=i%8,ch=this.CH[Math.min(12,bar)],hot=bar>=8;
   if(i<97){if(k===0||k===4||(hot&&k===3))AU.tone(t,{f:130,to:45,dur:.14,peak:.75,bus:b});if(k===2||k===6)AU.noiseHit(t,{f:1900,type:"bandpass",q:.8,dur:.12,peak:.5,bus:b});AU.noiseHit(t,{f:7500,type:"highpass",dur:.035,peak:k%2?.2:.1,bus:b});
    AU.tone(t,{f:this.hz(ch[0]-(k%4===3?-12:0)),type:"triangle",dur:s*.9,peak:.42,bus:b});AU.tone(t,{f:this.hz(ch[1+(k%3)]+(hot?12:0)),type:"square",dur:s*.5,peak:.06,bus:b});AU.tone(t+s/2,{f:this.hz(ch[1+((k+1)%3)]+12),type:"square",dur:s*.4,peak:.04,bus:b});if(k===0)for(const n of ch.slice(1))AU.tone(t,{f:this.hz(n),type:"sawtooth",dur:s*7,peak:.028,bus:b});}
   else if(i===97)for(const n of this.CH[12])AU.tone(t,{f:this.hz(n),type:"triangle",dur:1.6,peak:.14,bus:b});
   const m=this.MEL[i];if(m){AU.tone(t,{f:this.hz(m),type:"sine",dur:s*1.2,peak:.09,bus:b});if(i%2&&S.combo>0){AU.tone(t,{f:this.hz(m),type:"square",dur:.26,peak:.14,bus:b});}}}},
 voice(n,k){try{const c=AU.ctx,S=this.st;if(!c||!S.bus||AU.muted)return;const t=c.currentTime+.004,d=k==="p"?.42:.3,f=this.hz(n.m);AU.tone(t,{f,type:"square",dur:d,peak:.17,bus:S.bus});AU.tone(t,{f:f*1.006,type:"sawtooth",dur:d,peak:.07,bus:S.bus});if(k==="p"){AU.tone(t,{f:f*2,type:"triangle",dur:d*.9,peak:.1,bus:S.bus});if(S.combo>=10)AU.tone(t,{f:this.hz(n.m-4),type:"square",dur:d,peak:.06,bus:S.bus});}}catch(e){}},
 tap(l){const S=this.st;if(!S||S.phase!=="play")return;S.fl[l]=.16;const now=(performance.now()-S.t0)/1000;let b=null;for(const n of S.notes)if(!n.done&&n.l===l&&Math.abs(n.t-now)<.26&&(!b||Math.abs(n.t-now)<Math.abs(b.t-now)))b=n;if(!b)return;b.done=1;this.grade(Math.abs(b.t-now)<.09?"p":"g",b);},
 grade(k,n){const S=this.st;S[k]++;const lx=this.lx(n.l,1),y=S.jy||200;if(k==="m"){S.combo=0;S.view=Math.max(300,S.view-180);this.feed(this.hate[S.m%this.hate.length],"h","留言");RMK.pop(this,lx,y-20,"漏拍","m");S.sad=1.2;}
  else{S.combo++;S.best=Math.max(S.best,S.combo);S.view+=(k==="p"?260:140)*(S.combo>=10?3:1);this.voice(n,k);RMK.pop(this,lx,y-26,k==="p"?"完美！":"不错",k);RMK.burst(S,lx,y,k==="p"?16:8,n.l?["#9be0ff","#fff","#4ea8ff"]:["#ffd34d","#fff","#ff9a3a"],210,320,.6,6);S.hp.push({x:.12+Math.random()*.76,t:0,s:1.2+Math.random()});if(S.combo%4===0){const c=this.cheer[(S.combo/4-1)%this.cheer.length];this.feed(c[1],c[2],c[0]);}if(S.combo===10){RMK.pop(this,S.W/2,S.sy+(S.H-S.sy)*.45,"合拍！观众 ×3","p big");RMK.sfx("whup");}}
  S.peak=Math.max(S.peak,S.view);const v=document.getElementById("sgv"),c=document.getElementById("sgc");if(v)v.textContent=S.view.toLocaleString();if(c)c.textContent=S.combo;},
 feed(t,cls,who){const f=document.getElementById("sgfeed");if(!f)return;const p=document.createElement("p");p.className=cls;p.innerHTML=`<b>${esc(who)}</b> ${esc(t)}`;f.appendChild(p);while(f.children.length>2)f.firstChild.remove();},
 step(dt){const S=this.st;S.dt=dt;S.sad=Math.max(0,(S.sad||0)-dt);S.fl=S.fl.map(v=>Math.max(0,v-dt));if(S.phase!=="play")return;const now=(performance.now()-S.t0)/1000;this.band(S,now);const s=60/this.BPM,k=Math.ceil((this.LEAD-now)/s);if(k!==S.cd&&k>=1&&k<=3){S.cd=k;RMK.pop(this,S.W/2,(S.sy||200)+60,String(k),"p big");}for(const n of S.notes)if(!n.done&&now-n.t>.24){n.done=1;this.grade("m",n);}if(S.notes.every(n=>n.done)&&!S.fe){S.fe=1;setTimeout(()=>{if(this.st===S){S.fe=0;this.finish();}},1100);}},
 lx(l,u){const S=this.st,w=Math.min(S.W*.86,460);return S.W/2+(l?1:-1)*w*(.11+.14*u);},
 paint(x,W,H,now){const S=this.st,t=now/1000,s=60/this.BPM,wide=W>620,pt=S.phase==="play"?(now-S.t0)/1000:t,bt=((pt-this.LEAD)/s%1+1)%1,pul=RMK.calm()?0:Math.pow(1-bt,3),hot=S.combo>=10,sy=S.sy=Math.round(H*(S.phase==="play"?.54:wide?.72:.62));
  /* stage */
  if(!RMK.cover(x,"bg_"+S.bg+".webp",0,0,W,sy,.5,.1))RMK.grad(x,0,0,W,sy,"#2a1448","#5a2a70");RMK.grad(x,0,0,W,sy,hot?"rgba(60,10,90,.28)":"rgba(14,8,34,.5)",hot?"rgba(120,20,90,.35)":"rgba(14,8,34,.55)");
  const bc=hot?["255,120,200","120,220,255","255,220,120"]:["190,150,255","255,160,210","150,190,255"];for(let i=0;i<(wide?6:4);i++){const bx=W*(i+.5)/(wide?6:4),a=Math.sin(t*(hot?1.7:.8)+i*1.4)*.5;x.save();x.globalCompositeOperation="lighter";x.translate(bx,-6);x.rotate(a);const g=x.createLinearGradient(0,0,0,sy);g.addColorStop(0,`rgba(${bc[i%3]},${.34+pul*.16})`);g.addColorStop(1,`rgba(${bc[i%3]},0)`);x.fillStyle=g;x.beginPath();x.moveTo(-5,0);x.lineTo(5,0);x.lineTo(sy*.2,sy);x.lineTo(-sy*.2,sy);x.fill();x.restore();}
  /* the three of them, half-body; Alicia in the middle and in front */
  const P=(k,cx,h,bob,al)=>{const im=img(k+".webp");if(!im.complete||!im.naturalWidth)return;const sh=im.naturalHeight*.52,r=h/sh,w=im.naturalWidth*r;x.save();x.imageSmoothingEnabled=true;x.imageSmoothingQuality="high";x.beginPath();x.rect(0,0,W,sy);x.clip();x.drawImage(im,0,0,im.naturalWidth,sh,Math.round(cx-w/2),Math.round(sy-h+bob),w,h);x.restore();};
  const jump=(o)=>-Math.abs(Math.sin((pt/s+o)*Math.PI))*(hot?12:5)*(RMK.calm()?0:1),sh=sy*.86,off=Math.min(W*.31,sh*.62);P(hot?"npc_mabelle_excited":"npc_mabelle",W/2-off,sh*.86,jump(.15)+6,1);P(hot?"npc_minnie_smirk":"npc_minnie",W/2+off,sh*.86,jump(.3)+6,1);P(S.phase==="intro"||S.sad>0?"alicia_casual_pout":"alicia_casual",W/2,sh*1.02,jump(0)+8,1);
  const he=RMK.heart();S.hp=(S.hp||[]).filter(h=>(h.t+=(S.dt||.016))<1.7);for(const h of S.hp){const y=sy-h.t*sy*.27;RMK.put(x,he,W*h.x+Math.sin(h.t*5+h.x*20)*9,y,h.s+.8,{a:Math.max(0,1-h.t/1.7)});}
  /* the crowd's light sticks along the edge */
  for(let i=0;i<Math.ceil(W/22);i++){const cx=i*22+11,b=Math.sin(pt/s*Math.PI+i*.5)*5,c=["#ff7ac0","#7ad8ff","#ffe07a"][i%3];x.fillStyle="#120a22";x.fillRect(cx-9,sy-12-b*.4,18,20);x.fillRect(cx-5,sy-20-b*.4,10,10);x.save();x.translate(cx+7,sy-14);x.rotate(b*.06);x.fillStyle=c;x.fillRect(-2,-22,5,16);x.fillStyle="rgba(255,255,255,.8)";x.fillRect(-1,-20,2,10);x.restore();}
  /* note road */
  RMK.grad(x,0,sy,W,H-sy,"#1c0f38","#0e0820");x.fillStyle=hot?"#ff5aa8":"#7a4ab8";x.fillRect(0,sy,W,3);if(S.phase!=="play"){RMK.parts(S,x,S.dt||.016);return;}
  const jy=S.jy=H-Math.max(34,(H-sy)*.17),y0=sy+6,YY=u=>y0+(jy-y0)*Math.pow(Math.max(0,u),1.55),LX=(l,u)=>this.lx(l,u),rw=Math.min(W*.86,460);
  x.fillStyle="#2c1a56";x.beginPath();x.moveTo(W/2-rw*.23,y0);x.lineTo(W/2+rw*.23,y0);x.lineTo(W/2+rw*.54,H);x.lineTo(W/2-rw*.54,H);x.fill();
  for(const l of [0,1]){if(S.fl[l]>0||hot){x.fillStyle=l?`rgba(120,200,255,${S.fl[l]*2.4+(hot?.1:0)})`:`rgba(255,200,90,${S.fl[l]*2.4+(hot?.1:0)})`;x.beginPath();const k=l?1:-1;x.moveTo(W/2,y0);x.lineTo(W/2+k*rw*.23,y0);x.lineTo(W/2+k*rw*.54,H);x.lineTo(W/2,H);x.fill();}}
  x.fillStyle="#5a3a9a";for(let i=0;i<6;i++){const u=((i+((pt-this.LEAD)/s)%1+1)%6)/6*1.1,y=YY(u);x.fillRect(W/2-rw*(.23+.27*u),y,rw*(.46+.54*u),2);}x.fillRect(W/2-1,y0,3,H-y0);
  const pad=l=>{const X=LX(l,1),r=Math.min(40,rw*.12)+pul*3+(S.fl[l]>0?5:0);x.fillStyle=l?"#4ea8ff":"#ffb03a";x.fillRect(X-r,jy-9,r*2,18);x.fillStyle="#120a22";x.fillRect(X-r+4,jy-5,r*2-8,10);if(S.fl[l]>0){x.fillStyle="#fff";x.fillRect(X-r+4,jy-5,r*2-8,10);}};pad(0);pad(1);
  const gem=l=>RMK.pix("gem"+l,34,18,q=>{const c=l?["#4ea8ff","#a8dcff","#2a6ac0"]:["#ffb03a","#ffe49a","#c4701a"];RMK.poly(q,c[0],7,1,27,1,33,8,27,16,7,16,1,8);RMK.poly(q,c[1],7,1,27,1,29,5,5,5);RMK.poly(q,c[2],3,11,31,11,27,16,7,16);q.fillStyle="#fff";q.fillRect(9,3,8,2);});
  const AH=1.75;for(let i=S.notes.length-1;i>=0;i--){const n=S.notes[i];if(n.done)continue;const u=1-(n.t-pt)/AH;if(u<0||u>1.16)continue;const X=LX(n.l,u),y=YY(u),z=(.5+.95*u)*(wide?1.7:1.45)*(1+pul*.05);x.fillStyle="rgba(0,0,0,.35)";x.fillRect(X-15*z,y+5*z,30*z,4*z);RMK.put(x,gem(n.l),X,y,z);}
  const f=document.getElementById("sgfeed");if(f&&f._y!==sy){f._y=sy;f.style.top=(sy+8)+"px";}
  RMK.parts(S,x,S.dt||.016);},
 finish(){const S=this.st;if(!S||S.phase!=="play")return;S.q=(S.p+.6*S.g)/S.notes.length;S.phase="end";RMK.sfx(S.q>=.8?"win":S.q>=.5?"level":"ui");const f=RMK.q(this,".rmfx");if(f)f.innerHTML="";this.draw();},
 skip(dt){const S=this.st;if(S.phase==="play")S.t0+=dt*1000;},
 close(){const S=this.st,el=this.el();this.st=null;if(el)el.remove();if(S){try{S.bus&&S.bus.disconnect();}catch(e){}RMK.back(S);S.done&&S.done(S.q||0,{sc:(S.p||0)*20+(S.g||0)*10+(S.best||0)*8,star:S.q>=.8?3:S.q>=.6?2:S.q>=.35?1:0});}}};
