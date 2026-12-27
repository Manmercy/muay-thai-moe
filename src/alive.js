/* ================= v1.91.561 (Man, 27 Dec 2026): "button sounds, effects, camp activities too" · "find the small spots and give them a little motion and a sound, so even those feel alive" =================
   Sounds: everything here is wood, strings and soft bells, tuned to the camp's music — a button plays a note of the chord that is sounding (score.js), so tapping about never clashes with the tune.
   Motion: only when something is pressed or has just changed, never on its own; short, and off for people who asked their phone for less motion. */
const FX={el:null,at:0,last:0};
const fxOut=()=>{SC.graph();if(!FX.d||FX.ctx!==AU.ctx){FX.ctx=AU.ctx;FX.d=AU.ctx.createGain();FX.d.connect(AU.sfxBus);FX.d.connect(SC.sfxSend);}return FX.d;};
const fxOk=()=>AU.init()&&!AU.muted&&SETTINGS.sfx;
/* small noises shared by the buttons and the camp scenes */
const FN={
  bag(D,t,v){SV.n(D,t,"lowpass",620,.8,v,.1);SV.o(D,t,"sine",96,v*.8,.002,.13,52);},
  slap(D,t,v){SV.n(D,t,"bandpass",1500,1,v*1.2,.08);SV.o(D,t,"sine",180,v*.9,.001,.08,95);},
  step(D,t,v){SV.n(D,t,"lowpass",460,.9,v*2,.07);SV.o(D,t,"sine",130,v*.5,.002,.06,70);SV.n(D,t+.012,"highpass",3600,.6,v*.3,.035);},
  swish(D,t,v,l){SV.n(D,t,"bandpass",900,.7,v,l||.16,2600,.04);},
  broom(D,t,v){SV.n(D,t,"bandpass",2400,.8,v,.2,4200,.06);},
  shut(D,t,v){SV.n(D,t,"bandpass",3900,.7,v*1.1,.03);SV.n(D,t+.06,"bandpass",2100,1.4,v*1.2,.045);},
  blip(D,t,v,m){SV.o(D,t,"sine",scHz(m),v,.002,.07);SV.o(D,t+.05,"sine",scHz(m+5),v*.8,.002,.09);},
  knock(D,t,v){SV.o(D,t,"sine",330,v,.001,.05,250);SV.n(D,t,"bandpass",1500,3,v*.5,.02);},
  whistle(D,t,v,l){const c=AU.ctx,o=c.createOscillator(),w=c.createOscillator(),wg=c.createGain(),g=c.createGain();o.frequency.value=2350;w.frequency.value=34;wg.gain.value=120;w.connect(wg);wg.connect(o.frequency);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.02);g.gain.setValueAtTime(v,t+l-.03);g.gain.exponentialRampToValueAtTime(.0001,t+l);o.connect(g);g.connect(D);[o,w].forEach(x=>{x.start(t);x.stop(t+l+.02);});},
  fizz(D,t,v,l){const c=AU.ctx,s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain();s.buffer=AU.noise;s.loop=true;b.type="highpass";b.frequency.value=4200;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.25);g.gain.setValueAtTime(v,t+l-.5);g.gain.linearRampToValueAtTime(0,t+l);s.connect(b);b.connect(g);g.connect(D);s.start(t);s.stop(t+l+.02);for(let i=0;i<9;i++)SV.n(D,t+.2+Math.random()*(l-.6),"bandpass",3000+Math.random()*2500,4,v*3.4,.014);},
  water(D,t,v,l){const c=AU.ctx,s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain(),w=c.createOscillator(),wg=c.createGain();s.buffer=AU.noise;s.loop=true;b.type="lowpass";b.frequency.value=620;w.frequency.value=.55;wg.gain.value=260;w.connect(wg);wg.connect(b.frequency);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.5);g.gain.setValueAtTime(v,t+l-.6);g.gain.linearRampToValueAtTime(0,t+l);s.connect(b);b.connect(g);g.connect(D);[s,w].forEach(x=>{x.start(t);x.stop(t+l+.02);});},
  chant(D,t,v,l){[98,98.7,147,196].forEach((f,i)=>{const c=AU.ctx,o=c.createOscillator(),b=c.createBiquadFilter(),g=c.createGain();o.type="sawtooth";o.frequency.value=f;b.type="lowpass";b.frequency.value=430;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v/(1+i*.5),t+.5);g.gain.setValueAtTime(v/(1+i*.5),t+l-.7);g.gain.linearRampToValueAtTime(0,t+l);o.connect(b);b.connect(g);g.connect(D);o.start(t);o.stop(t+l+.02);});},
  crowd(D,t,v,l){const c=AU.ctx,s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain();s.buffer=AU.noise;s.loop=true;b.type="bandpass";b.frequency.value=950;b.Q.value=.6;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.3);g.gain.linearRampToValueAtTime(v*.55,t+l*.6);g.gain.linearRampToValueAtTime(0,t+l);s.connect(b);b.connect(g);g.connect(D);s.start(t);s.stop(t+l+.02);},
  run(D,t,a,gap,v,f){a.forEach((m,i)=>m&&(f||SV.mal)(D,t+i*gap,m,v));}
};
/* ---------- buttons ---------- */
const FX_TAB={home:72,train:74,fights:76,people:79,camp:81};
const FX_PICK={punch(D,t){FN.bag(D,t,.3);},kick(D,t){FN.swish(D,t,.09,.1);FN.slap(D,t+.09,.32);},knee(D,t){SV.o(D,t,"sine",120,.34,.002,.15,50);SV.n(D,t,"lowpass",500,.8,.18,.08);},elbow(D,t){FN.slap(D,t,.3);SV.wood(D,t,.12,1);},
  defense(D,t){FN.knock(D,t,.17);FN.knock(D,t+.1,.13);},cond(D,t){[0,.09,.18].forEach(d=>FN.step(D,t+d,.3));},prep(D,t){[0,.07,.13].forEach(d=>SV.n(D,t+d,"bandpass",3600,1.4,.06,.045));SV.mal(D,t+.2,79,.1);},
  rest(D,t){SV.ep(D,t,76,.11,.7);SV.ep(D,t+.16,72,.1,.9);},balanced(D,t){SV.mal(D,t,72,.13);SV.mal(D,t+.06,79,.12);}};
function fxKind(e){if(!e||!e.dataset)return "tap";const a=e.dataset.act||"",c=e.classList;if(a==="tab"&&e.closest("nav.tabs"))return "tab";if(a==="preset"||a==="qtrain")return "pick";if(a==="intensity"||a==="qint")return "int";
  if(e.type==="checkbox")return e.checked?"on":"off";if(a==="closeModal"||c.contains("mx")||c.contains("ghost")||/^(dskip|cfxskip|flbanx|frevx)$/.test(a))return "back";
  if(a==="tggo"||a==="fstart"||a==="tugo"||c.contains("endweek")&&c.contains("ready"))return "go";if(e.hasAttribute("aria-pressed"))return e.getAttribute("aria-pressed")==="true"?"off":"on";if(c.contains("primary")||c.contains("gold"))return "ok";return "tap";}
function fxBtn(){const n=performance.now();if(n-FX.last<55)return;FX.last=n;const D=fxOut(),t=AU.ctx.currentTime+.005,e=n-FX.at<140?FX.el:null,k=e?FX.kind:"soft",d=e&&e.dataset||{};
  if(k==="soft"){SV.wood(D,t,.07,1);return;}
  if(k==="tab"){const m=FX_TAB[d.v]||72;SV.mal(D,t,m,.17);SV.mal(D,t+.055,m+12,.06);return;}
  if(k==="pick"){(FX_PICK[d.v]||FX_PICK.balanced)(D,t);return;}
  if(k==="int"){const i={light:1,normal:2,heavy:3}[d.v]||1;for(let j=0;j<i;j++){SV.tum(D,t+j*.075,.12+j*.05);SV.mal(D,t+j*.075,[72,76,79][j],.07);}return;}
  if(k==="on"){SV.wood(D,t,.07,1);SV.mal(D,t+.03,79,.11);return;}if(k==="off"){SV.wood(D,t,.07,0);SV.mal(D,t+.03,72,.08);return;}
  if(k==="back"){SV.mal(D,t,76,.1);SV.mal(D,t+.06,72,.09);return;}
  if(k==="ok"){SV.kick(D,t,.14);const m=SC.note(0);SV.mal(D,t,m,.13);SV.mal(D,t+.06,m+7>84?84:m+7,.14);return;}
  if(k==="go"){SV.tum(D,t,.3);SV.ching(D,t,.09);[72,76,79,84].forEach((m,i)=>SV.mal(D,t+i*.055,m,.13+i*.015));return;}
  SV.mal(D,t,SC.note(),.13);SV.wood(D,t,.02,1);}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-act],input,label");if(!b)return;FX.el=b;FX.at=performance.now();FX.kind=fxKind(b);},true);
/* ---------- the other effects ---------- */
const FXN={
  tick(D,t){if(performance.now()-FX.at<90&&FX.el&&FX.el.dataset.act==="vnext"){SV.n(D,t,"bandpass",2300,.9,.08,.045,3600,.008);SV.wood(D,t,.06,0);}else SV.wood(D,t,.14,1);},
  choose(D,t){const m=SC.note(0);SV.mal(D,t,m,.15);SV.mal(D,t+.07,m+7>86?86:m+7,.16);},
  level(D,t){FN.run(D,t,[72,76,79,84],.085,.2);SV.bell(D,t+.3,84,.07);SV.bell(D,t+.36,88,.045);SV.tum(D,t,.2);SV.ching(D,t+.26,.1);SC.duck(.45,.7);},
  skillup(D,t){SV.n(D,t,"bandpass",700,1,.07,.16,3200,.03);SV.mal(D,t+.13,79,.18);SV.mal(D,t+.2,84,.19);SV.bell(D,t+.2,91,.035);SC.duck(.55,.4);},
  gift(D,t){FN.run(D,t,[76,79,81,84,88],.055,.12,SV.plk);SV.bell(D,t+.24,88,.05);SC.duck(.55,.5);},
  plan(D,t){SV.n(D,t,"bandpass",2600,1.2,.1,.05);SV.kick(D,t+.05,.2);SV.mal(D,t+.06,74,.13);SV.mal(D,t+.14,81,.14);},
  coin(D,t){SV.o(D,t,"sine",2637,.15,.001,.06);SV.o(D,t+.05,"sine",3520,.14,.001,.22);SV.o(D,t+.05,"sine",5274,.03,.001,.1);},
  nomoney(D,t){FN.knock(D,t,.2);FN.knock(D,t+.13,.17);SV.ep(D,t,57,.1,.3);},
  paid(D,t){[84,79,76].forEach((m,i)=>SV.mal(D,t+i*.055,m,.1));SV.n(D,t+.02,"highpass",5200,.7,.03,.06);},
  whup(D,t){FN.run(D,t,[79,83,86,91],.06,.17);SV.bell(D,t+.2,91,.08);SV.bell(D,t+.27,95,.05);for(let i=0;i<4;i++)SV.o(D,t+.25+i*.07,"sine",2600+Math.random()*1800,.022,.002,.09);SV.ching(D,t+.2,.12);SC.duck(.5,.6);},
  lose(D,t){[[69,57,60,64],[67,55,59,62],[64,53,57,60],[60,48,55,64]].forEach((c,i)=>c.forEach((m,j)=>SV.ep(D,t+i*.27,m,j?.05:.12,i===3?1.6:.5)));SC.duck(.25,1.6);}
};
for(let i=0;i<9;i++)FXN["whrise"+i]=(D,t)=>{SV.mal(D,t,[72,74,76,79,81,84,86,88,91][i],.15);SV.wood(D,t,.04,1);};
{const _s=AU.sfx;AU.sfx=function(kind){const f=FXN[kind];if(kind!=="ui"&&!f){if(kind==="win"||kind==="champ")try{SC.duck(.2,1.6);}catch(e){}return _s.apply(this,arguments);}
   if(kind!=="ui"&&kind!=="tick")this.lastFx=Date.now();if(!fxOk())return;try{if(kind==="ui")fxBtn();else f(fxOut(),this.ctx.currentTime+.008);}catch(e){return _s.apply(this,arguments);}};
 /* coins into the purse: small bright metal, climbing the five-note scale */
 AU.coin=function(i){if(!fxOk())return;const D=fxOut(),t=this.ctx.currentTime+.005,m=[84,86,88,91,93,96,98,100][Math.min(i,7)];SV.o(D,t,"sine",scHz(m),.15,.001,.05);SV.o(D,t+.035,"sine",scHz(m+7),.13,.001,.16);SV.n(D,t,"highpass",7000,.7,.02,.02);};}
/* ---------- every camp activity has its own three seconds ---------- */
const ACT_SND={
  rest(D,t){FN.water(D,t,.11,2.9);for(let k=0;k<3;k++)for(let i=0;i<4;i++)SV.o(D,t+.3+k*.9+i*.03,"sine",4350,.012,.006,.018);SV.ep(D,t+.5,76,.08,1.4);SV.ep(D,t+1.2,72,.08,1.6);},
  class(D,t){FN.whistle(D,t+.05,.035,.22);[.45,.85,1.25,1.65,2.05].forEach((d,i)=>{FN.bag(D,t+d,.2);FN.slap(D,t+d+.2,.13);SV.mal(D,t+d,[72,74,76,79,81][i],.08);});},
  promo(D,t){[0,.32,.55,.9,1.05,1.3,1.6,1.72,1.95,2.2].forEach((d,i)=>FN.blip(D,t+.2+d,.055,[84,86,88,91,84,88,91,93,88,96][i]));},
  repair(D,t){[.1,.32,.54].forEach(d=>{FN.knock(D,t+d,.24);SV.o(D,t+d,"sine",1900,.03,.001,.06);});FN.broom(D,t+.95,.07);FN.broom(D,t+1.3,.07);[1.75,1.97,2.19].forEach(d=>FN.knock(D,t+d,.2));SV.mal(D,t+2.5,84,.1);},
  merit(D,t){SV.bell(D,t+.05,62,.13);FN.chant(D,t+.2,.05,2.7);[.9,1.25,1.6,1.95].forEach(d=>SV.n(D,t+d,"bandpass",4200,.9,.035,.12));SV.bell(D,t+2.2,74,.05);},
  clip(D,t){FN.blip(D,t+.05,.05,84);FN.swish(D,t+.45,.09);FN.slap(D,t+.6,.26);FN.shut(D,t+.95,.12);FN.swish(D,t+1.3,.09);FN.bag(D,t+1.45,.26);FN.shut(D,t+1.85,.12);FN.blip(D,t+2.3,.05,88);},
  spar(D,t){SV.bell(D,t+.02,81,.1);[.5,.72,1.05,1.3,1.42,1.85,2.1].forEach((d,i)=>{i%3===2?FN.swish(D,t+d-.08,.07):0;(i%2?FN.slap:FN.bag)(D,t+d,.24);});SV.bell(D,t+2.55,81,.09);},
  ladies(D,t){[0,.25,.5,.75,1,1.25,1.5,1.75,2,2.25].forEach((d,i)=>{SV.kick(D,t+d,.16);if(i%2)SV.clap(D,t+d,.05);SV.shk(D,t+d+.125,.03);});FN.run(D,t+.25,[76,79,81,79,84,81,79,76],.25,.09,SV.plk);},
  massage(D,t){SV.n(D,t+.1,"bandpass",1100,.6,.045,1.2,700,.4);FN.run(D,t+.2,[72,79,76,84,81,79],.34,.1,SV.plk);SV.bell(D,t+2.2,84,.035);},
  media(D,t){FN.shut(D,t+.1,.11);FN.shut(D,t+.5,.11);FN.shut(D,t+.66,.1);SV.ep(D,t+.9,79,.06,.8);FN.shut(D,t+1.3,.11);FN.shut(D,t+1.42,.09);FN.shut(D,t+1.9,.11);FN.blip(D,t+2.3,.05,88);},
  kids(D,t){FN.whistle(D,t+.05,.03,.14);FN.whistle(D,t+.24,.03,.2);FN.run(D,t+.6,[84,88,84,91,88,84,86,88],.17,.09);[.6,.94,1.28,1.62].forEach(d=>FN.slap(D,t+d,.09));SV.bell(D,t+2.1,96,.03);},
  stall(D,t){FN.fizz(D,t,.03,2.9);[.4,.52,.95,1.4,1.52,2.05].forEach(d=>{SV.o(D,t+d,"sine",3300,.035,.001,.12);SV.o(D,t+d,"sine",5100,.015,.001,.07);});SV.mal(D,t+2.4,79,.09);SV.mal(D,t+2.5,84,.09);},
  tourist(D,t){FN.blip(D,t+.05,.045,84);FN.swish(D,t+.5,.08);FN.bag(D,t+.66,.16);FN.crowd(D,t+.7,.05,1.1);FN.shut(D,t+1.1,.11);FN.swish(D,t+1.5,.09);FN.slap(D,t+1.65,.28);FN.crowd(D,t+1.7,.08,1.1);FN.shut(D,t+2.2,.11);},
  trail(D,t){for(let i=0;i<13;i++)FN.step(D,t+.05+i*.2,.24);[.4,1.5].forEach(d=>[0,.12,.23].forEach((x,i)=>SV.o(D,t+d+x,"sine",2700+i*260,.02,.01,.06,3500)));SV.n(D,t+1,"bandpass",600,.5,.05,1.2,1200,.6);},
  tape(D,t){SV.o(D,t+.02,"triangle",700,.05,.01,.5,2600);SV.n(D,t+.02,"bandpass",2600,2,.04,.5);FN.knock(D,t+.62,.2);for(let i=0;i<8;i++)SV.n(D,t+.9+i*.24,"highpass",5200,.8,.016,.1);SV.reed(D,t+1.1,69,.035,.5);SV.reed(D,t+1.7,72,.035,.6);},
  fightnight(D,t){SV.bell(D,t+.02,81,.11);FN.crowd(D,t+.1,.11,2.8);[.7,.95,1.5,1.72,2.1].forEach((d,i)=>(i%2?FN.slap:FN.bag)(D,t+d,.22));[0,3,6,8,11].forEach(i=>SV.tum(D,t+.5+i*.14,.13));},
  clinicday(D,t){[.1,.6,1.1].forEach(d=>SV.o(D,t+d,"sine",988,.045,.004,.09));SV.n(D,t+.3,"bandpass",1200,.7,.035,1.4,800,.4);SV.ep(D,t+1.5,72,.09,.9);SV.ep(D,t+1.75,76,.09,.9);SV.ep(D,t+2,79,.09,1.1);},
  waikhru(D,t){SV.ching(D,t+.05,.13);SV.tum(D,t+.05,.2);SV.reed(D,t+.35,64,.075,.55);SV.reed(D,t+.95,67,.075,.35);SV.reed(D,t+1.35,69,.08,.95);SV.chap(D,t+1.05,.09);SV.ching(D,t+2.05,.12);SV.tum(D,t+2.05,.18);},
  bootcamp(D,t){FN.whistle(D,t+.03,.035,.3);for(let i=0;i<9;i++){FN.step(D,t+.5+i*.25,.3);if(i%4===3)FN.bag(D,t+.5+i*.25,.2);}FN.whistle(D,t+2.65,.03,.15);},
  coachclinic(D,t){[.05,.13,.2].forEach(d=>SV.n(D,t+d,"bandpass",3600,1.4,.05,.05));FN.slap(D,t+.7,.2);FN.slap(D,t+1.05,.2);FN.bag(D,t+1.4,.24);[1.75,1.83,1.92,2].forEach(d=>SV.n(D,t+d,"bandpass",3600,1.4,.045,.05));SV.mal(D,t+2.4,79,.1);},
  charity(D,t){FN.crowd(D,t,.09,2.8);SV.bell(D,t+.1,79,.07);[.7,.85,1.2,1.32,1.7,1.95].forEach((d,i)=>{SV.o(D,t+d,"sine",2637+i*160,.05,.001,.05);SV.o(D,t+d+.04,"sine",3520+i*160,.04,.001,.14);});FN.run(D,t+2.05,[76,79,84],.1,.12);},
  spa(D,t){FN.water(D,t,.09,2.9);FN.run(D,t+.25,[72,76,79,84,88,84],.33,.09,SV.plk);SV.n(D,t+.6,"bandpass",1300,.6,.03,1.4,800,.5);},
  somtam(D,t){[.05,.3,.55,.8,1.05,1.18,1.43,1.68,1.93,2.18].forEach((d,i)=>{SV.o(D,t+d,"sine",i%3===2?210:165,.2,.001,.09,110);SV.wood(D,t+d,.12,i%2);if(i%4===3)SV.n(D,t+d+.1,"bandpass",1900,.9,.05,.08);});SV.mal(D,t+2.45,84,.1);SV.mal(D,t+2.56,88,.09);},
  drum(D,t){[0,.3,.45,.75,.9,1.2,1.5,1.65,1.95,2.1,2.25].forEach((d,i)=>{SV.tum(D,t+.05+d,i%3?.17:.27);if(i%2)SV.ting(D,t+.05+d,.09,i%3===2);});[.05,1.25,2.45].forEach(d=>SV.ching(D,t+d,.12));},
  run(D,t){for(let i=0;i<15;i++)FN.step(D,t+.05+i*.175,.22);[.5,1.4,2.2].forEach(d=>SV.n(D,t+d,"bandpass",1500,.7,.03,.22,900,.06));SV.mal(D,t+2.5,79,.09);SV.mal(D,t+2.6,84,.09);},
  live(D,t){FN.blip(D,t+.05,.05,84);FN.crowd(D,t+.2,.045,2.6);[.4,.62,.8,1.05,1.12,1.4,1.62,1.7,1.95,2.2,2.28].forEach((d,i)=>SV.o(D,t+d,"sine",1500+(i*337)%900,.035,.002,.07,2300+(i*211)%700));SV.bell(D,t+2.5,88,.05);},
  gh_morphi(D,t){SV.bell(D,t+.05,57,.12);FN.chant(D,t+.2,.045,2.6);[.9,1.5,2.1].forEach((d,i)=>SV.bell(D,t+d,[81,84,88][i],.04));},
  xm_tani_gift(D,t){for(let i=0;i<10;i++)SV.bell(D,t+.05+i*.24,[88,91,88,84,88,91,96,91,88,84][i],.045);SV.n(D,t+1.2,"bandpass",900,.6,.04,.9,1600,.3);},
  pet_mudlek(D,t){[.1,.45,1.2,1.5].forEach((d,i)=>SV.o(D,t+d,"triangle",i%2?620:520,.07,.02,.12,i%2?820:700));[.7,.85,1,1.8,1.95,2.1].forEach(d=>FN.step(D,t+d,.14));FN.run(D,t+2.2,[79,84,88],.1,.1);},
  master(D,t){SV.ching(D,t+.03,.12);SV.reed(D,t+.25,69,.06,.6);FN.swish(D,t+.95,.09);FN.slap(D,t+1.08,.28);FN.swish(D,t+1.5,.09);FN.bag(D,t+1.62,.28);SV.reed(D,t+1.9,72,.06,.7);},
  mask(D,t){SV.n(D,t+.1,"bandpass",500,.5,.05,1.8,900,.7);[.5,1,1.5].forEach(d=>{SV.n(D,t+d,"bandpass",3000,1.2,.05,.07);SV.mal(D,t+d+.08,76,.08);});SV.mal(D,t+2,79,.1);SV.mal(D,t+2.12,84,.1);}
};
Object.assign(ACT_SND,{pet_mudlek2:ACT_SND.pet_mudlek,ramfuk:ACT_SND.waikhru,hostshow:ACT_SND.fightnight,gh_bigmerit:ACT_SND.merit,gh_phapa:ACT_SND.merit,gh_kathin:ACT_SND.merit,gh_ordain:ACT_SND.merit,gh_offer:ACT_SND.merit,gh_shrine:ACT_SND.waikhru,gh_wood:ACT_SND.repair});
/* the scene's sound runs on its own fader, so skipping the picture stops it too; then the result comes in with a small chord */
function actSound(k){if(!fxOk())return;FX.stopAct&&FX.stopAct();const c=AU.ctx,g=c.createGain();g.gain.value=1;g.connect(fxOut());SC.duck(.35,2.6);const t=c.currentTime+.05;(ACT_SND[k]||((D,t)=>FN.run(D,t,[72,76,79,81,84,81,79,84],.24,.11)))(g,t);
  FX.stopAct=()=>{try{g.gain.setTargetAtTime(0,c.currentTime,.05);setTimeout(()=>g.disconnect(),600);}catch(e){}FX.stopAct=null;};}
function actDone(){if(!fxOk())return;const D=fxOut(),t=AU.ctx.currentTime+.01;[60,67,72,76].forEach(m=>SV.ep(D,t,m,.06,1.3));FN.run(D,t,[76,79,84],.07,.15);SV.bell(D,t+.16,88,.045);}
if(typeof ACT!=="undefined"){
 const _ca=ACT.campact;ACT.campact=function(d){FX.hush=1;const r=_ca.apply(this,arguments);FX.hush=0;const M=UI.modal;if(M&&M.type==="campres"){if(M.skip)actDone();else{actSound(M.k);const m=M;clearTimeout(FX.actT);FX.actT=setTimeout(()=>{if(UI.modal===m&&!m.skip)actDone();},JUICE_RM()?60:2950);}}return r;};
 const _cs=ACT.cfxskip;ACT.cfxskip=function(){const M=UI.modal,was=M&&M.type==="campres"&&!M.skip;const r=_cs.apply(this,arguments);if(was){clearTimeout(FX.actT);FX.stopAct&&FX.stopAct();actDone();}return r;};
 const _cm=ACT.closeModal;ACT.closeModal=function(){FX.stopAct&&FX.stopAct();clearTimeout(FX.actT);return _cm.apply(this,arguments);};
}
{const _s=AU.sfx;AU.sfx=function(k){if(FX.hush&&k==="gift")return;return _s.apply(this,arguments);};}

/* ---------- small motion ---------- */
const alHit=(e,c,ms)=>{if(!e||JUICE_RM())return;e.classList.remove(c);void e.offsetWidth;e.classList.add(c);setTimeout(()=>e.classList&&e.classList.remove(c),ms||420);};
const alSel=e=>{const d=e.dataset;return "[data-act=\""+d.act+"\"]"+(d.v!=null?"[data-v=\""+String(d.v).replace(/"/g,"")+"\"]":"")+(d.id!=null?"[data-id=\""+String(d.id).replace(/"/g,"")+"\"]":"");};
/* whatever was pressed answers with a little bounce once the page has settled; a menu icon does its own trick */
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-act]");if(!b||b.disabled||JUICE_RM())return;const s=alSel(b),tab=!!b.closest("nav.tabs"),pick=b.classList.contains("qh-m")||!!b.closest(".tint-b");if(/campfx|cfx/.test(b.dataset.act))return;
  requestAnimationFrame(()=>{let q=null;try{q=[...document.querySelectorAll(s)].find(x=>x.getClientRects().length);}catch(x){}if(!q)return;if(tab)alHit(q,"al-tab",520);else if(pick)alHit(q,"al-pick",460);else if(q.matches("button,.btn,label")&&q.offsetWidth<420)alHit(q,"al-tap",240);});});
{const key=m=>m?m.type:"";let pm="",pw=null,pt="";const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(typeof G==="undefined"||!G)return r;
   const k=key(UI.modal);if(k&&k!==pm&&!pm&&!UI.fight&&!UI.scene){const m=document.querySelector(".overlay .modal");if(m&&!m.classList.contains("m-pop")){alHit(m,"al-in",260);if(fxOk()&&performance.now()-FX.at<400)FN.swish(fxOut(),AU.ctx.currentTime+.02,.035,.12);}}pm=k;
   const w=(G.season||1)*100+G.week;if(pw!=null&&w!==pw&&G===FX.g){FX.wk=1;}if(FX.g!==G){FX.g=G;FX.wk=0;}pw=w;
   if(FX.wk&&!UI.modal&&!UI.fight&&!UI.scene&&!UI.montage){const e=document.querySelector(".wk strong");if(e){FX.wk=0;alHit(e,"al-week",700);if(fxOk()){const D=fxOut(),t=AU.ctx.currentTime+.12;SV.n(D,t,"bandpass",2400,.8,.06,.09,3800,.02);SV.mal(D,t+.09,79,.11);}}}
   const tm=UI.toast&&UI.toast.msg||"";if(tm&&tm!==pt){alHit(document.querySelector(".toast"),"al-toast",360);if(fxOk()&&Date.now()-(AU.lastFx||0)>350&&performance.now()-FX.last>120){const D=fxOut(),t=AU.ctx.currentTime+.03;SV.mal(D,t,81,.08);}}pt=tm;
  }catch(e){}return r;};}
/* a programme confirmed on her card: she hops and the tick is stamped on */
if(typeof ACT!=="undefined"){const _tl=ACT.tlock;ACT.tlock=function(d){const r=_tl.apply(this,arguments);requestAnimationFrame(()=>{if(UI.modal)return;const c=document.querySelector('.tcard [data-sprite="'+(d&&d.id)+'"]');if(c){alHit(c,"al-hop",520);const o=c.closest(".tcard").querySelector(".tc-ok");alHit(o,"al-stamp",420);}});return r;};}
/* the result page: the score rolls up, each reason lands with a tick, the bars slide out. Once, and the buttons work from the first moment */
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{const U=UI.fight;if(U&&U.stage==="done"&&!U.brawl&&!U.resFx&&document.querySelector(".rsx")){U.resFx=1;const rm=JUICE_RM(),n=document.querySelectorAll(".rsy li").length;
  if(!rm){const t0=performance.now(),go=()=>{if(UI.fight!==U)return;const k=Math.min(1,(performance.now()-t0-120)/480);document.querySelectorAll(".rss [data-roll]").forEach(e=>{e.textContent=Math.round(+e.dataset.roll*Math.max(0,k));});if(k<1)requestAnimationFrame(go);};go();}
  if(fxOk()&&!rm){const D=fxOut(),t=AU.ctx.currentTime;for(let i=0;i<7;i++)SV.wood(D,t+.14+i*.065,.03+i*.004,1);for(let i=0;i<n;i++){SV.wood(D,t+.57+i*.13,.09,0);SV.mal(D,t+.58+i*.13,[72,76,79][i],.05);}SV.n(D,t+1,"bandpass",700,.8,.035,.4,1900,.05);}}}catch(e){}return r;};}
