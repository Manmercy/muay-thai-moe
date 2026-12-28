/* ================= v1.91.561 (Man, 27 Dec 2026): "compose more music in code, let the camp take turns, give each menu its own air — and place it so it feels right" =================
   All of it is played live by the browser, no audio files. Everything lives in the key of the camp's old tune (C, five notes), so one page can hand over to the next without a clash.
   How it stays out of the way:
   · a page's music only starts once you have stayed there for a couple of seconds, and it comes in on the beat — flicking through the tabs never touches it
   · each tune plays for about a minute, then the camp is quiet for a while (birds by day, crickets by night) before the next one
   · by day the camp takes turns: the recorded theme, two new tunes and the old coded one; by night everything is slower, softer and without shakers
   · the music steps back for a moment when something good happens, and the buttons play notes from whatever chord is sounding
   Quick Mode, scenes, fights, dates and events keep the music they had. */
const scHz=n=>440*Math.pow(2,(n-69)/12);
/* "e5 . g5 - | d5 …" → per bar, a list of [note, length] on a grid; '-' holds the note before it */
const scP=str=>str.split("|").map(b=>{const k=b.trim().split(/\s+/),o=k.map(()=>0);let l=-1;const N={c:0,d:2,e:4,f:5,g:7,a:9,b:11};
  k.forEach((x,i)=>{if(x==="-"){if(l>=0)o[l][1]++;return;}if(x==="."){l=-1;return;}const m=/^([a-g])(#?)(\d)$/.exec(x);o[i]=[12*(+m[3]+1)+N[m[1]]+(m[2]?1:0),1];l=i;});return o;});
/* chords: b = bass note, v = where the hands sit, p = notes a button may use while it sounds */
const SCHD={C:{b:48,v:[55,62,64],p:[72,76,79]},Am:{b:45,v:[55,60,64],p:[72,76,81]},F:{b:41,v:[57,60,64],p:[72,81,76]},G:{b:43,v:[55,60,62],p:[74,79,72]},Dm:{b:50,v:[53,57,60,64],p:[74,81,76]},Em:{b:40,v:[55,59,62],p:[76,79,74]},
  E:{b:40,v:[56,59,64],p:[76,83,76]},C9:{b:48,v:[52,59,62,67],p:[76,79,74]},F9:{b:41,v:[57,60,64,67],p:[76,81,79]},A:{b:45,v:[52,57,60],p:[72,76,81]},D:{b:38,v:[53,57,62],p:[74,81,76]},Fl:{b:41,v:[53,57,60],p:[72,81,76]}};

/* ---------- instruments ---------- */
const SV={
  o(D,t,type,f,g0,at,dec,to){const c=AU.ctx,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dec);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,g0),t+at);g.gain.exponentialRampToValueAtTime(.0001,t+at+dec);o.connect(g);g.connect(D);o.start(t);o.stop(t+at+dec+.03);return o;},
  n(D,t,type,f,q,g0,dec,to,at){const c=AU.ctx,s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain();s.buffer=AU.noise;b.type=type;b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+dec);b.Q.value=q;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,g0),t+(at||.003));g.gain.exponentialRampToValueAtTime(.0001,t+(at||.003)+dec);s.connect(b);b.connect(g);g.connect(D);s.start(t,Math.random()*1.2);s.stop(t+(at||.003)+dec+.03);},
  /* ranat: a wooden bar — body, a short bright knock on top */
  mal(D,t,m,v){const f=scHz(m),d=Math.max(.22,.62-(m-60)*.012);SV.o(D,t,"sine",f,v,.002,d);SV.o(D,t,"triangle",f,v*.28,.002,d*.5);SV.o(D,t,"sine",f*3.93,v*.3,.001,.055);},
  /* khim: two strings a hair apart, bright then dull */
  plk(D,t,m,v,l){const c=AU.ctx,f=scHz(m),b=c.createBiquadFilter(),d=l||.9;b.type="lowpass";b.frequency.setValueAtTime(Math.min(9000,f*7),t);b.frequency.exponentialRampToValueAtTime(f*1.3,t+d*.55);b.Q.value=.4;b.connect(D);SV.o(b,t,"sawtooth",f*.9985,v*.34,.002,d);SV.o(b,t,"sawtooth",f*1.0015,v*.3,.002,d*.9);SV.o(D,t,"sine",f,v*.4,.002,d*.8);},
  /* soft electric piano */
  ep(D,t,m,v,l){const c=AU.ctx,f=scHz(m),d=l||1.1,o=c.createOscillator(),k=c.createOscillator(),kg=c.createGain(),g=c.createGain();o.frequency.value=f;k.frequency.value=f;kg.gain.setValueAtTime(f*1.25,t);kg.gain.exponentialRampToValueAtTime(f*.12,t+.35);k.connect(kg);kg.connect(o.frequency);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(D);[o,k].forEach(x=>{x.start(t);x.stop(t+d+.03);});},
  pad(D,t,ns,v,l){const c=AU.ctx,b=c.createBiquadFilter(),g=c.createGain();b.type="lowpass";b.frequency.setValueAtTime(500,t);b.frequency.linearRampToValueAtTime(1050,t+l*.5);b.frequency.linearRampToValueAtTime(520,t+l+.6);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+Math.min(.7,l*.35));g.gain.setValueAtTime(v,t+l*.8);g.gain.linearRampToValueAtTime(0,t+l+.5);b.connect(g);g.connect(D);
    ns.forEach(m=>[-4,4].forEach(ct=>{const o=c.createOscillator();o.type="sawtooth";o.frequency.value=scHz(m);o.detune.value=ct;o.connect(b);o.start(t);o.stop(t+l+.55);}));},
  /* khlui: breath first, then the note, a slow shake once it is held */
  flu(D,t,m,v,l){const c=AU.ctx,f=scHz(m),o=c.createOscillator(),o2=c.createOscillator(),g2=c.createGain(),w=c.createOscillator(),wg=c.createGain(),g=c.createGain();o.type="triangle";o.frequency.setValueAtTime(f*.985,t);o.frequency.exponentialRampToValueAtTime(f,t+.07);o2.frequency.value=f*2;g2.gain.value=.12;w.frequency.value=4.8;wg.gain.setValueAtTime(0,t);wg.gain.linearRampToValueAtTime(l>.5?f*.007:0,t+Math.min(l,.6));w.connect(wg);wg.connect(o.frequency);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.06);g.gain.setValueAtTime(v,t+Math.max(.07,l-.06));g.gain.exponentialRampToValueAtTime(.0001,t+l+.14);o.connect(g);o2.connect(g2);g2.connect(g);g.connect(D);[o,o2,w].forEach(x=>{x.start(t);x.stop(t+l+.18);});SV.n(D,t,"bandpass",f*2,1.6,v*.12,.09);},
  /* a quiet pi for the fight page */
  reed(D,t,m,v,l){const c=AU.ctx,f=scHz(m),o=c.createOscillator(),w=c.createOscillator(),wg=c.createGain(),b=c.createBiquadFilter(),g=c.createGain();o.type="sawtooth";o.frequency.setValueAtTime(f*.97,t);o.frequency.exponentialRampToValueAtTime(f,t+.09);w.frequency.value=5.4;wg.gain.setValueAtTime(0,t);wg.gain.linearRampToValueAtTime(f*.011,t+Math.min(l,.5));w.connect(wg);wg.connect(o.frequency);b.type="bandpass";b.frequency.value=1250;b.Q.value=1.1;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.05);g.gain.setValueAtTime(v,t+Math.max(.06,l-.08));g.gain.exponentialRampToValueAtTime(.0001,t+l+.16);o.connect(b);b.connect(g);g.connect(D);[o,w].forEach(x=>{x.start(t);x.stop(t+l+.2);});},
  bas(D,t,m,v,l){const f=scHz(m);SV.o(D,t,"triangle",f,v,.006,l);SV.o(D,t,"sine",f*2,v*.22,.004,l*.6);},
  piz(D,t,m,v){const f=scHz(m);SV.o(D,t,"triangle",f,v,.003,.2);SV.o(D,t,"sine",f*2,v*.3,.002,.11);SV.n(D,t,"bandpass",f*5,2,v*.12,.02);},
  bell(D,t,m,v){const f=scHz(m);[1,2.76,5.4].forEach((k,i)=>SV.o(D,t,"sine",f*k,v/(1+i*1.6),.002,1.3/(i+1)));},
  kick(D,t,v){SV.o(D,t,"sine",128,v,.002,.16,48);SV.n(D,t,"lowpass",900,.7,v*.18,.02);},
  shk(D,t,v){SV.n(D,t,"highpass",6800,.6,v,.028,0,.006);},
  clap(D,t,v){SV.n(D,t,"bandpass",1700,1,v,.09);SV.n(D,t+.011,"bandpass",2300,1.2,v*.7,.06);},
  wood(D,t,v,hi){SV.o(D,t,"sine",hi?1180:860,v,.001,.045);SV.o(D,t,"triangle",hi?2360:1720,v*.25,.001,.02);},
  /* the fight band's recorded drums and cymbals once they have loaded, plain ones until then */
  tum(D,t,v){if(!AU.samp("tum",t,{peak:v*2.6,bus:D}))SV.o(D,t,"sine",150,v,.002,.2,92);},
  ting(D,t,v,b){if(!AU.samp(b?"ting2":"ting",t,{peak:v*2.4,bus:D}))SV.o(D,t,"sine",430,v*.7,.001,.06,310);},
  ching(D,t,v){if(!AU.samp("ching",t,{peak:v*2.2,bus:D}))[2600,3900,5200].forEach((f,k)=>SV.o(D,t,"sine",f,v*.5/(k+1),.001,.7/(k+1)));},
  chap(D,t,v){if(!AU.samp("chap",t,{peak:v*2.2,bus:D}))SV.o(D,t,"sine",3100,v*.5,.001,.05);}
};

/* ---------- the tunes ---------- */
/* each: bpm, steps in a bar (16 = four beats, 12 = three), form = the order of its parts, and one function that plays a sixteenth.
   x = {s step in the bar, t, q length of a sixteenth, D where to play, c chord, n [note,length] if the tune has one here, b bar in the part, S part, p how many times round, nt night} */
const SONGS={
  /* the camp in the morning: ranat over a relaxed electric piano */
  camp1:{bpm:92,bar:16,gr:8,sw:.1,lv:.92,form:["I","A","B","A2","O"],parts:{
    I:{ch:"C Am",ld:". . . . . . . . | . . . . . . g4 a4"},
    A:{ch:"C Am F G C Am Dm C",ld:"e5 . g5 . a5 g5 e5 . | d5 . e5 - - . c5 d5 | e5 . g5 a5 c6 . a5 g5 | e5 . d5 c5 d5 - - . | e5 . g5 . a5 g5 e5 . | c6 . a5 . g5 - e5 g5 | a5 . g5 e5 d5 . e5 d5 | c5 - - . . . . ."},
    B:{ch:"F G Em Am Dm G C G",ld:"a5 . . c6 . a5 g5 . | g5 . . a5 . g5 d5 . | e5 . g5 - - e5 d5 e5 | c5 - - . e5 . d5 c5 | d5 . . a5 . g5 e5 . | g5 . . e5 . d5 c5 . | e5 - d5 . c5 - - . | . . . . g4 a4 c5 d5"},
    A2:{ch:"C Am F G C Am Dm C",ld:"e5 . g5 . a5 g5 e5 . | d5 . e5 - - . c5 d5 | e5 . g5 a5 c6 . a5 g5 | e5 . d5 c5 d5 - - . | e5 . g5 . a5 g5 e5 . | c6 . a5 . g5 - e5 g5 | a5 . g5 e5 d5 . e5 d5 | c5 - - . . . . ."},
    O:{ch:"C C",ld:"e5 . g5 . c6 - - . | . . . . . . . ."}},
   play({s,t,q,D,c,n,b,S,p,nt}){const h=S==="A2",out=S==="O"&&b===1;if(s===0&&!out)SV.bas(D,t,c.b,.3,q*5);if(!out&&s===6)SV.bas(D,t,c.b+(b%2?7:12),.17,q*3);if(!out&&s===10&&b%2)SV.bas(D,t,c.b+7,.15,q*3);
     if(!out&&(b%2?[0,6,10]:[0,6,12]).includes(s))c.v.forEach((m,i)=>SV.ep(D,t+i*.008,m,s?.05:.065,q*(s===6?5:6)));
     if(!nt&&!out&&S!=="I"&&s%2===0)SV.shk(D,t,s%8===4?.045:.022);if(!out&&s===0&&b%2===0)SV.ching(D,t,.05);if(!out&&s===8&&S!=="I")SV.chap(D,t,.04);
     if(S==="B"||h){if(s===0||s===11)SV.tum(D,t,.1);if(s===6||s===14)SV.ting(D,t,.05,s===14);}
     if(h&&s%4===2)SV.plk(D,t,c.v[(s>>2)%c.v.length]+12,.035,.7);
     if(n){const al=p%2===1&&S==="A";al?SV.plk(D,t,n[0],.13,.55+n[1]*.12):SV.mal(D,t,n[0],.2);if(h&&n[1]>1)SV.mal(D,t+q,n[0]+12,.05);}}},
  /* the camp in the afternoon (and, slower, at night): a small waltz, khim then khlui */
  camp2:{bpm:100,nbpm:78,bar:12,gr:6,sw:0,lv:.95,form:["I","A","B","A","O"],parts:{
    I:{ch:"C G",ld:". . . . . . | . . . . . ."},
    A:{ch:"C G Am Em F C Dm G",ld:"e5 - - d5 c5 . | d5 - - . g4 . | c5 - - a4 c5 . | g4 - - - - . | a4 - c5 - d5 - | e5 - - d5 e5 . | d5 - - c5 a4 . | g4 - - - . ."},
    B:{ch:"F G Em Am F C G C",ld:"a5 - - g5 e5 . | g5 - - e5 d5 . | e5 - g5 - d5 - | c5 - - - e5 . | a4 - c5 - d5 - | e5 - - c5 . . | d5 - - e5 d5 . | c5 - - - - ."},
    O:{ch:"F C",ld:"a4 - c5 - g5 - | c5 - - - - ."}},
   play({s,t,q,D,c,n,b,S,p,nt}){const last=S==="O"&&b===1;if(s===0)SV.bas(D,t,c.b,.27,q*9);if(!last&&(s===4||s===8))c.v.slice(-3).forEach((m,i)=>SV.ep(D,t+i*.006,m,.045,q*3.4));
     if(s===0)SV.pad(D,t,c.v.slice(0,3),.016,q*12);if(!last&&s%2===0&&s)SV.plk(D,t,c.v[(s/2)%c.v.length]+12,nt?.026:.034,.6);if(s===0&&b%4===0)SV.ching(D,t,.045);
     if(last&&s===0)[72,76,79,84].forEach((m,i)=>SV.bell(D,t+i*q*1.2,m,.03));
     if(n){const f=S==="B"||nt||p%2===1;f?SV.flu(D,t,n[0],.115,Math.max(.25,n[1]*q*2*.94)):SV.plk(D,t,n[0],.17,.7+n[1]*.12);if(!f&&n[1]>2)SV.plk(D,t+q*2,n[0]+12,.04,.5);}}},
  /* training: klong khaek, ching on the beat, a running ranat riff */
  train:{bpm:118,nbpm:104,bar:16,gr:16,sw:0,lv:.88,form:["I","A","B","K","A","O"],parts:{
    I:{ch:"Am Am",ld:". . . . . . . . . . . . . . . . | . . . . . . . . . . . . a4 . c5 d5"},
    A:{ch:"Am Am F G Am Am F Am",ld:"a4 . c5 . d5 . e5 . . e5 d5 . c5 . a4 . | c5 . d5 . e5 . g5 . . e5 . . d5 . c5 . | a4 . c5 . d5 . e5 . . g5 e5 . d5 . c5 . | d5 . . d5 . . e5 . d5 - - . . . g4 . | a4 . c5 . d5 . e5 . . e5 d5 . c5 . a4 . | c5 . d5 . e5 . g5 . . e5 . . d5 . c5 . | c5 . d5 . e5 . g5 . a5 . g5 . e5 . d5 . | e5 . d5 . c5 . d5 . a4 - - . . . . ."},
    B:{ch:"C G Am F C G F Am",ld:"e5 . . e5 . . g5 . e5 . d5 . c5 . . . | d5 . . d5 . . e5 . d5 . c5 . g4 . . . | c5 . . c5 . . d5 . e5 . g5 . a5 . . . | g5 . e5 . d5 . c5 . d5 - - . . . . . | e5 . . e5 . . g5 . e5 . d5 . c5 . . . | d5 . . d5 . . e5 . d5 . c5 . g4 . . . | a5 . g5 . e5 . g5 . e5 . d5 . c5 . d5 . | e5 . . d5 . . c5 . a4 - - . . . . ."},
    K:{ch:"Am Am F G",ld:"a4 . . . . . . . . . . . . . . . | a4 . . . . . . . . . . . . . . . | c5 . . . . . . . . . . . . . . . | d5 . d5 . d5 . d5 . e5 e5 e5 e5 g5 g5 a5 a5"},
    O:{ch:"Am Am",ld:"a4 . c5 . d5 . e5 . a5 - - . . . . . | . . . . . . . . . . . . . . . ."}},
   play({s,t,q,D,c,n,b,S,p,nt}){const out=S==="O"&&b===1,k=S==="K";if(out){if(s===0){SV.tum(D,t,.16);SV.ching(D,t,.07);}return;}
     if([0,3,6,10,12].includes(s))SV.tum(D,t,s?.1:.15);if([2,5,8,11,14,15].includes(s))SV.ting(D,t,k?.1:.065,s%3===2);if(k&&b===3&&s>7)SV.ting(D,t+q/2,.05,s%2);
     if(s%8===0)SV.ching(D,t,.055);if(s%8===4)SV.chap(D,t,.06);if(!nt&&S!=="I"){if(s===0||s===8)SV.kick(D,t,.26);if(s===4||s===12)SV.clap(D,t,.05);if(s%2)SV.shk(D,t,.02);}
     if(!k||s===0){if([0,3,6,8,11,14].includes(s))SV.bas(D,t,c.b+(s===6||s===14?12:s===11?7:0),s%8?.17:.25,q*2.2);}
     if(S!=="I"&&!k&&(s===4||s===10))c.v.forEach(m=>SV.ep(D,t,m,.034,q*2.4));
     if(n){SV.mal(D,t,n[0]+(k&&b===3?0:0),k?.12:.17);if(S==="B")SV.plk(D,t,n[0]+12,.035,.25);if(n[1]>1)[1,2,3].forEach(i=>SV.mal(D,t+q*i,n[0],.07));}}},
  /* fights: low pulse, a heartbeat, a pi far away */
  fights:{bpm:80,nbpm:76,bar:16,gr:8,sw:0,lv:1,form:["I","A","R","B","O"],parts:{
    I:{ch:"A A",ld:". . . . . . . . | . . . . . . . ."},
    A:{ch:"A Fl D E A Fl D E",ld:"a4 - - - . . c5 d5 | e5 - - - d5 - c5 - | d5 - - - . . a4 c5 | b4 - - - - . . . | a4 - - - . . c5 d5 | e5 - g5 - e5 - d5 c5 | d5 - e5 - f5 - e5 d5 | e5 - - - - . . ."},
    R:{ch:"A Fl D E",ld:"a3 . e4 . c4 . e4 . | a3 . c4 . f4 . c4 . | a3 . d4 . f4 . d4 . | b3 . e4 . g#4 . b4 ."},
    B:{ch:"A Fl D E A Fl D E",ld:"a4 - c5 - e5 - d5 c5 | c5 - - - a4 - c5 - | d5 - f5 - e5 - d5 - | e5 - - - b4 - - . | a4 - c5 - e5 - g5 - | a5 - - - g5 - e5 - | f5 - e5 - d5 - c5 - | b4 - - - e5 - - ."},
    O:{ch:"A A",ld:"a4 - - - - - - . | . . . . . . . ."}},
   play({s,t,q,D,c,n,b,S,p,nt}){const out=S==="O"&&b===1;if(s===0){SV.pad(D,t,c.v,S==="I"?.018:.026,q*16);SV.ching(D,t,.07);if(b%2===0)SV.tum(D,t,.16);}if(out)return;
     if(s===0||s===8)SV.kick(D,t,.34);if(s===3||s===11)SV.kick(D,t,.17);if(s%2===0)SV.bas(D,t,c.b,s%8?.1:.2,q*1.7);if(S!=="I"&&s%4===2)SV.wood(D,t,.03,s===10);if(s===8)SV.chap(D,t,.035);
     if((S==="B"||S==="R"||S==="A"&&b>3)&&[6,14].includes(s))SV.tum(D,t,.09);if(b%4===3&&s>9)SV.ting(D,t,.03+(s-9)*.008,s%2);
     if(n){if(S==="R"){SV.mal(D,t,n[0],.15);SV.mal(D,t,n[0]+12,.05);}else{const l=Math.max(.25,n[1]*q*2*.95);p%2===1?SV.flu(D,t,n[0]-12,.12,l):SV.reed(D,t,n[0],.11,l);}}}},
  /* the girls' page: electric piano, khlui, nothing that hits */
  people:{bpm:72,nbpm:66,bar:16,gr:8,sw:.06,lv:.85,form:["I","A","M","A","O"],parts:{
    I:{ch:"F9 C9",ld:". . . . . . . . | . . . . . . . ."},
    A:{ch:"F9 Em Dm C9 F9 Em G C",ld:"a5 - g5 e5 - - c5 d5 | e5 - - - - . d5 e5 | a4 - c5 d5 - - e5 d5 | c5 - - - - . . . | a5 - g5 e5 - - g5 a5 | g5 - - e5 - - d5 . | d5 - e5 - g5 - d5 e5 | c5 - - - - . . ."},
    M:{ch:"Am F9 C9 G Am F9 Dm G",ld:"e5 . g5 . a5 g5 e5 . | d5 . e5 - - . c5 d5 | e5 . g5 a5 c6 . a5 g5 | e5 . d5 c5 d5 - - . | e5 . g5 . a5 g5 e5 . | c6 - a5 . g5 - e5 g5 | a5 . g5 e5 d5 - - . | g4 . a4 . c5 . d5 ."},
    O:{ch:"F9 C",ld:"a5 - g5 e5 - - g5 - | c6 - - - - - . ."}},
   play({s,t,q,D,c,n,b,S,p,nt}){if(s===0){SV.bas(D,t,c.b,.22,q*11);SV.pad(D,t,c.v.slice(-3),.014,q*16);}if(S==="O"&&b===1){if(s===0)c.v.forEach((m,i)=>SV.ep(D,t+i*.05,m+12,.05,2.4));if(s===4)SV.bell(D,t,88,.02);}
     else if(s%2===0){const A=[0,1,2,3,2,1,2,1],m=c.v[A[s>>1]%c.v.length]+(s===6?12:0);SV.ep(D,t,m,s?.045:.06,q*6);}
     if(s===0&&b%2===0&&S!=="I")SV.ching(D,t,.028);if(S==="A"&&b%4===3&&s===8)SV.plk(D,t,79,.05,1);if(S==="A"&&b%4===3&&s===10)SV.plk(D,t,84,.04,1.1);
     if(n){const l=Math.max(.3,n[1]*q*2*.96);S==="M"?SV.plk(D,t,n[0]-(p%2?12:0),.12,.8+n[1]*.12):SV.flu(D,t,n[0],.105,l);}}},
  /* running the camp: plucked bass, wood block, a cheeky ranat */
  manage:{bpm:104,nbpm:92,bar:16,gr:8,sw:.3,lv:1.15,form:["I","A","B","A","O"],parts:{
    I:{ch:"C G",ld:". . . . . . . . | . . . . . . g4 a4"},
    A:{ch:"C Am Dm G C Am Dm C",ld:"c5 . e5 . g5 . e5 . | a5 . g5 e5 . c5 . . | d5 . e5 . a5 . g5 . | e5 d5 . c5 d5 . . . | c5 . e5 . g5 . c6 . | a5 . g5 e5 . g5 . . | a5 g5 e5 d5 . e5 . d5 | c5 . . c5 . . . ."},
    B:{ch:"F C Dm G F Em Dm G",ld:"a5 . . a5 g5 . e5 . | g5 . . e5 . . . . | d5 . . d5 e5 . g5 . | a5 . g5 . . . . . | c6 . . a5 g5 . a5 . | g5 . e5 . . . g4 a4 | d5 . e5 . g5 . a5 . | g5 . . . g5 . . ."},
    O:{ch:"C C",ld:"c5 . e5 . g5 . c6 . | . . c5 . . . . ."}},
   play({s,t,q,D,c,n,b,S,p,nt}){const out=S==="O"&&b===1;if(!out){if(s===0)SV.piz(D,t,c.b,.3);if(s===8)SV.piz(D,t,c.b+7,.24);if(s===14&&b%2)SV.piz(D,t,c.b+4,.16);if(s===4||s===12)c.v.slice(-3).forEach(m=>SV.ep(D,t,m,.05,q*1.5));
       if(S!=="I"&&(s===6||s===14))SV.wood(D,t,.05,s===14);if(!nt&&S!=="I"&&s%4===2)SV.shk(D,t,.024);if(s===0&&b%2===0)SV.ching(D,t,.035);if(S==="B"&&s===10)SV.tum(D,t,.07);}
     if(n){const al=S==="B"||p%2===1;al?SV.plk(D,t,n[0],.13,.3):SV.mal(D,t,n[0],.19);if(!al&&b%4===3)SV.mal(D,t+q*.5,n[0]+12,.05);}}}
};
for(const k in SONGS){const T=SONGS[k];T.id=k;for(const S in T.parts){const P=T.parts[S];P.c=P.ch.split(" ").map(x=>SCHD[x]);P.n=scP(P.ld);}
  T.bars=T.form.flatMap(S=>T.parts[S].c.map((c,b)=>({S,b,c,n:T.parts[S].n[b]})));}

/* ---------- who plays when ---------- */
const SC={on:false,cur:null,want:null,wantAt:0,dk:null,deck:null,night:false,nightAt:0,pass:{},turn:0,rest:0,LV:.8,
  STAY:2200, /* stay on a page this long before its music comes in */
  QUIET:[9000,14000],
  DAY:["rec","camp1","old","camp2"],NIGHT:["oldn","camp2"],
  PAGE:{home:"home",train:"train",fights:"fights",people:"people",camp:"manage"},
  now(){return Date.now();},
  graph(){if(this.bus&&this.gctx===AU.ctx)return;const c=this.gctx=AU.ctx;this.bus=c.createGain();this.bus.gain.value=this.LV;this.duckG=c.createGain();this.lp=c.createBiquadFilter();this.lp.type="lowpass";this.lp.frequency.value=16000;this.lp.Q.value=.3;this.lp.connect(this.duckG);this.duckG.connect(this.bus);this.bus.connect(AU.master);
    /* one small wooden room, made once: noise that dies away in 1.5 s */
    const n=Math.floor(c.sampleRate*1.5),b=c.createBuffer(2,n,c.sampleRate);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);let y=0;for(let i=0;i<n;i++){const k=i/n;y+=((Math.random()*2-1)-y)*(.55-.4*k);d[i]=y*Math.pow(1-k,2.6);}}
    const cv=c.createConvolver();cv.buffer=b;this.send=c.createGain();this.send.gain.value=.34;this.send.connect(cv);cv.connect(this.lp);this.sfxSend=c.createGain();this.sfxSend.gain.value=.16;const v2=c.createConvolver();v2.buffer=b;this.sfxSend.connect(v2);v2.connect(AU.sfxBus);
    this.amb=c.createGain();this.amb.gain.value=.5;this.amb.connect(this.bus);},
  mk(id,at,fade){const c=AU.ctx,g=c.createGain(),T=SONGS[id],nt=this.night;g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(T?T.lv*(nt?.82:1):1,at+(fade||.05));g.connect(this.lp);g.connect(this.send);
    const bpm=T?(nt&&T.nbpm||T.bpm):id==="oldn"?74:88;return {id,T,g,nt,p:this.pass[id]||0,i:0,next:at,q:T?60/bpm/4:60/bpm/2,end:null};},
  /* what should be sounding for the page on screen */
  wish(){if(typeof G==="undefined"||!G||typeof UI==="undefined"||!UI)return null;if(UI.fight)return UI.fight.stage==="pre"?"fights":this.cur||"home";if(UI.montage)return "train";if(UI.scene)return this.cur||"home";return this.PAGE[UI.tab]||"home";},
  story(){return typeof G!=="undefined"&&!!G&&!(typeof casualOn==="function"&&casualOn(G));},
  start(){this.graph();if(this.on)return;this.on=true;this.night=AU.nightNow();this.nightAt=this.now();this.tone();this.cur=null;this.want=null;this.rest=0;AU.fbLoad();},
  stop(f){if(!this.on)return;this.on=false;this.drop(f||.5);this.cur=null;},
  drop(f,at){const d=this.deck;if(!d)return;this.deck=null;const c=AU.ctx,t=at||c.currentTime;try{d.g.gain.cancelScheduledValues(t);d.g.gain.setValueAtTime(d.T?d.T.lv*(d.nt?.82:1):1,t);d.g.gain.linearRampToValueAtTime(0,t+(f||.6));}catch(e){}setTimeout(()=>{try{d.g.disconnect();}catch(e){}},((f||.6)+Math.max(0,t-c.currentTime)+2.5)*1000);},
  tone(){if(this.lp)this.lp.frequency.setTargetAtTime(this.night?3400:16000,AU.ctx.currentTime,.8);},
  /* start the next thing for a page; at = when (on the beat) */
  play(page,at){const c=AU.ctx;at=at||c.currentTime+.08;this.cur=page;this.rest=0;let id=page;if(page==="home"){const L=this.night?this.NIGHT:this.DAY;id=L[this.turn++%L.length];if(id==="rec"&&!(AU.trkBuf&&AU.trkBuf.hub)){AU.trkFetch("hub");id=L[this.turn++%L.length];}}
    if(id==="rec"){this.drop(1.2,at);this.rec=1;this.recEnd=this.now()+48600+(at-c.currentTime)*1000;AU.trkStart("hub",1.2);return;}
    if(AU.trk&&AU.trkMode==="hub")AU.trkStop(1.6);this.rec=0;this.drop(.9,at);this.deck=this.mk(id,at);this.pass[id]=(this.pass[id]||0)+1;},
  quiet(ms){this.rest=this.now()+(ms||this.QUIET[0]+Math.random()*(this.QUIET[1]-this.QUIET[0])+Math.min(12000,3000*((this.pass[this.cur]||0)>2?(this.pass[this.cur]-2):0)));},
  /* four times a second: page changed? time to rest? time to start again? */
  tick(){if(!this.on||!AU.ctx||AU.ctx.state!=="running"&&!SC.film)return;const n=this.now(),w=this.wish();if(!w)return;
    if(w!==this.want){this.want=w;this.wantAt=n;}
    const nn=AU.nightNow();if(nn!==this.night&&n-this.nightAt>60000&&!UI.scene&&!UI.fight&&!UI.montage){this.night=nn;this.nightAt=n;this.turn=0;this.tone();if(this.cur==="home"&&!this.rest){this.pend="home";}}
    if(!this.cur){this.play(w);return;}
    if(w!==this.cur&&!this.pend&&n-this.wantAt>=this.STAY){if(this.rest||this.rec||!this.deck){this.play(w,AU.ctx.currentTime+(this.rec?.9:.15));}else this.pend=w;}
    if(this.pend&&!this.deck){const x=this.pend;this.pend=null;this.play(x);}
    if(this.rec&&n>=this.recEnd){this.rec=0;AU.trkStop(3);this.quiet();}
    if(this.rest&&n>=this.rest&&!this.pend)this.play(this.cur);
    this.air(n);},
  /* called with the engine's own clock, a little ahead of time */
  sched(){const d=this.deck;if(!this.on||!d)return;const c=AU.ctx,ah=(typeof document!=="undefined"&&document.hidden)?1.5:.14;let g=0;while(this.deck===d&&d.next<c.currentTime+ah&&g++<64){const t=d.next;
      if(d.T){const T=d.T,bi=Math.floor(d.i/T.bar),s=d.i%T.bar;if(s===0&&this.pend){const p=this.pend;this.pend=null;if(p!==this.cur||p==="home"){SV.ching(this.lp,t,.04);this.play(p,t);return;}}
        if(bi>=T.bars.length){this.drop(3,t);this.quiet();return;}const B=T.bars[bi],k=T.bar/T.gr,n=s%k===0?B.n[s/k]:0;this.c=B.c;const sw=T.sw&&(T.gr===8?(s%4===2?T.sw*d.q*2:0):0);
        T.play({s,t:t+sw,q:d.q,D:d.g,c:B.c,n:n||0,b:B.b,S:B.S,p:d.p,nt:d.nt});}
      else{const s=d.i%32;if(s%8===0&&this.pend){const p=this.pend;this.pend=null;this.play(p,t);return;}if(d.i>=(d.id==="oldn"?128:160)){this.drop(3,t);this.quiet();return;}this.c=null;const m=AU.music;AU.music=d.g;try{d.id==="oldn"?AU.nightStep(s,t,d.q):AU.dayStep(s,t,d.q);}finally{AU.music=m;}}
      d.next+=d.q;d.i++;}
    if(d.next<c.currentTime-.3)d.next=c.currentTime+.05;},
  /* the air of the place: a bird now and then by day, crickets by night, a bag being hit far away on the training page */
  air(n){if(!SETTINGS.sfx||n<(this.airAt||0)||UI.scene||UI.fight||UI.montage)return;const t=AU.ctx.currentTime+.05,A=this.amb,r=Math.random;
    if(this.night){for(let k=0;k<3;k++)for(let i=0;i<4;i++)SV.o(A,t+k*.42+i*.028,"sine",4300+r()*60,.012,.006,.018);this.airAt=n+2600+r()*3400;return;}
    if(this.cur==="train"&&r()<.6){const k=1+(r()*3|0);for(let i=0;i<k;i++)SV.n(A,t+i*.31,"lowpass",420,.8,.075,.11);this.airAt=n+3800+r()*5200;return;}
    const f=2500+r()*900,k=2+(r()*3|0);for(let i=0;i<k;i++){const u=t+i*(.11+r()*.05);SV.o(A,u,"sine",f*(1+r()*.16),.014,.012,.06,f*(1.25+r()*.3));}this.airAt=n+(this.rest?2600:6500)+r()*6000;},
  /* step back for something that matters */
  duck(k,s){if(!this.duckG||!AU.ctx)return;const g=this.duckG.gain,t=AU.ctx.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(k,t,.03);g.setTargetAtTime(1,t+(s||.6),.35);if(AU.trk&&AU.trkMode==="hub"&&AU.trkBase){const b=AU.trkBase.gain;b.cancelScheduledValues(t);b.setTargetAtTime(k,t,.03);b.setTargetAtTime(1,t+(s||.6),.35);}},
  /* a note a button may use right now */
  note(i){const p=this.on&&this.c?this.c.p:[72,76,79];return p[(i==null?(this.ni=(this.ni||0)+1):i)%p.length];}};

/* ---------- into the old engine: only the story camp's own music changes hands ---------- */
{const _sm=AU.startMusic;AU.startMusic=function(mode){const hub=mode==="hub"&&SC.story()&&SETTINGS.music;if(!hub)SC.stop(.7);else if(this.init()){this.resume();SC.start();}const r=_sm.apply(this,arguments);if(hub&&this.music)this.music.gain.setTargetAtTime(0,this.ctx.currentTime,.1);
  /* v1.91.57x (Man, 28 Dec: "the title song never stops"): a recorded song belongs to one place. The camp's own player took over without ever stopping the title (or victory) recording, and a song still loading left the old one running */
  if(this.trk&&this.trkMode!==this.mode)this.trkStop(.8);return r;};
 const _tp=AU.stopMusic;AU.stopMusic=function(){SC.stop(.4);return _tp.apply(this,arguments);};
 const _ts=AU.trkStart;AU.trkStart=function(mode){if(mode==="hub"&&SC.on&&!SC.rec)return;return _ts.apply(this,arguments);};
 const _ns=AU.nightSync;AU.nightSync=function(){if(SC.on)return;if(this.playing&&this.mode==="hub"&&SC.story()&&SETTINGS.music){this.startMusic("hub");return;}return _ns.apply(this,arguments);};
 const _hs=AU.hubStep;AU.hubStep=function(){if(SC.on&&this.mode==="hub")return;return _hs.apply(this,arguments);};
 const _sc=AU.sched;AU.sched=function(){const r=_sc.apply(this,arguments);if(SC.on){const n=Date.now();if(n-(SC.tk||0)>=240){SC.tk=n;try{SC.tick();}catch(e){console.warn("score",e);}}try{SC.sched();}catch(e){console.warn("score",e);SC.drop(.3);SC.quiet(4000);}}return r;};}
