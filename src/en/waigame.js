/* v1.91.595 (Man, 30 Dec, with a picture of the yearly wai khru window: "should this one be more of a mini-game?" · "go ahead"): the yearly wai khru, played.
   About half a minute, one thumb: light the candle before Grandpa Chai's picture (hold, let go in the gold) → three bows with the reed → follow Kru Daeng's dance, three postures
   from the camp's own ram book, so a posture learned this year is danced this year → the blessing.
   Checked against the sources (30 Dec, Man: "is it proper, and right by the real wai khru?"): Trueplookpanya "ไหว้ครูมวยไทย" and Kunlakan Phothipanya & Manus Kaewbucha, Burapha Univ.
   · a new student is taken in by ขึ้นครู; ครอบครู is for one who has learned everything and may teach, so the word is not used here
   · the teacher puts the mongkol on before the dance, never after it · Kru Daeng bows too: the old man on the shelf was his teacher
   · the bows honour the Triple Gem, the parents and the teachers · the dance starts seated (พรหมนั่ง) and goes on standing (พรหมยืน) · the reed starts slow and quickens near the end
   Nothing is lost by missing or by leaving early: the blessing, the morale and the price are the old ones (runWaiKhru), only a dance without a slip opens a short scene.
   Everyone wears the plain fight outfit here: no festival suits in front of the teachers. */
const WG_PO={phrom:"A",hong:"B",phra:"C",sotsoi:"F",thepnom:"A",truatlom:"A",yangsam:"D",suelak:"E",labhok:"F",narai:"C",saonoi:"F",thawaibang:"A",thawaimat:"F",khumchoeng:"E",taimek:"D",songmek:"F",krobmek:"A",thaksin:"E",krobthorani:"A",
  p_chiangrai:"B",p_nan:"F",p_lampang:"D",p_chiangmai:"B",p_udon:"F",p_buriram:"B",p_ubon:"A",p_suphan:"C",p_phetchaburi:"B",p_chanthaburi:"F",p_ayutthaya:"E",p_chumphon:"B",p_nakhonsi:"C",p_songkhla:"F",p_phuket:"E",
  s_tani:"B",s_luangpho:"A",s_kati:"F"};
/* the joke postures of the book (the banana seller's, Kru Daeng's own, the dinosaur) stay out of this rite */
/* the six shapes the sprites can hold: [row, col] for a fighter, then for Kru Daeng */
const WG_FR={A:[1,0,1,0],B:[5,3,5,3],C:[3,2,3,2],D:[4,1,4,1],E:[2,1,2,1],F:[5,1,5,2]};
const WG_HIP=88,WG_FOOT=120.32;
const WG_BOW=["Remembering the Triple Gem","Remembering our parents","Remembering our teachers"];
const wgSheet=f=>{try{return sheetFor({...f,outfit:"base"});}catch(e){return sheetFor(f);}};
/* sitting back on the heels, and the bow: the legs are folded short, the body turns at the hip */
function wgKneel(x,sh,r,c,X,fy,h,bow,fl){if(!sh||!(sh.width||sh.naturalWidth)||sh.complete===false)return;const k=sheetK(sh,false),s=h/CELL,lh=(122-WG_HIP)*s*.5,A=c*CELL*k,B=r*CELL*k;x.save();x.translate(X,fy);if(fl)x.scale(-1,1);
  x.fillStyle="rgba(12,6,22,.4)";x.fillRect(-h*.24,-3,h*.48,6);x.drawImage(sh,A,B+WG_HIP*k,CELL*k,(122-WG_HIP)*k,-CELL*s*.37,-lh,CELL*s*.74,lh);
  x.translate(0,-lh-bow*7*s);x.rotate(bow*.98);x.drawImage(sh,A,B,CELL*k,(WG_HIP+3)*k,-CELL*s/2,-WG_HIP*s,CELL*s,(WG_HIP+3)*s);x.restore();}
/* the mongkol on her head: white cord with red, s = one sprite pixel */
function wgMong(x,X,Y,s,k){Y-=(1-k)*26;x.globalAlpha=k;x.fillStyle="#1a0e1e";x.fillRect(X-17*s,Y-2*s,34*s,8*s);x.fillStyle="#f4f1ea";x.fillRect(X-16*s,Y-s,32*s,6*s);x.fillStyle="#c8283c";for(let j=0;j<4;j++)x.fillRect(X+(-13+j*8)*s,Y-s,3*s,6*s);x.globalAlpha=1;}
/* three postures this year: one seated to begin with, two standing, the ones learned last first, each a different shape */
function wgPoses(G){try{ramBook(G);}catch(e){}const B=G.ramBook||{},L=Object.keys(WG_PO).filter(k=>ramHas(G,k)).sort((a,b)=>(B[b]||0)-(B[a]||0)),out=[L.find(k=>WG_PO[k]==="A")||"phrom"],u={A:1};for(const k of [...L,"hong","phra"]){if(out.length<3&&!u[WG_PO[k]]){u[WG_PO[k]]=1;out.push(k);}}return out;}
const wgSnd=fn=>{try{if(fxOk())fn(fxOut(),AU.ctx.currentTime+.01);}catch(e){}};
const WKG={st:null,el:()=>document.getElementById("waig"),
 open(R,done){const el=RMK.shell("waig"),P=wgPoses(G),kr=R.krob||[],ids=[...R.ids].sort((a,b)=>(b==="kati")-(a==="kati")||kr.includes(b)-kr.includes(a));el.classList.add("wg");
  this.st={R,done,ids,P,step:"candle",t:0,p:0,hold:0,try:0,lit:0,stars:0,miss:0,round:0,seq:[],at:0,pose:null,bow:0,hits:0,auto:0};img("bg_gym_night.webp");img("coach_daeng_sheet.webp");
  const st=RMK.q(this,".rmst");st.insertAdjacentHTML("beforeend",`<div class="wgph"><i></i><b>Grandpa Chai</b></div><div class="wgcap"></div><div class="wgsl"></div>`);RMK.q(this,".wgph i").style.backgroundImage="url("+ASSET+"npc_puchai.webp)";st.append(RMK.q(this,".rmpan"));
  const dn=k=>{const S=this.st;if(!S)return;if(S.step==="candle"&&!S.lit)S.hold=1;else if(S.step==="bow")this.bowTap();else if(S.step==="dance"&&k!=null)this.tap(+k);},up=()=>{const S=this.st;if(S&&S.hold)this.release();};
  el.onpointerdown=e=>{if(e.target.closest("[data-wg]"))return;const b=e.target.closest("[data-kd]");if(b||(e.target.closest(".rmst")&&this.st&&this.st.step!=="dance")){e.preventDefault();dn(b&&b.dataset.kd);}};this.up=up;addEventListener("pointerup",up);addEventListener("pointercancel",up);el.oncontextmenu=e=>e.preventDefault();
  el.onclick=e=>{const b=e.target.closest("[data-wg]");if(!b||!this.st)return;if(b.dataset.wg==="skip"){this.st.skip=1;this.end();}else this.close();};
  this.kd=e=>{const S=this.st;if(!S||e.repeat)return;if(S.step==="end"){if(e.key==="Enter"||e.key===" "||e.key==="Escape"){e.preventDefault();e.stopPropagation();this.close();}return;}if(e.key==="Escape"){e.stopPropagation();S.skip=1;this.end();}else if(e.key===" "||e.key==="Enter"){e.preventDefault();dn(null);}else if(/^[1-3]$/.test(e.key))dn(+e.key-1);};this.ku=e=>{if(e.key===" "||e.key==="Enter")up();};
  document.addEventListener("keydown",this.kd,true);document.addEventListener("keyup",this.ku,true);this.draw();RMK.loop(this);try{window.MTM_STATS&&MTM_STATS.track("waikhru_open",{y:G.season||1});}catch(e){}return true;},
 kill(){const el=this.el();document.removeEventListener("keydown",this.kd,true);document.removeEventListener("keyup",this.ku,true);removeEventListener("pointerup",this.up);removeEventListener("pointercancel",this.up);this.st=null;if(el)el.remove();},
 close(){const S=this.st;if(!S)return;const d=S.done,ok=S.clean&&!S.skip;try{window.MTM_STATS&&MTM_STATS.track("waikhru_done",{y:G.season||1,star:S.stars,clean:ok?1:0,skip:S.skip?1:0});}catch(e){}this.kill();d(ok);},
 cap(t){const e=RMK.q(this,".wgcap");if(e){e.textContent=t||"";e.classList.remove("in");void e.offsetWidth;if(t)e.classList.add("in");}},
 mid(t,c){const e=RMK.q(this,".rmst");if(e)RMK.pop(this,e.clientWidth/2,e.clientHeight*.44,t,c);},
 hud(a,b){RMK.hud(this,`<img src="${faceSrc("coach")}" alt=""><span class="sp"><b>${a}</b><small>${b}</small></span><button class="btn sm wgskip" data-wg="skip">Skip</button>`);},
 draw(){const S=this.st;RMK.pan(this,"");
  if(S.step==="candle"){this.hud("Light the candle","Hold, let go in the gold");RMK.ctl(this,`<button class="btn primary" data-kd="0">Hold</button>`);}
  else if(S.step==="bow"){this.hud("Three bows","Tap when the gold frame meets the photo");RMK.ctl(this,`<button class="btn primary" data-kd="0">Bow</button>`);}
  else if(S.step==="dance"){this.hud("Follow Kru's dance",S.show!=null?"Watch Kru first":"Tap the postures in order");const f=G.F[S.ids[0]],now=gameWeek(G),B=G.ramBook||{};
   RMK.ctl(this,S.P.map((k,i)=>`<button class="btn wgb" data-kd="${i}" ${S.show!=null?"disabled":""}><canvas width="192" height="192"></canvas><span>${RAM[k].name}</span>${B[k]&&now-B[k]<48?`<i>New</i>`:""}</button>`).join(""));
   const sh=wgSheet(f);RMK.q(this,".rmctl").querySelectorAll("canvas").forEach((c,i)=>{const x=c.getContext("2d"),p=WG_FR[WG_PO[S.P[i]]],pt=()=>{if(!c.isConnected)return;if(!(sh.width||sh.naturalWidth)){setTimeout(pt,120);return;}x.imageSmoothingEnabled=false;x.clearRect(0,0,192,192);if(WG_PO[S.P[i]]==="A")wgKneel(x,sh,1,0,96,184,214,0);else drawFrame(x,sh,p[0],p[1],96,186,196);};pt();});this.slots();}
  else if(S.step==="mong"||S.step==="bless"){this.hud(S.step==="mong"?"The mongkol":"Teacher's blessing",S.step==="mong"?"Kru puts it on before the dance":"Palms together for the blessing");RMK.ctl(this,`<button class="btn" data-kd="x" style="visibility:hidden" disabled></button>`);}},
 slots(){const S=this.st,e=RMK.q(this,".wgsl");if(e)e.innerHTML=S.step==="dance"?S.seq.map((_,i)=>`<i class="${i<S.at?"on":i===S.at&&S.show==null?"now":""}">${i+1}</i>`).join(""):"";},
 go(k){const S=this.st;S.step=k;S.t=0;this.cap("");this.draw();
  if(k==="bow"){S.b=0;S.bt=-.2;S.done1=0;}
  if(k==="dance")this.next();
  if(k==="mong")wgSnd((D,t)=>{SV.ching(D,t,.13);S.ids.slice(0,6).forEach((_,i)=>SV.bell(D,t+.35+i*.22,[76,79,81,84,86,88][i],.06));SV.reed(D,t+.2,67,.07,1.4);});
  if(k==="bless"){this.slots();S.bow=.001;wgSnd((D,t)=>{SV.ching(D,t,.13);SV.tum(D,t,.2);SV.reed(D,t+.15,69,.07,1.2);SV.ching(D,t+.8,.1);});}},
 release(){const S=this.st;S.hold=0;if(S.step!=="candle"||S.lit)return;const p=S.p;if(p<.2){S.p=0;return;}if(p<.6&&S.try<2){S.try++;this.mid("Flame too weak","m");RMK.sfx("ui");S.p=0;return;}
  S.lit=.001;const ok=p>=.6&&p<=.86&&S.try<1;if(p>=.6&&p<=.86){this.mid("Just right!","p big");if(ok)S.stars++;}else this.mid(p>.86?"A bit too strong":"It's lit","g");wgSnd((D,t)=>{SV.bell(D,t,72,.1);SV.ching(D,t+.12,.13);SV.reed(D,t+.25,64,.07,1);});const c=RMK.q(this,".rmctl button");if(c)c.disabled=true;},
 bowTap(){const S=this.st,d=S.bt-1.15;if(S.b>2||S.done1||d<-.5)return;S.done1=1;const a=Math.abs(d);if(a<.14){S.hits++;this.mid("All together!","p big");}else if(a<.27){S.hits++;this.mid("Good","g");}else this.mid(d<0?"A bit early":"A little late","m");S.bow=S.bow||.001;this.bowSnd();},
 bowSnd(){const b=this.st.b;wgSnd((D,t)=>{SV.chap(D,t,.12);SV.tum(D,t,.22);if(b===2)SV.ching(D,t+.05,.12);});},
 next(){const S=this.st,Y=G.season||1,r=mulberry32((G.seed||1)*31+Y*77+S.round*13+7),L=[0,1,2];if(r()<.5)[L[1],L[2]]=[L[2],L[1]];/* seated first, then up */if(S.round){L.shift();L.push(L[Math.floor(r()*2)]);if(Y>1)L.push(L[0]===L[2]?L[1]:L[0]);}/* the second half is all on the feet, one step longer from the second year */S.seq=L;S.at=0;S.show=-1;S.sh=0;S.gap=S.round?.72:.95;S.pose=null;S.left=null;this.draw();if(S.round)this.mid("The reed picks up","g");},
 drum(i){wgSnd((D,t)=>{SV.tum(D,t,.26);SV.ting(D,t+.02,.12,i%2);SV.reed(D,t+.03,[64,67,69,72][i%4],.075,.42);});},
 tap(k){const S=this.st;if(S.step!=="dance"||S.show!=null||S.out)return;const w=S.seq[S.at];if(k!==w){if(S.bad)return;S.bad=1;S.miss++;this.mid("Not that one yet","m");RMK.sfx("miss");this.hint(w);setTimeout(()=>{if(this.st===S)S.bad=0;},260);return;}
  S.pose={k:WG_PO[S.P[w]],t:0,w:1};this.drum(S.at);S.at++;S.left=S.lim;this.hint(-1);this.cap(RAM[S.P[w]].name);this.slots();RMK.punch(this,.35);
  if(S.at>=S.seq.length){S.out=.001;this.mid(S.miss?"All done":"Beautiful!",S.miss?"g":"p big");}},
 hint(w){const c=RMK.q(this,".rmctl");if(c)c.querySelectorAll("button").forEach((b,i)=>b.classList.toggle("hot",i===w));},
 skip(){},
 step(dt){const S=this.st;S.t+=dt;S.heat=0;/* no burning edges in a rite */if(S.pose)S.pose.t+=dt;if(S.bow){S.bow+=dt;if(S.bow>1.05)S.bow=0;}
  if(S.step==="candle"){if(S.lit){S.lit+=dt;if(S.lit>1.25)this.go("bow");}else if(S.hold){S.p=Math.min(1,S.p+dt/1.5);if(S.p>=1)this.release();}else S.p=Math.max(0,S.p-dt*2);}
  else if(S.step==="bow"){const o=S.bt;S.bt+=dt;if(o<.02&&S.bt>=.02){this.cap(WG_BOW[S.b]);const m=[64,67,69][S.b];wgSnd((D,t)=>SV.reed(D,t,m,.085,1.25));}
    if(S.bt>1.15+.3&&!S.done1){S.done1=1;S.bow=.001;this.bowSnd();this.mid("A little late","m");}
    if(S.bt>1.15+1.05){S.b++;S.bt=-.12;S.done1=0;if(S.b>2){if(S.hits>1)S.stars++;this.go("mong");}}}
  else if(S.step==="mong"){if(S.t>2.3)this.go("dance");}
  else if(S.step==="dance"){if(S.show!=null){S.sh+=dt;const i=Math.floor((S.sh-.55)/S.gap);if(i!==S.show&&i>=0){if(i>=S.seq.length){S.show=null;S.pose=null;S.lim=S.left=S.round?2.6:3.4;this.cap("");this.draw();this.mid("Our turn!","p");}else{S.show=i;const k=S.P[S.seq[i]];S.pose={k:WG_PO[k],t:0};this.cap(RAM[k].name);this.drum(i);}}}
    else if(S.out){S.out+=dt;if(S.out>1){S.out=0;S.round++;if(S.round<2)this.next();else{S.clean=!S.miss;if(S.miss<2)S.stars++;this.go("bless");}}}
    else if(S.left!=null){S.left-=dt;if(S.left<=0){S.left=null;S.miss++;this.hint(S.seq[S.at]);this.mid("Kru gives you a hint","g");}}}
  else if(S.step==="bless"&&S.t>1.7)this.end();},
 end(){const S=this.st;if(!S||S.step==="end")return;const R=S.R;S.step="end";S.t=0;S.pose=null;S.bow=0;S.lit=S.lit||1.3;this.cap("");this.slots();const e=RMK.q(this,".wgsl");if(e)e.innerHTML="";const nm=id=>esc(G.F[id]?G.F[id].name:id);
  RMK.hud(this,`<img src="${faceSrc("coach")}" alt=""><span class="sp"><b>Annual wai khru · Year ${G.season||1}</b></span>`);
  RMK.pan(this,`<h3>Teacher's blessing</h3>${S.skip?"":RMK.stars(S.stars)}${RMK.who("coach",null,S.skip?"All right. You bowed, that counts. Back to training.":S.clean?"Every posture. The old man must be tapping his foot along up on that shelf.":"You lost a step or two. No matter, the teachers look at the heart.")}
   <div class="res"><span>Everyone's morale +${R.mor}</span>${R.bless?`<span>Teacher's blessing ${R.bless} more weeks</span>`:""}${R.k==="l"?`<span>Reputation +1</span>`:""}</div>${R.krob.length?`<p class="wgkr">New students (khuen khru): ${R.krob.map(nm).join(" · ")}</p>`:""}`);
  RMK.ctl(this,`<button class="btn primary" data-wg="end">Continue ▸</button>`);if(!S.skip)RMK.sfx("level");},
 flame(x,X,Y,s,p,now){const f=Math.floor(now/90)%3,q=s*p,P=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(Math.round(X+a*q),Math.round(Y-b*q),Math.ceil(w*q),Math.ceil(h*q));},w=[0,.04,-.04][f];if(p<=.02)return;
  P(-.22,.62,.44,.6,"#e8642a");P(-.14+w,.86,.28,.3,"#e8642a");P(-.07+w*2,1.04,.14,.2,"#e8642a");P(-.15,.52,.3,.48,"#ffb43a");P(-.08+w,.72,.16,.24,"#ffb43a");P(-.08,.38,.16,.34,"#fff3c4");},
 candle(x,X,Y,h,p,now){const u=h/16,P=(a,b,w,q,c)=>{x.fillStyle=c;x.fillRect(Math.round(X+a*u),Math.round(Y-b*u),Math.ceil(w*u),Math.ceil(q*u));};
  P(-5,1.6,10,1.6,"#5a3018");P(-4,3,8,1.6,"#c98a2e");P(-4,3,8,.6,"#ffd36b");P(-2.6,4,5.2,1.2,"#8a5a22");P(-1.8,13,3.6,9.4,"#1a0e1e");P(-1.4,12.6,2.8,8.8,"#f6e6bc");P(.6,12.6,.8,8.8,"#d9b878");P(-1.4,12.6,2.8,.9,"#fff6dc");P(-1.4,10.6,.9,2,"#fff6dc");P(-.25,13.7,.5,1.2,"#2a1a16");this.flame(x,X,Y-13.4*u,h*.36,p,now);},
 incense(x,X,Y,h,k,now){const u=h/16,P=(a,b,w,q,c)=>{x.fillStyle=c;x.fillRect(Math.round(X+a*u),Math.round(Y-b*u),Math.ceil(w*u),Math.ceil(q*u));};
  for(let i=0;i<3;i++){P(-1.6+i*1.35,10.5,.45,7,"#8a4a2a");if(k>.4){P(-1.75+i*1.35,11,.75,.7,"#ff7a3a");for(let j=0;j<4;j++){const p=((now/2300)+j/4+i*.13)%1;x.globalAlpha=(1-p)*.42;P(-1.6+i*1.35+Math.sin(p*6+i+now/700)*.9,11.8+p*9,.7,.7,"#e4def0");x.globalAlpha=1;}}}P(-2.8,4,5.6,3.6,"#1a0e1e");P(-2.4,3.6,4.8,2.9,"#c98a2e");P(-2.4,3.6,4.8,.8,"#ffd36b");},
 paint(x,W,H,now){const S=this.st,bg=img("bg_gym_night.webp"),wide=W>=520,low=H<330;x.fillStyle="#1a1020";x.fillRect(0,0,W,H);
  if(bg.complete&&bg.naturalWidth){const s=Math.max(W/bg.naturalWidth,H/bg.naturalHeight),w=bg.naturalWidth*s,h=bg.naturalHeight*s;x.imageSmoothingEnabled=true;x.drawImage(bg,wide?(W-w)/2:Math.min(0,Math.max(W-w,W*.5-w*.52)),H-h,w,h);x.imageSmoothingEnabled=false;}
  const lit=S.step==="candle"?(S.lit?Math.min(1,S.lit/.7):0):1,fy=H*(low?.95:.93),h=Math.min(H*(low?.6:.34),W*(wide?.24:.44)),ids=S.ids,n=Math.min(ids.length,wide?6:5),fr=wide?Math.min(n,4):Math.min(n,3),bk=n-fr,span=wide?.5:.42,L=[];
  const px=(i,m,o)=>W*((wide?.12:.13)+(m>1?i*span/(m-1):span/2)+o);
  for(let i=0;i<bk;i++)L.push({id:ids[fr+i],X:px(i+.5,fr,0),y:fy-h*.3,h:h*.86,i:fr+i});for(let i=0;i<fr;i++)L.push({id:ids[i],X:px(i,fr,0),y:fy,h,i});
  const kn=S.step!=="dance",pA=S.pose&&S.pose.k==="A",bw=S.bow?(S.bow<.3?S.bow/.3:S.bow<.62?1:Math.max(0,1-(S.bow-.62)/.38)):0;
  const cp=S.pose&&!S.pose.w&&S.show!=null?WG_FR[S.pose.k]:null,cX=W*(wide?.82:low?.78:.87),ch=h*1.12,cs=img("coach_daeng_sheet.webp"),mv=S.step==="mong"?Math.min(1,S.t/2.1):0,ck=S.step==="candle"||S.step==="bow"||(pA&&!S.pose.w&&S.show!=null);
  if(ck)wgKneel(x,cs,1,Math.floor(now/320)%2&&!S.bow?1:0,cX,fy-h*.12,ch,S.step==="bow"&&S.bow?bw*.6:0,true);
  else{const cx=S.step==="mong"?cX-(cX-L[L.length-fr].X-h*.3)*Math.min(1,mv*1.05):cX;drawFrame(x,cs,cp?cp[2]:S.step==="mong"&&mv<1?2:0,cp?cp[3]:Math.floor(now/(S.step==="mong"?150:260))%4,cx,fy-h*.12+(cp?-Math.max(0,1-S.pose.t/.14)*8:0),ch,true);}
  for(const q of L){const f=G.F[q.id];if(!f)continue;const sh=wgSheet(f);if(kn){const late=q.i%3*.05,b=S.bow?Math.max(0,Math.min(1,bw-(S.bow<.3?late*2:0))):0;wgKneel(x,sh,1,b?0:Math.floor(now/320+q.i)%2,q.X,q.y,q.h,b);
     if(S.step==="end"&&S.skip||S.step==="mong"&&S.t>.45+q.i*.24||(S.step==="bless"||S.step==="end")&&!b)wgMong(x,q.X,q.y-(WG_HIP-30)*q.h/CELL-(122-WG_HIP)*q.h/CELL*.5,q.h/CELL,S.step==="mong"?Math.min(1,(S.t-.45-q.i*.24)/.22):1);}
   else{const p=S.pose&&S.pose.w?WG_FR[S.pose.k]:null,j=p?Math.max(0,1-S.pose.t/.16)*7:0;x.fillStyle="rgba(12,6,22,.4)";x.fillRect(q.X-q.h*.22,q.y-3,q.h*.44,6);if(p&&pA){wgKneel(x,sh,1,Math.floor(now/320)%2,q.X,q.y,q.h,0);wgMong(x,q.X,q.y-(WG_HIP-30)*q.h/CELL-(122-WG_HIP)*q.h/CELL*.5,q.h/CELL,1);}else{drawFrame(x,sh,p?p[0]:0,p?p[1]:Math.floor(now/260+q.i)%4,q.X,q.y-j,q.h);wgMong(x,q.X,q.y-j-90*q.h/CELL,q.h/CELL,1);}}}
  /* the night, and the light of one candle */
  const big=S.step==="candle"?1-Math.min(1,Math.max(0,(S.lit-.75)/.5)):0,CX=W*(.5+(wide?.19:low?.14:.22)*(1-big)),CY=fy+(low?2:H*.035)-big*H*.05,CH=h*(.42+big*(low?.5:.62)),glow=S.step==="candle"&&!S.lit?S.p*.5:lit,Ly=CY-CH*.9,R=Math.max(W,H)*(.16+glow*1.05);
  if(glow<1||S.step==="candle"){const g=x.createRadialGradient(CX,Ly,0,CX,Ly,R);g.addColorStop(0,"rgba(8,5,22,0)");g.addColorStop(.34,`rgba(8,5,22,${.22*(1-lit*.8)})`);g.addColorStop(.35,`rgba(8,5,22,${.4*(1-lit*.8)})`);g.addColorStop(.66,`rgba(8,5,22,${.46*(1-lit*.8)})`);g.addColorStop(.67,`rgba(8,5,22,${.68*(1-lit*.9)})`);g.addColorStop(1,`rgba(8,5,22,${.76*(1-lit)})`);x.fillStyle=g;x.fillRect(0,0,W,H);}
  x.globalCompositeOperation="lighter";for(const [r,a] of [[.3,.1],[.55,.07],[.95,.05]]){x.fillStyle=`rgba(255,170,70,${a*(S.step==="candle"&&!S.lit?S.p:1)*(.9+.1*Math.sin(now/170))})`;x.beginPath();x.arc(CX,Ly,CH*(r+big*.3)*(1+lit*.5),0,7);x.fill();}x.globalCompositeOperation="source-over";
  if(big<.6)this.incense(x,CX-CH*.62,CY-H*.004,CH*.95,lit*(1-big),now);this.candle(x,CX,CY,CH,S.step==="candle"&&!S.lit?.15+S.p*1.15:big*.35+.75,now);
  if(S.step==="candle"&&!S.lit){const bh=CH*.86,bx=CX+CH*.44,by=CY-bh,w=18;x.fillStyle="#0d0818";x.fillRect(bx-4,by-4,w+8,bh+8);x.fillStyle="#7a66b8";x.fillRect(bx-2,by-2,w+4,bh+4);x.fillStyle="#1a1230";x.fillRect(bx,by,w,bh);x.fillStyle="#e87a2a";x.fillRect(bx,by+bh*(1-S.p),w,bh*S.p);x.fillStyle="rgba(255,207,61,.55)";x.fillRect(bx,by+bh*.14,w,bh*.26);x.strokeStyle="#ffcf3d";x.lineWidth=3;x.strokeRect(bx-1.5,by+bh*.14,w+3,bh*.26);x.fillStyle="#fff";x.fillRect(bx-7,by+bh*(1-S.p)-2,w+14,5);}
  /* the gold frame that closes on Grandpa's picture */
  if(S.step==="bow"&&S.bt>0&&!S.done1){const e=RMK.q(this,".wgph i"),a=RMK.q(this,".rmst");if(e&&a){const q=e.getBoundingClientRect(),o=a.getBoundingClientRect(),mx=q.left-o.left+q.width/2,my=q.top-o.top+q.height/2,u=Math.max(0,1-S.bt/1.15),s=q.width/2+5+u*W*(wide?.2:.32);x.strokeStyle=u<.13?"#fff8dc":"#ffd34d";x.lineWidth=u<.13?8:5;x.strokeRect(Math.round(mx-s),Math.round(my-s),Math.round(s*2),Math.round(s*2));}}
  if(S.step==="dance"&&S.left!=null&&!S.out&&S.show==null){const w=Math.min(W*.6,300),q=Math.max(0,S.left/S.lim),y=H-10;x.fillStyle="#0d0818";x.fillRect(W/2-w/2-3,y-3,w+6,11);x.fillStyle="#3a2c5c";x.fillRect(W/2-w/2,y,w,5);x.fillStyle=q<.35?"#ff7a5a":"#ffd34d";x.fillRect(W/2-w/2,y,w*q,5);}
  if(S.step==="bless"||S.step==="end"&&!S.skip)for(let i=0;i<20;i++){const p=((now/3200)+i/20)%1;x.fillStyle=["#ffe27a","#f4f1ea","#f2a640"][i%3];x.globalAlpha=Math.min(1,(1-p)*3)*.9;x.fillRect(Math.round((i*83+Math.sin(now/600+i)*14)%W),Math.round(p*H),6,5);x.globalAlpha=1;}
  if(S.step==="end")S.t+=.016;}
};
/* ---- a dance without a slip: one short scene a year ---- */
function waiExtra(G){const on=id=>G.F[id]&&G.F[id].camp==="player";if(!on("kati"))return null;const c=t=>({n:"coach",t}),k=(f,t)=>({n:"kati",f,t}),a=t=>({n:"nar",t}),p=["mali","fah","rin","ploy"].find(on);
 const T=[[a("Most of the candles are out. One still burns in front of Grandpa Chai's photo, and nobody gets up to leave"),c("Ten years ago he danced right here. His knees were bad by then, and he still wouldn't skip a single posture."),k("happy","I remember. When he finished, Grandpa said it got longer every year."),c("It was the same length. He was the one running out of breath."),a("The whole gym laughs, then goes quiet all at once, without anyone planning it"),k("shy","Someone danced it all the way through this year, Grandpa. You're not dancing alone anymore.")],
  [a("The reed stopped a while ago. Kru Daeng is still holding the last posture"),...(p?[{n:p,f:"surprised",t:{mali:"Kruuu, it's over. You can come down now.",fah:"Kru, it's over. No need to show off.",rin:"It's over, Kru. You've held that for twelve seconds.",ploy:"Kru… it's over."}[p]}]:[]),c("I know … my back won't let it be over."),k("surprised","I'll go get the balm."),c("Quietly. The old man will hear. He's been telling me to stretch my back since my first year here.")],
  [a("The dance is over. Everyone sits around one candle while Kru Daeng unwraps an old mongkol"),c("Grandpa Chai put this one on me the day I fought for the provincial title. It's coming apart now."),k("happy","Shall I sew it up for you?"),c("No need. Every loose thread, I know which bout it came from."),a("He leaves it before Grandpa Chai's photo for the night, then straightens it twice more"),k("happy","I'll put it away in the morning, Kru. Sleep in for once."),c("I'm up at five anyway … but thank you.")],
  [a("Three kids from the lane cling to the gym door, copying every move until the reed goes quiet"),c("See? One wai khru, and we've got three more students."),k("surprised","They haven't even signed up yet, Kru."),c("They copied every move until the music stopped. That's the application form."),a("Kru Daeng walks over, opens the door wider than before, and dances the first posture again, slowly")]];
 return T[((G.season||1)-1)%T.length];}
