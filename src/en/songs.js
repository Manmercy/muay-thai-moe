/* ================= v1.91.629 (Benz 29 · Man, 1 Jan 2027: "fix it, every song, make it fun") =================
   The circles used to come from a random pattern while the tune came from another. Now each of the nine songs is written out below, and the notes to hit ARE the tune:
   the backing hums it softly, a good hit sings it out loud, a miss leaves a hole. A song goes verse → verse → (drums only) → chorus, where the clap and the second voice come in.
   The sound of a phone or a Bluetooth earphone comes late: the lane waits for it (mgLat), learns from how the player hits, and can be set by ear in "ตั้งจังหวะเสียง". */
/* one letter per eighth note: . = rest, 0–9 = a step of the Thai five-note scale. a = verse, b = chorus, k = drums only */
const SONG_MEL={
 ping:{a1:"2.3.4.3.",a2:"2...1...",a3:"1.2.0...",b1:"5.4.3.4.",b2:"5...3...",b3:"2.1.0..."},
 talat:{a1:"0.2.3.2.",a2:"4.3.2...",a3:"3.2.1.0.",b1:"5.5.4.3.",b2:"4.4.3...",b3:"2.3.1..."},
 waikru:{a1:"3...2.3.",a2:"4...3...",a3:"2.1.0...",b1:"4.5.6.5.",b2:"4...3.2.",b3:"1.2.0..."},
 ngarnwat:{a1:"0.23.3.2",a2:"4.3.2.0.",a3:"3.21.1..",b1:"5.54.4.3",b2:"4.43.3..",b3:"2.32.1..",k1:"0.0.0.00",k2:"0.00.0.."},
 samlor:{a1:"3..3.4.5",a2:"4..3.2..",a3:"2..1.0..",b1:"5..5.6.7",b2:"6..5.4..",b3:"5.4.3.5.",k1:"3..3..3.",k2:"3..3.33."},
 fontok:{a1:"4.2.4.2.",a2:"3.1.3...",a3:"2.1.0...",b1:"7.5.7.5.",b2:"6.4.6.4.",b3:"5.4.3.2.",k1:"4...2...",k2:"4.2.4.42"},
 songkran:{a1:"5.54.45.",a2:"4.43.34.",a3:"3.34.5..",b1:"7.76.67.",b2:"6.65.56.",b3:"5.67.6.5",k1:"0.00.00.",k2:"00.00.0."},
 loy:{a1:"2.34.43.",a2:"3..2.1..",a3:"1.23.5..",b1:"5.67.76.",b2:"6..5.4..",b3:"4.56.5.4",k1:"3.3.33.3",k2:"33.33.3."},
 final:{a1:"0.0.3.43",a2:"2.2.5.43",a3:"4..3.2..",b1:"7..7.6.5",b2:"6..6.5.4",b3:"5..5.67.",k1:"0..0..0.",k2:"0.0.000."}};
const SONG_FORM={8:["a1","a2","a1","a3","b1","b2","b1","b3"],10:["a1","a2","a1","a3","k1","k2","b1","b2","b1","b3"],12:["a1","a2","a1","a3","b1","b2","k1","k2","b1","b2","b1","b3"]};
const songForm=s=>{const F=SONG_FORM[s.bars]||SONG_FORM[8],M=SONG_MEL[s.id];return M?F.map((k,i)=>i===F.length-1?{k:"end",p:"5......."}:{k,p:M[k]}):null;};
const songHz=(s,d)=>440*Math.pow(2,(s.root+12+BAG_SCALE[((d%5)+5)%5]+12*Math.floor(d/5)-69)/12);
{const o=bagChart;bagChart=function(G,dk,salt=0,song=null){const F=song&&songForm(song);if(!F)return o.apply(this,arguments);const beat=60/song.bpm,half=beat/2,N=[];let pk="L";
  F.forEach((b,bi)=>{for(let i=0;i<8;i++){const c=b.p[i];if(c===".")continue;const d=+c;/* ตุ๊บ on the strong beat, ติ๊ง answers on the next; a quick note goes to the other hand, so a run is always left–right. The answering bar of the chorus starts on ติ๊ง */
    const fl=b.k==="b2";let k=i%4===0?(fl?"R":"L"):i%4===2?(fl?"L":"R"):pk==="L"?"R":"L";N.push({t:(4+bi*8/2+i/2)*beat,k,j:null,d,dr:b.k[0]==="k"?1:0,end:b.k==="end"?1:0});pk=k;}});
  return {notes:N,end:(4+F.length*4+1)*beat,beat};};}
/* the band */
{const o=BAG.music;BAG.music=function(song,t0,beat,bars){const F=songForm(song);if(!F)return o.apply(this,arguments);if(!AU.ctx||AU.muted)return;try{const c=AU.ctx,bus=c.createGain();bus.gain.value=.8;bus.connect(AU.sfxBus);this.st.bus=bus;
  const dk=song.dk,half=beat/2,T=(t,q)=>AU.tone(t,{...q,bus}),N=(t,q)=>AU.noiseHit(t,{...q,bus}),root=i=>songHz(song,song.prog[i%song.prog.length])/2;
  for(let q=0;q<4;q++){T(t0+q*beat,{f:q%2?2100:2350,type:"sine",dur:q%2?.08:.4,peak:.16});if(q===3)for(let k=0;k<2;k++)T(t0+(q+k/2)*beat,{f:170-k*30,to:60,type:"sine",dur:.14,peak:.4});} /* count-in: ching ching ching, and the drum calls the verse */
  F.forEach((b,bi)=>{const bt=t0+(4+bi*4)*beat,hot=b.k[0]==="b",brk=b.k[0]==="k",end=b.k==="end",r=root(bi);if(end){T(bt,{f:r,type:"triangle",dur:1.4,peak:.34});T(bt,{f:2350,type:"sine",dur:.9,peak:.16});T(bt,{f:110,to:42,type:"sine",dur:.4,peak:.5});for(const d of [0,2,3])T(bt,{f:songHz(song,d),type:"triangle",dur:1.2,peak:.1});return;}
   for(let q=0;q<4;q++){const t=bt+q*beat;T(t,{f:q%2?2100:2350,type:"sine",dur:q%2?.08:.35,peak:q%2?.09:.12}); /* ching keeps the beat all the way */
    if(brk)continue; /* only the ching and the player */
    T(t,{f:r,type:"triangle",dur:beat*.45,peak:.32});T(t+half,{f:r*(q===3?1.5:2),type:"triangle",dur:beat*.35,peak:.18});if(q===0||q===2)T(t,{f:120,to:48,type:"sine",dur:.18,peak:.34});
    if(dk!=="easy"||hot)N(t+half,{f:6800,type:"highpass",dur:.035,peak:.12});if(hot&&q%2)N(t,{f:1700,type:"bandpass",q:1,dur:.11,peak:.34}); /* claps in the chorus */
    if(dk==="hard"&&hot)for(let k=0;k<4;k++)T(t+k*beat/4,{f:r*[2,3,4,3][k],type:"square",dur:beat/5,peak:.03});}
   if(bi+1<F.length&&F[bi+1].k[0]==="b"&&!hot)for(let k=0;k<4;k++)T(bt+(3+k/4)*beat,{f:190-k*22,to:62,type:"sine",dur:.13,peak:.3+k*.05}); /* the drum rolls into the chorus */
   for(let i=0;i<8;i++){const ch=b.p[i];if(ch===".")continue;const d=+ch,t=bt+i*half;if(brk){T(t,{f:songHz(song,d)/2,type:"triangle",dur:.07,peak:.06});continue;}T(t,{f:songHz(song,d),type:"sine",dur:half*1.3,peak:.11});if(hot)T(t,{f:songHz(song,d+2),type:"sine",dur:half*1.1,peak:.05});}});}catch(e){}};}
/* a good hit sings the note */
function songSing(S,n,q){if(!S.songObj||!AU.ctx||AU.muted||n.d==null||q==="miss")return;try{const t=AU.ctx.currentTime+.003,s=S.songObj,f=songHz(s,n.d)*(n.dr?.5:1),L=q==="perfect"?1:.72,d=n.end?1:60/s.bpm*.62,bus=S.bus||AU.sfxBus;
  AU.tone(t,{f,type:s.lead,dur:d,peak:(s.lead==="triangle"?.34:.15)*L,bus});AU.tone(t,{f:f*1.005,type:"triangle",dur:d*.9,peak:.12*L,bus});if(S.combo>=10)AU.tone(t,{f:f*2,type:"sine",dur:d*.8,peak:.08*L,bus});if(S.combo>=20&&!n.dr)AU.tone(t,{f:songHz(s,n.d+2),type:"triangle",dur:d*.8,peak:.07*L,bus});}catch(e){}}
/* ---------- late sound: what the device says + what the player's own hits say ---------- */
const mgOff=()=>{try{return Math.max(-.12,Math.min(.35,+(localStorage.getItem("mtm_mgoff")||0)||0));}catch(e){return 0;}},mgOffSet=v=>{try{localStorage.setItem("mtm_mgoff",Math.max(-.12,Math.min(.35,v)).toFixed(3));}catch(e){}};
function mgLat(){const c=AU.ctx;if(!c||AU.muted)return 0;const d=Number.isFinite(c.outputLatency)&&c.outputLatency>0?c.outputLatency:c.baseLatency||0;return Math.max(-.1,Math.min(.45,Math.min(.3,d)+mgOff()));}
{const _n=BAG.now;BAG.now=function(){const S=this.st,t=_n.apply(this,arguments);return S&&S.songObj&&S.lp==null?t-(S.lat||0):t;};
 const _s=BAG.start;BAG.start=function(){const r=_s.apply(this,arguments);const S=this.st;if(S){S.lat=mgLat();S.off=[];}return r;};
 const _h=BAG.hit;BAG.hit=function(k){const S=this.st,t=S&&S.phase==="play"?this.now():0;this._ht=t;return _h.apply(this,arguments);};
 const _j=BAG.judge;BAG.judge=function(n,q){const S=this.st,r=_j.apply(this,arguments);if(q!=="miss"&&S){if(S.off)S.off.push(this._ht-n.t);songSing(S,n,q);}return r;};
 const _f=BAG.finish;BAG.finish=function(){const S=this.st;try{const O=(S&&S.off||[]).slice().sort((a,b)=>a-b);if(S&&S.songObj&&!AU.muted&&O.length>=12){const m=O[O.length>>1];if(Math.abs(m)>.02)mgOffSet(mgOff()+m*.5);}}catch(e){}
  /* the charts are new: a best from the old random chart is replaced by the first finished song */
  if(S&&S.songObj&&G.mini&&G.mini.song){const k=S.mode+":"+S.songObj.id,o=G.mini.song[k];if(o&&o.v!==2){G.mini.song[k]={s:0,g:null,a:0,fc:false,n:o.n||0,v:2};}}
  const r=_f.apply(this,arguments);if(S&&S.songObj&&G.mini&&G.mini.song&&G.mini.song[S.mode+":"+S.songObj.id])G.mini.song[S.mode+":"+S.songObj.id].v=2;return r;};
 /* ---------- by ear: eight taps on the ching ---------- */
 const _d=BAG.draw;BAG.draw=function(){const S=this.st,el=document.getElementById("minibag");if(S&&el&&S.phase==="cal"){const C=S.cal;el.innerHTML=`<div class="mbox px mbcal"><h2>Set the sound timing</h2><p class="meta center">${C.done?(Math.abs(C.ms)<15?"Sound and picture already match":`The sound is about ${C.ms} ms late. Adjusted`):"Listen to the cymbal and tap along 8 times. Wearing earphones? Tap to what you hear"}</p>
    <button class="calb" data-mb="caltap" ${C.done?"disabled":""}>${C.done?"✓":`${C.T.length}/8`}</button><div class="mfoot roadbtns">${C.done?`<button class="btn" data-mb="cal">Again</button><button class="btn primary" data-mb="calend">Done</button>`:`<button class="btn" data-mb="calend">Later</button>`}</div></div>`;const b=el.querySelector(".calb");if(b)b.addEventListener("pointerdown",e=>{e.preventDefault();this.calTap();});return;}
  const r=_d.apply(this,arguments);if(S&&el&&S.phase==="pick"){const s=el.querySelector(".songs");if(s&&!el.querySelector(".calo"))s.insertAdjacentHTML("afterend",`<button class="btn sm ghost calo" data-mb="cal">Notes don't match the sound? Set the timing</button>`);}return r;};
 BAG.calStart=function(){const S=this.st;AU.init&&AU.init();AU.resume&&AU.resume();try{AU.stopMusic();}catch(e){}this.stopMusic();S.phase="cal";const c=AU.ctx;S.cal={T:[],beat:.6,t0:(c?c.currentTime:performance.now()/1000)+.7};if(c&&!AU.muted){const bus=c.createGain();bus.connect(AU.sfxBus);S.bus=bus;for(let i=0;i<40;i++){AU.tone(S.cal.t0+i*.6,{f:2350,type:"sine",dur:.22,peak:.4,bus});AU.tone(S.cal.t0+i*.6,{f:150,to:60,type:"sine",dur:.12,peak:.5,bus});}}this.draw();};
 BAG.calTap=function(){const S=this.st,C=S&&S.cal;if(!C||C.done)return;const t=this.clock()-C.t0;if(t<-.2)return;C.T.push(t-Math.max(0,Math.round(t/C.beat-.15))*C.beat);if(C.T.length>=8){const L=C.T.slice(2).sort((a,b)=>a-b),m=(L[2]+L[3])/2,c=AU.ctx,d=c?Math.min(.3,(Number.isFinite(c.outputLatency)&&c.outputLatency>0?c.outputLatency:c.baseLatency||0)):0;C.done=1;C.ms=Math.round(m*1000);mgOffSet(m-d);this.stopMusic();try{AU.sfx("level");}catch(e){}}this.draw();};
 const _m=BAG.mount;BAG.mount=function(){const r=_m.apply(this,arguments),el=document.getElementById("minibag");if(el&&!el._cal){el._cal=1;el.addEventListener("click",e=>{const b=e.target.closest("[data-mb]");if(!b||!this.st)return;if(b.dataset.mb==="cal")this.calStart();else if(b.dataset.mb==="calend"){this.stopMusic();this.st.phase="pick";this.draw();try{AU.startMusic("mini");}catch(_){}}});}return r;};}
