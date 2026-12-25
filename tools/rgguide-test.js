// v1.91.543: the regional lessons, pressed through the real buttons (only what is ringed can be pressed). usage: node tools/rgguide-test.js [th|en|ja] [w h]  (server on :8766) · SHOT=dir saves a picture of every step
const {chromium}=require('playwright');const L=process.argv[2]||'th',W=+(process.argv[3]||390),H=+(process.argv[4]||760),SHOT=process.env.SHOT;
let ok=0,bad=0;const T=(n,c,x)=>{if(c){ok++;}else{bad++;console.log('FAIL',n,x||'');}};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const p=await b.newPage({viewport:{width:W,height:H}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED|Failed to load/.test(m.text()))errs.push(m.text());});
 await p.route(u=>!/127\.0\.0\.1/.test(u.href),r=>r.abort());
 await p.goto(`http://127.0.0.1:8766/index.html#lang=${L}&regiondev`);await p.evaluate(()=>{localStorage.clear();localStorage.setItem('mtm_regiondev','1');});await p.reload();await p.waitForTimeout(1500);
 await p.evaluate(()=>MTM_JS((window.LANG==='en'?'region-en.js':window.LANG==='ja'?'region-ja.js':window.LANG==='zh'?'region-zh.js':'region.js')+'?v='+MTM_BUILD));await p.waitForFunction(()=>typeof rhStep!=='undefined');
 const fresh=()=>p.evaluate(()=>{G=newGame({seed:5});G.player=G.player||{};G.player.name='Test';G.unlocked=true;fixSave(G);G.season=6;G.week=6;G.cash=2000000;G.rep=60;UI.slot='t';UI.title=null;UI.modal=null;UI.scene=null;UI.fight=null;UI.csub=null;UI.fsub=null;UI.brPick=null;UI.brTab=null;G.newsSeen=PATCH.id;
  for(const id of ['kati','mali','rin','ploy','fah']){const f=G.F[id];f.camp='player';f.met=true;f.bond=55;liftOpponent(f,22.5,20);f.lvl=24;f.injury=0;f.fatigue=0;}
  G.flags=G.flags||{};G.flags.xpop=1;G.flags.xpopN=9;xpopSeen();G.offers=[];G.mail=[];G.pops=[];G.gtF={};G.rhSkip=null;regionStart(G);G.region.gala=1;G.region.nextTripAbs=0;G.arcSeen=4;G.arcEnd={1:1,2:1,3:1};UI.tab='home';window.__f=1;});
 /* news cards of the rest of the game come first, as they would for a player */
 const calm=async()=>{for(let i=0;i<8;i++){const m=await p.evaluate(()=>{const t=UI.modal&&UI.modal.type;if(!t||['rghow','rgtravel','rgplan','rgfin','rgser','branch'].includes(t))return '';UI.modal=null;if(t==='pop'&&G.pops)G.pops.shift();render();return t;});if(!m)break;}};
 let n=0;const ring=async()=>{await p.waitForTimeout(500);await calm();await p.waitForTimeout(300);const r=await p.evaluate(()=>{const e=document.querySelector('.gt-ov');if(!e||!gtCur)return null;const q=document.querySelector('.gt-ring').getBoundingClientRect(),d=document.querySelector('.gt-dlg').getBoundingClientRect(),t=gtFind(gtCur).getBoundingClientRect();
    return {k:gtCur.k,mode:gtCur.mode,t:document.querySelector('.gt-dlg p').innerText,in:q.top>=-2&&q.bottom<=innerHeight+2&&q.left>=-2&&q.right<=innerWidth+2,cover:!(d.bottom<=t.top+4||d.top>=t.bottom-4||d.right<=t.left||d.left>=t.right),th:/[ก-๙]/.test(document.querySelector('.gt-dlg p').innerText)};});
   if(SHOT){const fs=require('fs');fs.mkdirSync(SHOT,{recursive:true});await p.screenshot({path:`${SHOT}/${String(++n).padStart(2,'0')}_${r?r.k:'none'}.png`});}return r;};
 /* a real tap in the middle of the ring (or on "next") — it goes through the page like a finger would */
 const tap=async r=>{const q=await p.evaluate(m=>{const e=m==='info'?document.querySelector('[data-act=gtnext]'):gtCur&&gtFind(gtCur);if(!e)return null;const r=(m==='area'&&e.querySelector('button')||e).getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2];},r.mode);if(q)await p.mouse.click(q[0],q[1]);};
 const walk=async(name,want,max=14)=>{const got=[];for(let i=0;i<max;i++){let r=await ring();for(let z=0;z<3&&!r&&got.length<want.length;z++)r=await ring();if(!r)break;if(got[got.length-1]===r.k&&i<max-1){await tap(r);continue;}got.push(r.k);if(L!=='th')T(name+' translated '+r.k,!r.th,r.t);T(name+' ring on screen '+r.k,r.in,JSON.stringify(r));T(name+' box clear of ring '+r.k,!r.cover,JSON.stringify(r));await tap(r);
    /* scenes in between (the land tour) */for(let j=0;j<60;j++){const s=await p.evaluate(()=>{const v=document.querySelector('.vtap');if(v){v.click();return 1;}return UI.scene?1:0;});if(!s)break;await p.waitForTimeout(60);}
    if(want[want.length-1]===r.k)break;}
   T(name+' steps',JSON.stringify(got)===JSON.stringify(want),got.join(' ')+' · '+(await p.evaluate(()=>JSON.stringify({m:UI.modal&&UI.modal.type,pops:(G.pops||[]).map(x=>x.id),tab:UI.tab,sub:UI.csub,sc:!!UI.scene,trip:!!document.querySelector('.tripspot'),st:(()=>{const s=gtStep();return s&&s.k;})()}))));return got;};
 /* 1 the rule card right after the gala, then the first trip */
 await fresh();await p.evaluate(()=>{render();});await calm();T('nothing before the gala is over',!(await p.evaluate(()=>gtCur||UI.modal)));
 await p.evaluate(()=>{G.region.galaDone=1;render();});await calm();await p.waitForTimeout(400);if(SHOT){require('fs').mkdirSync(SHOT,{recursive:true});await p.screenshot({path:`${SHOT}/00_how.png`});}
 T('rule card opens',(await p.evaluate(()=>UI.modal&&UI.modal.type))==='rghow');await p.click('.modal [data-act=closeModal].primary');
 await walk('trip',['rg_sign','rg_first','rg_prov','rg_who']);await p.waitForTimeout(500);T('party step is free after the line',!(await p.evaluate(()=>gtCur)));await p.click('[data-act=rgstep][data-v="2"]');await walk('trip2',['rg_fid','rg_go']);
 await p.waitForTimeout(300);T('trip can start',await p.evaluate(()=>!gtCur&&!!document.querySelector('[data-act=rggonow]:not([disabled]),[data-act=rggo]:not([disabled])')));
 await p.evaluate(()=>{ACT.closeModal();render();});await p.waitForTimeout(500);await calm();T('the lesson does not come back',!(await p.evaluate(()=>gtCur||UI.modal)));
 T('rule card from the regional tab',await p.evaluate(()=>{UI.tab='fights';UI.fsub='region';render();const e=document.querySelector('[data-act=rghow]');if(!e)return false;e.click();return UI.modal&&UI.modal.type==='rghow';}));await p.waitForTimeout(200);if(SHOT)await p.screenshot({path:`${SHOT}/00b_how_again.png`});
 /* 1b from the regional tab (the trial camp lands there) */
 await fresh();await p.evaluate(()=>{G.region.galaDone=1;UI.tab='fights';UI.fsub='region';render();});await calm();await p.waitForTimeout(300);await p.click('.modal [data-act=closeModal].primary');{const r=await ring();T('from the regional tab',r&&r.k==='rg_sign',JSON.stringify(r));}
 /* 1c skip */
 await p.click('[data-act=gtskip]');await p.waitForTimeout(200);T('skip turns off this lesson',await p.evaluate(()=>!gtCur&&G.rhSkip&&G.rhSkip.rg===1&&!G.gtOff));
 /* 2 the second region, 3 the title series */
 await fresh();await p.evaluate(()=>{const R=G.region;R.galaDone=1;R.belts.north={chiangrai:1,nan:1};R.arrived={north:1};render();ACT.rgtravel();});await walk('next region',['rn_next']);
 await fresh();await p.evaluate(()=>{const R=G.region;R.galaDone=1;R.belts.north=Object.fromEntries(RG.north.prov.map(x=>[x,1]));R.arrived={north:1,isan:1};R.champ.north.state='letter';REGION.champFighter(G,'north');render();});await walk('series',['rs_sign','rs_fin0','rs_open','rs_ser']);
 T('series can be taken',await p.evaluate(()=>!!document.querySelector('[data-act=rgsgo]:not([disabled])')));
 /* 4 a champion's own story on the map */
 await fresh();await p.evaluate(()=>{const R=G.region;R.galaDone=1;R.belts.north={chiangrai:1,nan:1};R.arrived={north:1,isan:1};G.gtF={rn_next:1};window.__ed=epDueAt;epDueAt=function(G,p){return p==='nan'?EPIC.north.eps[0]:null;};render();ACT.rgtravel();});await walk('story',['re_due']);await p.evaluate(()=>{epDueAt=window.__ed;});
 /* 5 rookies */
 await fresh();await p.evaluate(()=>{const R=G.region;R.galaDone=1;R.arrived={north:1};R.cups=['north'];R.champ.north.state='won';rkWeekly(G);render();});
 T('rookie card first',(await p.evaluate(()=>G.pops&&G.pops[0]&&G.pops[0].id))==='rk_intro');await p.evaluate(()=>{G.pops=[];UI.modal=null;render();});await walk('rookies',['rk_go0','rk_go0_g','rk_go0_s','rk_row','rk_lic']);
 /* 6 branches: the tour, the plot, then inside the new branch */
 await fresh();await p.evaluate(()=>{const R=G.region;R.galaDone=1;R.arrived={north:1};R.cups=['north'];R.champ.north.state='won';R.ep={north:{done:{},ally:[],fin:1,inv:1}};R.final={won:true,stage:'done',wonAbs:gameWeek(G)-3};G.rhSkip={rk:1};G.pops=[];render();});
 await walk('branch',['br_go0','br_go0_g','br_go0_s','br_tour','br_land']);await p.waitForTimeout(400);{const left=await p.evaluate(()=>gtCur&&gtCur.k);T('plots are free to press',!left,left);}await p.evaluate(()=>document.querySelector('[data-act=brbuy][data-k="2"]').scrollIntoView({block:'center'}));await p.click('[data-act=brbuy][data-k="2"]',{timeout:6000}).catch(async e=>{T('buy the plot',false,e.message.slice(0,200));await p.evaluate(()=>ACT.brbuy({v:'north',k:'2'}));});await p.waitForTimeout(300);
 await p.evaluate(()=>{if(UI.modal&&UI.modal.type!=='branch'){UI.modal=null;render();}});await walk('branch2',['br_in0','br_tab','br_staff','br_ord','br_mail']);T('branch opened',await p.evaluate(()=>!!brOf(G,'north')));
 /* 7 foreign coaches: only on the staff page */
 await fresh();await p.evaluate(()=>{const R=G.region;R.galaDone=1;R.arrived={north:1};G.fac=G.fac||{};G.rep=90;for(const k of Object.keys(FACILITIES))G.fac[k]=facMax(G,k);UI.tab='camp';UI.csub='staff';render();});
 {const lk=await p.evaluate(()=>Object.keys(STAFF).filter(k=>STAFF[k].tier==='intl').map(k=>staffLocked(G,k)));if(lk.some(x=>!x))await walk('foreign coach',['fc_hire']);else console.log('foreign coaches still locked:',lk.join(' | '));}
 /* 8 a camp that is already under way never gets the first lessons */
 await fresh();await p.evaluate(()=>{const R=G.region;R.galaDone=1;R.belts.north={chiangrai:1};R.arrived={north:1};render();});await p.waitForTimeout(700);await calm();await p.waitForTimeout(300);{const x=await p.evaluate(()=>({g:gtCur&&gtCur.k,m:UI.modal&&UI.modal.type}));T('no first lesson for a camp under way',!x.g&&x.m!=='rghow',JSON.stringify(x));if(x.m)console.log('  (another card was open:',x.m+')');}
 T('no page errors',!errs.length,errs.slice(0,4).join(' | '));console.log(`${L} ${W}x${H} OK ${ok} FAIL ${bad}`);await b.close();})();
