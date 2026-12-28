/* ================= v1.91.567 (Man, 28 Dec 2026): "more music, sound and effects while travelling and in the mini-games — fun and varied" =================
   The road used to play the dating tune and every road-side game shared one track. Now the browser plays, live, no files:
   · a driving song for each region (north: khlui over a plucked sueng, isan: phin and khaen, central: ram-wong with an accordion, south: rong-ngeng fiddle and gongs). It gains a layer after every stop, slows down at night, and goes on where it left off
   · the "road ahead" game plays the same song at racing speed; every other game has a tune of its own; the last seconds go faster, and a streak thickens the band
   · hits in a row climb the scale of the song that is playing, on that song's instrument, so they never clash with it
   · the car, the rain, the things that live by the road, the horn (press it: other drivers answer)
   Modes are called "rm_<name>": AU.startMusic("rm_isan"). Music and sound switches, mute and the calm setting count here as everywhere else. */
const RMSC={c:[72,74,76,79,81,84,86,88,91],a:[69,72,74,76,79,81,84,86,88],d:[74,77,79,81,84,86,89,91,93]};
/* one eighth: e = which one of the bar, b = bar, t when, h how long an eighth is, H = how full the band is (-1 a town at rest … 3), D where, c chord [bass, three notes], m [note, length] if the tune has one here, nt night */
const RMS={
 north:{bpm:98,sw:.16,v:.92,sc:"c",vo:"plk",ch:"C Am C G C Am F C F C F C Am F Dm C",
  ld:"g4 . c5 d5 e5 - d5 c5 | a4 - c5 - g4 - - . | g4 . c5 d5 e5 - g5 e5 | d5 - - - . . e5 d5 | e5 . g5 a5 g5 - e5 d5 | c5 - d5 - a4 - - . | a4 . c5 d5 e5 d5 c5 a4 | c5 - - - . . . . | a5 - g5 e5 g5 - - . | e5 - d5 c5 d5 - - . | a5 - g5 e5 g5 a5 c6 a5 | g5 - - - . . e5 g5 | a5 . a5 g5 e5 . d5 e5 | g5 - e5 d5 c5 - a4 . | c5 . d5 . e5 g5 d5 e5 | c5 - - - . . . .",
  f({e,b,t,h,H,D,c,m,nt}){if(e===0)SV.bas(D,t,c[0],.3,h*3);if(e===4||e===3&&b%2)SV.bas(D,t,c[0]+7,.19,h*2);if(H>-1||e%2===0)SV.plk(D,t,c[[1,2,3,2,1,3,2,3][e]]+(e===4?12:0),H>1?.08:.06,.5);
   if(H>-1&&!nt){if(e===0||e===5)SV.kick(D,t,.26);if(e===2||e===6)SV.wood(D,t,.08,e===6);if(e%2)SV.shk(D,t,.04);}if(H>0){if(e===2||e===6)SV.clap(D,t,.07);if(e===0&&b%2===0)SV.ching(D,t,.05);}if(H>1&&b%4===3&&e>4)SV.tum(D,t,.12);
   if(m){b>7&&H>0?SV.plk(D,t,m[0],.18,.8):SV.flu(D,t,m[0],.17,Math.max(.22,m[1]*h*.95));if(H>1)SV.mal(D,t,m[0]+12,.08);}}},
 isan:{bpm:122,sw:0,v:1.24,sc:"a",vo:"plk",ch:"Am Am Am C Am C G Am Am C Am Em Am G F Am",
  ld:"a4 a4 c5 d5 e5 d5 c5 d5 | e5 . g5 e5 d5 c5 a4 . | a4 a4 c5 d5 e5 g5 e5 d5 | c5 d5 e5 d5 c5 a4 g4 . | a4 . a4 c5 d5 . d5 e5 | g5 e5 d5 e5 g5 a5 g5 e5 | d5 e5 g5 e5 d5 c5 a4 c5 | a4 - . a4 a4 - . . | a5 . a5 g5 e5 g5 a5 . | g5 e5 g5 a5 g5 e5 d5 . | e5 . e5 d5 c5 d5 e5 g5 | a5 g5 e5 d5 e5 - - . | a5 a5 g5 e5 g5 g5 e5 d5 | e5 e5 d5 c5 d5 d5 c5 a4 | c5 d5 e5 g5 e5 d5 c5 d5 | a4 - . e5 a5 - . .",
  f({e,b,t,h,H,D,c,m,nt}){if([0,3,6].includes(e))SV.bas(D,t,c[0]+(e===6?12:e===3?7:0),e?.22:.34,h*1.6);
   if(H>-1&&[2,3,6,7].includes(e))c.slice(1).forEach(k=>SV.o(D,t,"square",scHz(k+12),e%2?.012:.02,.012,h*(e%2?.7:.9)));/* khaen */
   if(H>-1){if(e===0||e===3&&!nt)SV.kick(D,t,.4);if(e===4)SV.kick(D,t,.3);if(!nt&&(e===2||e===6))SV.clap(D,t,.13);if(e%2)SV.shk(D,t,.05);}
   if(H>0){if([0,3,5].includes(e))SV.tum(D,t,.2);if([2,6,7].includes(e))SV.ting(D,t,.14,e===7);SV.shk(D,t+h/2,.03);}if(H>1&&e===0)SV.ching(D,t,.12);
   if(e%2)SV.plk(D,t,57,.05,.3);/* the open string that never stops */if(m){SV.plk(D,t,m[0],.25,.24+m[1]*.12);if(H>1)SV.plk(D,t,m[0]+12,.08,.2);if(m[1]===1&&H>0&&e%4===0)SV.plk(D,t+h/2,m[0],.12,.18);}}},
 central:{bpm:112,sw:0,v:1.55,sc:"c",vo:"mal",ch:"C Dm Am G C F G C C F G Am F C G C",
  ld:"e5 . e5 g5 e5 d5 c5 . | d5 . d5 e5 d5 c5 a4 . | c5 . c5 d5 e5 . g5 e5 | d5 - - - . g4 a4 c5 | e5 . e5 g5 a5 g5 e5 . | d5 . e5 d5 c5 . a4 . | g4 a4 c5 d5 e5 d5 c5 d5 | c5 - - . c5 - . . | g5 . a5 g5 e5 . g5 . | a5 . c6 a5 g5 - - . | e5 . g5 e5 d5 . e5 . | c5 . d5 c5 a4 - - . | a4 . c5 . d5 . e5 . | g5 . e5 . d5 . c5 . | d5 d5 e5 d5 g5 g5 a5 g5 | e5 - d5 - c5 - . .",
  f({e,b,t,h,H,D,c,m,nt}){if([0,3,4,6].includes(e))SV.bas(D,t,c[0]+(e===3||e===6?7:0),e?.2:.32,h*1.4);if(e===2||e===6)c.slice(1).forEach(k=>SV.ep(D,t,k,.045,h*1.3));
   if(H>-1){if([0,2,4].includes(e))SV.ting(D,t,.12,e===4);if([1,3,5,6].includes(e)&&!(nt&&e===1))SV.tum(D,t,e===6?.24:.18);if(e===0)SV.ching(D,t,.09);if(e===4)SV.chap(D,t,.08);}if(H>0&&(e===0||e===4))SV.kick(D,t,.3);if(H>0&&e%2)SV.shk(D,t,.04);
   if(m){const l=Math.max(.16,m[1]*h*.92);if(b<8||H<1){SV.o(D,t,"square",scHz(m[0]),.046,.02,l);SV.o(D,t,"sawtooth",scHz(m[0])*1.006,.034,.025,l);SV.o(D,t,"triangle",scHz(m[0]-12),.08,.015,l);}else{SV.mal(D,t,m[0],.22);SV.mal(D,t+h/2,m[0],.09);}if(H>1)SV.mal(D,t,m[0]+12,.09);}}},
 south:{bpm:110,sw:0,v:1.34,sc:"d",vo:"mal",ch:"Dm C Dm Am Dm C F Dm Dm C Dm C Bb C F Dm",
  ld:"d5 . f5 e5 d5 . a4 . | c5 . d5 e5 d5 - - . | f5 . g5 f5 e5 . d5 . | e5 . c5 . a4 - - . | d5 . f5 e5 d5 e5 f5 g5 | a5 . g5 f5 g5 - - . | f5 e5 d5 e5 f5 . e5 c5 | d5 - - . d5 - . . | a5 . g5 a5 f5 . d5 . | g5 . f5 g5 e5 . c5 . | f5 . e5 f5 d5 . a4 . | c5 d5 e5 f5 e5 - - . | a5 . a#5 a5 g5 . f5 . | g5 . a5 g5 f5 . e5 . | d5 e5 f5 g5 a5 g5 f5 e5 | d5 - - . d5 - . .",
  f({e,b,t,h,H,D,c,m,nt}){if([0,3,5].includes(e))SV.bas(D,t,c[0]+(e===5?7:0),e?.22:.34,h*(e?1.3:2.2));if(e===2||e===6){c.slice(1).forEach(k=>SV.ep(D,t,k,.06,h*.9));if(H>0)c.slice(1).forEach(k=>SV.ep(D,t+h/2,k,.03,h*.5));}
   if(e===0&&b%2===0)[1,2.02,2.98].forEach((k,i)=>SV.o(D,t,"sine",147*k,.09/(1+i*1.6),.004,1.3/(1+i*.6)));if(H>-1){if([0,3,4].includes(e))SV.tum(D,t,e?.17:.28);if([2,6,7].includes(e)&&!(nt&&e===7))SV.ting(D,t,.13,e===7);if(e%2)SV.wood(D,t,.03,e===7);}
   if(H>0){if(e===0||e===4)SV.kick(D,t,.3);if(e===4)SV.clap(D,t,.09);SV.shk(D,t,e%2?.045:.025);}if(m){const l=Math.max(.2,m[1]*h*.96);SV.reed(D,t,m[0],.17,l);if(H>1)SV.mal(D,t,m[0]+12,.1);if(m[1]===1&&e===2&&b%2===0)SV.reed(D,t-.05,m[0]+2,.07,.05);}}},
 /* the forecourt: somebody whistling while the numbers run */
 pump:{bpm:118,sw:.2,v:2.1,sc:"c",vo:"bell",ch:"C Am F G C Am G C",
  ld:"c5 . c5 e5 g5 . e5 . | a5 . a5 g5 e5 . . . | f5 . f5 a5 c6 . a5 . | g5 . f#5 f5 e5 . d5 . | c5 . c5 e5 g5 . e5 . | a5 . g5 e5 a4 . c5 . | d5 e5 f5 a5 g5 . b4 . | c5 . g4 . c5 . . .",
  f({e,b,t,h,H,D,c,m}){if(e===0||e===4)SV.piz(D,t,c[0]+(e?7:0),.3);if(e===2||e===6)c.slice(1).forEach(k=>SV.piz(D,t,k,.09));SV.wood(D,t,e%2?.03:.08,e%4===2);if(e%2)SV.shk(D,t,.035);if(H>0&&(e===2||e===6))SV.clap(D,t,.08);if(H>0&&e%4===0)SV.kick(D,t,.26);
   if(b%4===3&&e===7)SV.bell(D,t,91,.03);if(m){SV.o(D,t,"sine",scHz(m[0]+12),.085,.02,Math.max(.1,m[1]*h*.9),scHz(m[0]+12)*1.006);SV.mal(D,t,m[0],.12);}}},
 /* a kitchen in a hurry: knife on the board, wok on the fire */
 food:{bpm:124,sw:0,v:1.6,sc:"c",vo:"piz",ch:"C G C Am F F G C",
  ld:"g5 e5 . g5 a5 . g5 e5 | d5 . e5 g5 e5 . . . | g5 e5 . g5 a5 . c6 a5 | g5 . e5 d5 c5 . . . | a5 a5 . g5 e5 . g5 . | a5 . c6 a5 g5 . . . | e5 g5 . e5 d5 . c5 a4 | c5 . d5 . c5 . . .",
  f({e,b,t,h,H,D,c,m}){if(e===0||e===3||e===6)SV.bas(D,t,c[0]+(e===3?7:0),e?.2:.3,h*1.4);if(e%2===0)SV.wood(D,t,.08,1);if(b%2&&e>4){SV.wood(D,t,.07,1);SV.wood(D,t+h/2,.06,1);}if(e%4===2)SV.n(D,t,"bandpass",3200,.8,.09,.16,1500,.02);/* the wok */if(e===0||e===5)SV.tum(D,t,.15);
   if(H>0){if(e%4===0)SV.kick(D,t,.28);if(e===2||e===6)SV.clap(D,t,.09);}if(e===4&&b%2)[2600,3900].forEach((f,i)=>SV.o(D,t,"sine",f,.02/(i+1),.001,.25));if(m){SV.mal(D,t,m[0],.21);if(H>0)SV.mal(D,t+h/2,m[0]-5,.07);}}},
 /* the view point: a music box in three */
 photo:{bpm:96,bar:6,sw:0,v:1.6,sc:"c",vo:"bell",ch:"C Em F G C F G C",
  ld:"e5 - g5 - c6 - | b5 - g5 - - . | a5 - g5 - e5 - | d5 - - - - . | e5 - g5 - c6 - | d6 - c6 - a5 - | g5 - e5 - d5 - | c5 - - - - .",
  f({e,b,t,h,H,D,c,m}){if(e===0){SV.bas(D,t,c[0],.26,h*5);SV.pad(D,t,c.slice(1),.014,h*6);}if(e===2||e===4)c.slice(1).forEach((k,i)=>SV.ep(D,t+i*.006,k,.045,h*1.8));if(e===0&&b%2===0)SV.ching(D,t,.04);if(e%2)SV.shk(D,t,.018);if(m){SV.bell(D,t,m[0],.06);SV.mal(D,t,m[0],.12);SV.plk(D,t+h,m[0]-12,.04,.5);}}},
 /* the spa: water, khim, somebody's khlui in the next room */
 spa:{bpm:102,sw:0,v:1,sc:"c",vo:"plk",ch:"C Am F G Am F G C",
  ld:"e5 - - g5 a5 - g5 - | e5 - d5 - c5 - - . | d5 - - e5 g5 - e5 - | d5 - - - . . . . | c5 - - d5 e5 - g5 - | a5 - g5 - e5 - - . | g5 - e5 - d5 - c5 - | c5 - - - . . . .",
  f({e,b,t,h,H,D,c,m}){if(e===0){SV.bas(D,t,c[0],.22,h*6);SV.pad(D,t,c.slice(1),.02,h*8);}SV.plk(D,t,c[[1,2,3,2,3,2,1,2][e]]+12,.05,.7);if(e===0&&b%4===0)SV.bell(D,t,79,.03);if(e===5&&b%2)SV.o(D,t,"sine",1500,.03,.002,.05,900);if(m)SV.flu(D,t,m[0],.12,Math.max(.3,m[1]*h*.95));}},
 /* bang fai: the drums walk towards the launching tower, and run once it is in the air (H 2) */
 rocket:{bpm:138,sw:0,v:1.36,sc:"a",vo:"plk",ch:"Am F C G Am Em C Am",
  ld:"e5 e5 . e5 g5 . e5 d5 | c5 c5 . c5 d5 . c5 a4 | c5 d5 e5 . g5 . a5 . | g5 . e5 . d5 . e5 . | a5 a5 . a5 c6 . a5 g5 | e5 e5 . e5 g5 . e5 d5 | c5 . d5 . e5 . g5 . | a5 - - . a5 - . .",
  f({e,b,t,h,H,D,c,m}){if([0,3,4,6].includes(e))SV.bas(D,t,c[0]+(e===6?12:0),e?.2:.32,h*1.2);if([0,3,6].includes(e))SV.tum(D,t,e?.2:.34);if([2,5,7].includes(e))SV.ting(D,t,.15,e===7);if(e%4===2)SV.clap(D,t,.12);SV.shk(D,t,e%2?.05:.03);if(b%2===0&&e===0)SV.ching(D,t,.14);
   if(H>1){SV.kick(D,t,e%2?.18:.36);SV.ting(D,t+h/2,.1+(e*.01),1);c.slice(1).forEach(k=>e%2===0&&SV.o(D,t,"square",scHz(k+12),.018,.01,h*.9));}else if(e===0||e===4)SV.kick(D,t,.34);if(m){SV.plk(D,t,m[0],.24,.32);if(H>1)SV.reed(D,t,m[0],.12,Math.max(.14,m[1]*h));}}},
 /* tug of war: a whole school beating on anything that is hollow */
 tug:{bpm:132,sw:0,v:1.32,sc:"a",vo:"mal",ch:"Am Am C G Am Am G Am",
  ld:"a4 . . a4 c5 . d5 . | e5 . . . e5 . d5 . | c5 . . c5 d5 . c5 . | d5 . . . g4 . . . | a4 . . a4 c5 . d5 . | e5 . . . g5 . e5 . | d5 . c5 . d5 . g4 . | a4 - - . a4 - . .",
  f({e,b,t,h,H,D,c,m}){if([0,2,3,6].includes(e))SV.tum(D,t,e?.22:.4);if([4,5,7].includes(e))SV.ting(D,t,.17,e===7);if(e===0||e===4)SV.kick(D,t,.44);if(e===2||e===6)SV.clap(D,t,.17);if(H>0){SV.clap(D,t+h/2,.05);SV.shk(D,t,.05);}if(e===0)SV.bas(D,t,c[0],.36,h*2.4);if(e===4)SV.bas(D,t,c[0]+7,.24,h*2);if(b%4===3&&e>3)SV.tum(D,t+h/2,.18);
   if(m){SV.reed(D,t,m[0],.15,Math.max(.16,m[1]*h*.9));SV.mal(D,t,m[0],.12);}}},
 /* the first punch of the story: Kati's bag, an easy walk */
 bag:{bpm:116,sw:.18,v:1.4,sc:"a",vo:"mal",ch:"Am F C G Am F G Am",
  ld:"a4 . c5 . . d5 . e5 | . . d5 . c5 . a4 . | g4 . c5 . . d5 . e5 | d5 - - . . . . . | a4 . c5 . . d5 . e5 | g5 . e5 . d5 . c5 . | d5 . . c5 . . g4 . | a4 - - . . . . .",
  f({e,b,t,h,H,D,c,m}){if(e===0||e===3)SV.bas(D,t,c[0]+(e?12:0),e?.16:.32,h*1.8);if(e===0||e===5)SV.kick(D,t,.4);if(e===2||e===6)SV.clap(D,t,.1);if(e%2)SV.shk(D,t,.045);if([1,4,7].includes(e))SV.ting(D,t,.08,e===7);if(e===4)c.slice(1).forEach(k=>SV.ep(D,t,k,.045,h*2));if(m)SV.mal(D,t,m[0],.2);}}
};
for(const k in RMS){const T=RMS[k];T.C=T.ch.split(" ").map(x=>FM_CH[x]);T.N=scP(T.ld);T.bar=T.bar||8;}
const RMU={m:null,c:null,g:null,n:0,pos:{},H:0,hot:0,nt:0,
 T(mode){const k=String(mode||"");if(!k.startsWith("rm_"))return null;const go=k.startsWith("rm_go_");return RMS[k.slice(go?6:3)]?{S:RMS[k.slice(go?6:3)],go}:null;},
 on(){return AU.playing&&!!this.T(AU.mode);},
 bpm(q){return q.S.bpm*(q.go?1.24:1)*(this.hot?1.13:1)*(this.nt&&!q.go?.93:1);},
  /* in town the same tune stays, but steps back: people are talking */
 lv(q){return q.S.v*(q.go?1.05:this.H<0?.55:1);},
 /* how full the band is; the last seconds of a game */
 full(h){this.H=h;},last(){if(this.hot)return;this.hot=1;if(this.on())RMK.sfx("rgrush");},
 step(t,h){const q=this.T(AU.mode);if(!q)return false;const T=q.S;if(this.m!==AU.mode||this.c!==AU.ctx){if(this.m)this.pos[this.m]=this.n;const o=this.g;if(o)setTimeout(()=>{try{o.disconnect();}catch(e){}},1600);this.m=AU.mode;this.c=AU.ctx;this.n=Math.floor((this.pos[this.m]||0)/T.bar)*T.bar;this.g=AU.ctx.createGain();this.g.gain.setValueAtTime(.0001,t);this.g.gain.exponentialRampToValueAtTime(this.lv(q),t+.12);this.gl=this.lv(q);this.g.connect(AU.music);}
  const n=this.n++,e=n%T.bar,lv=this.lv(q);if(e===0&&lv!==this.gl){this.gl=lv;this.g.gain.setTargetAtTime(lv,t,.5);}const b=Math.floor(n/T.bar)%T.C.length,x={n,e,b,t:t+(e%2?T.sw*h:0),h,H:Math.min(3,this.H+(q.go?1:0)+this.hot),D:this.g,c:T.C[b],m:T.N[b][e]||null,nt:this.nt&&!q.go};T.f(x);if(q.go){if(e%2===0)SV.kick(this.g,t,.34);SV.shk(this.g,t+h/2,.05);if(b%4===3&&e>5)SV.tum(this.g,t+h/2,.2);}
  AU.tempo+=(this.bpm(q)-AU.tempo)*.3;return true;},
 /* the i-th hit in a row, on this song's own instrument and scale */
 hit(D,t,i){const T=this.T(AU.mode).S,m=RMSC[T.sc][Math.max(0,Math.min(8,i))];if(T.vo==="plk")SV.plk(D,t,m,.2,.5);else if(T.vo==="bell")SV.bell(D,t,m,.1);else if(T.vo==="piz")SV.piz(D,t,m+12,.22);else SV.mal(D,t,m,.17);SV.wood(D,t,.05,1);if(i>4)SV.o(D,t+.05,"sine",scHz(m+12),.05,.002,.14);}};
{const _ps=AU.playStep;AU.playStep=function(s,t,spb){try{if(RMU.step(t,spb))return;}catch(e){console.warn("road music",e);}return _ps.call(this,s,t,spb);};
 const _sm=AU.startMusic;AU.startMusic=function(mode){const q=RMU.T(mode);if(!q||AU.mode!==mode)RMU.hot=0;const r=_sm.apply(this,arguments);if(q&&SETTINGS.music&&AU.playing)AU.tempo=RMU.bpm(q);return r;};
 for(let i=0;i<9;i++){const f=FXN["whrise"+i];FXN["whrise"+i]=(D,t)=>RMU.on()?RMU.hit(D,t,i):f(D,t);}}

/* ---------- the sounds of the road ---------- */
Object.assign(FXN,{
 rgrush(D,t){[0,.11,.22].forEach((d,i)=>{SV.ting(D,t+d,.16+i*.05,i===2);SV.wood(D,t+d,.12,i===2);});SV.bell(D,t+.22,96,.03);},
 rgkey(D,t){for(let i=0;i<4;i++)SV.n(D,t+i*.075,"lowpass",500+i*60,1.4,.24,.05);SV.o(D,t+.32,"sawtooth",52,.12,.05,.5,96);SV.n(D,t+.32,"lowpass",420,.8,.26,.42,900,.05);SV.o(D,t+.34,"triangle",70,.2,.04,.45,120);},
 rgkeyev(D,t){[76,83,88].forEach((m,i)=>SV.bell(D,t+i*.09,m,.07));SV.o(D,t+.2,"sine",240,.05,.12,.5,620);},
 rghorn(D,t){[0,.17].forEach((d,i)=>[392,494].forEach(f=>{SV.o(D,t+d,"square",f,.055,.008,i?.24:.09);SV.o(D,t+d,"sawtooth",f*1.004,.035,.008,i?.24:.09);}));},
 /* the long-distance coach: every third press */
 rghorn3(D,t){[[0,67],[.13,72],[.26,76],[.39,79],[.6,76],[.73,79]].forEach(([d,m],i)=>[0,7].forEach(k=>{SV.o(D,t+d,"square",scHz(m+k),.04,.008,i===5?.42:.1);SV.o(D,t+d,"sawtooth",scHz(m+k)*1.004,.026,.008,i===5?.42:.1);}));},
 rghornb(D,t){[0,.14].forEach(d=>[311,370].forEach(f=>SV.o(D,t+d,"square",f,.026,.01,.09)));},
 rgpass0(D,t){SV.n(D,t,"bandpass",420,.7,.3,.55,1500,.34);SV.o(D,t,"sawtooth",88,.09,.3,.6,62);},
 rgpass1(D,t){SV.o(D,t,"sawtooth",168,.07,.28,.5,112);SV.o(D,t+.04,"square",84,.05,.28,.5,56);SV.n(D,t,"bandpass",900,.8,.12,.4,1900,.3);},
 rgpass2(D,t){for(let i=0;i<9;i++)SV.n(D,t+i*.085,"lowpass",260,1.2,.12+.14*Math.sin(i/8*3.14),.05);SV.o(D,t,"triangle",74,.1,.3,.6,58);},
 rgbrake(D,t){SV.o(D,t,"sine",1500,.03,.03,.24,1180);SV.n(D,t+.02,"bandpass",1700,3,.07,.24,900,.03);SV.n(D,t+.26,"highpass",2600,.7,.09,.22);},
 /* who lives by the road */
 rgtemple(D,t){SV.bell(D,t,60,.1);SV.bell(D,t+.7,64,.07);},
 rgcow(D,t){[0,.24,.5].forEach((d,i)=>{SV.o(D,t+d,"sine",i%2?620:540,.09,.001,.16);SV.o(D,t+d,"triangle",i%2?1240:1080,.03,.001,.08);});},
 rgmoo(D,t){SV.o(D,t,"sawtooth",150,.07,.12,.62,112);SV.o(D,t,"triangle",150,.16,.12,.62,112);SV.n(D,t,"bandpass",420,2,.05,.5,300,.12);},
 rgboat(D,t){for(let i=0;i<14;i++)SV.n(D,t+i*.07,"lowpass",340,2,.09*Math.sin((i+1)/15*3.14)+.01,.04);},
 rgwave(D,t){SV.n(D,t,"lowpass",500,.6,.2,1.1,1500,.6);SV.n(D,t+.5,"highpass",2600,.6,.05,.9,4200,.3);},
 rggull(D,t){[0,.24,.42].forEach((d,i)=>SV.o(D,t+d,"triangle",1500-i*60,.035,.03,.13,980));},
 rgfrog(D,t){for(let k=0;k<2;k++)for(let i=0;i<3;i++)SV.o(D,t+k*.34+i*.05,"square",210+k*26,.02,.004,.03,150);},
 rgbird(D,t){const f=2500+Math.random()*700;for(let i=0;i<3;i++)SV.o(D,t+i*.12,"sine",f*(1+i*.07),.026,.012,.06,f*1.3);},
 rgcrick(D,t){for(let k=0;k<3;k++)for(let i=0;i<4;i++)SV.o(D,t+k*.4+i*.028,"sine",4350,.013,.006,.018);},
 rgwiper(D,t){SV.n(D,t,"bandpass",1500,.9,.05,.2,900,.06);SV.n(D,t+.42,"bandpass",900,.9,.04,.2,1500,.06);},
 rgsplash(D,t){SV.n(D,t,"bandpass",900,.7,.26,.3,3200,.01);for(let i=0;i<4;i++)SV.o(D,t+.05+i*.04,"sine",700+Math.random()*900,.04,.002,.05,1500);},
 rgbump(D,t){SV.o(D,t,"sine",150,.5,.002,.13,58);SV.n(D,t,"lowpass",800,.8,.34,.08);SV.o(D,t+.05,"triangle",320,.1,.002,.12,180);},
 rgcombo(D,t){[0,4,7,12].forEach((k,i)=>SV.mal(D,t+i*.045,76+k,.16));SV.ching(D,t+.12,.08);},
 /* forecourt */
 rgpsh(D,t){SV.n(D,t,"highpass",3000,.6,.12,.2);SV.o(D,t,"sine",880,.03,.002,.08,520);},
 rgfull(D,t){SV.n(D,t,"lowpass",500,1,.3,.05);SV.bell(D,t+.05,88,.1);SV.bell(D,t+.17,93,.08);},
 /* kitchen, camera */
 rgbellk(D,t){SV.bell(D,t,93,.09);SV.bell(D,t+.12,93,.07);},rgplate(D,t){SV.o(D,t,"sine",2100,.05,.001,.12);SV.o(D,t,"sine",3350,.03,.001,.08);SV.wood(D,t,.12,0);},
 rgoops(D,t){SV.o(D,t,"triangle",330,.12,.01,.16,262);SV.o(D,t+.17,"triangle",262,.13,.01,.24,185);},
 rgshut(D,t){FN.shut(D,t,.26);SV.wood(D,t,.08,0);},rgwind(D,t){for(let i=0;i<9;i++)SV.n(D,t+i*.036,"bandpass",2400+i*120,3,.07,.014);},
 /* rocket, sail, rope */
 rgwhee(D,t){SV.n(D,t,"bandpass",700,.7,.34,1.5,3000,.08);SV.o(D,t+.05,"sine",330,.07,.2,2.2,1750);for(let i=0;i<10;i++)SV.n(D,t+i*.06,"lowpass",700,.8,.2-.015*i,.05);},
 rgcrack(D,t){[0,.021,.05,.064,.1].forEach((d,i)=>{SV.n(D,t+d,"bandpass",2600-i*320,2.2,.5-i*.07,.022);SV.o(D,t+d,"square",980-i*120,.09,.001,.018,320);});SV.o(D,t,"sine",170,.4,.002,.12,70);},
 rgknock(D,t){SV.o(D,t,"triangle",420,.24,.002,.06,210);SV.n(D,t,"bandpass",1500,1.4,.2,.03);},
 rgcrowd(D,t){FN.crowd(D,t,.16,1.8);[0,.24,.48].forEach((d,i)=>SV.o(D,t+d,"triangle",420+i*70,.03,.05,.2,560+i*90));},
 rgwind2(D,t){SV.n(D,t,"bandpass",500,.6,.26,.7,2100,.2);SV.n(D,t+.12,"lowpass",300,1,.3,.09);},
 rgheave(D,t){SV.tum(D,t,.5);SV.tum(D,t+.1,.3);SV.o(D,t,"sine",110,.4,.002,.16,52);[196,247,294].forEach(f=>SV.n(D,t+.02,"bandpass",f*3,3,.1,.16));SV.clap(D,t+.02,.16);},
 rgpunch(D,t){FN.bag(D,t,.46);FN.slap(D,t,.24);},rgpunch2(D,t){FN.bag(D,t,.62);FN.slap(D,t,.4);SV.o(D,t,"sine",82,.5,.002,.24,34);SV.ching(D,t+.03,.14);},
 /* town gates: five notes on what people there would play */
 rgarrn(D,t){[67,72,76,79,84].forEach((m,i)=>SV.plk(D,t+i*.11,m,.22,.9));SV.bell(D,t+.46,84,.08);SV.ching(D,t+.44,.14);},
 rgarri(D,t){[69,72,76,79,81].forEach((m,i)=>{SV.plk(D,t+i*.085,m,.26,.4);SV.plk(D,t+i*.085+.042,m,.12,.2);});SV.tum(D,t+.42,.4);SV.clap(D,t+.42,.18);SV.ching(D,t+.42,.14);},
 rgarrc(D,t){[72,76,79,81,84].forEach((m,i)=>{SV.mal(D,t+i*.09,m,.24);SV.mal(D,t+i*.09,m-12,.12);});SV.ching(D,t+.38,.16);SV.tum(D,t+.38,.36);},
 rgarrs(D,t){[74,77,81,79,86].forEach((m,i)=>SV.reed(D,t+i*.1,m,.2,i===4?.6:.1));[147,297].forEach(f=>SV.o(D,t+.42,"sine",f,.14,.004,1.2));SV.tum(D,t+.42,.36);}
});
/* the pump's glug climbs towards the price asked for · one ping for every star that lands */
for(let i=0;i<10;i++)FXN["rgglug"+i]=(D,t)=>{const f=170*Math.pow(1.13,i);SV.o(D,t,"sine",f,.2,.004,.07,f*1.7);SV.n(D,t,"lowpass",600+i*60,2,.07,.03);};
for(let i=1;i<4;i++)FXN["rgstar"+i]=(D,t)=>{for(let k=0;k<i;k++){const u=t+.1+k*.18;SV.mal(D,u,[72,79,84][k],.2);SV.bell(D,u,[84,91,96][k],.06);}if(i===3){SV.ching(D,t+.5,.16);SV.tum(D,t+.5,.34);[88,91,96].forEach((m,k)=>SV.mal(D,t+.66+k*.06,m,.13));}};
const RG_ARR={north:"rgarrn",isan:"rgarri",central:"rgarrc",south:"rgarrs"};

/* ---------- what never stops while the car is rolling: engine, tyres, rain — quiet, and quieter still at a stop ---------- */
const RAMB={g:null,S:null,at:0,
 on(S){this.off(.05);if(!fxOk())return;const c=AU.ctx,g=c.createGain(),K=[],ev=(typeof ROAD_CAR!=="undefined"&&ROAD_CAR[S.plan&&S.plan.car]||{}).fuel==="ev",loop=(type,f,q,v)=>{const s=c.createBufferSource(),b=c.createBiquadFilter(),a=c.createGain();s.buffer=AU.noise;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;a.gain.value=v;s.connect(b);b.connect(a);a.connect(g);s.start();K.push(s);return a;};
  g.gain.setValueAtTime(0,c.currentTime);g.gain.linearRampToValueAtTime(1,c.currentTime+1.2);g.connect(AU.sfxBus);
  if(ev){const o=c.createOscillator(),a=c.createGain();o.type="sine";o.frequency.value=330;a.gain.value=.006;o.connect(a);a.connect(g);o.start();K.push(o);this.o=o;}
  else{const b=c.createBiquadFilter(),a=c.createGain(),l=c.createOscillator(),lg=c.createGain();b.type="lowpass";b.frequency.value=210;b.Q.value=.8;a.gain.value=.075;l.frequency.value=13;lg.gain.value=.022;l.connect(lg);lg.connect(a.gain);b.connect(a);a.connect(g);l.start();K.push(l);[52,52.7,104].forEach((f,i)=>{const o=c.createOscillator();o.type="sawtooth";o.frequency.value=f;o.connect(b);o.start();K.push(o);if(!i)this.o=o;});}
  loop("bandpass",430,.6,.022);if(S.wet){loop("highpass",2200,.4,.026);loop("bandpass",900,.5,.016);}this.g=g;this.K=K;this.c=c;this.S=S;this.at=performance.now()+2600;this.wp=0;},
 low(v){if(this.g&&this.c===AU.ctx)this.g.gain.setTargetAtTime(v,this.c.currentTime,.35);},
 off(f){const g=this.g,K=this.K;if(!g)return;this.g=null;f=f||.5;try{const t=this.c.currentTime;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+f);K.forEach(k=>k.stop(t+f+.05));setTimeout(()=>{try{g.disconnect();}catch(e){}},f*1000+200);}catch(e){}},
 LIFE:{north:["rgtemple","rgbird","rgcow"],isan:["rgcow","rgmoo","rgbird"],central:["rgboat","rgbird","rgtemple"],south:["rgwave","rggull","rgwave"]},
 /* once a frame from the drive: life by the road every few seconds, a passing car when one is really in the picture */
 tick(S,now,t){if(S.hold||S.card||!fxOk())return;if(S.wet&&now-this.wp>2300){this.wp=now;RMK.sfx("rgwiper");}
  const q=S.ps;if(q&&!q.snd&&t>q.t0+120){q.snd=1;RMK.sfx("rgpass"+q.k);if(q.k!==2&&Math.random()<.3)setTimeout(()=>{if(ROAD.st===S)RMK.sfx("rghornb");},420);}
  if(now>this.at){this.at=now+5200+Math.random()*5200;const L=S.wet?["rgfrog","rgfrog"]:S.time==="night"?["rgcrick","rgfrog","rgcrick"]:this.LIFE[S.r]||[];if(L.length){this.li=((this.li||0)+1+Math.floor(Math.random()*(L.length-1)))%L.length;RMK.sfx(L[this.li]);}}}};

/* ---------- small moving things in the driving scene: tunes out of the window, what drifts across the road in that region, a splash, the horn ---------- */
const RTFX={
 PAL:{north:["#ffb0cc","#ffd9e8"],isan:["#ffd34d","#ffe9a0"],central:["#ffffff","#cfe6ff"],south:["#e8f7ff","#9be0ff"]},
 note(F,x,y,c,two){const k=1.5,B=(a,b,w,h,q)=>F(x+a*k,y+b*k,w*k,h*k,q);B(-.5,-6.5,2.5,6.5,"#120c1c");B(-3,-2,4.5,4,"#120c1c");if(two){B(0,-6.5,6.5,2.5,"#120c1c");B(4.5,-6,2,6,"#120c1c");B(2,-2,4.5,4,"#120c1c");}B(0,-5.5,1,5,c);B(-2.5,-1.5,3.5,2.5,c);if(two){B(.5,-6,5.5,1.5,c);B(5,-6,1,5,c);B(2.5,-1.5,3.5,2.5,c);}else B(1,-6,2.5,1.5,c);},
 draw(x,S,t){if(RMK.calm())return;const F=decorPainter(x,RS),C=this.PAL[S.r]||this.PAL.north,cx=S.carX||138,ng=S.time==="night";
  /* on the wind */
  if(!S.wet)for(let i=0;i<7;i++){const sp=.028+i*.004,X=RW+10-((t*sp+i*61)%(RW+30)),Y=(ng?96:40)+(i*37)%(ng?70:86)+Math.sin(t/620+i*2)*6;
   if(ng){if(Math.floor(t/420+i)%3)F(X,Y,1.5,1.5,"#d8ff8a");F(X-.5,Y+.5,.5,.5,"#7dff9a");}
   else if(S.r==="isan"){/* dragonflies */const w=Math.floor(t/60+i)%2;F(X,Y,5,1,"#c8482a");F(X+1.5,Y-(w?2:1),2,w?2:1,"rgba(255,255,255,.8)");}
   else if(S.r==="central"){/* egrets over the fields */if(i>3)continue;const w=Math.floor(t/170+i)%2,y=30+(i*13)%34+Math.sin(t/900+i)*3;F(X,y,4,1,"#fff");F(X-2,y-(w?2:0),2.5,1,"#fff");F(X+3.5,y-(w?2:0),2.5,1,"#fff");F(X-1.5,y+.5,1,.5,"#f2b84b");}
   else if(S.r==="south"){if(i>3){F(X,Y,1,1,C[i%2]);continue;}const w=Math.floor(t/210+i)%2,y=26+(i*17)%36+Math.sin(t/800+i)*4;F(X,y,3,1,"#f4f8ff");F(X-3,y-(w?2:-1),3,1,"#f4f8ff");F(X+3,y-(w?2:-1),3,1,"#8a94a8");}
   else{const r=Math.floor(t/140+i*3)%4;F(X,Y,r%2?2.5:1.5,r%2?1.5:2.5,C[i%2]);F(X+.5,Y+.5,1,1,"#ff8ab8");}}
  /* a tune out of the window, never more than three notes in the air */
  if(SETTINGS.music&&!AU.muted)for(let i=0;i<3;i++){const p=(t/2700+i/3)%1,X=cx-4-p*46+Math.sin(p*9+i*2)*4,Y=128-p*44;if(p>.92)continue;x.globalAlpha=p<.12?.5:p>.7?.55:1;this.note(F,X,Y,["#ffd34d","#ff8ac0","#7dffd8"][i],i===1);x.globalAlpha=1;}
  if(S.wet)for(let i=0;i<6;i++){const p=(t/330+i/6)%1,s=i%2;F((s?cx+30:cx+4)-p*16,170-Math.sin(p*3.14)*(7+i%3*2),1.5,1.5,"rgba(214,232,255,.85)");}
  const h=S.hk?t-S.hk:9e3;if(h<620){const n=Math.floor(h/90);for(const [a,l] of [[-1,0],[0,1],[1,0]]){const r=6+n*2;F(cx+58+r+l*2,146+a*(4+n*1.6),5-Math.min(3,n*.5),1.5,"#ffd34d");}rtTxt(x,S.hkn%3?"Honk!":"Honk-honk-hooonk~",(cx+66)*RS,(124-Math.min(8,n*2))*RS,27,"#ffd34d");}}
};
/* the horn: only for fun. Every third press is the coach's tune, and whoever is passing toots back */
function rtHorn(){const S=ROAD.st;if(!S||S.phase!=="drive"||S.hold||S.card)return;const t=performance.now()-S.t0;if(S.hk&&t-S.hk<260)return;S.hk=t;S.hkn=(S.hkn||0)+1;const tune=S.hkn%3===0;RMK.sfx(tune?"rghorn3":"rghorn");buzz&&buzz(12);const c=document.querySelector("#roadtrip .rtscn");if(c&&!RMK.calm())mcAnim(c,[{translate:"0 0"},{translate:"0 -3px",offset:.3},{translate:"0 1px",offset:.7},{translate:"0 0"}],{duration:190,easing:"steps(4)"});
 const q=S.ps;if(q&&t>q.t0&&t<q.end)setTimeout(()=>{if(ROAD.st===S)RMK.sfx("rghornb");},tune?1200:520);}
