// v1.91.532: women's Muay Thai thread + house scenes (rgd_way.js): every scene and chat walks clean with everyone / nobody along, every choice; the eight beats fire in order through real week ends
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const p=await b.newPage({viewport:{width:420,height:860}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load/.test(m.text()))errs.push(m.text());});
await p.goto('http://127.0.0.1:8766/index.html#regiondev');await p.waitForTimeout(2500);await p.evaluate(()=>MTM_JS('region.js?v='+MTM_BUILD));await p.waitForFunction(()=>typeof REGION!=='undefined'&&typeof RW_EV!=='undefined');await p.waitForTimeout(800);
const r=await p.evaluate(()=>{const out=[];const T=(n,f)=>{try{const x=f();out.push((x===false?'FAIL ':'ok ')+n+(x&&x!==true?' · '+x:''));}catch(e){out.push('FAIL '+n+' · '+e.message);}};
 const mk=all=>{const g=newGame({seed:5,diff:'normal',name:'x'});G=g;g.season=6;g.week=10;regionStart(g);const R=g.region;R.gala=1;R.galaDone=1;for(const id of ['kati','mali','rin','ploy','fah']){g.F[id].camp=all?'player':'x';}
  R.joined={};for(const c of ['baibua','tabtim','alicia','chaba']){const r=RG_ORDER.find(x=>RG_CID0[x]===c);if(!g.F[c])REGION.champFighter(g,r);if(all){R.joined[c]=1;g.F[c].camp='player';g.F[c].joinAbs=gameWeek(g)-40;g.F[c].bond=80;}}return g;};
 const walk=(g,L,pick)=>{let n=0;for(const s of L){if(s.inject){n+=walk(g,s.inject(g)||[],pick);continue;}if(s.fx&&!s.choice&&!s.t){s.fx(g);continue;}
   if(!s.choice&&!(s.t&&s.t.length))throw Error('empty line '+JSON.stringify(s));if(/undefined|NaN|\[object/.test(s.t||''))throw Error('bad text '+s.t);if(s.n&&!['nar','npc','coach'].includes(s.n)&&!g.F[s.n])throw Error('who '+s.n);if(s.n==='npc'&&!s.who)throw Error('npc');
   if(s.bg&&typeof BGIMG!=='undefined'&&!BGIMG[s.bg])out.push('bg? '+s.bg);n++;if(s.choice){const c=s.choice[Math.min(pick,s.choice.length-1)];if(c.fx)c.fx(g);n+=walk(g,c.then||[],pick);}}return n;};
 let total=0;
 for(const all of [1,0])for(let k=0;k<3;k++){const g=mk(all),h=id=>!!all;
  for(const b of ['w1','w2','w4','w6'])T(`${b} all=${all} pick=${k}`,()=>{const n=walk(g,RW_TRIP[b].s(g,ROAD_DEST.nan,h),k);if(all&&!k)total+=n;rwMark(g,b);return true;});
  for(const b of ['w3','w5','w7','w8'])T(`${b} all=${all} pick=${k}`,()=>{const n=walk(g,RW_CAMP[b].s(g,h),k);if(all&&!k)total+=n;rwMark(g,b);return true;});}
 for(let k=0;k<3;k++)for(const e of RW_EV)T(`${e.id} pick=${k}`,()=>{const g=mk(1);const E=EVENTS.find(x=>x.id===e.id);g.rgdAbs=-99;g.xlHeartAbs=-99;if(!E.when(g))throw Error('when');const n=walk(g,E.steps,k);if(!k)total+=n;return true;});
 T('no bg missing',()=>{const miss=[...Object.values(RW_TRIP),...Object.values(RW_CAMP),...RW_EV].map(x=>x.bg).filter(x=>x!=='letter'&&!BGIMG[x]&&x!=='night'&&x!=='camp');return miss.length?(()=>{throw Error(miss.join())})():true;});
 T('chats',()=>{const g=mk(1);let n=0;for(const c in RW_CHATS)for(const a of RW_CHATS[c]){const t=CHAT[c].find(x=>x.id===a[0]);if(!t.need(g))throw Error(a[0]);for(const q of t.x){if(q[1].length!==3&&q[1].length!==2)throw Error(a[0]+' replies');for(const r of q[1])if(r.length!==3||typeof r[1]!=='number'||!r[2])throw Error(a[0]+' '+r[0]);n++;}}return n+' exchanges';});
 T('order of beats',()=>{const g=mk(1);g.region.way=null;delete g.region.way;const tie=()=>RG_WARM.filter(w=>/^way_/.test(w.id)&&w.ok(g)).map(w=>w.id).join();const seq=[];REGION.beltTotal=()=>g.__b;g.region.cups=[];
   for(g.__b=0;g.__b<=16;g.__b++){g.region.cups=RG_ORDER.slice(0,Math.floor(g.__b/4));for(let z=0;z<4;z++){g.week++;if(g.week>50){g.week=1;g.season++;}const t=tie();if(t&&z===0){const k=t.split(',')[0].slice(4);seq.push(g.__b+':'+k);rwMark(g,k);}else{const c=rwCampDue(g);if(c){seq.push(g.__b+':'+c);rwMark(g,c);}}}}
   g.region.final={won:1,wonAbs:gameWeek(g)};for(let z=0;z<8;z++){g.week++;const c=rwCampDue(g);if(c){seq.push('final+'+z+':'+c);rwMark(g,c);}}return seq.join(' ');});
 T('map',()=>{const g=mk(1);return smMapHTML({n:4,sel:0}).includes('เชือกเส้นบน');});
 out.push('spoken lines '+total);return out;});
console.log(r.filter(x=>!x.startsWith('ok ')||/ · /.test(x)).join('\n'),'\nok',r.filter(x=>x.startsWith('ok')).length);console.log('ERR',errs.slice(0,8));await b.close();})();
