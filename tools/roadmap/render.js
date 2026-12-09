// node tools/roadmap/render.js  → discord/news/roadmap.png  (edit roadmap.json, rerun)
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
(async()=>{const dir=__dirname,root=path.join(dir,'..','..');
 const html=fs.readFileSync(path.join(dir,'template.html'),'utf8').replaceAll('ASSET','file://'+path.join(root,'a')).replace('__DATA__',fs.readFileSync(path.join(dir,'roadmap.json'),'utf8'));
 fs.writeFileSync(path.join(dir,'.page.html'),html);
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080}});
 await p.goto('file://'+path.join(dir,'.page.html'),{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);
 const out=process.argv[2]||path.join(root,'discord','news','roadmap.png');await p.screenshot({path:out});await b.close();console.log(out);})();
