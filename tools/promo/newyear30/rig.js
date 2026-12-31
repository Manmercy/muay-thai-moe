const {chromium}=require('playwright'),fs=require('fs');
exports.boot=async(opt={})=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--autoplay-policy=no-user-gesture-required','--mute-audio']});
 const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:opt.dpr||1.5});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 if(opt.clock)await p.clock.install({time:new Date(opt.at||'2026-12-30T10:00:00')});
 await p.route(u=>!/127\.0\.0\.1/.test(u.href),r=>r.abort());await p.goto('http://127.0.0.1:8766/index.html#lang=th&regiondev');
 const tick=async ms=>{if(opt.clock)await p.clock.runFor(ms);else await p.waitForTimeout(ms);};
 await p.evaluate(()=>{localStorage.clear();localStorage.setItem('mtm-tuto','1');});await p.reload();await new Promise(r=>setTimeout(r,2500));await tick(1500);
 await p.evaluate(()=>MTM_JS('region.js?v='+MTM_BUILD));await p.waitForFunction(()=>typeof RF_GAME!=='undefined',null,{polling:200}).catch(()=>{});
 await p.evaluate(async()=>{const s=await(await fetch('saves/trial4.json')).json();G=safeFix(s)||fixSave(s);G.trial=1;G.newsSeen=PATCH.id;UI.slot='t';UI.title=null;UI.modal=null;UI.scene=null;G.region.gala=1;G.region.galaDone=1;toast=()=>{};window.toast=()=>{};UI.tab='home';render();});
 await tick(500);if(opt.clock){const n=await p.evaluate(()=>Date.now());await p.clock.pauseAt(new Date(n+1500));}return {b,p,errs,tick};};
/* film with a stepped clock: page timers and rAF through playwright's clock, CSS animations by hand */
exports.film=async(R,name,secs,ev=[],opt={})=>{const {p}=R,fps=30,sp=opt.speed||1,dir=__dirname+'/cap/'+name;fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir,{recursive:true});const n=Math.round(secs*fps);ev=ev.slice();
 const cdp=await p.context().newCDPSession(p);
 for(let i=0;i<n;i++){const t=i/fps;while(ev.length&&ev[0][0]<=t+1e-6){const e=ev.shift();await p.evaluate(e[1]);}
  await p.clock.runFor(Math.round(1000*sp*(i+1)/fps)-Math.round(1000*sp*i/fps));
  await p.evaluate(ms=>{for(const a of document.getAnimations()){try{if(a.playState==='finished')continue;if(!a.__m){a.__m=1;a.__t=+a.currentTime||0;a.pause();}else{a.__t+=ms;}const e=a.effect&&a.effect.getComputedTiming().endTime;if(e!==Infinity&&a.__t>=e){a.finish();}else a.currentTime=a.__t;}catch(e){}}},1000*sp/fps);
  await p.screenshot({path:`${dir}/${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:93,scale:'device',animations:'allow',caret:'initial'});}
 await cdp.detach();console.log(name,n);};
