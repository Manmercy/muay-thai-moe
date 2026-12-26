// v1.91.249: plays the one-year Vector arc (Arc 3) through the real UI from the start of year 4 and logs the story beats
// usage: CHROME_PATH=/usr/bin/google-chrome PICK=first|last node tools/arcplay.js [lang]
const {chromium}=require('playwright');
const URL='http://127.0.0.1:8766/index.html',L=process.argv[2]||'th',PICK=process.env.PICK||'first',S=1,W=1,N=+(process.env.N||208),STRONG=false,ACTIVE=process.env.ACTIVE==='1';
(async()=>{const b=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{});
 const p=await b.newPage({viewport:{width:390,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
 await p.goto(URL+'#lang='+L);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(600);
 await p.evaluate(([pk,ac,sd])=>{window.__pick=pk;window.__active=ac;window.__seed=sd;},[PICK,ACTIVE,process.env.SEED||'777']);
 const info=await p.evaluate(()=>{SETTINGS.quick=true;G=newGame({seed:+(window.__seed||777)});G.player=G.player||{};G.player.name='ทดสอบ';G.unlocked=true;
   fixSave(G);UI.slot=1;save();UI.tab='home';render();return {season:G.season,week:G.week};});
 console.log('start',JSON.stringify(info));
 const beats=[];
 const cnt={};const log=[];let lastWk='';let stuck=0;
 for(let i=0;i<+(process.env.IT||80000);i++){
  const st=await p.evaluate(()=>{if(window.__active&&!UI.scene&&G.week>=14&&(G.season||1)===1){for(const id of ['mali','rin'])if(G.F[id]&&G.F[id].camp!=='player'){joinCamp(G,id,1500);}}if(window.__active&&!UI.scene)(G.offers||[]).slice(0,2).forEach(o=>{try{acceptOffer(G,o.id);}catch(e){}});const has=s=>!!document.querySelector(s);const click=s=>{const e=document.querySelector(s);if(e){e.click();return true;}return false;};
    if(has('.vn')){{const C=[...document.querySelectorAll('[data-act=vchoose]')];if(C.length){(window.__pick==='last'?C[C.length-1]:C[0]).click();return 'choose';}}if(click('.vtap'))return 'vtap';}
    if(UI.ending){if(click('[data-act=newseason]'))return 'NEWSEASON';return 'ending-no-button:'+G.ended;}
    if(click('[data-act=gateok]'))return 'gate';
    if(has('[data-act=fstart]')){ACT.fquick();return 'fight';}
    if(UI.fight){if(!click('[data-act=fdone]')){ACT.fquick&&ACT.fquick();}return 'fightdone';}
    if(click('[data-act=montageDone]'))return 'montage';
    if(UI.modal&&UI.modal.type==='dm'){if(click('[data-act=dmgo]'))return 'dmgo';if(click('[data-act=dmclose]'))return 'dmclose';return 'dm-stuck';}
    if(UI.modal){const t=UI.modal.type;if(t==='trgo'){ACT.tggo();return 'tggo';}if(t==='endwarn'){ACT.endgo();return 'endgo';}if(t==='levelup'){const k=document.querySelector('[data-act=learn]');if(k){k.click();}UI.modal=null;render();return 'lvl';}ACT.closeModal();return 'modal:'+t;}
    if(UI.scene||UI.montage)return 'busy';
    if(window.__strong){roster(G).forEach(f=>{for(const k in f.a)f.a[k]=Math.max(f.a[k],19);f.fatigue=0;f.injury=0;});(G.offers||[]).slice().forEach(o=>{try{acceptOffer(G,o.id);}catch(e){}});}if(window.__strong&&typeof dmOfferOn==='function'&&dmOfferOn(G)&&!G.dm){ACT.dmpick();UI.dmSel=roster(G).filter(dmCanEnter).slice(0,3).map(f=>f.id);if(UI.dmSel.length)ACT.dmstart();else ACT.dmno();return 'dmstart';}if(G.dm&&!G.dm.done&&G.dm.wk===G.week){ACT.dmopen();return 'dmopen';}ACT.endweek();return 'wk '+G.season+'/'+G.week;});
  cnt[st.split(' ')[0].split(':')[0]]=(cnt[st.split(' ')[0].split(':')[0]]||0)+1;
  if(st.startsWith('wk')){log.push(st);if(st===lastWk){if(++stuck>5){console.log('STUCK at',st);break;}}else stuck=0;lastWk=st;}
  if(st.startsWith('ending-no'))log.push(st);
  if(st==='NEWSEASON')log.push(st);
  await p.waitForTimeout(st==='busy'?120:15);
  const done=await p.evaluate(([S,W,N])=>((G.season-S)*52+G.week-W)>=N,[S,W,N]);if(done)break;}

 const end=await p.evaluate(()=>({titles:(G.honors||[]).filter(h=>h.kind==='province').map(h=>h.season).join(','),roster:roster(G).map(f=>f.id).join(','),cup:G.cup,tg:{abs:tgF(G).tgAbs,end:tgF(G).tgEnd,endAbs:tgF(G).tgEndAbs},arcDoneV:arcDone(G,'vector'),regionReady:regionReady(G),at:Object.entries(G.seenAbs||{}).filter(([k])=>/^vec_(arrive|final_res|after|back)|^tg_(gate|final_res|after)|^cup_|^fah_join|^ploy_(injury|join)|^gl_|^y2_/.test(k)).map(([k,v])=>k+'@Y'+(Math.ceil(v/52))+'w'+(((v-1)%52)+1)).join(' '),cal:(G.cal||[]).filter(c=>/^vec/.test(c.tier)).map(c=>c.a+'-'+c.b+':'+c.res+'@'+c.wk).join(' '),vec:G.vec,seen:Object.keys(G.seen).filter(k=>/^vec_/.test(k)),away:isAway(G,'ploy'),done:arcDone(G,'vector'),season:G.season,week:G.week}));
 console.log('END',JSON.stringify(end));console.log('CNT',JSON.stringify(cnt));console.log('LAST',JSON.stringify(log.slice(-6)));console.log('ERR',JSON.stringify(errs.slice(0,6)));
 await p.screenshot({path:'/home/claude/work/arcplay_'+(ACTIVE?'active':'passive')+'.png'});await b.close();})();
