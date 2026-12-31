// ================= MUAY THAI MOE v1.2 — SYNTH AUDIO (no files) =================
/* v1.91.361 (Man): recorded tracks per music mode — title is the new theme; hub/victory/date/live are the old melodies re-orchestrated
   (tools/music/arrange.py → FluidR3 GM). Each plays its intro once, then loops [loop0, loop1] seconds. Fight, wai khru and ghost stay on the step sequencer (Thai band that follows the fight). */
const TRACKS={title:{f:"title_theme.mp3",loop:[10.457,43.942],vol:.62},hub:{f:"bgm_hub.mp3",loop:[9.6,48.0],vol:.42},
  victory:{f:"bgm_victory.mp3",loop:[6.9565,34.7826],vol:.6},date:{f:"bgm_date.mp3",loop:[12.6316,63.1579],vol:.45},live:{f:"bgm_live.mp3",hot:"bgm_live_hot.mp3",loop:[7.7419,38.7097],vol:.5},
  /* v1.91.362 (Man): more places get their own music — radio quiz bed (+ answer stings), Christmas event, minigames (the energetic camp arrangement),
     big fights' pre-fight screen (theme B) and the season/game ending (theme C). Until a file loads these fall back to the camp melody, never the fight band. */
  quiz:{f:"bgm_quiz.mp3",loop:[8.988,32.988],vol:.42},xmas:{f:"bgm_xmas.mp3",loop:[8.175,37.263],vol:.5},mini:{f:"alt_hub_energetic.mp3",loop:[8.5714,42.8571],vol:.48},
  bigfight:{f:"theme_b.mp3",loop:[22.49,56.762],vol:.55},epic:{f:"theme_c_loop.mp3",loop:[12.492,108.54],vol:.55},
  /* v1.91.433 (Man): Quick Mode gets its own music — original Uma-Musume-style training tracks with a little Thai colour (made with Magnific / Lyria 3 Pro).
     camp = brass + pi + ching · minigames = synth pop + phin + khim · ending and big fights = orchestral pop + ranat + klong khaek */
  qhub:{f:"bgm_quick.mp3",loop:[3.2508,89.9601],vol:.22},qmini:{f:"bgm_quick_mini.mp3",loop:[29.3732,118.2542],vol:.28},qend:{f:"bgm_quick_end.mp3",loop:[3.1579,141.1336],vol:.5}};
const QUICK_MUSIC={hub:"qhub",mini:"qmini",epic:"qend",bigfight:"qend"};
const TRK_SEQ_OWN=["hub","title","victory","date","live","waikhru","fight"]; /* modes the step sequencer knows; any other track mode borrows the camp melody while loading */
const AU={ctx:null,master:null,music:null,sfxBus:null,crowdG:null,timer:null,step:0,next:0,tempo:132,muted:false,playing:false,
  /* v1.91.360 (Man): the title screen has a recorded theme (a/music/title_theme.mp3, "fun and heroic, like Uma Musume" — an original track).
     It plays once from the top, then loops bars TRK_LOOP[0]..[1]; the step sequencer stays silent while it plays and takes over on every other screen.
     Until the file has loaded (or if it fails) the old procedural title music plays. */
  trk:null,trkBuf:null,trkLoad:null,trkG:null,trkMode:null,trkPre:0,
  init(){if(this.ctx)return true;try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return false;this.ctx=new C();}catch(e){return false;}
    const c=this.ctx;this.master=c.createGain();this.master.gain.value=this.muted?0:.8;/* v1.91.561: a limiter at the very end — a big hit, the crowd and the band together used to go over the top and crackle */try{const L=c.createDynamicsCompressor(),P=c.createGain();L.threshold.value=-5;L.knee.value=2;L.ratio.value=20;L.attack.value=.002;L.release.value=.14;P.gain.value=.75;this.master.connect(L);L.connect(P);P.connect(c.destination);}catch(e){this.master.connect(c.destination);}
    this.music=c.createGain();this.music.gain.value=.32;this.music.connect(this.master);this.sfxBus=c.createGain();this.sfxBus.gain.value=.9;this.sfxBus.connect(this.master);
    // noise buffer
    const b=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.noise=b;
    // crowd bed
    const n=c.createBufferSource();n.buffer=b;n.loop=true;const bp=c.createBiquadFilter();bp.type="bandpass";bp.frequency.value=900;bp.Q.value=.6;
    this.crowdG=c.createGain();this.crowdG.gain.value=0;n.connect(bp);bp.connect(this.crowdG);this.crowdG.connect(this.master);n.start();
    return true;},
  setMuted(m){this.muted=m;try{localStorage.setItem("mtm-mute",m?"1":"0");}catch(e){}if(this.master)this.master.gain.setTargetAtTime(m?0:.8,this.ctx.currentTime,.05);},
  // v1.9: iOS leaves the context "interrupted" after switching apps — resume on any state but running,
  // play a 1-sample buffer to unlock, and ask Safari to ignore the silent switch for game audio
  /* v1.91.617 (Man, 31 Dec 2026, 01:44: "the music does not have to play all the time; it is enough that it is there when I come back to the screen"): leaving the game stops every sound at once, coming back picks the song up where it was */
  away(h){const c=this.ctx;if(!c)return;if(h||document.hidden){this.out=1;try{const p=c.suspend();if(p&&p.catch)p.catch(()=>{});}catch(e){}return;}
    this.out=0;this.wk=1;this.ct=null;this.resume();this.wake();},
  /* v1.91.622 (Man, 31 Dec 12:30: "I switch windows and the music does not come back"): an iPhone may say "running" while the clock of the sound stands still, or refuse to resume until the screen is touched.
     So coming back is only over when the clock really moves: ask again, then stop and start it, and if a touch still brings nothing the sound is built anew and the same song starts. */
  wake(g){const c=this.ctx;if(!c||this.out||document.hidden)return;clearTimeout(this.wT);const t=c.currentTime,live=c.state==="running"&&this.ct!=null&&t>this.ct+.004;this.ct=t;if(live){this.wk=0;if(this.playing&&this.next<t)this.next=t+.05;return;}
    const n=this.wk=(this.wk||0)+1,q=p=>{if(p&&p.catch)p.catch(()=>{});return p;};if(g&&n>6&&this.renew())return;
    try{if(c.state!=="running")q(c.resume());else if(n>3&&n%3===1){const p=q(c.suspend());if(p&&p.then)p.then(()=>{if(!this.out)q(c.resume());}).catch(()=>{});}}catch(e){}
    if(n<30)this.wT=setTimeout(()=>this.wake(),n<5?180:450);},
  renew(){const old=this.ctx,was=this.playing,mode=this.mode;if(!old||this.rnAt&&Date.now()-this.rnAt<4000)return false;this.rnAt=Date.now();try{clearInterval(this.timer);this.playing=false;this.trk=this.trkHot=this.trkBase=null;this.trkMode=null;if(typeof SC!=="undefined"){SC.deck=null;SC.on=false;SC.cur=null;}}catch(e){}
    this.ctx=null;this.unlocked=false;if(!this.init()){this.ctx=old;return false;}try{const p=old.close();if(p&&p.catch)p.catch(()=>{});}catch(e){}this.wk=1;this.ct=null;this.resume();if(was&&typeof SETTINGS!=="undefined"&&SETTINGS.music)this.startMusic(mode||"hub");try{window.MTM_STATS&&MTM_STATS.track("audio_renew",{});}catch(e){}this.wT=setTimeout(()=>this.wake(),200);return true;},
  resume(){if(!this.init())return;if(this.out&&document.hidden)return;this.out=0;const c=this.ctx;try{if(navigator.audioSession&&navigator.audioSession.type!=="playback")navigator.audioSession.type="playback";}catch(e){}
    if(c.state!=="running"){const p=c.resume();if(p&&p.catch)p.catch(()=>{});}
    if(!this.unlocked){try{const s=c.createBufferSource();s.buffer=c.createBuffer(1,1,22050);s.connect(c.destination);s.start(0);this.unlocked=true;}catch(e){}}
    if(this.playing&&this.next<c.currentTime)this.next=c.currentTime+.05;},
  env(g,t,a,d,peak){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+d);},
  noiseHit(t,{f=1200,type="lowpass",q=1,dur=.12,peak=.8,sweep=0,bus}){const c=this.ctx,s=c.createBufferSource();s.buffer=this.noise;const fl=c.createBiquadFilter();fl.type=type;fl.frequency.setValueAtTime(f,t);
    if(sweep)fl.frequency.exponentialRampToValueAtTime(Math.max(60,f*sweep),t+dur);fl.Q.value=q;const g=c.createGain();this.env(g,t,.004,dur,peak);s.connect(fl);fl.connect(g);g.connect(bus||this.sfxBus);s.start(t,Math.random());s.stop(t+dur+.05);},
  tone(t,{f=200,type="sine",dur=.15,peak=.6,to=0,bus}){const c=this.ctx,o=c.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);
    const g=c.createGain();this.env(g,t,.005,dur,peak);o.connect(g);g.connect(bus||this.sfxBus);o.start(t);o.stop(t+dur+.05);},
  /* v1.91.178 juice: one coin blip, pitch climbing with i (coins flying into the cash readout) */
  /* v1.91.180: soft typewriter tick */
  tick(){if(!this.init()||this.muted||!SETTINGS.sfx)return;const t=this.ctx.currentTime+.005;this.tone(t,{f:1700+Math.random()*300,type:"square",dur:.018,peak:.05});},
  coin(i){if(!this.init()||this.muted||!SETTINGS.sfx)return;const t=this.ctx.currentTime+.01,f=988*Math.pow(2,Math.min(i,12)/12);this.tone(t,{f,type:"square",dur:.05,peak:.18});this.tone(t+.05,{f:f*1.5,type:"square",dur:.07,peak:.14});},
  sfx(kind){if(kind!=="ui"&&kind!=="tick")this.lastFx=Date.now();if(!this.init()||this.muted||!SETTINGS.sfx)return;const t=this.ctx.currentTime+.01;
    if(kind==="punch"){this.noiseHit(t,{f:1400,dur:.09,peak:.9});this.tone(t,{f:120,to:55,dur:.12,peak:.8});}
    if(kind==="kick"){this.noiseHit(t,{f:3000,type:"bandpass",q:.8,dur:.16,peak:.5,sweep:.25});this.noiseHit(t+.08,{f:900,dur:.1,peak:.9});this.tone(t+.08,{f:95,to:45,dur:.16,peak:.9});}
    if(kind==="knee"){this.tone(t,{f:80,to:40,dur:.18,peak:1});this.noiseHit(t,{f:500,dur:.12,peak:.7});}
    if(kind==="elbow"){this.noiseHit(t,{f:4500,type:"highpass",dur:.05,peak:.9});this.tone(t,{f:160,to:70,dur:.08,peak:.6});}
    if(kind==="miss"){this.noiseHit(t,{f:2500,type:"bandpass",q:.7,dur:.2,peak:.25,sweep:.4});}
    if(kind==="kd"){this.tone(t,{f:70,to:30,dur:.4,peak:1});this.noiseHit(t,{f:300,dur:.3,peak:.8});this.cheer(1);}
    if(kind==="bell"){for(let i=0;i<3;i++){const s=t+i*.32;[1,2.76,5.4].forEach((m,k)=>this.tone(s,{f:880*m,dur:1.4/(k+1),peak:.35/(k+1)}));}}
    if(kind==="bell1"){[1,2.76,5.4].forEach((m,k)=>this.tone(t,{f:880*m,dur:1.4/(k+1),peak:.35/(k+1)}));}
    if(kind==="ui"){this.tone(t,{f:880,type:"square",dur:.035,peak:.16});this.tone(t+.035,{f:1320,type:"square",dur:.04,peak:.12});}
    if(kind==="win"){[523,659,784,1047].forEach((f,i)=>this.tone(t+i*.12,{f,type:"square",dur:i===3?.45:.12,peak:.18}));this.cheer(1);}
    if(kind==="pop"){this.tone(t,{f:1200,type:"sine",dur:.22,peak:.04});this.noiseHit(t+.25,{f:700,type:"lowpass",dur:.45,peak:.32});this.noiseHit(t+.3,{f:3000,type:"highpass",dur:.3,peak:.08});} /* v1.86: fireworks */
    if(kind==="champ"){[392,523,659,784,1047].forEach((f,i)=>this.tone(t+i*.13,{f,type:"triangle",dur:i===4?1.1:.3,peak:.22}));this.noiseHit(t+.7,{f:3300,type:"highpass",dur:.7,peak:.25});this.cheer(1);}
    if(kind==="lose"){[392,349,311,262].forEach((f,i)=>this.tone(t+i*.22,{f,type:"triangle",dur:i===3?.6:.22,peak:.2}));}
    /* v1.91.485 (Man: the Duolingo-style report needs juice) — a rising bar tick (pitch climbs a pentatonic step per bar) and the "camp levelled up" chime */
    if(kind.startsWith("whrise")){const i=+kind.slice(6)||0,P=[523,587,659,784,880,1047,1175,1319,1568];const f=P[Math.min(i,P.length-1)];this.tone(t,{f,type:"square",dur:.06,peak:.1});this.tone(t,{f:f*2,type:"triangle",dur:.09,peak:.05});}
    if(kind==="whup"){[784,988,1175,1568].forEach((f,i)=>this.tone(t+i*.07,{f,type:"triangle",dur:i===3?.55:.12,peak:.2}));this.tone(t+.21,{f:2093,type:"sine",dur:.7,peak:.06});this.noiseHit(t+.2,{f:5000,type:"highpass",dur:.35,peak:.07});}
    if(kind==="whsweep"){this.tone(t,{f:330,to:1320,type:"sawtooth",dur:.7,peak:.045});}
    if(kind==="whcharge"){this.tone(t,{f:180,to:720,type:"square",dur:.5,peak:.07});this.noiseHit(t,{f:800,type:"bandpass",q:1,dur:.5,peak:.08,sweep:3});}
    if(kind==="whlaunch"){this.noiseHit(t,{f:2500,type:"bandpass",q:.7,dur:.45,peak:.35,sweep:.15});this.tone(t,{f:220,to:1760,type:"triangle",dur:.35,peak:.12});}
    if(kind==="whstamp"){this.tone(t,{f:110,to:55,type:"square",dur:.18,peak:.3});this.noiseHit(t,{f:900,dur:.12,peak:.5});}
    if(kind==="whthud"){this.tone(t,{f:90,to:45,type:"triangle",dur:.2,peak:.35});this.noiseHit(t,{f:600,dur:.1,peak:.35});}
    if(kind==="whms"){[659,880,1319].forEach((f,i)=>this.tone(t+i*.06,{f,type:"square",dur:i===2?.3:.07,peak:.1}));this.tone(t+.12,{f:2637,type:"sine",dur:.4,peak:.04});}
    if(kind==="whsoft"){this.tone(t,{f:523,type:"triangle",dur:.25,peak:.12});this.tone(t+.18,{f:659,type:"triangle",dur:.35,peak:.1});this.tone(t+.36,{f:784,type:"sine",dur:.6,peak:.08});}
    if(kind==="whflame"){this.noiseHit(t,{f:1800,type:"bandpass",q:.6,dur:.28,peak:.18,sweep:.5});this.tone(t+.05,{f:660,to:1320,type:"triangle",dur:.18,peak:.1});}
    if(kind==="tick"){this.tone(t,{f:1500,type:"triangle",dur:.03,peak:.14});}
    if(kind==="choose"){this.tone(t,{f:660,type:"square",dur:.05,peak:.14});this.tone(t+.05,{f:990,type:"square",dur:.06,peak:.12});}
    /* v1.91.531 (Man): "level" was the sound of everything. It now means a level or a win; each of these has its own short one */
    if(kind==="skillup"){this.tone(t,{f:330,to:990,type:"triangle",dur:.16,peak:.16});[988,1319].forEach((f,i)=>this.tone(t+.13+i*.07,{f,type:"square",dur:i?.22:.06,peak:.1}));this.noiseHit(t+.12,{f:5200,type:"highpass",dur:.2,peak:.07});}
    if(kind==="hire"){[659,523].forEach((f,i)=>{this.tone(t+i*.16,{f,type:"sine",dur:.38,peak:.22});this.tone(t+i*.16,{f:f*2,type:"triangle",dur:.2,peak:.05});});this.tone(t+.36,{f:784,type:"triangle",dur:.3,peak:.13});}
    if(kind==="build"){[0,.13].forEach(o=>{this.noiseHit(t+o,{f:1900,type:"bandpass",q:2,dur:.06,peak:.55});this.tone(t+o,{f:190,to:110,type:"square",dur:.07,peak:.18});});this.tone(t+.28,{f:1175,type:"triangle",dur:.35,peak:.14});this.tone(t+.28,{f:2350,type:"sine",dur:.25,peak:.04});}
    if(kind==="paid"){this.tone(t,{f:1319,type:"square",dur:.045,peak:.1});this.tone(t+.06,{f:988,type:"square",dur:.045,peak:.1});this.tone(t+.12,{f:740,type:"square",dur:.09,peak:.09});}
    if(kind==="plan"){this.noiseHit(t,{f:2600,type:"bandpass",q:1.5,dur:.05,peak:.3});this.tone(t+.05,{f:587,type:"triangle",dur:.09,peak:.15});this.tone(t+.14,{f:880,type:"triangle",dur:.2,peak:.14});}
    if(kind==="gift"){[1047,1319,1568,2093].forEach((f,i)=>this.tone(t+i*.05,{f,type:"triangle",dur:i===3?.35:.08,peak:.12}));}
    if(kind==="wear"){this.noiseHit(t,{f:3400,type:"bandpass",q:.8,dur:.14,peak:.22,sweep:.5});this.tone(t+.1,{f:880,type:"triangle",dur:.12,peak:.13});this.tone(t+.17,{f:1175,type:"triangle",dur:.18,peak:.11});}
    if(kind==="sign"){this.noiseHit(t,{f:4200,type:"bandpass",q:.7,dur:.13,peak:.12,sweep:.6});this.tone(t+.24,{f:120,to:55,type:"square",dur:.16,peak:.32});this.noiseHit(t+.24,{f:900,dur:.12,peak:.55});}
    if(kind==="nomoney"){this.tone(t,{f:196,type:"square",dur:.08,peak:.13});this.tone(t+.1,{f:165,type:"square",dur:.13,peak:.13});}
    if(kind==="level"){[523,659,784,1046].forEach((f,i)=>this.tone(t+i*.09,{f,type:"square",dur:.12,peak:.15}));}
  },
  cheer(level){if(!this.init())return;const g=this.crowdG.gain,t=this.ctx.currentTime;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);
    g.linearRampToValueAtTime(this.muted?0:.12+level*.25,t+.15);g.linearRampToValueAtTime(this.muted||!(UI&&UI.fight)?0:.06,t+1.6);}, /* v1.80: the roar always settles back, and to silence once the fight is over */
  // --- Sarama-style loop: pi java + klong khaek + ching ---
  MEL:[69,0,71,69,67,0,64,67,69,0,0,67,64,62,64,0,67,69,71,74,71,69,67,0,64,67,69,67,64,62,0,0],
  mode:"fight",
  trkFetch(mode){const T=TRACKS[mode];if(!T||!this.ctx)return null;const L=this.trkLoad||(this.trkLoad={}),B=this.trkBuf||(this.trkBuf={});if(L[mode])return L[mode];const c=this.ctx;
    const get=f=>fetch(ASSET+"music/"+f).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer();}).then(b=>new Promise((ok,no)=>c.decodeAudioData(b,ok,no)));
    L[mode]=Promise.all([get(T.f),T.hot?get(T.hot).catch(()=>null):null]).then(([buf,hot])=>{if(hot)B[mode+"_hot"]=hot;B[mode]=buf;if(this.mode===mode&&this.playing)this.trkStart(mode);return buf;}).catch(()=>{delete L[mode];});
    return L[mode];},
  trkStart(mode,fade){const T=TRACKS[mode],buf=this.trkBuf&&this.trkBuf[mode];if(!T||!buf)return;if(mode==="hub"&&this.hubNight)return;if(this.trk&&this.trkMode===mode)return;this.trkStop();const c=this.ctx;
    const g=c.createGain();g.connect(this.master);const t=c.currentTime;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(T.vol,t+(fade||.35));
    const src=c.createBufferSource();src.buffer=buf;src.loop=true;src.loopStart=T.loop[0];src.loopEnd=Math.min(T.loop[1],buf.duration);const bg=c.createGain();bg.connect(g);this.trkBase=bg;src.connect(bg);src.start(t);this.trk=src;this.trkG=g;this.trkMode=mode;
    /* v1.91.363: live selling keeps its "hot stream" lift — a second, sample-aligned layer (lead an octave up, busier hats) crossfades in at heat 2+ */
    const hb=T.hot&&this.trkBuf[mode+"_hot"];if(hb){const hs=c.createBufferSource(),hg=c.createGain();hs.buffer=hb;hs.loop=true;hs.loopStart=src.loopStart;hs.loopEnd=src.loopEnd;hg.gain.value=0;hs.connect(hg);hg.connect(g);hs.start(t);this.trkHot={s:hs,g:hg};this.trkHeat();}},
  trkHeat(){const H=this.trkHot;if(!H||!this.trk)return;const hot=(this.heat||0)>=2,t=this.ctx.currentTime;H.g.gain.setTargetAtTime(hot?1:0,t,.25);if(this.trkBase)this.trkBase.gain.setTargetAtTime(hot?0:1,t,.25);},
  /* v1.91.362 (Man): the fight band (pi java · klong khaek · ching) and the wai khru now play recorded instrument samples (a/music/fband.mp3 sprite, FluidR3 GM)
     through the same step sequencer — tempo and heat still follow the fight. Synth voices stay as the fallback until the sprite loads. */
  FB_MAP:{"p62":0.0,"p64":1.5,"p67":3.0,"p69":4.5,"p71":6.0,"p72":7.5,"p74":9.0,"p76":10.5,"p79":12.0,"p81":13.5,"p83":15.0,"p84":16.5,"p86":18.0,"tum":19.5,"ting":21.0,"ting2":22.5,"ching":24.0,"chap":25.5,"tum2":27.0},
  fbLoad(){if(this.fbBuf||this.fbL||!this.ctx)return;const c=this.ctx;this.fbL=fetch(ASSET+"music/fband.mp3").then(r=>{if(!r.ok)throw 0;return r.arrayBuffer();}).then(b=>new Promise((ok,no)=>c.decodeAudioData(b,ok,no))).then(b=>{this.fbBuf=b;}).catch(()=>{this.fbL=null;});},
  samp(k,t,o={}){const off=this.FB_MAP[k];if(off==null||!this.fbBuf)return false;const c=this.ctx,src=c.createBufferSource(),g=c.createGain();src.buffer=this.fbBuf;
    const pk=(o.peak==null?.6:o.peak)*.45,dur=o.dur||.9; /* .45 ≈ the synth band's level */g.gain.setValueAtTime(pk,t);if(o.dur){g.gain.setValueAtTime(pk,t+Math.max(.02,dur-.08));g.gain.linearRampToValueAtTime(.0001,t+dur);}
    src.connect(g);g.connect(o.bus||this.music);src.start(t,off+.045,Math.min(1.4,dur+.05));return true;},
  fbStep(s,t,spb){const st=s%16,H=this.heat||0,S=(k,o)=>this.samp(k,t,o);
    if(st===0||(H>=2&&st===8))S("ching",{peak:.42});
    if(st===8&&H<2)S("chap",{peak:.4});
    if((H>=1&&(st===4||st===12))||(H>=3&&st%2===0&&st%4!==0))S("chap",{peak:H>=3?.34:.3});
    if([0,3,6,10,12].includes(st)||(H>=2&&(st===9||st===14))){S("tum",{peak:.75});if(H>=2&&(st===0||st===10))S("tum2",{peak:.35});}
    if([2,5,8,11,14,15].includes(st)||(H>=1&&(st===1||st===7||st===13)))S(st%3?"ting":"ting2",{peak:st===1||st===7||st===13?.38:.55});
    if(H>=3&&st>=12)this.samp("ting",t+spb/2,{peak:.3});
    const n=this.MEL[s];if(n){const dur=spb*1.9;S("p"+n,{peak:H>=3?.62:.55,dur});if(H>=3&&this.FB_MAP["p"+(n+12)]!=null)S("p"+(n+12),{peak:.16,dur});}
  },
  waiFbStep(s,t,spb){const st=s%16,S=(k,o)=>this.samp(k,t,o);
    if(st%8===0)S("ching",{peak:.45});if(st%8===4)S("chap",{peak:.36});
    if(st===0||st===10){S("tum",{peak:.8});S("tum2",{peak:.3});}
    if(st===6||st===14)S("ting",{peak:.4});
    const n=this.WAI[s];if(n)S("p"+n,{peak:.5,dur:spb*3.6});
  },
  trkRate(r){if(this.trk)try{this.trk.playbackRate.setTargetAtTime(r,this.ctx.currentTime,.25);}catch(e){}},
  /* one-shot stings (a/music/sting_*.mp3) on the sfx bus */
  sting(k){if(!this.init()||this.muted||!SETTINGS.sfx)return;const S=this.stBuf||(this.stBuf={}),c=this.ctx;const go=b=>{const s=c.createBufferSource();s.buffer=b;const g=c.createGain();g.gain.value=.8;s.connect(g);g.connect(this.sfxBus);s.start();};
    if(S[k]){go(S[k]);return;}fetch(ASSET+"music/sting_"+k+".mp3").then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>c.decodeAudioData(b,ok,no))).then(b=>{S[k]=b;go(b);}).catch(()=>{});},
  stPre(){if(!this.ctx)return;["ok","ng"].forEach(k=>{const S=this.stBuf||(this.stBuf={});if(S[k])return;fetch(ASSET+"music/sting_"+k+".mp3").then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>this.ctx.decodeAudioData(b,ok,no))).then(b=>{S[k]=b;}).catch(()=>{});});},
  trkStop(fade){if(!this.trk)return;fade=fade||.4;if(this.trkHot){try{this.trkHot.s.stop(this.ctx.currentTime+.45);}catch(e){}this.trkHot=null;}this.trkBase=null;const c=this.ctx,src=this.trk,g=this.trkG.gain,t=c.currentTime;this.trk=null;this.trkMode=null;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(0,t+fade);try{src.stop(t+fade+.05);}catch(e){}},
  /* v1.91.527 (Man, 24 Dec: "at night let the camp go back to the coded music, taking turns, not too fast"): by day the recorded camp theme plays, at night the camp's old
     coded tune comes back in a slow chiptune arrangement. It changes over with the sky, fades across, holds each side for at least a minute, and never changes inside a scene or a bout. Story camps only (Quick Mode has its own music). */
  hubNight:false,hubAt:0,
  nightNow(){try{return typeof G!=="undefined"&&!!G&&!(typeof casualOn==="function"&&casualOn(G))&&typeof campMood==="function"&&campMood(G)==="night";}catch(e){return false;}},
  nightSync(){if(!this.ctx||!this.playing||this.mode!=="hub")return;const n=this.nightNow(),now=Date.now();if(n===this.hubNight||now-this.hubAt<60000)return;
    if(typeof UI!=="undefined"&&UI&&(UI.scene||UI.fight||UI.montage||(n&&UI.tab!=="home")))return;
    this.hubNight=n;this.hubAt=now;if(n){this.trkStop(2.5);this.tempo=74;this.music.gain.setTargetAtTime(.62,this.ctx.currentTime,.3);this.step=0;this.nSec=-1;this.next=this.ctx.currentTime+1.4;}else{this.tempo=84;this.music.gain.setTargetAtTime(.2,this.ctx.currentTime,1);this.trkStart("hub",2.5);}},
  startMusic(mode="fight"){if(!this.init())return;if(QUICK_MUSIC[mode]&&typeof casualOn==="function"&&typeof G!=="undefined"&&casualOn(G))mode=QUICK_MUSIC[mode];this.resume();{const g=this.crowdG.gain,t=this.ctx.currentTime;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.setTargetAtTime(this.muted||mode!=="fight"?0:.03,t,.3);}if(!SETTINGS.music)return;
    const prev=this.mode;this.mode=mode;if(mode==="hub"&&(prev!=="hub"||!this.playing)){const n=this.nightNow();if(n!==this.hubNight||!this.hubAt)this.hubAt=Date.now();this.hubNight=n;this.nSec=-1;if(n)this.trkStop();}this.fbLoad&&(TRACKS[mode]?0:this.fbLoad());if(TRACKS[mode]){this.trkFetch(mode);this.trkStart(mode);if(!this.trkPre){this.trkPre=1;setTimeout(()=>{["hub","date","victory","live"].forEach(k=>this.trkFetch(k));this.fbLoad();},15000);}}else this.trkStop();this.tempo=mode==="live"?124:mode==="hub"?84:mode==="title"?148:mode==="victory"?144:mode==="parade"?132:mode==="contest"?126:mode==="date"?70:mode==="waikhru"?62:Math.max(this.tempo,120);if(mode==="hub"&&this.hubNight)this.tempo=74;
    if(this.music)this.music.gain.setTargetAtTime(mode==="live"?.22:mode==="hub"?(this.hubNight?.62:.2):mode==="title"?.3:mode==="victory"?.36:mode==="parade"?.34:mode==="date"?.22:.32,this.ctx.currentTime,.4);
    this.crowdG.gain.setTargetAtTime(this.muted||mode!=="fight"?0:.03,this.ctx.currentTime,.5);
    if(this.playing)return;this.playing=true;this.step=0;this.next=this.ctx.currentTime+.1;
    this.timer=setInterval(()=>this.sched(),25);},
  watch(){if(!this.ctx||!this.playing)return;if(this.ctx.state!=="running")this.resume();if(!this.wk||this.wk>=30){this.wk=this.wk>=30?20:0;this.wake();}if(this.next<this.ctx.currentTime-.2)this.next=this.ctx.currentTime+.05;},
  stopMusic(){this.playing=false;clearInterval(this.timer);this.trkStop();if(this.crowdG){const g=this.crowdG.gain,t=this.ctx.currentTime;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.setTargetAtTime(0,t,.3);}},
  setTempo(b){this.tempo=b;},
  setHeat(h){this.heat=Math.max(0,Math.min(3,h|0));if(this.trkHot)this.trkHeat();},
  sched(){const c=this.ctx;const spb=60/this.tempo/2;while(this.next<c.currentTime+.12){if(!this.trk||(this.hubNight&&this.mode==="hub"))this.playStep(this.step,this.next,spb);this.next+=spb;this.step=(this.step+1)%32;}},
  HUB:[76,0,79,0,81,79,76,0,74,0,76,0,0,0,72,74,76,0,79,81,84,0,81,79,76,0,74,72,74,0,0,0],
  /* v1.91.517 (Man: "the pretty-camp contest needs a cheeky tune"): a sneaky tiptoe — tuba oom-pah, plucked lead that trips over itself, woodblock, a slide whistle at the end of every phrase. 4 bars A, 4 bars B */
  CTB:[[36,43],[36,43],[41,48],[43,38],[36,43],[33,40],[38,45],[43,47]],
  CTM:[[72,0,75,76,0,79,0,76],[72,0,75,76,0,72,0,0],[77,0,80,81,0,84,0,81],[79,78,77,74,0,71,0,0],[84,0,83,84,0,79,0,76],[81,0,80,81,0,76,0,72],[74,0,77,0,81,0,80,81],[79,0,71,0,72,0,0,0]],
  contestStep(s,t,spb){const m=this.music,st=s%8;if(st===0)this.ctBar=((this.ctBar==null||s===0&&this.ctBar>=7?-1:this.ctBar)+1)%8;const b=this.ctBar||0,hz=n=>440*Math.pow(2,(n-69)/12),B=this.CTB[b],n=this.CTM[b][st];
    if(st===0||st===4)this.tone(t,{f:hz(B[st?1:0]),to:hz(B[st?1:0])*.97,type:"triangle",dur:spb*1.1,peak:.42,bus:m});
    if(st===2||st===6)[B[0]+24,B[0]+28,B[0]+31].forEach(x=>this.tone(t,{f:hz(x),type:"square",dur:.05,peak:.045,bus:m}));
    if(n){this.tone(t,{f:hz(n),type:"square",dur:.09,peak:.12,bus:m});this.tone(t,{f:hz(n+12),type:"triangle",dur:.06,peak:.07,bus:m});}
    if(st%2===1)this.tone(t,{f:st===7?1250:920,type:"sine",dur:.035,peak:.16,bus:m});
    if(b===3&&st===6)this.tone(t,{f:520,to:1500,type:"sine",dur:spb*1.9,peak:.12,bus:m});if(b===7&&st===5)this.tone(t,{f:1500,to:380,type:"sine",dur:spb*2.4,peak:.12,bus:m});
    if(b===7&&st===4)this.noiseHit(t,{f:5200,type:"highpass",dur:.12,peak:.16,bus:m});},
  playStep(s,t,spb){const m=this.music,st=s%16;if(this.mode==="hub"||(TRACKS[this.mode]&&!TRK_SEQ_OWN.includes(this.mode))){this.hubStep(s,t,spb);return;}if(this.mode==="title"){this.titleStep(s,t,spb);return;}if(this.mode==="victory"){this.victoryStep(s,t,spb);return;}if(this.mode==="parade"){this.paradeStep(s,t,spb);return;}if(this.mode==="contest"){this.contestStep(s,t,spb);return;}if(this.mode==="date"){this.dateStep(s,t,spb);return;}if(this.mode==="waikhru"){if(this.fbBuf)this.waiFbStep(s,t,spb);else this.waiStep(s,t,spb);return;}if(this.mode==="live"){this.liveStep(s,t,spb);return;}
    if(this.fbBuf){this.fbStep(s,t,spb);return;}
    // v1.89.8: the band follows the fight — heat 0 (feeling-out) to 3 (last round, someone hurt)
    const H=this.heat||0;
    // ching (open on 0, closed "chap" on 8); hotter rounds play it twice, then on every beat
    if(st===0||(H>=2&&st===8))[2600,3900,5200].forEach((f,k)=>this.tone(t,{f,dur:.5/(k+1),peak:.08/(k+1),bus:m}));
    if(st===8&&H<2)this.tone(t,{f:3100,dur:.06,peak:.08,bus:m});
    if((H>=1&&(st===4||st===12))||(H>=3&&st%2===0&&st%4!==0))this.tone(t,{f:3100,dur:.05,peak:H>=3?.07:.06,bus:m});
    // klong khaek: tum (low) & ting (high slap); fills and a roll into the bar when it heats up
    if([0,3,6,10,12].includes(st)||(H>=2&&(st===9||st===14)))this.tone(t,{f:150,to:95,dur:.16,peak:.5,bus:m});
    if([2,5,8,11,14,15].includes(st)||(H>=1&&(st===1||st===7||st===13))){this.tone(t,{f:420,to:300,dur:.06,peak:st===1||st===7||st===13?.18:.25,bus:m});}
    if(H>=3&&st>=12)this.tone(t+spb/2,{f:470,to:330,dur:.04,peak:.14,bus:m});
    // pi java
    const n=this.MEL[s];if(n){const f=440*Math.pow(2,(n-69)/12),c=this.ctx,o=c.createOscillator(),o2=c.createOscillator(),lfo=c.createOscillator(),lg=c.createGain(),bp=c.createBiquadFilter(),g=c.createGain();
      o.type="sawtooth";o2.type="square";o.frequency.value=f;o2.frequency.value=f*1.003;lfo.frequency.value=6;lg.gain.value=f*.012;lfo.connect(lg);lg.connect(o.frequency);lg.connect(o2.frequency);
      bp.type="bandpass";bp.frequency.value=H>=3?1900:H>=2?1700:1500;bp.Q.value=1.6;const dur=spb*1.9;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.16,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
      o.connect(bp);o2.connect(bp);bp.connect(g);g.connect(m);[o,o2,lfo].forEach(x=>{x.start(t);x.stop(t+dur+.05);});}
  },
  // Championship fanfare: brass-like lead over a rising bass, ching and arena drums.
  VICTORY:[72,0,76,79,84,0,79,76,77,0,81,84,89,0,84,81,79,0,83,86,91,0,86,83,84,0,79,76,72,0,72,84],
  /* v1.91.362 (Man): the champion's homecoming parade — klong yao drums (tum/ting), ching cymbal, a bright pentatonic tune */
  PARADE:[72,0,74,76,79,0,76,74,72,74,76,0,74,72,69,0,67,0,69,72,74,0,76,79,81,79,76,74,76,0,0,0],
  paradeStep(s,t,spb){const m=this.music,st=s%8,n=this.PARADE[s],root=[48,48,43,48][Math.floor(s/8)];
    if(st===0||st===5)this.tone(t,{f:110,to:62,dur:.2,peak:.34,bus:m}); /* klong yao "tum" */
    if(st===2||st===3||st===6)this.tone(t,{f:330,to:240,dur:.07,peak:.15,bus:m}); /* "ting" */
    if(st===2||st===6)this.tone(t,{f:3200,dur:.06,peak:.04,bus:m}); /* ching (closed) */
    if(st===4)this.tone(t,{f:2900,dur:.32,peak:.035,bus:m}); /* chap (open) */
    if(st===0)this.tone(t,{f:440*Math.pow(2,(root-69)/12),type:"triangle",dur:spb*7,peak:.07,bus:m});
    if(n){const f=440*Math.pow(2,(n-69)/12);this.tone(t,{f,type:"square",dur:spb*1.1,peak:.06,bus:m});this.tone(t,{f:f/2,type:"triangle",dur:spb*.9,peak:.05,bus:m});}},
  victoryStep(s,t,spb){const m=this.music,st=s%8,n=this.VICTORY[s],ch=[[48,52,55],[53,57,60],[55,59,62],[48,52,55]][Math.floor(s/8)];
    if(st===0){ch.forEach((v,i)=>this.tone(t,{f:440*Math.pow(2,(v-69)/12),type:"sawtooth",dur:spb*7,peak:i===0?.09:.045,bus:m}));this.tone(t,{f:130,to:65,dur:.22,peak:.3,bus:m});}
    if(st===4)this.tone(t,{f:420,to:250,dur:.08,peak:.17,bus:m});
    if(st%2===0)this.tone(t,{f:2700,dur:.15,peak:.035,bus:m});
    if(n){const f=440*Math.pow(2,(n-69)/12);this.tone(t,{f,type:"sawtooth",dur:spb*1.35,peak:.09,bus:m});this.tone(t,{f:f*2,type:"sine",dur:spb*.9,peak:.035,bus:m});}
  },
  // v1.12 wai khru: slow pi java over sparse klong khaek and ringing ching
  WAI:[64,0,0,0,67,0,69,0,67,0,64,0,62,0,0,0,64,0,67,0,69,0,72,0,69,0,67,0,64,0,0,0],
  waiStep(s,t,spb){const m=this.music,st=s%16;
    if(st%8===0)[2600,3900,5200].forEach((f,k)=>this.tone(t,{f,dur:1.2/(k+1),peak:.07/(k+1),bus:m}));
    if(st%8===4)this.tone(t,{f:3100,dur:.07,peak:.06,bus:m});
    if(st===0||st===10)this.tone(t,{f:140,to:90,dur:.3,peak:.45,bus:m});
    if(st===6||st===14)this.tone(t,{f:400,to:290,dur:.08,peak:.2,bus:m});
    const n=this.WAI[s];if(n){const f=440*Math.pow(2,(n-69)/12),c=this.ctx,o=c.createOscillator(),lfo=c.createOscillator(),lg=c.createGain(),bp=c.createBiquadFilter(),g=c.createGain();
      o.type="sawtooth";o.frequency.value=f;lfo.frequency.value=5;lg.gain.value=f*.015;lfo.connect(lg);lg.connect(o.frequency);bp.type="bandpass";bp.frequency.value=1400;bp.Q.value=1.8;
      const dur=spb*3.6;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.14,t+.08);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
      o.connect(bp);bp.connect(g);g.connect(m);[o,lfo].forEach(x=>{x.start(t);x.stop(t+dur+.05);});}
  },
  // upbeat festival loop for the title screen: ranat-style lead, bass, klong, ching
  TTL:[81,84,86,84,81,0,79,81,84,0,86,88,86,84,81,79,81,84,86,88,91,88,86,84,86,0,84,81,79,81,84,0],
  TBASS:[45,45,52,45,43,43,50,43,45,45,52,45,48,48,52,50],
  titleStep(s,t,spb){const m=this.music,st=s%16;
    if(st%4===0)[2600,3900,5200].forEach((f,k)=>this.tone(t,{f,dur:.3/(k+1),peak:.06/(k+1),bus:m}));
    if(st%4===2)this.tone(t,{f:3100,dur:.04,peak:.06,bus:m});
    if([0,4,8,11,12].includes(st))this.tone(t,{f:140,to:70,dur:.16,peak:.55,bus:m});
    if([2,6,10,14,15].includes(st))this.tone(t,{f:430,to:320,dur:.05,peak:.22,bus:m});
    if(st%2===0){const b=this.TBASS[(s>>1)%16];this.tone(t,{f:440*Math.pow(2,(b-69)/12),type:"triangle",dur:spb*1.6,peak:.28,bus:m});}
    const n=this.TTL[s];if(n){const f=440*Math.pow(2,(n-69)/12);this.tone(t,{f,type:"square",dur:spb*.9,peak:.07,bus:m});this.tone(t,{f:f*2,type:"sine",dur:spb*.5,peak:.05,bus:m});}
  },
  // soft, warm loop for private time: khim-like plucks over a slow pad
  DATE:[72,0,76,0,79,0,76,0,74,0,77,0,81,0,79,77,76,0,79,0,84,0,83,0,81,0,79,0,76,0,0,0],
  DCH:[[48,55,64],[50,57,65],[53,60,69],[55,62,71]],
  dateStep(s,t,spb){const m=this.music,st=s%16;
    if(st===0){const ch=this.DCH[(s>>3)%4];ch.forEach(n=>this.tone(t,{f:440*Math.pow(2,(n-69)/12),type:"sine",dur:spb*15,peak:.07,bus:m}));}
    if(st===0||st===8)this.tone(t,{f:2900,dur:.9,peak:.025,bus:m});
    const n=this.DATE[s];if(n){const f=440*Math.pow(2,(n-69)/12);this.tone(t,{f,type:"triangle",dur:spb*2.4,peak:.13,bus:m});this.tone(t+.01,{f:f*2,type:"sine",dur:spb*1.2,peak:.035,bus:m});}
  },
  /* v1.91.220 (Man): live-selling loop — bright shop-pop: four-on-the-floor kick, claps, offbeat hats, bouncy bass and a pluck lead; heat 1–2 adds hats and a higher lead when the stream is hot or time is short */
  LVM:[79,0,76,79,0,81,79,0,76,0,74,76,0,72,74,0,79,0,76,79,0,84,83,81,79,0,76,0,74,0,72,0],
  LVB:[48,48,55,48,53,53,57,53,55,55,59,55,53,53,57,55],
  liveStep(s,t,spb){const m=this.music,st=s%16,H=this.heat||0;
    if(st%4===0){this.tone(t,{f:110,to:48,dur:.14,peak:.5,bus:m});}
    if(st===4||st===12){this.noiseHit(t,{f:1800,type:"bandpass",q:.9,dur:.09,peak:.32,bus:m});this.noiseHit(t+.012,{f:2400,type:"bandpass",q:1.2,dur:.06,peak:.2,bus:m});}
    if(st%4===2||(H>=1&&st%2===1))this.noiseHit(t,{f:8000,type:"highpass",dur:.03,peak:H>=1&&st%2===1?.05:.08,bus:m});
    if(st%2===0){const b=this.LVB[(s>>1)%16];this.tone(t,{f:440*Math.pow(2,(b-69)/12),type:"square",dur:spb*.8,peak:.08,bus:m});this.tone(t,{f:440*Math.pow(2,(b-81)/12),type:"sine",dur:spb*.9,peak:.22,bus:m});}
    const n=this.LVM[s];if(n){const f=440*Math.pow(2,(n-69+(H>=2?12:0))/12);this.tone(t,{f,type:"triangle",dur:spb*.7,peak:.12,bus:m});this.tone(t,{f:f*2,type:"square",dur:spb*.25,peak:.025,bus:m});}
    if(st===0&&s===0)[2600,3900].forEach((f,k)=>this.tone(t,{f,dur:.5/(k+1),peak:.05/(k+1),bus:m}));
  },
  /* the night camp: the old tune (A) with a slow bass, soft square arpeggio and an answering phrase (B) — A A B A, about 52 s before it comes round */
  NB:[72,0,69,0,67,69,72,0,74,0,72,0,69,0,0,0,67,0,69,72,74,0,76,0,74,72,69,0,67,0,0,0],
  NCH:[[48,64,67,72],[45,60,64,69],[41,60,65,69],[43,59,62,67]],
  nightStep(s,t,spb){const m=this.music,st=s%8,hz=n=>440*Math.pow(2,(n-69)/12);if(s===0)this.nSec=((this.nSec==null?-1:this.nSec)+1)%4;const q=this.nSec||0,C=this.NCH[(s>>3)%4],n=(q===2?this.NB:this.HUB)[s];
    if(st===0)this.tone(t,{f:hz(C[0]),type:"triangle",dur:spb*5.5,peak:.2,bus:m});if(st===5)this.tone(t,{f:hz(C[0]+7),type:"triangle",dur:spb*2,peak:.1,bus:m});
    if(q>0)this.tone(t,{f:hz(C[1+[0,1,2,1][st%4]]),type:"square",dur:spb*.55,peak:st%4?.018:.026,bus:m});
    if(s%16===0)[2600,3900].forEach((f,k)=>this.tone(t,{f,dur:.7/(k+1),peak:.03/(k+1),bus:m}));if(s%16===8)this.tone(t,{f:3100,dur:.05,peak:.028,bus:m});
    if(s%16===0||s%16===10)this.tone(t,{f:120,to:82,dur:.22,peak:.2,bus:m});
    if(n){this.tone(t,{f:hz(n),type:"triangle",dur:spb*1.9,peak:.15,bus:m});this.tone(t,{f:hz(n),type:"square",dur:spb*.9,peak:.022,bus:m});if(q===3)this.tone(t+spb*.5,{f:hz(n+12),type:"sine",dur:spb*.9,peak:.03,bus:m});}},
  hubStep(s,t,spb){if(this.hubNight&&this.mode==="hub"){this.nightStep(s,t,spb);return;}const m=this.music,st=s%16;
    if(st===0)[2600,3900].forEach((f,k)=>this.tone(t,{f,dur:.6/(k+1),peak:.05/(k+1),bus:m}));
    if(st===8)this.tone(t,{f:3100,dur:.05,peak:.05,bus:m});
    if(st===0||st===10)this.tone(t,{f:120,to:85,dur:.22,peak:.35,bus:m});
    const n=this.HUB[s];if(n){const f=440*Math.pow(2,(n-69)/12);this.tone(t,{f,type:"triangle",dur:spb*1.6,peak:.14,bus:m});this.tone(t,{f:f*2,type:"sine",dur:spb*.8,peak:.04,bus:m});}
  },
};
const SETTINGS={music:true,sfx:true,coach:true,quick:false,askEnd:true,mgrShow:true,analytics:true,classicCamp:false,snow:true,xcamp:true,autoFight:false}; /* mgrShow v1.91.68 (Man): the manager on stage in scenes */
try{Object.assign(SETTINGS,JSON.parse(localStorage.getItem("mtm-settings")||"{}"));}catch(e){}
function saveSettings(){try{localStorage.setItem("mtm-settings",JSON.stringify(SETTINGS));}catch(e){}}

/* v1.87: gacha machine sounds */
AU.gsfx=function(kind,a){if(!this.init()||this.muted||!SETTINGS.sfx)return;const t=this.ctx.currentTime+.01,T=(d,o)=>this.tone(t+d,o),N=(d,o)=>this.noiseHit(t+d,o);
  if(kind==="click"){N(0,{f:3500,type:"bandpass",q:4,dur:.03,peak:.35});T(0,{f:900,type:"square",dur:.03,peak:.08});}
  if(kind==="drop"){T(0,{f:180,to:70,dur:.12,peak:.5});N(0,{f:600,dur:.06,peak:.25});}
  if(kind==="bounce")T(0,{f:240,to:120,dur:.07,peak:.25});
  if(kind==="rattle")N(0,{f:2500+(a||0)*400,type:"bandpass",q:3,dur:.05,peak:.18+(a||0)*.04});
  if(kind==="upg")[988,1319,1760].forEach((f,i)=>T(i*.06,{f,type:"triangle",dur:.18,peak:.22}));
  if(kind==="pop"){N(0,{f:5000,type:"highpass",dur:.18,peak:.5});T(0,{f:a==="SSR"?523:a==="SR"?440:392,type:"triangle",dur:.35,peak:.3});T(.04,{f:a==="SSR"?784:a==="SR"?659:587,type:"triangle",dur:.35,peak:.22});}
  if(kind==="star")T(0,{f:[784,988,1175,1568][a]||1568,type:"square",dur:.09,peak:.12});
  if(kind==="fanfare"){const n=[523,659,784,1047,784,1047,1319];n.forEach((f,i)=>T(i*.09,{f,type:"square",dur:i===n.length-1?.6:.12,peak:.16}));[262,392].forEach(f=>T(.54,{f,type:"triangle",dur:.7,peak:.2}));}
  if(kind==="shimmer")for(let i=0;i<6;i++)T(i*.05,{f:1400+Math.random()*1400,type:"sine",dur:.12,peak:.06});};

/* v1.91.219 (Man): live-selling sounds — comments, answers, sales and every mid-stream incident */
AU.lsfx=function(kind){if(!this.init()||this.muted||!SETTINGS.sfx)return;const t=this.ctx.currentTime+.01,T=(d,o)=>this.tone(t+d,o),N=(d,o)=>this.noiseHit(t+d,o);
  if(kind==="live"){[659,880,1175].forEach((f,i)=>T(i*.08,{f,type:"square",dur:.1,peak:.13}));N(.24,{f:4000,type:"highpass",dur:.25,peak:.12});}
  if(kind==="cmt"){T(0,{f:1320,type:"sine",dur:.06,peak:.09});T(.05,{f:1760,type:"sine",dur:.07,peak:.07});}
  if(kind==="good"){[784,988,1319].forEach((f,i)=>T(i*.06,{f,type:"triangle",dur:.16,peak:.18}));for(let i=0;i<3;i++)T(.18+i*.07,{f:1600+i*300,type:"sine",dur:.08,peak:.06});}
  if(kind==="meh"){T(0,{f:440,type:"triangle",dur:.12,peak:.12});T(.1,{f:415,type:"triangle",dur:.16,peak:.1});}
  if(kind==="bad"){[392,370,349,294].forEach((f,i)=>T(i*.16,{f,type:"sawtooth",dur:i===3?.45:.15,peak:.08}));}
  if(kind==="sale"){N(0,{f:6000,type:"highpass",dur:.05,peak:.25});T(.02,{f:2093,type:"square",dur:.06,peak:.1});T(.08,{f:2637,type:"square",dur:.18,peak:.1});N(.1,{f:3000,type:"bandpass",q:2,dur:.25,peak:.12});}
  if(kind==="late"){T(0,{f:220,type:"square",dur:.25,peak:.12});T(0,{f:233,type:"square",dur:.25,peak:.1});}
  if(kind==="hurry")T(0,{f:1200,type:"square",dur:.025,peak:.07});
  if(kind==="reg"){[1047,1319,1568,2093].forEach((f,i)=>T(i*.05,{f,type:"sine",dur:.14,peak:.08}));}
  if(kind==="cameo"){N(0,{f:1800,type:"bandpass",q:.8,dur:.28,peak:.3,sweep:.3});T(.22,{f:784,type:"triangle",dur:.18,peak:.18});T(.38,{f:988,type:"triangle",dur:.3,peak:.16});}
  if(kind==="end")[523,659,784,1047].forEach((f,i)=>T(i*.1,{f,type:"square",dur:i===3?.4:.1,peak:.14}));
  /* incidents */
  if(kind==="ev_pet"){for(let i=0;i<6;i++)N(i*.07,{f:1200+(i%2)*500,type:"bandpass",q:3,dur:.04,peak:.25});T(.45,{f:900,to:1400,type:"sine",dur:.12,peak:.14});T(.58,{f:1400,to:800,type:"sine",dur:.16,peak:.12});}
  if(kind==="ev_coach"){T(0,{f:1200,to:2200,type:"sine",dur:.18,peak:.16});T(.26,{f:1400,to:700,type:"sine",dur:.38,peak:.16});}
  if(kind==="ev_power"){T(0,{f:220,to:40,type:"sawtooth",dur:.7,peak:.18});N(0,{f:2000,dur:.08,peak:.5});}
  if(kind==="ev_lag"){for(let i=0;i<5;i++)T(i*.06,{f:300+Math.random()*1800,type:"square",dur:.04,peak:.08});N(.3,{f:5000,type:"highpass",dur:.12,peak:.15});}
  if(kind==="ev_bug"){const c=this.ctx,o=c.createOscillator(),l=c.createOscillator(),lg=c.createGain(),g=c.createGain();o.type="sawtooth";o.frequency.value=190;l.frequency.value=28;lg.gain.value=40;l.connect(lg);lg.connect(o.frequency);this.env(g,t,.02,.8,.07);o.connect(g);g.connect(this.sfxBus);o.start(t);l.start(t);o.stop(t+.9);l.stop(t+.9);}
  if(kind==="ev_rack"){for(let i=0;i<7;i++)N(i*.05+Math.random()*.03,{f:1500+Math.random()*3000,type:"bandpass",q:2,dur:.09,peak:.35});T(0,{f:110,to:50,dur:.25,peak:.5});}
  if(kind==="ev_auntie"){[0,.18].forEach(d=>[1,2.76].forEach((m,k)=>T(d,{f:1175*m,dur:.5/(k+1),peak:.16/(k+1)})));}
  if(kind==="ev_leak"){[0,.55,1.1].forEach(d=>{T(d,{f:1600,to:500,type:"sine",dur:.08,peak:.15});});}
};
/* v1.91.471 (Man: "when you play with a pet, let it make its own sound — in code"): small synthesized voices, no audio files.
   petSynth(ctx,out,t,kind) draws one call; AU.petVoice(kind) plays it on the sfx bus (obeys mute and the sound-effects setting). */
function petSynth(c,out,t,kind){if(kind==="stray")kind="dog";
  const env=(g,a,pts)=>{g.gain.setValueAtTime(0,a);pts.forEach(([dt,v])=>g.gain.linearRampToValueAtTime(v,a+dt));};
  const glide=(p,a,pts)=>{p.setValueAtTime(pts[0][1],a);pts.slice(1).forEach(([dt,v])=>p.exponentialRampToValueAtTime(v,a+dt));};
  const voice=(a,{type="sawtooth",pitch,amp,formants=[],vib=0,vibHz=6,lp=0})=>{const o=c.createOscillator();o.type=type;glide(o.frequency,a,pitch);
    if(vib){const l=c.createOscillator(),lg=c.createGain();l.frequency.value=vibHz;lg.gain.value=vib;l.connect(lg);lg.connect(o.frequency);l.start(a);l.stop(a+pitch[pitch.length-1][0]+.1);}
    const g=c.createGain();env(g,a,amp);let src=o;
    if(lp){const f=c.createBiquadFilter();f.type="lowpass";f.frequency.value=lp;o.connect(f);src=f;}
    if(formants.length){const sum=c.createGain();formants.forEach(([fr,q,gain])=>{const f=c.createBiquadFilter();f.type="bandpass";f.Q.value=q;if(Array.isArray(fr)){const D=pitch[pitch.length-1][0];glide(f.frequency,a,fr.map((v,i)=>[D*i/(fr.length-1),v]));}else f.frequency.value=fr;const fg=c.createGain();fg.gain.value=gain;src.connect(f);f.connect(fg);fg.connect(sum);});sum.connect(g);}
    else src.connect(g);
    g.connect(out);o.start(a);o.stop(a+pitch[pitch.length-1][0]+.1);};
  const noise=(a,{dur,f,q=1,type="bandpass",peak=.3})=>{const n=Math.floor(c.sampleRate*(dur+.05)),b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
    const s=c.createBufferSource();s.buffer=b;const fl=c.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const g=c.createGain();env(g,a,[[.005,peak],[dur,0]]);s.connect(fl);fl.connect(g);g.connect(out);s.start(a);s.stop(a+dur+.05);};
  const r=(x,y)=>x+Math.random()*(y-x);
  /* v1.91.572 (Man, 28 Dec: "the pets' sounds are not very cute, tune them a little"): young animals instead of grown ones — higher, shorter, softer at the edges, the last note asks for more.
     Every call is a voiced throat with a round sine under it, so nothing buzzes */
  const body=(a,pitch,amp)=>voice(a,{type:"sine",pitch,amp});
  const cry=(a,pitch,amp,o)=>{voice(a,{pitch,amp,...o});body(a,pitch,amp.map(([d,v])=>[d,v*(o.b||.5)]));};
  if(kind==="cat"){const p=r(.95,1.08),mew=(a,k,d,v)=>cry(a,[[0,600*k],[d*.3,960*k],[d*.65,900*k],[d,660*k]],[[d*.14,v],[d*.7,v*.8],[d,0]],{vib:12,vibHz:8,lp:5200,b:.55,formants:[[[650,1350,850],3.5,1.1],[[2300,3100,2500],5,.4]]});
    /* a kitten: "miu~", then a small "mi?" */
    mew(t,p,.34,.36);voice(t+.44,{type:"triangle",pitch:[[0,780*p],[.05,980*p],[.12,1240*p]],amp:[[.02,.24],[.08,.2],[.12,0]],lp:4200});}
  if(kind==="dog"){const p=r(.95,1.08);/* a puppy: "yap yap", then a happy little whine that goes up */
    [0,.17].forEach((d,i)=>{const a=t+d,k=p*(i?1.1:1);cry(a,[[0,480*k],[.022,800*k],[.1,430*k]],[[.008,.5],[.05,.36],[.1,0]],{lp:3600,b:.6,formants:[[1150,2.2,1],[2600,4,.35]]});noise(a,{dur:.035,f:1700,q:.7,peak:.07});});
    voice(t+.42,{type:"triangle",pitch:[[0,640*p],[.07,720*p],[.18,1120*p]],amp:[[.03,.2],[.12,.18],[.18,0]],vib:10,vibHz:13,lp:3000});}
  if(kind==="rooster"){const p=r(.97,1.05);/* a bantam: "kok kok, ku-kuu~", nothing shouted */
    [[0,.06,560,700,.18],[.11,.06,560,700,.17],[.27,.1,740,900,.2],[.4,.36,1020,820,.2]].forEach(([d,u,f0,f1,v])=>cry(t+d,[[0,f0*p],[u*.35,f1*p],[u,(d>.35?f1*.86:f0)*p]],[[.015,v],[u*.7,v*.8],[u,0]],{vib:d>.35?10:0,vibHz:9,lp:3200,b:.7,formants:[[1000,2.4,1],[2100,4,.35]]}));}
  if(kind==="turtle"){/* two quiet nibbles, three bubbles up a scale, a drop of light */
    [0,.12].forEach(d=>noise(t+d,{dur:.05,f:r(700,900),q:2.4,peak:.08}));
    [[.28,294,587],[.41,392,784],[.54,494,988]].forEach(([d,a,b],i)=>body(t+d,[[0,a],[.1,b]],[[.012,.3-i*.03],[.1,0]]));body(t+.7,[[0,1319],[.3,1319]],[[.006,.1],[.3,0]]);}
  if(kind==="otter"){const p=r(.96,1.06);/* "kyu kyu… kyuu~?" — lower and rounder than before, so it squeaks without piercing */
    [0,.13].forEach((d,i)=>voice(t+d,{type:"triangle",pitch:[[0,(1080+i*90)*p],[.03,(1560+i*110)*p],[.08,(1240+i*90)*p]],amp:[[.01,.28],[.055,.22],[.08,0]],lp:4200}));
    voice(t+.32,{type:"triangle",pitch:[[0,1100*p],[.08,1480*p],[.17,1360*p],[.28,1860*p]],amp:[[.025,.27],[.2,.22],[.28,0]],vib:26,vibHz:15,lp:4400});}
  if(kind==="piglet"){const p=r(.95,1.08);/* two small snorts, then "ui~?" */
    [0,.16].forEach((d,i)=>{noise(t+d,{dur:.09,f:520+i*90,q:1.6,peak:.26});voice(t+d,{type:"triangle",pitch:[[0,190*p],[.04,250*p],[.1,170*p]],amp:[[.01,.26],[.06,.2],[.1,0]],vib:34,vibHz:38,lp:1500});});
    voice(t+.36,{type:"triangle",pitch:[[0,560*p],[.07,900*p],[.2,1280*p]],amp:[[.02,.24],[.13,.2],[.2,0]],vib:14,vibHz:16,lp:3200});}
}
AU.petVoice=function(kind){try{if(!this.init()||this.muted||!SETTINGS.sfx)return;petSynth(this.ctx,this.sfxBus,this.ctx.currentTime+.02,kind);}catch(e){}};
