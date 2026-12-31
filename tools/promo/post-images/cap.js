const {boot}=require('./rig.js');const fs=require('fs');
(async()=>{const R=await boot({clock:true,dpr:1.5,at:'2027-01-01T20:00:00+07:00'});const {p,errs,tick}=R;p.on('console',m=>{if(/^!!/.test(m.text()))console.log(m.text());});
await p.addStyleTag({content:'.gt-ov,.gt-finger,.toast,.toasts,#toast{display:none!important}.fullcv{position:fixed!important;left:0;top:0;width:1280px!important;height:720px!important;max-width:none!important;z-index:9000;image-rendering:pixelated}'});
await p.evaluate(()=>{G.region.trip=null;G.arcSeen=99;STORY_ARCS.forEach(A=>{(G.arcEnd=G.arcEnd||{})[A.n]=1;});G.trial=0;G.spTut=new Proxy({},{get:()=>1});window.__tk=tkState;tkState=()=>0;csTick=()=>null;xmasOn=()=>false;
 G.campLvBest=5;Object.assign(G.fac,{gym:3,airgym:1,recovery:2,classroom:2,kitchen:2,dorm:2,ring:2,clinic:1,shrine:1,van:2,sauna:1,lights:2});G.rep=G.repBest=95;G.cash=128500;
 window.__cb=cbArea;window.__fb=fbChoose;cbArea=()=>0;dsIn=()=>null;const AT={mali:[52,170],rin:[98,172],kati:[160,173],ploy:[222,171],fah:[268,170]};
 fbChoose=function(G,q,t,L,POS,PPL,st){Object.assign(st,{act:'sky',end:t+9e5,onTrack:false,with:null,here:false,at:AT[q.f.id]||[100,170]});};window.__campTalk=false;});
const go=async ms=>{for(let i=0;i<ms;i+=200)await tick(200);await new Promise(r=>setTimeout(r,400));};
const cam=async(mood,ph,n,ms,at)=>{await p.evaluate(([mood,ph])=>{document.querySelectorAll('.fullcv').forEach(e=>e.remove());UI.tab='home';UI.modal=null;UI.scene=null;render();window.__campMood=mood;window.__campPhase=ph;for(const id in CAMP_FB)if(CAMP_FB[id])CAMP_FB[id].end=0;const c=document.createElement('canvas');c.className='fullcv campcv';c.width=1920;c.height=1080;c.dataset.camp='1';c.dataset.act='campmenu';document.querySelectorAll('canvas.campcv').forEach(e=>e.remove());document.body.appendChild(c);mountCanvases();},[mood,ph]);await new Promise(r=>setTimeout(r,1500));await go(ms);
 if(at!=null){for(let i=0;i<500;i++){const d=await p.evaluate(at=>((at-performance.now()%(230*144))+230*144)%(230*144),at);if(d<60)break;await tick(Math.min(d,d>2500?500:50));}await new Promise(r=>setTimeout(r,300));}
 fs.writeFileSync('sh/'+n+'.png',Buffer.from(await p.evaluate(()=>document.querySelector('.fullcv').toDataURL('image/png').slice(22)),'base64'));console.log(n);};
const back=process.argv[2]==='back';await p.evaluate(b=>{UI.campBack=b;if(typeof CB!=='undefined'){CB.cam=b?320:0;CB.t0=-1e9;}cbArea=()=>b?1:0;const AT=b?{mali:[60,168],rin:[95,168],kati:[130,168],ploy:[212,170],fah:[262,170]}:{mali:[98,170],rin:[133,172],kati:[166,172],ploy:[222,171],fah:[268,170]};fbChoose=function(G,q,t,L,POS,PPL,st){Object.assign(st,{act:'sky',end:t+9e5,onTrack:false,with:null,here:false,at:AT[q.f.id]||[100,170]});};},back);
const nm=back?'b':'f';await cam('day',.4,nm+'day',16000);await cam('night',.85,nm+'night',17000,null);for(let k=0;k<6;k++){await p.evaluate(k=>{const C=[[232,20,'heart',1],[196,24,'double',2],[286,18,'round',4],[214,34,'palm',0],[262,30,'lotus',3],[300,30,'crackle',0]];if(k%2===0)for(const [x,y,kd,c] of C)NF_TAP.push({t:performance.now()-(x%5)*60,x,y,d:3,r:25,k:kd,c:NF_C[c],c2:'#ffffff'});},k);await tick(1050);await new Promise(r=>setTimeout(r,200));fs.writeFileSync('sh/'+nm+'n'+k+'.png',Buffer.from(await p.evaluate(()=>document.querySelector('.fullcv').toDataURL('image/png').slice(22)),'base64'));}
if(back){await R.b.close();return;}
/* real screens, square */
await p.evaluate(()=>{document.querySelectorAll('.fullcv').forEach(e=>e.remove());window.__campTalk=undefined;window.__campMood='day';window.__campPhase=.4;cbArea=__cb;fbChoose=__fb;tkState=__tk;});
await p.setViewportSize({width:760,height:760});
const S=async(n,f,ms)=>{await p.evaluate(f);await new Promise(r=>setTimeout(r,900));await go(ms||900);await p.screenshot({path:'sh/'+n+'.png'});console.log(n);};
await p.setViewportSize({width:860,height:860});await S('s_people',()=>{UI.modal=null;UI.tab='people';render();scrollTo(0,0);},1500);
await p.setViewportSize({width:760,height:760});await S('s_map',()=>{UI.tab='home';render();ACT.rgtravel({});},1500);
console.log('ERR',errs.slice(0,5));await R.b.close();})();
