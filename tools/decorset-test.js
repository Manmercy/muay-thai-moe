// v1.91.550 — ของแต่งครบชุดได้ชื่อเสียงครั้งเดียว · ชื่อเสียงอยู่ใต้ภาพค่าย   ใช้: python3 -m http.server 8766 แล้ว node tools/decorset-test.js
const {chromium}=require('playwright');let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:bad++;if(!c)console.log('FAIL',n,x===undefined?'':JSON.stringify(x));};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});for(const LG of ['th','en','ja','zh']){const c=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});await c.route(/workers\.dev|posthog|discord\.com/,r=>r.abort());const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
await p.goto('http://localhost:8766/index.html#lang='+LG);await p.waitForFunction(()=>typeof newGame==='function');await p.waitForTimeout(700);
const r=await p.evaluate(async()=>{const o={};const w=ms=>new Promise(r=>setTimeout(r,ms));SETTINGS.music=SETTINGS.sfx=false;playScene=(s,d)=>{UI.scene=null;d&&d();};
 const mk=(se,wk)=>{G=newGame({seed:7});G.player={name:'T'};G.unlocked=true;fixSave(G);G.season=se;G.week=wk;G.cash=5e6;UI.slot=1;UI.title=null;UI.modal=null;UI.scene=null;UI.report=null;G.pops=[];return G;};
 mk(1,2);UI.tab='home';render();o.wk2={rep:!!document.querySelector('.hrep'),lvShown:!!(document.querySelector('.hlvrow .hlv')||{}).offsetWidth,hud:!!document.querySelector('.hud .repbtn')};
 mk(2,10);G.rep=20;o.sizes=Object.fromEntries(Object.keys(CAMP_DECOR).map(k=>[k,decorSetKeys(k).length]));
 // ซื้อทุกอย่างในร้าน = ไม่ได้อะไร
 for(const [s,D] of Object.entries(CAMP_DECOR))for(const k of Object.keys(D.items))if(D.items[k].shop)buyDecor(G,s,k);const r0=G.rep;o.bought=[decorSetCheck(G),G.rep-r0,G.decorSpent>0];
 // ครบชุดเวที
 G.fac.ring=2;G.rep=39;G.honors.push({kind:'province',season:1,id:'kati',t:'x'});grantDecorUnlocks(G);UI.tab='camp';UI.csub='decor';UI.decorSlot='ring';render();o.before=(document.querySelector('.dcset')||{}).innerText;const L0=G.log.length;
 o.ring=[decorSetCheck(G),+G.rep.toFixed(2),G.log.slice(L0)];render();o.after=(document.querySelector('.dcset')||{}).innerText;o.again=[decorSetCheck(G),+G.rep.toFixed(2)];
 G.fac.ring=0;o.sold=[decorSetHave(G,'ring'),decorSetCheck(G)]; // ของที่ได้แล้วไม่หาย
 const s=JSON.stringify(G);G=JSON.parse(s);fixSave(G);o.reload=[decorSetCheck(G),G.decorSets];
 // เซฟเก่าที่ครบหลายชุดอยู่แล้ว ไม่มี decorSets
 delete G.decorSets;for(const k of Object.keys(CAMP_DECOR))G.decorUnlocks[k]=decorSetKeys(k).slice();G.rep=50;o.old=[decorSetCheck(G).length,Math.round((G.rep+(G.repBank||0))*10)/10,decorSetCheck(G).length]; // v1.91.596: over the arc cap it waits in repBank
 
 // จบสัปดาห์จริง
 mk(2,10);G.rep=25;G.decorUnlocks.ring=decorSetKeys('ring').slice();const a=G.rep;weekFinish(G);o.week=[Object.keys(G.decorSets||{}),(G.lastReport&&G.lastReport.log||[]).filter(x=>/\+2/.test(x)).length];weekFinish(G);o.week2=Object.keys(G.decorSets);
 // โหมดเร็ว
 mk(1,3);G.casual={id:'kati'};G.decorUnlocks.ring=decorSetKeys('ring').slice();o.casual=decorSetCheck(G);G.casual=null;
 mk(3,20);delete G.repT;G.rep=G.repBest=91;fixSave(G);UI.tab='home';render();o.top=document.querySelector('.hrep').innerText;document.querySelector('.hrep').click();await w(150);o.pop=!!document.querySelector('.repg');return o;});
T(LG+' week 2 shows reputation under the picture only',r.wk2.rep&&!r.wk2.lvShown&&!r.wk2.hud,r.wk2);T(LG+' five earned pieces a set',Object.values(r.sizes).every(n=>n>=5&&n<=6),r.sizes);
T(LG+' bought pieces pay nothing',!r.bought[0].length&&r.bought[1]===0&&r.bought[2],r.bought);T(LG+' ring set pays 2 once',r.ring[0].join()==='ring'&&r.ring[1]===41&&r.ring[2].length>=1&&!r.again[0].length&&r.again[1]===41,[r.ring,r.again]);
T(LG+' text changes',r.before!==r.after&&/2/.test(r.before),[r.before,r.after]);T(LG+' kept after losing the facility',r.sold[0]===5&&!r.sold[1].length,r.sold);T(LG+' reload keeps it',!r.reload[0].length&&r.reload[1].ring>0,r.reload);
T(LG+' old save paid once',r.old[0]===6&&r.old[1]===62&&r.old[2]===0,r.old);T(LG+' end of week pays and reports',r.week[0].join()==='ring'&&r.week[1]===1&&r.week2.length===1,[r.week,r.week2]);T(LG+' quick mode untouched',!r.casual.length,r.casual);T(LG+' top step, tap opens steps',r.pop&&/91/.test(r.top),r.top);
if(LG!=='th')T(LG+' no Thai left',!/[ก-๙]/.test(JSON.stringify([r.before,r.after,r.top,r.ring[2]])),[r.before,r.after,r.top,r.ring[2]]);T(LG+' no page errors',!er.length,er);if(LG==='th')console.log(r.sizes,r.before,'|',r.after,'|',r.ring[2]);await c.close();}
console.log('OK',ok,'FAIL',bad);await b.close();process.exit(bad?1:0);})();
