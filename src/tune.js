/* ================= v1.91.560 (Man, 26 Dec 2026): "the music loops; when it was coded music it wasn't this annoying" =================
   The recorded camp theme came round every 38 s for as long as the camp was open, and the pi in the fight played the same 32 notes without a breath.
   Camp by day: the recorded theme plays through once, then steps aside for the camp's coded tune in a light day arrangement — five short parts that never come in the same order twice running —
   a few quiet seconds, and round again. The recording is on for about a third of the time instead of all of it. Night keeps its own coded tune.
   Fight: the pi rests every other phrase and has two more phrases to choose from; drums and ching keep the pace as before. */
Object.assign(AU,{dayCode:false,dayAt:0,DAY_REC:52000,DAY_CODE:112000,DAY_REST:7000,DAY_VOL:.75,
  /* the day side of the camp: when to hand over */
  dayFlip(on,now){this.dayCode=on;this.dayAt=now;const t=this.ctx.currentTime;if(on){this.trkStop(3);this.tempo=88;this.music.gain.setTargetAtTime(this.DAY_VOL,t+2,.8);this.step=0;this.dSec=-1;this.dQ=null;this.next=t+2.2;}
    else{this.music.gain.setTargetAtTime(.2,t,.8);this.trkStart("hub",3);}},
  /* five parts: A the old tune, B an answer, C high and sparse, D only the bass and bells, E the tune an octave down */
  DB:[79,0,76,0,74,0,72,74,76,0,0,0,69,0,72,0,74,0,72,0,69,67,0,69,72,0,0,0,0,0,0,0],
  DC:[0,0,84,0,0,0,81,0,79,0,0,0,0,0,81,79,76,0,0,0,79,0,0,0,74,0,0,0,0,0,0,0],
  DCH:[[48,64,67],[45,60,64],[53,65,69],[43,59,62]],
  dayStep(s,t,spb){const m=this.music,st=s%8,hz=n=>440*Math.pow(2,(n-69)/12);
    if(s===0){this.dSec=(this.dSec==null?-1:this.dSec)+1;if(!this.dQ||!this.dQ.length){const last=this.dP;this.dQ=[0,1,2,3,4].sort(()=>Math.random()-.5);if(this.dQ[0]===last)this.dQ.push(this.dQ.shift());}this.dP=this.dSec===0?0:this.dQ.shift();}
    const q=this.dP||0,C=this.DCH[(s>>3)%4],L=q===1?this.DB:q===2?this.DC:q===3?null:this.HUB,n=L&&L[s],up=q===4?-12:0;
    if(st===0)this.tone(t,{f:hz(C[0]),type:"triangle",dur:spb*4.5,peak:.2,bus:m});if(st===4&&q!==2)this.tone(t,{f:hz(C[0]+7),type:"triangle",dur:spb*2.5,peak:.11,bus:m});
    if(q!==0&&st%2===1)this.tone(t,{f:hz(C[1+(st>>1)%2]+12),type:"sine",dur:spb*.8,peak:.035,bus:m});
    if(s%16===0)[2600,3900].forEach((f,k)=>this.tone(t,{f,dur:.6/(k+1),peak:.028/(k+1),bus:m}));if(s%16===8)this.tone(t,{f:3100,dur:.05,peak:.028,bus:m});
    if((q===1||q===4)&&(st===0||st===5))this.tone(t,{f:118,to:82,dur:.18,peak:.16,bus:m});
    if(n){this.tone(t,{f:hz(n+up),type:"triangle",dur:spb*1.8,peak:.14,bus:m});if(q!==2)this.tone(t,{f:hz(n+up+12),type:"sine",dur:spb*.8,peak:.03,bus:m});}},
  /* two more phrases for the pi; every other pass it takes a breath */
  MELB:[74,0,76,74,71,0,69,71,74,0,0,71,69,67,69,0,71,74,76,79,76,74,71,0,69,71,69,67,69,0,0,0],
  MELC:[64,0,67,0,69,0,0,0,67,0,64,0,62,0,0,0,64,67,69,0,71,0,69,0,67,0,0,0,64,0,0,0]});
{const _ns=AU.nightSync;AU.nightSync=function(){_ns.apply(this,arguments);if(!this.ctx||!this.playing||this.mode!=="hub"||this.hubNight||this.muted||!SETTINGS.music){if(this.hubNight||this.mode!=="hub"){this.dayCode=false;this.dayAt=0;}return;}
   if(typeof G==="undefined"||!G||(typeof casualOn==="function"&&casualOn(G)))return;const now=Date.now();if(!this.dayAt){if(this.trk||this.dayCode)this.dayAt=now;return;}
   const el=now-this.dayAt;if(typeof UI!=="undefined"&&UI&&(UI.fight||UI.montage))return;
   if(!this.dayCode&&el>=this.DAY_REC)this.dayFlip(true,now);
   else if(this.dayCode&&el>=this.DAY_CODE&&!this.dayHush){this.dayHush=1;this.music.gain.setTargetAtTime(0,this.ctx.currentTime,1.2);}
   else if(this.dayCode&&el>=this.DAY_CODE+this.DAY_REST){this.dayHush=0;this.dayFlip(false,now);}};
 const _ts=AU.trkStart;AU.trkStart=function(mode){if(mode==="hub"&&this.dayCode)return;return _ts.apply(this,arguments);};
 /* any other place's music starts the turn over: coming back to camp opens with the recorded theme only if it has been away for a while */
 const _sm=AU.startMusic;AU.startMusic=function(mode){const was=this.mode,wasCode=this.dayCode,left=this.dayAt;const hub=mode==="hub";if(!hub&&was==="hub")this.dayOut={c:wasCode,e:Date.now()-(left||Date.now())};if(!hub){this.dayCode=false;this.dayAt=0;this.dayHush=0;}
   const back=hub&&was!=="hub"&&this.dayOut;const r=_sm.apply(this,arguments);if(back&&!this.hubNight){const O=this.dayOut;this.dayOut=null;if(this.ctx&&!O.c&&O.e>20000)this.dayFlip(true,Date.now());}if(hub&&this.dayCode&&!this.dayHush&&this.music)this.music.gain.setTargetAtTime(this.DAY_VOL,this.ctx.currentTime,.4);return r;};
 const _hs=AU.hubStep;AU.hubStep=function(s,t,spb){if(this.dayCode&&!this.hubNight&&this.mode==="hub"){this.dayStep(s,t,spb);return;}return _hs.apply(this,arguments);};
 const _fs=AU.fbStep;AU.fbStep=function(s){if(s===0){const n=this.pN=(this.pN||0)+1,hot=(this.heat||0)>=3;this.MEL0=this.MEL0||this.MEL;this.MEL=n%2===0&&!hot?this.FB_REST:[this.MEL0,this.MELB,this.MELC][Math.floor(n/2)%3];}return _fs.apply(this,arguments);};AU.FB_REST=AU.MEL.map(()=>0);}
