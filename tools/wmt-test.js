const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({headless:true});let fail=0;
for(const lang of ['th','en']){const p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('http://127.0.0.1:8766/index.html#lang='+lang);await p.waitForFunction(()=>typeof newGame==='function'&&typeof EVENTS!=='undefined',null,{timeout:60000});
const r=await p.evaluate(()=>{const o={};const g=newGame({seed:777});window.G=g;
 o.evs=EVENTS.filter(e=>/champ_parade|chai_girls/.test(e.id)).map(e=>e.id);
 g.week=10;g.seen.prologue=1;o.chaiDue=EVENTS.find(e=>e.id==='chai_girls').when(g);
 g.week=49;g.champ={A:'kati'};o.paradeDue=EVENTS.find(e=>e.id==='champ_parade').when(g);
 const st=champParadeSteps(g);o.steps=st.length;o.first=st[0].t;o.kati=st.find(x=>x.n==='kati').t;
 g.champ={A:'pA0'};o.npcChamp=EVENTS.find(e=>e.id==='champ_parade').when(g);
 o.must=EV_MUST.test('champ_parade');
 g.week=9;o.news=wmtNews(g);g.week=10;o.news10=wmtNews(g);
 o.q1=QS_Q[1].slice(-2).map(q=>q[0]);o.q2=QS_Q[2].slice(-3).map(q=>q[0]);
 let hits=0;for(let w=1;w<=52;w++){const F={round:1,tier:'district',week:w,A:{f:{id:'kati'}},B:{f:{id:'xA'+(w%5)}},cards:[]};if(wmtCall(F))hits++;}o.callRate=hits+'/52';
 o.chaiN=wmtChaiSteps().length;return o;});
console.log(lang,JSON.stringify(r,null,0));if(errs.length){console.log('ERR',errs.slice(0,3));fail++;}
if(!r.chaiDue||!r.paradeDue||r.npcChamp||!r.must||!r.news||r.news10)fail++;await p.close();}
await b.close();console.log(fail?'FAIL':'ALL OK');process.exit(fail?1:0);})();
