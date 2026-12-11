const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const p=await b.newPage({viewport:{width:430,height:900}});
await p.goto('http://127.0.0.1:8766/index.html#lang=th');await p.waitForTimeout(2500);
await p.evaluate(()=>{G=newGame({seed:11,diff:'normal',name:'x'});UI.title=null;UI.modal=null;UI.scene=null;render();});await p.waitForTimeout(800);
for(const t of ["home","train","fights","people","camp"]){await p.evaluate(t=>{UI.modal=null;UI.scene=null;UI.tab=t;render();},t);await p.waitForTimeout(900);await p.screenshot({path:`/tmp/au_${t}.png`,fullPage:true});
 const txt=await p.evaluate(()=>[...document.querySelectorAll('main h2,main h3,main h4,main button,main summary,header button')].map(e=>e.textContent.trim().replace(/\s+/g,' ')).filter(x=>x&&x.length<40));console.log('##',t,[...new Set(txt)].join(' | '));}
await b.close();})();
