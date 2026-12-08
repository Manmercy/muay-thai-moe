// Casual Mode: plays one whole casual year through the UI and stops at the ending.
// usage: node tools/casual-longplay.js [url] [pick] [lang]   (STRONG=1 makes the fighter strong enough to win)
const {chromium}=require('playwright');
const STRONG=process.env.STRONG==='1';const URL=process.argv[2]||'http://127.0.0.1:8766/index.html',PICK=process.argv[3]||'mali',S=1,W=1,N=60,L=process.argv[4]||'th';
(async()=>{const b=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{});
 const p=await b.newPage({viewport:{width:390,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
 await p.goto(URL+'#lang='+L);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(600);
 await p.evaluate(([s,a,a2])=>{window.__strong=s;window.__allev=a;window.__seed=a2;},[STRONG,process.env.ALLEV==='1',process.env.SEED||'777']);
 const info=await p.evaluate(([pick,strong])=>{SETTINGS.quick=true;G=newGame({seed:+(window.__seed||777),name:'ทดสอบ'});casualSetup(G,pick);if(strong){G.F[pick].a=Object.fromEntries(Object.keys(G.F[pick].a).map(k=>[k,18]));}UI.slot=CASUAL_SLOT;save();UI.title=null;UI.tab='home';render();return {pick,rivals:G.casual.rivals,div:G.F[pick].div,ok:roster(G).map(f=>f.id).join(',')};},[PICK,STRONG]);
 console.log('start',JSON.stringify(info));
 const cnt={};const log=[];let lastWk='';let stuck=0;
 for(let i=0;i<4000;i++){
  const st=await p.evaluate(()=>{const has=s=>!!document.querySelector(s);const click=s=>{const e=document.querySelector(s);if(e){e.click();return true;}return false;};
    if(has('.vn')){if(click('[data-act=vchoose]'))return 'choose';if(click('.vtap'))return 'vtap';}
    if(UI.ending){return has('[data-act=newseason]')?'ENDING-WITH-NEWSEASON':'ENDING:'+UI.ending.key;}
    if(click('[data-act=gateok]'))return 'gate';
    if(has('[data-act=fstart]')){ACT.fquick();return 'fight';}
    if(UI.fight){if(!click('[data-act=fdone]')){ACT.fquick&&ACT.fquick();}return 'fightdone';}
    if(click('[data-act=montageDone]'))return 'montage';
    if(UI.modal&&UI.modal.type==='dm'){if(click('[data-act=dmgo]'))return 'dmgo';if(click('[data-act=qqclose]'))return 'qqclose';if(click('[data-act=dmclose]'))return 'dmclose';return 'dm-stuck';}
    if(UI.modal){const t=UI.modal.type;if(t==='endwarn'){ACT.endgo();return 'endgo';}if(t==='levelup'){const k=document.querySelector('[data-act=learn]');if(k){k.click();}UI.modal=null;render();return 'lvl';}window.__mt=window.__mt||{};window.__mt[t]=(window.__mt[t]||0)+1;if(t==='letter'||t==='dm'||t==='chat'){window.__ml=window.__ml||[];window.__ml.push(JSON.stringify(UI.modal).slice(0,140));}ACT.closeModal();return 'modal:'+t;}
    if(UI.scene||UI.montage)return 'busy';
    if(window.__strong){roster(G).forEach(f=>{for(const k in f.a)f.a[k]=Math.max(f.a[k],19);f.fatigue=0;f.injury=0;});(G.offers||[]).slice().forEach(o=>{try{acceptOffer(G,o.id);}catch(e){}});}if(window.__strong&&typeof dmOfferOn==='function'&&dmOfferOn(G)&&!G.dm){ACT.dmpick();UI.dmSel=roster(G).filter(dmCanEnter).slice(0,3).map(f=>f.id);if(UI.dmSel.length)ACT.dmstart();else ACT.dmno();return 'dmstart';}if(G.dm&&!G.dm.done&&G.dm.wk===G.week){ACT.dmopen();return 'dmopen';}ACT.endweek();return 'wk '+G.season+'/'+G.week;});
  cnt[st.split(' ')[0].split(':')[0]]=(cnt[st.split(' ')[0].split(':')[0]]||0)+1;
  if(st.startsWith('wk')){log.push(st);if(st===lastWk){if(++stuck>5){console.log('STUCK at',st);break;}}else stuck=0;lastWk=st;}
  if(st.startsWith('ENDING')){log.push(st);break;}
  if(st==='NEWSEASON')log.push(st);
  await p.waitForTimeout(st==='busy'?120:15);
  const done=await p.evaluate(([S,W,N])=>((G.season-S)*52+G.week-W)>=N,[S,W,N]);if(done)break;}
 const end=await p.evaluate(()=>({mt:window.__mt,ml:(window.__ml||[]).slice(0,8),champ:G.champ,cas:Object.keys(G.seen).filter(k=>/^cas_|champ_parade|semi_result/.test(k)||(G.seenY||{})[k]).join(','),seenAll:Object.keys(G.seen).length,keys:Object.keys(G.seen).filter(k=>/pailin|vector|^y[2-6]/.test(k)).join(','),recent:Object.entries(G.seenAbs||{}).sort((a,b)=>b[1]-a[1]).slice(0,8).map(x=>x[0]).join(','),story:['y4_pailin_warning','y5_vector_arrive','y5_vector_fighters','y5_vector_contract','y5_vector_challenge','y5_vector_resolve'].filter(k=>G.seen[k]).length+'/6',annual:(G.seenY||{}).vector_annual_return,vecRec:G.vecRec,season:G.season,week:G.week,ended:G.ended,scene:!!UI.scene,modal:UI.modal&&UI.modal.type}));
 console.log(log.filter((x,i,a)=>a.indexOf(x)===i).join(' | '));console.log('end',JSON.stringify(end));console.log('CNT',JSON.stringify(cnt));console.log('ERR',JSON.stringify(errs.slice(0,6)));
 await p.screenshot({path:'/tmp/casual_'+PICK+'_'+L+'.png'});await b.close();})();
