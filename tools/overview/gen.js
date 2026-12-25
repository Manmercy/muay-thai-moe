/* node tools/overview/gen.js <overview.md> [out.md]
   Refreshes the game overview (project doc claude/game-overview.md): rebuilds the data appendix and the numbers table (between the auto:numbers marks)
   from the current build. The hand-written part is kept as it is. Prints the counts so the text can be checked.
   The document itself stays out of this public repo: it holds spoilers, player numbers and business notes.
   Needs a server on :8766 from the repo root, NODE_PATH with playwright and CHROME_PATH. */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--no-sandbox']}),p=await b.newPage({viewport:{width:1280,height:800}});
await p.goto('http://localhost:8766/index.html#regiondev');await p.waitForTimeout(5000);
await p.evaluate(()=>{try{G=newGame({seed:1});}catch(e){}});
await p.evaluate(()=>new Promise((r,j)=>{if(typeof RG_PROV!=='undefined')return r();const s=document.createElement('script');s.src='region.js';s.onload=r;s.onerror=j;document.head.appendChild(s);}));
await p.waitForTimeout(1500);
const R=JSON.parse(await p.evaluate(fs.readFileSync(path.join(__dirname,'data.js'),'utf8')));await b.close();
const main=fs.readFileSync(process.argv[2],'utf8').split(/\n---\n+# ภาคผนวก/)[0].trimEnd().replace(/(<!-- auto:numbers -->)[\s\S]*?(<!-- \/auto -->)/,(m,a,z)=>a+"\n"+R.nums+"\n\n"+z);
fs.writeFileSync(process.argv[3]||process.argv[2],main+"\n\n---\n\n# ภาคผนวก: รายการเต็มจากเกม v"+R.n.version+"\n\n> ส่วนนี้สร้างจากโค้ดอัตโนมัติด้วย `tools/overview/gen.js`\n"+R.md+"\n");
console.log(JSON.stringify(R.n));})().catch(e=>{console.error(e);process.exit(1);});
