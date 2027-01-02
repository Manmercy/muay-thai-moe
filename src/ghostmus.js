/* ================= v1.91.634 (Man, 3 Jan 2027: "add music written in code to the ghost side too") =================
   Three tunes around one small motif of hers (la-do-mi, re#-mi), all played live by the browser:
   gntable  her table and shrine: plucked strings on tiptoe, a wooden ranat, a clock that ticks, a khlui that answers, a voice from nowhere at the end of each round
   gnmarket the 3 a.m. market: an oom-pah that swings, hand drums, a cheeky reed, jars that ring
   ghost    the band of her bouts (fightmus.js): running drums, a low growl, her motif fast, the pi over the top; it heats up with the bout like every other band
   The slow heartbeat of the dream scenes stays where it was. */
const GM_CH={Am:[45,57,60,64],F:[41,57,60,65],E:[40,56,59,64],C:[48,55,60,64],G:[43,55,59,62],Dm:[38,57,62,65],Bb:[46,58,62,65],Gm:[43,58,62,67],A:[45,57,61,64]};
const GM_T={A:[69,0,72,76,0,75,76,0, 72,0,69,0,64,0,0,0, 65,0,69,72,0,71,72,0, 71,0,68,0,64,0,0,0, 69,0,72,76,0,75,76,0, 79,0,76,0,72,0,74,72, 71,72,71,69,68,0,71,0, 69,0,0,0,0,0,76,0],ac:["Am","Am","F","E","Am","C","E","Am"],
 B:[[72,3],0,0,[74,1],[76,4],0,0,0, [74,3],0,0,[72,1],[71,4],0,0,0, [76,3],0,0,[79,1],[81,4],0,0,0, [79,2],0,[76,2],0,[75,4],0,0,0, [77,3],0,0,[76,1],[74,4],0,0,0, [76,3],0,0,[74,1],[72,4],0,0,0, [71,1],0,[72,1],0,[74,1],0,[75,1],0, [76,4],0,0,0,0,0,0,0],bc:["F","G","Am","E","Dm","Am","E","E"]};
const GM_M={A:[74,0,77,76,74,0,69,0, 70,69,67,0,69,0,0,0, 74,0,77,79,81,0,77,0, 76,0,73,0,69,0,0,0, 74,0,77,76,74,0,69,0, 70,0,74,0,77,0,76,74, 73,74,76,73,69,0,73,0, 74,0,0,0,0,81,80,81],ac:["Dm","Gm","Dm","A","Dm","Bb","A","Dm"],
 B:[82,0,81,79,77,0,74,0, 77,0,76,74,72,0,69,0, 70,0,74,77,82,0,81,79, 81,0,0,0,0,0,80,81, 82,0,81,79,77,0,79,77, 76,0,77,0,79,0,0,0, 81,79,77,76,74,73,76,73, 74,0,74,0,74,0,0,0],bc:["Gm","F","Bb","A","Gm","C","A","Dm"]};
/* a voice from nowhere: slides into the note and shivers on it */
function gmVoice(D,t,m,v,l,from){const c=AU.ctx,f=scHz(m),o=c.createOscillator(),w=c.createOscillator(),wg=c.createGain(),g=c.createGain();o.type="sine";o.frequency.setValueAtTime(scHz(from||m-5),t);o.frequency.exponentialRampToValueAtTime(f,t+Math.min(.35,l*.4));w.frequency.value=6.1;wg.gain.setValueAtTime(0,t);wg.gain.linearRampToValueAtTime(f*.022,t+l*.6);w.connect(wg);wg.connect(o.frequency);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.12);g.gain.setValueAtTime(v,t+l*.7);g.gain.exponentialRampToValueAtTime(.0001,t+l);o.connect(g);g.connect(D);[o,w].forEach(x=>{x.start(t);x.stop(t+l+.05);});}
const GM={n:0,c:null,g:null,
 /* 16 bars of eighths: A, A with the khlui waiting, B, A */
 gntable:{bpm:108,v:.74,f(n,t,h,D){const r=(n>>6)%4,p=r===2?"B":"A",i=n%64,e=i%8,b=i>>3,c=GM_CH[(p==="B"?GM_T.bc:GM_T.ac)[b]];
   if(e===0||e===4)SV.piz(D,t,c[0]+(e?7:0),.34);if(e===2||e===6)c.slice(1).forEach((k,j)=>SV.piz(D,t+j*.012,k,.1));
   if(e%2===0)SV.wood(D,t,e%4?.05:.085,e%4);if(e===7&&b%2)SV.wood(D,t+h/2,.06,1);if(e===0&&b%4===0)SV.ching(D,t,.09);
   if(p==="A"){const m=GM_T.A[i];if(m){SV.mal(D,t,m,.24);if(r===1||r===3)SV.mal(D,t,m+12,.07);}if(r&&e===5&&!GM_T.A[i])SV.bell(D,t,c[2]+24,.03);}
   else{const x=GM_T.B[i];if(x)SV.flu(D,t,x[0],.13,h*x[1]*.96);if(e%2)SV.mal(D,t,c[1+(e>>1)%3]+12,.07);}
   if(b===7&&e===2)gmVoice(D,t,r===3?88:84,.05,h*5,r===3?76:79);
   if(b===3&&e===5&&r%2)[0,.16].forEach((d,j)=>SV.o(D,t+d,"square",j?196:220,.035,.01,.09,j?150:190)); /* the gecko that keeps the score */
   if(n%23===11)SV.bell(D,t,93+[0,3,7][n%3],.012);}},
 gnmarket:{bpm:132,v:.8,f(n,t,h,D){const r=(n>>6)%3,p=r===2?"B":"A",i=n%64,e=i%8,b=i>>3,M=GM_M[p],c=GM_CH[(p==="B"?GM_M.bc:GM_M.ac)[b]],T=t+(e%2?h*.16:0),m=M[i];
   if(e===0||e===4){SV.bas(D,T,c[0]-(e?5:0),.34,h*1.5);SV.tum(D,T,e?.18:.26);}if(e===2||e===6){c.slice(1).forEach(k=>SV.o(D,T,"square",scHz(k),.026,.004,h*.5));SV.ting(D,T,.17,e===6);}
   if(e%2)SV.shk(D,T,.055);if(e===0)SV.ching(D,T,.12);if(e===4)SV.chap(D,T,.1);if(e===3||e===7)SV.ting(D,T,.1,1);
   if(m){const l=h*(M[i+1]?.9:1.8);if(p==="A"&&r===0)SV.plk(D,T,m,.3,.5);else SV.reed(D,T,m,.075,l);SV.mal(D,T,m+(p==="B"?0:12),p==="B"?.13:.07);}
   if(b%4===3&&e===5)[0,4,7,12].forEach((k,j)=>SV.bell(D,T+j*h*.4,c[1]+24+k,.03)); /* jars */
   if(b===7&&e===4)[0,.5,1,1.5].forEach(d=>SV.tum(D,T+d*h,.14+d*.05));if(p==="B"&&b===3&&e===2)gmVoice(D,T,86,.045,h*4,81);}}};
/* the band of her bouts */
const GM_F=[[69,0,72,76,0,75,76,0, 81,0,79,76,72,0,76,0, 77,0,76,72,69,0,72,0, 71,0,68,71,76,0,0,0, 69,0,72,76,0,75,76,0, 79,0,76,79,84,0,81,79, 77,76,74,72,74,0,77,0, 76,0,75,76,0,80,76,0],
 [81,0,0,0,79,0,76,0, 74,0,76,0,0,0,0,0, 72,0,74,0,76,0,79,0, 76,0,0,0,0,0,0,0, 81,0,0,83,84,0,83,81, 79,0,81,0,76,0,0,0, 74,0,72,0,71,0,74,0, 76,0,0,0,76,79,81,83]],GM_FC=["Am","Am","F","E","Am","C","Dm","E"];
FM.ghost={r:[126,160],v:.8,f(n,e,b,t,h,H,D){const P=(b>>3)%3===2?1:0,c=GM_CH[GM_FC[b%8]],m=GM_F[P][n%64];
  if(e===0||e===3||e===6)SV.kick(D,t,e?.4:.56);if(e===2||e===6){SV.clap(D,t,.17);SV.n(D,t,"bandpass",1500,.8,.2,.1);}if(fmIn([1,4,7],e)||H>1&&e===5)SV.tum(D,t,e===4?.34:.22);if(e%2)SV.ting(D,t,.13,e===7);SV.shk(D,t,.05);if(e===0&&b%2===0)SV.ching(D,t,.12);
  [0,.5].forEach((d,i)=>{const T=t+d*h,k=c[0]-(c[0]>43?12:0);SV.o(D,T,"sawtooth",scHz(k+(e===7&&i?1:0)),i||e%2?.08:.13,.003,h*.42);SV.o(D,T,"triangle",scHz(k),.16,.003,h*.45);});
  if(e===0)[c[1]+12,c[2]+12].forEach(k=>SV.o(D,t,"square",scHz(k),.02,.02,h*6.5));
  if(m){const l=h*(GM_F[P][n%64+1]?1:2);if(P){if(!AU.samp("p"+m,t,{peak:1,dur:l*1.1,bus:D}))SV.reed(D,t,m,.13,l);}else{SV.mal(D,t,m,.24);SV.o(D,t,"square",scHz(m),.05,.004,h*.8);if(H>1){SV.mal(D,t+h/2,m,.12);SV.mal(D,t,m+12,.1);}}}
  if(b%8===7&&e===4)gmVoice(D,t,88,.06,h*4,76);if(b%4===3&&e===7)SV.n(D,t,"bandpass",2600,.7,.3,.16,500); /* a banana leaf cracks */
  if(b%8===3&&e>3||b%8===7&&e>5)[0,.5].forEach(d=>SV.tum(D,t+d*h,.16+e*.025));}};
{const _k=fmKit;fmKit=function(U){const b=U&&U.b||{},o=U&&U.F&&U.F.B&&U.F.B.f||(typeof G!=="undefined"&&G&&G.F[b.b])||{};return b.dream&&o.grp==="ghost"&&b.tier!=="mpduel"||b.tier==="gnight"?"ghost":_k.apply(this,arguments);};}
{const _p=AU.playStep;AU.playStep=function(s,t,spb){const K=GM[this.mode];if(!K||!K.f)return _p.apply(this,arguments);if(GM.c!==this.ctx||GM.k!==this.mode){GM.k=this.mode;GM.n=0;if(GM.g)try{GM.g.disconnect();}catch(e){}GM.c=this.ctx;GM.g=this.ctx.createGain();GM.g.gain.value=K.v;GM.g.connect(this.music);}try{K.f(GM.n++,t,spb,GM.g);}catch(e){console.warn("ghost tune",e);}};
 const _s=AU.startMusic;AU.startMusic=function(mode){const r=_s.apply(this,arguments),K=GM[mode];try{if(K&&K.f&&this.ctx){this.tempo=K.bpm;if(this.music)this.music.gain.setTargetAtTime(.34,this.ctx.currentTime,.25);}else GM.k=null;}catch(e){}return r;};
 const _t=AU.setTempo;AU.setTempo=function(b){if(GM[this.mode]&&GM[this.mode].f)return;return _t.apply(this,arguments);};}
/* her page and the market bring their tune with them and give the camp its own back */
function gmSync(){try{if(!AU.ctx||typeof UI==="undefined"||!UI||UI.fight||UI.scene)return;const m=UI.modal&&UI.modal.type,want=m==="ghmkt"?"gnmarket":m==="ghshrine"||m==="tanifit"?"gntable":null,on=GM[AU.mode]&&GM[AU.mode].f?AU.mode:null;
  if(want&&want!==AU.mode&&typeof SETTINGS!=="undefined"&&SETTINGS.music)AU.startMusic(want);else if(!want&&on)AU.startMusic("hub");}catch(e){}}
{const _r=render;render=function(){const r=_r.apply(this,arguments);gmSync();return r;};}
