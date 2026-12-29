// v1.91.386: rgfullplay + regional epics + branch camps (books story trips, opens a branch per region, runs them). v1.91.282: full-system bot for the regional chapter — real weeks, travel bookings, fights (quick), scenes, side fights, underground final, joins. usage: node tools/rgfullplay.js  (env T=team ovr, SEED, MAXW, FINAL=1 to start at the final, OUT=log)
// full-system regional chapter bot: real weeks, real travel bookings, real fights (quick), real scenes (taps first choice), finale, joins
const {chromium}=require('playwright');const fs=require('fs');
const T=+(process.env.T||22.6),SEED=+(process.env.SEED||31),OUT=process.env.OUT||'/home/claude/rgplay/epic.log',MAXW=+(process.env.MAXW||260);
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const p=await b.newPage({viewport:{width:420,height:860}});
 const errs=[];p.on('pageerror',e=>errs.push(e.message+' | '+(e.stack||'').split('\n').slice(1,3).join(' ')));
 await p.route(u=>!/127\.0\.0\.1/.test(u.href),r=>r.abort());/* a bot never talks to the real servers */await p.goto('http://127.0.0.1:8766/index.html#lang=th&regiondev');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);
 await p.evaluate(()=>MTM_JS('region.js?v='+MTM_BUILD));await p.waitForFunction(()=>typeof REGION!=='undefined');
 await p.evaluate((f)=>{window.__FINAL=f;},process.env.FINAL==='1');await p.evaluate(([T,SEED])=>{SETTINGS.quick=true;G=newGame({seed:SEED});G.player=G.player||{};G.player.name='ทดสอบ';G.unlocked=true;fixSave(G);
   G.season=6;G.week=1;G.cash=400000;G.rep=Math.max(G.rep||0,60);
   for(const id of ['kati','mali','rin','ploy','fah']){const f=G.F[id];f.camp='player';f.met=true;f.bond=Math.max(f.bond||0,55);f.trust=Math.max(f.trust||0,40);liftOpponent(f,T,20);f.lvl=Math.max(f.lvl||1,20);f.injury=0;f.fatigue=0;}
   RG_MAS.open=(ids,done)=>setTimeout(()=>done(.7),5);RG_RKT.open=(done)=>setTimeout(()=>done(RG_RKT.MARK||70),5);RG_SAIL.open=(done)=>setTimeout(()=>done(true),5);RG_SING.open=(done)=>setTimeout(()=>done(.7),5);DUEL.open=(r,pr,after)=>setTimeout(()=>after&&after({w:2,l:1}),5);
   regionStart(G);(()=>{let v=null;window.__tripLog=[];const _of=openFight;openFight=function(b,done){window.__tripLog.push('OF wk'+G.week+' '+b.id);return _of.apply(this,arguments);};const _ra=regionAfterFight;regionAfterFight=function(G,b,ret,F){window.__tripLog.push('RAF wk'+G.week+' '+b.id+' '+(ret&&ret.res));return _ra.apply(this,arguments);};Object.defineProperty(G.region,'trip',{configurable:true,enumerable:true,get(){return v;},set(x){if(v&&!x)window.__tripLog.push('TRIPNULL wk'+G.week+' '+v.dest+' wk'+v.wk);v=x;}});})();if(window.__FINAL){const R=G.region;R.gala=1;R.galaDone=1;for(const r of RG_ORDER){R.belts[r]=Object.fromEntries(RG[r].prov.map(d=>[d,1]));R.champ[r].state='won';}R.cups=[...RG_ORDER];R.c1=R.c2=R.c3='seen';REGION.openFinal(G);R.final.abs=gameWeek(G);R.final.intel=1;R.final.warn5=1;R.final.line=new Proxy({},{deleteProperty(t,k){window.__tripLog.push('DEL line.'+k+' :: '+(new Error().stack||'').split('\n').slice(2,7).map(x=>x.trim().split(' (')[0]).join(' < '));delete t[k];return true;}});}UI.slot=1;save();UI.tab='fights';UI.fsub='region';render();},[T,SEED]);
 const L=[];const say=s=>{L.push(s);};
 let lastKey='',stuck=0,scenes=0,fights=0,lastLog=0;const seen=new Set();
 for(let i=0;i<60000;i++){
  const st=await p.evaluate(()=>{window.__ring=window.__ring||[];const _r=(x)=>{window.__ring.push(x+(UI.scene&&UI.scene.cur?(' «'+String(UI.scene.cur.t||'').slice(0,30)+'»'):''));if(window.__ring.length>30)window.__ring.shift();return x;};try{return _r((()=>{const has=s=>!!document.querySelector(s);const click=s=>{const e=document.querySelector(s);if(e&&!e.disabled){e.click();return true;}return false;};
   const R=G.region;const out=x=>x;
   if(has('#roadtrip')){for(const k of ['go','front','skip','next']){const e=document.querySelector('#roadtrip [data-rd='+k+']:not([disabled])');if(e){e.click();return 'road:'+k;}}return 'road';}
   if(UI.scene&&UI.scene.cur){const c=UI.scene.cur;const k=(c.n||'')+'|'+(typeof c.t==='string'?c.t:'')+(c.c?' ['+c.c.map(x=>x.t||x[0]).join(' / ')+']':'');if(k!==window.__lk){window.__lk=k;(window.__tr=window.__tr||[]).push('w'+gameWeek(G)+' '+(UI.scene.id||UI.scene.bg||'')+' '+k);}}
   if(has('.vn')){const C=[...document.querySelectorAll('[data-act=vchoose]')];if(C.length){window.__ci=(window.__ci||0)+1;const pick=C.some(c=>/ยังไม่พร้อม|ถอยก่อน|ขอเวลาเตรียม/.test(c.textContent))?C[0]:C[(window.__ci*7)%C.length];window.__lastChoice=pick.textContent.trim().slice(0,40);pick.click();return 'choose';}if(click('.vtap'))return 'vtap';return 'vn';}
   if(UI.ending){if(click('[data-act=newseason]'))return 'NEWSEASON';return 'ending';}
   if(click('[data-act=gateok]'))return 'gate';
   if(has('[data-act=fstart]')){if(UI.fight){try{ACT.fquick();}catch(e){click('[data-act=fstart]');}}else click('[data-act=fstart]');return 'fight';}
   if(UI.fight){if(UI.fight.stage==='pre'){try{ACT.fquick();}catch(e){}return 'fight';}click('[data-act=fdone]');return 'fightdone';}
   if(click('[data-act=montageDone]'))return 'montage';
   if(UI.modal){const t=UI.modal.type;
     if(t==='rgfline'){const F=R.final,C=F.cur||{},k=NL_ORDER.find(x=>!C[x]);if(!k){if(click('[data-act=rgfend]'))return 'rgfend';ACT.rgfend();return 'rgfend2';}
       const used=REGION.finalUses?(id=>REGION.finalUses(F,id)):()=>0;const cap=REGION.finalCap(G);const pool=roster(G).filter(f=>!isAway(G,f.id)&&used(f.id)<cap).sort((a,b)=>ovr(b)-ovr(a));
       if(!pool.length){ACT.rgfforfeit();return 'forfeit';}const pick=k==='ladda'&&pool.find(f=>f.id==='fah')?pool.find(f=>f.id==='fah'):pool[0];ACT.rgfslot({v:k});ACT.rgfset({v:k+'|'+pick.id});return 'fset '+k+'='+pick.id+' live='+F.live+' cur='+JSON.stringify(F.cur)+' line='+JSON.stringify(F.line)+' uses='+pool.map(f=>f.id+':'+used(f.id)).join(',')+' cap='+cap;}
     if(t==='rgflost'){if(click('[data-act=rgfagain]'))return 'fagain';ACT.rgfhome();return 'fhome';}
     if(t==='trgo'){ACT.tggo();return 'tggo';}if(t==='endwarn'){ACT.endgo();return 'endgo';}if(t==='levelup'){const k=document.querySelector('[data-act=learn]');if(k)k.click();UI.modal=null;render();return 'lvl';}
     if(t==='dm'){if(click('[data-act=dmclose]'))return 'dmclose';}if(t==='pop'){if(click('[data-act=popch]'))return 'popch';if(click('[data-act=popok]'))return 'popok';ACT.popok();return 'popok2';}
     ACT.closeModal&&ACT.closeModal();if(UI.modal){UI.modal=null;render();}return 'modal:'+t;}
   if(UI.scene||UI.montage)return 'busy';
   // region decisions
   if(R){
     if(R.final&&!R.final.won&&gameWeek(G)>=R.final.abs&&!UI.fight&&!UI.scene){if(!R.final.prep)ACT.rgfprep({v:'grap'});ACT.rgfline();return 'finalgo';}
     if(R.offers&&R.offers.length){const cid=R.offers[0];if(REGION.joinRooms(G)>=dormRooms(G)){G.fac=G.fac||{};G.fac.dorm=(G.fac.dorm||0)+1;G.log.push('BOT: อัปเกรดหอพัก');}if(!REGION.joinOk(G,cid)){REGION.joinAccept(G,cid);save();return 'join '+cid;}}
     for(const r of RG_ORDER){const c=R.champ[r];if(c&&c.state==='letter'&&!R.trip){const best=roster(G).filter(f=>!isAway(G,f.id)).sort((a,b)=>ovr(b)-ovr(a))[0];if(best){const x=REGION.startSeries(G,r,best.id);if(x.ok)return 'series '+r+' '+best.id;}}}
     if(!R.trip&&REGION.travelOk(G)&&!RG_ORDER.some(r=>R.champ[r]&&R.champ[r].state==='series')){
       for(const r of RG_ORDER){const B=R.belts[r]||{};const dest=RG[r].prov.find(d=>!B[d]);if(dest){const wk=REGION.tripWeek(G);if(!wk)break;const riders=REGION.riders(G,wk).sort((a,b)=>ovr(b)-ovr(a));if(!riders.length)break;
         UI.rgParty=roster(G).map(f=>f.id).filter(id=>id!==riders[0].id);const x=REGION.book(G,dest,riders[0].id);UI.rgParty=null;if(x.ok)return 'book '+dest+' '+riders[0].id+' wk'+x.wk+' ฿'+x.cost;break;}}
       {const wk=REGION.tripWeek(G);if(wk&&typeof epDueAt==='function'){for(const r of RG_ORDER)for(const d of RG[r].prov){if(!epDueAt(G,d))continue;const riders=REGION.riders(G,wk).sort((a,b)=>ovr(b)-ovr(a));if(!riders.length)break;UI.rgParty=roster(G).map(f=>f.id).filter(id=>id!==riders[0].id);const x=REGION.book(G,d,riders[0].id);UI.rgParty=null;if(x.ok)return 'EPICBOOK '+d+' wk'+x.wk+' ฿'+x.cost+' '+(x.err||'');else{window.__bkErr=(window.__bkErr||[]);if(window.__bkErr.length<20)window.__bkErr.push(d+':'+JSON.stringify(x));}}}}}
   }
   try{const busy=new Set(G.bookings.filter(b=>b.week===G.week||b.week===G.week+1).map(b=>b.a));const T=G.region&&G.region.trip;(G.offers||[]).filter(o=>!(T&&o.week===T.wk)).slice(0,3).forEach(o=>{if(!busy.has(o.a)&&!(G.F[o.a]&&G.F[o.a].injury)){try{acceptOffer(G,o.id);busy.add(o.a);}catch(e){}}});}catch(e){}
   if(G.dm&&!G.dm.done&&G.dm.wk===G.week){ACT.dmopen();return 'dmopen';}
   if(typeof brCanOpen==='function')for(const r of RG_ORDER){if(brCanOpen(G,r)){G.cash=Math.max(G.cash,3000000);const ok=brBuy(G,r,EPIC[r].land);if(ok){const B=brOf(G,r);for(const k of Object.keys(BR_FAC))brFacBuy(G,r,k);for(const role of ['mgr','coach','teacher'])brHire(G,r,role,0);brOrdSet(G,r,0,Object.keys(BR_ORD)[0]);return 'BRANCH OPEN '+r+' staff='+Object.values(B.staff||{}).map(x=>x&&(x.nm||'npc')).join('/');}return 'BRANCH FAIL '+r;}}
   ACT.endweek();return 'wk '+G.season+'/'+G.week;})());}catch(e){return 'EXC '+e.message;}});
  if(st==='vtap'||st==='choose')scenes++;if(st==='fight')fights++;
  if(!/^(vtap|choose|busy|vn|fightdone|fight|road)$/.test(st)&&!st.startsWith('road:'))say(st);
  if(st.startsWith('wk')){fs.writeFileSync(OUT,L.join('\n'));fs.writeFileSync(OUT.replace('.log','.txt'),(await p.evaluate(()=>window.__tr||[])).join('\n'));fs.writeFileSync(OUT.replace('.log','.err'),errs.join('\n'));
    const info=await p.evaluate((n)=>{const lg=(G.log||[]);const nw=lg.slice(n);return {n:lg.length,nw,cash:G.cash,r:G.region?{belts:Object.fromEntries(Object.entries(G.region.belts||{}).map(([k,v])=>[k,Object.keys(v).length])),cups:(G.region.cups||[]).join(','),champ:Object.fromEntries(Object.entries(G.region.champ||{}).map(([k,v])=>[k,v.state+(v.w!=null?` ${v.w}-${v.l}`:'')])),final:G.region.final?{st:G.region.final.stage,won:G.region.final.won,tries:G.region.final.tries,cur:G.region.final.cur}:null,joined:Object.keys(G.region.joined||{}).join(','),ally:Object.keys(G.region.ally||{}).join(',')}:null};},lastLog);
    lastLog=info.n;for(const x of info.nw)say('  log: '+x);say('  state '+JSON.stringify({cash:info.cash,...info.r}));
    if(st===lastKey){say('  REPEAT-WEEK ring: '+JSON.stringify(await p.evaluate(()=>window.__ring.slice(-25))));if(++stuck>4){say('STUCK '+st);break;}}else stuck=0;lastKey=st;
    const wks=await p.evaluate(()=>gameWeek(G)-G.region.startAbs);if(wks>MAXW)break;
    const done=await p.evaluate(()=>{const R=G.region;return R&&R.final&&R.final.won&&RG_ORDER.every(r=>G.branch&&G.branch[r]&&gameWeek(G)-G.branch[r].w>12)&&RG_ORDER.every(r=>{const c=R.champ[r];return !(R.offers||[]).length&&!R.joinPend;})&&Object.keys(R.joined||{}).length>=Object.keys(R.cups||{}).length&&(gameWeek(G)-(R.final.wonAbs||R.close||0))>30;});if(done)break;}
  await p.waitForTimeout(st==='busy'?100:8);}
 const fin=await p.evaluate(()=>({week:G.season+'/'+G.week,cash:G.cash,honors:(G.honors||[]).filter(h=>/^rg|rgbelt/.test(h.kind)).length,R:{cups:G.region.cups,joined:G.region.joined,ally:G.region.ally,final:G.region.final,offers:G.region.offers,meet:G.region.meet},seen:Object.keys(G.seenAbs||{}).filter(k=>/^rg|^nl|^lb/.test(k)).length}));
 say('FINAL '+JSON.stringify(fin));say('EPIC '+JSON.stringify(await p.evaluate(()=>({ep:G.region.ep,arc:G.region.arc,branch:Object.fromEntries(Object.entries(G.branch||{}).map(([k,B])=>[k,{w:B.w,staff:Object.keys(B.staff||{}),fac:B.fac,cash:B.cash,fighters:(B.fighters||[]).length,log:(B.log||[]).slice(0,3)}])),bkErr:window.__bkErr,cards:Object.keys(CARDS).filter(k=>/^rgd/.test(k)&&CARDS[k].need&&CARDS[k].need(G)).length}))));say('scenes '+scenes+' fights '+fights);say('TRIPLOG '+JSON.stringify(await p.evaluate(()=>window.__tripLog)));say('ERRORS '+JSON.stringify(errs.slice(0,20)));
 fs.writeFileSync(OUT,L.join('\n'));await p.screenshot({path:OUT.replace('.log','.png')});fs.writeFileSync(OUT.replace('.log','.txt'),(await p.evaluate(()=>window.__tr||[])).join('\n'));await b.close();})();
